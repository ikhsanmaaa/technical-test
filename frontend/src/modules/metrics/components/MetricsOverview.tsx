import { ALLOWED_INCIDENT_CATEGORIES } from '../../../shared/types/incident.types';
import { useAnimatedNumber } from '../../../shared/hooks/useAnimatedNumber';
import type { CategoryDistributionItem, IncidentMetricsState } from '../types/metrics.types';

type MetricsOverviewProps = IncidentMetricsState;

export function MetricsOverview({
  metricsData,
  isLoading,
  errorMessage,
  reloadMetrics,
}: MetricsOverviewProps) {
  const animatedTotalMessages = useAnimatedNumber(
    metricsData?.total_messages ?? 0,
  );
  const animatedHighCriticalCount = useAnimatedNumber(
    metricsData?.high_critical_count ?? 0,
  );
  const animatedCriticalCount = useAnimatedNumber(
    metricsData?.by_urgency.Critical ?? 0,
  );
  const animatedHighCount = useAnimatedNumber(
    metricsData?.by_urgency.High ?? 0,
  );

  if (isLoading && !metricsData) {
    return (
      <section aria-label="Incident metrics overview" aria-busy="true">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="animate-skeleton-shimmer h-28 rounded-xl lg:col-span-3" />
          <div className="animate-skeleton-shimmer h-28 rounded-xl lg:col-span-3" />
          <div className="animate-skeleton-shimmer h-28 rounded-xl lg:col-span-6" />
        </div>
      </section>
    );
  }

  if (errorMessage && !metricsData) {
    return (
      <section aria-label="Incident metrics overview">
        <div
          role="alert"
          className="animate-banner-enter flex flex-col gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-sm font-semibold text-[#b91c1c]">
              Could not load metrics
            </h2>
            <p className="mt-1 text-xs text-[#991b1b]">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={reloadMetrics}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#b91c1c] bg-white px-4 py-2 text-sm font-medium text-[#b91c1c] transition-colors hover:bg-[#fee2e2]"
          >
            Retry Metrics
          </button>
        </div>
      </section>
    );
  }

  if (!metricsData || metricsData.total_messages === 0) {
    return (
      <section aria-label="Incident metrics overview">
        <div className="rounded-xl border border-[#e5e0d5] bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
          <h2 className="text-sm font-semibold text-[#1c1917]">
            Metrics Overview
          </h2>
          <p className="mt-1 text-sm text-[#57534e]">
            No incoming messages yet. Send a webhook payload to populate triage totals.
          </p>
        </div>
      </section>
    );
  }

  const categoryDistribution: CategoryDistributionItem[] = ALLOWED_INCIDENT_CATEGORIES.map(
    (categoryName) => {
      const categoryCount = metricsData.by_category[categoryName] ?? 0;
      const categoryPercentage =
        metricsData.total_messages > 0
          ? Math.round((categoryCount / metricsData.total_messages) * 100)
          : 0;
      return {
        category: categoryName,
        count: categoryCount,
        percentage: categoryPercentage,
      };
    },
  );

  return (
    <section aria-label="Incident metrics overview">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[#e5e0d5] bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] lg:col-span-3">
          <p className="text-xs font-medium text-[#57534e]">Total Messages</p>
          <p className="font-mono-tabular mt-2 text-4xl font-semibold tracking-tight text-[#1c1917]">
            {animatedTotalMessages}
          </p>
          <p className="mt-1 text-xs text-[#78716c]">Incoming webhooks</p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#f5c2b3] bg-[#fff7f5] p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#9a3412]">High & Critical</p>
            {metricsData.high_critical_count > 0 && (
              <span
                className="animate-status-beacon inline-block h-2 w-2 rounded-full bg-[#dc2626]"
                aria-hidden="true"
              />
            )}
          </div>
          <p className="font-mono-tabular mt-2 text-4xl font-semibold tracking-tight text-[#9a3412]">
            {animatedHighCriticalCount}
          </p>
          <p className="font-mono-tabular mt-1 text-xs text-[#c2410c]">
            {animatedCriticalCount} Critical, {animatedHighCount} High
          </p>
        </div>

        <div className="rounded-xl border border-[#e5e0d5] bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-[#57534e]">
              Category Distribution
            </h2>
            <span className="font-mono-tabular text-xs text-[#78716c]">
              {animatedTotalMessages} total
            </span>
          </div>

          <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {categoryDistribution.map((distributionItem) => (
              <li key={distributionItem.category} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#1c1917]">
                    {distributionItem.category}
                  </span>
                  <span className="font-mono-tabular text-[#57534e]">
                    {distributionItem.count} ({distributionItem.percentage}%)
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-[#ece8df]"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-[#0f5c5c] transition-[width] duration-700 ease-out"
                    style={{ width: `${distributionItem.percentage}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
