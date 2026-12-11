import { useCallback, useEffect, useState } from 'react';
import type { IncidentMetrics } from '../../../shared/types/incident.types';
import { fetchIncidentMetrics } from '../services/metricsService';
import type { IncidentMetricsState } from '../types/metrics.types';

export function useIncidentMetrics(): IncidentMetricsState {
  const [metricsData, setMetricsData] = useState<IncidentMetrics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadCounter, setReloadCounter] = useState<number>(0);

  const reloadMetrics = useCallback(() => {
    setReloadCounter((previousCount) => previousCount + 1);
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    fetchIncidentMetrics(abortController.signal)
      .then((responseData) => {
        setMetricsData(responseData);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        const resolvedMessage =
          error instanceof Error ? error.message : 'Unable to load incident metrics.';
        setErrorMessage(resolvedMessage);
      })
      .finally(() => {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      abortController.abort();
    };
  }, [reloadCounter]);

  return {
    metricsData,
    isLoading,
    errorMessage,
    reloadMetrics,
  };
}
