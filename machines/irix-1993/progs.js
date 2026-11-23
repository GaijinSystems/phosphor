/* PHOSPHOR-9 terminal: machine "irix-1993", programs of IRIX that only load when first run (commands.js lists them): System V's
   find, diff, od, pg, id, logname, news, lp and lpstat, as their SVR3 sources do them, and from /usr/bsd more and netstat.
   Each in its own words, within what the file system here has.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
function cmd(name,path,run){P.command({names:[name],path:path,noHelpFlag:true,run:run})}
function err(t){P.typeLine(t,'err')}
function rows(f){return P.colonRows(f)}
function pwnam(u){return rows('/etc/passwd').filter(function(r){return r[0]===u})[0]||null}
function grgid(g){return rows('/etc/group').filter(function(r){return +r[2]===g})[0]||null}
function me(){return P.isRoot()?'root':P.st.user}
function uidOf(n){var r=pwnam(n.owner);return r?+r[2]:/^\d+$/.test(n.owner)?+n.owner:0}
function gidOf(n){if(n.gid!==undefined)return +n.gid;var r=pwnam(n.owner);return r?+r[3]:0}
function sub(words,then){var back=P.keep();P.exec(words.map(P.shQuote).join(' '));P.queue(function(){var s=P.statusNow();back();then(s)},true)} /* a child process */

/* ---------- id: SVR3's id.c: uid=n(name) gid=n(name), and the effective ones when they differ (su leaves the real ones) ---------- */
cmd('id','/usr/bin',function(){
  var u=pwnam(me()),uid=u?+u[2]:1001,gid=u?+u[3]:20,g=grgid(gid);
  P.typeLine('uid='+uid+'('+me()+') gid='+gid+(g?'('+g[0]+')':''));
});

/* ---------- logname: SVR3's logname.c: the name login put in LOGNAME ---------- */
cmd('logname','/usr/bin',function(){P.typeLine(P.env.LOGNAME||P.st.user)});

/* ---------- news: SVR3's news.c: the items in /usr/news newer than ~/.news_time, newest first, each after its heading (name (owner)
   and its date), and the time stamp then touched; -n only their names after "news:", -s how many; with names, those items ---------- */
cmd('news','/usr/bin',function(a){
  var D=P.find('/usr/news',true),stamp=P.find(P.st.home.replace(/\/$/,'')+'/.news_time',true),since=stamp?stamp.date:0;
  var all=D&&D.type==='d'?Object.keys(D.kids).filter(function(k){return k.charAt(0)!=='.'&&D.kids[k].type!=='d'}).map(function(k){return {name:k,n:D.kids[k]}}):[];
  all.sort(function(x,y){return y.n.date-x.n.date});
  var opt=a[0]&&a[0].charAt(0)==='-'?a[0]:'',names=a.filter(function(x){return x.charAt(0)!=='-'}),cur=all.filter(function(x){return x.n.date>since});
  if(opt==='-n'){if(cur.length)P.typeLine('news: '+cur.map(function(x){return x.name}).join(' '));return}
  if(opt==='-s'){P.typeLine(cur.length+' news item'+(cur.length===1?'.':'s.'));return}
  if(opt==='-a')cur=all;
  if(names.length)cur=names.map(function(x){var it=all.filter(function(y){return y.name===x})[0];if(!it)err('Cannot open '+x);return it}).filter(Boolean);
  var O=[];
  cur.forEach(function(x){O.push('',x.name+' ('+x.n.owner+') '+P.ctime(x.n.date)+' '+x.n.date.getFullYear(),'');P.text(x.n).forEach(function(l){O.push('   '+l)})});
  P.say(O);
  if(!names.length&&!opt&&cur.length)P.writeFile(P.st.home.replace(/\/$/,'')+'/.news_time',[],false);
});

/* ---------- lp and lpstat: SVR3's lp: no destination set up, so nothing can go to a printer; lpstat: the scheduler and no requests ---------- */
cmd('lp','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  for(var i=0;i<F.length;i++){var n=P.find(F[i]);if(!n){err('lp: can\'t access file "'+F[i]+'"');P.status(1);return}}
  err('lp: no system default destination');P.status(1);
});
cmd('lpstat','/usr/bin',function(a){
  var fl=a.join('');
  if(/[tr]/.test(fl))P.typeLine('scheduler is running');
  if(/[td]/.test(fl))P.typeLine('no system default destination');
});

/* ---------- netstat: /usr/etc/netstat, Berkeley's: the connections, -i the interfaces, -r the routes ---------- */
cmd('netstat','/usr/etc',function(a){
  var fl=a.join('');
  if(/i/.test(fl)){
    P.say(['Name  Mtu   Network     Address            Ipkts Ierrs    Opkts Oerrs  Coll',
      'et0   1500  192.48.153  '+P.st.hostname.padEnd(15)+'   48211     0    35670     0    12',
      'lo0   8304  loopback    localhost             32     0       32     0     0']);
    return;
  }
  if(/r/.test(fl)){P.say(['Routing tables','Destination      Gateway            Flags     Refs     Use  Interface','localhost        localhost          UH          1       32  lo0',
    '192.48.153       '+P.st.hostname.padEnd(19)+'U           3    35670  et0']);return}
  P.say(['Active Internet connections'+(/a/.test(fl)?' (including servers)':''),'Proto Recv-Q Send-Q  Local Address          Foreign Address        (state)'].concat(/a/.test(fl)?[
    'tcp        0      0  *.6000                 *.*                    LISTEN','tcp        0      0  *.telnet               *.*                    LISTEN','tcp        0      0  *.login                *.*                    LISTEN',
    'tcp        0      0  *.shell                *.*                    LISTEN','tcp        0      0  *.ftp                  *.*                    LISTEN','udp        0      0  *.route                *.*']:[]));
});

/* ---------- more: /usr/bsd/more, Berkeley's: 22 lines a screen after the first 23, then --More--(n%). space the next screen, return
   one more line, d or ^D 11 more, q quit. Several files: each after a :::::::::::::: heading. Into a pipe it just copies ---------- */
function pager(J,prompt,keys,done){ /* each {L, pct} in turn; then done(), if given */
  var quit=false;
  (function file(j){
    if(quit||j>=J.length){if(done)done(quit);return}
    var L=J[j].L;
    if(J[j].plain){P.say(L);file(j+1);return}
    var total=L.reduce(function(t,l){return t+l.length+1},0),at=0,pos=0;
    (function screen(n){
      var S=L.slice(at,at+n);at+=S.length;S.forEach(function(l){pos+=l.length+1});
      P.say(S);
      var end=at>=L.length;
      if(end&&!J[j].eof){file(j+1);return}
      var k;
      P.queue(function(){return P.readKey(prompt(J[j],pos,total,end),true).then(function(x){k=x})});
      P.queue(function(){
        if(k==='q'||k==='Q'||k==='C-c'){quit=true;if(done)done(quit);return}
        if(end){file(j+1);return}
        screen(keys(k));
      });
    })(23);
  })(0);
}
function pages(F,bin,head){ /* the files' lines, or what is said instead */
  var J=[];
  F.forEach(function(f){
    var n=P.find(f),r=n&&P.unread(n);
    if(!n){err(head.missing(f));return}
    if(n.type==='d'){J.push({L:head.dir(f),plain:true});return}
    if(!r||n.prot){err(head.denied(f));return}
    if(n.bin&&bin){J.push({L:bin(f),plain:true});return}
    J.push({L:(F.length>1&&head.title?head.title(f):[]).concat(P.text(n)),pct:true,name:f});
  });
  return J;
}
/* more -s reading a pipe, as man's "ul | more -s -f" does: the prompt has no percentage */
P.irixMore=function(L,done){pager([{L:L}],function(){return '--More--'},function(k){return k==='Enter'?1:k==='d'||k==='C-d'?11:22},done)};
cmd('more','/usr/bsd',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'&&x.charAt(0)!=='+'}),I=P.stdin();
  if(!F.length&&!I){err('Usage: more [-dfln] [+linenum | +/pattern] name1 name2 ...');P.status(1);return}
  if(P.piped()){if(!F.length){P.say(I.splice(0));return}F.forEach(function(f){var n=P.unread(P.find(f));if(n&&n.type!=='d'&&!n.prot)P.say(P.text(n))});return}
  var J=F.length?pages(F,function(f){return ['','******** '+f+': Not a text file ********','']},{missing:function(f){return f+': No such file or directory'},
    dir:function(f){return ['','*** '+f+': directory ***','']},denied:function(f){return f+': Permission denied'},title:function(f){return ['::::::::::::::',f,'::::::::::::::']}}):[{L:I.splice(0)}];
  pager(J,function(j,pos,total){return '--More--'+(j.pct?'('+Math.floor(pos*100/Math.max(1,total))+'%)':'')},function(k){return k==='Enter'?1:k==='d'||k==='C-d'?11:22});
});

/* ---------- pg: SVR3's pg: a screenful (23 lines) at a time, then its : prompt; return or space the next page, q quits. At a file's
   end the prompt is (EOF):, and the next key goes on to the next file. Into a pipe it just copies ---------- */
cmd('pg','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'&&x.charAt(0)!=='+'}),I=P.stdin();
  if(P.piped()){if(!F.length){if(I)P.say(I.splice(0));return}F.forEach(function(f){var n=P.unread(P.find(f));if(n&&n.type!=='d'&&!n.prot)P.say(P.text(n))});return}
  if(!F.length&&!I){P.input([],function(L){pager([{L:L,eof:true}],function(j,p,t,end){return end?'(EOF):':':'},function(){return 23})});return}
  var J=F.length?pages(F,null,{missing:function(f){return 'pg: '+f+': No such file or directory'},dir:function(f){return ['pg: '+f+' is a directory']},denied:function(f){return 'pg: '+f+': Permission denied'}}):[{L:I.splice(0)}];
  J.forEach(function(j){j.eof=true});
  pager(J,function(j,p,t,end){return end?'(EOF):':':'},function(){return 23});
});

/* ---------- find: SVR3's find.c. path-list, then predicate-list: -name -perm -type -links -user -group -size -inum -atime -mtime -ctime
   -newer -depth -mount -local -print -exec -ok, ! -o -a and ( ). Nothing is printed without -print. A folder it may not enter: "cannot
   chdir to" ---------- */
function gmatch(s,p){if(s.charAt(0)==='.'&&p.charAt(0)!=='.')return false;try{return P.globRe(p).test(s)}catch(e){return s===p}}
cmd('find','/bin',function(a,raw,words){
  var A=words.slice(1),Ai=0,rand=0,strikes=0,DAY=864e5,now=P.now(),depthf=false;
  if(A.length<2){err('find: insufficient number of arguments');err('Usage: find path-list predicate-list');P.status(1);return}
  var paths=0;
  for(;Ai<A.length-1;Ai++,paths++)if(A[Ai].charAt(0)==='-'||A[Ai]==='('||A[Ai]==='!')break;
  if(!paths){err('Usage: find path-list predicate-list');P.status(1);return}
  function fail(m,use){throw {find:m,use:use}}
  function nxt(){if(strikes===3)fail('find: incomplete statement');if(Ai>=A.length){strikes++;Ai=A.length+1;return ''}return A[Ai++]}
  function back(){if(Ai<=A.length)Ai--}
  function exp(){var p1=e1();if(nxt()==='-o'){rand--;var p2=exp();return {k:'or',l:p1,r:p2}}back();return p1}
  function e1(){var p1=e2(),x=nxt();if(x==='-a'||x==='('||x==='!'||x.charAt(0)==='-'&&x!=='-o'){if(x!=='-a')Ai--;rand--;return {k:'and',l:p1,r:e1()}}back();return p1}
  function e2(){if(rand)fail('find: operand follows operand');rand++;if(nxt()==='!')return {k:'not',l:e3()};back();return e3()}
  function e3(){
    var x=nxt(),b,s,i;
    if(x==='('){rand--;var p=exp();if(nxt()!==')')fail('find: bad option '+x,true);return p}
    if(x==='-print')return {k:'print'};
    if(x==='-depth'){depthf=true;return {k:'true'}}
    if(x==='-local'||x==='-mount')return {k:'true'};
    b=nxt();s=b.charAt(0);if(s==='+')b=b.slice(1);
    var num=parseInt(b,10)||0;
    if(x==='-name')return {k:'name',p:b};
    if(/^-[mac]time$/.test(x))return {k:'time',n:num,s:s};
    if(x==='-user'||x==='-group'){
      var r=rows(x==='-user'?'/etc/passwd':'/etc/group').filter(function(q){return q[0]===b})[0];
      if(!r){if(/^\d+$/.test(b))return {k:x.slice(1),n:num,s:s};fail('find: cannot find '+x+' name')}
      return {k:x.slice(1),n:+r[2],s:s};
    }
    if(/^-(inum|size|links)$/.test(x))return {k:x.slice(1),n:num,s:s};
    if(x==='-perm'){for(i=0,b=b.replace(/-/g,''),num=0;i<b.length;i++)num=(num<<3)+(b.charCodeAt(i)-48);return {k:'perm',n:num,s:s}}
    if(x==='-type')return {k:'type',t:s};
    if(x==='-exec'||x==='-ok'){var at=Ai-1;while(nxt()!==';');return {k:x.slice(1),at:at}}
    if(x==='-newer'){var nn=P.find(b);if(!nn)fail('find: cannot access '+b);return {k:'newer',d:nn.date}}
    fail('find: bad option '+x,true);
  }
  var ex;
  try{ex=exp();if(Ai<A.length)fail('find: missing conjunction')}catch(e){if(!e||!e.find)throw e;err(e.find);if(e.use)err('Usage: find path-list predicate-list');P.status(1);return}
  function scomp(a,b,s){return s==='+'?a>b:s==='-'?a<-b:a===b}
  function ev(t,f,k){
    switch(t.k){
      case 'and':ev(t.l,f,function(v){if(!v)k(false);else ev(t.r,f,k)});return;
      case 'or':ev(t.l,f,function(v){if(v)k(true);else ev(t.r,f,k)});return;
      case 'not':ev(t.l,f,function(v){k(!v)});return;
      case 'true':k(true);return;
      case 'print':P.typeLine(f.path);k(true);return;
      case 'name':k(gmatch(f.name,t.p));return;
      case 'time':k(scomp(Math.floor((now-f.n.date)/DAY),t.n,t.s));return;
      case 'user':k(scomp(uidOf(f.n),t.n,t.s));return;
      case 'group':k(t.n===gidOf(f.n));return;
      case 'inum':k(scomp(P.ino(f.name),t.n,t.s));return;
      case 'size':k(scomp(Math.floor((P.fsize(f.n)+511)/512),t.n,t.s));return;
      case 'links':k(scomp(P.links(f.n),t.n,t.s));return;
      case 'perm':k((parseInt(P.octMode(f.n),8)&(t.s==='-'?t.n:4095)&4095)===t.n);return;
      case 'type':k(t.t==='d'?f.n.type==='d':t.t==='f'?f.n.type==='f'&&!f.n.dev:t.t==='c'?!!f.n.dev&&f.n.type!=='b':t.t==='b'?f.n.type==='b':false);return;
      case 'newer':k(f.n.date>t.d);return;
      case 'exec':case 'ok':
        var W=[];for(var i=t.at+1;i<A.length&&A[i]!==';';i++)W.push(A[i]==='{}'?f.path:A[i]);
        if(!W.length){k(false);return}
        if(t.k==='exec'){sub(W,function(s){k(!s)});return}
        P.ask('< '+A[t.at+1]+' ... '+f.path+' >?   ',function(l){if(l===null||l===P.INT){stop=true;return}if(l.charAt(0)==='y')sub(W,function(s){k(!s)});else k(false)});
        return;
    }
    k(false);
  }
  var stop=false;
  function descend(path,name,n,depth,done){ /* the expression before the folder's names (after them with -depth) */
    if(!n){err('find: stat() failed: '+path+': No such file or directory');done();return}
    function self(then){ev(ex,{path:path,name:name,n:n},function(){then()})}
    function kids(then){
      if(stop||n.type!=='d'||depth>40){then();return}
      if(n.prot||!P.may(n,'x')){err('find: cannot chdir to '+path);then();return}
      var K=Object.keys(n.kids),i=0;
      (function next(){
        if(stop||i>=K.length){then();return}
        var k=K[i++];
        P.queue(function(){descend(path.replace(/\/$/,'')+'/'+k,k,n.kids[k],depth+1,next)});
      })();
    }
    if(depthf)kids(function(){self(done)});else self(function(){kids(done)});
  }
  var pi=0;
  (function nextPath(){
    if(stop||pi>=paths)return;
    var p=A[pi++],sl=p.lastIndexOf('/');
    if(sl>=0&&!P.find(p.slice(0,sl)||'/')){err('find: bad starting directory');P.status(2);return}
    descend(p,sl>=0?p.slice(sl+1)||p:p,P.find(p),0,nextPath);
  })();
});

/* ---------- diff: SVR3's diff.c, Hunt and McIlroy's way (prune, equiv, stone, unravel), as V7's: -e an ed script, -f the same
   forwards, -b blanks count as one, -h (here the same); a folder takes the other file's name. A last line with no newline is read,
   with a warning ---------- */
cmd('diff','/bin',function(a,raw,words){
  var A=words.slice(1),opt=0,bflag=false;
  function mesg(s){err('diff: '+s)}
  while(A.length>2&&A[0].charAt(0)==='-'&&A[0]!=='-'){for(var k=1;k<A[0].length;k++){var c=A[0].charAt(k);if(c==='e')opt=-1;else if(c==='f')opt=1;else if(c==='b')bflag=true}A.shift()}
  if(A.length!==2){mesg('arg count');P.status(2);return}
  function fname(a1,a2){var n=P.find(a1);if(n&&n.type==='d')return a1+'/'+a2.slice(a2.lastIndexOf('/')+1);return a1}
  var f1=fname(A[0],A[1]),f2=fname(A[1],f1);
  function lines(f,then){
    if(f==='-'){P.input([],function(L){then(L)});return}
    var n=P.unread(P.find(f));
    if(!n||n.prot||n.type==='d'){mesg('cannot open '+f);P.status(2);return}
    then(P.text(n));
  }
  lines(f1,function(L0){lines(f2,function(L1){
    [[L0,f1],[L1,f2]].forEach(function(x){if(x[0].open)err('Warning: missing newline at end of file '+x[1])});
    diff(L0.slice(),L1.slice());
  })});
  function key(l){return bflag?l.replace(/[ \t]+$/,'').replace(/[ \t]+/g,' '):l}
  function diff(L0,L1){
    var ids=new Map(),F=[L0,L1].map(function(L){return [null].concat(L.map(function(l){var q=key(l);if(!ids.has(q))ids.set(q,ids.size+1);return ids.get(q)}))});
    var len=[L0.length,L1.length],pref=0,suff=0,i,j;
    while(pref<len[0]&&pref<len[1]&&F[0][pref+1]===F[1][pref+1])pref++;
    while(suff<len[0]-pref&&suff<len[1]-pref&&F[0][len[0]-suff]===F[1][len[1]-suff])suff++;
    var S=[0,1].map(function(j){var n=len[j]-pref-suff,s=[{serial:0,value:0}];for(var i=1;i<=n;i++)s.push({serial:i,value:F[j][pref+i]});return s}),sl=[S[0].length-1,S[1].length-1];
    function cmp(x,y){return x.value-y.value||x.serial-y.serial}
    var sa=[S[0][0]].concat(S[0].slice(1).sort(cmp)),sb=[S[1][0]].concat(S[1].slice(1).sort(cmp));
    var member=[],n=sl[0],m=sl[1];i=1;j=1;
    while(i<=n&&j<=m){if(sa[i].value<sb[j].value)sa[i++].value=0;else if(sa[i].value===sb[j].value)sa[i++].value=j;else j++}
    while(i<=n)sa[i++].value=0;
    sb[m+1]={value:0,serial:0};
    j=0;
    while(++j<=m){member[j]=-sb[j].serial;while(sb[j+1].value===sb[j].value){j++;member[j]=sb[j].serial}}
    member[j]=-1;
    var cls=[];for(i=1;i<=n;i++)cls[sa[i].serial]=sa[i].value;
    var clist=[],klist=[];
    function newcand(x,y,pred){clist.push({x:x,y:y,pred:pred});return clist.length-1}
    function search(c,k,y){
      if(clist[c[k]].y<y)return k+1;
      var lo=0,hi=k+1,l;
      while((l=(lo+hi)>>1)>lo){var t=clist[c[l]].y;if(t>y)hi=l;else if(t<y)lo=l;else return l}
      return l+1;
    }
    var K=0;klist[0]=newcand(0,0,0);
    for(i=1;i<=n;i++){
      j=cls[i];if(!j)continue;
      var y=-member[j],oldl=0,oldc=klist[0];
      do{
        if(y<=clist[oldc].y)continue;
        var l=search(klist,K,y);
        if(l!==oldl+1)oldc=klist[l-1];
        if(l<=K){if(clist[klist[l]].y<=y)continue;var tc=klist[l];klist[l]=newcand(i,y,oldc);oldc=tc;oldl=l}
        else{klist[l]=newcand(i,y,oldc);K++;break}
      }while((y=member[++j])>0);
    }
    var J=[];
    for(i=0;i<=len[0];i++)J[i]=i<=pref?i:i>len[0]-suff?i+len[1]-len[0]:0;
    for(var q=clist[klist[K]];q.y!==0;q=clist[q.pred])J[q.x+pref]=q.y+pref;
    var O=[],any=false;
    function range(x,y,sep){return String(x>y?y:x)+(x<y?sep+y:'')}
    function change(a1,b1,c1,d1){
      if(a1>b1&&c1>d1)return;
      any=true;
      var ch=a1>b1?'a':c1>d1?'d':'c';
      if(opt!==1)O.push(range(a1,b1,',')+ch+(opt!==-1?range(c1,d1,','):''));
      else O.push(ch+range(a1,b1,' '));
      if(opt===0){for(var x=a1;x<=b1;x++)O.push('< '+L0[x-1]);if(a1<=b1&&c1<=d1)O.push('---')}
      for(var z=c1;z<=d1;z++)O.push((opt===0?'> ':'')+L1[z-1]);
      if(opt!==0&&c1<=d1)O.push('.');
    }
    var mm=len[0],i0,i1,j0,j1;
    J[0]=0;J[mm+1]=len[1]+1;
    if(opt!==-1)for(i0=1;i0<=mm;i0=i1+1){
      while(i0<=mm&&J[i0]===J[i0-1]+1)i0++;
      j0=J[i0-1]+1;i1=i0-1;
      while(i1<mm&&J[i1+1]===0)i1++;
      j1=J[i1+1]-1;J[i1]=j1;
      change(i0,i1,j0,j1);
    }
    else for(i0=mm;i0>=1;i0=i1-1){
      while(i0>=1&&J[i0]===J[i0+1]-1&&J[i0]!==0)i0--;
      j0=J[i0+1]-1;i1=i0+1;
      while(i1>1&&J[i1-1]===0)i1--;
      j1=J[i1-1]+1;J[i1]=j1;
      change(i1,i0,j1,j0);
    }
    if(mm===0)change(1,0,1,len[1]);
    P.say(O);
    P.status(any?1:0);
  }
});

/* ---------- od: SVR3's od.c, a 16-bit word at a time, eight to a line, the MIPS way round (the first byte the high one): -o octal (the
   default), -d unsigned and -s signed decimal, -x hexadecimal, -c characters, -b bytes in octal; an offset; a run of lines the same as
   the one before is one *. The last line has only the words read ---------- */
cmd('od','/bin',function(a){
  var A=a.slice(),conv=0,max=0,base=8,addr=0;
  if(A.length&&A[0].charAt(0)==='-'){
    var p=A.shift();
    for(var i=0;i<p.length;i++){var f=0,c=p.charAt(i);if(c==='o'){conv|=1;f=6}else if(c==='d'){conv|=2;f=5}else if(c==='s'){conv|=4;f=7}else if(c==='x'||c==='h'){conv|=8;f=4}else if(c==='c'){conv|=16;f=7}else if(c==='b'){conv|=32;f=7}if(f>max)max=f}
  }
  if(!conv){max=6;conv=1}
  function putn(n,b,c){var s='';for(var i=0;i<c;i++){var d=n%b;s=(d>9?String.fromCharCode(87+d):String(d))+s;n=Math.floor(n/b)}return s}
  function pre(n){return ' '.repeat(Math.max(0,max-n))}
  function cput(c){if(c>31&&c<127)return '  '+String.fromCharCode(c);return {0:' \\0',8:' \\b',12:' \\f',10:' \\n',13:' \\r',9:' \\t'}[c]||putn(c,8,3)}
  function putx(w,c){
    if(c===1)return pre(6)+putn(w,8,6);
    if(c===2)return pre(5)+putn(w,10,5);
    if(c===4)return w>32767?pre(6)+'-'+putn((~w+1)&65535,10,5):pre(5)+putn(w,10,5);
    if(c===8)return pre(4)+putn(w,16,4);
    if(c===16)return pre(7)+cput(w>>8)+' '+cput(w&255);
    return pre(7)+putn(w>>8,8,3)+' '+putn(w&255,8,3);
  }
  function dump(s){
    var O=[],last=null,same=-1;
    for(var at=addr;at<s.length;at+=16){
      var n=Math.min(16,s.length-at),W=[];
      for(var k=0;k<n;k+=2)W.push((s.charCodeAt(at+k)&255)<<8|(k+1<n?s.charCodeAt(at+k+1)&255:0));
      var sig=W.concat([0,0,0,0,0,0,0,0]).slice(0,8).join(',');
      if(same>=0&&sig===last){if(same===0){O.push('*');same=1}continue}
      var first=true;
      for(var cv=1;cv<64;cv<<=1){
        if(!(cv&conv))continue;
        O.push((first?putn(at,base,7)+' ':'\t')+W.map(function(w){return putx(w,cv)}).join(' '));
        first=false;
      }
      same=0;last=sig;
    }
    O.push(putn(Math.max(s.length,addr),base,7));
    P.say(O.map(P.detab));
  }
  function offset(s){
    if(s.charAt(0)==='+')s=s.slice(1);
    if(s.charAt(0)==='x'){s=s.slice(1);base=16}else if(s.slice(0,2)==='0x'){s=s.slice(2);base=16}else if(s.charAt(0)==='0')base=8;
    if(s.indexOf('.')>=0)base=10;
    var v=0,i=0;
    for(;i<s.length;i++){var d=s.charAt(i);if(/\d/.test(d))v=v*base+ +d;else if(/[a-f]/.test(d)&&base===16)v=v*base+d.charCodeAt(0)-87;else break}
    if(s.charAt(i)==='.')i++;
    if(/[bB]/.test(s.charAt(i)))v*=512;
    addr=v;
  }
  var file=A.length&&A[0].charAt(0)!=='+'?A.shift():null,n;
  if(file!==null){n=P.unread(P.find(file));if(!n||n.prot){err('od: cannot open '+file);P.status(2);return}}
  if(A.length)offset(A[0]);
  if(file!==null)dump(n.type==='d'?'':P.bytes(n));
  else P.input([],function(L){dump(P.joined(L))});
});
/* ---------- tset: SGI's tset (tset.c 1.7, 1992), the 4.3BSD program on terminfo. The type: the one named, else TERM (not with -h), else
   /etc/ttytype's for the line (port 2: ?vt100, the ? asking "TERM = (vt100) " and taking Return for it); a -m mapping may change it. A type
   terminfo does not know is "Type x unknown", and with -s or -S asked for again from "unknown". It then sets the erase and kill
   characters (-e, -k) and tells them unless -Q ("Erase set to control-X"; nothing when they stay what IRIX's termio.h has, ^H and ^U),
   sends the type's initialization (not with -I) and lets the terminal settle a second. -s writes the commands that put TERM in the
   environment, for csh when SHELL ends in csh; -S just the type; - writes the type, -r tells it. The guest's .login does eval `tset -s -Q` ---------- */
var TERMINFO=null; /* the names in /usr/lib/terminfo as IRIX 4.0.5 ships it, and p9, this terminal's own entry */
function knownTerm(t){
  if(!TERMINFO){TERMINFO=new Set('100 1520 1521 1620 1620-m8 1640 1640-m8 1700 1line 1linepty 2300 2300-x40 2350 2350-x40 2397 2397a 2500 2621 2621-48 2621-a 2621a 2621A 2621b 2621-ba 2621b-kx 2621b-kx-p 2621b-p 2621-fl 2621k45 2621-nl 2621nl 2621-nt 2621nt 2621p 2621P 2621p-a 2621-pb 2621-wl 2621wl 2622 2622a 2623 2623a 2624 2624-10p 2624-4p 2624a 2624a-10p 2624b 2624b-10p 2626 2626-12 2626-12-s 2626-12x40 2626a 2626A 2626-ns 2626p 2626P 2626-s 2626-x40 2640 2640a 2640b 2644a 2645 2648 2648a 2648A 300 300s 3045 31 3101 33 333 35 36 37 380 382 386at 386AT 386at-m 386AT-M 3a 3a+ 40 400 4012 4013 4014 4014-sm 4015 4015-sm 4023 4024 4025 4025-17 4025-17-ws 4025-17ws 4025cu 4025-ex 4025ex 4027 4027-17 4027-17-ws 4027cu 4027-ex 4080 4105 4105-30 4107 4109 4112 4112-5 4112-d 4112-nd 4113 4114 4115 42 4205 42-nl 43 4410 4410-nfk 4410-nsl 4410v1 4410v1-w 4410-w 4415 4415+nl 4415-nl 4415-rv 4415-rv-nl 4415-w 4415-w-nl 4415-w-rv 4415-w-rv-nl 4418 4418-w 4420 4424 4424-1 4424-3 4425 4425-fk 4425-nl 4425-nl-w 4425-w 4425-w-fk 4426 450 500 505 5051 505-22 505-24 510a 510A 510d 510D 513 513bct 513-page 5310 5320 5410 5410-nfk 5410-nsl 5410v1 5410v1-w 5410-w 5418 5418-w 5420 5420_2 5420_2-w 5420+nl 5420-nl 5420-rv 5420-rv-nl 5420-w 5420-w-nl 5420-w-rv 5420-w-rv-nl 5425 5425-fk 5425-nl 5425-nl-w 5425-w 5425-w-fk 5430 5430-22 5430-24 5520 5620 5620-24 5620-34 5630 5630-24 5630DMD 5630DMD-24 605 605bct 605bct-w 605-w 610 610-103k 610-103k-w 610bct 610bct-103k 610bct-103k-w 610bct-w 610-w 615 615-103k 615-103k-w 615mt 615mt-103k 615mt-103k-w 615mt-w 615-w 620 620-103k 620-103k-w 620mtg 620mtg-103k 620mtg-103k-w 620mtg-w 620-w 630 6300+ 6300plus 6300PLUS 630-24 630MTG 630MTG-24 7300 735 743 745 7900 7900i 7900i-na 7900iv 7900-na 7901 8001 8510 912 9122p 912-2p 912b 912c 912cc 920 9202p 920-2p 920b 920c 925 950 9502p 950-2p 9504p 950-4p 950-rv 950rv 950-rv-2p 950rv2p 950-rv-4p 950rv4p a980 aa aaa aaa-18 aaa18 aaa-18-rv aaa-20 aaa20 aaa-22 aaa22 aaa-24 aaa24 aaa-24-rv aaa-26 aaa26 aaa-28 aaa28 aaa-29 aaa29 aaa-29-ctxt aaa-29-np aaa-29-rv aaa-29-rv-ctxt aaa-30 aaa30 aaa-30-ctxt aaa-30-rv aaa-30-rv-ctxt aaa-30-s aaa-30-s-ctxt aaa-30-s-rv aaa-30-s-rv-ct aaa-30-srvctxt aaa-36 aaa36 aaa-36-rv aaa-40 aaa40 aaa-40-rv aaa-48 aaa48 aaa-48-rv aaa-59 aaa59 aaa-60 aaa60 aaa-60-rv aaa-60-s aaa-60-s-rv aaa-60-s-rv-de aaa-60-s-rvdec aaa-ctxt aaa-db aaadb aaa+dec aaa+rv aaa-rv aaa-rv-ctxt aaa-rv-unk aaa-s aaa-s-ctxt aaa-s-rv aaa-s-rv-ctxt aaa+unk aaa-unk act4 act5 act5-s act5s addrinfo adm1 adm1a adm2 adm21 adm3 adm31 adm36 adm3a adm3a+ adm3aplus adm42 adm42-nl adm5 aed aed512 agile agiles aj aj830 aj832 alto-h19 altoh19 alto-heath altoheath ambas ambassador ampex ampex175 ampex175-b annarbor ansi ansi+arrows ansi+cup ansi+erase ansi+idc ansi+idl ansi+idl1 ansi+inittabs ansi+local ansi+local1 ansi+pp ansi+rca ansi+rep ansi+sgr ansi+sgrbold ansi+sgrdim ansi+sgrso ansi+sgrul ansi+tabs apple apple-soroc apple-v80 arpanet at386 AT386 at386-m AT386-M att2300 ATT2300 att2300-x40 ATT2300-x40 att2350 ATT2350 att2350-x40 ATT2350-x40 att4410 ATT4410 att4410-nfk ATT4410-nfk att4410-nsl ATT4410-nsl att4410v1 ATT4410v1 att4410v1-w ATT4410v1-w att4410-w att4415 ATT4415 att4415+nl att4415-nl ATT4415+nl ATT4415-nl att4415-rv ATT4415-rv att4415-rv-nl ATT4415-rv-nl att4415-w ATT4415-w att4415-w-nl ATT4415-w-nl att4415-w-rv ATT4415-w-rv att4415-w-rv-n ATT4415-w-rv-n att4418 ATT4418 att4418-w ATT4418-w att4424 ATT4424 att4424-1 ATT4424-1 att4425 ATT4425 att4425-fk att4425-nl ATT4425-nl att4425-nl-w ATT4425-nl-w att4425-w ATT4425-w att4425-w-fk ATT4425-w-fk att4426 ATT4426 att500 ATT500 att510a att510d att513 ATT513 att513-page att5310 ATT5310 att5320 ATT5320 att5410 ATT5410 att5410-nfk ATT5410-nfk att5410-nsl ATT5410-nsl att5410v1 ATT5410v1 att5410v1-w ATT5410v1-w att5410-w ATT5410-w att5418 ATT5418 att5418-w ATT5418-w att5420 ATT5420 att5420_2 ATT5420_2 att5420_2-w ATT5420_2-w att5420+nl att5420-nl ATT5420+nl ATT5420-nl att5420-rv ATT5420-rv att5420-rv-nl ATT5420-rv-nl att5420-w ATT5420-w att5420-w-nl ATT5420-w-nl att5420-w-rv ATT5420-w-rv att5420-w-rv-n ATT5420-w-rv-n att5425 ATT5425 att5425-nl ATT5425-nl att5425-nl-w ATT5425-nl-w att5425-w ATT5425-w att5425-w-fk ATT5425-w-fk att5620 ATT5620 att5620-24 ATT5620-24 att5620-34 ATT5620-34 att605 ATT605 att605-w ATT605-w att610 ATT610 att610-103k ATT610-103k att610-103k-w ATT610-103k-w att610-w ATT610-w att615 ATT615 att615-103k ATT615-103k att615-103k-w ATT615-103k-w att615-w ATT615-w att620 ATT620 att620-103k ATT620-103k att620-103k-w ATT620-103k-w att620-w ATT620-w att630 att630-24 attgeneric attis513-pfk avt avt-ns avt-rv avt-rv-ns avt-rv-s avt-rv-w avt+s avt-s avt-s-rv avt-w avt-w-ns avt-w-rv avt-w-rv-ns avt-w-rv-s avt-w-s avt-w-s-rv bantam bc bct500 BCT500 bct510a bct510d beacon beacon-s beehive4 beehiveIIIm bg1.25 bg1.25nv bg1.25rv bg2.0 bg2.0nv bg2.0rv bg3.10 bg3.10nv bg3.10rv bgn bgnv bgrv bh3m bh4 bitgraph blit blitlayer bussiplexer c100 c100-1p c1004p c100-4p c100-rv c100rv c100-rv-4p c100rv4p c100-rv-4p-na c100rv4pna c100-rv-4p-pp c100rv4ppp c100-rv-na c100rvna c100-rv-pp c100rvpp c100rvs c100s c104 c108 c108-4 c108-4p c108-4p-acs c108-8 c108-8p c108-8p-acs c108-8p-na c108-8p-rv-na c108+acs c108-na c108-na-8p c108-na-acs c108-rv c108-rv-4p c108-rv-4p-acs c108-rv-8p c108-rv-8p-acs c108-rv-na c108-rv-na-8p c108-rv-na-acs c108-w c108-w-8p c108-w-acs c5 c721 c721-w ca22851 carlock cbblit cb-unix cbunix cdc cdc456 cdc456tst cdc721 cdc721-w cdc722 cdc722-30 cdi cdi1203 cg7900 chromatics ci8510 citoh citoh-6lpi citoh-8lpi citoh-comp citoh-elite citoh-pica citoh-prop citoh-ps coherent colorscan compucolor2 concept concept100 concept100-rv concept108 concept108-4p concept108-8p concept108-na- concept108na8p concept108-rv- concept108rv4p concept108-w-8 concept108-w8p concept-avt conceptavt cops cops-10 cops10 cs10 cs10-w ct82 ct8500 ctrm d100 d132 d200 d80 d800 datagraphix datakit datamedia2500 datapoint dataspeed40 dd5000 de decwriter delta de-nroff deroff dg dg6053 diablo diablo-m8 dialogue dialogue80 dialup digilog direct direct800 dm1520 dm1521 dm2500 dm3025 dm3045 dm80 dm80-w dmd dmd-24 dmd-34 dmdt80 dmdt80-w dp3 dp3360 ds40 ds40-2 dt80 dt80-w dtc dtc300s dtc382 dumb dw dw1 dw2 dw3 dw4 emots env230 envision230 ep40 ep4000 ep4080 ep48 ergo4000 esprit ethernet ex3000 exidy exidy2500 f100 f100-rv f110 f110-14 f110-14w f110-w f1720 f1720a f200 f200vi f200vi-w f200-w falco falco-p falco-tsl-1sp fixterm fortune fox freedom freedom100 freedom110 freedom200 freedom-rv fviewpoint gigi gs5430 gs5430-22 gs5430-24 gs6300 gsi gt100 gt100a gt40 gt42 guru guru-24 guru-33 guru-33-rv guru-33-s guru-44 guru-44-s guru-76 guru-76-lp guru-76-s guru-76-w guru-76-wm guru-76-w-s guru-lp guru-nctxt guru+rv guru-rv guru+s guru-s guru+unk h1000 h1420 h1500 h1510 h1510t h1520 h1552 h1552-rv h19 h19-a h19a h19A h19-b h19b h19-bs h19bs h19-pb h19-smul h19-u h19u h2000 h89 heath heath-19 heath-ansi heathkit heathkit-a hewlett-packar hewlettpackard hp hp110 hp150 hp2382 hp2382a hp2397 hp2397a hp2621 hp2621-48 hp2621-a hp2621a hp2621A hp2621a-a hp2621b hp2621-ba hp2621b-kx hp2621b-kx-p hp2621b-p hp2621-fl hp2621-k45 hp2621k45 hp2621-nl hp2621nl hp2621-nt hp2621nt hp2621p hp2621p-a hp2621-pb hp2621-wl hp2621wl hp2622 hp2622a hp2623 hp2623a hp2624 hp2624-10p hp2624a hp2624a-10p hp2624b hp2624b-10p hp2624b-10p-p hp2624b-4p hp2624b-4p-p hp2624b-p hp2626 hp2626-12 hp2626-12-s hp2626-12x40 hp2626a hp2626-ns hp2626p hp2626-s hp2626-x40 hp262x hp2640a hp2640b hp2644a hp2645 hp2648 hp2648a hp45 hp+arrows hp+color hp+labels hp+pfk+arrows hp+pfk+cr hp+pfk-cr hp+printer i100 i3101 i400 ibm ibm3101 ibm5051 ibm-pc ibmpc ibm-system1 infoton infotonKAS intertec intertube intertube2 intext intext2 intextii ips iq120 iq140 iris iris40 iris-ansi iris-ansi-24 iris-ansi-24-net iris-ansi-66 iris-ansi-66-net iris-ansi-net iris-ansi-nowrap iris-tp isc isc8001 it it2 jerq k45 klc ktm la120 lp lpr m-100 m100 m8 mdl110 megatek memhp microb microbee microkit microterm microterm5 mime mime1 mime2 mime2a mime2a-s mime2as mime2a-v mime2av mime314 mime-3a mime-3ax mime-adm3a mime-adm3ax mime-fb mimefb mime-hb mimehb mimei mimeii mime-na mime-pb minansi mkt mm3 mm314 mransi mw2 MZ ncr7900 ncr7900i ncr7900i-na ncr7900iv ncr7900-na ncr7901 nec net netronics netty netty-Tabs netty-vi network netx newhp newhpkeyboard nuc nucterm o31 oadm31 oblit oc100 oconcept ofortune ofos ojerq omron one_line one_linepty osborne osborne1 otty5410 otty5420 ovi300 owl ozzie patch patchboard pbox pc pc52 pc6300plus PC6300PLUS pc7300 PC7300 pc-coherent pc-venix pcz19 pe1100 pe1200 pe1251 pe550 pe6100 pe6300 pe6312 pe7000c pe7000m plasma plugboard print printer printerbox printing ps pt505 pt505-22 pt505-24 pty qms-diablo qume qume5 ramtek rayterm reach regent regent100 regent20 regent200 regent25 regent40 regent40+ regent40-s regent60 regent60-na rwsiris rwsiris24 s1500 sb sb1 sb2 sb3 sbg sbi sc410 sc415 scanset scanset-n screwpoint scrhp sexidy simterm smarterm smarterm-s smartvid smiris sol sol1 sol2 soroc spinwriter sun sun1 sun2 superbee superbrain sv40 sv80 switch swtp synertek system1 t10 t1061 t1061f t16 t3700 t3800 t500 tab tab132 tab132-rv tab132-w tab132-w-rv tec tec400 tec500 tek tek4012 tek4013 tek4014 tek4014-sm tek4015 tek4015-sm tek4023 tek4024 tek4025 tek4025-17 tek4025-17-ws tek4025-ex tek4027 tek4105 tek4105-30 tek4107 tek4109 tek4112 tek4112-5 tek4112-d tek4115 tek4205 teleray teleray3700 teletec televideo950 terak terminet terminet1200 terminet300 tex ti ti700 ti733 ti735 ti745 ti800 tn1200 tn300 trs-100 trs100 trs16 trs-80 trs80 trs80-1 trs80-100 trs80-16 ts-1 ts1 ts100 ts100-ctxt ts100-sp tty tty33 tty35 tty37 tty40 tty43 tty4420 tty4424 tty4424-1 tty4426 tty5410 tty5410-nfk tty5410-nsl tty5410v1 tty5410v1-w tty5410-w tty5420 tty5420+nl tty5420-nl tty5420-rv tty5420-rv-nl tty5420-w tty5420-w-nl tty5420-w-rv tty5420-w-rv-n tty5425 tty5425-fk tty5425-nl tty5425-nl-w tty5425-w tty5425-w-fk tty5620 ttydmd ttywilliams tvi tvi-2p tvi2p tvi803 tvi912 tvi9122p tvi912-2p tvi912b tvi912c tvi912cc tvi920 tvi9202p tvi920-2p tvi920b tvi920c tvi925 tvi950 tvi9502p tvi950-2p tvi9504p tvi950-4p tvi950-ap tvi950-b tvi950b tvi950-ns tvi950ns tvi950-rv tvi950rv tvi950-rv-2p tvi950rv2p tvi950-rv-4p tvi950rv4p ubell ubellchar unitrm18 unix_pc unixpc unknown uts30 v50am v5410 v90 vanilla vc103 vc203 vc303 vc303-a vc403a vc404 vc404-na vc404-s vc404-s-na vc415 venix vi200 vi200-f vi200-ic vi200-rv vi200-rv-ic vi300 vi300-aw vi300-rv vi300-ss vi50 vi550 vic vic20 viewpoint viewpoint-90 virtual visual visual50 vitty vk100 vs100 vs100s vt100 vt100-am vt100am vt100-bot-s vt100-nam vt100nam vt100-nam-w vt100-nav vt100-nav-w vt100-np vt100-s vt100s vt100-s-bot vt100-s-top vt100-top-s vt100-w vt100w vt100-w-am vt100-w-nam vt100-w-nav vt125 vt132 vt220 vt50 vt50h vt52 vt-61 vt61 vt61.5 wsiris wsiris24 wy100 wy-50 wy50 wyse-50 wyse50 x1700 x1720 x1750 x820 xitex xl83 xtalk xterm xterms ya z19 z29 z29b z30 zen30 zenith zenith29'.split(' '));TERMINFO.add('p9')}
  return TERMINFO.has(t);
}
cmd('tset','/bin',function(a,raw,words){
  var w=words.slice(1),USAGE='usage: tset [-] [-hrsuIQS] [-eC] [-kC] [-m [ident][test speed]:type] [type]',o={maps:[]},type=null,def=null,i,bad=null;
  function fatal(m,x){bad=[m+x,USAGE]}
  function ch(s,dflt){ /* -e and -k: ^X a control character, ^? delete */
    if(!s)return dflt;
    if(s.charAt(0)==='^'&&s.length>1)return s.charAt(1)==='?'?'\x7f':String.fromCharCode(s.charCodeAt(1)&31);
    return s.charAt(0);
  }
  function next(){if(i+1>=w.length){fatal('Too few args: ',w[i]);return null}if(w[i+1].charAt(0)==='-'){fatal('Unexpected arg: ',w[i+1]);return null}return w[++i]}
  for(i=0;i<w.length&&!bad;i++){
    var p=w[i];
    if(p.charAt(0)!=='-'){def=p;continue}
    if(p==='-'){o.report=true;continue}
    for(var k=1;k<p.length&&!bad;k++){
      var f=p.charAt(k),rest=p.slice(k+1);
      if(/[hrsuIQS]/.test(f)){o[f]=true;continue}
      if(f==='e'||f==='E'||f==='k'){
        var c=rest.charAt(0)==='^'&&rest.length>1?rest.slice(0,2):rest.charAt(0);
        o[f==='k'?'kill':'erase']=ch(c,f==='k'?'\x18':-1);if(f==='E')o.special=true;
        k+=c.length;continue;
      }
      if(f==='m'||f==='d'||f==='p'||f==='a'){
        var m=rest||next();if(m===null)break;
        if(f!=='m'){o.maps.push({id:{d:'dialup',p:'plugboard',a:'arpanet'}[f],test:'',type:m});k=p.length;continue}
        var mm=/^([A-Za-z0-9]*)([<>=@!]*)(B?[\d.]*|exta|extb)(?::(.*))?$/.exec(m);
        if(mm&&mm[4]===undefined){var t2=next();if(t2===null)break;mm[4]=t2.replace(/^:/,'')}
        if(mm)o.maps.push({id:mm[1],test:mm[2],speed:mm[3].replace(/^B/,''),type:mm[4]});
        k=p.length;continue;
      }
      fatal('Bad flag -',f);
    }
  }
  if(bad){P.say(bad.map(function(l){return [l,'err']}));P.status(1);return}
  var sh=P.env.SHELL||'',csh=/csh$/.test(sh),set=o.s||o.S;
  type=def&&!o.maps.length?def:(!o.h&&P.env.TERM)||null;
  if(!type){ /* /etc/ttytype: the line's own */
    var tt=P.find('/etc/ttytype',true);
    (tt&&tt.type==='f'?P.text(tt):[]).forEach(function(l){var x=l.trim().split(/\s+/);if(!type&&x[1]==='ttyd2')type=x[0]});
  }
  if(!type)type='unknown';
  if(o.maps.length){ /* the first mapping that holds: its identifier (none: any) and its test of the line's speed */
    if(def)o.maps.push({id:'',test:'',type:def});
    var sp=P.baud()||9600,ask=type.charAt(0)==='?',bare=type.replace(/^\?/,'');
    o.maps.some(function(m){
      if(m.id&&m.id!==bare)return false;
      if(m.test&&m.speed){var n=parseFloat(m.speed),not=/!/.test(m.test),r=(/>/.test(m.test)&&sp>n)||(/[=@]/.test(m.test)&&sp===n)||(/</.test(m.test)&&sp<n);if(not?r:!r)return false}
      type=m.type;return true;
    });
    if(ask&&type===bare)type='?'+type;
  }
  var asked=false;
  function settle(){
    var erase0='\b',kill0='\x15';
    function rep(name,n,old){
      if(o.Q||(n===old&&n===(name==='Erase'?erase0:kill0)))return;
      P.typeLine(name+(n===old?' is ':' set to ')+(n==='\x7f'?'delete':n<' '?'control-'+String.fromCharCode(n.charCodeAt(0)^64):n),'err');
    }
    if(!o.report||o.r||set){
      var e=o.erase===-1?'\b':o.erase||erase0,kl=o.kill||kill0;
      rep('Erase',e,erase0);rep('Kill',kl,kill0);
      if(P.irixTermio){var TL=P.irixTermio();if(o.erase!==undefined)TL.cc[2]=e.charCodeAt(0);if(o.kill!==undefined)TL.cc[3]=kl.charCodeAt(0)}
      if(!o.I)P.pause(1000); /* the initialization sent, a carriage return, and a second for the terminal to settle */
    }
    if(set){
      /* tset.c's own strings, in the 4.3BSD order: for csh the type and a blank, then with -s ";" (so "setenv TERM p9 ;"); -S
         leaves just "p9 ", the line open; for sh both write "export TERM;" and "TERM=p9;" */
      if(!csh)P.say(['export TERM;','TERM='+type+';']);
      else if(o.s)P.say(['set noglob;','setenv TERM '+type+' ;','unset noglob;']);
      else{var O=[type+' '];O.open=true;P.say(O)}
    }
    else if(o.report)P.typeLine(type);
    if(o.r)P.typeLine('Terminal type is '+type,'err');
  }
  (function check(){
    if(type.charAt(0)==='?'||asked){
      var t0=type.replace(/^\?/,'')||'unknown';
      P.ask('TERM = ('+t0+') ',function(l){
        if(l===P.INT)return;
        type=l&&l.trim()?l.trim():t0;asked=false;
        if(!knownTerm(type)){P.typeLine('Type '+type+' unknown','err');if(!set){P.status(1);return}type='unknown';asked=true;check();return}
        settle();
      });
      return;
    }
    if(!knownTerm(type)){P.typeLine('Type '+type+' unknown','err');if(!set){P.status(1);return}type='unknown';asked=true;check();return}
    settle();
  })();
});
})(window.Phosphor);
