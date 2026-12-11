# EcoTrivia API: build from the repository root, e.g.
#   docker build -f apps/backend/Dockerfile -t ecotrivia-api .
# On AWS it is built by deploy/aws/compose.yaml (see deploy/aws/README.md).

# ---- build ---------------------------------------------------------------
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Manifests first, so the dependency layer is reused until they change.
# The Prisma schema is needed here because installing runs `prisma generate`.
COPY package.json yarn.lock ./
COPY packages/shared-utility/package.json packages/shared-utility/
COPY apps/backend/package.json apps/backend/prisma.config.ts apps/backend/
COPY apps/backend/prisma apps/backend/prisma
COPY apps/frontend/package.json apps/frontend/
RUN yarn install --frozen-lockfile --network-timeout 600000

COPY tsconfig.base.json ./
COPY packages/shared-utility packages/shared-utility
COPY apps/backend apps/backend
RUN yarn shared:build && yarn workspace @ecotrivia/backend build

# ---- run -----------------------------------------------------------------
FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
# The Prisma CLI (for migrations at start-up) comes along with the rest of node_modules.
COPY --from=build /app /app
WORKDIR /app/apps/backend
USER node
EXPOSE 8080
# Apply any new database migrations, then start. Render sets PORT; the app reads it.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
