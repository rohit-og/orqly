"use client";

import { useCallback, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type ReactFlowInstance
} from "reactflow";

import "@/components/workflow/registry/registry-bootstrap";
import { useNodeTypes } from "@/components/workflow/registry/use-node-registry";
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";
import { minimapNodeColor } from "@/lib/node-accent";
import { cn } from "@/lib/utils";

export function WorkflowCanvas() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);
  const nodeTypes = useNodeTypes();

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange);
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange);
  const onConnect = useWorkflowStore((s) => s.onConnect);
  const addNodeFromType = useWorkflowStore((s) => s.addNodeFromType);
  const selectNode = useWorkflowStore((s) => s.selectNode);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const bounds = wrapperRef.current?.getBoundingClientRect();
      if (!bounds || !reactFlowRef.current) return;

      const raw = event.dataTransfer.getData("application/orqly-node");
      if (!raw) return;

      const payload = JSON.parse(raw) as { nodeType: string };

      const position = reactFlowRef.current.project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top
      });

      addNodeFromType(payload.nodeType, position);
    },
    [addNodeFromType]
  );

  const isEmpty = nodes.length === 0;

  return (
    <section className="relative h-full w-full bg-background" ref={wrapperRef}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={(instance) => {
          reactFlowRef.current = instance;
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onSelectionChange={({ nodes: selectedNodes }) =>
          selectNode(selectedNodes[0]?.id ?? null)
        }
        fitView
        className="bg-background"
      >
        <Background gap={24} color="rgba(148,163,184,0.08)" />
        <MiniMap
          pannable
          zoomable
          className="!rounded-lg !border !border-border !bg-surface !shadow-panel"
          nodeColor={() => minimapNodeColor.io}
          maskColor="hsl(var(--background) / 0.65)"
        />
        <Controls
          className={cn(
            "!rounded-lg !border !border-border !bg-surface !shadow-panel",
            "[&>button]:!border-border [&>button]:!bg-surface [&>button]:!text-foreground",
            "[&>button:hover]:!bg-muted"
          )}
        />
      </ReactFlow>

      {isEmpty ? (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden
        >
          <div className="flex max-w-xs flex-col items-center rounded-xl border border-dashed border-border bg-surface/80 px-6 py-8 text-center backdrop-blur-sm">
            <ArrowLeft className="mb-3 h-5 w-5 text-muted-foreground" />
            <p className="font-display text-sm font-medium text-foreground">
              Drag a node from the library
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Start building your workflow by dragging nodes onto the canvas.
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
