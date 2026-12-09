#!/bin/sh
# Usage: sh tools/set-domain.sh https://your-domain.in
# Replaces the __SITE_URL__ placeholder (canonical, share-image and sitemap URLs) everywhere in site/.
[ -z "$1" ] && echo "usage: sh tools/set-domain.sh https://your-domain.in" && exit 1
U=$(printf %s "$1" | sed 's:/*$::')
grep -rl '__SITE_URL__' "$(dirname "$0")/../site" | while read f; do sed -i "s|__SITE_URL__|$U|g" "$f"; done
echo "Done: $U"
