#!/bin/sh
# patch.sh <this directory> <groff tree> [debian]: Debian's patches (debian/patches/series, in order), then,
# unless "debian" is given, this build's own (patches/): emscripten-pipeline.patch, the groff program handing
# its pipeline to the terminal; emscripten-shell.patch, troff's .sy and .pso run by the terminal's shell;
# makefile-in-extratmacdirs.patch, Debian's extratmacdirs.patch carried into
# the Makefile.in the release ships (Debian regenerates it with autoreconf).
set -e
cd "$2"
grep -v '^#' "$1/debian/patches/series" | while read -r p; do [ -n "$p" ] && patch -p1 -s --no-backup-if-mismatch < "$1/debian/patches/$p"; done
[ "$3" = debian ] && exit 0
for p in emscripten-pipeline.patch emscripten-shell.patch makefile-in-extratmacdirs.patch; do patch -p1 -s --no-backup-if-mismatch < "$1/patches/$p"; done
