# Implementation Roadmap

Track progress phase by phase. Do not start the next phase until acceptance criteria for the current phase pass.

## Phase 1 — Backend Foundation & Database (`/backend`) | PIC Backend (`nest-coder`)
- [ ] Initialize NestJS (TypeScript) project in `/backend`
- [ ] Configure Prisma ORM + PostgreSQL schema (`incidents` table + indexes)
- [ ] Setup global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`) & CORS
- **Acceptance:** `npx prisma validate` passes; NestJS app builds (`npm run build`).

## Phase 2 — Webhook, OpenAI Triage & Mock Integrations (`/backend`) | PIC Backend (`nest-coder`)
- [ ] Implement `POST /api/webhooks/incoming-message` with DTO validation & `message_id` idempotency
- [ ] Implement `AiTriageService` (OpenAI API via native `fetch` + deterministic mock fallback + safe JSON parser)
- [ ] Implement `IntegrationService` (Notion Sync mock & WhatsApp Auto-Reply mock with 3x retry backoff on `429`/`500`/timeout)
- [ ] Implement dashboard APIs: `GET /api/incidents`, `GET /api/incidents/metrics`, `PATCH /api/incidents/:id/category`, `POST /api/incidents/:id/retry-sync`
- **Acceptance:** End-to-end webhook request creates triaged incident, triggers sync on `High`/`Critical`, and handles override & retry.

## Phase 3 — Automated Tests (`/tests`) | PIC Backend (`nest-coder`)
- [ ] Setup Jest config targeting `/tests`
- [ ] Write test 1: Webhook payload validation (valid & invalid payloads)
- [ ] Write test 2: AI Triage output parsing (valid, markdown-fenced, malformed/invalid enum fallback)
- [ ] Write test 3: External API retry & failure fallback (`429`/`500` transient vs persistent failure)
- **Acceptance:** All tests pass cleanly via single test command.

## Phase 4 — Operational Dashboard (`/frontend`) | PIC Frontend (`react-coder`)
- [ ] Initialize React + Vite + Tailwind CSS in `/frontend`
- [ ] Build Metrics Overview (total, High/Critical count, category distribution)
- [ ] Build Incident Feed Table (badges, urgency filter, priority sort, sync statuses)
- [ ] Wire Manual Category Override & Retry Failed Sync actions
- [ ] Verify loading, empty, error states, mobile responsiveness, and keyboard accessibility
- **Acceptance:** `npm run build` succeeds; all interactive flows verified against backend API.

## Phase 5 — Containerization & Documentation | PIC Backend, PIC Frontend & PM
- [ ] Create `/backend/Dockerfile`, `/frontend/Dockerfile` (Nginx + `/api` proxy), `docker-compose.yml`, `.env.example`
- [ ] Complete `REVIEW_NOTES.md` (Bagian C — Laravel `OrderStatusController` code review)
- [ ] Finalize `README.md` (installation, architecture diagram, how to run tests & demo)
- [ ] Finalize `AI_USAGE.md` (prompts, generated code, manual bug fixes & reviews)
- **Acceptance:** Repository matches 100% of checklist in `brief-test.md`.
