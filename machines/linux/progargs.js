/* PHOSPHOR-9 terminal: machine "linux", what some of the programs that otherwise have only their first answers here (progs/*.js) do
   with the arguments a visitor is likely to give them, as they do on trixie: lsb-release 12.1's lsb_release, glibc 2.41's ldd and
   getconf, perl 5.40's shasum, gettext-base 0.23's envsubst, gettext and ngettext, util-linux 2.41's mountpoint, ncurses 6.5's tput
   (TERM=vt220), OpenSSL 3.5.7's version, digests and rand, and dpkg 1.22's dpkg-query (in commands.js). Their messages are the
   programs' own. ldd's lists are what ldd says of each program of the server; the addresses, as on the real system, change each time.
   Loaded with progs/*.js. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian,withCore=D.withCore;
function err(s){P.typeLine(D.progW?D.getoptName(s,D.progW.n,D.progW.w&&D.progW.w[0]):s,'err')} /* run by its path or a link: getopt's lines by argv[0] */
function st(n){P.queue(function(){P.status(n)})}
function say(L){if(L.length)P.say(L)}
function open(s){var L=P.lines(s);if(L.length)P.say(L)} /* text that may not end its line */
function fileBytes(x){var n=P.unread(P.find(x));if(!n||n.prot||n.type==='d')return {why:!n?'No such file or directory':n.type==='d'?'Is a directory':'Permission denied'};return {u:D.bytesOf(P.text(n))}}
function readIn(fn){var L=D.progIn||P.stdin();if(L){fn(L);return}P.input([],function(L){fn(L||[])})} /* a pipe's lines, or what is typed until ^D */
function stdinBytes(fn){readIn(function(L){fn(D.bytesOf(L))})}

/* ---------- lsb_release: /etc/os-release's, in the order -a gives them ---------- */
function lsb(a){
  var want={},short=false;
  for(var i=0;i<a.length;i++){var x=a[i];
    var L={'--all':'a','--id':'i','--description':'d','--release':'r','--codename':'c','--short':'s','--version':'v','--help':'h'}[x];
    if(L){x='-'+L}else if(/^--/.test(x)||x.charAt(0)!=='-'){err('lsb_release: '+(/^--/.test(x)?"unrecognized option '"+x+"'":"invalid option -- '"+x+"'"));st(2);return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='a'){want.i=want.d=want.r=want.c=true}else if(/[idrcv]/.test(c))want[c]=true;else if(c==='s')short=true;
      else if(c==='h'){P.exec('lsb_release --help');return}
      else{err("lsb_release: invalid option -- '"+c+"'");st(2);return}}
  }
  var R=[['i','Distributor ID','Debian'],['d','Description','Debian GNU/Linux 13 (trixie)'],['r','Release','13'],['c','Codename','trixie']],out=[];
  R.forEach(function(r){if(want[r[0]])out.push(short?r[2]:r[1]+':\t'+r[2])});
  say(out);
}

/* ---------- ldd: the libraries each program of the server is linked with ---------- */
var LDD=null;
function lddData(){ /* name -> list of lines, from the table below */
  if(LDD)return LDD;
  var T=LDDT;LDD={};
  Object.keys(T.P).forEach(function(d){T.P[d].split(' ').forEach(function(e){var k=e.lastIndexOf(':'),n=e.slice(0,k),v=e.slice(k+1);
    LDD[d+'/'+n]=v==='-'?0:v==='s'?1:v.split('.').map(function(h){return T.L[parseInt(h,16)]})})});
  return LDD;
}
var LSIZE={'libc.so.6':0x1f4000,'libm.so.6':0xdc000,'libstdc++.so.6':0x22d000,'libcrypto.so.3':0x5fe000,'libsystemd.so.0':0x10b000,'libapt-pkg.so.7.0':0x1b6000,
  'libssl.so.3':0xbd000,'libpython3.13.so.1.0':0x5a0000,'libkrb5.so.3':0xd8000,'libzstd.so.1':0xcc000,'libpcre2-8.so.0':0xaf000,'libgcc_s.so.1':0x24000};
function hex(n){return '0x'+n.toString(16).padStart(16,'0')}
function lddShow(L){ /* the lines with this run's addresses: linux-vdso high, ld.so two pages above it, the rest below in load order */
  var vdso=(0x700000000000+Math.floor(Math.random()*0xfffffff)*0x1000),at=vdso-0x40000-Math.floor(Math.random()*16)*0x1000;
  return L.map(function(l){
    if(/^linux-vdso/.test(l))return '\t'+l+' ('+hex(vdso)+')';
    if(/^\/lib64\//.test(l))return '\t'+l+' ('+hex(vdso+0x2000)+')';
    var so=l.split(' ')[0],sz=LSIZE[so]||0x9000+(P.hash(so,64)*0x1000);at-=sz;
    return '\t'+l+' ('+hex(at)+')';
  });
}
function ldd(a){
  var files=[],end=false;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(!end&&x==='--'){end=true;continue}
    if(!end&&/^-/.test(x)&&x!=='-'){
      if(/^(-d|-r|-u|-v|--data-relocs|--function-relocs|--unused|--verbose)$/.test(x))continue; /* taken; only the list is given */
      err("ldd: unrecognized option `"+x+"'");err("Try `ldd --help' for more information.");st(1);return}
    files.push(x);
  }
  if(!files.length){err('ldd: missing file arguments');err("Try `ldd --help' for more information.");st(1);return}
  var T=lddData(),rc=0,out=[];
  files.forEach(function(x){
    var nm=x.indexOf('/')<0?'./'+x:x,n=P.find(x);
    if(files.length>1)out.push(x+':');
    if(!n){P.say(out);out=[];err('ldd: '+nm+': No such file or directory');rc=1;return}
    if(n.type==='d'){P.say(out);out=[];err('ldd: '+nm+': not regular file');rc=1;return}
    if(n.prot||!P.may(n,'r')){P.say(out);out=[];err('ldd: error: you do not have read permission for `'+nm+"'");rc=1;return}
    var abs=P.pathOf(n).replace(/^\/(bin|sbin|lib|lib64)\//,'/usr/$1/'),v=T[abs];
    if(v===undefined&&/^\/usr\/lib\/x86_64-linux-gnu\/libc\.so\.6$/.test(abs))v=['/lib64/ld-linux-x86-64.so.2','linux-vdso.so.1'];
    if(v===1){out.push('\tstatically linked');return}
    if(!v){P.say(out);out=[];err('\tnot a dynamic executable');rc=1;return}
    out=out.concat(lddShow(v));
  });
  say(out);
  if(rc)st(rc);
}
/* captured with ldd on trixie, every package of this server installed: for each folder, name:lines (indices into L), - for a script,
   s for one statically linked */
var LDDT={"L":["linux-vdso.so.1","libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6","/lib64/ld-linux-x86-64.so.2","libmandb-2.13.1.so => /usr/lib/man-db/libmandb-2.13.1.so","libman-2.13.1.so => /usr/lib/man-db/libman-2.13.1.so","libgdbm.so.6 => /lib/x86_64-linux-gnu/libgdbm.so.6","libpipeline.so.1 => /lib/x86_64-linux-gnu/libpipeline.so.1","libseccomp.so.2 => /lib/x86_64-linux-gnu/libseccomp.so.2","libapt-private.so.0.0 => /lib/x86_64-linux-gnu/libapt-private.so.0.0","libapt-pkg.so.7.0 => /lib/x86_64-linux-gnu/libapt-pkg.so.7.0","libstdc++.so.6 => /lib/x86_64-linux-gnu/libstdc++.so.6","libgcc_s.so.1 => /lib/x86_64-linux-gnu/libgcc_s.so.1","libz.so.1 => /lib/x86_64-linux-gnu/libz.so.1","libbz2.so.1.0 => /lib/x86_64-linux-gnu/libbz2.so.1.0","liblzma.so.5 => /lib/x86_64-linux-gnu/liblzma.so.5","liblz4.so.1 => /lib/x86_64-linux-gnu/liblz4.so.1","libzstd.so.1 => /lib/x86_64-linux-gnu/libzstd.so.1","libudev.so.1 => /lib/x86_64-linux-gnu/libudev.so.1","libsystemd.so.0 => /lib/x86_64-linux-gnu/libsystemd.so.0","libcrypto.so.3 => /lib/x86_64-linux-gnu/libcrypto.so.3","libxxhash.so.0 => /lib/x86_64-linux-gnu/libxxhash.so.0","libm.so.6 => /lib/x86_64-linux-gnu/libm.so.6","libcap.so.2 => /lib/x86_64-linux-gnu/libcap.so.2","libdb-5.3.so => /lib/x86_64-linux-gnu/libdb-5.3.so","libtinfo.so.6 => /lib/x86_64-linux-gnu/libtinfo.so.6","liblockfile.so.1 => /lib/x86_64-linux-gnu/liblockfile.so.1","libbsd.so.0 => /lib/x86_64-linux-gnu/libbsd.so.0","libmd.so.0 => /lib/x86_64-linux-gnu/libmd.so.0","libsystemd-shared-257.so => /usr/lib/x86_64-linux-gnu/systemd/libsystemd-shared-257.so","libacl.so.1 => /lib/x86_64-linux-gnu/libacl.so.1","libblkid.so.1 => /lib/x86_64-linux-gnu/libblkid.so.1","libcrypt.so.1 => /lib/x86_64-linux-gnu/libcrypt.so.1","libmount.so.1 => /lib/x86_64-linux-gnu/libmount.so.1","libpam.so.0 => /lib/x86_64-linux-gnu/libpam.so.0","libselinux.so.1 => /lib/x86_64-linux-gnu/libselinux.so.1","libaudit.so.1 => /lib/x86_64-linux-gnu/libaudit.so.1","libpcre2-8.so.0 => /lib/x86_64-linux-gnu/libpcre2-8.so.0","libcap-ng.so.0 => /lib/x86_64-linux-gnu/libcap-ng.so.0","libresolv.so.2 => /lib/x86_64-linux-gnu/libresolv.so.2","libtic.so.6 => /lib/x86_64-linux-gnu/libtic.so.6","libe2p.so.2 => /lib/x86_64-linux-gnu/libe2p.so.2","libcom_err.so.2 => /lib/x86_64-linux-gnu/libcom_err.so.2","libpam_misc.so.0 => /lib/x86_64-linux-gnu/libpam_misc.so.0","libncursesw.so.6 => /lib/x86_64-linux-gnu/libncursesw.so.6","libsmartcols.so.1 => /lib/x86_64-linux-gnu/libsmartcols.so.1","libattr.so.1 => /lib/x86_64-linux-gnu/libattr.so.1","libsudo_util.so.0 => /usr/libexec/sudo/libsudo_util.so.0","libdbus-1.so.3 => /lib/x86_64-linux-gnu/libdbus-1.so.3","libapparmor.so.1 => /lib/x86_64-linux-gnu/libapparmor.so.1","libexpat.so.1 => /lib/x86_64-linux-gnu/libexpat.so.1","libisc-9.20.30-1~deb13u1-Debian.so => /lib/x86_64-linux-gnu/libisc-9.20.30-1~deb13u1-Debian.so","libdns-9.20.30-1~deb13u1-Debian.so => /lib/x86_64-linux-gnu/libdns-9.20.30-1~deb13u1-Debian.so","libns-9.20.30-1~deb13u1-Debian.so => /lib/x86_64-linux-gnu/libns-9.20.30-1~deb13u1-Debian.so","libisccfg-9.20.30-1~deb13u1-Debian.so => /lib/x86_64-linux-gnu/libisccfg-9.20.30-1~deb13u1-Debian.so","libuv.so.1 => /lib/x86_64-linux-gnu/libuv.so.1","libssl.so.3 => /lib/x86_64-linux-gnu/libssl.so.3","libjemalloc.so.2 => /lib/x86_64-linux-gnu/libjemalloc.so.2","libjson-c.so.5 => /lib/x86_64-linux-gnu/libjson-c.so.5","libnghttp2.so.14 => /lib/x86_64-linux-gnu/libnghttp2.so.14","libxml2.so.2 => /lib/x86_64-linux-gnu/libxml2.so.2","liburcu.so.8 => /lib/x86_64-linux-gnu/liburcu.so.8","liburcu-common.so.8 => /lib/x86_64-linux-gnu/liburcu-common.so.8","libgssapi_krb5.so.2 => /lib/x86_64-linux-gnu/libgssapi_krb5.so.2","libkrb5.so.3 => /lib/x86_64-linux-gnu/libkrb5.so.3","libmaxminddb.so.0 => /lib/x86_64-linux-gnu/libmaxminddb.so.0","libfstrm.so.0 => /lib/x86_64-linux-gnu/libfstrm.so.0","libprotobuf-c.so.1 => /lib/x86_64-linux-gnu/libprotobuf-c.so.1","liblmdb.so.0 => /lib/x86_64-linux-gnu/liblmdb.so.0","liburcu-cds.so.8 => /lib/x86_64-linux-gnu/liburcu-cds.so.8","libk5crypto.so.3 => /lib/x86_64-linux-gnu/libk5crypto.so.3","libkrb5support.so.0 => /lib/x86_64-linux-gnu/libkrb5support.so.0","libkeyutils.so.1 => /lib/x86_64-linux-gnu/libkeyutils.so.1","libidn2.so.0 => /lib/x86_64-linux-gnu/libidn2.so.0","libunistring.so.5 => /lib/x86_64-linux-gnu/libunistring.so.5","libefivar.so.1 => /lib/x86_64-linux-gnu/libefivar.so.1","libefiboot.so.1 => /lib/x86_64-linux-gnu/libefiboot.so.1","libpopt.so.0 => /lib/x86_64-linux-gnu/libpopt.so.0","libgmp.so.10 => /usr/lib/x86_64-linux-gnu/libgmp.so.10","libc.so.6 => /usr/lib/x86_64-linux-gnu/libc.so.6","libyyjson.so.0 => /lib/x86_64-linux-gnu/libyyjson.so.0","libmagic.so.1 => /lib/x86_64-linux-gnu/libmagic.so.1","libproc2.so.0 => /lib/x86_64-linux-gnu/libproc2.so.0","libdevmapper.so.1.02.1 => /lib/x86_64-linux-gnu/libdevmapper.so.1.02.1","libfreetype.so.6 => /lib/x86_64-linux-gnu/libfreetype.so.6","libpng16.so.16 => /lib/x86_64-linux-gnu/libpng16.so.16","libbrotlidec.so.1 => /lib/x86_64-linux-gnu/libbrotlidec.so.1","libbrotlicommon.so.1 => /lib/x86_64-linux-gnu/libbrotlicommon.so.1","libfuse3.so.4 => /lib/x86_64-linux-gnu/libfuse3.so.4","libbpf.so.1 => /lib/x86_64-linux-gnu/libbpf.so.1","libelf.so.1 => /lib/x86_64-linux-gnu/libelf.so.1","libmnl.so.0 => /lib/x86_64-linux-gnu/libmnl.so.0","libwtmpdb.so.0 => /lib/x86_64-linux-gnu/libwtmpdb.so.0","libsqlite3.so.0 => /lib/x86_64-linux-gnu/libsqlite3.so.0","liblastlog2.so.2 => /lib/x86_64-linux-gnu/liblastlog2.so.2","libtirpc.so.3 => /lib/x86_64-linux-gnu/libtirpc.so.3","libpci.so.3 => /lib/x86_64-linux-gnu/libpci.so.3","libkmod.so.2 => /lib/x86_64-linux-gnu/libkmod.so.2","libnsl.so.2 => /lib/x86_64-linux-gnu/libnsl.so.2","libgnutls.so.30 => /lib/x86_64-linux-gnu/libgnutls.so.30","libgnutls-dane.so.0 => /lib/x86_64-linux-gnu/libgnutls-dane.so.0","libidn.so.12 => /lib/x86_64-linux-gnu/libidn.so.12","libp11-kit.so.0 => /lib/x86_64-linux-gnu/libp11-kit.so.0","libtasn1.so.6 => /lib/x86_64-linux-gnu/libtasn1.so.6","libhogweed.so.6 => /lib/x86_64-linux-gnu/libhogweed.so.6","libnettle.so.8 => /lib/x86_64-linux-gnu/libnettle.so.8","libgmp.so.10 => /lib/x86_64-linux-gnu/libgmp.so.10","libunbound.so.8 => /lib/x86_64-linux-gnu/libunbound.so.8","libffi.so.8 => /lib/x86_64-linux-gnu/libffi.so.8","libevent-2.1.so.7 => /lib/x86_64-linux-gnu/libevent-2.1.so.7","libedit.so.2 => /lib/x86_64-linux-gnu/libedit.so.2","libperl.so.5.40 => /lib/x86_64-linux-gnu/libperl.so.5.40","libuchardet.so.0 => /lib/x86_64-linux-gnu/libuchardet.so.0","libsystemd-core-257.so => /usr/lib/x86_64-linux-gnu/systemd/libsystemd-core-257.so","libcryptsetup.so.12 => /lib/x86_64-linux-gnu/libcryptsetup.so.12","libuuid.so.1 => /lib/x86_64-linux-gnu/libuuid.so.1","libglib-2.0.so.0 => /lib/x86_64-linux-gnu/libglib-2.0.so.0","libatomic.so.1 => /lib/x86_64-linux-gnu/libatomic.so.1","libpsl.so.5 => /lib/x86_64-linux-gnu/libpsl.so.5","libnewt.so.0.52 => /lib/x86_64-linux-gnu/libnewt.so.0.52","libslang.so.2 => /lib/x86_64-linux-gnu/libslang.so.2","libX11.so.6 => /lib/x86_64-linux-gnu/libX11.so.6","libXau.so.6 => /lib/x86_64-linux-gnu/libXau.so.6","libXext.so.6 => /lib/x86_64-linux-gnu/libXext.so.6","libXmuu.so.1 => /lib/x86_64-linux-gnu/libXmuu.so.1","libxcb.so.1 => /lib/x86_64-linux-gnu/libxcb.so.1","libXdmcp.so.6 => /lib/x86_64-linux-gnu/libXdmcp.so.6","librecode.so.3 => /lib/x86_64-linux-gnu/librecode.so.3","libao.so.4 => /lib/x86_64-linux-gnu/libao.so.4","libsndfile.so.1 => /lib/x86_64-linux-gnu/libsndfile.so.1","libmodplug.so.1 => /lib/x86_64-linux-gnu/libmodplug.so.1","libsamplerate.so.0 => /lib/x86_64-linux-gnu/libsamplerate.so.0","libFLAC.so.14 => /lib/x86_64-linux-gnu/libFLAC.so.14","libvorbis.so.0 => /lib/x86_64-linux-gnu/libvorbis.so.0","libvorbisenc.so.2 => /lib/x86_64-linux-gnu/libvorbisenc.so.2","libopus.so.0 => /lib/x86_64-linux-gnu/libopus.so.0","libogg.so.0 => /lib/x86_64-linux-gnu/libogg.so.0","libmpg123.so.0 => /lib/x86_64-linux-gnu/libmpg123.so.0","libmp3lame.so.0 => /lib/x86_64-linux-gnu/libmp3lame.so.0","libmvec.so.1 => /lib/x86_64-linux-gnu/libmvec.so.1","libncurses.so.6 => /lib/x86_64-linux-gnu/libncurses.so.6","libext2fs.so.2 => /lib/x86_64-linux-gnu/libext2fs.so.2","libfdisk.so.1 => /lib/x86_64-linux-gnu/libfdisk.so.1","libss.so.2 => /lib/x86_64-linux-gnu/libss.so.2","libdiscover.so.2 => /lib/x86_64-linux-gnu/libdiscover.so.2","libusb-1.0.so.0 => /lib/x86_64-linux-gnu/libusb-1.0.so.0","libreadline.so.8 => /lib/x86_64-linux-gnu/libreadline.so.8","libnftables.so.1 => /lib/x86_64-linux-gnu/libnftables.so.1","libnftnl.so.11 => /lib/x86_64-linux-gnu/libnftnl.so.11","libxtables.so.12 => /lib/x86_64-linux-gnu/libxtables.so.12","libjansson.so.4 => /lib/x86_64-linux-gnu/libjansson.so.4","libdebconfclient.so.0 => /lib/x86_64-linux-gnu/libdebconfclient.so.0","libsemanage.so.2 => /lib/x86_64-linux-gnu/libsemanage.so.2","libsepol.so.2 => /lib/x86_64-linux-gnu/libsepol.so.2"],"P":{"/usr/bin":"aa-enabled:0.1.2 aa-exec:0.1.2 aa-features-abi:0.1.2 apropos:0.3.4.5.6.1.7.2 apt-cache:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 apt-cdrom:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 apt-config:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 apt-extracttemplates:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 apt:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 apt-ftparchive:0.8.17.9.a.15.b.1.c.d.e.f.10.11.12.13.14.2.16 apt-get:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 apt-listchanges:- apt-mark:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 apt-sortpkgs:0.8.9.a.b.1.c.d.e.f.10.11.12.13.14.15.2.16 arch:0.1.2 awk:0.15.1.2 b2sum:0.1.2 base32:0.1.2 base64:0.1.2 basename:0.1.2 basenc:0.1.2 bashbug:- bash:0.18.1.2 bits:0.1.2 bsd-mailx:0.19.1a.1.1b.2 bunzip2:0.d.1.2 busctl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 busybox:0.26.1.2 bzcat:0.d.1.2 bzcmp:- bzdiff:- bzegrep:- bzexe:- bzfgrep:- bzgrep:- bzip2:0.d.1.2 bzip2recover:0.1.2 bzless:- bzmore:- captoinfo:0.27.18.1.2 cat:0.1.2 catman:0.3.4.5.6.1.7.2 chage:0.23.22.1a.1.25.24.2.1b chardetect:- chardet:- chattr:0.28.29.1.2 chcon:0.22.1.24.2 chfn:0.21.2a.23.22.1a.1.25.24.2.1b chgrp:0.1.2 chmod:0.1.2 choom:0.1.2 chown:0.1.2 chrt:0.1.2 chsh:0.21.2a.23.22.1a.1.25.24.2.1b chvt:0.1.2 ckbcomp:- cksum:0.13.1.c.10.2 clear_console:0.18.1.2 clear:0.18.1.2 cmatrix:0.2b.18.1.2 cmp:0.1.2 codepage:0.1.2 colcrt:0.1.2 col:0.1.2 colrm:0.1.2 column:0.2c.1.2 comm:0.1.2 corelist:- coresched:0.1.2 cpan5.40-x86_64-linux-gnu:- cpan:- cp:0.22.1d.2d.1.24.2 cpio:0.1.2 c_rehash:- crontab:0.1.2 csplit:0.1.2 ctstat:0.1.2 cut:0.1.2 cvtsudoers:0.2e.1.13.2.c.10 dash:0.1.2 date:0.1.2 dbus-cleanup-sockets:0.1.2 dbus-daemon:0.2f.30.31.22.23.25.12.1.24.2.16.15 dbus-monitor:0.2f.1.12.2.16.15 dbus-run-session:0.2f.1.12.2.16.15 dbus-send:0.2f.1.12.2.16.15 dbus-update-activation-environment:0.2f.1.12.2.16.15 dbus-uuidgen:0.2f.1.12.2.16.15 dd:0.1.2 deallocvt:0.1.2 debconf-apt-progress:- debconf-communicate:- debconf-copydb:- debconf-escape:- debconf:- debconf-set-selections:- debconf-show:- debianbts:- deb-systemd-helper:- deb-systemd-invoke:- delv:0.32.33.34.35.1.36.37.13.c.38.39.3a.3b.15.3c.3d.2.3e.3f.40.41.42.43.44.10.a.b.e.45.29.46.47.26 df:0.1.2 dh_bash-completion:- diff3:0.1.2 diff:0.1.2 dig:0.32.33.35.48.1.36.37.13.c.38.39.3a.3b.15.3c.3d.2.3e.3f.40.41.42.43.44.34.49.10.a.b.e.45.29.46.47.26 dircolors:0.1.2 dir:0.22.16.1.24.2 dirname:0.1.2 discover-config:- dmesg:0.18.1.2 dnsdomainname:0.1.2 dnstap-read:0.33.38.32.42.1.36.13.39.3b.3e.3f.40.41.43.3c.3d.44.2.15.a.b.37.c.3a.10.e.45.29.46.47.26 domainname:0.1.2 dotlockfile:0.1.2 dpkg-deb:0.c.e.10.d.1b.1.2 dpkg-divert:0.1b.1.2 dpkg:0.1b.22.1.24.2 dpkg-maintscript-helper:- dpkg-query:0.1b.1.2 dpkg-realpath:0.1b.1.2 dpkg-split:0.1b.1.2 dpkg-statoverride:0.1b.22.1.24.2 dpkg-trigger:0.1b.1.2 du:0.1.2 dumpkeys:0.1.2 echo:0.1.2 editor:0.2b.18.1.2 efibootdump:0.4a.4b.4c.1.2 efibootmgr:0.4a.4b.1.2 egrep:- enc2xs:- encguess:- enosys:0.1.2 env:0.1.2 envsubst:0.1.2 eqn:0.a.b.1.15.2 exch:0.1.2 ex:0.15.18.22.1d.1.2.24 expand:0.1.2 expiry:0.1a.1.1b.2 expr:0.4d.4e.2 [:0.1.2 factor:0.4d.4e.2 fadvise:0.1.2 fallocate:0.1.2 false:0.1.2 fastfetch:0.4f.15.1.2 fgconsole:0.1.2 fgrep:- file:0.50.1.e.d.c.2 fincore:0.2c.1.2 find:0.22.15.1.24.2 findmnt:0.20.1e.2c.11.1.22.2.16.24 flock:0.1.2 fmt:0.1.2 fold:0.1.2 free:0.51.1.12.2.16.15 fuser:0.1.2 geqn:0.a.b.1.15.2 getconf:0.1.2 getent:0.1.2 getkeycodes:0.1.2 getopt:0.1.2 gettext:0.1.2 gettext.sh:- gpasswd:0.23.22.1f.1a.1.25.24.2.1b gpic:0.a.15.b.1.2 grep:0.24.1.2 groff:0.a.15.b.1.2 grog:- grops:0.a.15.b.1.2 grotty:0.a.15.b.1.2 groups:0.1.2 grub-editenv:0.e.52.1.22.11.15.2.24.16 grub-file:0.52.1.22.11.15.2.24.16 grub-fstest:0.52.1.22.11.15.2.24.16 grub-glue-efi:0.52.1.22.11.15.2.24.16 grub-kbdcomp:- grub-menulst2cfg:0.52.1.22.11.15.2.24.16 grub-mkfont:0.53.52.1.c.d.54.55.22.11.15.2.56.24.16 grub-mkimage:0.e.52.1.22.11.15.2.24.16 grub-mklayout:0.52.1.22.11.15.2.24.16 grub-mknetdir:0.e.52.4a.4b.1.22.11.15.2.24.16 grub-mkpasswd-pbkdf2:0.52.1.22.11.15.2.24.16 grub-mkrelpath:0.52.1.22.11.15.2.24.16 grub-mkrescue:0.e.52.4a.4b.1.22.11.15.2.24.16 grub-mkstandalone:0.e.52.4a.4b.1.22.11.15.2.24.16 grub-mount:0.52.57.1.22.11.15.2.24.16 grub-render-label:0.52.1.22.11.15.2.24.16 grub-script-check:0.52.1.22.11.15.2.24.16 grub-syslinux2cfg:0.52.1.22.11.15.2.24.16 gtbl:0.a.b.1.15.2 gunzip:- gzexe:- gzip:0.1.2 h2ph:- h2xs:- hardlink:0.1.2 hd:0.18.1.2 head:0.1.2 helpztags:- hexdump:0.18.1.2 host:0.32.33.35.48.1.36.37.13.c.38.39.3a.3b.15.3c.3d.2.3e.3f.40.41.42.43.44.34.49.10.a.b.e.45.29.46.47.26 hostid:0.1.2 hostnamectl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 hostname:0.1.2 i386:0.1.2 iconv:0.1.2 id:0.22.1.24.2 inetutils-telnet:0.18.3f.45.29.1.46.47.26.2 infocmp:0.27.18.1.2 infotocap:0.27.18.1.2 install:0.22.1d.2d.1.24.2 instmodsh:- ionice:0.1.2 ipcmk:0.1.2 ipcrm:0.1.2 ipcs:0.1.2 ip:0.22.58.59.5a.16.1.24.2.c.10 ischroot:0.1.2 join:0.1.2 journalctl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 json_pp:- kbdinfo:0.1.2 kbd_mode:0.1.2 kernel-install:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 killall:0.1.2 kill:0.1.2 kmod:0.13.1.c.10.2 laptop-detect:- last:0.5b.23.12.1.5c.25.16.15.2 ldd:- ld.so:s lessecho:0.1.2 less:0.18.1.2 lessfile:- lesskey:0.1.2 lesspipe:- lexgrog:0.4.c.6.1.7.2 lft.db:- lft:- libnetcfg:- link:0.1.2 linux32:0.1.2 linux64:0.1.2 linux-boot-prober:- linux-check-removal:- linux-run-hooks:- linux-update-symlinks:- linux-version:- ln:0.1.2 lnstat:0.1.2 loadkeys:0.1.2 loadunimap:0.1.2 localectl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 localedef:0.1.2 locale:0.1.2 logger:0.12.1.16.15.2 loginctl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 login:0.21.2a.23.1.25.2 logname:0.1.2 look:0.1.2 lsattr:0.28.29.1.2 lsblk:0.1e.20.2c.18.11.1.2.22.16.24 lsb_release:- lscpu:0.2c.1.2 ls:0.22.16.1.24.2 lsfd:0.2c.1.2 lsinitramfs:- lsipc:0.2c.1.2 lsirq:0.2c.1.2 lslocks:0.20.2c.1.1e.22.2.24 lslogins:0.2c.22.12.5d.1.2.24.16.15.5c lsmem:0.2c.1.2 lsmod:0.13.1.c.10.2 lsns:0.2c.20.1.2.1e.22.24 lsof:0.5e.22.1.3e.24.2.3f.45.29.46.47.26 lspci:0.5f.60.1.c.11.13.2.16.10 lzcat:0.e.1.2 lzcmp:- lzdiff:- lzegrep:- lzfgrep:- lzgrep:- lzless:- lzmainfo:0.e.1.2 lzma:0.e.1.2 lzmore:- mail:0.19.1a.1.1b.2 Mail:0.19.1a.1.1b.2 mailq:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 mailtest:- mailx:0.19.1a.1.1b.2 mandb:0.3.4.5.c.6.1.7.2 man:0.3.4.c.6.1.5.7.2 manpath:0.4.1.7.2 man-recode:0.4.c.6.1.7.2 mapscrn:0.1.2 mawk:0.15.1.2 mcookie:0.1.2 md5sum:0.13.1.c.10.2 mdig:0.33.32.1.38.36.13.39.3b.3e.3f.40.41.42.43.3c.3d.44.2.37.c.3a.15.a.b.10.e.45.29.46.47.26 mkdir:0.22.1.24.2 mkfifo:0.22.1.24.2 mk_modmap:- mknod:0.22.1.24.2 mktemp:0.1.2 mokutil:0.13.4a.47.1f.1.c.10.2 more:0.18.1.2 mount:0.20.22.1.1e.2.24 mountpoint:0.20.1.1e.22.2.24 mt-gnu:0.1.2 mt:0.1.2 mv:0.22.1d.2d.1.24.2 namei:0.22.1.24.2 nano:0.2b.18.1.2 nawk:0.15.1.2 nc:0.1.2 nc.traditional:0.1.2 neqn:- netcat:0.1.2 networkctl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 newaliases:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 newgrp:0.1f.1.2 ngettext:0.1.2 nice:0.1.2 nisdomainname:0.1.2 nl:0.1.2 nohup:0.1.2 normalizer:- nproc:0.1.2 nroff:- nsenter:0.22.1.24.2 nslookup:0.38.32.33.35.48.6d.1.15.a.b.36.37.13.c.39.3a.3b.3c.3d.2.3e.3f.40.41.42.43.44.34.49.18.1a.10.e.45.29.46.47.26.1b nstat:0.5a.16.15.1.2 nsupdate:0.38.32.33.35.3f.6d.1.15.a.b.36.37.13.c.39.3a.3b.3c.3d.2.3e.40.41.42.43.44.34.45.29.46.47.26.18.1a.10.e.1b numfmt:0.1.2 od:0.1.2 openssl:0.37.13.1.c.10.2 openvt:0.1.2 os-prober:- pager:0.18.1.2 partx:0.1e.2c.1.2 passwd:0.1f.21.2a.23.22.1a.1.25.24.2.1b paste:0.1.2 pathchk:0.1.2 pcilmr:0.5f.1.c.11.2.16 pdb3.13:- pdb3:- peekfd:0.1.2 perl5.40.1:0.15.1.1f.2 perl5.40-x86_64-linux-gnu:0.6e.1.15.2.1f perlbug:- perldoc:- perl:0.15.1.1f.2 perlivp:- perlthanks:- pgrep:0.51.1.12.2.16.15 pic:0.a.15.b.1.2 pico:0.2b.18.1.2 piconv:- pidof:0.1.2 pidwait:0.51.1.12.2.16.15 ping4:0.16.48.1.49.2 ping6:0.16.48.1.49.2 ping:0.16.48.1.49.2 pinky:0.12.1.16.15.2 pipesz:0.1.2 pkill:0.51.1.12.2.16.15 pl2pm:- pldd:0.1.2 pmap:0.51.1.12.2.16.15 pod2html:- pod2man:- pod2text:- pod2usage:- podchecker:- preconv:0.6f.a.b.1.15.2 pr:0.1.2 printenv:0.1.2 printf:0.1.2 prlimit:0.2c.1.2 prove:- prtstat:0.1.2 ps:0.51.1.12.2.16.15 psfaddtable:0.1.2 psfgettable:0.1.2 psfstriptable:0.1.2 psfxtable:0.1.2 pslog:0.1.2 pstree:0.18.1.2 pstree.x11:0.18.1.2 ptardiff:- ptar:- ptargrep:- ptx:0.1.2 pwd:0.1.2 pwdx:0.1.2 py3clean:- py3compile:- py3versions:- pydoc3.13:- pydoc3:- pygettext3.13:- pygettext3:- python3.13:0.15.c.31.1.2 python3:0.15.c.31.1.2 pzstd:0.a.b.1.15.2 querybts:- rbash:0.18.1.2 rdma:0.5a.16.1.2 readlink:0.1.2 realpath:0.1.2 rename.ul:0.1.2 renice:0.1.2 reportbug:- report-hw:- reset:0.18.1.2 resizecons:0.1.2 resizepart:0.1.2 rev:0.1.2 rgrep:- rmdir:0.1.2 rm:0.1.2 rnano:0.2b.18.1.2 routel:- rtstat:0.1.2 run0:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 runcon:0.22.1.24.2 run-parts:0.1.2 rview:0.15.18.22.1d.1.2.24 savelog:- scp:0.1.2 screendump:0.1.2 script:0.1.2 scriptlive:0.1.2 scriptreplay:0.1.2 sdiff:0.1.2 sed:0.1d.22.1.24.2 select-editor:- sensible-browser:- sensible-editor:- sensible-pager:- sensible-terminal:- seq:0.1.2 setarch:0.1.2 setfont:0.1.2 setkeycodes:0.1.2 setleds:0.1.2 setlogcons:0.1.2 setmetamode:0.1.2 setpci:0.5f.1.c.11.2.16 setpriv:0.25.1.2 setsid:0.1.2 setterm:0.18.1.2 setupcon:- setvtrgb:0.1.2 sftp:0.6d.1.18.1a.2.1b sg:0.1f.1.2 sha1sum:0.13.1.c.10.2 sha224sum:0.13.1.c.10.2 sha256sum:0.13.1.c.10.2 sha384sum:0.13.1.c.10.2 sha512sum:0.13.1.c.10.2 shasum:- sh:0.1.2 showconsolefont:0.1.2 showkey:0.1.2 shred:0.1.2 shuf:0.1.2 skill:0.51.1.12.2.16.15 slabtop:0.51.2b.18.1.12.2.16.15 sleep:0.1.2 snice:0.51.1.12.2.16.15 soelim:0.a.b.1.15.2 sort:0.1.2 splain:- split:0.1.2 splitfont:0.1.2 sqv:0.68.67.69.b.15.1.2 ss:0.22.5e.58.5a.16.1.24.2.3e.59.c.3f.45.29.46.10.47.26 ssh-add:0.22.13.1.24.2.c.10 ssh-agent:0.13.1.c.10.2 ssh-argv0:- ssh-copy-id:- ssh:0.22.3e.13.c.1.24.2.3f.45.29.46.10.47.26 ssh-keygen:0.22.13.1.24.2.c.10 ssh-keyscan:0.22.13.c.1.24.2.10 stat:0.22.1.24.2 stdbuf:0.1.2 streamzip:- strfile:0.1.2 stty:0.1.2 sudoedit:0.23.22.30.2e.1.25.24.2.13.c.10 sudo:0.23.22.30.2e.1.25.24.2.13.c.10 sudoreplay:0.c.2e.1.13.2.10 su:0.21.2a.1.23.2.25 sum:0.1.2 sync:0.1.2 systemctl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-ac-power:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-analyze:0.70.1c.7.1.23.15.20.22.1d.1e.16.1f.13.21.2.25.24.c.10 systemd-ask-password:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-cat:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-cgls:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-cgtop:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-confext:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-creds:0.1c.20.1.1d.1e.16.1f.13.21.7.22.15.2.c.10.23.24.25 systemd-cryptenroll:0.1c.71.13.1.1d.1e.16.1f.20.21.7.22.15.2.72.52.39.c.10.23.24.11.25 systemd-cryptsetup:0.1c.71.13.1.1d.1e.16.1f.20.21.7.22.15.2.72.52.39.c.10.23.24.11.25 systemd-delta:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-detect-virt:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-escape:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-firstboot:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-hwdb:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-id128:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-inhibit:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-machine-id-setup:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-mount:0.1c.20.1.1d.1e.16.1f.13.21.7.22.15.2.c.10.23.24.25 systemd-notify:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-path:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-run:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-socket-activate:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-stdio-bridge:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-sysext:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-sysusers:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-tmpfiles:0.1c.1d.1.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-tty-ask-password-agent:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 systemd-umount:0.1c.20.1.1d.1e.16.1f.13.21.7.22.15.2.c.10.23.24.25 systemd-vpick:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 tabs:0.18.1.2 tac:0.1.2 tail:0.1.2 tar:0.1d.22.1.24.2 tasksel:- taskset:0.1.2 tbl:0.a.b.1.15.2 tee:0.1.2 telnet:0.18.3f.45.29.1.46.47.26.2 tempfile:0.1.2 test:0.1.2 tic:0.27.18.1.2 timedatectl:0.1c.15.1.1d.1e.16.1f.20.13.21.7.22.2.c.10.23.24.25 timeout:0.1.2 tload:0.51.1.12.2.16.15 toe:0.27.18.1.2 top:0.51.18.1.12.2.16.15 touch:0.1.2 tput:0.18.1.2 traceproto.db:- traceproto:- traceroute6.db:0.1.2 traceroute6:0.1.2 traceroute.db:0.1.2 traceroute:0.1.2 traceroute-nanog:- tr:0.1.2 troff:0.a.15.b.1.2 true:0.1.2 truncate:0.1.2 tset:0.18.1.2 tsort:0.1.2 tty:0.1.2 tzselect:- ucf:- ucfq:- ucfr:- uclampset:0.1.2 udevadm:0.1c.1e.1.1d.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 ul:0.18.1.2 umount:0.20.1.1e.22.2.24 uname:0.1.2 unattended-upgrade:- unattended-upgrades:- uncompress:- unexpand:0.1.2 unicode_start:- unicode_stop:- uniq:0.1.2 unlink:0.1.2 unlzma:0.e.1.2 unmkinitramfs:0.1.2 unshare:0.1.2 unstr:0.1.2 unxz:0.e.1.2 unzstd:0.c.e.f.1.14.2 update-alternatives:0.1.2 update-mime-database:0.73.3b.a.b.1.74.15.24.c.e.2 uptime:0.51.1.12.2.16.15 users:0.12.1.16.15.2 varlinkctl:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 vdir:0.22.16.1.24.2 view:0.15.18.22.1d.1.2.24 vi:0.15.18.22.1d.1.2.24 vim.tiny:0.15.18.22.1d.1.2.24 vmstat:0.51.1.12.2.16.15 waitpid:0.1.2 wall:0.12.1.16.15.2 watch:0.2b.18.1.2 wc:0.1.2 wdctl:0.2c.1.2 w:0.51.12.1.2.16.15 wget:0.24.72.48.68.62.c.75.1.2.49.65.66.67.69.6b whatis:0.3.4.5.6.1.7.2 whereis:0.1.2 which.debianutils:- which:- whiptail:0.76.77.4c.1.15.2 whoami:0.1.2 who:0.12.1.16.15.2 wtmpdb:0.5b.23.12.1.5c.25.16.15.2 x86_64:0.1.2 xargs:0.1.2 xauth:0.78.79.7a.7b.1.7c.2.7d xdg-user-dir:- xdg-user-dirs-update:0.1.2 xsubpp:- xxd:0.1.2 xzcat:0.e.1.2 xzcmp:- xzdiff:- xzegrep:- xz:0.e.1.2 xzfgrep:- xzgrep:- xzless:- xzmore:- yes:0.1.2 ypdomainname:0.1.2 zcat:- zcmp:- zdiff:- zdump:0.1.2 zegrep:- zfgrep:- zforce:- zgrep:- zipdetails:- zless:- zmore:- znew:- zstdcat:0.c.e.f.1.14.2 zstd:0.c.e.f.1.14.2 zstdgrep:- zstdless:- zstdmt:0.c.e.f.1.14.2","/usr/games":"cowsay:- cowthink:- dfrotz:0.1.2 fortune:0.7e.1.2 frotz:0.2b.18.7f.80.81.82.1.83.84.85.86.87.88.89.15.a.8a.2.b frotz-launcher:- nethack-console:- nethack:- sl:0.8b.18.1.2 zcode-interpreter:-","/usr/sbin":"aa-load:0.1.2 aa-remove-unknown:- aa-status:0.1.2 aa-teardown:- accessdb:0.3.4.5.1.7.2 addgroup:- add-shell:- adduser:- agetty:0.12.1.16.15.2 apparmor_parser:0.1.2 apparmor_status:0.1.2 arpd:0.5a.16.17.1.2 badblocks:0.8c.29.1.2 biosdecode:0.1.2 blkdeactivate:- blkdiscard:0.1e.1.2 blkid:0.1e.1.2 blkpr:0.1.2 blkzone:0.1.2 blockdev:0.1.2 bridge:0.5a.16.1.2 capsh:0.16.1.2 cfdisk:0.2c.8d.20.2b.18.1.2.72.1e.22.24 chcpu:0.1.2 chgpasswd:0.23.22.1f.1a.1.25.24.2.1b chmem:0.1.2 chpasswd:0.21.23.22.1f.1a.1.25.24.2.1b chroot:0.1.2 cron:0.21.22.1.23.24.2.25 ctrlaltdel:0.1.2 dcb:0.5a.16.1.2 debugfs:0.8c.28.8e.29.1e.72.1.2 delgroup:- deluser:- depmod:0.13.1.c.10.2 devlink:0.5a.16.1.2 dhcpcd:0.13.1.c.10.2 discover:0.8f.1.90.31.2.11.16 discover-modprobe:- discover-pkginstall:- dmidecode:0.1.2 dmsetup:0.52.1.22.11.15.2.24.16 dmstats:0.52.1.22.11.15.2.24.16 dpkg-preconfigure:- dpkg-reconfigure:- dumpe2fs:0.8c.29.28.1e.1.2 e2freefrag:0.8c.29.1.2 e2fsck:0.8c.29.1e.72.28.1.2 e2image:0.8c.29.1e.1.2 e2label:0.8c.29.1e.72.28.1.2 e2mmpstatus:0.8c.29.28.1e.1.2 e2scrub_all:- e2scrub:- e2undo:0.8c.29.1.2 e4crypt:0.72.8c.1.2.29 e4defrag:0.8c.29.1.2 exicyclog:- exigrep:- exim4:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 exim_checkaccess:- exim_convert4r4:- exim_dbmbuild:0.17.1.2 exim_dumpdb:0.17.1.2 exim_fixdb:0.17.1.2 exim_id_update:- exim:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 exim_lock:0.1.2 exim_msgdate:- eximstats:- exim_tidydb:0.17.1.2 exinext:- exipick:- exiqgrep:- exiqsumm:- exiwhat:- faillock:0.21.23.1.25.2 fdisk:0.8d.2c.18.91.1.72.1e.2 filefrag:0.1.2 findfs:0.1e.1.2 fsck.cramfs:0.c.1.2 fsck.ext2:0.8c.29.1e.72.28.1.2 fsck.ext3:0.8c.29.1e.72.28.1.2 fsck.ext4:0.8c.29.1e.72.28.1.2 fsck:0.20.1e.1.22.2.24 fsck.minix:0.1.2 fsfreeze:0.1.2 fstab-decode:0.1.2 fstrim:0.20.1.1e.22.2.24 genl:0.5a.16.1.2 getcap:0.16.1.2 getpcaps:0.16.1.2 getty:0.12.1.16.15.2 groupadd:0.23.22.1a.1.25.24.2.1b groupdel:0.23.22.1a.1.25.24.2.1b groupmod:0.23.22.1a.1.25.24.2.1b grpck:0.23.22.1a.1.25.24.2.1b grpconv:0.23.22.1a.1.25.24.2.1b grpunconv:0.23.22.1a.1.25.24.2.1b grub-install:0.e.52.4a.4b.1.22.11.15.2.24.16 grub-macbless:0.52.1.22.11.15.2.24.16 grub-mkconfig:- grub-mkdevicemap:0.52.1.22.11.15.2.24.16 grub-probe:0.52.1.22.11.15.2.24.16 grub-reboot:- grub-set-default:- halt:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 hwclock:0.15.23.1.2.25 iconvconfig:0.1.2 ifdown:0.1.2 ifquery:0.1.2 ifup:0.1.2 init:0.70.1c.30.22.1.23.15.20.7.1d.1e.16.1f.13.21.2.24.25.c.10 insmod:0.13.1.c.10.2 installkernel:- invoke-rc.d:- ip:0.22.58.59.5a.16.1.24.2.c.10 isosize:0.1.2 kbdrate:0.1.2 killall5:0.1.2 ldattach:0.1.2 ldconfig:s locale-gen:- logrotate:0.1d.22.4c.1.24.2 logsave:0.1.2 losetup:0.2c.1.2 lsmod:0.13.1.c.10.2 mke2fs:0.8c.29.1e.72.28.1.2 mkfs.bfs:0.1.2 mkfs.cramfs:0.c.1.2 mkfs.ext2:0.8c.29.1e.72.28.1.2 mkfs.ext3:0.8c.29.1e.72.28.1.2 mkfs.ext4:0.8c.29.1e.72.28.1.2 mkfs:0.1.2 mkfs.minix:0.1.2 mkhomedir_helper:0.21.1.23.2.25 mkinitramfs:- mklost+found:0.1.2 mkswap:0.72.1e.22.1.2.24 modinfo:0.13.1.c.10.2 modprobe:0.13.1.c.10.2 newusers:0.21.23.22.1a.1.25.24.2.1b nft:0.92.6d.1.5a.93.94.95.69.18.1a.2.1b nologin:0.1.2 ownership:0.1.2 pam-auth-update:- pam_getenv:- pam_namespace_helper:- pam_timestamp_check:0.21.12.1.23.16.15.2.25 pivot_root:0.1.2 policy-rc.d:- poweroff:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 pwck:0.23.22.1a.1.25.24.2.1b pwconv:0.23.22.1a.1.25.24.2.1b pwhistory_helper:0.1f.1.2 pwunconv:0.23.22.1a.1.25.24.2.1b readprofile:0.1.2 reboot:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 remove-shell:- resize2fs:0.28.8c.29.1.2 rmail:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 rmmod:0.13.1.c.10.2 rmt:0.1.2 rmt-tar:0.1.2 rsmtp:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 rtacct:0.5a.16.15.1.2 rtcwake:0.1.2 rtmon:0.5a.16.1.2 runlevel:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 runq:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 runuser:0.21.2a.1.23.2.25 sendmail:0.1f.15.61.17.62.63.24.64.48.1.2.5e.65.49.66.67.68.69.6a.3e.6b.37.6c.13.3f.45.29.46.c.10.47.26 service:- setcap:0.16.1.2 setvesablank:0.1.2 sfdisk:0.8d.2c.18.91.1.72.1e.2 shadowconfig:- shutdown:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 sshd:0.22.13.1.24.2.c.10 start-stop-daemon:0.1.2 sudo_logsrvd:0.c.2e.37.13.1.10.2 sudo_sendlog:0.c.2e.37.13.1.10.2 sulogin:0.1f.22.1.24.2 swaplabel:0.1e.72.1.2 swapoff:0.20.1e.1.22.2.24 swapon:0.1e.20.2c.1.2.22.24 switch_root:0.1.2 sysctl:0.1.2 syslog2eximlog:- tarcat:- tc:0.58.59.5a.16.15.94.1.c.10.2 tcptraceroute.db:- tcptraceroute:- telinit:0.1c.1.1d.1e.16.1f.20.13.21.7.22.15.2.c.10.23.24.25 tipc:0.5a.16.1.2 traceroute:0.1.2 tune2fs:0.8c.29.1e.72.28.1.2 unix_chkpwd:0.1f.22.23.1.24.2.25 unix_update:0.1f.22.23.1.24.2.25 update-ca-certificates:- update-exim4.conf:- update-exim4.conf.template:- update-grub2:- update-grub:- update-initramfs:- update-locale:- update-passwd:0.96.22.1.24.2 update-pciids:- update-rc.d:- update-secureboot-policy:- update-shells:- useradd:0.23.22.97.1d.2d.1a.1.25.24.2.98.d.1b userdel:0.23.22.97.1a.1.25.24.2.98.d.1b usermod:0.23.22.97.1d.2d.1a.1.25.24.2.98.d.1b validlocale:- vcstime:0.1.2 vdpa:0.5a.16.1.2 vigr:0.23.22.1a.1.25.24.2.1b vipw:0.23.22.1a.1.25.24.2.1b visudo:0.2e.1.13.2.c.10 vpddecode:0.1.2 wipefs:0.1e.2c.1.2 zic:0.1.2 zramctl:0.2c.1.2"}};

/* ---------- getconf: sysconf, confstr and pathconf as glibc 2.41 answers them on this 2 GB, 2-processor machine ---------- */
function getconf(a){
  if(a[0]==='-v'){a=a.slice(2)}
  if(a[0]==='-a'){return false}
  var usage=function(){err('Usage: getconf [-v specification] variable_name [pathname]');err('       getconf -a [pathname]');st(2)};
  if(a.length<1||a.length>2){usage();return}
  var M=D.mem||{MemTotal:2014976,MemAvailable:1689556},V={PAGESIZE:4096,PAGE_SIZE:4096,LONG_BIT:64,WORD_BIT:32,ARG_MAX:2097152,CLK_TCK:100,_NPROCESSORS_ONLN:D.ncpu,_NPROCESSORS_CONF:D.ncpu,
    GNU_LIBC_VERSION:'glibc 2.41',GNU_LIBPTHREAD_VERSION:'NPTL 2.41',LINE_MAX:2048,HOST_NAME_MAX:64,LOGIN_NAME_MAX:256,INT_MAX:2147483647,INT_MIN:-2147483648,UINT_MAX:4294967295,
    CHAR_BIT:8,CHAR_MAX:127,CHAR_MIN:-128,SCHAR_MAX:127,SCHAR_MIN:-128,UCHAR_MAX:255,SHRT_MAX:32767,SHRT_MIN:-32768,USHRT_MAX:65535,LONG_MAX:9223372036854775807n,LONG_MIN:-9223372036854775808n,ULONG_MAX:18446744073709551615n,
    NGROUPS_MAX:65536,OPEN_MAX:1024,CHILD_MAX:7871,SSIZE_MAX:32767,TZNAME_MAX:'',STREAM_MAX:16,_POSIX_VERSION:200809,_XOPEN_VERSION:700,BC_BASE_MAX:99,BC_DIM_MAX:2048,BC_SCALE_MAX:99,BC_STRING_MAX:1000,
    COLL_WEIGHTS_MAX:255,EXPR_NEST_MAX:32,RE_DUP_MAX:32767,_PHYS_PAGES:Math.floor(M.MemTotal/4),_AVPHYS_PAGES:Math.floor((M.MemFree||M.MemAvailable)/4),
    PATH:'/bin:/usr/bin',CS_PATH:'/bin:/usr/bin',IOV_MAX:1024,ATEXIT_MAX:2147483647,SYMLOOP_MAX:'',DELAYTIMER_MAX:2147483647,MQ_PRIO_MAX:32768,RTSIG_MAX:32,SEM_VALUE_MAX:2147483647,SIGQUEUE_MAX:7871,TTY_NAME_MAX:32},
    PC={LINK_MAX:65000,MAX_CANON:255,MAX_INPUT:255,NAME_MAX:255,PATH_MAX:4096,PIPE_BUF:4096,_POSIX_CHOWN_RESTRICTED:1,_POSIX_NO_TRUNC:1,_POSIX_VDISABLE:0,FILESIZEBITS:64,POSIX_ALLOC_SIZE_MIN:4096,POSIX_REC_XFER_ALIGN:4096,SYMLINK_MAX:''};
  var k=a[0];
  if(P.has(PC,k)){
    if(a.length<2){usage();return}
    if(!P.find(a[1])){err('getconf: pathconf: '+a[1]+': No such file or directory');st(3);return}
    var pv=PC[k];if(k==='LINK_MAX'&&/^\/(proc|sys|dev|run|tmp)(\/|$)/.test(P.norm(a[1])))pv=127;
    P.typeLine(String(pv));return;
  }
  if(a.length>1){usage();return}
  if(!P.has(V,k)){err('getconf: Unrecognized variable `'+k+"'");st(2);return}
  P.typeLine(V[k]===''?'undefined':String(V[k]));
}

/* ---------- shasum: perl's, with Digest::SHA ---------- */
function shasum(a){withCore(function(){
  var alg='1',bin=false,check=false,tag=false,files=[],end=false,rc=0;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(end||x==='-'||x.charAt(0)!=='-'){files.push(x);continue}
    if(x==='--'){end=true;continue}
    if(x==='--tag'){tag=true;continue}if(x==='--binary'){bin=true;continue}if(x==='--text'){bin=false;continue}if(x==='--check'){check=true;continue}
    if(/^--algorithm(=|$)/.test(x)){alg=x.indexOf('=')>0?x.slice(12):a[++i];continue}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='a'){alg=x.slice(j+1)||a[++i];break}else if(c==='b')bin=true;else if(c==='t')bin=false;else if(c==='c')check=true;
      else{P.exec('shasum --bogus');return}}
  }
  var H={'1':'sha1sum','224':'sha224sum','256':'sha256sum','384':'sha384sum','512':'sha512sum'}[alg];
  if(!H){err('shasum: Unrecognized algorithm');err('Type shasum -h for help');st(1);return}
  var f=D.HASH[H][1],nm='SHA'+alg;
  if(!files.length)files=['-'];
  function each(x,fn){if(x==='-'){stdinBytes(function(u){fn(u)});return}var r=fileBytes(x);if(r.why){err('shasum: '+x+': '+r.why);rc=Math.max(rc,1);return}fn(r.u)}
  if(check){
    var bad=0,fmt=0;
    files.forEach(function(x){P.queue(function(){
      var L;if(x==='-')L=P.stdin()||[];else{var n=P.unread(P.find(x));if(!n||n.type==='d'){err('shasum: '+x+': No such file or directory');rc=2;return}L=P.text(n)}
      L.forEach(function(l){
        var m=/^([0-9a-fA-F]+) [ *U^]?(.*)$/.exec(l)||/^SHA\d+ \((.*)\) = ([0-9a-fA-F]+)$/.exec(l);if(!m){fmt++;return}
        var h=/^SHA/.test(l)?m[2]:m[1],fn=/^SHA/.test(l)?m[1]:m[2],r=fileBytes(fn);
        if(r.why){P.typeLine(fn+': FAILED open or read');err('shasum: '+fn+': '+r.why);bad++;return}
        var ok=f(r.u).toLowerCase()===h.toLowerCase();P.typeLine(fn+': '+(ok?'OK':'FAILED'));if(!ok)bad++;
      });
    })});
    P.queue(function(){if(bad){err('shasum: WARNING: '+bad+' computed checksum'+(bad>1?'s':'')+' did NOT match');rc=Math.max(rc,1)}if(rc)P.status(rc)});
    return;
  }
  files.forEach(function(x){P.queue(function(){each(x,function(u){var h=f(u);P.typeLine(tag?nm+' ('+x+') = '+h:h+(bin?' *':'  ')+x)})})});
  P.queue(function(){if(rc)P.status(rc)});
})}

/* ---------- envsubst: $VAR and ${VAR} from the environment (empty when unset); with a format, only the variables it names ---------- */
function envsubst(a){
  var only=null,vars=false,ops=[];
  a.forEach(function(x){if(x==='-v'||x==='--variables')vars=true;else ops.push(x)});
  if(ops.length>1){P.tryHelp('envsubst','too many arguments',1);return}
  var RE=/\$(\{([A-Za-z_][A-Za-z0-9_]*)\}|([A-Za-z_][A-Za-z0-9_]*))/g;
  if(ops.length){only={};var m;while((m=RE.exec(ops[0])))only[m[2]||m[3]]=true;RE.lastIndex=0}
  if(vars){if(!only){err('envsubst: missing arguments');st(1);return}say(Object.keys(only));return}
  var E=D.envAll();
  readIn(function(L){
    var t=L.join('\n')+(L.length&&!L.open?'\n':'');
    open(t.replace(RE,function(all,b,n1,n2){var n=n1||n2;if(only&&!only[n])return all;return P.has(E,n)?E[n]:''}));
  });
}

/* ---------- gettext and ngettext: with no catalogue for these words, the words themselves ---------- */
function gesc(s){return s.replace(/\\([abfnrtv\\]|[0-7]{1,3})/g,function(m,c){return /[0-7]/.test(c)?String.fromCharCode(parseInt(c,8)):{a:'\x07',b:'\b',f:'\f',n:'\n',r:'\r',t:'\t',v:'\v','\\':'\\'}[c]}).replace(/\\c[\s\S]*$/,'')}
function gettextArgs(me,a){
  var o={s:false,n:false,e:false},ops=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-d'||x==='--domain'){i++;continue}if(/^--domain=/.test(x)||/^-d./.test(x))continue;
    if(x==='--'){ops=ops.concat(a.slice(i+1));break}
    if(/^-[a-zA-Z]+$/.test(x)){for(var j=1;j<x.length;j++){var c=x.charAt(j);if(c==='s'&&me==='gettext')o.s=true;else if(c==='n'&&me==='gettext')o.n=true;else if(c==='e')o.e=true;else if(c==='E')o.e=false;
      else{P.tryHelp(me,"invalid option -- '"+c+"'",1);return null}}continue}
    ops.push(x);
  }
  o.ops=ops;return o;
}
function gettext(a){
  var o=gettextArgs('gettext',a);if(!o)return;
  var f=function(s){return o.e?gesc(s):s};
  if(o.s){open(o.ops.map(f).join(' ')+(o.n?'':'\n'));return}
  if(!o.ops.length){err('gettext: missing arguments');st(1);return}
  if(o.ops.length>2){err('gettext: too many arguments');st(1);return}
  open(f(o.ops[o.ops.length-1]));
}
function ngettext(a){
  var o=gettextArgs('ngettext',a);if(!o)return;
  var ops=o.ops;
  if(ops.length<3){err('ngettext: missing arguments');st(1);return}
  if(ops.length>4){err('ngettext: too many arguments');st(1);return}
  if(ops.length===4)ops=ops.slice(1);
  var n=/^\d+$/.test(ops[2])?+ops[2]:null,s=n===1?ops[0]:ops[1]; /* a count that is no number is taken as many */
  open(o.e?gesc(s):s);
}

/* ---------- mountpoint: the file systems mount lists ---------- */
var MOUNTS={'/':'254:1','/sys':'0:21','/proc':'0:22','/dev':'0:6','/dev/pts':'0:24','/run':'0:25','/sys/kernel/security':'0:7','/dev/shm':'0:26','/run/lock':'0:27',
  '/sys/fs/cgroup':'0:28','/sys/fs/pstore':'0:29','/sys/fs/bpf':'0:31','/proc/sys/fs/binfmt_misc':'0:32','/dev/hugepages':'0:33','/dev/mqueue':'0:20','/sys/kernel/debug':'0:8',
  '/sys/kernel/tracing':'0:13','/sys/fs/fuse/connections':'0:35','/sys/kernel/config':'0:36','/tmp':'0:30','/boot/efi':'254:15','/run/user/1001':'0:47'};
var BLOCK={'/dev/vda':'254:0','/dev/vda1':'254:1','/dev/vda14':'254:14','/dev/vda15':'254:15'};
function mountpoint(a){
  var q=false,dev=false,x=false,ops=[];
  for(var i=0;i<a.length;i++){var w=a[i];
    if(w==='--quiet')q=true;else if(w==='--fs-devno')dev=true;else if(w==='--devno')x=true;else if(w==='--nofollow')continue;
    else if(/^-[qdxn]+$/.test(w)){if(/q/.test(w))q=true;if(/d/.test(w))dev=true;if(/x/.test(w))x=true}
    else if(/^-/.test(w)){P.exec('mountpoint --bogus');return}else ops.push(w);
  }
  if(ops.length!==1){P.tryHelp('mountpoint','bad usage',1);return}
  var p=ops[0],n=P.find(p);
  if(!n){if(!q)err('mountpoint: '+p+': No such file or directory');st(1);return}
  var abs=P.pathOf(n);
  if(x){if(BLOCK[abs]){if(!q)P.typeLine(BLOCK[abs]);return}if(!q)err('mountpoint: '+p+': not a block device');st(32);return}
  if(n.type==='d'&&MOUNTS[abs]){if(!q)P.typeLine(dev?MOUNTS[abs]:p+' is a mountpoint');return}
  if(!q&&!dev)P.typeLine(p+' is not a mountpoint');
  st(32);
}

/* ---------- tput: the vt220's terminfo entry; the strings to a pipe or a file as bytes, clear to the glass as clear does ---------- */
var VT220={bold:'\x1b[1m',sgr0:'\x1b[m\x1b(B',clear:'\x1b[H\x1b[J',smso:'\x1b[7m',rmso:'\x1b[27m',rev:'\x1b[7m',smul:'\x1b[4m',rmul:'\x1b[24m',el:'\x1b[K',el1:'\x1b[1K',ed:'\x1b[J',
  home:'\x1b[H',civis:'\x1b[?25l',cnorm:'\x1b[?25h',blink:'\x1b[5m',cuu1:'\x1b[A',cud1:'\n',cuf1:'\x1b[C',cub1:'\b',bel:'\x07',cr:'\r',ind:'\n',ri:'\x1bM',sc:'\x1b7',rc:'\x1b8',
  smcup:'',rmcup:'',dl1:'\x1b[M',il1:'\x1b[L',dch1:'\x1b[P',ich1:'',smir:'\x1b[4h',rmir:'\x1b[4l',smacs:'\x1b(0$<2>',rmacs:'\x1b(B$<4>',flash:'\x1b[?5h$<200/>\x1b[?5l',ht:'\t',hts:'\x1bH',tbc:'\x1b[3g',
  kbs:'\b',kcuu1:'\x1b[A',kcud1:'\x1b[B',kcuf1:'\x1b[C',kcub1:'\x1b[D',is2:'\x1b[?7h\x1b[>\x1b[?1h\x1b F\x1b[?4l',rs1:'\x1bc\x1b[?3l'};
var VTNUM={cols:80,lines:24,it:8,colors:-1,pairs:-1,lm:0,vt:-1},VTBOOL={am:1,mir:1,msgr:1,xenl:1,xon:1,eslok:1,hs:1,mc5i:1},VTP={cup:function(r,c){return '\x1b['+(+r+1)+';'+(+c+1)+'H'},
  cub:function(n){return '\x1b['+n+'D'},cuf:function(n){return '\x1b['+n+'C'},cuu:function(n){return '\x1b['+n+'A'},cud:function(n){return '\x1b['+n+'B'},
  dch:function(n){return '\x1b['+n+'P'},dl:function(n){return '\x1b['+n+'M'},il:function(n){return '\x1b['+n+'L'},ech:function(n){return '\x1b['+n+'X'},
  csr:function(a,b){return '\x1b['+(+a+1)+';'+(+b+1)+'r'}};
var CUP='\x1b[%i%p1%d;%p2%dH';
function tiOut(term,reset){ /* tput init and reset: reset_cmd.c's strings (rs1 or is1, rs2 or is2, mgc, the rf or if file, rs3 or is3) as tset sends them, but to
                               standard output and without tset's \r; status 0 (real trixie: f15-debb/real/c2.raw, c3.raw) */
  P.queue(function(){if(!D.tiInit)return P.load(['progs-mz.js'])});
  P.queue(function(){if(D.tiInit&&!D.terminfo)return P.load(['terminfo.js'])});
  P.queue(function(){
    var o=D.tiInit?D.tiInit(term,reset):null;if(o===null){err('tput: unknown terminal "'+term+'"');st(3);return}
    D.tiTty(D.tiFind(term),reset);if(!o)return; /* a description terminfo.js does not have */
    var tty=!P.piped(),L=o.split('\n'),last=L.pop();
    if(tty){ /* send_init_strings() sends them with the tty's opost off: a LF goes down in the same column, where the VT220's autowrap left
                the cursor (real trixie console: tput reset leaves the prompt 40 columns in at 80 columns, g8-deb/vm/out/dec.txt c01) */
      var W=P.columns()||80,c=0,wr=false;
      L=o.split('\n').map(function(l,k){var s=(k&&c?'\x1b['+(c+1)+'G':'')+l;
        for(var j=0;j<l.length;j++){var x=l.charAt(j);
          if(x==='\x1b'){var m=/^\x1b(\[[0-?]*[ -\/]*[@-~]?|\][^\x07\x1b]*\x07?|[ -\/]*.)/.exec(l.slice(j));j+=(m?m[0].length:1)-1;if(m&&m[0]==='\x1bc'){c=0;wr=false}continue}
          if(x==='\r'){c=0;wr=false}else if(x==='\b'){if(c)c--;wr=false}else if(x==='\t'){c=Math.min(W-1,(Math.floor(c/8)+1)*8)}
          else if(x>=' '){if(wr){c=0;wr=false}if(c===W-1)wr=true;else c++}}
        wr=false;return s});
      last=L.pop();
    }
    L.forEach(function(l){P.typeLine(l,null,null,tty?{glass:true}:{raw:true})});
    if(last)P.typeLine(last,null,null,tty?{glass:true,open:true}:{raw:true,open:true});
  });
}
function tput(a,raw,w){
  var term=(D.envAll().TERM||'vt220'),i=0;
  /* tput.c check_aliases: run as reset, init or clear (a link or a copy by that name), it is that command, getopt "T:Vvx" (no -S),
     its usage only the options it takes, status 2; it does that command first, then each word after the options as a capability */
  var me=w&&w[0]?String(w[0]).replace(/^.*\//,''):'tput',alias=/^(reset|init|clear)$/.test(me)?me:null;
  while(i<a.length&&/^-/.test(a[i])){
    if(a[i]==='-T'){term=a[i+1];i+=2;continue}if(/^-T./.test(a[i])){term=a[i].slice(2);i++;continue}
    if(a[i]==='-x'||a[i]==='-v'){i++;continue}if(a[i]==='-V'){P.typeLine('ncurses 6.5.20250216');return}
    if(alias){var bc=/^-(?:[Vvx]*)(.)/.exec(a[i]);err("tput: invalid option -- '"+(bc?bc[1]:'-')+"'");
      ['Usage: '+alias+' [options] [command]','','Options:','  -T TERM     use this instead of $TERM','  -V          print curses-version','  -x          do not try to clear scrollback'].forEach(function(l){err(l)});st(2);return}
    P.exec('tput --bogus');return;
  }
  if(alias){
    if(alias!=='clear')tiOut(term,alias==='reset'); /* the login has its terminal as the controlling one, whatever its input is: no "terminal attributes" error */
    else if(!P.piped())P.clear();else open(VT220.clear.replace(/\$<[^>]*>/g,''));
    if(i>=a.length)return;
  }
  var cap=a[i],args=a.slice(i+1);
  if(cap===undefined){P.exec('tput');return}
  if(cap==='init'||cap==='reset'){tiOut(term,cap==='reset');return} /* from terminfo.js, which knows more terminals than the table below */
  var xterm=/^xterm/.test(term);
  if(!/^(vt220|vt100|vt102|xterm|xterm-256color|linux|dumb|ansi)$/.test(term)){err('tput: unknown terminal "'+term+'"');st(3);return}
  if(cap==='longname'){open(xterm?'xterm terminal emulator (X Window System)':term==='vt220'?'DEC VT220':term);return}
  if(P.has(VTNUM,cap)){var v=VTNUM[cap];
    if(cap==='cols')v=+(D.envAll().COLUMNS)||(D.TT&&D.TT.cols)||80;if(cap==='lines')v=+(D.envAll().LINES)||(D.TT&&D.TT.rows)||24;
    if(cap==='colors')v=xterm?(/256/.test(term)?256:8):-1;
    P.typeLine(String(v));return}
  if(P.has(VTBOOL,cap)){if(cap==='hs')st(1);return} /* a boolean answers by its status: the vt220's entry has no status line */
  var s=VTP[cap]?(args.length?VTP[cap].apply(null,args):cap==='cup'?CUP:null):VT220[cap];
  if(cap==='setaf'||cap==='setab'||cap==='dim'||cap==='sitm'||cap==='ritm'){if(cap!=='dim'&&!args.length){st(1)}return} /* none on a vt220 */
  if(s===undefined||s===null){err("tput: unknown terminfo capability '"+cap+"'");st(4);return}
  s=s.replace(/\$<[^>]*>/g,'');
  if(cap==='clear'&&!P.piped()){P.clear();return}
  if(!P.piped())return; /* the glass takes no escape sequences from here */
  open(s);
}

/* ---------- openssl: version, dgst and its digests by name, rand ---------- */
var DG={md5:['md5sum','MD5'],sha1:['sha1sum','SHA1'],sha224:['sha224sum','SHA2-224'],sha256:['sha256sum','SHA2-256'],sha384:['sha384sum','SHA2-384'],sha512:['sha512sum','SHA2-512'],blake2b512:['b2sum','BLAKE2B-512']};
function openssl(a){
  var c=a[0],r=a.slice(1);
  if(c==='version'){
    if(!r.length){P.typeLine('OpenSSL 3.5.7 9 Jun 2026 (Library: OpenSSL 3.5.7 9 Jun 2026)');return}
    return false;
  }
  if(c==='dgst'||DG[c]){withCore(function(){
    var alg=DG[c]?c:null,rev=false,files=[],deflt=!alg;
    for(var i=0;i<r.length;i++){var x=r[i];
      if(x==='-r'){rev=true;continue}
      if(/^-/.test(x)&&x!=='-'){var k=x.slice(1).toLowerCase();if(DG[k]){alg=k;deflt=false;continue}
        err('dgst: Unknown option or message digest: '+x.slice(1));err('dgst: Use -help for summary.');st(1);return}
      files.push(x);
    }
    if(!alg)alg='sha256';
    var f=D.HASH[DG[alg][0]][1],nm=deflt?'SHA256':DG[alg][1],rc=0;
    function show(name,u){var h=f(u);P.typeLine(rev?h+' *'+name:nm+'('+name+')= '+h)}
    if(!files.length){stdinBytes(function(u){var h=f(u);P.typeLine(rev?h+' *stdin':nm+'(stdin)= '+h)});return}
    files.forEach(function(x){P.queue(function(){var b=fileBytes(x);
      if(b.why){var tid=(0x40000000+P.hash(x,0x3fffffff)).toString(16).toUpperCase()+'0000';
        err(x+': '+b.why);err(tid+':error:80000002:system library:file_ctrl:'+b.why+':../crypto/bio/bss_file.c:299:calling fopen('+x+', r)');
        err(tid+':error:10080002:BIO routines:file_ctrl:system lib:../crypto/bio/bss_file.c:302:');rc=1;return}
      show(x,b.u)})});
    P.queue(function(){if(rc)P.status(rc)});
  });return}
  if(c==='rand'){
    var hx=false,b64=false,num=null;
    for(var j=0;j<r.length;j++){if(r[j]==='-hex')hx=true;else if(r[j]==='-base64')b64=true;else num=r[j]}
    if(num===null){if(hx||b64)P.typeLine('');return}
    var m=/^(\d+)([KMGT]?)$/.exec(num);
    if(!m){err('Invalid size suffix '+num.replace(/^\d+/,''));err('rand: Use -help for summary.');st(1);return}
    if(!hx&&!b64)return false;
    var n=+m[1]*({'':1,K:1024,M:1048576,G:1073741824,T:1099511627776}[m[2]]),u=new Uint8Array(Math.min(n,1048576));crypto.getRandomValues(u);
    if(hx){var t='';for(var q=0;q<u.length;q++)t+=u[q].toString(16).padStart(2,'0');P.typeLine(t);return}
    var bs='';for(q=0;q<u.length;q++)bs+=String.fromCharCode(u[q]);var e=btoa(bs),L=[];for(q=0;q<e.length;q+=64)L.push(e.slice(q,q+64));say(L);return;
  }
  if(!/^(help|asn1parse|ca|ciphers|cmp|cms|crl|crl2pkcs7|dhparam|dsa|dsaparam|ec|ecparam|enc|engine|errstr|gendsa|genpkey|genrsa|info|kdf|list|mac|nseq|ocsp|passwd|pkcs12|pkcs7|pkcs8|pkey|pkeyparam|pkeyutl|prime|req|rsa|rsautl|s_client|s_server|s_time|sess_id|skeyutl|smime|speed|spkac|srp|storeutl|ts|verify|x509)$/.test(c)){
    err("Invalid command '"+c+"'; type \"help\" for a list.");st(1);return}
  return false;
}

D.progArgs={lsb_release:lsb,ldd:ldd,getconf:getconf,shasum:shasum,envsubst:envsubst,gettext:gettext,ngettext:ngettext,mountpoint:mountpoint,tput:tput,openssl:openssl,
  'dpkg-query':function(a,raw,w){D.dpkgQuery(a,raw,w)}};

/* ---------- grep 3.11's egrep, fgrep and rgrep: Debian's scripts, exec grep -E, -F and -r ---------- */
function cmdLine(W){return W.map(shq).join(' ')}
function grepAs(flag){return function(a){P.exec('grep '+flag+(a.length?' '+cmdLine(a):''))}}
function rgrep(a){ /* grep -r: the files under each folder named (under . when none is, named without ./), with their names */
  var O=[],pat=null,F=[],i=0,hasPat=false;
  for(;i<a.length;i++){var x=a[i];
    if(x==='--'){i++;break}
    if(/^-[efABCmd]$/.test(x)||/^--(regexp|file|after-context|before-context|context|max-count|directories|include|exclude|exclude-dir)$/.test(x)){O.push(x,a[++i]);if(/^-[ef]$|^--(regexp|file)$/.test(x))hasPat=true;continue}
    if(/^-./.test(x)){O.push(x);if(/^-[^-]*[ef]/.test(x))hasPat=true;continue}
    if(!hasPat&&pat===null){pat=x;continue}
    F.push(x);
  }
  for(;i<a.length;i++){if(!hasPat&&pat===null)pat=a[i];else F.push(a[i])}
  if(!hasPat&&pat===null){P.exec('grep -r');return}
  var list=[],multi=!F.length||F.length>1;
  function walk(rel,abs){var node=P.find(abs);if(!node||node.type!=='d')return;
    Object.keys(node.kids||{}).sort().forEach(function(k){var ab=abs.replace(/\/$/,'')+'/'+k,c=P.find(ab),r=rel?rel.replace(/\/$/,'')+'/'+k:k;if(!c)return;if(c.type==='d')walk(r,ab);else if(c.type==='f')list.push(r)})}
  function under(f,strip){var n=P.find(P.norm(f));if(!n||n.type!=='d'){list.push(f);return}multi=true;walk(strip?'':f,P.norm(f))}
  if(!F.length)under('.',true);else F.forEach(function(f){under(f,false)});
  if(!list.length){P.queue(function(){P.status(1)});return}
  P.exec('grep '+(multi?'-H ':'')+cmdLine(O.concat(hasPat?[]:['--',pat],list)));
}

/* ---------- util-linux 2.41's flock, setsid, setarch, taskset, chrt, ionice, renice, rename.ul and fallocate ---------- */
function utilErr(me,s,rc){P.tryHelp(me,s,rc)}
function procOf(pid,fn){ /* the process with that pid, or null */
  function look(){var L=D.procList?D.procList():[];fn(L.filter(function(p){return String(p.pid)===String(pid)})[0]||null)}
  if(D.procList){look();return}P.queue(function(){return P.load(['coreutils.js'])});P.queue(look);
}
function runStatus(line,fn){P.exec(line);P.queue(function(){fn(P.statusNow())})} /* the command's exit status, to fn */
function execAs(me,R,miss,fn){ /* run the program R as me runs it (execvp): one that is not there is me's error, with status miss */
  P.queue(function(){P.exec('type '+shq(R[0])+' > /dev/null 2>&1')});
  P.queue(function(){if(P.statusNow()){err(me+': failed to execute '+R[0]+': No such file or directory');st(miss);return}runStatus(cmdLine(R),fn)});
}
function flock(a){
  var i=0,cmd=null,opts='sxeunwoEF';
  for(;i<a.length;i++){var x=a[i];
    if(x==='--'){i++;break}
    if(/^--/.test(x)){if(/^--(shared|exclusive|unlock|nonblock|nb|no-fork|close|verbose)$/.test(x))continue;if(/^--(timeout|wait|conflict-exit-code)$/.test(x)){i++;continue}if(/^--(timeout|wait|conflict-exit-code)=/.test(x))continue;if(x==='--command'){cmd=a[++i];continue}return false}
    if(x.charAt(0)==='-'&&x.length>1){for(var j=1;j<x.length;j++){var c=x.charAt(j);if('wE'.indexOf(c)>=0){if(j===x.length-1)i++;break}if(opts.indexOf(c)<0){utilErr('flock',"invalid option -- '"+c+"'",64);return}}continue}
    break;
  }
  var R=a.slice(i);
  if(!R.length){utilErr('flock','not enough arguments',64);return}
  var f=R[0],rest=R.slice(1);
  if(rest.length>=1&&(rest[0]==='-c'||rest[0]==='--command')){cmd=rest[1];if(cmd===undefined){utilErr('flock','-c requires exactly one command argument',64);return}rest=[]}
  else if(cmd===null&&!rest.length){ /* a file descriptor number, which this shell does not have open */
    err(/^\d+$/.test(f)?'flock: '+f+': Bad file descriptor':"flock: bad file descriptor: '"+f+"'");st(64);return}
  var abs=P.norm(f),n=P.find(abs);
  if(!n){var dir=abs.replace(/\/[^\/]*$/,'')||'/',dn=P.find(dir);
    if(!dn||dn.type!=='d'){err('flock: cannot open lock file '+f+': No such file or directory');st(66);return}
    if(!P.canWrite(abs)){err('flock: cannot open lock file '+f+': Permission denied');st(73);return}
    P.writeFile(abs,[],false);}
  if(cmd!==null){runStatus('sh -c '+shq(cmd),function(s){P.status(s)});return}
  execAs('flock',rest,69,function(s){P.status(s)});
}
function setsid(a){
  var wait=false,i=0;
  for(;i<a.length;i++){var x=a[i];if(x==='--'){i++;break}if(x==='-w'||x==='--wait'){wait=true;continue}if(x==='-c'||x==='--ctty'||x==='-f'||x==='--fork')continue;if(/^-./.test(x))return false;break}
  var R=a.slice(i);
  if(!R.length){utilErr('setsid','no command specified',1);return}
  /* run from an interactive shell the program leads its process group, so setsid forks it and is done; with -w it waits */
  execAs('setsid',R,1,function(s){P.status(wait?s:0)});
}
var ARCH32=['i386','i486','i586','i686','athlon','linux32'],ARCH64=['x86_64','linux64'];
function setarch(a,raw,w){
  var me=(w&&w[0]||'setarch').replace(/^.*\//,''),arch=null,i=0;
  if(me!=='setarch')arch=me;
  else{
    if(a[0]==='--list'){P.say(['uname26','linux32','linux64','i386','i486','i586','i686','athlon','x86_64']);return}
    if(!a.length||a[0].charAt(0)==='-'){if(!a.length){err('setarch: no architecture argument or personality flags specified');st(1);return}return false}
    arch=a[0];i=1;
  }
  if(ARCH32.indexOf(arch)<0&&ARCH64.indexOf(arch)<0){err('setarch: '+arch+': Unrecognized architecture');st(1);return}
  for(;i<a.length;i++){var x=a[i];if(x==='--'){i++;break}if(/^-[RFZLXBIST3v]+$/.test(x)||/^--(addr-no-randomize|fdpic-funcptrs|mmap-page-zero|addr-compat-layout|read-implies-exec|32bit|short-inode|whole-seconds|sticky-timeouts|3gb|4gb|verbose)$/.test(x))continue;if(/^-/.test(x))return false;break}
  var R=a.slice(i);if(!R.length)R=['/bin/sh'];
  /* a 32-bit personality: uname says i686 for the machine */
  var line=cmdLine(R);if(ARCH32.indexOf(arch)>=0&&/^(\/usr\/bin\/|\/bin\/)?(uname|arch)$/.test(R[0]))line+=" | sed 's/x86_64/i686/g'";
  runStatus(line,function(s){P.status(s)});
}
function cpus(){return D.ncpu||2}
function maskOf(n){return ((1<<n)-1).toString(16)}
function listOf(n){return n===1?'0':'0-'+(n-1)}
function taskset(a){
  var pflag=false,cflag=false,all=false,i=0;
  for(;i<a.length;i++){var x=a[i];if(x==='--')break;if(/^-[pca]+$/.test(x)){pflag=pflag||/p/.test(x);cflag=cflag||/c/.test(x);all=all||/a/.test(x);continue}
    if(x==='--pid'){pflag=true;continue}if(x==='--cpu-list'){cflag=true;continue}if(x==='--all-tasks'){all=true;continue}if(/^-/.test(x))return false;break}
  var R=a.slice(i);if(R[0]==='--')R=R.slice(1);
  var n=cpus(),what=cflag?'list':'mask',cur=cflag?listOf(n):maskOf(n);
  if(pflag){
    if(!R.length||R.length>2){utilErr('taskset','bad usage',1);return}
    var pid=R[R.length-1];
    procOf(pid,function(p){
      if(!p){err("taskset: failed to get pid "+pid+"'s affinity: No such process");P.status(1);return}
      var out=["pid "+pid+"'s current affinity "+what+": "+cur];
      if(R.length===2){
        var m=R[0],v=cflag?(/^[0-9,-]+$/.test(m)?m:null):(/^(0x)?[0-9a-f]+$/i.test(m)?parseInt(m,16)&parseInt(maskOf(n),16):null);
        if(v===null||v===0){P.say(out);err("taskset: failed to set pid "+pid+"'s affinity: Invalid argument");P.status(1);return}
        if(!p.mine&&!P.isRoot()){P.say(out);err("taskset: failed to set pid "+pid+"'s affinity: Operation not permitted");P.status(1);return}
        out.push("pid "+pid+"'s new affinity "+what+": "+(cflag?m:v.toString(16)));
      }
      P.say(out);
    });
    return;
  }
  if(R.length<2){utilErr('taskset','bad usage',1);return}
  var mk=R[0];
  if(!cflag&&!(/^(0x)?[0-9a-f]+$/i.test(mk)&&parseInt(mk,16)&parseInt(maskOf(n),16))){err("taskset: failed to set pid "+(P.bourne&&P.bourne.pid?P.bourne.pid():'0')+"'s affinity: Invalid argument");st(1);return}
  execAs('taskset',R.slice(1),1,function(s){P.status(s)});
}
var NICE={}; /* the niceness renice gave the processes of this session */
function chrt(a){
  var pol=null,pflag=false,i=0,P0={'-o':'SCHED_OTHER','--other':'SCHED_OTHER','-f':'SCHED_FIFO','--fifo':'SCHED_FIFO','-r':'SCHED_RR','--rr':'SCHED_RR','-b':'SCHED_BATCH','--batch':'SCHED_BATCH','-i':'SCHED_IDLE','--idle':'SCHED_IDLE','-d':'SCHED_DEADLINE','--deadline':'SCHED_DEADLINE'};
  for(;i<a.length;i++){var x=a[i];
    if(x==='-m'||x==='--max'){P.say(['SCHED_OTHER min/max priority\t: 0/0','SCHED_FIFO min/max priority\t: 1/99','SCHED_RR min/max priority\t: 1/99','SCHED_BATCH min/max priority\t: 0/0','SCHED_IDLE min/max priority\t: 0/0','SCHED_DEADLINE min/max priority\t: 0/0']);return}
    if(P0[x]){pol=P0[x];continue}if(x==='-p'||x==='--pid'){pflag=true;continue}if(x==='--')break;if(/^-/.test(x))return false;break}
  var R=a.slice(i);if(R[0]==='--')R=R.slice(1);
  if(pflag&&R.length===1){
    var pid=R[0];
    procOf(pid,function(p){
      if(!p){err("chrt: failed to get pid "+pid+"'s policy: No such process");P.status(1);return}
      P.say(["pid "+pid+"'s current scheduling policy: SCHED_OTHER","pid "+pid+"'s current scheduling priority: 0","pid "+pid+"'s current runtime parameter: 2100000"]);
    });
    return;
  }
  if(R.length<(pflag?2:2)){utilErr('chrt','bad usage',1);return}
  var pr=R[0],pv=+pr;pol=pol||'SCHED_RR';
  if(!/^\d+$/.test(pr)){err('chrt: invalid priority argument: \''+pr+'\'');st(1);return}
  var lo=/FIFO|RR/.test(pol)?1:0,hi=/FIFO|RR/.test(pol)?99:0;
  if(pv<lo||pv>hi){err('chrt: unsupported priority value for the policy: '+pr+': see --max for valid range');st(1);return}
  if(/FIFO|RR|DEADLINE/.test(pol)&&!P.isRoot()){err("chrt: failed to set pid "+(pflag?R[1]:'0')+"'s policy: Operation not permitted");st(1);return}
  if(pflag){procOf(R[1],function(p){if(!p){err("chrt: failed to set pid "+R[1]+"'s policy: No such process");P.status(1)}});return}
  execAs('chrt',R.slice(1),1,function(s){P.status(s)});
}
function ionice(a){
  var cls=null,lev=null,pids=[],i=0,R;
  for(;i<a.length;i++){var x=a[i],m;
    if(x==='-c'||x==='--class'){cls=a[++i];continue}if((m=/^-c(.+)$/.exec(x))){cls=m[1];continue}
    if(x==='-n'||x==='--classdata'){lev=a[++i];continue}if((m=/^-n(.+)$/.exec(x))){lev=m[1];continue}
    if(x==='-p'||x==='--pid'){i++;while(i<a.length&&/^\d+$/.test(a[i]))pids.push(a[i++]);i--;continue}
    if(x==='-t'||x==='--ignore')continue;if(x==='--')break;if(/^-/.test(x))return false;break}
  R=a.slice(i);if(R[0]==='--')R=R.slice(1);
  var cn={'0':'none','none':'none','1':'realtime','realtime':'realtime','2':'best-effort','best-effort':'best-effort','3':'idle','idle':'idle'}[cls===null?'':cls];
  if(cls!==null&&!cn){err('ionice: unknown scheduling class: \''+cls+'\'');st(1);return}
  if(cls===null&&!pids.length&&!R.length){P.say(['none: prio 0']);return}
  if(cls===null&&pids.length){
    var out=[],bad=false,k=0;
    (function next(){if(k>=pids.length){if(out.length)P.say(out);if(bad)P.status(1);return}var pid=pids[k++];
      procOf(pid,function(p){if(!p){if(out.length){P.say(out);out=[]}err('ionice: ioprio_get failed: No such process');bad=true}else out.push((pids.length>1?pid+': ':'')+'none: prio 0');next()})})();
    return;
  }
  if(cn==='realtime'&&!P.isRoot()){err('ionice: ioprio_set failed: Operation not permitted');st(1);return}
  if(pids.length){var j=0;(function nx(){if(j>=pids.length)return;var pid=pids[j++];procOf(pid,function(p){if(!p){err('ionice: ioprio_set failed: No such process');P.status(1)}else nx()})})();return}
  if(!R.length){P.say(['none: prio 0']);return}
  execAs('ionice',R,1,function(s){P.status(s)});
}
function renice(a){
  var who='p',pr=null,ids=[],i=0;
  if(!a.length){utilErr('renice','not enough arguments',1);return}
  if(a[0]==='-n'||a[0]==='--priority'){pr=a[1];i=2}else if(/^--priority=/.test(a[0])){pr=a[0].slice(11);i=1}else{pr=a[0];i=1}
  if(pr===undefined||!/^[+-]?\d+$/.test(pr)){if(pr===undefined||a.length<2){utilErr('renice','not enough arguments',1);return}P.tryHelp('renice','invalid priority \''+pr+'\'',1);return}
  for(;i<a.length;i++){var x=a[i];if(x==='-p'||x==='--pid'){who='p';continue}if(x==='-g'||x==='--pgrp'){who='g';continue}if(x==='-u'||x==='--user'){who='u';continue}ids.push(x)}
  if(!ids.length){utilErr('renice','not enough arguments',1);return}
  var n=Math.max(-20,Math.min(19,+pr)),out=[],bad=false,k=0,kind={p:'process ID',g:'process group ID',u:'user ID'}[who];
  (function next(){
    if(k>=ids.length){if(out.length)P.say(out);if(bad)P.status(1);return}
    var id=ids[k++];
    if(who==='u'){var uid=id===P.st.user?String(D.uid||1000):/^\d+$/.test(id)?id:null;
      if(uid===null){if(out.length){P.say(out);out=[]}err('renice: unknown user '+id);bad=true;return next()}
      var o=NICE['u'+uid]||0;if(n<o&&!P.isRoot()){if(out.length){P.say(out);out=[]}err('renice: failed to set priority for '+uid+' ('+kind+'): Permission denied');bad=true;return next()}
      NICE['u'+uid]=n;out.push(uid+' ('+kind+') old priority '+o+', new priority '+n);return next()}
    procOf(id,function(p){
      if(!p){if(out.length){P.say(out);out=[]}err('renice: failed to get priority for '+id+' ('+kind+'): No such process');bad=true;return next()}
      var o=NICE[id]||0;
      if(!p.mine&&!P.isRoot()){if(out.length){P.say(out);out=[]}err('renice: failed to set priority for '+id+' ('+kind+'): Operation not permitted');bad=true;return next()}
      if(n<o&&!P.isRoot()){if(out.length){P.say(out);out=[]}err('renice: failed to set priority for '+id+' ('+kind+'): Permission denied');bad=true;return next()}
      NICE[id]=n;out.push(id+' ('+kind+') old priority '+o+', new priority '+n);next();
    });
  })();
}
function renameUl(a){
  var v=false,no=false,noOver=false,all=false,last=false,i=0;
  for(;i<a.length;i++){var x=a[i];if(x==='--'){i++;break}
    if(/^-[vnoal]+$/.test(x)){v=v||/v/.test(x);no=no||/n/.test(x);noOver=noOver||/o/.test(x);all=all||/a/.test(x);last=last||/l/.test(x);continue}
    if(/^--(verbose|no-act|no-overwrite|all|last)$/.test(x)){var k=x.slice(2);if(k==='verbose')v=true;else if(k==='no-act')no=true;else if(k==='no-overwrite')noOver=true;else if(k==='all')all=true;else last=true;continue}
    if(/^-./.test(x))return false;break}
  var R=a.slice(i);
  if(R.length<3){utilErr('rename.ul','not enough arguments',1);return}
  var from=R[0],to=R[1],files=R.slice(2),ok=0,failed=0,out=[];
  files.forEach(function(f){
    var abs=P.norm(f),n=P.find(abs,true);
    if(!n){if(out.length){P.say(out);out=[]}err('rename.ul: '+f+': not accessible: No such file or directory');failed++;return}
    var slash=f.lastIndexOf('/'),dir=f.slice(0,slash+1),base=f.slice(slash+1),pos=last?base.lastIndexOf(from):base.indexOf(from);
    if(!from.length||pos<0)return;
    var nb=all?base.split(from).join(to):base.slice(0,pos)+to+base.slice(pos+from.length),nf=dir+nb;
    if(noOver&&P.find(P.norm(nf),true)){if(v)out.push("Skipping existing file: `"+nf+"'");return}
    if(!no){
      var src=abs.replace(/\/[^\/]*$/,'')||'/';
      if(!P.canWrite(abs)){if(out.length){P.say(out);out=[]}err('rename.ul: '+f+': rename to '+nf+' failed: Permission denied');failed++;return}
      P.queue(function(){P.exec('mv -f -- '+shq(f)+' '+shq(nf))});
    }
    if(v)out.push("`"+f+"' -> `"+nf+"'");
    ok++;
  });
  P.queue(function(){if(out.length)P.say(out);P.status(failed?(ok?2:1):(ok?0:4))});
}
function sizeArg(s){var m=/^(\d+)(?:(K|M|G|T|P|E|Z|Y)(iB)?|(KB|MB|GB|TB|PB|EB|ZB|YB))?$/i.exec(s);if(!m)return null;var n=+m[1],u=(m[2]||m[4]||'').toUpperCase(),dec=!!m[4],i='KMGTPEZY'.indexOf(u.charAt(0));return u?n*Math.pow(dec?1000:1024,i+1):n}
function fallocate(a){
  var len=null,off=0,i=0,mode='';
  for(;i<a.length;i++){var x=a[i],m;
    if(x==='-l'||x==='--length'){len=a[++i];if(len===undefined){utilErr('fallocate',"option requires an argument -- 'l'",1);return}continue}if((m=/^-l(.+)$/.exec(x))||(m=/^--length=(.*)$/.exec(x))){len=m[1];continue}
    if(x==='-o'||x==='--offset'){off=a[++i];continue}if((m=/^-o(.+)$/.exec(x))||(m=/^--offset=(.*)$/.exec(x))){off=m[1];continue}
    if(/^-[nvxdzcpi]+$/.test(x)||/^--(keep-size|verbose|posix|dig-holes|zero-range|collapse-range|punch-hole|insert-range)$/.test(x)){mode+=x;continue}
    if(x==='--')continue;if(/^-./.test(x))return false;break}
  var R=a.slice(i);
  if(!R.length){utilErr('fallocate','no filename specified',1);return}
  if(mode&&!/^-[nvx]+$/.test(mode))return false;
  if(len===null){err('fallocate: no length argument specified');st(1);return}
  var L=sizeArg(len),O=off===0?0:sizeArg(String(off));
  if(L===null||L===0){err('fallocate: invalid length value specified');st(1);return}
  if(O===null){err('fallocate: invalid offset value specified');st(1);return}
  if(L+O>16*1048576){err('fallocate: fallocate failed: No space left on device');st(1);return} /* the sizes this terminal keeps in memory */
  var f=R[0],abs=P.norm(f),n=P.find(abs);
  if(n&&n.type==='d'){err('fallocate: cannot open '+f+': Is a directory');st(1);return}
  if(!n&&!P.canWrite(abs)||n&&!P.mayWrite(n)){err('fallocate: cannot open '+f+': Permission denied');st(1);return}
  var cur=n?D.bytesOf(P.text(n)):new Uint8Array(0),size=Math.max(cur.length,/n/.test(mode)?cur.length:L+O);
  if(size===cur.length&&n)return;
  var u=new Uint8Array(size);u.set(cur);
  var s='';for(var k=0;k<u.length;k+=8192)s+=String.fromCharCode.apply(null,Array.prototype.map.call(u.subarray(k,k+8192),function(b){return b>=1&&b<=5?0xE000+b:b}));
  var Ls=P.lines(s);Ls.raw=true;
  P.writeFile(abs,Ls,false);var nn=P.find(abs);if(nn)nn.bin=true;
}

/* ---------- perl 5.40's json_pp: JSON::PP 4.16's decoder and its pretty, canonical encoder ---------- */
function jsonPP(a){
  var from='json',to='json',opt='pretty';
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-f'){from=a[++i];continue}if(x==='-t'){to=a[++i];continue}if(x==='-json_opt'||x==='--json_opt'){opt=a[++i];continue}
    if(x==='-V'){P.say(['4.16']);return}if(x==='-v')continue;return false}
  if(from!=='json'||to!=='json'&&to!=='null')return false;
  var O={};(opt==='-'?'':opt||'').split(',').forEach(function(o){if(o)O[o.split('=')[0]]=true});
  for(var k in O)if(!/^(ascii|latin1|utf8|pretty|indent|space_before|space_after|relaxed|canonical|allow_nonref|allow_singlequote|allow_barekey|allow_bignum|loose|escape_slash|indent_length)$/.test(k)){err("'"+k+"' is not a valid json option at /usr/bin/json_pp line 57.");st(255);return}
  stdinBytes(function(u){
    var text='';for(var j=0;j<u.length;j++)text+=String.fromCharCode(u[j]); /* the decoder works on the UTF-8 bytes */
    var at=0,ch='',v;
    function next(){if(at>=text.length){ch=undefined;return ch}ch=text.charAt(at++);return ch}
    function fail(m){
      var s=text.slice(at),mess='';
      for(var q=0;q<s.length;q++){var c=s.charCodeAt(q),cc=s.charAt(q);mess+=cc==='\\'?'\\\\':/[\x20-\x7e]/.test(cc)?cc:'\\x{'+c.toString(16)+'}';if(mess.length>=20){mess+='...';break}}
      throw {json:m+', at character offset '+at+' (before "'+(mess||'(end of string)')+'")'};
    }
    function white(){while(ch!==undefined&&(ch===''||/^[ \t\r\n]$/.test(ch)))next()}
    function value(){white();if(ch===undefined)return undefined;if(ch==='{')return object();if(ch==='[')return array();if(ch==='"')return string();if(/[0-9]/.test(ch)||ch==='-')return number();return word()}
    function string(){
      var s='';
      if(ch==='"'){
        while(next()!==undefined){
          if(ch==='"'){next();return {s:utf8dec(s)}}
          if(ch==='\\'){next();var E={'"':'"','\\':'\\','/':'/','b':'\b','f':'\f','n':'\n','r':'\r','t':'\t'};
            if(ch!==undefined&&P.has(E,ch))s+=E[ch];
            else if(ch==='u'){var h='';for(var r=0;r<4;r++){next();if(ch===undefined||!/[0-9a-fA-F]/.test(ch))fail('unexpected end of string while parsing JSON string');h+=ch}
              var cp=parseInt(h,16);if(cp>=0xd800&&cp<0xdc00){if(text.substr(at,2)==='\\u'){var lo=parseInt(text.substr(at+2,4),16);if(lo>=0xdc00&&lo<0xe000){at+=6;cp=0x10000+(cp-0xd800)*1024+(lo-0xdc00)}else fail('surrogate pair expected')}else fail('missing low surrogate character in surrogate pair')}
              else if(cp>=0xdc00&&cp<0xe000)fail('missing high surrogate character in surrogate pair');
              s+=unescape(encodeURIComponent(String.fromCodePoint(cp)));}
            else{at-=2;fail('illegal backslash escape sequence in string')}
          }
          else{var c=ch.charCodeAt(0);if(c<0x20){at--;fail('invalid character 0x'+c.toString(16).toUpperCase()+' encountered while parsing JSON string')}s+=ch}
        }
      }
      fail('unexpected end of string while parsing JSON string');
    }
    function utf8dec(s){try{return decodeURIComponent(escape(s))}catch(e){return s}}
    function array(){
      var A=[];next();white();
      if(ch===']'){next();return A}
      while(ch!==undefined){A.push(value());white();if(ch===undefined)break;if(ch===']'){next();return A}if(ch!==',')break;next();white()}
      if(ch!==undefined&&ch!=='')at--;
      fail(', or ] expected while parsing array');
    }
    function object(){
      var o={},keys=[];next();white();
      if(ch==='}'){next();return {o:o,k:keys}}
      while(ch!==undefined){
        var kk=string().s;white();
        if(ch===undefined||ch!==':'){at--;fail("':' expected")}
        next();if(!P.has(o,kk))keys.push(kk);o[kk]=value();white();
        if(ch===undefined)break;if(ch==='}'){next();return {o:o,k:keys}}if(ch!==',')break;next();white();
      }
      if(ch!==undefined&&ch!=='')at--;
      fail(', or } expected while parsing object/hash');
    }
    function word(){
      var w=text.substr(at-1,4);
      if(w==='true'){at+=3;next();return true}if(w==='null'){at+=3;next();return null}
      if(w==='fals'){at+=3;if(text.charAt(at)==='e'){at++;next();return false}}
      at--;
      if(/^n/.test(w))fail("'null' expected");if(/^t/.test(w))fail("'true' expected");if(/^f/.test(w))fail("'false' expected");
      fail('malformed JSON string, neither array, object, number, string or atom');
    }
    function number(){
      var n='',dec=false,ex=false;
      if(ch==='-'){n='-';next();if(ch===undefined||!/\d/.test(ch))fail('malformed number (no digits after initial minus)')}
      if(ch==='0'){if(/^[0-9a-dfA-DF]/.test(text.charAt(at)))fail('malformed number (leading zero must not be followed by another digit)');n+=ch;next()}
      while(ch!==undefined&&/\d/.test(ch)){n+=ch;next()}
      if(ch==='.'){n+='.';dec=true;next();if(ch===undefined||!/\d/.test(ch))fail('malformed number (no digits after decimal point)');n+=ch;while(next()!==undefined&&/\d/.test(ch))n+=ch}
      if(ch==='e'||ch==='E'){n+=ch;ex=true;next();
        if(ch==='+'||ch==='-'){n+=ch;next();if(ch===undefined||/\D/.test(ch))fail('malformed number (no digits after exp sign)');n+=ch}
        else if(ch!==undefined&&/\d/.test(ch))n+=ch;else fail('malformed number (no digits after exp sign)');
        while(next()!==undefined&&/\d/.test(ch))n+=ch}
      if(!dec&&!ex){
        if(n.replace('-','').length>18)return {n:n}; /* longer than an IV's digits: kept as written */
        var b=BigInt(n);return {n:b.toString()};
      }
      return {n:gfmt(Number(n))};
    }
    function gfmt(x){ /* perl's %.15g */
      if(!isFinite(x))return x>0?'Inf':x<0?'-Inf':'NaN';if(x===0)return '0';
      var e=Math.floor(Math.log10(Math.abs(x))),s=x.toPrecision(15),m=/^(-?)(\d(?:\.\d+)?)e([+-]\d+)$/.exec(Number(s).toExponential(14));e=+m[3];
      if(e<-4||e>=15){var mant=m[2].replace(/\.?0+$/,'');return m[1]+mant+'e'+(e<0?'-':'+')+String(Math.abs(e)).padStart(2,'0')}
      return String(Number(s)).indexOf('e')<0?String(Number(s)):Number(s).toFixed(Math.max(0,14-e)).replace(/\.?0+$/,'');
    }
    try{
      next();white();
      if(ch===undefined)fail('malformed JSON string, neither array, object, number, string or atom');
      v=value();white();
      if(ch!==undefined)fail('garbage after JSON object');
    }catch(e){if(e&&e.json){err(e.json+' at /usr/bin/json_pp line 59.');st(255);return}throw e}
    if(to==='null')return;
    var pretty=!!(O.pretty||O.indent),sb=!!(O.pretty||O.space_before),sa=!!(O.pretty||O.space_after),canon=!!(O.canonical||O.pretty),ascii=!!O.ascii;
    function str(s){
      s=s.replace(/["\\\n\r\t\f\b]/g,function(c){return {'"':'\\"','\\':'\\\\','\n':'\\n','\r':'\\r','\t':'\\t','\f':'\\f','\b':'\\b'}[c]});
      if(O.escape_slash)s=s.replace(/\//g,'\\/');
      s=s.replace(/[\x00-\x08\x0b\x0e-\x1f]/g,function(c){return '\\u00'+c.charCodeAt(0).toString(16).padStart(2,'0')});
      if(ascii)s=s.replace(/[\u0080-\uffff]/g,function(c){return '\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')});
      return '"'+s+'"';
    }
    function enc(x,d){
      var pre=pretty?'\n'+'   '.repeat(d+1):'',post=pretty?'\n'+'   '.repeat(d):'';
      if(x===null||x===undefined)return 'null';if(x===true)return 'true';if(x===false)return 'false';
      if(Array.isArray(x)){if(!x.length)return '[]';return '['+pre+x.map(function(y){return enc(y,d+1)}).join(','+pre)+post+']'}
      if(x.o){var K=x.k.slice();if(canon)K.sort(function(p,q){return p<q?-1:p>q?1:0});if(!K.length)return '{}';
        return '{'+pre+K.map(function(k){return str(k)+(sb?' ':'')+':'+(sa?' ':'')+enc(x.o[k],d+1)}).join(','+pre)+post+'}'}
      if(x.n!==undefined)return x.n;
      return str(x.s);
    }
    var out=enc(v,0)+(pretty?'\n':'');
    var L=P.lines(out);if(L.length)P.say(L);
  });
}
Object.assign(D.progArgs,{egrep:grepAs('-E'),fgrep:grepAs('-F'),rgrep:rgrep,flock:flock,setsid:setsid,setarch:setarch,linux32:setarch,linux64:setarch,
  i386:setarch,x86_64:setarch,taskset:taskset,chrt:chrt,ionice:ionice,renice:renice,'rename.ul':renameUl,fallocate:fallocate,json_pp:jsonPP,
  'which.debianutils':function(a){P.exec('which'+(a.length?' '+cmdLine(a):''))},
  editor:function(a){P.exec('nano'+(a.length?' '+cmdLine(a):''))},'sensible-editor':function(a){P.exec('nano'+(a.length?' '+cmdLine(a):''))},pico:function(a){P.exec('nano'+(a.length?' '+cmdLine(a):''))}});

/* ---------- util-linux 2.41's col (text-utils/col.c): reverse and half line feeds, backspaces, tabs, SO/SI ---------- */
function col(a){
  var C={compress:1,fine:0,nobs:0,pass:0,maxb:64,lastSet:0,nblank:0},i;
  for(i=0;i<a.length;i++){var x=a[i];
    if(x==='--')continue;
    if(/^--/.test(x)){var L={'--no-backspaces':'b','--fine':'f','--pass':'p','--tabs':'h','--spaces':'x'}[x];if(!L)return false;x='-'+L}
    if(x.charAt(0)!=='-'||x==='-'){P.tryHelp('col','bad usage',1);return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='b')C.nobs=1;else if(c==='f')C.fine=1;else if(c==='p')C.pass=1;else if(c==='h')C.compress=1;else if(c==='x')C.compress=0;
      else if(c==='l'){var v=x.slice(j+1)||a[++i];if(!/^\d+$/.test(v||'')){err("col: bad -l argument: '"+v+"'");st(1);return}C.maxb=+v*2;break}
      else return false}
  }
  stdinBytes(function(u){
    var chars=[],k=0;
    while(k<u.length){var b=u[k],n=b<0x80?1:b>=0xc2&&b<0xe0?2:b>=0xe0&&b<0xf0?3:b>=0xf0&&b<0xf5?4:0,cp=-1;
      if(n===1)cp=b;else if(n&&k+n<=u.length){cp=b&(0xff>>(n+1));for(var q=1;q<n;q++){var cb=u[k+q];if((cb&0xc0)!==0x80){cp=-1;break}cp=cp*64+(cb&63)}}
      if(cp<0){var h='\\x'+b.toString(16).padStart(2,'0');for(var z=0;z<h.length;z++)chars.push(h.charCodeAt(z));k++}else{chars.push(cp);k+=n}}
    function wcw(c){if(c<32||c>=0x7f&&c<0xa0)return -1;if(/\p{Mn}|\p{Me}|​/u.test(String.fromCodePoint(c)))return 0;
      return c>=0x1100&&(c<=0x115f||c>=0x2e80&&c<=0xa4cf||c>=0xac00&&c<=0xd7a3||c>=0xf900&&c<=0xfaff||c>=0xfe30&&c<=0xfe4f||c>=0xff00&&c<=0xff60||c>=0xffe0&&c<=0xffe6||c>=0x1f300&&c<=0x1faff||c>=0x20000&&c<=0x3fffd)?2:1}
    var out=[];function put(c){out.push(c)}
    function line(){return {chars:[],prev:null,next:null,max:0,sort:0}}
    var lines=line(),l=lines,cur={col:0,line:0,thisLine:0,adjust:0,maxLine:0,set:0,c:null,flushed:0,extra:0,warned:0};
    function flushBlanks(){var half=0,nb=C.nblank;if(nb&1){if(C.fine)half=1;else nb++}nb=Math.floor(nb/2);for(var r=nb;--r>=0;)put(10);if(half){put(27);put(57);if(!nb)put(13)}C.nblank=0}
    function flushLine(L){
      var cs=L.chars;if(L.sort)cs=cs.map(function(c,ix){return [c,ix]}).sort(function(p,q){return p[0].col-q[0].col||p[1]-q[1]}).map(function(p){return p[0]});
      var n=cs.length,last=0,p=0;
      while(n>0){
        var tc=cs[p].col,e=p;do{e++}while(--n>0&&tc===cs[e].col);
        if(C.nobs){p=e-1;if(n>0&&cs[e].col<tc+cs[p].w)continue}
        if(last<tc){var ns=tc-last;if(C.compress&&ns>1){var nt=Math.floor(tc/8)-Math.floor(last/8);if(nt>0){ns=tc&7;while(--nt>=0)put(9)}}while(--ns>=0)put(32);last=tc}
        for(;;){var c=cs[p];if(c.set!==C.lastSet){put(c.set?14:15);C.lastSet=c.set}put(c.ch);if(p+1<e)for(var w=0;w<c.w;w++)put(8);if(e<=++p)break}
        last+=cs[p-1].w;
      }
    }
    function flushLines(nf){while(--nf>=0){var L=lines;lines=L.next;if(L.chars.length){flushBlanks();flushLine(L)}C.nblank++}if(lines)lines.prev=null}
    function updateLine(){
      cur.adjust=0;var nm=cur.line-cur.thisLine;
      if(!C.fine&&cur.line&1){cur.adjust=1;nm++}
      if(nm<0){for(;nm<0&&l.prev;nm++)l=l.prev;
        if(nm){if(cur.flushed===0){for(;nm<0;nm++){var nw=line();l.prev=nw;nw.next=l;l=lines=nw;cur.extra++}}
          else{if(!cur.warned){err('col: warning: can\'t back up '+(cur.line<0?'past first line':'-- line already flushed')+'.');cur.warned=1}cur.line-=nm}}}
      else{for(;nm>0&&l.next;nm--)l=l.next;for(;nm>0;nm--){var nl=line();nl.prev=l;l.next=nl;l=nl}}
      cur.thisLine=cur.line+cur.adjust;nm=cur.thisLine-cur.flushed;
      if(nm>0&&C.maxb+32<=nm){cur.flushed+=nm-C.maxb;flushLines(nm-C.maxb)}
    }
    function notGraphic(ch){
      switch(ch){
        case 8:if(cur.col===0)return 1;cur.col-=cur.c?cur.c.w:1;return 1;
        case 13:cur.col=0;return 1;
        case 27:{var nx=chars[ci++];if(nx===7)cur.line-=2;else if(nx===8)cur.line-=1;else if(nx===9){cur.line+=1;if(cur.line>0&&cur.maxLine<cur.line)cur.maxLine=cur.line}return 1}
        case 10:cur.line+=2;if(cur.line>0&&cur.maxLine<cur.line)cur.maxLine=cur.line;cur.col=0;return 1;
        case 32:cur.col+=1;return 1;
        case 15:cur.set=0;return 1;case 14:cur.set=1;return 1;
        case 9:cur.col|=7;cur.col+=1;return 1;
        case 11:cur.line-=2;return 1;
      }
      if(/\s/.test(String.fromCodePoint(ch))){var w=wcw(ch);if(w>0)cur.col+=w;return 1}
      return C.pass?0:1;
    }
    var ci=0;
    while(ci<chars.length){var ch=chars[ci++];
      var graph=ch>32&&ch!==127&&!(ch>=0x80&&ch<0xa0)&&!/\s/.test(String.fromCodePoint(ch));
      if(!graph&&notGraphic(ch))continue;
      if(cur.line!==cur.thisLine-cur.adjust)updateLine();
      var cc={ch:ch,set:cur.set,col:cur.col>0?cur.col:0,w:wcw(ch)};l.chars.push(cc);cur.c=cc;
      if(cur.col<l.max)l.sort=1;else l.max=cur.col;
      if(cc.w>0)cur.col+=cc.w;
    }
    for(;l.next;l=l.next)cur.thisLine++;
    if(cur.maxLine===0&&cur.col===0)return;
    flushLines(cur.thisLine-cur.flushed+cur.extra+1);
    if(C.lastSet!==0)put(15);
    C.nblank=cur.maxLine-cur.thisLine;if(cur.maxLine&1)C.nblank++;else if(!C.nblank)C.nblank=2;
    flushBlanks();
    var s=String.fromCodePoint.apply(null,out.length>60000?[]:out);if(out.length>60000){s='';for(var o=0;o<out.length;o+=8192)s+=String.fromCodePoint.apply(null,out.slice(o,o+8192))}
    var R=P.lines(s);if(R.length)P.say(R);
  });
}
D.progArgs.col=col;
/* init-system-helpers 1.69's service: with systemd running, status, restart and try-restart are systemctl's; start and stop also
   start or stop the sockets that trigger the service (systemctl -p Triggers show), and reload is systemctl's (a unit that cannot
   reload goes to its /etc/init.d script); any other action, or none, runs the /etc/init.d script itself */
var TRIG={ssh:['ssh.socket'],dbus:['dbus.socket'],'systemd-journald':['systemd-journald-audit.socket','systemd-journald-dev-log.socket','systemd-journald.socket'],
  'systemd-udevd':['systemd-udevd-control.socket','systemd-udevd-kernel.socket']};
/* each /etc/init.d script run with no action it knows (trixie, booted): its usage line, whether that goes to stderr, its exit status, and
   what its status answers here (lsb's 40-systemd hook makes that systemctl status of its unit: + an active one; - an inactive one, and
   console-setup.sh and keyboard-setup.sh, whose status prints nothing). sudo's unit is masked, so the hook ends the script at once, quietly */
var INITD={apparmor:['{start|stop|restart|reload|force-reload|status}',0,1,'+'],'console-setup.sh':['{start|reload|restart|force-reload|stop|status}',0,3,'-'],
  cron:['{start|stop|status|restart|reload|force-reload}.',0,2,'+'],dbus:['{start|stop|reload|restart|force-reload|status}',1,2,'+'],
  exim4:['{start|stop|restart|reload|status|force-stop}',0,1,'+'],'keyboard-setup.sh':['{start|reload|restart|force-reload|stop|status}',0,3,'-'],
  'nethack-common':['{start|stop|restart|force-reload|status}',1,1,'-'],networking:['{start|stop|reload|restart|force-reload}',0,1,'+'],
  procps:['{start|stop|status|reload|restart|try-restart|force-reload}',1,3,'+'],ssh:['{start|stop|reload|force-reload|restart|try-restart|status}.',0,1,'+'],
  sudo:null,'unattended-upgrades':['{start|stop|status|restart|force-reload}',1,3,'+',' /etc/init.d/unattended-upgrades-shutdown'],
  'wtmpdb-update-boot':['{start|stop|status|restart|try-restart|force-reload}',1,3,'+']};
function initd(n){var f=P.find('/etc/init.d/'+n,true);return f&&f.type!=='d'&&/^...x/.test(f.mode||'')?f:null}
/* an /etc/init.d script run itself (by its path, or with sh): lsb-base's 40-systemd hook sends start, stop, restart, reload, force-reload,
   try-restart and status to systemctl ("Starting cron (via systemctl): cron.service" and lsb's end, "." or " failed!"), except reload
   where the unit cannot reload; then, and for any other action, the script's own case answers. This server has no polkit: the guest's
   systemctl, on a terminal, cannot start pkttyagent and is refused (trixie, booted, as the guest). Its sudo unit is masked: the hook ends the
   script at once, quietly */
var OWN={ /* the scripts' own answers, where the hook leaves them be: [guest's lines, root's lines (if they differ), status, root's status (if it
   differs)]; root's as on the booted machine, at its serial console (trixie in QEMU, the machine's packages): the console is set up */
  'console-setup.sh':{status:[[]],stop:[[]],reload:[['Setting up console font and keymap.../lib/console-setup/console-setup.sh: 13: cannot create /run/console-setup/boot_completed: Permission denied',
    'setupcon: /etc/console-setup is not writable. No files will be saved there.','setupcon: We are not on the console, the console is left unconfigured.','done.'],
    ['Setting up console font and keymap...done.']],'try-restart':null},
  'keyboard-setup.sh':{status:[[]],stop:[[]],reload:[['Setting up keyboard layout.../etc/console-setup/cached_setup_keyboard.sh: 7: cannot open /dev/tty1: Permission denied'].concat([2,3,4,5,6].map(function(n){
    return '/etc/console-setup/cached_setup_keyboard.sh: '+(n+6)+': cannot open /dev/tty'+n+': Permission denied'}),["Couldn't get a file descriptor referring to the console.",
    'setupcon: We are not on the console, the console is left unconfigured.','done.']),['Setting up keyboard layout...done.']],'try-restart':null},
  cron:{reload:[['Reloading configuration files for periodic command scheduler: cron.']]},
  networking:{reload:[['Reloading network interfaces configuration...ifdown: failed to open lockfile /run/network/.ifstate.lock: Permission denied','done.'],['Reloading network interfaces configuration...done.']]},
  procps:{reload:[['sysctl: permission denied on key "kernel.core_pattern"','sysctl: permission denied on key "kernel.pid_max"'],[],1,0]},
  'nethack-common':{reload:[[]]},'unattended-upgrades':{reload:null},'wtmpdb-update-boot':{reload:null}};
D.initScript=function(S,a){
  var A=a[0]||'',I=INITD[S],root=P.st.user==='root',U=(S==='procps'?'systemd-sysctl':S.replace(/\.sh$/,''))+'.service';
  if(I===null){st(0);return} /* sudo */
  if(!I){st(0);return}
  var own=OWN[S]&&P.has(OWN[S],A)?OWN[S][A]:undefined;
  function usage(){P.typeLine('Usage:'+(I[4]||' /etc/init.d/'+S)+' '+I[0],I[1]?'err':undefined);st(I[2])}
  if(own===null){usage();return}
  if(own){say(root&&own[1]?own[1]:own[0]);st((root&&own.length>3?own[3]:own[2])||0);return}
  if(A==='status'){P.exec('systemctl status '+U);return}
  var V={start:'Starting',stop:'Stopping',restart:'Restarting',reload:'Reloading',
    'force-reload':'Reloading','try-restart':'Restarting'}[A];
  if(!V){usage();return}
  var unit=S.replace(/\.sh$/,'')+'.service',m=V+' '+S+(/reload/.test(A)?' configuration':A==='try-restart'?' if running':'')+' (via systemctl): '+unit;
  if(root){P.typeLine(m+'.');st(0);return}
  var pk='Failed to execute /usr/bin/pkttyagent: No such file or directory',se=D.sdErr||err; /* systemctl's errors, in colour on a terminal */
  P.typeLine(m+(D.sdTty&&D.sdTty()?'\u00051'+pk+'\u0005z':pk));
  se('Failed to '+(A==='force-reload'?'reload-or-try-restart':A)+' '+unit+': Access denied');se("See system logs and 'systemctl status "+unit+"' for details.");
  P.typeLine(' failed!');st(4);
};
function shq(x){return /^[\w.@:\/=+-]+$/.test(x)?x:"'"+x.replace(/'/g,"'\\''")+"'"}
D.progArgs.service=function(a){
  var S=null,A=null,O=[],USE='Usage: service < option > | --status-all | [ service_name [ command | --full-restart ] ]';
  if(!a.length){err(USE);st(1);return}
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x==='--help'||x==='-h'||/^--h/.test(x)){err(USE);st(0);return}
    if(x==='--version'||x==='-V'){err('service ver. 1.69~deb13u1');st(0);return}
    if(S===null&&a.length-i===1&&x==='--status-all'){ /* each executable script in /etc/init.d, run with status */
      var d=P.find('/etc/init.d',true);
      say(Object.keys(d&&d.type==='d'?d.kids:{}).sort().filter(function(n){return !/^(functions|halt|killall|single|linuxconf|kudzu|skeleton|README|rc|rcS|reboot|bootclean\.sh)$|\.dpkg-(dist|old)$/.test(n)&&initd(n)})
        .map(function(n){return ' [ '+(INITD[n]?INITD[n][3]:'-')+' ]  '+n}));
      st(0);return;
    }
    if(a.length-i===2&&a[i+1]==='--full-restart'){S=x;A='restart';break}
    if(S===null)S=x;else if(A===null)A=x;else O.push(x);
  }
  var U=S.replace(/\.sh$/,'')+'.service',root=P.st.user==='root';
  if(/^(restart|status|try-restart)$/.test(A)){P.exec('systemctl '+A+' '+shq(U));return}
  if(A==='reload'&&OWN[S]&&P.has(OWN[S],A)&&initd(S)){D.initScript(S,[A]);return} /* CanReload=no: run_via_sysvinit */
  if(A==='start'||A==='stop'||A==='reload'||A==='force-reload'){
    if(A==='start'||A==='stop')(root?[]:TRIG[S]||[]).forEach(function(t){P.exec('systemctl '+A+' '+t)});
    P.exec('systemctl '+(A==='force-reload'?'reload':A)+' '+shq(U));return;
  }
  if(!initd(S)){err(S+': unrecognized service');st(1);return} /* run_via_sysvinit: no /etc/init.d/S */
  var I=INITD[S];
  if(I===null){st(0);return}
  if(!I){st(1);return}
  P.typeLine('Usage:'+(I[4]||' /etc/init.d/'+S)+' '+I[0],I[1]?'err':undefined);st(I[2]);
};
/* Debian's vi is vim.tiny (the alternative /etc/alternatives/vi): the same editor by its own name */
D.progArgs['vim.tiny']=function(a){P.exec(['vi'].concat(a.map(shq)).join(' '))};
/* and so are view and ex, its other names: by those trixie's starts 'nocompatible' (vim -N); view reads its files only (vim -R),
   ex starts in Ex mode (vim -e) */
D.progArgs.view=function(a){P.exec(['vi','-N','-R'].concat(a.map(shq)).join(' '))};
D.progArgs.ex=function(a){P.exec(['vi','-N','-e'].concat(a.map(shq)).join(' '))};
/* ---------- the first answers of a few more, with their arguments (trixie, the machine's packages, debian:trixie in podman) ---------- */
function ctime(d){return P.dateLine(d)}
/* util-linux 2.41's wall: the message, from its words or what it reads, to every terminal whose mesg is y; here that is this one. Its lines
   are padded to 79 columns, and the header names whoever logged in on the terminal (getlogin), whatever su made of them since */
D.progArgs.wall=function(a){
  var root=P.st.user==='root',banner=true,g=null,M=[];
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x==='--'){M=M.concat(a.slice(i+1));break}
    if(x==='-'||!/^-/.test(x)){M.push(x);continue}
    if(x==='-n'||x==='--nobanner'){if(root)banner=false;else err('wall: --nobanner is available only for root');continue}
    if(x==='-h'||x==='--help'||x==='-V'||x==='--version'){D.progFirst('wall',[x==='-h'?'--help':x==='-V'?'--version':x]);return}
    var m=/^(?:-([tg])(.*)|--(timeout|group)(?:=(.*))?)$/.exec(x);
    if(m){var k=m[1]||m[3].charAt(0),v=m[2]||m[4];if(!v){v=a[++i];if(v===undefined){P.tryHelp('wall',"option requires an argument -- '"+k+"'",1);return}}
      if(k==='t'){if(!/^\d+$/.test(v)||+v===0){err('wall: invalid timeout argument: '+(/^\d+$/.test(v)?v:"'"+v+"'"));st(1);return}continue}
      var G=P.text(P.find('/etc/group',true)).map(function(l){return l.split(':')}).filter(function(f){return /^\d+$/.test(v)?f[2]===v:f[0]===v})[0];
      if(!G){err("wall: invalid group argument: '"+v+"'");st(1);return}
      g=G;continue}
    P.tryHelp('wall',"invalid option -- '"+x.charAt(1)+"'",1);return;
  }
  /* -g: only terminals whose user (the one logged in on them) is in the group, as its primary group or a member */
  var who=P.profile.user,pw=P.text(P.find('/etc/passwd',true)).map(function(l){return l.split(':')}).filter(function(f){return f[0]===who})[0];
  var to=!g||g[3].split(',').indexOf(who)>=0||!!pw&&pw[3]===g[2];
  function send(T,pad){
    var B=' '.repeat(79),f=function(t){return pad?t.padEnd(79):t};
    if(to)P.say((banner?[B,('Broadcast message from '+P.profile.user+'@'+P.st.hostname+' (ttyS0) ('+ctime(P.now())+'):').padEnd(79),B]:[B]).concat(T.map(f),[B]));st(0);
  }
  if(M.length===1&&M[0]!=='-'){var F=P.find(M[0],true);if(F&&F.type!=='d'&&P.may&&P.may(F,'r')!==false){send(P.text(F),true);return}} /* a file it may read: its lines */
  if(M.length){send([M.join(' ')],false);return}
  readIn(function(L){send(L,true)});
};
/* glibc 2.41's ldconfig: -p prints the cache, which anyone may read; making it is root's */
var LDCACHE='libzstd.so.1 libz.so.1 libyyjson.so.0 libxxhash.so.0 libxtables.so.12 libxml2.so.2 libxcb.so.1 libwtmpdb.so.0 libwrap.so.0 libvorbisenc.so.2 libvorbis.so.0 libuv.so.1 libuuid.so.1 libutil.so.1 libusb-1.0.so.0 liburcu.so.8 liburcu-qsbr.so.8 liburcu-memb.so.8 liburcu-mb.so.8 liburcu-common.so.8 liburcu-cds.so.8 liburcu-bp.so.8 libunistring.so.5 libunbound.so.8 libudev.so.1 libuchardet.so.0 libtirpc.so.3 libtinfo.so.6 libtic.so.6 libthread_db.so.1 libtasn1.so.6 libsystemd.so.0 libstdc++.so.6 libssl.so.3 libss.so.2 libsqlite3.so.0 libsndfile.so.1 libsmartcols.so.1 libslang.so.2 libsepol.so.2 libsemanage.so.2 libselinux.so.1 libseccomp.so.2 libsamplerate.so.0 librt.so.1 libresolv.so.2 librecode.so.3 libreadline.so.8 libp11-kit.so.0 libpthread.so.0 libpsx.so.2 libpsl.so.5 libprotobuf-c.so.1 libproc2.so.0 libpopt.so.0 libpng16.so.16 libpipeline.so.1 libperl.so.5.40 libpcre2-8.so.0 libpcprofile.so libpci.so.3 libpanelw.so.6 libpanel.so.6 libpamc.so.0 libpam_misc.so.0 libpam.so.0 libopus.so.0 libogg.so.0 libnss_systemd.so.2 libnss_hesiod.so.2 libnss_files.so.2 libnss_dns.so.2 libnss_compat.so.2 libnsl.so.2 libnsl.so.1 libns-9.20.30-1~deb13u1-Debian.so libnghttp2.so.14 libnftnl.so.11 libnftables.so.1 libnewt.so.0.52 libnettle.so.8 libncursesw.so.6 libncurses.so.6 libmvec.so.1 libmp3lame.so.0 libmpg123.so.0 libmount.so.1 libmodplug.so.1 libmnl.so.0 libmenuw.so.6 libmenu.so.6 libmemusage.so libmd.so.0 libmaxminddb.so.0 libmagic.so.1 libm.so.6 liblz4.so.1 liblzma.so.5 liblsof.so.0 liblockfile.so.1 liblmdb.so.0 liblastlog2.so.2 libk5crypto.so.3 libkrb5support.so.0 libkrb5.so.3 libkmod.so.2 libkeyutils.so.1 libjson-c.so.5 libjemalloc.so.2 libjansson.so.4 libisccfg-9.20.30-1~deb13u1-Debian.so libisccc-9.20.30-1~deb13u1-Debian.so libisc-9.20.30-1~deb13u1-Debian.so libidn2.so.0 libidn.so.12 libhogweed.so.6 libhistory.so.8 libgthread-2.0.so.0 libgssapi_krb5.so.2 libgpm.so.2 libgobject-2.0.so.0 libgnutls.so.30 libgnutls-dane.so.0 libgmp.so.10 libgmodule-2.0.so.0 libglib-2.0.so.0 libgirepository-1.0.so.1 libgio-2.0.so.0 libgdbm_compat.so.4 libgdbm.so.6 libgcc_s.so.1 libfuse3.so.4 libfstrm.so.0 libfribidi.so.0 libfreetype.so.6 libformw.so.6 libform.so.6 libfido2.so.1 libffi.so.8 libfdisk.so.1 libe2p.so.2 libext2fs.so.2 libexpatw.so.1 libexpat.so.1 libevent-2.1.so.7 libelf.so.1 libefivar.so.1 libefiboot.so.1 libedit.so.2 libdrop_ambient.so.0 libdns-9.20.30-1~deb13u1-Debian.so libdl.so.2 libdiscover.so.2 libdevmapper.so.1.02.1 libdebconfclient.so.0 libdbus-1.so.3 libdb-5.3.so libcryptsetup.so.12 libcrypto.so.3 libcrypt.so.1 libcom_err.so.2 libcbor.so.0.10 libcap.so.2 libcap-ng.so.0 libc_malloc_debug.so.0 libc.so.6 libbz2.so.1.0 libbsd.so.0 libbrotlienc.so.1 libbrotlidec.so.1 libbrotlicommon.so.1 libbpf.so.1 libblkid.so.1 libaudit.so.1 libattr.so.1 libatomic.so.1 libapt-private.so.0.0 libapt-pkg.so.7.0 libapparmor.so.1 libao.so.4 libanl.so.1 libacl.so.1 libX11.so.6 libXmuu.so.1 libXext.so.6 libXdmcp.so.6 libXau.so.6 libFLAC.so.14 libBrokenLocale.so.1 ld-linux-x86-64.so.2';
D.progArgs.ldconfig=function(a){
  if(a.length===1&&(a[0]==='-p'||a[0]==='--print-cache')){
    var N=LDCACHE.split(' ');
    say([N.length+" libs found in cache `/etc/ld.so.cache'"].concat(N.map(function(n){return '\t'+n+' (libc6,x86-64) => /lib/x86_64-linux-gnu/'+n}),['Cache generated by: ldconfig (Debian GLIBC 2.41-12+deb13u4) stable release version 2.41']));st(0);return;
  }
  if(!a.length&&P.st.user==='root'){st(0);return}
  D.progFirst('ldconfig',a);
};
/* procps 4.0.4's pmap: a process's mappings (pmaps.js), for its owner and root; another's process: only its name, and status 1; no such
   process: 42. -x adds each mapping's resident and dirty kB, -X what smaps says of it (columns as wide as their names and numbers), -XX all of
   its fields and the VmFlags, -d the offset and device with a summary, -p the file's path, -q leaves out the header and footer */
var PMKEY=[[/^\/sbin\/init$/,'/sbin/init'],[/^\/usr\/lib\/systemd\/systemd-journald/,'/usr/lib/systemd/systemd-journald'],[/^\/usr\/lib\/systemd\/systemd-udevd/,'/usr/lib/systemd/systemd-udevd'],
  [/^\/usr\/lib\/systemd\/systemd-timesyncd/,'/usr/lib/systemd/systemd-timesyncd'],[/^\/usr\/bin\/dbus-daemon/,'/usr/bin/dbus-daemon'],[/^\/usr\/sbin\/cron/,'/usr/sbin/cron -f'],
  [/^\/usr\/lib\/systemd\/systemd-logind/,'/usr/lib/systemd/systemd-logind'],[/^sshd:/,'sshd:'],[/^\/sbin\/agetty/,'/sbin/agetty'],[/^(\/bin\/)?login\b/,'/bin/login -p --'],
  [/^\/usr\/sbin\/exim4/,'/usr/sbin/exim4'],[/^\/usr\/lib\/systemd\/systemd --user/,'/usr/lib/systemd/systemd --user'],[/^\(sd-pam\)/,'(sd-pam)'],[/^-?(ba)?sh$/,'bash']];
function pmapsOf(key){ /* the compact table decoded: [start, perm, offset, device, inode, file, Size, Rss, Pss, Pss_Dirty, Referenced, Anonymous, dirty, THPeligible] */
  var e=D.pmaps[key],F=e[0].split('|').map(function(x){var i=x.lastIndexOf(' ');return [x.slice(0,i),x.slice(i+1)]}),end=0,foff={},XX=e[2].split(';'),VF=e[3].split('|');
  return e[1].split(';').map(function(r,j){
    var f=r.split(' '),st=f[0]?parseInt(f[0],16):end,file=f[3]!==''?F[+f[3]]:null,path=file?file[0]:'',ino=file?file[1]:'0',slash=path.charAt(0)==='/';
    var off=f[2]!==''?parseInt(f[2],16):slash&&P.has(foff,path)?foff[path]:0,n=f.slice(5).map(Number),size=n[0];
    if(slash)foff[path]=off+size*1024;end=st+size*1024;
    var x=n.length>4?n.slice(4):[n[3],n[3],n[1],0],xx=XX[j].split(' '); /* Pss_Dirty, dirty, Referenced, THPeligible; Shared_Clean, Shared_Dirty, Private_Clean, VmFlags */
    return {st:st,perm:{'':'r--p',x:'r-xp',w:'rw-p','-':'---p',s:'rw-s',S:'r--s'}[f[1]]||f[1],off:off,dev:f[4]||(slash&&ino!=='0'?'fe:01':'00:00'),ino:ino,path:path,
      size:size,rss:n[1],pss:n[2],anon:n[3],pssd:x[0],dirty:x[1],ref:x[2],thp:x[3],sc:+xx[0],sd:+xx[1],pc:+xx[2],pd:x[1]-xx[1],vf:VF[+xx[3]]};
  });
}
function pmHex(n,w){var h=n.toString(16);return w?h.padStart(w,'0'):h}
function pmapOut(p,M,o){ /* the lines for one process */
  var L=[p.pid+':   '+p.cmd],q=o.q,mode=function(m){return m.perm.slice(0,3)+(m.perm.charAt(3)==='s'?'s':'-')+'-'};
  var name=function(m){return !m.path||m.path==='[heap]'||m.path==='[vvar]'||m.path==='[vvar_vclock]'||m.path==='[vdso]'?'  [ anon ]':m.path==='[stack]'?'  [ stack ]':o.p?m.path:m.path.replace(/^.*\//,'')};
  var sum=function(k){return M.reduce(function(t,m){return t+m[k]},0)};
  if(o.X||o.XX){ /* the fields of smaps, -X some of them: an AMD EPYC-Rome has no protection keys, so its kernel shows no ProtectionKey */
    var C=o.XX?['Size','KernelPageSize','MMUPageSize','Rss','Pss','Pss_Dirty','Shared_Clean','Shared_Dirty','Private_Clean','Private_Dirty','Referenced','Anonymous','KSM','LazyFree','AnonHugePages','ShmemPmdMapped','FilePmdMapped','Shared_Hugetlb','Private_Hugetlb','Swap','SwapPss','Locked','THPeligible']
        :['Size','Rss','Pss','Pss_Dirty','Referenced','Anonymous','KSM','LazyFree','ShmemPmdMapped','FilePmdMapped','Shared_Hugetlb','Private_Hugetlb','Swap','SwapPss','Locked','THPeligible'],
      K={Size:'size',Rss:'rss',Pss:'pss',Pss_Dirty:'pssd',Referenced:'ref',Anonymous:'anon',THPeligible:'thp',Shared_Clean:'sc',Shared_Dirty:'sd',Private_Clean:'pc',Private_Dirty:'pd'},
      val=function(m,i){var c=C[i];return /PageSize$/.test(c)?4:K[c]?m[K[c]]:0},vf=o.XX?1:0,
      R=M.map(function(m){return [pmHex(m.st),m.perm,pmHex(m.off,8),m.dev,m.ino].concat(C.map(function(c,i){return String(val(m,i))}),vf?[m.vf]:[],[!m.path?'':m.path.charAt(0)==='['?m.path:m.path.replace(/^.*\//,'')])}),
      T=C.map(function(c,i){return String(M.reduce(function(t,m){return t+val(m,i)},0))}),H=['Address','Perm','Offset','Device','Inode'].concat(C,vf?['VmFlags']:[]),
      W=H.map(function(h,i){return R.reduce(function(w,r){return Math.max(w,r[i].length)},q?0:Math.max(h.length,i>=5&&i<5+C.length?T[i-5].length:0))});
    var row=function(r){return r.slice(0,-1).map(function(x,i){return x.padStart(W[i])}).join(' ')+' '+r[r.length-1]};
    if(!q)L.push(H.map(function(h,i){return h.padStart(W[i])}).join(' ')+' Mapping');
    L=L.concat(R.map(row));
    if(!q){var lead=' '.repeat(W.slice(0,5).reduce(function(t,w){return t+w+1},0));
      L.push(lead+W.slice(5,5+C.length).map(function(w){return '='.repeat(w)+' '}).join(''));L.push(lead+T.map(function(t,i){return t.padStart(W[i+5])+' '}).join('')+'KB ')}
    return L;
  }
  if(o.d){
    if(!q)L.push('Address           Kbytes Mode  Offset           Device    Mapping');
    M.forEach(function(m){var d=m.dev.split(':');L.push(pmHex(m.st,16)+' '+String(m.size).padStart(7)+' '+mode(m)+' '+pmHex(m.off,16)+' '+pmHex(parseInt(d[0],16),3)+':'+pmHex(parseInt(d[1],16),5)+' '+name(m))});
    if(!q){var wp=0,sh=0;M.forEach(function(m){if(m.perm.charAt(3)==='s')sh+=m.size;else if(m.perm.charAt(1)==='w')wp+=m.size});
      L.push('mapped: '+sum('size')+'K    writeable/private: '+wp+'K    shared: '+sh+'K')}
    return L;
  }
  if(o.x){
    if(!q)L.push('Address           Kbytes     RSS   Dirty Mode  Mapping');
    M.forEach(function(m){L.push(pmHex(m.st,16)+' '+String(m.size).padStart(7)+' '+String(m.rss).padStart(7)+' '+String(m.dirty).padStart(7)+' '+mode(m)+' '+name(m))});
    if(!q){L.push('---------------- ------- ------- ------- ');L.push('total kB'+String(sum('size')).padStart(16)+' '+String(sum('rss')).padStart(7)+' '+String(sum('dirty')).padStart(7))}
    return L;
  }
  M.forEach(function(m){L.push(pmHex(m.st,16)+' '+(m.size+'K').padStart(7)+' '+mode(m)+' '+name(m))});
  if(!q)L.push(' total '+String(sum('size')).padStart(16)+'K');
  return L;
}
D.progArgs.pmap=function(a){
  var o={},pids=[],kinds=0;
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(/^\d+$/.test(x)){pids.push(x);continue}
    if(x==='-XX'){if(!o.XX)kinds++;o.XX=true;continue}
    if(/^-[cCnNA]|^--(read-rc|create-rc|range)/.test(x)||!/^-/.test(x)){D.progFirst('pmap',a);return}
    var L={'--extended':'x','--device':'d','--quiet':'q','--show-path':'p','--help':'h','--version':'V'}[x];
    var fl=L?[L]:/^--/.test(x)?null:x.slice(1).split('');
    if(!fl){D.progFirst('pmap',a);return}
    for(var j=0;j<fl.length;j++){var c=fl[j];if(!/^[xXdqphV]$/.test(c)){D.progFirst('pmap',a);return}if(/[xXd]/.test(c)&&!o[c])kinds++;o[c]=true}
  }
  if(o.h||o.V||!pids.length){D.progFirst('pmap',a);return}
  if(kinds>1){err('pmap: options -c, -C, -d, -n, -N, -x, -X are mutually exclusive');st(1);return}
  var rc=0,n=0;
  P.queue(function(){if(!D.pmaps)return P.load(['pmaps.js'])});
  P.queue(function(){
    (function next(){
      if(n>=pids.length){st(rc);return}
      procOf(pids[n++],function(p){
        if(!p){rc=42;next();return}
        var k=PMKEY.filter(function(e){return e[0].test(p.cmd)})[0];
        if(!(p.mine&&k[1]!=='(sd-pam)'||P.st.user==='root')||!k||!D.pmaps){P.typeLine(p.pid+':   '+p.cmd);rc=1;next();return} /* another's maps are not to be read */
        say(pmapOut(p,pmapsOf(k[1]),o));next();
      });
    })();
  });
};
/* util-linux 2.41's fdisk -l: the disks in /proc/partitions, which only root may open (the guest's fdisk -l lists none) */
var FDISK=['Disk /dev/vda: 20 GiB, 21474836480 bytes, 41943040 sectors','Units: sectors of 1 * 512 = 512 bytes','Sector size (logical/physical): 512 bytes / 512 bytes',
  'I/O size (minimum/optimal): 512 bytes / 512 bytes','Disklabel type: gpt','Disk identifier: 07729282-719E-4C22-A86E-4C592DCF31E1','',
  'Device      Start      End  Sectors  Size Type','/dev/vda1  262144 41940958 41678815 19.9G Linux filesystem','/dev/vda14   2048     8191     6144    3M BIOS boot',
  '/dev/vda15   8192   262143   253952  124M EFI System','','Partition table entries are not in disk order.'];
D.progArgs.fdisk=function(a){
  if(a[0]!=='-l'&&a[0]!=='--list'){D.progFirst('fdisk',a);return}
  var root=P.st.user==='root',D2=a.slice(1),rc=0;
  if(!D2.length){if(root)say(FDISK);st(0);return}
  D2.forEach(function(d){
    if(d==='/dev/vda'&&root){say(FDISK);return}
    err('fdisk: cannot open '+d+': '+(BLOCK[d]?(root?'No such file or directory':'Permission denied'):'No such file or directory'));rc=1;
  });
  st(rc);
};
/* the account files as they are now: users [name, uid, gid, gecos, home, shell] and groups [name, gid, members] */
function pwd(){return P.text(P.find('/etc/passwd',true)).map(function(l){var f=l.split(':');return [f[0],+f[2],+f[3],f[4],f[5],f[6]]})}
function grp(){return P.text(P.find('/etc/group',true)).map(function(l){var f=l.split(':');return [f[0],+f[2],f[3]?f[3].split(','):[]]})}
function grpOf(x){return grp().filter(function(g){return /^\d+$/.test(x)?g[1]===+x:g[0]===x})[0]}
function member(g,n){(D.member[g]=D.member[g]||[]).push(n)} /* a user added to a group that was there before (or root's) */
function skel(home,owner,group,now,keep){['.bash_logout','.bashrc','.profile'].forEach(function(k){var f=P.find('/etc/skel/'+k,true);
  if(f)P.put(home+'/'+k,'f',{owner:owner,group:group,mode:'-rw-r--r--',body:P.text(f).slice(),date:keep?f.date:now})})}
/* shadow 4.17's useradd, root's (the guest cannot lock /etc/passwd). A user gets the next uid after the highest in 1000-60000 (a system
   one, -r, the highest free below 1000), and a group of its own name (USERGROUPS_ENAB), with its uid as gid when that is free; -N puts it
   in GROUP=100 (users). No home is made without -m (Debian's CREATE_HOME is unset); -m copies /etc/skel's files as they are. The shell
   is /etc/default/useradd's SHELL=/bin/sh (trixie, the machine's account files, as root) */
D.progArgs.useradd=function(a){
  var o={G:[]},name=[],ARG={s:'shell',d:'home',u:'uid',g:'gid',G:'groups',c:'comment',e:'expire',b:'base',k:'skel',K:'key',p:'password',f:'inactive',R:'root',P:'prefix',Z:'selinux'},
    LONG={'create-home':'m','no-create-home':'M','no-user-group':'N','system':'r','non-unique':'o','user-group':'U','help':'h','defaults':'D','shell':'s','home-dir':'d','uid':'u','gid':'g','groups':'G','comment':'c','expiredate':'e','badname':'badname'};
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x==='--'){name=name.concat(a.slice(i+1));break}
    if(/^--./.test(x)){var m=/^--([^=]+)(=(.*))?$/.exec(x),k=P.has(LONG,m[1])?LONG[m[1]]:undefined;if(!k){err("useradd: unrecognized option '"+x+"'");D.progFirst('useradd',[]);return}
      if(k==='badname'){o.badname=true;continue}
      if(ARG[k]){var v=m[2]?m[3]:a[++i];if(v===undefined){err("useradd: option '--"+m[1]+"' requires an argument");D.progFirst('useradd',[]);return}if(k==='G')o.G=o.G.concat(v.split(','));else o[k]=v}else o[k]=true;continue}
    if(/^-./.test(x)){
      for(var j=1;j<x.length;j++){var c=x.charAt(j);
        if(ARG[c]){var w=x.slice(j+1)||a[++i];if(w===undefined){err("useradd: option requires an argument -- '"+c+"'");D.progFirst('useradd',[]);return}if(c==='G')o.G=o.G.concat(w.split(','));else o[c]=w;break}
        if(/[mMNroUhD]/.test(c)){o[c]=true;continue}
        err("useradd: invalid option -- '"+c+"'");D.progFirst('useradd',[]);return;
      }
      continue;
    }
    name.push(x);
  }
  if(o.h){D.progFirst('useradd',['-h']);return}
  if(o.D&&!name.length){say(['GROUP=100','GROUPS=','HOME=/home','INACTIVE=-1','EXPIRE=','SHELL=/bin/sh','SKEL=/etc/skel','USRSKEL=/usr/etc/skel','CREATE_MAIL_SPOOL=no','LOG_INIT=yes']);st(0);return}
  if(name.length!==1){D.progFirst('useradd',[]);return}
  if(o.m&&o.M){err('useradd: options -m and -M conflict');D.progFirst('useradd',[]);return}
  if(o.badname)err('useradd: WARNING: --badname is deprecated and will be removed');
  if(P.st.user!=='root'){err('useradd: Permission denied.');err('useradd: cannot lock /etc/passwd; try again later.');st(1);return}
  var n=name[0],U=pwd(),G=grp();
  if(o.c!==undefined&&/[:\n]/.test(o.c)){err("useradd: invalid comment '"+o.c+"'");st(3);return}
  if(o.u!==undefined&&!/^\d+$/.test(o.u)){err("useradd: invalid user ID '"+o.u+"'");st(3);return}
  if(o.e!==undefined&&o.e!==''&&!/^\d{4}-\d{1,2}-\d{1,2}$/.test(o.e)&&!/^-?\d+$/.test(o.e)){err("useradd: invalid date '"+o.e+"'");st(3);return}
  if(U.some(function(u){return u[0]===n})){err("useradd: user '"+n+"' already exists");st(9);return}
  var g0=o.g!==undefined?grpOf(o.g):null;
  if(o.g!==undefined&&!g0){err("useradd: group '"+o.g+"' does not exist");st(6);return}
  var bad=o.G.filter(function(x){return !grpOf(x)})[0];
  if(bad!==undefined){err("useradd: group '"+bad+"' does not exist");st(6);return}
  var used=function(L,k){return function(id){return L.some(function(r){return r[k]===id})}},uU=used(U,1),gU=used(G,1);
  function down(f){for(var id=999;id>=100;id--)if(!f(id))return id;return 999}
  function next(L,k){var m=999;L.forEach(function(r){if(r[k]>=1000&&r[k]<=60000&&r[k]>m)m=r[k]});return m+1}
  var uid;
  if(o.u!==undefined){uid=+o.u;if(uU(uid)&&!o.o){err('useradd: UID '+uid+' is not unique');st(4);return}}
  else uid=o.r?down(uU):next(U,1);
  var gid,own=!g0&&!o.N;
  if(g0)gid=g0[1];else if(o.N)gid=100;else gid=!gU(uid)?uid:o.r?down(gU):next(G,1);
  var shell=o.s||'/bin/sh',home=o.d||'/home/'+n,hf=P.find(home,true);
  if(o.s){var sf=P.find(shell,true);if(!sf||sf.type==='d'||!/x/.test(sf.mode||''))err("useradd: Warning: missing or non-executable shell '"+shell+"'")}
  if(own)D.grps.push([n,gid]);
  D.added.push({n:n,uid:uid,gid:gid,gecos:o.c||'',home:home,shell:shell});
  o.G.forEach(function(x){member(grpOf(x)[0],n)});
  if(o.m){
    if(hf){err('useradd: warning: the home directory '+home+' already exists.');err('useradd: Not copying any file from skel directory into it.')}
    else{var gn=own?n:(g0?g0[0]:'users'),now=P.now();P.put(home,'d',{owner:n,group:gn,mode:'drwx------',date:now});skel(home,n,gn,now,true)}
  }
  st(0);
};
/* adduser 3.152 (trixie), root's; the guest's is the refusal. Its forms: adduser USER (a user, its own group with the same id, the lowest
   free in 1000-59999, home /home/USER made from /etc/skel, shell /bin/bash, and the group users; then passwd and chfn ask their questions,
   unless --disabled-password/--disabled-login or --comment say otherwise), adduser --system USER (the lowest free uid in 100-999, nogroup
   or with --group its own, home /nonexistent, shell /usr/sbin/nologin) and adduser USER GROUP (an existing user into an existing group).
   It says what it does with --verbose, and more with --debug (trixie, the machine's account files, as root) */
D.progArgs.adduser=function(a){
  var o={},N=[],VAL={home:1,shell:1,uid:1,gid:1,ingroup:1,gecos:1,comment:1,conf:1,firstuid:1,lastuid:1,firstgid:1,lastgid:1,'extrausers':0},
    FLAG={'disabled-password':1,'disabled-login':1,system:1,group:1,quiet:1,q:1,debug:1,verbose:1,'no-create-home':1,'add-extra-groups':1,'allow-all-names':1,'allow-bad-names':1,help:1,h:1,version:1,v:1};
  for(var i=0;i<a.length;i++){
    var x=a[i],m=/^--?([^=]+)(=(.*))?$/.exec(x);
    if(x==='--'){N=N.concat(a.slice(i+1));break}
    if(!m||x==='-'){N.push(x);continue}
    var k=m[1];
    if(VAL[k]){var v=m[2]?m[3]:a[++i];if(v===undefined){err('Option '+k+' requires an argument');usage(51);return}o[k]=v;continue}
    if(FLAG[k]){o[k]=true;continue}
    err('Unknown option: '+k);usage(51);return;
  }
  function usage(rc){D.progFirst('adduser',['--help']);if(rc)P.queue(function(){P.status(rc)})}
  if(o.help||o.h){usage(0);return}
  if(o.version||o.v){D.progFirst('adduser',['--version']);return}
  if(P.st.user!=='root'){D.progFirst('adduser',['bob']);return}
  if(o.comment===undefined&&o.gecos!==undefined)o.comment=o.gecos;
  var q=o.quiet||o.q,dbg=o.debug,vb=(o.verbose||dbg)&&!q,U=pwd(),G=grp(),info=function(t){if(vb)err('info: '+t)},debug=function(t){if(dbg)err('debug: '+t)};
  if(N.length<1||N.length>2||(N.length===2&&(o.system||o.group))){err('fatal: Only one or two names allowed.');st(51);return}
  if(N.length===2){ /* adduser USER GROUP */
    var who=U.filter(function(u){return u[0]===N[0]})[0],g=grpOf(N[1]);
    if(!who){err("fatal: The user `"+N[0]+"' does not exist.");st(12);return}
    if(!g||/^\d+$/.test(N[1])){err("fatal: The group `"+N[1]+"' does not exist.");st(12);return}
    if(g[2].indexOf(N[0])>=0){err("warn: The user `"+N[0]+"' is already a member of `"+N[1]+"'.");st(0);return}
    info("Adding user `"+N[0]+"' to group `"+N[1]+"' ...");debug('executing systemcall: /usr/sbin/usermod -a -G '+N[1]+' '+N[0]);
    member(N[1],N[0]);st(0);return;
  }
  var n=N[0],have=U.filter(function(u){return u[0]===n})[0],now=P.now();
  if(o.comment!==undefined&&/[:\n]/.test(o.comment)){err('unwanted chars in comment at /usr/sbin/adduser line 364.');st(255);return}
  var uU=function(id){return U.some(function(u){return u[1]===id})},gU=function(id){return G.some(function(g){return g[1]===id})};
  if(o.system){
    if(have){if(have[1]>=1000){err("fatal: The user `"+n+"' already exists, but is not a system user. Exiting.");st(13);return}st(0);return}
    if(o.uid!==undefined&&uU(+o.uid)){err("fatal: The user `"+n+"' already exists with a different UID. Exiting.");st(13);return}
    var sg=o.ingroup!==undefined?grpOf(o.ingroup):o.gid!==undefined?grpOf(o.gid):null;
    if(o.ingroup!==undefined&&!sg){err("fatal: The group `"+o.ingroup+"' does not exist.");st(12);return}
    if(o.gid!==undefined&&!sg&&!o.group){err('fatal: No group with GID '+o.gid+' found.');st(12);return}
    debug('check_user_group 1 called, make_group_also '+(o.group?1:0));debug('return from check_user_group');
    var su=o.uid!==undefined?+o.uid:(function(){for(var id=100;id<=999;id++)if(!uU(id))return id})();
    if(o.uid===undefined){info('Selecting UID from range 100 to 999 ...');if(vb)err('')}
    var sgid,sgn;
    if(o.group){sgid=o.gid!==undefined?+o.gid:(function(){for(var id=100;id<=999;id++)if(!gU(id))return id})();sgn=n;if(o.gid===undefined)info('Selecting GID from range 100 to 999 ...')}
    else if(sg){sgid=sg[1];sgn=sg[0]}else{sgid=65534;sgn='nogroup'}
    var sh=o.shell||'/usr/sbin/nologin',hm=o.home||'/nonexistent';
    info("Adding system user `"+n+"' (UID "+su+") ...");
    if(o.group){info("Adding new group `"+n+"' (GID "+sgid+") ...");D.grps.push([n,sgid])}
    info("Adding new user `"+n+"' (UID "+su+") with group `"+sgn+"' ...");
    debug('executing systemcall_useradd (0): /sbin/useradd -r -K SYS_UID_MIN=100 -K SYS_UID_MAX=999 -d '+hm+' -g '+sgn+' -s '+sh+' -u '+su+' '+n);
    D.added.push({n:n,uid:su,gid:sgid,gecos:o.comment||'',home:hm,shell:sh});
    if(hm==='/nonexistent'||o['no-create-home'])info("Not creating `"+hm+"'.");
    else if(!P.find(hm,true)){info("Creating home directory `"+hm+"' ...");P.put(hm,'d',{owner:n,group:sgn,mode:'drwxr-xr-x',date:now})}
    st(0);return;
  }
  if(have){err("fatal: The user `"+n+"' already exists.");st(11);return}
  var ig=o.ingroup!==undefined?grpOf(o.ingroup):null;
  if(o.ingroup!==undefined&&(!ig||/^\d+$/.test(o.ingroup))){err("fatal: The group `"+o.ingroup+"' does not exist.");st(12);return}
  var gg=o.gid!==undefined?G.filter(function(g){return g[1]===+o.gid})[0]:null;
  if(o.gid!==undefined&&!gg){err('fatal: No group with GID '+o.gid+' found.');st(12);return}
  var mk=!ig&&!gg,uid;
  debug('primary_gid '+(gg?gg[1]:-1)+', supplemental groups users');debug('check_user_group 0 called, make_group_also '+(mk?1:0));debug('return from check_user_group');
  info("Adding user `"+n+"' ...");
  if(o.uid!==undefined){uid=+o.uid;if(mk&&gU(uid)){err('fatal: The GID '+uid+' is already in use.');st(21);return}}
  else{info('Selecting UID/GID from range 1000 to 59999 ...');for(uid=1000;uid<=59999;uid++)if(!uU(uid)&&(!mk||!gU(uid)))break;debug('new_uid '+uid+' selected')}
  var gid=mk?uid:(ig||gg)[1],gname=mk?n:(ig||gg)[0];
  debug('primary_gid defined '+(gg?gg[1]:-1)+', ingroup_name '+(ig?ig[0]:-1));debug('make_group_also '+(mk?1:0));
  var shell=o['disabled-login']?'/usr/sbin/nologin':o.shell||'/bin/bash',home=o.home||'/home/'+n;
  if(mk){info("Adding new group `"+n+"' ("+gid+") ...");debug('executing systemcall_useradd (0): /sbin/groupadd -g '+gid+' '+n);D.grps.push([n,gid])}
  info("Adding new user `"+n+"' ("+uid+") with group `"+gname+' ('+gid+")' ...");
  debug('creating new user '+n+' with home_dir '+home+' and shell '+shell);debug('executing systemcall_useradd (0): /sbin/useradd -d '+home+' -g '+gid+' -s '+shell+' -u '+uid+' '+n);
  if(uU(uid)){err('useradd: UID '+uid+' is not unique');err("fatal: `/sbin/useradd -d "+home+' -g '+gid+' -s '+shell+' -u '+uid+' '+n+"' returned error code 4. Exiting.");st(82);return} /* the group made just before stays */
  if(o.shell){var sf=P.find(shell,true);if(!sf||sf.type==='d'||!/x/.test(sf.mode||''))err("useradd: Warning: missing or non-executable shell '"+shell+"'")}
  var u={n:n,uid:uid,gid:gid,gecos:o.comment||'',home:home,shell:shell};D.added.push(u);
  if(P.find(home,true)){err('warn: The home dir '+home+' you specified already exists.');err('');err("warn: The home directory `"+home+"' already exists.  Not touching this directory.");
    var hf=P.find(home,true);if(hf.owner!==n)err("warn: Warning: The home directory `"+home+"' does not belong to the user you are currently creating.")}
  else if(o['no-create-home'])info("Not creating home directory `"+home+"'.");
  else{info("Creating home directory `"+home+"' ...");P.put(home,'d',{owner:n,group:gname,mode:'drwx------',date:now});info("Copying files from `/etc/skel' ...");skel(home,n,gname,now,false)}
  function sig(p){err('fatal: `/bin/'+p+' '+n+"' exited from signal 2. Exiting.");st(83)}
  function pw(){
    debug('executing systemcall_or_warn: /bin/passwd '+n);
    var tries=0;
    (function ask(){P.ask('New password: ',function(p1){if(p1===P.INT){sig('passwd');return}P.ask('Retype new password: ',function(p2){
      if(p2===P.INT){sig('passwd');return}
      if(p1===''&&++tries<3){P.typeLine('No password has been supplied.');ask();return}
      if(p1!==''&&p1===p2){P.typeLine('passwd: password updated successfully');debug('systemcall_or_warn /bin/passwd '+n+' return value 0');gecos();return}
      say((p1===''?['No password has been supplied.']:['Sorry, passwords do not match.']).concat(['passwd: Authentication token manipulation error','passwd: password unchanged',"warn: `/bin/passwd "+n+"' failed with status 10. Continuing.",'warn: wrong password given or password retyped incorrectly']));
      (function again(){P.ask('Try again? [y/N] ',function(l){if(l===P.INT){st(1);return}if(/^y/i.test(l||''))pw();else if(!l||/^n/i.test(l))gecos();else again()})})();
    },false,true)},false,true)})();
  }
  function gecos(){
    if(o.comment!==undefined){debug('executing systemcall: /sbin/usermod -c '+o.comment+' '+n);if(o.comment==='')err('usermod: no changes');extra();return}
    debug('executing systemcall: /bin/chfn '+n);u.gecos=',,,';chfn();
  }
  var F=['','','','',''];
  function chfn(){
    var Q=['Full Name','Room Number','Work Phone','Home Phone','Other'],i=0; /* asked again, what was given before is the default */
    say(['Changing the user information for '+n,'Enter the new value, or press ENTER for the default']);
    (function q(){
      if(i===Q.length){u.gecos=F.slice(0,4).join(',')+(F[4]?','+F[4]:'');ok();return}
      P.ask('\t'+Q[i]+' ['+F[i]+']: ',function(l){if(l===P.INT){sig('chfn');return}if(l)F[i]=l;i++;q()});
    })();
    function ok(){P.ask('Is the information correct? [Y/n] ',function(l){if(l===P.INT){st(1);return}if(!l||/^y/i.test(l))extra();else if(/^n/i.test(l))chfn();else ok()})}
  }
  function extra(){
    info("Adding new user `"+n+"' to supplemental / extra groups `users' ...");info("Adding user `"+n+"' to group `users' ...");
    member('users',n);debug('executing systemcall: /bin/gpasswd -M '+grpOf('users')[2].join(',')+' users');st(0);
  }
  if(o['disabled-password']||o['disabled-login'])gecos();else pw();
};
/* util-linux 2.41's script: with -c the command run, without it a shell (the user's, here this bash) until exit; what the terminal showed
   kept in the file (typescript unless named; -a adds to it), with the lines script writes around it; -q leaves out the two on the
   terminal. script's own status is 0 unless -e (-c's command's or the shell's then) */
D.progArgs.script=function(a){
  var q=false,c=null,f=null,app=false,ec=false;
  for(var i=0;i<a.length;i++){var x=a[i];if(x==='-q'||x==='--quiet')q=true;else if(x==='-a'||x==='--append')app=true;else if(x==='-e'||x==='--return')ec=true;
    else if((x==='-c'||x==='--command')&&i+1<a.length)c=a[++i];else if(/^-/.test(x)||f!==null){D.progFirst('script',a);return}else f=x}
  f=f||'typescript';
  var t0=P.now(),iso=function(d){var p=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds())+'+00:00'};
  var head='Script started on '+iso(t0)+' ['+(c!==null?'COMMAND="'+c+'" ':'')+'TERM="'+(P.env.TERM||'')+'" TTY="/dev/ttyS0" COLUMNS="'+P.columns()+'" LINES="24"]';
  function save(out,rc){if(f!=='/dev/null')P.writeFile(f,[head].concat(out.map(function(l){return l+'\r'}),['','Script done on '+iso(P.now())+' [COMMAND_EXIT_CODE="'+rc+'"]']),app)}
  if(!q)P.typeLine("Script started, output log file is '"+f+"'.");
  if(c===null){ /* the shell: what it showed is read back off the screen as it ends */
    var mark=null;
    P.queue(function(){var o=document.getElementById('out');mark=o&&o.lastElementChild});
    D.scriptShell(function(rc){
      var L=[],e=mark&&mark.isConnected?mark.nextElementSibling:null;
      for(;e;e=e.nextElementSibling)L.push(e.textContent);
      save(L,rc);if(!q)P.typeLine('Script done.');st(ec?rc:0);
    });
    return;
  }
  P.capture(c,null,function(out){
    var rc=P.statusNow();
    say(out);save(out,rc);
    if(!q)P.typeLine('Script done.');
    st(ec?rc:0);
  });
};
/* nftables 1.1.3's nft (trixie): the commands for tables, chains and rules (list ruleset, tables, table, chain, chains, sets, counters;
   add, create, insert, delete, flush), -a, -c, -n, -j, -i and -f with its file (Debian's /etc/nftables.conf: an inet filter table), in nft's own
   words. The ruleset is the kernel's, empty after boot (nftables.service is disabled on trixie), kept for the session. A user may
   not open netlink's nftables: a listing says so and that the cache could not be made, a change that it could not be processed; a
   line nft cannot parse says so as bison does, under the word it stopped at (as root, and as the guest after the refusal). Rules are
   kept as typed, in the form nft lists them (quoted interface names, port numbers for service names, ct state in the kernel's order,
   a counter's zeros). Captured from debian:trixie's nft as a user and as root (CAP_NET_ADMIN) */
var NFTOPS={a:'handle',j:'json',i:'interactive',n:'numeric',N:'reversedns',s:'stateless',S:'service',t:'terse',u:'guid',y:'numeric-priority',p:'numeric-protocol',T:'numeric-time',c:'check',f:'file'};
var NFAM=/^(ip|ip6|inet|arp|bridge|netdev)$/,NVERD=/^(accept|drop|reject|return|continue|queue|masquerade)$/;
var NPRIO=[['raw',-300],['mangle',-150],['dstnat',-100],['filter',0],['security',50],['srcnat',100]];
var NSERV={ftp:21,ssh:22,telnet:23,smtp:25,domain:53,http:80,pop3:110,ntp:123,imap:143,snmp:161,https:443,submission:587,imaps:993,pop3s:995,'http-alt':8080};
var NCT=['invalid','established','related','new','untracked'];
function nftState(){return D.nft||(D.nft={tables:[],th:0})}
function nftCopy(S){return JSON.parse(JSON.stringify(S))}
function nftPrio(p,hook,o){ /* rule.c prio2str: a standard priority within 10 of it, by name, if the hook allows it */
  if(o.y)return String(p);
  for(var i=0;i<NPRIO.length;i++){var n=NPRIO[i][0],d=p-NPRIO[i][1];
    if(n==='dstnat'&&!/^(prerouting|output)$/.test(hook)||n==='srcnat'&&!/^(postrouting|input)$/.test(hook))continue;
    if(Math.abs(d)<=10)return n+(d>0?' + '+d:d<0?' - '+(-d):'');}
  return String(p);
}
function nftTok(s){ /* words, quoted strings, { } ; , with where each starts */
  var T=[],re=/"[^"]*"|[{};,]|[^\s{};,"]+/g,m;
  while((m=re.exec(s)))T.push({t:m[0],at:m.index});
  return T;
}
function nftSyntax(line,tok,expect){ /* bison's message: the token it did not expect (newline at the end) */
  var what=!tok?'newline':/^"/.test(tok.t)?'quoted string':NVERD.test(tok.t)||/^[{};,]$/.test(tok.t)?(/^[{};,]$/.test(tok.t)?"'"+tok.t+"'":tok.t):'string';
  return {msg:'syntax error, unexpected '+what+(expect?', expecting '+expect:''),at:tok?tok.at:line.length,len:tok?tok.t.length:1};
}
function nftRule(W,line){ /* a rule's statements as nft lists them, or a syntax error */
  var out=[],i=0;
  function val(){
    var t=W[i];
    if(!t||NVERD.test(t.t))return {err:nftSyntax(line,t)};
    if(t.t==='{'){var v=[];i++;while(i<W.length&&W[i].t!=='}'){if(W[i].t!==',')v.push(W[i].t);i++}if(i>=W.length)return {err:nftSyntax(line,null)};i++;return {v:v,set:true}}
    i++;var v1=t.t;while(W[i]&&W[i].t===','&&W[i+1]&&!/^[{};,]$/.test(W[i+1].t)){v1+=','+W[i+1].t;i+=2}return {v:[v1]}; /* a,b: a list of flags */
  }
  /* an anonymous set is listed in the order of its elements' values (set_sort()): numbers, addresses, protocol, ICMP and conntrack
     names by what they stand for; an interface name by its bytes taken as a little-endian number, so a shorter name first, and
     names of a length by their last letters first (debian trixie's nft 1.1.3) */
  function fmt(x,f,key){var v=x.v.map(f||function(y){return y});
    if(x.set&&key)v=v.map(function(y){return [key(y),y]}).sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0}).map(function(e){return e[1]});
    return x.set?'{ '+v.join(', ')+' }':v[0]}
  var port=function(y){return P.has(NSERV,y)?String(NSERV[y]):y},quote=function(y){return /^"/.test(y)?y:'"'+y+'"'};
  var num=function(map){return function(y){return map&&P.has(map,y)?map[y]:/^0x/i.test(y)?parseInt(y,16):parseInt(y,10)}},
      str=function(y){y=y.replace(/^"|"$/g,'');return String.fromCharCode(y.length)+y.split('').reverse().join('')},
      addr=function(y){var a=y.split('/')[0],g;
        if(a.indexOf(':')<0)return a.split('.').map(function(n){return (+n).toString(16).padStart(2,'0')}).join('').padStart(32,'0');
        var h=a.split('::'),l=h[0]?h[0].split(':'):[],r=h.length>1&&h[1]?h[1].split(':'):[];g=l.concat(new Array(Math.max(0,8-l.length-r.length)).fill('0'),r);
        return g.map(function(n){return n.padStart(4,'0')}).join('')},
      /* mark_type: printed as 0x%08x; inet_protocol_type: the name /etc/protocols gives a number, icmpv6 as ipv6-icmp */
      mark=function(y){var n=num(null)(y);return isNaN(n)?y:'0x'+(n>>>0).toString(16).padStart(8,'0')},
      proto=function(y){if(y==='icmpv6')return 'ipv6-icmp';if(/^\d+$/.test(y))for(var q in NJP)if(q!=='icmpv6'&&NJP[q]===+y)return q;return y};
  while(i<W.length){
    var w=W[i].t,x;
    if(/^(tcp|udp)$/.test(w)&&W[i+1]&&/^(dport|sport)$/.test(W[i+1].t)){var kp=W[i+1].t;i+=2;x=val();if(x.err)return x;out.push(w+' '+kp+' '+fmt(x,port,num(null)));continue}
    if(/^(ip|ip6)$/.test(w)&&W[i+1]&&/^(saddr|daddr|protocol|nexthdr)$/.test(W[i+1].t)){var k=W[i+1].t;i+=2;x=val();if(x.err)return x;out.push(w+' '+k+' '+(/addr$/.test(k)?fmt(x,null,addr):fmt(x,proto,num(NJP))));continue}
    if(w==='ct'&&W[i+1]&&/^(state|status|mark)$/.test(W[i+1].t)){var k2=W[i+1].t,cm=k2==='state'?NJCT:k2==='status'?NJST:null;i+=2;x=val();if(x.err)return x;
      if(cm&&!x.set){x.v=[x.v[0].split(',').sort(function(a,b){return (P.has(cm,a)?cm[a]:0)-(P.has(cm,b)?cm[b]:0)}).join(',')]} /* a list of flags, by their bits */
      out.push('ct '+k2+' '+(cm?fmt(x,null,num(cm)):fmt(x,mark,num(null))));continue}
    if(/^(iif|oif|iifname|oifname)$/.test(w)){i++;x=val();if(x.err)return x;out.push(w+' '+fmt(x,quote,str));continue}
    if(w==='meta'&&W[i+1]){var k3=W[i+1].t;i+=2;x=val();if(x.err)return x; /* iif, oif, iifname and oifname are listed without the meta */
      out.push((/^(iif|oif|iifname|oifname)$/.test(k3)?'':'meta ')+k3+' '+(k3==='mark'?fmt(x,mark,num(null)):k3==='l4proto'?fmt(x,proto,num(NJP)):/^(iif|oif|iifname|oifname)$/.test(k3)?fmt(x,quote,str):fmt(x)));continue}
    if(/^(icmp|icmpv6)$/.test(w)&&W[i+1]&&W[i+1].t==='type'){i+=2;x=val();if(x.err)return x;out.push(w+' type '+fmt(x,null,num(w==='icmp'?NJI4:NJI6)));continue}
    if(w==='counter'){i++;out.push('counter packets 0 bytes 0');continue}
    if(w==='log'){i++;var lp=null,lv=null;while(W[i]&&/^(prefix|level)$/.test(W[i].t)){var k4=W[i].t;i++;x=val();if(x.err)return x;if(k4==='prefix')lp=quote(x.v[0]);else lv=x.v[0]}
      out.push('log'+(lp?' prefix '+lp:'')+(lv&&lv!=='warn'?' level '+lv:''));continue} /* the prefix first; warn, the default level, not listed */
    if(w==='limit'&&W[i+1]&&W[i+1].t==='rate'){i+=2;x=val();if(x.err)return x;var bu='5'; /* the burst: 5 packets unless given */
      if(W[i]&&W[i].t==='burst'){if(!W[i+1]||!/^\d+$/.test(W[i+1].t))return {err:nftSyntax(line,W[i+1])};if(!W[i+2]||W[i+2].t!=='packets')return {err:nftSyntax(line,W[i+2])};bu=W[i+1].t;i+=3}
      out.push('limit rate '+x.v[0]+' burst '+bu+' packets');continue}
    if(w==='queue'){i++;var qn='0',qf=null; /* queue num N bypass: listed as queue flags bypass to N (to 0 with no number) */
      while(W[i]&&/^(num|to|bypass|flags)$/.test(W[i].t)){if(W[i].t==='bypass'){qf='bypass';i++;continue}if(!W[i+1])return {err:nftSyntax(line,null)};if(W[i].t==='flags')qf=W[i+1].t;else qn=W[i+1].t;i+=2}
      out.push('queue'+(qf?' flags '+qf:'')+' to '+qn);continue}
    if(/^(jump|goto)$/.test(w)){i++;x=val();if(x.err)return x;out.push(w+' '+x.v[0]);continue}
    if(NVERD.test(w)||w==='notrack'){i++;out.push(w);continue}
    return {err:nftSyntax(line,null)}; /* a word it cannot start a statement with: it reads to the end of the line, and fails there */
  }
  if(!out.length)return {err:nftSyntax(line,null)};
  return {text:out.join(' '),set:W.some(function(t){return t.t==='{'})};
}
/* nft -j: libnftables' JSON (json.c, schema 1), one line for each listing: the metainfo, then the tables, their chains, and the chains'
   rules as expressions, with jansson's ", " and ": ". Every object has its handle, -a or not; one made in the same batch has handle 0
   until the batch is the kernel's; -n gives numbers for names (proto.c's protocols, ICMP types, ct states and statuses, reject codes),
   -s a counter without its numbers. Captured from debian:trixie's nft -j as root */
var NJP={icmp:1,igmp:2,tcp:6,udp:17,gre:47,esp:50,ah:51,'ipv6-icmp':58,icmpv6:58,sctp:132,udplite:136};
var NJCT={invalid:1,established:2,related:4,'new':8,untracked:64},NJST={expected:1,'seen-reply':2,assured:4,confirmed:8,snat:16,dnat:32,dying:512};
var NJI4={'echo-reply':0,'destination-unreachable':3,'source-quench':4,redirect:5,'echo-request':8,'router-advertisement':9,'router-solicitation':10,'time-exceeded':11,
  'parameter-problem':12,'timestamp-request':13,'timestamp-reply':14,'info-request':15,'info-reply':16,'address-mask-request':17,'address-mask-reply':18};
var NJI6={'destination-unreachable':1,'packet-too-big':2,'time-exceeded':3,'parameter-problem':4,'echo-request':128,'echo-reply':129,'mld-listener-query':130,
  'mld-listener-report':131,'mld-listener-done':132,'nd-router-solicit':133,'nd-router-advert':134,'nd-neighbor-solicit':135,'nd-neighbor-advert':136,'nd-redirect':137,
  'router-renumbering':138,'ind-neighbor-solicit':141,'ind-neighbor-advert':142,'mld2-listener-report':143};
function nftJ(v){ /* jansson's compact form, with spaces */
  if(v===null)return 'null';if(typeof v!=='object')return JSON.stringify(v);
  if(Array.isArray(v))return '['+v.map(nftJ).join(', ')+']';
  return '{'+Object.keys(v).map(function(k){return JSON.stringify(k)+': '+nftJ(v[k])}).join(', ')+'}';
}
function nftJRule(text,fam,o){ /* a rule as nft lists it, as its expressions */
  var W=nftTok(text),i=0,E=[];
  function val(){var v=[];
    if(W[i]&&W[i].t==='{'){i++;while(W[i]&&W[i].t!=='}'){if(W[i].t!==',')v.push(W[i].t);i++}i++;return {v:v,set:true}}
    v.push(W[i++].t);while(W[i]&&W[i].t===','&&W[i+1]){v.push(W[i+1].t);i+=2}return {v:v};
  }
  function match(left,map,op){var x=val(),v=x.v.map(function(y){
      if(/^"/.test(y))return y.slice(1,-1);if(o.n&&map&&P.has(map,y))return map[y];
      if(/^\d+$/.test(y))return +y;if(/^0x[\da-f]+$/i.test(y))return parseInt(y,16);
      var g=/^(\d+)-(\d+)$/.exec(y);if(g)return {range:[+g[1],+g[2]]};
      var p=/^([\da-f.:]+)\/(\d+)$/i.exec(y);return p?{prefix:{addr:p[1],len:+p[2]}}:y});
    E.push({match:{op:x.set?'==':op||'==',left:left,right:x.set?{set:v}:v.length>1?v:v[0]}})} /* a set of flags is looked up (==); a list of them is a bit test (in) */
  while(i<W.length){
    var w=W[i].t,k=W[i+1]&&W[i+1].t;
    if(/^(tcp|udp)$/.test(w)&&/^(dport|sport)$/.test(k)||/^(ip|ip6)$/.test(w)&&/^(saddr|daddr|protocol|nexthdr)$/.test(k)||/^(icmp|icmpv6)$/.test(w)&&k==='type'){
      i+=2;match({payload:{protocol:w,field:k}},k==='type'?(w==='icmp'?NJI4:NJI6):NJP);continue}
    if(w==='ct'){i+=2;match({ct:{key:k}},k==='state'?NJCT:k==='status'?NJST:null,/^(state|status)$/.test(k)?'in':'==');continue}
    if(/^(iif|oif|iifname|oifname)$/.test(w)){i++;match({meta:{key:w}});continue}
    if(w==='meta'){i+=2;match({meta:{key:k}},k==='l4proto'?NJP:null);continue}
    if(w==='counter'){i+=5;E.push({counter:o.s?null:{packets:0,bytes:0}});continue}
    if(w==='log'){i++;var lg={};while(W[i]&&/^(prefix|level)$/.test(W[i].t)){var lv=W[i+1].t;if(W[i].t==='prefix')lg.prefix=lv.replace(/^"|"$/g,'');else if(lv!=='warn')lg.level=lv;i+=2} /* warn: the default level, not given */
      E.push({log:Object.keys(lg).length?lg:null});continue}
    if(w==='limit'){var r=/^(\d+)\/(\w+)$/.exec(W[i+2].t),bu=5;i+=3;if(W[i]&&W[i].t==='burst'){bu=+W[i+1].t;i+=3}E.push({limit:{rate:+r[1],burst:bu,per:r[2]}});continue}
    if(/^(jump|goto)$/.test(w)){var g={};g[w]={target:k};E.push(g);i+=2;continue}
    if(w==='reject'){i++;E.push({reject:{type:fam==='ip'?'icmp':fam==='ip6'?'icmpv6':'icmpx',expr:o.n?(fam==='ip'?3:fam==='ip6'?4:1):'port-unreachable'}});continue}
    if(w==='queue'){i++;var q={num:0},qf=null;if(W[i]&&W[i].t==='flags'){qf=W[i+1].t;i+=2}if(W[i]&&W[i].t==='to'){q.num=+W[i+1].t;i+=2}if(qf)q.flags=qf;E.push({queue:q});continue}
    var s={};s[w]=null;E.push(s);i++; /* accept, drop, return, continue, masquerade, notrack */
  }
  return E;
}
function nftJson(S,o,what){ /* what as for nftPrint; what.tables: the tables alone; what.none: nothing of the ruleset */
  var A=[{metainfo:{version:'1.1.3',release_name:'Commodore Bullmoose #4',json_schema_version:1}}],h=function(x){return x.nw?0:x.h};
  if(!what.none&&!what.sets)S.tables.forEach(function(t){
    if(what.fam&&t.fam!==what.fam||what.t&&t!==what.t)return;
    if(!what.c&&!what.bare)A.push({table:{family:t.fam,name:t.name,handle:h(t)}});
    if(what.tables)return;
    var C=t.chains.filter(function(c){return !what.c||c===what.c});
    C.forEach(function(c){var j={family:t.fam,table:t.name,name:c.name,handle:h(c)};
      if(c.type){j.type=c.type;j.hook=c.hook;j.prio=c.prio;j.policy=c.policy||'accept'}A.push({chain:j})});
    if(!what.bare)C.forEach(function(c){c.rules.forEach(function(r){A.push({rule:{family:t.fam,table:t.name,chain:c.name,handle:h(r),expr:nftJRule(r.text,t.fam,o)}})})});
  });
  return nftJ({nftables:A});
}
function nftPrint(S,o,what){ /* the listing: what.t a table (or all), what.c a chain, what.bare: chains without their rules */
  if(o.j)return [nftJson(S,o,what)];
  var L=[],hd=function(h){return o.a?' # handle '+h:''};
  S.tables.forEach(function(t){
    if(what.fam&&t.fam!==what.fam||what.t&&t!==what.t)return;
    L.push('table '+t.fam+' '+t.name+' {'+hd(t.h));
    var first=true;
    t.chains.forEach(function(c){
      if(what.c&&c!==what.c||what.sets)return;
      if(!first)L.push('');first=false;
      L.push('\tchain '+c.name+' {'+hd(c.h));
      if(c.type)L.push('\t\ttype '+c.type+' hook '+c.hook+' priority '+nftPrio(c.prio,c.hook,o)+'; policy '+(c.policy||'accept')+';');
      if(!what.bare)c.rules.forEach(function(r){L.push('\t\t'+r.text+hd(r.h))});
      L.push('\t}');
    });
    L.push('}');
  });
  return L;
}
D.progArgs.nft=function(a){
  var o={},i=0,file=null;
  for(;i<a.length;i++){var x=a[i];
    if(x==='--'){i++;break}
    if(!/^-./.test(x))break;
    var m=/^--([\w-]+)(?:=(.*))?$/.exec(x),k=null;
    if(m){for(var c in NFTOPS)if(NFTOPS[c]===m[1])k=c;if(!k){D.progFirst('nft',a);return}if(k==='f'){file=m[2]!==undefined?m[2]:a[++i];if(file===undefined){D.progFirst('nft',a);return}}o[k]=true;continue}
    for(var j=1;j<x.length;j++){var ch=x.charAt(j);
      if(!P.has(NFTOPS,ch)){D.progFirst('nft',a);return} /* -h, -v, -V, -e, -D, -I, -o and the like: their own first answers */
      o[ch]=true;if(ch==='f'){file=x.slice(j+1)||a[++i];if(file===undefined){D.progFirst('nft',a);return}break}}
  }
  if(o.i&&file!==null){err('Error: -i/--interactive and -f/--file options cannot be combined');st(1);return}
  var cmds=[]; /* {line, toks, where, semi} */
  if(file!==null){
    var fn=P.find(file),txt=fn&&fn.type!=='d'&&!fn.prot?P.text(fn):null;
    if(!txt){err('internal:0:0-0: Error: Could not open file "'+file+'": '+(!fn?'No such file or directory':fn.type==='d'?'Is a directory':'Permission denied'));err('');err('');st(1);return}
    nftFile(txt,file,cmds);
  }else{
    var line=a.slice(i).join(' ');
    if(!line.trim()){if(o.i)nftCli(o);else D.progFirst('nft',[]);return} /* -i with words to run runs them, as without it */
    cmds=nftLine(line);
  }
  st(nftRun(cmds,o));
};
function nftLine(line){ /* a line's commands, split at the semicolons outside braces; semi: the one that ends it */
  var T=nftTok(line),cur=[],depth=0,cmds=[];
  T.forEach(function(t){if(t.t==='{')depth++;if(t.t==='}')depth--;if(t.t===';'&&!depth){if(cur.length)cmds.push({line:line,toks:cur,semi:t});cur=[]}else cur.push(t)});
  if(cur.length)cmds.push({line:line,toks:cur});
  return cmds;
}
function nftRun(cmds,o){ /* one batch: all of it is checked, and only then made the kernel's; its status */
  var root=P.st.user==='root',rc=0,out=[];
  function errLines(e,line,where){ /* where: file:line: for -f */
    var L=[(where?where+(e.at+1)+'-'+(e.at+e.len)+': ':'')+'Error: '+e.msg,line,' '.repeat(e.at)+'^'.repeat(e.len)];
    L.forEach(function(l){out.push([l,'err'])});rc=1;
  }
  var S=nftCopy(nftState()),perm='Operation not permitted (you must be root)';
  for(var n=0;n<cmds.length&&!rc;n++){
    var C=cmds[n],r=nftCmd(S,C.toks,C.line,o);
    if(r.syntax&&C.semi&&r.syntax.at===C.line.length&&/unexpected newline/.test(r.syntax.msg)) /* the end of this command is its semicolon */
      r.syntax={msg:r.syntax.msg.replace('unexpected newline','unexpected semicolon'),at:C.semi.at,len:1};
    if(r.syntax){if(!root)out.push([perm,'err']);errLines(r.syntax,C.line,C.where);break}
    if(!root){if(r.list){out.push([perm,'err']);out.push(['netlink: Error: cache initialization failed: Operation not permitted','err']);rc=1}
      else errLines({msg:'Could not process rule: Operation not permitted',at:C.toks[0].at,len:C.line.length-C.toks[0].at+1},C.line,C.where);break}
    if(r.err){errLines(r.err,C.line,C.where);break}
    if(r.lines)r.lines.forEach(function(l){out.push([l])});
  }
  if(!rc&&root){
    var K=nftState();
    if(!o.c){nftOld(S);D.nft=S}
    else{K.th=S.th;K.tables.forEach(function(t){S.tables.forEach(function(u){if(u.fam===t.fam&&u.name===t.name)t.n=u.n})})} /* -c: the kernel takes the batch and drops it, its handles used */
  }
  out.forEach(function(x){if(x[1])err(x[0]);else P.typeLine(x[0])});
  return rc;
}
function nftOld(S){S.tables.forEach(function(t){delete t.nw;t.chains.forEach(function(c){delete c.nw;c.rules.forEach(function(r){delete r.nw})})})} /* made the kernel's: they have their handles */
/* nft -i: libedit's "nft> " prompt, each line a batch of its own, its errors as nft gives them without a file's place; only "quit" (the
   whole line) or ^D ends it, with status 0; ^C kills it. Input that is not a terminal is read without the prompt */
function nftCli(o){
  var IN=D.progIn;
  if(IN){for(var k=0;k<IN.length&&IN[k]!=='quit';k++)nftRun(nftLine(IN[k]),o);st(0);return}
  (function ask(){P.ask('nft> ',function(l){
    if(l===P.INT){st(130);return}
    if(l===null||l==='quit'){st(0);return}
    nftRun(nftLine(l),o);ask();
  },true)})();
}
function nftFile(txt,name,cmds){ /* a file of commands, and table { chain { ... } } blocks, made into the commands they stand for */
  var L=txt.map(function(l){return l.replace(/(^|\s)#.*$/,'')}),stack=[];
  L.forEach(function(l,ln){
    var T=nftTok(l),where=name+':'+(ln+1)+':';if(!T.length)return;
    var cur=[];
    function end(){
      if(!cur.length)return;var t0=cur[0].t,top=stack[stack.length-1];
      if(!top)cmds.push({line:l,toks:cur,where:where});
      else if(top.k==='table'&&t0==='chain'&&cur[1])cmds.push({line:l,toks:nftTok('add chain '+top.fam+' '+top.name+' '+cur[1].t).map(function(t){return {t:t.t,at:cur[0].at}}),where:where,chainOf:top});
      else if(top.k==='chain'&&/^(type|policy)$/.test(t0)){var c=top.cmd;c.body=(c.body||[]).concat(cur.map(function(t){return t.t}),[';'])}
      else if(top.k==='chain')cmds.push({line:l,toks:nftTok('add rule '+top.fam+' '+top.t+' '+top.name).map(function(t){return {t:t.t,at:cur[0].at}}).concat(cur),where:where});
      else cmds.push({line:l,toks:cur,where:where});
      cur=[];
    }
    T.forEach(function(t){
      if(t.t==='{'){
        var top=stack[stack.length-1];
        if(!top&&cur[0]&&cur[0].t==='table'){var fam=cur.length>2&&NFAM.test(cur[1].t)?cur[1].t:'ip',nm=cur[cur.length-1].t;cmds.push({line:l,toks:nftTok('add table '+fam+' '+nm).map(function(x){return {t:x.t,at:cur[0].at}}),where:where});stack.push({k:'table',fam:fam,name:nm});cur=[];return}
        if(top&&top.k==='table'&&cur[0]&&cur[0].t==='chain'){var cc={line:l,toks:nftTok('add chain '+top.fam+' '+top.name+' '+cur[1].t).map(function(x){return {t:x.t,at:cur[0].at}}),where:where};cmds.push(cc);stack.push({k:'chain',fam:top.fam,t:top.name,name:cur[1].t,cmd:cc});cur=[];return}
        cur.push(t);return;
      }
      if(t.t==='}'&&!cur.some(function(x){return x.t==='{'})){end();var s=stack.pop();if(s&&s.k==='chain'&&s.cmd.body){var b=s.cmd.body;s.cmd.toks=s.cmd.toks.concat([{t:'{',at:0}],b.map(function(x){return {t:x,at:0}}),[{t:'}',at:0}])}return}
      if(t.t===';'){end();return}
      cur.push(t);
    });
    end();
  });
}
function nftCmd(S,W,line,o){ /* one command on the ruleset S: {lines}, {list: true} (a listing), {err}, {syntax} */
  var i=0,verb=W[0].t,isList=verb==='list';
  function tok(){return W[i]}
  function need(expect){var t=W[i];if(!t||/^[{};,]$/.test(t.t))return {syntax:nftSyntax(line,t,expect)};i++;return {t:t}}
  function fam(){if(W[i]&&NFAM.test(W[i].t)&&W[i+1]&&!/^[{};,]$/.test(W[i+1].t))return W[i++].t;return 'ip'}
  function done(){return W[i]?{syntax:nftSyntax(line,W[i],'end of file or newline or semicolon')}:null}
  function table(f,t,list){var x=S.tables.filter(function(z){return z.fam===f&&z.name===t.t})[0];if(x)return {x:x};
    var other=!list&&S.tables.filter(function(z){return z.name===t.t})[0]; /* a table of that name in another family: nft says which */
    if(other&&verb==='delete')return {err:{msg:"No such file or directory; did you mean table '"+t.t+"' in family "+other.fam+'?',at:t.at,len:t.t.length}};
    return {err:{msg:(list||verb==='add'||verb==='create'||verb==='insert'?'':'Could not process rule: ')+'No such file or directory',at:t.at,len:t.t.length}}}
  if(!/^(list|add|create|insert|delete|destroy|flush)$/.test(verb)){ /* nft reads a line that starts with no command as add rule's family, table and chain */
    return {syntax:nftSyntax(line,null,W.length<2?'string or last':null)}; /* one word: bison still wants a name; two or more: just the end of the line */
  }
  i=1;var obj=W[i];
  if(!obj)return {syntax:nftSyntax(line,null,/^(add|create|insert)$/.test(verb)?'string or last':null)};
  i++;
  if(isList){
    var o2=obj.t;
    if(o2==='ruleset'){var f0=W[i]&&NFAM.test(W[i].t)?W[i++].t:null,d=done();if(d)return d;return {list:true,lines:nftPrint(S,o,{fam:f0})}}
    if(o2==='tables'){var f1=W[i]&&NFAM.test(W[i].t)?W[i++].t:null,d1=done();if(d1)return d1;return {list:true,lines:o.j?nftPrint(S,o,{fam:f1,tables:true}):S.tables.filter(function(t){return !f1||t.fam===f1}).map(function(t){return 'table '+t.fam+' '+t.name})}}
    if(o2==='chains'||o2==='sets'||o2==='maps'){var f2=W[i]&&NFAM.test(W[i].t)?W[i++].t:null,d2=done();if(d2)return d2;return {list:true,lines:nftPrint(S,o,{fam:f2,bare:true,sets:o2!=='chains'})}}
    if(/^(counters|quotas|limits|flowtables|meters|ct)$/.test(o2))return {list:true,lines:o.j?nftPrint(S,o,{none:true}):[]};
    if(o2==='table'||o2==='chain'){
      var f3=fam(),tn=need('string or last');if(tn.syntax)return tn;
      var cn=null;if(o2==='chain'){cn=need('string or last');if(cn.syntax)return cn}
      var d3=done();if(d3)return d3;
      var tb=table(f3,tn.t,true);if(tb.err)return {list:true,err:tb.err};
      if(o2==='table')return {list:true,lines:nftPrint(S,o,{t:tb.x})};
      var ch=tb.x.chains.filter(function(c){return c.name===cn.t.t})[0];if(!ch)return {list:true,err:{msg:'No such file or directory',at:cn.t.at,len:cn.t.t.length}};
      return {list:true,lines:nftPrint(S,o,{t:tb.x,c:ch})};
    }
    return {syntax:nftSyntax(line,obj)};
  }
  if(obj.t==='ruleset'){if(verb!=='flush')return {syntax:nftSyntax(line,obj)};var d4=done();if(d4)return d4;S.tables=[];return {lines:[]}}
  if(obj.t==='table'){
    var f4=fam(),t4=need('string or last');if(t4.syntax)return t4;var d5=done();if(d5)return d5;
    var ex=S.tables.filter(function(z){return z.fam===f4&&z.name===t4.t.t})[0];
    if(verb==='add'||verb==='create'){if(ex){if(verb==='create')return {err:{msg:'Could not process rule: File exists',at:t4.t.at,len:t4.t.t.length}};return {lines:[]}}
      S.th++;S.tables.push({fam:f4,name:t4.t.t,h:S.th,n:0,chains:[],nw:true});return {lines:[]}}
    var tb4=table(f4,t4.t);if(tb4.err)return tb4;
    if(verb==='flush'){tb4.x.chains.forEach(function(c){c.rules=[]});return {lines:[]}}
    if(verb==='delete'||verb==='destroy'){S.tables.splice(S.tables.indexOf(tb4.x),1);return {lines:[]}}
    return {syntax:nftSyntax(line,obj)};
  }
  if(obj.t==='chain'){
    var f5=fam(),t5=need('string or last');if(t5.syntax)return t5;var c5=need('string or last');if(c5.syntax)return c5;
    var spec=null;
    if(W[i]&&W[i].t==='{'){ /* { type T hook H priority P; policy X; } */
      spec={};i++;
      while(W[i]&&W[i].t!=='}'){var k=W[i].t;
        if(k===';'){i++;continue}
        if(k==='type'){spec.type=W[i+1]&&W[i+1].t;if(!W[i+2]||W[i+2].t!=='hook')return {syntax:nftSyntax(line,W[i+2])};spec.hook=W[i+3]&&W[i+3].t;i+=4;
          if(!W[i]||W[i].t!=='priority')return {syntax:nftSyntax(line,W[i])};var pv=W[i+1],pn=NPRIO.filter(function(z){return pv&&z[0]===pv.t})[0];
          if(!pv||!pn&&!/^-?\d+$/.test(pv.t))return {syntax:nftSyntax(line,pv)};spec.prio=pn?pn[1]:+pv.t;i+=2;continue}
        if(k==='policy'){var pl=W[i+1];if(!pl||!/^(accept|drop)$/.test(pl.t))return {syntax:nftSyntax(line,pl)};spec.policy=pl.t;i+=2;continue}
        return {syntax:nftSyntax(line,W[i])};
      }
      if(!W[i])return {syntax:nftSyntax(line,null)};i++;
    }
    var d6=done();if(d6)return d6;
    var tb5=table(f5,t5.t);if(tb5.err)return tb5;
    var ch5=tb5.x.chains.filter(function(c){return c.name===c5.t.t})[0];
    if(verb==='add'||verb==='create'){if(ch5){if(verb==='create')return {err:{msg:'Could not process rule: File exists',at:c5.t.at,len:c5.t.t.length}};if(spec&&spec.policy)ch5.policy=spec.policy;return {lines:[]}}
      tb5.x.n++;tb5.x.chains.push(Object.assign({name:c5.t.t,h:tb5.x.n,rules:[],nw:true},spec&&spec.type?{type:spec.type,hook:spec.hook,prio:spec.prio,policy:spec.policy||'accept'}:{}));return {lines:[]}}
    if(!ch5)return {err:{msg:'Could not process rule: No such file or directory',at:c5.t.at,len:c5.t.t.length}};
    if(verb==='flush'){ch5.rules=[];return {lines:[]}}
    if(verb==='delete'||verb==='destroy'){tb5.x.chains.splice(tb5.x.chains.indexOf(ch5),1);return {lines:[]}}
    return {syntax:nftSyntax(line,obj)};
  }
  if(obj.t==='rule'){
    var f6=fam(),t6=need('string or last');if(t6.syntax)return t6;var c6=need('string or last');if(c6.syntax)return c6;
    var pos=null;if(W[i]&&/^(handle|position|index)$/.test(W[i].t)){var pt=W[i+1];if(!pt||!/^\d+$/.test(pt.t))return {syntax:nftSyntax(line,pt)};pos={k:W[i].t,t:pt};i+=2}
    if(verb==='delete'||verb==='destroy'){if(!pos||pos.k!=='handle')return {syntax:nftSyntax(line,W[i])};var d7=done();if(d7)return d7}
    var rl=null;if(verb==='add'||verb==='insert'){rl=nftRule(W.slice(i),line);if(rl.err)return {syntax:rl.err}}
    var tb6=table(f6,t6.t);if(tb6.err)return tb6;
    var ch6=tb6.x.chains.filter(function(c){return c.name===c6.t.t})[0];
    if(!ch6)return {err:{msg:'Could not process rule: No such file or directory',at:c6.t.at,len:c6.t.t.length}};
    var at=-1;if(pos){at=ch6.rules.map(function(r){return r.h}).indexOf(+pos.t.t);if(at<0)return {err:{msg:'Could not process rule: No such file or directory',at:pos.t.at,len:pos.t.t.length}}}
    if(verb==='delete'||verb==='destroy'){ch6.rules.splice(at,1);return {lines:[]}}
    if(verb!=='add'&&verb!=='insert')return {syntax:nftSyntax(line,obj)};
    if(rl.set)tb6.x.n++; /* an anonymous set takes a handle of its own */
    tb6.x.n++;var R={text:rl.text,h:tb6.x.n,nw:true};
    if(at<0)ch6.rules[verb==='insert'?'unshift':'push'](R);else ch6.rules.splice(verb==='insert'?at:at+1,0,R);
    return {lines:[]};
  }
  return {syntax:nftSyntax(line,obj)};
}
/* kmod 34's lsmod: /proc/modules as a table (its name, size and use count, and the modules using it as sysfs's holders list them), the
   modules this server's kernel loaded at boot (fs.js); anyone may read it. One argument too many, or an option it does not have, is an error */
D.progArgs.lsmod=function(a,raw,w){var me=w&&w[0]||'lsmod'; /* getopt names it by argv[0], as typed; kmod's own errors by its short name */
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-h'||x==='--help'){D.progFirst('lsmod',['--help']);return}
    if(x==='-V'||x==='--version'){D.progFirst('lsmod',['--version']);return}
    if(/^(-[sv]+|--syslog|--verbose)$/.test(x))continue;
    if(/^--/.test(x)){err(me+": unrecognized option '"+x+"'");st(1);return}
    if(/^-./.test(x)){var c=x.slice(1).replace(/[sv]/g,'').charAt(0);err(me+": invalid option -- '"+c+"'");st(1);return}
    err('lsmod: ERROR: too many arguments provided.');st(1);return;
  }
  say(['Module                  Size  Used by'].concat(D.mods.map(function(m){return m.name.padEnd(19)+' '+String(m.size).padStart(8)+'  '+m.used+(m.lsby?' '+m.lsby:'')})));
};
/* shadow 4.17's chsh and chfn. The guest's: the options are looked at first (chfn may change only the room and the phones,
   login.defs' CHFN_RESTRICT rwh), then PAM asks for the guest's own password, which a visitor does not have (trixie, as the guest).
   Root's (pam_rootok): with no option, the questions, the present value the default (chsh: the login shell; chfn: the full name, room,
   work and home phones and other); with options, those values. A shell not in /etc/shells, not there or not executable is only warned
   of, a ':' refused; chfn refuses a name, room or phone with ':' ',' '=' or '"' (other: ':'), after all its questions, and warns of a
   name not in ASCII. What it sets is /etc/passwd's for the session (trixie, as root) */
function chUser(prog,a,opts,restrict){
  var who=null,o={},i,usage=function(){err(D.usageOf(prog).join('\n'));st(2)};
  for(i=0;i<a.length;i++){var x=a[i];
    if(x==='--help'||x==='-h'&&prog==='chsh'||x==='-u'&&prog==='chfn'){say(D.usageOf(prog));st(0);return}
    var m=/^--([\w-]+)(=([\s\S]*))?$/.exec(x),L=m?opts.long[m[1]]:null;
    if(m&&!L){err(prog+": unrecognized option '"+x+"'");usage();return}
    if(L){if(restrict.indexOf(L)>=0&&P.st.user!=='root'){err(prog+': Permission denied.');st(1);return}
      if(m[2]===undefined){if(i+1>=a.length){err(prog+": option '--"+m[1]+"' requires an argument");usage();return}o[L]=a[++i]}else o[L]=m[3];continue}
    if(/^-./.test(x)){var c=x.charAt(1);
      if(opts.arg.indexOf(c)<0){err(prog+": invalid option -- '"+c+"'");usage();return}
      if(restrict.indexOf(c)>=0&&P.st.user!=='root'){err(prog+': Permission denied.');st(1);return}
      if(x.length>2)o[c]=x.slice(2);else if(i+1<a.length)o[c]=a[++i];else{err(prog+": option requires an argument -- '"+c+"'");usage();return}
      continue}
    if(who!==null){usage();return}
    who=x;
  }
  var me=P.st.user,row=function(n){return P.text(P.find('/etc/passwd',true)).map(function(l){return l.split(':')}).filter(function(f){return f[0]===n})[0]};
  if(who!==null&&!row(who)){err(prog+": user '"+who+"' does not exist");st(1);return}
  if(me!=='root'){
    if(who!==null&&who!==me){if(prog==='chsh')err("You may not change the shell for '"+who+"'.");else err(prog+': Permission denied.');st(1);return}
    P.ask('Password: ',function(l){if(l===P.INT||l===null){st(1);return}P.pause(2200);err(prog+': PAM: Authentication failure');st(1)},false,true);
    return;
  }
  var n=who===null?me:who,f=row(n),set=function(k,v){(D.pwSet[n]=D.pwSet[n]||{})[k]=v};
  function asked(Q,V,done){ /* each question in turn, the present value the default; after ^D the rest go by unanswered */
    var i=0,eof=false;
    say([prog==='chsh'?'Changing the login shell for '+n:'Changing the user information for '+n,'Enter the new value, or press ENTER for the default']);
    (function q(){
      if(i===Q.length){if(eof)P.typeLine('');done();return}
      var pr='\t'+Q[i]+' ['+V[i]+']: ';
      if(eof){P.typeLine(pr,null,null,{open:true});i++;q();return}
      P.ask(pr,function(l){if(l===P.INT){st(130);return}if(l===null)eof=true;else if(l)V[i]=l;i++;q()});
    })();
  }
  if(prog==='chsh'){
    var shell=function(s){
      if(/[:\n]/.test(s)){err('chsh: Invalid entry: '+s);st(1);return}
      var sh=P.find('/etc/shells',true),ok=!!sh&&P.text(sh).some(function(l){return l===s}),t=P.find(s);
      if(!ok)err('chsh: Warning: '+s+' is an invalid shell');
      if(!t)err('chsh: Warning: '+s+' does not exist');else if(t.type!=='f'||!/x/.test(P.modeOf(t)))err('chsh: Warning: '+s+' is not executable');
      set('shell',s);st(0);
    };
    if(o.s!==undefined){shell(o.s);return}
    var S=[f[6]];asked(['Login Shell'],S,function(){shell(S[0])});
    return;
  }
  var G=(f[4]||'').split(','),V=[G[0]||'',G[1]||'',G[2]||'',G[3]||'',G.slice(4).join(',')],K='frwho',any=K.split('').some(function(k){return o[k]!==undefined});
  function save(){
    var W=['name','room number','work phone','home phone'];
    for(var j=0;j<5;j++)if(/[:\n]/.test(V[j])||j<4&&/[,="]/.test(V[j])){err('chfn: invalid '+(j<4?W[j]:'other')+": '"+V[j]+"'");st(1);return}
    if(/[^\x00-\x7f]/.test(V[0]))err("chfn: name with non-ASCII characters: '"+V[0]+"'");
    set('gecos',V.slice(0,4).join(',')+(V[4]?','+V[4]:''));st(0);
  }
  if(any){K.split('').forEach(function(k,j){if(o[k]!==undefined)V[j]=o[k]});save();return}
  asked(['Full Name','Room Number','Work Phone','Home Phone','Other'],V,save);
}
D.progArgs.chsh=function(a){return chUser('chsh',a,{arg:'sR',long:{shell:'s',root:'R'}},'')};
D.progArgs.chfn=function(a){return chUser('chfn',a,{arg:'frwhoR',long:{'full-name':'f','room':'r','work-phone':'w','home-phone':'h',other:'o',root:'R'}},'fo')};
/* systemd 257's systemd-detect-virt on this KVM guest: a VM (kvm), no container, no confidential VM, no chroot or user namespace */
var VIRTS='none kvm amazon qemu bochs xen uml vmware oracle microsoft zvm parallels bhyve qnx acrn powervm apple sre google vm-other systemd-nspawn lxc-libvirt lxc openvz docker podman rkt wsl proot pouch container-other'.split(' ');
D.progArgs['systemd-detect-virt']=function(a){
  var mode='any',q=false,list=null; /* getopt_long as detect-virt.c has it: the options in turn, the last mode given wins; --list at once */
  var r=D.sdGetopt('systemd-detect-virt',a,function(k){
    var m={c:'c',container:'c',v:'v',vm:'v',r:'r',chroot:'r','private-users':'u',cvm:'cvm'}[k];
    if(m)mode=m;else if(k==='q'||k==='quiet')q=true;else if(k==='list'||k==='list-cvm'){list=k;return false}
    return true});
  if(list){say(list==='list'?VIRTS:['none','sev','sev-es','sev-snp','tdx','protvirt']);st(0);return}
  if(!r)return;
  var ops=r.ops;
  if(ops.length){err('systemd-detect-virt takes no arguments.');st(1);return}
  if(mode==='r'||mode==='u'){st(1);return}
  var v=mode==='c'||mode==='cvm'?'none':'kvm';
  if(!q)say([v]);st(v==='none'?1:0);
};
/* ncurses 6.5's infocmp: a terminal's description (terminfo.js), or two of them compared (-d, the default for two: what differs, the
   booleans as T:F, numbers and strings as the first's and the second's, NULL for one it lacks, each kind in the order of its names) */
D.progArgs.infocmp=function(a){
  var a1=a.filter(function(x){return x!=='-T'});if(!a1.length)return false;a=a1; /* -T (no limit on the size of the entries) takes no value: the names after it are the terminals */
  if(a.some(function(x){return /^-/.test(x)}))return false;
  if(a.length>2)return false;
  P.queue(function(){if(!D.terminfo)return P.load(['terminfo.js'])});
  P.queue(function(){
    var T=D.terminfo||{},bad=a.filter(function(x){return !P.has(T,x)})[0];
    if(bad!==undefined){err('infocmp: error: no match in terminfo database for terminal type "'+bad+'"');P.status(1);return}
    if(a.length===1){var e=T[a[0]];open('#\tReconstructed via infocmp from file: '+e[0]+'\n'+e[1]);P.status(0);return}
    var A=capsOf(T[a[0]][1]),B=capsOf(T[a[1]][1]),o=['comparing '+a[0]+' to '+a[1]+'.'];
    [['booleans','b'],['numbers','n'],['strings','s']].forEach(function(k){
      o.push('    comparing '+k[0]+'.');
      var N=Object.keys(A[k[1]]).concat(Object.keys(B[k[1]]).filter(function(n){return !P.has(A[k[1]],n)})).sort();
      N.forEach(function(n){var x=A[k[1]][n],y=B[k[1]][n];if(x===y||n==='meml'||n==='memu')return; /* the two it prints in a description but leaves out of a comparison, as the real one does */
        if(k[1]==='b')o.push('\t'+n+': '+(x?'T':'F')+':'+(y?'T':'F')+'.');
        else if(k[1]==='n')o.push('\t'+n+': '+(x===undefined?'NULL':x)+', '+(y===undefined?'NULL':y)+'.');
        else o.push('\t'+n+': '+(x===undefined?'NULL':"'"+x+"'")+', '+(y===undefined?'NULL':"'"+y+"'")+'.')});
    });
    say(o);P.status(0);
  });
};
function capsOf(src){ /* a description's capabilities: booleans, numbers (name#n) and strings (name=s), as written */
  var L=src.split('\n').slice(1).join('\n'),C={b:{},n:{},s:{}},m,re=/\t?\s*((?:[^,\\]|\\[\s\S])+),/g;
  while((m=re.exec(L))){var c=m[1].trim(),k;
    if((k=c.indexOf('='))>0)C.s[c.slice(0,k)]=c.slice(k+1);else if((k=c.indexOf('#'))>0)C.n[c.slice(0,k)]=c.slice(k+1);else if(!/@$/.test(c))C.b[c]=true}
  return C;
}
/* a handler that gives back false has nothing more than the first answer for those arguments */
Object.keys(D.progArgs).forEach(function(n){var f=D.progArgs[n];D.progArgs[n]=function(a,raw,w){if(f(a,raw,w)===false)D.progFirst(n,a,w)}});
})(window.Phosphor);
