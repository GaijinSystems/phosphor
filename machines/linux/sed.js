/* PHOSPHOR-9 terminal: machine "linux", GNU sed 4.9 as Debian 13 has it: the script compiled first (each -e and -f in turn, else the
   first operand), its error messages with the expression and character (or file and line) they were found at, then each line of the
   input through it: every command (s y a i c d D n N p P h H g G x b t T : = l q Q r R w W z F { } !), every kind of address
   (N, $, /re/ and \cREc with I and M, first~step, addr,+N, addr,~N, 0,/re/), -n -e -f -E -r -s -i -z -l -u --posix --sandbox.
   Its regular expressions are POSIX's, basic or extended with GNU's additions, turned into JavaScript's; where POSIX takes the
   longest of several alternatives and JavaScript the first (a|ab), this matches the first. The e command and s///e run a shell
   command as popen() does (sh -c, its output read back through a file in /tmp that goes again; its errors to the terminal). Written for this terminal from GNU sed's documented
   behaviour; its help text is GNU sed's (GNU GPL v3 or later). Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
var HELP=["Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...","","  -n, --quiet, --silent","                 suppress automatic printing of pattern space","      --debug","                 annotate program execution","  -e script, --expression=script","                 add the script to the commands to be executed","  -f script-file, --file=script-file","                 add the contents of script-file to the commands to be executed","  --follow-symlinks","                 follow symlinks when processing in place","  -i[SUFFIX], --in-place[=SUFFIX]","                 edit files in place (makes backup if SUFFIX supplied)","  -l N, --line-length=N","                 specify the desired line-wrap length for the `l' command","  --posix","                 disable all GNU extensions.","  -E, -r, --regexp-extended","                 use extended regular expressions in the script","                 (for portability use POSIX -E).","  -s, --separate","                 consider files as separate rather than as a single,","                 continuous long stream.","      --sandbox","                 operate in sandbox mode (disable e/r/w commands).","  -u, --unbuffered","                 load minimal amounts of data from the input files and flush","                 the output buffers more often","  -z, --null-data","                 separate lines by NUL characters","      --help     display this help and exit","      --version  output version information and exit","","If no -e, --expression, -f, or --file option is given, then the first","non-option argument is taken as the sed script to interpret.  All","remaining arguments are names of input files; if no input files are","specified, then the standard input is read.","","GNU sed home page: <https://www.gnu.org/software/sed/>.","General help using GNU software: <https://www.gnu.org/gethelp/>.","E-mail bug reports to: <bug-sed@gnu.org>."];

/* ---------- POSIX regular expressions, basic (ere false) or extended, with GNU's additions, as a JavaScript RegExp source.
   Throws the message regcomp gives. ---------- */
var CLASSES={alpha:'a-zA-Z',digit:'0-9',alnum:'0-9A-Za-z',upper:'A-Z',lower:'a-z',space:' \\t\\n\\v\\f\\r',blank:' \\t',
  punct:'!-\\/:-@\\[-`{-~',print:' -~',graph:'!-~',cntrl:'\\x00-\\x1f\\x7f',xdigit:'0-9A-Fa-f'};
function jsChar(c){return /[\\^$.*+?()[\]{}|\/-]/.test(c)?'\\'+c:c==='\n'?'\\n':c==='\t'?'\\t':c}
function numEsc(s,i){ /* \dNNN \oNNN \xHH \cX \n \t ...: [char, chars used after the backslash] or null */
  var c=s.charAt(i),m;
  if(c==='d'&&(m=/^[0-9]{1,3}/.exec(s.slice(i+1))))return [String.fromCharCode(parseInt(m[0],10)&255),1+m[0].length];
  if(c==='o'&&(m=/^[0-7]{1,3}/.exec(s.slice(i+1))))return [String.fromCharCode(parseInt(m[0],8)&255),1+m[0].length];
  if(c==='x'&&(m=/^[0-9a-fA-F]{1,2}/.exec(s.slice(i+1))))return [String.fromCharCode(parseInt(m[0],16)),1+m[0].length];
  if(c==='c'&&i+1<s.length)return [String.fromCharCode(s.charAt(i+1).toUpperCase().charCodeAt(0)^64),2];
  var e={a:'\x07',f:'\f',n:'\n',r:'\r',t:'\t',v:'\v'}[c];
  return e!==undefined?[e,1]:null;
}
function bracket(s,i){ /* s[i] is '[': [JS class, index after it] */
  var j=i+1,neg=false,o='',first=true;
  if(s.charAt(j)==='^'){neg=true;j++}
  for(;;){
    if(j>=s.length)throw 'Unmatched [, [^, [:, [., or [=';
    var c=s.charAt(j);
    if(c===']'&&!first){j++;break}
    first=false;
    if(c==='['&&/[:=.]/.test(s.charAt(j+1))){
      var t=s.charAt(j+1),e=s.indexOf(t+']',j+2);
      if(e<0)throw 'Unmatched [, [^, [:, [., or [=';
      var nm=s.slice(j+2,e);
      if(t===':'){if(!CLASSES[nm])throw 'Invalid character class name';o+=CLASSES[nm]}
      else o+=nm.split('').map(jsChar).join('');
      j=e+2;continue;
    }
    if(c==='\\'){var ne=numEsc(s,j+1);if(ne&&/[ntfvra]/.test(s.charAt(j+1))){o+=jsChar(ne[0]);j+=1+ne[1];continue}o+='\\\\';j++;continue} /* \n and \t are the characters; any other backslash is itself */
    if(c==='-'&&o&&s.charAt(j+1)!==']'){o+='-';j++;continue}
    o+=jsChar(c);j++;
  }
  return ['['+(neg?'^':'')+o+']',j];
}
function posixRe(s,ere){ /* ere: true, false (basic), or 'emacs' (find's default: \( \) \| as basic, + and ? unescaped, no intervals) */
  var em=ere==='emacs';if(em)ere=false;
  var o='',i=0,n=s.length,groups=0,open=[],closed=0,atom=-1,quant=false,start=true;
  function lit(t){atom=o.length;o+=t;quant=false;start=false}
  function assertion(t){o+=t;atom=-1;quant=false;start=false}
  function q(t){
    if(atom<0){if(!ere&&t==='*'){lit('\\*');return}throw 'Invalid preceding regular expression'}
    if(quant)throw 'Invalid preceding regular expression'; /* a** and a\{2\}*: glibc's regcomp refuses a repeat of a repeat */
    o+=t;quant=true;
  }
  function interval(close){ /* after { or \{: m, m,n, ,n or m, up to } or \} */
    var m=/^(\d*)(,(\d*))?/.exec(s.slice(i)),j=i+m[0].length;
    if(s.slice(j,j+close.length)!==close){if(s.indexOf(close,j)<0)throw 'Unmatched \\{';throw 'Invalid content of \\{\\}'}
    if(m[1]===''&&!m[2])throw 'Invalid content of \\{\\}';
    var lo=m[1]===''?0:+m[1],hi=m[2]?(m[3]===''?'':+m[3]):lo;
    if(hi!==''&&hi<lo)throw 'Invalid content of \\{\\}';
    if(lo>32767||hi>32767)throw 'Regular expression too big';
    i=j+close.length;
    q('{'+lo+(m[2]?','+hi:'')+'}');
  }
  while(i<n){
    var c=s.charAt(i);
    if(c==='\\'){
      if(i+1>=n)throw 'Trailing backslash';
      var d=s.charAt(i+1);i+=2;
      if(!ere&&d==='('){open.push(o.length);groups++;o+='(';atom=-1;quant=false;start=true;continue}
      if(!ere&&d===')'){if(!open.length)throw 'Unmatched ) or \\)';atom=open.pop();o+=')';closed++;quant=false;start=false;continue}
      if(em&&(d==='{'||d==='}'||d==='+'||d==='?')){lit(jsChar(d));continue}
      if(!ere&&d==='{'){if(atom<0)throw 'Invalid preceding regular expression';interval('\\}');continue}
      if(!ere&&d==='|'){o+='|';atom=-1;quant=false;start=true;continue}
      if(!ere&&(d==='+'||d==='?')){if(atom<0){lit('\\'+d);continue}q(d);continue}
      if(/[1-9]/.test(d)){if(+d>closed)throw 'Invalid back reference';lit('\\'+d+'(?:)');continue}
      if(/[wWsS]/.test(d)){lit('\\'+d);continue}
      if(d==='b'||d==='B'){assertion('\\'+d);continue}
      if(d==='<'){assertion('\\b(?=\\w)');continue}
      if(d==='>'){assertion('\\b(?<=\\w)');continue}
      if(d==='`'){assertion('(?<![\\s\\S])');continue}
      if(d==="'"){assertion('(?![\\s\\S])');continue}
      var ne=numEsc(s,i-1);
      if(ne){lit(jsChar(ne[0]));i+=ne[1]-1;continue}
      lit(jsChar(d));continue;
    }
    if(c==='['){var b=bracket(s,i);lit(b[0]);i=b[1];continue}
    i++;
    if(c==='*'){if(atom<0){if(ere&&!start)throw 'Invalid preceding regular expression';lit('\\*');continue}q('*');continue}
    if(c==='^'){if(ere||start){o+='^';atom=-1;quant=false;continue}lit('\\^');continue}
    if(c==='$'){
      if(ere||i>=n||s.slice(i,i+2)==='\\)'||s.slice(i,i+2)==='\\|'){assertion('$');continue}
      lit('\\$');continue;
    }
    if(ere){
      if(c==='('){open.push(o.length);groups++;o+='(';atom=-1;quant=false;start=true;continue}
      if(c===')'){if(!open.length)throw 'Unmatched ) or \\)';atom=open.pop();o+=')';closed++;quant=false;start=false;continue}
      if(c==='|'){o+='|';atom=-1;quant=false;start=true;continue}
      if(c==='+'||c==='?'){if(atom<0)throw 'Invalid preceding regular expression';q(c);continue}
      if(c==='{'){if(atom<0)throw 'Invalid preceding regular expression';interval('}');continue}
    }
    if(em&&(c==='+'||c==='?')){if(atom<0){lit('\\'+c);continue}q(c);continue}
    if(c==='.'){lit('.');continue}
    lit(jsChar(c));
  }
  if(open.length)throw 'Unmatched ( or \\(';
  return {src:o,groups:groups};
}
D.posixRe=posixRe;

function sed(W){
  var nflag=false,ere=false,sep=false,inplace=null,zflag=false,llen=70,sandbox=false,posix=false,pieces=[],files=[];
  /* GNU getopt_long, permuting: options may come after the operands, until -- */
  var LONG=[['quiet','n'],['silent','n'],['debug',''],['expression=','e'],['file=','f'],['follow-symlinks',''],['in-place?','i'],['line-length=','l'],
    ['posix','P'],['regexp-extended','E'],['separate','s'],['sandbox','S'],['unbuffered','u'],['null-data','z'],['zero-terminated','z'],['binary','b'],['help','H'],['version','V']];
  function usage(msg){if(msg)D.err('sed: '+msg);HELP.slice(0,-1).forEach(function(l){D.err(l)});P.queue(function(){P.status(1)})}
  var ops=[],end=false,stop=false;
  function opt(c,v){
    if(c==='n')nflag=true;else if(c==='r'||c==='E')ere=true;else if(c==='s')sep=true;else if(c==='z')zflag=true;else if(c==='S')sandbox=true;else if(c==='P')posix=true;
    else if(c==='i'){inplace=v||'';sep=true}
    else if(c==='e')pieces.push({text:v,e:true});
    else if(c==='f'){
      if(v==='-'){pieces.push({text:null,file:'-'});return}
      var f=P.unread(P.find(v));
      if(!f||f.type==='d'||f.prot){D.err('sed: couldn\'t open file '+v+': '+(f&&f.type==='d'?'Is a directory':!f&&!P.shut(v)?'No such file or directory':'Permission denied'));P.queue(function(){P.status(4)});return false}
      var T=P.text(f);pieces.push({text:T.join('\n')+(T.open?'':'\n'),file:v});
    }
    else if(c==='l'){if(!/^\d+$/.test(v)){D.err("sed: invalid line length: '"+v+"'");P.queue(function(){P.status(1)});return false}llen=+v}
    else if(c==='H'){P.say(HELP);return false}
  }
  for(var k=0;k<W.length&&!stop;k++){
    var x=W[k],m;
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(x))){
      var L=LONG.filter(function(l){return l[0].replace(/[=?]$/,'').indexOf(m[1])===0}),ex=L.filter(function(l){return l[0].replace(/[=?]$/,'')===m[1]});
      if(ex.length)L=ex;
      if(L.length>1&&L.some(function(l){return l[1]!==L[0][1]})){usage("option '"+x+"' is ambiguous; possibilities:"+L.map(function(l){return " '--"+l[0].replace(/[=?]$/,'')+"'"}).join(''));return}
      if(!L.length){usage("unrecognized option '"+x+"'");return}
      var nm=L[0][0],v=m[2];
      if(/=$/.test(nm)){if(v===undefined){v=W[++k];if(v===undefined){usage("option '--"+nm.slice(0,-1)+"' requires an argument");return}}}
      else if(!/\?$/.test(nm)&&v!==undefined){usage("option '--"+nm+"' doesn't allow an argument");return}
      if(opt(L[0][1],v)===false)return;
      continue;
    }
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j);
      if('nrEsuzb'.indexOf(c)>=0){opt(c);continue}
      if(c==='i'){opt('i',x.slice(j+1));break}
      if('efl'.indexOf(c)>=0){var a=j+1<x.length?x.slice(j+1):W[++k];if(a===undefined){usage("option requires an argument -- '"+c+"'");return}if(opt(c,a)===false)return;break}
      usage("invalid option -- '"+c+"'");return;
    }
  }
  if(!pieces.length){if(!ops.length){usage();return}pieces.push({text:ops.shift(),e:true})}
  files=ops.slice();
  if(inplace!==null&&!files.length){D.err('sed: no input files');P.queue(function(){P.status(4)});return}
  var needStdin=!files.length||files.indexOf('-')>=0||pieces.some(function(p){return p.file==='-'});
  if(needStdin)P.input([],function(I){go(I)});else go(null);

  function go(STDIN){
    pieces.forEach(function(p){if(p.file==='-'){var T=(STDIN||[]).slice();p.text=T.join('\n')+(T.open?'':'\n');STDIN=[]}});
    /* ---------- output: stdout and stderr in the order they come, and the files w writes ---------- */
    var EV=[],DELIM=zflag?'\0':'\n',WF={};
    function evOut(t){if(!t)return;var l=EV[EV.length-1];if(l&&l.o!==undefined)l.o+=t;else EV.push({o:t})}
    function evErr(t){EV.push({e:t})}
    function flush(){
      EV.forEach(function(x){
        if(x.e!==undefined){D.err(x.e);return}
        var R=x.o.split('\n');if(R[R.length-1]==='')R.pop();else R.open=true;P.say(R);
      });
      EV=[];
    }
    var STDOUT={put:evOut,missing:false},STDERR={put:function(t){t.split('\n').forEach(function(l,i,A){if(i<A.length-1||l)evErr(l)})},missing:false};
    function target(name){
      if(name==='/dev/stdout')return STDOUT;
      if(name==='/dev/stderr')return STDERR;
      if(!WF[name]){var b={buf:'',missing:false};b.put=function(t){b.buf+=t};WF[name]=b}
      return WF[name];
    }
    function emit(o,t,nl){if(o.missing){o.put(DELIM);o.missing=false}o.put(t);if(nl)o.put(DELIM);else o.missing=true}
    function emitRaw(o,t){if(o.missing){o.put(DELIM);o.missing=false}o.put(t)}
    function bufLines(s){if(s==='')return [];var R=s.split('\n');if(R[R.length-1]==='')R.pop();else R.open=true;return R}

    /* ---------- the compiler ---------- */
    var prog=[],blocks=[],labels={},jumps=[],pend=null,exprNo=0,piece=null,src='',cur=0;
    function Bad(m,nopos){this.m=m;this.nopos=nopos}
    function where(){
      if(piece.e)return '-e expression #'+exprNo+', char '+cur;
      var line=1+(src.slice(0,Math.max(0,cur-1)).match(/\n/g)||[]).length;
      return 'file '+piece.file+' line '+line;
    }
    function bad(m){throw new Bad(m)}
    function inch(){if(cur>=src.length)return null;return src.charAt(cur++)}
    function sav(c){if(c!==null)cur--}
    function nonblank(){var c;do c=inch();while(c===' '||c==='\t');return c}
    function integer(c){var s=c;while(/[0-9]/.test(src.charAt(cur)))s+=src.charAt(cur++);return parseInt(s,10)}
    function endCmd(){var c=nonblank();if(c===null||c==='\n'||c===';')return;if(c==='}'||c==='#'){sav(c);return}bad('extra characters after command')}
    function slash(d,regex){ /* match_slash: up to the next d, \d being d itself; null if the line or script ends first */
      var b='',c;
      while((c=inch())!==null&&c!=='\n'){
        if(c===d)return b;
        if(c==='\\'){
          c=inch();if(c===null)break;
          if(c==='n'&&regex)c='\n';
          else if(c!=='\n'&&(c!==d||(!regex&&c==='&')))b+='\\';
        }
        else if(c==='['&&regex){ /* a bracket expression: the delimiter is itself in it */
          var j=cur,k0=j;if(src.charAt(j)==='^')j++;if(src.charAt(j)===']')j++;
          for(;j<src.length&&src.charAt(j)!==']'&&src.charAt(j)!=='\n';j++)if(src.charAt(j)==='['&&/[:=.]/.test(src.charAt(j+1))){var e=src.indexOf(src.charAt(j+1)+']',j+2);if(e>0)j=e+1}
          if(j>=src.length||src.charAt(j)!==']'){cur=src.length;return null}
          b+='['+src.slice(k0,j+1);cur=j+1;continue;
        }
        b+=c;
      }
      if(c==='\n')sav(c);
      return null;
    }
    function regex(s,flags){
      if(s===''){if(/[IM]/.test(flags))bad('no previous regular expression');return {empty:true}}
      var r,re;
      try{r=posixRe(s,ere)}catch(e){if(typeof e==='string')bad(e);throw e}
      try{re=new RegExp(r.src,'gs'+(/I/.test(flags)?'i':'')+(/M/.test(flags)?'m':''))}catch(e){bad('Invalid regular expression')}
      return {re:re,groups:r.groups};
    }
    function address(){
      var c=inch(),a=null;
      if(c==='/'||c==='\\'){
        var d=c;if(c==='\\'){d=inch();if(d===null||d==='\n')bad('unexpected `,\'')}
        var s=slash(d,true);if(s===null)bad('unterminated address regex');
        var fl='';while((c=nonblank())==='I'||c==='M')fl+=c;sav(c);
        a={t:'re',r:regex(s,fl)};
      }
      else if(c!==null&&/[0-9]/.test(c)){
        var n=integer(c);c=nonblank();
        if(c==='~'){var st=0;c=nonblank();if(c!==null&&/[0-9]/.test(c))st=integer(c);else sav(c);a={t:'step',n:n,s:st}}
        else{sav(c);a={t:'num',n:n}}
      }
      else if(c==='$')a={t:'last'};
      else sav(c);
      return a;
    }
    function label(){var c=nonblank(),s='';while(c!==null&&c!=='\n'&&c!==';'&&c!==' '&&c!=='\t'){s+=c;c=inch()}sav(c);return s}
    function filename(){var c=nonblank(),s='';while(c!==null&&c!=='\n'){s+=c;c=inch()}return s}
    function text(lead){ /* read_text: to the end of the line, \ and a newline going on to the next; a \ at the end of an -e, on in the next */
      var b=lead==='\n'?'':lead,c=inch();
      while(c!==null&&c!=='\n'){
        if(c==='\\'){c=inch();if(c===null){pend.raw+=b+'\n';return}b+='\\'}
        b+=c;c=inch();
      }
      pend.raw+=b+'\n';pend.cmd.text=normText(pend.raw);pend=null;
    }
    function normText(s){var o='';for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='\\'&&i+1<s.length){var ne=numEsc(s,i+1);if(ne&&s.charAt(i+1)!=='c'){o+=ne[0];i+=ne[1];continue}o+=s.charAt(++i);continue}o+=c}return o}
    function wfile(name){
      if(sandbox)bad('e/r/w commands disabled in sandbox mode');
      if(name==='/dev/stdout'||name==='/dev/stderr'||WF[name])return target(name);
      var ex=P.find(name);
      if(ex&&ex.type==='d'||!P.writeFile(name,[]))throw new Bad('couldn\'t open file '+name+': '+(ex&&ex.type==='d'?'Is a directory':!P.find(P.dirOf(P.norm(name)))?'No such file or directory':'Permission denied'),4);
      return target(name);
    }
    function compile(){
      var c;
      if(pend){text('\n');if(pend)return}
      for(;;){
        do c=inch();while(c===';'||c===' '||c==='\t'||c==='\n'||c==='\r');
        if(c===null)break;
        sav(c);
        var cmd={a1:address(),a2:null,neg:false,state:0};
        if(cmd.a1){
          c=nonblank();
          if(c===','){
            var a2=address();
            if(!a2){c=nonblank();if(c==='+'||c==='~'){var c2=inch();if(c2!==null&&/[0-9]/.test(c2))a2={t:c==='+'?'plus':'mod',n:integer(c2)};else sav(c2)}else sav(c)}
            if(!a2){inch();bad('unexpected `,\'')}
            cmd.a2=a2;
          }
          else sav(c);
          if(cmd.a1.t==='num'&&cmd.a1.n===0){if(!cmd.a2||cmd.a2.t!=='re'){inch();bad('invalid usage of line address 0')}cmd.state=1}
        }
        c=nonblank();
        if(c==='!'){cmd.neg=true;c=nonblank();if(c==='!')bad('multiple `!\'s')}
        if(c===null||c==='\n'){if(cmd.a1||cmd.neg)bad('missing command');continue}
        cmd.c=c;
        switch(c){
          case '#':
            if(cmd.a1)bad('comments don\'t accept any addresses');
            if(cur===1&&piece===pieces[0]&&src.charAt(1)==='n'&&(src.length===2||src.charAt(2)==='\n'))nflag=true;
            while((c=inch())!==null&&c!=='\n');
            continue;
          case 'v':label();endCmd();continue;
          case '{':blocks.push(prog.length);prog.push(cmd);continue;
          case '}':
            if(!blocks.length)bad('unexpected `}\'');
            if(cmd.a1)bad('} doesn\'t want any addresses');
            prog[blocks.pop()].end=prog.length;prog.push(cmd);endCmd();continue;
          case '=':case 'd':case 'D':case 'F':case 'g':case 'G':case 'h':case 'H':case 'n':case 'N':case 'p':case 'P':case 'z':case 'x':
            endCmd();break;
          case 'e':if(sandbox)bad('e/r/w commands disabled in sandbox mode');cmd.arg=filename();break;
          case 'a':case 'i':case 'c':
            c=nonblank();if(c===null)bad('expected \\ after `a\', `c\' or `i\'');
            if(c==='\\')c=inch();else{sav(c);c='\n'}
            pend={cmd:cmd,raw:''};cmd.text='';prog.push(cmd);
            if(c===null)return;
            text(c);
            if(pend)return;
            continue;
          case ':':
            if(cmd.a1)bad(': doesn\'t want any addresses');
            var lb=label();if(!lb)bad('":" lacks a label');
            endCmd();labels[lb]=prog.length;continue;
          case 'b':case 't':case 'T':cmd.label=label();endCmd();jumps.push(cmd);break;
          case 'q':case 'Q':case 'l':case 'L':
            if(cmd.a2&&/[qQ]/.test(c))bad('command only uses one address');
            c=nonblank();if(c!==null&&/[0-9]/.test(c))cmd.n=integer(c);else sav(c);
            endCmd();break;
          case 'r':case 'R':
            if(sandbox)bad('e/r/w commands disabled in sandbox mode');
            cmd.file=filename();if(!cmd.file)bad('missing filename in r/R/w/W commands');break;
          case 'w':case 'W':
            if(sandbox)bad('e/r/w commands disabled in sandbox mode');
            var fn=filename();if(!fn)bad('missing filename in r/R/w/W commands');cmd.out=wfile(fn);break;
          case 's':
            var d=inch();if(d===null||d==='\n'||d==='\\')bad('unterminated `s\' command');
            var re=slash(d,true);if(re===null)bad('unterminated `s\' command');
            var rep=slash(d,false);if(rep===null)bad('unterminated `s\' command');
            cmd.g=false;cmd.p=0;cmd.n=0;var fl='';
            for(var done=false;!done;){
              c=inch();
              switch(c){
                case ' ':case '\t':break;
                case 'i':case 'I':fl+='I';break;
                case 'm':case 'M':fl+='M';break;
                case 'e':cmd.e=true;break;
                case 'p':if(cmd.p)bad('multiple `p\' options to `s\' command');cmd.p=1;break;
                case 'g':if(cmd.g)bad('multiple `g\' options to `s\' command');cmd.g=true;break;
                case 'w':var wn=filename();if(!wn)bad('missing filename in r/R/w/W commands');cmd.out=wfile(wn);done=true;break;
                case '}':case '#':sav(c);done=true;break;
                case '\n':case ';':case null:done=true;break;
                default:
                  if(/[0-9]/.test(c)){if(cmd.n)bad('multiple number options to `s\' command');cmd.n=integer(c);if(!cmd.n)bad('number option to `s\' command may not be zero');break}
                  bad('unknown option to `s\'');
              }
            }
            cmd.r=regex(re,fl);
            cmd.rep=replacement(rep,cmd.r.empty?9:cmd.r.groups);
            break;
          case 'y':
            var d2=inch();if(d2===null||d2==='\n'||d2==='\\')bad('unterminated `y\' command');
            var y1=slash(d2,false);if(y1===null)bad('unterminated `y\' command');
            var y2=slash(d2,false);if(y2===null)bad('unterminated `y\' command');
            var u1=yUnesc(y1),u2=yUnesc(y2);
            if(u1.length!==u2.length)bad('strings for `y\' command are different lengths');
            cmd.map={};u1.forEach(function(ch,i){cmd.map[ch]=u2[i]});
            endCmd();break;
          default:bad('unknown command: `'+c+'\'');
        }
        prog.push(cmd);
      }
    }
    function yUnesc(s){var o=[];for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='\\'&&i+1<s.length){var d=s.charAt(++i),ne=numEsc(s,i);if(d==='\\')o.push('\\');else if(ne&&!/[cdox]/.test(d)){o.push(ne[0])}else o.push(d);continue}o.push(c)}return o}
    function replacement(s,groups){
      var R=[],lit='';
      function flushLit(){if(lit){R.push({l:lit});lit=''}}
      for(var i=0;i<s.length;i++){
        var c=s.charAt(i);
        if(c==='&'){flushLit();R.push({g:0});continue}
        if(c!=='\\'||i+1>=s.length){lit+=c;continue}
        var d=s.charAt(++i);
        if(/[0-9]/.test(d)){if(+d>groups)bad('invalid reference \\'+d+' on `s\' command\'s RHS');flushLit();R.push({g:+d});continue}
        if(/[LUluE]/.test(d)){flushLit();R.push({k:d});continue}
        if(d==='\n'){lit+='\n';continue}
        var ne=numEsc(s,i);
        if(ne){lit+=ne[0];i+=ne[1]-1;continue}
        lit+=d;
      }
      flushLit();return R;
    }
    try{
      pieces.forEach(function(p,ix){
        piece=p;src=p.text;cur=0;if(p.e)exprNo++;
        compile();
        if(pend&&ix===pieces.length-1){pend.cmd.text=normText(pend.raw);pend=null}
      });
      if(blocks.length){cur=0;piece={e:true};bad('unmatched `{\'')}
      jumps.forEach(function(j){if(j.label&&!P.has(labels,j.label))throw new Bad('can\'t find label for jump to `'+j.label+'\'',1)});
    }catch(e){
      if(!(e instanceof Bad))throw e;
      flush();D.err('sed: '+(e.nopos?e.m:where()+': '+e.m));P.queue(function(){P.status(e.nopos===4?4:1)});return;
    }
    jumps.forEach(function(j){j.to=j.label?labels[j.label]:prog.length});

    /* ---------- the input: each file in turn, opened as it is needed ---------- */
    var fi=-1,cur0=null,li=0,lineNo=0,status=0,fname='-',OUT=STDOUT,ipFile=null,quit=null,panic=false;
    if(!files.length)files=['-'];
    function openNext(){
      while(++fi<files.length){
        var x=files[fi];
        if(x==='-'){var T=(STDIN||[]).slice();T.open=!!(STDIN&&STDIN.open);STDIN=[];cur0=split(T);li=0;fname='-';return true}
        var n=P.unread(P.find(x));
        if(!n||n.prot){evErr('sed: can\'t read '+x+': '+(!n&&!P.shut(x)?'No such file or directory':'Permission denied'));status=2;continue}
        if(n.type==='d'){
          evErr(inplace!==null?'sed: couldn\'t edit '+x+': not a regular file':'sed: read error on '+x+': Is a directory');panic=true;return false;
        }
        cur0=split(P.text(n));li=0;fname=x;
        if(inplace!==null){ipFile={name:x,node:n,orig:P.text(n),buf:'',missing:false};ipFile.put=function(t){this.buf+=t};OUT=ipFile}
        return true;
      }
      return false;
    }
    function split(T){
      if(!zflag)return T.map(function(t,i){return {t:t,nl:!(T.open&&i===T.length-1)}});
      var s=T.join('\n')+(T.open||!T.length?'':'\n'),R=s.split('\0'),last=R.pop();
      R=R.map(function(t){return {t:t,nl:true}});if(last!=='')R.push({t:last,nl:false});return R;
    }
    function finishFile(){
      if(!ipFile)return;
      var f=ipFile;ipFile=null;OUT=STDOUT;
      var slashAt=f.name.lastIndexOf('/'),dir=P.dirOf(P.norm(f.name)),tmp=(slashAt>=0?f.name.slice(0,slashAt):'.')+'/sed'+P.hash(f.name+Date.now(),2176782336).toString(36).toUpperCase().padStart(6,'X').slice(-6);
      if(!P.mayPut(P.find(dir))){evErr('sed: couldn\'t open temporary file '+tmp+': Permission denied');panic=true;return}
      if(P.isImmutable&&P.isImmutable(f.node)){evErr('sed: cannot rename '+tmp+': Operation not permitted');panic=true;return}
      if(inplace){
        var bn=inplace.indexOf('*')>=0?inplace.replace(/\*/g,P.nameOf(f.name)):P.nameOf(f.name)+inplace;
        var bp=bn.indexOf('/')>=0?bn:(slashAt>=0?f.name.slice(0,slashAt+1):'')+bn;
        var O=f.orig.slice();O.open=f.orig.open;P.writeFile(bp,O);
      }
      var L=bufLines(f.buf);
      if(!P.writeFile(f.name,L)){f.node.body=L;f.node.size=0;f.node.date=P.now()} /* sed writes a new file and renames it over the old one: the old one's mode does not matter */
    }
    function more(){ /* is there a line after this one: in this file (-s, -i), or at all */
      if(cur0&&li<cur0.length)return true;
      if(sep)return false;
      for(;;){if(panic||!openNext())return false;if(cur0.length)return true}
    }
    function next(){
      while(!cur0||li>=cur0.length){
        if(cur0&&inplace!==null)finishFile();
        if(panic||!openNext())return null;
        if(sep)lineNo=0;
      }
      lineNo++;return cur0[li++];
    }
    function isLast(){return !more()}

    /* ---------- running it ---------- */
    var PS='',HS='',line=null,replaced=false,pc=0,phase='read',APP=[],lastRe=null,RFILES={};
    function rx(r){if(r.empty){if(!lastRe)throw new Bad('no previous regular expression',1);return lastRe}lastRe=r;return r}
    function test(r){var R=rx(r).re;R.lastIndex=0;return R.test(PS)}
    function one(a){
      switch(a.t){
        case 'num':return lineNo===a.n;
        case 'last':return isLast();
        case 're':return test(a.r);
        case 'step':return a.s<=0?lineNo===a.n:lineNo>=a.n&&(lineNo-a.n)%a.s===0;
      }
      return false;
    }
    function matches(c){
      if(!c.a1)return true;
      if(!c.a2)return one(c.a1);
      if(c.state===1){ /* in the range: does this line end it */
        var a=c.a2;
        if(a.t==='num'||c.rend!==undefined){var e=c.rend!==undefined?c.rend:a.n;if(lineNo>=e){c.state=0;delete c.rend}return lineNo<=e}
        if(one(a))c.state=0;
        return true;
      }
      if(!one(c.a1))return false;
      c.state=1;
      var b=c.a2;
      if(b.t==='num'){if(b.n<=lineNo)c.state=0}
      else if(b.t==='plus'){if(b.n===0)c.state=0;else c.rend=lineNo+b.n}
      else if(b.t==='mod'){if(b.n<=0||lineNo%b.n===0)c.state=0;else c.rend=Math.ceil(lineNo/b.n)*b.n}
      return true;
    }
    function dumpApp(){
      APP.forEach(function(x){
        if(x.text!==undefined){emitRaw(OUT,x.text);return}
        if(x.line!==undefined){emitRaw(OUT,x.line);return}
        if(x.file==='/dev/stdin'){var T=STDIN||[];if(T.length)emitRaw(OUT,T.join('\n')+(T.open?'':'\n'));STDIN=[];return}
        var n=P.unread(P.find(x.file));
        if(n&&n.type==='f'&&!n.prot){var L=P.text(n);if(L.length)emitRaw(OUT,L.join('\n')+(L.open?'':'\n'))}
      });
      APP=[];
    }
    function readLine(){
      dumpApp();
      var l=next();if(!l)return false;
      line=l;PS=l.t;replaced=false;return true;
    }
    function autoprint(){if(!nflag)emit(OUT,PS,line.nl)}
    function lcmd(n){
      var w=n===undefined?llen:n,o='',cu='',lim=w>1?w-1:Infinity,b=D.TE.encode(PS);
      for(var i=0;i<b.length;i++){
        var x=b[i],e=x===92?'\\\\':x===7?'\\a':x===8?'\\b':x===12?'\\f':x===10?'\\n':x===13?'\\r':x===9?'\\t':x===11?'\\v':x>=32&&x<127?String.fromCharCode(x):'\\'+x.toString(8).padStart(3,'0');
        if(cu.length+e.length>lim){o+=cu+'\\\n';cu=''}
        cu+=e;
      }
      emitRaw(OUT,o+cu+'$\n');
    }
    function subst(c){
      var r=rx(c.r),re=r.re,s=PS,count=0,o='',pos=0,did=false,lastEnd=-1,n=c.n||1;
      while(pos<=s.length){
        re.lastIndex=pos;var m=re.exec(s);if(!m)break;
        var st=m.index,en=st+m[0].length;
        if(st===en&&st===lastEnd){if(st>=s.length)break;o+=s.charAt(st);pos=st+1;continue} /* no empty match straight after a match */
        count++;o+=s.slice(pos,st);
        if(count>=n&&(c.g||count===n)){o+=expand(c.rep,m);did=true}else o+=m[0];
        lastEnd=en;
        if(st===en){if(st<s.length)o+=s.charAt(st);pos=en+1}else pos=en;
        if(!c.g&&count>=n)break;
      }
      if(!did)return false;
      if(pos<=s.length)o+=s.slice(pos);
      PS=o;return true;
    }
    function expand(R,m){
      var o='',mode='',one='';
      function add(t){
        for(var i=0;i<t.length;i++){var ch=t.charAt(i);
          if(one){ch=one==='u'?ch.toUpperCase():ch.toLowerCase();one=''}
          else if(mode)ch=mode==='U'?ch.toUpperCase():ch.toLowerCase();
          o+=ch}
      }
      R.forEach(function(x){
        if(x.l!==undefined)add(x.l);
        else if(x.g!==undefined)add(m[x.g]||'');
        else if(x.k==='E'){mode='';one=''}
        else if(x.k==='L'||x.k==='U'){mode=x.k;one=''}
        else one=x.k;
      });
      return o;
    }
    function shell(cmd,then){ /* popen(cmd, "r"): what it writes, read back; then the script goes on */
      flush();
      var tmp='/tmp/.sed'+Math.floor(Math.random()*1e9),back=P.keep(),st0=P.statusNow(),alive=false,got='';
      P.queue(function(){P.exec('sh -c '+P.shQuote(cmd)+' > '+tmp)});
      P.queue(function(){alive=true});
      P.queue(function(){
        back();P.status(st0);
        var n=P.find(tmp);if(n){var T=P.text(n);got=T.length?T.join('\n')+(T.open?'':'\n'):'';try{P.unlink(tmp)}catch(e){}}
        if(!alive)return;
        then(got);step();
      },true);
    }
    function chomp(t){return t.charAt(t.length-1)===DELIM?t.slice(0,-1):t}
    function step(){
      var budget=20000;
      try{
        while(budget-->0){
          if(quit!==null||panic)return finish();
          if(phase==='read'){if(!readLine())return finish();pc=0;phase='exec'}
          if(pc>=prog.length){autoprint();phase='read';continue}
          var c=prog[pc],hit=matches(c)!==c.neg;
          if(c.c==='{'){pc=hit?pc+1:c.end+1;continue}
          pc++;
          if(!hit||c.c==='}')continue;
          switch(c.c){
            case '=':if(OUT.missing){OUT.put(DELIM);OUT.missing=false}OUT.put(lineNo+'\n');break;
            case 'a':APP.push({text:c.text});break;
            case 'i':emitRaw(OUT,c.text);break;
            case 'c':if(!c.a2||c.state!==1||c.neg)emitRaw(OUT,c.text);phase='read';break;
            case 'd':phase='read';break;
            case 'D':
              var nl=PS.indexOf('\n');
              if(nl<0){phase='read';break}
              PS=PS.slice(nl+1);dumpApp();pc=0;break;
            case 'e': /* e command: its output goes out now; e alone: the pattern space is the command, and its output (less a last newline) the pattern space */
              if(c.arg){shell(c.arg,function(t){if(t)emitRaw(OUT,t)});return}
              shell(PS,function(t){PS=chomp(t)});return;
            case 'F':emitRaw(OUT,fname+'\n');break;
            case 'g':PS=HS;break;
            case 'G':PS+='\n'+HS;break;
            case 'h':HS=PS;break;
            case 'H':HS+='\n'+PS;break;
            case 'x':var t=PS;PS=HS;HS=t;break;
            case 'l':lcmd(c.n);break;
            case 'n':
              if(isLast()){if(!posix)autoprint();dumpApp();quit=0;break}
              autoprint();if(!readLine())quit=0;
              break;
            case 'N':
              if(isLast()){if(!posix)autoprint();dumpApp();quit=0;break}
              var keep=PS;dumpApp();var l=next();if(!l){quit=0;break}line=l;PS=keep+'\n'+l.t;break;
            case 'p':emit(OUT,PS,line.nl);break;
            case 'P':var k=PS.indexOf('\n');if(k<0)emit(OUT,PS,line.nl);else emit(OUT,PS.slice(0,k),true);break;
            case 'q':autoprint();dumpApp();quit=c.n||0;break;
            case 'Q':quit=c.n||0;break;
            case 'r':APP.push({file:c.file});break;
            case 'R':
              if(!RFILES[c.file]){var rn=P.unread(P.find(c.file));RFILES[c.file]={L:rn&&rn.type==='f'&&!rn.prot?P.text(rn):[],i:0}}
              var rf=RFILES[c.file];if(rf.i<rf.L.length){APP.push({line:rf.L[rf.i]+'\n'});rf.i++}break;
            case 's':
              if(subst(c)){
                replaced=true;
                if(c.e){shell(PS,function(t){PS=chomp(t);if(c.p)emit(OUT,PS,line.nl);if(c.out)emit(c.out,PS,line.nl)});return} /* s///e: the result is run, and its output is the pattern space */
                if(c.p)emit(OUT,PS,line.nl);if(c.out)emit(c.out,PS,line.nl);
              }
              break;
            case 't':if(replaced){replaced=false;pc=c.to}break;
            case 'T':if(!replaced)pc=c.to;else replaced=false;break;
            case 'b':pc=c.to;break;
            case 'w':emit(c.out,PS,line.nl);break;
            case 'W':var k2=PS.indexOf('\n');emit(c.out,k2<0?PS:PS.slice(0,k2),true);break;
            case 'y':var y='';for(var i=0;i<PS.length;i++){var ch=PS.charAt(i);y+=P.has(c.map,ch)?c.map[ch]:ch}PS=y;break;
            case 'z':PS='';break;
          }
        }
      }catch(e){
        if(!(e instanceof Bad))throw e;
        evErr('sed: '+e.m);status=4;panic=true;return finish();
      }
      flush();
      P.queue(function(){return new Promise(function(r){setTimeout(r,0)})});
      P.queue(step);
    }
    function finish(){
      if(quit===null&&!panic)dumpApp();
      if(inplace!==null&&!panic&&ipFile)finishFile(); /* q in -i: the file keeps only what was written before it; those not yet read are left as they are */
      Object.keys(WF).forEach(function(k){P.writeFile(k,bufLines(WF[k].buf))});
      flush();
      var st=panic?4:quit!==null&&quit!==0?quit:status;
      P.queue(function(){P.status(st)});
    }
    step();
  }
}
P.command({names:['sed'],noHelpFlag:true,run:function(a,raw,w){sed(w.slice(1))}});
})(window.Phosphor);
