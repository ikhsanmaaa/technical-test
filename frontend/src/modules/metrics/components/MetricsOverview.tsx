import { ALLOWED_INCIDENT_CATEGORIES } from '../../../shared/types/incident.types';
import type { CategoryDistributionItem, IncidentMetricsState } from '../types/metrics.types';

type MetricsOverviewProps = IncidentMetricsState;

export function MetricsOverview({
  metricsData,
  isLoading,
  errorMessage,
  reloadMetrics,
}: MetricsOverviewProps) {
  if (isLoading && !metricsData) {
    return (
      <section aria-label="Incident metrics overview" aria-busy="true">
        <div className="rounded-xl border border-[#e4e4e7] bg-white p-5">
          <p className="text-sm font-medium text-[#52525b]">
            Loading incident metrics from backend...
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="h-24 rounded-lg bg-[#f4f4f5]" />
            <div className="h-24 rounded-lg bg-[#f4f4f5]" />
            <div className="h-24 rounded-lg bg-[#f4f4f5]" />
          </div>
        </div>
      </section>
    );
  }

  if (errorMessage && !metricsData) {
    return (
      <section aria-label="Incident metrics overview">
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-sm font-semibold text-[#991b1b]">
              Could not load incident metrics
            </h2>
            <p className="mt-1 text-sm text-[#7f1d1d]">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={reloadMetrics}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#991b1b] bg-white px-4 py-2 text-sm font-medium text-[#991b1b] transition-colors hover:bg-[#fee2e2]"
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
        <div className="rounded-xl border border-[#e4e4e7] bg-white p-5">
          <h2 className="text-base font-semibold text-[#18181b]">
            Metrics Overview
          </h2>
          <p className="mt-1 text-sm text-[#52525b]">
            No incoming messages have been recorded yet. Send a customer webhook payload to populate triage totals and category distribution.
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
        <div className="flex flex-col justify-between rounded-xl border border-[#e4e4e7] bg-white p-5 lg:col-span-3">
          <h2 className="text-sm font-medium text-[#52525b]">
            Total Incoming Messages
          </h2>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-[#18181b] tabular-nums">
            {metricsData.total_messages}
          </p>
          <p className="mt-2 text-xs text-[#52525b]">
            All persisted webhook messages
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#fed7aa] bg-[#fff7ed] p-5 lg:col-span-3">
          <h2 className="text-sm font-medium text-[#9a3412]">
            High and Critical Tickets
          </h2>
          <p className="mt-3 text-4xl font-semibold tracking-tight text-[#9a3412] tabular-nums">
            {metricsData.high_critical_count}
          </p>
          <p className="mt-2 text-xs text-[#9a3412] tabular-nums">
            Critical: {metricsData.by_urgency.Critical ?? 0}, High: {metricsData.by_urgency.High ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-[#e4e4e7] bg-white p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#18181b]">
              Category Distribution
            </h2>
            <span className="text-xs text-[#52525b] tabular-nums">
              {metricsData.total_messages} total
            </span>
          </div>

          <ul className="mt-3 flex flex-col gap-2.5">
            {categoryDistribution.map((distributionItem) => (
              <li key={distributionItem.category} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#18181b]">
                    {distributionItem.category}
                  </span>
                  <span className="text-[#52525b] tabular-nums">
                    {distributionItem.count} ({distributionItem.percentage}%)
                  </span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-[#f4f4f5]"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-[#0f4c81] transition-all"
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
