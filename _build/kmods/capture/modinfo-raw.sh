# How the captures were made (not part of the build): as modinfo-text.sh, after it; writes modinfo -0 of every
# module with its raw parmtype entries (mod/all0.bin; totext.py turns it into ../modinfo.txt).
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null; apt-get -qq install -y --no-install-recommends kmod linux-image-amd64 >/dev/null 2>&1
K=$(ls /lib/modules)
cd /out/mod
for n in $(cat names.txt); do :; done
while read f; do n=$(modinfo -k $K -F name /lib/modules/$K/$f); printf '\001%s\002' "$n"; modinfo -k $K -0 $n; printf '\003'; modinfo -k $K -0 -F parmtype $n; done < <(sed 's/:.*//' /lib/modules/$K/modules.dep) > all0.bin
while read f; do n=$(basename $f .ko | tr - _); printf '\001%s\002' "$n"; modinfo -k $K -0 $n; printf '\003'; modinfo -k $K -0 -F parmtype $n; done < /lib/modules/$K/modules.builtin > builtin0.bin
ls -la all0.bin builtin0.bin
