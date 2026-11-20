/* PHOSPHOR-9 terminal: machine "irix-1993", wrecked and put right again (destroy: yes in machine.js).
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
   - the way back is the menu's own: 2) Install System Software loads the installation tools from the CD-ROM, which offer
     to make the root file system again, and inst's go puts the system back; quit restarts it as the CD has it: the
     site's files there, the visitor's gone. */
(function(P){
'use strict';
var W=null,TOOK=false,KERNEL=/^IRIX Release /,ROOTON=/^Root on /;
function file(p){var n=P.find(p,true);return !!n&&n.type==='f'}
function dim(t){P.typeLine(t,'dim')}

P.setup(function(){
  W=P.wreck;
  W.mounts=['/usr']; /* /etc/fstab: /dev/usr on /usr */
  W.disk=function(n){W.mark({disk:n.disk==='vol'?'volume':'scrambled'})};
  W.boot=start;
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
function start(){
  var v=vital();
  if(v.disk==='restored'){W.reinstall();return true}
  if(!v.disk&&v.unix&&v.init&&v.sh&&v.getty&&v.login&&v.passwd&&v.csh)return false;
  TOOK=true;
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
  if(!v.init||!v.sh){dim('(nothing more comes. a reload starts the machine again.)');return} /* no init; or init's bcheckrc, brc and rc2, and its single-user shell, all sh */
  var rc=false;
  W.bootLines(function(t){if(!rc){rc=/^The system is coming up/.test(t);if(!rc)return false}return true});
  if(!v.getty){dim('(nothing more comes. a reload starts the machine again.)');return}
  if(v.login&&v.passwd&&v.csh){TOOK=false;W.resume(function(){return false});return}
  getty();
}
function getty(){ /* /etc/gettydefs' prompt, and login */
  P.typeLine('');
  P.ask(P.profile.loginPrompt,function(name){
    name=(name===null||name===P.INT?'':name).trim();
    if(!name){getty();return}
    var v=vital();
    if(!v.login){getty();return}
    var row=v.passwd?P.colonRows('/etc/passwd').filter(function(r){return r[0]===name})[0]:null;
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
var MENU=['','System Maintenance Menu','','1) Start System.','2) Install System Software.','3) Run Diagnostics.','4) Recover System.','5) Enter Command Monitor.',''];
function menu(){
  P.say(MENU);
  (function opt(){
    P.ask('Option? ',function(l){
      l=(l===null||l===P.INT?'':l).trim();
      if(l==='1'){P.typeLine('');P.typeLine('Starting up the system...');P.typeLine('');system();return}
      if(l==='2'){install();return}
      if(l==='3'){dim('(the diagnostics find nothing wrong with the hardware.)');menu();return}
      if(l==='4'){dim('(there is no backup tape to recover from.)');menu();return}
      if(l==='5'){monitor();return}
      opt();
    },true);
  })();
}
function monitor(){ /* the Command Monitor */
  P.typeLine('Command Monitor.  Type "exit" to return to the menu.');
  (function cmd(){
    P.ask('>> ',function(l){
      l=(l===null||l===P.INT?'':l).trim();
      var w=l.split(/\s+/)[0];
      if(!w){cmd();return}
      if(w==='exit'){menu();return}
      if(w==='auto'||w==='boot'){P.typeLine('');system();return}
      if(w==='init'){cmd();return}
      if(w==='help'||w==='?'){P.say(['auto           autoboot the system','boot [-f file] boot the system','exit           return to the menu','init           reset the system']);cmd();return}
      P.typeLine(w+': Command not found.');cmd();
    },true);
  })();
}
/* 2) Install System Software: the installation tools from the CD-ROM (unit 4 on the SCSI bus) into the swap partition, and inst */
function install(){
  P.typeLine('');
  P.typeLine('Installing System Software...');
  P.typeLine('');
  P.ask('Press <Enter> to load installation tools from <dksc(0,4,8)> or <Esc> to quit: ',function(l){
    if(l===null||l===P.INT||/\u001b/.test(l)){menu();return}
    P.typeLine('');
    P.typeLine('Copying installation tools to disk.');
    for(var i=0;i<4;i++){P.pause(700);P.typeLine('.'.repeat(10*(i+1)))}
    P.typeLine('');
    var on=false;
    W.bootLines(function(t){if(!on){on=KERNEL.test(t);if(!on)return false}if(ROOTON.test(t))return null;return true});
    P.typeLine('Root on dks0d1s1, swap on dks0d1s1');
    P.typeLine('');
    var v=vital();
    if(v.disk==='scrambled'||v.disk==='blank'||v.disk==='volume'){P.typeLine('Invalid filesystem on /dev/dsk/dks0d1s0.');P.typeLine('');mkfsAsk()}
    else inst();
  },true,false,{esc:'\u001b'});
}
function mkfsAsk(){
  P.ask('Make new file system on /dev/dsk/dks0d1s0 [yes/no/sh/help]: ',function(l){
    l=(l===null||l===P.INT?'':l).trim();
    if(l==='yes'||l==='y'){W.mark({disk:'blank'});P.typeLine('');P.typeLine('Mounting file systems:');P.typeLine('    /dev/dsk/dks0d1s0  on  /root');P.typeLine('');inst();return}
    if(l==='help')P.say(['','yes   make a new, empty file system there, and install onto it','no    leave it as it is','sh    a shell, to look at it first','']);
    mkfsAsk();
  },true);
}
var INST=['','Inst Main Menu','',' 1. from [source]             Specify location of software to be installed',' 2. list [keywords] [names]   Display information about software subsystems',
  ' 3. go                        Perform software installation and removal now',' 4. install [keywords] [names] Select subsystems to be installed',' 5. help [topic]              Get help in general or on a specific word',
  ' 6. quit                      Terminate software installation',''];
function inst(){
  P.say(INST);
  var done=false;
  (function cmd(){
    P.ask('Inst> ',function(l){
      l=(l===null||l===P.INT?'':l).trim();
      var w=l.split(/\s+/)[0];
      if(!w){cmd();return}
      if(w==='go'||w==='3'){
        P.typeLine('Installing new versions of selected eoe1.sw subsystems');
        ['eoe1.sw.unix','eoe1.sw.root','eoe1.sw.usr','eoe2.sw.gfx','dev.sw.base','4Dgifts.sw.demos'].forEach(function(s){P.pause(900);P.typeLine('Installing '+s)});
        P.queue(function(){done=true;W.mark({disk:'restored'});P.typeLine('Installations and removals were successful.');P.typeLine('You may continue with installations or quit now.');cmd()});
        return;
      }
      if(w==='quit'||w==='6'){restart(done);return}
      if(w==='list'||w==='2'){P.say(['i  eoe1.sw.unix     IRIX Execution Environment, kernel','i  eoe1.sw.root     IRIX Execution Environment, root','i  eoe1.sw.usr      IRIX Execution Environment, usr','i  eoe2.sw.gfx      Graphics Execution Environment','i  dev.sw.base      Development Environment','i  4Dgifts.sw.demos Demonstration programs']);cmd();return}
      if(w==='help'||w==='5'||w==='?'){P.say(INST);cmd();return}
      if(w==='from'||w==='1'||w==='install'||w==='4'){cmd();return}
      P.typeLine('Unknown command: '+w);cmd();
    },true);
  })();
}
function restart(done){
  P.ask('Ready to restart the system.  Restart? { (y)es, (n)o, (sh)ell, (h)elp }: ',function(l){
    l=(l===null||l===P.INT?'':l).trim();
    if(/^y/.test(l)){if(done){W.reinstall();return}P.typeLine('');P.typeLine('Starting up the system...');P.typeLine('');system();return}
    if(/^n/.test(l)){inst();return}
    restart(done);
  },true);
}
})(window.Phosphor);
