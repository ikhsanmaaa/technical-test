import {
  ALLOWED_INCIDENT_CATEGORIES,
  type IncidentCategory,
} from '../../../shared/types/incident.types';
import { useAnimatedNumber } from '../../../shared/hooks/useAnimatedNumber';
import type { CategoryDistributionItem, IncidentMetricsState } from '../types/metrics.types';

type MetricsOverviewProps = IncidentMetricsState;

const CATEGORY_RING_COLORS: Record<IncidentCategory, string> = {
  'Bug/Technical Issue': '#f59e0b',
  Billing: '#38bdf8',
  'Feature Request': '#34d399',
  'General Inquiry': '#94a3b8',
};

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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
      <aside aria-label="Telemetry rail" aria-busy="true" className="flex flex-col gap-4">
        <div className="rounded-xl border border-[#222c3c] bg-[#141922] p-5">
          <div className="animate-skeleton-shimmer h-20 rounded-lg" />
          <div className="animate-skeleton-shimmer mt-4 h-36 rounded-lg" />
          <div className="animate-skeleton-shimmer mt-4 h-28 rounded-lg" />
        </div>
      </aside>
    );
  }

  if (errorMessage && !metricsData) {
    return (
      <aside aria-label="Telemetry rail">
        <div
          role="alert"
          className="animate-banner-enter flex flex-col gap-3 rounded-xl border border-[#7f1d1d] bg-[#2a1215] p-5"
        >
          <h2 className="text-sm font-semibold text-[#fca5a5]">
            Telemetry unavailable
          </h2>
          <p className="text-xs text-[#fecaca]">{errorMessage}</p>
          <button
            type="button"
            onClick={reloadMetrics}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#f87171] bg-[#141922] px-4 py-2 text-sm font-medium text-[#fca5a5] transition-colors hover:bg-[#3b151a]"
          >
            Retry Metrics
          </button>
        </div>
      </aside>
    );
  }

  if (!metricsData || metricsData.total_messages === 0) {
    return (
      <aside aria-label="Telemetry rail">
        <div className="rounded-xl border border-[#222c3c] bg-[#141922] p-5">
          <h2 className="text-sm font-semibold text-[#f8fafc]">
            Telemetry Rail
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#94a3b8]">
            No incoming webhooks recorded yet. Send a customer message to populate live urgency telemetry and category mix.
          </p>
        </div>
      </aside>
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

  let cumulativeFraction = 0;
  const ringSegments = categoryDistribution.map((distributionItem) => {
    const segmentFraction =
      metricsData.total_messages > 0
        ? distributionItem.count / metricsData.total_messages
        : 0;
    const segmentLength = segmentFraction * RING_CIRCUMFERENCE;
    const segmentOffset = -cumulativeFraction * RING_CIRCUMFERENCE;
    cumulativeFraction += segmentFraction;

    return {
      category: distributionItem.category,
      strokeColor: CATEGORY_RING_COLORS[distributionItem.category],
      strokeDasharray: `${segmentLength} ${RING_CIRCUMFERENCE}`,
      strokeDashoffset: segmentOffset,
    };
  });

  return (
    <aside
      aria-label="Incident telemetry overview"
      className="flex flex-col gap-4 xl:sticky xl:top-20 xl:self-start"
    >
      {/* Primary KPI Pair */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#222c3c] bg-[#141922] p-4">
          <p className="text-xs font-medium text-[#94a3b8]">Total Volume</p>
          <p className="font-mono-tabular mt-2 text-3xl font-semibold text-[#f8fafc]">
            {animatedTotalMessages}
          </p>
          <p className="mt-1 text-[11px] text-[#64748b]">Persisted webhooks</p>
        </div>

        <div className="rounded-xl border border-[#7c2d12] bg-[#1f1410] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#fdba74]">Escalated</p>
            {metricsData.high_critical_count > 0 && (
              <span
                className="animate-status-beacon inline-block h-2 w-2 rounded-full bg-[#f97316]"
                aria-hidden="true"
              />
            )}
          </div>
          <p className="font-mono-tabular mt-2 text-3xl font-semibold text-[#fed7aa]">
            {animatedHighCriticalCount}
          </p>
          <p className="font-mono-tabular mt-1 text-[11px] text-[#fdba74]">
            {animatedCriticalCount} Crit / {animatedHighCount} High
          </p>
        </div>
      </div>

      {/* Animated Category Donut Ring & Breakdown */}
      <div className="rounded-xl border border-[#222c3c] bg-[#141922] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#f8fafc]">Category Mix</h2>
          <span className="font-mono-tabular text-xs text-[#94a3b8]">
            {animatedTotalMessages} total
          </span>
        </div>

        <div className="mt-4 flex items-center justify-center">
          <div className="relative h-36 w-36">
            <svg
              viewBox="0 0 128 128"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Category distribution across ${metricsData.total_messages} incidents`}
            >
              <circle
                cx="64"
                cy="64"
                r={RING_RADIUS}
                fill="none"
                stroke="#1e2534"
                strokeWidth="12"
              />
              {ringSegments.map((segmentItem) => (
                <circle
                  key={segmentItem.category}
                  cx="64"
                  cy="64"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={segmentItem.strokeColor}
                  strokeWidth="12"
                  strokeDasharray={segmentItem.strokeDasharray}
                  strokeDashoffset={segmentItem.strokeDashoffset}
                  className="transition-all duration-700 ease-out"
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono-tabular text-2xl font-semibold text-[#f8fafc]">
                {animatedTotalMessages}
              </span>
              <span className="text-[11px] text-[#94a3b8]">incidents</span>
            </div>
          </div>
        </div>

        <ul className="mt-5 flex flex-col gap-3">
          {categoryDistribution.map((distributionItem) => (
            <li key={distributionItem.category} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-[#e2e8f0]">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        CATEGORY_RING_COLORS[distributionItem.category],
                    }}
                    aria-hidden="true"
                  />
                  {distributionItem.category}
                </span>
                <span className="font-mono-tabular text-[#94a3b8]">
                  {distributionItem.count} ({distributionItem.percentage}%)
                </span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-[#1e2534]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{
                    width: `${distributionItem.percentage}%`,
                    backgroundColor:
                      CATEGORY_RING_COLORS[distributionItem.category],
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
