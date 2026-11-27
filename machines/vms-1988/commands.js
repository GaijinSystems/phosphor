/* PHOSPHOR-9 terminal: machine "vms-1988", the DIGITAL Command Language.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var DEV='DUA0:';
function up(s){return String(s).toUpperCase()}
function say(L){P.say(L)}
function err(){[].forEach.call(arguments,function(s){P.typeLine(s,'err')});P.status(2)} /* a message, and any that follow it */
var FNF='-RMS-E-FNF, file not found',PRV='-RMS-E-PRV, insufficient privilege or file protection violation';
function abbr(w,name,min){return w.length>=min&&name.indexOf(w)===0} /* w is name, cut no shorter than min */
var MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
var DEFDEV='DUA0:'; /* the process's default device: DUA0:, or SYS$SYSROOT: for SYSTEM and FIELD, whose directories are in the system root */
function rootOf(dev){return dev==='SYS$SYSROOT:'?'/sys0':'/'} /* SYS$SYSROOT is DUA0:[SYS0.], a rooted, concealed device: shown by its name */
function dirName(abs,dev){
  if(dev&&dev!=='DUA0:'&&dev!=='SYS$SYSROOT:')return dev+'['+(abs==='/'?'000000':up(abs.slice(1)).replace(/\//g,'.'))+']'; /* another device, as typed: NOSUCHDEV:[GUEST] */
  if(dev==='SYS$SYSROOT:'&&(abs==='/sys0'||abs.indexOf('/sys0/')===0))return dev+'['+(abs==='/sys0'?'000000':up(abs.slice(6)).replace(/\//g,'.'))+']';
  return abs==='/'?DEV+'[000000]':DEV+'['+up(abs.slice(1)).replace(/\//g,'.')+']';
}
function stamp(d){return d.getDate()+'-'+MON[d.getMonth()]+'-'+d.getFullYear()+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())}
/* an absolute time as $ASCTIM gives it: the day padded with a blank, and hundredths of a second */
function absTime(d){return String(d.getDate()).padStart(2,' ')+'-'+MON[d.getMonth()]+'-'+d.getFullYear()+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds())+'.'+P.p2(Math.floor(d.getMilliseconds()/10))}
/* logical names: process, job, group and system tables, searched in that order (LNM$FILE_DEV). Each table: NAME -> equivalence */
var JOBTAB='LNM$JOB_80239A50',GRPTAB='LNM$GROUP_000200';
var LNM={process:{},job:{},group:{},system:{}},TABLES=['process','job','group','system'];
function sysLogicals(){
  var T={'SYS$SYSDEVICE':'DUA0:','SYS$SYSROOT':'DUA0:[SYS0.]','SYS$NODE':'VAXA::','SYS$SYSTEM':'SYS$SYSROOT:[SYSEXE]','SYS$HELP':'SYS$SYSROOT:[SYSHLP]',
    'SYS$MANAGER':'SYS$SYSROOT:[SYSMGR]','SYS$LIBRARY':'SYS$SYSROOT:[SYSLIB]','SYS$MESSAGE':'SYS$SYSROOT:[SYSMSG]','SYS$UPDATE':'SYS$SYSROOT:[SYSUPD]',
    'SYS$TEST':'SYS$SYSROOT:[SYSTEST]','SYS$ERRORLOG':'SYS$SYSROOT:[SYSERR]','SYS$MAINTENANCE':'SYS$SYSROOT:[SYSMAINT]','SYS$INSTRUCTION':'SYS$SYSROOT:[SYSCBI]',
    'SYS$SHARE':'SYS$SYSROOT:[SYSLIB]',
    /* and the rest of VAX/VMS V4.6's own (SHOW LOGICAL/TABLE=LNM$SYSTEM_TABLE, r7-vms/vax/f18b.txt); DISK$USERDISK as MOUNT/SYSTEM
       names a volume (DISK$label), DUA1: being mounted so (unverified: source) */
    'ACP$BADBLOCK_MBX':'MBA3:','DBG$INPUT':'SYS$INPUT:','DBG$OUTPUT':'SYS$OUTPUT:','DISK$VAXVMSRL4':'DUA0:','DISK$USERDISK':'DUA1:',
    'MOM$LOAD':'DUA0:[SYS0.][MOM$SYSTEM]','MTHRTL':'SYS$SHARE:MTHRTL.EXE','SYS$COMMON':'DUA0:[SYS0.]','SYS$DISK':'DUA0:',
    'SYS$EXAMPLES':'SYS$SYSROOT:[SYSHLP.EXAMPLES]','SYS$SPECIFIC':'DUA0:[SYS0.]','SYS$SYSDISK':'SYS$SYSROOT:','SYS$TOPSYS':'SYS0'};
  return T;
}
LNM.system=sysLogicals();
function tt(){return P.vmsTT||'TXA2'} /* the terminal this process has: the visitor's own line, or the console, OPA0: (wreck.js) */
function newProcess(){ /* a login: the process's and the job's own names, and the default device */
  var home=dirName(P.st.home,DEFDEV),dev=home.replace(/\[.*$/,''),t=tt();
  WHO=null;
  LNM.process={'SYS$COMMAND':'_'+t+':','SYS$DISK':DEFDEV,'SYS$ERROR':'_'+t+':','SYS$INPUT':'_'+t+':','SYS$OUTPUT':'_'+t+':','TT':t+':'};
  LNM.job={'SYS$LOGIN':home,'SYS$LOGIN_DEVICE':dev,'SYS$SCRATCH':home};
  ST={v:null,cur:null,msgs:null};
  OPENF={};
}
function lnm(name){ /* the translation, or null */
  var n=up(name).replace(/:$/,'');
  var t=TABLES.filter(function(x){return P.has(LNM[x],n)})[0];
  return t?t==='process'&&n==='SYS$DISK'?DEFDEV:LNM[t][n]:null;
}
function lnmVal(t,n){return t==='process'&&n==='SYS$DISK'?DEFDEV:t==='process'&&n==='SYS$INPUT'&&procTop()?'_DUA0:':LNM[t][n]} /* as SHOW LOGICAL shows it: in a command procedure SYS$INPUT is the procedure's file, on the disk (VAX/VMS V4.6: "_DUA0:", r7-vms/vax/f17a.txt); a file spec SYS$INPUT there is still its data lines */
/* devices that are there but hold no files: the null device, the line printer, the console terminal, the tape drive (no
   tape mounted) and the terminal lines. What RMS says of a file on each, or on a device that is not there at all (VAX/VMS
   V4.6: DIRECTORY NL: and LPA0: "-SYSTEM-F-NOTFILEDEV, device is not file structured", OPA0: -RMS-E-PRV, the console being
   the system's, MUA0: -RMS-E-DNR; NOSUCHDEV:, DUA9:, X: "-RMS-F-DEV, error in device name or inappropriate device type
   for operation"). The null device and the printer open as record devices: a spec found on one is given back with an
   empty directory, NL:[]A.TXT; */
var DEVERR='-RMS-F-DEV, error in device name or inappropriate device type for operation',NOTFILEDEV='-SYSTEM-F-NOTFILEDEV, device is not file structured',DIRERR='-RMS-F-DIR, error in directory name',
  DNR='-RMS-E-DNR, device not ready, not mounted, or unavailable',IOP='-RMS-F-IOP, operation invalid for file organization or device',WLD='-RMS-F-WLD, invalid wildcard operation',
  QIO=['-RMS-F-SYS, QIO system service request failed','-SYSTEM-F-ILLIOFUNC, illegal I/O function code'];
function devOf(dev){ /* what a device is: 'disk', 'nl' (the null device), 'lp' (the printer), 'mt' (the tape drive), 'op' (the
  console, the system's), 'tt' (the process's own terminal), 'tx' (another terminal line) or 'nodev' (not there) */
  var n=String(dev||'').toUpperCase().replace(/^_/,'').replace(/:$/,'');
  if(!dev||n==='DUA0'||n==='DUA1'||n==='SYS$SYSROOT')return 'disk';
  if(n==='NL'||n==='NLA0')return 'nl';
  if(n==='TT'||n===tt())return 'tt';
  return n==='LPA0'?'lp':n==='MUA0'?'mt':n==='OPA0'?'op':/^TXA\d$/.test(n)?'tx':'nodev';
}
function devBad(S){ /* RMS's second line for a file spec on a device that holds no files, or none */
  var k=devOf(S&&S.dev);
  return k==='disk'?null:k==='nodev'?DEVERR:k==='mt'?DNR:(k==='op'||k==='tx')&&!bypass()?PRV:NOTFILEDEV;
}
function notOurs(S){return (S.kind==='op'||S.kind==='tx')&&S.bad===PRV} /* the console, or another line: not the guest's (VAX/VMS V4.6: -RMS-E-PRV) */
function readTT(each,done,cancel){ /* lines read from the terminal, as a file on TT: is read, until CTRL/Z; each, if given, is told of each.
  cancel: CTRL/C cancels the read, " Cancel " on a line of its own and two blank lines, and the command ends there (VAX/VMS
  V4.6, TYPE TT:, after which $STATUS is a success) */
  var got=[],fr=procTop();
  if(fr){ /* in a command procedure the input is the procedure: its lines after the command, up to the next one that begins with $ */
    while(fr.pc<fr.L.length&&!/^\s*\$/.test(String(fr.L[fr.pc])))got.push(String(fr.L[fr.pc++]));
    if(VERIFY)got.forEach(function(l){P.typeLine(l)}); /* SET VERIFY shows them as they are read (VAX/VMS V4.6) */
    if(each)got.forEach(each);
    if(done)done(got);
    return;
  }
  (function more(){
    if(cancel)P.vmsCtrlcAst='line';
    P.ask('',function(l){
      if(cancel)P.vmsCtrlcAst=false;
      if(cancel&&l===P.INT){P.typeLine('');return}
      if(l===null||l===P.INT){if(done)done(got);return}got.push(l);if(each)each(l);more();
    },!!cancel);
  })();
}
function rec(S){return S.kind==='nl'||S.kind==='lp'||S.kind==='tt'} /* a record device: the null device, the printer or the terminal, opened as a file */
function inSpec(S){return S.kind==='mt'?recSpec(S):fullSpec(S)} /* an input spec as a search gives it back: the tape drive's with [] (VAX/VMS V4.6) */
function recSpec(S){return up(S.dev+'[]'+S.name+'.'+S.typ+';'+(S.ver||''))} /* a spec on a record device, as RMS gives it back: LPA0:[]A.TXT; */
function translate(spec){ /* a file spec with its logical names put in: {dev, s}, s the rest of it */
  var s=String(spec||'').trim(),dev=null,m,n=0,dirx=false;
  if(/^[a-z0-9$_]+$/i.test(s)&&lnm(s)!==null)s=lnm(s); /* a name alone, with no punctuation, is tried as a logical name first */
  while((m=s.match(/^([a-z0-9$_]+):(?!:)/i))&&n++<10){
    var name=up(m[1]),rest=s.slice(m[0].length);
    if(name==='SYS$SYSROOT'){dev='SYS$SYSROOT:';s=rest;break}
    if(name==='TT'&&lnm('TT')===tt()+':'){dev='TT:';s=rest;break} /* the terminal, given back by the name it was asked by: TT:[GUEST] (VAX/VMS V4.6) */
    var t=name==='SYS$DISK'?DEFDEV:lnm(name);
    if(t===null){dev=name==='DUA0'||name==='_DUA0'?'DUA0:':name==='DUA1'||name==='_DUA1'?null:name+':';s=rest;break} /* another device: as typed (devOf says what it is) */
    var tm=String(t).match(/^([^\[]*)(\[[^\]]*\])?(.*)$/),rm=rest.match(/^(\[[^\]]*\])?(.*)$/),dir=tm[2]||'';
    if(rm[1]&&dir)dirx=true; /* a directory after a name whose translation has one: [SUB], [.SUB], [-] alike (VAX/VMS V4.6: -RMS-F-DIR) */
    if(rm[1])dir=rm[1];
    s=tm[1]+dir+(rm[2]||tm[3]);
  }
  return {dev:dev||DEFDEV,s:s,dirx:dirx};
}
/* a file spec: [DIR.SUB]NAME.TYP;VER, with a relative [.SUB], and a device or logical name, optional */
function parse(spec){
  var T=translate(spec),s=T.s.toLowerCase(),root=rootOf(T.dev),abs=P.st.cwd,m=s.match(/^\[([^\]]*)\]/);
  if(m){
    var d=m[1];
    s=s.slice(m[0].length);
    if(d.charAt(0)==='.')abs=(abs==='/'?'':abs)+'/'+d.slice(1).replace(/\./g,'/');
    else if(d.charAt(0)==='-'){
      while(d.charAt(0)==='-'){if(abs!==root)abs=P.dirOf(abs);d=d.slice(1)}
      if(d)abs=(abs==='/'?'':abs)+'/'+d.replace(/^\./,'').replace(/\./g,'/');
    }
    else if(d==='000000')abs=root;
    else if(d)abs=(root==='/'?'':root)+'/'+d.replace(/\./g,'/');
  }
  var v=s.match(/;(\d*|\*)$/),ver=v?v[1]:null;
  if(v)s=s.slice(0,v.index);
  var dot=s.indexOf('.'),name=dot<0?s:s.slice(0,dot),typ=dot<0?'':s.slice(dot+1);
  if(T.dirx)return {abs:abs,dev:T.dev,name:name,typ:typ,ver:null,dot:dot>=0,bad:DIRERR,dirx:up(String(spec).trim())}; /* two directories: RMS parses no further, and the spec is given back as typed (BAZ:A.TXT) */
  return {abs:abs,dev:T.dev,name:name,typ:typ,ver:ver,dot:dot>=0,bad:devBad(T),nl:devOf(T.dev)==='nl',kind:devOf(T.dev)}; /* bad: RMS's word for a device with no files */
}
function folder(abs){var n=P.find(abs,true);return n&&n.type==='d'?n:null}
function entries(dir){ /* every version of every file: {key,name,typ,ver,node} */
  return Object.keys(dir.kids).filter(function(k){return k.charAt(0)!=='.'&&!dir.kids[k].dev}).map(function(k){
    var n=dir.kids[k],m=k.match(/^(.*?)(?:;(\d+))?$/),b=m[1],dot=b.indexOf('.');
    return {key:k,name:dot<0?b:b.slice(0,dot),typ:n.type==='d'?'dir':dot<0?'':b.slice(dot+1),ver:m[2]?+m[2]:1,node:n};
  }).sort(function(a,b){
    return a.name<b.name?-1:a.name>b.name?1:a.typ<b.typ?-1:a.typ>b.typ?1:b.ver-a.ver;
  });
}
function wild(p){ /* a name with * (any run of characters) and % (any one) in it: test(name) says if it matches. One pass with a
  step back to the last *, so a long pattern against a long name costs their lengths multiplied, never more */
  return {test:function(t){
    var i=0,j=0,si=-1,sj=0;
    while(j<t.length){
      if(i<p.length&&(p.charAt(i)==='%'||p.charAt(i)===t.charAt(j))){i++;j++}
      else if(i<p.length&&p.charAt(i)==='*'){si=i++;sj=j}
      else if(si>=0){i=si+1;j=++sj}
      else return false;
    }
    while(p.charAt(i)==='*')i++;
    return i===p.length;
  }};
}
P.vmsWild=wild;
function matches(S,dir,anyType){ /* with no type given, DIR means any type; the others mean none */
  var name=wild(S.name||'*'),typ=S.dot&&wild(S.typ);
  return entries(dir).filter(function(e){
    if(!name.test(e.name))return false;
    if(typ)return typ.test(e.typ);
    return anyType||!S.name||/[*%]/.test(S.name)||e.typ==='';
  });
}
function versions(L,S){ /* ;n one version, ;* or ; all of them, no version the newest */
  if(S.ver==='*'||S.ver==='')return L;
  if(S.ver===null)return latest(L);
  return L.filter(function(e){return e.ver===+S.ver});
}
function filesOf(S,dir){return versions(matches(S,dir),S).filter(function(e){return e.node.type!=='d'})} /* the files a spec names, folders left out */
function latest(L){ /* newest of each name */
  var seen={};
  return L.filter(function(e){var k=e.name+'.'+e.typ;if(seen[k])return false;seen[k]=true;return true});
}
function show(e){return up(e.name+'.'+e.typ+';'+e.ver)}
function pick(spec){ /* the one file a spec means */
  var S=parse(spec),dir=!S.bad&&folder(S.abs);
  if(!dir)return {S:S};
  return {S:S,dir:dir,e:versions(matches(S,dir),S)[0]};
}
function from(T,e){ /* an output spec: what it leaves out, or gives as *, is the input file's */
  return Object.assign({},T,{name:!T.name||T.name==='*'?e.name:T.name,typ:!T.dot||T.typ==='*'?e.typ:T.typ,dot:true});
}
function gone(n){if(n.store)P.save(n.store,null)} /* a file that stands for a record in storage (EMPSAVE.DAT): the record goes too */
function fullSpec(S){return S.dirx||dirName(S.abs,S.dev)+up(S.name+'.'+S.typ)+';'+(S.ver||'')}
function nextVersion(dir,S){
  var v=0;
  entries(dir).forEach(function(e){if(e.name===S.name&&e.typ===(S.typ||'')&&e.ver>v)v=e.ver});
  return v+1;
}
function writeNew(spec,lines){ /* a new version, never over the old one */
  var S=typeof spec==='string'?parse(spec):spec,dir=!S.bad&&folder(S.abs);
  if(S.bad){err(S.bad.replace(/^-/,'%'));return false}
  if(!dir){err('%RMS-F-DNF, directory not found');return false}
  if(!S.name){err('%RMS-F-FNM, error in file name');return false} /* no name: a file DIR could not show */
  var v=S.ver&&S.ver!=='*'?+S.ver:nextVersion(dir,S),path=(S.abs==='/'?'':S.abs)+'/'+S.name+'.'+S.typ+';'+v;
  if(!P.writeFile(path,lines,false)){err('%SYSTEM-F-NOPRIV, no privilege for attempted operation');return false}
  return v;
}

/* the verbs, and how short each may be */
var V={};
function verb(names,min,run,quals){V[names]={min:min,run:run,quals:quals||[]}} /* quals: VMS's qualifiers for the verb (any other is %DCL-W-IVQUAL; those not done here change nothing), or a function of its parameters that says */
function find(w){
  w=w.toLowerCase();
  var k=Object.keys(V).filter(function(n){return abbr(w,n,V[n].min)});
  if(!k.length&&!/^runo/.test(w))k=Object.keys(V).filter(function(n){return w.indexOf(n)===0}); /* run on past its name: DIRECTORYX, TYPEXYZ, GOTOX (VAX/VMS V4.6, r7-vms/vax/f15b.txt, f15c.txt); RUNOFF is a verb of its own */
  return k.length?V[k[0]]:null;
}
function split(words){ /* words, with qualifiers apart: DIR/SIZE *.COM */
  var a=[],q=[];
  words.forEach(function(w){
    var p=w.split('/')[0];
    if(p)a.push(p);
    slashes(w).forEach(function(x){q.push(x.toLowerCase())});
  });
  return {a:a,q:q};
}
function slashes(w){return w.split('/').slice(1).filter(Boolean)} /* the qualifiers in a word, as typed */
function has(q,name){return q.some(function(x){var k=x.split('=')[0];return k&&name.indexOf(k)===0})}

function plural(n,w){return n+' '+w+(n===1?'':'s')}
/* the volume's master file directory, DUA0:[000000], is (S:RWED,O:RWED,G:RE,W:E): the world may look a name up in it, but
   not search it, so a wildcard there is -RMS-E-PRV for the guest (VAX/VMS V4.6: DIR [000000], and DELETE DUA0:[000000]*.*;*,
   while DIR DUA0:[000000]000000.DIR lists the one file). SYSTEM and FIELD, in the system group, may. The volume's own [SYSEXE],
   which holds a SYSBOOT.EXE, is (S:R,O:R,G:,W:): the world may neither search it nor look a name up in it (VAX/VMS V4.6: DIR
   DUA0:[SYSEXE]SYSBOOT.EXE is -RMS-E-PRV too, while SET DEFAULT there is taken and SHOW DEFAULT finds it) */
function mfdShut(S,anyType){return !rootish()&&(S.abs==='/sysexe'||S.abs==='/'&&(!S.name||/[*%]/.test(S.name)||anyType&&!S.dot||/[*%]/.test(S.typ)))}
verb('directory',3,function(a,q){
  /* a list, A.TXT,B.TXT: a spec with no directory takes the one before it (RMS's sticky default), and the files of
     specs in a row in one directory are listed under one heading, with a grand total when there is more than one */
  var specs=a.length?list(a):['*.*;*'],any=false,dirPart='',devPart='',groups=[],size=has(q,'size'),date=has(q,'date'),prot=has(q,'protection'),owner=has(q,'owner');
  specs.forEach(function(spec){
    var m=spec.match(/^([a-z0-9$_]+:)?\[[^\]]*\]/i),d=spec.match(/^[a-z0-9$_]+:(?!:)/i);
    if(m)dirPart=m[0];else if(dirPart)spec=dirPart+spec.replace(/^[a-z0-9$_]+:/i,'');
    else if(d)devPart=d[0];else if(devPart)spec=devPart+spec; /* the device goes on too: NOSUCHDEV:A.TXT,A.TXT is twice on NOSUCHDEV: (VAX/VMS V4.6) */
    var S=parse(spec),dir=!S.bad&&folder(S.abs);
    if(S.dirx){err('%DIRECT-E-OPENIN, error opening '+S.dirx+' as input',S.bad);groups.push(null);return} /* as typed, no defaults put in: BAZ: (VAX/VMS V4.6) */
    if(S.bad){err('%DIRECT-E-OPENIN, error opening '+inSpec({abs:S.abs,dev:S.dev,kind:S.kind,name:S.name||'*',typ:S.dot?S.typ:'*',ver:S.ver===null?'*':S.ver})+' as input',/^OPA0:$/.test(S.dev)?PRV:S.bad);groups.push(null);return} /* NOSUCHDEV:[GUEST]*.*;*; OPA0:, the console, is the system's */
    if(!dir){err('%DIRECT-E-OPENIN, error opening '+fullSpec({abs:S.abs,dev:S.dev,name:S.name||'*',typ:S.dot?S.typ:'*',ver:S.ver===null?'*':S.ver})+' as input','-RMS-E-DNF, directory not found','-SYSTEM-W-NOSUCHFILE, no such file');groups.push(null);return} /* the spec with DIRECTORY's defaults, *.*;*, filled in */
    if(mfdShut(S,true)){err('%DIRECT-E-OPENIN, error opening '+fullSpec({abs:S.abs,dev:S.dev,name:S.name||'*',typ:S.dot?S.typ:'*',ver:S.ver===null?'*':S.ver})+' as input',PRV);groups.push(null);return}
    var L=matches(S,dir,true);
    L=S.ver===null&&a.length?L:versions(L,S.ver===null?{ver:'*'}:S);
    if(!L.length)return;
    any=true;
    var g=groups[groups.length-1];
    if(g&&g.abs===S.abs&&g.dev===S.dev)g.L=g.L.concat(L);else groups.push({abs:S.abs,dev:S.dev,L:L});
  });
  var dirs=0,files=0,blocksAll=0,allocAll=0;
  function blk(used,alloc,full){return full||size&&/^AL?L?$/.test(up(qval(q,'size')||'x'))?', '+used+'/'+alloc+' blocks':size&&/^ALLO/.test(up(qval(q,'size')||''))?', '+plural(alloc,'block'):size?', '+plural(used,'block'):''}
  groups.forEach(function(g){
    if(!g)return;
    var out=['','Directory '+dirName(g.abs,g.dev),''],row=[],used=0;
    g.L.forEach(function(e){
      var blocks=vblocks(e.node),name=show(e); /* an empty file is 0 blocks (VAX/VMS V4.6: E.TXT;1 0, BACKUP.SYS;1 0) */
      if(e.node.prot&&!rootish()&&(size||date||prot||owner||has(q,'full'))){out.push(name.padEnd(has(q,'full')?20:19)+'no privilege for attempted operation');if(has(q,'full'))out.push('');return} /* its header is not the guest's to read: 0/0 blocks in the total; /FILE_ID needs only the directory (VAX/VMS V4.6, r7-vms/vax/g3vb.txt, g5v1.txt, g5v2.txt) */
      used+=blocks;
      if(has(q,'full')){addTo(out,dirFull(e,blocks));return}
      if(size||date||prot||owner||has(q,'file_id')){ /* no blanks after; a name of 20 or more on a line of its own, what follows it under it (VAX/VMS V4.6, r7-vms/vax/g2vc.txt) */
        if(name.length>19){out.push(name);name=''}
        var sw=up(qval(q,'size')||''),al=allocOf(e.node),sv=!sw||'USED'.indexOf(sw)===0?String(blocks).padStart(7):/^ALLO/.test(sw)&&'ALLOCATION'.indexOf(sw)===0?String(al).padStart(7):String(blocks).padStart(7)+'/'+String(al).padEnd(6); /* /SIZE=ALL: used/allocated (VAX/VMS V4.6, r7-vms/vax/g3vb.txt, g3vc.txt) */
        var fc=has(q,'file_id')?' '+fidOf(e.node).padEnd(size||date?20:19):''; /* /FILE_ID: the ID after the name (VAX/VMS V4.6, r7-vms/vax/g3ve.txt) */
        /* the columns after the name: the size first with no blank before it, any other first after one, the rest after two; /OWNER's
           UIC in 20 when the protection follows it (VAX/VMS V4.6, r7-vms/vax/g5v1.txt, g5v2.txt; /OWNER alone unverified) */
        var cs=[];if(size)cs.push(sv);if(date)cs.push(stamp(e.node.date).padStart(17));
        if(owner)cs.push(prot?fatOf(e,folder(P.pathOf(e.node).replace(/\/[^\/]*$/,'')||'/')).UIC.padEnd(20):fatOf(e,folder(P.pathOf(e.node).replace(/\/[^\/]*$/,'')||'/')).UIC);
        if(prot)cs.push('('+String(e.node.vprot||(e.node.type==='d'?'(S:RWE,O:RWE,G:RE,W:E)':e.typ==='mai'?'(S:RW,O:RW,G,W)':e.node.owner==='system'?'(S:RWED,O:RWED,G:RWED,W:RE)':'(S:RWED,O:RWED,G:RE,W)')).replace(/[()]/g,'').split(',').map(function(x){return x.slice(2)}).join(',')+')');
        out.push(name.padEnd(20)+fc+cs.map(function(c,i){return (i?'  ':size?'':' ')+c}).join('')); /* /DATE alone: the date a column further in (VAX/VMS V4.6) */
        return;
      }
      row.push(name);
    });
    /* the names in columns of 20 (/COLUMNS=4 by default), each in 19 and blanks to the next column: a longer one runs into the
       next. A line ends when the next column would be past the last, its last name then without the blank after it; the
       last line keeps its blanks (VAX/VMS V4.6, r7-vms/vax/g1b.txt, g1c.txt, g2vc.txt: seen in a /OUTPUT file) */
    var cols=Math.max(1,parseInt(qval(q,'columns'),10)||4),ln='';
    row.forEach(function(nm){ln+=nm.padEnd(19);var nx=Math.ceil((ln.length+1)/20)*20;if(nx>=cols*20){out.push(ln);ln=''}else ln=ln.padEnd(nx)});
    if(ln)out.push(ln);
    if(has(q,'full'))out.pop(); /* the blank line after the last entry is the one before the total */
    var alloc=g.L.reduce(function(t,e){return t+(e.node.prot&&!rootish()?0:allocOf(e.node))},0);
    out.push('','Total of '+plural(g.L.length,'file')+blk(used,alloc,has(q,'full'))+'.');
    say(out);
    dirs++;files+=g.L.length;blocksAll+=used;allocAll+=alloc;
  });
  if(dirs>1)say(['','Grand total of '+dirs+' directories, '+plural(files,'file')+blk(blocksAll,allocAll,false)+'.']); /* /SIZE=ALL: used/allocated here too (VAX/VMS V4.6, r7-vms/vax/g5v1.txt) */
  if(!any&&groups.indexOf(null)<0)err('%DIRECT-W-NOFILES, no files found');
},['size','date','acl','backup','before','by_owner','created','exclude','expired','modified','since','brief','columns','file_id','full','grand_total','heading','output','owner','printer','protection','security','select','total','trailing','versions','width']); /* each verb's list: the VMS 5.0 DCL Dictionary's */
/* DIRECTORY/FULL: each file's ID, size used and allocated, owner, dates and revision count, organization, attributes, record format
   and protection, a blank line after each, the total used/allocated (VAX/VMS V4.6, r7-vms/vax/g2vc.txt, a text file's; a VFC,
   fixed-length or directory file's record lines in the same form, unverified) */
function dirFull(e,blocks){
  var n=e.node,F=fatOf(e,folder(P.pathOf(n).replace(/\/[^\/]*$/,'')||'/')),alq=allocOf(n),d=stamp(n.date||P.systemDate).padStart(17),
    pc=String(n.vprot||(n.type==='d'?'(S:RWE,O:RWE,G:RE,W:E)':n.owner==='system'?'(S:RWED,O:RWED,G:RWED,W:RE)':'(S:RWED,O:RWED,G:RE,W)')).replace(/[()]/g,'').split(','),
    longest=n.type==='d'||n.bin?512:P.text(n).reduce(function(m,l){return Math.max(m,String(l).length)},0);
  return [(show(e).padEnd(29)+' ').padEnd(30)+'File ID:  '+F.FID.padEnd(19),('Size:'+(blocks+'/'+alq).padStart(15)).padEnd(30)+'Owner:    '+F.UIC,
    ('Created:  '+d).padEnd(30)+'Revised:  '+d+' (1)','Expires:   <None specified>   Backup:    <No backup recorded>','File organization:  Sequential',
    'File attributes:    Allocation: '+alq+', Extend: 0, Global buffer count: 0'+(n.type==='d'?', Contiguous':''),'                    No version limit',
    'Record format:      '+(n.bin||n.type==='d'?'Fixed length 512 byte records':n.vfc?'VFC, 2 byte header, maximum '+longest+' bytes':'Variable length, maximum '+longest+' bytes'),
    'Record attributes:  '+(n.bin||n.type==='d'?'None':n.vfc?'Print file carriage control':'Carriage return carriage control'),'Journaling enabled: None',
    'File protection:    '+['System','Owner','Group','World'].map(function(w,i){return w+':'+(pc[i]||'').slice(2)}).join(', '),'Access Cntrl List:  None',''];
}
verb('type',2,function(a,q,raw,after){ /* after: how many were typed before these (the list goes on after a TT:) */
  if(!a.length){need(raw,'_File: ');return}
  /* with no file type, the type is LIS; every file that matches is typed, in turn (the VMS 5.0 DCL Dictionary, TYPE).
     A file from a wildcard spec, or any after the first of a list, comes under its full name, between lines holding a
     blank, as VAX/VMS V4.6 types them: TYPE A.TXT,B.TXT heads only B.TXT */
  var specs=list(a),n=+after||0,later=specs.length>1,stop=null;
  specs.forEach(function(spec){
    if(stop)return;
    var S=parse(spec);
    if(!S.dot){S.typ='lis';S.dot=true}
    if(S.nl)return; /* TYPE NL: types nothing: the null device is at its end at once */
    if(S.kind==='tt'){ /* the terminal: each line read is typed back, until CTRL/Z; a spec after it with no device of its own is on TT: too, under its name, TT:[]A.TXT; (VAX/VMS V4.6) */
      stop=specs.slice(specs.indexOf(spec)+1).map(function(x){return /^[a-z0-9$_]+:/i.test(x)?x:'TT:'+x});
      if(n++>0)say([' ',recSpec(S),' ']);
      readTT(function(l){P.typeLine(l)},function(){if(stop.length)V.type.run(stop,q,raw,n)},true);
      return;
    }
    if(S.kind==='lp'){err('%TYPE-W-OPENIN, error opening '+fullSpec(S)+' as input',/[*%]/.test(spec)?WLD:FNF);return} /* the spooled printer has no files: LPA0:[GUEST].LIS; (VAX/VMS V4.6, r7-vms/vax/f18c.txt, g1a.txt) */
    if(S.bad){err('%TYPE-W-SEARCHFAIL, error searching for '+inSpec(S),S.bad);return} /* NOSUCHDEV:[GUEST]X.TXT;, MUA0:[]X.TXT; */
    if(mfdShut(S)){err('%TYPE-W-SEARCHFAIL, error searching for '+fullSpec(S),PRV);return}
    var dir=folder(S.abs),L=dir?filesOf(S,dir):[];
    if(!L.length){err('%TYPE-W-SEARCHFAIL, error searching for '+fullSpec(S),FNF);return}
    var wild=/[*%]/.test(spec);
    L.forEach(function(e){
      var F=Object.assign({},S,{name:e.name,typ:e.typ,ver:String(e.ver)}),head=n++>0||wild;
      function one(){
        if(e.node.prot){err('%TYPE-W-OPENIN, error opening '+fullSpec(F)+' as input',PRV);return}
        if(locked(e.node)){err('%TYPE-W-OPENIN, error opening '+fullSpec(F)+' as input',FLK);return} /* a file DCL has open for writing (VAX/VMS V4.6) */
        if(head)say([' ',fullSpec(F),' ']);
        if(e.node.bin){typeBinary(e);return}
        say(P.text(e.node));
      }
      if(wild||later)P.queue(one);else one();
    });
  });
},['backup','before','by_owner','confirm','created','exclude','expired','modified','since','output','page']);
/* TYPE of an image or another binary file: its 512-byte fixed-length records, each written to the terminal as it is, with a
   carriage return and line feed after it. The terminal is No Eightbit, so the eighth bit is dropped; the VT100 ignores the
   other control characters but for the carriage return, the line feed (which keeps the column), the backspace, the tab and
   ESC's sequences; the driver wraps at 80. What shows is the image header's names (the image's own, its ident, the linker's,
   the shareable images it is linked with) among the stray characters of the code */
var SHARED={moria:['PASRTL','LIBRTL','MTHRTL','SMGSHR'],conquest:['PASRTL','LIBRTL','MTHRTL','SMGSHR'],monster:['PASRTL','LIBRTL','MTHRTL'],
  startrek:['FORRTL','LIBRTL','MTHRTL'],empire:['VAXCRTL','LIBRTL','MTHRTL'],adventure:['FORRTL','LIBRTL','MTHRTL']};
function rng(seed){var h=seed>>>0;return function(){h=(Math.imul(h,1103515245)+12345)>>>0;return h>>>16}}
/* block 1 of an image the disk's own copy is not there for (the games, or blocks.js not loaded): built in the form V4.6's images
   have (as TYPE.EXE's, EDT.EXE's and MAIL.EXE's headers on the V4.6 system disk): the fixed part (header size %XA8, IHD ids
   "0205", one header block, the link flags, the ident the link time gives, the fixup section's address), the transfer address,
   the image name, ident, link time and linker's ident ("04-00"), then the image section descriptors: the image's own sections
   from VBN 2, the fixup section last, the user stack (demand zero), each shareable image it is linked with (as LIBRTL_001,
   MTHRTL_001 and SMGSHR_001 are in V4.6's own images; PASRTL, FORRTL and VAXCRTL alike), a 0 word, and %XFF to the end. The
   sections' sizes and the games' idents are made up: unverified (built from the format) */
var SHRISD={LIBRTL:[0x82,0x0100000d],MTHRTL:[0x79,0x8100800c],SMGSHR:[0x83,0x01000066]};
function imageHeader(e,R){
  var B=new Array(512).fill(0),at=0,name=up(e.name),k=Math.max(4,vblocks(e.node)),
    d=e.node.date||P.systemDate,t=BigInt(Math.round(new Date(d).getTime()))*10000n+35067168000000000n; /* the link time, as a VMS quadword */
  function b(n){B[at++]=n&255}function w(n){b(n);b(n>>8)}function l(n){w(n&65535);w(n>>>16)}
  function c(s,len){var s0=at;b(s.length);for(var i=0;i<s.length;i++)b(s.charCodeAt(i));at=s0+len}
  var q=[];for(var i=0;i<8;i++)q.push(Number((t>>BigInt(8*i))&255n));
  var p1=Math.max(1,Math.round((k-3)/20)),p2=k-3-p1,fix=1+p1+p2;
  w(0xA8);w(0x30);w(0x44);w(0x58);w(0);w(0);'0205'.split('').forEach(function(x){b(x.charCodeAt(0))});
  b(1);b(1);w(0);l(-1);l(-1);l(0);b(0x28);b(0);b(0);b(1);q.slice(2,6).forEach(b);l(0);l(fix*512);
  l(0x200+(R()%(p2*64||64))*8);l(0);l(0);
  at=0x58;c(name,40);c(/^(moria|monster|conquest)$/.test(e.name)?'V4.8':'01',16);q.forEach(b);c('04-00',16);
  w(0x10);w(p1);l(1);l(0x8a);l(2);
  w(0x10);w(p2);l(1+p1);l(0x80);l(2+p1);
  w(0x10);w(1);l(fix);l(0x40a);l(k);
  w(0x0C);w(0x14);l(0x3fffec);l(0xfd00008c);
  (SHARED[e.name]||['LIBRTL']).forEach(function(lib){var x=SHRISD[lib]||[0x80+R()%16,0x01000001],n=lib+'_001';w(21+n.length);w(x[0]);l(0);l(0x03000021);l(0);l(x[1]);c(n,1+n.length)});
  w(0);while(at<512)b(0xFF);
  return B;
}
var REAL={},WREAL={}; /* the blocks blocks.js has, and the whole files blocks/*.js have, as bytes */
/* the system's images and libraries the disk has whole (blocks/DIR-NAME.js; the volume's own [SYSEXE]SYSBOOT.EXE is [SYS0.SYSEXE]'s) */
var WHOLE=('sysexe-authorize sysexe-backup sysexe-dcl sysexe-directory sysexe-edt sysexe-loginout sysexe-mail sysexe-phone sysexe-set sysexe-show sysexe-sys '+
  'sysexe-sysboot sysexe-sysgen sysexe-sysinit sysexe-type sysexe-vmb syslib-dcltables syslib-librtl syslib-starlet sysmsg-sysmsg syshlp-acledt syshlp-anlrmshlp '+
  'syshlp-cafhelp syshlp-debughlp syshlp-diskquota syshlp-edfhlp syshlp-edthelp syshlp-exchnghlp syshlp-helplib syshlp-instalhlp syshlp-latcp syshlp-mailhelp '+
  'syshlp-mnrhelp syshlp-ncphelp syshlp-patchhelp syshlp-phonehelp syshlp-sda syshlp-shwclhelp syshlp-sysgen syshlp-teco syshlp-tpuhelp syshlp-uafhelp '+
  'syshlp-vmstlrhlp syshlp-wp').split(' ');
function wholeOf(e){ /* {p: its path in blocks/*.js, js: the file}, or null */
  var p=P.pathOf(e.node).replace(/;\d+$/,'').replace(/^\/sysexe\//,'/sys0/sysexe/'),m=/^\/sys0\/([a-z]+)\/([a-z0-9]+)\.(exe|olb|hlb)$/.exec(p);
  return e.node.bin&&m&&WHOLE.indexOf(m[1]+'-'+m[2])>=0?{p:p,js:'blocks/'+m[1]+'-'+m[2]+'.js'}:null;
}
function realBlock(e,i){ /* block i (from 0) as blocks/*.js or blocks.js has it, or null */
  var w=wholeOf(e),W=w&&WREAL[w.p];
  if(W&&W.length===vblocks(e.node)*512)return Array.from(W.subarray(i*512,(i+1)*512)); /* the file as the disk has it (not one written over it) */
  var p=P.pathOf(e.node).replace(/;\d+$/,''),x=P.vmsBlocks&&P.vmsBlocks[p];
  if(!x)return null;
  if(!REAL[p])REAL[p]=atob(x).split('').map(function(ch){return ch.charCodeAt(0)});
  return REAL[p].length>=(i+1)*512?REAL[p].slice(i*512,(i+1)*512):null;
}
function inflateWhole(p){ /* a whole file's bytes, from its deflated base64 */
  var x=P.vmsWhole&&P.vmsWhole[p];
  if(!x||typeof DecompressionStream==='undefined')return Promise.resolve();
  var b=atob(x),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function(ab){WREAL[p]=new Uint8Array(ab);delete P.vmsWhole[p]},function(){});
}
function needBlocks(then,e){ /* blocks.js, loaded the first time an image or library is read, and the file e whole (then, whether they came or not) */
  var w=e&&wholeOf(e);
  if(P.vmsBlocks&&(!w||WREAL[w.p])){then();return}
  if(!P.vmsBlocks)P.queue(function(){return P.load(['blocks.js']).then(function(){})});
  if(w&&!WREAL[w.p])P.queue(function(){return P.load([w.js]).then(function(){return inflateWhole(w.p)})});
  P.queue(then);
}
function record(e,i){ /* one 512-byte block: the header, or code and data, many of whose bytes are 0 */
  var R=rng(P.hash(e.name+'.'+e.typ+';'+i,1<<30));
  var r0=realBlock(e,i);if(r0)return r0;
  if(i===0&&e.typ==='exe'&&!/^(sysboot|vmb)$/.test(e.name))return imageHeader(e,R); /* SYSBOOT and VMB are no images: code from the first byte */
  var B=[];
  for(var k=0;k<512;k++){var r=R();B.push(r%7<3?0:r%5===0?(r>>3)&15:(r>>4)&255)}
  return B;
}
function screenOf(B){ /* what the terminal shows of one record: its lines */
  var L=[],row=[],col=0;
  function nl(){L.push(row.join('').trimEnd());row=[]}
  for(var k=0;k<B.length;k++){
    var b=B[k]&127;
    if(b>=32&&b<127){if(col>=80){col=0;nl()}while(row.length<col)row.push(' ');row[col++]=String.fromCharCode(b);continue}
    if(b===10||b===11||b===12)nl();
    else if(b===13)col=0;
    else if(b===8)col=Math.max(0,col-1);
    else if(b===9)col=Math.min(79,(col>>3)+1<<3);
    else if(b===27){ /* ESC and what follows it: a CSI sequence to its final character, else one character */
      if((B[k+1]&127)===91){k++;while(k+1<B.length&&!((B[k+1]&127)>=64&&(B[k+1]&127)<127))k++}
      k++;
    }
  }
  L.push(row.join('').trimEnd());
  return L;
}
/* TYPE of a mail file: its records, as RMS reads an indexed file in turn. Each message has three: its text (the time it
   was sent as a VMS quadword, then each line with its length before it), its folder's (the time again, and the folder's
   name), and its heading (from, to and subject, each with its length). As VAX/VMS V4.6 types DUA0:[GUEST]MAIL.MAI */
function quad(ms){var v=(BigInt(Math.round(ms))+3506716800000n)*10000n,B=[];for(var i=0;i<8;i++){B.push(Number(v&255n));v>>=8n}return B}
function bytes(t){return String(t).split('').map(function(c){return c.charCodeAt(0)&255})}
/* the blocks a file uses: a text file's as RMS lays it out, each record its length in a word (and a print-control word for VFC), padded
   to a word, as DUMP and ANALYZE/RMS_FILE show it (VAX/VMS V4.6, r7-vms/vax/g2vb.txt, g3vc.txt); others' as they are */
function vblocks(n){
  if(n.type==='d'||n.bin)return Math.ceil(P.fsize(n)/512);
  var t=0;P.text(n).forEach(function(l){var m=bytes(String(l)).length+(n.vfc?2:0);t+=2+m+(m&1)});
  return Math.ceil(t/512);
}
function typeMail(L){
  var R=[];
  L.forEach(function(m){
    var k=quad(m.d),text=k.concat([0,4],new Array(42).fill(0)),body=m.body[0]==='\u0002'?P.profile.mail:m.body;
    body.forEach(function(l){var t=bytes(P.lineOf(l)[0]).slice(0,255);text=text.concat([t.length,0],t)});
    R.push(text.concat([0xc0,0xc6]));
    R.push(k.concat([0,m.f.length],bytes(m.f),new Array(Math.max(0,39-m.f.length)).fill(0),[1,0,0,0,0,0,0,0],k,[0,4,0,0,0,10,10,10,10]));
    R.push([0].concat(bytes(String(m.from).padEnd(12)),[1,0,m.to.length,0],bytes(m.to),[2,0,m.subj.length,0],bytes(m.subj),[5,0,4,0,2,0,0,0]));
  });
  var i=0;
  (function next(){P.queue(function(){if(i>=R.length)return;say(screenOf(R[i++]));next()})})();
}
function typeBinary(e){
  var M=e.typ==='mai'&&P.vmsMailbox.parse(e.node);
  if(M){typeMail(M);return}
  var n=vblocks(e.node)||1,i=0;
  needBlocks(function next(){P.queue(function(){if(i>=n)return;say(screenOf(record(e,i++)));next()})},e);
}
verb('copy',2,function(a,q,raw){
  if(a.length<2){need(raw,a.length?'_To: ':'_From: ');return}
  /* a list or a wildcard: each file in turn; to one file named outright they go one after another into one new file (the first
     COPIED, the rest APPENDED), else each to its own. /LOG says so of each (blocks copied from a disk file to a disk file,
     records otherwise) and, of more than one file made, NEWFILES (VAX/VMS V4.6, r7-vms/vax/g1a.txt, g2va.txt) */
  var log=has(q,'log'),specs=list([a[0]]),O=parse(a[1]),made=0,into=null,wildOut=/[*%]/.test(a[1])||!O.name,stop=false;
  function msg(x){if(log)P.typeLine(x)}
  function n2(L){return plural(L.length,'record')}
  function one(r){
  var inName=r.e?dirName(r.S.abs,r.S.dev)+show(r.e):'',outDev=(up(a[1]).match(/^[^:]*:/)||[up(a[1])])[0]; /* NL:, TT:, LPA0: (LPA0:ZZ.LIS too) */
  if(r.S.kind==='tt'&&O.kind==='lp'){readTT(null,function(L){lpSpool(up(O.name||''),L);msg('%COPY-S-COPIED, _'+tt()+': copied to '+outDev+' ('+n2(L)+')')});return} /* a job named as the output, blank for none (VAX/VMS V4.6, r7-vms/vax/g2va.txt) */
  if(r.S.kind==='tt'){if(!O.bad)readTT(null,function(L){var T=from(parse(a[1]),{name:r.S.name,typ:r.S.typ}),v=writeNew(T,L);if(v)msg('%COPY-S-COPIED, _'+tt()+': copied to '+dirName(T.abs,T.dev)+up(T.name+'.'+T.typ)+';'+v+' ('+n2(L)+')')});return} /* the lines typed, until CTRL/Z (VAX/VMS V4.6) */
  if(r.S.kind==='lp'){err('%COPY-E-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);return} /* the spooled printer has no files (VAX/VMS V4.6, r7-vms/vax/f18c.txt) */
  if(rec(r.S)){ /* from the null device, an empty file (VAX/VMS V4.6) */
    if(!O.nl&&O.kind!=='lp'&&!O.bad)writeNew(from(parse(a[1]),{name:r.S.name,typ:r.S.typ}),[]);
    return;
  }
  if(r.S.bad){err('%COPY-'+(r.S.dirx?'F':'E')+'-OPENIN, error opening '+inSpec(r.S)+' as input',r.S.bad);return} /* NOSUCHDEV:[GUEST]X.TXT; (VAX/VMS V4.6) */
  if(!r.e){err(/[*%]/.test(r.spec)?'%COPY-E-SEARCHFAIL, error searching for '+fullSpec(r.S):'%COPY-E-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);return} /* a file named outright: OPENIN (VAX/VMS V4.6) */
  if(r.e.node.prot){err('%COPY-E-OPENIN, error opening '+fullSpec(r.S)+' as input',PRV);return}
  if(locked(r.e.node)){err('%COPY-E-OPENIN, error opening '+dirName(r.S.abs,r.S.dev)+show(r.e)+' as input',FLK);return} /* DUA0:[GUEST]LOCK.TXT;1 (VAX/VMS V4.6) */
  var L=P.text(r.e.node),recs=' copied to '+outDev+' ('+n2(L)+')';
  if(O.kind==='lp'){lpSpool(up(O.name||r.e.name),L);made++;msg('%COPY-S-COPIED, '+inName+recs);return} /* to the spooled printer: a print job named as the output, or the input (VAX/VMS V4.6, r7-vms/vax/f18c.txt, f18c.lpt, g1a.txt, g2va.txt) */
  if(O.nl){msg('%COPY-S-COPIED, '+inName+recs);return} /* to the null device: nothing written (VAX/VMS V4.6) */
  if(O.kind==='tt'){say(L);msg('%COPY-S-COPIED, '+inName+recs);return} /* to the terminal: typed (VAX/VMS V4.6) */
  if(O.kind==='mt'){var T=from(O,r.e);err('%COPY-E-OPENOUT, error opening '+fullSpec(Object.assign(T,{ver:O.ver||(!O.name||O.name==='*'?String(r.e.ver):'')}))+' as output',O.bad,'%COPY-W-NOTCOPIED, '+dirName(r.S.abs,r.S.dev)+show(r.e)+' not copied');return} /* MUA0:[GUEST]A.TXT;1, the input's name and version; a name given has none, MUA0:[GUEST]B.TXT; (VAX/VMS V4.6) */
  if(O.bad){err('%COPY-'+(O.dirx?'F':'E')+'-OPENOUT, error opening '+fullSpec(O)+' as output',O.bad);return} /* the output spec as given: NOSUCHDEV: alone is NOSUCHDEV:[GUEST].; */
  if(into){if(P.writeFile(into.path,L,true))msg('%COPY-S-APPENDED, '+inName+' appended to '+into.name+' ('+n2(L)+')');return}
  if(!folder(O.abs)){err('%COPY-E-OPENOUT, error opening '+fullSpec(O)+' as output','-RMS-E-DNF, directory not found','-SYSTEM-W-NOSUCHFILE, no such file');stop=true;return} /* the output spec as given, and no more files tried (VAX/VMS V4.6, r7-vms/vax/g2va.txt, g2vd.txt) */
  var T2=from(parse(a[1]),r.e),v=writeNew(T2,L);if(!v)return;
  var outName=dirName(T2.abs,T2.dev)+up(T2.name+'.'+T2.typ)+';'+v,b=vblocks(r.e.node);made++;
  if(!wildOut)into={path:(T2.abs==='/'?'':T2.abs)+'/'+T2.name+'.'+T2.typ+';'+v,name:outName};
  msg('%COPY-S-COPIED, '+inName+' copied to '+outName+' ('+(b?plural(b,'block'):n2(L))+')');
  }
  specs.forEach(function(spec){
    if(stop)return;
    var r=pick(spec);r.spec=spec;
    if(!r.dir||!r.e||!/[*%]/.test(spec)){one(r);return}
    versions(matches(r.S,r.dir),r.S).filter(function(e){return e.node.type!=='d'}).forEach(function(e){if(!stop)one({S:r.S,dir:r.dir,e:e,spec:spec})});
  });
  if(made>1)msg('%COPY-S-NEWFILES, '+made+' files created');
},['backup','before','by_owner','confirm','created','exclude','expired','modified','since','allocation','concatenate','contiguous','extension','log','overlay','protection','read_check','replace','truncate','volume','write_check']);
verb('rename',3,function(a,q,raw){
  if(a.length<2){need(raw,a.length?'_To: ':'_From: ');return}
  /* a wildcard renames each file it finds; /LOG names each (VAX/VMS V4.6, r7-vms/vax/g2va.txt) */
  var r0=pick(a[0]);
  if(r0.dir&&r0.e&&/[*%]/.test(a[0])){versions(matches(r0.S,r0.dir),r0.S).filter(function(e){return e.node.type!=='d'}).forEach(function(e){one({S:r0.S,dir:r0.dir,e:e})});return}
  one(r0);
  function one(r){
  var O=parse(a[1]);
  if(rec(r.S)){err('%RENAME-E-OPENIN, error opening '+fullSpec(r.S)+' as input',r.S.kind==='lp'?FNF:IOP);return} /* VAX/VMS V4.6; the spooled printer has no files (r7-vms/vax/g1a.txt) */
  if(r.S.bad){err('%RENAME-E-SEARCHFAIL, error searching for '+inSpec(r.S),r.S.bad);return}
  if(!r.e){err('%RENAME-E-SEARCHFAIL, error searching for '+fullSpec(r.S),FNF);return}
  if(/^(nl|mt|tt)$/.test(O.kind)){err('%RENAME-E-NOTRENAMED, '+dirName(r.S.abs,r.S.dev)+show(r.e)+' not renamed','-RENAME-E-NOTSAMEDEV, Cannot RENAME to a different device');return} /* VAX/VMS V4.6 */
  if(O.bad&&O.kind!=='lp'){err('%RENAME-E-OPENOUT, error opening '+fullSpec(O)+' as output',O.bad);return} /* VAX/VMS V4.6. Onto the spooled printer: renamed in the default directory on the disk it spools to (VAX/VMS V4.6, r7-vms/vax/g1a.txt) */
  var T=from(parse(a[1]),r.e),dir=folder(T.abs);
  if(!dir||r.e.node.prot||r.e.node.type==='d'||!P.canWrite(P.pathOf(r.e.node))||!P.canWrite(P.pathOf(dir).replace(/\/$/,'')+'/x')){err('%SYSTEM-F-NOPRIV, no privilege for attempted operation');return}
  var v=nextVersion(dir,T),k=T.name+'.'+T.typ+';'+v,n=r.e.node,was=P.pathOf(n);
  delete r.dir.kids[r.e.key];
  n.name=k;n.parent=dir;dir.kids[k]=n;
  if(P.vmsRenamed)P.vmsRenamed(was,n); /* the same file under a new name (wreck.js: SYSBOOT.EXE) */
  delete n.store; /* no longer the EMPSAVE.DAT that stands for the saved game */
  if(has(q,'log'))P.typeLine('%RENAME-I-RENAMED, '+dirName(r.S.abs,r.S.dev)+show(r.e)+' renamed to '+dirName(T.abs,T.dev)+up(k));
  }
},['backup','before','by_owner','confirm','created','exclude','expired','modified','since','log','new_version']);
verb('delete',3,function(a,q,raw){
  if(has(q,'symbol')){ /* DELETE/SYMBOL [/LOCAL|/GLOBAL] name, or /ALL */
    var T=SYM[has(q,'global')?'global':'local'];
    if(has(q,'all')){Object.keys(T).forEach(function(k){delete T[k]});return}
    if(!a.length){need(raw,'_Symbol: ');return}
    if(!P.has(T,up(a[0]))){err('%DCL-W-UNDSYM, undefined symbol - check validity and spelling');return} /* no symbol named after it (VAX/VMS V4.6) */
    delete T[up(a[0])];return;
  }
  if(has(q,'entry')){var j=lpEntry(q,a);if(j)QUEUE.splice(QUEUE.indexOf(j),1);return} /* DELETE/ENTRY=n SYS$PRINT: a job taken off the queue */
  if(has(q,'key'))return; /* no key definitions here */
  if(!a.length){need(raw,'_File: ');return}
  var nd=0,nb=0; /* /LOG: each file deleted, with the blocks it had (two to a cluster), and the total of more than one (VAX/VMS V4.6, r7-vms/vax/g2va.txt) */
  list(a).forEach(function(spec){
    var S=parse(spec);
    if(S.ver===null){err('%DELETE-E-DELVER, explicit version number or wild card required');return}
    if(S.kind==='lp'&&!/[*%]/.test(S.name+S.typ+S.ver))return; /* the spooled printer: done, nothing said, and nothing deleted (VAX/VMS V4.6, r7-vms/vax/g1a.txt) */
    if(rec(S)){err('%DELETE-W-FILNOTDEL, error deleting '+fullSpec(S),/[*%]/.test(S.name+S.typ+S.ver)?WLD:IOP);return} /* VAX/VMS V4.6: NL:[GUEST]A.TXT;1 */
    if(S.bad){err('%DELETE-W-SEARCHFAIL, error searching for '+inSpec(S),S.bad);return} /* VAX/VMS V4.6 */
    if(mfdShut(S)){err('%DELETE-W-SEARCHFAIL, error searching for '+fullSpec(S),PRV);return}
    var dir=folder(S.abs),L=dir?versions(matches(S,dir),S):[];
    if(!L.length){err('%DELETE-W-SEARCHFAIL, error searching for '+fullSpec(S),FNF);return}
    L.forEach(function(e){
      var full=e.node.type==='d'&&Object.keys(e.node.kids).length;
      if(S.abs==='/'&&(e.typ==='sys'||e.name==='000000')||(rootish()?!systemD(e):full||e.node.prot||!P.canWrite(P.pathOf(e.node)))){ /* the volume's reserved files are no one's to delete; SYSTEM may delete any other, FIELD what S:D lets him */
        err('%DELETE-W-FILNOTDEL, error deleting '+dirName(S.abs,S.dev)+show(e),PRV);
        return;
      }
      if(full){err('%DELETE-W-FILNOTDEL, error deleting '+dirName(S.abs,S.dev)+show(e),'-RMS-E-MKD, ACP could not mark file for deletion','-SYSTEM-F-DIRNOTEMPTY, directory file is not empty');return} /* VAX/VMS V4.6 */
      if(locked(e.node)){err('%DELETE-W-FILNOTDEL, error deleting '+dirName(S.abs,S.dev)+show(e),FLK);return} /* open for writing (OPEN/WRITE): kept; one open for reading goes (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
      var b=allocOf(e.node);gone(e.node);delete dir.kids[e.key];nd++;nb+=b;
      if(has(q,'log'))P.typeLine('%DELETE-I-FILDEL, '+dirName(S.abs,S.dev)+show(e)+' deleted ('+plural(b,'block')+')');
    });
  });
  if(nd>1&&has(q,'log'))P.typeLine('%DELETE-I-TOTAL, '+plural(nd,'file')+' deleted ('+plural(nb,'block')+')');
},['backup','before','by_owner','confirm','created','exclude','expired','modified','since','erase','log','entry','symbol','key','all','global','local']);
function allocOf(n){var b=n.type==='d'?1:vblocks(n);return b+(b&1)} /* the blocks a file has, in clusters of two (as F$FILE_ATTRIBUTES ALQ) */
/* INITIALIZE device label, and DISMOUNT device: both disks here are mounted /SYSTEM, and VAX/VMS V4.6 initializes no
   mounted volume, for SYSTEM as for anyone; nor will it dismount the system disk, DUA0:. MUA0:, the tape drive, has no tape
   on it. The words are those V4.6 gives */
function devName(w){ /* the device a name means, its logical names put in: DUA0:, or as typed */
  var n=up(String(w||'').replace(/^_/,'').replace(/:.*$/,''));
  for(var i=0;i<8;i++){
    if(n==='SYS$SYSROOT')return 'DUA0:';
    var t=lnm(n);if(t===null)break;
    if(/\[/.test(t))return up(t).replace(/^_/,'').replace(/:.*$/,'')+':';
    n=up(t).replace(/^_/,'').replace(/:.*$/,'');
  }
  return n+':';
}
var DUA1OFF=false;
verb('initialize',3,function(a,q,raw){
  if(a.length<2){need(raw,a.length?'_Label: ':'_Device: ');return}
  var d=devName(a[0]);
  if(d==='DUA0:'||d==='DUA1:'&&!DUA1OFF){err('%INIT-F-DEVMOUNT, device is already mounted');return}
  if(d==='DUA1:'){if(!bypass())err('%INIT-F-NOPRIV, no privilege for attempted operation');return} /* dismounted: SYSTEM may write a new volume on it, the guest may not (VAX/VMS V4.6) */
  if(d==='MUA0:'){err('%INIT-F-VOLINV, volume is not software enabled');return} /* no tape on the drive */
  err('%INIT-F-NOSUCHDEV, no such device available');
},['access','accessed','cluster_size','data_check','density','directories','erase','extension','file_protection','groups','headers','highwater','index','label','maximum_files','overhead','override','owner_uic','protection','share','structure','system','user_name','verified','windows']);
verb('dismount',4,function(a,q,raw){
  if(!a.length){need(raw,'_Device: ');return}
  var d=devName(a[0]);
  if(d==='DUA0:'||d==='DUA1:'&&!DUA1OFF){ /* both mounted /SYSTEM: SYSNAM is needed first (VAX/VMS V4.6) */
    if(!bypass()){err('%SYSTEM-F-NOSYSNAM, operation requires SYSNAM privilege');return} /* FIELD has no SYSNAM either */
    if(d==='DUA0:'){err('%DISM-F-SYSDEV, The system device cannot be dismounted');return}
    DUA1OFF=true;delete LNM.system['DISK$USERDISK'];return; /* USERDISK, whose files are not kept here, until the next start; its DISK$ name goes with it */
  }
  if(d==='MUA0:'||d==='DUA1:'){err('%SYSTEM-F-DEVNOTMOUNT, device is not mounted');return}
  err('%SYSTEM-W-NOSUCHDEV, no such device available');
},['abort','cluster','unit','unload']);
verb('purge',2,function(a,q){ /* keep only the newest of each; /LOG names each file deleted, the total of more than one, or that none was (VAX/VMS V4.6, r7-vms/vax/g2va.txt, g2vd.txt) */
  var nd=0,nb=0,log=has(q,'log');
  purge1(a);
  if(!log)return;
  if(nd>1)P.typeLine('%PURGE-I-TOTAL, '+plural(nd,'file')+' deleted ('+plural(nb,'block')+')');
  if(!nd)P.typeLine('%PURGE-I-NOFILPURG, no files purged');
  function purge1(a){
  var S=parse(a[0]||'*.*'),dir=!S.bad&&folder(S.abs);
  if(S.dirx){err('%PURGE-W-SEARCHFAIL, error searching for '+S.dirx,S.bad);return}
  if(rec(S))return; /* the null device and the printer: nothing to purge (VAX/VMS V4.6) */
  if(S.bad){err('%PURGE-W-SEARCHFAIL, error searching for '+inSpec({abs:S.abs,dev:S.dev,kind:S.kind,name:S.name||'*',typ:S.dot?S.typ:'*',ver:'*'}),S.bad);return} /* NOSUCHDEV:[GUEST]*.*;* (VAX/VMS V4.6) */
  if(mfdShut(S,true)){err('%PURGE-W-SEARCHFAIL, error searching for '+fullSpec({abs:S.abs,dev:S.dev,name:S.name||'*',typ:S.dot?S.typ:'*',ver:'*'}),PRV);return}
  if(!dir)return;
  var keep={},L=matches(S,dir);
  if(!L.length){err('%PURGE-W-SEARCHFAIL, error searching for '+fullSpec({abs:S.abs,dev:S.dev,name:S.name||'*',typ:S.dot?S.typ:'*',ver:'*'}),FNF);return} /* PURGE NOSUCH.TXT: NOSUCH.TXT;* (VAX/VMS V4.6) */
  latest(L).forEach(function(e){keep[e.key]=true});
  L.forEach(function(e){if(!keep[e.key]&&e.node.type!=='d'&&!e.node.prot&&P.canWrite(P.pathOf(e.node))){
    if(locked(e.node)){err('%PURGE-W-FILNOTPUR, error deleting '+dirName(S.abs,S.dev)+show(e),FLK);return} /* open for writing: kept (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
    var b=allocOf(e.node);gone(e.node);delete dir.kids[e.key];nd++;nb+=b;if(log)P.typeLine('%PURGE-I-FILPURG, '+dirName(S.abs,S.dev)+show(e)+' deleted ('+plural(b,'block')+')')}});
  }
},['backup','before','by_owner','confirm','created','exclude','expired','modified','since','erase','keep','log']);
verb('create',2,function(a,q,raw){
  if(!a.length){need(raw,'_File: ');return}
  if(has(q,'directory')){
    var S=parse(a[0]);
    if(S.dirx){err('%CREATE-E-DIRNOTCRE, '+S.dirx+' directory file not created',S.bad);return} /* VAX/VMS V4.6: BAZ:[FOO] */
    if(S.kind==='lp'){P.typeLine('%CREATE-I-EXISTS, '+dirName(S.abs,S.dev)+' already exists');return} /* the spooled printer (VAX/VMS V4.6, r7-vms/vax/g1a.txt) */
    if(S.bad){err('%CREATE-E-DIRNOTCRE, '+dirName(S.abs,S.dev)+' directory file not created',S.kind==='nodev'?'-SYSTEM-W-NOSUCHDEV, no such device available':notOurs(S)?'-SYSTEM-F-NOPRIV, no privilege for attempted operation':'-LIB-F-INVFILSPE, invalid file specification');return} /* VAX/VMS V4.6 */
    if(!P.canWrite(S.abs)){err('%CREATE-E-DIRNOTCRE, '+dirName(S.abs,S.dev)+' directory file not created','-SYSTEM-F-NOPRIV, no privilege for attempted operation');return}
    P.put(S.abs,'d',{owner:P.st.user,date:P.now()});
    if(has(q,'log'))P.typeLine('%CREATE-I-CREATED, '+dirName(S.abs,S.dev)+' created'); /* (VAX/VMS V4.6, r7-vms/vax/g2va.txt) */
    return;
  }
  var C=parse(a[0]);
  if(C.kind==='tt'){readTT(function(l){P.typeLine(l)});return} /* to the terminal: each line typed back as it is written (VAX/VMS V4.6) */
  if(rec(C)){P.input([],function(L){if(C.kind==='lp'&&Array.isArray(L))lpSpool(up(C.name||''),L)});return} /* to the null device, or the spooled printer: read and gone, or a print job (none for no lines; VAX/VMS V4.6, r7-vms/vax/f18c.txt, g1a.txt) */
  if(C.bad){err('%CREATE-E-OPENOUT, error opening '+fullSpec(C)+' as output',C.bad);return} /* before any line is read (VAX/VMS V4.6) */
  P.input([],function(L){writeNew(a[0],L)});
},['directory','log','owner_uic','protection','volume','version_limit']);
P.dirClash=function(abs){err('%CREATE-E-DIRNOTCRE, '+dirName(abs)+' directory file not created','-SYSTEM-W-DUPFILENAME, duplicate file name')}; /* at boot: a directory of the guest's that a file of the site's now has the name of */
verb('edit',2,function(a,q,raw,buf){ /* EDT, in its line mode. buf: a buffer for MAIL's SEND/EDIT, {lines, done(lines or null)}, no file */
  if(!a.length&&!buf){need(raw,'_File: ');return}
  var r=buf?{S:null,e:null}:pick(a[0]);
  var none=r.S&&rec(r.S); /* the null device or the printer: opened, with nothing in it; the printer cannot be read (VAX/VMS V4.6) */
  var tty=!buf&&!!r.S&&r.S.kind==='tt',eof=!tty; /* the input on the terminal: read a record at a time, as EDT needs the next (below) */
  if(r.S&&r.S.bad&&!none){err('%EDT-F-OPENIN, error opening '+fullSpec(r.S)+' as input',r.S.bad);return} /* VAX/VMS V4.6: NOSUCHDEV:[GUEST]X.TXT; */
  if(r.e&&r.e.node.prot){err('%EDT-F-OPENIN, error opening '+fullSpec(r.S)+' as input',PRV);return} /* EDT does not start (VAX/VMS V4.6) */
  /* the journal: NAME.JOU, the input file's name, a new version in the default directory, each line typed recorded in it.
     EXIT and QUIT delete it; CTRL/Y leaves it there. A directory the visitor cannot write in: EDT does not start (VAX/VMS V4.6:
     J.JOU;1 1 block after INSERT and a line, LOGIN.JOU;1 0 with nothing typed; from DUA0:[000000], %EDT-F-OPENOUT) */
  var J=[],jdir=!buf&&r.S&&r.S.name&&folder(P.st.cwd),jkey=null;
  if(jdir){
    var JS={abs:P.st.cwd,dev:DEFDEV,name:r.S.name,typ:'jou',dot:true},jv=nextVersion(jdir,JS);
    if(!P.writeFile((P.st.cwd==='/'?'':P.st.cwd)+'/'+r.S.name+'.jou;'+jv,[],false)){err('%EDT-F-OPENOUT, error opening '+fullSpec(JS)+' as output',PRV);return}
    jkey=r.S.name+'.jou;'+jv;
  }
  function jrec(l){if(jkey&&jdir.kids[jkey]){J.push(l);P.writeFile((P.st.cwd==='/'?'':P.st.cwd)+'/'+jkey,J,false)}} /* (the default directory is the same as long as EDT runs) */
  function jend(){if(jkey)delete jdir.kids[jkey]}
  /* line mode, as VAX/VMS V4.6's EDT gives it: an existing file's first line is typed, with its line number; a new file
     is "Input file does not exist" and [EOB]. Each line's number is right-aligned in five columns, the text in column 13.
     INSERT puts lines before the current one, each read at column 13, numbered between its neighbours (1.1, 1.2 ...) or
     on from the last at the end, until CTRL/Z, and then types the current line again. RETURN types the next line, TYPE n
     line n, TYPE WHOLE them all. A word it does not know is "Unrecognized command" under a caret. EXIT names the file
     it wrote and its lines ("No lines" for none) */
  var U=100000,B=(buf?buf.lines:r.e?P.text(r.e.node):[]).map(function(t,i){return {n:(i+1)*U,t:t}}),cur=0;
  function num(n){var i=Math.floor(n/U),f=n%U?('.'+String(n%U).padStart(5,'0')).replace(/0+$/,''):'';return (String(i).padStart(5)+f).padEnd(12)}
  function line(i){return i<B.length?num(B[i].n)+B[i].t:'[EOB]'}
  /* HELP in line mode: EDT's own library, SYS$HELP:EDTHELP.HLB, as V4.6's EDT types it (help.js): no screens and no prompts, the
     text from the left margin, then the * prompt again. HELP alone is its HELP topic with the list of every command */
  function edtHelp(t){helpLib('EDTHELP',['help.js','edthelp.js'],function(tree){P.say(P.vmsHelp.text(tree,t,0))},true)}
  if(!r.e&&!buf&&(!none||r.S.kind==='lp'))P.typeLine('Input file does not exist'); /* the spooled printer too (VAX/VMS V4.6, r7-vms/vax/f18c.txt) */
  if(!tty)P.typeLine(line(0));
  /* an input file on the terminal, as VAX/VMS V4.6's EDT reads it: no prompt and no "Input file does not exist"; the first
     record at the start, the next when RETURN steps past the last line read, the rest at TYPE WHOLE, each typed with its
     number as it comes, until CTRL/Z ends the file ([EOB]). EXIT writes the buffer back onto the terminal, then each
     record still to come, and names it with its lines: TT:[]A.TXT; 2 lines */
  function more(then){ /* the next record, onto the end of the buffer: then(true), or then(false) at the end of the file */
    if(eof){then(false);return}
    P.ask('',function(l){
      if(l===P.INT)return;
      if(l===null){eof=true;then(false);return}
      B.push({n:(B.length?Math.floor(B[B.length-1].n/U)*U:0)+U,t:l});then(true);
    });
  }
  function rest(each,done){(function go(){more(function(got){if(got){each(B.length-1);go()}else done()})})()} /* every record still to come */
  function insert(){
    var lo=cur?B[cur-1].n:0,hi=cur<B.length?B[cur].n:null,add=[];
    (function more(){
      P.ask('            ',function(l){
        if(typeof l==='string'&&l!==P.INT)jrec(l);
        if(l===null){
          var k=add.length,step=hi===null?U:[U/10,U/100,U/1000,U/10000,1].filter(function(s){return lo+s*k<hi})[0]||1;
          add.forEach(function(t,j){B.splice(cur+j,0,{n:lo+step*(j+1),t:t})});
          for(var q=cur+k;q<B.length&&B[q].n<=B[q-1].n;q++)B[q].n=B[q-1].n+1; /* steps of 0.1 to 0.00001 between the lines either side; none
            fitting, the next by 0.00001 and the lines after it renumbered as far as they must be: before 2 after 1.99999 the new line is
            2 and the old 2 2.00001 (VAX/VMS V4.6, r7-vms/vax/bsv7.txt, bsv8.txt) */
          cur+=k;P.typeLine(line(cur));loop();return;
        }
        add.push(l);more();
      });
    })();
  }
  function loop(){
    P.ask('*',function(text){
      if(text===null)return loop();
      if(typeof text==='string'&&text!==P.INT)jrec(text);
      var c=up(text.trim()),m;
      if(/^(EXIT|EX|QUIT|QUI)$/.test(c))jend();
      if(buf&&(c==='EXIT'||c==='EX'||c==='QUIT'||c==='QUI')){buf.done(c.charAt(0)==='E'?B.map(function(x){return x.t}):null);return}
      if((c==='EXIT'||c==='EX')&&none&&!tty){if(r.S.kind==='lp')lpSpool(up(r.S.name||''),B.map(function(x){return x.t}));P.typeLine((r.S.kind==='lp'?fullSpec(r.S):recSpec(r.S))+' '+(B.length?plural(B.length,'line'):'No lines'));return} /* onto the spooled printer, a job: LPA0:[GUEST]A.TXT; 1 line (VAX/VMS V4.6, r7-vms/vax/f18c.txt) */ /* the null device or the printer: written there, NL:[]A.TXT; 1 line (VAX/VMS V4.6) */
      if((c==='EXIT'||c==='EX')&&tty){
        P.say(B.map(function(x){return x.t}));
        rest(function(i){P.typeLine(B[i].t)},function(){P.typeLine(recSpec(r.S)+' '+(B.length?plural(B.length,'line'):'No lines'))});
        return;
      }
      if(c==='EXIT'||c==='EX'){
        var S=r.e?Object.assign({},r.S,{name:r.e.name,typ:r.e.typ,dot:true,ver:null}):parse(a[0]),eo=outSpec(q);
        if(eo){var S2=parse(eo);if(!S2.dot){S2.typ=S.typ;S2.dot=true}S=S2} /* /OUTPUT=file: EDT's output file (VAX/VMS V4.6, r7-vms/vax/g1b.txt; with no type the input's, g2va.txt) */
        var v=writeNew(S,B.map(function(x){return x.t}));
        if(v)P.typeLine(fullSpec(Object.assign({},S,{ver:String(v)}))+' '+(B.length?plural(B.length,'line'):'No lines'));
        return;
      }
      if(c==='QUIT'||c==='QUI'){P.typeLine('');return}
      if(c===''){if(cur<B.length)cur++;if(cur===B.length&&!eof){more(function(){P.typeLine(line(cur));loop()});return}P.typeLine(line(cur));return loop()}
      if(c==='T WHOLE'||c==='TYPE WHOLE'||c==='T W'){
        P.say(B.map(function(x,i){return line(i)}));
        rest(function(i){P.typeLine(line(i))},function(){P.typeLine('[EOB]');cur=0;loop()});
        return;
      }
      if((m=c.match(/^(?:T|TY|TYP|TYPE)\s*(\d+)$/))){
        var i=B.findIndex(function(x){return x.n===Math.round(+m[1]*U)});
        if(i<0)P.typeLine('No such line');else{cur=i;P.typeLine(line(i))}
        return loop();
      }
      if(c==='I'||c==='INSERT'){insert();return}
      if(/^HELP\b/.test(c)){edtHelp(c.slice(4).trim());return loop()}
      P.say([' '.repeat(1+text.search(/\S/))+'^','Unrecognized command']);
      loop();
    });
  }
  if(tty)more(function(){P.typeLine(line(0));loop()});else loop();
},['edt','tpu','command','journal','output','read_only','recover','create']);
function need(raw,ask){ /* a verb with a parameter left off: DCL asks for it, till it gets it, and runs the line with the answer
                            on it (COPY asks _From:, then _To:); a command procedure cannot be asked */
  if(inProc()){err('%DCL-W-INSFPRM, missing command parameters - supply all required parameters');return}
  var line=raw.trim().replace(/^\$\s*/,''),word=line.split(/[\s\/]/)[0];
  (function again(){P.ask(ask,function(l){if(l===null||l===P.INT)return;if(!l.trim()){again();return}var t=substitute(l.trim());if(t!==null)P.fallback(word,line+' '+t)},true)})(); /* the answer is command input: its 'NAME's are put in (DCL Concepts, 7.3) */
}
function list(a){return a.join(',').split(',').filter(Boolean)} /* TYPE A.TXT,B.TXT: a parameter is a list */
verb('set',3,function(a,q,raw){
  if(!a.length){need(raw,'_What: ');return}
  var w=(a[0]||'').toLowerCase().split('=')[0],val=(a[0]||'').indexOf('=')>0?a[0].slice(a[0].indexOf('=')+1):a[1]; /* SET PROMPT="$ ", SET DEF=[GAMES] */
  if(abbr(w,'default',3)){
    var S=parse(val||'[]'),dir=!S.bad&&folder(S.abs); /* a device not there is taken too (VAX/VMS V4.6); SHOW DEFAULT then says so */
    if(S.dirx){err('%DCL-W-DIRECT, invalid directory syntax - check brackets and other delimiters');return} /* two directories (VAX/VMS V4.6) */
    if(dir&&dir.prot){err('%DCL-E-INVDEF, cannot set default');return} /* with no such folder, VMS takes your word for it */
    P.st.cwd=S.abs;DEFDEV=S.dev; /* a device given (DUA0:, SYS$LOGIN:) becomes the default device */
    return;
  }
  if(abbr(w,'password',3)){err('%SET-E-PWDLOCKED, password is locked to prevent change');return} /* the guest account is LOCKPWD: SET PASSWORD on VAX/VMS V4.6 says so, as an error */
  if(abbr(w,'protection',4)){setProtection(val,a.slice(1),q,raw);return}
  if(abbr(w,'prompt',3)){setPrompt(raw);return}
  if(abbr(w,'verify',2)||abbr(w,'noverify',4)){VERIFY=w.charAt(0)!=='n';return} /* a procedure's commands shown as they run */
  if(w==='on'||w==='noon'){var fr=procTop();if(fr)fr.noon=w==='noon';return} /* the level's ON checks on or off */
  if(abbr(w,'control',3)||abbr(w,'nocontrol',5)){if(/Y/i.test(val||'Y'))NOCTLY=w.charAt(0)==='n';return} /* SET NOCONTROL=Y: CTRL/Y is echoed, and a procedure goes on (VAX/VMS V4.6, r7-vms/vax/f16b.txt) */
  if(abbr(w,'terminal',3))return;
  if(abbr(w,'queue',1)){ /* SET QUEUE/ENTRY=n/RELEASE: a held job printed; /HOLD: held again, if it waits (VAX/VMS V4.6, r7-vms/vax/f18a.txt) */
    if(!has(q,'entry'))return;
    var j=lpEntry(q,a.slice(1));if(!j)return;
    if(has(q,'release')&&j.state==='Holding')lpRun(j);else if(has(q,'hold')&&j.state)j.state='Holding';
    return;
  }
  err('%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+up(a[0]||'')+'\\');
},function(a){var w=(a[0]||'').toLowerCase().split('=')[0];return abbr(w,'terminal',3)?null:abbr(w,'prompt',3)?['carriage_control']:abbr(w,'password',3)?['generate','secondary','system']:abbr(w,'protection',4)?['default','confirm','log','backup','before','by_owner','created','exclude','expired','modified','since']:abbr(w,'queue',1)?['entry','release','hold','after','burst','characteristics','copies','flag','form','job_count','lowercase','name','parameters','passall','priority','requeue','setup','spool','trailer']:[]});
/* SET PROTECTION=(S:RWED,O:RWED,G:RE,W) file-spec[,...]: the newest version of each file, unless a version is given;
   /DEFAULT sets the process's default protection, and takes no file */
var DEFPROT='(S:RWED,O:RWED,G:RE,W)';
function protMerge(was,code){ /* a protection, (S:RWED,O:RWED,G:RE,W:), with code's categories put in: S, S:, S=RE... */
  var M={},K='SOGW';
  String(was).replace(/[()\s]/g,'').split(',').forEach(function(x){var m=/^([SOGW])[A-Z]*(?:[:=]([RWED]*))?$/i.exec(x);if(m)M[up(m[1])]=up(m[2]||'')});
  String(code).replace(/[()\s]/g,'').split(',').forEach(function(x){var m=/^([SOGW])[A-Z]*(?:[:=]([RWED]*))?$/i.exec(x);if(m)M[up(m[1])]='RWED'.split('').filter(function(c){return up(m[2]||'').indexOf(c)>=0}).join('')});
  return '('+K.split('').map(function(k){return k+':'+(M[k]||'')}).join(',')+')';
}
function protCode(code){ /* (S:RWED,O:RWED,G:RE,W): each category with its rights if any, between commas (one may end it), the parentheses optional */
  var C=String(code).replace(/^\(/,'').replace(/\)$/,''),I=C.split(',');
  return !C.trim()||I.every(function(x,k){return /^\s*[sogw][a-z]*(\s*[:=]\s*[rwed]*)?\s*$/i.test(x)||k&&k===I.length-1&&!x.trim()});
}
function setProtection(code,files,q,raw){
  if(!code||!protCode(code)){err('%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+up(code||'')+'\\');return}
  if(has(q,'default')){DEFPROT=protMerge(DEFPROT,code);return} /* the categories given change (unverified for /DEFAULT) */
  if(!files.length){need(raw,'_File: ');return}
  list(files).forEach(function(spec){
    var S=parse(spec),dir=folder(S.abs),L=dir?versions(matches(S,dir),S):[];
    if(mfdShut(S)){err('%SET-E-SEARCHFAIL, error searching for '+fullSpec(S),PRV);return}
    if(!L.length){err('%SET-E-SEARCHFAIL, error searching for '+fullSpec(S),FNF);return} /* an error (VAX/VMS V4.6) */
    L.forEach(function(e){
      if(!rootish()&&(e.node.prot||!P.canWrite(P.pathOf(e.node)))){err('%SET-E-PRONOTCHG, protection on '+dirName(S.abs,S.dev)+show(e)+' not changed','-SYSTEM-F-NOPRIV, no privilege for attempted operation');return} /* the words VAX/VMS V4.6 gives; SYSTEM (BYPASS) and FIELD (in the system group) may change any file's */
      e.node.vprot=protMerge(e.node.vprot||'(S:RWED,O:RWED,G:RWED,W:RE)',code); /* the categories given change; the others stay (SYS$SYSTEM's files are (RWED,RWED,RWED,RE) on V4.6) */
      if(P.vmsProtected)P.vmsProtected(e.node);
    });
  });
} /* SET TERMINAL's own qualifiers are taken, and change nothing here */
/* SET PROMPT[=string]: in quotes as it is, else in capitals with the blanks round it gone; no more than 32 characters; with
   none, $ again (the VMS 5.0 DCL Dictionary, SET PROMPT). For this process only: LOGOUT puts the default back */
var PROMPT0=null; /* the prompts the site set, before the first SET PROMPT */
function promptBack(){if(PROMPT0){P.profile.prompt=PROMPT0[0];P.profile.rootPrompt=PROMPT0[1]}} /* the site's prompts again */
function setPrompt(raw){
  PROMPT0=PROMPT0||[P.profile.prompt,P.profile.rootPrompt];
  var m=raw.replace(/^\s*\$?\s*/,'').match(/^\S*?\s+[^=\s\/]*(?:\s*\/[^=\s\/"]*)*(?:\s*=\s*((?:"[^"]*"|[^\/"])*))?/),v=m&&m[1]?m[1].trim():'';
  if(!v){promptBack();return}
  v=v.replace(/"((?:[^"]|"")*)"|([^"]+)/g,function(x,q,t){return q!==undefined?q.replace(/""/g,'"'):up(t)}).slice(0,32);
  P.profile.prompt=P.profile.rootPrompt=v;
}
function now(){return P.now()}
function timeStr(d){return stamp(d)+':'+P.p2(d.getSeconds())}
function nodeName(){return up(P.st.hostname)}
/* SHOW's keywords: [name, shortest, its qualifiers, what it shows]. One table for both, so a word means the same keyword to each. SYMBOL and
   SYSTEM need three letters: SY is either, and ambiguous (%DCL-W-ABKEYW), as DCL says of any keyword cut shorter than its own shortest */
function showKey(w){
  if(!w)return null;
  var k=SHOWK.filter(function(x){return abbr(w,x[0],x[1])})[0];
  return k||(SHOWK.some(function(x){return x[0].indexOf(w)===0})?'ambiguous':'unknown');
}
var PID_OPER='0000008B',PID_ME='00000094',PID_CON='00000096'; /* VAX/VMS V4 PIDs: eight hex digits, the low ones the process slot */
function pid(t){return t==='OPA0'?PID_CON:PID_ME} /* the visitor's process on TXA2:, or the one logged in at the console */
function others(){return P.vmsOther&&P.vmsOther()||[]} /* the visitor's process on the other terminal, logged in there too: [{user, tt}] */
var SHOWK=[
  ['time',2,[],function(){P.typeLine('  '+timeStr(now()).padStart(20))}],['daytime',2,[],function(){P.typeLine('  '+timeStr(now()).padStart(20))}], /* a one-digit day after a blank: '   4-DEC-1988 12:00:02' (VAX/VMS V4.6, r7-vms/vax/g3vd.txt) */
  ['default',3,[],function(){var d=dirName(P.st.cwd,DEFDEV);P.typeLine('  '+d);var k=devOf(DEFDEV);if(k==='nodev'||(k==='op'||k==='tx')&&!bypass()||k==='disk'&&!folder(P.st.cwd))P.typeLine('%DCL-I-INVDEF, '+d+' does not exist')}], /* VAX/VMS V4.6, after SET DEFAULT NOSUCHDEV:[GUEST], OPA0: or another line for the guest, or [NOSUCH] */
  /* SHOW USERS, SYSTEM and PROCESS give the time with hundredths; an interactive process is named after its user (LOGINOUT),
     so OPERATOR's is OPERATOR and yours is yours. Their layouts, and the PIDs' form, are VAX/VMS V4.6's own, as it shows
     them run under SIMH (SHOW SYSTEM lists the NULL process too) */
  ['users',1,['output'],function(me){
    var U=[{user:me,tt:tt()}].concat(others());
    say(['          VAX/VMS Interactive Users','           '+absTime(now()),'    Total number of interactive users = '+(1+U.length),'',' Username     Process Name      PID     Terminal',
      ' '+'OPERATOR'.padEnd(13)+'OPERATOR'.padEnd(16)+PID_OPER+'  TXA0:'].concat(U.map(function(u){return ' '+up(u.user).slice(0,12).padEnd(13)+up(u.user).slice(0,15).padEnd(16)+pid(u.tt)+'  '+u.tt+':'})));
  }],
  ['system',3,['batch','full','network','output','process','subprocess'],function(me){
    var T=now();
    say(['VAX/VMS V4.6  on node '+nodeName()+' '+absTime(T)+'   Uptime  12 04:17:08',
      '  Pid    Process Name    State  Pri      I/O       CPU       Page flts Ph.Mem',
      '00000080 NULL            COM      0        0  11 21:06:52.31         0      0',
      '00000081 SWAPPER         HIB     16        0   0 00:00:41.22         0      0',
      '00000084 ERRFMT          HIB      8     1873   0 00:00:07.14        82     71',
      '00000085 OPCOM           LEF      8      215   0 00:00:01.89       141    112',
      '00000086 JOB_CONTROL     HIB      9      690   0 00:00:03.67        96     88',
      '00000087 SYMBIONT_0001   HIB      4       42   0 00:00:00.51        65     44',
      PID_OPER+' OPERATOR        LEF      4     3120   0 00:02:12.40      2714    301',
      pid(tt())+' '+me.slice(0,15).padEnd(16)+'CUR      4       31   0 00:00:01.02       402    187'].concat(others().map(function(u){
        return pid(u.tt)+' '+up(u.user).slice(0,15).padEnd(16)+'LEF      4       27   0 00:00:00.84       388    181'}))); /* the other one waits for its terminal */
  }],
  ['process',1,['accounting','all','continuous','identification','memory','output','privileges','quotas','subprocesses'],function(me,a,q){
    if(has(q||[],'privileges')){ /* the privileges on, each with its words, and the rights identifiers (VAX/VMS V4.6, r7-vms/vax/f15b.txt;
      UPGRADE and DOWNGRADE, which have none, are not listed) */
      var cur=privCur();
      say(['',absTime(now())+'   '+(tt()+':').padEnd(19)+'User: '+(WHO?WHO.user:me).padEnd(12),' ','Process privileges:'].concat(PRIVS.filter(function(p){return cur.indexOf(p)>=0&&PRIVTXT[p]}).map(function(p){return ' '+p.padEnd(21)+PRIVTXT[p]}),[' ','Process rights identifiers:',' INTERACTIVE',' LOCAL']));
      return;
    }
    if(SUBP){say([absTime(now())+' '.repeat(22)+'User: '+(WHO?WHO.user:me).padEnd(12),'Pid: '+SUBP.pid+'   Proc. name: '+SUBP.name.padEnd(17)+'UIC: ['+me+']','Priority:   4   Default file spec: '+dirName(P.st.cwd,DEFDEV)]);return} /* the subprocess: no terminal (VAX/VMS V4.6, r7-vms/vax/g5v1.txt) */
    say(['',absTime(now())+'   '+(tt()+':').padEnd(19)+'User: '+(WHO?WHO.user:me),'Pid: '+pid(tt())+'   Proc. name: '+(WHO?WHO.proc:me.slice(0,15)).padEnd(17)+'UIC: ['+me+']','Priority:   4   Default file spec: '+dirName(P.st.cwd,DEFDEV),'','Devices allocated: '+tt()+':']);
  }],
  /* SHOW MEMORY and SHOW DEVICES in VAX/VMS V4.6's layouts: the first count right-aligned at column 40 (a paging file's at 52),
     the others each in a column of twelve; the devices by class, disks, tapes, terminals, printers, each class under its own
     heading. The memory, slots, pool and paging files as V4.6 showed them with eight processes (64 Mb, SYSGEN's MAXPROCESSCNT,
     BALSETCNT, SRPCOUNT, IRPCOUNT, LRPCOUNT, NPAGEDYN and PAGEDYN: r7-vms/vax/g1c.txt) */
  ['memory',1,['all','files','full','output','physical_pages','pool','slots'],function(){
    function row(l,n,at){return l+String(n[0]).padStart((at||40)-l.length)+n.slice(1).map(function(x){return String(x).padStart(12)}).join('')}
    function file(f,n){return row('  DISK$VAXVMSRL4:[SYS0.SYSEXE]'+f,n,52)}
    say(['              System Memory Resources on '+absTime(now()),'',
      'Physical Memory Usage (pages):     Total        Free      In Use    Modified',row('  Main Memory (64.00Mb)',[131072,121046,9736,290]),'',
      'Slot Usage (slots):                Total        Free    Resident     Swapped',row('  Process Entry Slots',[120,112,8,0]),row('  Balance Set Slots',[94,88,6,0]),'',
      'Fixed-Size Pool Areas (packets):   Total        Free      In Use        Size',row('  Small Packet (SRP) List',[1180,961,219,96]),
      row('  I/O Request Packet (IRP) List',[822,729,93,208]),row('  Large Packet (LRP) List',[6,3,3,656]),'',
      'Dynamic Memory Usage (bytes):      Total        Free      In Use     Largest',row('  Nonpaged Dynamic Memory',[352256,92128,260128,91440]),
      row('  Paged Dynamic Memory',[414720,128272,286448,127120]),'',
      'Paging File Usage (pages):                      Free      In Use       Total',file('SWAPFILE.SYS',[34368,1632,36000]),file('PAGEFILE.SYS',[136096,0,136096]),'',
      'Of the physical pages in use, 8674 pages are permanently allocated to VMS.']);
  }],
  ['devices',3,['allocated','brief','files','full','mounted','output','system','windows'],function(me,a,q){
    /* SHOW DEVICE name: the devices whose names start with it (DU, DUA0:); none is NOSUCHDEV (VAX/VMS V4.6: SHOW DEVICE NOSUCHDEV) */
    if(has(q,'full')){devsFull(a[1]);return}
    var H1='Device                  Device           Error',H2=' Name                   Status           Count',L=[],want=a[1]?devName(a[1]).replace(/:$/,''):'';
    function cls(head,rows){rows=rows.filter(function(r){return r[0].indexOf(want)===0});if(!rows.length)return;L.push('',head[0],head[1]);rows.forEach(function(r){L.push(r[0].padEnd(24)+r[1].padEnd(13)+String(r[2]).padStart(9-Math.max(0,r[1].length-13))+(r[3]||''));if(r[4])L.push(r[4])})}
    cls([H1+'    Volume         Free  Trans Mnt',H2+'     Label        Blocks Count Cnt'],[['DUA0:','Mounted',0,'  VAXVMSRL4        41822   112   1'],DUA1OFF?['DUA1:','Online',0]:['DUA1:','Mounted',0,'  USERDISK        203517    41   1']]);
    cls([H1,H2],[['MUA0:','Online',0]]);
    cls([H1,H2],['OPA0:','TXA0:','TXA1:','TXA2:','TXA3:','TXA4:','TXA5:','TXA6:','TXA7:'].map(function(t){return [t,'Online',0]}));
    cls([H1,H2],[['LPA0:','Online spooled',0,'',' '.repeat(24)+'alloc'+' '.repeat(11)]]); /* spooled to SYS$PRINT (VAX/VMS V4.6, r7-vms/vax/f18c.txt) */
    if(!L.length){err('%SYSTEM-W-NOSUCHDEV, no such device available');return}
    say(L);
  }],
  ['printer',3,[],function(me,a,q,raw){if(!a[1]){need(raw,'_Device: ');return}if(a.length>2){maxParm(a[2]);return}devsFull(a[1])}], /* SHOW DEVICE/FULL by another name, of any device (VAX/VMS V4.6, r7-vms/vax/g1a.txt, g2va.txt) */
  ['quota',3,['disk','user'],function(me,a,q){ /* no quotas on these volumes: VAX/VMS V4.6 says so, of a dismounted one that it is not mounted (r7-vms/vax/f11b.txt, f12a.txt) */
    var d=(q.filter(function(x){return /^di/.test(x)}).pop()||'').split('=')[1];
    if(d&&devName(d)==='DUA1:'&&DUA1OFF)err('%SYSTEM-F-DEVNOTMOUNT, device is not mounted');else err('%SYSTEM-F-QFNOTACT, disk quotas not enabled on this volume')}],
  ['queue',3,['all','batch','brief','device','files','full','output'],function(me,a){showQueue(a[1])}],
  ['logical',1,['all','group','job','output','process','system','table'],function(me,a,q){showLogical(a.slice(1),q)}],
  /* SHOW TRANSLATION name: the name's first equivalence, one level, from the first table (process, job, group, system, or the one
     /TABLE names) that has it, a user-mode name too (DCL's own: the name stays); none, "" and UNDEFINED, the name as typed in
     capitals. One name: two are MAXPARM, a list NOLIST (VAX/VMS V4.6, r7-vms/vax/g1c.txt, g2va.txt) */
  ['translation',2,['table'],function(me,a,q,raw){
    if(!a[1]){need(raw,'_Log_name: ');return}
    if(a.length>2){maxParm(a[2]);return}
    if(a[1].indexOf(',')>=0){var p=a[1].split(',');err('%DCL-W-NOLIST, list of parameter values not allowed - check use of comma (,)',' \\'+up(p[0]+','+p[1].charAt(0))+'\\');return} /* the list shown to the first character after the comma (DUMP A.TXT,E.TXT: \\A.TXT,E\\) */
    var n=up(a[1]),tv=qval(q,'table'),tabs=TABLES;
    if(tv!==null){var T=up(tv).replace(/:$/,'');tabs=T==='LNM$FILE_DEV'?TABLES:TABLES.filter(function(t){return TABNAME[t]===T||'LNM$'+up(t)===T})}
    var t=tabs.filter(function(x){return P.has(LNM[x],n)})[0];
    P.typeLine('  '+n+' = "'+(t?lnmVal(t,n):'')+'"  ('+(t?TABNAME[t]:'UNDEFINED')+')');
  }],
  ['status',2,[],function(){ /* VAX/VMS V4.6's layout: each count right-aligned in its field */
    function r(n,w){return String(n).padStart(w)}
    say(['  Status on  '+absTime(now())+'     Elapsed CPU :   0 00:00:01.02','  Buff. I/O :'+r(31,9)+'    Cur. ws. :'+r(200,8)+'    Open files :'+r(0,10),'  Dir. I/O :'+r(12,10)+'    Phys. Mem. :'+r(187,8)+'    Page Faults :'+r(402,9)]);
  }],
  ['symbol',3,['all','global','local','log'],function(me,a,q,raw){showSymbol(a[1],q,raw)}],
  ['terminal',2,['output','permanent'],function(me){say(['Terminal: _'+tt()+':      Device_Type: VT100         Owner: '+me,'','   Input:    9600      LFfill:  0      Width:  80      Parity: None','   Output:   9600      CRfill:  0      Page:   24','',
    'Terminal Characteristics:', /* the table, as VAX/VMS V4.6's SHOW TERMINAL shows it for a VT100 */
    '   Interactive        Echo               Type_ahead         No Escape',
    '   No Hostsync        TTsync             Lowercase          Tab',
    '   Wrap               Scope              No Remote          No Eightbit',
    '   Broadcast          No Readsync        No Form            Fulldup',
    '   No Modem           No Local_echo      No Autobaud        No Hangup',
    '   No Brdcstmbx       No DMA             No Altypeahd       Set_speed',
    '   Line Editing       Insert editing     No Fallback        No Dialup',
    '   No Secure server   No Disconnect      No Pasthru         No Syspassword',
    '   No SIXEL Graphics  No Soft Characters No Printer Port    No Numeric Keypad',
    '   ANSI_CRT           No Regis           No Block_mode      Advanced_video',
    '   Edit_mode          DEC_CRT            No DEC_CRT2        No DEC_CRT3'])}]];
/* SHOW DEVICE/FULL [name]: each device whose name starts with the one given (all of them with none), a blank line before each
   and one after the last: what it is and how it stands, the header wrapped at 80 columns (after a blank or a hyphen), then its
   counts two to a line, a printer's settings, a mounted disk's volume and a tape's volume status. As VAX/VMS V4.6 shows them
   (r7-vms/vax/g1a.txt, g2va.txt, g2ve.txt): the LP11 spooled to SYS$PRINT and allocated to the symbiont, the system disk, the
   TU81, the console and the terminal lines; the values the devices' own here (F$GETDVI's). Unverified: USERDISK's volume lines
   (in the system disk's form, the extent cache a tenth of the free blocks, as there), the console with no one on it, and the
   printer's operations (three a job, as after the nine one-block jobs of g2va.txt) */
var DEVS=['DUA0','DUA1','MUA0','OPA0','TXA0','TXA1','TXA2','TXA3','TXA4','TXA5','TXA6','TXA7','LPA0'];
function wrapTo(first,more,text){
  var L=[],cur=first,parts=text.match(/[^ -]+-(?=[^ ])|[^ ]+ ?/g)||[];
  parts.forEach(function(w){var t=w.replace(/ $/,'');if(cur.trim()&&(cur+t).length>80){L.push(cur.replace(/ +$/,''));cur=more}cur+=w});
  L.push(cur.replace(/ +$/,''));
  return L;
}
function procName(pd){
  if(pd==='00000087')return 'SYMBIONT_0001';
  if(pd===PID_OPER)return 'OPERATOR';
  if(pd===pid(tt()))return WHO?WHO.proc:up(P.st.user).slice(0,15);
  var o=others().filter(function(u){return pid(u.tt)===pd})[0];return o?up(o.user).slice(0,15):'';
}
function devFull(d){
  var R=dviRec(d),pd=R.PID||'',lp=d==='LPA0',tape=d==='MUA0',term=/^(OPA0|TXA)/.test(d),disk=/^DUA/.test(d),mnt=disk&&!(d==='DUA1'&&DUA1OFF),nl=d==='NLA0';
  function two(l1,v1,l2,v2){return ('    '+l1).padEnd(36-String(v1).length)+v1+('    '+l2).padEnd(43-String(v2).length)+v2}
  var prot=R.VPROT.split(', ').map(function(x){var k=x.split('='),r=k[1]||'';return k[0].charAt(0)+':'+(term||lp||nl?r.replace('E','L').replace('D','P'):r)}).join(','),
    type=disk?'RA82':tape?'TU81':lp?'LP11':d==='OPA0'?'LA36':pd?'VT100':'unknown',
    what=disk?(mnt?'is online, mounted, ':'is online, ')+'file-oriented device, shareable, available to cluster, error logging is enabled.':
      tape?'is online, file-oriented device, available to cluster, error logging is enabled.':
      lp?'is online, allocated, record-oriented device, carriage control, device is spooled through an intermediate device.':
      d==='OPA0'?'is online, enabled as operator terminal, record-oriented device, carriage control'+(pd?', device is busy.':'.'):'is online, record-oriented device, carriage control.',
    opc=lp?LPN.jobs*3+(LPN.jobs?1:0):R.OPCNT;
  var L=[''].concat(nl?['Device NLA0: is online, record-oriented device, shareable, mailbox device.']:wrapTo((disk?'Disk ':tape?'Magtape ':lp?'Printer ':'Terminal ')+d+':, device type '+type+', ','    ',what),['',
    two('Error count',R.ERRCNT,'Operations completed',opc),two('Owner process','"'+(pd?procName(pd):'')+'"','Owner UIC',R.OWNUIC),
    two('Owner process ID',pd||'00000000','Dev Prot',prot),two('Reference count',R.REFCNT,'Default buffer size',R.DEVBUFSIZ)]);
  if(disk)L.push(two('Total blocks',R.MAXBLOCK,'Sectors per track',R.SECTORS),two('Total cylinders',R.CYLINDERS,'Tracks per cylinder',R.TRACKS));
  if(mnt){var x=Math.floor(R.FREEBLOCKS/10);L.push('',two('Volume label','"'+R.VOLNAM+'"','Relative volume number',0),two('Cluster size',R.CLUSTER,'Transaction count',R.TRANSCNT),
    two('Free blocks',R.FREEBLOCKS,'Maximum files allowed',R.MAXFILES),two('Extend quantity',5,'Mount count',R.MOUNTCNT),two('Mount status','System','Cache name','"_DUA0:XQPCACHE"'),
    two('Extent cache size',64,'Maximum blocks in extent cache',x),two('File ID cache size',64,'Blocks currently in extent cache',Math.max(0,x-37)),two('Quota cache size',0,'Maximum buffers in FCP cache',447),
    '');L=L.concat(wrapTo('  Volume status:  ','      ','subject to mount verification, file high-water marking, write-through caching enabled.'))}
  if(tape)L.push(two('Density',1600,'Format','Normal-11'),'','  Volume status:  no-unload on dismount, odd parity.');
  if(lp)L.push(two('Page width',132,'Page Length',66),'    No Carriage_return\tFormfeed\tUppercase','    No Passall\t\tNo Wrap\t\tNo Printall','    No Fallback\t\tNo Tab\t\tTruncate','    Intermediate device: DUA0:','    Associated queue:    SYS$PRINT');
  return L;
}
function devsFull(name){
  var want=name?devName(name).replace(/:$/,''):'',L=[];
  (want==='NL'||want==='NLA0'?['NLA0']:DEVS.filter(function(d){return d.indexOf(want)===0})).forEach(function(d){L=L.concat(devFull(d))}); /* the null device only by its name (VAX/VMS V4.6, r7-vms/vax/g2ve.txt; not in the list of all) */
  if(!L.length){err('%SYSTEM-W-NOSUCHDEV, no such device available');return}
  say(L.concat(['']));
}
/* SHOW LOGICAL [name[,...]]: a name (three columns in, as VAX/VMS V4.6 shows it), its translation and its table; with none, every table's names, process table first
   (the VMS 5.0 DCL Dictionary, SHOW LOGICAL) */
var TABNAME={process:'LNM$PROCESS_TABLE',job:JOBTAB,group:GRPTAB,system:'LNM$SYSTEM_TABLE'};
function lnmLine(t,n){return '   "'+n+'" = "'+lnmVal(t,n)+'"'}
function showLogical(names,q){
  var tabs=TABLES.filter(function(t){return has(q,t)});
  if(!tabs.length)tabs=TABLES;
  names=list(names).map(function(n){return up(n).replace(/:$/,'')});
  if(!names.length||has(q,'all')){
    var L=[];
    tabs.forEach(function(t,i){
      if(i)L.push('');
      L.push('('+TABNAME[t]+')');
      Object.keys(LNM[t]).sort().forEach(function(n){ /* two blanks in, here; SYS$OUTPUT in both its modes (VAX/VMS V4.6, r7-vms/vax/f17a.txt) */
        var x=lnmLine(t,n).slice(1);
        if(t==='process'&&n==='SYS$OUTPUT')L.push(x.replace('" =','" [super] ='),x.replace('" =','" [exec] ='));else L.push(x);
        L.push.apply(L,lnmMore(t,n));
      });
    });
    say(L);return;
  }
  names.forEach(function(n){
    var re=wild(n),hit=false;
    tabs.forEach(function(t){
      Object.keys(LNM[t]).sort().filter(function(k){return re.test(k)}).forEach(function(k){hit=true;P.typeLine(lnmLine(t,k)+' ('+TABNAME[t]+')');lnmMore(t,k).forEach(function(l){P.typeLine(l)})});
    });
    if(!hit)err('%SHOW-S-NOTRAN, no translation for logical name '+n);
  });
}
/* DEFINE name equivalence and ASSIGN equivalence name put a logical name in the process table (or /JOB, /GROUP,
   /SYSTEM: the last two need privilege); a name there already is superseded, and says so. DEASSIGN takes it out */
function lnmTable(q){
  var t=has(q,'system')?'system':has(q,'group')?'group':has(q,'job')?'job':'process';
  if((t==='system'||t==='group')&&!rootish()){err('%SYSTEM-F-NOPRIV, no privilege for attempted operation');return null}
  return t;
}
/* a name's equivalences and attributes, beside the table's NAME -> first equivalence (out of sight of Object.keys): {v: the
   first, as the table has it (the rest stand only while it does), vals, mode, conc, term}. DEFINE "a","b" makes two
   equivalences, SHOW LOGICAL listing the second as a TAB and "= " (VAX/VMS V4.6, r7-vms/vax/f18b.txt) */
function lnmX(t){var T=LNM[t];if(!T.$a)Object.defineProperty(T,'$a',{value:{}});return T.$a}
function equivs(value){ /* "aa","bbb" or A,B: each, as DEFINE takes it */
  var V=[],cur='',q=false;
  for(var i=0;i<value.length;i++){var c=value.charAt(i);if(c==='"')q=!q;if(c===','&&!q){V.push(cur);cur='';continue}cur+=c}
  V.push(cur);
  V=V.filter(function(x){return x.trim()!==''});
  return V.length?V.map(literal):[literal(value)];
}
function lnmMore(t,n){var x=lnmX(t)[n];return x&&x.v===LNM[t][n]?x.vals.slice(1).map(function(v){return '\t= "'+v+'"'}):[]}
function defineName(name,value,q){
  var t=lnmTable(q);if(!t)return;
  var n=up(name).replace(/:$/,''),V=equivs(value),v=V[0];
  if(!/^[A-Z0-9$_]{1,255}$/.test(n)){err('%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+n+'\\');return}
  var X0=lnmX(t)[n],was=P.has(LNM[t],n)?X0&&X0.v===LNM[t][n]?X0:{v:LNM[t][n]}:null,user=has(q,'user_mode'),under=null;
  if(was&&was.mode==='USER'&&!user){if(was.under)P.typeLine('%DCL-I-SUPERSEDE, previous value of '+n+' has been superseded');X0.under={v:v,vals:V,mode:'SUPERVISOR',conc:false,term:false};return} /* under the user-mode one, which is still seen first; SUPERSEDE only over one there already (VAX/VMS V4.6, r7-vms/vax/g2va.txt) */
  if(user&&was)under=was.mode==='USER'?was.under||null:was; /* a user-mode name over one of an inner mode: both stand, nothing said (VAX/VMS V4.6, r7-vms/vax/g1c.txt) */
  var sup=was&&!(user&&was.mode!=='USER'); /* said once the name is the new one: a user-mode SYS$OUTPUT's file gets it (VAX/VMS V4.6, r7-vms/vax/g3vb.txt) */
  LNM[t][n]=v;
  var tr=up(q.filter(function(x){var k=x.split('=')[0];return k&&'translation_attributes'.indexOf(k)===0}).map(function(x){return x.split('=').slice(1).join('=')}).join(','));
  lnmX(t)[n]={v:v,vals:V,conc:/CONCEALED/.test(tr),term:/TERMINAL/.test(tr), /* /EXECUTIVE_MODE without CMEXEC: supervisor, nothing said (VAX/VMS V4.6, f18b.txt) */
    mode:user?'USER':has(q,'executive_mode')&&bypass()?'EXECUTIVE':'SUPERVISOR',under:under};
  if(t==='process'&&n==='SYS$DISK')DEFDEV=/:$/.test(v)?v:v+':';
  if(sup)P.typeLine('%DCL-I-SUPERSEDE, previous value of '+n+' has been superseded');
}
var LNMQ=['group','job','process','system','table','user_mode','supervisor_mode','executive_mode','log','translation_attributes'];
verb('define',3,function(a,q,raw){
  if(a.length<2){need(raw,a.length?'_Equivalence name: ':'_Log_name: ');return}
  defineName(a[0],a.slice(1).join(','),q);
},LNMQ);
verb('assign',2,function(a,q,raw){
  if(a.length<2){need(raw,a.length?'_Log_name: ':'_Equivalence name: ');return}
  defineName(a[1],a[0],q);
},LNMQ);
verb('deassign',3,function(a,q,raw){
  var t=lnmTable(q);if(!t)return;
  if(has(q,'all')){Object.keys(LNM[t]).forEach(function(k){if(t!=='process'||!/^(SYS\$|TT$)/.test(k)||k==='SYS$DISK')delete LNM[t][k]});if(t==='process')DEFDEV='DUA0:';return} /* the process's own SYS$ names stay, but for SYS$DISK: the default device is the system's again (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
  if(!a.length){need(raw,'_Log_name: ');return}
  var n=up(a[0]).replace(/:$/,''),x=lnmX(t)[n],isU=P.has(LNM[t],n)&&x&&x.v===LNM[t][n]&&x.mode==='USER';
  if(!P.has(LNM[t],n)||has(q,'user_mode')!==isU&&!(isU&&x.under)){err('%SYSTEM-F-NOLOGNAM, no logical name match');return} /* each mode's names by DEASSIGN in that mode: a supervisor-mode DEASSIGN takes the user-mode name over it too (VAX/VMS V4.6, r7-vms/vax/g1c.txt) */
  if(isU&&has(q,'user_mode')){lnmDrop(t,n);return}
  delete LNM[t][n];delete lnmX(t)[n];
  if(t==='process'&&n==='SYS$DISK')DEFDEV='DUA0:'; /* the system table's SYS$DISK again: SHOW DEFAULT DUA0:[GUEST] (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
},LNMQ.concat(['all']));
verb('show',2,function(a,q,raw){
  var w=(a[0]||'').toLowerCase(),k=showKey(w);
  if(!w){need(raw,'_What: ');return}
  if(typeof k!=='string'&&NOQ.test(k[0])&&q.length){err('%DCL-W-NOQUAL, qualifiers not allowed - supply only verb and parameters',' \\'+up(q[0].split('=')[0])+'\\');return} /* DCL's own SHOWs take none (VAX/VMS V4.6, r7-vms/vax/g1b.txt) */
  if(typeof k!=='string'){k[3](up(P.st.user),a,q,raw);return}
  if(k==='ambiguous')err('%DCL-W-ABKEYW, ambiguous qualifier or keyword - supply more characters',' \\'+up(a[0])+'\\');
  else err('%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+up(a[0])+'\\');
},function(a){ /* each SHOW keyword's own; an unknown keyword is IVKEYW (or ABKEYW), not IVQUAL */
  var k=showKey((a[0]||'').toLowerCase());
  return k&&typeof k!=='string'?NOQ.test(k[0])?null:k[2]:null;
});
var NOQ=/^(time|daytime|default|status)$/;
/* DCL's own files. OPEN name file gives the file a logical name in the process table, whose translation is the device ("_DUA0",
   "_NLA0", "_TXA2": SHOW LOGICAL, F$TRNLNM), and READ, WRITE and CLOSE take that name; it stays open, after the procedure that
   opened it too, until CLOSE or LOGOUT, which keeps what was written. OPEN reads (/READ, the default), writes a new version
   (/WRITE), adds to the newest (/APPEND) or updates (/READ/WRITE); the file type is DAT unless given. A file written stays as it
   was until it is closed (DIRECTORY shows 0 blocks), and no one else may open it meanwhile (-RMS-E-FLK), unless /SHARE. A name open
   already, or one of the process-permanent files (SYS$INPUT, SYS$OUTPUT, SYS$ERROR, SYS$COMMAND: the terminal, and in a command
   procedure SYS$INPUT is the procedure's data lines), is left as it is by OPEN and CLOSE. /ERROR=label (and READ's
   /END_OF_FILE=label) takes the place of the message: a procedure goes to the label, at the prompt nothing more is done. CLOSE has
   no /DISPOSITION in this version. INQUIRE asks at the terminal, in a procedure too. The messages, prompts and $STATUS values are
   VAX/VMS V4.6's (r7-vms/vax/f17a.txt, f17b.txt) */
var OPENF={}; /* each open file by its name: {node, path, mode r, w, a or rw, kind (disk, nl, tt, lp), R: its records, at: the next one READ gets, cur: the one it got last (WRITE/UPDATE's), dirty, share} */
var PPF=/^SYS\$(INPUT|OUTPUT|ERROR|COMMAND)$/;
var UNDFIL='%DCL-W-UNDFIL, file has not been opened by DCL - check logical name',RMSEOF='%RMS-E-EOF, end of file detected',FLK='-RMS-E-FLK, file currently locked by another user';
function lname(w){return up(String(w||'')).replace(/:$/,'')}
function dclParts(raw){ /* a command's qualifiers ({k: the name typed, in small letters; v: its value as typed, or null}) and parameters as typed, the verb off */
  var s=raw.replace(/^\s*\$?\s*/,'').replace(/^[^\s\/]*/,''),Q=[],A=[],cur=null,isq=false,inq=false;
  function end(){if(cur===null)return;if(isq){var i=cur.indexOf('=');Q.push({k:(i<0?cur:cur.slice(0,i)).toLowerCase(),v:i<0?null:cur.slice(i+1)})}else A.push(cur);cur=null;isq=false}
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c==='"'){inq=!inq;cur=(cur||'')+c;continue}
    if(!inq&&c==='!')break;
    if(!inq&&c==='/'){end();cur='';isq=true;continue}
    if(!inq&&/\s/.test(c)){end();continue}
    cur=(cur||'')+c;
  }
  end();
  return {q:Q,a:A};
}
function qv(Q,name){var x=null;Q.forEach(function(e){if(e.k&&name.indexOf(e.k)===0)x=e});return x} /* the qualifier, cut short or not; the last one typed */
function unq(v){v=String(v==null?'':v);return /^".*"$/.test(v)?v.slice(1,-1).replace(/""/g,'"'):up(v)}
function maxParm(w){err('%DCL-W-MAXPARM, too many parameters - reenter command with fewer parameters',' \\'+up(w)+'\\')}
function fileFail(code,label,msgs){ /* a failure: said, unless a label is given for it, which a procedure goes to; $STATUS code */
  if(label==null&&msgs)err.apply(null,msgs);
  ST.msgs=[];stOk(code>>>0);
  var fr=label!=null&&procTop();if(fr)fr.go=unq(label);
}
function getF(n){ /* the file DCL opened under the name, while the name is still OPEN's: a DEFINE or DEASSIGN of it leaves the file open, but out of reach (VAX/VMS V4.6, r7-vms/vax/f17c.txt) */
  var f=OPENF[n];if(!f)return null;
  if(LNM.process[n]===f.val)return f;
  delete OPENF[n];OPENF['\u0000'+n+Math.random()]=f;return null;
}
function locked(n){return Object.keys(OPENF).some(function(k){var f=OPENF[k];return f.node===n&&f.mode!=='r'&&!f.share})} /* open for writing, by DCL, and not shared */
function closeFile(n){ /* the records written go into the file under the name it has now: RENAME of a file open for writing is taken, and CLOSE fills the renamed one (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
  var f=OPENF[n];delete OPENF[n];if(f&&LNM.process[n]===f.val)delete LNM.process[n];if(f&&f.dirty&&f.path)P.writeFile(f.node&&f.node.parent&&P.find(P.pathOf(f.node),true)===f.node?P.pathOf(f.node):f.path,f.R,false);if(f&&f.kind==='lp')lpSpool(f.name||'',f.R)} /* what was written to the spooled printer: a job, at CLOSE or LOGOUT (VAX/VMS V4.6, r7-vms/vax/g1a.lpt) */
function closeAll(){Object.keys(OPENF).forEach(closeFile);OPENF={}}
function dataLine(){ /* in a command procedure: its next line, when it is data (no $), read as SYS$INPUT's next record; null at the next command */
  var fr=procTop();if(!fr||fr.pc>=fr.L.length||/^\s*\$/.test(String(fr.L[fr.pc])))return null;
  return String(fr.L[fr.pc++]); /* SET VERIFY does not show it (VAX/VMS V4.6, r7-vms/vax/f17c.txt) */
}
verb('open',2,function(a,q,raw){
  var X=dclParts(raw),Q=X.q,A=X.a;
  if(!A.length){need(raw,'_Log name: ');return}
  if(A.length<2){need(raw,'_File: ');return}
  if(A.length>2){maxParm(A[2]);return}
  var w=qv(Q,'write'),ap=qv(Q,'append'),rd=qv(Q,'read'),sh=qv(Q,'share'),el=qv(Q,'error'),lab=el&&el.v;
  if(w&&ap){err('%DCL-W-CONFLICT, illegal combination of command elements - check documentation',' \\WRITE\\');return}
  if(sh&&sh.v!==null&&!(sh.v&&['read','write'].some(function(k){return k.indexOf(sh.v.toLowerCase())===0}))){err('%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+up(sh.v)+'\\');return}
  var n=lname(A[0]);
  if(PPF.test(n)||getF(n)){stOk(0x30001);return} /* open already: nothing is done, even with other qualifiers */
  var mode=ap?'a':w&&rd?'rw':w?'w':'r',S=parse(A[1]),dir,e=null,path=null,R=[],kind=S.kind;
  if(!S.dot&&!S.dirx&&(kind==='disk'||kind==='lp')){S.typ='dat';S.dot=true} /* NOSUCH is NOSUCH.DAT */
  var how=mode==='w'?'output':'input',fail=function(second,spec){var L=['%DCL-E-OPEN'+(mode==='w'?'OUT':'IN')+', error opening '+(spec||fullSpec(S))+' as '+how].concat(second);fileFail(0x10000000|rmsVal(second[0]),lab,L)};
  if(/"/.test(A[1])){fail(['-RMS-F-FNM, error in file name'],DEFDEV+up(A[1])+'.;');return} /* a file in quotes is no file name: OPEN/WRITE F "X/../Y.TXT" gives DUA0:"X/../Y.TXT".; (VAX/VMS V4.6, r7-vms/vax/bsv9.txt) */
  if(kind==='lp'&&mode!=='w'){fail([FNF]);return} /* the spooled printer has nothing to read or add to (VAX/VMS V4.6, r7-vms/vax/f18c.txt, g1a.txt) */
  else if(kind==='nl'||kind==='lp'||kind==='tt'){}
  else if(S.dirx||S.bad){fail([S.bad]);return}
  else if(/[*%]/.test(S.name+'.'+S.typ+';'+(S.ver||''))){fail([WLD]);return}
  else if(!(dir=folder(S.abs))){fail(['-RMS-E-DNF, directory not found','-SYSTEM-W-NOSUCHFILE, no such file']);return}
  else if(mode==='w'){
    var v=S.ver&&S.ver!=='*'?+S.ver:nextVersion(dir,S);path=(S.abs==='/'?'':S.abs)+'/'+S.name+'.'+S.typ+';'+v;
    if(mfdShut(S)||!P.canWrite(path)||!P.writeFile(path,[],false)){fail([PRV]);return}
    e=P.find(path,true);if(e)e.vfc=true; /* DCL writes VFC records, print file carriage control (F$FILE_ATTRIBUTES RFM VFC, RAT PRN; VAX/VMS V4.6) */
  }else{
    e=versions(matches(S,dir),S).filter(function(x){return x.node.type!=='d'})[0];
    if(!e){fail([FNF]);return}
    if(e.node.prot||mfdShut(S)){fail([PRV]);return}
    if(locked(e.node)){fail([FLK]);return}
    e=e.node;path=P.pathOf(e);R=e.bin?[]:P.text(e).slice(); /* an image's records are not read here (unverified) */
  }
  var had=P.has(LNM.process,n);
  var val='_'+(kind==='nl'?'NLA0':kind==='tt'?tt():kind==='lp'?'LPA0':'DUA0'); /* the device, with no colon */
  LNM.process[n]=val;
  OPENF[n]={val:val,node:e,path:path,mode:mode,kind:kind,R:R,name:up(S.name),at:mode==='a'?R.length:0,cur:-1,dirty:false,share:!!sh};
  stOk(had?0x631:1); /* SS$_SUPERSEDE over a name the process had, said no more (DEFINE F2 ZZZ, then OPEN F2) */
},['read','write','append','share','error']);
function rmsVal(line){var m=/^-RMS-([A-Z])-([A-Z]+),/.exec(line||'');return m&&RMS[m[2]]!==undefined?RMS[m[2]]|'WSEIF'.indexOf(m[1]):0}
verb('close',2,function(a,q,raw){
  var X=dclParts(raw),el=qv(X.q,'error');
  if(!X.a.length){need(raw,'_Log name: ');return}
  if(X.a.length>1){maxParm(X.a[1]);return}
  var n=lname(X.a[0]);
  if(PPF.test(n)){stOk(0x30001);return}
  if(!getF(n)){fileFail(CLI.UNDFIL,el&&el.v,[UNDFIL]);return}
  closeFile(n);stOk(0x10001);
},['error']);
function readTerm(prompt,done,eof){ /* a record from the terminal: READ's prompt, Data: and a tab unless /PROMPT; CTRL/Z is its end of file */
  P.ask(prompt==null?'Data:\t':prompt,function(l){if(l===P.INT){stOk(0,'keep');return}if(l===null){eof();return}done(l)},true);
}
verb('read',3,function(a,q,raw){
  var X=dclParts(raw),Q=X.q,A=X.a;
  if(!A.length){need(raw,'_Log name: ');return}
  if(A.length<2){need(raw,'_Symbol: ');return}
  if(A.length>2){maxParm(A[2]);return}
  if(!/^[A-Za-z_$][\w$]*$/.test(A[1])){err('%DCL-W-IVSYMB, invalid symbol name - start name with an alphabetic character',' \\'+up(A[1])+'\\');return}
  var n=lname(A[0]),sym=up(A[1]),ee=qv(Q,'end_of_file'),el=qv(Q,'error'),pr=qv(Q,'prompt'),prompt=pr?unq(pr.v):null,f=getF(n);
  function got(l){SYM.local[sym]=l;stOk(0x30001)}
  function eof(){fileFail(0x1827A,ee?ee.v:el?el.v:null,[RMSEOF])}
  if(PPF.test(n)){
    if(n==='SYS$INPUT'&&procTop()){ /* the procedure's data lines; at their end the procedure ends there, with no message, unless
                                        /END_OF_FILE or /ERROR names a label it has: a label not found ends it too (VAX/VMS V4.6, r7-vms/vax/f17a.txt, f17c.txt) */
      var l=dataLine(),fr=procTop(),lb=ee||el;if(l!==null){got(l);return}
      ST.msgs=[];stOk(0x30001);
      if(!(lb&&jump(fr,unq(lb.v))))fr.exit=true;
      return;
    }
    readTerm(prompt,got,eof);return; /* SYS$COMMAND, SYS$OUTPUT, SYS$ERROR, and SYS$INPUT at the prompt: the terminal (VAX/VMS V4.6) */
  }
  if(!f){fileFail(CLI.UNDFIL,el&&el.v,[UNDFIL]);return}
  if(qv(Q,'key')&&f.kind==='disk'){fileFail(0x18644,el&&el.v,['%RMS-F-RAC, invalid record access mode']);return} /* a sequential file has no keys */
  if(f.kind==='tt'){readTerm(prompt,got,eof);return}
  if(f.kind!=='disk'||f.mode==='w'||f.mode==='a'||f.at>=f.R.length){eof();return} /* the null device is at its end at once; so is a file being written, the spooled printer's too: EOF (VAX/VMS V4.6, r7-vms/vax/g2va.txt; a disk file's unverified) */
  f.cur=f.at++;got(String(f.R[f.cur]));
},['end_of_file','error','prompt','key','index','match','nolock','delete','time_out']);
/* WRITE name expression[,...]: each a string expression (strings, symbols, numbers, + and -, * and /), the values put together
   as one record (the VMS 5.0 DCL Dictionary, WRITE); each no longer than 255 characters unless /SYMBOL (VAX/VMS V4.6: TKNOVF).
   Its qualifiers come before the expressions, so a / after them is division. SYS$OUTPUT, SYS$ERROR, SYS$COMMAND and SYS$INPUT are
   the terminal; any other name a file OPEN gave it */
var WRITEQ=['symbol','error','update'];
verb('write',2,function(a,q,raw){
  var m=raw.trim().replace(/^\$\s*/,'').match(/^[^\s\/]*((?:\s*\/[^\s\/]*)*)\s+([^\s\/"]+)((?:\s*\/[^\s\/]*)*)\s+(\S[\s\S]*)$/i);
  if(!m&&/^[^\s\/]*(?:\s*\/[^\s\/]*)*\s+[^\s\/"]+(?:\s*\/[^\s\/]*)*\s*$/i.test(raw.trim().replace(/^\$\s*/,''))){need(raw,'_Expression: ');return} /* asked for, till given (VAX/VMS V4.6) */
  if(!m&&/^[^\s\/]*(?:\s*\/[^\s\/]*)*\s*$/.test(raw.trim().replace(/^\$\s*/,''))){need(raw,'_Log name: ');return} /* WRITE alone: the name, then the expression (VAX/VMS V4.6) */
  if(!m){err('%DCL-W-INSFPRM, missing command parameters - supply all required parameters');return}
  var QS=(m[1]+m[3]).split('/').slice(1).map(function(x){var i=x.indexOf('=');return {k:(i<0?x:x.slice(0,i)).trim().toLowerCase(),v:i<0?null:x.slice(i+1).trim()}});
  var badQ=QS.map(function(x){return x.k}).filter(function(k){return !k||!WRITEQ.some(function(n){return n.indexOf(k)===0})})[0];
  if(badQ!==undefined){err('%DCL-W-IVQUAL, unrecognized qualifier - check validity, spelling, and placement',' \\'+up(badQ)+'\\');return}
  var o='',items=[''],dq=false,dp=0,symQ=qv(QS,'symbol'); /* split at the commas outside quotes and parentheses (F$EXTRACT(1,2,"ABC")); an unclosed string runs to the end, for evaluate() to refuse */
  m[4].split('').forEach(function(ch){if(ch==='"')dq=!dq;else if(!dq&&ch==='(')dp++;else if(!dq&&ch===')')dp--;else if(!dq&&dp<=0&&ch===','){items.push('');return}items[items.length-1]+=ch});
  for(var i=0;i<items.length;i++){
    var v=evaluate(items[i]);if(v===undefined)return;
    if(!symQ&&String(v).length>255){err('%DCL-W-TKNOVF, command element is too long - shorten',(' \\'+v+'\\').slice(0,255));return}
    o+=v;
  }
  var n=lname(m[2]),f=getF(n),el=qv(QS,'error'),lab=el&&el.v;
  if(n==='SYS$OUTPUT'&&userOut()){fileFail(CLI.UNDFIL,lab,[UNDFIL]);return} /* a user-mode SYS$OUTPUT for a file: not DCL's (its new version made, empty) */
  if(PPF.test(n)||f&&f.kind==='tt'){String(o).split('\n').forEach(function(l){P.typeLine(l)});return} /* a new line in it (F$FAO's !/) starts another */
  if(!f){fileFail(CLI.UNDFIL,lab,[UNDFIL]);return}
  if(f.mode==='r'){fileFail(0x18514,lab,['%RMS-F-FAC, record operation not permitted by specified file access (FAC)']);return}
  if(f.kind==='lp'){f.R.push(String(o));return} /* for the job CLOSE makes (VAX/VMS V4.6, r7-vms/vax/g1a.lpt) */
  if(f.kind!=='disk')return; /* the null device takes it, and keeps nothing */
  if(qv(QS,'update')){ /* the record READ got last, rewritten: as long as it was */
    if(f.cur<0){fileFail(0x184B4,lab,['%RMS-F-CUR, no current record (operation not preceded by $GET/$FIND)']);return}
    if(String(o).length!==String(f.R[f.cur]).length){fileFail(0x186A4,lab,['%RMS-F-RSZ, invalid record size']);return}
    f.R[f.cur]=String(o);f.dirty=true;return;
  }
  if(f.at<f.R.length){fileFail(0x185E4,lab,['%RMS-F-NEF, not positioned to EOF on $PUT (sequential organization only)']);return}
  f.R.push(String(o));f.at=f.R.length;f.cur=-1;f.dirty=true;
},function(){return null}); /* WRITEQ, checked above */
/* INQUIRE symbol [prompt]: the prompt as given (in quotes, as it is; else in capitals), or the symbol's name, then a colon and a
   blank unless /NOPUNCTUATION. The answer is taken as a command line is: 'NAME's put in, capitals and single blanks outside quotes,
   no comment (inqSubst). CTRL/Z is an empty answer. SET VERIFY shows the answer as typed (VAX/VMS V4.6) */
function inqSubst(s){ /* the symbols in INQUIRE's answer: outside quotes ' and a name, the closing ' left off or not, is its value ('' and an
  undefined name nothing: ''Y' is Y, a''Y'b is AY, '''Y' the value); in quotes ''NAME' (VAX/VMS V4.6, r7-vms/vax/f17a.txt, f17c.txt) */
  var o='',q=false,m,y;
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c==='"'){q=!q;o+=c;continue}
    if(c==="'"&&(m=(q?/^''([A-Za-z_$][\w$]*)'/:/^'([A-Za-z_$][\w$]*)?'?/).exec(s.slice(i)))){y=m[1]?lookupSym(m[1]):null;o+=y?String(y.v):'';i+=m[0].length-1;continue}
    o+=c;
  }
  return o;
}
verb('inquire',3,function(a,q,raw){
  var X=dclParts(raw),A=X.a;
  if(!A.length){err('%DCL-W-PARMDEL, invalid parameter delimiter - check use of special characters');return}
  if(!/^[A-Za-z_$][\w$]*$/.test(A[0])){err('%DCL-W-IVSYMB, invalid symbol name - start name with an alphabetic character',' \\ '+up(A[0])+'\\');return}
  if(A.length>2){err('%DCL-W-PARMDEL, invalid parameter delimiter - check use of special characters',' \\'+A[1]+' \\');return}
  var sym=up(A[0]),np=X.q.filter(function(x){return /^(no)?pu/.test(x.k)}).pop(),g=X.q.filter(function(x){return /^(gl|lo)/.test(x.k)}).pop(),tab=g&&/^gl/.test(g.k)?'global':'local';
  var prompt=(A.length>1?literal(A[1]):sym)+(np&&/^no/.test(np.k)?'':': '),fr=procTop();
  P.ask(prompt,function(l){
    if(l===P.INT){stOk(0,'keep');return}
    if(l!==null&&VERIFY&&fr)P.typeLine(l);
    SYM[tab][sym]=literal(l===null?'':inqSubst(l));ST.msgs=[];stOk(1);
  },true);
},['punctuation','global','local']);
verb('exit',3,function(a){ /* the end of a command procedure; at the prompt, nothing but $STATUS: EXIT n makes it n, and says what a failure
                              that has not been said is (44 %SYSTEM-F-ABORT; 2 %NONAME-E-NOMSG); EXIT alone, the last one's, as said (VAX/VMS V4.6) */
  var n=a.length?num(String(evaluate(a[0].replace(/^%X([0-9A-F]+)$/i,'"%X$1"'))||0)):((ST.v===null?1:ST.v)|0x10000000);
  if(a.length&&!(n&1)&&!(n&0x10000000)){if(n===44)err('%SYSTEM-F-ABORT, abort');else if((n>>>0)<8)err('%NONAME-'+'WSEIF'.charAt(n&7)+'-NOMSG, Message number '+stHex(n).slice(2))}
  ST.msgs=[];stOk(n>>>0);
  var fr=procTop();if(fr)fr.exit=true;else if(SUSP)procAbort();else if(P.inScript())P.loop('exit'); /* at the prompt CTRL/Y left a procedure at: every level of it ends (VAX/VMS V4.6, r7-vms/vax/f16b.txt) */
});
/* GOTO label: at the prompt there are no labels, and nothing is done; $STATUS stays as it was. No label: _Label: is asked;
   two: MAXPARM; a qualifier: NOQUAL (VAX/VMS V4.6, r7-vms/vax/f15a.txt). In a command procedure the runner (check) goes to the
   label once the command is over */
verb('goto',3,function(a,q,raw){
  var w=raw.replace(/^\s*\$?\s*/,'').split(/\s/)[0],b=w.indexOf('/');
  if(b>=0){err('%DCL-W-NOQUAL, qualifiers not allowed - supply only verb and parameters',' \\'+up(w.slice(b+1).split('/')[0])+'\\');return}
  if(!a.length){need(raw,'_Label: ');return}
  var fr=procTop();if(fr){fr.go=up(a[0]);stOk(0,'keep');return} /* in a procedure: the label, once the command is over (check); $STATUS as it was (VAX/VMS V4.6) */
  stOk(0,'keep');
},function(){return null}); /* qualifiers: none, said above */
/* ON condition THEN command: in a procedure, the level's action for a command that fails so badly, or for CTRL/Y (the runner,
   check and tick, does it). STOP ends every level of procedure; CONTINUE goes on with one CTRL/Y stopped */
var ONCOND=[['warning',1,'WARNING'],['error',2,'ERROR'],['severe_error',3,'SEVERE'],['control_y',0,'CONTROL_Y']];
verb('on',2,function(a,q,raw){ /* the words as DCL reads them, each with the blank before it, as its messages show them: \ FOO\ (VAX/VMS V4.6) */
  var m=/^\s*\$?\s*on(?=\s|$)([\s\S]*)$/i.exec(raw),rest=m?m[1]:'',T=[],r=/\s*\S+/g,x;
  while((x=r.exec(rest))&&T.length<3)T.push({w:x[0],at:r.lastIndex});
  if(!T.length){err('%DCL-W-PARMDEL, invalid parameter delimiter - check use of special characters');return} /* ON alone (VAX/VMS V4.6) */
  var w=T[0].w.trim().toLowerCase(),c=ONCOND.filter(function(k){return k[0].indexOf(w)===0})[0];
  if(!c){err('%DCL-W-ONERR, invalid ON condition - use WARNING, SEVERE, ERROR, or CONTROL_Y',' \\'+up(T[0].w)+'\\');return}
  var bad=!T[1]?T[0]:!/^then$/i.test(T[1].w.trim())?T[1]:!T[2]?T[1]:null;
  if(bad){err('%DCL-W-PARMDEL, invalid parameter delimiter - check use of special characters',' \\'+up(bad.w)+'\\');return}
  var fr=procTop();
  if(!fr){err('%DCL-W-ONLEVL, invalid ON context - use only within command procedures');return}
  var cmd=rest.slice(T[1].at).replace(/^\s*\$?\s*/,'');
  if(!c[1])fr.cy=cmd;else{fr.on={rank:c[1],sev:c[2],cmd:cmd};fr.noon=false} /* ON checks again after SET NOON (VAX/VMS V4.6) */
},function(){return null});
verb('stop',3,function(){
  stOk(0,'keep'); /* $STATUS as it was, at the prompt and in a procedure (VAX/VMS V4.6) */
  if(FR.length)procAbort();
},function(){return null});
verb('continue',1,function(){
  stOk(0,'keep'); /* $STATUS as it was (VAX/VMS V4.6) */
  if(SUSP&&FR.length){SUSP=false;RUN=true;P.queue(tick)}
},function(){return null});
var SUBP=null; /* SDA's SPAWN: the subprocess at DCL's prompt, {name, pid, back}: its LOGOUT goes back to SDA> (VAX/VMS V4.6, r7-vms/vax/g5v1.txt) */
verb('logout',2,function(a,q){
  if(SUBP){var sp=SUBP;SUBP=null;P.say(['  Process '+sp.name+' logged out at '+absTime(now())]);sp.back();return}
  if(P.vmsLogoutShut&&P.vmsLogoutShut(P.st.user)){err('%DCL-W-ACTIMAGE, error activating image LOGINOUT','-CLI-E-IMGNAME, image file DUA0:[SYS0.][SYSEXE]LOGINOUT.EXE;',PRV);if(P.vmsStuck)P.vmsStuck();return} /* LOGINOUT.EXE shut to the system since the start (wreck.js): VAX/VMS V4.6's words */
  P.say(['  '+(WHO?WHO.user:up(P.st.user)).padEnd(12)+' logged out at '+absTime(now())]); /* the name in 12 columns: HIGGINS        logged out at 15-APR-1988 17:48:56.73 (the VMS 5.0 DCL Dictionary, LOGOUT) */
  procAbort();closeAll();SYM={local:{},global:{}};TOPLOCAL=null;VERIFY=NOCTLY=false; /* the process's symbols go with it, its procedures, and its prompt, and its logical names; its files are closed, what was written kept (VAX/VMS V4.6, r7-vms/vax/f17b.txt) */
  promptBack();
  LNM.process={};LNM.job={};
  if(P.vmsConsoleOut&&P.vmsConsoleOut())return; /* at the console, OPA0: its line is idle again (wreck.js) */
  OUT=true;
  if(P.vmsUafGone&&P.vmsUafGone()){P.vmsLoginDead();return} /* SYSUAF.DAT gone: the line's next login cannot be checked (wreck.js) */
  P.logout();
},['brief','full','hangup']);
verb('run',2,function(a){
  if(!a[0]){(function again(){P.ask('_File: ',function(l){if(l===null||l===P.INT)return;if(!l.trim()){again();return}l=substitute(l.trim());if(l!==null)V.run.run([l],[],l)},true)})();return} /* DCL asks for what it needs, until it gets it; 'NAME's put in, as in need() */
  if(/[*%]/.test(a[0])){err('%DCL-W-ACTIMAGE, error activating image '+up(a[0]),'-RMS-F-WLD, invalid wildcard operation');return}
  var spec=a[0]||'',r=pick(/\./.test(spec.replace(/^.*\]/,''))?spec:spec.replace(/(;\d*)?$/,'.exe$1')); /* MORIA;1 is MORIA.EXE;1 */
  if(r.S.dirx){err('%DCL-W-ACTIMAGE, error activating image '+up(spec),r.S.bad);return} /* VAX/VMS V4.6: no IMGNAME line */
  if(r.S.kind==='tt'){P.ask('',function(){err('%DCL-W-ACTIMAGE, error activating image '+up(spec),'-CLI-E-IMGNAME, image file '+recSpec(Object.assign({},r.S,{dev:tt()+':'})),'-IMGACT-F-IMG_SIZ, image header descriptor length is invalid')});return} /* a line read from the terminal is no image header (VAX/VMS V4.6: TTA0:[]X.EXE;) */
  if(r.S.kind==='lp'){err('%DCL-W-ACTIMAGE, error activating image '+up(spec),'-CLI-E-IMAGEFNF, image file not found '+fullSpec(r.S));return} /* the spooled printer: LPA0:[GUEST]X.EXE; (VAX/VMS V4.6, r7-vms/vax/g1a.txt) */
  if(rec(r.S)){err('%DCL-W-ACTIMAGE, error activating image '+up(spec),'-CLI-E-IMGNAME, image file '+recSpec(r.S),r.S.kind==='nl'?'-SYSTEM-W-ENDOFFILE, end of file':QIO[1]);return} /* VAX/VMS V4.6: NL:[]X.EXE; */
  if(r.S.bad){err('%DCL-W-ACTIMAGE, error activating image '+up(spec),'-CLI-E-IMGNAME, image file '+fullSpec(r.S),r.S.bad);return} /* VAX/VMS V4.6: RUN NOSUCHDEV:X */
  if(r.e&&r.S.abs==='/sys0/sysexe'&&r.e.name==='mail'&&r.e.typ==='exe'){mailRun([],[],'');return} /* RUN SYS$SYSTEM:MAIL: MAIL, taking commands */
  if(spec&&r.S.name&&r.e&&r.S.abs==='/games'){
    var image=r.e.name.replace(/\..*$/,'');
    if(P.has(P.cmds,image)){P.cmds[image]([],image,[image]);return}
    err('%DCL-W-ACTIMAGE, error activating image '+dirName(r.S.abs,r.S.dev)+up(r.e.name)+'.EXE;'+r.e.ver,'-SITE-F-PRIMESHIFT, games are disabled during prime shift - see your system manager');
    return;
  }
  err('%DCL-W-ACTIMAGE, error activating image '+up(spec),'-CLI-E-IMAGEFNF, image file not found '+fullSpec(r.S)); /* the image as typed, then the file looked for (VAX/VMS V4.6) */
},['debug','accounting','ast_limit','authorize','buffer_limit','delay','detached','dump','enqueue_limit','error','extent','file_limit','input','interval','io_buffered','io_direct','job_table_quota','mailbox','maximum_working_set','output','page_file','priority','privileges','process_name','queue_limit','resource_wait','schedule','service_failure','subprocess_limit','swapping','time_limit','uic','working_set']); /* RUN (Image)'s /DEBUG, and RUN (Process)'s, which start no process here */

function rootish(){return P.st.user===P.profile.rootName||P.st.user===P.profile.alsoRoot} /* SYSTEM and FIELD, the privileged accounts */
/* SYSTEM has every privilege, BYPASS among them. FIELD, [1,10], is in the system group, so a file's system category is its
   (VAX/VMS V4.6's FIELD: GRPNAM ALLSPOOL DIAGNOSE LOG_IO GROUP PRMCEB PRMMBX SETPRV TMPMBX NETMBX PHY_IO): it may delete what
   S:D allows, not the directories (RWE) nor SYSUAF.DAT (RWE,RWE,RWE,) */
function bypass(){return P.st.user===P.profile.rootName}
function systemD(e){return bypass()||!(e.node.type==='d'||e.typ==='dir'||e.name==='sysuaf'&&e.typ==='dat')}
/* the line printer, LPA0:, an LP11: capitals only, 132 columns, 66 lines a page (SHOW PRINTER: Uppercase, No Tab, Truncate;
   VAX/VMS V4.6, r7-vms/vax/f18a.txt). What it has printed is kept in this browser, as the paper would be, and SET-UP's FILES
   page offers it as LPA0.LIS: the bytes the printer was sent, as SIMH's printer file has them. What is written onto the
   spooled LPA0: is printed as a job (lpSpool, below); a job's file starts on a new page, a form feed, with a line feed between records and a form feed
   in place of one after every 60 lines (the form DEFAULT's 66 less its bottom margin of 6), none with /NOFEED, a blank line
   between records with /SPACE, each file /COPIES times over; a tab is blanks to the next eighth column, a record is cut at
   132 (r7-vms/vax/f18a.lpt). /FLAG, /BURST and /TRAILER pages are banner.js's (r7-vms/vax/f18d.lpt, g1d.lpt, g1bf1-3.lpt) */
var LPKEY='vms/lpa0',LPMAX=262144,LP=null;
function lpText(){if(LP===null){var s=P.saved(LPKEY);LP=typeof s==='string'?s:''}return LP}
function lpTail(s,max){if(s.length<=max)return s;var j=s.indexOf('\f',s.length-max);return s.slice(j>=0?j:s.length-max)} /* past max: the last max's pages */
function lpOut(s){
  LP=lpTail(lpText()+s,LPMAX); /* the oldest pages go, past what the browser is asked to keep */
  if(P.profile.persist!==false)P.save(LPKEY,LP);
}
function lpLine(r){
  var o='';for(var i=0;i<r.length;i++){var c=r.charAt(i);if(c==='\t'){do o+=' ';while(o.length%8)}else o+=c}
  return o.replace(/[a-z]/g,function(c){return c.toUpperCase()}).slice(0,132);
}
function lpFile(f,o){ /* a file as a PRINT job prints it; /HEADER: at the top of each page the file's name, its date and the
                          page's number, a blank line and a carriage return, in 60 lines a page, or 66 with /NOFEED (with no
                          form feed: r7-vms/vax/f18d.lpt; with /SPACE the blank line doubled, f18a.lpt, the lines a page unverified) */
  var s='\f',n=0,pg=0,per=o.feed?60:66;
  function head(){pg++;n=o.space?4:2;return (f.spec+' '.repeat(42)+f.date).padEnd(122)+('PAGE '+pg).padEnd(10)+(o.space?'\n\n\n\n':'\n\n')+'\r'}
  if(o.header)s+=head();
  f.L.forEach(function(r,i){
    if(i){n+=o.space?2:1;s+=n>=per&&(o.feed||o.header)?(o.feed?'\f':'\n')+(o.header?head():(n=0,'')):o.space?'\n\n':'\n'}
    s+=lpLine(String(r));
  });
  return s;
}
if(P.offerDownload)P.offerDownload({name:'LPA0.LIS',about:'what the line printer has printed',get:function(){return lpText()||null}});
/* PRINT: a job on the queue SYS$PRINT, printing on LPA0: its entry number, and SHOW QUEUE lists it for a while. The messages,
   SHOW QUEUE's lines, /HOLD's "holding", /LOWERCASE's "pending" (no printer here has lower case, so it waits), /NOTIFY's
   "completed", /DELETE, a file not there said and the rest printed, and /QUEUE's CREJOB, as VAX/VMS V4.6 gives them
   (r7-vms/vax/f18a.txt). The default file type is LIS. /NOTIFY's message comes with the next command once the job is done */
var QUEUE=[],ENTRY=212;
function qval(q,name){var v=null;q.forEach(function(x){var k=x.split('=')[0];if(k&&name.indexOf(k.toLowerCase())===0)v=x.split('=').slice(1).join('=')});return v}
function lpDone(t){ /* the jobs LPA0: has printed by now gone from the queue, and their /NOTIFY messages */
  QUEUE=QUEUE.filter(function(j){
    if(j.state||t-j.at<blocksTime(j))return true;
    if(j.notify&&j.user===up(P.st.user))P.say(['','Job '+j.name+' (queue SYS$PRINT, entry '+j.entry+') completed']);
    return false;
  });
}
function lpRun(j){ /* the job printed, on the paper at once; on the queue until LPA0: has done the jobs before it, and it */
  var t=now().getTime();QUEUE.forEach(function(x){if(x!==j&&!x.state)t=Math.max(t,x.at+blocksTime(x))});
  j.state=null;j.at=t;
  var B=j.flag||j.burst||j.trailer?P.vmsBanner:null,s='';
  j.files.forEach(function(f){var ft=null;for(var c=1;c<=j.copies;c++){ /* each copy: its /BURST or /FLAG page, the file, its /TRAILER page (banner.js) */
    var o=B&&f.e.node?lpAbout(j,f,c,t):null;
    if(o&&(j.burst||j.flag))s+=j.burst?B.burst(o):B.flag(o);
    if(ft===null)ft=f.e.node&&!P.fsize(f.e.node)?'':lpFile(f,j); /* an empty file prints nothing, not even its form feed (VAX/VMS V4.6, r7-vms/vax/g1bf2.lpt) */
    s=lpTail(s+ft,2*LPMAX); /* (what lpOut would cut anyway not kept: many copies of a big file) */
    if(o&&j.trailer)s+=B.trailer(o);
    LPN.files++;
  }});
  LPN.jobs++;lpOut(s);
  if(j.del)j.files.forEach(function(f){var d=f.e.dir;if(d&&d.kids[f.e.key]===f.e.node&&!f.e.node.prot&&P.canWrite(f.path)){gone(f.e.node);delete d.kids[f.e.key]}}); /* /DELETE: the file goes once printed */
  return t>now().getTime(); /* waits its turn */
}
var LPN={files:0,jobs:0}; /* the banner pages' bar letter and digit: the files (each copy) and the jobs printed since the start (r7-vms/vax/g1bf1.lpt) */
function lpAbout(j,f,c,t){ /* what a file's banner pages say of it and its job */
  var n=f.e.node,x=f.spec.replace(/^.*\]/,''),d=x.indexOf('.');
  return {user:j.user,uic:'['+j.user+']',account:rootish()?'SYSTEM':'',spec:f.spec,name:x.slice(0,d),type:x.slice(d),fid:fidOf(n),
    revised:f.date,blocks:vblocks(n),owner:'['+up(n.owner||'guest')+']',
    longest:f.L.reduce(function(m,r){return Math.max(m,String(r).length)},0),job:j.name,entry:j.entry,queued:j.queued,
    at:stamp(new Date(t)),letter:LPN.files,digit:LPN.jobs,
    q:{burst:j.burst,feed:j.feed,copies:j.copies,copy:c,flag:j.flag,header:j.header,space:j.space,trailer:j.trailer}};
}
verb('print',2,function(a,q,raw){
  var X=dclParts(raw),nq=qv(X.q,'name'); /* /NAME="MY JOB": quoted, its blank and its case kept (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
  a=X.a.join(' ').replace(/\s*([,+])\s*/g,'$1').split(' ').filter(Boolean);
  if(!a.length){need(raw,'_File: ');return}
  var qn=qval(q,'queue');
  if(qn!==null&&!/^sys\$print:?$/i.test(qn.trim())){err('%PRINT-F-CREJOB, error creating job','-JBC-E-NOSUCHQUE, no such queue');return} /* LPA0: too */
  var L=[];
  list(a).forEach(function(spec){
    var S=parse(spec);
    if(!S.dot){S.typ='lis';S.dot=true}
    if(S.bad){err('%PRINT-E-OPENIN, error opening '+fullSpec(S)+' as input',S.bad);return} /* as its FNF (unverified) */
    var dir=folder(S.abs),M=dir?filesOf(S,dir):[];
    if(!M.length){err('%PRINT-E-OPENIN, error opening '+fullSpec(S)+' as input',FNF);return}
    if(M.some(function(e){return e.node.prot})){err('%PRINT-E-OPENIN, error opening '+fullSpec(S)+' as input',PRV);return}
    M.forEach(function(e){e.dir=dir});L=L.concat(M);
  });
  if(!L.length)return;
  var nm=nq&&nq.v!==null?(/^"[\s\S]*"$/.test(nq.v)?nq.v.slice(1,-1).replace(/""/g,'"'):up(nq.v)):null,cp=parseInt(qval(q,'copies'),10);
  var j={name:(nm||up(L[0].name)).slice(0,39)||'JOB',user:up(P.st.user),entry:++ENTRY,at:now().getTime(),
    blocks:L.reduce(function(n,e){return n+(vblocks(e.node)||1)},0),copies:cp>0?Math.min(cp,255):1,
    feed:!has(q,'nofeed'),space:has(q,'space'),notify:has(q,'notify'),del:has(q,'delete'),header:has(q,'header'),
    flag:has(q,'flag'),burst:has(q,'burst'),trailer:has(q,'trailer'),queued:stamp(now()),
    files:L.map(function(e){var p=P.pathOf(e.node);return {e:e,path:p,L:e.node.bin?[]:P.text(e.node).slice(),spec:'_'+dirName(p.replace(/\/[^\/]*$/,'')||'/','DUA0:')+show(e),date:stamp(new Date(e.node.date||now()))}}),
    state:has(q,'hold')?'Holding':has(q,'lowercase')?'Pending':null};
  lpSubmit(j);
},['after','burst','characteristics','copies','delete','feed','flag','form','header','hold','identify','job_count','lowercase','name','note','notify','operator','pages','parameters','passall','priority','queue','remote','restart','setup','space','trailer','user']);
function lpSubmit(j){ /* the job on the queue, and the job controller's message */
  QUEUE.push(j);
  if(j.quiet){lpRun(j);return}
  if(j.state){P.typeLine('Job '+j.name+' (queue SYS$PRINT, entry '+j.entry+') '+j.state.toLowerCase());return}
  var wait=lpRun(j); /* behind a job LPA0: is still printing: "pending" (VAX/VMS V4.6, r7-vms/vax/f18d.txt) */
  P.typeLine('Job '+j.name+' (queue SYS$PRINT, entry '+j.entry+') '+(wait?'pending':'started on SYS$PRINT'));
}
/* LPA0: is spooled to SYS$PRINT (SET DEVICE/SPOOLED=(SYS$PRINT,SYS$SYSDEVICE:), as SYSTARTUP.COM's template has it): what a
   program writes onto it (COPY, CREATE, EDIT's EXIT, OPEN/WRITE until CLOSE, /OUTPUT) goes into a file on the disk that is
   printed as a job of its own once closed, nothing said; it is on the queue under the file's name while it prints (blank when
   none was given: COPY TT: LPA0:, OPEN/WRITE P LPA0:, CREATE LPA0:; /OUTPUT=LPA0: the utility's default, DIRECTORY, SEARCH,
   HELP, SHOW, or the input file's for TYPE, DIFFERENCES, DUMP), and nothing written is no job. Reading it is a file not found
   (VAX/VMS V4.6, r7-vms/vax/f18c.txt, f18c.lpt, g1a.txt, g1a.lpt, g2va.txt, g2vc.txt) */
function lpSpool(name,R){
  if(!R.length)return;
  lpSubmit({name:String(name||'').slice(0,39),user:up(P.st.user),entry:++ENTRY,at:now().getTime(),blocks:Math.ceil(R.join('\n').length/512)||1,copies:1,feed:true,
    files:[{e:{},L:R.slice()}],state:null,quiet:true});
}
function queuePrint(name,blocks,L){ /* MAIL's PRINT, as MAIL leaves: the messages printed, a page each (their layout unverified) */
  lpSubmit({name:name,user:up(P.st.user),entry:++ENTRY,at:now().getTime(),blocks:blocks,copies:1,feed:true,
    files:(L||[]).map(function(m){return {e:{},L:m}}),state:null});
}
function showQueue(name){
  if(name&&!/^sys\$print:?$/i.test(name)&&!/^lpa0:?$/i.test(name)){err('%JBC-E-NOSUCHQUE, no such queue');return}
  lpDone(now().getTime());
  var L=['Printer queue SYS$PRINT, on LPA0:, mounted form DEFAULT'];
  if(QUEUE.length){
    L.push('','  Jobname         Username     Entry  Blocks  Status','  -------         --------     -----  ------  ------');
    var t=now().getTime();
    QUEUE.forEach(function(j){L.push('  '+j.name.padEnd(16)+j.user.padEnd(13)+String(j.entry).padStart(5)+String(j.blocks).padStart(8)+'  '+(j.state||(j.at>t?'Pending':'Printing')))}); /* "Printing", and "Pending" for one waiting its turn: unverified (SIMH's printer had printed each at once) */
  }
  say(L);
}
function blocksTime(j){return 20000+j.blocks*3000}
/* DELETE/ENTRY=n [queue] and SET QUEUE/ENTRY=n/RELEASE (or /HOLD) [queue]: a job of the visitor's still on the queue; no such:
   JBC-E-NOSUCHJOB (VAX/VMS V4.6, r7-vms/vax/f18a.txt) */
function lpEntry(q,a){
  var n=parseInt(qval(q,'entry'),10),j=QUEUE.filter(function(x){return x.entry===n&&(x.user===up(P.st.user)||rootish())})[0];
  if(a[0]&&!/^sys\$print:?$/i.test(a[0])){err('%JBC-E-NOSUCHQUE, no such queue');return null}
  lpDone(now().getTime());
  if(!j||QUEUE.indexOf(j)<0){err('%JBC-E-NOSUCHJOB, no such job');return null}
  return j;
}
/* SEARCH file-spec[,...] string[,...]: the lines with any of the strings in them, in capitals or not (/NOEXACT); for more
   than one file, each file's lines under a row of asterisks and its name. No line: SEARCH-I-NOMATCHES, as VAX/VMS V4.6
   says */
verb('search',3,function(a,q,raw){
  if(a.length<2){need(raw,a.length?'_Search string: ':'_File: ');return}
  var words=list(a.slice(1)).map(function(w){return w.replace(/^"(.*)"$/,'$1').replace(/""/g,'"')}),exact=has(q,'exact');
  if(!exact)words=words.map(function(w){return w.toLowerCase()});
  var files=[],any=false,nul=false,T0=parse(a[0]);
  if(T0.kind==='tt'&&list([a[0]]).length===1){ /* the terminal: each line read that matches is typed, until CTRL/Z (VAX/VMS V4.6) */
    readTT(function(l){var x=exact?l:l.toLowerCase();if(words.some(function(w){return x.indexOf(w)>=0})){any=true;P.typeLine(l)}},function(){if(!any)P.typeLine('%SEARCH-I-NOMATCHES, no strings matched')});
    return;
  }
  list([a[0]]).forEach(function(spec){
    var S=parse(spec),dir=!S.bad&&folder(S.abs),M=dir?filesOf(S,dir):[];
    if(S.kind==='lp'){err('%SEARCH-W-OPENIN, error opening '+fullSpec(S)+' as input',/[*%]/.test(spec)?WLD:FNF);nul=true;return} /* the spooled printer has no files (VAX/VMS V4.6, r7-vms/vax/f18c.txt; a wildcard's unverified) */
    if(rec(S)&&S.kind!=='tt'){P.typeLine('%SEARCH-I-NULLFILE, file '+recSpec(S)+' contains no records');nul=true;return} /* VAX/VMS V4.6 */
    if(S.bad){err('%SEARCH-W-OPENIN, error opening '+inSpec(S)+' as input',S.bad);return} /* OPENIN for a wildcard too (VAX/VMS V4.6) */
    if(mfdShut(S)){err('%SEARCH-W-OPENIN, error opening '+fullSpec(S)+' as input',PRV);return}
    if(!M.length){err(/[*%]/.test(spec)?'%SEARCH-W-SEARCHFAIL, error searching for '+fullSpec(S):'%SEARCH-W-OPENIN, error opening '+fullSpec(S)+' as input',FNF);return} /* a file named outright cannot be opened (VAX/VMS V4.6) */
    M.forEach(function(e){files.push({S:S,e:e})});
  });
  var many=files.length>1||/[*%]/.test(a[0]);
  files.forEach(function(f){
    if(f.e.node.prot){err('%SEARCH-W-OPENIN, error opening '+dirName(f.S.abs,f.S.dev)+show(f.e)+' as input',PRV);return}
    if(f.e.node.bin)return;
    var hits=P.text(f.e.node).filter(function(l){var x=exact?l:l.toLowerCase();return words.some(function(w){return x.indexOf(w)>=0})});
    if(!hits.length)return;
    any=true;
    say((many?['','******************************',dirName(f.S.abs,f.S.dev)+show(f.e),'']:[]).concat(hits));
  });
  if(!files.length&&!nul)err('%SEARCH-E-NOFILE, no file found'); /* none of the files was there */
  else if(!any)P.typeLine('%SEARCH-I-NOMATCHES, no strings matched');
  stOk(any?1:!files.length&&!nul?0x08D7804A:0x08D78053,'lock'); /* SEARCH's own value: a line found is a success, a file not opened or not (VAX/VMS V4.6) */
},['exact','exclude','format','heading','highlight','log','match','numbers','output','remaining','statistics','window','backup','before','by_owner','created','expired','modified','since']);
/* APPEND input[,...] output: onto the end of the output file's newest version; with none there, the error (or a new file,
   with /NEW_VERSION) */
verb('append',2,function(a,q,raw,typed){ /* typed: lines read from the terminal for a TT: input, put in again as NL:'s */
  if(a.length<2){need(raw,a.length?'_To: ':'_From: ');return}
  var add=typed||[],bad=false,tty=false,got=[]; /* got: each file added, for /LOG */
  list([a[0]]).forEach(function(spec){
    var r=pick(spec);
    if(r.S.kind==='nl')return; /* nothing to add (VAX/VMS V4.6) */
    if(r.S.kind==='tt'){tty=true;return} /* the lines typed, until CTRL/Z (VAX/VMS V4.6) */
    if(r.S.kind==='lp'){err('%APPEND-E-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);bad=true;return} /* the spooled printer has no files (VAX/VMS V4.6, r7-vms/vax/g1a.txt) */
    if(r.S.bad){err('%APPEND-'+(r.S.dirx?'F':'E')+'-OPENIN, error opening '+inSpec(r.S)+' as input',r.S.bad);bad=true;return} /* VAX/VMS V4.6 */
    if(!r.e||r.e.node.type==='d'){err(/[*%]/.test(spec)?'%APPEND-E-SEARCHFAIL, error searching for '+fullSpec(r.S):'%APPEND-E-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);bad=true;return} /* a file named outright: OPENIN (VAX/VMS V4.6) */
    if(r.e.node.prot){err('%APPEND-E-OPENIN, error opening '+fullSpec(r.S)+' as input',PRV);bad=true;return}
    add=add.concat(P.text(r.e.node));got.push({name:dirName(r.S.abs,r.S.dev)+show(r.e),n:P.text(r.e.node).length,b:vblocks(r.e.node)});
  });
  function logged(out,made){ /* /LOG: APPENDED for each file added, and for a file made by /NEW_VERSION, CREATED and COPIED for the first (VAX/VMS V4.6, r7-vms/vax/g2va.txt; the files after the first there, unverified) */
    if(!has(q,'log'))return;
    if(made)P.typeLine('%APPEND-I-CREATED, '+out+' created');
    got.forEach(function(g,i){P.typeLine(made&&!i?'%APPEND-S-COPIED, '+g.name+' copied to '+out+' ('+(g.b?plural(g.b,'block'):plural(g.n,'record'))+')':'%APPEND-S-APPENDED, '+g.name+' appended to '+out+' ('+plural(g.n,'record')+')')});
  }
  if(bad)return;
  var T=parse(a[1]),dir=!T.bad&&folder(T.abs),o=dir&&versions(matches(T,dir),T)[0];
  if(tty&&!T.bad){readTT(null,function(L){V.append.run(a.map(function(x,i){return i?x:'NL:'}),q,raw,L)});return} /* then as from a file */
  if(T.kind==='tt'){say(add);return} /* onto the terminal: typed (VAX/VMS V4.6) */
  if(T.kind==='lp'){var T1=parse(list([a[0]])[0]);err('%APPEND-E-OPENOUT, error opening '+fullSpec(from(T,{name:T1.name,typ:T1.dot?T1.typ:''}))+' as output',FNF);return} /* the spooled printer: no file there to add to (VAX/VMS V4.6, r7-vms/vax/f18c.txt) */
  if(rec(T)){return} /* onto the null device: nothing said (VAX/VMS V4.6) */
  if(T.bad){err('%APPEND-'+(T.dirx?'F':'E')+'-OPENOUT, error opening '+fullSpec(T)+' as output',T.bad);return} /* VAX/VMS V4.6 */
  if(!o||o.node.type==='d'){
    if(has(q,'new_version')){var v=writeNew(T,add);if(v)logged(dirName(T.abs,T.dev)+up(T.name+'.'+T.typ)+';'+v,true);return}
    err('%APPEND-E-OPENOUT, error opening '+fullSpec(T)+' as output',dir?FNF:'-RMS-E-DNF, directory not found');return;
  }
  if(o.node.prot||o.node.bin||!P.writeFile(P.pathOf(o.node),add,true)){err('%APPEND-E-OPENOUT, error opening '+dirName(T.abs,T.dev)+show(o)+' as output',PRV);return}
  logged(dirName(T.abs,T.dev)+show(o));
},['backup','before','by_owner','confirm','created','exclude','expired','modified','since','allocation','contiguous','extension','log','new_version','protection','read_check','write_check']);
/* DIFFERENCES file [file]: with one file, the one with the next lower version. Each section the files differ in, with its
   records numbered, and the counts (the layout VAX/VMS V4.6's DIFFERENCES gives) */
verb('differences',3,function(a,q,raw){
  if(!a.length){need(raw,'_File 1: ');return}
  var r=pick(a[0]);
  if(r.S.kind==='lp'){err('%DIFF-F-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);return} /* the spooled printer has no files (VAX/VMS V4.6, r7-vms/vax/g1a.txt) */
  var T2=a[1]?parse(/^[a-z0-9$_]+:/i.test(a[1])||r.S.kind!=='tt'?a[1]:r.S.dev+a[1]):null; /* the second file: with no device of its own, on the terminal too when the first is */
  if(r.S.kind==='tt'||T2&&T2.kind==='tt'){diffTT(r,T2);return}
  if(r.S.kind==='nl'&&!/^[a-z0-9$_]+:/i.test(a[1]||'')){ /* the second file's device comes from the first: NL: against NL:, no records either side (VAX/VMS V4.6) */
    var N2=from(a[1]?parse(a[1]):r.S,r.S);N2.dev=r.S.dev;
    say(['Number of difference sections found: 0','Number of difference records found: 0','','DIFFERENCES /IGNORE=()/MERGED=1'+(OUTNAME?'/OUTPUT='+OUTNAME:'')+'-','    '+recSpec(r.S)+'-','    '+recSpec(N2)]);return;
  }
  if(r.S.bad){err('%DIFF-F-OPENIN, error opening '+inSpec(r.S)+' as input',r.S.bad);return} /* VAX/VMS V4.6, either file */
  if(!r.e||r.e.node.type==='d'){err('%DIFF-F-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);return}
  var A=r.e,B,SB;
  if(a[1]){SB=from(parse(a[1]),A);SB.ver=parse(a[1]).ver;if(SB.bad){err('%DIFF-F-OPENIN, error opening '+fullSpec(SB)+' as input',SB.bad);return}var d2=folder(SB.abs);B=d2&&versions(matches(SB,d2),SB)[0]}
  else{SB=Object.assign({},r.S,{name:A.name,typ:A.typ,ver:'-1'});B=entries(r.dir).filter(function(e){return e.name===A.name&&e.typ===A.typ&&e.ver<A.ver})[0]}
  if(!B||B.node.type==='d'){err('%DIFF-F-OPENIN, error opening '+fullSpec(SB)+' as input',FNF);return}
  if(A.node.prot||B.node.prot){err('%DIFF-F-OPENIN, error opening '+dirName(r.S.abs,r.S.dev)+show(A.node.prot?A:B)+' as input',PRV);return}
  var X=P.text(A.node),Y=P.text(B.node),nA=dirName(r.S.abs,r.S.dev)+show(A),nB=dirName(SB.abs,SB.dev)+show(B);
  diffReport(X,Y,nA,nB);
},['change_bar','comment_delimiter','ignore','match','maximum_differences','merged','mode','number','output','parallel','separated','slp','width','window']);
/* DIFFERENCES with the terminal as a file, as VAX/VMS V4.6's reads it: the lines typed, until CTRL/Z. With both files on it,
   the records are read a turn each, the first file's and then the second's, as the comparison wants them, and once one
   file has ended the rest are the other's: x1, A line., CTRL/Z, y1, A line., CTRL/Z is x1 against A line., y1, A line.
   The terminal's file is named as RMS gives it back, TT:[]A.TXT;, the name the first file's if it has none of its own.
   TT: as the only file is OPENIN, with no name at all, and DCL again */
function diffTT(r,T2){
  if(!T2){err('%DIFF-F-OPENIN, error opening  as input');return}
  var t1=r.S.kind==='tt',t2=T2.kind==='tt',A=r.e,B=null,SB=null,X=[],Y=[];
  if(!t1){
    if(r.S.bad){err('%DIFF-F-OPENIN, error opening '+inSpec(r.S)+' as input',r.S.bad);return}
    if(!A||A.node.type==='d'){err('%DIFF-F-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);return}
    if(A.node.prot){err('%DIFF-F-OPENIN, error opening '+dirName(r.S.abs,r.S.dev)+show(A)+' as input',PRV);return}
    X=P.text(A.node);
  }
  var S1=t1?r.S:A,S2=from(T2,S1);
  if(!t2){
    SB=S2;SB.ver=T2.ver;
    if(SB.bad){err('%DIFF-F-OPENIN, error opening '+fullSpec(SB)+' as input',SB.bad);return}
    var d2=folder(SB.abs);B=d2&&versions(matches(SB,d2),SB)[0];
    if(!B||B.node.type==='d'){err('%DIFF-F-OPENIN, error opening '+fullSpec(SB)+' as input',FNF);return}
    if(B.node.prot){err('%DIFF-F-OPENIN, error opening '+dirName(SB.abs,SB.dev)+show(B)+' as input',PRV);return}
    Y=P.text(B.node);
  }
  var nA=t1?recSpec(Object.assign({},r.S,{ver:null})):dirName(r.S.abs,r.S.dev)+show(A),nB=t2?recSpec(Object.assign({},S2,{ver:null})):dirName(SB.abs,SB.dev)+show(B);
  var end=[!t1,!t2],turn=0;
  (function next(){
    if(end[0]&&end[1]){diffReport(X,Y,nA,nB);return}
    var k=end[0]?1:end[1]?0:turn++%2;
    P.ask('',function(l){if(l===P.INT)return;if(l===null)end[k]=true;else(k?Y:X).push(l);next()});
  })();
}
function diffReport(X,Y,nA,nB){
  var secs=diffSections(X,Y),L=[],recs=0;
  secs.forEach(function(d){ /* each side's records, and the record the files match again on after them; the records counted are the longer side's (VAX/VMS V4.6) */
    var sync=d.a1<X.length&&d.b1<Y.length?1:0;
    L.push('************','File '+nA);
    for(var i=d.a0;i<d.a1+sync;i++)L.push(String(i+1).padStart(5)+'   '+X[i]);
    L.push('******','File '+nB);
    for(var j=d.b0;j<d.b1+sync;j++)L.push(String(j+1).padStart(5)+'   '+Y[j]);
    recs+=Math.max(d.a1-d.a0,d.b1-d.b0);
  });
  if(secs.length)L.push('************','');
  stOk(secs.length?0x006C8013:0x006C8009,'lock'); /* DIFF's own success, differences or none (VAX/VMS V4.6) */
  L.push('Number of difference sections found: '+secs.length,'Number of difference records found: '+recs,'','DIFFERENCES /IGNORE=()/MERGED=1'+(OUTNAME?'/OUTPUT='+OUTNAME:'')+'-','    '+nA+'-','    '+nB);
  say(L);
}
/* PHONE: the Phone Utility takes the whole screen, as VAX/VMS V4.6's does (run under SIMH). The first line is its heading
   and the date, the second the command line, the switch-hook character (%) in column 1, the third the message line;
   below a line of 79 dashes each person in the call has a viewport: the name centred, the text, and a line of dashes
   under it; with more people than fit, the viewports share the 20 lines. A word that is not a command is a person to
   DIAL. OPERATOR is the only other person logged in, and does not answer: the call rings until a key is pressed, and
   that key then counts as typed. The messages on the message line are PHONE's own; DIRECTORY and HELP fill the screen
   below the dashes until a key is pressed. HELP is PHONE's own library, SYS$HELP:PHONEHELP.HLB */
var PHONEC=['answer','dial','directory','exit','facsimile','hangup','help','hold','mail','phone','reject','unhold'];
var PHTREE=null; /* PHONE's help library, SYS$HELP:PHONEHELP.HLB (help.js, phonehelp.js), loaded when PHONE starts */
verb('phone',2,function(a,q,raw){
  var hook='%',size=10,scroll=true;
  slashes(raw.replace(/"(?:[^"]|"")*"/g,function(x){return x.replace(/\//g,'\u0001')})).forEach(function(x){
    var k=x.split('=')[0].toLowerCase(),v=x.indexOf('=')>0?x.slice(x.indexOf('=')+1).replace(/\u0001/g,'/'):'';
    if(abbr(k,'switch_hook',2)&&v){v=v.replace(/^"(.*)"$/,'$1');if(v&&!/[a-z0-9]/i.test(v.charAt(0)))hook=v.charAt(0)}
    else if(abbr(k,'viewport_size',2)&&/^\d+$/.test(v))size=Math.max(3,Math.min(10,+v));
    else if(abbr(k,'noscroll',3))scroll=false;
  });
  var first=raw.trim().replace(/^\$\s*/,'').replace(/"(?:[^"]|"")*"|\/[^\s\/]*/g,function(x){return x.charAt(0)==='"'?x:' '}).trim().split(/\s+/).slice(1).join(' ');
  helpLib('PHONEHELP',['help.js','phonehelp.js'],function(t){PHTREE=t;phone(hook,size,scroll,first)});
},['scroll','switch_hook','viewport_size']);
function phone(hook,size,scroll,first){
  var me=up(P.st.user),node=nodeName(),meName=node+'::'+me;
  var NOPROC='No one with that name is available at this time.',NOTCONV='You are not conversing with anyone now.';
  P.program(function(S,done){
    var cmd='',msg='',over=null,ring=null,shut=false,vp=[{name:meName,text:[''],top:0}];
    function centre(t){return ' '.repeat(Math.max(0,Math.floor((79-t.length)/2)))+t}
    function dashes(){return '-'.repeat(79)}
    function draw(){
      var L=[];
      L.push(('                            VAX/VMS Phone Facility').padEnd(68)+absTime(now()).slice(0,11));
      L.push(hook+cmd);
      L.push(msg);
      L.push(dashes());
      if(over)L=L.concat(over);
      else{
        var each=Math.min(size,Math.floor(20/vp.length)); /* the viewports share the 20 lines below the dashes */
        vp.forEach(function(v){
          var n=Math.max(1,each-2),T=v.text.slice(-n);
          L.push(centre(v.name));
          if(!scroll)T=v.text.slice(Math.floor((v.text.length-1)/n)*n); /* /NOSCROLL: a full viewport starts again at its top */
          for(var i=0;i<n;i++)L.push(T[i]||'');
          L.push(dashes());
        });
      }
      while(L.length<24)L.push('');
      S.draw(L.slice(0,Math.max(24,S.rows)).map(function(l){return l.slice(0,80)}),1,Math.min(79,1+cmd.length));
    }
    function quit(){if(shut)return;shut=true;if(ring)S.cancel(ring.t);S.close();done()}
    function cancelCall(){if(!ring)return;S.cancel(ring.t);vp=vp.filter(function(v){return v!==ring.v});ring=null;msg=''}
    function who(w){ /* [node::]user: the node, and the user, in capitals */
      var m=up(w).replace(/^_/,'').match(/^(?:([A-Z0-9$_]+)::)?([A-Z0-9$_]+)$/);
      return m?{node:m[1]||node,user:m[2]}:null;
    }
    function ringing(v){return ('Ringing '+v.name+'...').padEnd(32)+'(Press any key to cancel call and continue.)'}
    function dial(w){
      var p=w&&who(w);
      if(!w){msg='You did not specify a person to call.  Try again.';return}
      if(!p)p={node:node,user:up(w)};
      if(p.node!==node){msg=P.profile.offline;return}
      if(p.user!=='OPERATOR'){msg=NOPROC;return} /* yourself too: PHONE finds no one else of that name to ring */
      cancelCall();
      var v={name:p.node+'::'+p.user,text:['']};vp.push(v);
      ring={v:v,t:S.every(10000,function(){msg=ringing(v);draw()})};
      msg=ringing(v);
    }
    function help(t){ /* what LBR gives for the request, from the line under the dashes; the last 20 lines of it when it is longer (V4.6) */
      var L=P.vmsHelp.text(PHTREE,up(t||'').trim(),0).map(function(l){return l.replace(/[^\t]*\t/g,function(x){return x.slice(0,-1)+' '.repeat(8-(x.length-1)%8)})});
      if(L[0]==='')L.shift();
      L.push(''); /* and the line the cursor waits on */
      over=L.slice(-20);msg='Press any key to cancel the help information and continue.';
    }
    function directory(w){
      var n=w?up(w).replace(/::?$/,''):node;
      if(n!==node){msg=P.profile.offline;return}
      over=['Process Name    User Name       Terminal        Phone Status','',
        'OPERATOR'.padEnd(16)+'OPERATOR'.padEnd(16)+'TXA0:'.padEnd(16)+'available',
        me.slice(0,15).padEnd(16)+me.slice(0,15).padEnd(16)+(tt()+':').padEnd(16)+'available','','2 persons listed.'];
      msg='Press any key to cancel the directory listing and continue.';
    }
    function run(line){
      msg='';
      line=line.trim();
      if(line.charAt(0)===hook)line=line.slice(1).trim();
      if(!line)return;
      var m=line.match(/^(\S+)\s*([\s\S]*)$/),w=m[1].toLowerCase(),rest=m[2].trim(),c=PHONEC.filter(function(x){return x.indexOf(w)===0});
      if(c.length>1&&c.indexOf(w)<0)c=[]; /* DI, H: no one command, so a name */
      switch(c[0]){
        case 'dial':case 'phone':dial(rest.split(/\s+/)[0]);break;
        case 'answer':msg='No one is calling you now.';break;
        case 'reject':msg='No one is calling you now.';if(/^ex/i.test(rest))quit();break;
        case 'directory':directory(rest.split(/\s+/)[0]);break;
        case 'exit':quit();break;
        case 'hangup':cancelCall();break;
        case 'hold':msg=NOTCONV;break;
        case 'unhold':msg='No one is on hold now.';break;
        case 'facsimile':msg=NOTCONV;break; /* no one to send it to */
        case 'help':help(rest);break;
        case 'mail':
          var mm=rest.match(/^(\S+)\s*(?:"((?:[^"]|"")*)"?)?\s*$/),p=mm&&who(mm[1]);
          if(!p||mm[2]===undefined){msg='Try again, using the following format:  MAIL addressee "message"';break}
          if(p.node!==node){msg=P.profile.offline;break}
          break; /* MAIL sends it, and says nothing on the message line */
        default:dial(m[1]); /* a word that is no command: the person to call */
      }
    }
    function feed(k){
      if(shut)return;
      if(over){over=null;msg='';draw();return} /* HELP and DIRECTORY stay up until a key is pressed */
      if(ring&&k!=='C-w'){cancelCall();draw()} /* any key cancels a call, and is then taken as typed */
      if(k==='C-c'||k==='C-y'||k==='C-z'){quit();return}
      if(k==='C-w'){draw();return}
      if(k==='C-u'){cmd='';draw();return}
      if(k==='C-l'){vp[0].text=[''];draw();return}
      if(k==='Backspace'){cmd=cmd.slice(0,-1);draw();return}
      if(k==='Enter'||k===hook&&cmd.trim()){var l=cmd;cmd='';run(l);if(!shut)draw();return}
      if(k===hook&&!cmd)return; /* the switch hook is always there, in column 1 */
      if(k.length===1&&cmd.length<78){cmd+=k;draw()}
    }
    draw();
    if(first)S.after(0,function(){run(first);if(!shut)draw()});
    return {feed:feed,draw:draw,resize:draw};
  },{fit:[80,24]});
}
function diffSections(X,Y){ /* the runs where the files differ, by their longest common run of records */
  var p=0,n=X.length,m=Y.length,i,j;
  while(p<n&&p<m&&X[p]===Y[p])p++; /* the records both begin and end with are the same in any case */
  while(n>p&&m>p&&X[n-1]===Y[m-1]){n--;m--}
  var w=m-p+1,big=(n-p+1)*w>4e6,T=big?null:new Uint32Array((n-p+1)*w);
  function t(i,j){return T[(i-p)*w+j-p]}
  if(!big)for(i=n-1;i>=p;i--)for(j=m-1;j>=p;j--)T[(i-p)*w+j-p]=X[i]===Y[j]?t(i+1,j+1)+1:Math.max(t(i+1,j),t(i,j+1));
  var out=[],cur=null;i=p;j=p;
  while(i<n||j<m){
    if(i<n&&j<m&&X[i]===Y[j]){if(cur){out.push(cur);cur=null}i++;j++;continue}
    if(!cur)cur={a0:i,a1:i,b0:j,b1:j};
    if(big){ /* too long to weigh every pairing: the nearest place, within a hundred records, where the two agree again */
      var a=0,b=0,d,hit=false;
      for(d=1;d<=200&&!hit;d++)for(a=Math.max(0,d-100);a<=Math.min(d,100);a++){b=d-a;if(i+a<n&&j+b<m&&X[i+a]===Y[j+b]){hit=true;break}}
      if(!hit){a=Math.min(100,n-i);b=Math.min(100,m-j)}
      i+=a;j+=b;cur.a1=i;cur.b1=j;continue;
    }
    if(j>=m||i<n&&t(i+1,j)>=t(i,j+1)){i++;cur.a1=i}else{j++;cur.b1=j}
  }
  if(cur)out.push(cur);
  return out;
}
/* symbols: NAME = expression and NAME := string define a local one, == and :== a global one; SHOW SYMBOL shows them.
   An expression here is integers, "strings" and symbols, with + - * / and parentheses */
var SYM={local:{},global:{}};
/* WHO: a process LOGINOUT let in on the console with no SYSUAF.DAT to check it against: the user name as typed and the
   process name _OPA0:, though its UIC and privileges are SYSTEM's (wreck.js); null for any other */
var WHO=null;
P.vmsWho=function(w){WHO=w};
P.vmsProcess=function(s){ /* what a process has of its own, to put aside while the visitor is at the other terminal (wreck.js), and to give back */
  if(!s)return {sym:SYM,lp:LNM.process,lj:LNM.job,dev:DEFDEV,pr:[P.profile.prompt,P.profile.rootPrompt],who:WHO,st:ST,of:OPENF};
  if(s.st)ST=s.st;
  OPENF=s.of||{};
  SYM=s.sym;LNM.process=s.lp;LNM.job=s.lj;DEFDEV=s.dev;WHO=s.who||null;PROMPT0=PROMPT0||[P.profile.prompt,P.profile.rootPrompt];P.profile.prompt=s.pr[0];P.profile.rootPrompt=s.pr[1];
};
P.vmsNewProcess=function(){procAbort();SYM={local:{},global:{}};TOPLOCAL=null;VERIFY=NOCTLY=false;promptBack();DEFDEV=rootish()?'SYS$SYSROOT:':'DUA0:';newProcess()}; /* a login with no LOGINOUT welcome: a fresh process all the same */
/* $STATUS and $SEVERITY: the condition value the last command left, and its low three bits; "" in a new process until a command
   has run (VAX/VMS V4.6: SHOW SYMBOL/GLOBAL/ALL lists $RESTART == "FALSE", $SEVERITY == "", $STATUS == ""). A command's value is
   its verb's success (okFor), or what its messages say it failed with (stFrom); SHOW SYMBOL, and a command CTRL/Y stops, leave it as
   it was, and neither can be assigned to (the assignment is done, and is a success). The values are VAX/VMS V4.6's, seen after
   each command with WRITE SYS$OUTPUT $STATUS (r7-vms/vax/f11a.txt, f11b.txt) and F$MESSAGE */
var ST={v:null,cur:null,msgs:null,lock:false}; /* v: $STATUS (null: ""); cur: the running command's success; msgs: its messages, or null to keep v; lock: cur, whatever is said */
function stStart(){if(ST.msgs&&ST.cur!==null&&!ST.susp)ST.v=stFrom(ST.msgs,ST.cur);ST.cur=0x30001;ST.msgs=[];ST.lock=false;ST.susp=SUSP} /* a command begins: the last one's value is $STATUS. Not one
  typed while a procedure CTRL/Y stopped waits, which leaves it the procedure's (VAX/VMS V4.6: WRITE, then EXIT, r7-vms/vax/f16b.txt) */
function stOk(v,mode){ST.cur=v;if(mode==='keep')ST.msgs=null;if(mode==='lock'&&ST.msgs){ST.msgs=[];ST.lock=true}} /* the command's success; keep: $STATUS stays as it was (SHOW SYMBOL); lock: v, the messages left out (SEARCH, MAIL) */
function stHex(v){return '%X'+hexN(v,8)}
function stSee(t){ /* a line typed: a message's first line (%FAC-S-IDENT,) or one after it (-FAC-S-IDENT,) */
  var m=ST.msgs&&!ST.lock&&/^([%-])([A-Z$]+)-([SIWEF])-([A-Z0-9$_]+),/.exec(String(t));
  if(m)ST.msgs.push({p:m[1]==='%',f:m[2],s:'WSEIF'.indexOf(m[3]),id:m[2]+'-'+m[4]});
}
P.setup(function(){ /* (the engine's own are in place by now) */
  if(P.typeLine.st)return;
  P.typeLine=(function(was){var f=function(t,cls,cb){stSee(t);if(msgFile(t)){if(cb)cb();return Promise.resolve()}if(OUTTO&&cls!=='err'&&typeof t!=='function'&&!/^[%-][A-Z$]+-[SIWEF]-[A-Z0-9$_]+,/.test(String(t))){OUTTO.push(String(t));if(cb)cb();return Promise.resolve()}return was.apply(this,arguments)};f.st=true;return f})(P.typeLine); /* /OUTPUT: into the file; a message still comes to the terminal */
  P.say=(function(was){return function(L){if(ST.msgs)[].concat(L).forEach(stSee);L=[].concat(L).filter(function(l){return !msgFile(P.lineOf(l)[0])});if(OUTTO){[].concat(L).forEach(function(l){OUTTO.push(P.lineOf(l)[0])});return Promise.resolve()}return was.apply(this,[L].concat([].slice.call(arguments,1)))}})(P.say);
});
/* the message numbers, as F$MESSAGE gives them on VAX/VMS V4.6 (severity 0): DCL's (the CLI facility, 3), the system's (0), RMS's (1);
   the shared messages a utility gives in its own facility's number, and those facilities' numbers. PURGE's are DELETE's, as
   its image is. A message's value is the number with its severity, and %X10000000 (STS$M_INHIB_MSG) when the utility has said it */
var CLI={UNDFIL:0x38188,IVSYMB:0x38080,CONFLICT:0x38258,USGOTO:0x38148,ONERR:0x380F8,PARMDEL:0x38110,STKOVF:0x38128,ONLEVL:0x38100,DEFOVF:0x38028,ABVERB:0x38008,ABKEYW:0x38010,DIRECT:0x38030,EXPSYN:0x38038,INSFPRM:0x38048,IVCHAR:0x38050,IVKEYW:0x38060,IVOPER:0x38068,IVVERB:0x38090,MAXPARM:0x38098,NOVALU:0x380D0,SYMDEL:0x38130,UNDSYM:0x38140,IVFNAM:0x381C0,NOTHEN:0x38210,IVQUAL:0x38240,ARGREQ:0x38268,IMGNAME:0x388A8,IMAGEFNF:0x388B0,STRTOOLNG:0x388F8,NOTDISCON:0x38928,NOQUAL:0x380C8,NOLBLS:0x381E0,INVRANGE:0x38228,IVATIME:0x38290,IVDTIME:0x38298,TKNOVF:0x382A0,ABFNAM:0x381B8,BUFOVF:0x38018},
  SS={DEVNOTMOUNT:0x78,ILLIOFUNC:0xF0,NOLOGNAM:0x1B8,QFNOTACT:0x3D0,EXDISKQUOTA:0x3E8,NONEXPR:0x8E8,NOSUCHDEV:0x908,UNREACHABLE:0x2090,NOSYSNAM:0x2810,NOPRIV:0x20,NOSUCHFILE:0x910,ACCVIO:0x8,BADPARAM:0x10,NOSUCHNODE:0x288,IVLOGNAM:0x150,IVDEVNAM:0x140},
  RMS={FLK:0x18288,EOF:0x18278,FAC:0x18510,CUR:0x184B0,RSZ:0x186A0,NEF:0x185E0,RAC:0x18640,DNR:0x18270,FNF:0x18290,PRV:0x18298,DEV:0x184C0,DIR:0x184C8,FNM:0x18528,IOP:0x18570,WLD:0x18740,MKD:0x1C030,DNF:0x1C048,SYS:0x1C108},
  SHR={DEVMOUNT:0x68,NOPRIV:0x20,VOLINV:0x250,NOSUCHDEV:0x908,OPENIN:0x1098,OPENOUT:0x10A0,READERR:0x10B0,NOTCOPIED:0x11B8,NOTCMPLT:0x11C0,FILNOTDEL:0x11F0,FILNOTPUR:0x1230,DELVER:0x1208,SEARCHFAIL:0x1238,DIRNOTCRE:0x12C0},
  FAC={ANALYZE:0xB1,DUMP:0xCD,COPY:0x67,DIFF:0x6C,DIRECT:0x79,APPEND:0x71,INIT:0x75,HELP:0x76,SET:0x77,SHOW:0x78,EDT:0x85,RENAME:0x90,CREATE:0x91,DELETE:0x93,PURGE:0x93,TYPE:0x95,PRINT:0xBF,SEARCH:0xD7},
  /* as seen after the command: DIRECTORY's NOFILES is RMS's FNF as a warning; SHOW DEVICES says NOSUCHDEV itself */
  STV={'PRINT-CREJOB':0x10BF800C,'DIRECT-NOFILES':0x10018290,'SHOW-NOTRAN':0x10788019,'SET-PRONOTCHG':0x10778062,'RENAME-NOTRENAMED':0x1090800A,'SYSTEM-NOSUCHDEV':0x10000908},
  STSEC={'DIRECT-OPENIN':1,'DCL-OPENIN':1,'DCL-ACTIMAGE':1}; /* the value is the message after it: RMS's, or the CLI's (DIRECTORY [NOSUCH]: %X1001C04A, RUN NOSUCH: %X100388B2) */
function stFrom(M,ok){ /* the first message the command gave: its value (COPY's OPENOUT, not the NOTCOPIED after it) */
  var i=0;while(i<M.length&&!M[i].p)i++;
  if(i>=M.length)return ok;
  var m=M[i],sec=M[i+1]&&!M[i+1].p?M[i+1]:null,id=m.id.replace(/^[A-Z$]+-/,''),k=m.f+'-'+id;
  if(STV[k]!==undefined)return STV[k];
  if(STSEC[k]){if(!sec)return ok;var sid=sec.id.replace(/^[A-Z$]+-/,''),b=sec.f==='RMS'?RMS[sid]:sec.f==='CLI'?CLI[sid]:undefined;return b===undefined?ok:(0x10000000|b|sec.s)>>>0}
  if(m.f==='DCL'||m.f==='CLI')return m.s===3?0x30001:CLI[id]===undefined?ok:CLI[id]|m.s; /* DCL's own information (SUPERSEDE, INVDEF): CLI$_NORMAL (DEFINE's success is SS$_NORMAL without it) */
  if(m.f==='SYSTEM')return SS[id]===undefined?ok:SS[id]|m.s;
  if(m.f==='RMS')return RMS[id]===undefined?ok:RMS[id]|m.s;
  if(FAC[m.f]!==undefined&&SHR[id]!==undefined)return (0x10000000|FAC[m.f]<<16|SHR[id]|m.s)>>>0; /* a shared message (OPENIN, SEARCHFAIL ...) in the facility's number */
  return ok; /* a message not seen on the real system: the command's success */
}
function symErr(name){err('%DCL-W-UNDSYM, undefined symbol - check validity and spelling',' \\'+up(name)+'\\')}
function lookupSym(name,which){
  var n=up(name);
  if((n==='$STATUS'||n==='$SEVERITY')&&!(which!=='global'&&P.has(SYM.local,n)))return which==='local'?null:{v:ST.v===null?'':n==='$STATUS'?stHex(ST.v):String(ST.v&7),g:true};
  if(which!=='global'&&P.has(SYM.local,n))return {v:SYM.local[n],g:false};
  if(!which&&FR.length){ /* in a procedure, the local symbols of the levels outside it are seen too (VAX/VMS V4.6, r7-vms/vax/f16a.txt) */
    for(var i=FR.length-2;i>=-1;i--){var T=i<0?TOPLOCAL:FR[i].local;if(T&&T!==SYM.local&&P.has(T,n))return {v:T[n],g:false}}
  }
  if(which!=='local'&&P.has(SYM.global,n))return {v:SYM.global[n],g:true};
  return null;
}
function num(v){ /* a string where a number is wanted: its digits, or true (T or Y) or false */
  if(typeof v==='number')return v;
  var t=v.trim();
  if(/^%X[0-9A-F]+$/i.test(t))return parseInt(t.slice(2),16)|0; /* "%X00030001", as $STATUS holds it: WRITE SYS$OUTPUT $STATUS + 1 is 196610 (VAX/VMS V4.6) */
  return /^[-+]?\d+$/.test(t)?parseInt(t,10)|0:/^[TY]/i.test(t)?1:0;
}
/* an expression, as IF, WRITE and = take it: integers (%X hex too), "strings", symbols and lexical functions (F$LENGTH("A")); the
   operators, the tightest first: unary + and -; * and /; + and -; the comparisons, of integers (.EQ. .NE. .LT. .LE. .GT. .GE.) and of
   strings (.EQS. .NES. .LTS. .LES. .GTS. .GES., an integer as its digits), each 1 or 0; .NOT.; .AND.; .OR., which work on each bit.
   A string where an integer is wanted is its number, or 1 if it begins with T or Y, else 0; a value is true when its low bit is set.
   IF's expression ends at the word THEN after an operand (VAX/VMS V4.6, r7-vms/vax/f12a.txt) */
var CMPOP=/^\.(EQ|NE|LT|LE|GT|GE)S?\.$/;
function evaluate(src,ifs){ /* the value, or undefined after saying why; ifs: IF's, {v, rest: what follows THEN} */
  var T=[],i=0,m,re=/\s*(?:(\d+)|%X([0-9A-F]+)|"((?:[^"]|"")*)"|([A-Za-z_$][\w$]*)|(\.[A-Za-z]+\.)|([-+*\/(),])|''([A-Za-z_$][\w$]*)')/iy,stop=null,rest='';
  src=src.replace(/^([^"!]*(?:"[^"]*"[^"!]*)*)!.*$/,'$1'); /* a comment, outside quotes */
  function bad(t){if(t)err('%DCL-W-EXPSYN, invalid expression syntax - check operators and operands',' \\'+t+'\\');else err('%DCL-W-EXPSYN, invalid expression syntax - check operators and operands');return undefined}
  function noThen(){err('%DCL-W-NOTHEN, IF or ON statement syntax error - check placement of THEN keyword');return undefined}
  while(!/^\s*$/.test(src.slice(i))){
    re.lastIndex=i;m=re.exec(src);
    if(m&&m[1]!==undefined&&/^[A-Za-z_$]/.test(src.charAt(re.lastIndex))){err('%DCL-W-IVCHAR, invalid numeric value - check for invalid digits',' \\'+up(m[1]+src.slice(re.lastIndex).match(/^[\w$]*/)[0])+'\\');return undefined} /* IF 1THEN (VAX/VMS V4.6) */
    if(!m)return ifs&&/^\s*"/.test(src.slice(i))?noThen():bad(); /* IF "ABC THEN ...: a string to the end, no THEN */
    var x=m[0].trim(),op=m[5]&&up(m[5]),last=T[T.length-1];
    if(m[4]&&up(m[4])==='THEN'&&last&&(last.op===undefined||last.op===')')){stop=x;rest=src.slice(re.lastIndex);break} /* elsewhere too the expression ends there: IF 1 THEN WRITE SYS$OUTPUT "C" THEN writes C (VAX/VMS V4.6) */
    if(op&&!CMPOP.test(op)&&!/^\.(NOT|AND|OR)\.$/.test(op)){err('%DCL-W-IVOPER, unrecognized operator in expression - check spelling and syntax',' \\'+op+'\\');return undefined}
    if(m[7]!==undefined){var y7=lookupSym(m[7]);T.push({s:y7?String(y7.v):'',x:x});i=re.lastIndex;continue} /* ''NAME' outside quotes: its value, a string (VAX/VMS V4.6: Y = "SUBST", X = ''Y' gives X = "SUBST"; WRITE SYS$OUTPUT ''Y' SUBST, r7-vms/vax/f17c.txt) */
    T.push(m[1]!==undefined?{n:parseInt(m[1],10)|0}:m[2]!==undefined?{n:parseInt(m[2],16)|0}:m[3]!==undefined?{s:m[3].replace(/""/g,'"'),lit:true}:m[4]!==undefined?{id:m[4]}:{op:op||m[6]});
    T[T.length-1].x=x;
    i=re.lastIndex;
  }
  var k=0,fail=false; /* true, {at: the token it failed at}, or 'said' */
  function fits(v){if(!bufOver(v))return v;if(!fail)err(BUFOVF);fail='said';return 0} /* (DCL's command buffer, CMDMAX) */
  function primary(){
    var t=T[k++];
    if(!t){fail=fail||true;return 0}
    if(t.n!==undefined)return t.n;
    if(t.s!==undefined)return t.lit?t.s:fits(t.s); /* a "string" is in the line already: not counted again (VAX/VMS V4.6: X=F$LENGTH("<180 A>")+ - ... over five
      lines, 896 characters with five strings of 180 and 110, is 830; bs2f-vi, r7-vms/vax/bvi2.txt) */
    if(t.id!==undefined){
      if(/^F\$/i.test(t.id)&&T[k]&&T[k].op==='(')return fits(lexical(t.id));
      var y=lookupSym(t.id);if(!y){if(!fail)symErr(t.id);fail='said';return 0}return fits(y.v);
    }
    if(t.op==='('){var v=or();if(!T[k]||T[k++].op!==')')fail=fail||true;return v}
    if(t.op==='-')return -num(primary())|0;
    if(t.op==='+')return num(primary());
    fail=fail||{at:t.x};return 0;
  }
  function lexical(name){ /* F$NAME(arguments): k is at the ( */
    var f=lexFind(up(name).slice(2)),a=[];k++;
    if(f==='ambiguous'){if(!fail)err('%DCL-W-ABFNAM, ambiguous lexical function name - supply more characters',' \\'+up(name)+'(\\');fail='said';return 0} /* VAX/VMS V4.6: F$E(, r7-vms/vax/f15c.txt */
    if(!f){if(!fail)err('%DCL-W-IVFNAM, invalid lexical function name - check validity and spelling',' \\'+up(name)+'(\\');fail='said';return 0}
    function delim(){ /* not the , or ) wanted: the end of what came before it is named (F$LENGTH(1,2): \1\; F$TIME(1): \(\), or ( at the end of the line */
      err('%DCL-W-SYMDEL, invalid symbol or value delimiter - check command syntax',' \\'+(T[k]?T[k-1].x.slice(-1):'(')+'\\');fail='said';return 0}
    if(T[k]&&T[k].op===')')k++;
    else for(;;){
      if(a.length===f.max)return delim();
      a.push(T[k]&&(T[k].op===','||T[k].op===')')?undefined:f.sym&&T[k]&&T[k].id!==undefined?T[k++].id:f.sym==='only'?{value:or()}:or()); /* F$TYPE(X): the symbol's name (F$PID's must be one); F$CVTIME(,"ABSOLUTE"): one left out */
      if(fail)return 0;
      if(T[k]&&T[k].op===','&&a.length<f.max){k++;continue}
      if(T[k]&&T[k].op===')'){k++;break}
      return delim();
    }
    if(a.length<f.min||a.slice(0,f.min).indexOf(undefined)>=0){err('%DCL-W-ARGREQ, missing argument - supply all required arguments',' \\'+T[k-2].x.slice(-1)+'\\');fail='said';return 0} /* the last before the ): F$LENGTH(): \(\, F$EXTRACT(1,2): \2\ */
    var r=f.run(a);
    if(r===undefined){fail='said';return 0}
    return r;
  }
  function product(){
    var v=primary();
    while(T[k]&&(T[k].op==='*'||T[k].op==='/')){
      var op=T[k++].op,w=num(primary());v=num(v);
      v=op==='*'?Math.imul(v,w):w===0?(v<0?-2147483648:2147483647):(v/w)|0; /* by zero: no message, the largest integer of
        the dividend's sign (WRITE SYS$OUTPUT 1/0 gives 2147483647, -1/0 -2147483648: comp.os.vms, "Symbol Substitution Mystery", 2008) */
    }
    return v;
  }
  function sum(){
    var v=product();
    while(T[k]&&(T[k].op==='+'||T[k].op==='-')){
      var op=T[k++].op,w=product();
      if(typeof v==='string'&&typeof w==='string')v=op==='+'?fits(v+w):v.replace(w,'');
      else v=op==='+'?(num(v)+num(w))|0:(num(v)-num(w))|0;
    }
    return v;
  }
  function compare(){
    var v=sum();
    while(T[k]&&CMPOP.test(T[k].op||'')){
      var op=T[k++].op,w=sum(),s=op.length===5,a=s?String(v):num(v),b=s?String(w):num(w),r=op.slice(1,3);
      v=(r==='EQ'?a===b:r==='NE'?a!==b:r==='LT'?a<b:r==='LE'?a<=b:r==='GT'?a>b:a>=b)?1:0;
    }
    return v;
  }
  function not(){if(T[k]&&T[k].op==='.NOT.'){k++;return ~num(not())}return compare()}
  function and(){var v=not();while(T[k]&&T[k].op==='.AND.'){k++;v=num(v)&num(not())}return v}
  function or(){var v=and();while(T[k]&&T[k].op==='.OR.'){k++;v=num(v)|num(and())}return v}
  if(!T.length)return ifs?bad():'';
  var v=or();
  if(fail==='said')return undefined;
  if(fail&&fail.at)return bad(ifs&&fail.at);
  if(fail||k<T.length){
    if(!fail&&T[k].id!==undefined&&!lookupSym(T[k].id)){symErr(T[k].id);return undefined} /* IF 1 WRITE ...: \WRITE\; WRITE SYS$OUTPUT 1 NOSUCH: \NOSUCH\ */
    return bad(ifs&&stop);
  }
  if(ifs)return stop===null?noThen():{v:v,rest:rest};
  return v;
}
/* the lexical functions: min and max arguments, and run(arguments), the value or undefined after saying why; sym: the
   argument is a symbol's name. Their values as VAX/VMS V4.6 gives them (r7-vms/vax/f12a.txt) */
function lexFind(n){ /* a lexical function by its name, cut short (F$LEN) or run on (F$SEARCH_FILE) as V4.6 takes it (r7-vms/vax/f15b.txt) */
  if(P.has(LEX,n))return LEX[n];
  var L=Object.keys(LEX).filter(function(k){return k.indexOf(n)===0||n.indexOf(k)===0});
  return n&&L.length===1?LEX[L[0]]:L.length>1?'ambiguous':null; /* F$E: ABFNAM */
}
function keyErr(w){if(w)err('%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+w+'\\');else err('%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling')} /* "": the message alone (VAX/VMS V4.6) */
var LEX={
  TIME:{min:0,max:0,run:function(){return absTime(now())}},
  LENGTH:{min:1,max:1,run:function(a){return String(a[0]).length}},
  EXTRACT:{min:3,max:3,run:function(a){var s=num(a[0]),l=num(a[1]);return s<0||l<0?'':String(a[2]).substr(s,l)}},
  LOCATE:{min:2,max:2,run:function(a){var t=String(a[1]),j=t.indexOf(String(a[0]));return j<0?t.length:j}},
  ELEMENT:{min:3,max:3,run:function(a){var d=String(a[1]);if(d.length!==1){err('%DCL-E-STRTOOLNG, string argument is too long - shorten',' \\'+d+'\\');return undefined}var L=String(a[2]).split(d),n=num(a[0]);return n>=0&&n<L.length?L[n]:d}}, /* past the last: the delimiter */
  INTEGER:{min:1,max:1,run:function(a){return num(a[0])}},
  STRING:{min:1,max:1,run:function(a){return String(a[0])}},
  EDIT:{min:2,max:2,run:function(a){
    var s=String(a[0]),K=String(a[1]).split(',');
    for(var j=0;j<K.length;j++){
      var w=up(K[j].trim());
      if(!/^(COLLAPSE|COMPRESS|LOWERCASE|TRIM|UNCOMMENT|UPCASE)$/.test(w)){keyErr(w);return undefined}
      s=w==='COLLAPSE'?s.replace(/[ \t]/g,''):w==='COMPRESS'?s.replace(/[ \t]+/g,' '):w==='LOWERCASE'?s.toLowerCase():w==='TRIM'?s.replace(/^[ \t]+|[ \t]+$/g,''):w==='UPCASE'?s.toUpperCase():s.replace(/!.*$/,'');
    }
    return s;
  }},
  MODE:{min:0,max:0,run:function(){return 'INTERACTIVE'}},
  DIRECTORY:{min:0,max:0,run:function(){return dirName(P.st.cwd,DEFDEV).replace(/^[^\[<]*/,'')}}, /* [GUEST] */
  MESSAGE:{min:1,max:1,run:function(a){return message(num(a[0]))}},
  USER:{min:0,max:0,run:function(){return '['+up(P.st.user)+']'}}, /* the UIC */
  PROCESS:{min:0,max:0,run:function(){return WHO?WHO.proc:up(P.st.user).slice(0,15)}},
  TRNLNM:{min:1,max:6,run:trnlnm},
  LOGICAL:{min:1,max:1,run:function(a){var t=lnm(String(a[0]));return t===null?'':t}},
  TYPE:{min:1,max:1,sym:true,run:function(a){var y=lookupSym(a[0]);return !y?'':typeof y.v==='number'?'INTEGER':'STRING'}},
  VERIFY:{min:0,max:2,run:function(a){var was=VERIFY?1:0;if(a.length&&a[0]!==undefined&&a[0]!=='')VERIFY=!!(num(a[0])&1);return was}} /* the old setting; F$VERIFY(0) turns it off as the line it is in is read, before it is shown (VAX/VMS V4.6) */
};
/* F$GETSYI, F$GETJPI, F$ENVIRONMENT, F$GETDVI and F$FILE_ATTRIBUTES: every keyword VAX/VMS V4.6 takes (any other is IVKEYW,
   as a keyword cut short is), with the values it gives as GUEST under SIMH (r7-vms/vax/f15a.txt, f15b.txt), and this
   system's own where it has them: its node and version (as its banner says, V4.6), memory, processes, devices, files and
   logins. In a table a value of digits alone, with no leading zero, is an integer; any other is a string */
function lexTab(s){var T={};s.split('|').forEach(function(x){var i=x.indexOf('='),v=x.slice(i+1);T[x.slice(0,i)]=/^-?(0|[1-9]\d*)$/.test(v)?+v:v});return T}
function lexFail(v){if(ST.msgs&&!ST.lock){ST.msgs=[];ST.cur=v}} /* a lexical function's failure is DCL's to say: its value, not a utility's (NOSUCHDEV %X00000908, r7-vms/vax/f15b.txt) */
function lexKey(T,w,f){if(P.has(T,w)||f&&P.has(f,w))return true;keyErr(w);return false}
/* F$TRNLNM(name[,table[,index[,mode[,case[,item]]]]]): the name looked up in the tables the table name stands for (by
   default LNM$DCL_LOGICAL: LNM$FILE_DEV, the process, job, group and system tables), the name as it is in capitals unless
   CASE_SENSITIVE, with no colon taken off; the equivalence at index (0 to 127), or the item asked for; "" for a name not
   there. With EXECUTIVE (or KERNEL) mode only executive-mode names count, and LNM$DCL_LOGICAL, a supervisor-mode name, is not
   seen at all. As VAX/VMS V4.6 gives them (r7-vms/vax/f18b.txt); unverified (source, the V4 DCL Dictionary): a table named
   outright with EXECUTIVE mode, the attributes of TT, SYS$COMMAND, SYS$ERROR, SYS$LOGIN_DEVICE, SYS$SCRATCH, SYS$COMMON
   and SYS$SPECIFIC, the access mode of the directories' own names, the attributes of an index past the last */
var LNMDIR={ /* the two directories: name -> its equivalences, or null for a table; [exec] the executive-mode ones that differ */
  p:function(){return {'LNM$GROUP':[GRPTAB],'LNM$JOB':[JOBTAB],'LNM$PROCESS':['LNM$PROCESS_TABLE'],'LNM$PROCESS_DIRECTORY':null,'LNM$PROCESS_TABLE':null}},
  s:function(){var D={'LNM$DCL_LOGICAL':['LNM$FILE_DEV'],'LNM$DIRECTORIES':['LNM$PROCESS_DIRECTORY','LNM$SYSTEM_DIRECTORY'],
    'LNM$FILE_DEV':['LNM$PROCESS','LNM$JOB','LNM$GROUP','LNM$SYSTEM'],'LNM$PERMANENT_MAILBOX':['LNM$SYSTEM'],'LNM$SYSTEM':['LNM$SYSTEM_TABLE'],
    'LNM$SYSTEM_DIRECTORY':null,'LNM$SYSTEM_TABLE':null,'LNM$TEMPORARY_MAILBOX':['LNM$JOB'],'LOG$GROUP':['LNM$GROUP'],'LOG$PROCESS':['LNM$PROCESS','LNM$JOB'],
    'LOG$SYSTEM':['LNM$SYSTEM'],'TRNLOG$_GROUP_SYSTEM':['LOG$GROUP','LOG$SYSTEM'],'TRNLOG$_PROCESS_GROUP':['LOG$PROCESS','LOG$GROUP'],
    'TRNLOG$_PROCESS_GROUP_SYSTEM':['LOG$PROCESS','LOG$GROUP','LOG$SYSTEM'],'TRNLOG$_PROCESS_SYSTEM':['LOG$PROCESS','LOG$SYSTEM']};
    ['LNM$GROUP_000001','LNM$GROUP_000010',GRPTAB,JOBTAB,'LNM$JOB_8053F450','LNM$JOB_805440B0','LNM$JOB_8054AB20','LNM$JOB_8055B670'].forEach(function(t){D[t]=null}); /* the other jobs' and groups' tables */
    return D},
  exec:{'LNM$FILE_DEV':['LNM$SYSTEM'],'LNM$DCL_LOGICAL':undefined}
};
function lnmTables(name,exec,depth){ /* a table name -> the tables it stands for: 'process' ... or a directory's name */
  var P_=LNMDIR.p(),S_=LNMDIR.s();
  for(var t in TABNAME)if(TABNAME[t]===name)return [t];
  if(name==='LNM$PROCESS_DIRECTORY'||name==='LNM$SYSTEM_DIRECTORY')return [name];
  if(P.has(P_,name)&&P_[name]===null||P.has(S_,name)&&S_[name]===null)return []; /* another job's table: nothing of this process's in it */
  var to=exec&&P.has(LNMDIR.exec,name)?LNMDIR.exec[name]:P.has(P_,name)?P_[name]:P.has(S_,name)?S_[name]:undefined;
  if(!to||(depth|0)>9)return [];
  return to.reduce(function(L,x){return L.concat(lnmTables(x,exec,(depth|0)+1))},[]);
}
function lnmAttr(t,n){ /* {vals, mode, conc, term, conf} of a name in table t */
  var x=lnmX(t)[n],v=lnmVal(t,n);
  if(x&&x.v===LNM[t][n])return Object.assign({},x,{vals:[v].concat(x.vals.slice(1))});
  var a={vals:[v],mode:'SUPERVISOR',conc:false,term:false};
  if(t==='process'&&n==='SYS$OUTPUT')a={vals:[v],mode:'SUPERVISOR',conc:true,term:true,conf:true,exec:true,ppf:true}; /* and an executive-mode one */
  else if(t==='process'&&/^SYS\$(INPUT|COMMAND|ERROR)$/.test(n))a={vals:[v],mode:'EXECUTIVE',conc:true,term:true,ppf:true}; /* ppf: a process-permanent file's, whose equivalence has the file's four bytes in front, which LENGTH counts and VALUE does not show (SYS$OUTPUT: 10) */
  else if(t==='process'&&/^(SYS\$DISK|TT)$/.test(n)||t==='job'&&/^SYS\$(LOGIN|LOGIN_DEVICE|SCRATCH)$/.test(n))a.mode='EXECUTIVE';
  else if(t==='system'&&P.has(sysLogicals(),n)){a.mode='EXECUTIVE';a.conc=a.term=/^SYS\$(SYSROOT|COMMON|SPECIFIC)$/.test(n)}
  return a;
}
function trnlnm(a){
  var name=a[0],tab=a[1]===undefined?'LNM$DCL_LOGICAL':a[1],idx=a[2]===undefined?0:num(a[2]),mode='USER',cs=false,item='VALUE';
  if(a[3]!==undefined){mode=up(String(a[3]));if(!lexKey({USER:1,SUPERVISOR:1,EXECUTIVE:1,KERNEL:1},mode))return undefined}
  if(a[4]!==undefined){var c=up(String(a[4]));if(!lexKey({CASE_BLIND:1,CASE_SENSITIVE:1},c))return undefined;cs=c==='CASE_SENSITIVE'}
  if(a[5]!==undefined){item=up(String(a[5]));if(!lexKey({VALUE:1,ACCESS_MODE:1,CONCEALED:1,CONFINE:1,CRELOG:1,LENGTH:1,MAX_INDEX:1,NO_ALIAS:1,TABLE:1,TABLE_NAME:1,TERMINAL:1},item))return undefined}
  if(typeof name==='number'||typeof tab==='number')return ''; /* not a string: no such name (F$TRNLNM(1), F$TRNLNM("X",1)) */
  if(name===''||tab===''){err('%SYSTEM-F-IVLOGNAM, invalid logical name');return undefined}
  if(idx>127){err('%SYSTEM-F-BADPARAM, bad parameter value');return undefined}
  if(idx<0)idx=0;
  var exec=mode==='EXECUTIVE'||mode==='KERNEL',n=cs?name:up(name),hit=null;
  if(mode!=='KERNEL')lnmTables(up(tab),exec).some(function(t){
    if(t==='LNM$PROCESS_DIRECTORY'||t==='LNM$SYSTEM_DIRECTORY'){
      var D=t==='LNM$PROCESS_DIRECTORY'?LNMDIR.p():LNMDIR.s();
      if(!P.has(D,n))return false;
      var to=exec&&P.has(LNMDIR.exec,n)?LNMDIR.exec[n]:D[n];
      if(to===undefined)return false;
      hit={t:t,a:{vals:to||[''],mode:/^LNM\$(DCL_LOGICAL|FILE_DEV)$/.test(n)&&!exec?'SUPERVISOR':to?'EXECUTIVE':'KERNEL',conc:false,term:false,table:!to}};return true;
    }
    if(!P.has(LNM[t],n))return false;
    var A=lnmAttr(t,n);
    if(mode!=='USER'&&A.mode==='USER'){var u=lnmX(t)[n].under;if(!u)return false;A=u.vals?Object.assign({},u):{vals:[u.v],mode:'SUPERVISOR',conc:false,term:false}} /* the name of an inner mode under a user-mode one */
    if(exec&&A.mode!=='EXECUTIVE'&&!A.exec)return false;
    if(exec&&A.exec)A=Object.assign({},A,{mode:'EXECUTIVE',conf:false});
    hit={t:TABNAME[t],a:A};return true;
  });
  if(!hit)return '';
  var A=hit.a,v=A.vals[idx];
  switch(item){
    case 'VALUE':return v===undefined?'':v;
    case 'LENGTH':return v===undefined?0:v.length+(A.ppf?4:0);
    case 'MAX_INDEX':return A.vals.length-1;
    case 'ACCESS_MODE':return A.mode;
    case 'TABLE_NAME':return hit.t;
    case 'CONCEALED':return A.conc?'TRUE':'FALSE';
    case 'TERMINAL':return A.term?'TRUE':'FALSE';
    case 'CONFINE':return A.conf?'TRUE':'FALSE';
    case 'TABLE':return A.table?'TRUE':'FALSE';
    default:return 'FALSE'; /* CRELOG, NO_ALIAS */
  }
}
var SYI=lexTab('ARCHFLAG=0|CHARACTER_EMULATED=FALSE|CPU=1|DECIMAL_EMULATED=FALSE|D_FLOAT_EMULATED=FALSE|F_FLOAT_EMULATED=FALSE|G_FLOAT_EMULATED=FALSE|'+
  'PAGEFILE_FREE=136096|PAGEFILE_PAGE=136096|SID=20448466|SWAPFILE_FREE=34368|SWAPFILE_PAGE=36000|CLUSTER_FSYSID=000000000000|CLUSTER_FTIME=17-NOV-1858 00:00:00.00|'+
  'CLUSTER_MEMBER=FALSE|CLUSTER_NODES=0|CLUSTER_QUORUM=0|CLUSTER_VOTES=0|NODE_AREA=0|NODE_CSID=00000000|NODE_HWTYPE=V780|NODE_HWVERS=000000000C12010C013804D2|'+
  'NODE_NUMBER=0|NODE_QUORUM=0|NODE_SWINCARN=0091C584D3AC8960|NODE_SWTYPE=VMS |NODE_SWVERS= KG |NODE_SYSTEMID=000000000000|NODE_VOTES=0|SCS_EXISTS=TRUE|XCPU=0|XSID=0|'+
  'BOOTTIME=|NODENAME=|VERSION= KG     '); /* the page and swap files as SHOW MEMORY has them; the boot, as the console logged it. VERSION and NODE_SWVERS: the system image's build ident, as V4.6 from the VAXVMS046A kit gives them (r7-vms/vax/f15a.txt) */
/* SYSGEN's parameters, by name, as its SHOW/ALL and SHOW/SPECIAL list them (r7-vms/vax/f15b.txt) */
var SYSGEN=lexTab('PFCDEFAULT=64|KFILSTCNT=16|GBLSECTIONS=180|GBLPAGES=6800|GBLPAGFIL=1024|MAXPROCESSCNT=120|PROCSECTCNT=32|MINWSCNT=20|PAGFILCNT=2|SWPFILCNT=2|SYSMWCNT=878|INTSTKPAGES=2|BALSETCNT=94|IRPCOUNT=822|IRPCOUNTV=3288|WSMAX=32800|NPAGEDYN=352256|NPAGEVIR=1057280|PAGEDYN=414720|VIRTUALPAGECNT=136072|SPTREQ=2100|LRPCOUNT=6|LRPCOUNTV=60|LRPSIZE=576|SRPCOUNT=1180|SRPCOUNTV=4720|QUANTUM=20|MPW_WRTCLUSTER=96|MPW_HILIMIT=2621|MPW_LOLIMIT=120|MPW_THRESH=200|MPW_WAITLIMIT=2621|PFRATL=0|PFRATH=120|WSINC=150|WSDEC=35|AWSMIN=50|AWSTIME=20|SWPOUTPGCNT=60|LONGWAIT=30|DORMANTWAIT=10|USERD1=0|USERD2=0|USER3=0|USER4=0|EXTRACPU=1000|MAXSYSGROUP=8|MVTIMEOUT=600|MAXBUF=1584|DEFMBXBUFQUO=1056|DEFMBXMXMSG=256|DEFMBXNUMMSG=16|FREELIM=114|FREEGOAL=1310|GROWLIM=1309|BORROWLIM=1637|XFMAXRATE=236|LAMAPREGS=0|REALTIME_SPTS=0|CLISYMTBL=250|LOCKIDTBL=600|LOCKIDTBL_MAX=65535|RESHASHTBL=512|DEADLOCK_WAIT=10|SCSBUFFCNT=50|SCSCONNCNT=4|SCSRESPCNT=100|SCSMAXDG=576|SCSMAXMSG=112|SCSFLOWCUSH=1|SCSSYSTEMID=0|SCSSYSTEMIDH=0|SCSNODE=        |PRCPOLINTERVAL=15|PASTIMOUT=5|PASTDGBUF=4|PANUMPOLL=16|PAMAXPORT=15|PAPOLLINTERVAL=5|PAPOOLINTERVAL=15|PASANITY=1|PANOPOLL=0|TIMEPROMPTWAIT=65535|UDABURSTRATE=0|LNMSHASHTBL=128|LNMPHASHTBL=128|BUGREBOOT=TRUE|CRDENABLE=TRUE|DUMPBUG=TRUE|BUGCHECKFATAL=FALSE|ACP_MULTIPLE=FALSE|SETTIME=FALSE|ACP_SHARE=TRUE|UAFALTERNATE=FALSE|SAVEDUMP=FALSE|CLASS_PROT=FALSE|LGI_BRK_TERM=TRUE|LGI_BRK_DISUSER=FALSE|MOUNTMSG=FALSE|DISMOUMSG=FALSE|TTY_SCANDELTA=10000000|TTY_DIALTYPE=0|TTY_SPEED=15|TTY_RSPEED=0|TTY_PARITY=24|TTY_BUF=80|TTY_DEFCHAR=402657952|TTY_DEFCHAR2=4098|TTY_TYPAHDSZ=78|TTY_ALTYPAHD=200|TTY_ALTALARM=64|TTY_DMASIZE=64|TTY_PROT=65520|TTY_OWNER=65540|TTY_CLASSNAME=TT|TTY_SILOTIME=8|TTY_TIMEOUT=900|TTY_AUTOCHAR=7|RMS_DFMBC=16|RMS_DFMBFSDK=0|RMS_DFMBFSMT=0|RMS_DFMBFSUR=0|RMS_DFMBFREL=0|RMS_DFMBFIDX=0|RMS_DFMBFHSH=0|RMS_PROLOGUE=0|RMS_EXTEND_SIZE=0|RMS_FILEPROT=64000|RMS_GBLBUFQUO=1024|RMS_DFNBC=8|PQL_DASTLM=24|PQL_MASTLM=4|PQL_DBIOLM=18|PQL_MBIOLM=4|PQL_DBYTLM=8192|PQL_MBYTLM=1024|PQL_DCPULM=0|PQL_MCPULM=0|PQL_DDIOLM=18|PQL_MDIOLM=4|PQL_DFILLM=16|PQL_MFILLM=2|PQL_DPGFLQUOTA=2048|PQL_MPGFLQUOTA=512|PQL_DPRCLM=8|PQL_MPRCLM=0|PQL_DTQELM=8|PQL_MTQELM=0|PQL_DWSDEFAULT=376|PQL_MWSDEFAULT=376|PQL_DWSQUOTA=752|PQL_MWSQUOTA=752|PQL_DWSEXTENT=752|PQL_MWSEXTENT=752|PQL_DENQLM=30|PQL_MENQLM=4|PQL_DJTQUOTA=1024|PQL_MJTQUOTA=0|ACP_MAPCACHE=24|ACP_HDRCACHE=188|ACP_DIRCACHE=188|ACP_DINDXCACHE=47|ACP_WORKSET=0|ACP_FIDCACHE=64|ACP_EXTCACHE=64|ACP_EXTLIMIT=100|ACP_QUOCACHE=120|ACP_SYSACC=7|ACP_MAXREAD=32|ACP_WINDOW=7|ACP_WRITEBACK=1|ACP_DATACHECK=2|ACP_BASEPRIO=8|ACP_SWAPFLGS=14|ACP_XQP_RES=TRUE|ACP_REBLDSYSD=TRUE|DEFPRI=4|IJOBLIM=64|BJOBLIM=16|NJOBLIM=16|RJOBLIM=16|DEFQUEPRI=100|MAXQUEPRI=100|LGI_PWD_TMO=30|LGI_RETRY_LIM=3|LGI_RETRY_TMO=20|LGI_BRK_LIM=5|LGI_BRK_TMO=300|LGI_HID_TIM=300|VAXCLUSTER=0|QUORUM=1|VOTES=1|RECNXINTERVAL=60|DISK_QUORUM=                |QDSKVOTES=1|QDSKINTERVAL=20|ALLOCLASS=0|LOCKDIRWT=1|TAILORED=0|WS_OPA0=FALSE|STARTUP_P1=    |STARTUP_P2=    |STARTUP_P3=    |STARTUP_P4=    |STARTUP_P5=    |STARTUP_P6=    |STARTUP_P7=    |STARTUP_P8=    |PAGTBLPFC=2|SYSPFC=1|PIXSCAN=10|DLCKEXTRASTK=512|EXUSRSTK=1024|LRPMIN=480|SRPSIZE=96|SRPMIN=32|CHANNELCNT=127|PIOPAGES=245|CTLPAGES=50|CTLIMGLIM=35|IMGIOCNT=64|MPW_PRIO=4|SWP_PRIO=4|TBSKIPWSL=8|PHYSICALPAGES=532480|PFRATS=0|SWPRATE=500|SWPALLOCINC=96|IOTA=2|SWPFAIL=20|VMSD1=0|VMSD2=0|VMSD3=0|VMSD4=0|VMS5=0|VMS6=0|VMS7=0|VMS8=0|LOCKRETRY=100000|PE1=0|PE2=0|PE3=0|PE4=0|PE5=0|PE6=0|NOAUTOCONFIG=FALSE|NOCLOCK=FALSE|NOCLUSTER=FALSE|POOLPAGING=TRUE|SBIERRENABLE=TRUE|SYSPAGING=TRUE|WRITABLESYS=FALSE|RESALLOC=FALSE|SSINHIBIT=FALSE|CONCEAL_DEVICES=TRUE|CJFLOAD=FALSE|CJFSYSRUJ=FALSE|WRITESYSPARAMS=FALSE|LOADERAPT=FALSE|LOADCHKPRT=FALSE|LOADMTACCESS=FALSE|TTY_DEFPORT=0');
function lexSyi(a){
  var w=up(a[0]);
  if(!lexKey(SYI,w,SYSGEN))return undefined;
  if(a[1]!==undefined){if(a[1]==='')err('%SYSTEM-F-NOSUCHNODE, remote node is unknown');else err('%SYSTEM-F-NOSUCHNODE, remote node is unknown',' \\'+String(a[1])+'\\');return undefined} /* no VAXcluster: no node, this one either (VAX/VMS V4.6) */
  if(w==='NODENAME')return nodeName();
  if(w==='BOOTTIME')return ' 1-JAN-'+P.profile.year+' 09:12:36.84';
  return P.has(SYI,w)?SYI[w]:SYSGEN[w];
}
/* the process: its quotas and counts as GUEST's were; its names, UIC, terminal, login and privileges its own; its I/O, CPU
   time and memory as SHOW STATUS gives them here. FILCNT: one file fewer in a command procedure (the procedure's) */
var JPI=lexTab('ACCOUNT=        |APTCNT=0|ASTACT=0|ASTCNT=23|ASTEN=15|ASTLM=24|AUTHPRI=4|BIOCNT=18|BIOLM=18|BUFIO=31|BYTCNT=4000|BYTLM=4000|CPULIM=0|CPUTIM=102|'+
  'DFPFC=64|DFWSCNT=376|DIOCNT=18|DIOLM=18|DIRIO=12|EFCS=1610612737|EFCU=-2147483648|EFWM=-536870913|ENQCNT=30|ENQLM=30|EXCVEC=7FFEFE34|FILLM=20|FINALEXC=7FFEFF28|'+
  'FREP0VA=|FREP1VA=7FF2D800|FREPTECNT=134508|GPGCNT=100|IMAGECOUNT=10|IMAGNAME=|IMAGPRIV=|JOBPRCCNT=0|MODE=INTERACTIVE|MSGMASK=15|OWNER=|PAGEFLTS=402|'+
  'PAGFILCNT=9376|PAGFILLOC=03000000|PGFLQUOTA=10000|PHDFLAGS=0|PPGCNT=87|PRCCNT=0|PRCLM=2|PRI=6|PRIB=4|SITESPEC=0|STATE=CUR|STS=33816577|SWPFILLOC=01000001|'+
  'TMBU=0|TQCNT=10|TQLM=10|VIRTPEAK=1193|VOLUMES=0|WSAUTH=752|WSAUTHEXT=1000|WSEXTENT=1000|WSPEAK=412|WSQUOTA=752|WSSIZE=200|CLINAME=DCL|'+
  'TABLENAME=DUA0:[SYS0.][SYSLIB]DCLTABLES|JOBTYPE=3|UAF_FLAGS=4|CREPRC_FLAGS=1024|SHRFILLM=0|MAXJOBS=0|MAXDETACH=0|PROC_INDEX=113|'+
  'AUTHPRIV=|CURPRIV=|PROCPRIV=|FILCNT=|GRP=|MEM=|LOGINTIM=|MASTER_PID=|PID=|PRCNAM=|TERMINAL=|UIC=|USERNAME=');
var UICS={guest:[128,129],system:[1,4],field:[1,8],operator:[1,3]}; /* the UAF's: GUEST [200,201] (r7-vms/vs/s0.txt), SYSTEM [1,4], FIELD [1,10] */
function uicOf(u){return UICS[String(u).toLowerCase()]||UICS.guest}
function jpiOwn(w){
  var me=WHO?WHO.user:up(P.st.user),u=uicOf(P.st.user);
  switch(w){
    case 'AUTHPRIV':case 'PROCPRIV':return privOut(privList(privAuth()));
    case 'CURPRIV':return privOut(privList(privCur()));
    case 'IMAGPRIV':return rootish()?'CMKRNL,TMPMBX,SYSPRV':''; /* SYSTEM's, at DCL (r7-vms/vax/f15b.txt) */
    case 'ACCOUNT':return rootish()?'SYSTEM  ':'        ';
    case 'FILCNT':return inProc()?19:20;
    case 'PRI':return inProc()?6:5; /* raised while it works: 5 at the prompt, 6 in a procedure (r7-vms/vax/f15b.txt) */
    case 'GRP':return u[0];case 'MEM':return u[1];
    case 'LOGINTIM':return absTime(LAST[P.st.user]||now());
    case 'MASTER_PID':case 'PID':return pid(tt());
    case 'PRCNAM':return LEX.PROCESS.run();
    case 'TERMINAL':return tt()+':';
    case 'UIC':return LEX.USER.run();
    case 'USERNAME':return me.padEnd(12);
  }
  return JPI[w];
}
/* the DCL environment: at the prompt, ON_SEVERITY is NONE and PROCEDURE the terminal (VAX/VMS V4.6) */
var ENVT=lexTab('CAPTIVE=FALSE|CONTROL=Y|DEFAULT=|DEPTH=|INTERACTIVE=TRUE|KEY_STATE=DEFAULT|MAX_DEPTH=32|MESSAGE=/FACILITY/SEVERITY/IDENTIFICATION/TEXT|NOCONTROL=T|'+
  'ON_CONTROL_Y=FALSE|ON_SEVERITY=|OUTPUT_RATE=|PROCEDURE=|PROMPT=|PROMPT_CONTROL=TRUE|PROTECTION=|SYMBOL_SCOPE=LOCAL,GLOBAL|VERIFY_IMAGE=FALSE|VERIFY_PROCEDURE=FALSE');
function lexEnv(a){
  var w=up(a[0]);
  if(!lexKey(ENVT,w))return undefined;
  switch(w){
    case 'DEFAULT':return dirName(P.st.cwd,DEFDEV);
    case 'DEPTH':return FR.length?FR.length:P.inScript()?1:0; /* a procedure CTRL/Y stopped too: DCL is still at its level (VAX/VMS V4.6) */
    case 'ON_SEVERITY':var f=FR[FR.length-1];return f?f.noon?'NONE':f.on?f.on.sev:'ERROR':P.inScript()?'ERROR':'NONE';
    case 'ON_CONTROL_Y':return FR.length&&FR[FR.length-1].cy!==null?'TRUE':'FALSE';
    case 'VERIFY_PROCEDURE':return VERIFY?'TRUE':'FALSE';
    case 'PROCEDURE':return FR.length?FR[FR.length-1].spec:tt()+':';
    case 'PROMPT':return P.profile.prompt;
    case 'PROTECTION':return protWords(DEFPROT);
  }
  return ENVT[w];
}
function protWords(code){ /* (S:RWED,O:RWED,G:RE,W) as SYSTEM=RWED, OWNER=RWED, GROUP=RE, WORLD */
  var N={S:'SYSTEM',O:'OWNER',G:'GROUP',W:'WORLD'};
  return protMerge('(S:,O:,G:,W:)',code).replace(/[()]/g,'').split(',').map(function(x){var r=x.slice(2);return N[x.charAt(0)]+(r?'='+r:'')}).join(', ');
}
/* the devices: what $GETDVI gives for each (VAX/VMS V4.6 under SIMH), a value the same for most of them in DVB. The yes-or-no
   items are bits: DEVCHAR's (DVC, from REC, bit 0, to WCK, bit 31), and the terminal ones DEVDEPEND's and DEVDEPEND2's; the
   page length DEVDEPEND's high byte. The disks' free blocks and transaction counts as SHOW DEVICES gives them here */
var DVC='REC CCL TRM DIR SDI SQD SPL OPR RCT - - - - NET FOD DUA SHR GEN AVL MNT MBX DMT ELG ALL FOR SWL IDV ODV RND RTM RCK WCK'.split(' '),
  DVT='PASSALL NOECHO NOTYPEAHD ESCAPE HOSTSYNC TTSYNC SCRIPT LOWER MECHTAB WRAP CRFILL LFFILL SCOPE REMOTE - EIGHTBIT MBXDSABL NOBRDCST READSYNC MECHFORM HALFDUP MODEM OPER'.split(' '),
  DVT2='LOCALECHO AUTOBAUD HANGUP MODHANGUP BRDCSTMBX - DMA ALTYPEAHD SETSPEED - - - EDITING INSERT FALLBACK DIALUP SECURE DISCONNECT PASTHRU - SIXEL DRCS PRINTER APP_KEYPAD ANSICRT REGIS BLOCK AVO EDIT DECCRT'.split(' ');
var DVB=lexTab('ACPPID=|ACPTYPE=ILLEGAL|ALLOCLASS=0|ALT_HOST_AVAIL=FALSE|ALT_HOST_NAME=|ALT_HOST_TYPE=|CLUSTER=0|CONCEALED=FALSE|CYLINDERS=0|DEVBUFSIZ=512|'+
  'DEVCHAR=201588743|DEVCHAR2=545|DEVCLASS=1|DEVDEPEND=0|DEVDEPEND2=0|DEVNAM=|DEVSTS=0|DEVTYPE=32|ERRCNT=0|EXISTS=TRUE|FREEBLOCKS=0|FULLDEVNAM=|HOST_AVAIL=TRUE|'+
  'HOST_COUNT=1|HOST_NAME=|HOST_TYPE=V780|LOCKID=|LOGVOLNAM=|MAXBLOCK=0|MAXFILES=0|MOUNTCNT=0|NEXTDEVNAM=|OPCNT=0|OWNUIC=[0,0]|PID=|RECSIZ=0|REFCNT=0|'+
  'REMOTE_DEVICE=FALSE|ROOTDEVNAM=|SECTORS=0|SERIALNUM=0|SERVED_DEVICE=FALSE|SPLDEVNAM=|STS=16|TRACKS=0|TRANSCNT=0|TT_PAGE=0|TT_PHYDEVNAM=|UNIT=0|VOLCOUNT=0|'+
  'VOLNAM=|VPROT=SYSTEM=RWED, OWNER=RWED, GROUP=RWED, WORLD=RWED|SHDW_CATCHUP_COPYING=FALSE|SHDW_FAILED_MEMBER=FALSE|SHDW_MASTER=FALSE|SHDW_MASTER_NAME=|'+
  'SHDW_MEMBER=FALSE|SHDW_MERGE_COPYING=FALSE|SHDW_NEXT_MBR_NAME=|MEDIA_NAME=|MEDIA_TYPE=|DEVLOCKNAM=|VOLSETMEM=FALSE|TT_DECCRT2=FALSE');
DVC.concat(DVT.map(function(x){return 'TT_'+x}),DVT2.map(function(x){return 'TT_'+x})).forEach(function(k){if(k.slice(-1)!=='-'&&k!=='TT_PASSALL'&&k!=='TT_SCRIPT')DVB[k]=null}); /* from the bits */
var DVDISK='ACPTYPE=F11V2|CLUSTER=2|CYLINDERS=1423|DEVCHAR=474824968|DEVDEPEND=93261625|DEVSTS=4|DEVTYPE=30|MAXBLOCK=1216665|MOUNTCNT=1|OWNUIC=[1,1]|SECTORS=57|'+
  'STS=137232|TRACKS=15|VOLCOUNT=1|MEDIA_NAME=RA82|MEDIA_TYPE=DU', /* an RA82, mounted */
  DVTERM='DEVBUFSIZ=80|DEVCHAR2=512|DEVCLASS=66|DEVDEPEND=402658208|DEVDEPEND2=687869954|DEVSTS=1|DEVTYPE=96|OPCNT=1195|OWNUIC=[SYSTEM]|REFCNT=2|'+
  'VPROT=SYSTEM=RWED, OWNER, GROUP, WORLD', /* a line with a process logged in on it: a VT100 */
  DVX={NLA0:'DEVCHAR=202702849|DEVCHAR2=0|DEVCLASS=160|DEVTYPE=3|OPCNT=12|OWNUIC=[1,1]|REFCNT=1',
    LPA0:'DEVBUFSIZ=132|DEVCHAR=142868547|DEVCHAR2=512|DEVCLASS=67|DEVDEPEND=1107296290|DEVTYPE=1|SPLDEVNAM=_DUA0:|PID=00000087|REFCNT=2', /* spooled, allocated to the symbiont (VAX/VMS V4.6, r7-vms/vax/f18c.txt, g1a.txt) */
    MUA0:'DEVBUFSIZ=2048|DEVCHAR=205799480|DEVCLASS=2|DEVDEPEND=1216|DEVTYPE=8|MEDIA_NAME=TU81|MEDIA_TYPE=MU',
    OPA0:'DEVBUFSIZ=132|DEVCHAR2=512|DEVCLASS=66|DEVDEPEND=402653856|DEVDEPEND2=4096|OPCNT=7|OWNUIC=[SYSTEM]|VPROT=SYSTEM=RWED, OWNER, GROUP, WORLD',
    TXA:DVTERM+'|DEVDEPEND=402657952|DEVDEPEND2=4098|DEVSTS=0|DEVTYPE=0|OPCNT=0|REFCNT=0'}; /* a line no one is logged in on */
function lockHex(s){return s.split('').reverse().map(function(c){return P.p2(c.charCodeAt(0).toString(16).toUpperCase())}).join('')}
function dviDev(arg){ /* the device a name means, through its logical names (SYS$LOGIN: DUA0), or null */
  var n=up(String(arg)).trim(),k=0,t;
  while(k++<10&&(t=lnm(n.replace(/:.*$/,'')))!==null&&!/^_/.test(n))n=up(t);
  n=n.replace(/^_/,'').replace(/[:\[].*$/,'');
  if(n==='SYS$SYSROOT')n='DUA0';
  if(n==='NL')n='NLA0';
  return /^(DUA0|DUA1|NLA0|LPA0|MUA0|OPA0|TXA[0-7])$/.test(n)?n:null;
}
function dviRec(d){ /* the device's items */
  var R=Object.assign({},DVB);
  function put(s){Object.assign(R,lexTab(s))}
  if(/^DUA/.test(d)){
    if(d==='DUA1'&&DUA1OFF)put('DEVCHAR=474300424|DEVSTS=4|DEVTYPE=30|UNIT=1|MEDIA_NAME=RA82|MEDIA_TYPE=DU'); /* online, not mounted */
    else{
      put(DVDISK);
      var v=d==='DUA0'?'VAXVMSRL4':'USERDISK';
      put(d==='DUA0'?'FREEBLOCKS=41822|TRANSCNT=112|MAXFILES=202777|OPCNT=1788|REFCNT=8':'FREEBLOCKS=203517|TRANSCNT=41|MAXFILES=152083|OPCNT=310|REFCNT=1|UNIT=1');
      R.VOLNAM=v;R.LOGVOLNAM='DISK$'+v;R.ROOTDEVNAM='_'+d+':';R.DEVLOCKNAM=lockHex('\u0002'+v.padEnd(12)+'\u0000\u0000\u0000');
    }
  }else if(/^TXA/.test(d)){
    var who=d===tt()?pid(tt()):d==='TXA0'?PID_OPER:(others().filter(function(u){return u.tt===d})[0]?pid(d):null);
    if(who!==null){put(DVTERM);R.PID=who}else put(DVX.TXA);
    R.UNIT=+d.charAt(3);
  }else{
    put(DVX[d]);
    if(d==='OPA0'&&tt()==='OPA0')R.PID=PID_CON;
  }
  R.DEVNAM=R.FULLDEVNAM='_'+d+':';if(d!=='LPA0')R.SPLDEVNAM=R.DEVNAM; /* the spooled printer's: its intermediate device */
  if(R.DEVCLASS===66)R.TT_PHYDEVNAM='_'+d+':';
  if(!R.DEVLOCKNAM)R.DEVLOCKNAM=lockHex('_'+d+':');
  R.TT_PAGE=R.DEVDEPEND>>>24;
  [[DVC,'DEVCHAR',''],[DVT,'DEVDEPEND','TT_'],[DVT2,'DEVDEPEND2','TT_']].forEach(function(z){z[0].forEach(function(n,i){if(R[z[2]+n]===null)R[z[2]+n]=(R[z[1]]>>>i)&1?'TRUE':'FALSE'})});
  return R;
}
function lexDvi(a){
  var w=up(a[1]);
  if(!lexKey(DVB,w))return undefined;
  if(String(a[0]).trim()===''){err('%SYSTEM-F-IVLOGNAM, invalid logical name');return undefined}
  if(/[^\w$:\[\].<>,-]/.test(String(a[0]))||/^[^\[<]*\./.test(String(a[0]))){err('%SYSTEM-F-IVDEVNAM, invalid device name',' \\'+String(a[0])+'\\');return undefined} /* A.TXT */
  var d=dviDev(a[0]);
  if(!d){if(w==='EXISTS')return 'FALSE';err('%SYSTEM-W-NOSUCHDEV, no such device available',' \\'+String(a[0])+'\\');lexFail(0x908);return undefined}
  return dviRec(d)[w];
}
/* a file's attributes, as RMS has them: text files sequential with variable-length records, CR carriage control; images,
   libraries and other binary files fixed 512-byte records; directories contiguous; MAIL.MAI indexed (GUEST's MAIL.MAI:
   r7-vms/vax/f15a.txt). The space allocated in clusters of two blocks. File and directory numbers are given out here */
var FATK=lexTab('ALQ=|BDT=|BKS=|BLS=|CBT=|CDT=|CTG=|DEQ=|DID=|DVI=|EDT=|EOF=|FID=|FSZ=|GRP=|KNOWN=|MBM=|MRN=|MRS=|NOA=|NOK=|ORG=|PRO=|PVN=|RAT=|RCK=|RDT=|RFM=|RVN=|UIC=|WCK=');
var FIDS=new Map(),KNOWNIMG=['authorize','dcl','directory','edt','loginout','mail','phone','set','show','type','dcltables']; /* INSTALLed at the start (VAX/VMS V4.6, r7-vms/vax/f15c.txt) */
/* the system's own files' and directories' numbers, as the V4.6 system disk has them (read off r7-vms/vax/ready.ra82); the first
   file at each of these paths has its number, any made there later a new one */
var REALFID={'/':'4,4','/000000.dir':'4,4','/backup.sys':'8,8','/badblk.sys':'3,3','/badlog.sys':'9,9','/bitmap.sys':'2,2','/contin.sys':'7,7','/corimg.sys':'5,5',
  '/indexf.sys':'1,1','/volset.sys':'6,6','/sys0':'10,1','/sysexe':'221,1','/sysmaint':'13,1','/sys0/mom$system':'22,1','/sys0/syscbi':'21,1','/sys0/syserr':'19,1',
  '/sys0/sysexe':'20,1','/sys0/syshlp':'15,1','/sys0/syslib':'11,1','/sys0/sysmaint':'13,1','/sys0/sysmgr':'14,1','/sys0/sysmsg':'18,1','/sys0/systest':'12,1',
  '/sys0/sysupd':'17,1','/sysexe/sysboot.exe':'32,1','/sys0/sysexe/authorize.exe':'232,1','/sys0/sysexe/backup.exe':'191,1','/sys0/sysexe/dcl.exe':'195,1',
  '/sys0/sysexe/directory.exe':'197,1','/sys0/sysexe/edt.exe':'252,1','/sys0/sysexe/loginout.exe':'204,1','/sys0/sysexe/mail.exe':'295,1','/sys0/sysexe/phone.exe':'321,1',
  '/sys0/sysexe/set.exe':'213,1','/sys0/sysexe/show.exe':'215,1','/sys0/sysexe/sys.exe':'25,1','/sys0/sysexe/sysboot.exe':'32,1','/sys0/sysexe/sysgen.exe':'106,1',
  '/sys0/sysexe/sysinit.exe':'26,1','/sys0/sysexe/type.exe':'218,1','/sys0/sysexe/vmb.exe':'28,1','/sys0/sysexe/startup.com':'189,1','/sys0/sysexe/sysuaf.dat':'188,1',
  '/sys0/syslib/dcltables.exe':'111,1','/sys0/syslib/librtl.exe':'129,1','/sys0/syslib/starlet.olb':'425,1','/sys0/sysmsg/sysmsg.exe':'29,1','/sys0/syserr/errlog.sys':'568,2',
  '/sys0/sysmgr/operator.log':'569,1','/sys0/sysmgr/systartup.com':'158,1'},FIDTAKEN={};
'acledt anlrmshlp cafhelp debughlp diskquota edfhlp edthelp exchnghlp helplib instalhlp latcp mailhelp mnrhelp ncphelp patchhelp phonehelp sda shwclhelp sysgen teco tpuhelp uafhelp vmstlrhlp wp'.split(' ').forEach(function(h,i){REALFID['/sys0/syshlp/'+h+'.hlb']=(361+i+(i>6)*2)+',1'}); /* EDTVT100.DOC and EDTVT52.DOC come between */
function fidOf(n){
  if(!FIDS.has(n)){
    var p=(P.pathOf(n)||'/').replace(/;\d+$/,'').replace(/(.)\/$/,'$1'),r=REALFID[p];
    if(r&&!FIDTAKEN[p]){FIDTAKEN[p]=1;FIDS.set(n,'('+r+',0)')}
    else FIDS.set(n,'('+(n.owner==='system'?150+FIDS.size:560+FIDS.size)+',1,0)');
  }
  return FIDS.get(n);
}
function fatOf(e,dir){
  var n=e.node,blocks=vblocks(n),own=String(n.owner||'system'),u=uicOf(own),idx=e.typ==='mai',isDir=n.type==='d',bin=isDir||n.bin,
    cd=absTime(n.date||P.systemDate),epoch='17-NOV-1858 00:00:00.00';
  if(isDir)blocks=1;
  var R=lexTab('BKS=0|BLS=512|CBT=FALSE|CTG=FALSE|DEQ=0|FSZ=0|KNOWN=FALSE|MRN=0|MRS=0|NOA=0|NOK=0|ORG=SEQ|PVN=0|RAT=CR|RCK=FALSE|RFM=VAR|RVN=1|WCK=FALSE');
  R.ALQ=blocks+(blocks&1);R.EOF=blocks;R.BDT=R.EDT=epoch;R.CDT=R.RDT=cd;R.DVI='_DUA0';R.FID=fidOf(n);R.DID=fidOf(dir);
  R.GRP=u[0];R.MBM=u[1];R.UIC='['+up(own)+']';
  if(isDir){R.CTG='TRUE';R.MRS=512;R.RAT=''}
  else if(idx)Object.assign(R,lexTab('BKS=5|CBT=TRUE|DEQ=15|MRS=2048|NOA=3|NOK=2|ORG=IDX|PVN=3|RAT='));
  else if(n.vfc){R.RFM='VFC';R.RAT='PRN'}
  else if(bin){R.RFM='FIX';R.MRS=512;R.RAT='';R.CBT=e.typ==='exe'||e.typ==='hlb'||e.name==='sysuaf'&&e.typ==='dat'?'TRUE':'FALSE';R.KNOWN=e.typ==='exe'&&/^\/sys0\/sys(exe|lib)\//.test(P.pathOf(n))&&KNOWNIMG.indexOf(e.name)>=0?'TRUE':'FALSE'}
  R.PRO=protWords(n.vprot||(isDir?'(S:RWE,O:RWE,G:RE,W:E)':idx?'(S:RW,O:RW,G,W)':own==='system'?'(S:RWED,O:RWED,G:RWED,W:RE)':'(S:RWED,O:RWED,G:RE,W)'));
  return R;
}
/* F$SEARCH(spec[,stream]): the full spec of the next file the spec names, "" after the last (and the search starts again).
   No defaults for the name or type: A is A.; no version, the newest of each. A spec with no wildcard keeps no place: it is
   found each time. Nothing found, or no such device or directory, or one the guest may not search: "", and no message
   (VAX/VMS V4.6, r7-vms/vax/f15b.txt) */
var SEARCHES={}; /* each stream's {spec, list} */
function lexSearch(a){
  var spec=String(a[0]),id=a[1]===undefined?0:num(a[1]),C=SEARCHES[id];
  if(/[*%]/.test(spec)&&C&&C.spec===spec){var r=C.list.shift();if(r===undefined){delete SEARCHES[id];return ''}return r}
  var S=parse(spec),dir=!S.bad&&!S.dirx&&S.kind==='disk'&&folder(S.abs),L=[];
  if(dir&&!dir.prot&&spec.trim()&&!mfdShut(S)){
    var nm=wild(S.name),ty=wild(S.dot?S.typ:'');
    L=versions(entries(dir).filter(function(e){return nm.test(e.name)&&ty.test(e.typ)}),S.ver===""?Object.assign({},S,{ver:null}):S).map(function(e){return dirName(S.abs,S.dev)+show(e)});
  }
  if(!/[*%]/.test(spec))return L[0]||'';
  SEARCHES[id]={spec:spec,list:L};
  return lexSearch(a);
}
/* F$PARSE(spec[,default][,related][,field][,type]): the spec with what it leaves out filled in from the default spec, then
   the related one, then the process's default device and directory: DEV:[DIR]NAME.TYP;VER, or one field of it (NODE, DEVICE,
   DIRECTORY, NAME, TYPE, VERSION, as .TYP and ;VER). A directory that is not there, a device that is not, or bad syntax: "";
   SYNTAX_ONLY looks at the syntax alone. SYS$SYSROOT, concealed, is given by its name, unless NO_CONCEAL (VAX/VMS V4.6,
   r7-vms/vax/f15b.txt) */
function specParts(s){ /* {dev, dir, name, typ, ver}, each as typed or undefined; null for bad syntax */
  var m=String(s).replace(/\s+/g,'').match(/^(?:([A-Za-z0-9$_]+):)?((?:\[[^\]]*\]|<[^>]*>))?([A-Za-z0-9$_*%]*)(?:(\.[A-Za-z0-9$_*%]*))?(?:([;.])(\*|-?\d*))?$/);
  if(!m||m[5]==='.'&&!m[4]||m[3].length>39||m[4]&&m[4].length>40)return null; /* a name of 40 characters or more: bad syntax */
  return {dev:m[1]&&up(m[1])+':',dir:m[2],name:m[3]||undefined,typ:m[4],ver:m[5]!==undefined?';'+m[6]:undefined};
}
function lexParse(a){
  var field=a[3]===undefined?'':up(a[3]),how=a[4]===undefined?'':up(a[4]);
  if(field&&!/^(NODE|DEVICE|DIRECTORY|NAME|TYPE|VERSION)$/.test(field)){keyErr(field);return undefined}
  if(how&&!/^(SYNTAX_ONLY|NO_CONCEAL)$/.test(how)){keyErr(how);return undefined}
  if([a[0],a[1],a[2]].some(function(x){return /::/.test(String(x===undefined?'':x))}))return ''; /* a node: no network here */
  var L=[a[0],a[1],a[2]].map(function(x){return specParts(x===undefined?'':x)});
  if(L.indexOf(null)>=0)return '';
  function pick(k,n){for(var i=0;i<(n||3);i++)if(L[i][k]!==undefined)return L[i][k]}
  var dev=pick('dev'),dir=pick('dir'),T=translate((dev||'')+(dir||'')),S=parse((dev||'')+(dir||'')+'X'),kind=devOf(T.dev);
  if(T.dirx)return ''; /* a directory twice: SYS$LOGIN:[X] */
  var devS=dev&&kind!=='disk'?dev:T.dev,dirS=dirName(S.abs,S.dev).replace(/^[^\[<]*/,'');
  if(kind==='tt'||kind==='nl'||kind==='lp'||kind==='mt'||kind==='op'||kind==='tx'||kind==='nodev')dirS=dir?up(dir).replace(/\s+/g,''):dirName(P.st.cwd,DEFDEV).replace(/^[^\[<]*/,'');
  if(dir&&dir.charAt(0)==='<')dirS='<'+dirS.slice(1,-1)+'>'; /* as typed: DUA0:<GUEST>A.TXT; */
  if(devS==='SYS$SYSROOT:'&&how==='NO_CONCEAL'){devS='DUA0:';dirS='[SYS0.]'+dirS}
  if(how!=='SYNTAX_ONLY'&&(kind==='nodev'||kind==='disk'&&!folder(S.abs)))return '';
  var name=up(pick('name')||''),typ=up(pick('typ')||'.'),ver=pick('ver',2)||';';
  if(ver==='.')ver=';';
  return {NODE:'',DEVICE:devS,DIRECTORY:dirS,NAME:name,TYPE:typ,VERSION:ver}[field]||(field?'':devS+dirS+name+typ+ver);
}
/* privileges: the process's authorized ones and those it has now (GUEST TMPMBX and NETMBX; SYSTEM and FIELD all), in
   $PRVDEF's order. A list longer than a symbol may be is TKNOVF, cut at 255 characters (SYSTEM's, r7-vms/vax/f15b.txt) */
var PRIVS='CMKRNL CMEXEC SYSNAM GRPNAM ALLSPOOL DETACH DIAGNOSE LOG_IO GROUP ACNT PRMCEB PRMMBX PSWAPM ALTPRI SETPRV TMPMBX WORLD MOUNT OPER EXQUOTA NETMBX VOLPRO PHY_IO BUGCHK PRMGBL SYSGBL PFNMAP SHMEM SYSPRV BYPASS SYSLCK SHARE UPGRADE DOWNGRADE GRPPRV READALL SECURITY'.split(' '); /* as SYSTEM's F$GETJPI CURPRIV lists them (r7-vms/vax/f15b.txt) */
var PRIVTXT={CMKRNL:'may change mode to kernel',CMEXEC:'may change mode to exec',SYSNAM:'may insert in system logical name table',GRPNAM:'may insert in group logical name table',ALLSPOOL:'may allocate spooled device',DETACH:'may create detached processes',DIAGNOSE:'may diagnose devices',LOG_IO:'may do logical i/o',GROUP:'may affect other processes in same group',ACNT:'may suppress accounting message',PRMCEB:'may create permanent common event clusters',PRMMBX:'may create permanent mailbox',PSWAPM:'may change process swap mode',ALTPRI:'may set any priority value',SETPRV:'may set any privilege bit',TMPMBX:'may create temporary mailbox',WORLD:'may affect other processes in the world',MOUNT:'may execute mount acp function',OPER:'operator privilege',EXQUOTA:'may exceed quota',NETMBX:'may create network device',VOLPRO:'may override volume protection',PHY_IO:'may do physical i/o',BUGCHK:'may make bug check log entries',PRMGBL:'may create permanent global sections',SYSGBL:'may create system wide global sections',PFNMAP:'may map to specific physical pages',SHMEM:'may create/delete objects in shared memory',SYSPRV:'may access objects via system protection',BYPASS:'bypasses UIC checking',SYSLCK:'may lock system wide resources',SHARE:'may assign channels to non-shared device',GRPPRV:'group access via system protection',READALL:'may read anything as the owner',SECURITY:'may perform security functions'};
var PRIVCUR=null; /* {user, set: the names on} */
function privAuth(){return rootish()?PRIVS.slice():['TMPMBX','NETMBX']}
function privCur(){var at=LAST[P.st.user];if(!PRIVCUR||PRIVCUR.user!==P.st.user||PRIVCUR.at!==at)PRIVCUR={user:P.st.user,at:at,set:privAuth()};return PRIVCUR.set} /* a login starts with all it is authorized */
function privList(L){return PRIVS.filter(function(p){return L.indexOf(p)>=0}).join(',')}
function privOut(s){if(s.length<=255)return s;err('%DCL-W-TKNOVF, command element is too long - shorten',(' \\'+s+'\\').slice(0,255));return undefined}
function fatRec(w,k,dev){ /* a record device opened as a file: no file, its buffer the block size (VAX/VMS V4.6: TT:, NL:, LPA0:, r7-vms/vax/f15c.txt) */
  var d=k==='nl'?'NLA0':k==='tt'?tt():dev,R=lexTab('ALQ=0|BKS=0|CBT=FALSE|CTG=FALSE|DEQ=0|DID=(0,0,0)|EOF=-1|FID=(0,0,0)|FSZ=0|GRP=0|KNOWN=FALSE|MBM=0|MRN=0|MRS=0|NOA=0|NOK=0|ORG=SEQ|PVN=0|RAT=|RCK=FALSE|RFM=VAR|RVN=0|UIC=[0,0]|WCK=FALSE|PRO=SYSTEM=RWED, OWNER=RWED, GROUP=RWED, WORLD=RWED');
  R.BDT=R.CDT=R.EDT=R.RDT='17-NOV-1858 00:00:00.00';R.DVI='_'+d;R.BLS=dviRec(d).DEVBUFSIZ;
  return R[w];
}
/* F$FILE_ATTRIBUTES(spec,item): one file's attribute; no such file is NOSUCHFILE, one the guest may not read NOPRIV, both
   naming the spec as given (VAX/VMS V4.6, r7-vms/vax/f15a.txt, f15b.txt) */
function lexFat(a){
  var w=up(a[1]);
  if(!lexKey(FATK,w))return undefined;
  var spec=String(a[0]),r=pick(spec),k=r.S.kind;
  if(/[*%]/.test(spec)){err('%RMS-F-WLD, invalid wildcard operation',' \\'+spec+'\\');return undefined}
  if(k==='nodev'){err('%SYSTEM-W-NOSUCHDEV, no such device available',' \\'+spec+'\\');lexFail(0x908);return undefined}
  if(k==='mt'){err('%SYSTEM-F-DEVNOTMOUNT, device is not mounted',' \\'+spec+'\\');return undefined} /* no tape on it */
  if((k==='op'||k==='tx')&&!bypass()){err('%SYSTEM-F-NOPRIV, no privilege for attempted operation',' \\'+spec+'\\');return undefined} /* the console, another line: not the guest's */
  if(k==='lp'){err('%SYSTEM-W-NOSUCHFILE, no such file',' \\'+spec+'\\');return undefined} /* the spooled printer has no files (VAX/VMS V4.6, r7-vms/vax/f18c.txt, g1a.txt) */
  if(k!=='disk')return fatRec(w,k,up(r.S.dev).replace(/^_|:$/g,'')); /* a record device, TT: or NL: */
  if(!r.e||!spec.trim()){if(spec)err('%SYSTEM-W-NOSUCHFILE, no such file',' \\'+spec+'\\');else err('%SYSTEM-W-NOSUCHFILE, no such file');return undefined} /* "": the message alone */
  if(r.e.node.prot&&!rootish()){err('%SYSTEM-F-NOPRIV, no privilege for attempted operation',' \\'+spec+'\\');return undefined}
  return fatOf(r.e,r.dir)[w];
}
/* F$CVTIME([time][,output][,field]): a time read as $BINTIM reads it, given back as COMPARISON (yyyy-mm-dd hh:mm:ss.cc, the
   default), ABSOLUTE (d-MMM-yyyy hh:mm:ss.cc) or DELTA (d hh:mm:ss.cc), or one field of it. An absolute time: dd-MMM-yyyy and
   hh:mm:ss.cc, each part that is left out today's (a date with no time is midnight; 1- is this month's first, -JAN-1988 this
   day of January), or TODAY, TOMORROW, YESTERDAY; a combination, one of those or none (now) with + or - and a delta time,
   d-hh:mm:ss.cc. Not a time: IVATIME, IVDTIME for DELTA (VAX/VMS V4.6, r7-vms/vax/f15b.txt, f15c.txt) */
var WDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],EPOCH=new Date(1858,10,17);
function cvClock(s){ /* hh:mm:ss.cc, any part left out 0, the hundredths rounded (3.456 is 3.46): the milliseconds into a day, or null */
  var m=/^(\d+)?(?::(\d{0,2}))?(?::(\d{0,2}))?(?:\.(\d*))?$/.exec(s);
  if(!m)return null;
  var h=+(m[1]||0),mi=+(m[2]||0),se=+(m[3]||0),cc=m[4]?Math.round(+('0.'+m[4])*100):0;
  return h>23||mi>59||se>59?null:((h*60+mi)*60+se)*1000+cc*10;
}
function cvDelta(s){ /* d-hh:mm:ss.cc, blanks dropped (1 1:2 is 11:2), the days only before a -: milliseconds, or null */
  var m=/^(\d{1,4})-(.*)$/.exec(String(s).replace(/\s+/g,'')),t=cvClock(m?m[2]:String(s).replace(/\s+/g,''));
  return t===null?null:(m?m[1]*864e5:0)+t;
}
function cvDeltaText(s){ /* DELTA's answer: the days, and the time as it was typed, what it leaves off put on (2- is 2 0:00:00.00, 0 01:00
  0 001:00:00.00, 00:00:10 0 00:00:10: VAX/VMS V4.6, r7-vms/vax/f15c.txt) */
  s=String(s).replace(/\s+/g,'');var m=/^(\d{1,4})-(.*)$/.exec(s),d=m?m[1]:'0',t=m?m[2]:s,n=t?t.split(':').length:0;
  return d+' '+(!t?'0:00:00.00':n===1&&t.indexOf('.')<0?t+':00:00.00':n===2?t+':00.00':t);
}
function cvAbs(s){ /* a Date, or null */
  var n=now(),m,base,t;
  if(s==='')return new Date(n.getTime());
  if((m=/^(TODAY|TOMORROW|YESTERDAY)?([+-].*)?$/.exec(s))&&(m[1]||m[2])||(m=/^(TODAY|TOMORROW|YESTERDAY)()/.exec(s))){
    base=m[1]?new Date(n.getFullYear(),n.getMonth(),n.getDate()+{TODAY:0,TOMORROW:1,YESTERDAY:-1}[m[1]]):new Date(n.getTime());
    t=m[2]?cvDelta(m[2].slice(1)):0;
    if(t!==null)return new Date(base.getTime()+(m[2]&&m[2].charAt(0)==='-'?-t:t)); /* TODAY 12:00 is TODAY (VAX/VMS V4.6) */
    if(m[1])return null; /* -JAN-1988: no delta, a date */
  }
  if((m=/^(.*\d{4}(?:[ :][\d:.]*)?)([+-].+)$/.exec(s))){base=cvAbs(m[1]);t=cvDelta(m[2].slice(1));return base&&t!==null?new Date(base.getTime()+(m[2].charAt(0)==='-'?-t:t)):null} /* 1-JAN-1988+1- */
  var d=n.getDate(),mo=n.getMonth(),y=n.getFullYear(),clock=s;
  if((m=/^(\d{0,2})-([A-Z]{0,3})(?:-(\d{4})?)?(?:[ :](.*))?$/.exec(s))){
    if(m[1])d=+m[1];
    if(m[2]){mo=MON.indexOf(m[2]);if(mo<0)return null}
    if(m[3])y=+m[3];
    clock=m[4]||'';
  }else if(!/^[\d:.]+$/.test(s))return null;
  t=cvClock(clock);
  if(t===null||d<1||d>new Date(y,mo+1,0).getDate())return null;
  var r=new Date(y,mo,d);r.setTime(r.getTime()+t);
  return r<EPOCH?null:r;
}
function lexCvtime(a){
  var how=a[1]===undefined?'COMPARISON':up(a[1]),f=a[2]===undefined?'DATETIME':up(a[2]),s=a[0]===undefined?'':up(String(a[0]).trim());
  if(!/^(ABSOLUTE|COMPARISON|DELTA)$/.test(how)){keyErr(how);return undefined}
  if(!/^(DATE|DATETIME|DAY|HOUR|HUNDREDTH|MINUTE|MONTH|SECOND|TIME|WEEKDAY|YEAR)$/.test(f)||how==='DELTA'&&/^(MONTH|WEEKDAY|YEAR)$/.test(f)){keyErr(f);return undefined}
  var p2=P.p2,R={};
  if(how==='DELTA'){
    var ms=cvDelta(s);
    if(ms===null||s===''){err('%DCL-W-IVDTIME, invalid delta time - use DDDD-HH:MM:SS.CC format',' \\'+String(a[0]===undefined?'':a[0])+'\\');return undefined}
    var dd=Math.floor(ms/864e5),r=ms%864e5;
    R={DATE:String(dd),DAY:String(dd),HOUR:p2(Math.floor(r/36e5)),MINUTE:p2(Math.floor(r/6e4)%60),SECOND:p2(Math.floor(r/1e3)%60),HUNDREDTH:p2(Math.floor(r/10)%100)};
    R.DATETIME=cvDeltaText(s);R.TIME=R.DATETIME.replace(/^\S+ /,'');R.DATE=R.DATETIME.split(' ')[0];
  }else{
    var t=cvAbs(s);
    if(!t){err('%DCL-W-IVATIME, invalid absolute time - use DD-MMM-YYYY:HH:MM:SS.CC format',' \\'+String(a[0])+'\\');return undefined}
    var abs=how==='ABSOLUTE';
    R={DAY:p2(t.getDate()),HOUR:p2(t.getHours()),MINUTE:p2(t.getMinutes()),SECOND:p2(t.getSeconds()),HUNDREDTH:p2(Math.floor(t.getMilliseconds()/10)),
      MONTH:abs?MON[t.getMonth()]:p2(t.getMonth()+1),YEAR:String(t.getFullYear()),WEEKDAY:WDAYS[t.getDay()]}; /* MONTH: unverified */
    R.DATE=abs?t.getDate()+'-'+MON[t.getMonth()]+'-'+R.YEAR:R.YEAR+'-'+p2(t.getMonth()+1)+'-'+R.DAY;
  }
  if(!R.DATETIME){R.TIME=R.HOUR+':'+R.MINUTE+':'+R.SECOND+'.'+R.HUNDREDTH;R.DATETIME=R.DATE+' '+R.TIME}
  return R[f];
}
/* F$FAO(control[,arg...]): $FAO's directives, each !nXX with a width n (or #, from the arguments): AS (a string), UB UW UL
   (unsigned), SB SW SL (signed), ZB ZW ZL (zero-filled), XB XW XL and OB OW OL (hexadecimal and octal, of their own widths),
   %S (s after a number not 1), %T and %D (the time now, for 0), %U and %I (a UIC, by number and by name), n*c (c n times),
   / (a new line), _ (a tab), ^ (a form feed), !! , - and + (the argument before again, the next skipped), n(...) (n times),
   n<...!> (a field n wide). Its oddities as V4.6 gives them: AD and AC come out empty, a string for a number is its address,
   a number for a string or a date not 0 an access violation, a directive it does not know BADPARAM (r7-vms/vax/f15b.txt).
   An AS with no argument left is an access violation too, but for the first argument of none given (!AS alone stays as it is);
   a # with none, what was on the stack; a repeat inside a repeat, !3(2(AS)), BADPARAM; more than DCL's buffer holds (CMDMAX),
   BUFOVF: !1010*X, !2000AS, !2000UL, !#*X with no argument (VAX/VMS V4.6, r7-vms/vax/bsv1-partial.txt, bsv3-partial.txt,
   bsv6.txt, bsv7.txt). A number far wider brings V4.6's DCL down (!70000UL, !#UL with no argument: "Improperly handled
   condition", the process gone); here it is BUFOVF too */
var ACCVIO='%SYSTEM-F-ACCVIO, access violation, reason mask=00, virtual address=00038248, PC=00110001, PSL=7FFECF33';
function lexFao(a){
  var ctl=String(a[0]),A=a.slice(1),ai=0,last=0,out='',bad=null;
  function arg(){if(ai<0){ai++;return 2147405641}var v=A[ai++];return v===undefined?null:v} /* before the first: what was on the stack */
  function over(o){if(o.length>CMDMAX){bad=bad||'BUFOVF';return true}return false}
  function intArg(){var v=arg();if(v===null)return 2147405670;if(v===2147405641&&ai===0)return v;last=typeof v==='string'?2147405678:v;return last} /* none: what was on the stack; a string: its address */
  function run(c,inRep){
    var o='',i=0;
    while(i<c.length&&!bad){
      var ch=c.charAt(i);
      if(ch!=='!'){o+=ch;i++;continue}
      var m=/^!(#|\d+)?(\*.|\(|<|AS|AD|AC|AF|[UZSXO][BWL]|%[STDUI]|[\/_^!+\->])/.exec(c.slice(i));
      if(!m){bad=bad||c;return o}
      i+=m[0].length;
      var w=m[1]==='#'?wArg():m[1]!==undefined?+m[1]:null,d=m[2];
      var wide=function(){if(w!==null&&w>CMDMAX){bad=bad||'BUFOVF';return true}return false}; /* a field, or a count of characters, past the buffer */
      if((d.charAt(0)==='*'||d==='<')&&wide())return o;
      if(d.charAt(0)==='*'){o+=d.charAt(1).repeat(Math.max(w||1,0));if(over(o))return o;continue}
      if(d==='('||d==='<'){
        if(d==='('&&inRep){bad=bad||ctl;return o}
        var close=d==='('?')':'!>',j=c.indexOf(close,i),inner=c.slice(i,j<0?c.length:j);i=j<0?c.length:j+close.length;
        if(d==='('){if(inner.charAt(0)==='#')inner=wArg()+inner.slice(1);for(var r=0;r<(w===null?1:Math.min(w,CMDMAX+1))&&!bad;r++){o+=run('!'+inner,true);if(over(o))return o}} /* !3(AS): the directive in it has no !; its # is read once. (Past CMDMAX times: past the buffer, or nothing more to it) */
        else{var x=run(inner,inRep);o+=w===null?x:x.slice(0,w).padEnd(w)}
        if(over(o))return o;
        continue;
      }
      if(d==='/'){o+='\n';continue}if(d==='_'){o+='\t';continue}if(d==='^'){o+='\n'.repeat(13);continue} /* a form feed, as the terminal took it */
      if(d==='!'){o+='!';continue}if(d==='+'){ai++;continue}if(d==='-'){ai--;continue}if(d==='>'){continue}
      if(d==='AS'){var s=arg();if(s===null){if(!A.length&&ai===1)return o+c.slice(i-m[0].length);bad='ACCVIO';return o}if(typeof s!=='string'){bad='ACCVIO';return o}if(wide())return o;o+=w===null?s:s.slice(0,w).padEnd(w);if(over(o))return o;continue}
      if(d==='AD'||d==='AC'||d==='AF'){arg();if(d==='AD')arg();continue}
      if(d==='%S'){o+=last===1?'':'s';continue}
      if(d==='%T'||d==='%D'){var tv=intArg();if(tv!==0){bad='ACCVIO';return o}if(wide())return o;var s2=d==='%T'?absTime(now()).slice(12):absTime(now());o+=w===null?s2:s2.slice(0,w).padEnd(w);continue}
      if(d==='%U'||d==='%I'){var u=intArg()>>>0,g=u>>>16,mb=u&0xFFFF,nm=null;
        if(d==='%I')Object.keys(UICS).forEach(function(k){if(UICS[k][0]===g&&UICS[k][1]===mb)nm=up(k)});
        o+=nm?'['+nm+']':'['+g.toString(8)+','+mb.toString(8)+']';continue}
      var v=intArg();if(wide())return o;var kind=d.charAt(0),size=d.charAt(1),bits=size==='B'?8:size==='W'?16:32,mask=bits===32?0xFFFFFFFF:(1<<bits)-1,uv=(v&mask)>>>0,t;
      if(kind==='U')t=String(uv);
      else if(kind==='S')t=String(bits===32?v|0:uv>=1<<(bits-1)?uv-(1<<bits):uv);
      else if(kind==='Z')t=String(uv);
      else if(kind==='X')t=uv.toString(16).toUpperCase().padStart(bits/4,'0');
      else t=uv.toString(8).padStart(bits===8?3:bits===16?6:11,'0');
      o+=w===null?t:kind==='Z'?t.padStart(w,'0').slice(-w):t.padStart(w).slice(-w);
    }
    return o;
  }
  function wArg(){var v=arg();return v===null?2147405670:typeof v==='string'?2147405678:num(v)} /* !#: none, what was on the stack; a string, its address */
  out=run(ctl);
  if(bad==='ACCVIO'){err(ACCVIO);return undefined}
  if(bad==='BUFOVF'){err(BUFOVF);return undefined}
  if(bad){err('%SYSTEM-F-BADPARAM, bad parameter value',' \\'+ctl+'\\');return undefined}
  return out;
}
/* F$CVUI and F$CVSI(position,width,string): the bits from position on, the string's first character's lowest first, as an
   unsigned or a signed integer; a field past the string, or wider than 32 bits, or a position below 0 is INVRANGE (VAX/VMS
   V4.6, r7-vms/vax/f15b.txt) */
function cvBits(a,signed){
  var p=num(a[0]),w=num(a[1]),s=String(a[2]),v=0;
  if(p<0||w<0||w>32||p+w>s.length*8){err('%DCL-W-INVRANGE, field specification is out of bounds - check sign and size');return undefined}
  for(var i=0;i<w;i++){var b=p+i;if((s.charCodeAt(b>>3)>>(b&7))&1)v+=Math.pow(2,i)}
  if(signed&&w&&v>=Math.pow(2,w-1))v-=Math.pow(2,w);
  return v|0;
}
/* F$PRIVILEGE(list) and F$SETPRV(list): privilege names, cut as short as they stay one, NO before one for its absence;
   F$PRIVILEGE says TRUE when each is as asked; F$SETPRV turns on those the process is authorized (ALL: every one, NOALL
   none) and gives back how each named one was, NAME or NONAME. ALL in F$PRIVILEGE, or "", is ABKEYW; a name it does not know
   IVKEYW. F$SETPRV's answer longer than a symbol may be is TKNOVF, the line cut at 255 characters, the change made all the
   same (VAX/VMS V4.6, r7-vms/vax/f15b.txt) */
function privWords(s,all){ /* [{p: name, on}], or undefined after saying why */
  var L=[],bad;
  String(s).split(',').some(function(x){
    var w=up(x.trim()),no=/^NO./.test(w)?w.slice(2):null,k=no!==null?no:w;
    var hit=PRIVS.concat(all?['ALL']:[]).filter(function(p){return p.indexOf(k)===0});
    if(k==='ALL'&&!all||!w||w==='NO'||k.length<2||hit.length>1&&hit.indexOf(k)<0){ /* T and NO are ambiguous too (VAX/VMS V4.6, r7-vms/vax/f15c.txt) */bad=['%DCL-W-ABKEYW, ambiguous qualifier or keyword - supply more characters'].concat(w?[' \\'+w+'\\']:[]);return true}
    if(!hit.length){bad=['%DCL-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+w+'\\'];return true}
    var p=hit.length>1?k:hit[0];
    (p==='ALL'?PRIVS:[p]).forEach(function(q){L.push({p:q,on:no===null})});
  });
  if(bad){err.apply(null,bad);return undefined}
  return L;
}
function lexPrivilege(a){
  var L=privWords(a[0],false),cur=privCur();
  return L&&(L.every(function(x){return (cur.indexOf(x.p)>=0)===x.on})?'TRUE':'FALSE');
}
function lexSetprv(a){
  var L=privWords(a[0],true),cur=privCur(),auth=privAuth();
  if(!L)return undefined;
  var was=L.map(function(x){var i=cur.indexOf(x.p),w=(i>=0?'':'NO')+x.p;if(x.on&&i<0&&auth.indexOf(x.p)>=0)cur.push(x.p);if(!x.on&&i>=0)cur.splice(i,1);return w}).join(','); /* each in turn: NOTMPMBX,TMPMBX gives TMPMBX,NOTMPMBX */
  if(was.length>255){err('%DCL-W-TKNOVF, command element is too long - shorten',(' \\'+was+'\\').slice(0,255));return undefined}
  return was;
}
/* F$IDENTIFIER(id,type): the rights database's names and numbers: the UAF's users by their UICs (GUEST [200,201] %X00800081,
   SYSTEM, OPERATOR, FIELD) and the environment's own, BATCH, DIALUP, INTERACTIVE, LOCAL, NETWORK, REMOTE; a name not there is 0,
   a number "" (VAX/VMS V4.6, r7-vms/vax/f15b.txt, f15c.txt) */
var IDENTS={BATCH:-2147483647,DIALUP:-2147483646,INTERACTIVE:-2147483645,LOCAL:-2147483644,NETWORK:-2147483643,REMOTE:-2147483642};
function identNum(n){n=up(n);if(P.has(IDENTS,n))return IDENTS[n];var u=P.has(UICS,n.toLowerCase())&&UICS[n.toLowerCase()];return u?u[0]*65536+u[1]:0}
function lexIdentifier(a){
  var t=up(a[1]);
  if(t==='NAME_TO_NUMBER')return typeof a[0]==='number'?0:identNum(String(a[0]));
  if(t!=='NUMBER_TO_NAME'){keyErr(t);return undefined}
  var v=typeof a[0]==='number'?a[0]|0:0,hit='';
  Object.keys(IDENTS).concat(Object.keys(UICS)).forEach(function(k){if(identNum(k)===v&&v)hit=up(k)});
  return hit;
}
/* F$PID(context): the next process the caller may see, in the order of their slots, and the context symbol set to where it
   is (-65529, %XFFFF0007, after the process in slot 7); after the last, "" and 0, and a context of 0 or "" starts again.
   GUEST sees only its own process; SYSTEM, with WORLD, every one (VAX/VMS V4.6, r7-vms/vax/f15b.txt). A string, not a
   symbol, is ARGREQ */
function procs(){ /* the processes, as SHOW SYSTEM lists them here: [{pid, user, name, tt}] */
  var me=WHO?WHO.user:up(P.st.user),L=[['00000080','SYSTEM','NULL'],['00000081','SYSTEM','SWAPPER'],['00000084','SYSTEM','ERRFMT'],['00000085','SYSTEM','OPCOM'],
    ['00000086','SYSTEM','JOB_CONTROL'],['00000087','SYSTEM','SYMBIONT_0001'],[PID_OPER,'OPERATOR','OPERATOR','TXA0']].map(function(x){return {pid:x[0],user:x[1],name:x[2],tt:x[3]||''}});
  L.push({pid:pid(tt()),user:me,name:LEX.PROCESS.run(),tt:tt(),me:true});
  others().forEach(function(u){L.push({pid:pid(u.tt),user:up(u.user),name:up(u.user).slice(0,15),tt:u.tt})});
  return L.sort(function(x,y){return parseInt(x.pid,16)-parseInt(y.pid,16)});
}
function lexPid(a){
  var name=a[0];
  if(typeof name==='object'){err('%DCL-W-ARGREQ, missing argument - supply all required arguments',' \\'+up(name.value)+'\\');return undefined}
  var y=lookupSym(name),c=y?num(y.v):0,from=c<0?c&0xFFFF:-1,L=procs().filter(function(p){return p.me||rootish()}),
    nx=L.filter(function(p){return (parseInt(p.pid,16)&0xFFFF)-0x80>from})[0];
  SYM[y&&y.g&&!/^\$(STATUS|SEVERITY)$/i.test(name)?'global':'local'][up(name)]=nx?(0xFFFF0000|(parseInt(nx.pid,16)-0x80))|0:0; /* F$PID($STATUS): a local $STATUS, the context, in front of DCL's own until deleted; SHOW SYMBOL/GLOBAL/ALL still has DCL's (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
  return nx?nx.pid:'';
}
/* F$GETJPI(pid,item): "" or 0, this process; another one's PID (leading zeros may go) needs WORLD, which only SYSTEM and
   FIELD have here: else NOPRIV naming the item. No such process: NONEXPR; not hexadecimal: EXPSYN (VAX/VMS V4.6,
   r7-vms/vax/f15b.txt). Another process's names, UIC, mode, state and priority as SHOW SYSTEM has them; the rest as this one's */
var SYSPROC={NULL:['','[0,0]','COM',0],SWAPPER:['','[SYSTEM]','HIB',16],ERRFMT:['SYSTEM','[1,6]','HIB',8],OPCOM:['SYSTEM','[SYSTEM]','LEF',8],
  JOB_CONTROL:['SYSTEM','[SYSTEM]','HIB',9],SYMBIONT_0001:['SYSTEM','[SYSTEM]','HIB',4]};
function lexJpi(a){
  var w=up(a[1]);
  if(!lexKey(JPI,w))return undefined;
  var s=String(a[0]).trim();
  if(s===''||/^0+$/.test(s))return jpiOwn(w);
  if(!/^[0-9A-F]+$/i.test(s)){err('%DCL-W-EXPSYN, invalid expression syntax - check operators and operands',' \\'+up(s)+'\\');return undefined}
  var id=up(s).padStart(8,'0'),pr=procs().filter(function(x){return x.pid===id})[0];
  if(!pr){err('%SYSTEM-W-NONEXPR, nonexistent process',' \\'+up(s)+'\\');return undefined}
  if(pr.me)return jpiOwn(w);
  if(!rootish()){err('%SYSTEM-F-NOPRIV, no privilege for attempted operation',' \\'+w+'\\');return undefined}
  var S=SYSPROC[pr.name],u=S?null:uicOf(pr.user);
  switch(w){
    case 'PID':case 'MASTER_PID':return pr.pid;
    case 'PRCNAM':return pr.name;
    case 'USERNAME':return S?(S[0]?S[0].padEnd(12):''):pr.user.padEnd(12);
    case 'TERMINAL':return pr.tt?pr.tt+':':'';
    case 'UIC':return S?S[1]:'['+pr.user+']';
    case 'GRP':return S?(S[1]==='[0,0]'?0:S[1]==='[1,6]'?1:1):u[0];
    case 'MEM':return S?(S[1]==='[0,0]'?0:S[1]==='[1,6]'?6:4):u[1];
    case 'MODE':return S?'OTHER':'INTERACTIVE';
    case 'STATE':return S?S[2]:'LEF';
    case 'PRI':return S?S[3]:4;
  }
  return w==='CURPRIV'||w==='AUTHPRIV'||w==='PROCPRIV'?privOut(privList(S||pr.user!=='GUEST'?PRIVS:['TMPMBX','NETMBX'])):jpiOwn(w);
}
Object.assign(LEX,{
  GETSYI:{min:1,max:2,run:lexSyi},
  GETJPI:{min:2,max:2,run:lexJpi},
  ENVIRONMENT:{min:1,max:1,run:lexEnv},
  GETDVI:{min:2,max:2,run:lexDvi},
  FILE_ATTRIBUTES:{min:2,max:2,run:lexFat},
  SEARCH:{min:1,max:2,run:lexSearch},
  PARSE:{min:1,max:5,run:lexParse},
  CVTIME:{min:0,max:3,run:lexCvtime},
  FAO:{min:1,max:16,run:lexFao},
  CVUI:{min:3,max:3,run:function(a){return cvBits(a,false)}},
  CVSI:{min:3,max:3,run:function(a){return cvBits(a,true)}},
  PRIVILEGE:{min:1,max:1,run:lexPrivilege},
  SETPRV:{min:1,max:1,run:lexSetprv},
  IDENTIFIER:{min:2,max:2,run:lexIdentifier},
  PID:{min:1,max:1,sym:'only',run:lexPid}
});
/* F$MESSAGE's texts, for the values the commands here leave in $STATUS: the CLI's, the system's, RMS's, and the shared ones
   a utility gives in its own facility (VAX/VMS V4.6's message file, read with F$MESSAGE: f11-vms/dump.txt), and the facilities' names */
var MSGTXT={"38018":"BUFOVF, command buffer overflow - shorten expression or command line","38188":"UNDFIL, file has not been opened by DCL - check logical name","38080":"IVSYMB, invalid symbol name - start name with an alphabetic character","38258":"CONFLICT, illegal combination of command elements - check documentation","18288":"FLK, file currently locked by another user","18278":"EOF, end of file detected","18510":"FAC, record operation not permitted by specified file access (FAC)","184B0":"CUR, no current record (operation not preceded by $GET/$FIND)","186A0":"RSZ, invalid record size","185E0":"NEF, not positioned to EOF on $PUT (sequential organization only)","18640":"RAC, invalid record access mode","38008":"ABVERB, ambiguous command verb - supply more characters","38010":"ABKEYW, ambiguous qualifier or keyword - supply more characters","38030":"DIRECT, invalid directory syntax - check brackets and other delimiters","38038":"EXPSYN, invalid expression syntax - check operators and operands","38048":"INSFPRM, missing command parameters - supply all required parameters","38050":"IVCHAR, invalid numeric value - check for invalid digits","38060":"IVKEYW, unrecognized keyword - check validity and spelling","38068":"IVOPER, unrecognized operator in expression - check spelling and syntax","38090":"IVVERB, unrecognized command verb - check validity and spelling","38098":"MAXPARM, too many parameters - reenter command with fewer parameters","380D0":"NOVALU, value not allowed - remove value specification","38130":"SYMDEL, invalid symbol or value delimiter - check command syntax","38140":"UNDSYM, undefined symbol - check validity and spelling","381C0":"IVFNAM, invalid lexical function name - check validity and spelling","38210":"NOTHEN, IF or ON statement syntax error - check placement of THEN keyword","38240":"IVQUAL, unrecognized qualifier - check validity, spelling, and placement","38268":"ARGREQ, missing argument - supply all required arguments","388A8":"IMGNAME, image file !AS","388B0":"IMAGEFNF, image file not found !AS","388F8":"STRTOOLNG, string argument is too long - shorten","38928":"NOTDISCON, terminal is not disconnectable - explicitly specify LOGOUT","380C8":"NOQUAL, qualifiers not allowed - supply only verb and parameters","381E0":"NOLBLS, label ignored - use only within command procedures","38228":"INVRANGE, field specification is out of bounds - check sign and size","38290":"IVATIME, invalid absolute time - use DD-MMM-YYYY:HH:MM:SS.CC format","38298":"IVDTIME, invalid delta time - use DDDD-HH:MM:SS.CC format","382A0":"TKNOVF, command element is too long - shorten","381B8":"ABFNAM, ambiguous lexical function name - supply more characters","28":"ABORT, abort","78":"DEVNOTMOUNT, device is not mounted","F0":"ILLIOFUNC, illegal I/O function code","1B8":"NOLOGNAM, no logical name match","3D0":"QFNOTACT, disk quotas not enabled on this volume","3E8":"EXDISKQUOTA, disk quota exceeded","8E8":"NONEXPR, nonexistent process","908":"NOSUCHDEV, no such device available","910":"NOSUCHFILE, no such file","8":"ACCVIO, access violation, reason mask=!XB, virtual address=!XL, PC=!XL, PSL=!XL","10":"BADPARAM, bad parameter value","288":"NOSUCHNODE, remote node is unknown","150":"IVLOGNAM, invalid logical name","140":"IVDEVNAM, invalid device name","2090":"UNREACHABLE, remote node is not currently reachable","2810":"NOSYSNAM, operation requires SYSNAM privilege","20":"NOPRIV, no privilege for attempted operation","18270":"DNR, device not ready, not mounted, or unavailable","18290":"FNF, file not found","18298":"PRV, insufficient privilege or file protection violation","184C0":"DEV, error in device name or inappropriate device type for operation","184C8":"DIR, error in directory name","18528":"FNM, error in file name","18570":"IOP, operation invalid for file organization or device","18740":"WLD, invalid wildcard operation","1C030":"MKD, ACP could not mark file for deletion","1C048":"DNF, directory not found","1C108":"SYS, QIO system service request failed","1098":"OPENIN, error opening !AS as input","10A0":"OPENOUT, error opening !AS as output","10B0":"READERR, error reading !AS","11B8":"NOTCOPIED, !AS not copied","11C0":"NOTCMPLT, !AS not completely copied","11F0":"FILNOTDEL, error deleting !AS","1208":"DELVER, explicit version number or wild card required","1238":"SEARCHFAIL, error searching for !AS","12C0":"DIRNOTCRE, !AS directory file not created"},
  FACNAME={"0":"SYSTEM","1":"RMS","3":"CLI","B1":"ANALYZE","CD":"DUMP","67":"COPY","6C":"DIFF","71":"APPEND","75":"INIT","76":"HELP","77":"SET","78":"SHOW","85":"EDT","90":"RENAME","91":"CREATE","93":"DELETE","95":"TYPE","BF":"PRINT","D7":"SEARCH"};
function message(c){
  var id=(c&0x0FFFFFF8)>>>0,f=id>>>16,lo=id&0xFFFF,s='WSEIF'.charAt(c&7),t=MSGTXT[id.toString(16).toUpperCase()];
  if(!t&&f)t=MSGTXT[lo.toString(16).toUpperCase()]; /* a system or shared message in a utility's facility: %COPY-W-NOPRIV, %TYPE-W-SEARCHFAIL */
  if(!lo&&(c&7)===1)t='NORMAL, normal successful completion'; /* %SYSTEM-S-NORMAL, %RMS-S-NORMAL, %CLI-S-NORMAL */
  var n=f?FACNAME[f.toString(16).toUpperCase()]:'SYSTEM';
  return t&&n?'%'+n+'-'+s+'-'+t:'%'+(f&&n||'NONAME')+'-'+s+'-NOMSG, Message number '+stHex(c).slice(2); /* %SET-E-NOMSG, %NONAME-I-NOMSG (r7-vms/vax/f12b.txt) */
}
function literal(src){ /* NAME := string: capitals and single blanks, but what is in quotes is kept as it is */
  var o='',q=false,gap=false; /* gap: a blank outside quotes, kept only between words */
  src=src.trim();
  for(var i=0;i<src.length;i++){
    var c=src.charAt(i);
    if(c==='"'){if(q&&src.charAt(i+1)==='"'){o+='"';i++;continue}if(gap&&o)o+=' ';gap=false;q=!q;continue}
    if(!q&&c==='!')break;
    if(!q&&/\s/.test(c)){gap=true;continue}
    if(gap&&o)o+=' ';gap=false;
    o+=q?c:c.toUpperCase();
  }
  return o;
}
function assign(raw){ /* true if raw defines a symbol */
  var m=raw.match(/^\$?\s*([A-Za-z_$][\w$]*)\s*(:==|:=|==|=)\s*([\s\S]*)$/);
  if(!m)return false;
  var v=m[2].charAt(0)===':'?literal(m[3]):evaluate(m[3]);
  if(/^\$(STATUS|SEVERITY)$/i.test(m[1]))return true; /* DCL's own: not changed ($STATUS = 5 leaves it, VAX/VMS V4.6) */
  if(v!==undefined)SYM[/==$/.test(m[2])?'global':'local'][up(m[1])]=v;
  return true;
}
/* 'NAME' in a command line is the symbol's value, before anything else is done with the line; inside quotes it is ''NAME'.
   An undefined symbol is the null string, and an integer its decimal digits. Outside quotes what is put in is looked at again,
   so its own 'NAME's are put in too; inside quotes it is not (OpenVMS User's Manual, 12.12-12.13: forced substitution) */
function substitute(s){
  var o='',q=false,n=0,m;
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c==='"'){q=!q;o+=c;continue}
    if(!q&&(m=/^''[A-Za-z_$][\w$]*'/.exec(s.slice(i)))){o+=m[0];i+=m[0].length-1;continue} /* outside quotes ''NAME' is left for the expression, where it is the value as a string (evaluate) */
    if(c==="'"&&(m=(q?/^''([A-Za-z_$][\w$]*)(\s*\((?:"(?:[^"]|"")*"|[^()"])*\))?'/:/^'([A-Za-z_$][\w$]*)(\s*\((?:"(?:[^"]|"")*"|[^()"])*\))?'/).exec(s.slice(i)))){
      var y=m[2]?{v:evaluate(m[1]+m[2])}:lookupSym(m[1]),v=y&&y.v!==undefined?String(y.v):''; /* 'F$LENGTH("ABC")': the function's value (VAX/VMS V4.6) */
      if(m[2]&&y.v===undefined)return null; /* 'F$NOSUCH()': said, and the line goes no further */
      if(q){o+=v;i+=m[0].length-1;continue}
      if(++n>64){o+=s.slice(i);break} /* a symbol that names itself */
      s=v+s.slice(i+m[0].length);i=-1;continue;
    }
    o+=c;
  }
  return o;
}
var DONE='\uE0F5'; /* at the start of a line its 'NAME's have been put in: when it runs (queued) they are not put in again */
P.symbols=function(line){ /* the engine gives a line here first: MORIA :== RUN MORIA defines a symbol, though MORIA is a command. True: done; a string: the line to run */
  if(line.charAt(0)!==DONE&&!/^\s*\$?\s*(!.*)?$/.test(line))stStart(); /* an empty line, or a comment, is no command */
  if(line.charAt(0)===DONE){line=line.slice(1);CMDLEN=line.length;return dclLine(line)||line}
  CMDLEN=line.length;
  if(line.indexOf("'")>=0){
    var s=substitute(line);
    if(s===null)return true;
    if(s.length>CMDMAX){err(BUFOVF);return true} /* (the part of the line V4.6 names after it not given: unverified) */
    if(s!==line){P.exec(DONE+s);return true}
  }
  return dclLine(line);
};
/* DCL's command buffer: the line, with its 'NAME's put in, and each string an expression meets (a symbol's value, a lexical
   function's, a sum of strings) must fit in its 1024 bytes, or the command is BUFOVF: S=S+S with S 640 characters long, X=F$FAO
   ("!1010*X") and WRITE SYS$OUTPUT F$LENGTH(X) with X 1000 long are; X=F$FAO("!1000*X") is not (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
var CMDMAX=1024,CMDLEN=0,BUFOVF='%DCL-W-BUFOVF, command buffer overflow - shorten expression or command line';
function bufOver(v){return typeof v==='string'&&CMDLEN+v.length>CMDMAX}
function dclLine(line){return labelLine(line)||ifLine(line)||assign(line.trim())||verbSym(line)}
/* LABEL: before a command. In a command procedure a label is passed over; at the prompt DCL says it is ignored, and runs the
   rest of the line (VAX/VMS V4.6: X: WRITE SYS$OUTPUT "LABEL" gives NOLBLS, then LABEL; r7-vms/vax/f15a.txt) */
function labelLine(line){
  var m=line.match(/^\s*\$?\s*([A-Za-z_$][\w$]*):(?![=:])\s*([\s\S]*)$/);
  if(!m)return false;
  if(!inProc()){err('%DCL-W-NOLBLS, label ignored - use only within command procedures',' \\'+up(m[1])+':\\');if(m[2].trim())ST.msgs=[]} /* the command after it gives $STATUS (unverified) */
  return m[2].trim()?dclLine(m[2])||m[2]:true;
}
/* IF expression THEN [$] command: the command runs when the expression is true; else, as with no command after THEN, $STATUS
   stays as it was. VAX/VMS V4.6 has no ELSE or ENDIF (r7-vms/vax/f12a.txt). False: the line is no IF; else true when done, or the
   command to run */
function ifLine(line){
  var m=line.match(/^\s*\$?\s*if(?![\w$])([\s\S]*)$/i);
  if(!m)return false;
  var r=evaluate(m[1],true);
  if(r===undefined)return true;
  var c=r.rest.replace(/^\s*\$?\s*/,'');
  if(!(num(r.v)&1)||!c){stOk(0,'keep');return true}
  return dclLine(c)||c;
}
/* the first word of a command is looked up as a symbol before it is taken as a verb. A value that begins with $ makes it a
   foreign command: the image the value names runs, with the rest of the line as its parameters (MORIA :== $DUA0:[GAMES]MORIA);
   any other value takes the word's place (DIR :== DIRECTORY/SIZE). The images in [GAMES] have no verb of their own: with
   no symbol, a name alone is not a command (the VMS 5.0 DCL Dictionary, RUN (Image) and :=; DCL Concepts, foreign commands) */
var IMAGES=['adventure','conquest','empire','monster','moria','startrek'];
function verbSym(line){
  var m=line.match(/^\s*\$?\s*([A-Za-z_$][\w$]*)([\s\S]*)$/);
  if(!m)return false;
  var y=lookupSym(m[1]),rest=m[2];
  if(!y){
    if(IMAGES.indexOf(m[1].toLowerCase())>=0&&/^(\s|\/|$)/.test(rest)){err('%DCL-W-IVVERB, unrecognized command verb - check validity and spelling',' \\'+up(m[1])+'\\');return true}
    return false;
  }
  var v=String(y.v);
  if(v.charAt(0)!=='$')return v+rest;
  var spec=v.slice(1).trim().split(/\s+/)[0],more=v.slice(1).trim().slice(spec.length),r=pick(/\./.test(spec.replace(/^.*[\]:]/,''))?spec:spec+'.exe');
  if(r.e&&r.e.node.type!=='d'){
    if(r.S.abs==='/games'&&P.has(P.cmds,r.e.name))return r.e.name+more+rest;
    if(P.has(V,r.e.name))return r.e.name+more+rest; /* a verb's own image: DIR*ECTORY :== $SYS$SYSTEM:DIRECTORY */
  }
  V.run.run([spec],[],'RUN '+spec); /* any other image: what RUN says of it */
  return true;
}
function symLine(name,y){
  var v=y.v,n=v>>>0;
  return '  '+up(name)+' '+(y.g?'==':'=')+' '+(typeof v==='number'?v+'   Hex = '+n.toString(16).toUpperCase().padStart(8,'0')+'  Octal = '+n.toString(8).padStart(11,'0'):'"'+v+'"'); /* a quote in it shown as it is: TEST = "this is a "test" string" (VMS 5.0 DCL Dictionary, :=) */
}
function showSymbol(name,q,raw){
  var which=has(q,'global')?'global':has(q,'local')?'local':null;stOk(0,'keep'); /* $STATUS as it was, found or not; /ALL: %X00030001 (VAX/VMS V4.6, r7-vms/vax/f16b.txt) */
  if(has(q,'all')){ST.msgs=[];stOk(0x30001);var T=SYM[which||'local'];if(which==='global')T=Object.assign({$RESTART:'FALSE',$SEVERITY:lookupSym('$SEVERITY','global').v,$STATUS:lookupSym('$STATUS','global').v},T);say(Object.keys(T).sort().map(function(k){return symLine(k,{v:T[k],g:which==='global'})}));return}
  if(!name){need(raw,'_Symbol: ');return}
  var y=lookupSym(name,which);
  if(!y){err('%DCL-W-UNDSYM, undefined symbol - check validity and spelling');return} /* SHOW SYMBOL names no symbol after it, as VAX/VMS V4.6 does */
  P.typeLine(symLine(name,y));
}
function quals(raw){ /* the qualifiers typed, what is in quotes left out */
  var q=[];
  raw.replace(/"(?:[^"]|"")*"/g,' ').trim().split(/\s+/).forEach(function(w){q=q.concat(slashes(w))});
  return q;
}
/* Command procedures (@FILE). DCL reads the file a command at a time, as it runs it. A line that begins with $ (blanks before it
   are passed over) is a command; one that ends in - outside quotes (a comment may follow) goes on in the next line. LABEL: at the
   start of a command goes into the procedure's own table as DCL passes it, or as GOTO looks ahead for a label it has not seen; a
   later label of the same name takes the place of the earlier one, and a label not found ends the procedure (%DCL-W-USGOTO).
   ON WARNING, ERROR or SEVERE_ERROR THEN command says what a command that fails so badly does (ON ERROR THEN EXIT to begin with);
   once its command has run, it is ON ERROR THEN EXIT again; SET NOON stops the checks. EXIT ends the procedure, STOP every level.
   P1-P8 and local symbols are the level's own. CTRL/Y (or CTRL/C) stops it at the interactive level: CONTINUE goes on, a
   command DCL does itself leaves it waiting, and one that runs an image, or STOP, ends it; ON CONTROL_Y THEN command runs the
   command in it instead; after SET NOCONTROL=Y it is echoed and nothing stops (VAX/VMS V4.6, r7-vms/vax/f16a.txt, f16b.txt) */
var FR=[],RUN=false,SUSP=false,VERIFY=false,TICKS=0,CYPEND=false,YPEND=false,NOCTLY=false,TOPLOCAL=null;
function inProc(){return FR.length>0&&!SUSP||P.inScript()}
function procTop(){return FR.length&&!SUSP?FR[FR.length-1]:null}
function codeEnd(t){ /* where a line's command ends: at a ! outside quotes, or its end */
  var q=false;for(var i=0;i<t.length;i++){var c=t.charAt(i);if(c==='"')q=!q;else if(c==='!'&&!q)return i}return t.length;
}
function contLine(t){var c=t.slice(0,codeEnd(t)).replace(/\s+$/,'');return c.slice(-1)==='-'?c.slice(0,-1):null} /* the line without its -, or null */
function cmdAt(fr,i){ /* the command that starts at line i: {R: its lines, label, data: no $, at, next}. A line with no $ is a command
                        too, when DCL itself reads it (VAX/VMS V4.6: WRITE SYS$OUTPUT "NO DOLLAR" runs, r7-vms/vax/f16a.txt) */
  var L=fr.L,R=[String(L[i])],j=i+1,data=!/^\s*\$/.test(R[0]);
  while(contLine(R[R.length-1])!==null&&j<L.length)R.push(String(L[j++])); /* the next line as it is, a $ in it too: "X", - then $ "Y" is UNDSYM \$\ */
  var lm=data?null:/^\s*\$\s*([A-Za-z0-9_$]+)\s*:(?![=:])/.exec(R[0]);
  if(lm)fr.lab[up(lm[1])]=i;
  if(j>fr.hi)fr.hi=j;
  return {R:R,label:lm?up(lm[1]):null,data:data,at:i,next:j};
}
function cmdText(R,data){ /* the command in a procedure's lines: the $ and a label off, the lines joined where they end in - (the last one's - is dropped) */
  var t=data?R[0]:R[0].replace(/^\s*\$/,''),c;
  for(var k=1;k<R.length;k++)t=((c=contLine(t))===null?t:c)+R[k];
  if((c=contLine(t))!==null)t=c;
  return data?t:t.replace(/^\s*([A-Za-z0-9_$]+)\s*:(?![=:])/,'');
}
function jump(fr,name){ /* GOTO: a label seen, or the next one ahead of all those read so far */
  if(P.has(fr.lab,name)){fr.pc=fr.lab[name];return true}
  for(var i=fr.hi;i<fr.L.length;){var c=cmdAt(fr,i);if(c.label===name){fr.pc=i;return true}i=c.next}
  return false;
}
function procParams(s){ /* @FILE's parameters: blanks between them; capitals outside quotes, "" in quotes a quote */
  var A=[],cur=null,q=false;
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c==='"'){if(q&&s.charAt(i+1)==='"'){cur+='"';i++;continue}q=!q;cur=cur||'';continue}
    if(!q&&/\s/.test(c)){if(cur!==null&&cur!=="''")A.push(cur);cur=null;continue} /* '' alone: nothing (unverified) */
    cur=(cur||'')+(q?c:c.toUpperCase());
  }
  if(cur!==null&&cur!=="''")A.push(cur);
  return A;
}
function procStart(text,spec,params){ /* a new level, run from here (the engine's queue) */
  if(SUSP)procAbort(); /* another procedure at the interactive level: the one waiting there ends (unverified) */
  var fr={L:text,pc:0,hi:0,lab:{},spec:spec,local:{},on:null,noon:false,cy:null,wait:false,go:null,exit:false};
  for(var i=1;i<=8;i++)fr.local['P'+i]=params[i-1]===undefined?'':params[i-1];
  if(!FR.length)TOPLOCAL=SYM.local;else FR[FR.length-1].local=SYM.local;
  FR.push(fr);SYM.local=fr.local;
  if(!RUN){RUN=true;P.queue(tick)}
}
function procEnd(fr,eof){ /* a level ends: back to the one that ran it, which then looks at $STATUS as after any command; but a warning
                             a procedure ends with at the end of its file is not one for the caller's ON WARNING, an error is (VAX/VMS V4.6, r7-vms/vax/f16b.txt) */
  var i=FR.indexOf(fr);if(i<0)return;
  FR.splice(i);userGone(); /* its user-mode names go with it (VAX/VMS V4.6, r7-vms/vax/g1c.txt) */
  SYM.local=FR.length?FR[FR.length-1].local:TOPLOCAL||SYM.local;
  if(!FR.length){RUN=false;SUSP=false;return false}
  var up1=FR[FR.length-1];
  if(up1.wait){up1.wait=false;return check(up1,!(eof&&ST.v!==null&&!(ST.v&7)))}
  return false;
}
function procAbort(){FR=[];RUN=false;SUSP=false;CYPEND=YPEND=false;ST.susp=false;if(TOPLOCAL)SYM.local=TOPLOCAL} /* every level ends at once */
function stEnd(){var n=!!(ST.msgs&&ST.cur!==null);if(n)ST.v=stFrom(ST.msgs,ST.cur);ST.msgs=null;return n} /* the command is over: its value is $STATUS now. True: it gave one (not GOTO, SHOW SYMBOL ...) */
function tick(){ /* the next command of the innermost level */
  var fr=procTop();
  if(!fr){if(!SUSP)RUN=false;return}
  if(++TICKS%32===0)P.queue(function(){return P.sleep(0)}); /* the page goes on (and CTRL/Y reaches a loop) */
  if(YPEND){YPEND=false;SUSP=true;RUN=false;return} /* CTRL/Y: DCL waits at the interactive level */
  if(CYPEND&&fr.cy){CYPEND=false;doCmd(fr,fr.cy);return} /* ON CONTROL_Y: its command, at this level */
  CYPEND=false;
  if(fr.go!==null||fr.exit){if(!check(fr,false))P.queue(tick);return} /* a GOTO or EXIT CTRL/Y came in after, and CONTINUE */
  if(fr.pc>=fr.L.length){if(!procEnd(fr,true))P.queue(tick);return} /* the end of the file: as EXIT, $STATUS the last command's */
  var c=cmdAt(fr,fr.pc);fr.pc=c.next;
  if(/^\s*(!.*)?$/.test(cmdText(c.R,c.data))){if(VERIFY)c.R.forEach(function(l){P.typeLine(l)});P.queue(tick);return} /* a comment, or a label alone: no command */
  stStart();
  var src=c.R.join('\n'),s=src.indexOf("'")>=0?substitute(src):src; /* 'NAME's first: SET VERIFY shows the line with them put in */
  if(s===null){P.queue(function(){after(fr)});return}
  var R=s.split('\n');
  if(VERIFY)R.forEach(function(l){P.typeLine(l)}); /* each line as the file has it, label and all (VAX/VMS V4.6) */
  var t=cmdText(R,c.data);
  if(/^\s*\$(\s|$)/.test(t)){err('%DCL-W-IVVERB, unrecognized command verb - check validity and spelling',' \\$\\');P.queue(function(){after(fr)});return} /* $ $ WRITE ... (VAX/VMS V4.6) */
  P.exec(DONE+t);P.queue(function(){after(fr)});
}
function doCmd(fr,text){P.exec(text);P.queue(function(){after(fr)})}
function after(fr){
  var fresh=stEnd();
  if(FR.indexOf(fr)<0||SUSP){P.queue(tick);return} /* STOP, or CTRL/Y */
  if(procTop()!==fr){fr.wait=true;P.queue(tick);return} /* an @ in it: a level of its own runs first */
  if(!check(fr,fresh))P.queue(tick);
}
var SEVRANK=[1,0,2,0,3,0,0,0]; /* W, S, E, I, F: how bad each is */
function check(fr,fresh){ /* after a command (or a level it ran): GOTO, EXIT, then the ON action $STATUS calls for, if the command gave it
                            (after ON SEVERE THEN CONTINUE the F it kept does not EXIT, VAX/VMS V4.6). True: what comes next is queued */
  if(fr.exit){fr.exit=false;return procEnd(fr)}
  if(fr.go!==null){
    var g=fr.go;fr.go=null;
    if(jump(fr,g))return false;
    P.typeLine('%DCL-W-USGOTO, target of GOTO not found - check spelling and presence of label','err');ST.v=(CLI.USGOTO|0x10000000)>>>0;
    return procEnd(fr);
  }
  if(fr.noon||ST.v===null||!fresh)return false;
  var r=SEVRANK[ST.v&7],need=fr.on?fr.on.rank:2;
  if(!r||r<need)return false;
  if(!fr.on){ST.v=(ST.v|0x10000000)>>>0;return procEnd(fr)} /* ON ERROR THEN EXIT */
  var a=fr.on.cmd;fr.on=null;
  doCmd(fr,a);
  return true;
}
/* a command at the interactive level while a procedure waits there after CTRL/Y: one that runs an image ends it (DIRECTORY, VAX/VMS
   V4.6); those DCL does itself (WRITE, SHOW SYMBOL, an assignment) leave it waiting. Which SET and SHOW are DCL's own: the DCL
   Concepts manual's list (unverified beyond DIRECTORY and SHOW SYMBOL) */
var IMAGEVERBS=/^(directory|type|copy|rename|delete|initialize|dismount|purge|create|edit|run|print|search|append|differences|phone|mail|connect|disconnect|dump|analyze)$/;
function imageVerb(n,a,q){ /* (VAX/VMS V4.6, as the user-mode names they delete show: SHOW QUOTA and SET PROTECTION/DEFAULT are DCL's too, r7-vms/vax/g1c.txt) */
  var w=(a[0]||'').toLowerCase().split('=')[0];
  if(n==='show'){var k=showKey(w);if(!k||typeof k==='string')return false;return !/^(default|time|daytime|status|symbol|translation|quota)$/.test(k[0])} /* a keyword DCL refuses runs nothing */
  if(n==='set')return !(abbr(w,'default',3)||abbr(w,'prompt',3)||abbr(w,'verify',2)||abbr(w,'noverify',4)||w==='on'||w==='noon'||abbr(w,'symbol',3)||abbr(w,'control',3)||abbr(w,'protection',4)&&has(q||[],'default'));
  return IMAGEVERBS.test(n);
}
/* user-mode logical names (DEFINE/USER_MODE) last while the next image runs: when it is done they are deleted, and so are those
   a command procedure defined when it ends; a command DCL does itself leaves them (VAX/VMS V4.6, r7-vms/vax/g1c.txt) */
/* DEFINE/USER_MODE SYS$OUTPUT file: DCL's own commands still type on the terminal (SHOW TIME, SHOW SYMBOL), F$TRNLNM gives the
   file's name, and WRITE SYS$OUTPUT is UNDFIL; the next image writes a new version of the file. Each message (DCL's own,
   UNDFIL among them, and an image's, but DIRECTORY's) also goes into a file DCL opens for them: a new version of the file the
   name gives (type LOG if none is given), made at the first message and kept open: while the name gives that file again (after
   an image, or DEASSIGN and DEFINE) the messages are added to it; a name for another file gets a new one. A user-mode SYS$ERROR
   for a file gets its own so; with both names files the terminal shows nothing (VAX/VMS V4.6, r7-vms/vax/g1c.txt, g2va.txt,
   g2ve.txt, g3vb.txt, g3vc.txt; LOG inferred: of Z9.LIS and Z9.LOG, DIRECTORY's is LIS) */
function userFile(n,typ){ /* the file a user-mode name (SYS$OUTPUT, SYS$ERROR) gives, as typed in it, or null */
  var X=lnmX('process'),x=X[n],v=LNM.process[n];
  if(!x||x.mode!=='USER'||x.v!==v)return null;
  var S=parse(v);if(!S.dot){S.typ=typ||'lis';S.dot=true}
  if(S.kind!=='disk'||S.bad||/^_?(TXA\d|TT)$/.test(String(lnm(v)||'').replace(/:$/,'')))return null;
  return {v:up(v),S:S};
}
function userOut(){return !!userFile('SYS$OUTPUT')}
var MSGF={},MSGLAST=false,MSGBUSY=false,MSGVERB=null;
function msgFile(t){ /* a line typed: a message's (or the lines after its first) into the files DCL has for them; true: not on the terminal */
  if(MSGBUSY)return false;
  if(typeof t==='function'){MSGLAST=false;return false} /* a line made as it is shown (MAIL's broadcast, its BEL): no message, and not made twice */
  var s=String(t),first=/^%[A-Z$]+-[SIWEF]-[A-Z0-9$_]+,/.test(s);
  if(!first&&!(MSGLAST&&/^(-[A-Z$]+-[SIWEF]-[A-Z0-9$_]+,| \\)/.test(s))){MSGLAST=false;return false}
  MSGLAST=true;MSGBUSY=true;
  var files=0;
  ['SYS$OUTPUT','SYS$ERROR'].forEach(function(n){
    var u=userFile(n,'log');if(!u)return;
    files++;
    if(n==='SYS$ERROR'&&files===2&&MSGF['SYS$OUTPUT']&&MSGF['SYS$OUTPUT'].v===u.v&&MSGVERB!=='directory')return; /* both the same file: in it once (VAX/VMS V4.6, g3vd.txt) */
    if(n==='SYS$OUTPUT'&&MSGVERB==='directory')return; /* DIRECTORY's go to SYS$ERROR only (VAX/VMS V4.6, g3vc.txt) */
    var f=MSGF[n],nd=f&&P.find(f.path,true);
    if(f&&f.v===u.v&&nd){nd.body=(P.body(nd)||[]).concat([s]);return}
    var S=u.S,dir=folder(S.abs);if(!dir||!S.name||!P.canWrite((S.abs==='/'?'':S.abs)+'/'+S.name+'.'+S.typ))return; /* one that cannot be made: nothing said (VAX/VMS V4.6, g3vc.txt) */
    var v=writeNew(S,[s]);if(v)MSGF[n]={v:u.v,path:(S.abs==='/'?'':S.abs)+'/'+S.name+'.'+S.typ+';'+v};
  });
  MSGBUSY=false;
  return files===2;
}
function userGone(){TABLES.forEach(function(t){var X=lnmX(t);Object.keys(LNM[t]).forEach(function(n){var x=X[n];if(x&&x.v===LNM[t][n]&&x.mode==='USER')lnmDrop(t,n)})})}
function lnmDrop(t,n){ /* a user-mode name gone: the one of an inner mode it stood over, if any, is seen again */
  var X=lnmX(t),u=X[n]&&X[n].under;
  if(u){LNM[t][n]=u.v;if(u.vals)X[n]=u;else delete X[n]}else{delete LNM[t][n];delete X[n]}
}
/* /OUTPUT=file: what a command types goes into the file, a new version of it (file type LIS), and its messages still to the
   terminal. /OUTPUT alone, =TT: or =SYS$OUTPUT: the terminal; =NL: and /NOOUTPUT: nowhere; =LPA0: a print job. DIRECTORY,
   SEARCH, HELP and SHOW make the file even with nothing in it, TYPE only once it has a file to type; DIFFERENCES/OUTPUT alone
   writes the first file's name with type DIF. A file that cannot be made is the utility's OPENOUT, and nothing is done. An
   image run while SYS$OUTPUT is a user-mode name for a file writes there too. SHOW TIME, DEFAULT and STATUS take no qualifier
   (NOQUAL); COPY, PRINT, MAIL, SHOW SYMBOL and the like have no /OUTPUT. DIFFERENCES names the file in its last lines,
   /OUTPUT=DUA0:[GUEST]D1.LIS;1 (VAX/VMS V4.6, r7-vms/vax/g1b.txt, g1b.lpt, g1c.txt) */
var OUTTO=null,OUTNAME=null,OUTV={directory:'DIRECT',type:'TYPE',search:'SEARCH',differences:'DIFF',show:'SHOW',help:'HELP',dump:'DUMP'};
function outSpec(q){ /* the /OUTPUT typed: undefined (none, or no value), false (/NOOUTPUT), or the file */
  var r;q.forEach(function(x){var i=x.indexOf('='),k=(i<0?x:x.slice(0,i)).toLowerCase();if(k.length>=3&&'output'.indexOf(k)===0)r=i<0?undefined:x.slice(i+1);else if(k.length>=5&&'nooutput'.indexOf(k)===0)r=false});
  return r;
}
function outWhere(vn,a,q,image){ /* where a command's output goes: undefined (the terminal), null (it could not be opened: said), or {none}, {lp}, {S, always} */
  var o=OUTV[vn]&&(vn!=='show'||(function(){var k=showKey((a[0]||'').toLowerCase().split('=')[0]);return k&&typeof k!=='string'&&k[2]&&k[2].indexOf('output')>=0})())?outSpec(q):undefined;
  if(o===undefined&&(vn==='differences'||vn==='dump')&&q.some(function(x){var k=x.split('=')[0];return k.length>=3&&'output'.indexOf(k)===0})&&a[0])o=parse(list([a[0]])[0]).name+(vn==='dump'?'.dmp':'.dif'); /* A.DIF, A.DMP */
  var byName=false;if(o===undefined&&image&&OUTV[vn]){var x=lnmX('process')['SYS$OUTPUT'];if(x&&x.mode==='USER'&&x.v===LNM.process['SYS$OUTPUT']){o=x.v;byName=true}}
  if(o===false)return {none:true};
  if(o===undefined||o==='')return undefined;
  var S=parse(o);
  if(!S.dot){S.typ='lis';S.dot=true}
  if(S.kind==='tt'||/^_?(TXA\d|TT)$/.test(String(lnm(o)||'').replace(/:$/,'')))return undefined; /* the terminal, by any name */
  if(S.kind==='nl')return {none:true};
  if(S.kind==='lp')return {lp:true,name:up(S.name||(/^(type|differences|dump)$/.test(vn)&&a[0]?parse(list([a[0]])[0]).name:vn==='directory'?'DIRECTORY':up(vn)))};
  var fac=OUTV[vn]||'DIRECT',bad=S.dirx||S.bad?[S.bad]:!folder(S.abs)?['-RMS-E-DNF, directory not found',vn==='help'?'-NONAME-W-NOMSG, Message number 00000000':'-SYSTEM-W-NOSUCHFILE, no such file']:!S.name?['-RMS-F-FNM, error in file name']:null;
  if(!bad&&!P.canWrite((S.abs==='/'?'':S.abs)+'/'+S.name+'.'+S.typ))bad=[PRV];
  if(!bad&&S.ver&&S.ver!=='*'&&P.find((S.abs==='/'?'':S.abs)+'/'+S.name+'.'+S.typ+';'+(+S.ver),true))bad=['-RMS-E-FEX, file already exists, not superseded']; /* /OUTPUT=A.TXT;1 with A.TXT;1 there: not written over (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
  if(bad){err.apply(null,['%'+fac+'-'+(vn==='search'?'E':'F')+'-OPENOUT, error opening '+(S.dirx||fullSpec(Object.assign({},S,{ver:S.ver||''})))+' as output'].concat(bad));return null} /* SEARCH's an error, the others' fatal; HELP's second line for no such directory its NOMSG (VAX/VMS V4.6, r7-vms/vax/g2va.txt) */
  return {S:S,always:vn!=='type'&&vn!=='differences',user:byName?up(o):null,name:fullSpec(Object.assign({},S,{ver:String(S.ver&&S.ver!=='*'?S.ver:nextVersion(folder(S.abs),S))}))};
}
function outPut(o,L){ /* the lines, where /OUTPUT sends them */
  if(o.none)return;
  if(o.lp){lpSpool(o.name,L);return}
  if(o.path&&P.find(o.path,true))P.writeFile(o.path,L,false);
  else if(L.length||o.always){var v=writeNew(o.S,L);if(v)o.path=(o.S.abs==='/'?'':o.S.abs)+'/'+o.S.name+'.'+o.S.typ+';'+v}
  if(o.user&&o.path)MSGF['SYS$OUTPUT']={v:o.user,path:o.path}; /* the file an image wrote for a user-mode SYS$OUTPUT: DCL's messages go on into it (VAX/VMS V4.6, g3vd.txt) */
}
function outMade(o){ /* DIRECTORY, SEARCH, HELP, SHOW and DUMP make their file before they start, so DIRECTORY lists it, empty
  (VAX/VMS V4.6: Y1.LIS;2 0 in the list written into it, r7-vms/vax/g3vb.txt, g3vc.txt) */
  if(!o||!o.S||!o.always)return;
  var v=String(o.S.ver&&o.S.ver!=='*'?o.S.ver:nextVersion(folder(o.S.abs),o.S)),p=(o.S.abs==='/'?'':o.S.abs)+'/'+o.S.name+'.'+o.S.typ+';'+v;
  if(!P.find(p,true)&&P.writeFile(p,[],false))o.path=p;
}
/* DUMP file: the file's blocks as they are on the disk, or with /RECORDS its records, in hexadecimal longwords (/BYTE, /WORD;
   /DECIMAL, /OCTAL), each row its bytes read from the right, then as characters (others a dot) and the offset; as many bytes a
   row as fit in 80 columns on the terminal, in 132 in a file (/OUTPUT, alone the input's name with type DMP; /PRINTER, a job
   of that name). Each block on a page of its own, records sixty lines a page, under "Dump of file" and the file's ID; the page's
   form feed is on the terminal the blank lines that bring the next page (here eight: the terminal's own count unverified).
   Text files are RMS's variable-length records, each with its length in a word before it (and a print-control word after that
   for the VFC ones DCL writes), padded to a word, the last block's records ended by %XFFFF and the rest of it 0; a directory its
   entries in name order, each with its version limit and each version's file ID; images and other binary files their blocks.
   An empty file dumps nothing; a wildcard the first file found; a list is not taken (NOLIST). /HEADER first formats the file
   header (its LBN and checksum here made up, unverified). As VAX/VMS V4.6 gives them (r7-vms/vax/g1b.txt, g2vb.txt, g2vc.txt) */
var DUMPQ=['allocated','ascii','blocks','byte','decimal','file_header','formatted','header','hexadecimal','longword','number','octal','output','printer','records','word'];
function addTo(A,B){for(var i=0;i<B.length;i++)A.push(B[i]);return A} /* B's items onto the end of A, in place (concat in a loop is quadratic) */
function rmsLayout(e){ /* {B: the bytes, to the end of the last block; R: the records (null: the blocks are), eof, ffb, longest} */
  var n=e.node,B=[],R=[],T;
  if(n.type==='d'){
    var G={};entries(n).forEach(function(x){var k=up(x.name+'.'+x.typ);(G[k]=G[k]||[]).push(x)});
    var blk=[];
    Object.keys(G).sort().forEach(function(k){
      var nm=bytes(k);if(nm.length&1)nm.push(0);
      var r=[0,0,0xFF,0x7F,0,k.length].concat(nm);
      G[k].sort(function(a,b){return b.ver-a.ver}).forEach(function(x){var f=fidOf(x.node).match(/\d+/g);r.push(x.ver&255,x.ver>>8,f[0]&255,(f[0]>>8)&255,f[1]&255,(f[1]>>8)&255,0,0)});
      r[0]=(r.length-2)&255;r[1]=(r.length-2)>>8;
      if(blk.length+r.length+2>512){blk.push(0xFF,0xFF);while(blk.length<512)blk.push(0);addTo(B,blk);blk=[]}
      addTo(blk,r);
    });
    blk.push(0xFF,0xFF);while(blk.length<512)blk.push(0);addTo(B,blk);
    return {B:B,R:null,used:B.length/512,eof:B.length/512+1,ffb:0,longest:512};
  }
  var MM=n.bin&&e.typ==='mai'&&(P.vmsMailbox.parse(n)||(Array.isArray(n.body)&&!n.body.length?[]:null)); /* (its messages all deleted: the buckets empty) */
  if(MM){B=mailLayout(MM);return {B:B,R:null,used:B.length/512,eof:B.length/512+1,ffb:0,longest:0,idx:{bks:5,mrs:2048,deq:15,map:7,pieces:true}}} /* a mail file: indexed (mailLayout) */
  if(n.bin&&P.pathOf(n).replace(/;\d+$/,'')==='/sys0/sysexe/sysuaf.dat'&&(!P.vmsBlocks||realBlock(e,0))){ /* SYSUAF.DAT as installed: indexed (VAX/VMS V4.6, r7-vms/vax/g3ve.txt); blocks.js not loaded yet: the report and FDL need only this layout, not its blocks (g4v1.txt) */
    var ku=vblocks(n);for(var iu=0;iu<ku;iu++)B.push.apply(B,record(e,iu));return {B:B,R:null,used:ku,eof:ku+1,ffb:0,longest:0,idx:{bks:3,mrs:1412,deq:3,map:2,uaf:true}}}
  if(n.bin){var k=vblocks(n);for(var i=0;i<k;i++)B.push.apply(B,record(e,i));return {B:B,R:null,used:k,eof:k+1,ffb:0,longest:512,fixed:true}} /* EOF in the block after the last, at byte 0 (VAX/VMS V4.6: TYPE.EXE's End-of-File VBN 56, EDT.EXE's End of file block 6, r7-vms/vax/g2ve.txt, g3vb.txt) */
  var longest=0;
  P.text(n).forEach(function(l){
    var d=bytes(String(l)),h=n.vfc?[1,0x8D]:[],m=d.length+h.length;
    longest=Math.max(longest,d.length);R.push(d);
    B.push(m&255,m>>8);addTo(addTo(B,h),d);if(m&1)B.push(0);
  });
  T=B.length;
  if(T%512)B.push(0xFF,0xFF);
  while(B.length%512)B.push(0);
  return {B:B,R:R,used:Math.ceil(T/512),eof:Math.floor(T/512)+1,ffb:T%512,longest:longest,vfc:!!n.vfc};
}
function hexN(v,w){return (v>>>0).toString(16).toUpperCase().padStart(w,'0')}
function dumpRows(D,off,o){ /* the rows for D's bytes; off: the first one's offset; o: {unit 1 2 4, radix, width} */
  var u=o.unit,dig=o.radix===16?2*u:o.radix===8?[3,6,11][u>>1]:[3,5,10][u>>1],fw=dig+1,ow=6,L=[],per=32;
  while(per>8&&(per/u)*fw+1+per+1+ow>o.width)per/=2;
  for(var i=0;i<D.length;i+=per){
    var row=D.slice(i,i+per),s='';
    for(var k=per/u-1;k>=0;k--){
      var have=row.length-k*u,v=0;
      if(have<=0){s+=' '.repeat(fw);continue}
      if(o.radix===16){var t='';for(var b=u-1;b>=0;b--)t+=b<have?hexN(row[k*u+b],2):'  ';s+=' '+t;continue}
      for(var b2=u-1;b2>=0;b2--)v=v*256+(row[k*u+b2]||0);
      s+=' '+(o.radix===8?v.toString(8).padStart(dig,'0'):String(v).padStart(dig));
    }
    var asc='';for(var c=0;c<per;c++){var x=row[c];asc+=x!==undefined&&(x>=32&&x<127||x>=161&&x<255)?String.fromCharCode(x):'.'}
    var at=off+i;
    L.push(s+' '+asc+' '+(o.radix===16?hexN(at,6):o.radix===8?at.toString(8).padStart(6,'0'):String(at).padStart(6)));
  }
  return L;
}
function rangeOpt(v){ /* START:n, END:n, COUNT:n, with or without the parentheses */
  var r={};String(v||'').replace(/[()]/g,'').split(',').forEach(function(x){var m=/^\s*(start|end|count)\s*[:=]\s*(\d+)/i.exec(x);if(m)r[m[1].toLowerCase()]=+m[2]});
  return r;
}
function dumpFile(e,S,q,file){
  var X=rmsLayout(e),n=e.node,spec=dirName(S.abs,S.dev)+show(e),fid=fidOf(n),blocks=X.B.length/512,alq=n.type==='d'?blocks+(blocks&1):blocks+(blocks&1);
  var o={unit:has(q,'byte')?1:has(q,'word')?2:4,radix:has(q,'decimal')?10:has(q,'octal')?8:16,width:file?132:80},num=qval(q,'number'),cont=num!==null,base=cont?parseInt(num,10)||0:0;
  var L=[],used=0,head=['Dump of file '+spec+' on '+absTime(now()),'File ID '+fid+'   End of file block '+X.used+' / Allocated '+alq];
  function page(){L.push(file?'\f':null);L.push.apply(L,head);used=2}
  if(has(q,'header'))headerPage();
  var RR=X.R||(X.fixed&&has(q,'records')?Array.from({length:X.used},function(x,k){return X.B.slice(k*512,k*512+512)}):null); /* an image's records: its 512-byte blocks (VAX/VMS V4.6, r7-vms/vax/g5v1.txt) */
  if(has(q,'records')&&RR){
    var r=rangeOpt(qval(q,'records')),a=(r.start||1),z=r.count?a+r.count-1:r.end||RR.length;
    for(var i=a;i<=Math.min(z,RR.length);i++){
      var d=RR[i-1],rows=dumpRows(d,cont?base:0,o);if(cont)base+=d.length;
      if(!L.length||used>55)page();
      L.push('','Record number '+i+' ('+hexN(i,8)+'), '+d.length+' ('+hexN(d.length,4)+') byte'+(d.length===1?'':'s'),'');used+=3;
      rows.forEach(function(x){if(used>=60){page();L.push('');used++}L.push(x);used++});
    }
  }else{
    var r2=rangeOpt(qval(q,'blocks')),last=has(q,'allocated')?alq:Math.min(X.used,blocks),b0=r2.start||1,b1=r2.count?b0+r2.count-1:r2.end||last;
    for(var b=b0;b<=Math.min(b1,last);b++){
      var blk=b<=blocks?X.B.slice((b-1)*512,b*512):new Array(512).fill(0);
      page();L.push('','Virtual block number '+b+' ('+hexN(b,8)+'), 512 (0200) bytes','');
      L.push.apply(L,dumpRows(blk,cont?base:0,o));if(cont)base+=512;
    }
  }
  function headerPage(){ /* the file header, formatted (DUMP/HEADER, as VAX/VMS V4.6 shows A.TXT's) */
    var F=fatOf(e,folder(P.pathOf(n).replace(/\/[^\/]*$/,'')||'/')),pc=String(n.vprot||(e.typ==='mai'?'(S:RW,O:RW,G,W)':n.owner==='system'?'(S:RWED,O:RWED,G:RWED,W:RE)':'(S:RWED,O:RWED,G:RE,W)')).replace(/[()]/g,'').split(',').map(function(x){return x.charAt(0)+':'+x.slice(2)}).join(', ');
    function f(l,v){return ('    '+l).padEnd(42)+v}
    var h=P.hash(spec,1<<30);
    page();L.push('','                             File Header','','Header area',f('Identification area offset:',40),f('Map area offset:',100),f('Access control area offset:',255),
      f('Reserved area offset:',255),f('Extension segment number:',0),f('Structure level and version:','2, 1'),f('File identification:',fid),f('Extension file identification:','(0,0,0)'),
      '    VAX-11 RMS attributes',f('    Record type:',X.fixed?'Fixed':X.vfc?'Variable with fixed control':'Variable'),f('    File organization:',X.idx?'Indexed':'Sequential'),
      f('    Record attributes:',X.fixed||X.idx||n.type==='d'?'<none specified>':X.vfc?'Print file carriage control':'Implied carriage control'),f('    Record size:',X.longest),f('    Highest block:',alq),
      f('    End of file block:',X.eof),f('    End of file byte:',X.ffb),f('    Bucket size:',X.idx?X.idx.bks:0),f('    Fixed control area size:',X.vfc?2:0),f('    Maximum record size:',X.fixed?512:X.idx?X.idx.mrs:0),
      f('    Default extension size:',X.idx?X.idx.deq:0),f('    Global buffer count:',0),f('    Directory version limit:',0),f('File characteristics:',F.CBT==='TRUE'?'Contiguous best try':'<none specified>'),f('Map area words in use:',X.idx?X.idx.map:2),
      f('Access mode:',0),f('File owner UIC:',F.UIC),f('File protection:',pc),f('Back link file identification:',F.DID),f('Journal control flags:','<none specified>'),
      f('Active recovery units:','None'),f('Highest block written:',X.fixed||X.idx?alq:X.ffb),'','Identification area',f('File name:',show(e).padEnd(38)),f('Revision number:',1),
      f('Creation date:',absTime(n.date||P.systemDate)),f('Revision date:',absTime(n.date||P.systemDate)),f('Expiration date:','<none specified>'),f('Backup date:','<none specified>'),
      '','Map area','    Retrieval pointers');
    L.push.apply(L,X.idx&&X.idx.pieces?[ /* a mail file in three pieces, the second placed (VAX/VMS V4.6, r7-vms/vax/g3vb.txt) */
        '        Count:'+String(4).padStart(11)+'        LBN:'+String(20000+h%90000).padStart(11),'        Placement control:  Specific LBN',
        '        Count:'+String(alq-8).padStart(11)+'        LBN:'+String(110000+h%90000).padStart(11),'        Count:'+String(4).padStart(11)+'        LBN:'+String(200000+h%9000).padStart(11)]:
      ['        Count:'+String(alq).padStart(11)+'        LBN:'+String(20000+h%90000).padStart(11)]);
    L.push('',f('Checksum:',h%65536).slice(4));
  }
  return L;
}
function dumpOut(L,file){ /* on the terminal a form feed is blank lines */
  var O=[];L.forEach(function(l){if(l===null)O.push('','','','','','','','');else O.push(l)});return O;
}
verb('dump',2,function(a,q,raw){
  if(!a.length){need(raw,'_File: ');return}
  if(a.length>1){maxParm(a[1]);return}
  if(a[0].indexOf(',')>=0){var p=a[0].split(',');err('%DCL-W-NOLIST, list of parameter values not allowed - check use of comma (,)',' \\'+up(p[0]+','+p[1].charAt(0))+'\\');return}
  if(has(q,'blocks')&&has(q,'records')){err('%DCL-W-CONFLICT, illegal combination of command elements - check documentation',' \\RECORDS\\');return}
  var S=parse(a[0]);
  if(S.kind==='tt'){ /* each line typed a block, till CTRL/Z (VAX/VMS V4.6, r7-vms/vax/g2vb.txt, g2ve.txt) */
    var t0=absTime(now()),bn=0,o0={unit:has(q,'byte')?1:has(q,'word')?2:4,radix:has(q,'decimal')?10:has(q,'octal')?8:16,width:80};
    readTT(function(l){var d=bytes(String(l));bn++;say(dumpOut([null,'Dump of device '+(up(a[0]).match(/^[^:]*:/)||['TT:'])[0]+' on '+t0,'','Block number '+bn+' ('+hexN(bn,8)+'), '+d.length+' ('+hexN(d.length,4)+') byte'+(d.length===1?'':'s'),''].concat(dumpRows(d,0,o0),[''])))});
    return;
  }
  if(S.kind==='lp'||S.kind==='nl'){err('%DUMP-E-OPENIN, error opening '+fullSpec(S)+' as input',FNF);return} /* unverified */
  if(S.bad){err('%DUMP-E-OPENIN, error opening '+inSpec(S)+' as input',S.bad);return}
  if(mfdShut(S)){err('%DUMP-E-OPENIN, error opening '+fullSpec(S)+' as input',PRV);return}
  var dir=folder(S.abs),e=dir?versions(matches(S,dir),S)[0]:null;
  if(!e){err('%DUMP-E-OPENIN, error opening '+fullSpec(S)+' as input',dir?FNF:'-RMS-E-DNF, directory not found');return}
  if(e.node.prot&&!rootish()){err('%DUMP-E-OPENIN, error opening '+dirName(S.abs,S.dev)+show(e)+' as input',PRV);return} /* SYSUAF.DAT: SYSTEM's and FIELD's to read (S:RWE), its blocks as installed (VAX/VMS V4.6, r7-vms/vax/g3vb.txt MARK UAF) */
  (e.node.bin?needBlocks:function(f){f()})(function(){
    var L=dumpFile(e,S,q,!!OUTTO||has(q,'printer'));
    if(has(q,'printer')){lpSpool(up(e.name),L.map(function(l){return l===null?'\f':l}));return} /* a file NAME.DMP, queued and printed (here at once, and gone) */
    say(OUTTO?L.map(function(l){return l===null?'\f':l}):dumpOut(L));
  },e);
},DUMPQ);
/* ANALYZE: /RMS_FILE's check of a file (/STATISTICS and /SUMMARY say the same of a sequential file, under their own titles),
   on the terminal, into a file with /OUTPUT=file (then only ANLRMS-I-ERRORS), or as FDL into NAME.FDL; /INTERACTIVE shows the
   file header and asks ANALYZE>. ANALYZE alone is /OBJECT: a text file's records are each an invalid object record. /IMAGE of
   a file not an image says so. /DISK_STRUCTURE, /ERROR_LOG, /SYSTEM, /CRASH_DUMP, /MEDIA and /PROCESS_DUMP need privileges or
   files the guest has not. As VAX/VMS V4.6 gives them (r7-vms/vax/g1b.txt, g2vc.txt, g2ve.txt) */
var ANLQ=['crash_dump','disk_structure','error_log','image','media','object','process_dump','rms_file','system','fdl','interactive','output','statistics','summary','check','confirm','list','read_check','usage','since','before','brief','full','exclude','include','binary','reject','register','entry','sid_register','dbg','eom','gsd','link','mhd','tbt','tir','fixups','gst','header','patch_text','page_breaks','records','repair','lock_volume'];
function anlHead(title,spec,pg){return ['\f',title.padEnd(45)+absTime(now())+'   Page '+pg,spec,'','']}
function anlRms(e,S,q,raw){
  var n=e.node,X=rmsLayout(e),spec=dirName(S.abs,S.dev)+show(e),F=fatOf(e,folder(P.pathOf(n).replace(/\/[^\/]*$/,'')||'/')),
    pc=String(n.vprot||(X.idx?'(S:RW,O:RW,G,W)':n.owner==='system'?'(S:RWED,O:RWED,G:RWED,W:RE)':'(S:RWED,O:RWED,G:RE,W)')).replace(/[()]/g,'').split(','),
    prot=['System','Owner','Group','World'].map(function(w,i){return w+': '+(pc[i]||'').slice(2)}).join(', '),
    alq=F.ALQ,d=absTime(n.date||P.systemDate),
    fmt=X.fixed?'fixed':X.vfc?'variable-with-fixed-control':'variable',att=X.fixed||n.type==='d'?'':X.vfc?'print':'carriage-return'; /* (VAX/VMS V4.6, r7-vms/vax/g2ve.txt: V.DAT, TYPE.EXE) */
  if(has(q,'fdl')){ /* NAME.FDL (or /OUTPUT's file, type FDL), nothing said (VAX/VMS V4.6, r7-vms/vax/g4v1.txt) */
    var u=uicOf(n.owner||'guest'),io=outSpec(q),T=parse(io||e.name+'.fdl');if(io&&!T.dot){T.typ='fdl';T.dot=true}
    var own='['+u[0].toString(8)+','+u[1].toString(8)+']',fp='('+prot.toLowerCase().replace(/(\w+): /g,'$1:').replace(/:([a-z]*)/g,function(x,r){return ':'+r.toUpperCase()})+')',head=['IDENT\t"'+stamp(now())+':'+P.p2(now().getSeconds())+'\tVAX/VMS ANALYZE/RMS_FILE Utility"','','SYSTEM','\tSOURCE                  VAX/VMS',''];
    if(X.idx&&X.idx.uaf){writeNew(T,head.concat(
      UAFFDL.map(function(l){return l.replace('@A@',alq).replace('@N@',function(){return spec}).replace('@O@',own).replace('@P@',fp)})));
      stOk(0x103B886A);return} /* SYSUAF.DAT: its four keys, and the SIDR error ends the file; $STATUS an error, nothing said */
    if(X.idx&&!X.idx.uaf){writeNew(T,head.concat(
      mailFdl(X.B.st,spec,own,fp,alq)));stOk(0x103B8009);return}
    writeNew(T,head.concat(['FILE',
      '\tALLOCATION              '+alq,'\tBEST_TRY_CONTIGUOUS     no','\tCLUSTER_SIZE            2','\tCONTIGUOUS              no','\tEXTENSION               0','\tGLOBAL_BUFFER_COUNT     0',
      '\tNAME                    "'+spec+'"','\tORGANIZATION            sequential','\tOWNER                   '+own,
      '\tPROTECTION              '+fp,'','RECORD','\tBLOCK_SPAN              yes',
      '\tCARRIAGE_CONTROL        '+(att==='carriage-return'?'carriage_return':att||'none'),'\tFORMAT                  '+(X.fixed?'fixed':X.vfc?'vfc':'variable'),'\tSIZE                    '+(X.fixed?512:0)]));
    stOk(0x103B8009);return;
  }
  var title=has(q,'statistics')?'RMS File Statistics':has(q,'summary')?'RMS File Summary':'Check RMS File Integrity';
  var L=anlHead(title,spec,1).concat(['FILE HEADER','','\tFile Spec: '+spec,'\tFile ID: '+fidOf(n),'\tOwner UIC: '+F.UIC,'\tProtection:  '+prot,'\tCreation Date:   '+(n.created?absTime(n.created):d),'\tRevision Date:   '+d+', Number: '+(n.rev||1),
    '\tExpiration Date: none specified','\tBackup Date:     none posted','\tContiguity Options:  '+(F.CBT==='TRUE'?'contiguous-best-try':'none'),'\tPerformance Options: none','\tReliability Options: none','\tJournaling Enabled:  none']);
  var A=['RMS FILE ATTRIBUTES','','\tFile Organization: sequential','\tRecord Format: '+fmt,'\tRecord Attributes:   '+att,'\tMaximum Record Size: '+(X.fixed?512:0),'\tLongest Record: '+X.longest].concat(X.vfc?['\tFixed Control Size: 2']:[],[
    '\tBlocks Allocated: '+alq+', Default Extend Size: 0','\tEnd-of-File VBN: '+(X.eof||1)+', Offset: %X\''+hexN(X.ffb,4)+'\'','\tGlobal Buffer Count: 0']);
  if(X.idx&&!has(q,'interactive'))A=X.idx.uaf?UAFANL:mailAnl(alq); /* a mail file's prolog, areas and keys; SYSUAF.DAT's, and the errors V4.6 finds in it */
  if(has(q,'interactive')){var io=outSpec(q);anlInteractive(L.slice(5),A,X,io?{spec:io,head:anlHead('Interactive Analysis of RMS File',spec,1)}:null);return}
  L=L.concat(['',''],A,['','','The analysis uncovered '+(X.idx&&X.idx.uaf?'2 errors.':'NO errors.'),'','',raw.trim().replace(/^\$\s*/,'')]);
  for(var pg=2,at=5+54;at<L.length-1;at+=5+54)L.splice.apply(L,[at,0].concat(anlHead(title,spec,pg++))); /* 54 lines a page (VAX/VMS V4.6, r7-vms/vax/g3vb.txt: MAIL.MAI's report) */
  return L;
}
function anlInteractive(H,A,X,OF){ /* ANALYZE>: the file header; DOWN the attributes, then the data a record at a time (its bytes with their
  count and the pad byte, from the VBN and offset it starts at). NEXT and BACK [n] move along a level, FIRST to its first, REST
  shows the rest of it, AGAIN the current one again, UP and TOP back; DUMP n a virtual block (from 1 to the last); POSITION is for
  indexed and relative files; EXIT or CTRL/Z ends it; HELP is ANLRMSHLP's. The commands may be cut to two letters (VAX/VMS V4.6,
  r7-vms/vax/g2vc.txt, g2ve.txt, g3va.txt, g3vc.txt; an image's 512-byte records unverified) */
  var lv=0,ri=0,at=[],sz=[],o=0,R=X.R||[];
  if(X.R)R.forEach(function(d){var m=(X.vfc?2:0)+d.length;at.push(o);sz.push(2+m+(m&1));o+=2+m+(m&1)});
  else if(X.fixed)for(var k0=0;k0<X.B.length/512;k0++){at.push(k0*512);sz.push(512);R.push(k0)}
  function rows(d,tabs){var L=[];for(var k=0;k<d.length;k+=8){var row=d.slice(k,k+8),h='',c='';for(var j=7;j>=0;j--)h+=j<row.length?' '+hexN(row[j],2):'   ';row.forEach(function(x){c+=x>=32&&x<127||x>=161&&x<255?String.fromCharCode(x):'.'});L.push(tabs+h+'|  '+hexN(k,4)+'  |'+c.padEnd(8)+'|')}return L} /* (an image's %XA8 as it is, r7-vms/vax/g3vc.txt) */
  function head(tabs){return [tabs+'  7  6  5  4  3  2  1  0          01234567',tabs+'------------------------          --------']}
  function data(i){return ['','\tDATA BYTES (VBN '+(Math.floor(at[i]/512)+1)+', offset %X\''+hexN(at[i]%512,4)+'\'):',''].concat(head('\t\t\t'),rows(X.B.slice(at[i],at[i]+sz[i]),'\t\t\t'))}
  var FL=OF?OF.head.slice():null; /* /OUTPUT=file: what is shown of the file's structures goes into it too, under its title (VAX/VMS V4.6, r7-vms/vax/g3va.txt) */
  function show(){var L=lv===0?[''].concat(H,['']):lv===1?[''].concat(A,['']):data(ri).concat(['']);if(FL)addTo(FL,L);say(L)}
  function done(){if(FL){var T=parse(OF.spec);if(!T.dot){T.typ='anl';T.dot=true}writeNew(T,FL)}}
  function I(m){P.typeLine('%ANLRMS-I-'+m)}
  var NONEXT='NONEXT, There is no structure following the current one.',TOOFAR='TOOFAR, Tried to move past bounds of this structure level',
    INSF='%CLI-W-INSFPRM, missing command parameters - supply all required parameters';
  function num(v){ /* a number as DCL takes it: decimal, or %X hexadecimal (%X'n' too), %O octal, %D decimal */
    var m=/^%([XOD])'?([0-9A-F]+)'?$/.exec(v),n=m?parseInt(m[2],m[1]==='X'?16:m[1]==='O'?8:10):/^-?\d+$/.test(v)?parseInt(v,10):NaN;
    return isNaN(n)||m&&m[1]!=='X'&&!/^\d+$/.test(m[2])?null:n;
  }
  function cmd(t){ /* one command: false when it ends the session */
    var m=/^([A-Z_]*)((?:\/[A-Z_]*)*)\s*(.*)$/.exec(t),w=m[1],qs=m[2].split('/').filter(Boolean),arg=m[3].trim();
    if(!w){if(/^[0-9]/.test(arg)){say(['%CLI-W-IVVERB, unrecognized command verb - check validity and spelling',' \\'+arg.split(/[\s\/]/)[0]+'\\']);return true}return cmd('NEXT')} /* no verb: 5 is none known, and /, /X, /BUCKET or ? are NEXT, the rest passed over (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
    function is(v){return v.indexOf(w)===0&&(w.length>=2||!/^[AD]$/.test(w))} /* one letter: A and D are each two commands' (VAX/VMS V4.6, r7-vms/vax/g3vc.txt) */
    if(/^[AD]$/.test(w)){say(['%CLI-W-ABVERB, ambiguous command verb - supply more characters',' \\'+w+'\\']);return true}
    var n=arg?num(arg):1,one=['AGAIN','FIRST','REST','UP','TOP','EXIT'].some(is);
    if(one&&arg){say(['%CLI-W-MAXPARM, too many parameters - reenter command with fewer parameters',' \\'+arg.split(/\s+/)[0]+'\\']);return true}
    if(is('EXIT'))return false;
    if(is('HELP')){anlHelp(arg,ask);return null}
    if((is('NEXT')||is('BACK'))&&(n===null||n<1)){I("BADNUM, Invalid number entered: '"+arg+"'");return true}
    if(is('AGAIN'))show();
    else if(is('NEXT')){if(lv===2&&ri+n<R.length){ri+=n;show()}else if(lv===2&&ri+1<R.length){I(TOOFAR);ri=R.length-1;show()}else I(NONEXT)} /* past the end from before it: said, and to the last (VAX/VMS V4.6, g3vd.txt) */
    else if(is('BACK')){if(lv===2&&ri-n>=0){ri-=n;show()}else if(lv===2&&ri>0){I(TOOFAR);ri=0;show()}else I(TOOFAR)} /* past the first: said, and to the first (VAX/VMS V4.6, g3vc.txt) */
    else if(is('FIRST')){if(lv===2)ri=0;show()}
    else if(is('REST')){if(lv===2&&ri+1<R.length){var L=[];while(ri+1<R.length)addTo(L,data(++ri));if(FL)addTo(FL,L);say(L)}I('RESTDONE, All structures at this level have been displayed.')}
    else if(is('DOWN')){if(lv===2)I('NODOWN, There are no paths down from this structure.');else if(arg)I('BADPATH, You have specified an invalid path name.  Please try again.');else if(lv===0){lv=1;show()}else if(lv===1){if(R.length){lv=2;ri=0;show()}else I('NORECS, There are no data records in this file.')}else I('NODOWN, There are no paths down from this structure.')}
    else if(is('UP')){if(lv===0)I('ATTOP, You are already at the top of the file structure.');else{lv--;show()}}
    else if(is('TOP')){lv=0;show()}
    else if(is('DUMP')){
      if(!arg){P.typeLine(INSF);return true}
      if(n===null){I('BADVBN, You have specified an invalid VBN.  Please try again.');return true}
      n=Math.min(Math.max(n,1),X.eof); /* to the end-of-file block, which may be past what is there (VAX/VMS V4.6, g3vc.txt) */
      if(n>X.B.length/512){say(['***  Attempt to read block with invalid VBN '+n+'.','Unrecoverable error encountered in structure of file.']);return true}
      say(['DUMP OF VIRTUAL BLOCK '+n+':'].concat(head('\t'),rows(X.B.slice((n-1)*512,n*512),'\t')));
    }
    else if(is('POSITION')){
      var bq=qs.some(function(x){return x.length>=1&&'BUCKET'.indexOf(x)===0}),rq=qs.some(function(x){return x.length>=1&&'RECORD'.indexOf(x)===0});
      if(!arg)P.typeLine(INSF);else if(!bq&&!rq)say(['%CLI-W-CONFLICT, illegal combination of command elements - check documentation',' \\NOBUCKET\\']);else I('FILETYPE, Illegal operation for this file type');
    }
    else say(['%CLI-W-IVVERB, unrecognized command verb - check validity and spelling',' \\'+w+'\\']);
    return true;
  }
  function ask(){P.ask('ANALYZE> ',function(l){
    if(l===null||l===P.INT){done();return}
    var t=up(String(l).trim());
    var r=cmd(t||'NEXT');if(r)ask();else if(r===false)done(); /* a null command is NEXT */
  })}
  show();ask();
}
function anlHelp(req,back){ /* ANALYZE>'s HELP: its own library, SYS$HELP:ANLRMSHLP.HLB (anlrmshlp.js), all of it at once, the screen
  not cleared; a blank line at Topic? goes back to ANALYZE> (VAX/VMS V4.6, r7-vms/vax/g2vc.txt, g3va.txt) */
  helpLib('ANLRMSHLP',['help.js','anlrmshlp.js'],function(tree){P.vmsHelp.session(tree,req,back,false,true,true)},false,back);
}
function anlObject(e,S,raw){ /* a text file read as an object module: each record's type code (its first byte) is wrong */
  var spec=dirName(S.abs,S.dev)+show(e),X=rmsLayout(e),L=anlHead('Analyze Object File',spec,1),R=X.R||[];
  R.forEach(function(d,i){
    L.push('***  Object record '+(i+1)+' contains invalid type code '+(d[0]||0)+':','\t  7  6  5  4  3  2  1  0          01234567','\t------------------------          --------');
    for(var k=0;k<d.length;k+=8){var row=d.slice(k,k+8),h='',c='';for(var j=7;j>=0;j--)h+=j<row.length?' '+hexN(row[j],2):'   ';row.forEach(function(x){c+=x>=32&&x<127?String.fromCharCode(x):'.'});L.push('\t'+h+'|  '+hexN(k,4)+'  |'+c.padEnd(8)+'|')}
    L.push('','');
  });
  L=L.concat(anlHead('Analyze Object File',spec,2),['SUMMARY STATISTICS:','','Record Type\tCount\tTotal Bytes',''],['HDR','GSD','TIR','EOM','DBG','TBT','LNK','EOMW'].map(function(t){return 'OBJ$C_'+t+'\t    0\t     0'}),
    ['','Totals\t\t    0\t     0','','','The analysis uncovered '+(R.length?plural(R.length,'error'):'NO errors')+'.','','',raw.trim().replace(/^\$\s*/,'').padEnd(80)]);
  stOk(R.length?0x10B1861A:0x10000001);
  return L;
}
function withAnalyze(fn){ /* analyze.js (ANALYZE/IMAGE and SDA), loaded the first time ANALYZE/IMAGE or /SYSTEM runs */
  if(P.vmsAnlImage){fn();return}
  var ok=false;P.queue(function(){return P.load(['analyze.js']).then(function(x){ok=x})});
  P.queue(function(){if(ok&&P.vmsAnlImage)fn();else err('%DCL-W-ACTIMAGE, error activating image ANALYZE','-CLI-E-IMAGEFNF, image file not found SYS$SYSROOT:[SYSEXE]ANALYZE.EXE;')});
}
verb('analyze',2,function(a,q,raw){
  var kinds=['crash_dump','disk_structure','error_log','image','media','object','process_dump','rms_file','system'],k=kinds.filter(function(x){return has(q,x)})[0]||'object';
  var given=q.filter(function(x){var w=x.split('=')[0];return kinds.some(function(z){return w.length>=2&&z.indexOf(w)===0})});
  if(given.length>1){err('%DCL-W-IVQUAL, unrecognized qualifier - check validity, spelling, and placement',' \\'+up(given[1].split('=')[0])+'\\');return} /* one kind of analysis: /RMS_FILE/IMAGE (VAX/VMS V4.6, r7-vms/vax/g2vc.txt) */
  if(k==='system'){ /* SDA needs CMKRNL; SYSTEM gets its prompt, and EXIT (VAX/VMS V4.6, r7-vms/vax/g2vc.txt, g2ve.txt; SDA itself: analyze.js) */
    if(!rootish()){err('%SYSTEM-F-NOPRIV, no privilege for attempted operation');return}
    if(a.length){maxParm(a[0]);return} /* ANALYZE/SYSTEM X (VAX/VMS V4.6, r7-vms/vax/g3a2.txt) */
    var so={procs:procs(),tt:tt(),user:up(P.st.user),st:function(v){stOk(v,'lock')},now:now,absTime:absTime, /* SDA: analyze.js */
      write:function(spec,L){var T=parse(spec);if(!T.dot){T.typ='lis';T.dot=true}return writeNew(T,L)},
      read:function(spec){var r=pick(/\./.test(String(spec).replace(/^.*\]/,''))?spec:spec+'.com');return r.e&&r.e.node.type!=='d'&&!r.e.node.prot&&!r.e.node.bin?P.text(r.e.node).map(function(l){return P.lineOf(l)[0]}):null}, /* @file */
      spawn:function(back){var mx=procs().reduce(function(m,p){return Math.max(m,parseInt(p.pid,16))},0);SUBP={name:up(P.st.user).slice(0,13)+'_1',pid:('0000000'+(mx+1).toString(16).toUpperCase()).slice(-8),back:back}}};
    withAnalyze(function(){P.vmsSda(so)});
    return;
  }
  if(k==='error_log'){P.typeLine('Error Log Report Generator\t\t\t\t\tVersion V04-006');err('%ERF-E-OPENIN, error opening SYS$SYSROOT:[SYSERR]ERRLOG.SYS;1 as input',PRV);stOk(1,'lock');return}
  if(k==='disk_structure'){if(!a.length){need(raw,'_Device: ');return}err('%VERIFY-F-OPENINDEX, error opening INDEXF.SYS, RVN 1','-SYSTEM-F-NOPRIV, no privilege for attempted operation');stOk(0x10A58054,'lock');return}
  if(k==='media'){if(!a.length){need(raw,'_Device: ');return}err('%BAD-F-DEVRCT, unable to analyze '+devName(a[0])+', due to revector caching');return}
  if(!a.length){need(raw,'_File(s): ');return}
  if(k==='crash_dump'){var C=parse(a[0]);if(!C.dot){C.typ='dmp';C.dot=true}if(rootish()&&/SYSDUMP\.DMP/.test(fullSpec(C))){err('%SDA-E-DUMPEMPTY, dump file contains no valid dump');return}err('%SDA-F-OPENIN, error opening '+fullSpec(C)+' as input',PRV);return}
  if(k==='process_dump'){var D=pick(a[0]);if(!D.e)err('%RMS-E-FNF, file not found');return} /* no process dumps here: a file that is one, unverified */
  var out=[],imgs=[],dirPart='',devPart='';
  list(a).forEach(function(spec){
    var dm=spec.match(/^([a-z0-9$_]+:)?\[[^\]]*\]/i),dd=spec.match(/^[a-z0-9$_]+:(?!:)/i); /* a list's sticky defaults, as DIRECTORY's: ANALYZE/IMAGE SYS$SYSTEM:TYPE.EXE,LOGINOUT.EXE (VAX/VMS V4.6, r7-vms/vax/g3a1.txt) */
    if(dm)dirPart=dm[0];else if(dirPart)spec=dirPart+spec.replace(/^[a-z0-9$_]+:/i,'');else if(dd)devPart=dd[0];else if(devPart)spec=devPart+spec;
    var S=parse(spec),dir=!S.bad&&folder(S.abs),M=dir?filesOf(S,dir):[];
    if(S.bad||!M.length){err('%ANALYZE-E-OPENIN, error opening '+(S.bad?inSpec(S):fullSpec(S))+' as input',S.bad||FNF);return}
    M.forEach(function(e){
      if(e.node.prot&&!rootish()){err('%ANALYZE-E-OPENIN, error opening '+dirName(S.abs,S.dev)+show(e)+' as input',PRV);return} /* SYSUAF.DAT: SYSTEM's to read (r7-vms/vax/g3ve.txt) */
      if(k==='rms_file'&&e.node.bin&&has(q,'interactive')&&(!P.vmsBlocks||wholeOf(e)&&!WREAL[wholeOf(e).p])){needBlocks(function(){anlRms(e,S,q,raw)},e);return}
      if(k==='rms_file'){var r=anlRms(e,S,q,raw);if(r){addTo(out,r);stOk(0x103B8009)}return}
      if(k==='image'){imgs.push({node:e.node,path:P.pathOf(e.node),spec:dirName(S.abs,S.dev)+show(e)});return} /* the report: analyze.js */
      addTo(out,anlObject(e,S,raw));
    });
  });
  if(imgs.length){var io=outSpec(q),IT=io?parse(io):null;if(IT&&!IT.dot){IT.typ='anl';IT.dot=true}withAnalyze(function(){P.vmsAnlImage(imgs,q,raw,IT?function(L){return writeNew(IT,L)}:null,stOk)});return}
  if(!out.length)return;
  var o=outSpec(q);
  if(k==='rms_file'&&o){ /* /OUTPUT=file: the report there, and the count of errors said */
    var T=parse(o);if(!T.dot){T.typ='anl';T.dot=true}
    if(writeNew(T,out)!==false){P.typeLine('%ANLRMS-I-ERRORS, '+(out[2]||'').padEnd(50)+'  0 errors');stOk(0x103B8103,'lock')}
    return;
  }
  say(out.reduce(function(A,l){if(l==='\f')A.push('','','','','','','','');else A.push(l);return A},[]));
},ANLQ);
/* a command: a verb from the table, @file, or a question for the operator */
P.fallback=function(word,raw){
  if(P.vmsDropped&&P.vmsDropped(raw))return true; /* a failed login: the line is a user name (wreck.js) */
  if(QUEUE.length)lpDone(now().getTime()); /* PRINT/NOTIFY's message, once its job is done */
  raw=raw.replace(/^([^"!]*(?:"[^"]*"[^"!]*)*)!.*$/,'$1'); /* a comment, outside quotes: no parameter or qualifier */
  var W=raw.trim().split(/\s+/);
  if(/^\$/.test(W[0])){W[0]=W[0].replace(/^\$+/,'');if(!W[0])W.shift()}
  if(!W.length||/^!/.test(W[0]))return true;
  if(W[0].charAt(0)==='@'){
    var r=pick(W[0].slice(1)+(W[0].indexOf('.')<0?'.com':''));
    if(r.S.kind==='nl'){stOk(0,'keep');return true} /* the null device: at its end at once, no commands; $STATUS as it was (VAX/VMS V4.6) */
    if(r.S.kind==='tt'){(function more(){P.ask('_$ ',function(l){if(l===null||l===P.INT)return;P.runScript([l]);P.queue(more)})})();return true} /* commands from the terminal, at _$, until CTRL/Z (VAX/VMS V4.6) */
    if(r.S.kind==='lp'){err('%DCL-E-OPENIN, error opening '+fullSpec(r.S)+' as input',FNF);return true} /* the spooled printer: no such file (VAX/VMS V4.6, r7-vms/vax/g1a.txt) */
    if(r.S.dirx){err('%DCL-E-OPENIN, error opening '+up(W[0].slice(1))+' as input',r.S.bad);return true} /* as typed, COM not put in: @BAZ:X (VAX/VMS V4.6) */
    if(!r.e||r.e.node.prot){err('%DCL-E-OPENIN, error opening '+fullSpec(r.S)+' as input',r.S.bad||(r.e?PRV:FNF));return true} /* @NOSUCHDEV:X: -RMS-F-DEV (VAX/VMS V4.6) */
    var pm=raw.trim().replace(/^\$\s*/,'');pm=procParams(pm.slice(pm.indexOf(W[0])+W[0].length)); /* P1-P8: @G5 a "b c" gives "A" and "b c", C/D and E=F as they are (VAX/VMS V4.6) */
    if(pm.length>8){err('%DCL-W-DEFOVF, too many command procedure parameters - limit to eight');return true} /* (VAX/VMS V4.6, r7-vms/vax/f16a.txt) */
    if(FR.length>=31&&!SUSP){err('%DCL-W-STKOVF, command procedures too deeply nested - limit to 32 levels');return true} /* the interactive level and 31 (VAX/VMS V4.6) */
    stOk(0,'keep'); /* $STATUS: the procedure's last command's */
    procStart(P.text(r.e.node),dirName(r.S.abs,r.S.dev)+show(r.e),pm); /* F$ENVIRONMENT("PROCEDURE"): DUA0:[GUEST]EN.COM;1 (VAX/VMS V4.6) */
    return true;
  }
  if(assign(raw.trim()))return true;
  var slash=W[0].indexOf('/'),name=slash>0?W[0].slice(0,slash):W[0],v=find(name);
  if(!v){
    if(name&&Object.keys(V).some(function(n){return n.indexOf(name.toLowerCase())===0})){err('%DCL-W-ABVERB, ambiguous command verb - supply more characters',' \\'+up(name)+'\\');return true} /* shorter than a verb's shortest: more than one verb begins so (VAX/VMS V4.6: GO X, r7-vms/vax/f15b.txt) */
    err('%DCL-W-IVVERB, unrecognized command verb - check validity and spelling',' \\'+up(name)+'\\');
    return true;
  }
  var rest=W.slice(0);rest[0]=slash>0?W[0].slice(slash):'';
  var parts=split(rest.filter(Boolean)),ok=typeof v.quals==='function'?v.quals(parts.a):v.quals,badQ=ok&&quals(raw.trim().replace(/^\$\s*/,'')).filter(function(x){var k=x.split('=')[0].toLowerCase();return !k||!ok.some(function(n){return n.indexOf(k)===0||k.length>2&&k.slice(0,2)==='no'&&n.indexOf(k.slice(2))===0})})[0];
  if(badQ){err('%DCL-W-IVQUAL, unrecognized qualifier - check validity, spelling, and placement',' \\'+up(badQ.split('=')[0]||badQ)+'\\');return true} /* /=X: no name, which names no qualifier */
  var tk=(function(X){var L=X.a.concat(X.q.map(function(e){return e.v}).filter(function(v){return v!==null}));for(var j=0;j<L.length;j++){
    var e=/^"[\s\S]*"$/.test(L[j])?L[j].slice(1,-1).replace(/""/g,'"'):up(L[j]);if(e.length>255)return e}return null})(dclParts(raw));
  if(tk!==null){err('%DCL-W-TKNOVF, command element is too long - shorten',(' \\'+tk+'\\').slice(0,255));return true} /* a parameter or a qualifier's value past 255 characters, its 'NAME's put in: MAIL/SUBJECT='S' with S 640 long, upper case, or "''S'" as it is (VAX/VMS V4.6, r7-vms/vax/bsv6.txt) */
  parts.a=parts.a.join(' ').replace(/\s*([,+])\s*/g,'$1').split(' ').filter(Boolean); /* A.TXT, B.TXT is one parameter, a list */
  if(v.max!==undefined&&parts.a.length>v.max){err('%DCL-W-MAXPARM, too many parameters - reenter command with fewer parameters',' \\'+up(parts.a[v.max])+'\\');return true}
  P.status(0);
  stOk(okFor(v,parts.a));
  var vn=Object.keys(V).filter(function(k){return V[k]===v})[0],img=imageVerb(vn,parts.a,parts.q),o=outWhere(vn,parts.a,parts.q,img);
  if(SUSP&&img)procAbort();
  MSGVERB=vn;
  if(o===null){MSGVERB=null;if(img)userGone();return true}
  if(o){outMade(o);OUTTO=[];OUTNAME=o.name||null;try{v.run(parts.a,parts.q,raw)}catch(e){OUTTO=OUTNAME=null;throw e}P.queue(function(){var L=OUTTO;OUTTO=OUTNAME=null;if(L)outPut(o,L)},true)}
  else v.run(parts.a,parts.q,raw);
  if(img)P.queue(userGone,true);
  P.queue(function(){MSGVERB=null},true);
  return true;
};
function okFor(v,a){ /* a verb's success, as $STATUS has it after it on VAX/VMS V4.6: DCL's own work %X00030001 (SET DEFAULT, SET PROMPT,
                         SHOW DEFAULT, SHOW TIME), WRITE's and SHOW STATUS's RMS$_NORMAL; TYPE, DELETE, PURGE, SET's and SHOW's images and MAIL
                         %X10000001; DIRECTORY, COPY, RENAME, APPEND, CREATE, EDIT, DEFINE and DEASSIGN SS$_NORMAL, as the others are taken to be */
  var n=Object.keys(V).filter(function(k){return V[k]===v})[0],w=(a[0]||'').toLowerCase().split('=')[0];
  if(n==='show'){var k=showKey(w);k=k&&typeof k!=='string'?k[0]:'';return /^(default|time|translation)$/.test(k)?0x30001:k==='status'?0x10001:0x10000001}
  if(n==='set')return abbr(w,'default',3)||abbr(w,'prompt',3)||abbr(w,'verify',2)||abbr(w,'noverify',4)||w==='on'||w==='noon'?0x30001:0x10000001; /* SET VERIFY, SET NOON: DCL's own too */
  if(/^(continue|on|goto)$/.test(n))return 0x30001; /* DCL's own work (VAX/VMS V4.6: CONTINUE at the prompt) */
  return n==='write'?0x10001:/^(type|delete|purge|mail|dump)$/.test(n)?0x10000001:1;
}
/* how many parameters each verb takes (the VMS 5.0 DCL Dictionary's formats); more is %DCL-W-MAXPARM */
[['directory',1],['type',1],['copy',2],['rename',2],['delete',1],['purge',1],['create',1],['edit',1],['run',1],['exit',1],['goto',1],['logout',0],['initialize',2],['dismount',1]].forEach(function(x){V[x[0]].max=x[1]});
/* MAIL's files: each user's SYS$LOGIN:MAIL.MAI, which holds every folder's messages (VAX/VMS V4.6 MAIL keeps them in one
   indexed file; NEWMAIL, MAIL and WASTEBASKET are folders in it). Here the file's records are the messages in turn: a record
   that begins with \u0001 holds a message's heading, the lines after it its text. The owner's letter (the site's == mail ==)
   is kept as one line, \u0002, and shown as the site has it, links and all. MAIL itself is mail.js */
var MAILERS={guest:'/guest',system:'/sys0/sysmgr',field:'/sys0/sysmaint'}; /* the accounts with a directory on this disk */
function mailUser(u){u=String(u||'').toLowerCase();return P.has(MAILERS,u)||u==='operator'||u===String(P.st.owner||'').toLowerCase()} /* the UAF's accounts: these, OPERATOR, and the owner's own */
function mailPath(u){var d=MAILERS[String(u).toLowerCase()];return d?d+'/mail.mai;1':null}
function mailRead(u){ /* the messages: {f folder, d date (ms), from, to, subj, isNew, body}; null for no mail file */
  var p=mailPath(u),n=p&&P.find(p,true);
  return n&&n.type==='f'?mailParse(n)||[]:null;
}
function mailParse(n){ /* a mail file's messages, or null for a file that is not one */
  var L=[],cur=null,B=P.body(n)||[];
  if(typeof B[0]!=='string'||B[0].charAt(0)!=='\u0001')return null;
  B.forEach(function(l){
    var t=P.lineOf(l)[0];
    if(typeof l==='string'&&l.charAt(0)==='\u0001'){try{cur=JSON.parse(l.slice(1));cur.body=[];L.push(cur)}catch(e){cur=null}return}
    if(cur)cur.body.push(t==='\u0002'?'\u0002':l);
  });
  return L;
}
/* MAIL.MAI as V4 MAIL keeps it, for DUMP: an indexed file, prologue 3, of 34 blocks. VBN 1 and 2 hold the two keys' descriptors
   and 3 the areas' (DIGITAL's bytes, as MAIL makes a new mail file: MAILPRO). The data bucket is at VBN 5, five blocks: a header
   (check byte, area, its VBN, free space, next record ID, next bucket, level, flags), then the records in key order, each a
   control byte, its ID, its RRV (ID and VBN), its size and the primary key (8 bytes, whole), then the rest compressed: a run of
   five or more of a byte cut to one, with a count. A message has two records: its header, under the time it came (the folder's
   name, a new flag, the text's key, then from, to and subject, each a code and a length before it), and its text, under that
   time's upper six bytes and a word 4 (40 zero bytes, then each line with its length in a word before it). The index at VBN 21
   has one entry, high values, for VBN 5. The folder key's bucket at VBN 27 (three blocks) has a record for each folder, its name
   compressed, with a pointer (flags, ID, VBN) to each message's header; a message read out of NEWMAIL leaves its pointer there,
   marked deleted, and the header's old last bytes past its new end. Each bucket's check byte counts its writes. As VAX/VMS V4.6
   has it with one message from SYSTEM, new and then read (r7-vms/vax/g3vb.txt; DUA0:[GUEST]MAIL.MAI on the disk g3vb.ra82,
   copies g3-vms/x/mail-new.mai and mail.mai); the run of five from the RMS documentation ("RMS does not compress sequences
   having less than five repeating characters"). More messages than one bucket holds go on into buckets of their own at VBN
   10 and 15, then past 34 (the file grown by 15 blocks at a time): not as V4.6 does it, which splits a full bucket and leaves
   RRVs behind (r7-vms/vax/g5v2.txt); a file emptied of its messages keeps stubs of them too (g5v1.txt): both unverified here.
   With many messages, new and read, in one bucket, as V4.6 has them (g5v1.txt: MA0, MA, MB) */
var MAILPRO=['1 0 02','1 6 010100010505150000008007010008000800000a000a','1 2c 08','1 54 0500000007','1 66 0303','1 74 03','1 82 020300000020','1 a4 03','1 100 53595324535953524f4f543a','1 151 260a0080310a00b0','1 1c4 050000009a2f0a','1 1fc 0100aa83','2 6 0202020103031f0000004f000100270130000006000609','2 2c 27','2 54 1b','2 82 020300000020','2 a4 03','2 100 53595324535953524f4f543a','2 151 260a0080310a00b0','2 1c4 050000009a2f0a','2 1fc 0100fa71','3 3 0500000020','3 c 0500000010000000050000000a','3 24 0f','3 32 14','3 42 010500000020','3 4c 1500000006000000050000001a','3 64 05','3 72 06','3 82 020300000020','3 8c 1f000000040000000300000022','3 a4 03','3 b2 08','3 100 53595324535953524f4f543a','3 151 260a0080310a00b0','3 1c4 050000009a2f0a','3 1fc 0100bfa8'];
function rmsSqueeze(D){ /* a prologue 3 record's data, compressed: pieces of a length word, the bytes and a repeat count */
  var O=[],lit=[],i=0;
  function seg(rep){O.push(lit.length&255,lit.length>>8);addTo(O,lit);O.push(rep);lit=[]}
  while(i<D.length){
    var j=i;while(j<D.length&&D[j]===D[i])j++;
    if(j-i>=5){var rep=Math.min(j-i-1,255);lit.push(D[i]);seg(rep);i+=1+rep;continue}
    for(;i<j;i++)lit.push(D[i]);
  }
  if(lit.length||!O.length)seg(0);
  return O;
}
/* a message's text; whether MAIL keeps it in a file of its own: when, as a VFC file (each line its length word, the two-byte
   header and the line, padded to a word), it would take more than three blocks: 28 lines of 50 characters stay in MAIL.MAI, 29
   go to MAIL$ and the text key in hexadecimal, .MAI, in the mail file's directory (VAX/VMS V4.6, r7-vms/vax/g5v1.txt, g5v2.txt) */
function mailLines(m){return (m.body[0]==='\u0002'?P.profile.mail:m.body).map(function(l){return String(P.lineOf(l)[0])})}
function mailExt(m){return mailLines(m).reduce(function(t,l){var n=2+bytes(l).length;return t+2+n+(n&1)},0)>1536}
function mailExtName(m){var T=quad(m.d);return 'mail$'+[0,4].concat(T.slice(2).reverse()).map(function(x){return (x<16?'0':'')+x.toString(16)}).join('')+'.mai;1'}
function mailRecs(L,arrived,C){ /* the records, in key order (arrived: as they were when they came, new in NEWMAIL); C: a cache of
  each message's bytes by its state, for the replays of mailLayout */
  var R=[];
  L.map(function(m,i){return {m:m,i:i}}).sort(function(a,b){return a.m.d-b.m.d||a.i-b.i}).forEach(function(x,k){
    var m=x.m,fn=up(arrived?'NEWMAIL':m.f),nw=arrived||m.isNew?1:0,ck=x.i+'\u0000'+fn+'\u0000'+nw,c=C&&P.has(C,ck)?C[ck]:null;
    if(!c){
      var T=quad(m.d),tk=T.slice(2).concat([4,0]),f=bytes(fn).slice(0,39),fr=bytes(up(String(m.from)).padEnd(12)),to=bytes(m.to),sj=bytes(m.subj),
        ML=mailLines(m).map(function(l){return bytes(l)}),ext=ML.reduce(function(t,b){var n=2+b.length;return t+2+n+(n&1)},0)>1536,nl=ML.length,tx=null;
      if(!ext){tx=new Array(40).fill(0);ML.forEach(function(t){tx.push(t.length&255,t.length>>8);addTo(tx,t)})} /* (none built for a text in a file of its own) */
      var hd=[f.length].concat(f,new Array(39-f.length).fill(0),[nw|(ext?8:0),0,0,0,0,0,0,0],tk,[0,0,fr.length,0],fr,
        [1,0,to.length&255,to.length>>8],to,[2,0,sj.length&255,sj.length>>8],sj,[5,0,4,0,nl&255,(nl>>8)&255,0,0]); /* the flags (new 1, in its own file 8) and the line count */
      c={T:T,tk:tk,hd:rmsSqueeze(hd),hu:hd.length,tx:tx&&rmsSqueeze(tx),tu:tx&&tx.length};
      if(C)C[ck]=c;
    }
    R.push({k:c.T,d:c.hd,u:c.hu,o:2*k,m:m,head:true,moved:!arrived&&up(m.f)!=='NEWMAIL',redone:!arrived&&(up(m.f)!=='NEWMAIL'||!m.isNew)});
    if(c.tx)R.push({k:c.tk,d:c.tx,u:c.tu,o:2*k+1,m:m});
  });
  return R.sort(function(a,b){for(var j=7;j>=0;j--)if(a.k[j]!==b.k[j])return a.k[j]-b.k[j];return a.o-b.o});
}
function mailPack(L,arrived,C){ /* the data buckets, and the file's size */
  var K=[],cur=null;
  mailRecs(L,arrived,C).forEach(function(r){var n=19+r.d.length;if(!cur||cur.used+n>2558){cur={R:[],used:14};K.push(cur)}cur.R.push(r);cur.used+=n});
  if(!K.length)K.push({R:[],used:14});
  K.forEach(function(b,j){b.vbn=j<3?5+5*j:35+5*(j-3)});
  return {K:K,blocks:K.length<=3?34:34+15*Math.ceil((K.length-3)/3)};
}
function mailLayout(L){
  var C={},X=mailPack(L,false,C),A=mailPack(L,true,C),B=new Array(X.blocks*512).fill(0),nb=X.K.length;
  /* the states between: the changed messages (read, moved) taken as changed one at a time, in the order they came (VAX/VMS V4.6,
     r7-vms/vax/g5v1.txt: twelve read in turn; another order unverified) */
  var chg=L.map(function(m,i){return i}).filter(function(i){return up(L[i].f)!=='NEWMAIL'||!L[i].isNew}).sort(function(a,b){return L[a].d-L[b].d}),MID=[],
    rank=L.map(function(){return -1}),AS=L.map(function(m){return Object.assign({},m,{f:'NEWMAIL',isNew:true})});
  chg.forEach(function(i,c){rank[i]=c});
  for(var kk=1;kk<chg.length;kk++)MID.push(mailPack(L.map(function(m,i){return rank[i]>=kk?AS[i]:m}),false,C)); /* (each message's bytes made once, C) */
  function put(at,D){for(var j=0;j<D.length;j++)B[at+j]=D[j]}
  function w(n){return [n&255,(n>>8)&255]}
  MAILPRO.forEach(function(r){var x=r.split(' ');put((+x[0]-1)*512+parseInt(x[1],16),x[2].match(/../g).map(function(h){return parseInt(h,16)}))});
  function recs(b){ /* a bucket's records, their IDs given in the order they came */
    b.R.slice().sort(function(x,y){return x.o-y.o}).forEach(function(r,i){r.id=i+1;r.vbn=b.vbn});
    var D=[];b.R.forEach(function(r){D.push(2);addTo(D,w(r.id));addTo(D,w(r.id));addTo(D,w(r.vbn));D.push(0,0);addTo(D,w(8+r.d.length));addTo(D,r.k);addTo(D,r.d)});
    return D;
  }
  X.K.forEach(function(b,j){
    var D=recs(b),at=(b.vbn-1)*512,old=A.K.length===nb?recs(A.K[j]):[],
      cc=(1+b.R.length+b.R.filter(function(r){return r.redone}).length+Math.max(0,b.R.filter(function(r){return !r.head}).length-1))&255; /* a write for each record, each rewrite, and one more for each text after the first (VAX/VMS V4.6, r7-vms/vax/g3vb.txt, g5v1.txt) */
    put(at+14,old);MID.forEach(function(Y){if(Y.K.length===nb)put(at+14,recs(Y.K[j]))});put(at+14,D);
    put(at,[cc,0].concat(w(b.vbn),w(14+D.length),w(b.R.length+1),w(j<nb-1?X.K[j+1].vbn:X.K[0].vbn),[0,0,0,j<nb-1?0:1]));
    B[at+2559]=cc;
  });
  var at=20*512,ix=[];
  X.K.forEach(function(b,j){addTo(ix,j<nb-1?b.R[b.R.length-1].k:[255,255,255,255,255,255,255,255]);put(at+2554-2*j,w(b.vbn))});
  put(at,[0,0].concat(w(21),w(14+ix.length),w(1),w(21),[0,0,1,3],ix));put(at+2556,w(2555-2*nb));
  var F={},heads=[];X.K.forEach(function(b){b.R.forEach(function(r){if(r.head)heads.push(r)})});
  heads.sort(function(x,y){return x.o-y.o}).forEach(function(r){
    if(r.moved)(F.NEWMAIL=F.NEWMAIL||[]).push({del:true,id:r.id,vbn:r.vbn});
    var f=up(r.m.f);(F[f]=F[f]||[]).push({id:r.id,vbn:r.vbn});
  });
  var stale=null;
  function ptrs(L){ /* a SIDR's pointers: the first %X80 (deleted %X84), the others %X00, a deleted one after the first only %X14 (VAX/VMS
    V4.6, r7-vms/vax/g5v1.txt: MAIL.MAI with twelve messages, new and read) */
    var O=[];L.forEach(function(p,i){if(i&&p.del){O.push(0x14);stale=w(p.id).concat(w(p.vbn));return}O.push((i?0:0x80)|(p.del?4:0));addTo(addTo(O,w(p.id)),w(p.vbn))});
    return O;
  }
  var S=[],prev=[],ks=0,nd=0,nf=0;
  Object.keys(F).map(function(f){var k=bytes(f).slice(0,39);while(k.length<39)k.push(0);return {f:f,k:k}}).sort(function(x,y){
    for(var j=0;j<39;j++)if(x.k[j]!==y.k[j])return x.k[j]-y.k[j];return 0}).forEach(function(x){
    var kc=x.k.slice(),c=0;while(kc.length>1&&kc[kc.length-1]===kc[kc.length-2])kc.pop();
    while(c<kc.length&&c<prev.length&&kc[c]===prev[c])c++;prev=x.k;
    var P1=ptrs(F[x.f]),r=[kc.length-c,c].concat(kc.slice(c),P1);
    addTo(addTo(S,w(r.length)),r);ks+=kc.length-c+2;nd+=F[x.f].length-1;nf++;
  });
  S=S.slice(0,1536-15);
  var cs=(heads.length+2*heads.filter(function(r){return r.moved}).length)&255;at=26*512;
  put(at,[cs,1].concat(w(27),w(14+S.length),w(1),w(27),[0,0,0,1],S));B[at+1535]=cs;
  if(stale)put(at+14+S.length,stale); /* the last pointer cut short leaves its ID and VBN there */
  at=30*512;put(at,[0,1,31,0,17,0,1,0,31,0,0,0,1,3,1,0,255]);put(at+1530,[27,0,0xf9,5,0,0]);
  var R=[].concat.apply([],X.K.map(function(b){return b.R})),U=R.reduce(function(t,r){return t+r.u},0),C=R.reduce(function(t,r){return t+r.d.length},0);
  B.st={fill0:X.K.reduce(function(t,b){return t+b.used},0)*100/(2560*nb),comp:U?(U-C)*100/U:0,n0:R.length,space0:5*nb,ifill0:(18+10*nb)*100/2560,l1:nb,
    mean0:R.length?Math.round((U+8*R.length)/R.length):0,fill1:(14+S.length)*100/1536,kcomp1:nf?(39*nf-ks)*100/(39*nf):0,n1:nf,dup1:nf?nd/nf:0,
    mean1:nf?Math.round(S.length/nf):0}; /* what ANALYZE/RMS_FILE/FDL says of it (mailFdl) */
  while(B.length%512)B.push(0); /* (a record larger than its bucket would have run past the end: whole blocks still) */
  return B;
}
function mailAnl(alq){ /* ANALYZE/RMS_FILE's report of a mail file's attributes, prolog, areas and keys (VAX/VMS V4.6, r7-vms/vax/g3vb.txt,
  one message; past three buckets' worth the areas would show more: unverified) */
  function area(n,off,bs,st,bl,next,dx,tot){return ['','AREA DESCRIPTOR #'+n+" (VBN 3, offset %X'"+off+"')",'','\tBucket Size: '+bs,'\tReclaimed Bucket VBN: 0',
    '\tCurrent Extent Start: '+st+', Blocks: '+bl+', Used: '+bs+', Next: '+next,'\tDefault Extend Quantity: '+dx,'\tTotal Allocation: '+tot]}
  function flags(F){return ['\tKey Flags:'].concat(F.map(function(x){return '\t\t('+x[0]+')  KEY$V_'+x[1].padEnd(11)+x[2]}))}
  return ['RMS FILE ATTRIBUTES','','\tFile Organization: indexed','\tRecord Format: variable','\tRecord Attributes:   ','\tMaximum Record Size: 2048',
    '\tBlocks Allocated: '+alq+', Default Extend Size: 15','\tBucket Size: 5','\tGlobal Buffer Count: 0','','','FIXED PROLOG','','\tNumber of Areas: 3, VBN of First Descriptor: 3','\tProlog Version: 3'].concat(
    area(0,'0000',5,5,16,10,15,20),area(1,'0040',5,21,6,26,5,6),area(2,'0080',3,31,4,34,3,8),
    ['',"KEY DESCRIPTOR #0 (VBN 1, offset %X'0000')",'',"\tNext Key Descriptor VBN: 2, Offset: %X'0000'",'\tIndex Area: 1, Level 1 Index Area: 1, Data Area: 0','\tRoot Level: 1',
     '\tIndex Bucket Size: 5, Data Bucket Size: 5','\tRoot VBN: 21'],flags([[0,'DUPKEYS',0],[3,'IDX_COMPR',0],[4,'INITIDX',0],[6,'KEY_COMPR',0],[7,'REC_COMPR',1]]),
    ['\tKey Segments: 1','\tKey Size: 8','\tMinimum Record Size: 8','\tIndex Fill Quantity: 2560, Data Fill Quantity: 2560','\tSegment Positions:       0','\tSegment Sizes:           8',
     '\tData Type: unsigned quadword','\tName: ""','\tFirst Data Bucket VBN: 5','',"KEY DESCRIPTOR #1 (VBN 2, offset %X'0000')",'','\tIndex Area: 2, Level 1 Index Area: 2, Data Area: 2',
     '\tRoot Level: 1','\tIndex Bucket Size: 3, Data Bucket Size: 3','\tRoot VBN: 31'],flags([[0,'DUPKEYS',1],[1,'CHGKEYS',1],[2,'NULKEYS',1],[3,'IDX_COMPR',1],[4,'INITIDX',0],[6,'KEY_COMPR',1]]),
    ['\tKey Segments: 1',"\tNull Character: %X'00'",'\tKey Size: 39','\tMinimum Record Size: 48','\tIndex Fill Quantity: 1536, Data Fill Quantity: 1536','\tSegment Positions:       9',
     '\tSegment Sizes:          39','\tData Type: string','\tName: ""','\tFirst Data Bucket VBN: 27']);
}
function mailFdl(st,spec,own,prot,alq){ /* ANALYZE/RMS_FILE/FDL of a mail file: its FILE, RECORD, AREA and KEY sections, and what the
  analysis found (VAX/VMS V4.6, r7-vms/vax/g3ve.txt, one new message: the percentages there each cut to a whole number; with more
  buckets unverified) */
  function v(k,x){return '\t'+k.padEnd(24)+x}function pc(x){return Math.floor(x+1e-9)}
  function key(n,L){return ['','KEY '+n].concat(L.map(function(x){return v(x[0],x[1])}))}
  return ['FILE',v('ALLOCATION',alq),v('BEST_TRY_CONTIGUOUS','yes'),v('BUCKET_SIZE',5),v('CLUSTER_SIZE',2),v('CONTIGUOUS','no'),v('EXTENSION',15),v('GLOBAL_BUFFER_COUNT',0),
    v('NAME','"'+spec+'"'),v('ORGANIZATION','indexed'),v('OWNER',own),v('PROTECTION',prot),'','RECORD',v('BLOCK_SPAN','yes'),v('CARRIAGE_CONTROL','none'),v('FORMAT','variable'),
    v('SIZE',2048),'','AREA 0',v('ALLOCATION',20),v('BUCKET_SIZE',5),v('EXTENSION',15),'','AREA 1',v('ALLOCATION',6),v('BUCKET_SIZE',5),v('EXTENSION',5),'','AREA 2',
    v('ALLOCATION',8),v('BUCKET_SIZE',3),v('EXTENSION',3)].concat(
    key(0,[['CHANGES','no'],['DATA_KEY_COMPRESSION','no'],['DATA_RECORD_COMPRESSION','yes'],['DATA_AREA',0],['DATA_FILL',100],['DUPLICATES','no'],['INDEX_AREA',1],
      ['INDEX_COMPRESSION','no'],['INDEX_FILL',100],['LEVEL1_INDEX_AREA',1],['NAME','""'],['NULL_KEY','no'],['PROLOG',3],['SEG0_LENGTH',8],['SEG0_POSITION',0],['TYPE','bin8']]),
    key(1,[['CHANGES','yes'],['DATA_KEY_COMPRESSION','yes'],['DATA_AREA',2],['DATA_FILL',100],['DUPLICATES','yes'],['INDEX_AREA',2],['INDEX_COMPRESSION','yes'],
      ['INDEX_FILL',100],['LEVEL1_INDEX_AREA',2],['NAME','""'],['NULL_KEY','yes'],['NULL_VALUE',0],['SEG0_LENGTH',39],['SEG0_POSITION',9],['TYPE','string']]),
    [0,1,2].reduce(function(L,n){return L.concat(['','ANALYSIS_OF_AREA '+n,v('RECLAIMED_SPACE',0)])},[]),
    ['','ANALYSIS_OF_KEY 0'].concat([['DATA_FILL',pc(st.fill0)],['DATA_KEY_COMPRESSION',0],['DATA_RECORD_COMPRESSION',pc(st.comp)],['DATA_RECORD_COUNT',st.n0],
      ['DATA_SPACE_OCCUPIED',st.space0],['DEPTH',1],['INDEX_COMPRESSION',0],['INDEX_FILL',pc(st.ifill0)],['INDEX_SPACE_OCCUPIED',5],['LEVEL1_RECORD_COUNT',st.l1],
      ['MEAN_DATA_LENGTH',st.mean0],['MEAN_INDEX_LENGTH',10]].map(function(x){return v(x[0],x[1])})),
    ['','ANALYSIS_OF_KEY 1'].concat([['DATA_FILL',pc(st.fill1)],['DATA_KEY_COMPRESSION',pc(st.kcomp1)],['DATA_RECORD_COUNT',st.n1],['DATA_SPACE_OCCUPIED',3],['DEPTH',1],
      ['DUPLICATES_PER_SIDR',pc(st.dup1)],['INDEX_COMPRESSION',87],['INDEX_FILL',1],['INDEX_SPACE_OCCUPIED',3],['LEVEL1_RECORD_COUNT',1],['MEAN_DATA_LENGTH',st.mean1],
      ['MEAN_INDEX_LENGTH',41]].map(function(x){return v(x[0],x[1])})));
}
/* ANALYZE/RMS_FILE's report of SYSUAF.DAT as installed: attributes, prolog, areas, its four keys, and the error V4.6 finds in its last
   key's SIDR (VAX/VMS V4.6, r7-vms/vax/g3ve.txt) */
var UAFANL=(
  'RMS FILE ATTRIBUTES||\tFile Organization: indexed|\tRecord Format: variable|\tRecord Attributes:   |\tMaximum Record Size: 1412|\tBlocks Allocated: 24, Default '+
  'Extend Size: 3|\tBucket Size: 3|\tGlobal Buffer Count: 0|||FIXED PROLOG||\tNumber of Areas: 3, VBN of First Descriptor: 3|\tProlog Version: 3||AREA DESCRIPTOR #'+
  '0 (VBN 3, offset %X\'0000\')||\tBucket Size: 3|\tReclaimed Bucket VBN: 0|\tCurrent Extent Start: 1, Blocks: 9, Used: 6, Next: 7|\tDefault Extend Quantity: 3|\tT'+
  'otal Allocation: 9||AREA DESCRIPTOR #1 (VBN 3, offset %X\'0040\')||\tBucket Size: 3|\tReclaimed Bucket VBN: 0|\tCurrent Extent Start: 10, Blocks: 3, Used: 3, Ne'+
  'xt: 13|\tDefault Extend Quantity: 3|\tTotal Allocation: 3||AREA DESCRIPTOR #2 (VBN 3, offset %X\'0080\')||\tBucket Size: 2|\tReclaimed Bucket VBN: 0|\tCurrent E'+
  'xtent Start: 13, Blocks: 12, Used: 12, Next: 25|\tDefault Extend Quantity: 12|\tTotal Allocation: 12||KEY DESCRIPTOR #0 (VBN 1, offset %X\'0000\')||\tNext Key D'+
  'escriptor VBN: 2, Offset: %X\'0000\'|\tIndex Area: 1, Level 1 Index Area: 1, Data Area: 0|\tRoot Level: 1|\tIndex Bucket Size: 3, Data Bucket Size: 3|\tRoot VBN'+
  ': 10|\tKey Flags:|\t\t(0)  KEY$V_DUPKEYS    0|\t\t(3)  KEY$V_IDX_COMPR  1|\t\t(4)  KEY$V_INITIDX    0|\t\t(6)  KEY$V_KEY_COMPR  1|\t\t(7)  KEY$V_REC_COMPR  1|\t'+
  'Key Segments: 1|\tKey Size: 32|\tMinimum Record Size: 36|\tIndex Fill Quantity: 1536, Data Fill Quantity: 1536|\tSegment Positions:       4|\tSegment Sizes:    '+
  '      32|\tData Type: string|\tName: "Username"|\tFirst Data Bucket VBN: 4||KEY DESCRIPTOR #1 (VBN 2, offset %X\'0000\')||\tNext Key Descriptor VBN: 2, Offset: '+
  '%X\'0066\'|\tIndex Area: 2, Level 1 Index Area: 2, Data Area: 2|\tRoot Level: 1|\tIndex Bucket Size: 2, Data Bucket Size: 2|\tRoot VBN: 15|\tKey Flags:|\t\t(0) '+
  ' KEY$V_DUPKEYS    1|\t\t(1)  KEY$V_CHGKEYS    1|\t\t(2)  KEY$V_NULKEYS    0|\t\t(3)  KEY$V_IDX_COMPR  0|\t\t(4)  KEY$V_INITIDX    0|\t\t(6)  KEY$V_KEY_COMPR  0|'+
  '\tKey Segments: 1|\tKey Size: 4|\tMinimum Record Size: 40|\tIndex Fill Quantity: 1024, Data Fill Quantity: 1024|\tSegment Positions:      36|\tSegment Sizes:   '+
  '        4|\tData Type: unsigned longword|\tName: "UIC"|\tFirst Data Bucket VBN: 13||KEY DESCRIPTOR #2 (VBN 2, offset %X\'0066\')||\tNext Key Descriptor VBN: 2, '+
  'Offset: %X\'00CC\'|\tIndex Area: 2, Level 1 Index Area: 2, Data Area: 2|\tRoot Level: 1|\tIndex Bucket Size: 2, Data Bucket Size: 2|\tRoot VBN: 19|\tKey Flags:|'+
  '\t\t(0)  KEY$V_DUPKEYS    1|\t\t(1)  KEY$V_CHGKEYS    1|\t\t(2)  KEY$V_NULKEYS    0|\t\t(3)  KEY$V_IDX_COMPR  0|\t\t(4)  KEY$V_INITIDX    0|\t\t(6)  KEY$V_KEY_C'+
  'OMPR  0|\tKey Segments: 1|\tKey Size: 8|\tMinimum Record Size: 44|\tIndex Fill Quantity: 1024, Data Fill Quantity: 1024|\tSegment Positions:      36|\tSegment S'+
  'izes:           8|\tData Type: unsigned quadword|\tName: "Extended User Identifier"|\tFirst Data Bucket VBN: 17||KEY DESCRIPTOR #3 (VBN 2, offset %X\'00CC\')||'+
  '\tIndex Area: 2, Level 1 Index Area: 2, Data Area: 2|\tRoot Level: 1|\tIndex Bucket Size: 2, Data Bucket Size: 2|\tRoot VBN: 23|\tKey Flags:|\t\t(0)  KEY$V_DUPKE'+
  'YS    1|\t\t(1)  KEY$V_CHGKEYS    1|\t\t(2)  KEY$V_NULKEYS    1|\t\t(3)  KEY$V_IDX_COMPR  0|\t\t(4)  KEY$V_INITIDX    0|\t\t(6)  KEY$V_KEY_COMPR  0|\tKey Segmen'+
  'ts: 1|\tNull Character: %X\'00\'|\tKey Size: 8|\tMinimum Record Size: 52|\tIndex Fill Quantity: 1024, Data Fill Quantity: 1024|\tSegment Positions:      44|\tSe'+
  'gment Sizes:           8|\tData Type: unsigned quadword|\tName: "Owner Identifier"|\tFirst Data Bucket VBN: 21|***  VBN 21:  SIDR pointer extends past end of SI'+
  'DR record.|Unrecoverable error encountered in structure of file.').split('|');
/* ANALYZE/RMS_FILE/FDL of SYSUAF.DAT as installed, after its IDENT and SYSTEM: the analysis stops at key 3's SIDR error, which ends the
   file (VAX/VMS V4.6, r7-vms/vax/g4v1.txt); @A@ @N@ @O@ @P@ its allocation, name, owner and protection */
var UAFFDL=(
  'FILE|\tALLOCATION              @A@|\tBEST_TRY_CONTIGUOUS     yes|\tBUCKET_SIZE             3|\tCLUSTER_SIZE            2|\tCONTIGUOUS              no|\tEXTE'+
  'NSION               3|\tGLOBAL_BUFFER_COUNT     0|\tNAME                    "@N@"|\tORGANIZATION            indexed|\tOWNER                   @O@|\tPROTECT'+
  'ION              @P@||RECORD|\tBLOCK_SPAN              yes|\tCARRIAGE_CONTROL        none|\tFORMAT                  variable|\tSIZE                    141'+
  '2||AREA 0|\tALLOCATION              9|\tBUCKET_SIZE             3|\tEXTENSION               3||AREA 1|\tALLOCATION              3|\tBUCKET_SIZE            '+
  ' 3|\tEXTENSION               3||AREA 2|\tALLOCATION              12|\tBUCKET_SIZE             2|\tEXTENSION               12||KEY 0|\tCHANGES              '+
  '   no|\tDATA_KEY_COMPRESSION    yes|\tDATA_RECORD_COMPRESSION yes|\tDATA_AREA               0|\tDATA_FILL               100|\tDUPLICATES              no|\tI'+
  'NDEX_AREA              1|\tINDEX_COMPRESSION       yes|\tINDEX_FILL              100|\tLEVEL1_INDEX_AREA       1|\tNAME                    "Username"|\tNUL'+
  'L_KEY                no|\tPROLOG                  3|\tSEG0_LENGTH             32|\tSEG0_POSITION           4|\tTYPE                    string||KEY 1|\tCHAN'+
  'GES                 yes|\tDATA_KEY_COMPRESSION    no|\tDATA_AREA               2|\tDATA_FILL               100|\tDUPLICATES              yes|\tINDEX_AREA  '+
  '            2|\tINDEX_COMPRESSION       no|\tINDEX_FILL              100|\tLEVEL1_INDEX_AREA       2|\tNAME                    "UIC"|\tNULL_KEY            '+
  '    no|\tSEG0_LENGTH             4|\tSEG0_POSITION           36|\tTYPE                    bin4||KEY 2|\tCHANGES                 yes|\tDATA_KEY_COMPRESSION '+
  '   no|\tDATA_AREA               2|\tDATA_FILL               100|\tDUPLICATES              yes|\tINDEX_AREA              2|\tINDEX_COMPRESSION       no|\tIND'+
  'EX_FILL              100|\tLEVEL1_INDEX_AREA       2|\tNAME                    "Extended User Identifier"|\tNULL_KEY                no|\tSEG0_LENGTH      '+
  '       8|\tSEG0_POSITION           36|\tTYPE                    bin8||KEY 3|\tCHANGES                 yes|\tDATA_KEY_COMPRESSION    no|\tDATA_AREA         '+
  '      2|\tDATA_FILL               100|\tDUPLICATES              yes|\tINDEX_AREA              2|\tINDEX_COMPRESSION       no|\tINDEX_FILL              100|'+
  '\tLEVEL1_INDEX_AREA       2|\tNAME                    "Owner Identifier"|\tNULL_KEY                yes|\tNULL_VALUE              0|\tSEG0_LENGTH           '+
  '  8|\tSEG0_POSITION           44|\tTYPE                    bin8||ANALYSIS_OF_AREA 0|\tRECLAIMED_SPACE         0||ANALYSIS_OF_AREA 1|\tRECLAIMED_SPACE     '+
  '    0||ANALYSIS_OF_AREA 2|\tRECLAIMED_SPACE         0||ANALYSIS_OF_KEY 0|\tDATA_FILL               99|\tDATA_KEY_COMPRESSION    73|\tDATA_RECORD_COMPRESSI'+
  'ON 67|\tDATA_RECORD_COUNT       7|\tDATA_SPACE_OCCUPIED     3|\tDEPTH                   1|\tINDEX_COMPRESSION       85|\tINDEX_FILL              1|\tINDEX_S'+
  'PACE_OCCUPIED    3|\tLEVEL1_RECORD_COUNT     1|\tMEAN_DATA_LENGTH        644|\tMEAN_INDEX_LENGTH       34||ANALYSIS_OF_KEY 1|\tDATA_FILL               9|\t'+
  'DATA_KEY_COMPRESSION    0|\tDATA_RECORD_COUNT       6|\tDATA_SPACE_OCCUPIED     2|\tDEPTH                   1|\tDUPLICATES_PER_SIDR     0|\tINDEX_COMPRESSI'+
  'ON       0|\tINDEX_FILL              2|\tINDEX_SPACE_OCCUPIED    2|\tLEVEL1_RECORD_COUNT     1|\tMEAN_DATA_LENGTH        14|\tMEAN_INDEX_LENGTH       6||AN'+
  'ALYSIS_OF_KEY 2|\tDATA_FILL               11|\tDATA_KEY_COMPRESSION    0|\tDATA_RECORD_COUNT       6|\tDATA_SPACE_OCCUPIED     2|\tDEPTH                   '+
  '1|\tDUPLICATES_PER_SIDR     0|\tINDEX_COMPRESSION       0|\tINDEX_FILL              2|\tINDEX_SPACE_OCCUPIED    2|\tLEVEL1_RECORD_COUNT     1|\tMEAN_DATA_LE'+
  'NGTH        18|\tMEAN_INDEX_LENGTH       10|***  VBN 21:  SIDR pointer extends past end of SIDR record.|Unrecoverable error encountered in structure of'+
  ' file.').split('|');
function mailBlocks(L){return mailPack(L).blocks} /* the file's size, in blocks: 34 for a few messages (VAX/VMS V4.6), more past three buckets' worth (unverified) */
function mailWrite(u,L,sess){ /* sess: the MAIL session writing it (one revision for all it does), none for a delivery */
  var p=mailPath(u);if(!p)return;
  var B=[];
  L.forEach(function(m){
    var h={};Object.keys(m).forEach(function(k){if(k!=='body')h[k]=m[k]});
    B.push('\u0001'+JSON.stringify(h));addTo(B,m.body);
  });
  var n=P.find(p,true),rev=!sess||!sess.revd; /* a revision for each delivery and each MAIL session that changes it (VAX/VMS V4.6: 45 messages, read in one session, then ten deleted in another: Number: 47, r7-vms/vax/g5v2.txt) */
  if(sess)sess.revd=true;
  if(n&&n.type==='f'){n.body=B;n.size=mailBlocks(L)*512;if(rev){n.date=now();n.rev=(n.rev||1)+1}}
  else n=P.put(p,'f',{owner:String(u).toLowerCase(),date:now(),created:now(),rev:1,bin:true,body:B,size:mailBlocks(L)*512});
  /* the messages kept in files of their own: each made as it comes, (S:RW,O:RW,G,W), VFC with print carriage control; gone when
     its message is purged (VAX/VMS V4.6, r7-vms/vax/g5v2.txt) */
  var d=p.replace(/\/[^\/]*$/,''),dn=P.find(d,true),want={};
  L.forEach(function(m){if(!mailExt(m))return;var x=mailExtName(m);want[x]=1;
    if(!P.find(d+'/'+x,true))P.put(d+'/'+x,'f',{owner:String(u).toLowerCase(),date:new Date(m.d),body:mailLines(m),vfc:true,vprot:'(S:RW,O:RW,G,W)'})});
  if(dn&&dn.kids)Object.keys(dn.kids).forEach(function(k){if(/^mail\$[0-9a-f]{16}\.mai;1$/.test(k)&&!want[k])delete dn.kids[k]});
}
function mailNew(u){var L=mailRead(u);return L?L.filter(function(m){return m.f==='NEWMAIL'&&m.isNew}).length:0}
P.vmsMailbox={user:mailUser,read:mailRead,write:mailWrite,count:mailNew,path:mailPath,parse:mailParse};
/* the terminal driver's echoes (VAX/VMS V4.6 on a VT100 under SIMH): CTRL/Z ends a read with " Exit " in reverse video where the
   cursor is (at DCL's $ it asks again); CTRL/C while a program has a CTRL/C AST (MAIL as a message is put together) is " Cancel "
   over the start of the line; any other CTRL/C is taken as CTRL/Y: " Interrupt " on a line of its own, and a blank line */
P.onEof=function(k){return k==='z'?{says:' Exit ',rev:true}:null};
P.onInterrupt=(function(was){return function(t){
  var q=was?was(t):null;if(q!=null)return q;
  if(RUN&&FR.length&&!SUSP&&!P.atPrompt()){ /* a procedure running: its level's ON CONTROL_Y, or it waits at the interactive level */
    var fr=FR[FR.length-1];
    if(NOCTLY)return {says:' Interrupt ',rev:true,nl:true,blank:true,take:true};
    if(fr.cy!==null){CYPEND=true;return {says:' Interrupt ',rev:true,nl:true,blank:true,take:true}}
    if(!t){YPEND=true;return {says:' Interrupt ',rev:true,nl:true,blank:true,take:true}} /* DCL's own command finishes; it stops before the next */
    SUSP=true;RUN=false; /* a program reading the terminal: it ends there */
  }
  if(t&&P.vmsCtrlcAst&&!P.vmsCtrlY)return P.vmsCtrlcAst==='line'?{says:' Cancel ',rev:true,nl:true,blank:true}:{says:' Cancel ',rev:true,cr:true}; /* 'line': TYPE TT:'s read (readTT) */
  if(!P.atPrompt())stOk(0,'keep'); /* the command CTRL/Y stops leaves $STATUS as it was (VAX/VMS V4.6: EDIT, HELP) */
  return {says:' Interrupt ',rev:true,nl:true,blank:true};
}})(P.onInterrupt);
P.setup(function(){ /* the owner's letter, in GUEST's NEWMAIL: sent three hours before the login, as on SET-UP's MAIL page */
  if(!P.profile.mail.length)return;
  var t=P.mailSent();t.setMilliseconds(0);
  var owner=up(P.st.owner||'operator'); /* a local sender is named without the node, as VAX/VMS V4.6 MAIL shows them */
  mailWrite('guest',[{f:'NEWMAIL',d:t.getTime(),from:owner,to:'GUEST',subj:'Welcome',isNew:true,body:['\u0002']}]);
  var n=P.find(mailPath('guest'),true);if(n)n.date=t;
});
/* CONNECT: a physical terminal to a virtual terminal (VTAn:) left by a process whose line was lost. This system has no
   virtual terminals, and TXA2: is not one: as VAX/VMS V4.6 answers a guest at a VT100 */
verb('connect',4,function(a,q,raw){
  if(!a.length){need(raw,'_Terminal name: ');return}
  var lo=q.filter(function(x){return /^(no)?lo/.test(x)}).pop();
  if(has(q,'continue')||lo&&/^no/.test(lo)){err('%DCL-E-NOTDISCON, terminal is not disconnectable - explicitly specify LOGOUT');return} /* not on a virtual terminal: only CONNECT/LOGOUT may leave it */
  err('%SYSTEM-W-NOSUCHDEV, no such device available');
},['continue','logout']);
/* DISCONNECT: only a virtual terminal can be left so, and this line is none (VAX/VMS V4.6, r7-vms/vax/f12a.txt) */
verb('disconnect',4,function(){err('%DCL-E-NOTDISCON, terminal is not disconnectable - explicitly specify LOGOUT')},['continue']);
/* MAIL: the Personal Mail Utility, SYS$SYSTEM:MAIL.EXE (mail.js), loaded the first time it runs; with a file and someone to
   send it to, it sends it and goes back to DCL */
function mailRun(a,q,raw){
  var ok=false;
  P.queue(function(){return P.load(['mail.js']).then(function(x){ok=x})});
  P.queue(function(){
    if(!ok||!P.vmsMail){err('%DCL-W-ACTIMAGE, error activating image MAIL','-CLI-E-IMAGEFNF, image file not found SYS$SYSROOT:[SYSEXE]MAIL.EXE;');return}
    P.vmsMail(a,q,raw,{pick:pick,parse:parse,fullSpec:fullSpec,writeNew:writeNew,edit:V.edit.run,helpLib:helpLib,print:queuePrint,node:nodeName,err:err,dirOf:function(){return dirName(P.st.home,DEFDEV)},pid:function(){return pid(tt()).slice(4)},
      keepOld:function(){var n=P.find(mailPath(P.st.user)||'',true);if(n)P.put(P.st.home+'/mail.old;1','f',{owner:P.st.user,date:now(),bin:true,body:(P.body(n)||[]).slice(),size:n.size})},
      append:function(S,L){ /* true once written after the file's records; false with no such file; else the file, which may not be written (as DCL's APPEND) */
        var r=pick(fullSpec(S));if(!r.e||r.e.node.type!=='f')return false;
        return !r.e.node.prot&&P.writeFile(P.pathOf(r.e.node),L,true)||dirName(r.S.abs,r.S.dev)+show(r.e);
      }});
  });
}
verb('mail',3,function(){stOk(0x10000001,'lock');return mailRun.apply(this,arguments)},['subject','edit','self']); /* MAIL's own messages are not its value (VAX/VMS V4.6: %X10000001 after EXIT) */

/* logging in: LOGINOUT prints the system's welcome (SYS$WELCOME) and the last login, then the new-mail notice, and then
   DCL runs the user's LOGIN.COM (VMS 5.0 DCL Dictionary, LOGIN examples; VAX/VMS 4.4 Master Index: "Last login messages").
   The site's own welcome follows the system's. SYSTEM's and FIELD's default directories are SYS$SYSROOT:[SYSMGR] and
   SYS$SYSROOT:[SYSMAINT] */
var OUT=false; /* the visitor's line, TXA2:, has no one logged in since a LOGOUT */
P.vmsOut=function(){return OUT};
P.vmsAbsTime=absTime;
var LAST={},FAILS={}; /* each user's last interactive login, and the wrong passwords typed for it since */
var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
/* an idle terminal line: Username: comes only once RETURN (or CTRL/C) is pressed, after the boot, a LOGOUT or a failed login,
   as the job controller starts LOGINOUT for a terminal's unsolicited input */
P.loginOnReturn=true;
P.onLoginFail=function(name){FAILS[name]=(FAILS[name]||0)+1};
P.setup(function(){
  var site=P.profile.welcome,note=P.profile.mailNotice;
  P.profile.mailNotice='';
  Object.defineProperty(P.profile,'welcome',{configurable:true,set:function(v){site=v},get:function(){if(!P.vmsQuiet)loggedIn(site,note);return []}}); /* vmsQuiet: the shell taken up again, not a login (wreck.js) */
});
function loggedIn(site,note){
  var me=P.st.user,t=now(),prev=LAST[me],fails=FAILS[me]||0;
  if(P.vmsTablesShut&&P.vmsTablesShut(me)){ /* SET PROTECTION took this user's access to DCLTABLES (wreck.js): LOGINOUT cannot map them */
    P.queue(function(){P.say(['Error activating command interpreter tables DCLTABLES','Insufficient privilege or file protection violation'])});
    P.vmsLineDrop();
    return;
  }
  if(P.vmsTT!=='OPA0')OUT=false;
  if(!prev){prev=new Date(P.fileDate.getTime());prev.setSeconds(7,120)} /* the first time: last night, when the files were */
  LAST[me]=t;delete FAILS[me];
  DEFDEV='DUA0:';
  if(rootish()){DEFDEV='SYS$SYSROOT:';P.st.home=P.st.cwd=me===P.profile.alsoRoot?'/sys0/sysmaint':'/sys0/sysmgr'}
  newProcess();
  P.queue(function(){
    say(['        Welcome to VAX/VMS version V4.6 on node '+nodeName(),'    Last interactive login on '+DAYS[prev.getDay()]+', '+absTime(prev).slice(0,17)]); /* LOGINOUT's own: "    Last interactive login on !AC, !17%D", the date to the minute */
    if(fails)P.typeLine('        '+fails+' failure'+(fails===1?'':'s')+' since last successful login'); /* LOGINOUT's "<TAB>!UW failure!%S since last successful login", no full stop */
    say(site||[]);
    var nm=mailNew(me);
    if(nm&&note)say(['','             You have '+nm+' new Mail message'+(nm===1?'':'s')+'.','']); /* LOGINOUT's "<CR><LF><TAB>     You have !UW new Mail message!%S.", and a blank line after it */
    var r=pick('SYS$LOGIN:LOGIN.COM');
    if(r.e&&!r.e.node.prot&&!r.e.node.bin)procStart(P.text(r.e.node),dirName(r.S.abs,r.S.dev)+show(r.e),[]);
  });
}
/* HELP: VAX/VMS V4.6's HELP facility (help.js) with its library SYS$HELP:HELPLIB.HLB (helplib.js), loaded the first time it
   runs. HELP/NOPROMPT shows the topic and goes back to DCL */
function helpLib(lib,files,then,keep,fail){ /* the library's text, loading it (and HELP) the first time; then(tree), or its error.
  keep: its lines as they are, trailing blanks too (EDT's HELP types them); fail: what goes on after the error (the utility's prompt) */
  var ok=false;
  P.queue(function(){return P.load(files).then(function(x){ok=x})});
  P.queue(function(){
    var t=ok&&P.vmsHelp&&P.vmsHelp.tree(lib,keep);
    if(!t){err('%HELP-E-OPENIN, error opening SYS$SYSROOT:[SYSHLP]'+lib+'.HLB; as input','-RMS-E-FNF, file not found');if(fail)fail();return} /* an error, not fatal: so VAX/VMS V4.6 with HELPLIB.HLB gone (-RMS-E-PRV for one it may not read) */
    then(t);
  });
}
P.helpLib=helpLib;
P.command({names:['help'],noHelpFlag:true,run:function(a,raw,w){
  var s=String(raw||'').replace(/^\s*\$?\s*/,''),v=String(w&&w[0]||'help'),noprompt=false,bad=null,m,out=null;
  if(s.toLowerCase().indexOf(v.toLowerCase())===0)s=s.slice(v.length);
  if(/\//.test(v))s=v.slice(v.indexOf('/'))+' '+s; /* the verb's own qualifiers, if the line came split there */
  while((m=/^\s*\/([a-z_]+)(=\S*)?/i.exec(s))){ /* HELP's qualifiers, before the topic: a slash after that is a topic's (HELP DIRECTORY /SIZE) */
    var k=up(m[1]);
    if(abbr(k,'OUTPUT',2)&&m[2])out=m[2].slice(1);
    if(abbr(k,'NOPROMPT',3))noprompt=true;
    else if(abbr(k,'PROMPT',2)||abbr(k,'PAGE',2)||abbr(k,'NOPAGE',3)){if(m[2])bad=bad||['%DCL-W-NOVALU, value not allowed - remove value specification',' \\'+k+'=\\']}
    else if(!abbr(k,'LIBRARY',3)&&!abbr(k,'LIBLIST',4)&&!abbr(k,'USERLIBRARY',2)&&!abbr(k,'OUTPUT',2)&&!abbr(k,'INSTRUCTIONS',2)&&!abbr(k,'NOINSTRUCTIONS',4))break;
    s=s.slice(m[0].length);
  }
  if(bad){err.apply(null,bad);return} /* HELP/PAGE=NOSUCH: DCL's own answer (V4.6) */
  m=['','',s.trim()];
  var o=out?outWhere('help',[],['output='+out],false):undefined;
  if(o===null)return;
  if(o)helpLib('HELPLIB',['help.js','helplib.js'],function(t){outPut(o,P.vmsHelp.lookup(t,[],m[2],{w:132,b:2}).lines)}); /* /OUTPUT=file: the text, 132 columns wide, and no prompt (VAX/VMS V4.6, r7-vms/vax/g1b.txt) */
  else helpLib('HELPLIB',['help.js','helplib.js'],function(t){P.vmsHelp.session(t,m[2],null,noprompt)});
  P.queue(userGone,true); /* an image */
}});
})(window.Phosphor);
