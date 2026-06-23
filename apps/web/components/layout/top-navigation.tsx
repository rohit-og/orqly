"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  Download,
  FolderOpen,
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
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";
import { cn } from "@/lib/utils";

type SaveStatus = "idle" | "saved" | "error";

export function TopNavigation() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  const metadata = useWorkflowStore((s) => s.metadata);
  const hydrateFromPersisted = useWorkflowStore((s) => s.hydrateFromPersisted);
  const toPersisted = useWorkflowStore((s) => s.toPersisted);
  const updateMetadata = useWorkflowStore((s) => s.updateMetadata);

  const setTemporaryStatus = (message: string, status: SaveStatus = "idle") => {
    setStatusMessage(message);
    setSaveStatus(status);
    window.setTimeout(() => {
      setStatusMessage("");
      setSaveStatus("idle");
    }, 2500);
  };

  const handleSaveLocal = () => {
    const snapshot = toPersisted();
    saveWorkflowToLocalStorage(snapshot);
    setTemporaryStatus("Saved locally", "saved");
  };

  const handleLoadLocal = () => {
    const saved = loadWorkflowFromLocalStorage();
    if (!saved) {
      setTemporaryStatus("No saved workflow", "error");
      return;
    }

    hydrateFromPersisted(saved);
    setTemporaryStatus("Loaded local workflow", "saved");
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
      setTemporaryStatus("Imported JSON", "saved");
    } catch {
      setTemporaryStatus("Invalid workflow JSON", "error");
    } finally {
      event.target.value = "";
    }
  };

  return (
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
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {statusMessage}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSaveLocal}
          className="hidden sm:inline-flex"
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLoadLocal}
          className="hidden sm:inline-flex"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          Load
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
  );
}
