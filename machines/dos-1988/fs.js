/* PHOSPHOR-9 terminal: machine "dos-1988", drive C:.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  function sys(p,o){return P.sys(p,'f',o)}
  sys('/io.sys',{bin:true,size:22398,hidden:true});
  sys('/msdos.sys',{bin:true,size:30128,hidden:true});
  sys('/command.com',{bin:true,size:25308});
  sys('/config.sys',{body:['FILES=20','BUFFERS=20','SHELL=C:\\COMMAND.COM C:\\ /P']});
  sys('/autoexec.bat',{body:['@ECHO OFF','CTTY COM1','PROMPT $P$G','PATH C:\\DOS;C:\\COMM']});
  /* sizes as on Microsoft's own MS-DOS 3.30 diskettes (the 2-02-88 build) */
  var DOS=[['attrib.exe',10656],['chkdsk.com',9819],['debug.com',15866],['diskcopy.com',6264],['edlin.com',7495],['fdisk.com',48983],
   ['find.exe',6403],['format.com',11671],['label.com',2346],['more.com',282],['sort.exe',1946],
   ['sys.com',4725],['tree.com',3540],['xcopy.exe',11216]];
  P.sys('/dos','d');
  DOS.forEach(function(f){sys('/dos/'+f[0],{bin:true,size:f[1]})});
  P.sys('/comm','d');
  sys('/comm/term.exe',{bin:true,size:46872});
  /* TERM's dialing directory, TERM.DIR, and the owner's logon script for his own board, BBS.SCR, plain text as
     Procomm's and Qmodem's were: an entry a line (name, number, speed, line settings, script), and a script that waits
     for the board's prompts and sends his handle and password, in the manner of Procomm's ASPECT. Made as they are
     read, from the board's settings (../shared/bbs.js, loaded as the PC starts) */
  function board(f){return P.bbs&&P.bbs.conf?f(P.bbs.conf(),P.bbs.directory()):[]}
  sys('/comm/term.dir',{body:function(){return board(function(C,D){
    return ['; TERM 2.3 dialing directory','; name               number     baud  line   script'].concat(D.map(function(d,i){
      return (d[0].slice(0,20).padEnd(20)+' '+d[1].padEnd(10)+' '+String(d[2]).padEnd(5)+' N-8-1'+(i?'':'  BBS.SCR')).trimEnd();
    }));
  })}});
  sys('/comm/bbs.scr',{body:function(){return board(function(C){
    return ['; '+C.name+', '+C.number+': log on as the sysop','waitfor "Handle: "','transmit "'+C.sysop+'^M"',
      'waitfor "Password: "','transmit "'+C.password+'^M"'];
  })}});
  P.queue(function(){return P.load(['../shared/bbs.js'])});
  P.sys('/zork','d');
  [['zork1',86838],['zork2',92524],['zork3',87984]].forEach(function(f){sys('/zork/'+f[0]+'.com',{bin:true,size:8704});sys('/zork/'+f[0]+'.dat',{bin:true,size:f[1]})});
  sys('/zork/leaflet.txt',{body:P.zork.leaflet});
  sys('/zork/fcd3.txt',{body:P.zork.fcd3});
  sys('/.label',{body:['FROBOZZ'],hidden:true}); /* the volume label (commands.js, label) */
  /* drive A:'s diskette, MS-DOS 3.30's own, which C:\DOS came from: in the drive only after a start from it (commands.js, AROOT) */
  P.sys('/.a','d',{hidden:true});
  sys('/.a/io.sys',{bin:true,size:22398,hidden:true});
  sys('/.a/msdos.sys',{bin:true,size:30128,hidden:true});
  sys('/.a/command.com',{bin:true,size:25308});
  DOS.forEach(function(f){sys('/.a/'+f[0],{bin:true,size:f[1]})});
  ['nul','con','prn','aux'].forEach(function(d){sys('/'+d,{dev:[0,0],hidden:true})});
});
