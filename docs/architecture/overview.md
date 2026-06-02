# Orqly Architecture Overview

## System Philosophy

Orqly is designed as an operational infrastructure platform for AI workflows.

The architecture prioritizes:

- modularity
- observability
- execution visibility
- extensibility
- developer experience

---

## High-Level Architecture

```txt
Frontend (Next.js)
        ↓
FastAPI API Layer
        ↓
Workflow Execution Engine
        ↓
Redis Queue / Celery Workers
        ↓
PostgreSQL Persistence Layer
```

---

## Frontend

The frontend provides:

- workflow editor
- execution dashboard
- observability UI
- workflow management

Core technologies:

- Next.js
- React Flow
- Zustand
- TailwindCSS

---

## Backend

The backend is responsible for:

- workflow execution
- orchestration
- persistence
- telemetry
- execution tracing

Core technologies:

- FastAPI
- PostgreSQL
- Redis
- SQLAlchemy 2

---

## Workflow Execution

Workflows are stored as graph definitions.

Execution engine responsibilities:

- DAG traversal
- node execution
- execution state persistence
- event emission
- retry handling

---

## Observability

Every workflow execution emits:

- execution events
- step traces
- latency metrics
- token usage
- execution logs

Observability is a first-class platform feature.

---

## Multi-Tenancy

All tenant-owned resources include:

- tenant_id

Tenant isolation is enforced at the application layer.
