#!/usr/bin/env bash
set -euo pipefail

# Corre na raiz do monorepo (este ficheiro vive em /scripts)
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "→ monorepo root: $ROOT_DIR"
echo "→ npm install (workspaces)"
npm install
