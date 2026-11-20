/* PHOSPHOR-9 terminal: machine "linux", GNU findutils 4.10 as Debian 13 has it: find and xargs.
   find: the starting points, then the expression (operators ( ) ! -not -a -and -o -or ,), its global options (-maxdepth -mindepth -depth
   -mount -xdev, and the warning when one comes after a test), tests (-name -iname -path -ipath -wholename -regex -iregex -regextype -type
   -xtype -size -empty -mtime -mmin -atime -amin -ctime -cmin -newer -anewer -cnewer -perm -user -group -uid -gid -nouser -nogroup
   -readable -writable -executable -links -inum -samefile -lname -ilname -fstype -true -false) and actions (-print -print0 -printf -fprint
   -fprint0 -fprintf -ls -fls -exec -execdir -ok -okdir -delete -prune -quit), with find's messages and exit status. A folder is read in
   the order this file system keeps its names (a real ext4 folder gives readdir's hash order, which no two machines share). This
   file system keeps one time for each file, so its access, change and modification times are the same.
   xargs: the items from the standard input (blanks, quotes and backslashes; -0, -d), the command run with as many as -n, -L, -s allow,
   or once for each line with -I, and -t -p -r -x -E -a, and its exit statuses (123, 124, 126, 127).
   Written for this terminal from findutils' documented behaviour; the help texts are findutils' (GNU GPL v3 or later).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
var FHELP=["Usage: find [-H] [-L] [-P] [-Olevel] [-D debugopts] [path...] [expression]", "", "Default path is the current directory; default expression is -print.", "Expression may consist of: operators, options, tests, and actions.", "", "Operators (decreasing precedence; -and is implicit where no others are given):", "      ( EXPR )   ! EXPR   -not EXPR   EXPR1 -a EXPR2   EXPR1 -and EXPR2", "      EXPR1 -o EXPR2   EXPR1 -or EXPR2   EXPR1 , EXPR2", "", "Positional options (always true):", "      -daystart -follow -nowarn -regextype -warn", "", "Normal options (always true, specified before other expressions):", "      -depth -files0-from FILE -maxdepth LEVELS -mindepth LEVELS", "      -mount -noleaf -xdev -ignore_readdir_race -noignore_readdir_race", "", "Tests (N can be +N or -N or N):", "      -amin N -anewer FILE -atime N -cmin N -cnewer FILE -context CONTEXT", "      -ctime N -empty -false -fstype TYPE -gid N -group NAME -ilname PATTERN", "      -iname PATTERN -inum N -iwholename PATTERN -iregex PATTERN", "      -links N -lname PATTERN -mmin N -mtime N -name PATTERN -newer FILE", "      -nouser -nogroup -path PATTERN -perm [-/]MODE -regex PATTERN", "      -readable -writable -executable", "      -wholename PATTERN -size N[bcwkMG] -true -type [bcdpflsD] -uid N", "      -used N -user NAME -xtype [bcdpfls]", "", "Actions:", "      -delete -print0 -printf FORMAT -fprintf FILE FORMAT -print ", "      -fprint0 FILE -fprint FILE -ls -fls FILE -prune -quit", "      -exec COMMAND ; -exec COMMAND {} + -ok COMMAND ;", "      -execdir COMMAND ; -execdir COMMAND {} + -okdir COMMAND ;", "", "Other common options:", "      --help                   display this help and exit", "      --version                output version information and exit", "", "Valid arguments for -D:", "exec, opt, rates, search, stat, time, tree, all, help", "Use '-D help' for a description of the options, or see find(1)", "", "Please see also the documentation at https://www.gnu.org/software/findutils/.", "You can report (and track progress on fixing) bugs in the \"find\"", "program via the GNU findutils bug-reporting page at", "https://savannah.gnu.org/bugs/?group=findutils or, if", "you have no web access, by sending email to <bug-findutils@gnu.org>."],XHELP=["Usage: xargs [OPTION]... COMMAND [INITIAL-ARGS]...", "Run COMMAND with arguments INITIAL-ARGS and more arguments read from input.", "", "Mandatory and optional arguments to long options are also", "mandatory or optional for the corresponding short option.", "  -0, --null                   items are separated by a null, not whitespace;", "                                 disables quote and backslash processing and", "                                 logical EOF processing", "  -a, --arg-file=FILE          read arguments from FILE, not standard input", "  -d, --delimiter=CHARACTER    items in input stream are separated by CHARACTER,", "                                 not by whitespace; disables quote and backslash", "                                 processing and logical EOF processing", "  -E END                       set logical EOF string; if END occurs as a line", "                                 of input, the rest of the input is ignored", "                                 (ignored if -0 or -d was specified)", "  -e, --eof[=END]              equivalent to -E END if END is specified;", "                                 otherwise, there is no end-of-file string", "  -I R                         same as --replace=R", "  -i, --replace[=R]            replace R in INITIAL-ARGS with names read", "                                 from standard input, split at newlines;", "                                 if R is unspecified, assume {}", "  -L, --max-lines=MAX-LINES    use at most MAX-LINES non-blank input lines per", "                                 command line", "  -l[MAX-LINES]                similar to -L but defaults to at most one non-", "                                 blank input line if MAX-LINES is not specified", "  -n, --max-args=MAX-ARGS      use at most MAX-ARGS arguments per command line", "  -o, --open-tty               Reopen stdin as /dev/tty in the child process", "                                 before executing the command; useful to run an", "                                 interactive application.", "  -P, --max-procs=MAX-PROCS    run at most MAX-PROCS processes at a time", "  -p, --interactive            prompt before running commands", "      --process-slot-var=VAR   set environment variable VAR in child processes", "  -r, --no-run-if-empty        if there are no arguments, then do not run COMMAND;", "                                 if this option is not given, COMMAND will be", "                                 run at least once", "  -s, --max-chars=MAX-CHARS    limit length of command line to MAX-CHARS", "      --show-limits            show limits on command-line length", "  -t, --verbose                print commands before executing them", "  -x, --exit                   exit if the size (see -s) is exceeded", "      --help                   display this help and exit", "      --version                output version information and exit", "", "Please see also the documentation at https://www.gnu.org/software/findutils/.", "You can report (and track progress on fixing) bugs in the \"xargs\"", "program via the GNU findutils bug-reporting page at", "https://savannah.gnu.org/bugs/?group=findutils or, if", "you have no web access, by sending email to <bug-findutils@gnu.org>."];
function lq(x){return '\u2018'+x+'\u2019'}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'],WEEKDAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function p2(n){return String(n).padStart(2,'0')}
function linkOf(abs,n){if(n&&n.type==='s')return n.sym;if(P.has(D.links,abs))return D.links[abs];return null} /* a symbolic link: the visitor's, or one of the system's (/bin) */
function group(n){return n.group||(n.owner==='root'||n.owner==='bin'?'root':n.owner)}
function pwRow(u){return P.colonRows('/etc/passwd').filter(function(r){return r[0]===u})[0]}
function grRow(g){return P.colonRows('/etc/group').filter(function(r){return r[0]===g})[0]}
function fsType(abs){var m=/^\/(proc|sys|dev|run|tmp)(\/|$)/.exec(abs);return m?{proc:'proc',sys:'sysfs',dev:'devtmpfs',run:'tmpfs',tmp:'tmpfs'}[m[1]]:'ext4'}
function fsKey(abs){var m=/^\/(proc|sys|dev|run|tmp|boot\/efi)(\/|$)/.exec(abs);return m?m[1]:'/'}
function fnmatchRe(p,flags){ /* fnmatch(3) without FNM_PERIOD: * and ? match a leading dot, and a slash; \x is x */
  var o='';
  for(var i=0;i<p.length;i++){
    var c=p.charAt(i);
    if(c==='*'){o+='[\\s\\S]*';continue}
    if(c==='?'){o+='[\\s\\S]';continue}
    if(c==='\\'&&i+1<p.length){o+=p.charAt(++i).replace(/[\\^$.*+?()[\]{}|\/-]/g,'\\$&');continue}
    if(c==='['){
      var j=i+1,neg=false,s='';
      if(p.charAt(j)==='!'||p.charAt(j)==='^'){neg=true;j++}
      var first=true,ok=false;
      for(;j<p.length;j++,first=false){
        var d=p.charAt(j);
        if(d===']'&&!first){ok=true;break}
        var m=/^\[:(\w+):\]/.exec(p.slice(j));
        if(m){s+={alpha:'a-zA-Z',digit:'0-9',alnum:'0-9A-Za-z',upper:'A-Z',lower:'a-z',space:'\\s',blank:' \\t',punct:'!-\\/:-@\\[-`{-~',print:' -~',graph:'!-~',cntrl:'\\x00-\\x1f',xdigit:'0-9A-Fa-f'}[m[1]]||'';j+=m[0].length-1;continue}
        if(d==='\\'&&j+1<p.length)d=p.charAt(++j);
        s+=d==='-'&&!first&&p.charAt(j+1)!==']'?'-':d.replace(/[\\\]\[^-]/g,'\\$&');
      }
      if(ok){o+='['+(neg?'^':'')+s+']';i=j;continue}
      o+='\\[';continue;
    }
    o+=c.replace(/[\\^$.*+?()[\]{}|\/]/g,'\\$&');
  }
  return new RegExp('^'+o+'$',flags||'');
}
function typeOf(n){if(!n)return 'N';if(n.type==='d')return 'd';if(n.type==='s')return 'l';var c=D.modeOf(n).charAt(0);return c==='-'?'f':c}
function quoteLs(s){return s.replace(/[\\ \t\n'"`$&*?(){}[\]|;<>!#~]/g,function(c){return c==='\n'?'\\n':c==='\t'?'\\t':'\\'+c})}
function lsDate(d){var now=P.now(),old=now-d>15552e6||d-now>36e5;return MON[d.getMonth()]+' '+String(d.getDate()).padStart(2)+' '+(old?' '+d.getFullYear():p2(d.getHours())+':'+p2(d.getMinutes()))}
function strf(c,d){ /* one letter of -printf's %Ak %Ck %Tk */
  var z=-d.getTimezoneOffset(),az=Math.abs(z),F='.0000000000',H=d.getHours(),epoch=Math.floor(d.getTime()/1000);
  switch(c){
    case '@':return epoch+F;
    case 'H':return p2(H);case 'I':return p2(H%12||12);case 'k':return String(H).padStart(2);case 'l':return String(H%12||12).padStart(2);
    case 'M':return p2(d.getMinutes());case 'p':return H<12?'AM':'PM';case 'r':return p2(H%12||12)+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+' '+(H<12?'AM':'PM');
    case 'S':return p2(d.getSeconds())+F;case 'T':return p2(H)+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+F;
    case '+':return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'+'+p2(H)+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+F;
    case 'X':return p2(H)+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+F;
    case 'Z':return P.tz()||'UTC';case 'z':return (z<0?'-':'+')+p2(Math.floor(az/60))+p2(az%60);
    case 'a':return DAY[d.getDay()];case 'A':return WEEKDAY[d.getDay()];case 'b':case 'h':return MON[d.getMonth()];case 'B':return MONTH[d.getMonth()];
    case 'c':return DAY[d.getDay()]+' '+MON[d.getMonth()]+' '+String(d.getDate()).padStart(2)+' '+p2(H)+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+' '+d.getFullYear();
    case 'D':case 'x':return p2(d.getMonth()+1)+'/'+p2(d.getDate())+'/'+p2(d.getFullYear()%100);
    case 'd':return p2(d.getDate());case 'e':return String(d.getDate()).padStart(2);case 'F':return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
    case 'j':return String(Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(d.getFullYear(),0,1))/864e5)+1).padStart(3,'0');
    case 'm':return p2(d.getMonth()+1);case 'w':return String(d.getDay());case 'y':return p2(d.getFullYear()%100);case 'Y':return String(d.getFullYear());
    case 's':return String(epoch);
  }
  return null;
}
function ctimeF(d){return DAY[d.getDay()]+' '+MON[d.getMonth()]+' '+String(d.getDate()).padStart(2)+' '+p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+'.0000000000 '+d.getFullYear()}
function modeBits(m){ /* a mode string as its number */
  var v=0;for(var i=1;i<10;i++)if(!/[-ST]/.test(m.charAt(i)))v|=1<<(9-i);
  if(/[sS]/.test(m.charAt(3)))v|=2048;if(/[sS]/.test(m.charAt(6)))v|=1024;if(/[tT]/.test(m.charAt(9)))v|=512;return v;
}
function parseMode(s){ /* -perm's MODE: octal, or symbolic as chmod's, from nothing; null if bad */
  if(/^[0-7]+$/.test(s))return parseInt(s,8)&4095;
  var v=0,ok=true;
  s.split(',').forEach(function(cl){
    var m=/^([ugoa]*)([-+=])([rwxXst]*)$/.exec(cl);if(!m){ok=false;return}
    var who=m[1]||'a',bits=0,mask=0;
    if(/[ua]/.test(who))mask|=2496;if(/[ga]/.test(who))mask|=1080;if(/[oa]/.test(who))mask|=519;
    m[3].split('').forEach(function(c){bits|={r:292,w:146,x:73,X:73,s:3072,t:512}[c]});
    bits&=mask|(m[3].indexOf('t')>=0?512:0);
    if(m[2]==='-')v&=~bits;else if(m[2]==='=')v=(v&~mask)|bits;else v|=bits;
  });
  return ok?v:null;
}
function shQ(w){return P.shQuote(w)}
function lookup(c){ /* can a program of this name be run: a file in PATH, or a path to one */
  if(c.indexOf('/')>=0){var n=P.find(c,true,true);return !!n&&n.type!=='d'}
  if(P.builtin&&P.builtin(c)&&!P.has(P.paths,c))return false;
  return P.has(P.paths,c)||(P.has(P.cmds,c)&&!(P.builtin&&P.builtin(c)));
}

/* ---------- output: stdout and stderr in the order they come, written out before a command runs and as the work goes on ---------- */
function outbuf(){
  var EV=[];
  return {
    out:function(t){if(!t)return;var l=EV[EV.length-1];if(l&&l.o!==undefined)l.o+=t;else EV.push({o:t})},
    err:function(t){EV.push({e:t})},
    flush:function(){
      EV.forEach(function(x){if(x.e!==undefined){D.err(x.e);return}var R=x.o.split('\n');if(R[R.length-1]==='')R.pop();else R.open=true;P.say(R)});
      EV=[];
    }
  };
}
/* run a generator: what it yields is {exec: line} (run it as a child process and give back its status), {ask: prompt} (a line from the
   terminal), or anything else (a chance for the page to breathe); done(): when it is over */
function pump(it,O,done){
  function go(v){
    for(var budget=3000;budget-->0;){
      var r=it.next(v);v=undefined;
      if(r.done){O.flush();done();return}
      var y=r.value;
      if(y&&y.exec){
        O.flush();var back=P.keep();
        P.exec(y.exec);
        P.queue(function(){var s=P.statusNow();back();go(s)});
        return;
      }
      if(y&&y.ask!==undefined){ /* a question: answered from the standard input when it is a pipe (find -ok), else at the keyboard */
        var I=y.tty?null:P.stdin();
        if(I){O.flush();P.typeLine(y.ask,'err',null,{open:true});var ans=I.length?I.shift():'';P.queue(function(){go(ans)});return}
        O.flush();P.ask(y.ask,function(l){go(l===null?'':l)});return;
      }
    }
    O.flush();
    P.queue(function(){return new Promise(function(r){setTimeout(r,0)})});
    P.queue(function(){go()});
  }
  go();
}

/* ---------------------------------------------------------------- find ---------------------------------------------------------------- */
function find(W){
  var O=outbuf(),status=0,follow='P',i=0,warn=!P.stdin(),FILES={};
  function bad(m){O.err('find: '+m);O.flush();P.queue(function(){P.status(1)});return null}
  for(;i<W.length;i++){
    var w=W[i];
    if(w==='-H'||w==='-L'||w==='-P'){follow=w.charAt(1);continue}
    if(w==='-D'){i++;continue}
    if(/^-O\d*$/.test(w))continue;
    if(w==='--'){i++;break}
    break;
  }
  if(W[i]==='--help'){P.say(FHELP);return}
  if(W[i]==='--version'){P.versionOf('find',['--version']);return}
  var starts=[];
  for(;i<W.length;i++){var w=W[i];if(w.charAt(0)==='-'&&w!=='-'||w==='('||w==='!')break;starts.push(w)}
  var T=W.slice(i),ti=0;
  /* ---------- the expression ---------- */
  var G={maxdepth:Infinity,mindepth:0,depth:false,xdev:false,regextype:'emacs',daystart:false},action=false,seenTest=null,delAll=false,needRe=false;
  function Fail(m){this.m=m}
  function fail(m){throw new Fail(m)}
  function arg(name){if(ti>=T.length)fail('missing argument to `'+name+'\'');return T[ti++]}
  function num(name,s,neg){ /* N, +N or -N: [compare, number] */
    var m=/^([+-]?)(\d+)$/.exec(s);if(!m)fail(neg||'invalid argument `'+s+'\' to `'+name+'\'');
    return [m[1],+m[2]];
  }
  function cmp(c,v,n){return c==='+'?v>n:c==='-'?v<n:v===n}
  function global(name){if(seenTest&&warn)O.err('find: warning: you have specified the global option '+name+' after the argument '+seenTest+', but global options are not positional, i.e., '+name+' affects tests specified before it as well as those specified after it.  Please specify global options before other arguments.')}
  function file(name){ /* -newer FILE and the like: the file's own times, a link followed as -L says */
    var f=arg(name),n=P.find(f,true,true,follow==='P');
    if(!n)fail(lq(f)+': '+(P.shut(f)?'Permission denied':'No such file or directory'));
    return n;
  }
  function out(name){
    var f=arg(name);
    if(f==='/dev/stdout')return {put:O.out};
    if(f==='/dev/stderr')return {put:function(t){t.split('\n').forEach(function(l,k,A){if(k<A.length-1||l)O.err(l)})}};
    if(!FILES[f]){
      var ex=P.find(f,true,true);
      if(ex&&ex.type==='d'||!P.writeFile(f,[]))fail(lq(f)+': '+(ex&&ex.type==='d'?'Is a directory':!P.find(P.dirOf(P.norm(f)),true,true)?'No such file or directory':'Permission denied'));
      var b={buf:'',name:f};b.put=function(t){b.buf+=t};FILES[f]=b;
    }
    return FILES[f];
  }
  function printf(fmt){ /* -printf's format: parts, each a string or a function of the file */
    var parts=[],lit='',warned={};
    function flushLit(){if(lit){parts.push(lit);lit=''}}
    for(var k=0;k<fmt.length;k++){
      var c=fmt.charAt(k);
      if(c==='\\'){
        var d=fmt.charAt(k+1),m;
        if(k+1>=fmt.length){lit+='\\';continue}
        k++;
        if(/[0-7]/.test(d)){m=/^[0-7]{1,3}/.exec(fmt.slice(k));lit+=String.fromCharCode(parseInt(m[0],8));k+=m[0].length-1;continue}
        var e={a:'\x07',b:'\b',f:'\f',n:'\n',r:'\r',t:'\t',v:'\v','\\':'\\'}[d];
        if(e!==undefined){lit+=e;continue}
        if(d==='c'){flushLit();parts.push({stop:true});continue}
        if(!warned['\\'+d]){O.err('find: warning: unrecognized escape `\\'+d+'\'');warned['\\'+d]=1}
        lit+='\\'+d;continue;
      }
      if(c!=='%'){lit+=c;continue}
      var m2=/^%([-+ #0]*)(\d*)(?:\.(\d+))?([a-zA-Z%@]?)/.exec(fmt.slice(k));
      if(!m2[4]||k+m2[0].length>fmt.length){fail('error: % at end of format string')}
      var L=m2[4],flags=m2[1],width=m2[2],prec=m2[3];
      k+=m2[0].length-1;
      if(L==='%'){lit+='%';continue}
      if(/[ACT]/.test(L)){
        var tc=fmt.charAt(k+1);k++;
        if(!tc)fail('error: % at end of format string');
        if(strf(tc,new Date())===null){if(!warned[L+tc]){O.err('find: warning: unrecognized time format directive `%'+L+tc+'\'');warned[L+tc]=1}lit+='%'+L+tc;continue}
        flushLit();parts.push({t:tc,f:flags,w:width,p:prec});continue;
      }
      if('abcdDfFgGhHikmMnlpPsStuUyYZ'.indexOf(L)<0){if(!warned[L]){O.err('find: warning: unrecognized format directive `%'+L+'\'');warned[L]=1}lit+='%'+L;continue}
      flushLit();parts.push({d:L,f:flags,w:width,p:prec});
    }
    flushLit();
    return parts;
  }
  var PRIM={
    name:function(n){var p=arg(n);if(p.indexOf('/')>=0&&warn&&!/\/$/.test(p))O.err('find: warning: \''+n+'\' matches against basenames only, but the given pattern contains a directory separator (\'/\'), thus the expression will evaluate to false all the time.  Did you mean \'-wholename\'?');var re=fnmatchRe(p,n==='-iname'?'i':'');return function(e){return re.test(e.base)}},
    path:function(n){var re=fnmatchRe(arg(n),/^-i/.test(n)?'i':'');return function(e){return re.test(e.path)}},
    lname:function(n){var re=fnmatchRe(arg(n),n==='-ilname'?'i':'');return function(e){var l=e.follow?null:e.link;return l!==null&&re.test(l)}},
    regex:function(n){var s=arg(n),ty=G.regextype,ic=n==='-iregex';needRe=true;var re=null;return function(e){
      if(!re){var r;try{r=D.posixRe(s,ty)}catch(x){throw new Fail('Invalid regular expression')}re=new RegExp('^(?:'+r.src+')$','s'+(ic?'i':''))}
      return re.test(e.path)}},
    type:function(n){var s=arg(n),L=s.split(',');if(!s||L.some(function(c){return !/^[bcdpflsD]$/.test(c)}))fail('Unknown argument to '+n+': '+s);
      return n==='-xtype'?function(e){var t=e.follow?(e.link!==null?'l':e.type):e.link!==null?(function(x){return x?typeOf(x):'l'})(P.find(e.abs,true,true)):e.type;return L.indexOf(t)>=0}:function(e){return L.indexOf(e.type)>=0}},
    size:function(n){var s=arg(n),m=/^([+-]?)(\d+)([bcwkMG]?)$/.exec(s);if(!m){var mm=/^[+-]?\d+(.)/.exec(s);fail(mm?'invalid -size type `'+mm[1]+'\'':'invalid argument `'+s+'\' to `-size\'')}
      var u={b:512,c:1,w:2,k:1024,M:1048576,G:1073741824}[m[3]||'b'];return function(e){return cmp(m[1],Math.ceil(e.size/u),+m[2])}},
    empty:function(){return function(e){return e.type==='d'?!Object.keys(e.n.kids).length:e.type==='f'&&e.size===0}},
    time:function(n){var c=num(n,arg(n)),min=/min$/.test(n);return function(e){var d=(P.now()-e.date)/1000;if(G.daystart){var t=P.now();d=(new Date(t.getFullYear(),t.getMonth(),t.getDate()+1)-e.date)/1000}var v=min?Math.ceil(d/60):Math.floor(d/86400);return cmp(c[0],v,c[1])}},
    newer:function(n){var f=file(n);return function(e){return e.date>f.date}},
    perm:function(n){var s=arg(n),k=s.charAt(0)==='-'||s.charAt(0)==='/'?s.charAt(0):'',v=parseMode(k?s.slice(1):s);if(v===null)fail('invalid mode '+lq(s));
      return function(e){var m=e.bits&4095;return k==='-'?(m&v)===v:k==='/'?v===0||(m&v)!==0:m===v}},
    user:function(n){var s=arg(n),r=pwRow(s),u=r?+r[2]:/^\d+$/.test(s)?+s:null;if(u===null)fail('invalid user name or UID argument to -user: '+lq(s));return function(e){return e.uid===u}},
    group:function(n){var s=arg(n),r=grRow(s),g=r?+r[2]:/^\d+$/.test(s)?+s:null;if(g===null)fail('invalid group name or GID argument to -group: '+lq(s));return function(e){return e.gid===g}},
    uid:function(n){var c=num(n,arg(n));return function(e){return cmp(c[0],e.uid,c[1])}},
    gid:function(n){var c=num(n,arg(n));return function(e){return cmp(c[0],e.gid,c[1])}},
    nouser:function(){return function(e){return !pwRow(e.owner)}},
    nogroup:function(){return function(e){return !grRow(e.group)}},
    readable:function(){return function(e){return !e.n.prot&&P.may(e.n,'r')}},
    writable:function(){return function(e){return !e.n.prot&&P.may(e.n,'w')&&!(P.isImmutable&&P.isImmutable(e.n))}},
    executable:function(){return function(e){return !e.n.prot&&P.may(e.n,'x')}},
    links:function(n){var s=arg(n);if(!/^[+-]?\d+$/.test(s))fail('non-numeric argument to -links: '+lq(s));var c=num(n,s);return function(e){return cmp(c[0],e.nlink,c[1])}},
    inum:function(n){var s=arg(n);if(!/^[+-]?\d+$/.test(s))fail('non-numeric argument to -inum: '+lq(s));var c=num(n,s);return function(e){return cmp(c[0],e.ino,c[1])}},
    samefile:function(n){var f=file(n);return function(e){return e.n===f}},
    fstype:function(n){var t=arg(n);return function(e){return fsType(e.abs)===t}},
    t:function(){return function(){return true}},
    f:function(){return function(){return false}}
  };
  var TESTS={'-name':'name','-iname':'name','-path':'path','-ipath':'path','-wholename':'path','-iwholename':'path','-lname':'lname','-ilname':'lname','-regex':'regex','-iregex':'regex',
    '-type':'type','-xtype':'type','-size':'size','-empty':'empty','-mtime':'time','-atime':'time','-ctime':'time','-mmin':'time','-amin':'time','-cmin':'time','-used':'t',
    '-newer':'newer','-anewer':'newer','-cnewer':'newer','-perm':'perm','-user':'user','-group':'group','-uid':'uid','-gid':'gid','-nouser':'nouser','-nogroup':'nogroup',
    '-readable':'readable','-writable':'writable','-executable':'executable','-links':'links','-inum':'inum','-samefile':'samefile','-fstype':'fstype','-true':'t','-false':'f','-context':'t'};
  function primary(){
    var w=T[ti++],f;
    if(P.has(TESTS,w)){
      if(!seenTest)seenTest=w;
      if(w==='-used'||w==='-context')arg(w);
      return {f:PRIM[TESTS[w]](w)};
    }
    switch(w){
      case '-maxdepth':case '-mindepth':
        global(w);var v=arg(w);if(!/^\d+$/.test(v))fail('Expected a positive decimal integer argument to '+w+', but got '+lq(v));G[w.slice(1)]=+v;return {f:PRIM.t()};
      case '-depth':case '-d':global(w);if(w==='-d'&&warn)O.err('find: warning: the -d option is deprecated; please use -depth instead, because the latter is a POSIX-compliant feature.');G.depth=true;return {f:PRIM.t()};
      case '-mount':case '-xdev':global(w);G.xdev=true;return {f:PRIM.t()};
      case '-noleaf':case '-ignore_readdir_race':case '-noignore_readdir_race':global(w);return {f:PRIM.t()};
      case '-warn':warn=true;return {f:PRIM.t()};
      case '-nowarn':warn=false;return {f:PRIM.t()};
      case '-daystart':G.daystart=true;return {f:PRIM.t()};
      case '-follow':follow='L';return {f:PRIM.t()};
      case '-regextype':
        var rt=arg(w),RT={'findutils-default':'emacs',emacs:'emacs',ed:false,'gnu-awk':true,grep:false,'posix-awk':true,awk:true,'posix-basic':false,'posix-egrep':true,egrep:true,'posix-extended':true,'posix-minimal-basic':false,sed:false};
        if(!P.has(RT,rt))fail('Unknown regular expression type '+lq(rt)+'; valid types are '+['findutils-default','ed','emacs','gnu-awk','grep','posix-awk','awk','posix-basic','posix-egrep','egrep','posix-extended','posix-minimal-basic','sed'].map(lq).join(', ')+'.');
        G.regextype=RT[rt];return {f:PRIM.t()};
      case '-print':action=true;return {f:function(e){O.out(e.path+'\n');return true}};
      case '-print0':action=true;return {f:function(e){O.out(e.path+'\0');return true}};
      case '-fprint':case '-fprint0':action=true;var fo=out(w);return {f:function(e){fo.put(e.path+(w==='-fprint0'?'\0':'\n'));return true}};
      case '-printf':case '-fprintf':
        action=true;var po=w==='-fprintf'?out(w):{put:O.out},parts=printf(arg(w));
        return {f:function(e){var s='';for(var k=0;k<parts.length;k++){var x=parts[k];if(typeof x==='string')s+=x;else if(x.stop)break;else s+=fmtOne(x,e)}po.put(s);return true}};
      case '-ls':case '-fls':action=true;var lo=w==='-fls'?out(w):{put:O.out};return {f:function(e){lo.put(lsLine(e)+'\n');return true}};
      case '-prune':return {f:function(e){e.prune=true;return true}};
      case '-quit':action=true;return {f:function(){QUIT=true;return true}}; /* find stops there: nothing after it is done */
      case '-delete':action=true;G.depth=true;delAll=true;return {f:function(e){return del(e)}};
      case '-exec':case '-execdir':case '-ok':case '-okdir':{
        action=true;var cmdw=[],plus=false;
        while(ti<T.length&&T[ti]!==';'&&!(T[ti]==='+'&&cmdw.length&&cmdw[cmdw.length-1]==='{}')){cmdw.push(T[ti++])}
        if(ti>=T.length||!cmdw.length)fail('missing argument to `'+w+'\'');
        plus=T[ti]==='+';ti++;
        if(plus&&/^-ok/.test(w))fail('missing argument to `'+w+'\'');
        var dir=/dir$/.test(w),ok=/^-ok/.test(w);
        if(plus){var bag={w:cmdw.slice(0,-1),dir:dir,items:[]};BAGS.push(bag);return {f:function(e){bag.items.push(dir?'./'+e.base:e.path);return true}}}
        return {g:function*(e){
          var words=cmdw.map(function(x){return x.split('{}').join(dir?'./'+e.base:e.path)});
          if(ok){var a=yield {ask:'< '+words[0]+' ... '+e.path+' > ? '};if(!/^[yY]/.test(a))return false}
          if(!lookup(words[0])){O.err('find: '+lq(words[0])+': No such file or directory');return false}
          var line=words.map(shQ).join(' ');
          if(dir)line='cd '+shQ(e.dir)+' && '+line;
          var st=yield {exec:line};
          return st===0;
        }};
      }
    }
    if(w.charAt(0)==='-'&&w.length>1)fail('unknown predicate `'+w+'\'');
    fail('paths must precede expression: `'+w+'\'');
  }
  var BAGS=[];
  function unary(){
    if(ti>=T.length)return null;
    var w=T[ti];
    if(w==='!'||w==='-not'){ti++;var x=unary();if(!x)fail('expected an expression after \''+w+'\'');return {not:x}}
    if(w==='('){
      ti++;
      if(T[ti]===')')fail('invalid expression; empty parentheses are not allowed.');
      var x2=expr();
      if(T[ti]!==')')fail('invalid expression; expected to find a \')\' but didn\'t see one. Perhaps you need an extra predicate after \'(\'');
      ti++;return x2;
    }
    if(w===')')fail('invalid expression; you have too many \')\'');
    if(w==='-o'||w==='-or'||w==='-a'||w==='-and'||w===',')fail('invalid expression; you have used a binary operator \''+w+'\' with nothing before it.');
    return primary();
  }
  function and(){
    var l=unary();if(!l)return null;
    while(ti<T.length){
      var w=T[ti];
      if(w==='-o'||w==='-or'||w===','||w===')')break;
      if(w==='-a'||w==='-and'){ti++;var r=unary();if(!r)fail('expected an expression after \''+w+'\'');l={and:[l,r]};continue}
      var r2=unary();if(!r2)break;l={and:[l,r2]};
    }
    return l;
  }
  function or(){
    var l=and();if(!l)return null;
    while(T[ti]==='-o'||T[ti]==='-or'){var w=T[ti++],r=and();if(!r)fail('expected an expression after \''+w+'\'');l={or:[l,r]}}
    return l;
  }
  function expr(){
    var l=or();if(!l)return null;
    while(T[ti]===','){ti++;var r=or();if(!r)fail('expected an expression after \',\'');l={comma:[l,r]}}
    return l;
  }
  var X;
  try{
    X=expr();
    if(ti<T.length){if(T[ti]===')')fail('invalid expression; you have too many \')\'');fail('unexpected extra predicate \''+T[ti]+'\'')}
  }catch(e){if(!(e instanceof Fail))throw e;return bad(e.m)}
  var PRINT={f:function(e){O.out(e.path+'\n');return true}};
  X=!X?PRINT:action?X:{and:[X,PRINT]};
  if(!starts.length)starts=['.'];
  if(needRe&&!D.posixRe){P.queue(function(){return P.load(['sed.js'])});P.queue(begin)}else begin();
  function begin(){pump(run(),O,finish)}

  function* ev(x,e){
    if(QUIT)return false;
    if(x.f)return x.f(e);
    if(x.g)return yield* x.g(e);
    if(x.not)return !(yield* ev(x.not,e));
    if(x.and)return (yield* ev(x.and[0],e))&&(yield* ev(x.and[1],e));
    if(x.or)return (yield* ev(x.or[0],e))||(yield* ev(x.or[1],e));
    if(x.comma){yield* ev(x.comma[0],e);return yield* ev(x.comma[1],e)}
    return true;
  }
  function entry(path,abs,depth,startPath,lFollow){ /* what lstat (or stat, following) finds at abs; null if nothing */
    var n=P.find(abs,true,true,true),link=null,fol=false;
    if(!n)return null;
    link=abs==='/'?null:linkOf(abs,n);
    if(link!==null&&n.type==='s'&&lFollow){var t=P.find(abs,true,true);if(t){n=t;fol=true}}
    else if(link!==null&&lFollow)fol=true;
    var isLink=link!==null&&!fol,m=isLink?'lrwxrwxrwx':D.modeOf(n),own=isLink&&n.type!=='s'?'root':n.owner,grp=isLink&&n.type!=='s'?'root':group(n),pw=pwRow(own),gr=grRow(grp);
    var e={path:path,abs:abs,n:n,link:link,follow:fol,depth:depth,start:startPath,type:isLink?'l':typeOf(n),mode:m,bits:modeBits(m),owner:own,group:grp,
      uid:pw?+pw[2]:0,gid:gr?+gr[2]:pw?+pw[3]:0,date:n.date||P.now(),ino:P.ino(abs)};
    e.size=isLink?link.length:n.type==='d'?4096:n.dev?0:P.fsize(n);
    e.nlink=n.type==='d'&&!isLink?2+Object.keys(n.kids).filter(function(k){return n.kids[k].type==='d'}).length:1;
    var b=path.replace(/\/+$/,'');e.base=b===''?'/':b.slice(b.lastIndexOf('/')+1);
    e.dir=b.lastIndexOf('/')>0?b.slice(0,b.lastIndexOf('/')):b.lastIndexOf('/')===0?'/':'.';
    return e;
  }
  var QUIT=false;
  function* visit(e,anc){
    yield 0;
    var isDir=e.type==='d',kids=null;
    if(!G.depth&&e.depth>=G.mindepth){yield* ev(X,e);if(QUIT)return}
    if(isDir&&e.depth<G.maxdepth&&!(e.prune&&!G.depth)){
      if(e.n.prot||!P.may(e.n,'r')){
        if(G.depth&&e.depth>=G.mindepth){}
        O.err('find: '+lq(e.path)+': Permission denied');status=1;
      }
      else if(anc.indexOf(e.n)>=0&&e.follow){O.err('find: File system loop detected; '+lq(e.path)+' is part of the same file system loop as '+lq(e.start)+'.');status=1}
      else if(!(G.xdev&&e.depth>0&&fsKey(e.abs)!==fsKey(e.start0))){
        kids=Object.keys(e.n.kids);
        for(var k=0;k<kids.length&&!QUIT;k++){
          var name=kids[k],p=(/\/$/.test(e.path)?e.path:e.path+'/')+name,a=(e.abs==='/'?'':e.abs)+'/'+name;
          if(!P.has(e.n.kids,name))continue;
          var c=entry(p,a,e.depth+1,e.start,follow==='L');
          if(!c)continue;
          c.start0=e.start0;
          yield* visit(c,anc.concat([e.n]));
        }
      }
    }
    if(QUIT)return;
    if(G.depth&&e.depth>=G.mindepth)yield* ev(X,e);
  }
  function* run(){
    for(var k=0;k<starts.length&&!QUIT;k++){
      var s=starts[k];
      if(s===''){O.err('find: \'\': No such file or directory');status=1;continue}
      var e=entry(s,P.norm(s),0,s,follow!=='P'||/\/$/.test(s)); /* a name with a slash after it is looked up through a link */
      if(!e){O.err('find: '+lq(s)+': '+(P.shut(s)?'Permission denied':/\/$/.test(s)&&P.find(s.replace(/\/+$/,''),true,true)?'Not a directory':'No such file or directory'));status=1;continue}
      e.start0=e.abs;
      if(/\/$/.test(s)&&e.type!=='d'){O.err('find: '+lq(s)+': Not a directory');status=1;continue}
      yield* visit(e,[]);
    }
    for(var b=0;b<BAGS.length;b++){
      var g=BAGS[b];
      if(!g.items.length)continue;
      if(!lookup(g.w[0])){O.err('find: '+lq(g.w[0])+': No such file or directory');status=1;continue}
      var st=yield {exec:g.w.concat(g.items).map(shQ).join(' ')};
      if(st!==0)status=1;
    }
  }
  function del(e){
    if(e.depth===0&&e.path==='.')return true;
    var parent=P.find(P.dirOf(e.abs),true,true);
    if(e.type==='d'&&Object.keys(e.n.kids).length){O.err('find: cannot delete '+lq(e.path)+': Directory not empty');status=1;return false}
    if(!parent||!P.mayPut(parent)||parent.prot){O.err('find: cannot delete '+lq(e.path)+': Permission denied');status=1;return false}
    if(P.isImmutable&&(P.isImmutable(e.n)||P.isImmutable(parent))){O.err('find: cannot delete '+lq(e.path)+': Operation not permitted');status=1;return false}
    P.unlink(e.abs);return true;
  }
  function lsLine(e){
    var kb=e.type==='l'||e.n.dev?0:Math.ceil(e.size/4096)*4;
    return String(e.ino).padStart(9)+' '+String(kb).padStart(6)+' '+e.mode+' '+String(e.nlink).padStart(3)+' '+e.owner.padEnd(8)+' '+e.group.padEnd(8)+' '+String(e.size).padStart(8)+' '+lsDate(e.date)+' '+quoteLs(e.path)+(e.type==='l'?' -> '+quoteLs(e.link):'');
  }
  function fmtOne(x,e){
    var v;
    if(x.t){v=strf(x.t,e.date)}
    else switch(x.d){
      case 'a':case 'c':case 't':v=ctimeF(e.date);break;
      case 'b':v=String(e.type==='l'||e.n.dev?0:Math.ceil(e.size/4096)*8);break;
      case 'k':v=String(e.type==='l'||e.n.dev?0:Math.ceil(e.size/4096)*4);break;
      case 'd':v=String(e.depth);break;
      case 'D':v=fsKey(e.abs)==='/'?'65025':'0';break;
      case 'f':v=e.base;break;
      case 'F':v=fsType(e.abs);break;
      case 'g':v=e.group;break;case 'G':v=String(e.gid);break;
      case 'h':var b=e.path.replace(/\/+$/,''),j=b.lastIndexOf('/');v=j<0?'.':b.slice(0,j);break;
      case 'H':v=e.start;break;
      case 'i':v=String(e.ino);break;
      case 'l':v=e.type==='l'?e.link:'';break;
      case 'm':v=(e.bits&4095).toString(8);break;
      case 'M':v=e.mode;break;
      case 'n':v=String(e.nlink);break;
      case 'p':v=e.path;break;
      case 'P':v=e.path===e.start?'':e.path.slice(e.start.length).replace(/^\//,'');break;
      case 's':v=String(e.size);break;
      case 'S':v='1';break;
      case 'u':v=e.owner;break;case 'U':v=String(e.uid);break;
      case 'y':v=e.type;break;
      case 'Y':v=e.type==='l'?typeOf(P.find(e.abs,true,true)):e.type;break;
      case 'Z':v='?';break;
    }
    if(x.p!==undefined&&!/[mdsiknbUGD]/.test(x.d||''))v=v.slice(0,+x.p);
    if(x.w){var wd=+x.w;v=x.f.indexOf('-')>=0?v.padEnd(wd):v.padStart(wd,x.f.indexOf('0')>=0&&/^\d+$/.test(v)?'0':' ')}
    return v;
  }
  function finish(){
    Object.keys(FILES).forEach(function(k){var b=FILES[k],R=b.buf===''?[]:b.buf.split('\n');if(R.length&&R[R.length-1]==='')R.pop();else if(R.length)R.open=true;P.writeFile(k,R)});
    O.flush();
    var st=status;P.queue(function(){P.status(st)});
  }
}

/* ---------------------------------------------------------------- xargs ---------------------------------------------------------------- */
function xargs(W){
  var O=outbuf(),o={n:null,L:null,I:null,s:131072,t:false,p:false,r:false,x:false,z:false,d:null,a:null,E:null};
  var LONG=[['null','0'],['arg-file=','a'],['delimiter=','d'],['eof?','e'],['replace?','i'],['max-lines?','l'],['max-args=','n'],['open-tty','o'],['max-procs=','P'],
    ['interactive','p'],['process-slot-var=',''],['no-run-if-empty','r'],['max-chars=','s'],['show-limits','S'],['verbose','t'],['exit','x'],['help','H'],['version','V']];
  function usage(m){D.err('xargs: '+m);D.err('Try \'xargs --help\' for more information.');P.queue(function(){P.status(1)})}
  var k=0,show=false;
  function opt(c,v){
    switch(c){
      case '0':o.z=true;break;
      case 'a':o.a=v;break;
      case 'd':
        var d=v;if(v.length>1){var e={'\\n':'\n','\\t':'\t','\\0':'\0','\\\\':'\\','\\a':'\x07','\\b':'\b','\\f':'\f','\\r':'\r','\\v':'\v'}[v];if(e!==undefined)d=e;else if(/^\\x[0-9a-fA-F]{1,2}$/.test(v))d=String.fromCharCode(parseInt(v.slice(2),16));else if(/^\\[0-7]{1,3}$/.test(v))d=String.fromCharCode(parseInt(v.slice(1),8));else{D.err('xargs: invalid input delimiter specification '+v+': the delimiter must be either a single character or an escape sequence starting with \\.');P.queue(function(){P.status(1)});return false}}
        o.d=d;break;
      case 'E':o.E=v;break;
      case 'e':o.E=v||null;break;
      case 'I':o.I=v;o.L=1;o.n=null;o.x=true;break;
      case 'i':o.I=v||'{}';o.L=1;o.n=null;o.x=true;break;
      case 'L':case 'l':
        var lv=v===undefined||v===''?(c==='l'?'1':v):v;
        if(!/^\d+$/.test(lv)||+lv<1){D.err(/^\d+$/.test(lv)?'xargs: value '+lv+' for -'+c+' option should be >= 1':'xargs: invalid number "'+lv+'" for -'+c+' option');D.err('Try \'xargs --help\' for more information.');P.queue(function(){P.status(1)});return false}
        o.L=+lv;o.n=null;o.I=null;break;
      case 'n':
        if(!/^\d+$/.test(v)||+v<1){D.err(/^\d+$/.test(v)?'xargs: value '+v+' for -n option should be >= 1':'xargs: invalid number "'+v+'" for -n option');D.err('Try \'xargs --help\' for more information.');P.queue(function(){P.status(1)});return false}
        o.n=+v;if(o.L!==null&&!o.I)o.L=null;break;
      case 's':if(/^\d+$/.test(v)&&+v<1){D.err('xargs: value '+v+' for -s option should be >= 1');D.err('xargs: cannot fit single argument within argument list size limit');P.queue(function(){P.status(1)});return false}if(!/^\d+$/.test(v)){D.err('xargs: invalid number "'+v+'" for -s option');D.err('Try \'xargs --help\' for more information.');P.queue(function(){P.status(1)});return false}o.s=Math.min(+v,131072);break;
      case 'p':o.p=true;o.t=true;break;
      case 't':o.t=true;break;
      case 'r':o.r=true;break;
      case 'x':o.x=true;break;
      case 'S':show=true;break;
      case 'H':P.say(XHELP);return false;
      case 'V':P.versionOf('xargs',['--version']);return false;
    }
  }
  for(;k<W.length;k++){
    var w=W[k],m;
    if(w==='--'){k++;break}
    if(w.charAt(0)!=='-'||w==='-')break;
    if((m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(w))){
      var L=LONG.filter(function(l){return l[0].replace(/[=?]$/,'').indexOf(m[1])===0}),ex=L.filter(function(l){return l[0].replace(/[=?]$/,'')===m[1]});
      if(ex.length)L=ex;
      if(L.length!==1){usage(L.length?'option \''+w+'\' is ambiguous':'unrecognized option \''+w+'\'');return}
      var nm=L[0][0],v=m[2];
      if(/=$/.test(nm)&&v===undefined){v=W[++k];if(v===undefined){usage('option \'--'+nm.slice(0,-1)+'\' requires an argument');return}}
      else if(!/[=?]$/.test(nm)&&v!==undefined){usage('option \'--'+nm+'\' doesn\'t allow an argument');return}
      if(opt(L[0][1],v)===false)return;
      continue;
    }
    for(var j=1;j<w.length;j++){
      var c=w.charAt(j);
      if('0prtxo'.indexOf(c)>=0){opt(c);continue}
      if('eil'.indexOf(c)>=0){if(opt(c,w.slice(j+1))===false)return;break}
      if('adEILnPs'.indexOf(c)>=0){var a=j+1<w.length?w.slice(j+1):W[++k];if(a===undefined){usage('option requires an argument -- \''+c+'\'');return}if(c!=='P'&&opt(c,a)===false)return;break}
      usage('invalid option -- \''+c+'\'');return;
    }
  }
  var cmd=W.slice(k);if(!cmd.length)cmd=['echo'];
  if(show){D.err('Your environment variables take up '+P.envRows().join('\n').length+' bytes');D.err('POSIX upper limit on argument length (this system): 2091432');D.err('POSIX smallest allowable upper limit on argument length (all systems): 4096');D.err('Maximum length of command we could actually use: '+(2091432-P.envRows().join('\n').length));D.err('Size of command buffer we are actually using: 131072');D.err('Maximum parallelism (--max-procs must be no greater): 2147483647');D.err('');}
  if(o.a){var an=P.unread(P.find(o.a,true,true));if(!an||an.type==='d'||an.prot){D.err('xargs: Cannot open input file '+lq(o.a)+': '+(an&&an.type==='d'?'Is a directory':!an&&!P.shut(o.a)?'No such file or directory':'Permission denied'));P.queue(function(){P.status(1)});return}go(P.text(an))}
  else P.input([],go);
  function go(IN){
    var text=IN.join('\n')+(IN.open||!IN.length?'':'\n'),items=[],lines=[],bad=null;
    /* the items: each with the number of the input line it ends */
    if(o.z||o.d!==null){
      var dl=o.z?'\0':o.d,parts=text.split(dl);if(parts[parts.length-1]==='')parts.pop();
      parts.forEach(function(p,ix){items.push({w:p,line:ix})});
    }
    else if(o.I!==null){
      text.split('\n').forEach(function(l,ix,A){if(ix===A.length-1&&l==='')return;var s=l.replace(/^[ \t]+/,'');if(o.E!==null&&s===o.E){A.length=0;return}if(s==='')return;items.push({w:unq(s),line:ix,raw:s})});
    }
    else{
      var cur=null,q=null,lineNo=0,stop=false;
      for(var x=0;x<text.length&&!stop;x++){
        var ch=text.charAt(x);
        if(q){if(ch===q){q=null;continue}if(ch==='\n'){bad=q==='\''?'single':'double';break}cur+=ch;continue}
        if(ch==='\n'&&x>0&&/[ \t]/.test(text.charAt(x-1))&&o.L!==null){continue} /* -L: a line ending in a blank goes on in the next */
        if(ch==='\\'){x++;if(x<text.length){cur=(cur||'')+text.charAt(x)}continue}
        if(ch==='\''||ch==='"'){q=ch;cur=cur||'';continue}
        if(ch===' '||ch==='\t'||ch==='\n'){
          if(cur!==null){if(o.E!==null&&cur===o.E){stop=true;break}items.push({w:cur,line:lineNo,cont:ch!=='\n'});cur=null}
          if(ch==='\n')lineNo++;
          continue;
        }
        cur=(cur||'')+ch;
      }
      if(q&&!bad)bad=q==='\''?'single':'double';
      if(cur!==null&&!stop&&!bad){if(!(o.E!==null&&cur===o.E))items.push({w:cur,line:lineNo})}
    }
    function unq(s){return s}
    /* the command lines */
    var runs=[];
    if(o.I!==null){items.forEach(function(it){runs.push(cmd.map(function(a){return a.split(o.I).join(it.w)}))})}
    else{
      var base=cmd.join(' ').length+1,cur2=[],len=base,curLines=0,lastLine=-1;
      for(var y=0;y<items.length;y++){
        var it=items[y];
        if(base+it.w.length+1>o.s){if(o.x||true){bad='toolong';break}}
        var newLine=it.line!==lastLine;
        if(cur2.length&&(len+it.w.length+1>o.s||o.n!==null&&cur2.length>=o.n||o.L!==null&&newLine&&curLines>=o.L)){runs.push(cmd.concat(cur2));cur2=[];len=base;curLines=0}
        if(newLine){curLines++;lastLine=it.line}
        cur2.push(it.w);len+=it.w.length+1;
      }
      if(cur2.length)runs.push(cmd.concat(cur2));
      if(!runs.length&&!o.r&&bad!=='toolong')runs.push(cmd.slice());
    }
    var st=0;
    if(bad==='single'||bad==='double'){O.err('xargs: unmatched '+bad+' quote; by default quotes are special to xargs unless you use the -0 option');st=1}
    function* run(){
      for(var r=0;r<runs.length;r++){
        var R=runs[r];
        if(o.t&&!o.p)O.err(R.join(' '));
        if(o.p){var ans=yield {ask:R.join(' ')+' ?...',tty:true};if(!/^[yY]/.test(ans))continue}
        if(!lookup(R[0])){O.err('xargs: '+R[0]+': No such file or directory');st=127;return}
        var s=yield {exec:R.map(shQ).join(' ')+' </dev/null'};
        if(s===255){O.err('xargs: '+R[0]+': exited with status 255; aborting');st=124;return}
        if(s===126||s===127){st=s;return}
        if(s>=128){st=125;return}
        if(s!==0)st=123;
      }
      if(bad==='toolong'){O.err('xargs: argument line too long');st=1}
    }
    pump(run(),O,function(){O.flush();P.queue(function(){P.status(st)})});
  }
}
P.command({names:['find'],noHelpFlag:true,run:function(a,raw,w){find(w.slice(1))}});
P.command({names:['xargs'],noHelpFlag:true,run:function(a,raw,w){xargs(w.slice(1))}});
})(window.Phosphor);
