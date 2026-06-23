export type NodeSidebarGroup = "Inputs" | "AI" | "Logic" | "Integrations" | "Outputs";

export type NodeAccent = "ai" | "logic" | "integration" | "io";

export type NodePort = {
  name: string;
  type: string;
};

export type NodeExecutionMetadata = {
  inputs: NodePort[];
  outputs: NodePort[];
};

export type NodeUiField = {
  label?: string;
  widget?: "input" | "textarea" | "select";
  options?: string[];
};

export type NodeCatalogEntry = {
  id: string;
  type: string;
  label: string;
  description?: string;
  icon: string;
  sidebarGroup: NodeSidebarGroup;
  accent: NodeAccent;
  executionMetadata: NodeExecutionMetadata;
  defaultConfig: Record<string, unknown>;
  configJsonSchema: Record<string, unknown>;
  ui?: {
    fields?: Record<string, NodeUiField>;
  };
};

export type NodeCatalogResponse = {
  nodes: NodeCatalogEntry[];
};
