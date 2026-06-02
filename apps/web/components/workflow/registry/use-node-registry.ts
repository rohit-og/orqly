"use client";

import { useSyncExternalStore } from "react";

import {
  getNodeDefinitions,
  getNodeRegistryVersion,
  getReactFlowNodeTypes,
  subscribeNodeRegistry
} from "./node-registry";

export function useNodeRegistryVersion() {
  return useSyncExternalStore(
    subscribeNodeRegistry,
    getNodeRegistryVersion,
    getNodeRegistryVersion
  );
}

export function useNodeDefinitions() {
  useNodeRegistryVersion();
  return getNodeDefinitions();
}

export function useNodeTypes() {
  useNodeRegistryVersion();
  return getReactFlowNodeTypes();
}

