# URL Shortener

A self-hosted URL shortener with click analytics. Built with Bun + Hono + Drizzle ORM + PostgreSQL.

## Features

- Create short links with optional custom slugs
- Automatic 6-character slug generation
- Click tracking per link
- Simple web UI to create and manage links
- Admin token authentication for API access
- Health check endpoint

## Deploy to Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template/URL_SHORTENER_TEMPLATE_ID)

### Manual Deploy

1. **Clone or fork this repository**

2. **Create a Railway project with PostgreSQL**
   - Add a PostgreSQL service to your Railway project
   - Railway automatically sets the `DATABASE_URL` environment variable

3. **Set environment variables**
   - `ADMIN_TOKEN`: A secret token used to authenticate API requests (set this in Railway dashboard)

4. **Add and run the migration**
   ```bash
   bun run migrate
   ```
   Or, in Railway, add a `bun run migrate` command as a start command or run it via Railway CLI.

5. **Deploy**
   Railway automatically detects `bun start` from package.json.

## Local Development

### Prerequisites

- [Bun](https://bun.sh) 1.1+
- PostgreSQL running locally

### Setup

```bash
# Copy env file
cp .env.example .env

# Edit .env with your local PostgreSQL connection string and admin token

# Install dependencies
bun install

# Run migration
bun run migrate

# Start dev server
bun run dev
```

### Usage

The server starts on `http://localhost:3000`.

- **Web UI**: Open `http://localhost:3000` to create and manage links
- **Health check**: `GET /health`
- **Create link (API)**: `POST /api/links`
  ```bash
  curl -X POST http://localhost:3000/api/links \
    -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"url": "https://example.com/long-url"}'
  ```
- **List links (API)**: `GET /api/links`
  ```bash
  curl http://localhost:3000/api/links \
    -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
  ```

## API Reference

### `POST /api/links`

Create a new short link.

**Headers:**
- `Authorization: Bearer <ADMIN_TOKEN>`

**Body (JSON):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `url` | string | Yes | The long URL to shorten |
| `slug` | string | No | Custom slug (1-32 chars). Auto-generated if omitted. |

**Response (201):**
```json
{ "slug": "abc123", "url": "https://example.com/long-url" }
```

### `GET /api/links`

List all links (ordered by creation date, newest first).

**Headers:**
- `Authorization: Bearer <ADMIN_TOKEN>`

**Response (200):**
```json
[
  { "slug": "abc123", "url": "https://example.com/long-url", "clicks": 5, "createdAt": "2024-01-01T00:00:00.000Z" }
]
```

### `GET /:slug`

Redirect to the long URL and increment click counter.

### `GET /health`

Health check endpoint. Returns `{ "status": "ok" }`.