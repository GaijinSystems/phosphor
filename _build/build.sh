#!/bin/sh
# Builds the generated files of the Debian machine from the sources in this directory, in podman:
#   machines/linux/groff.js           groff 1.23.0 (Debian's 1.23.0-9) and uchardet 0.0.8 as WebAssembly, and
#                                     groff-base's data files
#   machines/linux/kmods.js           what modinfo says of every module of the machine's kernel, and the symbols they export
#   machines/linux/tzdata.js          the time zone files of Debian's tzdata 2026f-0+deb13u1, built with zic as Debian builds them
#   machines/linux/manpages.js        the manual pages of the machine's packages, and man-db's index of them
#   machines/linux/games/nethack.js   NetHack 3.6.7, translated from C to JavaScript, and its data files
# Usage: sh _build/build.sh [--rmi]
#   --rmi  remove the container images this script builds when it is done (they are rebuilt next time)
# Needs podman and the network (the base images, and Debian's and Ubuntu's package snapshots, the first time).
set -eu
B=$(cd "$(dirname "$0")" && pwd)
R=$(dirname "$B")
V=phosphor-build-$$
PY=docker.io/library/python:3.12-alpine@sha256:c5ba3deef00c7758561a0f03c26f44f10589263d40e732b8748e0d1f38f6dd89
RMI=no; [ "${1:-}" = --rmi ] && RMI=yes
start=$(date +%s)
step(){ echo "== $* ($(( $(date +%s) - start ))s)"; }

step "container images"
for i in emscripten groff-data nethack tzdata; do
  podman build -q -t phosphor-build-$i -f "$B/containers/$i.Containerfile" "$B/containers" >/dev/null
done
podman pull -q $PY >/dev/null

podman volume create $V >/dev/null
cleanup(){
  podman volume rm -f $V >/dev/null 2>&1 || true
  if [ $RMI = yes ]; then podman rmi phosphor-build-emscripten phosphor-build-groff-data phosphor-build-nethack phosphor-build-tzdata >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT
run(){ m=$1; shift; podman run --rm --network=none -v $V:$m "$@"; }  # the work volume at $1

step "groff and uchardet as WebAssembly"
run /src -e SOURCE_DATE_EPOCH=1689120000 -v "$B/groff:/in/groff:ro" -v "$B/uchardet:/in/uchardet:ro" \
  phosphor-build-emscripten sh /in/groff/em.sh
step "groff's data files, as Debian builds them"
run /src -e SOURCE_DATE_EPOCH=1689120000 -v "$B/groff:/in/groff:ro" phosphor-build-groff-data sh /in/groff/data.sh
step "groff.js"
run /src -v "$B/groff:/g:ro" $PY python3 -I /g/mkarch.py /src/em-out /src/deb-root /g/groff.tpl.js /src/groff.js

step "kmods.js"
run /src -v "$B/kmods:/k:ro" $PY sh -c 'mkdir -p /src/kmods && python3 -I /k/enc.py /k /src/kmods'

step "the time zone files, as Debian builds tzdata, and tzdata.js"
run /src -v "$B/tzdata:/in:ro" phosphor-build-tzdata sh /in/zic.sh
run /src -v "$B/tzdata:/t:ro" $PY sh -c 'mkdir -p /src/tz && python3 -I /t/enc.py /src/zoneinfo /src/tz'

step "manpages.js"
run /src -v "$B/manpages:/m:ro" $PY sh -c 'mkdir -p /src/man && python3 -I /m/enc.py /m /src/man'

step "NetHack: data files, translation, nethack.js"
run /out -e SOURCE_DATE_EPOCH=1793925249 -v "$B/nethack/NetHack-3.6.7:/src:ro" -v "$B/nethack/port:/nh:ro" \
  -v "$B/nethack/patches:/patches:ro" phosphor-build-nethack sh /nh/build.sh

step "copying the files into machines/linux"
run /src -v "$R/machines/linux:/dst" $PY sh -c 'cp /src/groff.js /src/kmods/kmods.js /src/tz/tzdata.js /src/man/manpages.js /dst/ && cp /src/nethack.js /dst/games/'
ls -l "$R/machines/linux/groff.js" "$R/machines/linux/kmods.js" "$R/machines/linux/tzdata.js" "$R/machines/linux/manpages.js" "$R/machines/linux/games/nethack.js"
step "done"
