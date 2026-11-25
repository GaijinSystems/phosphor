/* PHOSPHOR-9 terminal: machine "linux", more programs of trixie's packages (names a to l) that work here as they do on the server,
   run as the guest at its serial console: util-linux 2.41's colcrt, exch, fadvise, choom, enosys, coresched, fincore, lslogins and
   hardlink; e2fsprogs 1.47's logsave and filefrag; sysvinit's fstab-decode; groff 1.23's grog; XZ Utils 5.8's lzmainfo; gzip 1.13's
   gzexe and bzip2 1.0.8's bzexe; GRUB 2.12's grub-mkrelpath, grub-mkpasswd-pbkdf2, grub-editenv, grub-file, grub-script-check and
   grub-menulst2cfg; liblockfile's dotlockfile; perl 5.40's instmodsh, corelist and encguess; chardet 5.2's chardet and chardetect;
   debconf 1.5's debconf-escape; exim 4.98's exiqsumm. Their messages are the programs' own (GNU GPL and the other licences in
   /usr/share/doc/<package>/copyright), as each answers the guest on Debian 13.
   Loaded when one of them is first run. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})}
function say(L){if(L.length)P.say(L)}
function out(s){say(String(s).replace(/\n$/,'').split('\n'))} /* text that ends its last line */
function st(n){P.queue(function(){P.status(n)})}
function readIn(fn){var L=P.stdin();if(L){fn(L);return}P.input([],function(L){fn(L||[])})} /* a pipe's lines, or what is typed until ^D */
function textOf(n){return P.joined(P.text(n))}
function bytesOf(n){return D.bytesOf(P.text(n))}
function writeBytes(path,u){return P.writeFile(path,P.lines(D.isText(u)?D.TD.decode(u):D.toBin(u)))}
function qa(x){return "'"+x.replace(/'/g,"'\\''")+"'"} /* quoteaf: a file name in the shell's quotes */
function lq(x){return '‘'+x+'’'} /* quote(): curly in the C.UTF-8 locale */
function sq(x){return /^[\w.\/@%+=:,-]+$/.test(x)?x:"'"+x.replace(/'/g,"'\\''")+"'"} /* a word for a command line */
function why(x){var n=P.find(x);return !n?(P.shut&&P.shut(x)?'Permission denied':'No such file or directory'):n.prot?'Permission denied':''}
function run(W){P.exec(W.map(sq).join(' '))} /* a program it starts, as execvp does */
function runnable(c){return c.indexOf('/')>=0?!!P.find(c)&&P.find(c).type!=='d':P.has(P.paths,c)||P.has(P.cmds,c)&&!(P.builtin&&P.builtin(c))}
function ul(prog,ver){return prog+' from util-linux '+(ver||'2.41.5')}
function tryHelp(me,m){if(m)err(me+': '+m);err("Try '"+me+" --help' for more information.");st(1)}
function gopts(me,W,short,longs,argful,each){return D.gopts(me,W,short,longs,argful,each,function(t){tryHelp(me,t);return null})}
function mypid(){return P.pidNow&&P.pidNow()||P.jobs&&0||1000}
var F={};

/* ---------- util-linux colcrt (text-utils/colcrt.c): nroff output for a CRT ---------- */
var COLCRT_HELP=['','Usage:',' colcrt [options] [<file>...]','','Filter nroff output for CRT previewing.','','Options:',' -,  --no-underlining    suppress all underlining',
  ' -2, --half-lines        print all half-lines','',' -h, --help              display this help',' -V, --version           display version','','For more details see colcrt(1).'];
F.colcrt=function(a){
  var nou=false,half=false,W=[];
  a.forEach(function(x){if(x==='-')nou=true;else W.push(x)}); /* the lonely hyphen */
  var g=gopts('colcrt',W,'2Vh',['no-underlining','half-lines','version','help'],'');if(!g)return;
  if(g.o.V||g.o.version){P.typeLine(ul('colcrt'));return}
  if(g.o.h||g.o.help){say(COLCRT_HELP);return}
  if(g.o['no-underlining'])nou=true;if(g.o[2]||g.o['half-lines'])half=true;
  var o=[],files=g.ops.slice(),line=[],under=[],need=false,pnl=true,first=true;
  function reset(){line=[];under=[]}
  function lines(col){ /* output_lines */
    var s='';for(var i=0;i<line.length&&line[i]!==undefined;i++)s+=line[i];
    s=s.replace(/\s+$/,'');
    if(pnl)o.push(s);else if(s)o.push(s+'\u0000');
    if(!half&&!nou)pnl=false;
    line=[];
    if(need){need=false;var u='';for(var j=0;j<col;j++)u+=under[j]||' ';o.push(u.replace(/\s+$/,''));under=[]}
    else if(half&&col>0)o.push('');
  }
  function feed(t){
    pnl=true;if(half&&first)o.push('');first=false;
    var col=0,i=0;
    for(;;col++){
      if(col>131){lines(col);var k=t.indexOf('\n',i);if(k<0)return;i=k+1;col=-1;continue}
      if(i>=t.length){pnl=false;lines(col);return}
      var c=t.charAt(i++);
      if(c==='\x1b'){var c2=t.charAt(i++);if(c2==='8'||c2==='7'){var n=c2==='8'?1:2;while(n>0&&col>0){line[col]=undefined;under[col]=' ';n--;col--}}continue}
      if(c==='\n'){lines(col);col=-1;continue}
      if(c==='\t'){for(;col%8&&col<132;col++)line[col]=' ';col--;continue}
      if(c==='_'){line[col]=' ';if(!nou){need=true;under[col]='-'}continue}
      if(c<' '||c==='\x7f'){col--;continue}
      pnl=true;line[col]=c;
    }
  }
  function flush(){ /* a last line with no newline goes out as it is, and the next file's first line follows it */
    var L=[],cur='';o.forEach(function(x){if(x.slice(-1)==='\u0000'){cur+=x.slice(0,-1);return}L.push(cur+x);cur=''});
    if(cur)L.open=true,L.push(cur);
    o=[];if(L.length){if(L.open){var R=L.slice();R.open=true;P.say(R)}else say(L)}
  }
  if(!files.length){readIn(function(L){feed(P.joined(L));flush()});return}
  files.forEach(function(x){P.queue(function(){
    var n=P.unread(P.find(x));
    if(!n||n.prot||n.type==='d'){flush();err('colcrt: cannot open '+x+': '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));files.length=0;P.status(1);throw 0}
    reset();feed(textOf(n));
  })});
  P.queue(flush);
};

/* ---------- groff 1.23's grog: the groff command a document wants (grog.pl, its tests in order) ---------- */
F.grog=function(a){
  var opts=[],files=[],run=false,end=false,C=false;
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(end||x==='-'||x.charAt(0)!=='-'){files.push(x);continue}
    if(x==='--'){end=true;continue}
    if(x==='-v'||x==='--version'){P.typeLine('GNU grog (groff) 1.23.0');return}
    if(x==='-h'||x==='--help'){say(['usage: grog [--ligatures] [--run] [groff-option ...] [--] [file ...]','usage: grog {-v | --version}','usage: grog {-h | --help}','',
      'Read each roff(7) input FILE and attempt to infer an appropriate','groff(1) command to format it.  See the grog(1) manual page.']);return}
    if(x==='--run'){run=true;continue}
    if(x==='--ligatures'){opts.push('-P-y','-PU');continue}
    if(x==='-C')C=true;
    if(/^-[dfFImnoPrTwW]$/.test(x)&&i+1<a.length){opts.push(x+a[++i]);continue}
    opts.push(x);
  }
  if(!files.length)files=['-'];
  var pre={},mac={},bad=false;
  function scan(t){
    t.split('\n').forEach(function(l){
      var m=/^[.'][ \t]*([A-Za-z0-9]{1,3}|[A-Z][a-z])\b/.exec(l);if(!m){if(/^\.\[$/.test(l))pre.R=1;return}
      var r=l.replace(/^[.'][ \t]*/,'').split(/[ \t]/)[0];
      if(r==='TS')pre.t=1;else if(r==='EQ')pre.e=1;else if(r==='PS'||r==='PF')pre.p=1;else if(r==='G1')pre.g=1;else if(r==='GS')pre.G=1;else if(r==='[')pre.R=1;else if(r==='cstart')pre.j=1;
      else if(r==='TH')mac.man=mac.man||1;else if(/^(Dd|Dt|Os|Sh)$/.test(r))mac.mdoc=1;
      else if(/^(SH|PP|LP|IP|TP|HP|SS)$/.test(r)){if(!mac.ms&&!mac.man)mac.manish=1}
      else if(/^(NH|TL|AU|AB|LP|QP|RP|DS|DE)$/.test(r))mac.ms=1;
      else if(/^(MT|H|HU|AL|BL|DL|LE|LI|P)$/.test(r)&&r.length>0&&/^(MT|H|HU|AL|BL|DL|LE|LI)$/.test(r))mac.mm=1;
      else if(/^(Ds|Bd|Bl|It|Nm|Fl|Ar)$/.test(r))mac.mdoc=1;
      else if(r==='de'||r==='am'){}
    });
  }
  for(var k=0;k<files.length;k++){
    var f=files[k];
    if(f==='-'){var L=P.stdin();if(L)scan(P.joined(L));continue}
    var n=P.unread(P.find(f));
    if(!n||n.prot||n.type==='d'){err("grog: error: cannot open '"+f+"': "+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));bad=true;continue}
    scan(textOf(n));
  }
  if(bad){st(2);return}
  var pk=mac.mdoc?'-mdoc':mac.man||mac.manish?'-man':mac.ms?'-ms':mac.mm?'-mm':'';
  var pp=[];['e','g','G','j','p','R','t'].forEach(function(c){if(pre[c])pp.push('-'+c)});
  var cmd=['groff'].concat(opts,pp,pk?[pk]:[],files);
  P.typeLine(cmd.join(' '));
  if(run)P.exec(cmd.map(sq).join(' '));
};

/* ---------- XZ Utils 5.8's lzmainfo: what the 13-byte .lzma header says ---------- */
F.lzmainfo=function(a){
  var files=[],rc=0;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='--help'){say(['Usage: lzmainfo [--help] [--version] [FILE]...','Show information stored in the .lzma file header.','With no FILE, or when FILE is -, read standard input.','',
      'Report bugs to <xz@tukaani.org> (in English or Finnish).','XZ Utils home page: <https://tukaani.org/xz/>']);return}
    if(x==='--version'){P.typeLine('lzmainfo (XZ Utils) 5.8.1');return}
    files.push(x);
  }
  var named=files.length>0;if(!named)files=['-'];
  function one(nm,u){
    if(u.length<13){err('lzmainfo: '+nm+': File is too small to be a .lzma file');rc=1;return}
    var p=u[0],dict=u[1]|u[2]<<8|u[3]<<16|(u[4]<<24>>>0),lo=0,size=0n,unk=true;
    for(var j=0;j<8;j++){if(u[5+j]!==255)unk=false;size|=BigInt(u[5+j])<<BigInt(8*j)}
    var lc=p%9,lp=Math.floor(p/9)%5,pb=Math.floor(p/45);
    if(p>224||dict>>>0<4096&&false){err('lzmainfo: '+nm+': Not a .lzma file');rc=1;return}
    var L=[];if(named)L.push(nm);
    var sz=unk?'Unknown':(size/1048576n)+' MiB ('+size+' B)';
    var d=dict>>>0,pw=Math.log2(d),dm=Math.round(d/1048576);
    L.push('Uncompressed size:             '+sz,'Dictionary size:               '+(dm||Math.round(d/1048576*10)/10)+' MB (2^'+(Number.isInteger(pw)?pw:pw.toFixed(0))+' bytes)'+'',
      'Literal context bits (lc):     '+lc,'Literal pos bits (lp):         '+lp,'Number of pos bits (pb):       '+pb);
    if(!Number.isInteger(pw))L[L.length-4]='Dictionary size:               '+dm+' MB ('+d+' bytes)';
    say(L);
  }
  if(named)P.typeLine(''); /* lzmainfo.c's main: a blank line, then each file and a blank line after it */
  files.forEach(function(f){P.queue(function(){
    if(f==='-'){var S=P.stdin();one('(stdin)',S?D.bytesOf(S):new Uint8Array(0));return}
    var n=P.unread(P.find(f));
    if(!n||n.prot||n.type==='d'){err('lzmainfo: '+f+': '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));rc=1;return}
    one(f,bytesOf(n));if(named)P.typeLine('');
  })});
  P.queue(function(){P.status(rc)});
};

/* ---------- util-linux exch: renameat2(RENAME_EXCHANGE) of two paths ---------- */
F.exch=function(a){
  var g=gopts('exch',a,'hV',['help','version'],'');if(!g)return;
  if(g.o.h||g.o.help){say(['','Usage:',' exch [options] oldpath newpath','','Atomically exchanges paths between two files.','','Options:',' -h, --help                   display this help',
    ' -V, --version                display version','','For more details see exch(1).']);return}
  if(g.o.V||g.o.version){P.typeLine(ul('exch'));return}
  if(g.ops.length<2){tryHelp('exch','too few arguments');return}
  if(g.ops.length>2){tryHelp('exch','too many arguments');return}
  var A=g.ops[0],B=g.ops[1],pa=P.norm(A),pb=P.norm(B),na=P.find(pa,true),nb=P.find(pb,true);
  function no(m){err('exch: failed to exchange "'+A+'" and "'+B+'": '+m);st(1)}
  if(!na||!nb){no('No such file or directory');return}
  var da=P.find(P.dirOf(pa),true),db=P.find(P.dirOf(pb),true);
  if(!P.mayPut(da)||!P.mayPut(db)||na.prot&&false){no('Permission denied');return}
  if(na===nb)return;
  var ka=P.nameOf(pa),kb=P.nameOf(pb);
  da.kids[ka]=nb;db.kids[kb]=na;
  if(na.type==='d'&&na.parent!==undefined)na.parent=db;if(nb.type==='d'&&nb.parent!==undefined)nb.parent=da;
  if(na.name!==undefined)na.name=kb;if(nb.name!==undefined)nb.name=ka;
};

/* ---------- util-linux fadvise: posix_fadvise(2) on a file; nothing to see ---------- */
var ADVICE=['normal','sequential','random','noreuse','willneeded','dontneed'];
F.fadvise=function(a){
  var g=gopts('fadvise',a,'a:d:hl:o:V',['advice=','fd=','help','length=','offset=','version'],'adlo');if(!g)return;
  if(g.o.h||g.o.help){say(['','Usage:',' fadvise [options] file',' fadvise [options] --fd|-d file-descriptor','','Options:',' -a, --advice <advice> applying advice to the file (default: "dontneed")',
    ' -l, --length <num>    length for range operations, in bytes',' -o, --offset <num>    offset for range operations, in bytes','',' -h, --help            display this help',' -V, --version         display version','',
    'Available values for advice:'].concat(ADVICE.map(function(x){return '  '+x}),['','For more details see fadvise(1).']));return}
  if(g.o.V||g.o.version){P.typeLine(ul('fadvise'));return}
  var adv=g.v.a!==undefined?g.v.a:g.v.advice;
  if(adv!==undefined&&ADVICE.indexOf(adv)<0){err("fadvise: invalid advice argument: '"+adv+"'");st(1);return}
  var nums=[['l','length'],['o','offset']];
  for(var i=0;i<2;i++){var v=g.v[nums[i][0]]!==undefined?g.v[nums[i][0]]:g.v[nums[i][1]];if(v!==undefined&&!/^\d+[KMGTPEZY]?(iB|B)?$/.test(v)){err('fadvise: failed to parse '+nums[i][1]+": '"+v+"'");st(1);return}}
  var fd=g.v.d!==undefined?g.v.d:g.v.fd;
  if(fd!==undefined){if(g.ops.length){tryHelp('fadvise','specify either file descriptor or file name');return}
    if(!/^\d+$/.test(fd)){err("fadvise: failed to parse fd: '"+fd+"'");st(1);return}
    if(+fd>2){err('fadvise: failed to advise: Bad file descriptor');st(1)}return}
  if(!g.ops.length){tryHelp('fadvise','no file specified');return}
  if(g.ops.length>1){tryHelp('fadvise','specify either file descriptor or file name');return}
  var w=why(g.ops[0]);if(w){err('fadvise: cannot open '+g.ops[0]+': '+w);st(1)}
};

/* ---------- sysvinit-utils' fstab-decode: \ooo octal escapes in the arguments, then the command ---------- */
F['fstab-decode']=function(a){
  if(!a.length){err('Usage: fstab-decode command [arguments]');st(1);return}
  var W=a.map(function(x){return x.replace(/\\([0-7]{3})/g,function(m,o){return String.fromCharCode(parseInt(o,8)&255)})});
  if(!runnable(W[0])){err('fstab-decode: '+W[0]+': No such file or directory');st(127);return}
  run(W);
};

/* ---------- e2fsprogs' logsave: a program's output, also into a log with its start and end ---------- */
F.logsave=function(a,raw,w){
  var me=w&&w[0]||'logsave',app=false,verb=false,i=0;
  for(;i<a.length&&/^-./.test(a[i]);i++){
    var x=a[i];if(x==='--'){i++;break}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);if(c==='a')app=true;else if(c==='s'){}else if(c==='v')verb=true;else err(me+": invalid option -- '"+c+"'")}
  }
  var log=a[i],cmd=a.slice(i+1);
  if(log===undefined||!cmd.length){err('Usage: '+me+' [-asv] logfile program');st(1);return}
  function stamp(){ /* ctime(3) */
    var d=new Date(P.now());return P.days[d.getDay()].slice(0,3)+' '+P.months[d.getMonth()].slice(0,3)+' '+String(d.getDate()).padStart(2)+' '+[d.getHours(),d.getMinutes(),d.getSeconds()].map(function(v){return String(v).padStart(2,'0')}).join(':')+' '+d.getFullYear();
  }
  var head=['Log of '+cmd.join(' ')+' ',stamp(),''],body=[],code=0,tmp='/tmp/.logsave'+(++LOGN);
  if(verb)say(head);
  if(!runnable(cmd[0])){
    var m1=cmd[0]+': No such file or directory',m2=cmd[0]+' exited with status code 1';
    err(m1);err(m2);body=[m1,m2];finish();return;
  }
  P.exec(cmd.map(sq).join(' ')+' > '+tmp+' 2>&1'); /* what it writes goes to the terminal and into the log, as it comes (here, once it is done) */
  P.queue(function(){
    code=P.statusNow();
    var n=P.find(tmp);body=n?P.text(n).slice():[];if(n&&P.text(n).open)body.open=true;
    if(body.length)P.say(body);
    P.exec('rm -f '+tmp);
  });
  P.queue(function(){if(code){var m=cmd[0]+' exited with status code '+code;err(m);body.push(m)}finish();P.status(code)});
  function finish(){
    var tail=['',stamp(),'----------------'];
    if(verb)say(tail);
    if(log==='-')return;
    P.writeFile(log,head.concat(body,tail),app);
  }
};
var LOGN=0;

/* ---------- util-linux choom: the OOM killer's score of a process, and its adjustment ---------- */
var OOMADJ={};
F.choom=function(a){
  var pid=null,adj=null,i=0;
  for(;i<a.length;i++){
    var x=a[i],m;
    if(x==='--'){i++;break}
    if(x==='-h'||x==='--help'){say(['','Usage:',' choom [options] -p pid',' choom [options] -n number -p pid',' choom [options] -n number [--] command [args...]]','','Display and adjust OOM-killer score.','',
      'Options:',' -n, --adjust <num>     specify the adjust score value',' -p, --pid <num>        process ID','',' -h, --help             display this help',' -V, --version          display version','','For more details see choom(1).']);return}
    if(x==='-V'||x==='--version'){P.typeLine(ul('choom'));return}
    if((m=/^(?:-p|--pid=?)(.*)$/.exec(x))&&/^(-p|--pid)/.test(x)){pid=m[1]!==''?m[1]:a[++i];if(pid===undefined){tryHelp('choom',"option requires an argument -- 'p'");return}continue}
    if((m=/^(?:-n|--adjust=?)(.*)$/.exec(x))&&/^(-n|--adjust)/.test(x)){adj=m[1]!==''?m[1]:a[++i];if(adj===undefined){tryHelp('choom',"option requires an argument -- 'n'");return}continue}
    if(x.charAt(0)==='-'){tryHelp('choom',/^--/.test(x)?"unrecognized option '"+x+"'":"invalid option -- '"+x.charAt(1)+"'");return}
    break;
  }
  var cmd=a.slice(i);
  if(pid!==null&&!/^\d+$/.test(pid)){err("choom: invalid PID argument: '"+pid+"'");st(1);return}
  if(adj!==null&&!/^-?\d+$/.test(adj)){err("choom: invalid adjust argument: '"+adj+"'");st(1);return}
  if(pid===null&&!cmd.length){tryHelp('choom','no PID or COMMAND specified');return}
  if(pid!==null&&cmd.length){tryHelp('choom','no PID or COMMAND specified');return}
  if(adj===null&&cmd.length){tryHelp('choom','no OOM score adjust value specified');return}
  var procs=P.procs?P.procs():null;
  function exists(p){return p==='1'||!procs||procs.some(function(r){return String(r.pid)===p})}
  function score(p){ /* proc_oom_score: (1000 + badness*1000/totalpages)*2/3, badness its resident pages, and the adjustment on that scale */
    var r=procs&&procs.filter(function(x){return String(x.pid)===p})[0],kb=r&&r.rss||4864,m=/MemTotal:\s+(\d+)/.exec((P.text(P.find('/proc/meminfo'))||[]).join('\n')),tot=m?+m[1]/4:487801;
    return Math.floor((1000+Math.floor(kb/4*1000/tot)+(OOMADJ[p]||0))*2/3)}
  if(pid!==null&&adj===null){
    if(!exists(pid)){err('choom: failed to read OOM score value: No such file or directory');st(1);return}
    say(['pid '+pid+"'s current OOM score: "+score(pid),'pid '+pid+"'s current OOM score adjust value: "+(OOMADJ[pid]||0)]);return;
  }
  var n=+adj;
  if(n<-1000||n>1000){err('choom: failed to set score adjust value: Invalid argument');st(1);return}
  if(pid!==null){
    if(!exists(pid)){err('choom: failed to read OOM score adjust value: No such file or directory');st(1);return}
    var was=OOMADJ[pid]||0,mine=!procs||procs.some(function(r){return String(r.pid)===pid&&r.mine});
    if((n<0||!mine)&&!P.isRoot()){ /* below oom_score_adj_min (0) needs CAP_SYS_RESOURCE; another's process, its owner */err('choom: failed to set score adjust value: Permission denied');return}
    OOMADJ[pid]=n;P.typeLine('pid '+pid+"'s OOM score adjust value changed from "+was+' to '+n);return;
  }
  if(n<0&&!P.isRoot()){err('choom: failed to set score adjust value: Permission denied');st(1);return}
  if(!runnable(cmd[0])){err('choom: failed to execute '+cmd[0]+': No such file or directory');st(127);return}
  run(cmd);
};

/* ---------- util-linux enosys: a program run with system calls that fail with ENOSYS ---------- */
F.enosys=function(a){
  var block=[],i=0,list=false,ioc=false,dump=null;
  for(;i<a.length;i++){
    var x=a[i],m;
    if(x==='--'){i++;break}
    if(x==='-h'||x==='--help'){say(['','Usage:',' enosys [options] -- <command>','','Options:',' -s, --syscall           syscall to block',' -i, --ioctl             ioctl to block',' -l, --list              list known syscalls',
      ' -d, --dump[=<file>]     dump seccomp bytecode','',' -h, --help              display this help',' -V, --version           display version','','For more details see enosys(1).']);return}
    if(x==='-V'||x==='--version'){P.typeLine(ul('enosys'));return}
    if(x==='-l'||x==='--list'){list=true;continue}
    if(x==='-m'||x==='--list-ioctl'){ioc=true;continue}
    if((m=/^(?:-s|--syscall=?)(.*)$/.exec(x))&&/^(-s|--syscall)/.test(x)){var s=m[1]!==''?m[1]:a[++i];if(s===undefined){tryHelp('enosys',"option requires an argument -- 's'");return}block.push(['s',s]);continue}
    if((m=/^(?:-i|--ioctl=?)(.*)$/.exec(x))&&/^(-i|--ioctl)/.test(x)){var t=m[1]!==''?m[1]:a[++i];if(t===undefined){tryHelp('enosys',"option requires an argument -- 'i'");return}block.push(['i',t]);continue}
    if(x.charAt(0)==='-'){tryHelp('enosys',/^--/.test(x)?"unrecognized option '"+x+"'":"invalid option -- '"+x.charAt(1)+"'");return}
    break;
  }
  if(list||ioc){P.queue(function(){return P.load(['progs-full-c2.js'])});P.queue(function(){var T=list?D.enosysCalls:D.enosysIoctls;if(T)say(T)});return}
  for(var k=0;k<block.length;k++){
    if(block[k][0]==='s'&&!/^\d+$/.test(block[k][1])&&!SYSCALLS.test(block[k][1])){err("enosys: Unknown syscall: '"+block[k][1]+"'");st(1);return}
  }
  var cmd=a.slice(i);
  if(!cmd.length){tryHelp('enosys');return}
  if(block.some(function(b){return b[0]==='s'&&/^(write|writev|execve)$/.test(b[1])})){st(1);return} /* the program cannot write, or does not start: status 1, nothing said */
  if(!runnable(cmd[0])){err('enosys: failed to execute '+cmd[0]+': No such file or directory');st(127);return}
  run(cmd);
};
var SYSCALLS=/^(read|write|open|close|stat|fstat|lstat|poll|lseek|mmap|mprotect|munmap|brk|rt_sigaction|rt_sigprocmask|ioctl|pread64|pwrite64|readv|writev|access|pipe|select|sched_yield|mremap|msync|mincore|madvise|dup|dup2|pause|nanosleep|getitimer|alarm|setitimer|getpid|sendfile|socket|connect|accept|sendto|recvfrom|sendmsg|recvmsg|shutdown|bind|listen|getsockname|getpeername|socketpair|setsockopt|getsockopt|clone|fork|vfork|execve|exit|wait4|kill|uname|fcntl|flock|fsync|fdatasync|truncate|ftruncate|getdents|getcwd|chdir|fchdir|rename|mkdir|rmdir|creat|link|unlink|symlink|readlink|chmod|fchmod|chown|fchown|lchown|umask|gettimeofday|getrlimit|getrusage|sysinfo|times|getuid|getgid|setuid|setgid|geteuid|getegid|setpgid|getppid|getpgrp|setsid|getgroups|setgroups|getpgid|getsid|capget|capset|statfs|fstatfs|getpriority|setpriority|prctl|arch_prctl|chroot|sync|mount|umount2|reboot|sethostname|gettid|time|futex|getdents64|set_tid_address|clock_gettime|clock_nanosleep|exit_group|tgkill|openat|mkdirat|fchownat|newfstatat|unlinkat|renameat|linkat|symlinkat|readlinkat|fchmodat|faccessat|pselect6|ppoll|unshare|splice|tee|utimensat|epoll_wait|eventfd|fallocate|dup3|pipe2|prlimit64|getrandom|memfd_create|execveat|statx|renameat2|faccessat2|close_range|openat2|clone3|seccomp|personality|syslog|ptrace|setns|bpf|io_uring_setup|io_uring_enter|io_uring_register|pidfd_open|pidfd_send_signal|landlock_create_ruleset|mount_setattr|fsopen|fsmount|move_mount|open_tree|getcpu|sched_getaffinity|sched_setaffinity|rseq|epoll_create1|epoll_ctl|epoll_pwait|signalfd4|timerfd_create|inotify_init1|fanotify_init|keyctl|add_key|request_key|perf_event_open|kexec_load|init_module|finit_module|delete_module|swapon|swapoff|acct|settimeofday|adjtimex|clock_settime|chown32|_sysctl|accept4)$/;

/* ---------- util-linux coresched: this server has no SMT, so no core scheduling ---------- */
F.coresched=function(a){
  var x=a[0];
  if(x==='-h'||x==='--help'){say(['','Usage:',' coresched [get] [--source <PID>]',' coresched new [-t <TYPE>] --dest <PID>',' coresched new [-t <TYPE>] -- PROGRAM [ARGS...]',' coresched copy [--source <PID>] [-t <TYPE>] --dest <PID>',
    ' coresched copy [--source <PID>] [-t <TYPE>] -- PROGRAM [ARGS...]','','Manage core scheduling cookies for tasks.','','Functions:',' get                      retrieve the core scheduling cookie of a PID',
    ' new                      assign a new core scheduling cookie to an existing','                            PID or execute a program with a new cookie',' copy                     copy the core scheduling cookie from an existing PID',
    '                            to another PID, or execute a program with that','                            copied cookie','','Options:',' -s, --source <PID>       which PID to get the cookie from',
    '                            If omitted, it is the PID of coresched itself',' -d, --dest <PID>         which PID to modify the cookie of','',' -t, --dest-type <TYPE>   type of the destination PID, or the type of the PID',
    '                            when a new core scheduling cookie is created.','                            Can be one of the following: pid, tgid or pgid.','                            The default is tgid.','',
    ' -v, --verbose      verbose',' -h, --help         display this help',' -V, --version      display version','','For more details see coresched(1).']);return}
  if(x==='-V'||x==='--version'){P.typeLine(ul('coresched'));return}
  if(x!==undefined&&x.charAt(0)!=='-'&&!/^(get|new|copy)$/.test(x)){tryHelp('coresched','Unknown function');return}
  err('coresched: Core scheduling is not supported on this system. Either SMT is unavailable or your kernel does not support CONFIG_SCHED_CORE.');st(1);
};

/* ---------- util-linux fincore: how much of each file is in the page cache (cachestat(2) is not allowed the guest; mincore is) ---------- */
F.fincore=function(a){
  var g=gopts('fincore',a,'bnro:JVhR',['bytes','noheadings','raw','output=','output-all','json','version','help','recursive'],'o');if(!g)return;
  if(g.o.h||g.o.help){say(['','Usage:',' fincore [options] file...','','Options:',' -J, --json            use JSON output format',' -b, --bytes           print sizes in bytes rather than in human readable format',
    ' -n, --noheadings      don\'t print headings',' -o, --output <list>   output columns','     --output-all      output all columns',' -r, --raw             use raw output format',' -R, --recursive       recursively check all files in directories','',
    ' -h, --help            display this help',' -V, --version         display version','','Available output columns:','       PAGES  file data resident in memory in pages','        SIZE  size of the file',
    '        FILE  file name','         RES  file data resident in memory in bytes','  DIRTY_PAGES  number of dirty pages','       DIRTY  number of dirty pages in bytes','WRITEBACK_PAGES  number of pages marked for writeback',
    '   WRITEBACK  number of pages marked for writeback in bytes','EVICTED_PAGES  number of evicted pages','     EVICTED  number of evicted pages in bytes','RECENTLY_EVICTED_PAGES  number of recently evicted pages',
    'RECENTLY_EVICTED  number of recently evicted pages in bytes','','For more details see fincore(1).']);return}
  if(g.o.V||g.o.version){P.typeLine(ul('fincore'));return}
  if(!g.ops.length){tryHelp('fincore','no file specified');return}
  var bytes=g.o.b||g.o.bytes,json=g.o.J||g.o.json,raw=g.o.r||g.o.raw,noh=g.o.n||g.o.noheadings,rows=[],rc=0;
  function hs(b){return b<1024?b+'B':D.human(b).replace(/^(\d+)([KMGT])$/,'$1$2').replace(/\.0([KMGT])$/,'$1')}
  function size(b){if(bytes)return String(b);if(b<1024)return b+'B';var u='KMGTP',k=-1,v=b;do{v/=1024;k++}while(v>=1024&&k<4);var s=v.toFixed(1);return (s.slice(-2)==='.0'?s.slice(0,-2):s)+u.charAt(k)}
  g.ops.forEach(function(x){
    var n=P.find(x);
    if(!n){err('fincore: failed to open: '+x+': No such file or directory');rc=1;return}
    if(n.prot||n.type!=='d'&&!P.may(n,'r')){err('fincore: failed to open: '+x+': Permission denied');rc=1;return}
    if(n.type==='d'){return}
    var sz=P.fsize(n),pg=Math.ceil(sz/4096);
    err('fincore: failed to do cachestat: '+x+': Operation not permitted');
    rows.push({res:pg*4096,pages:pg,size:sz,file:x});
  });
  if(rows.length){
    if(json){var L=['{','   "fincore": ['];rows.forEach(function(r,i){L.push('      {','         "res": '+(bytes?r.res:'"'+size(r.res)+'"')+',','         "pages": '+r.pages+',','         "size": '+(bytes?r.size:'"'+size(r.size)+'"')+',','         "file": "'+r.file+'"','      }'+(i<rows.length-1?',':''))});L.push('   ]','}');say(L)}
    else{
      var T=rows.map(function(r){return [bytes?String(r.res):size(r.res),String(r.pages),bytes?String(r.size):size(r.size),r.file]}),H=['RES','PAGES','SIZE','FILE'];
      if(raw){say((noh?[]:[H.join(' ')]).concat(T.map(function(r){return r.join(' ')})))}
      else{var w=[0,1,2].map(function(c){return Math.max(H[c].length,Math.max.apply(null,T.map(function(r){return r[c].length})))});
        say((noh?[]:[[0,1,2].map(function(c){return H[c].padStart(w[c])}).join(' ')+' FILE']).concat(T.map(function(r){return [0,1,2].map(function(c){return r[c].padStart(w[c])}).join(' ')+' '+r[3]})))}
    }
  }
  st(rc);
};

/* ---------- GRUB 2.12's grub-mkrelpath: a path as GRUB sees it, from the root of its file system ---------- */
function grubVer(me){P.typeLine(me+' (GRUB) 2.12-9+deb13u4')}
function grubTry(me,m,syn,rc){if(m)err(m);err('Usage: '+me+' '+syn);err("Try '"+me+" --help' or '"+me+" --usage' for more information.");st(rc===undefined?64:rc)}
F['grub-mkrelpath']=function(a){
  var me='grub-mkrelpath',ops=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-?'||x==='--help'){say(['Usage: '+me+' [OPTION...] PATH','Transform a system filename into GRUB one.','','  -?, --help                 give this help list','      --usage                give a short usage message',
      '  -V, --version              print program version','','Report bugs to <bug-grub@gnu.org>.']);return}
    if(x==='--usage'){P.typeLine('Usage: '+me+' [-?V] [--help] [--usage] [--version] PATH');return}
    if(x==='-V'||x==='--version'){grubVer(me);return}
    if(x.charAt(0)==='-'&&x!=='-'){grubTry(me,/^--/.test(x)?me+": unrecognized option '"+x+"'":me+": invalid option -- '"+x.charAt(1)+"'",'[OPTION...] PATH');return}
    ops.push(x);
  }
  if(!ops.length){grubTry(me,'No path is specified.','[OPTION...] PATH');return}
  if(ops.length>1){grubTry(me,'Unknown extra argument `'+ops[1]+"'.",'[OPTION...] PATH');return}
  var p=ops[0],n=P.find(p);
  if(!n){err(me+": error: failed to get canonical path of `"+p+"'.");st(1);return}
  var abs=P.norm(p);
  var mounts=(D.mounts?D.mounts():[]).map(function(l){return l.split(' ')[1]}).filter(function(m){return abs===m||abs.indexOf(m==='/'?'/':m+'/')===0}).sort(function(x,y){return y.length-x.length});
  var mp=mounts[0]||'/';
  P.typeLine(mp==='/'?abs:abs===mp?'':abs.slice(mp.length));
};

/* SHA-512 on pairs of 32-bit words (FIPS 180-4), HMAC (RFC 2104) and PBKDF2 (RFC 8018) over it */
var K5=null;
function sha512(m){
  if(!K5){K5=[];['428a2f98d728ae22','7137449123ef65cd','b5c0fbcfec4d3b2f','e9b5dba58189dbbc','3956c25bf348b538','59f111f1b605d019','923f82a4af194f9b','ab1c5ed5da6d8118','d807aa98a3030242','12835b0145706fbe',
    '243185be4ee4b28c','550c7dc3d5ffb4e2','72be5d74f27b896f','80deb1fe3b1696b1','9bdc06a725c71235','c19bf174cf692694','e49b69c19ef14ad2','efbe4786384f25e3','0fc19dc68b8cd5b5','240ca1cc77ac9c65',
    '2de92c6f592b0275','4a7484aa6ea6e483','5cb0a9dcbd41fbd4','76f988da831153b5','983e5152ee66dfab','a831c66d2db43210','b00327c898fb213f','bf597fc7beef0ee4','c6e00bf33da88fc2','d5a79147930aa725',
    '06ca6351e003826f','142929670a0e6e70','27b70a8546d22ffc','2e1b21385c26c926','4d2c6dfc5ac42aed','53380d139d95b3df','650a73548baf63de','766a0abb3c77b2a8','81c2c92e47edaee6','92722c851482353b',
    'a2bfe8a14cf10364','a81a664bbc423001','c24b8b70d0f89791','c76c51a30654be30','d192e819d6ef5218','d69906245565a910','f40e35855771202a','106aa07032bbd1b8','19a4c116b8d2d0c8','1e376c085141ab53',
    '2748774cdf8eeb99','34b0bcb5e19b48a8','391c0cb3c5c95a63','4ed8aa4ae3418acb','5b9cca4f7763e373','682e6ff3d6b2b8a3','748f82ee5defb2fc','78a5636f43172f60','84c87814a1f0ab72','8cc702081a6439ec',
    '90befffa23631e28','a4506cebde82bde9','bef9a3f7b2c67915','c67178f2e372532b','ca273eceea26619c','d186b8c721c0c207','eada7dd6cde0eb1e','f57d4f7fee6ed178','06f067aa72176fba','0a637dc5a2c898a6',
    '113f9804bef90dae','1b710b35131c471b','28db77f523047d84','32caab7b40c72493','3c9ebe0a15c9bebc','431d67c49c100d4c','4cc5d4becb3e42b6','597f299cfc657e2a','5fcb6fab3ad6faec','6c44198c4a475817'].forEach(function(h){K5.push(parseInt(h.slice(0,8),16)|0,parseInt(h.slice(8),16)|0)})}
  var H=[0x6a09e667,0xf3bcc908,0xbb67ae85,0x84caa73b,0x3c6ef372,0xfe94f82b,0xa54ff53a,0x5f1d36f1,0x510e527f,0xade682d1,0x9b05688c,0x2b3e6c1f,0x1f83d9ab,0xfb41bd6b,0x5be0cd19,0x137e2179].map(function(x){return x|0});
  var l=m.length,n=Math.ceil((l+17)/128)*128,b=new Uint8Array(n);b.set(m);b[l]=128;var bits=l*8;for(var q=0;q<4;q++)b[n-1-q]=(bits>>>(8*q))&255;
  var W=new Int32Array(160);
  function add(ah,al,bh,bl){var lo=(al>>>0)+(bl>>>0);return [(ah+bh+(lo>4294967295?1:0))|0,lo|0]}
  for(var o=0;o<n;o+=128){
    for(var i=0;i<32;i++)W[i]=b[o+4*i]<<24|b[o+4*i+1]<<16|b[o+4*i+2]<<8|b[o+4*i+3];
    for(i=16;i<80;i++){
      var xh=W[2*i-30],xl=W[2*i-29],yh=W[2*i-4],yl=W[2*i-3];
      var s0h=(xh>>>1|xl<<31)^(xh>>>8|xl<<24)^(xh>>>7),s0l=(xl>>>1|xh<<31)^(xl>>>8|xh<<24)^(xl>>>7|xh<<25);
      var s1h=(yh>>>19|yl<<13)^(yl>>>29|yh<<3)^(yh>>>6),s1l=(yl>>>19|yh<<13)^(yh>>>29|yl<<3)^(yl>>>6|yh<<26);
      var r=add(W[2*i-32],W[2*i-31],s0h,s0l);r=add(r[0],r[1],W[2*i-14],W[2*i-13]);r=add(r[0],r[1],s1h,s1l);W[2*i]=r[0];W[2*i+1]=r[1];
    }
    var A=H.slice();
    for(i=0;i<80;i++){
      var ah=A[0],al=A[1],eh=A[8],el=A[9];
      var S1h=(eh>>>14|el<<18)^(eh>>>18|el<<14)^(el>>>9|eh<<23),S1l=(el>>>14|eh<<18)^(el>>>18|eh<<14)^(eh>>>9|el<<23);
      var chh=(eh&A[10])^(~eh&A[12]),chl=(el&A[11])^(~el&A[13]);
      var t=add(A[14],A[15],S1h,S1l);t=add(t[0],t[1],chh,chl);t=add(t[0],t[1],K5[2*i],K5[2*i+1]);t=add(t[0],t[1],W[2*i],W[2*i+1]);
      var S0h=(ah>>>28|al<<4)^(al>>>2|ah<<30)^(al>>>7|ah<<25),S0l=(al>>>28|ah<<4)^(ah>>>2|al<<30)^(ah>>>7|al<<25);
      var mjh=(ah&A[2])^(ah&A[4])^(A[2]&A[4]),mjl=(al&A[3])^(al&A[5])^(A[3]&A[5]);
      var t2=add(S0h,S0l,mjh,mjl),ne=add(A[6],A[7],t[0],t[1]),na=add(t[0],t[1],t2[0],t2[1]);
      A=[na[0],na[1],A[0],A[1],A[2],A[3],A[4],A[5],ne[0],ne[1],A[8],A[9],A[10],A[11],A[12],A[13]];
    }
    for(i=0;i<16;i+=2){var s=add(H[i],H[i+1],A[i],A[i+1]);H[i]=s[0];H[i+1]=s[1]}
  }
  var out=new Uint8Array(64);for(i=0;i<16;i++){out[4*i]=H[i]>>>24;out[4*i+1]=H[i]>>>16&255;out[4*i+2]=H[i]>>>8&255;out[4*i+3]=H[i]&255}
  return out;
}
function hmac512(k,m){
  if(k.length>128)k=sha512(k);var ik=new Uint8Array(128+m.length),ok=new Uint8Array(192);
  for(var i=0;i<128;i++){var v=i<k.length?k[i]:0;ik[i]=v^0x36;ok[i]=v^0x5c}
  ik.set(m,128);ok.set(sha512(ik),128);return sha512(ok);
}
function pbkdf2(pw,salt,c,len){
  var out=new Uint8Array(len),blk=1;
  for(var at=0;at<len;blk++){
    var s=new Uint8Array(salt.length+4);s.set(salt);s[salt.length]=blk>>>24;s[salt.length+1]=blk>>>16&255;s[salt.length+2]=blk>>>8&255;s[salt.length+3]=blk&255;
    var u=hmac512(pw,s),t=u.slice();
    for(var i=1;i<c;i++){u=hmac512(pw,u);for(var j=0;j<64;j++)t[j]^=u[j]}
    for(j=0;j<64&&at<len;j++)out[at++]=t[j];
  }
  return out;
}
/* ---------- GRUB's grub-mkpasswd-pbkdf2: PBKDF2-HMAC-SHA512 of a password, with a random salt ---------- */
F['grub-mkpasswd-pbkdf2']=function(a){
  var me='grub-mkpasswd-pbkdf2',c=10000,sl=64,bl=64;
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if(x==='-?'||x==='--help'){say(['Usage: '+me+' [OPTION...] [OPTIONS]','Generate PBKDF2 password hash.','','  -c, --iteration-count=NUM  Number of PBKDF2 iterations','  -l, --buflen=NUM           Length of generated hash',
      '  -s, --salt=NUM             Length of salt','  -?, --help                 give this help list','      --usage                give a short usage message','  -V, --version              print program version','',
      'Mandatory or optional arguments to long options are also mandatory or optional','for any corresponding short options.','','Report bugs to <bug-grub@gnu.org>.']);return}
    if(x==='--usage'){say(['Usage: '+me+' [-?V] [-c NUM] [-l NUM] [-s NUM] [--iteration-count=NUM] [--buflen=NUM]','            [--salt=NUM] [--help] [--usage] [--version] [OPTIONS]']);return}
    if(x==='-V'||x==='--version'){grubVer(me);return}
    if((m=/^(-[cls])(.*)$/.exec(x))||(m=/^--(iteration-count|buflen|salt)(?:=(.*))?$/.exec(x))){
      var k=m[1].replace(/^-/,'').charAt(0),v=m[2]!==undefined&&m[2]!==''?m[2]:a[++i];
      if(v===undefined){grubTry(me,me+": option requires an argument -- '"+k+"'",'[OPTION...] [OPTIONS]');return}
      var nv=parseInt(v,0)||0;if(k==='i'||k==='c')c=nv;else if(k==='b'||k==='l')bl=nv;else sl=nv;continue}
    if(x.charAt(0)==='-'){grubTry(me,/^--/.test(x)?me+": unrecognized option '"+x+"'":me+": invalid option -- '"+x.charAt(1)+"'",'[OPTION...] [OPTIONS]');return}
    grubTry(me,'Unknown extra argument `'+x+"'.",'[OPTION...] [OPTIONS]');return;
  }
  var S=P.stdin(),k=0,pw=[];
  function ask(p,then){
    if(S){P.typeLine(p);then(k<S.length?S[k++]:null);return}
    P.ask(p,function(l){P.typeLine('');then(l)},false,true);
  }
  ask('Enter password: ',function(p1){
    if(p1===null){err(me+': error: failure to read password.');st(1);return}
    ask('Reenter password: ',function(p2){
      if(p2===null){err(me+': error: failure to read password.');st(1);return}
      if(p1!==p2){err(me+": error: passwords don't match.");st(1);return}
      var salt=new Uint8Array(sl);crypto.getRandomValues(salt);
      function hex(u){return Array.prototype.map.call(u,function(b){return ('0'+b.toString(16).toUpperCase()).slice(-2)}).join('')}
      P.typeLine('PBKDF2 hash of your password is grub.pbkdf2.sha512.'+c+'.'+hex(salt)+'.'+hex(pbkdf2(new TextEncoder().encode(p1),salt,Math.max(c,1),bl)));
    });
  });
};

/* ---------- GRUB's grub-editenv: the 1024-byte environment block ---------- */
var ENVHEAD='# GRUB Environment Block\n# WARNING: Do not edit this file by tools other than grub-editenv!!!\n';
function envBlock(vars){var s=ENVHEAD+vars.map(function(v){return v+'\n'}).join('');return s+'#'.repeat(Math.max(0,1024-s.length))}
F['grub-editenv']=function(a){
  var me='grub-editenv',ops=[],verb=false;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-?'||x==='--help'){say(['Usage: '+me+' [OPTION...] FILENAME COMMAND','','Tool to edit environment block.','',' Commands:','  create                     Create a blank environment block file.',
      '  list                       List the current variables.','  set [NAME=VALUE ...]       Set variables.','  unset [NAME ...]           Delete variables.','',' Options:',
      '  -?, --help                 give this help list','      --usage                give a short usage message','  -v, --verbose              print verbose messages.','  -V, --version              print program version','',
      "If FILENAME is `-', the default value /boot/grub/grubenv is used.",'',"There is no `delete' command; if you want to delete the whole environment","block, use `rm /boot/grub/grubenv'.",'','Report bugs to <bug-grub@gnu.org>.']);return}
    if(x==='--usage'){P.typeLine('Usage: '+me+' [-?vV] [--help] [--usage] [--verbose] [--version] FILENAME COMMAND');return}
    if(x==='-V'||x==='--version'){grubVer(me);return}
    if(x==='-v'||x==='--verbose'){verb=true;continue}
    if(x.charAt(0)==='-'&&x!=='-'){grubTry(me,/^--/.test(x)?me+": unrecognized option '"+x+"'":me+": invalid option -- '"+x.charAt(1)+"'",'[OPTION...] FILENAME COMMAND');return}
    ops.push(x);
  }
  if(!ops.length){grubTry(me,'You need to specify at least one command.','[OPTION...] FILENAME COMMAND');return}
  if(ops.length===1)ops.unshift('-'); /* the command alone: the default file */
  var f=ops[0]==='-'?'/boot/grub/grubenv':ops[0],c=ops[1],args=ops.slice(2);
  if(!/^(create|list|set|unset)$/.test(c)){grubTry(me,'Unknown command `'+c+"'.",'[OPTION...] FILENAME COMMAND',1);return}
  function fail(m){err(me+': error: '+m+'.');st(1)}
  if(c==='create'){if(!P.writeFile(f+'.new',P.lines(envBlock([])))){fail('cannot open `'+f+".new': "+(P.find(P.dirOf(P.norm(f)))?'Permission denied':'No such file or directory'));return}
    P.exec('mv -f '+sq(f+'.new')+' '+sq(f));return}
  var n=P.find(f);
  if(!n){ /* open_envblk_file: a missing file is made, blank */
    if(!P.writeFile(f+'.new',P.lines(envBlock([])))){fail('cannot open `'+f+".new': "+(P.find(P.dirOf(P.norm(f)))?'Permission denied':'No such file or directory'));return}
    P.exec('mv -f '+sq(f+'.new')+' '+sq(f));
    P.queue(function(){go(P.find(f))});return;
  }
  go(n);
  function go(n){
    if(!n||n.prot||!P.may(n,'r')){fail('cannot open `'+f+"': Permission denied");return}
    var t=textOf(n);
    if(t.slice(0,ENVHEAD.length-'# WARNING: Do not edit this file by tools other than grub-editenv!!!\n'.length)!=='# GRUB Environment Block\n'||t.length!==1024){fail('invalid environment block');return}
    var vars=t.slice(ENVHEAD.length).split('\n').filter(function(l){return l&&l.charAt(0)!=='#'&&l.indexOf('=')>0});
    if(c==='list'){say(vars);return}
    if(c==='set'){for(var j=0;j<args.length;j++){var e=args[j].indexOf('=');if(e<=0){fail('invalid parameter '+args[j]);return}var k=args[j].slice(0,e);vars=vars.filter(function(v){return v.split('=')[0]!==k});vars.push(args[j])}}
    else args.forEach(function(k){vars=vars.filter(function(v){return v.split('=')[0]!==k})});
    var b=envBlock(vars);if(b.length>1024){fail('environment block too small');return}
    if(!P.mayWrite(n)){fail('cannot open `'+f+".new': Permission denied");return}
    P.writeFile(f,P.lines(b));
  }
};

/* ---------- liblockfile 1.17's dotlockfile: NAME.lock, made and removed as mail programs do it ---------- */
F.dotlockfile=function(a){
  var mode=null,retries=5,pid=false,quiet=false,i=0,usage=['Usage:  dotlockfile -l [-r retries] [-i interval] [-p] [-q] <-m|lockfile>','        dotlockfile -l [-r retries] [-i interval] [-p] [-q] <-m|lockfile> [-P] command args...','        dotlockfile -u|-t'];
  var mail=false;
  for(;i<a.length&&/^-./.test(a[i]);i++){
    var x=a[i];if(x==='--'){i++;break}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if('lutc'.indexOf(c)>=0)mode=c;else if(c==='p')pid=true;else if(c==='q')quiet=true;else if(c==='m')mail=true;else if(c==='P'){}
      else if(c==='r'||c==='i'){var v=x.slice(j+1)||a[++i];if(c==='r')retries=parseInt(v,10)||0;break}
      else{err("dotlockfile: invalid option -- '"+c+"'");say(usage);st(1);return}}
  }
  var f=mail?'/var/mail/'+P.st.user:a[i];
  if(!mode||f===undefined){say(usage);st(1);return}
  var lock=f+'.lock',dn=P.dirOf(P.norm(lock)),d=P.find(dn);
  if(mode==='c'){P.status(P.find(lock)?0:1);return}
  if(mode==='u'){if(P.find(lock)){if(!P.mayPut(d)){st(4);return}P.exec('rm -f '+sq(lock))}return}
  if(mode==='t'){if(P.find(lock))P.exec('touch '+sq(lock));return}
  if(!d){err('dotlockfile: '+P.dirOf(lock)+': No such file or directory');st(5);return}
  if(!P.mayPut(d)){st(2);return} /* L_TMPLOCK: it cannot make its temporary file there */
  if(P.find(lock)){ /* L_MAXTRYS: it waits 5, 10, 15 ... seconds for each retry, then gives up */
    var w=0;for(var r=1;r<=retries;r++)w+=Math.min(r*5,60);
    P.queue(function(){return P.sleep(w*1000)});st(1);return;
  }
  P.writeFile(lock,[String(pid?1000:0)].slice(0,pid?1:0));
};

/* ---------- perl's instmodsh: a shell to look at the installed modules (ExtUtils::Installed); only Perl itself is installed ---------- */
F.instmodsh=function(){
  var S=P.stdin(),k=0;
  var top=['Available commands are:','   l            - List all installed modules','   m <module>   - Select a module','   q            - Quit the program'];
  var mod=['Available commands are:','   f [all|prog|doc]   - List installed files of a given type','   d [all|prog|doc]   - List the directories used by a module','   v                  - Validate the .packlist - check for missing files',
    '   t <tarfile>        - Create a tar archive of the module','   h                  - Display module help','   q                  - Quit the module'];
  function read(p,then){ /* print "cmd? " and read a line; at the end of the input, an empty line for ever (as <STDIN> gives undef) */
    if(S){var R=[p];R.open=true;P.say(R);if(k>=S.length){then(null);return}then(S[k++]);return}
    P.ask(p,function(l){then(l)});
  }
  var n=0;
  function main(){
    if(++n>200)return;
    read('cmd? ',function(l){
      if(l===null){say(top);main();return}
      l=l.trim();
      if(/^q/.test(l))return;
      if(/^l/.test(l)){say(['Installed modules are:','   Perl']);main();return}
      var m=/^m\s+(\S+)/.exec(l);
      if(m){say(mod);modLoop(m[1]);return}
      say(top);main();
    });
  }
  function modLoop(name){
    if(++n>200)return;
    read(name+' cmd? ',function(l){
      if(l===null){say(top);main();return}
      l=l.trim();
      if(/^q/.test(l)){main();return}
      if(name!=='Perl'){say(mod);modLoop(name);return}
      if(/^[fd]/.test(l)){modLoop(name);return} /* the core's .packlist lists no files, so nothing */
      if(/^v/.test(l)){say(['Validating packlist...','Perl has no missing files']);modLoop(name);return}
      say(mod);modLoop(name);
    });
  }
  say(top);main();
};

/* ---------- debconf's debconf-escape: \ and newlines escaped and back (-e, -u) ---------- */
F['debconf-escape']=function(a){
  var e=a[0]==='-e',u=a[0]==='-u';
  if(!e&&!u){['Usage: debconf-unescape -e|-u < input-text','  -e, --escape      escape text','  -u, --unescape    unescape text','','Exactly one of -e or -u must be used.'].forEach(err);st(1);return}
  readIn(function(L){
    var t=P.joined(L);
    if(e){var s=t.replace(/\\/g,'\\\\').replace(/\n/g,'\\n');var R=[s];R.open=true;if(s)P.say(R);return}
    var o=t.replace(/\\(.)/g,function(m,c){return c==='n'?'\n':c});var Lo=o.split('\n');if(o.slice(-1)==='\n')Lo.pop();else Lo.open=true;if(o)P.say(Lo);
  });
};

/* ---------- util-linux lslogins: the accounts of /etc/passwd, as the guest may see them (not /etc/shadow, nor others' logins) ---------- */
var LLCOLS={USER:['user name','l'],UID:['user ID','r'],GECOS:['full user name','l'],HOMEDIR:['home directory','l'],SHELL:['login shell','l'],
  NOLOGIN:['log in disabled by nologin(8) or pam_nologin(8)','r'],'PWD-LOCK':['password defined, but locked','r'],'PWD-EMPTY':['password not defined','r'],
  'PWD-DENY':['login by password disabled','r'],'PWD-METHOD':['password encryption method','l'],GROUP:['primary group name','l'],GID:['primary group ID','r'],
  'SUPP-GROUPS':['supplementary group names','l'],'SUPP-GIDS':['supplementary group IDs','l'],'LAST-LOGIN':['date of last login','l'],'LAST-TTY':['last tty used','l'],
  'LAST-HOSTNAME':['hostname during the last session','l'],'FAILED-LOGIN':['date of last failed login','l'],'FAILED-TTY':['where did the login fail?','l'],
  HUSHED:["user's hush settings",'r'],'PWD-WARN':['days user is warned of password expiration','r'],'PWD-CHANGE':['date of last password change','l'],
  'PWD-MIN':['number of days required between changes','r'],'PWD-MAX':['max number of days a password may remain unchanged','r'],'PWD-EXPIR':['password expiration date','l'],
  CONTEXT:["the user's security context",'l'],PROC:['number of processes run by the user','r']};
function table(H,T,o){ /* libsmartcols: columns as wide as their widest cell, the last one cut at the terminal's width */
  o=o||{};
  if(o.raw)return (o.noh?[]:[H.join(o.sep||' ')]).concat(T.map(function(r){return r.join(o.sep||' ')}));
  var w=H.map(function(h,c){return Math.max(o.noh?0:h.length,Math.max.apply(null,[0].concat(T.map(function(r){return r[c].length}))))});
  function row(r){return r.map(function(x,c){return c===r.length-1?x:(o.al&&o.al[c]==='r'?x.padStart(w[c]):x.padEnd(w[c]))}).join(' ').slice(0,o.cut||1e9)}
  return (o.noh?[]:[row(H)]).concat(T.map(row));
}
F.lslogins=function(a){
  var g=gopts('lslogins',a,'acefGg:Ll:no:prsuyZzhV',['acc-expiration','colon-separate','export','failed','supp-groups','groups=','last','logins=','newline','noheadings','notruncate','output=','output-all','pwd','raw','system-accs','time-format=','user-accs','shell','context','print0','wtmp-file=','btmp-file=','lastlog=','lastlog2=','help','version'],'glo');if(!g)return;
  if(g.o.h||g.o.help){say(['','Usage:',' lslogins [options] [<username>]','','Display information about known users in the system.','','Options:',' -a, --acc-expiration     display info about passwords expiration',
    ' -c, --colon-separate     display data in a format similar to /etc/passwd',' -e, --export             display in an export-able output format',' -f, --failed             display data about the users\' last failed logins',
    ' -G, --supp-groups        display information about groups',' -g, --groups=<groups>    display users belonging to a group in <groups>',' -L, --last               show info about the users\' last login sessions',
    ' -l, --logins=<logins>    display only users from <logins>',' -n, --newline            display each piece of information on a new line','     --noheadings         don\'t print headings',
    '     --notruncate         don\'t truncate output',' -o, --output[=<list>]    define the columns to output','     --output-all         output all columns',' -p, --pwd                display information related to login by password',
    ' -r, --raw                display in raw mode',' -s, --system-accs        display system accounts','     --time-format=<type> display dates in short, full or iso format',' -u, --user-accs          display user accounts',
    ' -y, --shell              use column names to be usable as shell variable identifiers',' -Z, --context            display SELinux contexts',' -z, --print0             delimit user entries with a nul character',
    '     --wtmp-file <path>   set an alternate path for wtmp','     --btmp-file <path>   set an alternate path for btmp','     --lastlog <path>     set an alternate path for lastlog','     --lastlog2 <path>    set an alternate path for lastlog2','',
    ' -h, --help               display this help',' -V, --version            display version','','Available output columns:'].concat(Object.keys(LLCOLS).map(function(k){return k.padStart(15)+'  '+LLCOLS[k][0]}),['','For more details see lslogins(1).']));return}
  if(g.o.V||g.o.version){P.typeLine(ul('lslogins')+' (features: lastlog2)');return}
  var pw=P.colonRows('/etc/passwd'),gr=P.colonRows('/etc/group'),rows=(D.procRows?D.procRows().slice(0,-1):[]);
  function gname(id){var r=gr.filter(function(x){return x[2]===String(id)})[0];return r?r[0]:String(id)}
  function supp(u){return gr.filter(function(x){return (x[3]||'').split(',').indexOf(u)>=0})}
  function nproc(u){return rows.filter(function(r){var n=String(r[0]);return n===u||/\+$/.test(n)&&u.indexOf(n.slice(0,-1))===0&&u.length>8}).length}
  var U=pw.map(function(r){return {USER:r[0],UID:r[2],GID:r[3],GECOS:r[4]||'',HOMEDIR:r[5],SHELL:r[6]}}).sort(function(x,y){return x.UID-y.UID});
  function val(u,c){
    var sh=u.UID==='0'||u.USER==='nobody'; /* the ones whose shadow entry the guest's lslogins finds (as the server shows them) */
    switch(c){
      case 'PROC':return String(nproc(u.USER));
      case 'PWD-LOCK':case 'PWD-DENY':return sh?'0':'';
      case 'PWD-EMPTY':return u.UID==='0'?'1':'';
      case 'NOLOGIN':return /(nologin|false)$/.test(u.SHELL)?'1':'0';
      case 'HUSHED':return '0';
      case 'GROUP':return gname(u.GID);
      case 'SUPP-GROUPS':return supp(u.USER).map(function(x){return x[0]}).join(',');
      case 'SUPP-GIDS':return supp(u.USER).map(function(x){return x[2]}).join(',');
      case 'PWD-CHANGE':return u.UID==='0'?'1969-Dec31':'';
      default:return u[c]!==undefined?u[c]:'';
    }
  }
  var cols=['UID','USER','PROC','PWD-LOCK','PWD-DENY','LAST-LOGIN','GECOS'];
  if(g.o.a||g.o['acc-expiration'])cols=['UID','USER','PWD-WARN','PWD-MIN','PWD-MAX','PWD-CHANGE','PWD-EXPIR'];
  if(g.o.p||g.o.pwd)cols=['UID','USER','PWD-EMPTY','PWD-LOCK','PWD-DENY','NOLOGIN','HUSHED','PWD-METHOD'];
  if(g.o.L||g.o.last)cols=['UID','USER','LAST-TTY','LAST-HOSTNAME','LAST-LOGIN'];
  if(g.o.f||g.o.failed)cols=['UID','USER','FAILED-LOGIN','FAILED-TTY'];
  if(g.o.G||g.o['supp-groups'])cols=['UID','USER','GID','GROUP','SUPP-GIDS','SUPP-GROUPS'];
  if(g.o['output-all'])cols=Object.keys(LLCOLS).filter(function(k){return k!=='CONTEXT'});
  var ol=g.v.o!==undefined?g.v.o:g.v.output;
  if(ol!==undefined){var L=ol.split(','),bad=L.filter(function(k){return !LLCOLS[k.toUpperCase()]})[0];if(bad!==undefined){err("lslogins: unknown column: "+bad);st(1);return}cols=L.map(function(k){return k.toUpperCase()})}
  var sel=U;
  if(g.o.u||g.o['user-accs'])sel=sel.filter(function(u){return u.UID==='0'||+u.UID>=1000&&u.USER!=='nobody'});
  if(g.o.s||g.o['system-accs'])sel=sel.filter(function(u){return +u.UID>=101&&+u.UID<=999});
  var gl=g.v.g!==undefined?g.v.g:g.v.groups;
  if(gl!==undefined){var want=gl.split(','),gids=[],names=[];
    for(var k=0;k<want.length;k++){var gg=gr.filter(function(x){return x[0]===want[k]||x[2]===want[k]})[0];if(!gg){err("lslogins: unknown group: "+want[k]);st(1);return}gids.push(gg[2]);names=names.concat((gg[3]||'').split(',').filter(Boolean))}
    sel=sel.filter(function(u){return gids.indexOf(u.GID)>=0||names.indexOf(u.USER)>=0})}
  var ll=g.v.l!==undefined?g.v.l:g.v.logins;
  if(ll!==undefined){var lw=ll.split(',');sel=sel.filter(function(u){return lw.indexOf(u.USER)>=0||lw.indexOf(u.UID)>=0})}
  if(g.ops.length){ /* one account, a line for each of its details */
    var nm=g.ops[0],u=U.filter(function(x){return x.USER===nm||x.UID===nm})[0];
    if(!u){err('lslogins: '+nm+': no such user');st(1);return}
    var D1=[['Username:',u.USER],['UID:',u.UID],['Gecos field:',u.GECOS],['Home directory:',u.HOMEDIR],['Shell:',u.SHELL],['No login:',val(u,'NOLOGIN')==='1'?'yes':'no']];
    if(u.UID==='0')D1.push(['Password is locked:','no'],['Password not required (empty):','yes'],['Login by password disabled:','no']);
    D1.push(['GID:',u.GID]);
    var sg=supp(u.USER);if(sg.length)D1.push(['Supplementary groups:',sg.map(function(x){return x[0]}).join(',')],['Supplementary group IDs:',sg.map(function(x){return x[2]}).join(',')]);
    D1.push(['Last terminal:',''],['Last hostname:','']);
    if(u.UID==='0')D1.push(['Password changed:','1969-Dec31']);else D1.push(['Hushed:','no']);
    D1.push(['Running processes:',String(nproc(u.USER))]);
    var O=D1.map(function(r){return (r[0].padEnd(36)+r[1]).padEnd(72)});O.push('','Last logs:');
    if(u.USER===P.st.user){var t=new Date(P.st.login||P.now()),hm=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');
      O.push(hm+' systemd[844]: Reached target basic.target - Basic System.',hm+' systemd[844]: Reached target default.target - Main User Target.',hm+' systemd[844]: Startup finished in 2.060s.')}
    O.push('');say(O);return;
  }
  var T=sel.map(function(u){return cols.map(function(c){return val(u,c)})}),noh=!!g.o.noheadings;
  if(g.o.c||g.o['colon-separate']){say((noh?[]:[cols.join(':')]).concat(T.map(function(r){return r.map(function(x){return x.replace(/ /g,'\\x20')}).join(':')})));return}
  if(g.o.e||g.o.export){var E=[];T.forEach(function(r){r.forEach(function(x,c){E.push(cols[c]+'="'+x+'"')})});say(E);return}
  if(g.o.n||g.o.newline){var N=[];T.forEach(function(r){r.forEach(function(x,c){N.push((cols[c]+':').padEnd(0)+x)});N.push('')});say(N);return}
  if(g.o.r||g.o.raw){say(table(cols,T.map(function(r){return r.map(function(x){return x.replace(/ /g,'\\x20')})}),{raw:true,noh:noh}));return}
  say(table(cols,T,{al:cols.map(function(c){return LLCOLS[c][1]}),noh:noh,cut:g.o.notruncate?0:80}));
};

/* ---------- util-linux hardlink: files that are the same, made one with hard links ---------- */
F.hardlink=function(a){
  var g=gopts('hardlink',a,'cb:dfi:mMnlzoFOpqr:s:S:tvx:Xy:hV',['content','io-size=','respect-dir','respect-name','include=','maximize','minimize','dry-run','list-duplicates','zero','ignore-owner','prioritize-trees','keep-oldest','ignore-mode','quiet','cache-size=','minimum-size=','maximum-size=','ignore-time','verbose','exclude=','exclude-subtree=','mount','respect-xattrs','method=','reflink','skip-reflinks','help','version'],'bixrsSy');if(!g)return;
  if(g.o.h||g.o.help){say(HLHELP);return}
  if(g.o.V||g.o.version){P.typeLine(ul('hardlink')+' (features: reflink, cryptoapi, ftw_skip_subtree)');return}
  if(!g.ops.length){err('hardlink: no directory or file specified');st(1);return}
  var dry=g.o.n||g.o['dry-run'],quiet=g.o.q||g.o.quiet,verb=g.o.v||g.o.verbose,content=g.o.c||g.o.content;
  var files=[];
  g.ops.forEach(function(x){
    var n=P.find(x);if(!n){err('hardlink: cannot get realpath: '+x+': No such file or directory');return}
    var abs=P.norm(x);
    (function walk(p,n){if(n.type==='d'){if(n.prot||!P.may(n,'r'))return;Object.keys(n.kids).sort().forEach(function(k){walk(p.replace(/\/$/,'')+'/'+k,n.kids[k])});return}
      if(n.type==='f')files.push({p:p,n:n})})(abs,n);
  });
  var linked=0,compared=0,saved=0,done=[];
  for(var i=0;i<files.length;i++){
    var A=files[i];if(done.indexOf(A.n)>=0)continue;done.push(A.n);
    for(var j=0;j<i;j++){
      var B=files[j];if(B.n===A.n)break;
      var sa=P.fsize(A.n),sb=P.fsize(B.n);if(!sa||sa!==sb)continue;
      if(!content&&(P.modeOf(A.n)!==P.modeOf(B.n)||A.n.owner!==B.n.owner||(A.n.date&&B.n.date&&+A.n.date!==+B.n.date&&!(g.o.t||g.o['ignore-time']))))continue;
      compared++;
      if(textOf(A.n)!==textOf(B.n))continue;
      if(verb)P.typeLine((dry?'[DryRun] ':'')+'Linking '+B.p+' to '+A.p+' (-'+sa+' B)');
      if(!dry){var up=P.find(P.dirOf(A.p)),k=P.nameOf(A.p);if(P.mayPut(up)){up.kids[k]=B.n;B.n.links=(B.n.links||1)+1}}
      linked++;saved+=sa;break;
    }
  }
  if(quiet)return;
  say(['Mode:                     '+(dry?'dry-run':'real'),'Method:                   sha256','Files:                    '+files.length,'Linked:                   '+linked+' files',
    'Compared:                 0 xattrs','Compared:                 '+compared+' files','Saved:                    '+(saved<1024?saved+' B':D.human(saved)+'iB'),'Duration:                 0.000'+(100+Math.floor(Math.random()*150))+' seconds']);
};
var HLHELP=['','Usage:',' hardlink [options] <directory>|<file> ...','','Consolidate duplicate files using hardlinks.','','Options:',' -c, --content              compare only file contents, same as -pot',
  ' -b, --io-size <size>       I/O buffer size for file reading','                              (speedup, using more RAM)',' -d, --respect-dir          directory names have to be identical',
  ' -f, --respect-name         filenames have to be identical',' -i, --include <regex>      regular expression to include files/dirs',' -m, --maximize             maximize the hardlink count, remove the file with',
  '                              lowest hardlink count',' -M, --minimize             reverse the meaning of -m',' -n, --dry-run              don\'t actually link anything',' -l, --list-duplicates      print every group of duplicate files',
  ' -z, --zero                 delimit output with NULs instead of newlines',' -o, --ignore-owner         ignore owner changes',' -F, --prioritize-trees     files found in the earliest specified top-level',
  '                              directory have higher priority (lower precedence','                              than minimize/maximize)',' -O, --keep-oldest          keep the oldest file of multiple equal files',
  '                              (lower precedence than minimize/maximize)',' -p, --ignore-mode          ignore changes of file mode',' -q, --quiet                quiet mode - don\'t print anything',
  ' -r, --cache-size <size>    memory limit for cached file content data',' -s, --minimum-size <size>  minimum size for files.',' -S, --maximum-size <size>  maximum size for files.',
  ' -t, --ignore-time          ignore timestamps (when testing for equality)',' -v, --verbose              verbose output (repeat for more verbosity)',' -x, --exclude <regex>      regular expression to exclude files',
  '     --exclude-subtree <regex>  regular expression to exclude directories','     --mount                stay within the same filesystem',' -X, --respect-xattrs       respect extended attributes',
  ' -y, --method <name>        file content comparison method','     --reflink[=<when>]     create clone/CoW copies (auto, always, never)','     --skip-reflinks        skip already cloned files (enabled on --reflink)','',
  ' -h, --help                 display this help',' -V, --version              display version','','For more details see hardlink(1).'];

/* ---------- chardet 5.2's chardet and chardetect, and perl's encguess (Encode::Guess): what encoding a file's bytes look like ---------- */
function guessBytes(u){ /* {kind: ascii, utf-8, utf-16, latin1, empty, other; mb: how many multibyte characters} */
  if(!u.length)return {kind:'empty'};
  if(u.length>=2&&(u[0]===0xff&&u[1]===0xfe||u[0]===0xfe&&u[1]===0xff))return {kind:'utf-16'};
  var hi=false,mb=0,ok=true;
  for(var i=0;i<u.length;i++){var b=u[i];if(b<128)continue;hi=true;
    var n=b>=0xf0&&b<0xf8?3:b>=0xe0?2:b>=0xc2&&b<0xe0?1:-1;if(n<0){ok=false;break}
    for(var j=1;j<=n;j++)if(i+j>=u.length||(u[i+j]&0xc0)!==0x80){ok=false;break}
    if(!ok)break;i+=n;mb++}
  if(!hi)return {kind:'ascii'};
  if(ok)return {kind:'utf-8',mb:mb};
  return {kind:'latin1'};
}
function chardetF(me){return function(a){
  var min=false,files=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-h'||x==='--help'){say(['usage: '+me+' [-h] [--minimal] [-l] [--version] [input ...]','','Takes one or more file paths and reports their detected encodings','','positional arguments:',
      '  input         File whose encoding we would like to determine. (default:','                stdin)','','options:','  -h, --help    show this help message and exit','  --minimal     Print only the encoding to standard output',
      '  -l, --legacy  Rename legacy encodings to more modern ones.','  --version     show program\'s version number and exit']);return}
    if(x==='--version'){P.typeLine(me+' 5.2.0');return}
    if(x==='--minimal'){min=true;continue}if(x==='-l'||x==='--legacy')continue;
    if(x.charAt(0)==='-'&&x!=='-'){err('usage: '+me+' [-h] [--minimal] [-l] [--version] [input ...]');err(me+': error: unrecognized arguments: '+x);st(2);return}
    files.push(x);
  }
  for(var k=0;k<files.length;k++){var w=why(files[k]);if(w||P.find(files[k]).type==='d'){err('usage: '+me+' [-h] [--minimal] [-l] [--version] [input ...]');
    err(me+": error: argument input: can't open '"+files[k]+"': [Errno "+(w==='Permission denied'?13:w?2:21)+'] '+(w||'Is a directory')+": '"+files[k]+"'");st(2);return}}
  function one(nm,u){
    var r=guessBytes(u),enc,conf;
    if(r.kind==='empty'){P.typeLine(min?'None':nm+': no result');return}
    if(r.kind==='ascii'){enc='ascii';conf='1.0'}
    else if(r.kind==='utf-16'){enc='UTF-16';conf='1.0'}
    else if(r.kind==='utf-8'){enc='utf-8';conf=r.mb<6?String(Math.round((1-0.99*Math.pow(0.5,r.mb))*1e4)/1e4):'0.99'}
    else{enc='ISO-8859-1';conf='0.73'}
    P.typeLine(min?enc:nm+': '+enc+' with confidence '+conf);
  }
  if(!files.length){var S=P.stdin();one('<stdin>',S?D.bytesOf(S):new Uint8Array(0));return}
  files.forEach(function(f){one(f,bytesOf(P.find(f)))});
}}
F.chardet=chardetF('chardet');F.chardetect=chardetF('chardetect');
var EGHELP=['Usage:','      encguess [switches] filename...','','  Switches:','    -h','      show this message and exit.','','    -s','      specify a list of "suspect encoding types" to test, separated by',
  '      either ":" or ","','','    -S','      output a list of all acceptable encoding types that can be used with','      the -s param','','    -u','      suppress display of unidentified types','',
  '  Examples:','    * Guess encoding of a file named "test.txt", using only the default','      suspect types.','','         encguess test.txt','',
  '    * Guess the encoding type of a file named "test.txt", using the suspect','      types "euc-jp,shiftjis,7bit-jis".','','         encguess -s euc-jp,shiftjis,7bit-jis test.txt',
  '         encguess -s euc-jp:shiftjis:7bit-jis test.txt','','    * Guess the encoding type of several files, do not display results for','      unidentified files.','',
  '         encguess -us euc-jp,shiftjis,7bit-jis test*.txt',''];
F.encguess=function(a){
  var u=false,sus=[],files=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(/^-[husS]+$/.test(x)){for(var j=1;j<x.length;j++){var c=x.charAt(j);if(c==='h'){say(EGHELP);st(2);return}if(c==='u')u=true;if(c==='S'){P.exec('perl -MEncode -le "print for Encode->encodings(\\":all\\")"');return}
      if(c==='s'){sus=(x.slice(j+1)||a[++i]||'').split(/[:,]/);break}}continue}
    files.push(x);
  }
  if(!files.length){say(EGHELP);st(2);return}
  for(var k=0;k<files.length;k++){
    var f=files[k],w=why(f);
    if(w){err(f+':'+w+' at /usr/bin/encguess line 27.');err('\tmain::read_file("'+f+'") called at /usr/bin/encguess line 35');err('\tmain::do_guess("'+f+'") called at /usr/bin/encguess line 22');st(2);return}
    var r=guessBytes(bytesOf(P.find(f))),e=r.kind==='ascii'?'US-ASCII':r.kind==='utf-8'?'UTF-8':r.kind==='utf-16'?'UTF-16':null;
    if(!e&&r.kind==='latin1'&&sus.some(function(s){return /^(cp|windows-)1252$/i.test(s)}))e='windows-1252';
    if(!e&&r.kind==='latin1'&&sus.some(function(s){return /^(iso-?8859-1|latin-?1)$/i.test(s)}))e='iso-8859-1';
    if(!e&&u)continue;
    P.typeLine(f+'\t'+(e||'unknown'));
  }
};

/* ---------- debconf 1.5's other tools, as they answer the guest: its database is root's ---------- */
var DCPW='debconf: DbDriver "passwords" warning: could not open /var/cache/debconf/passwords.dat: Permission denied';
F.debconf=function(a){if(!a.length){err('Usage: debconf [options] command [args]');st(255);return}err(DCPW);st(0)}; /* it sets up its frontend and never runs the command */
F['debconf-communicate']=function(a){
  err(DCPW);
  readIn(function(L){
    if(!L.length){st(127);return}
    var O=[];L.forEach(function(l){var m=/^\s*(\S+)\s*(.*)$/.exec(l);if(!m)return;var c=m[1].toUpperCase(),q=m[2];
      if(c==='GET')O.push(q==='debconf/frontend'?'0 Dialog':q==='debconf/priority'?'0 high':'10 '+q+' doesn\'t exist');
      else if(c==='VERSION')O.push('0 2.0');else if(c==='CAPB')O.push('0 multiselect escape');else if(c==='TITLE'||c==='STOP')O.push('0');
      else if(c==='SET'||c==='FSET'||c==='RESET'||c==='REGISTER'||c==='UNREGISTER'||c==='PURGE')O.push(c==='PURGE'?'0':'10 '+q.split(' ')[0]+' doesn\'t exist');
      else O.push('20 Unsupported command "'+m[1].toLowerCase()+'" (full line was "'+l+'") received from confmodule.')});
    say(O);
  });
};
F['debconf-copydb']=function(a){
  var ops=a.filter(function(x){return x.charAt(0)!=='-'});
  if(ops.length<2){err('Usage: debconf-copydb sourcedb destdb [--pattern=pattern] [--owner-pattern=pattern] [--config=Foo:bar]');st(1);return}
  err(DCPW);
  var known=['config','passwords','configdb','templatedb'];
  if(known.indexOf(ops[0])<0){err('/usr/bin/debconf-copydb: source database, "'+ops[0]+'" does not exist');st(255);return}
  if(known.indexOf(ops[1])<0){err('/usr/bin/debconf-copydb: destination database, "'+ops[1]+'" does not exist');st(255);return}
  err('debconf: DbDriver "config": could not write /var/cache/debconf/config.dat-new: Permission denied');st(1);
};
F['debconf-set-selections']=function(a){
  var check=false,files=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-c'||x==='--checkonly'){check=true;continue}if(x==='-v'||x==='--verbose'||x==='-u'||x==='--unseen')continue;
    if(/^-/.test(x)&&x!=='-'){err('Unknown option: '+x.replace(/^--?/,''));err('Usage: debconf-set-selections [-vcu] [file]');err('  -v, --verbose     verbose output');err('  -c, --checkonly   only check the input file format');
      err("  -u, --unseen      do not set the 'seen' flag when preseeding values");st(1);return}
    files.push(x);
  }
  function go(L){
    var bad=false;
    L.forEach(function(l,k){if(/^\s*(#|$)/.test(l))return;if(!/^\s*\S+\s+\S+\s+\S+/.test(l)){err("warning: Unknown type , skipping line "+(k+1));}});
    if(check)return;
    err(DCPW);err('debconf: DbDriver "config": could not write /var/cache/debconf/config.dat-new: Permission denied');st(1);
  }
  if(files.length){var n=P.unread(P.find(files[0]));if(!n||n.prot){err("debconf-set-selections: can't open "+files[0]+": "+(n?'Permission denied':'No such file or directory'));st(2);return}go(P.text(n));return}
  readIn(go);
};

/* ---------- exim 4.98's exiqsumm: a summary of mailq's listing, by domain ---------- */
F.exiqsumm=function(a){
  readIn(function(L){
    var D2={},msg=null;
    function age(s){var m=/^(\d+)([mhd])$/.exec(s);return m?+m[1]*({m:1,h:60,d:1440}[m[2]]):0}
    function size(s){var m=/^([\d.]+)([KM]?)$/.exec(s);return m?Math.round(+m[1]*({'':1,K:1024,M:1048576}[m[2]])):0}
    L.forEach(function(l){
      var m=/^\s*(\d+[mhd])\s+([\d.]+[KM]?)\s+\S+\s+<.*>/.exec(l);
      if(m){msg={age:age(m[1]),as:m[1],size:size(m[2])};return}
      var r=/^\s+(?:D\s+)?(\S+@(\S+))\s*$/.exec(l);
      if(r&&msg){var d=r[2].toLowerCase(),e=D2[d]||(D2[d]={n:0,v:0,old:null,neu:null});e.n++;e.v+=msg.size;
        if(e.old===null||msg.age>e.old.age)e.old=msg;if(e.neu===null||msg.age<e.neu.age)e.neu=msg}
    });
    var O=['','Count  Volume  Oldest  Newest  Domain','-----  ------  ------  ------  ------',''],T={n:0,v:0,old:null,neu:null};
    Object.keys(D2).sort().forEach(function(d){var e=D2[d];O.push(String(e.n).padStart(5)+String(e.v).padStart(8)+e.old.as.padStart(8)+e.neu.as.padStart(8)+'  '+d);
      T.n+=e.n;T.v+=e.v;if(!T.old||e.old.age>T.old.age)T.old=e.old;if(!T.neu||e.neu.age<T.neu.age)T.neu=e.neu});
    O.push('---------------------------------------------------------------',String(T.n).padStart(5)+String(T.v).padStart(8)+(T.old?T.old.as:'0m').padStart(8)+(T.neu?T.neu.as:'0000d').padStart(8)+'  TOTAL','');
    say(O);
  });
};

/* ---------- GRUB's grub-file, grub-script-check and grub-menulst2cfg ---------- */
var GFTYPES=['is-i386-xen-pae-domu','is-x86_64-xen-domu','is-x86-xen-dom0','is-x86-multiboot','is-x86-multiboot2','is-arm-linux','is-arm64-linux','is-ia64-linux','is-mips-linux','is-mipsel-linux',
  'is-sparc64-linux','is-powerpc-linux','is-x86-linux','is-x86-linux32','is-x86-kfreebsd','is-i386-kfreebsd','is-x86_64-kfreebsd','is-x86-knetbsd','is-i386-knetbsd','is-x86_64-knetbsd',
  'is-i386-efi','is-x86_64-efi','is-ia64-efi','is-arm64-efi','is-arm-efi','is-riscv32-efi','is-riscv64-efi','is-hibernated-hiberfil','is-x86_64-xnu','is-i386-xnu','is-xnu-hibr','is-x86-bios-bootsector','is-loongarch64-efi'];
F['grub-file']=function(a){
  var t=null,f=null;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='--help'||x==='-h'){say(["Usage: file OPTIONS FILE", "Check if FILE is of specified type.", "", "    --is-i386-xen-pae-domu   Check if FILE can be booted as i386 PAE Xen unprivileged guest kernel", "    --is-x86_64-xen-domu   Check if FILE can be booted as x86_64 Xen unprivileged guest kernel", "    --is-x86-xen-dom0   Check if FILE can be used as Xen x86 privileged guest kernel", "    --is-x86-multiboot  Check if FILE can be used as x86 multiboot kernel", "    --is-x86-multiboot2 Check if FILE can be used as x86 multiboot2 kernel", "    --is-arm-linux      Check if FILE is ARM Linux", "    --is-arm64-linux    Check if FILE is ARM64 Linux", "    --is-ia64-linux     Check if FILE is IA64 Linux", "    --is-mips-linux     Check if FILE is MIPS Linux", "    --is-mipsel-linux   Check if FILE is MIPSEL Linux", "    --is-sparc64-linux  Check if FILE is SPARC64 Linux", "    --is-powerpc-linux  Check if FILE is POWERPC Linux", "    --is-x86-linux      Check if FILE is x86 Linux", "    --is-x86-linux32    Check if FILE is x86 Linux supporting 32-bit protocol", "    --is-x86-kfreebsd   Check if FILE is x86 kFreeBSD", "    --is-i386-kfreebsd  Check if FILE is i386 kFreeBSD", "    --is-x86_64-kfreebsd   Check if FILE is x86_64 kFreeBSD", "    --is-x86-knetbsd    Check if FILE is x86 kNetBSD", "    --is-i386-knetbsd   Check if FILE is i386 kNetBSD", "    --is-x86_64-knetbsd Check if FILE is x86_64 kNetBSD", "    --is-i386-efi       Check if FILE is i386 EFI file", "    --is-x86_64-efi     Check if FILE is x86_64 EFI file", "    --is-ia64-efi       Check if FILE is IA64 EFI file", "    --is-arm64-efi      Check if FILE is ARM64 EFI file", "    --is-arm-efi        Check if FILE is ARM EFI file", "    --is-riscv32-efi    Check if FILE is RISC-V 32bit EFI file", "    --is-riscv64-efi    Check if FILE is RISC-V 64bit EFI file", "    --is-hibernated-hiberfil   Check if FILE is hiberfil.sys in hibernated state", "    --is-x86_64-xnu     Check if FILE is x86_64 XNU (Mac OS X kernel)", "    --is-i386-xnu       Check if FILE is i386 XNU (Mac OS X kernel)", "    --is-xnu-hibr       Check if FILE is XNU (Mac OS X kernel) hibernated image", "    --is-x86-bios-bootsector   Check if FILE is BIOS bootsector", "-h, --help              Display this help and exit.", "-u, --usage             Display the usage of this command and exit."]);return}
    if(/^--is-/.test(x)){if(GFTYPES.indexOf(x.slice(2))<0){err("error: unknown argument `"+x+"'.");st(18);return}t=x.slice(2);continue}
    if(x.charAt(0)==='-'){err("error: unknown argument `"+x+"'.");st(18);return}
    f=x;
  }
  if(f===null){err('error: filename expected.');st(18);return}
  if(t===null){err('error: no type specified.');st(18);return}
  var n=P.find(f);
  if(!n||n.type==='d'||n.prot||!P.may(n,'r')){err("grub-file: error: cannot open `"+f+"': "+(!n?'No such file or directory':n.type==='d'?'Is a directory':'Permission denied')+'.');st(1);return}
  var linux=/\/vmlinuz-[^\/]*$/.test(P.norm(f))&&n.bin!==false; /* the server's kernel: a bzImage for x86 (64-bit, with the 32-bit entry and the EFI stub) */
  st(linux&&/^(is-x86-linux|is-x86-linux32|is-x86_64-efi|is-i386-efi)$/.test(t)?0:1);
};
F['grub-script-check']=function(a){
  var me='grub-script-check',verb=false,f=null;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-?'||x==='--help'){say(['Usage: '+me+' [OPTION...] [PATH]','Checks GRUB script configuration file for syntax errors.','','  -v, --verbose              print verbose messages.',
      '  -?, --help                 give this help list','      --usage                give a short usage message','  -V, --version              print program version','','Report bugs to <bug-grub@gnu.org>.']);return}
    if(x==='-V'||x==='--version'){grubVer(me);return}
    if(x==='-v'||x==='--verbose'){verb=true;continue}
    if(x.charAt(0)==='-'&&x!=='-'){grubTry(me,/^--/.test(x)?me+": unrecognized option '"+x+"'":me+": invalid option -- '"+x.charAt(1)+"'",'[OPTION...] [PATH]');return}
    f=x;
  }
  function check(L){
    var stack=[],bad=0;
    for(var k=0;k<L.length&&!bad;k++){
      if(verb)P.typeLine(L[k]);
      var w=L[k].replace(/#.*/,'').replace(/"[^"]*"|'[^']*'/g,'x').split(/[\s;]+/).filter(Boolean);
      for(var j=0;j<w.length;j++){var t=w[j];
        if(t==='if')stack.push('fi');else if(t==='for'||t==='while'||t==='until')stack.push('done');else if(t==='function'||t==='menuentry'||t==='submenu'){}
        else if(t.slice(-1)==='{'||t==='{')stack.push('}');
        else if(t==='fi'||t==='done'||t==='}'){if(stack.pop()!==t){bad=k+1;break}}}
    }
    if(!bad&&stack.length)bad=L.length;
    if(!bad&&!L.some(function(l){return /\S/.test(l.replace(/#.*/,''))})){err('Script `'+(f===null?'-':f)+"' contains no commands and will do nothing");st(1);return}
    if(bad){err('error: out of memory.');err('error: syntax error.');err('error: Incorrect command.');err('error: syntax error.');err('Syntax error at line '+bad);st(1)}
  }
  if(f===null){readIn(check);return}
  var n=P.unread(P.find(f));
  if(!n||n.prot||n.type==='d'){var R=["cannot open `"+f+"': "+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory')+'Usage: '+me+' [OPTION...] [PATH]',"Try '"+me+" --help' or '"+me+" --usage' for more",'information.'];R.forEach(err);st(1);return}
  check(P.text(n));
};
F['grub-menulst2cfg']=function(a){
  if(a[0]==='--help'||a[0]==='-h'){P.typeLine('Usage: grub-menulst2cfg [INFILE [OUTFILE]]');return}
  function conv(L){
    var O=[],inEntry=false,ent=[];
    function q(x){return "'"+x.replace(/'/g,"'\\''")+"'"}
    function close(){if(inEntry){O.push.apply(O,ent);O.push('}','');ent=[];inEntry=false}}
    L.forEach(function(l){
      if(/^\s*#/.test(l)){(inEntry?ent:O).push(l);return}
      var m=/^\s*(\S+)\s*=?\s*(.*?)\s*$/.exec(l);if(!m)return;var c=m[1],r=m[2],w=r.split(/\s+/).filter(Boolean);
      if(c==='title'){close();O.push('menuentry '+q(r)+' {');inEntry=true;return}
      var t=inEntry?ent:O;
      if(c==='default')t.push('set default='+q(r)+'; if [ x"$default" = xsaved ]; then load_env; set default="$saved_entry"; fi');
      else if(c==='timeout')t.push('set timeout='+r);
      else if(c==='root'){var p=/^\((hd\d+),(\d+)\)$/.exec(r);t.push("  set root='"+(p?'('+p[1]+','+(+p[2]+1)+')':r)+"'; set legacy_hdbias='0'")}
      else if(c==='kernel')t.push('  legacy_kernel   '+q(w[0])+' '+w.map(q).join(' '));
      else if(c==='initrd')t.push('  legacy_initrd '+q(w[0])+' '+w.map(q).join(' '));
      else if(c==='savedefault')t.push('  savedefault');
      else t.push((inEntry?'  ':'')+'legacy_'+c+(r?' '+w.map(q).join(' '):''));
    });
    close();return O;
  }
  if(!a.length){readIn(function(L){say(conv(L))});return}
  var n=P.unread(P.find(a[0]));
  if(!n||n.prot||n.type==='d'){var R=["cannot open `"+a[0]+"': "+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory')];R.open=true;P.say(R);st(1);return}
  var O=conv(P.text(n));
  if(a[1]!==undefined){if(!P.writeFile(a[1],O)){err("cannot open `"+a[1]+"': Permission denied");st(1)}return}
  say(O);
};

/* ---------- openssl's c_rehash: links named by each certificate's subject hash; the guest's own folders ---------- */
F.c_rehash=function(a){
  var verb=false,dirs=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-h'||x==='-help'){say(['Usage: c_rehash [-old] [-h] [-help] [-v] [dirs...]','   -old use old-style digest','   -h or -help print this help text','   -v print files removed and linked']);return}
    if(x==='-old')continue;if(x==='-v'){verb=true;continue}if(x==='-n')continue;
    if(x.charAt(0)==='-'){err('Usage error; try -h.');st(1);return}
    dirs.push(x);
  }
  if(!dirs.length){err("Skipping /usr/lib/ssl/certs, can't write");st(1);return}
  dirs.forEach(function(d){
    var n=P.find(d);if(!n||n.type!=='d')return;
    if(!P.mayPut(n)){err('Skipping '+d+", can't write");st(1);return}
    P.typeLine('Doing '+d);
    Object.keys(n.kids).sort().forEach(function(k){if(!/\.(pem|crt|cer|crl)$/.test(k))return;var t=textOf(n.kids[k]);
      if(!/-----BEGIN (X509 |TRUSTED )?CERTIFICATE-----|-----BEGIN X509 CRL-----/.test(t))err('WARNING: '+k+' does not contain a certificate or CRL: skipping')});
  });
};

/* ---------- man-db 2.13's lexgrog: the NAME line of a manual page, as whatis has it ---------- */
F.lexgrog=function(a){
  var g=gopts('lexgrog',a,'dcmfwE:V?',['debug','cat','man','filters','whatis','encoding=','help','usage','version'],'E');if(!g)return;
  if(g.o['?']||g.o.help){say(['Usage: lexgrog [OPTION...] FILE...','','  -d, --debug                emit debugging messages','  -c, --cat                  parse as cat page','  -m, --man                  parse as man page',
    '  -f, --filters              show guessed series of preprocessing filters','  -w, --whatis               show whatis information','  -E, --encoding=ENCODING    use selected output encoding',
    '  -?, --help                 give this help list','      --usage                give a short usage message','  -V, --version              print program version','',
    'Mandatory or optional arguments to long options are also mandatory or optional','for any corresponding short options.','','The defaults are --man and --whatis.','','Report bugs to cjwatson@debian.org.']);return}
  if(g.o.V||g.o.version){P.typeLine('lexgrog 2.13.1');return}
  if(!g.ops.length){err('Usage: lexgrog [OPTION...] FILE...');err("Try 'lexgrog --help' or 'lexgrog --usage' for more information.");st(1);return}
  var rc=0,filt=g.o.f||g.o.filters;
  g.ops.forEach(function(f){
    var n=P.unread(P.find(f));
    if(!n||n.prot||n.type==='d'){err("lexgrog: can't open "+f+': '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));P.typeLine(f+': parse failed');rc=2;return}
    var t=/\.gz$/.test(f)?'':textOf(n),L=t.split('\n'),i=L.findIndex(function(l){return /^\.S[Hh]\s+"?NAME"?\s*$/.test(l)}),pre=[];
    if(/^\.TS/m.test(t))pre.push('t');if(/^\.EQ/m.test(t))pre.push('e');
    if(filt){P.typeLine(f+': '+(pre.length?'-'+pre.join(''):'-'));return}
    if(i<0){P.typeLine(f+': parse failed');rc=2;return}
    var body=[];for(var j=i+1;j<L.length&&!/^\.S[HhSs]\b/.test(L[j]);j++)if(!/^\.\\"/.test(L[j]))body.push(L[j].replace(/^\.(B|I|BR|IR|RB|RI|Nm|Nd)\s+/,''));
    var s=body.join(' ').replace(/\\-/g,'-').replace(/\\f[BIRP]/g,'').replace(/\\\(em/g,'-').replace(/\s+/g,' ').trim();
    if(!s){P.typeLine(f+': parse failed');rc=2;return}
    P.typeLine(f+': "'+s+'"');
  });
  st(rc);
};

/* ---------- initramfs-tools' lsinitramfs: what an initramfs holds (unmkinitramfs) ---------- */
F.lsinitramfs=function(a){
  var U=['','Usage: lsinitramfs [-l] initramfs-file...','','Options:','  -l   Display long and more verbose listing of initramfs content','','See lsinitramfs(8) for further details.',''];
  if(a[0]==='-h'||a[0]==='--help'){say(U);return}
  var files=a.filter(function(x){return x!=='-l'&&x!=='--long'});
  if(!files.length){say(U);st(2);return}
  var rc=0;
  files.forEach(function(f){
    var n=P.find(f);
    if(!n){err('unmkinitramfs: '+f+': No such file or directory');rc=1;return}
    if(n.type==='d'||n.prot||!P.may(n,'r')){err('unmkinitramfs: '+f+': '+(n.type==='d'?'Is a directory':'Permission denied'));rc=1;return}
    var u=bytesOf(n);
    if(n===P.find('/boot/initrd.img-'+D.krel)){P.queue(function(){if(!D.initrdList)return P.load(['progs-full-c3.js'])});P.queue(function(){if(D.initrdList)say(D.initrdList(a.indexOf('-l')>=0))});return} /* the server's own */
    if(!(u[0]===0x30&&u[1]===0x37&&u[2]===0x30)){err('unmkinitramfs: '+f+': unrecognised compression or corrupted file');rc=1;return}
  });
  st(rc);
};

/* ---------- perl 5.40's corelist (Module::CoreList): the perl each module first came with ---------- */
function perlV(f){ /* 5.013010 as v5.13.10; before 5.006 as it is */
  if(+f<5.006)return f;var m=/^5\.(\d{3})(\d{0,3})/.exec(f+'000');return 'v5.'+(+m[1])+'.'+(+(m[2]||'0'))}
var CLUSAGE=['Usage:','       corelist -v','       corelist [-a|-d] <ModuleName> | /<ModuleRegex>/ [<ModuleVersion>] ...','       corelist [-v <PerlVersion>] [ <ModuleName> | /<ModuleRegex>/ ] ...',
  '       corelist [-r <PerlVersion>] ...','       corelist --utils [-d] <UtilityName> [<UtilityName>] ...','       corelist --utils -v <PerlVersion>','       corelist --feature <FeatureName> [<FeatureName>] ...',
  '       corelist --diff PerlVersion PerlVersion','       corelist --upstream <ModuleName>'];
F.corelist=function(a){
  P.queue(function(){if(!D.coreMods)return P.load(['progs-full-c2.js'])});
  P.queue(function(){
    if(!D.coreMods)return;
    var M={},R=D.coreRel,head=['','Data for 2025-01-18'];
    D.coreMods.split('|').forEach(function(l){var f=l.split('\t');M[f[0]]=[f[1],f[2]]});
    if(!a.length){say((D.coreUsage||CLUSAGE).concat(['']));return}
    if(a[0]==='-v'&&a.length===1){say(['','Module::CoreList has info on the following perl versions:'].concat(R.map(function(r){return r[0]}),['']));return}
    if(a[0]==='-r'){
      if(a.length===1){say(['','Module::CoreList has release info for the following perl versions:'].concat(R.map(function(r){return r[0].padEnd(12)+r[1]}),['']));return}
      a.slice(1).forEach(function(v){var r=R.filter(function(x){return x[0]===v||x[0]===perlV(v)})[0];
        if(r)say(['Perl '+perlV(v)+' was released on '+r[1],'']);else say(['','Module::CoreList has no info on perl '+v,''])});return}
    if(a[0]==='-v'){
      var v=a[1],ok=v==='5.040001'||v==='v5.40.1';
      if(!ok){say(['','Module::CoreList has no info on perl '+v,'']);return} /* only the perl this server has is in its tables */
      var rest=a.slice(2);
      if(!rest.length){var L=['','The following modules were in perl 5.040001 CORE'];Object.keys(M).sort().forEach(function(k){if(M[k][1])L.push(k.padEnd(46)+' '+M[k][1].replace(/^-$/,'undef'))});L.push('');say(L);return}
      rest.forEach(function(k){P.typeLine(k+' '+(M[k]&&M[k][1]&&M[k][1]!=='-'?M[k][1]:'undef'))});return;
    }
    if(a.some(function(x){return /^(--diff|--utils|--feature|-f|--upstream|-u)$/.test(x)})){say((D.coreUsage||CLUSAGE).concat(['']));return} /* their tables (perl's utilities, features, upstreams, every perl's modules) are not here */
    var mods=a.filter(function(x){return !/^-[ad]$/.test(x)}); /* -a: the first release (each perl's version of it is not in these tables) */
    mods.forEach(function(x,i){
      if(/^\d/.test(x)&&i>0)return;
      var ver=mods[i+1]&&/^\d/.test(mods[i+1])?mods[i+1]:null;
      var names=/^\/.*\/$/.test(x)?Object.keys(M).sort().filter(function(k){return new RegExp(x.slice(1,-1),'i').test(k)}):[x];
      names.forEach(function(k){
        if(ver!==null){say(head.concat([k+' '+ver+' was not in CORE (or so I think)']));return}
        say(head.concat([M[k]?k+' was first released with perl '+perlV(M[k][0]):k+' was not in CORE (or so I think)']));
      });
    });
  });
};

/* ---------- gzip 1.13's gzexe and bzip2's bzexe: an executable kept compressed, with a shell script before it that unpacks it ---------- */
var GZHEAD=["#!/bin/sh", "skip=49", "", "tab='\t'", "nl='", "'", "IFS=\" $tab$nl\"", "", "umask=`umask`", "umask 77", "", "gztmpdir=", "trap 'res=$?", "  test -n \"$gztmpdir\" && rm -fr \"$gztmpdir\"", "  (exit $res); exit $res", "' 0 1 2 3 5 10 13 15", "", "case $TMPDIR in", "  / | /*/) ;;", "  /*) TMPDIR=$TMPDIR/;;", "  *) TMPDIR=/tmp/;;", "esac", "if type mktemp >/dev/null 2>&1; then", "  gztmpdir=`mktemp -d \"${TMPDIR}gztmpXXXXXXXXX\"`", "else", "  gztmpdir=${TMPDIR}gztmp$$; mkdir $gztmpdir", "fi || { (exit 127); exit 127; }", "", "gztmp=$gztmpdir/$0", "case $0 in", "-* | */*'", "') mkdir -p \"$gztmp\" && rm -r \"$gztmp\";;", "*/*) gztmp=$gztmpdir/`basename \"$0\"`;;", "esac || { (exit 127); exit 127; }", "", "case `printf 'X\\n' | tail -n +1 2>/dev/null` in", "X) tail_n=-n;;", "*) tail_n=;;", "esac", "if tail $tail_n +$skip <\"$0\" | gzip -cd > \"$gztmp\"; then", "  umask $umask", "  chmod 700 \"$gztmp\"", "  (sleep 5; rm -fr \"$gztmpdir\") 2>/dev/null &", "  \"$gztmp\" ${1+\"$@\"}; res=$?", "else", "  printf >&2 '%s\\n' \"Cannot decompress $0\"", "  (exit 127); res=127", "fi; exit $res"];
var BZHEAD=['#!/bin/sh','skip=23','set -C','umask=`umask`','umask 77','tmpfile=`mktemp ${TMPDIR:-/tmp}/bzexe.XXXXXXXXXX` || exit 1',
  'if /usr/bin/tail -n +$skip "$0" | /bin/bzip2 -cd >> "$tmpfile"; then','  umask $umask','  /bin/chmod 700 $tmpfile','  prog="`echo $0 | /bin/sed \'s|^.*/||\'`"',
  '  if /bin/ln -T $tmpfile "/tmp/$prog" 2>/dev/null; then','    trap \'/bin/rm -f $tmpfile "/tmp/$prog"; exit $res\' 0','    (/bin/sleep 5; /bin/rm -f $tmpfile "/tmp/$prog") 2>/dev/null &',
  '    /tmp/"$prog" ${1+"$@"}; res=$?','  else','    trap \'/bin/rm -f $tmpfile; exit $res\' 0','    (/bin/sleep 5; /bin/rm -f $tmpfile) 2>/dev/null &','    $tmpfile ${1+"$@"}; res=$?','  fi',
  'else','  echo Cannot decompress $0; exit 1','fi; exit $res'];
var XN=0;
function canPut(f){var d=P.find(P.dirOf(P.norm(f)));return !!d&&P.mayPut(d)}
F.gzexe=function(a){
  var me='/usr/bin/gzexe',dec=false,files=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='--help'){say(['Usage: '+me+' [OPTION] FILE...','Replace each executable FILE with a compressed version of itself.','Make a backup FILE~ of the old version of FILE.','',
      '  -d             Decompress each FILE instead of compressing it.','      --help     display this help and exit','      --version  output version information and exit','','Report bugs to <bug-gzip@gnu.org>.']);return}
    if(x==='--version'){say(['gzexe (gzip) 1.13','Copyright (C) 2023 Free Software Foundation, Inc.','This is free software.  You may redistribute copies of it under the terms of',
      'the GNU General Public License <https://www.gnu.org/licenses/gpl.html>.','There is NO WARRANTY, to the extent permitted by law.','','Written by Jean-loup Gailly.']);return}
    if(x==='-d'){dec=true;continue}
    if(x==='--'){files=files.concat(a.slice(i+1));break}
    if(x.charAt(0)==='-'){err(me+': invalid option -- '+x);err("Try `"+me+" --help' for more information.");st(1);return}
    files.push(x);
  }
  if(!files.length){err(me+': missing operand');err("Try `"+me+" --help' for more information.");st(1);return}
  var rc=0;
  files.forEach(function(f){P.queue(function(){
    var n=P.find(f);
    if(!n||n.type!=='f'||n.prot||!P.may(n,'r')){err(me+': '+f+' is not a readable regular file');return}
    var t=textOf(n),is=/^#!\/bin\/sh\nskip=49\n/.test(t),tmp='/tmp/.gzexe'+(++XN),q=sq(f);
    if(!dec&&is){err(me+': '+f+" is already gzexe'd");return}
    if(dec&&!is){err(me+': '+f+' not in gzexe format');rc=1;return}
    if(!dec){
      P.writeFile(tmp+'h',GZHEAD);
      P.exec('gzip -cn9 < '+q+' > '+tmp);
      P.queue(function(){
        var c=P.fsize(P.find(tmp))-18,orig=P.fsize(n),pct=orig?100*(1-c/orig):0; /* gzip -v's ratio: the deflated data (less header and trailer) against the input */
        err(f+':\t'+(pct.toFixed(1)+'%').padStart(6)+' -- replaced with stdout');
        if(!canPut(f)){err("cp: cannot create regular file "+qa(f+'~')+': Permission denied');err(me+': cannot backup '+f+' as '+f+'~');rc=1;P.exec('rm -f '+tmp+' '+tmp+'h');return}
        P.exec('cp -p -- '+q+' '+sq(f+'~')+' && cat '+tmp+'h '+tmp+' > '+q+'; rm -f '+tmp+' '+tmp+'h');
      });
    }else{
      if(!canPut(f)){err("cp: cannot create regular file "+qa(f+'~')+': Permission denied');err(me+': cannot backup '+f+' as '+f+'~');rc=1;return}
      P.exec('tail -n +49 -- '+q+' | gzip -cd > '+tmp+' && cp -p -- '+q+' '+sq(f+'~')+' && cat '+tmp+' > '+q+'; rm -f '+tmp);
    }
  })});
  P.queue(function(){P.status(rc)});
};
F.bzexe=function(a){
  var dec=a[0]==='-d',files=dec?a.slice(1):a;
  if(!files.length){say(['compress executables. original file foo is renamed to foo~','usage: bzexe [-d] files...','   -d  decompress the executables']);st(1);return}
  files.forEach(function(f){P.queue(function(){
    var n=P.find(f);
    if(!n||n.type!=='f'){err('bzexe: '+f+' not a file');P.status(1);return}
    var q=sq(f),tmp='/tmp/.bzexe'+(++XN);
    if(dec){ /* its -d reads with tail +N, which this tail does not take, and makes gz$$ twice under set -C: it never finds the data (the script as Debian ships it) */
      var pid=1000+Math.floor(Math.random()*8000);P.writeFile('gz'+pid,[]);
      err('/usr/bin/bzexe: 154: cannot create gz'+pid+': File exists');err('bzexe: '+f+' probably not in gzexe format, file unchanged.');return}
    P.writeFile(tmp+'h',BZHEAD);
    P.exec('bzip2 -9 < '+q+' > '+tmp);
    P.queue(function(){
      var o=P.fsize(n),c=P.fsize(P.find(tmp));
      err('  '+f+':'+' '.repeat(Math.max(1,9-f.length))+(o/c).toFixed(3)+':1, '+(c*8/o).toFixed(3)+' bits/byte, '+(100*(1-c/o)).toFixed(2)+'% saved, '+o+' in, '+c+' out.');
      if(!canPut(f)){err("cp: cannot create regular file "+qa(f+'~')+': Permission denied');P.exec('rm -f '+tmp+' '+tmp+'h');return}
      P.exec('cp -p -- '+q+' '+sq(f+'~')+' && cat '+tmp+'h '+tmp+' > '+q+'; rm -f '+tmp+' '+tmp+'h');
    });
  })});
};

/* ---------- perl's h2xs: the skeleton of a module, the files -X writes (the XS files and ppport.h it writes without -X are not made here) ---------- */
var H2XS={"@DIST@/Changes": "Revision history for Perl extension @NAME@.\n\n0.01  @DATE@\n\t- original version; created by h2xs 1.23 with options\n\t\t@OPTS@\n\n", "@DIST@/MANIFEST": "Changes\nMakefile.PL\nMANIFEST\nREADME\nt/@DIST@.t\nlib/@PATH@.pm\n", "@DIST@/Makefile.PL": "use 5.040001;\nuse ExtUtils::MakeMaker;\n# See lib/ExtUtils/MakeMaker.pm for details of how to influence\n# the contents of the Makefile that is written.\nWriteMakefile(\n    NAME              => '@NAME@',\n    VERSION_FROM      => 'lib/@PATH@.pm', # finds $VERSION, requires EU::MM from perl >= 5.5\n    PREREQ_PM         => {}, # e.g., Module::Name => 1.1\n    ABSTRACT_FROM     => 'lib/@PATH@.pm', # retrieve abstract from module\n    AUTHOR            => '@USER@ <@MAIL@>',\n    #LICENSE           => 'perl',\n    #Value must be from legacy list of licenses here\n    #https://metacpan.org/pod/Module::Build::API\n);\n", "@DIST@/README": "@DIST@ version 0.01\n====================\n\nThe README is used to introduce the module and provide instructions on\nhow to install the module, any machine dependencies it may have (for\nexample C compilers and installed libraries) and any other information\nthat should be provided before the module is installed.\n\nA README file is required for CPAN modules since CPAN extracts the\nREADME file from a module distribution so that people browsing the\narchive can use it get an idea of the modules uses. It is usually a\ngood idea to provide version information here so that people can\ndecide whether fixes for the module are worth downloading.\n\nINSTALLATION\n\nTo install this module type the following:\n\n   perl Makefile.PL\n   make\n   make test\n   make install\n\nDEPENDENCIES\n\nThis module requires these other modules and libraries:\n\n  blah blah blah\n\nCOPYRIGHT AND LICENCE\n\nPut the correct copyright and licence information here.\n\nCopyright (C) @YEAR@ by @USER@\n\nThis library is free software; you can redistribute it and/or modify\nit under the same terms as Perl itself, either Perl version 5.40.1 or,\nat your option, any later version of Perl 5 you may have available.\n\n\n", "@DIST@/lib/@PATH@.pm": "package @NAME@;\n\nuse 5.040001;\nuse strict;\nuse warnings;\n\nrequire Exporter;\nuse AutoLoader qw(AUTOLOAD);\n\nour @ISA = qw(Exporter);\n\n# Items to export into callers namespace by default. Note: do not export\n# names by default without a very good reason. Use EXPORT_OK instead.\n# Do not simply export all your public functions/methods/constants.\n\n# This allows declaration\tuse @NAME@ ':all';\n# If you do not need this, moving things directly into @EXPORT or @EXPORT_OK\n# will save memory.\nour %EXPORT_TAGS = ( 'all' => [ qw(\n\t\n) ] );\n\nour @EXPORT_OK = ( @{ $EXPORT_TAGS{'all'} } );\n\nour @EXPORT = qw(\n\t\n);\n\nour $VERSION = '0.01';\n\n\n# Preloaded methods go here.\n\n# Autoload methods go after =cut, and are processed by the autosplit program.\n\n1;\n__END__\n# Below is stub documentation for your module. You'd better edit it!\n\n=head1 NAME\n\n@NAME@ - Perl extension for blah blah blah\n\n=head1 SYNOPSIS\n\n  use @NAME@;\n  blah blah blah\n\n=head1 DESCRIPTION\n\nStub documentation for @NAME@, created by h2xs. It looks like the\nauthor of the extension was negligent enough to leave the stub\nunedited.\n\nBlah blah blah.\n\n=head2 EXPORT\n\nNone by default.\n\n\n\n=head1 SEE ALSO\n\nMention other useful documentation such as the documentation of\nrelated modules or operating system documentation (such as man pages\nin UNIX), or any relevant external documentation such as RFCs or\nstandards.\n\nIf you have a mailing list set up for your module, mention it here.\n\nIf you have a web site set up for your module, mention it here.\n\n=head1 AUTHOR\n\n@USER@, E<lt>@MAIL@E<gt>\n\n=head1 COPYRIGHT AND LICENSE\n\nCopyright (C) @YEAR@ by @USER@\n\nThis library is free software; you can redistribute it and/or modify\nit under the same terms as Perl itself, either Perl version 5.40.1 or,\nat your option, any later version of Perl 5 you may have available.\n\n\n=cut\n", "@DIST@/t/@DIST@.t": "# Before 'make install' is performed this script should be runnable with\n# 'make test'. After 'make install' it should work as 'perl @DIST@.t'\n\n#########################\n\n# change 'tests => 1' to 'tests => last_test_to_print';\n\nuse strict;\nuse warnings;\n\nuse Test::More tests => 1;\nBEGIN { use_ok('@NAME@') };\n\n#########################\n\n# Insert your test code below, the Test::More module is use()ed here so read\n# its man page ( perldoc Test::More ) for help writing this test script.\n\n"},H2ORD=["@DIST@/lib/@PATH@.pm", "@DIST@/Makefile.PL", "@DIST@/README", "@DIST@/t/@DIST@.t", "@DIST@/Changes", "@DIST@/MANIFEST"];
var H2HELP=["h2xs [OPTIONS ... ] [headerfile [extra_libraries]]", "version: 1.23", "OPTIONS:", "    -A, --omit-autoload   Omit all autoloading facilities (implies -c).", "    -B, --beta-version    Use beta $VERSION of 0.00_01 (ignored if -v).", "    -C, --omit-changes    Omit creating the Changes file, add HISTORY heading", "                          to stub POD.", "    -F, --cpp-flags       Additional flags for C preprocessor/compile.", "    -M, --func-mask       Mask to select C functions/macros", "                          (default is select all).", "    -O, --overwrite-ok    Allow overwriting of a pre-existing extension directory.", "    -P, --omit-pod        Omit the stub POD section.", "    -X, --omit-XS         Omit the XS portion (implies both -c and -f).", "    -a, --gen-accessors   Generate get/set accessors for struct and union members", "                          (used with -x).", "    -b, --compat-version  Specify a perl version to be backwards compatible with.", "    -c, --omit-constant   Omit the constant() function and specialised AUTOLOAD", "                          from the XS file.", "    -d, --debugging       Turn on debugging messages.", "    -e, --omit-enums      Omit constants from enums in the constant() function.", "                          If a pattern is given, only the matching enums are", "                          ignored.", "    -f, --force           Force creation of the extension even if the C header", "                          does not exist.", "    -g, --global          Include code for safely storing static data in the .xs file.", "    -h, -?, --help        Display this help message.", "    -k, --omit-const-func Omit 'const' attribute on function arguments", "                          (used with -x).", "    -m, --gen-tied-var    Generate tied variables for access to declared", "                          variables.", "    -n, --name            Specify a name to use for the extension (recommended).", "    -o, --opaque-re       Regular expression for \"opaque\" types.", "    -p, --remove-prefix   Specify a prefix which should be removed from the", "                          Perl function names.", "    -s, --const-subs      Create subroutines for specified macros.", "    -t, --default-type    Default type for autoloaded constants (default is IV).", "        --use-new-tests   Use Test::More in backward compatible modules.", "        --use-old-tests   Use the module Test rather than Test::More.", "        --skip-exporter   Do not export symbols.", "        --skip-ppport     Do not use portability layer.", "        --skip-autoloader Do not use the module C<AutoLoader>.", "        --skip-strict     Do not use the pragma C<strict>.", "        --skip-warnings   Do not use the pragma C<warnings>.", "    -v, --version         Specify a version number for this extension.", "    -x, --autogen-xsubs   Autogenerate XSUBs using C::Scan.", "        --use-xsloader    Use XSLoader in backward compatible modules (ignored", "                          when used with -X).", "", "extra_libraries", "         are any libraries that might be needed for loading the", "         extension, e.g. -lm would try to link in the math library."];
F.h2xs=function(a){
  var name=null,X=false,opts=[],b=null;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-h'||x==='-?'||x==='--help'){H2HELP.forEach(function(l){err(l)});st(0);return} /* its usage goes to standard error */
    if(x==='-n'||x==='--name'){name=a[++i];opts.push('-n',name);continue}
    if(/^-n./.test(x)){name=x.slice(2);opts.push('-n',name);continue}
    if(x==='-b'||x==='--compat-version'){b=a[++i];opts.push('-b',b);continue}
    if(/^-[A-Za-z]+$/.test(x)){if(/X/.test(x))X=true;opts.push(x);continue}
    opts.push(x);
  }
  if(!b)['Defaulting to backwards compatibility with perl 5.40.1','If you intend this module to be compatible with earlier perl versions, please','specify a minimum perl version with the -b option.',''].forEach(function(l){err(l)}); /* perl's warn: standard error */
  if(!name){err('Must supply header file or module name');err('');H2HELP.forEach(function(l){err(l)});st(255);return}
  var dist=name.replace(/::/g,'-'),path=name.replace(/::/g,'/');
  if(P.find(dist)){err("Won't overwrite existing "+dist);st(2);return}
  var d=new Date(P.now()),stamp=P.days[d.getDay()].slice(0,3)+' '+P.months[d.getMonth()].slice(0,3)+' '+String(d.getDate()).padStart(2)+' '+[d.getHours(),d.getMinutes(),d.getSeconds()].map(function(v){return String(v).padStart(2,'0')}).join(':')+' '+d.getFullYear();
  var me=((P.colonRows('/etc/passwd').filter(function(r){return r[0]===P.st.user})[0]||[])[4]||'').split(',')[0]||P.st.user;
  function fill(t){return t.replace(/@NAME@/g,name).replace(/@DIST@/g,dist).replace(/@PATH@/g,path).replace(/@DATE@/g,stamp).replace(/@YEAR@/g,String(d.getFullYear())).replace(/@USER@/g,me).replace(/@MAIL@/g,P.st.user+'@').replace(/@OPTS@/g,opts.join(' '))}
  H2ORD.forEach(function(k){
    var p=fill(k);
    P.exec('mkdir -p '+sq(P.dirOf(p)));
    P.queue(function(){var t=fill(H2XS[k]),L=t.split('\n');if(t.slice(-1)==='\n')L.pop();else L.open=true;P.writeFile(p,L);P.typeLine('Writing '+p)});
  });
};

/* ---------- e2fsprogs 1.47's filefrag: how many extents a file is in. FIEMAP on the root's ext4 (the server's answers); tmpfs has
   neither FIEMAP nor, for the guest, FIBMAP (root only) ---------- */
function fsOf(abs){var M=(D.mounts?D.mounts():[]).map(function(l){return l.split(' ')}).filter(function(m){return abs===m[1]||abs.indexOf(m[1]==='/'?'/':m[1]+'/')===0}).sort(function(x,y){return y[1].length-x[1].length});return M[0]?M[0][2]:'ext4'}
F.filefrag=function(a,raw,w){
  var me=w&&w[0]||'filefrag',verb=false,files=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x.charAt(0)==='-'&&x.length>1){
      for(var j=1;j<x.length;j++){var c=x.charAt(j);
        if(c==='V'){P.typeLine('filefrag 1.47.2 (1-Jan-2025)');return}
        if(c==='v'||c==='e')verb=true;else if('BEksxX'.indexOf(c)>=0){}else if(c==='b'){break}
        else{err(me+": invalid option -- '"+c+"'");err('Usage: '+me+' [-b{blocksize}[KMG]] [-BeEksvxX] file ...');st(1);return}}
      continue}
    files.push(x);
  }
  if(!files.length){err('Usage: '+me+' [-b{blocksize}[KMG]] [-BeEksvxX] file ...');st(1);return}
  var rc=0;
  files.forEach(function(f){
    var n=P.find(f);
    if(!n){err('open: No such file or directory');rc=2;return}
    if(n.prot||!P.may(n,'r')){err('open: Permission denied');rc=2;return}
    var abs=P.norm(f),fs=fsOf(abs),sz=n.type==='d'?4096:P.fsize(n),blocks=Math.ceil(sz/4096);
    if(fs!=='ext4'&&fs!=='tmpfs'){P.typeLine(f+': FIBMAP/FIEMAP unsupported');rc=1;return}
    if(verb){P.typeLine('Filesystem type is: '+(fs==='ext4'?'ef53':'1021994'));P.typeLine('File size of '+f+' is '+sz+' ('+blocks+' block'+(blocks===1?'':'s')+' of 4096 bytes)')}
    if(fs==='tmpfs'){if(!blocks){P.typeLine(f+': 0 extents found');return}err(f+': FIBMAP requires root privileges');rc=1;return}
    if(verb&&blocks){var h=0;for(var k=0;k<abs.length;k++)h=(h*31+abs.charCodeAt(k))>>>0;var p0=20000+h%2000000; /* where its blocks lie on the disk */
      P.typeLine(' ext:     logical_offset:        physical_offset: length:   expected: flags:');
      P.typeLine('   0: '+String(0).padStart(8)+'..'+String(blocks-1).padStart(8)+': '+String(p0).padStart(10)+'..'+String(p0+blocks-1).padStart(10)+': '+String(blocks).padStart(6)+':             last,eof')}
    P.typeLine(f+': '+(blocks?'1 extent':'0 extents')+' found');
  });
  st(rc);
};

/* ---------- bzip2 1.0.8's bzip2recover (bzip2recover.c): each block of a .bz2 found by its 48-bit magic, written out as a .bz2 of its own ---------- */
F.bzip2recover=function(a,raw,w){
  var me=w&&w[0]||'bzip2recover';
  err('bzip2recover 1.0.8: extracts blocks from damaged .bz2 files.');
  if(a.length!==1){err(me+": usage is `"+me+" damaged_file_name'.");err('\trestrictions on size of recovered file: None');st(1);return}
  var f=a[0],n=P.unread(P.find(f));
  if(!n||n.prot||n.type==='d'){err(me+": can't read `"+f+"'");st(1);return}
  var u=bytesOf(n),N=u.length*8;
  function bit(i){return (u[i>>3]>>(7-(i&7)))&1}
  err(me+': searching for block boundaries ...');
  var bS=[0],bE=[],rS=[],rE=[],cur=0,hi=0,lo=0,br=0,i,b;
  for(i=0;;i++){
    b=i<N?bit(i):2;br++;
    if(b===2){if(br>=bS[cur]&&br-bS[cur]>=40){bE[cur]=br-1;if(cur>0)err('   block '+cur+' runs from '+bS[cur]+' to '+bE[cur]+' (incomplete)')}else cur--;break}
    hi=((hi<<1)|(lo>>>31))>>>0;lo=((lo<<1)|b)>>>0;
    if((hi&0xffff)===0x3141&&lo===0x59265359||(hi&0xffff)===0x1772&&lo===0x45385090){
      bE[cur]=br>49?br-49:0;
      if(cur>0&&bE[cur]-bS[cur]>=130){err('   block '+(rS.length+1)+' runs from '+bS[cur]+' to '+bE[cur]);rS.push(bS[cur]);rE.push(bE[cur])}
      cur++;bS[cur]=br;
    }
  }
  if(!rS.length){err(me+": sorry, I couldn't find any block boundaries.");st(1);return}
  err(me+': splitting into blocks');
  var wr=0,out=null,crc=0,dir=f.lastIndexOf('/')>=0?f.slice(0,f.lastIndexOf('/')+1):'',base=f.slice(dir.length);
  function W(){var o={b:[],n:0,acc:0};o.put=function(x){o.acc=(o.acc<<1)|x;if(++o.n===8){o.b.push(o.acc);o.acc=0;o.n=0}};o.byte=function(v){for(var k=7;k>=0;k--)o.put((v>>k)&1)};return o}
  for(i=0,br=0;i<N;i++){
    b=bit(i);hi=((hi<<1)|(lo>>>31))>>>0;lo=((lo<<1)|b)>>>0;
    if(br===47+rS[wr])crc=((hi<<16)|(lo>>>16))>>>0;
    if(out&&br>=rS[wr]&&br<=rE[wr])out.put(b);
    br++;
    if(br===rE[wr]+1){
      if(out){[0x17,0x72,0x45,0x38,0x50,0x90,crc>>>24,crc>>>16&255,crc>>>8&255,crc&255].forEach(out.byte);if(out.n){while(out.n)out.put(0)}
        if(!writeBytes(out.name,new Uint8Array(out.b))){err(me+": can't write `"+out.name+"'");st(1);return}out=null}
      if(wr>=rS.length)break;
      wr++;
    }else if(br===rS[wr]){
      var nm=dir+'rec'+String(wr+1).padStart(5,'0')+base;if(!/bz2$/.test(nm))nm+='.bz2';
      err('   writing block '+(wr+1)+" to `"+nm+"' ...");
      if(!canPut(nm)){err(me+": can't write `"+nm+"'");st(1);return}
      out=W();out.name=nm;[0x42,0x5a,0x68,0x39,0x31,0x41,0x59,0x26,0x53,0x59].forEach(out.byte);
    }
  }
  err(me+': finished');
};

/* ---------- man-db 2.13's accessdb: the manual's index, as it dumps it (the server's own index, progs-full-c4.js) ---------- */
F.accessdb=function(a,raw,w){
  var me=w&&w[0]||'accessdb',db=null;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-?'||x==='-h'||x==='--help'){say(['Usage: accessdb [OPTION...] [MAN DATABASE]','','  -d, --debug                emit debugging messages','  -?, --help                 give this help list',
      '      --usage                give a short usage message','  -V, --version              print program version','','The man database defaults to /var/cache/man/index.db.','','Report bugs to cjwatson@debian.org.']);return}
    if(x==='--usage'){P.typeLine('Usage: accessdb [-d?V] [--debug] [--help] [--usage] [--version] [MAN DATABASE]');return}
    if(x==='-V'||x==='--version'){P.typeLine('accessdb 2.13.1');return}
    if(x==='-d'||x==='--debug')continue;
    if(x.charAt(0)==='-'&&x!=='-'){err(me+(/^--/.test(x)?": unrecognized option '"+x+"'":": invalid option -- '"+x.charAt(1)+"'"));err("Try 'accessdb --help' or 'accessdb --usage' for more information.");st(1);return}
    db=x;
  }
  if(db!==null&&P.norm(db)!=='/var/cache/man/index.db'){err("accessdb: can't open "+db+' for reading: No such file or directory');st(2);return} /* the errno left from looking for it elsewhere, as on the server's terminal */
  P.queue(function(){if(!D.mandbDump)return P.load(['progs-full-c4.js'])});
  P.queue(function(){if(D.mandbDump)say(D.mandbDump.split('\n'))});
};

/* ---------- dpkg 1.22's dpkg-deb: a .deb is an ar archive of debian-binary, control.tar.xz and data.tar.xz; the tar and xz work is this
   machine's tar's ---------- */
var DDHELP=["Usage: dpkg-deb [<option>...] <command>", "", "Commands:", "  -b|--build <directory> [<deb>]   Build an archive.", "  -c|--contents <deb>              List contents.", "  -I|--info <deb> [<cfile>...]     Show info to stdout.", "  -W|--show <deb>                  Show information on package(s)", "  -f|--field <deb> [<cfield>...]   Show field(s) to stdout.", "  -e|--control <deb> [<directory>] Extract control info.", "  -x|--extract <deb> <directory>   Extract files.", "  -X|--vextract <deb> <directory>  Extract & list files.", "  -R|--raw-extract <deb> <directory>", "                                   Extract control info and files.", "  --ctrl-tarfile <deb>             Output control tarfile.", "  --fsys-tarfile <deb>             Output filesystem tarfile.", "", "  -?, --help                       Show this help message.", "      --version                    Show the version.", "", "<deb> is the filename of a Debian format archive.", "<cfile> is the name of an administrative file component.", "<cfield> is the name of a field in the main 'control' file.", "", "Options:", "  -v, --verbose                    Enable verbose output.", "  -D, --debug                      Enable debugging output.", "      --showformat=<format>        Use alternative format for --show.", "      --deb-format=<format>        Select archive format.", "                                     Allowed values: 0.939000, 2.0 (default).", "      --no-check                   Suppress all checks (build bad packages).", "      --nocheck                    Alias for --no-check.", "      --root-owner-group           Forces the owner and groups to root.", "      --threads-max=<threads>      Use at most <threads> with compressor.", "      --[no-]uniform-compression   Use the compression params on all members.", "  -Z, --compression=<compressor>   Set build compression type.", "                                     Allowed types: gzip, xz, zstd, none.", "  -z, --compression-level=<level>  Set build compression level.", "  -S, --compression-strategy=<name>", "                                   Set build compression strategy.", "                                     Allowed values: none; extreme (xz);", "                                     filtered, huffman, rle, fixed (gzip).", "", "Format syntax:", "  A format is a string that will be output for each package. The format", "  can include the standard escape sequences \\n (newline), \\r (carriage", "  return) or \\\\ (plain backslash). Package information can be included", "  by inserting variable references to package fields using the ${var[;width]}", "  syntax. Fields will be right-aligned unless the width is negative in which", "  case left alignment will be used.", "", "Use 'dpkg' to install and remove packages from your system, or", "'apt' or 'aptitude' for user-friendly package management. Packages", "unpacked using 'dpkg-deb --extract' will be incorrectly installed !"];
function ddTry(m){err('dpkg-deb: error: '+m);err('');err('Type dpkg-deb --help for help about manipulating *.deb files;');err('Type dpkg --help for help about installing and deinstalling packages.');st(2)}
function arRead(u){ /* the members of an ar archive: {name: bytes} in order, or null */
  var h='!<arch>\n';for(var i=0;i<8;i++)if(u[i]!==h.charCodeAt(i))return null;
  var M=[],p=8,td=new TextDecoder();
  while(p+60<=u.length){var hd=td.decode(u.subarray(p,p+60)),nm=hd.slice(0,16).trim().replace(/\/$/,''),sz=parseInt(hd.slice(48,58),10);p+=60;M.push({name:nm,data:u.slice(p,p+sz)});p+=sz+(sz&1)}
  return M;
}
function arMake(M,t){
  var parts=[new TextEncoder().encode('!<arch>\n')];
  M.forEach(function(m){var h=(m.name.padEnd(16)+String(t).padEnd(12)+'0'.padEnd(6)+'0'.padEnd(6)+'100644'.padEnd(8)+String(m.data.length).padEnd(10)+'`\n');parts.push(new TextEncoder().encode(h),m.data);if(m.data.length&1)parts.push(new Uint8Array([10]))});
  var n=parts.reduce(function(s,p){return s+p.length},0),o=new Uint8Array(n),k=0;parts.forEach(function(p){o.set(p,k);k+=p.length});return o;
}
function ctlFields(L){var F2={},last=null;L.forEach(function(l){var m=/^([A-Za-z][\w-]*):\s?(.*)$/.exec(l);if(m){F2[m[1]]=m[2];last=m[1]}else if(/^\s/.test(l)&&last)F2[last]+='\n'+l});return F2}
var DDN=0;
F['dpkg-deb']=function(a){
  var act=null,args=[],root=false;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-?'||x==='--help'){say(DDHELP);return}
    if(x==='--version'){say(["Debian 'dpkg-deb' package archive backend version 1.22.22 (amd64).",'This is free software; see the GNU General Public License version 2 or','later for copying conditions. There is NO warranty.']);return}
    if(x==='--root-owner-group'){root=true;continue}
    if(/^(-v|--verbose|-D|--debug|--no-check|--nocheck|--uniform-compression|--no-uniform-compression)$/.test(x)||/^--(showformat|deb-format|threads-max|compression|compression-level|compression-strategy)=/.test(x))continue;
    if(/^-[ZzS]./.test(x))continue;if(/^-[ZzS]$/.test(x)){i++;continue}
    var L={'-b':'build','--build':'build','-c':'contents','--contents':'contents','-I':'info','--info':'info','-W':'show','--show':'show','-f':'field','--field':'field',
      '-e':'control','--control':'control','-x':'extract','--extract':'extract','-X':'vextract','--vextract':'vextract','-R':'raw-extract','--raw-extract':'raw-extract','--ctrl-tarfile':'ctrl-tarfile','--fsys-tarfile':'fsys-tarfile'}[x];
    if(L){if(act){ddTry('conflicting actions -'+(act.charAt(0))+' ('+act+') and '+x);return}act=L;continue}
    if(x.charAt(0)==='-'&&x!=='-'){ddTry(/^--/.test(x)?'unknown option '+x:'unknown option -'+x.charAt(1));return}
    args.push(x);
  }
  if(!act){ddTry('need an action option');return}
  if(act==='build'){build(args);return}
  var one={contents:1,show:1,'ctrl-tarfile':1,'fsys-tarfile':1},two={extract:1,vextract:1,'raw-extract':1};
  if(!args.length){ddTry('--'+act+' '+(two[act]?'needs .deb filename and directory arguments':one[act]?'takes exactly one argument':'needs a .deb filename argument'));return}
  if(one[act]&&args.length>1){ddTry('--'+act+' takes exactly one argument');return}
  if(two[act]&&args.length<2){err('dpkg-deb: error: --'+act+' needs a target directory.');err('Perhaps you should be using dpkg --install ?');err('');err('Type dpkg-deb --help for help about manipulating *.deb files;');err('Type dpkg --help for help about installing and deinstalling packages.');st(2);return}
  var f=args[0],n=P.unread(P.find(f));
  if(!n||n.prot||n.type==='d'){err("dpkg-deb: error: failed to read archive '"+f+"': "+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));st(2);return}
  var M=arRead(bytesOf(n));
  if(!M||!M.length||M[0].name!=='debian-binary'){err("dpkg-deb: error: '"+f+"' is not a Debian format archive");st(2);return}
  var C=M.filter(function(m){return /^control\.tar/.test(m.name)})[0],Dt=M.filter(function(m){return /^data\.tar/.test(m.name)})[0];
  var t='/tmp/.dpkg-deb'+(++DDN),z=function(m){return /xz$/.test(m.name)?'J':/gz$/.test(m.name)?'z':/zst$/.test(m.name)?'--zstd ':''};
  writeBytes(t+'c',C.data);writeBytes(t+'d',Dt.data);
  function ctl(then){P.exec('mkdir -p '+t+'x && tar -C '+t+'x -x'+z(C)+'f '+t+'c');P.queue(function(){var d=P.find(t+'x');then(d);P.exec('rm -rf '+t+'x')})}
  function done(){P.exec('rm -f '+t+'c '+t+'d')}
  if(act==='contents'){P.exec('tar -tv'+z(Dt)+'f '+t+'d');done();return}
  if(act==='extract'||act==='vextract'){P.exec('mkdir -p '+sq(args[1])+' && tar -C '+sq(args[1])+' -x'+(act==='vextract'?'v':'')+z(Dt)+'f '+t+'d');done();return}
  if(act==='control'||act==='raw-extract'){var dir=act==='control'?(args[1]||'DEBIAN'):args[1]+'/DEBIAN';P.exec('mkdir -p '+sq(dir)+' && tar -C '+sq(dir)+' -x'+z(C)+'f '+t+'c');if(act==='raw-extract')P.exec('tar -C '+sq(args[1])+' -x'+z(Dt)+'f '+t+'d');done();return}
  ctl(function(d){
    var cf=d&&d.kids&&d.kids.control?P.text(d.kids.control):[],FF=ctlFields(cf);
    if(act==='show'){P.typeLine((FF.Package||'')+'\t'+(FF.Version||''));return}
    if(act==='field'){var want=args.slice(1);if(!want.length){say(cf);return}
      if(want.length===1){if(FF[want[0]]!==undefined)say(FF[want[0]].split('\n'))}else{var O=[];want.forEach(function(k){if(FF[k]!==undefined)O=O.concat((k+': '+FF[k]).split('\n'))});say(O)}return}
    if(act==='info'){
      if(args.length>1){args.slice(1).forEach(function(k){var m=d&&d.kids[k];if(!m){err("dpkg-deb: warning: '"+k+"' contains no control component '"+k+"'");return}say(P.text(m))});return}
      var O=[' new Debian package, version 2.0.',' size '+P.fsize(n)+' bytes: control archive='+C.data.length+' bytes.'];
      Object.keys(d.kids).sort().forEach(function(k){var m=d.kids[k],T=P.text(m),b=P.fsize(m);O.push(String(b).padStart(8)+' bytes,'+String(T.length).padStart(6)+' lines   '+(/x/.test(P.modeOf(m))?'*':' ')+'  '+k.padEnd(20).replace(/\s+$/,'')+(/x/.test(P.modeOf(m))&&T[0]&&/^#!/.test(T[0])?(' '.repeat(Math.max(1,21-k.length)))+T[0]:''))});
      cf.forEach(function(l){O.push(' '+l)});say(O);
    }
  });
  P.queue(done);
  function build(A){
    var dir=A[0];if(dir===undefined){ddTry('--build needs a <directory> argument');return}
    dir=dir.replace(/\/+$/,'')||'/';
    var cn=P.unread(P.find(dir+'/DEBIAN/control'));
    if(!cn||cn.prot){err("dpkg-deb: error: failed to open package info file '"+dir+"/DEBIAN/control' for reading: "+(cn?'Permission denied':'No such file or directory'));st(2);return}
    var L=P.text(cn),FF=ctlFields(L),near='parsing file '+"'"+dir+"/DEBIAN/control' near line "+(L.length+1)+" package '"+(FF.Package||'')+"':",warn=0;
    ['Description','Maintainer'].forEach(function(k){if(FF[k]===undefined){err('dpkg-deb: warning: '+near);err(" missing '"+k+"' field");warn++}});
    for(var k2=0,R=['Package','Version','Architecture'];k2<R.length;k2++)if(FF[R[k2]]===undefined){err('dpkg-deb: error: '+near);err(" missing '"+R[k2]+"' field");st(2);return}
    var out=A[1]!==undefined?A[1]:dir+'.deb',od=P.find(out);
    if(od&&od.type==='d')out=out.replace(/\/+$/,'')+'/'+FF.Package+'_'+FF.Version.replace(/^\d+:/,'')+'_'+FF.Architecture+'.deb';
    if(!root){err('dpkg-deb: warning: root directory '+dir+' has unusual owner or group '+(P.st.user==='root'?'0:0':'1001:1001'));err('dpkg-deb: hint: you might need to pass --root-owner-group, see <https://wiki.debian.org/Teams/Dpkg/RootlessBuilds> for further details');warn++}
    if(warn)err('dpkg-deb: warning: ignoring '+warn+' warning'+(warn>1?'s':'')+' about the control file(s)');
    P.typeLine("dpkg-deb: building package '"+FF.Package+"' in '"+out+"'.");
    var t2='/tmp/.dpkg-deb'+(++DDN);
    P.exec('tar -C '+sq(dir+'/DEBIAN')+' -cJf '+t2+'c . && tar -C '+sq(dir)+" --exclude=./DEBIAN --exclude=DEBIAN -cJf "+t2+'d .');
    P.queue(function(){
      var c=P.find(t2+'c'),d=P.find(t2+'d');if(!c||!d)return;
      var deb=arMake([{name:'debian-binary',data:new TextEncoder().encode('2.0\n')},{name:'control.tar.xz',data:bytesOf(c)},{name:'data.tar.xz',data:bytesOf(d)}],Math.floor(+new Date(P.now())/1000));
      if(!writeBytes(out,deb)){err("dpkg-deb: error: unable to create '"+out+"': Permission denied");P.status(2)}
      P.exec('rm -f '+t2+'c '+t2+'d');
    });
  }
};

/* ---------- less 668's lesskey (lesskey.c, lesskey_parse.c): a lesskey source file compiled into the binary file less reads ---------- */
var LK={"cmd": [["back-bracket", 36], ["back-line", 2], ["back-line-force", 30], ["back-screen", 3], ["back-scroll", 4], ["back-search", 5], ["back-window", 34], ["clear-mark", 62], ["clear-search", 70], ["debug", 8], ["digit", 6], ["display-flag", 7], ["display-option", 7], ["end", 16], ["end-scroll", 59], ["examine", 9], ["filter", 55], ["first-cmd", 10], ["firstcmd", 10], ["flush-repaint", 11], ["forw-bracket", 35], ["forw-forever", 50], ["forw-line", 12], ["forw-line-force", 29], ["forw-screen", 13], ["forw-screen-force", 40], ["forw-scroll", 14], ["forw-search", 15], ["forw-until-hilite", 56], ["forw-window", 33], ["goto-end", 16], ["goto-end-buffered", 57], ["goto-line", 17], ["goto-mark", 18], ["help", 19], ["index-file", 38], ["invalid", 102], ["left-scroll", 41], ["next-file", 20], ["next-tag", 53], ["no-scroll", 58], ["noaction", 101], ["osc8-forw-search", 71], ["osc8-back-search", 72], ["osc8-open", 73], ["percent", 21], ["pipe", 37], ["prev-file", 23], ["prev-tag", 54], ["pshell", 69], ["quit", 24], ["remove-file", 52], ["repaint", 25], ["repaint-flush", 11], ["repeat-search", 43], ["repeat-search-all", 44], ["reverse-search", 45], ["reverse-search-all", 46], ["right-scroll", 42], ["set-mark", 26], ["set-mark-bottom", 63], ["shell", 27], ["status", 28], ["toggle-flag", 47], ["toggle-option", 47], ["undo-hilite", 39], ["version", 31], ["visual", 32]], "ed": [["back-complete", 18], ["backspace", 1], ["delete", 8], ["down", 14], ["end", 10], ["expand", 15], ["forw-complete", 17], ["home", 9], ["insert", 7], ["invalid", 102], ["kill-line", 2], ["abort", 20], ["left", 4], ["literal", 19], ["right", 3], ["up", 13], ["word-backspace", 11], ["word-delete", 12], ["word-left", 5], ["word-right", 6]]};
F.lesskey=function(a){
  var out=null,inf=null,i=0;
  function usage(){err('usage: lesskey [-o output] [input]');st(1)}
  for(;i<a.length;i++){var x=a[i];
    if(x.charAt(0)!=='-'||x==='-')break;
    if(x==='--'){i++;break}
    if(/^--output/.test(x)){var r=x.slice(8);if(r!==''&&r.charAt(0)!=='='){usage();return}out=r.slice(1);if(!out){out=a[++i];if(out===undefined){usage();return}}continue}
    if(x==='--version'||x.charAt(1)==='V'){P.typeLine('lesskey  version 668');return}
    if(x.charAt(1)==='o'){out=x.slice(2)||a[++i];if(out===undefined){usage();return}continue}
    usage();return;
  }
  if(a.length-i>1){usage();return}
  inf=i<a.length?a[i]:(P.env.LESSKEYIN||P.st.home+'/.lesskey');
  var L=null;
  if(inf==='-')L=P.stdin()||[];
  else{var n=P.unread(P.find(inf));if(n&&!n.prot&&n.type!=='d')L=P.text(n)}
  if(L===null){err('-1 errors; no output produced');st(1);return}
  var T={c:[],e:[],v:[]},cur='c',errs=0,ln=0;
  function perr(m){err(inf+': line '+ln+': '+m);errs++}
  function tstr(s,p,xlate){ /* one character (or key) of a key or value string, from s at p: {b: its bytes, p: where it stops} */
    var c=s.charAt(p),K=[11,40,6,1,1,1];
    if(c==='\\'){var d=s.charAt(p+1);
      if(/[0-7]/.test(d)){var v=0,k=p+1,cnt=0;do{v=8*v+(+s.charAt(k));k++}while(/[0-7]/.test(s.charAt(k))&&++cnt<3);v&=255;return {b:xlate&&v===11?K:[v],p:k}}
      if(d==='b')return {b:[8],p:p+2};if(d==='e')return {b:[27],p:p+2};if(d==='n')return {b:[10],p:p+2};if(d==='r')return {b:[13],p:p+2};if(d==='t')return {b:[9],p:p+2};
      if(d==='k'&&xlate){var e=s.charAt(p+2),m={b:17,B:16,d:4,D:6,e:8,h:7,i:10,l:2,L:11,r:1,R:12,t:15,u:3,U:5,x:9,X:13,'1':14}[e];
        if(m===undefined){perr('invalid escape sequence "\\k'+e+'"');return {b:[],p:p+3}}return {b:[11,m,6,1,1,1],p:p+3}}
      var ch=s.charCodeAt(p+1);return {b:xlate&&ch===11?K:[ch],p:p+2};
    }
    if(c==='^'){var cc=s.charCodeAt(p+1)&31;return {b:xlate&&cc===11?K:[cc],p:p+2}}
    var ch2=s.charCodeAt(p);return {b:xlate&&ch2===11?K:[ch2],p:p+1};
  }
  L.forEach(function(line){
    ln++;
    if(/^#line-edit/.test(line)){cur='e';return}if(/^#command/.test(line)){cur='c';return}if(/^#env/.test(line)){cur='v';return}
    if(/^#stop/.test(line)){T[cur].push(0,103);return}
    if(/^#version/.test(line)){var vm=/^#version\s*(<=|>=|==|!=|[<>=!])\s*(\d*)/.exec(line);if(!vm||!vm[2]){perr(!vm?"invalid operator '"+(line.slice(8).trim().charAt(0))+"' in #version line":'non-numeric version number in #version line');return}
      var ver=+vm[2],op=vm[1],ok=op==='<'?668<ver:op==='>'?668>ver:op==='<='?668<=ver:op==='>='?668>=ver:op==='!='||op==='!'?668!==ver:668===ver;if(!ok)return;line=line.slice(vm[0].length)}
    var s=line.replace(/^[ \t]+/,''),k=0;
    for(;k<s.length;k++)if(s.charAt(k)==='#'&&(k===0||s.charAt(k-1)!=='\\'))break;
    s=s.slice(0,k);if(!s)return;
    var B=T[cur],p=0,r;
    if(cur==='v'){
      var eq=s.indexOf('=');
      if(eq>0&&s.charAt(eq-1)==='+'){B.pop();p=eq+1}
      else{do{r=tstr(s,p,false);B.push.apply(B,r.b);p=r.p}while(p<s.length&&!/[ \t=]/.test(s.charAt(p)));B.push(0);
        while(/[ \t]/.test(s.charAt(p)))p++;if(s.charAt(p++)!=='='){perr('missing = in variable definition');return}B.push(0x81)}
      while(/[ \t]/.test(s.charAt(p)))p++;
      while(p<s.length){r=tstr(s,p,false);B.push.apply(B,r.b);p=r.p}B.push(0);return;
    }
    do{r=tstr(s,p,true);B.push.apply(B,r.b);p=r.p}while(p<s.length&&!/[ \t]/.test(s.charAt(p)));
    B.push(0);
    while(/[ \t]/.test(s.charAt(p)))p++;
    if(p>=s.length){perr('missing action');return}
    var e2=p;while(e2<s.length&&!/[ \t]/.test(s.charAt(e2)))e2++;
    var name=s.slice(p,e2),act=(LK[cur==='c'?'cmd':'ed'].filter(function(x){return x[0]===name})[0]||[0,100])[1];
    if(act===100&&!LK[cur==='c'?'cmd':'ed'].some(function(x){return x[0]===name}))perr('unknown action: "'+name+'"');
    p=e2;while(/[ \t]/.test(s.charAt(p)))p++;
    if(p>=s.length){B.push(act&255);return}
    B.push((act|128)&255);while(p<s.length){r=tstr(s,p,false);B.push.apply(B,r.b);p=r.p}B.push(0);
  });
  if(errs){err(errs+' errors; no output produced');st(1);return}
  ['NOTE: lesskey is deprecated.','      It is no longer necessary to run lesskey,','      when using less version 582 and later.'].forEach(function(l){err(l)});
  if(out===null)out=P.env.LESSKEY||P.st.home+'/.less';
  function sec(ch,B){return [ch.charCodeAt(0),B.length%64,Math.floor(B.length/64)%64].concat(B)}
  var o=[0,77,43,71].concat(sec('c',T.c),sec('e',T.e),sec('v',T.v),[120,69,110,100]);
  if(!writeBytes(out,new Uint8Array(o))){err(out+': '+(P.find(P.dirOf(P.norm(out)))?'Permission denied':'No such file or directory'));st(1);return}
  st(0);
};

/* each program, as the server runs it: one in sbin is not found by its name alone where sbin is not in PATH */
Object.keys(F).forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||'';
  if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!D.inPath(n)){err(P.profile.notFound.replace('%s',w0));st(127);return}
  F[n](a,raw,w);
}})});
})(window.Phosphor);
