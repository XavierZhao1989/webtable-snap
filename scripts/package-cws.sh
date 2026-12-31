#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

pnpm test
pnpm build

VERSION="$(node -p "require('./dist/manifest.json').version")"
ZIP_NAME="webtable-snap-v${VERSION}.zip"
ZIP_PATH="${ROOT}/${ZIP_NAME}"

rm -f "$ZIP_PATH"
(
  cd "$ROOT/dist"
  zip -r -X "$ZIP_PATH" . -x "*.DS_Store" "*.map"
)

echo "=== Package Contents: ${ZIP_NAME} ==="
unzip -l "$ZIP_PATH"

# Verify required root-level files exist and no forbidden files leaked in
for req in "manifest.json" "popup.html" "content.js" "icons/icon16.png" "icons/icon48.png" "icons/icon128.png"; do
  if ! unzip -Z1 "$ZIP_PATH" | grep -Fxq "$req"; then
    echo "ERROR: Missing required file in ZIP root: $req" >&2
    exit 1
  fi
done

if unzip -Z1 "$ZIP_PATH" | grep -Eq '(\.map$|\.DS_Store$|^store-assets/|^node_modules/|^tests/|^LAUNCH-CHECKLIST\.md$)'; then
  echo "ERROR: Forbidden file detected in ZIP archive" >&2
  exit 1
fi

echo "Verified CWS package ready: ${ZIP_PATH}"
