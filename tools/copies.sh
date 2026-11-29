#!/bin/sh
# Lists the copies of shared code: every file whose first line is a provenance header,
#   /* origin: <repo>:<path> @ <tag> */
# grouped by where it came from. A bug found in one copy may be in its siblings too: check each.
#   sh tools/copies.sh            every origin, and the copies of it
#   sh tools/copies.sh FILE       FILE's siblings (and its original, where that is still here), and how each differs from FILE
# Run from the repository's root. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
set -eu
origin(){ head -n 1 "$1" | sed -n 's#^/\* origin: \([^ ]*\) @ .* \*/$#\1#p'; } # repo:path; the tag may differ between copies
all(){ find examples live -type f \( -name '*.js' -o -name '*.css' \) -exec awk 'FNR==1{if(match($0,/^\/\* origin: [^ ]* @ .* \*\/$/)){o=$0;sub(/^\/\* origin: /,"",o);sub(/ @ .*/,"",o);print o "\t" FILENAME}nextfile}' {} + 2>/dev/null | sort; }
if [ $# -eq 0 ]; then
  all | awk -F '\t' '$1!=last{print $1; last=$1} {print "  " $2}'
  exit 0
fi
set -- "${1#./}"
o=$(origin "$1")
[ -n "$o" ] || { echo "$1: no origin line" >&2; exit 1; }
echo "$1: $(head -n 1 "$1")"
show(){ if d=$(diff "$2" "$3"); then echo "  $1: the same"; else echo "  $1: differs"; printf '%s\n' "$d" | sed 's/^/    /'; fi; } # label, a, b
p=${o#phosphor:} # a copy of an example's file still in this repository: the original has no origin line, so it is compared here
case $p in examples/*) # (without the copy's line). A copy of part of a file (one origin line, then the part) differs in the rest, as expected
  if [ "$p" != "$o" ] && [ -f "$p" ] && [ "$p" != "$1" ]; then tail -n +2 "$1" > "${TMPDIR:-/tmp}/copies.$$"; show "$p (the original)" "${TMPDIR:-/tmp}/copies.$$" "$p"; rm -f "${TMPDIR:-/tmp}/copies.$$"; fi;;
esac
all | O="$o" ME="$1" awk -F '\t' '$1==ENVIRON["O"] && $2!=ENVIRON["ME"] {print $2}' | while IFS= read -r f; do show "$f" "$1" "$f"; done
