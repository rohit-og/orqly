"use client";

import { useRef, useState, type ChangeEvent } from "react";

import {
  deserializeWorkflow,
  exportWorkflowAsJson,
  loadWorkflowFromLocalStorage,
  saveWorkflowToLocalStorage
} from "@/components/workflow/persistence/workflow-serialization";
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";

export function TopNavigation() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<string>("");

  const metadata = useWorkflowStore((s) => s.metadata);
  const hydrateFromPersisted = useWorkflowStore((s) => s.hydrateFromPersisted);
  const toPersisted = useWorkflowStore((s) => s.toPersisted);
  const updateMetadata = useWorkflowStore((s) => s.updateMetadata);

  const setTemporaryStatus = (message: string) => {
    setStatus(message);
    window.setTimeout(() => setStatus(""), 1800);
  };

  const handleSaveLocal = () => {
    const snapshot = toPersisted();
    saveWorkflowToLocalStorage(snapshot);
    setTemporaryStatus("Saved locally");
  };

  const handleLoadLocal = () => {
    const saved = loadWorkflowFromLocalStorage();
    if (!saved) {
      setTemporaryStatus("No saved workflow");
      return;
    }

    hydrateFromPersisted(saved);
    setTemporaryStatus("Loaded local workflow");
  };

  const handleExport = () => {
    exportWorkflowAsJson(toPersisted());
    setTemporaryStatus("Exported JSON");
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = deserializeWorkflow(JSON.parse(raw));
      hydrateFromPersisted(parsed);
      setTemporaryStatus("Imported JSON");
    } catch {
      setTemporaryStatus("Invalid workflow JSON");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-xs font-medium text-cyan-300">
          Orqly
        </div>
        <div className="flex items-center gap-2">
          <input
            value={metadata.name}
            onChange={(e) => updateMetadata({ name: e.target.value })}
            className="w-44 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-medium text-slate-200 outline-none transition focus:border-slate-700"
            aria-label="Workflow name"
          />
          {status ? <span className="text-[11px] text-slate-400">{status}</span> : null}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleSaveLocal}
          className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
        >
          Save Local
        </button>
        <button
          onClick={handleLoadLocal}
          className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
        >
          Load Local
        </button>
        <button
          onClick={handleExport}
          className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
        >
          Export JSON
        </button>
        <button
          onClick={handleImportClick}
          className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
        >
          Import JSON
        </button>
        <button className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 transition hover:bg-emerald-500/20">
          Run Workflow
        </button>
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
