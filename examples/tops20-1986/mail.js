/* PHOSPHOR-9 terminal: machine "tops20-1986", DEC's mail programs in SYS:: MAIL, which sends, and RDMAIL, which types
   the messages in the MAIL.TXT.1 in the login directory that came since a date. Loaded the first time one of them runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The prompts, messages and layouts are those of SYS:MAIL.EXE and SYS:RDMAIL.EXE under TOPS-20 6.1 on KLH10, with
   MAILER running; RDMAIL's /HELP types its HLP: file, as the real one does. */
Phosphor.setup(function(P){
'use strict';
var T=P.tops20,up=T.up,say=T.say,err=T.err,S=T.S;

function homeOf(u){u=up(u);if(u===up(T.guest().user))return T.guest().home;if(u==='OPERATOR')return '/operator';return null}
function local(name){ /* a recipient: the user it names, or null */
  var n=up(name).replace(/@.*$/,'').replace(/^<|>$/g,'').trim(),h=up(name).match(/@(.*)$/);
  if(h&&h[1]!==T.MHOST)return null;
  return T.known(n)?n:null;
}

/* ---------- delivery: MAILER puts each message at the end of the recipient's MAIL.TXT.1 ---------- */
function deliver(to,cc,subject,raw){
  var now=T.P.now(),all=to.concat(cc).filter(function(u,i,A){return A.indexOf(u)===i});
  all.forEach(function(u){
    var h=homeOf(u);if(!h)return;
    var M=T.mailbox(h),nd=T.mboxNode(h),at=new Date(Math.max(now.getTime(),nd&&nd.readAt?nd.readAt.getTime()+1000:0)); /* after the last reading, though in the same second */
    M.push(T.mailMake(T.me(),to.join(','),cc.join(','),subject,raw.slice(),at));
    T.mailWrite(h,M,u.toLowerCase(),true);
  });
}
function names(l,then,again){ /* a list of users; a bad one is said and the field asked again */
  var L=l.split(',').map(function(x){return x.trim()}).filter(Boolean),out=[];
  for(var i=0;i<L.length;i++){var u=local(L[i]);if(!u){err('?Invalid user name - '+L[i]+' - Does not match directory or user name');again();return}out.push(u)}
  then(out);
}

/* ---------- MAIL: To:, CC:, Subject:, then the message, ended by ESCAPE or CTRL/Z, handed to MAILER (HLP:MAIL.HLP; TOPS-20 6.1
   under KLH10) ---------- */
/* CTRL/Z at the message's read: the terminal echoes ^Z where the cursor is, and the read ends with what is on the line (ZED says it
   was CTRL/Z); at any other read the machine's own way */
var BODY=false,ZED=false,EOF0=P.onEof||null;
P.onEof=function(k,reading){
  if(BODY&&reading&&k==='z'){ZED=true;return {says:'^Z'}}
  return EOF0?EOF0.apply(this,arguments):null;
};
T.mail=function(a){
  var D={to:[],cc:[],subject:'',text:[]};BODY=false;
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
      D.subject=l.trim();say(['Message (Terminate with ESC or CTRL/Z):','']);
      (function body(){ZED=false;BODY=true;P.ask('',function(t){
        var z=ZED;BODY=ZED=false;
        if(t===P.INT||t===null&&!z)return;
        if(z)t=(t||'')+'\u001a'; /* CTRL/Z ends the message as ESCAPE does, with what is on its line */
        var end=/[\u001a\u001b]|\$\s*$/.test(t),x=t.replace(/[\u001a\u001b].*$/,'').replace(/\$\s*$/,'');
        if(x||!end)D.text.push(x);
        if(!end)return body();
        say(['Processing mail...','No errors.','-DONE-']);
        deliver(D.to,D.cc,D.subject,D.text);
      },true,false,{esc:'$'})})();
    },true);
  })});
};

/* ---------- RDMAIL: the messages written after a date and time; an empty line, those that came since the file was last
   read (HLP:RDMAIL.HLP). Each is typed as MAILER wrote it, header lines, text and ========; reading sets the file's read
   date, which is what the EXEC's mail check looks at (TOPS-20 6.1 under KLH10) ---------- */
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
    if(/^\/H(E(LP?)?)?$/i.test(t)){say([''].concat(T.hlp('rdmail'),['']));return ask()}
    if(/^\/A(LL?)?$/i.test(t))since=new Date(0);
    else if(!t)since=node&&node.readAt||new Date(0);
    else if(!(since=when(t))){err('?Invalid date format');return ask()}
    M.filter(function(m){return m.date>since||(!t&&!(node&&node.readAt))}).forEach(function(m){say(m.raw)});
    if(node)node.readAt=new Date(Math.max(T.P.now().getTime(),node.date.getTime()));
  },true)})();
};
});
