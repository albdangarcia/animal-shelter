"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { HelpLink } from "@/components/dashboard/help/help-link";
import type { HelpLinkGuide } from "@/app/lib/guides/help-paths";
import { updateAiAssistantSetting } from "@/app/lib/actions/ai-assistant.actions";
import { AI_ASSISTANT_SETTING_DESCRIPTION } from "./ai-assistant-copy";

interface Props {
  /** Whether an admin has the assistant switched on. */
  enabled: boolean;
  /** Whether an AI provider key is configured on the server. */
  keyConfigured: boolean;
  /** Whether the free-tier guard allows the provider tier with this database. */
  providerAllowed: boolean;
  /** Whether the approval secret is set, which staff and admins need. */
  approvalSecretConfigured: boolean;
  /** The guide the "?" opens, or null for no "?". */
  help: HelpLinkGuide | null;
}

/** The switch for the AI assistant, which saves as soon as it is flipped. */
export default function AiAssistantSetting({
  enabled,
  keyConfigured,
  providerAllowed,
  approvalSecretConfigured,
  help,
}: Props) {
  const [checked, setChecked] = useState(enabled);
  const [isPending, startTransition] = useTransition();

  const onCheckedChange = (next: boolean) => {
    const previous = checked;
    setChecked(next);
    startTransition(async () => {
      const result = await updateAiAssistantSetting({ enabled: next });
      if (result.ok) {
        toast.success(result.message);
        return;
      }
      setChecked(previous);
      toast.error(result.message);
    });
  };

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle className="@[650px]/card:text-xl">AI Assistant</CardTitle>
        <CardDescription>{AI_ASSISTANT_SETTING_DESCRIPTION}</CardDescription>
        <CardAction>
          <HelpLink guide={help} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex max-w-md items-center justify-between gap-4 rounded-lg border p-4">
          <Label htmlFor="ai-assistant-enabled" className="text-base">
            AI assistant
          </Label>
          <Switch
            id="ai-assistant-enabled"
            checked={checked}
            onCheckedChange={onCheckedChange}
            disabled={isPending}
          />
        </div>
        {!keyConfigured && (
          <p role="status" className="max-w-md text-sm text-muted-foreground">
            No AI provider key is set on the server, so the assistant is hidden
            whatever this switch says. The key is set in the server&apos;s
            environment, not here.
          </p>
        )}
        {keyConfigured && !providerAllowed && (
          <p role="status" className="max-w-md text-sm text-muted-foreground">
            The free AI provider tier is not allowed with this database, so the
            assistant is hidden whatever this switch says. Set{" "}
            <code>AI_PROVIDER_TIER</code> in the server&apos;s environment; the
            README says how.
          </p>
        )}
        {keyConfigured && providerAllowed && !approvalSecretConfigured && (
          <p role="status" className="max-w-md text-sm text-muted-foreground">
            <code>AI_TOOL_APPROVAL_SECRET</code> is not set on the server, so
            the assistant is hidden from staff and admins, whose chat can change
            task statuses.
            {checked && " Volunteers can still use it."} Set the secret in the
            server&apos;s environment; the README says how.
          </p>
        )}
        {keyConfigured && providerAllowed && !checked && (
          <p role="status" className="max-w-md text-sm text-muted-foreground">
            The assistant is off. Its past changes stay in AI Activity.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
