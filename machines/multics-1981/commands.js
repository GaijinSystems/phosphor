/* PHOSPHOR-9 terminal: machine "multics-1981", the Multics command processor: the login dialogue, command lines
   with quotes, [active functions] and (iteration), the ready message, QUIT and command levels, the storage system
   commands, who, help, mail and messages, and exec_com. qedx is in qedx.js.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The messages are Multics's, from the MR8.0 manuals (AG92-03A, CH24, CH25) and checked against MR12.8 running
   under the DPS8M simulator; where the two differ, the 1980 manuals win. The info segments are this terminal's. */
(function(P){
'use strict';
var M=P.multics={};
var VERSION='MR8.0';
var S={ran:false,on:false,person:'',project:'',priv:false,level:1,ready:true,cpu:0,pf:0,quit:false,login:null,
  used:0,tries:0,accepting:false,msgs:[],motdSeen:{},home:''};
var GUEST={person:'Guest',project:'Guest'};
function cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function owner(){return cap(P.profile.owner)}
function repair(){return cap(P.profile.rootName||'repair')}
function out(s){P.typeLine(s)}
function say(L){P.say(L)}
function err(s){P.typeLine(s,'err')}
function bad(cmd,what,path){err(cmd+': '+what+(path?' '+path:''))}
M.out=out;M.err=err;M.bad=bad;M.S=S;

/* ---------- dates: 05/02/80  0907.5 mst Fri ---------- */
var DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
  MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function zone(){var z=String(P.tz()||'');return /^[A-Za-z]{3,4}$/.test(z)?z.toLowerCase():'mst'}
function mdy(d){return P.p2(d.getMonth()+1)+'/'+P.p2(d.getDate())+'/'+P.p2(d.getFullYear()%100)}
function hhmm(d){return P.p2(d.getHours())+P.p2(d.getMinutes())+'.'+Math.floor(d.getSeconds()/6)}
function hm(d){return P.p2(d.getHours())+':'+P.p2(d.getMinutes())}
function dt(d){return mdy(d)+'  '+hhmm(d)+' '+zone()+' '+DAYS[d.getDay()]}
M.dt=dt;M.mdy=mdy;M.zone=zone;

/* ---------- names: >a>b is /a/b; < goes up; added names lead to the same entry ---------- */
function mp(abs){return abs==='/'?'>':abs.replace(/\//g,'>')}
function dirOf(abs){return abs.slice(0,abs.lastIndexOf('/'))||'/'}
function join(dir,name){return (dir==='/'?'':dir)+'/'+name}
function node(abs){return P.find(abs,true)}
M.mp=mp;M.node=node;M.join=join;
M.names=function(n,also){ /* give a node its added names, each a key in its directory */
  if(!n)return;
  n.names=[n.name].concat((also||[]).filter(function(x){return x!==n.name}));
  n.names.slice(1).forEach(function(x){n.parent.kids[x]=n});
};
function namesOf(n){return n.names||[n.name]}
M.namesOf=namesOf;
function kidsOf(d){ /* each entry once, primary name first, newest first as a directory shows them */
  var L=[];
  Object.keys(d.kids).forEach(function(k){var n=d.kids[k];if(L.indexOf(n)<0)L.push(n)});
  return L.sort(function(a,b){return (b.date||0)-(a.date||0)||(a.seq||0)-(b.seq||0)});
}
M.kidsOf=kidsOf;
var SEQ=0;
function stamp(n){if(n){n.date=P.now();n.seq=--SEQ}return n}
M.stamp=stamp;
function noWd(){var n=node(P.st.cwd);return !n||n.type!=='d'} /* the home directory deleted: the process has no working directory (MR12.8) */
M.noWd=noWd;
function path(s){ /* {dir:abs of the containing directory, name, abs, shown, n, err} */
  s=String(s);
  var base,rest,shown;
  if(s.charAt(0)==='>'){base='/';rest=s.slice(1);shown=''} /* an absolute path is shown as it was typed */
  else{
    if(noWd())return {err:'No working directory set for this process.',shown:''};
    base=P.st.cwd;rest=s;
    while(rest.charAt(0)==='<'){if(base==='/')return {err:'Entry not found.',shown:'>'};base=dirOf(base);rest=rest.slice(1)}
    shown=base==='/'?'':mp(base);
  }
  if(/</.test(rest))return {err:'Syntax error in pathname.',shown:s};
  if(rest==='')return {dir:dirOf(base),name:base==='/'?'':base.slice(base.lastIndexOf('/')+1),abs:base,shown:mp(base),n:node(base),root:base==='/'};
  var C=rest.split('>'),d=node(base);
  if(C.some(function(c){return !c}))return {err:'Null entry name.',shown:s};
  if(C.some(function(c){return c.length>32}))return {err:'Entry name too long.',shown:s};
  for(var i=0;i<C.length-1;i++){
    var k=d&&d.type==='d'&&P.has(d.kids,C[i])?d.kids[C[i]]:null;
    if(k&&k.type!=='d')return {err:'Entry is not a directory.',shown:(s.charAt(0)==='>'?'':shown)+'>'+C.slice(0,i+1).join('>')};
    if(!k)return {err:'Some directory in path specified does not exist.',shown:(s.charAt(0)==='>'?'':shown)+'>'+C.join('>')};
    d=k;
  }
  var dabs=P.pathOf(d),name=C[C.length-1],n=P.has(d.kids,name)?d.kids[name]:null;
  return {dir:dabs,name:name,abs:n?P.pathOf(n):join(dabs,name),shown:(s.charAt(0)==='>'?(C.length>1?'>'+C.slice(0,-1).join('>'):''):shown+(C.length>1?'>'+C.slice(0,-1).join('>'):''))+'>'+name,n:n,dn:d};
}
M.path=path;

/* ---------- access: modes from the ACL, else from where the entry is ---------- */
function uid(){return S.person+'.'+S.project+'.a'}
function aclMatch(pat){
  var p=pat.split('.'),u=uid().split('.');
  while(p.length<3)p.push('*');
  for(var i=0;i<3;i++)if(p[i]!=='*'&&p[i]!==u[i])return false;
  return true;
}
function stars(pat){return (pat.match(/\*/g)||[]).length}
function inHome(abs){return S.home&&(abs===S.home||abs.indexOf(S.home+'/')===0)}
function inGuest(abs){return !!GUEST.home&&(abs===GUEST.home||abs.indexOf(GUEST.home+'/')===0)}
function modes(n){
  if(!n||n.mbx)return '';
  /* Repair.SysAdmin: what the ACLs give *.SysAdmin.* (sma on >sss, >sc1, >udd and >tools, only s on >sl1, as on MR12.8),
     and everything in the guest's home, which a SysAdmin may give himself with set_acl, having modify on the project's
     directory; elsewhere, where no ACL is set, all */
  if(S.priv&&!(n.acl&&!inGuest(P.pathOf(n))))return n.type==='d'?'sma':n.bin?'re':'rw';
  if(n.prot&&!S.priv)return '';
  if(n.acl){
    var hit=n.acl.slice().sort(function(a,b){return stars(a[1])-stars(b[1])}).filter(function(e){return aclMatch(e[1])})[0];
    return hit?(hit[0]==='null'?'':hit[0]):'';
  }
  var abs=P.pathOf(n);
  if(inHome(abs))return n.type==='d'?'sma':n.bin?'re':'rw';
  return n.type==='d'?'s':n.bin?'re':'r';
}
function can(n,m){var x=modes(n);return m.split('').every(function(c){return x.indexOf(c)>=0})}
M.modes=modes;M.can=can;
function mfmt(n){ /* r w, re, rew, sma: the letters in their places */
  var x=modes(n);
  if(n.type==='d')return x;
  return ['r','e','w'].map(function(c){return x.indexOf(c)>=0?c:' '}).join('').replace(/\s+$/,'');
}
function chars(L){return L.reduce(function(a,l){return a+l.length+1},0)} /* a segment's characters, a newline after each line */
function recs(n){
  if(n.type==='d')return 0;
  if(n.recs!=null)return n.recs;
  return Math.ceil(chars(P.text(n))/4096);
}
M.recs=recs;
var QUOTA=1024; /* records a home directory may hold: 4 MB of characters */
function used(){var d=node(S.home),t=0;(function walk(x){kidsOf(x).forEach(function(k){if(k.type==='d')walk(k);else t+=recs(k)})})(d||{kids:{}});return t}
M.write=function(abs,lines){ /* a segment's new text, or false when it cannot be written */
  var n=node(abs),d=node(dirOf(abs));
  if(!d||d.type!=='d')return 'Some directory in path specified does not exist.';
  if(n&&n.type==='d')return 'This operation is not allowed for a directory.';
  if(n&&!can(n,'w'))return 'Incorrect access on entry.';
  if(!n&&!can(d,'a'))return 'Incorrect access to directory containing entry.';
  if(inHome(abs)&&used()-(n?recs(n):0)+Math.ceil(chars(lines)/4096)>QUOTA)return 'Record quota overflow.';
  if(n){n.body=lines.slice();n.recs=null;n.bin=false;stamp(n)}
  else{n=P.put(abs,'f',{owner:S.person,body:lines.slice()});stamp(n);n.acl=[['rw',S.person+'.'+S.project+'.*'],['rw','*.SysDaemon.*']]}
  M.changed();
  return true;
};

/* ---------- the visitor's home in this browser: what was made, changed or deleted there ---------- */
var ORIG=null,KEY='multics/home';
function snap(){ /* path -> what it holds */
  var o={},h=node(GUEST.home);
  if(!h)return o;
  (function walk(d){kidsOf(d).forEach(function(n){
    var a=P.pathOf(n);if(n.mbx)return;
    o[a.slice(GUEST.home.length+1)]=n.type==='d'?{t:'d',nm:namesOf(n).slice(1),acl:n.acl||null}:{t:'f',b:P.text(n),nm:namesOf(n).slice(1),d:+(n.date||0),acl:n.acl||null,ob:n.obj||undefined};
    if(n.type==='d')walk(n);
  })})(h);
  return o;
}
M.changed=function(){
  if(M.sysChanged&&S.on)M.sysChanged(); /* what Repair did to the rest of the hierarchy (wreck.js) */
  if(!ORIG||!S.on||M.homeGone)return; /* the guest's home, whoever changed it (not once it was found deleted at the start: what was kept of it stays) */
  var now=snap(),keep={},gone=[];
  Object.keys(now).forEach(function(k){if(JSON.stringify(now[k])!==JSON.stringify(ORIG[k]))keep[k]=now[k]});
  Object.keys(ORIG).forEach(function(k){if(!P.has(now,k))gone.push(k)});
  P.save(KEY,Object.keys(keep).length||gone.length?{v:1,keep:keep,gone:gone}:null);
};
function restore(){
  var s=P.saved(KEY);
  if(!s||typeof s!=='object'||s.v!==1)return;
  (Array.isArray(s.gone)?s.gone:[]).forEach(function(k){
    var r=typeof k==='string'&&path('>'+mp(GUEST.home).slice(1)+'>'+k.replace(/\//g,'>'));
    if(r&&r.n&&r.dn)namesOf(r.n).forEach(function(x){delete r.dn.kids[x]});
  });
  var keep=s.keep&&typeof s.keep==='object'?s.keep:{};
  Object.keys(keep).sort().forEach(function(k){
    var e=keep[k],abs=GUEST.home+'/'+k;
    if(!e||!/^[\w.$-]+(\/[\w.$-]+)*$/.test(k)||k.split('/').some(function(c){return /^\.+$/.test(c)||c.length>32}))return;
    var n=e.t==='d'?P.put(abs,'d',{owner:GUEST.person}):Array.isArray(e.b)?P.put(abs,'f',{owner:GUEST.person,body:e.b.map(String),date:new Date(Math.min(+e.d||Infinity,+P.now()))}):null; /* kept when the clock said a later year: dated now */
    if(!n)return;
    if(Array.isArray(e.acl))n.acl=e.acl.filter(function(a){return Array.isArray(a)&&a.length===2}).map(function(a){return [String(a[0]),String(a[1])]});
    if(Array.isArray(e.nm))M.names(n,e.nm.map(String).filter(function(x){return /^[\w.$-]{1,32}$/.test(x)}));
    if(e.ob&&typeof e.ob==='object'&&/^(pl1|fortran)$/.test(e.ob.lang)&&Array.isArray(e.ob.src)){n.bin=true;n.recs=1;n.obj={lang:e.ob.lang,src:e.ob.src.map(String),name:String(e.ob.name||k)}} /* an object segment pl1 or fortran made */
  });
}
function ensureHome(){ /* the site's segments are there by now: note them, then put back what this browser kept */
  if(ORIG)return;
  if(M.homeGone){ORIG={};return} /* deleted, and kept so (wreck.js): nothing made again */
  var h=node(GUEST.home);
  if(!h)h=P.put(GUEST.home,'d',{owner:GUEST.person});
  h.acl=[['sma','Guest.Guest.*'],['sma','*.SysDaemon.*']];
  (function own(d){Object.keys(d.kids).forEach(function(k){var n=d.kids[k];n.owner=GUEST.person;if(n.type==='d')own(n)})})(h); /* the site's files are the guest's */
  if(!P.has(h.kids,'start_up.ec'))P.put(GUEST.home+'/start_up.ec','f',{owner:GUEST.person,body:['&command_line off','&if [equal &1 new_proc] &then &goto new_proc','print_motd',
    '&if [have_mail] &then string "You have mail."','&label new_proc','accept_messages','&quit']});
  ORIG=snap();
  restore();
  P.put(GUEST.home+'/Guest.mbx','f',{owner:GUEST.person,mbx:true,body:[],date:P.systemDate});
}
M.ensureHome=ensureHome;
M.ownerDir=function(){
  var o=owner();
  if(o===GUEST.person||o===repair())return;
  P.put('/user_dir_dir/SysAdmin/'+o,'d',{owner:o,acl:[['sma',o+'.SysAdmin.*'],['sma','*.SysDaemon.*']]});
  P.put('/user_dir_dir/SysAdmin/'+o+'/'+o+'.mbx','f',{owner:o,mbx:true,body:[]});
};

/* ---------- the mailbox: the site's letter, and whatever the guest sends to Guest.Guest ---------- */
var MAIL={gone:false,read:false,extra:[]};
function letter(){return P.profile.mail.map(function(l){return P.lineOf(l)})}
function messages(){
  var L=[],b=letter();
  if(S.person===GUEST.person&&!MAIL.gone&&b.length){
    var when=new Date(S.login.getTime()-(3*60+12)*6e4);
    L.push({from:owner()+'.SysAdmin',date:when,subject:'Welcome',body:b,site:true});
  }
  return L.concat(S.person===GUEST.person?MAIL.extra:[]);
}
function haveMail(){return messages().length>0}
M.messages=messages;M.haveMail=haveMail;
function delMessage(m){if(m.site)MAIL.gone=true;else MAIL.extra.splice(MAIL.extra.indexOf(m),1)}

/* ---------- the ready message: r 09:07 1.486 34, after every command line ---------- */
function charge(w){S.cpu+=(w||1)*(0.008+Math.random()*0.03);S.pf+=Math.floor(Math.random()*4*(w||1))}
M.charge=charge;
function readyLine(){if(GR.fmt)return grLine(GR.fmt);return 'r '+hm(P.now())+' '+S.cpu.toFixed(3)+' '+S.pf+(S.level>1?' level '+S.level:'')}
function ready(){
  EC.depth=0; /* back at command level: no exec_com is running, even one ^C stopped half way */
  if(!S.on||!S.ran&&!S.quit)return '';
  var s=S.quit?'QUIT\n':'';
  S.quit=false;S.ran=false;
  if(S.ready)s+=readyLine()+'\n';
  settle();
  return s;
}
function settle(){S.used+=S.cpu;S.cpu=0;S.pf=0} /* this command line's charges go on the session's */
P.onInterrupt=function(taken){ /* QUIT: the BREAK key. A new command level, which release or start leaves; a program that takes it does that itself */
  if(!S.on)return null;
  if(!taken){S.level++;S.quit=true;S.cpu+=0.02}
  return '';
};

/* ---------- a command line: erase and kill, ; between commands, quotes, [active functions], (iteration) ---------- */
function edit(raw){ /* # erases the character before it, @ the whole line so far, and \ takes the next one as it is */
  var o='';
  for(var i=0;i<raw.length;i++){
    var c=raw.charAt(i);
    if(c==='\\'&&i+1<raw.length&&/[#@\\]/.test(raw.charAt(i+1))){o+=raw.charAt(++i);continue}
    if(c==='#'){o=o.replace(/[ \t]*$/,'').slice(0,-1);continue}
    if(c==='@'){o='';continue}
    o+=c;
  }
  return o;
}
M.edit=edit;
function splitLine(s){ /* at ; outside quotes and brackets */
  var L=[],cur='',q=false,b=0;
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c==='"')q=!q;
    else if(!q&&c==='[')b++;
    else if(!q&&c===']')b=Math.max(0,b-1);
    if(c===';'&&!q&&!b){L.push(cur);cur='';continue}
    cur+=c;
  }
  L.push(cur);
  return L;
}
function CPErr(m){this.msg=m}
function words(s){ /* {w:[...], iter:[indexes of the ( ) words]}; throws CPErr */
  var W=[],cur=null,i=0,iter=[],group=null;
  function push(){if(cur!==null){if(group)group.push(cur);else W.push(cur)}cur=null}
  while(i<s.length){
    var c=s.charAt(i);
    if(c===' '||c==='\t'){push();i++;continue}
    if(c==='"'){
      var j=i+1,t='';
      for(;;){
        if(j>=s.length)throw new CPErr('Quotes do not balance.');
        if(s.charAt(j)==='"'){if(s.charAt(j+1)==='"'){t+='"';j+=2;continue}break}
        t+=s.charAt(j++);
      }
      cur=(cur||'')+t;i=j+1;continue;
    }
    if(c==='['){
      var d=1,k=i+1,qq=false;
      for(;k<s.length&&d;k++){var e=s.charAt(k);if(e==='"')qq=!qq;else if(!qq&&e==='[')d++;else if(!qq&&e===']')d--}
      if(d)throw new CPErr('Brackets do not balance.');
      var v=af(s.slice(i+1,k-1)),vw=words(v).w;
      if(vw.length){cur=(cur||'')+vw[0];for(var x=1;x<vw.length;x++){push();cur=vw[x]}}
      else if(cur===null&&!/\S/.test(s.charAt(k)||' '))cur=null;
      i=k;continue;
    }
    if(c===']')throw new CPErr('Brackets do not balance.');
    if(c==='('&&!group&&cur===null){group=[];i++;continue}
    if(c===')'&&group){push();iter.push(W.length);W.push(group);group=null;i++;continue}
    if(c==='('||c===')')throw new CPErr('Parentheses do not balance.');
    cur=(cur||'')+c;i++;
  }
  if(group)throw new CPErr('Parentheses do not balance.');
  push();
  return {w:W,iter:iter};
}
function af(str){ /* an active function's value */
  var r=words(str),w=r.w.map(function(x){return Array.isArray(x)?x.join(' '):x}),n=w[0];
  if(!n)return '';
  var f=P.has(AF,n)?AF[n]:null;
  if(!f){
    if(P.has(CMD,n))throw new CPErr(n+': This command cannot be invoked as an active function.');
    throw new CPErr('Segment '+n+' not found.');
  }
  return String(f(w.slice(1)));
}
M.af=af;
function quote(s){return '"'+String(s).replace(/"/g,'""')+'"'}

var CMD=Object.create(null),AF=Object.create(null),PRE=Object.create(null),TERM=Object.create(null);
M.CMD=CMD;M.AF=AF;
function cmd(names,run,o){names.forEach(function(n){CMD[n]=Object.assign({name:names[0],run:run},o||{})})}
M.cmd=cmd;
function line(raw,fromEc){ /* one typed line, everything in it, each command in its turn */
  var s=fromEc?raw:edit(raw);
  if(/\S/.test(s))S.ran=true;
  if(!fromEc&&S.on){s=M.abbrev(s);if(s===null)return} /* abbrev's requests, and its expansions */
  var run=EC.run; /* new_proc, logout or a stack overflow ends the process's command line: nothing after it runs */
  splitLine(s).forEach(function(c){
    P.queue(function(){if(run===EC.run)one(c,fromEc)});
  });
}
M.line=line;
function one(c,fromEc){
  if(!/\S/.test(c))return;
  if(!S.on){preLogin(c);return}
  var r;
  try{r=words(c)}catch(e){if(e instanceof CPErr){err(/^Segment |: /.test(e.msg)?e.msg:'command_processor_: '+e.msg);charge();return}throw e}
  var W=r.w;
  if(!W.length)return;
  if(r.iter.length){ /* (a b c): the command once for each; two sets go side by side, a with c, b with d */
    var len=W[r.iter[0]].length;
    if(r.iter.some(function(k){return W[k].length!==len})){err('command_processor_: Mismatched iteration sets.');charge();return}
    var run=EC.run;
    for(var x=0;x<len;x++)(function(x){var X=W.slice();r.iter.forEach(function(k){X[k]=W[k][x]});P.queue(function(){if(run===EC.run)exec(X)})})(x);
    return;
  }
  exec(W);
}
/* other systems' words, which Multics never had: after its own message, a word from a Multics hand of 1981 */
var ELSEWHERE={unix:'One of whatever Multics is many of.  Try Murray Hill.'};
[['cat','print (pr)'],['rm','delete (dl)'],['mkdir','create_dir (cd)'],['man','help'],['chmod','set_acl (sa)']].forEach(function(u){ELSEWHERE[u[0]]='That is UNIX.  Here it is '+u[1]+'.'});
['logoff','bye','exit'].forEach(function(w){ELSEWHERE[w]='This is Multics.  The word is logout.'});
function exec(W){
  var n=W[0],a=W.slice(1);
  charge();
  if(Array.isArray(n)){err('command_processor_: Parentheses do not balance.');return}
  if(TERM[n]&&!CMD[n]){TERM[n](a,n+' '+a.join(' '),[n].concat(a));return}
  /* the search rules: a name this process has already found (its initiated segments), then the working directory, then
     the libraries. So a program in the working directory runs in place of the command of the same name, unless the
     command was used first; it stays bound until terminate_refname or new_proc (MR12.8: who, then pl1 who, still the
     system's who; list never used, the program list) */
  var lib=P.has(CMD,n)&&!libGone(n),R=S.refs||(S.refs={});
  if(!(lib&&R[n]==='lib')){
    var r=path(n); /* a segment of that name in the working directory: a program pl1 or fortran made runs, another is not a program */
    if(!r.err&&r.n&&r.n.obj){if(n.indexOf('>')<0)R[n]='wd';var on=r.n;later('lang.js',function(){M.runObject(on,a,n)});return}
    if(!r.err&&r.n&&r.n.type==='f'&&!r.n.bin&&n.indexOf('>')<0){err('command_processor_: Linkage section not found. '+n);return}
  }
  if(!lib){
    err('Segment '+n.split('>').pop()+' not found.');
    if(P.has(ELSEWHERE,n))out(ELSEWHERE[n]);
    return;
  }
  R[n]='lib';
  var c=CMD[n];
  c.run(a,n);
}
M.exec=exec;
/* a command is found by the search rules, in the libraries, by the names of the bound segment it is in: once that
   segment, or the name, or the library's directory has been deleted, it is no longer found */
var LIBS=['/system_library_standard','/system_library_unbundled','/system_library_1','/system_library_tools'],LIB0=null;
function libGone(n){
  if(n.indexOf('>')>=0)return false;
  if(!LIB0){LIB0={};LIBS.forEach(function(d){var x=node(d);if(x)Object.keys(x.kids).forEach(function(k){LIB0[k]=1})})}
  if(!LIB0[n])return false;
  return !LIBS.some(function(d){var x=node(d);return x&&x.type==='d'&&P.has(x.kids,n)});
}
M.libs0=function(){libGone('-')}; /* the libraries as they were at the start, noted before anything is deleted */

/* ---------- control arguments ---------- */
function ctl(cmd,a,known){ /* split -args from the rest; an unknown one is reported and stops the command */
  var o={rest:[],bad:false},i;
  for(i=0;i<a.length;i++){
    var x=a[i];
    if(x.charAt(0)==='-'&&x.length>1&&!/^-\d/.test(x)){
      var k=null;
      Object.keys(known).forEach(function(key){if(known[key].replace(/=/g,'').split(',').indexOf(x)>=0)k=key});
      if(k===null){bad(cmd,'Specified control argument is not implemented by this command.',x);o.bad=true;return o}
      if(/=$/.test(known[k].split(',')[0])){ /* takes a value */
        if(i+1>=a.length){bad(cmd,'Expected argument missing.','Following '+x+'.');o.bad=true;return o}
        o[k]=a[++i];
      }else o[k]=true;
      continue;
    }
    o.rest.push(x);
  }
  return o;
}
M.ctl=ctl;
function query(q,then){ /* yes or no, and nothing else, typed on the question's line */
  out('');
  (function again(p){
    P.ask(p+'  ',function(l){
      if(l===null||l===P.INT){then(false,l);return}
      var w=String(l).trim();
      if(w==='yes'||w==='y'){then(true);return}
      if(w==='no'||w==='n'){then(false);return}
      again('Please answer yes or no. ');
    },true);
  })(q+'    ');
}
M.query=query;
function quitHere(l){if(l===P.INT){S.level++;S.quit=true}} /* ^C at a question is QUIT too */
M.quitHere=quitHere;

/* ---------- star names: * one component's worth, ** any number, ? one character ---------- */
function starRe(s){
  var r='';
  s.split('.').forEach(function(c,i,A){
    var part=c==='**'?'(?:[^]*)':c.replace(/[.+^${}()|\\\[\]]/g,'\\$&').replace(/\*/g,'[^.]*').replace(/\?/g,'[^.]');
    r+=(i?(A[i-1]==='**'||c==='**'?'\\.?':'\\.'):'')+part;
  });
  return new RegExp('^'+r+'$');
}
function isStar(s){return /[*?]/.test(s)}
function starMatch(dir,pat,filter){ /* the entries of dir with a name that matches, each once */
  var re=starRe(pat);
  return kidsOf(dir).filter(function(n){return namesOf(n).some(function(x){return re.test(x)})&&(!filter||filter(n))});
}
M.starMatch=starMatch;M.isStar=isStar;

/* ---------- list ---------- */
cmd(['list','ls'],function(a,name){
  var o=ctl('list',a,{all:'-all,-a',dr:'-directory,-dr',sg:'-segment,-sg',pn:'-pathname=,-pn=',bf:'-brief,-bf',tt:'-total,-tt',nm:'-name,-nm',
    pr:'-primary,-pri',len:'-length,-ln',dtm:'-date_time_modified,-dtm',rv:'-reverse,-rv',mode:'-mode,-md',nhe:'-no_header,-nhe'});
  if(o.bad)return;
  var dirAbs=P.st.cwd,dirShown=mp(P.st.cwd),pats=o.rest.slice();
  if(o.pn){
    var r0=path(o.pn);
    if(r0.err){bad('list',r0.err,r0.shown);return}
    if(!r0.n&&!r0.root){bad('list','Entry not found.',r0.shown);return}
    if(!r0.root&&r0.n.type!=='d'){bad('list','Entry is not a directory.',r0.shown);return}
    dirAbs=r0.root?'/':r0.abs;dirShown=r0.shown;
  }
  var groups=[]; /* [dir abs, shown, pattern] */
  if(!o.pn&&noWd()&&(!pats.length||pats.some(function(sp){return sp.indexOf('>')<0&&sp.charAt(0)!=='<'}))){err('list: No working directory set for this process.');return}
  if(!pats.length)groups.push([dirAbs,dirShown,'**',false]);
  pats.forEach(function(sp){
    if(o.pn||sp.indexOf('>')<0&&sp.charAt(0)!=='<'){groups.push([dirAbs,dirShown,sp,true]);return}
    var r=path(sp);
    if(r.err){bad('list',r.err,r.shown);return}
    groups.push([r.dir,r.shown.slice(0,r.shown.lastIndexOf('>'))||'>',r.name,true]);
  });
  groups.forEach(function(g){
    var d=node(g[0]),pat=g[2],named=g[3];
    if(!d){bad('list','Some directory in path specified does not exist.',g[1]);return}
    if(!can(d,'s')){bad('list','Incorrect access to directory containing entry.',g[1]);return}
    var segT=o.sg||!o.dr&&(o.all||named),dirT=o.dr||o.all||named&&!o.sg;
    if(!o.sg&&!o.dr&&!o.all&&!named){segT=true;dirT=false}
    var all=kidsOf(d);
    if(!all.length){out('Directory empty: '+g[1]);return}
    var L=starMatch(d,pat,function(n){return n.type==='f'?segT:dirT});
    if(o.rv)L.reverse();
    if(!L.length&&named){
      if(!isStar(pat)&&!starMatch(d,pat).length){err('list: "'+pat+'" not found'+(g[1]!==dirShown||o.pn?' in '+g[1]:'.'));return}
      err('list: Use of star convention resulted in no match.  '+pat);return;
    }
    var segs=L.filter(function(n){return n.type==='f'}),dirs=L.filter(function(n){return n.type==='d'}),R=[];
    var tot=segs.reduce(function(a2,n){return a2+(n.mbx?0:recs(n))},0);
    if(o.tt&&(o.bf||o.nhe)){ /* the totals, abbreviated on one line */
      say([(segT?(segs.length?'Segs='+segs.length+',lths='+tot+';':'Segs=0;'):'')+(dirT?'Dirs='+dirs.length+';':'')]);
      return;
    }
    /* the columns, as list.pl1 lays them out: the date modified, the mode, the length, the names. -brief, -mode, -length
       and -name leave only the names and those asked for; -dtm adds the date to the default columns */
    var only=o.bf||o.mode||o.len||o.nm,cMode=!only||o.mode,cLen=!only||o.len,cDate=!!o.dtm;
    function entry(n){
      var C=[],d=n.date||P.systemDate;
      if(cDate)C.push(mdy(d)+'  '+hhmm(d));
      if(cMode)C.push((n.mbx?'':mfmt(n)).padEnd(3));
      var line=C.join('  ');
      if(cLen&&n.type!=='d')line+=(line?' ':'')+String(n.mbx?0:recs(n)).padStart(4); /* a directory has no length column */
      var ind=(cDate?18:0)+(cMode?5:0)+(cLen&&n.type!=='d'?5:0);
      if(ind===5)ind=cMode?7:6;else if(!ind)ind=2;
      var N=o.pr?[namesOf(n)[0]]:namesOf(n);
      R.push((line?line+'  ':'')+N[0]);
      N.slice(1).forEach(function(x){R.push(' '.repeat(ind)+x)});
    }
    if(segT&&(segs.length||!dirT)){
      if(!o.nhe)R.push('','Segments = '+segs.length+', Lengths = '+tot+'.');
      if(!o.tt&&segs.length){if(!o.nhe)R.push('');segs.forEach(entry)}
    }
    if(dirT&&(dirs.length||!segT)){
      if(!o.nhe)R.push('','Directories = '+dirs.length+'.');
      if(!o.tt&&dirs.length){if(!o.nhe)R.push('');dirs.forEach(entry)}
    }
    if(!o.nhe)R.push('');
    say(R);
  });
  charge(2);
});

/* ---------- print ---------- */
var TABS=10;
function tabs(s){ /* Multics stops every ten columns */
  var o='';
  for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='\t'){o+=' ';while(o.length%TABS)o+=' '}else o+=c}
  return o;
}
M.tabs=tabs;
function garble(n,max){ /* a non-ASCII segment, as print shows one: octal escapes, and \c where a line goes on */
  var h=0,s=namesOf(n)[0],o=[],cur='';
  for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  for(var k=0;k<(max||24);k++){
    h=(h*1103515245+12345)>>>0;
    var x=(h>>>16)%9,t=x<5?'\\000':x<7?'\\'+((h>>>8)%8)+((h>>>5)%8)+((h>>>2)%8):String.fromCharCode(48+(h>>>9)%43);
    if(cur.length+t.length>79){o.push(cur);cur='\\c'}
    cur+=t;
  }
  o.push(cur);
  return o;
}
M.garble=garble;
cmd(['print','pr'],function pr(a){
  if(!M.INFOSRC&&a.some(function(x){return /info/.test(x)})){later('infosegs.js',function(){pr(a)});return} /* an info segment's text, read in first (info.js) */
  var o=ctl('print',a,{});
  if(o.bad)return;
  if(!o.rest.length){bad('print','Expected argument missing.','No pathname given.');return}
  var r=path(o.rest[0]);
  if(r.err){bad('print',r.err,r.shown);return}
  if(!r.n){bad('print','Entry not found.',r.shown);return}
  if(r.n.type==='d'){bad('print','This operation is not allowed for a directory.',r.shown);return}
  if(!can(r.n,'r')){bad('print','Incorrect access on entry.',r.shown);return}
  var from=o.rest[1],to=o.rest[2];
  if(from!==undefined&&!/^\d+$/.test(from)||to!==undefined&&!/^\d+$/.test(to)){bad('print','Non-numeric digits in argument.',from&&!/^\d+$/.test(from)?from:to);return}
  var L=r.n.bin?garble(r.n,Math.min(400,30*recs(r.n))):P.text(r.n).map(tabs);
  charge(1+L.length/40);
  if(from===undefined){
    say(['',tabs('\t\t'+r.name+'\t'+dt(r.n.date||P.systemDate)),'','']);
    say(L.length?L.concat(['','']):['']);
    return;
  }
  var b=Math.max(1,+from),e=to===undefined?L.length:+to;
  say(L.slice(b-1,e));
});

/* ---------- the working directory ---------- */
cmd(['print_wdir','pwd'],function(a){if(noWd()){err('working_dir: No working directory set for this process.');return}out(mp(P.st.cwd))});
cmd(['change_wdir','cwd'],function(a){
  var o=ctl('change_wdir',a,{});
  if(o.bad)return;
  if(!o.rest.length){P.st.cwd=S.home;return}
  var r=path(o.rest[0]);
  if(r.err&&r.err!=='Entry not found.'){bad('change_wdir',r.err,r.shown);return}
  if(!r.n&&!r.root){bad('change_wdir','Some directory in path specified does not exist.',r.shown);return}
  var n=r.root?P.root:r.n;
  if(n.type!=='d'){bad('change_wdir','Entry is not a directory.',r.shown);return}
  P.st.cwd=r.root?'/':r.abs;
});
cmd(['create_dir','cd'],function(a){
  var o=ctl('create_dir',a,{});
  if(o.bad)return;
  if(!o.rest.length){err('create_dir: Usage: create_dir paths');return}
  o.rest.forEach(function(p){
    P.queue(function(){
      var r=path(p);
      if(r.err){bad('create_dir',r.err,r.shown);return}
      var d=node(r.dir);
      if(!can(d,'a')){bad('create_dir','Incorrect access to directory containing entry.',r.shown);return}
      if(r.n){
        if(r.n.type!=='d'||!can(d,'m')){bad('create_dir','Name duplication.',r.shown);return}
        query('create_dir: Name duplication. Do you want to delete the old directory '+r.shown+'?',function(y,l){
          quitHere(l);
          if(!y)return;
          namesOf(r.n).forEach(function(x){delete d.kids[x]});
          stamp(P.put(r.abs,'d',{owner:S.person}));M.changed();
        });
        return;
      }
      stamp(P.put(r.abs,'d',{owner:S.person}));M.changed();
    });
  });
});

/* ---------- delete, delete_dir ---------- */
function targets(cmdName,p,filter,what,quiet){ /* the entries a path or star name means; reports and returns null if none (quiet: not that it is not there, nor that nothing matched) */
  var r=path(p);
  if(r.err){bad(cmdName,r.err,r.shown);return null}
  var d=node(r.dir);
  if(isStar(r.name)){
    if(!can(d,'s')){bad(cmdName,'Incorrect access to directory containing entry.',r.shown);return null}
    var L=starMatch(d,r.name,filter);
    if(!L.length){if(!quiet)bad(cmdName,'No '+what+' match the star name.',r.shown);return null}
    return L.map(function(n){return {n:n,d:d,shown:r.shown.slice(0,r.shown.lastIndexOf('>'))+'>'+namesOf(n)[0]}});
  }
  if(!r.n){if(!quiet)bad(cmdName,'Entry not found.',r.shown);return null}
  return [{n:r.n,d:d,shown:r.shown}];
}
function unlink(t){namesOf(t.n).forEach(function(x){delete t.d.kids[x]})}
cmd(['delete','dl'],function(a){
  var o=ctl('delete',a,{bf:'-brief,-bf',lg:'-long,-lg',force:'-force'}); /* -brief: no word of a segment that is not there (delete.pl1) */
  if(o.bad)return;
  if(!o.rest.length){err('delete: Usage: delete paths {-control_args}');return}
  o.rest.forEach(function(p){
    P.queue(function(){
      var T=targets('delete',p,function(n){return n.type==='f'},'segments',o.bf);
      if(!T)return;
      T.forEach(function(t){
        if(t.n.type==='d'){bad('delete',t.shown+' is a directory. Use delete_dir.');return}
        if(t.n.mbx){bad('delete',t.shown+' is a mailbox. Use delete_mailbox.');return}
        if(!can(t.d,'m')||t.n.prot){bad('delete','Incorrect access to directory containing entry.',t.shown);return}
        function gone(){unlink(t);if(o.lg)out('Deleted file '+t.shown.replace(/^.*[<>]/,''));M.changed()} /* delete.pl1: ioa_ "Deleted ^a ^a", thing and the entry name (AG92: "Deleted file <path>") */
        if(t.n.safety&&!o.force){P.queue(function(){query('delete: '+t.shown+' is protected by safety switch. Do you want to delete it?',function(y,l){quitHere(l);if(y)gone()})});return} /* as MR12.8's delete asks */
        gone();
      });
      M.changed();
    });
  });
});
cmd(['delete_dir','dd'],function(a){
  var o=ctl('delete_dir',a,{force:'-force'});
  if(o.bad)return;
  if(!o.rest.length){err('delete_dir: Usage: delete_dir paths {-force}');return}
  o.rest.forEach(function(p){
    P.queue(function(){
      var T=targets('delete_dir',p,function(n){return n.type==='d'},'directories');
      if(!T)return;
      T.forEach(function(t){
        P.queue(function(){
          if(t.n.type!=='d'){bad('delete_dir','Entry is not a directory.',t.shown);return}
          if(!can(t.d,'m')||t.n.prot){bad('delete_dir','Incorrect access to directory containing entry.',t.shown);return}
          if(P.inUse(P.pathOf(t.n))&&P.st.cwd.indexOf(P.pathOf(t.n))===0){bad('delete_dir','Attempt to delete working directory.',t.shown);return}
          if(o.force){unlink(t);M.changed();return}
          query('delete_dir: Do you want to delete the '+(kidsOf(t.n).length?'':'empty ')+'directory '+t.shown+' ?',function(y,l){quitHere(l);if(y){unlink(t);M.changed()}});
        });
      });
    });
  });
});

/* ---------- rename, add_name, delete_name, copy, move ---------- */
function equalName(src,pat){ /* = takes the component of the old name in its place, == the whole old name */
  if(pat==='==')return src;
  var S1=src.split('.');
  return pat.split('.').map(function(c,i){return c==='='?(S1[i]||''):c==='=='?S1.slice(i).join('.'):c}).join('.');
}
function nameOk(cmdName,x){
  if(!x||x.length>32){bad(cmdName,x?'Entry name too long.':'Null entry name.',x);return false}
  if(/[<>*?]/.test(x)){bad(cmdName,'Invalid character in entry name.',x);return false}
  return true;
}
cmd(['rename','rn'],function(a){
  if(a.length<2||a.length%2){err('rename: Usage: rename path1 name1 {... pathN nameN}');return}
  for(var i=0;i<a.length;i+=2)(function(p,nn){
    P.queue(function(){
      var r=path(p);
      if(r.err){bad('rename',r.err,r.shown);return}
      if(!r.n){bad('rename','Entry not found.',r.shown);return}
      var d=node(r.dir),to=equalName(r.name,nn);
      if(!nameOk('rename',to))return;
      if(!can(d,'m')||r.n.prot){bad('rename','Incorrect access to directory containing entry.',r.shown);return}
      if(to===r.name)return;
      function go(){
        var N=namesOf(r.n),k=N.indexOf(r.name);
        N[k]=to;delete d.kids[r.name];d.kids[to]=r.n;if(k===0)r.n.name=to;r.n.names=N;M.changed();
      }
      var ex=P.has(d.kids,to)?d.kids[to]:null;
      if(ex===r.n){bad('rename','Name already on entry.',to+' on '+mp(join(r.dir,r.name))+'.');return} /* as MR12.8 says it */
      if(ex){
        var where=r.shown.slice(0,r.shown.lastIndexOf('>'))+'>'+to;
        if(namesOf(ex).length>1||ex.type==='d'){bad('rename','Name duplication.',where);return}
        query('rename: Name duplication. Do you want to delete the old segment '+where+'?',function(y,l){quitHere(l);if(y){namesOf(ex).forEach(function(x){delete d.kids[x]});go()}});
        return;
      }
      go();
    });
  })(a[i],a[i+1]);
});
cmd(['add_name','an'],function(a){
  if(a.length<2){err('add_name: Usage: add_name path names');return}
  var r=path(a[0]);
  if(r.err){bad('add_name',r.err,r.shown);return}
  if(!r.n){bad('add_name','Entry not found.',r.shown);return}
  var d=node(r.dir);
  if(!can(d,'m')||r.n.prot){bad('add_name','Incorrect access to directory containing entry.',r.shown);return}
  a.slice(1).forEach(function(x){
    x=equalName(r.name,x);
    if(!nameOk('add_name',x))return;
    if(P.has(d.kids,x)){if(d.kids[x]!==r.n)bad('add_name','Name duplication.',r.shown.slice(0,r.shown.lastIndexOf('>'))+'>'+x);return}
    d.kids[x]=r.n;r.n.names=namesOf(r.n).concat([x]);
  });
  M.changed();
});
cmd(['delete_name','dn'],function(a){
  if(!a.length){err('delete_name: Usage: delete_name paths');return}
  a.forEach(function(p){
    var r=path(p);
    if(r.err){bad('delete_name',r.err,r.shown);return}
    if(!r.n){bad('delete_name','Entry not found.',r.shown);return}
    var d=node(r.dir),N=namesOf(r.n);
    if(!can(d,'m')||r.n.prot){bad('delete_name','Incorrect access to directory containing entry.',r.shown);return}
    if(N.length<2){bad('delete_name','The operation would leave no names on entry.',r.shown);return}
    delete d.kids[r.name];N.splice(N.indexOf(r.name),1);r.n.names=N;r.n.name=N[0];
  });
  M.changed();
});
function copyOne(cmdName,src,dstSpec,move){
  P.queue(function(){
    var r=path(src);
    if(r.err){bad(cmdName,r.err,r.shown);return}
    var sd=node(r.dir);
    if(!can(sd,'s')){bad(cmdName,'Incorrect access to directory containing entry.',r.shown);return} /* s on the source directory, for both (AG92-03, copy and move) */
    if(!r.n){bad(cmdName,'Entry not found.',r.shown);return}
    if(r.n.type==='d'){bad(cmdName,'This operation is not allowed for a directory.',r.shown);return}
    if(r.n.mbx||!can(r.n,'r')){bad(cmdName,'Incorrect access on entry.',r.shown);return}
    if(move&&(!can(sd,'m')||r.n.prot)){bad(cmdName,'Incorrect access to directory containing entry.',r.shown);return} /* the old one must be deletable too */
    var spec=dstSpec||'==',t=path(spec);
    if(t.err){bad(cmdName,t.err,t.shown);return}
    var to=equalName(r.name,t.name),abs=join(t.dir,to),shown=t.shown.slice(0,t.shown.lastIndexOf('>'))+'>'+to,ex=node(abs);
    if(ex===r.n){bad(cmdName,'The two pathnames refer to the same segment.',shown);return}
    function go(){
      var res=M.write(abs,r.n.bin?[]:P.text(r.n));
      if(res!==true){bad(cmdName,res,shown);return}
      var n=node(abs);if(r.n.bin){n.bin=true;n.recs=r.n.recs}
      if(move){namesOf(r.n).forEach(function(x){delete sd.kids[x]});M.changed()}
      charge(2);
    }
    if(ex){
      if(ex.type==='d'){bad(cmdName,'Name duplication.',shown);return}
      query(cmdName+': Name duplication. Do you want to delete the old segment '+shown+'?',function(y,l){quitHere(l);if(y)go()});
      return;
    }
    go();
  });
}
cmd(['copy','cp'],function(a){
  if(!a.length){err('copy: Usage: copy path1 {equal_name1 ... pathN {equal_nameN}}');return}
  for(var i=0;i<a.length;i+=2)copyOne('copy',a[i],a[i+1]);
});
cmd(['move','mv'],function(a){
  if(!a.length){err('move: Usage: move path1 {equal_name1 ... pathN {equal_nameN}}');return}
  for(var i=0;i<a.length;i+=2)copyOne('move',a[i],a[i+1],true);
});
function hidden(r){return !r.root&&!can(node(r.dir),'s')&&!modes(r.n)} /* no s on the directory and no access to the entry: nothing about it shows */
cmd(['status','st'],function(a){
  var r=a[0]?path(a[0]):{n:node(P.st.cwd),dir:dirOf(P.st.cwd)};
  if(r.err){bad('status',r.err,r.shown);return}
  var n=r.n;
  if(a[0]&&hidden(r)){bad('status','Incorrect access to directory containing entry.',r.shown);return}
  if(!n){bad('status','Entry not found.',r.shown);return}
  var L=[''];
  namesOf(n).forEach(function(x,i){L.push(i?'          '+x:'names:    '+x)});
  function f(k,v){L.push((k+':').padEnd(20)+v)}
  f('type',n.type==='d'?'directory':'segment');
  f('date used',dt(P.now()));
  f('date modified',dt(n.date||P.systemDate));
  f('branch modified',dt(n.date||P.systemDate));
  if(n.type==='f'){f('bit count',n.bin?recs(n)*36864:chars(P.text(n))*9);f('records used',n.mbx?0:recs(n))}
  f('mode',modes(n)||'null');
  L.push('');
  say(L);
});

/* ---------- access control lists ---------- */
function aclOf(n){
  if(n.acl)return n.acl;
  var me=(n.owner&&n.owner!==S.person?n.owner+'.*':S.person+'.'+S.project)+'.*';
  return n.type==='d'?[['sma',me],['sma','*.SysDaemon.*']]:[['rw',me],['rw','*.SysDaemon.*']];
}
function aclSort(A){ /* the order Multics keeps: a named person first, then a named project, then the tag */
  function k(e){var p=e[1].split('.');return (p[0]==='*'?4:0)+(p[1]==='*'?2:0)+(p[2]==='*'?1:0)}
  return A.map(function(e,i){return [e,i]}).sort(function(x,y){return k(x[0])-k(y[0])||x[1]-y[1]}).map(function(x){return x[0]});
}
function fullName(s){var p=String(s).split('.');while(p.length<3)p.push('*');return p.slice(0,3).join('.')}
function okMode(m,dir){return m!==''&&(dir?/^(s?m?a?|null|n)$/:/^(r?e?w?|null|n)$/).test(m)}
cmd(['list_acl','la'],function(a){
  var r=a[0]?path(a[0]):{n:node(P.st.cwd),shown:mp(P.st.cwd),abs:P.st.cwd};
  if(r.err){bad('list_acl',r.err,r.shown);return}
  if(!r.n){bad('list_acl','Entry not found.',r.shown);return}
  if(a[0]&&!can(node(r.dir),'s')){bad('list_acl','Incorrect access to directory containing entry.',r.shown);return}
  var who=a.slice(1).map(fullName),L=aclOf(r.n).filter(function(e){return !who.length||who.indexOf(e[1])>=0});
  if(who.length&&!L.length){who.forEach(function(w){bad('list_acl','User name not on access control list for branch.',w)});return}
  var R=[];
  L.forEach(function(e){R.push((e[0]==='null'?'null':e[0]).padEnd(6)+e[1])});
  R.push('');
  say(R);
});
cmd(['set_acl','sa'],function(a){
  if(a.length<2){err('set_acl: Usage: set_acl path mode1 {User_id1 ... modeN User_idN}');return}
  var r=path(a[0]);
  if(r.err){bad('set_acl',r.err,r.shown);return}
  if(!r.n){bad('set_acl','Entry not found.',r.shown);return}
  if(!can(node(r.dir),'m')){bad('set_acl','Incorrect access to directory containing entry.',r.shown);return}
  var A=aclOf(r.n).map(function(e){return e.slice()});
  for(var i=1;i<a.length;i+=2){
    var m=a[i],w=fullName(a[i+1]||S.person+'.'+S.project+'.*');
    if(m==='n')m='null';
    if(!okMode(m,r.n.type==='d')){bad('set_acl','Invalid mode specified for ACL.',a[i]);return}
    var ex=A.filter(function(e){return e[1]===w})[0];
    if(ex)ex[0]=m;else A.push([m,w]);
  }
  r.n.acl=aclSort(A);M.changed();
});
cmd(['delete_acl','da'],function(a){
  var r=path(a[0]||'');
  if(a[0]&&r.err){bad('delete_acl',r.err,r.shown);return}
  var n=a[0]?r.n:node(P.st.cwd);
  if(!n){bad('delete_acl','Entry not found.',r.shown);return}
  if(!can(node(r.dir),'m')){bad('delete_acl','Incorrect access to directory containing entry.',r.shown);return}
  var who=a.length>1?a.slice(1).map(fullName):[S.person+'.'+S.project+'.*'];
  n.acl=aclOf(n).filter(function(e){return who.indexOf(e[1])<0});
  M.changed();
});

/* ---------- who ---------- */
var BOOTED=null;
function others(){
  var L=[['IO','SysDaemon',0],['Backup','SysDaemon',0],['Kowalski','Physics',1],['Ortega','Library',1],['Feldman','Accounting',1],['Nakamura','Chem',1],['Brennan','SysAdmin',1]];
  var o=owner();
  if(o!==GUEST.person&&o!==repair())L.push([o,'SysAdmin',1]);
  return L;
}
function whoAll(){return others().concat(S.on?[[S.person,S.project,1,true]]:[])}
cmd(['who'],function(a){
  var o=ctl('who',a,{lg:'-long,-lg',bf:'-brief,-bf',nm:'-name,-nm',pj:'-project,-pj'});
  if(o.bad)return;
  var U=whoAll();
  var sel=o.rest.length?U.filter(function(u){return o.rest.some(function(x){var p=x.split('.');return (!p[0]||p[0]==='*'||p[0]===u[0])&&(!p[1]||p[1]==='*'||p[1]===u[1])})}):U;
  if(o.rest.length&&!sel.length){out('who: User not logged in.'+' '+o.rest.join(' '));return}
  var key=a.filter(function(x){return /^-(name|nm|project|pj)$/.test(x)}).pop(),k=!key?-1:/^-(name|nm)$/.test(key)?0:1; /* sorted by login time, or by the last of -name and -project, -project then by name (who.pl1) */
  function on(u){return u[3]?S.login:u[2]?new Date(S.login.getTime()-(U.indexOf(u)*37+13)*6e4):new Date(BOOTED.getTime()+(U.indexOf(u)+2)*6e4)} /* each user's own login time, whatever the order: the daemons' at boot */
  function cmp(x,y){return x<y?-1:x>y?1:0}
  sel=sel.slice().sort(function(x,y){return k<0?on(x)-on(y):cmp(x[k],y[k])||k===1&&cmp(x[0],y[0])||on(x)-on(y)});
  var R=[];
  if(o.lg){
    R=whoHead(true).concat(['    Login at      TTY  Load   User ID','']);
    sel.forEach(function(u){var t=on(u);R.push(mdy(t)+'  '+hhmm(t)+'  none  '+(u[2]?'1.0':'0.0')+'   '+u[0]+'.'+u[1])}); /* date_time_'s 0050.2 (AG92-03A's example); who.pl1 took hh:mm from date_time_$format only in 06/84 */
    R.push('');
  }else{
    if(!o.rest.length&&!o.bf)R=whoHead(false);
    sel.forEach(function(u){R.push(u[0]+'.'+u[1])});
    R.push('');
  }
  say(R);
});
function whoHead(long){ /* the header who prints, and how_many_users alone (who.pl1, which is both) */
  var U=whoAll(),inter=U.filter(function(u){return u[2]}).length;
  if(long)return ['','Multics '+VERSION+'; '+site(),'Load = '+load()+' out of 125.0 units; users = '+U.length+', '+inter+' interactive, '+(U.length-inter)+' daemons.',
    'Absentee users = 0 background; Max background absentee users = 3','System up since '+dt(BOOTED),'Last shutdown was at '+dt(new Date(BOOTED.getTime()-(41*60+7)*6e4)),''];
  return ['','Multics '+VERSION+', load '+load()+'/125.0; '+U.length+' users, '+inter+' interactive, '+(U.length-inter)+' daemons.','Absentee users 0/3'];
}
cmd(['how_many_users','hmu'],function(a){ /* the header alone, or a count for each Person, .Project or Person.Project: "Smith = 1 + 0*", the * the absentee ones (AG92-03A, who.pl1) */
  var o=ctl('how_many_users',a,{lg:'-long,-lg',bf:'-brief,-bf',as:'-absentee,-as'});
  if(o.bad)return;
  if(o.as&&!o.rest.length){say(o.lg?['','Absentee users = 0 background; Max background absentee users = 3','']:['','Absentee users 0/3','']);return}
  var R=o.bf?[]:whoHead(o.lg);
  o.rest.forEach(function(x){
    var k=x.indexOf('.'),nm=k<0?x:x.slice(0,k),pj=k<0?'':x.slice(k+1);
    var n=whoAll().filter(function(u){return (!nm||u[0]===nm)&&(!pj||u[1]===pj)}).length;
    R.push((nm?nm:'')+(pj?'.'+pj:'')+' = '+n+' + 0*');
  });
  if(R.length)say(R);
});
function site(){return P.st.site||P.profile.host}
cmd(['print_motd','pmotd'],function(){ /* only what this user has not seen: here, once a visit */
  if(S.motdSeen[S.person])return;
  S.motdSeen[S.person]=true;say(M.motd());
});
M.motd=function(){return P.profile.welcome0||[]};

/* ---------- active functions, also usable as commands that print their value ---------- */
function afn(names,f,asCmd){
  names.forEach(function(n){AF[n]=f});
  if(asCmd!==false)cmd(names,function(a){
    var v;
    try{v=f(a)}catch(e){if(e instanceof CPErr){err(e.msg);return}throw e}
    out(v);
  });
}
function bool(b){return b?'true':'false'}
afn(['working_dir','wd'],function(){if(noWd())throw new CPErr('working_dir: No working directory set for this process.');return mp(P.st.cwd)});
afn(['home_dir','hd'],function(){return mp(S.home)});
afn(['process_dir','pd'],function(){return '>process_dir_dir>!BbHkWqLzXgM'});
afn(['date'],function(){return mdy(P.now())});
afn(['time'],function(){return hm(P.now())});
afn(['date_time'],function(){return dt(P.now())});
afn(['day_name'],function(){return DAYN[P.now().getDay()]});
afn(['month_name'],function(){return MONTHS[P.now().getMonth()]});
afn(['year'],function(){return String(P.now().getFullYear())});
afn(['user'],function(a){
  if(!a.length)throw new CPErr('user: Expected argument missing.'); /* the key is required: user.pl1 reports error_table_$noarg */
  var k=a[0],d=S.login;
  var V={name:S.person,project:S.project,login_date:mdy(d),login_time:hm(d),term_type:'ASCII',term_id:'none',
    process_type:'interactive',anonymous:'false',absentee:'false',brief_bit:'false',preemption_time:hhmm(new Date(d.getTime()+36e5))};
  if(!P.has(V,k))throw new CPErr('user: Invalid keyword: '+k); /* user.pl1: "Invalid keyword: ^a" */
  return V[k];
});
afn(['string'],function(a){return a.join(' ')});
afn(['equal'],function(a){if(a.length!==2)throw new CPErr('equal: Usage: [equal string1 string2]');return bool(a[0]===a[1])},false);
afn(['not'],function(a){return bool(a[0]!=='true')},false);
afn(['and'],function(a){return bool(a.every(function(x){return x==='true'}))},false);
afn(['or'],function(a){return bool(a.some(function(x){return x==='true'}))},false);
afn(['have_mail'],function(){return bool(haveMail())},false);
cmd(['have_mail'],function(){out(haveMail()?'You have mail.':'No mail.')});
afn(['exists'],function(a){
  var r=path(a[1]||'');
  if(r.err||!r.n||!r.root&&!can(node(r.dir),'s'))return 'false'; /* MR12.8: without s on the directory, nothing is found there */
  var k=a[0];
  return bool(k==='entry'||k==='branch'||(k==='segment'&&r.n.type==='f')||(k==='directory'&&r.n.type==='d'));
},false);
afn(['path'],function(a){var r=path(a[0]||'');if(r.err)throw new CPErr('path: '+r.err+' '+r.shown);return r.n?mp(P.pathOf(r.n)):r.shown},false);
afn(['directory'],function(a){var r=path(a[0]||'');return r.err?'':mp(r.dir)},false);
afn(['entry'],function(a){var r=path(a[0]||'');return r.err?'':r.name},false);
afn(['plus'],function(a){return String(a.reduce(function(s,x){return s+(+x||0)},0))},false);
afn(['upper_case'],function(a){return a.join(' ').toUpperCase()},false);
afn(['lower_case'],function(a){return a.join(' ').toLowerCase()},false);
afn(['length'],function(a){return String(a.join(' ').length)},false);

cmd(['where','wh'],function(a){ /* where the search rules find a segment: a name this process has found in a library stays
  there, then the working directory, then the libraries (MR12.8: where list, with a list in the working directory, gives it) */
  if(!a.length){err('where: Usage: where names');return}
  var R=S.refs||{};
  a.forEach(function(x){
    var hit=['/system_library_standard','/system_library_1','/system_library_unbundled','/system_library_tools'].map(function(d){var n=node(d);return n&&P.has(n.kids,x)?n.kids[x]:null}).filter(Boolean)[0];
    if(R[x]!=='lib'&&x.indexOf('>')<0){var w=node(M.join(P.st.cwd,x));if(w&&w.type==='f'){out(mp(P.pathOf(w)));return}}
    if(!hit||hit.bin&&!can(hit,'e')){bad('where','Segment not found.',x);return}
    out(mp(P.pathOf(hit)));
  });
});
cmd(['terminate_refname','tmr'],function(a){ /* the name no longer bound in this process: the search rules look for it again */
  if(!a.length){err('terminate_refname: Usage: terminate_refname names');return}
  var R=S.refs||(S.refs={});
  a.forEach(function(x){if(!P.has(R,x)){bad('terminate_refname','The name was not found.',x);return}delete R[x]});
});

/* ---------- get_quota: the records a directory may hold and those it holds (AG92-03A; the layouts are MR12.8's) ---------- */
function quotaOf(abs){ /* [quota, used]: the home directory has its quota; a directory under it is charged to it, with none of its own */
  var n=node(abs),u=0;
  if(abs===S.home)return [QUOTA,used()];
  (function walk(x){kidsOf(x).forEach(function(k){if(k.type==='d')walk(k);else if(!k.mbx)u+=recs(k)})})(n);
  if(inHome(abs))return [0,u];
  var Q={'/user_dir_dir':50000,'/user_dir_dir/Guest':10000,'/user_dir_dir/SysAdmin':3000,'/user_dir_dir/SysDaemon':3000,'/system_library_standard':9000,'/system_library_1':2000,'/system_library_unbundled':6000,'/system_library_tools':2000,'/documentation':1500};
  return [P.has(Q,abs)?Q[abs]:0,abs==='/'?u+1200:u];
}
cmd(['get_quota','gq'],function(a){
  var o=ctl('get_quota',a,{lg:'-long,-lg'});
  if(o.bad)return;
  var ps=o.rest.length?o.rest:['-wd'],R=[];
  ps.forEach(function(p){
    var abs,shown;
    if(p==='-wd'||p==='-working_directory'){abs=P.st.cwd;shown=mp(abs)}
    else{
      var r=path(p);
      if(r.err){bad('get_quota',r.err,r.shown);return}
      if(!r.n&&!r.root){bad('get_quota','Entry not found.',r.shown);return}
      abs=r.root?'/':r.abs;shown=r.shown;
      if(node(abs).type!=='d'){bad('get_quota','Entry is not a directory.',r.shown);return}
    }
    var q=quotaOf(abs);
    if(o.lg){ /* the long form: the volume, and for a directory with a quota of its own the time-record product */
      var top=q[0]?q:quotaOf(S.home);
      R.push('','quota for:   '+shown,'','quota:                     '+q[0]+' pages'+(q[0]?'':' (space is charged to superior directory)'),'used:                      '+q[1]+' pages',
        'remaining:                 '+Math.max(0,top[0]-top[1])+' pages','sons volume:               root');
      if(q[0]){var trp=q[1]*41.3+q[1]*(P.now()-BOOTED)/864e5;R.push('time-record-product:       '+trp.toFixed(3)+' record-days','trp last updated:          '+dt(P.now()),'trp price at current rate: $'+(trp/60).toFixed(2),'')}
    }else if(ps.length===1)R.push('quota = '+q[0]+'; used = '+q[1]);
    else R.push(String(q[0]).padStart(6)+String(q[1]).padStart(10)+'              '+(shown.slice(shown.lastIndexOf('>')+1)||'>')+'  (root)'); /* the entry name as it was typed */
  });
  if(!o.lg&&ps.length>1&&R.length)R=['',' quota      used              directory name',''].concat(R); /* more than one: a table */
  if(R.length)say(R);
});

/* ---------- check_info_segs: the info segments changed since it was last asked (AG92-03A) ---------- */
var CIS=null; /* the time it last looked, kept (as MR8 kept it in Person_id.profile) for the process */
cmd(['check_info_segs','cis'],function(a){
  var o=ctl('check_info_segs',a,{dt:'-date=,-dt=',lg:'-long,-lg',bf:'-brief,-bf',nud:'-no_update,-nud',pn:'-pathname=,-pn='});
  if(o.bad)return;
  var since=CIS;
  if(o.dt!==undefined){var d=new Date(o.dt);if(isNaN(d)){bad('check_info_segs','Invalid date/time.',o.dt);return}since=d}
  if(since===null){ /* the first time: it notes the time and lists nothing */
    CIS=P.now();
    out('check_info_segs: Initializing date stored in profile on which info segments were last checked.'); /* MR12.8's words, "profile" for its "default value segment" */
    return;
  }
  var L=kidsOf(node('/documentation/info_segments')).filter(function(n){return (n.date||P.systemDate)>=since});
  if(!o.nud&&o.dt===undefined)CIS=P.now();
  if(!L.length){if(!o.bf)out('No changed info segments.');return}
  if(!o.bf)say(L.map(function(n){var p='>documentation>info_segments>'+namesOf(n)[0];return o.lg?dt(n.date||P.systemDate)+' '+p:p}));
});

/* ---------- last_message: the text of the last message send_message brought (AG92-03A) ---------- */
var LASTMSG=null;
function lastMsg(cmdName){
  if(!LASTMSG)throw new CPErr(cmdName+': No last message.'); /* MR12.8's words */
  return LASTMSG;
}
afn(['last_message','lm'],function(){return lastMsg('last_message').text});
afn(['last_message_sender','lms'],function(){return lastMsg('last_message_sender').from});
afn(['last_message_time','lmt'],function(){return dt(lastMsg('last_message_time').date)});

/* ---------- resource_usage: this month's charges (the layout is resource_usage.pl1's, unchanged since 1973) ---------- */
cmd(['resource_usage','ru'],function(a){
  if(a.length>1){err('resource_usage: Too many arguments. This command only takes one argument.');return}
  var x=a[0],mode=x===undefined?3:/^-(long|lg)$/.test(x)?2:/^-(brief|bf)$/.test(x)?1:/^-(tt|totals|total)$/.test(x)?0:-1;
  if(mode<0){err('resource_usage: Specified control argument is not implemented by this command. "'+x+'"');return}
  var n=P.now(),first=new Date(n.getFullYear(),n.getMonth(),1),before=0.37+(n.getDate()-1)*0.11,now=S.used+S.cpu,month=(before+0.05+now*0.07).toFixed(2);
  function $(v,w){return String(v).padStart(w||9)}
  var R=[''];
  if(mode===0){say(['','Month-to-Date: $'+$(month)+'; Limit: $'+$('open')+'; Total: $'+$((+month+14.82).toFixed(2))+';','']);return}
  R.push(S.person+'.'+S.project+'  Report from '+dt(first).slice(0,16)+' to '+dt(S.login).slice(0,16));
  R.push('Month-To-Date: $'+$(month)+';  Limit: $'+$('open')+';');
  R.push('','Interactive Usage: $'+$(month,8)+';  '+String(n.getDate()+1).padStart(2)+' logins,  0 crashes.');
  if(mode!==1){
    if(mode===2){R.push('    shift  $charge    $limit        vcpu    connect    terminal i/o  memory/kmu');R.push('     1    '+$(month,8)+'      open'+'   '+$((now+412).toFixed(1))+'  '+$((n-first)/36e5*0.04|0)+':00'+'     '+$((now*14.2).toFixed(1),11)+' '+$((now*3.1).toFixed(1),11))}
    else{R.push('    shift  $charge    $limit');R.push('     1    '+$(month,8)+'      open')}
  }
  R.push('','Absentee Usage:    none;','','IO Daemon Usage:   none;');
  if(mode===2)R.push('','Device Usage:   none;');
  R.push('');
  say(R);
});

/* ---------- dprint: a segment queued for the line printer (AG92-03A; the messages are dprint.pl1's) ---------- */
var DPQ=2; /* requests already in printer queue 3 */
cmd(['dprint','dp'],function(a){
  var o=ctl('dprint',a,{bf:'-brief,-bf',cp:'-copy=,-cp=',dl:'-delete,-dl',q:'-queue=,-q=',he:'-header=,-he=',ds:'-destination=,-ds=',rqt:'-request_type=,-rqt=',
    nt:'-notify,-nt',in:'-indent=,-in=',ll:'-line_length=,-ll=',pl:'-page_length=,-pl=',nep:'-no_endpage,-nep',sg:'-single,-sg',tc:'-truncate,-tc',lbl:'-label=,-lbl=',nlbl:'-no_label,-nlbl'});
  if(o.bad)return;
  var q=o.q===undefined?3:+o.q;
  if(!(q>=1&&q<=4)){err('dprint: Invalid queue number '+o.q);return}
  if(o.rqt!==undefined&&o.rqt!=='printer'){err('dprint: Unknown request type.  '+o.rqt);return}
  if(!o.rest.length){
    out((q===3?DPQ:0)+' request'+((q===3?DPQ:0)===1?'':'s')+' in printer queue '+q);return;
  }
  var done=0;
  o.rest.forEach(function(p){
    var r=path(p);
    if(r.err){bad('dprint',r.err,r.shown);return}
    var full=r.n?mp(P.pathOf(r.n)):mp(r.abs);
    if(!r.n){bad('dprint','Entry not found.',full);return}
    if(r.n.type==='d'){bad('dprint','This operation is not allowed for a directory.',full);return}
    if(r.n.bin){err('dprint: '+full+' is an object segment.');return}
    if(!can(r.n,'r')){bad('dprint','Incorrect access on entry.',full);return}
    done++;
    if(o.dl&&can(node(r.dir),'m')){namesOf(r.n).forEach(function(x){delete node(r.dir).kids[x]});M.changed()}
  });
  if(!done){out('Request not submitted.');return}
  if(!o.bf)out(done+' request'+(done===1?'':'s')+' signalled, '+(q===3?DPQ:0)+' already in printer queue '+q);
  if(q===3)DPQ+=done;
});

/* ---------- the compilers, in lang.js: pl1 and fortran make an object segment, which runs when its name is typed ---------- */
cmd(['pl1'],function(a){later('lang.js',function(){M.pl1(a)})});
cmd(['fortran','ft'],function(a){later('lang.js',function(){M.fortran(a)})});
cmd(['runoff','rf'],function(a){later('runoff.js',function(){M.runoff(a)})});

/* ---------- do: a command line with &1 ... &9, &f, &n, &q, &r and && put in (AG92-03A) ---------- */
var DO={long:false,go:true}; /* the modes stay for the process */
function doExpand(cs,args){ /* the expanded line, or throws CPErr */
  var o='',q=0;
  for(var i=0;i<cs.length;i++){
    var c=cs.charAt(i);
    if(c==='"'){o+=c;q=q?0:1;continue} /* in quotes or not: the level the &q and &r double for */
    if(c!=='&'){o+=c;continue}
    var m=cs.slice(i+1).match(/^(&|n|!|[qr]?f?[1-9])/);
    if(!m)throw new CPErr('do: Invalid parameter designator. '+cs.slice(i,i+2));
    var k=m[1];i+=k.length;
    if(k==='&'){o+='&';continue}
    if(k==='n'){o+=String(args.length);continue}
    if(k==='!'){o+='!BbHkWqLzXgMdo';continue}
    var n=+k.slice(-1),f=k.indexOf('f')>=0,kind=k.charAt(0),L=f?args.slice(n-1):args[n-1]!==undefined?[args[n-1]]:[];
    var dbl=Math.pow(2,q);
    o+=L.map(function(x){
      if(kind==='q')return x.replace(/"/g,'"'.repeat(dbl));
      if(kind==='r')return '"'.repeat(dbl)+x.replace(/"/g,'"'.repeat(dbl*2))+'"'.repeat(dbl);
      return x;
    }).join(' ');
  }
  return o;
}
AF['do']=function(a){if(!a.length)throw new CPErr('do: Expected argument missing.');return doExpand(a[0],a.slice(1))};
cmd(['do'],function(a){
  if(!a.length||a[0].charAt(0)==='-'&&a.every(function(x){return /^-(long|lg|brief|bf|nogo|go|absentee|interactive)$/.test(x)})){ /* only control arguments: they set the modes */
    a.forEach(function(x){if(x==='-long'||x==='-lg')DO.long=true;else if(x==='-brief'||x==='-bf')DO.long=false;else if(x==='-nogo')DO.go=false;else if(x==='-go')DO.go=true});
    return;
  }
  if(a[0].charAt(0)==='-'){bad('do','Specified control argument is not implemented by this command.',a.filter(function(x){return x.charAt(0)==='-'&&!/^-(long|lg|brief|bf|nogo|go|absentee|interactive)$/.test(x)})[0]);return}
  var x;
  try{x=doExpand(a[0],a.slice(1))}catch(e){if(e instanceof CPErr){err(e.msg);return}throw e}
  if(DO.long)err(x);
  if(DO.go)nestedLine(x);
});

/* ---------- calc: a calculator, with + - * / **, sin cos tan atan abs ln log, and variables (AG92-03A). The value's
   layout, the list and the messages are as MR12.8's calc gives them; the seven figures are MR8's float bin(27) ---------- */
var CALCV={pi:3.14159265,e:2.7182818}; /* the variables are the process's: they stay from one calc to the next */
function calcNum(x){ /* float bin(27): about seven figures, as ioa_'s ^f prints them */
  if(!isFinite(x))return x>0?'1.701412E+38':x<0?'-1.701412E+38':'0';
  if(x===0)return '0';
  var a=Math.abs(x);
  if(a>=1e7||a<1e-2){var m=x.toExponential(6).split('e'),mm=m[0].replace(/\.?0+$/,''),ex=+m[1];return mm+'E'+(ex<0?'-':'+')+Math.abs(ex)}
  return String(+x.toPrecision(7));
}
function calcEval(s){ /* the value, or throws a message */
  var i=0;
  function sp(){while(s.charAt(i)===' '||s.charAt(i)==='\t')i++}
  function prim(){
    sp();var c=s.charAt(i),m;
    if(c==='+'||c==='-'){i++;var v=power();return c==='-'?-v:v}
    if(c==='('){i++;var v1=sum();sp();if(s.charAt(i)!==')')throw 'Too few )\'s';i++;return v1}
    if((m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/))){i+=m[0].length;return +m[0]}
    if((m=s.slice(i).match(/^[A-Za-z_]+/))){
      var n=m[0];i+=n.length;sp();
      var F={sin:Math.sin,cos:Math.cos,tan:Math.tan,atan:Math.atan,abs:Math.abs,ln:Math.log,log:Math.log10};
      if(P.has(F,n)&&s.charAt(i)==='('){i++;var a=sum();sp();if(s.charAt(i)!==')')throw 'Too few )\'s';i++;return F[n](a)}
      if(!P.has(CALCV,n))CALCV[n]=0; /* a variable never set is 0, and is listed from then on */
      return CALCV[n];
    }
    throw 'Missing operator';
  }
  function power(){var v=prim();sp();while(s.substr(i,2)==='**'){i+=2;v=Math.pow(v,prim());sp()}return v} /* left to right: 2**3**4 is (2**3)**4 */
  function prod(){var v=power();sp();for(;;){var c=s.charAt(i);if(c==='*'&&s.charAt(i+1)!=='*'||c==='/'){i++;var r=power();v=c==='*'?v*r:v/r;sp()}else return v}}
  function sum(){var v=prod();sp();for(;;){var c=s.charAt(i);if(c==='+'||c==='-'){i++;var r=prod();v=c==='+'?v+r:v-r;sp()}else return v}}
  var v=sum();sp();
  if(i<s.length)throw s.charAt(i)===')'?'Too many )\'s':'Missing operator';
  if(!isFinite(v))throw 'Divide by zero';
  return v;
}
function calcLine(l){ /* one line of calculator mode */
  var t=l.trim(),m;
  if(!t)return;
  if(t==='list'){say([''].concat(Object.keys(CALCV).reverse().map(function(k){return k.padEnd(9)+'=  '+calcNum(CALCV[k])})).concat(['']));return} /* the newest first */
  try{
    if((m=t.match(/^([A-Za-z_]+)\s*=(.*)$/))){
      if(m[1].length>8)throw 'variable name too long';
      CALCV[m[1]]=calcEval(m[2]);return;
    }
    say(['=   '+calcNum(calcEval(t)),'']);
  }catch(e){if(typeof e==='string'){out(e);return}throw e}
}
AF.calc=function(a){
  if(!a.length)throw new CPErr('calc: Expected argument missing.');
  try{return calcNum(calcEval(a.join(' ')))}catch(e){if(typeof e==='string')throw new CPErr('calc: '+e);throw e}
};
cmd(['calc'],function(a){
  if(a.length){try{say(['=   '+calcNum(calcEval(a.join(' '))),''])}catch(e){if(typeof e==='string'){err(e);return}throw e}return}
  (function more(){
    P.ask('',function(l){
      if(l===null||l===P.INT){quitHere(l);return}
      if(l.trim()==='q')return;
      charge();calcLine(l);more();
    },true);
  })();
});

/* ---------- general_ready: a ready message made from keywords, once or (-set) after every command line (AG92-03A) ---------- */
var GR={fmt:null,inc:{cpu:0,pf:0,at:0}};
function grBuild(a,cmdName){ /* [parts] from the format arguments, or null after saying why */
  var F=[],pre='r';
  for(var i=0;i<a.length;i++){
    var x=a[i],m,dig=/^[1-9]$/.test(a[i+1]||'')?+a[i+1]:null;
    if(x==='-string'||x==='-str'){if(i+1>=a.length){bad(cmdName,'Expected argument missing.','Following '+x+'.');return null}pre=a[++i];continue}
    if(/^-(inc|total)_(vcpu|mem_units|cost)$/.test(x)){if(dig!==null)i++;F.push({k:x.slice(1),d:dig});continue}
    if(/^-(inc|total)_pf$/.test(x)||/^-(level|date|date_time|day|day_name|hour|minute|month|time|tm|year|zone)$/.test(x)){F.push({k:x.slice(1)});continue}
    if(/^-(set|revert|reset)$/.test(x)){F.push({op:x.slice(1)});continue}
    if(x==='-call'){if(i+1>=a.length){bad(cmdName,'Expected argument missing.','Following '+x+'.');return null}F.push({op:'call',v:a[++i]});continue}
    if(x.charAt(0)==='-'){bad(cmdName,'Specified control argument is not implemented by this command.',x);return null}
    F.push({lit:x});
  }
  return {pre:pre,F:F.filter(function(f){return !f.op}),ops:F.filter(function(f){return f.op})};
}
function grLine(g){ /* the message: values after a space, -minute -day -year without one; ^x in a literal is a space */
  var n=P.now(),tot=S.used+S.cpu,inc=tot-GR.inc.cpu,s=g.pre;
  g.F.forEach(function(f){
    if(f.lit!==undefined){s+=f.lit.replace(/\^x/g,' ').replace(/\^\//g,'\n');return}
    var k=f.k.replace(/^tm$/,'time'),d=f.d,v;
    switch(k){
      case 'inc_vcpu':v=' '+inc.toFixed(d||3);break;
      case 'total_vcpu':v=' '+tot.toFixed(d||3);break;
      case 'inc_mem_units':v=' '+(inc*3).toFixed(d||3);break;
      case 'total_mem_units':v=' '+(tot*3).toFixed(d||3);break;
      case 'inc_cost':v=' $'+(inc*0.07).toFixed(d||2);break;
      case 'total_cost':v=' $'+(tot*0.07+0.05).toFixed(d||2);break;
      case 'inc_pf':v=' 0+'+S.pf;break;
      case 'total_pf':v=' 0+'+(S.pf+GR.inc.pf);break;
      case 'level':v=S.level>1?' level '+S.level+',8':'';break;
      case 'date':v=' '+mdy(n);break;
      case 'date_time':v=' '+dt(n);break;
      case 'day':v=P.p2(n.getDate());break;
      case 'day_name':v=' '+DAYS[n.getDay()];break;
      case 'hour':v=' '+P.p2(n.getHours());break;
      case 'minute':v=P.p2(n.getMinutes());break;
      case 'month':v=' '+P.p2(n.getMonth()+1);break;
      case 'time':v=' '+hhmm(n);break;
      case 'year':v=P.p2(n.getFullYear()%100);break;
      case 'zone':v=' '+zone();break;
    }
    s+=v;
  });
  GR.inc.cpu=tot;
  return s;
}
cmd(['general_ready','gr'],function(a){
  var g=grBuild(a,'general_ready');
  if(!g)return;
  var op={};g.ops.forEach(function(o){op[o.op]=o.v===undefined?true:o.v});
  if(op.set&&op.revert){err('general_ready: -set and -revert are mutually exclusive.');return}
  if(op.reset){GR.inc.cpu=S.used+S.cpu;if(!g.F.length&&!op.set&&!op.revert)return}
  if(op.set){GR.fmt=g;GR.call=op.call||null;return}
  if(op.revert){GR.fmt=null;GR.call=null;if(!g.F.length&&g.pre==='r')return}
  out(grLine(g));
});
AF.general_ready=AF.gr=function(a){var g=grBuild(a,'general_ready');if(!g)throw new CPErr('');return grLine(g)};

/* ---------- memo: a notebook of reminders, each with the time it matures (AG92-03A; the layouts are memo.pl1's) ---------- */
var MEMO={L:[]}; /* {n, text, t (a Date, or null: invisible), alarm, call, repeat} */
function memoTime(d){ /* Tue 11/04/80 12:00:00 */
  return DAYS[d.getDay()]+' '+mdy(d)+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds());
}
function memoDate(s){ /* a time as convert_date_to_binary_ takes it, near enough: mm/dd/yy, hhmm, or both */
  var m,n=P.now(),d=new Date(n.getTime());
  if((m=String(s).match(/^(\d\d?)\/(\d\d?)(?:\/(\d\d|\d{4}))?(?:\s+(\d\d)(\d\d)(?:\.\d)?)?$/))){
    var y=m[3]?+m[3]:n.getFullYear();if(y<100)y+=1900;
    d=new Date(y,+m[1]-1,+m[2],m[4]?+m[4]:0,m[5]?+m[5]:0,0);
  }else if((m=String(s).match(/^(\d\d)(\d\d)(?:\.\d)?$/)))d.setHours(+m[1],+m[2],0,0);
  else if(s==='now')return d;
  else if(s==='tomorrow'){d.setDate(d.getDate()+1);d.setHours(0,0,0,0)}
  else return null;
  return d;
}
function memoSave(){
  var abs=S.home+'/'+S.person+'.memo';
  if(M.write(abs,MEMO.L.map(function(m){return JSON.stringify({n:m.n,x:m.text,t:m.t?m.t.getTime():null,a:m.alarm,c:m.call,r:m.repeat})}))!==true)return false;
  var n=node(abs);n.bin=true;n.recs=1;M.changed();
  return true;
}
function memoSeg(){ /* the memo segment, Person_id.memo in the home directory, made the first time it is needed; the memos are kept in it */
  var abs=S.home+'/'+S.person+'.memo',n=node(abs);
  MEMO.L=[];
  if(n){
    P.text(n).forEach(function(l){try{var m=JSON.parse(l);if(m&&typeof m.n==='number'&&typeof m.x==='string')MEMO.L.push({n:m.n,text:m.x,t:m.t==null?null:new Date(+m.t),alarm:!!m.a,call:!!m.c,repeat:m.r?String(m.r):null})}catch(e){}});
    return true;
  }
  if(!memoSave())return false;
  out('memo: Creating '+mp(S.home)+'>'+S.person+'.memo.');
  return true;
}
cmd(['memo'],function(a){
  var act=null,o={},words=[],i=0;
  if(a[0]&&/^-(list|ls|print|pr|delete|dl|off|on|brief|bf)$/.test(a[0])){act=a[0].replace(/^-(ls|pr|dl|bf)$/,function(x,y){return {ls:'-list',pr:'-print',dl:'-delete',bf:'-brief'}[y]}).slice(1);i=1}
  for(;i<a.length;i++){
    var x=a[i];
    if(x==='-date'||x==='-dt'||x==='-time'||x==='-tm'||x==='-repeat'||x==='-rp'){
      if(i+1>=a.length){bad('memo','Expected argument missing.','Following '+x+'.');return}
      var v=a[++i];
      if(/^-r/.test(x)){o.repeat=v;continue}
      var d=memoDate(v);
      if(!d){bad('memo','Invalid date/time.',v);return}
      if(/^-d/.test(x))d.setHours(0,0,0,0);
      o.t=d;continue;
    }
    if(x==='-alarm'||x==='-al'){o.alarm=true;continue}
    if(x==='-call'){o.call=true;continue}
    if(x==='-invisible'||x==='-iv'){o.iv=true;continue}
    if(x==='-match'){o.match=a.slice(i+1);break}
    if(x.charAt(0)==='-'){bad('memo','Specified control argument is not implemented by this command.',x);return}
    if(act&&/^\d+$/.test(x)){(o.nums=o.nums||[]).push(+x);continue}
    words.push(x);
  }
  if(!memoSeg())return;
  var now=P.now();
  if(!act&&words.length){ /* set a memo */
    var text=words.join(' ');
    if(text.length>132){err('memo: Memo text is longer than 132 characters.');return}
    var n=1;while(MEMO.L.some(function(m){return m.n===n}))n++;
    MEMO.L.push({n:n,text:text,t:o.iv?null:(o.t||now),alarm:!!o.alarm,call:!!o.call,repeat:o.repeat||null});
    MEMO.L.sort(function(x,y){return x.n-y.n});
    memoSave();return;
  }
  if(act==='off'||act==='on')return;
  function picked(){ /* the memos the optional arguments select */
    return MEMO.L.filter(function(m){
      if(o.nums&&o.nums.indexOf(m.n)<0)return false;
      if(o.t&&(!m.t||m.t>o.t))return false;
      if(o.alarm&&!m.alarm||o.call&&!m.call)return false;
      if(o.match&&!o.match.every(function(s){return m.text.indexOf(s)>=0}))return false;
      return true;
    });
  }
  if(!act||act==='brief'){ /* the mature ones, printed, or (-call) run */
    var due=MEMO.L.filter(function(m){return m.t&&m.t<=now});
    if(!due.length){if(act!=='brief')err('No memos.');return}
    due.forEach(function(m){
      if(m.call)nestedLine(m.text);else out(String(m.n).padStart(3)+')  '+m.text);
      if(m.alarm)MEMO.L.splice(MEMO.L.indexOf(m),1);
    });
    memoSave();return;
  }
  var P1=picked();
  if(!P1.length){err('No memos selected.');return}
  if(act==='print'){P1.forEach(function(m){out(String(m.n).padStart(3)+')  '+m.text)});return}
  if(act==='list'){
    say(P1.map(function(m){
      var f=[];if(m.call)f.push('call');if(m.alarm)f.push('alarm');if(m.repeat)f.push('"'+m.repeat+'"');
      return String(m.n).padStart(3)+') '+(m.t?memoTime(m.t):' ---- Invisible ---- ')+'  '+m.text+(f.length?'  ('+f.join(', ')+')':'');
    }));
    return;
  }
  if(act==='delete'){P1.forEach(function(m){MEMO.L.splice(MEMO.L.indexOf(m),1)});memoSave()}
});

/* ---------- abbrev: a command processor spliced in before the usual one; lines starting with a period are its requests,
   the rest have their abbreviations expanded once (AG92-03A; the messages are abbrev.pl1's) ---------- */
var AB={on:false,L:{},order:[],rem:false,last:null,path:null};
var AB_BREAK=/[\s"$'`.;|()<>\[\]{}]/;
function abPath(){return AB.path||mp(S.home)+'>'+S.person+'.profile'}
function abProfile(){ /* the profile segment in the home directory, made the first time; it holds the abbreviations */
  var abs=S.home+'/'+S.person+'.profile';
  if(node(abs))return;
  abSave();
  out('abbrev: Profile '+abPath()+' created.');
}
function abSave(){
  var abs=S.home+'/'+S.person+'.profile';
  if(M.write(abs,AB.order.map(function(k){return (AB.L[k].b?'b':'-')+'\t'+k+'\t'+AB.L[k].v}))!==true)return;
  var n=node(abs);n.bin=true;n.recs=1;M.changed();
}
function abLoad(){ /* what an earlier visit left in the profile */
  var n=node(S.home+'/'+S.person+'.profile');
  AB.L={};AB.order=[];
  if(n)P.text(n).forEach(function(l){var p=String(l).split('\t');if(p.length>=3&&p[1]&&p[1].length<=8){AB.L[p[1]]={b:p[0]==='b',v:p.slice(2).join('\t')};AB.order.push(p[1])}});
}
function abExpand(s){ /* each word of eight characters or fewer between break characters, outside quotes, that is an abbreviation */
  var o='',i=0,q=false,start=true; /* start: no word yet on this command (the line's start, or after a semicolon) */
  while(i<s.length){
    var c=s.charAt(i);
    if(c==='"'){q=!q;o+=c;i++;start=false;continue}
    if(q||AB_BREAK.test(c)){o+=c;if(c===';'&&!q)start=true;i++;continue}
    var j=i;while(j<s.length&&!AB_BREAK.test(s.charAt(j))&&s.charAt(j)!=='"')j++;
    var w=s.slice(i,j),a=w.length<=8&&P.has(AB.L,w)?AB.L[w]:null;
    o+=a&&(!a.b||start)?a.v:w;
    start=false;i=j;
  }
  return o;
}
function abList(names,bol){
  var L=(names.length?names:AB.order.slice().sort()).filter(function(k){
    if(!P.has(AB.L,k)){if(names.length)err('abbrev: "'+k+'" is not defined.');return false}
    return true;
  });
  if(!names.length&&!L.length){err('abbrev: No abbreviations defined.');return}
  say(L.map(function(k){var a=AB.L[k];return (a.b?'b':' ')+' '+k.padEnd(9)+a.v}));
}
function abRequest(t){ /* a request line: returns a line for the command processor, or null */
  var m=t.match(/^\.(\S*)\s?(.*)$/),r=m[1],rest=m[2];
  if(r===''){return rest} /* ". line": passed on as it is */
  if(r!=='q')abProfile(); /* the profile is made when a request first needs it */
  if(/^(a|ab|af|abf)$/.test(r)){
    var w=rest.match(/^(\S+)\s?(.*)$/);
    if(!w){err('abbrev:  Usage:  .'+r+' name expansion');return null}
    var nm=w[1],v=w[2],b=r.indexOf('b')>=0,force=r.indexOf('f')>=0;
    if(nm.length>8){err('abbrev: Maximum length of an abbreviation name is 8 characters. "'+nm+'"');return null}
    if(AB_BREAK.test(nm)||nm.indexOf('"')>=0){err('abbrev: Abbreviation names may not contain break characters. "'+nm+'"');return null}
    function set(){if(!P.has(AB.L,nm))AB.order.push(nm);AB.L[nm]={v:v,b:b};abSave()}
    if(P.has(AB.L,nm)&&!force){
      var o=AB.L[nm];
      query('abbrev: Abbreviation is already defined as:\n   '+(o.b?'b':' ')+' '+nm.padEnd(7)+o.v+'\nDo you wish to redefine it?',function(y,l){quitHere(l);if(y)set()});
      return null;
    }
    set();return null;
  }
  if(r==='d'){
    var D=rest.split(/\s+/).filter(Boolean);
    if(!D.length){err('abbrev:  Usage:  .d STRs');return null}
    D.forEach(function(k){if(!P.has(AB.L,k)){err('abbrev: "'+k+'" is not defined.');return}delete AB.L[k];AB.order.splice(AB.order.indexOf(k),1)});
    abSave();
    return null;
  }
  if(r==='l'){abList(rest.split(/\s+/).filter(Boolean));return null}
  if(r==='la'){var F=rest.split(/\s+/).filter(Boolean);abList(F.length?AB.order.filter(function(k){return F.some(function(x){return k.indexOf(x)===0})}).sort():[]);return null}
  if(r==='q'){AB.on=false;return null}
  if(r==='r'){AB.rem=true;return null}
  if(r==='f'){AB.rem=false;AB.last=null;return null}
  if(r==='p'){out(abPath());return null}
  if(r==='s'){
    if(rest){out(abExpand(rest));return null}
    if(!AB.rem)err('abbrev: Remember mode is not enabled.');else if(AB.last===null)err('abbrev: Nothing has been remembered yet.');else out(AB.last);
    return null;
  }
  if(r==='u'){var r1=path(/\.profile$/.test(rest)?rest:rest+'.profile');if(!rest||r1.err){bad('abbrev',r1.err||'Expected argument missing.',r1.shown||'');return null}AB.path=r1.shown;return null}
  err('abbrev: Request not recognized. ".'+r+'"');
  return null;
}
M.abbrev=function(s){ /* a typed line through abbrev: what the command processor gets, or null */
  if(!AB.on)return s;
  var t=s.replace(/^\s+/,'');
  if(t.charAt(0)==='.')return abRequest(t);
  var x=abExpand(s);
  if(AB.rem)AB.last=x;
  return x;
};
cmd(['abbrev','ab'],function(a){
  if(a.length){err('abbrev: Specified control argument is not implemented by this command. "'+a[0]+'"');return}
  if(!AB.on)abLoad();AB.on=true;
});

/* ---------- edm: the simple context editor. The text is the lines above the current line, the current line (or none:
   "No line."), and the lines below it; the requests and their messages are edm.pl1's (AG92-03A lists them) ---------- */
var EDM_ON=false;
function edmStart(a){
  if(EDM_ON){err('edm: This command cannot be called recursively.');return}
  var B=[],cur=null,A=[],eof=false,brief=false,changed=false,last='',name=a[0]||null,abs=null,shown=null;
  if(name!==null){
    var r=path(name);
    if(r.err){bad('edm',r.err,r.shown);return}
    abs=r.abs;shown=r.shown;
    if(r.n){
      if(r.n.type==='d'){bad('edm','This operation is not allowed for a directory.',r.shown);return}
      if(!can(r.n,'r')){bad('edm','Incorrect access on entry.',r.shown);return}
      A=r.n.bin?garble(r.n,12):P.text(r.n).slice();
    }
  }
  EDM_ON=true;
  function show(){out(cur===null?'No line.':cur)}
  function put(){if(cur!==null){B.push(cur);cur=null}}
  function get(){if(A.length){cur=A.shift();eof=false}else{cur=null;eof=true}}
  function E(m){this.m=m}
  function input(then){ /* lines go in after the current one, until a line that is a period alone */
    out('Input.');
    (function more(){
      P.ask('',function(l){
        if(l===null||l===P.INT){quitHere(l);EDM_ON=false;return}
        l=edit(String(l));
        if(l==='.'){out('Edit.');then();return}
        put();cur=l;changed=true;eof=false;more();
      },true);
    })();
  }
  function write(p,upper){
    var to=abs,sh=shown;
    if(p){var r=path(p);if(r.err)throw new E('edm: '+r.err+' '+r.shown);to=r.abs;sh=r.shown}
    if(!to)throw new E('edm: No segment name given in '+(upper?'upwrite':'w')+' request.');
    var L=upper?B.slice():B.concat(cur===null?[]:[cur]).concat(A),res=M.write(to,L);
    if(res!==true)throw new E('edm: '+res+' '+mp(to));
    if(upper)B=[];else changed=false;
  }
  function req(l){ /* one request; true to leave */
    if(l==='')return false;
    var c=l.charAt(0),rest=l.slice(1),m,n=1,arg;
    function only(){if(l.length!==1)throw new E('edm: Text follows logical end of request, request ignored: '+l)}
    if(c==='E'){line(rest,true);P.queue(function(){out('Edit.')});return false}
    if(c==='w'){write(rest.trim());return false} /* all after the w is the pathname */
    if(/^qf$/.test(l))return true;
    if(/^merge(\s|$)/.test(l)){
      var mp1=l.slice(5).trim();
      if(!mp1)throw new E('edm: No default segment for merge request.');
      var r1=path(mp1);if(r1.err||!r1.n)throw new E('edm: '+(r1.err||'Segment not found.')+' '+(r1.shown||mp1));
      put();B=B.concat(P.text(r1.n));changed=true;return false;
    }
    if(/^upwrite(\s|$)/.test(l)){write(l.slice(7).trim(),true);changed=true;return false}
    if(l==='updelete'){B=[];changed=true;return false}
    if(/^move(\s|$)/.test(l)){
      var mm=l.match(/^move\s+(\d+)(?:\s+(\d+))?\s*$/);
      if(!mm)throw new E(l.trim()==='move'?'edm: Incomplete request: '+l:'edm: Text follows logical end of request, request ignored: '+l);
      var M1=+mm[1],N1=mm[2]?+mm[2]:1,all=B.concat(cur===null?[]:[cur]).concat(A),pos=B.length+(cur===null?0:1); /* the block goes after the current line */
      if(cur!==null&&M1<=pos&&M1+N1>pos)throw new E('edm: Text overlaps current line.');
      if(M1>all.length)throw new E('edm: Specified lines do not exist.');
      var blk=all.splice(M1-1,N1);if(M1-1<pos)pos-=blk.length;
      all.splice.apply(all,[pos,0].concat(blk));pos+=blk.length;
      B=all.slice(0,pos);A=all.slice(pos);cur=null;changed=true;return false;
    }
    /* the one-letter requests, with a count after some */
    if((m=rest.match(/^\s*(\d*)/))&&m[1])n=+m[1]||1;
    arg=rest.slice(m?m[0].length:0);
    switch(c){
      case 'i':put();cur=rest.replace(/^ /,'');changed=true;eof=false;return false;
      case 'r':cur=rest.replace(/^ /,'');changed=true;eof=false;return false;
      case 'v':only();brief=false;return false;
      case 'k':only();brief=true;return false;
      case '.':only();input(function(){loop()});return 'wait';
      case 'b':only();put();B=B.concat(A);A=[];eof=false;input(function(){loop()});return 'wait';
      case 't':only();put();A=B.concat(A);B=[];eof=false;return false;
      case '=':only();out(String(B.length+1));return false;
      case 'q':
        if(l!=='q')throw new E('edm: Text follows logical end of request, request ignored: '+l);
        if(!changed)return true;
        query('edm: Changes to text since last "w" request will be lost if you quit;\ndo you wish to quit?',function(y,x){
          if(x===P.INT){quitHere(x);EDM_ON=false;return}
          if(y){EDM_ON=false;return}
          out('Edit.');loop();
        });
        return 'wait';
      case ',':only();
        (function comment(){
          if(eof||cur===null&&!A.length){out('EOF');loop();return}
          if(cur===null){get();comment();return}
          P.ask(cur,function(x){
            if(x===null||x===P.INT){quitHere(x);EDM_ON=false;return}
            x=edit(String(x));
            if(x==='.'){out('Edit.');loop();return}
            if(x){cur+=x;changed=true}
            put();get();comment();
          },true);
        })();
        return 'wait';
    }
    if('pn-d'.indexOf(c)>=0&&arg.trim())throw new E('edm: Non-numeric characters in numeric argument: '+l);
    switch(c){
      case 'n':put();for(var k=1;k<n;k++){if(!A.length){eof=true;break}B.push(A.shift())}
        if(eof){cur=null;out('EOF');return false}
        get();if(eof){out('EOF');return false}if(!brief)show();return false;
      case 'p':
        if(n===1){if(eof){out('EOF');return false}show();return false}
        if(eof){out('EOF');return false}
        show();put();
        for(var k2=1;k2<n-1;k2++){if(!A.length)break;out(A[0]);B.push(A.shift())}
        get();if(eof){out('EOF');return false}show();return false;
      case '-':put();eof=false;
        var t=B.length-n;
        if(t<=0){A=B.concat(A);B=[];cur=null;if(!brief)show();return false}
        cur=B[t-1];A=B.slice(t).concat(A);B=B.slice(0,t-1);if(!brief)show();return false;
      case 'd':if(eof){out('EOF');return false}
        if(cur!==null){cur=null;changed=true}
        if(n>1){if(A.length<n-1){if(A.length)changed=true;A=[];eof=true;out('EOF');return false}A.splice(0,n-1);changed=true}
        return false;
      case 'l':case 'f':{
        var s=rest.replace(/^ /,'');
        if(s)last=s;else if(!last)throw new E('edm: Incomplete request: '+l);
        var hit=function(x){return c==='l'?x.indexOf(last)>=0:x.indexOf(last)===0},j=A.findIndex(hit);
        if(j>=0){put();B=B.concat(A.slice(0,j));A=A.slice(j);get()}
        else{j=B.findIndex(hit);if(j<0)throw new E('edm: Search failed.');put();A=B.slice(j).concat(A);B=B.slice(0,j);get()}
        if(!brief)show();return false;
      }
      case 'c':case 's':{
        var d=arg.charAt(0);
        if(!d)throw new E('edm: Incomplete request: '+l);
        var body=arg.slice(1),i1=body.indexOf(d);
        if(i1<0)throw new E('edm: Incomplete request: '+l);
        var from=body.slice(0,i1),r2=body.slice(i1+1),j1=r2.indexOf(d),to=j1<0?r2:r2.slice(0,j1);
        if(j1>=0&&j1!==r2.length-1)throw new E('edm: Text follows logical end of request, request ignored: '+l);
        var hitAny=false;
        for(var q=n;;q--){
          if(cur!==null){
            var nw=from===''?to+cur:cur.split(from).join(to);
            if(from===''||cur.indexOf(from)>=0){
              if(nw.length>152)throw new E('edm: Change would result in too long a line. Max length is 152. Request ignored:\n '+l);
              cur=nw;changed=true;hitAny=true;if(!brief)show();
            }
          }
          if(q<=1)break;
          put();get();if(eof){out('EOF');return false}
        }
        if(!hitAny)throw new E('edm: Substitution failed.');
        return false;
      }
    }
    throw new E('edm: Not a request: '+l);
  }
  function loop(){
    P.ask('',function(l){
      if(l===null||l===P.INT){quitHere(l);EDM_ON=false;return}
      l=edit(String(l));
      var r;
      try{r=req(l)}catch(e){if(e instanceof E){err(e.m);loop();return}EDM_ON=false;throw e}
      if(r===true){EDM_ON=false;return}
      if(r!=='wait')loop();
    },true);
  }
  if(name!==null&&!node(abs)){out('Segment not found.');input(loop);return}
  if(name===null){input(loop);return}
  out('Edit.');loop();
}
cmd(['edm'],function(a){edmStart(a)});

/* ---------- programs whose code loads the first time one of them runs: emacs.js, calendar.js, runoff.js, lang.js ---------- */
function later(file,then){
  var ok;
  P.queue(function(){return P.load(file).then(function(x){ok=x})});
  P.queue(function(){if(ok)then();else err('Error:  Segment fault condition by '+file.replace(/\.js$/,'')+'.')});
}
M.later=later;
cmd(['emacs'],function(a){later('emacsdoc.js',function(){});later('emacs.js',function(){M.emacs(a)})});
cmd(['calendar'],function(a){later('calendar.js',function(){M.calendar(a)})});

/* a new process starts without what the old one kept in its static storage: abbrev, general_ready's message, do's modes, calc's variables, the terminal type Emacs was told */
function procReset(){S.refs={};S.emacsTtp=null;AB.on=false;AB.rem=false;AB.last=null;AB.path=null;GR.fmt=null;DO.long=false;DO.go=true;CALCV={pi:3.14159265,e:2.7182818};EDM_ON=false}

/* ---------- command levels: QUIT leaves one behind; release and start take it away ---------- */
cmd(['release','rl'],function(a){
  if(S.level<2){err('release: There are no suspended invocations of the command processor.');return}
  S.level=a.indexOf('-all')>=0||a.indexOf('-a')>=0?1:S.level-1;
  M.drop();
});
cmd(['start','sr'],function(){
  if(S.level<2){err('start: There is no suspended computation to be restarted.');return}
  S.level--;
  M.resume();
});
cmd(['program_interrupt','pi'],function(){if(S.level<2){err('program_interrupt: There is no suspended invocation of a subsystem that supports the use of this command.');return}S.level--});
cmd(['ready_off','rdf'],function(){S.ready=false});
cmd(['ready_on','rdn'],function(){S.ready=true});
cmd(['ready','rdy'],function(){out(readyLine());settle()});
cmd(['new_proc'],function(){
  S.level=1;P.st.cwd=S.home;M.drop();EC.run++;EC.depth=0; /* and any exec_com that ran it stops */
  procReset();
  out('');
  startUp('new_proc');
});

/* ---------- exec_com ---------- */
var EC={depth:0,run:0,steps:0}; /* exec_coms inside one another; run changes when the stack overflows and they all stop */
function stackFull(){ /* MR12.8 runs out of stack 64 exec_coms down; the message is MR8's (CH26-00, 3-20) */
  if(EC.depth<64)return false;
  EC.depth=0;EC.run++;S.level++;
  say(['','Error:  storage condition by directory_commands_$get_wdir_|6773','(>system_library_standard>bound_fscom1_)',
    'Attempt to reference beyond end of stack. Stack has been extended.','system handler for error returns to command level']);
  return true;
}
function nestedLine(x){ /* a command line that do or memo -call makes: one more on the stack, as an exec_com is */
  if(stackFull())return;
  EC.depth++;line(x,true);
  P.queue(function(){if(EC.depth>0)EC.depth--});
}
function ecRun(p,args,first){ /* one exec_com: its lines, &-statements, and the commands in it */
  if(stackFull())return;
  var r=path(/\.ec$/.test(p)?p:p+'.ec');
  if(r.err){bad('exec_com',r.err,r.shown);return}
  if(!r.n){bad('exec_com','Entry not found.',r.shown);return}
  if(r.n.type==='d'||!can(r.n,'r')){bad('exec_com','Incorrect access on entry.',r.shown);return}
  var L=P.text(r.n),echo=true,lastIf=true,ecname=r.name.replace(/\.ec$/,''),ecdir=mp(r.dir);
  function subst(s){
    return s.replace(/&(\d+|n|ec_name|ec_dir|f\d+|q\d+)/g,function(m,k){
      if(k==='n')return String(args.length);
      if(k==='ec_name')return ecname;
      if(k==='ec_dir')return ecdir;
      if(/^f\d/.test(k))return args.slice(+k.slice(1)-1).join(' ');
      if(/^q\d/.test(k))return quote(args[+k.slice(1)-1]||'');
      return args[+k-1]||'';
    });
  }
  function label(n){for(var i=0;i<L.length;i++){var m=L[i].match(/^&label\s+(\S+)/);if(m&&m[1]===n)return i+1}return -1}
  function cond(s){ /* the value of &if [...] */
    try{return words(s).w.join(' ')==='true'}
    catch(e){if(e instanceof CPErr){err(e.msg);return false}throw e}
  }
  function stmt(t,i){ /* returns the next line to run, or -1 to stop */
    var m;
    if(/^&command_line\s+off/.test(t)){echo=false;return i+1}
    if(/^&command_line\s+on/.test(t)){echo=true;return i+1}
    if(/^&(quit|return)\b/.test(t))return -1;
    if((m=t.match(/^&print\s?(.*)$/))){out(m[1]);return i+1}
    if(/^&label\b/.test(t))return i+1;
    if((m=t.match(/^&goto\s+(\S+)/))){var j=label(m[1]);if(j<0){err('exec_com: Label not found. '+m[1]);return -1}return j}
    if((m=t.match(/^&if\s+(.*?)(?:\s*&then\s*(.*?))?(?:\s*&else\s*(.*))?$/))){
      var c=cond(m[1]),then=m[2],els=m[3];lastIf=c;
      if(then===undefined&&/^&then\b/.test(L[i+1]||'')){then=L[i+1].replace(/^&then\s*/,'');i++;if(/^&else\b/.test(L[i+1]||'')){els=L[i+1].replace(/^&else\s*/,'');i++}}
      var pick=c?then:els;
      if(pick&&/\S/.test(pick)){
        pick=pick.trim();
        if(pick.charAt(0)==='&')return stmt(pick,i);
        command(pick);
      }
      return i+1;
    }
    if((m=t.match(/^&(then|else)\s*(.*)$/))){ /* on a line of its own, after the &if */
      if((m[1]==='then')===lastIf&&m[2]){if(m[2].charAt(0)==='&')return stmt(m[2],i);command(m[2])}
      return i+1;
    }
    if(/^&attach|^&detach|^&input_line|^&ready/.test(t))return i+1;
    if(/^&\s/.test(t)||t==='&')return i+1; /* a comment */
    err('exec_com: Invalid & statement: '+t);return -1;
  }
  function command(t){if(echo)out(t);line(t,true)}
  var run=EC.run;EC.depth++;
  (function next(i){
    if(run!==EC.run)return;
    if(i<0||i>=L.length){EC.depth--;return}
    P.queue(function(){
      var t=subst(L[i]).replace(/^\s+/,'');
      var j;
      if(t.charAt(0)==='&')j=stmt(t,i);
      else{if(t)command(t);j=i+1}
      if(++EC.steps%64===0)P.pause(0); /* now and then let the keyboard in, so ^C can stop an &goto loop */
      P.queue(function(){next(j)});
    });
  })(0);
}
M.ecRun=ecRun;
cmd(['exec_com','ec'],function(a){
  if(!a.length){err('exec_com: Usage: exec_com path {args}');return}
  ecRun(a[0],a.slice(1));
});

/* ---------- messages: send_message, accept_messages, defer_messages ---------- */
function known(id){ /* a Person.Project who is on, or null */
  var p=String(id).split('.');
  return whoAll().filter(function(u){return u[0]===p[0]&&(!p[1]||p[1]===u[1])})[0]||null;
}
cmd(['send_message','sm'],function(a){
  if(!a.length){err('send_message: Usage: send_message Person_id.Project_id {message}');return}
  var to=a[0],u=to.indexOf('.')>0?known(to):null; /* a Person_id.Project_id: with no project there is no mailbox to find (MR12.8: "No mailbox for Operator.") */
  if(to.indexOf('.')<0){bad('send_message','No mailbox for '+to+'.');return}
  function deliver(text){
    if(!u){bad('send_message','User not logged in.',to);return false}
    if(!u[2]&&u[1]==='SysDaemon'){bad('send_message','Messages are not being accepted by',u[0]+'.'+u[1]);return false}
    if(u[3]){LASTMSG={text:text,from:uid().slice(0,-2),date:P.now()};if(S.accepting)S.msgs.push(text);else MAIL.extra.push({from:uid().slice(0,-2),date:P.now(),subject:'',body:[text],msg:true});}
    return true;
  }
  if(a.length>1){deliver(a.slice(1).join(' '));showMsgs();return}
  if(!u){bad('send_message','User not logged in.',to);return}
  out('Input:');
  (function more(){
    P.ask('',function(l){
      if(l===null||l===P.INT){quitHere(l);return}
      if(l.trim()==='.')return;
      deliver(l);showMsgs();more();
    },true);
  })();
});
function msgDT(d){return dt(d).replace(/\.\d /,' ').replace('  ',' ')} /* a message's time: 11/04/80 1200 mst Tue */
function showMsgs(){
  while(S.msgs.length){var m=S.msgs.shift();P.queue(function(){out('From '+uid().slice(0,-2)+' '+msgDT(P.now())+': '+m)})}
}
cmd(['accept_messages','am'],function(a){
  S.accepting=true;
  if(a.indexOf('-print')>=0||a.indexOf('-pr')>=0)showMsgs();
});
cmd(['defer_messages','dm'],function(){S.accepting=false});
cmd(['print_messages','pm'],function(){
  var L=MAIL.extra.filter(function(m){return m.msg});
  if(!L.length){out('You have no messages.');return}
  L.forEach(function(m){out('From '+m.from+' '+msgDT(m.date)+': '+m.body.join(' '));MAIL.extra.splice(MAIL.extra.indexOf(m),1)});
});

/* ---------- mail: print_mail, read_mail, send_mail, and the old mail command ---------- */
function shortDT(d){return mdy(d)+' '+hm(d)}
function longDate(d){return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()+' '+P.p2(d.getHours())+P.p2(d.getMinutes())+' '+zone()}
function msgHead(m,i){
  var n=m.body.length;
  return [' #'+(i+1)+' ('+n+' line'+(n===1?'':'s')+') '+shortDT(m.date)+'     Mailed by: '+m.from,' Date: '+longDate(m.date),' From: '+m.from].concat(m.subject?[' Subject: '+m.subject]:[]).concat(['']);
}
function showMsg(m,i){MAIL.read=true;say(msgHead(m,i).concat(m.body))}
function mailCount(L){return 'You have '+(L.length===1?'1 message.':L.length+' messages.')}
function printMail(cmdName){
  var L=messages().slice();
  if(!L.length){out('You have no mail.');return}
  out(mailCount(L));out('');
  (function step(i){
    if(i>=L.length)return;
    showMsg(L[i],i);
    (function ask(){
      P.ask(cmdName+': Delete #'+(i+1)+'?  ',function(l){
        if(l===null||l===P.INT){quitHere(l);return}
        var w=String(l).trim();
        if(w==='yes'||w==='y'){delMessage(L[i]);if(i+1<L.length)out('');step(i+1);return}
        if(w==='no'||w==='n'){if(i+1<L.length)out('');step(i+1);return}
        if(w==='reprint'){showMsg(L[i],i);ask();return}
        if(w==='quit'||w==='q')return;
        if(w==='abort'){MAIL.gone=false;return}
        out('Please answer yes, no, reprint, quit, or abort.');ask();
      },true);
    })();
  })(0);
}
cmd(['print_mail','prm'],function(){printMail('print_mail')});
cmd(['mail','ml'],function(a){
  if(a.length&&a.every(function(x){return x==='-brief'||x==='-bf'})){ /* mail -brief: how many messages, and nothing for none (mail.pl1) */
    var n=messages().length;
    if(n)out(n+' message'+(n===1?'':'s')+'.');
    return;
  }
  if(a.length){sendMail(a,'mail');return}
  printMail('mail');
});
var RDM_HELP=['Summary of read_mail requests:','  .                 identify read_mail','  ?                 print this list','  list, ls {SPECS}  summarize messages','  print, pr {SPECS} print messages',
  '  delete, dl {SPECS} delete messages','  retrieve, rt {SPECS} undelete messages','  next, n           print the next message','  previous          print the previous message','  quit, q           leave read_mail','  .. LINE            execute LINE as a command','',
  'SPECS: a message number, first, last, current, all, or N:M.'];
cmd(['read_mail','rdm'],function(a){
  var o=ctl('read_mail',a,{bf:'-brief,-bf',ls:'-list,-ls',pr:'-print,-pr',rq:'-request=,-rq=',quit:'-quit'});
  if(o.bad)return;
  var L=messages().slice(),del=[],cur=L.length?1:0,mbx=mp(S.home)+'>'+S.person+'.mbx';
  if(!L.length){out('You have no mail.');return}
  if(!o.bf)out(mailCount(L));
  function live(){return L.map(function(z,i){return i+1}).filter(function(n){return del.indexOf(n-1)<0})} /* the numbers of the messages not deleted */
  function specs(w){ /* message numbers, or null after saying why */
    if(!w.length)return cur&&del.indexOf(cur-1)<0?[cur]:null;
    var N=[],typed={}; /* a number past the last, or 0, named as it was typed */
    for(var k=0;k<w.length;k++){
      var x=w[k],m;
      if(x==='all'||x==='a')N=N.concat(live());
      else if(x==='first'||x==='f')N.push(live()[0]);
      else if(x==='last'||x==='l')N.push(live().pop());
      else if(x==='current'||x==='c')N.push(cur);
      else if((m=x.match(/^(\d+)(?::(\d+))?$/))){ /* past the last, one number is enough to say so */
        var lo=m[2]&&+m[2]>=1?Math.max(+m[1],1):+m[1],hi=Math.min(m[2]?+m[2]:lo,L.length+1); /* a range starts at 1 at the least */
        if(lo>L.length||lo<1){typed[lo]=m[1];N.push(lo)}else for(var n=lo;n<=hi;n++)N.push(n);
      }
      else{err('read_mail: Invalid message specifier. '+x);return null}
    }
    if(!N.length||N.indexOf(undefined)>=0){err('read_mail: There are no messages.');return null} /* first, last or all with every message deleted: emf_et_$no_messages */
    var badN=N.filter(function(n){return n<1||n>L.length||del.indexOf(n-1)>=0})[0];
    if(badN!==undefined){err('read_mail: Message '+(P.has(typed,badN)?typed[badN]:badN)+' '+(badN<1||badN>L.length?'does not exist.':'has been deleted.'));return null}
    return N;
  }
  function list(N){
    var R=[' Msg#  Lines    Date     Time      From                   Subject'];
    N.forEach(function(n){var m=L[n-1];R.push(String(n).padStart(4)+'   ('+m.body.length+')'.padEnd(4)+' '+shortDT(m.date)+'     '+m.from.padEnd(23)+(m.subject||'').slice(0,12))});
    say(R);
  }
  function print(N){N.forEach(function(n){cur=n;showMsg(L[n-1],n-1);out(' ----'+n+'----')})}
  function req(l){ /* one request line; true to leave */
    var parts=splitLine(l),leave=false;
    parts.forEach(function(p){
      if(leave)return;
      var w=p.trim().split(/\s+/).filter(Boolean),r0=w[0];
      if(!r0)return;
      if(/^\.\./.test(p.trim())){line(p.trim().slice(2));return}
      if(r0==='.'){out('read_mail 4.3:  Message #'+cur+' of '+L.length+', '+del.length+' deleted   '+mbx);return}
      if(r0==='?'||r0==='help'){say(RDM_HELP);return}
      if(r0==='quit'||r0==='q'){leave=true;return}
      var N;
      if(r0==='list'||r0==='ls'){N=specs(w.slice(1).length?w.slice(1):['all']);if(N)list(N);return}
      if(r0==='print'||r0==='pr'||r0==='p'){N=specs(w.slice(1));if(N)print(N);return}
      if(r0==='next'||r0==='n'){var nx=live().filter(function(n){return n>cur})[0];if(!nx){err('read_mail: No next message.');return}print([nx]);return}
      if(r0==='previous'){var pv=live().filter(function(n){return n<cur}).pop();if(!pv){err('read_mail: No previous message.');return}print([pv]);return}
      if(r0==='delete'||r0==='dl'||r0==='d'){N=specs(w.slice(1));if(N){N.forEach(function(n){if(del.indexOf(n-1)<0)del.push(n-1)});if(!live().length)out('All messages have been deleted.')}return}
      if(r0==='retrieve'||r0==='rt'){N=w.slice(1).length?w.slice(1).map(Number):del.map(function(i){return i+1});N.forEach(function(n){var k=del.indexOf(n-1);if(k>=0)del.splice(k,1)});return}
      if(r0==='execute'||r0==='e'){line(w.slice(1).join(' '));return}
      err('read_mail: Unrecognized request.  Type "?" for a list of requests. '+r0);
    });
    return leave;
  }
  function finish(){del.forEach(function(i){delMessage(L[i])})}
  if(o.ls)req('list');
  if(o.pr)req('print all');
  if(o.rq&&req(o.rq)){finish();return}
  if(o.quit){finish();return}
  (function loop(){
    P.ask('read_mail:  ',function(l){
      if(l===null||l===P.INT){quitHere(l);finish();return}
      P.queue(function(){if(req(l)){finish();return}P.queue(loop)});
    },true);
  })();
});
function sendMail(a,cmdName){
  var o=ctl(cmdName,a,{sj:'-subject=,-sj=',bf:'-brief,-bf'});
  if(o.bad)return;
  if(!o.rest.length){err(cmdName+': Usage: '+cmdName+' {addresses} {-control_args}');return}
  var to=o.rest.map(function(x){return x.indexOf('.')<0?x+'.'+S.project:x});
  var bad1=to.filter(function(x){var p=x.split('.');return !(p[0]===GUEST.person&&p[1]==='Guest'||known(x)||(p[0]===repair()||p[0]===owner())&&p[1]==='SysAdmin')})[0]; /* a mailbox is >udd>Project_id>Person_id>Person_id.mbx: the person on that project, no other */
  if(bad1){var p=bad1.split('.');bad(cmdName,'No mailbox for '+bad1+'.','>udd>'+p[1]+'>'+p[0]+'>'+p[0]+'.mbx');return}
  function body(subject){
    out('Message:');
    var B=[];
    (function more(){
      P.ask('',function(l){
        if(l===null||l===P.INT){quitHere(l);return}
        if(l.trim()==='.'||l.trim()==='\\f'){
          if(l.trim()==='\\f')out(cmdName+': The editor is not available on this terminal; sending as typed.');
          to.forEach(function(x){
            if(x===GUEST.person+'.Guest'&&S.person===GUEST.person)MAIL.extra.push({from:uid().slice(0,-2),date:P.now(),subject:subject,body:B.slice()});
            if(!o.bf)out('Mail delivered to '+x+'.');
          });
          return;
        }
        B.push(l);more();
      },true);
    })();
  }
  if(o.sj!==undefined){body(o.sj);return}
  P.ask('Subject:  ',function(l){if(l===null||l===P.INT){quitHere(l);return}body(String(l).trim())},true);
}
cmd(['send_mail','sdm'],function(a){sendMail(a,'send_mail')});

/* ---------- help and list_help: the info segments in >doc>info ----------
   help as the Multics Programmers' Manual, Commands and Active Functions (AG92-03, with Addendum A, Feb 1980) describes it,
   for the info segments of infosegs.js (read in the first time; M.info in info.js). An info told in paragraphs (@p there)
   is printed a group of paragraphs at a time, each followed by help's question (paged below); a short one is printed
   whole. help's control arguments are the manual's: -pathname, -entry_point, -header, -brief_header, -title, -brief,
   -control_arg, -all, -section, -search, -minlines and -maxlines. */
var HELP_RESPONSES=[' yes, y',' no, n',' quit, q',' rest {-scn}, r {-scn}',' top, t',' title {-top}',' section {STRs} {-top}, scn {STRs} {-top}',
  ' search {STRs} {-top}, srh {STRs} {-top}',' skip {-scn} {-rest} {-seen} {-ep}, s {-scn} {-rest} {-seen} {-ep}',' brief, bf',' control_arg STRs, ca STRs',
  ' entry_point {EP_NAME}, ep {EP_NAME}',' header, he',' ?',' .',' .. command_line']; /* "?": the responses AG92-03 lists, under the names it gives them */
function helpSecs(body){ /* a text in its sections: the lines up to each blank one */
  var S=[[]];body.forEach(function(l){if(l==='')S.push([]);else S[S.length-1].push(l)});return S.filter(function(s){return s.length});
}
function helpItems(s){return /^(Arguments|Control arguments|List of .*?)( \(.*\))?:$/.test(s[0])?s.slice(1).filter(function(l){return !/^ /.test(l)}):null}
function helpCa(body,strs){ /* control_arg: each item whose names contain one of the STRs, under its section's title; the names in lower case */
  var L=[];
  helpSecs(body).forEach(function(s){
    if(!helpItems(s))return;
    var M0=[];
    for(var k=1;k<s.length;k++)if(!/^ /.test(s[k])&&strs.some(function(x){return s[k].toLowerCase().indexOf(x)>=0})){
      M0.push(s[k]);for(var j=k+1;j<s.length&&/^ /.test(s[j]);j++)M0.push(s[j]);
    }
    if(M0.length)L=L.concat(L.length?['']:[],[s[0]],M0);
  });
  return L;
}
cmd(['help'],function(a){later('infosegs.js',function(){helpRun(a)})});
/* help's control arguments (AG92-03, help, "List of Control Arguments by Function"): {o, T}, or null after an error.
   -ca takes the arguments up to the next control argument, ignoring a minus sign on the first; -scn the same;
   -srh all the arguments after it. */
function helpArgs(a){
  var o={min:4,max:15},T=[],typed={},i,x;
  function miss(){bad('help','Expected argument missing.','Following '+x+'.');return null}
  function strs(){var L=[];while(i+1<a.length&&!/^-./.test(a[i+1]))L.push(a[++i]);return L}
  for(i=0;i<a.length;i++){
    x=a[i];
    if(!/^-./.test(x)){T.push({s:x});continue}
    switch(x){
      case '-pathname':case '-pn':if(i+1>=a.length)return miss();T.push({s:a[++i],pn:true});continue;
      case '-entry_point':case '-ep':o.ep=true;continue;
      case '-header':case '-he':typed.he=x;continue;
      case '-brief_header':case '-bfhe':typed.bfhe=x;continue;
      case '-title':typed.title=x;continue;
      case '-brief':case '-bf':typed.bf=x;continue;
      case '-all':case '-a':typed.all=x;continue;
      case '-control_arg':case '-ca':
        var C=i+1<a.length&&/^-./.test(a[i+1])?[a[++i].slice(1)]:[];
        C=C.concat(strs());if(!C.length)return miss();
        o.ca=(o.ca||[]).concat(C);typed.ca=x;continue;
      case '-section':case '-scn':o.scn=strs();if(!o.scn.length)return miss();continue;
      case '-search':case '-srh':o.srh=a.slice(i+1);i=a.length;if(!o.srh.length)return miss();continue;
      case '-minlines':case '-maxlines':
        if(i+1>=a.length)return miss();
        var v=a[++i];if(!/^\d+$/.test(v)){bad('help','Non-numeric digits in argument.',v);return null}
        o[x==='-minlines'?'min':'max']=+v;continue;
    }
    bad('help','Specified control argument is not accepted.',x);return null;
  }
  /* -header conflicts with every other information selection; -brief and -control_arg with -title and -all */
  var CONF=[['he',['bfhe','title','bf','ca','all']],['bf',['title','all']],['ca',['title','all']]];
  for(var c=0;c<CONF.length;c++)for(var k=0;k<CONF[c][1].length;k++)if(typed[CONF[c][0]]&&typed[CONF[c][1][k]]){
    bad('help','Inconsistent combination of control arguments.',typed[CONF[c][0]]+' '+typed[CONF[c][1][k]]);return null}
  ['he','bfhe','title','bf','all'].forEach(function(k){o[k]=!!typed[k]});
  if(o.scn)o.scn=o.scn.map(function(x){return x.toLowerCase()});
  if(o.srh)o.srh=o.srh.map(function(x){return x.toLowerCase()});
  return {o:o,T:T};
}
function helpRun(a){
  var A=helpArgs(a);if(!A)return;
  var o=A.o,T=A.T;
  if(!T.length)T=[{s:'help'}]; /* help alone prints help's own info (AG92-03: "information about the help command"); a system with only these infos does not have it */
  (function next(k){
    if(k>=T.length)return;
    var F=helpFind(T[k],o);
    (function each(j){if(j>=F.length){next(k+1);return}helpShow(F[j],o,function(){each(j+1)})})(0);
  })(0);
}
/* the infos an info name or -pathname names: a pathname (with > or <, or after -pathname) is the segment's, an entryname
   is looked for in >doc>info (the "info_segments" search list's >doc>iml_info is not on this system); the suffix info is
   assumed; star names match in alphabetical order; an entry point name after $ (or -entry_point) is refused with stars */
function helpFind(t,o){
  var s=t.s,ep=null,m=/^([^$]*)\$(.*)$/.exec(s),star,d,dshown,name,want,L;
  if(m){s=m[1];ep=m[2]}
  star=isStar(s);
  if(star&&(ep!==null||o.ep)){bad('help','Star convention is not allowed.',t.s);return []}
  want=/\.info$/.test(s)?s:s+'.info';
  if(t.pn||/[<>]/.test(s)){
    var r=path(want);if(r.err){bad('help',r.err,r.shown);return []}
    d=node(r.dir);name=r.name;dshown=r.shown.slice(0,r.shown.lastIndexOf('>'));
    if(!can(d,'s')){bad('help','Incorrect access to directory containing entry.',r.shown);return []}
  }else{d=node('/documentation/info_segments');name=want;dshown='>doc>info'}
  if(star){
    var re=starRe(name);
    L=d?starMatch(d,name,function(n){return n.type==='f'}).map(function(n){return {n:n,name:namesOf(n).filter(function(x){return re.test(x)})[0]}}):[];
    L.sort(function(x,y){return x.name<y.name?-1:x.name>y.name?1:0});
  }else L=d&&P.has(d.kids,name)?[{n:d.kids[name],name:name}]:[];
  if(!L.length||ep!==null){err('help: Entry not found.  '+t.s);return []} /* no info here describes a subroutine, so none has entry points */
  return L.map(function(x){return helpInfo(x.n,x.name,dshown,star)}).filter(Boolean);
}
function helpInfo(n,name,dshown,star){ /* {I, e: the name it is shown by, Pg: its paragraphs, star} */
  var shown=dshown+'>'+name,base=name.replace(/\.info$/,'');
  if(n.type==='d'){bad('help','This operation is not allowed for a directory.',shown);return null}
  if(!can(n,'r')){bad('help','Incorrect access on entry.',shown);return null}
  var I=M.info(base);
  if(I&&node('/documentation/info_segments/'+base+'.info')===n) /* one of >doc>info's own */
    return {I:I,e:I.names.indexOf(base)>=0?base:I.names[0],Pg:I.paras||helpParas(I.pages[0].slice(3),1),star:star};
  var T=n.bin?[]:P.text(n); /* any other segment, told in paragraphs as AG92-03 describes an info segment */
  I={dir:dshown,names:[base],total:T.length,q:[],brief:null,whole:true,pages:[['',shown+'   ('+T.length+' line'+(T.length===1?'':'s')+' in info)',''].concat(T)]};
  I.paras=helpParas(T,2);
  var sy=I.paras.filter(function(p){return /^syntax\b/i.test(p.sec)})[0];
  if(sy)I.brief=['',T[0]||'',''].concat(sy.lines.filter(function(l,i){return l||i}));
  return {I:I,e:base,Pg:I.paras,star:star};
}
/* an info's lines in paragraphs: a new one after gap blank lines (AG92-03: "separated from one another by two blank lines";
   the MR12.8 text of these infos has one), and a paragraph whose first line is a title and a colon begins a section */
function helpParas(L,gap){
  var Pg=[],blank=0,sec='';
  L.forEach(function(l){
    if(l.trim()===''){blank++;return}
    if(!Pg.length||blank>=gap){var m=Pg.length?/^([A-Za-z][^:]{0,40}):/.exec(l):null;if(m)sec=m[1];Pg.push({sec:sec,lines:[]})}
    var p=Pg[Pg.length-1];for(;blank>0;blank--)p.lines.push('');p.lines.push(l);
  });
  return Pg;
}
function helpMatch(Pg,scn,srh){ /* the first paragraph of the section whose title holds all of scn, then the first from there holding all of srh; -1 for none */
  function all(t,S){t=t.toLowerCase();return S.every(function(x){return t.indexOf(x)>=0})}
  var i=0;
  if(scn){while(i<Pg.length&&!(Pg[i].sec&&(i===0||Pg[i-1].sec!==Pg[i].sec)&&all(Pg[i].sec,scn)))i++;if(i>=Pg.length)return -1}
  if(srh){while(i<Pg.length&&!all(Pg[i].lines.join(' '),srh))i++;if(i>=Pg.length)return -1}
  return i;
}
function helpTitles(Pg,from){ /* each section from paragraph from on (that one's whole section), with its lines */
  var L=[],N=Pg.length;
  function s(i){while(i>0&&Pg[i-1].sec===Pg[i].sec)i--;return i}
  function e(i){while(i+1<N&&Pg[i+1].sec===Pg[i].sec)i++;return i}
  for(var k=from;k<N;k++){
    if(!Pg[k].sec||s(k)!==k&&k!==from)continue;
    var s0=s(k),e0=e(k),n=helpTxt(Pg[s0]).length;for(var z=s0+1;z<=e0;z++)n+=Pg[z].lines.length;
    L.push(' '+Pg[k].sec+' ('+n+' line'+(n===1?'':'s')+')');k=e0;
  }
  return L;
}
function helpTxt(p){var L=p.lines,i=0;while(i<L.length&&L[i]==='')i++;return L.slice(i)}
/* one info, as the information selection control arguments ask (AG92-03, "Information Selection", "Starting Paragraph"):
   -header only the long heading line (pathname, info heading, line count); -brief_header the heading without the
   pathname; -title the section titles, then the question about the first section; -brief the summary and -control_arg
   the arguments named, without questions; -all the whole info. -section and -search choose the paragraph printed first,
   printed alone; an info with no such paragraph is passed over without comment. */
function helpShow(F,o,done){
  var I=F.I,P0=I.pages,Pg=F.Pg,e=F.e;
  var hd=P0[0][1].replace(/>[^>]+\.info {3}\(/,'>'+e+'.info   ('),whole=hd.replace(/\(\d+ lines? follow; /,'('); /* by the name it was asked for */
  var he=whole.replace(/ {3}\(.*/,'')+'   '+P0[0][3]+'   ('+I.total+' line'+(I.total===1?'':'s')+' in info)'; /* the long heading line */
  var start=o.scn||o.srh?helpMatch(Pg,o.scn,o.srh):null;
  if(start===-1){done();return}
  if(o.he){say(he.length>79?[he.replace(/ {3}\d.*/,''),he.replace(/^\S+/,'')]:[he]);done();return}
  function head(n){var h=n==null?whole:whole.replace(/\(/,'('+n+(n===1?' line follows; ':' lines follow; '));return o.bfhe?h.replace(/^\S+ {3}/,''):h}
  var body=[].concat.apply([],Pg.map(function(p){return p.lines}));
  if(o.bf||o.ca){ /* no questions; the heading with -brief, after -section or -search, or among the infos of a star name */
    var L=o.bf||start!==null||F.star?['',head(null)]:[];
    if(o.bf)L=L.concat(I.brief||[]);
    if(o.ca){var m1=helpCa(body,o.ca.map(function(x){return x.toLowerCase()}));
      L=L.concat(m1.length?[''].concat(m1):['','help (control_arg): No item name matches:','   control_arg:  '+o.ca.join(' ')])}
    say(L.concat(['']));done();return;
  }
  if(o.all){say(['',head(null)].concat(P0.reduce(function(L,p,j){return L.concat(j?p:p.slice(2))},[]),['']));done();return}
  if(!I.paras&&!o.title&&start===null){say(['',head(null)].concat(P0[0].slice(2),['']));done();return} /* a short info: whole */
  paged(F,{head:head,he:he,start:start,title:o.title,min:o.min,max:o.max},done);
}
/* an info told in paragraphs, as AG92-03's help prints it. Paragraphs are grouped as -minlines and -maxlines say (4 and 15
   unless given): the next paragraph joins a group while the group is shorter than minlines, or while it is itself shorter
   than minlines and of the same section, as long as the group stays within maxlines; seen paragraphs are not grouped with
   unseen ones. The question after a group names what comes next: the titles of the sections it begins ("Function &
   Arguments (9 lines).") or, within a section, "8 more lines."; then "More help?", or "Review?" for paragraphs seen before.
   At the end, with paragraphs skipped, help asks about the first of them. The responses (AG92-03, "Responses to Questions
   Asked by the help Command"): yes, no, quit, rest {-scn}, top, title {-top}, section and search {STRs} {-top} (all the
   STRs, in any case; the paragraph found printed alone), skip {-scn | -rest | -seen | -ep}, brief, control_arg STRs,
   entry_point, ?, "." (prints "help"), header and ".." command_line. Any other is an unknown response. */
function paged(F,opt,done){
  var I=F.I,Pg=F.Pg,N=Pg.length,seen=Pg.map(function(){return false}),MIN=opt.min,MAX=opt.max,he=opt.he;
  var STR={section:null,search:null}; /* the strings of the last section and search responses */
  var txt=function(k){return helpTxt(Pg[k])};
  function secStart(i){while(i>0&&Pg[i-1].sec===Pg[i].sec)i--;return i}
  function secEnd(i){while(i+1<N&&Pg[i+1].sec===Pg[i].sec)i++;return i}
  function group(i){ /* {j: its last paragraph, n: its lines} */
    var j=i,n=txt(i).length;
    while(j+1<N&&seen[j+1]===seen[i]&&(n<MIN||txt(j+1).length<MIN&&Pg[j+1].sec===Pg[j].sec)&&n+Pg[j+1].lines.length<=MAX){j++;n+=Pg[j].lines.length}
    return {j:j,n:n};
  }
  function show(i,j){var L=[];for(var k=i;k<=j;k++){L=L.concat(k===i?txt(k):Pg[k].lines);seen[k]=true}say(L)}
  var cur=0,eoi=false;
  function label(i){
    var g=group(i),t=[];
    if(secStart(i)<i)t=g.n+' more lines.';
    else{for(var k=i;k<=g.j;k++)if(Pg[k].sec&&secStart(k)===k)t.push(Pg[k].sec);t=t.join(' & ')+' ('+g.n+' line'+(g.n===1?'':'s')+').'}
    var u=seen.filter(function(x){return !x}).length;
    return (eoi?'End of info.  '+u+' paragraph'+(u===1?'':'s')+' unseen.  ':'')+t+'   '+(seen[i]?'Review?':'More help?')+'  ';
  }
  function ask(i,end){cur=i;eoi=!!end;question()}
  function again(L){say(L.concat(['']));question()}
  function after(j){if(j+1<N){ask(j+1);return}atEnd()} /* the question about what follows paragraph j */
  function atEnd(){var u=seen.indexOf(false);if(u<0){done();return}ask(u,true)}
  function printOne(k){say(['']);show(k,k);say(['']);after(k)} /* section and search: the paragraph found, alone */
  function strs(name,W){ /* the STRs and -top of section and search; with no STRs, the last ones */
    var r={top:false,s:[]},bad=false;
    W.forEach(function(x){if(x==='-top'||x==='-t')r.top=true;else if(x.charAt(0)==='-')bad=true;else r.s.push(x.toLowerCase())});
    if(bad)return null;
    if(!r.s.length)r.s=STR[name]||[];else STR[name]=r.s;
    return r;
  }
  function all(t,S){t=t.toLowerCase();return S.length&&S.every(function(x){return t.indexOf(x)>=0})}
  var titles=opt.title?[''].concat(helpTitles(Pg,0)):[]; /* -title: the sections, before the first paragraph is offered */
  if(opt.start!==null){ /* -section, -search: the info's heading line and the paragraph found, not grouped */
    var s0=opt.start,pre=s0>0&&!Pg[0].sec?txt(0):[],L0=pre.concat(txt(s0));
    say(['',opt.head(L0.length)].concat(titles,['']));say(L0);if(pre.length)seen[0]=true;seen[s0]=true;say(['']);
    after(s0);return;
  }
  if(opt.title){say(['',opt.head(null)].concat(titles,['']));ask(0);return}
  var g0=group(0);
  say(['',opt.head(g0.n),'']);show(0,g0.j);say(['']);
  if(g0.j+1>=N){done();return} /* all of it in the first group */
  ask(g0.j+1);
  function question(){
    P.ask(label(cur),function(l){
      if(l===null||l===P.INT){quitHere(l);return}
      var w=String(l).trim(),W=w.split(/\s+/),c=W[0];W=W.slice(1);
      function unknown(){again(['','help: Unknown response "'+w+'".  Type "?" for possible responses.'])}
      if(c==='yes'||c==='y'){var g=group(cur);say(['']);show(cur,g.j);say(['']);after(g.j);return}
      if(c==='no'||c==='n'){done();return}
      if(c==='quit'||c==='q'){out('');return}
      if(c==='rest'||c==='r'){
        if(W.length&&(W.length>1||W[0]!=='-scn'&&W[0]!=='-section')){unknown();return}
        if(W.length){var e=secEnd(cur);say(['']);show(cur,e);say(['']);after(e);return} /* the rest of this section, then the next section's question */
        say(['']);show(cur,N-1);say(['']);done();return;
      }
      if(c==='top'||c==='t'){if(W.length){unknown();return}say(['',opt.head(null),'']);ask(0);return} /* the heading line, and the first paragraphs' question */
      if(c==='title'){
        if(W.length&&(W.length>1||W[0]!=='-top'&&W[0]!=='-t')){unknown();return}
        again([''].concat(helpTitles(Pg,W.length?0:cur)));return; /* each section remaining (-top: all of them), with its lines */
      }
      if(c==='section'||c==='scn'){
        var f=strs('section',W);if(!f){unknown();return}
        for(var k2=f.top?0:cur;k2<N;k2++)if(Pg[k2].sec&&secStart(k2)===k2&&all(Pg[k2].sec,f.s)){printOne(k2);return}
        again(['','No matching section found.']);return;
      }
      if(c==='search'||c==='srh'){
        var f2=strs('search',W);if(!f2){unknown();return}
        for(var k3=f2.top?0:cur;k3<N;k3++)if(all(Pg[k3].lines.join(' '),f2.s)){printOne(k3);return}
        again(['','No matching paragraph found.']);return;
      }
      if(c==='skip'||c==='s'){ /* only one control argument at a time */
        var x=W.length?W[0]:'';
        if(W.length>1||x&&['-scn','-section','-rest','-r','-ep','-entry_point','-seen'].indexOf(x)<0){unknown();return}
        if(x==='-rest'||x==='-r'||x==='-ep'||x==='-entry_point'){done();return} /* on to the next info */
        say(['']);
        if(!x){after(group(cur).j);return} /* the paragraphs offered, skipped: the question about those after them */
        if(x==='-seen'){for(var k4=cur+1;k4<N;k4++)if(!seen[k4]){ask(k4);return}atEnd();return}
        after(secEnd(cur));return; /* -scn: the rest of this section */
      }
      if(c==='brief'||c==='bf'){again([''].concat((I.brief||[]).slice(3)));return}
      if(c==='control_arg'||c==='ca'){
        if(W.some(function(x){return x.charAt(0)==='-'})){unknown();return} /* it takes STRs only, no control arguments */
        if(!W.length){again([]);return}
        var m1=helpCa([].concat.apply([],Pg.map(function(p){return p.lines})),W.map(function(x){return x.toLowerCase()}));
        again(m1.length?[''].concat(m1):['','help (control_arg): No item name matches:','   control_arg:  '+W.join(' ')]);return;
      }
      if(c==='entry_point'||c==='ep'){again([]);return} /* this info describes no subroutine: no entry point to go to */
      if(c==='header'||c==='he'){again([''].concat(he.length>79?[he.replace(/ {3}\d.*/,''),he.replace(/^\S+/,'')]:[he]));return}
      if(c==='?'){again([''].concat(HELP_RESPONSES));return}
      if(c==='.'){again(['','help']);return}
      if(c==='..'){if(W.length)M.line(W.join(' '));P.queue(function(){again([])});return} /* a command line for the command processor */
      if(!w){again([]);return}
      unknown();
    },true);
  }
}
cmd(['list_help','lh'],function(a){later('infosegs.js',function(){
  var t=a.filter(function(x){return x.charAt(0)!=='-'}),all=a.indexOf('-all')>=0||a.indexOf('-a')>=0;
  if(!t.length&&!all){say(['list_help: Wrong number of arguments supplied.','You must specify topics or use the -all control_arg.  For details, type,','','     help lh']);return}
  var L=M.infoList().filter(function(N){return node('/documentation/info_segments/'+N[0]+'.info')&&(all||N.some(function(x){return t.some(function(w){return x.indexOf(w)>=0})}))});
  if(!L.length){out('No files found.');return}
  say(L.map(function(N){return N[0]+(N.length>1?' ('+N.slice(1).join(', ')+')':'')}));
})});

/* ---------- logout, and the line hanging up ---------- */
cmd(['logout'],function(a){
  var brief=a.indexOf('-brief')>=0||a.indexOf('-bf')>=0,hold=a.indexOf('-hold')>=0||a.indexOf('-hd')>=0,n=P.now();
  var secs=Math.round(S.used+S.cpu),units=(S.used*3+((n-S.login)/36e5)*2+0.4).toFixed(1),cost=(0.05+secs*0.07+(n-S.login)/36e5*1.9).toFixed(2);
  if(!brief)say([S.person+'.'+S.project+' logged out '+dt(n),'CPU usage '+secs+' sec, memory usage '+units+' units, cost $'+cost+'.']);
  M.changed();
  procReset();  LAST[S.person]=S.login;S.on=false;S.priv=false;S.level=1;M.drop();S.cpu=0;S.used=0;S.ready=true;S.accepting=false;EC.run++;EC.depth=0;
  P.st.user=GUEST.person.toLowerCase();P.st.cwd=P.st.home=GUEST.home;S.home='';
  if(hold){if(!brief){out('');banner()}else out('');return}
  hangup();
});
function hangup(){out('hangup');P.pause(1600);P.queue(function(){out('');banner()})} /* the line drops, and answers again */
function load(){return (whoAll().length*1.0+4).toFixed(1)}
function banner(){
  var n=P.now();
  say(['Multics '+VERSION+': '+site(),'Load = '+load()+' out of 125.0 units: users = '+whoAll().length+', '+dt(n)]);
}
M.banner=banner;

/* ---------- before login: the answering service takes login, enter, enterp, help, hello, logout and hangup; any other word is not a login word ---------- */
var LOGIN_HELP=['Examples of correct login:','   login  Person_name projectid','   enterp Special_name projectid','   enter  Special_name projectid',
  'Upper and lower case letters are different.','Check any typing conventions for your terminal.','Visitors log in as Guest, with any password:  login Guest',
  'Contact your administrator for more help.','']; /* the answering service's help, with this site's line for visitors */
M.loginHelp=function(){return LOGIN_HELP.slice(0,-1)};
var AGAIN='Please try again or type "help" for instructions.';
function preLogin(c){
  var W=c.trim().split(/\s+/),w=W[0];
  if(w==='login'||w==='l'){login(W.slice(1));return}
  if(w==='enter'||w==='e'||w==='enterp'||w==='ep'){out('Anonymous users are not accepted at this installation.');out(AGAIN);return}
  if(w==='help'){say(LOGIN_HELP);out(AGAIN);return}
  if(w==='hello'){banner();return}
  if(w==='logout'||w==='hangup'){hangup();return}
  out('Incorrect login word "'+w+'".');
  out(AGAIN);
}
var MASK='WWWWWWWWWWWW';
function login(a){
  var o={project:null,brief:false,cpw:false},rest=[];
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x==='-brief'||x==='-bf')o.brief=true;
    else if(x==='-change_password'||x==='-cpw')o.cpw=true;
    else if(x==='-no_start_up'||x==='-ns')o.ns=true;
    else if((x==='-project'||x==='-pj')&&a[i+1])o.project=a[++i];
    else if(x.charAt(0)==='-'){out('Unrecognized control argument '+x+'.');out(AGAIN);return}
    else rest.push(x);
  }
  if(!rest.length){ /* login alone asks for the rest */
    P.ask('Personid Projectid and optional arguments:  ',function(l){if(l===null||l===P.INT||!String(l).trim())return;login(String(l).trim().split(/\s+/))},true);
    return;
  }
  var who=rest[0].split('.'),person=who[0],project=o.project||who[1]||rest[1]||null;
  out('Password:');
  P.ask(MASK,function(pw){
    if(pw===null||pw===P.INT)return;
    var U=account(person);
    function fail(m){
      S.tries++;P.pause(900);out(m);
      if(S.tries>=6){S.tries=0;hangup();return}
      out(AGAIN);
    }
    if(!U){fail('The user name you supplied is not registered.');return}
    if(U.pw!==null&&pw!==U.pw){BADPW[person]=P.now();fail('Incorrect password supplied.');return}
    if(project&&U.projects.indexOf(project)<0){S.tries=6;fail(['Guest','SysAdmin','SysDaemon','Physics','Library','Accounting','Chem'].indexOf(project)<0?'Specified project does not exist.':'You are not registered on project '+project+'.');return}
    function go(){
      S.tries=0;
      on(person,project||U.projects[0],U);S.ns=!!o.ns;
      if(!o.brief)say(loginLines());
      if(BADPW[person]){out('Your password was given incorrectly at '+dt(BADPW[person])+' from ASCII terminal "none".');out('');delete BADPW[person]}
      startUp('login',o.brief);
    }
    if(!o.cpw){go();return}
    P.ask('New Password:  '+MASK,function(p1){
      if(p1===null||p1===P.INT)return;
      P.ask('New Password Again:  '+MASK,function(p2){
        if(p2===null||p2===P.INT)return;
        if(p1!==p2){fail('Password not changed: the two new passwords differ.');return}
        out(U.pw===null?'Password changed.':'Password not changed: '+person+'\'s password is set by the system administrator.');
        go();
      },true,true);
    },true,true);
  },true,true);
}
function account(person){
  if(person===GUEST.person)return {projects:['Guest'],pw:null,home:GUEST.home};
  if(person===repair()&&P.profile.rootPassword)return {projects:['SysAdmin'],pw:P.profile.rootPassword,priv:true,home:'/user_dir_dir/SysAdmin/'+repair()};
  if(person===owner())return {projects:['SysAdmin'],pw:'\u0000',home:'/user_dir_dir/SysAdmin/'+owner()};
  return null;
}
function on(person,project,U){
  ensureHome();
  S.on=true;S.person=person;S.project=project;S.priv=!!U.priv;S.home=U.home;S.level=1;S.cpu=0.9+Math.random()*0.8;S.pf=20+Math.floor(Math.random()*30);
  S.login=P.now();S.used=0;S.ready=true;S.ran=true;S.ns=false;
  P.st.user=person.toLowerCase();P.st.home=S.home;P.st.cwd=S.home;
}
var LAST={},BADPW={};
function loginLines(){
  var n=S.login,last=LAST[S.person]||new Date(n.getTime()-(26*60+43+(S.person===GUEST.person?0:3*24*60+71))*6e4-17e3);
  return ['You are protected from preemption until '+hhmm(new Date(n.getTime()+36e5))+'.',
    S.person+'.'+S.project+' logged in '+dt(n)+' from ASCII terminal "none".',
    'Last login '+dt(last)+' from ASCII terminal "none".'];
}
function startUp(why,brief){ /* the start_up.ec in the home directory unless login said -no_start_up, else the message of the day (not after -brief) */
  if(noWd()&&why==='login'){ /* the home directory has been deleted: the process has no working directory (MR12.8) */
    err('initialize_process_: Some directory in path specified does not exist. Could not set working directory to home directory '+mp(S.home)+'.');
    if(!brief)P.queue(function(){say(M.motd());err('print_motd: Some directory in path specified does not exist. Attempting to update message-of-the-day information in default value segment.')});
    return;
  }
  var su=node(S.home+'/start_up.ec');
  if(su&&su.type==='f'&&!S.ns){P.queue(function(){ecRun(mp(S.home)+'>start_up.ec',[why,'interactive'])});return}
  if(!brief&&why==='login'){P.queue(function(){S.motdSeen[S.person]=true;say(M.motd())})}
}

/* ---------- the site's own text commands ---------- */
function toCP(a,raw){line(raw)}
Phosphor.setup(function(Q){
  Object.assign(TERM,Q.cmds); /* the site's text commands; Multics's own help and mail win */
  Object.keys(TERM).forEach(function(k){Q.cmds[k]=toCP}); /* everything comes to the command processor */
  Q.fallback=function(word,raw){Q.status(0);line(raw);return true};
  Q.setPrompt(ready);
  GUEST.home=Q.st.home;
  BOOTED=new Date(Q.now().getTime()-(3*24*60+4*60+17)*6e4);
  Q.profile.welcome0=Q.profile.welcome;
  Q.profile.mailNotice='';
  /* the first visit: the line answers, and the guest logs in */
  Q.profile.welcome=[
    ['Multics '+VERSION+': '+site()],
    [function(){return 'Load = '+load()+' out of 125.0 units: users = '+whoAll().length+', '+dt(Q.now())}], /* those already on: the guest is not, yet */
    ['login Guest','',{hold:900,speed:2.2}],
    [function(){
      ensureHome();
      on(GUEST.person,GUEST.project,account(GUEST.person));
      Q.queue(function(){Q.typeLine(MASK,'',null,{hold:500});say(loginLines());startUp('login')});
      return 'Password:';
    }]
  ];
});
})(window.Phosphor);
