# Module Spec: Operational Monitoring Dashboard (`/frontend`)

**Owner:** PIC Frontend (`react-coder` + `antislop` mode `during`)

## 1. Modular Folder Structure
Organisasi wajib modular di bawah `frontend/src/`:
- `src/modules/metrics/` — Metrics Overview (`components/`, `hooks/`, `services/`, `types/`)
- `src/modules/incidents/` — Incident Feed, Urgency Filter, Manual Category Override, Retry Sync (`components/`, `hooks/`, `services/`, `types/`)
- `src/shared/` — API client, badge/status primitives, shared types, layout shell

## 2. Core Features
1. **Metrics Overview:**
   - Total pesan masuk (`total_messages`)
   - Jumlah tiket `High` / `Critical` (`high_critical_count`)
   - Distribusi kategori (`by_category`)
2. **Incident Feed Table:**
   - Menampilkan pelanggan, ringkasan aksi AI, badge kategori, sentiment, badge urgency, status sinkronisasi Notion & WhatsApp (termasuk alasan error jika `FAILED`).
   - Filter berdasarkan `Urgency` (`All`, `Critical`, `High`, `Medium`, `Low`) dan opsi urut (`Priority` / `Latest`).
3. **Manual Override & Re-trigger:**
   - Tombol inline untuk mengubah kategori secara manual (`PATCH /api/incidents/:id/category`) dengan indikator `Manual`.
   - Tombol `Retry Sync` saat status Notion atau WhatsApp `FAILED` (`POST /api/incidents/:id/retry-sync`).
4. **Header Demo & API Docs Controls:**
   - **Tombol `Demo Webhook`:** membuka modal dialog aksesibel (`role="dialog"`, `aria-modal="true"`, tutup dengan `Escape` / klik backdrop) dengan 3 preset 1-klik (*Critical Bug*, *Simulate Fail Notion*, *General Inquiry*), input editable (`customer_name`, `sender_phone`, `message_text`), auto-generate `message_id` unik & ISO timestamp, kirim real `POST /api/webhooks/incoming-message`, tampilkan loading/error state, lalu otomatis refresh Metrics & Incident Feed setelah sukses.
   - **Link `API Docs`:** tautan `<a href="/api/docs" target="_blank" rel="noopener noreferrer">` menuju Swagger UI backend.

## 3. UI & Quality Rules
- Wajib menangani state **Loading**, **Empty**, dan **Error** secara eksplisit.
- Responsif mobile (tap target >= 44px, tanpa horizontal overflow tak terkendali), navigasi keyboard lengkap (`Tab`, `Enter`, `Escape`), dan kontras WCAG AA.
- Dilarang menampilkan angka palsu, kontrol mati (dead button), atau singkatan pada penamaan variabel/fungsi.
