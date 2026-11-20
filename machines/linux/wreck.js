/* PHOSPHOR-9 terminal: machine "linux", wrecked and put right again (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   What root can do to Debian 13 here, and what follows. Written from the programs' sources (GNU rm, e2fsprogs, GRUB,
   initramfs-tools, SeaBIOS) and how they behave; none of it was run against a real server for this, so the wording of the
   firmware and the installer is unverified:
   - rm -rf / is refused (--preserve-root); rm -rf --no-preserve-root /, or rm -rf /*, takes what it can: not the site's
     files that carry the immutable attribute, nor the kernel's own file systems; bash's own commands still work.
   - a write onto the disk (dd, cat or cp onto /dev/vda, its boot code with it, or /dev/vda1, the root file system).
     mke2fs (mkfs.ext4) will not touch the mounted root unless forced twice (-F -F), and not the disk in use at all.
   - the next start (a reload): SeaBIOS; with the disk's start overwritten it finds nothing to boot there and goes on to the
     DVD drive, where the installation image is. Otherwise GRUB: with no file system it knows (written over, or new) or no
     /boot/grub, its rescue prompt; with no kernel or initrd, its errors; with no /sbin/init, the initramfs's shell; with
     no bash, login or getty, no way in.
   - the way back: at SeaBIOS's "Press ESC for boot menu." choose the DVD, and install Debian again from it. It comes up as
     the image has it: the site's files there, the visitor's gone. */
(function(P){
'use strict';
var W=null,TOOK=false,hot=null,D=null,UUID='7d3c51e2-0b4f-4a8e-9c61-2f5e8a90d1b7';
function there(p,link){var n=P.find(p,true,false,!!link);return !!n&&n.type!=='d'}
function dir(p){var n=P.find(p,true);return !!n&&n.type==='d'}
function err(t){P.typeLine(t,'err')}
function dim(t){P.typeLine(t,'dim')}

P.setup(function(){
  W=P.wreck;D=P.debian;
  W.mounts=['/proc','/sys','/dev','/run','/tmp','/boot/efi'];
  W.virtual=['/proc','/sys','/dev','/run'];
  W.disk=function(n){hot=n.disk;W.mark({disk:n.disk==='whole'?'whole':'scrambled'})};
  W.lost=function(word,on){ /* the root file system written over under the running kernel: what was not in memory cannot be read */
    if(!hot)return false;
    err('-bash: '+(P.paths[word]||'/usr/bin')+'/'+word+': Input/output error');P.status(126);return true;
  };
  W.boot=start;
});

/* ---------- mke2fs (mkfs.ext2, mkfs.ext3, mkfs.ext4, and mkfs, which runs it): e2fsprogs 1.47.2 ---------- */
function mke2fs(me,w,type){
  var a=w.slice(1),force=0,t=type;
  for(var i=0;i<a.length;i++){
    if(a[i]==='-t'||a[i]==='-T'){if(a[i]==='-t')t=a[i+1];a.splice(i,2);i--;continue}
    var m=/^-([A-Za-z]+)$/.exec(a[i]);
    if(m){force+=(m[1].match(/F/g)||[]).length;a.splice(i,1);i--}
  }
  if(!a.length){err('Usage: '+me+' [-c|-l filename] [-b block-size] [-C cluster-size]');err('\t[-i bytes-per-inode] [-I inode-size] [-J journal-options]');err('\t[-G flex-group-size] [-N number-of-inodes] [-d root-directory|tarball]');err('\t[-m reserved-blocks-percentage] [-o creator-os]');err('\t[-g blocks-per-group] [-L volume-label] [-M last-mounted-directory]');err('\t[-O feature[,...]] [-r fs-revision] [-E extended-option[,...]]');err('\t[-t fs-type] [-T usage-type ] [-U UUID] [-e errors_behavior][-z undo_file]');err('\t[-jnqvDFSV] device [blocks-count]');P.status(1);return}
  var dev=a[0],n=P.find(dev,true),abs=P.norm(dev);
  err('mke2fs 1.47.2 (1-Jan-2025)');
  if(!n&&a.length<2){err('The file '+dev+' does not exist and no size was specified.');P.status(1);return}
  if(n&&n.dev&&!P.may(n,'w')){err(me+': Permission denied while trying to determine filesystem size');P.status(1);return}
  if(n&&n.disk==='whole'){err(dev+' is apparently in use by the system; will not make a filesystem here!');P.status(1);return} /* its partitions are mounted: the kernel refuses it O_EXCL */
  if(n&&n.disk==='root'){
    if(force<2){err(dev+' is mounted; will not make a filesystem here!');P.status(1);return}
    err(dev+' is mounted; mke2fs forced anyway.  Hope /etc/mtab is incorrect.');
    P.typeLine(dev+' contains a ext4 file system');
    P.typeLine('\tlast mounted on / on '+P.ctime(P.now())+' '+P.now().getFullYear());
  }
  var big=n&&n.disk,blocks=big?5242619:Math.max(64,Math.floor((parseInt(a[1],10)||(n?P.fsize(n)/1024:0)||1024)/4));
  if(big)P.typeLine('Discarding device blocks: done                            ');
  P.typeLine('Creating filesystem with '+blocks+' 4k blocks and '+(big?1310720:Math.max(16,blocks/4|0))+' inodes');
  var h=P.hash(abs+P.now().getTime(),4294967291).toString(16).padStart(8,'0');
  P.typeLine('Filesystem UUID: '+h+'-'+h.slice(0,4)+'-4'+h.slice(1,4)+'-a'+h.slice(4,7)+'-'+h+h.slice(0,4));
  if(big){P.typeLine('Superblock backups stored on blocks: ');P.typeLine('\t32768, 98304, 163840, 229376, 294912, 819200, 884736, 1605632, 2654208, ');P.typeLine('\t4096000')}
  P.typeLine('');
  P.typeLine('Allocating group tables: done                            ');
  P.typeLine('Writing inode tables: done                            ');
  if(t!=='ext2')P.typeLine('Creating journal ('+(big?32768:1024)+' blocks): done');
  P.typeLine('Writing superblocks and filesystem accounting information: done'+(big?'   ':''));
  P.typeLine('');
  if(n&&n.disk){hot='root';W.mark({disk:'blank'});return}
  if(!n)n=P.put(abs,'f',{owner:P.st.user,date:P.now(),mode:'-rw-r--r--'});
  if(!n.dev){delete n.body;n.bin=true;n.size=blocks*4096;n.date=P.now()}
}
[['mke2fs','ext2'],['mkfs.ext2','ext2'],['mkfs.ext3','ext3'],['mkfs.ext4','ext4']].forEach(function(x){
  P.command({names:[x[0]],path:'/usr/sbin',noHelpFlag:true,run:function(a,raw,w){mke2fs(x[0],w,x[1])}});
});
P.command({names:['mkfs'],path:'/usr/sbin',noHelpFlag:true,run:function(a,raw,w){ /* util-linux's mkfs: -t type runs mkfs.type (ext2 unless said) */
  var t='ext2',W2=w.slice();
  var i=W2.indexOf('-t');if(i>0){t=W2[i+1]||'';W2.splice(i,2)}
  if(!/^ext[234]$/.test(t)){err('mkfs: failed to execute mkfs.'+t+': No such file or directory');P.status(1);return}
  mke2fs('mkfs.'+t,W2,t);
}});

/* ---------- the start ---------- */
function vital(){
  var s=W.state()||{};
  return {disk:s.disk||null,grub:dir('/boot/grub'),kernel:there('/boot/vmlinuz-'+D.krel),initrd:there('/boot/initrd.img-'+D.krel),
    init:there('/usr/sbin/init',true),bash:there('/usr/bin/bash'),login:there('/usr/bin/login'),getty:there('/usr/sbin/agetty'),passwd:there('/etc/passwd')};
}
function start(){
  var v=vital();
  if(v.disk==='restored'){W.reinstall();return true}
  if(!v.disk&&v.grub&&v.kernel&&v.initrd&&v.init&&v.bash&&v.login&&v.getty&&v.passwd)return false;
  TOOK=true;
  P.queue(seabios);
  return true;
}
var ESC=4000; /* how long SeaBIOS waits for ESC here (unverified: QEMU's boot-menu-wait) */
function seabios(){
  P.typeLine('SeaBIOS (version 1.16.3-debian-1.16.3-2)');
  P.typeLine('');P.typeLine('');
  P.typeLine('iPXE (https://ipxe.org) 00:03.0 CA00 PCI2.10 PnP PMM+7EFCF8A0+7EF0F8A0 CA00');
  P.typeLine('');P.typeLine('');
  P.typeLine('Press ESC for boot menu.');
  P.typeLine('');
  P.queue(function(){return W.waitKey(ESC).then(function(k){
    if(k!=='Escape'){hardDisk();return}
    P.say(['Select boot device:','','1. Virtio disk PCI:0:4.0','2. DVD/CD [ata1-0: QEMU DVD-ROM ATAPI-4 DVD/CD]','3. iPXE (PCI 00:03.0)','']);
    P.queue(function(){return W.waitKey(60000).then(function(c){
      if(c==='2'){dvd();return}
      if(c==='3'){P.typeLine('Booting from ROM...');P.typeLine('iPXE initialising devices...ok');P.typeLine('');P.typeLine('No more network devices');P.typeLine('');hardDisk();return}
      hardDisk();
    })});
  })});
}
function hardDisk(){
  var v=vital();
  P.typeLine('Booting from Hard Disk...');
  if(v.disk==='whole'){P.typeLine('Boot failed: not a bootable disk');P.typeLine('');dvd();return}
  if(v.disk==='scrambled'||v.disk==='blank'){P.typeLine('error: no such device: '+UUID+'.');P.typeLine('error: unknown filesystem.');rescue();return}
  if(!v.grub){P.typeLine("error: file '/boot/grub/i386-pc/normal.mod' not found.");rescue();return}
  if(!v.kernel||!v.initrd){menuEntry();return}
  kernel();
}
function rescue(){ /* GRUB's rescue mode: ls, set, unset and insmod, and nothing on the disk to load */
  P.typeLine('Entering rescue mode...');
  (function ask(){
    P.ask('grub rescue> ',function(l){
      l=(l===null||l===P.INT?'':l).trim();
      var w=l.split(/\s+/),v=vital(),fs=v.disk!=='scrambled'&&v.disk!=='blank';
      if(!w[0]){ask();return}
      if(w[0]==='ls'){
        if(w.length<2)P.typeLine('(hd0) (hd0,gpt15) (hd0,gpt14) (hd0,gpt1) (cd0) ');
        else if(/^\(hd0,gpt1\)/.test(w[1])&&fs){var p=w[1].replace(/^\(hd0,gpt1\)/,'')||'/',n=P.find(p,true);if(n&&n.type==='d')P.typeLine(Object.keys(n.kids).map(function(k){return k+(n.kids[k].type==='d'?'/':'')}).join(' ')+' ');else P.typeLine("error: file '"+p+"' not found.")}
        else if(/^\(hd0,gpt1\)/.test(w[1]))P.typeLine('error: unknown filesystem.');
        else if(/^\((hd0(,gpt1[45])?|cd0)\)$/.test(w[1]))P.typeLine('error: unknown filesystem.');
        else P.typeLine("error: disk `"+w[1].replace(/^\(|\).*$/g,'')+"' not found.");
        ask();return;
      }
      if(w[0]==='set'){if(w.length<2){P.typeLine('cmdpath=(hd0)');if(fs)P.typeLine('prefix=(hd0,gpt1)/boot/grub');if(fs)P.typeLine('root=hd0,gpt1')}ask();return}
      if(w[0]==='unset'){ask();return}
      if(w[0]==='insmod'){P.typeLine(fs?"error: file '/boot/grub/i386-pc/"+(w[1]||'')+".mod' not found.":"error: no such device: "+UUID+".");ask();return}
      P.typeLine("error: unknown command `"+w[0]+"'.");
      ask();
    },true);
  })();
}
function menuEntry(){ /* grub.cfg's entry, its echo, linux and initrd */
  var v=vital();
  P.typeLine('Loading Linux '+D.krel+' ...');
  if(!v.kernel)P.typeLine("error: file '/boot/vmlinuz-"+D.krel+"' not found.");
  P.typeLine('Loading initial ramdisk ...');
  P.typeLine(!v.kernel?'error: you need to load the kernel first.':"error: file '/boot/initrd.img-"+D.krel+"' not found.");
  P.typeLine('');
  P.queue(function(){return P.readKey('Press any key to continue...',true,true).then(function(){P.typeLine('');menuEntry()})}); /* back to the menu, which boots the same entry */
}
function kernel(){
  var v=vital(),on=false;
  W.bootLines(function(t){if(!on){on=/^Loading Linux/.test(t);if(!on)return false}return /systemd\[1\]/.test(t)?null:true});
  if(!v.init){initramfs();return}
  var sd=false;
  W.bootLines(function(t){if(!sd){sd=/systemd\[1\]/.test(t);if(!sd)return false}return /^Debian GNU\/Linux 13 /.test(t)?null:true});
  if(!v.getty){P.typeLine('[FAILED] Failed to start serial-getty@ttyS0.service - Serial Getty on ttyS0.');dim('(nothing more comes. a reload starts the machine again.)');return}
  if(v.bash&&v.login&&v.passwd&&!v.disk){TOOK=false;var g=false;W.resume(function(t){if(!g){g=/^Debian GNU\/Linux 13 /.test(t);if(!g)return false}return true});return}
  getty();
}
function getty(){ /* agetty on ttyS0, and login */
  P.typeLine('');
  P.typeLine('Debian GNU/Linux 13 '+P.st.hostname+' ttyS0');
  P.typeLine('');
  P.ask(P.profile.loginPrompt,function(name){
    name=(name===null||name===P.INT?'':name).trim();
    if(!name){getty();return}
    var v=vital();
    if(!v.login){P.typeLine('agetty: ttyS0: can\'t exec /bin/login: No such file or directory');getty();return}
    var row=v.passwd?P.colonRows('/etc/passwd').filter(function(r){return r[0]===name})[0]:null;
    P.ask('Password: ',function(pw){
      var ok=row&&(name===P.st.user&&!P.profile.rootPassword?true:name==='root'?pw===P.profile.rootPassword:name===P.st.user);
      if(!ok){P.pause(2000);P.typeLine('');P.typeLine('Login incorrect');getty();return}
      var sh=row[6]||'/bin/sh';
      if(!there(sh)){P.typeLine('login: failed to execute '+sh+': No such file or directory');getty();return}
      getty();
    },true,true);
  },true);
}
function initramfs(){ /* initramfs-tools' init, and busybox */
  P.typeLine("Target filesystem doesn't have requested /sbin/init.");
  P.typeLine('No init found. Try passing init= bootarg.');
  P.typeLine('');P.typeLine('');
  P.typeLine('BusyBox v1.37.0 (Debian 1:1.37.0-6+b3) built-in shell (ash)');
  P.typeLine("Enter 'help' for a list of built-in commands.");
  P.typeLine('');
  (function ask(){
    P.ask('(initramfs) ',function(l){
      l=(l===null||l===P.INT?'':l).trim();
      var w=l.split(/\s+/);
      if(!w[0]){ask();return}
      if(w[0]==='reboot'||w[0]==='poweroff'){P.typeLine('[ 4211.209337] reboot: Restarting system');P.queue(function(){location.reload()});return}
      if(w[0]==='exit'){P.typeLine('[ 4211.209337] Kernel panic - not syncing: Attempted to kill init! exitcode=0x00000000');dim('(nothing more comes. a reload starts the machine again.)');return}
      if(w[0]==='ls'){var n=P.find(w[1]&&/^\/root(\/|$)/.test(w[1])?w[1].slice(5)||'/':'/',true);P.typeLine(n&&n.type==='d'?Object.keys(n.kids).join('  '):'');ask();return} /* the real root is mounted on /root */
      if(w[0]==='echo'){P.typeLine(w.slice(1).join(' '));ask();return}
      if(w[0]==='help'){P.say(['Built-in commands:','------------------','\t. : [ [[ alias bg break cd chdir command continue echo eval exec','\texit export false fg getopts hash help history jobs kill let','\tlocal printf pwd read readonly return set shift source test times','\ttrap true type ulimit umask unalias unset wait']);ask();return}
      P.typeLine('sh: '+w[0]+': not found');
      ask();
    },true);
  })();
}

/* ---------- the DVD: Debian 13's installation image ---------- */
function dvd(){
  P.typeLine('Booting from DVD/CD...');
  P.typeLine('');
  P.typeLine('ISOLINUX 6.04 20200816 ETCD Copyright (C) 1994-2015 H. Peter Anvin et al');
  (function ask(){
    P.ask('boot: ',function(l){
      l=(l===null||l===P.INT?'':l).trim();
      var w=l.split(/\s+/)[0];
      if(!w||w==='installgui'){dim('(the graphical installer draws on the VM\'s screen, not on this serial line.)');ask();return}
      if(w==='install'||w==='expert'){installer();return}
      if(w==='rescue'){dim('(rescue mode needs a root file system to rescue; this one is to be installed afresh.)');ask();return}
      P.typeLine('Could not find kernel image: '+w);
      ask();
    },true);
  })();
}
function installer(){ /* debian-installer, its questions as the text front end asks them, shortened */
  P.typeLine('Loading /install.amd/vmlinuz... ok');
  P.typeLine('Loading /install.amd/initrd.gz...ok');
  P.typeLine('');
  dim('(the installer asks for the language, the location, the keyboard, the network, the host name and the root password; their answers are as before.)');
  P.typeLine('');
  P.typeLine('[!!] Partition disks');
  P.typeLine('');
  P.typeLine('If you continue, the changes listed below will be written to the disks. Otherwise, you');
  P.typeLine('will be able to make further changes manually.');
  P.typeLine('');
  P.typeLine('The partition tables of the following devices are changed:');
  P.typeLine('   Virtual disk 1 (vda)');
  P.typeLine('');
  P.typeLine('The following partitions are going to be formatted:');
  P.typeLine('   partition #1 of Virtual disk 1 (vda) as ext4');
  P.typeLine('');
  yesNo('Write the changes to disks?',function(y){
    if(!y){installer();return}
    W.mark({disk:'blank'});
    ['Installing the base system','Configuring apt','Select and install software'].forEach(function(t){P.pause(1500);P.typeLine(t+'...')});
    P.typeLine('');
    P.typeLine('[!] Install the GRUB boot loader');
    P.typeLine('');
    yesNo('Install the GRUB boot loader to your primary drive?',function(g){
      if(g){P.typeLine('Device for boot loader installation: /dev/vda');P.pause(1500);W.mark({disk:'restored'})}
      P.typeLine('');
      P.typeLine('[!!] Finish the installation');
      P.typeLine('');
      P.typeLine('Installation complete');
      P.typeLine('Installation is complete, so it is time to boot into your new system. Make sure to remove');
      P.typeLine('the installation media, so that you boot into the new system rather than restarting the');
      P.typeLine('installation.');
      P.typeLine('');
      P.ask('<Continue> ',function(){
        if(g){W.reinstall();return}
        P.typeLine('');TOOK=true;seabios(); /* no boot loader: the disk still boots nothing */
      },true);
    });
  });
}
function yesNo(q,then){
  P.ask(q+' <Yes> <No> ',function(l){
    l=(l===null||l===P.INT?'':l).trim().toLowerCase();
    if(/^y/.test(l)){then(true);return}
    if(/^n/.test(l)){then(false);return}
    yesNo(q,then);
  },true);
}
})(window.Phosphor);
