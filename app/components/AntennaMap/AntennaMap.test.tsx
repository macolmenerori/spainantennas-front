import type { MapViewProps } from '@/components/AntennaMap/MapView/MapView';
import { render, screen, userEvent } from '@/test/test-utils';

import { AntennaMap } from './AntennaMap';

// The real MapView needs mapbox-gl (WebGL). This stand-in lets tests drive its
// load and error callbacks, and counts mounts to check Retry remounts it.
const mocks = vi.hoisted(() => ({ mounts: 0 }));

vi.mock('@/components/AntennaMap/MapView/MapView', async () => {
  const React = await import('react');
  return {
    default: function MapView({ onLoad, onError }: MapViewProps) {
      React.useEffect(() => {
        mocks.mounts += 1;
      }, []);
      return (
        <div data-testid="map-view">
          <button onClick={onLoad}>fake load</button>
          <button onClick={() => onError(new Error('boom'))}>fake error</button>
        </div>
      );
    }
  };
});

describe('AntennaMap', () => {
  beforeEach(() => {
    mocks.mounts = 0;
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'test-token');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('shows a spinner until the map has loaded', async () => {
    const user = userEvent.setup();
    render(<AntennaMap />);

    expect(screen.getByRole('progressbar', { name: 'Loading map…' })).toBeInTheDocument();

    await user.click(await screen.findByRole('button', { name: 'fake load' }));

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.getByTestId('map-view')).toBeInTheDocument();
  });

  it('shows the error card on failure and remounts the map on retry', async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<AntennaMap />);

    await user.click(await screen.findByRole('button', { name: 'fake error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('The map could not be loaded.');
    expect(screen.queryByTestId('map-view')).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByTestId('map-view')).toBeInTheDocument();
    expect(mocks.mounts).toBe(2);
    consoleError.mockRestore();
  });

  it('shows the error card without mounting the map when the token is missing', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', '');
    render(<AntennaMap />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByTestId('map-view')).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
