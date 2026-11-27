#!/bin/sh
# Lists the copies of shared code: every file whose first line is a provenance header,
#   /* origin: <repo>:<path> @ <tag> */
# grouped by where it came from. A bug found in one copy may be in its siblings too: check each.
#   sh tools/copies.sh            every origin, and the copies of it
#   sh tools/copies.sh FILE       FILE's siblings, and how each differs from FILE
# Run from the repository's root. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
set -eu
origin(){ head -n 1 "$1" | sed -n 's#^/\* origin: \([^ ]*\) @ .* \*/$#\1#p'; } # repo:path; the tag may differ between copies
all(){ find examples live -type f \( -name '*.js' -o -name '*.css' \) 2>/dev/null | sort | while read -r f; do
  o=$(origin "$f"); [ -n "$o" ] && printf '%s\t%s\n' "$o" "$f"; done | sort; }
if [ $# -eq 0 ]; then
  all | awk -F '\t' '$1!=last{print $1; last=$1} {print "  " $2}'
  exit 0
fi
o=$(origin "$1")
[ -n "$o" ] || { echo "$1: no origin line" >&2; exit 1; }
echo "$1: $(head -n 1 "$1")"
all | awk -F '\t' -v o="$o" -v me="$1" '$1==o && $2!=me {print $2}' | while read -r f; do
  if diff -q "$1" "$f" >/dev/null; then echo "  $f: the same"; else echo "  $f: differs"; diff "$1" "$f" | sed 's/^/    /'; fi
done
