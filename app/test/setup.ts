import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { server } from '@/test/mocks/server';

import '@testing-library/jest-dom/vitest';

beforeAll(() => {
  // TODO: once i18n exists, force EN here (`await i18n.changeLanguage('en')`)
  // so assertions on translated strings are deterministic.

  // Start MSW server. Error on any unhandled request to catch missing handlers early.
  server.listen({ onUnhandledFrame: 'error' });
});

// Unmount components after each test to prevent state leaking across tests.
afterEach(() => {
  cleanup();

  // Reset any runtime handler overrides so the next test gets the defaults.
  server.resetHandlers();

  // TODO: once SWR exists, purge its global cache here
  // (`await mutate(() => true, undefined, { revalidate: false })`).
});

afterAll(() => {
  server.close();
});

// jsdom has no matchMedia implementation. MUI theme resolution and useMediaQuery
// call it internally, so tests crash without this stub.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false
    }) as MediaQueryList
});
