#!/bin/sh
# Builds the time zone files as Debian's tzdata 2026f-0+deb13u1 does (debian/rules): Debian's patches, tzdata.zi from
# the sources with backzone for the zones of zone.tab, zic -b fat, links as symbolic links; then keeps the files the
# tzdata package installs (debian/tzdata.install), in /src/zoneinfo. Run in the tzdata image, with this directory at /in.
set -eu
rm -rf /src/tzwork /src/zoneinfo; cp -r /in/tzdata-2026f /src/tzwork; cd /src/tzwork
for p in $(cat /in/debian/patches/series); do patch -s -p1 < /in/debian/patches/$p; done
export LC_ALL=C
make -s AWK=gawk BACKWARD="backward" PACKRATDATA=backzone PACKRATLIST=zone.tab VERSION_DEPS= tzdata.zi leapseconds
/usr/sbin/zic -b fat -d /src/tzwork/gen -L /dev/null tzdata.zi
grep '^L ' tzdata.zi | while read L target name; do
  rel=$(realpath -m -s --relative-to="$(dirname /src/tzwork/gen/$name)" "/src/tzwork/gen/$target"); ln -sf "$rel" "/src/tzwork/gen/$name"
done
ln -s America/New_York gen/posixrules
mkdir -p /src/zoneinfo
grep '^usr/share/zoneinfo/' /in/debian/tzdata.install | sed 's,^usr/share/zoneinfo/,,' | while read f; do
  mkdir -p "/src/zoneinfo/$(dirname "$f")"; cp -a "gen/$f" "/src/zoneinfo/$f"
done
cp tzdata.zi /src/zoneinfo/
echo "zones: $(find /src/zoneinfo -type f | wc -l) files, $(find /src/zoneinfo -type l | wc -l) links"
