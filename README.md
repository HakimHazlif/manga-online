# Manga Online

| Path                 | Contents                        |
| -------------------- | ------------------------------- |
| `apps/backend`       | Express API                     |
| `apps/frontend`      | Next.js app                     |
| `packages/contracts` | Enums and types shared by both  |
| `deploy`             | Docker Compose (dev, test, prod) and nginx |

## Getting started

```bash
npm install          # installs every workspace and builds the contracts
npm run dev:backend
npm run dev:frontend
```

`.env` files stay inside each app (`apps/backend/.env`, `apps/frontend/.env`).
Run app-specific commands from the app folder, or with `-w backend` / `-w my-app`.

Dependencies are installed from the root: `npm install <name> -w backend`.
There is a single `package-lock.json`, at the root.

## Docker

The backend and the frontend each have a multi-stage `Dockerfile` (`apps/backend/Dockerfile`, `apps/frontend/Dockerfile`). Build them with the **repository root** as context, because they need the root lockfile and `packages/contracts`:

```bash
docker build --target runner -f apps/backend/Dockerfile  -t manga-online-backend .
docker build --target runner -f apps/frontend/Dockerfile -t manga-online-frontend .
```

`deploy/` holds the three environments (dev, test, prod), which share the same images and versions, and the nginx configuration that serves everything from one origin. Run its commands from that folder (`cd deploy && make test-up`). See `deploy/README.md`.
