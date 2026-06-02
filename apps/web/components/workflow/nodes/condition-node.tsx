import { z } from "zod";
import type { NodeProps } from "reactflow";

import { BaseNode } from "./base-node";
import type { NodeDefinition, OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";

const ConditionConfigSchema = z.object({
  expression: z.string().default("{{input}} === true")
});

export type ConditionConfig = z.infer<typeof ConditionConfigSchema>;

export function ConditionNodeComponent({ data }: NodeProps<OrqlyNodeData>) {
  const config = ConditionConfigSchema.parse(data.config);
  const Icon = nodeIconMap.condition;

  return (
    <BaseNode title="Condition" subtitle="logic" icon={Icon}>
      <div className="space-y-1">
        <p className="text-slate-400">expression</p>
        <p className="break-words text-slate-200">{config.expression || "—"}</p>
      </div>
    </BaseNode>
  );
}

export const ConditionNodeDefinition: NodeDefinition<ConditionConfig> = {
  id: "orqly.node.condition",
  type: "condition",
  label: "Condition",
  icon: "condition",
  sidebarGroup: "Logic",
  description: "Evaluate predicates to branch execution.",
  executionMetadata: {
    inputs: [{ name: "input", type: "string" }],
    outputs: [
      { name: "true", type: "boolean" },
      { name: "false", type: "boolean" }
    ]
  },
  configSchema: ConditionConfigSchema,
  defaultConfig: { expression: "{{input}} === true" },
  component: ConditionNodeComponent
};

