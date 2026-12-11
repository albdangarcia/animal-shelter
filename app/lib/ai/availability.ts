/**
 * Whether the AI assistant is offered at all.
 *
 * Four things must all be true, and they answer different questions:
 *   - an AI provider key is configured: without one the assistant cannot
 *     answer, so showing it would only lead to an error;
 *   - an admin has not switched it off (Settings → AI Assistant): a
 *     shelter may hold a key and still not want staff sending shelter data
 *     to an outside provider;
 *   - the free-tier guard allows it (`isAiProviderAllowed`): a free provider
 *     tier retains prompts, so it is refused against a hosted database unless
 *     `AI_PROVIDER_TIER` says otherwise. Left unhidden, every message would
 *     fail with "not configured correctly";
 *   - for a role whose chat can change data (staff and admins), the approval
 *     secret is set (`AI_TOOL_APPROVAL_SECRET`): the route refuses such a
 *     chat without it, so it is hidden from those roles rather than failing
 *     each message. A volunteer's read-only chat does not need it.
 *
 * Who may use it among those who see it is a separate question, answered by
 * `AI_CHAT_USE`. Every place that offers or serves the assistant (the sidebar,
 * the Help page, the chat page and the chat route) goes through this one rule.
 *
 * Pure, with no `next/*` and no auth imports, so a plain `node:test` can
 * drive it.
 */

export type AiAssistantStatus =
  /** Offered: a key is set and an admin has it on. */
  | "available"
  /** Hidden: no AI provider key is configured. */
  | "no-key"
  /** Hidden: an admin switched it off. */
  | "off"
  /** Hidden: the free-tier guard refuses this provider tier with this database. */
  | "provider-blocked"
  /** Hidden from this role: its chat can change data and the approval secret is unset. */
  | "approval-secret-missing";

/** Whether an AI provider key is set. An empty or blank value is not a key. */
export const hasAiProviderKey = (
  env: Partial<Record<string, string | undefined>> = process.env,
): boolean => Boolean(env.GROQ_API_KEY?.trim());

/**
 * The assistant's status for one role. A missing key is reported first, then
 * an admin's switch, then the guard, then the approval secret: the first is
 * what an admin can do nothing about from the settings page, and an admin who
 * switched it off has no use for the rest.
 */
export const aiAssistantStatus = (input: {
  enabled: boolean;
  keyConfigured: boolean;
  providerAllowed: boolean;
  /** This role's chat carries a write tool (`roleNeedsApprovalSecret`). */
  roleNeedsApprovalSecret: boolean;
  /** `AI_TOOL_APPROVAL_SECRET` is set (`hasToolApprovalSecret`). */
  approvalSecretConfigured: boolean;
}): AiAssistantStatus => {
  if (!input.keyConfigured) return "no-key";
  if (!input.enabled) return "off";
  if (!input.providerAllowed) return "provider-blocked";
  // Only a role whose chat can change data needs the secret: a volunteer's
  // read-only chat does not, so the same environment can serve one and not
  // the other.
  return input.roleNeedsApprovalSecret && !input.approvalSecretConfigured
    ? "approval-secret-missing"
    : "available";
};
