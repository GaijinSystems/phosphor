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
  if(file!==null){var n=P.find(file),r=n&&P.unread(n);if(!n||!r||r.prot){err(file+': '+(n?'Permission denied':P.why(file)));P.status(1);return}dump(n.type==='d'?'':P.bytes(n));return}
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


/* what a program writes, in order: its output (out, a stream that need not end in a newline), its errors (err, a line each), and the
   output of a command it pipes to (pipe: run once it has all of it, as at pclose); done(status) shows it all */
function outbuf(){
  var EV=[],ob='';
  function flush(){if(!ob)return;var R=ob.split('\n');if(R[R.length-1]==='')R.pop();else R.open=true;EV.push({o:R});ob=''}
  function show(){
    EV.forEach(function(x){
      if(x.o)P.say(x.o);
      else if(x.e!==undefined)P.typeLine(x.e,'err');
      else P.queue(function(){ /* the command reads what was written to it, from a file of its own in /tmp that goes again */
        var t='/tmp/.p'+Math.floor(Math.random()*1e6);
        if(!P.writeFile(t,x.T,false))return;
        var back=P.keep(),st=P.statusNow();P.exec(x.p+' < '+t);P.queue(function(){back();P.status(st);try{P.unlink(t)}catch(e){}},true);
      });
    });
    EV=[];
  }
  return {
    out:function(t){ob+=t},
    err:function(t){var i=ob.lastIndexOf('\n');if(i>=0){var k=ob.slice(i+1);ob=ob.slice(0,i+1);flush();ob=k}EV.push({e:t})},
    pipe:function(c,T){flush();EV.push({p:c,T:T})},
    flushNow:function(){flush();show()},
    done:function(st){flush();show();P.status(st)}
  };
}
/* ---------- sed: bin/sed (sed0.c, sed1.c), as 4.3BSD has it. The script is compiled first: -e script and -f file in turn, else the first
   argument; # n on a first line is -n. Its regular expressions are ed's, matched as its advance() matches them; ; may end a command, a
   } goes after one (the rest of its line is not read), a\ i\ c\ take the lines after them, r and w a file name to the end of the line.
   Its faults are kept: "Unknown flag" on its output, a last line with no newline at its end not read, N at the last line ending sed
   without printing it, and an empty match with g never ending (the line overflows) ---------- */
cmd('sed','/bin',function(a,raw,words){
  var argv=words.slice(),eargc=argv.length,ei=0,eflag=0,saveq=null,nflag=false,gflag=false,compfl=false,fin=null,fpos=0;
  var CGMES='command garbled: ',prog=[],labels=[{name:'',addr:-1,refs:[]}],depth=[],lastre=null,wfiles=[],seof='/',L='',cp=0;
  var O=outbuf(),out=O.out,warn=O.err,done=O.done;
  function Fatal(t){this.t=t}
  function die(t){throw new Fatal(t)}
  if(eargc===1){done(0);return}
  function rline(){ /* the next line of the script into L: -1 at its end */
    var q,o='',c;
    if(eflag){
      if(eflag>0){eflag=-1;if(eargc--<=0)throw new Fatal(null);q=argv[++ei]||'';saveq=null;var i=0;
        for(;;){if(i>=q.length){L=o;saveq=null;return 1}c=q.charAt(i++);if(c==='\\'){if(i>=q.length){L=o+c;saveq=null;return -1}o+=c+q.charAt(i++);continue}if(c==='\n'){L=o;saveq={s:q,i:i};return 1}o+=c}
      }
      if(!saveq)return -1;
      q=saveq.s;var j=saveq.i;
      for(;;){if(j>=q.length){L=o;saveq=null;return 1}c=q.charAt(j++);if(c==='\\'){var d=q.charAt(j++);o+=c+d;if(d==='0'){L=o;saveq=null;return -1}continue}if(c==='\n'){L=o;saveq={s:q,i:j};return 1}o+=c}
    }
    for(;;){
      if(fpos>=fin.length){L=o;return -1}
      c=fin.charAt(fpos++);
      if(c==='\\'){o+=c+(fpos<fin.length?fin.charAt(fpos++):'');continue}
      if(c==='\n'){L=o;return 1}
      o+=c;
    }
  }
  function ch(i){return i<L.length?L.charAt(i):'\0'}
  function compile(){ /* compile(): the RE from cp to seof; null for an empty one, false if it is bad */
    if(ch(cp)===seof){cp++;return null}
    var R={anch:false,n:[],nbra:0},sp=cp,lastep=-1,brk=[],closed=0,size=1,c;
    if(ch(sp)==='^'){R.anch=true;sp++}
    for(;;){
      if(size>=256){cp=sp;return false}
      c=ch(sp++);
      if(c===seof){cp=sp;if(brk.length)return false;return R}
      if(c!=='*')lastep=R.n.length;
      if(c==='\\'){
        c=ch(sp++);
        if(c==='('){if(R.nbra>=9){cp=sp;return false}brk.push(R.nbra);R.n.push({t:'bra',k:R.nbra++});size+=2;continue}
        if(c===')'){if(!brk.length){cp=sp;return false}R.n.push({t:'ket',k:brk.pop()});closed++;size+=2;continue}
        if(c>='1'&&c<='9'){if(c.charCodeAt(0)-49>=closed)return false;R.n.push({t:'back',k:c.charCodeAt(0)-49});size+=2;continue}
        if(c==='\n'||c==='\0'){cp=sp;return false}
        if(c==='n')c='\n';
        R.n.push({t:'chr',c:c});size+=2;continue;
      }
      if(c==='\0'||c==='\n'){cp=sp;return false}
      if(c==='.'){R.n.push({t:'dot'});size++;continue}
      if(c==='*'){
        if(lastep<0){R.n.push({t:'chr',c:'*'});size+=2;continue}
        var le=R.n[lastep];
        if(le.t==='ket'){cp=sp;return false}
        if(le.t!=='bra')le.star=true; /* \( * : CBRA|STAR is CBRA */
        continue;
      }
      if(c==='$'&&ch(sp)===seof){R.n.push({t:'dol'});size++;continue}
      if(c==='['){
        if(size+17>=256)die('RE too long: '+L);
        var set=new Uint8Array(128),neg=false,cstart;
        c=ch(sp++);if(c==='^'){neg=true;c=ch(sp++)}
        cstart=sp;
        do{
          if(c==='\0')die(CGMES+L);
          if(c==='-'&&sp>cstart&&ch(sp)!==']'){for(var k=L.charCodeAt(sp-2);k<L.charCodeAt(sp);k++)set[k&127]=1;c=ch(sp)}
          if(c==='\\'){c=ch(sp++);if(c==='n')c='\n'}
          set[c.charCodeAt(0)&127]=1;
        }while((c=ch(sp++))!==']');
        if(neg)for(var z=0;z<128;z++)set[z]^=1;
        set[0]=0;
        R.n.push({t:'ccl',set:set});size+=17;continue;
      }
      R.n.push({t:'chr',c:c});size+=2;
    }
  }
  function address(){ /* null: none; false: bad; 'empty': //; else the address */
    if(ch(cp)==='$'){cp++;return {t:'end'}}
    if(ch(cp)==='/'){seof='/';cp++;var r=compile();return r===false?false:r===null?'empty':{t:'re',re:r}}
    var m=/^\d+/.exec(L.slice(cp));
    if(m){cp+=m[0].length;return {t:'line',n:+m[0]}}
    return null;
  }
  var op=null;
  function label(){ /* a label: up to seven characters, to the end of the line */
    var s='';
    while(cp<L.length){s+=L.charAt(cp++);if(s.length>=8)die('Label too long: '+L)}
    return s;
  }
  function text(){ /* text(): leading blanks go; \c is c; after a newline, its blanks go too */
    var o='',q=cp;
    while(ch(q)==='\t'||ch(q)===' ')q++;
    for(;;){
      var c=ch(q++);
      if(c==='\\')c=ch(q++);
      if(c==='\0'){cp=q-1;return o}
      o+=c;
      if(c==='\n')while(ch(q)==='\t'||ch(q)===' ')q++;
    }
  }
  function wfile(name,msg){
    for(var i=0;i<wfiles.length;i++)if(wfiles[i]===name)return name;
    if(wfiles.length>=9)die('Too many files in w commands');
    if(!P.writeFile(name,[],false))die(msg+name);
    wfiles.push(name);return name;
  }
  function fcomp(){
    compfl=true;op=lastre;
    if(rline()<0)return;
    var first=true;
    if(L.charAt(0)==='#'){if(L.charAt(1)==='n')nflag=true;first=false}
    for(;;){
      if(!first&&rline()<0)break;
      first=false;cp=0;
      comp:for(;;){
        while(ch(cp)===' '||ch(cp)==='\t')cp++;
        if(ch(cp)==='\0'||ch(cp)==='#')break;
        if(ch(cp)===';'){cp++;continue}
        var r={ad1:null,ad2:null,neg:false},p=address();
        if(p===false)die(CGMES+L);
        if(p==='empty'){if(op)r.ad1={t:'re',re:op};else die('First RE may not be null')}
        else if(p){
          r.ad1=p;if(p.t==='re')op=p.re;
          if(ch(cp)===','||ch(cp)===';'){
            cp++;var q=address();
            if(q===false||q===null)die(CGMES+L);
            if(q==='empty')r.ad2={t:'re',re:op};else{r.ad2=q;if(q.t==='re')op=q.re}
          }
        }
        while(ch(cp)===' '||ch(cp)==='\t')cp++;
        var c;
        for(;;){
          c=ch(cp++);
          if(c==='!'){r.neg=true;continue}
          break;
        }
        switch(c){
        case '{':
          r.cmd='{';r.neg=!r.neg;depth.push(r);prog.push(r);
          if(ch(cp)==='\0')break comp;
          continue comp;
        case '}':
          if(r.ad1)die('No addresses allowed: '+L);
          if(!depth.length)die("Too many }'s");
          depth.pop().to=prog.length;
          break comp;
        case '=':if(r.ad2)die('Only one address allowed: '+L);r.cmd='=';break;
        case ':':
          if(r.ad1)die('No addresses allowed: '+L);
          while(ch(cp)===' ')cp++;
          var nm=label(),lb=labels.filter(function(x){return x.name===nm})[0];
          if(lb){if(lb.addr>=0)die('Duplicate labels: '+L)}else{lb={name:nm,refs:[]};labels.push(lb)}
          lb.addr=prog.length;
          break comp;
        case 'a':case 'i':case 'c':
          if(c!=='c'&&r.ad2)die('Only one address allowed: '+L);
          if(ch(cp)==='\\')cp++;
          if(ch(cp++)!=='\n')die(CGMES+L);
          r.cmd=c;r.text=text();break;
        case 'b':case 't':
          r.cmd=c;
          while(ch(cp)===' ')cp++;
          var bn=ch(cp)==='\0'?'':label(),bl=labels.filter(function(x){return x.name===bn})[0];
          if(!bl){bl={name:bn,addr:-1,refs:[]};labels.push(bl)}
          bl.refs.push(r);break;
        case 'r':
          if(r.ad2)die('Only one address allowed: '+L);
          if(ch(cp++)!==' ')die(CGMES+L);
          r.cmd='r';r.text=text();break;
        case 'q':if(r.ad2)die('Only one address allowed: '+L);r.cmd='q';break;
        case 'g':case 'G':case 'h':case 'H':case 'n':case 'N':case 'p':case 'P':case 'd':case 'D':case 'l':case 'x':r.cmd=c;break;
        case 's':
          r.cmd='s';seof=ch(cp++);
          var re=compile();
          if(re===false)die(CGMES+L);
          if(re===null){if(op)re=op;else die('First RE may not be null')}else op=re;
          r.re=re;
          var rhs=[],nb=re.nbra;
          for(;;){
            var x=ch(cp++);
            if(x==='\\'){x=ch(cp++);if(x>'0'&&x<='9'&&x.charCodeAt(0)-48>nb)die(CGMES+L);rhs.push(x>='1'&&x<='9'?{g:x.charCodeAt(0)-49}:{c:x});continue}
            if(x===seof)break;
            if(x==='\0')die(CGMES+L);
            rhs.push(x==='&'?{amp:true}:{c:x});
          }
          r.rhs=rhs;
          if(ch(cp)==='g'){cp++;r.g=true}else if(gflag)r.g=true;
          if(ch(cp)==='p'){cp++;r.p=1}
          if(ch(cp)==='P'){cp++;r.p=2}
          if(ch(cp)==='w'){cp++;if(ch(cp++)!==' ')die(CGMES+L);r.w=wfile(text(),'cannot open ')}
          break;
        case 'w':
          if(ch(cp++)!==' ')die(CGMES+L);
          r.cmd='w';r.w=wfile(text(),'Cannot create ');break;
        case 'y':
          r.cmd='y';seof=ch(cp++);
          var t1=cp;while(ch(t1)!==seof){if(ch(t1)==='\\')t1++;if(ch(t1)==='\n'||ch(t1)==='\0')die(CGMES+L);t1++}
          t1++;
          var map={},sp=cp,yc;
          while((yc=ch(sp++))!==seof){
            if(yc==='\\'&&ch(sp)==='n'){sp++;yc='\n'}
            var to=ch(t1++);
            if(to==='\\'&&ch(t1)==='n'){to='\n';t1++}
            if(to===seof||to==='\0')die(CGMES+L);
            map[yc]=to;
          }
          if(ch(t1)!==seof)die(CGMES+L);
          cp=t1+1;r.map=map;break;
        default:
          die('Unrecognized command: '+L);
        }
        if(prog.length>=199)die('Too many commands, last: '+L);
        prog.push(r);
        if(ch(cp++)!=='\0'){if(L.charAt(cp-1)===';')continue comp;die(CGMES+L)}
        break;
      }
    }
    lastre=op;
  }
  try{
    while(--eargc>0&&(argv[++ei]||'').charAt(0)==='-'){
      var o=argv[ei].charAt(1);
      if(o==='n'){nflag=true;continue}
      if(o==='f'){
        if(eargc--<=0){done(2);return}
        var pf=argv[++ei],pn=pf!==undefined&&P.unread(P.find(pf));
        if(!pn||pn.type==='d'||pn.prot)die('Cannot open pattern-file: '+(pf===undefined?'(null)':pf));
        var PT=P.text(pn);fin=PT.join('\n')+(PT.length&&!PT.open?'\n':'');fpos=0;
        fcomp();continue;
      }
      if(o==='e'){eflag=1;fcomp();eflag=0;continue}
      if(o==='g'){gflag=true;continue}
      out('Unknown flag: '+o+'\n');
    }
    if(!compfl){ei--;eargc++;eflag=1;fcomp();ei++;eargc--;eflag=0}
    if(depth.length){warn("Too many {'s");done(2);return}
    labels[0].addr=prog.length;
    labels.forEach(function(lb){
      if(lb.addr<0)die('Undefined label: '+lb.name);
      lb.refs.forEach(function(r){r.to=lb.addr});
    });
  }catch(e){if(!(e instanceof Fatal))throw e;if(e.t!==null)warn(e.t);done(2);return}

  /* ---------- running it: sed1.c ---------- */
  var ls='',hold='',lnum=0,loc1=0,loc2=0,locs=-1,bras=[],brae=[],sflag=false,dolflag=false,pending=null,app=[],over=0,SEGV={};
  function code(i){return i<ls.length?ls.charCodeAt(i):0}
  function advance(lp,R,k){
    for(;;){
      var e=R.n[k++],curlp;
      if(!e){loc2=lp;return true}
      if(!e.star){
        switch(e.t){
        case 'chr':if(lp<ls.length&&ls.charAt(lp)===e.c){lp++;continue}return false;
        case 'dot':if(lp<ls.length){lp++;continue}return false;
        case 'dol':if(lp>=ls.length)continue;return false;
        case 'ccl':if(e.set[code(lp++)&127])continue;return false;
        case 'bra':bras[e.k]=lp;continue;
        case 'ket':brae[e.k]=lp;continue;
        case 'back':var bb=bras[e.k]||0,ct=(brae[e.k]||0)-bb;if(ct<0)ct=0;if(ls.substr(bb,ct)===ls.substr(lp,ct)&&lp+ct<=ls.length){lp+=ct;continue}return false;
        }
      }
      curlp=lp;
      if(e.t==='back'){
        var b0=bras[e.k]||0,n=Math.max(0,(brae[e.k]||0)-b0);
        while(n&&ls.substr(b0,n)===ls.substr(lp,n)&&lp+n<=ls.length)lp+=n;
        if(!n)return advance(lp,R,k);
        for(;lp>=curlp;lp-=n)if(advance(lp,R,k))return true;
        return false;
      }
      if(e.t==='dot')lp=ls.length+1;
      else if(e.t==='chr'){while(code(lp++)===e.c.charCodeAt(0));}
      else{var cc;do{cc=code(lp++)&127}while(e.set[cc])}
      if(--lp===curlp)continue;
      var nx=R.n[k],q;
      if(nx&&!nx.star&&(nx.t==='chr'||nx.t==='back')){
        var want=nx.t==='chr'?nx.c:ls.charAt(bras[nx.k]||0);
        for(q=lp;q>=curlp;q--)if(ls.charAt(q)===want&&advance(q,R,k))return true;
        return false;
      }
      for(q=lp;q>=curlp;q--){if(q===locs)break;if(advance(q,R,k))return true}
      return false;
    }
  }
  function match(R,gf){
    var p1;
    if(gf){if(R.anch)return false;locs=p1=loc2}else{p1=0;locs=-1}
    var f=R.n[0];
    if(R.anch){loc1=p1;if(f&&f.t==='chr'&&!f.star&&ls.charAt(p1)!==f.c)return false;return advance(p1,R,0)}
    for(;;){
      if(!(f&&f.t==='chr'&&!f.star&&ls.charAt(p1)!==f.c)&&advance(p1,R,0)){loc1=p1;return true}
      if(p1++>=ls.length)return false;
    }
  }
  function dosub(rhs){
    var o='';
    rhs.forEach(function(x){o+=x.amp?ls.slice(loc1,loc2):x.g!==undefined?ls.slice(bras[x.g]||0,Math.max(bras[x.g]||0,brae[x.g]||0)):x.c});
    var nl=ls.slice(0,loc1)+o+ls.slice(loc2);
    if(nl.length>=4000){
      warn('Output line too long.');
      if(++over>=24)throw SEGV; /* each pass writes past genbuf: in time, sed's memory */
    }
    loc2=loc1+o.length;ls=nl;
  }
  function substitute(r){
    if(!match(r.re,false))return false;
    sflag=true;dosub(r.rhs);
    if(r.g)while(loc2<ls.length){if(!match(r.re,true))break;dosub(r.rhs)}
    return true;
  }
  function wline(r){var T=ls.split('\n');P.writeFile(r.w,T,true)}
  function arout(){
    app.forEach(function(r){
      if(r.cmd==='a'){out(r.text+'\n');return}
      var n=P.unread(P.find(r.text));
      if(!n||n.type==='d'||n.prot)return;
      out(P.joined(P.text(n)));
    });
    app=[];
  }
  var src=null,si=0,lastFile=false;
  function gline(){ /* the next line of this file, or null at its end; a last line with no newline at its end is lost */
    if(!src||si>=src.length||(si===src.length-1&&src.open))return null;
    var l=src[si++];
    if(si>=src.length&&lastFile)dolflag=true;
    lnum++;
    return l.replace(/\0/g,'').slice(0,4000);
  }
  function Quit(){}
  var Q=new Quit();
  function execute(){ /* execute(): the commands on each line of the file */
    var pc=0,jumped=false,delflag=false;
    if(pending!==null){pc=pending;pending=null;jumped=true}
    for(;;){
      if(!jumped){
        var g=gline();
        if(g===null)return;
        ls=g;pc=0;
      }
      delflag=false;
      while(pc<prog.length){
        var r=prog[pc],run;
        if(jumped){jumped=false;run=true}
        else{
          run=true;
          if(r.ad1){
            if(r.inar){
              if(r.ad2.t==='end'){}
              else if(r.ad2.t==='line'){
                if(lnum>r.ad2.n){r.inar=false;if(r.neg)run='yes';else{pc++;continue}}
                else if(lnum===r.ad2.n)r.inar=false;
              }
              else if(match(r.ad2.re,false))r.inar=false;
            }
            else if(r.ad1.t==='end'){if(!dolflag){if(r.neg){run='yes'}else{pc++;continue}}}
            else if(r.ad1.t==='line'){
              if(lnum!==r.ad1.n){if(r.neg)run='yes';else{pc++;continue}}
              else if(r.ad2)r.inar=true;
            }
            else if(match(r.ad1.re,false)){if(r.ad2)r.inar=true}
            else{if(r.neg)run='yes';else{pc++;continue}}
          }
          if(run!=='yes'&&r.neg){pc++;continue}
        }
        var jump=false;
        switch(r.cmd){
        case 'a':case 'r':app.push(r);break;
        case 'c':delflag=true;if(!r.inar||dolflag)out(r.text+'\n');break;
        case 'd':delflag=true;break;
        case 'D':var nli=ls.indexOf('\n');if(nli<0){delflag=true;break}ls=ls.slice(nli+1);jump=true;r.to=0;break;
        case '=':out(lnum+'\n');break;
        case 'g':ls=hold;break;
        case 'G':ls=(ls+'\n'+hold).slice(0,4000);break;
        case 'h':hold=ls;break;
        case 'H':hold=(hold+'\n'+ls).slice(0,4000);break;
        case 'i':out(r.text+'\n');break;
        case '{':case 'b':jump=true;break;
        case 'l':
          var o='',T={8:'<\b-',9:'>\b-',10:'\n'};
          for(var i=0;i<ls.length;i++){
            var cc=ls.charCodeAt(i),pc2=cc>=32?ls.charAt(i):T[cc]!==undefined?T[cc]:'\\'+cc.toString(8).padStart(2,'0');
            for(var j=0;j<pc2.length;j++){o+=pc2.charAt(j);if(o.length>=71){out(o+'\\\n');o=''}}
          }
          out(o+'\n');break;
        case 'n':
          if(!nflag)out(ls+'\n');
          if(app.length)arout();
          var nn=gline();
          if(nn===null){pending=pc;delflag=true;break}
          ls=nn;break;
        case 'N':
          if(app.length)arout();
          var n2=gline();
          ls+='\n';
          if(n2===null){pending=pc;delflag=true;break}
          ls+=n2;break;
        case 'p':out(ls+'\n');break;
        case 'P':out(ls.split('\n')[0]+'\n');break;
        case 'q':if(!nflag)out(ls+'\n');if(app.length)arout();throw Q;
        case 's':
          var did=substitute(r);
          if(r.p&&did)out((r.p===1?ls:ls.split('\n')[0])+'\n');
          if(did&&r.w)wline(r);
          break;
        case 't':if(sflag){sflag=false;jump=true}break;
        case 'w':wline(r);break;
        case 'x':var tx=ls;ls=hold;hold=tx;break;
        case 'y':var yo='';for(var y=0;y<ls.length;y++){var yc=ls.charAt(y);yo+=r.map[yc]!==undefined?r.map[yc]:yc}ls=yo;break;
        }
        if(delflag)break;
        if(jump){pc=r.to;continue}
        pc++;
      }
      if(!nflag&&!delflag)out(ls+'\n');
      if(app.length)arout();
    }
  }
  var files=[];
  while(--eargc>=0)files.push(argv[ei++]);
  function runAll(stdinL){
    try{
      if(!files.length){src=stdinL;si=0;lastFile=true;execute()}
      else files.forEach(function(f,k){
        lastFile=k===files.length-1;
        var n=f!==undefined&&P.unread(P.find(f));
        if(!n||n.type==='d'||n.prot){warn("Can't open "+f);src=null}
        else{src=P.text(n);si=0}
        execute();
      });
    }catch(e){
      if(e===SEGV){done(0);P.typeLine('Segmentation fault (core dumped)','err');P.status(139);return}
      if(e!==Q)throw e;
    }
    done(0);
  }
  if(!files.length)P.input([],function(I){runAll(I)});else runAll(null);
});

/* ---------- awk: bin/awk, the old awk (awk.g.y, awk.lx.l, run.c, lib.c, tran.c) that 4.3BSD has. Its grammar: patterns are regular
   expressions, comparisons, ~ and !~ with a /regular expression/ after them, and && || ! of those (a bare expression is not one); a
   comparison goes only in a pattern or in if, while and for, so in print a > is where the output goes. Its built-ins are length, substr,
   index, split, sprintf, sqrt, log, exp, int and getline (no arguments); no functions, no delete, no ?:, no ^, no do. A program with only
   BEGIN still reads its input. Numbers print with %.20g when whole (and within a long), else OFMT; for (k in a) goes through the table's
   50 hash buckets ---------- */
cmd('awk','/bin',function(a,raw,words){
  var A=words.slice(1),O=outbuf(),prog=null,lineno=1,FSc=' ',src=null;
  function Fatal(t){this.t=t}
  function SynErr(inStat){this.inStat=inStat}
  var V=new Map(),NRc,NFc,FSv,RSv,OFSv,ORSv,OFMTv,FILENAMEv;
  function cell(s,f,num,str,ex){return Object.assign({s:s,f:f,num:num,str:str,con:false,fld:false,fieldOf:false},ex||{})}
  function sym(n){var c=V.get(n);if(!c){c=cell('',0,true,true,{name:n});V.set(n,c)}return c}
  function special(n,s,num){var c=cell(s,0,!!num,!num,{name:n});if(!num)c.fld=true;V.set(n,c);return c}
  FSv=special('FS',' ');RSv=special('RS','\n');OFSv=special('OFS',' ');ORSv=special('ORS','\n');OFMTv=special('OFMT','%.6g');FILENAMEv=special('FILENAME','');
  NFc=special('NF','',true);NRc=special('NR','',true);
  if(!A.length){O.err('awk: Usage: awk [-f source | \'cmds\'] [files]');O.done(2);return}
  while(A.length){
    var x=A.shift();
    if(x.charAt(0)==='-'&&x.charAt(1).toLowerCase()==='f'&&x.length===2){
      var pn=A[0]!==undefined&&P.unread(P.find(A[0]));
      if(!pn||pn.type==='d'||pn.prot){O.err("awk: can't open "+A[0]);O.done(2);return}
      var T=P.text(pn);src=T.join('\n')+(T.length&&!T.open?'\n':'');A.shift();break;
    }
    if(x.charAt(0)==='-'&&x.charAt(1).toLowerCase()==='f'){FSv.s=(x.charAt(2)==='t'?'\t':x.charAt(2)||'')+FSv.s.slice(1);continue}
    if(x.charAt(0)!=='-'){src=x;break}
  }
  if(src===null){O.err('awk: Usage: awk [-f source | \'cmds\'] [files]');O.done(2);return}
  var ARGS=A.length?A:['-'];
  FILENAMEv.s=ARGS[0];

  /* ---------- the lexer: awk.lx.l. A } is a ; and then the } (so the last statement of a block needs no ;), a newline after it
     goes; blank lines and lines that are only a comment are skipped ---------- */
  var KW={BEGIN:'XBEGIN',END:'XEND',while:'WHILE',for:'FOR',if:'IF',else:'ELSE',next:'NEXT',exit:'EXIT',break:'BREAK',continue:'CONTINUE',
    print:'PRINT',printf:'PRINTF',sprintf:'SPRINTF',split:'SPLIT',substr:'SUBSTR',index:'INDEX',in:'IN',getline:'GETLINE'};
  var FN={length:1,log:1,int:1,exp:1,sqrt:1},mustfld=false;
  var TK=[],lexErr=null,lexFPE=false;
  (function lex(){
    var i=0,n=src.length,ln=1,bol=true;
    function push(t,v){TK.push({t:t,v:v,ln:ln});bol=false}
    function valueEnd(){var p=TK[TK.length-1];return p&&/^(NUMBER|STRING|VAR|FIELD|REC|FNCN|GETLINE|INCR|DECR|\)|\])$/.test(p.t)}
    while(i<n){
      var c=src.charAt(i);
      if(bol){
        var m=/^[ \t]*#[^\n]*\n/.exec(src.slice(i));
        if(m){i+=m[0].length;ln++;continue}
        if(c==='\n'){i++;ln++;continue}
      }
      if(c===' '||c==='\t'){i++;continue}
      if(c==='\\'&&src.charAt(i+1)==='\n'){i+=2;ln++;continue}
      if(c==='\n'){ln++;push('NL');bol=true;i++;continue}
      if(c==='#'){while(i<n&&src.charAt(i)!=='\n')i++;if(i<n){i++;ln++;push('NL');bol=true}continue}
      var two=src.substr(i,2);
      if(two==='||'){push('BOR');i+=2;continue}
      if(two==='&&'){push('AND');i+=2;continue}
      if(two==='!='){push('RELOP','!=');i+=2;continue}
      if(two==='!~'){push('MATCHOP','!~');i+=2;continue}
      if(two==='<='||two==='=='||two==='>='||two==='>>'){push('RELOP',two);i+=2;continue}
      if(two==='++'){push('INCR');i+=2;continue}
      if(two==='--'){push('DECR');i+=2;continue}
      if(/^[-+*\/%]=$/.test(two)){push('ASGNOP',two);i+=2;continue}
      if(c==='!'){push('NOT');i++;continue}
      if(c==='~'){push('MATCHOP','~');i++;continue}
      if(c==='<'||c==='>'){push('RELOP',c);i++;continue}
      if(c==='='){push('ASGNOP','=');i++;continue}
      if(c==='$'){
        var fm=/^\$(\d+)/.exec(src.slice(i));
        if(fm){if(+fm[1]===0)push('REC');else push('FIELD',+fm[1]);i+=fm[0].length;continue}
        i++;while(src.charAt(i)===' '||src.charAt(i)==='\t')i++;push('INDIRECT');continue;
      }
      var nm=/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(src.slice(i));
      if(nm){var nv=parseFloat(nm[0]);if(Math.abs(nv)>1.7014117e38)lexFPE=true;push('NUMBER',Math.fround(nv));i+=nm[0].length;continue} /* setsymtab(..., atof(yytext)): a float */
      if(c==='}'){push(';');push('}');i++;var w=/^[ \t]*\n/.exec(src.slice(i));if(w){i+=w[0].length;ln++;bol=true}continue}
      if(c===';'&&src.charAt(i+1)==='\n'){push(';');i+=2;ln++;bol=true;continue}
      var id=/^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      if(id){
        var k=id[0];i+=k.length;
        if(k==='PROGEND'){i=n;break}
        if(k==='NF')mustfld=true;
        if(KW[k])push(KW[k],k);else if(FN[k])push('FNCN',k);else push('VAR',k);
        continue;
      }
      if(c==='"'){
        var s='';i++;
        for(;;){
          if(i>=n)break;
          var d=src.charAt(i);
          if(d==='"'){i++;break}
          if(d==='\n'){if(!lexErr)lexErr={t:'newline in string',ln:ln};ln++;i++;break}
          if(d==='\\'){var e=src.charAt(i+1);if(e==='"'){s+='"';i+=2;continue}if(e==='n'){s+='\n';i+=2;continue}if(e==='t'){s+='\t';i+=2;continue}if(e==='\\'){s+='\\';i+=2;continue}}
          s+=d;i++;
        }
        push('STRING',s);continue;
      }
      if(c==='/'&&!valueEnd()){ /* startreg(): a regular expression, here turned into the same one for JavaScript */
        var re='',j=i+1,bad=null;
        function lit(ch){return /[\\^$.|?*+()[\]{}\/-]/.test(ch)?'\\'+ch:ch==='\n'?'\\n':ch==='\t'?'\\t':ch}
        for(;;){
          if(j>=n){bad='syntax error';break}
          var r=src.charAt(j);
          if(r==='/'){j++;break}
          if(r==='\n'){bad='newline in regular expression';break}
          if(r==='['){
            var neg=src.charAt(j+1)==='^',k2=j+(neg?2:1),mem='';
            for(;;){
              if(k2>=n){bad='syntax error';break}
              var q=src.charAt(k2);
              if(q===']'){k2++;break}
              if(q==='\n'){bad='newline in character class';break}
              if(q==='\\'){var e2=src.charAt(k2+1);if(e2===']'){mem+=']';k2+=2;continue}if(e2==='n'){mem+='\n';k2+=2;continue}if(e2==='t'){mem+='\t';k2+=2;continue}if(e2==='\\'){mem+='\\';k2+=2;continue}}
              mem+=q;k2++;
            }
            if(bad)break;
            var set=[];
            for(var z=0;z<mem.length;z++){ /* cclenter(): a-z is the characters from a to z */
              var mc=mem.charAt(z);
              if(mc==='-'&&set.length&&z+1<mem.length){var lo=set[set.length-1].charCodeAt(0),hi=mem.charCodeAt(z+1);for(var y=lo+1;y<=hi;y++)set.push(String.fromCharCode(y));z++;continue}
              set.push(mc);
            }
            re+='['+(neg?'^':'')+set.map(function(ch){return '\\u'+ch.charCodeAt(0).toString(16).padStart(4,'0')}).join('')+']';
            if(!set.length)re+=neg?'':'(?!)';
            j=k2;continue;
          }
          if(r==='\\'){
            var oc=/^\\([0-7]{3})/.exec(src.slice(j));
            if(oc){re+=lit(String.fromCharCode(parseInt(oc[1],8)));j+=4;continue}
            var e3=src.charAt(j+1);re+=lit(e3==='n'?'\n':e3==='t'?'\t':e3);j+=2;continue;
          }
          if('?+*|.()^$'.indexOf(r)>=0){re+=r;j++;continue}
          re+=lit(r);j++;
        }
        if(bad){if(!lexErr)lexErr={t:bad,ln:ln};push('REGEX',null);i=j;continue}
        var rx=null;
        try{if(re==='')throw 0;rx=new RegExp(re)}catch(e){if(!lexErr)lexErr={t:'syntax error',ln:ln}}
        push('REGEX',rx);i=j;continue;
      }
      push(c);i++;
    }
    lineno=ln;
    TK.push({t:'EOF',ln:ln});
  })();

  if(lexFPE){O.done(0);P.typeLine('Floating exception (core dumped)','err');P.status(136);return}

  /* ---------- the parser: awk.g.y's grammar ---------- */
  var p=0,inStat=0,ERR=[],quiet=-1;
  function said(t){var ln=TK[Math.min(p,TK.length-1)].ln;ERR.push('awk: '+t+' near line '+ln)}
  function synSay(){if(quiet<0||p-quiet>=3)said('syntax error')} /* yacc says it again only after three tokens have gone right */
  function tk(){return TK[p]}
  function is(t){return TK[p].t===t}
  function eat(t){if(TK[p].t!==t)throw new SynErr(inStat>0);return TK[p++]}
  function optNL(){if(is('NL'))p++}
  function st(){if(is('NL')||is(';')){p++;return}throw new SynErr(inStat>0)}
  var TERMSTART=/^(NUMBER|STRING|VAR|FIELD|REC|INDIRECT|GETLINE|FNCN|SPRINTF|SUBSTR|SPLIT|INDEX|\(|-|\+|INCR|DECR)$/;
  function isVar(n){return n&&(n.k==='var'||n.k==='elem'||n.k==='field'||n.k==='ind'||n.k==='num'||n.k==='str')}
  function primary(){
    var t=tk();
    switch(t.t){
    case 'NUMBER':p++;return {k:'num',c:cell('',t.v,true,false,{con:true,raw:true})};
    case 'STRING':p++;return {k:'str',c:cell(t.v,0,false,true,{con:true})};
    case 'VAR':p++;if(is('[')){p++;var ix=expr();eat(']');return {k:'elem',name:t.v,ix:ix}}return {k:'var',name:t.v};
    case 'FIELD':p++;return {k:'field',n:t.v};
    case 'REC':p++;return {k:'field',n:0};
    case 'INDIRECT':p++;return {k:'ind',e:is('-')?(p++,{k:'neg',e:primary()}):primary()};
    case 'GETLINE':p++;return {k:'getline'};
    case 'FNCN':p++;
      if(is('(')){p++;if(is(')')){p++;return {k:'fn',f:t.v,e:{k:'field',n:0}}}var fe=expr();eat(')');return {k:'fn',f:t.v,e:fe}}
      return {k:'fn',f:t.v,e:{k:'field',n:0}};
    case 'SPRINTF':p++;return {k:'sprintf',L:printList()};
    case 'SUBSTR':p++;eat('(');var s1=expr();eat(',');var s2=expr(),s3=null;if(is(',')){p++;s3=expr()}eat(')');return {k:'substr',a:s1,b:s2,c:s3};
    case 'SPLIT':p++;eat('(');var sp1=expr();eat(',');var sv=eat('VAR').v,sp3=null;if(is(',')){p++;sp3=expr()}eat(')');return {k:'split',a:sp1,arr:sv,sep:sp3};
    case 'INDEX':p++;eat('(');var i1=expr();eat(',');var i2=expr();eat(')');return {k:'index',a:i1,b:i2};
    case '(':p++;var pe=expr();eat(')');return pe;
    }
    throw new SynErr(inStat>0);
  }
  function unary(){
    if(is('-')){p++;return {k:'neg',e:unary()}}
    if(is('+')){p++;return unary()}
    if(is('INCR')||is('DECR')){var o=tk().t;p++;var v=primary();if(!isVar(v))throw new SynErr(inStat>0);return {k:o==='INCR'?'preinc':'predec',v:v}}
    var e=primary();
    if(isVar(e)&&(is('INCR')||is('DECR'))){var o2=tk().t;p++;return {k:o2==='INCR'?'postinc':'postdec',v:e}}
    return e;
  }
  function mul(){var l=unary();while(is('*')||is('/')||is('%')){var o=tk().t;p++;l={k:'ar',o:o,a:l,b:unary()}}return l}
  function add(){var l=mul();while(is('+')||is('-')){var o=tk().t;p++;l={k:'ar',o:o,a:l,b:mul()}}return l}
  function expr(){
    var save=p;
    if(is('VAR')||is('FIELD')||is('REC')||is('INDIRECT')){
      try{var v=primary();if(is('ASGNOP')){var o=tk().v;p++;return {k:'asgn',o:o,v:v,e:expr()}}}catch(e){if(!(e instanceof SynErr))throw e}
      p=save;
    }
    var l=add();
    while(TERMSTART.test(tk().t)&&!is('-')&&!is('+'))l={k:'cat',a:l,b:add()};
    return l;
  }
  function regexNode(){var t=eat('REGEX');return {k:'re',re:t.v}}
  /* a conditional (pat: as a pattern, where a bare expression is not one) */
  function cond(pat){
    var l=andC(pat);
    while(is('BOR')){p++;l={k:'or',a:l,b:andC(pat)}}
    return l;
  }
  function andC(pat){var l=notC(pat);while(is('AND')){p++;l={k:'and',a:l,b:notC(pat)}}return l}
  function notC(pat){if(is('NOT')){p++;return {k:'not',a:notC(pat)}}return primC(pat)}
  function primC(pat){
    if(is('REGEX'))return {k:'match',o:'~',e:{k:'field',n:0},re:regexNode().re};
    if(is('(')){
      var save=p;
      try{
        p++;var c=cond(false);eat(')');
        if(c.k!=='bare'&&!TERMSTART.test(tk().t)&&!/^(RELOP|MATCHOP|\*|\/|%)$/.test(tk().t)){if(pat)check(c);return c}
        if(c.k==='bare'){p=save}else p=save;
      }catch(e){if(!(e instanceof SynErr))throw e;p=save}
    }
    var e=expr();
    if(is('RELOP')){var o=tk().v;p++;var r=expr();if(is('RELOP'))throw new SynErr(inStat>0);return {k:'rel',o:o,a:e,b:r}}
    if(is('MATCHOP')){var mo=tk().v;p++;return {k:'match',o:mo,e:e,re:regexNode().re}}
    if(pat)throw new SynErr(inStat>0);
    return {k:'bare',e:e};
  }
  function check(c){if(c.k==='bare')throw new SynErr(inStat>0);if(c.a)check(c.a);if(c.b)check(c.b)}
  function printList(){
    var save=p;
    if(is('(')){ /* ( a, b ) */
      try{p++;var L=[expr()];if(!is(','))throw new SynErr(0);while(is(',')){p++;L.push(expr())}eat(')');if(/^(NL|;|RELOP|\||EOF|\})$/.test(tk().t))return L}catch(e){if(!(e instanceof SynErr))throw e}
      p=save;
    }
    if(!TERMSTART.test(tk().t))return [];
    var R=[expr()];
    while(is(',')){p++;R.push(expr())}
    return R;
  }
  function simple(){
    if(is('PRINT')||is('PRINTF')){
      var k=tk().t;p++;var L=printList(),r=null,to=null;
      if(is('RELOP')||is('|')){r=is('|')?'|':tk().v;p++;to=expr()}
      if(k==='PRINTF'&&!L.length)throw new SynErr(inStat>0);
      return {k:k==='PRINT'?'print':'printf',L:L,r:r,to:to};
    }
    if(TERMSTART.test(tk().t))return {k:'expr',e:expr()};
    return {k:'null'};
  }
  function statement(){
    var t=tk().t;
    if(t==='IF'){p++;eat('(');var c=cond(false);eat(')');optNL();var s=statement(),el=null;if(is('ELSE')){p++;optNL();el=statement()}return {k:'if',c:c,s:s,el:el}}
    if(t==='WHILE'){p++;eat('(');var wc=cond(false);eat(')');optNL();return {k:'while',c:wc,s:statement()}}
    if(t==='FOR'){
      p++;eat('(');
      if(is('VAR')&&TK[p+1].t==='IN'){var fv=tk().v;p+=2;var fa=eat('VAR').v;eat(')');optNL();return {k:'forin',v:fv,arr:fa,s:statement()}}
      var i1=simple();eat(';');var fc=is(';')?null:cond(false);eat(';');var i3=simple();eat(')');optNL();
      return {k:'for',a:i1,c:fc,b:i3,s:statement()};
    }
    if(t==='NEXT'||t==='BREAK'||t==='CONTINUE'){p++;st();return {k:t.toLowerCase()}}
    if(t==='EXIT'){p++;var ee=null;if(!is('NL')&&!is(';'))ee=expr();st();return {k:'exit',e:ee}}
    if(t==='{'){p++;var L=statList();eat('}');return {k:'block',L:L}}
    var sm=simple();st();return sm;
  }
  function statList(){ /* simple_stat: error -- illegal statement, and on after the next newline or ; */
    inStat++;var L=[];
    while(!is('}')&&!is('EOF')){
      try{L.push(statement())}
      catch(e){
        if(!(e instanceof SynErr))throw e;
        synSay();said('illegal statement');
        while(!is('NL')&&!is(';')&&!is('EOF'))p++;
        if(is('EOF')){quiet=p;throw new SynErr('eof')}
        p++;quiet=p-1;
      }
    }
    inStat--;return L;
  }
  function block(){eat('{');var L=statList();eat('}');return L}
  try{
    if(lexErr&&lexErr.t){throw lexErr}
    prog={begin:null,rules:[],end:null};
    if(is('XBEGIN')){p++;prog.begin=block();while(is('NL'))p++}
    while(!is('EOF')&&!is('XEND')){
      var r;
      if(is('{'))r={pat:null,body:block()};
      else{
        var p1=cond(true),p2=null;
        if(is(',')){p++;p2=cond(true)}
        r={pat:p1,pat2:p2,body:is('{')?block():null,on:false};
      }
      prog.rules.push(r);
      if(is('NL')||is(';'))p++;
    }
    if(is('XEND')){p++;prog.end=block();while(is('NL'))p++}
    if(!is('EOF'))throw new SynErr(false);
  }catch(e){
    if(e&&e.t&&!(e instanceof SynErr)){said(e.t);said('bailing out')}
    else if(!(e instanceof SynErr))throw e;
    else if(e.inStat!=='eof'&&!is('EOF')||!ERR.length){synSay();said('bailing out')} /* program: error; at the end of the program yacc just gives up */
  }
  if(ERR.length){ERR.forEach(function(t){O.err(t)});O.done(2);return}

  /* ---------- running it: run.c ---------- */
  var fld=[cell('',0,false,true,{name:'$record'})],donefld=false,donerec=true,maxfld=0,record='';
  for(var fi=1;fi<100;fi++)fld.push(cell('',0,false,true,{fld:true,fieldOf:true}));
  function FPE(){}
  function fl(x){if(Math.abs(x)>1.7014117e38)throw new FPE();return Math.fround(x)} /* awkfloat is a VAX F float: past 1.7e38, SIGFPE */
  function isnumber(s){return /^[ \t\n]*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d{1,2})?[ \t\n]*$/.test(s)&&!/^[ \t\n]*[+-]?\d{38}/.test(s)&&!(/[eE][+-]?(\d\d)/.test(s)&&+/[eE][+-]?(\d\d)/.exec(s)[1]>=38)}
  function atof(s){var m=/^[ \t\n]*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s);return fl(m?parseFloat(m[0]):0)}
  function fmtG(v,prec){ /* C's %.Ng */
    if(!isFinite(v))return v>0?'Infinity':v<0?'-Infinity':'NaN';
    if(v===0)return '0';
    if(prec===0)prec=1;
    var ex=v.toExponential(prec-1),X=+ex.slice(ex.indexOf('e')+1);
    if(X<-4||X>=prec){var mm=ex.slice(0,ex.indexOf('e'));if(mm.indexOf('.')>=0)mm=mm.replace(/0+$/,'').replace(/\.$/,'');return mm+'e'+(X<0?'-':'+')+String(Math.abs(X)).padStart(2,'0')}
    var f=v.toFixed(Math.max(0,prec-1-X));if(f.indexOf('.')>=0)f=f.replace(/0+$/,'').replace(/\.$/,'');return f;
  }
  function numStr(f){ /* getsval(): a whole number within a long with %.20g, else OFMT */
    if(Number.isInteger(f)&&f>=-2147483648&&f<=2147483647)return String(f===0?0:f);
    return cfmt(getsval(OFMTv),[{f:f,s:String(f)}],true);
  }
  function getsval(c){
    if(c===fld[0]&&!donerec)recbld();
    if(!c.str){c.s=numStr(c.f);if(!c.fld||c.fieldOf)c.fld=false;c.str=true}
    return c.s;
  }
  function getfval(c){
    if(c===fld[0]&&!donerec)recbld();
    if(!c.num){if(isnumber(c.s)){c.f=atof(c.s);if(!c.con)c.num=true}else c.f=0}
    return c.f;
  }
  function setsval(c,s){if(c===fld[0])throw new Fatal("can't set $0");c.num=false;c.str=true;if(c.fld&&c.fieldOf)donerec=false;c.fld=false;c.s=s;return s}
  function setfval(c,f){if(c===fld[0])throw new Fatal("can't set $0");c.str=false;c.num=true;if(c.fld&&c.fieldOf)donerec=false;c.f=fl(f);return c.f}
  function fldbld(){
    var r=record,sep=FSv.s.charAt(0)||'\0',i=0,k=0;
    if(sep===' '){
      for(;;){
        while(k<r.length&&/[ \t\n]/.test(r.charAt(k)))k++;
        if(k>=r.length)break;
        if(++i>=100)throw new Fatal('record `'+r.slice(0,20)+"...' has too many fields");
        var s=k;while(k<r.length&&!/[ \t\n]/.test(r.charAt(k)))k++;
        Object.assign(fld[i],{s:r.slice(s,k),num:false,str:true,fld:true});
      }
    }
    else if(r.length)for(;;){
      if(++i>=100)throw new Fatal('record `'+r.slice(0,20)+"...' has too many fields");
      var s2=k;while(k<r.length&&r.charAt(k)!==sep&&r.charAt(k)!=='\n')k++;
      Object.assign(fld[i],{s:r.slice(s2,k),num:false,str:true,fld:true});
      if(k++>=r.length)break;
    }
    for(var j=99;j>i;j--)Object.assign(fld[j],{s:'',num:false,str:true,fld:true});
    maxfld=i;donefld=true;
    for(j=1;j<=maxfld;j++)if(isnumber(fld[j].s)){fld[j].f=atof(fld[j].s);fld[j].num=true}
    setfval(NFc,maxfld);
  }
  function recbld(){
    if(!donefld||donerec)return;
    var o=[];for(var i=1;i<=NFc.f;i++)o.push(getsval(fld[i]));
    record=o.join(OFSv.s.charAt(0));fld[0].s=record;fld[0].str=true;fld[0].num=false;fld[0].fld=true;
  }
  /* the input: the arguments in turn, var=value ones set as they are reached; - (or any argument starting so) the standard input */
  var argi=0,cur=null,curi=0,STDIN=null;
  function getrec(){
    donefld=false;donerec=true;record='';
    while(argi<ARGS.length){
      if(!cur){
        var f=ARGS[argi];
        if(f.indexOf('=')>=0){var eq=f.indexOf('='),c=sym(f.slice(0,eq));setsval(c,f.slice(eq+1));argi++;continue}
        FILENAMEv.s=f;
        if(f.charAt(0)==='-')cur=STDIN||[];
        else{var n=P.unread(P.find(f));if(!n||n.type==='d'||n.prot)throw new Fatal("can't open "+f);cur=P.text(n)}
        cur={L:cur,text:cur.join('\n')+(cur.length&&!cur.open?'\n':''),at:0};
      }
      var sep=RSv.s.charAt(0)||'\n',para=RSv.s.charAt(0)==='',T=cur.text,s=cur.at,o='',eof=false;
      for(;;){
        var e=T.indexOf(sep,cur.at);
        if(e<0){o+=T.slice(cur.at);cur.at=T.length;eof=true;break}
        o+=T.slice(cur.at,e);cur.at=e+1;
        if(!para)break;
        if(cur.at>=T.length){eof=true;break}
        var nx=T.charAt(cur.at++);
        if(nx==='\n')break;
        o+='\n'+nx;
      }
      record=o;fld[0].s=o;fld[0].str=true;fld[0].num=false;
      if(mustfld)fldbld();
      if(!eof||o.length||cur.at>s&&!eof){NRc.f=getfval(NRc)+1;NRc.num=true;NRc.str=false;return 1}
      if(o.length){NRc.f=getfval(NRc)+1;NRc.num=true;NRc.str=false;return 1}
      cur=null;argi++;
    }
    return 0;
  }
  var files=[],JEXIT={j:'exit'},JNEXT={j:'next'},JBREAK={j:'break'},JCONT={j:'continue'},exitCode=0;
  function arr(name){var c=sym(name);if(!c.arr){c.arr=new Map();c.str=false}return c}
  function hash(s){var h=0;for(var i=0;i<s.length;i++)h+=s.charCodeAt(i)&255;return h%50}
  function elem(name,key){var A=arr(name).arr;var c=A.get(key);if(!c){c=cell('',0,true,true);A.set(key,c)}return c}
  function lv(n){ /* the cell an expression names */
    switch(n.k){
    case 'var':return sym(n.name);
    case 'elem':return elem(n.name,getsval(ev(n.ix)));
    case 'field':if(n.n>=100)throw new Fatal('trying to access field '+n.n);if(n.n&&!donefld)fldbld();return fld[n.n];
    case 'ind':var k=Math.trunc(getfval(ev(n.e)));if(k>=100)throw new Fatal('trying to access field '+k);var c=fld[k<0?0:k];if(k>0&&!donefld)fldbld();return c;
    case 'num':case 'str':return n.c;
    }
    return ev(n);
  }
  function tmpN(f){return cell('',fl(f),true,false)}
  function tmpS(s){return cell(s,0,false,true)}
  function ev(n){
    switch(n.k){
    case 'num':case 'str':case 'var':case 'elem':case 'field':case 'ind':return lv(n);
    case 'getline':return tmpN(getrec());
    case 'fn':
      var x=ev(n.e),u;
      if(n.f==='length')u=getsval(x).length;
      else{var v=getfval(x);u=n.f==='log'?Math.log(v):n.f==='int'?Math.trunc(v):n.f==='exp'?Math.exp(v):Math.sqrt(v)}
      return tmpN(u);
    case 'sprintf':return tmpS(format(n.L));
    case 'substr':
      var s=getsval(ev(n.a)),k=s.length+1,m=Math.trunc(getfval(ev(n.b)));
      if(m<=0)m=1;else if(m>k)m=k;
      var l=n.c?Math.trunc(getfval(ev(n.c))):k-1;
      if(l<0)l=0;else if(l>k-m)l=k-m;
      return tmpS(s.substr(m-1,l));
    case 'index':var s1=getsval(ev(n.a)),s2=getsval(ev(n.b));for(var i=0;i<s1.length;i++)if(s1.substr(i,s2.length)===s2)return tmpN(i+1);return tmpN(0);
    case 'split':
      var str=getsval(ev(n.a)),sep=n.sep?getsval(ev(n.sep)).charAt(0):FSv.s.charAt(0),c=sym(n.arr),cnt=0;
      c.arr=new Map();c.str=false;
      function put(t){cnt++;c.arr.set(String(cnt),isnumber(t)?cell(t,atof(t),true,true):cell(t,0,false,true))}
      if(sep===' '){var W=str.split(/[ \t\n]+/).filter(function(w){return w!==''});W.forEach(put)}
      else if(str.length)str.split(new RegExp('['+sep.replace(/[\\\]^-]/g,'\\$&')+'\n]')).forEach(put);
      return tmpN(cnt);
    case 'neg':return tmpN(-getfval(ev(n.e)));
    case 'ar':
      var a=getfval(ev(n.a)),b=getfval(ev(n.b)),r;
      if(n.o==='+')r=a+b;else if(n.o==='-')r=a-b;else if(n.o==='*')r=a*b;
      else{if(b===0)throw new Fatal('division by zero');r=n.o==='/'?a/b:a-b*Math.trunc(a/b)}
      return tmpN(r);
    case 'cat':var ca=getsval(ev(n.a)),cb=getsval(ev(n.b));return tmpS(ca+cb);
    case 'preinc':case 'predec':var pc=lv(n.v),pf=getfval(pc);setfval(pc,pf+(n.k==='preinc'?1:-1));return pc;
    case 'postinc':case 'postdec':var qc=lv(n.v),qf=getfval(qc);setfval(qc,qf+(n.k==='postinc'?1:-1));return tmpN(qf);
    case 'asgn':
      var to=lv(n.v),y=ev(n.e);
      if(n.o==='='){
        if(y.num&&y.str){var ys=y.s,yf=y.f;setsval(to,ys);to.f=yf;to.num=true}
        else if(y.str)setsval(to,y.s);
        else if(y.num)setfval(to,y.f);
        return to;
      }
      var xf=getfval(to),yv=getfval(y);
      if(n.o==='+=')xf+=yv;else if(n.o==='-=')xf-=yv;else if(n.o==='*=')xf*=yv;
      else{if(yv===0)throw new Fatal('division by zero');xf=n.o==='/='?xf/yv:xf-yv*Math.trunc(xf/yv)}
      setfval(to,xf);return to;
    }
    return tmpN(truth(n)?1:0);
  }
  function truth(n){ /* a conditional */
    switch(n.k){
    case 'or':return truth(n.a)||truth(n.b);
    case 'and':return truth(n.a)&&truth(n.b);
    case 'not':return !truth(n.a);
    case 'match':var x=ev(n.e),s=x.str?x.s:getsval(x),m=n.re.test(s);return n.o==='~'?m:!m;
    case 'bare':return rel('!=',ev(n.e),cell('',0,true,true,{con:true}));
    case 'rel':return rel(n.o,ev(n.a),ev(n.b));
    }
    return false;
  }
  function rel(o,x,y){
    var i;
    if(x.num&&y.num){var j=x.f-y.f;i=j<0?-1:j>0?1:0}
    else{var a=getsval(x),b=getsval(y);i=a<b?-1:a>b?1:0}
    return o==='<'?i<0:o==='<='?i<=0:o==='!='?i!==0:o==='=='?i===0:o==='>='?i>=0:i>0;
  }
  function cfmt(f,args,one){ /* format(): each % item up to its letter; f e g a double, d a long, o x c an int, s a string */
    var o='',i=0,ai=0;
    while(i<f.length){
      var c=f.charAt(i);
      if(c!=='%'){o+=c;i++;continue}
      if(f.charAt(i+1)==='%'){o+='%';i+=2;continue}
      var j=i+1;while(j<f.length&&!(/[a-z]/.test(f.charAt(j))&&f.charAt(j)!=='l'))j++;
      var item=f.slice(i,j+1),L=f.charAt(j);
      var kind=/[feg]/.test(L)?1:L==='d'?2:L==='o'||L==='x'?(f.charAt(j-1)==='l'?2:3):L==='c'?3:L==='s'?4:0;
      if(!kind){o+=item;i=j;continue}
      if(ai>=args.length)throw new Fatal('not enough arguments in printf('+f+')');
      var x=args[ai++],m=/^%([-+ #0]*)(\d*)(?:\.(\d*))?l?(.)$/.exec(item)||['','','','',L],fl=m[1],w=+m[2]||0,pr=m[3]===undefined?null:+m[3]||0,s;
      var xv=kind!==4?(one?x.f:getfval(x)):0;
      if(kind===4)s=getsval(x);
      if(L==='s'){if(pr!==null)s=s.slice(0,pr)}
      else if(L==='c'){var cc=Math.trunc(xv)&255;s=cc?String.fromCharCode(cc):''}
      else if(L==='d'){var iv=Math.trunc(xv)|0;s=String(Math.abs(iv));if(pr!==null)s=s.padStart(pr,'0');s=(iv<0?'-':fl.indexOf('+')>=0?'+':fl.indexOf(' ')>=0?' ':'')+s}
      else if(L==='o'||L==='x'){var uv=(Math.trunc(xv)|0)>>>0;s=uv.toString(L==='o'?8:16);if(pr!==null)s=s.padStart(pr,'0');if(fl.indexOf('#')>=0&&uv)s=(L==='o'?'0':'0x')+s}
      else{
        var P2=pr===null?6:pr,neg=xv<0||Object.is(xv,-0),av=Math.abs(xv);
        if(!isFinite(av))s=av!==av?'NaN':'Infinity';
        else if(L==='f')s=av.toFixed(P2);
        else if(L==='e'){var ex=av.toExponential(P2),k=ex.indexOf('e'),X=+ex.slice(k+1);s=ex.slice(0,k)+'e'+(X<0?'-':'+')+String(Math.abs(X)).padStart(2,'0')}
        else s=fmtG(av,P2);
        s=(neg&&av!==0?'-':fl.indexOf('+')>=0?'+':fl.indexOf(' ')>=0?' ':'')+s;
      }
      if(s.length<w)s=fl.indexOf('-')>=0?s.padEnd(w):fl.indexOf('0')>=0&&L!=='s'&&L!=='c'?(/^[-+ ]/.test(s)?s.charAt(0)+s.slice(1).padStart(w-1,'0'):s.padStart(w,'0')):s.padStart(w);
      o+=s;i=j+1;
    }
    return o;
  }
  function format(L){if(!L.length)return '';var f=getsval(ev(L[0]));return cfmt(f,L.slice(1).map(function(n){var c=ev(n);return c}))}
  function emit(s,r,to){
    if(!r){O.out(s);return}
    var name=getsval(ev(to)),F=null;
    for(var i=0;i<files.length;i++)if(files[i].name===name){F=files[i];break}
    if(!F){
      if(files.length>=10)throw new Fatal('too many output files '+files.length);
      F={name:name,type:r,buf:''};
      if(r!=='|'&&!P.writeFile(name,[],r==='>>'))throw new Fatal("can't open file "+name);
      files.push(F);
    }
    F.buf+=s;
  }
  function exec(L){ /* a list of statements: a jump, or nothing */
    for(var i=0;i<L.length;i++){var j=stat(L[i]);if(j)return j}
    return null;
  }
  function stat(s){
    var j;
    switch(s.k){
    case 'print':
      var parts=s.L.length?s.L.map(function(n){return getsval(ev(n))}):[getsval(fld[0])];
      emit(parts.join(getsval(OFSv))+getsval(ORSv),s.r,s.to);return null;
    case 'printf':emit(format(s.L),s.r,s.to);return null;
    case 'expr':if(/^(var|num|str|field)$/.test(s.e.k))throw new Fatal('illegal statement 216120');ev(s.e);return null; /* execute(): a bare value is no statement; its address is the number */
    case 'null':return null;
    case 'block':return exec(s.L);
    case 'if':if(truth(s.c))return stat(s.s);return s.el?stat(s.el):null;
    case 'while':for(;;){if(!truth(s.c))return null;j=stat(s.s);if(j===JBREAK)return null;if(j===JNEXT||j===JEXIT)return j}
    case 'for':
      stat(s.a);
      for(;;){if(s.c&&!truth(s.c))return null;j=stat(s.s);if(j===JBREAK)return null;if(j===JNEXT||j===JEXIT)return j;stat(s.b)}
    case 'forin':
      var ac=sym(s.arr);if(!ac.arr)throw new Fatal(s.arr+' is not an array');
      var keys=Array.from(ac.arr.keys()),B=[];for(var b=0;b<50;b++)B.push([]);
      keys.forEach(function(k){B[hash(k)].unshift(k)});
      var vc=sym(s.v);
      for(b=0;b<50;b++)for(var q=0;q<B[b].length;q++){setsval(vc,B[b][q]);j=stat(s.s);if(j===JBREAK)return null;if(j===JNEXT||j===JEXIT)return j}
      return null;
    case 'next':return JNEXT;
    case 'break':return JBREAK;
    case 'continue':return JCONT;
    case 'exit':if(s.e)exitCode=Math.trunc(getfval(ev(s.e)));return JEXIT;
    }
    return null;
  }
  function rule(r){
    if(!r.pat2){
      if(r.pat&&!truth(r.pat))return null;
      return r.body?exec(r.body):stat({k:'print',L:[]});
    }
    if(!r.on){if(truth(r.pat))r.on=true}
    if(r.on){if(truth(r.pat2))r.on=false;return r.body?exec(r.body):stat({k:'print',L:[]})}
    return null;
  }
  function usesGetline(L){return JSON.stringify(L||[]).indexOf('"getline"')>=0}
  var stdinWanted=ARGS.some(function(x){return x.indexOf('=')<0&&x.charAt(0)==='-'});
  function finish(){
    files.forEach(function(F){
      if(!F.buf)return;
      var T=F.buf.split('\n');if(T[T.length-1]==='')T.pop();else T.open=true;
      if(F.type!=='|'){P.writeFile(F.name,T,true);return}
      O.pipe(F.name,T);
    });
  }
  function fatal(e){
    if(e instanceof FPE){finish();O.done(0);P.typeLine('Floating exception (core dumped)','err');P.status(136);return}
    if(!(e instanceof Fatal))throw e;
    finish();
    ('awk: '+e.t).split('\n').forEach(function(l){O.err(l)});
    if(getfval(NRc)>0)O.err(' record number '+fmtG(getfval(NRc),6));
    O.done(2);
  }
  function main(){
    try{
      for(;;){
        if(!getrec())break;
        var stop=false;
        for(var i=0;i<prog.rules.length;i++){var j=rule(prog.rules[i]);if(j===JNEXT)break;if(j===JEXIT){stop=true;break}}
        if(stop)break;
      }
      if(prog.end){var je=exec(prog.end);if(je===JBREAK||je===JNEXT||je===JCONT)throw new Fatal('unexpected break, continue or next')}
      finish();O.done(exitCode);
    }catch(e){fatal(e)}
  }
  function begin(){ /* BEGIN; true if the input is still to be read */
    if(!prog.begin)return true;
    var j=exec(prog.begin);
    if(j===JEXIT){finish();O.done(exitCode);return false}
    if(j)throw new Fatal('unexpected break, continue or next');
    return true;
  }
  try{
    if(stdinWanted&&usesGetline(prog.begin)){P.input([],function(I){STDIN=I;try{if(begin())main()}catch(e){fatal(e)}});return}
    if(!begin())return;
  }catch(e){fatal(e);return}
  if(stdinWanted){O.flushNow();P.input([],function(I){STDIN=I;main()});return}
  main();
});

/* ---------- the stream of a file: its text with each newline, or null after saying why it cannot be read (perror, as most of
   4.3BSD's tools say it) ---------- */
function stream(f,quiet){
  var n=P.find(f),r=n&&P.unread(n);
  if(!n||!r||r.prot){if(!quiet)err(f+': '+(n?'Permission denied':P.why(f)));return null}
  if(n.type==='d')return '';
  return P.joined(P.text(n));
}
function lines(s){var R=s.split('\n');if(R[R.length-1]==='')R.pop();else R.open=true;return R} /* a stream as lines for P.say */
function stdinStream(then){P.input([],function(L){then(P.joined(L))})}

/* ---------- sort: usr.bin/sort.c. Keys +pos1 -pos2 (fields from 0, .n characters into one), each with its own b d f i n r, or the
   whole line's from the options before them; -t the field separator, -u one of each equal key, -c only checks the order, -m (the files
   are sorted already), -o the output file. Lines equal by the keys go in the order of the whole line. A file it cannot read stops it
   (perror) ---------- */
cmd('sort','/usr/bin',function(a,raw,words){
  var A=words.slice(1),F=[],out=null,cflg=false,uflg=false,tab='';
  function proto(){return {fold:false,ign:null,n:false,r:1,b:[0,0],m:[0,-1],nn:[0,0]}}
  var K=[proto()];
  function field(s,k){ /* field(): the letters of an option or a key; digits are where it starts (or ends), .n characters on */
    var p=K[K.length-1],d=false;
    for(var i=0;i<s.length;i++){
      var c=s.charAt(i);
      switch(c){
      case 'b':p.b[k]++;break;
      case 'd':p.ign='d';break;
      case 'f':p.fold=true;break;
      case 'i':p.ign='i';break;
      case 'c':cflg=true;break;
      case 'm':break;
      case 'n':p.n=true;break;
      case 't':if(i+1<s.length)tab=s.charAt(++i);break;
      case 'r':p.r=-1;break;
      case 'u':uflg=true;break;
      case '.':if(p.m[k]===-1)p.m[k]=0;d=true;break;
      default:
        var m=/^\d+/.exec(s.slice(i)),v=m?+m[0]:0;
        if(m)i+=m[0].length-1;
        if(d)p.nn[k]=v;else p.m[k]=v;
      }
    }
  }
  for(var i=0;i<A.length;i++){
    var x=A[i];
    if(x.charAt(0)==='-'){
      if(x==='-'){F.push('-');continue}
      var o=x.charAt(1);
      if(o==='o'&&x.length===2){if(i+1<A.length)out=A[++i];continue}
      if(o==='T'&&x.length===2){i++;continue}
      field(x.slice(1),K.length>1?1:0);
    }
    else if(x.charAt(0)==='+'){if(K.length>=10){err('sort: too many keys');P.status(1);return}K.push(proto());field(x.slice(1),0)}
    else F.push(x);
  }
  var g=K[0];
  K.slice(1).forEach(function(p){ /* a key with no options of its own takes the whole line's */
    var q=proto();
    if(p.fold===q.fold&&p.ign===q.ign&&p.n===q.n&&p.r===q.r&&p.b[0]===q.b[0]&&p.b[1]===q.b[1]){p.fold=g.fold;p.ign=g.ign;p.n=g.n;p.r=g.r;p.b[0]=p.b[1]=g.b[0]}
  });
  if(!F.length)F.push('-');
  if(cflg&&F.length>1){err('sort: can check only 1 file');P.status(1);return}
  var ignD=function(c){return !/[A-Za-z0-9 \t\n]/.test(c)},ignI=function(c){var k=c.charCodeAt(0);return k!==9&&k!==10&&(k<32||k>126)};
  function blank(c){return c===' '||c==='\t'}
  function skip(s,p,f,j){ /* skip(): where key f's start (j 0) or end (j 1) is in line s, from p */
    var n=f.m[j];
    if(n<0)return s.indexOf('\n',p);
    while(n-->0){
      if(tab){while(s.charAt(p)!==tab){if(s.charAt(p)==='\n')return p;p++}if(n>0||j===0)p++}
      else{while(blank(s.charAt(p)))p++;while(!blank(s.charAt(p))){if(s.charAt(p)==='\n')return p;p++}}
    }
    if(!tab||f.b[j])while(blank(s.charAt(p)))p++;
    n=f.nn[j];
    while(n-->0){if(s.charAt(p)==='\n')return p;p++}
    return p;
  }
  function isd(c){return c>='0'&&c<='9'}
  function cmpLines(i,j){ /* cmp(): >0 when i goes first, as sort.c's */
    for(var k=K.length>1?1:0;k<K.length;k++){
      var f=K[k],pa=0,pb=0,la,lb;
      if(k){la=skip(i,0,f,1);pa=skip(i,0,f,0);lb=skip(j,0,f,1);pb=skip(j,0,f,0)}
      else{la=i.indexOf('\n');lb=j.indexOf('\n')}
      if(f.n){
        if(tab){if(pa<la&&i.charAt(pa)===tab)pa++;if(pb<lb&&j.charAt(pb)===tab)pb++}
        while(blank(i.charAt(pa)))pa++;
        while(blank(j.charAt(pb)))pb++;
        var sa=f.r,sb=f.r;
        if(i.charAt(pa)==='-'){pa++;sa=-sa}
        if(j.charAt(pb)==='-'){pb++;sb=-sb}
        var ipa=pa,ipb=pb;
        while(ipa<la&&isd(i.charAt(ipa)))ipa++;
        while(ipb<lb&&isd(j.charAt(ipb)))ipb++;
        var jpa=ipa,jpb=ipb,av=0,b;
        if(sa===sb)while(ipa>pa&&ipb>pb)if((b=j.charCodeAt(--ipb)-i.charCodeAt(--ipa)))av=b;
        while(ipa>pa)if(i.charAt(--ipa)!=='0')return -sa;
        while(ipb>pb)if(j.charAt(--ipb)!=='0')return sb;
        if(av)return av*sa;
        pa=jpa;pb=jpb;
        if(i.charAt(pa)==='.')pa++;
        if(j.charAt(pb)==='.')pb++;
        if(sa===sb)while(pa<la&&isd(i.charAt(pa))&&pb<lb&&isd(j.charAt(pb)))if((av=j.charCodeAt(pb++)-i.charCodeAt(pa++)))return av*sa;
        while(pa<la&&isd(i.charAt(pa)))if(i.charAt(pa++)!=='0')return -sa;
        while(pb<lb&&isd(j.charAt(pb)))if(j.charAt(pb++)!=='0')return sb;
        continue;
      }
      var ig=f.ign==='d'?ignD:f.ign==='i'?ignI:null;
      for(;;){
        if(ig){while(pa<i.length&&ig(i.charAt(pa)))pa++;while(pb<j.length&&ig(j.charAt(pb)))pb++}
        if(pa>=la||i.charAt(pa)==='\n'){if(pb<lb&&j.charAt(pb)!=='\n')return f.r;break}
        if(pb>=lb||j.charAt(pb)==='\n')return -f.r;
        var ca=i.charAt(pa++),cb=j.charAt(pb++);
        if(f.fold){ca=ca.toUpperCase();cb=cb.toUpperCase()}
        var sd=cb.charCodeAt(0)-ca.charCodeAt(0);
        if(sd)return sd*f.r;
      }
    }
    if(uflg)return 0;
    var q=0;while(i.charAt(q)===j.charAt(q)){if(i.charAt(q)==='\n')return 0;q++}
    var ci=i.charAt(q),cj=j.charAt(q);
    return ci==='\n'?K[0].r:cj==='\n'?-K[0].r:cj>ci?K[0].r:-K[0].r;
  }
  var all=[],k2=0,bad=false;
  (function next(){
    if(k2>=F.length){done();return}
    var f=F[k2++];
    if(f==='-'){stdinStream(function(s){add(s,'standard input');next()});return}
    var n=P.find(f),r=n&&P.unread(n);
    if(!n||!r||n.prot){err(f+': '+(n?'Permission denied':P.why(f)));P.status(1);return} /* cant(): perror, and it stops */
    add(n.type==='d'?'':P.joined(P.text(n)),f);next();
  })();
  function add(s,name){
    if(!s)return;
    if(s.charAt(s.length-1)!=='\n'){err('sort: missing newline before EOF in '+name);s+='\n'}
    s.slice(0,-1).split('\n').forEach(function(l){all.push(l+'\n')});
  }
  function done(){
    if(cflg){
      for(var q=1;q<all.length;q++){var c=cmpLines(all[q-1],all[q]);if(c<0){err('sort: disorder:'+all[q].slice(0,-1));P.status(1);return}if(uflg&&c===0){err('sort: nonunique:'+all[q].slice(0,-1));P.status(1);return}}
      P.status(0);return;
    }
    var S=all.slice().sort(function(x,y){return -cmpLines(x,y)});
    if(uflg)S=S.filter(function(l,q){return !q||cmpLines(S[q-1],l)!==0});
    var R=S.map(function(l){return l.slice(0,-1)});
    if(out!==null){if(!P.writeFile(out,R,false)){err("sort: can't create "+out);P.status(1);return}P.status(0);return}
    P.say(R);P.status(0);
  }
});

/* ---------- tail: ucb/tail.c. tail [+|-[n][lbc][rf]] [file]: -n the last n lines (10), +n from line n on; c characters, b blocks
   of 512; r backwards (the whole file, or the last n lines); f keeps on waiting for more (here, until an interrupt). Only one file ---------- */
cmd('tail','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),arg=A[0];
  if(!A.length||arg.charAt(0)!=='-'&&arg.charAt(0)!=='+'){arg='-10l';A.unshift(arg)}
  var fromend=arg.charAt(0)==='-',p=1,n=-1;
  var m=/^\d+/.exec(arg.slice(1));if(m){n=+m[0];p+=m[0].length}
  if(!fromend&&n>0)n--;
  var file=null;
  if(A.length>1){file=stream(A[1]);if(file===null){P.status(1);return}} /* the file is opened before the letters are looked at */
  var bylines=-1,bk=false,follow=false;
  for(;p<arg.length;p++){
    var c=arg.charAt(p);
    if(c==='b'){if(n===-1)n=1;n*=512;if(bylines!==-1)return usage();bylines=0}
    else if(c==='c'){if(bylines!==-1)return usage();bylines=0}
    else if(c==='f')follow=true;
    else if(c==='r'){if(n===-1)n=32769;bk=true;fromend=true;bylines=1}
    else if(c==='l'){if(bylines!==-1)return usage();bylines=1}
    else return usage();
  }
  function usage(){err('usage: tail [+_[n][lbc][rf]] [file]');P.status(2)}
  if(n===-1)n=10;
  if(bylines===-1)bylines=1;
  if(bk)follow=false;
  function wait(){if(!follow)return;(function more(){P.queue(function(){return P.readKey('',true).then(function(k){if(k!=='C-c')more()})})})()}
  function go(s){
    var o;
    if(!fromend){
      if(bylines){var at=0;while(n-->0){var e=s.indexOf('\n',at);if(e<0){at=s.length;break}at=e+1}o=s.slice(at)}
      else o=s.slice(Math.min(n,s.length));
    }
    else if(n<=0)o='';
    else if(!bylines)o=s.slice(Math.max(0,s.length-n));
    else{ /* the last n lines; after a last line with no newline, that and n more */
      var parts=s.split('\n'),part=parts.pop();
      if(bk){if(part!=='')parts.push(part);o=parts.slice(-n).reverse().join('\n')+(parts.length?'\n':'')}
      else{var take=parts.slice(Math.max(0,parts.length-n));o=take.join('\n')+(take.length?'\n':'')+part}
    }
    if(o)P.say(lines(o));
    wait();
  }
  if(file!==null)go(file);
  else stdinStream(go);
});

/* ---------- uniq: usr.bin/uniq.c. -u only the lines not repeated, -d one of each repeated, -c counts; -n skips n fields, +n then n
   characters; a second name is the output file. A last line with no newline is not read ---------- */
cmd('uniq','/usr/bin',function(a,raw,words){
  var A=words.slice(1),fields=0,letters=0,mode='',inf=null,outf=null;
  while(A.length){
    var x=A[0];
    if(x.charAt(0)==='-'){if(/\d/.test(x.charAt(1)))fields=parseInt(x.slice(1),10)||0;else mode=x.charAt(1);A.shift();continue}
    if(x.charAt(0)==='+'){letters=parseInt(x.slice(1),10)||0;A.shift();continue}
    inf=x;break;
  }
  if(inf!==null){var n=P.unread(P.find(inf));if(!n||n.type==='d'||n.prot){err('cannot open '+inf);P.status(1);return}}
  outf=inf!==null&&A.length>1?A[1]:null;
  function skip(s){
    var p=0,nf=0,nl=0;
    while(nf++<fields){while(s.charAt(p)===' '||s.charAt(p)==='\t')p++;while(p<s.length&&s.charAt(p)!==' '&&s.charAt(p)!=='\t')p++}
    while(nl++<letters&&p<s.length)p++;
    return s.slice(p);
  }
  function run(s){
    var L=s.split('\n');L.pop(); /* gline(): what comes after the last newline is never a line */
    var O=[],uniq=0,linec=0;
    function pline(b){
      if(mode==='u'){if(uniq){uniq=0;return}}
      else if(mode==='d'){if(!uniq)return}
      else if(mode==='c')b=String(linec).padStart(4)+' '+b;
      uniq=0;O.push(b);
    }
    function equal(x,y){if(skip(x)!==skip(y))return false;uniq++;return true}
    var i=0;
    if(i>=L.length)return O;
    var b1=L[i++],b2;
    for(;;){
      linec++;
      if(i>=L.length){pline(b1);return O}
      b2=L[i++];
      if(!equal(b1,b2)){
        pline(b1);linec=0;
        do{linec++;if(i>=L.length){pline(b2);return O}b1=L[i++]}while(equal(b1,b2));
        pline(b2);linec=0;
      }
    }
  }
  function put(O){
    if(outf!==null){if(!P.writeFile(outf,O,false)){err('cannot create '+outf);P.status(1);return}P.status(0);return}
    P.say(O);P.status(0);
  }
  if(inf!==null)put(run(P.joined(P.text(P.find(inf)))));
  else stdinStream(function(s){put(run(s))});
});

/* ---------- tr: usr.bin/tr.c. -c -d -s, then string1 and string2; a-z a range, \ddd an octal character, \c the character. Each of
   string1 becomes the same place in string2, its last character for the rest; -s squeezes runs of what string2 has. NULs go ---------- */
cmd('tr','/usr/bin',function(a,raw,words){
  var A=words.slice(1),cf=false,df=false,sf=false;
  if(A.length&&A[0].charAt(0)==='-'&&A[0].length>1){var o=A.shift();for(var i=1;i<o.length;i++){var c=o.charAt(i);if(c==='c')cf=true;else if(c==='d')df=true;else if(c==='s')sf=true}}
  function str(s){return {p:s||'',i:0,last:0,max:0}}
  var s1=str(A[0]),s2=str(A[1]);
  function nextc(s){
    var c=s.i<s.p.length?s.p.charCodeAt(s.i++):0;
    if(c===92){var k=0,n=0;while(k<3&&s.i<s.p.length&&/[0-7]/.test(s.p.charAt(s.i))){n=n*8+(s.p.charCodeAt(s.i)-48);k++;s.i++}c=k>0?n:s.i<s.p.length?s.p.charCodeAt(s.i++):0}
    if(c===0)s.i=s.p.length;
    return c&255;
  }
  var calls=0,SPIN={};
  function next(s){
    if(++calls>100000)throw SPIN; /* a range it can never finish (A- or c-a): the real tr loops there for ever, before it reads any input */
    for(;;){
      if(s.max){if(s.last++<s.max)return s.last;s.max=s.last=0}
      if(s.last&&s.p.charAt(s.i)==='-'){
        s.i++;s.max=nextc(s);
        if(s.max===0){s.i--;return 45}
        if(s.max<s.last){s.last=s.max-1;return 45}
        continue;
      }
      return s.last=nextc(s);
    }
  }
  var code=new Array(256).fill(0),sq=new Array(256).fill(0),vect=[],cmpl=0,c1,d,lastd=0;
  try{
  if(cf){var v=new Array(256).fill(0);while((c1=next(s1)))v[c1]=1;for(i=1;i<256;i++)if(!v[i])vect.push(i);vect.push(0)}
  for(;;){
    c1=cf?vect[cmpl++]:next(s1);
    if(!c1)break;
    d=next(s2);if(!d)d=lastd;else lastd=d;
    sq[d]=1;code[c1]=df?1:d;
  }
  while((d=next(s2)))sq[d]=1;
  }catch(e){if(e!==SPIN)throw e;(function spin(){P.queue(function(){return P.sleep(1000)});P.queue(spin)})();return} /* until it is interrupted */
  sq[0]=1;
  for(i=0;i<256;i++){if(code[i]===0)code[i]=i;else if(df)code[i]=0}
  stdinStream(function(s){
    var o='',save=-1;
    for(var k=0;k<s.length;k++){
      var c=s.charCodeAt(k)&255;if(!c)continue;
      c=code[c];
      if(c&&(!sf||c!==save||!sq[c])){o+=String.fromCharCode(c);save=c}
    }
    P.say(lines(o));P.status(0);
  });
});

/* ---------- lpr, lpq, lprm and lptest: usr.lib/lpr. The printer is lp (/etc/printcap); lpd is running, but its child finds no
   printer to open and goes, so the jobs wait in /usr/spool/lpd and lpq says there is no daemon present. Job numbers come from the
   spool's .seq, one for each lpr run on a printer it knows ---------- */
var LPQ=[],LPSEQ=0;
function lpHost(){return P.st.hostname} /* gethostname(): what hostname says */
function lpPrinter(A,who){ /* the -P option, else $PRINTER, else lp; null after saying it is unknown */
  var pr=null;
  for(var i=0;i<A.length;i++)if(/^-P/.test(A[i])){pr=A[i].length>2?A[i].slice(2):A[i+1]!==undefined?A[i+1]:pr}
  if(pr===null)pr=P.env.PRINTER||'lp';
  if(pr!=='lp'){P.typeLine(who+': '+pr+': unknown printer');P.status(1);return null}
  return pr;
}
function lpMe(){return P.isRoot()?'root':P.st.user}
cmd('lpr','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),copies=1,F=[];
  for(var i=0;i<A.length;i++){
    var x=A[i];
    if(x.charAt(0)!=='-'||F.length){F.push(x);continue}
    var o=x.charAt(1);
    if(/[PCJT]/.test(o)){if(x.length===2)i++;continue}
    if(/[1234]/.test(o)){i++;continue}
    if(o==='#'&&/^\d/.test(x.slice(2))){var c=parseInt(x.slice(2),10);if(c>0)copies=c}
  }
  if(lpPrinter(A,'lpr')===null)return;
  var num=LPSEQ;LPSEQ=(LPSEQ+1)%1000;
  var job={num:num,owner:lpMe(),files:[]},host=lpHost();
  function test(f){ /* test(): is it a file it can print */
    var n=P.find(f);
    if(!n||!P.unread(n)||n.prot){P.typeLine('lpr: cannot access '+f);return false}
    if(n.type==='d'){P.typeLine('lpr: '+f+' is a directory');return false}
    if(!P.fsize(n)){P.typeLine('lpr: '+f+' is an empty file');return false}
    if(n.bin){P.typeLine('lpr: '+f+' is an executable program and is unprintable');return false}
    return true;
  }
  function queue(){if(job.files.length){job.host=host;LPQ.push(job)}P.status(0)}
  if(!F.length){
    stdinStream(function(s){
      if(!s.length){P.typeLine('lpr: stdin: empty input file');P.status(1);return}
      job.files.push({name:' ',size:s.length,copies:copies});queue();
    });
    return;
  }
  F.forEach(function(f){if(test(f))job.files.push({name:f,size:P.fsize(P.find(f)),copies:copies})});
  queue();
});
function lpArgs(A){ /* the users and job numbers asked about */
  var U=[],J=[];
  A.forEach(function(x,i){if(x.charAt(0)==='-'||x.charAt(0)==='+'||A[i-1]==='-P')return;if(/^\d+$/.test(x))J.push(+x);else U.push(x)});
  return {U:U,J:J};
}
function lpRank(n){var r=['th','st','nd','rd','th','th','th','th','th','th'];return Math.floor(n/10)===1?n+'th':n+r[n%10]}
cmd('lpq','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),lflag=false;
  for(var i=0;i<A.length;i++){
    if(A[i]==='-l')lflag=true;
    else if(/^-P/.test(A[i])){if(A[i].length===2)i++}
    else if(A[i].charAt(0)==='-'){P.typeLine('usage: lpq [-Pprinter] [-l] [+[n]] [user...] [job...]');P.status(1);return}
  }
  if(lpPrinter(A,'lpq')===null)return;
  var q=lpArgs(A);
  if(!LPQ.length){P.typeLine('no entries');return}
  var O=['Warning: no daemon present'];
  if(!lflag)O.push('Rank   Owner      Job  Files'.padEnd(61)+'Total Size'); /* blankfill() leaves its column one past what it printed */
  var rank=0;
  LPQ.forEach(function(j){
    rank++;
    if((q.U.length||q.J.length)&&q.U.indexOf(j.owner)<0&&q.J.indexOf(j.num)<0)return;
    var id=String(j.num).padStart(3,'0')+j.host;
    if(lflag){
      O.push('');
      O.push((j.owner+': '+lpRank(rank)).padEnd(40)+' [job '+id+']');
      j.files.forEach(function(f){var nm=f.name===' '?'(standard input)':f.name;O.push('\t'+(f.copies>1?String(f.copies).padEnd(2)+' copies of '+nm.padEnd(19):nm.padEnd(32))+' '+f.size+' bytes')});
      return;
    }
    var row=lpRank(rank).padEnd(7)+(j.owner.padEnd(10)+' '+String(j.num).padEnd(3)+'  '),first=true,tot=0;
    j.files.forEach(function(f){
      var nm=f.name===' '?'(standard input)':f.name,fill=first?0:2;
      if(nm.length+row.length+1+fill>=58){if(row.length+1<62)row=(row+' ...').padEnd(61)}
      else{row+=(first?'':', ')+nm;first=false}
      tot+=f.copies*f.size;
    });
    O.push(row.padEnd(61)+tot+' bytes');
  });
  P.say(O.map(function(l){return l}));
});
cmd('lprm','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),all=false;
  for(var i=0;i<A.length;i++){
    if(A[i]==='-')all=true;
    else if(/^-P/.test(A[i])){if(A[i].length===2)i++}
    else if(A[i].charAt(0)==='-'){P.typeLine('usage: lprm [-] [-Pprinter] [[job #] [user] ...]');P.status(1);return}
  }
  if(lpPrinter(A,'lprm')===null)return;
  var q=lpArgs(A),me=lpMe(),O=[];
  if(!all&&!q.U.length&&!q.J.length)return; /* the active job: there is none, no daemon is printing */
  LPQ=LPQ.filter(function(j){
    var want=all&&(j.owner===me||me==='root')||q.J.indexOf(j.num)>=0||q.U.indexOf(j.owner)>=0;
    if(!want)return true;
    var id=String(j.num).padStart(3,'0')+j.host;
    if(j.owner!==me&&me!=='root'){O.push('cfA'+id+': Permission denied');return true}
    j.files.forEach(function(f,k){O.push('df'+String.fromCharCode(65+k)+id+' dequeued')});
    O.push('cfA'+id+' dequeued');
    return false;
  });
  P.say(O);
});
cmd('lptest','/usr/ucb',function(a){ /* lptest [length [count]]: the ripple pattern, 79 wide and 200 lines */
  var len=a.length>=1?parseInt(a[0],10)||0:79,count=a.length>=2?parseInt(a[1],10)||0:200,fc=32,O=[];
  for(var i=0;i<count;i++){
    if(++fc===127)fc=32;
    var nc=fc,l='';
    for(var j=0;j<len;j++){l+=String.fromCharCode(nc);if(++nc===127)nc=32}
    O.push(l);
  }
  P.say(O);
});

/* ---------- more of /bin, /usr/bin and /usr/ucb, each as its 4.3BSD source does it ---------- */
function rows(f){return P.colonRows(f)}
function uidOf(n){var r=pwnam(n.owner);return r?+r[2]:/^\d+$/.test(n.owner)?+n.owner:0} /* a file's owner as a number */
function gidOf(n){if(n.group!==undefined)return n.group;var r=pwnam(n.owner);return r?+r[3]:0} /* its group: chgrp's, else its owner's */
function child(words,then){sub(words.map(P.shQuote).join(' '),then)} /* a command run as a child process (fork and execvp) */
function readable(f){var n=P.find(f),r=n&&P.unread(n);return n&&r&&!r.prot?n:null} /* unread() gives a locked stand-in for a file its mode does not let you read */
function cannot(f){return P.find(f)?'Permission denied':P.why(f)} /* perror() after readable() said no */
function bytesOf(n){return n.type==='d'?'':P.joined(P.text(n))}
/* the input files of a filter that takes them in turn (expand, fold, rev ...): each, else the standard input; then(stream) for each,
   bad(name) for one it cannot open (and it stops there unless bad says go on) */
function eachFile(F,then,bad,end){
  var i=0;
  (function next(){
    if(!F.length){stdinStream(function(s){then(s,null);if(end)end()});return}
    if(i>=F.length){if(end)end();return}
    var f=F[i++],n=readable(f);
    if(!n){if(bad(f)===false){if(end)end();return}next();return}
    then(bytesOf(n),f);next();
  })();
}

/* cmp: bin/cmp.c. The first difference by character and line; -l each one, in octal; -s nothing, the status only */
cmd('cmp','/bin',function(a,raw,words){
  var A=words.slice(1),lflg=1;
  if(A.length<2){P.typeLine('cmp: arg count');P.status(2);return}
  if(A[0].slice(0,2)==='-s'){lflg--;A.shift()}
  if(A[0]&&A[0].slice(0,2)==='-l'){lflg++;A.shift()}
  if(A.length<2){P.typeLine('cmp: arg count');P.status(2);return}
  function open(f,then){
    if(f==='-'){stdinStream(then);return}
    var n=readable(f);
    if(!n){if(lflg)err(f+': '+(P.find(f)?'Permission denied':P.why(f)));P.status(2);return}
    then(bytesOf(n));
  }
  function otoi(s){var b=s.charAt(0)==='0'?8:10,v=0;for(var i=0;i<s.length&&/\d/.test(s.charAt(i));i++)v=v*b+(s.charCodeAt(i)-48);return v}
  open(A[0],function(s1){open(A[1],function(s2){
    var i=A[2]?otoi(A[2]):0,j=A[3]?otoi(A[3]):0,chr=0,line=1,O=[],ef=false;
    if(i>s1.length){P.typeLine('cmp: EOF on '+A[0]);P.status(1);return}
    if(j>s2.length){P.typeLine('cmp: EOF on '+A[1]);P.status(1);return}
    for(;;){
      chr++;
      var c1=i<s1.length?s1.charCodeAt(i++)&255:-1,c2=j<s2.length?s2.charCodeAt(j++)&255:-1;
      if(c1===c2){if(c1===10)line++;if(c1<0){P.say(O);P.status(ef?1:0);return}continue}
      if(!lflg){P.status(1);return}
      if(c1<0){O.push('cmp: EOF on '+A[0]);P.say(O);P.status(1);return}
      if(c2<0){O.push('cmp: EOF on '+A[1]);P.say(O);P.status(1);return}
      if(lflg===1){P.typeLine(A[0]+' '+A[1]+' differ: char '+chr+', line '+line);P.status(1);return}
      ef=true;O.push(String(chr).padStart(6)+' '+c1.toString(8).padStart(3)+' '+c2.toString(8).padStart(3));
    }
  })});
});

/* comm: usr.bin/comm.c. Lines only in the first, only in the second, in both, in three columns a tab apart; -123 leave them out */
cmd('comm','/usr/bin',function(a,raw,words){
  var A=words.slice(1),one=false,two=false,three=false,ldr=['','\t','\t\t'];
  if(A.length&&A[0].charAt(0)==='-'&&A[0].length>1){
    var o=A.shift();
    for(var i=1;i<o.length;i++){var c=o.charAt(i);if(c==='1'){if(!one){one=true;ldr[1]='';ldr[2]='\t'}}else if(c==='2'){if(!two){two=true;ldr[2]=one?'':'\t'}}else if(c==='3')three=true;else{err('comm: illegal flag');P.status(1);return}}
  }
  if(A.length<2){err('comm: arg count');P.status(1);return}
  function open(f,then){if(f==='-'){stdinStream(then);return}var n=readable(f);if(!n){err(f+': '+cannot(f));P.status(1);return}then(bytesOf(n))}
  open(A[0],function(s1){open(A[1],function(s2){
    function rd(s){var L=s.split('\n');L.pop();return L.map(function(l){return l.slice(0,254)})}
    var L1=rd(s1),L2=rd(s2),i=0,j=0,O=[];
    function wr(s,n){if(n===1&&one||n===2&&two||n===3&&three)return;O.push(ldr[n-1]+s)}
    while(i<L1.length||j<L2.length){
      if(i>=L1.length){wr(L2[j++],2);continue}
      if(j>=L2.length){wr(L1[i++],1);continue}
      var x=L1[i],y=L2[j];
      if(x===y){wr(x,3);i++;j++}
      else if(x<y){wr(x,1);i++}
      else{wr(y,2);j++}
    }
    P.say(O);P.status(0);
  })});
});

/* rev: usr.bin/rev.c, each line backwards */
cmd('rev','/usr/bin',function(a){
  var O=[];
  eachFile(a,function(s){var L=s.split('\n'),last=L.pop();L.forEach(function(l){O.push(l.split('').reverse().join(''))});if(last)O.push(last.split('').reverse().join(''))},
    function(f){err('rev: cannot open '+f);P.say(O);P.status(1);return false},function(){P.say(O)});
});

/* fold: ucb/fold.c. -width (80): a line wider than that is broken; tabs go to the next multiple of 8 */
cmd('fold','/usr/ucb',function(a){
  var A=a.slice(),w=80;
  if(A.length&&A[0].charAt(0)==='-'){var m=/^-(\d*)(.*)$/.exec(A[0]);w=+m[1]||0;if(m[2]){P.typeLine('Bad number for fold');P.status(1);return}A.shift()}
  var o='',col=0;
  function put(c){
    var nc=c==='\n'||c==='\r'?0:c==='\t'?(col+8)&~7:c==='\b'?(col?col-1:0):col+1;
    if(nc>w){o+='\n';col=0}
    o+=c;
    col=c==='\n'||c==='\r'?0:c==='\t'?(col+8)&~7:c==='\b'?(col?col-1:0):col+1;
  }
  eachFile(A,function(s){for(var i=0;i<s.length;i++)put(s.charAt(i))},function(f){P.say(lines(o));o='';err(f+': '+P.why(f));P.status(1);return false},function(){P.say(lines(o))});
});

/* expand: ucb/expand.c. Tabs to blanks: every 8, every n with -n, or at the columns -n1,n2,... */
cmd('expand','/usr/ucb',function(a){
  var A=a.slice(),stops=[],o='';
  function getstops(s){
    stops=[];var p=1;
    for(;;){var m=/^\d*/.exec(s.slice(p))[0],v=+m||0;p+=m.length;if(v<=0||v>256||stops.length&&v<=stops[stops.length-1])return false;stops.push(v);if(p>=s.length)return true;if(s.charAt(p++)!==',')return false}
  }
  while(A.length&&A[0].charAt(0)==='-'){if(!getstops(A.shift())){err('Bad tab stop spec');P.status(1);return}}
  function run(s){
    var col=0;
    for(var i=0;i<s.length;i++){
      var c=s.charAt(i);
      if(c==='\t'){
        if(!stops.length){do{o+=' ';col++}while(col&7);continue}
        if(stops.length===1){do{o+=' ';col++}while((col-1)%stops[0]!==stops[0]-1);continue}
        var n=0;while(n<stops.length&&stops[n]<=col)n++;
        if(n===stops.length){o+=' ';col++;continue}
        while(col<stops[n]){o+=' ';col++}
        continue;
      }
      if(c==='\b'){if(col)col--;o+=c;continue}
      o+=c;col=c==='\n'?0:col+1;
    }
  }
  eachFile(A,run,function(f){P.say(lines(o));o='';err(f+': '+P.why(f));P.status(1);return false},function(){P.say(lines(o))});
});

/* unexpand: ucb/unexpand.c. Blanks back to tabs, at the start of each line; -a everywhere */
cmd('unexpand','/usr/ucb',function(a){
  var A=a.slice(),all=false,O=[];
  if(A.length&&A[0].charAt(0)==='-'){if(A[0]!=='-a'){err('usage: unexpand [ -a ] file ...');P.status(1);return}all=true;A.shift()}
  function tabify(l){
    var o='',ocol=0,dcol=0,i=0;
    for(;;){
      var c=i<l.length?l.charAt(i):'';
      if(c===' '){dcol++;i++;continue}
      if(c==='\t'){dcol=(dcol+8)&~7;i++;continue}
      while(((ocol+8)&~7)<=dcol){if(ocol+1===dcol)break;o+='\t';ocol=(ocol+8)&~7}
      while(ocol<dcol){o+=' ';ocol++}
      if(c===''||!all)return o+l.slice(i);
      o+=c;ocol++;dcol++;i++;
    }
  }
  eachFile(A,function(s){var L=s.split('\n'),last=L.pop();L.forEach(function(l){O.push(tabify(l))});if(last){O.push(tabify(last));O.open=true}},function(f){P.say(O);O=[];err(f+': '+P.why(f));P.status(1);return false},function(){P.say(O)});
});

/* colrm: ucb/colrm.c. colrm [first [last]]: the columns from first to last go, from the standard input */
cmd('colrm','/usr/ucb',function(a){
  function getn(s){var m=/^\d*/.exec(s||'')[0];return +m||0}
  var first=getn(a[0]),last=getn(a[1]);
  stdinStream(function(s){
    var o='',ct=0;
    for(var i=0;i<s.length;i++){
      var c=s.charAt(i);
      ct=c==='\t'?(ct+8)&~7:c==='\b'?(ct?ct-1:0):ct+1;
      if(c==='\n'){o+=c;ct=0;continue}
      if(!first||ct<first||last&&ct>last){o+=c;continue} /* first to last, both counted, go */
    }
    P.say(lines(o));
  });
});

/* basename: usr.bin/basename.c. The name after the last /, less the suffix if given (and not all of it) */
cmd('basename','/usr/bin',function(a){
  if(!a.length){P.typeLine('');P.status(1);return}
  var s=a[0],b=s.slice(s.lastIndexOf('/')+1);
  if(a.length>1){ /* compared from the end: all of the suffix there, or the name used up, and it is cut there */
    var i=b.length,j=a[1].length,cut=true;
    while(i>0&&j>0)if(b.charAt(--i)!==a[1].charAt(--j)){cut=false;break}
    if(cut)b=b.slice(0,i);
  }
  P.typeLine(b);P.status(0);
});

/* sum: usr.bin/sum.c. Its 16-bit rotating checksum and the size in 1024-byte blocks, with the name when there is more than one */
cmd('sum','/usr/bin',function(a){
  var errs=0,O=[];
  function one(s,name){
    var sum=0;
    for(var i=0;i<s.length;i++){sum=sum&1?(sum>>1)+0x8000:sum>>1;sum=(sum+(s.charCodeAt(i)&255))&0xFFFF}
    O.push(String(sum).padStart(5,'0')+String(Math.ceil(s.length/1024)).padStart(6)+(a.length>1?' '+name:''));
  }
  if(!a.length){stdinStream(function(s){one(s);P.say(O)});return}
  a.forEach(function(f){var n=readable(f);if(!n||n.type==='d'&&false){P.say(O);O=[];err("sum: Can't open "+f);errs+=10;return}one(bytesOf(n),f)});
  P.say(O);P.status(errs);
});

/* yes: ucb/yes.c, its argument (or y) for ever, until it is interrupted or nothing reads it */
cmd('yes','/usr/ucb',function(a){
  var w=a.length?a[0]:'y',made=0;
  (function batch(){P.queue(function(){
    var L=[];for(var i=0;i<24;i++)L.push(w);
    P.say(L);made+=24;
    if(P.piped()&&made>=10000)return;
    P.queue(function(){return P.sleep(0)});
    batch();
  })})();
});

/* strings: ucb/strings.c. Runs of four (or -n) printable characters ending in a NUL or newline; of an a.out only its data, unless -a
   (or -); -o their offsets. The programs here carry no data of their own */
cmd('strings','/usr/ucb',function(a){
  var A=a.slice(),minl=4,oflg=false,O=[];
  while(A.length&&A[0].charAt(0)==='-'){
    var x=A.shift();
    if(x==='-')continue;
    for(var i=1;i<x.length;i++){var c=x.charAt(i);if(c==='o')oflg=true;else if(c==='a');else if(/\d/.test(c)){minl=parseInt(x.slice(i),10);break}else{err('Usage: strings [ -a ] [ -o ] [ -# ] [ file ... ]');P.status(1);return}}
  }
  function scan(s){
    var buf='',at=0;
    for(var i=0;i<=s.length;i++){
      var c=i<s.length?s.charAt(i):'\0',k=c.charCodeAt(0);
      if(c==='\0'||c==='\n'){if(buf.length>=minl)O.push((oflg?String(at).padStart(7)+' ':'')+buf);buf='';at=i+1;continue}
      if(k<32&&c!=='\t'||k>126){buf='';at=i+1;continue}
      buf+=c;
    }
  }
  if(!A.length){stdinStream(function(s){scan(s);P.say(O)});return}
  for(var j=0;j<A.length;j++){var n=readable(A[j]);if(!n){P.say(O);err(A[j]+': '+cannot(A[j]));P.status(1);return}if(!n.bin)scan(bytesOf(n))}
  P.say(O);
});

/* look: usr.bin/look.c. The lines of /usr/dict/words (or file) that begin with string; -d dictionary order, -f fold case (both
   without a file) */
cmd('look','/usr/bin',function(a){
  var A=a.slice(),df=false,ff=false,file=null;
  while(A.length&&A[0].charAt(0)==='-'){var x=A.shift();if(/d/.test(x))df=true;if(/f/.test(x))ff=true}
  if(!A.length)return;
  var word=A[0];
  if(A.length>1)file=A[1];else{df=true;ff=true;file='/usr/dict/words'}
  var n=readable(file);
  if(!n){err("look: can't open "+file);P.status(2);return}
  function key(s){if(df)s=s.replace(/[^A-Za-z0-9 \t]/g,'');if(ff)s=s.toLowerCase();return s}
  var w=key(word),O=P.text(n).filter(function(l){return key(l).slice(0,w.length)===w});
  P.say(O);P.status(O.length?0:1);
});

/* fmt: ucb/Mail/fmt.c. Lines filled to 72 (or -width) columns; a blank line, a change of indent or a line starting with . breaks it;
   two blanks after . : ! ? at the end of a line; the indent comes back as tabs */
cmd('fmt','/usr/ucb',function(a){
  var width=72,F=[],errs=0,O=[],pfx=0,outp=null,lineno=1,mark=-10;
  for(var i=0;i<a.length;i++){
    if(a[i].charAt(0)==='-'){width=parseInt(a[i].slice(1),10)||0;if(width<=0||width>=1022){err('fmt:  bad width: '+width);P.status(1);return}continue}
    F.push(a[i]);
  }
  function oflush(){
    if(outp===null)return;
    var l=outp.replace(/ +$/,''),b=/^ */.exec(l)[0].length;
    O.push('\t'.repeat(b>>3)+' '.repeat(b&7)+l.slice(b));outp=null;
  }
  function leadin(){outp=' '.repeat(pfx)}
  function pack(w){
    if(outp===null)leadin();
    if(w.length+outp.length<=width){outp+=w;return}
    if(outp.length>pfx){oflush();leadin()}
    outp+=w;
  }
  function prefix(line){
    if(!line.length){oflush();O.push('');return}
    var np=/^ */.exec(line)[0].length,cp=line.slice(np),h=/^From /.test(cp);
    if(np!==pfx&&(np>pfx||Math.abs(pfx-np)>8))oflush();
    if(h){oflush();mark=lineno}
    if(lineno-mark<3&&lineno-mark>0&&/^(To|Subject|Cc)/.test(cp)){h=true;oflush()}
    if(!h&&(h=cp.charAt(0)==='.'))oflush();
    pfx=np;
    var k=0;
    while(k<cp.length){
      var w='';
      while(k<cp.length&&cp.charAt(k)!==' '){if(cp.charAt(k)==='\\'&&/\s/.test(cp.charAt(k+1)))w+=cp.charAt(k++);w+=cp.charAt(k++)}
      if(k>=cp.length){w+=' ';if('.:!?'.indexOf(cp.charAt(k-1))>=0)w+=' '}
      while(cp.charAt(k)===' '){w+=' ';k++}
      pack(w);
    }
    if(h)oflush();
    lineno++;
  }
  function run(s){
    var L=s.split('\n');if(L[L.length-1]==='')L.pop();
    L.forEach(function(l){
      var b='';for(var i=0;i<l.length;i++){var c=l.charAt(i),k=c.charCodeAt(0);if(c==='\b'){b=b.slice(0,-1);continue}if((k<32||k>=127)&&c!=='\t')continue;b+=c}
      var t='',col=0;for(i=0;i<b.length;i++){if(b.charAt(i)!=='\t'){t+=b.charAt(i);col++;continue}do{t+=' ';col++}while(col&7)}
      prefix(t.replace(/ +$/,''));
    });
  }
  if(!F.length){stdinStream(function(s){run(s);oflush();P.say(O)});return}
  F.forEach(function(f){var n=readable(f);if(!n){oflush();P.say(O);O=[];err(f+': '+cannot(f));errs++;return}run(bytesOf(n))});
  oflush();P.say(O);P.status(errs);
});

/* egrep and fgrep: usr.bin/egrep.y and fgrep.c. One option to an argument (-v -c -l -n -h -s -b -e -f; fgrep also -x and -i or -y);
   egrep's expressions have | ( ) * + ? and newlines for |; fgrep's are strings, one a line. The name goes before each line when there
   is more than one file. 1 when nothing matched, 2 for a file it cannot open */
function grepish(who,fixed){return function(a,raw,words){
  var A=words.slice(1),f={},pat=null,O=[],ret=0,succ=0;
  while(A.length&&A[0].charAt(0)==='-'){
    var c=A[0].charAt(1);A.shift();
    if(c==='e'){break}
    if('shbcflnv'.indexOf(c)>=0||fixed&&'xiy'.indexOf(c)>=0){f[c==='y'?'i':c]=true;continue}
    err(who+': unknown flag');
  }
  if(!A.length){P.status(2);return}
  if(f.f){var pf=readable(A[0]);if(!pf){err(who+": can't open "+A[0]);P.status(2);return}pat=bytesOf(pf).replace(/\n$/,'')}
  else pat=A[0];
  A.shift();
  var re;
  if(fixed){
    var W=pat.split('\n');
    re=new RegExp((f.x?'^(?:':'(?:')+W.map(function(w){return w.replace(/[\\^$.|?*+()[\]{}\/]/g,'\\$&')}).join('|')+(f.x?')$':')'),f.i?'i':'');
  }
  else{
    var src='',inC=false;
    for(var i=0;i<pat.length;i++){
      var ch=pat.charAt(i);
      if(inC){if(ch===']'&&src.slice(-1)!=='['&&src.slice(-2)!=='[^'){inC=false;src+=']';continue}src+=ch==='\\'?'\\\\':ch;continue}
      if(ch==='\\'){i++;src+=pat.charAt(i).replace(/[\\^$.|?*+()[\]{}\/-]/g,'\\$&');continue}
      if(ch==='['){inC=true;src+='[';continue}
      if(ch==='\n'){src+='|';continue}
      if('.|*+?()^$'.indexOf(ch)>=0){src+=ch;continue}
      src+=ch.replace(/[\]{}\/-]/g,'\\$&');
    }
    try{re=new RegExp(src)}catch(e){err('egrep: syntax error');P.status(2);return}
  }
  var nfile=A.length;
  function scan(s,name){
    var L=s.split('\n');if(L[L.length-1]==='')L.pop();
    var cnt=0;
    for(var k=0;k<L.length;k++){
      if(re.test(L[k])===!f.v){
        succ++;cnt++;
        if(f.s||f.c)continue;
        if(f.l){O.push(name);return}
        O.push((nfile>1&&!f.h?name+':':'')+(f.n?(k+1)+':':'')+L[k]);
      }
    }
    if(f.c&&!f.s)O.push((nfile>1&&!f.h?name+':':'')+cnt);
  }
  if(!nfile){if(f.l){P.status(1);return}stdinStream(function(s){scan(s,'');P.say(O);P.status(succ?0:1)});return}
  A.forEach(function(x){var n=readable(x);if(!n){P.say(O);O=[];err(who+": can't open "+x);ret=2;return}scan(bytesOf(n),x)});
  P.say(O);P.status(ret||(succ?0:1));
}}
cmd('egrep','/usr/bin',grepish('egrep',false));
cmd('fgrep','/usr/bin',grepish('fgrep',true));

/* split: usr.bin/split.c. split [-n] [file [name]]: n lines (1000) to each of nameaa, nameab ... (x without a name) */
cmd('split','/usr/bin',function(a){
  var A=a.slice(),n=1000,inf=null,name='x';
  while(A.length){var x=A.shift();if(x.charAt(0)==='-'&&x.length>1){n=parseInt(x.slice(1),10)||0;continue}if(inf===null){inf=x;continue}name=x}
  function go(s){
    var L=s.split('\n'),open=L[L.length-1]!=='';if(!open)L.pop();
    for(var k=0,f=0;k<L.length;k+=n,f++){
      var part=L.slice(k,k+n);if(open&&k+n>=L.length)part.open=true;
      var nm=name+String.fromCharCode(97+Math.floor(f/26))+String.fromCharCode(97+f%26);
      if(!P.writeFile(nm,part,false)){err('Cannot create output');P.status(1);return}
    }
  }
  if(inf===null||inf==='-'){stdinStream(go);return}
  var nd=readable(inf);if(!nd){err(inf+': '+cannot(inf));P.status(1);return}
  go(bytesOf(nd));
});

/* join: usr.bin/join.c. The lines of two sorted files that agree on a field (the first; -j1 n, -j2 n, -j n), the field then the rest of
   each; -an the unpaired lines of file n too, -e what an empty field is, -o which fields, -tc the separator */
cmd('join','/usr/bin',function(a,raw,words){
  var A=words.slice(1),j1=1,j2=1,an=[],es='',olist=null,tab=null;
  function usage(){err('join: usage: join [-an] [-estring] [-j1 x -j2 y] [-o list] [-tc] file1 file2');P.status(2)}
  while(A.length>2&&A[0].charAt(0)==='-'){
    var x=A.shift(),c=x.charAt(1);
    if(c==='a'){an.push(+x.charAt(2)||1)}
    else if(c==='e'){es=x.length>2?x.slice(2):A.shift()}
    else if(c==='t'){tab=x.charAt(2)}
    else if(c==='j'){var w=x.charAt(2),v=+A.shift();if(w==='1')j1=v;else if(w==='2')j2=v;else j1=j2=v}
    else if(c==='o'){olist=[];while(A.length>2&&/^\d\.\d+$/.test(A[0])){var o=A.shift().split('.');olist.push([+o[0],+o[1]])}}
    else{usage();return}
  }
  if(A.length!==2){usage();return}
  function open(f){if(f==='-')return null;var n=readable(f);if(!n){err('join: '+"can't open "+f);P.status(2);return false}return bytesOf(n)}
  var s1=open(A[0]);if(s1===false)return;var s2=open(A[1]);if(s2===false)return;
  function rows(s){var L=s.split('\n');if(L[L.length-1]==='')L.pop();return L.map(function(l){return tab?l.split(tab):l.trim().split(/[ \t]+/).filter(Boolean)})}
  function go(R1,R2){
    var O=[],i=0,j=0,sep=tab||' ';
    function fld(r,k){return r&&r[k-1]!==undefined&&r[k-1]!==''?r[k-1]:es}
    function out(r1,r2){
      if(olist){O.push(olist.map(function(o){return fld(o[0]===1?r1:r2,o[1])}).join(sep));return}
      var L=[r1?r1[j1-1]:r2[j2-1]];
      if(r1)r1.forEach(function(v,k){if(k!==j1-1)L.push(v)});
      if(r2)r2.forEach(function(v,k){if(k!==j2-1)L.push(v)});
      O.push(L.join(sep));
    }
    /* join.c's merge as it is: file 2 is read again from where the last run of equal keys began (ftell/fseek), so input that is not
       sorted gives what the real one gives (real 4.3BSD under simh: join /etc/group /etc/group printed only wheel:*:0:root). A line
       with no fields counts as the end of its file, as input() returning 0 does there */
    var r1,r2,n1,n2,i1=0,i2=0,bot2,top2,af=(an.indexOf(1)>=0?1:0)|(an.indexOf(2)>=0?2:0),guard=0;
    function get1(){r1=R1[i1++];n1=r1?r1.length:0}
    function get2(){r2=R2[i2++];n2=r2?r2.length:0}
    function comp(){var x=r1[j1-1]||'',y=r2[j2-1]||'';return x<y?-1:x>y?1:0}
    get1();bot2=i2;get2();
    while((n1>0&&n2>0||af&&n1+n2>0)&&++guard<1e6){
      if(n1>0&&n2>0&&comp()>0||n1===0){if(af&2)out(null,r2);bot2=i2;get2()}
      else if(n1>0&&n2>0&&comp()<0||n2===0){if(af&1)out(r1,null);get1()}
      else{
        while(n2>0&&comp()===0){out(r1,r2);top2=i2;get2()}
        i2=bot2;get2();get1();
        for(;++guard<1e6;){
          if(n1>0&&n2>0&&comp()===0){out(r1,r2);get2()}
          else if(n1>0&&n2>0&&comp()<0||n2===0){i2=bot2;get2();get1()}
          else{i2=top2;bot2=top2;get2();break}
        }
      }
    }
    P.say(O);
  }
  if(s1===null)stdinStream(function(s){go(rows(s),rows(s2))});
  else if(s2===null)stdinStream(function(s){go(rows(s1),rows(s))});
  else go(rows(s1),rows(s2));
});

/* tsort: usr.bin/tsort.c. Pairs of names, the first before the second; an odd one out is "odd data", a loop "cycle in data" */
cmd('tsort','/usr/bin',function(a){
  function go(s){
    var W=s.split(/[ \t\n]+/).filter(Boolean);
    if(W.length%2){err('tsort: odd data');P.status(1);return}
    var nodes=[],pred={},succ={};
    function node(n){if(!(n in pred)){pred[n]=0;succ[n]=[];nodes.push(n)}}
    for(var i=0;i<W.length;i+=2){node(W[i]);node(W[i+1]);if(W[i]!==W[i+1]){succ[W[i]].push(W[i+1]);pred[W[i+1]]++}}
    var O=[],done={},left=nodes.length;
    while(left){
      var any=false;
      for(i=0;i<nodes.length;i++){var n=nodes[i];if(done[n]||pred[n])continue;done[n]=true;left--;any=true;O.push(n);succ[n].forEach(function(m){pred[m]--})}
      if(!any){
        P.say(O);O=[];err('tsort: cycle in data');
        var c=nodes.filter(function(n){return !done[n]})[0];err('tsort: '+c);done[c]=true;left--;O.push(c);succ[c].forEach(function(m){pred[m]--});
      }
    }
    P.say(O);
  }
  if(a.length){var n=readable(a[0]);if(!n){err('tsort: cannot open '+a[0]);P.status(1);return}go(bytesOf(n));return}
  stdinStream(go);
});

/* find: usr.bin/find/find.c, V7's with -ls, -nouser, -nogroup and -xdev, its messages "< name >"; find name alone looks in the nightly
   list of every path. Nothing is printed without -print; each folder is gone into in the order it holds its names */
function gmatch(s,p){if(s.charAt(0)==='.'&&p.charAt(0)!=='.')return false;return amatch(s,0,p,0)}
function amatch(s,i,p,j){ /* find.c amatch(): * ? [...] (with ranges and !), the rest itself */
  for(;;){
    var c=p.charAt(j);
    if(j>=p.length)return i>=s.length;
    if(c==='['){
      if(i>=s.length)return false;
      var k=false,lc=-1,cc,sc=s.charCodeAt(i),q=j+1,not=false;
      for(;q<p.length;q++){
        cc=p.charAt(q);
        if(cc===']'){if(k!==not)return amatch(s,i+1,p,q+1);return false}
        if(cc==='-'&&lc>=0&&q+1<p.length&&p.charAt(q+1)!==']'){var hi=p.charCodeAt(++q);if(lc<=sc&&sc<=hi)k=true;lc=-1;continue}
        lc=p.charCodeAt(q);if(lc===sc)k=true;
      }
      return false;
    }
    if(c==='*'){for(var x=i;x<=s.length;x++)if(amatch(s,x,p,j+1))return true;return false}
    if(i>=s.length)return false;
    if(c!=='?'&&c!==s.charAt(i))return false;
    i++;j++;
  }
}
cmd('find','/usr/bin',function(a,raw,words){
  var A=words.slice(1),Ai=0,rand=0,strikes=0,DAY=864e5,now=P.now();
  function out(t){P.typeLine(t)}
  if(!A.length){err('Usage: find name, or find path-list predicate-list');P.status(1);return}
  if(A.length===1){fastfind(A[0]);return}
  var paths=0;
  for(;Ai<A.length-1;Ai++,paths++)if(A[Ai].charAt(0)==='-'||A[Ai]==='('||A[Ai]==='!')break;
  if(!paths){err('Usage: find path-list predicate-list');P.status(1);return}
  function fail(m){throw {find:m}}
  function nxt(){if(strikes===3)fail('find: incomplete statement');if(Ai>=A.length){strikes++;Ai=A.length+1;return ''}return A[Ai++]}
  function back(){if(Ai<=A.length)Ai--}
  function exp(){var p1=e1();if(nxt()==='-o'){rand--;var p2=exp();return {k:'or',l:p1,r:p2}}back();return p1}
  function e1(){var p1=e2(),x=nxt();if(x==='-a'||x==='('||x==='!'||x.charAt(0)==='-'&&x!=='-o'){if(x!=='-a')Ai--;rand--;return {k:'and',l:p1,r:e1()}}back();return p1}
  function e2(){if(rand)fail('find: operand follows operand');rand++;if(nxt()==='!')return {k:'not',l:e3()};back();return e3()}
  function e3(){
    var x=nxt(),b,s,i;
    if(x==='('){rand--;var p=exp();if(nxt()!==')')fail('find: bad option < '+x+' >');return p}
    if(x==='-print')return {k:'print'};
    if(x==='-nouser'||x==='-nogroup')return {k:x.slice(1)};
    if(x==='-ls')return {k:'ls'};
    if(x==='-xdev')return {k:'true'};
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
    if(x==='-newer'){var nn=P.find(b);if(!nn)fail('find: cannot access < '+b+' >');return {k:'newer',d:nn.date}}
    fail('find: bad option < '+x+' >');
  }
  var ex;
  try{ex=exp();if(Ai<A.length)fail('find: missing conjunction')}catch(e){if(!e||!e.find)throw e;err(e.find);P.status(1);return}
  function scomp(a,b,s){return s==='+'?a>b:s==='-'?a<-b:a===b}
  function mode(n){return parseInt(P.octMode(n),8)}
  function ev(t,f,k){ /* the expression for one file, then k(its value): -exec and -ok wait for their command */
    switch(t.k){
      case 'and':ev(t.l,f,function(v){if(!v)k(false);else ev(t.r,f,k)});return;
      case 'or':ev(t.l,f,function(v){if(v)k(true);else ev(t.r,f,k)});return;
      case 'not':ev(t.l,f,function(v){k(!v)});return;
      case 'print':out(f.path);k(true);return;
      case 'true':k(true);return;
      case 'nouser':k(!pwuid(uidOf(f.n)));return;
      case 'nogroup':k(!rows('/etc/group').some(function(r){return +r[2]===gidOf(f.n)}));return;
      case 'ls': /* list(): ls -gilds's columns */
        var pw=pwuid(uidOf(f.n)),gr=rows('/etc/group').filter(function(r){return +r[2]===gidOf(f.n)})[0],sz=f.n.type==='d'?512:P.fsize(f.n);
        out(String(P.ino(f.name)).padStart(6)+' '+String(Math.ceil(sz/1024)).padStart(4)+' '+P.modeOf(f.n)+' '+String(P.links(f.n)).padStart(2)+' '+(pw?pw[0]:String(uidOf(f.n))).padEnd(8)+' '+(gr?gr[0]:String(gidOf(f.n))).padEnd(8)+' '+String(sz).padStart(8)+' '+P.short(f.n.date)+' '+f.path);
        k(true);return;
      case 'name':k(gmatch(f.name,t.p));return;
      case 'time':k(scomp(Math.floor((now-f.n.date)/DAY),t.n,t.s));return;
      case 'user':k(scomp(uidOf(f.n),t.n,t.s));return;
      case 'group':k(t.n===gidOf(f.n));return;
      case 'inum':k(scomp(P.ino(f.name),t.n,t.s));return;
      case 'size':k(scomp(Math.floor((P.fsize(f.n)+511)/512),t.n,t.s));return;
      case 'links':k(scomp(P.links(f.n),t.n,t.s));return;
      case 'perm':k((mode(f.n)&(t.s==='-'?t.n:4095)&4095)===t.n);return;
      case 'type':k(t.t==='d'?f.n.type==='d':t.t==='f'?f.n.type==='f'&&!f.n.dev:t.t==='c'?!!f.n.dev:false);return;
      case 'newer':k(f.n.date>t.d);return;
      case 'exec':case 'ok':
        var W=[];for(var i=t.at;i<A.length&&A[i]!==';';i++)W.push(A[i]==='{}'?f.path:A[i]); /* doex(): from the word after -exec or -ok */
        if(!W.length){k(false);return}
        function run(){child(W,function(s){k(!s)})}
        if(t.k==='exec'){run();return}
        P.ask('< '+A[t.at]+' ... '+f.path+' > ?   ',function(l){if(l===null){P.status(2);stop=true;return}if(l!==P.INT&&l.charAt(0)==='y')run();else k(false)});
        return;
    }
    k(false);
  }
  var stop=false;
  function descend(path,name,n,depth,done){ /* stat, the expression, then the folder's names in its own order */
    if(!n){err('find: bad status < '+path+' >');done();return}
    ev(ex,{path:path,name:name,n:n},function(){
      if(stop||n.type!=='d'||n.prot||!P.may(n,'x')||depth>40){done();return}
      var K=Object.keys(n.kids),i=0;
      (function next(){
        if(stop||i>=K.length){done();return}
        var k=K[i++];
        P.queue(function(){descend(path.replace(/\/$/,'')+'/'+k,k,n.kids[k],depth+1,next)});
      })();
    });
  }
  var pi=0;
  (function nextPath(){
    if(stop||pi>=paths)return;
    var p=A[pi++],sl=p.lastIndexOf('/');
    if(sl>=0&&!P.find(p.slice(0,sl)||'/')){err('find: bad starting directory');P.status(2);return}
    descend(p,sl>=0?p.slice(sl+1):p,P.find(p),0,nextPath);
  })();
});

function pwuid(n){return rows('/etc/passwd').filter(function(r){return +r[2]===n})[0]||null}
function fastfind(pat){ /* find name: the nightly list of every path (/usr/lib/find/find.codes), those with name in them; with * ? or [ in it, the
                           whole path must match it */
  var L=[],glob=/[*?[]/.test(pat);
  (function walk(n,p,d){if(d>40)return;Object.keys(n.kids||{}).forEach(function(k){var c=n.kids[k];if(!c||c.parent!==n)return;var q=(p==='/'?'':p)+'/'+k;L.push(q);if(c.type==='d'&&!/^\/tmp$/.test(q))walk(c,q,d+1)})})(P.find('/'),'/',0);
  L.sort();
  P.say(L.filter(function(q){return glob?amatch(q,0,pat,0):q.indexOf(pat)>=0}));
}

/* pr: bin/pr.c, V7's. 66-line pages: two blank lines, the heading (the file's date, its name or -h's, the page), two more, 56 lines
   of text, five blank; -n columns side by side, -m the files side by side, -t no heading or trailer, -l and -w the length and width,
   -s a separator, +n from page n */
cmd('pr','/bin',function(a,raw,words){
  var A=words.slice(1),ncol=1,header=null,ntflg=false,length=66,width=72,tabc='',mflg=false,fpage=0,files=[],O=[];
  for(var i=0;i<A.length;i++){
    var w=A[i];
    if(w.charAt(0)==='-'){
      var c=w.charAt(1);
      if(c==='h'){if(i+1<A.length)header=A[++i];continue}
      if(c==='t'){ntflg=true;continue}
      if(c==='l'){length=parseInt(w.slice(2),10)||0;continue}
      if(c==='w'){width=parseInt(w.slice(2),10)||0;continue}
      if(c==='s'){tabc=w.charAt(2)||'\t';continue}
      if(c==='m'){mflg=true;continue}
      ncol=parseInt(w.slice(1),10)||0;continue;
    }
    if(w.charAt(0)==='+'){fpage=parseInt(w.slice(1),10)||0;continue}
    files.push(w);
    if(mflg)break;
  }
  function untab(l){return tabc?l:P.detab(l)}
  function stamp(d){return P.short(d)+' '+d.getFullYear()} /* ctime's "Nov 19 12:00" and the year */
  function print(L,name,date){
    var margin=ntflg?0:10;
    if(length<=margin)length=66;
    if(width<=0)width=72;
    var cols=mflg?L.length:ncol;
    if(cols>72||cols>width){err('pr: No room for columns.');return false}
    var colw=Math.floor(width/Math.max(cols,1)),per=length-margin,page=1,h=header===null?name:header;
    var src=mflg?null:L.map(untab),at=0;
    while(mflg?L.some(function(f){return f.at<f.L.length}):at<src.length){
      var P2=[];
      if(!ntflg)P2.push('','',stamp(date)+'  '+h+' Page '+page,'','');
      for(var r=0;r<per;r++){
        var line='';
        if(mflg){
          L.forEach(function(f,ci){var t=f.at<f.L.length?untab(f.L[f.at]):'';f.at++;if(ci<L.length-1){t=tabc?t+tabc:t.slice(0,colw).padEnd(colw)}line+=t});
        }
        else if(cols<=1){if(at<src.length)line=src[at++];else{P2.push('');continue}}
        else for(var ci=0;ci<cols;ci++){
          var k=at+ci*per+r,t=k<src.length?src[k]:'';
          line+=ci<cols-1?(tabc?(k<src.length?t+tabc:''):t.slice(0,colw).padEnd(colw)):t;
        }
        P2.push(line.replace(/ +$/,''));
      }
      if(!mflg&&cols>1)at+=per*cols;
      if(!ntflg)while(P2.length<length)P2.push('');
      if(page>=fpage)O=O.concat(P2);
      page++;
      if(mflg&&!L.some(function(f){return f.at<f.L.length}))break;
    }
    return true;
  }
  if(mflg){
    var M=[];files=A.slice(A.indexOf(files[0])).filter(function(x){return x.charAt(0)!=='-'&&x.charAt(0)!=='+'});
    files.forEach(function(x){var n=P.unread(P.find(x));if(n&&!n.prot&&n.type!=='d')M.push({L:P.text(n),at:0})});
    print(M,'',P.now());P.say(O);return;
  }
  if(!files.length){P.input([],function(L){print(L,'',P.now());P.say(O)});return}
  for(var f=0;f<files.length;f++){
    var n=P.unread(P.find(files[f]));
    if(!n||n.prot||n.type==='d'){if(P.piped())err("pr: can't open "+files[f]);continue}
    if(print(P.text(n),files[f],n.date)===false)break;
  }
  P.say(O);
});


/* ---------- programs whose first answer is all there is to them here: what each says when run as a visitor would first run it, as
   4.3BSD's did on a machine with no tape, no a.out, no Pascal program and no uucp neighbours. [lines, to the error output, status] ---------- */
var SAYS={
  ar:['/bin',['usage: ar [mrxtdpq][uvnbailo] archive files ...'],1,1],
  chgrp:['/bin',['usage: chgrp [-fR] gid file ...'],1,255],
  mt:['/bin',['usage: mt [ -f device ] command [ count ]'],1,1],
  nm:['/bin',['nm: a.out: cannot open'],1,1],
  pagesize:['/bin',['1024'],0,0],
  hostid:['/bin',['0x2000000'],0,0],
  rmail:['/bin',['Usage: rmail user ...'],1,1],
  size:['/bin',['size: a.out not found'],1,1],
  tar:['/bin',['tar: usage: tar -{txru}[cvfblmhopwBi] [tapefile] [blocksize] file1 file2...'],1,1],
  tp:['/bin',['Tape open error','End'],0,1],
  at:['/usr/bin',['usage: at [-csm] time [date] [filename]'],1,1],
  atq:['/usr/bin',['no files in queue.'],0,0],
  atrm:['/usr/bin',['usage: atrm [-f] [-i] [-] [[job #] [user] ...]'],1,1],
  diff3:['/usr/bin',['test: too many arguments','usage: diff3 file1 file2 file3'],1,1],
  install:['/usr/bin',['install: no destination specified'],1,1],
  lookbib:['/usr/bin',['Usage:  lookbib database','\tfinds citations specified on standard input'],1,1],
  lorder:['/usr/bin',['usage: lorder file ...'],0,1],
  prof:['/usr/bin',['a.out: No such file or directory'],1,1],
  tip:['/usr/bin',['tip: no host specified'],1,1],
  troff:['/usr/bin',['Typesetter busy.'],1,1],
  uuencode:['/usr/bin',['Usage: uuencode [infile] remotefile'],1,2],
  uulog:['/usr/bin',['usage: uulog [-u user] [-s sys]'],1,1],
  uuname:['/usr/bin',['adiron','alice','anlams','c70','lbl-uni','ucbcad'],0,0],
  uupoll:['/usr/bin',['usage: uupoll [-gX] [-n] system ...'],1,1],
  uusend:['/usr/bin',['Usage: uusend [-m ooo] [-r] -/file sys!sys!..!rfile'],1,1],
  uusnap:['/usr/bin',['/usr/spool/uucp/C.: No such file or directory'],1,1],
  xget:['/usr/bin',['/usr/spool/secretmail/: No such file or directory'],1,1],
  xsend:['/usr/bin',['mail to exactly one person'],1,1],
  yacc:['/usr/bin',['',' fatal error: cannot open input file, line 1'],1,1],
  ctags:['/usr/ucb',['Usage: ctags [-BFatuwvx] [-f tagsfile] file ...'],1,1],
  gcore:['/usr/ucb',['Usage: gcore pid ...'],1,1],
  gprof:['/usr/ucb',['a.out: No such file or directory'],1,1],
  indent:['/usr/ucb',['Usage: indent file [ outfile ] [ options ]'],1,1],
  mkstr:['/usr/ucb',['usage: mkstr [ - ] mesgfile prefix file ...'],1,1],
  msgs:['/usr/ucb',['/usr/msgs/bounds: Permission denied'],1,1],
  pdx:['/usr/ucb',['pdx: panic: can\'t read obj'],1,1],
  px:['/usr/ucb',['obj: No such file or directory'],1,1],
  pxref:['/usr/ucb',['usage: pxref [ - ] file'],1,1],
  rdist:['/usr/ucb',['distfile: No such file or directory'],1,1],
  rlogin:['/usr/ucb',['usage: rlogin host [ -ex ] [ -l username ] [ -8 ] [ -L ]'],1,1],
  rsh:['/usr/ucb',['usage: rsh host [ -l login ] [ -n ] command'],1,1],
  ruptime:['/usr/ucb',['no hosts!?!'],1,1],
  sccs:['/usr/ucb',['Usage: sccs [flags] command [flags]'],1,64],
  tabs:['/usr/bin',[],0,0],
  reset:['/usr/ucb',[],0,0],
  rwho:['/usr/ucb',[],0,0],
  pc:['/usr/ucb',['@(#)how_pc\t1.1 (Berkeley) 3/2/81','To translate a program using pc, place the source in a file whose name ends','in the characters ".p", e.g. "prog.p".  The command','\tpc prog.p',
    'will translate the program, leaving an executable program in the file a.out','in the current directory.  This code can be executed by typing','\ta.out','The complete command line syntax for pc is','\tpc [ option ] [ -i file ... ] name.p ...',
    'The command "man pc" will give information as to the options of pc.','Refer to the Berkeley Pascal User\'s Manual for more details.'],0,1],
  pi:['/usr/ucb',['@(#)how_pi\t1.1 (Berkeley) 3/2/81','To translate a program using pi, place the source in a file whose name ends','in the characters ".p", i.e. "prog.p".  The command','\tpi prog.p',
    'will translate the program into interpreter code which will be left in the','file "obj" in the current directory.  This code can be executed by typing','\tobj','or','\tpx','The program "pix" can be used for load and go Pascal.',
    'The complete command line syntax for pi is','\tpi [ -blnpstuw ] [ -i file ... ] name.p','The command "man pi" will give information as to the options of pi.','Refer to the UNIX Pascal User\'s Manual for more details.'],0,1],
  pix:['/usr/ucb',['@(#)how_pix\t1.1 (Berkeley) 3/2/81','To translate and execute a program with pix, place the source in a file','whose name ends in the characters ".p", i.e. "prog.p".  The command','\tpix prog.p',
    'will translate the program into interpreter code which will be then be executed','If there are compilation errors `E\', then execution will be suppressed.','To create a permanent "obj" file which you can interpret, use "pi".','Type "pi" for basic information on pi.',
    'The complete command line syntax for pix is','\tpix [ -blnpstuw ] [ -i file ... ] name.p [ arg ... ]','Here the trailing arguments are passed to your Pascal program.','This command is equivalent to','\tpi [ -blnpstuw ] [ -i file ... ] name.p','and then','\tpx scratch [ arg ... ]',
    'where scratch is a temporary file which is then removed.','The command "man pi" will give information as to the options of pix.','Refer to the UNIX Pascal User\'s Manual for more details.'],0,1],
  pxp:['/usr/ucb',['@(#)how_pxp\t1.1 (Berkeley) 3/2/81','To profile a program do','\tpxp -z name.p','after a translation specifying this option to pi and an execution, i.e.:','\tpi -z name.p','\tpx','or','\tpix -z name.p',
    'To use pxp to reformat a program you can use the command:','\tpxp name.p >newname.p','The complete format for using pxp is','\tpxp [ -acdefjntuw_ ] [ -23456789 ] [ -z [ name ... ] ] name.p'],0,1]
};
Object.keys(SAYS).forEach(function(n){
  var s=SAYS[n];
  cmd(n,s[0],function(){s[1].forEach(function(l){P.typeLine(l,s[2]?'err':undefined)});P.status(s[3])});
});
/* uuq: no newline after it */
cmd('uuq','/usr/bin',function(){P.say(Object.assign(["can't examine spooling area"],{open:true}));P.status(1)});
/* quota: ucb/quota.c, for a user with none */
cmd('quota','/usr/ucb',function(){P.typeLine('Disc quotas for '+P.st.user+' (uid '+myUid()+'):          none.')});
/* chfn and chsh: passwd -f and passwd -s, as 4.3BSD links them */
cmd('chfn','/bin',function(a,raw,w){P.cmds.passwd(['-f'].concat(a),raw,['passwd','-f'].concat(w.slice(1)))});
cmd('chsh','/bin',function(a,raw,w){P.cmds.passwd(['-s'].concat(a),raw,['passwd','-s'].concat(w.slice(1)))});
/* Mail is /usr/ucb/mail, f is finger, page is more */
cmd('Mail','/usr/ucb',function(a,raw,w){P.cmds.mail(a,raw,w)});
cmd('f','/usr/ucb',function(a,raw,w){P.cmds.finger(a,raw,w)});
cmd('page','/usr/ucb',function(a,raw,w){
  if(!a.filter(function(x){return x.charAt(0)!=='-'}).length&&!P.stdin()){err('Usage: page [-dfln] [+linenum | +/pattern] name1 name2 ...');P.status(1);return}
  P.cmds.more(a,raw,w);
});
/* biff: ucb/biff.c, the owner's execute bit of the terminal */
cmd('biff','/usr/ucb',function(a){
  var t=P.find('/dev/tty02',true),m=t?t.mode:'crw--w----';
  if(!a.length){P.typeLine('is '+(m.charAt(3)==='x'?'y':'n'));return}
  var c=a[0].charAt(0);
  if(c==='y'){if(t)t.mode=m.slice(0,3)+'x'+m.slice(4);return}
  if(c==='n'){if(t)t.mode=m.slice(0,3)+'-'+m.slice(4);return}
  err('usage: biff [y] [n]');P.status(1);
});
/* from: ucb/from.c, the From lines of your mailbox */
cmd('from','/usr/ucb',function(a){
  if(a.length&&a[0]!==P.st.user){err("Can't open /usr/spool/mail/"+a[a.length-1]);P.status(1);return}
  if(!(P.profile.mail||[]).length){err("Can't open /usr/spool/mail/"+P.st.user);P.status(1);return}
  var sent=new Date(P.st.login.getTime()-36e5*3);
  P.typeLine('From '+P.st.owner+' '+P.ctime(sent)+' '+sent.getFullYear());
});
/* apply: ucb/apply.c. apply [-n] [-ac] cmd args: cmd for each n (1) of the args in turn; %1 %2 in cmd say where they go */
cmd('apply','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),n=1,ch='%';
  while(A.length&&A[0].charAt(0)==='-'){var x=A.shift();if(x.charAt(1)==='a')ch=x.charAt(2);else n=parseInt(x.slice(1),10)||0}
  if(A.length<1){err('usage: apply [-14] [-a] cmd arglist');P.status(1);return} /* its fprintf takes the %] of "[-a%]" for a conversion it does not know, and prints the ] alone */
  var c=A.shift(),uses=c.indexOf(ch)>=0,step=n||1;
  if(uses){var mx=0;c.replace(new RegExp('\\'+ch+'(\\d)','g'),function(m,d){mx=Math.max(mx,+d)});step=mx||1}
  var i=0;
  (function next(){
    if(i>=A.length||!n&&i)return;
    if(n&&i+step>A.length){err("apply: expecting argument(s) after `"+A[A.length-1]+"'");P.status(1);return}
    var args=A.slice(i,i+(n?step:0)),line=uses?c.replace(new RegExp('\\'+ch+'(\\d)','g'),function(m,d){return args[d-1]||''}):c+(args.length?' '+args.join(' '):'');
    i+=n?step:1;
    sub(line,next);
  })();
});
/* dbx: ucb/dbx, which wants an object file; there is none here */
cmd('dbx','/usr/ucb',function(a){
  P.typeLine('dbx version 3.21 of 6/5/86 16:40 (monet.Berkeley.EDU).');
  P.typeLine("Type 'help' for help.");
  function fail(f){P.typeLine("dbx: fatal error: can't read "+f,'err');P.status(1)}
  if(a.length){fail(a[a.length-1]);return}
  P.ask("enter object file name (default is `a.out'): ",function(l){if(l===null||l===P.INT){P.status(1);return}fail(l.trim()||'a.out')});
});
/* iostat: usr.bin/iostat.c, once: the terminal, the disk (hp0) and the processor */
cmd('iostat','/usr/bin',function(){
  P.say(['      tty          hp0          cpu',' tin tout bps tps msps  us ni sy id','   3   22   0   0  0.0   1  0  5 94']);
});
/* dd: bin/dd.c. if= of= bs= ibs= obs= count= skip= conv=ucase,lcase: copies, and says how many records went in and out */
cmd('dd','/bin',function(a){
  var o={ibs:512,obs:512,count:-1,skip:0,conv:''},inf=null,outf=null;
  function num(s){var m=/^(\d+)([kbw]?)$/.exec(s);if(!m)return NaN;return +m[1]*(m[2]==='k'?1024:m[2]==='b'?512:m[2]==='w'?2:1)}
  for(var i=0;i<a.length;i++){
    var m=/^(\w+)=(.*)$/.exec(a[i]);
    if(!m){err('bad arg: '+a[i]);P.status(1);return}
    var k=m[1],v=m[2];
    if(k==='if')inf=v;else if(k==='of')outf=v;
    else if(k==='bs')o.ibs=o.obs=num(v);else if(k==='ibs')o.ibs=num(v);else if(k==='obs')o.obs=num(v);
    else if(k==='count')o.count=num(v);else if(k==='skip')o.skip=num(v);else if(k==='conv')o.conv=v;
    else{err('bad arg: '+a[i]);P.status(1);return}
  }
  function go(s){
    s=s.slice(o.skip*o.ibs);
    if(o.count>=0)s=s.slice(0,o.count*o.ibs);
    if(/ucase/.test(o.conv))s=s.toUpperCase();
    if(/lcase/.test(o.conv))s=s.toLowerCase();
    var fi=Math.floor(s.length/o.ibs),pi=s.length%o.ibs?1:0,fo=Math.floor(s.length/o.obs),po=s.length%o.obs?1:0;
    if(outf!==null){if(!P.writeFile(outf,lines(s),false)){err('cannot create '+outf);P.status(1);return}}
    else P.say(lines(s));
    err(fi+'+'+pi+' records in');err(fo+'+'+po+' records out');
  }
  if(inf!==null){
    var n=readable(inf);if(!n){err('cannot open '+inf);P.status(1);return}
    if(n.bin&&!n.body&&!P.text(n).length){ /* a program: its bytes, which have no lines here; onto a disk they are written all the same */
      var b=Math.max(0,P.fsize(n)-o.skip*o.ibs);if(o.count>=0)b=Math.min(b,o.count*o.ibs);
      var t=outf!==null&&P.find(outf,true);
      if(outf!==null&&!P.writeFile(outf,t&&t.disk&&b?['\u0000']:[],false)){err('cannot create '+outf);P.status(1);return}
      t=outf!==null&&P.find(outf,true);if(t&&!t.dev&&b){delete t.body;t.bin=true;t.size=b}
      err(Math.floor(b/o.ibs)+'+'+(b%o.ibs?1:0)+' records in');err(Math.floor(b/o.obs)+'+'+(b%o.obs?1:0)+' records out');
      return;
    }
    go(bytesOf(n));return;
  }
  stdinStream(go);
});
/* ---------- whereis: ucb/whereis.c. Each name, less any path and its last .suffix, then its source (none: there is no /usr/src), its
   programs and its pages, each directory in the order its entries are on the disk (as ls -f lists them on the real tape's system);
   a name matches name, name.anything or nameN.anything (wait3.2 for wait), not a name with two dots unless it ends .C.
   -s -b -m look for only those kinds, -u prints only the names with not exactly one of each; -S -B -M dir ... -f say where */
var WHERE={
  '/etc':'timedc lpc pac uucpd mkfs talkd config syslog.conf gettytab dump restore motd rdump dump.4.1 umount rrestore fsck arff mknod mount utmp mtab chown termcap catman shutdown icheck reboot accton rc timed clri implog remote init dcheck dmesg pstat halt rwhod rc.local htable fstab.rk07 flcopy ftpusers implogd rmt route quotacheck routed ftpd fastboot newfs ttys ncheck mklost+found ifconfig rlogind ac fstab.ra80 dumpdates mkproto bad144 fstab.hp400m edquota fasthalt badsect comsat hosts cron diskpart fstab.rm03 fstab.rm05 fstab.rm80 fstab.rp06 fstab.up300m dumpfs hosts.equiv fingerd disktab gettable swapon kgmon getty quot inetd XNSrouted vipw renice repquota rexecd rshd sa rxformat savecore printcap telnetd tftpd trpt tunefs update group syslogd fstab.rb80 fstab.up services mkpasswd protocols networks fstab.ra81 fstab.rp07 fstab.ra60 fstab.up160m fstab.hp ping arp passwd.pag inetd.conf passwd.dir passwd map3270 ntalkd shells MAKEDEV named quotaon quotaoff fstab psdatabase syslog.pid',
  '/bin':'mv adb as df mail ar awk login cat diff su date chgrp chmod cc cmp sed tp ls false true dd du ps echo expr grep hostid hostname kill ld ln tar pr mkdir mt nice nm od pagesize pwd rm rmail rmdir size stty sync tee time wall who write rcp cp strip csh make sh ed test passwd e [ chfn chsh',
  '/usr/bin':'nroff find troff learn plot calendar lorder nohup lint style diction explain roffbib indxbib spell struct diff3 install enroll xsend xget graph spellin spellout atq atrm at dc lex uucp uux uulog uuname uupoll uusnap uuencode uudecode uusend uuq neqn tip ar11 basename cal cb checkeq col comm crypt deroff fgrep file join look mesg ptx ranlib rev sleep sort spline split sum tabs tc tk touch tr tsort tty uniq units bc egrep iostat f77 tek t4013 t300 t300s t450 aedplot bgplot crtplot dumbplot gigiplot hpplot hp7221plot implot atoplot plottoa ratfor tbl refer addbib lookbib sortbib efl m4 yacc eqn prof ex ruusend cu',
  '/usr/games':'lib snake snscore backgammon teachgammon quiz adventure doctor bogdict boggle rogue sail arithmetic btlgammon banner bcd cfscores chess factor fish number wump canfield primes rain worm worms battlestar hangman hunt zork fortune ching cribbage mille wargames robots aardvark monop trek',
  '/lib':'libc.a crt0.o mcrt0.o ccom sccom f1 cpp c2',
  '/usr/ucb':'lxref liszt pxp apply biff checknr colcrt colrm ctags expand f fold from grep groups head last lastcomm leave lock logger man mkstr printenv reset ruptime rwho sccs script soelim wc strings symorder tail telnet unexpand unifdef users whereis whoami whois what xstr yes clear ul vacation gcore vmstat uptime quota rlogin rsh Mail fmt pi pix pxref pc pmerge lpr tn3270 mset msgs fp talk ftp sysline ex netstat rdist error lpq lprm lptest fpr systat tftp dbx window pdx compress vlp tset more gprof newaliases mailq sendbug e vgrind which fsplit edit indent mail lisp px finger w apropos whatis u uncompress vi view page zcat tcopy',
  '/usr/lib':'learn struct lex tabset term lisp adb tmac refer me uucp lint fontinfo font find ms calendar pc0 libc_p.a spell px_header pc3 atrun pc2 getNAME makekey ex3.7recover ex3.7preserve libmp.a lpd libcurses_p.a libcurses.a lpf necf libdbm.a libdbm_p.a bugfiler gcrt0.o libln.a libpc_p.a libpc.a libm_p.a libm.a diff3 libom_p.a libom.a diffh f77pass1 libF77.a libF77_p.a vfontedpr lib2648.a libI77.a libI77_p.a libf77plot.a libplot.a lib300.a lib300s.a lib4013.a lib4014.a lib450.a libvt0.a libplotaed.a libplotbg.a libplotdumb.a libplotgigi.a libplot2648.a libplot7221.a libplotimagen.a liby.a vgrindefs pcexterns.o vlpmacs lib.b yaccpar sendmail.hf sendmail.st dict.d libg.a sendmail.fc explain.d units how_pc libI66.a makewhatis gprof.flat gprof.callg more.help Mail.tildehelp sendmail.cf pi3.1strings pc3.1strings Mail.rc how_pi how_pix how_pxp aliases Mail.help crontab libtermcap_p.a sendmail libtermcap.a dprog style1 style2 style3 libU77.a libU77_p.a libl.a libnm.a libnm_p.a libtermlib_p.a libtermlib.a eign unixtomh bugformat tags',
  '/usr/local':'lib',
  '/usr/new':'lib',
  '/usr/hosts':'MAKEHOSTS',
  '/usr/include':'net arpa pascal protocols netimp netinet netns stand vax vaxif vaxmba vaxuba sys stdio.h errno.h signal.h syslog.h machine frame.h math.h netdb.h memory.h string.h syscall.h dbm.h ctype.h a.out.h ar.h assert.h curses.h ndbm.h disktab.h fcntl.h fstab.h grp.h lastlog.h mp.h mtab.h nlist.h pcc.h Makefile pwd.h ranlib.h setjmp.h sgtty.h stab.h strings.h struct.h sysexits.h ttyent.h utmp.h varargs.h vfont.h time.h resolv.h',
  '/usr/man/man1':'logger.1 netstat.1 at.1 adb.1 cat.1 as.1 biff.1 cc.1 cd.1 cp.1 checknr.1 chfn.1 chsh.1 clear.1 colcrt.1 colrm.1 zcat.1 dd.1 ctags.1 date.1 df.1 ex.1 diff.1 error.1 expand.1 f77.1 finger.1 fmt.1 ld.1 ln.1 fold.1 from.1 grep.1 head.1 iostat.1 kill.1 last.1 leave.1 lastcomm.1 lint.1 lisp.1 liszt.1 lpr.1 lock.1 lorder.1 ls.1 man.1 lxref.1 mail.1 make.1 mt.1 mkstr.1 more.1 msgs.1 mv.1 nm.1 newaliases.1 nice.1 w.1 od.1 pc.1 passwd.1 pi.1 pix.1 pr.1 pmerge.1 ps.1 su.1 printenv.1 vacation.1 prof.1 pwd.1 px.1 pxp.1 rm.1 pxref.1 reset.1 stty.1 script.1 strings.1 ul.1 symorder.1 tail.1 time.1 vi.1 uptime.1 users.1 uusend.1c uuencode.1c vgrind.1 sccs.1 wc.1 wall.1 yes.1 basename.1 what.1 whatis.1 whereis.1 which.1 whoami.1 xstr.1 awk.1 bc.1 cal.1 binmail.1 cb.1 cmp.1 col.1 chmod.1 dc.1 comm.1 crypt.1 efl.1 deroff.1 diction.1 diff3.1 echo.1 lex.1 expr.1 find.1 graph.1g join.1 learn.1 m4.1 look.1 ptx.1 ranlib.1 mesg.1 mkdir.1 plot.1g rev.1 ratfor.1 sed.1 sh.1 sum.1 size.1 sleep.1 sort.1 spell.1 spline.1g split.1 strip.1 struct.1 style.1 tbl.1 tabs.1 tc.1 tee.1 tk.1 test.1 tp.1 touch.1 tr.1 ar.1 troff.1 tty.1 true.1 tsort.1 uniq.1 tip.1c wait.1 who.1 write.1 xsend.1 cu.1c yacc.1 csh.1 atq.1 tset.1 intro.1 login.1 vmstat.1 apropos.1 du.1 dbx.1 chgrp.1 calendar.1 ed.1 eqn.1 tar.1 explain.1 file.1 refer.1 soelim.1 rcp.1c diffh.1 edit.1 egrep.1 enroll.1 fgrep.1 neqn.1 page.1 window.1 uulog.1c uuname.1c xget.1 uucp.1c units.1 uux.1c addbib.1 fsplit.1 ftp.1c groups.1 apply.1 hostid.1 gcore.1 hostname.1 indent.1 pdx.1 pagesize.1 install.1 quota.1 lookbib.1 lpq.1 lprm.1 rlogin.1c false.1 rmail.1 roffbib.1 rwho.1c rsh.1c sortbib.1 fp.1 vlp.1 ruptime.1c talk.1 telnet.1c fpr.1 gprof.1 vwidth.1 nroff.1 rmdir.1 atrm.1 checkeq.1 indxbib.1 nohup.1 spellin.1 while.1 spellout.1 unexpand.1 uudecode.1c if.1 for.1 case.1 sendbug.1 sysline.1 lptest.1 systat.1 unifdef.1 whois.1 rdist.1 compress.1 uncompress.1 uuq.1c mset.1 tn3270.1 tcopy.1 tftp.1c',
  '/usr/man/man2':'brk.2 access.2 chmod.2 chown.2 close.2 exit.2 fork.2 ioctl.2 kill.2 link.2 open.2 profil.2 ptrace.2 read.2 umask.2 write.2 execve.2 acct.2 dup.2 getpid.2 getuid.2 lseek.2 chdir.2 creat.2 pipe.2 mknod.2 sync.2 syscall.2 mount.2 wait.2 stat.2 vfork.2 unlink.2 killpg.2 dup2.2 getpriority.2 reboot.2 sigpause.2 setpgrp.2 setreuid.2 sigvec.2 adjtime.2 getrusage.2 vhangup.2 intro.2 getrlimit.2 utimes.2 fchmod.2 fchown.2 fstat.2 ftruncate.2 getegid.2 geteuid.2 getppid.2 lstat.2 readv.2 recvfrom.2 recvmsg.2 sbrk.2 sendmsg.2 sendto.2 sethostid.2 sethostname.2 setitimer.2 setpriority.2 setrlimit.2 setsockopt.2 settimeofday.2 umount.2 wait3.2 writev.2 bind.2 accept.2 swapon.2 chroot.2 mkdir.2 fcntl.2 flock.2 fsync.2 getdtablesize.2 getgid.2 getgroups.2 gethostid.2 gethostname.2 getitimer.2 getpagesize.2 getpeername.2 getpgrp.2 getsockname.2 getsockopt.2 listen.2 rmdir.2 quota.2 connect.2 recv.2 readlink.2 select.2 send.2 setgroups.2 rename.2 setregid.2 shutdown.2 sigblock.2 sigsetmask.2 sigstack.2 socket.2 socketpair.2 setquota.2 symlink.2 sigreturn.2 truncate.2 gettimeofday.2',
  '/usr/man/man3':'rint.3m expm1.3m finite.3m infnan.3m mp.3x log1p.3m lgamma.3m mkstemp.3 closelog.3 fetch.3x store.3x delete.3x firstkey.3x and.3f nextkey.3x ns.3n besj0.3f besj1.3f besjn.3f besy0.3f besy1.3f besyn.3f irandm.3f drandm.3f dbm_store.3 ns_addr.3n ns_ntoa.3n execve.3 _setjmp.3 _longjmp.3 dbm_delete.3 dbm_firstkey.3 endfsent.3 dbm_error.3 dbm_nextkey.3 dbm_open.3 dbm_fetch.3 dbm_close.3 dbesj0.3f dbesj1.3f dbesjn.3f dbesy0.3f dbesy1.3f dbesyn.3f free.3f falloc.3f symlnk.3f arc.3f box.3f circle.3f clospl.3f cont.3f erase.3f label.3f line.3f linemd.3f move.3f openpl.3f point.3f space.3f assert.3 getfsent.3 valloc.3c ndbm.3 rcmd.3 rexec.3 getdisk.3 initgroups.3 dbm_clearerr.3 getdiskbyname.3 lshift.3f getfsfile.3 getfsspec.3 getfstype.3 not.3f or.3f rshift.3f rresvport.3 ruserok.3 xor.3f setfsent.3 alarm.3c signal.3c time.3c vtimes.3c nice.3c pause.3c times.3c utime.3c vlimit.3c ctime.3 abort.3 abs.3 atof.3 crypt.3 ctype.3 ecvt.3 end.3 exp.3m fclose.3s floor.3m frexp.3 fseek.3s gamma.3m getc.3s getenv.3 getgrent.3 getlogin.3 getpass.3 getpwent.3 gets.3s hypot.3m j0.3m mktemp.3 plot.3x printf.3s putc.3s puts.3s scanf.3s sin.3m sinh.3m system.3 ttyname.3 ungetc.3s dbm.3x varargs.3 fopen.3s fread.3s intro.3 malloc.3 nlist.3 regex.3 setbuf.3s qsort.3 curses.3x ferror.3s getarg.3f popen.3 getpw.3c monitor.3 perror.3 rand.3c syslog.3 setjmp.3 sleep.3 string.3 swab.3 termcap.3x abort.3f access.3f alarm.3f bessel.3f bit.3f fortran.3f stdio.3s bstring.3 sqrt.3m ftime.3c gtty.3c math.3m network.3n setgid.3 byteorder.3n chdir.3f chmod.3f directory.3 etime.3f execl.3 exit.3 exit.3f fdate.3f flmin.3f flush.3f fork.3f fseek.3f getc.3f getcwd.3f getenv.3f gethostent.3n getlog.3f getnetent.3n getpid.3f getprotoent.3n getservent.3n getwd.3 getuid.3f hostnm.3f idate.3f index.3f inet.3n insque.3 intro.3f ioinit.3f kill.3f lib2648.3x link.3f loc.3f long.3f perror.3f psignal.3 putc.3f qsort.3f rand.3f random.3 rename.3f scandir.3 setuid.3 signal.3f sleep.3f stat.3f stty.3c system.3f malloc.3f time.3f topen.3f traper.3f trapov.3f trpfpe.3f ttynam.3f unlink.3f wait.3f acos.3m addr.3n alloca.3 arc.3x asctime.3 asin.3m atan.3m atan2.3m atoi.3 atol.3 bcmp.3 bcopy.3 bzero.3 cabs.3m calloc.3 ceil.3m circle.3x clearerr.3s closedir.3 comp.3 cont.3x cos.3m cosh.3m ctime.3f dbminit.3x dffrac.3f dflmax.3f dflmin.3f drand.3f dtime.3f edata.3 encrypt.3 endgrent.3 endhostent.3n endnetent.3n endprotoent.3n endpwent.3 endservent.3n endttyent.3 environ.3 erase.3x errlist.3 etext.3 execle.3 execlp.3 exect.3 execv.3 fabs.3m execvp.3 fcvt.3 fdopen.3s feof.3s fflush.3s ffrac.3f ffs.3 fgetc.3f fgetc.3s fgets.3s fileno.3s flmax.3f fpecnt.3f fprintf.3s fputc.3f fputc.3s fputs.3s free.3 freopen.3s fscanf.3s fstat.3f ftell.3f ftell.3s fwrite.3s gcvt.3 gerror.3f getchar.3s getgid.3f getgrgid.3 getgrnam.3 gethostbyaddr.3n gethostbyname.3n getnetbyaddr.3n getnetbyname.3n getprotobyname.3n getprotobynumber.3n getpwnam.3 getpwuid.3 getservbyname.3n getservbyport.3n getttynam.3 getw.3s gmtime.3 gmtime.3f htonl.3n htons.3n iargc.3f ierrno.3f index.3 initstate.3 inmax.3f irand.3f isalnum.3 isalpha.3 isascii.3 isatty.3 isatty.3f iscntrl.3 isdigit.3 islower.3 isprint.3 ispunct.3 isspace.3 isupper.3 isxdigit.3 itime.3f j1.3m jn.3m label.3x ldexp.3 len.3f line.3x linemod.3x log.3m lnblnk.3f localtime.3 modf.3 log10.3m longjmp.3 lstat.3f ltime.3f moncontrol.3 monstartup.3 move.3x ntoa.3n ntohl.3n ntohs.3n opendir.3 openlog.3 openpl.3x pclose.3 point.3x pow.3m putchar.3s putw.3s readdir.3 realloc.3 remque.3 rewind.3s rewinddir.3 rindex.3 rindex.3f seekdir.3 setbuffer.3s setegid.3 seteuid.3 setgrent.3 sethostent.3n sethostfile.3n setkey.3 setlinebuf.3s setlogmask.3 setnetent.3n setprotoent.3n setpwent.3 setpwfile.3 setrgid.3 setruid.3 setservent.3n setstate.3 setttyent.3 ieee.3m short.3f space.3x sprintf.3s srand.3c srandom.3 sscanf.3s strcat.3 strcmp.3 strcpy.3 strlen.3 strncat.3 strncmp.3 strncpy.3 sys.3 tan.3m tanh.3m tclose.3f telldir.3 tgetent.3x tgetflag.3x tgetnum.3x tgetstr.3x tgoto.3x timezone.3 tputs.3x tread.3f trewin.3f tskipf.3f tstate.3f ttyslot.3 twrite.3f y0.3m y1.3m yn.3m random.3f siginterrupt.3 getopt.3 getttyent.3 plot.3f acosh.3m asinh.3m atanh.3m cbrt.3m copysign.3m drem.3m erf.3m erfc.3m logb.3m scalb.3m resolver.3 getusershell.3 inet_addr.3n re_comp.3 sys_errlist.3 sys_siglist.3 alphasort.3 toascii.3 usleep.3 setusershell.3 endusershell.3 ualarm.3 inet_ntoa.3n inet_network.3n inet_netof.3n inet_makeaddr.3n inet_lnaof.3n re_exec.3 sys_nerr.3 toupper.3 tolower.3',
  '/usr/man/man4':'dhu.4 spp.4p nsip.4 ns.4f idp.4p ddn.4 hdh.4 uda.4 null.4 tty.4 arp.4p autoconf.4 bk.4 cons.4 ct.4 dh.4 dn.4 drum.4 dz.4 fl.4 hk.4 hp.4 ht.4 intro.4 lp.4 mem.4 mt.4 tm.4 ts.4 tu.4 up.4 va.4 vp.4 kmem.4 acc.4 ad.4 css.4 dmc.4 dmf.4 ec.4 en.4 hy.4 ik.4 il.4 imp.4 imp.4p inet.4f intro.4n ip.4p kg.4 lo.4 mtio.4 pcl.4 ps.4 pty.4 crl.4 rx.4 tcp.4p udp.4p ut.4 uu.4 vv.4 networking.4n ex.4 np.4 ix.4 de.4 tb.4 dmz.4 tmscp.4 icmp.4p qe.4',
  '/usr/man/man5':'map3270.5 ar.5 a.out.5 dump.5 fstab.5 stab.5 types.5 utmp.5 acct.5 group.5 plot.5 tp.5 ttys.5 aliases.5 core.5 dir.5 fs.5 mtab.5 passwd.5 termcap.5 uuencode.5 vfont.5 wtmp.5 hosts.5 printcap.5 protocols.5 tar.5 vgrindefs.5 disktab.5 gettytab.5 networks.5 phones.5 remote.5 services.5 dbx.5 inode.5 dumpdates.5 resolver.5 L-devices.5 L-dialcodes.5 L.aliases.5 L.cmds.5 L.sys.5 USERFILE.5',
  '/usr/man/man6':'sail.6 hunt.6 ching.6 aardvark.6 banner.6 boggle.6 cribbage.6 doctor.6 fish.6 mille.6 rogue.6 snake.6 trek.6 zork.6 adventure.6 arithmetic.6 backgammon.6 bcd.6 chess.6 number.6 quiz.6 wump.6 monop.6 robots.6 fortune.6 hangman.6 rain.6 worm.6 worms.6 cfscores.6 canfield.6 snscore.6 battlestar.6',
  '/usr/man/man7':'ascii.7 man.7 eqnchar.7 hier.7 me.7 ms.7 term.7 environ.7 intro.7 mailaddr.7 miscellaneous.7',
  '/usr/man/man8':'clri.8 rshd.8c ac.8 arff.8v adduser.8 fingerd.8c crash.8v bad144.8 badsect.8 catman.8 chown.8 config.8 format.8v dcheck.8 sendmail.8 dmesg.8 dump.8 restore.8 fsck.8 getty.8 halt.8 icheck.8 init.8 mkfs.8 mknod.8 mklost+found.8 mount.8 ncheck.8 pstat.8 quot.8 rc.8 reboot.8 renice.8 sa.8 makekey.8 savecore.8 shutdown.8 sticky.8 swapon.8 sync.8 vipw.8 cron.8 accton.8 talkd.8c quotaoff.8 umount.8 update.8 diskpart.8 lpc.8 quotacheck.8 bugfiler.8 comsat.8c drtest.8 dumpfs.8 edquota.8 fastboot.8 ftpd.8c gettable.8c htable.8 ifconfig.8c implog.8c implogd.8c intro.8 kgmon.8 lpd.8 pac.8 makedev.8 mkproto.8 newfs.8 quotaon.8 rdump.8c syslogd.8 repquota.8 rexecd.8c rlogind.8c rmt.8c route.8c routed.8c rrestore.8c rwhod.8c rxformat.8v telnetd.8c tftpd.8c trpt.8c tunefs.8 uuclean.8c fasthalt.8 uusnap.8c flcopy.8v arp.8c inetd.8 mkhosts.8 mkpasswd.8 timed.8 timedc.8 uucpd.8c uucico.8c named.8 ping.8 trsp.8c uuxqt.8c uupoll.8c slattach.8c XNSrouted.8c',
  '/usr/man/mano':'net.1 arcv.8 netcp.1 netlog.1 netlogin.1 netlpr.1 netmail.1 netq.1 netrm.1 nettroff.1 print.1 pti.1 sdb.1 trman.1 vpr.1 vpq.1 vprint.1 vprm.1 cxref.1 fed.1 ttytype.5 exp.3m floor.3m gamma.3m hypot.3m intro.3m j0.3m sin.3m sinh.3m compact.1 ccat.1 uncompact.1 prmail.1 vfontinfo.1 vtroff.1 analyze.8'};
var BINDIRS=['/etc','/bin','/usr/bin','/usr/games','/lib','/usr/ucb','/usr/lib','/usr/local','/usr/new','/usr/old','/usr/hosts','/usr/include'],
    MANDIRS=['/usr/man/man1','/usr/man/man2','/usr/man/man3','/usr/man/man4','/usr/man/man5','/usr/man/man6','/usr/man/man7','/usr/man/man8','/usr/man/manl','/usr/man/mann','/usr/man/mano'];
function dirNames(d){ /* what readdir gives: the disk's order for what the tape put there, then what has been added since */
  var real=WHERE[d]?WHERE[d].split(' '):[],n=P.find(d,true);
  if(!n||n.type!=='d')return /^\/usr\/man\//.test(d)||!n&&real.length?real:[];
  var K=Object.keys(n.kids),at=function(k){var i=real.indexOf(k);return i<0?real.length:i};
  return K.map(function(k,i){return [at(k),i,k]}).sort(function(x,y){return x[0]-y[0]||x[1]-y[1]}).map(function(x){return x[2]});
}
function itsit(cp,dp){
  if(dp.charAt(0)==='s'&&dp.charAt(1)==='.'&&itsit(cp,dp.slice(2)))return true;
  if(dp.slice(0,cp.length)!==cp)return false;
  var r=dp.slice(cp.length);
  if(r==='')return true;
  r=r.replace(/^\d+/,'');
  if(r.charAt(0)!=='.')return false;
  r=r.slice(1);var j=r.indexOf('.');
  return j<0||r.slice(j)==='.C';
}
cmd('whereis','/usr/ucb',function(a){
  if(!a.length){err('whereis [ -sbmu ] [ -SBM dir ... -f ] name...');P.status(1);return}
  var s=1,b=1,m=1,u=0,S=null,B=null,M=null,out=[];
  function zerof(){if(s&&b&&m)s=b=m=0}
  function look(dirs,cp,o){dirs.forEach(function(d){dirNames(d).forEach(function(k){if(itsit(cp,k)){o.count++;if(o.print)o.line+=' '+d+'/'+k}})})}
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x.charAt(0)==='-'){
      for(var j=1;j<x.length;j++){var c=x.charAt(j);
        if(c==='f')continue;
        if(c==='S'||c==='B'||c==='M'){var L=[];while(i+1<a.length&&a[i+1].charAt(0)!=='-')L.push(a[++i]);if(c==='S')S=L;else if(c==='B')B=L;else M=L;break}
        if(c==='s'){zerof();s++}else if(c==='b'){zerof();b++}else if(c==='m'){zerof();m++}else if(c==='u')u++;
        else{err('whereis [ -sbmu ] [ -SBM dir ... -f ] name...');P.status(1);P.say(out);return}
      }
      continue;
    }
    var cp=x,dot=cp.lastIndexOf('.');if(dot>0)cp=cp.slice(0,dot);cp=cp.slice(cp.lastIndexOf('/')+1);
    var o={print:!u,count:0,line:''};
    for(;;){
      o.line=cp+':';
      if(s){o.count=0;look(S||[],cp,o);if(u&&!o.print&&o.count!==1){o.print=true;continue}}
      o.count=0;
      if(b){look(B||BINDIRS,cp,o);if(u&&!o.print&&o.count!==1){o.print=true;continue}}
      o.count=0;
      if(m){look(M||MANDIRS,cp,o);if(u&&!o.print&&o.count!==1){o.print=true;continue}}
      break;
    }
    if(o.print)out.push(o.line);
  }
  P.say(out);
});
/* tset: ucb/tset. With no type it keeps the terminal's (TERM) and reports the erase, kill and interrupt characters it set, on its
   error output, as it did here under simh */
cmd('tset','/usr/ucb',function(){err('Erase is Delete');err('Kill is Ctrl-U');err('Interrupt is Ctrl-C')});
/* script: ucb/script.c. It needs a pseudo-terminal, and this machine has no ttyp devices: "Out of pty's", and fail() kills its own
   process group, so the shell reports it Terminated */
cmd('script','/usr/ucb',function(){err("Out of pty's");P.typeLine('Terminated');P.status(1)});
/* logger: ucb/logger.c. The message goes to syslogd, which keeps it in /usr/adm/messages: nothing is printed. With no message, each
   line of the standard input is one; -t tag, -p pri, -f file, -i take their arguments, anything else is an unknown flag */
cmd('logger','/usr/ucb',function(a){
  var A=a.slice(),f=null;
  while(A.length&&A[0].charAt(0)==='-'&&A[0].length>1){
    var x=A.shift(),o=x.charAt(1);
    if(o==='t'||o==='p'||o==='f'){var v=x.length>2?x.slice(2):A.shift();if(o==='f')f=v;continue}
    if(o==='i')continue;
    err('logger: unknown flag '+x);P.status(1);return
  }
  if(f!==null&&!readable(f)){err('logger: '+f+': No such file or directory');P.status(1);return}
  if(!A.length&&f===null){stdinStream(function(){P.status(0)});return}
  P.status(0);
});
/* leave: ucb/leave.c. hhmm (12-hour clock, the next time it comes round) or +hhmm from now; no argument asks, and an empty answer
   is no alarm. It says when, and its child stays behind to remind you: the reminders are not printed here */
cmd('leave','/usr/ucb',function(a){
  function usage(){P.typeLine('usage: leave [[+]hhmm]');P.status(1)}
  function go(cp){
    if(cp===''||cp===null||cp===P.INT)return;
    var rel=cp.charAt(0)==='+';if(rel)cp=cp.slice(1);
    if(!/^[0-9]/.test(cp)){usage();return}
    var tod=parseInt(cp,10),h=Math.floor(tod/100),m=tod%100,d=P.now(),diff;
    if(rel){if(m>59){usage();return}diff=60*h+m}
    else{
      if(h>12)h-=12;if(h===12)h=0;
      if(h>12||m>59){usage();return}
      var nh=d.getHours();if(nh>12)nh-=12;
      diff=60*h+m-(60*nh+d.getMinutes());while(diff<0)diff+=12*60;
      if(diff>11*60){P.typeLine('That time has already passed!');P.status(1);return}
    }
    var w=new Date(d.getTime()+Math.max(diff*60,1)*1000);P.typeLine('Alarm set for '+P.ctime(w)+' '+w.getFullYear());P.status(0);
  }
  if(a.length){go(a[0]);return}
  P.ask('When do you have to leave? ',function(l){go(l)});
});
/* calendar: usr.bin/calendar (calendar.sh). /lib/cpp reads ./calendar and egrep picks the lines with today's or tomorrow's date (on
   a Friday through Monday) as /usr/lib/calendar writes the patterns: Nov 20, november 20, 11/20, 011/20, or * 20 for every month.
   With no calendar here cpp says so; a name runs it for every user and mails them, which only root's crontab does */
cmd('calendar','/usr/bin',function(a){
  if(a.length){P.status(0);return}
  var n=readable('calendar');
  if(!n){err('0: No source file calendar');P.status(1);return}
  var M=['[Jj]an','[Ff]eb','[Mm]ar','[Aa]pr','[Mm]ay','[Jj]un','[Jj]ul','[Aa]ug','[Ss]ep','[Oo]ct','[Nn]ov','[Dd]ec'],R=[],t=P.now(),DAY=864e5;
  function tp(d){
    var mo=d.getMonth(),dd=d.getDate();
    R.push(new RegExp('(^|[ \t(,;])(('+M[mo]+'[^ \t]*[ \t]*|(0'+(mo+1)+'|'+(mo+1)+')/)0*'+dd+')([^0123456789]|$)'));
    R.push(new RegExp('(^|[ \t(,;])((\\*[ \t]*)0*'+dd+')([^0123456789]|$)'));
  }
  var k=t.getDay()===5?3:t.getDay()===6?2:1;
  tp(t);for(var i=1;i<=k;i++)tp(new Date(t.getTime()+i*DAY));
  var out=lines(bytesOf(n)).filter(function(l){return !/^\s*#/.test(l)&&R.some(function(r){return r.test(l)})});
  P.say(out);P.status(out.length?0:1);
});
})(window.Phosphor);