import { create } from "zustand";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange
} from "reactflow";

import type { OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { getNodeDefinition } from "@/components/workflow/registry/node-registry";
import {
  createDefaultMetadata,
  deserializeWorkflow,
  serializeWorkflow,
  type PersistedWorkflow,
  type WorkflowMetadata
} from "@/components/workflow/persistence/workflow-serialization";

export type OrqlyNode = Node<OrqlyNodeData>;
export type OrqlyEdge = Edge;

type WorkflowState = {
  metadata: WorkflowMetadata;
  nodes: OrqlyNode[];
  edges: OrqlyEdge[];
  selectedNodeId: string | null;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNodeFromType: (nodeType: string, position: { x: number; y: number }) => void;
  selectNode: (nodeId: string | null) => void;
  updateSelectedNodeConfig: (partialConfig: Record<string, unknown>) => void;
  updateMetadata: (partial: Partial<Pick<WorkflowMetadata, "name" | "description">>) => void;
  hydrateFromPersisted: (workflow: PersistedWorkflow) => void;
  toPersisted: () => PersistedWorkflow;
};

function createNode(nodeType: string, id: string, position: { x: number; y: number }): OrqlyNode {
  const definition = getNodeDefinition(nodeType);

  // Store config as `unknown`; nodes parse+validate with their own `configSchema`.
  return {
    id,
    type: nodeType,
    position,
    data: { config: definition.defaultConfig }
  };
}

const initialNodes: OrqlyNode[] = [
  createNode("input", "node-1", { x: 120, y: 140 }),
  createNode("prompt", "node-2", { x: 420, y: 140 }),
  createNode("llm", "node-3", { x: 720, y: 140 }),
  createNode("condition", "node-4", { x: 1020, y: 140 }),
  createNode("http", "node-5", { x: 1320, y: 140 }),
  createNode("output", "node-6", { x: 1560, y: 140 })
];

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  metadata: createDefaultMetadata(),
  nodes: initialNodes,
  edges: [],
  selectedNodeId: null,
  onNodesChange: (changes) =>
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes),
      metadata: { ...state.metadata, updatedAt: new Date().toISOString() }
    })),
  onEdgesChange: (changes) =>
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
      metadata: { ...state.metadata, updatedAt: new Date().toISOString() }
    })),
  onConnect: (connection) =>
    set((state) => ({
      edges: addEdge({ ...connection }, state.edges),
      metadata: { ...state.metadata, updatedAt: new Date().toISOString() }
    })),
  addNodeFromType: (nodeType, position) => {
    set((state) => {
      const nextId = `node-${state.nodes.length + 1}`;
      const newNode = createNode(nodeType, nextId, position);
      return {
        nodes: [...state.nodes, newNode],
        metadata: { ...state.metadata, updatedAt: new Date().toISOString() }
      };
    });
  },
  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  updateSelectedNodeConfig: (partialConfig) => {
    set((state) => {
      if (!state.selectedNodeId) return state;

      const nextNodes = state.nodes.map((node) => {
        if (node.id !== state.selectedNodeId) return node;
        const currentConfig =
          node.data && typeof node.data === "object" && "config" in node.data
            ? (node.data.config as Record<string, unknown>)
            : {};
        return {
          ...node,
          data: {
            ...node.data,
            config: {
              ...currentConfig,
              ...partialConfig
            }
          }
        };
      });

      return {
        ...state,
        nodes: nextNodes,
        metadata: { ...state.metadata, updatedAt: new Date().toISOString() }
      };
    });
  },
  updateMetadata: (partial) =>
    set((state) => ({
      metadata: {
        ...state.metadata,
        ...partial,
        updatedAt: new Date().toISOString()
      }
    })),
  hydrateFromPersisted: (workflow) => {
    const parsed = deserializeWorkflow(workflow);
    set({
      metadata: parsed.metadata,
      nodes: parsed.nodes,
      edges: parsed.edges,
      selectedNodeId: null
    });
  },
  toPersisted: () => {
    const state = get();
    return serializeWorkflow({
      metadata: state.metadata,
      nodes: state.nodes,
      edges: state.edges
    });
  }
}));

