/* PHOSPHOR-9 terminal: machine "linux", GNU diffutils 3.10's diff as Debian 13 has it. The lines of the two files are compared as
   diff compares them: each line put in its class (-i -b -w -E -Z --strip-trailing-cr), the lines found in only one file set aside
   first (discard_confusing_lines), the shortest edit found by the divide-and-conquer search of diffseq.h, and each run of changes then
   slid to where diff puts it (shift_boundaries), so that the hunks are the ones it prints. Output: normal, -c/-C, -u/-U, -e, -n, -y/-W,
   -D, -q, -s, with -r and -N on folders, -B and -I, -t and -T, --label, and its messages and exit status (0 same, 1 different, 2 trouble).
   Written for this terminal from diffutils' documented behaviour and algorithm; the help text is diffutils' (GNU GPL v3 or later).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
var HELP=["Usage: diff [OPTION]... FILES", "Compare FILES line by line.", "", "Mandatory arguments to long options are mandatory for short options too.", "      --normal                  output a normal diff (the default)", "  -q, --brief                   report only when files differ", "  -s, --report-identical-files  report when two files are the same", "  -c, -C NUM, --context[=NUM]   output NUM (default 3) lines of copied context", "  -u, -U NUM, --unified[=NUM]   output NUM (default 3) lines of unified context", "  -e, --ed                      output an ed script", "  -n, --rcs                     output an RCS format diff", "  -y, --side-by-side            output in two columns", "  -W, --width=NUM               output at most NUM (default 130) print columns", "      --left-column             output only the left column of common lines", "      --suppress-common-lines   do not output common lines", "", "  -p, --show-c-function         show which C function each change is in", "  -F, --show-function-line=RE   show the most recent line matching RE", "      --label LABEL             use LABEL instead of file name and timestamp", "                                  (can be repeated)", "", "  -t, --expand-tabs             expand tabs to spaces in output", "  -T, --initial-tab             make tabs line up by prepending a tab", "      --tabsize=NUM             tab stops every NUM (default 8) print columns", "      --suppress-blank-empty    suppress space or tab before empty output lines", "  -l, --paginate                pass output through 'pr' to paginate it", "", "  -r, --recursive                 recursively compare any subdirectories found", "      --no-dereference            don't follow symbolic links", "  -N, --new-file                  treat absent files as empty", "      --unidirectional-new-file   treat absent first files as empty", "      --ignore-file-name-case     ignore case when comparing file names", "      --no-ignore-file-name-case  consider case when comparing file names", "  -x, --exclude=PAT               exclude files that match PAT", "  -X, --exclude-from=FILE         exclude files that match any pattern in FILE", "  -S, --starting-file=FILE        start with FILE when comparing directories", "      --from-file=FILE1           compare FILE1 to all operands;", "                                    FILE1 can be a directory", "      --to-file=FILE2             compare all operands to FILE2;", "                                    FILE2 can be a directory", "", "  -i, --ignore-case               ignore case differences in file contents", "  -E, --ignore-tab-expansion      ignore changes due to tab expansion", "  -Z, --ignore-trailing-space     ignore white space at line end", "  -b, --ignore-space-change       ignore changes in the amount of white space", "  -w, --ignore-all-space          ignore all white space", "  -B, --ignore-blank-lines        ignore changes where lines are all blank", "  -I, --ignore-matching-lines=RE  ignore changes where all lines match RE", "", "  -a, --text                      treat all files as text", "      --strip-trailing-cr         strip trailing carriage return on input", "", "  -D, --ifdef=NAME                output merged file with '#ifdef NAME' diffs", "      --GTYPE-group-format=GFMT   format GTYPE input groups with GFMT", "      --line-format=LFMT          format all input lines with LFMT", "      --LTYPE-line-format=LFMT    format LTYPE input lines with LFMT", "    These format options provide fine-grained control over the output", "      of diff, generalizing -D/--ifdef.", "    LTYPE is 'old', 'new', or 'unchanged'.  GTYPE is LTYPE or 'changed'.", "    GFMT (only) may contain:", "      %<  lines from FILE1", "      %>  lines from FILE2", "      %=  lines common to FILE1 and FILE2", "      %[-][WIDTH][.[PREC]]{doxX}LETTER  printf-style spec for LETTER", "        LETTERs are as follows for new group, lower case for old group:", "          F  first line number", "          L  last line number", "          N  number of lines = L-F+1", "          E  F-1", "          M  L+1", "      %(A=B?T:E)  if A equals B then T else E", "    LFMT (only) may contain:", "      %L  contents of line", "      %l  contents of line, excluding any trailing newline", "      %[-][WIDTH][.[PREC]]{doxX}n  printf-style spec for input line number", "    Both GFMT and LFMT may contain:", "      %%  %", "      %c'C'  the single character C", "      %c'\\OOO'  the character with octal code OOO", "      C    the character C (other characters represent themselves)", "", "  -d, --minimal            try hard to find a smaller set of changes", "      --horizon-lines=NUM  keep NUM lines of the common prefix and suffix", "      --speed-large-files  assume large files and many scattered small changes", "      --color[=WHEN]       color output; WHEN is 'never', 'always', or 'auto';", "                             plain --color means --color='auto'", "      --palette=PALETTE    the colors to use when --color is active; PALETTE is", "                             a colon-separated list of terminfo capabilities", "", "      --help               display this help and exit", "  -v, --version            output version information and exit", "", "FILES are 'FILE1 FILE2' or 'DIR1 DIR2' or 'DIR FILE' or 'FILE DIR'.", "If --from-file or --to-file is given, there are no restrictions on FILE(s).", "If a FILE is '-', read standard input.", "Exit status is 0 if inputs are the same, 1 if different, 2 if trouble.", "", "Report bugs to: bug-diffutils@gnu.org", "GNU diffutils home page: <https://www.gnu.org/software/diffutils/>", "General help using GNU software: <https://www.gnu.org/gethelp/>"];
function p2(n){return String(n).padStart(2,'0')}
function stamp(d){ /* %Y-%m-%d %H:%M:%S.%N %z */
  var z=-d.getTimezoneOffset(),az=Math.abs(z);
  return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+'.'+String(d.getMilliseconds()*1e6).padStart(9,'0')+' '+(z<0?'-':'+')+p2(Math.floor(az/60))+p2(az%60);
}

/* ---------- the comparison of two lists of lines (by class number): a changed flag for each line of each ---------- */
function analyze(e0,e1,minimal){
  var n0=e0.length,n1=e1.length,ch0=new Uint8Array(n0+2),ch1=new Uint8Array(n1+2); /* chN[i+1]: line i changed; a 0 on each side */
  /* discard_confusing_lines: a line with no match in the other file is a change before the search starts; one with very many is set
     aside when it sits among those */
  var cnt=[new Map(),new Map()];
  e0.forEach(function(c){cnt[0].set(c,(cnt[0].get(c)||0)+1)});e1.forEach(function(c){cnt[1].set(c,(cnt[1].get(c)||0)+1)});
  function discards(eq,other){
    var end=eq.length,dis=new Uint8Array(end),many=5,tem=end>>6;
    while((tem=tem>>2)>0)many*=2;
    for(var i=0;i<end;i++){var nm=other.get(eq[i])||0;if(nm===0)dis[i]=1;else if(nm>many)dis[i]=2}
    for(i=0;i<end;i++){
      if(dis[i]===2)dis[i]=0;
      else if(dis[i]!==0){
        var j,length,provisional=0;
        for(j=i;j<end;j++){if(dis[j]===0)break;if(dis[j]===2)++provisional}
        while(j>i&&dis[j-1]===2){dis[--j]=0;--provisional}
        length=j-i;
        if(provisional*4>length){while(j>i)if(dis[--j]===2)dis[j]=0}
        else{
          var consec,minimum=1,t=length>>2;
          while(0<(t>>=2))minimum<<=1;
          minimum++;
          for(j=0,consec=0;j<length;j++){
            if(dis[i+j]!==2)consec=0;
            else if(minimum===++consec)j-=consec;
            else if(minimum<consec)dis[i+j]=0;
          }
          for(j=0,consec=0;j<length;j++){
            if(j>=8&&dis[i+j]===1)break;
            if(dis[i+j]===2){consec=0;dis[i+j]=0}
            else if(dis[i+j]===0)consec=0;
            else consec++;
            if(consec===3)break;
          }
          i+=length-1;
          for(j=0,consec=0;j<length;j++){
            if(j>=8&&dis[i-j]===1)break;
            if(dis[i-j]===2){consec=0;dis[i-j]=0}
            else if(dis[i-j]===0)consec=0;
            else consec++;
            if(consec===3)break;
          }
        }
      }
    }
    return dis;
  }
  var d0=discards(e0,cnt[1]),d1=discards(e1,cnt[0]),u0=[],u1=[],r0=[],r1=[];
  for(var i=0;i<n0;i++){if(minimal||!d0[i]){u0.push(e0[i]);r0.push(i)}else ch0[i+1]=1}
  for(i=0;i<n1;i++){if(minimal||!d1[i]){u1.push(e1[i]);r1.push(i)}else ch1[i+1]=1}
  /* diffseq.h: compareseq and diag, the middle snake of the shortest edit */
  var fd=new Map(),bd=new Map(),x0s=u0,y0s=u1;
  function diag(xoff,xlim,yoff,ylim){
    var dmin=xoff-ylim,dmax=xlim-yoff,fmid=xoff-yoff,bmid=xlim-ylim,fmin=fmid,fmax=fmid,bmin=bmid,bmax=bmid,odd=(fmid-bmid)&1;
    fd.clear();bd.clear();fd.set(fmid,xoff);bd.set(bmid,xlim);
    function F(d){var v=fd.get(d);return v===undefined?-1:v}
    function B(d){var v=bd.get(d);return v===undefined?Infinity:v}
    for(;;){
      var d,x,y,tlo,thi,x0;
      if(fmin>dmin)fd.set(--fmin-1,-1);else ++fmin;
      if(fmax<dmax)fd.set(++fmax+1,-1);else --fmax;
      for(d=fmax;d>=fmin;d-=2){
        tlo=F(d-1);thi=F(d+1);x0=tlo<thi?thi:tlo+1;
        for(x=x0,y=x0-d;x<xlim&&y<ylim&&x0s[x]===y0s[y];x++,y++);
        fd.set(d,x);
        if(odd&&bmin<=d&&d<=bmax&&B(d)<=x)return [x,y];
      }
      if(bmin>dmin)bd.set(--bmin-1,Infinity);else ++bmin;
      if(bmax<dmax)bd.set(++bmax+1,Infinity);else --bmax;
      for(d=bmax;d>=bmin;d-=2){
        tlo=B(d-1);thi=B(d+1);x0=tlo<thi?tlo:thi-1;
        for(x=x0,y=x0-d;xoff<x&&yoff<y&&x0s[x-1]===y0s[y-1];x--,y--);
        bd.set(d,x);
        if(!odd&&fmin<=d&&d<=fmax&&x<=F(d))return [x,y];
      }
    }
  }
  var stack=[[0,u0.length,0,u1.length]];
  while(stack.length){
    var s=stack.pop(),xoff=s[0],xlim=s[1],yoff=s[2],ylim=s[3];
    while(xoff<xlim&&yoff<ylim&&x0s[xoff]===y0s[yoff]){xoff++;yoff++}
    while(xoff<xlim&&yoff<ylim&&x0s[xlim-1]===y0s[ylim-1]){xlim--;ylim--}
    if(xoff===xlim)while(yoff<ylim)ch1[r1[yoff++]+1]=1;
    else if(yoff===ylim)while(xoff<xlim)ch0[r0[xoff++]+1]=1;
    else{var m=diag(xoff,xlim,yoff,ylim);stack.push([m[0],xlim,m[1],ylim]);stack.push([xoff,m[0],yoff,m[1]])}
  }
  shift(ch0,ch1,e0,n0);shift(ch1,ch0,e1,n1);
  return [ch0,ch1];
}
function shift(C,O,eq,iEnd){ /* shift_boundaries: each run of changes slid up to merge with the one before, then down as far as it goes */
  var i=0,j=0;
  function c(k){return C[k+1]}function o(k){return O[k+1]}
  for(;;){
    var runlength,start,corresponding;
    while(i<iEnd&&!c(i)){while(o(j++));i++}
    if(i===iEnd)break;
    start=i;
    while(c(++i));
    while(o(j))j++;
    do{
      runlength=i-start;
      while(start&&eq[start-1]===eq[i-1]){
        C[--start+1]=1;C[--i+1]=0;
        while(c(start-1))start--;
        while(o(--j));
      }
      corresponding=o(j-1)?i:iEnd;
      while(i!==iEnd&&eq[start]===eq[i]){
        C[start+++1]=0;C[i+++1]=1;
        while(c(i))i++;
        while(o(++j))corresponding=i;
      }
    }while(runlength!==i-start);
    while(corresponding<i){C[--start+1]=1;C[--i+1]=0;while(o(--j));}
  }
}
function script(ch0,ch1,n0,n1){ /* build_script: the changes in order: [line0, line1, deleted, inserted] */
  var S=[],i0=0,i1=0;
  while(i0<n0||i1<n1){
    if(ch0[i0+1]||ch1[i1+1]){
      var l0=i0,l1=i1;
      while(ch0[i0+1])++i0;
      while(ch1[i1+1])++i1;
      S.push([l0,l1,i0-l0,i1-l1]);
    }
    i0++;i1++;
  }
  return S;
}

function diff(W,me,merge){ /* me: the name it goes by (sdiff runs it too); merge: sdiff -o's file */
  me=me||'diff';
  var o={fmt:'normal',ctx:3,i:false,b:false,w:false,E:false,Z:false,cr:false,B:false,I:[],q:false,s:false,r:false,N:false,a:false,t:false,T:false,
    labels:[],width:130,left:false,suppress:false,minimal:false,ifdef:null,p:false,F:null,x:[],tabsize:8,from:null,to:null,color:false,unidir:false};
  var ops=[],end=false,sw=[];
  var LONG=[['normal','normal'],['brief','q'],['report-identical-files','s'],['context?','C'],['unified?','U'],['ed','e'],['rcs','n'],['side-by-side','y'],['width=','W'],
    ['left-column','L'],['suppress-common-lines','S2'],['ifdef=','D'],['ignore-case','i'],['ignore-tab-expansion','E'],['ignore-trailing-space','Z'],['ignore-space-change','b'],
    ['ignore-all-space','w'],['ignore-blank-lines','B'],['ignore-matching-lines=','I'],['strip-trailing-cr','cr'],['text','a'],['recursive','r'],['new-file','N'],
    ['unidirectional-new-file','P'],['expand-tabs','t'],['initial-tab','T'],['label=','label'],['show-c-function','p'],['show-function-line=','F'],['minimal','d'],
    ['speed-large-files',''],['horizon-lines=',''],['exclude=','x'],['exclude-from=','X'],['starting-file=','S'],['from-file=','from'],['to-file=','to'],
    ['tabsize=','tabsize'],['color?','color'],['palette=',''],['no-dereference',''],['ignore-file-name-case',''],['no-ignore-file-name-case',''],['suppress-blank-empty',''],
    ['line-format=',''],['old-line-format=',''],['new-line-format=',''],['unchanged-line-format=',''],['old-group-format=',''],['new-group-format=',''],['changed-group-format=',''],['unchanged-group-format=',''],
    ['help','help'],['version','version']];
  function usage(m){D.err(me+': '+m);D.err(me+': Try \''+me+' --help\' for more information.');P.queue(function(){P.status(2)});return false}
  var style=null;
  function opt(c,v){
    var st={c:'context',C:'context',u:'unified',U:'unified',e:'ed',n:'rcs',y:'side',D:'ifdef',normal:'normal'}[c];
    if(st){if(style&&style!==st)return usage('conflicting output style options');style=st}
    switch(c){
      case 'normal':o.fmt='normal';break;
      case 'q':o.q=true;break;case 's':o.s=true;break;
      case 'c':o.fmt='context';if(!o.explicit)o.ctx=3;break;case 'u':o.fmt='unified';if(!o.explicit)o.ctx=3;break;
      case 'C':case 'U':o.fmt=c==='C'?'context':'unified';if(v!==undefined&&v!==''){if(!/^\d+$/.test(v))return usage('invalid context length \''+v+'\'');o.ctx=+v;o.explicit=true}else if(!o.explicit)o.ctx=3;break;
      case 'e':o.fmt='ed';break;case 'n':o.fmt='rcs';break;case 'y':o.fmt='side';break;
      case 'W':if(!/^\d+$/.test(v)||+v<1)return usage('invalid width \''+v+'\'');o.width=+v;break;
      case 'L':o.left=true;break;case 'S2':o.suppress=true;break;
      case 'D':o.fmt='ifdef';o.ifdef=v;break;
      case 'i':o.i=true;break;case 'E':o.E=true;break;case 'Z':o.Z=true;break;case 'b':o.b=true;break;case 'w':o.w=true;break;case 'B':o.B=true;break;
      case 'I':try{o.I.push(new RegExp(D.posixRe?D.posixRe(v,false).src:v))}catch(e){D.err(me+': '+v+': Invalid regular expression');P.queue(function(){P.status(2)});return false}break;
      case 'cr':o.cr=true;break;case 'a':o.a=true;break;case 'r':o.r=true;break;case 'N':o.N=true;break;case 'P':o.unidir=true;break;
      case 't':o.t=true;break;case 'T':o.T=true;break;
      case 'label':o.labels.push(v);break;
      case 'p':o.p=true;o.F=/^[[:alpha:]$_]/;break;case 'F':o.F=v;break;case 'd':o.minimal=true;break;
      case 'x':o.x.push(v);break;case 'X':break;case 'S':break;
      case 'from':o.from=v;break;case 'to':o.to=v;break;
      case 'tabsize':if(!/^\d+$/.test(v)||+v<1)return usage('invalid tabsize \''+v+'\'');o.tabsize=+v;break;
      case 'color':o.color=false;break; /* colours are for terminals that show them; this one shows none */
      case 'help':P.say(HELP);return 'done';
      case 'version':P.versionOf('diff',['--version']);return 'done';
    }
  }
  for(var k=0;k<W.length;k++){
    var x=W[k],m;
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(x))){
      var L=LONG.filter(function(l){return l[0].replace(/[=?]$/,'').indexOf(m[1])===0}),ex=L.filter(function(l){return l[0].replace(/[=?]$/,'')===m[1]});
      if(ex.length)L=ex;
      if(L.length>1){usage('option \''+x+'\' is ambiguous; possibilities:'+L.map(function(l){return ' \'--'+l[0].replace(/[=?]$/,'')+'\''}).join(''));return}
      if(!L.length){usage('unrecognized option \''+x+'\'');return}
      var nm=L[0][0],v=m[2];
      if(/=$/.test(nm)&&v===undefined){v=W[++k];if(v===undefined){usage('option \'--'+nm.slice(0,-1)+'\' requires an argument');return}}
      else if(!/[=?]$/.test(nm)&&v!==undefined){usage('option \'--'+nm+'\' doesn\'t allow an argument');return}
      var r=opt(L[0][1],v);if(r===false||r==='done')return;
      sw.push(x);continue;
    }
    if(/^-\d+$/.test(x)){o.oc=+x.slice(1);continue}
    var shortSw='';
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j);
      if('qscuenyLiEZbwBarNPtTpdv'.indexOf(c)>=0){if(c==='v'){P.versionOf('diff',['--version']);return}var r2=opt(c);if(r2===false||r2==='done')return;shortSw+=c;continue}
      if('CUWDIFxXS'.indexOf(c)>=0){var a=j+1<x.length?x.slice(j+1):W[++k];if(a===undefined){usage('option requires an argument -- \''+c+'\'');return}if(c==='C'||c==='U'){if(!/^\d+$/.test(a)){usage('invalid context length \''+a+'\'');return}}if(opt(c,a)===false)return;sw.push('-'+c+a);break}
      if(/[0-9]/.test(c)){var mm=/^\d+/.exec(x.slice(j));o.oc=+mm[0];j+=mm[0].length-1;continue}
      usage('invalid option -- \''+c+'\'');return;
    }
    if(shortSw)sw.push('-'+shortSw);
  }
  if(o.from!==null||o.to!==null){var pairs=ops.map(function(x){return o.from!==null?[o.from,x]:[x,o.to]});if(pairs.length>1){ops=pairs[0];MORE=pairs.slice(1)}else ops=pairs.length?pairs[0]:[o.from!==null?o.from:o.to]}
  if(o.oc!==undefined&&(o.fmt==='context'||o.fmt==='unified')&&(o.ctx<o.oc||o.oc<o.ctx&&!o.explicit))o.ctx=o.oc; /* -NUM, the old way */
  if(ops.length<2){usage('missing operand after \''+(ops.length?ops[ops.length-1]:'diff')+'\'');return}
  if(ops.length>2){usage('extra operand \''+ops[2]+'\'');return}
  var EV=[],status=0,MERGE=null;var MORE=MORE||[];
  function out(s){EV.push({o:s})}
  function err(s){EV.push({e:s})}
  function flush(){
    var buf='';
    EV.forEach(function(x){if(x.o!==undefined){buf+=x.o;return}if(buf){emit(buf);buf=''}D.err(x.e)});
    if(buf)emit(buf);EV=[];
    function emit(b){var R=b.split('\n');if(R[R.length-1]==='')R.pop();else R.open=true;P.say(R)}
  }
  var needStdin=ops.indexOf('-')>=0;
  if(needStdin)P.input([],function(I){go(I)});else go(null);

  function go(STDIN){
    function open(name){ /* {lines, node, dir} or null after saying why */
      if(name==='-'){var T=(STDIN||[]).slice();T.open=STDIN&&STDIN.open;return {L:T,date:P.now(),name:'-'}}
      var n=P.find(name,true,true);
      if(!n){err(me+': '+name+': '+(P.shut(name)?'Permission denied':'No such file or directory'));return null}
      if(n.type==='d')return {dir:true,n:n,name:name};
      var r=P.unread(n);
      if(r.prot){err(me+': '+name+': Permission denied');return null}
      return {L:P.text(n),n:n,date:n.date||P.now(),name:name,bin:!!n.bin||(typeof n.raw==='string'&&n.raw.indexOf('\0')>=0)};
    }
    function join(d,f){return d.replace(/\/+$/,'')+'/'+f}
    function cmpFiles(A,B,na,nb,top){ /* 0 same, 1 different */
      if(!o.a&&(A.bin||B.bin)){
        var sa=P.bytes(A.n||{body:[]}),sb=P.bytes(B.n||{body:[]});
        if(A.n===B.n||!A.n.bin&&!B.n.bin&&sa===sb)return 0;
        if(!top&&o.r)out('');
        out('Binary files '+na+' and '+nb+' differ\n');return 1;
      }
      var r=compare(A,B,na,nb,top);
      return r;
    }
    function key(l){
      if(o.cr)l=l.replace(/\r$/,'');
      if(o.E)l=P.detab?expand(l):l;
      if(o.w)l=l.replace(/[ \t\v\f\r]+/g,'');
      else if(o.b)l=l.replace(/[ \t\v\f\r]+$/,'').replace(/[ \t\v\f\r]+/g,' ');
      else if(o.Z)l=l.replace(/[ \t\v\f\r]+$/,'');
      if(o.i)l=l.toLowerCase();
      return l;
    }
    function expand(l){var s='';for(var i=0;i<l.length;i++){var c=l.charAt(i);if(c==='\t')s+=' '.repeat(o.tabsize-s.length%o.tabsize);else s+=c}return s}
    function compare(A,B,na,nb,top){
      var LA=A.L,LB=B.L,cls=new Map(),next=1;
      function eqv(L){return L.map(function(l,i){var kk=key(l)+(L.open&&i===L.length-1&&!(o.b||o.w)?'\u0000':'');var v=cls.get(kk);if(v===undefined){v=next++;cls.set(kk,v)}return v})}
      var e0=eqv(LA),e1=eqv(LB);
      var same=e0.length===e1.length&&e0.every(function(v,i){return v===e1[i]});
      if(same){if(o.fmt==='side'&&merge===undefined&&!o.q)side(LA,LB,[]);if(o.s)out('Files '+na+' and '+nb+' are identical\n');return 0} /* side by side, the files are shown even when they are the same */
      /* find_identical_ends: the lines the files begin and end with alike are left out of the comparison, all but as many as the
         context shows (the horizon), so a change is never slid into them */
      var hz=o.fmt==='context'||o.fmt==='unified'?o.ctx:0,n0=LA.length,n1=LB.length,pre=0,suf=0;
      function raw(L,i){return L[i]+(L.open&&i===L.length-1?'':'\n')}
      while(pre<n0&&pre<n1&&raw(LA,pre)===raw(LB,pre))pre++;
      var pe=Math.max(0,pre-hz);
      while(suf<Math.min(n0,n1)-pe&&raw(LA,n0-1-suf)===raw(LB,n1-1-suf))suf++;
      var se=Math.max(0,suf-hz);
      var cm=analyze(e0.slice(pe,n0-se),e1.slice(pe,n1-se),o.minimal),chg=[new Uint8Array(n0+2),new Uint8Array(n1+2)];
      chg[0].set(cm[0].subarray(1,n0-se-pe+1),pe+1);chg[1].set(cm[1].subarray(1,n1-se-pe+1),pe+1);
      var S=script(chg[0],chg[1],n0,n1);
      function ignorable(h){ /* -B and -I: a change of only blank lines, or lines that match */
        if(!o.B&&!o.I.length)return false;
        function ok(l){return o.B&&/^\s*$/.test(l)&&l.indexOf('\n')<0||o.I.some(function(r){return r.test(l)})}
        for(var a=0;a<h[2];a++)if(!ok(LA[h[0]+a]))return false;
        for(a=0;a<h[3];a++)if(!ok(LB[h[1]+a]))return false;
        return true;
      }
      var live=S.filter(function(h){return !ignorable(h)});
      if(!live.length){if(o.s)out('Files '+na+' and '+nb+' are identical\n');return 0}
      if(o.q){out('Files '+na+' and '+nb+' differ\n');return 1}
      if(!top)out('diff '+sw.join(' ')+(sw.length?' ':'')+na+' '+nb+'\n');
      var la=o.labels[0]!==undefined?o.labels[0]:na+'\t'+stamp(A.date),lb=o.labels[1]!==undefined?o.labels[1]:nb+'\t'+stamp(B.date);
      var NONL='\\ No newline at end of file\n';
      var T0=o.T?'\t':'';
      function line(L,i,pre){var t=L[i];if(o.t)t=expand(t);if(o.T)pre=pre.replace(/ $/,'')+'\t';return pre+t+'\n'+(L.open&&i===L.length-1?NONL:'')}
      function rng(a,b){return a===b?String(a):a+','+b} /* 1-based, inclusive */
      if(o.fmt==='normal'){
        live.forEach(function(h){
          var a0=h[0]+1,a1=h[0]+h[2],b0=h[1]+1,b1=h[1]+h[3];
          if(!h[3])out(rng(a0,a1)+'d'+h[1]+'\n');
          else if(!h[2])out(h[0]+'a'+rng(b0,b1)+'\n');
          else out(rng(a0,a1)+'c'+rng(b0,b1)+'\n');
          for(var q=0;q<h[2];q++)out(line(LA,h[0]+q,'< '));
          if(h[2]&&h[3])out('---\n');
          for(q=0;q<h[3];q++)out(line(LB,h[1]+q,'> '));
        });
        return 1;
      }
      if(o.fmt==='ed'){
        live.slice().reverse().forEach(function(h){
          var a0=h[0]+1,a1=h[0]+h[2];
          if(!h[3]){out(rng(a0,a1)+'d\n');return}
          out((h[2]?rng(a0,a1)+'c':h[0]+'a')+'\n');
          var dot=false;
          for(var q=0;q<h[3];q++){var t=LB[h[1]+q];if(t==='.'){out('..\n');dot=true}else out(t+'\n')}
          out('.\n');
          if(dot)out('s/.//\n');
        });
        return 1;
      }
      if(o.fmt==='rcs'){
        live.forEach(function(h){
          if(h[2])out('d'+(h[0]+1)+' '+h[2]+'\n');
          if(h[3]){out('a'+(h[0]+h[2])+' '+h[3]+'\n');for(var q=0;q<h[3];q++)out(LB[h[1]+q]+'\n')}
        });
        return 1;
      }
      if(o.fmt==='ifdef'){
        var pos=0,nm=o.ifdef;
        live.forEach(function(h){
          for(;pos<h[0];pos++)out(LA[pos]+'\n');
          if(h[2]&&h[3]){out('#ifndef '+nm+'\n');for(var q=0;q<h[2];q++)out(LA[h[0]+q]+'\n');out('#else /* '+nm+' */\n');for(q=0;q<h[3];q++)out(LB[h[1]+q]+'\n');out('#endif /* '+nm+' */\n')}
          else if(h[2]){out('#ifndef '+nm+'\n');for(var q2=0;q2<h[2];q2++)out(LA[h[0]+q2]+'\n');out('#endif /* ! '+nm+' */\n')}
          else{out('#ifdef '+nm+'\n');for(var q3=0;q3<h[3];q3++)out(LB[h[1]+q3]+'\n');out('#endif /* '+nm+' */\n')}
          pos=h[0]+h[2];
        });
        for(;pos<LA.length;pos++)out(LA[pos]+'\n');
        return 1;
      }
      if(o.fmt==='side'){if(merge!==undefined){MERGE={LA:LA,LB:LB,S:S};return 1}side(LA,LB,S);return 1}
      /* context and unified: the changes in groups, each with its lines of context, two groups closer than twice that merged */
      var ctx=o.ctx,groups=[],g=null;
      S.forEach(function(h){
        if(g&&h[0]-(g.end0)<=2*ctx&&h[0]-g.end0>=0){g.H.push(h);g.end0=h[0]+h[2];g.end1=h[1]+h[3]}
        else{g={H:[h],end0:h[0]+h[2],end1:h[1]+h[3]};groups.push(g)}
      });
      groups=groups.filter(function(gr){return gr.H.some(function(h){return !ignorable(h)})});
      out((o.fmt==='context'?'*** ':'--- ')+la+'\n'+(o.fmt==='context'?'--- ':'+++ ')+lb+'\n');
      function fnLine(upto){ /* -p and -F: the last line before the group that matches */
        if(!o.F)return '';
        var re=o.F instanceof RegExp?/^[A-Za-z$_]/:new RegExp(D.posixRe?D.posixRe(o.F,false).src:o.F);
        for(var q=upto-1;q>=0;q--)if(re.test(LA[q]))return ' '+LA[q].slice(0,40).replace(/\s+$/,'');
        return '';
      }
      groups.forEach(function(gr){
        var f=gr.H[0],l=gr.H[gr.H.length-1];
        var s0=Math.max(0,f[0]-ctx),e0=Math.min(LA.length,l[0]+l[2]+ctx),s1=Math.max(0,f[1]-ctx),e1=Math.min(LB.length,l[1]+l[3]+ctx);
        if(o.fmt==='unified'){
          function ur(s,e){var n=e-s;return n===1?String(s+1):n===0?s+',0':(s+1)+','+n}
          out('@@ -'+ur(s0,e0)+' +'+ur(s1,e1)+' @@'+fnLine(s0)+'\n');
          var a=s0,b=s1;
          gr.H.forEach(function(h){
            for(;a<h[0];a++,b++)out(line(LA,a,' '));
            for(var q=0;q<h[2];q++)out(line(LA,h[0]+q,'-'));
            for(q=0;q<h[3];q++)out(line(LB,h[1]+q,'+'));
            a=h[0]+h[2];b=h[1]+h[3];
          });
          for(;a<e0;a++)out(line(LA,a,' '));
        }
        else{
          function cr(s,e){return e-s<=1?String(e-s===0?s:e):(s+1)+','+e}
          out('***************'+fnLine(s0)+'\n*** '+cr(s0,e0)+' ****\n');
          var anyDel=gr.H.some(function(h){return h[2]}),anyIns=gr.H.some(function(h){return h[3]});
          if(anyDel){var a2=s0;gr.H.forEach(function(h){for(;a2<h[0];a2++)out(line(LA,a2,'  '));for(var q=0;q<h[2];q++)out(line(LA,h[0]+q,h[3]?'! ':'- '));a2=h[0]+h[2]});for(;a2<e0;a2++)out(line(LA,a2,'  '))}
          out('--- '+cr(s1,e1)+' ----\n');
          if(anyIns){var b2=s1;gr.H.forEach(function(h){for(;b2<h[1];b2++)out(line(LB,b2,'  '));for(var q=0;q<h[3];q++)out(line(LB,h[1]+q,h[2]?'! ':'+ '));b2=h[1]+h[3]});for(;b2<e1;b2++)out(line(LB,b2,'  '))}
        }
      });
      return 1;
    }
    function side(LA,LB,S){ /* -y: two columns, the gutter between saying which side changed */
      var w=o.width,t=o.t?1:o.tabsize,tg=t+3,un=(w>>1)+(tg>>1)+(w&tg&1),off=un-un%t,hw=off<=3||w<=off?0:Math.min(off-3,w-off),c2o=hw?off:w,ts=o.tabsize;
      function tabTo(from,to){var s='';if(!o.t)for(var tab=from+ts-from%ts;tab<=to;tab+=ts){s+='\t';from=tab}while(from++<to)s+=' ';return [s,to]}
      function half(text,bound){
        var inp=0,outp=0,s='';
        for(var i=0;i<text.length;i++){
          var c=text.charAt(i);
          if(c==='\t'){var sp=ts-inp%ts;if(inp===outp){var stop=outp+sp;if(o.t){if(bound<stop)stop=bound;for(;outp<stop;outp++)s+=' '}else if(stop<bound){outp=stop;s+='\t'}}inp+=sp}
          else if(inp++<bound){outp=inp;s+=c}
        }
        return [s,outp];
      }
      function row(l,sep,r,lnl,rnl){ /* lnl, rnl: whether each side's line ends in a newline */
        var s='',col=0,nl=false;
        if(l!==null){nl=lnl;var h=half(l,hw);s+=h[0];col=h[1]}
        if(sep!==' '){var tt=tabTo(col,Math.floor((hw+c2o-1)/2));if(sep==='|'&&nl!==rnl)sep=nl?'/':'\\';s+=tt[0]+sep;col=tt[1]+1}
        if(r!==null){nl=nl||rnl;if(r!==''){var t2=tabTo(col,c2o);s+=t2[0];col=t2[1];s+=half(r,hw)[0]}}
        out(s+(nl?'\n':''));
      }
      function nlA(i){return !(LA.open&&i===LA.length-1)}function nlB(i){return !(LB.open&&i===LB.length-1)}
      var a=0,b=0;
      function common(n){for(var q=0;q<n;q++,a++,b++){if(o.suppress)continue;if(o.left)row(LA[a],'(',null,nlA(a),false);else row(LA[a],' ',LB[b],nlA(a),nlB(b))}}
      S.forEach(function(h){
        common(h[0]-a);
        var both=Math.min(h[2],h[3]);
        for(var q=0;q<both;q++,a++,b++)row(LA[a],'|',LB[b],nlA(a),nlB(b));
        for(;q<h[2];q++,a++)row(LA[a],'<',null,nlA(a),false);
        for(q=both;q<h[3];q++,b++)row(null,'>',LB[b],false,nlB(b));
      });
      common(LA.length-a);
    }
    function dirs(da,db,na,nb,top){ /* two folders: each name in either, in order */
      var ka=Object.keys(da.kids),kb=Object.keys(db.kids),all=ka.concat(kb.filter(function(x){return ka.indexOf(x)<0})).sort(),st=0;
      all=all.filter(function(nm){return !o.x.some(function(p){return P.globRe(p).test(nm)})});
      all.forEach(function(nm){
        var pa=join(na,nm),pb=join(nb,nm),ia=P.has(da.kids,nm),ib=P.has(db.kids,nm);
        if(!ia||!ib){
          if(o.N||(o.unidir&&!ia)){var A2=ia?open(pa):{L:[],date:new Date(0),name:pa},B2=ib?open(pb):{L:[],date:new Date(0),name:pb};if(A2&&B2&&!A2.dir&&!B2.dir){st=Math.max(st,cmpFiles(A2,B2,pa,pb,false))}return}
          out('Only in '+(ia?na:nb)+': '+nm+'\n');st=Math.max(st,1);return;
        }
        var A=open(pa),B=open(pb);
        if(!A||!B){st=2;return}
        if(A.dir&&B.dir){if(o.r)st=Math.max(st,dirs(A.n,B.n,pa,pb,false));else{out('Common subdirectories: '+pa+' and '+pb+'\n')}return}
        if(A.dir||B.dir){out('File '+pa+' is a '+(A.dir?'directory':'regular file')+' while file '+pb+' is a '+(B.dir?'directory':'regular file')+'\n');st=Math.max(st,1);return}
        st=Math.max(st,cmpFiles(A,B,pa,pb,false));
      });
      return st;
    }
    function pair(na,nb){ /* 0, 1 or 2 for one pair of operands */
      var A=open(na),B=open(nb);
      if(!A||!B){
        if(o.N&&(!A&&!P.find(na,true,true)&&B||!B&&!P.find(nb,true,true)&&A)){EV=EV.filter(function(x){return x.e===undefined});if(!A)A={L:[],date:new Date(0),name:na};if(!B)B={L:[],date:new Date(0),name:nb}}
        else return 2;
      }
      if(A.dir&&B.dir)return dirs(A.n,B.n,na,nb,true);
      if(A.dir||B.dir){ /* a folder and a file: the file of that name in the folder */
        var inDir=A.dir?join(na,P.nameOf(nb)):join(nb,P.nameOf(na));
        if(A.dir){na=inDir;A=open(na)}else{nb=inDir;B=open(nb)}
        if(!A||!B)return 2;
        if(A.dir||B.dir)return 2;
      }
      return cmpFiles(A,B,na,nb,true);
    }
    [ops].concat(MORE).forEach(function(pr){status=Math.max(status,pair(pr[0],pr[1]))});
    if(merge!==undefined&&status<2){mergeRun(status);return}
    flush();
    var st=status;P.queue(function(){P.status(st)});
    function sub(L,s0,n){var R=L.slice(s0,s0+n);R.open=!!L.open&&s0+n===L.length&&n>0;return R}
    function mergeRun(st){ /* sdiff -o: each difference shown, and the version to keep asked for at its % prompt */
      var M=MERGE||{LA:open(ops[0]).L,LB:open(ops[1]).L,S:[]},LA=M.LA,LB=M.LB,S=M.S,keep=[],a=0,b=0,idx=0,verbose=true,quit=false;
      var HELPO=['ed:\tEdit then use both versions, each decorated with a header.','eb:\tEdit then use both versions.','el or e1:\tEdit then use the left version.',
        'er or e2:\tEdit then use the right version.','e:\tDiscard both versions then edit a new one.','l or 1:\tUse the left version.','r or 2:\tUse the right version.',
        's:\tSilently include common lines.','v:\tVerbosely include common lines.','q:\tQuit.'];
      function common(n){if(verbose&&n)side(sub(LA,a,n),sub(LB,b,n),[]);for(var q=0;q<n;q++)keep.push(LA[a+q]);a+=n;b+=n}
      function done(code){
        var K=keep.slice();if(!quit&&LA.open&&a===LA.length&&K.length)K.open=true;
        P.writeFile(merge,K);flush();P.queue(function(){P.status(code)});
      }
      function next(){
        if(idx>=S.length){common(LA.length-a);done(st);return}
        var h=S[idx];common(h[0]-a);
        side(sub(LA,a,h[2]),sub(LB,b,h[3]),[[0,0,h[2],h[3]]]);
        ask();
      }
      function ask(){
        var I=P.stdin(); /* the answers come from the standard input: a pipe, or the keyboard */
        if(I){out('%');flush();P.queue(function(){answer(I.length?I.shift():null)});return}
        flush();
        P.ask('%',answer);
        function answer(l){
          if(l===null){done(2);return}
          var c=l.trim(),h=S[idx];
          if(c==='l'||c==='1'||c==='r'||c==='2'){var left=c==='l'||c==='1';for(var q=0;q<(left?h[2]:h[3]);q++)keep.push(left?LA[a+q]:LB[b+q]);a+=h[2];b+=h[3];idx++;next();return}
          if(c==='s'){verbose=false;ask();return}
          if(c==='v'){verbose=true;ask();return}
          if(c==='q'){quit=true;done(2);return}
          HELPO.forEach(function(x){err(x)});ask();
        }
      }
      next();
    }
  }
}
var SHELP=["Usage: sdiff [OPTION]... FILE1 FILE2", "Side-by-side merge of differences between FILE1 and FILE2.", "", "Mandatory arguments to long options are mandatory for short options too.", "  -o, --output=FILE            operate interactively, sending output to FILE", "", "  -i, --ignore-case            consider upper- and lower-case to be the same", "  -E, --ignore-tab-expansion   ignore changes due to tab expansion", "  -Z, --ignore-trailing-space  ignore white space at line end", "  -b, --ignore-space-change    ignore changes in the amount of white space", "  -W, --ignore-all-space       ignore all white space", "  -B, --ignore-blank-lines     ignore changes whose lines are all blank", "  -I, --ignore-matching-lines=RE  ignore changes all whose lines match RE", "      --strip-trailing-cr      strip trailing carriage return on input", "  -a, --text                   treat all files as text", "", "  -w, --width=NUM              output at most NUM (default 130) print columns", "  -l, --left-column            output only the left column of common lines", "  -s, --suppress-common-lines  do not output common lines", "", "  -t, --expand-tabs            expand tabs to spaces in output", "      --tabsize=NUM            tab stops at every NUM (default 8) print columns", "", "  -d, --minimal                try hard to find a smaller set of changes", "  -H, --speed-large-files      assume large files, many scattered small changes", "      --diff-program=PROGRAM   use PROGRAM to compare files", "", "      --help                   display this help and exit", "  -v, --version                output version information and exit", "", "If a FILE is '-', read standard input.", "Exit status is 0 if inputs are the same, 1 if different, 2 if trouble.", "", "Report bugs to: bug-diffutils@gnu.org", "GNU diffutils home page: <https://www.gnu.org/software/diffutils/>", "General help using GNU software: <https://www.gnu.org/gethelp/>"];
function sdiff(W){ /* sdiff: diff's side-by-side output, its own options turned into diff's; -o FILE merges the two, asking at each difference */
  var D2=['-y'],ops=[],merge,end=false;
  var LONG=[['output=','o'],['ignore-case','i'],['ignore-tab-expansion','E'],['ignore-trailing-space','Z'],['ignore-space-change','b'],['ignore-all-space','W'],
    ['ignore-blank-lines','B'],['ignore-matching-lines=','I'],['strip-trailing-cr','cr'],['text','a'],['left-column','l'],['suppress-common-lines','s'],['width=','w'],
    ['expand-tabs','t'],['tabsize=','tabsize'],['minimal','d'],['speed-large-files','H'],['diff-program=',''],['help','help'],['version','version']];
  function usage(m){D.err('sdiff: '+m);D.err('sdiff: Try \'sdiff --help\' for more information.');P.queue(function(){P.status(2)});return false}
  function opt(c,v){
    switch(c){
      case 'o':merge=v;break;
      case 'i':case 'E':case 'Z':case 'b':case 'B':case 'a':case 't':case 'd':D2.push('-'+c);break;
      case 'W':D2.push('-w');break;case 'H':break;
      case 'I':D2.push('-I',v);break;case 'cr':D2.push('--strip-trailing-cr');break;
      case 'l':D2.push('--left-column');break;case 's':D2.push('--suppress-common-lines');break;
      case 'w':if(!/^\d+$/.test(v)||+v<1)return usage('invalid width \''+v+'\'');D2.push('-W',v);break;
      case 'tabsize':D2.push('--tabsize='+v);break;
      case 'help':P.say(SHELP);return 'done';
      case 'version':P.say(['sdiff (GNU diffutils) 3.10','Copyright (C) 2023 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.','This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.','','Written by Thomas Lord.']);return 'done';
    }
  }
  for(var k=0;k<W.length;k++){
    var x=W[k],m;
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(x))){
      var L=LONG.filter(function(l){return l[0].replace(/=$/,'').indexOf(m[1])===0}),ex=L.filter(function(l){return l[0].replace(/=$/,'')===m[1]});
      if(ex.length)L=ex;
      if(L.length!==1){usage(L.length?'option \''+x+'\' is ambiguous':'unrecognized option \''+x+'\'');return}
      var nm=L[0][0],v=m[2];
      if(/=$/.test(nm)&&v===undefined){v=W[++k];if(v===undefined){usage('option \'--'+nm.slice(0,-1)+'\' requires an argument');return}}
      else if(!/=$/.test(nm)&&v!==undefined){usage('option \'--'+nm+'\' doesn\'t allow an argument');return}
      var r=opt(L[0][1],v);if(r===false||r==='done')return;
      continue;
    }
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j);
      if('iEZbWBaltsdH'.indexOf(c)>=0){var r2=opt(c);if(r2===false||r2==='done')return;continue}
      if(c==='v'){opt('version');return}
      if('oIw'.indexOf(c)>=0){var a=j+1<x.length?x.slice(j+1):W[++k];if(a===undefined){usage('option requires an argument -- \''+c+'\'');return}if(opt(c,a)===false)return;break}
      usage('invalid option -- \''+c+'\'');return;
    }
  }
  if(ops.length<2){usage('missing operand after \''+(ops.length?ops[ops.length-1]:'sdiff')+'\'');return}
  if(ops.length>2){usage('extra operand \''+ops[2]+'\'');return}
  if(merge!==undefined){var mn=P.find(merge,true,true);if(mn&&mn.type==='d'||!P.writeFile(merge,[])){D.err('sdiff: '+merge+': '+(mn&&mn.type==='d'?'Is a directory':'Permission denied'));P.queue(function(){P.status(2)});return}}
  diff(D2.concat(['--'],ops),'sdiff',merge);
}
/* ---------- diff3 (GNU diffutils 3.10): MYFILE OLDFILE YOURFILE. OLDFILE against each of the others, as diff does it; the changes
   that touch or overlap in OLDFILE are one block (make_3way_diff), named for the file that differs from the two that agree
   (====1, ====2, ====3) or ==== when all three differ. The default listing (-T), the ed scripts (-e -E -3 -x -X -A, -i) and the
   merged file (-m, by -A unless another of them is given) ---------- */
var D3HELP=["Usage: diff3 [OPTION]... MYFILE OLDFILE YOURFILE","Compare three files line by line.","","Mandatory arguments to long options are mandatory for short options too.",
  "  -A, --show-all              output all changes, bracketing conflicts","","  -e, --ed                    output ed script incorporating changes","                                from OLDFILE to YOURFILE into MYFILE",
  "  -E, --show-overlap          like -e, but bracket conflicts","  -3, --easy-only             like -e, but incorporate only nonoverlapping changes",
  "  -x, --overlap-only          like -e, but incorporate only overlapping changes","  -X                          like -x, but bracket conflicts",
  "  -i                          append 'w' and 'q' commands to ed scripts","","  -m, --merge                 output actual merged file, according to","                                -A if no other options are given","",
  "  -a, --text                  treat all files as text","      --strip-trailing-cr     strip trailing carriage return on input","  -T, --initial-tab           make tabs line up by prepending a tab",
  "      --diff-program=PROGRAM  use PROGRAM to compare files","  -L, --label=LABEL           use LABEL instead of file name","                                (can be repeated up to three times)","",
  "      --help                  display this help and exit","  -v, --version               output version information and exit","","The default output format is a somewhat human-readable representation of",
  "the changes.","","The -e, -E, -x, -X (and corresponding long) options cause an ed script","to be output instead of the default.","",
  "Finally, the -m (--merge) option causes diff3 to do the merge internally","and output the actual merged file.  For unusual input, this is more","robust than using ed.","",
  "If a FILE is '-', read standard input.","Exit status is 0 if successful, 1 if conflicts, 2 if trouble.","","Report bugs to: bug-diffutils@gnu.org",
  "GNU diffutils home page: <https://www.gnu.org/software/diffutils/>","General help using GNU software: <https://www.gnu.org/gethelp/>"];
function hunks(A,B,cr){ /* diff's changes between two lists of lines: [line in A, line in B, deleted, inserted] */
  var cls=new Map(),nx=1;
  function eqv(L){return L.map(function(l,i){var k=(cr?l.replace(/\r$/,''):l)+(L.open&&i===L.length-1?'\u0000':'');var v=cls.get(k);if(v===undefined){v=nx++;cls.set(k,v)}return v})}
  var e0=eqv(A),e1=eqv(B),n0=A.length,n1=B.length,pre=0,suf=0;
  while(pre<n0&&pre<n1&&e0[pre]===e1[pre])pre++;
  while(suf<Math.min(n0,n1)-pre&&e0[n0-1-suf]===e1[n1-1-suf])suf++;
  var cm=analyze(e0.slice(pre,n0-suf),e1.slice(pre,n1-suf),false),chg=[new Uint8Array(n0+2),new Uint8Array(n1+2)];
  chg[0].set(cm[0].subarray(1,n0-suf-pre+1),pre+1);chg[1].set(cm[1].subarray(1,n1-suf-pre+1),pre+1);
  return script(chg[0],chg[1],n0,n1);
}
function diff3(W){
  var o={fmt:'',T:false,cr:false,ed:''},L=[],ops=[],end=false,i,x,m;
  function trouble(t){D.err('diff3: '+t);D.err("diff3: Try 'diff3 --help' for more information.");P.queue(function(){P.status(2)})}
  for(i=0;i<W.length;i++){x=W[i];
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if(x==='--help'){P.say(D3HELP);return}
    if(x==='-v'||x==='--version'){P.say(['diff3 (GNU diffutils) 3.10','Copyright (C) 2023 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.','This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.','','Written by Randy Smith.']);return}
    if((m=/^--label(?:=(.*))?$/.exec(x))){var lv=m[1]!==undefined?m[1]:W[++i];if(lv===undefined){trouble("option '--label' requires an argument");return}L.push(lv);continue}
    if(/^--(merge|initial-tab|text|strip-trailing-cr)$/.test(x)){var k=x.slice(2);if(k==='merge')o.fmt='m';else if(k==='initial-tab')o.T=true;else if(k==='strip-trailing-cr')o.cr=true;continue}
    if(/^--(ed|show-overlap|easy-only|overlap-only|show-all)$/.test(x)){o.ed+={ed:'e','show-overlap':'E','easy-only':'3','overlap-only':'x','show-all':'A'}[x.slice(2)];continue}
    if(/^--/.test(x)){trouble("unrecognized option '"+x+"'");return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='m')o.fmt='m';else if(c==='T')o.T=true;else if(c==='i')o.i=true;else if(c==='a')continue;else if('eE3xXA'.indexOf(c)>=0)o.ed+=c;
      else if(c==='L'){var lv2=x.slice(j+1)||W[++i];if(lv2===undefined){trouble("option requires an argument -- 'L'");return}L.push(lv2);break}
      else{trouble("invalid option -- '"+c+"'");return}}
  }
  if(L.length>3){trouble('too many file label options');return}
  if(ops.length<3){trouble(ops.length?"missing operand after '"+ops[ops.length-1]+"'":"missing operand after 'diff3'");return}
  if(ops.length>3){trouble("extra operand '"+ops[3]+"'");return}
  if(o.ed.replace(/(.)(?=.*\1)/g,'').length>1){trouble('incompatible options');return}
  var e=o.ed.charAt(0),show2=e==='A'||o.fmt==='m'&&!e,flag=show2||e==='E'||e==='X',simple=e==='3',over=e==='x'||e==='X'; /* -A, and -m alone: the old file's lines too */
  if(e&&o.fmt!=='m')o.fmt='e';
  if(o.i&&o.fmt==='m'){trouble('incompatible options');return}
  var need=ops.indexOf('-')>=0;
  if(need)P.input([],go);else go(null);
  function go(IN){
    var F=[];
    for(var k=0;k<3;k++){
      var nm=ops[k];
      if(nm==='-'){var T=(IN||[]).slice();T.open=!!(IN&&IN.open);F.push(T);continue}
      var n=P.find(nm,true,true);
      if(!n||n.type!=='d'&&P.unread(n).prot){D.err('diff: '+nm+': '+(n||P.shut(nm)?'Permission denied':'No such file or directory'));D.err("diff3: subsidiary program 'diff' failed (exit status 2)");P.queue(function(){P.status(2)});return}
      if(n.type==='d'){D.err('diff3: '+nm+': Is a directory');P.queue(function(){P.status(2)});return}
      F.push(P.text(n));
    }
    var name=[L[0]||ops[0],L[1]||ops[1],L[2]||ops[2]];
    /* the two diffs from OLDFILE: thread 0 to MYFILE, thread 1 to YOURFILE; each hunk [old low, old high, other low, other high], 1-based, high = low-1 when empty */
    var TH=[hunks(F[1],F[0],o.cr),hunks(F[1],F[2],o.cr)].map(function(S){return S.map(function(h){return [h[0]+1,h[0]+h[2],h[1]+1,h[1]+h[3]]})});
    var B=[],at=[0,0],last=[0,0,0,0]; /* last: the previous block's ends (high) in files 1, 2, 3 and its old end, for the offsets between blocks */
    var lastHigh={0:0,1:0,2:0};
    while(at[0]<TH[0].length||at[1]<TH[1].length){
      var t=at[0]>=TH[0].length?1:at[1]>=TH[1].length?0:(TH[0][at[0]][0]>TH[1][at[1]][0]?1:0);
      var use=[[],[]],hw=TH[t][at[t]][1];use[t].push(TH[t][at[t]++]);
      var ot=t^1;
      while(at[ot]<TH[ot].length&&TH[ot][at[ot]][0]<=hw+1){
        var h=TH[ot][at[ot]++];use[ot].push(h);
        if(hw<h[1]){t^=1;hw=h[1]}
        ot=t^1;
      }
      var lowc=Math.min.apply(null,[0,1].filter(function(q){return use[q].length}).map(function(q){return use[q][0][0]})),highc=hw,R={1:[lowc,highc]};
      [0,1].forEach(function(q){var f=q?2:0; /* the file's range: its hunks' ranges, moved by where they start against the old file's */
        if(!use[q].length){R[f]=[lowc+lastHigh[f]-lastHigh[1],highc+lastHigh[f]-lastHigh[1]];return}
        var a=use[q][0],z=use[q][use[q].length-1];
        R[f]=[a[2]-a[0]+lowc,z[3]-z[1]+highc];
      });
      function lines(f){return F[f].slice(R[f][0]-1,R[f][1])}
      var kind=!use[0].length?3:!use[1].length?1:(lines(0).join('\n')===lines(2).join('\n')&&R[0][1]-R[0][0]===R[2][1]-R[2][0]?2:0);
      B.push({R:R,kind:kind});
      lastHigh={0:R[0][1],1:R[1][1],2:R[2][1]};
    }
    if(o.fmt==='m')merge();else if(o.fmt==='e')ed();else listing();
    function pick(b){ /* is the block in the merge or the script, and is it a conflict: null, or {conflict} */
      if(b.kind===1)return null;
      if(b.kind===2)return show2?{conflict:true}:null;
      if(b.kind===3)return over?null:{conflict:false};
      return simple?null:{conflict:flag};
    }
    function ed(){ /* the blocks last first, so each command's line numbers still hold */
      var out=[],conflicts=0;
      function dots(f,r){var lead=false;for(var q=r[0];q<=r[1];q++){var l=F[f][q-1];if(l.charAt(0)==='.'){lead=true;l='.'+l}out.push(l)}return lead}
      function undot(lead,start,num){out.push('.');if(lead)out.push(num===1?start+'s/^\\.//':start+','+(start+num-1)+'s/^\\.//')}
      function cnt(r){return r[1]-r[0]+1}
      B.slice().reverse().forEach(function(b){
        var p=pick(b);if(!p)return;
        var l0=b.R[0][0],h0=b.R[0][1];
        if(p.conflict){
          conflicts++;
          out.push(h0+'a');var lead=false;
          if(b.kind===0){if(show2){out.push('||||||| '+name[1]);lead=dots(1,b.R[1])}out.push('=======');lead=dots(2,b.R[2])||lead}
          out.push('>>>>>>> '+name[2]);undot(lead,h0+2,cnt(b.R[1])+cnt(b.R[2])+1);
          out.push((l0-1)+'a','<<<<<<< '+(b.kind===0?name[0]:name[1]));lead=false;
          if(b.kind===2){lead=dots(1,b.R[1]);out.push('=======')}
          undot(lead,l0+1,cnt(b.R[1]));
        }
        else if(!cnt(b.R[2]))out.push(l0===h0?l0+'d':l0+','+h0+'d');
        else{out.push(h0-l0===-1?h0+'a':h0===l0?h0+'c':l0+','+h0+'c');undot(dots(2,b.R[2]),l0,cnt(b.R[2]))}
      });
      if(o.i)out.push('w','q');
      P.say(out);
      P.queue(function(){P.status(conflicts?1:0)});
    }
    function listing(){
      var out=[],pre=o.T?'\t':'  ';
      B.forEach(function(b){
        var odd=b.kind?b.kind-1:-1,skip=b.kind===0?3:odd===0?1:0,order=odd===1?[0,2,1]:[0,1,2];
        out.push('===='+(b.kind?b.kind:''));
        order.forEach(function(f){
          var r=b.R[f];out.push((f+1)+':'+(r[0]-r[1]===1?(r[0]-1)+'a':r[0]===r[1]?r[0]+'c':r[0]+','+r[1]+'c'));
          if(f===skip||r[0]>r[1])return;
          for(var q=r[0];q<=r[1];q++)out.push(pre+F[f][q-1]);
          if(r[1]===F[f].length&&F[f].open)out.push('\\ No newline at end of file');
        });
      });
      P.say(out);
    }
    function merge(){ /* -m: what only MYFILE changed stays, what only YOURFILE changed is taken, the conflicts bracketed */
      var out=[],read=0,conflicts=0;
      B.forEach(function(b){
        var p=pick(b);if(!p)return;
        var conflict=p.conflict,q;
        for(;read<b.R[0][0]-1;read++)out.push(F[0][read]);
        if(conflict){
          conflicts++;
          if(b.kind===0){out.push('<<<<<<< '+name[0]);for(q=b.R[0][0];q<=b.R[0][1];q++)out.push(F[0][q-1])}
          if(show2){out.push((b.kind===0?'||||||| ':'<<<<<<< ')+name[1]);for(q=b.R[1][0];q<=b.R[1][1];q++)out.push(F[1][q-1])}
          out.push('=======');
        }
        for(q=b.R[2][0];q<=b.R[2][1];q++)out.push(F[2][q-1]);
        if(conflict)out.push('>>>>>>> '+name[2]);
        read=b.R[0][1];
      });
      for(;read<F[0].length;read++)out.push(F[0][read]);
      P.say(out);
      P.queue(function(){P.status(conflicts?1:0)});
    }
  }
}
P.command({names:['diff3'],noHelpFlag:true,run:function(a,raw,w){diff3(w.slice(1))}});
P.command({names:['sdiff'],noHelpFlag:true,run:function(a,raw,w){sdiff(w.slice(1))}});
P.command({names:['diff'],noHelpFlag:true,run:function(a,raw,w){diff(w.slice(1))}});
})(window.Phosphor);
