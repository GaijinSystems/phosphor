/* PHOSPHOR-9 terminal: machine "bsd-1987", programs of 4.3BSD that only load when first run (later.js lists them): mesg, write,
   passwd, users, groups, more, diff, od and netstat. Each does what its 4.3BSD source (bin, usr.bin, ucb) does, in its words, within what the file
   system here has.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
function cmd(name,path,run){P.command({names:[name],path:path,noHelpFlag:true,run:run})}
function err(t){P.typeLine(t,'err')}
function st(n){P.queue(function(){P.status(n)})}
function pwnam(u){return P.colonRows('/etc/passwd').filter(function(r){return r[0]===u})[0]||null}
function myUid(){if(P.isRoot())return 0;var r=pwnam(P.st.user);return r?+r[2]:9}
function sub(line,then){var back=P.keep();P.exec(line);P.queue(function(){var s=P.statusNow();back();then(s)},true)} /* a command run as a child process */
/* who is on (/etc/utmp): the operator on the console, you on tty02 */
function utmp(){return [{n:P.st.owner,l:'console'},{n:P.st.user,l:'tty02'}]}
function ttyOk(t){return !!t&&(t.mode||'').charAt(5)==='w'} /* login.c leaves the terminal 0620, group tty: mesg is that group's write bit (020) */

/* ---------- mesg: usr.bin/mesg.c, on the terminal of its error output: with no argument it says which, on its error output, and its status
   is 1 for n ---------- */
cmd('mesg','/usr/bin',function(a){
  var t=P.find('/dev/tty02',true),m=t&&t.mode||'crw--w----';
  if(!a.length){var y=ttyOk(t);err(y?'is y':'is n');P.status(y?0:1);return}
  var c=a[0].charAt(0);
  if(c==='y'){if(t)t.mode=m.slice(0,5)+'w'+m.slice(6);P.status(0);return}
  if(c==='n'){if(t)t.mode=m.slice(0,5)+'-'+m.slice(6);P.status(1);return}
  err('mesg: usage: mesg [y] [n]');P.status(255);
});

/* ---------- write: bin/write.c. Your own terminal must let the group write (mesg y); the one written to as well, else "Permission
   denied". What you type goes there a line at a time until end of file (^D) or an interrupt, then EOF; !command runs a command.
   To your own terminal it all comes back to you ---------- */
cmd('write','/bin',function(a){
  if(!a.length){err('Usage: write user [ttyname]');P.status(1);return}
  var him=a[0],tty=a[1],me=P.st.user,cnt=0,his=tty?'/dev/'+tty:'';
  if(!ttyOk(P.find('/dev/tty02',true))){err('write: You have write permission turned off');if(!P.isRoot()){P.status(1);return}}
  utmp().forEach(function(u){
    if(him!=='-'&&u.n===him.slice(0,8)&&(!tty||tty===u.l)){cnt++;if(!his)his='/dev/'+u.l}
  });
  if(!cnt){err('write: '+him+' not logged in'+(tty?' on that tty':''));P.status(1);return}
  var t=P.find(his,true);
  if(!t){err('write: No such tty');P.status(1);return}
  if(!ttyOk(t)&&!P.isRoot()){err('write: Permission denied');P.status(1);return}
  var self=his==='/dev/tty02',d=P.now();
  function there(l){if(self)P.typeLine(l)}
  if(self){P.typeLine('');P.typeLine('Message from '+me+'@'+P.st.hostname+' on tty02 at '+d.getHours()+':'+P.p2(d.getMinutes())+' ...');P.bell&&P.bell()}
  (function more(){
    P.ask('',function(l){
      if(l===null||l===P.INT){there('EOF');P.status(0);return} /* eof(): end of file, or the interrupt sigs() sends there */
      if(l.charAt(0)==='!'){sub(l.slice(1),function(){P.typeLine('!');more()});return}
      there(l);more();
    },true);
  })();
});

/* ---------- passwd: bin/passwd.c. Its prompts and its checks; the new password is never written: like 4.3BSD's passwd finding its lock
   /etc/ptmp already there (another passwd running), it says the password file is busy and changes nothing ---------- */
cmd('passwd','/bin',function(a){
  var A=a.slice(),fn=false,sh=false;
  while(A.length&&A[0].charAt(0)==='-'){
    var o=A.shift().slice(1);
    for(var i=0;i<o.length;i++){
      if(o.charAt(i)==='f'){if(sh){err('passwd: Only one of -f and -s allowed.');P.status(1);return}fn=true}
      else if(o.charAt(i)==='s'){if(fn){err('passwd: Only one of -f and -s allowed.');P.status(1);return}sh=true}
      else{err('passwd: -'+o.charAt(i)+': unknown option.');P.status(1);return}
    }
  }
  var uname=A[0];
  if(!uname){uname=P.st.user;P.typeLine('Changing '+(fn?'finger information':sh?'login shell':'password')+' for '+uname+'.')} /* getlogin() */
  var pw=pwnam(uname),u=myUid();
  if(!pw){err('passwd: '+uname+': unknown user.');P.status(1);return}
  if(u!==0&&u!==+pw[2]){P.typeLine('Permission denied.');P.status(1);return}
  function busy(){err('passwd: password file busy - try again.');P.status(1)}
  if(sh){ /* getloginshell(): the shells /etc/shells allows */
    P.ask('Old shell: '+(pw[6]||'/bin/sh')+'\nNew shell: ',function(l){
      if(l===P.INT){P.status(1);return}
      if(!l||l===(pw[6]||'/bin/sh')){P.typeLine('Login shell unchanged.');P.status(1);return}
      if(['/bin/sh','/bin/csh'].indexOf(l)<0){P.typeLine(l+' is unacceptable as a new shell.');P.status(1);return}
      busy();
    });
    return;
  }
  if(fn){P.typeLine("Default values are printed inside of '[]'.");P.typeLine('To accept the default, type <return>.');P.typeLine("To have a blank entry, type the word 'none'.");
    var F=['Name','Room number (Exs: 597E or 197C)','Office Phone (Ex: 6426000)','Home Phone (Ex: 9875432)'],k=0,ch=false;
    (function next(){
      if(k>=F.length){if(!ch){P.typeLine('Finger information unchanged.');P.status(1)}else busy();return}
      if(!k)P.typeLine('');
      P.ask(F[k++]+' []: ',function(l){if(l===P.INT){P.status(1);return}if(l)ch=true;next()});
    })();
    return;
  }
  var insist=0;
  function newpw(){
    P.ask('New password:',function(w){
      if(w===P.INT){P.status(1);return}
      w=w||'';
      if(!w.length){P.typeLine('Password unchanged.');P.status(1);return}
      var f=0,ok=false;
      for(var i=0;i<w.length;i++){var c=w.charAt(i);f|=c>='a'&&c<='z'?2:c>='A'&&c<='Z'?4:c>='0'&&c<='9'?1:8}
      if(f>=7&&w.length>=4)ok=true;
      if((f===2||f===4)&&w.length>=6)ok=true;
      if((f===3||f===5||f===6)&&w.length>=5)ok=true;
      if(!ok&&insist<2){P.typeLine('Please use '+(f===1?'at least one non-numeric character':'a longer password')+'.');insist++;newpw();return}
      P.ask('Retype new password:',function(r){
        if(r===P.INT){P.status(1);return}
        if((r||'')!==w){P.typeLine('Mismatch - password unchanged.');P.status(1);return}
        busy();
      },true,true);
    },true,true);
  }
  if(pw[1]&&u!==0){P.ask('Old password:',function(o){if(o===P.INT){P.status(1);return}P.typeLine('Sorry.');P.status(1)},true,true);return}
  newpw();
});

/* ---------- diff: bin/diff (diffreg.c), Hunt and McIlroy's way as V7's diff has it, which 4.3BSD's normal output keeps: -e an ed
   script, -f the same forwards, -b blanks count as one. A file it cannot read is perror()'d. (Its -c, -h and folder comparisons are
   not here) ---------- */
cmd('diff','/bin',function(a,raw,words){
  var A=words.slice(1),opt=0,bflag=false;
  function mesg(s){err('diff: '+s)}
  if(A.length>2&&A[0].charAt(0)==='-'){for(var k=1;k<A[0].length;k++){var c=A[0].charAt(k);if(c==='e')opt=-1;else if(c==='f')opt=1;else if(c==='b')bflag=true}A.shift()}
  if(A.length!==2){mesg('two filename arguments required');P.status(2);return}
  function fname(a1,a2){var n=P.find(a1);if(n&&n.type==='d')return a1+'/'+a2.slice(a2.lastIndexOf('/')+1);return a1}
  var f1=fname(A[0],A[1]),f2=fname(A[1],f1);
  function lines(f,then){
    if(f==='-'){P.input([],function(L){then(L.open?L.slice(0,-1):L)});return}
    var n=P.unread(P.find(f));
    if(!n||n.prot||n.type==='d'){err('diff: '+f+': '+(n&&n.type==='d'?'Is a directory':n?'Permission denied':P.why(f)));P.status(2);return}
    var T=P.text(n);then(T.open?T.slice(0,-1):T);
  }
  lines(f1,function(L0){lines(f2,function(L1){diff(L0,L1)})});
  function key(l){return bflag?l.replace(/[ \t]+$/,'').replace(/[ \t]+/g,' '):l}
  function diff(L0,L1){
    var ids=new Map(),F=[L0,L1].map(function(L){return [null].concat(L.map(function(l){var q=key(l);if(!ids.has(q))ids.set(q,ids.size+1);return ids.get(q)}))});
    var len=[L0.length,L1.length],pref=0,suff=0,i,j;
    while(pref<len[0]&&pref<len[1]&&F[0][pref+1]===F[1][pref+1])pref++;
    while(suff<len[0]-pref&&suff<len[1]-pref&&F[0][len[0]-suff]===F[1][len[1]-suff])suff++;
    var S=[0,1].map(function(j){var n=len[j]-pref-suff,s=[{serial:0,value:0}];for(var i=1;i<=n;i++)s.push({serial:i,value:F[j][pref+i]});return s}),sl=[S[0].length-1,S[1].length-1];
    function cmp(x,y){return x.value-y.value||x.serial-y.serial}
    var a0=S[0].slice(1).sort(cmp),b0=S[1].slice(1).sort(cmp),sa=[S[0][0]].concat(a0),sb=[S[1][0]].concat(b0);
    /* equiv() */
    var member=[],n=sl[0],m=sl[1];i=1;j=1;
    while(i<=n&&j<=m){if(sa[i].value<sb[j].value)sa[i++].value=0;else if(sa[i].value===sb[j].value)sa[i++].value=j;else j++}
    while(i<=n)sa[i++].value=0;
    sb[m+1]={value:0,serial:0};
    j=0;
    while(++j<=m){member[j]=-sb[j].serial;while(sb[j+1].value===sb[j].value){j++;member[j]=sb[j].serial}}
    member[j]=-1;
    var cls=[];for(i=1;i<=n;i++)cls[sa[i].serial]=sa[i].value; /* unsort() */
    /* stone() */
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
    /* unravel() */
    var J=[];
    for(i=0;i<=len[0];i++)J[i]=i<=pref?i:i>len[0]-suff?i+len[1]-len[0]:0;
    for(var q=clist[klist[K]];q.y!==0;q=clist[q.pred])J[q.x+pref]=q.y+pref;
    /* output() and change() */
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

/* ---------- od: bin/od.c. 16 bytes a line, each conversion asked for on a line of its own (the first after the address, in octal),
   each field padded to the widest conversion's: -o shorts in octal (the default), -d unsigned decimal, -x hex, -i signed decimal,
   -b bytes in octal, -c characters, -a their names; a line the same as the one before is one * ---------- */
cmd('od','/bin',function(a){
  var A=a.slice(),F=[],showall=false;
  var T={a:{w:3,s:1,put:'a'},b:{w:3,s:1,r:8},c:{w:3,s:1,put:'c'},d:{w:5,s:2,r:10},o:{w:6,s:2,r:8},B:{w:6,s:2,r:8},x:{w:4,s:2,r:16},h:{w:4,s:2,r:16},i:{w:6,s:2,r:10,sg:true}};
  if(A.length&&A[0].charAt(0)==='-'){
    var p=A.shift();
    for(var i=1;i<p.length;i++){var c=p.charAt(i);if(c==='v'){showall=true;continue}if(!T[c]){P.typeLine('od: bad flag -'+c);P.typeLine('usage: od [-abcdfhilopswvx] [file] [[+]offset[.][b] [label]]');P.status(1);return}F.push(T[c])}
  }
  if(!F.length)F.push(T.o);
  var max=0;F.forEach(function(d){max=Math.max(max,Math.ceil(16/d.s)*(d.w+1))});
  var AN=['nul','soh','stx','etx','eot','enq','ack','bel',' bs',' ht',' nl',' vt',' ff',' cr',' so',' si','dle','dc1','dc2','dc3','dc4','nak','syn','etb','can',' em','sub','esc',' fs',' gs',' rs',' us',' sp'];
  function num(v,d){var s=(d.sg&&v>32767?v-65536:v).toString(d.r);return d.r===10?s.padStart(d.w):s.padStart(d.w,'0')}
  function cv(c){var e={0:'\\0',8:'\\b',12:'\\f',10:'\\n',13:'\\r',9:'\\t'}[c];return e!==undefined?e:c>31&&c<127?String.fromCharCode(c):c.toString(8).padStart(3,'0')}
  function dump(s){
    var O=[],last=null,same=-1,at=0;
    for(;at<s.length;at+=16){
      var n=Math.min(16,s.length-at),B=[];for(var k=0;k<16;k++)B.push(k<n?s.charCodeAt(at+k)&255:0);
      var sig=B.join(',');
      if(same>=0&&sig===last&&!showall){if(same===0){O.push('*');same=1}continue}
      F.forEach(function(d,j){
        var field=max/Math.ceil(16/d.s),o=j?'\t':at.toString(8).padStart(7,'0')+' ';
        for(var q=0;q<n;q+=d.s){
          var v=d.s===2?B[q]|B[q+1]<<8:B[q],t;
          if(d.put==='c')t=cv(v).padStart(d.w);else if(d.put==='a'){var c7=v&127;t=c7===127?'del':c7>32?'  '+String.fromCharCode(c7):AN[c7]}else t=num(v,d);
          o+=' '.repeat(Math.max(0,field-d.w))+t;
        }
        O.push(o);
      });
      same=0;last=sig;
    }
    O.push(s.length.toString(8).padStart(7,'0'));
    P.say(O.map(P.detab));
  }
  var file=A.length&&A[0].charAt(0)!=='+'?A.shift():null;
  if(file!==null){var n=P.find(file),r=n&&P.unread(n);if(!n||!r||n.prot){err(file+': '+(n?'Permission denied':P.why(file)));P.status(1);return}dump(n.type==='d'?'':P.bytes(n));return}
  P.input([],function(L){dump(P.joined(L))});
});

/* ---------- netstat: ucb/netstat. With no flags the sockets in use: here only the UNIX domain ones the daemons hold (lpd's
   /dev/printer, syslogd's /dev/log), as on a 4.3BSD machine with no connections open; -i the interfaces ---------- */
cmd('netstat','/usr/ucb',function(a){
  var fl=a.join('');
  if(/i/.test(fl)){
    P.say(['Name  Mtu   Network     Address      Ipkts   Ierrs Opkts   Oerrs Collis',
      'de0   1500  192.5.48    192.5.48.20  48211   0     35670   0     12    ',
      'lo0   1536  127         127.0.0.1    32      0     32      0     0     ']);
    return;
  }
  if(/r/.test(fl)){P.say(['Routing tables','Destination      Gateway              Flags    Refcnt Use        Interface','127.0.0.1        127.0.0.1            UH       1      32         lo0','192.5.48         192.5.48.20          U        3      35670      de0']);return}
  P.say(['Active UNIX domain sockets','Address  Type   Recv-Q Send-Q    Inode     Conn     Refs  Nextref Addr',
    '801cc08c stream      0      0 800762a0        0        0        0 /dev/printer','801ca18c dgram       0      0 800761f0        0        0        0 /dev/log']);
});

/* ---------- users: ucb/users.c, the names in /etc/utmp, sorted, on one line ---------- */
cmd('users','/usr/ucb',function(a){
  if(a.length){var f=P.find(a[0]);if(!f){err(a[0]+': '+P.why(a[0]));P.status(1);return}} /* another utmp file: only its being there counts here */
  P.typeLine(utmp().map(function(u){return u.n}).sort().join(' '));
});

/* ---------- groups: ucb/groups.c. Your own groups (getgroups: the one in /etc/passwd, then those /etc/group lists you in), or a user's
   from /etc/group, in its order ---------- */
cmd('groups','/usr/ucb',function(a){
  var G=P.colonRows('/etc/group');
  function name(gid){var g=G.filter(function(r){return +r[2]===gid})[0];return g?g[0]:String(gid)}
  function member(r,u){return (r[3]||'').split(',').indexOf(u)>=0}
  if(a.length){
    var pw=pwnam(a[0]);
    if(!pw){err('No such user');P.status(1);return}
    P.typeLine(G.filter(function(r){return +r[2]===+pw[3]||member(r,a[0])}).map(function(r){return r[0]}).join(' '));
    return;
  }
  var me=P.isRoot()?pwnam('root'):pwnam(P.st.user),L=[me?+me[3]:20];
  G.forEach(function(r){if(member(r,P.isRoot()?'root':P.st.user)&&L.indexOf(+r[2])<0)L.push(+r[2])});
  P.typeLine(L.map(name).join(' '));
});

/* ---------- more: ucb/more/more.c, on a 24-line terminal: 22 lines a screen after the first 23 (dlines = Lpp - 2), then
   --More--(n%) by the bytes read so far. space: the next screen, return: one more line, d or ^D: 11 more, q: quit. Several files: each
   after a ::::::::::::::  heading. A file that fits ends without asking. -s squeezes runs of blank lines to one. Into a pipe it just copies */
cmd('more','/usr/ucb',function(a){
  var squeeze=false,F=[];
  a.forEach(function(x){if(/^-/.test(x)){if(/s/.test(x))squeeze=true}else F.push(x)});
  var I=P.stdin();
  if(!F.length&&!I){err('Usage: more [-dfln] [+linenum | +/pattern] name1 name2 ...');P.status(1);return}
  function sq(L){if(!squeeze)return L;var o=[];L.forEach(function(l){if(l!==''||o[o.length-1]!=='')o.push(l)});return o}
  if(P.piped()){ /* no_tty: copies */
    if(!F.length){P.say(sq(I.splice(0)));return}
    F.forEach(function(f){var n=P.unread(P.find(f));if(n&&n.type!=='d')P.say(sq(P.text(n)))});
    return;
  }
  var J=[]; /* what is to be shown: [lines, name] */
  if(!F.length)J.push([sq(I.splice(0)),null]);
  else F.forEach(function(f){
    var n=P.find(f),r=n&&P.unread(n);
    if(!n){err(f+': '+P.why(f));return}
    if(n.type==='d'){J.push([['','*** '+f+': directory ***',''],f,true]);return}
    if(!r||n.prot){err(f+': Permission denied');return}
    if(n.bin){J.push([['','******** '+f+': Not a text file ********',''],f,true]);return}
    J.push([sq(P.text(n)),f]);
  });
  P.bsdMore(J.map(function(j){return {L:j[2]||F.length<2?j[0]:['::::::::::::::',j[1],'::::::::::::::'].concat(j[0]),pct:j[1]!==null,plain:!!j[2]}}));
});
P.bsdMore=function(J){ /* each {L: its lines, pct: its size is known, so the prompt says how far in; plain: a message, not paged} in turn; q ends them all */
  var quit=false;
  (function file(j){
    if(quit||j>=J.length)return;
    var L=J[j].L;
    if(J[j].plain){P.say(L);file(j+1);return}
    var total=L.reduce(function(t,l){return t+l.length+1},0),at=0,pos=0;
    (function screen(n){
      var S=L.slice(at,at+n);at+=S.length;S.forEach(function(l){pos+=l.length+1});
      P.say(S);
      if(at>=L.length){file(j+1);return}
      var k;
      P.queue(function(){return P.readKey('--More--'+(J[j].pct?'('+Math.floor(pos*100/total)+'%)':''),true).then(function(x){k=x})});
      P.queue(function(){
        if(k==='q'||k==='Q'||k==='C-c'){quit=true;return}
        screen(k==='Enter'?1:k==='d'||k==='C-d'?11:22);
      });
    })(23);
  })(0);
};
})(window.Phosphor);
