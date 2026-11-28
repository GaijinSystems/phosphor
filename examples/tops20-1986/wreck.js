/* PHOSPHOR-9 terminal: machine "tops20-1986", wrecked (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What an ENABLEd OPERATOR (a WHEEL) can do to TOPS-20 here, and what follows, as the real one did (seen on TOPS-20 7.1 and
   7.0 under KLH10):
   - DELETE of <SYSTEM> files, EXPUNGE or not: a deleted generation is as good as gone to BOOT, which loads the newest one
     left. The running monitor goes on from memory. A deleted EXEC.EXE is mapped by every job, so EXPUNGE does not free it
     (UNDELETE still brings it back), but PUSH says "?EXEC not found" and a job started afterwards gets "NO EXEC" and the
     monitor's mini-exec, MX>. A new generation of MONITR.EXE that is not a program (COPY, RENAME or a DUMPER restore of
     a text file over it) is what BOOT loads next time. Deleting n-CONFIG.CMD is not fatal: the 7.1 system came up.
   - the next start (a reload): BOOT says "?BOOT: File not found:  PS:<SYSTEM>MONITR.EXE" or "File not in EXE format"
     and asks again at BOOT>, where another file may be named. With the monitor there but no EXEC, the system comes up,
     SYSJOB's jobs die with NO EXEC, and the terminal gets NO EXEC and MX>.
   - nobody comes to put it right: it stays so until SET-UP's reset (hold the power button) puts it back as it came. */
(function(P){
'use strict';
var W=null,T=null,LOADED=null;
var MONPG=553,EXECPG=115,LOADING='[BOOT: Loading] [OK]';
function line(l){return (l===null||l===P.INT?'':l).trim()} /* a line read, ^C or none as an empty one */
function up(s){return String(s).toUpperCase()}

/* ---------- what is on the disk ---------- */
function sysFile(name,ext){ /* the newest generation in <SYSTEM> that is not deleted */
  var d=T.folder('/system');if(!d)return null;
  return T.newest(T.entries(d)).filter(function(e){return e.name===name&&e.ext===ext&&e.node.type!=='d'})[0]||null;
}
function isMonitor(n){return !!n&&n.bin&&n.size===MONPG*2560}
function execThere(){var e=sysFile('exec','exe');return !!e&&e.node.bin&&e.node.size===EXECPG*2560}

P.setup(function(){
  W=P.wreck;W.boot=start;W.fails=fails; /* fails: whether the next start fails, asked before it */
});
P.setup(function(){ /* the running EXEC: PUSH and LOGOUT find the EXEC gone */
  T=P.tops20;var B=T.BYNAME;
  var push=B.PUSH.run;
  B.PUSH.run=function(a,raw){if(!execThere()){T.err('?EXEC not found');return}if(push)push(a,raw)};
  var out=B.LOGOUT.run;
  B.LOGOUT.run=function(a,raw){var on=T.S.on;out(a,raw);if(on&&!execThere()&&P.wreck.on)P.queue(function(){P.typeLine('NO EXEC');mx(true)})}; /* the next job on the line has no EXEC */
});

/* ---------- the start ---------- */
function fails(){return !(isMonitor((sysFile('monitr','exe')||{}).node)&&execThere())}
function start(){
  if(!fails())return false;
  P.queue(function(){W.bootLines(function(t){return t===LOADING?null:true});P.typeLine('');diskLoad('')}); /* BOOT> and RETURN */
  return true;
}
function bootPrompt(){ /* the disk's BOOT: a file to load, or a switch */
  P.ask('BOOT>',function(l){
    l=line(l);
    P.typeLine('');
    if(/^\//.test(l)){bootSwitch(l);return}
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
function load(name){ /* BOOT reads a file: its entry once it is an EXE file, or null once it has said why not */
  var r=T.find1(name.replace(/^PS:/,''),{ext:'exe'});
  if(!r.e||r.e.node.type==='d'){P.typeLine('');P.typeLine('  ?BOOT: File not found:  '+name);P.typeLine('');return null}
  if(!r.e.node.bin){P.typeLine('[BOOT: Loading] ');P.typeLine('  ?BOOT: File not in EXE format:  '+name);P.typeLine('');return null}
  P.typeLine(LOADING);
  return r.e;
}
function diskLoad(spec){
  var e=load(full(spec));
  if(!e){bootPrompt();return}
  if(!isMonitor(e.node))return; /* a program, not a monitor: started where the monitor starts, it does not come up (unverified) */
  monitor();
}
function bootSwitch(l){ /* /L loads PS:<SYSTEM>MONITR.EXE, /G starts what is loaded (/G141 the monitor's own DDT) */
  var m=/^\/(L|G(\d*))$/i.exec(l);
  if(!m){P.typeLine('  ?BOOT: Unknown switch');P.typeLine('');bootPrompt();return}
  if(/^L$/i.test(m[1])){
    var e=load('PS:<SYSTEM>MONITR.EXE');
    if(e){LOADED=isMonitor(e.node)?'disk':'other';P.typeLine('')}
    bootPrompt();return;
  }
  if(LOADED!=='disk')return; /* nothing in memory to start, or no monitor: the processor stops (unverified) */
  if(m[2]==='141'){P.typeLine('EDDT');return} /* the monitor's own DDT (MTBOOT /G141, TOPS-20 7.0 under KLH10) */
  if(m[2]===''||m[2]==='147')monitor();
}

/* ---------- the monitor comes up ---------- */
function monitor(){
  LOADED=null;
  var on=false;
  function rest(t){if(!on){on=t===LOADING;return false}return true}
  if(execThere()){W.resume(rest);return}
  W.bootLines(rest); /* SYSJOB's own jobs die with NO EXEC; the terminal's job gets the mini-exec */
  P.typeLine('NO EXEC');
  mx(false);
}

/* ---------- MX>, the monitor's mini-exec: G(ET FILE), S(TART), R(ESET); anything else is "?" ---------- */
function mx(inShell){
  P.ask('MX>',function(l){
    l=up(line(l));
    if(!l){mx(inShell);return}
    var c=l.charAt(0),arg=l.replace(/^G(ET)?(\s+FILE)?\s*/,'');
    if(c==='G'&&!arg){P.typeLine('?');mx(inShell);return}
    if(c==='G'){getFile(arg);mx(inShell);return}
    if(c==='R'){LOADED=null;mx(inShell);return}
    if(c==='S'&&LOADED==='exec'){
      LOADED=null;P.typeLine('');P.typeLine(' TOPS-20 Command processor 6.1(273)');
      if(inShell)return; /* back at the EXEC's @ */
      execUp();return;
    }
    P.typeLine('?');mx(inShell);
  },true);
}
function getFile(spec){ /* an EXE file on the disk: the EXEC, a copy of it kept elsewhere, or another program */
  var r=T.find1(spec.toLowerCase(),{ext:'exe'});
  if(!r.e||!r.e.node.bin){P.typeLine('?');return}
  LOADED=r.e.node.size===EXECPG*2560&&r.e.name==='exec'?'exec':'other';
}
function execUp(){ /* the EXEC on the terminal, as on a line where no one has logged in */
  T.S.on=false;
  P.profile.noLogin=true;P.profile.welcome=[];
  W.resume(function(){return false});
}
})(window.Phosphor);
