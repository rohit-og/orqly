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

import {
  createDefaultMetadata,
  deserializeWorkflow,
  serializeWorkflow,
  type PersistedWorkflow,
  type WorkflowMetadata
} from "@/components/workflow/persistence/workflow-serialization";
import type { OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import "@/components/workflow/registry/registry-bootstrap";
import { getNodeDefinition } from "@/components/workflow/registry/node-registry";
import { validateWorkflowGraph } from "@/components/workflow/validation/validate-workflow-graph";

export type OrqlyNode = Node<OrqlyNodeData>;
export type OrqlyEdge = Edge;

export type PersistenceMode = "local" | "remote";

type WorkflowState = {
  metadata: WorkflowMetadata;
  nodes: OrqlyNode[];
  edges: OrqlyEdge[];
  selectedNodeId: string | null;
  persistenceMode: PersistenceMode;
  isDirty: boolean;
  isRemote: boolean;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNodeFromType: (nodeType: string, position: { x: number; y: number }) => void;
  selectNode: (nodeId: string | null) => void;
  updateSelectedNodeConfig: (partialConfig: Record<string, unknown>) => void;
  updateMetadata: (partial: Partial<Pick<WorkflowMetadata, "name" | "description">>) => void;
  hydrateFromPersisted: (workflow: PersistedWorkflow, options?: { remote?: boolean }) => void;
  toPersisted: () => PersistedWorkflow;
  markClean: () => void;
  setPersistenceMode: (mode: PersistenceMode) => void;
  resetToNewWorkflow: () => void;
  validateCurrentGraph: () => ReturnType<typeof validateWorkflowGraph>;
};

function createNode(nodeType: string, id: string, position: { x: number; y: number }): OrqlyNode {
  const definition = getNodeDefinition(nodeType);

  return {
    id,
    type: nodeType,
    position,
    data: { config: definition.defaultConfig }
  };
}

function markDirty<T extends { isDirty: boolean; metadata: WorkflowMetadata }>(
  state: T
): T & { isDirty: boolean; metadata: WorkflowMetadata } {
  return {
    ...state,
    isDirty: true,
    metadata: { ...state.metadata, updatedAt: new Date().toISOString() }
  };
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  metadata: createDefaultMetadata(),
  nodes: [],
  edges: [],
  selectedNodeId: null,
  persistenceMode: "local",
  isDirty: false,
  isRemote: false,
  onNodesChange: (changes) =>
    set((state) => ({
      ...markDirty(state),
      nodes: applyNodeChanges(changes, state.nodes)
    })),
  onEdgesChange: (changes) =>
    set((state) => ({
      ...markDirty(state),
      edges: applyEdgeChanges(changes, state.edges)
    })),
  onConnect: (connection) =>
    set((state) => ({
      ...markDirty(state),
      edges: addEdge({ ...connection }, state.edges)
    })),
  addNodeFromType: (nodeType, position) => {
    set((state) => {
      const nextId = `node-${crypto.randomUUID().slice(0, 8)}`;
      const newNode = createNode(nodeType, nextId, position);
      return {
        ...markDirty(state),
        nodes: [...state.nodes, newNode]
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
        ...markDirty(state),
        nodes: nextNodes
      };
    });
  },
  updateMetadata: (partial) =>
    set((state) => ({
      ...markDirty(state),
      metadata: {
        ...state.metadata,
        ...partial
      }
    })),
  hydrateFromPersisted: (workflow, options) => {
    const parsed = deserializeWorkflow(workflow);
    const validation = validateWorkflowGraph(parsed);
    if (!validation.valid) {
      throw new Error(
        validation.errors.map((e) => `${e.nodeId ?? "graph"}: ${e.message}`).join("; ")
      );
    }

    set({
      metadata: parsed.metadata,
      nodes: parsed.nodes,
      edges: parsed.edges,
      selectedNodeId: null,
      isDirty: false,
      isRemote: options?.remote ?? false,
      persistenceMode: options?.remote ? "remote" : get().persistenceMode
    });
  },
  toPersisted: () => {
    const state = get();
    return serializeWorkflow({
      metadata: state.metadata,
      nodes: state.nodes,
      edges: state.edges
    });
  },
  markClean: () => set({ isDirty: false }),
  setPersistenceMode: (mode) => set({ persistenceMode: mode }),
  resetToNewWorkflow: () =>
    set({
      metadata: createDefaultMetadata(),
      nodes: [],
      edges: [],
      selectedNodeId: null,
      isDirty: false,
      isRemote: false,
      persistenceMode: "local"
    }),
  validateCurrentGraph: () => validateWorkflowGraph(get().toPersisted())
}));
