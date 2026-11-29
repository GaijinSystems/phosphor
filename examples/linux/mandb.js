/* PHOSPHOR-9 terminal: machine "linux", man-db 2.13.1's man, whatis and apropos over the machine's own manual pages and man-db's
   index of them (manpages.js, made by _build/build.sh). man finds a page as man-db does: in the sections of /etc/manpath.config
   (1 n l 8 3 0 2 3type 3posix 3pm 3perl 3am 5 4 9 6 7), ignoring case but preferring a name of the same case, following the links
   and .so pages to the page itself, and formats it with the machine's groff (groff.js) as man-db 2.13 runs it with LANG=C.UTF-8:
   preconv -e UTF-8, the preprocessors the page's first line asks for (tbl when it names none), and nroff -mandoc -rLL=Nn -rLT=Nn
   -Tutf8, N one less than the width (MANWIDTH, else COLUMNS, else the terminal's, else 80), with runs of blank lines squeezed to
   one. To the terminal the page goes to the pager ($MANPAGER, $PAGER, else pager, which is less) with man-db's prompt; anywhere else without bold and underlining
   (GROFF_NO_SGR=1, then col -b -p -x). whatis and apropos read the index in its own order, as man-db's database gives its keys.
   Loaded with manpages.js; where that has not been made, man, whatis and apropos give the summaries in commands.js.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
'use strict';
var D=P.debian,TE=D.TE,TD=D.TD;
var ORDER=['1','n','l','8','3','0','2','3type','3posix','3pm','3perl','3am','5','4','9','6','7'];
var DB=null,BYKEY=null,TREE=null,ROWS=null;
function err(s){P.typeLine(s,'err')}
function setUp(db){ /* the index by name, and the files by name */
  if(DB)return;DB=db;BYKEY=Object.create(null);TREE=Object.create(null);
  ROWS=db.index.filter(function(r){return r.key});
  ROWS.forEach(function(r){var k=r.key.split('~')[0].toLowerCase();(BYKEY[k]=BYKEY[k]||[]).push(r)});
  Object.keys(db.files).concat(Object.keys(db.links)).forEach(function(p){
    var m=/^man([^\/]+)\/(.+)\.([^.\/]+)\.gz$/.exec(p);if(!m)return;
    var k=m[2].toLowerCase();(TREE[k]=TREE[k]||[]).push({name:m[2],ext:m[3],sec:m[1],path:p});
  });
}
function width(){ /* man-db's get_line_length: MANWIDTH, COLUMNS, the terminal's size (the serial console has none), 80 */
  var E=D.envAll(),n;
  [E.MANWIDTH,E.COLUMNS].some(function(v){if(/^\d+$/.test(v||'')&&+v>0){n=+v;return true}return false});
  if(!n&&!P.piped()&&D.TT&&D.TT.cols>0)n=D.TT.cols;
  return n||80;
}
/* ---------- finding a page ---------- */
function norm(dir,t){ /* a link's target, as a path under /usr/share/man */
  if(t.indexOf('/usr/share/man/')===0)return t.slice(15);
  if(t.charAt(0)==='/')return null;
  var R=dir?dir.split('/'):[];t.split('/').forEach(function(s){if(s==='..')R.pop();else if(s&&s!=='.')R.push(s)});return R.join('/');
}
function ult(p){ /* man-db's ult_src: through links and .so to the file that is the page, or null */
  for(var n=0;n<10&&p;n++){
    if(DB.links[p]!==undefined){p=norm(p.replace(/\/[^\/]*$/,''),DB.links[p]);continue}
    var b=DB.files[p];if(!b)return null;
    var first=TD.decode(b.subarray(0,Math.min(b.length,512))).split('\n')[0],m=/^\.so\s+(\S+)/.exec(first);
    if(!m)return p;
    var t=soPath(m[1]);if(!t)err("man: can't resolve "+m[1]);p=t;
  }
  return null;
}
function soPath(x){var t=x.replace(/^\/usr\/share\/man\//,'');return DB.files[t+'.gz']||DB.links[t+'.gz']!==undefined?t+'.gz':DB.files[t]||DB.links[t]!==undefined?t:null} /* .so name: the file, or name.gz */
function inline(b,depth){ /* zsoelim: a .so request further down the page is replaced by the page it names */
  var s=TD.decode(b);if(!/(^|\n)\.so\s/.test(s)||depth>5)return b;
  return TE.encode(s.split('\n').map(function(l,i){
    var m=/^\.so\s+(\S+)/.exec(l);if(!m)return l;
    var t=soPath(m[1]),u=t&&ult(t);if(!u){err("man: can't resolve "+m[1]);return ''}
    return TD.decode(inline(DB.files[u],depth+1)).replace(/\n$/,'');
  }).join('\n'));
}
function inSec(c,S){return !S||S.some(function(s){return c.ext===s||c.sec===s})}
function find(name,S,exact){ /* the pages named name, best first: [{name, ext, path: the page itself}] */
  var k=name.toLowerCase(),C=[],seen={};
  function add(c){if(!inSec(c,S)||(!S&&ORDER.indexOf(c.sec)<0))return;if(exact&&c.name!==name)return;var u=ult(c.path);if(!u||seen[u])return;seen[u]=true;C.push({name:c.name,ext:c.ext,sec:c.sec,path:u})}
  var all=[];
  (TREE[k]||[]).forEach(function(c){all.push(c)});
  (BYKEY[k]||[]).forEach(function(r){if(r.id==='C'&&r.ptr)all.push({name:r.name,ext:r.ext,sec:r.sec,path:'man'+r.sec+'/'+r.ptr+'.'+r.ext+'.gz'})});
  all.sort(function(a,b){
    var x=(a.name===name?0:1)-(b.name===name?0:1);if(x)return x; /* the name as typed first */
    var o=(S||ORDER),ia=o.indexOf(a.sec)<0?o.indexOf(a.ext):o.indexOf(a.sec),ib=o.indexOf(b.sec)<0?o.indexOf(b.ext):o.indexOf(b.sec);if(ia!==ib)return ia-ib;
    x=(a.ext===a.sec?0:1)-(b.ext===b.sec?0:1);if(x)return x;
    return a.ext<b.ext?-1:a.ext>b.ext?1:a.path<b.path?-1:1;
  }).forEach(add);
  if(!C.length){var m=/^(.+)\.([^.]+)$/.exec(name);if(m&&(ORDER.indexOf(m[2])>=0||/^\d/.test(m[2])))return find(m[1],[m[2]],exact).filter(function(c){return c.ext===m[2]})} /* ls.1 */
  return C;
}
/* ---------- formatting ---------- */
function source(b){ /* manconv -f UTF-8:ISO-8859-1 -t UTF-8: UTF-8 as it is, anything else read as Latin-1 */
  try{new TextDecoder('utf-8',{fatal:true}).decode(b);return b}catch(e){var s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return TE.encode(s)}
}
function format(bytes,sgr){ /* a promise of {out, err}: the page as man-db's pipeline gives it */
  var W=width(),E=Object.assign({},D.envAll(),{GROFF_BIN_PATH:'/usr/bin',MAN_NO_LOCALE_WARNING:'1',LESSCHARSET:'utf-8'});
  if(!sgr)E.GROFF_NO_SGR='1';
  var o={cwd:P.st.cwd,env:E,read:readFile},errs=[];
  var first=TD.decode(bytes.subarray(0,Math.min(bytes.length,200))).split('\n')[0],m=/^'\\" (\S+)/.exec(first),pre=m?m[1]:'t';
  var steps=[['preconv',['preconv','-e','UTF-8']]];
  pre.split('').forEach(function(c){if(c==='t')steps.push(['tbl',['tbl']]);else if(c==='e')steps.push(['eqn',['eqn','-Tutf8']]);else if(c==='p')steps.push(['pic',['pic']])});
  steps.push(['groff',['groff','-Tutf8','-mtty-char','-mandoc','-rLL='+(W-1)+'n','-rLT='+(W-1)+'n']]);
  var data=source(inline(bytes,0));
  return steps.reduce(function(pr,s){return pr.then(function(){return D.groffRun(s[0],s[1],data,o).then(function(r){data=r.out;if(r.err&&r.err.length)errs.push(TD.decode(r.err))})})},Promise.resolve())
    .then(function(){return {out:squeeze(TD.decode(data)),err:errs.join('')}});
}
function squeeze(t){ /* man-db's squeeze_blank_lines, after the formatter: a run of blank lines becomes one */
  var was=false;return t.split('\n').filter(function(l,i,A){var b=!/\S/.test(l)&&i<A.length-1;var drop=b&&was;was=b;return !drop}).join('\n');
}
function readFile(abs){ /* a file troff opens: the machine's */
  var n=P.unread(P.find(abs));if(!n||n.prot)return n&&n.prot&&n.type==='f'?'denied':null;
  if(n.type==='d')return 'dir';if(n.type!=='f')return null;
  return D.bytesOf(P.text(n)||[]);
}
function col(t){ /* col -b -p -x: each column keeps the last character written there; no trailing blanks */
  return t.split('\n').map(function(l){
    if(l.indexOf('\b')<0)return l.replace(/ +$/,'');
    var A=[],k=0,ch=Array.from(l);
    ch.forEach(function(c){if(c==='\b'){if(k>0)k--}else{A[k++]=c}});
    for(var i=0;i<A.length;i++)if(A[i]===undefined)A[i]=' ';
    return A.join('').replace(/ +$/,'');
  }).join('\n');
}
function marked(l){ /* SGR to the terminal's marks: bold \u0005 1, underline \u0005 4, reverse \u0005 2 */
  var b=false,u=false,r=false,o='',was='z';
  l.replace(/\x1b\[([0-9;]*)m|\x1b\[[0-9;]*[A-Za-z]|[^\x1b]+|\x1b/g,function(x,c){
    if(c!==undefined){
      (c===''?['0']:c.split(';')).forEach(function(n){n=+n;if(n===0)b=u=r=false;else if(n===1)b=true;else if(n===22)b=false;else if(n===4)u=true;else if(n===24)u=false;else if(n===7)r=true;else if(n===27)r=false});
      return '';
    }
    if(x.charAt(0)==='\x1b')return '';
    var k=r?'2':u?'4':b?'1':'z';if(k!==was){o+='\u0005'+k;was=k}o+=x;return '';
  });
  if(was!=='z')o+='\u0005z';
  return o;
}
function lines(t){var L=t.split('\n');if(L[L.length-1]==='')L.pop();return L}
/* ---------- man ---------- */
var MANUSE=['Usage: man [-dDfkKlwWciIau7tZ?V] [-C FILE] [-R ENCODING] [-L LOCALE]','            [-m SYSTEM[,...]] [-M PATH] [-S LIST] [-e EXTENSION]',
  '            [--warnings[=WARNINGS]] [--regex] [--wildcard] [--names-only]','            [--no-subpages] [-P PAGER] [-r STRING] [-E ENCODING]',
  '            [--no-hyphenation] [--no-justification] [-p STRING] [-T[DEVICE]]','            [-H[BROWSER]] [-X[RESOLUTION]] [-Z] [-C FILE] [--help] [--usage] [--version]','            [SECTION] PAGE...'];
var MANHELP=['Usage: man [OPTION...] [SECTION] PAGE...','','  -C, --config-file=FILE     use this user configuration file','  -d, --debug                emit debugging messages',
  '  -D, --default              reset all options to their default values','      --warnings[=WARNINGS]  enable warnings from groff','',' Main modes of operation:',
  '  -f, --whatis               equivalent to whatis','  -k, --apropos              equivalent to apropos','  -K, --global-apropos       search for text in all pages',
  '  -l, --local-file           interpret PAGE argument(s) as local filename(s)','  -w, --where, --path, --location','                             print physical location of man page(s)',
  '  -W, --where-cat, --location-cat','                             print physical location of cat file(s)','','  -c, --catman               used by catman to reformat out of date cat pages',
  '  -R, --recode=ENCODING      output source page encoded in ENCODING','',' Finding manual pages:','  -L, --locale=LOCALE        define the locale for this particular man search',
  '  -m, --systems=SYSTEM       use manual pages from other systems','  -M, --manpath=PATH         set search path for manual pages to PATH','',
  '  -S, -s, --sections=LIST    use colon separated section list','','  -e, --extension=EXTENSION  limit search to extension type EXTENSION','',
  '  -i, --ignore-case          look for pages case-insensitively (default)','  -I, --match-case           look for pages case-sensitively','',
  '      --regex                show all pages matching regex','      --wildcard             show all pages matching wildcard','',
  '      --names-only           make --regex and --wildcard match page names only,','                             not descriptions','',
  '  -a, --all                  find all matching manual pages','  -u, --update               force a cache consistency check','',
  "      --no-subpages          don't try subpages, e.g. 'man foo bar' => 'man",'                             foo-bar\'','',' Controlling formatted output:',
  '  -P, --pager=PAGER          use program PAGER to display output','  -r, --prompt=STRING        provide the `less\' pager with a prompt','',
  '  -7, --ascii                display ASCII translation of certain latin1 chars','  -E, --encoding=ENCODING    use selected output encoding',
  '      --no-hyphenation, --nh turn off hyphenation','      --no-justification,                              --nj   turn off justification',
  '  -p, --preprocessor=STRING  STRING indicates which preprocessors to run:','                             e - [n]eqn, p - pic, t - tbl,','g - grap, r - refer, v - vgrind','',
  '  -t, --troff                use groff to format pages','  -T, --troff-device[=DEVICE]   use groff with selected device','',
  '  -H, --html[=BROWSER]       use www-browser or BROWSER to display HTML output','  -X, --gxditview[=RESOLUTION]   use groff and display through gxditview',
  '                             (X11):','                             -X = -TX75, -X100 = -TX100, -X100-12 = -TX100-12','  -Z, --ditroff              use groff and force it to produce ditroff','',
  '  -?, --help                 give this help list','      --usage                give a short usage message','  -V, --version              print program version','',
  'Mandatory or optional arguments to long options are also mandatory or optional','for any corresponding short options.','','Report bugs to cjwatson@debian.org.'];
var LONGS=['config-file=','debug','default','warnings','whatis','apropos','global-apropos','local-file','where','path','location','where-cat','location-cat','catman','recode=','locale=',
  'systems=','manpath=','sections=','extension=','ignore-case','match-case','regex','wildcard','names-only','all','update','no-subpages','pager=','prompt=','ascii','encoding=',
  'no-hyphenation','nh','no-justification','nj','preprocessor=','troff','troff-device','html','gxditview','ditroff','help','usage','version'];
function argpSay(me){return function(t){err(me+': '+t);err("Try '"+me+" --help' or '"+me+" --usage' for more information.");P.queue(function(){P.status(1)});return null}}
function isSection(x){return ORDER.indexOf(x)>=0||/^[0-9][a-z0-9]*$/i.test(x)}
function man(a,raw,w){
  var g=D.gopts('man',w.slice(1),'C:dDfkKlwWciIau7tZ?VR:L:m:M:S:s:e:P:r:E:p:THX',LONGS,'CRLmMSsePrEp',null,argpSay('man'));
  if(!g)return;
  var o=g.o,v=g.v;
  if(o['?']||o.help){P.say(MANHELP);return}
  if(o.usage){P.say(MANUSE);return}
  if(o.V||o.version){P.say(['man 2.13.1']);return}
  if(o.k||o.apropos){search('apropos',w.slice(1).filter(function(x){return !/^-(k|-apropos)$/.test(x)}));return}
  if(o.f||o.whatis){search('whatis',w.slice(1).filter(function(x){return !/^-(f|-whatis)$/.test(x)}));return}
  var ops=g.ops.slice(),S=null,sv=v.S||v.s||v.sections,where=o.w||o.where||o.path||o.location,all=o.a||o.all,exact=o.I||o['match-case'],local=o.l||o['local-file'];
  if(sv)S=sv.split(/[:,]/).filter(Boolean);
  if(!ops.length){err('What manual page do you want?');err("For example, try 'man man'.");P.queue(function(){P.status(1)});return}
  if(!S&&!local&&ops.length>1&&isSection(ops[0]))S=[ops.shift()];
  else if(!S&&!local&&ops.length===1&&isSection(ops[0])&&!find(ops[0],null).length){ /* man 5 */
    err('No manual entry for '+ops[0]);err('(Alternatively, what manual page do you want from section '+ops[0]+'?)');err("For example, try 'man man'.");P.queue(function(){P.status(1)});return}
  var J=[],bad=false; /* the pages to show, in order: {title, path (under /usr/share/man) or bytes (a file of the machine's)} */
  for(var i=0;i<ops.length;i++){var x=ops[i];
    if(local||x.indexOf('/')>=0){ /* a file name: the file itself */
      var n=P.unread(P.find(x));
      if(!n||n.type!=='f'||n.prot){err('man: '+x+': '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));if(!local)err('No manual entry for '+x);bad=true;continue}
      J.push({title:x,bytes:D.bytesOf(P.text(n)||[]),file:x});continue;
    }
    if(i+1<ops.length&&!o['no-subpages']){var sub=find(x+'-'+ops[i+1],S,exact);if(!sub.length)sub=find(x+'_'+ops[i+1],S,exact);if(sub.length){J.push(pg(sub[0]));i++;continue}} /* man git commit: git-commit */
    var C=find(x,S,exact);
    if(!C.length){err('No manual entry for '+x+(S&&S.length===1?' in section '+S[0]:''));bad=true;continue}
    (all?C:C.slice(0,1)).forEach(function(c){J.push(pg(c))});
  }
  function pg(c){return {title:c.name+'('+c.ext+')',path:c.path}}
  if(where){J.forEach(function(j){P.typeLine(j.file?j.file:'/usr/share/man/'+j.path)});if(bad)P.queue(function(){P.status(16)});return}
  if(!J.length){P.queue(function(){P.status(16)});return}
  var tty=!P.piped(),E=D.envAll(),pager=(v.P||v.pager||E.MANPAGER||E.PAGER||'pager').trim(),pw=(pager.split(/\s+/)[0]||'').replace(/^.*\//,'');
  var ok=true;
  P.queue(function(){if(!D.groffRun)return P.load(['groff.js']).then(function(x){ok=x})});
  P.queue(function(){if(tty&&/^(less|pager)$/.test(pw)&&!D.lessView)return P.load(['tools.js'])});
  P.queue(function(){
    if(!ok||!D.groffRun){err('man: command exited with status 127: /usr/bin/nroff -mandoc -Tutf8');P.queue(function(){P.status(3)});return} /* no groff.js: no formatter */
    var quit=false;
    J.forEach(function(j,k){
      var res=null;
      if(k&&tty)P.ask('--Man-- next: '+j.title+' [ view (return) | skip (Ctrl-D) | quit (Ctrl-C) ]',function(l){if(l===P.INT)quit=true;else if(l===null)j.skip=true},true);
      P.queue(function(){if(quit||j.skip)return;return format(j.bytes||DB.files[j.path],tty).then(function(r){res=r},function(e){res={out:'',err:'man: '+(e&&e.message||e)+'\n'}})});
      P.queue(function(){
        if(quit||j.skip||!res)return;
        if(res.err)lines(res.err).forEach(err);
        if(!tty){P.say(lines(col(res.out)));return}
        var L=lines(res.out),M=L.map(marked);
        if(/^(less|pager)$/.test(pw)&&D.lessView){
          var B=[],t=0;L.forEach(function(l){t+=TE.encode(l).length+1;B.push(t)});
          var title=j.file||j.title.replace(/\)$/,')');
          D.lessView({name:'',L:M,pipe:true,icase:true,prompt:function(top,bot,n,end,known){
            var pct=known&&!end?' '+Math.floor((bot>0?B[bot-1]:0)*100/Math.max(1,t))+'%':'';
            return ' Manual page '+title+' line '+(top+1)+(known?'/'+n:'')+(end?' (END)':pct)+' (press h for help or q to quit)'}});
        }
        else P.say(M); /* cat, or another pager: the page as it is */
      });
    });
    if(bad)P.queue(function(){P.status(16)});
  });
}
/* ---------- whatis and apropos ---------- */
function shown(r){ /* a whatis reference (C) is shown as the page it points to */
  if(r.id!=='C'||!r.ptr)return r;
  var t=(BYKEY[r.ptr.toLowerCase()]||[]).filter(function(x){return x.name===r.ptr&&x.ext===r.ext&&x.id!=='C'})[0];
  return t||r;
}
function row(r,W){ /* whatis.c's display: a name longer than half the line is cut, and so is a line longer than it, in bytes */
  var n=r.name;if(TE.encode(n).length>W/2)n=cut(n,Math.floor(W/2)-3)+'...';
  var l=(n+' ('+r.ext+')').padEnd(20)+' - '+r.what;return TE.encode(l).length>W?cut(l,W-3)+'...':l;
}
function cut(s,n){var b=TE.encode(s).subarray(0,n),k=b.length;while(k>0&&(b[k-1]&0xC0)===0x80)k--;if(k>0&&b[k-1]>=0xC0){var need=b[k-1]>=0xF0?4:b[k-1]>=0xE0?3:2;if(b.length-(k-1)<need)return TD.decode(b.subarray(0,k-1))}return TD.decode(b)}
function wild(p){ /* fnmatch(3) as a RegExp (D.safeRe: *a*a*a*b cannot freeze the page); a [ with no ] to close it is itself */
  try{return D.safeRe('^'+p.replace(/[.+^${}()|\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.').replace(/\[!/g,'[^')+'$','i')}
  catch(e){return D.safeRe('^'+p.replace(/[.+^${}()|\\[\]]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$','i')}
}
function words(t){return t.split(/[^A-Za-z0-9_]+/).filter(Boolean)}
function search(me,W0){
  var LONG=me==='whatis'?['debug','verbose','regex','wildcard','sections=','section=','systems=','manpath=','locale=','config-file=','long','help','usage','version']:
    ['debug','verbose','regex','exact','wildcard','and','long','sections=','section=','systems=','manpath=','locale=','config-file=','help','usage','version'];
  var g=D.gopts(me,W0,me==='whatis'?'dvrwls:m:M:L:C:?V':'dvrewals:m:M:L:C:?V',LONG,'smMLC',null,argpSay(me));
  if(!g)return;
  var o=g.o,v=g.v;
  if(o.V||o.version){P.say([me+' 2.13.1']);return}
  if(o['?']||o.help||o.usage){P.say(me==='whatis'?['Usage: whatis [OPTION...] KEYWORD...']:['Usage: apropos [OPTION...] KEYWORD...']);return}
  var K=g.ops;
  if(!K.length){P.say([me+' what?']);P.queue(function(){P.status(1)});return}
  var sv=v.s||v.sections||v.section,S=sv?sv.split(/[:,]/).filter(Boolean):null,Wd=width(),long=o.l||o.long;
  var rx=o.r||o.regex,wc=o.w||o.wildcard,ex=o.e||o.exact,and=o.a||o.and;
  var RX=new Map(); /* each keyword's expression (-r, -w, or apropos's own), made once: null for one that is no expression */
  function re(k,f){if(!RX.has(k)){var x=null;try{x=f(k)}catch(e){}RX.set(k,x)}return RX.get(k)}
  function rxOf(k){return D.safeRe(k,'i')}
  function test(k,r,t){ /* does keyword k pick index row r (t: what it shows) */
    if(me==='whatis'){
      if(rx){var q0=re(k,rxOf);return !!q0&&q0.test(r.name)}
      if(wc){var w0=re('\u0000'+k,function(){return wild(k)});return !!w0&&w0.test(r.name)}
      return r.name.toLowerCase()===k.toLowerCase();
    }
    if(ex)return r.name.toLowerCase()===k.toLowerCase()||words(t.what).some(function(x){return x.toLowerCase()===k.toLowerCase()});
    if(wc){var w=re('\u0000'+k,function(){return wild(k)});if(!w)return false;return w.test(r.name)||words(t.what).some(function(x){return w.test(x)})}
    var q=re(k,rxOf);return !!q&&(q.test(r.name)||q.test(t.what));
  }
  var out=[],got={};
  function emit(r,t){var id=t.name+'\u0000'+t.ext;if(got[id])return;got[id]=true;out.push(long?(t.name+' ('+t.ext+')').padEnd(20)+' - '+t.what:row(t,Wd))}
  var found=K.map(function(){return false});
  if(me==='whatis'){ /* each name in turn */
    K.forEach(function(k,i){
      ROWS.forEach(function(r){var t=shown(r);if(r.id==='C'&&t===r)return;if(S&&!inSec(t,S))return;if(test(k,r,t)){found[i]=true;emit(r,t)}});
      if(!found[i])err(k+': nothing appropriate.');
    });
  }
  else{ /* every row, in the index's order, that any keyword picks (all of them, with -a) */
    ROWS.forEach(function(r){var t=shown(r);if(r.id==='C'&&t===r)return;if(S&&!inSec(t,S))return;
      var hit=K.map(function(k){return test(k,r,t)});
      if(and?hit.every(Boolean):hit.some(Boolean)){hit.forEach(function(h,i){if(h)found[i]=true});emit(r,t)}});
    if(!and)K.forEach(function(k,i){if(!found[i])err(k+': nothing appropriate.')});
    else if(!out.length)err(K.join(' ')+': nothing appropriate.');
  }
  if(out.length)P.say(out);
  if(!out.length)P.queue(function(){P.status(16)});
}
D.manDb={
  ready:function(){return D.manpages().then(function(db){setUp(db)})},
  man:man,whatis:function(w){search('whatis',w.slice(1))},apropos:function(w){search('apropos',w.slice(1))}
};
});
