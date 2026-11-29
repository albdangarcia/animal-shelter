"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/app/lib/prisma";
import {
  RequirePermission,
  SessionUser,
  withAuthenticatedUser,
} from "../auth/protected-actions";
import { AppPermissions } from "@/app/lib/auth/permissions";
import {
  AiAssistantSettingSchema,
  type AiAssistantSettingInput,
} from "../zod-schemas/ai-assistant.schemas";
import { setAiAssistantEnabled } from "../services/ai-assistant-setting";
import type { FormResult } from "@/app/lib/action-result";
import { fieldErrorsByPath } from "../utils/form-result-utils";

type AiAssistantSettingResult = FormResult<AiAssistantSettingInput>;

const _updateAiAssistantSetting = async (
  _user: SessionUser,
  values: AiAssistantSettingInput,
): Promise<AiAssistantSettingResult> => {
  const validated = AiAssistantSettingSchema.safeParse(values);
  if (!validated.success) {
    return {
      ok: false,
      message: "Missing or invalid fields. Failed to save the AI assistant setting.",
      fieldErrors: fieldErrorsByPath<AiAssistantSettingInput>(validated.error.issues),
    };
  }

  try {
    await prisma.$transaction((tx) =>
      setAiAssistantEnabled(tx, validated.data.enabled),
    );
  } catch (error) {
    console.error("Database Error saving the AI assistant setting:", error);
    return {
      ok: false,
      message: "Database Error: Failed to save the AI assistant setting.",
    };
  }

  // The sidebar entry lives in the dashboard layout, so refresh all of it.
  revalidatePath("/dashboard", "layout");
  return {
    ok: true,
    message: validated.data.enabled
      ? "AI assistant turned on."
      : "AI assistant turned off.",
  };
};

export const updateAiAssistantSetting = withAuthenticatedUser(
  RequirePermission(AppPermissions.AI_ASSISTANT_MANAGE)(_updateAiAssistantSetting),
);
