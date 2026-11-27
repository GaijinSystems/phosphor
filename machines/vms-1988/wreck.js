/* PHOSPHOR-9 terminal: machine "vms-1988", wrecked and put right again (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What SYSTEM and FIELD can do to VAX/VMS V4.6 here, and what follows, as the real one did (seen under SIMH, with the
   V4.6 kit):
   - DELETE of the files the system starts from, in SYS$SYSTEM and SYS$LIBRARY (or of their directories, once emptied).
     The running system goes on from what it has open: an image installed at the start (LOGINOUT, DCLTABLES) still works
     until the next one. SYSUAF.DAT is read at each login: with it gone, a terminal's login fails at once.
   - SET PROTECTION that takes the system's execute access from LOGINOUT.EXE: after the next start no one without BYPASS can
     log out, the guest among them. (On SYSUAF.DAT it changes nothing.)
   - INITIALIZE of DUA0:, the system disk, is refused while it is mounted, and it cannot be dismounted (commands.js).
   - the next start (a reload) fails where the real one did. ^P then gets the console (>>>).
   - the console terminal, OPA0:, is in the machine room, and SET-UP's CONSOLE key walks there and back; ^P at the
     visitor's own terminal, TXA2:, walks there and types ^P on it. At OPA0: one may log in as on any line, SYSTEM among
     them, which is how the owner mends what a guest cannot (a LOGINOUT.EXE no one may run); see the console section below.
   - the way back is the era's: at the console, B CS1 boots stand-alone BACKUP from the console floppy, and
     BACKUP MUA0:REQUIRED/SAVE_SET DUA0: restores the system from the distribution tape; the console's B then starts it,
     the installation asks the date, and the machine comes up as the kit has it: the site's files there, the visitor's gone. */
(function(P){
'use strict';
var W=null;
function dim(t){P.typeLine(t,'dim',null,{speed:.12})}
function ask(m,p,then,hidden){ /* a line read in mode m: dropped if the mode has changed (^P) before it starts or after */
  MODE=m;
  P.queue(function(){if(MODE===m)P.ask(p,function(l){if(MODE===m)then(l===null||l===P.INT?'':String(l))},true,hidden)});
}
/* the files each stage of the start needs: VMB loads SYSBOOT, SYSBOOT loads SYS.EXE, SYSINIT starts the STARTUP process
   (LOGINOUT, DCL with DCLTABLES, STARTUP.COM), and LOGINOUT reads SYSUAF.DAT at each login */
var F={sysboot:'/sys0/sysexe/sysboot.exe',sys:'/sys0/sysexe/sys.exe',sysinit:'/sys0/sysexe/sysinit.exe',loginout:'/sys0/sysexe/loginout.exe',
  dcl:'/sys0/sysexe/dcl.exe',dcltables:'/sys0/syslib/dcltables.exe',startup:'/sys0/sysexe/startup.com',sysuaf:'/sys0/sysexe/sysuaf.dat'};
function newest(p){ /* the newest version of the file p names, or null */
  var i=p.lastIndexOf('/'),d=P.find(p.slice(0,i),true),b=p.slice(i+1)+';',n=null,v=0;
  if(!d||d.type!=='d')return null;
  Object.keys(d.kids).forEach(function(k){if(k.indexOf(b)===0&&+k.slice(b.length)>v&&d.kids[k].type==='f'){v=+k.slice(b.length);n=d.kids[k]}});
  return n;
}
/* SET PROTECTION is checked by the category a user falls in: the guest, [200,201], is the world; FIELD, [1,10], is in the
   system group and the owner's group, so S, G and W all count for him; SYSTEM has BYPASS. Seen on VAX/VMS V4.6, with
   (S,O,G,W): on SYS$LIBRARY:DCLTABLES.EXE, a login without access fails at once ("Error activating command interpreter
   tables DCLTABLES"); on LOGINOUT.EXE, the image installed at the start serves until the next one, after which a process
   without access cannot run it to log out; on SYSUAF.DAT nothing changes, as LOGINOUT reads it with its own privileges.
   The tables need R or E: the world's R alone, or E alone, lets the guest in, and neither does not (V4.6, under SIMH) */
function lacks(code,user,bits){ /* the user has none of bits */
  if(!code||user===P.profile.rootName)return false;
  var cats=user===P.profile.alsoRoot?'SGW':'W',m,got='';
  for(var i=0;i<cats.length;i++){m=new RegExp(cats.charAt(i)+':([RWED]*)').exec(code);if(m)got+=m[1]}
  return !bits.split('').some(function(b){return got.indexOf(b)>=0});
}
function there(k){return !!newest(F[k])} /* the file is there */
/* VMB finds SYSBOOT.EXE even renamed: the file is still there under its new name, and the start goes on as ever; deleted,
   it is not found (VAX/VMS V4.6 under SIMH: RENAME to SYSBOOT.OLD boots, DELETE SYSBOOT.EXE;* stops VMB). Where a renamed
   SYSBOOT.EXE now is, is kept with the damage */
function sysbootKept(){var p=(W.state()||{}).sysboot,n=p&&P.find(p,true);return !!n&&n.type==='f'}
P.vmsRenamed=function(was,n){
  if(!W||!W.on)return;
  var s=W.state()||{},boot=newest(F.sysboot);
  if(was===s.sysboot||!boot&&new RegExp('^'+F.sysboot.replace(/\./g,'\\.')+';\\d+$').test(was))W.mark({sysboot:P.pathOf(n)});
};
function stage(){ /* where the start stops: null when it comes up whole */
  var s=W.state()||{};
  if(s.disk==='restored')return 'restored';
  if(s.disk==='kit')return 'vmb'; /* LIBRARY's or OPTIONAL's image on the disk: no SYSBOOT.EXE where VMB looks */
  if(!there('sysboot')&&!sysbootKept())return 'vmb';
  if(!there('sys'))return 'sysboot';
  if(!there('sysinit')||!there('loginout')||!there('dcl')||!there('dcltables'))return 'startup';
  if(!there('startup'))return 'nostartup';
  if(!there('sysuaf'))return 'uaf';
  return null;
}
P.setup(function(){
  W=P.wreck;
  W.boot=start;
  W.ctrl=ctrl;
  P.vmsTT='TXA2';
  if(W.on)P.setupKey({label:'CONSOLE',run:consoleKey,help:function(){
    return WHERE==='OPA0'?'back to your own terminal, TXA2:':'go to the machine room\'s console terminal, OPA0:';
  }});
});
P.vmsProtected=function(n){ /* SET PROTECTION on a file: kept with the damage, so the next start finds it */
  if(!W||!W.on)return;
  var p=P.pathOf(n),s=W.state()||{},o=Object.assign({},s.prot||{});
  o[p]=n.vprot;W.mark({prot:o});
};
P.vmsLogoutShut=function(user){return lacks(LOGOUT,user,'E')}; /* LOGINOUT.EXE as it was installed at this start */
P.vmsTablesShut=function(user){var n=newest(F.dcltables);return !!W&&W.on&&!!n&&lacks(n.vprot,user,'RE')}; /* DCLTABLES, at a login */
var DROP=null; /* the prompts the site set, while a failed login has the line */
P.vmsLineDrop=function(){ /* the login failed once LOGINOUT had the line: DCL never starts, and Username: is asked again (the RETURN
  VAX/VMS V4.6 waits for first is not waited for here) */
  if(!DROP)DROP=[P.profile.prompt,P.profile.rootPrompt];
  P.profile.prompt=P.profile.rootPrompt=P.profile.loginPrompt;
  P.queue(function(){P.typeLine('')});
};
P.vmsDropped=function(line){ /* what is typed then is a user name: LOGINOUT's again, as if typed at Username: */
  if(!DROP)return false;
  P.profile.prompt=DROP[0];P.profile.rootPrompt=DROP[1];DROP=null;
  P.relogin(String(line).trim());
  return true;
};
P.vmsUafGone=function(){return !!W&&W.on&&!there('sysuaf')}; /* LOGINOUT, at the next login, cannot read SYSUAF.DAT */

/* ---------- the start ---------- */
var MODE=null,TOOK=false,LOGOUT=null; /* MODE: what reads the terminal now. TOOK: this start is the machine's */
var BANNER=/^\s*VAX\/VMS Version /;
function start(){
  PROT=[];(function walk(n){if(n.prot)PROT.push(n);if(n.type==='d')Object.keys(n.kids).forEach(function(k){if(n.kids[k]!==n&&n.kids[k].parent===n)walk(n.kids[k])})})(P.root); /* the site's locked files, as a login other than SYSTEM's finds them */
  var s=W.state();
  if(s&&s.prot)Object.keys(s.prot).forEach(function(p){var n=P.find(p,true);if(n)n.vprot=s.prot[p]}); /* the protection SET PROTECTION gave */
  var lo=newest(F.loginout);LOGOUT=lo&&lo.vprot||null; /* its protection as INSTALL found it at this start */
  var g=stage();
  if(g==='restored'){W.reinstall();return true}
  if(!g)return false;
  TOOK=true;
  P.queue(function(){diskBoot()});
  return true;
}
function upTo(re){var seen=false;W.bootLines(function(t){if(seen)return null;if(re.test(t))seen=true;return true})} /* the boot lines, to the one re matches */
function before(re){W.bootLines(function(t){return re.test(t)?null:true})} /* the boot lines before the one re matches */
function halted(){MODE=null;HALTED=DEAD=true;RESUME=null;dim('(the VAX has halted. ^P gets the console.)')}
var AGAIN=[]; /* what CONTINUE runs into next, after a failed start's halt: the lines in turn, or always the one a function gives */
function hung(){MODE=null;RESUME=function(){MODE=null};dim('(nothing more comes. ^P gets the console.)')}
function diskBoot(){ /* >>>B: VMB from the console, SYSBOOT, SYS.EXE, SYSINIT, and the STARTUP process */
  var g=stage();
  if(g==='restored'){ /* the REQUIRED save set's system, at its first start, goes on with the installation: it asks the date
    (VAX/VMS V4.6, under SIMH); the rest of the kit's questions are not asked here, and the machine comes up as installed */
    upTo(/^Logfile is /);P.typeLine('');
    (function date(quiet){RESUME=function(){date(true)};ask('date',quiet?'':'Please enter the date and time (DD-MMM-YYYY HH:MM): ',function(){W.reinstall()})})();
    return;
  }
  AGAIN=[];
  if(g==='vmb'){ /* VMB, with no SYSBOOT.EXE; CONTINUE from its halt runs into the same (VAX/VMS V4.6, under SIMH) */
    before(/^SYSBOOT>/);P.typeLine('%BOOT-F-Unable to locate BOOT file');
    AGAIN=function(){return '%BOOT-F-Unable to locate BOOT file'};
    halted();return;
  }
  if(g==='sysboot'){ /* SYSBOOT, with no SYS.EXE; CONTINUE from its halt goes on to its next error and halts again, twice;
    after that each CONTINUE halts again at once, saying nothing (VAX/VMS V4.6, under SIMH) */
    before(/^%%/);P.typeLine('');P.typeLine('%SYSBOOT-F-Unable to locate SYS.EXE');
    AGAIN=['%SYSBOOT-E-End of file error reading SYS.EXE','%SYSBOOT-F-Unexpected Exception'];
    halted();return;
  }
  if(g==='startup'||g==='nostartup'){ /* the STARTUP process: with no LOGINOUT, DCL or DCLTABLES it never runs, and with no STARTUP.COM
    LOGINOUT cannot open its input; either way no OPCOM, no SET LOGINS, and no logins (VAX/VMS V4.6) */
    upTo(BANNER);P.typeLine('');P.typeLine('');
    if(g==='nostartup')P.say(['Error opening primary input file SYS$INPUT','Directory not found','No such file']);
    hung();return;
  }
  MODE=null;
  W.bootLines(); /* 'uaf': the system comes up whole, but no login gets through */
  if(WHERE==='OPA0')opaIdle();else idle();
}
/* the system up, but no login gets through: with no SYSUAF.DAT, RETURN wakes the line, Username: is asked, LOGINOUT says it
   cannot read the file and the line is idle again (VAX/VMS V4.6, on a terminal other than the console) */
function idle(){
  ask('idle','',function(){
    ask('idle',P.profile.loginPrompt,function(name){
      if(!name.trim()){idle();return}
      P.typeLine('Error accessing system authorization file');
      P.typeLine('File not found');
      idle();
    });
  },true);
}
P.vmsLoginDead=function(){TOOK=true;idle()}; /* LOGOUT with SYSUAF.DAT gone: the next login fails the same way */

/* ---------- the console terminal, OPA0:, and the console program (^P) ----------
   The visitor's terminal is TXA2:. The VAX-11/785's console terminal, OPA0:, is in the machine room: SET-UP's CONSOLE
   key walks there, and back again, and ^P at TXA2: walks there and types ^P on it. On OPA0: VMS takes a login as on any
   line, and the visitor's process on TXA2: waits meanwhile. ^P on OPA0: puts the console program (the console LSI-11's,
   from the console floppy) in console I/O mode, >>>; the VAX goes on running. Until it halts, the console takes SHOW, SET,
   CLEAR, HELP and HALT; what needs the processor is refused, with ?CPU NOT IN CONSOLE WAIT LOOP, COMMAND ABORTED. HALT stops
   it, HALTED AT and its PC, and then nothing runs: no terminal is answered, not even with an echo. CONTINUE goes on from
   there, and SET TERMINAL PROGRAM gives the terminal back to VMS. B runs DEFBOO.CMD, whose first command halts the VAX, and
   boots it again: here, a reload. A command the console does not know is ?'TEXT' IS INCORRECT. (DEC, VAX-11/780 Diagnostic
   System User's Guide, EK-DS780-UG-002, 1979: the console's modes, its command list and abbreviations, and its error
   messages; the PC, 80008B1F, is where an idle VAX/VMS V4.6 halts, its idle loop's BRB, seen under SIMH. The layout of SHOW's
   second line, and what B prints before VMB's own lines, are not known here: unverified) */
var TXOUT=false,PARK=false,WHERE='TXA2',CIO=false,HALTED=false,DEAD=false,PENDP=false,OPA0IN=false,RESUME=null,PROT=[],TOLD=false;
/* WHERE: the terminal the visitor is at. CIO: the console program has OPA0: (console I/O mode). HALTED: the VAX has halted;
   DEAD: in a start that failed. PENDP: ^P
   typed while a command ran on OPA0:. OPA0IN: someone is logged in there. RESUME: what VMS was reading on OPA0:, read on
   (no prompt again) once the console gives the terminal back. AWAY: each terminal's process, while the visitor is at the other */
var AWAY={TXA2:null,OPA0:null};
var GO='(you go to the machine room, to the VAX\'s console terminal, OPA0:. SET-UP\'s CONSOLE key takes you back.)',
  GOP='(you go to the machine room, to the VAX\'s console terminal, OPA0:, and type ^P on it. SET-UP\'s CONSOLE key takes you back.)';
function rootish(u){return u===P.profile.rootName||u===P.profile.alsoRoot}
function grab(){return {user:P.st.user,home:P.st.home,cwd:P.st.cwd,login:P.st.login,proc:P.vmsProcess()}}
function become(s){ /* the process the visitor is at now: s, or none (a line no one is logged in at) */
  var want=!!s&&rootish(s.user);
  if(want&&!P.rootHeld())P.su();
  else if(!want&&P.suNow())P.unsu();
  if(P.rootHeld())PROT.forEach(function(n){n.prot=!want}); /* SYSTEM logged in at TXA2:, and someone else at OPA0: */
  if(!s)return;
  P.st.user=s.user;P.st.home=s.home;P.st.cwd=s.cwd;P.st.login=s.login;
  if(s.proc)P.vmsProcess(s.proc);
}
function shellBack(login){ /* TXA2:'s DCL prompt again, the process as it was; login: a new one, LOGINOUT's welcome first */
  var n=P.profile.noLogin;P.profile.noLogin=true;P.vmsQuiet=!login;
  try{W.resume(function(){return null})}finally{P.profile.noLogin=n;P.vmsQuiet=false}
}
function atShell(){ /* TXA2: is at DCL's prompt, no program reading it, or its line is waiting for a login */
  var t=document.getElementById('term'),o=document.getElementById('out'),l=o&&o.lastElementChild,p=rootish(P.st.user)?P.profile.rootPrompt:P.profile.prompt;
  if(MODE!==null||!t||!l||!t.classList.contains('idle'))return false;
  return P.vmsOut()||l.textContent.indexOf(p)===0||l.textContent.indexOf(p.toUpperCase())===0;
}
function unpark(){if(PARK){PARK=false;P.queue(function(){P.endRead('')})}} /* the read that kept TXA2:'s prompt from taking what was typed: done with */
function toOpa0(note,p){ /* p: ^P is typed on it at once */
  if(WHERE==='OPA0')return;
  TXOUT=!TOOK&&P.vmsOut();
  AWAY.TXA2=TOOK||TXOUT?null:grab(); /* a start that failed has no process on TXA2:, nor has a line no one is logged in at */
  WHERE='OPA0';P.vmsTT='OPA0';MODE=null;
  dim(note);
  var s=OPA0IN?AWAY.OPA0:null;AWAY.OPA0=null;
  become(s);
  if(CIO||HALTED&&DEAD){CIO=true;unpark();consoleAsk();return}
  if(p){ /* what VMS was doing there, to go on with once the console gives it back */
    RESUME=HALTED?null:TOOK?(stage()==='uaf'?opaIdle:RESUME):s?function(){dcl()}:opaIdle;
    console_();return;
  }
  if(HALTED){gone(true);return}
  if(TOOK){if(stage()==='uaf')opaIdle();else if(RESUME)RESUME();else MODE=null;return} /* the start's own: a failed start's console, or stand-alone BACKUP */
  if(s)dcl();else opaIdle();
}
function toTxa2(){
  if(WHERE==='TXA2')return;
  if(OPA0IN)AWAY.OPA0=grab();
  WHERE='TXA2';P.vmsTT='TXA2';MODE=null;
  dim('(you go back to your own terminal, TXA2:.)');
  var s=AWAY.TXA2;AWAY.TXA2=null;
  become(s);
  if(HALTED&&!DEAD){gone(true);return}
  if(TOOK){if(stage()==='uaf')idle();else MODE=null;return}
  if(TXOUT){opaIdle();return} /* the line no one was logged in at: idle, as it was */
  shellBack();
}
P.vmsOther=function(){ /* the visitor's process on the other terminal, for SHOW USERS and SHOW SYSTEM */
  var s=WHERE==='TXA2'?(OPA0IN?AWAY.OPA0:null):AWAY.TXA2;
  return s?[{user:s.user,tt:WHERE==='TXA2'?'OPA0':'TXA2'}]:[];
};
P.vmsConsoleOut=function(){ /* LOGOUT at OPA0: its line idle again */
  if(WHERE!=='OPA0'||!OPA0IN)return false;
  OPA0IN=false;become(null);
  return true;
};
P.vmsStuck=function(){ /* LOGOUT refused at TXA2: where the owner would go */
  if(TOLD||WHERE!=='TXA2'||!W||!W.on)return;
  TOLD=true;dim('(the console terminal, OPA0:, is in the machine room: SET-UP\'s CONSOLE key, or ^P, takes you there.)');
};
/* SET-UP's CONSOLE key: the walk to the machine room and back. What the terminal was reading where the visitor leaves it
   is dropped, as ^P drops it (a line half typed there is no one's); a program or a command running there keeps the
   visitor until it is done, as one has no prompt to leave */
function consoleKey(su){
  if(!W||!W.on)return;
  if(WHERE==='OPA0'){
    if(MODE==='o-busy'){su.say('a command is running at opa0:. wait for its prompt.');return}
    su.close();
    toTxa2();P.endRead('');
    return;
  }
  var shell=!TOOK&&MODE===null;
  if(shell&&!atShell()){su.say('a program has your terminal, txa2:. wait for its prompt.');return}
  su.close();
  if(shell){ /* from DCL's prompt (or Username:): what was typed there goes */
    var kb=document.getElementById('kb');if(kb){kb.value='';kb.dispatchEvent(new Event('input',{bubbles:true}))}
    PARK=true;P.readLine('',true,true);unpark();
  }
  toOpa0(GO);
  if(!shell)P.endRead(''); /* TXA2:'s own read, a failed start's line or a halted VAX's: dropped */
}
/* OPA0:'s line, while VMS has it: RETURN wakes it, then Username: and Password:, as at TXA2:. TXA2:'s own, logged out,
   once the visitor has been to the console and back */
function opaIdle(){
  if(WHERE==='OPA0')RESUME=opaIdle;
  ask('o-idle','',function(){opaUser()},true);
}
function opaUser(quiet){
  if(WHERE==='OPA0')RESUME=function(){opaUser(true)};
  ask('o-user',quiet?'':P.profile.loginPrompt,function(name){
    var n=name.trim().toLowerCase(),R=P.profile;
    if(!n){opaUser();return}
    if(WHERE==='OPA0'&&P.vmsUafGone&&P.vmsUafGone()){uafLogin(0,false,name.trim());return}
    if(n===R.user){logIn(n);return} /* the guest, with no password */
    opaWord(n,n===R.rootName?R.rootPassword:n===R.alsoRoot?R.alsoRootWord:null);
  });
}
function opaWord(n,w,quiet){
  if(WHERE==='OPA0')RESUME=function(){opaWord(n,w,true)};
  ask('o-word',quiet?'':'Password: ',function(l){
    if(w&&l.toLowerCase()===String(w).toLowerCase()){logIn(n);return}
    P.pause(1400);P.typeLine(P.profile.loginFailed);
    if(P.onLoginFail)P.onLoginFail(n);
    opaIdle();
  },true);
}
/* With SYSUAF.DAT gone, LOGINOUT lets the console in, whatever the name: it asks the password twice, and DCL's prompt
   follows, with no welcome. The process has the name typed as its user name, _OPA0: as its process name, SYSTEM's UIC and
   every privilege, and SYS$SYSROOT:[SYSEXE] as its default (VAX/VMS V4.6, under SIMH: FOO, GUEST and SYSTEM on OPA0:) */
function uafLogin(k,quiet,name){
  RESUME=function(){uafLogin(k,true,name)};
  ask('o-word',quiet?'':'Password: ',function(){
    if(!k){uafLogin(1,false,name);return}
    become({user:P.profile.rootName,home:'/sys0/sysexe',cwd:'/sys0/sysexe',login:P.now()});
    P.vmsNewProcess();if(P.vmsWho)P.vmsWho({user:name.toUpperCase(),proc:'_OPA0:'});
    OPA0IN=true;dcl();
  },true);
}
function logIn(n){
  if(P.vmsTablesShut&&P.vmsTablesShut(n)){ /* as at TXA2: LOGINOUT cannot map DCLTABLES, and Username: comes again */
    P.say(['Error activating command interpreter tables DCLTABLES','Insufficient privilege or file protection violation','']);
    opaUser();return;
  }
  var h=P.profile.home||P.profile.homes+'/'+n;
  become({user:n,home:h,cwd:h,login:P.now()});
  P.vmsNewProcess();
  if(WHERE==='TXA2'){MODE=null;shellBack(true);return} /* LOGINOUT's welcome, LOGIN.COM, and DCL's prompt there */
  OPA0IN=true;
  P.say(P.profile.welcome); /* LOGINOUT's welcome and LOGIN.COM (commands.js) */
  dcl();
}
function dcl(quiet){ /* DCL at OPA0: */
  if(PENDP){PENDP=false;console_();return}
  RESUME=function(){dcl(true)};
  ask('o-dcl',quiet?'':rootish(P.st.user)?P.profile.rootPrompt:P.profile.prompt,function(l){
    MODE='o-busy';
    if(l.trim())P.exec(l);
    P.queue(function(){
      if(WHERE!=='OPA0'||MODE!=='o-busy')return;
      MODE=null;
      if(OPA0IN)dcl();else opaIdle();
    });
  });
}
/* the VAX halted: the terminal reads, and nothing answers or echoes */
function gone(first){
  if(first&&MODE!=='gone')dim('(the VAX has halted: nothing answers here.)');
  ask('gone','',function(){gone()},true);
}
function ctrl(k){ /* ^P; and ^Y, DCL's own interrupt, which the terminal takes as it takes CTRL/C (no program's CTRL/C handler sees it) */
  if(k==='y'){P.vmsCtrlY=true;try{document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}))}finally{P.vmsCtrlY=false}return true}
  if(k!=='p'||!W||!W.on)return false;
  if(CIO)return true; /* the console has the terminal already */
  if(WHERE==='TXA2'){
    var shell=!TOOK&&MODE===null;
    if(shell&&!atShell())return true; /* a program has TXA2:, which takes ^P as nothing */
    if(shell){ /* from DCL's prompt (or Username:): what was typed there goes, and what is typed until the console reads is no one's */
      var kb=document.getElementById('kb');if(kb){kb.value='';kb.dispatchEvent(new Event('input',{bubbles:true}))}
      PARK=true;P.readLine('',true,true);
    }
    toOpa0(GOP,true);
    if(!shell)P.endRead(''); /* TXA2:'s own read, a failed start's line or a halted VAX's: dropped */
    return true;
  }
  if(MODE==='o-busy'){PENDP=true;return true} /* a command is running there: the console has it once DCL reads again */
  console_();
  return true;
}
function console_(){ /* ^P on OPA0: console I/O mode */
  CIO=true;MODE='console';
  if(PARK){PARK=false;P.queue(function(){P.endRead('')})}else P.endRead('');
  P.typeLine('^P');
  consoleAsk();
}
function consoleAsk(){
  ask('console','>>>',function(l){
    l=l.trim().toUpperCase().replace(/\s+/g,' ');
    var w=l.split(' ')[0];
    if(!l){consoleAsk();return}
    if(/^B(OOT)?(\/[0-9A-F]+)?( DUA0:?)?$/.test(l)){ /* DEFBOO.CMD: it halts the VAX and boots it from DUA0 */
      CIO=HALTED=DEAD=false;MODE=null;
      if(TOOK){diskBoot();return}
      P.pause(600);P.queue(function(){location.reload()});return;
    }
    if(/^B(OOT)?(\/[0-9A-F]+)? CSA?1:?$/.test(l)){CIO=HALTED=DEAD=false;TOOK=true;MODE=null;standalone();return}
    if(/^HALT?$|^H$/.test(l)){HALTED=true;P.typeLine('HALTED AT 80008B1F');consoleAsk();return} /* H is HALT; HELP needs HE */
    if(/^SH(OW?)?$/.test(l)){P.say(['CPU '+(HALTED?'HALTED':'RUNNING')+', SOMM CLEAR, STEP=NONE, CLOCK=NORM','RAD=HEX, ADD=PHYS, DAT=LONG, FILL=00, REL=00000000']);consoleAsk();return}
    if(/^HE(LP?)?$/.test(l)){P.say(['!VAX-11/785 CONSOLE COMMANDS (THIS SITE\'S SHORT LIST)','!  HALT          STOPS THE PROCESSOR','!  CONTINUE      GOES ON FROM WHERE IT STOPPED',
      '!  BOOT          BOOTS FROM THE DEFAULT DEVICE (BOOT CS1: FROM THE CONSOLE FLOPPY)','!  SHOW          THE CONSOLE\'S AND THE PROCESSOR\'S STATE',
      '!  SET TERMINAL PROGRAM   GIVES THE TERMINAL BACK TO THE PROGRAM RUNNING','!  ^P            FROM THE PROGRAM BACK TO THE CONSOLE']);consoleAsk();return} /* in the help file's form; the text is this site's */
    if(/^SE(T)? T(E(R(M(I(N(A(L)?)?)?)?)?)?)? PR(O(G(R(A(M)?)?)?)?)?$/.test(l)){toVms();return}
    if(/^C(O(N(T(I(N(U(E)?)?)?)?)?)?)?$/.test(l)){
      if(!HALTED){P.typeLine('?CPU NOT IN CONSOLE WAIT LOOP, COMMAND ABORTED');consoleAsk();return}
      if(DEAD&&typeof AGAIN==='function'){CIO=false;P.typeLine(AGAIN());halted();return}
      if(DEAD&&AGAIN.length){CIO=false;P.typeLine('');P.typeLine(AGAIN.shift());halted();return}
      if(DEAD){CIO=false;halted();return} /* past SYSBOOT's last error: the next instruction is a HALT too, and nothing is typed */
      HALTED=false;toVms();return;
    }
    if(/^(I(N(I(T(I(A(L(I(Z(E)?)?)?)?)?)?)?)?)?|U(N(J(AM?)?)?)?)$/.test(l)){consoleAsk();return}
    if(/^(E|EX|EXA|EXAM|EXAMI|EXAMIN|EXAMINE|D|DE|DEP|DEPO|DEPOS|DEPOSI|DEPOSIT|S|ST|STA|STAR|START|N|NE|NEX|NEXT)(\/|$)/.test(w)&&!HALTED){P.typeLine('?CPU NOT IN CONSOLE WAIT LOOP, COMMAND ABORTED');consoleAsk();return}
    if(/^(E|EX|EXA|EXAM|EXAMI|EXAMIN|EXAMINE|D|DE|DEP|DEPO|DEPOS|DEPOSI|DEPOSIT|S|ST|STA|STAR|START|N|NE|NEX|NEXT)(\/|$)/.test(w)){consoleAsk();return} /* the processor's registers and memory are not kept here */
    P.typeLine('?\''+w+'\' IS INCORRECT');
    consoleAsk();
  });
}
function toVms(){ /* program I/O mode: the terminal is VMS's again, reading on where it was */
  CIO=false;MODE=null;
  if(HALTED){gone(true);return}
  if(TOOK&&!RESUME&&stage()==='uaf'){opaIdle();return}
  if(RESUME){RESUME();return}
  if(OPA0IN)dcl(true);else opaIdle();
}

/* ---------- stand-alone BACKUP ---------- */
function stamp(){return P.vmsAbsTime(P.now())} /* $ASCTIM's absolute time, now */
function rings(t,n){P.typeLine(t,null,function(){for(var i=0;i<n;i++)setTimeout(function(){if(P.bell)P.bell()},i*160)})} /* t, and n BELs after it: the
  console's bell rings twice after IDENT and three times after PROCDONE (stand-alone BACKUP V4.6, under SIMH) */
function standalone(){ /* stand-alone BACKUP V4.6, as it starts (seen under SIMH from the V4.6 kit) */
  RESUME=null;
  P.typeLine('');P.typeLine('');
  P.typeLine('   VAX/VMS Version V4.6  6-Jul-1987 17:00');
  P.typeLine('');P.typeLine('');
  P.pause(4000);
  P.queue(function(){rings('%BACKUP-I-IDENT, Stand-alone BACKUP V4.6; the date is '+stamp(),2);sa()});
}
function sa(quiet){
  RESUME=function(){sa(true)};
  ask('backup',quiet?'':'$ ',function(l){
    l=l.trim();
    if(!l){sa();return}
    backup(l);
  });
}
/* its one command, BACKUP: input, output, with the qualifiers. Anything else is not a verb it knows; the kit's REQUIRED save
   set on the tape on MUA0: restored onto DUA0: brings the system back. A fatal error ends the operation as a restore does:
   the question whether to do another, asked again whole for any answer but YES (or Y). As seen under SIMH, with the V4.6
   kit and a TU81 as MUA0: %CLI-W-IVVERB for another verb, INSFPRM for a parameter left off, MAXPARM for one too many and
   IVQUAL for a qualifier BACKUP has not, each with $ again; /LIST with no save set is LISINPSAV, and /LIST of one types
   "Listing of save set(s)" first; a save set not on the tape is OPENIN with RMS's spec, MUA0:[000000]NOSUCH.; (the type
   and version as typed, none added), a device not there is PARSE with the spec filled in from [SYSEXE], then CHN and
   NOSUCHDEV; BACKUP-I-PROCDONE and the question after a restore. ^Z at either prompt is *EXIT* and the prompt again */
var BQ=['before','block_size','brief','buffer_count','by_owner','comment','compare','confirm','crc','created','delete','density','exclude',
  'expired','fast','full','group_size','ignore','image','incremental','initialize','interchange','journal','label','list','log','modified',
  'new_version','owner_uic','physical','protection','record','replace','rewind','save_set','select','since','truncate','verify','volume'];
var SADEV=/^(DUA[01]|MUA0|CSA1)$/; /* the devices stand-alone BACKUP finds here: the disks, the tape drive, the console floppy */
function bspec(t,dir){ /* a spec as RMS gives it back: device, directory ([000000] on a volume, [SYSEXE] where the parse stopped), NAME.TYP;VER */
  var m=/^(?:SABKUP\$)?([A-Z0-9$_]+):(\[[^\]]*\])?([^;]*)(;\d*)?$/.exec(t.replace(/^_/,''))||[null,'',null,t,null],n=m[3],dot=n.indexOf('.');
  return {dev:m[1],s:m[1]+':'+(m[2]&&dir!=='[SYSEXE]'?m[2]:dir)+(dot<0?n+'.':n)+(m[4]||';'),name:n.replace(/\.$/,'')}; /* name: REQUIRED, or REQUIRED. */
}
(function(was){P.onEof=function(k,r){return k==='z'&&MODE==='backup'?{says:'*EXIT*'}:was?was(k,r):null}})(P.onEof); /* stand-alone BACKUP's ^Z */
function bfail(){P.say([].slice.call(arguments));another()}
function backup(l){
  var w=l.toUpperCase().replace(/\s*\/\s*/g,'/').split(/\s+/),v=w[0].split('/'),q=v.slice(1);
  if(!/^BAC(K(U(P)?)?)?$/.test(v[0])){P.typeLine('%CLI-W-IVVERB, unrecognized command verb - check validity and spelling');P.typeLine(' \\'+v[0]+'\\');sa();return}
  var a=w.slice(1).map(function(x){var p=x.split('/');q=q.concat(p.slice(1));return p[0]}).filter(Boolean);
  var bad=q.filter(function(x){var k=x.split('=')[0].toLowerCase().replace(/^no/,'');return !k||!BQ.some(function(b){return b.indexOf(k)===0})})[0];
  if(bad!==undefined){P.typeLine('%CLI-W-IVQUAL, unrecognized qualifier - check validity, spelling, and placement');P.typeLine(' \\'+bad.split('=')[0]+'\\');sa();return}
  if(a.length>2){P.typeLine('%CLI-W-MAXPARM, too many parameters - reenter command with fewer parameters');P.typeLine(' \\'+a[2]+'\\');sa();return}
  var list=q.some(function(x){return /^LI/.test(x)}),save=q.some(function(x){return /^SA/.test(x)});
  if(list&&!save){bfail('%BACKUP-F-LISINPSAV, /LIST requires save set as input');return}
  if(!a.length||a.length<2&&!list){P.typeLine('%CLI-W-INSFPRM, missing command parameters - supply all required parameters');sa();return}
  var I=bspec(a[0],'[SYSEXE]'),O=a[1]?bspec(a[1],'[SYSEXE]'):null,chn='-RMS-F-CHN, assign channel system service request failed',nodev='-SYSTEM-W-NOSUCHDEV, no such device available';
  if(I.dev&&!SADEV.test(I.dev.replace(/^SABKUP\$/,''))){bfail('%BACKUP-F-PARSE, error opening '+I.s,chn,nodev);return}
  if(O&&O.dev&&!SADEV.test(O.dev)&&!/^(OPA0|LPA0|TXA\d)$/.test(O.dev)){bfail('%BACKUP-F-PARSE, error opening '+O.s,chn,nodev);return}
  var from=a[0].replace(/^_/,'').replace(/^SABKUP\$/,''),to=(a[1]||'').replace(/^_/,'').replace(/^SABKUP\$/,''),onTape=I.dev==='MUA0';
  if(list)P.say(['Listing of save set(s)','']);
  if(onTape&&(!save||!KIT.test(I.name))||save&&/^DUA[01]$/.test(I.dev)){ /* not on the volume: RMS's spec, in its [000000] */
    bfail('%BACKUP-F-OPENIN, error opening '+bspec(a[0],'[000000]').s.replace(/:\[[^\]]*\]/,':[000000]')+' as input','-SYSTEM-W-NOSUCHFILE, no such file');return;
  }
  if(!onTape||!save){bfail('%BACKUP-F-OPENIN, error opening _SABKUP$'+from+' as input','-SYSTEM-W-NOSUCHFILE, no such file');return} /* unverified */
  if(list){listKit(I.name,q.some(function(x){return /^FU/.test(x)}));return}
  if(!/^DUA0:?$/.test(to)){P.typeLine('%BACKUP-F-OPENOUT, error opening _SABKUP$'+to+' as output');P.typeLine('-SYSTEM-W-NOSUCHDEV, no such device available');another();return}
  P.pause(8000);
  P.queue(function(){
    if(q.some(function(x){return /^VE/.test(x)})){P.typeLine('%BACKUP-I-STARTVERIFY, starting verification pass');P.pause(3000)}
    P.queue(function(){
      W.mark({disk:I.name==='REQUIRED'?'restored':'kit'}); /* each save set is an image of a whole volume, and restored as one: LIBRARY or
        OPTIONAL leaves a disk VMB cannot boot ("%BOOT-F-Unable to locate BOOT file", VAX/VMS V4.6 under SIMH) */
      rings('%BACKUP-I-PROCDONE, Operation completed.  Processing finished at '+stamp(),3);
      another();
    });
  });
}
var KIT=/^(REQUIRED|LIBRARY|OPTIONAL)$/; /* the kit's save sets on the tape, in that order */
function listKit(name,full){ /* /LIST of one of them: its header and files as the kit has them (kit.js), the total, then the console's
  form feed as blank lines, and PROCDONE (stand-alone BACKUP V4.6 under SIMH). /FULL: each file's size, owner, dates, file ID,
  protection and attributes under its name, in the layout BACKUP gives them, the name alone on its line when it is too long */
  var ok=false;
  P.queue(function(){return P.load(['kit.js']).then(function(x){ok=x})});
  P.queue(function(){
    var K=ok&&P.vmsKit&&P.vmsKit[name],L=[],dir='',X=full&&K&&K.full,T=X?X.files.split(' '):[],k=0,M=' '.repeat(22);
    if(K){
      L=L.concat(K.head);
      K.files.replace(/\[[^\]]*\]|\S+ \d+ \d+/g,function(w){
        if(w.charAt(0)==='['){dir=w;return}
        var p=w.split(' '),n=dir+p[0],cre=K.dates[+p[2]];
        if(!X){L.push(n+p[1].padStart(61-n.length)+'  '+cre);return}
        var f=(T[k++]+',,,,,,,').split(','),al=f[0]||p[1],sz='Size: '+p[1].padStart(7)+'/'+al.padEnd(10)+'Created: '+cre;
        if(n.length<22)L.push(n.padEnd(22)+sz);else L.push(n,M+sz);
        L.push(M+'Owner: '+X.owners[+(f[5]||0)].padEnd(17)+'Revised: '+(f[6]?K.dates[+f[6]]:cre)+' ('+(f[7]||'1')+')',
          M+'File ID: '+('('+f[1]+','+(f[2]||f[1])+','+(f[3]||'1')+')').padEnd(15)+'Expires: <None specified>',' '.repeat(46)+'Backup:  <No backup done>');
        L=L.concat(X.classes[+f[4]].replace('#',al).split('\n'),['']);
      });
      L=L.concat(['',K.total,'End of save set']);
      for(var i=0;i<(X?X.fill:K.fill);i++)L.push('');
      P.say(L);
    }
    P.pause(1000);
    P.queue(function(){rings('%BACKUP-I-PROCDONE, Operation completed.  Processing finished at '+stamp(),3);another()});
  });
}
function another(quiet){ /* the question after an operation, and again whole after any answer but YES */
  RESUME=function(){another(true)};
  if(!quiet)P.say(['If you do not want to perform another standalone BACKUP operation,','use the console to halt the system.','',
    'If you do want to perform another standalone BACKUP operation, ','ensure the standalone application volume is online and ready.']);
  ask('backup',quiet?'':'Enter "YES" to continue: ',function(l){
    if(/^Y(E(S)?)?$/i.test(l.trim())){standalone();return}
    another();
  });
}
})(window.Phosphor);
