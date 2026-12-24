# syntax=docker/dockerfile:1

# Build context: the MONOREPO ROOT (the workspace lockfile and packages/contracts live there).
#   docker build --target runner -f apps/frontend/Dockerfile -t manga-online-frontend .
#
# One image runs in every environment: the browser uses its own origin (/api, /img, /socket.io, routed by nginx),
# and the server reads the backend's address at runtime (SERVER_API_BASE, SERVER_URL).
#
# Targets
#   dev    : development image, runs `next dev`; compose mounts the source for live reload
#   runner : production image, `node apps/frontend/server.js` from the Next.js standalone output

ARG NODE_VERSION=24
FROM node:${NODE_VERSION}-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false

FROM base AS deps
COPY package.json package-lock.json ./
COPY packages/contracts packages/contracts
COPY apps/frontend/package.json apps/frontend/
COPY apps/backend/package.json apps/backend/
# Cypress downloads a large binary on install; the image does not run Cypress. The root "prepare" script builds packages/contracts.
RUN --mount=type=cache,target=/root/.npm CYPRESS_INSTALL_BINARY=0 npm ci -w manga-online-frontend -w @manga-online/contracts

FROM deps AS dev
ENV NODE_ENV=development \
    PORT=3000
COPY apps/frontend apps/frontend
RUN chown -R node:node /app/apps/frontend /app/packages/contracts
WORKDIR /app/apps/frontend
USER node
EXPOSE 3000
CMD ["npx", "next", "dev", "-H", "0.0.0.0", "-p", "3000"]

FROM deps AS build
# next.config.ts bakes the rewrites (/api and /img to the backend) at build time. "backend" is the service name on
# the compose network, the same in dev, test and prod, so no domain is built into the image.
ARG SERVER_URL=http://backend:8500
ENV SERVER_URL=${SERVER_URL}
COPY apps/frontend apps/frontend
WORKDIR /app/apps/frontend
# next/font/google downloads Almarai and Cairo during the build, so this stage needs internet access.
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
# next.config.ts sets outputFileTracingRoot to the monorepo root, so the standalone server is at apps/frontend/server.js.
COPY --from=build --chown=node:node /app/apps/frontend/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/frontend/.next/static ./apps/frontend/.next/static
COPY --from=build --chown=node:node /app/apps/frontend/public ./apps/frontend/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "apps/frontend/server.js"]
