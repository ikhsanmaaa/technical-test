# Implementation Roadmap

Track progress phase by phase. Do not start the next phase until acceptance criteria for the current phase pass.

## Phase 1 — Backend Foundation & Database (`/backend`) | PIC Backend (`nest-coder`)
- [x] Initialize NestJS (TypeScript) project in `/backend`
- [x] Configure Prisma ORM + PostgreSQL schema (`incidents` table + indexes)
- [x] Setup global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`) & CORS
- **Acceptance:** `npm run prisma:validate` & `npm run prisma:generate` pass; NestJS app builds (`npm run build`).

## Phase 2 — Webhook, OpenAI Triage & Mock Integrations (`/backend`) | PIC Backend (`nest-coder`)
- [x] Implement `POST /api/webhooks/incoming-message` with DTO validation & `message_id` idempotency
- [x] Implement `AiTriageService` (OpenAI API via native `fetch` + deterministic mock fallback + safe JSON parser)
- [x] Implement `IntegrationService` (Notion Sync mock & WhatsApp Auto-Reply mock with 3x retry backoff on `429`/`500`/timeout)
- [x] Implement dashboard APIs: `GET /api/incidents`, `GET /api/incidents/metrics`, `PATCH /api/incidents/:id/category`, `POST /api/incidents/:id/retry-sync`
- [x] Refactor to NestJS best-practice layout (`src/core/`, `src/modules/`, `dto/request/`, `dto/response/`, `interfaces/`)
- **Acceptance:** `npx tsc --noEmit` & `npm run build` pass cleanly.

## Phase 3 — Automated Tests (`/tests`) | PIC Backend (`nest-coder`)
- [x] Setup Jest config targeting `/tests`
- [x] Write test 1: Webhook payload validation & idempotency (`tests/webhook-validation.spec.ts`)
- [x] Write test 2: AI Triage output parsing & fallback (`tests/ai-triage-parser.spec.ts`)
- [x] Write test 3: External API retry & failure isolation (`tests/integrations-retry.spec.ts`)
- **Acceptance:** All tests pass cleanly via `npm test` in `/backend`.

## Phase 4 — Operational Dashboard (`/frontend`) | PIC Frontend (`react-coder`)
- [x] Initialize React + Vite + Tailwind CSS in `/frontend`
- [x] Build Metrics Overview (total, High/Critical count, category distribution)
- [x] Build Incident Feed Table (badges, urgency filter, priority sort, sync statuses)
- [x] Wire Manual Category Override & Retry Failed Sync actions
- [x] Verify loading, empty, error states, mobile responsiveness, and keyboard accessibility
- **Acceptance:** `npx tsc --noEmit` & `npm run build` pass cleanly.

## Phase 5 — Containerization & Documentation | PIC Backend, PIC Frontend & PM
- [x] Create `/backend/Dockerfile`, `/frontend/Dockerfile` (Nginx + `/api` proxy), `docker-compose.yml`, `.env.example`
- [x] Complete `REVIEW_NOTES.md` (Bagian C — Laravel `OrderStatusController` code review)
- [x] Finalize `README.md` (installation, architecture diagram, how to run tests & demo)
- [x] Finalize `AI_USAGE.md` (prompts, generated code, manual bug fixes & reviews)
- **Acceptance:** Repository matches 100% of checklist in `brief-test.md`.
