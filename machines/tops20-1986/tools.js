/* PHOSPHOR-9 terminal: machine "tops20-1986", the utilities in SYS: that do real work here: FILCOM, which compares two
   files; DUMPER, which saves files to the scratch tape on MTA0: and restores them; KERMIT, with its local commands, SET
   and SHOW, and transfers that wait for a Kermit at the other end of the line; and SYSDPY's display of the jobs.
   Loaded the first time one of them runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The prompts, messages and layouts are those of the programs on TOPS-20 7.1 under KLH10 (the Panda distribution):
   FILCOM V22A(117), DUMPER, Kermit-20 and SYSDPY; the code is new. */
Phosphor.setup(function(P){
'use strict';
var T=P.tops20,up=T.up,say=T.say,err=T.err;
function line(s){P.typeLine(s)}
function ppn(abs){return T.ppn(abs)}
function hhmm(d){return P.p2(d.getHours())+P.p2(d.getMinutes())}
function day4(d){return d.getDate()+'-'+T.MON3[d.getMonth()]+'-'+d.getFullYear()} /* DUMPER's dates have the whole year */

/* ---------- FILCOM: *output=file1,file2/switches. Text is compared line by line; when lines differ it looks for the
   next place where three lines agree again, and lists each file's lines up to and including the first of those, with the
   file's number, the page, and ****; a file's lines left over at the end are listed alone. Blank lines are passed over
   unless /B. With /W or /X, or a program file, the files are compared word by word: the address, each file's word and
   the bits that differ, in octal. ---------- */
var BINEXT=['exe','rel','sav','bin','unv','shr','low','hgh','dmp','sym','dae','ova','mtb','qfd'];
function words(n){ /* a file as 36-bit words: text five 7-bit characters to a word, as the disk holds it */
  if(n.body==null||n.bin){
    var W=[],k=String(n.name||'')+String(n.size||0),h=7;
    for(var i=0;i<Math.max(1,Math.ceil((n.size||0)/5));i++){for(var j=0;j<k.length;j++)h=(h*31+k.charCodeAt(j)+i)%68719476736;W.push(h)}
    return W;
  }
  var s=P.text(n).map(function(l){return l+'\r\n'}).join(''),R=[];
  for(var p=0;p<s.length;p+=5){var w=0;for(var q=0;q<5;q++)w=w*128+(p+q<s.length?s.charCodeAt(p+q)&127:0);R.push(w*2)}
  return R;
}
function oct(w,n){return w.toString(8).padStart(n,'0')}
function half(w){return oct(Math.floor(w/262144),6)+' '+oct(w%262144,6)}
function xor(a,b){var h=(Math.floor(a/262144)^Math.floor(b/262144))>>>0,l=((a%262144)^(b%262144))>>>0;return h*262144+l}
T.filcom=function(){
  line('');
  (function loop(){P.ask('*',function(l){
    if(l===null||l===P.INT)return;
    var t=l.trim();
    if(!t)return loop();
    var out=[];
    var done=function(){say(out);loop()};
    if(/^\/H(ELP)?$/i.test(t)){out=T.helper('filcom');return done()}
    var sw={},m;
    t=t.replace(/\/(\d*)([A-Z])\w*/gi,function(x,n,k){sw[k.toUpperCase()]=n||true;return ''}).trim();
    if(sw.H){out=T.helper('filcom');return done()}
    var bad=Object.keys(sw).filter(function(k){return 'ABCEILOQSTUWX'.indexOf(k)<0})[0];
    if(bad){out=['','?Command error -- Unknown switch '+bad,'',''];return done()}
    if(/[<>]/.test(t)){out=['','?Command error','',''];return done()} /* its file names are TOPS-10's: DSK:NAME.EXT[p,pn], no <directory> */
    var eq=t.indexOf('=');
    if(eq<0){out=['','?Command error','',''];return done()}
    var o=t.slice(0,eq).trim(),ins=t.slice(eq+1).split(',').map(function(x){return x.trim()});
    if(ins.length!==2||!ins[0]){out=['','?Command error','',''];return done()}
    var a=T.parse(ins[0]),b=T.parse(ins[1]);
    if(!b.name)ins[1]=ins[1].replace(/([>\]:]|^)([^>\]:]*)$/,function(x,p,r){return p+a.name+r});
    if(T.parse(ins[1]).ext===null&&a.ext!==null)ins[1]+='.'+a.ext;
    var F=[ins[0],ins[1]].map(function(s,i){
      var r=T.find1(s,{ext:''});
      if(!r.e||r.e.node.type==='d'||r.e.node.prot)return {bad:'?Input error for input file '+(i+1)+'- '+up(s)+' (0) '+(r.e&&r.e.node.prot?'Protection failure':'File not found')};
      return r;
    });
    for(var i=0;i<2;i++)if(F[i].bad){out=['',F[i].bad,'',''];return done()}
    var bin=sw.W||sw.X||sw.E||(!sw.A&&F.some(function(r){return r.e.node.bin||BINEXT.indexOf(r.e.ext)>=0}));
    var head=F.map(function(r,i){var d=r.e.node.date||P.systemDate;return 'File '+(i+1)+')\tDSK:'+up(r.e.name+'.'+r.e.ext)+'['+ppn(r.abs)+']\tcreated: '+hhmm(d)+' '+T.day(d)}),diff=[];
    if(bin){
      var A=words(F[0].e.node),B=words(F[1].e.node);
      for(var k=0;k<Math.max(A.length,B.length);k++){
        var x=A[k],y=B[k];
        if(x===y)continue;
        diff.push(oct(k,6)+'\t'+(x===undefined?'\t'+half(y):y===undefined?half(x):half(x)+'\t'+half(y)+'\t'+half(xor(x,y)))); /* past the end of one file, the other's words alone */
      }
    }else if(sw.U)diff=update(P.text(F[0].e.node),P.text(F[1].e.node),sw);
    else diff=textDiff(P.text(F[0].e.node),P.text(F[1].e.node),sw);
    if(!diff.length){
      if(o&&sw.T&&!/^TTY:?$/i.test(o))write(o,F,head.concat(['','No differences encountered']));
      out=['','No differences encountered',''];return done();
    }
    if(sw.Q){out=head.concat(['','','?files are different','']);return done()} /* the summary only */
    var body=sw.U?diff.concat(['']):head.concat([''],diff,['']);
    if(!o||/^TTY:?$/i.test(o))out=body.concat(['%files are different','']);
    else{if(!write(o,F,body))return loop();out=['','%files are different',''];}
    done();
  })})();
};
function write(o,F,L){ /* the output file: its name from the second input file, type .SCM */
  var S=T.parse(o),spec=o;
  if(!S.name)spec=o+F[1].e.name;
  if(T.parse(spec).ext===null)spec+='.scm';
  return T.writeNew(spec,L);
}
function textDiff(A0,B0,sw){
  function norm(s){
    s=s.replace(/^\d{5}\t/,''); /* a line-sequence number is not compared, though it is listed (TOPS-20 7.1 under KLH10) */
    if(sw.C)s=s.replace(/;.*$/,'');
    if(sw.C||sw.S)s=s.replace(/[ \t]+/g,' ').trim();
    if(sw.I)s=s.toUpperCase();
    return s;
  }
  function keep(L){var R=[];L.forEach(function(t,i){if(sw.B||t.trim()!=='')R.push({t:t,k:norm(t)})});return R}
  var A=keep(A0),B=keep(B0),M=3,i=0,j=0,out=[],mark=[];
  function marks(from,to){for(var q=from;q<to;q++)mark[q]=true}
  function same(x,y,n){for(var q=0;q<n;q++){if(A[x+q].k!==B[y+q].k)return false}return true}
  function agree(x,y){var n=Math.min(M,A.length-x,B.length-y);if(n<M&&(A.length-x!==B.length-y))return false;return n>0&&same(x,y,n)}
  function list(n,L,from,to,each){for(var q=from;q<to;q++)out.push(n+')'+(q===from||each?'1':'')+'\t'+L[q].t)} /* each: the lines one file has past the other's end, each with its page */
  while(i<A.length||j<B.length){
    if(i<A.length&&j<B.length&&A[i].k===B[j].k){i++;j++;continue}
    if(i>=A.length){list(2,B,j,B.length,true);marks(j,B.length);break}
    if(j>=B.length){list(1,A,i,A.length,true);break}
    var hit=null;
    for(var s=1;!hit&&s<=A.length-i+B.length-j;s++)for(var da=0;da<=s;da++){var db=s-da;if(i+da<A.length&&j+db<B.length&&agree(i+da,j+db)){hit=[da,db];break}}
    if(!hit){list(1,A,i,A.length);out.push('****');list(2,B,j,B.length);out.push('**************');marks(j,B.length);break}
    marks(j,j+hit[1]);list(1,A,i,i+hit[0]+1);out.push('****');list(2,B,j,j+hit[1]+1);out.push('**************');
    i+=hit[0];j+=hit[1];
  }
  return sw.marks?{out:out,B:B,mark:mark}:out;
}
function update(A0,B0,sw){ /* /U: the second file, with | before each line that is not in the first */
  var r=textDiff(A0,B0,Object.assign({},sw,{marks:true})),L=[];
  r.B.forEach(function(x,i){L.push((r.mark[i]?'|':'')+'\t'+x.t)});
  return L;
}

/* ---------- DUMPER: savesets on the tape in the drive TAPE names (the operator's scratch tape on MTA0:, which has to be
   ASSIGNed first). SAVE writes a saveset where the tape is, RESTORE and CHECK read the next one, PRINT lists them all,
   REWIND, SKIP, EOT and UNLOAD move the tape. FILES lists each file as it goes. A saveset keeps each file's text, name,
   generation and dates. ---------- */
var DKW=['ARCHIVE','CHECK','EOT','EXIT','INTERCHANGE','MAIL','MIGRATE','PRINT','RESTORE','RETRIEVE','REWIND','SAVE','SET','SKIP','TAPE','TRANSFER','UNLOAD',
  'ABEFORE','ACCOUNT','ASINCE','BEFORE','CHECKSUM','CREATE','DENSITY','DIRECTORIES','EXACT','FILES','FORMAT','HELP','INITIAL','LIST','MBEFORE','MSINCE','NO','PARITY','PROTECTION','SILENCE','SINCE','SSNAME','SUPERSEDE','TAKE'];
var DLIST=[' one of the following:',' ARCHIVE       CHECK\t      EOT\t     EXIT\t    INTERCHANGE',' MAIL\t       MIGRATE\t      PRINT\t     RESTORE\t    RETRIEVE',' REWIND\t       SAVE\t      SET\t     SKIP\t    TAPE',' TRANSFER      UNLOAD',
  '  or one of the following:',' ABEFORE       ACCOUNT\t      ASINCE\t     BEFORE\t    CHECKSUM',' CREATE\t       DENSITY\t      DIRECTORIES    EXACT\t    FILES',' FORMAT\t       HELP\t      INITIAL\t     LIST\t    MBEFORE',' MSINCE\t       NO\t      PARITY\t     PROTECTION\t    SILENCE',' SINCE\t       SSNAME\t      SUPERSEDE\t     TAKE'];
var DUMP={drive:null,files:false,ssname:'',supersede:'OLDER',tapeNo:1};
function dstamp(ms){var d=new Date(ms);return day4(d)+' '+hhmm(d)}
T.dumper=function(){
  var D=DUMP;
  function loop(){P.ask('DUMPER>',function(l){
    if(l===null)return;
    if(l===P.INT)return;
    var t=l.trim();
    if(!t)return loop();
    if(/\?$/.test(t)&&!/\s/.test(t.slice(0,-1))&&t.length===1){say(DLIST);return loop()}
    var W=t.split(/\s+/),c=T.kwOf(up(W[0]),DKW),A=W.slice(1);
    if(!c){err('?Not a defined command');return loop()} /* DUMPER>FOO (TOPS-20 7.1 under KLH10) */
    cmd(c,A,t);
  },true)}
  function need(then){ /* a command that uses the tape, with no tape given: DUMPER asks for one */
    if(D.drive)return then();
    P.ask(' Tape specification needed: ',function(l){
      if(l===null||l===P.INT)return;
      var n=up(l.trim()).replace(/:$/,'');
      if(!/^MTA\d$/.test(n)){err('?Illegal magtape designator');return need(then)}
      D.drive=n;then();
    },true);
  }
  function tape(){ /* the tape in the drive, or null with DUMPER's message */
    var t=T.TAPES[D.drive];
    if(!t||!t.on){err('?Can\'t open magtape - Device is not on line');return null}
    return t;
  }
  function keep(){T.keepTape()}
  function cmd(c,A,raw){
    switch(c){
      case 'EXIT':return;
      case 'HELP':say(T.hlp('dumper'));break;
      case 'TAPE':{var n=up(A[0]||'');if(!n){err('?Null device name given');break}if(!/:$/.test(n)){err('?Invalid device terminator');break}n=n.slice(0,-1);if(!P.has(T.TAPES,n)){err('?No such device');break}D.drive=n;break} /* TAPE FOO, TAPE MTA7: (TOPS-20 7.1 under KLH10) */
      case 'FILES':D.files=true;break;
      case 'SILENCE':D.files=false;break;
      case 'SSNAME':D.ssname=raw.replace(/^\S+\s*/,'');break;
      case 'SUPERSEDE':{var k=T.kwOf(up(A[0]||''),['ALWAYS','NEVER','OLDER']);if(!k){err(A[0]?'?Does not match switch or keyword - "'+up(A[0])+'"':'?Null switch or keyword given');break}D.supersede=k;break}
      case 'REWIND':return need(function(){var t=tape();if(t)t.pos=0;loop()});
      case 'UNLOAD':return need(function(){var t=tape();if(t){t.pos=0;t.on=false;D.drive=null}loop()});
      case 'EOT':return need(function(){var t=tape();if(t){while(t.pos<t.sets.length)line(head(t.sets[t.pos++]));line(' End of Tape.')}loop()});
      case 'SKIP':return need(function(){var t=tape();if(t)skipSets(t,parseInt(A[0]||'1',10)||1);loop()});
      case 'SAVE':return need(function(){var t=tape();if(t)save(t,A);loop()});
      case 'RESTORE':return need(function(){var t=tape();if(t)restore(t,A,false);loop()});
      case 'CHECK':return need(function(){var t=tape();if(t)restore(t,A,true);loop()});
      case 'PRINT':return need(function(){var t=tape();if(t)print(t);loop()});
      default:break; /* the rest are taken, and change nothing here */
    }
    loop();
  }
  function head(z){return (z.name?'Saveset "'+z.name+'"':'UNNAMED saveset')+'\t'+dstamp(z.date)}
  function title(z){return ' DUMPER tape #'+D.tapeNo+', '+T.DAY3[new Date(z.date).getDay()]+' '+dstamp(z.date)+'. '+(z.name?' "'+z.name+'"':'')}
  function full(abs,f,gen){return T.dirName(abs)+up(f.name+'.'+f.ext+'.'+(gen===undefined?f.gen:gen))}
  function save(t,A){
    var specs=A.join(' ').split(',').map(function(x){return x.trim()}).filter(Boolean),as=specs.length>0;
    if(!specs.length)specs=['*.*'];
    var files=[],seen={},miss=[];
    specs.forEach(function(sp){
      var S=T.parse(sp,{name:'*',ext:'*'}),any=false;
      S.dirs.forEach(function(abs){
        var d=T.folder(abs);if(!d||d.prot&&!T.wheel())return;
        T.gens(T.matches(S,d),S).forEach(function(e){
          var n=e.node;if(n.type==='d'||n.prot&&!T.wheel()||seen[abs+'/'+e.key])return;seen[abs+'/'+e.key]=1;any=true;
          files.push({abs:abs,name:e.name,ext:e.ext,gen:e.gen,body:n.body==null||n.bin?null:P.text(n).slice(),bin:!!n.bin,size:n.size||0,date:+(n.date||P.systemDate),pages:T.pages(n)});
        });
      });
      if(!any)miss.push(T.dirName(S.dirs[0])+up((S.name||'*')+'.'+(S.ext===null?'*':S.ext)+'.'+(S.gen===null?'*':S.gen)));
    });
    var z={name:D.ssname,date:+P.now(),files:files},out=['',title(z)];
    miss.forEach(function(m){out.push('%File not found - '+m)});
    if(!files.length){say(out.concat(['%No files dumped',' CPU time, seconds:    0.00']));return}
    t.sets=t.sets.slice(0,t.pos).concat([z]);t.pos++;keep();
    var dir=null,pg=0;out.push('');
    files.forEach(function(f){
      if(f.abs!==dir){dir=f.abs;out.push(' '+T.dirName(dir))}
      if(D.files)out.push('   '+full(f.abs,f)+(as?' (as) '+full(f.abs,f):''));
      pg+=f.pages;
    });
    say(out.concat(['','','',' Total files dumped:      '+files.length,' Total pages dumped:      '+pg,' CPU time, seconds:    '+(files.length>3?'0.02':'0.01')]));
  }
  function match(f,A){
    var src=A[0]||'*.*.*',anyDir=/^(PS:)?<\*>/i.test(src)||!/[<\[]/.test(src);
    if(!anyDir&&T.parse(src).dirs[0]!==f.abs)return false;
    if(!/^(PS:)?<\*>/i.test(src)&&!/[<\[]/.test(src)&&f.abs!==P.st.cwd)return false; /* a name alone: the connected directory's */
    var nm=T.parse(src.replace(/^.*[>\]]/,''),{name:'*',ext:'*'});
    var re=function(x){return new RegExp('^'+String(x).replace(/[.+^${}()|\\\[\]]/g,'\\$&').replace(/\*/g,'.*').replace(/%/g,'.')+'$','i')};
    return re(nm.name||'*').test(f.name)&&re(nm.ext===null?'*':nm.ext).test(f.ext);
  }
  function restore(t,A,check){
    if(t.pos>=t.sets.length){line(' End of Tape.');return}
    if(!t.sets[t.pos].files){t.pos++;err('?Saveset not in DUMPER format');return} /* a program's file on the installation tape (unverified wording) */
    var z=t.sets[t.pos++],to=A[1]?T.parse(A[1].replace(/^\(TO\)\s*/i,'')):null;
    var out=[head(z)],got=0,pg=0,skip=0,dir=null;
    z.files.filter(function(f){return match(f,A)}).forEach(function(f){
      var abs=to&&/[<\[]/.test(A[1])?to.dirs[0]:f.abs,name=to&&to.name&&to.name!=='*'?to.name:f.name,ext=to&&to.ext!==null&&to.ext!=='*'?to.ext:f.ext;
      var d=T.folder(abs),key=name+'.'+ext+'.'+f.gen,old=d&&d.kids[key],tag=';P777700;A';
      if(check){
        if(!old||old.del)out.push('%File '+full(abs,f)+tag+' not checked - No such generation number');
        else if(+(old.date||P.systemDate)!==f.date||(!old.bin&&JSON.stringify(P.text(old))!==JSON.stringify(f.body)))out.push('%Difference in .FBCRE of file '+full(abs,f));
        else return;
        skip++;return;
      }
      if(!d||!T.mine(abs)){out.push('%Cannot restore '+full(abs,f)+' - Write or append access required');return} /* unverified wording */
      var gen=f.gen;
      if(old&&!old.del){
        if(D.supersede==='ALWAYS')gen=-1;
        else if(D.supersede==='NEVER'||+(old.date||P.systemDate)>=f.date){skip++;return}
      }
      var g=gen===-1?T.nextGen(d,name,ext):gen,path=(abs==='/'?'':abs)+'/'+name+'.'+ext+'.'+g;
      if(f.body)P.writeFile(path,f.body.slice(),false);else P.put(path,'f',{owner:P.st.user,bin:true,size:f.size});
      var n=P.find(path,true);if(n){n.date=new Date(f.date);n.del=false}
      if(abs!==dir){dir=abs;out.push(' Loading files into '+T.dirName(abs))}
      if(D.files)out.push('  '+full(f.abs,f)+' to '+T.dirName(abs)+up(name+'.'+ext+'.'+gen)+tag+' [OK]');
      got++;pg+=f.pages;
    });
    out.push(t.pos>=t.sets.length?' End of Tape.':' End of Saveset.');
    if(check){if(!skip)out.push(' No differences seen.')}
    else{
      if(got)out.push('','',' Total files restored:\t     '+got,' Total pages restored:\t     '+pg);
      if(skip)out.push('',' Files skipped:\t\t     '+skip);
    }
    say(out);
  }
  function skipSets(t,n){
    for(var i=0;i<n&&t.pos<t.sets.length;i++)line(head(t.sets[t.pos++]));
    if(t.pos<t.sets.length)line(head(t.sets[t.pos])); /* the one it has come to */
    else line(' End of tape.');
  }
  function print(t){
    var out=[''];
    for(var i=t.pos;i<t.sets.length;i++){
      var z=t.sets[i];
      if(!z.files)continue; /* a program's file, not a saveset */
      out.push(title(z),'     Filename                                               Last write date     Pages               Checksum      Page #'+(i+1),'','');
      z.files.forEach(function(f){out.push('     '+full(f.abs,f)+'\t\t\t\t    '+dstamp(f.date)+'\t'+f.pages)});
    }
    out.push('',' End of Tape.');
    t.pos=t.sets.length;
    say(out);
  }
  loop();
};

/* ---------- SYSDPY: the jobs on the system, on the whole screen, brought up to date every few seconds until CTRL/C,
   which clears the screen and goes back to the EXEC; a key it does not take rings the bell (TOPS-20 7.1 under KLH10:
   ?, H and Q ring it, CTRL/C ends it). The lines are SYSTAT's. ---------- */
T.sysdpy=function(){
  P.program(function(S,done){
    function draw(){
      var n=P.now(),J=T.jobs().concat([[T.JOB,T.TTY,'SYSDPY',T.me()]]).sort(function(x,y){return x[0]-y[0]});
      var L=[' '+T.DAY3[n.getDay()]+' '+T.dt(n)+'  Up '+T.hms(Date.now()-T.booted()+(3*24+4)*36e5+17*6e4)+'   Load av 1.42 1.17 1.05','',T.heading({tty:1,sub:1,usr:1})]
        .concat(J.map(function(j){return T.row(j,j[0]===T.JOB)}));
      while(L.length<S.rows)L.push('');
      S.draw(L.slice(0,S.rows),0,0);
    }
    var tick=S.every(5000,draw);
    draw();
    return {draw:draw,feed:function(k){
      if(k==='C-c'){S.cancel(tick);S.close();done();return}
      P.click(1,420);
    }};
  },{tty:'SYSDPY'});
};

/* ---------- KERMIT: Kermit-20 at its Kermit-20> prompt. Run from a terminal it is the REMOTE Kermit: SEND, RECEIVE and
   SERVER talk in packets over this very line to a Kermit that would be on the visitor's own computer, and there is none,
   so the packets go out (on the glass, as on a real terminal) and nothing answers. SET LINE makes it the LOCAL Kermit on
   another line, where nothing is connected: transfers time out and fail with Kermit-20's messages. The packets are the
   protocol's own: mark, length, sequence, type, data, checksum. ---------- */
var K=null;
function kstate(){
  if(K)return K;
  K={line:null,speed:'9600',parity:'None',duplex:'Full',flow:'XON-XOFF',hand:'None',block:1,delay:1,esc:28,prompt:'Kermit-20>',
     init:16,tries:5,stime:8,rtime:13,debug:'Off',bytes:'"Auto"',naming:'Off',macros:{IBM:'parity mark, duplex half, handshake xon'},
     timeouts:0,naks:0,paused:false,log:null};
  return K;
}
var VERSION='TOPS-20 KERMIT version 4.2(253)';
var KCMDS=['bye','clear','close','connect','cwd','define','delete','directory','echo','exit','finish','get','help','input','local','log','output','pause','push','quit','receive','remote','run','send','server','set','show','space','statistics','take','transmit','type'];
var KLIST=[' close\t      connect\t    cwd\t\t  define\tdelete\t      directory',' echo\t      exit\t    help\t  local\t\tlog\t      push',
  ' quit\t      receive\t    run\t\t  send\t\tserver\t      set',' show\t      space\t    statistics\t  take\t\ttype'];
var SETKW=['block-check','break','debugging','delay','duplex','escape','expunge','file','flow-control','handshake','incomplete','input','its-binary','line','parity','prompt','receive','retry','send','speed','tvt-binary'];
var SETLIST=[' block-check\tbreak\t\tdebugging\tdelay\t\tduplex',' escape\t\texpunge\t\tfile\t\tflow-control\thandshake',' incomplete\tinput\t\tITS-binary\tline\t\tparity',' prompt\t\treceive\t\tretry\t\tsend\t\tspeed',' TVT-Binary'];
var SHOWKW=['all','daytime','debugging','file-info','input-info','line','macros','packet-info','timing-info','version'];
var SPEEDS=['110','1200','150','1800','2000','2400','300','3600','4800','600','7200','9600'];
function kw(w,L){w=String(w||'').toLowerCase();if(!w)return {none:true};var x=L.filter(function(k){return k.toLowerCase()===w});if(x.length)return {k:x[0]};x=L.filter(function(k){return k.toLowerCase().indexOf(w)===0});return x.length===1?{k:x[0]}:x.length?{amb:true}:{bad:true}}
function chk(s){var t=0;for(var i=0;i<s.length;i++)t+=s.charCodeAt(i);return String.fromCharCode(((t+((t&192)>>6))&63)+32)}
function packet(type,data,seq){var b=String.fromCharCode(data.length+3+32)+String.fromCharCode((seq||0)+32)+type+data;return b+chk(b)} /* what shows of it: the SOH before it and the CR after it do not */
function ctl(c){return '^'+String.fromCharCode(c+64)}
function sinit(){var k=kstate();return String.fromCharCode(80+32)+String.fromCharCode(k.stime+32)+' @-#'+(k.parity==='None'?'Y':'&')+String(k.block)+'~'}
function showLine(k){
  var L=['','TTY for file transfer:  '+(k.line===null?T.TTY:k.line),k.line===null?' (job\'s controlling terminal, KERMIT-20 is REMOTE)':' (assigned TTY line, KERMIT-20 is LOCAL)',
    '  Handshake:        '+k.hand,'  Flow-Control:     '+k.flow,'  Parity:           '+k.parity,'  Duplex:           '+k.duplex,'  Speed:            '+(k.line===null?k.speed:'(Unknown)')];
  if(k.line!==null)L.push('  Escape:           '+ctl(k.esc));
  return L.concat([k.line===null?'  Break Simulation: Enabled, 3 NULs at 50 baud':'  Break Simulation: Disabled','  TVT Binary:       Off','  TVT Negotiate:    Automatic','  Log:              '+(k.log?k.log:'(none)'),'']);
}
function showFile(k){return ['','Byte size for file I/O:  '+k.bytes,'  File name conversion: '+k.naming,'  ITS-binary-format file recognition enabled','  Disposition for incomplete incoming files: Discard','  Deleted files are NOT expunged automatically','  Transaction log file:  (none)','']}
function showPacket(k){return ['','Packet parameters:','','              Inbound         Outbound','  Size:            80\t\t80 characters','  Padding:         0\t\t0','  Pad Character:   ^@\t\t^@','  End-Of-Line:     ^M\t\t^M','  Control Prefix:  #\t\t#','  Start-Of-Packet: ^A\t\t^A','',
  '              Requested       Used','  8th-bit Prefix:  '+(k.parity==='None'?'(none)       (none)':'&\t\t(none)'),'  Repeat Prefix:   ~\t\t(none)    ','  Block Check:     '+k.block+'\t\t1','']}
function showTiming(k){return ['','Timing parameters:','','              Receive         Send','  Timeout:         '+k.rtime+'\t\t'+(k.stimeSet?k.stime:'8-94')+' sec','  Pause:           0\t\t0 sec','','Delay before sending first packet:  '+k.delay+' sec','Packet retries before timeout:      '+k.tries,'Number of retries for init packet:  '+k.init,'Server sends NAKs every 30 sec while waiting for command.','']}
function showInput(){return ['','Parameters for INPUT commands:','  Alphabetic Case: Ignored in matching','  Default Timeout: 5 sec','  Timeout Action:  Proceed with command file','']}
function showMacros(k){return ['','Macro definitions:'].concat(Object.keys(k.macros).sort().map(function(m){return ' '+m+' = '+k.macros[m]}),[''])}
function daytime(){var n=P.now();return ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][n.getDay()]+', '+['January','February','March','April','May','June','July','August','September','October','November','December'][n.getMonth()]+' '+n.getDate()+', '+n.getFullYear()+' '+T.tod(n)+'.'}
T.kermit=function(a){
  var k=kstate(),one=a&&a.length?a.join(' '):null;
  if(k.paused&&!one){k.paused=false;loop();return}
  if(!one)line(VERSION);
  function stop(){k.paused=true;var r=T.program('kermit','sys');if(r.e)T.fork(r)} /* ^C: back to the EXEC, and CONTINUE comes back here */
  function next(){if(one)return;loop()}
  function loop(){P.ask(k.prompt,function(l){
    if(l===null)return;
    if(l===P.INT){stop();return}
    run(l);
  },true)}
  if(one){run(one);return}
  loop();
  function run(l){
    var W=l.trim().split(/\s+/).filter(Boolean),q=/\?$/.test(l.trim());
    if(!W.length)return next();
    if(q){help(W.map(function(w){return w.replace(/\?$/,'')}).filter(Boolean));return next()}
    var c=kw(W[0],KCMDS);
    if(c.bad||c.amb){err(c.amb?'?Ambiguous':'?Does not match switch or keyword');return next()}
    var A=W.slice(1),x=c.k;
    if(x==='exit'||x==='quit'){if(k.log){k.log=null}return}
    if(x==='help'){kHelp(A);return next()}
    if(x==='show'){kShow(A);return next()}
    if(x==='set'){kSet(A);return next()}
    if(x==='statistics'){say(['',' Maximum number of characters in packet:  80 received; 80 sent','',' Interpacket pause in effect: 0 sec','',' Timeouts: '+k.timeouts,' NAKs:\t   '+k.naks,'']);return next()}
    if(x==='echo'){line(A.join(' '));return next()}
    if(x==='define'){if(!A[0]){err('?Null switch or keyword given');return next()}var m=up(A[0]),v=A.slice(1).join(' ');if(v)k.macros[m]=v;else delete k.macros[m];return next()}
    if(x==='local'){var lc=kw(A[0],['cwd','delete','directory','run','space','type']);if(lc.none){err('?Null switch or keyword given');return next()}if(lc.bad||lc.amb){err('?Does not match switch or keyword');return next()}x=lc.k;A=A.slice(1)}
    if(x==='directory'){kDir(A[0]);return next()}
    if(x==='type'){kType(A[0]);return next()}
    if(x==='space'){var d=T.folder(P.st.cwd),used=d?T.entries(d,true).reduce(function(s,e){return s+T.pages(e.node)},0):0;say(['',' Quota: 250, used: '+used+' (pages)']);return next()}
    if(x==='delete'){var r=A[0]&&T.find1(A[0]);if(!r||!r.e){err('?File not found');return next()}if(!T.mine(r.abs)){err('?KERMIT-20: Delete access required');return next()}r.e.node.del=true;line(' '+T.show(r.e)+' [OK]');return next()} /* unverified wording for one deleted */
    if(x==='cwd'){
      if(!A[0]){P.st.cwd=T.S.home;line('[Connected to '+T.dirName(P.st.cwd)+']');return next()}
      var S=T.parse(A[0]),abs=S.dirs[0];
      if(!T.folder(abs)){err('?Does not match directory or user name, or structure not mounted');return next()} /* COMND's (unverified here) */
      if(T.mine(abs)){P.st.cwd=abs;line('[Connected to '+T.dirName(abs)+']');return next()}
      P.ask(' Password: ',function(pw){
        if(pw===null||pw===P.INT){stop();return}
        err('?KERMIT-20: Invalid password at PC 4023');line('[Connected to '+T.dirName(P.st.cwd)+']');next();
      },true,true);
      return;
    }
    if(x==='take'){var t=A[0]&&T.find1(A[0],{ext:'cmd'});if(!t||!t.e){err('?File not found');return next()}P.text(t.e.node).forEach(function(c){P.queue(function(){run1(c)})});return next()}
    if(x==='log'){var lk=kw(A[0]||'',['debugging','packets','session','transactions']);if(lk.none||lk.bad||lk.amb){err(lk.none?'?Null switch or keyword given':'?Does not match switch or keyword');return next()}k.log={k:up(lk.k),f:up(A[1]||lk.k+'.log')};return next()}
    if(x==='close'){var ck=kw(A[0]||'',['debugging','packets','session','transactions']);if(ck.none||ck.bad||ck.amb){err(ck.none?'?Null switch or keyword given':'?Does not match switch or keyword');return next()}
      if(!k.log){err('?KERMIT-20: '+up(ck.k).charAt(0)+ck.k.slice(1)+' log not open');return next()} /* unverified wording */
      var f=k.log.f.indexOf('.')<0?k.log.f+'.LOG':k.log.f,g=T.writeNew(f,[]);k.log=null;if(g)line('['+T.show(g)+' Closed, 0 Byte(s) Written]');return next()}
    if(x==='push'){line('');line(T.EXEC);line(' Type POP to return to Kermit');popWait();return}
    if(x==='run'){if(!A[0]){err('?Null switch or keyword given');return next()}var pr=T.program(A[0],'sys');if(!pr.e){err('?File not found');return next()}stop();T.runFile(pr,A.slice(1));return}
    if(x==='connect'){kConnect();return}
    if(x==='send'){
      if(!A[0]){err('?Null switch or keyword given');return next()} /* COMND's (unverified here) */
      var sf=T.find1(A[0]);if(!sf.e||sf.e.node.type==='d'||sf.e.node.prot){err('?File not found');return next()}
      return transfer('send');
    }
    if(x==='receive')return transfer('receive');
    if(x==='get'){
      if(k.line===null){say(['','?KERMIT-20: Can\'t GET without prior SET LINE']);return next()}
      if(!A[0]){err('?Null switch or keyword given');return next()}
      return transfer('get');
    }
    if(x==='server'){
      if(k.line!==null){err('?KERMIT-20: Can\'t be a server on an assigned line');return next()} /* unverified wording */
      say(['',' Kermit Server running on DEC-20 host.  Please type your escape',' sequence to return to your local machine.  Shut down the server by',' typing the BYE command to KERMIT on your local machine.']);
      return serve();
    }
    if(x==='bye'||x==='finish'||x==='remote')return transfer(x==='bye'?'L':x==='finish'?'F':'remote');
    if(x==='input'||x==='output'||x==='pause'||x==='clear'||x==='transmit'){if(k.line===null&&x!=='pause'){err('?KERMIT-20: No line has been SET')}return next()} /* unverified wording */
    next();
  }
  function run1(c){var save=one;one=c;run(c);one=save}
  function popWait(){P.ask('@',function(l){if(l===null||l===P.INT){stop();return}if(/^\s*pop\s*$/i.test(l))return next();if(l.trim())T.parseLine(l);popWait()},true)}
  function help(W){
    if(!W.length){say([' one of the following:'].concat(KLIST));return}
    var c=kw(W[0],KCMDS);
    if(c.k==='set'&&W.length===1){say([' SET macro, IBM','  or one of the following:'].concat(SETLIST));return}
    if(c.k==='set'){var s=kw(W[1],SETKW);
      if(s.k==='file')return say([' one of the following:',' bytesize   naming','  or DEC-20 file byte size, one of the following:',' 7-bit\t     8-bit\t  auto\t       eight-bit    seven-bit']);
      if(s.k==='speed')return say([' one of the following:',' 110\t1200\t150\t1800\t2000\t2400\t300\t3600\t4800\t600',' 7200\t9600']);
      if(s.k==='block-check')return say([' one of the following:',' 1-character-checksum\t2-character-checksum\t3-character-crc']);
      if(s.k==='retry')return say([' one of the following:',' initial-connection   packets']);
      if(s.k==='send'||s.k==='receive')return say([' one of the following:',' end-of-line\t   packet-length      padchar\t\t padding',' pause\t\t   quote\t      start-of-packet\t timeout']);
      if(s.k==='parity')return say([' one of the following:',' even\tmark\tnone\todd\tspace']);
      if(s.k==='duplex')return say([' one of the following:',' full\thalf']);
      if(s.k==='flow-control')return say([' one of the following:',' none\t   xon/xoff']);
      if(s.k==='line')return say([' TTY line number, octal']);
      return say([' one of the following:',' off\ton']);
    }
    if(c.k==='show')return say([' one of the following:',' all\t       daytime\t      debugging\t     file-info\t    input-info',' line\t       macros\t      packet-info    timing-info    version']);
    if(c.k==='local')return say([' one of the following:',' cwd\t     delete\t  directory    run\t    space\t type']);
    say([' confirm with carriage return']);
  }
  function kHelp(A){
    if(!A[0])return say(T.hlp('kermit').length?[''].concat(T.hlp('kermit'),['']):['']);
    var c=kw(A[0],KCMDS);
    if(!c.k){err('?Does not match switch or keyword');return}
    if(c.k==='set')return say(['','SET parameter [option] [value]','','  Sets how file transfers and terminal connections are done; SHOW tells you',
      '  how they are set now.  The parameters are:','',
      '  BLOCK-CHECK the kind of check on each packet','  DELAY       seconds to wait before sending','  DUPLEX      FULL (the host echoes) or HALF (Kermit echoes)',
      '  ESCAPE      the character that gets you back from CONNECT','  FILE        BYTESIZE and NAMING of files','  FLOW-CONTROL XON/XOFF or NONE','  LINE        the TTY line for CONNECT and transfers',
      '  PARITY      EVEN, ODD, MARK, SPACE or NONE','  PROMPT      what Kermit-20 prompts with','  RETRY       tries before giving up','  SEND, RECEIVE  packet settings','  SPEED       the line\'s baud rate','',
      'Type "help set" and one of these for more.','']);
    say(['',up(c.k),'','  Type "help" alone for a summary of Kermit-20\'s commands.','']);
  }
  function kShow(A){
    var s=A[0]?kw(A[0],SHOWKW):{k:'all'};
    if(s.bad||s.amb){err('?Does not match switch or keyword');return}
    var all=s.k==='all';
    if(all)say([VERSION,daytime()].concat(showLine(k),showFile(k),['Debugging: '+k.debug,''],showPacket(k),showTiming(k),showInput(),showMacros(k)));
    else if(s.k==='version')say(['',VERSION]);
    else if(s.k==='daytime')say(['',daytime(),'']);
    else if(s.k==='debugging')say(['','Debugging: '+k.debug,'']);
    else if(s.k==='file-info')say(showFile(k));
    else if(s.k==='line')say(showLine(k));
    else if(s.k==='packet-info')say(showPacket(k));
    else if(s.k==='timing-info')say(showTiming(k));
    else if(s.k==='input-info')say(showInput());
    else if(s.k==='macros')say(showMacros(k));
  }
  function kSet(A){
    var m=A[0]&&k.macros[up(A[0])];
    if(m){m.split(',').forEach(function(x){kSet(x.trim().split(/\s+/))});return}
    var s=kw(A[0],SETKW);
    if(s.none){err('?Null switch or keyword given');return}
    if(s.bad||s.amb){err('?Does not match switch or keyword');return}
    var v=(A[1]||'').toLowerCase(),n=parseInt(A[1],10);
    function pick(L){var r=kw(v,L);if(r.none){err('?Null switch or keyword given');return null}if(r.bad||r.amb){err('?Does not match switch or keyword');return null}return r.k}
    switch(s.k){
      case 'speed':if(!v){err('?Null switch or keyword given');return}if(SPEEDS.indexOf(v)<0){err('?Does not match switch or keyword');return}k.speed=v;return;
      case 'parity':var p=pick(['even','mark','none','odd','space']);if(!p)return;k.parity=p.charAt(0).toUpperCase()+p.slice(1);
        if(p!=='none')say(['%Will request 8th-bit prefixing.','%If the other KERMIT doesn\'t agree,','%binary files cannot be sent correctly.']);return;
      case 'duplex':var d=pick(['full','half']);if(d)k.duplex=d==='full'?'Full':'Half';return;
      case 'flow-control':var f=pick(['none','xon/xoff']);if(f)k.flow=f==='none'?'None':'XON-XOFF';return;
      case 'handshake':var h=pick(['bell','cr','esc','lf','none','xoff','xon']);if(h)k.hand=h==='none'?'None':up(h);return;
      case 'block-check':var b=pick(['1-character-checksum','2-character-checksum','3-character-crc','1','2','3']);if(b)k.block=+b.charAt(0);return;
      case 'delay':if(isNaN(n)){err('?Invalid decimal number');return}k.delay=n;return; /* COMND's (unverified here) */
      case 'escape':if(isNaN(n)||n<0||n>31){err('?Invalid decimal number');return}k.esc=n;return;
      case 'line':
        if(!A[1]){if(k.line!==null){k.line=null}return}
        if(!/^[0-7]+$/.test(A[1])){err('?Invalid octal number');return}
        if(+A[1]===T.TTY||parseInt(A[1],8)===parseInt(String(T.TTY),8)){k.line=null;return}
        k.line=A[1];
        err('?KERMIT-20: NTINF failed - Line is not active at PC 17205');return; /* a line with nothing on it */
      case 'prompt':k.prompt=A.slice(1).join(' ')||'Kermit-20>';return;
      case 'retry':var r=pick(['initial-connection','packets']);if(!r)return;var rn=parseInt(A[2],10);if(isNaN(rn)){err('?Invalid decimal number');return}if(r==='packets')k.tries=rn;else k.init=rn;return;
      case 'send':case 'receive':var sp=pick(['end-of-line','packet-length','padchar','padding','pause','quote','start-of-packet','timeout']);if(!sp)return;
        if(sp==='timeout'){var tn=parseInt(A[2],10);if(isNaN(tn)){err('?Invalid decimal number');return}if(s.k==='send'){k.stime=tn;k.stimeSet=true}else k.rtime=tn}return;
      case 'file':var fk=kw(v,['bytesize','naming','7-bit','8-bit','auto','eight-bit','seven-bit']);if(fk.none)return;if(fk.bad||fk.amb){err('?Does not match switch or keyword');return}
        if(fk.k==='bytesize'){var bz=(A[2]||'').toLowerCase();k.bytes=/^(8|8-bit|eight-bit)$/.test(bz)?'8':/^(7|7-bit|seven-bit)$/.test(bz)?'7':'"Auto"'}
        else if(fk.k==='naming')k.naming=/^n/i.test(A[2]||'')?'On':'Off';
        else k.bytes=/8|eight/.test(fk.k)?'8':/7|seven/.test(fk.k)?'7':'"Auto"';return;
      case 'debugging':var dg=pick(['log-file','off','on','packets','states']);if(dg)k.debug=dg==='off'?'Off':dg==='log-file'?k.debug:'On';return;
      default:return;
    }
  }
  function kDir(spec){
    var S=T.parse(spec||'*.*.*',{name:'*',ext:'*',gen:'*'}),abs=S.dirs[0],d=T.folder(abs);
    if(!d||d.prot){err('?File not found');return}
    var L=T.gens(T.matches(S,d),S).filter(function(e){return e.node.type!=='d'});
    if(!L.length){err('?File not found');return}
    var out=[T.dirName(abs).replace(/^PS:/,'PS:')+up((S.name||'*')+'.'+(S.ext===null?'*':S.ext)+'.'+(S.gen===null?'*':S.gen)),'Name                Pages Bytes(Size)        Creation Date',''];
    L.forEach(function(e){var b=T.bytesOf(e.node),dd=e.node.date||P.systemDate;out.push((T.show(e)).padEnd(20)+String(T.pages(e.node)).padStart(5)+' '+(b[0]+'('+b[1]+')').padEnd(19)+day4(dd).padStart(11)+' '+T.tod(dd))});
    out.push(' '+L.length+' file'+(L.length===1?'':'s'));
    say(out);
  }
  function kType(spec){
    var r=spec&&T.find1(spec);
    if(!r||!r.e||r.e.node.type==='d'){err('?File not found');return}
    if(r.e.node.prot){err('?KERMIT-20: Read access required');return} /* unverified wording */
    say(['',T.show(r.e),''].concat(r.e.node.bin?[]:P.text(r.e.node),['']));
  }
  function kConnect(){
    if(k.line===null){say(['','?You can\'t CONNECT to your own line.',' Please use the SET LINE n command to select another line.']);return next()}
    say(['[KERMIT-20: Connecting to remote host over TTY'+k.line+':, type <CTRL-'+String.fromCharCode(k.esc+64)+'>C to return.]','?KERMIT-20: Can\'t input from line - JFN is not assigned']);
    (function keys(){ /* what is typed goes out on the line, and nothing comes back */
      var got;
      P.queue(function(){return P.readKey('',true,true).then(function(x){got=x})});
      P.queue(function(){
        if(got==='C-c'){line('');line('[KERMIT-20: Connection Closed]');next();return} /* the escape character, which this terminal sends as CTRL/C */
        keys();
      });
    })();
  }
  function serve(){ /* waiting for a command packet, and a NAK every 30 seconds */
    var g=0;
    (function nak(){
      P.queue(function(){return P.sleep(30000)});
      P.queue(function(){line(packet('N','',g++%64));k.naks++;nak()});
    })();
  }
  function transfer(how){ /* nothing at the other end: each try times out; then Kermit-20 gives up */
    var local=k.line!==null,n=how==='send'||how==='receive'||how==='get'?k.init:k.tries,i=0,ms=(how==='receive'?k.rtime:k.stime)*1000,bar='^A for status report, ^X to cancel file, ^Z to cancel batch.';
    if(local){
      if(how==='send')P.typeLine(bar,'',null,{open:true});
      else if(how==='receive')line(bar);
    }else{
      if(how==='receive'){waitAll();return}
      line(how==='send'?packet('S',sinit()):how==='remote'?packet('G','D'):packet('G',how));
    }
    var marks=local?(how==='send'?'.'.repeat(Math.max(0,n-1))+'%':how==='receive'?'%'.repeat(n):'%'.repeat(Math.max(1,n-1))):'';
    (function tick(){
      P.queue(function(){return P.sleep(i===0&&how==='send'?k.delay*1000:ms)});
      P.queue(function(){
        k.timeouts++;
        if(local&&i<marks.length)P.typeLine(marks.charAt(i),'',null,{open:true});
        if(++i<Math.max(n,marks.length))return tick();
        if(!local)return next();
        line('');
        if(how==='send'||how==='get')err('?KERMIT-20: Send-Init not ACK\'d');
        else if(how==='receive'){err('?KERMIT-20: Can\'t receive Send-Init');line('[discarding]')}
        else err('?KERMIT-20: Can\'t send generic command, max tries exceeded');
        next();
      });
    })();
  }
  function waitAll(){ /* RECEIVE from a terminal: the other Kermit's Send-Init never comes, and Kermit-20 waits */
    (function tick(){P.queue(function(){return P.sleep(k.rtime*1000)});P.queue(function(){k.timeouts++;line(packet('N','',0));tick()})})();
  }
};

});
