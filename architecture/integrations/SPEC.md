# Module Spec: Third-Party Integrations (Notion & WhatsApp Mock)

**Owner:** PIC Backend (`nest-coder`)

## 1. Trigger Condition
- Otomatis dipicu saat `urgency` bernilai `High` atau `Critical`.
- Untuk `Low` atau `Medium`: set `notion_status = SKIPPED` dan `whatsapp_status = SKIPPED`.

## 2. Services
1. **Notion Sync (Mock):** Simulasi pembuatan tiket insiden baru.
2. **WhatsApp Auto-Reply (Mock):** Simulasi pengiriman balasan otomatis ke `sender_phone`.

## 3. Resilience, Retry & Isolation
- Eksekusi independen dengan `Promise.allSettled`: kegagalan Notion tidak boleh memblokir WhatsApp Auto-Reply, dan sebaliknya.
- **Retry Policy:** Maksimal **3 attempts** dengan exponential backoff saat terjadi HTTP `429`, `500`, atau timeout (delay dipercepat saat `NODE_ENV=test`).
- Jika seluruh retry gagal: catat status `FAILED`, jumlah `attempts`, dan pesan `error` terakhir ke database (jangan lempar HTTP 500 ke caller webhook).
- **Deterministic Failure Simulation (untuk testing & live demo):** dukung trigger gagal lewat keyword di `message_text` seperti `[SIMULATE_FAIL_NOTION]` dan `[SIMULATE_FAIL_WHATSAPP]` atau konfigurasi env.

## 4. Naming & Structure Constraint
- Gunakan nama penuh tanpa singkatan (`whatsappStatus`, `whatsappAttempts`, `whatsappError`, `notionStatus`, `notionAttempts`, `notionError`).
