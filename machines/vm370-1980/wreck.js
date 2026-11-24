/* PHOSPHOR-9 terminal: machine "vm370-1980", the system's own disks damaged and put right again (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What could be done to VM/370 Release 6 from a terminal, and what followed, as the real one did (seen on Release 6 under
   Hercules, the SixPack system, with its MAINT, his links and his disks):
   - CMS accesses the system disk, MAINT 190, as S and read-only, whoever links to it, MAINT too: ERASE there says the disk
     is read/only. With a write link (MAINT's own, or anyone's who has the write password from the directory) it is
     accessed again as another mode, ACCESS 190 Z, and written there. ERASE * * needs a mode number too (ERASE * * Z2).
   - FORMAT of the system disk, accessed as S too: FORMAT ends abnormally as it starts (DMSITP141T), and the disk is as
     it was.
   - ERASE of a module there: the session that erased it still runs it. CMS is a saved system, and its copy of the S-disk's
     directory is still the old one: every later IPL lists the module and fails to read it, "DMSMOD104S ERROR '5' READING
     FILE 'TYPE MODULE' FROM DISK". This lasts, for every user, until the disk is put back.
   - FORMAT 131, MAINT's minidisk of the whole system pack (IBM's starter directory gives him one): CMS formats as far as
     its block numbers reach, over CP's own cylinders. CP runs on from storage, but the next LOGON is refused, "DMKLOG052E
     ERROR IN CP DIRECTORY"; MAINT's CMS cannot read its modules (error 2), IPL CMS says "PAGING I/O ERROR; IPL FAILED"
     and IPL 190 "IPL UNIT ERROR". At the next start the IPL of the pack fails, and nothing comes on the line.
   - nothing in classes B, C, E and G does more: class C alters real storage, gone at the next IPL; ATTACH (class B)
     refuses the pack, CP's own ("DASD 141 CP OWNED" under Hercules), and gives a tape drive.
   - the way back is DDR's, from the dump of VMSRES made when the system was installed (on tape drive 180): DDR as a CMS
     command, or standalone (IPLed from the IPL DDR deck punched to one's reader, or at the console from its card deck),
     the 190's cylinders onto the 190 (RESTORE 017 TO 057 REORDER 000), or at the console the whole pack (RESTORE ALL
     onto 131), and IPL 131.
   - the damage stays on the disks (in this browser, next to the guest's A-disk). Clearing the browser's data for the site
     brings the disks back as they came. */
(function(P){
'use strict';
var V=P.vm=P.vm||{},W=null;
function up(s){return String(s).toUpperCase()}
var SYS=['190','19E']; /* MAINT's disks that everyone's CMS reads: the system disk and the Y-disk */
var S0={},L0={}; /* the files each came with (name -> the file), and its label */
var lost={}; /* modules erased from the system disk while this CMS was up: it still has them */

/* ---------- the system disks' changes, kept ---------- */
function disk(v){return V.disks['MAINT '+v]}
function row(f){return [f.fn,f.ft,f.fm,f.recfm,f.lrecl,f.lines.map(V.text),f.date?f.date.getTime():0,f.bin||0]}
function keep(){ /* what is not as it came: the files gone, and those written */
  var o={};
  SYS.forEach(function(v){
    var d=disk(v),F=S0[v],gone=Object.keys(F).filter(function(k){return d.files[k]!==F[k]});
    var mine=d.list().filter(function(f){return F[d.key(f.fn,f.ft)]!==f}).map(row);
    if(gone.length||mine.length||d.label!==L0[v]||d.unformatted)o[v]={gone:gone,files:mine,label:d.label,raw:!!d.unformatted};
  });
  W.mark({disks:o});
}
function restore(){
  var s=(W.state()||{}).disks;
  if(!s||typeof s!=='object')return;
  SYS.forEach(function(v){
    var x=s[v],d=disk(v);
    if(!x||typeof x!=='object')return;
    (Array.isArray(x.gone)?x.gone:[]).forEach(function(k){if(typeof k==='string')delete d.files[k]});
    (Array.isArray(x.files)?x.files:[]).forEach(function(r){
      if(!Array.isArray(r)||!V.okName(r[0]||'')||!V.okName(r[1]||'')||!Array.isArray(r[5]))return;
      var lines=r[5].filter(function(t){return typeof t==='string'}).map(function(t){return t.slice(0,255)});
      var f=V.file(r[0],r[1],lines,{fm:/^[0-6]$/.test(r[2])?r[2]:'1',recfm:r[3]==='F'?'F':'V',lrecl:Math.min(65535,Math.max(1,+r[4]||80)),date:new Date(+r[6]||P.now().getTime())});
      if(+r[7]>0)f.bin=Math.min(+r[7],9999);
      d.put(f);
    });
    if(typeof x.label==='string'&&/^[A-Z0-9$#@]{0,6}$/.test(x.label))d.label=x.label;
    if(x.raw===true){d.files={};d.unformatted=true} /* no CMS disk there now: what a restore of the wrong cylinders, or a new format of the pack, left */
  });
}
function watch(){ /* a change to either disk is kept as it is made */
  var D=V.Disk.prototype;
  ['put','remove','rename'].forEach(function(m){
    var was=D[m];
    D[m]=function(){
      var sys=this===disk('190')||this===disk('19E'),k=m==='remove'?this.key(arguments[0],arguments[1]):null;
      var r=was.apply(this,arguments);
      if(sys){
        if(m==='remove'&&this===disk('190')&&S0['190'][k])lost[k]=true;
        keep();
      }
      return r;
    };
  });
}
/* ---------- a module the saved system's directory still lists ---------- */
V.unreadable=function(name,ctx){
  if(!name||!V.acc)return 0;
  var k=up(name)+' MODULE',was=S0['190'][k],pack=broken();
  if(!was||was.fm!=='2'||lost[k]&&!pack)return 0; /* not one the system came with, or erased while this CMS was up: still in storage */
  if(disk('190').files[k]===was&&!pack)return 0;
  if(!pack&&V.find(name,'MODULE','*'))return 0; /* a copy of it on a disk accessed */
  /* error 5 for a module erased, as under Hercules; error 2 once the pack under it has been formatted over, as there */
  V.em('DMSMOD104S ERROR \''+(pack?2:5)+'\' READING FILE \''+k+'\' FROM DISK.','err');
  if(ctx&&ctx.typed){P.typeLine('INVALID CMS COMMAND','err');V.unknown=true} /* and no ready message, as for a command unknown */
  return -3;
};

/* ---------- DDR, the DASD dump/restore program ----------
   The same program standalone (IPLed from its card deck, in a virtual machine or on the real one) and as CMS's DDR
   command (CMS Command and Macro Reference, GC20-1818, DDR), as Release 6's gives it under Hercules:
   - the I/O definitions, INPUT and OUTPUT cuu type [volser] [(SKIP nn MODE n REWIND UNLOAD LEAVE], checked as they are
     made: a type that is not DDR's is INVALID OPERAND - type, a device not there or of another type INVALID INPUT OR
     OUTPUT DEFINITION (and that definition is gone). SYSPRINT CONS puts the cylinder map on the terminal; otherwise it
     is printed, and under CMS the printer file is closed at END OF JOB.
   - DUMP, RESTORE and COPY: ALL, or extents cyl1 [TO] [cyl2 [REORDER] [TO] [cyl3]]; with none, ENTER CYLINDER EXTENTS,
     and after an extent ENTER NEXT EXTENT OR NULL LINE, up to a null line. The input is checked first (DMKDDR711R
     VOLID READ IS label [NOT volser], unless the volser given is the one read; DMKDDR716R NO VOL1 LABEL FOUND [FOR
     volser] on a disk never formatted; for RESTORE, DMKDDR717R DATA DUMPED FROM volume TO BE RESTORED TO volser, unless
     the volser given is the one dumped), then the extents, then the output. Each question takes YES, NO (back to
     ENTER:) or REREAD (the message again); anything else is asked again. Then DUMPING, RESTORING or COPYING, the map,
     and END OF DUMP, RESTORE or COPY. A tape with no REWIND or LEAVE is unloaded at the end of a function, and so is a
     file protected one (OUTPUT UNIT IS FILE PROTECTED, whatever its option): in a virtual machine CP then says the
     drive is not ready, and the machine waits for the operator, with CP at the terminal.
   - TYPE and PRINT cyl1 [hh1 [rr1]] [TO cyl2 [hh2 [rr2]]] [(HEX GRAPHIC COUNT]: one record, a track, a cylinder or a
     range, each record's count, data length and data in hexadecimal and EBCDIC, 32 bytes to a line, a line like the one
     before it left out (SUPPRESSED CHARACTERS SAME AS ABOVE ...), with the home address and record zero at each track
     begun. PRINT goes to the printer (PRINTING volume, END OF PRINT; its print chain has no = and prints a dot).
   The function's line names its units, DUMPING   TDISK  IN(2A0)  OUT(181)  ALT(181). Under CMS the replies' messages
   have their DMKDDR numbers; standalone (the IPL DDR deck from the S-disk) they have none, "VOLID READ IS TDISK", and
   COPY checks only the input's label. Messages that end a statement have no number either way: INVALID OPERAND - YES.
   o: {standalone, vm: in a virtual machine (CP is there), read(prompt, then), say(text), dev(cuu): what is there,
   write(out, from, ext): the extents [[c1,c2,c3]] of the device from written to out, done()} */
var DTYPES=['2314','2319','3330','3330-11','3340-35','3340-70','3350','2305-1','2305-2','2400','2420','3420'];
var Q='DO YOU WISH TO CONTINUE?  RESPOND YES NO OR REREAD:';
function hx(n,d){return ('0000000000'+n.toString(16).toUpperCase()).slice(-d)}
function dz(n,d){return ('00000'+n).slice(-d)}
function stamp(t){return P.p2(t.getMonth()+1)+'/'+P.p2(t.getDate())+'/'+P.p2(t.getFullYear()%100)+' AT '+P.p2(t.getHours())+'.'+P.p2(t.getMinutes())+'.'+P.p2(t.getSeconds())}
function ddr(o){
  var io={},T=o.say||function(t,c){P.typeLine(t,c||'')},ids=!o.standalone,checked={},map=[];
  function R(n,t){return (ids?'DMKDDR'+n+'R ':'')+t}
  if(o.standalone)T('ENTER CARD READER ADDRESS OR CONTROL STATEMENTS');
  ask();
  function ask(){o.read('ENTER:',function(l){if(l===null||l===P.INT){ask();return}st(up(l).slice(0,71).trim())})}
  function yes(msg,then,no){ /* a reply: the message, then the question on a line of its own, read on that line */
    T(msg);q();
    function q(){o.read(Q,function(l){l=up(l===null||l===P.INT?'':l).trim();if(l==='YES'){then();return}if(l==='REREAD'){yes(msg,then,no);return}if(l==='NO'){(no||ask)();return}q()})}
  }
  function bad(t){T(t,'err');ask()}
  function st(l){
    var w=l.split(/\s+/).filter(Boolean),k=w[0]||'';
    if(!k){end();return}
    if(/^SY(S(P(R(I(N(T)?)?)?)?)?)?$/.test(k)){io.P=w[1]==='CONS'||w[1]==='CONSOLE'?'CONS':w[1]||'00E';ask();return}
    if(/^IN(P(U(T)?)?)?$/.test(k)||/^OU(T(P(U(T)?)?)?)?$/.test(k)){define(k.charAt(0),l);return}
    var f=/^DU(M(P)?)?$/.test(k)?'DUMP':/^RE(S(T(O(R(E)?)?)?)?)?$/.test(k)?'RESTORE':/^CO(P(Y)?)?$/.test(k)?'COPY':
          /^PR(I(N(T)?)?)?$/.test(k)?'PRINT':/^TY(P(E)?)?$/.test(k)?'TYPE':null;
    if(!f){bad('INVALID OPERAND - '+k);return} /* Release 6: YES at ENTER: -> INVALID OPERAND - YES */
    if(f==='PRINT'||f==='TYPE'){show(f,l.replace(/^\S+\s*/,''));return}
    func(f,w.slice(1));
  }
  function define(s,l){
    var x=l.split('(')[0].split(/\s+/).filter(Boolean),opt=(l.split('(')[1]||'').split(/\s+/).filter(Boolean);
    delete io[s];checked={};
    if(!x[1]||!x[2]){bad('OPERAND MISSING');return}
    if(!/^[0-9A-F]{1,3}$/.test(x[1])){bad('INVALID OPERAND - '+x[1]);return}
    if(DTYPES.indexOf(x[2])<0){bad('INVALID OPERAND - '+x[2]);return} /* Release 6: OUTPUT 181 TAPE -> INVALID OPERAND - TAPE */
    var cuu=('00'+x[1]).slice(-3),d=o.dev(cuu),tape=/^(2400|2420|3420)$/.test(x[2]);
    /* the device must be there, and of the type given: Release 6 under CMS, OUTPUT 2A1 3330 for a 3350 */
    if(!d||(d.kind==='tape')!==tape||!tape&&d.type!==x[2].slice(0,4)){bad('INVALID INPUT OR OUTPUT DEFINITION');return}
    var alt=!tape?null:/^[0-9A-F]{1,3}$/.test(x[3]||'')?('00'+x[3]).slice(-3):cuu;
    io[s]={cuu:cuu,d:d,vol:!tape&&x[3]?x[3]:null,alt:alt,keep:opt.some(function(t){return /^(RE(W(I(N(D)?)?)?)?|LE(A(V(E)?)?)?)$/.test(t)})};
    if(s==='O'&&!tape&&o.release)o.release(cuu); /* under CMS, the output disk is released */
    ask();
  }
  function label(s,then,no){ /* the volume label on a disk checked against the volser given, once a step */
    var x=io[s],v=x.d.label();
    if(checked[s]||x.vol==='SCRATCH'||v&&x.vol===v){checked[s]=true;then();return}
    var ok=function(){checked[s]=true;then()};
    if(!v)yes(R(716,'NO VOL1 LABEL FOUND'+(x.vol?' FOR '+x.vol:'')),ok,no);
    else yes(R(711,'VOLID READ IS '+v+(x.vol?' NOT '+x.vol:'')),ok,no);
  }
  function ready(x){ /* a tape drive with a tape on it; if not, what follows */
    if(x.d.drive&&x.d.drive.tape&&!x.d.drive.out)return true;
    if(o.vm){notReady(x.d.real);return false}
    bad('DMKDDR710A DEV '+x.cuu+' INTERVENTION REQUIRED');return false; /* the real machine's console: not seen */
  }
  function notReady(real){T('Device '+real+' not Ready, CP-Operator notified');o.wait()} /* Release 6 under Hercules */
  function func(f,a){
    var I=io.I,O=io.O,ok=I&&O&&(f==='DUMP'?I.d.kind==='dasd'&&O.d.kind==='tape':f==='RESTORE'?I.d.kind==='tape'&&O.d.kind==='dasd':I.d.kind===O.d.kind);
    if(!ok){bad('INVALID INPUT OR OUTPUT DEFINITION');return} /* Release 6: DUMP ALL with no output, or a disk for output */
    checked={};
    if(I.d.kind==='tape'&&!(I.d.drive&&I.d.drive.dump)){if(ready(I))bad('INVALID INPUT OR OUTPUT DEFINITION');return} /* no tape on the drive: not ready */
    var src=I.d.kind==='tape'?I.d.drive.dump:null;
    if(f==='RESTORE'&&O.d.type!==src.type||f==='COPY'&&O.d.type!==I.d.type){bad('INVALID INPUT OR OUTPUT DEFINITION');return} /* to a disk of the type dumped or copied: not seen */
    if(f==='RESTORE'||f==='COPY'&&I.d.kind==='tape'){if(!ready(I))return}
    var first=function(then){
      if(f==='RESTORE'){
        if(O.vol&&O.vol===src.vol){then();return}
        yes(R(717,'DATA DUMPED FROM '+(ids?src.vol:src.vol.padEnd(6))+' TO BE RESTORED TO'+(O.vol?' '+O.vol:'')),then);return; /* the volser given, not the label */
      }
      if(I.d.kind==='tape'){then();return} /* a tape copied: its header is read as it goes */
      label('I',then);
    };
    first(function(){extents(f,a,function(ext){
      var go=function(){run(f,ext)};
      if(O.d.kind==='dasd'&&(f==='RESTORE'||f==='COPY'&&ids))label('O',go);else go();
    })});
  }
  function extents(f,a,then){ /* ALL, or the cylinders on the statement and after it */
    var I=io.I,last=I.d.kind==='tape'?I.d.drive.dump.cyl-1:I.d.cyl-1,E=[];
    if(a[0]==='ALL'||a[0]==='CPVOL'){then([[0,last,0]]);return}
    if(a.length){if(!add(a))return;more();return}
    T('ENTER CYLINDER EXTENTS');next();
    function next(){o.read('ENTER:',function(l){
      l=up(l===null||l===P.INT?'':l).trim();
      if(!l){if(E.length)then(E);else ask();return}
      if(!add(l.split(/\s+/)))return;
      more();
    })}
    function more(){if(E.length>=20){bad('NUMBER OF EXTENTS EXCEEDS 20');return}T('ENTER NEXT EXTENT OR NULL LINE');next()}
    function add(w){
      var n=w.filter(function(x){return x!=='TO'&&x!=='REORDER'}),bad1=n.filter(function(x){return !/^\d{1,3}$/.test(x)})[0];
      if(bad1!==undefined||!n.length||n.length>3){bad(bad1?'INVALID OPERAND - '+bad1:'OPERAND MISSING');return false}
      var c1=+n[0],c2=n.length>1?+n[1]:c1,c3=n.length>2?+n[2]:c1,p=E[E.length-1];
      if(c2<c1||c2>last||p&&c1<=p[1]){bad('OVERLAPPING OR INVALID EXTENTS');return false}
      if(io.O.d.kind==='dasd'&&c3+c2-c1>io.O.d.cyl-1){bad('OVERLAPPING OR INVALID EXTENTS');return false} /* past the output disk's end: an error, says GC20-1818; which one, not seen */
      E.push([c1,c2,c3]);return true;
    }
  }
  function run(f,ext){
    var I=io.I,O=io.O,src=I.d.kind==='tape'?I.d.drive.dump:null;
    if(f==='DUMP'||f==='COPY'&&O.d.kind==='tape'){
      if(!ready(O))return;
      if(O.d.drive.prot){T('OUTPUT UNIT IS FILE PROTECTED','err');unload(true);return} /* Release 6, a tape with no ring */
    }
    var vol=src?src.vol:I.d.label()||'',u='  IN('+I.cuu+')'+'  OUT('+O.cuu+')'+(f==='COPY'?'':'  ALT('+(f==='DUMP'?O.alt:I.alt)+')');
    T((f==='DUMP'?'DUMPING':f==='RESTORE'?'RESTORING':'COPYING').padEnd(10)+vol+u);
    var n=0;ext.forEach(function(e){n+=e[1]-e[0]+1});
    P.pause(Math.min(6000,600+n*12)); /* the tape moves */
    var to=O.d.kind==='dasd'?O.d.label()||'':'';
    P.queue(function(){
      if(f!=='DUMP')o.write(O.d,I.d,ext);
      var head=f==='DUMP'?'DUMPING DATA  '+stamp(P.now())+'  GMT FROM '+vol:
        f==='RESTORE'?'DATA DUMPED   '+stamp(src.date)+'  GMT FROM '+vol+'  RESTORED TO '+to:
        'COPYING DATA  '+stamp(P.now())+'  GMT FROM '+vol; /* the COPY heading: not seen */
      var rows=ext.map(function(e){var c3=e[2];return '        '+dz(e[0],4)+'      '+dz(e[1],4)+'      '+dz(c3,4)+'      '+dz(c3+e[1]-e[0],4)});
      var end='END OF '+f;
      if(io.P==='CONS')[head,'INPUT CYLINDER EXTENTS      OUTPUT CYLINDER EXTENTS','        START     STOP      START     STOP'].concat(rows).forEach(function(t){T(t)});
      else map=map.concat([head,'','','INPUT CYLINDER EXTENTS      OUTPUT CYLINDER EXTENTS','','        START     STOP      START     STOP'],rows,['','',end]);
      T(end);
      unload(false);
    });
  }
  function unload(prot){ /* at the end of a function: the tapes with no REWIND or LEAVE come off, and a protected one */
    var L=[io.I,io.O].filter(function(x){return x&&x.d.kind==='tape'&&(!x.keep||prot&&x===io.O)}),gone=false;
    L.forEach(function(x){if(x.d.drive&&x.d.drive.tape&&!x.d.drive.out){x.d.drive.out=true;gone=gone||x.d.real}});
    checked={};
    if(gone&&o.vm){notReady(gone);return}
    ask();
  }
  function show(f,rest){ /* TYPE and PRINT */
    var I=io.I;
    if(!I){bad('INVALID INPUT OR OUTPUT DEFINITION');return}
    var opt=(rest.split('(')[1]||'').split(/\s+/).filter(Boolean),w=rest.split('(')[0].split(/\s+/).filter(Boolean);
    var hex=opt.indexOf('HEX')>=0||opt.indexOf('H')>=0,gr=opt.indexOf('GRAPHIC')>=0||opt.indexOf('G')>=0,cnt=opt.indexOf('COUNT')>=0||opt.indexOf('C')>=0;
    if(!hex&&!gr){hex=gr=true}
    var t=w.indexOf('TO'),A=t<0?w:w.slice(0,t),B=t<0?null:w.slice(t+1);
    if(I.d.kind==='tape'&&!(I.d.drive&&I.d.drive.dump)){if(ready(I))bad('INVALID INPUT OR OUTPUT DEFINITION');return} /* no tape on the drive: not ready */
    var tape=I.d.kind==='tape',S=tape?I.d.drive.dump:I.d,g=S.geo,last=tape?I.d.drive.dump.cyl-1:I.d.cyl-1,bd=null;
    if(!A.length||A.length>3||B&&(!B.length||B.length>3)){bad('OPERAND MISSING');return}
    var num=function(x,max){if(bd)return 0;if(!/^\d+$/.test(x)||+x>max){bd=x;return 0}return +x};
    var c1=num(A[0],last),h1=A[1]!==undefined?num(A[1],g.trk-1):null,r1=A[2]!==undefined?num(A[2],255):null;
    var c2,h2,r2;
    if(B){c2=num(B[0],last);h2=B[1]!==undefined?num(B[1],g.trk-1):g.trk-1;r2=B[2]!==undefined?num(B[2],255):null}
    else if(r1!==null){c2=c1;h2=h1;r2=r1} /* one record */
    else if(h1!==null){c2=c1;h2=h1;r2=null} /* a track */
    else{c2=c1;h2=g.trk-1;r2=null} /* a cylinder */
    if(bd!==null){bad('INVALID OPERAND - '+bd);return} /* Release 6: TYPE 5 0 1 on two cylinders, TYPE 0 31 1 on a 3350 */
    if(c2*g.trk+h2<c1*g.trk+(h1||0)){bad('OVERLAPPING OR INVALID EXTENTS');return}
    var go=function(){
      if(tape&&!ready(I))return;
      var L=[],pr=f==='PRINT';
      for(var c=c1;c<=c2;c++)for(var h=(c===c1?h1||0:0);h<=(c===c2?h2:g.trk-1);h++){
        var from=c===c1&&h===(h1||0)?r1:null,n=S.recs(c,h);
        if(from===null){L.push(' ');L.push('CYL '+dz(c,3)+' HD '+P.p2(h)+' HOME ADDRESS 00'+hx(c,4)+hx(h,4)+' RECORD ZERO '+hx(c,4)+hx(h,4)+'00 00 0008 00000000 00000000')}
        for(var r=from||1;r<=(c===c2&&h===h2&&r2!==null?r2:n);r++){
          var x=r<=n?S.rec(c,h,r):null,id=hx(c,4)+hx(h,4)+hx(r,2);
          if(!x){L.push(' ');L.push('RECORD '+id+' NOT FOUND');break} /* Release 6: TYPE 0 0 30 on a 3350 */
          L.push(' ');L.push('CYL '+dz(c,3)+' HD '+P.p2(h)+' REC '+dz(r,3)+' COUNT '+id+' 00 '+hx(x.length/2,4));
          if(cnt)continue;
          L.push(' ');L.push(dz(x.length/2,5)+'  '+hx(x.length/2,4)+'  DATA LENGTH');L.push(' ');
          dump(L,x,hex,gr,pr);
        }
      }
      if(pr){ /* to the printer, PRINTING first; with SYSPRINT CONS here, as TYPE does */
        if(io.P==='CONS')L.forEach(function(t){T(t)});
        else{T('PRINTING'.padEnd(10)+(tape?I.d.drive.dump.vol:I.d.label()||'')+'  IN('+I.cuu+')');map=map.concat(L.slice(1),['','','','END OF PRINT'])}
        T('END OF PRINT');unload(false);return;
      }
      L.forEach(function(t){T(t)});
      ask();
    };
    if(tape)go();else label('I',go);
  }
  function end(){
    T('END OF JOB');
    if(map.length&&o.printed)o.printed(map); /* the map and what PRINT printed, on the virtual printer */
    o.done();
  }
}
var GR=null;
function graphics(){ /* the EBCDIC codes the terminal shows as themselves */
  if(GR)return GR;
  GR={};' .<(+|&!$*);-/,%_>?:#@\'="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').forEach(function(c){GR[V.hex(c).join('')]=c});
  return GR;
}
function dump(L,x,hex,gr,pr){ /* a record's data, 32 bytes to a line */
  var prev=null,sup=false,G=graphics();
  for(var i=0;i<x.length;i+=64){
    var s=x.slice(i,i+64);
    if(s===prev){if(!sup)L.push('SUPPRESSED CHARACTERS SAME AS ABOVE ...');sup=true;continue}
    prev=s;sup=false;
    var words=[];for(var k=0;k<s.length;k+=8)words.push(s.slice(k,k+8));
    var t='';for(k=0;k<s.length;k+=2){var c=G[s.slice(k,k+2)];t+=c===undefined||pr&&c==='='?'.':c}
    L.push(dz(i/2,5)+'  '+hx(i/2,4)+'  '+(hex?words.slice(0,4).join(' ')+(words.length>4?'  '+words.slice(4).join(' '):''):'')+(hex&&gr?'  ':'')+(gr?'*'+t+'*':''));
  }
}
function askLine(p,then){P.ask(p+' ',then,true)} /* standalone: the program's prompt, and the line typed after it */

/* ---------- what DDR reads: a disk's tracks ----------
   A CMS disk, as FORMAT leaves it and CMS writes it (Release 6 under Hercules, DDR TYPE of a T-disk formatted TDISK):
   800-byte records, 14 to a 3330 track and 19 to a 3350's; records 1 and 2 of cylinder 0 track 0 empty, 3 the label
   (CMS=TDISK), 4 the volume's own record, then the directory, 40 bytes to a file (filename, filetype, the date written
   as MMDDHHMM, write and read pointers, P and the mode number, records, the first block, the format, the record
   length, blocks, the year), a block, and the files' records, a V file's each with its length in front. Here a file's
   blocks follow one another, and the fields of record 4 not shown are left empty. A disk never formatted has the home
   address and record zero on each track and nothing more */
var ZERO=new Array(1601).join('0');
function ebc(s,n){var h=V.hex(String(s)).join('');return n===undefined?h:(h+new Array(n+1).join('40')).slice(0,2*n)}
function cmsImage(d){
  var B=[],files=d.list().sort(function(a,b){return (a.order||0)-(b.order||0)}),nd=Math.max(1,Math.ceil(files.length/20)),next=nd+5,fst='';
  B[2]=ebc('CMS='+(d.label||'').padEnd(6));
  B[3]='0005FFFF';
  files.forEach(function(f){
    var L=V.records(f).map(V.text),x='',lr=0;
    L.forEach(function(t){if(f.recfm==='F')x+=ebc(t,f.lrecl);else{x+=hx(t.length,4)+ebc(t);lr=Math.max(lr,t.length)}});
    var nb=Math.max(1,Math.ceil(x.length/1600)),at=next,t=f.date||P.now();
    for(var k=0;k<nb;k++)B[next++]=x.slice(k*1600,(k+1)*1600);
    fst+=ebc(f.fn,8)+ebc(f.ft,8)+P.p2(t.getMonth()+1)+P.p2(t.getDate())+P.p2(t.getHours())+P.p2(t.getMinutes())+hx(L.length+1,4)+'0001'+
      ebc('P'+(f.fm||'1'))+hx(L.length,4)+hx(at,4)+ebc(f.recfm==='F'?'F':'V')+'00'+hx(f.recfm==='F'?f.lrecl:lr,8)+hx(nb,4)+ebc(P.p2(t.getFullYear()%100));
  });
  for(var i=0;i<nd;i++)B[4+i]=fst.slice(i*1600,(i+1)*1600);
  return function(n){return ((B[n]||'')+ZERO).slice(0,1600)};
}
function cmsTracks(d){ /* a CMS minidisk's records */
  var g=V.geo(d.type),img=null;
  return {recs:function(){return d.unformatted?0:g.cms},
    rec:function(c,h,r){if(d.unformatted||r<1||r>g.cms)return null;img=img||cmsImage(d);return img((c*g.trk+h)*g.cms+r-1)}};
}
/* CP's own cylinders of the system pack: 4096-byte records, three to a 3330 track, and on cylinder 0 track 0 the IPL
   records and the VOL1 label. What CP keeps in them (its directory, nucleus, warm start data, pages and spool) is not
   here: they show as zeros */
function cpTracks(vol){
  return {recs:function(c,h){return c===0&&h===0?4:3},
    rec:function(c,h,r){
      if(c===0&&h===0){if(r===1)return ZERO.slice(0,48);if(r===2)return ZERO.slice(0,288);if(r===3)return ebc('VOL1'+vol,80);if(r===4)return ZERO+ZERO+ZERO+ZERO+ZERO.slice(0,1792)}
      return r>=1&&r<=3?ZERO+ZERO+ZERO+ZERO+ZERO.slice(0,1792):null;
    }};
}
function packTracks(get,vol){ /* the pack's cylinders: a minidisk's where one lies (get(k) is the disk there), CP's elsewhere */
  var cp=cpTracks(vol),T={};
  function at(c){
    var k=Object.keys(ON_PACK).filter(function(x){var s=ON_PACK[x],m=get(x);return m&&c>=s&&c<s+m.cyl})[0];
    if(!k)return {t:cp,c:c};
    T[k]=T[k]||cmsTracks(get(k));return {t:T[k],c:c-ON_PACK[k]};
  }
  return {recs:function(c,h){var a=at(c);return a.t.recs(a.c,h)},rec:function(c,h,r){var a=at(c);return a.t.rec(a.c,h,r)}};
}
function dasd(o){return Object.assign({kind:'dasd',geo:V.geo(o.type)},o)}

/* ---------- the system pack ----------
   VMSRES as the directory lays it out: CP's own cylinders first (the IPL records and the label on cylinder 0, the
   directory, the nucleus, the warm start data), then the minidisks. MAINT's 131 is all of it, as in IBM's starter
   directory (MDISK 131 3330 000 404 VMREL6 MW: "it may then be used by this id to load a directory and write a CP
   nucleus") */
var ON_PACK={'OPERATOR 191':15,'MAINT 190':17,'MAINT 191':58,'MAINT 19E':63,'GUEST 191':73}; /* the cylinder each starts on */
var CMSMAX=246; /* CMS's FORMAT stops where its block numbers do: on a 3330, 246 cylinders, 65,436 blocks (Release 6 under
                   Hercules, FORMAT of a 404-cylinder 3330: '246' CYLINDERS FORMATTED); of a 3350's 555 it formatted 115 */
function broken(){return (W.state()||{}).pack==='cms'}
V.noDirectory=broken;
V.formatted=function(d){
  if(d===disk('190')||d===disk('19E')){keep();return}
  if(!d.cpvol)return;
  /* FORMAT 131: CP runs on from storage, but its directory, the IPL records and every minidisk in the cylinders
     formatted are gone, and the next LOGON is refused (DMKLOG052E ERROR IN CP DIRECTORY; DMKUDR475I FATAL I/O ERROR
     TRYING TO READ DIRECTORY at the console), as the 3350 pack did under Hercules */
  d.cyl=Math.min(d.cyl,CMSMAX);d.total=d.cyl*V.geo(d.type).cyl;d.cpvol=false;
  Object.keys(ON_PACK).forEach(function(k){var m=V.disks[k];if(m&&ON_PACK[k]<CMSMAX){m.files={};m.unformatted=true}});
  W.mark({pack:'cms',label:d.label});
  keep();
};

/* ---------- the tape drives, and the dump of the system pack ----------
   180 and 181, 3420s. On 180, file protected (no ring), the dump DDR made of VMSRES, all 404 cylinders, when the system
   was installed; 181 has no tape on it (the operators' log has it tagged: it will not rewind). IBM's starter system tape
   is another thing: its first file is the Format/Allocate program, its second the standalone DDR, its third the starter
   system's own pack, CPR6L0 (VM/370 Planning and System Generation Guide, GC20-1801-10, steps 1 to 5; IPL of the Release 6
   3330 starter tape under Hercules: VM/370 FORMAT/ALLOCATE PROGRAM RELEASE 6, and IPLed again, DDR). ATTACH (class B)
   gives a drive to a virtual machine, which CP answers "TAPE 480 ATTACH TO MAINT    181" under Hercules; QUERY VIRTUAL
   shows it ON TAPE 180. A tape DDR unloads is mounted again by the operator when the drive is next attached */
var DUMPED=new Date(1979,11,3,16,51,7);
var DRIVES={'180':{tape:true,prot:true,dump:{vol:'VMSRES',type:'3330',cyl:404,date:DUMPED}},'181':{tape:false}};
DRIVES['180'].dump.recs=function(c,h){return pristine().recs(c,h)};
DRIVES['180'].dump.rec=function(c,h,r){return pristine().rec(c,h,r)};
var PR=null,PM={};
function pristine(){ /* the pack as it was dumped: the system disks as they came, and the 191s as the directory made them */
  if(PR)return PR;
  var M={};
  Object.keys(ON_PACK).forEach(function(k){
    var m=V.disks[k],d=new V.Disk({owner:k.split(' ')[0],vaddr:k.split(' ')[1],label:m?m.label:'',cyl:m?m.cyl:1});
    if(k==='MAINT 190'||k==='MAINT 19E'){var v=k.slice(6);d.label=L0[v];Object.keys(S0[v]).forEach(function(n){d.files[n]=S0[v][n]})}
    else if(k==='MAINT 191'){d.label='MNT191';V.maintDisk(d)}
    else if(k==='OPERATOR 191'){d.label='OPR191';V.operDisk(d)}
    else d.label='GST191';
    M[k]=d;PM[k]=d;
  });
  return (PR=packTracks(function(k){return M[k]},'VMSRES'));
}
V.attach=function(a){
  var w=a.filter(function(x){return x!=='TO'&&x!=='AS'}),raddr=/^[0-9A-F]{1,3}$/.test(w[0]||'')?('00'+w[0]).slice(-3):null;
  var who=w[1]==='*'?V.user:w[1],vaddr=/^[0-9A-F]{1,3}$/.test(w[2]||'')?('00'+w[2]).slice(-3):raddr;
  if(!raddr){V.em('DMKATT021E RADDR MISSING OR INVALID','err');return 21}
  if(!who){V.em('DMKATT020E USERID MISSING OR INVALID','err');return 20}
  if(raddr==='131'){V.em('DMKATT123E DASD 131 CP OWNED','err');return 123} /* the system pack: Release 6 under Hercules, DASD 141 CP OWNED */
  if(!DRIVES[raddr]){V.em('DMKATT040E DEV '+raddr+' DOES NOT EXIST','err');return 40}
  if(who!==V.user){V.em('DMKATT045E '+who+' NOT LOGGED ON','err');return 45}
  if(V.devs[vaddr]){V.em('DMKATT034E DEV '+vaddr+' ALREADY DEFINED','err');return 34}
  if(Object.keys(V.devs).some(function(k){return V.devs[k].real===raddr})){V.em('DMKATT122E TAPE '+raddr+' ALREADY ATTACHED TO '+V.user,'err');return 122}
  if(DRIVES[raddr].out){DRIVES[raddr].out=false;P.typeLine('(the operator mounts the tape on '+raddr+' again.)','dim')}
  V.devs[vaddr]={kind:'TAPE',real:raddr,tape:DRIVES[raddr].tape};
  P.typeLine('TAPE '+raddr+' ATTACH TO '+V.user.padEnd(8)+' '+vaddr);
  return 0;
};
/* IPL of the reader with the standalone DDR deck first in it (PUNCH IPL DDR S (NOH, with the punch spooled to oneself):
   it runs in the virtual machine, and at END OF JOB it stops, and CP has the terminal. IPL of the tape on 180, a DDR
   dump and no IPL program, fails as an IPL of the starter tape's dump file did under Hercules */
V.iplDev=function(k){
  var f=V.rdr[0],d=V.devs[k];
  if(d.kind==='TAPE'&&d.tape&&!DRIVES[d.real].out){P.typeLine('IPL UNIT ERROR, CSW=000206C0 0D000018','err');V.halted();return true}
  if(!(d.kind==='RDR'&&f&&f.name==='IPL'&&f.ft==='DDR'))return false;
  V.rdr.shift();
  V.stopAll();V.state='cp';V.acc=null;V.cpMode=true;
  var go=function(){
    P.typeLine('VM/370 DASD DUMP/RESTORE PROGRAM RELEASE 6');
    ddr({standalone:true,vm:true,read:askLine,dev:vdev,write:write,wait:vmWait,printed:printed,done:function(){
      if(!whole)return;
      whole=false;
      P.typeLine('(the whole pack is back as it was dumped, written under CP as it ran from it: the operator IPLs it again.)','dim');
      P.pause(1500);P.queue(anew);
    }});
  };
  if(V.cap&&!V.inPend)V.emit(go);else P.queue(go); /* after what the command before it typed */
  return true;
};
function vmWait(){V.stopAll();V.state='cp';V.acc=null;V.cpMode=true} /* the virtual machine waits on its I/O: CP has the terminal */
function printed(L){if(V.devs['00E'])V.closeSpool('00E',L,'','')} /* the printer file closed at END OF JOB, with no name (Release 6 under CMS) */
function vdev(c){ /* what DDR in MAINT's virtual machine finds at a virtual address */
  var d=V.devs[c];
  if(!d)return null;
  if(d.kind==='TAPE'){var dr=DRIVES[d.real];return {kind:'tape',type:'3420',real:d.real,drive:dr}}
  if(d.kind!=='DASD')return null;
  var m=d.disk,pk=m===disk('131');
  return dasd({type:m.type,cyl:m.cyl,disk:m,label:function(){return m.cpvol?'VMSRES':m.unformatted?'':m.label||''},
    recs:function(c,h){return tr().recs(c,h)},rec:function(c,h,r){return tr().rec(c,h,r)}});
  function tr(){return pk&&m.cpvol?packTracks(function(k){return V.disks[k]},'VMSRES'):cmsTracks(m)}
}
var whole=false; /* the pack restored under the running system */
function onPack(d){return Object.keys(ON_PACK).filter(function(k){return V.disks[k]===d})[0]}
function write(out,from,ext){ /* cylinders written to a disk: from the pack's dump, or from another disk. A minidisk all of
                                 whose cylinders come from one minidisk, in order from its first, is a copy of it (CMS's
                                 blocks are counted from the minidisk's start); one only partly written is no CMS disk */
  var d=out.disk,tape=from.kind==='tape',sd=tape?null:from.disk,P0=disk('131');
  var map=function(c){ /* the input cylinder written to output cylinder c, or -1 */
    for(var i=0;i<ext.length;i++){var e=ext[i];if(c>=e[2]&&c<=e[2]+e[1]-e[0])return e[0]+c-e[2]}return -1;
  };
  var wrote=function(lo,hi){for(var c=lo;c<=hi;c++)if(map(c)>=0)return true;return false};
  var same=function(lo,n,slo){for(var c=0;c<n;c++)if(map(lo+c)!==slo+c)return false;return true};
  var S=[]; /* the minidisks the input holds, and the cylinder each starts on there */
  if(tape){pristine();Object.keys(ON_PACK).forEach(function(k){S.push({k:k,m:PM[k],at:ON_PACK[k]})})}
  else if(sd===P0&&P0.cpvol)Object.keys(ON_PACK).forEach(function(k){S.push({k:k,m:V.disks[k],at:ON_PACK[k]})});
  else S.push({m:sd,at:0});
  function region(k,m,lo){ /* the minidisk m (k on the pack), at cylinder lo of the output */
    if(!wrote(lo,lo+m.cyl-1))return;
    var s=S.filter(function(x){return x.m&&x.m.cyl<=m.cyl&&same(lo,x.m.cyl,x.at)})[0];
    if(s&&s.m===m)return; /* onto itself */
    if(s&&tape&&s.k===k){fresh(k);return} /* back from the dump, where it was */
    m.files={};
    if(s&&!s.m.unformatted){Object.keys(s.m.files).forEach(function(n){var f=s.m.files[n];m.files[n]=Object.assign({},f,{lines:f.lines.slice()})});m.label=s.m.label;m.unformatted=false}
    else m.unformatted=true;
  }
  if(d===P0){
    if(tape&&same(0,CMSMAX,0)){whole=true;W.mark({pack:null})} /* CP's cylinders and the minidisks, as dumped */
    else if(wrote(0,14)&&!(tape&&same(0,15,0)))W.mark({pack:'cms',label:''}); /* CP's own cylinders written over */
    Object.keys(ON_PACK).forEach(function(k){region(k,V.disks[k],ON_PACK[k])});
  }
  else region(onPack(d),d,0);
  keep();
}
function fresh(k){ /* a minidisk as the pack's dump has it */
  var m=V.disks[k];
  m.files={};m.unformatted=false;
  if(k==='MAINT 190'||k==='MAINT 19E'){var v=k.slice(6),F=S0[v];Object.keys(F).forEach(function(n){m.files[n]=F[n]});m.label=L0[v];lost={}}
  else if(k==='GUEST 191'){P.save('vm370/guest191',null);V.gone=[];m.label='GST191'}
  else if(k==='MAINT 191'){V.maintDisk(m);m.label='MNT191'}
  else if(k==='OPERATOR 191'){V.operDisk(m);m.label='OPR191'}
}
/* DDR as a CMS command: its reads are a CMS program's, and CMS's ready message comes after END OF JOB */
function cmsDdr(){
  V.emit(function(){P.typeLine('VM/370 DASD DUMP/RESTORE PROGRAM RELEASE 6')});
  ddr({vm:true,read:function(p,then){V.emit(function(){P.typeLine(p)});V.progRead(then)},say:function(t,c){V.emit(function(){P.typeLine(t,c||'')})},
    dev:vdev,write:write,wait:function(){V.emit(vmWait)},printed:function(L){V.emit(function(){printed(L)})},release:V.release,done:function(){}});
  return 0;
}

/* ---------- the start ---------- */
function start(){ /* the damage kept is read once the terminal is up (the engine has its key by then) */
  restore();
  watch();
  if(!broken())return false;
  /* the system pack written over: IPL 131 at the console finds no IPL record (Hercules: "S/370 mode IPL failed: CSW
     status=0020"), the processor stops, and nothing comes on this line. The way back: the standalone DDR, IPLed from its
     deck in the card reader, RESTORE ALL of VMSRES from the dump on 180, and IPL 131 */
  P.queue(function(){
    P.typeLine('(nothing comes on the line. at the console the operator IPLs the system pack, 131: the load fails, there being no IPL record on it, and the processor stops.)','dim');
    P.typeLine('(he puts the standalone DDR deck in the card reader, 00C, and IPLs it. the dump of VMSRES is on 180. he hands you the console.)','dim');
    atConsole();
  });
  return true;
}
var fixed=false;
function atConsole(){
  P.typeLine('VM/370 DASD DUMP/RESTORE PROGRAM RELEASE 6');
  ddr({standalone:true,read:askLine,dev:rdev,write:function(o,from,ext){if(ext.some(function(e){return e[2]===e[0]&&e[0]<=0&&e[1]>=CMSMAX-1}))fixed=true},done:function(){
    if(fixed){P.typeLine('(the operator IPLs 131.)','dim');P.pause(1500);P.queue(anew);return}
    DRIVES['180'].out=false;
    P.typeLine('(the operator IPLs 131: the load fails as before. he IPLs the DDR deck again.)','dim');
    atConsole();
  }});
}
function anew(){P.save('vm370/guest191',null);W.reinstall()} /* the pack as it came, the guest's A-disk on it too */
function rdev(c){ /* the real machine's devices, at the console */
  if(c==='131'){
    var lab=function(){return fixed?'VMSRES':(W.state()||{}).label||''},cms=cmsTracks(new V.Disk({owner:'MAINT',vaddr:'131',label:lab(),cyl:CMSMAX})),cp=cpTracks('');
    /* the pack CMS formatted: its cylinders as far as FORMAT went, then what CP had there */
    return dasd({type:'3330',cyl:404,label:lab,recs:function(c,h){return fixed?pristine().recs(c,h):c<CMSMAX?cms.recs(c,h):cp.recs(1,h)},
      rec:function(c,h,r){return fixed?pristine().rec(c,h,r):c<CMSMAX?cms.rec(c,h,r):cp.rec(1,h,r)}});
  }
  if(DRIVES[c])return {kind:'tape',type:'3420',real:c,drive:DRIVES[c]};
  return null;
}

P.setup(function(){
  W=P.wreck;
  SYS.forEach(function(v){var d=disk(v),F={};d.list().forEach(function(f){F[d.key(f.fn,f.ft)]=f});L0[v]=d.label;S0[v]=F});
  W.boot=start;
  DRIVES['180'].dump.geo=V.geo('3330');
  var mod=V.module;
  V.module=function(name){return name==='DDR'?cmsDdr():mod.apply(this,arguments)}; /* DDR MODULE runs here */
  var ipl=V.ipl;
  V.ipl=function(w){ /* a new IPL reads the saved system's directory afresh. With the pack formatted over, the saved CMS
                        cannot be paged in, and the 190 has no IPL record: as Release 6 said under Hercules */
    lost={};
    if(broken()&&V.user){
      V.stopAll();
      P.typeLine(w==='190'?'IPL UNIT ERROR, CSW=000206D0 0E000005, SENSE=000800004000000000000000000000000000000000000000':'PAGING I/O ERROR; IPL FAILED','err');
      V.halted();return;
    }
    return ipl.apply(this,arguments);
  };
});
})(window.Phosphor);
