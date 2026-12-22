# syntax=docker/dockerfile:1

# Targets
#   runner : production image, `node server.js` from the Next.js standalone output
#
# Build: docker build --target runner \
#          --build-arg SERVER_URL=https://example.com \
#          --build-arg SERVER_API_BASE=https://example.com/api/v4 \
#          -t manga-online-frontend .

ARG NODE_VERSION=24
FROM node:${NODE_VERSION}-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false

FROM base AS deps
COPY package.json package-lock.json ./
# Cypress downloads a large binary on install; the image does not run Cypress.
RUN --mount=type=cache,target=/root/.npm CYPRESS_INSTALL_BINARY=0 npm ci

FROM deps AS build
# next.config.ts bakes these into the bundle and the /img rewrite at build time, so the image is tied to them until the same-origin configuration task is done.
ARG SERVER_URL
ARG SERVER_API_BASE
ENV SERVER_URL=${SERVER_URL} \
    SERVER_API_BASE=${SERVER_API_BASE}
COPY . .
# next/font/google downloads Almarai and Cairo during the build, so this stage needs internet access.
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
