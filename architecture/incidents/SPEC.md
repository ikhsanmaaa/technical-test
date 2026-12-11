# Module Spec: Incidents Data & REST API

**Owner:** PIC Backend (`nest-coder`)

## 1. Database Schema (PostgreSQL + Prisma)
Tabel utama: `incidents`
- Raw webhook: `id` (UUID PK), `message_id` (unique), `sender_phone`, `customer_name`, `message_text`, `received_at`
- AI triage: `category`, `sentiment`, `urgency`, `urgency_rank` (int 1-4), `summary`, `is_manual_override` (boolean, default `false`)
- Sync tracking: `notion_status`, `notion_attempts`, `notion_error`, `whatsapp_status`, `whatsapp_attempts`, `whatsapp_error`
- Timestamps: `created_at`, `updated_at`
- Indexes: unique `message_id`, composite `(urgency_rank DESC, received_at DESC)`, index `urgency`.

## 2. REST Endpoints
1. `GET /api/incidents`
   - Query: `urgency` (opsional), `sort` (`priority` default = `urgency_rank DESC, received_at DESC` | `latest` = `received_at DESC`).
2. `GET /api/incidents/metrics`
   - Mengembalikan `total_messages`, `high_critical_count`, `by_category`, `by_urgency`.
3. `PATCH /api/incidents/:id/category`
   - Body: `{ "category": "<allowed category>" }`. Update `category` dan set `is_manual_override = true`.
4. `POST /api/incidents/:id/retry-sync`
   - Body opsional: `{ "target": "all" | "notion" | "whatsapp" }` (default `"all"`).
   - Re-trigger hanya target yang berstatus `FAILED` (atau `PENDING`) dan update status + `attempts` + `error`.
