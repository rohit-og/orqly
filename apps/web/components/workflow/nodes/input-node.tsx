import { z } from "zod";
import type { NodeProps } from "reactflow";

import { BaseNode } from "./base-node";
import type { NodeDefinition, OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";

const InputConfigSchema = z.object({
  value: z.string().default("")
});

export type InputConfig = z.infer<typeof InputConfigSchema>;

export function InputNodeComponent({ data }: NodeProps<OrqlyNodeData>) {
  const config = InputConfigSchema.parse(data.config);
  const Icon = nodeIconMap.input;

  return (
    <BaseNode title="Input" subtitle="core" icon={Icon}>
      <div className="space-y-1">
        <p className="text-slate-400">value</p>
        <p className="break-words text-slate-200">{config.value || "—"}</p>
      </div>
    </BaseNode>
  );
}

export const InputNodeDefinition: NodeDefinition<InputConfig> = {
  id: "orqly.node.input",
  type: "input",
  label: "Input",
  icon: "input",
  sidebarGroup: "Inputs",
  description: "Inject an initial value into the workflow.",
  executionMetadata: {
    inputs: [],
    outputs: [{ name: "value", type: "string" }]
  },
  configSchema: InputConfigSchema,
  defaultConfig: { value: "" },
  component: InputNodeComponent
};

