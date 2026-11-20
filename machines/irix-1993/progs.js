/* PHOSPHOR-9 terminal: machine "irix-1993", programs of IRIX that only load when first run (commands.js lists them): System V's
   find, diff, od, pg, id, logname, news, lp and lpstat, as their SVR3 sources do them, and from /usr/bsd more and netstat, and the C
   compiler's driver. Each in its own words, within what the file system here has.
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
function pager(J,prompt,keys){ /* each {L, pct} in turn */
  var quit=false;
  (function file(j){
    if(quit||j>=J.length)return;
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
        if(k==='q'||k==='Q'||k==='C-c'){quit=true;return}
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

/* ---------- cc: the MIPS C compiler's driver (the dev option is installed): a file it cannot find is said the way the driver says it;
   a source that is there is compiled and linked to a.out (or -o's name, -c an object), where the Graphics Library's calls are undefined
   unless -lgl_s is given. The program it makes is no more than a file here ---------- */
cmd('cc','/usr/bin',function(a){
  var src=a.filter(function(x){return /\.[cos]$/.test(x)});
  if(!src.length){err('cc: no source, object or ucode file specified');P.status(1);return}
  for(var i=0;i<src.length;i++){var n=P.find(src[i]);if(!n||n.type==='d'){err('cc: Error: '+src[i]+': No such file or directory');P.status(1);return}}
  var gl=src.some(function(f){return P.text(P.find(f)).some(function(l){return /gl\/gl\.h|winopen\s*\(/.test(l)})});
  if(gl&&a.indexOf('-lgl_s')<0){
    var U=[];src.forEach(function(f){P.text(P.find(f)).forEach(function(l){var re=/\b(prefsize|winopen|color|clear|swapbuffers|qread|qdevice|gconfig|doublebuffer|rectf|v3f|bgnline|endline)\s*\(/g,m;while((m=re.exec(l)))if(U.indexOf(m[1])<0)U.push(m[1])})});
    P.say([['ld:','err'],['Undefined:','err']].concat(U.map(function(u){return [u,'err']})));P.status(1);return;
  }
  var o=a.indexOf('-o'),out=o>=0&&a[o+1]?a[o+1]:'a.out';
  if(a.indexOf('-c')>=0){src.forEach(function(f){if(/\.c$/.test(f))P.writeFile(f.replace(/^.*\//,'').replace(/\.c$/,'.o'),[],false)});return}
  if(!P.writeFile(out,[],false)){err('ld: cannot create '+out);P.status(1);return}
  var made=P.find(out,true);if(made){made.bin=true;made.size=gl?28672:12288;made.mode='-rwxr-xr-x';made.cc=gl?'gl':'c'}
});
})(window.Phosphor);
