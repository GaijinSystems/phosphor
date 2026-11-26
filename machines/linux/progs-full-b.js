/* PHOSPHOR-9 terminal: machine "linux", the programs of trixie's packages (names a to l) that need what the guest at a serial console
   does not have: root, the disk, the console, the hardware, the network or a service. They answer as the real ones answer the
   guest: their answers to each option they list in their help, alone or with the operands a visitor would give (the disk, a
   partition, a user, a file, a folder, a name that is not there), captured from Debian 13's own programs (their texts are under
   the programs' licences, /usr/share/doc/<package>/copyright). A line that was not captured is answered as the captured one
   most like it: the same options with other operands of the same kind (the operands named in the answer are the ones given),
   an option the program does not know as its answer to one it does not know, and an option that changes nothing for the
   guest left out. The answers themselves are in progs-full-3.js and those after it; this is the part that picks one.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
function err(s){P.typeLine(s,'err')}
function st(n){P.queue(function(){P.status(n)})}
var ANS={};
/* the data of a file: {T: [texts], P: {program: {args: text index}}}. A text is [status, lines]: a line that the program wrote on its
   standard error starts with \u0002; \u0001H is the home directory, \u0001C the working one, \u0001U bashbug's "uname output:" line (this
   machine's uname -a, cut as nano shows a long line in 80 columns: 79 characters and >), \u0001T and the others clock() fills: the time it ran;
   status -1: it waits, for input or for ever, until ^C */
D.answers=function(X){if(X)(D.ansQ=D.ansQ||[]).push(X);while(D.ansQ&&D.ansQ.length)take(D.ansQ.shift())}; /* the data files may run before this one */
if(D.ansQ)D.answers();
P.setup(function(){}); /* says it has run: the terminal takes a file that defines nothing as one that failed */
function take(X){Object.keys(X.P).forEach(function(n){var C=X.P[n],K={};Object.keys(C).forEach(function(k){K[k]=X.T[C[k]]});ANS[n]=K;
  P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
    var w0=w&&w[0]||'';
    if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!D.inPath(n)){err(P.profile.notFound.replace('%s',function(){return w0}));st(127);return}
    if(byLink(n,a,raw,w))return;
    if(P.has(HOOK,n)&&HOOK[n](a,w))return;
    ARGV0=w0&&w0!==n?w0:null;
    answer(n,a);
  }});
})}
/* run by the path of a link to it (/usr/sbin/depmod, a link to /usr/bin/kmod): the program is the link's name to itself (argv[0]), whatever
   file loaded since has put it in place under its own name; a copy (cp /usr/bin/kmod ~/k) is the program it was copied from */
function byLink(n,a,raw,w){
  var w0=w&&w[0]||'',b=w0.replace(/^.*\//,'');
  if(w0.indexOf('/')<0||b===n||!P.has(P.cmds,b)||!P.has(P.paths,b))return false;
  var x=P.find(w0);if(!x||x.prog||P.find(P.paths[b]+'/'+b)!==x)return false; /* the program's own link by that name (or one to the same file) */
  P.cmds[b](a,raw,w);return true;
}
var CAPS=['cap_chown','cap_dac_override','cap_dac_read_search','cap_fowner','cap_fsetid','cap_kill','cap_setgid','cap_setuid','cap_setpcap','cap_linux_immutable','cap_net_bind_service',
  'cap_net_broadcast','cap_net_admin','cap_net_raw','cap_ipc_lock','cap_ipc_owner','cap_sys_module','cap_sys_rawio','cap_sys_chroot','cap_sys_ptrace','cap_sys_pacct','cap_sys_admin','cap_sys_boot',
  'cap_sys_nice','cap_sys_resource','cap_sys_time','cap_sys_tty_config','cap_mknod','cap_lease','cap_audit_write','cap_audit_control','cap_setfcap','cap_mac_override','cap_mac_admin','cap_syslog',
  'cap_wake_alarm','cap_block_suspend','cap_audit_read','cap_perfmon','cap_bpf','cap_checkpoint_restore'];
var HOOK={kmod:function(a,w){ /* kmod list is this machine's lsmod; by a name that is neither kmod nor one of its tools (a link or a copy of
    its own) it finds no command to be, and fails saying nothing (kmod.c handle_kmod_compat_commands) */
    if(!/^(kmod|lsmod|rmmod|insmod|modinfo|modprobe|depmod)$/.test(String(w&&w[0]||'kmod').replace(/^.*\//,''))){st(1);return true}
    if(a.length===1&&a[0]==='list'){P.exec('lsmod');return true}},
  capsh:function(a){ /* what capsh works out: a mask decoded, a capability looked up; the guest has none of them */
    if(a.length!==1)return false;var m=/^--(decode|supports|has-p|has-i|has-a|has-b)=(.*)$/.exec(a[0]);if(!m)return false;
    if(m[1]==='decode'){ /* strtoull(arg, NULL, 16): hex digits, after an optional sign and 0x, as far as they go; too big is all ones, a minus counts back from 2^64 */
      var h=/^\s*([+-]?)(?:0x(?=[0-9a-f]))?([0-9a-f]*)/i.exec(m[2]),v=BigInt('0x0'+h[2]),T=1n<<64n,L=[];if(v>=T)v=T-1n;else if(h[1]==='-'&&v)v=T-v;
      for(var i=0;i<64;i++)if(v>>BigInt(i)&1n)L.push(CAPS[i]||String(i));
      P.typeLine('0x'+v.toString(16).padStart(16,'0')+'='+L.join(','));return true}
    var c=m[2].toLowerCase();if(CAPS.indexOf(c)<0){P.typeLine('cap['+m[2]+'] not recognized by library','err');P.queue(function(){P.status(1)});return true}
    if(m[1]==='supports'||m[1]==='has-b')return true;
    P.typeLine('cap['+c+'] not '+(m[1]==='has-p'?'permitted':m[1]==='has-i'?'inheritable':'in ambient vector'),'err');P.queue(function(){P.status(1)});return true}};
/* init and telinit (systemd 257's telinit_parse_argv): after the options, one command of one character, or it says why not before it
   goes near the init daemon (real trixie: init foo, init 3 4, telinit x). systemd run as init by the guest (not PID 1) runs systemctl as
   telinit (main.c): init's commands get telinit's answers (real trixie, booted: init 0, init 3, init q as telinit 0, 3, q) */
HOOK.init=HOOK.telinit=function(a,w){
  var pos=[],i,t;
  for(i=0;i<a.length;i++){if(a[i]==='--'){pos=pos.concat(a.slice(i+1));break}if(a[i]==='--no-wall')continue;if(isOpt(a[i]))return false;pos.push(a[i])}
  t=pos.length>1?'Too many arguments.':pos.length===1&&pos[0].length!==1?'Expected single character argument.':pos.length===1&&'0623451sSqQuU'.indexOf(pos[0])<0?"Unknown command '"+pos[0]+"'.":null;
  if(!t&&pos.length===1&&String(w&&w[0]||'').replace(/^.*\//,'')==='init'&&!P.has(ANS.init,a.join(' '))){P.exec('/usr/sbin/telinit '+a.join(' '));return true} /* a command of one character, and --no-wall or -- */
  if(!t)return false;sdErr(t);st(1);return true;
};
/* localectl's set- verbs with their value ask localed, so polkit's agent first, on the terminal itself (real trixie, booted, as the guest:
   g1-deb/real/vm1.txt s86, vm2.txt t092, t093); the answer after it as captured */
HOOK.localectl=function(a){var o=a.filter(function(x){return x.charAt(0)!=='-'}),V=['status','set-locale','list-locales','set-keymap','list-keymaps','set-x11-keymap','list-x11-keymap-models','list-x11-keymap-layouts','list-x11-keymap-variants','list-x11-keymap-options','help'];
  if(o.length&&V.indexOf(o[0])<0&&D.unknownVerb){D.unknownVerb(o[0],V);return true} /* "did you mean" (real: localectl foo, vm1.txt s85) */
  if(/^set-(locale|keymap|x11-keymap)$/.test(o[0]||'')&&o.length<2){sdErr('Too few arguments.');st(1);return true} /* vm2.txt t094 */
  if(/^set-(keymap|x11-keymap)$/.test(o[0]||'')&&P.st.user!=='root'){ /* no console keymaps are installed (no kbd); X11's is localed's to refuse (vm2.txt t092, t093) */
    if(a.indexOf('--no-ask-password')<0&&D.sdAgent)D.sdAgent();
    sdErr('Failed to set keymap: '+(o[0]==='set-keymap'?'Keymap '+o[1]+' is not installed.':'Access denied'));st(1);return true}
  if(/^set-/.test(o[0]||'')&&o.length>1&&P.st.user!=='root'&&a.indexOf('--no-ask-password')<0&&D.sdAgent)D.sdAgent();return false};
/* busctl's verbs and how many words each takes (busctl.c's table); status takes one bus name at most, and a word that is no bus name has
   no credentials to get (real trixie, booted, as the guest: g2-deb/real/vm1.txt u226-u230) */
HOOK.busctl=function(a){
  var o=a.filter(function(x){return x.charAt(0)!=='-'}),V={list:[0,1],status:[0,2],monitor:[0,1/0],capture:[0,1/0],tree:[0,1/0],introspect:[3,4],call:[5,1/0],emit:[4,1/0],wait:[4,5],'get-property':[5,1/0],'set-property':[6,1/0],help:[0,1/0]}[o[0]||'list'];
  if(!V||a.some(function(x){return /^-/.test(x)}))return false;
  if(o.length<V[0]||o.length>V[1]){sdErr(o.length<V[0]?'Too few arguments.':'Too many arguments.');st(1);return true}
  if(o[0]==='status'&&o.length===2&&!/^(:\d+\.\d+|[A-Za-z_-][\w-]*(\.[A-Za-z_-][\w-]*)+)$/.test(o[1])){sdErr('Failed to get credentials: Invalid argument');st(1);return true}
  return false};
var SDLOG=/^(init|telinit|runlevel)$/,GETOPT=/^[^:]+: (invalid option|unrecognized option|option requires an argument|option '[^']*' (is ambiguous|requires an argument|doesn't allow an argument))/; /* systemd's own: its errors and warnings in colour on a terminal (log.c), not getopt's */
function sdErr(s){if(D.sdErr)D.sdErr(s);else err(s)}
var CAPKIND={nosuchfile:'missing',f:'file',d:'dir','/dev/vda':'dev','/dev/vda1':'dev',guest:'user',root:'user','1':'num',x:'word',users:'group'};
var COMPAT={missing:['missing','word','user'],word:['word','missing','user'],user:['user','missing','word'],num:['num','word','missing'],file:['file','missing'],
  dir:['dir','file'],dev:['dev','file'],group:['group','user','word','missing']};
function kindOf(x){ /* what the operand a visitor gave is, on this machine */
  if(x==='')return 'word';
  var n=/^[\w.\/~-]/.test(x)?P.find(x):null;
  if(n)return /^\/dev\//.test(P.norm(x))?'dev':n.type==='d'?'dir':'file';
  if(/^\d+$/.test(x))return 'num';
  if(P.pwnam&&P.pwnam(x))return 'user';
  if(P.grnam&&P.grnam(x))return 'group';
  return x.indexOf('/')>=0?'missing':'word';
}
function isOpt(t){return t.length>1&&t.charAt(0)==='-'}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function subst(text,pairs){ /* the captured operands, where they stand as words of their own, become the ones given */
  pairs.forEach(function(p){if(p[0]===p[1])return;text=text.replace(new RegExp('(^|[^\\w./-])'+esc(p[0])+'(?![\\w/-]|\\.[\\w])','g'),function(m,b){return b+p[1]})});
  return text;
}
function match(K,a){ /* the captured line most like a, with what to put in place of its operands: {t, pairs}, or null */
  var best=null,bs=1e9;
  Object.keys(K).forEach(function(k){
    var T=k===''?[]:k.split(' ');
    if(T.length!==a.length)return;
    var pairs=[],score=0;
    for(var i=0;i<T.length;i++){
      var c=T[i],x=a[i];
      if(c===x)continue;
      var cm=/^(--?[^=]+=)(.*)$/.exec(c),xm=/^(--?[^=]+=)(.*)$/.exec(x);
      if(cm&&xm&&cm[1]===xm[1]){c=cm[2];x=xm[2]}
      else if(isOpt(c)||isOpt(x))return;
      var ck=CAPKIND[c];if(!ck)return;
      var r=COMPAT[kindOf(x)].indexOf(ck);if(r<0)return;
      score+=1+r;pairs.push([c,x]);
    }
    if(score<bs){bs=score;best={t:K[k],pairs:pairs}}
  });
  return best;
}
var CUR='';
function answer(n,a){
  CUR=n;var K=ANS[n],k=a.join(' ');
  if(Object.prototype.hasOwnProperty.call(K,k)){show(K[k],[]);return}
  var m=match(K,a);
  if(m){show(m.t,m.pairs);return}
  /* the same line in the other form getopt takes: --opt=value as --opt value and back, -ab as -a -b */
  var b=other(K,a);
  if(b){k=b.join(' ');if(Object.prototype.hasOwnProperty.call(K,k)){show(K[k],[]);return}m=match(K,b);if(m){show(m.t,m.pairs);return}}
  /* an option it does not know: what it says to -Z, or to --bogus */
  var known={};Object.keys(K).forEach(function(c){c.split(' ').forEach(function(t){if(isOpt(t))known[t.replace(/=.*/,'')]=true})});delete known['-Z'];delete known['--bogus']; /* those two were asked of every one: they are what it does not know */
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='--')break;
    if(!isOpt(x)||known[x.replace(/=.*/,'')])continue;
    if(/^--/.test(x)&&K['--bogus']){show(K['--bogus'],[['--bogus',x.replace(/=.*/,'')],['bogus',x.slice(2).replace(/=.*/,'')]]);return}
    if(!/^--/.test(x)&&K['-Z']){
      var bad=null;for(var j=1;j<x.length&&!bad;j++)if(!known['-'+x.charAt(j)])bad=x.charAt(j);
      if(bad){show(K['-Z'],[["'Z'","'"+bad+"'"],['-Z','-'+bad],['Z',bad]]);return}
    }
  }
  /* options that change nothing for the guest (their answer alone is its answer with none) are left out, and it is tried again */
  var none=K[''],keep=a.filter(function(x,i){return !(isOpt(x)&&K[x]&&none&&same(K[x],none))});
  if(keep.length<a.length&&keep.length){answer(n,keep);return}
  /* its answer to the last operand alone (what an option's value comes before), or the first option's, or its answer with nothing */
  var op=a.filter(function(x){return !isOpt(x)});
  if(op.length&&op.length<a.length){m=match(K,[op[op.length-1]]);if(m){show(m.t,m.pairs);return}}
  if(a.length&&isOpt(a[0])&&K[a[0]]){show(K[a[0]],[]);return}
  show(none||[0,[]],[]);
}
function same(x,y){return x[0]===y[0]&&x[1].join('\n')===y[1].join('\n')}
var VALUE=/requires an argument|option requires|needs an argument|missing argument|requires a value/; /* what getopt says to an option given no value */
var ROOTW=/^(chgpasswd|chpasswd|gpasswd|groupadd|groupdel|groupmod|grpck|grpconv|grpunconv)$/; /* shadow's tools look for -R and -P as words of their own, before getopt */
function other(K,a){ /* a in the form the captured lines use, or null: a long option's value joined with = or apart, as they have it,
  and short options run together (-ab, -as x) apart, when each was captured alone: all but the last asking for no value */
  var eq={},sp={},solo={},val={},ch=false,out=[];
  Object.keys(K).forEach(function(c){var T=c.split(' ');T.forEach(function(t,i){
    var m=/^(--[^=]+)=/.exec(t);if(m)eq[m[1]]=true;
    else if(/^--./.test(t)&&i+1<T.length&&!isOpt(T[i+1]))sp[t]=true;});
    if(T.length===1&&/^-[^-]$/.test(T[0]))(VALUE.test(K[c][1].join('\n'))?val:solo)[T[0]]=true;});
  for(var i=0;i<a.length;i++){var x=a[i],m=/^(--[^=]+)=(.*)$/.exec(x);
    if(x==='--'){out=out.concat(a.slice(i));break}
    if(m&&!eq[m[1]]&&sp[m[1]]){out.push(m[1],m[2]);ch=true;continue}
    if(/^--./.test(x)&&!m&&eq[x]&&!sp[x]&&i+1<a.length&&!isOpt(a[i+1])){out.push(x+'='+a[i+1]);i++;ch=true;continue}
    if(/^-[^-]{2,}$/.test(x)&&!K[x]&&!(ROOTW.test(CUR)&&/[RP]/.test(x))&&x.slice(1).split('').every(function(c,j,A){return solo['-'+c]||j===A.length-1&&val['-'+c]})){x.slice(1).split('').forEach(function(c){out.push('-'+c)});ch=true;continue}
    out.push(x);
  }
  return ch?out:null;
}
var WHOLE=/^(badblocks|e2fsck|fsck\.ext[234]|debugfs|dumpe2fs|e2freefrag|e2image|e2label|e2mmpstatus|e2undo|e4crypt|e4defrag)$/; /* e2fsprogs: every message by argv[0] */
var ARGV0=null; /* the program's name as it was typed (/usr/sbin/cron): glibc's getopt names it so */
function unameLine(){var u='uname output: Linux '+P.st.hostname+' '+D.krel+' '+D.kbuild+' x86_64 GNU/Linux';return u.length>80?u.slice(0,79)+'>':u}
/* the time a program wrote, as this machine's clock (the visitor's) has it when it runs: \u0001T a log stamp (2026-11-25 00:27:28: exim's),
   \u0001M one with milliseconds (Python logging's ,mmm: debianbts), \u0001N to the minute and \u0001D the day (logrotate -d's "Now:", and the
   midnight a new state starts from), \u0001R as RFC 5322 has it (exim's SMTP greeting), \u0001I an exim message id of that moment (base 62:
   the second, the process, the microsecond), \u0001S systemctl's "since" of a unit that started with the machine (when, and how long ago) */
var B62='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
function b62(v,w){var s='';for(var i=0;i<w;i++){s=B62.charAt(v%62)+s;v=Math.floor(v/62)}return s}
function p2(v){return String(v).padStart(2,'0')}
function ymd(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function hms(d){return p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())}
function ago(ms){var s=Math.max(0,Math.floor(ms/1000)),m=Math.floor(s/60),h=Math.floor(m/60),d=Math.floor(h/24); /* as systemd writes a time span */
  return d?d+' day'+(d>1?'s':'')+' '+h%24+'h ago':h?h+'h '+m%60+'min ago':m?m+'min '+s%60+'s ago':s+'s ago'}
function clock(l,c){
  if(l.indexOf('\u0001')<0)return l;
  if(!c.d){c.d=new Date(P.now());c.pid=P.newPid?P.newPid():1500}
  var d=c.d,o=-d.getTimezoneOffset(),boot=new Date(P.st.login.getTime()-52e3),z=P.tz&&P.tz();
  return l.replace(/\u0001([TMNDRIS])/g,function(m,k){switch(k){
    case 'T':return ymd(d)+' '+hms(d);
    case 'M':return ymd(d)+' '+hms(d)+','+String(d.getMilliseconds()).padStart(3,'0');
    case 'N':return ymd(d)+' '+p2(d.getHours())+':'+p2(d.getMinutes());
    case 'D':return ymd(d);
    case 'R':return P.days[d.getDay()]+', '+p2(d.getDate())+' '+'JanFebMarAprMayJunJulAugSepOctNovDec'.substr(d.getMonth()*3,3)+' '+d.getFullYear()+' '+hms(d)+' '+(o<0?'-':'+')+p2(Math.floor(Math.abs(o)/60))+p2(Math.abs(o)%60);
    case 'I':return b62(Math.floor(d.getTime()/1000),6)+'-'+b62(c.pid,11)+'-'+b62(d.getMilliseconds()*1000+Math.floor(Math.random()*1000),4);
    case 'S':return P.days[boot.getDay()]+' '+ymd(boot)+' '+hms(boot)+(z?' '+z:'')+'; '+ago(d-boot)}})}
function show(t,pairs){
  var rc=t[0],home=P.st.home,me=CUR,now={};
  t[1].forEach(function(l){
    var e=l.charAt(0)==='\u0002';if(e)l=l.slice(1);
    l=clock(subst(l.replace(/\u0001C/g,function(){return P.st.cwd}).replace(/\u0001H/g,function(){return home}),pairs).replace(/\u0001U/g,unameLine),now); /* as functions: a $& in a folder's name stays as it is */
    if(ARGV0&&WHOLE.test(me))l=l.replace(new RegExp('^(Usage: )?'+esc(me)+'(?=[: ])'),function(m,u){return (u||'')+ARGV0});
    else if(ARGV0&&l.indexOf(me+': ')===0&&GETOPT.test(l))l=ARGV0+l.slice(me.length);
    if(e&&(SDLOG.test(me)&&!GETOPT.test(l)||D.sdLine&&D.sdLine(me,l)))sdErr(l); /* real trixie, booted: telinit 0 at the terminal, and 2>f */
    else P.typeLine(l,e?'err':undefined);
  });
  if(rc<0){P.input([],function(){});return} /* it waits until ^C */
  st(rc);
}
})(window.Phosphor);
