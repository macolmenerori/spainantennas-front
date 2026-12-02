import React from 'react';

import i18n from '@/i18n';
import {
  ANTENNA_SOURCE,
  CLUSTER_COUNT_LAYER,
  CLUSTER_LAYER,
  POINT_LAYER,
  SELECTED_LAYER,
  SHADOW_LAYER
} from '@/lib/mapLayers';
import type { Technology } from '@/lib/technologies';
import type { MapFeature, MapFeatureCollection } from '@/lib/types';
import { MAP_RESPONSES } from '@/test/mocks/handlers';
import { act, render, screen, userEvent, waitFor } from '@/test/test-utils';
import { useThemeMode } from '@/ui/ThemeModeProvider';

import MapView from './MapView';

// jsdom has no WebGL: replace react-map-gl entirely. The fake <Map> records its props
// and exposes a ref backed by a fake map instance; <Source> and <Layer> record theirs.
const mocks = vi.hoisted(() => {
  const canvas = document.createElement('canvas');
  // Focusable, like the real map canvas, so focus can return to it.
  canvas.tabIndex = 0;
  const source = {
    getClusterExpansionZoom: vi.fn((_id: number, callback: (e: Error | null, z: number) => void) =>
      callback(null, 9)
    )
  };
  const map = {
    touchZoomRotate: { disableRotation: vi.fn() },
    setLanguage: vi.fn(),
    getCanvas: () => canvas,
    getSource: vi.fn(() => source),
    easeTo: vi.fn(),
    queryRenderedFeatures: vi.fn((): unknown[] => []),
    // A flat fake projection: 100px per degree.
    project: vi.fn(([lon, lat]: [number, number]) => ({ x: (lon + 10) * 100, y: (50 - lat) * 100 }))
  };
  // Record every render's props; the latest call is the current state.
  const recordProps = vi.fn<(props: Record<string, unknown>) => void>();
  const recordSource = vi.fn<(props: Record<string, unknown>) => void>();
  const recordLayer = vi.fn<(props: Record<string, unknown>) => void>();
  return { canvas, source, map, recordProps, recordSource, recordLayer };
});

function props(): Record<string, unknown> {
  return mocks.recordProps.mock.lastCall?.[0] ?? {};
}

/** Latest props of each <Layer>, by id. */
function layers(): Record<string, Record<string, unknown>> {
  return Object.fromEntries(mocks.recordLayer.mock.calls.map(([layer]) => [layer.id, layer]));
}

// TDT and FM merged and deduped, as `useAntennaPoints` does.
const POINTS: MapFeatureCollection = {
  type: 'FeatureCollection',
  features: [...MAP_RESPONSES.TDT.data.features, ...MAP_RESPONSES.FM.data.features].filter(
    (feature, index, all) =>
      all.findIndex((other) => other.properties.id === feature.properties.id) === index
  )
};
const BASE_PROPS: {
  points: MapFeatureCollection;
  technologies: Technology[];
  activeOnly: boolean;
} = {
  points: POINTS,
  technologies: ['tv', 'fm'],
  activeOnly: false
};

// Two TDT placements and one FM placement on one spot in the Basque Country.
const SPOT_IDS = [
  '6b001e175806f432de618e77',
  '6b001e175806f432de618e90',
  '6b001c07d9ad5217ff19d0d3'
];
const SPOT: [number, number] = [-2.47327, 43.18428];
// A TDT placement on another spot.
const OTHER_ID = '6b001e175806f432de6163e1';

function feature(id: string): MapFeature {
  const found = POINTS.features.find((item) => item.properties.id === id);
  if (!found) throw new Error(`No mock feature ${id}`);
  return found;
}

/** Click at a pixel; the fake map reports these rendered points around it. */
function clickPoints(point: { x: number; y: number }, hits: MapFeature[]): void {
  mocks.map.queryRenderedFeatures.mockReturnValue(hits);
  act(() => {
    (props().onClick as (e: unknown) => void)({ target: mocks.map, point, features: [] });
  });
}

function spotPixel(): { x: number; y: number } {
  return mocks.map.project(SPOT);
}

function selectedFilter(): unknown {
  return layers()[SELECTED_LAYER].filter;
}

vi.mock('react-map-gl/mapbox', async () => {
  const React = await import('react');
  function Map({
    ref,
    children,
    ...props
  }: Record<string, unknown> & {
    children?: React.ReactNode;
    ref?: React.Ref<unknown>;
  }): React.JSX.Element {
    mocks.recordProps(props);
    React.useImperativeHandle(ref, () => ({
      getMap: () => mocks.map,
      getCanvas: () => mocks.canvas
    }));
    return <div data-testid="map">{children}</div>;
  }
  function Source({
    children,
    ...props
  }: Record<string, unknown> & { children?: React.ReactNode }) {
    mocks.recordSource(props);
    return <>{children}</>;
  }
  function Layer(props: Record<string, unknown>): null {
    mocks.recordLayer(props);
    return null;
  }
  function Popup({ children }: { children?: React.ReactNode }): React.JSX.Element {
    return <div data-testid="popup">{children}</div>;
  }
  return {
    default: Map,
    Source,
    Layer,
    Popup,
    AttributionControl: () => null,
    useMap: () => ({ current: undefined })
  };
});

function fireLoad(): void {
  act(() => {
    (props().onLoad as (e: unknown) => void)({ target: mocks.map });
  });
}

function fireError(error: Error): void {
  act(() => {
    (props().onError as (e: unknown) => void)({ type: 'error', error });
  });
}

function ThemeToggleButton(): React.JSX.Element {
  const { toggleMode } = useThemeMode();
  return <button onClick={toggleMode}>toggle</button>;
}

describe('MapView', () => {
  beforeAll(() => {
    document.body.append(mocks.canvas);
  });

  afterAll(() => {
    mocks.canvas.remove();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.map.queryRenderedFeatures.mockReturnValue([]);
  });

  it('configures a flat, non-rotating map framed on Spain', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    expect(props()).toMatchObject({
      projection: 'mercator',
      minZoom: 3,
      maxZoom: 18,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      attributionControl: false,
      styleDiffing: false,
      initialViewState: {
        bounds: [
          [-9.6, 35.9],
          [4.5, 43.9]
        ]
      }
    });
  });

  it('uses the dark style by default and switches with the theme', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ThemeToggleButton />
        <MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />
      </>
    );

    expect(props().mapStyle).toBe('mapbox://styles/mapbox/dark-v11');

    await user.click(screen.getByRole('button', { name: 'toggle' }));

    expect(props().mapStyle).toBe('mapbox://styles/mapbox/light-v11');
  });

  it('follows a stored light theme', async () => {
    localStorage.setItem('spainantennas:theme', 'light');
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    await waitFor(() => expect(props().mapStyle).toBe('mapbox://styles/mapbox/light-v11'));
  });

  it('creates the map in the app language with a translated label', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    expect(props().language).toBe('en');
    expect(props().locale).toEqual({ 'Map.Title': 'Antenna map' });
  });

  it('on load disables touch rotation, syncs language and reports to the parent', () => {
    const onLoad = vi.fn();
    render(<MapView {...BASE_PROPS} onLoad={onLoad} onError={vi.fn()} />);

    fireLoad();

    expect(mocks.map.touchZoomRotate.disableRotation).toHaveBeenCalled();
    expect(mocks.map.setLanguage).toHaveBeenCalledWith('en');
    expect(mocks.canvas).toHaveAttribute('aria-label', 'Antenna map');
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it('switches labels live when the app language changes', async () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    fireLoad();

    await act(async () => {
      await i18n.changeLanguage('es');
    });

    expect(mocks.map.setLanguage).toHaveBeenLastCalledWith('es');
    expect(mocks.canvas).toHaveAttribute('aria-label', 'Mapa de antenas');
  });

  it('reports errors before load to the parent', () => {
    const onError = vi.fn();
    const error = new Error('Unauthorized');
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={onError} />);

    fireError(error);

    expect(onError).toHaveBeenCalledWith(error);
  });

  it('only logs errors after load', () => {
    const onError = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={onError} />);
    fireLoad();

    fireError(new Error('tile failed'));

    expect(onError).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('draws the points in one clustered GeoJSON source', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    expect(mocks.recordSource.mock.lastCall?.[0]).toMatchObject({
      id: ANTENNA_SOURCE,
      type: 'geojson',
      data: POINTS,
      cluster: true
    });
  });

  it('renders shadow, cluster, count, point and selection layers, coloring points by the checked technologies', () => {
    const { rerender } = render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    expect(Object.keys(layers())).toEqual([
      SHADOW_LAYER,
      CLUSTER_LAYER,
      CLUSTER_COUNT_LAYER,
      POINT_LAYER,
      SELECTED_LAYER
    ]);
    expect(props().interactiveLayerIds).toEqual([CLUSTER_LAYER, POINT_LAYER]);
    const tvFirst = (layers()[POINT_LAYER].paint as Record<string, unknown>)['circle-color'];

    rerender(<MapView {...BASE_PROPS} technologies={['fm']} onLoad={vi.fn()} onError={vi.fn()} />);

    const fmOnly = (layers()[POINT_LAYER].paint as Record<string, unknown>)['circle-color'];
    expect(fmOnly).not.toEqual(tvFirst);
  });

  it('zooms into a clicked cluster', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    act(() => {
      (props().onClick as (e: unknown) => void)({
        target: mocks.map,
        features: [
          { geometry: { type: 'Point', coordinates: [-3.7, 40.4] }, properties: { cluster_id: 7 } }
        ]
      });
    });

    expect(mocks.map.getSource).toHaveBeenCalledWith(ANTENNA_SOURCE);
    expect(mocks.source.getClusterExpansionZoom).toHaveBeenCalledWith(7, expect.any(Function));
    expect(mocks.map.easeTo).toHaveBeenCalledWith({ center: [-3.7, 40.4], zoom: 9 });
  });

  it('ignores clicks away from any marker', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    clickPoints({ x: 10, y: 10 }, []);

    expect(mocks.map.easeTo).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the details of every placement on the spot nearest the click', async () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    const { x, y } = spotPixel();

    // A near miss: 5px off the spot, with another spot also inside the hit box.
    clickPoints({ x: x + 5, y }, [feature(OTHER_ID), ...SPOT_IDS.map(feature)]);

    expect(mocks.map.queryRenderedFeatures).toHaveBeenCalledWith(
      [
        [x + 5 - 12, y - 12],
        [x + 5 + 12, y + 12]
      ],
      { layers: [POINT_LAYER] }
    );
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(selectedFilter()).toEqual([
      'all',
      ['!', ['has', 'point_count']],
      ['in', ['get', 'id'], ['literal', SPOT_IDS]]
    ]);
    // One section per placement on the spot.
    expect(await screen.findAllByRole('heading', { level: 2 })).toHaveLength(3);
  });

  it('dedupes placements reported twice', async () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    clickPoints(spotPixel(), [feature(SPOT_IDS[0]), feature(SPOT_IDS[0])]);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(selectedFilter()).toEqual([
      'all',
      ['!', ['has', 'point_count']],
      ['in', ['get', 'id'], ['literal', [SPOT_IDS[0]]]]
    ]);
  });

  it('closes the details on a click away from markers and clears the highlight', async () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    clickPoints(spotPixel(), SPOT_IDS.map(feature));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    clickPoints({ x: 10, y: 10 }, []);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(selectedFilter()).toEqual([
      'all',
      ['!', ['has', 'point_count']],
      ['in', ['get', 'id'], ['literal', []]]
    ]);
  });

  it('closes the details when a cluster is clicked', async () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    clickPoints(spotPixel(), SPOT_IDS.map(feature));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    act(() => {
      (props().onClick as (e: unknown) => void)({
        target: mocks.map,
        point: { x: 0, y: 0 },
        features: [
          { geometry: { type: 'Point', coordinates: [-3.7, 40.4] }, properties: { cluster_id: 7 } }
        ]
      });
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mocks.map.easeTo).toHaveBeenCalled();
  });

  it('closes the details when the checked technologies change', async () => {
    const { rerender } = render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    clickPoints(spotPixel(), SPOT_IDS.map(feature));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    rerender(<MapView {...BASE_PROPS} technologies={['tv']} onLoad={vi.fn()} onError={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the details when the active-only filter changes', async () => {
    const { rerender } = render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    clickPoints(spotPixel(), SPOT_IDS.map(feature));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    rerender(<MapView {...BASE_PROPS} activeOnly onLoad={vi.fn()} onError={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('returns focus to the map when the details are closed from the keyboard', async () => {
    const user = userEvent.setup();
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    clickPoints(spotPixel(), SPOT_IDS.map(feature));
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mocks.canvas).toHaveFocus();
  });

  it('shows a pointer cursor while hovering a cluster or a point', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    expect(props().cursor).toBeUndefined();

    act(() => (props().onMouseEnter as () => void)());
    expect(props().cursor).toBe('pointer');

    act(() => (props().onMouseLeave as () => void)());
    expect(props().cursor).toBeUndefined();
  });
});
