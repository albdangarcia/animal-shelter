import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AI_ASSISTANT_SETTING_DESCRIPTION } from "@/components/dashboard/settings/ai-assistant/ai-assistant-copy";

const Loading = () => {
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle className="@[650px]/card:text-xl">AI Assistant</CardTitle>
        <CardDescription>{AI_ASSISTANT_SETTING_DESCRIPTION}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex max-w-md items-center justify-between rounded-lg border p-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-6 w-10 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
};

export default Loading;
