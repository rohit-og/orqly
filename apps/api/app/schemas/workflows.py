from typing import Any

from pydantic import BaseModel


class WorkflowMetadataSchema(BaseModel):
    id: str
    name: str
    description: str
    createdAt: str
    updatedAt: str


class WorkflowNodeDataSchema(BaseModel):
    config: Any


class WorkflowNodeSchema(BaseModel):
    id: str
    type: str | None = None
    position: dict[str, float]
    data: WorkflowNodeDataSchema


class WorkflowEdgeSchema(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: str | None = None
    targetHandle: str | None = None
    type: str | None = None


class WorkflowGraphSchema(BaseModel):
    schemaVersion: int
    metadata: WorkflowMetadataSchema
    nodes: list[WorkflowNodeSchema]
    edges: list[WorkflowEdgeSchema]


class WorkflowSummarySchema(BaseModel):
    id: str
    tenantId: str
    name: str
    description: str
    currentVersionNumber: int
    createdAt: str
    updatedAt: str


class WorkflowVersionSummarySchema(BaseModel):
    id: str
    workflowId: str
    versionNumber: int
    schemaVersion: int
    createdAt: str


class WorkflowResponseSchema(BaseModel):
    workflow: WorkflowSummarySchema
    graph: WorkflowGraphSchema


class CreateWorkflowRequestSchema(BaseModel):
    graph: WorkflowGraphSchema


class UpdateWorkflowRequestSchema(BaseModel):
    graph: WorkflowGraphSchema


class WorkflowListResponseSchema(BaseModel):
    workflows: list[WorkflowSummarySchema]


class WorkflowVersionListResponseSchema(BaseModel):
    versions: list[WorkflowVersionSummarySchema]


class ErrorDetailSchema(BaseModel):
    message: str
    errors: list[dict[str, Any]] | None = None
