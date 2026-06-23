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

export function HTTPNodeComponent({ data, selected }: NodeProps<OrqlyNodeData>) {
  const config = HTTPConfigSchema.parse(data.config);
  const Icon = nodeIconMap.http;

  return (
    <BaseNode
      title="HTTP"
      subtitle="integration"
      icon={Icon}
      accent="integration"
      selected={selected}
    >
      <div className="space-y-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">url</p>
        <p className="truncate font-mono text-foreground">{config.url}</p>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">method</p>
            <p className="text-foreground">{config.method}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">timeout</p>
            <p className="text-foreground">{config.timeoutMs}ms</p>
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
  accent: "integration",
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
