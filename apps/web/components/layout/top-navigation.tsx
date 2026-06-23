"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  Download,
  FolderOpen,
  Loader2,
  Play,
  Save,
  Upload
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deserializeWorkflow,
  exportWorkflowAsJson,
  loadWorkflowFromLocalStorage,
  saveWorkflowToLocalStorage
} from "@/components/workflow/persistence/workflow-serialization";
import { WorkflowPickerDialog } from "@/components/workflow/workflow-picker-dialog";
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";
import { ApiError } from "@/lib/api/client";
import { createWorkflow, getWorkflow, updateWorkflow } from "@/lib/api/workflows";
import { cn } from "@/lib/utils";

type SaveStatus = "idle" | "saved" | "error";

function formatApiError(error: unknown): string {
  if (error instanceof ApiError) {
    const details = error.details as { detail?: { errors?: Array<{ message?: string }> } } | null;
    const validationErrors = details?.detail?.errors;
    if (validationErrors?.length) {
      return validationErrors.map((item) => item.message).filter(Boolean).join("; ");
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

export function TopNavigation() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const metadata = useWorkflowStore((s) => s.metadata);
  const isDirty = useWorkflowStore((s) => s.isDirty);
  const isRemote = useWorkflowStore((s) => s.isRemote);
  const hydrateFromPersisted = useWorkflowStore((s) => s.hydrateFromPersisted);
  const toPersisted = useWorkflowStore((s) => s.toPersisted);
  const updateMetadata = useWorkflowStore((s) => s.updateMetadata);
  const markClean = useWorkflowStore((s) => s.markClean);
  const setPersistenceMode = useWorkflowStore((s) => s.setPersistenceMode);
  const validateCurrentGraph = useWorkflowStore((s) => s.validateCurrentGraph);

  const setTemporaryStatus = (message: string, status: SaveStatus = "idle") => {
    setStatusMessage(message);
    setSaveStatus(status);
    window.setTimeout(() => {
      setStatusMessage("");
      setSaveStatus("idle");
    }, 2500);
  };

  const handleSaveRemote = async () => {
    const validation = validateCurrentGraph();
    if (!validation.valid) {
      setTemporaryStatus(
        validation.errors.map((e) => `${e.nodeId ?? "graph"}: ${e.message}`).join("; "),
        "error"
      );
      return;
    }

    setIsSaving(true);
    try {
      const graph = toPersisted();
      const response = isRemote
        ? await updateWorkflow(metadata.id, graph)
        : await createWorkflow(graph);

      hydrateFromPersisted(response.graph, { remote: true });
      setPersistenceMode("remote");
      markClean();
      setTemporaryStatus("Saved to server", "saved");
    } catch (error) {
      setTemporaryStatus(formatApiError(error), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveLocal = () => {
    try {
      const validation = validateCurrentGraph();
      if (!validation.valid) {
        setTemporaryStatus(
          validation.errors.map((e) => `${e.nodeId ?? "graph"}: ${e.message}`).join("; "),
          "error"
        );
        return;
      }
      saveWorkflowToLocalStorage(toPersisted());
      markClean();
      setTemporaryStatus("Saved locally", "saved");
    } catch (error) {
      setTemporaryStatus(formatApiError(error), "error");
    }
  };

  const handleLoadLocal = () => {
    const saved = loadWorkflowFromLocalStorage();
    if (!saved) {
      setTemporaryStatus("No saved workflow", "error");
      return;
    }

    try {
      hydrateFromPersisted(saved);
      setPersistenceMode("local");
      setTemporaryStatus("Loaded local workflow", "saved");
    } catch (error) {
      setTemporaryStatus(formatApiError(error), "error");
    }
  };

  const handleLoadRemote = async (workflowId: string) => {
    try {
      const response = await getWorkflow(workflowId);
      hydrateFromPersisted(response.graph, { remote: true });
      setPersistenceMode("remote");
      setPickerOpen(false);
      setTemporaryStatus("Loaded workflow", "saved");
    } catch (error) {
      setTemporaryStatus(formatApiError(error), "error");
    }
  };

  const handleExport = () => {
    exportWorkflowAsJson(toPersisted());
    setTemporaryStatus("Exported JSON", "saved");
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = deserializeWorkflow(JSON.parse(raw));
      hydrateFromPersisted(parsed);
      setPersistenceMode("local");
      setTemporaryStatus("Imported JSON", "saved");
    } catch (error) {
      setTemporaryStatus(formatApiError(error), "error");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-brand/40 bg-brand/10">
              <span className="font-display text-sm font-semibold text-brand">O</span>
            </div>
            <span className="hidden font-display text-sm font-semibold text-foreground sm:inline">
              Orqly
            </span>
          </div>

          <div className="hidden h-5 w-px bg-border sm:block" aria-hidden />

          <div className="flex min-w-0 items-center gap-2">
            <Input
              value={metadata.name}
              onChange={(e) => updateMetadata({ name: e.target.value })}
              className={cn(
                "h-8 w-36 border-transparent bg-transparent px-1 font-display text-sm font-medium shadow-none sm:w-52",
                "hover:border-input focus-visible:border-input"
              )}
              aria-label="Workflow name"
            />
            {isDirty ? (
              <Badge variant="outline" className="hidden sm:inline-flex">
                Unsaved changes
              </Badge>
            ) : null}
            {saveStatus === "saved" ? (
              <Badge variant="run" className="hidden sm:inline-flex">
                Saved
              </Badge>
            ) : null}
            {saveStatus === "error" ? (
              <Badge variant="error" className="hidden sm:inline-flex">
                Error
              </Badge>
            ) : null}
            {statusMessage && saveStatus === "idle" ? (
              <span className="hidden text-xs text-muted-foreground sm:inline">{statusMessage}</span>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="default"
            size="sm"
            onClick={handleSaveRemote}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Save</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPickerOpen(true)}
            className="hidden sm:inline-flex"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Load
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSaveLocal}
            className="hidden lg:inline-flex"
          >
            Save local
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLoadLocal}
            className="hidden lg:inline-flex"
          >
            Load local
          </Button>
          <Button variant="outline" size="sm" onClick={handleImportClick}>
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Import</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>

          <div className="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden />

          <Button variant="run" size="sm" aria-label="Run workflow">
            <Play className="h-3.5 w-3.5 fill-current" />
            <span className="hidden sm:inline">Run Workflow</span>
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </header>

      <WorkflowPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleLoadRemote}
      />
    </>
  );
}
