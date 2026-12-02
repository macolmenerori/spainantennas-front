import { MapLoadingOverlay } from '@/components/AntennaMap/MapLoadingOverlay/MapLoadingOverlay';
import { render, screen } from '@/test/test-utils';

describe('MapLoadingOverlay', () => {
  it('renders a spinner with the given label', () => {
    render(<MapLoadingOverlay label="Loading map…" />);

    expect(screen.getByRole('progressbar', { name: 'Loading map…' })).toBeInTheDocument();
  });
});
