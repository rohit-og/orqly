export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-start justify-center gap-6 px-6 py-20">
      <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-300">
        Orqly Platform
      </span>
      <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Build, run, and observe AI workflows.
      </h1>
      <p className="max-w-2xl text-base text-slate-300">
        This is the monorepo foundation for Orqly. The frontend is powered by
        Next.js App Router with TypeScript, TailwindCSS, and ESLint.
      </p>
    </main>
  );
}
