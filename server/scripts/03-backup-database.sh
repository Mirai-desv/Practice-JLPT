#!/usr/bin/env bash
set -Eeuo pipefail

# Run on Machine A after Supabase has been installed and started.
# Writes a PostgreSQL custom-format dump to a dedicated backup directory.
# For production, copy backups off Machine A and encrypt them.

PROJECT_DIR="${SUPABASE_PROJECT_DIR:-$HOME/supabase-project}"
BACKUP_DIR="${BACKUP_DIR:-$HOME/jlpt-server-backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

cd "$PROJECT_DIR"
docker compose ps db >/dev/null

OUT="$BACKUP_DIR/supabase-postgres-$STAMP.dump"
echo "Creating database dump: $OUT"
docker compose exec -T db pg_dump -U postgres -d postgres -Fc > "$OUT"
test -s "$OUT"
chmod 600 "$OUT"
sha256sum "$OUT" > "$OUT.sha256"
chmod 600 "$OUT.sha256"
echo "Backup completed."
echo "Copy this backup to a separate device or off-site storage."
