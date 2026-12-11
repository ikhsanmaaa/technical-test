# Module Spec: Automated Testing & Dockerization

**Owner:** PIC Backend (`nest-coder`), PIC Frontend (`react-coder`), & PM

## 1. Automated Tests (`/tests`)
Minimal 3 test suite wajib menggunakan **Jest**:
1. **Webhook Validation Test:** Payload valid diterima (`201`), duplikat `message_id` idempotent (`200`), payload invalid/kurang field/format timestamp salah ditolak (`400`).
2. **AI Triage Output Parser Test:** JSON valid, JSON dibungkus markdown code fence, JSON rusak, dan nilai enum di luar allow-list -> selalu menghasilkan output bertipe valid dengan safe fallback tanpa crash.
3. **External API Retry & Fallback Test:** Simulasi HTTP `429`/`500` sementara berhasil saat retry; kegagalan permanen menghabiskan retry dan mencatat status `FAILED` + pesan error tanpa menjatuhkan pipeline.

## 2. Docker & Environment
- `backend/Dockerfile`: multi-stage Node build + `prisma migrate deploy` saat startup.
- `frontend/Dockerfile`: Vite build + Nginx static serve + reverse proxy `/api` ke service `backend`.
- `docker-compose.yml` di root `orchestration/`: service `postgres` (PostgreSQL 16 + healthcheck), `backend`, `frontend`.
- `.env.example` di root `orchestration/`: `DATABASE_URL`, `PORT`, `AI_PROVIDER`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `VITE_API_BASE_URL`.
