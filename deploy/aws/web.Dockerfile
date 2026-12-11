# The storefront: built once, then served by Caddy together with the /api proxy (see Caddyfile).
# Build from the repository root (compose.yaml does this).

# ---- build ---------------------------------------------------------------
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Same manifests as the API image, so yarn's workspace install matches the lockfile
# (installing runs the backend's `prisma generate`, which needs its schema).
COPY package.json yarn.lock ./
COPY packages/shared-utility/package.json packages/shared-utility/
COPY apps/backend/package.json apps/backend/prisma.config.ts apps/backend/
COPY apps/backend/prisma apps/backend/prisma
COPY apps/frontend/package.json apps/frontend/
RUN yarn install --frozen-lockfile --network-timeout 600000

COPY tsconfig.base.json ./
COPY packages/shared-utility packages/shared-utility
COPY apps/frontend apps/frontend

# The API is on the same address under /api, so one build works on any domain.
ARG VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_API_URL=/api \
    VITE_CLERK_PUBLISHABLE_KEY=$VITE_CLERK_PUBLISHABLE_KEY
# vite only (type-checking is done before deploying; tsc needs more memory than this small server has).
RUN cd apps/frontend && npx vite build

# ---- serve ---------------------------------------------------------------
FROM caddy:2-alpine
COPY deploy/aws/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/frontend/dist /srv
