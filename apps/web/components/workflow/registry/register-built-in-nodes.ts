import { getBuiltInNodeCatalog } from "@orqly/nodes";

import { builtInNodeImplementations } from "@/components/workflow/registry/built-in-implementations";
import type { NodeDefinition } from "@/components/workflow/registry/node-interfaces";
import { registerNodeDefinition } from "@/components/workflow/registry/node-registry";

export function registerBuiltInNodes(): void {
  for (const entry of getBuiltInNodeCatalog()) {
    const implementation = builtInNodeImplementations[entry.type];
    if (!implementation) {
      throw new Error(`Missing web implementation for built-in node type: ${entry.type}`);
    }

    const definition: NodeDefinition<unknown> = {
      id: entry.id,
      type: entry.type,
      label: entry.label,
      icon: entry.icon,
      description: entry.description,
      sidebarGroup: entry.sidebarGroup,
      accent: entry.accent,
      executionMetadata: entry.executionMetadata,
      ui: entry.ui,
      configSchema: implementation.configSchema,
      defaultConfig: entry.defaultConfig,
      component: implementation.component
    };

    registerNodeDefinition(definition);
  }
}
