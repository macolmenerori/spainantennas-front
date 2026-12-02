import React from 'react';
import { MemoryRouter, type MemoryRouterProps } from 'react-router';

import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SWRConfig } from 'swr';

import { ThemeModeProvider } from '@/ui/ThemeModeProvider';

import '@/i18n'; // ensure i18n is initialised before any component renders

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Initial history entries for MemoryRouter. Defaults to ['/']. */
  initialEntries?: MemoryRouterProps['initialEntries'];
}

/**
 * Custom render wrapping the component tree with all app-level providers:
 *  - MemoryRouter (NavLink / useNavigate / useSearchParams etc.)
 *  - ThemeModeProvider (MUI ThemeProvider + theme context)
 *  - SWRConfig with a fresh cache per render, no deduping and no retries
 *
 * i18n is global (side-effect init in @/i18n), so no provider is needed. The language
 * is forced to 'en' in app/test/setup.ts.
 */
function customRender(
  ui: React.ReactElement,
  { initialEntries = ['/'], ...options }: CustomRenderOptions = {}
): RenderResult {
  function Wrapper({ children }: { children: React.ReactNode }): React.JSX.Element {
    return (
      <MemoryRouter initialEntries={initialEntries}>
        <ThemeModeProvider>
          <SWRConfig
            value={{ provider: () => new Map(), dedupingInterval: 0, shouldRetryOnError: false }}
          >
            {children}
          </SWRConfig>
        </ThemeModeProvider>
      </MemoryRouter>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

// Re-export everything from RTL so tests only need to import from this file.
export * from '@testing-library/react';
export { userEvent };

// Override the RTL render with our custom one.
export { customRender as render };
