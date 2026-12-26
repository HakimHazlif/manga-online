# syntax=docker/dockerfile:1

# Build context: the MONOREPO ROOT (the workspace lockfile and packages/contracts live there).
#   docker build --target runner  -f apps/backend/Dockerfile -t manga-online-backend .
#   docker build --target migrate -f apps/backend/Dockerfile -t manga-online-backend-migrate .
#
# Targets
#   dev     : development image, runs nodemon; compose mounts the source for live reload
#   migrate : one-off job that runs `prisma migrate deploy` (needs the prisma CLI, a devDependency)
#   runner  : production API image (HTTP + Socket.IO + mail worker in one process)

ARG NODE_VERSION=24
FROM node:${NODE_VERSION}-bookworm-slim AS base
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false

# Workspace manifests. The frontend manifest is needed because `npm ci` checks the lockfile against every workspace.
FROM base AS manifests
COPY package.json package-lock.json ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/

# All backend dependencies. The root "prepare" script builds packages/contracts, so its sources must be present.
FROM manifests AS deps
COPY packages/contracts packages/contracts
RUN --mount=type=cache,target=/root/.npm npm ci -w manga-online-backend -w @manga-online/contracts

# Runtime dependencies only. Scripts are skipped (the contracts build needs typescript); bcrypt, the only package here that compiles or fetches a native binary on install, is rebuilt explicitly. The contracts dist is copied from the build stage.
FROM manifests AS prod-deps
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --ignore-scripts -w manga-online-backend -w @manga-online/contracts \
 && npm rebuild bcrypt \
 && mkdir -p apps/backend/node_modules

FROM deps AS build
COPY apps/backend/tsconfig.json apps/backend/tsconfig.build.json apps/backend/
COPY apps/backend/src apps/backend/src
COPY apps/backend/prisma apps/backend/prisma
WORKDIR /app/apps/backend
# The compiled code requires the generated Prisma client from `dist/prisma/generated`, and tsc does not copy the .js files of that client. The e-mail templates are .pug files, which tsc does not copy either.
# `|| ...` below: TODO remove once TypeORM is removed. The legacy TypeORM adapter still has type errors, but tsc emits anyway. The `test -f` keeps the build failing when nothing was emitted.
RUN npx tsc -p tsconfig.build.json || echo "WARNING: tsc reported type errors" ; \
    test -f dist/src/server.js \
 && mkdir -p dist/prisma \
 && cp -r prisma/generated dist/prisma/generated \
 && cp -r src/view dist/src/view

FROM deps AS dev
ENV NODE_ENV=development \
    PORT=8500
COPY apps/backend apps/backend
WORKDIR /app/apps/backend
RUN mkdir -p public/img/manga && chown -R node:node public /app/packages/contracts
USER node
EXPOSE 8500
# -L: poll for changes, which bind mounts on macOS and Windows need
CMD ["npx", "nodemon", "-L", "-w", "src", "-w", "/app/packages/contracts/dist", "src/server.ts"]

FROM deps AS migrate
COPY apps/backend/prisma apps/backend/prisma
COPY apps/backend/prisma.config.ts apps/backend/
WORKDIR /app/apps/backend
USER node
CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS runner
ENV NODE_ENV=production \
    PORT=8500
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/backend/node_modules ./apps/backend/node_modules
# node_modules/@manga-online/contracts is a symlink to packages/contracts
COPY --from=build /app/packages/contracts/package.json ./packages/contracts/package.json
COPY --from=build /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=build /app/apps/backend/dist ./apps/backend/dist
COPY apps/backend/package.json ./apps/backend/package.json
WORKDIR /app/apps/backend
# Page images and covers are written to ./public/img (MANGA_IMAGES_ROOT). Mount a named volume here; it keeps the ownership set below.
RUN mkdir -p public/img/manga && chown -R node:node public
USER node
EXPOSE 8500
# TCP check: the API has no health endpoint yet.
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD node -e "require('net').connect(process.env.PORT,'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))"
CMD ["node", "dist/src/server.js"]
