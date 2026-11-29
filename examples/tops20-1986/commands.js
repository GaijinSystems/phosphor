/* PHOSPHOR-9 terminal: machine "tops20-1986", the TOPS-20 EXEC: its commands, recognition with
   escape and guide words, and ? for what can come next.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The command names, guide words and messages are the EXEC's, checked against TOPS-20 running
   under KLH10 and against the 6.1 EXEC's own source; the help texts are this terminal's. */
(function(P){
'use strict';
var MON=' DEC20, TOPS-20 Monitor 6.1(7030)',EXEC=' TOPS-20 Command processor 6.1(273)';
var JOB=23,TTY=12,DIRNO=412;
var S={on:true,last:null,read:false,en:false,home:''}; /* logged in; the last login; the letter read; ENABLEd; the home of who is logged in */
var GUEST={user:'guest',home:'/guest'}; /* who the terminal logs in as, from the setup */
function up(s){return String(s).toUpperCase()}
function say(L){P.say(L)}
function err(s){P.typeLine(s,'err');P.status(1)}
var MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAY3=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function dt(d){return day(d)+' '+tod(d)} /* ODTIM: date and time, as the EXEC's %D %E give them */
function day(d){return d.getDate()+'-'+MON3[d.getMonth()]+'-'+String(d.getFullYear()).slice(2)}
function tod(d){return P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds())}
function hms(ms){var s=Math.floor(ms/1000);return Math.floor(s/3600)+':'+P.p2(Math.floor(s/60)%60)+':'+P.p2(s%60)}
function me(){return up(P.st.user)}

/* ---------- names: PS:<DIR.SUB>NAME.TYP.GEN, logical names, and the folders behind them ---------- */
var LOGICAL={sys:['/subsys','/games'],games:['/games'],system:['/system'],doc:['/documentation'],mail:['/mail']};
var JOBLOG={}; /* the job's own logical names, from DEFINE: {name:{dirs,text}}; LOGOUT clears them */
/* the system-wide names. HLP: is SYS:, so the help files are the .HLP files in PS:<SUBSYS> beside their programs, and a
   job's own SYS: is searched for them too (INFORMATION LOGICAL-NAMES SYSTEM, TOPS-20 6.1 installed from DEC's tapes, under KLH10) */
function sysLogical(n){return n==='hlp'?logical('sys'):P.has(LOGICAL,n)?LOGICAL[n]:null}
function sysText(n){return n==='hlp'?'SYS:':n==='ps'?'PS:':LOGICAL[n].map(dirName).join(',')}
function logical(n){return P.has(JOBLOG,n)?JOBLOG[n].dirs:sysLogical(n)}
function dirName(abs){return 'PS:<'+(abs==='/'?'ROOT-DIRECTORY':up(abs.slice(1)).replace(/\//g,'.'))+'>'}
function folder(abs){var n=P.find(abs,true);return n&&n.type==='d'?n:null}
function parse(spec,dflt){ /* {dirs:[abs...], name, ext, gen, dev}; ext and gen are null when not given */
  var s=String(spec||'').toLowerCase(),dirs=null,dev='',m=s.match(/^([a-z0-9$-]+):/);
  if(m){dev=m[1];s=s.slice(m[0].length);if(logical(dev))dirs=logical(dev).slice()}
  m=s.match(/^[<\[]([^>\]]*)[>\]]/);
  if(m){s=s.slice(m[0].length);dirs=[m[1]==='root-directory'||!m[1]?'/':'/'+m[1].replace(/\./g,'/')]}
  if(!dirs)dirs=[P.st.cwd];
  var p=s.split('.'),name=p[0]||'',ext=p.length>1?p[1]:null,gen=p.length>2?p[2]:null;
  if(dflt&&!name)name=dflt.name;
  if(dflt&&ext===null&&dflt.ext!=null)ext=dflt.ext;
  if(dflt&&gen===null&&dflt.gen!=null)gen=dflt.gen;
  return {dirs:dirs,name:name,ext:ext,gen:gen,dev:dev};
}
function entries(dir,all){ /* every generation: {key,name,ext,gen,node}, newest first; deleted ones only with all */
  return Object.keys(dir.kids).filter(function(k){var n=dir.kids[k];return k.charAt(0)!=='.'&&!n.dev&&(all||!n.del)}).map(function(k){
    var n=dir.kids[k],m=k.match(/^(.*\..*)\.(\d+)$/),b=m?m[1]:k,dot=b.indexOf('.');
    if(n.type==='d')return {key:k,name:k,ext:'directory',gen:1,node:n};
    return {key:k,name:dot<0?b:b.slice(0,dot),ext:dot<0?'':b.slice(dot+1),gen:m?+m[2]:1,node:n};
  }).sort(function(a,b){return a.name<b.name?-1:a.name>b.name?1:a.ext<b.ext?-1:a.ext>b.ext?1:b.gen-a.gen});
}
function glob(p,s){ /* * any characters, % one, the rest itself; by two pointers, so many stars cannot take long */
  var i=0,j=0,star=-1,mark=0;
  while(j<s.length){
    var c=p.charAt(i);
    if(i<p.length&&c!=='*'&&(c==='%'||c===s.charAt(j))){i++;j++}
    else if(c==='*'){star=i++;mark=j}
    else if(star>=0){i=star+1;j=++mark}
    else return false;
  }
  while(p.charAt(i)==='*')i++;
  return i===p.length;
}
function wild(p){return {test:function(s){return glob(p,String(s))}}}
function matches(S,dir,all){ /* name and type as given (a missing type is any, for a wildcard, else none) */
  var name=wild(S.name||'*'),ext=S.ext!==null&&wild(S.ext);
  return entries(dir,all).filter(function(e){
    if(!name.test(e.name))return false;
    if(ext)return ext.test(e.ext);
    return /[*%]/.test(S.name)||!S.name||e.ext==='';
  });
}
function newest(L){var seen={};return L.filter(function(e){var k=e.name+'.'+e.ext;if(seen[k])return false;seen[k]=true;return true})}
function gens(L,S){ /* .n that one, .* all, none the newest */
  if(S.gen==='*')return L;
  if(S.gen!==null&&S.gen!==''&&S.gen!=='0')return L.filter(function(e){return e.gen===+S.gen});
  return newest(L);
}
function show(e){return up(e.name+'.'+e.ext+'.'+e.gen)}
function rel(abs,e){return (abs===P.st.cwd?'':'<'+dirName(abs).slice(4))+show(e)} /* a file as DELETE and UNDELETE name it: another directory's with the directory (TOPS-20 7.1 under KLH10: " <SYSTEM>MONITR.EXE.1 [OK]") */
function said(S){return up((S.dev?S.dev+':':'')+(S.name||'')+(S.ext!==null?'.'+S.ext:'')+(S.gen!==null?'.'+S.gen:''))}
function find1(spec,dflt,all){ /* the one file a spec means, searching a list in order */
  var S=parse(spec,dflt);
  for(var i=0;i<S.dirs.length;i++){
    var dir=folder(S.dirs[i]);if(!dir)continue;
    var L=gens(matches(S,dir,all),S);
    if(L.length)return {S:S,dir:dir,e:L[0],abs:S.dirs[i]};
  }
  return {S:S};
}
function pages(n){return Math.max(1,Math.ceil(P.fsize(n)/2560))}
function nextGen(dir,name,ext){
  var g=0;entries(dir,true).forEach(function(e){if(e.name===name&&e.ext===ext&&e.gen>g)g=e.gen});
  return g+1;
}
function mine(abs){return wheel()||abs===S.home||abs.indexOf(S.home+'/')===0} /* an ENABLEd WHEEL owns everything */
function wheel(){return S.en&&S.home==='/operator'}
function writeNew(spec,lines){ /* a new generation, never over the old one: the name it got, or null */
  var S=parse(spec),abs=S.dirs[0],dir=folder(abs);
  if(!dir){err('?No such directory - "'+said(S)+'"');return null}
  if(!S.name){err('?Null filename is not allowed');return null}
  var ext=S.ext||'',g=nextGen(dir,S.name,ext),key=S.name+'.'+ext+'.'+g;
  if(!mine(abs)||!P.writeFile((abs==='/'?'':abs)+'/'+key,lines,false)){err('?Write or append access required - "'+up(key)+'"');return null}
  return {name:S.name,ext:ext,gen:g};
}

/* ---------- the commands: name, guide words, what follows, and whether it works before LOGIN ---------- */
var C=[],BYNAME={};
function cmd(name,guide,arg,run,o){var c=Object.assign({name:name,guide:guide,arg:arg,run:run},o||{});C.push(c);BYNAME[name]=c;return c}
/* the rest of the EXEC's commands: there, recognised, and of no use to a guest. 6.1's EXEC has no CD, DO, KMIC, QDIRECTORY,
   RDIRECTORY or WDIRECTORY (TOPS-20 6.1 under KLH10: "?Unrecognized command"; they came with 7.0) */
['ACCESS:(TO DIRECTORY):dir','ADVISE:(USER):user','APPEND:(SOURCE FILE):file','ARCHIVE:(FILES):file','ASSIGN:(DEVICE):text','ATTACH:(USER):user:out','BACKSPACE:(DEVICE):text',
 'BREAK:(LINKS WITH):text:out','BUILD:(DIRECTORY NAME):dir','CANCEL:(REQUEST TYPE):text','CLOSE:(JFN):text','COMPILE:(FROM):file','CONTINUE:(FORK):text','CREATE:(FILE):file','CREF:(FILE):file',
 'CSAVE:(ON):file','DDT::','DEASSIGN:(DEVICE):text','DEBUG:(FROM):file','DEFINE:(LOGICAL NAME):text','DEPOSIT:(INTO):text','DETACH::','DISABLE:(CAPABILITIES):',
 'DISCARD:(TAPE INFORMATION FOR FILES):file','DISMOUNT:(TAPE OR STRUCTURE):text','EDIT:(FILE):file','ENABLE:(CAPABILITIES):','END-ACCESS:(TO DIRECTORY):dir','EOF::text','EXAMINE:(ADDRESS):text',
 'EXECUTE:(FROM):file','FDIRECTORY:(FULL, OF FILES):file','FORK:(IS):text','FREEZE:(FORK):text','GET:(PROGRAM):file','KEEP:(FORK):text','LOAD:(FROM):file','MERGE:(PROGRAM):file',
 'MODIFY:(REQUEST TYPE):text','MOUNT:(TYPE):text','PERUSE:(FILE):file','PLOT:(FILES):file','POP:(COMMAND LEVEL):','PRINT:(FILES):file',
 'PUNCH:(ONTO):text','PUSH:(COMMAND LEVEL):','RECEIVE::text','REENTER:(PROGRAM):','REFUSE::text','REMARK::text','RESET:(FORK):text',
 'RETRIEVE:(FILES):file','REWIND:(DEVICE):text','SAVE:(ON FILE):file','SEND:(TO):text','SET::text:out','SKIP:(DEVICE):text','START:(PROGRAM):text','SUBMIT:(BATCH JOB):file','TAKE:(COMMANDS FROM):file',
 'TALK:(TO):text','TDIRECTORY:(OF FILES BY WRITE DATE):file','TERMINAL:(MODE IS):text:out','TRANSLATE:(DIRECTORY):text','UNATTACH:(JOB):text:out','UNKEEP:(FORK):text',
 'UNLOAD:(DEVICE):text'].forEach(function(x){
  var p=x.split(':');cmd(p[0],p[1],p[2]||'',null,{out:p[3]==='out'});
});
BYNAME.ENABLE.run=function(){enable()};BYNAME.DISABLE.run=function(){disable()};
/* DEFINE (LOGICAL NAME) name: (AS) list: a logical name for this job (.DEFIN, exec1.mac); with no list it goes, and * takes them all */
BYNAME.DEFINE.run=function(a){
  var w=a.join(' ').replace(/\(AS\)/i,' ').trim(),m=w.match(/^(\*|[a-z0-9$-]+):?\s*(.*)$/i);
  if(!m){err('?Device field not in a valid position');return} /* DEFINE A.B: (TOPS-20 7.1 under KLH10) */
  var name=m[1].toLowerCase(),def=m[2].replace(/\s+/g,'');
  if(name==='*'){JOBLOG={};return}
  if(!def){if(P.has(JOBLOG,name))delete JOBLOG[name];else P.typeLine('%Logical name '+up(name)+': was not defined');return}
  var dirs=[];
  def.split(',').forEach(function(x){
    var dv=x.match(/^([a-z0-9$-]+):$/i),n=dv&&dv[1].toLowerCase();
    if(dv)dirs=dirs.concat(n===name?sysLogical(n)||[]:logical(n)||[]); /* SYS: in SYS:'s own list is the system's SYS: */
    else if(x)dirs=dirs.concat(parse(x).dirs);
  });
  JOBLOG[name]={dirs:dirs,text:up(def)};
};
/* TAKE (COMMANDS FROM) file: the commands in it, default type CMD, then " End of" its name */
BYNAME.TAKE.run=function(a,raw){
  if(!a[0])return; /* TAKE alone: input from the terminal, as it already is */
  if(TAKES.length>=7){ /* an eighth: the command shown, the two innermost files given up, the rest end as usual (TOPS-20 6.1 under KLH10) */
    var t=TAKES.length;P.typeLine('@'+String(raw||'TAKE '+a.join(' ')).trim());
    TAKES[t-1].stop=true;P.typeLine('% Error while reading '+TAKES[t-1].shown+', file aborted.');
    err('?TAKE commands nested too deeply');
    TAKES[t-2].stop=true;P.typeLine('% Error while reading '+TAKES[t-2].shown+', file aborted.');
    return;
  }
  var r=find1(a[0],{ext:'cmd'});
  if(!r.e){err('?File not found - "'+said(parse(a[0],{ext:'cmd'}))+'"');return}
  if(r.e.node.prot||r.e.node.type==='d'){err('?Read access required - "'+dirName(r.abs)+show(r.e)+'"');return}
  take(r.e.node,show(r.e));
};
var ABBREV={c:'CONTINUE',d:'DEPOSIT',e:'EXAMINE',er:'ERUN',ex:'EXECUTE',g:'GET',log:'LOGIN',back:'BACKSPACE',dis:'DISABLE',pr:'PRINT',und:'UNDELETE'};
function table(){ /* the commands there are now: fewer before LOGIN */
  return C.filter(function(c){return S.on?!c.login:c.out||c.login}).sort(function(a,b){return a.name<b.name?-1:1});
}
function lookup(word){ /* {c} or {amb} or {} */
  var w=up(word),T=table(),hit=T.filter(function(c){return c.name===w})[0];
  if(hit)return {c:hit};
  var ab=ABBREV[w.toLowerCase()];
  if(ab&&BYNAME[ab]&&T.indexOf(BYNAME[ab])>=0)return {c:BYNAME[ab]};
  var L=T.filter(function(c){return !c.hide&&c.name.indexOf(w)===0});
  if(!L.length)L=T.filter(function(c){return c.name.indexOf(w)===0});
  return L.length===1?{c:L[0]}:L.length?{amb:true}:{};
}

/* ---------- running a program: the name at the prompt, R, RUN, or a device and name ---------- */
var GAMES={adventure:1,dungeon:1}; /* the <GAMES> that run, each by the command of its name */
var PROG={};
function runFile(r,a){ /* r from find1: start what is behind it, with the rest of the line */
  var nm=r.e.name,path=(r.abs==='/'?'':r.abs)+'/'+r.e.key;
  if(r.e.node.bin&&P.saved('advent/'+P.fold(path))&&P.has(P.cmds,'adventure')){P.cmds.adventure([],'adventure',['adventure',path]);return} /* a SAVEd ADVENTURE core image */
  if(P.advent&&!(r.abs==='/games'&&nm==='adventure'))P.advent.core=null; /* another program replaces the stopped one */
  if(userExe(r)){later('lang.js',function(){if(!P.tops20.lang.runExe(r.e.node))err('?File is not in SAVE or EXE format')});return} /* one LINK saved */
  if(r.abs==='/games'&&P.has(GAMES,nm)&&P.has(P.cmds,nm)){P.cmds[nm]([],nm,[nm]);return}
  if(r.abs==='/subsys'&&P.has(PROG,nm)){PROG[nm](a||[]);return}
  if(r.abs==='/games'&&r.e.ext==='exe'&&prime()){err('?Games may not be played during prime time');return} /* a game the site has switched off: the site's rule; after hours the EXEC's own answer below */
  if(r.e.ext!=='exe'||!r.e.node.bin){err('?File is not in SAVE or EXE format');return}
  err('?Execute access required - "'+dirName(r.abs)+show(r.e)+'"');
}
function prime(){var d=P.now(),h=d.getHours();return d.getDay()>0&&d.getDay()<6&&h>=8&&h<18} /* weekdays, eight to six */
function program(spec,where){ /* the name alone looks in SYS:, a name with a device or directory where it says */
  var S=parse(spec),plain=!S.dev&&!/[<\[]/.test(spec);
  return find1(plain&&where?where+':'+spec:spec,{ext:'exe'});
}

/* ---------- recognition: what each field may be, and what escape fills in ---------- */
function filesIn(text,kind){ /* names a partial filespec could become */
  var m=text.match(/^(.*?[:>\]])?([^:>\]]*)$/),pre=m[1]||'',part=up(m[2].toLowerCase()),S=parse(pre+'x'),out=[];
  if(kind==='dir'){
    var K=P.root.kids,tops=Object.keys(K).filter(function(k){return K[k].type==='d'&&k.charAt(0)!=='.'}).sort();
    return {pre:'',list:tops.map(function(k){return '<'+up(k)+'>'}).filter(function(n){return n.indexOf(up(text))===0})};
  }
  S.dirs.forEach(function(abs){
    var dir=folder(abs);if(!dir||dir.prot)return;
    newest(entries(dir)).forEach(function(e){
      var full=show(e);
      if(full.indexOf(part)===0&&out.indexOf(full)<0)out.push(full);
    });
  });
  return {pre:pre,list:out};
}
function cols(names){ /* the COMND JSYS's list: columns four wider than the longest name, the first after a blank, as many as the
                          terminal's width (80, a VT100; less when the glass is narrower) holds (TOPS-20 6.1 under KLH10) */
  var m=names.reduce(function(a,x){return Math.max(a,x.length)},0),w=m+4,width=Math.min(P.columns(),80),n=1,L=[];
  while((n)*w+m+1<=width)n++;
  P.chunk(names,n).forEach(function(r){L.push(' '+r.map(function(x,i){return i<r.length-1?x.padEnd(i?w:w-1):x}).join(''))});
  return L;
}
var HELPWORD={file:'FILE NAME',dir:'Directory name',user:'user name',text:'text',prog:'program name'};
/* what ? types after a command's name: the EXEC's own help for its first field, the text that follows "? " and the lines under
   it, as TOPS-20 7.1's EXEC (the Panda distribution under KLH10, terminal width 80) types them, with the keywords and switches
   cut to the ones in the 6.1 EXEC's tables (DEC's build: no PCL, no command editor). COMPILE's switches: execcs.mac
   NAMES; INFORMATION: $INFO; SET: $SET0; SYSTAT: $SESTA; TERMINAL: $TERMI and $TTYP; SEND: .USEND; PRINT: execqu.mac SLIST
   and the 6.1 Commands Reference. ERUN's is R's: both read the name with CPFN */
var QHELP={"ACCESS":["Directory name"],"ADVISE":["User name or terminal number"],"APPEND":["FILE NAME"],"ARCHIVE":["FILE NAME"],"ASSIGN":["Device name"],"ATTACH":["User name"],"BACKSPACE":["Name of tape unit"],"BREAK":["User name, line number, or CR for all"],"BUILD":["Old directory name being modified","  or New directory name being created"],"CANCEL":["one of the following:"," ARCHIVE      BATCH\t    CARDS\t  MOUNT\t\tPAPER-TAPE    PLOT"," PRINT\t      RETRIEVE"],"CLOSE":["Octal JFN number or blank for all"],"COMPILE":["one of the following:"," /10-BLISS\t\t/36-BLISS\t\t/68-COBOL"," /74-COBOL\t\t/ABORT\t\t\t/ALGOL"," /BINARY\t\t/COBOL\t\t\t/COMPILE"," /CREF\t\t\t/CROSS-REFERENCE\t/DDT"," /DEBUG\t\t\t/FAIL\t\t\t/FLAG-NON-STANDARD"," /FORTRAN\t\t/LANGUAGE-SWITCHES:\t/LIBRARY"," /LIST\t\t\t/MAC\t\t\t/MACHINE-CODE"," /MACRO\t\t\t/MAP\t\t\t/NOBINARY"," /NOCOMPILE\t\t/NOCREF\t\t\t/NOCROSS-REFERENCE"," /NODEBUG\t\t/NOFLAG-NON-STANDARD\t/NOLIBRARY"," /NOLIST\t\t/NOMACHINE-CODE\t\t/NOOPTIMIZE"," /NOSEARCH\t\t/NOSTAY\t\t\t/NOSYMBOLS"," /NOWARNINGS\t\t/OPTIMIZE\t\t/PASCAL"," /RELOCATABLE\t\t/SAIL\t\t\t/SEARCH"," /SIMULA\t\t/SNOBOL\t\t\t/STAY"," /SYMBOLS\t\t/WARNINGS","  or File name","  or \"@\"","  or \"%\""],"CONTINUE":["Fork name, keyword (no defined keywords match this input)","  or Octal fork number","  or one of the following:"," /BACKGROUND   /INPUT\t      /NO\t     /NORMALLY\t    /OUTPUT"," /QUIET\t       /SIGNAL\t      /STAY","  or confirm with carriage return"],"CREATE":["confirm with carriage return","  or output filespec"],"CREF":["Data line for CREF program"],"CSAVE":["FILE NAME"],"DDT":["one of the following:"," /OVERLAY\t /USE-SECTION:","  or confirm with carriage return"],"DEASSIGN":["Device name or * for all"],"DEBUG":["one of the following:"," /10-BLISS\t\t/36-BLISS\t\t/68-COBOL"," /74-COBOL\t\t/ABORT\t\t\t/ALGOL"," /BINARY\t\t/COBOL\t\t\t/COMPILE"," /CREF\t\t\t/CROSS-REFERENCE\t/DDT"," /DEBUG\t\t\t/FAIL\t\t\t/FLAG-NON-STANDARD"," /FORTRAN\t\t/LANGUAGE-SWITCHES:\t/LIBRARY"," /LIST\t\t\t/MAC\t\t\t/MACHINE-CODE"," /MACRO\t\t\t/MAP\t\t\t/NOBINARY"," /NOCOMPILE\t\t/NOCREF\t\t\t/NOCROSS-REFERENCE"," /NODEBUG\t\t/NOFLAG-NON-STANDARD\t/NOLIBRARY"," /NOLIST\t\t/NOMACHINE-CODE\t\t/NOOPTIMIZE"," /NOSEARCH\t\t/NOSTAY\t\t\t/NOSYMBOLS"," /NOWARNINGS\t\t/OPTIMIZE\t\t/PASCAL"," /RELOCATABLE\t\t/SAIL\t\t\t/SEARCH"," /SIMULA\t\t/SNOBOL\t\t\t/STAY"," /SYMBOLS\t\t/WARNINGS","  or File name","  or \"@\"","  or \"%\""],"DEFINE":[""," Logical name to define or delete,"," or \"*\" to delete all"],"DEPOSIT":["Address in which to deposit"],"DETACH":["confirm with carriage return","  or one of the following:"," CONTINUE   REENTER\tSTART"],"DISABLE":["Confirm with carriage return"],"DISCARD":["FILE NAME"],"DISMOUNT":["one of the following:"," STRUCTURE   TAPE","  or device name"],"DO":["Command file name","  or Switch, one of the following:"," /LABEL:      /SUPPRESS:"],"EDIT":["confirm with carriage return","  or input filespec"],"ENABLE":["Confirm with carriage return"],"END-ACCESS":["Directory name"],"EOF":["Name of tape unit"],"EXAMINE":["Address to examine"],"EXECUTE":["one of the following:"," /10-BLISS\t\t/36-BLISS\t\t/68-COBOL"," /74-COBOL\t\t/ABORT\t\t\t/ALGOL"," /BINARY\t\t/COBOL\t\t\t/COMPILE"," /CREF\t\t\t/CROSS-REFERENCE\t/DDT"," /DEBUG\t\t\t/FAIL\t\t\t/FLAG-NON-STANDARD"," /FORTRAN\t\t/LANGUAGE-SWITCHES:\t/LIBRARY"," /LIST\t\t\t/MAC\t\t\t/MACHINE-CODE"," /MACRO\t\t\t/MAP\t\t\t/NOBINARY"," /NOCOMPILE\t\t/NOCREF\t\t\t/NOCROSS-REFERENCE"," /NODEBUG\t\t/NOFLAG-NON-STANDARD\t/NOLIBRARY"," /NOLIST\t\t/NOMACHINE-CODE\t\t/NOOPTIMIZE"," /NOSEARCH\t\t/NOSTAY\t\t\t/NOSYMBOLS"," /NOWARNINGS\t\t/OPTIMIZE\t\t/PASCAL"," /RELOCATABLE\t\t/SAIL\t\t\t/SEARCH"," /SIMULA\t\t/SNOBOL\t\t\t/STAY"," /SYMBOLS\t\t/WARNINGS","  or File name","  or \"@\"","  or \"%\""],"FDIRECTORY":["FILE NAME"],"FORK":["Fork name, keyword (no defined keywords match this input)","  or Octal fork number","  or confirm with carriage return"],"FREEZE":["Fork name, keyword (no defined keywords match this input)","  or Octal fork number","  or confirm with carriage return"],"GET":["FILE NAME"],"KEEP":["Fork name, keyword (no defined keywords match this input)","  or Octal fork number","  or confirm with carriage return"],"KMIC":["Confirm with carriage return"],"LOAD":["one of the following:"," /10-BLISS\t\t/36-BLISS\t\t/68-COBOL"," /74-COBOL\t\t/ABORT\t\t\t/ALGOL"," /BINARY\t\t/COBOL\t\t\t/COMPILE"," /CREF\t\t\t/CROSS-REFERENCE\t/DDT"," /DEBUG\t\t\t/FAIL\t\t\t/FLAG-NON-STANDARD"," /FORTRAN\t\t/LANGUAGE-SWITCHES:\t/LIBRARY"," /LIST\t\t\t/MAC\t\t\t/MACHINE-CODE"," /MACRO\t\t\t/MAP\t\t\t/NOBINARY"," /NOCOMPILE\t\t/NOCREF\t\t\t/NOCROSS-REFERENCE"," /NODEBUG\t\t/NOFLAG-NON-STANDARD\t/NOLIBRARY"," /NOLIST\t\t/NOMACHINE-CODE\t\t/NOOPTIMIZE"," /NOSEARCH\t\t/NOSTAY\t\t\t/NOSYMBOLS"," /NOWARNINGS\t\t/OPTIMIZE\t\t/PASCAL"," /RELOCATABLE\t\t/SAIL\t\t\t/SEARCH"," /SIMULA\t\t/SNOBOL\t\t\t/STAY"," /SYMBOLS\t\t/WARNINGS","  or File name","  or \"@\"","  or \"%\""],"MERGE":["FILE NAME"],"MODIFY":["one of the following:"," BATCH\t      CARDS\t    PAPER-TAPE\t  PLOT\t\tPRINT"],"MOUNT":["one of the following:"," STRUCTURE   TAPE"],"PERUSE":["confirm with carriage return","  or input filespec"],"PLOT":["/SPOOLED-OUTPUT","  or Job switch, one of the following:"," /ACCOUNT:\t      /AFTER:\t\t    /DESTINATION-NODE:"," /FORMS:\t      /GENERIC\t\t    /JOBNAME:"," /LIMIT:\t      /NOTE:\t\t    /NOTIFY:"," /PRIORITY:\t      /SEQUENCE:\t    /UNIT:"," /USER:","  or File switch, one of the following:"," /COPIES:    /DELETE\t  /HEADER      /MODE:\t    /NOHEADER\t /PRESERVE","  or \",\"","  or File specification"],"POP":["Confirm with carriage return"],"PRINT":["/SPOOLED-OUTPUT","  or Job switch, one of the following:"," /ACCOUNT:\t      /AFTER:\t\t    /DESTINATION-NODE:"," /FORMS:\t      /GENERIC\t\t    /JOBNAME:"," /LIMIT:\t      /LOWERCASE\t    /NOTE:"," /NOTIFY:\t      /PRIORITY:\t    /SEQUENCE:"," /UNIT:\t\t      /UPPERCASE\t    /USER:","  or File switch, one of the following:"," /BEGIN:     /COPIES:\t  /DELETE      /FILE:\t    /HEADER\t /MODE:"," /NOHEADER   /PRESERVE\t  /REPORT:     /SPACING:","  or \",\"","  or File specification"],"PUNCH":["one of the following:"," CARDS\t      PAPER-TAPE"],"PUSH":["Confirm with carriage return"],"QDIRECTORY":["FILE NAME"],"RDIRECTORY":["FILE NAME"],"RECEIVE":["one of the following:"," ADVICE\t\t   LINKS\t      SYSTEM-MESSAGES\t USER-MESSAGES"],"REENTER":["Confirm with carriage return"],"REFUSE":["one of the following:"," ADVICE\t\t   LINKS\t      SYSTEM-MESSAGES\t USER-MESSAGES"],"REMARK":["Confirm with carriage return"],"RESET":["Fork name, keyword (no defined keywords match this input)","  or Octal fork number","  or * for all forks","  or . for current fork","  or CR for all unkept forks"],"RETRIEVE":["FILE NAME"],"REWIND":["Name of tape unit"],"SAVE":["output filespec"],"SEND":["User name or Terminal number"],"SET":["one of the following:"," ACCOUNT\t\t ADDRESS-BREAK\t\t  ALERT"," AUTOMATIC\t\t CARD-READER-INPUT-SET\t  CONTROL-C-CAPABILITY"," DEFAULT\t\t DIRECTORY\t\t  ENTRY-VECTOR"," FILE\t\t\t HOST\t\t\t  KEEP-FORK"," LATE-CLEAR-TYPEAHEAD\t LOCATION\t\t  MAIL-WATCH"," NAME\t\t\t NO\t\t\t  PAGE-ACCESS"," PROGRAM\t\t RETRIEVAL-WAIT\t\t  SESSION-REMARK"," SPOOLED-OUTPUT\t\t STATUS-WATCH\t\t  TAPE"," TERMINAL\t\t TIME-LIMIT\t\t  TRAP"," TYPEOUT\t\t UUO-SIMULATION"],"SKIP":["Name of tape unit"],"START":["Octal start address","  or one of the following:"," /BACKGROUND   /INPUT\t      /NO\t     /NORMALLY\t    /OUTPUT"," /QUIET\t       /SIGNAL\t      /STAY","  or confirm with carriage return"],"SUBMIT":["Switch, one of the following:"," /ACCOUNT:\t\t /AFTER:\t\t  /ASSISTANCE:"," /BATCH-LOG:\t\t /BEGIN:\t\t  /CARDS:"," /CONNECTED-DIRECTORY:\t /DELETE\t\t  /DEPENDENCY-COUNT:"," /DESTINATION-NODE:\t /FEET:\t\t\t  /JOBNAME:"," /LOGDISPOSITION:\t /LOGNAME:\t\t  /NOTIFY:"," /OUTPUT:\t\t /PAGES:\t\t  /PRIORITY:"," /PROCESSING-NODE:\t /READER\t\t  /RESTARTABLE:"," /SEQUENCE:\t\t /TAG:\t\t\t  /TIME:"," /TPLOT:\t\t /UNIQUE:\t\t  /USER:","  or \",\"","  or File specification"],"TAKE":["Carriage return to end current command level","  or Comma to enter subcommands","  or Command file name"],"TALK":["User name or terminal number"],"TDIRECTORY":["FILE NAME"],"TERMINAL":["one of the following:"," FLAG\t\t   FORMFEED\t      FULLDUPLEX\t HALFDUPLEX"," HELP\t\t   IMMEDIATE\t      INDICATE\t\t INHIBIT"," LENGTH\t\t   LINE-HALFDUPLEX    LOWERCASE\t\t NO"," PAGE\t\t   PAUSE\t      RAISE\t\t RECEIVE"," SPEED\t\t   TABS\t\t      TYPE\t\t WIDTH","  or one of the following:"," 33\t\t  35\t\t    37\t\t      EXECUPORT"," H19\t\t  LA120\t\t    LA30\t      LA36"," LA38\t\t  SYSTEM-DEFAULT    TERMINET\t      TI"," VK100\t\t  VT05\t\t    VT100\t      VT102"," VT125\t\t  VT131\t\t    VT200-SERIES      VT50"," VT52"],"TRANSLATE":["Directory name or project-programmer-number"],"UNATTACH":["User name"],"UNKEEP":["Fork name, keyword (no defined keywords match this input)","  or Octal fork number","  or confirm with carriage return"],"UNLOAD":["Name of tape unit"],"BLANK":["Confirm with carriage return"],"CONNECT":["Directory name"],"COPY":["FILE NAME"],"DAYTIME":["Confirm with carriage return"],"DELETE":["FILE NAME"],"DIRECTORY":["FILE NAME"],"EXPUNGE":["Directory name"],"INFORMATION":["one of the following:"," ADDRESS-BREAK\t\t ALERTS\t\t\t  ARCHIVE-STATUS"," ARPANET\t\t AVAILABLE\t\t  BATCH-REQUESTS"," CLUSTER\t\t COMMAND-LEVEL\t\t  DECNET"," DEFAULTS\t\t DIRECTORY\t\t  DISK-USAGE"," FILE-STATUS\t\t FORK-STATUS\t\t  JOB-STATUS"," LOGICAL-NAMES\t\t MAIL\t\t\t  MEMORY-USAGE"," MONITOR-STATISTICS\t MOUNT-REQUESTS\t\t  OUTPUT-REQUESTS"," PROGRAM-STATUS\t\t PSI-STATUS\t\t  RETRIEVAL-REQUESTS"," SPOOLED-OUTPUT-ACTION\t STRUCTURE\t\t  SUBSYSTEM-STATISTICS"," SUPERIORS\t\t SYSTEM-STATUS\t\t  TAPE-PARAMETERS"," TERMINAL-MODE\t\t VERSION\t\t  VOLUMES"],"LOGOUT":["Job number, to log out another job ","  or Carriage return, to log out this job ","  or /FAST to log out this job quickly "],"R":["FILE NAME"],"RENAME":["FILE NAME"],"RUN":["FILE NAME"],"SYSTAT":["one of the following:"," .\t       ALL\t      CLASS\t     CONTROLLING    DIRECTORY"," HEADER\t       LIMIT\t      LINE\t     LPT\t    NO"," ORIGIN\t       PROGRAM\t      STATE\t     SYSTEM\t    TIME"," WHAT\t       WHERE\t      WHO","  or user name","  or directory name","  or Decimal job number","  or \",\"","  or confirm with carriage return"],"TYPE":["FILE NAME"],"UNDELETE":["FILE NAME"],"VDIRECTORY":["FILE NAME"],"ERUN":["FILE NAME"]};
P.recognize=function(key,line){
  var m=line.match(/^(\s*)(\S*)$/);
  if(m){ /* still on the command name */
    var w=up(m[2]),T=table().filter(function(c){return !c.hide});
    if(key==='?'){
      var L=T.filter(function(c){return c.name.indexOf(w)===0}).map(function(c){return c.name});
      if(!L.length)return {echo:line+'?  system program name',list:[],line:line};
      return {echo:line+'? Command, one of the following:',list:cols(L).concat(w||!S.on?[]:['  or system program name']),line:line};
    }
    if(!w)return line;
    var r=lookup(w);
    if(!r.c)return line;
    return m[1]+r.c.name+' '+(r.c.guide?r.c.guide+' ':'');
  }
  var c=lookup(line.trim().split(/\s+/)[0]).c;
  if(!c)return line;
  var rest=line.replace(/^\s*\S+/,'').replace(/\([^)]*\)/g,' '),words=rest.trim()?rest.trim().split(/\s+/):[],
      ends=/\s$/.test(line),cur=ends?'':words.pop()||'',field=words.length,kind=c.args?c.args[Math.min(field,c.args.length-1)]:c.arg;
  if(key==='?'&&field===0&&!cur&&P.has(QHELP,c.name))return {echo:line+'? '+QHELP[c.name][0],list:QHELP[c.name].slice(1),line:line};
  if(c.kw&&field===0){ /* a keyword: INFORMATION, HELP and the like */
    var K=c.kw().filter(function(k){return k.indexOf(up(cur))===0});
    if(key==='?')return {echo:line+'? '+(c.kwHelp||'one of the following:'),list:(c.kwHead||[]).concat(cols(K),c.kwTail||[]),line:line};
    if(K.length!==1&&!(K.indexOf(up(cur))>=0))return line;
    var k=K.length===1?K[0]:up(cur);
    return line.slice(0,line.length-cur.length)+k+' ';
  }
  if(key==='?')return {echo:line+'? '+(c.help||(kind?HELPWORD[kind]||'':'confirm with carriage return')),list:[],line:line};
  if(kind==='file'||kind==='dir'){
    if(!cur&&field===0&&c.dflt)return line+c.dflt+' ';
    var F=filesIn(cur,kind);
    if(F.list.length!==1)return line;
    var next=c.then&&field===0?c.then+' ':'';
    return line.slice(0,line.length-cur.length)+F.pre.toUpperCase()+F.list[0]+' '+next;
  }
  if(kind==='user'){
    var U=['GUEST','OPERATOR',up(P.profile.owner)].filter(function(u,i,a){return u.indexOf(up(cur))===0&&a.indexOf(u)===i});
    return U.length===1?line.slice(0,line.length-cur.length)+U[0]+' ':line;
  }
  return line;
};

/* ---------- the commands that do something ---------- */
cmd('DIRECTORY','(OF FILES)','file',function(a){dir(a)},{dflt:'*.*.*'});
cmd('VDIRECTORY','(OF FILES)','file',function(a){dir(a,true)},{dflt:'*.*.*'});
function dir(a,verbose){
  var specs=a.length?a.join(' ').split(','):['*.*.*'],shown=0,files=0,total=0;
  specs.forEach(function(spec){
    spec=spec.trim()||'*.*.*';
    var S=parse(spec,{name:'*',ext:'*',gen:'*'});
    var any=false;
    S.dirs.forEach(function(abs0){
      var wildDir=/[*%]/.test(abs0),list=wildDir?dirsLike(abs0):[abs0];
      if(wildDir&&!list.length){err('%No such directory name - '+dirName(abs0).slice(3));any=true;return}
      list.forEach(function(abs){
      var d=folder(abs);
      if(!d){err('%No such directory name - '+dirName(abs).slice(3));any=true;return}
      if(d.prot){if(wildDir)return;err('?Directory access privileges required - "'+dirName(abs)+'"');any=true;return} /* a wildcard steps past what may not be listed */
      var L=gens(matches(S,d),S);
      if(!L.length)return;
      any=true;shown++;
      var out=['','   '+dirName(abs)],last=null,used=0;
      if(verbose)out=out.concat(vlines(abs,L));
      L.forEach(function(e){
        var pg=pages(e.node),same=last&&last.name===e.name&&last.ext===e.ext;
        used+=pg;files++;
        if(verbose){last=e;return}
        if(same){out[out.length-1]+=','+e.gen;return}
        out.push(last&&last.name===e.name?'   .'+up(e.ext)+'.'+e.gen:' '+show(e));last=e;
      });
      total+=used;
      out.push('',' Total of '+used+' page'+(used===1?'':'s')+' in '+L.length+' file'+(L.length===1?'':'s'));
      say(out);
      });
    });
    if(!any)err('%File not found - '+up(spec));
  });
  if(shown>1)say(['',' Grand total of '+total+' pages in '+files+' files']);
}
function dirsLike(abs){ /* <*>, <G*>, <*.*>: every directory whose name matches, subdirectories too (* takes in the dots), in order */
  var re=wild(abs.slice(1).replace(/\//g,'.')),L=[];
  (function walk(d,path){
    Object.keys(d.kids).forEach(function(k){
      var n=d.kids[k];if(n.type!=='d'||k.charAt(0)==='.'||n.dev)return;
      var p=path+'/'+k;L.push(p);walk(n,p);
    });
  })(P.root,'');
  return L.filter(function(p){return re.test(p.slice(1).replace(/\//g,'.'))}).sort(function(x,y){x=x.replace(/\//g,'.');y=y.replace(/\//g,'.');return x<y?-1:x>y?1:0});
}
var PUBLIC=['/subsys','/games','/system','/documentation'];
function protOf(abs,n){return !n.prot&&PUBLIC.indexOf(abs)>=0?'777752':'777700'} /* SYS: and the like readable and runnable by all; the rest the owner's */
function bytesOf(n){ /* .FBSIZ and the byte size: a program in 36-bit words, a text in 7-bit characters, CR LF ending each line */
  if(n.type==='d')return [0,0];
  if(n.hlp)return n.hlp.slice(); /* one of the distribution's .HLP files: as its VDIRECTORY gives it */
  if(n.bin)return [pages(n)*512,36];
  var T=P.text(n);
  if(!T.length&&P.fsize(n))return [P.fsize(n),8]; /* a picture: eight-bit bytes */
  return [T.reduce(function(s,l){return s+l.length+2},0),7];
}
function vlines(abs,L){ /* VDIRECTORY: protection, pages, bytes(byte size) and the time it was written, columned as DFILE and DFREST
  do it (exec3.mac): DCNT counts the spaces a field is short of its stop, below zero what it ran over, and DFILL makes it good */
  var out=[],cur=null,d=0,last=null;
  function fill(t){cur+=t;if(d>=t.length){cur+=' '.repeat(d-t.length);d=0}else d-=t.length}
  function fields(e){var n=e.node,b=bytesOf(n),w=n.author&&n.author!==up(abs.split('/').pop())?n.author:'';return [protOf(abs,n),pages(n),b[0],b[1],dt2(n.date||P.systemDate),w]} /* w: who wrote it, when not the directory's own (DEC's files from the tapes: DMCDANIEL) */
  function rest(f){ /* DFREST */
    cur+=';P';fill(f[0]);
    d+=16+4;fill(' '); /* the tab stop after the name, and the protection's field (pages end in column 29: TOPS-20 6.1 under KLH10) */
    d+=3;fill(String(f[1]).padStart(3));cur+=' ';
    fill(String(f[2]));cur+='(';fill(String(f[3]));cur+=')';d+=9;fill(' ');
    out.push((cur+f[4]+(f[5]?' '+f[5]:'')).replace(/\s+$/,''));
  }
  var F=null;
  L.forEach(function(e){
    var f=fields(e);
    if(last&&last.name===e.name&&last.ext===e.ext&&f.join()===F.join()){cur+=',';d-=1;fill(String(e.gen));last=e;return} /* nothing differs: the next generation on the same line */
    if(cur!==null)rest(F);
    if(last&&last.name===e.name&&last.ext===e.ext){cur=' ';d=2;fill('     ')} /* the same name and type: six spaces for them */
    else if(last&&last.name===e.name){cur=' ';d=0;d++;fill('  ');cur+='.';fill(up(e.ext))} /* the same name: three spaces, then the type */
    else{cur=' ';d=1;fill(up(e.name));cur+='.';fill(up(e.ext))}
    cur+='.';fill(String(e.gen));
    last=e;F=f;
  });
  if(cur!==null)rest(F);
  return out;
}
function dt2(d){return String(d.getDate()).padStart(2)+dt(d).slice(String(d.getDate()).length)} /* ODTIM columned: the day takes two places */
cmd('TYPE','(FILE)','file',function(a){
  if(!a.length){err('?Missing file name');return}
  a.join(' ').split(',').forEach(function(spec){
    spec=spec.trim();
    var r=find1(spec,{ext:''});
    if(!r.e&&parse(spec).ext===null){var any=find1(spec+'.*');if(any.e)r=any} /* TYPE README finds README.TXT */
    if(!r.e){var T=parse(spec);err('?'+(T.ext===null?'No such filename':'File not found')+' - "'+said(T)+'"');return}
    if(r.e.node.type==='d'){err('?File is a directory - "'+show(r.e)+'"');return}
    if(r.e.node.prot){err('?Read access required - "'+dirName(r.abs)+show(r.e)+'"');return}
    if(r.e.node.bin){P.typeLine(garble(r.e.name));return}
    say(P.text(r.e.node));
    if(r.e.node===mboxNode(S.home))r.e.node.readAt=new Date(Math.max(P.now().getTime(),r.e.node.date.getTime())); /* read: no new mail now */
  });
},{help:'FILE NAME'});
function garble(s){ /* what a 36-bit binary looks like printed seven bits at a time */
  var h=0,o='';
  for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  for(var j=0;j<34;j++){h=(h*1103515245+12345)>>>0;o+=String.fromCharCode(33+(h>>>16)%90)}
  return o;
}
cmd('DELETE','(FILES)','file',function(a){
  if(!a.length){err('?Missing file name');return}
  a.join(' ').split(',').forEach(function(spec){
    var S=parse(spec.trim()),hit=false;
    S.dirs.forEach(function(abs){
      var d=folder(abs);if(!d)return;
      gens(matches(S,d),S).forEach(function(e){
        hit=true;
        if(e.node.prot&&!wheel()||!mine(abs)||e.node.type==='d'||!P.mayAlter(e.node)){err(' '+rel(abs,e)+'  Delete access required');return} /* the site's and the system's files are not the guest's; an ENABLEd WHEEL may delete any */
        e.node.del=true;P.typeLine(' '+rel(abs,e)+' [OK]');
      });
    });
    if(!hit)err('%File not found - '+said(S));
  });
});
cmd('UNDELETE','(FILES)','file',function(a){
  if(!a.length){err('?Missing file name');return}
  a.join(' ').split(',').forEach(function(spec){
    var S=parse(spec.trim()),hit=false;
    S.dirs.forEach(function(abs){
      var d=folder(abs);if(!d)return;
      var L=matches(S,d,true).filter(function(e){return e.node.del});
      (S.gen===null?L:gens(L,S)).forEach(function(e){hit=true;delete e.node.del;P.typeLine(' '+rel(abs,e)+' [OK]')});
    });
    if(!hit)err('?File not found - "'+said(S)+'"');
  });
});
function inUse(abs,e){return abs==='/system'&&e.name==='exec'&&e.ext==='exe'&&!!e.node.bin} /* the EXEC every job has mapped: a deleted SYSTEM:EXEC.EXE stays, deleted, until no job has it (TOPS-20 7.1 under KLH10: its pages are not freed, and UNDELETE brings it back) */
cmd('EXPUNGE','(DIRECTORY)','dir',function(a){
  var abs=a[0]?parse(a[0]).dirs[0]:P.st.cwd,d=folder(abs),freed=0;
  if(!d){err('?No such directory name');return}
  if(!mine(abs)){err('?WHEEL or OPERATOR capability required');return}
  entries(d,true).forEach(function(e){if(e.node.del&&!inUse(abs,e)){freed+=pages(e.node);delete d.kids[e.key]}});
  P.typeLine(' '+dirName(abs)+' ['+(freed?freed+' page'+(freed===1?'':'s'):'No pages')+' freed]');
});
cmd('COPY','(FROM)','file',function(a){
  if(a.length<2){err('?Missing file name');return}
  var src=a[0],dst=a[1];
  if(/^tty:$/i.test(src)){
    var t=parse(dst);
    if(!t.name){err('?Null filename is not allowed');return}
    P.say([' TTY: => '+up(t.name+'.'+(t.ext||'')+'.'+(nextGenOf(t))),'']);
    P.input([],function(L){writeNew(dst,L)});
    return;
  }
  var r=find1(src,{ext:''});
  if(!r.e){err('?File not found - "'+said(r.S)+'"');return}
  if(r.e.node.prot&&!wheel()||r.e.node.type==='d'){err('?Read access required - "'+dirName(r.abs)+show(r.e)+'"');return}
  var T=parse(dst);
  if(!T.name&&T.ext!==null){err('?Filename was not specified - "'+up(dst)+'"');return} /* .DOC: a type, and no name to keep */
  var dd={name:T.name==='*'||!T.name?r.e.name:T.name,ext:T.ext===null||T.ext==='*'?r.e.ext:T.ext};
  var to=(dst.match(/^(.*?[:>\]])?/)[1]||'')+dd.name+'.'+dd.ext,bin=!!r.e.node.bin,got=writeNew(to,bin?[]:P.text(r.e.node));
  if(!got)return;
  if(bin){var gn=P.find((T.dirs[0]==='/'?'':T.dirs[0])+'/'+got.name+'.'+got.ext+'.'+got.gen,true);if(gn){gn.bin=true;gn.size=r.e.node.size}} /* a program is copied as the words it is */
  P.typeLine(' '+rel(r.abs,r.e)+' => '+rel(T.dirs[0],got)+' [OK]'); /* TOPS-20 7.1 under KLH10: " FTS.CMD.1 => <SYSTEM>MONITR.EXE.2 [OK]" */
},{args:['file','file'],then:'(TO)'});
function nextGenOf(t){var d=folder(t.dirs[0]);return d?nextGen(d,t.name,t.ext||''):1}
cmd('RENAME','(EXISTING FILE)','file',function(a){
  if(a.length<2){err('?Missing file name');return}
  var r=find1(a[0],{ext:''});
  if(!r.e){err('?File not found - "'+said(r.S)+'"');return}
  var T=parse(a[1]),d=folder(T.dirs[0]);
  if(!T.name&&T.ext!==null){err('?Filename was not specified - "'+up(a[1])+'"');return}
  if(r.e.node.type==='d'){err('?Directory access privileges required - "'+up(a[0])+'"');return}
  if(!d||r.e.node.prot||!mine(r.abs)||!mine(T.dirs[0])||!P.mayAlter(r.e.node)){err('?Rename access required - "'+show(r.e)+'"');return}
  var name=!T.name||T.name==='*'?r.e.name:T.name,ext=T.ext===null||T.ext==='*'?r.e.ext:T.ext,g=nextGen(d,name,ext),k=name+'.'+ext+'.'+g,n=r.e.node; /* as COPY: <DIR> alone keeps the old name */
  delete r.dir.kids[r.e.key];n.name=k;n.parent=d;d.kids[k]=n;
  P.typeLine(' '+show(r.e)+' => '+up(k)+' [OK]');
},{args:['file','file'],then:'(TO BE)'});
cmd('CONNECT','(TO DIRECTORY)','dir',function(a,raw,w){
  if(!a.length){P.st.cwd=S.home;return} /* alone: back to the login directory (exec1.mac .CONNE) */
  connect(a[0]);
},{help:'Directory name'});
/* CD (TO DIRECTORY): CONNECT under another name (execca.mac, XTND: T CD,,.CONNECT); alone it goes back to the login
   directory, the default DIRNAM gives CONNECT (exec1.mac .CONNE) */
function connect(spec){
  var S=parse(spec),abs=S.dirs[0],d=folder(abs);
  if(!/[<\[]/.test(spec)||!d){err('?Does not match directory or user name, or structure not mounted');return}
  if(mine(abs)){P.st.cwd=abs;return}
  P.ask('Password: ',function(l){if(l!==null&&l!==P.INT)err('?Invalid password')},true,true);
}
cmd('DAYTIME','','',function(){
  var d=P.now();
  P.typeLine(' '+DAYS[d.getDay()]+', '+
    MONTHS[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds()));
},{out:true});
cmd('BLANK','','',function(){P.clear()});
var USERS=[[2,'DET','SYSJB1','OPERATOR'],[3,13,'OPR','OPERATOR'],[4,14,'PTYCON','OPERATOR'],[7,21,'EDIT','KRAMER'],[11,33,'RDMAIL','HOLLIS'],[14,40,'TV','WEBER'],[17,25,'EXEC','LINDQUIST'],[19,44,'EDT','OSTROW']];
function jobs(){ /* the others, and the site's owner reading mail */
  var J=USERS.slice(),own=up(P.profile.owner);
  if(own!=='OPERATOR'&&own!==me())J.push([21,37,'RDMAIL',own]);
  return J;
}
var BOOTED=Date.now();
/* SYSTAT (exec0.mac .SISTA, SYPART, JBPART): words after it are keywords, user names, <directories>, job numbers or a period.
   A job, user, line or program named lists only those jobs, and no headings or system lines; SYSTEM the system lines only.
   The jobs: the users' in job order, then after a blank line OPERATOR's, the one at this terminal marked * in its place. */
var SYSKW=['.','ALL','CLASS','CONTROLLING','DIRECTORY','HEADER','LIMIT','LINE','LPT','NO','ORIGIN','PROGRAM','STATE','SYSTEM','TIME','WHAT','WHERE','WHO'],
    SYSNO=['.','CLASS','CONTROLLING','DIRECTORY','HEADER','LIMIT','OPERATOR','ORIGIN','STATE','SYSTEM','TIME','WHAT','WHERE','WHO'];
function kwOf(w,T){var hit=T.filter(function(k){return k===w});if(hit.length)return hit[0];hit=T.filter(function(k){return k.indexOf(w)===0});return hit.length===1?hit[0]:null}
function users(){return ['GUEST','OPERATOR'].concat(jobs().map(function(j){return j[3]}),[me()]).filter(function(u,i,A){return A.indexOf(u)===i})}
function systat(a){
  var F={ime:1,tty:1,usr:1,sub:1,org:1},want=[],W=a.join(' ').replace(/,/g,' ').trim().split(/\s+/).filter(Boolean).map(up),i=0;
  function bad(w){err('?Invalid SYSTAT argument - Not confirmed - "'+w+'"');return false}
  function sel(x){want.push(x);F.job=F.nhd=1}
  for(;i<W.length;i++){
    var w=W[i],k=kwOf(w,SYSKW);
    if(w==='.'){sel({job:JOB});F.ime=1;continue}
    if(k==='ALL'){['all','cls','tty','usr','sub','tim','con','lim','cjb','sta','org'].forEach(function(x){F[x]=1});continue}
    if(k==='NO'){
      var n=kwOf(W[++i]||'',SYSNO);if(!n)return bad(W[i]||'');
      var off={'.':'ime',CLASS:'cls',CONTROLLING:'cjb',DIRECTORY:'con',LIMIT:'lim',ORIGIN:'org',STATE:'sta',TIME:'tim',WHAT:'sub',WHERE:'tty',WHO:'usr'};
      if(n==='HEADER'){F.hed=0;F.nhd=1}else if(n==='OPERATOR')F.nop=1;else if(n==='SYSTEM')F.job=1;else F[off[n]]=0;
      continue;
    }
    if(k==='LINE'){var t=up(W[++i]||'');if(/^D(E(T(A(C(H(E(D)?)?)?)?)?)?)?$/.test(t)&&t)sel({tty:'DET'});else if(/^[0-7]+$/.test(t))sel({tty:String(parseInt(t,8).toString(8))});else return bad(t);continue}
    if(k==='PROGRAM'){var p=W[++i];if(!p)return bad('');sel({prg:p.slice(0,6)});continue}
    if(k==='LPT'){if(!S.on){err('?LOGIN please');return false}continue}
    if(k){F[{CLASS:'cls',CONTROLLING:'cjb',DIRECTORY:'con',HEADER:'hed',LIMIT:'lim',ORIGIN:'org',STATE:'sta',SYSTEM:'njb',TIME:'tim',WHAT:'sub',WHERE:'tty',WHO:'usr'}[k]]=1;continue}
    if(users().indexOf(w)>=0){sel({user:w});continue}
    var dm=w.match(/^(?:PS:)?<([^>]*)>$/);if(dm&&users().indexOf(dm[1])>=0){sel({user:dm[1]});continue} /* a login directory: the user's own */
    if(/^\d+$/.test(w)){sel({job:+w});continue}
    return bad(w);
  }
  if(!F.job&&!F.njb)F.job=F.njb=1;
  if(!F.hed&&!F.nhd)F.hed=1;
  if(F.cls){if(!F.all)P.typeLine('%Class scheduling is off');F.cls=0}
  var n=P.now(),J=jobs(),L=[];
  if(F.njb)L.push(' '+DAY3[n.getDay()]+' '+dt(n)+'  Up '+hms(Date.now()-BOOTED+(3*24+4)*36e5+17*6e4),' 3+'+(J.length+1-3)+' Jobs   Load av   1.42   1.17   1.05','');
  if(F.job){
    var own=[JOB,TTY,'SYSTAT',S.on?me():'Not logged in'],all=J.concat([own]).sort(function(x,y){return x[0]-y[0]});
    all=all.filter(function(j){
      if(j===own&&!F.ime)return false;
      if(!want.length)return true;
      return want.some(function(x){return x.job===j[0]||x.user===j[3]||x.tty!==undefined&&x.tty===String(j[1])||x.prg&&x.prg===j[2]});
    });
    var head=false;
    [all.filter(function(j){return j[3]!=='OPERATOR'}),F.nop?[]:all.filter(function(j){return j[3]==='OPERATOR'})].forEach(function(G,pass){
      G.forEach(function(j,k){
        if(!head&&F.hed){L.push(heading(F));head=true}
        else if(pass===1&&k===0)L.push(''); /* SYSTS2: users and OPERATOR apart */
        L.push(row(j,j===own,F));
      });
    });
  }
  say(L);
  return true;
}
function heading(F){ /* Line over the line numbers' right edge (TOPS-20 6.1 under KLH10: " Job  Line Program  User              Origin") */
  return ' Job'+(F.cjb?' CJB':'')+(F.tty?'  Line':'')+(F.sub?' Program':'')+(F.sta?' State':'')+(F.tim?'  Time   ':'')+(F.lim?'  Limit  ':'')+
    (F.usr?'  User'+(F.con?', <Directory>':'')+(F.org?(F.con?'':'            ')+'  Origin':''):'');
}
function row(j,star,F){
  F=F||{tty:1,usr:1,sub:1};
  var det=j[1]==='DET',sec=star?Math.min(59,1+Math.floor((P.now()-P.st.login)/60000)):(j[0]*37)%3600+(j[0]*11)%60; /* the CPU time each has used */
  return String(j[0]).padStart(4)+(star?'*':' ')+(F.cjb?'    ':'')+(F.tty?(det?'  DET':String(j[1]).padStart(5)):'')+(F.sub?'  '+j[2].padEnd(6):'')+
    (F.sta?(det||star?'  RUN ':'  TI  '):'')+(F.tim?'  '+hms(sec*1000):'')+(F.lim?'         ':'')+
    (F.usr?'  '+j[3]+(F.con&&star&&S.on&&P.st.cwd!==S.home?', '+dirName(P.st.cwd):''):'');
}
cmd('SYSTAT','','text',function(a){systat(a)},{out:true,kw:function(){return ['.','ALL','DIRECTORY','HEADER','LINE','NO','ORIGIN','PROGRAM','STATE','SYSTEM','TIME','WHAT','WHERE','WHO']},kwTail:['  or user name','  or Decimal job number','  or confirm with carriage return']});
cmd('INFORMATION','(ABOUT)','text',function(a){info(a)},{out:true,kw:function(){return Object.keys(INFO).sort().filter(function(k){return S.on||INFO[k].out})}});
var INFO={};
function topic(name,run,o){INFO[name]=Object.assign({run:run},o||{})}
/* What the 6.1 EXEC prints for each, for a job at command level with no program in memory (execin.mac, exec0.mac;
   DEC's build, without PCL: no ERROR-NUMBER, PCL-OBJECTS or VARIABLE). The counts are this system's. */
function tab(t){return t+' '.repeat(8-t.length%8)}
function report(L){return function(){say(L.map(function(l){return typeof l==='function'?l():l}))}}
topic('ADDRESS-BREAK',report([' No program']));
topic('ALERTS',report([' No alerts set','',' Alerts are not automatic']));
topic('ARCHIVE-STATUS',function(){}); /* only files with archiving asked for or migration refused, and there are none */
topic('CLUSTER',report([tab(' Local Cluster Node:     ')+'DEC20',' Accessible TOPS-20 Hosts:']));
topic('COMMAND-LEVEL',report([' SET NO LATE-CLEAR-TYPEAHEAD',' SET NO AUTOMATIC (MAIL AND ALERT CHECKS)']),{out:true});
topic('DEFAULTS',report([' SET DEFAULT TAKE NO ECHO (COMMANDS FROM "TAKE" FILE)',' SET DEFAULT TAKE DISALLOW (ERRORS DURING "TAKE" FILE)']));
topic('FILE-STATUS',report([function(){return ' Connected to '+dirName(P.st.cwd)+'.  JFNS:'},tab(' 1   <SYSTEM>EXEC.EXE.1')+' Read, Execute','','Devices assigned to/opened by this job: TTY'+TTY,'']));
topic('FORK-STATUS',function(){}); /* the EXEC's inferior forks: none */
topic('MEMORY-USAGE',report([' No program']));
topic('MONITOR-STATISTICS',report([function(){return ' Up '+hms(Date.now()-BOOTED+(3*24+4)*36e5+17*6e4)},' Idle 41%  Waiting 9%  Sched ovh 6%  Pager traps 3%',' Swap reads 31877 Writes 12406  File reads 412873 Writes 98112',
  ' 1792 Pages of user memory',' 108723 Term wakeups  2241067 Term interrupts',' NBAL av   2.41  NRUN av   1.38',' Runtime of jobs on sched queues 0-5 (sec)',tab('')+tab('9214')+tab('3307')+tab('1882')+tab('2741')+tab('688')+'401']));
topic('PROGRAM-STATUS',report([function(){var n=P.now();return ' Used 0:00:'+P.p2(Math.min(59,1+Math.floor((n-P.st.login)/60000)))+' in '+hms(n-P.st.login)},' TOPS-20: 0:00:00.4',' SET UUO-SIMULATION (FOR PROGRAM)',' SET CONTROL-C-CAPABILITY (OF PROGRAM)',' SET TYPEOUT MODE NUMERIC']));
topic('PSI-STATUS',report([' No program']));
topic('SPOOLED-OUTPUT-ACTION',report([' SET SPOOLED-OUTPUT IMMEDIATE']));
topic('STRUCTURE',report(['Status of structure PS:','Mount count: 0, open file count: 97, units in structure: 2','Public Domestic ','No users have PS: MOUNTed','No users are ACCESSing PS:',
  function(){return 'Users CONNECTed to PS: '+jobs().map(function(j){return j[3]}).concat(S.on?[me()]:[]).filter(function(u,i,A){return A.indexOf(u)===i}).join(', ')}]));
topic('SUBSYSTEM-STATISTICS',report(['',' Subsys  Time(sec)   PGF/SEC   Nblocks   WS-size   Scounts'].concat([['EXEC',4127,'1.86',90213,'61.4',0],['RDMAIL',210,'2.07',4187,'38.2',211],['EDIT',1876,'3.12',38804,'62.7',96],
  ['MACRO',640,'4.40',12033,'71.9',38],['LINK',302,'5.18',6521,'93.0',37],['FORTRA',955,'3.61',17760,'124.5',29],['EDT',611,'0.94',13107,'90.3',18],['SYSTAT',58,'0.31',904,'22.6',412]].map(function(x){
    return tab(' '+x[0])+String(x[1]).padStart(12)+('    '+x[2].padStart(6))+String(x[3]).padStart(12)+('    '+x[4].padStart(6))+(x[0]==='EXEC'?'':String(x[5]).padStart(12));
  }),[''])));
topic('SUPERIORS',report(['%No superior forks']));
topic('TAPE-PARAMETERS',report([' SET TAPE DENSITY 1600',' SET TAPE PARITY ODD',' SET TAPE FORMAT CORE-DUMP',' SET TAPE RECORD-LENGTH 512']));
topic('VOLUMES',function(){err('?Invalid device designator')}); /* a tape set name it must have, and no tape set is mounted */
topic('ARPANET',report(['%No ARPANET']),{out:true});
topic('DECNET',report(['%No DECNET nodes accessible']),{out:true});
['BATCH-REQUESTS','MOUNT-REQUESTS','OUTPUT-REQUESTS','RETRIEVAL-REQUESTS'].forEach(function(k){topic(k,function(){P.typeLine('[The queues are empty]')})});
topic('AVAILABLE',function(){P.typeLine(' Terminals available to users: TTY12-TTY47')},{out:true});
topic('VERSION',function(){say([MON,EXEC])},{out:true});
/* SYSINF (execin.mac): every line, always; the network logins too */
topic('SYSTEM-STATUS',function(){say([' Operator is in attendance',' Remote logins allowed',' Local logins allowed',' Pseudo-terminal logins allowed',' ARPANET terminal logins allowed',' DECnet terminal logins allowed',
  ' Console terminal login allowed',' Accounting is being done',' Account validation is disabled',' Working set preloading is enabled',' Sending of system level zero messages is enabled',
  ' Sending of system level one messages is enabled',' Job zero CTY output is enabled',' Tape-drive allocation is disabled',' Automatic file-retrieval-waits allowed',
  ' Maximum offline-expiration is 180 days',' Scheduler bias-control setting is 11',' Class scheduling is disabled'])},{out:true});
/* .JOBST and ACTSTG (execin.mac): job, line and user on one line, the directory only when connected elsewhere */
topic('JOB-STATUS',function(){say([' Job '+JOB+', TTY'+TTY+', User '+me()+(P.st.cwd!==S.home?', '+dirName(P.st.cwd):''),' Account '+me()])});
topic('DISK-USAGE',function(){
  var d=folder(P.st.cwd),used=d?entries(d,true).reduce(function(s,e){return s+pages(e.node)},0):0;
  say([' '+dirName(P.st.cwd),' '+used+' Pages assigned',' 250 Working pages, 250 Permanent pages allowed',' 41822 Pages free on PS:, 113506 pages used.']);
});
/* DIRPNT (exec4.mac): the account default is always there, "- none set" when there is none */
topic('DIRECTORY',function(){say([' Name '+dirName(P.st.cwd),' Working disk storage page limit 250',' Permanent disk storage page limit 250',' Number of directory '+DIRNO,' Account default for LOGIN - none set',' Last LOGIN '+dt(S.last),' TOPS10 project-programmer number - none set'])}); /* the last line as 6.1's EXEC gives it (under KLH10) */
topic('MAIL',function(){P.typeLine(newMail()?' Mail '+mailFrom():' No new mail exists')},{}); /* execin.mac: ETYPE < Mail %1\> */
topic('TERMINAL-MODE',function(){say([' TERMINAL VT100',' TERMINAL SPEED 9600',' TERMINAL LENGTH 24',' TERMINAL WIDTH 80',' TERMINAL LOWERCASE',' TERMINAL NO RAISE',' TERMINAL INDICATE',' TERMINAL FULLDUPLEX'])});
/* the job's names (from DEFINE; the LOGIN.CMD files make them), the system's, ALL, or one name: no blank before each, and
   with JOB-WIDE and SYSTEM-WIDE headings for ALL and a name (TOPS-20 6.1 under KLH10) */
topic('LOGICAL-NAMES',function(a){
  var w=up(a[0]||''),SYSN=Object.keys(LOGICAL).concat(['hlp','ps']).sort();
  function job(){return Object.keys(JOBLOG).sort().map(function(k){return up(k)+': => '+JOBLOG[k].text})}
  function sys(){return SYSN.map(function(k){return up(k)+': => '+sysText(k)})}
  if(!w||'JOB'.indexOf(w)===0){say(job());return}
  if('SYSTEM'.indexOf(w)===0){say(sys());return}
  if('ALL'.indexOf(w)===0){say(['Job-wide logical names:',''].concat(job(),['','System-wide logical names:',''],sys()));return}
  var n=w.replace(/:$/,'').toLowerCase(),L=[];
  if(P.has(JOBLOG,n))L=['Job-wide:','',up(n)+': => '+JOBLOG[n].text];
  if(SYSN.indexOf(n)>=0)L=L.concat(L.length?['']:[],['System-wide:','',up(n)+': => '+sysText(n)]);
  if(!L.length){P.typeLine('%Logical name '+up(n)+': is not defined');return}
  say(L);
});
function info(a){
  var w=up(a[0]||'');
  if(!w){err('?Null switch or keyword given');return}
  var K=Object.keys(INFO).filter(function(k){return (S.on||INFO[k].out)&&k.indexOf(w)===0});
  if(K.length!==1&&K.indexOf(w)<0){err('?'+(K.length?'Ambiguous':'Does not match switch or keyword')+' - "'+w+'"');return}
  INFO[K.length===1?K[0]:w].run(a.slice(1));
}
/* ---------- mail: each user's MAIL.TXT.1 in the login directory, as DEC's MAILER writes it: each message after a line
   "date,size;flags" (the size in characters, ten digits, a line ending CR LF; the flags twelve octal digits), then its
   header lines, a blank line, the text and a line of ========. The site's letter is the first message in the guest's,
   from the site's owner. RDMAIL and the EXEC's mail check read the file. ---------- */
var MHOST='DEC20',ZONE=(function(){try{var z=new Intl.DateTimeFormat('en-US',{timeZoneName:'short'}).formatToParts(new Date()).filter(function(x){return x.type==='timeZoneName'})[0].value;return /^[A-Z]{3}$/.test(z)?z:'EST'}catch(e){return 'EST'}})();
function mboxNode(home){var n=P.find((home==='/'?'':home)+'/mail.txt.1',true);return n&&n.type==='f'?n:null}
function mstamp(d){var y=d.getFullYear();return String(d.getDate()).padStart(2)+'-'+MON3[d.getMonth()]+'-'+(y>=1900&&y<2000?String(y).slice(2):y)+' '+tod(d)+'-'+ZONE} /* the date on a message's first line: ODTIM's own form, with the zone (mailer.mac) */
function mdate(d){return d.getDate()+' '+MON3[d.getMonth()]+' '+d.getFullYear()+' '+P.p2(d.getHours())+P.p2(d.getMinutes())+'-'+ZONE} /* its Date: header: ODTIM with OT%4YR, OT%SPA, OT%NCO, OT%NSC, OT%TMZ (mailer.mac) */
var MSTAMP=/^ ?(\d{1,2})-([A-Z][a-z]{2})-(\d\d|\d{4}) (\d\d):(\d\d):(\d\d)-[A-Z]+,(\d+);(\d{12})$/;
function mailbox(home){ /* the messages in a MAIL.TXT.1: {i (its first line), date, flags, raw (its lines), text, head {from,to,cc,subject,date}, body} */
  var n=mboxNode(home);if(!n)return [];
  var R=P.body(n)||[],L=P.text(n),M=[],cur=null;
  L.forEach(function(t,i){
    var m=t.match(MSTAMP);
    if(m){cur={i:i,date:new Date(m[3].length===4?+m[3]:2000+(+m[3]<50?+m[3]:+m[3]-100),MON3.indexOf(m[2]),+m[1],+m[4],+m[5],+m[6]),flags:parseInt(m[8],8),raw:[],text:[],head:{},body:[],bodyRaw:[]};M.push(cur);return}
    if(!cur)return;
    cur.raw.push(R[i]);cur.text.push(t);
  });
  M.forEach(function(m){
    var k=m.text.indexOf('');if(k<0)k=m.text.length;
    m.text.slice(0,k).forEach(function(h){var x=h.match(/^([A-Za-z-]+):\s*(.*)$/);if(x)m.head[x[1].toLowerCase()]=x[2]});
    m.body=m.text.slice(k+1);m.bodyRaw=m.raw.slice(k+1);
    m.size=m.text.reduce(function(s,t){return s+t.length+2},0);
  });
  return M;
}
function mailWrite(home,M,owner,came){ /* the size in seven digits, as DEC's MAILER writes it (" 5-Nov-86 11:05:31-GMT,0000114;000000000000" on a real 6.1); the messages back into MAIL.TXT.1 (made if need be, in a directory the mailer writes in for its owner);
  came: the mailer adding one, which is what makes it new mail */
  var p=(home==='/'?'':home)+'/mail.txt.1',L=[];
  M.forEach(function(m){L.push(mstamp(m.date)+','+String(m.size).padStart(7,'0')+';'+('000000000000'+m.flags.toString(8)).slice(-12));L=L.concat(m.raw)});
  var n=P.find(p,true);
  if(n){n.body=L;n.size=0;if(came)n.date=new Date(Math.max(P.now().getTime(),(n.readAt?n.readAt.getTime():0)+1000))} /* written after it was read, though in the same second */else P.put(p,'f',{owner:owner||'operator',date:P.now(),body:L});
}
function mailMake(from,to,cc,subject,raw,date){ /* a message as MAILER delivers what MAIL hands it: Sender, Date, From, To, Cc (empty
  or not) and Subject, the text, and three blanks and ======== after it (TOPS-20 6.1 under KLH10: MAIL, then TYPE MAIL.TXT) */
  var h=['Sender: '+from,'Date: '+mdate(date),'From: '+from,'To: '+to,'Cc: '+cc,'Subject: '+subject,''],m={date:date,flags:0,raw:h.concat(raw,['   ========'])};
  m.size=m.raw.reduce(function(s,l){return s+mplain(l).length+2},0);
  return m;
}
function mplain(l){return String(P.lineOf(l)[0]).replace(/\u0003([^\u0004]*)(\u0004|$)/g,'$1').replace(/\u0005[\s\S]?/g,'').replace(/[\u0001-\u0004]/g,'')} /* a line's text, as TYPE shows it */
function mailWho(m){var f=(m.head.from||'').replace(/^.*<([^>]*)>.*$/,'$1');return up(f.replace(/@.*$/,'').replace(/ at .*$/i,'').trim())} /* the user a message is from */
function myMail(){return mailbox(S.home)}
function newMail(home){var n=mboxNode(home||S.home);return !!n&&!(n.readAt>=n.date)} /* MALCHK: written since it was last read (RDMAIL, or TYPE, reads it) */
function mailFrom(){ /* MALCHK (execsu.mac): "from %2M at %3\%4E", who last wrote MAIL.TXT.1 and when, with the date too once that is a day ago */
  var n=mboxNode(S.home),M=myMail(),m=M[M.length-1],d=n?n.date:P.mailSent();return 'from '+(m?mailWho(m):up(P.profile.owner))+' at '+(P.now()-d>=864e5?day(d)+' ':'')+tod(d);
}
/* OPERATOR has WHEEL and OPERATOR capabilities: ENABLE makes them work ($), DISABLE puts them away (@).
   Anyone may ENABLE, as in the real EXEC; for anyone else the $ is all it changes. */
function disable(){var c=P.st.cwd;S.en=false;if(P.unsu())P.st.cwd=c} /* still connected where it was */
function enable(){S.en=true;if(S.home==='/operator')P.su()}
cmd('LOGOUT','','',function(){
  var n=P.now();
  if(!S.on){say(['Killed Job '+JOB+', TTY'+TTY+', at '+dt(n)]);return}
  [S.home,P.st.cwd].forEach(function(abs,i,A){ /* LOGOUT expunges the login and connected directories (6.1 Commands Reference, LOGOUT) */
    var d=folder(abs);if(!d||A.indexOf(abs)<i||!mine(abs))return;
    entries(d,true).forEach(function(e){if(e.node.del)delete d.kids[e.key]});
  });
  disable();
  say(['Killed Job '+JOB+', User '+me()+', Account '+me()+', TTY'+TTY+', at '+dt(n),' Used 0:00:'+P.p2(Math.min(59,1+Math.floor((n-P.st.login)/60000)))+' in '+hms(n-P.st.login),'',MON,'']);
  S.on=false;S.last=P.st.login;JOBLOG={};
  var o=P.find('/operator',true);if(o)o.prot=true; /* OPERATOR's own directory is OPERATOR's alone */
  P.st.user=GUEST.user;P.st.home=S.home=GUEST.home;P.st.cwd=P.st.home;
},{out:true});
cmd('LOGIN','','user',function(a){
  var u=(a[0]||'').toLowerCase();
  if(!u){err('?Missing user name');return}
  if(['guest','operator',P.profile.owner].indexOf(u)<0){err('?No such user name - "'+up(u)+'"');return}
  function go(word){
    if(word===null||word===P.INT)return;
    var op=u==='operator',pw=P.profile.rootPassword;
    if(u!=='guest'&&!(op&&pw&&up(word)===up(pw))){P.pause(1400);err('?Incorrect password');return} /* the EXEC's word for it; case does not matter */
    var n=P.now();S.on=true;P.st.login=n;
    if(op){var o=P.find('/operator',true);if(o)o.prot=false}
    P.st.user=op?'operator':GUEST.user;P.st.home=S.home=op?'/operator':GUEST.home;P.st.cwd=P.st.home;
    say(jobLine(n).concat(WELCOME));
    afterLogin();
  }
  if(a.length>1){go(a[1]);return}
  P.ask('Password: ',go,true,true);
},{login:true,out:true,help:'User name'});
/* After LOGIN the EXEC takes SYSTEM:LOGIN.CMD, then LOGIN.CMD in the login directory, ending each with " End of" its name
   (exec0.mac CMDIN, CCHEOF); back at the terminal, MESMES (exec1.mac) says whether there is mail */
function afterLogin(){
  [['/system','SYSTEM:'],[S.home,'']].forEach(function(x){
    var d=folder(x[0]),e=d&&!d.prot&&newest(entries(d)).filter(function(e){return e.name==='login'&&e.ext==='cmd'&&e.node.type!=='d'})[0];
    if(e)take(e.node,x[1]+show(e));
  });
  P.queue(function(){if(S.on&&newMail())P.typeLine(' You have mail '+mailFrom())});
}
var TAKES=[]; /* the command files being read, innermost last: seven at most */
function take(node,shown){ /* the lines of a command file, as if typed but not shown; TAKE alone ends it with no "End of" */
  var L=P.text(node),fr={stop:false,shown:shown,end:false},on=S.on;
  P.queue(function(){
    TAKES.push(fr);
    L.forEach(function(l){P.queue(function(){if(fr.stop)return;if(S.on!==on){fr.stop=true;return} /* LOGOUT in it */if(/^\s*TAKE\s*$/i.test(l)){fr.stop=true;return}parseLine(l)})});
    P.queue(function(){fr.end=true});
    P.queue(function(){var i=TAKES.indexOf(fr);if(i>=0)TAKES.splice(i,1);if(fr.end&&!fr.stop)P.typeLine(' End of '+shown)},true); /* after a CTRL/C too, to close it */
  });
}
function jobLine(n){return [' Job '+JOB+' on TTY'+TTY+' '+dt(n)+', Last Login '+dt(S.last)]}
function run(a,raw,where){ /* R and RUN: the program the first word names, then only a switch or the end of the line
  (the EXEC's GET1S and GSWIS: /USE-SECTION, else CONFIRM), so nothing goes on to the program; typed at the @ prompt by
  its own name, a program has the rest of the line in the rescan buffer. No name: GTJFN's GJFX33, which CMERRX gives with
  the rest of the line as typed, if any (CPFN, CMERR$): R /FOO, RUN SYS: (so TOPS-20 7.1's EXEC under KLH10) */
  if(!a[0]){err('?Filename was not specified');return}
  var r=program(a[0].replace(/\/.*$/,''),where),sw=(a[0].match(/\/.*$/)||[''])[0]+a.slice(1).join('');
  if(!r.S.name){err('?Filename was not specified - "'+String(raw||a.join(' ')).replace(/\([^)]*\)/g,' ').trim().replace(/^[^\s\/]+\s*/,'')+'"');return}
  if(!r.e){err('?File not found - "'+up(a[0].replace(/\/.*$/,''))+'"');return} /* the name as typed: RUN SYS:MM, R FINGER (TOPS-20 6.1 under KLH10) */
  if(sw&&!/^(\/U(S(E(-(S(E(C(T(I(O(N)?)?)?)?)?)?)?)?)?)?:\d+)+$/i.test(sw)){err(sw.charAt(0)==='/'?'?Does not match switch - "'+up(sw.split('/')[1].split(':')[0])+'"':'?Not confirmed');return}
  runFile(r,[]);
}
cmd('R','(PROGRAM)','prog',function(a,raw){run(a,raw,'sys')});
cmd('RUN','(PROGRAM)','file',function(a,raw){run(a,raw,null)});
/* ERUN (PROGRAM): a program from SYS: in an ephemeral fork, which leaves the one in memory alone (execp.mac .ERUN: CPFN,
   then CONFIRM, then REPH). A name it cannot have is a JSYS error, CJERR's, with no "- text" after it */
cmd('ERUN','(PROGRAM)','prog',function(a){
  if(!a[0]){err('?Filename was not specified');return}
  var r=program(a[0].replace(/\/.*$/,''),'sys');
  if(!r.S.name){err('?Filename was not specified');return}
  if(!r.e){err('?File not found');return}
  if(/\//.test(a[0])||a.length>1){err('?Not confirmed');return}
  runFile(r,[]);
});
cmd('HELP','(ON SUBJECT)','text',function(a){helpOn(a)},{kw:function(){return helpTopics()},kwTail:['  or confirm with carriage return']});

/* ---------- HELP (ON SUBJECT): the files in HLP: (.HELP, execin.mac). Alone it types HLP:HELP.HLP; a subject is the name
   of a .HLP file there, typed in full, and nothing else will do: not an abbreviation, unless ESCAPE finished it. The files
   are those a 6.1 system installed from DEC's tapes has, its own and FORTRAN-20 V10's (hlp.js, whose text loads the first time one is read or HELP runs), with their sizes, byte sizes and dates as VDIRECTORY
   gives them there. ---------- */
var HLPFILES="actgen.hlp.1 612 7 19770811124436|checkd.hlp.1 1365 36 19840910131845|chkpnt.hlp.1 1103 7 19770801114332|cref.hlp.1 1140 7 19800717070000|dluser.hlp.1 836 7 19760224100537|dumper.hlp.1 19031 7 19850123142112|edit.hlp.1 7887 7 19760609103717|edt.hlp.1 21548 36 19850828034458|fe.hlp.1 145 7 19760429082504|filcom.hlp.1 1101 7 19850318103203|forddt.hlp.1 3019 7 19850507201000|fortra.hlp.1 5901 7 19850507201000|help.hlp.1 482 7 19791023123156|link.hlp.1 3745 36 19841107184103|macro.hlp.1 685 7 19850904073924|mail.hlp.1 1536 7 19760125054742|maklib.hlp.1 2150 7 19821201025300|makram.hlp.1 3243 7 19760721010239|makvfu.hlp.1 3845 7 19760805064129|opr.hlp.1 26350 7 19841129073201|please.hlp.1 1935 7 19800424073900|ptycon.hlp.1 1207 7 19760224100545|rdmail.hlp.1 637 7 19790530071759|reaper.hlp.1 1233 7 19850620083602|rsxfmt.hlp.1 2861 7 19800601212041|runinp.hlp.1 6625 7 19760806012309|runoff.hlp.1 6227 7 19821121193827|sysjob.hlp.1 5679 7 19820329074702|tcx.hlp.1 3785 7 19820617123338|terminal.hlp.1 1191 36 19850124113502|toc.hlp.1 3684 7 19820617123348|ulist.hlp.1 731 7 19760224100549|watch.hlp.1 5327 7 19800213052600";
function hlpPut(Q){ /* the .HLP files in <SUBSYS>: the distribution's, whose text comes with hlp.js */
  HLPFILES.split('|').forEach(function(r){
    var f=r.split(' '),name=f[0],key=name.replace(/\.\d+$/,''),d=f[3],bs=+f[2],n=+f[1];
    Q.put('/subsys/'+name,'f',{owner:'operator',author:/^(forddt|fortra)\.hlp/.test(name)?undefined:'DMCDANIEL',date:new Date(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8),+d.slice(8,10),+d.slice(10,12),+d.slice(12,14)),
      size:bs===36?n*5:n,hlp:[n,bs],later:['hlp.js'],
      body:function(){var t=P.tops20hlp&&P.tops20hlp[key];return t==null?[]:t.replace(/\n$/,'').split('\n')}});
  });
}
function hlpLoaded(){return !!P.tops20hlp}
function helpFiles(){ /* the .HLP files in HLP:, the first of each name along its list */
  var seen={},L=[];
  (logical('hlp')||[]).forEach(function(abs){var d=folder(abs);if(d)newest(entries(d)).forEach(function(e){if(e.ext==='hlp'&&e.node.type!=='d'&&!seen[e.name]){seen[e.name]=1;L.push(e)}})});
  return L;
}
function helpTopics(){return helpFiles().map(function(e){return up(e.name)}).sort()}
function helpOn(a){
  var t=up(a[0]||''),e;
  if(!t){e=helpFiles().filter(function(x){return x.name==='help'})[0];if(!e){err('?No help available on that subject');return}say(P.text(e.node));return}
  if(helpTopics().indexOf(t)<0){ /* CMERRX, with the field's own error: HELP XYZZY, HELP EDI (TOPS-20 7.1's EXEC under KLH10) */
    err('?Invalid HELP request, try "HELP<RET>" - '+(helpTopics().some(function(k){return k.indexOf(t)===0})?'No more files in this specification':'Does not match switch or keyword')+' - "'+t+'"');return;
  }
  e=helpFiles().filter(function(x){return up(x.name)===t})[0];
  say(P.text(e.node));
}

/* ---------- DEC's mail programs in SYS:, MAIL and RDMAIL: mail.js ---------- */
['mail','rdmail'].forEach(function(k){PROG[k]=function(a){later('mail.js',function(){T20[k](a||[])})}});

/* ---------- the rest of the EXEC's commands, as each answers an ordinary user (the 6.1 EXEC's source, and the
   examples in the 6.1 Commands Reference Manual); and the programs in SYS: ---------- */
var LVL=0,FORK=null,REQ=461,LINKED=null,ASSIGNED={},ACCESSED={},LASTEDIT=null,DETACHED=null;
function attached(u){ /* the jobs a user has at a terminal: [job, line, program] */
  var J=jobs().filter(function(j){return j[3]===u&&j[1]!=='DET'});
  if(S.on&&u===me())J.push([JOB,TTY,'EXEC',u]);
  return J;
}
function known(u){return users().indexOf(u)>=0||u===up(P.profile.owner)}
function fileList(a){return a.join(' ').split(',').map(function(x){return x.replace(/\/\S*/g,'').trim()}).filter(Boolean)}
function switches(a){return (a.join(' ').match(/\/[A-Z0-9-]+(:\S*)?/gi)||[])}
function readable(spec,dflt){ /* the file a spec means, to be read; or null, the EXEC's message given */
  var r=find1(spec,dflt);
  if(!r.e&&dflt&&parse(spec).ext===null){var any=find1(spec+'.*');if(any.e)r=any}
  if(!r.e){var T=parse(spec,dflt);err('?'+(parse(spec).ext===null&&!dflt?'No such filename':'File not found')+' - "'+said(T)+'"');return null}
  if(r.e.node.type==='d'){err('?File is a directory - "'+show(r.e)+'"');return null}
  if(r.e.node.prot){err('?Read access required - "'+dirName(r.abs)+show(r.e)+'"');return null}
  return r;
}

/* PUSH (COMMAND LEVEL) starts another EXEC under this one; POP leaves it (exec1.mac .PUSH, .POP) */
BYNAME.PUSH.run=function(){LVL++;say(['',EXEC])};
BYNAME.POP.run=function(){if(!LVL){err('?No higher command level');return}LVL--};

/* SEND (TO) user message: TTMSG to each of the user's terminals, "[From USER on line n:" then the text, on one line when
   it fits; a user with jobs on more than one terminal is asked which (exec1.mac .SEND, LINCHK). Lines are in octal. */
BYNAME.SEND.run=function(a,raw){
  var to=up(a[0]||''),text=String(raw||'').replace(/^\s*\S+\s*(\(TO\)\s*)?\S*\s?/i,'');
  if(!to){err('?User name or terminal number required');return}
  if(to==='*'){err('?WHEEL or OPERATOR capability required');return} /* TTMSG to all lines */
  function deliver(line){
    var msg='[From '+me()+' on line '+TTY+':',body=text;
    var whole=msg+'   '+body+']';
    if(+line===TTY)say(whole.length<80?['',whole]:['',msg,' '+body+']']);
  }
  if(/^[0-7]+$/.test(to)){deliver(parseInt(to,8).toString(8));return}
  if(!known(to)){err('?No such user name - "'+to+'"');return}
  var J=attached(to);
  if(!J.length){err(jobs().some(function(j){return j[3]===to})?'?User has detached jobs only,  Send mail instead':'?User is not logged in, Send mail instead');return}
  if(J.length===1){deliver(J[0][1]);return}
  say(J.map(function(j){return ' TTY'+j[1]+', running '+j[2]}));
  P.ask('TTY: ',function(l){
    if(l===null||l===P.INT)return;
    var t=l.trim()||String(J[0][1]);
    if(!J.some(function(j){return String(j[1])===t})){err('?Terminal number does not belong to specified user');return}
    deliver(t);
  });
};
/* TALK (TO) user and ADVISE (USER) user: the same search for the user's terminals (exec1.mac LINK0); TALK links the two
   terminals, and the monitor says so on both; ADVISE sends what you type to the other job as if typed there, until CTRL/E */
function linkTo(a,advise){
  var to=up(a[0]||'');
  if(!to){err('?User name or terminal number required');return}
  function go(line,prog,user){
    if(+line===TTY){err(advise?'?Cannot advise self':'?Cannot talk to self');return}
    if(!advise){LINKED=line;say(['LINK FROM '+me()+', TTY '+TTY]);return}
    say(['Escape character is <CTRL>E, type <CTRL>^? for help',(user||'?')+' JOB '+(jobs().filter(function(j){return String(j[1])===String(line)}).map(function(j){return j[0]})[0]||'?')+' '+(prog||'EXEC'),'','LINK FROM '+me()+', TTY '+TTY,'[Advising]']);
    (function loop(){P.ask('',function(l){if(l===null||l===P.INT||/\u0005/.test(l))return;loop()},true)})();
  }
  if(/^[0-7]+$/.test(to)){var j=jobs().filter(function(x){return String(x[1])===to})[0];go(to,j&&j[2],j&&j[3]);return}
  if(!known(to)){err('?User name or terminal number required');return}
  var J=attached(to).filter(function(j){return j[0]!==JOB});
  if(!J.length){
    if(to===me()){err(advise?'?Cannot advise self':'?Cannot talk to self');return}
    say([jobs().some(function(j){return j[3]===to})?'?User has detached jobs only':'?User is not logged in',' Send mail to the user instead']);P.status(1);return;
  }
  if(J.length===1){go(J[0][1],J[0][2],to);return}
  say(J.map(function(j){return ' TTY'+j[1]+', '+j[2]}));
  P.ask('TTY: ',function(l){
    if(l===null||l===P.INT)return;
    var t=l.trim()||String(J[0][1]),hit=J.filter(function(j){return String(j[1])===t})[0];
    if(!hit){err('?Nonexistent terminal number');return}
    go(hit[1],hit[2],to);
  });
}
BYNAME.TALK.run=function(a){linkTo(a,false)};
BYNAME.ADVISE.run=function(a){linkTo(a,true)};
BYNAME.BREAK.run=function(){LINKED=null};

/* APPEND (SOURCE FILE) files (TO) file: each source on the end of the destination, made if it is not there, and its name
   with [OK] (manual, APPEND examples) */
BYNAME.APPEND.run=function(a){
  if(a.length<2){err('?Missing file name');return}
  var dst=a[a.length-1],src=a.slice(0,-1).join(' ').split(',').map(function(x){return x.trim()}).filter(Boolean),add=[],names=[];
  for(var i=0;i<src.length;i++){
    var S=parse(src[i],{ext:''}),hit=[];
    S.dirs.forEach(function(abs){var d=folder(abs);if(d&&!d.prot)gens(matches(S,d),S).forEach(function(e){hit.push({e:e,abs:abs})})});
    if(!hit.length){err('?File not found - "'+said(S)+'"');return}
    for(var k=0;k<hit.length;k++){
      if(hit[k].e.node.prot||hit[k].e.node.type==='d'){err('?Read access required - "'+dirName(hit[k].abs)+show(hit[k].e)+'"');return}
      add=add.concat(P.text(hit[k].e.node));names.push((hit[k].abs!==P.st.cwd?'<'+up(hit[k].abs.slice(1)).replace(/\//g,'.')+'>':'')+show(hit[k].e));
    }
  }
  var t=find1(dst,{ext:''});
  if(t.e){
    if(!mine(t.abs)||t.e.node.prot||!P.mayAlter(t.e.node)){err('?Write or append access required - "'+dirName(t.abs)+show(t.e)+'"');return}
    var key=(t.abs==='/'?'':t.abs)+'/'+t.e.key;
    if(!P.writeFile(key,P.text(t.e.node).concat(add),false)){err('?Write or append access required - "'+show(t.e)+'"');return}
  }else if(!writeNew(dst,add))return;
  say(names.map(function(n){return ' '+n+' [OK]'}));
};

/* PRINT, SUBMIT, PLOT and PUNCH hand the files to QUASAR, which answers with the job's name, its request-ID and its limit
   (manual, the examples under each). The limit is in pages for the printer, a time for a batch job. */
function queue(kind,a,dflt){
  var L=fileList(a);
  if(!L.length){err('?Missing file name');return}
  var R=[];
  for(var i=0;i<L.length;i++){var r=readable(L[i],dflt);if(!r)return;R.push(r)}
  var name=up(R[0].e.name).slice(0,6);
  if(kind==='Batch'){say(R.map(function(r){return '[Batch job '+up(r.e.name).slice(0,6)+' queued, request-ID '+(REQ++)+', limit 0:05:00]'}));return}
  var lines=R.reduce(function(s,r){return s+(r.e.node.bin?pages(r.e.node)*50:P.text(r.e.node).length)},0);
  P.typeLine('['+kind+' job '+name+' queued, request-ID '+(REQ++)+', limit '+Math.max(1,Math.ceil(lines/45))+(R.length>1?', '+R.length+' files':'')+']');
}
BYNAME.PRINT.run=function(a){queue('Printer',a,{ext:''})};
BYNAME.SUBMIT.run=function(a){queue('Batch',a,{ext:'ctl'})};
BYNAME.PLOT.run=function(a){queue('Plotter',a,{ext:''})};
BYNAME.PUNCH.run=function(a){
  var m=up(a[0]||''),k=kwOf(m,['CARDS','PAPER-TAPE']);
  if(!m){err('?Null switch or keyword given');return}
  if(!k){err('?Does not match switch or keyword - "'+m+'"');return}
  queue(k==='CARDS'?'Card-Punch':'Papertape',a.slice(1),{ext:''});
};
var QKW=['BATCH','CARD-PUNCH','MOUNT','PAPER-TAPE','PLOT','PRINT','RETRIEVE'];
function qcmd(word){return function(a){ /* the queues are empty: nothing of yours to cancel or change (QUASAR's count, as
  TOPS-20 7.1 under KLH10 gives it: CANCEL PRINT FOO, CANCEL BATCH) */
  var m=up(a[0]||''),k=kwOf(m,QKW);
  if(!m){err('?Null switch or keyword given');return}
  if(!k){err('?Does not match switch or keyword - "'+m+'"');return}
  if(!a[1]||/^\//.test(a[1])){err('?Jobname or request ID required');return}
  P.typeLine('[No Jobs '+word+']');
}}
BYNAME.CANCEL.run=qcmd('canceled');
BYNAME.MODIFY.run=qcmd('modified');

/* ACCESS (TO DIRECTORY) gives the owner's rights in another directory, for its password; END-ACCESS gives them up
   (exec1.mac .ACCES, ACCHK); your own needs no password */
BYNAME.ACCESS.run=function(a){
  var S=parse(a[0]||''),abs=S.dirs[0],d=folder(abs);
  if(!a[0]||!/[<\[]/.test(a[0])||!d){err('?Does not match directory or user name, or structure not mounted');return}
  if(mine(abs)){ACCESSED[abs]=true;return}
  P.ask('Password: ',function(l){if(l!==null&&l!==P.INT)err('?Invalid password')},true,true);
};
BYNAME['END-ACCESS'].run=function(a){
  var S=parse(a[0]||''),abs=S.dirs[0];
  if(!a[0]||!/[<\[]/.test(a[0])||!folder(abs)){err('?Does not match directory or user name, or structure not mounted');return}
  if(ACCESSED[abs]){delete ACCESSED[abs];return}
  P.typeLine('%Directory '+dirName(abs)+' wasn\'t being ACCESSed');
};

/* ARCHIVE asks for a tape copy of each file, [Requested]; RETRIEVE brings back one that is off-line, and none here is;
   DISCARD drops the tape copy (exec1.mac .ARCHI, .RETRI, .DISCA) */
function eachFile(a,fn){
  var L=fileList(a);
  if(!L.length){err('?Missing file name');return}
  L.forEach(function(spec){
    var S=parse(spec),hit=false;
    S.dirs.forEach(function(abs){var d=folder(abs);if(!d||d.prot)return;gens(matches(S,d),S).forEach(function(e){if(e.node.type==='d')return;hit=true;fn(e,abs)})});
    if(!hit)err('%File not found - '+said(S));
  });
}
BYNAME.ARCHIVE.run=function(a){eachFile(a,function(e,abs){
  if(!mine(abs)||e.node.prot){err(' '+show(e)+' ?WHEEL or OPERATOR capability required');return}
  e.node.arch=true;P.typeLine(' '+show(e)+' [Requested]');
})};
BYNAME.RETRIEVE.run=function(a){eachFile(a,function(e){P.typeLine(' '+show(e)+' %File is already on-line')})};
BYNAME.DISCARD.run=function(a){eachFile(a,function(e,abs){
  if(!mine(abs)){err(' '+show(e)+' ?WHEEL or OPERATOR capability required');return}
  delete e.node.arch;P.typeLine(' '+show(e)+' [OK]');
})};
INFO['ARCHIVE-STATUS'].run=function(){ /* the files here with archiving asked for */
  var d=folder(P.st.cwd);if(!d)return;
  say(newest(entries(d)).filter(function(e){return e.node.arch}).map(function(e){return ' '+show(e)+' Archive requested'}));
};

/* A program in this job (a fork): GET and MERGE load one, START runs it, SAVE writes it out; with none, the EXEC says
   "?No program" (execp.mac .START, .CONT5, .SAVE, .RESS1, $REENT) or, for the fork commands, "?No current fork" */
function userExe(r){return r.e.node.bin&&r.e.node.type!=='d'&&/^EXE1 /.test(String(P.text(r.e.node)[0]||''))}
function canRun(r){return userExe(r)||r.abs==='/games'&&P.has(GAMES,r.e.name)&&P.has(P.cmds,r.e.name)||r.abs==='/subsys'&&P.has(PROG,r.e.name)}
function getProg(a,raw){
  if(!a[0]){err('?Filename was not specified');return}
  var r=program(a[0],null);
  if(!r.S.name){err('?Filename was not specified');return}
  if(!r.e){err('?File not found - "'+said(r.S)+'"');return}
  if(canRun(r)){FORK=r;return}
  runFile(r,[]); /* what keeps it from being loaded */
}
BYNAME.GET.run=getProg;BYNAME.MERGE.run=getProg;
BYNAME.START.run=function(){if(!FORK){err('?No program');return}if(FORK.kind==='user'){later('lang.js',function(){P.tops20.lang.start(FORK)});return}runFile(FORK,[])};
BYNAME.CONTINUE.run=function(){if(!FORK){err('?No program');return}if(FORK.kind==='user'){later('lang.js',function(){P.tops20.lang.cont(FORK)});return}if(FORK.resume){FORK.resume();return}runFile(FORK,[])}; /* a program that went back to the EXEC (DUMPER's ^C) goes on where it was */
BYNAME.REENTER.run=function(){err(FORK?'?No REENTER address':'?No program')};
BYNAME.RESET.run=function(){FORK=null};
function saveProg(a){
  if(!FORK&&P.advent&&P.advent.core){ /* ADVENTURE stopped by SUSPEND: its core image, run again by RUN */
    var sp=a[0]||'adventure',st=parse(sp,{ext:'exe'}),g=writeNew((sp.match(/^(.*?[:>\]])?/)[1]||'')+(st.name||'adventure')+'.'+(st.ext||'exe'),[]);
    if(!g)return;
    var at=st.dirs[0],path=(at==='/'?'':at)+'/'+g.name+'.'+g.ext+'.'+g.gen,nd=P.find(path,true);
    if(nd){nd.bin=true;nd.size=112*2560}
    P.advent.save(path);P.typeLine(' '+show(g)+' Saved');return;
  }
  if(!FORK){err('?No program');return}
  if(FORK.kind==='user'){var im=FORK;later('lang.js',function(){var g2=P.tops20.lang.save(im,a[0]||im.name);if(g2)P.typeLine(' '+show(g2)+' Saved')});return} /* what LOAD or LINK put together */
  var spec=a[0]||FORK.e.name,t=parse(spec,{ext:'exe'}),got=writeNew((spec.match(/^(.*?[:>\]])?/)[1]||'')+(t.name||FORK.e.name)+'.'+(t.ext||'exe'),[]);
  if(got){var n=P.find((parse(spec).dirs[0]==='/'?'':parse(spec).dirs[0])+'/'+got.name+'.'+got.ext+'.'+got.gen,true);if(n){n.bin=true;n.size=FORK.e.node.size}P.typeLine(' '+show(got)+' Saved')}
}
BYNAME.SAVE.run=saveProg;BYNAME.CSAVE.run=saveProg;
['EXAMINE','DEPOSIT','DDT'].forEach(function(k){BYNAME[k].run=function(){if(!FORK)err('?No program')}});
['FORK','KEEP','FREEZE'].forEach(function(k){BYNAME[k].run=function(){if(!FORK)err('?No current fork')}});

/* Devices: the terminal is yours already; the spooled devices belong to their spoolers; the tape drives may be ASSIGNed
   (tape-drive allocation is off, so MOUNT TAPE is refused). The operator keeps a scratch tape on MTA0: for users' DUMPER
   saves; MTA1: has none. A tape is its files (savesets) and where it is in them; MTA0:'s is kept in this browser, as a
   tape stays on the shelf (execmt.mac .ASSIG, .DEASS, TAPSTG) */
var TAPES={MTA0:{on:true,sets:[],pos:0},MTA1:{on:false,sets:[],pos:0}};
/* the scratch tape as it was left, checked when read: each saveset its name, date and files, each file where it goes, its
   name, generation and text as DUMPER wrote them (a spoiled one is a blank tape, not files put anywhere a name says) */
function tapeFile(f){
  return !!f&&typeof f==='object'&&typeof f.abs==='string'&&/^(\/[^\/.]+)*\/?$/.test(f.abs)&&f.abs.charAt(0)==='/'&&typeof f.name==='string'&&/^[^\/.]{1,39}$/.test(f.name)&&
    typeof f.ext==='string'&&/^[^\/.]{0,39}$/.test(f.ext)&&Number.isInteger(f.gen)&&f.gen>0&&(f.body===null||Array.isArray(f.body)&&f.body.every(function(l){return typeof l==='string'}))&&
    typeof f.bin==='boolean'&&Number.isFinite(f.size)&&f.size>=0&&Number.isFinite(f.date)&&Number.isInteger(f.pages)&&f.pages>=0;
}
Phosphor.setup(function(Q){var t=Q.saved('tops20/mta0');if(t&&Array.isArray(t.sets)&&t.sets.every(function(z){return !!z&&typeof z==='object'&&typeof z.name==='string'&&Number.isFinite(z.date)&&Array.isArray(z.files)&&z.files.every(tapeFile)}))TAPES.MTA0.sets=t.sets});
function keepTape(){P.save('tops20/mta0',TAPES.MTA0.sets.length?{sets:TAPES.MTA0.sets}:null)}
var DEVS={TTY:'tty',NUL:'nul',DSK:'dsk',PS:'dsk',MTA0:'mta',MTA1:'mta',LPT:'spool',LPT0:'spool',PLT0:'spool',CDR0:'spool',CDP0:'spool',PTP0:'spool',PTR0:'spool'};
DEVS['TTY'+TTY]='tty';
function devOf(a){
  var w=up(a[0]||'').replace(/:$/,'');
  if(!w){err('?Null device name given');return null} /* ASSIGN, DEASSIGN, REWIND alone (TOPS-20 7.1 under KLH10) */
  if(!P.has(DEVS,w)){err('?No such device - "'+w+':"');return null}
  return {name:(w==='TTY'?'TTY'+TTY:w)+':',kind:DEVS[w]};
}
BYNAME.ASSIGN.run=function(a){
  var d=devOf(a);if(!d)return;
  if(d.kind==='tty'||ASSIGNED[d.name]){P.typeLine(' [Already assigned to you] ');return}
  if(d.kind==='dsk'||d.kind==='nul'){err('?'+d.name+' Cannot be assigned');return}
  if(d.kind==='spool'){err('?'+d.name+' Already assigned to job 2');return}
  ASSIGNED[d.name]=true;
};
BYNAME.DEASSIGN.run=function(a){
  var d=devOf(a);if(!d)return;
  if(ASSIGNED[d.name]){delete ASSIGNED[d.name];return}
  err('?'+d.name+(d.kind==='spool'?' not assigned to you':' not assigned'));
};
['BACKSPACE','EOF','REWIND','SKIP','UNLOAD'].forEach(function(k){BYNAME[k].run=function(a){
  var d=devOf(a);if(!d)return;
  if(d.kind!=='mta'){err('?Device is not a magtape');return}
  var t=TAPES[d.name.slice(0,-1)];
  if(!t.on){err('?Device is not on line');return} /* no tape on the drive: REWIND MTA0: and UNLOAD MTA0:, assigned or not (TOPS-20 7.1 under KLH10) */
  if(k==='REWIND')t.pos=0;
  else if(k==='UNLOAD'){t.pos=0;t.on=false}
  else if(k==='BACKSPACE')t.pos=Math.max(0,t.pos-1);
  else if(k==='EOF'){t.sets=t.sets.slice(0,t.pos);if(t===TAPES.MTA0)keepTape()} /* a tape mark here: what was after it is gone */
  else if(t.pos+(parseInt(a[1],10)||1)<=t.sets.length)t.pos+=parseInt(a[1],10)||1; /* SKIP MTA0: 4 FILES: that many */
  else P.queue(function(){return P.sleep(864e5)}); /* SKIP past the last file: the drive runs on into blank tape, until CTRL/C (TOPS-20 7.1 under KLH10) */
}});
BYNAME.MOUNT.run=function(a){
  var k=kwOf(up(a[0]||''),['STRUCTURE','TAPE']),n=up(a[1]||'').replace(/:$/,'');
  if(!k){err('?TAPE or STRUCTURE required - '+(a[0]?'Does not match switch or keyword - "'+up(a[0])+'"':'Null switch or keyword given'));return}
  if(!n){err('?Null device name given');return} /* MOUNT, MOUNT TAPE, MOUNT STRUCTURE (TOPS-20 7.1 under KLH10) */
  if(k==='STRUCTURE'){if(n==='PS'){P.typeLine('Structure PS: mounted');return}err('?Structure '+n+': not available');return}
  say(['[Mount request '+n.slice(0,6)+' queued, request #'+(MREQ++)+']','']); /* and MOUNTR refuses it (TOPS-20 7.1 under KLH10, with tape-drive allocation off) */
  err('?Mount request '+n.slice(0,6)+' failed - Tape mounting function disabled by installation');
};
var MREQ=1;
BYNAME.DISMOUNT.run=function(a){
  var k=kwOf(up(a[0]||''),['STRUCTURE','TAPE']),n=up(a[1]||'').replace(/:$/,'');
  if(!k){err('?Only tapes or disks may be DISMOUNTed');return}
  if(k==='STRUCTURE'&&n==='PS'){P.typeLine('Structure PS: dismounted');return}
  if(k==='TAPE'&&n&&!P.has(DEVS,n)){err('?No such device - "'+n+'"');return} /* DISMOUNT TAPE FOO: (TOPS-20 7.1 under KLH10) */
  err('?Device was not MOUNTed');
};

/* COMPILE, LOAD, EXECUTE and DEBUG: FORTRAN-20 and MACRO compile each source newer than its .REL, LINK loads the .REL
   files, and EXECUTE starts the program (lang.js; TOPS-20 7.1 under KLH10). With no file the EXEC uses the last ones. */
['COMPILE','LOAD','EXECUTE','DEBUG'].forEach(function(k){BYNAME[k].run=function(a,raw){
  P.tops20.lastLoad=k; /* EDIT's G does it again */
  later('lang.js',function(){P.tops20.lang.compile(a,raw,k.toLowerCase())});
}});
BYNAME.CREF.run=function(){err('?Can\'t find SYS:CREF.EXE - File not found')}; /* RUNGO, with no CREF in SYS: here */

BYNAME.BUILD.run=function(){err('?WHEEL or OPERATOR capability required')};
/* TRANSLATE (DIRECTORY): the project-programmer number TOPS-10 programs know it by (execcs.mac .TRANS) */
BYNAME.TRANSLATE.run=function(a){
  var S=parse(a[0]||''),abs=S.dirs[0];
  if(!a[0]||!/[<\[]/.test(a[0])||!folder(abs)){err('?No such directory');return}
  P.typeLine(dirName(abs)+' (IS) PS:['+ppn(abs)+']');
};
function ppn(abs){return '4,'+(DIRNO+Math.max(0,dirsLike('/*').concat(['/']).indexOf(abs)))}
BYNAME.UNATTACH.run=function(a){var u=up(a[0]||me());if(!known(u)){err('?No such user name - "'+u+'"');return}err(u===me()&&S.on?'?No other attached jobs logged in under '+u:jobs().some(function(j){return j[3]===u&&j[1]!=='DET'})?'?WHEEL or OPERATOR capability required':'?No attached jobs logged in under '+u)};
BYNAME.CLOSE.run=function(a){if(a[0])err('?JFN not in use')};

/* DETACH leaves the job running with no terminal, and the terminal as if no one were logged in; ATTACH (USER) takes it back,
   for the password (exec1.mac .DETAC, .ATTAC) */
BYNAME.DETACH.run=function(){
  say([' Detaching job # '+JOB,'',MON,'']);
  DETACHED={user:P.st.user,home:S.home,cwd:P.st.cwd};S.on=false;disable();
};
BYNAME.ATTACH.run=function(a){
  var u=up(a[0]||'');
  if(!u){err('?Missing user name');return}
  if(!known(u)){err('?No such user name - "'+u+'"');return}
  if(S.on&&u===me()){err('?No other jobs logged in under '+u);return}
  if(!S.on&&DETACHED&&u===up(DETACHED.user)){
    P.ask('Password: ',function(l){
      if(l===null||l===P.INT)return;
      S.on=true;P.st.user=DETACHED.user;S.home=P.st.home=DETACHED.home;P.st.cwd=DETACHED.cwd;DETACHED=null;
    },true,true);
    return;
  }
  if(!jobs().some(function(j){return j[3]===u})){err('?No jobs logged in under '+u);return}
  P.ask('Password: ',function(l){if(l!==null&&l!==P.INT)err('?Invalid password')},true,true);
};

/* TERMINAL HELP types HLP:TERMINAL.HLP (exec0.mac TTYHLP) */
var TERMRUN=null;
BYNAME.TERMINAL.run=function(a){
  if(a[0]&&'HELP'.indexOf(up(a[0]))===0&&a[0].length>1){
    var e=helpFiles().filter(function(x){return x.name==='terminal'})[0];
    if(!e){err('?No help available. The file HLP:TERMINAL.HLP was not found.');return}
    say(P.text(e.node));return;
  }
  if(TERMRUN)TERMRUN(a);
};

/* The other directory commands: TDIRECTORY, the same listing with the write dates, newest first (exec3.mac .TDIRE: CHWRF
   and REVF); FDIRECTORY everything VDIRECTORY shows */
function dated(a){
  var specs=a.length?a.join(' ').split(','):['*.*.*'],out=[];
  specs.forEach(function(spec){
    var S=parse(spec.trim()||'*.*.*',{name:'*',ext:'*',gen:'*'}),any=false;
    S.dirs.forEach(function(abs){
      var d=folder(abs);
      if(!d){err('%No such directory name - '+dirName(abs).slice(3));any=true;return}
      if(d.prot){err('?Directory access privileges required - "'+dirName(abs)+'"');any=true;return}
      var L=gens(matches(S,d),S).filter(function(e){return e.node.type!=='d'});
      if(!L.length)return;
      any=true;
      L.sort(function(x,y){return (y.node.date||P.systemDate)-(x.node.date||P.systemDate)});
      out.push('','   '+dirName(abs),'');
      L.forEach(function(e){var n=e.node,s=' '+show(e);out.push(s.padEnd(24)+dt2(n.date||P.systemDate))});
      out.push('',' Total of '+L.length+' file'+(L.length===1?'':'s'));
    });
    if(!any)err('%File not found - '+up(spec.trim()));
  });
  say(out);
}
BYNAME.TDIRECTORY.run=function(a){dated(a)};
BYNAME.FDIRECTORY.run=function(a){dir(a,true)};

/* ---------- EDIT, CREATE and PERUSE: DEC's line editor EDIT (EDITOR:, SYS:EDIT), in edit.js. EDIT (FILE) input (OUTPUT AS)
   output; CREATE makes a new generation; PERUSE reads only. EDIT alone takes the last file again. Run by itself, EDIT finds
   no file in its command line, and asks for the command again (TOPS-20 7.1 under KLH10). ---------- */
function sos(spec,how,outSpec){later('edit.js',function(){T20.edit(spec,how,outSpec)})}
function editArgs(a){var w=a.join(' ').replace(/\((FILE|OUTPUT AS)\)/ig,' ').replace(/\/\S*/g,' ').trim().split(/\s+/).filter(Boolean);return w}
BYNAME.EDIT.run=function(a){
  var w=editArgs(a),spec=w[0];
  if(!spec){if(!LASTEDIT){P.typeLine('%No saved filespec');PROG.edit([]);return}spec=LASTEDIT} /* none yet: EDIT runs with no file and asks (TOPS-20 6.1 under KLH10) */
  LASTEDIT=spec;sos(spec,'edit',w[1]);
};
BYNAME.CREATE.run=function(a){var spec=editArgs(a)[0];if(!spec){err('?Missing file name');return}LASTEDIT=spec;sos(spec,'create')};
BYNAME.PERUSE.run=function(a){var spec=editArgs(a)[0];if(!spec){err('?Missing file name');return}sos(spec,'peruse')};
PROG.edit=function(a){ /* R EDIT: no file in the rescan line; it asks again, for an EDIT or a CREATE command */
  if(a&&a[0]){sos(a[0],'edit');return}
  say(['','?Error in command - Filename was not specified']);
  (function again(){
    P.ask('Retype command: ',function(l){
      if(l===null||l===P.INT)return;
      var w=l.trim().split(/\s+/),k=kwOf(up(w[0]||''),['CREATE','EDIT']);
      if(!k){say(['','?Error in command - Does not match switch or keyword']);return again()}
      if(!w[1]){say(['','?Error in command - Filename was not specified']);return again()}
      sos(w[1],k==='CREATE'?'create':'edit',w[2]);
    },true);
  })();
};

/* ---------- the other programs in SYS:, as each starts. FORTRA, MACRO and LINK are in lang.js.
   CTRL/C (or EXIT where there is one) goes back to the EXEC. ---------- */
function hlp(n){var h=helpFiles().filter(function(x){return x.name===n})[0];return h?P.text(h.node):[]}
/* HELPER, the help module that FILCOM, MACRO and LINK load for /HELP: the program's HLP: file, or, when there is none, its
   warning and a blank line (FILCOM's and MACRO's /H with their .HLP files renamed away, TOPS-20 7.1 under KLH10) */
function helper(n){var h=hlp(n);return h.length?h:['%HLRNHF No .HLP file on SYS:; I\'m sorry, I can\'t help you','']}
PROG.macro=function(){later('lang.js',function(){P.tops20.lang.macro()})};PROG.link=function(){later('lang.js',function(){P.tops20.lang.link()})};
PROG.fortra=function(){later('lang.js',function(){P.tops20.lang.fortra()})};
/* FILCOM and DUMPER: in tools.js */
['filcom','dumper'].forEach(function(k){PROG[k]=function(a){later('tools.js',function(){T20[k](a||[])})}});

/* ---------- the programs whose code loads the first time one of them runs (edit.js, lang.js, tools.js,
   mail.js): what they share with the EXEC ---------- */
var T20=P.tops20={
  P:P,S:S,BYNAME:BYNAME,MON3:MON3,DAY3:DAY3,
  up:up,say:say,err:err,dt:dt,day:day,me:me,parse:parse,folder:folder,entries:entries,matches:matches,glob:glob,
  newest:newest,gens:gens,show:show,find1:find1,pages:pages,nextGen:nextGen,nextGenOf:nextGenOf,mine:mine,wheel:wheel,
  writeNew:writeNew,dirName:dirName,cols:cols,kwOf:kwOf,
  known:known,hlp:hlp,helper:helper,
  parseLine:parseLine,guest:function(){return GUEST},
  ppn:ppn,TAPES:TAPES,keepTape:keepTape,mailbox:mailbox,mailWrite:mailWrite,mboxNode:mboxNode,mailMake:mailMake,MHOST:MHOST,
  fork:function(f){if(arguments.length)FORK=f;return FORK}
};
function later(file,then){ /* load file, then go on; a file that does not arrive is a program that will not load */
  var ok;
  P.queue(function(){return P.load(/^(tools|mail|lang|edit)\.js$/.test(file)?[file,'hlp.js']:file).then(function(x){ok=x})}); /* the programs that type their HLP: file */
  P.queue(function(){if(ok)then();else err('?Program could not be loaded')}); /* unverified wording */
}

/* ---------- the guest's login ---------- */
var WELCOME=[];
Phosphor.setup(function(Q){
  GUEST={user:Q.st.user,home:Q.st.home};S.home=GUEST.home;Q.setPrompt(function(){return S.en?'$':'@'});
  S.last=new Date(Q.now().getTime()-(26*60+43)*6e4-17e3);WELCOME=Q.profile.welcome;
  Q.profile.mailNotice=''; /* the EXEC says it itself, after the LOGIN.CMD files */
  if(Q.profile.mail.length&&!mboxNode(GUEST.home)){ /* the site's letter, delivered to the guest's MAIL.TXT.1 three hours before this login */
    mailWrite(GUEST.home,[mailMake(up(Q.profile.owner),up(GUEST.user),'','Welcome',Q.profile.mail.slice(),P.mailSent())],GUEST.user);
    mboxNode(GUEST.home).date=P.mailSent();
  }
  Q.profile.welcome=[function(){Q.queue(function(){say(WELCOME);afterLogin()});return jobLine(Q.now())[0]}];
  var B=Q.profile.raw.boot||[],n=Q.now(),i; /* the CTY: the date the monitor has, and SYSJOB starting (KLH10's TOPS-20 boot) */
  i=B.findIndex(function(l){return /System restarting/.test(l)});
  if(i>=0)B.splice(i+1,0,'Date and time is: '+DAYS[n.getDay()]+', '+n.getDate()+'-'+MONTHS[n.getMonth()]+'-'+n.getFullYear()+' '+(n.getHours()%12||12)+':'+P.p2(n.getMinutes())+(n.getHours()<12?'AM':'PM')+' @200');
  i=B.findIndex(function(l){return /DDMP: Started/.test(l)});
  if(i>=0)B.splice(i+1,0,'','SYSJOB started at '+String(n.getDate()).padStart(2)+'-'+MON3[n.getMonth()]+'-'+n.getFullYear()+' '+P.p2(n.getHours())+P.p2(n.getMinutes())+' @300');
  hlpPut(Q);
});
P.command({names:['help','mail'],noHelpFlag:true,run:function(a,raw){parseLine(raw)}}); /* the EXEC's own: HELP ? on one line lists the subjects */

/* ---------- a line: the command, its guide words dropped, its fields; or a program in SYS: ---------- */
function go(c,a,raw){
  if(c.run){c.run(a,raw);return}
  if(/^(SET|TERMINAL|RECEIVE|REFUSE|REMARK|BREAK|UNKEEP|RESET)$/.test(c.name))return; /* taken, and nothing to show for it */
  if(c.arg==='file'&&!a.length){err('?Missing file name');return}
}
function parseLine(raw){
  var line=raw.replace(/\([^)]*\)/g,' ').trim(),q=/\?$/.test(line);
  if(q){ /* a ? typed where the key could not be caught: the list, after the fact */
    var r=P.recognize('?',line.slice(0,-1));
    if(r&&typeof r==='object'){P.typeLine(r.echo.slice(r.echo.indexOf('?')));say(r.list)}
    return;
  }
  var W=line.split(/\s+/),w0=W[0],a=W.slice(1);
  if(!w0||/^[!;]/.test(w0))return;
  if(!hlpLoaded()&&(/hlp:|sys:|<subsys>|\.hlp|\bhelp\b/i.test(line)||P.st.cwd==='/subsys')){later('hlp.js',function(){parseLine(raw)});return} /* the text of the .HLP files in SYS: first */
  var hit=lookup(w0.split('/')[0]);
  if(hit.c){go(hit.c,a,raw);return}
  if(hit.amb){err('?Ambiguous - "'+up(w0)+'"');return}
  if(S.on&&/^[a-z0-9<>\[\]:.$-]+$/i.test(w0)){
    var p=program(w0,'sys');
    if(p.e){runFile(p,a);return}
    if(/:/.test(w0)&&!logical(w0.split(':')[0].toLowerCase())){err('?Unrecognized command - No such device - "'+up(w0)+'"');return}
  }
  err('?Unrecognized command - Does not match switch or keyword - "'+up(w0)+'"');
}
P.fallback=function(word,raw){P.status(0);parseLine(raw);return true};
})(window.Phosphor);
