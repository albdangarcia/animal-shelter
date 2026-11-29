import type { TransactionClient } from "@/app/lib/prisma";
import { lockShelterSettingsRow } from "@/app/lib/services/shelter-settings-row";

/**
 * Switches the AI assistant on or off for the whole shelter. Off hides it from
 * everyone: the sidebar entry, the Help page's offer, the chat page, and the
 * chat route (see `app/lib/ai/availability.ts`). Nothing else is touched: the
 * assistant's past changes stay in the AI Activity log, and the setting can be
 * turned back on at any time.
 *
 * The settings row may not exist yet, so saving creates it from the
 * fallbacks (see `lockShelterSettingsRow`).
 *
 * This module has **no `next/*` and no auth imports**, so a plain `node:test`
 * can drive it. It runs inside the caller's `prisma.$transaction`.
 */
export const setAiAssistantEnabled = async (
  tx: TransactionClient,
  enabled: boolean,
): Promise<boolean> => {
  await lockShelterSettingsRow(tx);
  await tx.shelterSettings.update({
    where: { id: "shelter" },
    data: { aiAssistantEnabled: enabled },
  });
  return enabled;
};
