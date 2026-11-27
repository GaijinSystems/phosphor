#!/bin/sh
# NetHack's part of the build, run in the nethack container: /src the release, /nh this directory,
# /patches ../patches, /out the work area. Writes /out/nethack.js.
set -e
sh /nh/native.sh
sh /nh/pp.sh
mkdir -p /out/js
cd /out/pp
node --stack-size=8000 /nh/c2js/c2js.js /out/js/core.js /out/js/data.bin $(ls *.i | grep -v "^vis_tab") vis_tab.i
node /nh/assemble.js /out/nethack.js
