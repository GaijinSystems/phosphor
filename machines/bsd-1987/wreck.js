/* PHOSPHOR-9 terminal: machine "bsd-1987", wrecked and put right again (destroy: yes in machine.js).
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
   - the way back is chapter 2 of "Installing and Operating 4.3BSD on the VAX": ^P to the console, LOAD COPY and START 2,
     From: tm(0,1) (the tape's second file, the mini-root) To: hp(0,1); BOOT ANY, hp(0,1)vmunix, root device? hp0*; then
     disk=hp0 type=eagle tape=tm xtr, the mini-root's script, which makes the root file system again and restores the
     tape's dump of it. B then starts the machine as the tape has it: the site's files there, the visitor's gone. */
(function(P){
'use strict';
var W=null,VMUNIX=': hp(0,0)vmunix',KERNEL='279844+80872+100324 start 0x12f8'; /* as the boot lines in machine.js have them */
function file(p){var n=P.find(p,true);return !!n&&n.type==='f'}
function dim(t){P.typeLine(t,'dim')}

P.setup(function(){
  W=P.wreck;
  W.mounts=['/usr']; /* /etc/fstab: hp0g on /usr */
  W.disk=function(){W.mark({disk:'scrambled'})};
  W.boot=start;
  W.ctrl=ctrl;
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
  return {disk:s.disk||null,mini:s.mini,vmunix:file('/vmunix'),init:file('/etc/init'),sh:file('/bin/sh'),getty:file('/etc/getty'),
    login:file('/bin/login'),passwd:file('/etc/passwd'),csh:file('/bin/csh')};
}
var MODE=null,TOOK=false; /* MODE: what is reading the terminal (^P halts it). TOOK: this start is the machine's */
function start(){
  var v=vital();
  if(v.disk==='restored'){W.reinstall();return true}
  if(!v.disk&&v.vmunix&&v.init&&v.sh&&v.getty&&v.login&&v.passwd&&v.csh)return false;
  TOOK=true;
  P.queue(function(){W.bootLines(function(t){return t===VMUNIX?null:true});diskBoot()}); /* >>> B and Boot */
  return true;
}
function halted(){MODE=null;dim('(nothing more comes. ^P gets the console.)')}
function diskBoot(){ /* boot.c with the default device: three tries at hp(0,0)vmunix, then it asks */
  var v=vital();
  if(v.disk==='restored'){W.reinstall();return} /* the root as the tape has it */
  if(v.disk==='scrambled'){P.typeLine(VMUNIX);halted();return}
  if(v.disk==='blank'||!v.vmunix){
    for(var i=0;i<3;i++){P.typeLine(VMUNIX);P.typeLine('vmunix: not found')}
    ask();return;
  }
  P.typeLine(VMUNIX);
  kernel(0);
}
function ask(){ /* boot.c with RB_ASKNAME */
  MODE='boot';
  P.ask(': ',function(l){
    if(MODE!=='boot')return;
    if(l===null||l===P.INT){ask();return}
    open(l.trim());
  },true);
}
/* sys.c's open(): device(unit,partition)name. The drives: hp0, the Eagle; tm0, the distribution tape */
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
  if(d.unit!==0||(d.dev!=='hp'&&d.dev!=='tm')){halted();return} /* no such drive: it never answers */
  var v=vital(),name=d.name.replace(/^\/+/,'');
  if(d.dev==='hp'&&d.part===1&&v.mini){if(name==='vmunix'){kernel(1);return}P.typeLine(name+': not found');ask();return} /* the mini-root */
  if(d.dev==='hp'&&d.part===0){
    if(v.disk==='restored'&&name==='vmunix'){W.reinstall();return}
    if(v.disk==='scrambled'){halted();return}
    var n=v.disk==='blank'||!name?null:P.find('/'+name,true);
    if(!name){P.typeLine('Bad format');halted();return}
    if(!n){P.typeLine(name.split('/').filter(Boolean)[0]+': not found');ask();return}
    if(n.type!=='f'||!n.bin){P.typeLine('Bad format');halted();return}
    if(!/vmunix$/.test(name)){halted();return}
    kernel(0);return;
  }
  halted(); /* the tape, or another partition: nothing it can boot */
}
function kernel(part){ /* the kernel, then init, /etc/rc and getty as far as their files let them */
  MODE=null;
  var past=false;
  W.bootLines(function(t){ /* the kernel's own lines */
    if(!past){past=t===VMUNIX;return false}
    if(part===1&&/^root on /.test(t))return null;
    return /^Automatic reboot/.test(t)?null:true;
  });
  if(part===1){rootDevice();return}
  var v=vital();
  if(!v.init){P.typeLine("Can't exec /etc/init");halted();return}
  if(!v.sh){halted();return} /* init runs /etc/rc with /bin/sh, and then a single-user /bin/sh: neither is there */
  var rc=false;
  W.bootLines(function(t){if(!rc){rc=/^Automatic reboot/.test(t);if(!rc)return false}return /^4\.3 BSD UNIX \(/.test(t)?null:true}); /* /etc/rc */
  if(!v.getty){halted();return}
  if(v.login&&v.passwd&&v.csh&&!v.disk){
    TOOK=false;var on=false;W.resume(function(t){if(!on){on=/^4\.3 BSD UNIX \(/.test(t);if(!on)return false}return true});
    return;
  }
  getty();
}
function getty(){ /* getty's banner and login: on tty02; login.c */
  MODE='login';
  P.typeLine('');P.typeLine('');
  P.typeLine('4.3 BSD UNIX ('+P.st.hostname+') (tty02)');
  P.typeLine('');
  P.ask(P.profile.loginPrompt,function(name){
    if(MODE!=='login')return;
    name=(name===null||name===P.INT?'':name).trim();
    if(!name){getty();return}
    var v=vital();
    if(!v.login){getty();return} /* getty's exec of /bin/login fails: it starts again */
    var row=v.passwd?P.colonRows('/etc/passwd').filter(function(r){return r[0]===name})[0]:null;
    function in_(){
      P.say(P.profile.welcome); /* /etc/motd */
      if(name===P.st.user&&P.profile.mail.length)P.typeLine(P.profile.mailNotice);
      var sh=row[6]||'/bin/sh';
      if(!file(sh)){P.typeLine(sh+': No such file or directory');P.typeLine('No shell');getty();return} /* perror(pw_shell) */
      getty();
    }
    if(row&&!row[1]){in_();return}
    P.ask('Password:',function(pw){
      if(MODE!=='login')return;
      if(!(row&&name==='root'&&pw===P.profile.rootPassword)){P.typeLine('Login incorrect');getty();return}
      in_();
    },true,true);
  },true);
}

/* ---------- the console (^P), copy, and the mini-root ---------- */
function ctrl(k){ /* ^P: the console takes the terminal, the processor halted */
  if(k!=='p'||!TOOK)return false;
  if(MODE==='console')return true;
  MODE='console';
  P.endRead('');
  P.typeLine('^P');
  P.queue(consoleAsk);
  return true;
}
function consoleAsk(){ /* the 11/780's console: B boots as the floppy's DEFBOO.CMD does; BOOT ANY asks for the name; LOAD COPY and START 2 run copy */
  MODE='console';
  P.ask('>>> ',function(l){
    if(MODE!=='console')return;
    l=(l===null||l===P.INT?'':l).trim().toUpperCase().replace(/\s+/g,' ');
    if(!l||/^(H|HALT|I|INIT|UNJAM)$/.test(l)){consoleAsk();return}
    if(l==='B'||l==='BOOT'){MODE=null;P.typeLine('Boot');diskBoot();return}
    if(l==='BOOT ANY'||l==='B ANY'){MODE=null;P.typeLine('Boot');ask();return}
    if(l==='LOAD COPY'){loaded=true;consoleAsk();return}
    if(l==='START 2'&&loaded){loaded=false;copy();return}
    P.typeLine('?ILL CMD'); /* unverified wording */
    consoleAsk();
  },true);
}
var loaded=false;
function copy(){ /* stand/copy.c */
  MODE='copy';
  getdev('From',function(f){
    getdev('To',function(t){
      var mini=f.dev==='tm'&&f.part===1,n=mini?205:f.dev==='tm'?(f.part===0?96:2048):0;
      P.pause(2500);
      P.queue(function(){
        if(MODE!=='copy')return;
        P.typeLine('Copy completed: '+n+' records copied');
        if(t.dev==='hp'&&n){
          if(t.part===1)W.mark({mini:mini});
          else if(t.part===0||t.part===2)W.mark({disk:'scrambled',mini:false}); /* the root partition, or the whole disk from its start */
        }
        copy();
      });
    });
  });
}
function getdev(p,then){
  P.ask(p+': ',function(l){
    if(MODE!=='copy')return;
    var d=spec((l===null||l===P.INT?'':l).trim());
    if(!d||d.unit!==0||(d.dev!=='hp'&&d.dev!=='tm')||d.name){getdev(p,then);return}
    then(d);
  },true);
}
function rootDevice(){ /* swapgeneric.c's setconf(), the generic kernel asked for its root */
  MODE='mini';
  P.ask('root device? ',function(l){
    if(MODE!=='mini')return;
    l=(l===null||l===P.INT?'':l).trim();
    var m=/^(hp|up|ra|rb|rl|rk)(\d)?(\*)?$/.exec(l);
    if(!m){P.typeLine('use hp%d, up%d, ra%d, rb%d, rl%d or hk%d');rootDevice();return}
    if(m[2]===undefined){P.typeLine('bad/missing unit number');P.typeLine('use hp%d, up%d, ra%d, rb%d, rl%d or hk%d');rootDevice();return}
    if(m[1]!=='hp'||m[2]!=='0'){halted();return} /* no such drive: the root cannot be mounted (unverified wording: none) */
    P.typeLine('WARNING: preposterous time in file system -- CHECK AND RESET THE DATE!');
    P.typeLine('erase ^?, kill ^U, intr ^C'); /* the mini-root's /.profile */
    mini(!m[3]);
  },true);
}
function mini(onSwap){ /* the mini-root's single-user sh */
  MODE='mini';
  P.ask('# ',function(l){
    if(MODE!=='mini')return;
    l=(l===null||l===P.INT?'':l).trim();
    var vars={},m;
    while((m=/^(\w+)=(\S*)\s*/.exec(l))){vars[m[1]]=m[2];l=l.slice(m[0].length)}
    var w=l.split(/\s+/)[0];
    if(!w){mini(onSwap);return}
    if(w==='xtr'||w==='./xtr'||w==='/xtr'){xtr(vars);return}
    if(w==='sync'||w==='cd'||w==='date'){mini(onSwap);return}
    if(w==='ls'){P.typeLine('.profile');['a','bin','dev','etc','lost+found','sys','tmp','usr','vmunix','xtr'].forEach(function(x){P.typeLine(x)});mini(onSwap);return}
    if(w==='halt'||w==='reboot'){P.typeLine('syncing disks... done');if(w==='reboot'){P.typeLine('Boot');diskBoot();return}halted();return}
    P.typeLine(w+': not found');
    mini(onSwap);
  },true);
}
var FSCK=['** Phase 1 - Check Blocks and Sizes','** Phase 2 - Check Pathnames','** Phase 3 - Check Connectivity','** Phase 4 - Check Reference Counts','** Phase 5 - Check Cyl groups'];
function xtr(v){ /* the mini-root's xtr (4.3BSD's sys/dist/get) */
  var miss=['disk','type','tape'].filter(function(k){return !v[k]})[0];
  if(miss){P.typeLine(miss+': Usage: disk=xx0 type=tt tape=yy xtr');mini();return}
  P.typeLine('Build root file system');
  if(v.disk!=='hp0'){P.typeLine('newfs: /dev/r'+v.disk+'a: No such file or directory');}
  else if(v.type!=='eagle')P.typeLine('newfs: '+v.type+': unknown disk type');
  else{P.say(NEWFS.a);W.mark({disk:'blank'})}
  P.typeLine('Check the file system');
  var ok=v.disk==='hp0'&&v.type==='eagle';
  if(ok){P.typeLine('** /dev/r'+v.disk+'a');P.say(FSCK);P.typeLine('2 files, 9 used, 7417 free (17 frags, 925 blocks, 0.2% fragmentation)')} /* unverified counts */
  else P.typeLine('Can\'t stat /dev/r'+v.disk+'a');
  P.typeLine('Rewind tape');
  var tape=v.tape==='tm';
  if(!tape)P.typeLine('mt: /dev/'+v.tape+'0: No such file or directory');
  P.typeLine('Restore the dump image of the root');
  if(!tape||!ok){if(tape)P.typeLine('/dev/'+v.disk+'a: No such file or directory');else P.typeLine('/dev/'+v.tape+'0: No such file or directory')}
  else P.pause(6000);
  P.queue(function(){
    if(ok&&tape){
      P.typeLine('** /dev/r'+v.disk+'a');P.say(FSCK);
      P.typeLine('412 files, 6012 used, 667 free (35 frags, 79 blocks, 0.5% fragmentation)'); /* what the start's fsck finds on it */
      W.mark({disk:'restored'});
    }
    P.typeLine('Root filesystem extracted');
    P.typeLine('');
    P.typeLine('If this is an 8650 or 8600, update the console rl02');
    P.typeLine('If this is a 780 or 785, update the floppy');
    P.typeLine('If this is a 730, update the cassette');
    mini();
  });
}
})(window.Phosphor);
