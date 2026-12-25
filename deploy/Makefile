# Usage: make <target>   (run from the deploy/ directory)
#
# The images are built with the monorepo root (..) as context; see the Dockerfiles in apps/*.
BASE = -f compose.base.yml
APP  = -f compose.app.yml
DEV  = docker compose --env-file env/dev.env  $(BASE) $(APP) -f compose.dev.yml
TEST = docker compose --env-file env/test.env $(BASE) $(APP) -f compose.test.yml
PROD = docker compose --env-file env/prod.env $(BASE) $(APP) -f compose.prod.yml

# make images REGISTRY=registry.example.com/manga TAG=<commit-sha>   (add PUSH=1 to push)
# make images REGISTRY=registry.example.com TAG=$(git rev-parse --short HEAD)
REGISTRY ?= ghcr.io/HakimHazlif
TAG ?= latest

.PHONY: dev-up dev-infra dev-logs dev-down dev-reset test-up test-smoke test-down images prod-pull prod-up prod-down prod-logs config

dev-up:     ; $(DEV) up -d --build --wait
dev-infra:  ; $(DEV) up -d --wait postgres redis redis-cache
dev-logs:   ; $(DEV) logs -f --tail=100 backend frontend
dev-down:   ; $(DEV) down
dev-reset:  ; $(DEV) down -v

test-up:    ; $(TEST) up -d --build --wait
test-smoke: ; scripts/smoke.sh
test-down:  ; $(TEST) down -v

images:
	docker build --target runner  -f ../apps/backend/Dockerfile  -t $(REGISTRY)/manga-online-backend:$(TAG) ..
	docker build --target migrate -f ../apps/backend/Dockerfile  -t $(REGISTRY)/manga-online-backend-migrate:$(TAG) ..
	docker build --target runner  -f ../apps/frontend/Dockerfile -t $(REGISTRY)/manga-online-frontend:$(TAG) ..
	if [ "$(PUSH)" = "1" ]; then \
	  set -e; \
	  docker push $(REGISTRY)/manga-online-backend:$(TAG); \
	  docker push $(REGISTRY)/manga-online-backend-migrate:$(TAG); \
	  docker push $(REGISTRY)/manga-online-frontend:$(TAG); \
	fi

prod-pull:  ; $(PROD) pull
prod-up:    ; $(PROD) up -d --wait
prod-down:  ; $(PROD) down
prod-logs:  ; $(PROD) logs -f --tail=100

# Render every environment to catch YAML and variable errors (no Docker daemon needed).
config:
	cp -n env/dev.env || true
	cp -n env/backend.dev.env || true
	$(DEV) config -q
	$(TEST) config -q
	sed 's/=$$/=x/' env/prod.env > /tmp/manga-prod-check.env
	echo BACKEND_ENV_FILE=./env/backend.prod.env >> /tmp/manga-prod-check.env
	docker compose --env-file /tmp/manga-prod-check.env $(BASE) $(APP) -f compose.prod.yml config -q
