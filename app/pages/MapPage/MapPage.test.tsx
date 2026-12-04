import type { MetaArgs } from 'react-router';

import { SITE_URL } from '@/lib/site';
import MapPage, { meta } from '@/pages/MapPage/MapPage';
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

  it('sets translated, indexable meta with a canonical on /', () => {
    const tags = meta({} as MetaArgs);

    expect(tags).toContainEqual({ title: 'Radio and TV antenna map of Spain – SpainAntennas' });
    expect(tags).toContainEqual({
      name: 'description',
      content:
        'Interactive map of TV, DAB+, FM and AM transmitter sites in Spain: locations, frequencies, stations and operators.'
    });
    expect(tags).toContainEqual({ tagName: 'link', rel: 'canonical', href: `${SITE_URL}/` });
    expect(tags).not.toContainEqual({ name: 'robots', content: 'noindex' });
  });

  it('adds the WebSite structured data', () => {
    const tags = meta({} as MetaArgs);

    expect(tags).toContainEqual({
      'script:ld+json': expect.objectContaining({ '@type': 'WebSite', url: SITE_URL })
    });
  });
});
