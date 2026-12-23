#!/usr/bin/env bash
# Creates the monorepo with the history of both repositories.
# Usage: merge-repos.sh <new-directory>
set -euo pipefail

target="${1:?usage: merge-repos.sh <new-directory>}"
[ -e "$target" ] && { echo "$target already exists" >&2; exit 1; }

git init -b main
git commit --allow-empty -m "chore: initialize monorepo"
git subtree add --prefix=apps/backend https://github.com/HakimHazlif/manga-online-backend.git main
git subtree add --prefix=apps/frontend https://github.com/HakimHazlif/manga-online-frontend.git main
