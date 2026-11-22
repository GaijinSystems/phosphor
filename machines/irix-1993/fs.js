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
  /* the C headers of the Development Option, their text in include.js, which loads when one is read (sizes as the dev image has them;
     varargs.h as the IRIX 4.0.5 maintenance release's development headers have it) */
  sys('/usr/include/sys','d',{});
  [['assert.h',1742],['ctype.h',3122],['errno.h',1634],['float.h',3931],['gl/device.h',20442],['gl/gl.h',40398],['limits.h',5221],['malloc.h',4187],['math.h',10781],['sgimath.h',943],['memory.h',1365],['signal.h',2305],
   ['stdarg.h',1991],['stdio.h',8801],['stdlib.h',4020],['string.h',3072],['strings.h',380],['sys/errno.h',8301],['sys/signal.h',12968],['sys/types.h',3879],['time.h',2944],['unistd.h',5939],['varargs.h',1634]].forEach(function(h){
    var p='/usr/include/'+h[0];sys(p,'f',{size:h[1],mode:'-r--r--r--',later:['include.js'],body:function(){var T=P.irixInclude&&P.irixInclude[p];return T?T.slice():[]}});
  });
  P.mailbox({path:'/usr/mail/'+ST.user,style:'svr3',mode:'-rw-rw----',gid:4,empty:true,made:P.fileDate}); /* the guest's mailbox, which SVR3's mail never removes; the letter as its /bin/mail left it (people.js) */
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
  /* as shipped (eoe1): the groups of the open accounts locked */
  sys('/etc/group','f',{body:['sys::0:root,bin,sys,adm','root::0:root','daemon::1:root,daemon','bin::2:root,bin,daemon','adm::3:root,adm,daemon','mail::4:root','uucp::5:uucp','rje::8:rje,shqer','lp:*:9:','nuucp::10:nuucp','user::20:','other::995:','demos:*:997:','guest:*:998:']});
  sys('/etc/fstab','f',{body:['/dev/root / efs rw,raw=/dev/rroot 0 0','/dev/usr /usr efs rw,raw=/dev/rusr 0 0']});
  sys('/etc/sys_id','f',{body:function(){return [ST.hostname]}});
  /* getty's line settings as IRIX 4.0.5 ships them (/etc/gettydefs): the prompt is a blank line, then the host's name and login:. init's table is the
     shipped one with port 2, this terminal's line, switched on */
  sys('/etc/gettydefs','f',{body:["console# B9600 CLOCAL # B9600 SANE TAB3 CLOCAL #\\r\\n\\n$HOSTNAME console login: #console","","co_9600# B9600 CLOCAL # B9600 SANE TAB3 CLOCAL #\\r\\n\\n$HOSTNAME login: #co_4800","","co_4800# B4800 CLOCAL # B4800 SANE TAB3 CLOCAL #\\r\\n\\n$HOSTNAME login: #co_2400","","co_2400# B2400 CLOCAL # B2400 SANE TAB3 CLOCAL #\\r\\n\\n$HOSTNAME login: #co_1200","","co_1200# B1200 CLOCAL # B1200 SANE TAB3 CLOCAL #\\r\\n\\n$HOSTNAME login: #co_300","","co_300# B300 CLOCAL # B300 SANE TAB3 CLOCAL #\\r\\n\\n$HOSTNAME login: #co_9600","","dx_19200# B19200 # B19200 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #dx_19200","","dx_9600# B9600 # B9600 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #dx_9600","","dx_4800# B4800 # B4800 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #dx_4800","","dx_2400# B2400 # B2400 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #dx_2400","","dx_1200# B1200 # B1200 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #dx_1200","","du_2400# B2400 # B2400 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #du_1200","","du_1200# B1200 # B1200 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #du_300","","du_300# B300 # B300 SANE TAB3 HUPCL #\\r\\n\\n$HOSTNAME login: #du_2400",""]});
  sys('/etc/inittab','f',{body:["#! /bin/sh","#\tCopyright (c) 1984 AT&T","#\t  All Rights Reserved","","#\tTHIS IS UNPUBLISHED PROPRIETARY SOURCE CODE OF AT&T","#\tThe copyright notice above does not evidence any","#\tactual or intended publication of such source code.","","#ident\t\"$Revision: 1.56 $\"","","is:2:initdefault:","fs::sysinit:/etc/bcheckrc </dev/console >/dev/console 2>&1","mt::sysinit:/etc/brc </dev/console >/dev/console 2>&1","s0:06s:wait:/etc/rc0 >/dev/console 2>&1 </dev/console","s1:1:wait:/etc/shutdown -y -iS -g0 >/dev/console 2>&1 </dev/console","s2:23:wait:/etc/rc2 >/dev/console 2>&1 </dev/console","s3:3:wait:/etc/rc3 >/dev/console 2>&1 </dev/console","of:0:wait:/etc/uadmin 2 0 >/dev/console 2>&1 </dev/console","RB:6:wait:echo \"The system is being restarted.\" >/dev/console","rb:6:wait:/etc/uadmin 2 1 >/dev/console 2>&1 </dev/console","#","#","# Use the ttym* or ttyf* device names and the du_* or dx_* gettydefs tags","#\tfor ports with modems.  See the getty(1M), uugetty(1M), init(1M),","#\tgettydefs(4), and inittab(4) man pages.","#","# on-board ports","tp:23:respawn:/etc/getty tport co_9600\t# textport","t1:23:respawn:/etc/getty ttyd1 co_9600\t# alt console","t2:23:respawn:/etc/getty -N ttyd2 co_9600\t# port 2","t3:23:off:/etc/getty -N ttyd3 co_9600\t# port 3","t4:23:off:/etc/getty -N ttyd4 co_9600\t# port 4","#","# optional cdsio serial I/O Board 1","t5:23:off:/etc/getty -N ttyd5 co_9600\t# port 5","t6:23:off:/etc/getty -N ttyd6 co_9600\t# port 6","t7:23:off:/etc/getty -N ttyd7 co_9600\t# port 7","t8:23:off:/etc/getty -N ttyd8 co_9600\t# port 8","t9:23:off:/etc/getty -N ttyd9 co_9600\t# port 9","t10:23:off:/etc/getty -N ttyd10 co_9600\t# port 10","t11:23:off:/etc/getty -N ttyd11 co_9600\t# port 11","t12:23:off:/etc/getty -N ttyd12 co_9600\t# port 12","#","# optional cdsio serial I/O Board 2","t13:23:off:/etc/getty -N ttyd13 co_9600\t# port 13","t14:23:off:/etc/getty -N ttyd14 co_9600\t# port 14","t15:23:off:/etc/getty -N ttyd15 co_9600\t# port 15","t16:23:off:/etc/getty -N ttyd16 co_9600\t# port 16","t17:23:off:/etc/getty -N ttyd17 co_9600\t# port 17","t18:23:off:/etc/getty -N ttyd18 co_9600\t# port 18","t19:23:off:/etc/getty -N ttyd19 co_9600\t# port 19","t20:23:off:/etc/getty -N ttyd20 co_9600\t# port 20","#","# optional cdsio serial I/O Board 3","t21:23:off:/etc/getty -N ttyd21 co_9600\t# port 21","t22:23:off:/etc/getty -N ttyd22 co_9600\t# port 22","t23:23:off:/etc/getty -N ttyd23 co_9600\t# port 23","t24:23:off:/etc/getty -N ttyd24 co_9600\t# port 24","t25:23:off:/etc/getty -N ttyd25 co_9600\t# port 25","t26:23:off:/etc/getty -N ttyd26 co_9600\t# port 26","t27:23:off:/etc/getty -N ttyd27 co_9600\t# port 27","t28:23:off:/etc/getty -N ttyd28 co_9600\t# port 28","#","# optional cdsio serial I/O Board 4","t29:23:off:/etc/getty -N ttyd29 co_9600\t# port 29","t30:23:off:/etc/getty -N ttyd30 co_9600\t# port 30","t31:23:off:/etc/getty -N ttyd31 co_9600\t# port 31","t32:23:off:/etc/getty -N ttyd32 co_9600\t# port 32","t33:23:off:/etc/getty -N ttyd33 co_9600\t# port 33","t34:23:off:/etc/getty -N ttyd34 co_9600\t# port 34","t35:23:off:/etc/getty -N ttyd35 co_9600\t# port 35","t36:23:off:/etc/getty -N ttyd36 co_9600\t# port 36","#","#","# DO NOT ENABLE THE FOLLOWING LINES UNLESS THE CORRESPONDING CPUS ARE PRESENT!","#","# On-board ports of CPUs 2 and 3 (2nd CPU board)","t45:23:off:/etc/getty -N ttyd45 co_9600\t# port 45","t46:23:off:/etc/getty -N ttyd46 co_9600\t# port 46","t47:23:off:/etc/getty -N ttyd47 co_9600\t# port 47","t48:23:off:/etc/getty -N ttyd48 co_9600\t# port 48","# On-board ports of CPUs 4 and 5 (3rd CPU board)","t49:23:off:/etc/getty -N ttyd49 co_9600\t# port 49","t50:23:off:/etc/getty -N ttyd50 co_9600\t# port 50","t51:23:off:/etc/getty -N ttyd51 co_9600\t# port 51","t52:23:off:/etc/getty -N ttyd52 co_9600\t# port 52","# On-board ports of CPUs 6 and 7 (4th CPU board)","t53:23:off:/etc/getty -N ttyd53 co_9600\t# port 53","t54:23:off:/etc/getty -N ttyd54 co_9600\t# port 54","t55:23:off:/etc/getty -N ttyd55 co_9600\t# port 55","t56:23:off:/etc/getty -N ttyd56 co_9600\t# port 56"]});
  /* what csh users and sh users get first at login, as shipped (the motd and the mail check, which login here does itself) */
  sys('/etc/cshrc','f',{body:["#","# /etc/cshrc - Default settings for all csh users","#","# This is 'sourced' before $HOME/.cshrc, which in turn preceeds $HOME/.login","# when a csh user logs in or invokes /bin/su with the `-' option.","","# Set the umask so that newly created files and directories will be readable","# by others, but writable only by the user.","umask 022","","# Print the message of the day.","cat /etc/motd","","# Tell the shell where to look for mail.","if ($?MAIL == 0) setenv MAIL /usr/mail/$USER","set mail=$MAIL","","# Check for mail.","if ( { /bin/mail -e } ) then","\techo 'You have mail.'","endif"]});
  sys('/etc/profile','f',{body:["#","# /etc/profile - Default settings for all sh users","#","# This script is executed before $HOME/.profile when an sh user logs in","# or invokes /bin/su with the `-' option.","#","","# Ignore keyboard interrupts.","trap \"\"  2 3","","# Set the umask so that newly created files and directories will be readable","# by others, but writable only by the user.","umask 022","","case \"$0\" in","*su )","\t# Special processing for ``su -'' could go here.","\t;;","-* )","\t# This is a first time login.","\t#","\t# Allow the user to break the Message-Of-The-Day only.","\ttrap \"trap '' 2\"  2","\tcat -s /etc/motd","\ttrap \"\" 2","","\t# Check for mail.","\tif /bin/mail -e","\tthen","\t\techo \"you have mail\"","\tfi","\t;;","esac","","trap  2 3"]});
  sys('/etc/motd','f',{body:P.profile.welcome});
  /* each line's terminal type, for tset, as shipped: the ? makes tset ask */
  sys('/etc/ttytype','f',{body:["?iris-tp\tconsole", "iris-tp\ttport", "?vt100\tttyd1", "?vt100\tttym1", "?vt100\tttyf1", "?vt100\tttyd2", "?vt100\tttym2", "?vt100\tttyf2", "?vt100\tttyd3", "?vt100\tttym3", "?vt100\tttyf3", "?vt100\tttyd4", "?vt100\tttym4", "?vt100\tttyf4", "?vt100\tttyd5", "?vt100\tttym5", "?vt100\tttyf5", "?vt100\tttyd6", "?vt100\tttym6", "?vt100\tttyf6", "?vt100\tttyd7", "?vt100\tttym7", "?vt100\tttyf7", "?vt100\tttyd8", "?vt100\tttym8", "?vt100\tttyf8", "?vt100\tttyd9", "?vt100\tttym9", "?vt100\tttyf9", "?vt100\tttyd10", "?vt100\tttym10", "?vt100\tttyf10", "?vt100\tttyd11", "?vt100\tttym11", "?vt100\tttyf11", "?vt100\tttyd12", "?vt100\tttym12", "?vt100\tttyf12"]});
  sys('/etc/hosts','f',{body:function(){return ['127.0.0.1    localhost','192.48.153.20 '+(ST.domain?ST.hostname+'.'+ST.domain+' ':'')+ST.hostname]}});
  sys('/etc/passwd','f',{body:function(){
    /* as IRIX 4.0.5 ships it (eoe1), with lp, nuucp, demos, tutor, tour, guest and 4Dgifts open to anyone (nothing in the password field);
       root's, empty as shipped, has the password this system's administrator set (root password, above), as crypt(3) leaves it: salt x7 */
    var L=['root:x7T5g4N74dnbo:0:0:Super-User:/:/bin/csh','sysadm:*:0:0:System V Administration:/usr/admin:/bin/sh','diag:*:0:996:Hardware Diagnostics:/usr/diags:/bin/csh',
      'daemon:*:1:1:daemons:/:/dev/null','bin:*:2:2:System Tools Owner:/bin:/dev/null','uucp:*:3:5:UUCP Owner:/usr/lib/uucp:/bin/csh','sys:*:4:0:System Activity Owner:/usr/adm:/bin/sh',
      'adm:*:5:3:Accounting Files Owner:/usr/adm:/bin/sh','lp::9:9:Print Spooler Owner:/usr/spool/lp:/bin/sh','nuucp::10:10:Remote UUCP User:/usr/spool/uucppublic:/usr/lib/uucp/uucico',
      'demos::993:997:Demonstration User:/usr/demos:/bin/csh','tutor::994:997:Tutorial User:/usr/tutor:/bin/csh','tour::995:997:IRIS Space Tour:/usr/people/tour:/bin/csh',
      'guest::998:998:Guest Account:/usr/people/guest:/bin/csh','4Dgifts::999:998:4Dgifts Account:/usr/people/4Dgifts:/bin/csh','nobody:*:-2:-2::/dev/null:/dev/null',
      OWNER+':Zz8qT3mXcE0aU:100:20::/usr/people/'+OWNER+':/bin/csh'];
    if(ST.user!=='root'&&L.every(function(r){return r.split(':')[0]!==ST.user}))L.push(ST.user+'::1001:20::/usr/people/'+ST.user+':/bin/csh'); /* a visitor who logged in by another name */
    return L;
  }});
  sys('/usr/people/4Dgifts','d',{owner:'4Dgifts'});
  sys('/usr/people/tour','d',{owner:'tour'});sys('/usr/tutor','d',{owner:'tutor'});
  P.put('/usr/people/4Dgifts/README','f',{owner:'4Dgifts',date:SD,body:['Example programs for the IRIS. Look around.']});
  P.put('/usr/people/4Dgifts/examples','d',{owner:'4Dgifts',date:SD});
  P.put('/usr/people/4Dgifts/examples/hello.c','f',{owner:'4Dgifts',date:SD,body:['#include <gl/gl.h>','','main()','{','    prefsize(400, 400);','    winopen("hello");','    color(BLUE);','    clear();','    sleep(5);','}']});
  /* the guest's own startup files, as IRIX 4.0.5 ships them in /usr/people/guest (eoe1): csh reads .cshrc at every start and .login after it
     at login (tset sets TERM, stty -g leaves the line's modes in .wshttymode for wsh); sh reads .profile at login */
  P.put(ST.home+'/.cshrc','f',{date:SD,body:["# guest's cshrc settings", "#", "# The commands in this file are executed each time a new csh shell", "# is started.", "#", "# $Revision: 1.7 $", "#", "", "# List directories in columns", "alias ls 'ls -C'", "", "# Remember last 100 commands", "set history = 100", "", "# For interactive shells, set the prompt to show the host name and event number.", "if ( $?prompt ) then", "\tif ( -o /bin/su ) then", "\t\tset prompt=\"`hostname -s` \\!# \"", "\telse", "\t\tset prompt=\"`hostname -s` \\!% \"", "\tendif", "endif"]});
  P.put(ST.home+'/.login','f',{date:SD,body:["# guest's csh login profile", "#", "# The commands in this file are executed when you first", "# log in as guest.  This file is processed after .cshrc.", "#", "# $Revision: 1.7 $", "#", "", "# Set the interrupt character to Ctrl-c and do clean backspacing.", "if (-t 0) then", "    stty intr '^C' echoe ", "endif", "", "# Set the TERM environment variable", "eval `tset -s -Q`", "", "# save tty state in a file where wsh can find it", "if ((! -f $HOME/.wshttymode) && (-t 0)) then", "    stty -g > $HOME/.wshttymode", "endif", "", "# Set the default X server.", "if ($?DISPLAY == 0) then", "    if ($?REMOTEHOST) then", "\tsetenv DISPLAY ${REMOTEHOST}:0", "    else", "\tsetenv DISPLAY :0", "    endif", "endif"]});
  P.put(ST.home+'/.profile','f',{date:SD,body:["# guest's sh profile", "#", "# The commands in this file are executed when an sh user first", "# logs in.", "#", "# $Revision: 1.8 $", "#", "", "# Set the interrupt character to Ctrl-c and do clean backspacing.", "if [ -t 0 ]", "then", "\tstty intr '^C' echoe", "fi", "", "# Set the TERM environment variable", "eval `tset -s -Q`", "", "# Set the default X server.", "if [ ${DISPLAY:-setdisplay} = setdisplay ]", "then", "    if [ ${REMOTEHOST:-islocal} != islocal ]", "    then", "        DISPLAY=${REMOTEHOST}:0", "    else", "        DISPLAY=:0", "    fi", "    export DISPLAY", "fi", "", "# List files in columns if standard out is a terminal.", "ls()\t{ if [ -t ]; then /bin/ls -C $*; else /bin/ls $*; fi }"]});
  sys('/usr/people/'+OWNER,'d',{owner:OWNER,date:P.fileDate,prot:true});
});
