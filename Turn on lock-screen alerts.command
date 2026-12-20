#!/bin/bash
# THE FUNCTION: installs the push server (Cloud Function) and the database rules on the
# generations-game Firebase project. Double-click to run. You'll sign in to Google once.
cd "$(dirname "$0")"
# use a cache folder of our own (the default ~/.npm on this Mac has admin-owned files)
export npm_config_cache="$HOME/.function-npm-cache"
mkdir -p "$npm_config_cache"
echo ""
echo "=== The Function: turning on lock-screen alerts ==="
if ! command -v node >/dev/null 2>&1; then
  echo "First, install Node.js: click the big LTS button on the page that just opened, install it,"
  echo "then double-click this file again."
  open "https://nodejs.org/en/download"
  read -p "Press Return to close." _; exit 1
fi
echo "1/3 Getting the push server ready..."
(cd functions && npm install --omit=dev --no-audit --no-fund) || { read -p "That didn't work. Press Return to close." _; exit 1; }
# answer the CLI's one-time "share usage data?" question ahead of time (no), so nothing needs typing
mkdir -p "$HOME/.config/configstore"
[ -f "$HOME/.config/configstore/firebase-tools.json" ] || echo '{"usage": false}' > "$HOME/.config/configstore/firebase-tools.json"
echo "2/3 Signing in to Google (a browser window opens; pick the account that owns generations-game)..."
npx --yes firebase-tools@13 login || { read -p "Sign-in didn't finish. Press Return to close." _; exit 1; }
echo "3/3 Installing the push server and the database rules..."
npx --yes firebase-tools@13 deploy --only functions,database --project generations-game --force
echo ""
echo "All done if you see 'Deploy complete!' above."
read -p "Press Return to close." _
