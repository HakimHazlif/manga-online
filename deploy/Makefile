# Usage: make <target>
BASE = -f compose.base.yml
APP  = -f compose.app.yml
DEV  = docker compose --env-file env/dev.env  $(BASE) -f compose.dev.yml
TEST = docker compose --env-file env/test.env $(BASE) $(APP) -f compose.test.yml
PROD = docker compose --env-file env/prod.env $(BASE) $(APP) -f compose.prod.yml

.PHONY: dev-up dev-proxy dev-down dev-reset test-up test-smoke test-down prod-pull prod-up prod-down prod-logs config

dev-up:     ; $(DEV) up -d --wait
dev-proxy:  ; $(DEV) --profile proxy up -d --wait
dev-down:   ; $(DEV) --profile proxy down
dev-reset:  ; $(DEV) --profile proxy down -v

test-up:    ; $(TEST) up -d --build --wait
test-smoke: ; scripts/smoke.sh
test-down:  ; $(TEST) down -v

prod-pull:  ; $(PROD) pull
prod-up:    ; $(PROD) up -d --wait
prod-down:  ; $(PROD) down
prod-logs:  ; $(PROD) logs -f --tail=100

# Render every environment to catch YAML and variable errors (no Docker daemon needed).
config:
	cp -n env/dev.env.example env/dev.env || true
	$(DEV) --profile proxy config -q
	$(TEST) config -q
	sed 's/=$$/=x/' env/prod.env.example > /tmp/manga-prod-check.env
	echo BACKEND_ENV_FILE=./env/backend.prod.env.example >> /tmp/manga-prod-check.env
	docker compose --env-file /tmp/manga-prod-check.env $(BASE) $(APP) -f compose.prod.yml config -q
