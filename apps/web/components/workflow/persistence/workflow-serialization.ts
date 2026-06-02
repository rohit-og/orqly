"use client";

import { z } from "zod";
import type { Edge, Node } from "reactflow";

import type { OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";

export const WORKFLOW_SCHEMA_VERSION = 1;
export const WORKFLOW_LOCAL_STORAGE_KEY = "orqly.workflow.v1";

export type WorkflowMetadata = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type PersistedWorkflow = {
  schemaVersion: typeof WORKFLOW_SCHEMA_VERSION;
  metadata: WorkflowMetadata;
  nodes: Node<OrqlyNodeData>[];
  edges: Edge[];
};

const positionSchema = z.object({
  x: z.number(),
  y: z.number()
});

const nodeSchema: z.ZodType<Node<OrqlyNodeData>> = z.object({
  id: z.string(),
  type: z.string().optional(),
  position: positionSchema,
  data: z.object({
    config: z.unknown()
  })
}) as z.ZodType<Node<OrqlyNodeData>>;

const edgeSchema: z.ZodType<Edge> = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
  type: z.string().optional()
}) as z.ZodType<Edge>;

const persistedWorkflowSchema = z.object({
  schemaVersion: z.literal(WORKFLOW_SCHEMA_VERSION),
  metadata: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    createdAt: z.string(),
    updatedAt: z.string()
  }),
  nodes: z.array(nodeSchema),
  edges: z.array(edgeSchema)
});

export function createDefaultMetadata(): WorkflowMetadata {
  const now = new Date().toISOString();
  return {
    id: `workflow-${crypto.randomUUID()}`,
    name: "Untitled Workflow",
    description: "",
    createdAt: now,
    updatedAt: now
  };
}

export function serializeWorkflow(input: {
  metadata: WorkflowMetadata;
  nodes: Node<OrqlyNodeData>[];
  edges: Edge[];
}): PersistedWorkflow {
  return {
    schemaVersion: WORKFLOW_SCHEMA_VERSION,
    metadata: {
      ...input.metadata,
      updatedAt: new Date().toISOString()
    },
    nodes: input.nodes,
    edges: input.edges
  };
}

export function deserializeWorkflow(raw: unknown): PersistedWorkflow {
  return persistedWorkflowSchema.parse(raw);
}

export function saveWorkflowToLocalStorage(workflow: PersistedWorkflow): void {
  localStorage.setItem(WORKFLOW_LOCAL_STORAGE_KEY, JSON.stringify(workflow, null, 2));
}

export function loadWorkflowFromLocalStorage(): PersistedWorkflow | null {
  const raw = localStorage.getItem(WORKFLOW_LOCAL_STORAGE_KEY);
  if (!raw) return null;

  try {
    return deserializeWorkflow(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function exportWorkflowAsJson(workflow: PersistedWorkflow): void {
  const blob = new Blob([JSON.stringify(workflow, null, 2)], {
    type: "application/json"
  });
  const href = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = `${workflow.metadata.name || "workflow"}.json`;
  anchor.click();

  URL.revokeObjectURL(href);
}

