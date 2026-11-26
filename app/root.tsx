import React from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';

import { ThemeModeProvider } from '@/ui/ThemeModeProvider';

import '@fontsource/michroma/latin-400.css';
import '@fontsource/saira/latin-300.css';
import '@fontsource/saira/latin-400.css';
import '@fontsource/saira/latin-500.css';
import '@fontsource/saira/latin-600.css';
import '@fontsource/saira/latin-700.css';

export function Layout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <html lang="en">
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
    </ThemeModeProvider>
  );
}
