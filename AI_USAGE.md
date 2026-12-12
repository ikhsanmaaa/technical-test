# AI Usage Log (`AI_USAGE.md`)

Dokumentasi transparansi penggunaan AI Coding Assistant selama pengerjaan **Smart Customer Feedback & Incident Triage System**.

## 1. AI Tools, Skills & Guardrails
- **AI Assistant:** Antigravity CLI (Gemini)
- **Workflow:** Dipisahkan per peran — AI digunakan sebagai **Project Manager** untuk menyusun arsitektur, kontrak API, dan roadmap sebelum implementasi, serta sebagai **Coding Assistant** per modul (PIC Backend & PIC Frontend) dengan review manual di setiap tahap.
- **Custom Skills yang Dipakai (arsip referensi di `/skill`):**
  - `project-manager` ([skill/project-manager/SKILL.md](./skill/project-manager/SKILL.md)) — perencanaan arsitektur, spesifikasi per modul, roadmap, dan tracking tanpa menyentuh source code.
  - `nest-coder` ([skill/nest-coder/SKILL.md](./skill/nest-coder/SKILL.md)) — guardrail arsitektur NestJS (thin controller, strict DTO validation, secure defaults, TypeScript ketat).
  - `react-coder` ([skill/react-coder/SKILL.md](./skill/react-coder/SKILL.md)) — guardrail React modular (functional components, hooks hygiene, explicit loading/empty/error states, aksesibilitas).
  - `security-engineer` ([skill/security-engineer/SKILL.md](./skill/security-engineer/SKILL.md)) — audit keamanan read-only lintas BE, FE, dan container + rekomendasi remediasi aman regresi.
- **UI & Quality Tooling (non-skill / plugin):**
  - **Anti Slop (`antislop`, mode `during`)** — filter kualitas UI/UX untuk mencegah generic AI slop (tanpa statistik palsu, tanpa tombol mati, kontras WCAG AA, navigasi keyboard, dan layout mobile yang rapi).
  - **Ponytail & RTK** — menjaga kode tetap minimal (YAGNI, tanpa bloat/over-engineering) dan efisiensi konteks saat eksekusi CLI.

## 2. Keputusan Arsitektur & Evaluasi Trade-off (Human-Led)
Sebelum menulis kode, dilakukan evaluasi beberapa opsi arsitektur bersama AI:
1. **Stack Selection:** Memilih **NestJS + Prisma + PostgreSQL + React (Vite)** dan **OpenAI API** (dengan fallback deterministic mock jika `OPENAI_API_KEY` tidak disetel agar reviewer tetap bisa menjalankan aplikasi secara lokal).
2. **Menolak n8n untuk Orchestration:** Sempat mempertimbangkan n8n untuk workflow automasi + LLM, namun diputuskan **tidak digunakan** karena brief mensyaratkan AI triage, safe JSON parsing, dan retry logic berada di dalam REST API dan dapat diuji dengan automated test (`/tests`), serta menjaga `docker-compose.yml` tetap ringan dan reproducible.
3. **Menolak Qdrant (Vector DB):** Sempat mengevaluasi Qdrant untuk pencarian/ranking, namun diputuskan **tidak digunakan** karena kebutuhan brief adalah klasifikasi pesan tunggal (bukan RAG/semantic search). Sebagai gantinya, menggunakan **urgency priority ranking** langsung di PostgreSQL (`urgency_rank` + `timestamp DESC`).

## 3. Contoh Prompt Utama

| Fase | Tujuan | Ringkasan Prompt |
|---|---|---|
| Planning | Bedah brief & persiapan | "Tolong baca brief-test.md berikan saya gambaran apa saja yang perlu saya persiapkan" |
| Architecture | Evaluasi stack & trade-off | Diskusi perbandingan Prisma vs TypeORM, evaluasi n8n dan Qdrant vs PostgreSQL ranking |
| Setup | Struktur monorepo & docs | Setup folder `orchestration` mengikuti struktur brief + `architecture/` + `AGENTS.md` + `AI_USAGE.md` |
| Backend | `BE-001` Foundation & Prisma | Bootstrap NestJS TypeScript, Prisma `Incident` schema + indexes, global `ValidationPipe` & CORS |
| Frontend | `FE-001` Modular Dashboard | Bootstrap React 19 + Vite 6 + Tailwind v4 modular (`metrics`, `incidents`, `shared`) + UI states & A11y (`antislop` `during`) |
| Backend | `BE-002`, `BE-002B`, `BE-002C` & Interfaces | Implementasi modul `webhook`, `ai-triage`, `integrations`, `incidents`, lalu refactor ke struktur NestJS best practice (`core/`, `modules/`, `dto/request/`, `dto/response/`, `interfaces/`) |
| Testing & Docker | `BE-003` & Phase 5 | Setup Jest `/tests` (3+ test suite wajib), `Dockerfile` BE/FE, `docker-compose.yml`, `.env.example`, `REVIEW_NOTES.md`, & `README.md` |
| UI Redesign & Demo | `FE-002`–`FE-005` & `BE-004` | Redesign UI ke Warm Editorial Light Master-Detail yang lega, tambah Modal **Demo Webhook** (`readOnly` `message_id` + modal terpisah `201 Created` / `200 OK`) dan **Swagger `/api/docs`** |
| Security Audit | `BE-005`, `BE-006`, `FE-006` | Audit keamanan read-only (`security-engineer`) ke `/security-audit/SECURITY_AUDIT_REPORT.md` lalu terapkan remediasi aman-regresi untuk public homelab |

## 4. Bagian yang Dihasilkan AI vs Review & Perbaikan Manual

| Modul / File | Dihasilkan AI | Masalah / Kekurangan yang Ditemukan | Perbaikan Manual |
|---|---|---|---|
| `backend/prisma/schema.prisma` | Prisma schema awal untuk tabel `incidents` | Error validasi `P1012` karena datasource dinamai `database` (aturan zero-abbreviation) sementara atribut native masih `@db.Uuid`/`@db.Text`/`@db.Timestamptz` | Diperbaiki ke `@database.Uuid`, `@database.Text`, `@database.Timestamptz` hingga `prisma validate` lulus |
| `backend/package.json` | Script CLI Prisma (`npx prisma`) | `npx prisma` ter-intercept oleh proxy lokal saat binary tidak di global PATH | Ditambahkan npm scripts `prisma:validate` & `prisma:generate` yang memanggil local `node_modules/.bin/prisma` |
| `backend/src/*` | Struktur folder flat awal (`src/components/`, `src/prisma/`, `src/webhook/`, dll.) | Kurang terbaca dan tidak mengikuti konvensi NestJS best practice | Direstrukturisasi menjadi `src/core/` (`prisma/`, `contracts/`) dan `src/modules/` (`ai-triage/`, `integrations/`, `incidents/`, `webhook/`) |
| `backend/src/modules/*/dto` | DTO awal digabung di `incident.contracts.ts` | Sulit membedakan kontrak request vs response per modul | Dipecah ke subfolder `dto/request/` dan `dto/response/` di masing-masing modul (`webhook/` & `incidents/`) |
| `backend/src/modules/*/*.service.ts` | Deklarasi `interface` inline di dalam file service (`OpenAiChatCompletionResponse`, `RetryableError`, `IncomingWebhookResult`) | Mencampur definisi tipe internal dengan logika service | Diekstrak ke subfolder `interfaces/` di masing-masing modul (`ai-triage/interfaces/`, `integrations/interfaces/`, `webhook/interfaces/`) |
| `backend/Dockerfile` | Startup command awal `prisma migrate deploy` | Belum ada folder `prisma/migrations` tanpa DB lokal, sehingga container baru bisa gagal start | Menggunakan `npx prisma db push --skip-generate && node dist/main` agar tabel `incidents` + index otomatis terbentuk saat `docker compose up` |
| `backend/src/modules/integrations/integrations.service.ts` | Simulasi gagal `[SIMULATE_FAIL_NOTION]` / `[SIMULATE_FAIL_WHATSAPP]` | Saat live test klik tombol `Retry Sync` di dashboard, tag di `messageText` tetap memicu error sehingga retry gagal terus | Menambahkan flag `isManualRetry` agar tag simulasi gagal hanya berlaku saat webhook awal dan berhasil pulih (`SUCCESS`) saat manual retry |
| `frontend/src/modules/incidents/*` | Redesign awal Dark Ops 3-kolom + modal Demo Webhook | Layout 3 kolom gelap terlalu padat dan modal menutup diam-diam saat duplikat `200 OK` | Disederhanakan ke Warm Editorial Light 2-zona Master-Detail, `message_id` dibuat `readOnly` auto-generated, dan ditampilkan modal hasil terpisah untuk `201 Created` vs `200 OK` duplikat |
| `backend/*`, `frontend/nginx.conf`, `docker-compose.yml` | Konfigurasi awal sebelum public deploy | Audit keamanan menemukan celah panjang string tak terbatas, query unbounded, `CORS_ORIGIN=*`, header keamanan/rate-limit Nginx, dan container root | Diterapkan `@MaxLength`, `take` limit, `CORS_ORIGIN` ketat, Nginx `limit_req` (`429`) + `64k` body cap + CSP aman Swagger, opt-in HMAC `WEBHOOK_SECRET`, `USER node`, dan `mem_limit` tanpa regresi (`16/16` tests PASS) |
