import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import type { GeoJSONSource, PointLike } from 'mapbox-gl';

import { MAX_PLACEMENT_IDS } from '@/hooks/usePlacements';
import {
  ANTENNA_SOURCE,
  CLUSTER_LAYER,
  clusterCountLayer,
  clusterLayer,
  POINT_LAYER,
  pointLayer,
  selectedLayer,
  shadowLayer
} from '@/lib/mapLayers';
import type { Technology } from '@/lib/technologies';
import type { MapFeatureCollection } from '@/lib/types';
import type { ThemeMode } from '@/ui/theme';
import { useThemeMode } from '@/ui/ThemeModeProvider';

import { PlacementDetails } from './PlacementDetails/PlacementDetails';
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

// Markers are ~14px across, far below a 44px touch target: a click or tap within this
// many pixels of one still opens it.
const HIT_PADDING = 12;

const NO_IDS: readonly string[] = [];

/** The spot whose details are open: its placements and their shared coordinates. */
interface Selection {
  ids: string[];
  /** `[lon, lat]` */
  coordinates: [number, number];
}

function getStyleUrl(mode: ThemeMode): string {
  return mode === 'dark' ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/light-v11';
}

export interface MapViewProps {
  /** Placements to draw, already merged and deduped. */
  points: MapFeatureCollection;
  /** Checked technologies, which decide each point's color. */
  technologies: readonly Technology[];
  /** Whether only active placements are shown. Only used to close the details on change. */
  activeOnly: boolean;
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
  activeOnly,
  onLoad,
  onError
}: MapViewProps): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { mode } = useThemeMode();
  const mapRef = useRef<MapRef>(null);
  const loadedRef = useRef(false);
  const [overFeature, setOverFeature] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);

  // Any filter change closes the details (adjusting state while rendering, not in an effect).
  const filterKey = `${technologies.join(',')}|${activeOnly}`;
  const [openedWith, setOpenedWith] = useState(filterKey);
  if (openedWith !== filterKey) {
    setOpenedWith(filterKey);
    setSelection(null);
  }

  // Exact source coordinates by placement id: rendered features only carry tile-rounded ones.
  const coordinatesById = useMemo(() => {
    const byId = new globalThis.Map<string, [number, number]>();
    for (const feature of points.features)
      byId.set(feature.properties.id, feature.geometry.coordinates);
    return byId;
  }, [points]);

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

  const closeDetails = useCallback((returnFocus: boolean): void => {
    setSelection(null);
    if (returnFocus) mapRef.current?.getCanvas().focus();
  }, []);

  /**
   * Placements on the spot nearest the click, within `HIT_PADDING` pixels. Placements on
   * the exact same spot never separate, so all of them are taken.
   */
  function pickSpot(event: MapMouseEvent): Selection | null {
    const map = event.target;
    const { x, y } = event.point;
    const box: [PointLike, PointLike] = [
      [x - HIT_PADDING, y - HIT_PADDING],
      [x + HIT_PADDING, y + HIT_PADDING]
    ];
    const hits = map.queryRenderedFeatures(box, { layers: [POINT_LAYER] });

    let nearest: [number, number] | undefined;
    let nearestDistance = Infinity;
    const located: { id: string; coordinates: [number, number] }[] = [];
    for (const hit of hits) {
      const id = hit.properties?.id as string | undefined;
      const coordinates = id === undefined ? undefined : coordinatesById.get(id);
      if (id === undefined || coordinates === undefined) continue;
      located.push({ id, coordinates });

      const projected = map.project(coordinates);
      const distance = Math.hypot(projected.x - x, projected.y - y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = coordinates;
      }
    }
    if (!nearest) return null;

    const [lon, lat] = nearest;
    const ids = located
      .filter(({ coordinates }) => coordinates[0] === lon && coordinates[1] === lat)
      .map(({ id }) => id);
    return { ids: [...new Set(ids)].slice(0, MAX_PLACEMENT_IDS), coordinates: nearest };
  }

  // A cluster zooms in until it splits; a point (or a near miss) opens its spot's details;
  // anything else closes them.
  function handleClick(event: MapMouseEvent): void {
    const cluster = event.features?.find((feature) => feature.properties?.cluster_id !== undefined);
    const clusterId = cluster?.properties?.cluster_id as number | undefined;
    if (cluster?.geometry.type === 'Point' && clusterId !== undefined) {
      setSelection(null);
      const map = event.target;
      const center = cluster.geometry.coordinates as [number, number];
      const source = map.getSource<GeoJSONSource>(ANTENNA_SOURCE);
      source?.getClusterExpansionZoom(clusterId, (error, zoom) => {
        if (error || zoom == null) return;
        map.easeTo({ center, zoom });
      });
      return;
    }

    setSelection(pickSpot(event));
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
        interactiveLayerIds={[CLUSTER_LAYER, POINT_LAYER]}
        cursor={overFeature ? 'pointer' : undefined}
        onMouseEnter={() => setOverFeature(true)}
        onMouseLeave={() => setOverFeature(false)}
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
          <Layer {...selectedLayer(theme, selection?.ids ?? NO_IDS)} />
        </Source>
        <AttributionControl position="bottom-left" />
        <ZoomControl />
        {selection && (
          <PlacementDetails
            ids={selection.ids}
            longitude={selection.coordinates[0]}
            latitude={selection.coordinates[1]}
            technologies={technologies}
            onClose={closeDetails}
          />
        )}
      </Map>
    </Box>
  );
}
