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
   machine's uname -a, cut as nano shows a long line in 80 columns: 79 characters and >); status -1: it waits, for input or for ever, until ^C */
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
function show(t,pairs){
  var rc=t[0],home=P.st.home,me=CUR;
  t[1].forEach(function(l){
    var e=l.charAt(0)==='\u0002';if(e)l=l.slice(1);
    l=subst(l.replace(/\u0001C/g,function(){return P.st.cwd}).replace(/\u0001H/g,function(){return home}),pairs).replace(/\u0001U/g,unameLine); /* as functions: a $& in a folder's name stays as it is */
    if(ARGV0&&WHOLE.test(me))l=l.replace(new RegExp('^(Usage: )?'+esc(me)+'(?=[: ])'),function(m,u){return (u||'')+ARGV0});
    else if(ARGV0&&l.indexOf(me+': ')===0&&/^[^:]+: (invalid option|unrecognized option|option requires an argument|option '[^']*' (is ambiguous|requires an argument|doesn't allow an argument))/.test(l))l=ARGV0+l.slice(me.length);
    P.typeLine(l,e?'err':undefined);
  });
  if(rc<0){P.input([],function(){});return} /* it waits until ^C */
  st(rc);
}
})(window.Phosphor);
