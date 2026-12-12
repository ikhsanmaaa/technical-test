# Module Spec: Webhook Receiver

**Owner:** PIC Backend (`nest-coder`)
**Endpoint:** `POST /api/webhooks/incoming-message`

## 1. Payload Contract
```json
{
  "message_id": "MSG-2026-001",
  "sender_phone": "+6281234567890",
  "customer_name": "Budi Santoso",
  "message_text": "Aplikasi selalu force close saat saya klik tombol bayar!",
  "timestamp": "2026-11-30T10:00:00Z"
}
```

## 2. Validation Rules
- Global `ValidationPipe`: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
- Semua 5 field wajib ada, non-empty string.
- `timestamp`: wajib format ISO-8601 valid.
- `sender_phone`: valid phone pattern (e.g. `+62...` / digits with optional leading `+`).
- Invalid payload -> `400 Bad Request` dengan pesan validasi terstruktur.

## 3. Flow & Idempotency
1. Cek `message_id` di tabel `incidents`. Jika sudah ada -> kembalikan record existing (`200 OK`, jangan panggil AI / sync ulang).
2. Simpan raw payload ke PostgreSQL terlebih dahulu sebelum memanggil AI Triage (menjamin pesan tidak hilang jika AI gagal).
3. Jalankan modul `ai-triage`, update hasil + `urgency_rank`.
4. Jika `urgency` bernilai `High` atau `Critical` -> jalankan modul `integrations` (Notion & WhatsApp). Jika `Low`/`Medium` -> set `SKIPPED`.
5. Kembalikan `201 Created` dengan full incident payload.

## 4. Naming & Structure Constraint
- Di luar `components/`, hanya boleh ada `*.controller.ts` dan `*.service.ts` (+ `*.module.ts`).
- Dilarang menggunakan singkatan pada variabel, parameter, properti, maupun fungsi.

## 5. Interactive API Documentation (OpenAPI / Swagger)
- **Endpoint:** `GET /api/docs` (mounted via `@nestjs/swagger` `SwaggerModule.setup('api/docs', ...)`).
- Seluruh DTO request (`IncomingMessageDto`, `UpdateIncidentCategoryDto`, `RetrySyncDto`, `ListIncidentsQueryDto`) wajib dilengkapi `@ApiProperty` / `@ApiPropertyOptional` dengan contoh payload realistis agar reviewer bisa langsung menguji endpoint dari Swagger UI.
- Controller diberi tag `@ApiTags('Webhook')` dan `@ApiTags('Incidents')`.
- Di Docker/Podman, `/api/docs` otomatis ter-proxy oleh Nginx frontend (`location /api/ -> http://backend:3000/api/`).
