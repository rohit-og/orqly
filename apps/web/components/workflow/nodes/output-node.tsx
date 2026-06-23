import { z } from "zod";
import type { NodeProps } from "reactflow";

import { BaseNode } from "./base-node";
import type { NodeDefinition, OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";

const OutputConfigSchema = z.object({
  outputKey: z.string().default("result")
});

export type OutputConfig = z.infer<typeof OutputConfigSchema>;

export function OutputNodeComponent({ data, selected }: NodeProps<OrqlyNodeData>) {
  const config = OutputConfigSchema.parse(data.config);
  const Icon = nodeIconMap.output;

  return (
    <BaseNode title="Output" subtitle="core" icon={Icon} accent="io" selected={selected}>
      <div className="space-y-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">output key</p>
        <p className="truncate text-foreground">{config.outputKey || "—"}</p>
      </div>
    </BaseNode>
  );
}

export const OutputNodeDefinition: NodeDefinition<OutputConfig> = {
  id: "orqly.node.output",
  type: "output",
  label: "Output",
  icon: "output",
  sidebarGroup: "Outputs",
  accent: "io",
  description: "Persist or display workflow results.",
  executionMetadata: {
    inputs: [{ name: "result", type: "unknown" }],
    outputs: []
  },
  configSchema: OutputConfigSchema,
  defaultConfig: { outputKey: "result" },
  component: OutputNodeComponent
};
