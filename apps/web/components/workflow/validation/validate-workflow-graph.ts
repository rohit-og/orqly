import type { WorkflowGraph } from "@orqly/shared-types";

import {
  getNodeDefinition,
  hasNodeDefinition
} from "@/components/workflow/registry/node-registry";

export type WorkflowGraphValidationError = {
  nodeId?: string;
  field?: string;
  message: string;
};

export type WorkflowGraphValidationResult = {
  valid: boolean;
  errors: WorkflowGraphValidationError[];
};

export function validateWorkflowGraph(graph: WorkflowGraph): WorkflowGraphValidationResult {
  const errors: WorkflowGraphValidationError[] = [];

  for (const node of graph.nodes) {
    const nodeType = node.type;
    if (!nodeType) {
      errors.push({
        nodeId: node.id,
        message: "Node is missing a type."
      });
      continue;
    }

    if (!hasNodeDefinition(nodeType)) {
      errors.push({
        nodeId: node.id,
        message: `Unknown node type '${nodeType}'.`
      });
      continue;
    }

    const definition = getNodeDefinition(nodeType);
    const result = definition.configSchema.safeParse(node.data?.config ?? {});
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path?.[0];
        errors.push({
          nodeId: node.id,
          field: typeof field === "string" ? field : undefined,
          message: issue.message
        });
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
