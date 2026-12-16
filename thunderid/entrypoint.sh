#!/usr/bin/env bash
# Starts ThunderID for the sample, inside the official thunderid-gateway image.
# The first start imports acme.yaml with ThunderID's own setup.sh. The data lives in the container,
# so `docker compose down` removes it and the next `up` starts fresh.
set -euo pipefail
cd /opt/thunderid

public_url="${THUNDERID_PUBLIC_URL:?THUNDERID_PUBLIC_URL is not set}"

# Rewrites a file with sed. /opt/thunderid itself is not writable, so sed -i can't make its temporary file.
edit() {
  local file="$1" out; shift
  out="$(sed "$@" "$file")"
  printf '%s\n' "$out" > "$file"
}

# Serve plain HTTP at the address the browser uses. On localhost the browser treats it as secure.
edit deployment.yaml -e "s#^  public_url: .*#  public_url: \"$public_url\"#"
grep -q '^  http_only:' deployment.yaml || edit deployment.yaml -e '/^  public_url:/a\  http_only: true'
edit deployment.yaml -e "s#https://localhost:8090#$public_url#g"
edit apps/console/config.js -e "s#https://localhost:8090#$public_url#g"

if [ ! -f database/.sample-imported ]; then
  echo "[thunderid] First start: importing the sample's people, agents and permissions"
  cp /sample/acme.yaml bootstrap/10-acme.yaml
  if ! ./setup.sh > /tmp/setup.log 2>&1; then
    grep -E 'level=ERROR|error|Error' /tmp/setup.log | head -40 || true
    echo "[thunderid] Last lines of the import log:"
    tail -15 /tmp/setup.log
    exit 1
  fi
  touch database/.sample-imported
  echo "[thunderid] Imported. Console: $public_url/console (user: $ADMIN_USERNAME)"
fi

exec ./start.sh
