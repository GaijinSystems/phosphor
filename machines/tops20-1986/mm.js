/* PHOSPHOR-9 terminal: machine "tops20-1986", the mail programs in SYS:: MM, which reads the MAIL.TXT.1 in the login
   directory and sends mail; and DEC's own MAIL, which sends, and RDMAIL, which types the messages that came since a
   date. Loaded the first time one of them runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   MM's prompts, messages, command names and layouts are those of MM-20 (Internet MM-20 7.1(1169)) under TOPS-20 7.1
   on KLH10, a later MM than a 1986 site ran; DEC's MAIL and RDMAIL are the programs of those names on the same
   system. The help texts are this terminal's. */
Phosphor.setup(function(P){
'use strict';
var T=P.tops20,up=T.up,say=T.say,err=T.err,S=T.S;
var MMVER='MM-20 7.1(1169)';
var MMK=['ALIAS','ANSWER','APPEND','BBDATE','BBOARD','BLANK','BUG','CHECK','CONTINUE','COPY','COUNT','CREATE-INIT','DAYTIME','DELETE','DIRED',
  'DISABLE','ECHO','EDIT','ENABLE','EXAMINE','EXIT','EXPUNGE','FILE-LIST','FIND','FLAG','FORWARD','FROM','GET','HEADERS','HELP','IGNORE','JUMP',
  'KEYWORDS','KILL','LIST','LITERAL-TYPE','LOGOUT','MARK','MOVE','NET-MAIL','NEXT','PIPE','PREVIOUS','PROFILE','PUSH','QUIT','READ','REMAIL',
  'REPLY','REPLY-TO','RESTORE-DRAFT','SEND','SET','SHOW','SORT','STATUS','STEP','SYSTEM-MSGS','TAKE','TYPE','UNANSWER','UNDELETE','UNFLAG',
  'UNKEYWORDS','UNMARK','VERSION'];
var SK=['AFTER','BCC','BLANK','CC','DAYTIME','DELIVERY-OPTIONS','DISPLAY','ECHO','EDIT','ERASE','FROM','HELP','INSERT','LITERAL-TYPE','PUSH',
  'QUIT','REMOVE','REPLY-TO','RESTORE-DRAFT','SAVE-DRAFT','SEND','SPELL','SUBJECT','TAKE','TEXT','TO','TYPE','USER-HEADER'];
var PNAME={GUEST:'Guest account',OPERATOR:'System Services'}; /* the personal names in the directories */
var MSGHELP=[' (End with ESCAPE or CTRL/D or CTRL/Z.','  Use CTRL/B to insert a file, CTRL/E to enter editor, CTRL/K to redisplay',
  '  message, CTRL/L to clear screen and redisplay, CTRL/N or CTRL/X to abort.)'];

function kw(w,L){ /* the keyword a word means: {k}, {amb}, or {} */
  w=up(w);var hit=L.filter(function(k){return k===w});if(hit.length)return {k:hit[0]};
  hit=L.filter(function(k){return k.indexOf(w)===0});
  return hit.length===1?{k:hit[0]}:hit.length?{amb:true}:{};
}
function list(L,at){ /* ? : the keywords in columns starting where the COMND JSYS's tabs put them (TOPS-20 7.1 under KLH10) */
  var out=[];
  for(var i=0;i<L.length;i+=at.length){
    var t='';L.slice(i,i+at.length).forEach(function(k,j){t=t.padEnd(Math.max(at[j],t.length+1))+k});out.push(t);
  }
  return out;
}
var MMCOL=[1,17,34,51],SCOL=[1,20,40,60],RCOL=[1,16,32,48,64];
function homeOf(u){u=up(u);if(u===up(T.guest().user))return T.guest().home;if(u==='OPERATOR')return '/operator';return null}
function addr(u){return up(u)+'@'+T.MHOST}
function fromLine(){var u=T.me();return (PNAME[u]?PNAME[u]+' ':'')+'<'+addr(u)+'>'}
function local(name){ /* a recipient: the user it names, or null */
  var n=up(name).replace(/@.*$/,'').replace(/^<|>$/g,'').trim(),h=up(name).match(/@(.*)$/);
  if(h&&h[1]!==T.MHOST)return null;
  return T.known(n)?n:null;
}

/* ---------- delivery: the mailer puts each message at the end of the recipient's MAIL.TXT.1, and tells a recipient
   who is logged in ---------- */
function deliver(to,cc,subject,raw){
  var now=T.P.now(),all=to.concat(cc).filter(function(u,i,A){return A.indexOf(u)===i});
  all.forEach(function(u){
    var h=homeOf(u);if(!h)return;
    var M=T.mailbox(h),nd=T.mboxNode(h),at=new Date(Math.max(now.getTime(),nd&&nd.readAt?nd.readAt.getTime()+1000:0)); /* after the last reading, though in the same second */
    M.push(T.mailMake(fromLine(),to.map(addr).join(', '),cc.map(addr).join(', '),subject,raw.slice(),at));
    T.mailWrite(h,M,u.toLowerCase(),true);
  });
  if(all.indexOf(T.me())>=0)P.queue(function(){P.pause(1500);P.queue(function(){say(['','[You have a message from '+T.me()+' on '+T.MHOST+']',''])})});
}

/* ---------- composing: To:, cc:, Subject:, the text, then the S> level ---------- */
function names(l,then,again){ /* a list of users; a bad one is said and the field asked again */
  var L=l.split(',').map(function(x){return x.trim()}).filter(Boolean),out=[];
  for(var i=0;i<L.length;i++){var u=local(L[i]);if(!u){err('?No such local user as "'+up(L[i]).replace(/@.*$/,'')+'"');again();return}out.push(u)}
  then(out);
}
function compose(D,done){ /* D: {to,cc,subject,text}; done(sent) */
  function field(p,key,next){
    P.ask(' '+p+': ',function(l){
      if(l===null||l===P.INT){done(false);return}
      names(l,function(L){D[key]=D[key].concat(L);next()},function(){field(p,key,next)});
    },true);
  }
  function subject(){P.ask(' Subject: ',function(l){if(l===null||l===P.INT){done(false);return}D.subject=l.trim();text()},true)}
  function text(){say([' Message:'].concat(MSGHELP));body()}
  function body(){
    P.ask('',function(l){
      if(l===null||l===P.INT){done(false);return}
      if(/\u000e|\u0018/.test(l)){P.typeLine('?Message aborted');done(false);return} /* CTRL/N, CTRL/X */
      var end=/\u001a|\u0004/.test(l)?'^Z':/\u001b|\$\s*$/.test(l)?'$':null,t=l.replace(/[\u001a\u0004\u001b].*$/,'').replace(/\$\s*$/,'');
      if(end){if(t)D.text.push(t);if(end==='^Z'&&!t)P.typeLine('^Z');sl();return}
      D.text.push(l);body();
    },true,false,{esc:'$'});
  }
  function sl(){ /* the send level */
    P.ask('S>',function(l){
      if(l===null||l===P.INT){done(false);return}
      var w=l.trim().split(/\s+/),r=w.slice(1).join(' ');
      if(!w[0]){send();return}
      if(/\?$/.test(w[0])){say([' one of the following:'].concat(list(SK,SCOL)));return sl()}
      var k=kw(w[0],SK);
      if(k.amb){err('?Ambiguous - "'+up(w[0])+'"');return sl()}
      if(!k.k){err('?Does not match switch or keyword - "'+up(w[0])+'"');return sl()}
      switch(k.k){
        case 'SEND':return send();
        case 'QUIT':return done(false);
        case 'DISPLAY':show();return sl();
        case 'TYPE':err('?No current file');return sl();
        case 'TO':case 'CC':
          if(!r){field(k.k==='TO'?'To':'cc',k.k==='TO'?'to':'cc',sl);return}
          return names(r,function(L){D[k.k==='TO'?'to':'cc']=D[k.k==='TO'?'to':'cc'].concat(L);sl()},sl);
        case 'SUBJECT':if(r){D.subject=r;return sl()}return P.ask(' Subject: ',function(x){if(x!==null&&x!==P.INT)D.subject=x.trim();sl()},true);
        case 'TEXT':return body();
        case 'ERASE':D.text=[];return sl();
        case 'DAYTIME':P.typeLine(' '+T.P.now().toDateString());return sl();
        case 'HELP':say([' At S> the message is waiting to go.  RETURN or SEND sends it; DISPLAY shows it; TO, CC and',' SUBJECT change the header; TEXT adds to the text; ERASE clears it; QUIT drops the message.']);return sl();
        default:return sl();
      }
    },true);
  }
  function show(){say(['','From: '+fromLine(),'Subject: '+D.subject,'To: '+D.to.map(addr).join(', ')].concat(D.cc.length?['cc: '+D.cc.map(addr).join(', ')]:[],[''],D.text,['-------']))}
  function send(){
    if(!D.to.length&&!D.cc.length){err('?No recipients specified');return sl()} /* unverified wording */
    D.to.concat(D.cc).filter(function(u,i,A){return A.indexOf(u)===i}).forEach(function(u){P.typeLine(' '+addr(u)+' -- queued')});
    deliver(D.to,D.cc,D.subject,D.text);done(true);
  }
  if(!D.to.length)field('To','to',function(){field('cc','cc',subject)});
  else subject();
}

/* ---------- MM ---------- */
function flags(m){return (m.flags&1?' ':'U')+(m.flags&4?'F':' ')+(m.flags&8?'A':' ')+(m.flags&2?'D':' ')}
function hdr(m,i){ /* a HEADERS line: flags, number, date, who it is from (to, when from you), subject, size (TOPS-20 7.1 under KLH10) */
  var f=T.mailWho(m)||'',d=m.date;
  if(f===T.me())f='To: '+(m.head.to||'').split(',')[0].trim();
  return ' '+flags(m)+' '+String(i+1).padStart(2)+') '+String(d.getDate()).padStart(2)+'-'+T.MON3[d.getMonth()]+' '+f.slice(0,15).padEnd(15)+' '+(m.head.subject||'')+' ('+m.size+' chars)';
}
function ranges(L){ /* 1:2,4 */
  var out=[],i=0;L=L.map(function(x){return x+1});
  while(i<L.length){var j=i;while(j+1<L.length&&L[j+1]===L[j]+1)j++;out.push(j>i?L[i]+':'+L[j]:String(L[i]));i=j+1}
  return out.join(',');
}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
T.mm=function(a){
  var home=S.home,M=T.mailbox(home),cur=-1,node=function(){return T.P.find((home==='/'?'':home)+'/mail.txt.1',true)},box=!!node();
  var lastRead=box?node().readAt||null:null; /* never read, until MM has read it */
  P.typeLine(T.MHOST+' '+MMVER);
  function load(){M=T.mailbox(home);if(!box&&node())box=true}
  function save(){T.mailWrite(home,M,T.me().toLowerCase())}
  function summary(){ /* Last read, the count, the pages; then how many unseen */
    var U=M.filter(function(m){return !(m.flags&1)}).length,D=M.filter(function(m){return m.flags&2}).length;
    return [' '+(lastRead?'Last read: '+T.dt(lastRead):'Never read')+', '+plural(M.length,'message')+', '+plural(T.pages(node()),'page')].concat(U?[' '+plural(U,'message')+' unseen']:[],D?[' '+plural(D,'message')+' deleted']:[]);
  }
  var was=lastRead; /* NEW: what came after the last time it was read */
  if(!box)P.typeLine(' You have no MAIL.TXT.1');
  else{ /* the flagged ones first, then how things stand (TOPS-20 7.1 under KLH10) */
    var Fl=M.filter(function(m){return m.flags&4});
    if(Fl.length)say(Fl.map(function(m){return hdr(m,M.indexOf(m))}).concat(['']));
    say(summary());lastRead=T.P.now();node().readAt=lastRead;
  }
  function seq(text,dflt){ /* the messages a sequence names, by index; null when it is wrong (the message given) */
    var t=String(text||'').trim();if(!t)t=dflt;
    if(!t){if(cur<0){err('?No current message');return null}return [cur]}
    var out=[],bad=false;
    t.split(',').forEach(function(p){
      p=p.trim();if(!p||bad)return;var u=up(p),k=kw(u.split(/\s+/)[0],['ALL','ANSWERED','CURRENT','DELETED','FLAGGED','FROM','LAST','NEW','PREVIOUS','SEEN','SUBJECT','UNANSWERED','UNDELETED','UNFLAGGED','UNSEEN']).k;
      var r=p.match(/^(\d+|\.|%)(?::(\d+|\.|%))?$/);
      function num(x){return x==='.'?cur+1:x==='%'?M.length:+x}
      if(r){var A=num(r[1]),B=r[2]?num(r[2]):A;if(A<1||B>M.length||A>B||!M.length){err('?Number out of range');bad=true;return}for(var i=A;i<=B;i++)out.push(i-1);return}
      if(!k){err('?Invalid message sequence - "'+u+'"');bad=true;return} /* unverified wording */
      var arg=p.split(/\s+/).slice(1).join(' ');
      M.forEach(function(m,i){
        var f=m.flags,y={ALL:true,NEW:!(f&1)&&(!was||m.date>was),UNSEEN:!(f&1),SEEN:!!(f&1),DELETED:!!(f&2),UNDELETED:!(f&2),FLAGGED:!!(f&4),UNFLAGGED:!(f&4),ANSWERED:!!(f&8),UNANSWERED:!(f&8),
          CURRENT:i===cur,LAST:i===M.length-1,PREVIOUS:i===cur-1,FROM:up(m.head.from||'').indexOf(up(arg))>=0,SUBJECT:up(m.head.subject||'').indexOf(up(arg))>=0}[k];
        if(y)out.push(i);
      });
    });
    if(bad)return null;
    out=out.filter(function(x,i,A){return A.indexOf(x)===i});
    if(!out.length){err('?No messages match this specification');return null} /* unverified wording */
    return out;
  }
  function type(i){
    var m=M[i];cur=i;
    P.typeLine(' Message '+(i+1)+' ('+m.size+' characters):');
    var hd=m.text.slice(0,m.text.indexOf('')<0?m.text.length:m.text.indexOf(''));
    say(hd.concat(['']));say(m.bodyRaw);
    if(!(m.flags&1)){m.flags|=1;save()}
  }
  function seenAll(){var x=node();if(x)x.readAt=new Date(Math.max(T.P.now().getTime(),x.date.getTime()))} /* MM has read the file as it is now */
  function need(){if(!box){err('?No current file');return false}return true}
  function mark(L,on,bit){L.forEach(function(i){M[i].flags=on?M[i].flags|bit:M[i].flags&~bit});save()}
  function expunge(){ /* the deleted ones go; with none left, the file goes too (TOPS-20 7.1 under KLH10) */
    var n=M.length;M=M.filter(function(m){return !(m.flags&2)});cur=-1;
    if(n&&!M.length){P.typeLine(' All messages deleted, deleting file');var x=node();if(x)delete x.parent.kids[x.name];box=false;return n}
    if(M.length!==n){P.typeLine(' Expunging deleted messages');save()}return n-M.length;
  }
  function read(L,then){ /* each message, then R> for what to do with it */
    var k=0;
    (function next(){
      if(k>=L.length){then();return}
      type(L[k++]);
      (function rl(){P.ask('R>',function(l){
        if(l===null||l===P.INT){then();return}
        var w=l.trim().split(/\s+/),rest=w.slice(1).join(' ');
        if(!w[0]){next();return}
        if(/\?$/.test(w[0])){say([' one of the following:'].concat(list(RK,RCOL)));return rl()}
        var c=kw(w[0],RK);
        if(c.amb){err('?Ambiguous - "'+up(w[0])+'"');return rl()}
        if(!c.k){err('?Does not match switch or keyword - "'+up(w[0])+'"');return rl()}
        switch(c.k){
          case 'NEXT':return next();
          case 'QUIT':return then();
          case 'DELETE':mark([cur],true,2);return rl();
          case 'KILL':mark([cur],true,2);return next();
          case 'PREVIOUS':if(L[k-2]!==undefined){k-=2;return next()}return rl();
          case 'UNDELETE':mark([cur],false,2);return rl();
          case 'FLAG':mark([cur],true,4);return rl();
          case 'UNFLAG':mark([cur],false,4);return rl();
          case 'MARK':mark([cur],true,1);return rl();
          case 'UNMARK':mark([cur],false,1);return rl();
          case 'HEADER':P.typeLine(hdr(M[cur],cur));return rl();
          case 'TYPE':type(cur);return rl();
          case 'REPLY':return reply(cur,rl);
          case 'SEND':return compose({to:[],cc:[],subject:'',text:[]},rl);
          case 'FORWARD':return forward(cur,rest,rl);
          case 'HELP':say([' At R> the message shown is the current one.  RETURN or NEXT goes on to the next; DELETE marks it',' deleted and goes on; FLAG, UNFLAG, MARK, UNMARK; ANSWER replies; FORWARD sends it on; QUIT goes back to MM>.']);return rl();
          default:return rl();
        }
      },true)})();
    })();
  }
  function reply(i,then){
    var m=M[i],w=T.mailWho(m),u=local(w)?w:null;
    compose({to:u?[u]:[],cc:[],subject:'Re: '+(m.head.subject||''),text:[]},function(sent){if(sent){m.flags|=8;save()}then()});
  }
  function forward(i,to,then){
    var m=M[i];
    function go(L){compose({to:L,cc:[],subject:m.head.subject||'',text:['','---------------',''].concat(m.text,['---------------'])},function(){then()})}
    if(to)names(to,go,then);else compose({to:[],cc:[],subject:m.head.subject||'',text:['','---------------',''].concat(m.text,['---------------'])},function(){then()});
  }
  (function loop(){
    P.ask('MM>',function(l){
      if(l===null||l===P.INT)return;
      load();
      var w=l.trim().split(/\s+/),rest=w.slice(1).join(' ');
      if(!w[0])return loop();
      if(/\?$/.test(w[0])){say([' one of the following:'].concat(list(MMK,MMCOL)));return loop()}
      var c=kw(w[0],MMK);
      if(c.amb){err('?Ambiguous - "'+up(w[0])+'"');return loop()}
      if(!c.k){err('?Does not match switch or keyword - "'+up(w[0])+'"');return loop()}
      var L;
      switch(c.k){
        case 'EXIT':if(box)expunge();seenAll();return;
        case 'QUIT':seenAll();return;
        case 'SEND': /* SEND user: no cc: asked (TOPS-20 7.1 under KLH10) */
          if(rest)return names(rest,function(L){compose({to:L,cc:[],subject:'',text:[]},loop)},loop);
          return compose({to:[],cc:[],subject:'',text:[]},loop);
        case 'HEADERS':if(!need())return loop();L=seq(rest,'');if(L)L.forEach(function(i){P.typeLine(hdr(M[i],i))});if(L&&L.length)cur=L[L.length-1];return loop();
        case 'READ':case 'TYPE':case 'LITERAL-TYPE':
          if(!need())return loop();
          L=seq(rest,c.k==='READ'?'UNSEEN':'');if(!L)return loop();
          if(c.k==='READ')return read(L,loop);
          L.forEach(type);return loop();
        case 'NEXT':if(!need())return loop();if(cur+1>=M.length){P.typeLine(' Currently at end, message '+M.length+'.');return loop()}type(cur+1);return loop();
        case 'PREVIOUS':if(!need())return loop();if(cur<=0){err('?No previous message');return loop()}type(cur-1);return loop(); /* unverified wording */
        case 'DELETE':case 'UNDELETE':case 'FLAG':case 'UNFLAG':case 'MARK':case 'UNMARK':case 'UNANSWER':
          if(!need())return loop();L=seq(rest,'');if(!L)return loop();
          P.typeLine(' '+ranges(L)); /* the messages it took (TOPS-20 7.1 under KLH10: DELETE, DELETE ALL) */
          mark(L,/^(DELETE|FLAG|MARK)$/.test(c.k),{DELETE:2,UNDELETE:2,FLAG:4,UNFLAG:4,MARK:1,UNMARK:1,UNANSWER:8}[c.k]);cur=L[L.length-1];return loop();
        case 'EXPUNGE':if(!need())return loop();expunge();return loop();
        case 'COUNT':if(!need())return loop();L=seq(rest,'ALL');if(L)P.typeLine(' '+ranges(L)+' = '+plural(L.length,'message'));return loop();
        case 'STATUS':if(!need())return loop();say([' File: '+T.dirName(home).replace(/^PS:/,'')+'MAIL.TXT.1'].concat(summary(),cur>=0?[' Currently at message '+(cur+1)+'.']:[]));return loop();
        case 'ANSWER':case 'REPLY':if(!need())return loop();L=seq(rest,'');if(!L)return loop();return reply(L[0],loop);
        case 'FORWARD':if(!need())return loop();if(cur<0){err('?No current message');return loop()}return forward(cur,rest,loop);
        case 'VERSION':P.typeLine(' '+MMVER);return loop();
        case 'DAYTIME':T.parseLine('DAYTIME');return loop();
        case 'BLANK':P.clear();return loop();
        case 'ECHO':P.typeLine(rest);return loop();
        case 'GET':load();box=M.length||box;return loop();
        case 'HELP':{var h=T.hlp('mm');if(h.length)say(h);else P.typeLine('?Can\'t find help file HLP:MM.HLP');return loop()} /* DEC's 6.1 HLP: has no MM.HLP (the wording is MM's own idea of it) */
        default:return loop(); /* the rest: taken, and nothing to show for it here */
      }
    },true);
  })();
};
var RK=['BLANK','CONTINUE','COPY','DAYTIME','DELETE','ECHO','EDIT','FILE-LIST','FLAG','FORWARD','HEADER','HELP','KEYWORDS','KILL','LIST',
  'LITERAL-TYPE','MARK','MOVE','NET-MAIL','NEXT','PIPE','PREVIOUS','PUSH','QUIT','REMAIL','REPLY','SEND','SPELL','TAKE','TYPE','UNANSWER',
  'UNDELETE','UNFLAG','UNKEYWORDS','UNMARK']; /* R>'s, TOPS-20 7.1 under KLH10 */

/* ---------- DEC's MAIL: To:, CC:, Subject:, then the message, ended by ESCAPE or CTRL/Z, handed to the mailer (HLP:MAIL.HLP;
   the prompts as SYS:MAIL.EXE gives them under TOPS-20 7.1 on KLH10, where it then says ?Could not send to MAILER: the
   mailer is not running there, so what it says when it is stays unconfirmed; here it says nothing) ---------- */
T.mail=function(a){
  var D={to:[],cc:[],subject:'',text:[]};
  function field(p,key,next){
    P.ask(p,function(l){
      if(l===null||l===P.INT)return;
      if(!l.trim()&&key==='to')return field(p,key,next);
      names(l,function(L){D[key]=L;next()},function(){field(p,key,next)});
    },true);
  }
  field('To: ','to',function(){field('CC: ','cc',function(){
    P.ask('Subject: ',function(l){
      if(l===null||l===P.INT)return;
      D.subject=l.trim();say(['Message (Terminate with ESC or CTRL/Z):','']); /* TOPS-20 7.1 under KLH10 */
      (function body(){P.ask('',function(t){
        if(t===null||t===P.INT)return;
        var end=/[\u001a\u001b]|\$\s*$/.test(t),x=t.replace(/[\u001a\u001b].*$/,'').replace(/\$\s*$/,'');
        if(x||!end)D.text.push(x);
        if(!end)return body();
        deliver(D.to,D.cc,D.subject,D.text);
      },true,false,{esc:'$'})})();
    },true);
  })});
};

/* ---------- DEC's RDMAIL: the messages written after a date and time; an empty line, those that came since the file was last
   read (HLP:RDMAIL.HLP; the prompt, the error and the typing as SYS:RDMAIL.EXE gives them under TOPS-20 7.1 on KLH10: each
   message's header lines and text, with no flags changed, the file's read date only). /HELP's text is this terminal's. ---------- */
T.rdmail=function(a){
  var home=S.home;
  function when(t){ /* MMM DD,YYYY HH:MM, MMM DD,YYYY, HH:MM, or the EXEC's 4-NOV-86; null if none of them */
    var M3=T.MON3.map(up),m,d=null,n=T.P.now();
    t=up(t);
    if((m=t.match(/^(\d{1,2})-([A-Z]{3})-(\d{2,4})(?:\s+(\d{1,2}):(\d\d))?$/))&&M3.indexOf(m[2])>=0)d=new Date(+m[3]<100?1900+(+m[3]):+m[3],M3.indexOf(m[2]),+m[1],+(m[4]||0),+(m[5]||1));
    else if((m=t.match(/^([A-Z]{3})\s+(\d{1,2}),\s*(\d{4})(?:\s+(\d{1,2}):(\d\d))?$/))&&M3.indexOf(m[1])>=0)d=new Date(+m[3],M3.indexOf(m[1]),+m[2],m[4]?+m[4]:0,m[4]?+m[5]:1);
    else if((m=t.match(/^(\d{1,2}):(\d\d)$/)))d=new Date(n.getFullYear(),n.getMonth(),n.getDate(),+m[1],+m[2]);
    return d&&!isNaN(d)?d:null;
  }
  (function ask(){P.ask('Date and time  (/HELP for help) ',function(l){
    if(l===null||l===P.INT)return;
    var t=l.trim(),node=T.mboxNode(home),M=T.mailbox(home),since;
    if(/^\/H(E(LP?)?)?$/i.test(t)){say(['','Type the date and time to start from, as MMM DD,YYYY HH:MM, MMM DD,YYYY (from',
      '00:01 that day) or HH:MM (today), or an empty line for the messages that came since','you last read your mail.  /ALL types every message in the file.','']);return ask()}
    if(/^\/A(LL?)?$/i.test(t))since=new Date(0);
    else if(!t)since=node&&node.readAt||new Date(0);
    else if(!(since=when(t))){err('?Invalid date format');return ask()}
    M.filter(function(m){return m.date>since||(!t&&!(node&&node.readAt))}).forEach(function(m){
      var k=m.text.indexOf('');say(m.text.slice(0,k<0?m.text.length:k).concat(['']));say(m.bodyRaw);
    });
    if(node)node.readAt=new Date(Math.max(T.P.now().getTime(),node.date.getTime()));
  },true)})();
};
});
