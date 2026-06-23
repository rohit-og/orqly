import type { NodeCatalogEntry } from "@orqly/shared-types";

import builtInNodes from "./catalog/built-in-nodes.json";

const catalog = builtInNodes as NodeCatalogEntry[];

export function getBuiltInNodeCatalog(): NodeCatalogEntry[] {
  return catalog;
}

export function getNodeCatalogEntry(type: string): NodeCatalogEntry | undefined {
  return catalog.find((entry) => entry.type === type);
}

export function listNodeTypes(): string[] {
  return catalog.map((entry) => entry.type);
}

export function hasNodeType(type: string): boolean {
  return catalog.some((entry) => entry.type === type);
}
