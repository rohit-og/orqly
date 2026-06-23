import type {
  CreateWorkflowRequest,
  UpdateWorkflowRequest,
  WorkflowGraph,
  WorkflowListResponse,
  WorkflowResponse,
  WorkflowVersionListResponse
} from "@orqly/shared-types";

import { apiRequest } from "@/lib/api/client";

export async function listWorkflows(): Promise<WorkflowListResponse> {
  return apiRequest<WorkflowListResponse>("/api/v1/workflows");
}

export async function getWorkflow(workflowId: string): Promise<WorkflowResponse> {
  return apiRequest<WorkflowResponse>(`/api/v1/workflows/${workflowId}`);
}

export async function createWorkflow(graph: WorkflowGraph): Promise<WorkflowResponse> {
  const payload: CreateWorkflowRequest = { graph };
  return apiRequest<WorkflowResponse>("/api/v1/workflows", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function updateWorkflow(
  workflowId: string,
  graph: WorkflowGraph
): Promise<WorkflowResponse> {
  const payload: UpdateWorkflowRequest = { graph };
  return apiRequest<WorkflowResponse>(`/api/v1/workflows/${workflowId}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export async function listWorkflowVersions(
  workflowId: string
): Promise<WorkflowVersionListResponse> {
  return apiRequest<WorkflowVersionListResponse>(`/api/v1/workflows/${workflowId}/versions`);
}

export async function deleteWorkflow(workflowId: string): Promise<void> {
  await apiRequest<void>(`/api/v1/workflows/${workflowId}`, { method: "DELETE" });
}
