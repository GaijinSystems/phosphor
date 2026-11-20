/* PHOSPHOR-9 terminal: machine "cpm-1982", drive A:. CP/M has no folders.
   DRI's programs are the sizes of DRI's 2.2 distribution disk; their bytes are in dri.js (dri: which), loaded when one runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  [['asm.com',8192,1],['ddt.com',4864,1],['dump.com',512,1],['ed.com',6656,1],['load.com',1792,1],['movcpm.com',9856],
   ['pip.com',7424,1],['stat.com',5248,1],['submit.com',1280,1],['sysgen.com',1408],['term.com',6144],['xsub.com',768,1]].forEach(function(f){
    P.sys('/'+f[0],'f',f[2]?{bin:true,size:f[1],dri:f[0]}:{bin:true,size:f[1]});
  });
  [['zork1.com',8704,0],['zork1.dat',86912,0],['zork2.com',8704,3],['zork2.dat',92544,3]].forEach(function(f){
    P.sys('/'+f[0],'f',{bin:true,size:f[1],user:f[2]}); /* user: the CP/M user area it lives in */
  });
});
