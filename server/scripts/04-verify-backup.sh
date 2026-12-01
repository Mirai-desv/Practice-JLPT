#!/usr/bin/env bash
set -Eeuo pipefail
if [[ $# -ne 1 ]]; then
  echo "Usage: $0 /path/to/supabase-postgres-YYYYMMDDTHHMMSSZ.dump"
  exit 2
fi
file="$1"
test -s "$file"
sha256sum -c "$file.sha256"
echo "File checksum verified. This does not prove a restore works; perform a test restore in a separate test database."
