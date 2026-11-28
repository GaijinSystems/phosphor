/* PHOSPHOR-9 terminal: machine "vm370-1980", the system's own disks damaged (destroy: yes in machine.js).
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
     FILE 'TYPE MODULE' FROM DISK". This lasts, for every user.
   - FORMAT 131, MAINT's minidisk of the whole system pack (IBM's starter directory gives him one): CMS formats as far as
     its block numbers reach, over CP's own cylinders. CP runs on from storage, but the next LOGON is refused, "DMKLOG052E
     ERROR IN CP DIRECTORY"; MAINT's CMS cannot read its modules (error 2), IPL CMS says "PAGING I/O ERROR; IPL FAILED"
     and IPL 190 "IPL UNIT ERROR". At the next start the IPL of the pack fails, and nothing comes on the line.
   - nothing in classes B, C, E and G does more: class C alters real storage, gone at the next IPL; ATTACH (class B)
     refuses the pack, CP's own ("DASD 141 CP OWNED" under Hercules), and gives a tape drive.
   - the damage stays on the disks (in this browser, next to the guest's A-disk). Nobody comes to put it right: it stays so
     until SET-UP's reset (hold the power button) puts the disks back as they came. */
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
    if(x.raw===true){d.files={};d.unformatted=true} /* no CMS disk there now: what a new format of the pack left */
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

/* ---------- the tape drives ----------
   180 and 181, 3420s. On 180, file protected (no ring), the dump DDR made of VMSRES when the system was installed; 181 has
   no tape on it (the operators' log has it tagged: it will not rewind). ATTACH (class B) gives a drive to a virtual
   machine, which CP answers "TAPE 480 ATTACH TO MAINT    181" under Hercules; QUERY VIRTUAL shows it ON TAPE 180 */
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
/* IPL of the tape on 180, a DDR dump and no IPL program, fails as an IPL of the starter tape's dump file did under Hercules */
V.iplDev=function(k){
  var d=V.devs[k];
  if(d.kind==='TAPE'&&d.tape){P.typeLine('IPL UNIT ERROR, CSW=000206C0 0D000018','err');V.halted();return true}
  return false;
};

/* ---------- the start ---------- */
function start(){ /* the damage kept is read once the terminal is up (the engine has its key by then) */
  restore();
  watch();
  /* the system pack written over: IPL 131 at the console finds no IPL record (Hercules: "S/370 mode IPL failed: CSW
     status=0020"), the processor stops, and nothing comes on this line */
  return broken();
}

P.setup(function(){
  W=P.wreck;
  SYS.forEach(function(v){var d=disk(v),F={};d.list().forEach(function(f){F[d.key(f.fn,f.ft)]=f});L0[v]=d.label;S0[v]=F});
  W.boot=start;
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
