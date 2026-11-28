#!/bin/sh
# How the manual pages here were captured (not part of the build). From the repository's root:
#   sh examples/linux/_build/manpages/capture/capture.sh
# In a Debian 13 container: every package the machine has (packages.list, name=version), downloaded at that version from
# deb.debian.org, or from snapshot.debian.org on 15 Nov 2026 for those the archive has since replaced; the manual pages
# each ships under /usr/share/man/man* (the C locale's: the machine has no other), the links update-alternatives makes
# to them (alternatives.txt: the link, the alternative's name, the page the machine's choice points to), and man-db
# 2.13.1's index of them (mandb, then accessdb). Writes ../man/, ../links.txt, ../files.txt, ../packages.txt and
# ../index.txt. Needs podman and the network; sends nothing but the package requests.
set -eu
C=$(cd "$(dirname "$0")" && pwd)
M=$(dirname "$C")
V=phosphor-manpages-$$
IMG=docker.io/library/debian:trixie-slim
podman volume create $V >/dev/null
trap 'podman volume rm -f $V >/dev/null 2>&1 || true' EXIT
rm -rf "$M/man"; mkdir -p "$M/man"
podman run --rm -v $V:/w -v "$C:/c:ro" -v "$M:/o" $IMG sh -eu -c '
export DEBIAN_FRONTEND=noninteractive
rm -f /etc/dpkg/dpkg.cfg.d/docker   # the image leaves out /usr/share/man; the machine has it
src(){ # $1: the archive, or a snapshot date
  if [ "$1" = now ]; then a=http://deb.debian.org/debian; s=http://deb.debian.org/debian-security; o=""
  else a=http://snapshot.debian.org/archive/debian/$1; s=http://snapshot.debian.org/archive/debian-security/$1; o="Check-Valid-Until: no"; fi
  printf "Types: deb\nURIs: %s\nSuites: trixie trixie-updates\nComponents: main\nSigned-By: /usr/share/keyrings/debian-archive-keyring.gpg\n%s\n\nTypes: deb\nURIs: %s\nSuites: trixie-security\nComponents: main\nSigned-By: /usr/share/keyrings/debian-archive-keyring.gpg\n%s\n" \
    $a "$o" $s "$o" > /etc/apt/sources.list.d/debian.sources
  apt-get update -qq >/dev/null
}
mkdir -p /w/debs; cd /w/debs
src now; : > /w/left
while IFS== read p v; do apt-get download -qq "$p=$v" >/dev/null 2>&1 || echo "$p=$v" >> /w/left; done < /c/packages.list
src 20261115T000000Z; : > /w/left2
while IFS== read p v; do apt-get download -qq "$p=$v" >/dev/null 2>&1 || echo "$p=$v" >> /w/left2; done < /w/left
[ -s /w/left2 ] && { echo "not found:"; cat /w/left2; exit 1; }
dpkg -i man-db_*.deb groff-base_*.deb less_*.deb bsdextrautils_*.deb libgdbm6t64_*.deb libpipeline1_*.deb libseccomp2_*.deb libuchardet0_*.deb >/w/dpkg.log 2>&1
rm -rf /usr/share/man; mkdir -p /usr/share/man; : > /w/files; : > /w/packages
for d in *.deb; do
  p=$(dpkg-deb -f $d Package); echo "$p $(dpkg-deb -f $d Version)" >> /w/packages
  rm -rf /w/x; mkdir /w/x; dpkg-deb -x $d /w/x
  [ -d /w/x/usr/share/man ] || continue
  cd /w/x/usr/share/man
  for m in man*; do [ -d "$m" ] || continue; find $m \( -type f -o -type l \) | sed "s|^|$p |" >> /w/files; mkdir -p /usr/share/man/$m; cp -a $m/. /usr/share/man/$m/; done
  cd /w/debs
done
while read link name target; do
  [ -e "$target" ] || continue
  ln -sf /etc/alternatives/$name "$link"; ln -sf "$target" /etc/alternatives/$name
done < /c/alternatives.txt
mandb -c -q 2>/dev/null || true
accessdb > /o/index.txt
sort /w/packages > /o/packages.txt; sort -k2 /w/files > /o/files.txt
# the pages as text: each file unpacked, without its .gz; the links listed
cd /usr/share/man; : > /o/links.txt
find . -path "./man*" -type l | sed "s|^\./||" | sort | while read l; do t=$(readlink "$l"); case $t in /etc/alternatives/*) t="$t => $(readlink $t)";; esac; echo "$l -> $t" >> /o/links.txt; done
find . -path "./man*" -type f | sed "s|^\./||" | sort | while read f; do
  case $f in *.gz) mkdir -p /o/man/$(dirname $f); zcat "$f" > /o/man/${f%.gz};; *) echo "not compressed: $f"; exit 1;; esac
done
'
echo "$(find "$M/man" -type f | wc -l) pages, $(wc -l < "$M/links.txt") links"
