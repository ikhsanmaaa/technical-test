# Smart Customer Feedback & Incident Triage System

Layanan otomatisasi penerimaan keluhan pelanggan (simulasi WhatsApp Webhook), klasifikasi & triage berbasis AI (OpenAI API dengan fallback deterministic mock), sinkronisasi ke layanan eksternal (Notion & WhatsApp mock dengan retry), serta dashboard operasional React.

## Struktur Repository
- `/backend` — REST API & AI Orchestration Service (NestJS + Prisma + PostgreSQL)
- `/frontend` — Operational Monitoring Dashboard (React + Vite + Tailwind CSS)
- `/tests` — Automated test cases (Jest)
- `/architecture` — Dokumentasi arsitektur sistem, kontrak API, schema DB, dan roadmap
- `/progress` — Task tracker terpisah per PIC (`/be` & `/fe`)
- `/skill` — Salinan referensi custom AI skills yang digunakan (`project-manager`, `nest-coder`, `react-coder`)
- `docker-compose.yml` & `.env.example` — Konfigurasi container & environment
- `REVIEW_NOTES.md` — Hasil code review & analisis regresi Laravel (Bagian C)
- `AI_USAGE.md` — Dokumentasi kolaborasi penggunaan AI Coding Assistant (Bagian D)

## Arsitektur Singkat
Lihat detail lengkap di [architecture/SYSTEM_ARCHITECTURE.md](./architecture/SYSTEM_ARCHITECTURE.md).

## Cara Menjalankan (Lokal / Docker)
*(Akan dilengkapi setelah fase implementasi & Docker selesai)*

## Cara Menjalankan Automated Tests
*(Akan dilengkapi setelah fase testing selesai)*
