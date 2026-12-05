import React, { Component, lazy, Suspense, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import { addReactError } from '@datadog/browser-rum-react';
import Box from '@mui/material/Box';

import { useActiveOnlyFilter } from '@/hooks/useActiveOnlyFilter';
import { useAntennaPoints } from '@/hooks/useAntennaPoints';
import { useTechnologyFilter } from '@/hooks/useTechnologyFilter';
import type { Technology } from '@/lib/technologies';

import { DataSelector } from './DataSelector/DataSelector';
import { MapErrorCard } from './MapErrorCard/MapErrorCard';
import { MapLoadingOverlay } from './MapLoadingOverlay/MapLoadingOverlay';

// Own chunk: mapbox-gl is only downloaded and evaluated on the client.
const MapView = lazy(() => import('./MapView/MapView'));

type MapStatus = 'loading' | 'ready' | 'error';

const NO_TECHNOLOGIES: readonly Technology[] = [];

function subscribeNoop(): () => void {
  return () => {};
}

/** False during prerender and hydration, true once running on the client. */
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

interface MapErrorBoundaryProps {
  onError: (error: unknown) => void;
  children: React.ReactNode;
}

/**
 * Catches render-time failures of the lazy map (e.g. its chunk failed to download)
 * and reports them, to the parent and to Datadog RUM (a no-op until RUM has started).
 * Error boundaries can only be class components.
 */
class MapErrorBoundary extends Component<MapErrorBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    addReactError(error, info);
    this.props.onError(error);
  }

  override render(): React.ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Map area of the map page: a client-only Mapbox map with the technology filter, a
 * loading overlay and an error card with retry. It fetches the points of the checked
 * technologies and hands them to `MapView`, which owns the map logic. Fetching starts
 * while the map chunk is still downloading.
 */
export function AntennaMap(): React.JSX.Element {
  const { t } = useTranslation();
  const isClient = useIsClient();
  const [technologies, setTechnologies] = useTechnologyFilter();
  const [activeOnly, setActiveOnly] = useActiveOnlyFilter();
  const hasToken = Boolean(import.meta.env.VITE_MAPBOX_TOKEN);
  // Without a token the map cannot show anything: do not fetch its data either.
  const {
    data: points,
    isLoading: pointsLoading,
    error: pointsError,
    retry: retryPoints
  } = useAntennaPoints(hasToken ? technologies : NO_TECHNOLOGIES, activeOnly);

  const [status, setStatus] = useState<MapStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  function handleError(error: unknown): void {
    // eslint-disable-next-line no-console
    console.error(error);
    setStatus('error');
  }

  function handleRetry(): void {
    setAttempt((n) => n + 1);
    setStatus('loading');
    retryPoints();
  }

  const effectiveStatus: MapStatus = hasToken ? status : 'error';
  const mapFailed = effectiveStatus === 'error';
  // A data failure keeps the map mounted (inert, under the card): Retry only refetches.
  const dataFailed = !mapFailed && pointsError !== undefined;
  const mapLoading = effectiveStatus === 'loading';
  const isLoading = !mapFailed && !dataFailed && (mapLoading || pointsLoading);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        bgcolor: 'background.default'
      }}
    >
      {isClient && hasToken && !mapFailed && (
        // `inert` keeps the map out of reach while the overlay or the error card covers it.
        <Box inert={isLoading || dataFailed}>
          <MapErrorBoundary key={attempt} onError={handleError}>
            <Suspense fallback={null}>
              <MapView
                key={attempt}
                points={points}
                technologies={technologies}
                activeOnly={activeOnly}
                onLoad={() => setStatus('ready')}
                onError={handleError}
              />
            </Suspense>
          </MapErrorBoundary>
        </Box>
      )}
      {isLoading && (
        <MapLoadingOverlay label={mapLoading ? t('map.loading') : t('map.loadingData')} />
      )}
      {/* Client-only: the prerendered HTML cannot know the `?tech=` and `?status=` query. */}
      {isClient && !mapFailed && !dataFailed && (
        <DataSelector
          value={technologies}
          onChange={setTechnologies}
          activeOnly={activeOnly}
          onActiveOnlyChange={setActiveOnly}
        />
      )}
      {mapFailed && <MapErrorCard message={t('map.error')} onRetry={handleRetry} />}
      {dataFailed && <MapErrorCard message={t('map.dataError')} onRetry={retryPoints} />}
    </Box>
  );
}
