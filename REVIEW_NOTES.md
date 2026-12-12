# Code Review & Regression Check (`OrderStatusController::updateStatus`)

Tinjauan kode dan analisis dampak regresi untuk Pull Request integrasi aplikasi utama **Laravel** dengan layanan **AI Triage** sebelum rilis ke production (Bagian C).

---

## 1. Validasi Alur Logika & Risiko Production

Jika `$this->aiTriageClient->notifyIncident(...)` langsung dirilis seperti pada cuplikan PR, terdapat **5 risiko produksi kritis** yang langsung mengganggu fitur utama `updateStatus`:

1. **Synchronous Blocking Call di Tengah Request Utama (Latency & Cascading Failure):**
   Pemanggilan HTTP eksternal dilakukan secara sinkron setelah `$order->save()`. Jika layanan AI Triage mengalami latency tinggi (mis. LLM call 5–15 detik), timeout, atau down, maka endpoint `updateStatus` ikut menggantung — menghabiskan PHP-FPM worker pool dan menurunkan availability aplikasi utama.
2. **Tidak Ada `try/catch` & Timeout (Partial Failure / Inconsistent UX):**
   `$order->save()` sudah terlanjur commit ke database di baris 91. Jika `notifyIncident()` melempar exception (connection refused, HTTP 500/429, timeout), controller langsung mengembalikan **HTTP 500** ke client/admin padahal status pesanan di database **sudah berubah** dan notifikasi WhatsApp existing di baris 94 **sudah terkirim**. Admin yang melihat error 500 berpotensi menekan tombol submit ulang (retry), memicu efek samping berulang.
3. **Unconditional Trigger (Dipanggil untuk Semua Status):**
   `notifyIncident()` berada di luar blok `if ($order->status === 'delayed' ...)` sehingga terpanggil untuk **setiap** perubahan status (`paid`, `packed`, `shipped`, `completed`, bahkan saat status baru sama dengan `$oldStatus`). Akibatnya layanan AI Triage kebanjiran traffic non-insiden, biaya token LLM membengkak, dan incident feed penuh noise.
4. **Tidak Ada Validasi Input & Transisi Status:**
   `$request->input('status')` langsung di-assign ke `$order->status` tanpa `FormRequest` / validasi enum (`in:pending,processing,delayed,completed,cancelled`) maupun validasi state machine (mis. pesanan `completed` tidak boleh diubah kembali ke `delayed`).
5. **Tidak Ada Idempotency / Deduplikasi Request:**
   Jika client mengirim request `updateStatus` dua kali secara bersamaan (double click / network retry), `notifyIncident()` terkirim berkali-kali tanpa idempotency key.

---

## 2. Dampak Regresi & Pengalaman Pelanggan

1. **Double WhatsApp Notification & Pesan Saling Bertabrakan:**
   Saat status pesanan berubah ke `delayed` (dari status selain `delayed`), sistem existing langsung mengirim pesan WhatsApp melalui `$this->notificationService->sendWhatsApp(...)`. Di baris berikutnya, `$this->aiTriageClient->notifyIncident(...)` mengirim event yang sama ke layanan AI Triage — yang jika diklasifikasikan `High`/`Critical`, akan otomatis memicu **WhatsApp Auto-Reply kedua** ke nomor `$order->customer_phone` yang sama dalam hitungan detik. Pelanggan menerima dua chat berbeda nada/isi secara bersamaan (kesan sistem rusak/spam).
2. **Bug Formatting String Existing:**
   Pada baris 96 tertulis `"Halo{$order->customer_name}, pesanan #{$order->id} mengalami keterlambatan."` — tidak ada spasi setelah kata `Halo` sehingga pelanggan menerima `"HaloBudi Santoso, ..."`. Ini perlu ikut dibersihkan sebelum rilis.
3. **Potensi Spam saat Status Berubah Bolak-Balik:**
   Jika status berubah `delayed` -> `processing` -> `delayed` (atau retry akibat HTTP 500 dari `aiTriageClient`), pelanggan bisa menerima rentetan pesan WhatsApp berulang karena belum ada cooldown atau deduplikasi notifikasi per `(order_id, status_transition)`.

---

## 3. Checklist Validasi Pre-Release & Saran Perbaikan Arsitektur

Sebelum Pull Request ini disetujui untuk merge & release ke production, berikut checklist wajib dan rekomendasi arsitektur untuk developer Laravel:

### Arsitektur & Reliability
- [ ] **Pindahkan `notifyIncident` ke Async Queue/Job (`ShouldQueue`):** Dispatch job (mis. `NotifyAiTriageJob::dispatch($order->id, $order->status)->afterCommit()`) agar `updateStatus` tetap cepat (<100ms) dan sepenuhnya terisolasi dari gangguan layanan AI Triage.
- [ ] **Batasi Scope Trigger:** Hanya kirim event ke AI Triage ketika status benar-benar berubah (`$order->wasChanged('status')`) dan termasuk kategori insiden (mis. `delayed`, `failed`, `disputed`).
- [ ] **Terapkan HTTP Resilience pada `AiTriageClient`:** Set `connectTimeout` & `timeout` ketat (mis. 3–5 detik), retry terbatas dengan exponential backoff di level queue worker (`$tries = 3`, `$backoff = [10, 30, 60]`), serta dead-letter logging (`failed_jobs`) jika tetap gagal.
- [ ] **Validasi Input dengan `FormRequest`:** Validasi `status` terhadap enum yang diizinkan dan pastikan transisi status valid sebelum `$order->save()`.

### Pencegahan Regresi Notifikasi WhatsApp
- [ ] **Single Source of Truth untuk Notifikasi Pelanggan:** Tentukan satu pemilik pengiriman WhatsApp untuk event `delayed` — misalnya, kirim flag `skip_whatsapp_autoreply: true` ke AI Triage ketika Laravel sudah mengirim notifikasi existing, **atau** serahkan sepenuhnya ke satu kanal notifikasi dengan idempotency key `order:{order_id}:delayed`.
- [ ] **Perbaiki Typo Existing:** Tambahkan spasi pada `"Halo {$order->customer_name}, ..."`.

### Observability, Testing & Safe Rollout
- [ ] **Structured Logging & Correlation ID:** Log `order_id`, `old_status`, `new_status`, durasi request, dan HTTP status dari `AiTriageClient` (tanpa mencatat PII sensitif secara mentah jika ada kebijakan masking).
- [ ] **Feature Flag / Kill Switch:** Bungkus dispatch `NotifyAiTriageJob` di balik config/feature flag (mis. `config('services.ai_triage.enabled')`) agar integrasi bisa dimatikan instan tanpa rollback deploy jika terjadi insiden.
- [ ] **Automated Feature Test Pre-Release:** Tambahkan minimal 3 test:
  1. `updateStatus` tetap mengembalikan `200 OK` dan menyimpan status meskipun `AiTriageClient` timeout/error 500.
  2. `NotifyAiTriageJob` hanya ter-dispatch pada status insiden yang berubah (tidak pada `completed` atau status sama).
  3. Pelanggan tidak menerima double WhatsApp pada transisi ke `delayed`.
