import { z } from "zod";
import type { NodeProps } from "reactflow";

import { BaseNode } from "./base-node";
import type { NodeDefinition, OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";

const HTTPMethod = z.enum(["GET", "POST"]);

const HTTPConfigSchema = z.object({
  url: z.string().default("https://example.com"),
  method: HTTPMethod.default("GET"),
  timeoutMs: z.number().int().min(100).max(600000).default(30000)
});

export type HTTPConfig = z.infer<typeof HTTPConfigSchema>;

export function HTTPNodeComponent({ data }: NodeProps<OrqlyNodeData>) {
  const config = HTTPConfigSchema.parse(data.config);
  const Icon = nodeIconMap.http;

  return (
    <BaseNode title="HTTP" subtitle="io" icon={Icon}>
      <div className="space-y-1">
        <p className="text-[11px] text-slate-400">url</p>
        <p className="break-words text-slate-200">{config.url}</p>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div>
            <p className="text-[11px] text-slate-400">method</p>
            <p className="text-slate-200">{config.method}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">timeout</p>
            <p className="text-slate-200">{config.timeoutMs}ms</p>
          </div>
        </div>
      </div>
    </BaseNode>
  );
}

export const HTTPNodeDefinition: NodeDefinition<HTTPConfig> = {
  id: "orqly.node.http",
  type: "http",
  label: "HTTP",
  icon: "http",
  sidebarGroup: "Integrations",
  description: "Perform an HTTP request and return the response.",
  ui: {
    fields: {
      url: { widget: "input", label: "URL" },
      method: { widget: "select", label: "Method", options: ["GET", "POST"] },
      timeoutMs: { widget: "input", label: "Timeout (ms)" }
    }
  },
  executionMetadata: {
    inputs: [],
    outputs: [{ name: "response", type: "json" }]
  },
  configSchema: HTTPConfigSchema,
  defaultConfig: { url: "https://example.com", method: "GET", timeoutMs: 30000 },
  component: HTTPNodeComponent
};

