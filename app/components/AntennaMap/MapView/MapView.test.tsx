import React from 'react';

import i18n from '@/i18n';
import {
  ANTENNA_SOURCE,
  CLUSTER_COUNT_LAYER,
  CLUSTER_LAYER,
  POINT_LAYER,
  SHADOW_LAYER
} from '@/lib/mapLayers';
import type { Technology } from '@/lib/technologies';
import type { MapFeatureCollection } from '@/lib/types';
import { MAP_RESPONSES } from '@/test/mocks/handlers';
import { act, render, screen, userEvent, waitFor } from '@/test/test-utils';
import { useThemeMode } from '@/ui/ThemeModeProvider';

import MapView from './MapView';

// jsdom has no WebGL: replace react-map-gl entirely. The fake <Map> records its props
// and exposes a ref backed by a fake map instance; <Source> and <Layer> record theirs.
const mocks = vi.hoisted(() => {
  const canvas = document.createElement('canvas');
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
    easeTo: vi.fn()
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

const POINTS = MAP_RESPONSES.TDT.data;
const BASE_PROPS: { points: MapFeatureCollection; technologies: Technology[] } = {
  points: POINTS,
  technologies: ['tv', 'fm']
};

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
  return {
    default: Map,
    Source,
    Layer,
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
  beforeEach(() => {
    vi.clearAllMocks();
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

  it('renders shadow, cluster, count and point layers, coloring points by the checked technologies', () => {
    const { rerender } = render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    expect(Object.keys(layers())).toEqual([
      SHADOW_LAYER,
      CLUSTER_LAYER,
      CLUSTER_COUNT_LAYER,
      POINT_LAYER
    ]);
    expect(props().interactiveLayerIds).toEqual([CLUSTER_LAYER]);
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

  it('ignores clicks outside clusters', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);

    act(() => {
      (props().onClick as (e: unknown) => void)({ target: mocks.map, features: [] });
    });

    expect(mocks.map.easeTo).not.toHaveBeenCalled();
  });

  it('shows a pointer cursor while hovering a cluster', () => {
    render(<MapView {...BASE_PROPS} onLoad={vi.fn()} onError={vi.fn()} />);
    expect(props().cursor).toBeUndefined();

    act(() => (props().onMouseEnter as () => void)());
    expect(props().cursor).toBe('pointer');

    act(() => (props().onMouseLeave as () => void)());
    expect(props().cursor).toBeUndefined();
  });
});
