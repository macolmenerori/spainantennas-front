# spainantennas-front

## Features

TBD

## Tech Stack

TBD

## Requirements

TBD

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

4. Create a `.env` file in the project root (see [Configuration](#configuration)).

5. Start the development server:

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`.

## Configuration

TBD

## Available Scripts

TBD

## Project Structure

TBD

## License

This project is licensed under the [MIT License](LICENSE.md).
