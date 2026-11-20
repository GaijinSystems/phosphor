/* PHOSPHOR-9 terminal: machine "bsd-1987", its system folders.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  var ST=P.st,OWNER=ST.owner,sys=P.sys;
  P.env.PATH='.:/usr/ucb:/bin:/usr/bin:/etc:/usr/games';
  P.env.SHELL='/bin/csh'; /* login.c's environment: HOME, SHELL, TERM, USER and PATH */
  /* where 4.3BSD keeps each program: /usr/ucb Berkeley's, /usr/bin the rest that are not in /bin (the tape's listings) */
  var UCB=['vi','head','tail','more','man','users','groups','printenv','whoami','uptime','clear','finger','w','which','whereis','apropos','last','wc'],
      USRBIN=['cal','file','sort','touch','tr','uniq','sleep','mesg','tty'];
  sys('/bin','d',{owner:'bin'});
  sys('/etc','d');
  sys('/usr','d');
  sys('/usr/bin','d',{owner:'bin'});
  sys('/usr/ucb','d',{owner:'bin'});
  sys('/usr/games','d',{owner:'bin'});
  sys('/usr/games/lib','d',{owner:'bin'});
  sys('/usr/games/lib/rogue_roll','f',{owner:'daemon',mode:'-rw-rw-rw-'});
  UCB.forEach(function(b){if(P.cmds[b])P.paths[b]='/usr/ucb'});
  USRBIN.forEach(function(b){if(P.cmds[b])P.paths[b]='/usr/bin'});
  P.programs(function(dir,h){return {owner:dir==='/etc'?'root':'bin',bin:true,size:8192+h*3}});
  /* the programs 4.3BSD's tape has in /bin, /usr/bin, /usr/ucb and /etc, by their sizes, modes and owners in its ls -l: those that run here
     and the rest. name:size[:mode][:owner], the mode -rwxr-xr-x and the owner root unless said */
  [
  ['/bin','[:5120 adb:46080 ar:21504 as:64512 awk:59392 cat:12288 cc:13312 chfn:27648:-rwsr-xr-x chgrp:18432 chmod:12288 chsh:27648:-rwsr-xr-x cmp:11264 cp:12288 csh:80896 date:21504 dd:13312 df:13312:-rwxr-sr-x diff:30720 du:12288 e:15360 echo:5120 ed:15360 expr:14336 false:7 grep:13312 hostid:20480 hostname:9216 kill:10240 ld:24576 ln:11264 login:38912:-rwsr-xr-x ls:20480 mail:35840:-rwsr-xr-x make:27648 mkdir:9216 mt:12288 mv:12288 nice:9216 nm:13312 od:15360 pagesize:7168 passwd:27648:-rwsr-xr-x pr:16384 ps:33792:-rwxr-sr-x pwd:9216 rcp:32768:-rwsr-xr-x rm:10240 rmail:14336 rmdir:9216 sed:20480 sh:23552 size:8192 strip:11264 stty:18432 su:25600:-rwsr-xr-x sync:3072 tar:28672 tee:4096 test:5120 time:11264 tp:15360 true:7 wall:16384:-rwxr-sr-x who:17408 write:17408:-rwxr-sr-x'],
  ['/usr/bin','addbib:17408 aedplot:13312 ar11:16384 at:23552:-rwsr-xr-x:daemon atoplot:15360 atq:23552:-rwsr-xr-x:daemon atrm:21504:-rwsr-xr-x:daemon basename:5120 bc:18432 bgplot:12288 cal:9216 calendar:703 cb:10240 checkeq:11264 col:10240 comm:10240 crtplot:22528 crypt:10240 cu:50176:-rws--x--x:uucp dc:28672 deroff:33792 diction:524 diff3:309 dumbplot:13312 efl:97280 egrep:14336 enroll:27648 eqn:35840 ex:118784:-rwxr-xr-t explain:198 f77:17408 fgrep:11264 file:16384 find:29696 gigiplot:13312 graph:20480 hp7221plot:14336 hpplot:20480 implot:12288 indxbib:331 install:1226:-r-xr-xr-x iostat:14336:-rwxr-sr-x join:11264 learn:34816 lex:38912 lint:735 look:10240 lookbib:13312 lorder:400:-r-xr-xr-x m4:19456 mesg:8192 neqn:33792 nohup:139:-r-xr-xr-x nroff:57344 plot:678 plottoa:10240 prof:19456 ptx:13312 ranlib:13312 ratfor:19456 refer:37888 rev:8192 roffbib:592 ruusend:21504:---s--s--x:uucp sleep:7168 sort:17408 sortbib:18432 spell:974 spellin:8192 spellout:9216 spline:10240 split:10240 struct:362 style:989 sum:8192 t300:12288 t300s:12288 t4013:12288 t450:12288 tabs:7168 tbl:37888 tc:15360 tek:12288 tip:50176:-rws--x--x:uucp tk:12288 touch:10240 tr:6144 troff:61440 tsort:12288 tty:8192 uniq:10240 units:11264 uucp:33792:---s--s--x:uucp uudecode:19456 uuencode:11264 uulog:16384:---s--s--x:uucp uuname:14336:---s--s--x:uucp uupoll:26624:---s--s--x:uucp uuq:20480:---s--s--x:uucp uusend:21504:---s--s--x:uucp uusnap:14336:---s--s--x:uucp uux:38912:---s--s--x:uucp xget:32768 xsend:33792 yacc:33792'],
  ['/usr/ucb','Mail:75776 apply:9216 apropos:15360 biff:11264 checknr:17408 clear:7168 colcrt:10240 colrm:6144 compress:17408 ctags:19456 dbx:165888 e:118784:-rwxr-xr-t edit:118784:-rwxr-xr-t error:37888 ex:118784:-rwxr-xr-t expand:11264 f:33792 finger:33792 fmt:14336 fold:10240 fp:771584 fpr:10240 from:16384 fsplit:11264 ftp:68608 gcore:14336:-rwxr-sr-x gprof:27648:-rwxr-sr-x grep:12288 groups:13312 head:11264 indent:31744 last:18432 lastcomm:18432 leave:14336 lisp:653144 liszt:1051992 lock:23552 logger:18432 lpq:39936:-rws--s--x lpr:29696:-rws--s--x lprm:36864:-rws--s--x lptest:5120 lxref:14614 mail:75776 man:15360 mkstr:14336 more:27648 mset:17408 msgs:32768 netstat:40960:-rwxr-sr-x page:27648 pc:18432 pdx:91136 pi:100352:-rwxrwxr-x pix:6144 pmerge:15360 printenv:7168 px:44032 pxp:61440 pxref:24576 quota:18432:-rwsr-xr-x rdist:59392:-rwsr-x--x reset:22528 rlogin:30720:-rwsr-xr-x rsh:27648:-rwsr-xr-x ruptime:13312 rwho:13312 sccs:26624 script:14336 sendbug:794 soelim:10240 strings:12288 symorder:14336 sysline:27648:-rwxr-sr-x systat:71680:-rwxr-sr-x tail:12288 talk:39936:-rwxr-sr-x tcopy:11264 telnet:36864 tftp:29696 tn3270:68608 tset:22528 u:9216 ul:18432 uncompress:17408 unexpand:11264 unifdef:13312 uptime:17408:-rwxr-sr-x users:9216 vacation:17408 vgrind:2323 vi:118784:-rwxr-xr-t view:118784:-rwxr-xr-t vlp:18308 vmstat:17408:-rwxr-sr-x w:17408:-rwxr-sr-x wc:11264 what:11264 whatis:15360 whereis:10240 which:919 whoami:13312 whois:19456 window:73728 xstr:15360 yes:7168 zcat:17408'],
  ['/etc','XNSrouted:25600 ac:11264 accton:5120 arff:50176 arp:24576:-rwxr-sr-x bad144:18432 badsect:11264 catman:16384 chown:18432 clri:8192 comsat:17408 config:45056 cron:22528 dcheck:9216 diskpart:13312 dmesg:11264:-rwxr-sr-x dump:34816:-rwxr-sr-x dump.4.1:28672 dumpfs:15360 edquota:24576 fastboot:279 fasthalt:36 fingerd:11264 flcopy:9216 fsck:44032 ftpd:52224 gettable:19456 getty:23552 halt:22528 htable:31744 icheck:17408 ifconfig:28672 implog:16384 implogd:5120 inetd:27648 init:19456:-rwx------ kgmon:14336:-rwxr-sr-x lpc:45056:-rwx--s--x mkfs:22528 mklost+found:748 mknod:9216 mkpasswd:15360 mkproto:16384 mount:14336 named:50176 ncheck:11264 newfs:17408 ntalkd:24576 pac:16384 ping:22528:-rwsr-xr-x pstat:23552:-rwxr-sr-x quot:22528 quotacheck:20480 quotaoff:14336 quotaon:14336 rdump:50176:-rwsr-sr-x reboot:22528 renice:15360 repquota:17408 restore:47104 rexecd:21504 rlogind:24576 rmt:12288 route:24576 routed:38912 rrestore:63488:-rwsr-xr-x rshd:30720 rwhod:21504 rxformat:11264 sa:20480 savecore:21504 shutdown:25600:-rwsr-x--- swapon:12288 syslogd:27648 talkd:23552 telnetd:27648 tftpd:18432 timed:36864 timedc:28672:-r-s--x--x trpt:19456:-rwxr-sr-x tunefs:14336 umount:13312 update:3072 uucpd:26624:-r-x------:uucp vipw:13312']
  ].forEach(function(D){D[1].split(' ').forEach(function(e){
    var f=e.split(':');
    sys(D[0]+'/'+f[0],'f',{owner:f[3]||'root',bin:true,size:+f[1],mode:f[2]||'-rwxr-xr-x'});
  })});
  var GAMES={aardvark:42,adventure:146214,arithmetic:10240,backgammon:45056,banner:19456,battlestar:195584,bcd:7168,bogdict:78710,boggle:24576,btlgammon:19456,canfield:37888,cfscores:16384,chess:7168,ching:283,cribbage:39936,doctor:26016,factor:11264,fish:12288,fortune:14336,hangman:27648,hunt:37888,mille:44032,monop:37736,number:9216,primes:11264,quiz:12288,rain:15360,robots:35840,rogue:113664,sail:83968,snake:36864,snscore:15360,teachgammon:54272,trek:60416,wargames:909,worm:23552,worms:17408,wump:13312,zork:9216};
  Object.keys(GAMES).forEach(function(g){ /* sizes and owners from the real tape */
    var d=['fortune','robots','rogue'].indexOf(g)>=0?'-rws--x--x':['sail','snake'].indexOf(g)>=0?'-rwsr-xr-x':'-rwxr-xr-x';
    sys('/usr/games/'+g,'f',{owner:/^(fortune|robots|rogue|sail|snake|snscore)$/.test(g)?'daemon':'root',bin:true,size:GAMES[g],mode:d});
  });
  sys('/dev','d');
  sys('/dev/console','c',{mode:'crw--w--w-',dev:[0,0]});
  sys('/dev/tty','c',{mode:'crw-rw-rw-',dev:[2,0]});
  sys('/dev/null','c',{mode:'crw-rw-rw-',dev:[3,2]});
  sys('/dev/tty02','c',{mode:'crw--w----',dev:[1,2],owner:ST.user}); /* login.c: the terminal is yours, 0620 to group tty (mesg) */
  sys('/dev/kmem','c',{mode:'cr--r-----',dev:[3,1],prot:true});
  /* the Eagle, as MAKEDEV makes it: a the root, b swap, c the whole disk, g /usr; r the raw ones (block major 0, character 4), 0640 to
     group operator. disk: what a write onto it wrecks (wreck.js), blocks: its size */
  [['a',0,15884],['b',1,0],['c',2,0],['g',6,0]].forEach(function(p){
    var o=p[0]==='a'||p[0]==='c'?{disk:'root',blocks:p[2]||842*960}:{};
    sys('/dev/hp0'+p[0],'b',Object.assign({mode:'brw-r-----',group:'operator',dev:[0,p[1]]},o));
    sys('/dev/rhp0'+p[0],'c',Object.assign({mode:'crw-r-----',group:'operator',dev:[4,p[1]]},o));
  });
  sys('/etc/hosts','f',{body:function(){
    var L=['127.0.0.1    localhost '+(ST.domain?ST.hostname+'.'+ST.domain+' ':'')+ST.hostname];
    if(ST.site)L.push('             '+ST.site+'   (somewhere out there)');
    return L;
  }});
  sys('/etc/motd','f',{body:P.profile.welcome});
  sys('/etc/passwd','f',{body:function(){
    var L=['root:VwL97VCAx1Qhs:0:10:Charlie &:/:/bin/csh','toor:*:0:10:Bourne-again Superuser:/:','daemon:*:1:31:The devil himself:/:','bin:*:3:20:Binaries Commands and Source:/:','operator:*:2:28:System &:/usr/guest/operator:/bin/csh','uucp:*:66:1:UNIX-to-UNIX Copy:/usr/spool/uucppublic:/usr/lib/uucp/uucico','nobody:*:32767:9999:Unprivileged user:/nonexistent:/dev/null','notes:*:5:31:Notesfile maintainer:/usr/spool/notes:/bin/csh','karels:QOrZFUGpxDUlo:6:10:Mike &:/usr/guest/karels:/bin/csh','sam:Yd6H6R7ejeIP2:7:10:& Leffler:/usr/guest/sam:/bin/csh','wnj:ZDjXDBwXle2gc:8:10:Bill Joy:/usr/guest/wnj:/bin/csh'];
    if(OWNER!==ST.user)L.push(OWNER+':Zz8qT3mXcE0aU:8:20::/usr/'+OWNER+':/bin/csh');
    var vis=ST.user; /* the visitor; root, logged in with csh's login or at login:, leaves the visitor's line where it was */
    if(vis==='root'){var u=P.find('/usr',true);vis=u&&Object.keys(u.kids).filter(function(k){var n=u.kids[k];return n.type==='d'&&n.owner===k&&k!==OWNER&&L.every(function(r){return r.split(':')[0]!==k})})[0]||null}
    if(vis)L.push(vis+'::9:20::/usr/'+vis+':/bin/csh');
    return L;
  }});
  sys('/etc/group','f',{body:['wheel:*:0:root','daemon:*:1:daemon','kmem:*:2:root','sys:*:3:root','tty:*:4:root','operator:*:5:root','staff:*:10:root','guest:*:31:root','ingres:*:74:ingres']}); /* as the tape has it */
  if(P.profile.rootPassword)sys('/etc/rc.old','f',{body:['# old rc, kept in case the new one fails','/etc/update','# reminder: root is '+P.profile.rootPassword+' until the auditors have gone','/etc/cron']}); /* the root password, wherever it is set */
  sys('/etc/ttys','f',{body:['#','# name  getty                   type            status          comments','#','console "/etc/getty Console-1200" unknown       on secure','tty00   "/etc/getty std.9600"   unknown         on secure','tty01   "/etc/getty std.9600"   unknown         on secure','tty02   "/etc/getty std.9600"   unknown         on secure','tty03   "/etc/getty std.9600"   unknown         on secure','tty04   "/etc/getty std.9600"   unknown         on secure','tty05   "/etc/getty std.9600"   unknown         on secure','tty06   "/etc/getty std.9600"   unknown         on secure','tty07   "/etc/getty std.9600"   unknown         on secure'].concat(['p','q'].reduce(function(L,c){return L.concat('0123456789abcdef'.split('').map(function(d){return 'tty'+c+d+'   none                    network'}))},[]))}); /* as the tape has it: tty02, this terminal, is secure, so login lets root in on it */
  sys('/etc/printcap','f',{body:['lp|local line printer:\\','\t:lp=/dev/lp:sd=/usr/spool/lpd:lf=/usr/adm/lpd-errs:']}); /* as the tape has it: the one printer, lpr's lp */
  sys('/usr/dict','d');
  sys('/usr/dict/words','f',{size:198596,date:new Date(1986,0,11,12,0),later:['dict.js'],body:function(){return P.bsddict?P.bsddict.slice():[]}}); /* its words load
    the first time a command names it, or look runs (dict.js) */
  sys('/usr/spool','d');
  sys('/usr/spool/lpd','d');
  sys('/usr/spool/lpd/lock','f',{mode:'-rw-r--r--',body:['96']}); /* lpd's process id, as the running lpd keeps it (ps: /usr/lib/lpd) */
  sys('/tmp','d',{mode:'drwxrwxrwx'});
  sys('/vmunix','f',{bin:true,size:501862});
  if(OWNER!==ST.user)sys('/usr/'+OWNER,'d',{owner:OWNER,date:P.fileDate,prot:true});
});
