"use client";

import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type LogLevel = "INFO" | "DEBUG" | "ERROR";

type LogEntry = {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
};

const placeholderLogs: LogEntry[] = [
  {
    id: "1",
    timestamp: "12:04:01.234",
    level: "INFO",
    message: "Waiting for workflow execution..."
  },
  {
    id: "2",
    timestamp: "12:04:01.235",
    level: "DEBUG",
    message: "Console events will stream here."
  },
  {
    id: "3",
    timestamp: "12:04:01.236",
    level: "DEBUG",
    message: "Placeholder for run-time logs."
  }
];

const levelBadgeVariant: Record<LogLevel, "info" | "debug" | "error"> = {
  INFO: "info",
  DEBUG: "debug",
  ERROR: "error"
};

type ExecutionStatus = "idle" | "running" | "success" | "failed";

type ExecutionConsoleProps = {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
};

export function ExecutionConsole({
  collapsed = false,
  onToggleCollapse
}: ExecutionConsoleProps) {
  const status = "idle" as ExecutionStatus;

  return (
    <section
      className={cn(
        "shrink-0 border-t-2 border-brand/40 bg-background transition-all",
        collapsed ? "h-9" : "h-44"
      )}
    >
      <div className="flex h-9 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          <h3 className="font-display text-xs font-semibold text-foreground">Execution Log</h3>
          <Badge
            variant={status === "idle" ? "idle" : status === "success" ? "run" : "error"}
            className="gap-1"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                status === "idle" && "bg-muted-foreground",
                status === "running" && "animate-status-pulse bg-amber-400",
                status === "success" && "bg-run",
                status === "failed" && "bg-destructive"
              )}
              aria-hidden
            />
            {status === "idle" ? "Idle" : status}
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            disabled
            className="h-7 px-2 text-xs"
            aria-label="Clear execution log"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand execution console" : "Collapse execution console"}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>

      {!collapsed ? (
        <ScrollArea className="h-[calc(11rem-2.25rem)]">
          <div className="space-y-0.5 p-3 font-mono text-xs">
            {placeholderLogs.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 py-0.5">
                <span className="shrink-0 text-muted-foreground">{entry.timestamp}</span>
                <Badge
                  variant={levelBadgeVariant[entry.level]}
                  className="shrink-0 font-mono text-[10px]"
                >
                  {entry.level}
                </Badge>
                <span className="text-foreground">{entry.message}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      ) : null}
    </section>
  );
}
