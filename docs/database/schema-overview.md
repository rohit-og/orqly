# Database Schema Overview

## Core Tables

### tenants

Represents organizations/workspaces.

### users

User accounts and memberships.

### workflows

Workflow definitions and metadata.

### workflow_versions

Versioned workflow snapshots.

### executions

Workflow execution instances.

### execution_steps

Individual node execution records.

---

## Multi-Tenancy

All tenant-owned tables include:

- tenant_id

This enables workspace isolation.

---

## Workflow Storage

Workflow graphs are stored using JSONB.

Stored data includes:

- nodes
- edges
- metadata
- node configuration

---

## Execution Persistence

Execution state is persisted for:

- retries
- observability
- debugging
- replayability

---

## Future Additions

Planned future tables:

- api_keys
- templates
- telemetry_events
- audit_logs
