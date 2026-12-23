#!/usr/bin/env sh
# HTTP smoke test of a running stack through nginx. Usage: scripts/smoke.sh [base-url]
set -eu
BASE="${1:-http://127.0.0.1:8080}"
fail=0

check() { # name url expected-status
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$2" || echo 000)
  if [ "$code" = "$3" ]; then echo "ok   $1 ($code)"; else echo "FAIL $1: expected $3, got $code"; fail=1; fi
}

check "nginx"                "$BASE/nginx-health" 200
check "frontend /healthz"    "$BASE/healthz" 200
check "backend via /api/v4"  "$BASE/api/v4/manga" 200
check "unknown api route"    "$BASE/api/v4/does-not-exist" 404
check "socket.io handshake"  "$BASE/socket.io/?EIO=4&transport=polling" 200
check "missing image"        "$BASE/img/manga/none/none/none.webp" 404
exit $fail
