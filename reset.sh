#!/bin/sh
# Puts the demo back to how it started. ThunderID imports the sample again, so every consent and
# sign-in is gone, and the HR server, IT server, agents and log console start empty: no booked
# leave, no tickets, no approvals, no log lines. Open browser tabs sign out on their next load.
# With a hosted ThunderID (compose.cloud.yaml), only the local services start over: consents and
# sign-in sessions live in the hosted ThunderID and stay.
set -e
cd "$(dirname "$0")"
docker compose down --volumes --remove-orphans
docker compose up -d --build --wait
port() { docker compose port "$1" "$2" | sed 's/.*://'; }
echo
echo "Reset done."
echo "  Portal       http://localhost:$(port portal 3000)"
echo "  Log console  http://localhost:$(port log-console 3100)"
if docker compose ps --services | grep -qx thunderid; then
  echo "  ThunderID    http://localhost:$(port thunderid 8090)/console"
fi
