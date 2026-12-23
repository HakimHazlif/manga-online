# Manga Online deploy

Docker configuration for the backend and the frontend. One set of pinned images (Node 24, Postgres 16, Redis 7, nginx 1.27) and three configurations built from the same files.

| Environment | Files | What runs in containers | Data |
| --- | --- | --- | --- |
| dev | `compose.base.yml` + `compose.dev.yml` | Postgres, two Redis; optional nginx (`proxy` profile). Backend and frontend run on the host with `npm run dev`. | named volumes |
| test | `compose.base.yml` + `compose.app.yml` + `compose.test.yml` | Everything, using the production images built from the sibling repos | tmpfs, gone on `down` |
| prod | `compose.base.yml` + `compose.app.yml` + `compose.prod.yml` | Everything, using images built once in CI | named volumes (`postgres_data`, `redis_data`, `media`) |

Expected layout: this repo next to `manga-online-backend` and `manga-online-frontend` (test builds from `../manga-online-*`; override with `BACKEND_CONTEXT` and `FRONTEND_CONTEXT`).

## Request flow (test and prod)

Only nginx publishes a port. One origin serves everything:

- `/api/` and `/socket.io/` go to the backend (`backend:8500`)
- `/img/` is served by nginx from the `media` volume (read only); a missing file falls back to the backend
- everything else goes to the frontend (`frontend:3000`)

Start order: Postgres and Redis healthy, then `migrate` (runs `prisma migrate deploy` once), then backend, frontend, nginx.

## Dev

```sh
cp env/dev.env.example env/dev.env      # same values as in manga-online-backend/.env
make dev-up                             # Postgres 5433, Redis 6380, Redis cache 6382 on 127.0.0.1
make dev-proxy                          # optional: http://localhost:8080 routes to the apps on the host (backend 8500, frontend 3000)
```

The backend must listen on port 8500 for the proxy (`PORT=8500` in its `.env`).

## Test

```sh
make test-up        # builds both images, starts the stack on http://127.0.0.1:8080
make test-smoke     # curl checks through nginx
make test-down      # removes containers and data
```

Postgres (5434) and Redis (6381) are published on loopback with the credentials of the backend e2e suite, so `npm run test:e2e:full` can run against this stack.

## Prod

CI builds three images from the repos and pushes them with the commit SHA as tag:

```sh
docker build --target runner  -t <registry>/manga-online-backend:<sha> ../manga-online-backend
docker build --target migrate -t <registry>/manga-online-backend-migrate:<sha> ../manga-online-backend
docker build --target runner  -t <registry>/manga-online-frontend:<sha> \
  --build-arg SERVER_URL=https://<domain> --build-arg SERVER_API_BASE=https://<domain>/api/v4 ../manga-online-frontend
```

On the server:

```sh
cp env/prod.env.example env/prod.env                  # fill in, chmod 600
cp env/backend.prod.env.example env/backend.prod.env  # fill in, chmod 600
make prod-pull prod-up
```

To roll back, set the previous tags in `env/prod.env` and run `make prod-up`.

## Known limits

- The frontend image bakes `SERVER_URL` and `SERVER_API_BASE` at build time (`next.config.ts` `env`), so it is built per domain until the same-origin configuration task is done. After that, one image serves every environment.
- The backend has no health endpoint; its healthcheck is a TCP connect on port 8500.
- nginx listens on HTTP only. Terminate TLS in front of it (host proxy or a load balancer) or extend the template with certificates.
- Back up `postgres_data` and the `media` volume; nothing here does it.
