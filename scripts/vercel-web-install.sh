#!/usr/bin/env bash
set -euo pipefail

# Corre com Root Directory = apps/web na Vercel.
# Instala o Flutter SDK (stable) e faz pub get.

WEB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../apps/web" && pwd)"
cd "$WEB_DIR"

FLUTTER_DIR="${FLUTTER_HOME:-$HOME/flutter}"

echo "→ apps/web: $WEB_DIR"
echo "→ Flutter SDK: $FLUTTER_DIR"

if [ ! -x "$FLUTTER_DIR/bin/flutter" ]; then
  rm -rf "$FLUTTER_DIR"
  git clone https://github.com/flutter/flutter.git \
    --branch stable \
    --depth 1 \
    "$FLUTTER_DIR"
fi

export PATH="$FLUTTER_DIR/bin:$PATH"
flutter config --no-analytics
flutter config --enable-web
flutter --version
flutter pub get
