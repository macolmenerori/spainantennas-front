import React, { Component, lazy, Suspense, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';

import { useTechnologyFilter } from '@/hooks/useTechnologyFilter';

import { DataSelector } from './DataSelector/DataSelector';
import { MapErrorCard } from './MapErrorCard/MapErrorCard';
import { MapLoadingOverlay } from './MapLoadingOverlay/MapLoadingOverlay';

// Own chunk: mapbox-gl is only downloaded and evaluated on the client.
const MapView = lazy(() => import('./MapView/MapView'));

type MapStatus = 'loading' | 'ready' | 'error';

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
 * and reports them. Error boundaries can only be class components.
 */
class MapErrorBoundary extends Component<MapErrorBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: Error): void {
    this.props.onError(error);
  }

  override render(): React.ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Map area of the map page: a client-only Mapbox map with the technology filter, a
 * loading overlay and an error card with retry. Owns no map logic itself; that lives
 * in `MapView`.
 */
export function AntennaMap(): React.JSX.Element {
  const { t } = useTranslation();
  const isClient = useIsClient();
  const [technologies, setTechnologies] = useTechnologyFilter();
  const hasToken = Boolean(import.meta.env.VITE_MAPBOX_TOKEN);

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
  }

  const effectiveStatus: MapStatus = hasToken ? status : 'error';
  const isLoading = effectiveStatus === 'loading';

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
      {isClient && hasToken && effectiveStatus !== 'error' && (
        // `inert` keeps keyboard focus out of the map while the overlay blocks the pointer.
        <Box inert={isLoading}>
          <MapErrorBoundary key={attempt} onError={handleError}>
            <Suspense fallback={null}>
              <MapView key={attempt} onLoad={() => setStatus('ready')} onError={handleError} />
            </Suspense>
          </MapErrorBoundary>
        </Box>
      )}
      {isLoading && <MapLoadingOverlay label={t('map.loading')} />}
      {/* Client-only: the prerendered HTML cannot know the `?tech=` query. */}
      {isClient && effectiveStatus !== 'error' && (
        <DataSelector value={technologies} onChange={setTechnologies} />
      )}
      {effectiveStatus === 'error' && <MapErrorCard onRetry={handleRetry} />}
    </Box>
  );
}
