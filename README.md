# Orqly

Orqly is an operational infrastructure platform for AI workflows and autonomous agents.

This repository is a scalable monorepo foundation focused on developer experience, modularity, and contributor-friendly architecture.

## Monorepo Layout

```text
orqly/
├── apps/
│   ├── web/                # Next.js App Router frontend
│   └── api/                # FastAPI backend
├── packages/
│   ├── ui/                 # Shared UI primitives
│   ├── shared-types/       # Shared TypeScript contracts
│   ├── workflow-engine/    # Workflow execution domain logic
│   ├── nodes/              # Node definitions/registry
│   └── sdk/                # Client SDK foundations
├── docs/
├── docker/
├── .cursor/
├── .github/
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
└── tsconfig.base.json
```

## Stack

- **Package manager**: pnpm workspaces
- **Build orchestration**: Turborepo
- **Frontend**: Next.js (App Router), TypeScript, TailwindCSS, ESLint
- **Backend**: FastAPI (async-first, modular architecture)
- **Infra local dev**: Docker Compose (PostgreSQL + Redis)

## Quick Start

### 1) Install dependencies

```bash
pnpm install
```

### 2) Run development mode

```bash
pnpm dev
```

### 3) Useful scripts

- `pnpm dev` - run all package dev servers via Turbo
- `pnpm build` - build all buildable workspaces
- `pnpm lint` - run lint tasks across workspaces
- `pnpm format` - run format tasks across workspaces

## Contributing

- Keep modules focused and small.
- Place business logic in services/repositories (not route handlers).
- Reuse shared contracts from `packages/shared-types`.
- Prefer explicit types and predictable boundaries.

Detailed conventions live in `.cursor/rules`.

