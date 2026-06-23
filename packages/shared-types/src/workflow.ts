export const WORKFLOW_SCHEMA_VERSION = 1 as const;

export type WorkflowSchemaVersion = typeof WORKFLOW_SCHEMA_VERSION;

export type WorkflowMetadata = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type WorkflowNodeData = {
  config: unknown;
};

export type WorkflowNode = {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: WorkflowNodeData;
};

export type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  type?: string;
};

export type WorkflowGraph = {
  schemaVersion: WorkflowSchemaVersion;
  metadata: WorkflowMetadata;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
};

export type WorkflowSummary = {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  currentVersionNumber: number;
  createdAt: string;
  updatedAt: string;
};

export type WorkflowVersionSummary = {
  id: string;
  workflowId: string;
  versionNumber: number;
  schemaVersion: number;
  createdAt: string;
};

export type WorkflowResponse = {
  workflow: WorkflowSummary;
  graph: WorkflowGraph;
};

export type CreateWorkflowRequest = {
  graph: WorkflowGraph;
};

export type UpdateWorkflowRequest = {
  graph: WorkflowGraph;
};

export type WorkflowListResponse = {
  workflows: WorkflowSummary[];
};

export type WorkflowVersionListResponse = {
  versions: WorkflowVersionSummary[];
};
