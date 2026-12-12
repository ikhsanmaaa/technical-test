# Smart Customer Feedback & Incident Triage System

Layanan otomatisasi penerimaan keluhan pelanggan (simulasi WhatsApp Webhook), klasifikasi & triage berbasis AI (**OpenAI API** dengan fallback **deterministic mock**), sinkronisasi ke layanan eksternal (**Notion** & **WhatsApp** mock dengan retry/backoff), serta **Operational Monitoring Dashboard** berbasis React.

---

## Demo Live

Aplikasi ini berjalan di VPS sendiri (Podman rootless + Quadlet + Caddy, TLS otomatis), bukan di Vercel/layanan PaaS.

| Halaman | URL |
| --- | --- |
| Operational Dashboard | https://triage.ikhsanma.my.id/ |
| Swagger / OpenAPI Docs | https://triage.ikhsanma.my.id/api/docs |
| Backend API | https://triage.ikhsanma.my.id/api/incidents |

---

## Struktur Repository
- `/backend` — REST API & AI Orchestration Service (**NestJS + Prisma ORM + PostgreSQL**)
  - `src/core/` — `prisma/` & `contracts/` (shared domain constants & types)
  - `src/modules/` — `webhook/`, `ai-triage/`, `integrations/`, `incidents/` (masing-masing dengan `dto/request/`, `dto/response/`, dan `interfaces/`)
- `/frontend` — Operational Monitoring Dashboard (**React + Vite + TypeScript + Tailwind CSS**, modular di `src/modules/{metrics,incidents}` & `src/shared/`)
- `/tests` — Automated Jest test suite (validasi webhook, parsing output AI, retry & isolasi kegagalan API eksternal)
- `/architecture` — Dokumentasi arsitektur sistem, per-module specs (`<module>/SPEC.md`), dan roadmap
- `/progress` — Task tracker terpisah per PIC (`/be` & `/fe`)
- `/security-audit` — Laporan audit keamanan (`SECURITY_AUDIT_REPORT.md`) & log remediasi aman regresi
- `/skill` — Salinan referensi custom AI skills yang digunakan (`project-manager`, `nest-coder`, `react-coder`, `security-engineer`)
- `docker-compose.yml` & `.env.example` — Konfigurasi container & environment
- `REVIEW_NOTES.md` — Hasil code review & analisis regresi Laravel (Bagian C)
- `AI_USAGE.md` — Dokumentasi transparansi kolaborasi AI Coding Assistant (Bagian D)

---

## Arsitektur Singkat
```text
POST /api/webhooks/incoming-message
  -> Validasi DTO (ValidationPipe) & Idempotency Check (message_id)
  -> Persist Raw Payload ke PostgreSQL (Prisma) sebelum panggil LLM
  -> AI Triage (OpenAI Chat Completions via native fetch | deterministic mock fallback)
     + Safe JSON Parser (strip markdown fence, strict enum allow-list, max 2 kalimat)
  -> Urgency Ranking (Critical=4, High=3, Medium=2, Low=1)
  -> Jika High/Critical: Notion Sync (mock) & WhatsApp Auto-Reply (mock) via Promise.allSettled + 3x Retry Backoff
  -> Dashboard React: Metrics Overview, Priority-Ranked Feed, Manual Category Override, Retry Failed Sync
```
Detail lengkap: [architecture/SYSTEM_ARCHITECTURE.md](./architecture/SYSTEM_ARCHITECTURE.md).

---

## Cara Menjalankan dengan Docker Compose (Disarankan)
1. Salin environment template:
   ```bash
   cp .env.example .env
   ```
   *(Opsional: isi `OPENAI_API_KEY` dan ubah `AI_PROVIDER=openai` untuk live OpenAI. Jika kosong, sistem otomatis berjalan dengan deterministic mock.)*
2. Jalankan seluruh layanan (`postgres`, `backend`, `frontend`):
   ```bash
   docker compose up --build
   ```
3. Akses aplikasi:
   - **Dashboard React:** `http://localhost:5173` (dilengkapi tombol **Demo Webhook** & link **API Docs**)
   - **Swagger / OpenAPI Docs:** `http://localhost:5173/api/docs` (atau `http://localhost:3000/api/docs`)
   - **Backend API:** `http://localhost:3000/api`

---

## Cara Menjalankan Secara Lokal (Tanpa Docker Penuh)
1. Nyalakan hanya container PostgreSQL (menggunakan variabel terpisah `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` dari `.env`):
   ```bash
   cp .env.example .env
   docker compose up -d postgres
   ```
2. **Backend:**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run prisma:generate
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/incident_triage?schema=public" npx prisma db push
   npm run start:dev
   ```
3. **Frontend:**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

---

## Cara Menjalankan Automated Tests (Jest)
Seluruh test suite berada di `/tests` (3 suite, 16 test cases: validasi webhook + `@MaxLength` + idempotency + HMAC signature, parsing output AI & fallback, serta retry/isolasi kegagalan API eksternal):
```bash
cd backend
npm test
```

---

## Contoh Demo Webhook (`curl`)

### 1. Pesan Critical (Auto-trigger Notion & WhatsApp)
```bash
curl -X POST http://localhost:3000/api/webhooks/incoming-message \
  -H "Content-Type: application/json" \
  -d '{
    "message_id": "MSG-2026-001",
    "sender_phone": "+6281234567890",
    "customer_name": "Budi Santoso",
    "message_text": "Aplikasi selalu force close saat saya klik tombol bayar!",
    "timestamp": "2026-11-30T10:00:00Z"
  }'
```

### 2. Simulasi Kegagalan Notion untuk Demo Tombol Retry di Dashboard
```bash
curl -X POST http://localhost:3000/api/webhooks/incoming-message \
  -H "Content-Type: application/json" \
  -d '{
    "message_id": "MSG-2026-002",
    "sender_phone": "+6281298765432",
    "customer_name": "Siti Aminah",
    "message_text": "Pembayaran gagal terus [SIMULATE_FAIL_NOTION]",
    "timestamp": "2026-11-30T10:05:00Z"
  }'
```

---

## Catatan Future Scaling (Live Walkthrough)
- **Async Queue (BullMQ/Redis):** Pada traffic tinggi, proses LLM triage & third-party sync dapat dipindah ke background worker agar response webhook `<100ms`.
- **Semantic Deduplication / RAG:** Jika kelak dibutuhkan pengelompokan keluhan serupa atau auto-reply berbasis SOP, PostgreSQL `pgvector` (atau Qdrant) dapat ditambahkan tanpa mengubah kontrak webhook inti.
