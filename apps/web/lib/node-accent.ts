import type { NodeAccent } from "@/components/workflow/registry/node-interfaces";
import type { NodeSidebarGroup } from "@/components/workflow/registry/node-interfaces";

export const accentStripeClass: Record<NodeAccent, string> = {
  ai: "bg-accent-ai",
  logic: "bg-accent-logic",
  integration: "bg-accent-integration",
  io: "bg-accent-io"
};

export const accentTextClass: Record<NodeAccent, string> = {
  ai: "text-accent-ai",
  logic: "text-accent-logic",
  integration: "text-accent-integration",
  io: "text-accent-io"
};

export const accentBgClass: Record<NodeAccent, string> = {
  ai: "bg-accent-ai/10",
  logic: "bg-accent-logic/10",
  integration: "bg-accent-integration/10",
  io: "bg-accent-io/10"
};

export const accentBorderClass: Record<NodeAccent, string> = {
  ai: "border-accent-ai/30",
  logic: "border-accent-logic/30",
  integration: "border-accent-integration/30",
  io: "border-accent-io/30"
};

export const groupAccentMap: Record<NodeSidebarGroup, NodeAccent> = {
  Inputs: "io",
  AI: "ai",
  Logic: "logic",
  Integrations: "integration",
  Outputs: "io"
};

export const groupDotClass: Record<NodeSidebarGroup, string> = {
  Inputs: "bg-accent-io",
  AI: "bg-accent-ai",
  Logic: "bg-accent-logic",
  Integrations: "bg-accent-integration",
  Outputs: "bg-accent-io"
};

export const minimapNodeColor: Record<NodeAccent, string> = {
  ai: "hsl(258 90% 66%)",
  logic: "hsl(38 92% 50%)",
  integration: "hsl(217 91% 60%)",
  io: "hsl(160 84% 39%)"
};
