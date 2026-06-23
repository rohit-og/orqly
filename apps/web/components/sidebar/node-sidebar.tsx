"use client";

import { Brain, ChevronDown, ChevronRight, FileOutput, LogIn, Plug, Search, Sparkles } from "lucide-react";
import { useMemo, useState, type ComponentType } from "react";

import { NodeItem } from "./node-item";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { NodeSidebarGroup } from "@/components/workflow/registry/node-interfaces";
import { useNodeDefinitions } from "@/components/workflow/registry/use-node-registry";
import { groupDotClass } from "@/lib/node-accent";
import { cn } from "@/lib/utils";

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
    <aside className="flex h-full min-h-0 w-full flex-col bg-background">
      <div className="border-b border-border px-4 py-3">
        <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          Nodes
        </p>
        <h2 className="mt-0.5 font-display text-sm font-semibold text-foreground">
          Node Library
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Drag nodes onto the canvas to build your workflow.
        </p>
      </div>

      <div className="border-b border-border px-4 py-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search nodes..."
            className="h-8 pl-8 text-xs"
            aria-label="Search nodes"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-3 p-4">
          {groupsToRender.length === 0 ? (
            <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-surface/50 px-4 py-8 text-center">
              <Search className="mb-2 h-5 w-5 text-muted-foreground" aria-hidden />
              <p className="text-sm font-medium text-foreground">No matching nodes</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try a different search term or clear the filter.
              </p>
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
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-md border border-border bg-surface/50 px-2.5 py-2 transition-colors",
                    "hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  )}
                  aria-expanded={isOpen}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={cn("h-2 w-2 shrink-0 rounded-full", groupDotClass[group])}
                      aria-hidden
                    />
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                    <span className="text-xs font-medium text-foreground">{group}</span>
                    <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
                      {items.length}
                    </Badge>
                  </span>
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                  )}
                </button>

                {isOpen ? (
                  <div className="space-y-1.5">
                    {items.map((def) => (
                      <NodeItem
                        key={def.type}
                        nodeType={def.type}
                        title={def.label}
                        description={def.description}
                        icon={def.icon}
                        accent={def.accent}
                      />
                    ))}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </ScrollArea>
    </aside>
  );
}
