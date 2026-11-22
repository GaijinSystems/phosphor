#!/bin/sh
# Preprocess the game's C for the translator, in the nethack container (/out/b is the native build tree,
# which has the generated headers and vis_tab.c; /nh holds libc/ and fakecap.c; /patches ../patches).
# The one source change: the 64-bit random seed is carried as `unsigned long long`, which the
# translation keeps exact (BigInt), instead of `unsigned long`, which it carries as a double.
set -e
rm -rf /out/ppsrc /out/pp; mkdir -p /out/pp
cp -r /out/b /out/ppsrc
cd /out/ppsrc
patch -p1 -s < /patches/seed-64bit.patch
grep -c "unsigned long long" include/extern.h src/rnd.c src/hacklib.c sys/unix/unixmain.c
cp /nh/fakecap.c src/fakecap.c
DIR=/usr/lib/games/nethack
FL="-E -undef -D__linux__ -nostdinc -I/nh/libc -Iinclude -DNOTPARMDECL -DDLB -DSYSCF -DSYSCF_FILE=\"/etc/nethack/sysconf\" -DSECURE -DTIMED_DELAY -DHACKDIR=\"$DIR\" -DDUMPLOG -DCONFIG_ERROR_SECURE=FALSE"
SRCS=$(sed -n '/^HACKCSRC/,/^$/p' src/Makefile | sed 's/HACKCSRC =//;s/\\//g')
for f in $SRCS vis_tab.c fakecap.c; do gcc $FL src/$f -o /out/pp/${f%.c}.i; done
for f in sys/share/posixregex.c sys/share/ioctl.c sys/share/unixtty.c sys/unix/unixmain.c sys/unix/unixunix.c sys/unix/unixres.c \
         win/tty/getline.c win/tty/termcap.c win/tty/topl.c win/tty/wintty.c; do
  b=$(basename $f .c); gcc $FL -c $f -o /out/pp/$b.i
done
ls /out/pp | wc -l
