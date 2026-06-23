import { Suspense } from "react";

import { WorkflowEditorLayout } from "@/components/workflow/workflow-editor-layout";
import { WorkflowLoader } from "@/components/workflow/workflow-loader";

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <WorkflowLoader />
      </Suspense>
      <WorkflowEditorLayout />
    </>
  );
}
