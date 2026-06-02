"use client";

import { useCallback, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type ReactFlowInstance
} from "reactflow";

import { getReactFlowNodeTypes } from "@/components/workflow/registry/node-registry";
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";

const STABLE_NODE_TYPES = getReactFlowNodeTypes();

export function WorkflowCanvas() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);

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

  return (
    <section className="relative h-full w-full bg-slate-950" ref={wrapperRef}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={STABLE_NODE_TYPES}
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
        className="bg-slate-950"
      >
        <Background gap={24} color="rgba(148,163,184,0.16)" />
        <MiniMap
          pannable
          zoomable
          className="!bg-slate-950 !border !border-slate-800 !rounded-lg"
          nodeColor={() => "#0b1220"}
          maskColor="rgba(2,6,23,0.65)"
        />
        <Controls className="!bg-slate-950 !border !border-slate-800 !rounded-lg" />
      </ReactFlow>
    </section>
  );
}
