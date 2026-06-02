"use client";

import type { PropsWithChildren } from "react";

export function Field({ label, children }: PropsWithChildren<{ label: string }>) {
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      {children}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        "w-full rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-100",
        "placeholder:text-slate-500 outline-none transition focus:border-slate-600",
        props.className ?? ""
      ].join(" ")}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={[
        "min-h-[84px] w-full resize-y rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-100",
        "placeholder:text-slate-500 outline-none transition focus:border-slate-600",
        props.className ?? ""
      ].join(" ")}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={[
        "w-full rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-100",
        "outline-none transition focus:border-slate-600",
        props.className ?? ""
      ].join(" ")}
    />
  );
}

export function ErrorText({ children }: PropsWithChildren) {
  return <p className="text-[11px] text-rose-300">{children}</p>;
}

