# Homeroom

Homeroom is a multi-tenant student attendance register built with React 19, TypeScript, Tailwind CSS 4, TanStack Router/Start, and a Python FastAPI backend backed by PostgreSQL (with SQLite fallback for local development).

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## Features

- **School Account Isolation**: Each school registers its own account; classes, students, and attendance queries are scoped by `school_id`.
- **Daily Roll Call**: Tap-to-save status picker (`Present`, `Late`, `Absent`, `Excused`), clear-day toggle, "Mark rest present", school-day stepper (skips weekends), and completion progress bar.
- **Roster Management**: Create and delete classes (subject, grade/section, room, teacher, accent color), add/edit/remove students, and native confirmation dialogs before destructive actions and sign-out.
- **Reports & Student Profiles**: Date-range presets (`This week`, `This month`, `Last 10 days`, `Year to date`), class filter, search, sortable table, Recharts daily trend and class comparison charts, and per-student calendar heatmap dialog.
- **CSV Export**: RFC 4180 CSV download with formula-injection neutralization (handles leading whitespace, tabs, carriage returns, and `= + - @` prefixes).
- **Security Controls**: Argon2 password hashing (`pwdlib`), opaque server-side sessions referenced by HS256 JWT in `HttpOnly` cookies, per-session CSRF token + trusted `Origin` enforcement, sliding-window rate limiting on login/register, security headers (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `Cache-Control: no-store` on `/api/*`, HSTS in production), strict Pydantic input validation, and disabled OpenAPI docs in production.

## Screenshots

| Overview | Take Roll |
| :---: | :---: |
| ![Overview](docs/screenshots/02-dashboard-overview.png) | ![Roll Call](docs/screenshots/03-attendance-roll-call.png) |

| Reports | Student Detail Heatmap |
| :---: | :---: |
| ![Reports](docs/screenshots/05-attendance-reports.png) | ![Student Heatmap](docs/screenshots/06-student-detail-heatmap.png) |

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, TanStack Router & Start, Tailwind CSS 4, Zustand, Radix UI, Lucide Icons, Recharts, Sonner, Vite 8, Nitro 3 |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy 2.0, Pydantic 2, `pwdlib` (Argon2), PyJWT, Uvicorn |
| **Database** | PostgreSQL 17 (production / Docker), SQLite (local development fallback) |
| **Deployment** | Docker Compose (Nginx + Nitro Node server + FastAPI + Postgres), Render (Docker, Singapore), Vercel (Nitro + Python serverless function) |

## Project Structure

```text
Homeroom/
├── api/                     # Vercel Python ASGI entrypoint & requirements
├── backend/
│   ├── app/main.py          # FastAPI app, models, auth, CSRF, rate limits, routes
│   ├── migrations/0001_init.sql
│   ├── tests/test_api.py    # API, isolation, CSRF, headers, validation & rate-limit tests
│   ├── Dockerfile           # Multi-stage non-root production API image
│   ├── Procfile
│   └── requirements.txt
├── docker/nginx.conf        # Reverse proxy for Docker Compose (same-origin /api/)
├── docs/screenshots/        # Application screenshots
├── public/                  # Static assets and favicon
├── scripts/                 # Dev, build, migration, and screenshot scripts
├── src/
│   ├── components/          # Shell, charts, heatmap, confirm dialog, UI primitives
│   ├── lib/                 # Zustand store, date/stats helpers, tests
│   ├── routes/              # index, attendance, reports, roster, __root
│   └── styles.css           # Tailwind 4 theme & glassmorphic motion styles
├── .env.example             # Safe configuration template
├── Dockerfile               # Multi-stage non-root Nitro Node server image
├── docker-compose.yml       # Postgres + backend + frontend + nginx proxy
├── render.yaml              # Render Blueprint (Docker web service in Singapore)
├── vercel.json              # Vercel rewrites & security headers
└── vite.config.ts           # Vite & Nitro preset config (vercel / node-server)
```

## Prerequisites

- **Node.js** 22+
- **Python** 3.11+ (3.12 recommended)
- **Docker** & Docker Compose (optional, for containerized run)

## Local Development

### 1. Start the Backend API

```powershell
python -m venv backend\.venv
backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
Set-Location backend
.venv\Scripts\python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Defaults to SQLite at `backend/homeroom.db` when `DATABASE_URL` is unset.

### 2. Start the Frontend

In a second terminal:

```powershell
npm install
npm run dev
```

Open `http://localhost:8080`. Vite proxies `/api` to `http://127.0.0.1:8000`.

## Configuration

Copy `.env.example` to `.env` and fill in strong random values:

| Variable | Purpose | Default (dev) |
| :--- | :--- | :--- |
| `APP_ENV` | `development`, `test`, or `production` (fails closed on unknown values) | `development` |
| `DATABASE_URL` | PostgreSQL connection URL (required in production) | `sqlite:///./homeroom.db` |
| `SECRET_KEY` | Signing/HMAC secret, min 32 chars (required in production) | Dev-only placeholder |
| `COOKIE_SECURE` | `Secure` flag on session/CSRF cookies (required `true` in production) | `false` |
| `COOKIE_SAMESITE` | `lax`, `strict`, or `none` (`none` requires `COOKIE_SECURE=true`) | `lax` |
| `CORS_ORIGINS` | Comma-separated trusted origins (wildcard `*` rejected in production) | `http://localhost:8080,http://127.0.0.1:8080` |
| `VITE_API_URL` | API base URL baked into frontend build (empty = same-origin `/api`) | `""` |

## Docker

Run the full production-style stack (PostgreSQL 17, FastAPI backend, Nitro Node frontend, and Nginx reverse proxy on a single origin):

```bash
cp .env.example .env
# Edit .env: set strong POSTGRES_PASSWORD and SECRET_KEY (32+ chars)
# For local HTTP testing keep APP_ENV=development and COOKIE_SECURE=false
docker compose up --build -d
```

Open **http://localhost:8080** once healthchecks pass.

Common commands:

```bash
docker compose logs -f          # Follow logs
docker compose stop             # Stop containers (keeps database volume)
docker compose down             # Stop and remove containers (keeps database volume)
docker compose down -v          # Stop and DELETE persistent PostgreSQL data
```

Scan images for vulnerabilities:

```bash
docker scout cves homeroom-backend:latest
# or with Trivy
trivy image homeroom-backend:latest
```

## Deployment

- **All-in-one Vercel:** Deploy the repo with `DATABASE_URL`, `SECRET_KEY` (32+ chars), `APP_ENV=production`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=lax`, and `CORS_ORIGINS=https://<your-app>.vercel.app`. Apply `backend/migrations/0001_init.sql` to PostgreSQL first.
- **Render (Singapore) + Vercel split:** Use `render.yaml` (`region: singapore`, `runtime: docker`, `rootDir: backend`, `healthCheckPath: /health`). Set `DATABASE_URL` and `CORS_ORIGINS` on Render, then deploy the frontend to Vercel with `VITE_API_URL=https://<your-render-service>.onrender.com`.

## Testing & Verification

```powershell
# Backend API & security tests
backend\.venv\Scripts\python.exe -m unittest discover -s backend\tests -v

# Frontend checks & build
npm run typecheck
npm run lint
npm test
npm run build
```

## Known Limitations

- Rate limiting in `backend/app/main.py` is in-memory per worker process; use Redis or an edge WAF for multi-replica deployments.
- No email-based password reset flow is implemented yet.
- `docs/screenshots/` currently shows the pre-redesign UI; re-run `npm run screenshots` to refresh them.

## License

Licensed under the [MIT License](LICENSE).
