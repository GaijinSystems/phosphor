/* PHOSPHOR-9 terminal: machine "cpm-1982", what a transient program finds when the CCP has loaded it at 0100H: the
   64K of memory of a 64K CP/M 2.2 (CCP at E400H, BDOS at EC00H, BIOS at FA00H, as MOVCPM 64 places them), page
   zero, and the BDOS and BIOS calls, answered here for the console and drive A's files. The words and the ways are
   those of DRI's BDOS (OS3BDOS.ASM): "Bdos Err On A: File R/O" and a key to reboot, CTRL-C first on a line to
   reboot, a read of a line echoing only its carriage return, tabs to every eighth column. The disk is a 486K one of
   2K blocks (EXM 1) with 128 directory entries; drive B's disk cannot be read, and there is no C to P.
   P.cpm80.run(o, E) runs a program: o.bytes, its .COM file; o.tail, the command line after its name. E, from
   commands.js: mem (the 64K, which stays as programs leave it), user(), bytes(n) and store(n, s) (a file's bytes),
   free() (K left), warm() (a warm boot has reloaded the CCP), and cold (true until the system is first put in).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var CCP=0xE400,BDOSE=0xEC06,BIOS=0xFA00,TRAPS=0xFA40,RETCCP=0xEB5F,STACK=0xEBAB,TPA=0x100; /* RETCCP: after the CCP's call tran; STACK: the CCP's own */
var DPB=0xFA60,DPH=0xFA70,ALV=0xFA80,DIRBUF=0xFAA0,CSV=0xFB20;
var EXM=1,DSM=242,DRM=127,SLICE=50000;
var M,T=new Uint8Array(65536),cpu,E,st=null;
function system(A){ /* the system as the cold start loader brings it in: the CCP and BDOS, the BIOS's jump table, the disk's parameters */
  A.fill(0,CCP);
  var s=P.cpmDri.system;
  for(var i=0;i<s.length;i++)A[CCP+i]=s.charCodeAt(i);
  for(i=0;i<17;i++){A[BIOS+3*i]=0xC3;A[BIOS+3*i+1]=(TRAPS+i)&255;A[BIOS+3*i+2]=(TRAPS+i)>>8;A[TRAPS+i]=0xC9}
  [52,0,4,15,EXM,DSM&255,DSM>>8,DRM,0,0xC0,0,32,0,2,0].forEach(function(b,i){A[DPB+i]=b}); /* SPT BSH BLM EXM DSM DRM AL0 AL1 CKS OFF */
  [0,0,0,0,0,0,0,0,DIRBUF&255,DIRBUF>>8,DPB&255,DPB>>8,CSV&255,CSV>>8,ALV&255,ALV>>8].forEach(function(b,i){A[DPH+i]=b});
}
function cold(){ /* what the cold start loader leaves: the system, page zero */
  system(M);
  for(var i=0;i<17;i++)T[TRAPS+i]=1;
  T[BDOSE]=1;T[RETCCP]=1;
  page0();M[3]=0;M[4]=0;
  E.cold=false;
}
/* The system tracks, as SYSGEN reads them into memory at 0900H and writes them back: 52 records, the cold start loader
   in the first, then the CCP and BDOS (44 records, for E400H), then the BIOS (7, for FA00H). The loader's own code is
   not kept here: its record is made up, the same each time, as a program's bytes are when only its size is kept */
var LOADER=1,SYSRECS=44,BIOSRECS=7,IMAGE=null;
function image(){
  if(IMAGE)return IMAGE;
  var A=new Uint8Array(65536),s='',h=0x43504d32,i;
  system(A);
  for(i=0;i<128;i++){h=(h*1103515245+12345)>>>0;s+=String.fromCharCode((h>>>16)&255)}
  for(i=0;i<(SYSRECS+BIOSRECS)*128;i++)s+=String.fromCharCode(A[CCP+i]);
  return IMAGE=s;
}
function damage(img){ /* what of a system image is not the system: the loader, the CCP and BDOS, the BIOS */
  var I=image();
  function part(a,n){return !!img&&img.substr(a*128,n*128)!==I.substr(a*128,n*128)}
  return {loader:part(0,LOADER),ccp:part(LOADER,SYSRECS),bios:part(LOADER+SYSRECS,BIOSRECS)};
}
function page0(){M[0]=0xC3;M[1]=(BIOS+3)&255;M[2]=(BIOS+3)>>8;M[5]=0xC3;M[6]=BDOSE&255;M[7]=BDOSE>>8} /* what a warm boot puts back: JMP WBOOT, JMP BDOS */

/* ---------- the console: what the program sends, as lines on the glass ---------- */
function Con(){this.cur='';this.pos=0;this.shown=0;this.col=0;this.swallow=false;this.idle=0}
Con.prototype.out=function(ch){ /* one character as the BIOS's CONOUT gets it */
  ch&=127;this.idle=0;
  if(ch===10){if(this.swallow){this.swallow=false;this.col=0;return}this.line();this.col=0;return}
  if(ch===13){this.pos=0;return} /* the carriage goes back; the BDOS's column does not (OS3BDOS.ASM compout) */
  this.swallow=false;
  if(ch===8){if(this.pos>0)this.pos--;if(this.col>0)this.col--;return}
  if(ch<32||ch===127)return;
  var c=String.fromCharCode(ch);
  if(this.pos<this.shown)this.pos=this.shown; /* what is on the glass already stays */
  this.cur=this.cur.slice(0,this.pos)+c+this.cur.slice(this.pos+1);this.pos++;this.col++;
};
Con.prototype.tab=function(ch){ /* the BDOS's tabout: a tab is blanks to the next eighth column */
  if((ch&127)===9){do this.out(32);while(this.col&7);return}
  this.out(ch);
};
Con.prototype.line=function(){P.typeLine(this.cur.slice(this.shown));this.cur='';this.pos=0;this.shown=0};
Con.prototype.open=function(){ /* what the line has so far goes up now, the rest to follow in it */
  if(this.cur.length>this.shown){P.typeLine(this.cur.slice(this.shown),null,null,{open:true});this.shown=this.cur.length;this.pos=this.cur.length}
};
Con.prototype.read=function(n){this.cur='';this.pos=0;this.shown=0;this.col+=n;this.swallow=true}; /* after a line typed: RETURN took the glass down a line, and echoed only CR */
Con.prototype.key=function(ch){ /* after a key typed and echoed: the next output goes on in the same line */
  P.joinLast();
  if(ch>=32&&ch<127){this.cur+=String.fromCharCode(ch);this.col++}
  this.shown=this.pos=this.cur.length;
};

/* ---------- the directory ---------- */
function user(){return st.user}
function nodes(){return Object.keys(P.root.kids).filter(function(k){var n=P.root.kids[k];return n.type!=='d'&&k.charAt(0)!=='.'}).map(function(k){return P.root.kids[k]})}
function name11(n){return P.fcb.name11(n.name)} /* a node's eleven-byte name (fcb.js) */
function recs(n){ /* a program file kept only by its size counts by its size, not by bytes made up to fill it */
  if(!st.w.has(n)&&n.bin&&!E.hasBytes(n))return Math.ceil((P.fsize(n)||0)/128);
  return Math.ceil(data(n).length/128);
}
function data(n){ /* the file's bytes as this program sees them: what it has written, else the disk's */
  if(st.w.has(n))return st.w.get(n);
  if(!st.r.has(n))st.r.set(n,E.bytes(n));
  return st.r.get(n);
}
function dirty(n){st.dir=null;if(n)st.r.delete(n)}
function directory(){ /* every entry, as 32 bytes, in directory order: a file has one for each 32K (two 16K extents, EXM 1) */
  if(st.dir)return st.dir;
  var D=[],blk=2;
  nodes().forEach(function(n){
    var R=recs(n),N=Math.max(1,Math.ceil(R/256)),nm=name11(n);
    for(var i=0;i<N;i++){
      var r=Math.min(256,R-256*i),last=r?(r-1)>>7:0,le=2*i+last,e=new Uint8Array(32);
      e[0]=n.user||0;
      for(var j=0;j<11;j++)e[1+j]=nm.charCodeAt(j);
      if(n.ro)e[9]|=128;
      e[12]=le&31;e[14]=le>>5;e[15]=r?r-128*last:0;
      for(j=0;j<Math.ceil(r/16);j++)e[16+j]=blk++;
      D.push({n:n,e:e,i:i});
    }
  });
  return st.dir=D;
}
function fcbName(a){var s='';for(var i=1;i<12;i++)s+=String.fromCharCode(M[a+i]&127);return s}
function fits(pat,nm){for(var i=0;i<11;i++){var c=pat.charAt(i);if(c!=='?'&&c!==nm.charAt(i))return false}return true}
function keyOf(nm){var b=nm.slice(0,8).trim().toLowerCase(),t=nm.slice(8).trim().toLowerCase();return t?b+'.'+t:b}
function find(a,wild){ /* the files in this user area an FCB names; wild: ? matches anything */
  var nm=fcbName(a);
  if(!wild&&nm.indexOf('?')>=0)wild=true;
  return nodes().filter(function(n){return (n.user||0)===user()&&(wild?fits(nm,name11(n)):name11(n)===nm)});
}
function used(){ /* blocks in use, the directory's two too */
  return directory().reduce(function(t,x){return t+Math.ceil(Math.min(256,recs(x.n)-256*x.i)/16)},2);
}

/* ---------- the BDOS ---------- */
function drive(a){ /* the FCB's drive: 0 the current one, 1 A, 2 B, ...; false when it fails */
  var d=M[a];if(d===63)return true;
  if(d===0)d=st.disk+1;
  if(d===1)return true;
  err(String.fromCharCode(64+d),d===2?'Bad Sector':'Select');
  return false;
}
function err(d,why){ /* errflg: a new line, the message, a key (not echoed). A bad sector is ignored at any key but CTRL-C, and
  the call goes on as if the disk had nothing on it; the others, and CTRL-C, reboot (OS3BDOS.ASM, badsec, selerr, rodisk) */
  st.con.out(13);st.con.out(10);
  ('Bdos Err On '+d+': '+why).split('').forEach(function(c){st.con.out(c.charCodeAt(0))});
  var ign=st.ign;
  st.wait=function(){waitKey(function(k){if(why==='Bad Sector'&&k!==3)ret(ign);else cpu.pc=0},false)};
}
function pos(a){return ((M[a+14]&63)*32+(M[a+12]&31))*128+M[a+32]}
function seek(a,rec,R){ /* the FCB set to record rec: extent, module, current record, and the records in that extent */
  var le=rec>>7;M[a+12]=le&31;M[a+14]=(M[a+14]&128)|le>>5;M[a+32]=rec&127;
  M[a+15]=Math.max(0,Math.min(128,R-le*128));
}
function one(a){var F=find(a);return F[0]}
function rec(n,r){var d=data(n),s=d.substr(r*128,128);while(s.length<128)s+='\u001a';return s}
function toDma(s){for(var i=0;i<128;i++)M[(st.dma+i)&65535]=s.charCodeAt(i)}
function fromDma(){var s='';for(var i=0;i<128;i++)s+=String.fromCharCode(M[(st.dma+i)&65535]);return s}
function put(n,r,s){ /* record r of the file being written */
  var d=data(n);
  while(d.length<r*128)d+='\u0000';
  d=d.slice(0,r*128)+s+d.slice(r*128+128);
  st.w.set(n,d);st.dir=null;
}
function writable(n){if(n.ro||!P.mayAlter(n)){err('A','File R/O');return false}return true}
function roomFor(n,r){ /* would writing record r of n need a block more than the disk has */
  var R=recs(n);if(r<R)return true;
  var more=Math.ceil((r+1)/16)-Math.ceil(R/16);
  return used()+more<=DSM+1;
}
function search(next){
  if(!next){
    var a=st.de,q=M[a]===63;
    st.sq={pat:fcbName(a),all:q,ex:M[a+12],at:0};
  }
  var S=st.sq;if(!S)return 255;
  var D=directory();
  for(;S.at<D.length;S.at++){
    var x=D[S.at],e=x.e,nm='';
    for(var i=1;i<12;i++)nm+=String.fromCharCode(e[i]&127);
    if(!S.all){
      if(e[0]!==user()||!fits(S.pat,nm))continue;
      if(S.ex!==63&&((e[12]&~EXM&31)!==(S.ex&~EXM&31)))continue;
    }
    var at=S.at++,b=at&~3;
    for(var k=0;k<4;k++){var y=D[b+k];for(var j=0;j<32;j++)M[(st.dma+k*32+j)&65535]=y?y.e[j]:0xE5}
    return at&3;
  }
  st.sq=null;return 255;
}
function open(a){
  if(!drive(a))return 0;
  var n=one(a);if(!n||n.prot)return 255;
  var R=recs(n),le=(M[a+14]&63)*32+(M[a+12]&31),N=Math.max(1,Math.ceil(R/256));
  if((le>>1)>=N)return 255;
  var D=directory(),x=D.filter(function(d){return d.n===n&&d.i===le>>1})[0],nm=name11(n);
  for(var i=0;i<11;i++)M[a+1+i]=x?x.e[1+i]:nm.charCodeAt(i);
  M[a+13]=0;M[a+14]|=128;M[a+15]=Math.max(0,Math.min(128,R-le*128)); /* the high bit of the module byte: not written to since it was opened */
  for(i=0;i<16;i++)M[a+16+i]=x?x.e[16+i]:0;
  return D.indexOf(x)&3;
}
function make(a){
  if(!drive(a))return 0;
  var nm=fcbName(a),k=keyOf(nm),o=P.root.kids[k];
  if(nm.indexOf('?')>=0||/[\/\\]/.test(k)||!k)return 255;
  if(o&&(o.type==='d'||o.prot||(o.user||0)!==user()))return 255; /* one name, one file here: another user area's has it */
  if(o&&!writable(o))return 0;
  if(directory().length>DRM)return 255;
  if(!E.store(k,'',user()))return 255;
  var n=P.root.kids[k];dirty(n);st.w.set(n,'');
  M[a+13]=0;M[a+15]=0;for(var i=0;i<16;i++)M[a+16+i]=0;
  return directory().length-1&3;
}
function close(a){
  if(!drive(a))return 0;
  var n=one(a);if(!n)return 255;
  if(st.w.has(n)){var d=st.w.get(n);st.w.delete(n);E.store(n.name,d,user());dirty(n)}
  else if(!(M[a+14]&128)){ /* not written, but marked as if it were (XSUB does this): the directory takes the FCB's record count */
    var R=recs(n),le=(M[a+14]&63)*32+(M[a+12]&31),r=le*128+Math.min(128,M[a+15]);
    if(le===Math.max(0,(R-1)>>7)&&r<R&&writable(n)){E.store(n.name,data(n).slice(0,r*128),user());dirty(n)}
  }
  return 0;
}
function del(a){
  if(!drive(a))return 0;
  var F=find(a,true);if(!F.length)return 255;
  if(F.some(function(n){return n.ro||!P.mayAlter(n)})){err('A','File R/O');return 0}
  F.forEach(function(n){if(!n.prot||P.wreck.on){delete P.root.kids[n.name];st.w.delete(n);dirty(n)}}); /* the site's locked files too, where the machine may be wrecked */
  return 0;
}
function rename(a){
  if(!drive(a))return 0;
  var n=one(a);if(!n)return 255;
  if(!writable(n))return 0;
  var to=keyOf(fcbName(a+16)),K=P.root.kids;
  if(!to||/[?\/\\]/.test(to)||(K[to]&&K[to]!==n))return 255;
  var o={};Object.keys(K).forEach(function(k){o[k===n.name?to:k]=K[k];delete K[k]}); /* the entry keeps its place */
  n.name=to;Object.assign(K,o);dirty();
  return 0;
}
function readSeq(a){
  if(!drive(a))return 0;
  var n=one(a);if(!n)return 9;
  var r=pos(a),R=recs(n);
  if(r>=R)return 1;
  toDma(rec(n,r));next(a,r,R);
  return 0;
}
function next(a,r,R){ /* past record r: after an extent's last, its current record is 128, and the next read or write moves on */
  if((r&127)===127){seek(a,r,R);M[a+32]=128}
  else seek(a,r+1,R);
}
function writeSeq(a){
  if(!drive(a))return 0;
  var n=one(a);if(!n)return 9;
  if(!writable(n))return 0;
  var r=pos(a);
  if(!roomFor(n,r))return 2;
  put(n,r,fromDma());next(a,r,recs(n));
  return 0;
}
function randomRec(a){return M[a+33]|M[a+34]<<8|M[a+35]<<16}
function readRand(a){
  if(!drive(a))return 0;
  var n=one(a);if(!n)return 9;
  var r=randomRec(a);if(r>65535)return 6;
  var R=recs(n);seek(a,r,R);
  if(r>=R)return (r>>8)>=Math.max(1,Math.ceil(R/256))?4:1;
  toDma(rec(n,r));
  return 0;
}
function writeRand(a){
  if(!drive(a))return 0;
  var n=one(a);if(!n)return 9;
  if(!writable(n))return 0;
  var r=randomRec(a);if(r>65535)return 6;
  if(!roomFor(n,r))return 2;
  put(n,r,fromDma());seek(a,r,recs(n));
  return 0;
}
function size(a){var n=one(a);if(!n)return 255;var R=recs(n);M[a+33]=R&255;M[a+34]=R>>8&255;M[a+35]=R>>16;return 0}
function alv(){ /* the allocation vector: a bit for each block in use, the directory's first */
  var u=used();
  for(var i=0;i<31;i++){var b=0;for(var j=0;j<8;j++)if(i*8+j<u)b|=128>>j;M[ALV+i]=b}
  return ALV;
}
function dollar(){return nodes().some(function(n){return (n.user||0)===user()&&n.name.charAt(0)==='$'})} /* initialize: a $ file in this user area */
function bdos(){
  var c=cpu.R[1],de=cpu.R[2]<<8|cpu.R[3],e=cpu.R[3],r=0,con=st.con;
  st.de=de;st.ign=c===14?0:255; /* what a call that met a bad sector, ignored, gives back */
  if(c!==11&&c!==6)st.polls=0;
  switch(c){
    case 0:cpu.pc=0;return; /* system reset: the warm boot */
    case 1:return conIn(true);
    case 2:con.tab(e);break;
    case 3:r=26;break; /* the reader: nothing there but the end of a file */
    case 4:case 5:break; /* punch, list: nothing is plugged in */
    case 6:
      if(e===255){if(st.kb===null&&++st.polls<=200){r=0;break}return conIn(false)} /* no key yet, unless it asks and asks: then it waits for one */
      if(e===254){r=poll();if(r==='wait')return r;break}
      con.out(e);break;
    case 7:r=M[3];break;
    case 8:M[3]=e;break;
    case 9:for(var i=de,k=0;M[i]!==36&&k<65536;i=(i+1)&65535,k++)con.tab(M[i]);break;
    case 10:return readBuf(de);
    case 11:r=poll();if(r==='wait')return r;break;
    case 12:setHL(0x22);return; /* version 2.2 */
    case 13:st.dma=0x80;st.sq=null;st.disk=0;r=dollar()?255:0;break;
    case 14:e&=15;if(e===1){st.disk=1;err('B','Bad Sector')}else if(e)err(String.fromCharCode(65+e),'Select');else st.disk=0;break; /* B is selected, but its directory cannot be read */
    case 15:r=open(de);break;
    case 16:r=close(de);break;
    case 17:r=drive(de)?search(false):0;break;
    case 18:r=search(true);break;
    case 19:r=del(de);break;
    case 20:r=readSeq(de);break;
    case 21:r=writeSeq(de);break;
    case 22:r=make(de);break;
    case 23:r=rename(de);break;
    case 24:setHL(1);return;
    case 25:r=st.disk;break;
    case 26:st.dma=de;break;
    case 27:setHL(alv());return;
    case 28:case 37:break;
    case 29:setHL(0);return;
    case 30:if(drive(de)){var F=find(de,true);if(!F.length)r=255;else F.forEach(function(n){if(M[de+9]&128)n.ro=true;else delete n.ro});dirty()}break; /* only R/O: DIR here shows SYS files too */
    case 31:setHL(DPB);return;
    case 32:if(e===255)r=user();else st.user=e&15;break;
    case 33:r=readRand(de);break;
    case 34:case 40:r=writeRand(de);break;
    case 35:r=size(de);break;
    case 36:var p=pos(de);M[de+33]=p&255;M[de+34]=p>>8;M[de+35]=0;break;
  }
  if(st.wait)return 'wait';
  ret(r);
}
function setHL(v){cpu.R[4]=v>>8;cpu.R[5]=v&255;cpu.R[7]=v&255;cpu.R[0]=v>>8;cpu.pc=cpu.pop()} /* the BDOS returns HL, and A=L, B=H */
function ret(v){setHL(v&255)}
function poll(){ /* is a key waiting: no, unless the program asks and asks with nothing else to do, which is waiting for one */
  if(st.kb!==null)return 255;
  if(++st.polls<=200)return 0;
  st.wait=function(){waitKey(function(k){st.kb=k;ret(255)},false)};
  return 'wait';
}
function conIn(echo){ /* a key: BDOS function 1 (echoed), 6 (not), or the BIOS's CONIN */
  st.polls=0;
  if(st.kb!==null){var k=st.kb;st.kb=null;if(echo&&(k>=32||k===13||k===10||k===9||k===8))st.con.tab(k);ret(k);return}
  st.wait=function(){waitKey(function(k){ret(k)},echo)};
  return 'wait';
}
function waitKey(then,echo){ /* the program waits for a key, which the terminal does not echo: the glass shows it only where the BDOS echoes it (function 1) */
  var k;
  st.con.open();
  P.queue(function(){return P.readKey('',false,true).then(function(x){k=x})});
  P.queue(function(){
    var b=k==='Enter'?13:k==='C-c'?3:(k||'').charCodeAt(0)&127;
    st.con.key(-1);if(echo&&(b>=32||b===13||b===10||b===9||b===8))st.con.tab(b); /* function 1's echo goes out through CONOUT, as the BDOS's does */
    then(b);exec();
  });
}
function readBuf(de){ /* function 10: a line, edited as the terminal edits it. CTRL-Z ends it as a character of its own */
  var max=M[de],l;
  st.con.open();
  st.wait=function(){
    P.queue(function(){return P.readLine('').then(function(x){l=x})});
    P.queue(function(){
      if(l===null)l='\u001a';
      var s=l.slice(0,max);
      M[(de+1)&65535]=s.length;
      for(var i=0;i<s.length;i++)M[(de+2+i)&65535]=s.charCodeAt(i)&127;
      st.con.read(s.length);ret(0);exec();
    });
  };
  return 'wait';
}
function bios(f){
  var con=st.con,R=cpu.R;
  switch(f){
    case 0:case 1:page0();return 'warm'; /* BOOT, WBOOT: the CCP and BDOS again, and page zero */
    case 2:var r=poll();if(r==='wait')return r;R[7]=r;break;
    case 3:st.polls=0;if(st.kb!==null){R[7]=st.kb;st.kb=null;break}st.wait=function(){waitKey(function(k){R[7]=k;cpu.pc=cpu.pop()},false)};return 'wait';
    case 4:con.out(R[1]);break;
    case 7:R[7]=26;break;
    case 8:io.trk=0;break; /* HOME */
    case 9:io.dsk=R[1];var d=R[1]===0?DPH:0;R[4]=d>>8;R[5]=d&255;break;
    case 10:io.trk=R[0]<<8|R[1];break;
    case 11:io.sec=R[0]<<8|R[1];break;
    case 12:io.dma=R[0]<<8|R[1];break;
    case 13:R[7]=raw(false);break;
    case 14:R[7]=raw(true);break;
    case 15:R[7]=255;break;
    case 16:R[4]=R[0];R[5]=R[1];break;
  }
  cpu.pc=cpu.pop();
}
/* ---------- the disk itself, a sector at a time, through the BIOS ----------
   Drive A as the BIOS reads and writes it: 77 tracks of 52 sectors of 128 bytes, numbered from 0 (SECTRAN gives the
   sector back as it is). Tracks 0 and 1 are the system's (OFF 2): the system image SYSGEN writes is the first 52
   sectors. Track 2 begins the directory, 32 sectors of four entries; the 2K blocks follow from block 0, the
   directory's two first. A sector no file has is as the disk was formatted, E5H throughout. Writing goes straight
   onto the disk, whatever a file's R/O says: over the system, the next start loads what is there; over a directory
   entry, the file it was is gone (an entry made up by hand is not taken in here); over a file's block, the file
   has those bytes */
var io={dsk:0,trk:0,sec:0,dma:0x80},E5=String.fromCharCode(0xE5);
function blank(n){var s='';while(s.length<n)s+=E5;return s}
function tracks(){return E.tracks()||image()+blank(52*128)}
function dirEntry(D,i){var x=D[i],s='';if(!x)return blank(32);for(var j=0;j<32;j++)s+=String.fromCharCode(x.e[j]);return s}
function whereIs(b){ /* block b: the file and its record there, or null */
  var D=directory();
  for(var i=0;i<D.length;i++){var j=Array.prototype.indexOf.call(D[i].e.subarray(16),b);if(b>1&&j>=0)return {n:D[i].n,r:D[i].i*256+j*16}}
  return null;
}
function raw(write){
  if(io.dsk!==0||io.trk>76||io.sec>51)return 1;
  var r=io.trk*52+io.sec,s='',i;
  if(write)for(i=0;i<128;i++)s+=String.fromCharCode(M[(io.dma+i)&65535]);
  if(r<104){ /* the system tracks */
    var t=tracks();
    if(write)E.setTracks(t.slice(0,r*128)+s+t.slice(r*128+128));
    else s=t.substr(r*128,128);
  }
  else if(r<136){ /* the directory */
    var D=directory(),gone=[];
    for(i=0;i<4;i++){
      var k=(r-104)*4+i,was=dirEntry(D,k);
      if(write&&D[k]&&s.substr(i*32,32)!==was&&gone.indexOf(D[k].n)<0)gone.push(D[k].n);
      if(!write)s+=was;
    }
    gone.forEach(function(n){if(P.root.kids[n.name]===n)delete P.root.kids[n.name];st.w.delete(n);dirty(n)});
  }
  else{ /* a block */
    var b=(r-104)>>4,at=whereIs(b),fr=at&&at.r+((r-104)&15);
    if(at&&fr<recs(at.n)&&!at.n.prot){
      if(write){
        if(st.w.has(at.n))put(at.n,fr,s);
        else{
          var d=data(at.n),ro=at.n.ro;
          d=d.slice(0,fr*128)+s+d.slice(fr*128+128);
          delete at.n.ro;E.store(at.n.name,d,at.n.user||0);if(ro)at.n.ro=true;dirty(at.n);
        }
      }
      else s=rec(at.n,fr);
    }
    else if(!write)s=blank(128);
  }
  if(!write)for(i=0;i<128;i++)M[(io.dma+i)&65535]=s.charCodeAt(i);
  return 0;
}
function exec(){ /* run until the program needs the world, ends, or has had its share of time */
  if(!st||st.done)return;
  var t0=Date.now();
  for(var n=0;n<40&&Date.now()-t0<25;){ /* a share of time, counted in slices too: a clock that stands still while code runs cannot hold it */
    if(!cpu.run(SLICE)){if(cpu.halted)break;n++;continue} /* HLT: nothing will ever interrupt it */
    var pc=cpu.pc,w;
    if(pc===RETCCP){end(false);return}
    if(pc===BDOSE)w=bdos();
    else{w=bios(pc-TRAPS);if(w==='warm'){end(true);return}}
    if(w==='wait'){var f=st.wait;st.wait=null;f();return}
  }
  st.con.open();
  P.queue(function(){return P.sleep(cpu.halted?200:0)});
  P.queue(exec);
}
function end(warm){ /* back to the CCP, which starts a new line for its prompt */
  st.done=true;
  if(!st.quiet||st.con.cur){st.con.out(13);st.con.out(10)}
  if(warm)E.warm();
}
P.cpm80={
  image:image,damage:damage, /* the system image SYSGEN puts on the system tracks, and what of one is not it */
  run:function(o,env){ /* the CCP's userfunc: the file into memory at 0100H, the FCBs and the command tail, then call 0100H */
    prepare(env);
    var b=o.bytes;
    if(TPA+b.length>CCP){P.typeLine('BAD LOAD');return}
    for(var i=0;i<b.length;i++)M[TPA+i]=b.charCodeAt(i);
    setup(o.tail.toUpperCase());
    M[4]=E.user()<<4;
    cpu.sp=STACK;cpu.push(RETCCP);
    go(TPA,false);
  },
  warm:function(env){ /* a program that is not 8080 code here (PIP, STAT, ED ...) has ended, as they all do, with a jump to 0: through
    whatever a resident program such as XSUB has put there */
    prepare(env);
    if(M[0]===0xC3&&(M[1]|M[2]<<8)===BIOS+3){E.warm();return}
    cpu.sp=STACK;go(0,true);
  }
};
function prepare(env){E=env;M=E.mem;if(!cpu)cpu=P.i8080(M,T);if(E.cold||!T[BDOSE])cold()}
function go(pc,quiet){
  var me=st={con:new Con(),user:E.user(),dma:0x80,disk:0,w:new Map(),r:new Map(),dir:null,sq:null,polls:0,kb:null,wait:null,done:false,quiet:quiet};
  cpu.halted=false;cpu.pc=pc;
  exec();
  P.queue(function(){ /* CTRL-C, which stops anything here: a warm boot, as the program's own jump to 0 would be */
    if(me.done||st!==me)return;
    me.con=new Con();me.con.swallow=true;me.wait=null;cpu.halted=false;cpu.pc=0;
    exec();
  },true);
}
function setup(tail){ /* the CCP's fillfcb for the two names after the command, and the rest of the line at 0080H (OS2CCP.ASM) */
  var at={i:0};
  function delim(c){return c===undefined||c===' '||c==='='||c==='_'||c==='.'||c===':'||c===';'||c==='<'||c==='>'}
  function fill(f){
    while(tail.charAt(at.i)===' ')at.i++;
    var d=0;
    if(tail.charAt(at.i+1)===':'&&tail.charAt(at.i)){d=tail.charCodeAt(at.i)-64;at.i+=2}
    M[f]=d&255;
    function field(off,len){
      for(var k=0;k<len;k++){
        var c=tail.charAt(at.i);
        if(!c||delim(c)){M[f+off+k]=32;continue}
        if(c==='*'){M[f+off+k]=63;continue}
        M[f+off+k]=c.charCodeAt(0)&127;at.i++;
      }
      while(tail.charAt(at.i)&&!delim(tail.charAt(at.i)))at.i++;
    }
    field(1,8);
    if(tail.charAt(at.i)==='.'){at.i++;field(9,3)}else for(var k=0;k<3;k++)M[f+9+k]=32;
    M[f+12]=M[f+13]=M[f+14]=0;
  }
  var b=new Uint8Array(36);
  fill(0x5C);for(var i=0;i<16;i++)b[i]=M[0x5C+i];
  fill(0x5C);for(i=0;i<16;i++)b[16+i]=M[0x5C+i]; /* the second name goes into comfcb+16 */
  for(i=0;i<16;i++)M[0x5C+i]=b[i];
  for(i=0;i<16;i++)M[0x6C+i]=b[16+i];
  M[0x7C]=0;
  M[0x80]=Math.min(tail.length,127);
  for(i=0;i<M[0x80];i++)M[0x81+i]=tail.charCodeAt(i)&127;
  M[0x81+M[0x80]]=0;
}
P.setup(function(){}); /* notes the file as loaded */
})(window.Phosphor);
