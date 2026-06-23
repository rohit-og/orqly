import type { ComponentType } from "react";
import type { NodeProps } from "reactflow";
import type { ZodTypeAny } from "zod";

import { ConditionNodeComponent } from "@/components/workflow/nodes/condition-node";
import { HTTPNodeComponent } from "@/components/workflow/nodes/http-node";
import { InputNodeComponent } from "@/components/workflow/nodes/input-node";
import { LLMNodeComponent } from "@/components/workflow/nodes/llm-node";
import { OutputNodeComponent } from "@/components/workflow/nodes/output-node";
import { PromptNodeComponent } from "@/components/workflow/nodes/prompt-node";
import type { OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";

import { z } from "zod";

export type BuiltInNodeImplementation = {
  component: ComponentType<NodeProps<OrqlyNodeData>>;
  configSchema: ZodTypeAny;
};

const inputConfigSchema = z.object({ value: z.string().default("") });
const promptConfigSchema = z.object({ prompt: z.string().default("") });
const llmConfigSchema = z.object({
  model: z.string().default("gpt-4o-mini"),
  temperature: z.number().min(0).max(2).default(0.2),
  maxTokens: z.number().int().min(1).max(8192).default(256)
});
const conditionConfigSchema = z.object({
  expression: z.string().default("{{input}} === true")
});
const httpConfigSchema = z.object({
  url: z.string().default("https://example.com"),
  method: z.enum(["GET", "POST"]).default("GET"),
  timeoutMs: z.number().int().min(100).max(600000).default(30000)
});
const outputConfigSchema = z.object({ outputKey: z.string().default("result") });

export const builtInNodeImplementations: Record<string, BuiltInNodeImplementation> = {
  input: { component: InputNodeComponent, configSchema: inputConfigSchema },
  prompt: { component: PromptNodeComponent, configSchema: promptConfigSchema },
  llm: { component: LLMNodeComponent, configSchema: llmConfigSchema },
  condition: { component: ConditionNodeComponent, configSchema: conditionConfigSchema },
  http: { component: HTTPNodeComponent, configSchema: httpConfigSchema },
  output: { component: OutputNodeComponent, configSchema: outputConfigSchema }
};
