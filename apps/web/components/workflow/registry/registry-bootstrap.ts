import { registerBuiltInNodes } from "@/components/workflow/registry/register-built-in-nodes";

let initialized = false;

export function ensureNodeRegistryInitialized(): void {
  if (initialized) return;
  registerBuiltInNodes();
  initialized = true;
}

ensureNodeRegistryInitialized();
