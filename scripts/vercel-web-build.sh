#!/usr/bin/env bash
set -euo pipefail

# Corre com Root Directory = apps/web na Vercel.
# Build release do Flutter Web → apps/web/build/web

WEB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../apps/web" && pwd)"
cd "$WEB_DIR"

FLUTTER_DIR="${FLUTTER_HOME:-$HOME/flutter}"
export PATH="$FLUTTER_DIR/bin:$PATH"

# URL do BFF em produção (override com BFF_BASE_URL nas env da Vercel do web)
BFF_URL="${BFF_BASE_URL:-https://lumi-flights.vercel.app}"

echo "→ building Flutter Web (release)"
echo "→ BFF_BASE_URL=$BFF_URL"

flutter build web --release \
  --dart-define="BFF_BASE_URL=$BFF_URL"

echo "→ output: $WEB_DIR/build/web"
ls -la build/web | head -n 20
