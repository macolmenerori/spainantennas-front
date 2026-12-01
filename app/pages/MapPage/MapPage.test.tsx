import MapPage from '@/pages/MapPage/MapPage';
import { render, screen } from '@/test/test-utils';

// The map needs WebGL; page tests only check the page frame.
vi.mock('@/components/AntennaMap/AntennaMap', () => ({
  AntennaMap: () => <div data-testid="antenna-map" />
}));

describe('MapPage', () => {
  it('renders the page heading', () => {
    render(<MapPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Antenna map of Spain' })
    ).toBeInTheDocument();
  });

  it('renders the map', () => {
    render(<MapPage />);

    expect(screen.getByTestId('antenna-map')).toBeInTheDocument();
  });
});
