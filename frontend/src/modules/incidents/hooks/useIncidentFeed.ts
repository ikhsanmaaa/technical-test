import { useCallback, useEffect, useState } from 'react';
import type {
  IncidentCategory,
  IncidentRecord,
  IncidentSortOrder,
  UrgencyFilterOption,
} from '../../../shared/types/incident.types';
import {
  fetchIncidents,
  overrideIncidentCategory,
  retryIncidentSync,
} from '../services/incidentsService';
import type {
  IncidentActionFeedback,
  IncidentFeedState,
} from '../types/incidentFeed.types';

interface UseIncidentFeedOptions {
  onIncidentMutated: () => void;
}

export function useIncidentFeed({
  onIncidentMutated,
}: UseIncidentFeedOptions): IncidentFeedState {
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [selectedUrgency, setSelectedUrgency] = useState<UrgencyFilterOption>('All');
  const [selectedSort, setSelectedSort] = useState<IncidentSortOrder>('priority');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updatingIncidentIdentifier, setUpdatingIncidentIdentifier] = useState<string | null>(null);
  const [retryingIncidentIdentifier, setRetryingIncidentIdentifier] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<IncidentActionFeedback | null>(null);
  const [reloadCounter, setReloadCounter] = useState<number>(0);

  const reloadIncidents = useCallback(() => {
    setReloadCounter((previousCount) => previousCount + 1);
  }, []);

  const dismissActionFeedback = useCallback(() => {
    setActionFeedback(null);
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    fetchIncidents({
      urgency: selectedUrgency,
      sort: selectedSort,
      signal: abortController.signal,
    })
      .then((incidentList) => {
        setIncidents(incidentList);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        const resolvedMessage =
          error instanceof Error ? error.message : 'Unable to load incident feed.';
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
  }, [selectedUrgency, selectedSort, reloadCounter]);

  useEffect(() => {
    if (!actionFeedback) {
      return;
    }
    const handleKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === 'Escape') {
        setActionFeedback(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [actionFeedback]);

  const handleCategoryOverride = useCallback(
    async (incidentIdentifier: string, nextCategory: IncidentCategory) => {
      setUpdatingIncidentIdentifier(incidentIdentifier);
      setActionFeedback(null);

      try {
        const updatedIncident = await overrideIncidentCategory(
          incidentIdentifier,
          nextCategory,
        );
        setIncidents((previousIncidents) =>
          previousIncidents.map((incidentRecord) =>
            incidentRecord.id === updatedIncident.id ? updatedIncident : incidentRecord,
          ),
        );
        setActionFeedback({
          tone: 'success',
          message: `Category updated to ${updatedIncident.category} for ${updatedIncident.customer_name}.`,
        });
        onIncidentMutated();
      } catch (error: unknown) {
        const resolvedMessage =
          error instanceof Error ? error.message : 'Failed to update category.';
        setActionFeedback({
          tone: 'error',
          message: `Category override failed: ${resolvedMessage}`,
        });
      } finally {
        setUpdatingIncidentIdentifier(null);
      }
    },
    [onIncidentMutated],
  );

  const handleRetrySync = useCallback(
    async (incidentIdentifier: string) => {
      setRetryingIncidentIdentifier(incidentIdentifier);
      setActionFeedback(null);

      try {
        const updatedIncident = await retryIncidentSync(incidentIdentifier, 'all');
        setIncidents((previousIncidents) =>
          previousIncidents.map((incidentRecord) =>
            incidentRecord.id === updatedIncident.id ? updatedIncident : incidentRecord,
          ),
        );
        setActionFeedback({
          tone: 'success',
          message: `Sync retry completed for ${updatedIncident.customer_name} (Notion: ${updatedIncident.notion_status}, WhatsApp: ${updatedIncident.whatsapp_status}).`,
        });
        onIncidentMutated();
      } catch (error: unknown) {
        const resolvedMessage =
          error instanceof Error ? error.message : 'Failed to retry external sync.';
        setActionFeedback({
          tone: 'error',
          message: `Retry sync failed: ${resolvedMessage}`,
        });
      } finally {
        setRetryingIncidentIdentifier(null);
      }
    },
    [onIncidentMutated],
  );

  return {
    incidents,
    selectedUrgency,
    selectedSort,
    isLoading,
    errorMessage,
    updatingIncidentIdentifier,
    retryingIncidentIdentifier,
    actionFeedback,
    setSelectedUrgency,
    setSelectedSort,
    reloadIncidents,
    handleCategoryOverride,
    handleRetrySync,
    dismissActionFeedback,
  };
}
