# spainantennas-front

Frontend of the _spainantennas_ project: an interactive map of radio, TV and DAB antenna sites in Spain, built with React and Mapbox. Try it live at [spainantennas.miguelcolmenero.net](https://spainantennas.miguelcolmenero.net). The data comes from the [spainantennas-back](https://github.com/macolmenerori/spainantennas-back) API.

## Features

- **Antenna map**: clustered Mapbox map of every antenna site in Spain. Filter by technology (TV, DAB+, AM-MW, FM) and show only active sites or all of them. Filters are kept in the URL, so filtered views can be shared as links.
- **Site details**: click a marker to see each site on that spot: operator, status, coordinates, altitude, a table of its transmitters (frequency, station, broadcaster) and the data source. It opens as a popup on desktop and as a bottom sheet on mobile.

## Tech Stack

- **Framework**: React 19, React Router 8 (framework mode, prerendered SPA), Vite 8, TypeScript
- **UI**: MUI + Emotion, Fontsource, lucide-react
- **Map**: Mapbox GL JS v3 via react-map-gl
- **Data fetching**: SWR
- **i18n**: i18next + react-i18next
- **Testing**: Vitest, Testing Library, MSW
- **Tooling**: ESLint, Prettier, pnpm
- **Delivery**: Docker, Nginx, GitHub Actions

## Requirements

| Dependency | Version   |
| ---------- | --------- |
| Node.js    | >= 26.0.0 |
| pnpm       | 12        |

pnpm is pinned in the `packageManager` field of `package.json` and can be enabled with corepack.

You also need:

- A running [spainantennas-back](https://github.com/macolmenerori/spainantennas-back) instance, reachable from the browser.
- A Mapbox public token (`pk.…`), from your [Mapbox account](https://account.mapbox.com/access-tokens/).

## Set up and running

### Demo

A Docker Compose setup is included to run the **whole stack** (MongoDB + auth service + API + frontend) with a single command, pre-loaded with sample data. The images are built from the GitHub repositories of [opensesame-back](https://github.com/macolmenerori/opensesame-back), [spainantennas-back](https://github.com/macolmenerori/spainantennas-back) and this project, so the only local configuration needed is a Mapbox token.

1. Clone the repository:

   ```bash
   git clone https://github.com/macolmenerori/spainantennas-front.git
   cd spainantennas-front/docker
   ```

2. Create a `.env` file from the example and set your Mapbox public token (`pk.…`, from your [Mapbox account](https://account.mapbox.com/access-tokens/)). It is baked into the frontend at build time:

   ```bash
   cp .env.example .env
   # then edit .env: MAPBOX_TOKEN=pk.your-token
   ```

3. Build and start all services:

   ```bash
   docker compose up -d
   ```

4. Open `http://localhost`.

The compose stack includes:

| Service               | Port  | Description                   |
| --------------------- | ----- | ----------------------------- |
| `spainantennas-db`    | 27017 | MongoDB with seeded demo data |
| `opensesame-back`     | 8080  | Authentication API            |
| `spainantennas-back`  | 8083  | SpainAntennas API             |
| `spainantennas-front` | 80    | Frontend (Nginx)              |

> 16 sample placements (48 transmitters) are pre-loaded: AM-MW, FM, DAB+ and TV sites across Spain. The map shows only active sites by default; uncheck "Active only" to see them all.
>
> The frontend only reads public endpoints. To try the API write endpoints, log in to the auth service with **Email:** `admin@admin.com`, **Password:** `administrator`.
>
> To reset the data, run `docker compose down` and start again. The frontend image clones the repository at build time and Docker caches that step: to pick up new commits, run `docker compose build --no-cache spainantennas-front` before `docker compose up -d`.
>
> The container names match the spainantennas-back demo stack, so do not run both at the same time.

### With Docker

Before building, make sure a `.env` file exists at the project root (see [Configuration](#configuration) below). The image copies it in at build time.

1. Set up and configure [spainantennas-back](https://github.com/macolmenerori/spainantennas-back) project

   ```bash
   # Build the backend image
   docker build -t spainantennas-back:latest .

   # Create spainantennas network for API communication
   docker network create spainantennas-network

   # Run it (port 8083 is exposed by the container)
   docker run --network spainantennas-network -p 8083:8083 --name spainantennas-back spainantennas-back
   ```

2. Set up and configure this project

   ```bash
   # Build the frontend image
   docker build -t spainantennas-front:latest .

   # Run it
   docker run --network spainantennas-network -p 80:80 --name spainantennas-front spainantennas-front
   ```

The application will be available at `http://localhost`

> The Docker image uses a multi-stage build: it compiles the app with Node.js and serves the static output with **Nginx** on port 80.

### Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/macolmenerori/spainantennas-front.git
   cd spainantennas-front
   ```

2. Enable pnpm via corepack (if not already):

   ```bash
   corepack enable
   ```

3. Install dependencies:

   ```bash
   pnpm install
   ```

4. Create a `.env` file in the project root and fill it in (see [Configuration](#configuration)):

   ```bash
   cp .env.example .env
   ```

5. Start the development server:

   ```bash
   pnpm dev
   ```

The application will be available at `http://localhost:3000`.

## Configuration

The app reads its settings from a `.env` file at the project root. Create it from the example:

```bash
cp .env.example .env
```

| Variable            | Description                                                                                        | Example                 |
| ------------------- | -------------------------------------------------------------------------------------------------- | ----------------------- |
| `VITE_API_BASE_URL` | Host of the spainantennas-back API. Host only: the app adds the `/api/v1` prefix, so do not add it | `http://localhost:8083` |
| `VITE_MAPBOX_TOKEN` | Mapbox public access token                                                                         | `pk.…`                  |

> `VITE_*` variables are baked into the bundle at build time by Vite. After changing them, restart `pnpm dev` or rebuild (including the Docker image).

## Available Scripts

| Script                  | What it does                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm dev`              | Starts the development server on `http://localhost:3000`                                 |
| `pnpm build`            | Generates the sitemap, then builds the prerendered app into `dist/client`                |
| `pnpm generate:sitemap` | Writes `public/sitemap.xml`                                                              |
| `pnpm lint`             | Runs ESLint with auto-fix on `app/`                                                      |
| `pnpm prettify`         | Formats `app/` with Prettier                                                             |
| `pnpm types`            | Generates the React Router route types and type-checks without emitting (`tsc --noEmit`) |
| `pnpm test`             | Runs the Vitest suite once                                                               |
| `pnpm test:watch`       | Runs Vitest in watch mode                                                                |
| `pnpm verify`           | Runs audit, lint, prettify, types, test and build in sequence                            |

## Project Structure

```text
spainantennas-front/
├── app/
│   ├── components/        # UI components, one folder per component with its tests
│   ├── hooks/             # Data fetching (SWR) and URL filter hooks
│   ├── i18n/              # i18next setup and en/es translations
│   ├── lib/               # API fetcher and types, technologies, map layers, formatters, SEO
│   ├── pages/             # Route modules: map, about and 404 pages
│   ├── test/              # Test setup, render helpers and MSW mocks
│   ├── types/             # Ambient type declarations
│   ├── ui/                # MUI theme and theme mode provider
│   ├── root.tsx           # HTML shell and app-wide providers
│   └── routes.ts          # Route definitions
├── public/                # Static assets: icons, web manifest, robots.txt, sitemap, social image
├── scripts/               # Build scripts (sitemap generation)
├── docker/                # Docker Compose demo of the whole stack
├── .github/workflows/     # CI and deployment pipelines
├── Dockerfile             # Production image (Node build + Nginx)
├── nginx.conf             # Nginx config for serving the static build
└── react-router.config.ts # React Router config (SPA mode, prerendered routes)
```

## CI and deployment

The **CI** workflow (`.github/workflows/CI.yml`) runs on every push and pull request targeting `master`. It installs dependencies and runs `pnpm verify`.

The **Deployment** workflow (`.github/workflows/deploy.yml`) is started manually. It builds the app, syncs `dist/client` to an S3 bucket and invalidates the CloudFront cache.

The workflows read these GitHub Actions secrets and variables:

| Name                             | Type     | Used by    |
| -------------------------------- | -------- | ---------- |
| `VITE_API_BASE_URL`              | Variable | CI, Deploy |
| `VITE_MAPBOX_TOKEN`              | Secret   | CI, Deploy |
| `AWS_S3_BUCKET`                  | Secret   | Deploy     |
| `AWS_ACCESS_KEY_ID`              | Secret   | Deploy     |
| `AWS_SECRET_ACCESS_KEY`          | Secret   | Deploy     |
| `AWS_REGION`                     | Secret   | Deploy     |
| `AWS_CLOUDFRONT_DISTRIBUTION_ID` | Secret   | Deploy     |

## License

This project is licensed under the [MIT License](LICENSE.md).
