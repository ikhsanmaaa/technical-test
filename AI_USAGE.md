# AI Usage Log (`AI_USAGE.md`)

Dokumentasi transparansi penggunaan AI Coding Assistant selama pengerjaan **Smart Customer Feedback & Incident Triage System**.

## 1. AI Tools, Skills & Guardrails
- **AI Assistant:** Antigravity CLI (Gemini)
- **Workflow:** Dipisahkan per peran — AI digunakan sebagai **Project Manager** untuk menyusun arsitektur, kontrak API, dan roadmap sebelum implementasi, serta sebagai **Coding Assistant** per modul (PIC Backend & PIC Frontend) dengan review manual di setiap tahap.
- **Custom Skills yang Dipakai (arsip referensi di `/skill`):**
  - `project-manager` ([skill/project-manager/SKILL.md](./skill/project-manager/SKILL.md)) — perencanaan arsitektur, spesifikasi per modul, roadmap, dan tracking tanpa menyentuh source code.
  - `nest-coder` ([skill/nest-coder/SKILL.md](./skill/nest-coder/SKILL.md)) — guardrail arsitektur NestJS (thin controller, strict DTO validation, secure defaults, TypeScript ketat).
  - `react-coder` ([skill/react-coder/SKILL.md](./skill/react-coder/SKILL.md)) — guardrail React modular (functional components, hooks hygiene, explicit loading/empty/error states, aksesibilitas).
- **UI & Quality Tooling (non-skill / plugin):**
  - **Anti Slop (`antislop`, mode `during`)** — filter kualitas UI/UX untuk mencegah generic AI slop (tanpa statistik palsu, tanpa tombol mati, kontras WCAG AA, navigasi keyboard, dan layout mobile yang rapi).
  - **Ponytail & RTK** — menjaga kode tetap minimal (YAGNI, tanpa bloat/over-engineering) dan efisiensi konteks saat eksekusi CLI.

## 2. Keputusan Arsitektur & Evaluasi Trade-off (Human-Led)
Sebelum menulis kode, dilakukan evaluasi beberapa opsi arsitektur bersama AI:
1. **Stack Selection:** Memilih **NestJS + Prisma + PostgreSQL + React (Vite)** dan **OpenAI API** (dengan fallback deterministic mock jika `OPENAI_API_KEY` tidak disetel agar reviewer tetap bisa menjalankan aplikasi secara lokal).
2. **Menolak n8n untuk Orchestration:** Sempat mempertimbangkan n8n untuk workflow automasi + LLM, namun diputuskan **tidak digunakan** karena brief mensyaratkan AI triage, safe JSON parsing, dan retry logic berada di dalam REST API dan dapat diuji dengan automated test (`/tests`), serta menjaga `docker-compose.yml` tetap ringan dan reproducible.
3. **Menolak Qdrant (Vector DB):** Sempat mengevaluasi Qdrant untuk pencarian/ranking, namun diputuskan **tidak digunakan** karena kebutuhan brief adalah klasifikasi pesan tunggal (bukan RAG/semantic search). Sebagai gantinya, menggunakan **urgency priority ranking** langsung di PostgreSQL (`urgency_rank` + `timestamp DESC`).

## 3. Contoh Prompt Utama
*(Catat prompt penting per fase selama pengerjaan)*

| Fase | Tujuan | Ringkasan Prompt |
|---|---|---|
| Planning | Bedah brief & persiapan | "Tolong baca brief-test.md berikan saya gambaran apa saja yang perlu saya persiapkan" |
| Architecture | Evaluasi stack & trade-off | Diskusi perbandingan Prisma vs TypeORM, evaluasi n8n dan Qdrant vs PostgreSQL ranking |
| Setup | Struktur monorepo & docs | Setup folder `orchestration` mengikuti struktur brief + `architecture/` + `AGENTS.md` + `AI_USAGE.md` |
| Backend | *(isi saat fase backend)* | - |
| Frontend | *(isi saat fase frontend)* | - |
| Testing & Docker | *(isi saat fase testing/docker)* | - |

## 4. Bagian yang Dihasilkan AI vs Review & Perbaikan Manual
*(Isi jujur setiap kali menemukan bug, edge case, atau penyesuaian desain pada output AI)*

| Modul / File | Dihasilkan AI | Masalah / Kekurangan yang Ditemukan | Perbaikan Manual |
|---|---|---|---|
| *(contoh: `ai-triage.service.ts`)* | *(parser JSON awal)* | *(misal: belum strip markdown fence / enum case-sensitive)* | *(ditambahkan normalisasi + fallback)* |
