#!/bin/sh
# groff's data files, built and installed as Debian's groff-base package has them (debian/rules,
# debian/groff-base.install, .dirs and .links), run in the groff-data container:
#   /in/groff  ./ (read-only)    /src  the work area
# Writes /src/deb-root/{etc/groff,usr/lib/groff,usr/share/groff}.
set -e
cd /src
rm -rf native deb-root
mkdir native && cd native
cp -a /in/groff/groff-1.23.0 /in/groff/debian .
mv debian groff-1.23.0/
cd groff-1.23.0
sh /in/groff/patch.sh /in/groff . debian
find . -exec touch -h -d "@$SOURCE_DATE_EPOCH" {} +
export LC_ALL=C.UTF-8
autoreconf -f -i -I m4 > ../autoreconf.log 2>&1 || { tail ../autoreconf.log; exit 1; }
mkdir -p debian/build/lib && cd debian/build
# dh_auto_configure's options and debian/rules' own
../../configure --build=x86_64-linux-gnu --prefix=/usr --includedir='${prefix}/include' --mandir='${prefix}/share/man' \
  --infodir='${prefix}/share/info' --sysconfdir=/etc --localstatedir=/var --disable-option-checking --disable-silent-rules \
  --libdir='${prefix}/lib' --runstatedir=/run --disable-maintainer-mode --disable-dependency-tracking \
  --with-appdefdir=/etc/X11/app-defaults BASH_PROG=/bin/bash GREP=/bin/grep YACC='bison -y' PSPRINT=lpr PAGE=A4 \
  > ../../../configure.log 2>&1 || { tail -30 ../../../configure.log; exit 1; }
GROFF_NO_SGR=1 make -j2 extratmacdirs=/usr/share/groff/tmac docdir='${prefix}/share/doc/groff-base' > ../../../make.log 2>&1 || { tail -30 ../../../make.log; exit 1; }
make install DESTDIR=/src/native/inst docdir='${prefix}/share/doc/groff-base' INSTALL_INFO=: > ../../../install.log 2>&1 || { tail -30 ../../../install.log; exit 1; }
cd /src/native/groff-1.23.0
# groff-base's share of it: debian/groff-base.install (the lines for etc/groff and usr/share/groff), .dirs, .links
I=/src/native/inst; R=/src/deb-root; V=1.23.0
mkdir -p $R/etc/groff $R/usr/lib/groff/site-tmac $R/usr/share/groff/$V
sed -n "s|^usr/share/groff/\${env:UPSTREAM_VERSION}/|usr/share/groff/$V/|p" debian/groff-base.install | while read -r p; do
  mkdir -p "$R/$(dirname "$p")"; cp -a "$I/$p" "$R/$p"
done
cp -a $I/usr/share/groff/current $R/usr/share/groff/
cp -a $I/usr/share/groff/site-tmac/* $R/etc/groff/
ln -s /etc/groff $R/usr/share/groff/site-tmac
# execute_after_dh_install
cat debian/mandoc.local >> $R/etc/groff/man.local
cat debian/mandoc.local >> $R/etc/groff/mdoc.local
grep -rlZ '#! */usr/bin/env perl' $R | xargs -0r sed -i 's,\(#! *\)/usr/bin/env perl,\1/usr/bin/perl,'
find $R -type f | wc -l
