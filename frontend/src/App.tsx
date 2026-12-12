import { useCallback, useEffect, useState } from 'react';
import { DashboardLayout } from './shared/components/DashboardLayout';
import { MetricsOverview } from './modules/metrics/components/MetricsOverview';
import { useIncidentMetrics } from './modules/metrics/hooks/useIncidentMetrics';
import { IncidentFeedTable } from './modules/incidents/components/IncidentFeedTable';
import { useIncidentFeed } from './modules/incidents/hooks/useIncidentFeed';
import { WebhookSimulatorModal } from './modules/incidents/components/WebhookSimulatorModal';

function formatCurrentTimeLabel(): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date());
}

function resolveApiDocsUrl(): string {
  const configuredBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '/api';
  const normalizedBaseUrl = configuredBaseUrl.replace(/\/+$/, '');
  return `${normalizedBaseUrl}/docs`;
}

export function App() {
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string | null>(null);
  const [isWebhookModalOpen, setIsWebhookModalOpen] = useState<boolean>(false);
  const metricsState = useIncidentMetrics();
  const incidentFeedState = useIncidentFeed({
    onIncidentMutated: metricsState.reloadMetrics,
  });

  const isRefreshing = metricsState.isLoading || incidentFeedState.isLoading;
  const apiDocsUrl = resolveApiDocsUrl();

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
      apiDocsUrl={apiDocsUrl}
      onRefreshAll={handleRefreshAll}
      onOpenWebhookDemo={() => setIsWebhookModalOpen(true)}
    >
      <MetricsOverview {...metricsState} />
      <IncidentFeedTable {...incidentFeedState} />
      <WebhookSimulatorModal
        isOpen={isWebhookModalOpen}
        onClose={() => setIsWebhookModalOpen(false)}
        onWebhookSubmitted={handleRefreshAll}
      />
    </DashboardLayout>
  );
}
