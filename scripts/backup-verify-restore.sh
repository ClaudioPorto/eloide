#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "usage: $0 <backup-file.sql>" >&2
  exit 1
fi

backup_file="$1"
if [[ ! -f "$backup_file" ]]; then
  echo "backup file not found: $backup_file" >&2
  exit 1
fi

tmp_db="eloide_restore_check_$(date -u +%s)"

cleanup() {
  docker compose exec -T postgres sh -lc "PGPASSWORD=\"\$POSTGRES_PASSWORD\" dropdb -U \"\$POSTGRES_USER\" --if-exists \"$tmp_db\"" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker compose exec -T postgres sh -lc "PGPASSWORD=\"\$POSTGRES_PASSWORD\" createdb -U \"\$POSTGRES_USER\" \"$tmp_db\""
cat "$backup_file" | docker compose exec -T postgres sh -lc "PGPASSWORD=\"\$POSTGRES_PASSWORD\" psql -v ON_ERROR_STOP=1 -U \"\$POSTGRES_USER\" -d \"$tmp_db\" >/dev/null"

table_count="$(
  docker compose exec -T postgres sh -lc \
    "PGPASSWORD=\"\$POSTGRES_PASSWORD\" psql -U \"\$POSTGRES_USER\" -d \"$tmp_db\" -tAc \"SELECT count(*) FROM information_schema.tables WHERE table_schema='public';\""
)"

echo "restore-verified tables=$table_count database=$tmp_db"
