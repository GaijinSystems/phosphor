#!/bin/sh
# groff's programs as WebAssembly, run in the emscripten container:
#   /in/groff     ./ (groff-1.23.0, debian/, patches/)      /in/uchardet  ../uchardet
#   /src          the work area; the paths under it are the ones the programs were first built at
# Writes /src/em-out/<program>.js and .wasm for troff grotty grops tbl eqn pic preconv soelim groff.
set -e
P="troff grotty grops tbl eqn pic preconv soelim groff"
cd /src
rm -rf groff-1.23.0 uchardet-0.0.8 build-em uch-build uch-inst em-out
cp -a /in/groff/groff-1.23.0 /in/uchardet/uchardet-0.0.8 .
sh /in/groff/patch.sh /in/groff /src/groff-1.23.0
# one time for every file, so that make sees the generated files the release ships with as up to date
find groff-1.23.0 uchardet-0.0.8 -exec touch -h -d "@$SOURCE_DATE_EPOCH" {} +

# uchardet 0.0.8, the static library preconv is linked with
mkdir -p uch-build uch-inst/lib/pkgconfig uch-inst/include/uchardet
cd uch-build
emcmake cmake ../uchardet-0.0.8 -DCMAKE_BUILD_TYPE=MinSizeRel -DBUILD_SHARED_LIBS=OFF -DBUILD_BINARY=OFF \
  -DCMAKE_INSTALL_PREFIX=/src/uch-inst -DCMAKE_CXX_FLAGS=-Oz > cm.log 2>&1 || { tail cm.log; exit 1; }
emmake make -j2 libuchardet > mk.log 2>&1 || { tail mk.log; exit 1; }
cp src/libuchardet.a /src/uch-inst/lib/
cp ../uchardet-0.0.8/src/uchardet.h /src/uch-inst/include/uchardet/
cd /src

# groff, configured as Debian's build does (debian/rules) for what these programs see
mkdir -p build-em && cd build-em
emconfigure ../groff-1.23.0/configure UCHARDET_CFLAGS=-I/src/uch-inst/include UCHARDET_LIBS="-L/src/uch-inst/lib -luchardet" \
  --prefix=/usr --libdir=/usr/lib --with-appdefdir=/etc/X11/app-defaults --without-x --with-uchardet=yes \
  --disable-dependency-tracking PAGE=A4 BASH_PROG=/bin/bash GREP=/bin/grep CFLAGS="-Oz" CXXFLAGS="-Oz -std=gnu++98" \
  > conf.log 2>&1 || { tail -30 conf.log; exit 1; }
grep -i "uchardet" conf.log | tail -1
# The programs the terminal runs were built in two steps, and are rebuilt the same way: all but preconv
# against the C library's own headers (with only the gnulib headers uniwidth.h and unitypes.h made first),
# then gnulib's replacement headers made (BUILT_SOURCES; `make all` would also build the documentation)
# and preconv built with them. Without dependency tracking nothing already built is made again.
emmake make lib/uniwidth.h lib/unitypes.h > make0.log 2>&1
emmake make V=1 -j2 extratmacdirs=/usr/share/groff/tmac troff grotty grops tbl eqn pic soelim groff > make.log 2>&1 || { grep -E "error|Error" make.log | head; tail make.log; exit 1; }
printf '\nem-built: $(BUILT_SOURCES)\n' >> Makefile
emmake make -k em-built >> make0.log 2>&1 || true
emmake make V=1 extratmacdirs=/usr/share/groff/tmac preconv >> make.log 2>&1 || { grep -E "error|Error" make.log | head; tail make.log; exit 1; }

# link again, as modules the terminal loads and runs itself
F='-sMODULARIZE=1 -sENVIRONMENT=web -sEXIT_RUNTIME=1 -sFORCE_FILESYSTEM=1 -sALLOW_MEMORY_GROWTH=1 -sINVOKE_RUN=0 -sSTACK_SIZE=1048576 -sEXPORTED_RUNTIME_METHODS=FS,callMain,ENV -sDEFAULT_LIBRARY_FUNCS_TO_INCLUDE=$UTF8ToString'
mkdir -p /src/em-out
for prog in $P; do
  cmd=$(grep -E "^/emsdk.*(em\+\+|emcc).* -o $prog " make.log | tail -1)
  [ -n "$cmd" ] || { echo "no link command for $prog"; exit 1; }
  c=$(echo "$cmd" | sed "s| -o $prog | -o /src/em-out/$prog.js |")
  eval "$c $F -sEXPORT_NAME=G_$prog" 2>&1 | grep -v "^warning: Link with" | head -5
done
ls -l /src/em-out
