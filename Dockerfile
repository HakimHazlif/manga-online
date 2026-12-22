# syntax=docker/dockerfile:1

# Targets
#   migrate : one-off job that runs `prisma migrate deploy` (needs the prisma CLI, a devDependency)
#   runner  : production API image (HTTP + Socket.IO + mail worker in one process)
#
# Build: docker build --target runner  -t manga-online-backend .
#        docker build --target migrate -t manga-online-backend-migrate .

ARG NODE_VERSION=24
FROM node:${NODE_VERSION}-bookworm-slim AS base
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false

# All dependencies, for compiling and for the migrate job
FROM base AS deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# Runtime dependencies only
FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

FROM deps AS build
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
COPY prisma ./prisma
# The compiled code requires the generated Prisma client from `dist/prisma/generated`, and tsc does not copy the .js files of that client. The e-mail templates are .pug files, which tsc does not copy either.
# `|| ...` below: TODO remove once TypeORM is removed. The legacy TypeORM adapter still has type errors, but tsc emits anyway. The `test -f` keeps the build failing when nothing was emitted.
RUN npx tsc -p tsconfig.build.json || echo "WARNING: tsc reported type errors" ; \
    test -f dist/src/server.js \
 && mkdir -p dist/prisma \
 && cp -r prisma/generated dist/prisma/generated \
 && cp -r src/view dist/src/view

FROM deps AS migrate
COPY prisma ./prisma
COPY prisma.config.ts ./
USER node
CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS runner
ENV NODE_ENV=production \
    PORT=8500
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
# Page images and covers are written to ./public/img (MANGA_IMAGES_ROOT). Mount a named volume here; it keeps the ownership set below.
RUN mkdir -p public/img/manga && chown -R node:node public
USER node
EXPOSE 8500
# TCP check: the API has no health endpoint yet.
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD node -e "require('net').connect(process.env.PORT,'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))"
CMD ["node", "dist/src/server.js"]
