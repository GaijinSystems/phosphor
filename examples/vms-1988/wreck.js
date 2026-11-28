/* PHOSPHOR-9 terminal: machine "vms-1988", wrecked (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What SYSTEM and FIELD can do to VAX/VMS V4.6 here, and what follows, as the real one did (seen under SIMH, with the
   V4.6 kit):
   - DELETE of the files the system starts from, in SYS$SYSTEM and SYS$LIBRARY (or of their directories, once emptied).
     The running system goes on from what it has open: an image installed at the start (LOGINOUT, DCLTABLES) still works
     until the next one. SYSUAF.DAT is read at each login: with it gone, a terminal's login fails at once.
   - SET PROTECTION that takes the system's execute access from LOGINOUT.EXE: after the next start no one without BYPASS can
     log out, the guest among them. (On SYSUAF.DAT it changes nothing.)
   - INITIALIZE of DUA0:, the system disk, is refused while it is mounted, and it cannot be dismounted (commands.js).
   - the next start (a reload) fails where the real one did, and nothing more comes: the VAX halts, or the system never
     gets as far as taking a login.
   - nobody comes to put it right: it stays so until SET-UP's reset (hold the power button) puts it back as it came. */
(function(P){
'use strict';
var W=null,LOGOUT=null; /* LOGOUT: LOGINOUT.EXE's protection as INSTALL found it at this start */
function ask(p,then,hidden){P.queue(function(){P.ask(p,function(l){then(l===null||l===P.INT?'':String(l))},true,hidden)})}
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
  W.fails=function(){return !!stage()}; /* whether the next start fails, asked before it */
  W.ctrl=ctrl;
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
var BANNER=/^\s*VAX\/VMS Version /;
function start(){
  var s=W.state();
  if(s&&s.prot)Object.keys(s.prot).forEach(function(p){var n=P.find(p,true);if(n)n.vprot=s.prot[p]}); /* the protection SET PROTECTION gave */
  var lo=newest(F.loginout);LOGOUT=lo&&lo.vprot||null; /* its protection as INSTALL found it at this start */
  if(!stage())return false;
  P.queue(function(){diskBoot()});
  return true;
}
function upTo(re){var seen=false;W.bootLines(function(t){if(seen)return null;if(re.test(t))seen=true;return true})} /* the boot lines, to the one re matches */
function before(re){W.bootLines(function(t){return re.test(t)?null:true})} /* the boot lines before the one re matches */
function diskBoot(){ /* >>>B: VMB from the console, SYSBOOT, SYS.EXE, SYSINIT, and the STARTUP process */
  var g=stage();
  if(g==='vmb'){ /* VMB, with no SYSBOOT.EXE: the VAX halts (VAX/VMS V4.6, under SIMH) */
    before(/^SYSBOOT>/);P.typeLine('%BOOT-F-Unable to locate BOOT file');
    return;
  }
  if(g==='sysboot'){ /* SYSBOOT, with no SYS.EXE: the VAX halts (VAX/VMS V4.6, under SIMH) */
    before(/^%%/);P.typeLine('');P.typeLine('%SYSBOOT-F-Unable to locate SYS.EXE');
    return;
  }
  if(g==='startup'||g==='nostartup'){ /* the STARTUP process: with no LOGINOUT, DCL or DCLTABLES it never runs, and with no STARTUP.COM
    LOGINOUT cannot open its input; either way no OPCOM, no SET LOGINS, and no logins (VAX/VMS V4.6) */
    upTo(BANNER);P.typeLine('');P.typeLine('');
    if(g==='nostartup')P.say(['Error opening primary input file SYS$INPUT','Directory not found','No such file']);
    return;
  }
  W.bootLines(); /* 'uaf': the system comes up whole, but no login gets through */
  idle();
}
/* the system up, but no login gets through: with no SYSUAF.DAT, RETURN wakes the line, Username: is asked, LOGINOUT says it
   cannot read the file and the line is idle again (VAX/VMS V4.6, on a terminal other than the console) */
function idle(){
  ask('',function(){
    ask(P.profile.loginPrompt,function(name){
      if(!name.trim()){idle();return}
      P.typeLine('Error accessing system authorization file');
      P.typeLine('File not found');
      idle();
    });
  },true);
}
P.vmsLoginDead=idle; /* LOGOUT with SYSUAF.DAT gone: the next login fails the same way */
function ctrl(k){ /* ^Y, DCL's own interrupt, which the terminal takes as it takes CTRL/C (no program's CTRL/C handler sees it) */
  if(k!=='y')return false;
  P.vmsCtrlY=true;try{document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,bubbles:true}))}finally{P.vmsCtrlY=false}
  return true;
}
})(window.Phosphor);
