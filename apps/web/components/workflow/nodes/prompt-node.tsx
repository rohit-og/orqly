import { z } from "zod";
import type { NodeProps } from "reactflow";

import { BaseNode } from "./base-node";
import type { NodeDefinition, OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";

const PromptConfigSchema = z.object({
  prompt: z.string().default("")
});

export type PromptConfig = z.infer<typeof PromptConfigSchema>;

export function PromptNodeComponent({ data }: NodeProps<OrqlyNodeData>) {
  const config = PromptConfigSchema.parse(data.config);
  const Icon = nodeIconMap.prompt;

  return (
    <BaseNode title="Prompt" subtitle="ai" icon={Icon}>
      <div className="space-y-1">
        <p className="text-slate-400">prompt</p>
        <p className="break-words text-slate-200">{config.prompt || "—"}</p>
      </div>
    </BaseNode>
  );
}

export const PromptNodeDefinition: NodeDefinition<PromptConfig> = {
  id: "orqly.node.prompt",
  type: "prompt",
  label: "Prompt",
  icon: "prompt",
  sidebarGroup: "AI",
  description: "Render and prepare a prompt for the model.",
  ui: {
    fields: {
      prompt: { widget: "textarea", label: "Prompt" }
    }
  },
  executionMetadata: {
    inputs: [{ name: "input", type: "string" }],
    outputs: [{ name: "prompt", type: "string" }]
  },
  configSchema: PromptConfigSchema,
  defaultConfig: { prompt: "" },
  component: PromptNodeComponent
};

