# How modules.symbols was captured (not part of the build): run in a Debian 13 container (debian:trixie) with a
# directory mounted at /out. Installs kmod 34.2 and linux-image-amd64 (6.12.117+deb13-amd64) and copies the kernel's
# modules.symbols (the symbols the modules export, which modinfo looks up for symbol:NAME).
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null; apt-get -qq install -y --no-install-recommends kmod linux-image-amd64 >/dev/null 2>&1
K=$(ls /lib/modules); echo "K=$K"
cp /lib/modules/$K/modules.symbols /out/
