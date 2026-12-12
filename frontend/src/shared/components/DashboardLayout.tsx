import type { ReactNode } from 'react';

interface DashboardLayoutProps {
  isRefreshing: boolean;
  lastUpdatedLabel: string | null;
  apiDocsUrl: string;
  onRefreshAll: () => void;
  onOpenWebhookDemo: () => void;
  children: ReactNode;
}

export function DashboardLayout({
  isRefreshing,
  lastUpdatedLabel,
  apiDocsUrl,
  onRefreshAll,
  onOpenWebhookDemo,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f4ef] text-[#1c1917]">
      <header className="sticky top-0 z-20 border-b border-[#e5e0d5] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f5c5c] text-white"
              aria-hidden="true"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-[#1c1917] sm:text-lg">
                Incident Triage
              </h1>
              <p className="hidden text-xs text-[#57534e] sm:block">
                Customer feedback triage and sync recovery
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {lastUpdatedLabel && (
              <span className="font-mono-tabular hidden items-center gap-2 rounded-lg border border-[#e5e0d5] bg-[#f6f4ef] px-3 py-1.5 text-xs text-[#57534e] md:inline-flex">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full bg-[#15803d]"
                  aria-hidden="true"
                />
                Synced {lastUpdatedLabel}
              </span>
            )}
            <a
              href={apiDocsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#e5e0d5] bg-white px-3.5 py-2 text-sm font-medium text-[#44403c] transition-colors hover:border-[#a8a29e] hover:bg-[#faf8f4]"
            >
              API Docs
            </a>
            <button
              type="button"
              onClick={onOpenWebhookDemo}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#0f5c5c] bg-[#ebf5f4] px-3.5 py-2 text-sm font-semibold text-[#0f5c5c] transition-all duration-150 hover:bg-[#d8ecea] active:scale-[0.98]"
            >
              Demo Webhook
            </button>
            <button
              type="button"
              onClick={onRefreshAll}
              disabled={isRefreshing}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg bg-[#0f5c5c] px-4 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-[#0b4646] active:scale-[0.98] disabled:bg-[#a8a29e]"
            >
              <svg
                className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
              <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6">{children}</div>
      </main>

      <footer className="border-t border-[#e5e0d5] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3.5 text-xs text-[#78716c] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Smart Customer Feedback and Incident Triage System</span>
          <span className="font-mono-tabular">Operational Console</span>
        </div>
      </footer>
    </div>
  );
}
