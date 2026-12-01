#!/usr/bin/env bash
set -Eeuo pipefail
cd "$HOME/supabase-project"
echo "=== Docker containers ==="
docker compose ps
echo
echo "=== Supabase helper status ==="
if [[ -x ./run.sh ]]; then
  ./run.sh help | head -n 60 || true
else
  echo "run.sh not found"
fi
