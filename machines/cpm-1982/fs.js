/* PHOSPHOR-9 terminal: machine "cpm-1982", drive A:. CP/M has no folders.
   DRI's programs are the sizes of DRI's 2.2 distribution disk; their bytes are in dri.js (dri: which), loaded when one runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  [['asm.com',8192,1],['ddt.com',4864,1],['dump.com',512,1],['ed.com',6656,1],['load.com',1792,1],['movcpm.com',9856],
   ['pip.com',7424,1],['stat.com',5248,1],['submit.com',1280,1],['sysgen.com',1408],['term.com',6144],['xsub.com',768,1]].forEach(function(f){
    P.sys('/'+f[0],'f',f[2]?{bin:true,size:f[1],dri:f[0]}:{bin:true,size:f[1]});
  });
  /* TERM's phone list, TERM.PHN, plain text in capitals as the CP/M programs' were: a board a line, its name and number,
     and for the owner's own board his logon, what to wait for and what to send, in pairs, as a UUCP chat script has
     them (\s a space). Made as it is read, from the board's settings (../shared/bbs.js, loaded as the machine starts) */
  P.sys('/term.phn','f',{body:function(){
    if(!P.bbs||!P.bbs.conf)return [];
    var C=P.bbs.conf();
    return ['; TERM V1.1 PHONE LIST','; NAME              NUMBER     LOGON: WAIT FOR, THEN SEND'].concat(P.bbs.directory().map(function(d,i){
      return (d[0].slice(0,19).padEnd(19)+' '+d[1].padEnd(10)+(i?'':' HANDLE: '+C.sysop.replace(/ /g,'\\s')+' PASSWORD: '+C.password.replace(/ /g,'\\s'))).toUpperCase().trimEnd();
    }));
  }});
  P.queue(function(){return P.load(['../shared/bbs.js'])});
  [['zork1.com',8704,0],['zork1.dat',76032,0],['zork2.com',8704,3],['zork2.dat',82688,3]].forEach(function(f){ /* the .DATs: Zork I release 28, Zork II release 19, in whole records */
    P.sys('/'+f[0],'f',{bin:true,size:f[1],user:f[2]}); /* user: the CP/M user area it lives in */
  });
});
