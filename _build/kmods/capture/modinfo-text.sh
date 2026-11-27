# How the captures were made (not part of the build): run in a Debian 13 container (debian:trixie) with a
# directory mounted at /out. Installs kmod 34.2 and linux-image-amd64 (6.12.117+deb13-amd64), copies the
# kernel's modules.* files and writes modinfo's plain output of every module (mod/all.txt, mod/builtin.txt)
# and of its options (mod/opts.txt).
export DEBIAN_FRONTEND=noninteractive
apt-get -qq update >/dev/null; apt-get -qq install -y --no-install-recommends kmod linux-image-amd64 >/dev/null 2>&1
K=$(ls /lib/modules); echo "K=$K"; dpkg -l 'linux-image*' | grep ^ii
cd /out; mkdir -p mod; cp /lib/modules/$K/modules.builtin /lib/modules/$K/modules.alias /lib/modules/$K/modules.dep /lib/modules/$K/modules.softdep mod/ 2>/dev/null
cp /lib/modules/$K/modules.builtin.modinfo mod/
# every module by name
sed 's/:.*//' /lib/modules/$K/modules.dep | sed 's,.*/,,;s/\.ko.*//' > mod/names.txt
wc -l mod/names.txt /lib/modules/$K/modules.builtin
while read f; do n=$(modinfo -k $K -F name /lib/modules/$K/$f); echo "@@ $n"; modinfo -k $K $n 2>&1; echo "@rc $?"; done < <(sed 's/:.*//' /lib/modules/$K/modules.dep) > mod/all.txt
# builtins by name
while read f; do n=$(basename $f .ko | tr - _); echo "@@ $n"; modinfo -k $K $n 2>&1; echo "@rc $?"; done < /lib/modules/$K/modules.builtin > mod/builtin.txt
# option behaviours
G(){ echo "### $1"; shift; bash -c "$*" 2>&1; echo "@rc $?"; }
{
G noarg 'modinfo'
G name-dash 'modinfo -k '$K' kvm-amd | head -3'
G ext3 'modinfo -k '$K' ext3 | head -3'
G fsext4 'modinfo -k '$K' fs-ext4 | head -3'
G charmaj 'modinfo -k '$K' char-major-21-0 | head -3'
G sym 'modinfo -k '$K' symbol:jbd2_journal_start | head -3'
G unix 'modinfo -k '$K' unix'
G Fname-unix 'modinfo -k '$K' -F name unix'
G n-unix 'modinfo -k '$K' -n unix; echo rc=$?'
G p-sg 'modinfo -k '$K' -p sg'
G Fparm-sg 'modinfo -k '$K' -F parm sg'
G Fsig 'modinfo -k '$K' -F signature sg'
G zero 'modinfo -k '$K' -0 -F alias sg | od -c'
G zero-all 'modinfo -k '$K' -0 sg | od -c | head -12'
G zero-p 'modinfo -k '$K' -0 -p sg | od -c | head'
G a 'modinfo -k '$K' -a ccp'
G d 'modinfo -k '$K' -d ccp sg'
G l 'modinfo -k '$K' -l ccp sg'
G two 'modinfo -k '$K' sg veth'
G two-nos 'modinfo -k '$K' nosuch sg; echo; modinfo -k '$K' -F name sg nosuch veth'
G file 'modinfo /lib/modules/'$K'/kernel/drivers/net/veth.ko.xz | head -3'
G relfile 'cd /lib/modules/'$K'/kernel/drivers/net; modinfo ./veth.ko.xz | head -3; modinfo veth.ko.xz | head -3'
G badfile 'modinfo /etc/passwd; modinfo /nosuch.ko'
G kbad 'modinfo -k 1.2.3 sg'
G Fbad 'modinfo -k '$K' -F nosuch sg'
G Fupper 'modinfo -k '$K' -F Description sg'
G F-filename 'modinfo -k '$K' -F filename sg'
G bopt 'modinfo -b / -k '$K' -F name sg; modinfo -b /nosuch -k '$K' sg'
G bogus 'modinfo --bogus'
G bogus2 'modinfo -z sg'
G help 'modinfo --help'
G hshort 'modinfo -h'
G V 'modinfo -V'
G version 'modinfo --version'
G Fmissing 'modinfo -F'
G noarg-k 'modinfo -k '$K
G multialias 'modinfo -k '$K' -F name pci:v00008086d000010D3sv00008086sd0000A01Fbc02sc00i00'
G pcialias 'modinfo -k '$K' -F name "pci:v00001AF4d00001000sv00001AF4sd00000001bc02sc00i00"'
G builtin-p 'modinfo -k '$K' -p unix; modinfo -k '$K' -F parm printk | head'
G softdep 'modinfo -k '$K' -F softdep ext4 crc32c_generic; modinfo -k '$K' ext4 | grep -c .'
G field-eq 'modinfo -k '$K' --field=name sg; modinfo -k '$K' --field name sg'
G ascii 'modinfo -k '$K' -F author e1000e'
G noK 'modinfo sg | head -2'
G dashdash 'modinfo -k '$K' -- -F'
G empty 'modinfo -k '$K' ""'
} > mod/opts.txt
ls -la mod; uname -r
