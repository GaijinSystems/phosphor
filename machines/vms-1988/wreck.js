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
   - the way back is the era's: at the console, B CS1 boots stand-alone BACKUP from the console floppy, and
     BACKUP MUA0:REQUIRED/SAVE_SET DUA0: restores the system from the distribution tape; the console's B then starts it,
     the installation asks the date, and the machine comes up as the kit has it: the site's files there, the visitor's gone. */
(function(P){
'use strict';
var W=null;
function dim(t){P.typeLine(t,'dim')}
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
   Which of R and E the tables need is not known here: E is taken (unverified) */
function lacks(code,user,bit){
  if(!code||user===P.profile.rootName)return false;
  var cats=user===P.profile.alsoRoot?'SGW':'W',m,got='';
  for(var i=0;i<cats.length;i++){m=new RegExp(cats.charAt(i)+':([RWED]*)').exec(code);if(m)got+=m[1]}
  return got.indexOf(bit)<0;
}
function there(k){return !!newest(F[k])} /* the file is there */
function stage(){ /* where the start stops: null when it comes up whole */
  var s=W.state()||{};
  if(s.disk==='restored')return 'restored';
  if(!there('sysboot'))return 'vmb';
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
});
P.vmsProtected=function(n){ /* SET PROTECTION on a file: kept with the damage, so the next start finds it */
  if(!W||!W.on)return;
  var p=P.pathOf(n),s=W.state()||{},o=Object.assign({},s.prot||{});
  o[p]=n.vprot;W.mark({prot:o});
};
P.vmsLogoutShut=function(user){return lacks(LOGOUT,user,'E')}; /* LOGINOUT.EXE as it was installed at this start */
P.vmsTablesShut=function(user){var n=newest(F.dcltables);return !!W&&W.on&&!!n&&lacks(n.vprot,user,'E')}; /* DCLTABLES, at a login */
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
function halted(){MODE=null;dim('(the VAX has halted. ^P gets the console.)')}
function hung(){MODE=null;dim('(nothing more comes. ^P gets the console.)')}
function diskBoot(){ /* >>>B: VMB from the console, SYSBOOT, SYS.EXE, SYSINIT, and the STARTUP process */
  var g=stage();
  if(g==='restored'){ /* the REQUIRED save set's system, at its first start, goes on with the installation: it asks the date
    (VAX/VMS V4.6, under SIMH); the rest of the kit's questions are not asked here, and the machine comes up as installed */
    upTo(/^Logfile is /);P.typeLine('');
    ask('date','Please enter the date and time (DD-MMM-YYYY HH:MM): ',function(){W.reinstall()});
    return;
  }
  if(g==='vmb'){before(/^SYSBOOT>/);P.typeLine('%BOOT-F-Unable to locate BOOT file');halted();return} /* VMB, with no SYSBOOT.EXE (VAX/VMS V4.6) */
  if(g==='sysboot'){before(/^%%/);P.typeLine('');P.typeLine('%SYSBOOT-F-Unable to locate SYS.EXE');halted();return} /* SYSBOOT, with no SYS.EXE */
  if(g==='startup'||g==='nostartup'){ /* the STARTUP process: with no LOGINOUT, DCL or DCLTABLES it never runs, and with no STARTUP.COM
    LOGINOUT cannot open its input; either way no OPCOM, no SET LOGINS, and no logins (VAX/VMS V4.6) */
    upTo(BANNER);P.typeLine('');P.typeLine('');
    if(g==='nostartup')P.say(['Error opening primary input file SYS$INPUT','Directory not found','No such file']);
    hung();return;
  }
  MODE=null;
  W.bootLines(); /* 'uaf': the system comes up whole, but no login gets through */
  idle();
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

/* ---------- the console (^P), and stand-alone BACKUP ---------- */
function ctrl(k){ /* ^P: the console takes the terminal */
  if(k!=='p'||!TOOK)return false;
  if(MODE==='console')return true;
  MODE='console';
  P.endRead('');
  P.typeLine('^P');
  consoleAsk();
  return true;
}
function consoleAsk(){ /* the 11/785's console: B boots as DEFBOO.CMD does, from DUA0; B CS1 from the console floppy */
  ask('console','>>>',function(l){
    l=l.trim().toUpperCase().replace(/\s+/g,' ');
    if(!l||/^(H|HALT|I|INIT|INITIALIZE|UNJAM)$/.test(l)){consoleAsk();return}
    if(/^B(OOT)?(\/[0-9A-F]+)?( DUA0:?)?$/.test(l)){MODE=null;diskBoot();return}
    if(/^B(OOT)?(\/[0-9A-F]+)? CSA?1:?$/.test(l)){MODE=null;standalone();return}
    P.typeLine('?ILL CMD'); /* unverified wording */
    consoleAsk();
  });
}
function stamp(){ /* $ASCTIM's absolute time: the day padded with a blank, hundredths of a second */
  var d=P.now(),M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  return String(d.getDate()).padStart(2,' ')+'-'+M[d.getMonth()]+'-'+d.getFullYear()+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds())+'.'+P.p2(Math.floor(d.getMilliseconds()/10));
}
function standalone(){ /* stand-alone BACKUP V4.6, as it starts (seen under SIMH from the V4.6 kit) */
  P.typeLine('');P.typeLine('');
  P.typeLine('   VAX/VMS Version V4.6  6-Jul-1987 17:00');
  P.typeLine('');P.typeLine('');
  P.pause(4000);
  P.queue(function(){P.typeLine('%BACKUP-I-IDENT, Stand-alone BACKUP V4.6; the date is '+stamp());sa()});
}
function sa(){
  ask('backup','$ ',function(l){
    l=l.trim();
    if(!l){sa();return}
    backup(l);
  });
}
/* its one command, BACKUP: input, output, with the qualifiers. Anything else is not a verb it knows; the kit's REQUIRED save
   set on the tape on MUA0: restored onto DUA0: brings the system back. (Seen under SIMH: %CLI-W-IVVERB for another verb, the
   devices with their SABKUP$ names, and BACKUP-I-PROCDONE and the questions after a restore. What it says of a save set the
   tape does not hold, or of a command left short, is not known here: unverified wording) */
function backup(l){
  var w=l.toUpperCase().replace(/\s*\/\s*/g,'/').split(/\s+/),v=w[0].split('/'),q=v.slice(1);
  if(!/^BAC(K(U(P)?)?)?$/.test(v[0])){P.typeLine('%CLI-W-IVVERB, unrecognized command verb - check validity and spelling');P.typeLine(' \\'+v[0]+'\\');sa();return}
  var a=w.slice(1).map(function(x){var p=x.split('/');q=q.concat(p.slice(1));return p[0]}).filter(Boolean);
  if(a.length<2){P.typeLine('%CLI-W-INSFPRM, missing command parameters - supply all required parameters');sa();return}
  var from=a[0].replace(/^_/,'').replace(/^SABKUP\$/,''),to=a[1].replace(/^_/,'').replace(/^SABKUP\$/,''),m=/^MUA0:(.*)$/.exec(from);
  if(!m||!q.some(function(x){return /^SAV/.test(x)})){P.typeLine('%BACKUP-F-OPENIN, error opening _SABKUP$'+from+' as input');P.typeLine('-SYSTEM-W-NOSUCHFILE, no such file');sa();return}
  var set=m[1].replace(/;\d*$/,'').replace(/\.$/,'');
  if(set!=='REQUIRED'){P.typeLine('%BACKUP-F-OPENIN, error opening _SABKUP$MUA0:'+m[1]+' as input');P.typeLine('-SYSTEM-W-NOSUCHFILE, no such file');sa();return}
  if(!/^DUA0:?$/.test(to)){P.typeLine('%BACKUP-F-OPENOUT, error opening _SABKUP$'+to+' as output');P.typeLine('-SYSTEM-W-NOSUCHDEV, no such device available');sa();return}
  P.pause(8000);
  P.queue(function(){
    if(q.some(function(x){return /^VE/.test(x)})){P.typeLine('%BACKUP-I-STARTVERIFY, starting verification pass');P.pause(3000)}
    P.queue(function(){
      W.mark({disk:'restored'});
      P.typeLine('%BACKUP-I-PROCDONE, Operation completed.  Processing finished at '+stamp());
      P.say(['If you do not want to perform another standalone BACKUP operation,','use the console to halt the system.','',
        'If you do want to perform another standalone BACKUP operation, ','ensure the standalone application volume is online and ready.']);
      again();
    });
  });
}
function again(){
  ask('backup','Enter "YES" to continue: ',function(l){
    if(/^Y(E(S)?)?$/i.test(l.trim())){standalone();return}
    again();
  });
}
})(window.Phosphor);
