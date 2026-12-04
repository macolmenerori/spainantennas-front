import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { LinksFunction } from 'react-router';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';

import { CustomCookieConsent } from '@/components/CustomCookieConsent/CustomCookieConsent';
import i18next from '@/i18n';
import { preconnectLinks } from '@/lib/seo';
import { ThemeModeProvider } from '@/ui/ThemeModeProvider';

import '@macolmenerori/component-library/theme-switch-css';

import 'mapbox-gl/dist/mapbox-gl.css';
import '@fontsource/michroma/latin-400.css';
import '@fontsource/saira/latin-300.css';
import '@fontsource/saira/latin-400.css';
import '@fontsource/saira/latin-500.css';
import '@fontsource/saira/latin-600.css';
import '@fontsource/saira/latin-700.css';

export const links: LinksFunction = () => preconnectLinks(import.meta.env.VITE_API_BASE_URL);

export function Layout({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { i18n } = useTranslation();

  // i18n starts in a fixed language so the prerendered HTML hydrates without a mismatch.
  // After mount, changeLanguage() with no argument runs the detector (localStorage, then
  // navigator) and switches to the user's language. Run it once, on the module instance:
  // the hook's `i18n` changes identity on every language change, and re-running
  // detection then would undo the user's pick.
  useEffect(() => {
    void i18next.changeLanguage();
  }, []);

  return (
    <html lang={i18n.resolvedLanguage ?? 'es'}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="icon" href="/icons/favicon.ico" sizes="any" />
        <link rel="icon" type="image/svg+xml" href="/icons/favicon.svg" />
        <link rel="icon" type="image/png" sizes="96x96" href="/icons/favicon-96x96.png" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="SpainAntennas" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        {/* theme-color is rendered by ThemeModeProvider so it follows the active mode. */}
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App(): React.JSX.Element {
  return (
    <ThemeModeProvider>
      <Outlet />
      <CustomCookieConsent />
    </ThemeModeProvider>
  );
}
