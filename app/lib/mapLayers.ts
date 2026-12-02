import type { Theme } from '@mui/material/styles';
import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  SymbolLayerSpecification
} from 'mapbox-gl';

import { TECHNOLOGIES, type Technology, TECHNOLOGY_INFO } from '@/lib/technologies';

// Type-only mapbox-gl imports: this module never loads mapbox-gl at runtime.

export const ANTENNA_SOURCE = 'antennas';
export const SHADOW_LAYER = 'antenna-shadow';
export const CLUSTER_LAYER = 'antenna-clusters';
export const CLUSTER_COUNT_LAYER = 'antenna-cluster-count';
export const POINT_LAYER = 'antenna-points';
export const SELECTED_LAYER = 'antenna-selected';

/** Layer specs go inside `<Source>`, which supplies `source`. */
type CircleLayer = Omit<CircleLayerSpecification, 'source'>;
type SymbolLayer = Omit<SymbolLayerSpecification, 'source'>;

/** Circle radius of a cluster: 14px under 10 points, 18px under 100, 22px from 100 up. */
const CLUSTER_RADIUS: ExpressionSpecification = [
  'step',
  ['get', 'point_count'],
  14,
  10,
  18,
  100,
  22
];
const POINT_RADIUS = 5;
const RING_WIDTH = 2;
// The marker ring ends at 7px: the highlight starts 2px further out, leaving a gap.
const SELECTED_RADIUS = 9;

/**
 * DESIGN.md §6.8 `box-shadow: 0 1px 4px` under clusters and points, drawn as a blurred
 * circle 1px lower. Circle layers have no shadow, and without it white clusters vanish
 * on the light map.
 */
export function shadowLayer(theme: Theme): CircleLayer {
  const extra = RING_WIDTH + 3;
  return {
    id: SHADOW_LAYER,
    type: 'circle',
    paint: {
      'circle-color': theme.sa.colors.markerShadow,
      'circle-radius': [
        'case',
        ['has', 'point_count'],
        ['step', ['get', 'point_count'], 14 + extra, 10, 18 + extra, 100, 22 + extra],
        POINT_RADIUS + extra
      ],
      'circle-blur': 0.5,
      'circle-translate': [0, 1]
    }
  };
}

/** Clusters (DESIGN.md §6.8): neutral surface circles that grow with their size. */
export function clusterLayer(theme: Theme): CircleLayer {
  return {
    id: CLUSTER_LAYER,
    type: 'circle',
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': theme.palette.background.paper,
      'circle-radius': CLUSTER_RADIUS,
      'circle-stroke-width': RING_WIDTH,
      'circle-stroke-color': theme.sa.colors.markerRing
    }
  };
}

/**
 * Cluster counts. DESIGN.md asks for Saira 600, but symbol layers can only use fonts
 * from the style's glyph server; DIN Pro Bold is the closest one Mapbox serves.
 */
export function clusterCountLayer(theme: Theme): SymbolLayer {
  return {
    id: CLUSTER_COUNT_LAYER,
    type: 'symbol',
    filter: ['has', 'point_count'],
    layout: {
      'text-field': ['get', 'point_count_abbreviated'],
      'text-font': ['DIN Pro Bold', 'Arial Unicode MS Bold'],
      'text-size': 12,
      'text-allow-overlap': true,
      'text-ignore-placement': true
    },
    paint: {
      'text-color': theme.palette.text.primary
    }
  };
}

/**
 * Fill of a single placement: the color of the first checked technology (display order)
 * that the placement has. Mapbox may hand array properties to expressions as JSON
 * strings; `in` matches both an array item and a substring, and no technology name is
 * a substring of another, so the test holds either way.
 */
export function pointColor(
  theme: Theme,
  technologies: readonly Technology[]
): string | ExpressionSpecification {
  const checked = TECHNOLOGIES.filter((tech) => technologies.includes(tech));
  const colorOf = (tech: Technology): string => theme.sa.antenna[TECHNOLOGY_INFO[tech].color];
  // Nothing checked means nothing is drawn: any color will do.
  if (checked.length === 0) return colorOf(TECHNOLOGIES[0]);

  const cases = checked.flatMap((tech) => [
    ['in', TECHNOLOGY_INFO[tech].apiValue, ['get', 'technologies']],
    colorOf(tech)
  ]);
  return ['case', ...cases, colorOf(checked[0])] as ExpressionSpecification;
}

/** Unclustered placements (DESIGN.md §6.8): small dots with a ring that sets them off the map. */
export function pointLayer(theme: Theme, technologies: readonly Technology[]): CircleLayer {
  return {
    id: POINT_LAYER,
    type: 'circle',
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': pointColor(theme, technologies),
      'circle-radius': POINT_RADIUS,
      'circle-stroke-width': RING_WIDTH,
      'circle-stroke-color': theme.sa.colors.markerRing
    }
  };
}

/**
 * Accent ring around the placements whose details are open. Always rendered, so the
 * layer order never changes; with no ids it matches nothing.
 */
export function selectedLayer(theme: Theme, ids: readonly string[]): CircleLayer {
  return {
    id: SELECTED_LAYER,
    type: 'circle',
    filter: ['all', ['!', ['has', 'point_count']], ['in', ['get', 'id'], ['literal', [...ids]]]],
    paint: {
      'circle-radius': SELECTED_RADIUS,
      'circle-opacity': 0,
      'circle-stroke-width': RING_WIDTH,
      'circle-stroke-color': theme.palette.primary.main
    }
  };
}
