"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

import { getWorkflow } from "@/lib/api/workflows";
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";

export function WorkflowLoader() {
  const searchParams = useSearchParams();
  const hydrateFromPersisted = useWorkflowStore((s) => s.hydrateFromPersisted);
  const setPersistenceMode = useWorkflowStore((s) => s.setPersistenceMode);

  useEffect(() => {
    const workflowId = searchParams.get("workflowId");
    if (!workflowId) return;

    let cancelled = false;

    void (async () => {
      try {
        const response = await getWorkflow(workflowId);
        if (cancelled) return;
        hydrateFromPersisted(response.graph, { remote: true });
        setPersistenceMode("remote");
      } catch {
        // Leave editor on default blank workflow when remote load fails.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrateFromPersisted, searchParams, setPersistenceMode]);

  return null;
}
