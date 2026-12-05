# AGENTS.md

Guidance for AI coding agents working in this repository.

SpainAntennas front: React + TypeScript SPA showing radio, TV and DAB antenna sites in Spain on a Mapbox map. It consumes `spainantennas-back` (`../spainantennas-back`, see its AGENTS.md and openapi.yaml). Architecture, tooling and conventions mirror `../eurofuels-front`. When unsure how to structure something, copy eurofuels. `DESIGN.md` is the visual source of truth, except where this file overrides it.

## Stack

Node >=26, pnpm 12 (`packageManager` pinned). Vite, React 19, React Router (framework mode), MUI + Emotion, i18next + react-i18next + i18next-browser-languagedetector, SWR, react-map-gl (`react-map-gl/mapbox`) over mapbox-gl v3, Fontsource, `@macolmenerori/component-library` (ThemeSwitch), Datadog browser RUM (`@datadog/browser-rum` + `@datadog/browser-rum-react`), react-cookie-consent. Tests: Vitest + jsdom + Testing Library + MSW. Lint: ESLint flat config + Prettier (same configs as eurofuels).

## Commands

- `pnpm dev`: dev server on port 3000 (`react-router dev`)
- `pnpm build`: generates the sitemap (`pnpm generate:sitemap`), then `react-router build`. Output in `dist/client`.
- `pnpm generate:sitemap`: `node scripts/generate-sitemap.ts` (Node's native type stripping, no tsx). Writes `public/sitemap.xml`, which is committed.
- `pnpm lint` / `pnpm prettify`
- `pnpm test` (run once) / `pnpm test:watch`
- Single test: `pnpm vitest run app/components/Navbar/Navbar.test.tsx`, or add `-t "test name"`
- `pnpm verify`: audit, lint, prettify, test, build. Run this before finishing work. CI runs it too.
- `pnpm release`: verify, then bump the version (`scripts/release.ts`)

## Environment

`VITE_*` vars are baked in at build time. List them in `.env.example` and type them in `app/types/vite-env.d.ts`.

- `VITE_API_BASE_URL`: the API host only, e.g. `http://localhost:8083`. The code adds the version prefix (`API_V1` in `app/lib/fetcher.ts`), so a future v2 can sit next to v1 and endpoints can move one at a time. Never put `/api/v1` in the env value.
- `VITE_MAPBOX_TOKEN`
- Datadog RUM has no env vars: its application id, client token and remote configuration id are public, so they are hardcoded in `app/lib/datadog.ts` (as in eurofuels). `initDatadogRum()` runs from `entry.client.tsx` only when `import.meta.env.PROD`, with `env: 'prod'`, `reactPlugin({ router: false })` (Datadog's router wrappers do not cover framework mode; automatic view tracking gives one view per path) and no `allowedTracingUrls` (the backend has no APM).

## Architecture

- `react-router.config.ts`: `ssr: false`, `buildDirectory: 'dist'`, prerender `/`, `/about`, `/404`. Custom `entry.client.tsx` (HydratedRouter; in prod also starts Datadog RUM and registers `/sw.js`) and `entry.server.tsx`.
- `app/routes.ts`: a `layout('components/Layout/Layout.tsx')` wrapping `/` (MapPage), `/about` (AboutPage) and `*` (NotFoundPage). Route modules live in `app/pages/<Name>/<Name>.tsx`. Each one exports `meta` (see SEO) and renders a visually hidden h1, except the About and NotFound pages, whose visible titles are their h1.
- `app/root.tsx`: html shell and providers (ThemeModeProvider, cookie consent). Side-effect imports for fontsource, i18n, `mapbox-gl/dist/mapbox-gl.css` and the component-library CSS.
- Cookie consent: `CustomCookieConsent` (react-cookie-consent, as in eurofuels) renders after `<Outlet />` in `root.tsx`. It is a fixed full-width bottom bar at `theme.sa.z.popover`, with `background.paper` and `shadowFloat`, no border, and safe-area padding. The message is on the left, Decline (outlined) and Accept (contained) on the right; below `md` the buttons drop to their own row. Both buttons only hide the banner and store `true`/`false` in cookie `spainantennasCookieConsent` (150 days). Nothing else, Datadog RUM included, reads that cookie. It shows only after mount, so it is never prerendered.
- Layout: `100dvh` flex column, `overflow: hidden`. Navbar is fixed at 64px; `main` is `flex: 1`. The About page scrolls inside `main`.
- iOS standalone PWA: `apple-mobile-web-app-status-bar-style` is `black-translucent` and the viewport has `viewport-fit=cover`, so content draws under the status bar. The Navbar must add `padding-top: env(safe-area-inset-top)` (height 64px + inset), and floating cards must respect the left, right and bottom safe-area insets.
- Folders: `components/` (PascalCase folder per component, `Name/Name.tsx` + `Name/Name.test.tsx`, sub-components nested), `hooks/`, `lib/` (fetcher, API types, technology mapping, formatters, seo), `ui/` (theme), `i18n/`, `types/`, `test/`. No barrel `index.ts` files. Import via the `@/*` alias for `app/*`, never deep relative paths.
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
- `locales/en.json` is the canonical key set: add keys there first. Keys are typed via `i18next.d.ts`. Keys from DESIGN.md §8 (`nav.*`, `filter.*`, `theme.toggle`, `language`). Technology labels (`TV`, `DAB+`, `AM-MW`, `FM`) are the same in both languages but still go through i18n. No hard-coded user-visible strings. Keep `<html lang>` in sync.
- Language selector: segmented ES|EN control per DESIGN.md §6.5.

## SEO

- One URL serves both languages, and **Spanish is the indexed language**: the prerendered HTML is Spanish (`lng: 'es'`), so crawlers and link-preview scrapers see Spanish. There is no hreflang, because it needs a separate URL per language.
- `app/lib/site.ts`: `SITE_URL` (`https://spainantennas.miguelcolmenero.net`, no trailing slash). It has no imports, because `scripts/generate-sitemap.ts` imports it under plain Node (hence `allowImportingTsExtensions` + `noEmit` in tsconfig).
- `app/lib/seo.ts`:
  - `buildMeta({ path, title, description, imageAlt })`: title, description, canonical (`SITE_URL + path`), Open Graph (`og:locale es_ES`, alternate `en_GB`, `og:image` = `/og-image.png` at 1200×630) and Twitter `summary_large_image`.
  - `websiteJsonLd(description)`: schema.org `WebSite`, on `/` only.
  - `preconnectLinks(apiBaseUrl)`: preconnects to the API origin and `https://api.mapbox.com`, exported as `links` from `root.tsx`. An empty or invalid API URL skips its hint.
  - Strings come in already translated, so `seo.ts` has no i18n.
- Page `meta` functions read `seo.*` keys with `i18next.t` from `@/i18n`. They resolve to Spanish at prerender and to the active language on the client. `<Meta />` re-renders with the root `Layout` on a language change, so `document.title` follows it.
- Map and About use `buildMeta`. NotFound sets only title, description and `robots: noindex`, with no canonical or social tags.
- The map page has a `<noscript>` notice (`seo.noscript`, linking `/about`). Do not add hidden text for crawlers.
- `public/robots.txt` allows everything and points to the sitemap. The sitemap lists only indexable paths (`/`, `/about`): query variants share their path's canonical.
- `site.webmanifest` is in Spanish (`lang: "es"`).
- The server must return status 404 for unknown paths and serve `/about` with no redirect to `/about/`, matching the canonical.

## Data (backend facts)

- All reads are public. Map markers come from `GET /map` (below); there is no bbox or tile endpoint. `perPage` is capped at 100. The rate limit is per IP and configured per deployment via env (the local docker uses 1000 requests per hour). Unknown or empty query params return 400. Send `+` as `%2B`.
- The UI filters by transmitter `technology`, one checkbox each, in this order: **TV** (`TDT`), **DAB+**, **AM-MW**, **FM**. URL slugs are `tv`, `dab`, `am-mw`, `fm`. The mapping (slug, API value, label key, color) lives in `app/lib/technologies.ts`. `AM-LW` exists in the API but has no data, so it is not offered. A placement can hold several technologies. Colors: TV uses `theme.sa.antenna.tv`, DAB+ uses `dab`, and AM-MW and FM share `radio`.
- The UI also filters by placement `status` with one "Active only" checkbox, checked by default, which sends `status=active`. Unchecked, `/map` is called without `status`, so every status (active, inactive, unknown) loads. Most placements are not active (TV: ~400 active vs ~3k unknown), so the default first load is far smaller. `/map` features carry no status, so the client cannot filter a full response.
- `GET /map`: every placement with coordinates as GeoJSON, not paginated, sorted by id. Optional filters `status`, `type`, `technology` (comma lists, same rules as `/placement`). Response `{ status: "success", total, data: { type: "FeatureCollection", features } }`; each feature is a Point `[lon, lat]` with `properties: { id, technologies }`, where `technologies` lists all of the placement's distinct technologies (even when filtered) in the order `AM-LW, AM-MW, FM, TDT, DAB+`. Sent with `Cache-Control: public, max-age=300` and an ETag, so reloads within 5 min cost no request. All types together are ~7k features, ~80 KB gzip.
- `location.lat` and `location.lon` are nullable as a pair; `GET /map` already leaves out placements without coordinates. `frequencykHz` is always in kHz: format FM in MHz, AM in kHz, TV as channel number (`(f - 474000) / 8000 + 21`).
- `app/lib/fetcher.ts`: `API_V1` (`${VITE_API_BASE_URL}/api/v1`) and a typed `fetcher<T>` that throws on non-OK responses. API types live in `app/lib/types.ts`, mirroring the backend `spainantennasTypes.ts`.

## Map page

- Map: react-map-gl `<Map>`, rendered client-only (lazy or after mount) so prerender never evaluates mapbox-gl. Style `mapbox://styles/mapbox/{light|dark}-v11` follows the theme mode. Initial view covers the peninsula and the Balearics (center ~`[-3.7, 40.2]`, zoom ~5), with panning unrestricted.
- Loading: one SWR hook per technology (`useMapPoints(technology, activeOnly, enabled)` in `app/hooks/`) that fetches only while the technology is checked. It calls `GET /map?technology=<API value>` (`TDT`, `DAB%2B`, `AM-MW` or `FM`), plus `&status=active` while "Active only" is checked, and returns its `data` FeatureCollection. One request per technology, never `/placement` pages.
  - The cache is session-immutable: `revalidateIfStale`, `revalidateOnFocus` and `revalidateOnReconnect` are all off. Each technology and status variant (active only, all) is fetched once per page load. Unchecking "Active only" refetches the checked technologies without `status`; checking it again uses the cache. Meanwhile the map is empty under the loading overlay.
  - `shouldRetryOnError: false`: no automatic retries (they would make the error card flicker and hammer a 429). The error card's Retry is the only refetch.
  - SWR options are passed per hook (as in eurofuels); there is no global `SWRConfig` in the app.
- `useAntennaPoints(technologies, activeOnly)` composes the four hooks and is called by `AntennaMap`, which passes the result to `MapView`. Fetching therefore starts while the lazy map chunk is still downloading. Nothing is fetched when the Mapbox token is missing.
- One clustered source for all technologies: a `useMemo` merges the features of the checked technologies, deduped by `properties.id`, into one `<Source type="geojson" cluster>`. Unchecking a technology drops its features from the merge; it never refetches (SWR cache). `clusterRadius`/`clusterMaxZoom` are tuned visually (constants in `MapView`).
- Layers (DESIGN.md §6.8): specs are built from the theme in `app/lib/mapLayers.ts`.
  - Shadow `circle` layer under clusters and points: DESIGN.md's `0 1px 4px` marker shadow as a blurred circle 1px lower, color `theme.sa.colors.markerShadow`. Without it, white clusters vanish on the light map.
  - Cluster `circle` layer: `--color-surface` fill, 2px `markerRing` stroke, radius steps by `point_count`: 14px (<10), 18px (<100), 22px (100+). Clicking a cluster eases to `getClusterExpansionZoom`; the cursor is a pointer over clusters.
  - Cluster count `symbol` layer: `point_count_abbreviated`, 12px, `--color-text`. Font `["DIN Pro Bold", "Arial Unicode MS Bold"]`: symbol layers can only use fonts on the style's glyph server, so DESIGN.md's Saira 600 is not possible.
  - Unclustered `circle` layer (radius 5, stroke 2, ring color from the theme), filled with the color of the first checked technology (order TV, DAB+, AM-MW, FM) found in `properties.technologies`.
- Filter state lives in the URL as `?tech=tv,dab,am-mw,fm`, read and written via `useTechnologyFilter()` (`app/hooks/`).
  - A missing param means all four are checked, and checking all four removes the param.
  - `?tech=` (empty) means none is checked. This is allowed and shows an empty map.
  - Unknown values are ignored.
  - Writes use display order and literal commas, and replace the history entry.
- "Active only" lives in the URL as `?status=all`, read and written via `useActiveOnlyFilter()` (`app/hooks/`).
  - A missing param (or any value other than `all`) means checked. Unchecking writes `?status=all`; checking removes it.
  - Writes replace the history entry.
  - Both hooks edit the query with `replaceSearchParam` (`app/lib/searchParams.ts`), which keeps the other params raw (`URLSearchParams` would encode the `tech` commas) and in place.
- Data selector: `DataSelector` (DESIGN.md §6.6–6.7, §6.12) is controlled by those hooks. Its rows are `FilterOption`s: the four technologies, a hairline divider, then "Active only" (no color dot).
  - It renders client-only, because the prerendered HTML cannot know the query.
  - From `md` up it is the always-open card.
  - Below `md` it collapses into a frosted 44px toggle (`SlidersHorizontal`, `X` when open), and the card opens 8px below it. Visibility is CSS-only.
  - It closes on X, Esc (focus returns to the toggle) or a click outside, never on a checkbox toggle.
  - It is hidden while the map shows an error card.
- Loading overlay: `MapLoadingOverlay` (DESIGN.md §6.13) shows instantly while the map initializes (`map.loading`) or while any checked technology is loading (`map.loadingData`).
  - It applies a 2px backdrop blur, shows a centered spinner and catches pointer events. The map wrapper is `inert` meanwhile.
  - The data selector stays above it and usable.
- Error card: `MapErrorCard` takes a `message`.
  - Map failure (`map.error`): the map is unmounted and Retry remounts it (and refetches failed data). Render crashes caught by `MapErrorBoundary` are also reported to Datadog with `addReactError`.
  - Data failure of any checked technology (`map.dataError`): the map stays mounted and `inert` under the card, and Retry refetches only the failed technologies.
- Details: clicking or tapping an unclustered marker opens `PlacementDetails` (DESIGN.md §6.11), a child of `<Map>` in `MapView`.
  - Hit test: `queryRenderedFeatures` on the point layer in a ±12px box around the click (markers are far below a 44px target). Take the spot nearest the click and every placement on exactly that spot. Placements often share exact coordinates (807 placements on 350 spots, up to 10 per spot) and clustering never separates them. Dedupe the ids (max 100). Exact coordinates come from the `/map` features, by id.
  - Data: `usePlacements(ids)` fetches `GET /placement?id=a,b,c&perPage=100` (sorted ids, so one cache entry per set; `perPage` because the deployment default may be lower). Same SWR options as `useMapPoints`. The card opens at once with a spinner; a failure shows an inline message and Retry.
  - From `md` up it is a react-map-gl `<Popup>` anchored to the spot (420px wide, scrolls). `popupPlacement` picks the anchor and max height once per spot from the room around it; Mapbox's auto-anchor would size by the loading state. The popup is keyed by spot, because react-map-gl does not apply a new anchor to an open popup. Below `md` it is a bottom sheet (full width, max 60dvh, scrolls, no drag). Chosen with `useMediaQuery`, which is safe here because the map is client-only. The map never moves when it opens.
  - The selected placements get an accent ring (`selectedLayer` in `mapLayers.ts`), cleared on close.
  - Content: one section per placement, stacked, ordered active, unknown, inactive. Each has the site operator as title ("Unknown operator" when it is `unknown`), a status badge (`theme.sa.status`), coordinates (5 decimals, always a dot) and altitude, a table of the transmitters of the checked technologies, and the source.
  - Table: technology (dot + label), frequency (`app/lib/format.ts`; null shows `—`), station, broadcaster. Rows sorted by technology (display order), frequency, station. Values starting with `unknown` show a muted, translated "Unknown".
  - Source: clamped to 3 lines with Show more/less; `http(s)` URLs become links in a new tab. Postcode, power and transmitter sources are not shown.
  - It is a non-modal `role="dialog"` that takes focus on open. It closes on ×, Esc (both return focus to the map canvas), a map click away from markers, a cluster click, or any filter change (technologies or "Active only"). No URL state.

## Testing

- Tests sit next to their source as `*.test.ts(x)`. `vitest.config.ts` is separate from the vite config: globals, jsdom, `css: false`, setup file `app/test/setup.ts`.
- Setup: jest-dom, i18n forced to `en`, MSW `server.listen({ onUnhandledFrame: 'error' })`. After each test: cleanup, reset handlers, clear the SWR cache. Stub `matchMedia`.
- Render via `@/test/test-utils`: MemoryRouter > ThemeModeProvider > SWRConfig with a fresh `Map` provider, `dedupingInterval: 0`, no retry. API mocks live in `app/test/mocks/handlers.ts`. The `/map` mocks are trimmed real responses, one per technology, in `app/test/mocks/mockData/` (exported as `MAP_RESPONSES`). `MAP_ACTIVE_IDS` lists the mock ids whose real status is active; the handler serves `status=active` by filtering on it (`mapResponse(technology, activeOnly)` builds the same response for assertions) and rejects any other status. One TDT placement is also marked FM to cover the dedupe, since the real data has no multi-technology placement.
- Always `vi.mock` mapbox-gl / react-map-gl entirely, since jsdom has no WebGL. Page tests mock the map component.

## Delivery

- Dockerfile (node build, then `nginx:stable-alpine` serving `dist/client`) + `nginx.conf` (SPA fallback, `/404.html`, immutable `/assets/`). `.github/workflows/CI.yml` runs `pnpm verify`. `deploy.yml` does an S3 sync + CloudFront invalidation. Dependabot is grouped as in eurofuels.
- `public/`: `sw.js` (passthrough), `site.webmanifest`, `icons/` (favicons, apple-touch-icon, `web-app-manifest-*` for `purpose: any`, padded `maskable-*` for `purpose: maskable`, source `spainantennas-icon.svg`), `robots.txt`, a generated `sitemap.xml`, `og-image.png` (social card, source `og-image.svg`).
