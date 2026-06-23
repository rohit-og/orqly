"use client";

import { useState } from "react";

import { TopNavigation } from "@/components/layout/top-navigation";
import { ExecutionConsole } from "@/components/panels/execution-console";
import { PropertiesPanel } from "@/components/panels/properties-panel";
import { NodeSidebar } from "@/components/sidebar/node-sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";

export function WorkflowEditorLayout() {
  const [consoleCollapsed, setConsoleCollapsed] = useState(false);
  const [mobileTab, setMobileTab] = useState("canvas");

  return (
    <main className="flex h-dvh flex-col bg-background">
      <TopNavigation />

      {/* Desktop layout */}
      <div className="hidden min-h-0 flex-1 overflow-hidden lg:grid lg:grid-cols-[260px_1fr_320px]">
        <div className="min-h-0 border-r border-border">
          <NodeSidebar />
        </div>

        <WorkflowCanvas />

        <div className="min-h-0 border-l border-border">
          <PropertiesPanel />
        </div>
      </div>

      {/* Mobile / tablet layout */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:hidden">
        <Tabs
          value={mobileTab}
          onValueChange={setMobileTab}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="border-b border-border px-3 py-2">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="library">Library</TabsTrigger>
              <TabsTrigger value="canvas">Canvas</TabsTrigger>
              <TabsTrigger value="properties">Properties</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="library" className="mt-0 min-h-0 flex-1 overflow-hidden">
            <NodeSidebar />
          </TabsContent>

          <TabsContent value="canvas" className="mt-0 min-h-0 flex-1 overflow-hidden">
            <WorkflowCanvas />
          </TabsContent>

          <TabsContent value="properties" className="mt-0 min-h-0 flex-1 overflow-hidden">
            <PropertiesPanel />
          </TabsContent>
        </Tabs>
      </div>

      <ExecutionConsole
        collapsed={consoleCollapsed}
        onToggleCollapse={() => setConsoleCollapsed((c) => !c)}
      />
    </main>
  );
}
