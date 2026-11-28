/* PHOSPHOR-9 terminal: machine "bsd-1987", wrecked (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What root can do to 4.3BSD here, and what follows, as the real one did (seen under simh, with 4.3BSD's sources):
   - rm -rf / takes everything, what is in /usr too; /usr itself, a file system of its own, cannot go, and rm, which loses its
     place in / there, says "rm: internal synchronization error: /, sr, usr". csh's own commands still work; the rest are
     "Command not found."
   - a write onto the root partition (dd, cat or cp onto /dev/hp0a, /dev/rhp0a, or the whole disk hp0c), or newfs over it.
     The running kernel goes on from what it holds in memory; the next start does not.
   - the next start (a reload). The 11/780's console boots from its floppy, so the boot program always comes up and tries
     hp(0,0)vmunix: with no /vmunix (rm, or a new file system), "vmunix: not found" three times and then it asks; on a
     partition written over it reads rubbish and hangs. With /vmunix but no /etc/init: "Can't exec /etc/init"; with no
     /bin/sh nothing runs /etc/rc and init has no shell either; with no getty, no login; with no /bin/login getty only asks
     again; with no /etc/passwd every login is incorrect; with no /bin/csh login says "No shell".
   - nobody comes to put it right: it stays so until SET-UP's reset (hold the power button) puts it back as it came. */
(function(P){
'use strict';
var W=null,VMUNIX=': hp(0,0)vmunix'; /* as the boot lines in machine.js have it */
function file(p){var n=P.find(p,true);return !!n&&n.type==='f'}

P.setup(function(){
  W=P.wreck;
  W.mounts=['/usr']; /* /etc/fstab: hp0g on /usr */
  W.disk=function(){W.mark({disk:'scrambled'})};
  W.boot=start;
  W.fails=function(){return fails(vital())}; /* whether the next start fails, asked before it */
});
/* newfs: 4.3BSD's newfs, which runs mkfs. The parameters for an eagle's partition a are those 4.3BSD's newfs gives for disktab's
   eagle (seen under simh, with newfs -N); others it is not given here. The device must be the raw one or its name */
var NEWFS={a:['Warning: inode blocks/cyl group (36) >= data blocks (32) in last','    cylinder group. This implies 524 sector(s) cannot be allocated.',
  '        7.9Mb in 1 cyl groups (16 c/g, 7.86Mb/g, 1856 i/g)','super-block backups (for fsck -b#) at:',' 32,'],
  g:['Warning: 192 sector(s) in last cylinder unallocated','        221.6Mb in 29 cyl groups (16 c/g, 7.86Mb/g, 2048 i/g)','super-block backups (for fsck -b#) at:',
  ' 32, 15440, 30848, 46256, 61664, 77072, 92480, 107888, 123296, 138704,',' 154112, 169520, 184928, 200336, 215744, 231152, 246560, 261968, 277376, 292784,',
  ' 308192, 323600, 339008, 354416, 369824, 385232, 400640, 416048, 431456,']};
P.command({names:['newfs'],path:'/etc',noHelpFlag:true,run:function(a,raw,w){
  var W2=w.slice(1).filter(function(x){return x.charAt(0)!=='-'}),N=w.indexOf('-N')>0;
  if(W2.length<2){P.typeLine('usage: newfs [ -v ] [ mkfs-options ] special-device device-type','err');P.status(1);return}
  var dev=W2[0],m=/^(?:\/dev\/)?r?hp0([a-h])$/.exec(dev),special=m?'/dev/rhp0'+m[1]:dev;
  if(W2[1]!=='eagle'){P.typeLine('newfs: '+W2[1]+': unknown disk type','err');P.status(1);return}
  var n=P.find(special,true);
  if(!m||!n){P.typeLine('newfs: '+special+': No such file or directory','err');P.status(1);return}
  if(!N&&!P.may(n,'w')){P.typeLine(special+': Permission denied','err');P.status(1);return}
  if(!NEWFS[m[1]]){P.typeLine('newfs: '+special+': not a partition newfs is given here','err');P.status(1);return}
  P.say(N?NEWFS[m[1]].slice(0,-3).concat([special+':\t'+(m[1]==='a'?'15360 sectors in 16':'432768 sectors in 451')+' cylinders of 20 tracks, 48 sectors'],NEWFS[m[1]].slice(-3)):NEWFS[m[1]]);
  if(!N&&n.disk)W.mark({disk:'blank'});
}});

/* ---------- the start ---------- */
function vital(){
  var s=W.state()||{};
  return {disk:s.disk||null,vmunix:file('/vmunix'),init:file('/etc/init'),sh:file('/bin/sh'),getty:file('/etc/getty'),
    login:file('/bin/login'),passwd:file('/etc/passwd'),csh:file('/bin/csh')};
}
function fails(v){return !(!v.disk&&v.vmunix&&v.init&&v.sh&&v.getty&&v.login&&v.passwd&&v.csh)}
function start(){
  if(!fails(vital()))return false;
  P.queue(function(){W.bootLines(function(t){return t===VMUNIX?null:true});diskBoot()}); /* >>> B and Boot */
  return true;
}
function diskBoot(){ /* boot.c with the default device: three tries at hp(0,0)vmunix, then it asks */
  var v=vital();
  if(v.disk==='scrambled'){P.typeLine(VMUNIX);return} /* it reads rubbish and hangs */
  if(v.disk==='blank'||!v.vmunix){
    for(var i=0;i<3;i++){P.typeLine(VMUNIX);P.typeLine('vmunix: not found')}
    ask();return;
  }
  P.typeLine(VMUNIX);
  kernel();
}
function ask(){ /* boot.c with RB_ASKNAME */
  P.ask(': ',function(l){
    if(l===null||l===P.INT){ask();return}
    open(l.trim());
  },true);
}
/* sys.c's open(): device(unit,partition)name. The drives: hp0, the Eagle; tm0, a tape drive with no tape on it */
function spec(l){
  var m=/^([^(]*)\((.*)$/.exec(l);
  if(!m){P.typeLine('Bad device');return null}
  if(['hp','ht','up','hk','sw','tm','ts','mt','ut','ra','rb','rl','idc','tu','uu','rx'].indexOf(m[1])<0){P.typeLine('Unknown device');return null}
  var r=m[2],u=r.charCodeAt(0)-48;
  if(!(u>=0&&u<=9)){P.typeLine('Bad unit specifier');return null}
  if(r.indexOf(',')<0||r.indexOf(')')<0){P.typeLine('Missing offset specification');return null}
  return {dev:m[1],unit:u,part:parseInt(r.slice(r.indexOf(',')+1),10)||0,name:r.slice(r.indexOf(')')+1)};
}
function open(l){
  var d=spec(l);
  if(!d){ask();return}
  if(d.unit!==0||d.dev!=='hp'||d.part!==0)return; /* no such drive, the empty tape drive, or another partition: nothing it can boot, and nothing more comes */
  var v=vital(),name=d.name.replace(/^\/+/,'');
  var n=v.disk==='blank'||!name?null:P.find('/'+name,true);
  if(!name){P.typeLine('Bad format');return}
  if(!n){P.typeLine(name.split('/').filter(Boolean)[0]+': not found');ask();return}
  if(n.type!=='f'||!n.bin){P.typeLine('Bad format');return}
  if(!/vmunix$/.test(name))return;
  kernel();
}
function kernel(){ /* the kernel, then init, /etc/rc and getty as far as their files let them */
  var past=false;
  W.bootLines(function(t){ /* the kernel's own lines */
    if(!past){past=t===VMUNIX;return false}
    return /^Automatic reboot/.test(t)?null:true;
  });
  var v=vital();
  if(!v.init){P.typeLine("Can't exec /etc/init");return}
  if(!v.sh)return; /* init runs /etc/rc with /bin/sh, and then a single-user /bin/sh: neither is there */
  var rc=false;
  W.bootLines(function(t){if(!rc){rc=/^Automatic reboot/.test(t);if(!rc)return false}return /^4\.3 BSD UNIX \(/.test(t)?null:true}); /* /etc/rc */
  if(!v.getty)return;
  if(v.login&&v.passwd&&v.csh&&!v.disk){ /* everything is there after all (another kernel named at ": ") */
    var on=false;W.resume(function(t){if(!on){on=/^4\.3 BSD UNIX \(/.test(t);if(!on)return false}return true});
    return;
  }
  getty();
}
function getty(){ /* getty's banner and login: on tty02; login.c */
  P.typeLine('');P.typeLine('');
  P.typeLine('4.3 BSD UNIX ('+P.st.hostname+') (tty02)');
  P.typeLine('');
  P.ask(P.profile.loginPrompt,function(name){
    name=(name===null||name===P.INT?'':name).trim();
    if(!name){getty();return}
    var v=vital();
    if(!v.login){getty();return} /* getty's exec of /bin/login fails: it starts again */
    var row=v.passwd?P.pwnam(name):null;
    function in_(){
      P.say(P.profile.welcome); /* /etc/motd */
      if(name===P.st.user&&P.profile.mail.length)P.typeLine(P.profile.mailNotice);
      var sh=row[6]||'/bin/sh';
      if(!file(sh)){P.typeLine(sh+': No such file or directory');P.typeLine('No shell');getty();return} /* perror(pw_shell) */
      getty();
    }
    if(row&&!row[1]){in_();return}
    P.ask('Password:',function(pw){
      if(!(row&&name==='root'&&pw===P.profile.rootPassword)){P.typeLine('Login incorrect');getty();return}
      in_();
    },true,true);
  },true);
}
})(window.Phosphor);
