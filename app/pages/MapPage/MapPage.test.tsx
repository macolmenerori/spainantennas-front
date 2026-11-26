import MapPage from '@/pages/MapPage/MapPage';
import { render, screen } from '@/test/test-utils';

describe('MapPage', () => {
  it('renders the page heading', () => {
    render(<MapPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Antenna map of Spain' })
    ).toBeInTheDocument();
  });
});
