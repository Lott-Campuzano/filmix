#!/usr/bin/env sh
# Filmix · servidor local
# Uso: ./serve.sh [puerto]
set -eu
cd "$(dirname "$0")"
PORT="${1:-8080}"
echo "Filmix en http://localhost:$PORT"
echo "Ctrl+C para detener."
python3 -m http.server "$PORT"
