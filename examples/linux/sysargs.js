/* PHOSPHOR-9 terminal: machine "linux", more of what some programs that otherwise have only their first answers here (progs/*.js)
   do with their arguments, as they do on trixie, run as the guest (or as root, after su): shadow 4.17's passwd -S and chage -l,
   OpenSSH 10.0's ssh-keygen (making, listing and reading ed25519, RSA and ECDSA keys, in OpenSSH's own file format; a key's
   random parts are this terminal's own random numbers), apt 3.0's apt-mark, dpkg 1.22's update-alternatives, systemd 257's
   systemd-analyze, glibc 2.41's iconv and zdump, procps 4.0's sysctl, pciutils 3.13's lspci and kmod 34's modinfo. Their messages
   are the programs' own, captured from Debian 13's; what they report is this server's: its accounts, packages, boot, clock and
   the devices of its QEMU virtual machine. groff-base's programs are handed to groff.js, which has the real ones. Loaded with
   progargs.js.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
'use strict';
var D=P.debian,withCore=D.withCore,concat=D.concat;
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(D.progW?D.getoptName(l,D.progW.n,D.progW.w&&D.progW.w[0]):l,'err')})} /* run by its path or a link: getopt's lines by argv[0] */
var st=D.st; /* commands.js */
function say(L){if(L.length)P.say(L)}
function out(s){var L=s.split('\n');if(L[L.length-1]==='')L.pop();say(L)}
function isRoot(){return P.st.user==='root'}
function me(){return P.st.user}
var TE=new TextEncoder();
function users(){return (P.text(P.find('/etc/passwd'))||[]).map(function(l){return l.split(':')})}
function userOf(n){return users().filter(function(u){return u[0]===n})[0]}
function hexBytes(h){var u=new Uint8Array(h.length/2);for(var i=0;i<u.length;i++)u[i]=parseInt(h.substr(2*i,2),16);return u}
function b64(u){var s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
function unb64(s){try{var b=atob(s.replace(/\s+/g,'')),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}catch(e){return null}}
function rnd(n){var u=new Uint8Array(n);crypto.getRandomValues(u);return u}
var INSTALL=new Date(2025,7,21);

/* ---------- shadow's passwd -S and chage -l: the accounts' password ageing (every account's password last changed on the day of
   the install; the system accounts' passwords are locked) ---------- */
var PW_USAGE=['Usage: passwd [options] [LOGIN]','','Options:','  -a, --all                     report password status on all accounts','  -d, --delete                  delete the password for the named account',
  '  -e, --expire                  force expire the password for the named account','  -h, --help                    display this help message and exit','  -k, --keep-tokens             change password only if expired',
  '  -i, --inactive INACTIVE       set password inactive after expiration','                                to INACTIVE','  -l, --lock                    lock the password of the named account',
  '  -n, --mindays MIN_DAYS        set minimum number of days before password','                                change to MIN_DAYS','  -q, --quiet                   quiet mode',
  '  -r, --repository REPOSITORY   change password in REPOSITORY repository','  -R, --root CHROOT_DIR         directory to chroot into','  -P, --prefix PREFIX_DIR       directory prefix',
  '  -S, --status                  report password status on the named account','  -u, --unlock                  unlock the password of the named account','  -w, --warndays WARN_DAYS      set expiration warning days to WARN_DAYS',
  '  -x, --maxdays MAX_DAYS        set maximum number of days before password','                                change to MAX_DAYS','  -s, --stdin                   read new token from stdin',''];
function pwStatus(u){var has=u[2]==='0'||+u[2]>=1000&&u[6]!=='/usr/sbin/nologin';return u[0]+' '+(has?'P':'L')+' 2025-08-21 0 99999 7 -1'}
function passwd(a){
  var S=false,all=false,other=false,name=null,i,LO={'--status':'S','--all':'a','--delete':'d','--expire':'e','--help':'h','--keep-tokens':'k','--lock':'l','--quiet':'q','--unlock':'u','--stdin':'s',
    '--inactive':'i','--mindays':'n','--repository':'r','--root':'R','--prefix':'P','--warndays':'w','--maxdays':'x'};
  for(i=0;i<a.length;i++){var x=a[i];
    if(P.has(LO,x))x='-'+LO[x];
    if(/^--/.test(x)){err("passwd: unrecognized option '"+x+"'");err(PW_USAGE.join('\n'));st(2);return}
    if(x.charAt(0)!=='-'||x==='-'){if(name!==null){err(PW_USAGE.join('\n'));st(2);return}name=x;continue}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='S')S=true;else if(c==='a')all=true;else if(c==='h'){out(PW_USAGE.join('\n'));return}
      else if('ninrRPwx'.indexOf(c)>=0){if(j===x.length-1&&a[i+1]===undefined){err("passwd: option requires an argument -- '"+c+"'");err(PW_USAGE.join('\n'));st(6);return}if(j===x.length-1)i++;other=true;break}
      else if('delukqs'.indexOf(c)>=0)other=true;
      else{err("passwd: invalid option -- '"+c+"'");err(PW_USAGE.join('\n'));st(2);return}}
  }
  if(all&&!S||other&&!S&&name===null){err(PW_USAGE.join('\n'));st(2);return}
  if(!S&&!other)return false; /* changing the password: the first answer's dialogue */
  if(S&&all){
    if(!isRoot()){err('passwd: Permission denied.');st(1);return}
    say(users().map(pwStatus));return;
  }
  var who=name===null?me():name,u=userOf(who);
  if(!u){err("passwd: user '"+who+"' does not exist");st(1);return}
  if(!isRoot()&&who!==me()){err('passwd: You may not view or modify password information for '+who+'.');st(1);return}
  if(S){P.typeLine(pwStatus(u));return}
  if(!isRoot()){err('passwd: Permission denied.');st(1);return}
  return false;
}
var CH_USAGE=['Usage: chage [options] LOGIN','','Options:','  -d, --lastday LAST_DAY        set date of last password change to LAST_DAY','  -E, --expiredate EXPIRE_DATE  set account expiration date to EXPIRE_DATE',
  '  -h, --help                    display this help message and exit','  -i, --iso8601                 use YYYY-MM-DD when printing dates','  -I, --inactive INACTIVE       set password inactive after expiration',
  '                                to INACTIVE','  -l, --list                    show account aging information','  -m, --mindays MIN_DAYS        set minimum number of days before password',
  '                                change to MIN_DAYS','  -M, --maxdays MAX_DAYS        set maximum number of days before password','                                change to MAX_DAYS',
  '  -R, --root CHROOT_DIR         directory to chroot into','  -P, --prefix PREFIX_DIR       directory prefix','  -W, --warndays WARN_DAYS      set expiration warning days to WARN_DAYS',''];
function chage(a){
  var list=false,iso=false,set=false,name=null,LO={'--list':'l','--iso8601':'i','--help':'h','--lastday':'d','--expiredate':'E','--inactive':'I','--mindays':'m','--maxdays':'M','--root':'R','--prefix':'P','--warndays':'W'};
  for(var i=0;i<a.length;i++){var x=a[i];
    if(P.has(LO,x))x='-'+LO[x];
    if(/^--/.test(x)){err("chage: unrecognized option '"+x+"'");err(CH_USAGE.join('\n'));st(2);return}
    if(x.charAt(0)!=='-'){if(name!==null){err(CH_USAGE.join('\n'));st(2);return}name=x;continue}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='l')list=true;else if(c==='i')iso=true;else if(c==='h'){out(CH_USAGE.join('\n'));return}
      else if('dEImMRPW'.indexOf(c)>=0){if(j===x.length-1&&a[i+1]===undefined){err("chage: option requires an argument -- '"+c+"'");err(CH_USAGE.join('\n'));st(2);return}if(j===x.length-1)i++;set=true;break}
      else{err("chage: invalid option -- '"+c+"'");err(CH_USAGE.join('\n'));st(2);return}}
  }
  if(name===null){err(CH_USAGE.join('\n'));st(2);return}
  if(!userOf(name)){err("chage: user '"+name+"' does not exist in /etc/passwd");st(1);return}
  if(!isRoot()&&(set||!list||name!==me())){err('chage: Permission denied.');st(1);return}
  if(!list)return false;
  var d=iso?'2025-08-21':'Aug 21, 2025',T='\t\t\t\t\t: ';
  say(['Last password change'+T+d,'Password expires'+T+'never','Password inactive'+T+'never','Account expires\t'+T+'never',
    'Minimum number of days between password change\t\t: 0','Maximum number of days between password change\t\t: 99999','Number of days of warning before password expires\t: 7']);
}

/* ---------- apt-mark: the packages installed by hand or as dependencies (commands.js's list of the server's packages) ---------- */
var MARK={},HOLD={};
function pkgs(){return D.pkgList||[]}
function isAuto(p){return P.has(MARK,p[0])?MARK[p[0]]==='auto':p[4]==='auto'}
function aptMark(a){
  var c=a[0],r=a.slice(1).filter(function(x){return x.charAt(0)!=='-'}),L=pkgs(),by=Object.create(null);L.forEach(function(p){if(!by[p[0]])by[p[0]]=p});
  function pick(){var bad=r.filter(function(x){return !by[x.replace(/:amd64$/,'')]});
    if(bad.length){bad.forEach(function(x){err('E: Unable to locate package '+x)});err('E: No packages found');st(100);return null}
    if(!r.length){err('E: No packages found');st(100);return null}
    return r.map(function(x){return by[x.replace(/:amd64$/,'')]})}
  if(c==='showmanual'||c==='showauto'||c==='showinstall'){
    var want=c==='showauto';
    say(L.filter(function(p){return isAuto(p)===want&&(!r.length||r.indexOf(p[0])>=0)}).map(function(p){return p[0]}));return;
  }
  if(c==='showhold'){say(Object.keys(HOLD).sort().filter(function(n){return !r.length||r.indexOf(n)>=0}));return}
  if(c==='auto'||c==='manual'||c==='markauto'||c==='unmarkauto'){
    var to=c==='auto'||c==='markauto'?'auto':'manual',S=pick();if(!S)return;
    var chg=S.filter(function(p){return (isAuto(p)?'auto':'manual')!==to});
    S.forEach(function(p){if(chg.indexOf(p)<0)P.typeLine(p[0]+' was already set to '+(to==='auto'?'automatically':'manually')+' installed.')});
    if(!chg.length)return;
    if(!isRoot()){err('E: Could not create temporary file for /var/lib/apt/extended_states - mkstemp (13: Permission denied)');err('E: Failed to write temporary StateFile /var/lib/apt/extended_states');st(100);return}
    chg.forEach(function(p){MARK[p[0]]=to;P.typeLine(p[0]+' set to '+(to==='auto'?'automatically':'manually')+' installed.')});return;
  }
  if(c==='hold'||c==='unhold'){
    var H=pick();if(!H)return;
    var on=c==='hold',ch=H.filter(function(p){return !!HOLD[p[0]]!==on});
    H.forEach(function(p){if(ch.indexOf(p)<0)P.typeLine(p[0]+(on?' was already set on hold.':' was already not on hold.'))});
    if(!ch.length)return;
    if(!isRoot()){err('dpkg: error: required read/write access to the dpkg database directory /var/lib/dpkg');err('E: Sub-process dpkg --set-selections returned an error code (2)');err('E: Executing dpkg failed. Are you root?');st(100);return}
    ch.forEach(function(p){if(on)HOLD[p[0]]=1;else delete HOLD[p[0]];P.typeLine(p[0]+(on?' set on hold.':' canceled hold.'))});return;
  }
  if(/^-/.test(c))return false;
  err('E: Invalid operation '+c);st(100);
}

/* ---------- update-alternatives: the server's alternatives, as dpkg's --query of each gives them ---------- */
var ALTS=[{"n":"awk","s":[["awk.1.gz","/usr/share/man/man1/awk.1.gz"],["nawk","/usr/bin/nawk"],["nawk.1.gz","/usr/share/man/man1/nawk.1.gz"]],"a":[{"p":"/usr/bin/mawk","s":{"awk.1.gz":"/usr/share/man/man1/mawk.1.gz","nawk":"/usr/bin/mawk","nawk.1.gz":"/usr/share/man/man1/mawk.1.gz"},"pr":5}],"l":"/usr/bin/awk","st":"auto","b":"/usr/bin/mawk","v":"/usr/bin/mawk"},{"n":"builtins.7.gz","s":[],"a":[{"p":"/usr/share/man/man7/bash-builtins.7.gz","s":{},"pr":10}],"l":"/usr/share/man/man7/builtins.7.gz","st":"auto","b":"/usr/share/man/man7/bash-builtins.7.gz","v":"/usr/share/man/man7/bash-builtins.7.gz"},{"n":"editor","s":[["editor.1.gz","/usr/share/man/man1/editor.1.gz"],["editor.da.1.gz","/usr/share/man/da/man1/editor.1.gz"],["editor.de.1.gz","/usr/share/man/de/man1/editor.1.gz"],["editor.fr.1.gz","/usr/share/man/fr/man1/editor.1.gz"],["editor.it.1.gz","/usr/share/man/it/man1/editor.1.gz"],["editor.ja.1.gz","/usr/share/man/ja/man1/editor.1.gz"],["editor.pl.1.gz","/usr/share/man/pl/man1/editor.1.gz"],["editor.ru.1.gz","/usr/share/man/ru/man1/editor.1.gz"],["editor.tr.1.gz","/usr/share/man/tr/man1/editor.1.gz"]],"a":[{"p":"/bin/nano","s":{"editor.1.gz":"/usr/share/man/man1/nano.1.gz"},"pr":40},{"p":"/usr/bin/vim.tiny","s":{"editor.1.gz":"/usr/share/man/man1/vim.1.gz","editor.da.1.gz":"/usr/share/man/da/man1/vim.1.gz","editor.de.1.gz":"/usr/share/man/de/man1/vim.1.gz","editor.fr.1.gz":"/usr/share/man/fr/man1/vim.1.gz","editor.it.1.gz":"/usr/share/man/it/man1/vim.1.gz","editor.ja.1.gz":"/usr/share/man/ja/man1/vim.1.gz","editor.pl.1.gz":"/usr/share/man/pl/man1/vim.1.gz","editor.ru.1.gz":"/usr/share/man/ru/man1/vim.1.gz","editor.tr.1.gz":"/usr/share/man/tr/man1/vim.1.gz"},"pr":15}],"l":"/usr/bin/editor","st":"auto","b":"/bin/nano","v":"/bin/nano"},{"n":"ex","s":[["ex.1.gz","/usr/share/man/man1/ex.1.gz"],["ex.da.1.gz","/usr/share/man/da/man1/ex.1.gz"],["ex.de.1.gz","/usr/share/man/de/man1/ex.1.gz"],["ex.fr.1.gz","/usr/share/man/fr/man1/ex.1.gz"],["ex.it.1.gz","/usr/share/man/it/man1/ex.1.gz"],["ex.ja.1.gz","/usr/share/man/ja/man1/ex.1.gz"],["ex.pl.1.gz","/usr/share/man/pl/man1/ex.1.gz"],["ex.ru.1.gz","/usr/share/man/ru/man1/ex.1.gz"],["ex.tr.1.gz","/usr/share/man/tr/man1/ex.1.gz"]],"a":[{"p":"/usr/bin/vim.tiny","s":{"ex.1.gz":"/usr/share/man/man1/vim.1.gz","ex.da.1.gz":"/usr/share/man/da/man1/vim.1.gz","ex.de.1.gz":"/usr/share/man/de/man1/vim.1.gz","ex.fr.1.gz":"/usr/share/man/fr/man1/vim.1.gz","ex.it.1.gz":"/usr/share/man/it/man1/vim.1.gz","ex.ja.1.gz":"/usr/share/man/ja/man1/vim.1.gz","ex.pl.1.gz":"/usr/share/man/pl/man1/vim.1.gz","ex.ru.1.gz":"/usr/share/man/ru/man1/vim.1.gz","ex.tr.1.gz":"/usr/share/man/tr/man1/vim.1.gz"},"pr":15}],"l":"/usr/bin/ex","st":"auto","b":"/usr/bin/vim.tiny","v":"/usr/bin/vim.tiny"},{"n":"lft","s":[["lft.1.gz","/usr/share/man/man1/lft.1.gz"]],"a":[{"p":"/usr/bin/lft.db","s":{"lft.1.gz":"/usr/share/man/man1/lft.db.1.gz"},"pr":100}],"l":"/usr/bin/lft","st":"auto","b":"/usr/bin/lft.db","v":"/usr/bin/lft.db"},{"n":"lzma","s":[["lzcat","/usr/bin/lzcat"],["lzcat.1.gz","/usr/share/man/man1/lzcat.1.gz"],["lzcmp","/usr/bin/lzcmp"],["lzcmp.1.gz","/usr/share/man/man1/lzcmp.1.gz"],["lzdiff","/usr/bin/lzdiff"],["lzdiff.1.gz","/usr/share/man/man1/lzdiff.1.gz"],["lzegrep","/usr/bin/lzegrep"],["lzegrep.1.gz","/usr/share/man/man1/lzegrep.1.gz"],["lzfgrep","/usr/bin/lzfgrep"],["lzfgrep.1.gz","/usr/share/man/man1/lzfgrep.1.gz"],["lzgrep","/usr/bin/lzgrep"],["lzgrep.1.gz","/usr/share/man/man1/lzgrep.1.gz"],["lzless","/usr/bin/lzless"],["lzless.1.gz","/usr/share/man/man1/lzless.1.gz"],["lzma.1.gz","/usr/share/man/man1/lzma.1.gz"],["lzmore","/usr/bin/lzmore"],["lzmore.1.gz","/usr/share/man/man1/lzmore.1.gz"],["unlzma","/usr/bin/unlzma"],["unlzma.1.gz","/usr/share/man/man1/unlzma.1.gz"]],"a":[{"p":"/usr/bin/xz","s":{"lzcat":"/usr/bin/xzcat","lzcat.1.gz":"/usr/share/man/man1/xzcat.1.gz","lzcmp":"/usr/bin/xzcmp","lzcmp.1.gz":"/usr/share/man/man1/xzcmp.1.gz","lzdiff":"/usr/bin/xzdiff","lzdiff.1.gz":"/usr/share/man/man1/xzdiff.1.gz","lzegrep":"/usr/bin/xzegrep","lzegrep.1.gz":"/usr/share/man/man1/xzegrep.1.gz","lzfgrep":"/usr/bin/xzfgrep","lzfgrep.1.gz":"/usr/share/man/man1/xzfgrep.1.gz","lzgrep":"/usr/bin/xzgrep","lzgrep.1.gz":"/usr/share/man/man1/xzgrep.1.gz","lzless":"/usr/bin/xzless","lzless.1.gz":"/usr/share/man/man1/xzless.1.gz","lzma.1.gz":"/usr/share/man/man1/xz.1.gz","lzmore":"/usr/bin/xzmore","lzmore.1.gz":"/usr/share/man/man1/xzmore.1.gz","unlzma":"/usr/bin/unxz","unlzma.1.gz":"/usr/share/man/man1/unxz.1.gz"},"pr":20}],"l":"/usr/bin/lzma","st":"auto","b":"/usr/bin/xz","v":"/usr/bin/xz"},{"n":"mailx","s":[["Mail","/usr/bin/Mail"],["Mail.1.gz","/usr/share/man/man1/Mail.1.gz"],["mail","/usr/bin/mail"],["mail.1.gz","/usr/share/man/man1/mail.1.gz"],["mailx.1.gz","/usr/share/man/man1/mailx.1.gz"]],"a":[{"p":"/usr/bin/bsd-mailx","s":{"Mail":"/usr/bin/bsd-mailx","Mail.1.gz":"/usr/share/man/man1/bsd-mailx.1.gz","mail":"/usr/bin/bsd-mailx","mail.1.gz":"/usr/share/man/man1/bsd-mailx.1.gz","mailx.1.gz":"/usr/share/man/man1/bsd-mailx.1.gz"},"pr":50}],"l":"/usr/bin/mailx","st":"auto","b":"/usr/bin/bsd-mailx","v":"/usr/bin/bsd-mailx"},{"n":"mt","s":[["mt.1.gz","/usr/share/man/man1/mt.1.gz"]],"a":[{"p":"/usr/bin/mt-gnu","s":{"mt.1.gz":"/usr/share/man/man1/mt-gnu.1.gz"},"pr":10}],"l":"/usr/bin/mt","st":"auto","b":"/usr/bin/mt-gnu","v":"/usr/bin/mt-gnu"},{"n":"nc","s":[["nc.1.gz","/usr/share/man/man1/nc.1.gz"],["netcat","/bin/netcat"],["netcat.1.gz","/usr/share/man/man1/netcat.1.gz"]],"a":[{"p":"/bin/nc.traditional","s":{"nc.1.gz":"/usr/share/man/man1/nc.traditional.1.gz","netcat":"/bin/nc.traditional","netcat.1.gz":"/usr/share/man/man1/nc.traditional.1.gz"},"pr":10}],"l":"/bin/nc","st":"auto","b":"/bin/nc.traditional","v":"/bin/nc.traditional"},{"n":"nethack","s":[],"a":[{"p":"/usr/lib/games/nethack/nethack-console.sh","s":{},"pr":50}],"l":"/usr/games/nethack","st":"auto","b":"/usr/lib/games/nethack/nethack-console.sh","v":"/usr/lib/games/nethack/nethack-console.sh"},{"n":"pager","s":[["pager.1.gz","/usr/share/man/man1/pager.1.gz"]],"a":[{"p":"/bin/more","s":{"pager.1.gz":"/usr/share/man/man1/more.1.gz"},"pr":50},{"p":"/usr/bin/less","s":{"pager.1.gz":"/usr/share/man/man1/less.1.gz"},"pr":77}],"l":"/usr/bin/pager","st":"auto","b":"/usr/bin/less","v":"/usr/bin/less"},{"n":"pico","s":[["pico.1.gz","/usr/share/man/man1/pico.1.gz"]],"a":[{"p":"/bin/nano","s":{"pico.1.gz":"/usr/share/man/man1/nano.1.gz"},"pr":10}],"l":"/usr/bin/pico","st":"auto","b":"/bin/nano","v":"/bin/nano"},{"n":"rmt","s":[["rmt.8.gz","/usr/share/man/man8/rmt.8.gz"]],"a":[{"p":"/usr/sbin/rmt-tar","s":{"rmt.8.gz":"/usr/share/man/man8/rmt-tar.8.gz"},"pr":50}],"l":"/usr/sbin/rmt","st":"auto","b":"/usr/sbin/rmt-tar","v":"/usr/sbin/rmt-tar"},{"n":"rview","s":[],"a":[{"p":"/usr/bin/vim.tiny","s":{},"pr":15}],"l":"/usr/bin/rview","st":"auto","b":"/usr/bin/vim.tiny","v":"/usr/bin/vim.tiny"},{"n":"tcptraceroute","s":[["tcptraceroute.8.gz","/usr/share/man/man8/tcptraceroute.8.gz"]],"a":[{"p":"/usr/sbin/tcptraceroute.db","s":{"tcptraceroute.8.gz":"/usr/share/man/man8/tcptraceroute.db.8.gz"},"pr":100}],"l":"/usr/sbin/tcptraceroute","st":"auto","b":"/usr/sbin/tcptraceroute.db","v":"/usr/sbin/tcptraceroute.db"},{"n":"telnet","s":[["telnet.1.gz","/usr/share/man/man1/telnet.1.gz"]],"a":[{"p":"/usr/bin/inetutils-telnet","s":{"telnet.1.gz":"/usr/share/man/man1/inetutils-telnet.1.gz"},"pr":150}],"l":"/usr/bin/telnet","st":"auto","b":"/usr/bin/inetutils-telnet","v":"/usr/bin/inetutils-telnet"},{"n":"traceproto","s":[["traceproto.1.gz","/usr/share/man/man1/traceproto.1.gz"]],"a":[{"p":"/usr/bin/traceproto.db","s":{"traceproto.1.gz":"/usr/share/man/man1/traceproto.db.1.gz"},"pr":100}],"l":"/usr/bin/traceproto","st":"auto","b":"/usr/bin/traceproto.db","v":"/usr/bin/traceproto.db"},{"n":"traceroute","s":[["traceroute.1.gz","/usr/share/man/man1/traceroute.1.gz"],["traceroute.sbin","/usr/sbin/traceroute"]],"a":[{"p":"/usr/bin/traceroute.db","s":{"traceroute.1.gz":"/usr/share/man/man1/traceroute.db.1.gz","traceroute.sbin":"/usr/bin/traceroute.db"},"pr":100}],"l":"/usr/bin/traceroute","st":"auto","b":"/usr/bin/traceroute.db","v":"/usr/bin/traceroute.db"},{"n":"traceroute6","s":[["traceroute6.1.gz","/usr/share/man/man1/traceroute6.1.gz"]],"a":[{"p":"/usr/bin/traceroute6.db","s":{"traceroute6.1.gz":"/usr/share/man/man1/traceroute6.db.1.gz"},"pr":100}],"l":"/usr/bin/traceroute6","st":"auto","b":"/usr/bin/traceroute6.db","v":"/usr/bin/traceroute6.db"},{"n":"vi","s":[["vi.1.gz","/usr/share/man/man1/vi.1.gz"],["vi.da.1.gz","/usr/share/man/da/man1/vi.1.gz"],["vi.de.1.gz","/usr/share/man/de/man1/vi.1.gz"],["vi.fr.1.gz","/usr/share/man/fr/man1/vi.1.gz"],["vi.it.1.gz","/usr/share/man/it/man1/vi.1.gz"],["vi.ja.1.gz","/usr/share/man/ja/man1/vi.1.gz"],["vi.pl.1.gz","/usr/share/man/pl/man1/vi.1.gz"],["vi.ru.1.gz","/usr/share/man/ru/man1/vi.1.gz"],["vi.tr.1.gz","/usr/share/man/tr/man1/vi.1.gz"]],"a":[{"p":"/usr/bin/vim.tiny","s":{"vi.1.gz":"/usr/share/man/man1/vim.1.gz","vi.da.1.gz":"/usr/share/man/da/man1/vim.1.gz","vi.de.1.gz":"/usr/share/man/de/man1/vim.1.gz","vi.fr.1.gz":"/usr/share/man/fr/man1/vim.1.gz","vi.it.1.gz":"/usr/share/man/it/man1/vim.1.gz","vi.ja.1.gz":"/usr/share/man/ja/man1/vim.1.gz","vi.pl.1.gz":"/usr/share/man/pl/man1/vim.1.gz","vi.ru.1.gz":"/usr/share/man/ru/man1/vim.1.gz","vi.tr.1.gz":"/usr/share/man/tr/man1/vim.1.gz"},"pr":15}],"l":"/usr/bin/vi","st":"auto","b":"/usr/bin/vim.tiny","v":"/usr/bin/vim.tiny"},{"n":"view","s":[["view.1.gz","/usr/share/man/man1/view.1.gz"],["view.da.1.gz","/usr/share/man/da/man1/view.1.gz"],["view.de.1.gz","/usr/share/man/de/man1/view.1.gz"],["view.fr.1.gz","/usr/share/man/fr/man1/view.1.gz"],["view.it.1.gz","/usr/share/man/it/man1/view.1.gz"],["view.ja.1.gz","/usr/share/man/ja/man1/view.1.gz"],["view.pl.1.gz","/usr/share/man/pl/man1/view.1.gz"],["view.ru.1.gz","/usr/share/man/ru/man1/view.1.gz"],["view.tr.1.gz","/usr/share/man/tr/man1/view.1.gz"]],"a":[{"p":"/usr/bin/vim.tiny","s":{"view.1.gz":"/usr/share/man/man1/vim.1.gz","view.da.1.gz":"/usr/share/man/da/man1/vim.1.gz","view.de.1.gz":"/usr/share/man/de/man1/vim.1.gz","view.fr.1.gz":"/usr/share/man/fr/man1/vim.1.gz","view.it.1.gz":"/usr/share/man/it/man1/vim.1.gz","view.ja.1.gz":"/usr/share/man/ja/man1/vim.1.gz","view.pl.1.gz":"/usr/share/man/pl/man1/vim.1.gz","view.ru.1.gz":"/usr/share/man/ru/man1/vim.1.gz","view.tr.1.gz":"/usr/share/man/tr/man1/vim.1.gz"},"pr":15}],"l":"/usr/bin/view","st":"auto","b":"/usr/bin/vim.tiny","v":"/usr/bin/vim.tiny"},{"n":"which","s":[["which.1.gz","/usr/share/man/man1/which.1.gz"],["which.de1.gz","/usr/share/man/de/man1/which.1.gz"],["which.es1.gz","/usr/share/man/es/man1/which.1.gz"],["which.fr1.gz","/usr/share/man/fr/man1/which.1.gz"],["which.it1.gz","/usr/share/man/it/man1/which.1.gz"],["which.ja1.gz","/usr/share/man/ja/man1/which.1.gz"],["which.pl1.gz","/usr/share/man/pl/man1/which.1.gz"],["which.sl1.gz","/usr/share/man/sl/man1/which.1.gz"]],"a":[{"p":"/usr/bin/which.debianutils","s":{"which.1.gz":"/usr/share/man/man1/which.debianutils.1.gz","which.de1.gz":"/usr/share/man/de/man1/which.debianutils.1.gz","which.es1.gz":"/usr/share/man/es/man1/which.debianutils.1.gz","which.fr1.gz":"/usr/share/man/fr/man1/which.debianutils.1.gz","which.it1.gz":"/usr/share/man/it/man1/which.debianutils.1.gz","which.ja1.gz":"/usr/share/man/ja/man1/which.debianutils.1.gz","which.pl1.gz":"/usr/share/man/pl/man1/which.debianutils.1.gz","which.sl1.gz":"/usr/share/man/sl/man1/which.debianutils.1.gz"},"pr":0}],"l":"/usr/bin/which","st":"auto","b":"/usr/bin/which.debianutils","v":"/usr/bin/which.debianutils"},{"n":"zcode-interpreter","s":[["zcode-interpreter-man-gz","/usr/share/man/man6/zcode-interpreter.6.gz"]],"a":[{"p":"/usr/games/frotz-launcher","s":{"zcode-interpreter-man-gz":"/usr/share/man/man6/frotz.6.gz"},"pr":50}],"l":"/usr/games/zcode-interpreter","st":"auto","b":"/usr/games/frotz-launcher","v":"/usr/games/frotz-launcher"}];
function altGroup(n){return ALTS.filter(function(g){return g.n===n})[0]}
function altDisplay(g){
  var L=[g.n+' - '+g.st+' mode','  link best version is '+g.b,'  link currently points to '+g.v,'  link '+g.n+' is '+g.l];
  g.s.forEach(function(s){L.push('  slave '+s[0]+' is '+s[1])});
  g.a.forEach(function(x){L.push(x.p+' - priority '+x.pr);g.s.forEach(function(s){if(P.has(x.s,s[0]))L.push('  slave '+s[0]+': '+x.s[s[0]])})});
  return L;
}
function altQuery(g){
  var L=['Name: '+g.n,'Link: '+g.l];
  if(g.s.length){L.push('Slaves:');g.s.forEach(function(s){L.push(' '+s[0]+' '+s[1])})}
  L.push('Status: '+g.st,'Best: '+g.b,'Value: '+g.v);
  g.a.forEach(function(x){L.push('','Alternative: '+x.p,'Priority: '+x.pr);var S=g.s.filter(function(s){return P.has(x.s,s[0])});if(S.length){L.push('Slaves:');S.forEach(function(s){L.push(' '+s[0]+' '+x.s[s[0]])})}});
  return L;
}
function altNo(n){err('update-alternatives: error: no alternatives for '+n);st(2)}
function altSet(g,path){ /* what --set and --config would do: the guest may not touch /etc/alternatives */
  P.typeLine('update-alternatives: using '+path+' to provide '+g.l+' ('+g.n+') in manual mode');
  if(!isRoot()){err("update-alternatives: error: error creating symbolic link '/etc/alternatives/"+g.n+".dpkg-tmp': Permission denied");st(2);return}
  g.st='manual';g.v=path;
}
function updAlt(a){
  var c=a[0],n=a[1];
  if(c==='--get-selections'){say(ALTS.map(function(g){return g.n.padEnd(30)+' '+g.st.padEnd(8)+' '+g.v}));return}
  if(/^--(display|query|list|config|auto|set)$/.test(c)&&n===undefined){err('update-alternatives: error: --'+c.slice(2)+' needs '+(c==='--set'?'<name> <path>':'<name>'));err('');err("Use 'update-alternatives --help' for program usage information.");st(2);return}
  var g=n!==undefined?altGroup(n):null;
  if(c==='--display'){if(!g){altNo(n);return}say(altDisplay(g));return}
  if(c==='--query'){if(!g){altNo(n);return}say(altQuery(g));return}
  if(c==='--list'){if(!g){altNo(n);return}say(g.a.map(function(x){return x.p}));return}
  if(c==='--set'){if(!g){altNo(n);return}var p=a[2];if(!g.a.some(function(x){return x.p===p})){err("update-alternatives: error: alternative "+p+" for "+n+" not registered; not setting");st(2);return}altSet(g,p);return}
  if(c==='--auto'){if(!g){altNo(n);return}if(g.st==='auto')return;if(!isRoot()){err("update-alternatives: error: error creating symbolic link '/etc/alternatives/"+g.n+".dpkg-tmp': Permission denied");st(2);return}g.st='auto';g.v=g.b;return}
  if(c==='--config'){
    if(!g){altNo(n);return}
    var len=Math.max(15,Math.max.apply(null,g.a.map(function(x){return x.p.length+1}))),R=[]; /* dpkg's own widths */
    function row(mark,i,p,pr,mode){return mark+' '+String(i).padEnd(12)+' '+p.padEnd(len)+' '+(' '+pr).padEnd(10)+' '+mode}
    R.push(g.a.length===1?'There is 1 choice for the alternative '+g.n+' (providing '+g.l+').':'There are '+g.a.length+' choices for the alternative '+g.n+' (providing '+g.l+').','',
      '  '+'Selection'.padEnd(12)+' '+'Path'.padEnd(len)+' '+'Priority'.padEnd(10)+' Status','------------------------------------------------------------');
    var best=g.a.filter(function(x){return x.p===g.b})[0];
    R.push(row(g.st==='auto'?'*':' ',0,g.b,best.pr,'auto mode'));
    g.a.forEach(function(x,i){R.push(row(g.st==='manual'&&g.v===x.p?'*':' ',i+1,x.p,x.pr,'manual mode'))});
    R.push('');say(R);
    P.ask('Press <enter> to keep the current choice[*], or type selection number: ',function(l){
      if(l===null||l===''){return}
      var k=+l;if(!/^\d+$/.test(l)||k>g.a.length){return}
      if(k===0){if(g.st!=='auto'){if(!isRoot()){err("update-alternatives: error: error creating symbolic link '/etc/alternatives/"+g.n+".dpkg-tmp': Permission denied");st(2);return}g.st='auto';g.v=g.b}return}
      altSet(g,g.a[k-1].p);
    });
    return;
  }
  return false;
}

/* ---------- systemd-analyze: a real boot of trixie with the machine's packages, disk and virtual hardware (QEMU, pc, EPYC-Rome, 2 CPUs,
   2 GiB, virtio, UEFI), an ordinary boot after the first: its units, their order and dependencies, as it gave them, with its times
   scaled to this server's (the kernel's 1.311s, as the console shows systemd starting, and 3.208s in userspace: the captured
   userspace times are multiplied by 0.1190). Times in microseconds; CHAIN: what critical-chain gave for each unit, rows of
   [depth, unit, @ time or null, + time or null] ---------- */
var SDK=1311977,SDU=3208100,SDT="graphical.target",SDR=3200242;
var BLAME=[["dev-vda1.device",940715],["exim4.service",772382],["apparmor.service",549643],["systemd-logind.service",385476],["systemd-udev-trigger.service",354405],["networking.service",263095],["wtmpdb-update-boot.service",255238],["keyboard-setup.service",240119],["systemd-journald.service",239167],["user@1001.service",230119],["dev-mqueue.mount",229881],["run-lock.mount",225595],["sys-kernel-debug.mount",223452],["dev-hugepages.mount",222024],["sys-kernel-tracing.mount",217024],["tmp.mount",211428],["ssh.service",197976],["dbus.service",195119],["kmod-static-nodes.service",193333],["modprobe@configfs.service",191666],["modprobe@drm.service",188809],["modprobe@efi_pstore.service",181190],["e2scrub_reap.service",177143],["modprobe@fuse.service",171666],["systemd-fsck-root.service",161071],["systemd-tmpfiles-setup.service",152024],["systemd-binfmt.service",148333],["systemd-timesyncd.service",140476],["sys-fs-fuse-connections.mount",122857],["systemd-remount-fs.service",121428],["systemd-tmpfiles-setup-dev-early.service",121190],["systemd-journal-flush.service",116666],["sys-kernel-config.mount",116190],["systemd-sysctl.service",114523],["systemd-modules-load.service",112619],["systemd-udevd.service",111785],["systemd-udev-load-credentials.service",96785],["console-setup.service",80476],["boot-efi.mount",79642],["systemd-tmpfiles-setup-dev.service",67500],["systemd-random-seed.service",55000],["proc-sys-fs-binfmt_misc.mount",53571],["ifupdown-pre.service",38928],["user-runtime-dir@1001.service",34166],["systemd-user-sessions.service",28333]];
var CHAIN={"apparmor.service":[[0,"apparmor.service",null,549643],[1,"local-fs.target",1546907,null],[2,"boot-efi.mount",1464049,79642],[3,"dev-vda15.device",1460240,null]],"basic.target":[[0,"basic.target",2128098,null],[1,"sockets.target",2118693,null],[2,"systemd-hostnamed.socket",2118455,null],[3,"sysinit.target",2106312,null],[4,"apparmor.service",1553454,549643],[5,"local-fs.target",1546907,null],[6,"boot-efi.mount",1464049,79642],[7,"dev-vda15.device",1460240,null]],"boot-efi.mount":[[0,"boot-efi.mount",null,79642],[1,"dev-vda15.device",1460240,null]],"console-setup.service":[[0,"console-setup.service",null,80476],[1,"local-fs.target",1546907,null],[2,"boot-efi.mount",1464049,79642],[3,"dev-vda15.device",1460240,null]],"cryptsetup.target":[[0,"cryptsetup.target",537143,null],[1,"systemd-ask-password-wall.path",533572,null],[2,"-.mount",500595,null],[3,"-.slice",500119,null]],"dbus.service":[[0,"dbus.service",null,195119],[1,"basic.target",2128098,null],[2,"sockets.target",2118693,null],[3,"systemd-hostnamed.socket",2118455,null],[4,"sysinit.target",2106312,null],[5,"apparmor.service",1553454,549643],[6,"local-fs.target",1546907,null],[7,"boot-efi.mount",1464049,79642],[8,"dev-vda15.device",1460240,null]],"dev-hugepages.mount":[[0,"dev-hugepages.mount",null,222024],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"dev-mqueue.mount":[[0,"dev-mqueue.mount",null,229881],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"dev-vda1.device":[[0,"dev-vda1.device",null,940715]],"e2scrub_reap.service":[[0,"e2scrub_reap.service",null,177143],[1,"basic.target",2128098,null],[2,"sockets.target",2118693,null],[3,"systemd-hostnamed.socket",2118455,null],[4,"sysinit.target",2106312,null],[5,"apparmor.service",1553454,549643],[6,"local-fs.target",1546907,null],[7,"boot-efi.mount",1464049,79642],[8,"dev-vda15.device",1460240,null]],"exim4.service":[[0,"exim4.service",null,772382],[1,"network-online.target",2412979,null],[2,"network.target",2412146,null],[3,"networking.service",2126907,263095],[4,"apparmor.service",1553454,549643],[5,"local-fs.target",1546907,null],[6,"boot-efi.mount",1464049,79642],[7,"dev-vda15.device",1460240,null]],"getty.target":[[0,"getty.target",2489289,null],[1,"serial-getty@ttyS0.service",2487503,null],[2,"systemd-user-sessions.service",2440241,28333],[3,"network.target",2412146,null],[4,"networking.service",2126907,263095],[5,"apparmor.service",1553454,549643],[6,"local-fs.target",1546907,null],[7,"boot-efi.mount",1464049,79642],[8,"dev-vda15.device",1460240,null]],"graphical.target":[[0,"graphical.target",3200242,null],[1,"multi-user.target",3199052,null],[2,"exim4.service",2422979,772382],[3,"network-online.target",2412979,null],[4,"network.target",2412146,null],[5,"networking.service",2126907,263095],[6,"apparmor.service",1553454,549643],[7,"local-fs.target",1546907,null],[8,"boot-efi.mount",1464049,79642],[9,"dev-vda15.device",1460240,null]],"ifupdown-pre.service":[[0,"ifupdown-pre.service",null,38928],[1,"systemd-udev-trigger.service",747024,354405],[2,"systemd-udevd-kernel.socket",548334,null],[3,"system.slice",500834,null],[4,"-.slice",500119,null]],"integritysetup.target":[[0,"integritysetup.target",537619,null]],"keyboard-setup.service":[[0,"keyboard-setup.service",null,240119],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"kmod-static-nodes.service":[[0,"kmod-static-nodes.service",null,193333],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"local-fs-pre.target":[[0,"local-fs-pre.target",1133454,null],[1,"systemd-tmpfiles-setup-dev.service",1059763,67500],[2,"systemd-tmpfiles-setup-dev-early.service",902739,121190],[3,"kmod-static-nodes.service",606310,193333],[4,"systemd-journald.socket",545834,null],[5,"system.slice",500834,null],[6,"-.slice",500119,null]],"local-fs.target":[[0,"local-fs.target",1546907,null],[1,"boot-efi.mount",1464049,79642],[2,"dev-vda15.device",1460240,null]],"modprobe@configfs.service":[[0,"modprobe@configfs.service",null,191666],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"modprobe@drm.service":[[0,"modprobe@drm.service",null,188809],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"modprobe@efi_pstore.service":[[0,"modprobe@efi_pstore.service",null,181190],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"modprobe@fuse.service":[[0,"modprobe@fuse.service",null,171666],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"multi-user.target":[[0,"multi-user.target",3199052,null],[1,"exim4.service",2422979,772382],[2,"network-online.target",2412979,null],[3,"network.target",2412146,null],[4,"networking.service",2126907,263095],[5,"apparmor.service",1553454,549643],[6,"local-fs.target",1546907,null],[7,"boot-efi.mount",1464049,79642],[8,"dev-vda15.device",1460240,null]],"network-online.target":[[0,"network-online.target",2412979,null],[1,"network.target",2412146,null],[2,"networking.service",2126907,263095],[3,"apparmor.service",1553454,549643],[4,"local-fs.target",1546907,null],[5,"boot-efi.mount",1464049,79642],[6,"dev-vda15.device",1460240,null]],"network.target":[[0,"network.target",2412146,null],[1,"networking.service",2126907,263095],[2,"apparmor.service",1553454,549643],[3,"local-fs.target",1546907,null],[4,"boot-efi.mount",1464049,79642],[5,"dev-vda15.device",1460240,null]],"networking.service":[[0,"networking.service",null,263095],[1,"apparmor.service",1553454,549643],[2,"local-fs.target",1546907,null],[3,"boot-efi.mount",1464049,79642],[4,"dev-vda15.device",1460240,null]],"paths.target":[[0,"paths.target",538334,null],[1,"systemd-ask-password-wall.path",533572,null],[2,"-.mount",500595,null],[3,"-.slice",500119,null]],"proc-sys-fs-binfmt_misc.mount":[[0,"proc-sys-fs-binfmt_misc.mount",null,53571],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"remote-fs.target":[[0,"remote-fs.target",538929,null]],"run-lock.mount":[[0,"run-lock.mount",null,225595],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"slices.target":[[0,"slices.target",539405,null],[1,"user.slice",531786,null],[2,"-.slice",500119,null]],"sockets.target":[[0,"sockets.target",2118693,null],[1,"systemd-hostnamed.socket",2118455,null],[2,"sysinit.target",2106312,null],[3,"apparmor.service",1553454,549643],[4,"local-fs.target",1546907,null],[5,"boot-efi.mount",1464049,79642],[6,"dev-vda15.device",1460240,null]],"ssh.service":[[0,"ssh.service",null,197976],[1,"network.target",2412146,null],[2,"networking.service",2126907,263095],[3,"apparmor.service",1553454,549643],[4,"local-fs.target",1546907,null],[5,"boot-efi.mount",1464049,79642],[6,"dev-vda15.device",1460240,null]],"swap.target":[[0,"swap.target",539881,null]],"sys-fs-fuse-connections.mount":[[0,"sys-fs-fuse-connections.mount",null,122857],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"sys-kernel-config.mount":[[0,"sys-kernel-config.mount",null,116190],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"sys-kernel-debug.mount":[[0,"sys-kernel-debug.mount",null,223452],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"sys-kernel-tracing.mount":[[0,"sys-kernel-tracing.mount",null,217024],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"sysinit.target":[[0,"sysinit.target",2106312,null],[1,"apparmor.service",1553454,549643],[2,"local-fs.target",1546907,null],[3,"boot-efi.mount",1464049,79642],[4,"dev-vda15.device",1460240,null]],"systemd-binfmt.service":[[0,"systemd-binfmt.service",null,148333],[1,"proc-sys-fs-binfmt_misc.mount",1657145,53571],[2,"systemd-journald.socket",545834,null],[3,"system.slice",500834,null],[4,"-.slice",500119,null]],"systemd-fsck-root.service":[[0,"systemd-fsck-root.service",null,161071],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"systemd-journal-flush.service":[[0,"systemd-journal-flush.service",null,116666],[1,"systemd-remount-fs.service",867025,121428],[2,"systemd-fsck-root.service",661310,161071],[3,"systemd-journald.socket",545834,null],[4,"system.slice",500834,null],[5,"-.slice",500119,null]],"systemd-journald.service":[[0,"systemd-journald.service",null,239167],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"systemd-logind.service":[[0,"systemd-logind.service",null,385476],[1,"basic.target",2128098,null],[2,"sockets.target",2118693,null],[3,"systemd-hostnamed.socket",2118455,null],[4,"sysinit.target",2106312,null],[5,"apparmor.service",1553454,549643],[6,"local-fs.target",1546907,null],[7,"boot-efi.mount",1464049,79642],[8,"dev-vda15.device",1460240,null]],"systemd-modules-load.service":[[0,"systemd-modules-load.service",null,112619],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"systemd-random-seed.service":[[0,"systemd-random-seed.service",null,55000],[1,"systemd-remount-fs.service",867025,121428],[2,"systemd-fsck-root.service",661310,161071],[3,"systemd-journald.socket",545834,null],[4,"system.slice",500834,null],[5,"-.slice",500119,null]],"systemd-remount-fs.service":[[0,"systemd-remount-fs.service",null,121428],[1,"systemd-fsck-root.service",661310,161071],[2,"systemd-journald.socket",545834,null],[3,"system.slice",500834,null],[4,"-.slice",500119,null]],"systemd-sysctl.service":[[0,"systemd-sysctl.service",null,114523],[1,"systemd-modules-load.service",713334,112619],[2,"systemd-journald.socket",545834,null],[3,"system.slice",500834,null],[4,"-.slice",500119,null]],"systemd-timesyncd.service":[[0,"systemd-timesyncd.service",null,140476],[1,"systemd-remount-fs.service",867025,121428],[2,"systemd-fsck-root.service",661310,161071],[3,"systemd-journald.socket",545834,null],[4,"system.slice",500834,null],[5,"-.slice",500119,null]],"systemd-tmpfiles-setup-dev-early.service":[[0,"systemd-tmpfiles-setup-dev-early.service",null,121190],[1,"kmod-static-nodes.service",606310,193333],[2,"systemd-journald.socket",545834,null],[3,"system.slice",500834,null],[4,"-.slice",500119,null]],"systemd-tmpfiles-setup-dev.service":[[0,"systemd-tmpfiles-setup-dev.service",null,67500],[1,"systemd-tmpfiles-setup-dev-early.service",902739,121190],[2,"kmod-static-nodes.service",606310,193333],[3,"systemd-journald.socket",545834,null],[4,"system.slice",500834,null],[5,"-.slice",500119,null]],"systemd-tmpfiles-setup.service":[[0,"systemd-tmpfiles-setup.service",null,152024],[1,"local-fs.target",1546907,null],[2,"boot-efi.mount",1464049,79642],[3,"dev-vda15.device",1460240,null]],"systemd-udev-load-credentials.service":[[0,"systemd-udev-load-credentials.service",null,96785],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"systemd-udev-trigger.service":[[0,"systemd-udev-trigger.service",null,354405],[1,"systemd-udevd-kernel.socket",548334,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"systemd-udevd.service":[[0,"systemd-udevd.service",null,111785],[1,"systemd-tmpfiles-setup-dev.service",1059763,67500],[2,"systemd-tmpfiles-setup-dev-early.service",902739,121190],[3,"kmod-static-nodes.service",606310,193333],[4,"systemd-journald.socket",545834,null],[5,"system.slice",500834,null],[6,"-.slice",500119,null]],"systemd-user-sessions.service":[[0,"systemd-user-sessions.service",null,28333],[1,"network.target",2412146,null],[2,"networking.service",2126907,263095],[3,"apparmor.service",1553454,549643],[4,"local-fs.target",1546907,null],[5,"boot-efi.mount",1464049,79642],[6,"dev-vda15.device",1460240,null]],"time-set.target":[[0,"time-set.target",1196906,null],[1,"systemd-timesyncd.service",1053096,140476],[2,"systemd-remount-fs.service",867025,121428],[3,"systemd-fsck-root.service",661310,161071],[4,"systemd-journald.socket",545834,null],[5,"system.slice",500834,null],[6,"-.slice",500119,null]],"timers.target":[[0,"timers.target",2112384,null],[1,"systemd-tmpfiles-clean.timer",2112145,null],[2,"sysinit.target",2106312,null],[3,"apparmor.service",1553454,549643],[4,"local-fs.target",1546907,null],[5,"boot-efi.mount",1464049,79642],[6,"dev-vda15.device",1460240,null]],"tmp.mount":[[0,"tmp.mount",null,211428],[1,"systemd-journald.socket",545834,null],[2,"system.slice",500834,null],[3,"-.slice",500119,null]],"user-runtime-dir@1001.service":[[0,"user-runtime-dir@1001.service",null,34166],[1,"systemd-logind.service",2229765,385476],[2,"basic.target",2128098,null],[3,"sockets.target",2118693,null],[4,"systemd-hostnamed.socket",2118455,null],[5,"sysinit.target",2106312,null],[6,"apparmor.service",1553454,549643],[7,"local-fs.target",1546907,null],[8,"boot-efi.mount",1464049,79642],[9,"dev-vda15.device",1460240,null]],"user@1001.service":[[0,"user@1001.service",null,230119],[1,"systemd-logind.service",2229765,385476],[2,"basic.target",2128098,null],[3,"sockets.target",2118693,null],[4,"systemd-hostnamed.socket",2118455,null],[5,"sysinit.target",2106312,null],[6,"apparmor.service",1553454,549643],[7,"local-fs.target",1546907,null],[8,"boot-efi.mount",1464049,79642],[9,"dev-vda15.device",1460240,null]],"veritysetup.target":[[0,"veritysetup.target",540596,null]],"wtmpdb-update-boot.service":[[0,"wtmpdb-update-boot.service",null,255238],[1,"dbus.socket",2113098,null],[2,"sysinit.target",2106312,null],[3,"apparmor.service",1553454,549643],[4,"local-fs.target",1546907,null],[5,"boot-efi.mount",1464049,79642],[6,"dev-vda15.device",1460240,null]]};
function span(u){ /* format_timespan() to the millisecond: truncated, and a whole second without its decimals */
  if(u>=1e6){var a=Math.floor(u/1e6),b=u%1e6;return b?a+'.'+String(Math.floor(b/1000)).padStart(3,'0')+'s':a+'s'}
  return Math.floor(u/1000)+'ms';
}
D.sdTimeLines=function(){return ['Startup finished in '+span(SDK)+' (kernel) + '+span(SDU)+' (userspace) = '+span(SDK+SDU)+' ',SDT+' reached after '+span(SDR)+' in userspace.']};
function sdAnalyze(a){
  var dd=a.indexOf('--'),W=(dd<0?a:a.slice(0,dd)).filter(function(x){return x.charAt(0)!=='-'}).concat(dd<0?[]:a.slice(dd+1)),c=W[0]||'time'; /* after --, words all (dump -- -.mount: g3-deb/real/vm.txt a07) */
  if(P.has(SDV,c)&&(W.length>SDV[c][1]||W.length<SDV[c][0])){D.sdErr(W.length<SDV[c][0]?'Too few arguments.':'Too many arguments.');st(1);return} /* dispatch_verb() first (g2-deb/real/vm1.txt u174, u175) */
  if(c==='time'){say(['Startup finished in '+span(SDK)+' (kernel) + '+span(SDU)+' (userspace) = '+span(SDK+SDU)+' ',SDT+' reached after '+span(SDR)+' in userspace.']);return}
  if(c==='blame'){var w=Math.max.apply(null,BLAME.map(function(b){return span(b[1]).length}));say(BLAME.map(function(b){return span(b[1]).padStart(w)+' '+b[0]}));return}
  if(c==='critical-chain'){
    var U=W.slice(1),L=['The time when unit became active or started is printed after the "@" character.','The time the unit took to start is printed after the "+" character.',''];
    if(!U.length)U=[SDT];
    for(var i=0;i<U.length;i++){
      var R=P.has(CHAIN,U[i])?CHAIN[U[i]]:null; /* P.has: a unit called constructor is not Object's */
      if(!R){if(/\.(service|target|socket|mount|slice|device|timer|path|scope|swap|automount)$/.test(U[i]))continue;say(L);D.sdErr('Failed to get ID: Unit name '+U[i]+' is neither a valid invocation ID nor unit name.');st(0);return} /* g2-deb/real/vm1.txt u173 */
      R.forEach(function(x){L.push((x[0]?'  '.repeat(x[0]-1)+'\u2514\u2500':'')+x[1]+(x[2]!==null?' @'+span(x[2]):'')+(x[3]!==null?' +'+span(x[3]):''))});
    }
    say(L);return;
  }
  return sdVerbs(c,W.slice(1),a);
}
/* systemd-analyze's other verbs (analyze.c's table: the words each takes), as the guest gets them on this server (real trixie, booted:
   g2-deb/real/vm1.txt u117-u182, g1-deb/real/vm1.txt s90-s94). Errors in bold on the terminal; the tables' headings underlined there */
var SDV={help:[0,1/0],time:[0,1],blame:[0,1],'critical-chain':[0,1/0],plot:[0,1],dot:[0,1/0],'log-level':[0,2],'log-target':[0,2],'set-log-level':[2,2],'get-log-level':[0,1],
  'set-log-target':[2,2],'get-log-target':[0,1],'service-watchdogs':[0,2],dump:[0,1/0],'cat-config':[2,1/0],'unit-files':[0,1/0],'unit-paths':[1,1],'exit-status':[0,1/0],
  'syscall-filter':[0,1/0],capability:[0,1/0],filesystems:[0,1/0],condition:[0,1/0],'compare-versions':[3,4],verify:[2,1/0],calendar:[2,1/0],timestamp:[2,1/0],timespan:[2,1/0],
  security:[0,1/0],'inspect-elf':[2,1/0],malloc:[0,1/0],fdstore:[2,1/0],'image-policy':[2,2],'has-tpm2':[0,1],pcrs:[0,1/0],srk:[0,1],architectures:[0,1/0],smbios11:[0,1]};
var EXITS='SUCCESS 0 libc|FAILURE 1 libc|INVALIDARGUMENT 2 LSB|NOTIMPLEMENTED 3 LSB|NOPERMISSION 4 LSB|NOTINSTALLED 5 LSB|NOTCONFIGURED 6 LSB|NOTRUNNING 7 LSB|USAGE 64 BSD|DATAERR 65 BSD|NOINPUT 66 BSD|NOUSER 67 BSD|NOHOST 68 BSD|UNAVAILABLE 69 BSD|SOFTWARE 70 BSD|OSERR 71 BSD|OSFILE 72 BSD|CANTCREAT 73 BSD|IOERR 74 BSD|TEMPFAIL 75 BSD|PROTOCOL 76 BSD|NOPERM 77 BSD|CONFIG 78 BSD|CHDIR 200 systemd|NICE 201 systemd|FDS 202 systemd|EXEC 203 systemd|MEMORY 204 systemd|LIMITS 205 systemd|OOM_ADJUST 206 systemd|SIGNAL_MASK 207 systemd|STDIN 208 systemd|STDOUT 209 systemd|CHROOT 210 systemd|IOPRIO 211 systemd|TIMERSLACK 212 systemd|SECUREBITS 213 systemd|SETSCHEDULER 214 systemd|CPUAFFINITY 215 systemd|GROUP 216 systemd|USER 217 systemd|CAPABILITIES 218 systemd|CGROUP 219 systemd|SETSID 220 systemd|CONFIRM 221 systemd|STDERR 222 systemd|PAM 224 systemd|NETWORK 225 systemd|NAMESPACE 226 systemd|NO_NEW_PRIVILEGES 227 systemd|SECCOMP 228 systemd|SELINUX_CONTEXT 229 systemd|PERSONALITY 230 systemd|APPARMOR 231 systemd|ADDRESS_FAMILIES 232 systemd|RUNTIME_DIRECTORY 233 systemd|CHOWN 235 systemd|SMACK_PROCESS_LABEL 236 systemd|KEYRING 237 systemd|STATE_DIRECTORY 238 systemd|CACHE_DIRECTORY 239 systemd|LOGS_DIRECTORY 240 systemd|CONFIGURATION_DIRECTORY 241 systemd|NUMA_POLICY 242 systemd|CREDENTIALS 243 systemd|BPF 244 systemd|KSM 245 systemd|EXCEPTION 255 systemd'.split('|').map(function(x){return x.split(' ')});
var CAPS='cap_chown cap_dac_override cap_dac_read_search cap_fowner cap_fsetid cap_kill cap_setgid cap_setuid cap_setpcap cap_linux_immutable cap_net_bind_service cap_net_broadcast cap_net_admin cap_net_raw cap_ipc_lock cap_ipc_owner cap_sys_module cap_sys_rawio cap_sys_chroot cap_sys_ptrace cap_sys_pacct cap_sys_admin cap_sys_boot cap_sys_nice cap_sys_resource cap_sys_time cap_sys_tty_config cap_mknod cap_lease cap_audit_write cap_audit_control cap_setfcap cap_mac_override cap_mac_admin cap_syslog cap_wake_alarm cap_block_suspend cap_audit_read cap_perfmon cap_bpf cap_checkpoint_restore'.split(' ');
var USEC={us:1,usec:1,'\u00b5s':1,'\u03bcs':1,ms:1e3,msec:1e3,s:1e6,sec:1e6,second:1e6,seconds:1e6,'':1e6,m:6e7,min:6e7,minute:6e7,minutes:6e7,h:36e8,hr:36e8,hour:36e8,hours:36e8,
  d:864e8,day:864e8,days:864e8,w:6048e8,week:6048e8,weeks:6048e8,M:26298e8,month:26298e8,months:26298e8,y:315576e8,year:315576e8,years:315576e8};
function tspan(x){ /* parse_time(): a number and a unit, again and again; null if it is not one */
  var r=/\s*(\d+(?:\.\d+)?)\s*([a-zA-Z\u00b5\u03bc]*)/y,t=0,m,i=0,n=0;x=String(x).trim();if(!x)return null;
  while(i<x.length){r.lastIndex=i;m=r.exec(x);if(!m||!P.has(USEC,m[2]))return null;t+=Math.round(parseFloat(m[1])*USEC[m[2]]);i=r.lastIndex;n++;while(x.charAt(i)===' ')i++}
  return n?t:null;
}
function fspan(t){ /* format_timespan() to the microsecond */
  if(!t)return '0';
  var U=[['y',315576e8],['month',26298e8],['w',6048e8],['d',864e8],['h',36e8],['min',6e7],['s',1e6],['ms',1e3],['us',1]],o=[];
  for(var i=0;i<U.length&&t>0;i++){if(t<U[i][1])continue;
    if(U[i][0]==='s'&&t%1e6&&t<6e7){o.push(Math.floor(t/1e6)+'.'+String(t%1e6).padStart(6,'0').replace(/0+$/,'')+'s');t=0;break}
    o.push(Math.floor(t/U[i][1])+U[i][0]);t%=U[i][1]}
  return o.join(' ');
}
function frel(ms){ /* format_timestamp_relative(): how far from now, " ago" or " left" */
  var d=Math.abs(ms)*1000,s=ms<=0?' ago':' left',Y=315576e8,MO=26298e8,W=6048e8,DY=864e8,H=36e8,MI=6e7,F=Math.floor;
  if(d>=Y)return F(d/Y)+(F(d/Y)===1?' year ':' years ')+F(d%Y/MO)+(F(d%Y/MO)===1?' month':' months')+s;
  if(d>=MO)return F(d/MO)+(F(d/MO)===1?' month ':' months ')+F(d%MO/DY)+(F(d%MO/DY)===1?' day':' days')+s;
  if(d>=W)return F(d/W)+(F(d/W)===1?' week ':' weeks ')+F(d%W/DY)+(F(d%W/DY)===1?' day':' days')+s;
  if(d>=2*DY)return F(d/DY)+' days'+s;if(d>=25*H)return '1 day '+F((d-DY)/H)+'h'+s;if(d>=6*H)return F(d/H)+'h'+s;
  if(d>=H)return F(d/H)+'h '+F(d%H/MI)+'min'+s;if(d>=5*MI)return F(d/MI)+'min'+s;if(d>=MI)return F(d/MI)+'min '+F(d%MI/1e6)+'s'+s;
  if(d>=1e6)return F(d/1e6)+'s'+s;if(d>=1e3)return F(d/1e3)+'ms'+s;return d>0?F(d)+'us'+s:'now';
}
D.sdRel=frel;
var DOWS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function calParse(x){ /* a calendar event as systemd.time(7) writes it (weekdays, date, time; lists, ranges a..b, *), or the shorthands */
  var S={minutely:'*-*-* *:*:00',hourly:'*-*-* *:00:00',daily:'*-*-* 00:00:00',weekly:'Mon *-*-* 00:00:00',monthly:'*-*-01 00:00:00',yearly:'*-01-01 00:00:00',annually:'*-01-01 00:00:00',
    quarterly:'*-01,04,07,10-01 00:00:00',semiannually:'*-01,07-01 00:00:00'}[x.trim()];
  var w=(S||x).trim().split(/\s+/),o={dow:null},dow,dt=null,tm=null;
  if(w.length&&/^[A-Za-z]/.test(w[0])){dow=w.shift();o.dow=[];var ok=dow.split(',').every(function(p){var r=p.split('..').map(function(d){return DOWS.map(function(n){return n.toLowerCase()}).indexOf(d.slice(0,3).toLowerCase())});
    if(r.some(function(i){return i<0})||r.length>2)return false;for(var i=r[0];;i=(i+1)%7){if(o.dow.indexOf(i)<0)o.dow.push(i);if(i===r[r.length-1])break}return true});if(!ok)return null}
  w.forEach(function(p){if(p.indexOf('-')>0&&dt===null)dt=p;else if(p.indexOf(':')>0&&tm===null)tm=p;else dt=tm=false});
  if(dt===false||!w.length&&!dow)return null;
  function list(v,lo,hi){if(v==='*')return null;var L=[];if(!v.split(',').every(function(p){var m=/^(\d+)(?:\.\.(\d+))?$/.exec(p);if(!m)return false;for(var i=+m[1];i<=+(m[2]||m[1]);i++){if(i<lo||i>hi)return false;L.push(i)}return true}))return undefined;return L.sort(function(a,b){return a-b})}
  var D3=(dt||'*-*-*').split('-');if(D3.length===2)D3.unshift('*');if(D3.length!==3)return null;
  var T3=(tm||'00:00:00').split(':');if(T3.length===2)T3.push('00');if(T3.length!==3)return null;
  o.y=list(D3[0],1970,2199);o.mo=list(D3[1],1,12);o.d=list(D3[2],1,31);o.h=list(T3[0],0,23);o.mi=list(T3[1],0,59);o.s=list(T3[2],0,59);
  if([o.y,o.mo,o.d,o.h,o.mi,o.s].some(function(v){return v===undefined}))return null;
  function fmt(v,n){return v?v.map(function(i){return String(i).padStart(n,'0')}).join(','):'*'}
  o.norm=(o.dow?(dow.split(',').map(function(p){return p.split('..').map(function(d){return DOWS[DOWS.map(function(n){return n.toLowerCase()}).indexOf(d.slice(0,3).toLowerCase())]}).join('..')}).join(',')+' '):'')+
    fmt(o.y,4)+'-'+fmt(o.mo,2)+'-'+fmt(o.d,2)+' '+fmt(o.h,2)+':'+fmt(o.mi,2)+':'+fmt(o.s,2);
  return o;
}
function calNext(o,from){ /* the first time after from (a Date) that the event matches; null within four years if none */
  var d=new Date(from.getTime()+1000);d.setMilliseconds(0);
  function ok(v,x){return !v||v.indexOf(x)>=0}
  for(var k=0;k<1461;k++){var day=new Date(d.getFullYear(),d.getMonth(),d.getDate()+k);
    if(!ok(o.y,day.getFullYear())||!ok(o.mo,day.getMonth()+1)||!ok(o.d,day.getDate())||o.dow&&o.dow.indexOf(day.getDay())<0)continue;
    for(var h=0;h<24;h++){if(!ok(o.h,h))continue;for(var mi=0;mi<60;mi++){if(!ok(o.mi,mi))continue;for(var s=0;s<60;s++){if(!ok(o.s,s))continue;
      var t=new Date(day.getFullYear(),day.getMonth(),day.getDate(),h,mi,s);if(t>=d)return t}}}}
  return null;
}
D.sdCal=function(x){return calParse(x)};D.sdCalNext=calNext;
function stampParse(x){ /* parse_timestamp() for the forms a visitor is likely to give; null if not one */
  var n=P.now(),m,t;x=x.trim();
  if(x==='now')return new Date(n.getTime()-1);
  if(x==='today'||x==='yesterday'||x==='tomorrow'){t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+(x==='today'?0:x==='tomorrow'?1:-1));return t}
  if((m=/^@(\d+)$/.exec(x)))return new Date(+m[1]*1000);
  if((m=/^([+-])(.+)$/.exec(x))&&tspan(m[2])!==null)return new Date(n.getTime()+(m[1]==='-'?-1:1)*tspan(m[2])/1000);
  if((m=/^(.+) (ago|left)$/.exec(x))&&tspan(m[1])!==null)return new Date(n.getTime()+(m[2]==='ago'?-1:1)*tspan(m[1])/1000);
  if((m=/^(?:(\d{4})-(\d\d)-(\d\d))?(?: ?(\d\d):(\d\d)(?::(\d\d))?)?$/.exec(x))&&(m[1]||m[4])){
    t=m[1]?new Date(+m[1],m[2]-1,+m[3]):new Date(n.getFullYear(),n.getMonth(),n.getDate());if(m[4])t.setHours(+m[4],+m[5],+(m[6]||0));return isNaN(t)?null:t}
  return null;
}
function tbl(H,R,right){ /* a table of systemd's: each column as wide as its widest cell, the heading underlined on the terminal */
  var W=H.map(function(h,i){return Math.max(h.length,Math.max.apply(null,R.map(function(r){return String(r[i]).length}).concat(0)))});
  function row(r){return r.map(function(c,i){c=String(c);return right[i]?c.padStart(W[i]):i<r.length-1?c.padEnd(W[i]):c}).join(' ')}
  var h=H.map(function(c,i){return right[i]?c.padStart(W[i]):c.padEnd(W[i])}).join(' ');
  return [D.sdTty()?'\u00054'+h+'\u0005z':h.replace(/ +$/,'')].concat(R.map(row));
}
function sdVerbs(c,A,a){
  var V=P.has(SDV,c)?SDV[c]:null,bad=function(t){D.sdErr(t);st(1)}; /* P.has: toString is an unknown verb, not Object's */
  if(!V){D.unknownVerb(c,Object.keys(SDV));return}
  var now=P.now(),tty=D.sdTty(),B=function(x){return tty?'\u00051'+x+'\u0005z':x};
  if(c==='help'){P.queue(function(){if(!D.helpText)return P.load(['helps.js'])});P.queue(function(){if(D.helpText)D.helpText('systemd-analyze','h')});return}
  if((c==='verify'||c==='security')&&!D.sdKnown){P.queue(function(){return P.load(['sdunits.js'])});P.queue(function(){if(D.sdKnown&&sdVerbs(c,A,a)===false)D.progFirst('systemd-analyze',a)});return} /* the unit files */
  if(c==='verify'){var nf=A.filter(function(u){return !/\.(service|socket|target|device|mount|automount|swap|timer|path|slice|scope)$/.test(u)})[0];
    if(nf!==undefined){bad('Failed to prepare filename '+nf+': Invalid argument');return}
    var miss=A.filter(function(u){return !D.sdKnown(u)})[0];if(miss){bad('Unit '+miss+' not found.');return}st(0);return}
  if(c==='calendar'){var L=[];
    for(var i=0;i<A.length;i++){var o=calParse(A[i]);if(!o){bad("Failed to parse calendar specification '"+A[i]+"': Invalid argument");return}
      var nx=calNext(o,now);if(i)L.push('');L.push('  Original form: '+A[i],'Normalized form: '+o.norm);
      if(nx)L.push('    Next elapse: '+B(D.sdStamp(nx)),'       From now: '+frel(nx-now));else L.push('    Next elapse: never')}
    say(L);st(0);return}
  if(c==='timespan'){var L2=[];
    for(var j=0;j<A.length;j++){var us=tspan(A[j]);if(us===null){bad("Failed to parse time span '"+A[j]+"': Invalid argument");return}
      var hu=fspan(us),wd=Math.max(hu.length,String(us).length);if(j)L2.push('');L2.push('Original: '+A[j],'      \u03bcs: '+us,'   Human: '+B(hu.padEnd(wd)))}
    say(L2);st(0);return}
  if(c==='timestamp'){var L3=[];
    for(var k=0;k<A.length;k++){var ts=stampParse(A[k]);if(!ts){bad('Failed to parse "'+A[k]+'": Invalid argument');return}
      if(k)L3.push('');L3.push('  Original form: '+A[k],'Normalized form: '+B(D.sdStamp(ts)),'   UNIX seconds: @'+(A[k]==='now'?(ts.getTime()/1000).toFixed(6):Math.floor(ts.getTime()/1000)),'       From now: '+frel(ts-now))}
    say(L3);st(0);return}
  if(c==='unit-paths'){say(['/etc/systemd/system.control','/run/systemd/system.control','/run/systemd/transient','/run/systemd/generator.early','/etc/systemd/system','/etc/systemd/system.attached',
    '/run/systemd/system','/run/systemd/system.attached','/run/systemd/generator','/usr/local/lib/systemd/system','/usr/lib/systemd/system','/run/systemd/generator.late']);st(0);return}
  if(/^(get-|set-)?log-(level|target)$/.test(c)){var lv=/level/.test(c);
    if(A.length){if(lv&&!/^(emerg|alert|crit|err|warning|notice|info|debug|[0-7])$/.test(A[0])){bad('"'+A[0]+'" is not a valid log level.');return}
      bad('Failed to set log '+(lv?'level':'target')+' of org.freedesktop.systemd1 to '+A[0]+': Access denied');return}
    say([lv?'info':'journal-or-kmsg']);st(0);return}
  if(c==='service-watchdogs'){if(A.length){if(!/^(1|yes|y|true|t|on|0|no|n|false|f|off)$/i.test(A[0])){bad('Failed to parse service-watchdogs argument: Invalid argument');return}
    bad('Failed to set service-watchdog state: Access denied');return}say(['yes']);st(0);return}
  if(c==='exit-status'){var R=A.length?[]:EXITS;
    for(var e=0;e<A.length;e++){var x=EXITS.filter(function(r){return r[0]===A[e].toUpperCase()||r[1]===A[e]})[0];if(!x){bad('Invalid exit status "'+A[e]+'".');return}R.push(x)}
    say(tbl(['NAME','STATUS','CLASS'],R,[0,1,0]));st(0);return}
  if(c==='capability'){var C2=[];
    for(var q=0;q<A.length;q++){var ci=/^\d+$/.test(A[q])?+A[q]:CAPS.indexOf(A[q].toLowerCase());if(ci<0||ci>=CAPS.length){bad('Capability "'+A[q]+'" not known.');return}C2.push([CAPS[ci],ci])}
    say(tbl(['NAME','NUMBER'],A.length?C2:CAPS.map(function(n,i){return [n,i]}),[0,1]));st(0);return}
  if(c==='condition'){if(!A.length){bad('Too few arguments for condition');return}
    var okAll=true,LL=[];
    for(var z=0;z<A.length;z++){var cm=/^(Condition|Assert)(PathExists|PathIsDirectory|PathIsSymbolicLink|FileNotEmpty|FileIsExecutable|DirectoryNotEmpty|Virtualization|Host|Architecture)=(!?)(.*)$/.exec(A[z]);
      if(!cm){bad('Cannot parse "'+A[z]+'".');return}
      var v=cm[4],f=cm[2]==='Host'?null:P.find(v),r0;
      r0=cm[2]==='PathExists'?!!f:cm[2]==='PathIsDirectory'?!!f&&f.type==='d':cm[2]==='PathIsSymbolicLink'?!!f&&f.type==='l':cm[2]==='FileNotEmpty'?!!f&&f.type!=='d'&&(P.text(f)||[]).join('').length>0:
        cm[2]==='FileIsExecutable'?!!f&&f.type!=='d'&&/x/.test(f.mode||'x'):cm[2]==='DirectoryNotEmpty'?!!f&&f.type==='d'&&Object.keys(f.kids||{}).length>0:
        cm[2]==='Virtualization'?/^(yes|true|1|vm|kvm)$/.test(v):cm[2]==='Host'?v===P.st.hostname:/^(x86-64|native)$/.test(v);
      if(cm[3])r0=!r0;if(!r0)okAll=false;LL.push('test.service: '+A[z]+' '+(r0?'succeeded':'failed')+'.')}
    LL.forEach(function(l){P.typeLine(l,'err')});P.typeLine(B('Conditions '+(okAll?'succeeded':'failed')+'.'),'err');st(okAll?0:1);return}
  if(c==='compare-versions'){var cmp=vcmp(A[0],A[1]);
    if(A.length===2){say([(A[0]||"''")+' '+(cmp<0?'<':cmp>0?'>':'==')+' '+(A[1]||"''")]);st(cmp<0?12:cmp>0?11:0);return}
    var OPS={lt:'<',le:'<=',eq:'==',ne:'!=',ge:'>=',gt:'>','<':'<','<=':'<=','==':'==','!=':'!=','>=':'>=','>':'>'},op=P.has(OPS,A[1])?OPS[A[1]]:null;if(!op){bad('Unknown operator "'+A[1]+'".');return}
    cmp=vcmp(A[0],A[2]);st({'<':cmp<0,'<=':cmp<=0,'==':cmp===0,'!=':cmp!==0,'>=':cmp>=0,'>':cmp>0}[op]?0:1);return}
  if(c==='malloc'){bad("Failed to call GetMallocInfo on 'org.freedesktop.systemd1': Access denied");return}
  if(c==='fdstore'){bad('Failed to call DumpUnitFileDescriptorStore: Access denied');return}
  if(c==='srk'){bad('TPM device not usable as it does not support the required functionality (AES-128-CFB missing?).');return}
  if(c==='image-policy'){if(!/^([a-z-]+=[a-z+]+(:[a-z-]+=[a-z+]+)*|[*~=+-])$/.test(A[0])){bad("Failed to parse image policy '"+A[0]+"': Invalid argument");return}return false}
  if(c==='smbios11'){P.typeLine('No SMBIOS Type #11 strings passed.','err');st(0);return}
  if(c==='inspect-elf'){var pth=P.norm(A[0]).replace(/^\/(bin|sbin|lib)\//,'/usr/$1/');bad('Parsing "'+pth+'" as ELF object failed: Operation not supported');return}
  if(/^(dump|unit-files|security|dot|plot|syscall-filter|filesystems|architectures|has-tpm2|pcrs)$/.test(c)){ /* the long outputs, captured: sdanalyze.js */
    P.queue(function(){if(!D.sdBig)return P.load(['sdunits.js','sdanalyze.js'])});
    P.queue(function(){if(!D.sdBig||D.sdBig(c,A,a)===false)D.progFirst('systemd-analyze',a)});return}
  return false;
}
function vcmp(a,b){ /* strverscmp_improved(), for the usual version strings: numbers as numbers, ~ before anything, letters after numbers */
  var x=String(a).match(/~|\d+|[A-Za-z]+|[^~\dA-Za-z]+/g)||[],y=String(b).match(/~|\d+|[A-Za-z]+|[^~\dA-Za-z]+/g)||[];
  x=x.filter(function(s){return /^(~|\d+|[A-Za-z]+)$/.test(s)});y=y.filter(function(s){return /^(~|\d+|[A-Za-z]+)$/.test(s)});
  for(var i=0;i<Math.max(x.length,y.length);i++){var p=x[i],q=y[i];
    if(p===undefined)return q==='~'?1:-1;if(q===undefined)return p==='~'?-1:1;
    if(p==='~'||q==='~'){if(p!==q)return p==='~'?-1:1;continue}
    var pn=/^\d/.test(p),qn=/^\d/.test(q);
    if(pn&&qn){var d=parseInt(p,10)-parseInt(q,10);if(d)return d<0?-1:1;continue}
    if(pn!==qn)return pn?1:-1;
    if(p!==q)return p<q?-1:1}
  return 0;
}

/* ---------- ssh-keygen: keys in OpenSSH's own file format (openssh-key-v1), their fingerprints and randomart ---------- */
var SK_USAGE='usage: ssh-keygen [-q] [-a rounds] [-b bits] [-C comment] [-f output_keyfile]\n                  [-m format] [-N new_passphrase] [-O option]\n                  [-t dsa | ecdsa | ecdsa-sk | ed25519 | ed25519-sk | rsa]\n                  [-w provider] [-Z cipher]\n       ssh-keygen -p [-a rounds] [-f keyfile] [-m format] [-N new_passphrase]\n                   [-P old_passphrase] [-Z cipher]\n       ssh-keygen -i [-f input_keyfile] [-m key_format]\n       ssh-keygen -e [-f input_keyfile] [-m key_format]\n       ssh-keygen -y [-f input_keyfile]\n       ssh-keygen -c [-a rounds] [-C comment] [-f keyfile] [-P passphrase]\n       ssh-keygen -l [-v] [-E fingerprint_hash] [-f input_keyfile]\n       ssh-keygen -B [-f input_keyfile]\n       ssh-keygen -D pkcs11\n       ssh-keygen -F hostname [-lv] [-f known_hosts_file]\n       ssh-keygen -H [-f known_hosts_file]\n       ssh-keygen -K [-a rounds] [-w provider]\n       ssh-keygen -R hostname [-f known_hosts_file]\n       ssh-keygen -r hostname [-g] [-f input_keyfile]\n       ssh-keygen -M generate [-O option] output_file\n       ssh-keygen -M screen [-f input_file] [-O option] output_file\n       ssh-keygen -I certificate_identity -s ca_key [-hU] [-D pkcs11_provider]\n                  [-n principals] [-O option] [-V validity_interval]\n                  [-z serial_number] file ...\n       ssh-keygen -L [-f input_keyfile]\n       ssh-keygen -A [-a rounds] [-f prefix_path]\n       ssh-keygen -k -f krl_file [-u] [-s ca_public] [-z version_number]\n                  file ...\n       ssh-keygen -Q [-l] -f krl_file [file ...]\n       ssh-keygen -Y find-principals -s signature_file -f allowed_signers_file\n       ssh-keygen -Y match-principals -I signer_identity -f allowed_signers_file\n       ssh-keygen -Y check-novalidate -n namespace -s signature_file\n       ssh-keygen -Y sign -f key_file -n namespace file [-O option] ...\n       ssh-keygen -Y verify -f allowed_signers_file -I signer_identity\n                  -n namespace -s signature_file [-r krl_file] [-O option]';
var PASS={}; /* the passphrase of each encrypted key this terminal wrote, by the file's text */
function u32(n){return new Uint8Array([n>>>24&255,n>>>16&255,n>>>8&255,n&255])}
function sstr(x){var u=typeof x==='string'?TE.encode(x):x;return concat([u32(u.length),u])}
function mpint(u){var i=0;while(i<u.length-1&&!u[i])i++;u=u.subarray(i);return sstr(u[0]&0x80?concat([new Uint8Array([0]),u]):u)}
function Rd(u){this.u=u;this.i=0}
Rd.prototype.int=function(){var u=this.u,i=this.i;if(i+4>u.length)throw 'short';this.i+=4;return (u[i]<<24|u[i+1]<<16|u[i+2]<<8|u[i+3])>>>0};
Rd.prototype.str=function(){var n=this.int();if(this.i+n>this.u.length)throw 'short';var s=this.u.subarray(this.i,this.i+n);this.i+=n;return s};
function txt(u){return new TextDecoder().decode(u)}
var KT={ed25519:{name:'ssh-ed25519',show:'ED25519'},rsa:{name:'ssh-rsa',show:'RSA'},ecdsa:{name:'ecdsa-sha2-nistp',show:'ECDSA'}};
function bigRand(bits){var n=Math.ceil(bits/8),u=rnd(n),x=n*8-bits;u[0]&=0xFF>>x;u[0]|=0x80>>x;return u} /* a number of exactly that many bits */
function newKey(type,bits){ /* {pub: the public key blob, priv: the key's part of the private section, bits} */
  if(type==='ed25519'){var pk=rnd(32),seed=rnd(32);return {type:type,bits:256,pub:concat([sstr('ssh-ed25519'),sstr(pk)]),priv:concat([sstr('ssh-ed25519'),sstr(pk),sstr(concat([seed,pk]))])}}
  if(type==='rsa'){
    var e=new Uint8Array([1,0,1]),n=bigRand(bits);n[n.length-1]|=1;
    var d=bigRand(bits-1),iqmp=bigRand(bits/2|0),p=bigRand(bits/2|0),q=bigRand(bits-(bits/2|0));p[p.length-1]|=1;q[q.length-1]|=1;
    return {type:type,bits:bits,pub:concat([sstr('ssh-rsa'),mpint(e),mpint(n)]),priv:concat([sstr('ssh-rsa'),mpint(n),mpint(e),mpint(d),mpint(iqmp),mpint(p),mpint(q)])};
  }
  var cl={256:32,384:48,521:66}[bits],Q=concat([new Uint8Array([4]),rnd(2*cl)]),dd=rnd(cl);if(bits===521){Q[1]&=1;Q[1+cl]&=1;dd[0]&=1}
  var nm='ecdsa-sha2-nistp'+bits,cv='nistp'+bits;
  return {type:type,bits:bits,pub:concat([sstr(nm),sstr(cv),sstr(Q)]),priv:concat([sstr(nm),sstr(cv),sstr(Q),mpint(dd)])};
}
function keyFile(k,comment,pass){ /* the private key file's text */
  var ck=rnd(4),bs=pass?16:8,sec=concat([ck,ck,k.priv,sstr(comment)]),pad=[];
  for(var i=1;(sec.length+pad.length)%bs;i++)pad.push(i);
  sec=concat([sec,new Uint8Array(pad)]);
  if(pass)sec=rnd(sec.length); /* aes256-ctr under a bcrypt key: bytes that tell nothing */
  var body=concat([TE.encode('openssh-key-v1'),new Uint8Array([0]),sstr(pass?'aes256-ctr':'none'),sstr(pass?'bcrypt':'none'),sstr(pass?concat([sstr(rnd(16)),u32(24)]):new Uint8Array(0)),u32(1),sstr(k.pub),sstr(sec)]);
  var t=b64(body),L=['-----BEGIN OPENSSH PRIVATE KEY-----'];for(i=0;i<t.length;i+=70)L.push(t.slice(i,i+70));L.push('-----END OPENSSH PRIVATE KEY-----');
  return L;
}
function parseKeyText(L){ /* a key file's lines: {pub, comment, enc, priv} or null */
  if(!L||!L.length)return null;
  var t=L.join('\n');
  if(/^-----BEGIN OPENSSH PRIVATE KEY-----/.test(t)){
    var m=/-----BEGIN OPENSSH PRIVATE KEY-----([\s\S]*?)-----END OPENSSH PRIVATE KEY-----/.exec(t),u=m&&unb64(m[1]);if(!u)return null;
    try{
      if(txt(u.subarray(0,14))!=='openssh-key-v1'||u[14])return null;
      var r=new Rd(u.subarray(15)),ciph=txt(r.str());r.str();r.str();r.int();var pub=r.str(),sec=r.str(),o={pub:pub,enc:ciph!=='none',text:t,priv:true};
      if(!o.enc){var s=new Rd(sec);s.int();s.int();var ty=txt(s.str());
        if(ty==='ssh-ed25519'){s.str();s.str()}else if(ty==='ssh-rsa'){for(var q=0;q<6;q++)s.str()}else{s.str();s.str();s.str()}
        o.comment=txt(s.str())}
      return o;
    }catch(e){return null}
  }
  var f=/^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(?:256|384|521))\s+([A-Za-z0-9+\/=]+)(?:\s+(.*))?$/.exec(L[0]);
  if(!f)return null;
  var b=unb64(f[2]);if(!b)return null;
  return {pub:b,comment:f[3]||'',priv:false};
}
function keyInfo(pub){ /* type, bits, the name ssh shows */
  var r=new Rd(pub),ty=txt(r.str());
  if(ty==='ssh-ed25519')return {ty:ty,show:'ED25519',bits:256};
  if(ty==='ssh-rsa'){r.str();var n=r.str(),i=0;while(i<n.length&&!n[i])i++;return {ty:ty,show:'RSA',bits:(n.length-i)*8-Math.clz32(n[i])+24}}
  return {ty:ty,show:'ECDSA',bits:+ty.slice(16)};
}
function randomart(dg,title,alg){ /* OpenSSH's sshkey_fingerprint_randomart(): the drunken bishop */
  var A=' .o+=*BOX@%&#/^SE',len=A.length-1,X=17,Y=9,f=[],x=8,y=4,i,b;
  for(i=0;i<X;i++)f.push(new Array(Y).fill(0));
  for(i=0;i<dg.length;i++){var v=dg[i];for(b=0;b<4;b++){x+=v&1?1:-1;y+=v&2?1:-1;x=Math.max(0,Math.min(x,X-1));y=Math.max(0,Math.min(y,Y-1));if(f[x][y]<len-2)f[x][y]++;v>>=2}}
  f[8][4]=len-1;f[x][y]=len;
  function bar(t){var s='+',j;for(j=0;j<(X-t.length)>>1;j++)s+='-';s+=t;for(j+=t.length;j<X;j++)s+='-';return s+'+'}
  var L=[bar(title)];for(y=0;y<Y;y++){var l='|';for(x=0;x<X;x++)l+=A.charAt(Math.min(f[x][y],len));L.push(l+'|')}
  L.push(bar('['+alg+']'));return L;
}
function fingerprint(pub,md5){ /* [the text, the digest's bytes] */
  if(md5){var h=hexBytes(D.HASH.md5sum[1](pub));return ['MD5:'+Array.from(h).map(function(c){return c.toString(16).padStart(2,'0')}).join(':'),h]}
  var g=hexBytes(D.HASH.sha256sum[1](pub));return ['SHA256:'+b64(g).replace(/=+$/,''),g];
}
function sshKeygen(a){
  var o={t:'ed25519',b:null,f:null,N:null,P:null,C:null,q:false,l:false,y:false,v:false,E:'sha256',p:false,c:false},i;
  for(i=0;i<a.length;i++){var x=a[i];
    if(x.charAt(0)!=='-'||x==='-'){err(SK_USAGE);st(1);return} /* no operands: everything is an option */
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if('tbfNPCEamOZwnsIVzrRFDYMuhkLAQKBHUeigx'.indexOf(c)<0&&'qlyvpc'.indexOf(c)<0){err('unknown option -- '+c);err(SK_USAGE);st(1);return}
      if('tbfNPCEamOZwnsIVzrRFDYM'.indexOf(c)>=0){var v=x.slice(j+1)||a[++i];if(v===undefined){err('option requires an argument -- '+c);err(SK_USAGE);st(1);return}
        if('tbfNPCE'.indexOf(c)>=0)o[c]=v;else if(c==='a'||c==='m'||c==='O'||c==='Z'||c==='w')void 0;else return false;break}
      if('qlyvpc'.indexOf(c)>=0){o[c]=true;continue}
      return false;} /* the other operations: the first answer */
  }
  o.E=o.E.toLowerCase();
  var home=P.st.home,user=me(),host=P.st.hostname,dflt=home+'/.ssh/id_'+(o.t==='ecdsa'?'ecdsa':o.t);
  function readKeyFile(path){ /* {k} or {why} */
    var n0=P.find(path);
    if(!n0)return {why:'No such file or directory'};
    if(n0.type==='d')return {k:null,dir:true,node:n0};
    var n=P.unread(n0);if(!n)return {why:'Permission denied'};
    return {k:parseKeyText(P.text(n)),node:n0};
  }
  function modeOK(n){return n.owner!==user||!(parseInt(modeNum(n),8)&63)} /* OpenSSH refuses a key that group or others may read */
  if(o.l){ /* the fingerprint of a public key: the file itself, else the file with .pub */
    if(o.f===null){P.ask('Enter file in which the key is ('+dflt+'): ',function(l){if(l===null){st(1);return}o.f=l||dflt;listOne()});return}
    listOne();return;
  }
  function listOne(){withCore(function(){
    var path=o.f,r=readKeyFile(path);
    if(r.why){err('ssh-keygen: '+path+': '+r.why);st(255);return}
    var k=r.k;if(k&&k.priv){var pr=readKeyFile(path+'.pub');if(pr.k&&!pr.k.priv)k=pr.k}
    if(!k||k.priv&&k.enc&&k.comment===undefined&&!k.pub){err(path+' is not a public key file.');st(255);return}
    var ki=keyInfo(k.pub),fp=fingerprint(k.pub,o.E==='md5');
    var cm=k.comment!==undefined?k.comment:'no comment';
    P.typeLine(ki.bits+' '+fp[0]+' '+(cm||'no comment')+' ('+ki.show+')');
    if(o.v)say(randomart(fp[1],'['+ki.show+' '+ki.bits+']',o.E==='md5'?'MD5':'SHA256'));
  })}
  if(o.y){
    if(o.f===null){P.ask('Enter file in which the key is ('+dflt+'): ',function(l){if(l===null){st(1);return}o.f=l||dflt;showPub()});return}
    showPub();return;
  }
  function badPerms(n,path){
    err(['@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@','@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @','@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@',
      'Permissions 0'+modeNum(n)+" for '"+path+"' are too open.",'It is required that your private key files are NOT accessible by others.','This private key will be ignored.','Load key "'+path+'": bad permissions'].join('\n'));
  }
  function modeNum(n){var m=(n.mode||'-rw-r--r--').slice(1),v=0;for(var q=0;q<9;q++)if(m.charAt(q)!=='-')v|=1<<(8-q);return v.toString(8).padStart(3,'0')}
  function showPub(){
    var path=o.f,r=readKeyFile(path);
    if(r.why){err(path+': '+r.why);st(255);return}
    if(r.node&&!modeOK(r.node)){badPerms(r.node,path);st(255);return}
    var k=r.k;
    if(!k||!k.priv){err('Load key "'+path+'": invalid format');st(255);return}
    function done(){var pr=readKeyFile(path+'.pub'),cm=k.comment!==undefined?k.comment:(pr.k?pr.k.comment:'');P.typeLine(keyInfo(k.pub).ty+' '+b64(k.pub)+(cm?' '+cm:''))}
    if(!k.enc){done();return}
    function tryPass(pw){var want=PASS[k.text];if(want!==undefined&&pw!==want){err('Load key "'+path+'": incorrect passphrase supplied to decrypt private key');st(255);return}done()}
    if(o.P!==null){tryPass(o.P);return}
    P.ask('Enter passphrase for "'+path+'": ',function(l){if(l===null){st(255);return}tryPass(l)},false,true);
  }
  if(o.p||o.c){
    if(o.f===null){P.ask('Enter file in which the key is ('+dflt+'): ',function(l){if(l===null){st(1);return}o.f=l||dflt;change()});return}
    change();return;
  }
  function change(){
    var path=o.f,r=readKeyFile(path);
    if(r.why){err(path+': '+r.why);st(255);return}
    var k=r.k;if(!k||!k.priv){err('Load key "'+path+'": invalid format');st(255);return}
    function unlocked(oldpw){
      if(k.enc&&PASS[k.text]!==undefined&&oldpw!==PASS[k.text]){err('Failed to load key '+path+': incorrect passphrase supplied to decrypt private key');st(255);return}
      var cm=k.comment!==undefined?k.comment:user+'@'+host,kk={pub:k.pub,priv:null};
      /* the private part as it was: kept when the key was not encrypted, made again when it was (its bytes could not be read) */
      var priv=k.enc?newKey(keyInfo(k.pub).show==='RSA'?'rsa':keyInfo(k.pub).show==='ECDSA'?'ecdsa':'ed25519',keyInfo(k.pub).bits).priv:privOf(k.text);
      kk.priv=priv;
      if(o.c){
        function setC(nc){P.typeLine('Old comment: '+cm);var L=keyFile(kk,nc,k.enc?PASS[k.text]||'x':null);if(!write(path,L,'-rw-------')){err('Saving key "'+path+'" failed: Permission denied');st(255);return}
          if(k.enc)PASS[L.join('\n')]=PASS[k.text];var pr=readKeyFile(path+'.pub');if(pr.k&&!pr.k.priv)write(path+'.pub',[keyInfo(k.pub).ty+' '+b64(k.pub)+' '+nc],'-rw-r--r--');P.typeLine("Comment '"+nc+"' applied")}
        if(o.C!==null){setC(o.C);return}
        P.typeLine('Old comment: '+cm);P.ask('New comment: ',function(l){if(l===null){st(1);return}setC(l)});return;
      }
      P.typeLine("Key has comment '"+cm+"'");
      function save(np){var L=keyFile(kk,cm,np||null);if(!write(path,L,'-rw-------')){err('Saving key "'+path+'" failed: Permission denied');st(255);return}if(np)PASS[L.join('\n')]=np;P.typeLine('Your identification has been saved with the new passphrase.')}
      if(o.N!==null){save(o.N);return}
      askNew(function(np){save(np)},'Enter new passphrase (empty for no passphrase): ');
    }
    if(!k.enc){unlocked('');return}
    if(o.P!==null){unlocked(o.P);return}
    P.ask('Enter old passphrase: ',function(l){if(l===null){st(255);return}unlocked(l)},false,true);
  }
  function privOf(t){var m=/-----BEGIN OPENSSH PRIVATE KEY-----([\s\S]*?)-----END/.exec(t),u=unb64(m[1]),r=new Rd(u.subarray(15));r.str();r.str();r.str();r.int();r.str();var s=new Rd(r.str());s.int();s.int();
    var st0=s.i,ty=txt(s.str());if(ty==='ssh-ed25519'){s.str();s.str()}else if(ty==='ssh-rsa'){for(var q=0;q<6;q++)s.str()}else{s.str();s.str();s.str()}return s.u.slice(st0,s.i)}
  function askNew(fn,first){
    P.ask(first,function(a1){if(a1===null){st(1);return}
      P.ask('Enter same passphrase again: ',function(a2){if(a2===null){st(1);return}
        if(a1!==a2){P.typeLine('Passphrases do not match.  Try again.');askNew(fn,first);return}fn(a1)},false,true)},false,true);
  }
  function write(path,L,mode){if(!P.writeFile(path,L,false))return false;var n=P.find(path,true);if(n){n.mode=mode;n.date=P.now()}return true}
  /* making a key */
  var ty=o.t.toLowerCase();
  if(!/^(ed25519|rsa|ecdsa)$/.test(ty)){err('unknown key type '+o.t);st(255);return}
  var bits=o.b===null?(ty==='rsa'?3072:ty==='ecdsa'?256:256):+o.b;
  if(ty==='rsa'&&(isNaN(bits)||bits<1024)){err('Invalid RSA key length: minimum is 1024 bits');st(255);return}
  if(ty==='rsa'&&bits>16384){err('Invalid RSA key length: maximum is 16384 bits');st(255);return}
  if(ty==='ecdsa'&&[256,384,521].indexOf(bits)<0){err('Invalid ECDSA key length: valid lengths are 256, 384 or 521 bits');st(255);return}
  if(ty==='ed25519')bits=256;
  if(!o.q)P.typeLine('Generating public/private '+ty+' key pair.');
  function gotFile(path){
    var made=false;
    if(path===home+'/.ssh/id_'+ty&&!P.find(home+'/.ssh')){P.put(home+'/.ssh','d',{owner:user,date:P.now(),mode:'drwx------',kids:{}});made=true;P.typeLine("Created directory '"+home+"/.ssh'.")}
    function go(){
      function save(pw){
        var k=newKey(ty,bits),cm=o.C!==null?o.C:user+'@'+host,L=keyFile(k,cm,pw||null),pubL=[k.pub&&keyInfo(k.pub).ty+' '+b64(k.pub)+(cm?' '+cm:'')];
        var dirN=P.find(P.dirOf(P.norm(path)));
        if(!dirN||dirN.type!=='d'){err('Saving key "'+path+'" failed: No such file or directory');st(1);return}
        if(!write(path,L,'-rw-------')){err('Saving key "'+path+'" failed: Permission denied');st(1);return}
        if(pw)PASS[L.join('\n')]=pw;
        write(path+'.pub',pubL,'-rw-r--r--');
        if(o.q)return;
        withCore(function(){
          var fp=fingerprint(k.pub,o.E==='md5');
          say(['Your identification has been saved in '+path,'Your public key has been saved in '+path+'.pub','The key fingerprint is:',fp[0]+' '+cm,"The key's randomart image is:"].concat(randomart(fp[1],'['+KT[ty].show+' '+bits+']',o.E==='md5'?'MD5':'SHA256')));
        });
      }
      if(o.N!==null){save(o.N);return}
      askNew(save,'Enter passphrase for "'+path+'" (empty for no passphrase): ');
    }
    if(P.find(path,true)){P.typeLine(path+' already exists.');P.ask('Overwrite (y/n)? ',function(l){if(l&&/^y/i.test(l))go();else st(1)});return}
    go();
  }
  if(o.f!==null){gotFile(o.f);return}
  P.ask('Enter file in which to save the key ('+dflt+'): ',function(l){if(l===null){st(1);return}gotFile(l||dflt)});
}

/* ---------- iconv: glibc's list of names, and conversions between the character sets a visitor is likely to name ---------- */
var IC_NAMES=null,IC_RAW="437 500 500V1 850 851 852 855 856 857 858 860 861 862 863 864 865 866 866NAV 869 874 904 1026 1046 1047 8859_1 8859_2 8859_3 8859_4 8859_5 8859_6 8859_7 8859_8 8859_9 10646-1:1993 10646-1:1993/UCS4/ ANSI_X3.4-1968 ANSI_X3.4-1986 ANSI_X3.4 ANSI_X3.110-1983 ANSI_X3.110 ARABIC ARABIC7 ARMSCII-8 ARMSCII8 ASCII ASMO-708 ASMO_449 BALTIC BIG-5 BIG-FIVE BIG5-HKSCS BIG5 BIG5HKSCS BIGFIVE BRF BS_4730 CA CN-BIG5 CN-GB CN CP-AR CP-GR CP-HU CP037 CP038 CP273 CP274 CP275 CP278 CP280 CP281 CP282 CP284 CP285 CP290 CP297 CP367 CP420 CP423 CP424 CP437 CP500 CP737 CP770 CP771 CP772 CP773 CP774 CP775 CP803 CP813 CP819 CP850 CP851 CP852 CP855 CP856 CP857 CP858 CP860 CP861 CP862 CP863 CP864 CP865 CP866 CP866NAV CP868 CP869 CP870 CP871 CP874 CP875 CP880 CP891 CP901 CP902 CP903 CP904 CP905 CP912 CP915 CP916 CP918 CP920 CP921 CP922 CP930 CP932 CP933 CP935 CP936 CP937 CP939 CP949 CP950 CP1004 CP1008 CP1025 CP1026 CP1046 CP1047 CP1070 CP1079 CP1081 CP1084 CP1089 CP1097 CP1112 CP1122 CP1123 CP1124 CP1125 CP1129 CP1130 CP1132 CP1133 CP1137 CP1140 CP1141 CP1142 CP1143 CP1144 CP1145 CP1146 CP1147 CP1148 CP1149 CP1153 CP1154 CP1155 CP1156 CP1157 CP1158 CP1160 CP1161 CP1162 CP1163 CP1164 CP1166 CP1167 CP1250 CP1251 CP1252 CP1253 CP1254 CP1255 CP1256 CP1257 CP1258 CP1282 CP1361 CP1364 CP1371 CP1388 CP1390 CP1399 CP4517 CP4899 CP4909 CP4971 CP5347 CP9030 CP9066 CP9448 CP10007 CP12712 CP16804 CPIBM861 CSA7-1 CSA7-2 CSASCII CSA_T500-1983 CSA_T500 CSA_Z243.4-1985-1 CSA_Z243.4-1985-2 CSA_Z243.419851 CSA_Z243.419852 CSDECMCS CSEBCDICATDE CSEBCDICATDEA CSEBCDICCAFR CSEBCDICDKNO CSEBCDICDKNOA CSEBCDICES CSEBCDICESA CSEBCDICESS CSEBCDICFISE CSEBCDICFISEA CSEBCDICFR CSEBCDICIT CSEBCDICPT CSEBCDICUK CSEBCDICUS CSEUCKR CSEUCPKDFMTJAPANESE CSGB2312 CSHPROMAN8 CSIBM037 CSIBM038 CSIBM273 CSIBM274 CSIBM275 CSIBM277 CSIBM278 CSIBM280 CSIBM281 CSIBM284 CSIBM285 CSIBM290 CSIBM297 CSIBM420 CSIBM423 CSIBM424 CSIBM500 CSIBM803 CSIBM851 CSIBM855 CSIBM856 CSIBM857 CSIBM860 CSIBM863 CSIBM864 CSIBM865 CSIBM866 CSIBM868 CSIBM869 CSIBM870 CSIBM871 CSIBM880 CSIBM891 CSIBM901 CSIBM902 CSIBM903 CSIBM904 CSIBM905 CSIBM918 CSIBM921 CSIBM922 CSIBM930 CSIBM932 CSIBM933 CSIBM935 CSIBM937 CSIBM939 CSIBM943 CSIBM1008 CSIBM1025 CSIBM1026 CSIBM1097 CSIBM1112 CSIBM1122 CSIBM1123 CSIBM1124 CSIBM1129 CSIBM1130 CSIBM1132 CSIBM1133 CSIBM1137 CSIBM1140 CSIBM1141 CSIBM1142 CSIBM1143 CSIBM1144 CSIBM1145 CSIBM1146 CSIBM1147 CSIBM1148 CSIBM1149 CSIBM1153 CSIBM1154 CSIBM1155 CSIBM1156 CSIBM1157 CSIBM1158 CSIBM1160 CSIBM1161 CSIBM1163 CSIBM1164 CSIBM1166 CSIBM1167 CSIBM1364 CSIBM1371 CSIBM1388 CSIBM1390 CSIBM1399 CSIBM4517 CSIBM4899 CSIBM4909 CSIBM4971 CSIBM5347 CSIBM9030 CSIBM9066 CSIBM9448 CSIBM12712 CSIBM16804 CSIBM11621162 CSISO4UNITEDKINGDOM CSISO10SWEDISH CSISO11SWEDISHFORNAMES CSISO14JISC6220RO CSISO15ITALIAN CSISO16PORTUGESE CSISO17SPANISH CSISO18GREEK7OLD CSISO19LATINGREEK CSISO21GERMAN CSISO25FRENCH CSISO27LATINGREEK1 CSISO49INIS CSISO50INIS8 CSISO51INISCYRILLIC CSISO58GB1988 CSISO60DANISHNORWEGIAN CSISO60NORWEGIAN1 CSISO61NORWEGIAN2 CSISO69FRENCH CSISO84PORTUGUESE2 CSISO85SPANISH2 CSISO86HUNGARIAN CSISO88GREEK7 CSISO89ASMO449 CSISO90 CSISO92JISC62991984B CSISO99NAPLPS CSISO103T618BIT CSISO111ECMACYRILLIC CSISO121CANADIAN1 CSISO122CANADIAN2 CSISO139CSN369103 CSISO141JUSIB1002 CSISO143IECP271 CSISO150 CSISO150GREEKCCITT CSISO151CUBA CSISO153GOST1976874 CSISO646DANISH CSISO2022CN CSISO2022JP CSISO2022JP2 CSISO2022KR CSISO2033 CSISO5427CYRILLIC CSISO5427CYRILLIC1981 CSISO5428GREEK CSISO10367BOX CSISOLATIN1 CSISOLATIN2 CSISOLATIN3 CSISOLATIN4 CSISOLATIN5 CSISOLATIN6 CSISOLATINARABIC CSISOLATINCYRILLIC CSISOLATINGREEK CSISOLATINHEBREW CSKOI8R CSKSC5636 CSMACINTOSH CSNATSDANO CSNATSSEFI CSN_369103 CSPC8CODEPAGE437 CSPC775BALTIC CSPC850MULTILINGUAL CSPC858MULTILINGUAL CSPC862LATINHEBREW CSPCP852 CSSHIFTJIS CSUCS4 CSUNICODE CSWINDOWS31J CUBA CWI-2 CWI CYRILLIC DE DEC-MCS DEC DECMCS DIN_66003 DK DS2089 DS_2089 E13B EBCDIC-AT-DE-A EBCDIC-AT-DE EBCDIC-BE EBCDIC-BR EBCDIC-CA-FR EBCDIC-CP-AR1 EBCDIC-CP-AR2 EBCDIC-CP-BE EBCDIC-CP-CA EBCDIC-CP-CH EBCDIC-CP-DK EBCDIC-CP-ES EBCDIC-CP-FI EBCDIC-CP-FR EBCDIC-CP-GB EBCDIC-CP-GR EBCDIC-CP-HE EBCDIC-CP-IS EBCDIC-CP-IT EBCDIC-CP-NL EBCDIC-CP-NO EBCDIC-CP-ROECE EBCDIC-CP-SE EBCDIC-CP-TR EBCDIC-CP-US EBCDIC-CP-WT EBCDIC-CP-YU EBCDIC-CYRILLIC EBCDIC-DK-NO-A EBCDIC-DK-NO EBCDIC-ES-A EBCDIC-ES-S EBCDIC-ES EBCDIC-FI-SE-A EBCDIC-FI-SE EBCDIC-FR EBCDIC-GREEK EBCDIC-INT EBCDIC-INT1 EBCDIC-IS-FRISS EBCDIC-IT EBCDIC-JP-E EBCDIC-JP-KANA EBCDIC-PT EBCDIC-UK EBCDIC-US EBCDICATDE EBCDICATDEA EBCDICCAFR EBCDICDKNO EBCDICDKNOA EBCDICES EBCDICESA EBCDICESS EBCDICFISE EBCDICFISEA EBCDICFR EBCDICISFRISS EBCDICIT EBCDICPT EBCDICUK EBCDICUS ECMA-114 ECMA-118 ECMA-128 ECMA-CYRILLIC ECMACYRILLIC ELOT_928 ES ES2 EUC-CN EUC-JISX0213 EUC-JP-MS EUC-JP EUC-KR EUC-TW EUCCN EUCJP-MS EUCJP-OPEN EUCJP-WIN EUCJP EUCKR EUCTW FI FR GB GB2312 GB13000 GB18030 GBK GB_1988-80 GB_198880 GEORGIAN-ACADEMY GEORGIAN-PS GOST_19768-74 GOST_19768 GOST_1976874 GREEK-CCITT GREEK GREEK7-OLD GREEK7 GREEK7OLD GREEK8 GREEKCCITT HEBREW HP-GREEK8 HP-ROMAN8 HP-ROMAN9 HP-THAI8 HP-TURKISH8 HPGREEK8 HPROMAN8 HPROMAN9 HPTHAI8 HPTURKISH8 HU IBM-803 IBM-856 IBM-901 IBM-902 IBM-921 IBM-922 IBM-930 IBM-932 IBM-933 IBM-935 IBM-937 IBM-939 IBM-943 IBM-1008 IBM-1025 IBM-1046 IBM-1047 IBM-1097 IBM-1112 IBM-1122 IBM-1123 IBM-1124 IBM-1129 IBM-1130 IBM-1132 IBM-1133 IBM-1137 IBM-1140 IBM-1141 IBM-1142 IBM-1143 IBM-1144 IBM-1145 IBM-1146 IBM-1147 IBM-1148 IBM-1149 IBM-1153 IBM-1154 IBM-1155 IBM-1156 IBM-1157 IBM-1158 IBM-1160 IBM-1161 IBM-1162 IBM-1163 IBM-1164 IBM-1166 IBM-1167 IBM-1364 IBM-1371 IBM-1388 IBM-1390 IBM-1399 IBM-4517 IBM-4899 IBM-4909 IBM-4971 IBM-5347 IBM-9030 IBM-9066 IBM-9448 IBM-12712 IBM-16804 IBM037 IBM038 IBM256 IBM273 IBM274 IBM275 IBM277 IBM278 IBM280 IBM281 IBM284 IBM285 IBM290 IBM297 IBM367 IBM420 IBM423 IBM424 IBM437 IBM500 IBM775 IBM803 IBM813 IBM819 IBM848 IBM850 IBM851 IBM852 IBM855 IBM856 IBM857 IBM858 IBM860 IBM861 IBM862 IBM863 IBM864 IBM865 IBM866 IBM866NAV IBM868 IBM869 IBM870 IBM871 IBM874 IBM875 IBM880 IBM891 IBM901 IBM902 IBM903 IBM904 IBM905 IBM912 IBM915 IBM916 IBM918 IBM920 IBM921 IBM922 IBM930 IBM932 IBM933 IBM935 IBM937 IBM939 IBM943 IBM1004 IBM1008 IBM1025 IBM1026 IBM1046 IBM1047 IBM1089 IBM1097 IBM1112 IBM1122 IBM1123 IBM1124 IBM1129 IBM1130 IBM1132 IBM1133 IBM1137 IBM1140 IBM1141 IBM1142 IBM1143 IBM1144 IBM1145 IBM1146 IBM1147 IBM1148 IBM1149 IBM1153 IBM1154 IBM1155 IBM1156 IBM1157 IBM1158 IBM1160 IBM1161 IBM1162 IBM1163 IBM1164 IBM1166 IBM1167 IBM1364 IBM1371 IBM1388 IBM1390 IBM1399 IBM4517 IBM4899 IBM4909 IBM4971 IBM5347 IBM9030 IBM9066 IBM9448 IBM12712 IBM16804 IEC_P27-1 IEC_P271 INIS-8 INIS-CYRILLIC INIS INIS8 INISCYRILLIC ISIRI-3342 ISIRI3342 ISO-2022-CN-EXT ISO-2022-CN ISO-2022-JP-2 ISO-2022-JP-3 ISO-2022-JP ISO-2022-KR ISO-8859-1 ISO-8859-2 ISO-8859-3 ISO-8859-4 ISO-8859-5 ISO-8859-6 ISO-8859-7 ISO-8859-8 ISO-8859-9 ISO-8859-9E ISO-8859-10 ISO-8859-11 ISO-8859-13 ISO-8859-14 ISO-8859-15 ISO-8859-16 ISO-10646 ISO-10646/UCS2/ ISO-10646/UCS4/ ISO-10646/UTF-8/ ISO-10646/UTF8/ ISO-CELTIC ISO-IR-4 ISO-IR-6 ISO-IR-8-1 ISO-IR-9-1 ISO-IR-10 ISO-IR-11 ISO-IR-14 ISO-IR-15 ISO-IR-16 ISO-IR-17 ISO-IR-18 ISO-IR-19 ISO-IR-21 ISO-IR-25 ISO-IR-27 ISO-IR-37 ISO-IR-49 ISO-IR-50 ISO-IR-51 ISO-IR-54 ISO-IR-55 ISO-IR-57 ISO-IR-60 ISO-IR-61 ISO-IR-69 ISO-IR-84 ISO-IR-85 ISO-IR-86 ISO-IR-88 ISO-IR-89 ISO-IR-90 ISO-IR-92 ISO-IR-98 ISO-IR-99 ISO-IR-100 ISO-IR-101 ISO-IR-103 ISO-IR-109 ISO-IR-110 ISO-IR-111 ISO-IR-121 ISO-IR-122 ISO-IR-126 ISO-IR-127 ISO-IR-138 ISO-IR-139 ISO-IR-141 ISO-IR-143 ISO-IR-144 ISO-IR-148 ISO-IR-150 ISO-IR-151 ISO-IR-153 ISO-IR-155 ISO-IR-156 ISO-IR-157 ISO-IR-166 ISO-IR-179 ISO-IR-193 ISO-IR-197 ISO-IR-199 ISO-IR-203 ISO-IR-209 ISO-IR-226 ISO/TR_11548-1/ ISO646-CA ISO646-CA2 ISO646-CN ISO646-CU ISO646-DE ISO646-DK ISO646-ES ISO646-ES2 ISO646-FI ISO646-FR ISO646-FR1 ISO646-GB ISO646-HU ISO646-IT ISO646-JP-OCR-B ISO646-JP ISO646-KR ISO646-NO ISO646-NO2 ISO646-PT ISO646-PT2 ISO646-SE ISO646-SE2 ISO646-US ISO646-YU ISO2022CN ISO2022CNEXT ISO2022JP ISO2022JP2 ISO2022KR ISO6937 ISO8859-1 ISO8859-2 ISO8859-3 ISO8859-4 ISO8859-5 ISO8859-6 ISO8859-7 ISO8859-8 ISO8859-9 ISO8859-9E ISO8859-10 ISO8859-11 ISO8859-13 ISO8859-14 ISO8859-15 ISO8859-16 ISO11548-1 ISO88591 ISO88592 ISO88593 ISO88594 ISO88595 ISO88596 ISO88597 ISO88598 ISO88599 ISO88599E ISO885910 ISO885911 ISO885913 ISO885914 ISO885915 ISO885916 ISO_646.IRV:1991 ISO_2033-1983 ISO_2033 ISO_5427-EXT ISO_5427 ISO_5427:1981 ISO_5427EXT ISO_5428 ISO_5428:1980 ISO_6937-2 ISO_6937-2:1983 ISO_6937 ISO_6937:1992 ISO_8859-1 ISO_8859-1:1987 ISO_8859-2 ISO_8859-2:1987 ISO_8859-3 ISO_8859-3:1988 ISO_8859-4 ISO_8859-4:1988 ISO_8859-5 ISO_8859-5:1988 ISO_8859-6 ISO_8859-6:1987 ISO_8859-7 ISO_8859-7:1987 ISO_8859-7:2003 ISO_8859-8 ISO_8859-8:1988 ISO_8859-9 ISO_8859-9:1989 ISO_8859-9E ISO_8859-10 ISO_8859-10:1992 ISO_8859-14 ISO_8859-14:1998 ISO_8859-15 ISO_8859-15:1998 ISO_8859-16 ISO_8859-16:2001 ISO_9036 ISO_10367-BOX ISO_10367BOX ISO_11548-1 ISO_69372 IT JIS_C6220-1969-RO JIS_C6229-1984-B JIS_C62201969RO JIS_C62291984B JOHAB JP-OCR-B JP JS JUS_I.B1.002 KOI-7 KOI-8 KOI8-R KOI8-RU KOI8-T KOI8-U KOI8 KOI8R KOI8U KSC5636 L1 L2 L3 L4 L5 L6 L7 L8 L10 LATIN-9 LATIN-GREEK-1 LATIN-GREEK LATIN1 LATIN2 LATIN3 LATIN4 LATIN5 LATIN6 LATIN7 LATIN8 LATIN9 LATIN10 LATINGREEK LATINGREEK1 MAC-CENTRALEUROPE MAC-CYRILLIC MAC-IS MAC-SAMI MAC-UK MAC MACCYRILLIC MACINTOSH MACIS MACUK MACUKRAINIAN MIK MS-ANSI MS-ARAB MS-CYRL MS-EE MS-GREEK MS-HEBR MS-MAC-CYRILLIC MS-TURK MS932 MS936 MSCP949 MSCP1361 MSMACCYRILLIC MSZ_7795.3 MS_KANJI NAPLPS NATS-DANO NATS-SEFI NATSDANO NATSSEFI NC_NC0010 NC_NC00-10 NC_NC00-10:81 NF_Z_62-010 NF_Z_62-010_(1973) NF_Z_62-010_1973 NF_Z_62010 NF_Z_62010_1973 NO NO2 NS_4551-1 NS_4551-2 NS_45511 NS_45512 OS2LATIN1 OSF00010001 OSF00010002 OSF00010003 OSF00010004 OSF00010005 OSF00010006 OSF00010007 OSF00010008 OSF00010009 OSF0001000A OSF00010020 OSF00010100 OSF00010101 OSF00010102 OSF00010104 OSF00010105 OSF00010106 OSF00030010 OSF0004000A OSF0005000A OSF05010001 OSF100201A4 OSF100201A8 OSF100201B5 OSF100201F4 OSF100203B5 OSF1002011C OSF1002011D OSF1002035D OSF1002035E OSF1002035F OSF1002036B OSF1002037B OSF10010001 OSF10010004 OSF10010006 OSF10020025 OSF10020111 OSF10020115 OSF10020116 OSF10020118 OSF10020122 OSF10020129 OSF10020352 OSF10020354 OSF10020357 OSF10020359 OSF10020360 OSF10020364 OSF10020365 OSF10020366 OSF10020367 OSF10020370 OSF10020387 OSF10020388 OSF10020396 OSF10020402 OSF10020417 PT PT2 PT154 R8 R9 RK1048 ROMAN8 ROMAN9 RUSCII SE SE2 SEN_850200_B SEN_850200_C SHIFT-JIS SHIFTJISX0213 SHIFT_JIS SHIFT_JISX0213 SJIS-OPEN SJIS-WIN SJIS SS636127 STRK1048-2002 ST_SEV_358-88 T.61-8BIT T.61 T.618BIT TCVN-5712 TCVN TCVN5712-1 TCVN5712-1:1993 THAI8 TIS-620 TIS620-0 TIS620.2529-1 TIS620.2533-0 TIS620 TS-5881 TSCII TURKISH8 UCS-2 UCS-2BE UCS-2LE UCS-4 UCS-4BE UCS-4LE UCS2 UCS4 UHC UJIS UK UNICODE UNICODEBIG UNICODELITTLE US-ASCII US UTF-7-IMAP UTF-7 UTF-8 UTF-16 UTF-16BE UTF-16LE UTF-32 UTF-32BE UTF-32LE UTF7 UTF8 UTF16 UTF16BE UTF16LE UTF32 UTF32BE UTF32LE VISCII WCHAR_T WIN-SAMI-2 WINBALTRIM WINDOWS-31J WINDOWS-874 WINDOWS-936 WINDOWS-1250 WINDOWS-1251 WINDOWS-1252 WINDOWS-1253 WINDOWS-1254 WINDOWS-1255 WINDOWS-1256 WINDOWS-1257 WINDOWS-1258 WINSAMI2 WS2 YU";
var IC_HDR=['The following list contains all the coded character sets known.  This does','not necessarily mean that all combinations of these names can be used for','the FROM and TO command line parameters.  One coded character set can be','listed with several different names (aliases).',''];
function icList(){
  var N=IC_RAW.split(' ');
  if(P.piped()){say(N.map(function(n){return /\/$/.test(n)?n:n+'//'}));return}
  var L=IC_HDR.slice(),line='',col=0;
  N.forEach(function(s){s=s.replace(/\/+$/,'');if(!/[A-Za-z0-9]/.test(s))return;
    if(col>0){line+=',';col++}
    if(col>2&&col+s.length>77){L.push(line);line='  ';col=2}else if(col===0){line='  ';col=2}else{line+=' ';col++}
    line+=s;col+=s.length});
  L.push(line);say(L);
}
var SB={},SBL={'iso-8859-2':'ISO88592 LATIN2 L2 ISOIR101 CSISOLATIN2 88592 CP912 IBM912','iso-8859-3':'ISO88593 LATIN3 L3 88593','iso-8859-4':'ISO88594 LATIN4 L4 88594',
  'iso-8859-5':'ISO88595 CYRILLIC 88595 CP915','iso-8859-6':'ISO88596 ARABIC ASMO708 ECMA114 88596','iso-8859-7':'ISO88597 GREEK GREEK8 ELOT928 ECMA118 88597 CP813',
  'iso-8859-8':'ISO88598 HEBREW 88598 CP916','iso-8859-10':'ISO885910 LATIN6 L6','iso-8859-13':'ISO885913 LATIN7 L7 BALTIC','iso-8859-14':'ISO885914 LATIN8 L8',
  'iso-8859-15':'ISO885915 LATIN9 LATIN0','iso-8859-16':'ISO885916 LATIN10 L10','windows-1250':'CP1250 WINDOWS1250 MSEE','windows-1251':'CP1251 WINDOWS1251 MSCYRL',
  'windows-1252':'CP1252 WINDOWS1252 MSANSI','windows-1253':'CP1253 WINDOWS1253 MSGREEK','windows-1254':'CP1254 WINDOWS1254 MSTURK','windows-1255':'CP1255 WINDOWS1255 MSHEBR',
  'windows-1256':'CP1256 WINDOWS1256 MSARAB','windows-1257':'CP1257 WINDOWS1257 WINBALTRIM','windows-1258':'CP1258 WINDOWS1258','windows-874':'CP874 WINDOWS874 874',
  'koi8-r':'KOI8R CSKOI8R','koi8-u':'KOI8U','macintosh':'MACINTOSH MAC CSMACINTOSH','ibm866':'CP866 IBM866 866 CSIBM866'};
var MB={'shift_jis':'SHIFTJIS SJIS MSKANJI CSSHIFTJIS','windows-31j':'CP932 WINDOWS31J','euc-jp':'EUCJP UJIS','euc-kr':'EUCKR CP949 UHC','gbk':'GBK CP936 WINDOWS936 MS936 GB2312 EUCCN',
  'gb18030':'GB18030','big5':'BIG5 BIGFIVE CP950 CNBIG5','big5-hkscs':'BIG5HKSCS'};
var CP437='ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ',
  CP850='ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ ';
function csKey(nm){ /* a name as glibc takes it: the character set, or null */
  var k=nm.toUpperCase().replace(/[-_ ]/g,'').replace(/^ISO10646\//,'').replace(/\/+$/,'');
  if(/^(UTF8|ISO10646UTF8)$/.test(k))return 'utf8';
  if(/^(ASCII|USASCII|ANSIX3\.41968|ANSIX3\.41986|ANSIX3\.4|ISO646US|ISO646IRV:1991|US|IBM367|CP367|CSASCII|ISOIR6|ISO6461991IRV)$/.test(k))return 'ascii';
  if(/^(ISO88591|ISO885911987|LATIN1|L1|CP819|IBM819|ISOIR100|88591|CSISOLATIN1)$/.test(k))return 'latin1';
  if(/^(UTF16|UTF16LE|UTF16BE|UTF32|UTF32LE|UTF32BE|UCS2|UCS2LE|UCS2BE|UCS4|UCS4LE|UCS4BE)$/.test(k))return k;
  if(k==='UNICODELITTLE')return 'UCS2LE';if(k==='UNICODEBIG')return 'UCS2';if(k==='WCHART'||k==='INTERNAL')return 'UCS4LE';
  if(/^(CP437|IBM437|437|CSPC8CODEPAGE437)$/.test(k))return 'cp437';if(/^(CP850|IBM850|850|CSPC850MULTILINGUAL)$/.test(k))return 'cp850';
  for(var e in SBL)if((' '+SBL[e]+' ').indexOf(' '+k+' ')>=0)return e;
  for(e in MB)if((' '+MB[e]+' ').indexOf(' '+k+' ')>=0)return e;
  return null;
}
function sbTable(cs){ /* byte -> code point (-1: none), and back */
  if(SB[cs])return SB[cs];
  var to=new Int32Array(256).fill(-1),i;
  if(cs==='ascii'){for(i=0;i<128;i++)to[i]=i}
  else if(cs==='latin1'){for(i=0;i<256;i++)to[i]=i}
  else if(cs==='cp437'||cs==='cp850'){for(i=0;i<128;i++)to[i]=i;var T=cs==='cp437'?CP437:CP850;for(i=0;i<128;i++)to[128+i]=T.charCodeAt(i)}
  else{var d=new TextDecoder(cs,{fatal:true});for(i=0;i<256;i++){try{var c=d.decode(new Uint8Array([i]));if(c.length)to[i]=c.codePointAt(0)}catch(e){}}}
  var back=new Map();for(i=255;i>=0;i--)if(to[i]>=0)back.set(to[i],i);
  return SB[cs]={to:to,back:back};
}
var MBR={};
function mbBack(cs){ /* code point -> bytes, from the browser's decoder, one and two byte sequences */
  if(MBR[cs])return MBR[cs];
  var m=new Map(),d=new TextDecoder(cs,{fatal:true}),i,j;
  for(i=0;i<128;i++)m.set(i,[i]);
  for(i=0x80;i<0x100;i++){try{var c=d.decode(new Uint8Array([i]));if(c.length===1)m.set(c.codePointAt(0),[i])}catch(e){}
    for(j=0x30;j<0x100;j++){try{var c2=d.decode(new Uint8Array([i,j]));if(c2.length&&[...c2].length===1&&!m.has(c2.codePointAt(0)))m.set(c2.codePointAt(0),[i,j])}catch(e){}}}
  return MBR[cs]=m;
}
var TRL={0x20AC:'EUR',0x201C:'"',0x201D:'"',0x201E:',,',0x2018:"'",0x2019:"'",0x201A:',',0x2014:'--',0x2013:'-',0x2022:'o',0x2026:'...',0x2122:'(TM)',0xA9:'(C)',0xAE:'(R)',0xBD:' 1/2',0xBC:' 1/4',0xBE:' 3/4',
  0xDF:'ss',0xE6:'ae',0xC6:'AE',0x153:'oe',0x152:'OE',0xF8:'o',0xD8:'O',0x131:'i',0x141:'L',0x142:'l',0xD0:'D',0xF0:'d',0xDE:'TH',0xFE:'th',0xAB:'<<',0xBB:'>>',0xD7:'x',0xF7:':',0xA0:' ',0xB7:'.',0x2032:"'",0x2033:'"',
  0x2192:'->',0x2190:'<-',0xB0:'?',0xA3:'?',0xA5:'?',0x2010:'-',0x2212:'-'};
function translit(cp){var t=TRL[cp];if(t!==undefined)return t;var n=String.fromCodePoint(cp).normalize('NFD').replace(/[̀-ͯ]/g,'');if(n.length&&n.charCodeAt(0)<128&&[...n].length===1)return n;return '?'}
function icDecode(cs,u){ /* [code points, byte offset of each, {bad: offset, incomplete: true}] */
  var cps=[],at=[],i=0,n=u.length;
  if(cs==='utf8'){
    while(i<n){var b=u[i],need=b<0x80?0:b>=0xC2&&b<0xE0?1:b>=0xE0&&b<0xF0?2:b>=0xF0&&b<0xF5?3:-1;
      if(need<0)return [cps,at,{bad:i}];
      if(i+need>=n&&need){if(i+need>n)return [cps,at,{inc:i}]}
      var cp=need===0?b:b&(0x3F>>need),k;
      for(k=1;k<=need;k++){if(i+k>=n)return [cps,at,{inc:i}];var c=u[i+k];if((c&0xC0)!==0x80)return [cps,at,{bad:i}];cp=cp<<6|c&0x3F}
      if(need===2&&cp<0x800||need===3&&(cp<0x10000||cp>0x10FFFF)||cp>=0xD800&&cp<0xE000)return [cps,at,{bad:i}];
      cps.push(cp);at.push(i);i+=need+1}
    return [cps,at,null];
  }
  if(/^(UTF16|UCS2)/.test(cs)){
    var le=/LE$/.test(cs);if(cs==='UTF16'||cs==='UCS2'){if(u[0]===0xFF&&u[1]===0xFE){le=true;i=2}else if(u[0]===0xFE&&u[1]===0xFF){i=2}}
    while(i<n){if(i+1>=n)return [cps,at,{inc:i}];var v=le?u[i]|u[i+1]<<8:u[i]<<8|u[i+1],st0=i;i+=2;
      if(v>=0xD800&&v<0xDC00&&/UTF/.test(cs)){if(i+1>=n)return [cps,at,{inc:st0}];var w=le?u[i]|u[i+1]<<8:u[i]<<8|u[i+1];if(w<0xDC00||w>0xDFFF)return [cps,at,{bad:st0}];i+=2;v=0x10000+((v-0xD800)<<10)+(w-0xDC00)}
      else if(v>=0xD800&&v<0xE000)return [cps,at,{bad:st0}];
      cps.push(v);at.push(st0)}
    return [cps,at,null];
  }
  if(/^(UTF32|UCS4)/.test(cs)){
    var l4=/LE$/.test(cs);if(cs==='UTF32'||cs==='UCS4'){if(u[0]===0xFF&&u[1]===0xFE&&u[2]===0&&u[3]===0){l4=true;i=4}else if(!u[0]&&!u[1]&&u[2]===0xFE&&u[3]===0xFF)i=4}
    while(i<n){if(i+3>=n)return [cps,at,{inc:i}];var x=l4?(u[i]|u[i+1]<<8|u[i+2]<<16|u[i+3]<<24)>>>0:(u[i]<<24|u[i+1]<<16|u[i+2]<<8|u[i+3])>>>0;
      if(x>0x10FFFF||x>=0xD800&&x<0xE000)return [cps,at,{bad:i}];cps.push(x);at.push(i);i+=4}
    return [cps,at,null];
  }
  if(MB[cs]){
    var d=new TextDecoder(cs,{fatal:true});
    while(i<n){var got=false;for(var len=1;len<=4&&i+len<=n;len++){try{var s0=d.decode(u.subarray(i,i+len));if(s0.length){var cc=[...s0];if(cc.length===1){cps.push(cc[0].codePointAt(0));at.push(i);i+=len;got=true;break}}}catch(e){}}
      if(!got)return [cps,at,i+4>n?{inc:i}:{bad:i}]}
    return [cps,at,null];
  }
  var T=sbTable(cs).to;
  for(;i<n;i++){if(T[u[i]]<0)return [cps,at,{bad:i}];cps.push(T[u[i]]);at.push(i)}
  return [cps,at,null];
}
function icEncode1(cs,cp){ /* bytes of one code point, or null */
  if(cs==='utf8'){var s=String.fromCodePoint(cp);return Array.from(TE.encode(s))}
  if(/^(UTF16|UCS2)/.test(cs)){var be=/BE$/.test(cs)||cs==='UCS2';if(cs==='UCS2')be=false;var w=[];if(cp>=0x10000){if(/UCS/.test(cs))return null;var h=0xD800+((cp-0x10000)>>10),l=0xDC00+((cp-0x10000)&1023);w=[h,l]}else w=[cp];
    var o=[];w.forEach(function(v){o.push.apply(o,be?[v>>8,v&255]:[v&255,v>>8])});return o}
  if(/^(UTF32|UCS4)/.test(cs)){var b4=/BE$/.test(cs)||cs==='UCS4';return b4?[cp>>>24&255,cp>>16&255,cp>>8&255,cp&255]:[cp&255,cp>>8&255,cp>>16&255,cp>>>24&255]}
  if(MB[cs]){var m=mbBack(cs).get(cp);return m?m.slice():null}
  var b=sbTable(cs).back.get(cp);return b===undefined?null:[b];
}
function icBom(cs){return cs==='UTF16'?[0xFF,0xFE]:cs==='UTF32'?[0xFF,0xFE,0,0]:[]}
function linesOfBytes(u){ /* text as text; anything else a character a byte, as a program writes bytes */
  var t,raw=false;try{t=new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){raw=true;t='';for(var i=0;i<u.length;i++){var c=u[i];t+=String.fromCharCode(c>=1&&c<=5?0xE000+c:c)}}
  var L=P.lines(t);if(raw)L.raw=true;return L;
}
function iconv(a){
  var from=null,to=null,c=false,sil=false,outF=null,files=[],end=false,LO={'--list':'-l','--silent':'-s','--help':'-?','--usage':null,'--version':'-V','--verbose':null};
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if(end||x==='-'||x.charAt(0)!=='-'){files.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--from-code(?:=(.*))?$/.exec(x))){from=m[1]!==undefined?m[1]:a[++i];continue}
    if((m=/^--to-code(?:=(.*))?$/.exec(x))){to=m[1]!==undefined?m[1]:a[++i];continue}
    if((m=/^--output(?:=(.*))?$/.exec(x))){outF=m[1]!==undefined?m[1]:a[++i];continue}
    if(x==='--list'){icList();return}
    if(/^--/.test(x)&&!P.has(LO,x)){err("iconv: unrecognized option '"+x+"'");err("Try `iconv --help' or `iconv --usage' for more information.");st(64);return}
    if(/^--/.test(x))return false;
    for(var j=1;j<x.length;j++){var ch=x.charAt(j);
      if(ch==='l'){icList();return}else if(ch==='c')c=true;else if(ch==='s')sil=true;
      else if('fto'.indexOf(ch)>=0){var v=x.slice(j+1)||a[++i];if(v===undefined){err("iconv: option requires an argument -- '"+ch+"'");err("Try `iconv --help' or `iconv --usage' for more information.");st(64);return}if(ch==='f')from=v;else if(ch==='t')to=v;else outF=v;break}
      else if(ch==='?'||ch==='V')return false;
      else{err("iconv: invalid option -- '"+ch+"'");err("Try `iconv --help' or `iconv --usage' for more information.");st(64);return}}
  }
  var fromN=from===null?'UTF-8':from,toN=to===null?'UTF-8':to,flags=(toN.match(/\/\/[^\/]*/g)||[]).join('').toUpperCase();
  var fBase=fromN.replace(/\/\/.*$/,''),tBase=toN.replace(/\/\/.*$/,''),fk=fBase===''?'utf8':csKey(fBase),tk=tBase===''?'utf8':csKey(tBase);
  if(!fk||!tk){
    if(!fk&&!tk)err("iconv: conversions from `"+fBase+"' and to `"+tBase+"' are not supported");else if(!fk)err("iconv: conversion from `"+fBase+"' is not supported");else err("iconv: conversion to `"+tBase+"' is not supported");
    err("Try `iconv --help' or `iconv --usage' for more information.");st(1);return}
  var tr=/TRANSLIT/.test(flags),ign=/IGNORE/.test(flags)||c,rc=0,outB=[],bomDone=false,IN=D.progIn;
  function conv(u){ /* the bytes it makes, then what it says: false when it stops */
    var r=icDecode(fk,u),cps=r[0],at=r[1],bad=r[2],o=[],msg=null;
    if(!bomDone){o=icBom(tk);bomDone=true}
    for(var k=0;k<cps.length;k++){var e=icEncode1(tk,cps[k]);
      if(e===null&&tr){var t=translit(cps[k]),ee=[];for(var q=0;q<t.length;q++){var e1=icEncode1(tk,t.charCodeAt(q));if(e1)ee=ee.concat(e1)}e=ee}
      if(e===null){if(ign){rc=1;continue}msg='iconv: illegal input sequence at position '+at[k];break}
      o.push.apply(o,e)}
    if(msg===null&&bad&&bad.bad!==undefined&&ign&&fk==='utf8'){emitB(o);rc=1;return conv(u.subarray(bad.bad+1))} /* -c: skip what cannot be read, and go on */
    if(msg===null&&bad)msg=bad.inc!==undefined?'iconv: incomplete character or shift sequence at end of buffer':'iconv: illegal input sequence at position '+bad.bad;
    if(msg===null&&/IGNORE/.test(flags)&&rc&&!c)msg='iconv: illegal input sequence at position '+u.length;
    emitB(o);
    if(msg){err(msg);return /IGNORE/.test(flags)&&!bad}
    return true;
  }
  var keep=[];
  function emitB(o){if(outF!==null){keep.push(o);return}if(o.length)say(linesOfBytes(new Uint8Array(o)))}
  function finish(){
    if(outF!==null){var L=linesOfBytes(new Uint8Array([].concat.apply([],keep)));if(!P.writeFile(outF,L,false)){err('iconv: cannot open output file: Permission denied');st(1);return}}
    if(rc)st(rc);
  }
  if(!files.length)files=['-'];
  var stop=false;
  files.forEach(function(f){P.queue(function(){
    if(stop)return;
    var u;
    if(f==='-'){var L=IN||P.stdin()||[];u=D.bytesOf(L);IN=[]}
    else{var n0=P.find(f),n=n0&&P.unread(n0);if(!n0||!n||n0.type==='d'){err('iconv: cannot open input file `'+f+"': "+(!n0?'No such file or directory':n0.type==='d'?'Is a directory':'Permission denied'));rc=1;return}u=D.bytesOf(P.text(n))}
    if(!conv(u)){rc=1;stop=true}
  })});
  P.queue(finish);
}

/* ---------- sysctl: the kernel's parameters as this server's own kernel (6.12.117, two processors, 2 GiB) gives them to the guest,
   after systemd-sysctl has applied /usr/lib/sysctl.d; root may set them, for the session ---------- */
var SYSL=["abi.vsyscall32 = 1", "crypto.fips_enabled = 0", "crypto.fips_name = Linux Kernel Cryptographic API", "crypto.fips_version = 6.12.117+deb13-amd64", "debug.exception-trace = 1", "debug.kprobes-optimization = 1", "dev.hpet.max-user-freq = 64", "dev.mac_hid.mouse_button2_keycode = 97", "dev.mac_hid.mouse_button3_keycode = 100", "dev.mac_hid.mouse_button_emulation = 0", "dev.scsi.logging_level = 0", "dev.tty.ldisc_autoload = 1", "dev.tty.legacy_tiocsti = 0", "fs.aio-max-nr = 65536", "fs.aio-nr = 0", "fs.dentry-state = 6023\t78\t45\t0\t0\t0", "fs.dir-notify-enable = 1", "fs.epoll.max_user_watches = 426050", "fs.fanotify.max_queued_events = 16384", "fs.fanotify.max_user_groups = 128", "fs.fanotify.max_user_marks = 15701", "fs.file-max = 190803", "fs.file-nr = 0\t0\t190803", "fs.inode-nr = 6063\t0", "fs.inode-state = 6063\t0\t0\t0\t0\t0\t0", "fs.inotify.max_queued_events = 16384", "fs.inotify.max_user_instances = 128", "fs.inotify.max_user_watches = 14755", "fs.lease-break-time = 45", "fs.leases-enable = 1", "fs.mount-max = 100000", "fs.mqueue.msg_default = 10", "fs.mqueue.msg_max = 10", "fs.mqueue.msgsize_default = 8192", "fs.mqueue.msgsize_max = 8192", "fs.mqueue.queues_max = 256", "fs.nr_open = 1048576", "fs.overflowgid = 65534", "fs.overflowuid = 65534", "fs.pipe-max-size = 1048576", "fs.pipe-user-pages-hard = 0", "fs.pipe-user-pages-soft = 16384", "fs.protected_fifos = 1", "fs.protected_hardlinks = 1", "fs.protected_regular = 2", "fs.protected_symlinks = 1", "fs.quota.allocated_dquots = 0", "fs.quota.cache_hits = 0", "fs.quota.drops = 0", "fs.quota.free_dquots = 0", "fs.quota.lookups = 0", "fs.quota.reads = 0", "fs.quota.syncs = 0", "fs.quota.writes = 0", "fs.suid_dumpable = 0", "fs.verity.require_signatures = 0", "kernel.acct = 4\t2\t30", "kernel.acpi_video_flags = 0", "sysctl: permission denied on key 'kernel.apparmor_display_secid_mode'", "sysctl: permission denied on key 'kernel.apparmor_restrict_unprivileged_unconfined'", "kernel.arch = x86_64", "kernel.auto_msgmni = 0", "kernel.bootloader_type = 176", "kernel.bootloader_version = 0", "kernel.bpf_stats_enabled = 0", "sysctl: permission denied on key 'kernel.cad_pid'", "kernel.cap_last_cap = 40", "kernel.core_file_note_size_limit = 4194304", "kernel.core_pattern = core", "kernel.core_pipe_limit = 0", "kernel.core_sort_vma = 0", "kernel.core_uses_pid = 1", "kernel.ctrl-alt-del = 1", "kernel.dmesg_restrict = 1", "kernel.domainname = (none)", "kernel.firmware_config.force_sysfs_fallback = 0", "kernel.firmware_config.ignore_sysfs_fallback = 0", "kernel.ftrace_dump_on_oops = 0", "kernel.ftrace_enabled = 1", "kernel.hardlockup_all_cpu_backtrace = 0", "kernel.hardlockup_panic = 0", "kernel.hostname = operator", "kernel.hung_task_all_cpu_backtrace = 0", "kernel.hung_task_check_count = 4194304", "kernel.hung_task_check_interval_secs = 0", "kernel.hung_task_panic = 0", "kernel.hung_task_timeout_secs = 120", "kernel.hung_task_warnings = 10", "kernel.io_delay_type = 0", "kernel.io_uring_disabled = 0", "kernel.io_uring_group = -1", "kernel.kexec_load_disabled = 0", "kernel.kexec_load_limit_panic = -1", "kernel.kexec_load_limit_reboot = -1", "kernel.keys.gc_delay = 300", "kernel.keys.maxbytes = 20000", "kernel.keys.maxkeys = 200", "kernel.keys.persistent_keyring_expiry = 259200", "kernel.keys.root_maxbytes = 25000000", "kernel.keys.root_maxkeys = 1000000", "kernel.kptr_restrict = 0", "kernel.max_lock_depth = 1024", "kernel.max_rcu_stall_to_panic = 0", "kernel.modprobe = /sbin/modprobe", "kernel.modules_disabled = 0", "kernel.msg_next_id = -1", "kernel.msgmax = 8192", "kernel.msgmnb = 16384", "kernel.msgmni = 32000", "kernel.ngroups_max = 65536", "kernel.nmi_watchdog = 0", "kernel.ns_last_pid = 175", "kernel.numa_balancing = 0", "kernel.numa_balancing_promote_rate_limit_MBps = 65536", "kernel.oops_all_cpu_backtrace = 0", "kernel.oops_limit = 10000", "kernel.osrelease = 6.12.117+deb13-amd64", "kernel.ostype = Linux", "kernel.overflowgid = 65534", "kernel.overflowuid = 65534", "kernel.panic = -1", "kernel.panic_on_io_nmi = 0", "kernel.panic_on_oops = 0", "kernel.panic_on_rcu_stall = 0", "kernel.panic_on_unrecovered_nmi = 0", "kernel.panic_on_warn = 0", "kernel.panic_print = 0", "kernel.perf_cpu_time_max_percent = 25", "kernel.perf_event_max_contexts_per_stack = 8", "kernel.perf_event_max_sample_rate = 100000", "kernel.perf_event_max_stack = 127", "kernel.perf_event_mlock_kb = 516", "kernel.perf_event_paranoid = 3", "kernel.pid_max = 4194304", "kernel.poweroff_cmd = /sbin/poweroff", "kernel.print-fatal-signals = 0", "kernel.printk = 0\t4\t1\t7", "kernel.printk_delay = 0", "kernel.printk_devkmsg = ratelimit", "kernel.printk_ratelimit = 5", "kernel.printk_ratelimit_burst = 10", "kernel.pty.max = 4096", "kernel.pty.nr = 0", "kernel.pty.reserve = 1024", "kernel.random.boot_id = 84a37adb-b52b-4b5b-86da-a1d6cf47b376", "kernel.random.entropy_avail = 256", "kernel.random.poolsize = 256", "kernel.random.urandom_min_reseed_secs = 60", "kernel.random.uuid = 4f01d9d5-aa0b-4b9f-ac86-715fb2d38ae4", "kernel.random.write_wakeup_threshold = 256", "kernel.randomize_va_space = 2", "kernel.real-root-dev = 0", "kernel.sched_autogroup_enabled = 1", "kernel.sched_cfs_bandwidth_slice_us = 5000", "kernel.sched_deadline_period_max_us = 4194304", "kernel.sched_deadline_period_min_us = 100", "kernel.sched_rr_timeslice_ms = 100", "kernel.sched_rt_period_us = 1000000", "kernel.sched_rt_runtime_us = 950000", "kernel.sched_schedstats = 0", "kernel.seccomp.actions_avail = kill_process kill_thread trap errno user_notif trace log allow", "kernel.seccomp.actions_logged = kill_process kill_thread trap errno user_notif trace log", "kernel.sem = 32000\t1024000000\t500\t32000", "kernel.sem_next_id = -1", "kernel.sg-big-buff = 32768", "kernel.shm_next_id = -1", "kernel.shm_rmid_forced = 0", "kernel.shmall = 18446744073692774399", "kernel.shmmax = 18446744073692774399", "kernel.shmmni = 4096", "kernel.soft_watchdog = 1", "kernel.softlockup_all_cpu_backtrace = 0", "kernel.softlockup_panic = 0", "kernel.split_lock_mitigate = 1", "kernel.stack_tracer_enabled = 0", "kernel.sysctl_writes_strict = 1", "kernel.sysrq = 438", "kernel.tainted = 0", "kernel.task_delayacct = 0", "kernel.threads-max = 14949", "kernel.timer_migration = 1", "kernel.traceoff_on_warning = 0", "kernel.tracepoint_printk = 0", "kernel.unknown_nmi_panic = 0", "kernel.unprivileged_bpf_disabled = 2", "sysctl: permission denied on key 'kernel.unprivileged_userns_apparmor_policy'", "kernel.unprivileged_userns_clone = 1", "sysctl: permission denied on key 'kernel.usermodehelper.bset'", "sysctl: permission denied on key 'kernel.usermodehelper.inheritable'", "kernel.version = #1 SMP PREEMPT_DYNAMIC Debian 6.12.117-1 (2026-11-12)", "kernel.warn_limit = 0", "kernel.watchdog = 1", "kernel.watchdog_cpumask = 0-1", "kernel.watchdog_thresh = 10", "kernel.yama.ptrace_scope = 0", "net.core.bpf_jit_enable = 1", "sysctl: permission denied on key 'net.core.bpf_jit_harden'", "sysctl: permission denied on key 'net.core.bpf_jit_kallsyms'", "sysctl: permission denied on key 'net.core.bpf_jit_limit'", "net.core.busy_poll = 0", "net.core.busy_read = 0", "net.core.default_qdisc = fq_codel", "net.core.dev_weight = 64", "net.core.dev_weight_rx_bias = 1", "net.core.dev_weight_tx_bias = 1", "net.core.devconf_inherit_init_net = 0", "net.core.fb_tunnels_only_for_init_net = 0", "net.core.flow_limit_cpu_bitmap = 0", "net.core.flow_limit_table_len = 4096", "net.core.gro_normal_batch = 8", "net.core.high_order_alloc_disable = 0", "net.core.max_skb_frags = 17", "net.core.mem_pcpu_rsv = 256", "net.core.message_burst = 10", "net.core.message_cost = 5", "net.core.netdev_budget = 300", "net.core.netdev_budget_usecs = 8000", "net.core.netdev_max_backlog = 1000", "net.core.netdev_rss_key = 00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00", "net.core.netdev_tstamp_prequeue = 1", "net.core.netdev_unregister_timeout_secs = 10", "net.core.optmem_max = 131072", "net.core.rmem_default = 212992", "net.core.rmem_max = 212992", "net.core.rps_default_mask = 0", "net.core.rps_sock_flow_entries = 0", "net.core.skb_defer_max = 64", "net.core.somaxconn = 4096", "net.core.tstamp_allow_data = 1", "net.core.txrehash = 1", "net.core.warnings = 0", "net.core.wmem_default = 212992", "net.core.wmem_max = 212992", "net.core.xfrm_acq_expires = 30", "net.core.xfrm_aevent_etime = 10", "net.core.xfrm_aevent_rseqth = 2", "net.core.xfrm_larval_drop = 1", "net.ipv4.cipso_cache_bucket_size = 10", "net.ipv4.cipso_cache_enable = 1", "net.ipv4.cipso_rbm_optfmt = 0", "net.ipv4.cipso_rbm_strictvalid = 1", "net.ipv4.conf.all.accept_local = 0", "net.ipv4.conf.all.accept_redirects = 1", "net.ipv4.conf.all.accept_source_route = 0", "net.ipv4.conf.all.arp_accept = 0", "net.ipv4.conf.all.arp_announce = 0", "net.ipv4.conf.all.arp_evict_nocarrier = 1", "net.ipv4.conf.all.arp_filter = 0", "net.ipv4.conf.all.arp_ignore = 0", "net.ipv4.conf.all.arp_notify = 0", "net.ipv4.conf.all.bc_forwarding = 0", "net.ipv4.conf.all.bootp_relay = 0", "net.ipv4.conf.all.disable_policy = 0", "net.ipv4.conf.all.disable_xfrm = 0", "net.ipv4.conf.all.drop_gratuitous_arp = 0", "net.ipv4.conf.all.drop_unicast_in_l2_multicast = 0", "net.ipv4.conf.all.force_igmp_version = 0", "net.ipv4.conf.all.forwarding = 0", "net.ipv4.conf.all.igmpv2_unsolicited_report_interval = 10000", "net.ipv4.conf.all.igmpv3_unsolicited_report_interval = 1000", "net.ipv4.conf.all.ignore_routes_with_linkdown = 0", "net.ipv4.conf.all.log_martians = 0", "net.ipv4.conf.all.mc_forwarding = 0", "net.ipv4.conf.all.medium_id = 0", "net.ipv4.conf.all.promote_secondaries = 0", "net.ipv4.conf.all.proxy_arp = 0", "net.ipv4.conf.all.proxy_arp_pvlan = 0", "net.ipv4.conf.all.route_localnet = 0", "net.ipv4.conf.all.rp_filter = 0", "net.ipv4.conf.all.secure_redirects = 1", "net.ipv4.conf.all.send_redirects = 1", "net.ipv4.conf.all.shared_media = 1", "net.ipv4.conf.all.src_valid_mark = 0", "net.ipv4.conf.all.tag = 0", "net.ipv4.conf.default.accept_local = 0", "net.ipv4.conf.default.accept_redirects = 1", "net.ipv4.conf.default.accept_source_route = 0", "net.ipv4.conf.default.arp_accept = 0", "net.ipv4.conf.default.arp_announce = 0", "net.ipv4.conf.default.arp_evict_nocarrier = 1", "net.ipv4.conf.default.arp_filter = 0", "net.ipv4.conf.default.arp_ignore = 0", "net.ipv4.conf.default.arp_notify = 0", "net.ipv4.conf.default.bc_forwarding = 0", "net.ipv4.conf.default.bootp_relay = 0", "net.ipv4.conf.default.disable_policy = 0", "net.ipv4.conf.default.disable_xfrm = 0", "net.ipv4.conf.default.drop_gratuitous_arp = 0", "net.ipv4.conf.default.drop_unicast_in_l2_multicast = 0", "net.ipv4.conf.default.force_igmp_version = 0", "net.ipv4.conf.default.forwarding = 0", "net.ipv4.conf.default.igmpv2_unsolicited_report_interval = 10000", "net.ipv4.conf.default.igmpv3_unsolicited_report_interval = 1000", "net.ipv4.conf.default.ignore_routes_with_linkdown = 0", "net.ipv4.conf.default.log_martians = 0", "net.ipv4.conf.default.mc_forwarding = 0", "net.ipv4.conf.default.medium_id = 0", "net.ipv4.conf.default.promote_secondaries = 1", "net.ipv4.conf.default.proxy_arp = 0", "net.ipv4.conf.default.proxy_arp_pvlan = 0", "net.ipv4.conf.default.route_localnet = 0", "net.ipv4.conf.default.rp_filter = 2", "net.ipv4.conf.default.secure_redirects = 1", "net.ipv4.conf.default.send_redirects = 1", "net.ipv4.conf.default.shared_media = 1", "net.ipv4.conf.default.src_valid_mark = 0", "net.ipv4.conf.default.tag = 0", "net.ipv4.conf.ens3.accept_local = 0", "net.ipv4.conf.ens3.accept_redirects = 1", "net.ipv4.conf.ens3.accept_source_route = 0", "net.ipv4.conf.ens3.arp_accept = 0", "net.ipv4.conf.ens3.arp_announce = 0", "net.ipv4.conf.ens3.arp_evict_nocarrier = 1", "net.ipv4.conf.ens3.arp_filter = 0", "net.ipv4.conf.ens3.arp_ignore = 0", "net.ipv4.conf.ens3.arp_notify = 0", "net.ipv4.conf.ens3.bc_forwarding = 0", "net.ipv4.conf.ens3.bootp_relay = 0", "net.ipv4.conf.ens3.disable_policy = 0", "net.ipv4.conf.ens3.disable_xfrm = 0", "net.ipv4.conf.ens3.drop_gratuitous_arp = 0", "net.ipv4.conf.ens3.drop_unicast_in_l2_multicast = 0", "net.ipv4.conf.ens3.force_igmp_version = 0", "net.ipv4.conf.ens3.forwarding = 0", "net.ipv4.conf.ens3.igmpv2_unsolicited_report_interval = 10000", "net.ipv4.conf.ens3.igmpv3_unsolicited_report_interval = 1000", "net.ipv4.conf.ens3.ignore_routes_with_linkdown = 0", "net.ipv4.conf.ens3.log_martians = 0", "net.ipv4.conf.ens3.mc_forwarding = 0", "net.ipv4.conf.ens3.medium_id = 0", "net.ipv4.conf.ens3.promote_secondaries = 1", "net.ipv4.conf.ens3.proxy_arp = 0", "net.ipv4.conf.ens3.proxy_arp_pvlan = 0", "net.ipv4.conf.ens3.route_localnet = 0", "net.ipv4.conf.ens3.rp_filter = 2", "net.ipv4.conf.ens3.secure_redirects = 1", "net.ipv4.conf.ens3.send_redirects = 1", "net.ipv4.conf.ens3.shared_media = 1", "net.ipv4.conf.ens3.src_valid_mark = 0", "net.ipv4.conf.ens3.tag = 0", "net.ipv4.conf.lo.accept_local = 0", "net.ipv4.conf.lo.accept_redirects = 1", "net.ipv4.conf.lo.accept_source_route = 0", "net.ipv4.conf.lo.arp_accept = 0", "net.ipv4.conf.lo.arp_announce = 0", "net.ipv4.conf.lo.arp_evict_nocarrier = 1", "net.ipv4.conf.lo.arp_filter = 0", "net.ipv4.conf.lo.arp_ignore = 0", "net.ipv4.conf.lo.arp_notify = 0", "net.ipv4.conf.lo.bc_forwarding = 0", "net.ipv4.conf.lo.bootp_relay = 0", "net.ipv4.conf.lo.disable_policy = 1", "net.ipv4.conf.lo.disable_xfrm = 1", "net.ipv4.conf.lo.drop_gratuitous_arp = 0", "net.ipv4.conf.lo.drop_unicast_in_l2_multicast = 0", "net.ipv4.conf.lo.force_igmp_version = 0", "net.ipv4.conf.lo.forwarding = 0", "net.ipv4.conf.lo.igmpv2_unsolicited_report_interval = 10000", "net.ipv4.conf.lo.igmpv3_unsolicited_report_interval = 1000", "net.ipv4.conf.lo.ignore_routes_with_linkdown = 0", "net.ipv4.conf.lo.log_martians = 0", "net.ipv4.conf.lo.mc_forwarding = 0", "net.ipv4.conf.lo.medium_id = 0", "net.ipv4.conf.lo.promote_secondaries = 1", "net.ipv4.conf.lo.proxy_arp = 0", "net.ipv4.conf.lo.proxy_arp_pvlan = 0", "net.ipv4.conf.lo.route_localnet = 0", "net.ipv4.conf.lo.rp_filter = 2", "net.ipv4.conf.lo.secure_redirects = 1", "net.ipv4.conf.lo.send_redirects = 1", "net.ipv4.conf.lo.shared_media = 1", "net.ipv4.conf.lo.src_valid_mark = 0", "net.ipv4.conf.lo.tag = 0", "net.ipv4.fib_multipath_hash_fields = 7", "net.ipv4.fib_multipath_hash_policy = 0", "net.ipv4.fib_multipath_hash_seed = 0", "net.ipv4.fib_multipath_use_neigh = 0", "net.ipv4.fib_notify_on_flag_change = 0", "net.ipv4.fib_sync_mem = 524288", "net.ipv4.fwmark_reflect = 0", "net.ipv4.icmp_echo_enable_probe = 0", "net.ipv4.icmp_echo_ignore_all = 0", "net.ipv4.icmp_echo_ignore_broadcasts = 1", "net.ipv4.icmp_errors_use_inbound_ifaddr = 0", "net.ipv4.icmp_ignore_bogus_error_responses = 1", "net.ipv4.icmp_msgs_burst = 50", "net.ipv4.icmp_msgs_per_sec = 1000", "net.ipv4.icmp_ratelimit = 1000", "net.ipv4.icmp_ratemask = 6168", "net.ipv4.igmp_link_local_mcast_reports = 1", "net.ipv4.igmp_max_memberships = 20", "net.ipv4.igmp_max_msf = 10", "net.ipv4.igmp_qrv = 2", "net.ipv4.inet_peer_maxttl = 600", "net.ipv4.inet_peer_minttl = 120", "net.ipv4.inet_peer_threshold = 65664", "net.ipv4.ip_autobind_reuse = 0", "net.ipv4.ip_default_ttl = 64", "net.ipv4.ip_dynaddr = 0", "net.ipv4.ip_early_demux = 1", "net.ipv4.ip_forward = 0", "net.ipv4.ip_forward_update_priority = 1", "net.ipv4.ip_forward_use_pmtu = 0", "net.ipv4.ip_local_port_range = 32768\t60999", "net.ipv4.ip_local_reserved_ports = ", "net.ipv4.ip_no_pmtu_disc = 0", "net.ipv4.ip_nonlocal_bind = 0", "net.ipv4.ip_unprivileged_port_start = 1024", "net.ipv4.ipfrag_high_thresh = 4194304", "net.ipv4.ipfrag_low_thresh = 3145728", "net.ipv4.ipfrag_max_dist = 64", "net.ipv4.ipfrag_secret_interval = 0", "net.ipv4.ipfrag_time = 30", "net.ipv4.neigh.default.anycast_delay = 100", "net.ipv4.neigh.default.app_solicit = 0", "net.ipv4.neigh.default.base_reachable_time_ms = 30000", "net.ipv4.neigh.default.delay_first_probe_time = 5", "net.ipv4.neigh.default.gc_interval = 30", "net.ipv4.neigh.default.gc_stale_time = 60", "net.ipv4.neigh.default.gc_thresh1 = 128", "net.ipv4.neigh.default.gc_thresh2 = 512", "net.ipv4.neigh.default.gc_thresh3 = 1024", "net.ipv4.neigh.default.interval_probe_time_ms = 5000", "net.ipv4.neigh.default.locktime = 100", "net.ipv4.neigh.default.mcast_resolicit = 0", "net.ipv4.neigh.default.mcast_solicit = 3", "net.ipv4.neigh.default.proxy_delay = 80", "net.ipv4.neigh.default.proxy_qlen = 64", "net.ipv4.neigh.default.retrans_time_ms = 1000", "net.ipv4.neigh.default.ucast_solicit = 3", "net.ipv4.neigh.default.unres_qlen = 101", "net.ipv4.neigh.default.unres_qlen_bytes = 212992", "net.ipv4.neigh.ens3.anycast_delay = 100", "net.ipv4.neigh.ens3.app_solicit = 0", "net.ipv4.neigh.ens3.base_reachable_time_ms = 30000", "net.ipv4.neigh.ens3.delay_first_probe_time = 5", "net.ipv4.neigh.ens3.gc_stale_time = 60", "net.ipv4.neigh.ens3.interval_probe_time_ms = 5000", "net.ipv4.neigh.ens3.locktime = 100", "net.ipv4.neigh.ens3.mcast_resolicit = 0", "net.ipv4.neigh.ens3.mcast_solicit = 3", "net.ipv4.neigh.ens3.proxy_delay = 80", "net.ipv4.neigh.ens3.proxy_qlen = 64", "net.ipv4.neigh.ens3.retrans_time_ms = 1000", "net.ipv4.neigh.ens3.ucast_solicit = 3", "net.ipv4.neigh.ens3.unres_qlen = 101", "net.ipv4.neigh.ens3.unres_qlen_bytes = 212992", "net.ipv4.neigh.lo.anycast_delay = 100", "net.ipv4.neigh.lo.app_solicit = 0", "net.ipv4.neigh.lo.base_reachable_time_ms = 30000", "net.ipv4.neigh.lo.delay_first_probe_time = 5", "net.ipv4.neigh.lo.gc_stale_time = 60", "net.ipv4.neigh.lo.interval_probe_time_ms = 5000", "net.ipv4.neigh.lo.locktime = 100", "net.ipv4.neigh.lo.mcast_resolicit = 0", "net.ipv4.neigh.lo.mcast_solicit = 3", "net.ipv4.neigh.lo.proxy_delay = 80", "net.ipv4.neigh.lo.proxy_qlen = 64", "net.ipv4.neigh.lo.retrans_time_ms = 1000", "net.ipv4.neigh.lo.ucast_solicit = 3", "net.ipv4.neigh.lo.unres_qlen = 101", "net.ipv4.neigh.lo.unres_qlen_bytes = 212992", "net.ipv4.nexthop_compat_mode = 1", "net.ipv4.ping_group_range = 0\t2147483647", "net.ipv4.raw_l3mdev_accept = 1", "net.ipv4.route.error_burst = 1250", "net.ipv4.route.error_cost = 250", "net.ipv4.route.gc_elasticity = 8", "net.ipv4.route.gc_interval = 60", "net.ipv4.route.gc_min_interval = 0", "net.ipv4.route.gc_min_interval_ms = 500", "net.ipv4.route.gc_thresh = -1", "net.ipv4.route.gc_timeout = 300", "net.ipv4.route.max_size = 2147483647", "net.ipv4.route.min_adv_mss = 256", "net.ipv4.route.min_pmtu = 552", "net.ipv4.route.mtu_expires = 600", "net.ipv4.route.redirect_load = 5", "net.ipv4.route.redirect_number = 9", "net.ipv4.route.redirect_silence = 5120", "net.ipv4.tcp_abort_on_overflow = 0", "net.ipv4.tcp_adv_win_scale = 1", "net.ipv4.tcp_allowed_congestion_control = reno cubic", "net.ipv4.tcp_app_win = 31", "net.ipv4.tcp_autocorking = 1", "net.ipv4.tcp_available_congestion_control = reno cubic", "net.ipv4.tcp_available_ulp = mptcp", "net.ipv4.tcp_backlog_ack_defer = 1", "net.ipv4.tcp_base_mss = 1024", "net.ipv4.tcp_challenge_ack_limit = 2147483647", "net.ipv4.tcp_child_ehash_entries = 0", "net.ipv4.tcp_comp_sack_delay_ns = 1000000", "net.ipv4.tcp_comp_sack_nr = 44", "net.ipv4.tcp_comp_sack_slack_ns = 100000", "net.ipv4.tcp_congestion_control = cubic", "net.ipv4.tcp_dsack = 1", "net.ipv4.tcp_early_demux = 1", "net.ipv4.tcp_early_retrans = 3", "net.ipv4.tcp_ecn = 2", "net.ipv4.tcp_ecn_fallback = 1", "net.ipv4.tcp_ehash_entries = 16384", "net.ipv4.tcp_fack = 0", "net.ipv4.tcp_fastopen = 1", "net.ipv4.tcp_fastopen_blackhole_timeout_sec = 0", "sysctl: permission denied on key 'net.ipv4.tcp_fastopen_key'", "net.ipv4.tcp_fin_timeout = 60", "net.ipv4.tcp_frto = 2", "net.ipv4.tcp_fwmark_accept = 0", "net.ipv4.tcp_invalid_ratelimit = 500", "net.ipv4.tcp_keepalive_intvl = 75", "net.ipv4.tcp_keepalive_probes = 9", "net.ipv4.tcp_keepalive_time = 7200", "net.ipv4.tcp_l3mdev_accept = 0", "net.ipv4.tcp_limit_output_bytes = 1048576", "net.ipv4.tcp_low_latency = 0", "net.ipv4.tcp_max_orphans = 8192", "net.ipv4.tcp_max_reordering = 300", "net.ipv4.tcp_max_syn_backlog = 128", "net.ipv4.tcp_max_tw_buckets = 8192", "net.ipv4.tcp_mem = 21636\t28849\t43272", "net.ipv4.tcp_migrate_req = 0", "net.ipv4.tcp_min_rtt_wlen = 300", "net.ipv4.tcp_min_snd_mss = 48", "net.ipv4.tcp_min_tso_segs = 2", "net.ipv4.tcp_moderate_rcvbuf = 1", "net.ipv4.tcp_mtu_probe_floor = 48", "net.ipv4.tcp_mtu_probing = 0", "net.ipv4.tcp_no_metrics_save = 0", "net.ipv4.tcp_no_ssthresh_metrics_save = 1", "net.ipv4.tcp_notsent_lowat = 4294967295", "net.ipv4.tcp_orphan_retries = 0", "net.ipv4.tcp_pacing_ca_ratio = 120", "net.ipv4.tcp_pacing_ss_ratio = 200", "net.ipv4.tcp_pingpong_thresh = 1", "net.ipv4.tcp_plb_cong_thresh = 128", "net.ipv4.tcp_plb_enabled = 0", "net.ipv4.tcp_plb_idle_rehash_rounds = 3", "net.ipv4.tcp_plb_rehash_rounds = 12", "net.ipv4.tcp_plb_suspend_rto_sec = 60", "net.ipv4.tcp_probe_interval = 600", "net.ipv4.tcp_probe_threshold = 8", "net.ipv4.tcp_recovery = 1", "net.ipv4.tcp_reflect_tos = 0", "net.ipv4.tcp_reordering = 3", "net.ipv4.tcp_retrans_collapse = 1", "net.ipv4.tcp_retries1 = 3", "net.ipv4.tcp_retries2 = 15", "net.ipv4.tcp_rfc1337 = 0", "net.ipv4.tcp_rmem = 4096\t131072\t6291456", "net.ipv4.tcp_rto_min_us = 200000", "net.ipv4.tcp_sack = 1", "net.ipv4.tcp_shrink_window = 0", "net.ipv4.tcp_slow_start_after_idle = 1", "net.ipv4.tcp_stdurg = 0", "net.ipv4.tcp_syn_linear_timeouts = 4", "net.ipv4.tcp_syn_retries = 6", "net.ipv4.tcp_synack_retries = 5", "net.ipv4.tcp_syncookies = 1", "net.ipv4.tcp_thin_linear_timeouts = 0", "net.ipv4.tcp_timestamps = 1", "net.ipv4.tcp_tso_rtt_log = 9", "net.ipv4.tcp_tso_win_divisor = 3", "net.ipv4.tcp_tw_reuse = 2", "net.ipv4.tcp_window_scaling = 1", "net.ipv4.tcp_wmem = 4096\t16384\t4194304", "net.ipv4.tcp_workaround_signed_windows = 0", "net.ipv4.udp_child_hash_entries = 0", "net.ipv4.udp_early_demux = 1", "net.ipv4.udp_hash_entries = 1024", "net.ipv4.udp_l3mdev_accept = 0", "net.ipv4.udp_mem = 43272\t57699\t86544", "net.ipv4.udp_rmem_min = 4096", "net.ipv4.udp_wmem_min = 4096", "net.ipv4.xfrm4_gc_thresh = 32768", "net.ipv6.anycast_src_echo_reply = 0", "net.ipv6.auto_flowlabels = 1", "net.ipv6.bindv6only = 0", "net.ipv6.calipso_cache_bucket_size = 10", "net.ipv6.calipso_cache_enable = 1", "net.ipv6.conf.all.accept_dad = 0", "net.ipv6.conf.all.accept_ra = 1", "net.ipv6.conf.all.accept_ra_defrtr = 1", "net.ipv6.conf.all.accept_ra_from_local = 0", "net.ipv6.conf.all.accept_ra_min_hop_limit = 1", "net.ipv6.conf.all.accept_ra_min_lft = 0", "net.ipv6.conf.all.accept_ra_mtu = 1", "net.ipv6.conf.all.accept_ra_pinfo = 1", "net.ipv6.conf.all.accept_ra_rt_info_max_plen = 0", "net.ipv6.conf.all.accept_ra_rt_info_min_plen = 0", "net.ipv6.conf.all.accept_ra_rtr_pref = 1", "net.ipv6.conf.all.accept_redirects = 1", "net.ipv6.conf.all.accept_source_route = 0", "net.ipv6.conf.all.accept_untracked_na = 0", "net.ipv6.conf.all.addr_gen_mode = 0", "net.ipv6.conf.all.autoconf = 1", "net.ipv6.conf.all.dad_transmits = 1", "net.ipv6.conf.all.disable_ipv6 = 0", "net.ipv6.conf.all.disable_policy = 0", "net.ipv6.conf.all.drop_unicast_in_l2_multicast = 0", "net.ipv6.conf.all.drop_unsolicited_na = 0", "net.ipv6.conf.all.enhanced_dad = 1", "net.ipv6.conf.all.force_mld_version = 0", "net.ipv6.conf.all.force_tllao = 0", "net.ipv6.conf.all.forwarding = 0", "net.ipv6.conf.all.hop_limit = 64", "net.ipv6.conf.all.ignore_routes_with_linkdown = 0", "net.ipv6.conf.all.ioam6_enabled = 0", "net.ipv6.conf.all.ioam6_id = 65535", "net.ipv6.conf.all.ioam6_id_wide = 4294967295", "net.ipv6.conf.all.keep_addr_on_down = 0", "net.ipv6.conf.all.max_addresses = 16", "net.ipv6.conf.all.max_desync_factor = 600", "net.ipv6.conf.all.mc_forwarding = 0", "net.ipv6.conf.all.mldv1_unsolicited_report_interval = 10000", "net.ipv6.conf.all.mldv2_unsolicited_report_interval = 1000", "net.ipv6.conf.all.mtu = 1280", "net.ipv6.conf.all.ndisc_evict_nocarrier = 1", "net.ipv6.conf.all.ndisc_notify = 0", "net.ipv6.conf.all.ndisc_tclass = 0", "net.ipv6.conf.all.optimistic_dad = 0", "net.ipv6.conf.all.proxy_ndp = 0", "net.ipv6.conf.all.ra_defrtr_metric = 1024", "net.ipv6.conf.all.ra_honor_pio_life = 0", "net.ipv6.conf.all.ra_honor_pio_pflag = 0", "net.ipv6.conf.all.regen_max_retry = 3", "net.ipv6.conf.all.regen_min_advance = 2", "net.ipv6.conf.all.router_probe_interval = 60", "net.ipv6.conf.all.router_solicitation_delay = 1", "net.ipv6.conf.all.router_solicitation_interval = 4", "net.ipv6.conf.all.router_solicitation_max_interval = 3600", "net.ipv6.conf.all.router_solicitations = -1", "net.ipv6.conf.all.rpl_seg_enabled = 0", "net.ipv6.conf.all.seg6_enabled = 0", "net.ipv6.conf.all.seg6_require_hmac = 0", "sysctl: permission denied on key 'net.ipv6.conf.all.stable_secret'", "net.ipv6.conf.all.suppress_frag_ndisc = 1", "net.ipv6.conf.all.temp_prefered_lft = 86400", "net.ipv6.conf.all.temp_valid_lft = 604800", "net.ipv6.conf.all.use_oif_addrs_only = 0", "net.ipv6.conf.all.use_optimistic = 0", "net.ipv6.conf.all.use_tempaddr = 0", "net.ipv6.conf.default.accept_dad = 1", "net.ipv6.conf.default.accept_ra = 1", "net.ipv6.conf.default.accept_ra_defrtr = 1", "net.ipv6.conf.default.accept_ra_from_local = 0", "net.ipv6.conf.default.accept_ra_min_hop_limit = 1", "net.ipv6.conf.default.accept_ra_min_lft = 0", "net.ipv6.conf.default.accept_ra_mtu = 1", "net.ipv6.conf.default.accept_ra_pinfo = 1", "net.ipv6.conf.default.accept_ra_rt_info_max_plen = 0", "net.ipv6.conf.default.accept_ra_rt_info_min_plen = 0", "net.ipv6.conf.default.accept_ra_rtr_pref = 1", "net.ipv6.conf.default.accept_redirects = 1", "net.ipv6.conf.default.accept_source_route = 0", "net.ipv6.conf.default.accept_untracked_na = 0", "net.ipv6.conf.default.addr_gen_mode = 0", "net.ipv6.conf.default.autoconf = 1", "net.ipv6.conf.default.dad_transmits = 1", "net.ipv6.conf.default.disable_ipv6 = 0", "net.ipv6.conf.default.disable_policy = 0", "net.ipv6.conf.default.drop_unicast_in_l2_multicast = 0", "net.ipv6.conf.default.drop_unsolicited_na = 0", "net.ipv6.conf.default.enhanced_dad = 1", "net.ipv6.conf.default.force_mld_version = 0", "net.ipv6.conf.default.force_tllao = 0", "net.ipv6.conf.default.forwarding = 0", "net.ipv6.conf.default.hop_limit = 64", "net.ipv6.conf.default.ignore_routes_with_linkdown = 0", "net.ipv6.conf.default.ioam6_enabled = 0", "net.ipv6.conf.default.ioam6_id = 65535", "net.ipv6.conf.default.ioam6_id_wide = 4294967295", "net.ipv6.conf.default.keep_addr_on_down = 0", "net.ipv6.conf.default.max_addresses = 16", "net.ipv6.conf.default.max_desync_factor = 600", "net.ipv6.conf.default.mc_forwarding = 0", "net.ipv6.conf.default.mldv1_unsolicited_report_interval = 10000", "net.ipv6.conf.default.mldv2_unsolicited_report_interval = 1000", "net.ipv6.conf.default.mtu = 1280", "net.ipv6.conf.default.ndisc_evict_nocarrier = 1", "net.ipv6.conf.default.ndisc_notify = 0", "net.ipv6.conf.default.ndisc_tclass = 0", "net.ipv6.conf.default.optimistic_dad = 0", "net.ipv6.conf.default.proxy_ndp = 0", "net.ipv6.conf.default.ra_defrtr_metric = 1024", "net.ipv6.conf.default.ra_honor_pio_life = 0", "net.ipv6.conf.default.ra_honor_pio_pflag = 0", "net.ipv6.conf.default.regen_max_retry = 3", "net.ipv6.conf.default.regen_min_advance = 2", "net.ipv6.conf.default.router_probe_interval = 60", "net.ipv6.conf.default.router_solicitation_delay = 1", "net.ipv6.conf.default.router_solicitation_interval = 4", "net.ipv6.conf.default.router_solicitation_max_interval = 3600", "net.ipv6.conf.default.router_solicitations = -1", "net.ipv6.conf.default.rpl_seg_enabled = 0", "net.ipv6.conf.default.seg6_enabled = 0", "net.ipv6.conf.default.seg6_require_hmac = 0", "sysctl: permission denied on key 'net.ipv6.conf.default.stable_secret'", "net.ipv6.conf.default.suppress_frag_ndisc = 1", "net.ipv6.conf.default.temp_prefered_lft = 86400", "net.ipv6.conf.default.temp_valid_lft = 604800", "net.ipv6.conf.default.use_oif_addrs_only = 0", "net.ipv6.conf.default.use_optimistic = 0", "net.ipv6.conf.default.use_tempaddr = 0", "net.ipv6.conf.ens3.accept_dad = 1", "net.ipv6.conf.ens3.accept_ra = 1", "net.ipv6.conf.ens3.accept_ra_defrtr = 1", "net.ipv6.conf.ens3.accept_ra_from_local = 0", "net.ipv6.conf.ens3.accept_ra_min_hop_limit = 1", "net.ipv6.conf.ens3.accept_ra_min_lft = 0", "net.ipv6.conf.ens3.accept_ra_mtu = 1", "net.ipv6.conf.ens3.accept_ra_pinfo = 1", "net.ipv6.conf.ens3.accept_ra_rt_info_max_plen = 0", "net.ipv6.conf.ens3.accept_ra_rt_info_min_plen = 0", "net.ipv6.conf.ens3.accept_ra_rtr_pref = 1", "net.ipv6.conf.ens3.accept_redirects = 1", "net.ipv6.conf.ens3.accept_source_route = 0", "net.ipv6.conf.ens3.accept_untracked_na = 0", "net.ipv6.conf.ens3.addr_gen_mode = 0", "net.ipv6.conf.ens3.autoconf = 1", "net.ipv6.conf.ens3.dad_transmits = 1", "net.ipv6.conf.ens3.disable_ipv6 = 0", "net.ipv6.conf.ens3.disable_policy = 0", "net.ipv6.conf.ens3.drop_unicast_in_l2_multicast = 0", "net.ipv6.conf.ens3.drop_unsolicited_na = 0", "net.ipv6.conf.ens3.enhanced_dad = 1", "net.ipv6.conf.ens3.force_mld_version = 0", "net.ipv6.conf.ens3.force_tllao = 0", "net.ipv6.conf.ens3.forwarding = 0", "net.ipv6.conf.ens3.hop_limit = 64", "net.ipv6.conf.ens3.ignore_routes_with_linkdown = 0", "net.ipv6.conf.ens3.ioam6_enabled = 0", "net.ipv6.conf.ens3.ioam6_id = 65535", "net.ipv6.conf.ens3.ioam6_id_wide = 4294967295", "net.ipv6.conf.ens3.keep_addr_on_down = 0", "net.ipv6.conf.ens3.max_addresses = 16", "net.ipv6.conf.ens3.max_desync_factor = 600", "net.ipv6.conf.ens3.mc_forwarding = 0", "net.ipv6.conf.ens3.mldv1_unsolicited_report_interval = 10000", "net.ipv6.conf.ens3.mldv2_unsolicited_report_interval = 1000", "net.ipv6.conf.ens3.mtu = 1500", "net.ipv6.conf.ens3.ndisc_evict_nocarrier = 1", "net.ipv6.conf.ens3.ndisc_notify = 0", "net.ipv6.conf.ens3.ndisc_tclass = 0", "net.ipv6.conf.ens3.optimistic_dad = 0", "net.ipv6.conf.ens3.proxy_ndp = 0", "net.ipv6.conf.ens3.ra_defrtr_metric = 1024", "net.ipv6.conf.ens3.ra_honor_pio_life = 0", "net.ipv6.conf.ens3.ra_honor_pio_pflag = 0", "net.ipv6.conf.ens3.regen_max_retry = 3", "net.ipv6.conf.ens3.regen_min_advance = 2", "net.ipv6.conf.ens3.router_probe_interval = 60", "net.ipv6.conf.ens3.router_solicitation_delay = 1", "net.ipv6.conf.ens3.router_solicitation_interval = 4", "net.ipv6.conf.ens3.router_solicitation_max_interval = 3600", "net.ipv6.conf.ens3.router_solicitations = -1", "net.ipv6.conf.ens3.rpl_seg_enabled = 0", "net.ipv6.conf.ens3.seg6_enabled = 0", "net.ipv6.conf.ens3.seg6_require_hmac = 0", "sysctl: permission denied on key 'net.ipv6.conf.ens3.stable_secret'", "net.ipv6.conf.ens3.suppress_frag_ndisc = 1", "net.ipv6.conf.ens3.temp_prefered_lft = 86400", "net.ipv6.conf.ens3.temp_valid_lft = 604800", "net.ipv6.conf.ens3.use_oif_addrs_only = 0", "net.ipv6.conf.ens3.use_optimistic = 0", "net.ipv6.conf.ens3.use_tempaddr = 0", "net.ipv6.conf.lo.accept_dad = -1", "net.ipv6.conf.lo.accept_ra = 1", "net.ipv6.conf.lo.accept_ra_defrtr = 1", "net.ipv6.conf.lo.accept_ra_from_local = 0", "net.ipv6.conf.lo.accept_ra_min_hop_limit = 1", "net.ipv6.conf.lo.accept_ra_min_lft = 0", "net.ipv6.conf.lo.accept_ra_mtu = 1", "net.ipv6.conf.lo.accept_ra_pinfo = 1", "net.ipv6.conf.lo.accept_ra_rt_info_max_plen = 0", "net.ipv6.conf.lo.accept_ra_rt_info_min_plen = 0", "net.ipv6.conf.lo.accept_ra_rtr_pref = 1", "net.ipv6.conf.lo.accept_redirects = 1", "net.ipv6.conf.lo.accept_source_route = 0", "net.ipv6.conf.lo.accept_untracked_na = 0", "net.ipv6.conf.lo.addr_gen_mode = 0", "net.ipv6.conf.lo.autoconf = 1", "net.ipv6.conf.lo.dad_transmits = 1", "net.ipv6.conf.lo.disable_ipv6 = 0", "net.ipv6.conf.lo.disable_policy = 0", "net.ipv6.conf.lo.drop_unicast_in_l2_multicast = 0", "net.ipv6.conf.lo.drop_unsolicited_na = 0", "net.ipv6.conf.lo.enhanced_dad = 1", "net.ipv6.conf.lo.force_mld_version = 0", "net.ipv6.conf.lo.force_tllao = 0", "net.ipv6.conf.lo.forwarding = 0", "net.ipv6.conf.lo.hop_limit = 64", "net.ipv6.conf.lo.ignore_routes_with_linkdown = 0", "net.ipv6.conf.lo.ioam6_enabled = 0", "net.ipv6.conf.lo.ioam6_id = 65535", "net.ipv6.conf.lo.ioam6_id_wide = 4294967295", "net.ipv6.conf.lo.keep_addr_on_down = 0", "net.ipv6.conf.lo.max_addresses = 16", "net.ipv6.conf.lo.max_desync_factor = 600", "net.ipv6.conf.lo.mc_forwarding = 0", "net.ipv6.conf.lo.mldv1_unsolicited_report_interval = 10000", "net.ipv6.conf.lo.mldv2_unsolicited_report_interval = 1000", "net.ipv6.conf.lo.mtu = 65536", "net.ipv6.conf.lo.ndisc_evict_nocarrier = 1", "net.ipv6.conf.lo.ndisc_notify = 0", "net.ipv6.conf.lo.ndisc_tclass = 0", "net.ipv6.conf.lo.optimistic_dad = 0", "net.ipv6.conf.lo.proxy_ndp = 0", "net.ipv6.conf.lo.ra_defrtr_metric = 1024", "net.ipv6.conf.lo.ra_honor_pio_life = 0", "net.ipv6.conf.lo.ra_honor_pio_pflag = 0", "net.ipv6.conf.lo.regen_max_retry = 3", "net.ipv6.conf.lo.regen_min_advance = 2", "net.ipv6.conf.lo.router_probe_interval = 60", "net.ipv6.conf.lo.router_solicitation_delay = 1", "net.ipv6.conf.lo.router_solicitation_interval = 4", "net.ipv6.conf.lo.router_solicitation_max_interval = 3600", "net.ipv6.conf.lo.router_solicitations = -1", "net.ipv6.conf.lo.rpl_seg_enabled = 0", "net.ipv6.conf.lo.seg6_enabled = 0", "net.ipv6.conf.lo.seg6_require_hmac = 0", "sysctl: permission denied on key 'net.ipv6.conf.lo.stable_secret'", "net.ipv6.conf.lo.suppress_frag_ndisc = 1", "net.ipv6.conf.lo.temp_prefered_lft = 86400", "net.ipv6.conf.lo.temp_valid_lft = 604800", "net.ipv6.conf.lo.use_oif_addrs_only = 0", "net.ipv6.conf.lo.use_optimistic = 0", "net.ipv6.conf.lo.use_tempaddr = -1", "net.ipv6.fib_multipath_hash_fields = 7", "net.ipv6.fib_multipath_hash_policy = 0", "net.ipv6.fib_notify_on_flag_change = 0", "net.ipv6.flowlabel_consistency = 1", "net.ipv6.flowlabel_reflect = 0", "net.ipv6.flowlabel_state_ranges = 0", "net.ipv6.fwmark_reflect = 0", "net.ipv6.icmp.echo_ignore_all = 0", "net.ipv6.icmp.echo_ignore_anycast = 0", "net.ipv6.icmp.echo_ignore_multicast = 0", "net.ipv6.icmp.error_anycast_as_unicast = 0", "net.ipv6.icmp.ratelimit = 1000", "net.ipv6.icmp.ratemask = 0-1,3-127", "net.ipv6.idgen_delay = 1", "net.ipv6.idgen_retries = 3", "net.ipv6.ioam6_id = 16777215", "net.ipv6.ioam6_id_wide = 72057594037927935", "net.ipv6.ip6frag_high_thresh = 4194304", "net.ipv6.ip6frag_low_thresh = 3145728", "net.ipv6.ip6frag_secret_interval = 0", "net.ipv6.ip6frag_time = 60", "net.ipv6.ip_nonlocal_bind = 0", "net.ipv6.max_dst_opts_length = 2147483647", "net.ipv6.max_dst_opts_number = 8", "net.ipv6.max_hbh_length = 2147483647", "net.ipv6.max_hbh_opts_number = 8", "net.ipv6.mld_max_msf = 64", "net.ipv6.mld_qrv = 2", "net.ipv6.neigh.default.anycast_delay = 100", "net.ipv6.neigh.default.app_solicit = 0", "net.ipv6.neigh.default.base_reachable_time_ms = 30000", "net.ipv6.neigh.default.delay_first_probe_time = 5", "net.ipv6.neigh.default.gc_interval = 30", "net.ipv6.neigh.default.gc_stale_time = 60", "net.ipv6.neigh.default.gc_thresh1 = 128", "net.ipv6.neigh.default.gc_thresh2 = 512", "net.ipv6.neigh.default.gc_thresh3 = 1024", "net.ipv6.neigh.default.interval_probe_time_ms = 5000", "net.ipv6.neigh.default.locktime = 0", "net.ipv6.neigh.default.mcast_resolicit = 0", "net.ipv6.neigh.default.mcast_solicit = 3", "net.ipv6.neigh.default.proxy_delay = 80", "net.ipv6.neigh.default.proxy_qlen = 64", "net.ipv6.neigh.default.retrans_time_ms = 1000", "net.ipv6.neigh.default.ucast_solicit = 3", "net.ipv6.neigh.default.unres_qlen = 101", "net.ipv6.neigh.default.unres_qlen_bytes = 212992", "net.ipv6.neigh.ens3.anycast_delay = 100", "net.ipv6.neigh.ens3.app_solicit = 0", "net.ipv6.neigh.ens3.base_reachable_time_ms = 30000", "net.ipv6.neigh.ens3.delay_first_probe_time = 5", "net.ipv6.neigh.ens3.gc_stale_time = 60", "net.ipv6.neigh.ens3.interval_probe_time_ms = 5000", "net.ipv6.neigh.ens3.locktime = 0", "net.ipv6.neigh.ens3.mcast_resolicit = 0", "net.ipv6.neigh.ens3.mcast_solicit = 3", "net.ipv6.neigh.ens3.proxy_delay = 80", "net.ipv6.neigh.ens3.proxy_qlen = 64", "net.ipv6.neigh.ens3.retrans_time_ms = 1000", "net.ipv6.neigh.ens3.ucast_solicit = 3", "net.ipv6.neigh.ens3.unres_qlen = 101", "net.ipv6.neigh.ens3.unres_qlen_bytes = 212992", "net.ipv6.neigh.lo.anycast_delay = 100", "net.ipv6.neigh.lo.app_solicit = 0", "net.ipv6.neigh.lo.base_reachable_time_ms = 30000", "net.ipv6.neigh.lo.delay_first_probe_time = 5", "net.ipv6.neigh.lo.gc_stale_time = 60", "net.ipv6.neigh.lo.interval_probe_time_ms = 5000", "net.ipv6.neigh.lo.locktime = 0", "net.ipv6.neigh.lo.mcast_resolicit = 0", "net.ipv6.neigh.lo.mcast_solicit = 3", "net.ipv6.neigh.lo.proxy_delay = 80", "net.ipv6.neigh.lo.proxy_qlen = 64", "net.ipv6.neigh.lo.retrans_time_ms = 1000", "net.ipv6.neigh.lo.ucast_solicit = 3", "net.ipv6.neigh.lo.unres_qlen = 101", "net.ipv6.neigh.lo.unres_qlen_bytes = 212992", "net.ipv6.route.gc_elasticity = 9", "net.ipv6.route.gc_interval = 30", "net.ipv6.route.gc_min_interval = 0", "net.ipv6.route.gc_min_interval_ms = 500", "net.ipv6.route.gc_thresh = 1024", "net.ipv6.route.gc_timeout = 60", "net.ipv6.route.max_size = 2147483647", "net.ipv6.route.min_adv_mss = 1220", "net.ipv6.route.mtu_expires = 600", "net.ipv6.route.skip_notify_on_dev_down = 0", "net.ipv6.seg6_flowlabel = 0", "net.ipv6.xfrm6_gc_thresh = 32768", "net.mptcp.add_addr_timeout = 120", "net.mptcp.allow_join_initial_addr_port = 1", "net.mptcp.available_schedulers = default", "net.mptcp.blackhole_timeout = 3600", "net.mptcp.checksum_enabled = 0", "net.mptcp.close_timeout = 60", "net.mptcp.enabled = 1", "net.mptcp.pm_type = 0", "net.mptcp.scheduler = default", "net.mptcp.stale_loss_cnt = 4", "net.netfilter.nf_hooks_lwtunnel = 0", "net.netfilter.nf_log.0 = NONE", "net.netfilter.nf_log.1 = NONE", "net.netfilter.nf_log.10 = NONE", "net.netfilter.nf_log.2 = NONE", "net.netfilter.nf_log.3 = NONE", "net.netfilter.nf_log.4 = NONE", "net.netfilter.nf_log.5 = NONE", "net.netfilter.nf_log.6 = NONE", "net.netfilter.nf_log.7 = NONE", "net.netfilter.nf_log.8 = NONE", "net.netfilter.nf_log.9 = NONE", "net.netfilter.nf_log_all_netns = 0", "net.unix.max_dgram_qlen = 10", "user.max_cgroup_namespaces = 7474", "user.max_fanotify_groups = 128", "user.max_fanotify_marks = 15701", "user.max_inotify_instances = 128", "user.max_inotify_watches = 14755", "user.max_ipc_namespaces = 7474", "user.max_mnt_namespaces = 7474", "user.max_net_namespaces = 7474", "user.max_pid_namespaces = 7474", "user.max_time_namespaces = 7474", "user.max_user_namespaces = 7474", "user.max_uts_namespaces = 7474", "vm.admin_reserve_kbytes = 8192", "vm.compact_unevictable_allowed = 1", "vm.compaction_proactiveness = 20", "vm.dirty_background_bytes = 0", "vm.dirty_background_ratio = 10", "vm.dirty_bytes = 0", "vm.dirty_expire_centisecs = 3000", "vm.dirty_ratio = 20", "vm.dirty_writeback_centisecs = 500", "vm.dirtytime_expire_seconds = 43200", "vm.enable_soft_offline = 1", "vm.extfrag_threshold = 500", "vm.hugetlb_optimize_vmemmap = 0", "vm.hugetlb_shm_group = 0", "vm.laptop_mode = 0", "vm.legacy_va_layout = 0", "vm.lowmem_reserve_ratio = 256\t256\t32\t0\t0", "vm.max_map_count = 1048576", "vm.memfd_noexec = 0", "vm.memory_failure_early_kill = 0", "vm.memory_failure_recovery = 1", "vm.min_free_kbytes = 45056", "vm.min_slab_ratio = 5", "vm.min_unmapped_ratio = 1", "vm.mmap_min_addr = 65536", "sysctl: permission denied on key 'vm.mmap_rnd_bits'", "sysctl: permission denied on key 'vm.mmap_rnd_compat_bits'", "vm.nr_hugepages = 0", "vm.nr_hugepages_mempolicy = 0", "vm.nr_overcommit_hugepages = 0", "vm.numa_stat = 1", "vm.numa_zonelist_order = Node", "vm.oom_dump_tasks = 1", "vm.oom_kill_allocating_task = 0", "vm.overcommit_kbytes = 0", "vm.overcommit_memory = 0", "vm.overcommit_ratio = 50", "vm.page-cluster = 3", "vm.page_lock_unfairness = 5", "vm.panic_on_oom = 0", "vm.percpu_pagelist_high_fraction = 0", "vm.stat_interval = 1", "vm.swappiness = 60", "vm.unprivileged_userfaultfd = 0", "vm.user_reserve_kbytes = 59464", "vm.vfs_cache_pressure = 100", "vm.watermark_boost_factor = 15000", "vm.watermark_scale_factor = 10", "vm.zone_reclaim_mode = 0"],SYSV=null,SYSDEN=null,SYSKEYS=null,BOOTID=null;
function sysData(){
  if(SYSV)return;SYSV={};SYSDEN=Object.create(null);SYSKEYS=[];
  SYSL.forEach(function(l){var m=/^sysctl: permission denied on key '(.*)'$/.exec(l);if(m){SYSDEN[m[1]]=1;SYSKEYS.push(m[1]);return}var k=l.indexOf(' = ');SYSV[l.slice(0,k)]=l.slice(k+3);SYSKEYS.push(l.slice(0,k))});
}
function uuid(){var h=Array.from(rnd(16)).map(function(b,i){if(i===6)b=b&15|64;if(i===8)b=b&63|128;return b.toString(16).padStart(2,'0')}).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)}
function sysVal(k){
  if(k==='kernel.random.uuid')return uuid();
  if(k==='kernel.random.boot_id')return BOOTID||(BOOTID=uuid());
  if(k==='fs.file-nr')return '864\t0\t190803';
  return SYSV[k];
}
var SY_USAGE=['','Usage:',' sysctl [options] [variable[=value] ...]','','Options:','  -a, --all            display all variables','  -A                   alias of -a','  -X                   alias of -a',
  '      --deprecated     include deprecated parameters to listing','      --dry-run        Print the key and values but do not write','  -b, --binary         print value without new line','  -e, --ignore         ignore unknown variables errors',
  '  -N, --names          print variable names without values','  -n, --values         print only values of the given variable(s)','  -p, --load[=<file>]  read values from file','  -f                   alias of -p',
  '      --system         read values from all system directories','  -r, --pattern <expression>','                       select setting that match expression','  -q, --quiet          do not echo variable set',
  '  -w, --write          enable writing a value to variable','  -o                   does nothing','  -x                   does nothing','  -d                   alias of -h','',' -h, --help     display this help and exit',
  ' -V, --version  output version information and exit','','For more details see sysctl(8).'];
function sysctl(a){
  sysData();
  var all=false,N=false,V=false,e=false,q=false,w=false,b=false,load=null,pat=null,names=[],LO={'--all':'a','--binary':'b','--ignore':'e','--names':'N','--values':'n','--quiet':'q','--write':'w','--help':'h','--version':'V'},rc=0;
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if(P.has(LO,x))x='-'+LO[x];
    if((m=/^--load(?:=(.*))?$/.exec(x))){load=m[1]||'/etc/sysctl.conf';continue}
    if((m=/^--pattern(?:=(.*))?$/.exec(x))){pat=m[1]!==undefined?m[1]:a[++i];continue}
    if(x==='--system'||x==='--deprecated'||x==='--dry-run')return false;
    if(/^--/.test(x)){err("sysctl: unrecognized option '"+x+"'");err(SY_USAGE.join('\n'));st(1);return}
    if(x.charAt(0)!=='-'){names.push(x);continue}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='a'||c==='A'||c==='X')all=true;else if(c==='N')N=true;else if(c==='n')V=true;else if(c==='e')e=true;else if(c==='q')q=true;else if(c==='w')w=true;else if(c==='b')b=true;
      else if(c==='o'||c==='x')void 0;
      else if(c==='p'||c==='f'){load=x.slice(j+1)||(a[i+1]!==undefined&&a[i+1].charAt(0)!=='-'?a[++i]:'/etc/sysctl.conf');break}
      else if(c==='r'){pat=x.slice(j+1)||a[++i];break}
      else if(c==='h'||c==='d'){out(SY_USAGE.join('\n').replace(/^\n/,''));say(['']);return}
      else if(c==='V'){P.typeLine('sysctl from procps-ng 4.0.4');return}
      else{err("sysctl: invalid option -- '"+c+"'");err(SY_USAGE.join('\n'));st(1);return}}
  }
  var re=null;if(pat!==null){try{re=D.safeRe(pat)}catch(x){err('sysctl: '+pat+': invalid regular expression');st(1);return}}
  function show(k){
    if(SYSDEN[k]&&!isRoot()){err("sysctl: permission denied on key '"+k+"'");rc=Math.max(rc,2);return}
    var v=sysVal(k);if(v===undefined)v='0';
    if(N)P.typeLine(k);else if(V)P.typeLine(v);else P.typeLine(k+' = '+v);
  }
  if(load!==null){
    var f=P.find(load);
    if(!f){err('sysctl: cannot open "'+load+'": No such file or directory');st(1);return}
    names=(P.text(P.unread(f)||{})||[]).filter(function(l){return /=/.test(l)&&!/^\s*[#;]/.test(l)}).map(function(l){return l.replace(/^\s*-/,'').replace(/\s*=\s*/,'=').trim()});w=true;
  }
  if(all||!names.length&&re){SYSKEYS.forEach(function(k){if(!re||re.test(k))show(k)});if(rc)st(rc);return}
  if(!names.length){err('sysctl: no variables specified');err("Try `sysctl --help' for more information.");st(1);return}
  names.forEach(function(x){
    var eq=x.indexOf('='),k=(eq>=0?x.slice(0,eq):x).replace(/\//g,'.'),val=eq>=0?x.slice(eq+1):null;
    if(val!==null||w){
      if(val===null){err('sysctl: "'+k+'" must be of the form name=value');rc=1;return}
      if(!P.has(SYSV,k)&&!SYSDEN[k]){if(!e){err('sysctl: cannot stat /proc/sys/'+k.replace(/\./g,'/')+': No such file or directory');rc=1}return}
      if(!isRoot()){err('sysctl: permission denied on key "'+k+'"');rc=1;return}
      SYSV[k]=val.trim();if(!q)P.typeLine(k+' = '+SYSV[k]);return;
    }
    if(P.has(SYSV,k)||SYSDEN[k]){show(k);return}
    var sub=SYSKEYS.filter(function(y){return y.indexOf(k+'.')===0});
    if(sub.length){sub.forEach(show);return}
    if(!e){err('sysctl: cannot stat /proc/sys/'+k.replace(/\./g,'/')+': No such file or directory');rc=1}
  });
  if(rc)st(rc);
}

/* ---------- lspci: the virtual machine's PCI devices, as pciutils 3.13 shows them to the guest (and to root) ---------- */
var LSP={"-vmm": "Slot:\t00:00.0\nClass:\tHost bridge\nVendor:\tIntel Corporation\nDevice:\t440FX - 82441FX PMC [Natoma]\nSVendor:\tRed Hat, Inc.\nSDevice:\tQemu virtual machine\nRev:\t02\nProgIf:\t00\n\nSlot:\t00:01.0\nClass:\tISA bridge\nVendor:\tIntel Corporation\nDevice:\t82371SB PIIX3 ISA [Natoma/Triton II]\nSVendor:\tRed Hat, Inc.\nSDevice:\tQemu virtual machine\nPhySlot:\t1\nProgIf:\t00\n\nSlot:\t00:01.1\nClass:\tIDE interface\nVendor:\tIntel Corporation\nDevice:\t82371SB PIIX3 IDE [Natoma/Triton II]\nSVendor:\tRed Hat, Inc.\nSDevice:\tQemu virtual machine\nPhySlot:\t1\nProgIf:\t80\n\nSlot:\t00:01.2\nClass:\tUSB controller\nVendor:\tIntel Corporation\nDevice:\t82371SB PIIX3 USB [Natoma/Triton II]\nSVendor:\tRed Hat, Inc.\nSDevice:\tQEMU Virtual Machine\nPhySlot:\t1\nRev:\t01\nProgIf:\t00\n\nSlot:\t00:01.3\nClass:\tBridge\nVendor:\tIntel Corporation\nDevice:\t82371AB/EB/MB PIIX4 ACPI\nSVendor:\tRed Hat, Inc.\nSDevice:\tQemu virtual machine\nPhySlot:\t1\nRev:\t03\nProgIf:\t00\n\nSlot:\t00:02.0\nClass:\tVGA compatible controller\nVendor:\tVendor 1234\nDevice:\tDevice 1111\nSVendor:\tRed Hat, Inc.\nSDevice:\tDevice 1100\nRev:\t02\nProgIf:\t00\n\nSlot:\t00:03.0\nClass:\tEthernet controller\nVendor:\tRed Hat, Inc.\nDevice:\tVirtio network device\nSVendor:\tRed Hat, Inc.\nSDevice:\tDevice 0001\nPhySlot:\t3\nProgIf:\t00\n\nSlot:\t00:04.0\nClass:\tSCSI storage controller\nVendor:\tRed Hat, Inc.\nDevice:\tVirtio block device\nSVendor:\tRed Hat, Inc.\nSDevice:\tDevice 0002\nPhySlot:\t4\nProgIf:\t00\n\nSlot:\t00:05.0\nClass:\tUnclassified device [00ff]\nVendor:\tRed Hat, Inc.\nDevice:\tVirtio memory balloon\nSVendor:\tRed Hat, Inc.\nSDevice:\tDevice 0005\nPhySlot:\t5\nProgIf:\t00\n\n", "-tv": "-[0000:00]-+-00.0  Intel Corporation 440FX - 82441FX PMC [Natoma]\n           +-01.0  Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II]\n           +-01.1  Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II]\n           +-01.2  Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II]\n           +-01.3  Intel Corporation 82371AB/EB/MB PIIX4 ACPI\n           +-02.0  Device 1234:1111\n           +-03.0  Red Hat, Inc. Virtio network device\n           +-04.0  Red Hat, Inc. Virtio block device\n           \\-05.0  Red Hat, Inc. Virtio memory balloon\n", "-nn": "00:00.0 Host bridge [0600]: Intel Corporation 440FX - 82441FX PMC [Natoma] [8086:1237] (rev 02)\n00:01.0 ISA bridge [0601]: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II] [8086:7000]\n00:01.1 IDE interface [0101]: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II] [8086:7010]\n00:01.2 USB controller [0c03]: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] [8086:7020] (rev 01)\n00:01.3 Bridge [0680]: Intel Corporation 82371AB/EB/MB PIIX4 ACPI [8086:7113] (rev 03)\n00:02.0 VGA compatible controller [0300]: Device [1234:1111] (rev 02)\n00:03.0 Ethernet controller [0200]: Red Hat, Inc. Virtio network device [1af4:1000]\n00:04.0 SCSI storage controller [0100]: Red Hat, Inc. Virtio block device [1af4:1001]\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon [1af4:1002]\n", "-v": "00:00.0 Host bridge: Intel Corporation 440FX - 82441FX PMC [Natoma] (rev 02)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tFlags: fast devsel\n\n00:01.0 ISA bridge: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tFlags: medium devsel\n\n00:01.1 IDE interface: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II] (prog-if 80 [ISA Compatibility mode-only controller, supports bus mastering])\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tFlags: bus master, medium devsel, latency 0\n\tI/O ports at 01f0 [size=8]\n\tI/O ports at 03f4\n\tI/O ports at 0170 [size=8]\n\tI/O ports at 0374\n\tI/O ports at c100 [size=16]\n\tKernel driver in use: ata_piix\n\tKernel modules: ata_piix, ata_generic\n\n00:01.2 USB controller: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] (rev 01) (prog-if 00 [UHCI])\n\tSubsystem: Red Hat, Inc. QEMU Virtual Machine\n\tPhysical Slot: 1\n\tFlags: bus master, fast devsel, latency 0, IRQ 11\n\tI/O ports at c0c0 [size=32]\n\tKernel driver in use: uhci_hcd\n\tKernel modules: uhci_hcd\n\n00:01.3 Bridge: Intel Corporation 82371AB/EB/MB PIIX4 ACPI (rev 03)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tFlags: medium devsel, IRQ 9\n\tKernel driver in use: piix4_smbus\n\tKernel modules: i2c_piix4\n\n00:02.0 VGA compatible controller: Device 1234:1111 (rev 02) (prog-if 00 [VGA controller])\n\tSubsystem: Red Hat, Inc. Device 1100\n\tFlags: fast devsel\n\tMemory at fd000000 (32-bit, prefetchable) [size=16M]\n\tMemory at febd0000 (32-bit, non-prefetchable) [size=4K]\n\tExpansion ROM at 000c0000 [disabled] [size=128K]\n\tKernel driver in use: bochs-drm\n\tKernel modules: bochs\n\n00:03.0 Ethernet controller: Red Hat, Inc. Virtio network device\n\tSubsystem: Red Hat, Inc. Device 0001\n\tPhysical Slot: 3\n\tFlags: bus master, fast devsel, latency 0, IRQ 10\n\tI/O ports at c0e0 [size=32]\n\tMemory at febd1000 (32-bit, non-prefetchable) [size=4K]\n\tMemory at fe000000 (64-bit, prefetchable) [size=16K]\n\tExpansion ROM at feb80000 [disabled] [size=256K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:04.0 SCSI storage controller: Red Hat, Inc. Virtio block device\n\tSubsystem: Red Hat, Inc. Device 0002\n\tPhysical Slot: 4\n\tFlags: bus master, fast devsel, latency 0, IRQ 11\n\tI/O ports at c000 [size=128]\n\tMemory at febd2000 (32-bit, non-prefetchable) [size=4K]\n\tMemory at fe004000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon\n\tSubsystem: Red Hat, Inc. Device 0005\n\tPhysical Slot: 5\n\tFlags: bus master, fast devsel, latency 0, IRQ 10\n\tI/O ports at c080 [size=64]\n\tMemory at febd3000 (32-bit, non-prefetchable) [size=4K]\n\tMemory at fe008000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n", "-vv": "00:00.0 Host bridge: Intel Corporation 440FX - 82441FX PMC [Natoma] (rev 02)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\n00:01.0 ISA bridge: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\n00:01.1 IDE interface: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II] (prog-if 80 [ISA Compatibility mode-only controller, supports bus mastering])\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B+ ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tRegion 0: I/O ports at 01f0 [size=8]\n\tRegion 1: I/O ports at 03f4\n\tRegion 2: I/O ports at 0170 [size=8]\n\tRegion 3: I/O ports at 0374\n\tRegion 4: I/O ports at c100 [size=16]\n\tKernel driver in use: ata_piix\n\tKernel modules: ata_piix, ata_generic\n\n00:01.2 USB controller: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] (rev 01) (prog-if 00 [UHCI])\n\tSubsystem: Red Hat, Inc. QEMU Virtual Machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin D routed to IRQ 11\n\tRegion 4: I/O ports at c0c0 [size=32]\n\tKernel driver in use: uhci_hcd\n\tKernel modules: uhci_hcd\n\n00:01.3 Bridge: Intel Corporation 82371AB/EB/MB PIIX4 ACPI (rev 03)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B+ ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tInterrupt: pin A routed to IRQ 9\n\tKernel driver in use: piix4_smbus\n\tKernel modules: i2c_piix4\n\n00:02.0 VGA compatible controller: Device 1234:1111 (rev 02) (prog-if 00 [VGA controller])\n\tSubsystem: Red Hat, Inc. Device 1100\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tRegion 0: Memory at fd000000 (32-bit, prefetchable) [size=16M]\n\tRegion 2: Memory at febd0000 (32-bit, non-prefetchable) [size=4K]\n\tExpansion ROM at 000c0000 [disabled] [size=128K]\n\tKernel driver in use: bochs-drm\n\tKernel modules: bochs\n\n00:03.0 Ethernet controller: Red Hat, Inc. Virtio network device\n\tSubsystem: Red Hat, Inc. Device 0001\n\tPhysical Slot: 3\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 10\n\tRegion 0: I/O ports at c0e0 [size=32]\n\tRegion 1: Memory at febd1000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe000000 (64-bit, prefetchable) [size=16K]\n\tExpansion ROM at feb80000 [disabled] [size=256K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:04.0 SCSI storage controller: Red Hat, Inc. Virtio block device\n\tSubsystem: Red Hat, Inc. Device 0002\n\tPhysical Slot: 4\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 11\n\tRegion 0: I/O ports at c000 [size=128]\n\tRegion 1: Memory at febd2000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe004000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon\n\tSubsystem: Red Hat, Inc. Device 0005\n\tPhysical Slot: 5\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 10\n\tRegion 0: I/O ports at c080 [size=64]\n\tRegion 1: Memory at febd3000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe008000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n", "-root-vv": "00:00.0 Host bridge: Intel Corporation 440FX - 82441FX PMC [Natoma] (rev 02)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\n00:01.0 ISA bridge: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\n00:01.1 IDE interface: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II] (prog-if 80 [ISA Compatibility mode-only controller, supports bus mastering])\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B+ ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tRegion 0: I/O ports at 01f0 [size=8]\n\tRegion 1: I/O ports at 03f4\n\tRegion 2: I/O ports at 0170 [size=8]\n\tRegion 3: I/O ports at 0374\n\tRegion 4: I/O ports at c100 [size=16]\n\tKernel driver in use: ata_piix\n\tKernel modules: ata_piix, ata_generic\n\n00:01.2 USB controller: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] (rev 01) (prog-if 00 [UHCI])\n\tSubsystem: Red Hat, Inc. QEMU Virtual Machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin D routed to IRQ 11\n\tRegion 4: I/O ports at c0c0 [size=32]\n\tKernel driver in use: uhci_hcd\n\tKernel modules: uhci_hcd\n\n00:01.3 Bridge: Intel Corporation 82371AB/EB/MB PIIX4 ACPI (rev 03)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B+ ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tInterrupt: pin A routed to IRQ 9\n\tKernel driver in use: piix4_smbus\n\tKernel modules: i2c_piix4\n\n00:02.0 VGA compatible controller: Device 1234:1111 (rev 02) (prog-if 00 [VGA controller])\n\tSubsystem: Red Hat, Inc. Device 1100\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tRegion 0: Memory at fd000000 (32-bit, prefetchable) [size=16M]\n\tRegion 2: Memory at febd0000 (32-bit, non-prefetchable) [size=4K]\n\tExpansion ROM at 000c0000 [disabled] [size=128K]\n\tKernel driver in use: bochs-drm\n\tKernel modules: bochs\n\n00:03.0 Ethernet controller: Red Hat, Inc. Virtio network device\n\tSubsystem: Red Hat, Inc. Device 0001\n\tPhysical Slot: 3\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 10\n\tRegion 0: I/O ports at c0e0 [size=32]\n\tRegion 1: Memory at febd1000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe000000 (64-bit, prefetchable) [size=16K]\n\tExpansion ROM at feb80000 [disabled] [size=256K]\n\tCapabilities: [98] MSI-X: Enable+ Count=4 Masked-\n\t\tVector table: BAR=1 offset=00000000\n\t\tPBA: BAR=1 offset=00000800\n\tCapabilities: [84] Vendor Specific Information: VirtIO: <unknown>\n\t\tBAR=0 offset=00000000 size=00000000\n\tCapabilities: [70] Vendor Specific Information: VirtIO: Notify\n\t\tBAR=4 offset=00003000 size=00001000 multiplier=00000004\n\tCapabilities: [60] Vendor Specific Information: VirtIO: DeviceCfg\n\t\tBAR=4 offset=00002000 size=00001000\n\tCapabilities: [50] Vendor Specific Information: VirtIO: ISR\n\t\tBAR=4 offset=00001000 size=00001000\n\tCapabilities: [40] Vendor Specific Information: VirtIO: CommonCfg\n\t\tBAR=4 offset=00000000 size=00001000\n\tKernel driver in use: virtio-pci\n\n00:04.0 SCSI storage controller: Red Hat, Inc. Virtio block device\n\tSubsystem: Red Hat, Inc. Device 0002\n\tPhysical Slot: 4\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 11\n\tRegion 0: I/O ports at c000 [size=128]\n\tRegion 1: Memory at febd2000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe004000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: [98] MSI-X: Enable+ Count=3 Masked-\n\t\tVector table: BAR=1 offset=00000000\n\t\tPBA: BAR=1 offset=00000800\n\tCapabilities: [84] Vendor Specific Information: VirtIO: <unknown>\n\t\tBAR=0 offset=00000000 size=00000000\n\tCapabilities: [70] Vendor Specific Information: VirtIO: Notify\n\t\tBAR=4 offset=00003000 size=00001000 multiplier=00000004\n\tCapabilities: [60] Vendor Specific Information: VirtIO: DeviceCfg\n\t\tBAR=4 offset=00002000 size=00001000\n\tCapabilities: [50] Vendor Specific Information: VirtIO: ISR\n\t\tBAR=4 offset=00001000 size=00001000\n\tCapabilities: [40] Vendor Specific Information: VirtIO: CommonCfg\n\t\tBAR=4 offset=00000000 size=00001000\n\tKernel driver in use: virtio-pci\n\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon\n\tSubsystem: Red Hat, Inc. Device 0005\n\tPhysical Slot: 5\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 10\n\tRegion 0: I/O ports at c080 [size=64]\n\tRegion 1: Memory at febd3000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe008000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: [98] MSI-X: Enable+ Count=2 Masked-\n\t\tVector table: BAR=1 offset=00000000\n\t\tPBA: BAR=1 offset=00000800\n\tCapabilities: [84] Vendor Specific Information: VirtIO: <unknown>\n\t\tBAR=0 offset=00000000 size=00000000\n\tCapabilities: [70] Vendor Specific Information: VirtIO: Notify\n\t\tBAR=4 offset=00003000 size=00001000 multiplier=00000004\n\tCapabilities: [60] Vendor Specific Information: VirtIO: DeviceCfg\n\t\tBAR=4 offset=00002000 size=00001000\n\tCapabilities: [50] Vendor Specific Information: VirtIO: ISR\n\t\tBAR=4 offset=00001000 size=00001000\n\tCapabilities: [40] Vendor Specific Information: VirtIO: CommonCfg\n\t\tBAR=4 offset=00000000 size=00001000\n\tKernel driver in use: virtio-pci\n\n", "-vnn": "00:00.0 Host bridge [0600]: Intel Corporation 440FX - 82441FX PMC [Natoma] [8086:1237] (rev 02)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tFlags: fast devsel\n\n00:01.0 ISA bridge [0601]: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II] [8086:7000]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tPhysical Slot: 1\n\tFlags: medium devsel\n\n00:01.1 IDE interface [0101]: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II] [8086:7010] (prog-if 80 [ISA Compatibility mode-only controller, supports bus mastering])\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tPhysical Slot: 1\n\tFlags: bus master, medium devsel, latency 0\n\tI/O ports at 01f0 [size=8]\n\tI/O ports at 03f4\n\tI/O ports at 0170 [size=8]\n\tI/O ports at 0374\n\tI/O ports at c100 [size=16]\n\tKernel driver in use: ata_piix\n\tKernel modules: ata_piix, ata_generic\n\n00:01.2 USB controller [0c03]: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] [8086:7020] (rev 01) (prog-if 00 [UHCI])\n\tSubsystem: Red Hat, Inc. QEMU Virtual Machine [1af4:1100]\n\tPhysical Slot: 1\n\tFlags: bus master, fast devsel, latency 0, IRQ 11\n\tI/O ports at c0c0 [size=32]\n\tKernel driver in use: uhci_hcd\n\tKernel modules: uhci_hcd\n\n00:01.3 Bridge [0680]: Intel Corporation 82371AB/EB/MB PIIX4 ACPI [8086:7113] (rev 03)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tPhysical Slot: 1\n\tFlags: medium devsel, IRQ 9\n\tKernel driver in use: piix4_smbus\n\tKernel modules: i2c_piix4\n\n00:02.0 VGA compatible controller [0300]: Device [1234:1111] (rev 02) (prog-if 00 [VGA controller])\n\tSubsystem: Red Hat, Inc. Device [1af4:1100]\n\tFlags: fast devsel\n\tMemory at fd000000 (32-bit, prefetchable) [size=16M]\n\tMemory at febd0000 (32-bit, non-prefetchable) [size=4K]\n\tExpansion ROM at 000c0000 [disabled] [size=128K]\n\tKernel driver in use: bochs-drm\n\tKernel modules: bochs\n\n00:03.0 Ethernet controller [0200]: Red Hat, Inc. Virtio network device [1af4:1000]\n\tSubsystem: Red Hat, Inc. Device [1af4:0001]\n\tPhysical Slot: 3\n\tFlags: bus master, fast devsel, latency 0, IRQ 10\n\tI/O ports at c0e0 [size=32]\n\tMemory at febd1000 (32-bit, non-prefetchable) [size=4K]\n\tMemory at fe000000 (64-bit, prefetchable) [size=16K]\n\tExpansion ROM at feb80000 [disabled] [size=256K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:04.0 SCSI storage controller [0100]: Red Hat, Inc. Virtio block device [1af4:1001]\n\tSubsystem: Red Hat, Inc. Device [1af4:0002]\n\tPhysical Slot: 4\n\tFlags: bus master, fast devsel, latency 0, IRQ 11\n\tI/O ports at c000 [size=128]\n\tMemory at febd2000 (32-bit, non-prefetchable) [size=4K]\n\tMemory at fe004000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon [1af4:1002]\n\tSubsystem: Red Hat, Inc. Device [1af4:0005]\n\tPhysical Slot: 5\n\tFlags: bus master, fast devsel, latency 0, IRQ 10\n\tI/O ports at c080 [size=64]\n\tMemory at febd3000 (32-bit, non-prefetchable) [size=4K]\n\tMemory at fe008000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n", "-D": "0000:00:00.0 Host bridge: Intel Corporation 440FX - 82441FX PMC [Natoma] (rev 02)\n0000:00:01.0 ISA bridge: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II]\n0000:00:01.1 IDE interface: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II]\n0000:00:01.2 USB controller: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] (rev 01)\n0000:00:01.3 Bridge: Intel Corporation 82371AB/EB/MB PIIX4 ACPI (rev 03)\n0000:00:02.0 VGA compatible controller: Device 1234:1111 (rev 02)\n0000:00:03.0 Ethernet controller: Red Hat, Inc. Virtio network device\n0000:00:04.0 SCSI storage controller: Red Hat, Inc. Virtio block device\n0000:00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon\n", "-n": "00:00.0 0600: 8086:1237 (rev 02)\n00:01.0 0601: 8086:7000\n00:01.1 0101: 8086:7010\n00:01.2 0c03: 8086:7020 (rev 01)\n00:01.3 0680: 8086:7113 (rev 03)\n00:02.0 0300: 1234:1111 (rev 02)\n00:03.0 0200: 1af4:1000\n00:04.0 0100: 1af4:1001\n00:05.0 00ff: 1af4:1002\n", "-k": "00:00.0 Host bridge: Intel Corporation 440FX - 82441FX PMC [Natoma] (rev 02)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n00:01.0 ISA bridge: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n00:01.1 IDE interface: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tKernel driver in use: ata_piix\n\tKernel modules: ata_piix, ata_generic\n00:01.2 USB controller: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] (rev 01)\n\tSubsystem: Red Hat, Inc. QEMU Virtual Machine\n\tKernel driver in use: uhci_hcd\n\tKernel modules: uhci_hcd\n00:01.3 Bridge: Intel Corporation 82371AB/EB/MB PIIX4 ACPI (rev 03)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine\n\tKernel driver in use: piix4_smbus\n\tKernel modules: i2c_piix4\n00:02.0 VGA compatible controller: Device 1234:1111 (rev 02)\n\tSubsystem: Red Hat, Inc. Device 1100\n\tKernel driver in use: bochs-drm\n\tKernel modules: bochs\n00:03.0 Ethernet controller: Red Hat, Inc. Virtio network device\n\tSubsystem: Red Hat, Inc. Device 0001\n\tKernel driver in use: virtio-pci\n00:04.0 SCSI storage controller: Red Hat, Inc. Virtio block device\n\tSubsystem: Red Hat, Inc. Device 0002\n\tKernel driver in use: virtio-pci\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon\n\tSubsystem: Red Hat, Inc. Device 0005\n\tKernel driver in use: virtio-pci\n", "-t": "-[0000:00]-+-00.0\n           +-01.0\n           +-01.1\n           +-01.2\n           +-01.3\n           +-02.0\n           +-03.0\n           +-04.0\n           \\-05.0\n", "-nnk": "00:00.0 Host bridge [0600]: Intel Corporation 440FX - 82441FX PMC [Natoma] [8086:1237] (rev 02)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n00:01.0 ISA bridge [0601]: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II] [8086:7000]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n00:01.1 IDE interface [0101]: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II] [8086:7010]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tKernel driver in use: ata_piix\n\tKernel modules: ata_piix, ata_generic\n00:01.2 USB controller [0c03]: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] [8086:7020] (rev 01)\n\tSubsystem: Red Hat, Inc. QEMU Virtual Machine [1af4:1100]\n\tKernel driver in use: uhci_hcd\n\tKernel modules: uhci_hcd\n00:01.3 Bridge [0680]: Intel Corporation 82371AB/EB/MB PIIX4 ACPI [8086:7113] (rev 03)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tKernel driver in use: piix4_smbus\n\tKernel modules: i2c_piix4\n00:02.0 VGA compatible controller [0300]: Device [1234:1111] (rev 02)\n\tSubsystem: Red Hat, Inc. Device [1af4:1100]\n\tKernel driver in use: bochs-drm\n\tKernel modules: bochs\n00:03.0 Ethernet controller [0200]: Red Hat, Inc. Virtio network device [1af4:1000]\n\tSubsystem: Red Hat, Inc. Device [1af4:0001]\n\tKernel driver in use: virtio-pci\n00:04.0 SCSI storage controller [0100]: Red Hat, Inc. Virtio block device [1af4:1001]\n\tSubsystem: Red Hat, Inc. Device [1af4:0002]\n\tKernel driver in use: virtio-pci\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon [1af4:1002]\n\tSubsystem: Red Hat, Inc. Device [1af4:0005]\n\tKernel driver in use: virtio-pci\n", "-vvnn": "00:00.0 Host bridge [0600]: Intel Corporation 440FX - 82441FX PMC [Natoma] [8086:1237] (rev 02)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\n00:01.0 ISA bridge [0601]: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II] [8086:7000]\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\n00:01.1 IDE interface [0101]: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II] [8086:7010] (prog-if 80 [ISA Compatibility mode-only controller, supports bus mastering])\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B+ ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tRegion 0: I/O ports at 01f0 [size=8]\n\tRegion 1: I/O ports at 03f4\n\tRegion 2: I/O ports at 0170 [size=8]\n\tRegion 3: I/O ports at 0374\n\tRegion 4: I/O ports at c100 [size=16]\n\tKernel driver in use: ata_piix\n\tKernel modules: ata_piix, ata_generic\n\n00:01.2 USB controller [0c03]: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] [8086:7020] (rev 01) (prog-if 00 [UHCI])\n\tSubsystem: Red Hat, Inc. QEMU Virtual Machine [1af4:1100]\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin D routed to IRQ 11\n\tRegion 4: I/O ports at c0c0 [size=32]\n\tKernel driver in use: uhci_hcd\n\tKernel modules: uhci_hcd\n\n00:01.3 Bridge [0680]: Intel Corporation 82371AB/EB/MB PIIX4 ACPI [8086:7113] (rev 03)\n\tSubsystem: Red Hat, Inc. Qemu virtual machine [1af4:1100]\n\tPhysical Slot: 1\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B+ ParErr- DEVSEL=medium >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tInterrupt: pin A routed to IRQ 9\n\tKernel driver in use: piix4_smbus\n\tKernel modules: i2c_piix4\n\n00:02.0 VGA compatible controller [0300]: Device [1234:1111] (rev 02) (prog-if 00 [VGA controller])\n\tSubsystem: Red Hat, Inc. Device [1af4:1100]\n\tControl: I/O+ Mem+ BusMaster- SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx-\n\tStatus: Cap- 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tRegion 0: Memory at fd000000 (32-bit, prefetchable) [size=16M]\n\tRegion 2: Memory at febd0000 (32-bit, non-prefetchable) [size=4K]\n\tExpansion ROM at 000c0000 [disabled] [size=128K]\n\tKernel driver in use: bochs-drm\n\tKernel modules: bochs\n\n00:03.0 Ethernet controller [0200]: Red Hat, Inc. Virtio network device [1af4:1000]\n\tSubsystem: Red Hat, Inc. Device [1af4:0001]\n\tPhysical Slot: 3\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 10\n\tRegion 0: I/O ports at c0e0 [size=32]\n\tRegion 1: Memory at febd1000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe000000 (64-bit, prefetchable) [size=16K]\n\tExpansion ROM at feb80000 [disabled] [size=256K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:04.0 SCSI storage controller [0100]: Red Hat, Inc. Virtio block device [1af4:1001]\n\tSubsystem: Red Hat, Inc. Device [1af4:0002]\n\tPhysical Slot: 4\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 11\n\tRegion 0: I/O ports at c000 [size=128]\n\tRegion 1: Memory at febd2000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe004000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon [1af4:1002]\n\tSubsystem: Red Hat, Inc. Device [1af4:0005]\n\tPhysical Slot: 5\n\tControl: I/O+ Mem+ BusMaster+ SpecCycle- MemWINV- VGASnoop- ParErr- Stepping- SERR+ FastB2B- DisINTx+\n\tStatus: Cap+ 66MHz- UDF- FastB2B- ParErr- DEVSEL=fast >TAbort- <TAbort- <MAbort- >SERR- <PERR- INTx-\n\tLatency: 0\n\tInterrupt: pin A routed to IRQ 10\n\tRegion 0: I/O ports at c080 [size=64]\n\tRegion 1: Memory at febd3000 (32-bit, non-prefetchable) [size=4K]\n\tRegion 4: Memory at fe008000 (64-bit, prefetchable) [size=16K]\n\tCapabilities: <access denied>\n\tKernel driver in use: virtio-pci\n\n", "-mm": "00:00.0 \"Host bridge\" \"Intel Corporation\" \"440FX - 82441FX PMC [Natoma]\" -r02 -p00 \"Red Hat, Inc.\" \"Qemu virtual machine\"\n00:01.0 \"ISA bridge\" \"Intel Corporation\" \"82371SB PIIX3 ISA [Natoma/Triton II]\" -p00 \"Red Hat, Inc.\" \"Qemu virtual machine\"\n00:01.1 \"IDE interface\" \"Intel Corporation\" \"82371SB PIIX3 IDE [Natoma/Triton II]\" -p80 \"Red Hat, Inc.\" \"Qemu virtual machine\"\n00:01.2 \"USB controller\" \"Intel Corporation\" \"82371SB PIIX3 USB [Natoma/Triton II]\" -r01 -p00 \"Red Hat, Inc.\" \"QEMU Virtual Machine\"\n00:01.3 \"Bridge\" \"Intel Corporation\" \"82371AB/EB/MB PIIX4 ACPI\" -r03 -p00 \"Red Hat, Inc.\" \"Qemu virtual machine\"\n00:02.0 \"VGA compatible controller\" \"Vendor 1234\" \"Device 1111\" -r02 -p00 \"Red Hat, Inc.\" \"Device 1100\"\n00:03.0 \"Ethernet controller\" \"Red Hat, Inc.\" \"Virtio network device\" -p00 \"Red Hat, Inc.\" \"Device 0001\"\n00:04.0 \"SCSI storage controller\" \"Red Hat, Inc.\" \"Virtio block device\" -p00 \"Red Hat, Inc.\" \"Device 0002\"\n00:05.0 \"Unclassified device [00ff]\" \"Red Hat, Inc.\" \"Virtio memory balloon\" -p00 \"Red Hat, Inc.\" \"Device 0005\"\n", "": "00:00.0 Host bridge: Intel Corporation 440FX - 82441FX PMC [Natoma] (rev 02)\n00:01.0 ISA bridge: Intel Corporation 82371SB PIIX3 ISA [Natoma/Triton II]\n00:01.1 IDE interface: Intel Corporation 82371SB PIIX3 IDE [Natoma/Triton II]\n00:01.2 USB controller: Intel Corporation 82371SB PIIX3 USB [Natoma/Triton II] (rev 01)\n00:01.3 Bridge: Intel Corporation 82371AB/EB/MB PIIX4 ACPI (rev 03)\n00:02.0 VGA compatible controller: Device 1234:1111 (rev 02)\n00:03.0 Ethernet controller: Red Hat, Inc. Virtio network device\n00:04.0 SCSI storage controller: Red Hat, Inc. Virtio block device\n00:05.0 Unclassified device [00ff]: Red Hat, Inc. Virtio memory balloon\n"};
function lspci(a){
  var v=0,n=0,k=false,t=false,Dm=false,m=0,sel=null,dev=null;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x.charAt(0)!=='-'){err('lspci: Unexpected argument: '+x);st(2);return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='v')v++;else if(c==='n')n++;else if(c==='k')k=true;else if(c==='t')t=true;else if(c==='D')Dm=true;else if(c==='m')m++;
      else if(c==='s'||c==='d'){var val=x.slice(j+1)||a[++i];if(val===undefined){err("lspci: option requires an argument -- '"+c+"'");st(2);return}if(c==='s')sel=val;else dev=val;break}
      else if('qQbxAOFHiPpGuJ'.indexOf(c)>=0)return false;
      else{err("lspci: invalid option -- '"+c+"'");say([]);return false}}
  }
  var key;
  if(t)key=v?'-tv':'-t';
  else if(m)key=v?'-vmm':'-mm';
  else if(v>=2)key=isRoot()&&n<2?'-root-vv':n>=2?'-vvnn':'-vv';
  else if(v===1)key=n>=2?'-vnn':'-v';
  else if(k)key=n>=2?'-nnk':'-k';
  else key=n===1?'-n':n>=2?'-nn':'';
  if(t){out(LSP[key]);return}
  var txt=LSP[key],blocks=[],cur=null,sep=v||m>=2;
  txt.split('\n').forEach(function(l){
    if(sep){if(l===''){if(cur){blocks.push(cur);cur=null}return}if(!cur)cur=[];cur.push(l);return}
    if(l==='')return;if(!/^\t/.test(l)){cur=[l];blocks.push(cur)}else cur.push(l);
  });
  if(cur&&sep)blocks.push(cur);
  var ids=LSP['-n'].split('\n').filter(Boolean).map(function(l){var mm=/^(\S+) [0-9a-f]{4}: ([0-9a-f]{4}):([0-9a-f]{4})/.exec(l);return mm?[mm[1],mm[2],mm[3]]:null});
  function slotOf(b){var mm=/^(?:Slot:\t)?(\S+)/.exec(b[0]);return mm?mm[1]:''}
  if(sel!==null){
    var sm=/^(?:(?:([0-9a-f]{1,4}):)?([0-9a-f]{1,2}):)?([0-9a-f]{1,2})?(?:\.([0-7]))?$/i.exec(sel);
    if(!sm){err('lspci: -s: Invalid slot number');st(2);return}
    blocks=blocks.filter(function(b){var s=slotOf(b),d=s.split(/[:.]/);return (!sm[2]||parseInt(sm[2],16)===parseInt(d[0],16))&&(!sm[3]||parseInt(sm[3],16)===parseInt(d[1],16))&&(sm[4]===undefined||+sm[4]===+d[2])});
  }
  if(dev!==null){
    var dm=/^([0-9a-f]{0,4}):([0-9a-f]{0,4})(?::([0-9a-f]{0,4}))?$/i.exec(dev);
    if(!dm){err('lspci: -d: Invalid vendor ID');st(2);return}
    blocks=blocks.filter(function(b){var s=slotOf(b),id=ids.filter(function(q){return q&&q[0]===s})[0];return id&&(!dm[1]||parseInt(dm[1],16)===parseInt(id[1],16))&&(!dm[2]||parseInt(dm[2],16)===parseInt(id[2],16))});
  }
  var L=[];blocks.forEach(function(b){var bb=b.slice();if(Dm)bb[0]=bb[0].replace(/^(Slot:\t)?/,'$10000:');L=L.concat(bb);if(sep)L.push('')});
  say(L);
}

/* ---------- modinfo: kmod 34.2's tools/modinfo.c, over every module of the kernel (kmods.js, read when first needed). A name is
   looked up as libkmod does: a module of modules.dep, then modules.symbols (symbol:NAME), then modules.alias (the aliases' patterns,
   as fnmatch), then a built-in module by name, then a built-in module's alias; with -m, by name only. A file named with a module's
   extension is read as that file: the modules' files are those of the package, under /lib/modules (or /usr/lib/modules) ---------- */
var KVER='6.12.117+deb13-amd64';
var MI_HELP="Usage:\n\tmodinfo [options] <modulename|filename> [args]\nOptions:\n\t-a, --author                Print only 'author'\n\t-d, --description           Print only 'description'\n"+
  "\t-l, --license               Print only 'license'\n\t-p, --parameters            Print only 'parm'\n\t-n, --filename              Print only 'filename'\n\t-0, --null                  Use \\0 instead of \\n\n"+
  "\t-m, --modname               Handle argument as module name instead of alias or filename\n\t-F, --field=FIELD           Print only provided FIELD\n\t-k, --set-version=VERSION   Use VERSION instead of `uname -r`\n"+
  "\t-b, --basedir=DIR           Use DIR as filesystem root for /lib/modules\n\t-V, --version               Show version\n\t-h, --help                  Show this help\n";
var MI_LONG=[['author','a'],['description','d'],['license','l'],['parameters','p'],['filename','n'],['null','0'],['modname','m'],['field','F',1],['set-version','k',1],['basedir','b',1],['version','V'],['help','h']];
function kmodNorm(s){var o='',br=false;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='['&&!br)br=true;else if(c===']')br=false;o+=c==='-'&&!br?'_':c}return o} /* alias_normalize */
function fnmatchRe(p){var r='',i=0;while(i<p.length){var c=p.charAt(i++);
  if(c==='*')r+='[\\s\\S]*';else if(c==='?')r+='[\\s\\S]';
  else if(c==='['){var j=i;if(p.charAt(j)==='!'||p.charAt(j)==='^')j++;if(p.charAt(j)===']')j++;while(j<p.length&&p.charAt(j)!==']')j++;
    if(j>=p.length)r+='\\[';else{var set=p.slice(i,j);if(/^[!^]/.test(set))set='^'+set.slice(1);r+='['+set.replace(/\\/g,'\\\\')+']';i=j+1}}
  else r+=c.replace(/[.+^${}()|\\\/]/g,'\\$&');}
  return P.safeRe('^'+r+'$')} /* the module's alias against the visitor's word: not the browser's own matcher */
function modinfo(a,raw,w){ /* getopt names it by argv[0], as typed (/usr/sbin/modinfo); its own errors by its short name */
  var me=w&&w[0]||'modinfo',field=null,sep='\n',byName=false,kv=null,root=null,args=[],i;
  function opt(c,val){
    if(c==='h'){P.say(MI_HELP.replace(/\n$/,'').split('\n'));return 0}
    if(c==='V'){P.say(['kmod version 34.2','+ZSTD +XZ -ZLIB +OPENSSL']);return 0}
    if(c==='a')field='author';else if(c==='d')field='description';else if(c==='l')field='license';else if(c==='p')field='parm';else if(c==='n')field='filename';
    else if(c==='0')sep='\0';else if(c==='m')byName=true;else if(c==='F')field=val;else if(c==='k')kv=val;else if(c==='b')root=val;
    return -1;
  }
  for(i=0;i<a.length;i++){var x=a[i],r;
    if(x==='--'){args=args.concat(a.slice(i+1));break}
    if(/^--./.test(x)){ /* getopt_long: a long option or a unique beginning of one */
      var eq=x.indexOf('='),nm=x.slice(2,eq<0?x.length:eq),val=eq<0?null:x.slice(eq+1);
      var hit=MI_LONG.filter(function(l){return l[0]===nm});if(!hit.length)hit=MI_LONG.filter(function(l){return l[0].indexOf(nm)===0});
      if(!hit.length){err(me+": unrecognized option '"+x+"'");st(1);return}
      if(hit.length>1){err(me+": option '"+(eq<0?x:x.slice(0,eq))+"' is ambiguous; possibilities:"+hit.map(function(l){return " '--"+l[0]+"'"}).join(''));st(1);return}
      var L=hit[0];
      if(L[2]){if(val===null){if(i+1>=a.length){err(me+": option '--"+L[0]+"' requires an argument");st(1);return}val=a[++i]}}
      else if(val!==null){err(me+": option '--"+L[0]+"' doesn't allow an argument");st(1);return}
      if((r=opt(L[1],val))>=0){st(r);return}
      continue;
    }
    if(x.length>1&&x.charAt(0)==='-'){
      for(var j=1;j<x.length;j++){var c=x.charAt(j);
        if('Fkb'.indexOf(c)>=0){var v=x.slice(j+1);if(!v){if(i+1>=a.length){err(me+": option requires an argument -- '"+c+"'");st(1);return}v=a[++i]}opt(c,v);break}
        if('adlpn0mVh'.indexOf(c)<0){err(me+": invalid option -- '"+c+"'");st(1);return}
        if((r=opt(c))>=0){st(r);return}
      }
      continue;
    }
    args.push(x);
  }
  if(!args.length){err('modinfo: ERROR: missing module or filename.');st(1);return}
  /* the directory the modules are looked for in: /lib/modules/`uname -r`, or DIR/lib/modules/VERSION */
  var here=root===null&&kv===null||(kv===null||kv===KVER)&&(root===null||root===''||P.norm(root)==='/');
  var M=null;
  P.queue(function(){if(!D.kmods)return P.load(['kmods.js'])});
  P.queue(function(){if(D.kmods)return D.kmods().then(function(T){M=T})});
  P.queue(function(){
    if(!M){err('modinfo: ERROR: Module '+args[0]+' not found.');P.status(1);return} /* no kmods.js (_build/build.sh makes it): the first answer for a name */
    var named={},buf='',rc=0;M.forEach(function(m){named[m.name]=m});
    function flush(){if(!buf)return;var R=P.lines(buf);P.say(R);buf=''}
    function fail(s){flush();err('modinfo: ERROR: '+s);rc=1}
    function aliases(m){return m.raw.filter(function(f){return f[0]==='alias'}).map(function(f){return f[1]})}
    function byAlias(n,bi){return M.filter(function(m){return (m.path==='')===bi&&aliases(m).some(function(p){return fnmatchRe(kmodNorm(p)).test(n)})})}
    function lookup(s){ /* kmod_module_new_from_lookup */
      if(!here)return [];var n=kmodNorm(s),m=named[n],R;
      if(m&&m.path)return [m];
      if(/^symbol:/.test(n)&&M.sym&&M.sym.has(n.slice(7)))return [named[M.sym.get(n.slice(7))]]; /* modules.symbols */
      if((R=byAlias(n,false)).length)return R;
      if(m)return [m];
      return byAlias(n,true);
    }
    function parm(p,full){ /* name, description and type, as modinfo_do and modinfo_params_do print them */
      var pre=full?'parm:'.padEnd(16):'';
      if(p[1]===null)return pre+p[0]+(full?':':': (')+p[2]+(full?'':')');
      return pre+p[0]+':'+p[1]+(p[2]!==null?' ('+p[2]+')':'');
    }
    function show(m,fn){ /* modinfo_do */
      var o='',bi=m.path==='';
      if(bi){if(field===null)o+='name:'.padEnd(16)+m.name+sep;else if(field==='name')o+=m.name+sep;fn='(builtin)'}
      if(field==='filename'){buf+=o+fn+sep;return}
      if(field===null)o+='filename:'.padEnd(16)+fn+sep;
      if(field==='parm'){m.parms.forEach(function(p){o+=parm(p,false)+sep});buf+=o;return}
      if(field==='parmtype'){var typed=m.parms.map(function(p,k){return k}).filter(function(k){return m.parms[k][2]!==null}).reverse();
        (m.pt||typed).forEach(function(k){o+=m.parms[k][0]+':'+m.parms[k][2]+sep});buf+=o;return}
      m.raw.forEach(function(f){
        if(field!==null){if(f[0]===field)o+=f[1]+sep;return}
        o+=sep==='\0'?f[0]+'='+f[1]+sep:f[0]+':'+' '.repeat(15-Math.min(f[0].length,15))+f[1]+sep;
      });
      if(field===null)m.parms.forEach(function(p){o+=parm(p,true)+sep});
      buf+=o;
    }
    args.forEach(function(x){
      if(byName){var n=kmodNorm(x),m=here&&named[n];if(m)show(m,'/lib/modules/'+KVER+'/kernel/'+m.path+'.ko.xz');else fail('Module name '+x+' not found.');return}
      if(/\.ko(\.(gz|xz|zst))?$/.test(x)){ /* a file: the package's module files are there; any other file of that name is none */
        var abs=x.charAt(0)==='/'?x:P.st.cwd+'/'+x,real=P.norm(abs).replace(/^\/usr(?=\/lib\/modules\/)/,'');
        var mf=M.filter(function(m){return m.path&&real==='/lib/modules/'+KVER+'/kernel/'+m.path+'.ko.xz'})[0];
        if(mf){show(mf,abs);return}
        var fo=P.find(P.norm(abs));
        if(fo&&fo.type==='f'){ /* a file that is no module: its name is read, and nothing more */
          if(field==='filename'){buf+=abs+sep;return}
          if(field===null)buf+='filename:'.padEnd(16)+abs+sep;
          fail("could not get modinfo from '"+kmodNorm(x.replace(/^.*\//,'').replace(/\..*$/,''))+"': Invalid argument");return;
        }
      }
      var R=lookup(x);
      if(!R.length){fail('Module '+x+' not found.');return}
      R.forEach(function(m){show(m,'/lib/modules/'+KVER+'/kernel/'+m.path+'.ko.xz')});
    });
    flush();
    if(rc)P.status(rc);
  });
}

/* ---------- zdump without tzdata.js: the browser's own time zone data, with tzdata's abbreviations; localtime is America/Chicago ---------- */
var ZABBR={'Asia/Tokyo':['JST','JDT'],'Asia/Seoul':['KST','KDT'],'Asia/Shanghai':['CST','CDT'],'Asia/Hong_Kong':['HKT','HKST'],'Asia/Jerusalem':['IST','IDT'],'Asia/Karachi':['PKT','PKST'],
  'Asia/Manila':['PST','PDT'],'Asia/Jakarta':['WIB','WIB'],'Africa/Johannesburg':['SAST','SAST'],'Africa/Lagos':['WAT','WAT'],'Africa/Nairobi':['EAT','EAT'],'Europe/Moscow':['MSK','MSD'],'Asia/Kolkata':['IST','IST'],
  'Africa/Cairo':['EET','EEST'],'UTC':['UTC','UTC'],'Etc/UTC':['UTC','UTC'],'Universal':['UTC','UTC'],'Zulu':['UTC','UTC'],'GMT':['GMT','GMT'],'Etc/GMT':['GMT','GMT']};
function zoneOK(z){try{new Intl.DateTimeFormat('en-US',{timeZone:z});return true}catch(e){return false}}
function zOff(z,t){ /* seconds east of UTC at time t (ms) */
  var p=new Intl.DateTimeFormat('en-US',{timeZone:z,timeZoneName:'longOffset'}).formatToParts(new Date(t)).filter(function(x){return x.type==='timeZoneName'})[0].value;
  var m=/GMT(?:([+-])(\d\d):(\d\d)(?::(\d\d))?)?/.exec(p);if(!m||!m[1])return 0;var v=+m[2]*3600+ +m[3]*60+ +(m[4]||0);return m[1]==='-'?-v:v;
}
function zDst(z,t){var n=new Intl.DateTimeFormat('en-US',{timeZone:z,timeZoneName:'long'}).formatToParts(new Date(t)).filter(function(x){return x.type==='timeZoneName'})[0].value;return /Daylight|Summer/.test(n)}
function zAbbr(z,t,off){
  var dst=zDst(z,t);
  if(ZABBR[z])return ZABBR[z][dst?1:0];
  var L=['en-US','en-GB','en-AU','en-NZ','en-IN','en-CA','en-IE','en-ZA'];
  for(var i=0;i<L.length;i++){var a=new Intl.DateTimeFormat(L[i],{timeZone:z,timeZoneName:'short'}).formatToParts(new Date(t)).filter(function(x){return x.type==='timeZoneName'})[0].value;if(/^[A-Z]{2,6}$/.test(a))return a}
  if(new Date(t).getUTCFullYear()<1900&&off%60)return 'LMT';
  var h=Math.floor(Math.abs(off)/3600),mn=Math.floor(Math.abs(off)%3600/60);return (off<0?'-':'+')+String(h).padStart(2,'0')+(mn?String(mn).padStart(2,'0'):'');
}
function civil(sec){ /* any number of seconds since 1970 (a BigInt): [y,m,d,H,M,S,weekday] in the proleptic Gregorian calendar */
  var days=sec/86400n,r=sec%86400n;if(r<0n){r+=86400n;days-=1n}
  var z=days+719468n,era=(z>=0n?z:z-146096n)/146097n,doe=z-era*146097n,yoe=(doe-doe/1460n+doe/36524n-doe/146096n)/365n,y=yoe+era*400n,doy=doe-(365n*yoe+yoe/4n-yoe/100n),mp=(5n*doy+2n)/153n,d=doy-(153n*mp+2n)/5n+1n,m=mp<10n?mp+3n:mp-9n;
  if(m<=2n)y+=1n;var wd=Number(((days%7n)+7n+4n)%7n);var R=Number(r);
  return [y,Number(m),Number(d),Math.floor(R/3600),Math.floor(R%3600/60),R%60,wd];
}
function zfmt(sec,suffix){var c=civil(sec);return P.days[c[6]]+' '+P.months[c[1]-1]+' '+String(c[2]).padStart(2)+' '+String(c[3]).padStart(2,'0')+':'+String(c[4]).padStart(2,'0')+':'+String(c[5]).padStart(2,'0')+' '+c[0]+(suffix?' '+suffix:'')}
function zTransitions(z,lo,hi){ /* [utc seconds of the change, new offset] from year lo to hi */
  var R=[],t=Date.UTC(lo,0,1),end=Date.UTC(hi,0,1),step=86400000*14,prev=zOff(z,t),pa=zAbbr(z,t,prev);
  for(var u=t+step;u<=end+step;u+=step){var o=zOff(z,Math.min(u,end)),ab=o===prev?pa:zAbbr(z,Math.min(u,end),o);
    if(o!==prev||ab!==pa){var a=u-step,b=Math.min(u,end);while(b-a>1000){var mid=Math.floor((a+b)/2000)*1000;if(zOff(z,mid)===prev&&zAbbr(z,mid,prev)===pa)a=mid;else b=mid}R.push([b/1000,o]);prev=o;pa=ab}
    if(u>end)break}
  return R;
}
function zdumpIntl(a){
  var v=false,V=false,c=null,iflag=false,Z=[],i;
  for(i=0;i<a.length;i++){var x=a[i];
    if(x==='--version'){P.typeLine('zdump (Debian GLIBC 2.41-12+deb13u4) 2.41');return}
    if(x==='--help')return false;
    if(x.charAt(0)==='-'&&x.length>1){for(var j=1;j<x.length;j++){var ch=x.charAt(j);if(ch==='v')v=true;else if(ch==='V')V=true;else if(ch==='i')iflag=true;
      else if(ch==='c'||ch==='t'){var val=x.slice(j+1)||a[++i];if(ch==='c')c=val;break}else return false}continue}
    Z.push(x);
  }
  if(!Z.length)return;
  var w=Math.max.apply(null,Z.map(function(z){return z.length})),now=P.now().getTime(),rows=[];
  function real(z){return z==='localtime'?'America/Chicago':z}
  if(!v&&!V&&!iflag){
    Z.forEach(function(z){
      var r=real(z);
      if(!zoneOK(r)){var ab=(/^[A-Za-z]+/.exec(z)||['UTC'])[0];if(ab.length>6)err('zdump: warning: zone "'+z+'" abbreviation "'+ab+'" has more than 6 characters');rows.push(z.padEnd(w)+'  '+zfmt(BigInt(Math.floor(now/1000)),ab.length>=3?ab:'UTC'));return}
      var o=zOff(r,now);rows.push(z.padEnd(w)+'  '+zfmt(BigInt(Math.floor(now/1000))+BigInt(o),zAbbr(r,now,o)));
    });
    say(rows);return;
  }
  var lo=-500,hi=2500; /* zdump's own cutoffs */
  if(c!==null){var cm=/^(?:(-?\d+),)?(-?\d+)$/.exec(c);if(!cm){err('zdump: wild -c argument '+c);st(1);return}if(cm[1]!==undefined)lo=+cm[1];hi=+cm[2]}
  Z.forEach(function(z){
    var r=real(z);if(!zoneOK(r))r='UTC';
    var y0=Math.max(1800,lo),y1=Math.min(2500,hi);
    var T=zTransitions(r,y0,y1),first=zOff(r,Date.UTC(1800,0,1)),last=zOff(r,Date.UTC(2038,0,1));
    function line(t,off){var s=BigInt(t);return z+'  '+zfmt(s,'UT')+' = '+zfmt(s+BigInt(off),zAbbr(r,t*1000,off))+' isdst='+(zDst(r,t*1000)?1:0)+' gmtoff='+off}
    if(iflag){
      rows.push('','TZ="'+z+'"');var o0=T.length?zOff(r,(T[0][0]-1)*1000):zOff(r,Date.UTC(y0,0,1));
      function hm(o){var h=Math.floor(Math.abs(o)/3600),m=Math.floor(Math.abs(o)%3600/60);return (o<0?'-':'+')+String(h).padStart(2,'0')+(m?String(m).padStart(2,'0'):'')}
      rows.push('-\t-\t'+hm(o0)+'\t'+zAbbr(r,(T.length?T[0][0]-1:Date.UTC(y0,0,1)/1000)*1000,o0));
      T.forEach(function(x){var c2=civil(BigInt(x[0]+x[1]));var tm=String(c2[3]).padStart(2,'0')+(c2[4]?':'+String(c2[4]).padStart(2,'0'):'');
        rows.push(c2[0]+'-'+String(c2[1]).padStart(2,'0')+'-'+String(c2[2]).padStart(2,'0')+'\t'+tm+'\t'+hm(x[1])+'\t'+zAbbr(r,x[0]*1000,x[1])+(zDst(r,x[0]*1000)?'\t1':''))});
      return;
    }
    var MINT=-67768040609740800n,MAXT=67768036191676799n,IMIN='-9223372036854775808',IMAX='9223372036854775807';
    function bnd(t,g,ab){ /* a time near the ends of what the C library's gmtime and localtime can show */
      var gm=t>=MINT&&t<=MAXT,lt=t+BigInt(g)>=MINT&&t+BigInt(g)<=MAXT;
      return z+'  '+(gm?zfmt(t,'UT'):t+' (gmtime failed)')+' = '+(lt?zfmt(t+BigInt(g),ab)+' isdst=0 gmtoff='+g:t+' (localtime failed)');
    }
    if(v){
      var gl=BigInt(first),Lo=[MINT-1n,MINT,MINT-gl-1n,MINT-gl].filter(function(x,k,A){return A.indexOf(x)===k}).sort(function(p,q){return p<q?-1:p>q?1:0});
      rows.push(z+'  '+IMIN+' (gmtime failed) = '+IMIN+' (localtime failed)');Lo.forEach(function(t){rows.push(bnd(t,first,'LMT'))});
    }
    T.forEach(function(x){rows.push(line(x[0]-1,zOff(r,(x[0]-1)*1000)));rows.push(line(x[0],x[1]))});
    if(v){
      var gh=BigInt(last),ab2=zAbbr(r,Date.UTC(2037,0,15),last),Hi=[MAXT-gh,MAXT-gh+1n,MAXT,MAXT+1n].filter(function(x,k,A){return A.indexOf(x)===k}).sort(function(p,q){return p<q?-1:p>q?1:0});
      Hi.forEach(function(t){rows.push(bnd(t,last,ab2))});rows.push(z+'  '+IMAX+' (gmtime failed) = '+IMAX+' (localtime failed)');
    }
  });
  say(rows);
}


/* ---------- zdump over the machine's own time zone files: tzdata 2026f-0+deb13u1 (tzdata.js, made by _build/build.sh), read as
   glibc 2.41's localtime reads them (time/tzfile.c, tzset.c): the zone's transitions, the first standard-time type before them,
   the file's TZ string after the last one (or a TZ string given as the zone); and zdump as glibc 2.41 has it (timezone/zdump.c).
   Times are BigInts, as the 64-bit time_t. Without tzdata.js, the browser's own zone data above ---------- */
var TMIN=-(2n**63n),TMAX=2n**63n-1n,YMIN=-67768040609740800n,YMAX=67768036191676799n; /* time_t's ends; the times whose year fits in an int */
function tzParse(s){ /* __tzset_parse_tz: the two rules of a POSIX TZ string */
  var R=[{name:'',off:0,type:0,d:0,m:0,n:0,secs:0},{name:'',off:0,type:0,d:0,m:0,n:0,secs:0}],p=0;
  function name(k){var m=/^[A-Za-z]*/.exec(s.slice(p))[0];if(m.length<3){m=/^<([A-Za-z0-9+-]*)>/.exec(s.slice(p));if(!m||m[1].length<3)return false;R[k].name=m[1];p+=m[0].length;return true}R[k].name=m;p+=m.length;return true}
  function hms(){var m=/^(\d+)(?::(\d+)(?::(\d+))?)?/.exec(s.slice(p));if(!m)return null;p+=m[0].length;return [+m[1]%65536,m[2]===undefined?0:+m[2]%65536,m[3]===undefined?0:+m[3]%65536]}
  function off(k){
    var c=s.charAt(p);if(k===0&&(c===''||c!=='+'&&c!=='-'&&!/\d/.test(c)))return false;
    var sign=-1;if(c==='-'||c==='+'){sign=c==='-'?1:-1;p++}
    var v=hms();
    if(v)R[k].off=sign*(Math.min(v[2],59)+Math.min(v[1],59)*60+Math.min(v[0],24)*3600);
    else if(k===0){R[0].off=0;return false}else R[1].off=R[0].off+3600;
    return true;
  }
  function rule(k){
    var r=R[k];if(s.charAt(p)===',')p++;var c=s.charAt(p),m;
    if(c==='J'||/\d/.test(c)){r.type=c==='J'?1:0;if(r.type===1&&!/\d/.test(s.charAt(++p)))return false;m=/^\d+/.exec(s.slice(p));if(!m||+m[0]>365)return false;if(r.type===1&&+m[0]===0)return false;r.d=+m[0];p+=m[0].length}
    else if(c==='M'){m=/^M(\d+)\.(\d+)\.(\d+)/.exec(s.slice(p));r.type=2;if(!m||+m[1]<1||+m[1]>12||+m[2]<1||+m[2]>5||+m[3]>6)return false;r.m=+m[1];r.n=+m[2];r.d=+m[3];p+=m[0].length}
    else if(c===''){r.type=2;if(k===0){r.m=3;r.n=2;r.d=0}else{r.m=11;r.n=1;r.d=0}}
    else return false;
    c=s.charAt(p);
    if(c!==''&&c!=='/'&&c!==',')return false;
    if(c==='/'){p++;if(p>=s.length)return false;var neg=s.charAt(p)==='-';if(neg)p++;var h=hms()||[2,0,0];r.secs=(neg?-1:1)*(h[0]*3600+h[1]*60+h[2])}
    else r.secs=7200;
    return true;
  }
  if(name(0)&&off(0)){
    if(p<s.length){if(name(1)){off(1);if(p===s.length||s.slice(p)===',')R.norule=true}if(rule(0))rule(1)} /* no rule: posixrules' when it is there (tzDefault), else M3.2.0,M11.1.0 */
    else{R[1].name=R[0].name;R[1].off=R[0].off}
  }
  return R;
}
var MDAYS=[[0,31,59,90,120,151,181,212,243,273,304,334,365],[0,31,60,91,121,152,182,213,244,274,305,335,366]];
function leapY(y){return y%4===0&&(y%100!==0||y%400===0)}
function tzChange(r,y){ /* compute_change, with its int arithmetic */
  var days=0;
  if(y>1970)days=(Math.imul(y-1970,365)+(Math.trunc((y-1)/4)-492)-(Math.trunc((y-1)/100)-19)+(Math.trunc((y-1)/400)-4))|0;
  var t=BigInt(days)*86400n,lp=leapY(y)?1:0;
  if(r.type===1){t+=BigInt((r.d-1)*86400);if(r.d>=60&&lp)t+=86400n}
  else if(r.type===0)t+=BigInt(r.d*86400);
  else{
    t+=BigInt(MDAYS[lp][r.m-1]*86400);
    var m1=(r.m+9)%12+1,yy0=r.m<=2?y-1:y,yy1=Math.trunc(yy0/100),yy2=yy0%100,dow=(Math.trunc((26*m1-2)/10)+1+yy2+Math.trunc(yy2/4)+Math.trunc(yy1/4)-2*yy1)%7;
    if(dow<0)dow+=7;
    var d=r.d-dow;if(d<0)d+=7;
    for(var i=1;i<r.n;i++){if(d+7>=MDAYS[lp][r.m]-MDAYS[lp][r.m-1])break;d+=7}
    t+=BigInt(d*86400);
  }
  return t-BigInt(r.off)+BigInt(r.secs);
}
function utcYear(t){ /* the year of t in UT (t within the int years) */
  if(t>-8000000000000n&&t<8000000000000n)return new Date(Number(t)*1000).getUTCFullYear();
  return Number(civil(t)[0]);
}
function tzRuleAt(R,t){var y=utcYear(t),c0=tzChange(R[0],y),c1=tzChange(R[1],y),dst=c0>c1?(t<c1||t>=c0):(t>=c0&&t<c1);return {off:R[dst?1:0].off,isdst:dst?1:0,abbr:R[dst?1:0].name}}
function tzDefault(TZ,R,ST){ /* __tzfile_default: a TZ string with daylight time but no rule takes the transitions of posixrules
  (-> America/New_York): every one becomes the user's standard or daylight type by its own flavour, and is moved by the user's
  standard offset less the rule file's last standard one when wall time was standard before it, else by the user's daylight
  offset less rule_dstoff, which only a zone file without transitions or an earlier such TZ string sets in the same process
  (0 at first). (The few transitions zic marks as in UT, 1883's and 1945's, are left alone in glibc; moving them here changes
  nothing seen, as the flavour is the same on both sides.) Past the last transition the file's own TZ string, names and all */
  var F=TZ.get('posixrules');if(!F||F.types.length<2)return null;
  var n=F.tt.length,i,stdoff=0,isdst=0,tt=new Float64Array(n),ti=new Uint8Array(n);
  for(i=n-1;i>=0;i--)if(!F.types[F.ti[i]][1]){stdoff=F.types[F.ti[i]][0];break}
  for(i=0;i<n;i++){var d=F.types[F.ti[i]][1];tt[i]=F.tt[i]+(isdst?R[1].off-ST.dstoff:R[0].off-stdoff);ti[i]=d;isdst=d}
  ST.dstoff=R[1].off;
  return {types:[[R[0].off,0,R[0].name],[R[1].off,1,R[1].name]],footer:F.footer,tt:tt,ti:ti};
}
function tzFile(TZ,name,ST){ /* the zone as tzset finds it: its file, posixrules' for a TZ string without a rule, or null */
  var nm=name.charAt(0)===':'?name.slice(1):name;
  if(nm==='localtime')nm='America/Chicago'; /* /usr/share/zoneinfo/localtime -> /etc/localtime, which is America/Chicago here */
  var Z=TZ.get(nm);
  if(Z){if(!Z.tt.length)ST.dstoff=Z.types[0][0];return Z}
  var R=tzParse(nm);return R.norule?tzDefault(TZ,R,ST):null;
}
function tzZone(name,Z){ /* localtime for a zone: Z, its file (tzFile), or else its TZ string */
  if(!Z){var R=tzParse(name.charAt(0)===':'?name.slice(1):name);return function(t){return t>=YMIN&&t<=YMAX?tzRuleAt(R,t):null}}
  var tt=Z.tt,ti=Z.ti,ty=Z.types,n=tt.length,R2=Z.footer?tzParse(Z.footer):null,first=0;
  while(first<ty.length&&ty[first][1])first++;if(first===ty.length)first=0;
  function type(i){var x=ty[i];return {off:x[0],isdst:x[1],abbr:x[2]}}
  return function(t){ /* __tzfile_compute: the zone at t, or null when not even UT can show it (then localtime fails) */
    var tn=Number(t);
    if(n===0||tn<tt[0])return type(first);
    if(tn>=tt[n-1]){if(R2&&t>=YMIN&&t<=YMAX)return tzRuleAt(R2,t);return type(ti[n-1])}
    var lo=0,hi=n-1;while(lo+1<hi){var mid=(lo+hi)>>1;if(tn<tt[mid])hi=mid;else lo=mid}
    return type(ti[hi-1]);
  };
}
D.tzLocal=function(TZ,name){ /* localtime under TZ=name, as glibc 2.41's tzset finds it for date: an empty TZ is "Universal"; a zone
  file (:name too, or its full path), else a POSIX TZ string; what is neither is UT, under the name it begins with (TZ=Foo/Bar: Foo;
  EST and Universal are only in tzdata-legacy, which trixie does not install). localtime is /etc/localtime, the visitor's zone here. A
  function of the time (seconds, a BigInt) to {off,isdst,abbr} */
  var nm=name===''?'Universal':name===':'?'UTC':name.charAt(0)===':'?name.slice(1):name; /* ":" alone: the empty file name, which glibc takes as UTC */
  if(nm.indexOf('/usr/share/zoneinfo/')===0)nm=nm.slice(20);
  if(nm==='localtime'||nm==='/etc/localtime')nm=D.zone();
  return tzZone(nm,tzFile(TZ,nm,{dstoff:0}));
};
function tzNext(name,Z,t){ /* the first time after t at which the zone may change, or null: its next transition or rule change */
  var R=Z?(Z.footer?tzParse(Z.footer):null):tzParse(name.charAt(0)===':'?name.slice(1):name),tn=Number(t);
  if(Z&&Z.tt.length&&tn<Z.tt[Z.tt.length-1]){var tt=Z.tt,lo=-1,hi=tt.length-1;while(lo+1<hi){var mid=(lo+hi)>>1;if(tt[mid]>tn)hi=mid;else lo=mid}return BigInt(tt[hi])}
  if(!R||R[0].off===R[1].off&&R[0].name===R[1].name)return null;
  if(t<YMIN||t>YMAX)return null;
  var y=utcYear(t),best=null;
  for(var k=y-1;k<=y+1;k++)[tzChange(R[0],k),tzChange(R[1],k)].forEach(function(c){if(c>t&&(best===null||c<best))best=c});
  return best;
}
function zdumpTz(TZ,a){
  var v=false,V=false,iflag=false,cutarg=null,cuttimes=null,Z=[],i;
  for(i=0;i<a.length;i++)if(a[i]==='--version'){P.typeLine('zdump (Debian GLIBC 2.41-12+deb13u4) 2.41');return}else if(a[i]==='--help')return false;
  for(i=0;i<a.length;i++){var x=a[i];
    if(x==='--'){Z=Z.concat(a.slice(i+1));break}
    if(x.charAt(0)==='-'&&x.length>1){for(var j=1;j<x.length;j++){var ch=x.charAt(j);if(ch==='v')v=true;else if(ch==='V')V=true;else if(ch==='i')iflag=true;
      else if(ch==='c'||ch==='t'){var val=x.slice(j+1);if(!val){if(i+1>=a.length)return false;val=a[++i]}if(ch==='c')cutarg=val;else cuttimes=val;break}else return false}continue}
    Z.push(x);
  }
  if(Z.length===1&&Z[0]==='=')return false;
  function yeartot(y){var t=BigInt(daysFrom(y))*86400n;return t>TMAX?TMAX:t<TMIN?TMIN:t}
  function daysFrom(y){y=BigInt(y);var yy=y-1n,d=365n*(y-1970n)+(fl(yy,4n)-fl(yy,100n)+fl(yy,400n))-(492n-19n+4n);return d}
  function fl(a,b){var q=a/b;if(a%b!==0n&&(a<0n))q-=1n;return q}
  function num(s){var m=/^\s*([+-]?\d+)/.exec(s);if(!m)return null;var n=BigInt(m[1]);if(n>TMAX)n=TMAX;if(n<TMIN)n=TMIN;return {n:n,rest:s.slice(m[0].length)}}
  var cutlo=TMIN,cuthi=TMAX;
  if(iflag||v||V){
    var loY=-500n,hiY=2500n;
    if(cutarg!==null){var A=num(cutarg),B;
      if(A&&A.rest==='')hiY=A.n;
      else if(A&&A.rest.charAt(0)===','&&(B=num(A.rest.slice(1)))&&B.rest===''){loY=A.n;hiY=B.n}
      else{err('zdump: wild -c argument '+cutarg);st(1);return}
    }
    if(cutarg!==null||cuttimes===null){cutlo=yeartot(loY);cuthi=yeartot(hiY)}
    if(cuttimes!==null){var C=num(cuttimes),E;
      if(C&&C.rest===''){var h=C.n;if(h<cuthi){if(h<TMIN+1n)h=TMIN+1n;cuthi=h}}
      else if(C&&C.rest.charAt(0)===','&&(E=num(C.rest.slice(1)))&&E.rest===''){var l=C.n,h2=E.n;if(cutlo<l){if(TMAX<l)l=TMAX;cutlo=l}if(h2<cuthi){if(h2<TMIN+1n)h2=TMIN+1n;cuthi=h2}}
      else{err('zdump: wild -t argument '+cuttimes);st(1);return}
    }
  }
  var now=iflag||v||V?0n:BigInt(Math.floor(P.now().getTime()/1000))||1n,longest=Math.max.apply(null,Z.map(function(z){return z.length}).concat([0])),rows=[];
  function pushOut(){if(rows.length){P.say(rows);rows=[]}}
  var ST={dstoff:0}; /* glibc's rule_dstoff, kept from one zone to the next */
  Z.forEach(function(zone){
    var zfile=tzFile(TZ,zone,ST),zf=tzZone(zone,zfile),warned=false;
    function lt(t){var s=zf(t);if(!s)return null;var l=t+BigInt(s.off);if(l<YMIN||l>YMAX)return null;return s} /* localtime: null when it fails */
    function gm(t){return t>=YMIN&&t<=YMAX}
    function abbrok(ab){
      if(warned)return;var m=/^[A-Za-z0-9+-]*/.exec(ab)[0],wp;
      if(m.length<ab.length)wp="has characters other than ASCII alphanumerics, '-' or '+'";else if(ab.length<3)wp='has fewer than 3 characters';else if(ab.length>6)wp='has more than 6 characters';else return;
      pushOut();err('zdump: warning: zone "'+zone+'" abbreviation "'+ab+'" '+wp);warned=true;
    }
    function show(t,vv){
      var o=zone.padEnd(longest)+'  ',s=lt(t);
      if(vv)o+=(gm(t)?zfmt(t,'UT'):t+' (gmtime failed)')+' = ';
      if(!s)o+=t+' (localtime failed)';
      else{o+=zfmt(t+BigInt(s.off),'')+(s.abbr?' '+s.abbr:'');if(vv)o+=' isdst='+s.isdst+' gmtoff='+s.off}
      rows.push(o);
      if(s&&s.abbr)abbrok(s.abbr);
    }
    function same(p,q){return p.isdst===q.isdst&&p.off===q.off&&p.abbr===q.abbr} /* delta() equal to the time apart means the same offset */
    function hunt(lot,hit,onlyOk){
      var lotm=lt(lot);
      for(;;){
        var t=(lot+hit)/2n;if(((lot+hit)%2n!==0n)&&lot+hit<0n)t-=1n; /* the average, rounding down */
        if(t===lot)break;
        var tm=lt(t);
        if(!!lotm===!!tm&&(onlyOk||lotm&&same(tm,lotm))){lot=t;if(tm)lotm=tm}else hit=t;
      }
      return hit;
    }
    function showextrema(lo,hi){ /* the second-by-second search for where localtime or gmtime starts or stops working, done at the
                                    only seconds where that can happen: the ends of the int years, in UT and in local time */
      var b=hunt(lo,hi,true);
      hi=86400n<hi-b?b+86400n:hi+(hi<TMAX?1n:0n);
      if(86400n<b-lo)lo=b-86400n;
      var C=[YMIN,YMAX+1n];[lo,hi-1n].forEach(function(x){var s=zf(x);if(s)C.push(YMIN-BigInt(s.off),YMAX+1n-BigInt(s.off))});
      C=C.filter(function(c,k){return c>lo&&c<hi&&C.indexOf(c)===k}).sort(function(p,q){return p<q?-1:p>q?1:0});
      C.forEach(function(t){if(!!lt(t-1n)!==!!lt(t)||gm(t-1n)!==gm(t)){show(t-1n,true);show(t,true)}});
    }
    function hm(o,ab){var sg=o<0||o===0&&(ab.charAt(0)==='-'||ab==='zzz')?'-':'+',a=Math.abs(o),ss=a%60,mm=Math.floor(a/60)%60,hh=Math.floor(a/3600),H=String(hh).padStart(2,'0');
      return ss||hh>=100?sg+H+String(mm).padStart(2,'0')+String(ss).padStart(2,'0'):mm?sg+H+String(mm).padStart(2,'0'):sg+H}
    function Q(s){ /* %Q: the offset, the abbreviation unless it is the same, and the isdst flag when set */
      var u=hm(s.off,s.abbr),o=u,showA=u!==s.abbr;
      if(showA)o+='\t'+(/^[A-Za-z]+$/.test(s.abbr)?s.abbr:JSON.stringify(s.abbr).replace(/ /g,'\\s'));
      if(s.isdst)o+=(showA?'\t':'\t\t')+s.isdst;
      return o;
    }
    function trans(t,s){var c=civil(t+BigInt(s.off)),L=String(c[3]).padStart(2,'0')+(c[5]?':'+String(c[4]).padStart(2,'0')+':'+String(c[5]).padStart(2,'0'):c[4]?':'+String(c[4]).padStart(2,'0'):'');
      var Y=c[0]<0n?'-'+String(-c[0]).padStart(4,'0'):String(c[0]).padStart(4,'0');
      rows.push(Y+'-'+String(c[1]).padStart(2,'0')+'-'+String(c[2]).padStart(2,'0')+'\t'+L+'\t'+Q(s))}
    if(now){show(now,false);return}
    var t=TMIN,tm,newtm;
    if(!(iflag||V)){show(t,true);if(!lt(t)&&t<cutlo){if(lt(cutlo))showextrema(t,cutlo)}}
    if(t+1n<cutlo)t=cutlo-1n;
    tm=lt(t);
    if(tm&&iflag){rows.push('','TZ='+JSON.stringify(zone));rows.push('-\t-\t'+Q(tm))}
    var guard=0;
    while(t<cuthi-1n&&++guard<4000000){ /* (the real one would run on for ages where nothing is defined) */
      /* no change before the zone's next transition: the twelve-hour steps up to it are skipped */
      var nx=tm?tzNext(zone,zfile,t):null,lim=cuthi-1n;
      if(tm&&lt(t)&&nx!==null){var k=(nx-t)/43200n-1n;if(k>0n&&t+k*43200n+43200n<lim)t+=k*43200n}
      else if(tm&&nx===null){var tg=YMAX-86400n<lim?YMAX-86400n:lim,k2=(tg-t)/43200n-1n;if(k2>0n&&t+k2*43200n+43200n<lim)t+=k2*43200n}
      var newt=t<TMAX-43200n&&t+43200n<cuthi-1n?t+43200n:cuthi-1n;
      newtm=lt(newt);
      if(!!tm!==!!newtm||tm&&!same(newtm,tm)){
        newt=hunt(t,newt,false);newtm=lt(newt);
        if(iflag){if(newtm)trans(newt,newtm);else rows.push(String(newt))}
        else{show(newt-1n,true);show(newt,true)}
      }
      t=newt;if(newtm)tm=newtm;else tm=null;
    }
    if(!(iflag||V)){
      var nt=TMAX;t=cuthi;
      if(t<nt&&lt(t)&&!lt(nt))showextrema(t,nt);
      show(TMAX,true);
    }
  });
  pushOut();
}
function zdump(a){ /* the machine's zone files when tzdata.js is there, else the browser's own data */
  var TZ=null,r;
  P.queue(function(){if(!D.tzdata)return P.load(['tzdata.js'])});
  P.queue(function(){if(D.tzdata)return D.tzdata().then(function(T){TZ=T})});
  P.queue(function(){if(TZ){if(zdumpTz(TZ,a)===false)D.progFirst('zdump',a)}else if(zdumpIntl(a)===false)D.progFirst('zdump',a)});
}
D.bootUnit=function(n){return BLAME.some(function(b){return b[0]===n})||P.has(CHAIN,n)}; /* a unit the boot loaded */
D.sysArgs={'ssh-keygen':sshKeygen,zdump:zdump,iconv:iconv,sysctl:sysctl,lspci:lspci,modinfo:modinfo,passwd:passwd,chage:chage,'apt-mark':aptMark,'update-alternatives':updAlt,'systemd-analyze':sdAnalyze};
/* groff-base's programs: groff.js has them, the real ones; it is made by _build/build.sh, and where it has not been they give
   their first answers */
['groff','troff','nroff','tbl','eqn','neqn','pic','soelim','preconv','grotty','grops','gtbl','geqn','gpic'].forEach(function(n){D.sysArgs[n]=function(a,raw,w){
  var IN=D.progIn;
  P.queue(function(){if(!D.groffCmd)return P.load(['groff.js'])});
  P.queue(function(){if(D.groffCmd)D.groffCmd(n,a,w,IN);else D.progFirst(n,a)});
}});
Object.keys(D.sysArgs).forEach(function(n){var f=D.sysArgs[n];if(D.progArgs)D.progArgs[n]=function(a,raw,w){if(f(a,raw,w)===false)D.progFirst(n,a,w)}});
});
