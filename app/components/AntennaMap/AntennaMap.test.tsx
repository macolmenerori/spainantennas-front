import React from 'react';
import { useLocation } from 'react-router';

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

function CurrentSearch(): React.JSX.Element {
  return <output data-testid="search">{useLocation().search}</output>;
}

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

  it('makes the map inert until it has loaded', async () => {
    const user = userEvent.setup();
    render(<AntennaMap />);

    const mapView = await screen.findByTestId('map-view');
    expect(mapView.closest('[inert]')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'fake load' }));

    expect(mapView.closest('[inert]')).toBeNull();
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

  it('shows the error card without mounting the map when the token is missing', () => {
    vi.stubEnv('VITE_MAPBOX_TOKEN', '');
    render(<AntennaMap />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByTestId('map-view')).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Antennas' })).not.toBeInTheDocument();
  });
});
