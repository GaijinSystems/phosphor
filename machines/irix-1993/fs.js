/* PHOSPHOR-9 terminal: machine "irix-1993", its system folders.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  var SD=P.systemDate,ST=P.st,OWNER=ST.owner,sys=P.sys;
  P.env.PATH='.:/usr/sbin:/usr/bsd:/bin:/usr/bin:/etc:/usr/etc:/usr/demos/bin';
  P.env.TERM='p9';
  /* the machine has just booted (its boot is on the glass): up since then, and the owner on the console since 4Dwm came up then (IRIX's autologin) */
  P.bootAt=new Date(P.now().getTime()-60e3);P.consoleOn=new Date(P.bootAt.getTime()+30e3);
  /* SVR3's login.c puts SHELL, MAIL and TZ (init's, from /etc/TIMEZONE) in the environment; TZ in System V's form, for the clock this terminal keeps */
  P.env.SHELL='/bin/csh';P.env.MAIL='/usr/mail/'+ST.user;P.env.TZ=tzVar();
  function tzVar(){
    var y=new Date().getFullYear(),J=new Date(y,0,1),L=new Date(y,6,1),w=Math.max(J.getTimezoneOffset(),L.getTimezoneOffset()),s=Math.min(J.getTimezoneOffset(),L.getTimezoneOffset());
    function name(d){var n='';try{new Intl.DateTimeFormat('en-US',{timeZoneName:'short'}).formatToParts(d).forEach(function(q){if(q.type==='timeZoneName')n=q.value})}catch(e){}return /^[A-Z]{3,5}$/.test(n)?n:''}
    var std=w===J.getTimezoneOffset()?J:L,dst=std===J?L:J,h=w/60,o=(Number.isInteger(h)?String(h):Math.trunc(h)+':'+String(Math.abs(w%60)).padStart(2,'0'));
    return (name(std)||'GMT')+o+(w!==s?name(dst)||'DST':'');
  }
  var WHERE={vi:'/usr/bin',which:'/usr/bsd',head:'/usr/bsd',printenv:'/usr/bsd',whoami:'/usr/bsd',uptime:'/usr/bsd',clear:'/usr/bsd',
    finger:'/usr/bsd',w:'/usr/bsd',hostname:'/usr/bsd',ifconfig:'/usr/etc',ping:'/usr/etc',dmesg:'/etc'};
  ['/bin','/debug','/etc','/lib','/lost+found','/stand','/usr','/usr/adm','/usr/bin','/usr/bin/X11','/usr/bsd','/usr/etc','/usr/demos','/usr/demos/bin','/usr/include','/usr/include/gl','/usr/lib','/usr/lib/X11','/usr/lib/uucp',
   '/usr/news','/usr/people','/usr/sbin','/usr/spool','/usr/spool/cron','/usr/spool/lp','/usr/spool/uucp','/usr/tmp','/tmp','/dev','/dev/dsk','/dev/rdsk'].forEach(function(d){sys(d,'d',/tmp$/.test(d)?{mode:'drwxrwxrwx'}:{})});
  sys('/usr/mail','d',{mode:'drwxrwxr-x'});
  sys('/usr/spool/uucppublic','d',{mode:'drwxrwxrwx',owner:'uucp'});
  Object.keys(WHERE).forEach(function(b){if(P.cmds[b])P.paths[b]=WHERE[b]});
  P.programs(function(dir,h){return {bin:true,size:40960+h*7}});
  ['flight','buttonfly','dog','ideas','arena','newave','insect'].forEach(function(b){sys('/usr/demos/bin/'+b,'f',{bin:true,size:262144+b.length*4099})});
  sys('/unix','f',{bin:true,size:3408012});
  /* what else the system has where IRIX 4 keeps it: the standalone tools, the X server and the print scheduler ps shows, the shared libraries, a few headers */
  [['/stand','sash:356352 fx:417792 ide:552960'],['/bin','login:57344'],['/etc','init:204800 getty:73728 mount:98304 umount:61440 fsck:155648 mkfs:94208 shutdown:6144'],['/usr/etc','inetd:110592 routed:106496 portmap:61440'],
   ['/lib','libc_s:327680'],['/usr/lib','libgl_s:983040 libX11_s:466944 lpsched:139264 cron:65536 sendmail:258048'],['/usr/bin/X11','Xsgi:1294336 xterm:245760 xclock:57344 4Dwm:282624']].forEach(function(D){
    D[1].split(' ').forEach(function(e){var f=e.split(':');if(P.find(D[0]+'/'+f[0],true))return;sys(D[0]+'/'+f[0],'f',{bin:true,size:+f[1],mode:'-rwxr-xr-x'})});
  });
  sys('/etc/TIMEZONE','f',{body:function(){return ['TZ='+(P.env.TZ||'GMT0'),'export TZ']}});
  sys('/usr/include/stdio.h','f',{body:['/*\t@(#)stdio.h\t*/','#define\tBUFSIZ\t1024','#define\tEOF\t(-1)','extern FILE\t_iob[];']});
  sys('/usr/include/gl/gl.h','f',{body:['/* the Graphics Library */','#define BLUE 4','extern long winopen();']});
  sys('/usr/include/gl/device.h','f',{body:['/* GL device numbers */','#define REDRAW 528','#define ESCKEY 7']});
  sys('/usr/mail/'+ST.user,'f',{owner:ST.user,mode:'-rw-rw----',body:function(){return P.profile.mail&&P.profile.mail.length?['From '+OWNER+' '+P.ctime(P.fileDate)+' '+P.fileDate.getFullYear()]:[]}});
  sys('/usr/adm/SYSLOG','f',{mode:'-rw-r--r--',body:['']});
  sys('/usr/adm/sulog','f',{mode:'-rw-------',prot:true});
  if(P.profile.rootPassword)sys('/etc/rc.old','f',{body:['# old rc, kept in case the new one fails','/etc/update','# reminder: root is '+P.profile.rootPassword+' until the auditors have gone','/etc/cron']}); /* the root password, wherever it is set */
  sys('/dev/null','c',{mode:'crw-rw-rw-',dev:[3,2]});
  sys('/dev/zero','c',{mode:'crw-rw-rw-',dev:[37,0]});
  sys('/dev/mem','c',{mode:'cr--r-----',dev:[1,0],prot:true});
  sys('/dev/kmem','c',{mode:'cr--r-----',dev:[1,1],prot:true});
  sys('/dev/tty','c',{mode:'crw-rw-rw-',dev:[2,0]});
  sys('/dev/console','c',{mode:'crw--w--w-',dev:[0,0]});
  for(var t=1;t<=4;t++){ /* the four serial ports: ttyd (no modem control), ttym (modem control) and ttyf (hardware flow control); port 2 is this terminal, and yours */
    sys('/dev/ttyd'+t,'c',t===2?{mode:'crw--w--w-',dev:[0,t],owner:ST.user}:{mode:'crw--w--w-',dev:[0,t]});
    sys('/dev/ttym'+t,'c',{mode:'crw--w--w-',dev:[0,64+t]});sys('/dev/ttyf'+t,'c',{mode:'crw--w--w-',dev:[0,128+t]});
  }
  /* the disk: s0 the root, s1 swap, s6 /usr, s7 the whole volume (its header, with sash, first). disk: what a write onto it wrecks (wreck.js) */
  sys('/dev/root','b',{mode:'brw-------',dev:[22,16],disk:'root'});sys('/dev/rroot','c',{mode:'crw-------',dev:[22,16],disk:'root'});
  sys('/dev/usr','b',{mode:'brw-------',dev:[22,22]});sys('/dev/swap','b',{mode:'brw-------',dev:[22,17]});
  ['0','1','6','7'].forEach(function(p){
    var o=p==='0'?{disk:'root',blocks:81920}:p==='7'?{disk:'vol',blocks:1954536}:{};
    sys('/dev/dsk/dks0d1s'+p,'b',Object.assign({mode:'brw-------',dev:[22,16+ +p]},o));sys('/dev/rdsk/dks0d1s'+p,'c',Object.assign({mode:'crw-------',dev:[22,16+ +p]},o));
  });
  sys('/etc/group','f',{body:['sys::0:root,bin,sys,adm','root::0:root','daemon::1:root,daemon','bin::2:root,bin,daemon','adm::3:root,adm,daemon','mail::4:root','uucp::5:uucp','rje::8:rje,shqer','lp::9:','nuucp::10:nuucp','user::20:','other::995:','demos::997:','guest::998:']});
  sys('/etc/fstab','f',{body:['/dev/root / efs rw,raw=/dev/rroot 0 0','/dev/usr /usr efs rw,raw=/dev/rusr 0 0']});
  sys('/etc/sys_id','f',{body:function(){return [ST.hostname]}});
  /* getty's line settings and the prompt it gives (a blank line, then the host's name), and init's table: getty on the console and the four ports */
  sys('/etc/gettydefs','f',{body:['co_9600# B9600 # B9600 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #co_9600','','dx_9600# B9600 # B9600 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #dx_9600','','du_1200# B1200 # B1200 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #du_1200']});
  sys('/etc/inittab','f',{body:['is:2:initdefault:','fs::sysinit:/etc/bcheckrc </dev/console >/dev/console 2>&1','mt::sysinit:/etc/brc </dev/console >/dev/console 2>&1',
    's0:06s:wait:/etc/rc0 >/dev/console 2>&1 </dev/console','s2:23:wait:/etc/rc2 >/dev/console 2>&1 </dev/console','co:23:respawn:/etc/getty console co_9600',
    't1:23:off:/etc/getty ttyd1 co_9600','t2:23:respawn:/etc/getty ttyd2 dx_9600','t3:23:off:/etc/getty ttyd3 co_9600','t4:23:off:/etc/getty ttyd4 co_9600']});
  sys('/etc/motd','f',{body:P.profile.welcome});
  sys('/etc/hosts','f',{body:function(){return ['127.0.0.1    localhost','192.48.153.20 '+(ST.domain?ST.hostname+'.'+ST.domain+' ':'')+ST.hostname]}});
  sys('/etc/passwd','f',{body:function(){
    /* as IRIX shipped it: the System V and SGI accounts, with lp, tutor, tour, demos, guest and 4Dgifts open to anyone (no password) */
    var L=['root:Ab1cDqe5Hm8Xs:0:0:Super-User:/:/bin/csh','sysadm:*:0:0:System V Administration:/usr/admin:/bin/sh','diag:*:0:996:Hardware Diagnostics:/usr/diags:/bin/csh',
      'daemon:*:1:1:daemons:/:/bin/sh','bin:*:2:2:System Tools Owner:/bin:/dev/null','uucp:*:3:5:UUCP Owner:/usr/lib/uucp:/bin/csh','sys:*:4:0:System Activity Owner:/usr/adm:/bin/sh',
      'adm:*:5:3:Accounting Files Owner:/usr/adm:/bin/sh','lp::9:9:Print Spooler Owner:/usr/spool/lp:/bin/sh','nuucp:*:10:10:Remote UUCP User:/usr/spool/uucppublic:/usr/lib/uucp/uucico',
      'auditor:*:11:0:Audit Activity Owner:/auditor:/bin/sh','dbadmin:*:12:0:Security Database Owner:/dbadmin:/bin/sh','tour::995:997:IRIS Space Tour:/usr/people/tour:/bin/csh',
      'tutor::994:997:Tutorial User:/usr/people/tutor:/bin/csh','demos::993:997:Demonstration User:/usr/demos:/bin/csh','guest::998:998:Guest Account:/usr/people/guest:/bin/csh',
      '4Dgifts::999:998:4Dgifts Account:/usr/people/4Dgifts:/bin/csh','nobody:*:-2:-2::/dev/null:/dev/null',OWNER+':Zz8qT3mXcE0aU:100:20::/usr/people/'+OWNER+':/bin/csh'];
    if(ST.user!=='root'&&L.every(function(r){return r.split(':')[0]!==ST.user}))L.push(ST.user+'::1001:20::/usr/people/'+ST.user+':/bin/csh'); /* a visitor who logged in by another name */
    return L;
  }});
  sys('/usr/people/4Dgifts','d',{owner:'4Dgifts'});
  sys('/usr/people/tour','d',{owner:'tour'});sys('/usr/people/tutor','d',{owner:'tutor'});
  P.put('/usr/people/4Dgifts/README','f',{owner:'4Dgifts',date:SD,body:['Example programs for the IRIS. Look around.']});
  P.put('/usr/people/4Dgifts/examples','d',{owner:'4Dgifts',date:SD});
  P.put('/usr/people/4Dgifts/examples/hello.c','f',{owner:'4Dgifts',date:SD,body:['#include <gl/gl.h>','','main()','{','    prefsize(400, 400);','    winopen("hello");','    color(BLUE);','    clear();','    sleep(5);','}']});
  sys('/usr/people/'+OWNER,'d',{owner:OWNER,date:P.fileDate,prot:true});
});
