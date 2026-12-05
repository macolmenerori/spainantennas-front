import React from 'react';
import { useLocation } from 'react-router';

import { addReactError } from '@datadog/browser-rum-react';
import { delay, http, HttpResponse } from 'msw';

import type { MapViewProps } from '@/components/AntennaMap/MapView/MapView';
import { API_V1 } from '@/lib/fetcher';
import { MAP_RESPONSES, mapResponse } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { render, screen, userEvent, waitFor } from '@/test/test-utils';

import { AntennaMap } from './AntennaMap';

// The real MapView needs mapbox-gl (WebGL). This stand-in lets tests drive its
// load and error callbacks, counts mounts to check Retry remounts it, and keeps the
// data props it last received. `throwOnRender` makes it crash, to hit the error boundary.
const mocks = vi.hoisted(() => ({
  mounts: 0,
  throwOnRender: false,
  props: undefined as Pick<MapViewProps, 'points' | 'technologies' | 'activeOnly'> | undefined
}));

vi.mock('@/components/AntennaMap/MapView/MapView', async () => {
  const React = await import('react');
  return {
    default: function MapView({ points, technologies, activeOnly, onLoad, onError }: MapViewProps) {
      if (mocks.throwOnRender) throw new Error('chunk failed');
      mocks.props = { points, technologies, activeOnly };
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

vi.mock('@datadog/browser-rum-react', () => ({ addReactError: vi.fn() }));

function CurrentSearch(): React.JSX.Element {
  return <output data-testid="search">{useLocation().search}</output>;
}

/** Answer every `/map` request with `resolver` instead of the mock data. */
function mockMap(resolver: () => Promise<Response> | Response): void {
  server.use(http.get(`${API_V1}/map`, resolver));
}

describe('AntennaMap', () => {
  beforeEach(() => {
    mocks.mounts = 0;
    mocks.throwOnRender = false;
    mocks.props = undefined;
    vi.stubEnv('VITE_MAPBOX_TOKEN', 'test-token');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    server.events.removeAllListeners();
  });

  it('shows a spinner until the map has loaded', async () => {
    const user = userEvent.setup();
    render(<AntennaMap />);

    expect(screen.getByRole('progressbar', { name: 'Loading map…' })).toBeInTheDocument();

    await user.click(await screen.findByRole('button', { name: 'fake load' }));

    await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument());
    expect(screen.getByTestId('map-view')).toBeInTheDocument();
  });

  it('makes the map inert until it has loaded', async () => {
    const user = userEvent.setup();
    render(<AntennaMap />);

    const mapView = await screen.findByTestId('map-view');
    expect(mapView.closest('[inert]')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'fake load' }));

    await waitFor(() => expect(mapView.closest('[inert]')).toBeNull());
  });

  it('renders the technology filter, usable while the map loads', async () => {
    const user = userEvent.setup();
    render(
      <>
        <AntennaMap />
        <CurrentSearch />
      </>,
      { initialEntries: ['/?tech=tv,fm'] }
    );

    expect(screen.getByRole('group', { name: 'Antennas' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'TV' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'DAB+' })).not.toBeChecked();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'TV' }));

    expect(screen.getByTestId('search')).toHaveTextContent('?tech=fm');
    expect(screen.getByRole('checkbox', { name: 'TV' })).not.toBeChecked();
  });

  it('shows the error card on failure and remounts the map on retry', async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<AntennaMap />);

    await user.click(await screen.findByRole('button', { name: 'fake error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('The map could not be loaded.');
    expect(screen.queryByTestId('map-view')).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Antennas' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByTestId('map-view')).toBeInTheDocument();
    expect(mocks.mounts).toBe(2);
    consoleError.mockRestore();
  });

  it('reports a map render crash to Datadog and shows the error card', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.throwOnRender = true;
    render(<AntennaMap />);

    expect(await screen.findByRole('alert')).toHaveTextContent('The map could not be loaded.');
    expect(addReactError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'chunk failed' }),
      expect.objectContaining({ componentStack: expect.any(String) })
    );
    consoleError.mockRestore();
  });

  it('shows the error card without mounting the map when the token is missing', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', '');
    render(<AntennaMap />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByTestId('map-view')).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Antennas' })).not.toBeInTheDocument();
  });

  it('passes the active points of the checked technologies to the map by default', async () => {
    render(<AntennaMap />, { initialEntries: ['/?tech=dab'] });

    await waitFor(() => expect(mocks.props?.points).toEqual(mapResponse('DAB+', true).data));
    expect(mocks.props?.technologies).toEqual(['dab']);
    expect(mocks.props?.activeOnly).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Active only' })).toBeChecked();
  });

  it('passes the points of every status with ?status=all', async () => {
    render(<AntennaMap />, { initialEntries: ['/?tech=dab&status=all'] });

    await waitFor(() => expect(mocks.props?.points).toEqual(MAP_RESPONSES['DAB+'].data));
    expect(mocks.props?.activeOnly).toBe(false);
    expect(screen.getByRole('checkbox', { name: 'Active only' })).not.toBeChecked();
  });

  it('loads every status when active only is unchecked, and back from cache', async () => {
    const user = userEvent.setup();
    const statuses: (string | null)[] = [];
    server.events.on('request:start', ({ request }) => {
      const url = new URL(request.url);
      if (url.pathname.endsWith('/map')) statuses.push(url.searchParams.get('status'));
    });
    render(
      <>
        <AntennaMap />
        <CurrentSearch />
      </>,
      { initialEntries: ['/?tech=dab'] }
    );
    await waitFor(() => expect(mocks.props?.points).toEqual(mapResponse('DAB+', true).data));

    await user.click(screen.getByRole('checkbox', { name: 'Active only' }));

    expect(screen.getByTestId('search')).toHaveTextContent('?tech=dab&status=all');
    await waitFor(() => expect(mocks.props?.points).toEqual(MAP_RESPONSES['DAB+'].data));

    await user.click(screen.getByRole('checkbox', { name: 'Active only' }));

    expect(screen.getByTestId('search')).toHaveTextContent(/^\?tech=dab$/);
    expect(mocks.props?.points).toEqual(mapResponse('DAB+', true).data);
    expect(statuses).toEqual(['active', null]);
  });

  it('keeps the spinner, labelled for the data, while the antennas load', async () => {
    const user = userEvent.setup();
    let started = false;
    mockMap(async () => {
      started = true;
      await delay('infinite');
      return HttpResponse.json({});
    });
    render(<AntennaMap />);

    await user.click(await screen.findByRole('button', { name: 'fake load' }));
    await waitFor(() => expect(started).toBe(true));

    expect(screen.getByRole('progressbar', { name: 'Loading antennas…' })).toBeInTheDocument();
    expect(screen.getByTestId('map-view').closest('[inert]')).not.toBeNull();
    // The filter stays usable meanwhile.
    expect(screen.getByRole('checkbox', { name: 'TV' })).toBeEnabled();
  });

  it('shows the data error card and refetches on retry without remounting the map', async () => {
    const user = userEvent.setup();
    mockMap(() => HttpResponse.json({ status: 'error' }, { status: 500 }));
    render(<AntennaMap />);
    await user.click(await screen.findByRole('button', { name: 'fake load' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The antenna data could not be loaded.'
    );
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Antennas' })).not.toBeInTheDocument();
    expect(screen.getByTestId('map-view').closest('[inert]')).not.toBeNull();

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    await waitFor(() => expect(mocks.props?.points.features.length).toBeGreaterThan(0));
    expect(screen.getByRole('group', { name: 'Antennas' })).toBeInTheDocument();
    expect(mocks.mounts).toBe(1);
  });

  it('does not fetch antennas when the token is missing', async () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', '');
    const requests: string[] = [];
    server.events.on('request:start', ({ request }) => {
      requests.push(request.url);
    });
    render(<AntennaMap />);

    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(requests).toEqual([]);
  });
});
