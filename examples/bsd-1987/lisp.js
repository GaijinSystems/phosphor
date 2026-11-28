/* PHOSPHOR-9 terminal: machine "bsd-1987", Franz Lisp (lisp, liszt, lxref) and fp, loaded the first time one runs (later.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   lisp is Franz Lisp, Opus 38.92, as 4.3BSD installs it from ucb/lisp: an interpreter of its own, with the kernel's data types
   (fixnums of 32 bits, exact bignums, flonums printed with its "%.16g", symbols with property lists, strings, lists, hunks and
   ports), its reader (franz/io.c: numbers, |...| and \ escapes, strings, the super-brackets [ ], ' and the read macros ` , ,@
   ; and # that charmac.l adds), its printer, its evaluator (franz/eval.c: dynamic binding, lambda, nlambda, lexpr and macro,
   a symbol's value used as its function, the argument stack whose overflow is NAMESTACK OVERFLOW) and the C functions of
   franz/sysat.c with their own error texts (franz/lam*.c, fex*.c, error.c). What 4.3BSD's lisp has from its Lisp library
   (/usr/lib/lisp: common0.l to common3.l, macros.l, charmac.l, toplevel.l, pp.l) behaves as that code does: the top level with
   its "-> " prompt, error breaks at <1>:, <2>: ..., (reset), ^D and "Goodbye"; defun, defmacro, backquote, let, push and pop,
   error and errset, load of a .l file, pp's layout, arrays (array.l), format (format.l) and loop (loop.l, with its autoload
   messages). liszt compiles a .l file into the .o that load then loads, with its
   messages (liszt/*.l), and lxref writes its cross reference (liszt/lxref.l). fp is Berkeley FP v4.2 (ucb/fp), which runs in
   Franz Lisp: its scanner, parser and ) commands as fp's own Lisp code has them, its functional forms and primitives
   (codeGen.l, primFp.l), bottom as ?, its pretty printer (fpPP.l) and its messages.
   Franz Lisp and FP are the University of California's, and the texts and logic taken from them are under its licence:

   Copyright (c) 1980, 1981, 1982, 1983 The Regents of the University of California. All rights reserved.

   Redistribution and use in source and binary forms, with or without modification, are permitted provided that the
   following conditions are met:
   1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following
      disclaimer.
   2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following
      disclaimer in the documentation and/or other materials provided with the distribution.
   3. All advertising materials mentioning features or use of this software must display the following acknowledgement:
      This product includes software developed by the University of California, Berkeley and its contributors.
   4. Neither the name of the University nor the names of its contributors may be used to endorse or promote products
      derived from this software without specific prior written permission.

   THIS SOFTWARE IS PROVIDED BY THE REGENTS AND CONTRIBUTORS ``AS IS'' AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT
   NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT
   SHALL THE REGENTS OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
   DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR
   BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
   (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY
   OF SUCH DAMAGE. */
(function(P){
'use strict';
function cmd(name,path,run){P.command({names:[name],path:path,noHelpFlag:true,run:run})}
function open(t){return Object.assign([t],{open:true})} /* text with no newline after it: a prompt */

/* ---------- the terminal: what the program writes, a line at a time, and what it reads ----------
   A program here is a generator: it yields {read:true} for a line from the keyboard (or the pipe or file given with <), and
   {tick:true} now and then so that the browser breathes and a ^C can reach it */
var RUN=null; /* the program running now, for ^C */
P.onInterrupt=(function(was){return function(trap){
  if(RUN&&!RUN.done){RUN.onInt();return ''}
  return was?was(trap):null;
}})(P.onInterrupt);
function Tty(){this.pend='';this.col=0}
Tty.prototype.put=function(s){ /* text as it is written: whole lines go to the glass, the rest waits for more */
  if(!s)return;
  var L=(this.pend+s).split('\n');
  this.pend=L.pop();
  if(L.length)P.say(L);
  var k=s.lastIndexOf('\n');this.col=k<0?this.col+s.length:s.length-k-1;
};
Tty.prototype.flush=function(){if(this.pend){P.say(open(this.pend));this.pend=''}};
function drive(gen,tty,onInt,done){ /* run the program in slices; a read takes a line from the pipe, or the keyboard; onInt: told of a ^C */
  var S=P.stdin(),job={done:false,onInt:onInt},inp;
  RUN=job;
  function end(){job.done=true;if(RUN===job)RUN=null;tty.flush();if(done)done()}
  function step(){
    var t=Date.now(),r,n=0;
    for(;;){
      try{r=gen.next(inp)}catch(e){if(e&&e.exitLisp!==undefined){P.status(e.exitLisp);end();return}console.error(e);end();return}
      inp=undefined;
      if(r.done){end();return}
      var v=r.value;
      if(v.read){
        if(S){var l=S.length?S.shift():null;inp=l;continue}
        var pr=tty.pend;tty.pend='';tty.col=0;
        P.queue(function(){return P.readLine(pr,true).then(function(x){inp=x===P.INT?{intr:true}:x===null?null:String(x)})},true);
        P.queue(step,true); /* queued now, in this step, so that the command goes on until the program ends */
        return;
      }
      if(Date.now()-t>30||++n>40)break; /* the browser breathes: every 30 ms, or every 40 of the program's ticks if its clock stands still */
    }
    tty.flush();
    P.queue(function(){return new Promise(function(res){setTimeout(res,4)})},true); /* browsers wait 4 ms between nested timers anyway */
    P.queue(step,true);
  }
  P.queue(step,true);
}

/* =====================================================================================================================
   Franz Lisp: the data
   ===================================================================================================================== */
var UNB={unbound:true};
function Sym(n){this.n=n;this.v=UNB;this.fn=null;this.pl=null}
var OB=Object.create(null);
function intern(n){return OB[n]||(OB[n]=new Sym(n))}
function Cons(a,d){this.car=a;this.cdr=d}
function Flo(f){this.f=f}
function Hunk(v){this.v=v}
function LArr(v){this.v=v}
function Port(o){Object.assign(this,o)}
var ADDR=0x5967F;
function Bin(name,f,o){this.name=name;this.f=f;this.nl=!!(o&&o.nl);this.gen=!!(o&&o.gen);this.mac=!!(o&&o.mac);this.addr=(ADDR+=0x9A)}
function LErr(msg,args,cont,valret){this.msg=msg;this.args=args||[];this.cont=!!cont;this.valret=valret===undefined?null:valret}
function Throw(tag,val){this.tag=tag;this.val=val}
function GoEx(tag){this.tag=tag}
function RetEx(val){this.val=val}
function BrkEx(lev,val){this.lev=lev;this.val=val} /* a throw to break-catch or top-level-catch: back to break level lev (0: the top level) */
function ErrsetEx(e){this.e=e}
var S=function(n){return intern(n)};
var T=S('t');T.v=T;
var Q={quote:S('quote'),lambda:S('lambda'),nlambda:S('nlambda'),lexpr:S('lexpr'),macro:S('macro'),function:S('function'),
  optional:S('&optional'),rest:S('&rest'),aux:S('&aux'),body:S('&body'),cons:S('cons'),list:S('list'),append:S('append'),
  nconc:S('nconc'),ret:S('return'),retbrk:S('retbrk'),progn:S('progn'),setq:S('setq'),cond:S('cond'),def:S('def'),
  bqc:new Sym('g00001'),bqa:new Sym('g00002'),bqd:new Sym('g00003'),eof:new Sym('Q00000'),
  prog:S('prog'),go:S('go'),declare:S('declare'),dma:S('defmacroarg'),car:S('car'),cdr:S('cdr'),reset:S('reset')};
function cons(a,d){return new Cons(a,d)}
function list(){var r=null;for(var i=arguments.length-1;i>=0;i--)r=new Cons(arguments[i],r);return r}
function fromArr(A,tail){var r=tail===undefined?null:tail;for(var i=A.length-1;i>=0;i--)r=new Cons(A[i],r);return r}
function toArr(l){var A=[];while(l instanceof Cons){A.push(l.car);l=l.cdr}return A}
function len(l){var n=0;while(l instanceof Cons){n++;l=l.cdr}return n}
function truth(b){return b?T:null}
function isNum(x){return typeof x==='number'||typeof x==='bigint'||x instanceof Flo}
function isInt(x){return typeof x==='number'||typeof x==='bigint'}
function cdr(x){if(x===null)return null;if(x instanceof Cons)return x.cdr;if(x instanceof Hunk)return x.v[1];throw new LErr("Bad arg to cdr",[x])}
function memq(x,l){while(l instanceof Cons){if(l.car===x)return l;l=l.cdr}return null}

/* ---------- numbers: a fixnum is 32 bits. plus, times and the rest go on into bignums; + - * / take fixnums only and
   wrap as the VAX's 32-bit arithmetic does (franz/lam4.c) ---------- */
function norm(b){if(typeof b==='bigint'&&b>=-2147483648n&&b<=2147483647n)return Number(b);return b}
function big(x){return typeof x==='bigint'?x:BigInt(x)}
function fl(x){return x instanceof Flo?x.f:Number(x)}
function iadd(a,b){if(typeof a==='number'&&typeof b==='number'){var r=a+b;if(r>=-2147483648&&r<=2147483647)return r}return norm(big(a)+big(b))}
function isub(a,b){if(typeof a==='number'&&typeof b==='number'){var r=a-b;if(r>=-2147483648&&r<=2147483647)return r}return norm(big(a)-big(b))}
function imul(a,b){if(typeof a==='number'&&typeof b==='number'){var r=a*b;if(r>=-2147483648&&r<=2147483647)return r}return norm(big(a)*big(b))}
function cmpn(a,b){
  if(typeof a==='number'&&typeof b==='number')return a<b?-1:a>b?1:0;
  if(a instanceof Flo||b instanceof Flo){var x=fl(a),y=fl(b);return x<y?-1:x>y?1:0}
  var p=big(a),q=big(b);return p<q?-1:p>q?1:0;
}
function gadd(a,b){if(a instanceof Flo||b instanceof Flo)return new Flo(fl(a)+fl(b));return iadd(a,b)}
function gsub(a,b){if(a instanceof Flo||b instanceof Flo)return new Flo(fl(a)-fl(b));return isub(a,b)}
function gmul(a,b){if(a instanceof Flo||b instanceof Flo)return new Flo(fl(a)*fl(b));return imul(a,b)}
function gquo(a,b){
  if(a instanceof Flo||b instanceof Flo)return new Flo(fl(a)/fl(b));
  if(b===0||b===0n)throw new LErr('Integer divide by zero ',[]);
  if(typeof a==='number'&&typeof b==='number')return norm(BigInt(Math.trunc(a/b)));
  return norm(big(a)/big(b));
}
function zerop(x){return x===0||x===0n||(x instanceof Flo&&x.f===0)}
function minusp(x){return x instanceof Flo?x.f<0:x<0}
function g16(v){ /* C's %.16g, franz's float-format */
  if(v!==v)return 'NaN';if(!isFinite(v))return v<0?'-Infinity':'Infinity';
  if(v===0)return (1/v<0?'-':'')+'0';
  var e=v.toExponential(15),m=e.split('e'),x=+m[1];
  if(x<-4||x>=16){var mm=m[0].replace(/\.?0+$/,'');return mm+'e'+(x<0?'-':'+')+(Math.abs(x)<10?'0':'')+Math.abs(x)}
  var s=v.toFixed(Math.max(0,15-x));if(s.indexOf('.')>=0)s=s.replace(/\.?0+$/,'');return s;
}
function fltStr(f){var s=g16(f);return /[.eEaN]/.test(s)?s:s+'.0'} /* lfltpr: a dot where %g gave none */

/* ---------- the printer (franz/io.c, printr) ---------- */
var SEPC=' \t\n\r\f\v\x1b',ALWAYS='()[]\'"|\\`,;#'+SEPC;
function symClean(n){ /* can read take the name back as it is, or does it need |...| */
  if(n==='')return false;
  var c=n.charAt(0);
  if(c==='.'&&n.length===1)return false;
  var i=(c==='-'||c==='+')?1:0;
  if(/[0-9]/.test(n.charAt(i)))return false;
  for(var k=0;k<n.length;k++){var d=n.charAt(k);if(ALWAYS.indexOf(d)>=0||d<' '||d==='\x7f')return false}
  return true;
}
var PRN=0,PRD=0; /* the elements one print has gone through so far, and how deep in it prin is */
function prin(x,esc){ /* esc: print, which quotes what read would need quoted; else patom and princ */
  if(PRD===0)PRN=0;
  PRD++;try{return prin0(x,esc)}finally{PRD--}
}
function prin0(x,esc){ /* a list of lists that come round again (or share their parts thousands of times over) is cut short, as one list of 100000 is */
  if(x===null)return 'nil';
  if(x instanceof Sym){
    if(!esc||symClean(x.n))return x.n;
    return '|'+x.n.replace(/[|\\]/g,'\\$&')+'|';
  }
  if(typeof x==='string')return esc?'"'+x.replace(/["\\]/g,'\\$&')+'"':x;
  if(typeof x==='number')return String(x);
  if(typeof x==='bigint')return x.toString();
  if(x instanceof Flo)return fltStr(x.f);
  if(x instanceof Cons){
    if(x.car===Q.quote&&x.cdr instanceof Cons&&x.cdr.cdr===null)return "'"+prin(x.cdr.car,esc);
    var s='(',first=true,guard=0;
    while(x instanceof Cons){
      if(!first)s+=' ';first=false;
      s+=prin(x.car,esc);x=x.cdr;
      if(++guard>100000||++PRN>1e6){s+=' ...';x=null;break}
    }
    if(x!==null)s+=' . '+prin(x,esc);
    return s+')';
  }
  if(x instanceof Hunk)return '{'+x.v.map(function(y){return ++PRN>1e6?'...':prin(y,esc)}).join(' ')+'}';
  if(x instanceof Port)return x.name?'%'+x.name:'%$unopenedport';
  if(x instanceof Bin)return '#'+x.addr.toString(16).toUpperCase()+'-'+(x.mac?'macro':x.nl?'nlambda':'lambda');
  if(x instanceof LArr)return 'array['+x.v.length+']';
  if(x===UNB)return '<UNBOUND>';
  return String(x);
}

/* =====================================================================================================================
   the reader (franz/io.c: readr, Iratom, getnum; charmac.l for ` , and #)
   ===================================================================================================================== */
function* getc(port){ /* a character, or null at the end */
  for(;;){
    if(port.pos<port.buf.length)return port.buf.charAt(port.pos++);
    if(!port.tty||port.eofNow){port.eofNow=false;return null}
    var l=yield {read:true};
    if(l&&l.intr){L.pendInt=true;port.buf='';port.pos=0;continue} /* a ^C at a read: the line goes, and the break comes at the next eval */
    if(l===null)return null;
    port.buf=l+'\n';port.pos=0;
  }
}
function* peekc(port){var c=yield* getc(port);if(c!==null)port.pos--;return c}
function unget(port){port.pos--}
function isSep(c){return SEPC.indexOf(c)>=0}
function isBreak(c){return c===null||'()[]\'";`,'.indexOf(c)>=0||isSep(c)} /* what ends an atom (SEPMASK) */
function* rdTok(port){ /* Iratom: a token: {t:'(' ')' '[' ']' "'" '.' '`' ',' ',@' ',.' '#' 'eof'} or {t:'a',v:atom} */
  for(;;){
    var c=yield* getc(port);
    if(c===null)return {t:'eof'};
    if(isSep(c))continue;
    if(c===';'){do{c=yield* getc(port)}while(c!==null&&c!=='\n');if(c===null)return {t:'eof'};continue}
    if('()[]\'`#'.indexOf(c)>=0)return {t:c};
    if(c===','){var d=yield* peekc(port);if(d==='@'||d==='.'){yield* getc(port);return {t:','+d}}return {t:','}}
    if(c==='.'){var e=yield* peekc(port);if(!/[0-9]/.test(e||'')&&isBreak(e))return {t:'.'}}
    if(c==='"'){
      var s='';
      for(;;){var d2=yield* getc(port);if(d2===null)throw new LErr('EOF encountered while reading atom',[]);if(d2==='"')break;if(d2==='\\'){d2=yield* getc(port);if(d2===null)throw new LErr('EOF encountered while reading atom',[])}s+=d2}
      return {t:'a',v:s};
    }
    unget(port);
    return {t:'a',v:yield* atomRest(port)};
  }
}
function* atomRest(port){ /* an atom: a number if it looks like one (getnum), else a symbol; escaped characters make it a symbol */
  var s='',esc=false;
  for(;;){
    var c=yield* getc(port);
    if(c===null)break;
    if(c==='\\'){c=yield* getc(port);if(c===null)break;s+=c;esc=true;continue}
    if(c==='|'){for(;;){var d=yield* getc(port);if(d===null)throw new LErr('EOF encountered while reading atom',[]);if(d==='|')break;if(d==='\\')d=yield* getc(port);s+=d}esc=true;continue}
    if(isBreak(c)){unget(port);break}
    s+=c;
  }
  if(esc)return intern(s);
  return atomOf(s);
}
function atomOf(s){
  var m;
  if(/^[+-]?[0-9]+\.?$/.test(s))return norm(BigInt(s.replace(/\.$/,'').replace(/^\+/,'')));
  if((m=/^[+-]?([0-9]*\.[0-9]+|[0-9]+\.?)([eEdD][+-]?[0-9]*)?$/.exec(s))&&(m[2]||/\./.test(m[1])))
    return new Flo(parseFloat(s.replace(/[dDE]/,'e').replace(/e[+-]?$/,'')));
  if(s==='nil')return null;
  return intern(s);
}
function* read(port){ /* readr: an s-expression, or Q.eof at the end of the file */
  BRK.v=false;
  var t=yield* rdTok(port);
  return yield* rdx(port,t);
}
function* rdx(port,t){
  switch(t.t){
  case 'eof':return Q.eof;
  case 'a':return t.v;
  case "'":return list(Q.quote,yield* readNE(port));
  case '`':{BQ++;var y;try{y=yield* readNE(port)}finally{BQ--}return bquotify(y)}
  case ',':case ',@':case ',.':{
    if(BQ<=0)throw new LErr('comma not inside a backquote. ',[]);
    BQ--;var z;try{z=yield* readNE(port)}finally{BQ++}
    return cons(t.t===','?Q.bqc:t.t===',@'?Q.bqa:Q.bqd,z);
  }
  case '#':return yield* sharp(port);
  case ')':case ']':throw new LErr('read: read a right paren when expecting an s-expression',[]);
  case '.':throw new LErr('read: read a period when expecting an s-expression',[]);
  case '(':case '[':return yield* rdList(port,t.t==='[');
  }
  return null;
}
function* readNE(port){var x=yield* read2(port);if(x===Q.eof)throw new LErr('Premature end of file after ',[null]);return x}
function* read2(port){var t=yield* rdTok(port);return yield* rdx(port,t)}
var BRK={v:false},BQ=0; /* BRK: a ] was read, which closes every list back to its [ */
function* rdList(port,bkt){
  var A=[],tail=null;
  for(;;){
    var t=yield* rdTok(port);
    if(t.t===')'||t.t===']'){if(t.t===']'&&!bkt)BRK.v=true;break}
    if(t.t==='eof')throw new LErr('Premature end of file after ',[fromArr(A)]);
    if(t.t==='.'){
      if(!A.length)A.push(null);
      tail=yield* readNE(port);
      if(BRK.v){if(bkt)BRK.v=false;break}
      var u=yield* rdTok(port);
      if(u.t===']'&&!bkt)BRK.v=true;
      if(u.t!==')'&&u.t!==']')throw new LErr('Bad reader construction: (<something> . <something> not followed by )',[fromArr(A,tail)],true);
      break;
    }
    if(t.t==='#'){var v=yield* sharpSplice(port);A.push.apply(A,toArr(v))}
    else A.push(yield* rdx(port,t));
    if(BRK.v){if(bkt)BRK.v=false;break}
  }
  return fromArr(A,tail);
}
function bquotify(x){ /* charmac.l: back=quotify */
  if(!(x instanceof Cons))return list(Q.quote,x);
  if(x.car===Q.bqc)return x.cdr;
  if(!(x.car instanceof Cons)||!(x.car.car===Q.bqa||x.car.car===Q.bqd)){
    var a=bquotify(x.car),d=bquotify(x.cdr),ad=!(d instanceof Cons),dqp=!ad&&d.car===Q.quote;
    if(dqp&&a instanceof Cons&&a.car===Q.quote)return list(Q.quote,cons(a.cdr.car,d.cdr.car));
    if(dqp&&d.cdr.car===null)return list(Q.list,a);
    if(!ad&&d.car===Q.list)return cons(Q.list,cons(a,d.cdr));
    return list(Q.cons,a,d);
  }
  if(x.car.car===Q.bqa)return list(Q.append,x.car.cdr,bquotify(x.cdr));
  return list(Q.nconc,x.car.cdr,bquotify(x.cdr));
}
var CHARNAMES={space:32,newline:10,nl:10,tab:9,return:13,cr:13,lf:10,eof:4,escape:27,esc:27,rubout:127,del:127,bell:7,backspace:8,bs:8,page:12,ff:12,null:0,altmode:27,linefeed:10};
function* sharpSplice(port){ /* charmac.l's # macros: a list of what it gives (it splices), nil for nothing */
  var c=yield* getc(port);
  switch(c){
  case '/':return list((yield* getc(port)).charCodeAt(0));
  case '^':return list((yield* getc(port)).charCodeAt(0)&31);
  case "'":return list(list(Q.function,yield* readNE(port)));
  case ',':case '.':{var f=yield* readNE(port);return list(yield* ev(f))}
  case '\\':{var n=yield* readNE(port),k=n instanceof Sym?(n.n.length===1?n.n.charCodeAt(0):CHARNAMES[n.n]):undefined;if(k===undefined)throw new LErr('Illegal character name in #\\ ',[n]);return list(k)}
  case '+':case '-':{var ft=yield* readNE(port),on=feature(ft);if(on!==(c==='+'))yield* readNE(port);return null}
  case 'o':case 'O':{var o=yield* readNE(port);return list(typeof o==='number'?parseInt(String(o),8):o)}
  case 'x':case 'X':{var h='';for(;;){var d=yield* getc(port);if(d!==null&&/[0-9a-fA-F]/.test(d)||(!h&&(d==='+'||d==='-')))h+=d;else{if(d!==null)unget(port);break}}return list(parseInt(h,16)|0)}
  case 't':case 'T':return list(T);
  }
  throw new LErr('Unknown character after #: '+(c===null?'':c)+' ',[]);
}
function* sharp(port){
  for(;;){var v=yield* sharpSplice(port);if(v instanceof Cons)return v.car;var t=yield* rdTok(port);if(t.t!=='#')return yield* rdx(port,t)}
}
function feature(f){
  if(f instanceof Sym)return !!memq(f,S('features').v===UNB?null:S('features').v)||['franz','Franz','vax','unix'].indexOf(f.n)>=0;
  if(f instanceof Cons){
    if(f.car===S('not'))return !feature(f.cdr instanceof Cons?f.cdr.car:null);
    if(f.car===S('and'))return toArr(f.cdr).every(feature);
    if(f.car===S('or'))return toArr(f.cdr).some(feature);
  }
  return false;
}
function strPort(text,name){return new Port({buf:text,pos:0,name:name||null,inp:true})}

/* =====================================================================================================================
   the evaluator (franz/eval.c). Variables are bound dynamically and shallowly: a symbol's value cell holds the newest
   binding and the old one is put back when the lambda returns. NP counts the argument stack as eval and its callers fill
   it (the form, each argument, a lambda's definition, a lexpr's count), so that a recursion too deep for its 3072 places
   overflows where the real one did; each overflow lets it grow by 25 (error.c, namerr)
   ===================================================================================================================== */
var NP=0,NPLIM=3072-6*25,NPMAX=3072,TICK=0;
var ESET=0,BRKLEV=0,PROGS=[],CATCHES=[],LEX=[]; /* errsets, break level, the progs and catches now running, lexpr args */
var L={tty:null,ttyport:null,isatty:true,pendInt:false}; /* the session */
function* nsOver(){ /* the argument stack is full: an error, and room for 25 more; past its end, a reset */
  NPLIM=NP+25;
  if(NPLIM>NPMAX){out("Unrecoverable Namestack Overflow, (reset) is forced\n");NPLIM=NPMAX-4*25;throw new BrkEx(0,Q.reset)}
  yield* signal(new LErr("NAMESTACK OVERFLOW",[]));
}
function* ev(x){
  if(++TICK>3000){TICK=0;yield {tick:true}}
  if(L.pendInt){L.pendInt=false;yield* lispInterrupt()}
  if(x instanceof Sym){var v=x.v;if(v===UNB)return yield* signal(new LErr('Unbound Variable:',[x],true));return v}
  if(!(x instanceof Cons))return x;
  var np0=NP,fr0=FR.length;FR.push(x);
  if(++DEPTH>MAXDEPTH){DEPTH--;FR.length=fr0;return yield* signal(new LErr('NAMESTACK OVERFLOW',[]))} /* what the browser's own stack can hold */
  try{
    if(++NP>=NPLIM)yield* nsOver();
    var f=x.car;
    for(;;){
      var d=f;
      if(f instanceof Sym){d=f.fn;if(d===null&&f.v!==UNB&&f.v!==null){d=f.v;if(d instanceof Sym)d=d.fn}}
      if(d instanceof Bin){
        if(d.nl){
          if(++NP>=NPLIM)yield* nsOver();
          if(d===COND){ /* cond, the commonest, here and not in a frame of its own */
            for(var l=x.cdr;l instanceof Cons;l=l.cdr){
              var c=l.car;if(!(c instanceof Cons))break;
              var cv=yield* ev(c.car);
              if(cv!==null){for(var cb=c.cdr;cb instanceof Cons;cb=cb.cdr)cv=yield* ev(cb.car);return cv}
            }
            return null;
          }
          try{return yield* d.f(x.cdr,x)}catch(e){if(e instanceof LErr)return yield* signal(e);throw e}
        }
        if(d.mac){if(++NP>=NPLIM)yield* nsOver();var ex=yield* callBin(d,x,x);return yield* ev(ex)}
        var A=[];
        for(var a=x.cdr;a instanceof Cons;a=a.cdr){var vv=yield* ev(a.car);if(++NP>=NPLIM)yield* nsOver();A.push(vv)}
        try{return d.gen?yield* d.f(A,x):d.f(A,x)}catch(e){if(e instanceof LErr)return yield* signal(e);throw e}
      }
      if(d instanceof LArr){ /* an array as a function: a cell, or a store into one (array.l arrac-*) */
        var AA=[];for(var aa=x.cdr;aa instanceof Cons;aa=aa.cdr)AA.push(yield* ev(aa.car));
        try{return arrCall(d,AA)}catch(e){if(e instanceof LErr)return yield* signal(e);throw e}
      }
      if(d instanceof Cons){
        var k=d.car;
        if(k===Q.lambda||k===Q.lexpr){
          if(++NP>=NPLIM)yield* nsOver();var B=[];
          for(var b=x.cdr;b instanceof Cons;b=b.cdr){var w=yield* ev(b.car);if(++NP>=NPLIM)yield* nsOver();B.push(w)}
          if(k===Q.lexpr)if(++NP>=NPLIM)yield* nsOver();
          var ps=k===Q.lambda&&d.cdr instanceof Cons?simpleParams(d.cdr.car):null;
          if(ps&&ps.length===B.length){ /* the plain lambda, bound and run here and not in a frame of its own */
            var sv=[];for(var pi=0;pi<ps.length;pi++)if(ps[pi]!==null){sv.push(ps[pi],ps[pi].v);ps[pi].v=B[pi]}
            try{var lr=null;for(var lb=d.cdr.cdr;lb instanceof Cons;lb=lb.cdr)lr=yield* ev(lb.car);return lr}
            finally{unbind(sv)}
          }
          return yield* runLambda(d,B);
        }
        if(k===Q.nlambda){if(++NP>=NPLIM)yield* nsOver();if(++NP>=NPLIM)yield* nsOver();return yield* runLambda(d,[x.cdr])}
        if(k===Q.macro){if(++NP>=NPLIM)yield* nsOver();if(++NP>=NPLIM)yield* nsOver();var e2=yield* runLambda(d,[x]);return yield* ev(e2)}
      }
      f=yield* signal(new LErr('eval: Undefined function ',[x.car],true));
    }
  }catch(e){
    /* the browser's own stack is full: unwind a little way, so that there is room for the break, and call it what it is in Franz */
    if(e instanceof RangeError)throw new Deep(40);
    if(e instanceof Deep){if(--e.n>0)throw e;NP=np0;FR.length=fr0;return yield* signal(new LErr('NAMESTACK OVERFLOW',[]))}
    throw e;
  }finally{NP=np0;FR.length=fr0;DEPTH--}
}
function Deep(n){this.n=n}
var FR=[],DEPTH=0,MAXDEPTH=1500,COND=null; /* the forms being evaluated, and the compiled functions running, for showstack and baktrace */
function* evTop(x){ /* eval called from compiled code: an atom shows on the stack too */
  if(x instanceof Cons)return yield* ev(x);
  var n=FR.length;FR.push(x);try{return yield* ev(x)}finally{FR.length=n}
}
function* callBin(d,A,form){ /* a C function: what it throws is an error at this point */
  try{return d.gen?yield* d.f(A,form):d.f(A,form)}
  catch(e){if(e instanceof LErr)return yield* signal(e);if(e instanceof RangeError)return yield* signal(new LErr('NAMESTACK OVERFLOW',[]));throw e}
}
function* runLambda(d,A){ /* bind the formal names and run the body (rebind); lexpr: the count, and (arg n) sees A */
  var k=d.car,params=d.cdr instanceof Cons?d.cdr.car:null,body=d.cdr instanceof Cons?d.cdr.cdr:null,saved=[],lexed=false;
  try{
    if(k===Q.lexpr){
      LEX.push(A);lexed=true;
      if(params instanceof Cons)bind1(params.car,A.length,saved);
    }else{
      var i=0,mode=0,p=params;
      for(;p instanceof Cons;p=p.cdr){
        var s=p.car;
        if(s===Q.optional){mode=1;continue}
        if(s===Q.rest||s===Q.body){mode=2;continue}
        if(s===Q.aux){mode=3;continue}
        if(mode===0){
          if(s===null){i++;continue}
          if(i>=A.length){var e=yield* signal(new LErr('Too few actual parameters',[]));void e;i++;continue}
          bind1(s,A[i++],saved);
        }else if(mode===1){
          var nm=s instanceof Cons?s.car:s,dv=null,sp=s instanceof Cons&&s.cdr instanceof Cons&&s.cdr.cdr instanceof Cons?s.cdr.cdr.car:null;
          if(i<A.length){bind1(nm,A[i++],saved);if(sp)bind1(sp,T,saved)}
          else{if(s instanceof Cons&&s.cdr instanceof Cons)dv=yield* ev(s.cdr.car);bind1(nm,dv,saved);if(sp)bind1(sp,null,saved)}
        }else if(mode===2){bind1(s,fromArr(A.slice(i)),saved);i=A.length}
        else{var nm2=s instanceof Cons?s.car:s,v2=s instanceof Cons&&s.cdr instanceof Cons?yield* ev(s.cdr.car):null;bind1(nm2,v2,saved)}
      }
      if(i<A.length&&mode!==2)yield* signal(new LErr('Too many actual parameters',[]));
    }
    var r=null;
    for(var b=body;b instanceof Cons;b=b.cdr)r=yield* ev(b.car);
    return r;
  }finally{unbind(saved);if(lexed)LEX.pop()}
}
function bind1(s,v,saved){
  if(!(s instanceof Sym))return;
  saved.push(s,s.v);s.v=v;
}
function unbind(saved){for(var i=saved.length-2;i>=0;i-=2)saved[i].v=saved[i+1];T.v=T}
function* applyFn(fn,A,who){ /* funcall and apply: fn a symbol (its function), a lambda expression or compiled code */
  for(;;){
    var d=fn;
    if(fn instanceof Sym)d=fn.fn;
    if(d instanceof Bin){
      if(d.nl)return yield* callBin(d,A.length===1&&(A[0]===null||A[0] instanceof Cons)?A[0]:fromArr(A),cons(fn,fromArr(A)));
      if(d.mac){var ex=yield* callBin(d,cons(fn,fromArr(A)));return yield* ev(ex)}
      return yield* callBin(d,A,null);
    }
    if(d instanceof LArr)return arrCall(d,A);
    if(d instanceof Cons){
      var k=d.car,np0=NP;
      try{
        NP+=A.length+1;if(NP>=NPLIM)yield* nsOver();
        if(k===Q.lambda||k===Q.lexpr)return yield* runLambda(d,A);
        if(k===Q.nlambda)return yield* runLambda(d,[A.length===1?A[0]:fromArr(A)]);
        if(k===Q.macro){var e2=yield* runLambda(d,[cons(fn,fromArr(A))]);return yield* ev(e2)}
      }finally{NP=np0}
    }
    fn=yield* signal(new LErr(who==='apply'?'apply: Undefined Function ':'funcall: Bad function',[fn],true));
  }
}
function* progn(body){var r=null;for(var b=body;b instanceof Cons;b=b.cdr)r=yield* ev(b.car);return r}

/* ---------- errors: an errset catches them; else the break handler (toplevel.l: break-err-handler) reads and evaluates
   at a new level, <n>:, in the middle of what went wrong ---------- */
function* topPrin(v){ /* the top level's print of what it got: a list that comes round again in its car ((rplaca x x)) fills the browser's
                         stack, which is Franz's NAMESTACK OVERFLOW here as it is in eval, not the end of lisp */
  var t;try{t=prin(v,true)}catch(e){if(!(e instanceof RangeError))throw e;yield* signal(new LErr('NAMESTACK OVERFLOW',[]));return}
  out(t+'\n');
}
function* signal(e){
  if(ESET>0)throw new ErrsetEx(e);
  return yield* breakLoop(e,null);
}
function errText(e){return ['Error:'].concat([e.msg].concat(e.args).map(patomStr)).join(' ')}
function errsetText(e){return e.msg+'  '+e.args.map(function(a){return prin(a,true)}).join('')+'\n'}
function patomStr(x){return x instanceof Sym?x.n:typeof x==='string'?x:prin(x,true)}
function* breakLoop(e,msg){ /* e: the error; else a (break) */
  var lev=BRKLEV+1,b0=BRKLEV,e0=ESET,np0=NP,P0=PROGS,C0=CATCHES,fr0=FR.length;
  BRKLEV=lev;ESET=0;NP+=15;PROGS=[];FR.push(S('break-err-handler'));
  try{
    if(e)out(errText(e)+'\n');
    for(;;){
      try{
        for(;;){
          out('<'+lev+'>: ');
          FR.push(S('read'));var form;
          try{form=yield* read(L.ttyport)}catch(x){if(!(x instanceof LErr))throw x;yield* signal(x);continue}finally{FR.pop()}
          if(form===Q.eof){
            if(!L.isatty)throw {exitLisp:0};
            throw new BrkEx(lev-1);
          }
          if(form instanceof Cons&&form.car===Q.ret){
            if(!e||e.cont){var v=yield* ev(form.cdr instanceof Cons?form.cdr.car:null);return v}
            out("Can't continue from this error\n");continue;
          }
          if(form instanceof Cons&&form.car===Q.retbrk){
            var n=yield* ev(form.cdr instanceof Cons?form.cdr.car:null);
            throw new BrkEx(typeof n==='number'?n:lev-1);
          }
          var r=yield* evTop(form);
          yield* topPrin(r);
        }
      }catch(x){
        if(x instanceof BrkEx&&x.lev>=lev&&x.val===undefined){out('\n');continue}
        throw x;
      }
    }
  }finally{BRKLEV=b0;ESET=e0;NP=np0;PROGS=P0;CATCHES=C0;FR.length=fr0}
}
function* topRead(){ /* (car (errset (top-read nil top-level-eof))): a read error is told and gives nil */
  try{return yield* read(L.ttyport)}
  catch(x){if(x instanceof LErr){out(errsetText(x));return null}throw x}
}
function* lispInterrupt(){ /* ^C: common1.l's sys:int-serv, (patom "Interrupt:  ") (drain) (break), at the next eval */
  out('Interrupt:\u0007  ');
  out('\nBreak nil\n');
  yield* breakLoop(null,null);
}

/* ---------- output: the terminal, or a port opened with outfile ---------- */
function out(s,port){
  if(port&&port!==L.ttyport&&port.outp){
    port.text+=s;var k=s.lastIndexOf('\n');port.col=k<0?port.col+s.length:s.length-k-1;
    return;
  }
  L.tty.put(s);
}
function col(port){if(port&&port.outp)return port.col;return L.tty.col}
function outPort(p){ /* the port a print goes to: given, or poport */
  if(p===undefined||p===null){var pp=S('poport').v;return pp instanceof Port?pp:null}
  if(p===T)return null;
  if(!(p instanceof Port))throw new LErr('Bad port ',[p]);
  return p;
}
function inPort(p){
  if(p===undefined||p===null){var pp=S('piport').v;return pp instanceof Port?pp:L.ttyport}
  if(p===T)return L.ttyport;
  if(!(p instanceof Port))throw new LErr('Bad port ',[p]);
  return p;
}

function simpleParams(p){ /* a lambda list of plain names (or nil), as an array; null if it has &optional and the like */
  var A=[];for(;p instanceof Cons;p=p.cdr){var s=p.car;if(s!==null&&!(s instanceof Sym))return null;if(s===Q.optional||s===Q.rest||s===Q.aux||s===Q.body)return null;A.push(s)}
  return p===null?A:null;
}
/* =====================================================================================================================
   the functions: those of the C kernel (franz/sysat.c) and those 4.3BSD's lisp has from its Lisp library, with their texts
   ===================================================================================================================== */
function def(names,f,o){names.split(' ').forEach(function(n){S(n).fn=new Bin(n,f,o)})}
function nargs(A,min,max,name){if(A.length<min||(max>=0&&A.length>max))throw new LErr('incorrect number of args to',[S(name)])}
function a1(name,f){return function(A){nargs(A,1,1,name);return f(A[0])}}
function a2(name,f){return function(A){nargs(A,2,2,name);return f(A[0],A[1])}}
function sym(x,who){if(x instanceof Sym)return x;if(x===null)return S('nil');throw new LErr(who||'Non-symbol argument ',[x])}
function pname(x){return x instanceof Sym?x.n:typeof x==='string'?x:x===null?'nil':prin(x,false)}
function fix(x,who){if(typeof x==='number')return x;throw new LErr(who||'Non fixnum argument ',[x])}
var LNIL=S('nil');

/* ---- lists ---- */
function cxr(path){ /* car, cdr, cadr ... (cxxr): the letters read from the right */
  return function(A){
    nargs(A,1,1,'c{ad}+r');var x=A[0];
    for(var i=path.length-1;i>=0;i--){
      if(x===null)return null;
      if(x instanceof Cons||x instanceof Hunk){x=path.charAt(i)==='a'?(x instanceof Hunk?x.v[0]:x.car):(x instanceof Hunk?x.v[1]:x.cdr)}
      else if(typeof x==='bigint'&&path.charAt(i)==='a')x=Number(BigInt.asIntN(32,x));
      else throw new LErr(path.charAt(i)==='a'?'Bad arg to car':'Bad arg to cdr',[x]);
    }
    return x;
  };
}
['a','d','aa','ad','da','dd','aaa','aad','ada','add','daa','dad','dda','ddd','aaaa','aadd','adad','addd','dddd','adda','ddda','dadd','aaad','addda','adddd','ddddd'].forEach(function(p){S('c'+p+'r').fn=new Bin('c'+p+'r',cxr(p))});
def('cons',function(A){nargs(A,2,2,'cons');return cons(A[0],A[1])});
def('xcons',function(A){nargs(A,2,2,'xcons');return cons(A[1],A[0])});
def('ncons',function(A){nargs(A,1,1,'ncons');return cons(A[0],null)});
def('list',function(A){return fromArr(A)});
def('list*',function(A){if(!A.length)return null;return fromArr(A.slice(0,-1),A[A.length-1])});
function append2(x,y){if(x===null)return y;if(!(x instanceof Cons))throw new LErr('Non-list to append: ',[x]);var A=[];while(x instanceof Cons){A.push(x.car);x=x.cdr}if(x!==null)throw new LErr('Non-list to append: ',[x]);return fromArr(A,y)}
def('append',function(A){if(!A.length)return null;var r=A[A.length-1];for(var i=A.length-2;i>=0;i--)r=append2(A[i],r);return r});
def('append1',function(A){nargs(A,2,2,'append1');return append2(A[0],list(A[1]))});
function lastc(l){while(l instanceof Cons&&l.cdr instanceof Cons)l=l.cdr;return l}
def('nconc',function(A){var r=null,lc=null;for(var i=0;i<A.length;i++){var x=A[i];if(x===null)continue;if(lc)lc.cdr=x;else r=x;if(x instanceof Cons)lc=lastc(x)}return r});
def('reverse',a1('reverse',function(l){if(l!==null&&!(l instanceof Cons))throw new LErr('reverse: non list argument: ',[l]);var r=null;while(l instanceof Cons){r=cons(l.car,r);l=l.cdr}return r}));
function nreverse(x,ele){if(x===null)return ele;for(;;){var n=x.cdr;x.cdr=ele;ele=x;if(n instanceof Cons)x=n;else return x}}
def('nreverse',a1('nreverse',function(x){return nreverse(x,null)}));
def('nreconc',a2('nreconc',function(x,e){return x===null?e:nreverse(x,e)}));
def('last',a1('last',function(l){return lastc(l)}));
def('length',a1('length',function(l){if(l!==null&&!(l instanceof Cons))throw new LErr('length: non list argument: ',[l]);if(l===null)return 0;var n=1;l=l.cdr;while(l instanceof Cons){n++;l=l.cdr}return l===null?n:n+2})); /* compiled cdr of an atom at the end of a dotted list reads on: two more */
function nthcdr(n,l){for(var i=0;i<n;i++)l=l instanceof Cons?l.cdr:null;return l}
function nthFix(n){if(typeof n!=='number')throw new LErr('Non fixnum first argument to nthcdr  '+prin(n,true)+' ',[])} /* common2.l's nthcdr, through error */
def('nthcdr',a2('nthcdr',function(n,l){nthFix(n);if(n<0)return cons(null,l);return nthcdr(n,l)}));
def('nth',a2('nth',function(n,l){nthFix(n);var c=nthcdr(n,l);return c instanceof Cons?c.car:null}));
def('nthelem',a2('nthelem',function(n,l){fix(n);var c=nthcdr(n-1,l);return c instanceof Cons?c.car:null}));
def('memq',a2('memq',function(x,l){for(;l instanceof Cons;l=l.cdr)if(eq(x,l.car))return l;return null}));
def('member',a2('member',function(x,l){for(;l instanceof Cons;l=l.cdr)if(equal(x,l.car))return l;return null}));
def('assq',a2('assq',function(x,l){for(;l instanceof Cons;l=l.cdr)if(l.car instanceof Cons&&eq(l.car.car,x))return l.car;return null}));
def('assoc',a2('assoc',function(x,l){for(;l instanceof Cons;l=l.cdr){if(l.car===null)continue;if(!(l.car instanceof Cons))throw new LErr('bad arg to assoc ',[l]);if(equal(x,l.car.car))return l.car}return null}));
def('rassq',a2('rassq',function(x,l){for(;l instanceof Cons;l=l.cdr)if(l.car instanceof Cons&&eq(l.car.cdr,x))return l.car;return null}));
function delq(x,l,eqf,n){
  var r=null,lc=null;
  for(;l instanceof Cons;l=l.cdr){
    if((n===undefined||n>0)&&eqf(x,l.car)){if(n!==undefined)n--;continue}
    if(lc)lc.cdr=l;else r=l;lc=l;
  }
  if(lc)lc.cdr=null;return r;
}
def('delete',function(A){nargs(A,2,3,'delete');return delq(A[0],A[1],equal,A[2]===undefined||A[2]===null?undefined:A[2])});
def('delq',function(A){nargs(A,2,3,'delq');return delq(A[0],A[1],eq,A[2]===undefined||A[2]===null?undefined:A[2])});
function copy(l){return l instanceof Cons?cons(copy(l.car),copy(l.cdr)):l}
def('remove',function(A){nargs(A,2,3,'remove');return delq(A[0],copyTop(A[1]),equal,A[2]===undefined||A[2]===null?undefined:A[2])});
def('remq',function(A){nargs(A,2,3,'remq');return delq(A[0],copyTop(A[1]),eq,A[2]===undefined||A[2]===null?undefined:A[2])});
function copyTop(l){return fromArr(toArr(l),l instanceof Cons?lastc(l).cdr:l)}
def('copy',a1('copy',copy));
function subst(n,o,l){if(equal(l,o))return n;if(l instanceof Cons)return cons(subst(n,o,l.car),subst(n,o,l.cdr));return l}
def('subst',function(A){nargs(A,3,3,'subst');return subst(A[0],A[1],A[2])});
def('dsubst',function(A){nargs(A,3,3,'dsubst');(function d(l){for(;l instanceof Cons;l=l.cdr){if(equal(l.car,A[1]))l.car=A[0];else d(l.car);if(equal(l.cdr,A[1])){l.cdr=A[0];break}}})(A[2]);return A[2]});
def('sublis',function(A){nargs(A,2,2,'sublis');return (function s(x){for(var a=A[0];a instanceof Cons;a=a.cdr)if(a.car instanceof Cons&&eq(a.car.car,x))return a.car.cdr;return x instanceof Cons?cons(s(x.car),s(x.cdr)):x})(A[1])});
def('rplaca',function(A){nargs(A,2,2,'rplaca');var x=A[0];if(x instanceof Cons){x.car=A[1];return x}if(x instanceof Sym){x.v=A[1];return x} /* a symbol's car is its value cell */if(x instanceof Hunk){x.v[0]=A[1];return x}throw new LErr('Bad arg to rpla',[])});
def('rplacd',function(A){nargs(A,2,2,'rplacd');var x=A[0];if(x instanceof Cons){x.cdr=A[1];return x}if(x instanceof Hunk){x.v[1]=A[1];return x}throw new LErr('Bad arg to rpla',[])});
def('attach',a2('attach',function(x,y){if(y instanceof Cons){y.cdr=cons(y.car,y.cdr);y.car=x;return y}throw new LErr("An atom can't be attached to ",[y])}));
def('tconc',a2('tconc',function(p,x){var c=cons(x,null);if(!(p instanceof Cons))p=cons(null,null);if(p.car===null){p.car=c;p.cdr=c}else{p.cdr.cdr=c;p.cdr=c}return p}));
def('lconc',a2('lconc',function(p,l){if(!(p instanceof Cons))p=cons(null,null);if(l===null)return p;if(p.car===null){p.car=l;p.cdr=lastc(l)}else{p.cdr.cdr=l;p.cdr=lastc(l)}return p}));
def('ldiff',a2('ldiff',function(l,t){var A=[];while(l instanceof Cons&&l!==t){A.push(l.car);l=l.cdr}return fromArr(A)}));
def('tailp',a2('tailp',function(t,l){for(;l instanceof Cons;l=l.cdr)if(l===t)return t;return null}));
def('flatten',a1('flatten',function(l){var A=[];(function f(x){if(x===null)return;if(x instanceof Cons){f(x.car);f(x.cdr)}else A.push(x)})(l);return fromArr(A)}));

/* ---- equality and predicates ---- */
function eq(a,b){ /* fixnums from -1024 to 1023 are each one cell; others are made anew, and eq tells them apart */
  if(a===b)return typeof a!=='number'||(a>=-1024&&a<1024);
  return false;
}
function equal(a,b){
  if(a===b)return true;
  if(isNum(a)&&isNum(b))return (a instanceof Flo)===(b instanceof Flo)&&cmpn(a,b)===0;
  if(typeof a==='string'&&typeof b==='string')return a===b;
  if(a instanceof Cons&&b instanceof Cons){
    for(;;){if(!equal(a.car,b.car))return false;a=a.cdr;b=b.cdr;if(!(a instanceof Cons)||!(b instanceof Cons))return equal(a,b)}
  }
  if(a instanceof Hunk&&b instanceof Hunk)return a.v.length===b.v.length&&a.v.every(function(x,i){return equal(x,b.v[i])});
  return false;
}
def('eq',a2('eq',function(a,b){return truth(eq(a,b))}));
def('neq',a2('neq',function(a,b){return truth(!eq(a,b))}));
def('equal',a2('equal',function(a,b){return truth(equal(a,b))}));
def('nequal',a2('nequal',function(a,b){return truth(!equal(a,b))}));
def('eqstr',a2('eqstr',function(a,b){return truth(pname(a)===pname(b))}));
def('atom',a1('atom',function(x){return truth(!(x instanceof Cons))}));
def('null not',function(A){nargs(A,1,1,'null');return truth(A[0]===null)});
def('numberp numbp',a1('numberp',function(x){return truth(isNum(x))}));
def('fixp',a1('fixp',function(x){return truth(isInt(x))}));
def('floatp flonump',a1('floatp',function(x){return truth(x instanceof Flo)}));
def('bigp',a1('bigp',function(x){return truth(typeof x==='bigint')}));
def('symbolp litatom',a1('symbolp',function(x){return truth(x instanceof Sym||x===null)}));
def('stringp',a1('stringp',function(x){return truth(typeof x==='string')}));
def('dtpr',a1('dtpr',function(x){return truth(x instanceof Cons)}));
def('listp',a1('listp',function(x){return truth(x===null||x instanceof Cons)}));
def('hunkp',a1('hunkp',function(x){return truth(x instanceof Hunk)}));
def('portp',a1('portp',function(x){return truth(x instanceof Port)}));
def('arrayp',a1('arrayp',function(x){return truth(x instanceof LArr)}));
def('bcdp',a1('bcdp',function(x){return truth(x instanceof Bin)}));
def('atomp',a1('atom',function(x){return truth(!(x instanceof Cons))}));
def('type typep',a1('type',function(x){
  return S(x===null||x instanceof Sym?'symbol':typeof x==='number'?'fixnum':typeof x==='bigint'?'bignum':x instanceof Flo?'flonum':typeof x==='string'?'string':x instanceof Cons?'list':x instanceof Hunk?'hunk'+(x.v.length<=2?2:x.v.length<=4?4:x.v.length<=8?8:x.v.length<=16?16:x.v.length<=32?32:x.v.length<=64?64:128):x instanceof Port?'port':x instanceof Bin?'binary':x instanceof LArr?'array':'other');
}));
def('boundp',a1('boundp',function(x){x=sym(x);if(x.n==='nil'||x===T)return cons(null,x===T?T:null);return x.v===UNB?null:cons(null,x.v)}));

/* ---- numbers (franz/lam4.c, lam5.c, lam8.c) ---- */
function numIn(x,msg){if(!isNum(x))throw new LErr(msg,[x]);return x}
def('plus add sum',function(A){var r=0;for(var i=0;i<A.length;i++)r=gadd(r,numIn(A[i],'Non-number to add'));return r});
def('times product',function(A){var r=1;for(var i=0;i<A.length;i++)r=gmul(r,numIn(A[i],'Non-number to add'));return r});
def('difference',function(A){if(!A.length)return 0;var r=numIn(A[0],'Non-number to minus');if(A.length===1)return gsub(0,r);for(var i=1;i<A.length;i++)r=gsub(r,numIn(A[i],'Non-number to minus'));return r});
def('quotient',function(A){if(!A.length)return 1;var r=numIn(A[0],'Non-number to quotient ');if(A.length===1)return gquo(1,r);for(var i=1;i<A.length;i++)r=gquo(r,numIn(A[i],'Non-number to quotient '));return r});
function fixArg(x,n){if(typeof x!=='number')throw new LErr(n+': non fixnum argument ',[x]);return x}
def('+',function(A){var r=0;for(var i=0;i<A.length;i++)r=(r+fixArg(A[i],'+'))|0;return r});
def('-',function(A){if(!A.length)return 0;var r=fixArg(A[0],'-');if(A.length===1)return (-r)|0;for(var i=1;i<A.length;i++)r=(r-fixArg(A[i],'-'))|0;return r});
def('*',function(A){var r=1;for(var i=0;i<A.length;i++)r=Math.imul(r,fixArg(A[i],'*'));return r});
def('/',function(A){if(!A.length)return 1;var r=fixArg(A[0],'/');if(A.length===1)return Math.trunc(1/r)|0;for(var i=1;i<A.length;i++){var d=fixArg(A[i],'/');if(d===0)throw new LErr('Integer divide by zero ',[]);r=Math.trunc(r/d)|0}return r});
def('1+',function(A){nargs(A,1,1,'1+');return (fixArg(A[0],'1+')+1)|0});
def('1-',function(A){nargs(A,1,1,'1-');return (fixArg(A[0],'1-')-1)|0});
def('add1',function(A){nargs(A,1,1,'add1');return gadd(numIn(A[0],'Non-number to add'),1)});
def('sub1',function(A){nargs(A,1,1,'sub1');return gsub(numIn(A[0],'Non-number to minus'),1)});
def('minus',a1('minus',function(x){return gsub(0,numIn(x,'Non-number to minus'))}));
def('abs absval',a1('abs',function(x){numIn(x,'Non-number to minus');return minusp(x)?gsub(0,x):x}));
function rem(a,b){if(a instanceof Flo||b instanceof Flo)throw new LErr('Non fixnum or bignum to remainder ',[]);if(zerop(b))throw new LErr('Integer divide by zero ',[]);return norm(big(a)%big(b))}
def('remainder mod \\',a2('remainder',function(a,b){numIn(a,'Non-number to remainder ');numIn(b,'Non-number to remainder ');return rem(a,b)}));
function compareChain(A,name,test){
  for(var i=0;i<A.length;i++)numIn(A[i],'non-numeric argument');
  for(var j=0;j+1<A.length;j++)if(!test(cmpn(A[j],A[j+1])))return null;
  return T;
}
def('greaterp',function(A){return compareChain(A,'greaterp',function(c){return c>0})});
def('lessp',function(A){return compareChain(A,'lessp',function(c){return c<0})});
def('>',function(A){nargs(A,2,2,'>');if(typeof A[0]!=='number')throw new LErr('>: non fixnum argument ',[A[0]]);if(typeof A[1]!=='number')throw new LErr('>: non fixnum argument ',[A[1]]);return truth(A[0]>A[1])});
def('<',function(A){for(var i=0;i<A.length;i++)if(typeof A[i]!=='number')throw new LErr('<: non fixnum argument ',[A[i]]);for(var j=0;j+1<A.length;j++)if(!(A[j]<A[j+1]))return null;return T});
def('=',function(A){nargs(A,2,2,'=');if(isNum(A[0])&&isNum(A[1]))return truth(cmpn(A[0],A[1])===0&&((A[0] instanceof Flo)===(A[1] instanceof Flo)));return truth(eq(A[0],A[1]))});
def('>=',a2('>=',function(a,b){numIn(a,'non-numeric argument');numIn(b,'non-numeric argument');return truth(cmpn(a,b)>=0)}));
def('<=',a2('<=',function(a,b){numIn(a,'non-numeric argument');numIn(b,'non-numeric argument');return truth(cmpn(a,b)<=0)}));
def('zerop',a1('zerop',function(x){return truth(zerop(numIn(x,'non-numeric argument')))}));
def('any-zerop',a1('any-zerop',function(x){return truth(isNum(x)&&zerop(x))}));
def('minusp',a1('minusp',function(x){return truth(minusp(numIn(x,'non-numeric argument')))}));
def('plusp',a1('plusp',function(x){numIn(x,'non-numeric argument');return truth(!minusp(x)&&!zerop(x))}));
def('onep',a1('onep',function(x){return truth(isNum(x)&&cmpn(x,1)===0)}));
def('evenp',a1('evenp',function(x){return truth(isInt(x)&&big(x)%2n===0n)}));
def('oddp',a1('oddp',function(x){return truth(isInt(x)&&big(x)%2n!==0n)}));
def('signp',function(A){var t=A[0].n,x=A[1];if(!isNum(x))return null;var c=cmpn(x,0);return truth(t==='l'?c<0:t==='le'?c<=0:t==='e'?c===0:t==='n'?c!==0:t==='ge'?c>=0:t==='g'?c>0:false)});
def('max',function(A){var r=A[0];for(var i=A.length-1;i>=1;i--)if(cmpn(numIn(A[i],'non-numeric argument'),r)>0)r=A[i];return r===undefined?null:r}); /* common1.l: max, the argument itself */
def('min',function(A){var r=A[0];for(var i=A.length-1;i>=1;i--)if(cmpn(numIn(A[i],'non-numeric argument'),r)<0)r=A[i];return r===undefined?null:r});
function mathf(n,f){def(n,a1(n,function(x){if(!isNum(x))throw new LErr('Non fixnum or flonum to math function',[]);return new Flo(f(fl(x)))}))}
mathf('sin',Math.sin);mathf('cos',Math.cos);mathf('exp',Math.exp);mathf('asin',Math.asin);mathf('acos',Math.acos);
mathf('sqrt',function(v){if(v<0)throw {coreDump:'Illegal instruction'};return Math.sqrt(v)});
mathf('log',function(v){if(v<=0)throw {coreDump:'Illegal instruction'};return Math.log(v)});
def('atan',function(A){nargs(A,2,2,'atan');return new Flo(Math.atan2(fl(A[0]),fl(A[1])))});
def('expt',a2('expt',function(b,e){if(isInt(b)&&isInt(e)&&!minusp(e))return norm(big(b)**big(e));return new Flo(Math.pow(fl(b),fl(e)))}));
def('^',function(A){nargs(A,2,2,'^');if(typeof A[0]!=='number'||typeof A[1]!=='number')throw new LErr('^: non fixnum arguments',[A[0],A[1]]);var b=A[0],e=A[1];if(b===0)return e===0?1:0;if(b===1)return 1;if(e===0)return 1;if(b===-1)return e&1?-1:1;if(e<0)return 0;var r=1;while(e>0){if(e&1){r=Math.imul(r,b);e--}else{b=Math.imul(b,b);e=e/2}}return r});
def('fix',a1('fix',function(x){if(x instanceof Flo)return norm(BigInt(Math.floor(x.f)));if(isInt(x))return x;throw new LErr('innaproriate arg to fix.',[])}));
def('float',a1('float',function(x){if(isNum(x))return new Flo(fl(x));throw new LErr('innaproriate arg to float.',[])}));
def('fact',a1('fact',function(x){if(typeof x!=='number')throw new LErr('Factorial of Non-fixnum.  If you want me to calculate fact of > 2^30 We will be here till doomsday!.',[]);var r=1n;for(var i=2;i<=x;i++)r*=BigInt(i);return norm(r)}));
var SEED=1;
def('random',function(A){SEED=(Math.imul(SEED,1103515245)+12345)&0x7fffffff;if(!A.length)return SEED;var n=A[0];if(typeof n!=='number'||n<=0)throw new LErr('random: non fixnum arg:',[n]);return SEED%n});
def('boole',function(A){var op=A[0],r=A[1];for(var i=2;i<A.length;i++){var y=A[i];switch(op){case 0:r=0;break;case 1:r=r&y;break;case 2:r=~r&y;break;case 3:r=y;break;case 4:r=r&~y;break;case 5:break;case 6:r=r^y;break;case 7:r=r|y;break;case 8:r=~(r|y);break;case 9:r=~(r^y);break;case 10:r=~r;break;case 11:r=~r|y;break;case 12:r=~y;break;case 13:r=r|~y;break;case 14:r=~(r&y);break;case 15:r=-1;break}}return r|0});
def('lsh',a2('lsh',function(x,n){return n>=0?(x<<n)|0:x>>>(-n)}));
def('rot',a2('rot',function(x,n){n=((n%32)+32)%32;return ((x<<n)|(x>>>(32-n)))|0}));
def('haulong',a1('haulong',function(x){var b=big(x);if(b<0n)b=-b;return b.toString(2).length-(b===0n?1:0)}));

/* ---- symbols, property lists, strings ---- */
def('set',a2('set',function(s,v){if(!(s instanceof Sym))throw new LErr('IMPROPER USE OF SET',[]);s.v=v;return v}));
def('symeval',a1('symeval',function(s){s=sym(s);if(s.v===UNB)throw new LErr('Unbound Variable:',[s],true);return s.v}));
def('makunbound',a1('makunbound',function(s){s=sym(s);s.v=UNB;return s}));
function plOf(s){if(s===null)return LNIL.pl;if(s instanceof Sym)return s.pl;if(s instanceof Cons)return s.cdr;throw new LErr('Only Atoms and disembodied property lists allowed for plist',[])}
function setPl(s,pl){if(s===null)LNIL.pl=pl;else if(s instanceof Sym)s.pl=pl;else if(s instanceof Cons)s.cdr=pl}
function get(s,p){if(!(s instanceof Sym||s===null||s instanceof Cons))return null;for(var l=plOf(s);l instanceof Cons&&l.cdr instanceof Cons;l=l.cdr.cdr)if(l.car===p)return l.cdr.car;return null}
function putprop(s,v,p){for(var l=plOf(s);l instanceof Cons&&l.cdr instanceof Cons;l=l.cdr.cdr)if(l.car===p){l.cdr.car=v;return v}setPl(s,cons(p,cons(v,plOf(s))));return v}
def('get',a2('get',get));
def('putprop',function(A){nargs(A,3,3,'putprop');return putprop(A[0],A[1],A[2])});
def('remprop',a2('remprop',function(s,p){var prev=null;for(var l=plOf(s);l instanceof Cons&&l.cdr instanceof Cons;prev=l.cdr,l=l.cdr.cdr)if(l.car===p){if(prev)prev.cdr=l.cdr.cdr;else setPl(s,l.cdr.cdr);return l.cdr}return null}));
def('plist',a1('plist',function(s){return plOf(s)}));
def('setplist',a2('setplist',function(s,l){setPl(s,l);return l}));
def('getl',a2('getl',function(s,ps){for(var l=plOf(s);l instanceof Cons;l=l.cdr.cdr)if(memq(l.car,ps))return l;return null}));
def('getd',a1('getd',function(s){if(!(s instanceof Sym))throw new LErr('only symbols have function definitions',[s]);return s.fn}));
def('putd',a2('putd',function(s,f){if(!(s instanceof Sym))throw new LErr('ONLY ATOMS HAVE FUNCTION BINDINGS',[]);s.fn=f;return f}));
def('concat',function(A){return intern(A.map(catName).join(''))});
def('uconcat',function(A){return new Sym(A.map(catName).join(''))});
def('concatl',a1('concatl',function(l){return intern(toArr(l).map(catName).join(''))}));
function catName(x){if(x instanceof Sym||x===null||typeof x==='string')return pname(x);if(isNum(x))return prin(x,false);throw new LErr('Non atom or number to concat',[],true)}
def('intern',a1('intern',function(s){if(s instanceof Sym){if(!OB[s.n])OB[s.n]=s;return OB[s.n]}if(typeof s==='string')return intern(s);throw new LErr('non atom to intern ',[s])}));
def('remob',a1('remob',function(s){if(s instanceof Sym&&OB[s.n]===s)delete OB[s.n];return s}));
def('gensym',function(A){var lead='g';if(A[0] instanceof Sym)lead=A[0].n.charAt(0);var n=String(GENSYM++);return new Sym(lead+'00000'.slice(n.length)+n)});
var GENSYM=4;
def('copysymbol',a2('copysymbol',function(s,f){var n=new Sym(s.n);if(f!==null){n.v=s.v;n.fn=s.fn;n.pl=copy(s.pl)}return n}));
function chars(x,esc){return (esc?prin(x,true):pname(x)).split('')}
function explodeOf(x,esc){if(x instanceof Cons)return chars(x,esc);return x instanceof Sym&&esc?symEsc(x.n).split(''):chars(x,esc)}
function symEsc(n){ /* aexplode: a symbol with \ before what read would need escaped */
  if(n==='')return '||';if(symClean(n))return n;
  var o='',c=n.charAt(0),i0=(c==='-'||c==='+')?1:0;
  for(var i=0;i<n.length;i++){var d=n.charAt(i);if(ALWAYS.indexOf(d)>=0||d<' '||(i===i0&&/[0-9]/.test(d))||(n.length===1&&d==='.'))o+='\\';o+=d}
  return o;
}
def('explode aexplode',a1('explode',function(x){return fromArr(explodeOf(x,true).map(intern))}));
def('explodec aexplodec',a1('explodec',function(x){return fromArr(chars(x,false).map(intern))}));
def('exploden aexploden',a1('exploden',function(x){return fromArr(chars(x,false).map(function(c){return c.charCodeAt(0)}))}));
function implodeName(l){if(l!==null&&!(l instanceof Cons))throw new LErr('Internal bad memory reference, you are advised to (reset).',[]);return toArr(l).map(function(c){if(typeof c==='number')return String.fromCharCode(c);if(c instanceof Sym||typeof c==='string')return pname(c).charAt(0);throw new LErr('implode/maknam: Illegal type for this arg:',[c])}).join('')}
def('implode',a1('implode',function(l){return intern(implodeName(l))}));
def('maknam',a1('maknam',function(l){return new Sym(implodeName(l))}));
S('readlist').fn=new Bin('readlist',function*(A){nargs(A,1,1,'readlist');var p=strPort(implodeName(A[0]));var x=yield* read(p);return x===Q.eof?null:x},{gen:true});
def('get_pname',a1('get_pname',function(s){return pname(sym(s))}));
def('pntlen',a1('pntlen',function(x){return pname(x).length}));
def('flatc',function(A){return prin(A[0],false).length});
def('flatsize',function(A){return prin(A[0],true).length});
def('ascii',a1('ascii',function(n){return intern(String.fromCharCode(fix(n)&127))}));
def('getchar',a2('getchar',function(s,n){var p=pname(s);return n>=1&&n<=p.length?intern(p.charAt(n-1)):null}));
def('getcharn',a2('getcharn',function(s,n){var p=pname(s);return n>=1&&n<=p.length?p.charCodeAt(n-1):null}));
function substr(s,a,n){var p=pname(s),L=p.length;if(a<0)a=L+a+1;if(a<1||a>L)return null;var e=n===undefined||n===null?L:Math.min(L,a-1+n);return p.slice(a-1,e)}
def('substring',function(A){nargs(A,2,3,'substring');return substr(A[0],fix(A[1]),A[2])});
def('substringn',function(A){nargs(A,2,3,'substringn');var s=substr(A[0],fix(A[1]),A[2]);return s===null?null:fromArr(s.split('').map(function(c){return c.charCodeAt(0)}))});
def('character-index',a2('character-index',function(s,c){var k=pname(s).indexOf(typeof c==='number'?String.fromCharCode(c):pname(c).charAt(0));return k<0?null:k+1}));
def('alphalessp',a2('alphalessp',function(a,b){return truth(pname(a)<pname(b))}));
def('maknum',a1('maknum',function(x){return x instanceof Sym?0x4000+x.n.length*8:0x8000}));
def('getenv',a1('getenv',function(s){var v=P.env[pname(s)];return v===undefined?'':v}));
function cdate(){return P.dateLine(P.now())} /* ctime(3), as the machine's clock has it */
def('time-string',function(){return cdate()});
def('sys:time',function(){return Math.floor(Date.now()/1000)});
def('ptime',function(){var t=Math.floor((Date.now()-L.t0)/1000*60);return list(t,0)});
def('argv',function(A){var a=L.argv;if(!A.length||A[0]===null)return fromArr(a.map(function(x){return intern(x)}));if(A[0]===-1)return a.length;return a[A[0]]===undefined?null:intern(a[A[0]])});

/* ---- hunks ---- */
def('hunk',function(A){if(A.length>128)throw new LErr('hunk: size is too big ',[A.length]);return A.length?new Hunk(A.slice()):null});
def('makhunk',a1('makhunk',function(n){if(n instanceof Cons)return new Hunk(toArr(n));var v=[];for(var i=0;i<n;i++)v.push(null);return new Hunk(v)}));
def('cxr',a2('cxr',function(i,h){if(typeof i!=='number')throw new LErr('cxr: First arg must be a fixnum',[]);if(!(h instanceof Hunk))throw new LErr('cxr: Second arg must be a hunk',[]);return h.v[i]===undefined?null:h.v[i]}));
def('rplacx',function(A){nargs(A,3,3,'rplacx');var i=A[0],h=A[1];if(typeof i!=='number')throw new LErr('rplacx: First arg must be a fixnum',[]);if(!(h instanceof Hunk))throw new LErr('rplacx: Second arg must be a hunk',[]);if(i<0||i>=h.v.length)throw new LErr('rplacx: Arg outside hunk range',[]);h.v[i]=A[2];return h});
def('hunksize',a1('hunksize',function(h){if(!(h instanceof Hunk))throw new LErr('hunksize: First argument must me a hunk',[]);return h.v.length}));
def('hunk-to-list',a1('hunk-to-list',function(h){return fromArr(h.v)}));

/* ---- evaluation ---- */
def('eval',function*(A){nargs(A,1,2,'eval');return yield* ev(A[0])},{gen:true});
def('apply',function*(A){nargs(A,2,2,'apply');return yield* applyFn(A[0],toArr(A[1]),'apply')},{gen:true});
def('funcall',function*(A){if(!A.length)throw new LErr('incorrect number of args to',[S('funcall')]);return yield* applyFn(A[0],A.slice(1),'funcall')},{gen:true});
def('lexpr-funcall',function*(A){var B=A.slice(1,-1).concat(toArr(A[A.length-1]));return yield* applyFn(A[0],B,'funcall')},{gen:true});
function* mapper(A,name,acc,onList){ /* mapcar mapc maplist mapcan mapcon map */
  if(A.length<2)throw new LErr('incorrect number of args to',[S(name)]);
  var f=A[0],ls=A.slice(1),R=[],first=ls[0];
  for(;;){
    if(ls.some(function(l){return !(l instanceof Cons)}))break;
    var args=ls.map(function(l){return onList?l:l.car});
    var v=yield* applyFn(f,args,'funcall');
    if(acc)R.push(v);
    ls=ls.map(function(l){return l.cdr});
  }
  return {R:R,first:first};
}
def('mapcar',function*(A){var r=yield* mapper(A,'mapcar',true,false);return fromArr(r.R)},{gen:true});
def('maplist',function*(A){var r=yield* mapper(A,'maplist',true,true);return fromArr(r.R)},{gen:true});
def('mapc',function*(A){var r=yield* mapper(A,'mapc',false,false);return r.first},{gen:true});
def('map',function*(A){var r=yield* mapper(A,'map',false,true);return r.first},{gen:true});
def('mapcan',function*(A){var r=yield* mapper(A,'mapcan',true,false);return S('nconc').fn.f(r.R)},{gen:true});
def('mapcon',function*(A){var r=yield* mapper(A,'mapcon',true,true);return S('nconc').fn.f(r.R)},{gen:true});
function* sortL(l,f,key){
  var A=toArr(l);
  /* a merge sort, stable, calling the predicate as sort.l's does */
  function* ms(a){
    if(a.length<2)return a;
    var m=a.length>>1,x=yield* ms(a.slice(0,m)),y=yield* ms(a.slice(m)),R=[],i=0,j=0;
    while(i<x.length&&j<y.length){
      var p=key?y[j] instanceof Cons?y[j].car:null:y[j],q=key?x[i] instanceof Cons?x[i].car:null:x[i];
      var lt=f===null?pname(p)<pname(q):(yield* applyFn(f,[p,q],'funcall'))!==null;
      if(lt)R.push(y[j++]);else R.push(x[i++]);
    }
    return R.concat(x.slice(i),y.slice(j));
  }
  var S2=yield* ms(A);
  for(var k=0,c=l;c instanceof Cons;c=c.cdr,k++)c.car=S2[k];
  return l;
}
def('sort',function*(A){nargs(A,2,2,'sort');return yield* sortL(A[0],A[1],false)},{gen:true});
def('sortcar',function*(A){nargs(A,2,2,'sortcar');return yield* sortL(A[0],A[1],true)},{gen:true});
def('arg',function(A){var F=LEX[LEX.length-1];if(!F)throw new LErr('Arg: not in context of Lexpr.',[]);if(!A.length||A[0]===null)return F.length;var i=A[0];if(typeof i!=='number'||i<1||i>F.length)throw new LErr('Out of bounds: arg to "Arg"',[]);return F[i-1]});
def('setarg',function(A){var F=LEX[LEX.length-1];if(!F)throw new LErr('Arg: not in context of Lexpr.',[]);var i=A[0];if(typeof i!=='number')throw new LErr('setarg: first argument not integer',[]);if(i<1||i>F.length)throw new LErr('setarg: index out of range',[]);F[i-1]=A[1];return A[1]});
def('listify',function(A){var F=LEX[LEX.length-1]||[],n=A[0];return fromArr(n>=0?F.slice(0,n):F.slice(F.length+n))});
def('err-with-message',function(A){throw new LErr(pname(A[0]),[],false,A.length>1?A[1]:null)});
def('error',function(A){
  var m='';for(var i=A.length-1;i>=0;i--){var x=A[i];m=(x instanceof Cons?prin(x,true):catName(x))+' '+m}
  throw new LErr(m,[]);
});
def('err',function(A){if(!A.length)throw new LErr('call to err',[]);throw new LErr(prin(A[0],false),[],false,A[0])});
def('*throw',function(A){nargs(A,0,2,'throw');return doThrow(A[0]===undefined?null:A[0],A[1]===undefined?null:A[1])});
function doThrow(tag,val){
  for(var i=CATCHES.length-1;i>=0;i--){var c=CATCHES[i];if(c===T||c===tag||c instanceof Cons&&memq(tag,c)||c===null&&false)throw new Throw(tag,val)}
  throw new LErr('No catch for this tag ',[tag]);
}
def('throw',function(A){nargs(A,1,2,'throw');return doThrow(A.length>1?A[1]:null,A[0])});
def('exit',function(A){throw {exitLisp:A.length&&typeof A[0]==='number'?A[0]&255:0}});
S('reset').fn=new Bin('reset',function*(){throw new BrkEx(0,Q.reset)},{nl:true,gen:true});
def('return',function(A){if(!PROGS.length)throw new LErr('No prog to return from',[]);throw new RetEx(A.length?A[0]:null)});
def('drain',function(){return null});
def('gc',function*(){return null},{nl:true,gen:true});

/* ---- the special forms (C nlambdas) ---- */
function nl(names,f){def(names,f,{nl:true,gen:true})}
function mac(names,f){def(names,f,{mac:true})} /* a macro: f(form) gives the form evaluated in its place */
function A1(l){return l instanceof Cons?l.car:null}
nl('quote',function*(l){return A1(l)});
nl('function',function*(l){return A1(l)});
nl('setq',function*(l){
  var v=null;
  for(;l instanceof Cons;l=l.cdr.cdr){
    if(!(l.cdr instanceof Cons))throw new LErr('odd number of args to setq',[]);
    var s=l.car;v=yield* ev(l.cdr.car);
    if(!(s instanceof Sym))throw new LErr('Can only setq atoms or values',[s]);
    s.v=v;
  }
  return v;
});
nl('cond',function*(l){
  for(;l instanceof Cons;l=l.cdr){
    var c=l.car;if(!(c instanceof Cons))break;
    var v=yield* ev(c.car);
    if(v!==null){for(var b=c.cdr;b instanceof Cons;b=b.cdr)v=yield* ev(b.car);return v}
  }
  return null;
});
nl('and',function*(l){var v=T;for(;l instanceof Cons;l=l.cdr){v=yield* ev(l.car);if(v===null)return null}return v});
nl('or',function*(l){for(;l instanceof Cons;l=l.cdr){var v=yield* ev(l.car);if(v!==null)return v}return null});
nl('progn',function*(l){return yield* progn(l)});
nl('prog1',function*(l){var v=yield* ev(A1(l));yield* progn(l instanceof Cons?l.cdr:null);return v});
nl('prog2',function*(l){yield* ev(A1(l));l=l instanceof Cons?l.cdr:null;var v=yield* ev(A1(l));yield* progn(l instanceof Cons?l.cdr:null);return v});
nl('comment declare liszt-declare',function*(){return null});
nl('eval-when',function*(l){var w=A1(l);if(memq(S('eval'),w)||memq(S('load'),w)&&false)return yield* progn(l.cdr);return null});
function* runBody(body){ /* a prog's body: its atoms are tags that go goes to; return leaves it (fex1.c, Nprog) */
  var B=toArr(body),tags=new Map(),pc=0,frame={tags:tags};
  B.forEach(function(x,i){if(!(x instanceof Cons)&&x!==null)tags.set(x,i)});
  PROGS.push(frame);
  try{
    for(;;){
      try{
        while(pc<B.length){var f=B[pc++];if(f instanceof Cons)yield* ev(f)}
        return null;
      }catch(e){
        if(e instanceof GoEx&&tags.has(e.tag)){pc=tags.get(e.tag)+1;continue}
        if(e instanceof RetEx)return e.val;
        throw e;
      }
    }
  }finally{PROGS.pop()}
}
nl('prog',function*(l){
  var saved=[];
  try{for(var v=A1(l);v instanceof Cons;v=v.cdr){var s=v.car;if(s instanceof Cons){var iv=yield* ev(A1(s.cdr));bind1(s.car,iv,saved)}else bind1(s,null,saved)}
    return yield* runBody(l instanceof Cons?l.cdr:null);
  }finally{unbind(saved)}
});
nl('go',function*(l){
  var t=A1(l);
  if(t instanceof Cons)t=yield* ev(t);
  for(var i=PROGS.length-1;i>=0;i--)if(PROGS[i].tags.has(t))throw new GoEx(t);
  throw new LErr('No prog to go to with this tag ',[t]);
});
nl('do',function*(l){ /* fex2.c, Ndo: (do ((var init step) ...) (test result ...) body ...) and (do var init step test body ...) */
  var vars,test,res,body,saved=[];
  if(A1(l) instanceof Sym&&A1(l)!==null){
    var A=toArr(l);vars=list(list(A[0],A[1],A[2]));test=list(A[3]);body=fromArr(A.slice(4));
  }else{vars=A1(l);var tl=A1(l.cdr);test=tl;body=l.cdr instanceof Cons?l.cdr.cdr:null}
  try{
    var V=toArr(vars).map(function(x){return x instanceof Cons?x:list(x)}),I=[];
    for(var i=0;i<V.length;i++)I.push(yield* ev(A1(V[i].cdr)));
    V.forEach(function(x,i){bind1(x.car,I[i],saved)});
    if(test===null){yield* runBody(body);return null}
    for(;;){
      var t=yield* ev(test.car);
      if(t!==null){var r=null;for(var b=test.cdr;b instanceof Cons;b=b.cdr)r=yield* ev(b.car);return r}
      var done=false,rv=null;
      PROGS.push({tags:new Map()});
      try{
        var B=toArr(body),tags=new Map(),pc=0;B.forEach(function(x,k){if(!(x instanceof Cons)&&x!==null)tags.set(x,k)});
        PROGS[PROGS.length-1].tags=tags;
        for(;;){
          try{while(pc<B.length){var f=B[pc++];if(f instanceof Cons)yield* ev(f)}break}
          catch(e){if(e instanceof GoEx&&tags.has(e.tag)){pc=tags.get(e.tag)+1;continue}if(e instanceof RetEx){done=true;rv=e.val;break}throw e}
        }
      }finally{PROGS.pop()}
      if(done)return rv;
      var N=[];
      for(var j=0;j<V.length;j++)N.push(V[j].cdr instanceof Cons&&V[j].cdr.cdr instanceof Cons?yield* ev(V[j].cdr.cdr.car):V[j].car.v);
      V.forEach(function(x,k){if(x.car instanceof Sym)x.car.v=N[k]});
    }
  }finally{unbind(saved)}
});
nl('*catch',function*(l){
  var tag=yield* ev(A1(l));
  CATCHES.push(tag);var n=CATCHES.length;
  try{return yield* progn(l.cdr)}
  catch(e){if(e instanceof Throw&&(tag===e.tag||tag instanceof Cons&&memq(e.tag,tag)))return e.val;throw e}
  finally{CATCHES.length=n-1}
});
mac('catch',function(f){var A=toArr(f.cdr);return list(S('*catch'),list(Q.quote,A[1]===undefined?null:A[1]),A[0]===undefined?null:A[0])});
mac('throw',function(f){var A=toArr(f.cdr);return list(S('*throw'),list(Q.quote,A[1]===undefined?null:A[1]),A[0]===undefined?null:A[0])});
/* arrays (lisplib/array.l): (array name type dim ...) makes one, its cells 0 for fixnum, 0.0 for flonum, else nil, and makes it
   name's function; called with as many subscripts as it has dimensions it gives a cell, with a value before them it stores it
   (store, the macro, calls it so); arraydims is (type dim ...), from the array's aux */
function mkArray(type,dims){
  var n=dims.reduce(function(a,b){return a*b},1),v=[];
  for(var i=0;i<n;i++)v.push(type===S('fixnum')?0:type===S('flonum')?new Flo(0):null);
  var a=new LArr(v);a.type=type;a.dims=dims;return a;
}
function arrIndex(a,S0){var ix=0;for(var i=0;i<a.dims.length;i++){if(typeof S0[i]!=='number')throw new LErr('array subscript must be a fixnum',[S0[i]]);ix=ix*a.dims[i]+S0[i]}return ix}
function arrCall(a,A){
  var n=a.dims.length;
  if(A.length===n){var i=arrIndex(a,A);return i>=0&&i<a.v.length?a.v[i]:null}
  if(A.length===n+1){var j=arrIndex(a,A.slice(1));if(j>=0&&j<a.v.length)a.v[j]=A[0];return A[0]}
  throw new LErr((n<=2?' ':'')+'wrong number of subscripts to array: ',[A[A.length-1]]);
}
def('*array',function(A){
  if(A.length<3)throw new LErr('no bounds to array declaration ',[]);
  var type=A[1];if([T,null,S('fixnum'),S('flonum'),S('fixnum-block'),S('flonum-block')].indexOf(type)<0)throw new LErr('array: bad type: ',[type]);
  var a=mkArray(type===null?S('unmarked_array'):type,A.slice(2).map(function(x){return x|0}));
  if(A[0] instanceof Sym)A[0].fn=a;
  return a;
});
mac('array',function(f){var A=toArr(f.cdr);return fromArr([S('*array'),list(Q.quote,A[0]===undefined?null:A[0]),list(Q.quote,A[1]===undefined?null:A[1])].concat(A.slice(2)))});
mac('store',function(f){
  var r=f.cdr.car,val=f.cdr.cdr instanceof Cons?f.cdr.cdr.car:null,nm=r instanceof Cons?r.car:null,ix=r instanceof Cons?r.cdr:null;
  if(nm===S('funcall'))return fromArr([S('funcall'),ix.car,val].concat(toArr(ix.cdr)));
  if(nm===S('arraycall'))return fromArr([S('funcall'),ix.cdr.car,val].concat(toArr(ix.cdr.cdr)));
  return fromArr([S('funcall'),list(Q.quote,nm),val].concat(toArr(ix)));
});
def('getlength',a1('getlength',function(a){if(!(a instanceof LArr))throw new LErr('getlength: non array ',[a]);return a.v.length}));
def('arraydims',a1('arraydims',function(x){var a=x instanceof Sym?x.fn:x;if(!(a instanceof LArr))throw new LErr('arraydims: non array ',[x]);return fromArr([a.type].concat(a.dims))}));
def('array-type',a1('array-type',function(a){if(!(a instanceof LArr))throw new LErr('array-type: non array passed ',[a]);return a.type}));
def('listarray',function(A){var a=A[0] instanceof Sym?A[0].fn:A[0];if(!(a instanceof LArr))throw new LErr('listarray: non array ',[A[0]]);var n=A.length>1?A[1]|0:a.v.length;return fromArr(a.v.slice(0,n))});
def('fillarray',function(A){var a=A[0] instanceof Sym?A[0].fn:A[0],l=toArr(A[1]);if(a instanceof LArr&&l.length)for(var i=0;i<a.v.length;i++)a.v[i]=l[Math.min(i,l.length-1)];return A[0]});

/* format (lisplib/format.l): the directives ~a (princ), ~s (prin1), ~d, ~b, ~o, ~x (the number in that radix), ~c (the character),
   ~% (a newline), ~& (one unless at the start of a line), ~~ and ~t (to the column), each with a column count before it that pads
   it out (on the right for ~a and ~s, the left for the numbers). Its first argument t is the terminal, nil makes the text a symbol
   it returns, else a port */
function fmtText(ctl,args,port){
  var o='',k=0;
  function arg(){return k<args.length?args[k++]:null}
  function pad(s,n,left){while(s.length<n)s=left?' '+s:s+' ';return s}
  for(var i=0;i<ctl.length;i++){
    var c=ctl.charAt(i);
    if(c!=='~'){o+=c;continue}
    var p='';while(i+1<ctl.length&&/[0-9,]/.test(ctl.charAt(i+1)))p+=ctl.charAt(++i);
    var d=ctl.charAt(++i).toLowerCase(),n=parseInt(p,10)||0;
    switch(d){
    case 'a':o+=pad(patomStr(arg()),n,false);break;
    case 's':o+=pad(prin(arg(),true),n,false);break;
    case 'd':case 'b':case 'o':case 'x':{var x=arg();o+=pad(typeof x==='number'||typeof x==='bigint'?x.toString({d:10,b:2,o:8,x:16}[d]):patomStr(x),n,true);break}
    case 'c':{var ch=arg();o+=typeof ch==='number'?String.fromCharCode(ch):patomStr(ch);break}
    case '%':for(var m=Math.max(1,n);m>0;m--)o+='\n';break;
    case '&':{var at=o.length?o.charAt(o.length-1)==='\n':col(port)===0;if(!at)o+='\n';break}
    case '~':o+='~';break;
    case 't':{var cc=(o.lastIndexOf('\n')<0?col(port)+o.length:o.length-o.lastIndexOf('\n')-1);while(cc<n){o+=' ';cc++}break}
    default:throw new LErr('format: unknown directive ~'+d,[]);
    }
  }
  return o;
}
def('format',function(A){
  if(A.length<2)throw new LErr('incorrect number of args to',[S('format')]);
  var dest=A[0],ctl=A[1],t=fmtText(typeof ctl==='string'?ctl:patomStr(ctl),A.slice(2),dest===T?null:dest);
  if(dest===null)return new Sym(t);
  out(t,dest===T?outPort():dest);return null;
});

/* loop (lisplib/loop.l, autoloaded with machacks.l the first time): for x from a [to|below|downto b] [by c], for x in l, for x on l,
   for x = e [then e], repeat n, with x [= e], while and until, do, collect, append, nconc, sum, count, maximize and minimize (each
   with into), when, if and unless before one clause, initially, finally and return. It gives what it gathered, or nil */
var LOOPLOADED=false,LOOPKW='for as repeat with while until do doing collect collecting append appending nconc nconcing sum summing count counting maximize minimize when if unless initially finally return and'.split(' ');
function numV(x){return x instanceof Flo?x.f:Number(x)}
function isLoopKw(x){return x instanceof Sym&&LOOPKW.indexOf(x.n)>=0}
nl('loop',function*(l){
  if(!LOOPLOADED){LOOPLOADED=true;out('[autoload /usr/lib/lisp/loop]\n[fasl /usr/lib/lisp/loop.o]\n[fasl /usr/lib/lisp/machacks.o]\n')}
  var W=toArr(l),i=0,iters=[],body=[],init=[],fin=[],saved=[],acc={v:null,kind:null},intos={};
  function kw(x,n){return x instanceof Sym&&x.n===n}
  function forms(){var F=[];while(i<W.length&&!isLoopKw(W[i]))F.push(W[i++]);return F}
  function clause(){ /* one body clause: [kind, ...] */
    var w=W[i++],n=w instanceof Sym?w.n:'';
    if(n==='do'||n==='doing')return ['do',forms()];
    if(n==='return')return ['return',W[i++]];
    if(/^(collect|append|nconc|sum|count|maximize|minimize)/.test(n)){
      var e=W[i++],into=null;if(kw(W[i],'into')){i++;into=W[i++]}
      return ['acc',{collecting:'collect',summing:'sum',counting:'count',appending:'append',nconcing:'nconc',maximizing:'maximize',minimizing:'minimize'}[n]||n,e,into];
    }
    if(n==='when'||n==='if'||n==='unless'){var t=W[i++],c=clause(),cs=[c];while(kw(W[i],'and')){i++;cs.push(clause())}return ['cond',n==='unless',t,cs]}
    if(n==='while'||n==='until')return ['test',n==='until',W[i++]];
    throw new LErr('loop: unknown keyword',[w]);
  }
  while(i<W.length){
    var w=W[i];
    if(kw(w,'for')||kw(w,'as')){
      i++;var v=W[i++],how=W[i++],it={v:v};
      if(kw(how,'from')||kw(how,'upfrom')||kw(how,'downfrom')){it.k='num';it.from=W[i++];it.down=kw(how,'downfrom');
        while(i<W.length&&(kw(W[i],'to')||kw(W[i],'upto')||kw(W[i],'below')||kw(W[i],'downto')||kw(W[i],'above')||kw(W[i],'by'))){var b=W[i++].n,e2=W[i++];if(b==='by')it.by=e2;else{it.to=e2;it.excl=b==='below'||b==='above';if(b==='downto'||b==='above')it.down=true}}}
      else if(kw(how,'in')){it.k='in';it.l=W[i++];if(kw(W[i],'by')){i++;it.by=W[i++]}}
      else if(kw(how,'on')){it.k='on';it.l=W[i++]}
      else if(kw(how,'=')){it.k='eq';it.e=W[i++];if(kw(W[i],'then')){i++;it.then=W[i++]}}
      else throw new LErr('loop: unknown for clause',[how]);
      iters.push(it);continue;
    }
    if(kw(w,'repeat')){i++;iters.push({k:'repeat',n:W[i++]});continue}
    if(kw(w,'with')){i++;var wv=W[i++],we=null;if(kw(W[i],'=')){i++;we=W[i++]}iters.push({k:'with',v:wv,e:we});continue}
    if(kw(w,'initially')){i++;init=init.concat(forms());continue}
    if(kw(w,'finally')){i++;fin=fin.concat(forms());continue}
    body.push(clause());
  }
  function* addTo(kind,into,x){
    var box=into?(intos[into.n]||(intos[into.n]={v:null,kind:kind,sym:into})):acc;
    if(!box.kind)box.kind=kind;
    var cur=into?into.v:box.v,r;
    if(kind==='collect')r=yield* applyFn(S('append'),[cur,list(x)]);
    else if(kind==='append'||kind==='nconc')r=yield* applyFn(S('append'),[cur,x]);
    else if(kind==='sum')r=yield* applyFn(S('plus'),[cur===null?0:cur,x]);
    else if(kind==='count')r=x!==null?(cur===null?0:cur)+1:(cur===null?0:cur);
    else if(kind==='maximize')r=cur===null?x:(yield* applyFn(S('greaterp'),[x,cur]))!==null?x:cur;
    else r=cur===null?x:(yield* applyFn(S('lessp'),[x,cur]))!==null?x:cur;
    if(into)into.v=r;else box.v=r;
  }
  var RET={};
  function* run(cs){
    for(var k=0;k<cs.length;k++){
      var c=cs[k];
      if(c[0]==='do'){for(var f=0;f<c[1].length;f++)yield* ev(c[1][f])}
      else if(c[0]==='return'){RET.v=yield* ev(c[1]);return 'ret'}
      else if(c[0]==='acc')yield* addTo(c[1],c[3],yield* ev(c[2]));
      else if(c[0]==='test'){var tv=yield* ev(c[2]);if((tv===null)!==c[1])return 'end'}
      else if(c[0]==='cond'){var cv=yield* ev(c[2]);if((cv!==null)!==c[1]){var r=yield* run(c[3]);if(r)return r}}
    }
    return null;
  }
  try{
    for(var q=0;q<iters.length;q++){
      var it=iters[q];
      if(it.k==='repeat'){it.left=yield* ev(it.n);continue}
      if(it.k==='with'){bind1(it.v,it.e===null?null:yield* ev(it.e),saved);continue}
      if(it.k==='num'){bind1(it.v,yield* ev(it.from),saved);it.lim=it.to===undefined?null:yield* ev(it.to);it.step=it.by===undefined?1:yield* ev(it.by);it.first=true;continue}
      if(it.k==='in'||it.k==='on'){it.rest=yield* ev(it.l);bind1(it.v,null,saved);continue}
      if(it.k==='eq')bind1(it.v,null,saved);
    }
    var first=true;
    for(var f0=0;f0<init.length;f0++)yield* ev(init[f0]);
    for(;;){
      var done=false;
      for(var r=0;r<iters.length&&!done;r++){
        var x=iters[r];
        if(x.k==='repeat'){if(x.left<=0)done=true;else x.left--}
        else if(x.k==='num'){
          if(!x.first)x.v.v=yield* applyFn(S(x.down?'difference':'plus'),[x.v.v,x.step]);x.first=false;
          if(x.lim!==null){var a0=numV(x.v.v),l0=numV(x.lim);
            var cmp=x.down?(x.excl?a0<=l0:a0<l0):(x.excl?a0>=l0:a0>l0);if(cmp)done=true}
        }
        else if(x.k==='in'){if(!(x.rest instanceof Cons))done=true;else{x.v.v=x.rest.car;x.rest=x.by?yield* applyFn(yield* ev(x.by),[x.rest]):x.rest.cdr}}
        else if(x.k==='on'){if(!(x.rest instanceof Cons))done=true;else{x.v.v=x.rest;x.rest=x.rest.cdr}}
        else if(x.k==='eq'){x.v.v=first||x.then===undefined?yield* ev(x.e):yield* ev(x.then)}
      }
      if(done)break;
      first=false;
      var how2=yield* run(body);
      if(how2==='ret')return RET.v;
      if(how2==='end')break;
      if(++TICK>3000){TICK=0;yield {tick:true}}
    }
    for(var f1=0;f1<fin.length;f1++)yield* ev(fin[f1]);
    return acc.v;
  }finally{unbind(saved)}
});
nl('errset',function*(l){ /* (errset form [flag]): (value), or what the error gives back, its message printed if flag */
  var flag=l instanceof Cons&&l.cdr instanceof Cons?yield* ev(l.cdr.car):T;
  var e0=ESET,np0=NP,P0=PROGS.length,C0=CATCHES.length,L0=LEX.length;ESET=e0+1;
  try{return list(yield* ev(A1(l)))}
  catch(e){
    if(e instanceof ErrsetEx){NP=np0;PROGS.length=P0;CATCHES.length=C0;LEX.length=L0;if(flag!==null)out(errsetText(e.e));return e.e.valret}
    throw e;
  }finally{ESET=e0}
});
nl('unwind-protect',function*(l){
  try{return yield* ev(A1(l))}
  finally{yield* progn(l instanceof Cons?l.cdr:null)}
});
nl('progv',function*(l){
  var vs=toArr(yield* ev(A1(l))),xs=toArr(yield* ev(A1(l.cdr))),saved=[];
  try{vs.forEach(function(s,i){bind1(s,xs[i]===undefined?null:xs[i],saved)});return yield* progn(l.cdr.cdr)}
  finally{unbind(saved)}
});
nl('def',function*(l){ /* common0.l: def, with its checks */
  var name=A1(l),d=A1(l.cdr);
  if(name instanceof Sym&&d instanceof Cons&&l.cdr.cdr===null&&[Q.lambda,Q.nlambda,Q.lexpr,Q.macro,S('glambda')].indexOf(d.car)>=0){
    var a=A1(d.cdr);
    if(a!==null&&!(a instanceof Cons))throw new LErr('def: bad lambda list of form in  '+prin(d,true)+' ',[]);
    name.fn=FASL&&d.car!==Q.macro?compiled(name,d):d;return name;
  }
  throw new LErr('def: bad form  '+prin(l,true)+' ',[]);
});
mac('defun',function(f){ /* common0.l: defun */
  var name=A1(f.cdr),l=f.cdr.cdr,type,specnam=null,specind=null;
  if(name instanceof Cons){
    if(memq(A1(name.cdr),list(S('macro'),S('expr'),S('fexpr'),S('lexpr')))){l=cons(name.cdr.car,l);name=name.car}
    else{specnam=name.car;specind=A1(name.cdr);name=S(S('concat').fn.f([S('gensym').fn.f([]),'::',specnam]).n)}
  }
  var c=A1(l);
  if(c===null)type=Q.lambda;
  else if(c===S('fexpr')){type=Q.nlambda;l=l.cdr}
  else if(c===S('expr')){type=Q.lambda;l=l.cdr}
  else if(c===S('macro')){type=Q.macro;l=l.cdr}
  else if(!(c instanceof Cons)){type=Q.lexpr;l=cons(list(c),l.cdr)}
  else type=Q.lambda;
  var body=list(Q.def,name,cons(type,l));
  if(specnam)return list(Q.progn,list(Q.quote,S('compile')),body,list(S('putprop'),list(Q.quote,specnam),list(S('getd'),list(Q.quote,name)),list(Q.quote,specind)));
  return body;
});
function accF(a){ /* the form that reaches a part: (c..r base), as de-compose makes it */
  if(!a.p)return a.b;var n='c'+a.p+'r',s=S(n);if(!s.fn)s.fn=new Bin(n,cxr(a.p));return list(s,a.b);
}
function destructure(pat,acc,binds){ /* defmacro's argument list: each name and the form that reaches it from defmacroarg */
  var mode=0;
  for(var p=pat;p!==null;){
    if(p instanceof Sym){binds.push([p,accF(acc)]);break}
    if(!(p instanceof Cons))break;
    var s=p.car;
    if(s===Q.optional){mode=1;p=p.cdr;continue}
    if(s===Q.rest||s===Q.body){mode=2;p=p.cdr;continue}
    if(s===Q.aux){mode=3;p=p.cdr;continue}
    if(mode===2){binds.push([s,accF(acc)]);mode=0;p=p.cdr;continue}
    if(mode===3){binds.push(s instanceof Cons?[s.car,A1(s.cdr)]:[s,null]);p=p.cdr;continue}
    if(mode===1){
      var nm=s instanceof Cons?s.car:s,dv=s instanceof Cons?A1(s.cdr):null,sp=s instanceof Cons&&s.cdr instanceof Cons?A1(s.cdr.cdr):null;
      binds.push([nm,list(Q.cond,list(accF(acc),accF({b:acc.b,p:'a'+acc.p})),list(T,dv))]);
      if(sp)binds.push([sp,list(S('dtpr'),accF(acc))]);
    }else if(s instanceof Cons)destructure(s,{b:acc.b,p:'a'+acc.p},binds);
    else if(s!==null)binds.push([s,accF({b:acc.b,p:'a'+acc.p})]);
    acc={b:acc.b,p:'d'+acc.p};p=p.cdr;
  }
}
mac('defmacro',function(f){
  var name=A1(f.cdr),args=A1(f.cdr.cdr),body=f.cdr.cdr.cdr,binds=[];
  destructure(args,{b:Q.dma,p:'d'},binds);
  return list(Q.def,name,list(Q.macro,list(Q.dma),cons(cons(Q.lambda,cons(fromArr(binds.map(function(b){return b[0]})),body)),fromArr(binds.map(function(b){return b[1]})))));
});
mac('defvar',function(f){var v=A1(f.cdr);if(!(f.cdr.cdr instanceof Cons))return list(Q.quote,v);return list(Q.progn,list(S('or'),list(S('boundp'),list(Q.quote,v)),list(Q.setq,v,A1(f.cdr.cdr))),list(Q.quote,v))});
mac('defprop',function(f){var A=toArr(f.cdr);return list(Q.progn,list(S('putprop'),list(Q.quote,A[0]),list(Q.quote,A[1]),list(Q.quote,A[2])),list(Q.quote,A[0]))});
mac('let',function(f){ /* macros.l: let, ((lambda vars body) vals), a list in place of a name taken apart */
  var V=[],X=[],D=[];
  toArr(A1(f.cdr)).forEach(function(b){
    if(!(b instanceof Cons)){V.push(b);X.push(null)}
    else if(!(b.car instanceof Cons)){V.push(b.car);X.push(A1(b.cdr))}
    else{var g=S('gensym').fn.f([]),bb=[];destructure(b.car,{b:g,p:''},bb);V.push(g);X.push(A1(b.cdr));D.push(bb)}
  });
  var pre=[];D.forEach(function(bb){bb.forEach(function(x){V.push(x[0]);X.push(null);pre.push(list(Q.setq,x[0],x[1]))})});
  return cons(cons(Q.lambda,cons(fromArr(V),fromArr(pre,f.cdr.cdr))),fromArr(X));
});
mac('let*',function(f){var B=toArr(A1(f.cdr)).reverse(),body=f.cdr.cdr;if(!B.length)return cons(cons(Q.lambda,cons(null,body)),null);B.forEach(function(b){body=list(cons(S('let'),cons(list(b),body)))});return body.car});
mac('if If',function(f){ /* macros.l: if, with or without then, elseif and else */
  var A=toArr(f.cdr),K=['then','thenret','elseif','else'].map(S);
  if(A.length<2)throw new LErr('if: not enough arguments  '+prin(fromArr(A),true)+' ',[]);
  if(!A.some(function(x){return K.indexOf(x)>=0})){if(A.length===2)return list(Q.cond,list(A[0],A[1]));return list(Q.cond,list(A[0],A[1]),cons(T,fromArr(A.slice(2))))}
  var R=A.slice().reverse(),state='init',col=[],tot=[],els=false;
  for(var i=0;i<R.length;i++){
    var x=R[i];
    if(state==='init'){if(K.indexOf(x)>=0){if(x===K[1]){col=[];state='then'}else throw new LErr('if: bad keyword  '+x.n+' ',[])}else{state='col';col=[x]}}
    else if(state==='col'){if(K.indexOf(x)>=0){if(x===K[3]){if(els)throw new LErr('if: multiples elses ',[]);els=true;state='init';tot.unshift(cons(T,fromArr(col)))}else if(x===K[0])state='then';else throw new LErr('if: bad keyword ',[x])}else col.unshift(x)}
    else if(state==='then'){if(K.indexOf(x)>=0)throw new LErr('if: keyword at the wrong place ',[x]);state='compl';tot.unshift(cons(x,fromArr(col)))}
    else{if(x!==K[2])throw new LErr('if: missing elseif clause ',[]);state='init'}
  }
  if(state!=='compl')throw new LErr('if: illegal form ',[]);
  return cons(Q.cond,fromArr(tot));
});
mac('caseq selectq',function(f){
  var sw=A1(f.cdr),v=sw instanceof Sym?sw:S('gensym').fn.f([S('Z')]),isSel=f.car===S('selectq');
  var code=cons(Q.cond,fromArr(toArr(f.cdr.cdr).map(function(c){var t=c.car;if(isSel&&t===S('otherwise'))t=T;return cons(t===T?T:t instanceof Cons?list(S('memq'),v,list(Q.quote,t)):list(S('eq'),v,list(Q.quote,t)),c.cdr)})));
  return sw instanceof Sym?code:list(list(Q.lambda,list(v),code),sw);
});
function setfForm(e,v){ /* macros.l: setf and its defsetf's */
  if(!(e instanceof Cons)){if(!(e instanceof Sym))throw new LErr("-- setf can't handle this. ",[e]);return list(Q.setq,e,v)}
  var h=e.car,x=A1(e.cdr),y=A1(e.cdr instanceof Cons?e.cdr.cdr:null);
  if(h instanceof Sym){
    var m=/^c([ad]+)r$/.exec(h.n);
    if(m){var rest=m[1].slice(1);return list(S('rplac'+m[1].charAt(0)),rest?list(S('c'+rest+'r'),x):x,v)}
    switch(h.n){
    case 'cxr':return list(S('rplacx'),x,y,v);
    case 'nth':return list(S('rplaca'),list(S('nthcdr'),x,y),v);
    case 'nthelem':return list(S('rplaca'),list(S('nthcdr'),list(S('1-'),x),y),v);
    case 'get':return list(S('putprop'),x,v,y);
    case 'plist':return list(S('setplist'),x,v);
    case 'symeval':return list(S('set'),x,v);
    case 'arg':return list(S('setarg'),x,v);
    }
    var sx=get(h,S('setf-expand'));
    if(sx)return {call:sx,args:[e,v]};
    var d=h.fn;
    if(d instanceof Cons&&d.car===Q.macro||d instanceof Bin&&d.mac)return {expand:e,v:v};
  }
  throw new LErr("-- setf can't handle this. ",[e]);
}
def('setf',function*(f){
  var r=setfForm(A1(f.cdr),A1(f.cdr.cdr));
  for(;;){
    if(r instanceof Cons)return r;
    if(r.call)return yield* applyFn(r.call,r.args,'funcall');
    var ex=yield* macroexpand1(r.expand);r=setfForm(ex,r.v);
  }
},{mac:true,gen:true});
mac('push',function(f){return list(S('setf'),A1(f.cdr.cdr),list(Q.cons,A1(f.cdr),A1(f.cdr.cdr)))});
mac('pop',function(f){var l=A1(f.cdr);if(f.cdr.cdr instanceof Cons)return list(S('prog1'),list(S('setf'),f.cdr.cdr.car,list(Q.car,l)),list(S('setf'),l,list(Q.cdr,l)));return list(S('prog1'),list(Q.car,l),list(S('setf'),l,list(Q.cdr,l)))});
mac('defsetf',function(f){var name=A1(f.cdr);return list(S('defun'),list(name,S('setf-expand')),A1(f.cdr.cdr),A1(f.cdr.cdr.cdr))});
function* macroexpand1(x){
  if(!(x instanceof Cons)||!(x.car instanceof Sym))return x;
  var d=x.car.fn;
  if(d instanceof Bin&&d.mac)return d.gen?yield* d.f(x,x):d.f(x,x);
  if(d instanceof Cons&&d.car===Q.macro)return yield* runLambda(d,[x]);
  return x;
}
def('macroexpand',function*(A){var x=A[0];for(;;){var y=yield* macroexpand1(x);if(y===x)return x;x=y}},{gen:true});
def('macroexpand-1',function*(A){return yield* macroexpand1(A[0])},{gen:true});
nl('msg',function*(l){ /* common2.l: msg: N, B, (N n), (B n), (P port), D, and what else patom'd */
  var port=null;
  for(var m=l;m instanceof Cons;m=m.cdr){var c=m.car;if(c instanceof Cons&&c.car===S('P'))port=outPort(yield* ev(A1(c.cdr)))}
  for(;l instanceof Cons;l=l.cdr){
    var x=l.car;
    if(x===S('N'))out('\n',port);
    else if(x===S('B'))out(' ',port);
    else if(x===S('D'));
    else if(x instanceof Cons&&(x.car===S('N')||x.car===S('B')||x.car===S('T'))){var n=yield* ev(A1(x.cdr));out((x.car===S('N')?'\n':x.car===S('B')?' ':'\t').repeat(Math.max(0,n)),port)}
    else if(x instanceof Cons&&x.car===S('P'));
    else if(x instanceof Cons&&x.car===S('C')){var cc=yield* ev(A1(x.cdr));tab(cc-1,port)}
    else out(patomStr(yield* ev(x)),port);
  }
  return null;
});
nl('status',function*(l){
  var w=A1(l);
  switch(w&&w.n){
  case 'version':return 'Franz Lisp, Opus 38';
  case 'features':return fromArr(['fasl','string','sort','vax','unix','4.3BSD','franz','Franz','maclisp-compatibility'].map(S).concat(S('features').v===UNB?[]:toArr(S('features').v)));
  case 'feature':return truth(feature(A1(l.cdr)));
  case 'isatty':return truth(L.isatty);
  case 'ignoreeof':return null;
  case 'translink':return null;
  case 'load-search-path':return list(S('.'),S('/usr/lib/lisp'));
  case 'ctime':return cdate();
  case 'localtime':{var d=new Date();return list(d.getSeconds(),d.getMinutes(),d.getHours(),d.getDate(),d.getMonth(),d.getFullYear()-1900,d.getDay(),0,0)}
  case 'chainatom':return null;
  case 'dumpmode':return 413;
  case 'syntax':return 2;
  case 'uctolc':return null;
  }
  throw new LErr('Internal error in status: Couldn\'t figure out request',[]);
});
nl('sstatus',function*(l){var w=A1(l);if(w===S('feature')){var f=A1(l.cdr);S('features').v=cons(f,S('features').v===UNB?null:S('features').v);return f}return yield* ev(A1(l.cdr))});
nl('break',function*(l){out('\nBreak '+patomStr(A1(l))+'\n');return yield* breakLoop(null,null)});
nl('include',function*(l){return yield* loadFile(A1(l))});
def('includef',function*(A){return yield* loadFile(A[0])},{gen:true});
def('top-level',function*(){throw new BrkEx(0)},{nl:true,gen:true});
def('*rset debugging sstatus-translink',function(){return T});

/* ---- input and output (franz/lam1.c, lam3.c, lam6.c; common1.l, common2.l) ---- */
function tab(n,port){var c=col(port);if(c>n){out('\n',port);c=0}out(' '.repeat(Math.max(0,n-c)),port)}
def('print',function(A){nargs(A,1,2,'print');out(prin(A[0],true),outPort(A[1]));return null});
def('prin1',function(A){out(prin(A[0],true),outPort(A[1]));return T});
def('princ',function(A){out(prin(A[0],false),outPort(A[1]));return T});
def('patom',function(A){nargs(A,1,2,'patom');out(patomStr(A[0]),outPort(A[1]));return A[0]});
def('terpr terpri',function(A){out('\n',outPort(A[0]));return null});
def('tyo',function(A){if(typeof A[0]!=='number')throw new LErr('Tyo demands number for 1st arg',[]);out(String.fromCharCode(A[0]&255),outPort(A[1]));return A[0]});
def('nwritn',function(A){return col(outPort(A[0]))});
def('linelength',function(A){var l=S('linel');if(A.length&&typeof A[0]==='number')l.v=A[0];return l.v});
def('charcnt',function(A){return S('linel').v-col(outPort(A[0]))});
def('tab',function(A){tab(A[0],outPort(A[1]));return null});
def('printblanks',function(A){out(' '.repeat(Math.max(0,A[0])),outPort(A[1]));return null});
function eofv(A,i){return A.length>i?A[i]:null}
def('read',function*(A){var p=inPort(A[0]),x=yield* read(p);return x===Q.eof?eofv(A,1):x},{gen:true});
def('ratom',function*(A){var p=inPort(A[0]),t=yield* rdTok(p);if(t.t==='eof')return eofv(A,1);if(t.t==='a')return t.v;return intern(t.t)},{gen:true});
def('readc',function*(A){var p=inPort(A[0]),c=yield* getc(p);return c===null?eofv(A,1):intern(c)},{gen:true});
def('tyi',function*(A){var p=inPort(A[0]),c=yield* getc(p);return c===null?-1:c.charCodeAt(0)},{gen:true});
def('tyipeek',function*(A){var p=inPort(A[0]),c=yield* peekc(p);return c===null?-1:c.charCodeAt(0)},{gen:true});
def('untyi',function(A){var p=inPort(A[1]);if(p.pos>0&&p.buf.charCodeAt(p.pos-1)===A[0])p.pos--;else{p.buf=String.fromCharCode(A[0])+p.buf.slice(p.pos);p.pos=0}return A[0]});
def('zapline',function(A){var p=inPort(null);var k=p.buf.indexOf('\n',p.pos);p.pos=k<0?p.buf.length:k+1;return null});
def('lineread',function*(A){var p=inPort(A[0]),R=[];for(;;){var x=yield* read(p);if(x===Q.eof)break;R.push(x);var c=p.buf.charAt(p.pos);while(c===' '||c==='\t'){p.pos++;c=p.buf.charAt(p.pos)}if(c==='\n'){p.pos++;break}}return fromArr(R)},{gen:true});
function abs(f){return f.charAt(0)==='/'?f:(P.st&&P.st.cwd||'')+'/'+f}
def('infile',function(A){
  nargs(A,1,1,'infile');var f=pname(A[0]),n=P.named(f),u=n&&P.unread(n);
  if(!n||n.type!=='f'||u.prot)throw new LErr('Unable to open file for reading. ',[A[0]],true);
  return new Port({buf:n.lispo||P.bytes(n),pos:0,name:f,inp:true});
});
def('outfile',function(A){
  var f=pname(A[0]),app=A.length>1&&A[1]!==null&&pname(A[1]).charAt(0)==='a';
  if(!P.writeFile(f,app?[]:[],app))throw new LErr('Unable to open file for writing. ',[A[0]],true);
  var n=P.named(f);
  return new Port({name:f,outp:true,text:app&&n?P.bytes(n):'',col:0});
});
def('fileopen',function(A){var m=pname(A[1]);return S(m.charAt(0)==='r'?'infile':'outfile').fn.f(m.charAt(0)==='a'?[A[0],S('a')]:[A[0]])});
function closeP(p){
  if(!(p instanceof Port))throw new LErr('close:Non-port',[p]);
  if(p.outp&&!p.closed){var t=p.text,L2=t.split('\n');var o=t.slice(-1)!=='\n';if(!o)L2.pop();if(o)L2.open=true;P.writeFile(p.name,L2,false)}
  p.closed=true;return T;
}
def('close',a1('close',closeP));
def('drain',function(A){var p=outPort(A[0]);if(p&&p.outp){var t=p.text,L2=t.split('\n'),o=t.slice(-1)!=='\n';if(!o)L2.pop();if(o)L2.open=true;P.writeFile(p.name,L2,false)}return null});
def('probef',a1('probef',function(f){return truth(!!P.named(pname(f)))}));
def('truename',a1('truename',function(p){return p.name||''}));
def('resetio',function*(){return null},{nl:true,gen:true});
def('chdir',a1('chdir',function(d){return T}));
def('load',function*(A){return yield* loadFile(A[0])},{gen:true});
function* loadFile(name){ /* common1.l: load: name.o, then name.l, then name, in . and /usr/lib/lisp */
  if(!(name instanceof Sym||typeof name==='string'))throw new LErr('load: illegal filename  '+prin(name,true)+' ',[]);
  var f=pname(name),ext=/\.[ol]$/.test(f)?f.slice(-1):'',dirs=f.charAt(0)==='/'?['']:['','/usr/lib/lisp/'];
  for(var i=0;i<dirs.length;i++){
    var pre=dirs[i],tries=ext?[pre+f]:[pre+f+'.o',pre+f+'.l',pre+f];
    for(var j=0;j<tries.length;j++){
      var n=P.named(tries[j]);if(!n||n.type!=='f')continue;
      var fasl=/\.o$/.test(tries[j])||(!ext&&j===0);
      if(fasl&&!(ext===''&&j===2)){
        if(LDPRINT())out('[fasl '+tries[j]+']\n');
        if(n.lispo){var f0=FASL;FASL=true;try{yield* loadText(n.lispo,tries[j])}finally{FASL=f0}}
        return T;
      }
      if(LDPRINT())out('[load '+tries[j]+']\n');
      if(P.unread(n).prot)throw new LErr('Unable to open file for reading. ',[intern(tries[j])],true);
      yield* loadText(n.lispo||P.bytes(n),tries[j]);
      return T;
    }
  }
  throw new LErr('load: file not found  '+f+' ',[]);
}
function LDPRINT(){return S('$ldprint').v!==null&&S('$ldprint').v!==UNB}
function* loadText(text,name){
  var p=new Port({buf:text,pos:0,name:name,inp:true}),last='<no form read successfully>';
  for(;;){
    var x;
    try{x=yield* read(p)}catch(e){if(e instanceof LErr){out(errsetText(e));throw new LErr('load aborted due to read error after form  '+prin(last,true)+' ',[])}throw e}
    if(x===Q.eof)return T;
    last=x;yield* ev(x);
  }
}
def('fasl cfasl',function*(A){return yield* loadFile(A[0])},{gen:true});

/* ---- pp (pp.l): the layout of $prdf, printdef, print-lambda, printprog ---- */
function PP(port){this.port=port}
PP.prototype.col=function(){return col(this.port)};
PP.prototype.put=function(s){out(s,this.port)};
PP.prototype.flatc=function(l,max){var s=prin(l,false);return s.length};
PP.prototype.prdf=function(l,lmar,rmar){
  var me=this,linel=typeof S('linel').v==='number'?S('linel').v:80;
  if(lmar>50&&this.flatc(l,101)>100){
    this.put('\n; <<<<< start back on the left <<<<<');this.prdf(l,5,0);this.put('\n; >>>>> continue on the right >>>>>\n');return;
  }
  tab(lmar,this.port);
  if(l instanceof Cons&&l.car instanceof Sym){
    var pm=l.car===Q.def?'def':l.car===Q.lambda||l.car===Q.nlambda?'lambda':l.car===Q.prog?'prog':null;
    if(pm==='def'&&this.printdef(l,lmar,rmar))return;
    if(pm==='lambda'&&this.printLambda(l,lmar,rmar))return;
    if(pm==='prog'&&this.printprog(l,lmar,rmar))return;
    if(l.car===Q.quote&&l.cdr instanceof Cons&&l.cdr.cdr===null){this.put("'");this.prdf(l.cdr.car,lmar+1,rmar);return}
  }
  if(!(l instanceof Cons)||(!(l.car instanceof Cons)&&!(l.cdr instanceof Cons))){this.put(prin(l,true));return}
  if(rmar+this.flatc(l)<linel-this.col()){this.printaccross(l,lmar,rmar);return}
  this.put('(');
  var c;
  if(!(l.car instanceof Cons)&&l.cdr instanceof Cons&&l.cdr.cdr instanceof Cons){
    this.put(prin(l.car,true));this.put(' ');c=this.col();
    for(;;){this.prd1(l.cdr,c);l=l.cdr;if(l.cdr instanceof Cons){this.put('\n')}else break}
  }else{
    c=this.col();
    for(;;){this.prd1(l,c);l=l.cdr;if(l instanceof Cons)this.put('\n');else break}
  }
  this.put(')');
};
PP.prototype.prd1=function(l,n){
  var r=l.cdr,rm;
  if(r===null)rm=this.rmar+1;else if(!(r instanceof Cons)){rm=4+this.rmar+prin(r,false).length}else rm=this.rmar;
  var save=this.rmar;this.rmar=rm;
  this.prdf(l.car,n,rm);this.rmar=save;
  if(r!==null&&!(r instanceof Cons)){this.put(' . ');this.put(prin(r,true))}
};
PP.prototype.printaccross=function(l,lmar,rmar){
  this.put('(');
  for(;;){
    if(l===null)break;
    if(!(l instanceof Cons)){this.put('. ');this.put(prin(l,false));break}
    this.prdf(l.car,this.col(),rmar);l=l.cdr;
    if(l!==null)this.put(' ');
  }
  this.put(')');
};
PP.prototype.printprog=function(l,lmar,rmar){
  if(lastc(l).cdr!==null)return false;
  var c=lmar+1,me=this;
  this.put('(');this.put(prin(l.car,false));this.put(' ');this.put(prin(A1(l.cdr),true));
  toArr(l.cdr.cdr).forEach(function(x){if(!(x instanceof Cons)){tab(c,me.port);me.put(prin(x,true))}else me.prdf(x,lmar+6,rmar)});
  this.put(')');return true;
};
PP.prototype.printLambda=function(l,lmar,rmar){
  if(lastc(l).cdr!==null)return false;
  var me=this,k=l.car===Q.lambda?8:9;
  this.put('(');this.put(prin(l.car,false));this.put(' ');this.put(prin(A1(l.cdr),true));
  toArr(l.cdr.cdr).forEach(function(x){me.prdf(x,lmar+k,rmar)});
  this.put(')');this.put('\n');tab(lmar,this.port);return true;
};
PP.prototype.printdef=function(l,lmar,rmar){
  var d=A1(l.cdr&&l.cdr.cdr);
  if(lmar===0&&rmar===0&&A1(l.cdr)&&!(A1(l.cdr) instanceof Cons)&&d instanceof Cons&&l.cdr.cdr.cdr===null&&[Q.lambda,Q.nlambda,Q.macro,Q.lexpr].indexOf(d.car)>=0&&lastc(d).cdr===null){
    var me=this;
    this.put('(def '+prin(A1(l.cdr),false)+'\n  ('+prin(d.car,false)+' '+prin(A1(d.cdr),false)+'\n');
    toArr(d.cdr.cdr).forEach(function(x){me.prdf(x,4,0)});
    this.put('))');return true;
  }
  return false;
};
function ppForm(x,port){var p=new PP(port);p.rmar=0;p.prdf(x,0,0)}
nl('pp',function*(l){ /* pp.l: pp, of functions, values and properties; (P port), (F file) */
  var port=outPort(null),file=null;
  for(;l instanceof Cons;l=l.cdr){
    var c=l.car;
    if(c instanceof Cons){
      if(c.car===S('P'))port=outPort(yield* ev(A1(c.cdr)));
      else if(c.car===S('F')){if(file)closeP(file);file=port=S('outfile').fn.f([A1(c.cdr)])}
      else if(c.car===S('E'))yield* ev(A1(c.cdr));
      else ppForm(c,port);
      continue;
    }
    if(c instanceof Sym&&c.v!==UNB){ppForm(list(Q.setq,c,list(Q.quote,c.v)),port);out('\n',port)}
    if(c instanceof Sym&&c.fn){
      if(c.fn instanceof Bin)out('\npp: function '+c.n+' is machine coded (bcd) ',port);
      else ppForm(list(Q.def,c,c.fn),port);
      out('\n',port);
    }
  }
  if(file){out('\n',file);closeP(file)}
  out('\n',port);
  return T;
});
def('sprint',function(A){ppForm(A[0],outPort(A[1]));return null});

/* ---- showstack and baktrace (common2.l): the forms being evaluated, from the newest ---- */
function stackOf(){var R=FR.slice().reverse();return R}
nl('showstack',function*(){ /* each form with prinlevel 3 and prinlength 4; what the newer one was, as <**> */
  var R=stackOf(),old=null;
  R.forEach(function(f){var nf=old!==null?substEq(S('<**>'),old,f):f;out(prinL(nf,3,4)+'\n');old=f});
  out('\n');return null;
});
nl('baktrace',function*(){
  var R=stackOf();
  R.forEach(function(f){out(' -- ');if(col(null)>65)out('\n');out(prin(f instanceof Cons?f.car:f,true))});
  out('\n');return null;
});
function substEq(n,o,l){if(l===o)return n;if(l instanceof Cons&&containsEq(o,l))return cons(substEq(n,o,l.car),substEq(n,o,l.cdr));return l}
function containsEq(o,l){if(o===l)return true;return l instanceof Cons&&(containsEq(o,l.car)||containsEq(o,l.cdr))}
function prinL(x,lev,lenl){ /* print with prinlevel and prinlength: & for a list too deep, ... for one too long */
  if(!(x instanceof Cons))return prin(x,true);
  if(lev===0)return '&';
  if(x.car===Q.quote&&x.cdr instanceof Cons&&x.cdr.cdr===null)return "'"+prinL(x.cdr.car,lev-1,lenl);
  var s='(',n=lenl-1;
  for(;;){s+=prinL(x.car,lev-1,lenl);x=x.cdr;if(x===null)break;if(n--===0){s+=' ...';break}s+=' ';if(!(x instanceof Cons)){s+='. '+prin(x,true);break}}
  return s+')';
}

var FASL=false,CADDR=0x9EC00; /* a function fasl'd from liszt's .o is compiled code */
function compiled(name,d){
  var b=new Bin(name.n,d.car===Q.nlambda?function*(l){return yield* runLambda(d,[l])}:function*(A){return yield* runLambda(d,A)},{gen:true,nl:d.car===Q.nlambda});
  b.addr=CADDR;CADDR+=0x18*len(d);return b;
}
COND=S('cond').fn;
/* ---- the top level (toplevel.l: franz-top-level) ---- */
S('linel').v=80;S('$ldprint').v=T;S('poport').v=null;S('piport').v=null;S('float-format').v='%.16g';
S('franz-minor-version-number').v='.92';S('ibase').v=10;S('base').v=10;S('prinlevel').v=null;S('prinlength').v=null;
S('lisp-library-directory').v=S('/usr/lib/lisp');S('displace-macros').v=null;S('features').v=null;
['*','**','***','+','++','+++','-'].forEach(function(n){S(n).v=null});
function resetWorld(){ /* each lisp starts as the one on the disk does */
  Object.keys(OB).forEach(function(n){if(!FRESH[n])delete OB[n]});
  Object.keys(FRESH).forEach(function(n){var s=OB[n]||(OB[n]=new Sym(n)),f=FRESH[n];s.v=f.v;s.fn=f.fn;s.pl=f.pl});
  GENSYM=4;NP=0;DEPTH=0;CADDR=0x9EC00;NPLIM=NPMAX-6*25;ESET=0;BRKLEV=0;PROGS=[];CATCHES=[];LEX=[];BQ=0;
}
function* franzTop(){
  out('Franz Lisp, Opus 38.92\n');
  yield* lisprc();
  yield* franzLoop();
}
function* franzLoop(){
  for(;;){
    try{
      BRKLEV=0;
      for(;;){
        out('-> ');
        var form=yield* topRead();
        if(form===Q.eof){
          if(!L.isatty)throw {exitLisp:0};
          out('\nGoodbye\n');throw {exitLisp:0};
        }
        S('-').v=form;
        var v=yield* evTop(form);
        S('+++').v=S('++').v;S('++').v=S('+').v;S('+').v=form;
        S('***').v=S('**').v;S('**').v=S('*').v;S('*').v=v;
        yield* topPrin(v);
      }
    }catch(e){
      if(e instanceof BrkEx){out('\n[Return to top level]\n');continue}
      if(e instanceof Throw||e instanceof GoEx||e instanceof RetEx||e instanceof ErrsetEx){out('\n[Return to top level]\n');continue}
      throw e;
    }
  }
}
function* lisprc(){ /* read-in-lisprc-file: .lisprc or lisprc, .o, .l or bare, in . then $HOME, quietly */
  var dirs=['.',P.env.HOME||''];
  for(var i=0;i<dirs.length;i++)for(var a=0;a<2;a++)for(var b=0;b<3;b++){
    var f=dirs[i]+'/'+['.lisprc','lisprc'][a]+['.o','.l',''][b],n=P.named(f);
    if(!n||n.type!=='f')continue;
    var ld=S('$ldprint').v;S('$ldprint').v=null;
    try{
      ESET++;
      try{yield* loadText(n.lispo||P.bytes(n),f)}
      catch(e){if(e instanceof ErrsetEx){out('Error loading lisp init file '+prin(f,true)+'\n');return}if(e instanceof BrkEx)return;throw e}
      finally{ESET--}
    }finally{S('$ldprint').v=ld}
    return;
  }
}
function runLisp(main,args,name){
  resetWorld();
  L.tty=new Tty();L.t0=Date.now();L.argv=[name].concat(args);
  L.ttyport=new Port({buf:'',pos:0,tty:true,name:null,inp:true});
  L.isatty=!P.stdin();
  drive((function*(){
    try{yield* main()}
    catch(e){
      if(e&&e.exitLisp!==undefined){L.tty.flush();P.status(e.exitLisp);return}
      if(e&&e.coreDump){L.tty.flush();if(P.writeFile('core',[],false)){var n=P.named('core');if(n){delete n.body;n.bin=true;n.size=413696}}P.typeLine(e.coreDump+' (core dumped)');P.status(132);return}
      throw e;
    }
  })(),L.tty,function(){L.pendInt=true});
}
cmd('lisp','/usr/ucb',function(a){runLisp(franzTop,a,'lisp')});

/* ---- liszt (liszt/tlev.l): compiles name.l into name.o, which load then fasl's; -S leaves the assembler's name.s, -x writes
   the cross reference name.x for lxref. With no file it is a lisp of its own. What it writes into name.o here is the source
   (the fasl loader takes its functions as compiled ones); name.s has each function's entry and argument check as liszt
   writes them, with the rest of the code left out ---- */
var LISZT='Liszt vax version 8.39a';
function* walkCalls(x,refs){ /* the functions a form calls, in the order liszt meets them */
  if(!(x instanceof Cons))return;
  var h=x.car;
  if(h instanceof Cons){
    if(h.car===Q.lambda||h.car===Q.nlambda){for(var a=x.cdr;a instanceof Cons;a=a.cdr)yield* walkCalls(a.car,refs);for(var b=h.cdr instanceof Cons?h.cdr.cdr:null;b instanceof Cons;b=b.cdr)yield* walkCalls(b.car,refs)}
    return;
  }
  if(!(h instanceof Sym))return;
  if(h.fn instanceof Bin&&h.fn.mac){var ex;try{ex=yield* macroexpand1(x)}catch(e){ex=x}if(ex!==x){yield* walkCalls(ex,refs);return}}
  if(h===Q.quote)return;
  if(h===Q.function){var f=A1(x.cdr);if(f instanceof Cons)yield* walkCalls(cons(f,null),refs);else if(f instanceof Sym&&refs.indexOf(f)<0)refs.push(f);return}
  if(refs.indexOf(h)<0)refs.push(h);
  var r=x.cdr;
  if(h===Q.cond){for(;r instanceof Cons;r=r.cdr)for(var c=r.car;c instanceof Cons;c=c.cdr)yield* walkCalls(c.car,refs);return}
  if(h===Q.prog){r=r instanceof Cons?r.cdr:null}
  else if(h===Q.setq){for(;r instanceof Cons&&r.cdr instanceof Cons;r=r.cdr.cdr)yield* walkCalls(r.cdr.car,refs);return}
  else if(h===S('do')&&r instanceof Cons&&r.car instanceof Cons){for(var v=r.car;v instanceof Cons;v=v.cdr)if(v.car instanceof Cons)for(var w=v.car.cdr;w instanceof Cons;w=w.cdr)yield* walkCalls(w.car,refs);r=r.cdr;if(r instanceof Cons){for(var t=r.car;t instanceof Cons;t=t.cdr)yield* walkCalls(t.car,refs);r=r.cdr}}
  for(;r instanceof Cons;r=r.cdr)yield* walkCalls(r.car,refs);
}
function* lisztMain(args){
  var tty=L.tty,fl={asm:true,xref:false,verb:true},root=null,rootreal=false,ofile=null,errs=0;
  function msg(s){out(s+'\n')}
  function gerr(ifile,m){msg('?Error: '+ifile+': : '+m);errs++}
  for(var i=0;i<args.length;i++){
    var a=args[i];
    if(a.charAt(0)==='-'){
      for(var j=1;j<a.length;j++){var c=a.charAt(j);
        if(c==='S')fl.asm=false;else if(c==='x')fl.xref=true;else if(c==='q')fl.verb=false;else if(c==='Q')fl.verb=true;
        else if(c==='o'){ofile=args[++i]}else if(c==='e'||c==='i'){i++}
        else if('CmwWTaipFvrcu-'.indexOf(c)<0)gerr('nil','Unknown switch: '+c);}
    }else if(root===null){if(/\.l$/.test(a)){root=a.slice(0,-2)}else{root=a;rootreal=true}}
    else gerr('nil','Extra input file name: '+a);
  }
  if(errs)throw {exitLisp:1};
  if(root===null){gerr('nil','No file for input');throw {exitLisp:1}}
  var ifile=root+'.l',n=P.named(ifile);
  if((!n||n.type!=='f'||P.unread(n).prot)&&rootreal){ifile=root;n=P.named(root)}
  if(!n||n.type!=='f'||P.unread(n).prot){gerr(ifile,"Couldn't open the source file :"+ifile);msg('?Error: '+ifile+': : Compilation aborted due to previous errors');throw {exitLisp:1}}
  var src=P.bytes(n),sfile=fl.asm?null:(ofile||root+'.s');if(fl.asm&&!ofile)ofile=root+'.o';
  if(fl.verb){msg('Compilation begins with '+LISZT);msg('source: '+ifile+', result: '+(fl.asm?ofile:sfile))}
  var p=new Port({buf:src,pos:0,name:ifile,inp:true}),allf=[],funcs=[],evals=[];
  for(;;){
    var x;
    try{x=yield* read(p)}catch(e){if(e instanceof LErr){out(errsetText(e));msg('?Error: '+ifile+': : Lisp error during compilation');throw {exitLisp:1}}throw e}
    if(x===Q.eof)break;
    var y=x;
    for(var k=0;k<20;k++){var z=y instanceof Cons&&y.car!==Q.def?yield* macroexpand1(y):y;if(z===y)break;y=z}
    if(y instanceof Cons&&y.car===Q.def&&A1(y.cdr) instanceof Sym&&A1(y.cdr.cdr) instanceof Cons){
      var name=y.cdr.car,lam=y.cdr.cdr.car;
      if(fl.verb){out(prin(name,true)+'\n')}
      if(lam.car===Q.macro){name.fn=lam;if(fl.verb)msg('%Note: '+ifile+': '+name.n+' macro will not be compiled');continue}
      var refs=[];for(var b=lam.cdr instanceof Cons?lam.cdr.cdr:null;b instanceof Cons;b=b.cdr)yield* walkCalls(b.car,refs);
      allf.unshift(cons(name,cons(lam.car,fromArr(refs.slice().reverse()))));
      funcs.push({name:name,type:lam.car,nargs:len(A1(lam.cdr))});
    }else evals.push(x);
  }
  if(fl.verb){msg('%Note: '+ifile+': Compilation complete');msg('%Note: '+ifile+':  Time: Real: 0:'+(src.length>4000?1:0)+', CPU: 0:'+Math.min(0.9,src.length/40000).toFixed(2)+', GC: 0:0.00 for 0 gcs')}
  if(fl.xref){
    var xf=(ofile?ofile.replace(/\.[^.\/]*$/,''):root)+'.x';
    if(fl.verb)msg('%Note: '+ifile+': Cross reference being generated');
    P.writeFile(xf,[prin(list(S("File"),S(ifile)),true)].concat(allf.map(function(f){return prin(f,true)})),false);
  }
  if(fl.asm){
    if(fl.verb)msg('%Note: '+ifile+': Assembly begins');
    if(P.writeFile(ofile,[],false)){var o=P.named(ofile);if(o){delete o.body;o.bin=true;o.size=600+src.length*3&~3;o.lispo=src}}
    if(fl.verb)msg('%Note: '+ifile+': Assembly completed successfully');
  }else P.writeFile(sfile,asmText(funcs,evals),false);
  throw {exitLisp:0};
}
function asmText(funcs,evals){ /* the .s: each function's entry and argument check (liszt/vax: e-* routines), the tables and the version */
  var L2=[],g=15;
  funcs.forEach(function(f,i){
    var F='F'+('0000'+g++).slice(-5),a='L'+('0000'+g++).slice(-5),b='L'+('0000'+g++).slice(-5),T8='        ';
    L2.push(T8+'.globl  '+F+'  #(fcn '+f.type.n+' '+f.name.n+')',F+':',T8+'.word   0x5c0',T8+'movab   linker,r8',T8+'movl    r7,r10',a+':',
      T8+'subl2   r6,r7',T8+'cmpl    r7,$'+(f.nargs?'-'+4*f.nargs:'0'),T8+'jeql    '+b,T8+'movl    r10,r7',T8+'pushl   $'+(f.nargs*1000+f.nargs+1),T8+'pushl   '+4*i+'(r8)',T8+'calls   $2,_wnaerr',b+':',T8+'ret');
  });
  L2.push('bind_org:','        .set linker_size,       '+funcs.length,'        .set trans_size,        '+funcs.length,'        .long   0','        .long   99','        .long   0','        .long -1','lit_org:');
  funcs.forEach(function(f){L2.push('.asciz "'+f.name.n+'"')});
  evals.forEach(function(e){L2.push('.asciz "'+prin(e,true).replace(/["\\]/g,'\\$&')+'"')});
  L2.push('lit_end:','.data # this is just for documentation ','.asciz "@(#)Compiled by '+LISZT+' on '+cdate()+'"');
  ['decl.l,v 1.8 83/08/28 17:13:00 layer','array.l,v 1.7 83/08/28 17:12:39 layer','vector.l,v 1.11 83/11/22 10:13:48 jkf','datab.l,v 1.5 83/08/28 17:14:27 layer',
   'expr.l,v 1.12 83/09/06 21:46:46 layer','io.l,v 1.16 83/12/06 15:50:22 sklower','funa.l,v 1.11 83/08/28 17:14:35 layer','funb.l,v 1.12 83/08/28 17:14:58 layer',
   'func.l,v 1.13 84/10/18 12:36:57 jkf','tlev.l,v 1.16 84/01/13 15:06:43 jkf','instr.l,v 1.7 84/01/05 18:40:55 jkf','fixnum.l,v 1.14 83/08/28 17:13:38 layer',
   'util.l,v 1.14 83/08/28 17:13:11 layer'].forEach(function(h){L2.push('.asciz "$Header: '+h+' Exp $"')});
  return L2;
}
function* lisztTop(){out(LISZT+' [.92]\n');yield* franzLoop()}
cmd('liszt','/usr/ucb',function(a){runLisp(a.length?function(){return lisztMain(a)}:lisztTop,a,'liszt')});

/* ---- lxref (liszt/lxref.l): the cross reference of the .x files liszt -x wrote ---- */
function* lxrefMain(files){
  var ignorelevel=50,funcs=[],I=new Map(),anno=false;
  function info(s){if(!I.has(s))I.set(s,{home:[],type:[],callers:[]});return I.get(s)}
  if(files.length&&files[0].charAt(0)==='-'&&/^-[0-9]+$/.test(files[0])){ignorelevel=+files[0].slice(1);files=files.slice(1)}
  for(var i=0;i<files.length;i++){
    var name=files[i];
    if(name==='-d')continue;
    if(name==='-a'){anno=true;continue}
    if(anno)continue;
    var fname=/\.l$/.test(name)?name.slice(0,-1)+'x':name,n=P.named(fname);
    if(!n||n.type!=='f')n=P.named(fname+'.x');
    if(!n||n.type!=='f'||P.unread(n).prot){out("Couldn't open "+name+'\n');continue}
    var p=new Port({buf:P.bytes(n),pos:0,inp:true}),first;
    try{first=yield* read(p)}catch(e){first=null}
    if(!(first instanceof Cons)||first.car!==S('File')){out('File '+name+' is not a valid cross reference file\n');continue}
    var filenm=A1(first.cdr);
    for(;;){
      var jj;try{jj=yield* read(p)}catch(e){break}
      if(jj===Q.eof||jj===null)break;
      var caller=jj.car;if(!I.has(caller))funcs.unshift(caller);
      var ci=info(caller);ci.home.unshift(filenm);ci.type.unshift(A1(jj.cdr));
      for(var kk=jj.cdr.cdr;kk instanceof Cons;kk=kk.cdr){var ce=kk.car;if(!I.has(ce))funcs.unshift(ce);info(ce).callers.unshift([caller,filenm])}
    }
  }
  if(anno)throw {exitLisp:0};
  funcs.sort(function(a,b){var x=pname(a),y=pname(b);return x<y?-1:x>y?1:0});
  funcs.forEach(function(name){
    var f=info(name),home=f.home.slice(),type=f.type.slice(),callers=f.callers.slice();
    if(callers.length<ignorelevel)callers.sort(function(a,b){var x=pname(a[0]),y=pname(b[0]);return x<y?-1:x>y?1:0});
    if(!home.length){
      if(name.fn){type=[name.fn instanceof Bin?S(name.fn.nl?'nlambda':name.fn.mac?'macro':'lambda'):name.fn.car];home=[S('Franz-initial')]}
      else home=[S('Undefined')];
    }
    var s=pname(name)+'\t';
    if(type.length<2)s+=patomStr(type[0]===undefined?null:type[0])+'\t'+patomStr(home[0]);
    else{s+='Mult def: ';type.forEach(function(t,k){s+=patomStr(t)+' in '+patomStr(home[k])+', '})}
    if(!callers.length)s+='\t*** Unreferenced ***';
    out(s+'\n\t');
    if(callers.length>=ignorelevel)out('Called by '+callers.length+' functions');
    else{
      var width=8;
      callers.forEach(function(c,k){
        var calle=pname(c[0]),same=home.some(function(h){return pname(h)===pname(c[1])}),w=same?calle.length+2:calle.length+6+pname(c[1]).length;
        if((width+=w)>78){out('\n\t');width=8+w}
        out(same?calle:calle+' in '+pname(c[1]));
        if(k<callers.length-1)out(', ');
      });
    }
    out('\n\n');
  });
  throw {exitLisp:0};
}
function* lxrefTop(){out('Lxref - lisp cross reference program\n');yield* franzLoop()}
cmd('lxref','/usr/ucb',function(a){runLisp(a.length?function(){return lxrefMain(a)}:lxrefTop,a,'lxref')});

/* =====================================================================================================================
   fp (ucb/fp): Berkeley FP v4.2. The scanner (scanner.l), the parser with its contexts and its stack of one (parser.l), the
   main loop and its syntax errors with the caret under where the parse stopped (fpMain.l), the ) commands (utils.l), the
   functional forms and primitives (codeGen.l, primFp.l), tracing and the dynamic statistics (fpMeasures.l) and the pretty
   printer of results (fpPP.l). in_buf keeps what was read, as the scanner keeps it, for the error line and for pfn and save
   ===================================================================================================================== */
var FP=null; /* the session */
function FPErr(v){this.v=v} /* a (err$$ ...) thrown to parse$err, or eof$$ */
var FPBOT={bottom:true}; /* bottom thrown up to bottom$up: the result is ? */
var Tsym=S('T'),Fsym=S('F'),QM=S('?');
var BUILTINS='out tl id atom eq not and or xor null iota sin asin cos acos log exp mod first last front pick concat pair split reverse distl distr length trans while apndl apndr tlr rotl rotr'.split(' ');
var RSRVD='+-,>!%&*/:=@{}()[]?~TF;#';
var NUMDELIM=',]@:})-; \t\n'; /* the characters that may end a selector's number */
function fpS(n){return intern(n)}
function* fGetc(){ /* Getc: a character, kept in in_buf (but not white space at its start) */
  var p=FP.infile||L.ttyport,c=yield* getc(p);
  if(c===null)throw new FPErr('eof$$');
  if(!(FP.inbuf.length===0&&' \t\n'.indexOf(c)>=0))FP.inbuf.push(c);
  if(!FP.infile&&FP.ptport&&!(FP.inbuf.length===0&&' \t\n'.indexOf(c)>=0))FP.ptport.text+=c;
  return c;
}
function* fPeek(){var c=yield* peekc(FP.infile||L.ttyport);return c}
function* fTyi(){var c=yield* getc(FP.infile||L.ttyport);if(c!==null&&!FP.infile&&FP.ptport)FP.ptport.text+=c;return c}
function isAlpha(c){return c!==null&&/^[A-Za-z]$/.test(c)}
function isDigit(c){return c!==null&&/^[0-9]$/.test(c)}
function* getNum(first){ /* get_num$ */
  var n=first.charCodeAt(0)-48;
  for(;;){var c=yield* fPeek();if(c!==null&&NUMDELIM.indexOf(c)>=0)return n;if(!isDigit(c))throw new FPErr(['err$$','badnum']);n=n*10+((yield* fGetc()).charCodeAt(0)-48)}
}
function* twoKind(c2,dbl,sing){var c=yield* fPeek();if(c===c2){yield* fGetc();return dbl}return sing}
function* getTkn(){ /* get_tkn: the next token */
  for(;;){
    var c=yield* fGetc();
    if(isAlpha(c)){
      var nm=c;for(;;){var d=yield* fPeek();if(isAlpha(d)||isDigit(d)||d==='_')nm+=yield* fGetc();else break}
      if(nm==='while')return 'while$$';
      return {t:BUILTINS.indexOf(nm)>=0?'builtin$$':'defined$$',v:nm};
    }
    if(isDigit(c))return {t:'select$$',v:yield* getNum(c)};
    if(' \t\n'.indexOf(c)>=0)continue;
    if(c==='#'){yield* clrTeol();continue}
    switch(c){
    case '[':return 'lbrack$$';case ']':return 'rbrack$$';case '{':return 'lbrace$$';case '}':return 'rbrace$$';
    case '(':return 'lparen$$';case ')':return 'rparen$$';case '@':return 'compos$$';case '!':return 'insert$$';
    case '|':return 'ti$$';case '&':return 'alpha$$';case ';':return 'semi$$';case ':':return 'colon$$';case ',':return 'comma$$';
    case '+':if(isDigit(yield* fPeek()))return {t:'select$$',v:yield* getNum('0')};return {t:'builtin$$',v:'plus'};
    case '*':return {t:'builtin$$',v:'times'};case '/':return {t:'builtin$$',v:'div'};case '=':return {t:'builtin$$',v:'eq'};
    case '-':if(isDigit(yield* fPeek()))return {t:'select$$',v:-(yield* getNum('0'))};return yield* twoKind('>','arrow$$',{t:'builtin$$',v:'sub'});
    case '>':return yield* twoKind('=',{t:'builtin$$',v:'ge'},{t:'builtin$$',v:'gt'});
    case '<':return yield* twoKind('=',{t:'builtin$$',v:'le'},{t:'builtin$$',v:'lt'});
    case '~':return yield* twoKind('=',{t:'builtin$$',v:'ne'},{t:'badtkn$$',v:'~'});
    case '%':{var v=yield* getObj(false);if(v instanceof FPErr)throw v;return {t:'constant$$',v:v}}
    }
    throw new FPErr(['err$$','bad_char',c]);
  }
}
function* clrTeol(){ /* # to the end of the line is a comment */
  for(;;){var c=yield* fGetc();if(c==='\n')break}
  if(!FP.indef)FP.inbuf=[];
  if(!FP.infile&&!FP.indef)out('      ');
}
/* ---- objects: read with fp's readtable, where each of the characters of RSRVD is a symbol by itself and < reads a sequence ---- */
function* objTok(){ /* the Lisp read of read_inp: an atom, a reserved character, or a whole <...> */
  var p=FP.infile||L.ttyport,c;
  do{c=yield* getc(p);if(c===null)return Q.eof}while(' \t\n\r'.indexOf(c)>=0);
  if(c==='<')return {seq:true};
  if(RSRVD.indexOf(c)>=0)return fpS(c);
  var s=c;
  for(;;){var d=yield* getc(p);if(d===null)break;if(' \t\n\r<'.indexOf(d)>=0||RSRVD.indexOf(d)>=0){unget(p);break}s+=d}
  var a=atomOf(s);return a===null?S('nil'):a;
}
function* readInp(){
  var c=yield* objTok();
  if(c&&c.seq)return yield* readit();
  if(c===Q.eof)throw new FPErr('eof$$');
  var ob=prin(c,false).split(''),car=FP.inbuf[FP.inbuf.length-1];
  if(car!=='<'&&car!=='>'&&c!==fpS('>'))ob.unshift(' ');
  FP.inbuf.push.apply(FP.inbuf,ob);
  return c;
}
function* readit(){ /* the < macro: elements up to >, commas left out */
  FP.inbuf.push(' ');FP.inbuf.push('<');
  var R=[];
  for(;;){
    var x;try{x=yield* getObj(true)}catch(e){if(e instanceof FPErr)x=e;else throw e}
    if(x===fpS('>'))return fromArr(R);
    if(x instanceof FPErr)throw new FPErr(['err$$','bad_obj',x.v]);
    if(x!==fpS(','))R.push(x);
  }
}
function chkBot(x){if(x instanceof Cons)return chkBot(x.car)||chkBot(x.cdr);return x===QM}
function* getObj(seq){ /* get_obj: an object, ? if it holds bottom, or an error */
  var x=yield* readInp();
  if(chkBot(x))return QM;
  if(x===Tsym||x===Fsym)return x;
  if(x===fpS(',')||x===fpS('>')){if(seq)return x;throw new FPErr(['err$$','bad_comma'])}
  if(x===fpS('+')||x===fpS('-')){
    if(isDigit(yield* fPeek())){
      var z;try{z=yield* getObj(false)}catch(e){if(e instanceof FPErr)throw new FPErr(['err$$','bad_num',e.v]);throw e}
      if(!isNum(z))throw new FPErr(['err$$','bad_num',z]);
      return x===fpS('+')?z:gsub(0,z);
    }
    throw new FPErr(['err$$','bad_num',x]);
  }
  if(x instanceof Sym&&isDigit(x.n.charAt(0)))throw new FPErr(['err$$','bad_num',x]);
  if(x instanceof Sym&&x.n.length===1&&RSRVD.indexOf(x.n)>=0)throw new FPErr(['err$$','bad_obj',x]);
  return x;
}
/* ---- the parser (parser.l): each parse has its own stk, of one, and its context ---- */
var PF=[];
function stkOf(){return PF[PF.length-1]}
function Push(v){var f=stkOf();if(f.flag==='while$$'){if(f.wslen===0){f.stk=v;f.wslen=1}else if(f.wslen===1){f.stk=[f.stk,v];f.wslen=2}else throw new FPErr(['err$$','bad_while','Push'])}else f.stk=v}
function Pop(){var f=stkOf();if(f.stk===null)throw new FPErr(['err$$','stk_emp']);var t=f.stk;if(f.flag==='while$$'){if(f.wslen===1){f.stk=null;f.wslen=0;return t}if(f.wslen===2){f.stk=t[0];f.wslen=1;return t[1]}throw new FPErr(['err$$','bad_while','Pop'])}f.stk=null;return t}
function H(){return new Hunk(Array.prototype.slice.call(arguments))}
function tkType(t){return typeof t==='string'?t:t.t}
var CTX_PUSH=['top_lev','constr$$','lparen$$','arrow$$','semi$$','while$$'],CTX_RET=['compos$$','alpha$$','insert$$','ti$$'];
function* parse(flag){
  PF.push({stk:null,wslen:0,flag:flag});
  try{
    for(;;){
      var tkn=yield* getTkn(),t=tkType(tkn);
      if(t==='badtkn$$')throw new FPErr(['err$$','badtkn',tkn.v]);
      var r=yield* action(t,tkn,flag),f=stkOf();
      if(r===null)throw new FPErr(['err$$','illeg']);
      if(r==='cmd$$')return r;
      if(r.k==='return')return r.done?{done:r.v}:r.v;
      if(r.k==='Push'){
        if(flag==='while$$'){if(f.wslen<2)Push(r.v);else throw new FPErr(['err$$','bad_whl'])}
        else if(f.stk===null)Push(r.v);else throw new FPErr(['err$$','stk_ful']);
      }else if(r.k!=='nothing')throw new FPErr(['err$$','fatal2']);
    }
  }finally{PF.pop()}
}
function* nested(t){ /* (*catch '(parse$err end_while end_condit) (parse tkn)) and trap_err */
  try{return yield* parse(t)}
  catch(e){if(e&&e.endForm)return e.endForm;throw e}
}
function frmHnk(){var A=Array.prototype.slice.call(arguments);return new Hunk(A)}
function* action(t,tkn,flag){
  var f=stkOf(),inP=CTX_PUSH.indexOf(flag)>=0,inR=CTX_RET.indexOf(flag)>=0;
  switch(t){
  case 'lbrace$$':if(flag!=='top_lev')return null;if(FP.indef)throw new FPErr(['err$$','ill_lbrace']);yield* getDef();return {k:'nothing'};
  case 'rbrace$$':
    if(flag!=='top_lev'&&flag!=='semi$$')return null;
    if(!FP.indef)throw new FPErr(['err$$','ill_rbrace']);
    if(f.stk===null)throw new FPErr(['err$$','stk_emp']);
    if(!FP.infile){for(;;){var c=yield* fTyi();if(c==='\n'||c===null)break}}
    if(flag==='semi$$')return {k:'fatal'};
    return {k:'return',v:Pop()};
  case 'lparen$$':
    if(flag==='while$$'){if(f.wslen===2)throw new FPErr(['err$$','ill_lpar']);return {k:'Push',v:yield* nested('lparen$$')}}
    if(!inP&&!inR)return null;
    if(f.stk!==null)throw new FPErr(['err$$','ill_lpar']);
    var v=yield* nested('lparen$$');return {k:inR?'return':'Push',v:v};
  case 'rparen$$':
    if(flag==='lparen$$'||flag==='semi$$')return {k:'return',v:Pop()};
    if(flag==='while$$'){var b=Pop(),a=Pop();return {k:'return',v:[a,b]}}
    if(flag==='top_lev'){if(f.stk!==null)throw new FPErr(['err$$','unbalparen']);if(!FP.infile)return yield* getCmd();out('commands may not be issued from a file\n');return 'cmd$$'}
    return null;
  case 'alpha$$':case 'insert$$':case 'ti$$':
    if(!inP&&!inR)return null;
    if(flag==='while$$'?f.wslen===2:f.stk!==null)throw new FPErr(['err$$','ill_'+t]);
    var sub=yield* parse(t);return {k:inR?'return':'Push',v:frmHnk(fpS(t),sub)};
  case 'compos$$':
    if(!inP&&flag!=='compos$$')return null;
    var left=Pop(),right=yield* parse('compos$$');return {k:'Push',v:frmHnk(fpS('compos$$'),left,right)};
  case 'comma$$':if(flag==='constr$$')return {k:'return',v:Pop()};if(flag==='semi$$')return {k:'fatal'};return null;
  case 'lbrack$$':if(!inP&&!inR)return null;return {k:inR?'return':'Push',v:yield* getConstr()};
  case 'rbrack$$':if(flag==='constr$$')return {k:'return',done:true,v:f.stk===null?null:Pop()};if(flag==='semi$$')return {k:'fatal'};return null;
  case 'defined$$':case 'builtin$$':
    if(!inP&&!inR)return null;
    return {k:inR?'return':'Push',v:fpS(tkn.v+(t==='defined$$'?'_fp':'$fp'))};
  case 'select$$':case 'constant$$':
    if(!inP&&flag!=='compos$$'&&flag!=='alpha$$')return null;
    var hk=t==='select$$'?H(fpS('select$$'),tkn.v):H(fpS('constant$$'),list(Q.quote,tkn.v));
    return {k:inP?'Push':'return',v:hk};
  case 'colon$$':if(flag==='top_lev'){if(FP.indef)throw new FPErr(['err$$','ill_appl']);return {k:'return',v:Pop()}}if(flag==='semi$$')return {k:'fatal'};return null;
  case 'arrow$$':if(flag!=='lparen$$')return null;yield* getCondit();return null;
  case 'semi$$':if(flag==='arrow$$')return {k:'return',v:Pop()};return null;
  case 'while$$':if(flag!=='lparen$$')return null;if(f.stk!==null)throw new FPErr(['err$$','bad_while']);yield* getWhile();return null;
  }
  return null;
}
function* getCondit(){var q=yield* parse('arrow$$'),r=yield* parse('semi$$');throw {endForm:frmHnk(fpS('condit$$'),Pop(),q,r)}}
function* getWhile(){var r=yield* parse('while$$');throw {endForm:frmHnk(fpS('while$$'),r[0],r[1])}}
function* getDef(){
  FP.indef=true;
  var d=yield* getTkn();
  if(tkType(d)==='builtin$$')throw new FPErr(['err$$','redef']);
  if(tkType(d)!=='defined$$')throw new FPErr(['err$$','bad_nam']);
  FP.fnName=d.v+'_fp';
}
function* getConstr(){
  var f=stkOf();
  if(f.flag==='while$$'){if(f.wslen===2)throw new FPErr(['err$$','bad_whl'])}else if(f.stk!==null)throw new FPErr(['err$$','bad_constr']);
  var L2=[];
  for(;;){
    var v=yield* parse('constr$$');
    if(v&&v.done!==undefined){L2.push(v.done);return new Hunk([fpS('constr$$')].concat(L2))}
    L2.push(v);
  }
}

/* ---- running a function: bottom is thrown; a recursion too deep is "non-terminating" (the namestack, as in lisp) ---- */
function bottom(){throw FPBOT}
function fpName(t){ /* mName: what the statistics call a function */
  if(t instanceof Sym)return t;
  return fpS(t.v[0].n.replace(/\$\$$/,'$fp'));
}
function printName(n){
  if(n instanceof Sym){var s=n.n,k=s.lastIndexOf('$');if(k>=0)return s.slice(0,k);k=s.lastIndexOf('_');if(k>=0)return s.slice(0,k)}
  if(typeof n==='string')return '"'+n+'"';
  return putObj(n);
}
function putObj(o){if(o===null)return '<>';if(!(o instanceof Cons))return prin(o,false);return '<'+toArr(o).map(putObj).join(' ')+'>'}
function incTimes(n){var m=FP.M.get(n);if(m)m.times++}
function incSize(n,s){var m=FP.M.get(n);if(m&&m.size!==undefined)m.size+=s}
function incArg(n,a){var m=FP.M.get(n);if(!m||!m.args)return;var e=m.args.find(function(x){return equal(x[0],a)});if(e)e[1]++;else m.args.push([a,1])}
function size(x){return x instanceof Cons?len(x):1}
var NSU=39; /* the argument stack each level of a user function takes, its forms run by the interpreter */
function* fpRun(t,x){ /* apply the function t to x */
  if(++TICK>2000){TICK=0;yield {tick:true}}
  if(L.pendInt){L.pendInt=false;throw {fpBreak:true}}
  if(t instanceof Sym){
    var n=t.n;
    if(/_fp$/.test(n)){
      var d=FP.fns.get(n);
      if(!d){if(FP.ptport&&!FP.infile)FP.ptport.text+='\n';out('\n'+n.slice(0,-3)+' not defined\n');bottom()}
      var np0=NP;NP+=NSU;if(NP>=NPLIM)throw {fpNonTerm:true};
      try{
        if(FP.dyn&&FP.traced.indexOf(n)>=0){incTimes(n);incSize(n,size(x))}
        if(FP.traced.indexOf(n)>=0){
          FP.level++;printLevel();out(' >Enter> '+n.slice(0,-3)+' [');out(dsp(x));out(']\n');
          var r=yield* fpRun(d,x);
          printLevel();out(' <EXIT<  '+n.slice(0,-3)+'  ');out(dsp(r));out('\n');
          return r;
        }
        return yield* fpRun(d,x);
      }finally{NP=np0}
    }
    var pf=PRIM[n];
    if(!pf){bottom()}
    return pf(x);
  }
  if(!(t instanceof Hunk))bottom();
  var k=t.v[0].n,v=t.v,dyn=FP.dyn;
  switch(k){
  case 'select$$':{
    var s=v[1];if(s===0)bottom();
    if(!(x===null||x instanceof Cons))bottom();
    if(dyn){incArg('select$fp',s);incTimes('select$fp');incSize('select$fp',size(x))}
    var L2=len(x);
    if(s>0){if(s>L2)bottom();return nthcdr(s-1,x).car}
    if(-s>L2)bottom();return nthcdr(L2+s,x).car;
  }
  case 'constant$$':{var c=v[1].cdr.car;if(c===QM)bottom();if(dyn){incArg('constant$fp',c);incTimes('constant$fp');incSize('constant$fp',size(x))}return c}
  case 'compos$$':{
    if(dyn){incArg('compos$fp',fpName(v[1]));incArg('compos$fp',fpName(v[2]));incTimes('compos$fp');incSize('compos$fp',size(x))}
    var y=yield* fpRun(v[2],x);return yield* fpRun(v[1],y);
  }
  case 'constr$$':{
    var fns=v.slice(1);
    if(dyn){fns.forEach(function(g){incArg('constr$fp',fpName(g))});var m=FP.M.get('constr$fp');m.funargno+=fns.length;incTimes('constr$fp');incSize('constr$fp',size(x))}
    if(fns.length===1&&fns[0]===null)return null;
    var save=FP.level,R=[];
    for(var i=0;i<fns.length;i++){var rr=yield* fpRun(fns[i],x);FP.level=save;R.push(rr)}
    FP.level=save;return fromArr(R);
  }
  case 'condit$$':{
    if(dyn){incArg('condit$fp',fpName(v[1]));incArg('condit$fp',fpName(v[2]));incArg('condit$fp',fpName(v[3]));incTimes('condit$fp');incSize('condit$fp',size(x))}
    var z=yield* fpRun(v[1],x);
    if(z===Tsym)return yield* fpRun(v[2],x);
    if(z===Fsym)return yield* fpRun(v[3],x);
    bottom();
  }
  case 'alpha$$':{
    if(dyn){incArg('alpha$fp',fpName(v[1]));incTimes('alpha$fp');incSize('alpha$fp',size(x))}
    if(x===null)return null;if(!(x instanceof Cons))bottom();
    var sv=FP.level,A=[];
    for(var c2=x;c2 instanceof Cons;c2=c2.cdr){FP.level=sv;A.push(yield* fpRun(v[1],c2.car))}
    FP.level=sv;return fromArr(A);
  }
  case 'insert$$':{
    if(dyn){incArg('insert$fp',fpName(v[1]));incTimes('insert$fp');incSize('insert$fp',size(x))}
    if(!(x===null||x instanceof Cons))bottom();
    if(x===null){var u=UNIT[v[1] instanceof Sym?v[1].n:''];if(u===undefined)bottom();return u}
    var B=toArr(x).reverse(),acc=B[0];
    for(var j=1;j<B.length;j++)acc=yield* fpRun(v[1],list(B[j],acc));
    return acc;
  }
  case 'ti$$':{
    if(dyn){incArg('ti$fp',fpName(v[1]));incTimes('ti$fp');incSize('ti$fp',size(x))}
    if(!(x===null||x instanceof Cons))bottom();
    return yield* treeIns(v[1],toArr(x));
  }
  case 'while$$':{
    if(dyn){incArg('while$fp',fpName(v[1]));incArg('while$fp',fpName(v[2]));incTimes('while$fp');incSize('while$fp',size(x))}
    var rs=x;
    for(;;){var p=yield* fpRun(v[1],rs);if(p===Fsym)return rs;if(p===QM)bottom();rs=yield* fpRun(v[2],rs)}
  }
  }
  bottom();
}
function* treeIns(fn,A){
  if(!A.length){var u=UNIT[fn instanceof Sym?fn.n:''];if(u===undefined)bottom();return u}
  if(A.length===1)return A[0];
  if(A.length===2)return yield* fpRun(fn,fromArr(A));
  var n=Math.floor(A.length/2+0.5),sv=FP.level;
  FP.level=sv+1;var r1=yield* treeIns(fn,A.slice(0,n));
  FP.level=sv+1;var r2=yield* treeIns(fn,A.slice(n));
  FP.level=sv;return yield* fpRun(fn,list(r1,r2));
}
function printLevel(){var s='';for(var c=1;c!==FP.level&&c<10000;c++)s+=c%2?'|':' ';out(s+FP.level)}
function dsp(o){if(o===null)return '<>';if(!(o instanceof Cons))return patomStr(o);return '<'+toArr(o).map(dsp).join(' ')+'>'}
var UNIT={plus$fp:0,sub$fp:0,times$fp:1,div$fp:1,and$fp:Tsym,or$fp:Fsym,xor$fp:Fsym};
function okPair(x,typ){return x instanceof Cons&&len(x)===2&&!(x.car instanceof Cons)&&!(x.cdr.car instanceof Cons)&&x.car!==null&&x.cdr.car!==null&&typ(x.car)&&typ(x.cdr.car)}
function boolp(x){return x===Tsym||x===Fsym}
function isL(x){return x===null||x instanceof Cons}
var PRIM={};
function prim(n,f,sz){PRIM[n+'$fp']=function(x){if(FP.dyn){incTimes(n+'$fp');if(sz)incSize(n+'$fp',size(x))}return f(x)}}
prim('plus',function(x){return okPair(x,isNum)?gadd(x.car,x.cdr.car):bottom()});
prim('sub',function(x){return okPair(x,isNum)?gsub(x.car,x.cdr.car):bottom()});
prim('times',function(x){return okPair(x,isNum)?gmul(x.car,x.cdr.car):bottom()});
prim('div',function(x){if(!okPair(x,isNum)||zerop(x.cdr.car))bottom();return gquo(x.car,x.cdr.car)});
prim('and',function(x){return okPair(x,boolp)?(x.car===Fsym?Fsym:x.cdr.car):bottom()});
prim('or',function(x){return okPair(x,boolp)?(x.car===Tsym?Tsym:x.cdr.car):bottom()});
prim('xor',function(x){return okPair(x,boolp)?(x.car===x.cdr.car?Fsym:Tsym):bottom()});
prim('not',function(x){return boolp(x)?(x===Tsym?Fsym:Tsym):bottom()});
function rel(n,t){prim(n,function(x){return okPair(x,isNum)?(t(cmpn(x.car,x.cdr.car))?Tsym:Fsym):bottom()})}
rel('lt',function(c){return c<0});rel('le',function(c){return c<=0});rel('ge',function(c){return c>=0});rel('gt',function(c){return c>0});
prim('eq',function(x){return x instanceof Cons&&len(x)===2?(equal(x.car,x.cdr.car)?Tsym:Fsym):bottom()});
prim('ne',function(x){return x instanceof Cons&&len(x)===2?(equal(x.car,x.cdr.car)?Fsym:Tsym):bottom()});
prim('tl',function(x){return x instanceof Cons?x.cdr:bottom()},true);
prim('tlr',function(x){if(!isL(x))bottom();if(len(x)===1)return null;var A=toArr(x);A.pop();return fromArr(A)},true);
prim('id',function(x){return x},true);
prim('out',function(x){fpPP(x);out('\n');return x});
prim('atom',function(x){return x instanceof Cons?Fsym:Tsym},true);
prim('null',function(x){return x===null?Tsym:Fsym},true);
prim('reverse',function(x){if(x===null)return null;if(!(x instanceof Cons))bottom();return fromArr(toArr(x).reverse())},true);
prim('distl',function(x){if(!(x instanceof Cons))bottom();var y=x.car,z=x.cdr;if(z!==null){if(!(z instanceof Cons)||len(z)!==1||!isL(z.car))bottom();z=z.car}return fromArr(toArr(z).map(function(u){return list(y,u)}))},true);
prim('distr',function(x){if(!(x instanceof Cons))bottom();var y=x.car,z=x.cdr;if(y!==null){if(!(y instanceof Cons))bottom();z=z instanceof Cons?z.car:null}return fromArr(toArr(y).map(function(u){return list(u,z)}))},true);
prim('length',function(x){return isL(x)?len(x):bottom()},true);
prim('apndl',function(x){return x instanceof Cons&&len(x)===2&&isL(x.cdr.car)?cons(x.car,x.cdr.car):bottom()},true);
prim('apndr',function(x){return x instanceof Cons&&len(x)===2&&isL(x.car)?append2(x.car,x.cdr):bottom()},true);
prim('rotl',function(x){if(x===null)return null;if(!(x instanceof Cons))bottom();if(len(x)===1)return x;return append2(x.cdr,list(x.car))},true);
prim('rotr',function(x){if(x===null)return null;if(!(x instanceof Cons))bottom();if(len(x)===1)return x;var A=toArr(x);A.unshift(A.pop());return fromArr(A)},true);
prim('trans',function(x){
  if(!isL(x)||!toArr(x).every(function(r){return r instanceof Cons}))bottom();
  if(x===null)return null;
  var R=toArr(x).map(toArr),n=R[0].length;if(!R.every(function(r){return r.length===n}))bottom();
  var O=[];for(var i=0;i<n;i++)O.push(fromArr(R.map(function(r){return r[i]})));return fromArr(O);
},true);
prim('first',function(x){return isL(x)?(x===null?null:x.car):bottom()},true);
prim('last',function(x){if(x===null)return null;return x instanceof Cons?lastc(x).car:bottom()},true);
prim('front',function(x){if(!(x instanceof Cons))bottom();var A=toArr(x);A.pop();return fromArr(A)},true);
prim('pick',function(x){
  if(!(x instanceof Cons))bottom();var s=x.car,y=x.cdr instanceof Cons?x.cdr.car:null;
  if(typeof s!=='number'||s===0||(x.cdr instanceof Cons&&x.cdr.cdr!==null))bottom();
  if(FP.dyn){incTimes('select$fp');incSize('select$fp',size(y))}
  if(!isL(y))bottom();var n=len(y);
  if(s>0){if(s>n)bottom();return nthcdr(s-1,y).car}
  if(-s>n)bottom();return nthcdr(n+s,y).car;
});
prim('concat',function(x){if(!isL(x))bottom();var R=[];toArr(x).forEach(function(l){if(!isL(l))bottom();R.push.apply(R,toArr(l))});return fromArr(R)},true);
prim('pair',function(x){if(!(x instanceof Cons))bottom();var A=toArr(x),R=[];for(var i=0;i<A.length;i+=2)R.push(fromArr(A.slice(i,i+2)));return fromArr(R)},true);
prim('split',function(x){if(!(x instanceof Cons))bottom();var A=toArr(x);if(A.length===1)return list(x,null);var m=Math.floor(A.length/2+0.5);return list(fromArr(A.slice(0,m)),fromArr(A.slice(m)))},true);
prim('iota',function(x){if(x===QM)return x;if(typeof x!=='number'||x<0)bottom();var R=[];for(var i=1;i<=x;i++)R.push(i);return fromArr(R)});
function libf(n,f,ok){prim(n,function(x){return isNum(x)&&(!ok||ok(fl(x)))?new Flo(f(fl(x))):bottom()})}
libf('sin',Math.sin);libf('cos',Math.cos);libf('exp',Math.exp);
libf('asin',Math.asin,function(v){return Math.abs(v)<=1});libf('acos',Math.acos,function(v){return Math.abs(v)<=1});
libf('log',Math.log,function(v){return v>=0});
prim('mod',function(x){if(!okPair(x,isNum))bottom();var a=x.car,b=x.cdr.car;if(zerop(b))bottom();var r=rem(a,b);return r});

/* ---- the pretty printer of results (fpPP.l: prDF, printAccross) ---- */
function fpPP(x){out('\n');prDF(x,0,0);out('\n')}
var RM=0;
function prDF(l,lmar,rmar){
  var save=RM;RM=rmar;
  try{
    if(lmar>50&&flatcF(l)>100){out('\n; <<<<< start back on the left <<<<<');prDF(l,5,0);out('\n; >>>>> continue on the right >>>>>\n');return}
    tab(lmar,null);
    if(!(l instanceof Cons)){out(l===null?'<>':prin(l,true));return}
    if(rmar+flatcF(l)<80-col(null)){printAccross(l,lmar,rmar)}
    else{
      out('<');var c;
      if(!(l.car instanceof Cons)&&l.car!==null&&l.cdr instanceof Cons&&l.cdr.cdr instanceof Cons){
        out(prin(l.car,true));out(' ');c=col(null);
        for(;;){prD1(l.cdr,c);l=l.cdr;if(l.cdr instanceof Cons)out('\n');else break}
      }else{
        c=col(null);
        for(;;){prD1(l,c);l=l.cdr;if(l instanceof Cons)out('\n');else break}
      }
    }
    out('>');
  }finally{RM=save}
}
function prD1(l,n){var r=l.cdr;prDF(l.car,n,r===null?RM+1:!(r instanceof Cons)?4+RM+prin(r,false).length:RM)}
function printAccross(l,lmar,rmar){out('<');for(;l!==null;){prDF(l.car,col(null),rmar);l=l.cdr;if(l!==null)out(' ')}}
function flatcF(l){return prin(l,false).length} /* flatc of the Lisp list, as fpPP measures it */

/* ---- the ) commands (utils.l) ---- */
var HELP=['fsave <file>\t\t\tSame as csave except without pretty-printing','cload <file>\t\t\tLoad Lisp code from a file (may be compiled)',
  'csave <file>\t\t\tOutput Lisp code for all user-defined fns','debug on/off\t\t\tTurn debugger output on/off','help\t\tThis text',
  'script open/close/append [file] Open or close a script-file','timer on/off\t\t\tTurn timer on/off','trace on/off <fn1> ...\t\tStart/Stop exec trace of <fn1> ...',
  'stats on/off/reset/print [file] collect and output dynamic stats','fns\t\t\t\tList all functions','delete <fn1> ...\t\tDelete <fn1> ...',
  'pfn <fn1> ...\t\t\tPrint source text of <fn1> ...','save <file>\t\t\tSave defined fns in <file>','load <file>\t\t\tRedirect input from <file>'];
function* getCmd(){
  var names=[],cur='';
  for(;;){var c=yield* fPeek();if(c==='\n'||c===null){yield* fTyi();break}yield* fTyi();if(c===' '||c==='\t'){if(cur){names.push(cur);cur=''}}else cur+=c}
  if(cur)names.push(cur);
  if(!names.length){out('\nIllegal Command\n');return 'cmd$$'}
  var cmd=names[0],args=names.slice(1),f=CMDS_FP[cmd];
  if(!f){out('\nIllegal Command\n');return 'cmd$$'}
  yield* f(args);return 'cmd$$';
}
function srcText(n){var e=FP.sources.find(function(s){return s[0]===n});return e?e[1].join(''):null}
var CMDS_FP={
  load:function*(a){if(!a.length){out('\nmust supply a file\n');return}var n=P.named(a[0]+'.fp');if(!n||n.type!=='f'||P.unread(n).prot)n=P.named(a[0]);if(!n||n.type!=='f'||P.unread(n).prot){out("\nCan't open file\n");return}FP.infile=new Port({buf:P.bytes(n),pos:0,inp:true,name:a[0]})},
  save:function*(a){
    if(!a.length){out('\nYou must supply a file\n');return}
    var t='\n';FP.sources.forEach(function(s){t+=s[1].join('')+'\n\n'});t+='\n\n';
    var L2=t.split('\n');L2.pop();if(!P.writeFile(a[0],L2,false))out("\nCan't open file\n");
  },
  pfn:function*(a){a.forEach(function(n){out('\n');var s=srcText(n);if(s===null)out(n+' is not defined');else out(s);out('\n\n')})},
  delete:function*(a){a.forEach(function(n){var i=FP.sources.findIndex(function(s){return s[0]===n});if(i<0){out(n+': No such fn\n');return}FP.sources.splice(i,1);FP.fns.delete(n+'_fp');var k=FP.traced.indexOf(n+'_fp');if(k>=0)FP.traced.splice(k,1)})},
  fns:function*(){
    out('\n');
    if(!FP.sources.length)return;
    var names=FP.sources.map(function(s){return s[0]}).sort();
    names.forEach(function(nm){
      if(FP.traced.indexOf(nm+'_fp')>=0)nm+='@';
      var oldn=col(null),nl=false;if(nm.length+col(null)>80){out('\n');nl=true}
      out(nm);var vv=13-((col(null)-(nl?0:oldn))%12);
      if(80<col(null)+vv)out('\n');else out(' '.repeat(vv));
    });
    out('\n\n');
  },
  timer:function*(a){var d=a[0];if(d==='on'){FP.timeIt=true;out('\nTiming applications turned on\n')}else if(d==='off'){FP.timeIt=false;out('\nTiming applications turned off\n')}else out('\nBad Timing Mode\n');out('\n')},
  debug:function*(a){var d=a[0];if(d==='on'){FP.debug=true;out('\nDebug flag Set\n')}else if(d==='off'){FP.debug=false;out('\nDebug flag Reset\n')}else out('\nBad Debug Mode\n');out('\n')},
  help:function*(){out('\n\t\tCommands are:\n');HELP.slice().reverse().forEach(function(h){out('\n'+h)});out('\n')},
  script:function*(a){
    var m=a[0];
    if(m==='open'){if(!a[1]){out('\nNo Script-file specified\n')}else{if(!P.writeFile(a[1],[],false)){out("\nCan't open Script-file\n")}else{out('\nOpening Script File\n');if(FP.ptport)closeP(FP.ptport);FP.ptport=new Port({name:a[1],outp:true,text:'',col:0})}}}
    else if(m==='append'){var n=P.named(a[1]||'');if(!a[1]||!P.writeFile(a[1],[],true)){out("\nCan't open Script-file\n")}else{out('\nAppending to Script File\n');if(FP.ptport)closeP(FP.ptport);FP.ptport=new Port({name:a[1],outp:true,text:n?P.bytes(n):'',col:0})}}
    else if(m==='close'){if(FP.ptport)closeP(FP.ptport);FP.ptport=null;out('\nClosing Script File\n')}
    else out('\nBad Script Mode\n');
    out('\n');
  },
  stats:function*(a){
    var o=a[0];
    if(o==='on'){out('\n\nStats collection turned on\n\n\n');if(!FP.dyn){FP.dyn=true;FP.traced=[]}else out('\n\nDynamics statistic collection in progress\n\n')}
    else if(o==='off'){out('\n\nStats collection turned off\n\n\n');FP.traced=[];FP.dyn=false}
    else if(o==='reset'){out('\n\nClearing stats\n\n\n');yield* dontLose();initStats()}
    else if(o==='print')printMeasures(a[1]);
    else out('\nBad Stats Option\n\n');
  },
  trace:function*(a){
    var m=a[0],ns=a.slice(1).map(function(n){return n+'_fp'});
    if(m==='on')ns.forEach(function(n){
      if(FP.traced.indexOf(n)>=0){out(n.slice(0,-3)+' is already being traced\n');return}
      if(!FP.fns.has(n)){out("Can't trace the undefined fn "+n.slice(0,-3)+'.\n');return}
      FP.traced.push(n);FP.M.delete(n);FP.order.unshift(n);FP.M.set(n,{times:0,size:0});
    });
    else if(m==='off')ns.forEach(function(n){var k=FP.traced.indexOf(n);if(k<0){out(n.slice(0,-3)+' is not being traced\n');return}FP.traced.splice(k,1)});
    else out('\nBad Trace Mode\n');
  },
  lisp:function*(){out('\nBreak nil\n');yield* breakLoop(null,null)}, /* (break): Lisp's break loop; ^D leaves it */
  csave:function*(a){yield* lispSave(a,true)},fsave:function*(a){yield* lispSave(a,false)},
  cload:function*(a){
    if(!a.length){out('must supply a file\n');return}
    var f=P.named(a[0])?a[0]:P.named(a[0]+'.o')?a[0]+'.o':null;
    if(!f){out('\n'+a[0]+': No such File\n');return}
    try{yield* loadFile(f)}catch(e){if(!(e instanceof LErr))throw e}
  }
};
function* lispSave(a,pretty){ /* csave and fsave: each function as the Lisp that codeGen.l makes of it */
  if(!a.length){out('must supply a file\n');return}
  if(!P.writeFile(a[0],[],false)){out("\nCan't open file\n");return}
  var port=new Port({name:a[0],outp:true,text:'',col:0});
  out('(declare (special DynTraceFlg level))\n',port);
  FP.sources.forEach(function(s){
    var nm=s[0]+'_fp',code=list(Q.lambda,list(S('x')),list(S('funcall'),list(Q.quote,FP.fns.get(nm)),S('x')));
    if(pretty){ppForm(list(Q.def,S(nm),code),port);out('\n',port)}
    else out('\n(def '+nm+'\n'+prin(code,true)+')\n',port);
    out("(eval-when (load) (putprop 'sources '"+prin(fromArr(s[1].slice().reverse().map(function(c){return c.charCodeAt(0)})),true)+" '"+s[0]+'))\n',port);
  });
  out('\n',port);closeP(port);
}
function initStats(){ /* initStats: the measures, in fpMacs.l's order */
  var M=new Map(),order=[];
  function add(n,o){M.set(n,o);order.push(n)}
  ['plus','sub','times','div','and','or','xor','not','lt','le','eq','ge','gt','ne','iota'].forEach(function(n){add(n+'$fp',{times:0})});
  ['select','tl','tlr','id','atom','null','reverse','distl','distr','length','apndl','apndr','rotl','rotr','trans','first','last','front','pick','concat','pair','split'].forEach(function(n){add(n+'$fp',{times:0,size:0})});
  ['sin','asin','cos','acos','log','exp','mod'].forEach(function(n){add(n+'$fp',{times:0})});
  ['alpha','insert','constant','condit','constr','compos','while','ti'].forEach(function(n){add(n+'$fp',{times:0,size:0})});
  M.get('constr$fp').funargno=0;
  ['select','alpha','insert','constant','condit','constr','compos','while','ti'].forEach(function(n){M.get(n+'$fp').args=[]});
  FP.M=M;FP.order=order;
}
function goodStats(){return FP.order.some(function(n){var m=FP.M.get(n);return m&&m.times})}
function* dontLose(){
  if(!goodStats())return;
  out('output dynamic statistics? ');
  var t=yield* rdTok(L.ttyport),resp=t.t==='a'?prin(t.v,false).charAt(0):t.t;
  yield* fTyi();
  if(resp==='y'){
    out('File: ');var c=yield* fPeek(),f=null;
    if(c!=='\n'){var t2=yield* rdTok(L.ttyport);f=t2.t==='a'?pname(t2.v):null}
    yield* fTyi();printMeasures(f);
  }
}
function printMeasures(file){
  var port=null;
  if(file){if(!P.writeFile(file,[],true)){out('\nCannot open statFile\n');return}var n=P.named(file);port=new Port({name:file,outp:true,text:n?P.bytes(n):'',col:0})}
  FP.order.forEach(function(nm){
    var m=FP.M.get(nm);if(!m||!m.times)return;
    out(printName(fpS(nm))+':',port);
    out('\ttimes\t'+m.times,port);
    if(m.size!==undefined)out('\tsize\t'+m.size,port);
    if(m.funargno!==undefined)out('\tfunargno\t'+m.funargno,port);
    if(m.args){
      out('\n\n\t\t\tFunctional Args\n\t\tName\t\t\tTimes\n',port);
      m.args.forEach(function(e){out('\t\t'+printName(e[0])+'\t\t\t'+e[1]+'\n',port)});
    }
    out('\n\n',port);
  });
  if(port){out('\n',port);closeP(port)}
}

/* ---- the main loop (fpMain.l) ---- */
function* syntaxErr(){
  var tb='';
  if(FP.indef&&FP.inbuf[FP.inbuf.length-1]==='}'){
    for(;;){var c=yield* fTyi();if(c===null||c==='\n')break}
    synErrMsg();pIndic();return;
  }
  if(FP.indef){
    var e=null;
    for(;;){var c2=yield* fPeek();if(c2===null||c2==='}'||c2==='\n'){if(c2==='}'){tb+=c2;e=yield* fTyi()}else if(c2==='\n')e=yield* fTyi();synErrMsg();out(tb);pIndic();break}tb+=yield* fTyi()}
    if(e==='\n'&&FP.infile){
      var tb2='';
      for(;;){var c3=yield* fPeek();if(c3===null||c3==='}'){if(c3==='}')tb2+=yield* fTyi();out(tb2+'\n');if(c3==='}'){for(;;){var c4=yield* fTyi();if(c4===null||c4==='\n')break}}break}tb2+=yield* fTyi()}
    }
    return;
  }
  for(;;){var c5=yield* fPeek();if(c5===null||c5==='\n'){yield* fTyi();synErrMsg();out(tb);pIndic();break}tb+=yield* fTyi()}
}
function synErrMsg(){out('\nSyntax Error:\n\n'+FP.inbuf.join(''))}
function pIndic(){var b=FP.inbuf,k=b.lastIndexOf('\n'),n=b.length-(k+1);out('\n'+' '.repeat(Math.max(0,n-1))+'^\n');if(!FP.infile)out('\n')}
function* fpLoop(){
  for(;;){
    var tree;
    try{tree=yield* parse('top_lev')}
    catch(e){if(e instanceof FPErr)tree=e;else if(e&&e.endForm)tree=e.endForm;else throw e}
    if(tree instanceof FPErr&&tree.v==='eof$$'&&!FP.infile){out('\n');yield* dontLose();throw {exitLisp:0}}
    if(!(tree instanceof FPErr&&tree.v==='eof$$')){
      if(FP.debug){out(prin(tree==='cmd$$'?S('cmd$$'):tree instanceof FPErr?fromArr([].concat(tree.v).map(function(x){return typeof x==='string'?S(x):x})):tree===null?null:tree,true)+'\n')}
      if(tree!=='cmd$$'){
        if(!(tree instanceof FPErr)&&!(tree&&tree.done!==undefined)){
          var nm=FP.fnName;
          var k=FP.traced.indexOf(nm);if(k>=0)FP.traced.splice(k,1);
          FP.fns.set(nm,tree);
          if(FP.indef){
            var u=nm.slice(0,-3);out('{'+u+'}\n');
            var ex=FP.sources.find(function(s){return s[0]===u});
            if(ex)ex[1]=FP.inbuf.slice();else FP.sources.unshift([u,FP.inbuf.slice()]);
          }else{
            var arg;
            try{arg=yield* getObj(false)}catch(e2){if(e2 instanceof FPErr)arg=e2;else throw e2}
            if(arg instanceof FPErr)yield* syntaxErr();
            else if(arg===QM)out('\n?\n');
            else{
              var t0=Date.now(),r;
              try{r=yield* fpRun(fpS(nm),arg)}
              catch(e3){if(e3===FPBOT)r=QM;else throw e3}
              fpPP(r);
              if(FP.timeIt){var w=(Date.now()-t0)/1000;out('\ncpu + gc [wc] = '+rt(w*0.6)+' + '+rt(0)+' ['+rt(Math.floor(w))+']\n\n')}
            }
          }
        }else yield* syntaxErr();
      }
    }
    if(FP.indef)FP.fnName='tmp$$_fp';
    if(FP.infile&&tree instanceof FPErr&&tree.v==='eof$$'){out('      ');FP.infile=null}
    else if(!FP.infile&&!(tree instanceof FPErr&&tree.v==='eof$$'))out('      ');
    FP.level=0;FP.inbuf=[];FP.indef=false;
  }
}
function rt(v){var x=Math.floor(v*100)/100;return fltStr(x)}
function* fpTop(){
  FP={inbuf:[],indef:false,fnName:'tmp$$_fp',infile:null,level:0,debug:false,timeIt:false,dyn:false,traced:[],fns:new Map(),sources:[],ptport:null};
  initStats();
  out('\nFP, v. 4.2, (4/28/83)\n      ');
  for(;;){
    try{yield* fpLoop()}
    catch(e){
      if(e instanceof BrkEx){out('\n[Return to top level]\n\n      ');FP.indef=false;FP.infile=null;FP.fnName='tmp$$_fp';FP.inbuf=[];FP.level=0;continue}
      if(e&&(e.fpNonTerm||e.fpBreak)){ /* handlers.l: break-err-handler on NAMESTACK OVERFLOW, break-resp on ^C; then (reset) and res_fp */
        NP=0;NPLIM=NPMAX-6*25;
        out(e.fpBreak?'\n\n\u0007       [break]\n\n?\n':'\nnon-terminating\n\n?\n');
        out('\n[Return to top level]\n');
        out('\n      ');
        FP.indef=false;FP.infile=null;FP.fnName='tmp$$_fp';FP.inbuf=[];FP.level=0;
        continue;
      }
      throw e;
    }
  }
}
cmd('fp','/usr/ucb',function(a){runLisp(fpTop,a,'fp')});

/* where the compiled code of each function is: the C kernel's (franz/sysat.c) low in the text, the compiled Lisp library's above */
var KERNEL=' car cdr eval asin acos atan cos sin sqrt exp log lsh rot random atom apply funcall lexpr-funcall return cons cadr caar cddr caddr cdddr cadddr cddddr caddddr nthelem eq equal numberp dtpr bcdp portp arrayp get_pname rplaca rplacd set infile outfile terpr print close patom pntlen read ratom readc truename implode maknam concat uconcat putprop get getd putd prog quote function go *catch errset status sstatus err-with-message *throw reset break exit def null and or setq cond list load nwritn mapcar maplist mapcan mapcon assq mapc map flatc alphalessp drain ncons remob not plus add times difference quotient + - * / 1+ 1- ^ < mod minus absval add1 sub1 greaterp lessp zerop minusp onep sum product do progv progn prog2 oblist baktrace tyi tyipeek untyi tyo zapline aexplode aexplodec aexploden arg setarg showstack ascii boole type fix float fact readlist plist setplist eval-when intern ptime gensym remprop symbolp stringp getenv makunbound haulong boundp maknum cxr rplacx hunksize hunk-to-list probef substring substringn character-index time-string gc ';
var ADDRS={car:0xAF62,append:0x5967F};
Object.keys(OB).forEach(function(n){
  var s=OB[n];if(!(s.fn instanceof Bin))return;
  var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;
  s.fn.addr=ADDRS[n]||(KERNEL.indexOf(' '+n+' ')>=0?0x9000+h%0x3000*2:0x40000+h%0x20000*2);
});
var FRESH=(function(){var m={};Object.keys(OB).forEach(function(n){var s=OB[n];m[n]={v:s.v,fn:s.fn,pl:s.pl}});return m})();

})(window.Phosphor);
