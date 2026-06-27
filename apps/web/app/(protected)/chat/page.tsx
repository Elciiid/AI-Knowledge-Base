import { AppEmptyState } from "@/components/ui/app-empty-state";
import { AppPageHeader } from "@/components/ui/app-page-header";

export default function ChatPage() {
  return (
    <>
      <AppPageHeader
        eyebrow="Knowledge Session"
        title="The old chat route now points toward business knowledge."
        description="This compatibility page remains available, but the product language is moving from chat to Knowledge Workspace."
      />
      <AppEmptyState
        title="Use the Knowledge Assistant for grounded answers."
        description="Future conversation features will stay company-scoped, source-grounded, and protected from cross-tenant document leakage."
      />
    </>
  );
}
