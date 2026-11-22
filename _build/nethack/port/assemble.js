// node assemble.js <out.js>: the shipped game file. Run in the container with /nh, /out (out/nethack) and
// /src (the NetHack-3.6.7 source as released, for the patch at the end of the file).
var fs=require('fs'),zlib=require('zlib'),path=require('path'),cp=require('child_process');
var out=process.argv[2],B='/out/ppsrc',I='/out/inst/games/lib/nethackdir',U='/src';
function rd(f){return fs.readFileSync(f,'utf8')}
// text going inside a block comment: every star-slash written star-backslash-slash
function uncomment(s){return s.replace(/\*\//g,'*\\/')}
// the files the translation was compiled from, from the preprocessor's line markers
var srcs=fs.readdirSync('/out/pp').filter(function(f){return /\.i$/.test(f)}).map(function(f){return f.replace(/\.i$/,'')}).sort();
var used={};
srcs.forEach(function(n){
  var re=/^# \d+ "([^"<]+)"/gm,s=rd('/out/pp/'+n+'.i'),m;
  while((m=re.exec(s)))used[m[1]]=true;
});
var headers=Object.keys(used).filter(function(f){return /^include\/.*\.h$/.test(f)}).sort();
var libc=Object.keys(used).filter(function(f){return f.indexOf('/nh/libc/')===0}).map(function(f){return f.slice(4)}).sort();
// the notices at the top of every translated source file, header and data file, verbatim
var notes=[];
function notice(f,rel,isC,always){
  var top=rd(f).split('\n').slice(0,14),keep,a,b,i;
  if(rel==='src/isaac64.c')top=top.slice(0,4);
  else{ /* the copyright and "freely redistributed" lines and every line between them (a name that goes on) */
    for(a=-1,b=-1,i=0;i<top.length;i++)if(/copyright|freely redistributed/i.test(top[i])){if(a<0)a=i;b=i}
    top=a<0?[]:top.slice(a,b+1);
  }
  keep=top.map(function(l){return (isC?l.replace(/^\s*\/\*-?\s?/,'').replace(/\s*\*\/\s*$/,''):l.replace(/^#\s*/,'')).trimEnd()});
  if(!keep.length&&!always)return;
  notes.push(rel+':');
  keep.forEach(function(l){notes.push('    '+l)});
}
srcs.forEach(function(n){
  var f=['src','sys/share','sys/unix','win/tty'].map(function(d){return B+'/'+d+'/'+n+'.c'}).filter(fs.existsSync)[0];
  if(!f)return;
  if(n==='fakecap'){notes.push('src/fakecap.c (this port\'s fixed termcap: no notice)');return}
  notice(f,path.relative(B,f),true,true);
});
notes.push('','The headers they include:');
headers.forEach(function(h){notice(B+'/'+h,h,true,false)});
notes.push('','The data files nhdat, symbols and the rest are built from, and the sysconf file:');
fs.readdirSync(B+'/dat').sort().forEach(function(n){
  if(n==='license'||n==='GENFILES'||!fs.statSync(B+'/dat/'+n).isFile())return;
  notice(B+'/dat/'+n,'dat/'+n,false,false);
});
notice(B+'/sys/unix/sysconf','sys/unix/sysconf',false,true);
// the corresponding source of the changes (licence paragraph 3): the patch against the released source,
// the port's own termcap and the C library headers the translation was compiled against
var patch=[];
Object.keys(used).filter(function(f){return /^(include|src|sys|win)\//.test(f)}).sort().forEach(function(f){
  if(!fs.existsSync(U+'/'+f))return; /* new: fakecap.c, below; or made by makedefs from the source (onames.h, pm.h, date.h, vis_tab.c) */
  var r=cp.spawnSync('diff',['-u','--label','a/'+f,'--label','b/'+f,U+'/'+f,B+'/'+f],{encoding:'latin1'});
  if(r.status===1)patch.push(r.stdout);else if(r.status!==0)throw new Error('diff '+f+': '+r.stderr);
});
var pp=rd('/nh/pp.sh'),flags=/^FL="(.*)"$/m.exec(pp)[1].replace(/\$DIR/g,/^DIR=(.*)$/m.exec(pp)[1]);
var appendix='\n/* The source of this port\'s changes to NetHack 3.6.7 (paragraph 3 of the licence above).\n'+
'   Inside this comment every star-slash of the files is written *\\/.\n\n'+
'   1. The patch against the released source (nethack-367-src.tgz) for the files the game is translated from.\n'+
'      Build settings: sys/unix/setup.sh sys/unix/hints/linux, with these changes to the Makefiles it makes: its\n'+
'      -DCOMPRESS (gzip) and CURSES_GRAPHICS removed (the tty interface only), and src/fakecap.c linked instead of a\n'+
'      termcap library. HACKDIR and SYSCF_FILE are Debian\'s /usr/lib/games/nethack and /etc/nethack/sysconf, given in\n'+
'      the flags every file is preprocessed with:\n'+
'      gcc '+flags+'\n'+
'      (-I/nh/libc: the headers in 3. below). onames.h, pm.h, date.h and vis_tab.c are made by makedefs as usual.\n\n'+
patch.join('')+'\n'+
'   2. src/fakecap.c, new: the fixed vt100 termcap the tty interface is linked with here.\n\n'+rd('/nh/fakecap.c')+'\n'+
'   3. The C library headers the source is preprocessed against, new (their functions are the JavaScript\n'+
'      C library at the top of this file).\n'+
libc.map(function(f){return '\n--- '+f+'\n'+rd('/nh/'+f)}).join('')+'*/\n';
appendix=appendix.slice(0,3)+uncomment(appendix.slice(3,-3))+appendix.slice(-3);
var license=uncomment(rd(I+'/license'));
var head='/* PHOSPHOR-9 terminal: the game nethack, NetHack 3.6.7, the version Debian 13 ships (nethack-console 3.6.7-1+b2),\n'+
'   built from the upstream source with its own Linux settings (sys/unix/hints/linux: DLB, SYSCF, TIMED_DELAY, DUMPLOG)\n'+
'   for the tty, without its gzip of save files and without the curses interface.\n'+
'   Ported to JavaScript for this terminal: the C of NetHack 3.6.7 (nethack-367-src.tgz from nethack.org,\n'+
'   sha256 98cf67df6debf9668a61745aa84c09bcab362e5d33f5b944ec5155d44d2aacb2) translated mechanically, function by\n'+
'   function and keeping the C names, onto a C library, a fixed vt100 termcap and a small file system written here.\n'+
'   Changed files, 2026-11-05: every translated file (translated from C to JavaScript); in src/rnd.c, src/hacklib.c,\n'+
'   sys/unix/unixmain.c and include/extern.h the random seed is declared unsigned long long instead of unsigned long\n'+
'   (the same 64 bits, kept exact by the translation); in include/config.h the compression of save files is off;\n'+
'   and src/fakecap.c is new. The data files (nhdat, license, symbols, sysconf) are built from the same source by\n'+
'   its own makedefs, lev_comp, dgn_comp and dlb, and kept here compressed.\n'+
'   The C library, file system, vt100 and glue are new JavaScript written for this port, and are their own source.\n'+
'   The translated part is generated from the C files named below; its source is the 3.6.7 release plus the patch,\n'+
'   fakecap.c and C library headers in the comment at the end of this file (paragraph 3 of the licence below).\n'+
'   The release is at https://www.nethack.org/download/3.6.7/nethack-367-src.tgz and\n'+
'   https://github.com/NetHack/NetHack/tree/NetHack-3.6.7_Released. Pointing to it instead of shipping it is\n'+
'   allowed only for noncommercial distribution (paragraph 3b): a commercial distributor of this file must\n'+
'   ship the complete source, the release and the patch, alongside it.\n'+
'   The whole file keeps the notices of the files it was made from, and is distributed under the licence below.\n\n'+
notes.join('\n')+'\n\n'+license+'*/\n';
var parts=[['image',fs.readFileSync('/out/js/data.bin')],['nhdat',fs.readFileSync(I+'/nhdat')],['license',fs.readFileSync(I+'/license')],
  ['symbols',fs.readFileSync(I+'/symbols')],['sysconf',fs.readFileSync(I+'/sysconf')]];
var z=zlib.gzipSync(Buffer.concat(parts.map(function(p){return p[1]})),{level:9}).toString('base64');
var body="(function(P){\n'use strict';\n"+rd('/nh/rt.js')+'\n'+rd('/out/js/core.js')+'\n'+rd('/nh/glue-core.js')+'\n'+rd('/nh/term.js').replace(/if\(typeof module[^\n]*\n/,'')+'\n'+
  'var $PARTS='+JSON.stringify(parts.map(function(p){return [p[0],p[1].length]}))+';\nvar $Z="'+z+'";\n'+rd('/nh/glue-p.js')+'})(window.Phosphor);\n';
fs.writeFileSync(out,head+body+appendix);
console.log('wrote '+out+' '+(head.length+body.length+appendix.length)+' bytes (data '+z.length+', source appendix '+appendix.length+')');
