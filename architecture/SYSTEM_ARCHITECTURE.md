# System Architecture — Smart Customer Feedback & Incident Triage System

## 1. Objective
Build an end-to-end customer feedback & incident triage system consisting of:
1. **Backend & AI Orchestration (`/backend`)**: NestJS REST API with PostgreSQL (Prisma), OpenAI triage pipeline (with deterministic mock fallback), and resilient mock integrations (Notion & WhatsApp).
2. **Operational Dashboard (`/frontend`)**: React (Vite + Tailwind) web UI for metrics, urgency-ranked incident feed, manual category override, and failed sync retry.
3. **Quality & Packaging (`/tests`, Docker)**: Automated Jest tests (3+ required scenarios) and single-command Docker Compose setup.

## 2. Tech Stack
- **Backend:** NestJS (TypeScript), Prisma ORM, `class-validator` / `class-transformer`, native `fetch`
- **Database:** PostgreSQL 16
- **LLM:** OpenAI Chat Completions API (`gpt-4o-mini` default, configurable via `OPENAI_MODEL`) + automatic deterministic mock fallback when `OPENAI_API_KEY` is empty or `AI_PROVIDER=mock`
- **Frontend:** React 18/19 (Vite + TypeScript) + Tailwind CSS
- **Testing:** Jest
- **Containerization:** Docker & Docker Compose (`postgres`, `backend`, `frontend`)

## 3. End-to-End Request Flow
```text
POST /api/webhooks/incoming-message
  1. Validate payload (DTO + ValidationPipe -> 400 on invalid)
  2. Check idempotency by message_id (return existing record if already processed)
  3. Persist raw message to PostgreSQL (status: PENDING)
  4. Run AI Triage (OpenAI API or Mock)
     - Strip markdown fences if present, parse JSON safely
     - Validate Category, Sentiment, Urgency against strict allow-lists
     - Enforce Summary <= 2 sentences
     - On malformed output or LLM failure -> apply safe fallback values
  5. Update incident record with AI result + urgency_rank (Critical=4, High=3, Medium=2, Low=1)
  6. If Urgency in [High, Critical]:
       - Trigger Notion Sync (mock) with retry (max 3 attempts, backoff) on 429/500/timeout
       - Trigger WhatsApp Auto-Reply (mock) with retry (max 3 attempts, backoff) on 429/500/timeout
       - Record SUCCESS or FAILED + attempt count + last error
     Else:
       - Mark notion_status = SKIPPED, whatsapp_status = SKIPPED
  7. Return 201 Created with full incident payload
```

## 4. Database Schema (PostgreSQL via Prisma)
Single core table `incidents` (minimal, zero join bloat):

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID` (PK) | Default `uuid()` |
| `message_id` | `VARCHAR` (Unique) | Idempotency key from webhook |
| `sender_phone` | `VARCHAR` | e.g. `+6281234567890` |
| `customer_name` | `VARCHAR` | e.g. `Budi Santoso` |
| `message_text` | `TEXT` | Raw customer message |
| `received_at` | `TIMESTAMPTZ` | Parsed from webhook `timestamp` |
| `category` | `VARCHAR` | `Bug/Technical Issue` \| `Billing` \| `Feature Request` \| `General Inquiry` |
| `sentiment` | `VARCHAR` | `Positive` \| `Neutral` \| `Negative` |
| `urgency` | `VARCHAR` | `Low` \| `Medium` \| `High` \| `Critical` |
| `urgency_rank` | `INT` | `4=Critical, 3=High, 2=Medium, 1=Low` (indexed for priority sorting) |
| `summary` | `TEXT` | Actionable summary (max 2 sentences) |
| `is_manual_override` | `BOOLEAN` | Default `false`, set `true` when ops overrides category |
| `notion_status` | `VARCHAR` | `SKIPPED` \| `PENDING` \| `SUCCESS` \| `FAILED` |
| `notion_attempts` | `INT` | Default `0` |
| `notion_error` | `TEXT` (nullable) | Last error message if failed |
| `whatsapp_status` | `VARCHAR` | `SKIPPED` \| `PENDING` \| `SUCCESS` \| `FAILED` |
| `whatsapp_attempts` | `INT` | Default `0` |
| `whatsapp_error` | `TEXT` (nullable) | Last error message if failed |
| `created_at` | `TIMESTAMPTZ` | Default `now()` |
| `updated_at` | `TIMESTAMPTZ` | Auto-updated |

**Indexes:**
- Unique index on `message_id`
- Composite index on `(urgency_rank DESC, received_at DESC)` for Incident Feed priority sorting
- Index on `urgency` for urgency filtering

## 5. REST API Contract

### 5.1 `POST /api/webhooks/incoming-message`
- **Body (required):**
  ```json
  {
    "message_id": "MSG-2026-001",
    "sender_phone": "+6281234567890",
    "customer_name": "Budi Santoso",
    "message_text": "Aplikasi selalu force close saat saya klik tombol bayar!",
    "timestamp": "2026-11-30T10:00:00Z"
  }
  ```
- **Validation:** All 5 fields required, non-empty strings; `timestamp` valid ISO-8601; `sender_phone` valid phone pattern.
- **Responses:**
  - `201 Created`: Incident created & triaged (returns incident object)
  - `200 OK`: Duplicate `message_id` already exists (idempotent return)
  - `400 Bad Request`: Validation errors

### 5.2 `GET /api/incidents`
- **Query params:**
  - `urgency` (optional): `Low` | `Medium` | `High` | `Critical`
  - `sort` (optional): `priority` (default: `urgency_rank DESC, received_at DESC`) | `latest` (`received_at DESC`)
- **Response (`200 OK`):** Array of incidents.

### 5.3 `GET /api/incidents/metrics`
- **Response (`200 OK`):**
  ```json
  {
    "total_messages": 12,
    "high_critical_count": 5,
    "by_category": {
      "Bug/Technical Issue": 4,
      "Billing": 3,
      "Feature Request": 2,
      "General Inquiry": 3
    },
    "by_urgency": {
      "Critical": 2,
      "High": 3,
      "Medium": 4,
      "Low": 3
    }
  }
  ```

### 5.4 `PATCH /api/incidents/:id/category`
- **Body:** `{ "category": "Billing" }` (validated against allowed 4 categories)
- **Behavior:** Updates `category` and sets `is_manual_override = true`.
- **Responses:** `200 OK` (updated incident), `400 Bad Request`, `404 Not Found`.

### 5.5 `POST /api/incidents/:id/retry-sync`
- **Body (optional):** `{ "target": "all" | "notion" | "whatsapp" }` (default `"all"`)
- **Behavior:** Re-runs sync only for target(s) whose status is `FAILED` (or `PENDING`). Updates status, attempt count, and error.
- **Responses:** `200 OK` (updated incident), `404 Not Found`.

## 6. AI Triage & Safe Parsing Contract
- **Allowed Enums:**
  - `category`: `Bug/Technical Issue`, `Billing`, `Feature Request`, `General Inquiry`
  - `sentiment`: `Positive`, `Neutral`, `Negative`
  - `urgency`: `Low`, `Medium`, `High`, `Critical`
- **Safe Parser Rules:**
  1. Strip markdown code fences (```` ```json ... ``` ````) before `JSON.parse`.
  2. Validate all 4 keys; fallback per invalid/missing field (`General Inquiry`, `Neutral`, `Medium`, truncated raw text summary).
  3. Trim `summary` to max 2 sentences.
  4. Never throw uncaught parse errors up to the webhook controller.

## 7. Third-Party Mock & Retry Rules
- Triggered automatically only when `urgency` is `High` or `Critical`.
- Both **Notion Sync** and **WhatsApp Auto-Reply** are simulated services with:
  - Configurable failure simulation (via env or test flag/keyword such as `[SIMULATE_FAIL_NOTION]` / `[SIMULATE_FAIL_WHATSAPP]` for deterministic live demo & testing of HTTP `429`/`500`/timeout).
  - Retry helper: up to **3 attempts** with exponential backoff (shortened in test env).
  - Independent execution (`Promise.allSettled`): Notion failure does not block WhatsApp auto-reply and vice versa.

## 8. Operational Dashboard (`/frontend`)
1. **Metrics Overview:** Total incoming messages, High/Critical count, category distribution breakdown.
2. **Incident Feed Table:**
   - Columns: Message / Customer / Summary, Category (badge + inline manual override selector), Sentiment, Urgency (priority badge), Sync Status (Notion & WhatsApp badges + error tooltip/text), Actions (Retry button visible when Notion or WhatsApp is `FAILED`).
   - Controls: Filter by Urgency (`All`, `Critical`, `High`, `Medium`, `Low`), Sort toggle (`Priority` / `Latest`), Refresh button.
3. **UI States:** Explicit loading, empty, error, and action feedback (saving/retrying) states.

## 9. Automated Testing (`/tests`)
Minimum 3 required test suites (Jest):
1. **Webhook Validation Test:** Valid payload accepted; missing fields / invalid timestamp / unknown fields rejected (`400`).
2. **AI Triage Parser Test:** Valid JSON, markdown-wrapped JSON, malformed JSON string, and invalid enum values all produce valid typed output without crashing.
3. **External Integration Retry & Fallback Test:** Simulated `429`/`500` transient failure succeeds on retry; persistent failure exhausts retries and records `FAILED` status + error without crashing the pipeline.

## 10. Containerization
- `docker-compose.yml` at repo root (`orchestration/`):
  - `postgres` (PostgreSQL 16 + healthcheck + named volume)
  - `backend` (NestJS build + `prisma migrate deploy` on startup, depends on healthy `postgres`)
  - `frontend` (Vite production build served via Nginx, proxies `/api` to `backend`)
- `.env.example` documenting `DATABASE_URL`, `PORT`, `AI_PROVIDER`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `VITE_API_BASE_URL`.

## 11. Risks & Future Improvements (Walkthrough Talking Points)
- **Async Queue:** In high-throughput production, decouple LLM & third-party sync from the webhook HTTP response using BullMQ/Redis so webhook responds `<100ms`.
- **Semantic Deduplication / RAG:** If future requirements include duplicate incident clustering or SOP-based auto-replies, add `pgvector` on PostgreSQL (or Qdrant) without changing the core ingestion flow.
