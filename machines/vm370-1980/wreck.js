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
   - the way back is the starter system's own: DDR, standalone (IPLed from the starter system tape, or from the IPL DDR
     deck punched to one's reader) or as a CMS command, restoring from the starter system tape: the 190's cylinders onto
     the 190 (RESTORE 017 TO 057 REORDER 000), or at the console the whole pack (RESTORE ALL onto 131), and IPL 131.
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
   command: its banner, ENTER:, INPUT and OUTPUT, SYSPRINT, and RESTORE from a tape that DDR dumped (CMS Command and Macro
   Reference, GC20-1818, DDR; the banner, the prompts and the answers to wrong statements as Release 6's DDR gives them
   under Hercules). The tape here is the starter system's: a dump of the system pack, VMSRES. DUMP onto it finds it file
   protected, as a distribution tape came; COPY, PRINT and TYPE are not here. o: {standalone, read(prompt, then), dev(cuu):
   what is at that address, restore(out, c1, c2, c3): cylinders c1 to c2 of the dump written from c3 on, done()} */
var DTYPES=['2314','2319','3330','3330-11','3340-35','3340-70','3350','2305-1','2305-2','2400','2420','3420'];
function ddr(o){
  var io={},T=o.say||function(t,c){P.typeLine(t,c||'')};
  if(o.standalone)T('ENTER CARD READER ADDRESS OR CONTROL STATEMENTS');
  ask();
  function ask(){o.read('ENTER:',function(l){if(l===null||l===P.INT){ask();return}st(up(l).trim())})}
  function yes(q,then){ /* DMKDDR711R and 717R: the message, then the question on a line of its own, read on that line */
    T(q);
    o.read('DO YOU WISH TO CONTINUE?  RESPOND YES NO OR REREAD:',function(l){l=up(l===null||l===P.INT?'':l).trim();if(l==='YES'){then();return}if(l==='REREAD'){yes(q,then);return}ask()});
  }
  function st(l){
    var w=l.split(/\s+/).filter(Boolean),k=w[0]||'';
    if(!k){T('END OF JOB');o.done();return}
    if(/^SY(S(P(R(I(N(T)?)?)?)?)?)?$/.test(k)){ask();return} /* the printer for PRINT: here only the console */
    if(/^IN(P(U(T)?)?)?$/.test(k)||/^OU(T(P(U(T)?)?)?)?$/.test(k)){
      if(!w[1]||!w[2]){T('DMKDDR703E OPERAND MISSING','err');ask();return}
      if(!/^[0-9A-F]{1,3}$/.test(w[1])){T('INVALID OPERAND - '+w[1],'err');ask();return}
      if(DTYPES.indexOf(w[2])<0){T('INVALID OPERAND - '+w[2],'err');ask();return} /* Release 6: OUTPUT 181 TAPE -> INVALID OPERAND - TAPE */
      io[k.charAt(0)]={cuu:('00'+w[1]).slice(-3),type:w[2],vol:w[3]&&w[3].charAt(0)!=='('?w[3]:null};
      ask();return;
    }
    if(/^RE(S(T(O(R(E)?)?)?)?)?$/.test(k)){restore(w.slice(1));return}
    if(/^DU(M(P)?)?$/.test(k)){
      var a=def();
      if(a&&a.o.kind==='tape'&&a.i.kind==='dasd'){yes('DMKDDR711R VOLID READ IS '+(a.i.label()||''),function(){T('DMKDDR718E OUTPUT UNIT IS FILE PROTECTED','err');ask()});return}
      T('INVALID INPUT OR OUTPUT DEFINITION','err');ask();return; /* Release 6: DUMP ALL with no output defined */
    }
    T('INVALID OPERAND - '+k,'err');ask(); /* Release 6: YES at ENTER: -> INVALID OPERAND - YES */
  }
  function def(){ /* the devices INPUT and OUTPUT name, as the program finds them */
    var i=io.I&&o.dev(io.I.cuu),x=io.O&&o.dev(io.O.cuu);
    function fits(d,s){return d.kind==='tape'?/^(2400|2420|3420)$/.test(s.type):d.type===s.type}
    if(!i||!x||!fits(i,io.I)||!fits(x,io.O))return null;
    return {i:i,o:x};
  }
  function restore(a){
    var d=def();
    if(!d||d.i.kind!=='tape'||d.o.kind!=='dasd'){T('INVALID INPUT OR OUTPUT DEFINITION','err');ask();return}
    var c1,c2,c3,n=a.filter(function(x){return x!=='TO'&&x!=='REORDER'});
    if(a[0]==='ALL'){c1=0;c2=403;c3=0}
    else if(/^\d{1,3}$/.test(n[0]||'')){c1=+n[0];c2=/^\d{1,3}$/.test(n[1]||'')?+n[1]:c1;c3=/^\d{1,3}$/.test(n[2]||'')?+n[2]:c1}
    else{T(a[0]?'INVALID OPERAND - '+a[0]:'DMKDDR703E OPERAND MISSING','err');ask();return}
    if(c2<c1||c2>403){T('DMKDDR713E OVERLAPPING OR INVALID EXTENTS','err');ask();return}
    if(!d.i.tape){T('DMKDDR710A DEV '+io.I.cuu+' INTERVENTION REQUIRED','err');ask();return}
    var vol=d.o.label(),go=function(){
      var run=function(){
        T('RESTORING VMSRES');
        P.pause(Math.min(6000,800+(c2-c1+1)*12)); /* the tape moves */
        P.queue(function(){
          o.restore(d.o,c1,Math.min(c2,c1+d.o.cyl-1-c3),c3); /* what fits on the output disk */
          T('END OF RESTORE');
          ask();
        });
      };
      if(vol!=='VMSRES')yes('DMKDDR717R DATA DUMPED FROM VMSRES TO BE RESTORED TO '+(vol||'')+'.',run);
      else run();
    };
    yes('DMKDDR711R VOLID READ IS '+(vol||'')+(io.O.vol&&io.O.vol!==vol?' NOT '+io.O.vol:''),go); /* asked of every DASD it writes or reads, as DUMP did under Hercules: VOLID READ IS TDISK */
  }
}
function askLine(p,then){P.ask(p+' ',then,true)} /* standalone: the program's prompt, and the line typed after it */

/* ---------- the system pack ----------
   VMSRES as the directory lays it out: CP's own cylinders first (the IPL records and the label on cylinder 0, the
   directory, the nucleus, the warm start data), then the minidisks. MAINT's 131 is all of it, as in IBM's starter
   directory (MDISK 131 3330 000 404 VMREL6 MW: "it may then be used by this id to load a directory and write a CP
   nucleus") */
var ON_PACK={'OPERATOR 191':15,'MAINT 190':17,'MAINT 191':58,'MAINT 19E':63,'GUEST 191':73}; /* the cylinder each starts on */
var CMSMAX=265; /* CMS's FORMAT stops where its block numbers do, 65,531 blocks of 800 bytes: 265 cylinders of a 3330
                   (of a 3350's 555 it formatted 115 under Hercules) */
function broken(){return (W.state()||{}).pack==='cms'}
V.noDirectory=broken;
V.formatted=function(d){
  if(d===disk('190')||d===disk('19E')){keep();return}
  if(!d.cpvol)return;
  /* FORMAT 131: CP runs on from storage, but its directory, the IPL records and every minidisk in the cylinders
     formatted are gone, and the next LOGON is refused (DMKLOG052E ERROR IN CP DIRECTORY; DMKUDR475I FATAL I/O ERROR
     TRYING TO READ DIRECTORY at the console), as the 3350 pack did under Hercules */
  d.cyl=Math.min(d.cyl,CMSMAX);d.total=d.cyl*247;d.cpvol=false;
  Object.keys(ON_PACK).forEach(function(k){var m=V.disks[k];if(m&&ON_PACK[k]<CMSMAX){m.files={};m.unformatted=true}});
  W.mark({pack:'cms',label:d.label});
  keep();
};

/* ---------- the tape drives, and the starter system tape ----------
   180 and 181, 3420s. The starter system tape, VMSRES dumped by DDR as IBM sent it, is kept on 180, file protected (the
   operators' log has 181 tagged: it will not rewind). ATTACH (class B) gives one to a virtual machine, which CP answers
   "TAPE 480 ATTACH TO MAINT    181" under Hercules; QUERY VIRTUAL shows it ON TAPE 180 */
var DRIVES={'180':{tape:true},'181':{tape:false}};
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
  V.devs[vaddr]={kind:'TAPE',real:raddr,tape:DRIVES[raddr].tape};
  P.typeLine('TAPE '+raddr+' ATTACH TO '+V.user.padEnd(8)+' '+vaddr);
  return 0;
};
/* IPL of the reader with the standalone DDR deck first in it (PUNCH IPL DDR S (NOH, with the punch spooled to oneself),
   or of the starter system tape, whose first file is the same program: it runs in the virtual machine, and at END OF JOB
   it stops, and CP has the terminal */
V.iplDev=function(k){
  var f=V.rdr[0],d=V.devs[k];
  if(d.kind==='TAPE'&&d.tape);
  else if(d.kind==='RDR'&&f&&f.name==='IPL'&&f.ft==='DDR')V.rdr.shift();
  else return false;
  V.stopAll();V.state='cp';V.acc=null;V.cpMode=true;
  var go=function(){
    P.typeLine('VM/370 DASD DUMP/RESTORE PROGRAM RELEASE 6');
    ddr({standalone:true,read:askLine,dev:vdev,restore:put,done:function(){
      if(!whole)return;
      whole=false;
      P.typeLine('(the whole pack is back as the starter system came, written under CP as it ran from it: the operator IPLs it again.)','dim');
      P.pause(1500);P.queue(anew);
    }});
  };
  if(V.cap&&!V.inPend)V.emit(go);else P.queue(go); /* after what the command before it typed */
  return true;
};
function vdev(c){ /* what DDR in MAINT's virtual machine finds at a virtual address */
  var d=V.devs[c];
  if(!d)return null;
  if(d.kind==='TAPE')return {kind:'tape',type:'3420',tape:d.tape};
  if(d.kind==='DASD')return {kind:'dasd',type:d.disk.type,cyl:d.disk.cyl,disk:d.disk,label:function(){return d.disk.cpvol?'VMSRES':d.disk.unformatted?'':d.disk.label}};
  return null;
}
var whole=false; /* the pack restored under the running system */
function put(o,c1,c2,c3){ /* the starter tape's cylinders c1 to c2 written from cylinder c3 of the disk o */
  var d=o.disk,at=d===disk('131')?0:null;
  Object.keys(ON_PACK).forEach(function(k){if(V.disks[k]===d)at=ON_PACK[k]});
  if(at===null){d.files={};d.unformatted=true;keep();return} /* a disk off the pack (a T-disk): what lands there is no CMS disk */
  var lo=at+c3,hi=lo+(c2-c1),same=c1===lo; /* where on the pack it went, and whether each cylinder went back where it was dumped from */
  if(d===disk('131')){
    if(same&&lo<=0&&hi>=CMSMAX-1){whole=true;W.mark({pack:null})}
    Object.keys(ON_PACK).forEach(function(k){var s=ON_PACK[k],m=V.disks[k];if(s+m.cyl-1<lo||s>hi)return;if(same&&lo<=s&&hi>=s+m.cyl-1)fresh(k);else{m.files={};m.unformatted=true}});
  }
  else{
    var k=Object.keys(ON_PACK).filter(function(x){return V.disks[x]===d})[0];
    if(same&&c3===0&&hi>=at+d.cyl-1)fresh(k);else{d.files={};d.unformatted=true}
  }
  keep();
}
function fresh(k){ /* a minidisk as the starter system has it */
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
  ddr({read:function(p,then){V.emit(function(){P.typeLine(p)});V.progRead(then)},say:function(t,c){V.emit(function(){P.typeLine(t,c||'')})},
    dev:vdev,restore:put,done:function(){}});
  return 0;
}

/* ---------- the start ---------- */
function start(){ /* the damage kept is read once the terminal is up (the engine has its key by then) */
  restore();
  watch();
  if(!broken())return false;
  /* the system pack written over: IPL 131 at the console finds no IPL record (Hercules: "S/370 mode IPL failed: CSW
     status=0020"), the processor stops, and nothing comes on this line. The way back is the one the starter system came
     by: the standalone DDR, IPLed from the tape's first file, RESTORE ALL of VMSRES from it, and IPL 131 */
  P.queue(function(){
    P.typeLine('(nothing comes on the line. at the console the operator IPLs the system pack, 131: the load fails, there being no IPL record on it, and the processor stops.)','dim');
    P.typeLine('(he mounts the starter system tape on 180 and IPLs it: its first file is the standalone DDR. he hands you the console.)','dim');
    atConsole();
  });
  return true;
}
var fixed=false;
function atConsole(){
  P.typeLine('VM/370 DASD DUMP/RESTORE PROGRAM RELEASE 6');
  ddr({standalone:true,read:askLine,dev:rdev,restore:function(o,c1,c2,c3){if(c3===c1&&c1<=0&&c2>=CMSMAX-1)fixed=true},done:function(){
    if(fixed){P.typeLine('(the operator IPLs 131.)','dim');P.pause(1500);P.queue(anew);return}
    P.typeLine('(the operator IPLs 131: the load fails as before. he IPLs the tape on 180 again.)','dim');
    atConsole();
  }});
}
function anew(){P.save('vm370/guest191',null);W.reinstall()} /* the pack as it came, the guest's A-disk on it too */
function rdev(c){ /* the real machine's devices, at the console */
  if(c==='131')return {kind:'dasd',type:'3330',cyl:404,label:function(){return fixed?'VMSRES':(W.state()||{}).label||''}};
  if(DRIVES[c])return {kind:'tape',type:'3420',tape:DRIVES[c].tape};
  return null;
}

P.setup(function(){
  W=P.wreck;
  SYS.forEach(function(v){var d=disk(v),F={};d.list().forEach(function(f){F[d.key(f.fn,f.ft)]=f});L0[v]=d.label;S0[v]=F});
  W.boot=start;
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
