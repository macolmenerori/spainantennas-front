# AGENTS.md

Guidance for AI coding agents working in this repository.

SpainAntennas front: React + TypeScript SPA showing radio, TV and DAB antenna sites in Spain on a Mapbox map. It consumes `spainantennas-back` (`../spainantennas-back`, see its AGENTS.md and openapi.yaml). Architecture, tooling and conventions mirror `../eurofuels-front`. When unsure how to structure something, copy eurofuels. `DESIGN.md` is the visual source of truth, except where this file overrides it.

## Stack

Node >=26, pnpm 12 (`packageManager` pinned). Vite, React 19, React Router (framework mode), MUI + Emotion, i18next + react-i18next + i18next-browser-languagedetector, SWR, react-map-gl (`react-map-gl/mapbox`) over mapbox-gl v3, Fontsource, `@macolmenerori/component-library` (ThemeSwitch), Datadog browser RUM, react-cookie-consent. Tests: Vitest + jsdom + Testing Library + MSW. Lint: ESLint flat config + Prettier (same configs as eurofuels).

## Commands

- `pnpm dev`: dev server on port 3000 (`react-router dev`)
- `pnpm build`: generates the sitemap, then `react-router build`. Output in `dist/client`.
- `pnpm lint` / `pnpm prettify`
- `pnpm test` (run once) / `pnpm test:watch`
- Single test: `pnpm vitest run app/components/Navbar/Navbar.test.tsx`, or add `-t "test name"`
- `pnpm verify`: audit, lint, prettify, test, build. Run this before finishing work. CI runs it too.
- `pnpm release`: verify, then bump the version (`scripts/release.ts`)

## Environment

`VITE_*` vars are baked in at build time. List them in `.env.example` and type them in `app/types/vite-env.d.ts`.

- `VITE_API_BASE_URL`: e.g. `http://localhost:8083/api/v1`
- `VITE_MAPBOX_TOKEN`
- Datadog RUM vars (same names as eurofuels)

## Architecture

- `react-router.config.ts`: `ssr: false`, `buildDirectory: 'dist'`, prerender `/`, `/about`, `/404`. Custom `entry.client.tsx` (HydratedRouter; in prod also starts Datadog RUM and registers `/sw.js`) and `entry.server.tsx`.
- `app/routes.ts`: a `layout('components/Layout/Layout.tsx')` wrapping `/` (MapPage), `/about` (AboutPage) and `*` (NotFoundPage). Route modules live in `app/pages/<Name>/<Name>.tsx`. Each one exports `meta` via `buildMeta` from `app/lib/seo.ts` and renders a visually hidden h1.
- `app/root.tsx`: html shell and providers (ThemeModeProvider, cookie consent). Side-effect imports for fontsource, i18n, `mapbox-gl/dist/mapbox-gl.css` and the component-library CSS.
- Layout: `100dvh` flex column, `overflow: hidden`. Navbar is fixed at 64px; `main` is `flex: 1`. The About page scrolls inside `main`.
- iOS standalone PWA: `apple-mobile-web-app-status-bar-style` is `black-translucent` and the viewport has `viewport-fit=cover`, so content draws under the status bar. The Navbar must add `padding-top: env(safe-area-inset-top)` (height 64px + inset), and floating cards must respect the left, right and bottom safe-area insets.
- Folders: `components/` (PascalCase folder per component, `Name/Name.tsx` + `Name/Name.test.tsx`, sub-components nested), `hooks/`, `lib/` (fetcher, API types, formatters, seo), `ui/` (theme), `i18n/`, `types/`, `test/`. No barrel `index.ts` files. Import via the `@/*` alias for `app/*`, never deep relative paths.
- Components are function declarations with an explicit `React.JSX.Element` return type. Route modules use default exports; other components and hooks use named exports.

## Theming (overrides DESIGN.md §3.4 mechanics, not its values)

- Eurofuels pattern: `app/ui/theme.ts` exports `createAppTheme(mode)` with DESIGN.md tokens in the palette and a custom `theme.sa` namespace (augment the MUI types in the same file). `app/ui/ThemeModeProvider.tsx` provides context `{mode, setMode, toggleMode}`, exposed via `useThemeMode()`.
- Default mode is **dark** (overrides DESIGN.md's prefers-color-scheme rule). The provider reads and writes localStorage `spainantennas:theme` after mount (SSR-safe initial state `'dark'`).
- The provider renders `<meta name="theme-color">` from `theme.palette.background.paper` (React 19 hoists it into `<head>`), so the browser chrome follows the active mode. Do not add a static theme-color in `root.tsx`.
- Components never use hex values. Read colors from the theme. Mapbox paint colors also come from the theme.
- Fonts come from **Fontsource** (overrides DESIGN.md §2.1 Google Fonts): `@fontsource/michroma` (400 only, never bold) and `@fontsource/saira` 300–700. Declare the modules in `app/types/fontsource.d.ts`.
- Theme switch: `ThemeSwitch` from `@macolmenerori/component-library/theme-switch`, styled as close to DESIGN.md §6.4 as possible.

## i18n

- `app/i18n/index.ts`: languages `en` and `es`, single namespace `translation`, `fallbackLng: 'en'` (overrides DESIGN.md's ES default). Detection order: localStorage `spainantennas:lang`, then navigator. `useSuspense: false`.
- Initial language is a fixed `lng: 'es'`, so prerendered HTML and hydration match. Detection runs once after mount: the root `Layout` effect calls `changeLanguage()` with no argument. Detector caching is off (`caches: []`). Only explicit choices are persisted, via `setLanguage(lng)` from `@/i18n`; the language selector must use it.
- `locales/en.json` is the canonical key set: add keys there first. Keys are typed via `i18next.d.ts`. Keys from DESIGN.md §8 (`nav.*`, `filter.*`, `theme.toggle`, `language`). No hard-coded user-visible strings. Keep `<html lang>` in sync.
- Language selector: segmented ES|EN control per DESIGN.md §6.5.

## Data (backend facts)

- All reads are public. Map markers come from `GET /map` (below); there is no bbox or tile endpoint. `perPage` is capped at 100. The rate limit is 1000 requests per 15 min per IP. Unknown or empty query params return 400. Send `+` as `%2B`.
- Antenna "type" is derived from the transmitter `technology`: **Radio** = `FM,AM-MW,AM-LW`, **TV** = `TDT`, **DAB** = `DAB+`. A placement can hold several types.
- `GET /map`: every placement with coordinates as GeoJSON, not paginated, sorted by id. Optional filters `status`, `type`, `technology` (comma lists, same rules as `/placement`). Response `{ status: "success", total, data: { type: "FeatureCollection", features } }`; each feature is a Point `[lon, lat]` with `properties: { id, technologies }`, where `technologies` lists all of the placement's distinct technologies (even when filtered) in the order `AM-LW, AM-MW, FM, TDT, DAB+`. Sent with `Cache-Control: public, max-age=300` and an ETag, so reloads within 5 min cost no request. All types together are ~7k features, ~80 KB gzip.
- `location.lat` and `location.lon` are nullable as a pair; `GET /map` already leaves out placements without coordinates. `frequencykHz` is always in kHz: format FM in MHz, AM in kHz, TV as channel number (`(f - 474000) / 8000 + 21`).
- `app/lib/fetcher.ts`: a typed `fetcher<T>` that throws on non-OK responses. API types live in `app/lib/types.ts`, mirroring the backend `spainantennasTypes.ts`.

## Map page

- Map: react-map-gl `<Map>`, rendered client-only (lazy or after mount) so prerender never evaluates mapbox-gl. Style `mapbox://styles/mapbox/{light|dark}-v11` follows the theme mode. Initial view covers the peninsula and the Balearics (center ~`[-3.7, 40.2]`, zoom ~5), with panning unrestricted.
- Loading: one SWR hook per type (`useMapPoints(type)`) that fetches only while the type is checked. It calls `GET /map?technology=<list>` (Radio `FM,AM-MW,AM-LW`, TV `TDT`, DAB `DAB%2B`) and returns its `data` FeatureCollection. One request per type, never `/placement` pages. Cache it with no focus or reconnect revalidation.
- One clustered source for all types: a `useMemo` merges the features of the checked types, deduped by `properties.id`, into one `<Source type="geojson" cluster>`. Unchecking a type drops its features from the merge; it never refetches (SWR cache). Tune `clusterRadius`/`clusterMaxZoom` visually.
- Layers (DESIGN.md §6.8): a cluster `circle` layer (neutral `--color-surface` circle) plus a `symbol` layer with `point_count_abbreviated` (`--color-text`, Saira 600); clicking a cluster eases to `getClusterExpansionZoom`. An unclustered `circle` layer (radius 5, stroke 2, ring color from the theme), filled by type: the first checked type (order Radio, TV, DAB) found in `properties.technologies`.
- Filter state lives in the URL: `?types=radio,tv,dab`, read and written via `useSearchParams`. A missing param means all three are checked. FilterCard follows DESIGN.md §6.6–6.7.
- Popup: clicking a marker opens a DESIGN.md §6.11 card. Placements often share exact coordinates (807 placements on 350 spots, up to 10 per spot) and clustering never separates them, so take every unclustered feature under the click (`queryRenderedFeatures` at the point), dedupe their ids (max 100) and lazily SWR-fetch them in one `GET /placement?id=a,b,c`. For each placement show site operator, status, postcode, then the transmitters of the currently checked types (type dot, station name, broadcaster, formatted frequency, power in kW). The list scrolls when long. Close with ×, Esc or a map click.

## Testing

- Tests sit next to their source as `*.test.ts(x)`. `vitest.config.ts` is separate from the vite config: globals, jsdom, `css: false`, setup file `app/test/setup.ts`.
- Setup: jest-dom, i18n forced to `en`, MSW `server.listen({ onUnhandledFrame: 'error' })`. After each test: cleanup, reset handlers, clear the SWR cache. Stub `matchMedia`.
- Render via `@/test/test-utils`: MemoryRouter > ThemeModeProvider > SWRConfig with a fresh `Map` provider, `dedupingInterval: 0`, no retry. API mocks live in `app/test/mocks/handlers.ts`.
- Always `vi.mock` mapbox-gl / react-map-gl entirely, since jsdom has no WebGL. Page tests mock the map component.

## Delivery

- Dockerfile (node build, then `nginx:stable-alpine` serving `dist/client`) + `nginx.conf` (SPA fallback, `/404.html`, immutable `/assets/`). `.github/workflows/CI.yml` runs `pnpm verify`. `deploy.yml` does an S3 sync + CloudFront invalidation. Dependabot is grouped as in eurofuels.
- `public/`: `sw.js` (passthrough), `site.webmanifest`, `icons/` (favicons, apple-touch-icon, `web-app-manifest-*` for `purpose: any`, padded `maskable-*` for `purpose: maskable`, source `spainantennas-icon.svg`), `robots.txt`, a generated `sitemap.xml`.
