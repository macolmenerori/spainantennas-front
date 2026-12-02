import { createAppTheme } from '@/ui/theme';

import {
  CLUSTER_COUNT_LAYER,
  CLUSTER_LAYER,
  clusterCountLayer,
  clusterLayer,
  POINT_LAYER,
  pointColor,
  pointLayer,
  SELECTED_LAYER,
  selectedLayer,
  SHADOW_LAYER,
  shadowLayer
} from './mapLayers';

const theme = createAppTheme('dark');
const { tv, dab, radio } = theme.sa.antenna;
const has = (apiValue: string): unknown[] => ['in', apiValue, ['get', 'technologies']];

describe('pointColor', () => {
  it('picks the first checked technology a placement has, in display order', () => {
    expect(pointColor(theme, ['fm', 'tv', 'dab', 'am-mw'])).toEqual([
      'case',
      has('TDT'),
      tv,
      has('DAB+'),
      dab,
      has('AM-MW'),
      radio,
      has('FM'),
      radio,
      tv
    ]);
  });

  it('only tests checked technologies and falls back to the first one', () => {
    expect(pointColor(theme, ['fm', 'dab'])).toEqual([
      'case',
      has('DAB+'),
      dab,
      has('FM'),
      radio,
      dab
    ]);
  });

  it('returns a plain color when nothing is checked', () => {
    expect(pointColor(theme, [])).toBe(tv);
  });

  it('follows the theme mode', () => {
    const light = createAppTheme('light');
    expect(pointColor(light, [])).toBe(light.sa.antenna.tv);
    expect(light.sa.antenna.tv).not.toBe(tv);
  });
});

describe('layers', () => {
  it('draws a soft shadow, 1px lower, under clusters and points', () => {
    expect(shadowLayer(theme)).toEqual({
      id: SHADOW_LAYER,
      type: 'circle',
      paint: {
        'circle-color': theme.sa.colors.markerShadow,
        'circle-radius': [
          'case',
          ['has', 'point_count'],
          ['step', ['get', 'point_count'], 19, 10, 23, 100, 27],
          10
        ],
        'circle-blur': 0.5,
        'circle-translate': [0, 1]
      }
    });
  });

  it('draws clusters as surface circles that grow with their size, ringed like markers', () => {
    expect(clusterLayer(theme)).toEqual({
      id: CLUSTER_LAYER,
      type: 'circle',
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': theme.palette.background.paper,
        'circle-radius': ['step', ['get', 'point_count'], 14, 10, 18, 100, 22],
        'circle-stroke-width': 2,
        'circle-stroke-color': theme.sa.colors.markerRing
      }
    });
  });

  it('labels clusters with their abbreviated count in the text color', () => {
    const layer = clusterCountLayer(theme);

    expect(layer).toMatchObject({ id: CLUSTER_COUNT_LAYER, filter: ['has', 'point_count'] });
    expect(layer.layout).toMatchObject({
      'text-field': ['get', 'point_count_abbreviated'],
      'text-font': ['DIN Pro Bold', 'Arial Unicode MS Bold'],
      'text-size': 12
    });
    expect(layer.paint).toEqual({ 'text-color': theme.palette.text.primary });
  });

  it('draws unclustered placements as ringed dots in their technology color', () => {
    expect(pointLayer(theme, ['dab'])).toEqual({
      id: POINT_LAYER,
      type: 'circle',
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': pointColor(theme, ['dab']),
        'circle-radius': 5,
        'circle-stroke-width': 2,
        'circle-stroke-color': theme.sa.colors.markerRing
      }
    });
  });
});

describe('selectedLayer', () => {
  it('rings the selected unclustered placements in the accent color', () => {
    const layer = selectedLayer(theme, ['a', 'b']);

    expect(layer).toMatchObject({
      id: SELECTED_LAYER,
      type: 'circle',
      filter: [
        'all',
        ['!', ['has', 'point_count']],
        ['in', ['get', 'id'], ['literal', ['a', 'b']]]
      ],
      paint: {
        'circle-opacity': 0,
        'circle-stroke-width': 2,
        'circle-stroke-color': theme.palette.primary.main
      }
    });
  });

  it('matches nothing without a selection', () => {
    expect(selectedLayer(theme, []).filter).toEqual([
      'all',
      ['!', ['has', 'point_count']],
      ['in', ['get', 'id'], ['literal', []]]
    ]);
  });
});
