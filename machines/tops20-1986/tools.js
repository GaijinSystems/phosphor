/* PHOSPHOR-9 terminal: machine "tops20-1986", the utilities in SYS: that do real work here: FILCOM, which compares two
   files; DUMPER, which saves files to the scratch tape on MTA0: and restores them; and SYSDPY's display of the jobs.
   Loaded the first time one of them runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The prompts, messages and layouts are those of the programs on TOPS-20 7.1 under KLH10 (the Panda distribution):
   FILCOM V22A(117), DUMPER and SYSDPY; the code is new. */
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
      var L=[' '+T.DAY3[n.getDay()]+' '+T.dt(n)+'  Up '+T.hms(Date.now()-T.booted()+(3*24+4)*36e5+17*6e4)+'   Load av 1.42 1.17 1.05','',' Job Line Program  User']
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

});
