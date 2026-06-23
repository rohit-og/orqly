# Local Development

## Requirements

- Node.js
- pnpm
- Python 3.11+
- Docker

---

## Install Dependencies

```bash
pnpm install
```

The API dev script automatically creates `apps/api/.venv` and installs Python dependencies on first run.

To install API dependencies manually:

```bash
cd apps/api
python3 -m venv .venv
.venv/bin/pip install -e ".[dev]"
```

---

## Start Infrastructure

```bash
docker compose -f docker/docker-compose.yml up
```

This starts:

- PostgreSQL
- Redis

---

## Start All Apps

From the repo root:

```bash
pnpm dev
```

This starts the web app and API. If one port is already in use, Turbo continues starting the other app and prints a clear error for the blocked service.

Or run apps individually:

```bash
pnpm dev:web   # http://localhost:3000
pnpm dev:api   # http://localhost:8000
```

If you already have one app running in another terminal, start only the missing one with `pnpm dev:web` or `pnpm dev:api`.

---

## Start Frontend

```bash
pnpm dev:web
```

---

## Start Backend

```bash
pnpm dev:api
```

---

## Database Migrations

With PostgreSQL running:

```bash
cd apps/api
.venv/bin/pip install -e ".[dev]"
.venv/bin/alembic upgrade head
```

This creates the `workflows` and `workflow_versions` tables used by workflow persistence.

---

## Environment Variables

Copy:

```bash
cp .env.example .env
```

Configure:

- `DATABASE_URL`
- `REDIS_URL`
- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_TENANT_ID`
- `OPENAI_API_KEY`

---

## Recommended Tools

- Cursor
- Docker Desktop
- Postman
- pgAdmin
