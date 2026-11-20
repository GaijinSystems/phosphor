/* PHOSPHOR-9 terminal: machine "tops20-1986", the TOPS-20 EXEC: its commands, recognition with
   escape and guide words, and ? for what can come next.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The command names, guide words and messages are the EXEC's, checked against TOPS-20 running
   under KLH10 and against the 6.1 EXEC's own source; the help texts are this terminal's. */
(function(P){
'use strict';
var MON=' DEC20, TOPS-20 Monitor 6.1(7030)',EXEC=' TOPS-20 Command processor 6.1(430)';
var JOB=23,TTY=12,DIRNO=412;
var S={on:true,last:null,read:false,en:false,home:''}; /* logged in; the last login; the letter read; ENABLEd; the home of who is logged in */
var GUEST={user:'guest',home:'/guest'}; /* who the terminal logs in as, from the setup */
function up(s){return String(s).toUpperCase()}
function say(L){P.say(L)}
function err(s){P.typeLine(s,'err');P.status(1)}
var MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function dt(d){return day(d)+' '+tod(d)} /* ODTIM: date and time, as the EXEC's %D %E give them */
function day(d){return d.getDate()+'-'+MON3[d.getMonth()]+'-'+String(d.getFullYear()).slice(2)}
function tod(d){return P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds())}
var DAY3=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function ampm(d){var h=d.getHours()%12||12;return DAY3[d.getDay()]+' '+day(d)+' '+h+':'+P.p2(d.getMinutes())+(d.getHours()<12?'AM':'PM')} /* ODTIM with OT%DAY, OT%NSC and OT%12H */
function hms(ms){var s=Math.floor(ms/1000);return Math.floor(s/3600)+':'+P.p2(Math.floor(s/60)%60)+':'+P.p2(s%60)}
function me(){return up(P.st.user)}

/* ---------- names: PS:<DIR.SUB>NAME.TYP.GEN, logical names, and the folders behind them ---------- */
var LOGICAL={sys:['/subsys','/games'],games:['/games'],hlp:['/help'],system:['/system'],doc:['/documentation'],mail:['/mail']};
var JOBLOG={}; /* the job's own logical names, from DEFINE: {name:{dirs,text}}; LOGOUT clears them */
function logical(n){return P.has(JOBLOG,n)?JOBLOG[n].dirs:P.has(LOGICAL,n)?LOGICAL[n]:null}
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
function wild(p){return new RegExp('^'+p.replace(/[.+?^${}()|\\\[\]]/g,'\\$&').replace(/\*/g,'.*').replace(/%/g,'.')+'$')}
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
/* the rest of the EXEC's commands: there, recognised, and of no use to a guest */
['ACCESS:(TO DIRECTORY):dir','ADVISE:(USER):user','APPEND:(SOURCE FILE):file','ARCHIVE:(FILES):file','ASSIGN:(DEVICE):text','ATTACH:(USER):user:out','BACKSPACE:(DEVICE):text',
 'BREAK:(LINKS):text:out','BUILD:(DIRECTORY NAME):dir','CANCEL:(REQUEST TYPE):text','CLOSE:(JFN):text','COMPILE:(FROM):file','CONTINUE:(FORK):text','CREATE:(FILE):file','CREF:(FILE):file',
 'CSAVE:(ON):file','DDT::','DEASSIGN:(DEVICE):text','DEBUG:(FROM):file','DECLARE:(PCL OBJECT):text','DEFINE:(LOGICAL NAME):text','DEPOSIT:(INTO):text','DETACH::','DISABLE:(CAPABILITIES):',
 'DISCARD:(TAPE):text','DISMOUNT:(TAPE OR STRUCTURE):text','DO:(FILE):file','EDIT:(FILE):file','ENABLE:(CAPABILITIES):','END-ACCESS:(TO DIRECTORY):dir','EOF::text','EXAMINE:(ADDRESS):text',
 'EXECUTE:(FROM):file','FDIRECTORY:(OF FILES):file','FORK:(IS):text','FREEZE:(FORK):text','GET:(PROGRAM):file','KEEP:(FORK):text','KMIC::','LOAD:(FROM):file','MERGE:(PROGRAM FROM):file',
 'MODIFY:(REQUEST TYPE):text','MOUNT:(TYPE):text','ORIGINAL::text','PERUSE:(FILE):file','PLOT:(FILES):file','POP:(COMMAND LEVEL):','PRESERVE:(ENVIRONMENT):text','PRINT:(FILES):file',
 'PUNCH:(FILES):file','PUSH:(COMMAND LEVEL):','QDIRECTORY:(OF FILES):file','RDIRECTORY:(OF FILES):file','RECEIVE::text','REENTER:(PROGRAM):','REFUSE::text','REMARK::text','RESET:(FORK):text',
 'RETRIEVE:(FILES):file','REWIND:(DEVICE):text','SAVE:(ON):file','SEND:(TO):text','SET::text:out','SKIP:(DEVICE):text','START:(PROGRAM):text','SUBMIT:(BATCH JOB):file','TAKE:(COMMANDS FROM):file',
 'TALK:(TO):text','TDIRECTORY:(OF FILES):file','TERMINAL:(MODE IS):text:out','TRANSLATE:(DIRECTORY):text','UNATTACH:(JOB):text:out','UNDECLARE:(PCL OBJECT):text','UNKEEP:(FORK):text',
 'UNLOAD:(DEVICE):text','WDIRECTORY:(OF FILES):file'].forEach(function(x){
  var p=x.split(':');cmd(p[0],p[1],p[2]||'',null,{out:p[3]==='out'});
});
BYNAME.ENABLE.run=function(){enable()};BYNAME.DISABLE.run=function(){disable()};
/* DEFINE (LOGICAL NAME) name: (AS) list: a logical name for this job (.DEFIN, exec1.mac); with no list it goes, and * takes them all */
BYNAME.DEFINE.run=function(a){
  var w=a.join(' ').replace(/\(AS\)/i,' ').trim(),m=w.match(/^(\*|[a-z0-9$-]+):?\s*(.*)$/i);
  if(!m){err('?Invalid logical name - "'+up(w)+'"');return} /* unverified wording */
  var name=m[1].toLowerCase(),def=m[2].replace(/\s+/g,'');
  if(name==='*'){JOBLOG={};return}
  if(!def){if(P.has(JOBLOG,name))delete JOBLOG[name];else P.typeLine('%Logical name '+up(name)+': was not defined');return}
  var dirs=[];
  def.split(',').forEach(function(x){
    var dv=x.match(/^([a-z0-9$-]+):$/i),n=dv&&dv[1].toLowerCase();
    if(dv)dirs=dirs.concat(n===name?LOGICAL[n]||[]:logical(n)||[]); /* SYS: in SYS:'s own list is the system's SYS: */
    else if(x)dirs=dirs.concat(parse(x).dirs);
  });
  JOBLOG[name]={dirs:dirs,text:up(def)};
};
/* TAKE (COMMANDS FROM) file: the commands in it, default type CMD, then " End of" its name */
BYNAME.TAKE.run=function(a){
  if(!a[0])return; /* TAKE alone: input from the terminal, as it already is */
  var r=find1(a[0],{ext:'cmd'});
  if(!r.e){err('?File not found - "'+said(parse(a[0],{ext:'cmd'}))+'"');return}
  if(r.e.node.prot||r.e.node.type==='d'){err('?Read access required - "'+dirName(r.abs)+show(r.e)+'"');return}
  take(r.e.node,show(r.e));
};
var ABBREV={c:'CONTINUE',d:'DEPOSIT',e:'EXAMINE',ex:'EXECUTE',g:'GET',log:'LOGIN',back:'BACKSPACE',dis:'DISABLE',pr:'PRINT',und:'UNDELETE'};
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
var GAMEMAP={adventure:'adventure',dungeon:'dungeon'}; /* the <GAMES> that run, and the command behind each */
var PROG={};
function runFile(r,a){ /* r from find1: start what is behind it, with the rest of the line */
  var nm=r.e.name;
  if(r.abs==='/games'&&P.has(GAMEMAP,nm)&&P.has(P.cmds,GAMEMAP[nm])){P.cmds[GAMEMAP[nm]]([],GAMEMAP[nm],[GAMEMAP[nm]]);return}
  if(r.abs==='/subsys'&&P.has(PROG,nm)){PROG[nm](a||[]);return}
  if(r.abs==='/games'&&prime()){err('?Games may not be played during prime time');return} /* the site's rule; after hours the EXEC's own answer below */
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
function cols(names){ /* a list in columns as wide as the glass allows */
  var w=names.reduce(function(a,x){return Math.max(a,x.length)},0)+3,n=Math.max(1,Math.floor((P.columns()-1)/w)),L=[];
  P.chunk(names,n).forEach(function(r){L.push(' '+r.map(function(x,i){return i<r.length-1?x.padEnd(w):x}).join(''))});
  return L;
}
var HELPWORD={file:'FILE NAME',dir:'Directory name',user:'user name',text:'text',prog:'program name'};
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
var PUBLIC=['/subsys','/games','/help','/system','/documentation'];
function protOf(abs,n){return !n.prot&&PUBLIC.indexOf(abs)>=0?'777752':'777700'} /* SYS: and the like readable and runnable by all; the rest the owner's */
function bytesOf(n){ /* .FBSIZ and the byte size: a program in 36-bit words, a text in 7-bit characters, CR LF ending each line */
  if(n.type==='d')return [0,0];
  if(n.bin)return [pages(n)*512,36];
  var T=P.text(n);
  if(!T.length&&P.fsize(n))return [P.fsize(n),8]; /* a picture: eight-bit bytes */
  return [T.reduce(function(s,l){return s+l.length+2},0),7];
}
function vlines(abs,L){ /* VDIRECTORY: protection, pages, bytes(byte size) and the time it was written, columned as DFILE and DFREST
  do it (exec3.mac): DCNT counts the spaces a field is short of its stop, below zero what it ran over, and DFILL makes it good */
  var out=[],cur=null,d=0,last=null;
  function fill(t){cur+=t;if(d>=t.length){cur+=' '.repeat(d-t.length);d=0}else d-=t.length}
  function fields(e){var n=e.node,b=bytesOf(n);return [protOf(abs,n),pages(n),b[0],b[1],dt2(n.date||P.systemDate)]}
  function rest(f){ /* DFREST */
    cur+=';P';fill(f[0]);
    d+=16+6;fill(' '); /* the tab stop after the name, and another for the protection */
    d+=3;fill(String(f[1]).padStart(3));cur+=' ';
    fill(String(f[2]));cur+='(';fill(String(f[3]));cur+=')';d+=9;fill(' ');
    out.push((cur+f[4]).replace(/\s+$/,''));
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
        if(e.node.prot||!mine(abs)||e.node.type==='d'||!P.mayAlter(e.node)){err(' '+show(e)+' ?Delete access required');return} /* the site's and the system's files are not the guest's */
        e.node.del=true;P.typeLine(' '+show(e)+' [OK]');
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
      (S.gen===null?L:gens(L,S)).forEach(function(e){hit=true;delete e.node.del;P.typeLine(' '+show(e)+' [OK]')});
    });
    if(!hit)err('?File not found - "'+said(S)+'"');
  });
});
cmd('EXPUNGE','(DIRECTORY)','dir',function(a){
  var abs=a[0]?parse(a[0]).dirs[0]:P.st.cwd,d=folder(abs),freed=0;
  if(!d){err('?No such directory name');return}
  if(!mine(abs)){err('?WHEEL or OPERATOR capability required');return}
  entries(d,true).forEach(function(e){if(e.node.del){freed+=pages(e.node);delete d.kids[e.key]}});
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
  if(r.e.node.prot||r.e.node.type==='d'){err('?Read access required - "'+dirName(r.abs)+show(r.e)+'"');return}
  var T=parse(dst);
  if(!T.name&&T.ext!==null){err('?Filename was not specified - "'+up(dst)+'"');return} /* .DOC: a type, and no name to keep */
  var dd={name:T.name==='*'||!T.name?r.e.name:T.name,ext:T.ext===null||T.ext==='*'?r.e.ext:T.ext};
  var to=(dst.match(/^(.*?[:>\]])?/)[1]||'')+dd.name+'.'+dd.ext,got=writeNew(to,P.text(r.e.node));
  if(got)P.typeLine(' '+show(r.e)+' => '+show(got)+' [OK]');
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
  if(!a.length||P.allowed.indexOf(a[0].toLowerCase())>=0){terminal('connect',a);return} /* the terminal's own: another machine */
  var S=parse(a[0]),abs=S.dirs[0],d=folder(abs);
  if(!/[<\[]/.test(a[0])||!d){err('?Does not match directory or user name, or structure not mounted');return}
  if(mine(abs)){P.st.cwd=abs;return}
  P.ask('Password: ',function(l){if(l!==null&&l!==P.INT)err('?Invalid password')},true,true);
},{help:'Directory name'});
function terminal(name,a){var f=TERM[name];if(f)f(a,name+' '+a.join(' '),[name].concat(a))}
cmd('DAYTIME','','',function(){
  var d=P.now();
  P.typeLine(' '+['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()]+', '+
    ['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds()));
},{out:true});
cmd('BLANK','','',function(){P.clear()});
var USERS=[[2,'DET','SYSJB1','OPERATOR'],[3,13,'OPR','OPERATOR'],[4,14,'PTYCON','OPERATOR'],[7,21,'EMACS','KRAMER'],[11,33,'MM','HOLLIS'],[14,40,'TV','WEBER'],[17,25,'EXEC','LINDQUIST'],[19,44,'KERMIT','OSTROW']];
function jobs(){ /* the others, and the site's owner reading mail */
  var J=USERS.slice(),own=up(P.profile.owner);
  if(own!=='OPERATOR'&&own!==me())J.push([21,37,'MM',own]);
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
function heading(F){
  return ' Job'+(F.cjb?' CJB':'')+(F.tty?' Line':'')+(F.sub?' Program':'')+(F.sta?' State':'')+(F.tim?'  Time   ':'')+(F.lim?'  Limit  ':'')+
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
topic('DEFAULTS',report([' SET DEFAULT DECLARE /CONFIRM',' SET DEFAULT TAKE NO ECHO (COMMANDS FROM "TAKE" FILE)',' SET DEFAULT TAKE DISALLOW (ERRORS DURING "TAKE" FILE)']));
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
topic('SUBSYSTEM-STATISTICS',report(['',' Subsys  Time(sec)   PGF/SEC   Nblocks   WS-size   Scounts'].concat([['EXEC',4127,'1.86',90213,'61.4',0],['MM',2210,'2.07',41187,'88.2',211],['EMACS',1876,'3.12',38804,'102.7',96],
  ['MACRO',640,'4.40',12033,'71.9',38],['LINK',302,'5.18',6521,'93.0',37],['FORTRA',955,'3.61',17760,'124.5',29],['KERMIT',211,'0.94',3107,'40.3',18],['SYSTAT',58,'0.31',904,'22.6',412]].map(function(x){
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
topic('DIRECTORY',function(){say([' Name '+dirName(P.st.cwd),' Working disk storage page limit 250',' Permanent disk storage page limit 250',' Number of directory '+DIRNO,' Account default for LOGIN - none set',' Last LOGIN '+dt(S.last)])});
topic('MAIL',function(){P.typeLine(newMail()?' Mail '+mailFrom():' No new mail exists')},{}); /* execin.mac: ETYPE < Mail %1\> */
topic('TERMINAL-MODE',function(){say([' TERMINAL VT100',' TERMINAL SPEED 9600',' TERMINAL LENGTH 24',' TERMINAL WIDTH 80',' TERMINAL LOWERCASE',' TERMINAL NO RAISE',' TERMINAL INDICATE',' TERMINAL FULLDUPLEX'])});
topic('LOGICAL-NAMES',function(){say(Object.keys(JOBLOG).sort().map(function(k){return ' '+up(k)+': => '+JOBLOG[k].text}))}); /* the job's, from DEFINE (the LOGIN.CMD files make them) */
function info(a){
  var w=up(a[0]||'');
  if(!w){err('?Null switch or keyword given');return}
  var K=Object.keys(INFO).filter(function(k){return (S.on||INFO[k].out)&&k.indexOf(w)===0});
  if(K.length!==1&&K.indexOf(w)<0){err('?'+(K.length?'Ambiguous':'Does not match switch or keyword')+' - "'+w+'"');return}
  INFO[K.length===1?K[0]:w].run(a.slice(1));
}
function newMail(){return myMail().length>0&&!S.read}
function mailSent(){return new Date(P.st.login.getTime()-36e5*3)}
function mailFrom(){ /* MALCHK (execsu.mac): "from %2M at %3\%4E", who last wrote MAIL.TXT.1 and when, with the date too once that is a day ago */
  var d=mailSent();return 'from '+up(P.profile.owner)+' at '+(P.now()-d>=864e5?day(d)+' ':'')+tod(d);
}
function myMail(){return S.home===GUEST.home?P.profile.mail:[]} /* the site's letter is to the guest */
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
function take(node,shown){ /* the lines of a command file, as if typed but not shown; TAKE alone ends it with no "End of" */
  var L=P.text(node),stop=false,on=S.on;
  P.queue(function(){
    L.forEach(function(l){P.queue(function(){if(stop)return;if(S.on!==on){stop=true;return} /* LOGOUT in it */if(/^\s*TAKE\s*$/i.test(l)){stop=true;return}parseLine(l)})});
    P.queue(function(){if(!stop)P.typeLine(' End of '+shown)});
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
  if(!r.e){err('?File not found - "'+said(r.S)+'"');return}
  if(sw&&!/^(\/U(S(E(-(S(E(C(T(I(O(N)?)?)?)?)?)?)?)?)?)?:\d+)+$/i.test(sw)){err(sw.charAt(0)==='/'?'?Does not match switch - "'+up(sw.split('/')[1].split(':')[0])+'"':'?Not confirmed');return}
  runFile(r,[]);
}
cmd('R','(PROGRAM)','prog',function(a,raw){run(a,raw,'sys')});
cmd('RUN','(PROGRAM)','file',function(a,raw){run(a,raw,null)});
cmd('HELP','(ON SUBJECT)','text',function(a){helpOn(a)},{kw:function(){return helpTopics()},kwTail:['  or confirm with carriage return']});

/* ---------- HELP (ON SUBJECT): the files in HLP: (.HELP, execin.mac). Alone it types HLP:HELP.HLP; a subject is the name
   of a .HLP file there, typed in full, and nothing else will do: not an abbreviation, unless ESCAPE finished it. The texts
   are this terminal's; HELP.HLP keeps the layout of DEC's. ---------- */
var HLP={
  HELP:['','HELP Command ====','HELP types a file of notes on a program or a part of','the system.  The command','',' @HELP','types these notes.','',' @HELP NAME',
    'types the notes on NAME, the file HLP:NAME.HLP.  For example,','',' @HELP MM','tells how to read your mail.','',' @HELP ?','lists the names there are notes on.','',
    'At the @ prompt, ? shows what can come next and ESCAPE finishes a word.'],
  ADVENTURE:['Colossal Cave, by Will Crowther and Don Woods. Type ADVENTURE.','Commands are one or two words. Only the first five letters count.'],
  DUNGEON:['Dungeon, the FORTRAN translation of MIT\'s Zork. Type DUNGEON.','Treasures go in the trophy case. SAVE and RESTORE keep a game in this browser.'],
  MM:['MM reads your mail. HEADERS, READ, NEXT, DELETE, EXIT.','TYPE is READ, QUIT is EXIT, and HELP or ? lists the commands.'],
  FINGER:['FINGER lists who is on. FINGER name says more about one of them.'],
  ABOUT:['ABOUT: who owns this machine.'],
  SOURCE:['SOURCE: where to get this terminal.'],
  CONNECT:['CONNECT <DIR> moves you to a directory you own.','CONNECT on its own lists the other machines on the line; CONNECT name plugs into one.'],
  SOUND:['SOUND ON or SOUND OFF: the keyclicks.'],
  FILL:['FILL: the monitor fills the window. FILL again puts it back.'],
  EFFECTS:['EFFECTS AUTO, FULL or LITE: how hard the tube works.'],
  DIRECTORY:['@DIRECTORY (OF FILES) filespec,...','Lists the files and their generations. * and % are wildcards, and a generation of * means all of them.','With no filespec, *.*.*: everything in the connected directory. PS:<*> lists every directory you may read.'],
  VDIRECTORY:['@VDIRECTORY (OF FILES) filespec,...','DIRECTORY with each file\'s protection, length in pages and bytes, and the date and time it was written.'],
  TYPE:['@TYPE (FILE) filespec,...','Prints files on your terminal. With no file type given, TYPE README finds README.TXT.'],
  DELETE:['@DELETE (FILES) filespec,...','Marks files deleted: UNDELETE restores them, until EXPUNGE or LOGOUT. With no generation, the newest; .* deletes them all.'],
  UNDELETE:['@UNDELETE (FILES) filespec,...','Restores deleted files.'],
  EXPUNGE:['@EXPUNGE (DIRECTORY) <directory>','Removes the deleted files for good. With no directory, the connected one.'],
  COPY:['@COPY (FROM) filespec (TO) filespec','Makes a new generation of the second file. COPY TTY: filespec takes what you type, until CTRL/Z.'],
  RENAME:['@RENAME (EXISTING FILE) filespec (TO BE) filespec','Gives a file a new name. A * in the new name keeps that part of the old one.'],
  SYSTAT:['@SYSTAT arguments','Displays information about the jobs on the system.','A user name, a job number or . (your own job) lists just those jobs; SYSTEM the system lines only;',
    'TIME, STATE, DIRECTORY and ALL add columns, and NO takes one away: NO WHO leaves out the user names.','SYSTAT ? lists the arguments.'],
  INFORMATION:['@INFORMATION (ABOUT) keyword','Tells about your job and the system: DISK-USAGE, VERSION, LOGICAL-NAMES and more.','INFORMATION ? lists the keywords.'],
  DEFINE:['@DEFINE (LOGICAL NAME) name: (AS) list','Gives this job a logical name for a list of directories or other logical names.','DEFINE name: alone takes it away again. INFORMATION LOGICAL-NAMES lists them.'],
  TAKE:['@TAKE (COMMANDS FROM) file','Carries out the commands in a file, .CMD unless you say otherwise.','LOGIN.CMD in your directory is taken this way at every LOGIN.'],
  LOGIN:['@LOGIN user-name password','With no password on the line, LOGIN asks for it.'],
  R:['@R (PROGRAM) program-name /USE-SECTION:n','Runs a program from SYS:. Nothing may follow but the switch: to give a program','the rest of the line, type its name at the @ prompt instead.'],
  RUN:['@RUN (PROGRAM) filespec /USE-SECTION:n','Runs the program in that file. Nothing may follow but the switch.']
};
function helpFiles(){var d=folder('/help');return d?newest(entries(d)).filter(function(e){return e.ext==='hlp'&&e.node.type!=='d'}):[]}
function helpTopics(){return helpFiles().map(function(e){return up(e.name)}).filter(function(k){return !(k==='CONNECT'&&P.allowed.length<2)&&!(k==='ABOUT'&&!P.profile.about.length)}).sort()}
function helpOn(a){
  var t=up(a[0]||''),e;
  if(!t){e=helpFiles().filter(function(x){return x.name==='help'})[0];if(!e){err('?No help available on that subject');return}say(P.text(e.node));return}
  if(helpTopics().indexOf(t)<0){err('?Invalid HELP request, try "HELP<RET>" - Not confirmed - "'+t+'"');return} /* CMERRX, with the last field's error: unverified */
  e=helpFiles().filter(function(x){return up(x.name)===t})[0];
  say(P.text(e.node));
}

/* ---------- system programs: MM and FINGER ---------- */
/* FINGER, as SRI-NIC's (finger.mac): PNTHDR's heading, PNTJOB's columns (user, personal name, job, program, idle time, a
   period for a job at EXEC level, line), and PNTMAI's line about the user's MAIL.TXT.1 when there is one */
var PNAME={GUEST:'Guest account'};
function fingerRow(j,more){
  var u=j[3],idle=j[3]===me()&&j[0]===JOB?0:(j[0]*13)%50, /* minutes */
      id=!idle?'    ':idle<60?String(idle).padStart(4):Math.floor(idle/60)+':'+P.p2(idle%60);
  return (more?' '.repeat(8+19+2):u.slice(0,8).padEnd(8)+' '+(PNAME[u]||'').slice(0,19).padEnd(19)+' ') /* OUTPAD: cut to the field, or filled out */+String(j[0]).padStart(3)+' '+j[2].padEnd(6)+' '+id+(j[2]==='EXEC'?'.':' ')+
    (j[1]==='DET'?'    Detached':String(j[1]).padStart(3));
}
PROG.finger=function(a){
  a=a||[];
  var J=jobs().filter(function(j){return j[1]!=='DET'&&j[3]!=='OPERATOR'}).concat(S.on?[[JOB,TTY,'FINGER',me()]]:[]);
  if(a[0]){
    var u=up(a[0]),hit=J.filter(function(j){return j[3]===u});
    if(!hit.length&&['GUEST','OPERATOR'].indexOf(u)<0){err('?No such user name - "'+u+'"');return}
    var L=hit.map(function(j,i){return fingerRow(j,i>0)});
    if(!L.length)L.push(u.padEnd(9)+'not logged in, last logout '+dt(new Date(P.now().getTime()-26*36e5)));
    if(u===up(GUEST.user)&&P.profile.mail.length){ /* PNTMAI: new if written since it was last read */
      var fresh=!S.read;
      L.push('',fresh?'New mail from '+up(P.profile.owner)+' at '+ampm(mailSent()):'No new mail, '+(S.readAt?'last read on '+ampm(S.readAt):'never read'));
      if(fresh)L.push(S.readAt?' Last read on '+ampm(S.readAt):' Never read');
    }
    say(L.concat(['']));
    return;
  }
  var h=' User'.padEnd(8)+' Personal name'.padEnd(20)+' Job Subsys Idle TTY Terminal location';
  say([h].concat(J.map(function(j){return fingerRow(j)})));
};
PROG.mail=PROG.rdmail=PROG.mm=function(){
  var M=myMail(),gone=false,n=M.length?1:0,sent=mailSent(),from=up(P.profile.owner);
  function head(){return (gone?' D':S.read?'  ':' N')+'  1) '+sent.getDate()+'-'+MON3[sent.getMonth()]+' '+from.padEnd(16)+'Welcome ('+M.join('\n').length+' chars)'}
  if(!n){P.typeLine(' No messages in '+dirName(S.home)+'MAIL.TXT.1')}
  else P.typeLine(head());
  function read(){
    if(!n||gone){P.typeLine(' No current message');return}
    S.read=true;S.readAt=P.now();
    say([' Message 1 -- '+M.join('\n').length+' chars','Date: '+dt(sent).replace(/:\d\d$/,''),'From: '+from,'To: '+me(),'Subject: Welcome','']);
    say(M);
  }
  (function loop(){
    P.ask('MM>',function(l){
      if(l===null||l===P.INT)return;
      var w=up(l.trim()).split(/\s+/)[0]||'';
      if(!w)return loop();
      if('EXIT'.indexOf(w)===0||'QUIT'.indexOf(w)===0)return;
      if(/\?$/.test(w)){say([' one of the following:',' DELETE   EXIT     HEADERS  HELP     NEXT     QUIT     READ     TYPE']);return loop()}
      if('HEADERS'.indexOf(w)===0&&w.length>1){if(n)P.typeLine(head());return loop()}
      if('READ'.indexOf(w)===0||'TYPE'.indexOf(w)===0||'NEXT'.indexOf(w)===0){read();return loop()}
      if('DELETE'.indexOf(w)===0){if(n)gone=true;return loop()}
      if('HELP'.indexOf(w)===0){P.typeLine(' HEADERS lists the messages, READ shows one, DELETE marks it, EXIT leaves.');return loop()}
      err('?Unrecognized command - "'+w+'"');loop();
    },true);
  })();
};

/* ---------- the terminal's own switches, which work here as everywhere ---------- */
var TERM={},WELCOME=[];
Phosphor.setup(function(Q){
  ['connect','fill','sound','effects','about','source'].forEach(function(k){if(P.has(P.cmds,k))TERM[k]=P.cmds[k]});
  ['FILL','SOUND','EFFECTS','SOURCE','ABOUT'].forEach(function(k){if(TERM[k.toLowerCase()])cmd(k,'','text',function(a){terminal(k.toLowerCase(),a)},{out:true,hide:true})});
  if(TERM.connect)P.cmds.connect=function(a,raw,w){go(BYNAME.CONNECT,a,raw)}; /* CONNECT <DIR> and connect bsd */
  GUEST={user:Q.st.user,home:Q.st.home};S.home=GUEST.home;Q.setPrompt(function(){return S.en?'$':'@'});
  S.last=new Date(Q.now().getTime()-(26*60+43)*6e4-17e3);WELCOME=Q.profile.welcome;
  Q.profile.mailNotice=''; /* the EXEC says it itself, after the LOGIN.CMD files */
  Q.profile.welcome=[function(){Q.queue(function(){say(WELCOME);afterLogin()});return jobLine(Q.now())[0]}];
  var B=Q.profile.raw.boot||[],n=Q.now(),i; /* the CTY: the date the monitor has, and SYSJOB starting (KLH10's TOPS-20 boot) */
  var MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
  i=B.findIndex(function(l){return /System restarting/.test(l)});
  if(i>=0)B.splice(i+1,0,'Date and time is: '+['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][n.getDay()]+', '+n.getDate()+'-'+MONTH[n.getMonth()]+'-'+n.getFullYear()+' '+(n.getHours()%12||12)+':'+P.p2(n.getMinutes())+(n.getHours()<12?'AM':'PM')+' @200');
  i=B.findIndex(function(l){return /DDMP: Started/.test(l)});
  if(i>=0)B.splice(i+1,0,'','SYSJOB started at '+String(n.getDate()).padStart(2)+'-'+MON3[n.getMonth()]+'-'+n.getFullYear()+' '+P.p2(n.getHours())+P.p2(n.getMinutes())+' @300');
  Object.keys(HLP).forEach(function(k){Q.put('/help/'+k.toLowerCase()+'.hlp.1','f',{owner:'operator',date:Q.systemDate,body:HLP[k]})});
});
P.command({names:['help'],noHelpFlag:true,terminal:true,run:function(a,raw){parseLine(raw)}}); /* HELP ? on one line lists the subjects */
P.command({names:['mail'],noHelpFlag:true,terminal:true,run:function(a,raw){parseLine(raw)}});

/* ---------- a line: the command, its guide words dropped, its fields; or a program in SYS: ---------- */
function go(c,a,raw){
  if(c.run){c.run(a,raw);return}
  if(/^(SET|TERMINAL|RECEIVE|REFUSE|REMARK|KMIC|BREAK|UNKEEP|RESET)$/.test(c.name))return; /* taken, and nothing to show for it */
  if(c.arg==='file'&&!a.length){err('?Missing file name');return}
  err('?'+(S.on?me():'This')+' account may not use the '+c.name+' command');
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
