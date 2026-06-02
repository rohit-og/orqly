import { z } from "zod";
import type { NodeProps } from "reactflow";

import { BaseNode } from "./base-node";
import type { NodeDefinition, OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";

const LLMConfigSchema = z.object({
  model: z.string().default("gpt-4o-mini"),
  temperature: z.number().min(0).max(2).default(0.2),
  maxTokens: z.number().int().min(1).max(8192).default(256)
});

export type LLMConfig = z.infer<typeof LLMConfigSchema>;

export function LLMNodeComponent({ data }: NodeProps<OrqlyNodeData>) {
  const config = LLMConfigSchema.parse(data.config);
  const Icon = nodeIconMap.llm;

  return (
    <BaseNode title="LLM" subtitle="ai" icon={Icon}>
      <div className="space-y-1">
        <p className="text-slate-400">model</p>
        <p className="break-words text-slate-200">{config.model || "—"}</p>

        <div className="grid grid-cols-2 gap-2 pt-2">
          <div>
            <p className="text-[11px] text-slate-400">temp</p>
            <p className="text-slate-200">{config.temperature}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">maxTokens</p>
            <p className="text-slate-200">{config.maxTokens}</p>
          </div>
        </div>
      </div>
    </BaseNode>
  );
}

export const LLMNodeDefinition: NodeDefinition<LLMConfig> = {
  id: "orqly.node.llm",
  type: "llm",
  label: "LLM",
  icon: "llm",
  sidebarGroup: "AI",
  description: "Execute a model call using the configured model provider.",
  ui: {
    fields: {
      model: {
        widget: "select",
        label: "Model",
        options: ["gpt-4o-mini", "gpt-4.1-mini", "gpt-4.1", "claude-3.7-sonnet"]
      },
      temperature: { widget: "input", label: "Temperature" },
      maxTokens: { widget: "input", label: "Max tokens" }
    }
  },
  executionMetadata: {
    inputs: [{ name: "prompt", type: "string" }],
    outputs: [{ name: "result", type: "string" }]
  },
  configSchema: LLMConfigSchema,
  defaultConfig: { model: "gpt-4o-mini", temperature: 0.2, maxTokens: 256 },
  component: LLMNodeComponent
};

