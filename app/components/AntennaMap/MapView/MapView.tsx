import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Map, {
  AttributionControl,
  type ErrorEvent,
  Layer,
  type MapEvent,
  type MapMouseEvent,
  type MapRef,
  Source
} from 'react-map-gl/mapbox';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import type { GeoJSONSource } from 'mapbox-gl';

import {
  ANTENNA_SOURCE,
  CLUSTER_LAYER,
  clusterCountLayer,
  clusterLayer,
  pointLayer,
  shadowLayer
} from '@/lib/mapLayers';
import type { Technology } from '@/lib/technologies';
import type { MapFeatureCollection } from '@/lib/types';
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

// Placements merge into clusters up to this zoom; beyond it every point is drawn.
// Placements on the exact same spot never separate, whatever the zoom.
const CLUSTER_MAX_ZOOM = 13;
const CLUSTER_RADIUS = 50;

function getStyleUrl(mode: ThemeMode): string {
  return mode === 'dark' ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/light-v11';
}

export interface MapViewProps {
  /** Placements to draw, already merged and deduped. */
  points: MapFeatureCollection;
  /** Checked technologies, which decide each point's color. */
  technologies: readonly Technology[];
  /** Fired once, after the first fully rendered frame. */
  onLoad: () => void;
  /** Fired for errors before the first load only; those leave the map unusable. */
  onError: (error: unknown) => void;
}

/**
 * Full-bleed Mapbox map. Loaded lazily by `AntennaMap` so mapbox-gl never runs during
 * prerender. The style follows the theme mode and the labels follow the app language.
 */
export default function MapView({
  points,
  technologies,
  onLoad,
  onError
}: MapViewProps): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { mode } = useThemeMode();
  const mapRef = useRef<MapRef>(null);
  const loadedRef = useRef(false);
  const [overCluster, setOverCluster] = useState(false);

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

  // `interactiveLayerIds` limits `event.features` to clusters: zoom in until it splits.
  function handleClick(event: MapMouseEvent): void {
    const cluster = event.features?.[0];
    const clusterId = cluster?.properties?.cluster_id as number | undefined;
    if (cluster?.geometry.type !== 'Point' || clusterId === undefined) return;

    const map = event.target;
    const center = cluster.geometry.coordinates as [number, number];
    const source = map.getSource<GeoJSONSource>(ANTENNA_SOURCE);
    source?.getClusterExpansionZoom(clusterId, (error, zoom) => {
      if (error || zoom == null) return;
      map.easeTo({ center, zoom });
    });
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
        interactiveLayerIds={[CLUSTER_LAYER]}
        cursor={overCluster ? 'pointer' : undefined}
        onMouseEnter={() => setOverCluster(true)}
        onMouseLeave={() => setOverCluster(false)}
        onClick={handleClick}
        onLoad={handleLoad}
        onError={handleError}
      >
        <Source
          id={ANTENNA_SOURCE}
          type="geojson"
          data={points}
          cluster
          clusterRadius={CLUSTER_RADIUS}
          clusterMaxZoom={CLUSTER_MAX_ZOOM}
        >
          <Layer {...shadowLayer(theme)} />
          <Layer {...clusterLayer(theme)} />
          <Layer {...clusterCountLayer(theme)} />
          <Layer {...pointLayer(theme, technologies)} />
        </Source>
        <AttributionControl position="bottom-left" />
        <ZoomControl />
      </Map>
    </Box>
  );
}
