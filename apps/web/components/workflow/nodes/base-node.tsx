import type { ComponentType, PropsWithChildren } from "react";
import { Handle, Position } from "reactflow";

type BaseNodeProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  icon?: ComponentType<{ className?: string }>;
}>;

export function BaseNode({ title, subtitle, icon: Icon, children }: BaseNodeProps) {
  return (
    <div className="relative min-w-[220px] overflow-visible rounded-xl border border-slate-800 bg-slate-950 shadow-sm">
      <div className="border-b border-slate-800 px-3 py-2">
        <div className="flex items-center gap-2">
          {Icon ? <Icon className="h-4 w-4 text-slate-200" /> : null}
          <p className="text-sm font-medium text-slate-100">{title}</p>
        </div>
        {subtitle ? <p className="text-xs text-slate-400">{subtitle}</p> : null}
      </div>
      <div className="px-3 py-2 text-xs text-slate-300">{children}</div>

      <Handle
        type="target"
        position={Position.Left}
        className="h-2.5 w-2.5 border border-slate-700 bg-slate-900"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="h-2.5 w-2.5 border border-slate-700 bg-slate-900"
      />
    </div>
  );
}

