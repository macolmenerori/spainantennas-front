import React from 'react';

import i18n from '@/i18n';
import { act, render, screen, userEvent, waitFor } from '@/test/test-utils';
import { useThemeMode } from '@/ui/ThemeModeProvider';

import MapView from './MapView';

// jsdom has no WebGL: replace react-map-gl entirely. The fake <Map> records its props
// and exposes a ref backed by a fake map instance.
const mocks = vi.hoisted(() => {
  const canvas = document.createElement('canvas');
  const map = {
    touchZoomRotate: { disableRotation: vi.fn() },
    setLanguage: vi.fn(),
    getCanvas: () => canvas
  };
  // Records every render's props; the latest call is the current state of <Map>.
  const recordProps = vi.fn<(props: Record<string, unknown>) => void>();
  return { canvas, map, recordProps };
});

function props(): Record<string, unknown> {
  return mocks.recordProps.mock.lastCall?.[0] ?? {};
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
  return {
    default: Map,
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
    render(<MapView onLoad={vi.fn()} onError={vi.fn()} />);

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
        <MapView onLoad={vi.fn()} onError={vi.fn()} />
      </>
    );

    expect(props().mapStyle).toBe('mapbox://styles/mapbox/dark-v11');

    await user.click(screen.getByRole('button', { name: 'toggle' }));

    expect(props().mapStyle).toBe('mapbox://styles/mapbox/light-v11');
  });

  it('follows a stored light theme', async () => {
    localStorage.setItem('spainantennas:theme', 'light');
    render(<MapView onLoad={vi.fn()} onError={vi.fn()} />);

    await waitFor(() => expect(props().mapStyle).toBe('mapbox://styles/mapbox/light-v11'));
  });

  it('creates the map in the app language with a translated label', () => {
    render(<MapView onLoad={vi.fn()} onError={vi.fn()} />);

    expect(props().language).toBe('en');
    expect(props().locale).toEqual({ 'Map.Title': 'Antenna map' });
  });

  it('on load disables touch rotation, syncs language and reports to the parent', () => {
    const onLoad = vi.fn();
    render(<MapView onLoad={onLoad} onError={vi.fn()} />);

    fireLoad();

    expect(mocks.map.touchZoomRotate.disableRotation).toHaveBeenCalled();
    expect(mocks.map.setLanguage).toHaveBeenCalledWith('en');
    expect(mocks.canvas).toHaveAttribute('aria-label', 'Antenna map');
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it('switches labels live when the app language changes', async () => {
    render(<MapView onLoad={vi.fn()} onError={vi.fn()} />);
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
    render(<MapView onLoad={vi.fn()} onError={onError} />);

    fireError(error);

    expect(onError).toHaveBeenCalledWith(error);
  });

  it('only logs errors after load', () => {
    const onError = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<MapView onLoad={vi.fn()} onError={onError} />);
    fireLoad();

    fireError(new Error('tile failed'));

    expect(onError).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
