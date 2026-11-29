/* PHOSPHOR-9 terminal: machine "irix-1993", wrecked (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What root can do to IRIX 4.0.5 here, and what follows. None of it could be run on a real Crimson for this, so the
   wording below follows the shape of SGI's PROM and inst of the time and is unverified where it is not System V's own:
   - rm -rf / takes everything but the folders other file systems are mounted on (/usr); csh's own commands still work,
     the rest are "Command not found."
   - a write onto the root partition (dd, cat or cp onto /dev/root, /dev/rroot, /dev/dsk/dks0d1s0 or its raw twin), onto
     the whole volume (dks0d1s7, its volume header and sash with it), or mkfs over the root.
   - the next start (a reload): the PROM's "Starting up the system...", then sash cannot load /unix (or, with the volume
     header gone, the PROM cannot load sash), and the PROM's System Maintenance Menu. With /unix but no /etc/init the
     kernel comes up and goes no further; with no getty, no login; with no /bin/csh login says "No shell".
   - nobody comes to put it right: it stays so until SET-UP's reset (hold the power button) puts it back as it came. The
     menu's Install System Software and Recover System want the CD-ROM and a backup tape, and neither is there. */
(function(P){
'use strict';
var W=null,KERNEL=/^IRIX Release /;
function file(p){var n=P.find(p,true);return !!n&&n.type==='f'}
function line(l){return (l===null||l===P.INT?'':l).trim()} /* a line read, ^C or none as an empty one */

P.setup(function(){
  W=P.wreck;
  W.mounts=['/usr']; /* /etc/fstab: /dev/usr on /usr */
  W.disk=function(n){W.mark({disk:n.disk==='vol'?'volume':'scrambled'})};
  W.boot=start;
  W.fails=function(){return fails(vital())}; /* whether the next start fails, asked before it */
});
/* mkfs: what it prints is not known here (unverified), so it prints nothing; over the root partition, the root is gone */
P.command({names:['mkfs'],path:'/etc',noHelpFlag:true,run:function(a,raw,w){
  var W2=w.slice(1).filter(function(x){return x.charAt(0)!=='-'});
  if(!W2.length){P.typeLine('usage: mkfs [-q] [-i] special [blocks [inodes]]','err');P.status(1);return}
  var n=P.find(W2[0],true);
  if(!n||!n.dev){P.typeLine('mkfs: '+W2[0]+': not a special file','err');P.status(1);return}
  if(!P.may(n,'w')){P.typeLine('mkfs: cannot open '+W2[0],'err');P.status(1);return}
  if(n.disk)W.mark({disk:n.disk==='vol'?'volume':'blank'});
}});

/* ---------- the start ---------- */
function vital(){
  var s=W.state()||{};
  return {disk:s.disk||null,unix:file('/unix'),init:file('/etc/init'),sh:file('/bin/sh'),getty:file('/etc/getty'),
    login:file('/bin/login'),passwd:file('/etc/passwd'),csh:file('/bin/csh')};
}
function fails(v){return !!v.disk||!(v.unix&&v.init&&v.sh&&v.getty&&v.login&&v.passwd&&v.csh)}
function start(){
  if(!fails(vital()))return false;
  P.queue(function(){W.bootLines(function(t){return t===''||/^Starting up/.test(t)?true:null});system()});
  return true;
}
function system(){ /* the PROM's autoboot: sash from the volume header, which loads /unix */
  var v=vital();
  if(v.disk==='volume'){P.typeLine('Unable to load dksc(0,1,8)sash: no such file or directory');menu();return}
  if(v.disk||!v.unix){P.typeLine('Unable to load dksc(0,1,0)unix: no such file or directory');menu();return}
  kernel();
}
function kernel(){
  var on=false;
  W.bootLines(function(t){if(!on){on=KERNEL.test(t);if(!on)return false}return /^The system is coming up/.test(t)?null:true}); /* the kernel's own lines */
  var v=vital();
  if(!v.init||!v.sh)return; /* no init; or init's bcheckrc, brc and rc2, and its single-user shell, all sh: nothing more comes */
  var rc=false;
  W.bootLines(function(t){if(!rc){rc=/^The system is coming up/.test(t);if(!rc)return false}return true});
  if(!v.getty)return;
  getty();
}
function getty(){ /* /etc/gettydefs' prompt, and login */
  P.typeLine('');
  P.ask(P.profile.loginPrompt,function(name){
    name=line(name);
    if(!name){getty();return}
    var v=vital();
    if(!v.login){getty();return}
    var row=v.passwd?P.pwnam(name):null;
    function in_(){
      var sh=row[6]||'/bin/sh';
      if(!file(sh)){P.typeLine('No shell');getty();return} /* System V's login.c */
      getty();
    }
    if(row&&!row[1]){in_();return}
    P.ask('Password:',function(pw){
      if(!(row&&name==='root'&&pw===P.profile.rootPassword)){P.typeLine('Login incorrect');getty();return}
      in_();
    },true,true);
  },true);
}
/* the PROM's System Maintenance Menu: 1 starts the system again; 2 and 4 want a CD-ROM and a backup tape, which are not
   there, and 3's diagnostics are not given here, so those three show the menu again */
var MENU=['','System Maintenance Menu','','1) Start System.','2) Install System Software.','3) Run Diagnostics.','4) Recover System.','5) Enter Command Monitor.',''];
function menu(){
  P.say(MENU);
  (function opt(){
    P.ask('Option? ',function(l){
      l=line(l);
      if(l==='1'){P.typeLine('');P.typeLine('Starting up the system...');P.typeLine('');system();return}
      if(l==='2'||l==='3'||l==='4'){menu();return}
      if(l==='5'){monitor();return}
      opt();
    },true);
  })();
}
function monitor(){ /* the Command Monitor */
  P.typeLine('Command Monitor.  Type "exit" to return to the menu.');
  (function cmd(){
    P.ask('>> ',function(l){
      var w=line(l).split(/\s+/)[0];
      if(!w){cmd();return}
      if(w==='exit'){menu();return}
      if(w==='auto'||w==='boot'){P.typeLine('');system();return}
      if(w==='init'){cmd();return}
      if(w==='help'||w==='?'){P.say(['auto           autoboot the system','boot [-f file] boot the system','exit           return to the menu','init           reset the system']);cmd();return}
      P.typeLine(w+': Command not found.');cmd();
    },true);
  })();
}
})(window.Phosphor);
