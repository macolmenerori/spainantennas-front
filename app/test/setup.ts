import { cleanup } from '@testing-library/react';
import { mutate } from 'swr';
import { afterAll, afterEach, beforeAll } from 'vitest';

import i18n from '@/i18n';
import { server } from '@/test/mocks/server';

import '@testing-library/jest-dom/vitest';

beforeAll(async () => {
  // Force EN so assertions on translated strings are deterministic.
  await i18n.changeLanguage('en');

  // Start MSW server. Error on any unhandled request to catch missing handlers early.
  server.listen({ onUnhandledFrame: 'error' });
});

// Unmount components after each test to prevent state leaking across tests.
afterEach(async () => {
  cleanup();

  // Drop persisted state (language, theme) so tests stay independent.
  localStorage.clear();

  // Undo any language switch made by a test (e.g. the language selector).
  await i18n.changeLanguage('en');

  // Reset any runtime handler overrides so the next test gets the defaults.
  server.resetHandlers();

  // Purge the SWR global cache so fetch states don't bleed across tests (test-utils
  // gives each render its own cache; this covers hooks rendered without it).
  await mutate(() => true, undefined, { revalidate: false });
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
