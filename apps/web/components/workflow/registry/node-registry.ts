import type { NodeTypes } from "reactflow";

import type {
  NodeDefinition
} from "./node-interfaces";

import type { ComponentType } from "react";
import { InputNodeDefinition } from "@/components/workflow/nodes/input-node";
import { PromptNodeDefinition } from "@/components/workflow/nodes/prompt-node";
import { LLMNodeDefinition } from "@/components/workflow/nodes/llm-node";
import { ConditionNodeDefinition } from "@/components/workflow/nodes/condition-node";
import { HTTPNodeDefinition } from "@/components/workflow/nodes/http-node";
import { OutputNodeDefinition } from "@/components/workflow/nodes/output-node";

// Note: this registry is client-safe (no browser APIs). It supports dynamic
// registration by contributors, and React Flow nodeTypes are derived from it.

export type AnyNodeDefinition = NodeDefinition<unknown>;

const definitions = new Map<string, AnyNodeDefinition>();
let version = 0;
let cachedNodeTypesVersion = -1;
let cachedNodeTypes: NodeTypes | null = null;
let cachedDefinitionsVersion = -1;
let cachedDefinitions: AnyNodeDefinition[] = [];

type Listener = () => void;
const listeners = new Set<Listener>();

function emit() {
  version += 1;
  for (const listener of listeners) listener();
}

export function subscribeNodeRegistry(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getNodeRegistryVersion() {
  return version;
}

export function registerNodeDefinition<TConfig>(definition: NodeDefinition<TConfig>) {
  definitions.set(definition.type, definition as AnyNodeDefinition);
  emit();
}

export function getNodeDefinition(type: string): AnyNodeDefinition {
  const def = definitions.get(type);
  if (!def) {
    throw new Error(`Unknown node type: '${type}'. Did the definition register?`);
  }
  return def;
}

export function getNodeDefinitions() {
  if (cachedDefinitionsVersion !== version) {
    cachedDefinitions = [...definitions.values()];
    cachedDefinitionsVersion = version;
  }
  return cachedDefinitions;
}

export function getReactFlowNodeTypes(): NodeTypes {
  if (cachedNodeTypesVersion !== version || !cachedNodeTypes) {
    const map: Record<string, ComponentType<unknown>> = {};
    for (const def of definitions.values()) {
      map[def.type] = def.component as ComponentType<unknown>;
    }
    cachedNodeTypes = map as NodeTypes;
    cachedNodeTypesVersion = version;
  }
  return cachedNodeTypes;
}

// Register built-in nodes (contributors can register additional nodes later).
registerNodeDefinition(InputNodeDefinition);
registerNodeDefinition(PromptNodeDefinition);
registerNodeDefinition(LLMNodeDefinition);
registerNodeDefinition(ConditionNodeDefinition);
registerNodeDefinition(HTTPNodeDefinition);
registerNodeDefinition(OutputNodeDefinition);

