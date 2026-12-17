#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

ENGINE_DIR="${BDG_ENGINE_DIR:-$HOME/BDG_MASTER_ENGINE}"
cd "$ENGINE_DIR"

command -v node >/dev/null 2>&1 || { echo "BLOCKED: Node.js is not installed"; exit 10; }
node --version
npm test

if [[ ! -f .env ]]; then
  echo "BLOCKED: .env is missing. Copy .env.example to .env and configure verified feed + Telegram secrets."
  exit 11
fi

set -a
source ./.env
set +a

if [[ "${BDG_SOURCE_VERIFIED:-false}" != "true" ]]; then
  echo "BLOCKED: BDG_SOURCE_VERIFIED must remain false until the official public feed is technically verified."
  exit 12
fi
if [[ "${BDG_AUTO_POST:-false}" != "true" ]]; then
  echo "BLOCKED: Telegram auto-post is not enabled in the local secret configuration."
  exit 13
fi
if [[ -z "${TELEGRAM_BOT_TOKEN:-}" || -z "${BDG_RESULTS_FEED_URL:-}" ]]; then
  echo "BLOCKED: Telegram token or official feed URL is missing."
  exit 14
fi

exec npm start
