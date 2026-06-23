import type { ComponentType, PropsWithChildren } from "react";
import { Handle, Position } from "reactflow";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import type {
  NodeAccent,
  NodeExecutionStatus
} from "@/components/workflow/registry/node-interfaces";
import {
  accentBgClass,
  accentBorderClass,
  accentStripeClass,
  accentTextClass
} from "@/lib/node-accent";
import { cn } from "@/lib/utils";

type BaseNodeProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  icon?: ComponentType<{ className?: string }>;
  accent?: NodeAccent;
  selected?: boolean;
  executionStatus?: NodeExecutionStatus;
}>;

const statusIconMap: Record<
  Exclude<NodeExecutionStatus, "idle">,
  ComponentType<{ className?: string }>
> = {
  running: Loader2,
  success: CheckCircle2,
  failed: XCircle
};

export function BaseNode({
  title,
  subtitle,
  icon: Icon,
  accent = "io",
  selected = false,
  executionStatus = "idle",
  children
}: BaseNodeProps) {
  const StatusIcon =
    executionStatus !== "idle" ? statusIconMap[executionStatus] : null;

  return (
    <div
      className={cn(
        "relative min-w-[220px] overflow-visible rounded-xl border bg-surface shadow-node transition-shadow",
        accentBorderClass[accent],
        selected && "shadow-glow ring-2 ring-brand/40",
        executionStatus === "running" && "animate-pulse-ring",
        executionStatus === "success" && "ring-1 ring-run/50",
        executionStatus === "failed" && "ring-1 ring-destructive/50"
      )}
    >
      <div
        className={cn("absolute bottom-3 left-0 top-3 w-1 rounded-full", accentStripeClass[accent])}
        aria-hidden
      />

      <div className="border-b border-border px-3 py-2 pl-4">
        <div className="flex items-center gap-2">
          {Icon ? (
            <div
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                accentBgClass[accent]
              )}
            >
              <Icon className={cn("h-3.5 w-3.5", accentTextClass[accent])} aria-hidden />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{title}</p>
            {subtitle ? (
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </div>
          {StatusIcon ? (
            <StatusIcon
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                executionStatus === "running" && "animate-spin text-run",
                executionStatus === "success" && "text-run",
                executionStatus === "failed" && "text-destructive"
              )}
              aria-label={`Status: ${executionStatus}`}
            />
          ) : null}
        </div>
      </div>

      <div className="px-3 py-2 pl-4 text-xs text-muted-foreground">{children}</div>

      <Handle
        type="target"
        position={Position.Left}
        className={cn(
          "!h-3 !w-3 !border-2 !border-border !bg-surface transition-colors",
          "hover:!border-brand hover:!bg-brand/20"
        )}
      />
      <Handle
        type="source"
        position={Position.Right}
        className={cn(
          "!h-3 !w-3 !border-2 !border-border !bg-surface transition-colors",
          "hover:!border-brand hover:!bg-brand/20"
        )}
      />
    </div>
  );
}
