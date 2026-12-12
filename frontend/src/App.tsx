import { useCallback, useEffect, useState } from 'react';
import { DashboardLayout } from './shared/components/DashboardLayout';
import { MetricsOverview } from './modules/metrics/components/MetricsOverview';
import { useIncidentMetrics } from './modules/metrics/hooks/useIncidentMetrics';
import { IncidentFeedTable } from './modules/incidents/components/IncidentFeedTable';
import { useIncidentFeed } from './modules/incidents/hooks/useIncidentFeed';

function formatCurrentTimeLabel(): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date());
}

export function App() {
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string | null>(null);
  const metricsState = useIncidentMetrics();
  const incidentFeedState = useIncidentFeed({
    onIncidentMutated: metricsState.reloadMetrics,
  });

  const isRefreshing = metricsState.isLoading || incidentFeedState.isLoading;

  useEffect(() => {
    if (!isRefreshing && (!metricsState.errorMessage || !incidentFeedState.errorMessage)) {
      setLastUpdatedLabel(formatCurrentTimeLabel());
    }
  }, [isRefreshing, metricsState.errorMessage, incidentFeedState.errorMessage]);

  const handleRefreshAll = useCallback(() => {
    metricsState.reloadMetrics();
    incidentFeedState.reloadIncidents();
  }, [metricsState.reloadMetrics, incidentFeedState.reloadIncidents]);

  return (
    <DashboardLayout
      isRefreshing={isRefreshing}
      lastUpdatedLabel={lastUpdatedLabel}
      onRefreshAll={handleRefreshAll}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[320px_1fr]">
        <MetricsOverview {...metricsState} />
        <IncidentFeedTable {...incidentFeedState} />
      </div>
    </DashboardLayout>
  );
}
