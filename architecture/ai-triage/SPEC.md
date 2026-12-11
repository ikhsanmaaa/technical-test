# Module Spec: AI Triage & NLP Pipeline

**Owner:** PIC Backend (`nest-coder`)

## 1. Provider Strategy
- Default real provider: **OpenAI Chat Completions API** via native `fetch` (model default `gpt-4o-mini`, configurable lewat `OPENAI_MODEL`).
- Automatic fallback: jika `OPENAI_API_KEY` kosong atau `AI_PROVIDER=mock`, gunakan deterministic rule-based mock lokal agar aplikasi tetap berjalan penuh tanpa API key.

## 2. Structured Output Contract
```json
{
  "category": "Bug/Technical Issue",
  "sentiment": "Negative",
  "urgency": "Critical",
  "summary": "Pelanggan mengalami aplikasi force close saat menekan tombol bayar. Perlu investigasi segera pada alur pembayaran."
}
```
- **Allowed `category`:** `Bug/Technical Issue` | `Billing` | `Feature Request` | `General Inquiry`
- **Allowed `sentiment`:** `Positive` | `Neutral` | `Negative`
- **Allowed `urgency`:** `Low` | `Medium` | `High` | `Critical`
- **`summary`:** Actionable summary maksimal **2 kalimat**.

## 3. Defensive Parsing & Fallback Rules
1. Strip markdown code fence (```` ```json ... ``` ````) sebelum `JSON.parse`.
2. Validasi tiap field terhadap allow-list enum secara ketat.
3. Jika JSON rusak, timeout, atau field/enum invalid -> gunakan safe fallback (`category: "General Inquiry"`, `sentiment: "Neutral"`, `urgency: "Medium"`, `summary`: potongan aman dari `messageText`).
4. Potong `summary` maksimal 2 kalimat.
5. Jangan pernah melempar uncaught parse error ke webhook controller.

## 4. Urgency Ranking Mapping
- `Critical` -> `4`
- `High` -> `3`
- `Medium` -> `2`
- `Low` -> `1`
