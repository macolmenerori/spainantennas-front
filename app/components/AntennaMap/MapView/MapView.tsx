import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Map, {
  AttributionControl,
  type ErrorEvent,
  type MapEvent,
  type MapRef
} from 'react-map-gl/mapbox';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

import type { ThemeMode } from '@/ui/theme';
import { useThemeMode } from '@/ui/ThemeModeProvider';

import { ZoomControl } from './ZoomControl/ZoomControl';

// Peninsula + Balearics [SW, NE]. The Canaries are left out on purpose.
const SPAIN_BOUNDS: [[number, number], [number, number]] = [
  [-9.6, 35.9],
  [4.5, 43.9]
];

const MIN_ZOOM = 3;
const MAX_ZOOM = 18;

function getStyleUrl(mode: ThemeMode): string {
  return mode === 'dark' ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/light-v11';
}

export interface MapViewProps {
  /** Fired once, after the first fully rendered frame. */
  onLoad: () => void;
  /** Fired for errors before the first load only; those leave the map unusable. */
  onError: (error: unknown) => void;
}

/**
 * Full-bleed Mapbox map. Loaded lazily by `AntennaMap` so mapbox-gl never runs during
 * prerender. The style follows the theme mode and the labels follow the app language.
 */
export default function MapView({ onLoad, onError }: MapViewProps): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { mode } = useThemeMode();
  const mapRef = useRef<MapRef>(null);
  const loadedRef = useRef(false);

  const language = i18n.resolvedLanguage ?? 'es';
  const ariaLabel = t('map.ariaLabel');

  // `language` and `locale` are construction-only options in react-map-gl, so later
  // changes are applied to the live map instance here.
  useEffect(() => {
    if (!loadedRef.current) return;
    mapRef.current?.getMap().setLanguage(language);
  }, [language]);

  useEffect(() => {
    if (!loadedRef.current) return;
    mapRef.current?.getCanvas().setAttribute('aria-label', ariaLabel);
  }, [ariaLabel]);

  function handleLoad(event: MapEvent): void {
    loadedRef.current = true;
    const map = event.target;
    // Pinch zoom stays; two-finger rotation goes (rotation is off everywhere).
    map.touchZoomRotate.disableRotation();
    // The language or label may have changed between construction and load.
    map.setLanguage(language);
    map.getCanvas().setAttribute('aria-label', ariaLabel);
    onLoad();
  }

  function handleError(event: ErrorEvent): void {
    // Before load, the map is unusable: let the parent show the error card.
    if (!loadedRef.current) {
      onError(event.error);
      return;
    }
    // After load, errors are transient (a failed tile, a missing icon): log, keep the map.
    // eslint-disable-next-line no-console
    console.error(event.error);
  }

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: theme.sa.z.map,
        // DESIGN.md §6.9: attribution in the `fine` style, muted, no background box.
        '& .mapboxgl-ctrl-bottom-left': {
          paddingLeft: 'env(safe-area-inset-left)',
          paddingBottom: 'env(safe-area-inset-bottom)'
        },
        // Doubled class selectors to outrank mapbox-gl.css (`.mapboxgl-ctrl.mapboxgl-ctrl-attrib`).
        '& .mapboxgl-ctrl.mapboxgl-ctrl-attrib, & .mapboxgl-ctrl.mapboxgl-ctrl-attrib.mapboxgl-compact':
          {
            ...theme.typography.fine,
            backgroundColor: 'transparent',
            color: 'text.secondary'
          },
        '& .mapboxgl-ctrl-attrib a': { color: 'inherit' }
      }}
    >
      <Map
        ref={mapRef}
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
        mapStyle={getStyleUrl(mode)}
        // light-v11 and dark-v11 cannot be diffed (different sprites): Mapbox would warn
        // and rebuild from scratch anyway, so skip the diff attempt.
        styleDiffing={false}
        projection="mercator"
        language={language}
        locale={{ 'Map.Title': ariaLabel }}
        initialViewState={{ bounds: SPAIN_BOUNDS, fitBoundsOptions: { padding: 24 } }}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        dragRotate={false}
        pitchWithRotate={false}
        touchPitch={false}
        attributionControl={false}
        onLoad={handleLoad}
        onError={handleError}
      >
        <AttributionControl position="bottom-left" />
        <ZoomControl />
      </Map>
    </Box>
  );
}
