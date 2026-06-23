"use client";

import { useEffect, useState } from "react";
import { FolderOpen, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { WorkflowSummary } from "@orqly/shared-types";
import { listWorkflows } from "@/lib/api/workflows";
import { cn } from "@/lib/utils";

type WorkflowPickerDialogProps = {
  open: boolean;
  onClose: () => void;
  onSelect: (workflowId: string) => void;
};

export function WorkflowPickerDialog({ open, onClose, onSelect }: WorkflowPickerDialogProps) {
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    void (async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await listWorkflows();
        if (!cancelled) setWorkflows(response.workflows);
      } catch {
        if (!cancelled) setError("Could not load workflows from the API.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-lg rounded-xl border border-border bg-surface shadow-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Load workflow"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-foreground">Load workflow</h2>
            <p className="text-xs text-muted-foreground">Choose a saved workflow from the server.</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close dialog">
            Close
          </Button>
        </div>

        <ScrollArea className="max-h-80">
          <div className="space-y-2 p-4">
            {loading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Loading workflows...
              </div>
            ) : null}

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            {!loading && !error && workflows.length === 0 ? (
              <p className="text-sm text-muted-foreground">No saved workflows yet.</p>
            ) : null}

            {workflows.map((workflow) => (
              <button
                key={workflow.id}
                type="button"
                onClick={() => onSelect(workflow.id)}
                className={cn(
                  "flex w-full cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-3 text-left transition-colors",
                  "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
              >
                <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {workflow.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    v{workflow.currentVersionNumber} · updated{" "}
                    {new Date(workflow.updatedAt).toLocaleString()}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
