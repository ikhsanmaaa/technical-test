import type { ReactNode } from 'react';

interface DashboardLayoutProps {
  isRefreshing: boolean;
  lastUpdatedLabel: string | null;
  onRefreshAll: () => void;
  children: ReactNode;
}

export function DashboardLayout({
  isRefreshing,
  lastUpdatedLabel,
  onRefreshAll,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#18181b] flex flex-col">
      <header className="border-b border-[#e4e4e7] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#18181b] sm:text-2xl">
              Incident Triage Operations
            </h1>
            <p className="mt-1 text-sm text-[#52525b]">
              Monitor incoming customer incidents, override categories, and retry failed Notion or WhatsApp syncs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {lastUpdatedLabel && (
              <span className="text-xs text-[#52525b] tabular-nums">
                Updated {lastUpdatedLabel}
              </span>
            )}
            <button
              type="button"
              onClick={onRefreshAll}
              disabled={isRefreshing}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#0f4c81] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0c3d68] active:bg-[#092f50] disabled:bg-[#94a3b8]"
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8">{children}</div>
      </main>

      <footer className="border-t border-[#e4e4e7] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 text-xs text-[#52525b] sm:px-6 lg:px-8">
          <span>Smart Customer Feedback and Incident Triage System</span>
          <span>Operational Monitoring Console</span>
        </div>
      </footer>
    </div>
  );
}
