import { z } from "zod";
import type { NodeProps } from "reactflow";

import { BaseNode } from "./base-node";
import type { NodeDefinition, OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";

const InputConfigSchema = z.object({
  value: z.string().default("")
});

export type InputConfig = z.infer<typeof InputConfigSchema>;

export function InputNodeComponent({ data, selected }: NodeProps<OrqlyNodeData>) {
  const config = InputConfigSchema.parse(data.config);
  const Icon = nodeIconMap.input;

  return (
    <BaseNode title="Input" subtitle="core" icon={Icon} accent="io" selected={selected}>
      <div className="space-y-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">value</p>
        <p className="truncate text-foreground">{config.value || "—"}</p>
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
  accent: "io",
  description: "Inject an initial value into the workflow.",
  executionMetadata: {
    inputs: [],
    outputs: [{ name: "value", type: "string" }]
  },
  configSchema: InputConfigSchema,
  defaultConfig: { value: "" },
  component: InputNodeComponent
};
