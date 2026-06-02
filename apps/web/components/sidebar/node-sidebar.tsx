"use client";

import { NodeItem } from "./node-item";

import { Brain, ChevronDown, ChevronRight, FileOutput, LogIn, Plug, Sparkles } from "lucide-react";
import { useMemo, useState, type ComponentType } from "react";

import { useNodeDefinitions } from "@/components/workflow/registry/use-node-registry";
import type { NodeSidebarGroup } from "@/components/workflow/registry/node-interfaces";

const GROUP_ORDER: NodeSidebarGroup[] = ["Inputs", "AI", "Logic", "Integrations", "Outputs"];

const groupIconMap: Record<NodeSidebarGroup, ComponentType<{ className?: string }>> = {
  Inputs: LogIn,
  AI: Sparkles,
  Logic: Brain,
  Integrations: Plug,
  Outputs: FileOutput
};

export function NodeSidebar() {
  const definitions = useNodeDefinitions();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<NodeSidebarGroup, boolean>>({
    Inputs: true,
    AI: true,
    Logic: true,
    Integrations: true,
    Outputs: true
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return definitions;

    return definitions.filter((def) => {
      const haystack = `${def.label} ${def.description ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [definitions, query]);

  const groupsToRender = useMemo(() => {
    const present = new Set<NodeSidebarGroup>();
    for (const def of filtered) present.add(def.sidebarGroup);
    return GROUP_ORDER.filter((g) => present.has(g));
  }, [filtered]);

  return (
    <aside className="flex h-full min-h-0 w-full flex-col border-r border-slate-800 bg-slate-950">
      <div className="border-b border-slate-800 px-4 py-3">
        <h2 className="text-sm font-medium text-slate-200">Node Library</h2>
        <p className="mt-1 text-xs text-slate-400">
          Drag nodes into canvas to build workflow.
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <div>
          <label className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Search
          </label>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search nodes..."
            className="mt-2 w-full rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-slate-600"
          />
        </div>

        {groupsToRender.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3">
            <p className="text-xs font-medium text-slate-200">No matching nodes</p>
            <p className="mt-1 text-[11px] text-slate-400">Try a different search term.</p>
          </div>
        ) : null}

        {groupsToRender.map((group) => {
          const items = filtered.filter((def) => def.sidebarGroup === group);
          const Icon = groupIconMap[group];
          const isOpen = expanded[group];

          return (
            <section key={group} className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  setExpanded((prev) => ({
                    ...prev,
                    [group]: !prev[group]
                  }))
                }
                className="flex w-full items-center justify-between rounded-md border border-slate-800 bg-slate-900/20 px-2 py-2 transition hover:bg-slate-900/40"
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-slate-200" />
                  <span className="text-xs font-medium text-slate-200">{group}</span>
                  <span className="rounded border border-slate-800 bg-slate-950/50 px-1.5 py-0.5 text-[10px] text-slate-400">
                    {items.length}
                  </span>
                </span>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-slate-500" />
                )}
              </button>

              {isOpen ? (
                <div className="space-y-2">
                  {items.map((def) => (
                    <NodeItem
                      key={def.type}
                      nodeType={def.type}
                      title={def.label}
                      description={def.description}
                      icon={def.icon}
                    />
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
