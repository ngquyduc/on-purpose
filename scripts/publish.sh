#!/usr/bin/env bash
# Usage: scripts/publish.sh [build|upload|publish|status|all]
# Needs store/cws.env (see store/cws.env.example) and gcloud signed in as the
# account that owns the Google Cloud project. No key file is used: gcloud
# impersonates the service account and prints a short-lived token.
set -euo pipefail

cd "$(dirname "$0")/.."

version=$(python3 -c 'import json;print(json.load(open("manifest.json"))["version"])')
zip="dist/on-purpose-$version.zip"
files=(manifest.json background.js content.js sites.js rulesets.js
  popup.html popup.css popup.js blocked.html blocked.css blocked.js icons rules _locales)

build() {
  mkdir -p dist
  rm -f "$zip"
  zip -qrX "$zip" "${files[@]}" -x '*.DS_Store'
  echo "Built $zip"
}

load_config() {
  # shellcheck source=/dev/null
  source store/cws.env
  : "${CWS_PUBLISHER_ID:?set in store/cws.env}"
  : "${CWS_ITEM_ID:?set in store/cws.env}"
  : "${CWS_SERVICE_ACCOUNT:?set in store/cws.env}"
  item="publishers/$CWS_PUBLISHER_ID/items/$CWS_ITEM_ID"
  token=$(gcloud auth print-access-token \
    --impersonate-service-account="$CWS_SERVICE_ACCOUNT" \
    --scopes=https://www.googleapis.com/auth/chromewebstore 2>/dev/null)
}

api() {
  curl -sS --fail-with-body -H "Authorization: Bearer $token" "$@"
  echo
}

upload() {
  [ -f "$zip" ] || build
  echo "Uploading $zip"
  api -X POST -T "$zip" \
    "https://chromewebstore.googleapis.com/upload/v2/$item:upload"
}

publish() {
  echo "Submitting for review"
  api -X POST -H 'Content-Type: application/json' -d '{}' \
    "https://chromewebstore.googleapis.com/v2/$item:publish"
}

status() {
  api "https://chromewebstore.googleapis.com/v2/$item:fetchStatus"
}

case "${1:-all}" in
  build) build ;;
  upload) load_config; upload ;;
  publish) load_config; publish ;;
  status) load_config; status ;;
  all) build; load_config; upload; publish ;;
  *) echo "Usage: $0 [build|upload|publish|status|all]" >&2; exit 1 ;;
esac
