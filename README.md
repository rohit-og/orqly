# Orqly

Operational infrastructure for AI workflows and autonomous agents.

Orqly is an open-source platform for building, executing, tracing, and debugging AI workflows visually.

The platform combines:

- workflow orchestration
- execution infrastructure
- observability
- multi-tenant architecture
- developer tooling

into a modern AI operations platform.

---

## Features

### Workflow Builder

- Visual node-based editor
- Drag-and-drop workflow creation
- Extensible node architecture

### Execution Engine

- Async workflow execution
- Execution state tracking
- Retry-ready architecture

### Observability

- Step-by-step execution tracing
- Token and latency tracking
- Structured execution logs

### Infrastructure

- Multi-tenant ready architecture
- FastAPI backend
- Next.js frontend
- PostgreSQL + Redis

---

## Tech Stack

### Frontend

- Next.js
- TypeScript
- TailwindCSS
- React Flow
- Zustand

### Backend

- FastAPI
- SQLAlchemy 2
- PostgreSQL
- Redis
- Celery

---

## Monorepo Structure

```txt
apps/
  web/
  api/

packages/
  ui/
  shared-types/
  workflow-engine/
  nodes/
  sdk/
```

---

## Development

### Start Local Development

```bash
pnpm install
docker compose up
```

---

## Roadmap

- [x] Monorepo setup
- [x] Workflow editor foundation
- [x] FastAPI backend architecture
- [ ] Workflow execution engine
- [ ] Observability dashboard
- [ ] Multi-tenant support
- [ ] Sandbox execution

---

## Contributing

Contributions are welcome.

Please read:

- docs/contributing/contributing.md

---

## License

MIT
