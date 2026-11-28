/* PHOSPHOR-9 terminal: machine "linux", the manual pages of trixie's packages that the machine has (/usr/share/man/man*, the C
   locale's), the links update-alternatives makes to them, and man-db 2.13.1's index of them (what mandb puts in
   /var/cache/man/index.db), for man, whatis and apropos (mandb.js). Loaded when one of them first runs.
   The pages are the packages' own (each package's at the version the machine lists), kept as their roff sources; each is under
   its package's licence, given in /usr/share/doc/<package>/copyright on the machine. The sources, how they were captured and
   the build are in this project's examples/linux/_build directory (examples/linux/_build/build.sh makes this file).
   The rest: Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   Z below: one archive, raw deflate in base64: a JSON head ({files: [[path, size]...], links: [[path, target]...], index: its
   length in bytes}), a newline, the index (rows of key, name, extension, section, kind, pointer and description, tab-separated),
   then the pages' bytes one after another. Paths are under /usr/share/man. */
Phosphor.setup(function(P){
'use strict';
var T=null;
P.debian.manpages=function(){ /* a promise of {files: path -> bytes, links: path -> target, index: [rows]} */
  if(T)return T;
  var b=atob(Z),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  return T=new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function(buf){
    var x=new Uint8Array(buf),nl=x.indexOf(10),TD=new TextDecoder(),h=JSON.parse(TD.decode(x.subarray(0,nl))),off=nl+1,F=Object.create(null),L=Object.create(null);
    var idx=TD.decode(x.subarray(off,off+h.index)).split('\n').map(function(r){r=r.split('\t');return {key:r[0],name:r[1],ext:r[2],sec:r[3],id:r[4],ptr:r[5],what:r[6]}});
    off+=h.index;
    h.files.forEach(function(f){F[f[0]]=x.subarray(off,off+f[1]);off+=f[1]});
    h.links.forEach(function(l){L[l[0]]=l[1]});
    return {files:F,links:L,index:idx};
  });
};
var Z='@@Z@@';
});
