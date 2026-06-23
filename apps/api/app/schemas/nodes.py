from typing import Any, Literal

from pydantic import BaseModel, Field


class NodePortSchema(BaseModel):
    name: str
    type: str


class NodeExecutionMetadataSchema(BaseModel):
    inputs: list[NodePortSchema]
    outputs: list[NodePortSchema]


class NodeUiFieldSchema(BaseModel):
    label: str | None = None
    widget: Literal["input", "textarea", "select"] | None = None
    options: list[str] | None = None


class NodeUiSchema(BaseModel):
    fields: dict[str, NodeUiFieldSchema] | None = None


class NodeCatalogEntrySchema(BaseModel):
    id: str
    type: str
    label: str
    description: str | None = None
    icon: str
    sidebarGroup: Literal["Inputs", "AI", "Logic", "Integrations", "Outputs"]
    accent: Literal["ai", "logic", "integration", "io"]
    executionMetadata: NodeExecutionMetadataSchema
    defaultConfig: dict[str, Any]
    configJsonSchema: dict[str, Any]
    ui: NodeUiSchema | None = None


class NodeCatalogResponseSchema(BaseModel):
    nodes: list[NodeCatalogEntrySchema]


class WorkflowValidationErrorSchema(BaseModel):
    node_id: str | None = Field(default=None, alias="nodeId")
    field: str | None = None
    message: str

    model_config = {"populate_by_name": True}
