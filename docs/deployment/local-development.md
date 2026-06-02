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

---

## Start Infrastructure

```bash
docker compose up
```

This starts:

- PostgreSQL
- Redis

---

## Start Frontend

```bash
cd apps/web
pnpm dev
```

---

## Start Backend

```bash
cd apps/api
uvicorn main:app --reload
```

---

## Environment Variables

Copy:

```bash
cp .env.example .env
```

Configure:

- DATABASE_URL
- REDIS_URL
- OPENAI_API_KEY

---

## Recommended Tools

- Cursor
- Docker Desktop
- Postman
- pgAdmin
