# Manga Online

Monorepo of the Manga Online backend and frontend, with the types they share and the Docker configuration that runs them in three separate environments: **dev**, **test** and **prod**.

| Path                 | Contents                                                          |
| -------------------- | ----------------------------------------------------------------- |
| `apps/backend`       | Express API (workspace name `backend`)                            |
| `apps/frontend`      | Next.js app (workspace name `manga-online-frontend`)              |
| `packages/contracts` | Enums and types shared by both (`@manga-online/contracts`)        |
| `deploy`             | Docker Compose files for dev, test and prod, and the nginx config |

## How it is packaged

Each app has a multi-stage `Dockerfile` next to it. Every environment runs the apps **in containers built from those Dockerfiles**, so the project runs the same on any machine that has Docker. Nothing else has to be installed to run it.

| Environment | Containers                                                     | Images                                                       | Data                     | Address               |
| ----------- | -------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------ | --------------------- |
| dev         | backend, frontend, contracts watcher, Postgres, 2 Redis, nginx | built from the `dev` targets, source mounted for live reload | named volumes            | http://localhost:8080 |
| test        | the same services, plus the one-off database migration         | built from the `runner` targets (what prod runs)             | tmpfs, deleted on `down` | http://localhost:8080 |
| prod        | the same services                                              | the `runner` images, built once in CI and pulled             | named volumes            | your domain, port 80  |

All three use the same Postgres 16, Redis 7 and nginx 1.27 images and the same compose building blocks (`deploy/compose.base.yml` and `deploy/compose.app.yml`). They differ only in their overlay file and their env files.

One origin serves everything. nginx is the only service that publishes a port, and it routes `/api/` and `/socket.io/` to the backend, `/img/` to the stored images and everything else to the frontend. The browser therefore only talks to its own origin, and the same frontend image runs in every environment.

## Quick start (only Docker is needed)

```bash
git clone <repo-url> manga-online && cd manga-online/deploy
cp env/dev.env.example env/dev.env
cp env/backend.dev.env.example env/backend.dev.env
make dev-up                # first run builds the images and takes a few minutes
```

Open http://localhost:8080. The database tables are created by the migration job at start; the database itself starts empty (see [Data](#data)). Stop with `make dev-down`.

No `make`? Every target is one `docker compose` command, listed in `deploy/Makefile`. For dev:

```bash
docker compose --env-file env/dev.env -f compose.base.yml -f compose.app.yml -f compose.dev.yml up -d --build --wait
```

## Development

Run the commands from `deploy/`.

| Command          | What it does                                                                 |
| ---------------- | ---------------------------------------------------------------------------- |
| `make dev-up`    | Builds the dev images if needed and starts everything                        |
| `make dev-logs`  | Follows the backend and frontend logs                                        |
| `make dev-down`  | Stops the containers and keeps the data                                      |
| `make dev-reset` | Stops the containers and **deletes** the data                                |
| `make dev-infra` | Starts only Postgres and the two Redis servers (to run the apps on the host) |

How editing works:

- `apps/backend/src`, `apps/backend/prisma`, `apps/frontend/src`, `apps/frontend/public` and `packages/contracts/src` are mounted into the containers. Edit them on your machine: the backend restarts (nodemon), the frontend hot-reloads, and the `contracts` container rebuilds the shared types and restarts the backend.
- Changes to `package.json`, to a config file (`next.config.ts`, `tsconfig.json`) or to a Dockerfile need the image rebuilt: `make dev-up` does that.
- New dependency: `npm install <name> -w backend` (or `-w manga-online-frontend`) in the repository root updates the lockfile, then `make dev-up`. This is the one step that needs Node on the machine you edit from.
- New database migration: `docker compose --env-file env/dev.env -f compose.base.yml -f compose.app.yml -f compose.dev.yml exec backend npm run prisma:migrate -- <name>`. The migration file appears in `apps/backend/prisma/migrations`.
- Ports on 127.0.0.1: site 8080, backend API 8500, Postgres 5433, Redis 6380, Redis cache 6382.

### Running the apps on the host instead

Install Node 24 or newer, then from the repository root:

```bash
npm ci                           # installs every workspace and builds packages/contracts
cd deploy && make dev-infra      # only Postgres and the two Redis servers
```

Point `apps/backend/.env` at them (`PORT=8500`, Postgres `127.0.0.1:5433`, Redis `127.0.0.1:6380`, cache Redis `127.0.0.1:6382`, the passwords of `deploy/env/dev.env`), run `npx prisma migrate deploy` in `apps/backend`, and put this in `apps/frontend/.env`:

```
SERVER_URL=http://localhost:8500
SERVER_API_BASE=http://localhost:8500/api/v4
NEXT_PUBLIC_SOCKET_URL=http://localhost:8500
```

Then `npm run dev:backend` and `npm run dev:frontend` (two terminals, root folder) and open http://localhost:3000. Do not run this mode and the dev containers at the same time: they use the same ports.

## Test

The production images, built from this repository, started with throwaway data:

```bash
cd deploy
make test-up        # builds the images, starts everything on http://localhost:8080
make test-smoke     # six HTTP checks through nginx; each line must say "ok"
make test-down      # removes the containers and all data
```

Postgres (5434) and Redis (6381) are published on 127.0.0.1 with the credentials of the backend e2e suite, so `npm run test:e2e:full` can run against this stack. `deploy/env/test.env` and `backend.test.env` hold throwaway values and are committed on purpose.

## Production

1. Build the three images from the repository root and push them. `TAG` should be the commit SHA:

   ```bash
   cd deploy
   make images REGISTRY=registry.example.com/manga TAG=<sha> PUSH=1
   ```

   This runs `docker build --target runner|migrate -f apps/<app>/Dockerfile` with the repository root as context. Nothing about your domain is built into the images.

2. On the server, copy the `deploy/` folder and fill in the env files. Passwords must be URL-safe (letters, digits, `-` and `_`):

   ```bash
   cd deploy
   cp env/prod.env.example env/prod.env                    # passwords, image names with the tag, HTTP_PORT
   cp env/backend.prod.env.example env/backend.prod.env    # CLIENT_URL, JWT secrets, OAuth, mail
   chmod 600 env/prod.env env/backend.prod.env
   ```

3. Start it. The database migration runs by itself before the backend starts:

   ```bash
   make prod-pull prod-up
   make prod-logs
   ```

To roll back, put the previous tags in `env/prod.env` and run `make prod-up`.

## Env files

| File (in `deploy/env/`)                         | Environment | Purpose                                                  |
| ----------------------------------------------- | ----------- | -------------------------------------------------------- |
| `dev.env.example` → `dev.env`                   | dev         | Database and Redis passwords, image names                |
| `backend.dev.env.example` → `backend.dev.env`   | dev         | Backend settings: JWT secrets, mail, OAuth, `CLIENT_URL` |
| `test.env`, `backend.test.env`                  | test        | Throwaway values, committed                              |
| `prod.env.example` → `prod.env`                 | prod        | Passwords, image names and tags, `HTTP_PORT`             |
| `backend.prod.env.example` → `backend.prod.env` | prod        | The same settings as dev, with real secrets              |

`deploy/.gitignore` keeps every `*.env` file out of git except the two test files. Compose sets `DATABASE_URL`, `REDIS_URL`, `CACHE_REDIS_URL`, `NODE_ENV` and `PORT` for the backend itself; do not put them in the backend env files.

## Building the contracts

`packages/contracts` holds the enums and types that cross the API. Both apps import the **compiled** `packages/contracts/dist`, so it has to be built before the apps run, type-check or build.

- **In Docker** it is built for you: by `npm ci` inside each image, and in dev by the `contracts` container while you edit.
- **On the host**, from the repository root: `npm run build:contracts`, or `npm run watch:contracts` while you edit. `npm install` and `npm ci` also build it (the root `prepare` script).
- Check the result with `ls packages/contracts/dist` (it lists `index.js` and `index.d.ts`).
- What belongs in the contracts is described in `packages/contracts/README.md`.

Root scripts (repository root, Node needed): `npm run build`, `npm test`, `npm run build:contracts`, `npm run watch:contracts`, `npm run dev:backend`, `npm run dev:frontend`. Run `npm install` and `npm ci` only in the repository root, never inside `apps/*` or `packages/contracts`: workspaces are only recognised from the root.

## Images

| Image                          | Target    | What it is                                                                                          |
| ------------------------------ | --------- | --------------------------------------------------------------------------------------------------- |
| `manga-online-backend`         | `runner`  | The API (HTTP, Socket.IO and the mail worker in one process). Non-root, port 8500, TCP healthcheck. |
| `manga-online-backend-migrate` | `migrate` | A one-off job that runs `prisma migrate deploy`. Not a running service.                             |
| `manga-online-frontend`        | `runner`  | The Next.js standalone server (`node apps/frontend/server.js`). Non-root, port 3000, `/healthz`.    |

Both `Dockerfile`s also have a `dev` target. The build context is **always the repository root** (`docker build -f apps/<app>/Dockerfile .`), because the images need the root `package-lock.json` and `packages/contracts`. The frontend build needs internet access (Google Fonts) but no running API. `.env` files are never copied into an image; settings reach a container when it starts.

## Data

- The database starts empty. The legacy MySQL import is not part of the images: follow `apps/backend/docs/data-migration.md`.
- Page images and covers live in the `media` volume (`apps/backend/public/img` in the backend container) and are served by nginx.
- Nothing backs up the `postgres_data` and `media` volumes.

## Known limits

- nginx listens on HTTP only. Put TLS in front of it (a host proxy or a load balancer).
- The backend has no health endpoint yet; its container healthcheck only checks that the port accepts connections.
- `apps/backend/docker-compose.yml` is the older development setup (it also has MySQL and the e2e databases). It uses ports 5433, 5434, 6380, 6381 and 6382, so do not run it together with `deploy/`, and never stop it with `down -v`.

## Troubleshooting

- **`npm error 404 ... @manga-online/contracts`**: npm does not see the workspaces. Run the command in the repository root and check that the root `package.json` has `"workspaces": ["packages/*", "apps/*"]`.
- **A port is already in use**: stop whatever uses it (another stack, `apps/backend/docker-compose.yml`) or change the port in the overlay file.
- **Dev: the frontend or the backend does not reload on macOS or Windows**: polling is already enabled; if it still fails, run `make dev-up` again after checking Docker Desktop's file sharing settings.
- **Dev: stale shared types**: `make dev-reset` and `make dev-up` rebuild the volume that carries the compiled contracts.
- **The frontend image fails to build**: the repository's own type errors (`npm run build -w manga-online-frontend`) must be fixed, and the build needs internet access for the fonts.
