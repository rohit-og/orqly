import { TopNavigation } from "@/components/layout/top-navigation";
import { ExecutionConsole } from "@/components/panels/execution-console";
import { PropertiesPanel } from "@/components/panels/properties-panel";
import { NodeSidebar } from "@/components/sidebar/node-sidebar";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";

export function WorkflowEditorLayout() {
  return (
    <main className="flex h-screen flex-col bg-slate-950">
      <TopNavigation />

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[260px_1fr_320px]">
        <div className="hidden min-h-0 lg:block">
          <NodeSidebar />
        </div>

        <WorkflowCanvas />

        <div className="hidden min-h-0 lg:block">
          <PropertiesPanel />
        </div>
      </div>

      <ExecutionConsole />
    </main>
  );
}
