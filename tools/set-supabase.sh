#!/bin/sh
# Usage: sh tools/set-supabase.sh https://YOURREF.supabase.co sb_publishable_xxxxxxxx
# Swaps the Supabase project URL + publishable key everywhere (src, site, api, vercel.json, _headers).
[ -z "$2" ] && echo "usage: sh tools/set-supabase.sh https://YOURREF.supabase.co sb_publishable_xxx" && exit 1
R="$(cd "$(dirname "$0")/.." && pwd)"
URL=$(printf %s "$1" | sed 's:/*$::'); KEY="$2"
OLDURL="https://zmtpzdnwzqoswwvgbdbu.supabase.co"; OLDKEY="sb_publishable_ErzkbvB07oAlk-H7qgAlew_TyFXHvov"
grep -rlE "zmtpzdnwzqoswwvgbdbu|ErzkbvB07oAlk" "$R" --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=tools | while read f; do
  sed -i "s|$OLDURL|$URL|g; s|$OLDKEY|$KEY|g" "$f"; done
echo "Done. Supabase = $URL"
