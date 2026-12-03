import { reactRouter } from '@react-router/dev/vite';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8')) as {
  version: string;
};

export default defineConfig({
  plugins: [reactRouter()],

  define: {
    __APP_VERSION__: JSON.stringify(pkg.version)
  },

  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js', '.json'],
    tsconfigPaths: true
  },

  // Build configuration (prod)
  build: {
    sourcemap: false,
    assetsInlineLimit: 4096,
    cssCodeSplit: true,
    minify: true,
    target: 'es2020'
  },

  // Server configuration (dev)
  server: {
    port: 3000,
    open: false,
    host: true
  },

  // Preview server (production preview)
  preview: {
    port: 3000,
    open: false,
    host: true
  },

  // Pre-bundle in dev: react-cookie-consent ships a UMD `main` next to its ESM `module`.
  optimizeDeps: {
    include: ['react-cookie-consent']
  },

  // Bundle these in the server build so the prerender runs them through Vite instead of Node:
  // the component library imports its own CSS from JS, and Node would load
  // react-cookie-consent's UMD `main`, which has no named `CookieConsent` export.
  ssr: {
    noExternal: ['@macolmenerori/component-library', 'react-cookie-consent']
  }
});
