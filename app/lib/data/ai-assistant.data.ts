import { cache } from "react";
import {
  aiAssistantStatus,
  hasAiProviderKey,
  type AiAssistantStatus,
} from "@/app/lib/ai/availability";
import { isAiProviderAllowed } from "@/app/lib/ai/provider-guard";
import { resolveDatabaseUrl } from "@/app/lib/db-url";
import { getShelterSettings } from "./shelter-settings.data";

/**
 * What the server's environment allows, apart from the admin's switch: whether
 * a provider key is set, and whether the free-tier guard permits this provider
 * tier with this database. Read at request time, so a change to either shows
 * up on the next deploy without touching the switch.
 */
export const getAiProviderState = () => ({
  keyConfigured: hasAiProviderKey(),
  providerAllowed: isAiProviderAllowed({
    rawTier: process.env.AI_PROVIDER_TIER,
    databaseUrl: resolveDatabaseUrl("pooled"),
  }),
});

/**
 * Whether the AI assistant is offered: a provider key is configured, an admin
 * has not switched it off, and the free-tier guard allows it. Cached per
 * request along with the settings it reads, so the sidebar and the page agree.
 * Who among the people who can see it may use it is `AI_CHAT_USE`, checked
 * separately.
 */
export const getAiAssistantStatus = cache(
  async (): Promise<AiAssistantStatus> =>
    aiAssistantStatus({
      enabled: (await getShelterSettings()).aiAssistantEnabled,
      ...getAiProviderState(),
    }),
);
