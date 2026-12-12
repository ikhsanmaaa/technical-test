# AGENTS.md — Smart Customer Feedback & Incident Triage System

## Project Overview
Monorepo for the Smart Customer Feedback & Incident Triage System technical study case.
- `/backend`: NestJS (TypeScript) + Prisma ORM + PostgreSQL + OpenAI API (with deterministic mock fallback)
- `/frontend`: React (Vite + ES6+/TypeScript) + Tailwind CSS
- `/tests`: Jest automated test suite (minimum 3 core scenarios)
- `/architecture`: System architecture, per-module specs (`<module>/SPEC.md`), and implementation roadmap
- `/progress`: Per-PIC task tracker (`be/` & `fe/`, masing-masing berisi `CURRENT_TASK.md` & `FINISHED_TASK.md`)
- `/skill`: Salinan referensi skill (`project-manager`, `nest-coder`, `react-coder`, `security-engineer`) untuk transparansi reviewer — agent tetap memuat skill dari konfigurasi global seperti biasa.

## Source of Truth
Always read before implementing:
1. `architecture/SYSTEM_ARCHITECTURE.md` — High-level overview, DB schema, and API contracts
2. `architecture/ROADMAP.md` — Phase order and acceptance criteria
3. **Per-Module Specs (`architecture/<module>/SPEC.md`):**
   - `architecture/webhook/SPEC.md` — Webhook receiver, validation, idempotency
   - `architecture/ai-triage/SPEC.md` — OpenAI pipeline, deterministic mock fallback, safe JSON parser
   - `architecture/integrations/SPEC.md` — Notion & WhatsApp mock integrations, retry/backoff
   - `architecture/incidents/SPEC.md` — Prisma schema, urgency ranking, incident REST APIs
   - `architecture/dashboard/SPEC.md` — React modular dashboard, UI states, accessibility
   - `architecture/testing-docker/SPEC.md` — Jest `/tests` suite, Docker Compose, `.env.example`

## Progress Tracking (`/progress`)
Dipisah per PIC agar tidak saling tabrakan:
- **Backend (`/progress/be/`):**
  - `progress/be/CURRENT_TASK.md` — hanya berisi task backend aktif (`READY` / `IN_PROGRESS`).
  - `progress/be/FINISHED_TASK.md` — rangkuman tabel task backend selesai.
- **Frontend (`/progress/fe/`):**
  - `progress/fe/CURRENT_TASK.md` — hanya berisi task frontend aktif (`READY` / `IN_PROGRESS`).
  - `progress/fe/FINISHED_TASK.md` — rangkuman tabel task frontend selesai.
- **Aturan Transisi:** Begitu task selesai dan lulus verifikasi, hapus dari `CURRENT_TASK.md` di folder PIC terkait dan tambahkan 1 baris ringkasannya ke tabel `FINISHED_TASK.md`.

## Agent & PIC Assignment
- **Project Manager (PM):** Mengelola `architecture/`, `progress/`, `AGENTS.md`, `AI_USAGE.md`, `REVIEW_NOTES.md`, `README.md`, dan koordinasi task. Dilarang menyentuh source code.
- **PIC Backend (`/backend`, `/tests`):** Wajib menggunakan skill **`nest-coder`**. Bertanggung jawab atas NestJS, Prisma schema/migrations, OpenAI triage pipeline, mock integrations, dan Jest test suite.
- **PIC Frontend (`/frontend`):** Wajib menggunakan skill **`react-coder`** (dan filter UI `antislop` mode `during`). Bertanggung jawab atas React modular dashboard, API integration, states, dan aksesibilitas.

## Engineering Rules
- Keep code minimal, readable, and directly tied to brief requirements (no over-engineering, no n8n, no vector DB/Qdrant).
- **Naming Convention (Strict — Backend, Frontend, Tests):**
  - **Dilarang menggunakan singkatan pada penamaan variabel, parameter, properti, maupun fungsi.** Gunakan nama deskriptif penuh (contoh: `whatsappStatus` bukan `waStatus`, `messageText` bukan `msg`, `response` bukan `res`, `request` bukan `req`, `error` bukan `err`, `index` bukan `idx`, `attemptsCount` bukan `cnt`).
- **Backend (`/backend` — NestJS):**
  - **Folder Structure (NestJS Best Practice):**
    - `src/core/` untuk shared infrastructure (`prisma/`) & shared domain constants/types (`contracts/`).
    - `src/modules/<module-name>/`: root folder modul hanya berisi `*.module.ts`, `*.controller.ts`, `*.service.ts` (dan `*.spec.ts` jika perlu); DTO ditempatkan di dalam subfolder `dto/request/` dan `dto/response/`, serta interface modul di dalam subfolder `interfaces/` (dilarang mendeklarasikan `interface` di dalam `*.service.ts`).
    - `src/app.module.ts` dan `src/main.ts` di root `src/`.
  - Thin controllers; all business logic in services.
  - Validate every incoming payload with `class-validator` + `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`).
  - Persist raw webhook payload to PostgreSQL **before** calling OpenAI so customer messages are never lost.
  - Enforce idempotency on `message_id` (unique constraint).
  - Never crash on malformed LLM responses: sanitize, validate against allowed enums, and fall back safely.
  - Isolate external integration errors (Notion & WhatsApp mocks): retry on `429`/`500`/timeout with backoff, then record `FAILED` + error message instead of returning 500 on webhook.
  - Support OpenAI API via `OPENAI_API_KEY` (native `fetch`, no unnecessary SDK bloat) and automatically fall back to structured mock mode when key is empty or `AI_PROVIDER=mock`.
- **Frontend (`/frontend` — React):**
  - **Modular Folder Structure:** Organisasi kode berbasis modul/fitur di bawah `src/modules/<module-name>/` (masing-masing modul menyimpan `components/`, `hooks/`, `services/`, `types/` sesuai kebutuhan modul) dan `src/shared/` untuk komponen/utilitas lintas modul.
  - Functional components and hooks only; strict TypeScript, no `any`.
  - Handle loading, empty, and error states explicitly.
  - Keyboard accessible, responsive on mobile, WCAG AA contrast.
  - No fake statistics or dead controls; every button must perform a real API action.
- **Tests (`/tests`)**:
  - Must cover at minimum: (1) webhook payload validation (valid & invalid), (2) AI triage JSON output parsing (normal, markdown-wrapped, malformed/invalid enum fallback), (3) external API fallback/retry on failure (`429`/`500`).
- **Docker**:
  - `docker-compose.yml` + `Dockerfile`s + `.env.example` must start `postgres`, `backend`, and `frontend` cleanly in one command.
- **AI Transparency**:
  - Record major prompts, generated sections, and manual fixes/bugs caught in root `AI_USAGE.md`.
