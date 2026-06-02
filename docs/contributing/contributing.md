# Contributing to Orqly

Thank you for contributing to Orqly.

## Development Setup

### Requirements

- Node.js
- pnpm
- Python 3.11+
- Docker

---

## Local Development

```bash
pnpm install
docker compose up
```

---

## Project Structure

```txt
apps/
  web/
  api/

packages/
  ui/
  workflow-engine/
  nodes/
```

---

## Development Rules

- Use TypeScript for frontend code
- Use async-first backend architecture
- Follow existing Cursor rules
- Keep components modular
- Avoid large files and tightly coupled logic

---

## Commit Style

Use conventional commits.

Examples:

```bash
feat: add workflow execution engine
fix: resolve React Flow edge rendering
docs: update architecture overview
```

---

## Pull Requests

Please:

- keep PRs focused
- include screenshots for UI changes
- explain architectural decisions
- avoid unrelated refactors

---

## Architecture Philosophy

Orqly prioritizes:

- observability
- modularity
- extensibility
- developer experience

Avoid unnecessary complexity.
