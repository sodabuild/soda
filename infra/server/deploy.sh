#!/usr/bin/env bash
# Pull-based deploy for sodalabs.org on Derek's server.
#
# Cron runs this every minute (see README.md). When origin/main has a new
# commit, it resets the clone to it and runs `docker compose up -d --build`.
# Docker only rebuilds images whose inputs changed, and a failed build leaves
# the running containers as they were.
#
# Each commit is tried once. A failed commit is not retried every minute; the
# next push to main triggers the next attempt.
set -euo pipefail

# git reset below can rewrite this file while bash still reads it, so run a
# private copy instead.
if [[ -z "${SODA_DEPLOY_COPY:-}" ]]; then
  copy="$(mktemp /tmp/soda-deploy.XXXXXX)"
  cp "$0" "$copy"
  SODA_DEPLOY_COPY=1 exec bash "$copy" "$@"
fi
trap 'rm -f "$0"' EXIT

REPO=/srv/projects/soda
DIR="$REPO/infra/server"
STATE_DIR=/mnt/Storage1/app-data/soda/deploy
LOG="$STATE_DIR/deploy.log"
STATE="$STATE_DIR/last-commit"
mkdir -p "$STATE_DIR"

log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" >>"$LOG"; }

cd "$REPO"
git fetch -q origin main
target="$(git rev-parse origin/main)"
last="$(cut -d' ' -f1 "$STATE" 2>/dev/null || true)"
[[ "$target" == "$last" && "${1:-}" != "--force" ]] && exit 0

log "deploy ${target:0:7} ($(git log -1 --format=%s "$target"))"
git reset -q --hard "$target"

cd "$DIR"
# The tunnel config is not in git (it holds the tunnel id). Rebuild it from
# the example, so new hostnames in the example reach the running tunnel.
tunnel_restart=0
if [[ -f tunnel/config.yml ]]; then
  id="$(awk '/^tunnel:/{print $2}' tunnel/config.yml)"
  new="$(sed "s/<tunnel-id>/$id/" tunnel/config.yml.example)"
  if [[ "$new" != "$(cat tunnel/config.yml)" ]]; then
    printf '%s\n' "$new" >tunnel/config.yml
    tunnel_restart=1
  fi
fi

# Our image ids before the build, so the ones a rebuild replaces can go.
images="soda-web:local soda-docs:local soda-alpenglow-node:agave-4.3.2"
old_ids="$(for i in $images; do docker image inspect -f '{{.Id}}' "$i" 2>/dev/null || true; done)"

if ! docker compose up -d --build --remove-orphans >>"$LOG" 2>&1; then
  log "FAILED: docker compose up (the previous containers keep running)"
  echo "$target failed" >"$STATE"
  exit 1
fi
[[ "$tunnel_restart" == 1 ]] && docker compose restart tunnel >>"$LOG" 2>&1 && log "tunnel config changed, tunnel restarted"

# Wait for every container with a health check to be healthy.
for _ in $(seq 1 60); do
  bad="$(docker compose ps --format '{{.Name}} {{.Health}}' | awk '$2!="" && $2!="healthy"')"
  [[ -z "$bad" ]] && break
  sleep 5
done
if [[ -n "$bad" ]]; then
  log "FAILED: not healthy after 5 minutes: $bad"
  echo "$target failed" >"$STATE"
  exit 1
fi

# Remove only our replaced images. `docker image rm` refuses an image that a
# container still uses, so this cannot touch anything running.
for id in $old_ids; do
  in_use=0
  for i in $images; do [[ "$(docker image inspect -f '{{.Id}}' "$i" 2>/dev/null)" == "$id" ]] && in_use=1; done
  [[ "$in_use" == 0 ]] && docker image rm "$id" >/dev/null 2>&1 || true
done
echo "$target ok" >"$STATE"
log "ok ${target:0:7}"
# Keep the log short.
tail -n 2000 "$LOG" >"$LOG.tmp" && mv "$LOG.tmp" "$LOG"
