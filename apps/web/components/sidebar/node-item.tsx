"use client";

import { GripVertical } from "lucide-react";

import { nodeIconMap } from "@/components/workflow/registry/node-icons";
import type { NodeAccent } from "@/components/workflow/registry/node-interfaces";
import {
  accentBgClass,
  accentStripeClass,
  accentTextClass
} from "@/lib/node-accent";
import { cn } from "@/lib/utils";

type NodeItemProps = {
  nodeType: string;
  title: string;
  description?: string;
  icon: string;
  accent: NodeAccent;
};

export function NodeItem({ nodeType, title, description, icon, accent }: NodeItemProps) {
  const Icon = nodeIconMap[icon] ?? nodeIconMap.input;

  return (
    <div
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("application/orqly-node", JSON.stringify({ nodeType }));
        event.dataTransfer.effectAllowed = "move";
      }}
      className={cn(
        "group relative cursor-grab overflow-hidden rounded-lg border border-border bg-surface/60 p-3 transition-all",
        "hover:border-border/80 hover:bg-surface active:cursor-grabbing active:opacity-70",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
      tabIndex={0}
      role="button"
      aria-label={`Drag ${title} node to canvas`}
    >
      <div
        className={cn("absolute bottom-0 left-0 top-0 w-1", accentStripeClass[accent])}
        aria-hidden
      />

      <div className="flex items-start gap-2 pl-2">
        <div
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
            accentBgClass[accent]
          )}
        >
          <Icon className={cn("h-3.5 w-3.5", accentTextClass[accent])} aria-hidden />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium text-foreground">{title}</p>
            <GripVertical
              className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden
            />
          </div>
          {description ? (
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
