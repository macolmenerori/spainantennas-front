FROM node:26-alpine AS base
LABEL app="spainantennas-front" stack.binary="node" stack.version="26-alpine"

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV CI=true
RUN npm install -g corepack && corepack enable

WORKDIR /app
COPY package.json pnpm-lock.yaml ./

FROM base AS build
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
COPY .env .env
COPY react-router.config.ts react-router.config.ts
COPY tsconfig.json tsconfig.json
COPY vite.config.ts vite.config.ts
COPY scripts scripts
COPY app app
COPY public public
RUN pnpm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist/client /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
