/* PHOSPHOR-9 terminal: machine "vms-1988", disk DUA0:. Files have versions: NAME.TYP;n.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  var SD=P.systemDate;
  function d(p){P.put(p,'d',{owner:'system',date:SD})}
  function f(p,body){P.put(p,'f',{owner:'system',date:SD,body:body})}
  function exe(p,size,date){P.put(p,'f',{owner:'system',date:date||SD,bin:true,size:size})}
  /* an ODS-2 volume's master file directory holds the reserved files, itself (000000.DIR) among them; the system root
     [SYS0] holds the system directories. SYSTEM's and FIELD's default directories are [SYSMGR] and [SYSMAINT] in it */
  [['000000.dir',1],['backup.sys',0],['badblk.sys',2],['badlog.sys',0],['bitmap.sys',150],['contin.sys',0],['corimg.sys',0],['indexf.sys',1360],['volset.sys',0]].forEach(function(r){
    exe('/'+r[0]+';1',r[1]*512,new Date(1987,5,15,11,54)); /* in blocks, and dated, as DIRECTORY/SIZE/DATE DUA0:[000000] lists them on the V4.6 kit's system disk */
  });
  ['mom$system','syscbi','syserr','sysexe','syshlp','syslib','sysmaint','sysmgr','sysmsg','systest','sysupd'].forEach(function(n){d('/sys0/'+n)});
  /* the volume's own [SYSEXE] and [SYSMAINT], beside [SYS0], as the V4.6 kit's system disk has them: SYSBOOT.EXE in the one (seen
     with DIRECTORY/SIZE/DATE DUA0:[SYSEXE] on VAX/VMS V4.6 under SIMH), nothing in the other */
  exe('/sysexe/sysboot.exe;1',91*512,new Date(1987,5,15,11,54));d('/sysmaint');
  /* in blocks, as the V4.6 system disk has them (read off a disk installed from the V4.6 kit under SIMH, r7-vms/vax/ready.ra82) */
  [['authorize',140],['backup',189],['dcl',143],['directory',94],['edt',5],['loginout',107],['mail',160],['phone',38],['set',227],['show',170],['sys',487],['sysboot',91],['sysgen',129],['sysinit',102],['type',55],['vmb',57]].forEach(function(r){
    exe('/sys0/sysexe/'+r[0]+'.exe;1',r[1]*512);
  });
  /* STARTUP.COM, which SYSINIT has the STARTUP process run at each boot: a short one in its form, not DIGITAL's */
  f('/sys0/sysexe/startup.com;1',['$ ! VAX/VMS system startup','$ SET NOON','$ RUN SYS$SYSTEM:SYSGEN','AUTOCONFIGURE ALL','$ @SYS$MANAGER:VMSIMAGES INSTALL','$ RUN SYS$SYSTEM:JOBCTL','$ @SYS$MANAGER:SYSTARTUP','$ EXIT']);
  P.put('/sys0/sysexe/sysuaf.dat;1','f',{owner:'system',date:new Date(1987,5,15,11,58,16,510),bin:true,size:24*512,prot:true,vprot:'(S:RWE,O:RWE,G:RWE,W)'}); /* made with the kit, (S:RWE,O:RWE,G:RWE,W:) (r7-vms/vax/g3ve.txt) */
  /* SYS$HELP's libraries, in blocks, as V4.6's DIRECTORY/SIZE lists them */
  [['acledt',44],['anlrmshlp',16],['cafhelp',10],['debughlp',516],['diskquota',11],['edfhlp',21],['edthelp',154],['exchnghlp',133],['helplib',2235],['instalhlp',16],
   ['latcp',27],['mailhelp',114],['mnrhelp',26],['ncphelp',240],['patchhelp',56],['phonehelp',13],['sda',53],['shwclhelp',91],['sysgen',66],['teco',45],['tpuhelp',280],
   ['uafhelp',116],['vmstlrhlp',20],['wp',21]].forEach(function(r){exe('/sys0/syshlp/'+r[0]+'.hlb;1',r[1]*512)});
  exe('/sys0/syslib/dcltables.exe;1',265*512);exe('/sys0/syslib/librtl.exe;1',144*512);exe('/sys0/syslib/starlet.olb;1',2950*512); /* (the same disk) */
  exe('/sys0/sysmsg/sysmsg.exe;1',293*512);
  P.put('/sys0/syserr/errlog.sys;1','f',{owner:'system',date:SD,bin:true,size:2*512,prot:true,vprot:'(S:RWED,O:RWED,G:RE,W)'}); /* the error log: not the guest's to read (DIRECTORY/SIZE: no privilege; DUMP: -RMS-E-PRV; r7-vms/vax/g5v1.txt, g5v2.txt) */
  f('/sys0/sysmgr/operator.log;1',['%%%%%%%%%%%  OPCOM   1-JAN-'+P.profile.year+' 09:12:38.71  %%%%%%%%%%%','Logfile has been initialized by operator _OPA0:','Logfile is SYS$SYSROOT:[SYSMGR]OPERATOR.LOG;1']);
  d('/games');
  function monsterDate(){ /* posted 30 Nov 1988 (comp.sources.games v05i088), and built here that day: never ahead of the clock, nor before
                             the install (as the Multics machine dates what came after its install) */
    var posted=new Date(1988,10,30,12,0,0),n=P.now();
    return posted<n?posted:new Date(Math.max(SD.getTime(),n.getTime()-864e5));
  }
  [['moria',409600],['monster',286720],['conquest',180224],['adventure',132096],['empire',97792],['startrek',52736]].forEach(function(g){
    exe('/games/'+g[0]+'.exe;1',g[1],g[0]==='monster'&&monsterDate());
  });
  f('/sys0/sysmgr/systartup.com;1',['$ ! Site-specific startup','$ SET LOGINS /INTERACTIVE=64','$ MOUNT/SYSTEM DUA1: USERDISK','$ ! FIELD still has its default password. Ask DIGITAL to change it.','$ EXIT']);
  f('/guest/login.com;2',['$ ! Your login file','$ SET PROMPT="'+String(P.profile.prompt||'$ ').replace(/"/g,'""')+'"', /* the prompt the site gives (prompt:), $ by default */'$ SET TERMINAL/INQUIRE','$ ! Games are in [GAMES]. Not during prime shift.','$ ADVENTURE :== $DUA0:[GAMES]ADVENTURE','$ STARTREK :== $DUA0:[GAMES]STARTREK','$ EMPIRE :== $DUA0:[GAMES]EMPIRE','$ MORIA :== $DUA0:[GAMES]MORIA','$ MONSTER :== $DUA0:[GAMES]MONSTER','$ CONQUEST :== $DUA0:[GAMES]CONQUEST','$ EXIT']);
  f('/guest/login.com;1',['$ ! Your first login file','$ EXIT']);
  if(P.saved('empire/save'))P.put('/guest/empsave.dat;1','f',{owner:'guest',date:SD,bin:true,size:30720,store:'empire/save'}); /* a saved EMPIRE: DELETE it to start again */
});
