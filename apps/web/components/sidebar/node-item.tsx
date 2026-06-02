"use client";

import { nodeIconMap } from "@/components/workflow/registry/node-icons";

type NodeItemProps = {
  nodeType: string;
  title: string;
  description?: string;
  icon: string;
};

export function NodeItem({ nodeType, title, description, icon }: NodeItemProps) {
  const Icon = nodeIconMap[icon] ?? nodeIconMap.input;
  return (
    <div
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("application/orqly-node", JSON.stringify({ nodeType }));
        event.dataTransfer.effectAllowed = "move";
      }}
      className="cursor-grab rounded-lg border border-slate-800 bg-slate-900 p-3 transition hover:border-slate-700 hover:bg-slate-800/70 active:cursor-grabbing"
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-slate-200" />
          <p className="text-sm font-medium text-slate-100">{title}</p>
        </div>
      </div>
      {description ? <p className="text-xs text-slate-400">{description}</p> : null}
    </div>
  );
}
