# Manga Online — Agent Instructions

This is an npm workspaces monorepo. Follow the instructions of the area you change:

- Backend: `apps/backend/CLAUDE.md`
- Frontend: `apps/frontend/CLAUDE.md`
- Shared enums and types: `packages/contracts/README.md`
- Docker images, environments and nginx: `deploy/README.md`

Define anything that crosses the API once, in `packages/contracts`. After changing
it, run `npm run build:contracts` and verify both apps.

The Git, filesystem and approval restrictions in the app instructions apply to
the whole repository.

Docker images are built from the repository root (`-f apps/<app>/Dockerfile .`). When
a change adds a dependency, a build step, an environment variable or a runtime file
path, check the matching Dockerfile and `deploy/` configuration.
