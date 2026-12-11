#!/bin/sh
# Usage: sh tools/set-supabase.sh https://YOURREF.supabase.co sb_publishable_xxxxxxxx
# Swaps the Supabase project URL + publishable key everywhere (src, site, api, vercel.json, _headers).
# It finds whatever URL and key are in the code right now, so it works on every run.
[ -z "$2" ] && echo "usage: sh tools/set-supabase.sh https://YOURREF.supabase.co sb_publishable_xxx" && exit 1
R="$(cd "$(dirname "$0")/.." && pwd)"
URL=$(printf %s "$1" | sed 's:/*$::'); KEY="$2"
OLDURL=$(grep -rhoE "https://[a-z0-9]{20}\.supabase\.co" "$R/src/js/core.js" "$R/src/js/shop.js" 2>/dev/null | head -1)
OLDKEY=$(grep -rhoE "sb_publishable_[A-Za-z0-9_-]+" "$R/src/js/core.js" "$R/src/js/shop.js" 2>/dev/null | head -1)
[ -z "$OLDURL" ] && OLDURL=$(grep -rhoE "https://[a-z0-9]{20}\.supabase\.co" "$R/src" | head -1)
[ -z "$OLDKEY" ] && OLDKEY=$(grep -rhoE "sb_publishable_[A-Za-z0-9_-]+" "$R/src" | head -1)
[ -z "$OLDURL" ] || [ -z "$OLDKEY" ] && echo "Could not find the current Supabase URL / key in src/." && exit 1
OLDHOST=${OLDURL#https://}; NEWHOST=${URL#https://}
grep -rlF -e "$OLDHOST" -e "$OLDKEY" "$R" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=tools | while read f; do
  sed -i "s|$OLDHOST|$NEWHOST|g; s|$OLDKEY|$KEY|g" "$f"; done
echo "Done. Supabase = $URL  (now run: npm run build)"
