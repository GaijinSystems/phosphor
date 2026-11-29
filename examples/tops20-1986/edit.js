/* PHOSPHOR-9 terminal: machine "tops20-1986", DEC's line editor EDIT (SYS:EDIT, run by EDIT, CREATE and PERUSE, and by
   R EDIT): a file of numbered lines in pages, the * prompt, and its commands: I insert, R replace, D delete, P print,
   F find, S substitute, C copy, T transfer, J join, X extend, A alter (with its own commands, each acted on as its key is typed), N renumber, M and K page marks, L list, . move, = and / parameters, ? and H, @ indirect files, ; comments, and
   E, B and G with their variants. Loaded the first time EDIT runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The prompts, messages and layouts are EDIT's, as it runs under TOPS-20 7.1 on KLH10 (the panda distribution); the
   code is new; the help it types is HLP:EDIT.HLP, the distribution's own. */
Phosphor.setup(function(P){
'use strict';
var T=P.tops20,up=T.up,say=T.say;
function lsn(n){return ('0000'+n).slice(-5)}
function line(x,nonum){return nonum?x.t:lsn(x.n)+'\t'+x.t}
var NICE=[100000,50000,20000,10000,5000,2000,1000,500,200,100,50,20,10,5,2,1]; /* the "aesthetic" increments, largest first */

T.edit=function(spec,how,outSpec){
  var ro=how==='peruse',inFile=null,L=[],cur={n:0,p:1},name,outName;
  var V={increment:100,start:100,plines:16,bak:true,decide:false,number:true,isave:0,save:0,window:8};
  var written=false,lastP=null,lastF=null,lastS=null,lastErr='',ins=null,dirty=false;
  function full(abs,nm,ext,gen){return T.dirName(abs)+up(nm+'.'+ext+'.'+gen)}
  function setOut(){
    if(outSpec){var O=T.parse(outSpec,{name:name.nm,ext:name.ext});outName={spec:(outSpec.match(/^(.*?[:>\]])?/)[1]||'')+O.name+'.'+(O.ext===null?name.ext:O.ext),abs:O.dirs[0],nm:O.name,ext:O.ext===null?name.ext:O.ext}}
    else outName=name;
  }
  function read(lines){ /* a file EDIT wrote keeps its numbers (00100<TAB> at the start of each line), and ends with an empty line;
    a form feed alone is a page mark. A file without numbers gets them, and is written again even if nothing else changes. */
    var p=1,n=0;lines=lines.slice();
    if(lines.length&&/^\d{5}\t/.test(lines[0])&&lines[lines.length-1]==='')lines.pop();
    if(lines.some(function(t){return t!=='\f'&&!/^\d{5}\t/.test(t)}))dirty=true;
    lines.forEach(function(t){
      if(t==='\f'){p++;n=0;return}
      var m=t.match(/^(\d{5})\t(.*)$/);
      if(m&&+m[1]>n){n=+m[1];L.push({n:n,t:m[2],p:p});return}
      n+=100;L.push({n:n,t:t,p:p});
    });
  }
  function body(unseq){var o=[],p=1;L.forEach(function(x){while(x.p>p){o.push('\f');p++}o.push(unseq?x.t:lsn(x.n)+'\t'+x.t)});while(pages()>p){o.push('\f');p++}if(!unseq&&o.length)o.push('');return o} /* TYPE shows a blank line after a numbered file (TOPS-20 7.1 under KLH10) */
  var NP=1; /* pages, counting empty ones */
  function pages(){return Math.max(NP,L.reduce(function(m,x){return Math.max(m,x.p)},1))}
  function sort(){L.sort(function(a,b){return a.p-b.p||a.n-b.n})}
  function onPage(p){return L.filter(function(x){return x.p===p})}
  function at(n,p){for(var i=0;i<L.length;i++)if(L[i].p===p&&L[i].n===n)return L[i];return null}
  function after(n,p){for(var i=0;i<L.length;i++)if(L[i].p===p&&L[i].n>n)return L[i];return null}
  function before(n,p){for(var i=L.length-1;i>=0;i--)if(L[i].p===p&&L[i].n<n)return L[i];return null}

  /* ---------- errors: on a line of their own; a command ended by RETURN leaves a blank line first ---------- */
  var ESCD=false;
  function oops(m){lastErr=m;say(ESCD?[m]:['',m]);if(INDIR)say(['COMMAND # '+String(INDN).padStart(5,'0')]);P.status(1)} /* in an indirect file, the command's number in it follows (TOPS-20 6.1 under KLH10) */

  /* ---------- positions and ranges: line[/page], line a number, ^ . or *, with + or - n; range pos:pos or pos!n ---------- */
  function Scan(s){this.s=s;this.i=0}
  Scan.prototype.peek=function(){return this.s.charAt(this.i)};
  Scan.prototype.eat=function(c){if(this.s.charAt(this.i)===c){this.i++;return true}return false};
  Scan.prototype.num=function(){var m=this.s.slice(this.i).match(/^\d+/);if(!m)return null;this.i+=m[0].length;return +m[0]};
  Scan.prototype.rest=function(){return this.s.slice(this.i)};
  Scan.prototype.end=function(){return this.i>=this.s.length};
  function pos(sc,dflt){ /* {n,p,kind} or null for nothing there; throws 'bad' */
    var n=null,p=null,c=sc.peek(),k='n',pg=cur.p;
    if(/\d/.test(c)){n=sc.num()}
    else if(c==='.'){sc.i++;n=cur.n;k='.'}
    else if(c==='^'){sc.i++;k='^'}
    else if(c==='*'){sc.i++;k='*'}
    var off=0;
    while(n!==null||k!=='n'){var s=sc.peek();if(s==='+'||s==='-'){sc.i++;var m=sc.num();if(m===null)throw 'bad';off+=s==='+'?m:-m}else break}
    if(sc.eat('/')){
      var q=sc.peek();
      if(/\d/.test(q))p=sc.num();else if(q==='.'){sc.i++;p=cur.p}else if(q==='^'){sc.i++;p=1}else if(q==='*'){sc.i++;p=pages()}else throw 'bad';
      var s2=sc.peek();if(s2==='+'||s2==='-'){sc.i++;var m2=sc.num();if(m2===null)throw 'bad';p+=s2==='+'?m2:-m2}
    }
    if(n===null&&k==='n'&&p===null)return dflt||null;
    pg=p===null?cur.p:p;
    var onp=onPage(pg);
    if(n===null&&k==='n'){return {n:0,p:pg,kind:'page'}}
    if(k==='^')n=onp.length?onp[0].n:0;
    if(k==='*')n=onp.length?onp[onp.length-1].n:0;
    if(off){ /* + and - count lines, not numbers */
      var i=onp.findIndex(function(x){return x.n>=n});
      if(i<0)i=onp.length;
      if(off>0&&onp[i]&&onp[i].n===n)i+=off;else if(off>0)i+=off-1;else i+=off;
      if(i<0||i>=onp.length)return {n:-1,p:pg,kind:'gone'};
      n=onp[i].n;
    }
    return {n:n,p:pg,kind:k};
  }
  function range(sc,dflt){ /* {a,b} positions, or a list from !n */
    var a=pos(sc,null);
    if(!a)return dflt?dflt():null;
    if(a.kind==='page'){var o=onPage(a.p);if(sc.eat(':')){var b0=pos(sc,null);if(!b0)throw 'bad';return {a:{n:0,p:a.p},b:b0.kind==='page'?{n:1e9,p:b0.p}:b0}}return {a:{n:0,p:a.p},b:{n:1e9,p:a.p},page:true,empty:!o.length}}
    if(sc.eat(':')){var b=pos(sc,null);if(!b)throw 'bad';if(b.kind==='page')b={n:1e9,p:b.p};return {a:a,b:b}}
    if(sc.eat('!')){var k=sc.num();if(k===null)throw 'bad';var from=L.filter(function(x){return x.p>a.p||x.p===a.p&&x.n>=a.n}).slice(0,k);return {list:from,a:a}}
    return {a:a,b:a};
  }
  function lines(R){ /* the lines a range takes in */
    if(!R)return [];
    if(R.list)return R.list;
    return L.filter(function(x){return (x.p>R.a.p||x.p===R.a.p&&x.n>=R.a.n)&&(x.p<R.b.p||x.p===R.b.p&&x.n<=R.b.n)});
  }
  function opts(sc){var o={};while(sc.eat(',')){var w=up(sc.rest()).match(/^[A-Z]+/);if(!w)throw 'bad';sc.i+=w[0].length;o[w[0]]=true}return o}

  /* ---------- insertion: numbered prompts until ESCAPE; it stops where the next number would reach the next line ---------- */
  function insert(n,inc,p,then,repl){
    P.ask(lsn(n)+'\t',function(l){
      if(l===P.INT)return finish(then);
      if(l===null||/\u001a/.test(l)){cur={n:n,p:p};return finish(then)}
      var esc=/\u001b/.test(l)||/\$$/.test(l)&&!/\$\$$/.test(l),t=l.replace(/\u001b.*$/,'').replace(/\$$/,'');
      if(esc&&t===''){ins={n:n,p:p,inc:inc};finish(then);return}
      if(at(n,p)){oops('%Illegal replacement');return finish(then)}
      L.push({n:n,t:t,p:p});sort();cur={n:n,p:p};dirty=true;ins={n:n,p:p,inc:inc};
      if(esc){finish(then);return}
      var nx=n+inc,nxt=after(n,p);
      if(nx>99999||nxt&&nx>=nxt.n){finish(then);return} /* the next number is taken: back to the * prompt */
      insert(nx,inc,p,then,repl);
    },true,false,{esc:'$'});
    function finish(f){if(repl)repl();f()}
  }
  function niceInc(base,k,next,want){ /* the increment that fits k lines after base before next */
    if(!next||base+k*want<=next.n)return want;
    for(var i=0;i<NICE.length;i++)if(base+k*NICE[i]<=next.n)return NICE[i];
    return 0;
  }

  /* ---------- the command loop ---------- */
  function star(){
    P.ask('*',function(l){
      if(l===null)return star();
      if(l===P.INT)return; /* CTRL/C: back to the EXEC, the file as it was */
      ESCD=/\u001b$/.test(l);
      var raw=l.replace(/\u001b$/,'\u001b');
      try{if(command(raw)===false)return}catch(e){if(e==='bad'){oops('%Illegal command')}else throw e}
      if(!pending)star();
    },true,false,{esc:'$'});
  }
  var pending=false; /* a command that reads more itself goes back to * when done */
  function later(f){pending=true;return function(){pending=false;f&&f();star()}}
  function command(c){
    var t=c.replace(/^\s+/,''),u=up(t);
    if(t==='\u001b'||t==='$'){ /* ESCAPE alone: P.-1 */
      var b=before(cur.n,cur.p);if(!b){oops('%No such line(s)');return}
      cur={n:b.n,p:b.p};say([line(b)]);return;
    }
    if(!t.trim())return;
    var ch=u.charAt(0),sc=new Scan(t.slice(1));
    if(ch!=='P'&&ch!=='=')lastP=null; /* P<CR> goes on after a P, else starts at . */
    switch(ch){
      case ';':return;
      case 'P':return cmdP(sc);
      case 'I':return cmdI(sc);
      case 'R':return cmdR(sc);
      case 'D':return cmdD(sc);
      case 'F':return cmdF(t.slice(1));
      case 'S':return cmdS(t.slice(1));
      case 'C':return cmdCT(sc,false);
      case 'T':return cmdCT(sc,true);
      case 'J':return cmdJ(sc);
      case 'X':return cmdX(sc);
      case 'A':return cmdA(sc);
      case 'N':return cmdN(t.slice(1));
      case 'M':return cmdM(sc);
      case 'K':return cmdK(sc);
      case 'L':return cmdL(sc);
      case '.':{var q=pos(sc,null);if(!q||!sc.end())throw 'bad';cur={n:q.n,p:q.p};return}
      case '=':return give(up(t.slice(1)).trim());
      case '/':return set(up(t.slice(1)).trim());
      case '?':say([' Commands are:','?','<LF>','<ESC>','Alter - A','Backup - B, BI, BJ, BN, BU','Copy - C','Delete - D','End - E, EI, EJ, EN, EU, EK, EQ','Find - F','Give - =',
        'Comment - ;','Go - G, GI, GJ, GN, GU','Help - H','Indirect - @','Insert - I','Join - J','Kill - K','List - L','Mark - M','Move - .','Number - N','Print - P','Replace - R',
        'Set - /','Substitute - S','Transfer - T','eXtend - X']);return;
      case 'H':if(t.trim().length>1)throw 'bad';var h=T.hlp('edit');if(!h.length){oops('%No help file');return}say(h);return;
      case '@':return indirect(t.slice(1).trim());
      case 'E':case 'B':case 'G':return end(ch,u.slice(1).trim());
    }
    throw 'bad';
  }
  function need(){if(ro){oops('%Illegal command');return false}return true} /* D under PERUSE (TOPS-20 7.1 under KLH10) */

  function cmdP(sc){
    var o,R;
    if(sc.end()||sc.peek()===','){ /* P<CR>: the next PLINES lines, from . or after the last P */
      o=opts(sc);
      var from=lastP?L.filter(function(x){return x.p>lastP.p||x.p===lastP.p&&x.n>lastP.n}):L.filter(function(x){return x.p>cur.p||x.p===cur.p&&x.n>=cur.n});
      R={list:from.slice(0,V.plines)};
    }else{R=range(sc);o=opts(sc);if(!sc.end())throw 'bad'}
    var X=lines(R);
    if(R.page&&!R.list){say(['Page '+R.a.p]);if(!X.length)return}
    if(!X.length){oops('%No such line(s)');lastP=null;return}
    var pg=X[0].p,out=[];
    X.forEach(function(x){if(x.p!==pg){out.push('','Page '+x.p);pg=x.p}out.push(line(x,o.S||o.N||!V.number))});
    say(out);
    var e=X[X.length-1];cur={n:e.n,p:e.p};lastP={n:e.n,p:e.p};
  }
  function cmdD(sc){
    if(!need())return;
    if(sc.end()){oops('%No such line(s)');return}
    var R=range(sc);if(!sc.end())throw 'bad';
    var X=lines(R);if(!X.length){oops('%No such line(s)');return}
    deleted(X);
  }
  function deleted(X){
    L=L.filter(function(x){return X.indexOf(x)<0});dirty=true;
    var a=X[0];cur={n:a.n,p:a.p};
    say([gone(X)]);
  }
  function gone(X){var a=X[0],b=X[X.length-1];return X.length+' Lines ('+lsn(a.n)+'/'+a.p+(X.length>1?':'+lsn(b.n)+(b.p!==a.p?'/'+b.p:''):'')+') deleted'} /* 2 Lines (00200/1:00300) deleted */
  function cmdI(sc){
    if(!need())return;
    var p,inc=V.increment,n,cnt=0;
    if(sc.end()){ /* I<CR>: where the last insertion or replacement left off */
      if(ins){p=ins.p;n=at(ins.n,ins.p)?ins.n+ins.inc:ins.n;inc=ins.inc}else{var e=onPage(cur.p);p=cur.p;n=e.length?e[e.length-1].n+inc:V.start}
    }else{
      var q;
      if(sc.eat('^')){q={n:0,p:cur.p,kind:'^'};if(sc.eat('/')){var pp=sc.num();if(pp===null)throw 'bad';q.p=pp}if(q.p>pages()){oops('%No such page');return} /* I^/100000 (TOPS-20 6.1 under KLH10) */
        var f=onPage(q.p)[0];n=f?Math.floor(f.n/2):V.start;p=q.p;if(!n){oops('%Illegal replacement');return}}
      else{
        q=pos(sc,null);if(!q)throw 'bad';
        if(q.kind==='page'){if(q.p===pages()+1)NP=q.p;else if(q.p>pages()){oops('%No such page');return} /* I/n: a page mark at the end of page n-1 */
          var lp=onPage(q.p);p=q.p;n=lp.length?lp[lp.length-1].n+V.increment:V.start;}
        else{if(q.p>pages()){oops('%No such page');return}p=q.p;n=q.n;} /* I100/100000 (TOPS-20 6.1 under KLH10) */
      }
      if(sc.eat(','))inc=sc.num()||inc;
      else if(sc.eat('!')){cnt=sc.num();if(!cnt)throw 'bad'}
      if(!sc.end())throw 'bad';
      if(q.kind!=='page'&&at(n,p)){ /* after a line that is there */
        var nx=after(n,p);
        if(cnt){var k=niceInc(n,cnt+1,nx,inc);inc=k||1}
        else if(nx&&n+inc>=nx.n){var k2=niceInc(n,2,nx,inc);if(!k2){oops('%Wrap around');return}inc=k2} /* I100 before 200: 00150, no message (TOPS-20 7.1 under KLH10) */
        n+=inc;
      }
    }
    if(n>99999){oops('%Wrap around');return}
    insert(n,inc,p,later());
  }
  function cmdR(sc){
    if(!need())return;
    var R=sc.end()?{a:cur,b:cur}:range(sc),inc=V.increment;
    if(sc.eat(','))inc=sc.num()||inc;
    if(!sc.end())throw 'bad';
    var X=lines(R);if(!X.length){oops('%No such line(s)');return}
    var a=X[0];L=L.filter(function(x){return X.indexOf(x)<0});dirty=true;
    insert(a.n,inc,a.p,later(),function(){say([gone(X)])});
  }
  /* F and S: the strings end at ESCAPE, and the command at RETURN; a RETURN in a string starts another line of it, F* and S* asking for
     the next. After an ESCAPE the line goes on where it is. The whole of it is read again from the start with each piece added */
  function strings(first,k,kind,then){
    (function more(all,ret){ /* ret: the last read ended at RETURN, which ends the command whatever came before it */
      var parts=[],s=all,e=s.indexOf('\u001b'),esc=/\u001b$/.test(all);
      if(e<0){var d=s.search(/\$/);if(d>=0)e=d}
      while(e>=0&&parts.length<k-1){parts.push(s.slice(0,e));s=s.slice(e+1);e=s.indexOf('\u001b');if(e<0)e=s.search(/\$/)}
      if(parts.length>=k-1&&(!esc||ret)){then(parts,s);return}
      var buf=all+(esc&&!ret||/\$$/.test(all)?'':'\n');
      if(buf.split('\n').length>6){oops('%Too many strings');pending=false;star();return}
      pending=true;
      if(esc&&!ret){P.joinLast();P.typeLine('',null,null,{open:true})} /* the next piece is read on in the same line */
      P.ask(esc&&!ret?'':kind+'*',function(l){if(l===null||l===P.INT){pending=false;star();return}more(buf+l,!/\u001b$/.test(l))},true,false,{esc:'$'});
    })(first,!/\u001b$/.test(first));
  }
  function cmdF(t){
    strings(t,2,'F',function(parts,rest){
      var str=parts[0];
      if(str===''&&lastF)str=lastF.s;
      var sc=new Scan(rest.replace(/\s+$/,'')),o,R;
      try{R=range(sc,function(){return null});o=opts(sc);if(!sc.end()||o.L||o.D)throw 'bad'}catch(e){oops('%Illegal command');return go()} /* FA$^:*,L: %Illegal command (TOPS-20 7.1 under KLH10) */
      lastF={s:str};
      var X=R?lines(R):L.filter(function(x){return x.p>cur.p||x.p===cur.p&&x.n>cur.n});
      if(R&&!X.length){oops('%No such line(s)');return go()}
      var hit=null;
      for(var i=0;i<X.length;i++)if(has(X[i].t,str,o.E)){hit=X[i];break}
      if(!hit){oops('%Search fails');return go()}
      cur={n:hit.n,p:hit.p};
      if(o.A)return alter(hit,go);
      if(!o.L)say([line(hit)]);
      go();
    });
    function go(){if(pending){pending=false;star()}}
  }
  function has(t,s,exact){s=s.replace(/\n/g,'');return exact?t.indexOf(s)>=0:up(t).indexOf(up(s))>=0}
  function cmdS(t){
    strings(t,3,'S',function(parts,rest){
      if(!need())return go();
      var a=parts[0],b=parts[1];
      if(a===''&&lastS){a=lastS.a;if(b==='')b=lastS.b}
      var sc=new Scan(rest.replace(/\s+$/,'')),o,R;
      try{R=range(sc,function(){return {a:cur,b:cur}});o=opts(sc);if(!sc.end())throw 'bad'}catch(e){oops('%Illegal command');return go()}
      lastS={a:a,b:b};
      var X=lines(R),out=[],n=0;
      if(!X.length){oops('%No such line(s)');return go()}
      var re=new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),o.E?'g':'gi');
      X.forEach(function(x){if(a&&re.test(x.t)){re.lastIndex=0;x.t=x.t.replace(re,function(){return b});n++;cur={n:x.n,p:x.p};if(!o.L)out.push(line(x))}re.lastIndex=0});
      if(!n){oops('%Search fails');return go()}
      dirty=true;say(out);go();
    });
    function go(){if(pending){pending=false;star()}}
  }
  function cmdCT(sc,move){
    if(!need())return;
    var d=pos(sc,null);if(!d||!sc.eat(','))throw 'bad';
    if(sc.peek()==='=')throw 'bad'; /* C from another file is not here */
    var R=range(sc);if(!sc.end())throw 'bad';
    var X=lines(R);if(!X.length){oops('%No such line(s)');return}
    if(d.p>pages()){oops('%No such page');return} /* as I gives it */
    if(move&&X.some(function(x){return x.p===d.p&&x.n===d.n})){oops('%Illegal command');return}
    var there=!!at(d.n,d.p),k=X.length+(there?1:0),base=d.n,nx=after(d.n,d.p);
    if(move)nx=L.filter(function(x){return X.indexOf(x)<0&&x.p===d.p&&x.n>d.n})[0]||null;
    var inc=niceInc(base,k,nx,V.increment);
    if(!inc){oops('%Wrap around');return}
    if(inc!==V.increment)say(['INC1='+lsn(inc)]);
    if(move)L=L.filter(function(x){return X.indexOf(x)<0});
    var n=there?base+inc:base;
    X.forEach(function(x){L.push({n:n,t:x.t,p:d.p});n+=inc});
    sort();dirty=true;cur={n:n-inc,p:d.p};
  }
  function cmdJ(sc){
    if(!need())return;
    var q=sc.end()?cur:pos(sc,null);if(!q||!sc.end())throw 'bad';
    var a=at(q.n,q.p),b=a&&after(a.n,a.p);
    if(!a||!b){oops('%No such line(s)');return}
    a.t+=b.t;L=L.filter(function(x){return x!==b});cur={n:a.n,p:a.p};dirty=true;
  }
  function cmdX(sc){ /* X: ALTER at the end of each line, inserting: ESCAPE ends the insertion, RETURN the line */
    if(!need())return;
    if(INDIR&&sc.end())throw 'bad'; /* X alone in an indirect file (TOPS-20 6.1 under KLH10) */
    var R=sc.end()?{a:cur,b:cur}:range(sc),o=opts(sc);if(!sc.end())throw 'bad';
    var X=lines(R);if(!X.length){oops('%No such line(s)');return}
    var go=later(),i=0;
    (function next(){if(i>=X.length)return go();var x=X[i++];cur={n:x.n,p:x.p};alter(x,next,true)})();
  }
  function cmdN(t){ /* N[A][P] [increment][,range][,start] */
    if(!need())return;
    var u=up(t),add=false;
    if(u.charAt(0)==='A'){add=true;t=t.slice(1)}else if(u.charAt(0)==='P'){t=t.slice(1)}
    var sc=new Scan(t),inc=sc.num()||V.increment,R=null,start=null;
    if(sc.eat(',')){R=range(sc);if(sc.eat(','))start=sc.num()}
    if(!sc.end())throw 'bad';
    var X=R?lines(R):L.slice();
    if(!X.length){oops('%No such line(s)');return}
    if(add){
      var bad=X.some(function(x){var nx=after(x.n,x.p);return x.n+inc>99999||nx&&X.indexOf(nx)<0&&nx.n<=x.n+inc});
      if(bad){oops('%Wrap around');return}
      X.forEach(function(x){x.n+=inc});
    }else{
      var pg=null,n=0,prev=null;
      for(var i=0;i<X.length;i++){var x=X[i];if(x.p!==pg){pg=x.p;var b0=before(x.n,x.p);n=start!==null?start:(R&&b0&&X.indexOf(b0)<0?b0.n+inc:inc)}else n+=inc;
        var nx=after(x.n,x.p);if(n>99999||nx&&X.indexOf(nx)<0&&n>=nx.n){oops('%Wrap around');return}x.nn=n}
      X.forEach(function(x){x.n=x.nn;delete x.nn});
    }
    sort();dirty=true;
    var e=X[X.length-1];cur={n:e.n,p:e.p};
  }
  function cmdM(sc){ /* a page mark before the line: the rest of the page becomes a new page */
    if(!need())return;
    var q=pos(sc,null);if(!q||!sc.end())throw 'bad';
    var a=at(q.n,q.p);if(!a){oops('%No such line(s)');return}
    L.forEach(function(x){if(x.p>q.p)x.p++;else if(x.p===q.p&&x.n>=q.n)x.p++});
    if(NP>q.p)NP++;dirty=true;cur={n:a.n,p:a.p};
  }
  function cmdK(sc){ /* K/n: the mark at the start of page n goes, the page joining the one before */
    if(!need())return;
    if(!sc.eat('/'))throw 'bad';
    var p=sc.num();if(p===null||!sc.end())throw 'bad';
    if(p<2||p>pages()){oops('%No such page');return}
    var prev=onPage(p-1),last=prev.length?prev[prev.length-1].n:0,mine=onPage(p);
    if(mine.length&&mine[0].n<=last){oops('%Order');return} /* unverified wording */
    L.forEach(function(x){if(x.p>=p)x.p--});if(NP>1)NP--;dirty=true;
    if(cur.p>=p)cur.p--;
  }
  function cmdL(sc){ /* to the line printer: nothing on the terminal */
    var R=sc.end()?{a:{n:0,p:1},b:{n:1e9,p:pages()}}:range(sc);if(!sc.end())throw 'bad';
    if(!lines(R).length){oops('%No such line(s)');return}
  }
  /* ---------- A: alter. Each key is a command as it is typed; RETURN ends them (finishing the line), as do E and Q ---------- */
  function cmdA(sc){
    if(!need())return;
    var R=sc.end()?{a:cur,b:cur}:range(sc);if(!sc.end())throw 'bad';
    var X=lines(R);if(!X.length){oops('%No such line(s)');return}
    var go=later(),i=0;
    (function next(){if(i>=X.length)return go();var x=X[i++];cur={n:x.n,p:x.p};alter(x,next)})();
  }
  function alter(x,done,ext){ /* each key is an alter command as it is typed (no RETURN needed): what the pointer passes over is typed,
    what is deleted is typed between backslashes; n before a command repeats it, -n goes backwards. X starts at the end, inserting */
    var orig=x.t,t=x.t,ptr=0,num='',mode=null,want=0,arg=null,inDel=false,ended=false;
    function put(s){if(s)P.say(Object.assign([s],{open:true}))}
    function del(s){if(!s)return;put((inDel?'':'\\')+s);inDel=true}
    function plainOut(s){if(inDel){put('\\');inDel=false}put(s)}
    function n1(){var v=num===''?1:num==='-'?-1:+num;num='';return v}
    function start(){put(lsn(x.n)+'\t');ptr=0}
    function finish(rest){if(rest)plainOut(t.slice(ptr));else if(inDel)put('\\');P.say(['']);if(t!==orig)dirty=true;x.t=t;ended=true;done()}
    function bell(){P.click&&P.click(1,880)}
    function move(n){var a=Math.max(0,Math.min(t.length,ptr+n));if(a>ptr)plainOut(t.slice(ptr,a));else if(a<ptr)del(t.slice(a,ptr).split('').reverse().join(''));ptr=a}
    function cut(a,b){del(t.slice(a,b));t=t.slice(0,a)+t.slice(b);ptr=a}
    function key(k){
      if(k==='C-c'){x.t=orig;if(inDel)put('\\');P.say(['']);ended=true;return done()}
      if(mode==='ins'){ /* I, R and X: text goes in up to ESCAPE (RETURN finishes the line) */
        if(k==='Escape'){mode=null;return}
        if(k==='Enter'){mode=null;return finish(true)}
        if(k==='Backspace'||k==='Delete'){if(want>0){want--;ptr--;del(t.charAt(ptr));t=t.slice(0,ptr)+t.slice(ptr+1)}else bell();return}
        if(k.length!==1)return bell();
        plainOut(k);t=t.slice(0,ptr)+k+t.slice(ptr);ptr++;want++;return;
      }
      if(mode==='chg'){ /* nC: the next n characters typed take the place of those there */
        if(k.length!==1)return bell();
        plainOut(k);t=t.slice(0,ptr)+k+t.slice(ptr+1);ptr++;if(--want<=0)mode=null;return;
      }
      if(mode==='F'||mode==='K'){ /* nF<ch>, nK<ch>: to the nth next (or -nth previous) <ch> */
        var cm=mode;mode=null;if(k.length!==1)return bell();
        var j=ptr,found=-1;
        for(var z=0;z<Math.abs(want);z++){found=want>0?t.indexOf(k,j+1):t.lastIndexOf(k,j-1);if(found<0)break;j=found}
        if(found<0)return bell();
        if(cm==='F')move(found-ptr);else if(found>ptr)cut(ptr,found);else cut(found,ptr);
        return;
      }
      if(/^[0-9]$/.test(k)||k==='-'&&num===''){num+=k;return}
      var n=n1(),c=k.length===1?up(k):k;
      if(c===' ')return move(n);
      if(c==='Backspace'||c==='Delete')return move(-Math.abs(n));
      if(c==='Tab')return n<0?(plainOut(''),P.say(['']),start()):move(t.length-ptr);
      if(c==='D')return n<0?cut(Math.max(0,ptr+n),ptr):cut(ptr,Math.min(t.length,ptr+n));
      if(c==='C'){mode='chg';want=Math.abs(n);return}
      if(c==='F'||c==='K'){mode=c;want=n;return}
      if(c==='I'){mode='ins';want=0;return}
      if(c==='R'){cut(ptr,Math.min(t.length,ptr+Math.abs(n)));mode='ins';want=0;return}
      if(c==='X'){var w=t.slice(ptr).match(/^\s*\S*/)[0];cut(ptr,ptr+w.length);mode='ins';want=0;return}
      if(c==='W'){var a=ptr;for(var y=0;y<n;y++){var m=t.slice(a).match(/^\S*\s*/);a+=m&&m[0].length?m[0].length:1;if(a>t.length){a=t.length;break}}return move(a-ptr)}
      if(c==='L'){plainOut(t.slice(ptr));P.say(['']);return start()}
      if(c==='P'){var at=ptr;plainOut(t.slice(ptr));P.say(['']);start();plainOut(t.slice(0,at));ptr=at;return}
      if(c==='Enter')return finish(true);
      if(c==='E')return finish(false);
      if(c==='Q'){t=orig;return finish(false)}
      if(c==='J'){var restT=t.slice(ptr);t=t.slice(0,ptr);var nl=after(x.n,x.p);if(nl)nl.t=restT+nl.t;else L.push({n:x.n+V.increment,t:restT,p:x.p});sort();return finish(false)}
      if(c==='C-u'){t=orig;if(inDel){put('\\');inDel=false}P.say(['']);return start()}
      if(c==='?'){if(inDel){put('\\');inDel=false}P.say(['','Alter commands are: C, D, E, I, J, K, L, P, Q, R, F, W, ','X, space, <CR>, Rubout, Backspace, Tab, and CTRL/U.','']);start();plainOut(t.slice(0,ptr));return}
      bell(); /* not an alter command: the bell */
    }
    start();
    if(ext){plainOut(t);ptr=t.length;mode='ins';want=0}
    (function next(){
      var k;
      P.queue(function(){return P.readKey('',true,true,{all:true}).then(function(v){k=v})});
      P.queue(function(){key(k);if(!ended)next()});
    })();
  }
  /* ---------- = gives a parameter, / sets one ---------- */
  var SETTABLE=['BAK','BIG','CASE','DECIDE','ERROR','INCREMENT','INSERT','ISAVE','LOCATION','NAME','OPTION','PLINES','RUN','SAVE','SEQUENCE','START','STEP','STRING','WINDOW'];
  function give(w){
    if(w==='?'){say(SETTABLE);return}
    if(w==='.'){say([lsn(cur.n)+'/'+cur.p]);return}
    var k=T.kwOf(w,SETTABLE.concat(['PLINES']));
    if(!k){oops('%Illegal command');return}
    var v={BAK:V.bak?'BAK':'NOBAK',BIG:String(pages()),CASE:'C64 M33 UPPER',DECIDE:V.decide?'DECIDE':'NODECIDE',ERROR:lastErr,INCREMENT:lsn(V.increment)+'\t',
      INSERT:ins?lsn(ins.n)+'/'+ins.p:lsn(V.start)+'/1',ISAVE:String(V.isave),LOCATION:(L.length?lsn(L[0].n):lsn(0))+'/1',NAME:full(outName.abs,outName.nm,outName.ext,T.nextGenOf(T.parse(outName.spec))-(outName===name&&!dirty?0:0)),
      OPTION:'',PLINES:String(V.plines),RUN:'LOAD-class',SAVE:String(V.save),SEQUENCE:'SEQUENCE',START:lsn(V.start),STEP:lsn(V.increment),
      STRING:null,WINDOW:String(V.window)}[k];
    if(k==='STRING'){say(['\tFind:',lastF?lastF.s:'','\tSubstitute:',lastS?lastS.b:'','\tFor:',lastS?lastS.a:'','\tLine-contents:','1:','2:','3:']);return} /* =STRING's layout (TOPS-20 7.1 under KLH10) */
    say([v]);
  }
  function set(w){
    var m=w.match(/^([A-Z0-9]+)(?::(\S*))?$/);if(!m)throw 'bad';
    var K=['BAK','DECIDE','INCREMENT','ISAVE','NOBAK','NODECIDE','NONUMBER','NUMBER','PLINES','SAVE','START','STEP','WINDOW','EXPERT','NOVICE','UPPER','LOWER','C64','C128','M33','M37','OLD','RONLY','READONLY','R','UNSEQUENCE','SEPARATORS','NONSEPARATORS'],
      k=T.kwOf(m[1],K),v=m[2]!==undefined?+m[2]:null;
    if(!k){oops('%Illegal command');return}
    if(/^(INCREMENT|STEP)$/.test(k)){if(!v)throw 'bad';V.increment=v;return}
    if(/^(PLINES|START|ISAVE|SAVE|WINDOW)$/.test(k)){if(v===null||isNaN(v))throw 'bad';V[k.toLowerCase()]=v;return}
    if(k==='BAK'||k==='NOBAK'){V.bak=k==='BAK';return}
    if(k==='DECIDE'||k==='NODECIDE'){V.decide=k==='DECIDE';return}
    if(k==='NUMBER'||k==='NONUMBER'){V.number=k==='NUMBER';return}
    if(/^(RONLY|READONLY|R)$/.test(k)){ro=true;return}
  }
  /* ---------- @file: EDIT commands from a file, as if typed ---------- */
  var INDIR=false,INDN=0; /* a command from an indirect file is running, and its number: an @ in it is an illegal command (TOPS-20 6.1 under KLH10) */
  function lineFeed(){var x=after(cur.n,cur.p);if(!x){oops('%No such line(s)');return}cur={n:x.n,p:x.p};say([line(x)])} /* LF: the next line (TOPS-20 6.1 under KLH10) */
  function indirect(f){
    if(INDIR)throw 'bad';
    var r=T.find1(f,{ext:''});if(!r.e||r.e.node.prot||r.e.node.type==='d'){oops('?File not found');return} /* @X (TOPS-20 6.1 under KLH10) */
    var C=P.text(r.e.node).map(function(s){return s.replace(/^\d{5}\t/,'')}),n=0;
    pending=true;
    (function next(){
      if(!C.length){pending=false;say(['%End of Indirect file.']);star();return} /* then * again (TOPS-20 6.1 under KLH10) */
      var c=C.shift().replace(/\$/g,'\u001b'),r; /* the commands are not shown, only what they do (TOPS-20 6.1 under KLH10) */
      pending=false;
      INDIR=true;
      try{
        if(!c.trim())INDN=++n;
        /* the file is read a character at a time: a character that starts no command (QQ, ZZZZ, @, Q Q) is an illegal
           command of its own, and the next one starts the next command; a command whose rest is bad (PQ, K.CMD) is
           skipped to the end of its line, and the line feed left there is a command too, the next line shown
           (TOPS-20 6.1 under KLH10) */
        for(;;){c=c.replace(/^[ \t]+/,'');if(!c||/^[A-NPRSTX.=\/;?\u001b]/i.test(c))break;INDN=++n;oops('%Illegal command');c=c.slice(1)}
        if(c){INDN=++n;try{r=command(c)}catch(e){if(e!=='bad')throw e;oops('%Illegal command');if(c.slice(1).trim()){INDN=++n;lineFeed()}}}
      }finally{INDIR=false}
      if(r===false){pending=false;return} /* E or EQ: the editor is done */
      if(pending&&C.length===0)return; /* the last command reads more, and gives the * itself */
      pending=true;P.queue(next);
    })();
  }
  /* ---------- E, B and G: write the file (a new generation; EU without the numbers); EQ quits; B stays; G goes on to the
     EXEC's last LOAD-class command ---------- */
  function end(ch,w){
    var v=w.charAt(0)||'';
    if(w.length>1||v&&!/^[QNUIJK]$/.test(v))throw 'bad'; /* EX: %Illegal command */
    if(ch!=='E'&&(v==='Q'||v==='K'))throw 'bad';
    if(v==='Q')return false;
    if(ro){if(ch==='E')return false;oops('%Illegal command');return}
    if(v==='J'){if(L.length){L.shift();dirty=true}v='I'}
    if(v==='I'){var f=L.filter(function(x){return x.p===1})[0];L.push({n:f?Math.max(1,Math.floor(f.n/2)):V.start,t:';'+up(outName.nm+'.'+outName.ext)+' '+T.dt(P.now()),p:1});sort();dirty=true} /* the identifying line: its form unverified */
    if(!dirty&&outName===name&&v!=='U'&&ch!=='G'){say(['','[No changes.]']);if(ch==='B')return;return go()} /* E or EN with nothing changed (TOPS-20 7.1 under KLH10); EU and G write it all the same */
    var bak=V.bak&&v!=='N'&&inFile&&outName===name&&!inFile.node.del&&inFile.dir.kids[inFile.key]===inFile.node;
    var got=T.writeNew(outName.spec,body(v==='U'));
    if(!got)return ch==='B'?undefined:false;
    if(bak)backup();
    dirty=false;written=true;
    var d=T.folder(outName.abs),k=got.name+'.'+got.ext+'.'+got.gen;
    inFile=outName===name&&d&&d.kids[k]?{dir:d,key:k,node:d.kids[k],abs:outName.abs,nm:got.name,ext:got.ext,gen:got.gen}:inFile;
    say(['','['+full(outName.abs,got.name,got.ext,got.gen)+']']);
    if(ch==='B')return;
    return go();
    function go(){
      if(ch==='G')P.queue(function(){say(['']);T.parseLine(T.lastLoad||'EXECUTE')}); /* G: the EXEC's last LOAD-class command */
      return false;
    }
  }
  /* the file edited becomes NAME.Qxx, its type's last two letters after a Q, in place of the one before (T1.TXT.3 => T1.QXT.3) */
  function backup(){
    var f=inFile,q='q'+(f.ext+'xx').slice(1,3);if(f.ext.length===1)q='q'+f.ext+'x';if(!f.ext)q='qxx';
    Object.keys(f.dir.kids).forEach(function(k){var m=k.match(/^(.*)\.(\d+)$/);if(m&&m[1]===f.nm+'.'+q&&T.P.mayAlter(f.dir.kids[k]))delete f.dir.kids[k]});
    if(!T.mine(f.abs)||!P.mayAlter(f.node))return;
    var nk=f.nm+'.'+q+'.'+f.gen;
    delete f.dir.kids[f.key];f.node.name=nk;f.dir.kids[nk]=f.node;
  }
  var r,pre,TS;
  /* ---------- opening the file ---------- */
  function start(){
  r=T.find1(spec,{ext:''});
  if(!r.e&&T.parse(spec).ext===null){var any=T.find1(spec+'.*');if(any.e)r=any}
  if(r.e&&(r.e.node.prot||r.e.node.type==='d')){T.err('?Read access required - "'+T.dirName(r.abs)+T.show(r.e)+'"');return}
  pre=(spec.match(/^(.*?[:>\]])?/)[1]||'');
  if(how!=='create'&&r.e){
    read(P.text(r.e.node));
    name={spec:pre+r.e.name+'.'+r.e.ext,abs:r.abs,nm:r.e.name,ext:r.e.ext};
    say([(ro?'Read: ':'Edit: ')+full(r.abs,r.e.name,r.e.ext,r.e.gen)]); /* PERUSE: Read: (TOPS-20 7.1 under KLH10) */
    inFile={dir:r.dir,key:r.e.key,node:r.e.node,abs:r.abs,nm:r.e.name,ext:r.e.ext,gen:r.e.gen};
    cur={n:L.length?L[0].n:0,p:1};
    setOut();
    return star();
  }
  if(ro){T.err('?Invalid input filespec - File not found');return}
  TS=T.parse(spec);
  if(!TS.name){T.err('?Invalid output filespec - Null filename is not allowed');return}
  name={spec:pre+TS.name+'.'+(TS.ext||''),abs:TS.dirs[0],nm:TS.name,ext:TS.ext||''};
  setOut();
  if(how!=='create')say(['','%File not found, Creating New file']); /* EDIT NOSUCH.TXT */
  say(['Input: '+full(outName.abs,outName.nm,outName.ext,T.nextGenOf(T.parse(outName.spec)))]);
  dirty=true;
  insert(V.start,V.increment,1,star);

  }
  start();
};
});
