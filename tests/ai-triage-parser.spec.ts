import { ConfigService } from '@nestjs/config';
import { AiTriageService } from '../backend/src/modules/ai-triage/ai-triage.service';

describe('AI Triage Output Parsing & Mock Fallback', () => {
  const createConfigServiceMock = (
    values: Record<string, string | undefined> = {},
  ): ConfigService =>
    ({
      get: (key: string) => values[key],
    }) as unknown as ConfigService;

  const aiTriageService = new AiTriageService(
    createConfigServiceMock({ AI_PROVIDER: 'mock' }),
  );

  it('parses valid structured JSON output accurately', () => {
    const rawJsonResponse = JSON.stringify({
      category: 'Bug/Technical Issue',
      sentiment: 'Negative',
      urgency: 'Critical',
      summary: 'Aplikasi force close saat pembayaran. Segera periksa modul checkout.',
    });

    const parsedResult = aiTriageService.parseAndValidateTriageOutput(
      rawJsonResponse,
      'Aplikasi force close saat bayar',
    );

    expect(parsedResult).toEqual({
      category: 'Bug/Technical Issue',
      sentiment: 'Negative',
      urgency: 'Critical',
      summary: 'Aplikasi force close saat pembayaran. Segera periksa modul checkout.',
    });
  });

  it('strips markdown code fences before parsing JSON output', () => {
    const markdownWrappedResponse = [
      '```json',
      '{',
      '  "category": "Billing",',
      '  "sentiment": "Negative",',
      '  "urgency": "High",',
      '  "summary": "Pelanggan terpotong saldo dua kali. Perlu verifikasi transaksi."',
      '}',
      '```',
    ].join('\n');

    const parsedResult = aiTriageService.parseAndValidateTriageOutput(
      markdownWrappedResponse,
      'Saldo terpotong dua kali',
    );

    expect(parsedResult.category).toBe('Billing');
    expect(parsedResult.sentiment).toBe('Negative');
    expect(parsedResult.urgency).toBe('High');
    expect(parsedResult.summary).toContain('Pelanggan terpotong saldo dua kali');
  });

  it('falls back safely without crashing when LLM returns malformed non-JSON text', () => {
    const malformedOutput = 'Sorry, I cannot process this request right now {{{';
    const originalMessage = 'Aplikasi lambat saat membuka halaman profil';

    const parsedResult = aiTriageService.parseAndValidateTriageOutput(
      malformedOutput,
      originalMessage,
    );

    expect(parsedResult.category).toBe('General Inquiry');
    expect(parsedResult.sentiment).toBe('Neutral');
    expect(parsedResult.urgency).toBe('Medium');
    expect(parsedResult.summary.length).toBeGreaterThan(0);
  });

  it('falls back per field when LLM returns invalid enum values and trims summary to 2 sentences', () => {
    const invalidEnumResponse = JSON.stringify({
      category: 'Unknown Category',
      sentiment: 'Angry',
      urgency: 'SuperUrgent',
      summary: 'Kalimat pertama. Kalimat kedua. Kalimat ketiga harus dipotong.',
    });

    const parsedResult = aiTriageService.parseAndValidateTriageOutput(
      invalidEnumResponse,
      'Pesan pelanggan',
    );

    expect(parsedResult.category).toBe('General Inquiry');
    expect(parsedResult.sentiment).toBe('Neutral');
    expect(parsedResult.urgency).toBe('Medium');
    expect(parsedResult.summary).toBe('Kalimat pertama. Kalimat kedua.');
  });

  it('classifies critical payment crash deterministically in mock mode', async () => {
    const triageResult = await aiTriageService.analyzeMessage(
      'Aplikasi selalu force close saat saya klik tombol bayar!',
    );

    expect(triageResult.category).toBe('Bug/Technical Issue');
    expect(triageResult.urgency).toBe('Critical');
    expect(triageResult.sentiment).toBe('Negative');
    expect(triageResult.summary.length).toBeGreaterThan(0);
  });
});
