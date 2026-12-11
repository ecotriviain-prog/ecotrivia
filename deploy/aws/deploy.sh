#!/usr/bin/env bash
# Deploy EcoTrivia to the AWS server: copy the code, rebuild, restart.
#
#   deploy/aws/deploy.sh            # from the repository root on your Mac
#
# Sends the files git knows about (committed + new, not ignored), so .env files, keys and
# node_modules never leave this Mac. The 3D-store source (virtual-store-3d/) isn't needed on the server.
set -euo pipefail

HOST="${ECOTRIVIA_HOST:-ubuntu@54.253.47.128}"
KEY="${ECOTRIVIA_KEY:-.secrets/ecotrivia-aws.pem}"
APP_DIR=/opt/ecotrivia/app

cd "$(git rev-parse --show-toplevel)"
SSH=(ssh -i "$KEY" -o BatchMode=yes "$HOST")

echo "→ type-checking the storefront (the server build skips this)"
yarn workspace @ecotrivia/frontend exec tsc --noEmit

echo "→ copying code to $HOST:$APP_DIR"
git ls-files -co --exclude-standard -z \
  | grep -zv '^virtual-store-3d/' \
  | tar --null -czf - -T - \
  | "${SSH[@]}" "set -e; sudo mkdir -p $APP_DIR && sudo chown \$USER $APP_DIR; \
      find $APP_DIR -mindepth 1 -maxdepth 1 -exec rm -rf {} +; tar -xzf - -C $APP_DIR"

echo "→ building and restarting (a few minutes the first time)"
# One image at a time: building both at once runs a 2 GB server out of memory.
"${SSH[@]}" "set -e; cd $APP_DIR; dc() { docker compose --env-file /opt/ecotrivia/web.env -f deploy/aws/compose.yaml \"\$@\"; }; \
  dc build api; dc build web; dc up -d --remove-orphans; docker image prune -f >/dev/null; dc ps"
