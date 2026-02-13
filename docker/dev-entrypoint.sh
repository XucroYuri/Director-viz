#!/bin/sh
set -eu

if [ ! -f package-lock.json ]; then
  echo "package-lock.json is required for reproducible container installs."
  exit 1
fi

if [ ! -d node_modules ] || [ -z "$(ls -A node_modules 2>/dev/null || true)" ]; then
  echo "Installing dependencies into container volume..."
  npm ci
fi

exec "$@"
