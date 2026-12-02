import type { Technology } from '@/lib/technologies';
import type { Placement } from '@/lib/types';
import { PLACEMENTS } from '@/test/mocks/handlers';
import { render, screen } from '@/test/test-utils';

import { PlacementSection } from './PlacementSection';

function mockPlacement(id: string): Placement {
  const placement = PLACEMENTS.results.find((item) => item._id === id);
  if (!placement) throw new Error(`No mock placement ${id}`);
  return placement;
}

// Cellnex TDT site, with an FM transmitter added in the mock.
const TDT_FM = mockPlacement('6b001e165806f432de60ffd2');
// Active FM site with an unknown operator and a URL in its source.
const FM = mockPlacement('6b001c07d9ad5217ff19d0d3');

function renderSection(placement: Placement, technologies: Technology[] = ['tv', 'fm']): void {
  render(<PlacementSection placement={placement} technologies={technologies} titleId="title" />);
}

describe('PlacementSection', () => {
  it('titles the section with the site operator', () => {
    renderSection(TDT_FM);

    expect(screen.getByRole('heading', { level: 2, name: 'Cellnex' })).toHaveAttribute(
      'id',
      'title'
    );
    expect(screen.getByRole('region', { name: 'Cellnex' })).toBeInTheDocument();
  });

  it('falls back to "Unknown operator"', () => {
    renderSection(FM);

    expect(screen.getByRole('heading', { level: 2, name: 'Unknown operator' })).toBeInTheDocument();
  });

  it('shows the status badge', () => {
    renderSection(FM);

    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('shows coordinates and altitude', () => {
    renderSection(TDT_FM);

    expect(screen.getByText('Location')).toBeInTheDocument();
    expect(screen.getByText('43.20583, -6.62090 · 894 m')).toBeInTheDocument();
  });

  it('leaves the altitude out when it is unknown', () => {
    renderSection({ ...FM, location: { ...FM.location, altM: null } });

    expect(screen.getByText('43.18428, -2.47327')).toBeInTheDocument();
  });

  it('lists only the transmitters of the checked technologies', () => {
    renderSection(TDT_FM, ['tv']);

    // Header plus the four TDT transmitters; the FM one is left out.
    expect(screen.getAllByRole('row')).toHaveLength(5);
    expect(screen.queryByText('88.3 MHz')).not.toBeInTheDocument();
  });

  it('shows the source', () => {
    renderSection(FM);

    expect(screen.getByRole('heading', { name: 'Source' })).toBeInTheDocument();
    expect(screen.getAllByRole('link')[0]).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/digital\.gob\.es\//)
    );
  });
});
