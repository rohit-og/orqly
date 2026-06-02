import type { NodeTypes } from "reactflow";

import type { OrqlyNodeData } from "@/components/workflow/registry/node-interfaces";
import { getReactFlowNodeTypes } from "@/components/workflow/registry/node-registry";

export type { OrqlyNodeData };

/**
 * React Flow node renderer registry derived from our node definitions.
 */
export const nodeTypes: NodeTypes = getReactFlowNodeTypes();

