import type { ComponentType } from "react";
import type { NodeProps } from "reactflow";
import type { ZodType, ZodTypeAny } from "zod";

export type OrqlyNodeData = {
  /**
   * Node configuration is validated by the node definition's `configSchema`.
   * The editor currently stores the config as `unknown` and nodes parse it
   * when rendering (so contributors get type-safety inside each node).
   */
  config: unknown;
};

export type NodeSidebarGroup = "Inputs" | "AI" | "Logic" | "Integrations" | "Outputs";

export type NodeAccent = "ai" | "logic" | "integration" | "io";

export type NodeExecutionStatus = "idle" | "running" | "success" | "failed";

export type NodeIconName = string;

export type NodeExecutionMetadata = {
  /**
   * Human-friendly execution semantics used for UI hints and validation.
   */
  inputs: Array<{ name: string; type: string }>;
  outputs: Array<{ name: string; type: string }>;
};

export type AnyZodSchema = ZodTypeAny;

export interface NodeDefinition<TConfig> {
  /**
   * Unique identifier for the definition (useful for persistence / analytics).
   */
  id: string;
  /**
   * React Flow node type. This is what React Flow uses to pick the renderer.
   */
  type: string;
  label: string;
  icon: NodeIconName;
  description?: string;
  sidebarGroup: NodeSidebarGroup;
  accent: NodeAccent;
  executionMetadata: NodeExecutionMetadata;

  ui?: {
    fields?: Record<
      string,
      {
        label?: string;
        widget?: "input" | "textarea" | "select";
        options?: string[];
      }
    >;
  };

  configSchema: ZodType<TConfig>;
  defaultConfig: TConfig;

  /**
   * Node UI component.
   * The node implementation is responsible for parsing `data.config`
   * using `configSchema` for type safety.
   */
  component: ComponentType<NodeProps<OrqlyNodeData>>;
}

