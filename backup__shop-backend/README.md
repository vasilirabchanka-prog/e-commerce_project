# Shop Backend — PostgreSQL + OpenSearch

REST API for an e-commerce product catalog. **No Docker.** Data in **PostgreSQL**, search and filters in **OpenSearch**.

## Prerequisites (local)

1. **PostgreSQL** — create database `shop_catalog`
2. **OpenSearch** — running on `http://localhost:9200` (API starts without it, but search uses Postgres until OpenSearch is up)
3. **Node.js** 18+

### Start OpenSearch on Windows

If OpenSearch fails with **`No SSL configuration found`**, add to `c:\opensearch-3.6.0\config\opensearch.yml`:

```yaml
plugins.security.disabled: true
discovery.type: single-node
network.host: 127.0.0.1
```

Full guide: [docs/opensearch-windows-local.md](docs/opensearch-windows-local.md)

Then run `opensearch.bat` and verify:

```powershell
Invoke-WebRequest http://localhost:9200 -UseBasicParsing
```

## Setup

```powershell
cd backup__shop-backend
npm install

# If .env is missing:
copy .env.example .env
# Edit .env — DATABASE_URL user/password must match PostgreSQL

# In psql or pgAdmin, once:
#   CREATE DATABASE shop_catalog;

npm run setup
npm start
```

Or step by step: `npm run db:generate` → `npm run db:push` → `npm run db:seed`

Open **http://localhost:3000/** for API documentation.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start API (auto-seeds if DB empty) |
| `npm run dev` | Start with file watch |
| `npm run db:push` | Apply Prisma schema to Postgres |
| `npm run db:seed` | Sample categories & products |
| `npm run search:reindex` | Rebuild OpenSearch index from Postgres |

## Architecture

```text
HTTP API (Express)
    ├── PostgreSQL — categories, products (source of truth)
    └── OpenSearch — search, filters, sort, pagination
```

On create/delete product: Postgres + OpenSearch stay in sync.  
Categories: Postgres only (search uses `categoryId` / `categoryName` on products).

## Health check

`GET /api/health` returns:

```json
{
  "success": true,
  "status": "ok",
  "products": 8,
  "postgres": "ok",
  "opensearch": "ok"
}
```

## Environment

See `.env.example` for `DATABASE_URL`, `OPENSEARCH_URL`, optional auth, `PORT`.

## Frontend

Point `shop-frontend_inspect_db` (or any client) to `http://localhost:3000` — API contract unchanged; CORS enabled.
