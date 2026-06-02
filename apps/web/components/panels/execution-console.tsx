const logItems = [
  "[info] Waiting for workflow execution...",
  "[info] Console events will stream here.",
  "[debug] Placeholder for run-time logs."
];

export function ExecutionConsole() {
  return (
    <section className="h-40 border-t border-slate-800 bg-slate-950">
      <div className="flex h-9 items-center justify-between border-b border-slate-800 px-4">
        <h3 className="text-xs font-medium uppercase tracking-wide text-slate-300">
          Execution Console
        </h3>
        <span className="text-[11px] text-slate-500">Idle</span>
      </div>

      <div className="space-y-1 overflow-y-auto p-3 font-mono text-xs text-slate-400">
        {logItems.map((item) => (
          <p key={item}>{item}</p>
        ))}
      </div>
    </section>
  );
}
