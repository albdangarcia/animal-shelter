-- Whether an admin has the AI assistant switched on. Every existing shelter
-- keeps it on, as it was before there was a switch.
ALTER TABLE "shelter_settings" ADD COLUMN "aiAssistantEnabled" BOOLEAN NOT NULL DEFAULT true;
