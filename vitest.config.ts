import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8')) as {
  version: string;
};

// Parse .env manually so import.meta.env.VITE_* variables are available in tests.
// Vitest exposes these via define rather than relying on runtime env-file injection.
function parseEnvFile(path: string): Record<string, string> {
  try {
    return Object.fromEntries(
      readFileSync(path, 'utf-8')
        .split('\n')
        .filter((line) => line.trim() && !line.startsWith('#'))
        .map((line) => {
          const [key, ...rest] = line.split('=');
          return [key.trim(), rest.join('=').trim()] as [string, string];
        })
    );
  } catch {
    return {};
  }
}
const dotenv = parseEnvFile('.env');

export default defineConfig({
  plugins: [react()],

  resolve: {
    tsconfigPaths: true // wires @/* alias from tsconfig.json paths (native Vite 8)
  },

  define: {
    // Mirror the production Vite global so components that read it don't throw.
    __APP_VERSION__: JSON.stringify(pkg.version),
    // Expose VITE_* env vars so import.meta.env.VITE_* resolves in test files.
    // Fall back to deterministic placeholders when .env is absent or empty (e.g. CI).
    // The values are arbitrary: MSW handlers build URLs from the same constant.
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify(
      dotenv.VITE_API_BASE_URL || 'http://localhost/test/api/v1'
    ),
    'import.meta.env.VITE_MAPBOX_TOKEN': JSON.stringify(
      dotenv.VITE_MAPBOX_TOKEN || 'test-mapbox-token'
    )
  },

  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./app/test/setup.ts'],
    css: false, // skip CSS processing; CSS imports are side-effects only

    // @macolmenerori/component-library ships ESM that imports its own CSS; inline it so
    // Vitest transforms it. Mirrors ssr.noExternal in vite.config.ts.
    server: {
      deps: {
        inline: ['@macolmenerori/component-library']
      }
    }
  }
});
