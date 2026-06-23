"use client";

import { useMemo, useState } from "react";
import { Check, Copy, MousePointerClick } from "lucide-react";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { ErrorText, Field, Input, Select, Textarea } from "@/components/shared/form-controls";
import { nodeIconMap } from "@/components/workflow/registry/node-icons";
import { getNodeDefinition } from "@/components/workflow/registry/node-registry";
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";
import {
  accentBgClass,
  accentStripeClass,
  accentTextClass
} from "@/lib/node-accent";
import { cn } from "@/lib/utils";

type FieldErrorMap = Record<string, string | undefined>;

type UnknownZodDef = {
  typeName?: string;
  shape?: unknown;
  values?: unknown;
  innerType?: { _def?: UnknownZodDef };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getZodObjectShape(schema: z.ZodTypeAny): Record<string, z.ZodTypeAny> | null {
  const def = (schema as unknown as { _def?: UnknownZodDef })._def;
  const shape = def?.shape;
  if (!shape) return null;

  const raw = typeof shape === "function" ? (shape as () => unknown)() : shape;
  if (!isRecord(raw)) return null;

  const out: Record<string, z.ZodTypeAny> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (value instanceof z.ZodType) out[key] = value as z.ZodTypeAny;
  }
  return Object.keys(out).length ? out : null;
}

function validate(schema: z.ZodTypeAny, value: unknown): FieldErrorMap {
  const result = schema.safeParse(value);
  if (result.success) return {};

  const errors: FieldErrorMap = {};
  for (const issue of result.error.issues) {
    const key = issue.path?.[0];
    if (typeof key === "string" && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

function CopyableNodeId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(id);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              "flex w-full cursor-pointer items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2 py-1 font-mono text-[10px] text-muted-foreground transition-colors",
              "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
            aria-label={`Copy node ID: ${id}`}
          >
            <span className="truncate">{id}</span>
            {copied ? (
              <Check className="h-3 w-3 shrink-0 text-run" aria-hidden />
            ) : (
              <Copy className="h-3 w-3 shrink-0" aria-hidden />
            )}
          </button>
        </TooltipTrigger>
      <TooltipContent>{copied ? "Copied" : "Click to copy"}</TooltipContent>
    </Tooltip>
  );
}

export function PropertiesPanel() {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const nodes = useWorkflowStore((s) => s.nodes);
  const updateSelectedNodeConfig = useWorkflowStore((s) => s.updateSelectedNodeConfig);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  const definition = useMemo(() => {
    if (!selectedNode) return null;
    if (!selectedNode.type) return null;
    return getNodeDefinition(selectedNode.type);
  }, [selectedNode]);

  const config = useMemo(
    () => (selectedNode?.data?.config ?? {}) as Record<string, unknown>,
    [selectedNode?.data?.config]
  );
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const shape = useMemo(() => {
    if (!definition) return null;
    return getZodObjectShape(definition.configSchema as unknown as z.ZodTypeAny);
  }, [definition]);

  const errors = useMemo(() => {
    if (!definition) return {};
    if (!Object.values(touched).some(Boolean)) return {};
    return validate(definition.configSchema as unknown as z.ZodTypeAny, config);
  }, [config, definition, touched]);

  return (
    <aside className="flex h-full min-h-0 w-full flex-col bg-background">
      <div className="border-b border-border px-4 py-3">
        <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          Inspector
        </p>
        <h2 className="mt-0.5 font-display text-sm font-semibold text-foreground">Properties</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Configure the selected node.
        </p>
      </div>

      <div className="space-y-3 overflow-y-auto p-4 text-xs">
        {!selectedNode || !definition ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-surface/50 px-4 py-10 text-center">
            <MousePointerClick
              className="mb-3 h-6 w-6 text-muted-foreground"
              aria-hidden
            />
            <p className="text-sm font-medium text-foreground">No node selected</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Click a node on the canvas to edit its settings.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div
              className={cn(
                "relative overflow-hidden rounded-lg border border-border bg-surface/60 p-3"
              )}
            >
              <div
                className={cn(
                  "absolute bottom-0 left-0 top-0 w-1",
                  accentStripeClass[definition.accent]
                )}
                aria-hidden
              />
              <div className="flex items-center gap-2 pl-2">
                {nodeIconMap[definition.icon] ? (
                  (() => {
                    const Icon = nodeIconMap[definition.icon]!;
                    return (
                      <div
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-md",
                          accentBgClass[definition.accent]
                        )}
                      >
                        <Icon
                          className={cn("h-3.5 w-3.5", accentTextClass[definition.accent])}
                          aria-hidden
                        />
                      </div>
                    );
                  })()
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{definition.label}</p>
                    <Badge variant="outline" className="text-[10px]">
                      {definition.sidebarGroup}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {definition.description ?? "Node settings"}
                  </p>
                </div>
              </div>
              <div className="mt-3 pl-2">
                <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                  Node ID
                </p>
                <CopyableNodeId id={selectedNode.id} />
              </div>
            </div>

            <Separator />

            <div className="space-y-4 rounded-lg border border-border bg-surface/40 p-3">
              <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Configuration
              </p>

              {!shape ? (
                <p className="text-[11px] text-muted-foreground">
                  This node&apos;s config schema is not a simple object yet.
                </p>
              ) : (
                Object.entries(shape).map(([key, fieldSchema]) => {
                  const ui = definition.ui?.fields?.[key];

                  const label = ui?.label ?? key;
                  const widget = ui?.widget;
                  const value = config[key];
                  const err = errors[key];

                  const onTouched = () => setTouched((t) => ({ ...t, [key]: true }));

                  const fieldDef = (fieldSchema as unknown as { _def?: UnknownZodDef })._def;
                  const typeName = fieldDef?.typeName;

                  const innerTypeName = fieldDef?.innerType?._def?.typeName;
                  const effectiveType = typeName === "ZodDefault" ? innerTypeName : typeName;

                  const isEnum = effectiveType === "ZodEnum";
                  const isNumber = effectiveType === "ZodNumber";
                  const isString = effectiveType === "ZodString";

                  const enumValues: string[] | undefined =
                    ui?.options ??
                    (effectiveType === "ZodEnum"
                      ? typeName === "ZodEnum"
                        ? Array.isArray(fieldDef?.values)
                          ? (fieldDef?.values as string[])
                          : undefined
                        : Array.isArray(fieldDef?.innerType?._def?.values)
                          ? (fieldDef?.innerType?._def?.values as string[])
                          : undefined
                      : undefined);

                  const showFieldBadge =
                    definition.type === "llm" && (key === "model" || key === "temperature");

                  return (
                    <div key={key}>
                      <div className="mb-1.5 flex items-center gap-2">
                        {showFieldBadge ? (
                          <Badge variant="outline" className="text-[10px]">
                            {key === "model" ? "Model" : "Temperature"}
                          </Badge>
                        ) : null}
                      </div>
                      <Field label={label}>
                        {widget === "textarea" ? (
                          <Textarea
                            value={typeof value === "string" ? value : ""}
                            onChange={(e) => updateSelectedNodeConfig({ [key]: e.target.value })}
                            onBlur={onTouched}
                          />
                        ) : (widget === "select" || isEnum) && enumValues ? (
                          <Select
                            value={typeof value === "string" ? value : enumValues[0] ?? ""}
                            onChange={(e) => updateSelectedNodeConfig({ [key]: e.target.value })}
                            onBlur={onTouched}
                          >
                            {enumValues.map((v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </Select>
                        ) : isNumber ? (
                          <Input
                            inputMode="numeric"
                            value={typeof value === "number" ? String(value) : ""}
                            onChange={(e) =>
                              updateSelectedNodeConfig({
                                [key]: e.target.value === "" ? "" : Number(e.target.value)
                              })
                            }
                            onBlur={onTouched}
                          />
                        ) : isString ? (
                          <Input
                            value={typeof value === "string" ? value : ""}
                            onChange={(e) => updateSelectedNodeConfig({ [key]: e.target.value })}
                            onBlur={onTouched}
                          />
                        ) : (
                          <p className="text-[11px] text-muted-foreground">
                            Unsupported field type for now.
                          </p>
                        )}

                        {err ? <ErrorText>{err}</ErrorText> : null}
                      </Field>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
