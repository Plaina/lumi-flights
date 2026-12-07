#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "→ monorepo root: $ROOT_DIR"
echo "→ building @lumi-flights/bff"
npm run build -w @lumi-flights/bff
