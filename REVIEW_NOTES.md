# Code Review & Regression Check (`OrderStatusController::updateStatus`)

Tinjauan kode & analisis dampak regresi untuk perubahan Pull Request di aplikasi Laravel utama sebelum rilis ke production (Bagian C).

---

## 1. Validasi Alur Logika & Risiko Production
*(Analisis risiko teknis jika `$this->aiTriageClient->notifyIncident(...)` langsung dirilis ke production)*

- **Synchronous Blocking Call di Request Utama:** *(lengkapi detail dampak latency & HTTP 500 saat AI Triage lambat/down)*
- **Tidak Ada Error Handling (`try/catch`) & Timeout:** *(lengkapi dampak partial failure: DB sudah commit tapi response gagal)*
- **Trigger Terlalu Luas (Unconditional Call):** *(dipanggil untuk semua status, bukan hanya status insiden/delayed)*
- **Validasi Input & State Transition Hilang:** *(`$request->input('status')` tidak divalidasi enum/transisi status)*

---

## 2. Dampak Regresi & Pengalaman Pelanggan
*(Analisis potensi konflik pada sistem notifikasi WhatsApp existing)*

- **Double WhatsApp Notification / Pesan Bertabrakan:** *(saat status berubah ke `delayed`, `NotificationService::sendWhatsApp` kirim pesan keterlambatan sekaligus `aiTriageClient` berpotensi memicu WA Auto-Reply ke `customer_phone` yang sama)*
- **Bug Formatting String Existing:** *(`"Halo{$order->customer_name}"` kurang spasi setelah `Halo`)*
- **Potensi Spam Saat Retry/Status Flip:** *(jika request di-retry atau status berubah bolak-balik)*

---

## 3. Checklist Validasi Pre-Release & Saran Perbaikan Arsitektur
*(Poin pemeriksaan sebelum PR disetujui untuk merge & release)*

- [ ] **Decouple ke Async Queue/Job:** Pindahkan pemanggilan `AiTriageClient` ke Laravel Queue (`ShouldQueue`) dengan `afterCommit()`.
- [ ] **Scope Trigger:** Batasi pengiriman ke AI Triage hanya pada status insiden/relevan (mis. `delayed`, `failed`, `cancelled`).
- [ ] **HTTP Resilience:** Terapkan connect/request timeout ketat, retry terbatas dengan backoff, dan circuit breaker/dead-letter logging.
- [ ] **Request Validation:** Gunakan `FormRequest` untuk validasi enum `status` dan aturan transisi status yang sah.
- [ ] **Deduplikasi Notifikasi WhatsApp:** Tetapkan satu sumber kebenaran notifikasi atau gunakan idempotency key per `(order_id, event_type)` agar pelanggan tidak menerima 2 pesan WA bersamaan.
- [ ] **Observability & Safe Rollout:** Tambahkan structured logging (`order_id`, latency, status code), feature flag untuk kill-switch integrasi, dan automated feature test untuk skenario AI Triage down.
