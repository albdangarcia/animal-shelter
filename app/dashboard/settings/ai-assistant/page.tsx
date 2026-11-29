import AiAssistantSetting from "@/components/dashboard/settings/ai-assistant/ai-assistant-setting";
import { Authorize } from "@/components/auth/authorize";
import StatusPage from "@/components/StatusPage";
import { AppPermissions } from "@/app/lib/auth/permissions";
import { getAiProviderState } from "@/app/lib/data/ai-assistant.data";
import { hasToolApprovalSecret } from "@/app/lib/ai/approval-secret";
import { getShelterSettings } from "@/app/lib/data/shelter-settings.data";
import { getHelpLinkGuide } from "@/app/lib/data/guides.data";
import { PAGE_HELP_GUIDES } from "@/app/lib/guides/help-paths";

const Page = async () => {
  return (
    <Authorize
      permission={AppPermissions.AI_ASSISTANT_MANAGE}
      fallback={<StatusPage type="accessDenied" />}
    >
      <PageContent />
    </Authorize>
  );
};

const PageContent = async () => {
  const [{ aiAssistantEnabled }, help] = await Promise.all([
    getShelterSettings(),
    getHelpLinkGuide(PAGE_HELP_GUIDES.settingsAiAssistant),
  ]);

  return (
    <AiAssistantSetting
      enabled={aiAssistantEnabled}
      {...getAiProviderState()}
      approvalSecretConfigured={hasToolApprovalSecret()}
      help={help}
    />
  );
};

export default Page;
