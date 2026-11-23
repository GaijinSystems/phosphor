/* PHOSPHOR-9 terminal: machine "tops20-1986", structure PS:. Files have generations: NAME.TYP.n,
   and <DIR.SUB> is the folder /dir/sub.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  var SD=P.systemDate;
  function d(p,o){P.put(p,'d',Object.assign({owner:'operator',date:SD},o||{}))}
  function f(p,body,o){P.put(p,'f',Object.assign({owner:'operator',date:SD,body:body},o||{}))}
  function exe(p,pages,o){P.put(p,'f',Object.assign({owner:'operator',date:SD,bin:true,size:pages*2560},o||{}))}
  ['/subsys','/games','/system','/help','/operator','/mail','/documentation'].forEach(function(p){d(p)});
  P.find('/operator',true).prot=true;
  /* DEC's programs as the 6.1 tapes restore them: their own dates (Pacific time) and writer */
  function dec(y,mo,d,h,mi,s){return {date:new Date(y,mo-1,d,h,mi,s),author:'DMCDANIEL'}}
  exe('/system/monitr.exe.1',553,Object.assign({prot:true},dec(1985,9,6,10,59,23)));
  exe('/system/exec.exe.1',115,dec(1985,8,23,8,47,50));
  f('/system/6-1-config.cmd.1',['TERMINAL 12 SPEED 9600','ENABLE LOGINS'],{prot:true});
  f('/system/monnam.txt.1',['DEC20, TOPS-20 Monitor 6.1(7030)']);
  f('/system/login.cmd.1',['DEFINE GAMES: PS:<GAMES>','DEFINE HLP: PS:<HELP>']);
  /* what SYSJOB has PTYCON type at startup, to log in the OPR job: OPERATOR's password, in a file anyone may read */
  if(P.profile.rootPassword)f('/system/ptycon.ato.1',['SILENCE','LOG PTYCON.LOG','DEFINE 0 OPR','CONNECT 0','LOGIN OPERATOR '+String(P.profile.rootPassword||'').toUpperCase()+' OPERATOR','ENABLE','OPR']);
  exe('/subsys/fortra.exe.1',212);
  [['edit',25,dec(1985,8,20,7,47,20)],['macro',36,dec(1985,8,19,13,21,30)],['link',108,dec(1985,8,19,13,29,43)],['dumper',35,dec(1985,8,27,6,47,59)],
   ['filcom',9,dec(1985,8,20,7,49,38)],['mail',7,dec(1985,9,6,2,28,34)],['rdmail',6,dec(1985,9,5,13,44,50)]].forEach(function(x){exe('/subsys/'+x[0]+'.exe.1',x[1],x[2])});
  /* the games: ADVENTURE, and DUNGEON with the text and index files its FORTRAN opens beside it */
  [['adventure.exe',112],['dungeon.exe',96],['dtext.dat',41],['dindx.dat',3]].forEach(function(x){exe('/games/'+x[0]+'.1',x[1])});
  f('/guest/login.cmd.1',['DEFINE SYS: SYS:,GAMES:','TERMINAL VT100','INFORMATION MAIL']);
  f('/mail/mail.txt.1',[],{prot:true});
});
