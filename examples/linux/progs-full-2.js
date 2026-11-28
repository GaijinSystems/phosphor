/* PHOSPHOR-9 terminal: machine "linux", programs of trixie's packages (names a to l) that work here as they do on the server, run
   as the guest at its serial console: GNU cpio 2.15 (copy-out, copy-in, list and pass-through, in its bin, odc, newc, crc, tar and
   ustar formats; the archives are its bytes). Its messages are its own (GNU GPL v3; /usr/share/doc/cpio/copyright).
   Loaded when one of them is first run. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian,TE=D.TE,TD=D.TD;
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})}
function say(L){if(L.length)P.say(L)}
function st(n){P.queue(function(){P.status(n)})}
function emit(u){if(!u.length)return;var L=P.lines(D.isText(u)?TD.decode(u):D.toBin(u));L.raw=!D.isText(u);P.say(L)} /* bytes to the standard output */
function putBytes(path,u){var L=P.lines(D.isText(u)?TD.decode(u):D.toBin(u));if(!D.isText(u))L.raw=true;return P.writeFile(path,L,false)}
function nodeBytes(n){return D.bytesOf(P.text(n))}
var F={};

/* ---------- GNU cpio 2.15 ---------- */
var CHELP=["Usage: cpio [OPTION...] [destination-directory]", "GNU `cpio' copies files to and from archives", "", "Examples:", "  # Copy files named in name-list to the archive", "  cpio -o < name-list [> archive]", "  # Extract files from the archive", "  cpio -i [< archive]", "  # Copy files named in name-list to destination-directory", "  cpio -p destination-directory < name-list", "", " Main operation mode:", "  -i, --extract              Extract files from an archive (run in copy-in", "                             mode)", "  -o, --create               Create the archive (run in copy-out mode)", "  -p, --pass-through         Run in copy-pass mode", "  -t, --list                 Print a table of contents of the input", "", " Operation modifiers valid in any mode:", "", "      --block-size=BLOCK-SIZE   Set the I/O block size to BLOCK-SIZE * 512", "                             bytes", "  -B                         Set the I/O block size to 5120 bytes", "  -c                         Use the old portable (ASCII) archive format", "  -C, --io-size=NUMBER       Set the I/O block size to the given NUMBER of", "                             bytes", "  -D, --directory=DIR        Change to directory DIR", "      --force-local          Archive file is local, even if its name contains", "                             colons", "  -H, --format=FORMAT        Use given archive FORMAT", "      --quiet                Do not print the number of blocks copied", "  -R, --owner=[USER][:.][GROUP]   Set the ownership of all files created to the", "                             specified USER and/or GROUP", "  -v, --verbose              Verbosely list the files processed", "  -V, --dot                  Print a \".\" for each file processed", "  -W, --warning=FLAG         Control warning display. Currently FLAG is one of", "                             'none', 'truncate', 'all'. Multiple options", "                             accumulate.", "", " Operation modifiers valid in copy-in and copy-out modes", "", "  -F, --file=[[USER@]HOST:]FILE-NAME", "                             Use this FILE-NAME instead of standard input or", "                             output. Optional USER and HOST specify the user", "                             and host names in case of a remote archive", "  -M, --message=STRING       Print STRING when the end of a volume of the", "                             backup media is reached", "      --rsh-command=COMMAND  Use COMMAND instead of rsh", "", " Operation modifiers valid only in copy-in mode:", "", "  -b, --swap                 Swap both halfwords of words and bytes of", "                             halfwords in the data. Equivalent to -sS", "  -f, --nonmatching          Only copy files that do not match any of the given", "                             patterns", "  -I [[USER@]HOST:]FILE-NAME Archive filename to use instead of standard input.", "                             Optional USER and HOST specify the user and host", "                             names in case of a remote archive", "  -n, --numeric-uid-gid      In the verbose table of contents listing, show", "                             numeric UID and GID", "  -r, --rename               Interactively rename files", "  -s, --swap-bytes           Swap the bytes of each halfword in the files", "  -S, --swap-halfwords       Swap the halfwords of each word (4 bytes) in the", "                             files", "      --to-stdout            Extract files to standard output", "", "  -E, --pattern-file=FILE    Read additional patterns specifying filenames to", "                             extract or list from FILE", "      --only-verify-crc      When reading a CRC format archive, only verify the", "                             CRC's of each file in the archive, don't actually", "                             extract the files", "", " Operation modifiers valid only in copy-out mode:", "", "  -A, --append               Append to an existing archive.", "      --device-independent, --reproducible", "                             Create device-independent (reproducible) archives", "      --ignore-devno         Don't store device numbers", "      --ignore-dirnlink      ignore number of links of a directory; always", "                             assume 2", "  -O [[USER@]HOST:]FILE-NAME Archive filename to use instead of standard", "                             output. Optional USER and HOST specify the user", "                             and host names in case of a remote archive", "      --renumber-inodes      Renumber inodes", "", " Operation modifiers valid only in copy-pass mode:", "", "  -l, --link                 Link files instead of copying them, when", "                             possible", "", " Operation modifiers valid in copy-in and copy-out modes:", "", "      --absolute-filenames   Do not strip file system prefix components from", "                             the file names", "      --no-absolute-filenames   Create all files relative to the current", "                             directory", "", " Operation modifiers valid in copy-out and copy-pass modes:", "", "  -0, --null                 Filenames in the list are delimited by null", "                             characters instead of newlines", "  -a, --reset-access-time    Reset the access times of files after reading", "                             them", "  -L, --dereference          Dereference  symbolic  links  (copy  the files", "                             that they point to instead of copying the links).", "", " Operation modifiers valid in copy-in and copy-pass modes:", "", "  -d, --make-directories     Create leading directories where needed", "  -m, --preserve-modification-time", "                             Retain previous file modification times when", "                             creating files", "      --no-preserve-owner    Do not change the ownership of the files", "      --sparse               Write files with large blocks of zeros as sparse", "                             files", "  -u, --unconditional        Replace all files unconditionally", "", "  -?, --help                 give this help list", "      --usage                give a short usage message", "      --version              print program version", "", "Mandatory or optional arguments to long options are also mandatory or optional", "for any corresponding short options.", "", "Report bugs to <bug-cpio@gnu.org>."],CUSAGE=["Usage: cpio [-ioptBcvVbfnrsSAl0aLdmu?] [-C NUMBER] [-D DIR] [-H FORMAT]", "            [-R [USER][:.][GROUP]] [-W FLAG] [-F [[USER@]HOST:]FILE-NAME]", "            [-M STRING] [-I [[USER@]HOST:]FILE-NAME] [-E FILE]", "            [-O [[USER@]HOST:]FILE-NAME] [--extract] [--create]", "            [--pass-through] [--list] [--block-size=BLOCK-SIZE]", "            [--io-size=NUMBER] [--directory=DIR] [--force-local]", "            [--format=FORMAT] [--quiet] [--owner=[USER][:.][GROUP]] [--verbose]", "            [--dot] [--warning=FLAG] [--file=[[USER@]HOST:]FILE-NAME]", "            [--message=STRING] [--rsh-command=COMMAND] [--swap] [--nonmatching]", "            [--numeric-uid-gid] [--rename] [--swap-bytes] [--swap-halfwords]", "            [--to-stdout] [--pattern-file=FILE] [--only-verify-crc] [--append]", "            [--device-independent] [--reproducible] [--ignore-devno]", "            [--ignore-dirnlink] [--renumber-inodes] [--link]", "            [--absolute-filenames] [--no-absolute-filenames] [--null]", "            [--reset-access-time] [--dereference] [--make-directories]", "            [--preserve-modification-time] [--no-preserve-owner] [--sparse]", "            [--unconditional] [--help] [--usage] [--version]", "            [destination-directory]"];
var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function oct(n,w){var s=Math.floor(n).toString(8);return s.length>w?s.slice(-w):s.padStart(w,'0')}
function hex8(n){return ((n>>>0).toString(16).toUpperCase()).padStart(8,'0')}
function uidOf(name){var r=P.colonRows('/etc/passwd').filter(function(x){return x[0]===name})[0];return r?+r[2]:0}
function gidOf(name){var r=P.colonRows('/etc/group').filter(function(x){return x[0]===name})[0];return r?+r[2]:0}
function userOf(id){var r=P.colonRows('/etc/passwd').filter(function(x){return +x[2]===id})[0];return r?r[0]:String(id)}
function groupOf(id){var r=P.colonRows('/etc/group').filter(function(x){return +x[2]===id})[0];return r?r[0]:String(id)}
function lstat(name,deref){ /* the file as lstat(2) gives it, and its bytes: null when it is not there */
  var abs=P.norm(name),n=P.find(abs,true,false,true);if(!n)return null;
  var link=D.linkOf(abs,n);
  if(link&&deref){var t=P.find(abs);if(!t)return null;n=t;link=null}
  var perm=link?0o777:parseInt(P.octMode(n),8),type=link?0o120000:n.type==='d'?0o040000:n.dev?(n.dev.c==='b'||/^b/.test(P.modeOf(n))?0o060000:0o020000):/^p/.test(P.modeOf(n))?0o010000:0o100000;
  var data=link?TE.encode(link):type===0o100000?null:new Uint8Array(0),dev=/^\/(dev)(\/|$)/.test(abs)?[0,6]:/^\/(proc)(\/|$)/.test(abs)?[0,22]:/^\/(tmp|run)(\/|$)/.test(abs)?[0,30]:[254,1];
  var own=n.type==='s'||!link,owner=own?n.owner||'root':'root',grp=own?D.group(n):'root'; /* a link of the system's (the merged /usr) is root's */
  return {n:n,abs:abs,link:link,mode:type|perm,uid:uidOf(owner),gid:gidOf(grp),nlink:n.type==='d'?2+Object.keys(n.kids||{}).filter(function(k){return n.kids[k].type==='d'}).length:1,
    mtime:Math.floor(+n.date/1000),ino:P.ino(abs),dev:dev,rdev:n.dev?[+n.dev[0]||0,+n.dev[1]||0]:[0,0],data:data,readable:link||n.type==='d'||n.dev||P.may(n,'r')&&!n.prot};
}
function modeStr(m){
  var t=m&0o170000,s=t===0o040000?'d':t===0o120000?'l':t===0o020000?'c':t===0o060000?'b':t===0o010000?'p':t===0o140000?'s':'-',R='rwxrwxrwx';
  for(var i=0;i<9;i++)s+=m&(256>>i)?R.charAt(i):'-';
  var a=s.split('');
  if(m&0o4000)a[3]=a[3]==='x'?'s':'S';if(m&0o2000)a[6]=a[6]==='x'?'s':'S';if(m&0o1000)a[9]=a[9]==='x'?'t':'T';
  return a.join('');
}
function longLine(h,numeric){ /* copyin.c's long_format */
  var d=new Date(h.mtime*1000),now=P.now()/1000,age=now-h.mtime;
  var tb=MONTHS[d.getMonth()]+' '+String(d.getDate()).padStart(2)+' '+(age>6*30*24*3600||age<0?' '+d.getFullYear():String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'));
  var t=h.mode&0o170000,sz=t===0o020000||t===0o060000?String(h.rdev[0]).padStart(3)+', '+String(h.rdev[1]).padStart(3):String(h.size).padStart(8);
  var u=numeric?String(h.uid).padEnd(8):userOf(h.uid).slice(0,8).padEnd(8),g=numeric?String(h.gid).padEnd(8):groupOf(h.gid).slice(0,8).padEnd(8);
  return modeStr(h.mode)+' '+String(h.nlink).padStart(3)+' '+u+' '+g+' '+sz+' '+tb+' '+h.name+(t===0o120000?' -> '+TD.decode(h.data):'');
}
/* the header of each format, and its padding */
function hdrBytes(fmt,h){
  var nm=TE.encode(h.name),ns=nm.length+1,sz=h.data.length,out=[];
  if(fmt==='newc'||fmt==='crc'){
    var ck=0;if(fmt==='crc')for(var i=0;i<sz;i++)ck=(ck+h.data[i])>>>0;
    var s=(fmt==='crc'?'070702':'070701')+[h.ino,h.mode,h.uid,h.gid,h.nlink,h.mtime,sz,h.dev[0],h.dev[1],h.rdev[0],h.rdev[1],ns,ck].map(hex8).join('');
    var head=TE.encode(s),tot=head.length+ns,pad=(4-tot%4)%4;
    out.push(head,nm,new Uint8Array(1+pad),h.data,new Uint8Array((4-sz%4)%4));
  }else if(fmt==='odc'){
    out.push(TE.encode('070707'+oct(h.dev[0]*256+h.dev[1],6)+oct(h.ino,6)+oct(h.mode,6)+oct(h.uid,6)+oct(h.gid,6)+oct(h.nlink,6)+oct(h.rdev[0]*256+h.rdev[1],6)+oct(h.mtime,11)+oct(ns,6)+oct(sz,11)),nm,new Uint8Array(1),h.data);
  }else{ /* bin: shorts in this machine's order (little-endian), the time and size high half first */
    var b=new Uint8Array(26),v=new DataView(b.buffer),w=function(o,x){v.setUint16(o,x&0xffff,true)};
    w(0,0o070707);w(2,h.dev[0]*256+h.dev[1]);w(4,h.ino);w(6,h.mode);w(8,h.uid);w(10,h.gid);w(12,h.nlink);w(14,h.rdev[0]*256+h.rdev[1]);
    w(16,Math.floor(h.mtime/65536));w(18,h.mtime);w(20,ns);w(22,Math.floor(sz/65536));w(24,sz);
    out.push(b,nm,new Uint8Array(1+(ns&1)),h.data,new Uint8Array(sz&1));
  }
  return D.concat(out);
}
function tarHdr(fmt,h){ /* ustar (tar: the same, with the old magic) */
  var b=new Uint8Array(512),put=function(o,s,n){var u=TE.encode(s);b.set(u.subarray(0,n),o)},t=h.mode&0o170000;
  var name=h.name+(t===0o040000&&!/\/$/.test(h.name)?'/':''),pre='';
  if(TE.encode(name).length>100){var k=name.lastIndexOf('/',155);if(k>0){pre=name.slice(0,k);name=name.slice(k+1)}}
  put(0,name,100);put(100,oct(h.mode&0o7777,7),8);put(108,oct(h.uid,7),8);put(116,oct(h.gid,7),8);
  var sz=t===0o100000?h.data.length:0;put(124,oct(sz,11),12);put(136,oct(h.mtime,11),12);
  b[156]=(t===0o040000?'5':t===0o120000?'2':t===0o020000?'3':t===0o060000?'4':t===0o010000?'6':'0').charCodeAt(0);
  if(t===0o120000)put(157,TD.decode(h.data),100);
  if(fmt==='ustar'){put(257,'ustar',6);put(263,'00',2)}else put(257,'ustar  ',8);
  put(265,userOf(h.uid),32);put(297,groupOf(h.gid),32);
  if(t===0o020000||t===0o060000){put(329,oct(h.rdev[0],7),8);put(337,oct(h.rdev[1],7),8)}else if(fmt==='ustar'){put(329,oct(0,7),8);put(337,oct(0,7),8)}
  put(345,pre,155);
  for(var i=148;i<156;i++)b[i]=32;var s=0;for(i=0;i<512;i++)s+=b[i];put(148,oct(s,6),7);b[154]=0;b[155]=32;
  var data=t===0o100000?h.data:new Uint8Array(0);
  return D.concat([b,data,new Uint8Array((512-data.length%512)%512)]);
}
function trailer(fmt){
  if(fmt==='tar'||fmt==='ustar')return new Uint8Array(1024);
  return hdrBytes(fmt,{name:'TRAILER!!!',ino:0,mode:0,uid:0,gid:0,nlink:1,mtime:0,dev:[0,0],rdev:[0,0],data:new Uint8Array(0)});
}
/* reading an archive: each member {name, mode, uid, gid, nlink, mtime, size, data, ...}, the bytes used, or an error */
function parseArchive(u){
  var at=0,L=[],fmt=null,ascii=function(o,n){return TD.decode(u.subarray(o,o+n))},rd=function(o,n,base){var s=ascii(o,n);if(!new RegExp(base===16?'^[0-9A-Fa-f]+$':'^[0-7]+\\s*\\u0000?$').test(s))throw {malformed:s};return parseInt(s,base)};
  function magic(o){
    if(u.length-o>=6){var m=ascii(o,6);if(m==='070701')return 'newc';if(m==='070702')return 'crc';if(m==='070707')return 'odc'}
    if(u.length-o>=2&&u[o]===0xc7&&u[o+1]===0x71)return 'bin';
    if(u.length-o>=512&&(ascii(o+257,5)==='ustar'))return 'tar';
    return null;
  }
  try{
    while(true){
      if(fmt==='tar'&&u.length-at>=512){var zb=true;for(var zi=at;zi<at+512;zi++)if(u[zi]){zb=false;break}if(zb)return {L:L,used:at+512,fmt:fmt}}
      var f=magic(at);
      if(!f){if(at>=u.length||u.length-at<6)return {L:L,used:at,premature:true,fmt:fmt};return {L:L,used:at,premature:true,fmt:fmt}}
      fmt=fmt||f;
      var h;
      if(f==='newc'||f==='crc'){
        if(u.length-at<110)return {L:L,used:at,premature:true,fmt:fmt};
        var v=[];for(var i=0;i<13;i++)v.push(rd(at+6+8*i,8,16));
        h={ino:v[0],mode:v[1],uid:v[2],gid:v[3],nlink:v[4],mtime:v[5],size:v[6],dev:[v[7],v[8]],rdev:[v[9],v[10]],check:v[12]};
        var ns=v[11],p=at+110;h.name=ascii(p,ns-1);p+=ns;p+=(4-(p%4))%4;
        h.data=u.subarray(p,p+h.size);if(p+h.size>u.length)return {L:L,used:u.length,premature:true,fmt:fmt};p+=h.size;p+=(4-(p%4))%4;at=p;
      }else if(f==='odc'){
        if(u.length-at<76)return {L:L,used:at,premature:true,fmt:fmt};
        var dv=rd(at+6,6,8);h={dev:[dv>>8,dv&255],ino:rd(at+12,6,8),mode:rd(at+18,6,8),uid:rd(at+24,6,8),gid:rd(at+30,6,8),nlink:rd(at+36,6,8)};
        var rv=rd(at+42,6,8);h.rdev=[rv>>8,rv&255];h.mtime=rd(at+48,11,8);var ns2=rd(at+59,6,8);h.size=rd(at+65,11,8);
        h.name=ascii(at+76,ns2-1);var q=at+76+ns2;h.data=u.subarray(q,q+h.size);if(q+h.size>u.length)return {L:L,used:u.length,premature:true,fmt:fmt};at=q+h.size;
      }else if(f==='bin'){
        if(u.length-at<26)return {L:L,used:at,premature:true,fmt:fmt};
        var dvw=new DataView(u.buffer,u.byteOffset+at,26),g=function(o){return dvw.getUint16(o,true)};
        h={dev:[g(2)>>8,g(2)&255],ino:g(4),mode:g(6),uid:g(8),gid:g(10),nlink:g(12),rdev:[g(14)>>8,g(14)&255],mtime:g(16)*65536+g(18),size:g(22)*65536+g(24)};
        var ns3=g(20),r=at+26;h.name=ascii(r,ns3-1);r+=ns3+(ns3&1);h.data=u.subarray(r,r+h.size);if(r+h.size>u.length)return {L:L,used:u.length,premature:true,fmt:fmt};r+=h.size+(h.size&1);at=r;
      }else{ /* tar */
        var b=u.subarray(at,at+512),z=true;for(var k=0;k<512;k++)if(b[k]){z=false;break}
        if(z){at+=512;return {L:L,used:at,fmt:fmt}}
        var str=function(o,n){var s=ascii(at+o,n);var e=s.indexOf('\u0000');return e>=0?s.slice(0,e):s},num=function(o,n){return parseInt(str(o,n).trim()||'0',8)};
        var tf=str(156,1),pre=str(345,155),nm=(pre?pre+'/':'')+str(0,100);
        h={mode:(num(100,8)&0o7777)|(tf==='5'?0o040000:tf==='2'?0o120000:tf==='3'?0o020000:tf==='4'?0o060000:tf==='6'?0o010000:0o100000),uid:num(108,8),gid:num(116,8),size:num(124,12),mtime:num(136,12),
          nlink:1,ino:0,dev:[0,0],rdev:[num(329,8),num(337,8)],name:nm};
        if(tf==='2'){h.data=TE.encode(str(157,100));h.size=h.data.length;at+=512}
        else{var sz=tf==='5'?0:h.size;h.data=u.subarray(at+512,at+512+sz);at+=512+Math.ceil(sz/512)*512}
        L.push(h);continue;
      }
      if(h.name==='TRAILER!!!')return {L:L,used:at,fmt:fmt};
      L.push(h);
    }
  }catch(e){if(e&&e.malformed!==undefined)return {L:L,used:at,malformed:e.malformed,fmt:fmt};throw e}
}
function globRe(p){return P.globRe?P.globRe(p):new RegExp('^'+p.replace(/[.+^${}()|\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$')}
F.cpio=function(a){
  var mode=null,fmt=null,o={},files={},pats=[],ops=[],io=512,end=false,me='cpio';
  function use(msg,rc){err('cpio: '+msg);err("Try 'cpio --help' or 'cpio --usage' for more information.");st(rc===undefined?2:rc);return false}
  function setMode(m){if(mode&&mode!==m)return use('Mode already defined');mode=m;return true}
  var LONG={extract:'i',create:'o','pass-through':'p',list:'t','block-size=':'block','io-size=':'C','directory=':'D','force-local':'-','format=':'H',quiet:'quiet','owner=':'R',verbose:'v',dot:'V','warning=':'W',
    'file=':'F','message=':'M','rsh-command=':'-',swap:'b',nonmatching:'f','numeric-uid-gid':'n',rename:'r','swap-bytes':'s','swap-halfwords':'S','to-stdout':'stdout','pattern-file=':'E',
    'only-verify-crc':'crc',append:'A','device-independent':'-',reproducible:'-','ignore-devno':'-','ignore-dirnlink':'-','renumber-inodes':'-',link:'l','absolute-filenames':'-',
    'no-absolute-filenames':'noabs',null:'0','reset-access-time':'a',dereference:'L','make-directories':'d','preserve-modification-time':'m','no-preserve-owner':'-',sparse:'-',
    unconditional:'u',help:'help',usage:'usage',version:'version'};
  var ARGS='CDHRWFMIEO';
  function opt(c,v){
    switch(c){
      case 'i':case 'o':case 'p':return setMode(c);
      case 't':o.t=true;if(!mode)mode='i';return true;
      case 'help':say(CHELP);st(0);return false;
      case 'usage':say(CUSAGE);st(0);return false;
      case 'version':say(['cpio (GNU cpio) 2.15','Copyright (C) 2024 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.',
        'This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.','','Written by Phil Nelson, David MacKenzie, John Oleynick,','and Sergey Poznyakoff.']);st(0);return false;
      case 'H':{var f=v.toLowerCase();if(!/^(crc|newc|odc|bin|ustar|tar|hpodc|hpbin)$/.test(f))return use('invalid archive format `'+v+"'; valid formats are:\ncrc newc odc bin ustar tar (all-caps also recognized)");fmt=f.replace(/^hp/,'');return true}
      case 'c':fmt='odc';return true;
      case 'B':io=5120;return true;
      case 'C':if(!/^\d+$/.test(v)||+v<1)return use('invalid block size');io=+v;return true;
      case 'block':if(!/^\d+$/.test(v)||+v<1)return use('invalid block size');io=512*v;return true;
      case 'F':files.F=v;return true;case 'I':files.I=v;return true;case 'O':files.O=v;return true;case 'E':files.E=v;return true;case 'D':files.D=v;return true;
      default:o[c]=v===undefined?true:v;return true;
    }
  }
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--([^=]+)(=([\s\S]*))?$/.exec(x))){
      var ks=Object.keys(LONG).filter(function(k){return k.replace(/=$/,'').indexOf(m[1])===0}),ex=ks.filter(function(k){return k.replace(/=$/,'')===m[1]});
      if(ex.length)ks=ex;
      if(ks.length!==1){use(ks.length?"option '"+x+"' is ambiguous; possibilities:"+ks.map(function(k){return " '--"+k.replace(/=$/,'')+"'"}).join(''):"unrecognized option '"+x+"'",64);return}
      var k=ks[0],val;
      if(/=$/.test(k)){val=m[3]!==undefined?m[3]:a[++i];if(val===undefined){use("option '--"+k.slice(0,-1)+"' requires an argument",64);return}}
      else if(m[2]){use("option '--"+k+"' doesn't allow an argument",64);return}
      if(!opt(LONG[k],val))return;continue;
    }
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if('ioptBcvVbfnrsSAl0aLdmu?'.indexOf(c)<0&&ARGS.indexOf(c)<0){use("invalid option -- '"+c+"'",64);return}
      if(c==='?'){if(!opt('help'))return;continue}
      if(ARGS.indexOf(c)>=0){var w=j+1<x.length?x.slice(j+1):a[++i];if(w===undefined){use("option requires an argument -- '"+c+"'",64);return}if(!opt(c,w))return;break}
      if(!opt(c))return;
    }
  }
  if(!mode){use('You must specify one of -oipt options.');return}
  if(o.t&&mode!=='i'){use('Mode already defined');return}
  var quiet=!!o.quiet,verbose=!!o.v;
  function blocks(n){if(!quiet)err(Math.ceil(n/io)+(Math.ceil(n/io)===1?' block':' blocks'));st(0)} /* on the standard error, and all is well */
  function mkdir(abs){P.put(abs,'d',{owner:P.st.user,date:P.now(),mode:P.newMode('d')})}
  function mkdirs(abs){var todo=[];while(!P.find(abs,true)){todo.unshift(abs);abs=P.dirOf(abs)}todo.forEach(mkdir)}
  function names(fn){var L=P.stdin();var take=function(L){var s=P.joined(L);fn((o['0']?s.split('\u0000'):s.split('\n')).filter(function(x){return x!==''}))};if(L){take(L);return}P.input([],function(L){take(L||[])})}
  if(mode==='o'){
    if(ops.length){use('Too many arguments');return}
    var f0=fmt||'bin',sink=files.O||files.F;
    names(function(N){
      var parts=[],rc=0,dots='';
      N.forEach(function(nm){
        var h=lstat(nm,o.L);
        if(!h){err('cpio: '+nm+': Cannot stat: No such file or directory');rc=2;return}
        if(!h.readable){err('cpio: '+nm+': Cannot open: Permission denied');rc=2;return}
        if(h.data===null)h.data=nodeBytes(h.n);
        h.name=nm;h.size=h.data.length;
        if(f0==='bin'||f0==='odc'){h.ino&=0xffff}
        parts.push(f0==='tar'||f0==='ustar'?tarHdr(f0,h):hdrBytes(f0,h));
        if(verbose)err(nm);if(o.V)dots+='.';
      });
      if(dots||o.V)err(dots);
      parts.push(trailer(f0));
      var u=D.concat(parts),n=Math.ceil(u.length/io)*io,out=new Uint8Array(n);out.set(u);
      if(sink){var abs=P.norm(sink);if(!P.canWrite(abs)&&!(P.find(abs)&&P.mayWrite&&P.mayWrite(P.find(abs)))){err('cpio: Cannot open '+sink+': '+(P.find(P.dirOf(abs))?'Permission denied':'No such file or directory'));st(2);return}putBytes(abs,out)}
      else emit(out);
      blocks(n);
      if(rc)st(rc);
    });
    return;
  }
  var pats0=ops.slice();
  function inArchive(fn){
    var src=files.I||files.F;
    if(src){var n=P.find(src);if(!n||n.type==='d'||!P.may(n,'r')){err('cpio: Cannot open '+src+': '+(!n?'No such file or directory':n.type==='d'?'Is a directory':'Permission denied'));st(2);return}fn(nodeBytes(n));return}
    var L=P.stdin();if(L){fn(D.bytesOf(L));return}P.input([],function(L){fn(D.bytesOf(L||[]))});
  }
  if(mode==='p'){
    if(ops.length<1){use('Not enough arguments');return}if(ops.length>1){use('Too many arguments');return}
    var dest=ops[0].replace(/\/+$/,'');
    names(function(N){
      var total=0,rc=0,dots='';
      N.forEach(function(nm){
        var h=lstat(nm,o.L);
        if(!h){err('cpio: '+nm+': Cannot stat: No such file or directory');rc=2;return}
        var to=dest+'/'+nm.replace(/^\/+/,''),abs=P.norm(to),par=P.dirOf(abs);
        if(!P.find(par)){if(o.d)mkdirs(par);else{err('cpio: '+to+': Cannot open: No such file or directory');rc=2;return}}
        if((h.mode&0o170000)===0o040000){if(!P.find(abs))mkdir(abs)}
        else{
          var ex=P.find(abs,true);
          if(ex&&!o.u&&Math.floor(+ex.date/1000)>=h.mtime){err('cpio: '+to+' not created: newer or same age version exists');return}
          if(h.data===null){if(!h.readable){err('cpio: '+nm+': Cannot open: Permission denied');rc=2;return}h.data=nodeBytes(h.n)}
          if(h.link)P.symlink(abs,h.link);
          else{putBytes(abs,h.data);total+=h.data.length;var nn=P.find(abs,true);if(nn){nn.mode=modeStr(h.mode);if(o.m)nn.date=new Date(h.mtime*1000)}}
        }
        if(verbose)err(to);if(o.V)dots+='.';
      });
      P.queue(function(){if(dots)err(dots);else if(o.V)err('');blocks(total);if(rc)st(rc)});
    });
    return;
  }
  /* copy-in and list */
  if(files.E){var pf=P.find(files.E);if(!pf){err('cpio: '+files.E+': Cannot open: No such file or directory');st(2);return}pats0=pats0.concat(P.text(pf).filter(function(l){return l!==''}))}
  var RX=pats0.map(globRe);
  inArchive(function(u){
    if(!u.length){P.typeLine('Found end of tape.  To continue, type device/file name when ready.');P.input([],function(){});return} /* it asks on /dev/tty for the next volume */
    var A=parseArchive(u),rc=0,dots='',out=[];
    if(A.malformed!==undefined)err('cpio: Malformed number '+A.malformed);
    A.L.forEach(function(h){
      var hit=!RX.length||RX.some(function(r){return r.test(h.name)});if(o.f)hit=!hit;if(!hit)return;
      if(o.t){out.push(verbose?longLine(h,o.n):h.name);return}
      if(o.crc){
        if(A.fmt==='crc'){var s=0;for(var q=0;q<h.data.length;q++)s=(s+h.data[q])>>>0;if(s!==h.check){err('cpio: '+h.name+': checksum error (0x'+s.toString(16)+', should be 0x'+(h.check>>>0).toString(16)+')');rc=2}}
        return;
      }
      if(o.stdout){if((h.mode&0o170000)===0o100000){say(out);out=[];emit(h.data)}if(verbose)err(h.name);return}
      var nm=o.noabs?h.name.replace(/^\/+/,''):h.name;if(nm==='')return;
      var abs=P.norm(nm),par=P.dirOf(abs),t=h.mode&0o170000,ex=P.find(abs,true);
      if(t===0o040000){
        if(!ex){if(!P.find(par)){if(o.d)mkdirs(par);else{err('cpio: cannot make directory `'+nm+"': No such file or directory");rc=2;return}}mkdir(abs)}
      }else{
        if(ex&&!o.u&&Math.floor(+ex.date/1000)>=h.mtime){err('cpio: '+nm+' not created: newer or same age version exists');if(verbose)err(nm);return}
        if(!P.find(par)){if(o.d)mkdirs(par);else{err('cpio: '+nm+': Cannot open: No such file or directory');rc=2;return}}
        if(!P.canWrite(abs)&&!(ex&&P.may(ex,'w'))){err('cpio: '+nm+': Cannot open: Permission denied');rc=2;return}
        if(t===0o120000){P.symlink(abs,TD.decode(h.data))}
        else if(t===0o100000){putBytes(abs,h.data);var nn=P.find(abs,true);if(nn){nn.mode=modeStr(h.mode);if(o.m)nn.date=new Date(h.mtime*1000)}}
        else{err('cpio: '+nm+': Cannot mknod: Operation not permitted');rc=2;return} /* devices and pipes: only root makes those */
      }
      if(verbose)err(nm);if(o.V)dots+='.';
    });
    say(out);
    P.queue(function(){
      if(dots)err(dots);
      if(A.premature){err('cpio: premature end of archive');st(2);return}
      blocks(A.used);
      if(rc)st(rc);
    });
  });
};

/* each program, as the server runs it: one in sbin is not found by its name alone where sbin is not in PATH */
Object.keys(F).forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||'';
  if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!D.inPath(n)){err(P.profile.notFound.replace('%s',w0));st(127);return}
  F[n](a,raw,w);
}})});
})(window.Phosphor);
