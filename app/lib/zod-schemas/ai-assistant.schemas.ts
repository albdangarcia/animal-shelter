import { z } from "zod";

// The AI assistant switch: on or off, nothing else. A string such as "false"
// is refused rather than read as true.
export const AiAssistantSettingSchema = z.object({
  enabled: z.boolean({ error: "Choose whether the assistant is on or off." }),
});

export type AiAssistantSettingInput = z.input<typeof AiAssistantSettingSchema>;
