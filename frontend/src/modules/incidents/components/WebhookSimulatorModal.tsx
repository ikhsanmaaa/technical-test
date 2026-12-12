import { useEffect, useState, type FormEvent } from 'react';
import {
  sendIncomingWebhook,
  type SendWebhookResult,
} from '../services/incidentsService';
import {
  SentimentBadge,
  UrgencyBadge,
} from '../../../shared/components/StatusBadge';

interface WebhookPreset {
  label: string;
  customerName: string;
  senderPhone: string;
  messageText: string;
}

const WEBHOOK_PRESETS: readonly WebhookPreset[] = [
  {
    label: 'Critical Bug',
    customerName: 'Budi Santoso',
    senderPhone: '+6281234567890',
    messageText: 'Aplikasi selalu force close saat saya klik tombol bayar!',
  },
  {
    label: 'Simulate Fail Notion',
    customerName: 'Siti Aminah',
    senderPhone: '+6281298765432',
    messageText:
      'Pembayaran gagal dan saldo terpotong dua kali [SIMULATE_FAIL_NOTION]',
  },
  {
    label: 'General Inquiry',
    customerName: 'Andi Wijaya',
    senderPhone: '+6281311223344',
    messageText:
      'Halo, jam operasional customer service hari Sabtu sampai jam berapa ya?',
  },
];

function generateUniqueMessageIdentifier(): string {
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return `MSG-DEMO-${Date.now()}-${randomSuffix}`;
}

interface WebhookSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWebhookSubmitted: () => void;
}

export function WebhookSimulatorModal({
  isOpen,
  onClose,
  onWebhookSubmitted,
}: WebhookSimulatorModalProps) {
  const [customerName, setCustomerName] = useState<string>(
    WEBHOOK_PRESETS[0].customerName,
  );
  const [senderPhone, setSenderPhone] = useState<string>(
    WEBHOOK_PRESETS[0].senderPhone,
  );
  const [messageText, setMessageText] = useState<string>(
    WEBHOOK_PRESETS[0].messageText,
  );
  const [messageIdentifier, setMessageIdentifier] = useState<string>(() =>
    generateUniqueMessageIdentifier(),
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] =
    useState<SendWebhookResult | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setMessageIdentifier(generateUniqueMessageIdentifier());
    setErrorMessage(null);
    setSubmissionResult(null);

    const handleKeyDown = (keyboardEvent: KeyboardEvent): void => {
      if (keyboardEvent.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const applyPreset = (presetItem: WebhookPreset): void => {
    setCustomerName(presetItem.customerName);
    setSenderPhone(presetItem.senderPhone);
    setMessageText(presetItem.messageText);
    setMessageIdentifier(generateUniqueMessageIdentifier());
    setErrorMessage(null);
  };

  const resetForNextWebhook = (): void => {
    setMessageIdentifier(generateUniqueMessageIdentifier());
    setErrorMessage(null);
    setSubmissionResult(null);
  };

  const handleFormSubmit = async (
    submitEvent: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    submitEvent.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const webhookResult = await sendIncomingWebhook({
        message_id: messageIdentifier.trim(),
        sender_phone: senderPhone.trim(),
        customer_name: customerName.trim(),
        message_text: messageText.trim(),
        timestamp: new Date().toISOString(),
      });
      onWebhookSubmitted();
      setSubmissionResult(webhookResult);
    } catch (caughtError: unknown) {
      const nextMessage =
        caughtError instanceof Error
          ? caughtError.message
          : 'Failed to submit webhook payload.';
      setErrorMessage(nextMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1917]/50 p-4 backdrop-blur-[2px]"
      onClick={(clickEvent) => {
        if (clickEvent.target === clickEvent.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="webhook-demo-modal-title"
        className="animate-inspector-reveal w-full max-w-lg rounded-xl border border-[#e5e0d5] bg-white p-6 shadow-xl"
      >
        {submissionResult ? (
          submissionResult.isDuplicate ? (
            /* Duplicate 200 OK Modal View */
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4 border-b border-[#ece8df] pb-4">
                <div>
                  <span className="font-mono-tabular inline-flex items-center rounded-md border border-[#fde68a] bg-[#fefce8] px-2 py-0.5 text-xs font-semibold text-[#a16207]">
                    HTTP {submissionResult.statusCode} OK
                  </span>
                  <h2
                    id="webhook-demo-modal-title"
                    className="mt-2 text-base font-semibold text-[#1c1917]"
                  >
                    Duplicate Message Detected
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close duplicate notice"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-sm font-semibold text-[#57534e] transition-colors hover:bg-[#f6f4ef] hover:text-[#1c1917]"
                >
                  Close
                </button>
              </div>

              <div className="rounded-lg border border-[#fde68a] bg-[#fefce8] p-4 text-sm text-[#854d0e]">
                <p>
                  Message ID{' '}
                  <span className="font-mono-tabular font-semibold">
                    {submissionResult.incident.message_id}
                  </span>{' '}
                  already exists in the database. Duplicate AI triage and external sync were skipped (idempotent).
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#ece8df] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#d6d3d1] bg-white px-4 py-2 text-sm font-medium text-[#44403c] transition-colors hover:bg-[#f6f4ef]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={resetForNextWebhook}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0f5c5c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0b4646]"
                >
                  Send New Message
                </button>
              </div>
            </div>
          ) : (
            /* Created 201 Success Modal View */
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4 border-b border-[#ece8df] pb-4">
                <div>
                  <span className="font-mono-tabular inline-flex items-center rounded-md border border-[#bbf7d0] bg-[#f0fdf4] px-2 py-0.5 text-xs font-semibold text-[#15803d]">
                    HTTP {submissionResult.statusCode} Created
                  </span>
                  <h2
                    id="webhook-demo-modal-title"
                    className="mt-2 text-base font-semibold text-[#1c1917]"
                  >
                    Webhook Received & Triaged
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close success dialog"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-sm font-semibold text-[#57534e] transition-colors hover:bg-[#f6f4ef] hover:text-[#1c1917]"
                >
                  Close
                </button>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#166534]">
                    {submissionResult.incident.message_id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <UrgencyBadge urgency={submissionResult.incident.urgency} />
                    <SentimentBadge
                      sentiment={submissionResult.incident.sentiment}
                    />
                  </div>
                </div>
                <p className="text-xs font-medium text-[#1c1917]">
                  Category: {submissionResult.incident.category}
                </p>
                <p className="text-xs leading-relaxed text-[#44403c]">
                  {submissionResult.incident.summary}
                </p>
                <p className="font-mono-tabular text-xs text-[#57534e]">
                  Notion: {submissionResult.incident.notion_status} | WhatsApp:{' '}
                  {submissionResult.incident.whatsapp_status}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#ece8df] pt-4">
                <button
                  type="button"
                  onClick={resetForNextWebhook}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#d6d3d1] bg-white px-4 py-2 text-sm font-medium text-[#44403c] transition-colors hover:bg-[#f6f4ef]"
                >
                  Send Another
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0f5c5c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0b4646]"
                >
                  Done
                </button>
              </div>
            </div>
          )
        ) : (
          /* Webhook Input Form View */
          <>
            <div className="flex items-start justify-between gap-4 border-b border-[#ece8df] pb-4">
              <div>
                <h2
                  id="webhook-demo-modal-title"
                  className="text-base font-semibold text-[#1c1917]"
                >
                  Demo Incoming Webhook
                </h2>
                <p className="mt-0.5 text-xs text-[#57534e]">
                  Send a live test payload to POST /api/webhooks/incoming-message
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                aria-label="Close webhook simulator"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-sm font-semibold text-[#57534e] transition-colors hover:bg-[#f6f4ef] hover:text-[#1c1917]"
              >
                Close
              </button>
            </div>

            <div className="mt-4">
              <span className="text-xs font-medium text-[#78716c]">
                Quick Presets
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {WEBHOOK_PRESETS.map((presetItem) => (
                  <button
                    key={presetItem.label}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => applyPreset(presetItem)}
                    className="min-h-[44px] rounded-lg border border-[#e5e0d5] bg-[#f6f4ef] px-3 py-1.5 text-xs font-semibold text-[#1c1917] transition-colors hover:border-[#0f5c5c] hover:bg-[#ebf5f4] hover:text-[#0f5c5c]"
                  >
                    {presetItem.label}
                  </button>
                ))}
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="animate-banner-enter mt-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-xs text-[#b91c1c]"
              >
                {errorMessage}
              </div>
            )}

            <form
              onSubmit={handleFormSubmit}
              className="mt-4 flex flex-col gap-3.5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="webhook-customer-name"
                    className="text-xs font-medium text-[#57534e]"
                  >
                    Customer Name
                  </label>
                  <input
                    id="webhook-customer-name"
                    type="text"
                    required
                    maxLength={200}
                    value={customerName}
                    onChange={(changeEvent) =>
                      setCustomerName(changeEvent.target.value)
                    }
                    className="min-h-[44px] rounded-lg border border-[#d6d3d1] bg-white px-3 py-2 text-sm text-[#1c1917] focus:border-[#0f5c5c]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="webhook-sender-phone"
                    className="text-xs font-medium text-[#57534e]"
                  >
                    Sender Phone
                  </label>
                  <input
                    id="webhook-sender-phone"
                    type="text"
                    required
                    maxLength={20}
                    value={senderPhone}
                    onChange={(changeEvent) =>
                      setSenderPhone(changeEvent.target.value)
                    }
                    className="font-mono-tabular min-h-[44px] rounded-lg border border-[#d6d3d1] bg-white px-3 py-2 text-sm text-[#1c1917] focus:border-[#0f5c5c]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="webhook-message-identifier"
                  className="text-xs font-medium text-[#57534e]"
                >
                  Message ID (Auto-generated by system)
                </label>
                <input
                  id="webhook-message-identifier"
                  type="text"
                  readOnly
                  aria-readonly="true"
                  value={messageIdentifier}
                  className="font-mono-tabular min-h-[44px] cursor-default rounded-lg border border-[#e5e0d5] bg-[#f6f4ef] px-3 py-2 text-xs text-[#57534e]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="webhook-message-text"
                  className="text-xs font-medium text-[#57534e]"
                >
                  Customer Message
                </label>
                <textarea
                  id="webhook-message-text"
                  rows={3}
                  required
                  maxLength={4000}
                  value={messageText}
                  onChange={(changeEvent) =>
                    setMessageText(changeEvent.target.value)
                  }
                  className="rounded-lg border border-[#d6d3d1] bg-white px-3 py-2 text-sm text-[#1c1917] focus:border-[#0f5c5c]"
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-2.5 border-t border-[#ece8df] pt-4">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#d6d3d1] bg-white px-4 py-2 text-sm font-medium text-[#44403c] transition-colors hover:bg-[#f6f4ef]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0f5c5c] px-4 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-[#0b4646] active:scale-[0.98] disabled:bg-[#a8a29e]"
                >
                  {isSubmitting ? 'Sending...' : 'Send Webhook'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
