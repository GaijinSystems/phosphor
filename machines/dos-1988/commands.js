/* PHOSPHOR-9 terminal: machine "dos-1988", the commands of MS-DOS 3.30.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';

var cmd=P.fcb.cmd,split=P.fcb.split,short=P.fcb.name,matcher=P.fcb.matcher;
/* drive C: a 20 Mb fixed disk, its space handed out in clusters of 2048 bytes (four sectors, FAT16 under 3.30) */
var TOTAL=21309440,CLUSTER=2048;
function clusters(b){return Math.ceil(b/CLUSTER)*CLUSTER}
/* drive A:, a 1.2 Mb diskette drive, and in it, after a start from it, the MS-DOS 3.30 diskette: kept in the tree as
   the hidden /.a (fs.js), which no DOS name can reach; a sector to a cluster */
var AROOT='/.a',ATOTAL=1213952,ACLUSTER=512;
function under(p,d){return p===d||p.indexOf(d+'/')===0}
function onA(){return under(P.st.cwd,AROOT)}
var inA=false,aCwd=AROOT,cCwd='/'; /* the diskette in A:, and each drive's own current directory */
function dp(x){ /* a name as typed, its drive and all, as a path in the tree */
  if(x==null)return x;
  var m=/^([a-zA-Z]):(.*)$/.exec(x),d=m?m[1].toUpperCase():onA()?'A':'C',r=m?m[2]:x,abs=/^[\\\/]/.test(r);
  if(d==='A'){if(abs)return AROOT+r.replace(/\\/g,'/');var a=onA()?P.st.cwd:aCwd;return r?a+'/'+r:a}
  if(d==='C'&&m){if(abs)return r;var c=onA()?cCwd:P.st.cwd;return r?(c==='/'?'':c)+'/'+r:c}
  return x;
}

/* ---------- the fixed disk: its partition table, and what is on C: ----------
   FDISK writes the master boot record (MS-DOS 4.0's DISKOUT.C, write_master_boot_to_disk), and when it looks for room
   for a partition it writes F6 bytes over the first tracks of the free space, "so that unformatted FAT looks full"
   (its INT13.C, verify_tracks): the boot record, both FATs and the root directory of whatever was there. So once the
   primary DOS partition is deleted, C:'s files are gone for good, and a primary partition made after it has no file
   system until FORMAT (blank): a root whose every entry is taken, hidden and system (F6), and a FAT with no cluster
   free. nosys: formatted without the system; chk: what CHKDSK /F has put right on such a C: (nonDos). Kept in this
   browser, as the disk keeps it; boot: 'a' when FDISK has just restarted the machine with the DOS diskette in A: */
var DKEY='dos-1988/disk',DISK=null;
/* destroy: no (site/config.js) keeps the disk as it came: whatever writes on the fixed disk from below DOS (FORMAT's
   tracks, FDISK's master boot record, DEBUG's absolute sectors) gets the answer a write-protected disk gives, BIOS
   status 03h, and DOS's extended error 19, "Write protect error"; files written through DOS are not touched by it */
function locked(){return !P.profile.destroy}
function factory(){return {parts:[{type:'PRI',start:0,end:613,active:true}],logical:[],blank:false,nosys:false}} /* 614 cylinders: the AT's type 2 drive, its last cylinder the BIOS's own */
function goodDisk(s){
  function cyl(v){return Number.isInteger(v)&&v>=0&&v<614}
  function ext(x){return x&&typeof x==='object'&&cyl(x.start)&&cyl(x.end)&&x.start<=x.end}
  if(s&&typeof s==='object')[].concat(s.parts||[],s.logical||[]).forEach(function(x){if(x&&x.end===614)x.end=613}); /* kept when the disk was taken to have 615 */
  return !!s&&typeof s==='object'&&Array.isArray(s.parts)&&s.parts.length<=4&&s.parts.every(function(p){return ext(p)&&/^(PRI|EXT)$/.test(p.type)&&typeof p.active==='boolean'})&&
    Array.isArray(s.logical)&&s.logical.length<=23&&s.logical.every(ext)&&typeof s.blank==='boolean'&&typeof s.nosys==='boolean'&&[undefined,1,2].indexOf(s.chk)>=0;
}
function keepDisk(){P.save(DKEY,DISK)}
function pri(){return DISK.parts.filter(function(p){return p.type==='PRI'})[0]||null}
function cState(){var p=pri();return !p?'none':DISK.blank?'blank':'ok'} /* C: is not there, has no file system, or is in use */
function full(abs){return cState()==='blank'&&!under(P.norm(dp(abs)),AROOT)} /* a name on a C: FDISK has made and FORMAT has not been over: no entry is free for it */
function crit(what,drive,then){ /* a critical error, as DOS's INT 24 handler in COMMAND asks it */
  var again=function(){
    P.typeLine('');
    P.typeLine(what+' reading drive '+drive);
    var c;
    P.queue(function(){return P.readKey('Abort, Retry, Fail?',true).then(function(k){c=k.toLowerCase()})});
    P.queue(function(){
      if(c==='f'){P.typeLine('');P.typeLine('Current drive is no longer valid')}
      else if(c==='a'){if(then)then()}
      else again();
    });
  };
  again();
}
function noC(){ /* C: named when the table has no primary DOS partition: true once said */
  if(cState()!=='none')return false;
  P.typeLine('Invalid drive specification');
  return true;
}
/* the volume label: a directory entry of its own in the root, kept here as the hidden /.label (fs.js), with the date it
   was made; the diskette's in its own root. No DOS name starts with a dot, so nothing else finds it. d: 'A' or 'C' */
var LABEL='/.label';
var BADLABEL=/[*?\/\\|.,;:+=<>\[\]"\u0000-\u001f]/; /* what a file name may not have, nor a label */
function labelAt(d){return (d==='A'?AROOT:'')+LABEL}
function label(d){var n=P.find(labelAt(d),true);return n&&n.body?String(P.text(n)[0]||''):null}
function volLine(d){var l=label(d);return ' Volume in drive '+(d||'C')+' '+(l?'is '+l:'has no label')}
function setLabel(l,d){
  var n=P.find(labelAt(d),true);if(n)delete n.parent.kids[n.name];
  if(l)P.put(labelAt(d),'f',{body:[l],hidden:true,date:P.now(),owner:P.st.user});
}
function usage(d){ /* what CHKDSK counts: the hidden files (the volume label one of them), the directories under the root and the rest. d: 'A' for the diskette */
  var A=d==='A',cl=A?ACLUSTER:CLUSTER,clusters=function(b){return Math.ceil(b/cl)*cl},u={hid:[label(d)?1:0,0],dirs:[0,0],files:[0,0],total:A?ATOTAL:TOTAL};
  (function walk(d){
    Object.keys(d.kids).forEach(function(k){
      var n=d.kids[k];
      if(k.charAt(0)==='.'||n.dev)return;
      if(n.type==='d'){u.dirs[0]++;u.dirs[1]+=clusters(32*(Object.keys(n.kids).length+2));walk(n);return}
      var c=n.hidden?u.hid:u.files;c[0]++;c[1]+=clusters(P.fsize(n));
    });
  })(A?P.find(AROOT,true)||{kids:{}}:P.root);
  u.free=!A&&cState()==='blank'?0:Math.max(0,u.total-u.hid[1]-u.dirs[1]-u.files[1]); /* FDISK's F6 bytes: a FAT with no cluster free */
  return u;
}
function dosPath(abs){var a=under(abs,AROOT);return (a?'A:':'C:')+(a?abs.slice(AROOT.length)||'\\':abs).replace(/\//g,'\\').toUpperCase()}
function args(words){return words.slice(1)}
function switches(a){return a.filter(function(x){return x.charAt(0)==='/'}).join('').toLowerCase()}
function names(a){return a.filter(function(x){return x.charAt(0)!=='/'})}
function shown(k,n){return !n.hidden&&k.charAt(0)!=='.'}
function rest(raw){return raw.replace(/^\s*\S+\s?/,'')} /* the line after the command word */
function stampD(d){return String(d.getMonth()+1).padStart(2)+'-'+P.p2(d.getDate())+'-'+P.p2(d.getFullYear()%100)}
function stampT(d){var h=d.getHours();return String(h%12||12).padStart(2)+':'+P.p2(d.getMinutes())+(h<12?'a':'p')}
var DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var echoOn=true,promptStr='$P$G',VERSION='MS-DOS Version 3.30'; /* COMMAND.COM's "MS-DOS Version %1.%2" */
function today(){var n=P.now();return DAYS[n.getDay()]+' '+P.p2(n.getMonth()+1)+'-'+P.p2(n.getDate())+'-'+n.getFullYear()}
function clock(){ /* the time with its hundredths, as TIME and PROMPT $T show it */
  var n=P.now();
  return String(n.getHours()).padStart(2)+':'+P.p2(n.getMinutes())+':'+P.p2(n.getSeconds())+'.'+P.p2(Math.floor(new Date().getMilliseconds()/10));
}

function currentPrompt(){
  return promptStr.replace(/\$(.)/g,function(m,c){
    c=c.toLowerCase();
    if(c==='t')return clock();
    if(c==='d')return today();
    return {p:dosPath(P.st.cwd),g:'>',l:'<',b:'|',q:'=',n:onA()?'A':'C',$:'$',v:VERSION,_:' ',e:'',h:''}[c]||'';
  });
}
P.setup(function(){
  delete P.env.TERM;
  P.env.PATH='C:\\DOS;C:\\COMM';P.env.COMSPEC='C:\\COMMAND.COM';
  P.setPrompt(currentPrompt);
  var s=locked()?null:P.saved(DKEY);DISK=goodDisk(s)?s:factory(); /* locked: nothing kept from a time it was not */
  if(!goodDisk(s))return; /* the disk as it came: the boot the site describes (machine.js), its AUTOEXEC.BAT done */
  var a=DISK.boot==='a';
  if(a){delete DISK.boot;keepDisk()}
  P.profile.raw.banner=[];P.profile.sec.banner=[]; /* typed below, once the visitor's files are back */
  P.queue(function(){start(a)});
});
/* The PC starting, once the partition table or C: has been changed: the memory count; then, with the DOS diskette
   in A: (FDISK's restart asks for it), the diskette; else the fixed disk, through its master boot record (MS-DOS 4.0's
   FDBOOT.ASM: no active partition is INT 18h; a partition whose first sector is no boot record is "Missing operating
   system", and it spins there) and DOS's boot record ("Non-System disk or disk error", then INT 19h on a key). INT 18h
   is the BIOS's: an IBM PC has ROM BASIC there, and this clone's Phoenix BIOS says no boot device and waits for F1
   (its wording here unverified). Each of those ends with the PC starting again, the owner having put the DOS
   diskette in A: by then; the terminal on the serial line has no F1, so any key it sends will do */
function start(fromA){
  P.pause(900);
  P.typeLine('640K OK','',null,{speed:.5});
  P.typeLine('');
  if(fromA){diskette();return}
  var p=pri(),why=!p||!p.active?['No boot device available -','strike F1 to retry boot']:DISK.blank?['Missing operating system','']:
    !P.find('/io.sys',true)||!P.find('/msdos.sys',true)?['','Non-System disk or disk error','Replace and strike any key when ready']:null;
  if(!why){
    if(!P.find('/command.com',true)){P.say(['Bad or missing Command Interpreter','']);P.queue(function(){return P.readKey('',true)});P.queue(function(){P.typeLine('');diskette()});return}
    dos('/autoexec.bat');return;
  }
  P.say(why.slice(0,-1));
  P.queue(function(){return P.readKey(why[why.length-1],true)});
  P.queue(function(){P.typeLine('');diskette()});
}
function diskette(){ /* the MS-DOS 3.30 diskette in A:, which has no AUTOEXEC.BAT */
  inA=true;aCwd=AROOT;P.st.cwd=AROOT;
  dos(AROOT+'/autoexec.bat');
}
/* COMMAND.COM's start: AUTOEXEC.BAT; or with none DATE, TIME and then its heading (so MS-DOS 3.30 does it, seen under
   qemu: the heading only where there is no AUTOEXEC.BAT), with no PATH and the prompt it starts with. All of it is on the
   PC's own screen and keyboard (CON) until a CTTY COM1 moves the console to the serial line this terminal is on. Where
   AUTOEXEC.BAT has none (the DOS diskette has no AUTOEXEC.BAT at all), nothing of it comes down the line: the owner
   answers DATE and TIME at the PC and types CTTY COM1 there, and COMMAND gives its new console a new line and its prompt */
function dos(auto){
  P.env.COMSPEC=onA()?'A:\\COMMAND.COM':'C:\\COMMAND.COM';
  var n=P.find(auto,true),bat=n&&n.type==='f'&&n.body?n:null;
  delete P.env.PATH;promptStr='$N$G';
  if(bat)runBatch(bat);
  if(bat&&P.text(bat).some(function(l){return /^\s*@?\s*ctty\s+com1:?\s*$/i.test(l)}))return;
  P.queue(function(){P.pause(4000);P.typeLine('')});
}

/* a drive that is not there: the most famous prompt in the world */
function notReady(drive,then){crit('Not ready error',drive,then)}
function floppy(s){ /* a drive named that is not there, or not ready: it is said, and the command goes no further */
  var m=/^([a-zA-Z]):/.exec(s||''),d=m&&m[1].toUpperCase();
  if(!m||d==='A'&&inA)return false;
  if(d==='A'||d==='B'){notReady(d);return true}
  if(d==='C')return noC();
  return false;
}
function resolve(x){ /* what a DIR-style name means: a folder, a file or a pattern in a folder */
  var abs=P.norm(dp(x)||'.'),n=/[*?]/.test(abs)?null:P.find(abs,true);
  if(n&&n.type==='d')return {dir:n,pat:'*.*',at:abs};
  var i=abs.lastIndexOf('/'),dirAt=P.dirOf(abs),d=P.find(dirAt,true);
  return {dir:d&&d.type==='d'?d:null,pat:abs.slice(i+1),at:dirAt};
}
function entries(R){ /* in directory order, as the search-first/search-next calls find them: there is no sorting before DOS 5 */
  var m=matcher(R.pat);
  return Object.keys(R.dir.kids).filter(function(k){return shown(k,R.dir.kids[k])&&m(k)});
}
function dots(pat){ /* does a pattern match a directory's . and .. entries? Only one whose name is all ? and * and whose extension may be blank: *.*, not ZORK1.* */
  var s=split(pat);
  return /^\?*\*?$/.test(s[0])&&s[0].length>0&&/^\?*\*?$/.test(s[1]);
}
function rekey(n,to){ /* a new name in the same directory slot, as REN leaves an entry where it was */
  var K=n.parent.kids,ks=Object.keys(K),V=ks.map(function(k){return K[k]});
  ks.forEach(function(k){delete K[k]});
  ks.forEach(function(k,i){K[V[i]===n?to:k]=V[i]});
  n.name=to;
}
function lookup(x){ /* a file by name, or by the eight and three a longer name is shown as */
  x=dp(x);var abs=P.norm(x),base=abs.slice(abs.lastIndexOf('/')+1);
  if(base.charAt(0)==='.')return null; /* the volume label's entry is no file */
  var n=P.find(x,true);if(n)return n;
  var d=P.find(P.dirOf(abs),true),c=P.fcb.cut(base);
  if(!d||d.type!=='d'||/[*?]/.test(c))return null;
  var k=Object.keys(d.kids).filter(function(k){return P.fcb.cut(k)===c})[0];
  return k?d.kids[k]:null;
}
function files(R){return entries(R).filter(function(k){return R.dir.kids[k].type!=='d'})}

/* ---------- what is in a file, byte by byte (TYPE, DEBUG) ----------
   A text file is its lines, each ended with CR LF. A program written by DEBUG keeps its own bytes (body: one string of
   them). The programs that came on the disk are made up here, the same each time for the same name and size: 8086 code
   of the usual kinds, with the program's messages in it, an EXE header for an .EXE and none for a .COM, which is only
   code. A copy keeps where it came from (store), so it holds the same bytes. ZORK1.DAT and the rest are the real story
   files (../shared/zork*-story.js) */
var MSG={
  'command.com':['Bad command or file name','Duplicate file name or File not found','Insufficient disk space','Invalid drive specification',
    'Specified COMMAND search directory bad','Insert disk with \\COMMAND.COM in drive C','and strike any key when ready','File not found',
    'Invalid directory','Are you sure (Y/N)?','File(s) copied','bytes free','Volume in drive','Directory of','Batch file missing','Terminate batch job (Y/N)?'],
  'io.sys':['Non-System disk or disk error','Replace and strike any key when ready','Error in CONFIG.SYS line','Bad or missing Command Interpreter'],
  'msdos.sys':['Not ready','Write protect','Seek','Sector not found','Data','Abort, Retry, Fail?','error reading drive','error writing drive','Memory allocation error','Cannot load COMMAND, system halted'],
  'chkdsk.com':['bytes total disk space','bytes in','hidden files','directories','user files','bytes available on disk','bytes total memory','bytes free','Errors found, F parameter not specified'],
  'format.com':['WARNING, ALL DATA ON NON-REMOVABLE DISK','Proceed with Format (Y/N)?','Format complete','System transferred','Volume label (11 characters, ENTER for none)? '],
  'debug.com':['Program terminated normally','Writing','bytes','File not found','EXE and HEX files cannot be written','Error in EXE or HEX file'],
  'fdisk.com':['Fixed Disk Setup Program','FDISK Options','Create DOS partition','Change Active Partition','Delete DOS partition','Display Partition Information'],
  'term.exe':['TERM 2.3','ATDT','NO CARRIER','CONNECT','Dialing directory:'],
  'zork1.com':['ZORK1.DAT','Insert story disk','File not found','Fatal error'],'zork2.com':['ZORK2.DAT','Insert story disk','File not found','Fatal error'],
  'zork3.com':['ZORK3.DAT','Insert story disk','File not found','Fatal error']
};
function seeded(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return function(n){h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)%n}}
var CODE=[[0xB4,'f',0xCD,0x21],[0xBA,'w'],[0xE8,'w'],[0x8B,0x1E,'w'],[0xA1,'w'],[0xA3,'w'],[0x50],[0x53],[0x51],[0x52],[0x56],[0x57],
  [0x5F],[0x5E],[0x5A],[0x59],[0x5B],[0x58],[0x3C,'b',0x74,'r'],[0x3C,'b',0x75,'r'],[0x72,'r'],[0x73,'r'],[0xEB,'r'],[0xC3],[0x33,0xC0],
  [0x0B,0xC0],[0x8B,0xD8],[0x8B,0xF2],[0x2E,0x8A,0x07],[0xFC,0xF3,0xA4],[0xAC],[0xAA],[0x89,0x46,'b'],[0x8B,0x46,'b'],[0x8B,0x5E,'b'],
  [0x80,0x3E,'w','b'],[0xC6,0x06,'w','b'],[0x26,0x8B,0x07],[0x83,0xC4,'b'],[0x43],[0x46],[0x4F],[0xE2,'r'],[0x1E],[0x06],[0x1F],[0x07],
  [0x0E],[0x8C,0xC8],[0x8E,0xD8],[0xB9,'w'],[0xBE,'w'],[0xBF,'w'],[0x03,0xC3],[0x2B,0xC8],[0xD1,0xE0],[0xD1,0xEB],[0x55,0x8B,0xEC],[0x5D,0xC3]];
var FNS=[0x09,0x3D,0x3F,0x40,0x3E,0x4C,0x30,0x0E,0x19,0x47,0x4E,0x4F,0x1A,0x2F,0x48,0x49,0x4A,0x25,0x35,0x44];
function made(name,size){ /* the bytes of a program that came on the disk */
  var r=seeded(name+'/'+size),b=new Uint8Array(size),p=0,ms=(MSG[name]||[]).concat(['Incorrect DOS version','Invalid parameter','Invalid drive specification']);
  function put(x){if(p<size)b[p++]=x&255}
  if(/\.exe$/.test(name)){ /* MZ, the last page's bytes, pages, relocations, header paragraphs, min and max memory, SS, SP, checksum, IP, CS, where the relocations are */
    var rel=4+r(28),hp=Math.max(2,Math.ceil((0x1E+4*rel)/16)),last=size%512,pages=Math.ceil(size/512),cs=Math.floor((size-hp*16)/32)&0xFFF0;
    [0x4D,0x5A,last,last>>8,pages,pages>>8,rel,0,hp,0,0x20+r(64),0,0xFF,0xFF,cs+0x20,0,0x80,0,0,0,r(256),0,cs&255,cs>>8,0x1E,0,0,0].forEach(put);
    for(var i=0;i<rel;i++){var o=r(size)&0xFFFE;put(o);put(o>>8);put(0);put(0)}
    p=hp*16;
  }else{var j=0x400+r(0x800);put(0xE9);put(j);put(j>>8)}
  while(p<size){
    if(r(60)===0){ /* a message, as DOS programs kept them: CR LF before, and $ or a zero after */
      var m=ms[r(ms.length)];if(r(2)){put(13);put(10)}
      for(var k=0;k<m.length;k++)put(m.charCodeAt(k));
      put(r(2)?0x24:0);continue;
    }
    if(r(23)===0){var z=4+r(24);while(z--)put(0);continue} /* a table, zero yet */
    CODE[r(CODE.length)].forEach(function(x){
      if(x==='f')put(FNS[r(FNS.length)]);else if(x==='w'){var v=r(0x10000);put(v);put(v>>8)}else if(x==='b')put(r(256));else if(x==='r')put(r(2)?r(0x40):0x100-r(0x40));else put(x);
    });
  }
  return b;
}
function from(n){return n.store&&/^dos-image\//.test(n.store)?n.store.slice(10).replace(/-/g,'.'):n.name} /* which of the programs a copy is */
function story(n){var m=/^(zork[123])\.dat$/.exec(from(n));return m?m[1]:null}
function bytesOf(n,then){ /* then(bytes) once they are to hand: a story file loads first */
  var z=n.bin&&!n.body&&story(n);
  if(z){
    var ok=false;
    P.queue(function(){return P.load(['../shared/'+z+'-story.js']).then(function(x){ok=x})});
    P.queue(function(){
      if(!ok||!P.zstory||!P.zstory[z]){P.typeLine('Program too big to fit in memory');return}
      var s=atob(P.zstory[z]),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
      then(b);
    });
    return;
  }
  then(bytesNow(n));
}
function bytesNow(n){
  var s;
  if(n.bin&&n.body){var B0=Array.isArray(n.body)?n.body[0]:'';s=typeof B0==='string'?B0:Array.isArray(B0)?String(B0[0]):''} /* as written, not as text: a tab or a NUL is a byte like any other */
  else if(n.bin)return made(from(n),P.fsize(n));
  else{var T=P.text(n);s=T.join('\r\n')+(T.length&&!T.open?'\r\n':'')}
  var b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;
  return b;
}
function keepBytes(at,b){ /* a file of these bytes, as DEBUG's W writes it */
  var s='';for(var i=0;i<b.length;i+=4096)s+=String.fromCharCode.apply(null,b.subarray(i,i+4096));
  if(!P.writeFile(at,[s],false))return false;
  var c=P.find(at,true);c.bin=true;c.size=b.length;c.date=P.now();delete c.store;
  return true;
}
/* the PC's characters (code page 437), as its display shows each byte; 0 is a blank */
var CP=' ☺☻♥♦♣♠•◘○◙♂♀♪♫☼►◄↕‼¶§▬↨↑↓→←∟↔▲▼'+
  ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~⌂'+
  'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒ'+
  'áíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐'+
  '└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀'+
  'αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';
function glass(b,end){ /* bytes written to the console as the screen shows them: CR to the left edge, LF down a row in the same
  column, backspace back one, a tab to the next eighth column (DOS expands it), the bell heard and not seen, 80 columns */
  var L=[[]],row=0,col=0;
  function at(c){while(L.length<=row)L.push([]);var r=L[row];while(r.length<col)r.push(' ');r[col]=c;if(++col>=80){col=0;row++}}
  for(var i=0;i<end;i++){
    var x=b[i];
    if(x===13)col=0;else if(x===10){row++;while(L.length<=row)L.push([])}else if(x===8){if(col)col--}else if(x===7){}
    else if(x===9){do at(' ');while(col%8)}else at(CP.charAt(x));
  }
  L=L.map(function(r){return r.join('').replace(/ +$/,'')});
  if(L.length>1&&!L[L.length-1])L.pop();
  return L;
}
P.dos={bytesOf:bytesOf,bytesNow:bytesNow,keepBytes:keepBytes,glass:glass,lookup:lookup,label:label,setLabel:setLabel,
  wipe:function(){wipe()},ruin:function(){if(cState()==='ok'){wipe();DISK.blank=true;DISK.nosys=true;delete DISK.chk;keepDisk()}},TOTAL:TOTAL,CLUSTER:CLUSTER,
  table:function(){return JSON.parse(JSON.stringify({parts:DISK.parts,logical:DISK.logical}))},
  newTable:function(T){ /* what FDISK wrote, and what it leaves of C:; the restart is from the diskette it asked for */
    DISK.parts=T.parts.map(function(p){return {type:p.type,start:p.start,end:p.end,active:!!p.active}});
    DISK.logical=T.logical.map(function(d){return {start:d.start,end:d.end}});
    if(T.lost){wipe();DISK.blank=true;DISK.nosys=true;delete DISK.chk} /* the primary partition deleted: its files with it */
    DISK.boot='a';keepDisk();
  },locked:locked,full:full,dp:function(x){return dp(x)},drive:function(){return onA()?0:2},cwd:function(){return P.st.cwd.slice(onA()?AROOT.length:0)}};
/* the engine's hooks for > and >> (and 2>): a name with a drive letter is that drive's (A: is the diskette's tree), and COMMAND's
   redirection makes its file with function 3Ch, which fails on a C: FORMAT has not been over or that FDISK has not made
   ("File creation error", COMMAND's message), and on an empty drive A: (the critical error) */
P.drive=function(x){return /^[ab]:/i.test(x)&&!inA?null:dp(x)};
P.mayCreate=function(abs,name){
  if(/^([a-z]:)?(nul|con|prn|aux|lpt[1-3]|com[1-4])(\.[^\\\/]*)?:?$/i.test(name||''))return null; /* a device: no file to make */
  var m=/^([a-zA-Z]):/.exec(name||''),d=m?m[1].toUpperCase():onA()?'A':'C';
  if(d==='A'||d==='B'){if(d==='A'&&inA)return null;notReady(d);return true}
  if(cState()!=='ok')return 'File creation error';
  return null;
};
function none(){P.typeLine('        0 File(s) copied')}
var PROGS={}; /* each program that came on the disks, by the name it came as: a copy or a renamed one is still that program */

cmd(['dir'],'list files',function(a,raw,w){
  var sw=switches(args(w)),N=names(args(w));
  if(floppy(N[0]||(onA()?'A:':'C:')))return;
  var R=resolve(N[0]),drv=under(R.at,AROOT)?'A':'C';
  if(!R.dir){P.typeLine('Path not found');return}
  if(R.pat.indexOf('.')<0)R.pat+='.*'; /* DIR README is DIR README.* */
  var E=entries(R),L=['',volLine(drv),' Directory of  '+dosPath(R.at),''];
  if(R.at!=='/'&&R.at!==AROOT&&dots(R.pat))E=['.','..'].concat(E);
  if(!E.length){L.push('File not found');P.say(L);return}
  var row=[];
  E.forEach(function(k){
    var n=k==='.'||k==='..'?R.dir:R.dir.kids[k],sz=n.type==='d'?0:P.fsize(n);
    var nm=k==='.'||k==='..'?k.padEnd(12):short(k);
    if(/w/.test(sw)){
      row.push(nm);
      return;
    }
    L.push(nm+(n.type==='d'?' <DIR>     ':String(sz).padStart(9)+'  ')+stampD(n.date).padStart(8)+'  '+stampT(n.date));
  });
  P.chunk(row,5).forEach(function(r){L.push(r.map(function(x){return x.padEnd(16)}).join('').trimEnd())}); /* /W: five a line, a tab after each (MS-DOS 4.0's TCMD1A.ASM, WIDEPERLIN 5) */
  L.push(String(E.length).padStart(9)+' File(s)'+String(usage(drv).free).padStart(10)+' bytes free');
  P.say(L);
});
cmd(['type'],'print a file',function(a,raw,w){
  var N=names(args(w));
  if(!N.length){P.typeLine('Invalid number of parameters');return}
  if(/[*?]/.test(N[0])){P.typeLine('Invalid filename or file not found');return}
  var n=lookup(N[0]);
  if(!n||n.type==='d'){P.typeLine('File not found');return}
  if(n.prot){P.typeLine('Access denied');return}
  if(!n.bin){P.say(P.text(n));return}
  bytesOf(n,function(b){ /* TYPE stops at the first ^Z (TYPEFIL's zflag, MS-DOS 4.0's TCMD1B.ASM) */
    var z=b.indexOf(0x1A);
    P.say(glass(b,z<0?b.length:z));
  });
});
cmd(['cd','chdir'],'change directory',function(a,raw,w){
  var N=names(args(w));
  var dr=/^[a-z]:/i.test(N[0]||'')?N[0].charAt(0).toUpperCase():onA()?'A':'C';
  if(floppy(dr+':'))return;
  if(!N.length||/^[a-z]:$/i.test(N[0])){P.typeLine(dosPath(dr==='A'?(onA()?P.st.cwd:aCwd):onA()?cCwd:P.st.cwd));return} /* CD C: shows that drive's own directory */
  var n=P.find(dp(N[0]),true),to=n&&P.pathOf(n);
  if(!n||n.type!=='d'||dr==='A'&&!under(to,AROOT)||dr==='C'&&under(to,AROOT)){P.typeLine('Invalid directory');return} /* .. stops at a drive's root */
  if(dr==='A'&&!onA())aCwd=to;else if(dr==='C'&&onA())cCwd=to;else P.st.cwd=to;
});
cmd(['md','mkdir'],null,function(a,raw,w){
  var N=names(args(w)),abs=N[0]&&P.norm(dp(N[0]));
  if(!N.length){P.typeLine('Invalid number of parameters');return}
  if(P.find(abs,true)||full(abs)||!P.canWrite(abs)){P.typeLine('Unable to create directory');return}
  P.put(abs,'d',{owner:P.st.user,date:P.now()});
});
cmd(['rd','rmdir'],null,function(a,raw,w){
  var N=names(args(w)),n=N[0]&&P.find(dp(N[0]),true);
  if(!N.length){P.typeLine('Invalid number of parameters');return}
  if(!n||n.type!=='d'||n===P.root||P.pathOf(n)===AROOT||Object.keys(n.kids).length||P.pathOf(n)===P.st.cwd){
    P.typeLine('Invalid path, not directory,');P.typeLine('or directory not empty');return;
  }
  delete n.parent.kids[n.name];
});
function del(pat){
  var R=resolve(pat);
  if(!R.dir){P.typeLine('Path not found');return}
  var E=files(R);
  if(!E.length){P.typeLine('File not found');return}
  var denied=false;
  E.forEach(function(k){
    var n=R.dir.kids[k];
    if(n.bin||n.prot||!P.mayAlter(n))denied=true; /* a read-only file: ATTRIB -R first */
    else delete R.dir.kids[k];
  });
  if(denied)P.typeLine('Access denied'); /* once, and without the name, as 3.30's DEL says it */
}
cmd(['del','erase'],null,function(a,raw,w){
  var N=names(args(w));
  if(N.length!==1){P.typeLine('Invalid number of parameters');return}
  var R=resolve(N[0]);
  if(R.pat==='*.*'){
    P.ask('Are you sure (Y/N)? ',function(line){if(line&&/^y/i.test(line.trim()))del(N[0])});
    return;
  }
  del(N[0]);
});
cmd(['ren','rename'],null,function(a,raw,w){
  var N=names(args(w));
  if(N.length<2){P.typeLine('Invalid number of parameters');return}
  var n=lookup(N[0]),to=P.fcb.cut(N[1].toLowerCase());
  if(!n||n.type==='d'||n.hidden||n.prot||n.parent.kids[to]||/^\.|[\\\/:*?]/.test(N[1])){P.typeLine('Duplicate file name or File not found');return} /* the FCB rename only fails, so REN has one message for every failure. An FCB with no attribute does not see a hidden or system file. No wildcards, and no name that is all extension, like .. */
  var was=from(n);
  rekey(n,to);
  if(n.bin&&!n.body){if(was!==to)n.store='dos-image/'+was.replace(/\./g,'-');else delete n.store} /* a program renamed is still the same bytes, and the same program */
});
cmd(['copy'],null,function(a,raw,w){
  var N=names(args(w));
  if(!N.length){P.typeLine('Invalid number of parameters');return}
  if(floppy(N[0])||floppy(N[1]))return;
  var from=N[0].toLowerCase(),to=N[1]&&!/^(con|nul|prn|aux):?$/i.test(N[1])?dp(N[1]):N[1];
  if(from==='con'){ /* copy con: typed until ctrl-z */
    if(!to){P.typeLine('File cannot be copied onto itself');none();return}
    var got=[];
    P.queue(function(){
      return (function more(){return P.readLine().then(function(l){if(l===null)return;got.push(l);return more()})})();
    });
    P.queue(function(){
      var d=P.find(to,true),at=cut(d&&d.type==='d'?join(P.norm(to),'con'):P.norm(to));
      if(full(at)){P.typeLine('File creation error');none();return} /* COPY's FULDIR */
      if(!P.writeFile(at,got,false)){P.typeLine('Access denied');none();return}
      P.typeLine('        1 File(s) copied');
    });
    return;
  }
  var S=sources(N[0]);
  if(!S){P.typeLine(fcbShown(N[0])+' File not found');none();return}
  if(to&&/^(con|nul|prn|aux):?$/i.test(to))to='/'+to.replace(/:$/,'').toLowerCase(); /* a device is found in every directory */
  var D=to&&P.find(to,true),into=!to?P.norm('.'):D&&D.type==='d'?P.norm(to):null,tmpl=!into&&/[*?]/.test(to);
  var count=0,whole=null;
  for(var i=0;i<S.list.length;i++){
    var n=S.list[i],at=into?cut(join(into,n.name)):tmpl?cut(P.norm(to).replace(/[^\/]*$/,function(t){return template(n.name,t)})):cut(P.norm(to));
    if(S.wild)P.typeLine(S.shown(n));
    if(n.prot){P.typeLine('Access denied');if(!S.wild)return;break}
    if(S.wild&&!into&&!tmpl){ /* many into one named file: COPY joins them, the way COPY A+B C does */
      if(P.find(at,true)===n&&i){P.typeLine('Content of destination lost before copy');continue}
      whole=(whole||[]).concat(P.text(n));
      continue;
    }
    if(P.find(at,true)===n){P.typeLine('File cannot be copied onto itself');break}
    if(full(at)){P.typeLine('File creation error');break}
    if(!put1(n,at)){P.typeLine('Access denied');break}
    count++;
  }
  if(whole&&full(to)){P.typeLine('File creation error');whole=null}
  if(whole){var tn=P.find(to,true);if(tn&&tn.dev){if(tn.name==='con')P.say(whole);count=1}else if(P.writeFile(cut(P.norm(to)),whole,false))count=1;else P.typeLine('Access denied')}
  P.typeLine(String(count).padStart(9)+' File(s) copied');
});
/* COPY's and XCOPY's sources: one file, or the files a pattern or a directory names, with how each is shown as it goes */
function fcbShown(x){ /* COPY's name for a source not found: the drive and path as typed, a pattern's name as its FCB form (NO*.TXT is NO??????.TXT) */
  var m=x.match(/^(.*[\\\/:])?([^\\\/:]*)$/),pre=m[1]||'',nm=m[2];
  function f(t,w){var i=t.indexOf('*');return i<0?t:(t.slice(0,i)+'?'.repeat(w)).slice(0,w)}
  if(/[*?]/.test(nm)){var d=nm.indexOf('.');nm=d<0?f(nm,8):f(nm.slice(0,d),8)+'.'+f(nm.slice(d+1),3)}
  return (pre+nm).toUpperCase();
}
function sources(x){
  var wild=/[*?]/.test(x),d=!wild&&P.find(dp(x),true),R,list;
  if(d&&d.type==='d'){R={dir:d,pat:'*.*',at:P.norm(dp(x))};wild=true}
  else if(wild)R=resolve(x);
  if(!wild){var n=lookup(x);return n&&n.type!=='d'?{list:[n],wild:false}:null}
  if(!R.dir)return null;
  list=files(R).map(function(k){return R.dir.kids[k]});
  if(!list.length)return null;
  var pre=d&&d.type==='d'?x.replace(/[\\\/]?$/,'\\'):x.replace(/[^\\\/:]*$/,''); /* the path as typed, then the name found */
  return {list:list,wild:true,R:R,pre:pre,shown:function(n){return (pre+P.fcb.cut(n.name)).toUpperCase()}};
}
function join(d,k){return d.replace(/\/$/,'')+'/'+k}
function cut(abs){return abs.replace(/[^\/]*$/,P.fcb.cut)} /* the new name, cut to eight and three */
function template(name,t){ /* COPY *.TXT *.BAK: a ? keeps the source's character there, a * the rest of its name or extension */
  var s=split(name),p=split(t),o=[0,1].map(function(i){
    var r='',a=s[i],b=p[i];
    for(var j=0;j<b.length;j++){var c=b.charAt(j);if(c==='*'){r+=a.slice(j);break}r+=c==='?'?a.charAt(j):c}
    return r;
  });
  return o[0]+(o[1]?'.'+o[1]:'');
}
function put1(n,at){ /* a copy of file n made at at, with its date, as COPY keeps it; a program stays a program */
  var c=P.find(at,true);
  if(c&&c.dev){if(c.name==='con')P.say(P.text(n));return true} /* COPY X CON shows it; NUL takes it */
  if(n.bin&&n.body){if(!keepBytes(at,bytesNow(n)))return false;P.find(at,true).date=n.date;return true} /* DEBUG's bytes, each as it is: a file's text would lose some */
  if(!P.writeFile(at,n.bin&&!n.body?[]:P.text(n),false))return false;
  c=P.find(at,true);
  if(n.bin){ /* the same bytes: DEBUG's own, or those of the program it was copied from (store) */
    c.bin=true;c.size=P.fsize(n);
    if(!n.body){c.body=null;var o=from(n);if(/^\w+(\.\w+)?$/.test(o)&&o!==c.name)c.store='dos-image/'+o.replace(/\./g,'-');else delete c.store}
  }
  c.date=n.date;
  return true;
}
cmd(['cls'],'clear the screen',function(){P.clear()});
cmd(['ver'],null,function(){P.say(['',VERSION,''])});
cmd(['vol'],null,function(a,raw,w){var d=(names(args(w))[0]||(onA()?'A:':'C:')).charAt(0).toUpperCase();if(!floppy(d+':'))P.say(['',volLine(d),''])});
cmd(['date'],null,function(){
  P.typeLine('Current date is '+today());
  (function ask(){
    P.ask('Enter new date (mm-dd-yy): ',function(line){if(line&&!/^\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$/.test(line.trim())){P.typeLine('Invalid date');ask()}});
  })();
});
cmd(['time'],null,function(){
  P.typeLine('Current time is '+clock());
  (function ask(){
    P.ask('Enter new time: ',function(line){if(line&&!/^\d{1,2}(:\d{1,2}){0,2}(\.\d+)?$/.test(line.trim())){P.typeLine('Invalid time');ask()}});
  })();
});
cmd(['echo'],null,function(a,raw,w){
  var t=rest(raw);
  if(!t.trim()){P.typeLine('ECHO is '+(echoOn?'on':'off'));return}
  if(/^on$/i.test(t.trim())){echoOn=true;return}
  if(/^off$/i.test(t.trim())){echoOn=false;return}
  P.typeLine(t);
});
cmd(['set'],null,function(a,raw){
  var m=rest(raw).match(/^([^=]+)=(.*)$/);
  if(m){var k=m[1].trim().toUpperCase();if(m[2])P.env[k]=m[2];else delete P.env[k];return}
  P.say(P.envRows());
});
cmd(['path'],null,function(a,raw){
  var t=rest(raw).trim();
  if(t===';'){delete P.env.PATH;return} /* PATH ; clears the search path */
  if(t){P.env.PATH=t.toUpperCase();return}
  P.typeLine(P.env.PATH?'PATH='+P.env.PATH:'No Path');
});
cmd(['prompt'],null,function(a,raw){promptStr=rest(raw).trim()||'$N$G'});
cmd(['pause'],null,function(){
  P.queue(function(){return P.readKey('Strike a key when ready . . . ')});
});
cmd(['rem'],null,function(){});
/* COMMAND: a second command processor, with a copy of the environment; EXIT goes back to the one before, and the first
   (loaded with /P from CONFIG.SYS) has nowhere to go */
var SHELLS=[];
var BANNER=['','','Microsoft(R) MS-DOS(R)  Version 3.30','             (C)Copyright Microsoft Corp 1981-1987',''];
ext(['command'],'command.com',function(a,raw,w){
  var t=rest(raw),c=/(^|\s)\/c\s*(.*)$/i.exec(t);
  if(c){if(c[2].trim())P.runScript([c[2]]);return} /* /C: one command, then back */
  SHELLS.push({prompt:promptStr,echo:echoOn,env:Object.assign({},P.env),perm:/(^|\s)\/p\b/i.test(t)});
  P.say(BANNER);
});
cmd(['exit'],null,function(){
  var s=SHELLS[SHELLS.length-1];
  if(!s||s.perm)return;
  SHELLS.pop();
  promptStr=s.prompt;echoOn=s.echo;
  Object.keys(P.env).forEach(function(k){delete P.env[k]});Object.assign(P.env,s.env);
});
var SETS={break:'off',verify:'off'}; /* BREAK and VERIFY: what each is set to, until the PC starts again */
cmd(['break','verify'],null,function(a,raw,w){
  var k=w[0].toLowerCase(),t=w.slice(1).join(' ').toLowerCase();
  if(t==='on'||t==='off'){SETS[k]=t;return}
  if(t){P.typeLine('Must specify ON or OFF');return}
  P.typeLine(k.toUpperCase()+' is '+SETS[k]);
});
cmd(['ctty'],null,function(a,raw,w){ /* any character device will do; the console moving to it is what CTTY COM1 in AUTOEXEC.BAT did to put this terminal on the line */
  if(!/^(con|aux|nul|prn|com[1-4]|lpt[1-3]):?$/i.test(w[1]||''))P.typeLine('Invalid device');
});

/* the programs in C:\DOS */
function ext(names,file,run,help){ /* a program on the disk: found in the current directory or on the PATH, or not at all. Whatever
  COMMAND.COM finds first by that name runs: this program, another under its name, a program of the visitor's own or a batch file */
  PROGS[file]=run;
  cmd(names,help,function(a,raw,w){
    if(/^\.(com|exe|bat)$/i.test(w[1]||'')){ /* FORMAT.COM: the name and its extension, which the line was cut at as for CD.. and DIR. */
      w=[w[0]+w[1]].concat(w.slice(2));a=a.slice(1);raw=raw.replace(/^(\s*\S+) /,'$1');
    }
    var n=search(w[0]);
    if(!n||!program(n,raw,a,w))P.typeLine(P.profile.notFound);
  });
}
/* a program typed by its name, as COMMAND.COM finds one (MS-DOS 2.0's TCODE): with a drive or a path, there only; else in
   the current directory and then each directory of the PATH, trying .COM, .EXE and .BAT in each. Another extension
   is no program */
function search(word){
  var w=(word||'').toLowerCase(),m=/\.(com|exe|bat)$/.test(w);
  if(!m&&/\.[^\\\/:]*$/.test(w))return null;
  var dirs=/[\\\/:]/.test(w)?['']:['.'].concat((P.env.PATH||'').split(';').map(function(d){return d.trim()}).filter(Boolean));
  for(var i=0;i<dirs.length;i++){
    var at=dirs[i]?dirs[i].replace(/[\\\/]+$/,'')+'\\':'';
    for(var x of m?['']:['.com','.exe','.bat']){
      var n=P.find(dp(at+w+x),true);
      if(n&&n.type==='f')return n;
    }
  }
  return null;
}
function runBatch(n){ /* a batch file, a line at a time, each shown after the prompt while ECHO is on */
  P.text(n).forEach(function(l){
    var quiet=l.charAt(0)==='@',t=quiet?l.slice(1):l;
    P.queue(function(){
      if(!quiet&&echoOn)P.typeLine(currentPrompt()+t);
      P.runScript([t]);
    });
  });
}
function program(n,raw,a,w){ /* a file found as a program: a batch file read, a program with bytes of its own run on the 8086 (debug.js),
  one of the disk's programs as itself, whatever its name now. false: none of these (a data file, made up, named .COM) */
  if(/\.bat$/.test(n.name)){runBatch(n);return true}
  if(n.prot){P.typeLine('Access denied');return true}
  if(n.bin&&!n.body){var p=PROGS[from(n)];if(!p)return false;p(a||[],raw,w||raw.trim().split(/\s+/));return true}
  var path=dosPath(P.pathOf(n)),tail=raw.replace(/^\s*\S+/,'');
  later(['x86.js','debug.js'],function(){P.dos.exec(n,path,tail)});
  return true;
}
var MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
ext(['chkdsk'],'chkdsk.com',function(a,raw,w){
  var dr=(names(args(w))[0]||(onA()?'A:':'C:')).charAt(0).toUpperCase();
  if(floppy(dr+':'))return;
  if(dr==='C'&&cState()==='blank'){nonDos(/\/f/i.test(raw));return} /* /F, or C:/F as one word */
  var u=usage(dr),l=label(dr),L=[''];
  if(l){var d=P.find(labelAt(dr),true).date;L=['Volume '+l.padEnd(11)+' created '+MONS[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()+' '+((d.getHours()%12)||12)+':'+P.p2(d.getMinutes())+(d.getHours()<12?'a':'p'),'']} /* the volume line in place of the first blank one */
  L.push(bytes(u.total,'total disk space'));
  [[u.hid,'hidden files'],[u.dirs,'directories'],[u.files,'user files']].forEach(function(x){if(x[0][0])L.push(bytes(x[0][1],'in '+x[0][0]+' '+x[1]))}); /* a kind there is none of is left out (CHKDSK's REPORT) */
  P.say(L.concat([bytes(u.free,'available on disk'),''],memory()));
});
/* CHKDSK's figures, nine wide (FORMAT's are ten). The memory: what INT 12h says the PC has, 640K, and what is free above
   CHKDSK's own start, which is where DOS, its buffers and files, and COMMAND with its environment end: MS-DOS 3.30 under
   qemu (whose BIOS keeps 1K of the 640K for itself) gave 654336 and 596720 with this CONFIG.SYS and AUTOEXEC.BAT, and
   654336 and 600096 started from the DOS diskette, which has neither; this AT's BIOS keeps none of it */
function bytes(n,s){return String(n).padStart(9)+' bytes '+s}
function memory(){return [bytes(655360,'total memory'),bytes(inA?601120:597744,'free'),'']}
/* CHKDSK on a C: FDISK has made and FORMAT has not been over (MS-DOS 3.30 under qemu, its output sent to a file): with no
   boot record it asks first. Every root entry is F6 bytes, a directory by its attribute, its first cluster one no FAT
   has; the FAT of F6s has every cluster in a chain of its own, and no root entry is free to make a file of one. /F cuts
   the entries to nothing, leaving hidden files of no size (DISK.chk 1), and N to the conversion then frees the clusters
   (2), after which there is nothing more to find. Each answer is a line, asked again (the whole message) unless it
   starts with Y or N */
function yn(pre,q,then){P.ask(q,function(l){var c=(l||'').trim().charAt(0).toLowerCase();if(c!=='y'&&c!=='n'){P.say(pre);yn(pre,q,then);return}then(c==='y')})}
function nonDos(fix){
  var st=DISK.chk||0,F6='\u00f7';
  P.typeLine('Probable non-DOS disk.');
  yn(['Probable non-DOS disk.'],'Continue  (Y/N)? ',function(y){
    if(!y){P.typeLine('');return}
    var L=[],ents=st?'hidden files':'directories',n=TOTAL/CLUSTER;
    if(st===2){P.say(['',bytes(TOTAL,'total disk space'),bytes(0,'in 512 hidden files'),bytes(TOTAL,'available on disk'),''].concat(memory()));return}
    if(!fix)L.push('','Errors found, F parameter not specified.','Corrections will not be written to disk.','');
    P.say(L);
    if(!st){ /* 1536 lines: at the serial line's own 9600 baud, about as long as they took on it, not at the usual pace */
      var E=[],was;
      for(var i=0;i<512;i++)E.push('C:\\'+F6.repeat(8)+'.'+F6.repeat(3),'   First cluster number is invalid,','    entry truncated.');
      P.queue(function(){was=P.baud();P.baud(9600)});P.say(E);P.queue(function(){if(was!==undefined)P.baud(was)},true);
      if(fix){DISK.chk=1;keepDisk()}
    }
    P.say(['',n+' lost clusters found in '+n+' chains.']);
    yn([],'Convert lost chains to files  (Y/N)? ',function(y){
      var M=[];
      if(y)M.push('','Insufficient room in root directory.','Erase files in root and repeat CHKDSK.','');
      else if(fix){M.push(bytes(TOTAL,'disk space freed.'),'');DISK.chk=2;keepDisk()}
      else M.push(bytes(TOTAL,'disk space'),'          would be freed.','');
      M.push(bytes(TOTAL,'total disk space'),bytes(0,'in 512 '+(fix&&!y?'hidden files':ents)));
      if(y)M.push.apply(M,fix?[bytes(TOTAL,'in 0 recovered files')]:[bytes(TOTAL,'would be in'),'        0 recovered files']);
      M.push(bytes(y||!fix?0:TOTAL,'available on disk'),'');
      P.say(M.concat(memory()));
    });
  });
}
ext(['format'],'format.com',function(a,raw,w){
  var N=names(args(w)),drv=(N[0]||'').charAt(0).toUpperCase();
  if(!N.length){P.typeLine('Drive letter must be specified');return}
  if(drv==='A'||drv==='B'){
    P.typeLine('Insert new diskette for drive '+drv+':');
    P.queue(function(){return P.readKey('and strike ENTER when ready')});
    P.queue(function(){notReady(drv)});
    return;
  }
  if(drv==='C'){ /* a fixed disk: FORMAT warns first (MS-DOS 4.0's FORMAT message 0045, which 3.30 had too), then counts the heads and cylinders */
    if(cState()==='none'){P.typeLine('Invalid drive specification');return} /* no DOS partition: DOS has no drive C: */
    var sw=switches(args(w));
    P.say(['','WARNING, ALL DATA ON NON-REMOVABLE DISK','DRIVE C: WILL BE LOST!']);
    P.ask('Proceed with Format (Y/N)?',function(line){
      if(!/^y/i.test((line||'').trim()))return;
      if(locked()){protectedC();return}
      formatC(/s/.test(sw),/v/.test(sw));
    });
    return;
  }
  P.typeLine('Invalid drive specification');
});
/* FORMAT C: itself. It reads every track, head by head, showing where it is in one line that it writes over (a CR
   before each), then writes a new FAT and an empty root directory: only then is what was on the disk gone, so a ^C
   on the way leaves it all there. /S copies the system after, from the disk DOS started from; then the label, which
   3.30 asks for only with /V (4.0 asks always: its FORLABEL.ASM, "This routine in 3.30 and prior used to check for
   /V switch"), and the disk's space. The lines and their spacing are those MS-DOS 3.30's FORMAT.COM writes */
var HEADS=4,SYSFILES=[['io.sys',22398,true],['msdos.sys',30128,true],['command.com',25308,false]];
function formatC(sys,vol){
  var from=inA?AROOT+'/':'/',line=null,keep=sys&&SYSFILES.map(function(f){var n=P.find(from+f[0],true);return n&&n.type==='f'?n.date:null}); /* /S: the system as it was read in first, with its dates */
  if(keep&&keep.indexOf(null)>=0){P.typeLine('Cannot find System Files');return} /* FORMAT message 0018 */
  var p=pri(),c0=p.start,last=p.end,at=function(h,c){return 'Head: '+String(h).padStart(3)+' Cylinder: '+String(c).padStart(4)}; /* MS-DOS 3.30's FORMAT: Head:   0 Cylinder:   97 */
  P.typeLine('');
  P.typeLine(at(0,c0),'',null,{open:!P.piped()});
  P.queue(function(){
    var out=document.getElementById('out'),l=out&&out.lastElementChild,t=l&&l.firstChild;
    if(!t||t.nodeType!==3||t.data!==at(0,c0))return; /* not on the glass (a pipe, a file): no counting to see */
    line=t;
    return new Promise(function(res){
      var c=c0;
      (function step(){
        if(!t.parentNode){res();return}
        c=Math.min(last,c+5);
        t.data=at(c%HEADS,c);
        if(c>=last){t.data=at(HEADS-1,last);setTimeout(res,30);return}
        setTimeout(step,25);
      })();
    });
  });
  P.queue(function(){
    if(line&&line.parentNode)line.data=''; /* Format complete goes over it (FORMAT message 0004 starts with a CR) */
    wipe();
    if(sys)SYSFILES.forEach(function(f,i){P.put('/'+f[0],'f',{bin:true,size:f[1],hidden:f[2],date:keep[i],owner:P.st.user})});
    DISK.blank=false;DISK.nosys=!sys;delete DISK.chk;keepDisk();
  });
  P.typeLine('Format complete');
  if(sys)P.typeLine('System transferred');
  function report(){
    var used=sys?SYSFILES.reduce(function(t,f){return t+clusters(f[1])},0):0,b=function(n,x){return String(n).padStart(10)+' bytes '+x};
    P.say(['',b(TOTAL,'total disk space')].concat(used?[b(used,'used by system')]:[],[b(TOTAL-used,'available on disk'),'']));
  }
  if(!vol){P.queue(report);return}
  P.typeLine(''); /* MS-DOS 3.30's FORMAT: a blank line before the question, and one more after the answer */
  (function name(){ /* up to eleven characters, those a file name may have, and spaces */
    P.ask('Volume label (11 characters, ENTER for none)? ',function(l){
      l=(l||'').replace(/\s+$/,'').toUpperCase();
      if(BADLABEL.test(l)){P.typeLine('Invalid characters in volume label');name();return}
      setLabel(l.slice(0,11));
      P.typeLine('');report();
    });
  })();
}
/* FORMAT C: on a disk that will not be written: the first track it formats fails, and FORMAT says why and stops, the
   disk as it was. As MS-DOS 3.30's FORMAT.COM writes it (seen formatting a write-protected diskette under Bochs): the
   head and cylinder line, then a CR and "Attempted write-protect violation" over it, then "Format failure" */
function protectedC(){
  var p=pri(),head='Head:   0 Cylinder: '+String(p.start).padStart(4),msg='Attempted write-protect violation';
  P.typeLine('');
  P.typeLine(head,'',null,{open:!P.piped()});
  P.queue(function(){ /* the CR: the message goes over the line, in it */
    var out=document.getElementById('out'),l=out&&out.lastElementChild,t=l&&l.firstChild;
    if(!t||t.nodeType!==3||t.data!==head)return;
    return new Promise(function(res){setTimeout(function(){t.data='';res()},150)});
  });
  P.typeLine(msg);
  P.typeLine('Format failure');
}
function wipe(){ /* every file and directory on C: gone; the devices are not on the disk, nor is the diskette */
  Object.keys(P.root.kids).forEach(function(k){if(!P.root.kids[k].dev&&'/'+k!==AROOT)delete P.root.kids[k]});
  cCwd='/';if(!onA())P.st.cwd='/';
}
ext(['find'],'find.exe',function(a,raw,w){
  var m=raw.match(/"([^"]*)"/),W=raw.replace(/^\s*\S+\s*/,'').replace(/"[^"]*"/,'').trim().split(/\s+/).filter(Boolean);
  if(!m){P.typeLine('FIND: Invalid number of parameters');return}
  var sw=switches(W),F=names(W);
  function run(L,head){
    var hits=[];
    L.forEach(function(l,i){if((l.indexOf(m[1])>=0)!==/v/.test(sw))hits.push((/n/.test(sw)?'['+(i+1)+']':'')+l)});
    var c=/c/.test(sw),h=head?'---------- '+head.toUpperCase():null; /* FIND's heading: a new line, ten dashes and the name; /C puts ": count" after it (MS-DOS 4.0's FIND.ASM) */
    if(h)P.typeLine('');
    if(c)P.typeLine((h?h+': ':'')+hits.length);else{if(h)P.typeLine(h);P.say(hits)}
  }
  if(F.length){
    F.forEach(function(x){
      var n=P.find(x,true);
      if(!n||n.type==='d'){P.typeLine('FIND: File not found '+x);return}
      if(n.prot){P.typeLine('FIND: Access denied '+x);return} /* FIND.EXE's message, like its File not found */
      run(P.text(n),x);
    });
    return;
  }
  P.input([],function(L){run(L)});
});
ext(['sort'],'sort.exe',function(a){
  var rev=a.some(function(x){return x==='/r'});
  P.input([],function(L){
    var S=L.slice().sort(function(x,y){x=x.toLowerCase();y=y.toLowerCase();return x<y?-1:x>y?1:0});
    if(rev)S.reverse();
    P.say(S);
  });
});
ext(['more'],'more.com',function(){P.input([],function(L){P.say(L)})});
/* TERM, in C:\COMM: a terminal program for the modem on COM2, which can call the board (../shared/modem.js, bbs.js) */
ext(['term'],'term.exe',function(){term()},'terminal program for the modem');
function term(){
  var ok=false;
  P.queue(function(){return P.load(['../shared/modem.js','../shared/bbs.js']).then(function(x){ok=x})});
  P.queue(function(){
    if(!ok){P.typeLine('Program too big to fit in memory');return}
    P.modem.terminal({speed:2400,banner:['TERM 2.3   COM2: 2400 baud, 8-N-1','Commands go to the modem; ^C goes back to DOS.','',
      'Dialing directory:'].concat(P.bbs.directory().map(function(d){return '  '+d[0].padEnd(18)+' '+d[1].padEnd(9)+' '+d[2]})).concat(['']),bye:['','TERM ended.']});
  });
}
ext(['tree'],'tree.com',function(){
  var L=['','DIRECTORY PATH LISTING',''];
  (function walk(n,at){
    Object.keys(n.kids).sort().forEach(function(k){
      var c=n.kids[k];
      if(c.type!=='d'||k.charAt(0)==='.')return;
      L.push('Path: '+dosPath(at+'/'+k));
      var subs=Object.keys(c.kids).filter(function(x){return c.kids[x].type==='d'&&x.charAt(0)!=='.'});
      L.push('Sub-directories: '+(subs.length?subs.map(function(x){return x.toUpperCase()}).join(' '):' None'));
      L.push('');
      walk(c,at+'/'+k);
    });
  })(P.root,'');
  P.say(L);
});
/* LABEL [d:][label], as MS-DOS 3.30's LABEL.COM does it (seen under qemu): a label on the line is set at once; else the
   drive's volume line and the question. ENTER on a disk with a label asks whether to delete it; a longer name is cut to
   eleven characters; one with a character a file name may not have is refused and asked for again; on a C: FORMAT has
   not been over there is no free root entry for it. Each way ends with the blank line COMMAND gives before its prompt */
ext(['label'],'label.com',function(a,raw){
  var t=rest(raw).trim(),m=/^([a-zA-Z]):/.exec(t),d=m?m[1].toUpperCase():onA()?'A':'C';
  if(m){if(floppy(d+':'))return;if(d!=='A'&&d!=='C'){P.typeLine('Invalid drive specification');return}t=t.slice(2).trim()}
  function put(l){
    if(d==='C'&&cState()==='blank')P.typeLine('No room in root directory');
    else setLabel(l.toUpperCase().slice(0,11),d);
    P.typeLine('');
  }
  if(t&&!BADLABEL.test(t)){put(t);return}
  P.say(['',volLine(d).slice(1),'']);
  if(t)P.typeLine('Invalid characters in volume label');
  (function name(){
    P.ask('Volume label (11 characters, ENTER for none)? ',function(l){
      l=(l||'').replace(/\s+$/,'').replace(/^\s+/,'');
      P.typeLine('');
      if(BADLABEL.test(l)){P.typeLine('');P.typeLine('Invalid characters in volume label');name();return}
      if(l){put(l);return}
      if(!label(d)){P.typeLine('');return}
      (function del(){
        P.ask('Delete current volume label (Y/N)? ',function(y){
          y=(y||'').trim().toLowerCase();
          P.typeLine('');
          if(y!=='y'&&y!=='n'){del();return}
          if(y==='y')setLabel(null,d);
          P.typeLine('');
        });
      })();
    });
  })();
});
ext(['attrib'],'attrib.exe',function(a,raw,w){ /* ATTRIB +R -R +A -A name: anyone may make a file read-only or writable again */
  var W=args(w),set=W.filter(function(x){return /^[+-][ra]$/i.test(x)}),N=names(W.filter(function(x){return set.indexOf(x)<0})),R=resolve(N[0]||'*.*');
  if(W.some(function(x){return /^[+-]/.test(x)&&set.indexOf(x)<0})){P.typeLine('Invalid parameter');return}
  if(!R.dir){P.typeLine('Path not found');return}
  var E=files(R);
  if(!E.length){P.typeLine('File not found');return}
  if(set.length){
    E.forEach(function(k){var n=R.dir.kids[k];set.forEach(function(x){if(/r/i.test(x)){if(x.charAt(0)==='+')n.ro=true;else delete n.ro}})});
    return;
  }
  P.say(E.map(function(k){return '  A  '+(R.dir.kids[k].ro?'R':' ')+'  '+dosPath((R.at==='/'?'':R.at)+'/'+k)}));
});
ext(['edlin'],'edlin.com',function(a,raw,w){
  var name=names(args(w))[0];
  if(!name){P.typeLine('File name must be specified');return}
  var n=P.find(name,true),B=[],at=1,done=false;
  if(n&&n.type==='d'){P.typeLine('Invalid drive or file name');return}
  if(n&&n.prot){P.typeLine('Access denied');return}
  if(n&&!P.mayAlter(n)){P.typeLine('File is READ-ONLY');return} /* EDLIN will not open one it could not write back */
  if(n){B=P.text(n);P.typeLine('End of input file')}else P.typeLine('New file');
  function list(a0,b0){
    var o=[];
    for(var i=a0;i<=b0&&i<=B.length;i++)o.push(String(i).padStart(8)+(i===at?':*':': ')+B[i-1]);
    P.say(o);
  }
  function insert(pos){
    P.ask(String(pos).padStart(8)+':*',function(l){
      if(l===null){at=pos;loop();return}
      B.splice(pos-1,0,l);insert(pos+1);
    });
  }
  function exec(s){
    var m=s.trim().match(/^(\d+|\.|#)?(?:,(\d+|\.|#)?)?\s*([a-zA-Z])?(.*)$/),v=function(x,d){return !x?d:x==='.'?at:x==='#'?B.length+1:Math.max(1,+x)};
    if(!m){P.typeLine('Entry error');return loop()}
    var c=(m[3]||'').toUpperCase(),a1=v(m[1],at),b1=v(m[2],a1);
    if(c==='I')return insert(Math.min(a1,B.length+1));
    if(c==='L'){list(m[1]?a1:Math.max(1,at-11),m[2]?b1:(m[1]?a1:Math.max(1,at-11))+22);return loop()}
    if(c==='D'){B.splice(a1-1,b1-a1+1);at=Math.min(a1,B.length+1);return loop()}
    if(c==='E'){if(!P.writeFile(name,B,false))P.typeLine('Access denied');return}
    if(c==='Q'){
      P.ask('Abort edit (Y/N)? ',function(y){if(!y||!/^y/i.test(y))loop()});
      return;
    }
    if(!c&&m[1]&&a1>=1&&a1<=B.length){
      at=a1;list(a1,a1);
      P.ask(String(a1).padStart(8)+':*',function(e){if(e)B[a1-1]=e;loop()});
      return;
    }
    if(!c&&!m[1]&&!s.trim())return loop();
    P.typeLine('Entry error');
    loop();
  }
  function loop(){
    P.ask('*',function(line){if(line===null)return loop();exec(line)});
  }
  loop();
});

/* XCOPY: COPY by the whole directory. Its messages are MS-DOS 4.0's (USA-MS.MSG, XCOPY), the nearest published */
ext(['xcopy'],'xcopy.exe',function(a,raw,w){
  var W=args(w),sw=switches(W),N=names(W);
  if(!N.length||N.length>2){P.typeLine('Invalid number of parameters');return}
  if(floppy(N[0])||floppy(N[1]))return;
  var to=N[1],D=to&&P.find(to,true);
  if(!to||D&&D.type==='d')go(P.norm(to||'.'),null);
  else if(D||/[*?]/.test(to))go(null,P.norm(to));
  else if(/[\\\/]$/.test(to))go(P.norm(to),null);
  else (function ask(){ /* a target that is not there: a file or a directory? */
    var k;
    P.say(['Does '+to.toUpperCase()+' specify a file name','or directory name on the target']);
    P.queue(function(){return P.readKey('(F = file, D = directory)?').then(function(x){k=x.toLowerCase()})});
    P.queue(function(){
      P.typeLine('');
      if(k==='f')go(null,P.norm(to));else if(k==='d')go(P.norm(to),null);else ask();
    });
  })();
  function go(into,file){
    P.typeLine('Reading source file(s)...');
    var S=sources(N[0]),list=[],count=0;
    if(S&&S.wild)(function walk(d,rel){ /* /S: the subdirectories too, and /E even the empty ones */
      files({dir:d,pat:S.R.pat}).forEach(function(k){list.push({n:d.kids[k],rel:rel})});
      if(!/s/.test(sw))return;
      Object.keys(d.kids).forEach(function(k){var c=d.kids[k];if(c.type==='d'&&shown(k,c)){if(/e/.test(sw))list.push({dir:true,rel:rel+k+'/'});walk(c,rel+k+'/')}});
    })(S.R.dir,'');
    else if(S)list=[{n:S.list[0],rel:''}];
    if(!list.some(function(x){return x.n})){P.typeLine(N[0].toUpperCase()+' File not found');P.typeLine('        0 File(s) copied');return}
    for(var i=0;i<list.length;i++){
      var x=list[i],base=into&&x.rel?join(into,x.rel.replace(/\/$/,'')):into;
      if(into&&!mkdirs(base)){P.typeLine('File creation error');break}
      if(x.dir)continue;
      var at=into?cut(join(base,x.n.name)):file;
      P.typeLine(S.wild?(S.pre+x.rel.replace(/\//g,'\\')+P.fcb.cut(x.n.name)).toUpperCase():N[0].toUpperCase());
      if(P.find(at,true)===x.n){P.typeLine('File cannot be copied onto itself');break}
      if(full(at)){P.typeLine('File creation error');break}
      if(x.n.prot||!put1(x.n,at)){P.typeLine('Access denied');break}
      count++;
    }
    P.typeLine(String(count).padStart(9)+' File(s) copied');
  }
});
function mkdirs(abs){ /* the target's directories, made as XCOPY needs them */
  var n=P.find(abs,true);
  if(n)return n.type==='d';
  if(full(abs)||!P.canWrite(abs))return false;
  P.put(abs,'d',{owner:P.st.user,date:P.now()});
  return true;
}
ext(['diskcopy'],'diskcopy.com',function(a,raw,w){ /* a whole diskette, track by track: only drives A: and B: will do */
  var N=names(args(w));
  if(N.some(function(x){return !/^[a-z]:$/i.test(x)})){P.say(['Do not specify filename(s)','Command Format: DISKCOPY d: d: [/1]']);return}
  var s=(N[0]||'C:').charAt(0).toUpperCase(),t=(N[1]||s).charAt(0).toUpperCase();
  if(!/[AB]/.test(s)||!/[AB]/.test(t)){P.say(['','Invalid drive specification','Specified drive does not exist','or is non-removable']);return}
  P.say(['','Insert SOURCE diskette in drive '+s+':']);
  if(t!==s)P.say(['','Insert TARGET diskette in drive '+t+':']);
  P.queue(function(){return P.readKey('Strike any key when ready . . . ')});
  P.queue(function(){notReady(s)});
});
ext(['sys'],'sys.com',function(a,raw,w){ /* IO.SYS and MSDOS.SYS from the current drive to another, as the first two entries of its root */
  var N=names(args(w)),d=(N[0]||'').toUpperCase();
  if(N.length!==1||!/^[A-Z]:$/.test(d)){P.typeLine('Invalid parameter');return}
  if(d===(onA()?'A:':'C:')){P.typeLine('Cannot specify default drive');return}
  if(floppy(d))return;
  if(d!=='C:'){P.typeLine('Invalid drive specification');return}
  var from=SYSFILES.slice(0,2).map(function(f){return P.find(AROOT+'/'+f[0],true)});
  if(from.indexOf(null)>=0){P.typeLine('No system on default drive');return}
  var K=Object.keys(P.root.kids).filter(function(k){return !P.root.kids[k].dev&&'/'+k!==AROOT}),has=K.indexOf('io.sys')>=0&&K.indexOf('msdos.sys')>=0;
  if(!has&&K.length){P.typeLine('No room for system on destination disk');return} /* the root's first two entries are taken: by a file, or the volume label */
  SYSFILES.slice(0,2).forEach(function(f,i){var o=P.find('/'+f[0],true);if(o)delete o.parent.kids[o.name];P.put('/'+f[0],'f',{bin:true,size:f[1],hidden:true,date:from[i].date,owner:P.st.user})});
  DISK.nosys=false;keepDisk();
  P.typeLine('System transferred');
});
/* FDISK and DEBUG are programs of some size, read in when first run (fdisk.js; x86.js and debug.js) */
function later(files,then){
  var ok=false;
  P.queue(function(){return P.load(files).then(function(x){ok=x})});
  P.queue(function(){if(!ok){P.typeLine('Program too big to fit in memory');return}then()});
}
ext(['fdisk'],'fdisk.com',function(){later(['fdisk.js'],function(){P.dos.fdisk()})});
['zork1','zork2','zork3'].forEach(function(z){ /* Infocom's interpreter, which opens its story file by the name built into it */
  PROGS[z+'.com']=function(){if(P.find('/zork/'+z+'.dat',true))P.zork.play(z);else P.typeLine('File not found')};
});
ext(['debug'],'debug.com',function(a,raw,w){later(['x86.js','debug.js'],function(){P.dos.debug(names(args(w)),rest(raw))})});
P.dos.restart=function(){location.reload()}; /* FDISK's restart: a reload is a reboot here */
/* ZORK\ZORK1 reaches here as ZORK with \ZORK1 after it (the zork joke in ../shared/zork.js): any path that is not a
   program on the disk is not found */
P.command({names:['zork'],hidden:true,noHelpFlag:true,run:function(a,raw,w){
  if(/^[\\\/]/.test(w[1]||'')){if(!P.fallback('zork'+w[1],raw,a))P.typeLine(P.profile.notFound);return}
  P.typeLine('At your service!');
}});

/* COMMAND.COM's own commands come first, then a program on the disk (MS-DOS 2.0's TCODE): the words this PC answers
   that are no command of COMMAND's (Zork's, ../shared/zork.js) give way to a program or batch file of that name */
P.defs.forEach(function(d){
  if(!/zork\.js$/.test(d.from||'')&&(d.names||[]).indexOf('zork')<0)return;
  var run=d.run;
  d.run=function(a,raw,w){
    var n=search(w[0]);
    if(n&&program(n,raw,a,w))return;
    return run.apply(this,arguments);
  };
});
/* not a command: a drive letter, or a program or batch file on disk */
P.fallback=function(word,raw,a){
  var w=word.toLowerCase();
  if(/^[a-z]:$/.test(w)){ /* the current drive changed: each keeps its own directory */
    if(w==='c:'){if(onA()&&!noC()){aCwd=P.st.cwd;P.st.cwd=cCwd}return true}
    if(w==='a:'&&inA){if(!onA()){cCwd=P.st.cwd;P.st.cwd=aCwd}return true}
    if(w==='a:'||w==='b:'){notReady(w.charAt(0).toUpperCase());return true}
    P.typeLine('Invalid drive specification');
    return true;
  }
  var n=search(w);
  return !!n&&program(n,raw,a,raw.trim().split(/\s+/)); /* ZORK1 in C:\ZORK, C:\COMM\TERM by its path, FORMAT.COM, a renamed CHKDSK */
};

})(window.Phosphor);
