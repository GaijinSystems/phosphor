/* PHOSPHOR-9 terminal: machine "dos-1988", the commands of MS-DOS 3.30.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';

var cmd=P.fcb.cmd,split=P.fcb.split,short=P.fcb.name,matcher=P.fcb.matcher;
/* drive C: a 20 Mb fixed disk, its space handed out in clusters of 2048 bytes (four sectors, FAT16 under 3.30) */
var TOTAL=21309440,CLUSTER=2048;
function clusters(b){return Math.ceil(b/CLUSTER)*CLUSTER}
/* the volume label: a directory entry of its own in the root, kept here as the hidden /.label (fs.js), with the date it
   was made. No DOS name starts with a dot, so nothing else finds it */
var LABEL='/.label';
function label(){var n=P.find(LABEL,true);return n&&n.body?String(P.text(n)[0]||''):null}
function volLine(){var l=label();return ' Volume in drive C '+(l?'is '+l:'has no label')}
function setLabel(l){
  var n=P.find(LABEL,true);if(n)delete n.parent.kids[n.name];
  if(l)P.put(LABEL,'f',{body:[l],hidden:true,date:P.now(),owner:P.st.user});
}
function usage(){ /* what CHKDSK counts: the hidden files (the volume label one of them), the directories under the root and the rest */
  var u={hid:[label()?1:0,0],dirs:[0,0],files:[0,0]};
  (function walk(d){
    Object.keys(d.kids).forEach(function(k){
      var n=d.kids[k];
      if(k.charAt(0)==='.'||n.dev)return;
      if(n.type==='d'){u.dirs[0]++;u.dirs[1]+=clusters(32*(Object.keys(n.kids).length+2));walk(n);return}
      var c=n.hidden?u.hid:u.files;c[0]++;c[1]+=clusters(P.fsize(n));
    });
  })(P.root);
  u.free=Math.max(0,TOTAL-u.hid[1]-u.dirs[1]-u.files[1]);
  return u;
}
function dosPath(abs){return 'C:'+abs.replace(/\//g,'\\').toUpperCase()}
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
    return {p:dosPath(P.st.cwd),g:'>',l:'<',b:'|',q:'=',n:'C',$:'$',v:VERSION,_:' ',e:'',h:''}[c]||'';
  });
}
P.setup(function(){
  delete P.env.TERM;
  P.env.PATH='C:\\DOS;C:\\COMM';P.env.COMSPEC='C:\\COMMAND.COM';
  P.setPrompt(currentPrompt);
});

/* a drive that is not there: the most famous prompt in the world */
function notReady(drive,then){
  var again=function(){
    P.typeLine('');
    P.typeLine('Not ready error reading drive '+drive);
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
function floppy(s){ /* A: or B: named: the drive is asked, and the command goes no further */
  if(!/^[abAB]:/.test(s||''))return false;
  notReady(s.charAt(0).toUpperCase());
  return true;
}
function resolve(x){ /* what a DIR-style name means: a folder, a file or a pattern in a folder */
  var abs=P.norm(x||'.'),n=/[*?]/.test(abs)?null:P.find(abs,true);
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
  var abs=P.norm(x),base=abs.slice(abs.lastIndexOf('/')+1);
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
P.dos={bytesOf:bytesOf,bytesNow:bytesNow,keepBytes:keepBytes,glass:glass,lookup:lookup,label:label,setLabel:setLabel,onPath:function(f){return onPath(f)},
  wipe:function(){wipe()},TOTAL:TOTAL,CLUSTER:CLUSTER};
function none(){P.typeLine('        0 File(s) copied')}

cmd(['dir'],'list files',function(a,raw,w){
  var sw=switches(args(w)),N=names(args(w));
  if(floppy(N[0]))return;
  var R=resolve(N[0]);
  if(!R.dir){P.typeLine('Path not found');return}
  if(R.pat.indexOf('.')<0)R.pat+='.*'; /* DIR README is DIR README.* */
  var E=entries(R),L=['',volLine(),' Directory of  '+dosPath(R.at),''];
  if(R.at!=='/'&&dots(R.pat))E=['.','..'].concat(E);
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
  L.push(String(E.length).padStart(9)+' File(s)'+String(usage().free).padStart(10)+' bytes free');
  P.say(L);
});
cmd(['type'],'print a file',function(a,raw,w){
  var N=names(args(w));
  if(!N.length){P.typeLine('Required parameter missing');return}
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
  if(!N.length){P.typeLine(dosPath(P.st.cwd));return}
  var n=P.find(N[0],true);
  if(!n||n.type!=='d'){P.typeLine('Invalid directory');return}
  P.st.cwd=P.pathOf(n);
});
cmd(['md','mkdir'],null,function(a,raw,w){
  var N=names(args(w)),abs=N[0]&&P.norm(N[0]);
  if(!N.length){P.typeLine('Required parameter missing');return}
  if(P.find(abs,true)||!P.canWrite(abs)){P.typeLine('Unable to create directory');return}
  P.put(abs,'d',{owner:P.st.user,date:P.now()});
});
cmd(['rd','rmdir'],null,function(a,raw,w){
  var N=names(args(w)),n=N[0]&&P.find(N[0],true);
  if(!N.length){P.typeLine('Required parameter missing');return}
  if(!n||n.type!=='d'||n===P.root||Object.keys(n.kids).length||P.pathOf(n)===P.st.cwd){
    P.typeLine('Invalid path, not directory,');P.typeLine('or directory not empty');return;
  }
  delete n.parent.kids[n.name];
});
function del(pat){
  var R=resolve(pat);
  if(!R.dir){P.typeLine('Path not found');return}
  var E=files(R);
  if(!E.length){P.typeLine('File not found');return}
  E.forEach(function(k){
    var n=R.dir.kids[k];
    if(n.bin||n.prot||!P.mayAlter(n))P.typeLine('Access denied - '+k.toUpperCase()); /* a read-only file: ATTRIB -R first */
    else delete R.dir.kids[k];
  });
}
cmd(['del','erase'],null,function(a,raw,w){
  var N=names(args(w));
  if(!N.length){P.typeLine('Required parameter missing');return}
  var R=resolve(N[0]);
  if(R.pat==='*.*'){
    P.ask('Are you sure (Y/N)? ',function(line){if(line&&/^y/i.test(line.trim()))del(N[0])});
    return;
  }
  del(N[0]);
});
cmd(['ren','rename'],null,function(a,raw,w){
  var N=names(args(w));
  if(N.length<2){P.typeLine('Required parameter missing');return}
  var n=lookup(N[0]),to=P.fcb.cut(N[1].toLowerCase());
  if(!n||n.type==='d'||n.bin||n.prot||n.parent.kids[to]||/^\.|[\\\/:*?]/.test(N[1])){P.typeLine('Duplicate file name or File not found');return} /* the FCB rename only fails, so REN has one message for every failure. No wildcards, and no name that is all extension, like .. */
  rekey(n,to);
});
cmd(['copy'],null,function(a,raw,w){
  var N=names(args(w));
  if(!N.length){P.typeLine('Required parameter missing');return}
  if(floppy(N[0])||floppy(N[1]))return;
  var from=N[0].toLowerCase(),to=N[1];
  if(from==='con'){ /* copy con: typed until ctrl-z */
    if(!to){P.typeLine('File cannot be copied onto itself');none();return}
    var got=[];
    P.queue(function(){
      return (function more(){return P.readLine().then(function(l){if(l===null)return;got.push(l);return more()})})();
    });
    P.queue(function(){
      var d=P.find(to,true),at=cut(d&&d.type==='d'?join(P.norm(to),'con'):P.norm(to));
      if(!P.writeFile(at,got,false)){P.typeLine('Access denied');none();return}
      P.typeLine('        1 File(s) copied');
    });
    return;
  }
  var S=sources(N[0]);
  if(!S){P.typeLine('File not found - '+N[0].toUpperCase());none();return}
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
    if(!put1(n,at)){P.typeLine('Access denied');break}
    count++;
  }
  if(whole){var tn=P.find(to,true);if(tn&&tn.dev){if(tn.name==='con')P.say(whole);count=1}else if(P.writeFile(cut(P.norm(to)),whole,false))count=1;else P.typeLine('Access denied')}
  P.typeLine(String(count).padStart(9)+' File(s) copied');
});
/* COPY's and XCOPY's sources: one file, or the files a pattern or a directory names, with how each is shown as it goes */
function sources(x){
  var wild=/[*?]/.test(x),d=!wild&&P.find(x,true),R,list;
  if(d&&d.type==='d'){R={dir:d,pat:'*.*',at:P.norm(x)};wild=true}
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
cmd(['vol'],null,function(){P.say(['',volLine(),''])});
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
var BANNER=['','','Microsoft(R) MS-DOS(R) Version 3.30','             (C)Copyright Microsoft Corp 1981-1987',''];
cmd(['command'],null,function(a,raw,w){
  if(!onPath('command.com')){P.typeLine(P.profile.notFound);return}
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
function onPath(file){ /* a program in the current directory or on the PATH, as COMMAND.COM looks for one typed by its name */
  return ['.'].concat((P.env.PATH||'').split(';')).some(function(d){return d.trim()&&isFile(d.trim().replace(/[\\\/]+$/,'')+'\\'+file)});
}
cmd(['break','verify'],null,function(a,raw,w){
  var t=(w[1]||'').toLowerCase();
  if(t==='on'||t==='off')return;
  P.typeLine((w[0].toUpperCase())+' is off');
});
cmd(['ctty'],null,function(a,raw,w){ /* any character device will do; the console moving to it is what CTTY COM1 in AUTOEXEC.BAT did to put this terminal on the line */
  if(!/^(con|aux|nul|prn|com[1-4]|lpt[1-3]):?$/i.test(w[1]||''))P.typeLine('Invalid device');
});

/* the programs in C:\DOS */
function ext(names,file,run){ /* a program on the disk: found in the current directory or on the PATH, or not at all */
  cmd(names,null,function(a,raw,w){if(!onPath(file)){P.typeLine(P.profile.notFound);return}run(a,raw,w)});
}
var MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
ext(['chkdsk'],'chkdsk.com',function(a,raw,w){
  if(floppy(names(args(w))[0]))return;
  var u=usage(),l=label(),b=function(n,s){return String(n).padStart(10)+' bytes '+s},L=[''];
  if(l){var d=P.find(LABEL,true).date;L.push('Volume '+l.padEnd(11)+' created '+MONS[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()+' '+((d.getHours()%12)||12)+':'+P.p2(d.getMinutes())+(d.getHours()<12?'a':'p'),'')}
  L.push(b(TOTAL,'total disk space'));
  [[u.hid,'hidden files'],[u.dirs,'directories'],[u.files,'user files']].forEach(function(x){if(x[0][0])L.push(b(x[0][1],'in '+x[0][0]+' '+x[1]))}); /* a kind there is none of is left out (CHKDSK's REPORT) */
  P.say(L.concat([b(u.free,'available on disk'),'','    655360 bytes total memory','    590656 bytes free','']));
});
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
    var sw=switches(args(w));
    P.say(['','WARNING, ALL DATA ON NON-REMOVABLE DISK','DRIVE C: WILL BE LOST!']);
    P.ask('Proceed with Format (Y/N)?',function(line){
      if(/^y/i.test((line||'').trim()))formatC(/s/.test(sw));
    });
    return;
  }
  P.typeLine('Invalid drive specification');
});
/* FORMAT C: itself. It reads every track, head by head, showing where it is in one line that it writes over (a CR
   before each), then writes a new FAT and an empty root directory: only then is what was on the disk gone, so a ^C
   on the way leaves it all there. /S copies the system after; then the label, and the disk's space */
var CYLS=615,HEADS=4,SYSFILES=[['io.sys',22100,true],['msdos.sys',30159,true],['command.com',25276,false]];
function formatC(sys){
  var line=null,keep=sys&&SYSFILES.map(function(f){var n=P.find('/'+f[0],true);return n&&n.type==='f'?n.date:null}); /* /S: the system as it was read in first, with its dates */
  if(keep&&keep.indexOf(null)>=0){P.typeLine('Cannot find System Files');return} /* FORMAT message 0018 */
  P.typeLine('');
  P.typeLine('Head: 0 Cylinder:   0','',null,{open:!P.piped()});
  P.queue(function(){
    var out=document.getElementById('out'),l=out&&out.lastElementChild,t=l&&l.firstChild;
    if(!t||t.nodeType!==3||t.data!=='Head: 0 Cylinder:   0')return; /* not on the glass (a pipe, a file): no counting to see */
    line=t;
    return new Promise(function(res){
      var c=0;
      (function step(){
        if(!t.parentNode){res();return}
        c=Math.min(CYLS-1,c+5);
        t.data='Head: '+(c%HEADS)+' Cylinder: '+String(c).padStart(3);
        if(c>=CYLS-1){t.data='Head: '+(HEADS-1)+' Cylinder: '+String(CYLS-1).padStart(3);setTimeout(res,30);return}
        setTimeout(step,25);
      })();
    });
  });
  P.queue(function(){
    if(line&&line.parentNode)line.data=''; /* Format complete goes over it (FORMAT message 0004 starts with a CR) */
    wipe();
    if(sys)SYSFILES.forEach(function(f,i){P.put('/'+f[0],'f',{bin:true,size:f[1],hidden:f[2],date:keep[i],owner:P.st.user})});
  });
  P.typeLine('Format complete');
  if(sys)P.typeLine('System transferred');
  (function name(){ /* up to eleven characters, those a file name may have, and spaces */
    P.ask('Volume label (11 characters, ENTER for none)? ',function(l){
      l=(l||'').replace(/\s+$/,'').toUpperCase();
      if(/[*?\/\\|.,;:+=<>\[\]"\u0000-\u001f]/.test(l)){P.typeLine('Invalid characters in volume label');name();return}
      setLabel(l.slice(0,11));
      var used=sys?SYSFILES.reduce(function(t,f){return t+clusters(f[1])},0):0,b=function(n,x){return String(n).padStart(10)+' bytes '+x};
      P.say(['',b(TOTAL,'total disk space')].concat(used?[b(used,'used by system')]:[],[b(TOTAL-used,'available on disk'),'']));
    });
  })();
}
function wipe(){ /* every file and directory on C: gone; the devices are not on the disk */
  Object.keys(P.root.kids).forEach(function(k){if(!P.root.kids[k].dev)delete P.root.kids[k]});
  P.st.cwd='/';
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
      if(n.prot){P.typeLine('Access denied - '+x.toUpperCase());return}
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
cmd(['term'],'terminal program for the modem',function(){
  var on=['.'].concat((P.env.PATH||'').split(';')).some(function(d){ /* TERM.EXE, here or on the PATH, typed as term or term.exe; by its path, see P.fallback */
    return d.trim()&&isFile(d.trim().replace(/[\\\/]+$/,'')+'\\term.exe');
  });
  if(!on){P.typeLine('Bad command or file name');return}
  term();
});
function isFile(p){var n=P.find(p,true);return !!n&&n.type!=='d'}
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
ext(['label'],'label.com',function(){P.say([volLine().slice(1),'','Volume label (11 characters, ENTER for none)? '])});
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
      if(x.n.prot||!put1(x.n,at)){P.typeLine('Access denied');break}
      count++;
    }
    P.typeLine(String(count).padStart(9)+' File(s) copied');
  }
});
function mkdirs(abs){ /* the target's directories, made as XCOPY needs them */
  var n=P.find(abs,true);
  if(n)return n.type==='d';
  if(!P.canWrite(abs))return false;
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
ext(['sys'],'sys.com',function(a,raw,w){ /* IO.SYS, MSDOS.SYS and COMMAND.COM from the current drive to another */
  var N=names(args(w)),d=(N[0]||'').toUpperCase();
  if(N.length!==1||!/^[A-Z]:$/.test(d)){P.typeLine('Invalid parameter');return}
  if(d==='C:'){P.typeLine('Cannot specify default drive');return}
  if(floppy(d))return;
  P.typeLine('Invalid drive specification');
});
/* FDISK and DEBUG are programs of some size, read in when first run (fdisk.js; x86.js and debug.js) */
function later(files,then){
  var ok=false;
  P.queue(function(){return P.load(files).then(function(x){ok=x})});
  P.queue(function(){if(!ok){P.typeLine('Program too big to fit in memory');return}then()});
}
ext(['fdisk'],'fdisk.com',function(){later(['fdisk.js'],function(){P.dos.fdisk()})});
ext(['debug'],'debug.com',function(a,raw,w){later(['x86.js','debug.js'],function(){P.dos.debug(names(args(w)),rest(raw))})});
P.dos.restart=function(){location.reload()}; /* FDISK's restart: a reload is a reboot here */
/* ZORK\ZORK1 reaches here as ZORK with \ZORK1 after it (the zork joke in ../shared/zork.js): any path that is not a
   program on the disk is not found */
P.command({names:['zork'],hidden:true,noHelpFlag:true,run:function(a,raw,w){
  if(/^[\\\/]/.test(w[1]||'')){if(!P.fallback('zork'+w[1],raw,a))P.typeLine(P.profile.notFound);return}
  P.typeLine('At your service!');
}});

/* not a command: a drive letter, or a program or batch file on disk */
P.fallback=function(word,raw){
  var w=word.toLowerCase();
  if(/^[a-z]:$/.test(w)){
    if(w==='c:')return true;
    if(w==='a:'||w==='b:'){notReady(w.charAt(0).toUpperCase());return true}
    P.typeLine('Invalid drive specification');
    return true;
  }
  var z=/^(?:.*[\\\/])?(zork[123])(?:\.com)?$/.exec(w),zn=z&&P.find(w.replace(/\.com$/,'')+'.com',true); /* in C:\ZORK, or by its path */
  if(zn&&P.pathOf(zn)==='/zork/'+z[1]+'.com'){
    if(P.find('/zork/'+z[1]+'.dat',true))P.zork.play(z[1]);
    else P.typeLine('File not found');
    return true;
  }
  if(/[:\\\/]term(?:\.exe)?$/.test(w)&&P.has(P.cmds,'term')&&isFile(w.replace(/\.exe$/,'')+'.exe')){term();return true} /* TERM.EXE by its path, C:\COMM\TERM */
  var n=P.find(w.replace(/\.(bat|com|exe)$/,'')+'.bat',true);
  if(n&&n.body){
    P.text(n).forEach(function(l){
      var quiet=l.charAt(0)==='@',t=quiet?l.slice(1):l;
      P.queue(function(){
        if(!quiet&&echoOn)P.typeLine(currentPrompt()+t);
        P.runScript([t]);
      });
    });
    return true;
  }
  return false;
};

})(window.Phosphor);
