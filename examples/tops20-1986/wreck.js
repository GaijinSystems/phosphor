/* PHOSPHOR-9 terminal: machine "tops20-1986", wrecked and put right again (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What an ENABLEd OPERATOR (a WHEEL) can do to TOPS-20 here, and what follows, as the real one did (seen on TOPS-20 7.1 and
   the 7.0 installation tape under KLH10; DEC's TOPS-20 KL Model B Installation Guide and the RSX-20F manual):
   - DELETE of <SYSTEM> files, EXPUNGE or not: a deleted generation is as good as gone to BOOT, which loads the newest one
     left. The running monitor goes on from memory. A deleted EXEC.EXE is mapped by every job, so EXPUNGE does not free it
     (UNDELETE still brings it back), but PUSH says "?EXEC not found" and a job started afterwards gets "NO EXEC" and the
     monitor's mini-exec, MX>. A new generation of MONITR.EXE that is not a program (COPY, RENAME or a DUMPER restore of
     a text file over it) is what BOOT loads next time. Deleting n-CONFIG.CMD is not fatal: the 7.1 system came up.
   - the next start (a reload): BOOT says "?BOOT: File not found:  PS:<SYSTEM>MONITR.EXE" or "File not in EXE format"
     and asks again at BOOT>, where another file may be named. With the monitor there but no EXEC, the system comes up,
     SYSJOB's jobs die with NO EXEC, and the terminal gets NO EXEC and MX>.
   - the way back is the installation guide's: CTRL/\ for the front end's PAR>, MCR KLINIT, and MTBOOT as the bootstrap
     with the installation tape on MTA0:. At MTBOOT>, RETURN (or /L and /G147) starts the tape's monitor on the disk as
     it is; /G143 starts it at the file-system initialization, whose YES to "DO YOU WANT TO REPLACE THE FILE SYSTEM" makes
     the structure afresh, every file gone. With no EXEC, MX>'s GET FILE MTA0: twice (the rest of the monitor's file, then
     the EXEC) and START. Then ENABLE; RUN MTA0: (after SKIP MTA0: 2 FILES) is DLUSER, whose LOAD MTA0: makes the
     directories; RUN MTA0: again is DUMPER (the tape's fifth file), TAPE MTA0:, RESTORE PS:<*>*.*.* PS:<SYSTEM>*.*.*;
     and COPY 2060-MONBIG.EXE MONITR.EXE. On a structure made afresh the system then comes up as installed: the site's
     files there, the visitor's gone. On the old structure what was restored is simply there again. */
(function(P){
'use strict';
var W=null,T=null,MODE=null,TOOK=false,LOADED=null,EN=false,CWD='/operator';
var MONPG=553,EXECPG=115,LOADING='[BOOT: Loading] [OK]',EXECV=' TOPS-20 Command processor 6.1(273)';
function dim(t){P.typeLine(t,'dim')}
function say(L){L.forEach(function(l){P.typeLine(l)})}
function up(s){return String(s).toUpperCase()}
function st(){return W.state()||{}}

/* ---------- the installation tape: the monitor (MTBOOT's), the EXEC, DLUSER and its data, DUMPER, then DUMPER's
   savesets of <SYSTEM> and <SUBSYS> (Installation Guide 2.3 to 2.8) ---------- */
function tapeFiles(){
  var d=+P.systemDate;
  function f(abs,name,ext,pages){return {abs:abs,name:name,ext:ext,gen:1,body:null,bin:true,size:pages*2560,date:d,pages:pages}}
  return [{kind:'monitor'},{kind:'exec'},{kind:'dluser'},{kind:'dluser-data'},{kind:'dumper'},
    {name:'SYSTEM Files for TOPS-20 V6.1',date:d,files:[f('/new-system','2060-monbig','exe',MONPG),f('/new-system','exec','exe',EXECPG)]},
    {name:'SUBSYS Files for TOPS-20 V6.1',date:d,files:[['dumper',31],['edit',39],['filcom',12],['link',97],['macro',88],['rdmail',27]].map(function(x){return f('/new-subsys',x[0],'exe',x[1])})}];
}
var SCRATCH=null;
function mountInstall(pos){ /* the operator puts the installation tape on MTA0: in place of the scratch tape */
  if(!SCRATCH)SCRATCH=T.TAPES.MTA0;
  if(!T.TAPES.MTA0.install)T.TAPES.MTA0={on:true,install:true,sets:tapeFiles(),pos:pos||0};
  if(st().tape!=='install')W.mark({tape:'install'});
  return T.TAPES.MTA0;
}

/* ---------- what is on the disk ---------- */
function sysFile(name,ext){ /* the newest generation in <SYSTEM> that is not deleted */
  var d=T.folder('/system');if(!d)return null;
  return T.newest(T.entries(d)).filter(function(e){return e.name===name&&e.ext===ext&&e.node.type!=='d'})[0]||null;
}
function isMonitor(n){return !!n&&n.bin&&n.size===MONPG*2560}
function execThere(){var e=sysFile('exec','exe');return !!e&&e.node.bin&&e.node.size===EXECPG*2560}
function fresh(){var s=st();return s.fs==='refreshed'}

P.setup(function(){
  W=P.wreck;W.boot=start;W.ctrl=ctrl;
});
P.setup(function(){ /* the running EXEC: PUSH and LOGOUT find the EXEC gone; the installation tape's own programs */
  T=P.tops20;var B=T.BYNAME;
  var push=B.PUSH.run;
  B.PUSH.run=function(a,raw){if(!execThere()){T.err('?EXEC not found');return}if(push)push(a,raw)};
  var out=B.LOGOUT.run;
  B.LOGOUT.run=function(a,raw){var on=T.S.on;out(a,raw);if(on&&!execThere()&&P.wreck.on)P.queue(function(){P.typeLine('NO EXEC');mx(true)})}; /* the next job on the line has no EXEC */
  var run=B.RUN.run;
  B.RUN.run=function(a,raw){if(/^mta0:$/i.test(a[0]||'')&&T.TAPES.MTA0.install){tapeRun(true);return}run(a,raw)};
  var unl=B.UNLOAD.run;
  B.UNLOAD.run=function(a,raw){var was=T.TAPES.MTA0.install;unl(a,raw);if(was&&/^mta0:?$/i.test(a[0]||'')&&!T.TAPES.MTA0.on)W.mark({tape:null})}; /* the installation tape off the drive: next time the scratch tape is back */
});

/* ---------- the start ---------- */
function start(){
  var s=st();
  if(s.tape==='install')mountInstall(0); /* still on the drive */
  if(s.fs==='refreshed'){
    if(s.mon){W.reinstall();return true} /* installed from the tape, and started again: as new */
    VIRT=s.virt||{system:[],subsys:[]};
    W.wipe();['system','subsys','operator','spool','accounts','system-error'].forEach(function(k){P.put('/'+k,'d',{owner:'operator',date:P.now()})});
  }
  if(!s.fs&&isMonitor((sysFile('monitr','exe')||{}).node)&&execThere())return false;
  TOOK=true;
  P.queue(function(){W.bootLines(function(t){return t===LOADING?null:true});P.typeLine('');diskLoad('')}); /* BOOT> and RETURN */
  return true;
}
function bootPrompt(){ /* the disk's BOOT: a file to load, or a switch */
  MODE='boot';
  P.ask('BOOT>',function(l){
    if(MODE!=='boot')return;
    l=(l===null||l===P.INT?'':l).trim();
    P.typeLine('');
    if(/^\//.test(l)){bootSwitch(l,false);return}
    diskLoad(l);
  },true);
}
function full(spec){ /* BOOT's defaults: PS:, <SYSTEM>, MONITR, .EXE */
  var s=up(spec||'');
  if(!/[<\[]/.test(s))s=s.replace(/^([A-Z0-9$-]+:)?/,function(m){return (m||'PS:')+'<SYSTEM>'});
  else if(!/^[A-Z0-9$-]+:/.test(s))s='PS:'+s;
  var nm=s.replace(/^.*[>\]]/,'');
  if(!nm)s+='MONITR.EXE';else if(nm.indexOf('.')<0)s+='.EXE';
  return s;
}
function diskLoad(spec){
  var name=full(spec),r=fresh()?{}:T.find1(name.replace(/^PS:/,''),{ext:'exe'});
  if(fresh()&&st().mon&&/<SYSTEM>MONITR\.EXE$/.test(name)){P.typeLine(LOADING);W.reinstall();return}
  if(!r.e||r.e.node.type==='d'){P.typeLine('');P.typeLine('  ?BOOT: File not found:  '+name);P.typeLine('');bootPrompt();return}
  if(!r.e.node.bin){P.typeLine('[BOOT: Loading] ');P.typeLine('  ?BOOT: File not in EXE format:  '+name);P.typeLine('');bootPrompt();return}
  P.typeLine(LOADING);
  if(!isMonitor(r.e.node)){halt();return} /* a program, not a monitor: started where the monitor starts, it does not come up (unverified) */
  monitor(false);
}
function bootSwitch(l,tape){
  var m=/^\/(L|G(\d*))$/i.exec(l);
  if(!m){P.typeLine('  ?BOOT: Unknown switch');P.typeLine('');again(tape);return}
  if(/^L$/i.test(m[1])){
    if(tape){P.typeLine(LOADING);LOADED='tape';P.typeLine('');again(tape);return}
    if(fresh()&&st().mon){P.typeLine(LOADING);W.reinstall();return}
    var r=fresh()?{}:T.find1('<system>monitr.exe',{ext:'exe'});
    if(!r.e){P.typeLine('');P.typeLine('  ?BOOT: File not found:  PS:<SYSTEM>MONITR.EXE');P.typeLine('');again(tape);return}
    if(!r.e.node.bin){P.typeLine('[BOOT: Loading] ');P.typeLine('  ?BOOT: File not in EXE format:  PS:<SYSTEM>MONITR.EXE');P.typeLine('');again(tape);return}
    P.typeLine(LOADING);LOADED=isMonitor(r.e.node)?'disk':'other';P.typeLine('');again(tape);return;
  }
  if(!LOADED){halt();return} /* nothing in memory to start (unverified) */
  if(LOADED==='other'){halt();return}
  if(m[2]==='143'){initFs();return}
  if(m[2]==='141'){P.typeLine('EDDT');halt();return} /* the monitor's own DDT (MTBOOT /G141, TOPS-20 7.0 under KLH10) */
  if(m[2]===''||m[2]==='147'){monitor(LOADED==='tape');return}
  halt();
}
function again(tape){if(tape)mtboot();else bootPrompt()}
function halt(){MODE=null;dim('(the processor stops. CTRL/\\ gets the front end.)')}

/* ---------- the front end: CTRL/\ is RSX-20F's PARSER; MCR KLINIT loads a bootstrap (RSX-20F manual, 4 and 5) ---------- */
var BACK=null;
function ctrl(k){
  if(k!=='\\'||!TOOK)return false;
  if(MODE==='par'||MODE==='kli')return true;
  BACK=MODE;MODE='par';
  P.endRead('');
  P.queue(par);
  return true;
}
var PARKW=['ABORT','CLEAR','CONTINUE','DEPOSIT','DISCONNECT','EXAMINE','HALT','JUMP','MCR','QUIT','REPEAT','RUN','SET','SHUTDOWN','START','TAKE','WHAT','ZERO'];
function par(){
  MODE='par';
  P.ask('PAR>',function(l){
    if(MODE!=='par')return;
    var w=(l===null||l===P.INT?'':l).trim().toUpperCase().split(/\s+/),c=w[0];
    if(!c){par();return}
    var K=PARKW.filter(function(k){return k.indexOf(c)===0});
    if(!K.length){P.typeLine('PAR -- [PARSER] NSK - NO SUCH KEYWORD "'+c+'"');par();return}
    if(K.length>1&&K.indexOf(c)<0){P.typeLine('PAR -- [PARSER] AMB - AMBIGUOUS KEYWORD "'+c+'"');par();return}
    var k=K.indexOf(c)>=0?c:K[0];
    if(k==='QUIT'){var b=BACK;BACK=null;resumeMode(b);return}
    if(k==='MCR'||k==='RUN'){
      if(!w[1]){P.typeLine('PAR -- ['+k+'] ITN - ILLEGAL TASK NAME');par();return}
      if(w[1]!=='KLINIT'){P.typeLine('PAR -- ['+k+'] NST - NO SUCH TASK');par();return}
      klinit();return;
    }
    par(); /* the rest are taken, and change nothing here */
  },true);
}
function resumeMode(b){
  if(b==='boot')bootPrompt();else if(b==='mtboot')mtboot();else if(b==='mx')mx(false);else if(b==='inst')inst();else if(b==='dluser')dluser();else if(b==='dumper')dumper();else if(b==='fs')initFs();
  else halt();
}
function kli(q,then){
  MODE='kli';
  P.typeLine('KLI -- '+q);
  P.ask('KLI>',function(l){
    if(MODE!=='kli')return;
    then((l===null||l===P.INT?'':l).trim().toUpperCase());
  },true);
}
function pick(a,L){ /* an answer: the first listed for RETURN, else two letters at least of one of them */
  if(!a)return L[0];
  var h=L.filter(function(x){return a.length>=2&&x.indexOf(a)===0});
  return h.length===1?h[0]:null;
}
function hardware(){say(['KLI -- KL10 S/N: 2136., MODEL B, 60 HERTZ','KLI -- KL10 HARDWARE ENVIRONMENT','\tMOS MASTER OSCILLATOR','\tEXTENDED ADDRESSING','\tINTERNAL CHANNELS','\tCACHE'])} /* the manual's example */
function memory(){say(['','LOGICAL MEMORY CONFIGURATION','  ADDRESS  SIZE  INT  TYPE  CONTROLLER',' 00000000  768K  4    MF20   10',''])} /* the Installation Guide's 2060 */
function klinit(){
  P.typeLine('KLI -- VERSION VB12-27 RUNNING'); /* the manual's version (unverified for a 1986 front end) */
  enter();
}
function enter(){
  kli('ENTER DIALOG [NO,YES,EXIT,BOOT]?',function(a){
    var k=pick(a,['NO','YES','EXIT','BOOT']);
    if(!k){enter();return}
    if(k==='EXIT'){par();return}
    if(k==='BOOT'){P.typeLine('KLI -- ALL CACHES ENABLED');started('BOOT');return}
    hardware();
    if(k==='NO'){P.typeLine('KLI -- ALL CACHES ENABLED');memory();started('BOOT');return}
    kli('RELOAD MICROCODE [YES,VERIFY,FIX,NO]?',function(a2){
      if(!pick(a2,['YES','VERIFY','FIX','NO'])){enter();return}
      kli('RECONFIGURE CACHE [FILE,ALL,YES,NO]?',function(a3){
        if(!pick(a3,['FILE','ALL','YES','NO'])){enter();return}
        P.typeLine('KLI -- ALL CACHES ENABLED');
        kli('CONFIGURE KL MEMORY [FILE,ALL,REVERSE,FORCE,YES,NO]?',function(a4){
          if(!pick(a4,['FILE','ALL','REVERSE','FORCE','YES','NO'])){enter();return}
          memory();bootstrap();
        });
      });
    });
  });
}
function bootstrap(){
  kli('LOAD KL BOOTSTRAP [FILE,YES,NO,FILENAME]?',function(a){
    var k=a===''?'FILE':['FILE','YES','NO'].indexOf(a)>=0?a:/^(BOOT|MTBOOT)(\.EXB)?$/.test(a)?a.replace(/\.EXB$/,''):null;
    if(!k){say(['KLI -- ?BOOT FILE NOT FOUND','KLI -- ?BOOTSTRAP LOAD FAILED']);enter();return}
    kli('WRITE CONFIGURATION FILE [YES,NO]?',function(){
      if(k==='NO'){kli('EXIT [YES,RESTART]?',function(e){if(pick(e,['YES','RESTART'])==='RESTART')enter();else par()});return}
      started(k==='MTBOOT'?'MTBOOT':'BOOT');
    });
  });
}
function started(which){
  say(['KLI -- BOOTSTRAP LOADED AND STARTED','','BOOT V11.0(315)','']);
  LOADED=null;
  if(which==='MTBOOT'){mountInstall(0);mtboot();return}
  bootPrompt();
}
function mtboot(){ /* MTBOOT: RETURN loads the tape's monitor and starts it; /L loads it, /G143 and /G147 start it */
  MODE='mtboot';
  P.ask('MTBOOT>',function(l){
    if(MODE!=='mtboot')return;
    l=(l===null||l===P.INT?'':l).trim();
    P.typeLine('');
    if(/^\//.test(l)){bootSwitch(l,true);return}
    P.typeLine(LOADING);LOADED='tape';monitor(true);
  },true);
}

/* ---------- the monitor comes up ---------- */
function monitor(tape){
  MODE=null;LOADED=null;
  if(tape)mountInstall(0).pos=0; /* the tape stands in the monitor's file */
  if(fresh()){ /* a structure made afresh: no SETSPD, no SYSJOB, no EXEC (Installation Guide 2.5) */
    say(['','[PS mounted]','','%%No SETSPD.','','    System restarting, wait...']);
    W.bootLines(function(t){return /^Date and time is/.test(t)});
    say(['Why reload? new','Problem with <SYSTEM>ACCOUNTS-TABLE.BIN','Cannot find error message file - Account validation is disabled','Running DDMP','No SYSJOB','','NO EXEC']);
    mx(false);return;
  }
  var on=false;
  function rest(t){if(!on){on=t===LOADING;return false}return true}
  if(execThere()){TOOK=false;W.resume(rest);return}
  W.bootLines(rest); /* SYSJOB's own jobs die with NO EXEC; the terminal's job gets the mini-exec */
  P.typeLine('NO EXEC');
  mx(false);
}

/* ---------- MX>, the monitor's mini-exec: G(ET FILE), S(TART), R(ESET); anything else is "?" ---------- */
function mx(inShell){
  MODE='mx';
  P.ask('MX>',function(l){
    if(MODE!=='mx')return;
    l=(l===null||l===P.INT?'':l).trim().toUpperCase();
    if(!l){mx(inShell);return}
    var c=l.charAt(0),arg=l.replace(/^G(ET)?(\s+FILE)?\s*/,'');
    if(c==='G'&&!arg){P.typeLine('?');mx(inShell);return}
    if(c==='G'){getFile(arg);mx(inShell);return}
    if(c==='R'){LOADED=null;mx(inShell);return}
    if(c==='S'&&LOADED==='exec'){
      MODE=null;LOADED=null;P.typeLine('');P.typeLine(EXECV);
      if(inShell)return; /* back at the EXEC's @ */
      if(fresh()){EN=false;CWD='/operator';inst();return}
      execUp();return;
    }
    P.typeLine('?');mx(inShell);
  },true);
}
function getFile(spec){
  if(/^MTA0:?$/.test(spec)){
    var t=T.TAPES.MTA0;
    if(!t.install){dim('(the operator mounts the installation tape on MTA0:)');t=mountInstall(0)}
    if(t.pos>=t.sets.length){P.typeLine('?');return}
    var f=t.sets[t.pos++];LOADED=f.kind==='exec'?'exec':f.kind==='monitor'?null:'other';
    if(f.kind==='monitor')P.typeLine('  ?'); /* the first GET FILE MTA0: after MTBOOT reads the rest of the monitor's file, and says ? (TOPS-20 7.0's tape under KLH10) */
    return;
  }
  var r=fresh()?{}:T.find1(spec.toLowerCase(),{ext:'exe'});
  if(!r.e||!r.e.node.bin){P.typeLine('?');return}
  LOADED=r.e.node.size===EXECPG*2560&&r.e.name==='exec'?'exec':'other';
}
function execUp(){ /* the EXEC on the terminal, as on a line where no one has logged in */
  TOOK=false;
  T.S.on=false;
  P.profile.noLogin=true;P.profile.welcome=[];
  W.resume(function(){return false});
}

/* ---------- RUN MTA0: the program in the tape's next file ---------- */
function tapeRun(shell){
  var t=T.TAPES.MTA0,f=t.sets[t.pos];
  if(!f||f.files||f.kind==='monitor'||f.kind==='dluser-data'){if(f)t.pos++;T.err('?File is not in SAVE or EXE format');if(!shell)inst();return} /* unverified wording */
  t.pos++;
  if(f.kind==='exec'){if(!shell)inst();return}
  if(f.kind==='dluser'){dluser(shell);return}
  if(shell){T.PROG.dumper([]);return}
  dumper();
}
function wheel(shell){return shell?T.wheel():EN}
function dluser(shell){ /* DLUSER: LOAD MTA0: makes the directories the tape's data file names */
  MODE='dluser';
  P.ask('DLUSER>',function(l){
    if(!shell&&MODE!=='dluser')return;
    if(l===null||l===P.INT){if(!shell)inst();return}
    var w=l.trim().toUpperCase().split(/\s+/);
    if(!w[0]){dluser(shell);return}
    if('EXIT'.indexOf(w[0])===0){if(!shell)inst();else MODE=null;return}
    if('LOAD'.indexOf(w[0])===0){
      var t=T.TAPES.MTA0;
      if(!wheel(shell)){P.typeLine('?WHEEL or OPERATOR capability required');dluser(shell);return} /* unverified wording: the guide speaks of "a group of JSYS error messages" */
      if(/^MTA0:?$/.test(w[1]||'')&&t.install&&t.sets[t.pos]&&t.sets[t.pos].kind==='dluser-data'){
        t.pos++;
        if(fresh())W.mark({dirs:true});
        else ['guest','games','mail','documentation'].forEach(function(k){if(!P.find('/'+k,true))P.put('/'+k,'d',{owner:'operator',date:P.now()})});
        P.typeLine('DONE.');dluser(shell);return;
      }
    }
    P.typeLine('?');dluser(shell); /* unverified wording */
  },true);
}

/* ---------- on a structure made afresh: the EXEC from the tape, with the installation's commands ---------- */
var VIRT={system:[],subsys:[]}; /* what has been restored onto the new structure */
function vdir(d){return P.has(VIRT,d)?VIRT[d]:null} /* its own keys only: directories named CONSTRUCTOR or __PROTO__ are names like any other */
function vnew(d){Object.defineProperty(VIRT,d,{value:[],enumerable:true,writable:true,configurable:true});return VIRT[d]}
function inst(){
  MODE='inst';
  P.ask(EN?'$':'@',function(l){
    if(MODE!=='inst')return;
    l=(l===null||l===P.INT?'':l).trim();
    var w=l.toUpperCase().replace(/\([^)]*\)/g,' ').trim().split(/\s+/),c=w[0];
    if(!c){inst();return}
    function is(k,n){return k.indexOf(c)===0&&c.length>=(n||1)}
    if(is('ENABLE',2)){EN=true;inst();return}
    if(is('DISABLE',3)){EN=false;inst();return}
    if(is('TERMINAL',2)||is('LOGIN',3)||is('INFORMATION',2)){inst();return}
    if(is('REWIND',3)||is('SKIP',2)){
      if(!/^MTA0:?$/.test(w[1]||'')){T.err('?No such device - "'+(w[1]||'')+'"');inst();return}
      var t=T.TAPES.MTA0;
      if(c.charAt(0)==='R')t.pos=0;else t.pos=Math.min(t.sets.length,t.pos+(parseInt(w[2],10)||1));
      inst();return;
    }
    if(is('RUN',2)){if(/^MTA0:?$/.test(w[1]||'')){tapeRun(false);return}T.err('?File not found - "'+(w[1]||'')+'"');inst();return}
    if(is('CONNECT',3)){var d=(w[1]||'').replace(/^PS:/,'').replace(/[<>]/g,'').toLowerCase();if(['system','subsys','operator'].indexOf(d)<0){T.err('?Does not match directory or user name, or structure not mounted');inst();return}CWD='/'+d;inst();return}
    if(is('DIRECTORY',3)){
      var L=vdir(CWD.slice(1))||[];
      if(!L.length)T.err('%File not found - *.*.*');else say(['','   PS:<'+up(CWD.slice(1))+'>'].concat(L.map(function(x){return ' '+up(x)+'.1'}),['',' Total of '+L.length+' file'+(L.length===1?'':'s')]));
      inst();return;
    }
    if(is('COPY',3)){copyMonitor(w[1]||'',w[2]||'');inst();return}
    T.err('?Unrecognized command - Does not match switch or keyword - "'+c+'"');inst(); /* the rest of the EXEC is not given here, on a structure being installed */
  },true);
}
function inDir(spec){ /* the directory a name is in: SYSTEM:, PS:<X>, or the connected one */
  var m=/^(?:PS:)?<([^>]*)>/.exec(spec);if(m)return m[1].toLowerCase();
  if(/^SYSTEM:/.test(spec))return 'system';
  return CWD.slice(1);
}
function bare(spec){return spec.replace(/^.*[:>]/,'').replace(/\.\d+$/,'').toLowerCase()}
function copyMonitor(a,b){ /* step 61: COPY montyp.EXE MONITR.EXE */
  var d=inDir(a),n=bare(a);if(n.indexOf('.')<0)n+='.';
  if(!a||!b){T.err('?Missing file name');return}
  if((vdir(d)||[]).indexOf(n)<0){T.err('?File not found - "'+up(a)+'"');return}
  var d2=inDir(b),n2=bare(b);if(n2.indexOf('.')<0)n2+='.'+n.split('.')[1];
  if(!EN&&d2!=='operator'){T.err('?Write or append access required - "'+up(n2)+'.1"');return}
  var V2=vdir(d2)||vnew(d2);
  if(V2.indexOf(n2)<0)V2.push(n2);
  P.typeLine(' '+up(n)+'.1 => '+up(n2)+'.1 [OK]');
  W.mark({virt:VIRT});
  if(d2==='system'&&n2==='monitr.exe'&&n==='2060-monbig.exe')W.mark({mon:true});
}
var LIST=false;
function dumper(){ /* DUMPER from the tape: TAPE MTA0:, FILES, RESTORE of the next saveset, REWIND, SKIP, EXIT */
  MODE='dumper';
  P.ask('DUMPER>',function(l){
    if(MODE!=='dumper')return;
    if(l===null||l===P.INT){inst();return}
    var w=l.trim().toUpperCase().split(/\s+/),c=w[0],t=T.TAPES.MTA0;
    if(!c){dumper();return}
    function is(k){return k.indexOf(c)===0}
    if(is('EXIT')){inst();return}
    if(is('FILES')){LIST=true;dumper();return}
    if(is('SILENCE')){LIST=false;dumper();return}
    if(is('TAPE')||is('SSNAME')||is('SUPERSEDE')){dumper();return}
    if(is('REWIND')){t.pos=0;dumper();return}
    if(is('SKIP')){t.pos=Math.min(t.sets.length,t.pos+(parseInt(w[1],10)||1));dumper();return}
    if(is('RESTORE')){
      var z=t.sets[t.pos];
      if(!z){P.typeLine(' End of Tape.');dumper();return}
      t.pos++;
      if(!z.files){T.err('?Saveset not in DUMPER format');dumper();return}
      var to=(w[2]||'').replace(/^PS:/,''),m=/^<([^>*]+)>/.exec(to),dir=m?m[1].toLowerCase():null;
      var D=new Date(z.date),out=['Saveset "'+z.name+'" '+D.getDate()+'-'+T.MON3[D.getMonth()]+'-'+String(D.getFullYear()).slice(2)+' '+P.p2(D.getHours())+P.p2(D.getMinutes())];
      var into=dir||z.files[0].abs.slice(1);
      out.push(' Loading files into PS:<'+up(into)+'>');
      if(LIST)z.files.forEach(function(f){out.push('  PS:<'+up(f.abs.slice(1))+'>'+up(f.name+'.'+f.ext)+'.1 to PS:<'+up(into)+'>'+up(f.name+'.'+f.ext)+'.1;P777752;A [OK]')}); /* as FILES lists them (TOPS-20 7.0's DUMPER under KLH10) */
      out.push(' End of Saveset.','',' Total files restored:     '+z.files.length,' Total pages restored:     '+z.files.reduce(function(s,f){return s+f.pages},0));
      say(out);
      var VI=vdir(into)||vnew(into);
      z.files.forEach(function(f){var k=f.name+'.'+f.ext;if(VI.indexOf(k)<0)VI.push(k)});
      W.mark({virt:VIRT});
      dumper();return;
    }
    T.err('?Not a defined command');dumper();
  },true);
}

/* ---------- MTBOOT /G143: the file-system initialization (Installation Guide 2.4) ---------- */
function yes(a){return /^Y(E(S)?)?$/.test(a)?true:/^NO?$/.test(a)?false:null}
function q(text,help,then){
  MODE='fs';
  P.ask(text+' ',function(l){
    if(MODE!=='fs')return;
    var a=(l===null||l===P.INT?'':l).trim().toUpperCase();
    if(a==='?'){say(help);q(text,help,then);return}
    then(a,function(){q(text,help,then)});
  },true);
}
function yn(text,help,then){q(text,help,function(a,again){var y=yes(a);if(y===null){again();return}then(y)})}
function initFs(){
  P.typeLine('[FOR ADDITIONAL INFORMATION TYPE "?" TO ANY OF THE FOLLOWING QUESTIONS.]');
  yn('DO YOU WANT TO REPLACE THE FILE SYSTEM ON THE SYSTEM STRUCTURE?',['[TYPE YES TO WRITE A NEW FILE SYSTEM ON THE SYSTEM STRUCTURE]'],function(y){ /* help text unverified */
    if(!y){monitor(true);return} /* the old file system: the monitor comes up on it (unverified) */
    yn('DO YOU WANT TO DEFINE THE SYSTEM STRUCTURE?',['[TYPE YES TO WRITE NEW HOME BLOCKS FOR EACH PACK OF THE STRUCTURE]'],function(y2){
      if(!y2){monitor(true);return}
      q('HOW MANY PACKS ARE IN THIS STRUCTURE:',['[ENTER THE NUMBER OF PACKS IN THE STRUCTURE]'],function(a,again){
        if(a!=='1'){again();return} /* the one RP06 here */
        q('ON WHICH "CHANNEL,CONTROLLER,UNIT" IS LOGICAL PACK # 0 MOUNTED:',['[ENTER A TRIPLE OF NUMBERS SEPARATED BY COMMAS THAT SPECIFY THE','CHANNEL, CONTROLLER, AND UNIT UPON WHICH THE APPROPRIATE PACK IS','MOUNTED. THE FOLLOWING IS A LIST OF VALID CHANNEL, CONTROLLER,','AND UNIT NUMBERS:','1,-1,0 ;TYPE=RP06,DUAL PORT',']'],function(b,again2){
          if(b.replace(/\s/g,'')!=='1,-1,0'){again2();return}
          sizes();
        });
      });
    });
  });
}
function sizes(){
  function num(text,next){q(text,['[ENTER A DECIMAL NUMBER OF PAGES]'],function(a,again){if(!/^\d+$/.test(a)){again();return}next()})}
  yn('DO YOU WANT THE DEFAULT SWAPPING SPACE?',['[THE DEFAULT IS 10070 PAGES]'],function(y){
    function fe(){yn('DO YOU WANT THE DEFAULT SIZE FRONT END FILE SYSTEM?',['[THE DEFAULT IS 950 PAGES]'],function(y2){
      function bt(){yn('DO YOU WANT THE DEFAULT SIZE BOOTSTRAP AREA?',['[THE DEFAULT IS 64 PAGES]'],function(y3){
        function pw(){yn('DO YOU WANT TO ENABLE PASSWORD ENCRYPTION FOR THE SYSTEM STRUCTURE?',['[TYPE YES TO KEEP THE PASSWORDS ENCRYPTED ON THE DISK]'],function(){
          q('WHAT IS THE NAME OF THIS STRUCTURE?',['[ENTER THE NAME OF THE STRUCTURE, SIX CHARACTERS AT MOST]'],function(a,again){
            var n=a.replace(/:$/,'');
            if(!/^[A-Z0-9]{1,6}$/.test(n)){again();return}
            P.typeLine('[STRUCTURE "'+n+'" SUCCESSFULLY DEFINED]');
            refresh();
          });
        })}
        if(y3)pw();else num('HOW MANY PAGES FOR THE BOOTSTRAP AREA?',pw);
      })}
      if(y2)bt();else num('HOW MANY PAGES FOR THE FRONT END FILE SYSTEM?',bt);
    })}
    if(y)fe();else num('HOW MANY PAGES FOR SWAPPING?',fe);
  });
}
function refresh(){ /* the new home blocks, <ROOT-DIRECTORY> and the system's directories: every file that was there is gone */
  W.mark({fs:'refreshed',mon:false,dirs:false});
  VIRT={system:[],subsys:[]};
  W.wipe();['system','subsys','operator','spool','accounts','system-error'].forEach(function(k){P.put('/'+k,'d',{owner:'operator',date:P.now()})});
  monitor(true);
}
})(window.Phosphor);
