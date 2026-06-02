"use client";

import { useMemo, useState } from "react";
import { z } from "zod";

import { nodeIconMap } from "@/components/workflow/registry/node-icons";
import { getNodeDefinition } from "@/components/workflow/registry/node-registry";
import { useWorkflowStore } from "@/components/workflow/store/workflow-store";
import { ErrorText, Field, Input, Select, Textarea } from "@/components/shared/form-controls";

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
    <aside className="flex h-full min-h-0 w-full flex-col border-l border-slate-800 bg-slate-950">
      <div className="border-b border-slate-800 px-4 py-3">
        <h2 className="text-sm font-medium text-slate-200">Properties</h2>
        <p className="mt-1 text-xs text-slate-400">
          Configure selected node and workflow metadata.
        </p>
      </div>

      <div className="space-y-3 overflow-y-auto p-4 text-xs">
        {!selectedNode || !definition ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
            <p className="font-medium text-slate-200">No node selected</p>
            <p className="mt-1 text-slate-400">
              Select a node on canvas to edit settings.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3">
              <div className="flex items-center gap-2">
                {nodeIconMap[definition.icon] ? (
                  (() => {
                    const Icon = nodeIconMap[definition.icon]!;
                    return <Icon className="h-4 w-4 text-slate-200" />;
                  })()
                ) : null}
                <p className="text-sm font-medium text-slate-100">{definition.label}</p>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {definition.description ?? "Node settings"}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">id: {selectedNode.id}</p>
            </div>

            <div className="space-y-4 rounded-lg border border-slate-800 bg-slate-950/40 p-3">
              {!shape ? (
                <p className="text-[11px] text-slate-400">
                  This node’s config schema is not a simple object yet.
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
                      ? (typeName === "ZodEnum"
                          ? (Array.isArray(fieldDef?.values) ? (fieldDef?.values as string[]) : undefined)
                          : Array.isArray(fieldDef?.innerType?._def?.values)
                            ? (fieldDef?.innerType?._def?.values as string[])
                            : undefined)
                      : undefined);

                  return (
                    <div key={key}>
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
                          <p className="text-[11px] text-slate-400">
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
