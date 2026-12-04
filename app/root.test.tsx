import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import i18n, { setLanguage } from '@/i18n';
import { Layout, links } from '@/root';
import { waitFor } from '@/test/test-utils';

// The framework-mode components need a router context that unit tests don't have.
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  Links: () => null,
  Meta: () => null,
  Scripts: () => null,
  ScrollRestoration: () => null
}));

describe('root Layout', () => {
  let root: Root | undefined;

  // Render the whole document, as React Router does: Layout owns <html>.
  async function renderLayout(): Promise<void> {
    root = createRoot(document);
    await act(async () => {
      root?.render(
        <Layout>
          <p>content</p>
        </Layout>
      );
    });
  }

  afterEach(async () => {
    await act(async () => {
      root?.unmount();
    });
    await i18n.changeLanguage('en');
  });

  it('detects the stored language after mount and sets <html lang>', async () => {
    localStorage.setItem('spainantennas:lang', 'es');

    await renderLayout();

    await waitFor(() => expect(document.documentElement).toHaveAttribute('lang', 'es'));
  });

  it('updates <html lang> when the language changes', async () => {
    await renderLayout();
    // jsdom's navigator language is en-US, so detection settles on English.
    await waitFor(() => expect(i18n.language).toBe('en-US'));
    expect(document.documentElement).toHaveAttribute('lang', 'en');

    await act(async () => {
      await setLanguage('es');
    });

    expect(document.documentElement).toHaveAttribute('lang', 'es');
  });
});

describe('root links', () => {
  it('preconnects to the API origin and to Mapbox', () => {
    expect(links()).toEqual([
      {
        rel: 'preconnect',
        href: new URL(import.meta.env.VITE_API_BASE_URL).origin,
        crossOrigin: 'anonymous'
      },
      { rel: 'preconnect', href: 'https://api.mapbox.com', crossOrigin: 'anonymous' }
    ]);
  });
});
