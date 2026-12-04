import type { MetaArgs } from 'react-router';

import NotFoundPage, { meta } from '@/pages/NotFoundPage/NotFoundPage';
import { render, screen } from '@/test/test-utils';

describe('NotFoundPage', () => {
  it('renders the visible title as the only h1', () => {
    render(<NotFoundPage />, { initialEntries: ['/does-not-exist'] });

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Page not found');
  });

  it('renders the explanation', () => {
    render(<NotFoundPage />, { initialEntries: ['/does-not-exist'] });

    expect(
      screen.getByText('Seems like the page you requested does not exist')
    ).toBeInTheDocument();
  });

  it('links back to the map', () => {
    render(<NotFoundPage />, { initialEntries: ['/does-not-exist'] });

    expect(screen.getByRole('link', { name: 'Return to map' })).toHaveAttribute('href', '/');
  });

  it('sets the title and keeps the page out of search indexes', () => {
    const tags = meta({} as MetaArgs);

    expect(tags).toContainEqual({ title: 'Page not found – SpainAntennas' });
    expect(tags).toContainEqual({
      name: 'description',
      content: 'The page you requested does not exist.'
    });
    expect(tags).toContainEqual({ name: 'robots', content: 'noindex' });
  });

  it('emits no canonical or social tags', () => {
    const tags = meta({} as MetaArgs) ?? [];

    expect(tags.some((tag) => 'tagName' in tag && tag.tagName === 'link')).toBe(false);
    expect(tags.some((tag) => 'property' in tag)).toBe(false);
  });
});
