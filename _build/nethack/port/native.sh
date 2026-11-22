#!/bin/sh
# The native build of NetHack 3.6.7 (tty only), run in the nethack container:
#   /src  the NetHack-3.6.7 tree as released (read-only)   /nh  this directory   /patches  ../patches   /out  output
# Builds makedefs, lev_comp, dgn_comp and dlb, and with them the data files (nhdat, license, symbols, sysconf)
# the way `make install` does, into /out/inst. makedefs also writes the generated headers and vis_tab.c the
# translation needs (onames.h, pm.h, date.h, vis_tab.c).
set -e
B=/out/b
rm -rf $B /out/inst /out/compat
cp -r /src $B
cd $B
# no compression of save files: the browser has no gzip to run (config.h would default to compress(1))
patch -p1 -s < /patches/no-compress.patch
sh sys/unix/setup.sh sys/unix/hints/linux >/dev/null
# no yacc/lex here: the generated parsers the source ships with
cp sys/share/lev_yacc.c sys/share/lev_lex.c sys/share/dgn_yacc.c sys/share/dgn_lex.c util/
cp sys/share/lev_comp.h sys/share/dgn_comp.h include/
touch util/*_yacc.c util/*_lex.c include/*_comp.h
mkdir -p /out/compat
echo '/* unixtty.c only #undefs delay_output after it */' > /out/compat/curses.h
for m in Makefile src/Makefile util/Makefile dat/Makefile doc/Makefile; do
  sed -i -e 's#^PREFIX=.*#PREFIX=/out/inst#' \
         -e '/CURSES_GRAPHICS/d' -e '/-DCOMPRESS/d' \
         -e 's#^CFLAGS=-g -O #CFLAGS=-g -O -I/out/compat #' \
         -e 's#^WINSRC = .*#WINSRC = $(WINTTYSRC)#' \
         -e 's#^WINOBJ = .*#WINOBJ = $(WINTTYOBJ) fakecap.o#' \
         -e 's#^WINLIB = .*#WINLIB =#' -e 's#^WINTTYLIB=.*#WINTTYLIB=#' \
         -e 's#^CHOWN=.*#CHOWN=true#' -e 's#^CHGRP=.*#CHGRP=true#' $m
done
cp /nh/fakecap.c src/fakecap.c
# makedefs dates the build from the clock (date.h: the version line, "last build ..."): the clock is held at
# SOURCE_DATE_EPOCH, the time of the build this file was first made from, with TZ=UTC as in a container
TZ=UTC faketime -f "$(date -u -d @$SOURCE_DATE_EPOCH "+%Y-%m-%d %H:%M:%S")" make -s nethack recover bogusmon data engrave epitaph oracles options quest.dat rumors dungeon spec_levs check-dlb >/out/make.log 2>&1 || { tail -40 /out/make.log; exit 1; }
make -s install >>/out/make.log 2>&1 || { tail -40 /out/make.log; exit 1; }
ls -la /out/inst/games/lib/nethackdir
