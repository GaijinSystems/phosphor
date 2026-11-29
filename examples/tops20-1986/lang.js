/* PHOSPHOR-9 terminal: machine "tops20-1986", the language programs in SYS: doing their work: FORTRAN-20 (FORTRA)
   and MACRO-10 (MACRO) compile a source file into a .REL file, LINK loads .REL files into a program and starts it or
   saves it as an .EXE file, and the EXEC's COMPILE, LOAD, EXECUTE and DEBUG drive them, compiling only a source newer
   than its .REL. The programs run here: FORTRAN through FOROTS's terminal and disk I/O, MACRO on a small PDP-10 that
   knows the common instructions and the JSYSes PSOUT, PBOUT, PBIN, NOUT, NIN, RESET and HALTF.
   The languages are subsets. FORTRAN: the fixed form (and the TAB form), PROGRAM, SUBROUTINE, FUNCTION (typed or not),
   statement functions, INTEGER, REAL, DOUBLE PRECISION, LOGICAL, CHARACTER*n, DIMENSION, PARAMETER, COMMON, DATA,
   IMPLICIT, EXTERNAL, SAVE, assignment, the arithmetic, logical and block IF, DO loops (and DO WHILE, END DO), GO TO
   (plain and computed), CONTINUE, CALL, RETURN, STOP, PAUSE, END, READ, WRITE, PRINT, TYPE and ACCEPT with FORMAT
   (I, F, E, D, G, L, A, X, T, H, quoted text, /, $, P and repeated groups) or list-directed, OPEN and CLOSE of disk
   files, and the intrinsic functions. A REAL has the PDP-10's 27-bit fraction and a DOUBLE PRECISION the KL10's 62
   bits, worked exactly. MACRO: labels, =, the instruction set's common part, literals, ASCIZ, ASCII, EXP, XWD, IOWD,
   BYTE, POINT, BLOCK, TITLE, SEARCH, END. Loaded the first time one of them runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The messages and the layout of what the compilers, LINK and FOROTS type are those of FORTRAN-20 V11, MACRO 53 and
   LINK 6 under TOPS-20 7.1 (the Panda distribution under KLH10); the code is new. */
Phosphor.setup(function(P){
'use strict';
var T=P.tops20;if(!T)return;
var up=T.up,err=T.err;
function say(L){P.say(L)}
function line(s){P.typeLine(s)}

/* =================================================================================================================
   Numbers: INTEGER is 36 bits; REAL a JS number held to 27 bits of fraction; DOUBLE PRECISION a BigInt fraction of
   62 bits and a binary exponent, worked exactly
   ================================================================================================================= */
var TWO35=34359738368,IMAX=TWO35-1,FMAX=1.7014118346046923e38,FMIN=1.4693679385278594e-39;
function iw(x){if(x>=-TWO35&&x<TWO35&&Number.isInteger(x))return x;if(!isFinite(x))return x>0?IMAX:-IMAX;return Number(BigInt.asIntN(36,BigInt(Math.trunc(x))))}
function frexp(a){var e=Math.floor(Math.log2(a));if(Math.pow(2,e)>a)e--;else if(Math.pow(2,e+1)<=a)e++;return e} /* 2^e <= a < 2^e+1 */
function fr(x){ /* to a REAL */
  if(x===0||!isFinite(x))return x===0?0:x;
  var a=Math.abs(x),e=frexp(a),s=Math.pow(2,26-e),r=Math.round(a*s)/s;
  return x<0?-r:r;
}
function DP(m,e){this.m=m;this.e=e} /* m * 2^e */
var B0=BigInt(0),B1=BigInt(1),B2=BigInt(2),B5=BigInt(5),B10=BigInt(10);
function blen(m){return m===B0?0:m.toString(2).length}
function dn(m,e){ /* normalized to 62 bits, rounded */
  if(m===B0)return new DP(B0,0);
  var neg=m<B0;if(neg)m=-m;
  var b=blen(m);
  if(b>62){var sh=BigInt(b-62),q=m>>sh,r=m-(q<<sh),half=B1<<(sh-B1);if(r>=half)q+=B1;m=q;e+=b-62;if(blen(m)>62){m>>=B1;e++}}
  else if(b<62){m<<=BigInt(62-b);e-=62-b}
  return new DP(neg?-m:m,e);
}
function dpOf(x){ /* a JS number, exactly */
  if(x instanceof DP)return x;
  if(x===0)return new DP(B0,0);
  var a=Math.abs(x),e=frexp(a),m=BigInt(a*Math.pow(2,52-e));
  return dn(x<0?-m:m,e-52);
}
function dpNum(d){if(d.m===B0)return 0;return Number(d.m)*Math.pow(2,d.e)}
function dpAdd(a,b){if(a.m===B0)return b;if(b.m===B0)return a;if(a.e<b.e){var t=a;a=b;b=t}var k=a.e-b.e;if(k>130)return a;return dn((a.m<<BigInt(k))+b.m,b.e)}
function dpNeg(a){return new DP(-a.m,a.e)}
function dpMul(a,b){return dn(a.m*b.m,a.e+b.e)}
function dpDiv(a,b){return dn((a.m<<BigInt(70))/b.m,a.e-70-b.e)}
function dpCmp(a,b){var d=dpAdd(a,dpNeg(b)).m;return d>B0?1:d<B0?-1:0}
function dpParse(s){ /* a decimal number, read exactly */
  var m=String(s).toUpperCase().match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[EDQ]([+-]?\d+))?$/);
  if(!m)return new DP(B0,0);
  var ds=(m[2]||'')+(m[3]||''),k=(+m[4]||0)-(m[3]||'').length,N=BigInt(ds||'0'),r;
  if(N===B0)return new DP(B0,0);
  if(k>=0)r=dn(N*B10**BigInt(k),0);
  else{var D=B10**BigInt(-k),s2=Math.max(0,80+blen(D)-blen(N));r=dn((N<<BigInt(s2))/D,-s2)}
  return m[1]==='-'?dpNeg(r):r;
}
function exact(v){ /* {neg, ds, ex}: v = 0.ds x 10^ex, ds without trailing zeros ('' for zero) */
  var d=dpOf(v),m=d.m,e=d.e,neg=m<B0;if(neg)m=-m;
  if(m===B0)return {neg:false,ds:'',ex:0};
  var s,ex;
  if(e>=0){s=(m<<BigInt(e)).toString();ex=s.length}
  else{s=(m*B5**BigInt(-e)).toString();ex=s.length+e}
  s=s.replace(/0+$/,'');
  return {neg:neg,ds:s,ex:ex};
}
function rsig(x,n){ /* n significant digits, rounded */
  if(!x.ds)return {neg:x.neg,ds:'0'.repeat(n),ex:0,zero:true};
  var ds=x.ds,ex=x.ex;
  if(ds.length<=n)return {neg:x.neg,ds:ds+'0'.repeat(n-ds.length),ex:ex};
  var h=ds.slice(0,n),up1=ds.charCodeAt(n)>=53;
  if(up1){h=(BigInt(h)+B1).toString();if(h.length>n){h=h.slice(0,n);ex++}}
  return {neg:x.neg,ds:h,ex:ex};
}
function rfix(x,d){ /* the value times 10^d, rounded to a whole number: a digit string */
  if(!x.ds)return '0';
  var at=x.ex+d; /* digits of ds before the point */
  if(at<0)return '0';
  var ds=x.ds;
  if(ds.length<=at)return ds+'0'.repeat(at-ds.length);
  var h=ds.slice(0,at)||'0';
  if(ds.charCodeAt(at)>=53)h=(BigInt(h)+B1).toString();
  return h.replace(/^0+(?=\d)/,'');
}

/* ---------- the edit descriptors, as FOROTS writes them ---------- */
function stars(w){return '*'.repeat(w)}
function fI(v,w,m,ctx){
  var s=String(Math.abs(v));
  if(m!==undefined){while(s.length<m)s='0'+s;if(m===0&&v===0)s=''}
  if(v<0)s='-'+s;
  if(w===undefined)w=Math.max(15,s.length);
  if(s.length>w){ctx.conv();return stars(w)}
  return s.padStart(w);
}
function fF(v,w,d,k,ctx){
  var x=exact(v),sc=k||0;if(sc)x={neg:x.neg,ds:x.ds,ex:x.ex+sc};
  var N=rfix(x,d),ip=N.length>d?N.slice(0,N.length-d):'',fp=N.length>d?N.slice(N.length-d):N.padStart(d,'0');
  var zero=!/[1-9]/.test(N),neg=x.neg&&!zero;
  var s=(ip||'0')+'.'+fp;
  if((neg?1:0)+s.length>w&&!ip)s='.'+fp;
  if(neg)s='-'+s;
  if(s.length>w){ctx.conv();return stars(w)}
  return s.padStart(w);
}
function fE(v,w,d,e,ch,k,ctx){
  k=k||0;
  var x=exact(v),nd=k>0?d+1:d+k,r,ex,mant;
  if(nd<=0){ctx.conv();return stars(w)}
  r=rsig(x,nd);ex=r.zero?0:r.ex-k;
  if(k>0)mant=r.ds.slice(0,k)+'.'+r.ds.slice(k);
  else mant='0.'+'0'.repeat(-k)+r.ds;
  var ae=Math.abs(ex),es;
  if(e){es=String(ae).padStart(e,'0');if(es.length>e){ctx.conv();return stars(w)}es=ch+(ex<0?'-':'+')+es}
  else if(ae<=99)es=ch+(ex<0?'-':'+')+String(ae).padStart(2,'0');
  else es=(ex<0?'-':'+')+String(ae);
  var s=mant+es,neg=r.neg&&!r.zero;
  if((neg?1:0)+s.length>w&&/^0\./.test(s))s=s.slice(1);
  if(neg)s='-'+s;
  if(s.length>w){ctx.conv();return stars(w)}
  return s.padStart(w);
}
function fG(v,w,d,e,ch,k,ctx){
  var x=exact(v),r=rsig(x,d);
  if(!x.ds||r.ex>=0&&r.ex<=d){ /* 0.1 <= |v| < 10^d: F, and blanks where the exponent would be */
    var n=e?e+2:4,dd=x.ds?d-r.ex:d-1;
    return fF(v,w-n,dd,0,ctx)+' '.repeat(n);
  }
  return fE(v,w,d,e,ch||'E',k,ctx);
}
/* list-directed output: a REAL as 1PG15.7, a DOUBLE PRECISION as 1PG25.17 (E with one more digit), trimmed */
function ldNum(v,t){
  var n=t==='D'?17:7,x=exact(v);
  if(!x.ds)return '0.'+'0'.repeat(n)+(t==='D'?'E+00':'E+00');
  var r=rsig(x,n);
  if(r.ex>=0&&r.ex<=n){
    var ip=r.ds.slice(0,r.ex)||'0',fp=r.ds.slice(r.ex);
    if(r.ex===0)fp=r.ds;
    return (x.neg?'-':'')+ip+'.'+fp;
  }
  r=rsig(x,n+1);
  var ex=r.ex-1,ae=Math.abs(ex);
  return (x.neg?'-':'')+r.ds.charAt(0)+'.'+r.ds.slice(1)+'E'+(ex<0?'-':'+')+(ae<=99?String(ae).padStart(2,'0'):String(ae));
}

/* =================================================================================================================
   FORTRAN-20: the source into statements, the statements into program units
   ================================================================================================================= */
function Ferr(code,msg,noLine){this.code=code;this.msg=msg;this.noLine=noLine}
function fstmts(L,diag){ /* the lines of a file into statements: {label, text, line, raw} */
  var out=[],cur=null;
  L.forEach(function(raw,i){
    raw=String(raw).replace(/\r$/,'');
    var l=raw.replace(/\s+$/,'');
    if(!l.trim()||/^[CcDd*!]/.test(l))return;
    var lab,body,cont;
    var t=l.indexOf('\t');
    if(t>=0&&t<6&&/^[ 0-9]*$/.test(l.slice(0,t))){lab=l.slice(0,t).trim();body=l.slice(t+1);cont=false;if(!lab&&/^[1-9]/.test(body)){cont=true;body=body.slice(1)}}
    else{
      var lf=l.slice(0,5),bad=lf.match(/[^ 0-9]/);
      if(bad){diag({line:i+1,raw:raw.replace(bad[0],'?'),code:'ICL',msg:'Illegal character '+bad[0]+' in label field'});return}
      lab=lf.trim();var c6=l.charAt(5);cont=c6!==''&&c6!==' '&&c6!=='0';body=l.slice(6);
    }
    body=body.slice(0,66);
    body=stripBang(body);
    if(cont&&cur){cur.text+=body;return}
    cur={label:lab,text:body,line:i+1,raw:raw};out.push(cur);
  });
  return out;
}
function stripBang(s){var q=false;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==="'")q=!q;else if(c==='!'&&!q)return s.slice(0,i)}return s}
function squeeze(s){ /* blanks out, capitals, outside quotes */
  var o='',q=false;
  for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==="'"){q=!q;o+=c;continue}if(q){o+=c;continue}if(c===' '||c==='\t')continue;o+=c.toUpperCase()}
  return o;
}
var DOTOPS=/^\.(EQ|NE|LT|LE|GT|GE|AND|OR|NOT|EQV|NEQV|XOR|TRUE|FALSE)\./;
function lex(s){ /* a squeezed statement into tokens */
  var T=[],i=0,m;
  while(i<s.length){
    var r=s.slice(i),c=r.charAt(0);
    if(c==="'"){var j=1,v='';for(;;){if(j>=r.length){var q=new Ferr('CQL','No closing quote in character constant');q.more=[['FWE','Found statement end when expecting identifier']];throw q}if(r.charAt(j)==="'"){if(r.charAt(j+1)==="'"){v+="'";j+=2;continue}break}v+=r.charAt(j);j++}T.push({t:'s',v:v});i+=j+1;continue}
    if((m=r.match(DOTOPS))){var w=m[1];T.push(w==='TRUE'||w==='FALSE'?{t:'l',v:w==='TRUE'}:{t:'o',v:'.'+w+'.'});i+=m[0].length;continue}
    if((m=r.match(/^(\d+)H/))&&T.length&&/^[(,*\/]$/.test(T[T.length-1].v)&&+m[1]>0){var n=+m[1];T.push({t:'s',v:r.substr(m[0].length,n)});i+=m[0].length+n;continue} /* Hollerith */
    if((m=r.match(/^(\d+\.?\d*|\.\d+)([EDQ][+-]?\d+)?/))){
      var num=m[0];
      var dm=num.match(/^(\d+)\.$/);
      if(dm&&DOTOPS.test(r.slice(dm[1].length))){num=dm[1]} /* 5.EQ. */
      else if(/^\d+\.[A-Z]/.test(r)&&DOTOPS.test(r.slice(r.indexOf('.')))){num=r.match(/^\d+/)[0]}
      var isD=/D/.test(num),isR=/[.EQ]/.test(num);
      T.push({t:'n',v:num,ty:isD?'D':isR?'R':'I'});i+=num.length;continue;
    }
    if((m=r.match(/^[A-Z$][A-Z0-9$_]*/))){T.push({t:'id',v:m[0]});i+=m[0].length;continue}
    if(r.slice(0,2)==='**'||r.slice(0,2)==='//'){T.push({t:'o',v:r.slice(0,2)});i+=2;continue}
    if('+-*/(),=:'.indexOf(c)>=0){T.push({t:'o',v:c});i++;continue}
    throw new Ferr('ICS','Illegal character '+c+' in statement');
  }
  return T;
}
function Toks(T){this.T=T;this.i=0}
Toks.prototype={
  peek:function(k){return this.T[this.i+(k||0)]},
  next:function(){return this.T[this.i++]},
  is:function(v){var t=this.T[this.i];return !!t&&t.t!=='s'&&t.v===v},
  eat:function(v){if(this.is(v)){this.i++;return true}return false},
  end:function(){return this.i>=this.T.length},
  want:function(v,what){if(!this.eat(v))this.fail(what||'"'+v+'"');},
  fail:function(what){throw new Ferr('FWE','Found '+this.found()+' when expecting '+what)},
  found:function(){var t=this.T[this.i];if(!t)return 'statement end';if(t.t==='s')return '"'+"'"+t.v+"'"+'"';return '"'+(t.t==='l'?(t.v?'.TRUE.':'.FALSE.'):t.v)+'"'},
  id:function(){var t=this.T[this.i];if(!t||t.t!=='id')this.fail('identifier');this.i++;return t.v}
};
/* expressions: {k, ty, ...}; types I R D L C */
var PREC=[['.EQV.','.NEQV.','.XOR.'],['.OR.'],['.AND.'],['.NOT.'],['.EQ.','.NE.','.LT.','.LE.','.GT.','.GE.'],['//'],['+','-'],['*','/'],['**']];
function Unit(kind,name){this.blk=[];this.unterm=[];this.scal={};this.lline={};this.fmtref={};this.kind=kind;this.name=name;this.vars={};this.stmts=[];this.labels={};this.formats={};this.sf={};this.args=[];this.type=null;this.clen=null;this.implicit={};this.common={};this.data=[];this.ext={};this.used={};this.refl={};this.loc=0}
function implicitType(u,n){var c=n.charAt(0);if(P.has(u.implicit,c))return u.implicit[c];return /[I-N]/.test(c)?{t:'I'}:{t:'R'}}
function V(u,n){ /* a variable, declared or not */
  if(!P.has(u.vars,n)){var it=implicitType(u,n);u.vars[n]={name:n,ty:it.t,len:it.len||1}}
  return u.vars[n];
}
var INTR={ /* name: [result type or '=' (as the argument) or '>' (generic), arity (-n: at least n)] */
  ABS:['=',1],IABS:['I',1],DABS:['D',1],MOD:['=',2],AMOD:['R',2],DMOD:['D',2],MAX:['=',-2],MAX0:['I',-2],AMAX1:['R',-2],DMAX1:['D',-2],AMAX0:['R',-2],MAX1:['I',-2],
  MIN:['=',-2],MIN0:['I',-2],AMIN1:['R',-2],DMIN1:['D',-2],AMIN0:['R',-2],MIN1:['I',-2],INT:['I',1],IFIX:['I',1],IDINT:['I',1],REAL:['R',1],FLOAT:['R',1],SNGL:['R',1],
  DBLE:['D',1],DFLOAT:['D',1],NINT:['I',1],IDNINT:['I',1],ANINT:['=',1],DNINT:['D',1],AINT:['=',1],DINT:['D',1],SQRT:['=',1],DSQRT:['D',1],SIN:['=',1],DSIN:['D',1],
  COS:['=',1],DCOS:['D',1],TAN:['=',1],DTAN:['D',1],ASIN:['=',1],DASIN:['D',1],ACOS:['=',1],DACOS:['D',1],ATAN:['=',1],DATAN:['D',1],ATAN2:['=',2],DATAN2:['D',2],
  EXP:['=',1],DEXP:['D',1],LOG:['=',1],ALOG:['R',1],DLOG:['D',1],LOG10:['=',1],ALOG10:['R',1],DLOG10:['D',1],SINH:['=',1],COSH:['=',1],TANH:['=',1],
  SIGN:['=',2],ISIGN:['I',2],DSIGN:['D',2],DIM:['=',2],IDIM:['I',2],DPROD:['D',2],LEN:['I',1],INDEX:['I',2],CHAR:['C',1],ICHAR:['I',1],
  LGE:['L',2],LGT:['L',2],LLE:['L',2],LLT:['L',2],RAN:['R',1],SQRTF:['R',1]
};
var ARGTY={ALOG:'R',ALOG10:'R',FLOAT:'R',IFIX:'R',IABS:'I',AMOD:'R',DMOD:'D',DABS:'D',DSQRT:'D',DSIN:'D',DCOS:'D',DTAN:'D',DATAN:'D',DEXP:'D',DLOG:'D',DLOG10:'D',IDINT:'D',SNGL:'D',DFLOAT:'I',
  ISIGN:'I',IDIM:'I',MAX0:'I',MIN0:'I',AMAX1:'R',AMIN1:'R',DMAX1:'D',DMIN1:'D',AMAX0:'I',AMIN0:'I',MAX1:'R',MIN1:'R',IDNINT:'D',DNINT:'D',DINT:'D',DSIGN:'D',DATAN2:'D'};
function rank(t){return {I:1,R:2,D:3}[t]||0}
function cnv(e,ty){if(e.ty===ty||!rank(ty))return e;if(e.k==='c'&&e.ty!=='C'&&e.ty!=='L')return {k:'c',ty:ty,v:convV(e.v,e.ty,ty)};return {k:'cv',ty:ty,e:e}}
function convV(v,f,t){
  if(f===t)return v;
  if(t==='I')return f==='D'?iw(Math.trunc(dpNum(v))):iw(Math.trunc(v));
  if(t==='R')return f==='D'?fr(dpNum(v)):fr(v);
  if(t==='D')return dpOf(v);
  return v;
}
function parseExpr(X,u,lev){
  lev=lev||0;
  if(lev>=PREC.length)return primary(X,u);
  var ops=PREC[lev];
  if(ops[0]==='.NOT.'){if(X.eat('.NOT.')){var e=parseExpr(X,u,lev);return {k:'not',ty:'L',e:e}}return parseExpr(X,u,lev+1)}
  if(ops[0]==='+'){ /* unary + - at the start of a term */
    var neg=false,a;
    if(X.is('-')||X.is('+')){neg=X.next().v==='-';a=parseExpr(X,u,lev+1);if(neg)a=neg1(a)}
    else a=parseExpr(X,u,lev+1);
    while(X.is('+')||X.is('-')){var op=X.next().v;var b=parseExpr(X,u,lev+1);a=arith(op,a,b)}
    return a;
  }
  if(ops[0]==='**'){var base=primary(X,u);if(X.eat('**')){var ex=(X.is('-')||X.is('+'))?parseExpr(X,u,6):parseExpr(X,u,lev);return arith('**',base,ex)}return base}
  var l=parseExpr(X,u,lev+1);
  for(;;){
    var t=X.peek();if(!t||t.t!=='o'||ops.indexOf(t.v)<0)break;
    X.next();
    var r=(ops[0]==='*')&&(X.is('-')||X.is('+'))?parseExpr(X,u,6):parseExpr(X,u,lev+1);
    if(ops[0]==='.EQ.'){var ty=l.ty==='C'||r.ty==='C'?'C':rank(l.ty)>=rank(r.ty)?l.ty:r.ty;l={k:'rel',op:t.v,ty:'L',a:cnv(l,ty),b:cnv(r,ty),ct:ty}}
    else if(ops[0]==='//')l={k:'cat',ty:'C',a:l,b:r};
    else if(ops[0]==='*')l=arith(t.v,l,r);
    else l={k:'log',op:t.v,ty:'L',a:l,b:r};
  }
  return l;
}
function neg1(a){if(a.k==='c'&&rank(a.ty))return {k:'c',ty:a.ty,v:a.ty==='D'?dpNeg(a.v):a.ty==='I'?iw(-a.v):-a.v};return {k:'neg',ty:a.ty,e:a}}
var PENDW=[]; /* warnings the statement being compiled has given */
function arith(op,a,b){
  if(a.k==='c'&&b.k==='c'&&(a.ty==='R'||b.ty==='R')&&rank(a.ty)&&rank(b.ty)&&a.ty!=='D'&&b.ty!=='D'){
    var x=+convV(a.v,a.ty,'R'),y=+convV(b.v,b.ty,'R'),r=op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?(y?x/y:0):Math.pow(x,y);
    if(r&&(Math.abs(r)>FMAX||Math.abs(r)<FMIN))PENDW.push(['CUO','Constant underflow or overflow']);
  }
  if(op==='**'&&b.ty==='I'&&rank(a.ty))return {k:'pow',ty:a.ty,a:a,b:b};
  var ty=rank(a.ty)>=rank(b.ty)?a.ty:b.ty;if(!rank(ty))ty='I';
  if(op==='**')return {k:'pow',ty:ty,a:cnv(a,ty),b:cnv(b,ty)};
  return {k:'ar',op:op,ty:ty,a:cnv(a,ty),b:cnv(b,ty)};
}
function constant(t){
  if(t.ty==='I'){var n=Number(t.v);return {k:'c',ty:'I',v:n>IMAX?IMAX:n}}
  if(t.ty==='D')return {k:'c',ty:'D',v:dpParse(t.v)};
  return {k:'c',ty:'R',v:fr(dpNum(dpParse(t.v)))};
}
function primary(X,u){
  var t=X.peek();
  if(!t)X.fail('identifier');
  if(t.t==='n'){X.next();return constant(t)}
  if(t.t==='s'){X.next();return {k:'c',ty:'C',v:t.v}}
  if(t.t==='l'){X.next();return {k:'c',ty:'L',v:t.v}}
  if(t.t==='o'&&t.v==='('){
    X.next();var e=parseExpr(X,u);
    if(!X.eat(')'))X.fail('comma or right parenthesis');
    return e;
  }
  if(t.t!=='id')X.fail('identifier');
  var n=X.id();
  if(P.has(u.params||{},n)&&!X.is('('))return u.params[n];
  if(X.is('(')){
    var v=u.vars[n];
    if(v&&v.dims){ /* an array element, maybe a substring of it */
      var ix=args(X,u);
      if(ix.length!==v.dims.length)throw new Ferr('SNA','Subscripts do not match dimensions of '+n);
      var el={k:'el',ty:v.ty,v:n,ix:ix.map(function(e){return cnv(e,'I')})};
      if(v.ty==='C'&&X.is('('))return substr(X,u,el);
      return el;
    }
    if(v&&v.ty==='C'&&!v.fn&&!P.has(u.sf,n)&&!u.ext[n]&&u.kind!=='function'||v&&v.ty==='C'&&isSub(X)){ /* a substring */
      return substr(X,u,{k:'v',ty:'C',v:n});
    }
    if(u.scal[n]&&!P.has(u.sf,n))throw new Ferr('ISN',n+' is not a subprogram name');
    var A=args(X,u);
    if(P.has(u.sf,n))return {k:'sf',ty:u.sf[n].ty,n:n,a:A};
    var it=!u.ext[n]&&P.has(INTR,n)&&!(v&&v.decl&&!P.has(INTR,n))?INTR[n]:null;
    if(it){
      var ar=it[1];
      if(ar>0&&A.length!==ar||ar<0&&A.length<-ar)throw new Ferr('NLF','Wrong number of arguments for library function '+n);
      var aty=ARGTY[n]||A.reduce(function(s,e){return rank(e.ty)>rank(s)?e.ty:s},A[0].ty);
      var ty=it[0]==='='?aty:it[0];
      if(n==='CHAR'||n==='LEN'||n==='INDEX'||n==='ICHAR'||/^L[GL][ET]$/.test(n))return {k:'in',n:n,ty:ty,a:A};
      return {k:'in',n:n,ty:ty,a:A.map(function(e){return rank(aty)?cnv(e,aty):e}),aty:aty};
    }
    u.used[n]=true;
    var fty=v&&v.decl?v.ty:implicitType(u,n).t;
    return {k:'fn',ty:fty,n:n,a:A};
  }
  var vv=V(u,n);u.scal[n]=true;
  return {k:'v',ty:vv.ty,v:n};
}
function isSub(X){var j=X.i+1,d=0;for(;j<X.T.length;j++){var t=X.T[j];if(t.t==='o'&&t.v==='(')d++;else if(t.t==='o'&&t.v===')'){if(!d)return false;d--}else if(!d&&t.t==='o'&&t.v===':')return true}return false}
function substr(X,u,base){
  X.want('(');var a=null,b=null;
  if(!X.is(':'))a=cnv(parseExpr(X,u),'I');
  X.want(':','colon');
  if(!X.is(')'))b=cnv(parseExpr(X,u),'I');
  X.want(')','right parenthesis');
  return {k:'ss',ty:'C',e:base,a:a,b:b};
}
function args(X,u){
  X.want('(');var A=[];
  if(X.eat(')'))return A;
  for(;;){A.push(parseExpr(X,u));if(X.eat(','))continue;if(X.eat(')'))break;X.fail('comma or right parenthesis')}
  return A;
}

/* ---------- statements ---------- */
var TYPEKW=[['DOUBLEPRECISION','D'],['INTEGER','I'],['REAL','R'],['LOGICAL','L'],['CHARACTER','C'],['COMPLEX','X'],['BYTE','I']];
function topEq(s){ /* the place of a = at the top level, and whether a top-level comma follows it */
  var d=0,q=false,at=-1,comma=false;
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c==="'"){q=!q;continue}if(q)continue;
    if(c==='(')d++;else if(c===')')d--;
    else if(c==='='&&!d&&at<0)at=i;
    else if(c===','&&!d&&at>=0)comma=true;
  }
  return {at:at,comma:comma};
}
var WORDS=0o1000000; /* the PDP-10's address space, in words */
function words(v){ /* the words a variable takes, when its bounds are constants */
  var n=1;(v.dims||[]).forEach(function(d){n*=d[0].k==='c'&&d[1].k==='c'?Math.max(0,d[1].v-d[0].v+1):0});
  return n*(v.ty==='D'?2:v.ty==='C'?Math.ceil(Math.max(0,v.len)/5):1);
}
function compileFortran(L,file){ /* {units:[Unit], diags:[...] , ok} */
  var D=[],units=[],u=null,ST=fstmts(L,function(x){D.push(x)}),exec=false;
  function flushW(st){PENDW.forEach(function(w){D.push({line:st.line,raw:st.raw,code:w[0],msg:w[1],unit:u,lwarn:true})});PENDW=[]}
  function diag(st,e){D.push({line:st.line,raw:st.raw,code:e.code,msg:e.msg,lines:e.lines,noLine:e.noLine,unit:u});(e.more||[]).forEach(function(m){D.push({line:st.line,raw:st.raw,code:m[0],msg:m[1],unit:u})})}
  function newUnit(kind,name){u=new Unit(kind,name);u.params={};units.push(u);exec=false;return u}
  ST.forEach(function(st){
    var s=squeeze(st.text);
    if(!u){
      if(/^(PROGRAM|SUBROUTINE|BLOCKDATA|FUNCTION)/.test(s)||/^(INTEGER|REAL|DOUBLEPRECISION|LOGICAL|CHARACTER(\*\d+)?)FUNCTION[A-Z]/.test(s)){}
      else newUnit('program','MAIN.');
    }
    PENDW=[];
    try{statement(st,s)}catch(e){if(e instanceof Ferr){flushW(st);diag(st,e)}else throw e}
    flushW(st);
  });
  if(u&&!u.ended)D.push({code:'NED',msg:'No END statement',unit:u,line:0,warn:true});
  /* labels: every one jumped to must be there */
  units.forEach(function(un){
    Object.keys(un.refl).concat(Object.keys(un.fmtref).filter(function(l){return !P.has(un.refl,l)})).forEach(function(l){if(!P.has(un.labels,l)&&!P.has(un.formats,l))D.push({code:'UDF',msg:'Undefined label '+l,unit:un,noLine:true,line:1e9})});
    resolve(un);
  });
  return {units:units,diags:D};
  function flbl(s){var l=String(+s);if(P.has(u.labels,l))throw new Ferr('UEC','Label '+l.padStart(5,'0')+' previously used in executable context');u.fmtref[l]=true;return l}
  function lbl(s){if(!/^\d+$/.test(s))throw new Ferr('FWE','Found "'+s+'" when expecting label');var l=String(+s);u.refl[l]=true;return l}
  function add(o,st){o.line=st.line;o.raw=st.raw;u.loc+=o.k==='io'?2+(o.list?o.list.length:0):o.k==='set'?2:1;o.loc=u.loc;if(st.label){var l=String(+st.label);defl(l,st);u.labels[l]=u.stmts.length;o.label=l}u.stmts.push(o);return o}
  function defl(l,st){if(P.has(u.lline,l))throw new Ferr('LAD','Label '+l.padStart(5,'0')+' already defined at line: '+String(u.lline[l]).padStart(5,'0'));u.lline[l]=st.line}
  function statement(st,s){
    var m,X;
    if(st.label&&/^FORMAT\(/.test(s)){var fl=String(+st.label);defl(fl,st);var ftx=st.text.replace(/^\s*FORMAT\s*/i,'');u.formats[fl]=parseFormat(ftx);u.fmtw=(u.fmtw||0)+1+Math.ceil(ftx.replace(/('[^']*')|\s+/g,function(x,q){return q||''}).length/5);return} /* in the low segment: its length, then its text, five characters a word */
    if(u&&u.ended&&!/^(PROGRAM|SUBROUTINE|FUNCTION|BLOCKDATA)/.test(s)&&!/FUNCTION[A-Z]/.test(s))newUnit('program','MAIN.');
    var te=topEq(s);
    if(te.at>0&&!te.comma&&/^[A-Z$][A-Z0-9$_]*(\(.*\))*$/.test(s.slice(0,te.at))&&!/^(IF|ELSEIF)\(/.test(s)){
      var lhs=s.slice(0,te.at),nm=lhs.match(/^[A-Z$][A-Z0-9$_]*/)[0],v=u.vars[nm];
      if(exec&&/\(/.test(lhs)&&!(v&&v.dims)&&!(v&&v.ty==='C')){PENDW.push(['FOO','Statement function declared out of order or array not dimensioned']);throw new Ferr('ISN',nm+' is not dimensioned')}
      if(!exec&&/\(/.test(lhs)&&!(v&&v.dims)&&!(v&&v.ty==='C'&&/:/.test(lhs))){ /* a statement function */
        var am=lhs.match(/^[A-Z$][A-Z0-9$_]*\(([A-Z0-9$_,]*)\)$/);
        if(am){
          var A=am[1]?am[1].split(','):[],sub=new Unit('sf',nm);sub.vars=Object.create(u.vars);sub.params=u.params;sub.implicit=u.implicit;sub.sf=u.sf;sub.ext=u.ext;sub.used=u.used;
          A.forEach(function(a){var t=implicitType(u,a);if(u.vars[a]&&u.vars[a].decl)t={t:u.vars[a].ty};sub.vars[a]={name:a,ty:t.t,len:1,sfarg:true}});
          X=new Toks(lex(s.slice(te.at+1)));var body=parseExpr(X,sub);if(!X.end())X.fail('operator');
          var fty=v&&v.decl?v.ty:implicitType(u,nm).t;
          u.sf[nm]={args:A,body:cnv(body,fty),ty:fty};return;
        }
      }
      exec=true;
      X=new Toks(lex(s));var tg=lvalue(X,u);X.want('=');var e=parseExpr(X,u);if(!X.end())X.fail('statement end');
      add({k:'set',t:tg,e:tg.ty==='C'?e:e.ty==='C'?{k:'pack',ty:tg.ty,e:e}:cnv(e,tg.ty)},st);
      if(tg.ty==='C'&&e.ty!=='C')throw new Ferr('CTM','Character and numeric data cannot be mixed in an assignment');
      return;
    }
    if(s==='END'){if(u.kind==='program')add({k:'stop',end:true},st);else add({k:'ret',end:true},st);u.ended=true;
      /* more than the 256K-word address space: CHARACTER*600000000 C gives ?FTNPTL, with the line of the last statement
         before END, not shown (FORTRAN-20 V10 under KLH10) */
      if(Object.keys(u.vars).reduce(function(t,n){var v=u.vars[n];return t+(v.dummy||v.sfarg||v.atl?0:words(v))},0)>=WORDS){
        var ls=u.stmts[u.stmts.length-2]||st;D.push({line:ls.line,raw:ls.raw,code:'PTL',msg:'Program too large',unit:u,noEcho:true})}
      return}
    if((m=s.match(/^PROGRAM([A-Z][A-Z0-9]*)$/))){if(u&&u.stmts.length===0&&u.name==='MAIN.'&&!u.ended)units.pop();newUnit('program',m[1].slice(0,6));return}
    if((m=s.match(/^BLOCKDATA([A-Z][A-Z0-9]*)?$/))){newUnit('blockdata',(m[1]||'.BLKD.').slice(0,6));return}
    if((m=s.match(/^SUBROUTINE([A-Z][A-Z0-9]*)(\((.*)\))?$/))){newUnit('subroutine',m[1]);u.args=m[3]?m[3].split(',').filter(Boolean):[];u.args.forEach(function(a){V(u,a).dummy=true});return}
    m=s.match(/^(INTEGER|REAL|DOUBLEPRECISION|LOGICAL|CHARACTER(?:\*(\d+|\(\*\)))?)?FUNCTION([A-Z][A-Z0-9]*)\((.*)\)$/);
    if(m&&(m[1]||!u||u.stmts.length===0||u.ended)){
      newUnit('function',m[3]);u.args=m[4]?m[4].split(','):[];
      u.args.forEach(function(a){V(u,a).dummy=true});
      var rt=m[1]?{INTEGER:'I',REAL:'R',DOUBLEPRECISION:'D',LOGICAL:'L'}[m[1]]||'C':null;
      var fv=V(u,m[3]);if(rt){fv.ty=rt;fv.decl=true;if(rt==='C')fv.len=m[2]&&m[2]!=='(*)'?+m[2]:1}
      u.fv=m[3];return;
    }
    for(var k=0;k<TYPEKW.length;k++){
      var kw=TYPEKW[k][0];
      if(s.indexOf(kw)===0&&!/^[=(]/.test(s.slice(kw.length))||s.indexOf(kw)===0&&kw==='CHARACTER'&&s.charAt(kw.length)==='*'){
        decl(s.slice(kw.length),TYPEKW[k][1]);
        if(exec)throw new Ferr('TDO',' '+(kw==='DOUBLEPRECISION'?'DOUBLE PRECISION':kw)+' type declaration out of order');
        return;
      }
    }
    if((m=s.match(/^IMPLICIT(.*)$/))){
      if(m[1]==='NONE')return;
      m[1].replace(/(INTEGER|REAL|DOUBLEPRECISION|LOGICAL|CHARACTER(?:\*(\d+))?)\(([^)]*)\)/g,function(x,ty,ln,rg){
        var t={INTEGER:'I',REAL:'R',DOUBLEPRECISION:'D',LOGICAL:'L'}[ty]||'C';
        rg.split(',').forEach(function(r){var a=r.charCodeAt(0),b=r.length>2?r.charCodeAt(2):a;for(var c=a;c<=b;c++)u.implicit[String.fromCharCode(c)]={t:t,len:+ln||1}});
      });
      return;
    }
    if((m=s.match(/^DIMENSION(.+)$/))){decl(m[1],null);return}
    if((m=s.match(/^PARAMETER\((.*)\)$/))){
      splitTop(m[1]).forEach(function(p){var q=p.split('=');var nm=q[0];X=new Toks(lex(q.slice(1).join('=')));var e=parseExpr(X,u);var v=V(u,nm);u.params[nm]=e.k==='c'?cnv(e,v.ty==='C'?'C':v.ty):e});
      return;
    }
    if((m=s.match(/^COMMON(.*)$/))){
      var rest=m[1],blk='.COMM.';
      var parts=rest.split(/(\/[A-Z0-9]*\/)/).filter(Boolean);
      parts.forEach(function(p){
        if(/^\/.*\/$/.test(p)){blk=p.slice(1,-1)||'.COMM.';return}
        splitTop(p).forEach(function(x){if(!x)return;var nm=x.match(/^[A-Z$][A-Z0-9$_]*/)[0];if(/\(/.test(x))decl(x,null);var v=V(u,nm);v.common=blk;(u.common[blk]=u.common[blk]||[]).push(nm)});
      });
      return;
    }
    if((m=s.match(/^(EXTERNAL|INTRINSIC)(.+)$/))){m[2].split(',').forEach(function(n){if(m[1]==='EXTERNAL')u.ext[n]=true});return}
    if(/^SAVE/.test(s)||/^EQUIVALENCE/.test(s))return;
    if((m=s.match(/^DATA(.+)$/))){dataStmt(m[1]);return}
    exec=true;
    if(!balanced(s))throw new Ferr('UMP','Unmatched parentheses');
    if(/^(ELSEIF\(|ELSE$|ENDIF$)/.test(s)&&!u.blk.some(function(b){return b==='IF'}))throw new Ferr('NIF','No matching IF');
    if(/^ELSE/.test(s)&&u.blk[u.blk.length-1]!=='IF')throw new Ferr('NIF','No matching IF');
    if(s==='ENDIF')u.blk.pop();
    if(s==='ENDDO'){if(u.blk[u.blk.length-1]!=='DO')throw new Ferr('NDO','No matching DO');u.blk.pop()}
    if((m=s.match(/^ELSEIF\((.*)$/))){X=new Toks(lex('('+m[1]));var c=cond(X);if(!X.is('id')||X.peek().v!=='THEN'){X.fail('THEN')}add({k:'elseif',c:c},st);return}
    if(s==='ELSE'){add({k:'else'},st);return}
    if(s==='ENDIF'){add({k:'endif'},st);return}
    if(s==='ENDDO'){add({k:'enddo'},st);return}
    if(/^IF\(/.test(s)){
      X=new Toks(lex(s.slice(2)));var cnd=par(X);
      var nt=X.peek();
      if(nt&&nt.t==='id'&&nt.v==='THEN'&&X.T.length===X.i+1){add({k:'bif',c:tl(cnd)},st);u.blk.push('IF');return}
      if(nt&&nt.t==='n'&&nt.ty==='I'){
        var l1=lbl(X.next().v);X.want(',','comma');var l2=lbl(X.next()?X.T[X.i-1].v:'');
        if(X.end()){add({k:'aif',e:cnd,l:[l1,l2,l2]},st);return} /* two labels: below zero, and the rest */
        X.want(',','comma');var l3=lbl(X.next()?X.T[X.i-1].v:'');add({k:'aif',e:cnd,l:[l1,l2,l3]},st);return;
      }
      if(!nt)throw new Ferr('NRC','Statement not recognized');
      var inner=s.slice(2+closeAt(s.slice(2))+1);
      var rec={label:'',text:inner,line:st.line,raw:st.raw},sub2=[];
      var save=u.stmts,saveL=u.labels;u.stmts=sub2;u.labels={};
      try{statement(rec,inner)}finally{u.stmts=save;u.labels=saveL}
      if(sub2.length!==1||/^(bif|do|aif)$/.test(sub2[0].k)&&sub2[0].k!=='aif')throw new Ferr('ILS','Illegal statement after logical IF');
      add({k:'lif',c:tl(cnd),s:sub2[0]},st);return;
    }
    if((m=s.match(/^DO(\d*),?WHILE\((.*)$/))){X=new Toks(lex('('+m[2]));var wc=par(X);add({k:'do',wh:tl(wc),end:m[1]?lbl(m[1]):null},st);return}
    if((m=s.match(/^DO(\d+),?([A-Z][A-Z0-9]*)=(.*)$/))||(m=s.match(/^DO()([A-Z][A-Z0-9]*)=(.*)$/))){
      var parts2=splitTop(m[3]);if(parts2.length<2)throw new Ferr('FWE','Found statement end when expecting comma');
      var dv=V(u,m[2]),ex=parts2.map(function(p){X=new Toks(lex(p));var e=parseExpr(X,u);if(!X.end())X.fail('comma');return cnv(e,dv.ty)});
      add({k:'do',v:{k:'v',ty:dv.ty,v:m[2]},e1:ex[0],e2:ex[1],e3:ex[2]||null,end:m[1]?lbl(m[1]):null},st);return;
    }
    if(/^DO/.test(s)&&!/=/.test(s))throw new Ferr('MSP','Statement name misspelled');
    if((m=s.match(/^GOTO\((.*)\),?(.*)$/))){var ls=m[1].split(',').map(lbl);X=new Toks(lex(m[2]));var ge=cnv(parseExpr(X,u),'I');add({k:'cgoto',ls:ls,e:ge},st);return}
    if((m=s.match(/^GOTO(.*)$/))){if(!m[1]){var g=new Ferr('FEE','Found statement end when expecting either identifier');g.lines=['  or label','  or "("'];throw g}add({k:'goto',l:lbl(m[1])},st);return}
    if(s==='CONTINUE'){add({k:'cont'},st);return}
    if((m=s.match(/^CALL(.*)$/))){
      if(!m[1])throw new Ferr('FWE','Found statement end when expecting identifier');
      X=new Toks(lex(m[1]));var cn=X.id(),ca=X.is('(')?args(X,u):[];if(!X.end())X.fail('statement end');
      u.used[cn]=true;add({k:'call',n:cn,a:ca},st);return;
    }
    if(s==='RETURN'){add({k:'ret'},st);return}
    if((m=s.match(/^(STOP|PAUSE)(.*)$/))){var msg=null;if(m[2]){X=new Toks(lex(m[2]));var t=X.next();msg=t.t==='s'?t.v:t.v}add({k:m[1]==='STOP'?'stop':'pause',msg:msg},st);return}
    if((m=s.match(/^(READ|WRITE|PRINT|TYPE|ACCEPT|REREAD)(.*)$/))&&(m[1]!=='READ'&&m[1]!=='WRITE'||/^\(/.test(m[2])||m[1]==='READ')){add(ioStmt(m[1],m[2]),st);return}
    if((m=s.match(/^(OPEN|CLOSE)\((.*)\)$/))){add(openStmt(m[1],m[2]),st);return}
    if((m=s.match(/^(REWIND|BACKSPACE|ENDFILE)\(?(.*?)\)?$/))){var ue=cnv(parseExpr(new Toks(lex(m[2].replace(/^UNIT=/,''))),u),'I');add({k:'pos',op:m[1],u:ue},st);return}
    if(/^FORMAT\(/.test(s))throw new Ferr('FNL','FORMAT statement has no label');
    throw new Ferr('NRC','Statement not recognized');
  }
  function closeAt(s){var d=0,q=false;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==="'")q=!q;if(q)continue;if(c==='(')d++;else if(c===')'){d--;if(!d)return i}}throw new Ferr('FWE','Found statement end when expecting right parenthesis')}
  function par(X){X.want('(');var e=parseExpr(X,u);if(!X.eat(')'))X.fail('comma or right parenthesis');return e}
  function tl(e){if(e.ty!=='L')return {k:'nz',ty:'L',e:e};return e}
  function cond(X){return tl(par(X))}
  function decl(rest,ty){
    var len=1;
    var lm=rest.match(/^\*(\d+|\(\*\))/);if(lm){len=lm[1]==='(*)'?-1:+lm[1];rest=rest.slice(lm[0].length).replace(/^,/,'')}
    if(ty==='X')throw new Ferr('NIM','COMPLEX is not supported here');
    splitTop(rest).forEach(function(x){
      var mm=x.match(/^([A-Z$][A-Z0-9$_]*)(?:\*(\d+|\(\*\)))?(\((.*)\))?(?:\*(\d+|\(\*\)))?(\/.*\/)?$/);
      if(!mm)throw new Ferr('FWE','Found "'+x.slice(0,8)+'" when expecting identifier');
      var v=V(u,mm[1]);
      if(ty){v.ty=ty;v.decl=true;v.len=ty==='C'?(mm[2]||mm[5]?(/\*/.test(mm[2]||mm[5])?-1:+(mm[2]||mm[5])):len):1}
      if(mm[3]){v.dims=splitTop(mm[4]).map(function(d){var b=d.split(':');var lo=b.length>1?b[0]:'1',hi=b.length>1?b[1]:b[0];return [dimE(lo),hi==='*'?{k:'c',ty:'I',v:1e6}:dimE(hi)]});
        if(!v.dummy&&words(v)>=WORDS){v.atl=true;throw new Ferr('ATL','Array '+mm[1]+' too large')}} /* DIMENSION A(262144) (FORTRAN-20 V10 under KLH10) */
      if(mm[6])dataStmt(mm[1]+mm[6]);
    });
  }
  function dimE(s){var X=new Toks(lex(s));return cnv(parseExpr(X,u),'I')}
  function dataStmt(rest){
    var re=/([^\/]+)\/([^\/]*)\//g,mm,any=false;
    var src=rest.replace(/^,/,'');
    while((mm=re.exec(src))){
      any=true;
      var names=splitTop(mm[1].replace(/^,/,'')),vals=[];
      splitTop(mm[2]).forEach(function(x){var rm=x.match(/^(\d+)\*(.*)$/),n=1;if(rm){n=+rm[1];x=rm[2]}var X=new Toks(lex(x));var e=parseExpr(X,u);if(e.k!=='c'&&e.k==='neg')e=neg1(e.e);for(var i=0;i<n&&vals.length<=WORDS;i++)vals.push(e)}); /* (a value past the variables is not used: past the address space none is kept, so 1000000000*0 is not a billion of them) */
      u.data.push({names:names.map(function(n){var X=new Toks(lex(n));return lvalue(X,u)}),vals:vals});
    }
    if(!any)throw new Ferr('FWE','Found statement end when expecting slash');
  }
  function ioStmt(kw,rest){
    var X=new Toks(lex(rest)),o={k:'io',kw:kw,op:kw==='ACCEPT'||kw==='READ'||kw==='REREAD'?'r':'w',unit:null,fmt:null,list:[]};
    if(kw==='TYPE'||kw==='ACCEPT')o.unit={k:'c',ty:'I',v:-4};
    if(kw==='PRINT')o.unit={k:'c',ty:'I',v:-3};
    if((kw==='READ'||kw==='WRITE')&&X.is('(')){
      X.next();var pos=0;
      for(;;){
        var t=X.peek(),key=null;
        if(t&&t.t==='id'&&X.peek(1)&&X.peek(1).v==='='){key=t.v;X.next();X.next()}
        if(!key)key=pos===0?'UNIT':pos===1?'FMT':'?';
        if(key==='FMT'){if(X.eat('*'))o.fmt='*';else{var ft=X.peek();if(ft&&ft.t==='n'&&ft.ty==='I'){X.next();o.fmt=flbl(ft.v)}else o.fmt={e:parseExpr(X,u)}}}
        else if(key==='UNIT'){if(X.eat('*'))o.unit={k:'c',ty:'I',v:kw==='READ'?-4:-4};else o.unit=cnv(parseExpr(X,u),'I')}
        else if(key==='END'||key==='ERR'){var lt=X.next();o[key.toLowerCase()]=lbl(lt?lt.v:'')}
        else if(key==='IOSTAT'){o.iostat=lvalue(X,u)}
        else parseExpr(X,u);
        pos++;
        if(X.eat(','))continue;
        if(X.eat(')'))break;
        X.fail('comma or right parenthesis');
      }
      if(X.eat(',')){}
    }else if(kw==='READ'||kw==='PRINT'||kw==='TYPE'||kw==='ACCEPT'||kw==='REREAD'){
      if(kw==='READ')o.unit={k:'c',ty:'I',v:-4};
      if(kw==='REREAD')o.unit={k:'c',ty:'I',v:-1};
      if(X.eat('*'))o.fmt='*';else{var ft2=X.peek();if(ft2&&ft2.t==='n'){X.next();o.fmt=flbl(ft2.v)}else o.fmt={e:parseExpr(X,u)}}
      if(!X.end())X.want(',','comma');
    }
    while(!X.end()){o.list.push(ioItem(X,o.op));if(X.end())break;X.want(',','comma')}
    return o;
  }
  function ioItem(X,op){
    if(X.is('(')){ /* an implied DO, or a parenthesized expression */
      var save=X.i;X.next();var items=[];
      try{
        for(;;){
          var t=X.peek(),t1=X.peek(1);
          if(t&&t.t==='id'&&t1&&t1.v==='='){X.next();X.next();var dv=V(u,t.v),e1=cnv(parseExpr(X,u),dv.ty);X.want(',','comma');var e2=cnv(parseExpr(X,u),dv.ty),e3=null;if(X.eat(','))e3=cnv(parseExpr(X,u),dv.ty);X.want(')','right parenthesis');return {k:'ido',items:items,v:{k:'v',ty:dv.ty,v:t.v},e1:e1,e2:e2,e3:e3}}
          items.push(ioItem(X,op));
          if(X.eat(','))continue;
          throw 0;
        }
      }catch(e){if(e instanceof Ferr&&!(e.msg&&/implied/.test(e.msg))){}X.i=save}
    }
    if(op==='r'){var t0=X.peek();if(!t0||t0.t!=='id')throw new Ferr('EIL','Expression illegal in an input list');return lvalue(X,u)}
    return parseExpr(X,u);
  }
  function openStmt(kw,rest){
    var o={k:kw.toLowerCase(),sp:{}};
    splitTop(rest).forEach(function(p,i){
      var mm=p.match(/^([A-Z]+)=(.*)$/),key=mm?mm[1]:i===0?'UNIT':'?',val=mm?mm[2]:p;
      var X=new Toks(lex(val));o.sp[key]=parseExpr(X,u);
    });
    if(!o.sp.UNIT)throw new Ferr('FWE','Found statement end when expecting UNIT=');
    o.sp.UNIT=cnv(o.sp.UNIT,'I');
    return o;
  }
}
function balanced(s){var d=0,q=false;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==="'")q=!q;if(q)continue;if(c==='(')d++;else if(c===')'){d--;if(d<0)return false}}return d===0}
function splitTop(s){var o=[],d=0,q=false,cur='';for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==="'")q=!q;if(!q){if(c==='(')d++;else if(c===')')d--;else if(c===','&&!d){o.push(cur);cur='';continue}}cur+=c}o.push(cur);return o}
function lvalue(X,u){
  var n=X.id(),v=V(u,n);if(!X.is('('))u.scal[n]=true;
  if(u.params&&P.has(u.params,n))throw new Ferr('PRM','Assignment to a PARAMETER constant '+n);
  if(X.is('(')){
    if(v.dims){var ix=args(X,u);var el={k:'el',ty:v.ty,v:n,ix:ix.map(function(e){return cnv(e,'I')})};if(v.ty==='C'&&X.is('('))return substr(X,u,el);return el}
    if(v.ty==='C')return substr(X,u,{k:'v',ty:'C',v:n});
    throw new Ferr('FWE','Found "(" when expecting "="');
  }
  return {k:'v',ty:v.ty,v:n};
}
/* block IF and DO: the jumps worked out once */
function resolve(u){
  var S=u.stmts,stack=[];
  S.forEach(function(s,i){
    if(s.k==='bif'){s.chain=[i];stack.push(s)}
    else if(s.k==='elseif'||s.k==='else'){var b=stack[stack.length-1];if(!b||b.k!=='bif')throw0(s,'ELSE without IF');b.chain.push(i)}
    else if(s.k==='endif'){var b2=stack.pop();if(!b2||b2.k!=='bif'){throw0(s,'END IF without IF');return}b2.chain.push(i);
      for(var j=0;j<b2.chain.length-1;j++){var a=S[b2.chain[j]];a.next=b2.chain[j+1];a.endif=i}}
    else if(s.k==='do'&&!s.end){stack.push(s);s.at=i}
    else if(s.k==='enddo'){var d=stack.pop();if(!d||d.k!=='do'){throw0(s,'END DO without DO');return}d.term=i;s.dostart=d.at}
    if(s.k==='do'&&s.end)s.at=i;
  });
  S.forEach(function(s,i){if(s.k==='do'&&s.end){var t=u.labels[s.end];s.term=t;if(t===undefined||t<i)u.unterm.push(s.line)}});
  stack.forEach(function(s){u.unterm.push(s.line)});
  u.unterm.sort(function(a,b){return b-a}); /* the innermost first */
  function throw0(s,m){s.bad=m}
}

/* ---------- FORMAT: the descriptors, kept as a tree ---------- */
function parseFormat(text){ /* the raw text, from its ( */
  var s=text.trim(),i=0;
  function ws(){while(i<s.length&&(s.charAt(i)===' '||s.charAt(i)==='\t'))i++}
  function num(){ws();var m=s.slice(i).match(/^\d+/);if(!m)return undefined;i+=m[0].length;return +m[0]}
  function group(){ /* after the ( */
    var L=[];
    for(;;){
      ws();
      if(i>=s.length)throw new Ferr('FWE','Found statement end when expecting right parenthesis');
      var c=s.charAt(i);
      if(c===')'){i++;return L}
      if(c===','){i++;continue}
      if(c==='/'){i++;L.push({t:'/'});continue}
      if(c===':'){i++;L.push({t:':'});continue}
      if(c==='$'){i++;L.push({t:'$'});continue}
      if(c==="'"||c==='"'){var q=c,v='';i++;for(;;){if(i>=s.length)throw new Ferr('FWE','Found statement end when expecting closing quote');if(s.charAt(i)===q){if(s.charAt(i+1)===q){v+=q;i+=2;continue}i++;break}v+=s.charAt(i++)}L.push({t:'lit',v:v});continue}
      var sign=1;if(c==='-'){sign=-1;i++}else if(c==='+')i++;
      var n=num();ws();c=s.charAt(i).toUpperCase();
      if(c==='H'&&n!==undefined){L.push({t:'lit',v:s.substr(i+1,n)});i+=1+n;continue}
      if(c==='P'){i++;L.push({t:'P',n:sign*(n||0)});continue}
      if(c==='X'){L.push({t:'X',n:n===undefined?1:n,at:i});i++;continue} /* at: the X itself, where FOROTS marks a bad count (1X,600000000X: FORTRAN-20 V10 under KLH10) */
      if(c==='('){i++;L.push({t:'g',rep:n===undefined?1:n,items:group(),top:true});continue}
      var two=s.substr(i,2).toUpperCase();
      if(two==='TL'||two==='TR'){i+=2;var tn=num();L.push({t:two,n:tn||1,at:i});continue}
      if(c==='T'){i++;L.push({t:'T',n:num()||1,at:i});continue}
      if(two==='BN'||two==='BZ'||two==='SP'||two==='SS'){i+=2;continue}
      if(c==='S'){i++;continue}
      if(/[IFEDGLAOZ]/.test(c)){
        i++;var at=i,w=num(),d=undefined,e=undefined;
        if(s.charAt(i)==='.'){i++;d=num()}
        if(/[EeDd]/.test(s.charAt(i))&&(c==='E'||c==='G')&&/\d/.test(s.charAt(i+1))){i++;e=num()}
        var it={t:c,w:w,d:d,e:e,at:at};
        L.push(n!==undefined&&n>1?{t:'g',rep:n,items:[it]}:it);
        continue;
      }
      throw new Ferr('FWE','Found "'+s.charAt(i)+'" when expecting a format descriptor');
    }
  }
  ws();if(s.charAt(i)!=='(')throw new Ferr('FWE','Found statement end when expecting left parenthesis');i++;
  var G=group();G.src=s;return G;
}

/* =================================================================================================================
   FOROTS: running a FORTRAN program. Variables are static, as FORTRAN-20 keeps them; an argument is passed by
   reference. The program is a generator: it hands the driver a line to read, a PAUSE, or a moment to let the
   terminal breathe.
   ================================================================================================================= */
function Cell(v){this.v=v}
function Ref(arr,i){this.arr=arr;this.i=i} /* an array element passed as an argument */
function rget(r){return r instanceof Cell?r.v:r.arr.d[r.i]}
function rset(r,v){if(r instanceof Cell)r.v=v;else r.arr.d[r.i]=v}
function zero(ty,len){return ty==='I'?0:ty==='R'?0:ty==='D'?new DP(B0,0):ty==='L'?false:' '.repeat(Math.max(0,len))}
function fitC(s,len){s=String(s);return len<0?s:s.length>=len?s.slice(0,len):s+' '.repeat(len-s.length)}
function RunErr(kind,msg,extra){this.kind=kind;this.msg=msg;this.extra=extra}
function Stop(msg){this.msg=msg}
var UNITDEV={0:'dsk',1:'dsk',2:'cdr',3:'lpt',4:'tty',5:'tty',6:'lpt',7:'ptp','-1':'reread','-2':'cdr','-3':'lpt','-4':'tty','-5':'tty'};
function hasFn(e){
  if(!e||typeof e!=='object')return false;
  if(e.hf!==undefined)return e.hf;
  var r=e.k==='fn'||e.k==='sf'&&true;
  if(!r)['a','b','e','ix'].some(function(k){var x=e[k];if(Array.isArray(x))return r=x.some(hasFn);return r=hasFn(x)});
  e.hf=r;return r;
}
/* Where FORTRAN-20 V10 puts a program, for the places its messages give (MAIN.+17, PC 177): from 140 on, each unit's
   low segment (a word; the variables; a word for each unit number the I/O statements name as a constant, whatever the
   FORMATs and whether they read or write (WRITE(5,30) and PRINT 30 take two, TYPE 90 and TYPE 91 one, READ(5,10) and
   WRITE(5,10) one, WRITE(IU,10) none, WRITE(IU+1,10) its temporary), for each literal the code, an I/O list or a call uses (MOVE
   2,[777766000001] for a DO loop, [202622077174] for 3.14159, [1] for WRITE(5,10) 1, [202400000000] for CALL S(2.0) and for SQRT(2.0),
   [026264057000] for X**3000000000, none for a library function as such) and for each DO loop without one; each CHARACTER constant the statements use, a word for its
   text and one more; the FORMATs, their length and text; two words describing each CHARACTER constant and variable), a
   subprogram's name word, then its code and argument blocks. The code is counted the way the compiler writes it for
   plain statements: MAIN.'s three words at the start, a value kept in a register from one statement to the next, a power
   to a constant by squaring and multiplying, the operands of + and * taken in the order the variables first appear
   (J*I as MOVE 2,I and IMUL 2,J; J-I as MOVN 2,I and ADD 2,J), a value left in a register used up when an operation
   works on it there (I*J then I+J: IMUL 2,J, then MOVE 2,I again), an element of an array of more dimensions as its
   subscripts times the bounds before them (B(I,J) of B(3,4): ASH 3,1, ADD 3,J, ADD 3,I; times 7 by IMULI), two words for each call, four for an I/O statement with a list (OUT. or IN.
   at the second, IOLST. at the fourth), three without one (FIN. at the third), J=J+5 as MOVEI and ADDB, a DO loop by the
   form its contents call for (AOBJN; HLREM around another loop or a call; MOVNI around I/O), a logical IF as a skip or
   jump on the value where it is (an IF..GOTO over one word as a skip; its compare loading the operand the next statement
   uses), a GOTO or RETURN to the next statement as nothing, the registers kept past the end of a loop no GOTO goes to, a
   loop variable passed to FLOAT or left by a GOTO kept in memory, times 3, 5 or 9 as a shift and an add, register 16
   saved only by a subprogram that calls something. Other optimized code (common subexpressions in general, the registers
   chosen) is counted more roughly (listings of FORTRAN-20 V10 under KLH10). */
var CONVFN={FLOAT:1,REAL:1,IFIX:1,INT:1,SNGL:1,DBLE:1,DFLOAT:1,IDINT:1};
var INLINEFN={FLOAT:1,IFIX:1,INT:1,REAL:1,ABS:1,IABS:1,DBLE:1,SNGL:1,IDINT:1,DABS:1,ICHAR:1,CHAR:1,LEN:1,MOD:1,SIGN:1,ISIGN:1,MAX0:1,MIN0:1,AMAX1:1,AMIN1:1,MAX:1,MIN:1,DIM:1,IDIM:1,AINT:1,NINT:1,ANINT:1};
function powChain(n){var o=[],b=n.toString(2);for(var i=1;i<b.length;i++){o.push('s');if(b.charAt(i)==='1')o.push('m')}return o} /* x**100: square, times x, square, ... */
function layoutUnits(units){
  var at=0o140;
  units.forEach(function(u){
    var c=codeOf(u),low=1,cc=0;
    Object.keys(u.vars).forEach(function(n){var v=u.vars[n];if(v.sfarg||v.atl)return;low+=v.dummy?(v.ty==='C'?2:1):words(v)+(v.ty==='C'?2:0)});
    u.stmts.forEach(function(s){(s.raw||'').replace(/'((?:[^']|'')*)'/g,function(x,t){cc++;low+=Math.ceil(t.replace(/''/g,"'").length/5)+3})}); /* 'HELLO' at 10, 'AB' at 12 (FORTRAN-20 V10 under KLH10) */
    low+=c.dos+(c.sv?1:0)+c.iofs+c.lits+(u.fmtw||0); /* a function's own name has its word too (*F 1 in FUNCTION F); .A0016 only where register 16 is saved; nothing more in a unit with no I/O, literals or library calls (S1 after MAIN. and S0 at PC 163) */
    at+=low;if(u.kind!=='program')at++;
    u.base=at;at+=c.words+c.args;u.end=at;
  });
  return at;
}
function codeOf(u,sv){ /* sv: the unit saves register 16 (MOVEM 16,.A0016 first, MOVE 16,.A0016 before its POPJ), which a subprogram
     does only when it calls something (a subroutine, a function, the I/O or other library routines): SUBROUTINE S1 with no arguments
     and a CALL S0 saves it; FUNCTION G(X), calling nothing, starts at MOVE 0,@0(16) and ends at one POPJ (FORTRAN-20 V10 under KLH10) */
  if(sv===undefined&&u.kind!=='program'){var c0=codeOf(u,false);return c0.calls?codeOf(u,true):c0}
  var off=u.kind==='program'?3:(sv?1:0)+2*u.args.length,calls=false,zb=u.kind==='program',args=u.kind==='program'?2:0,ext={},dos=0,regs={},ends={},lits={},nolit=0,dstack=[],iofs={},vord=Object.keys(u.vars);
  function sig(e){return JSON.stringify(e,function(k,v){return typeof v==='bigint'?String(v):k==='hf'||k==='pc'||k==='same'?undefined:v})} /* DOUBLE PRECISION constants hold BigInts */
  function key(e){return e.k==='v'?'v:'+e.v:'c:'+e.ty+sig(e)}
  function leaf(e){return e.k==='v'||e.k==='c'||e.k==='cv'&&e.e.k==='c'||e.k==='neg'&&e.e.k==='c'}
  function call(nargs){off+=2;if(nargs)args+=1+nargs;else if(!zb){zb=true;args+=2}regs={}} /* a call without arguments: XMOVEI 16,1M, the one block 0,,0 and 1M: 0,,0 all such calls (and EXIT.) share */
  function drop(v){Object.keys(regs).forEach(function(k){if(k==='v:'+v||k.indexOf('"k":"el"')>=0&&k.indexOf('"v":"'+v+'"')>=0)delete regs[k]})} /* V changed: its value, and the elements it names or indexes, no longer in a register */
  function argl(x){if(x.k!=='v'&&x.k!=='el'&&rank(x.ty))lits[key(x)]=true} /* a constant passed to a subroutine or function, the program's or the library's, is a literal: CALL S(2.0) and SQRT(2.0) pass [202400000000] */
  function lit(e){ /* a constant that fits no immediate instruction (MOVEI, MOVNI, MOVSI, FADRI) is a literal */
    var c=e.k==='c'?e:e.e,v=c.v;
    if(e.k==='cv')v=convV(c.v,c.ty,e.ty);
    var ty=e.k==='cv'?e.ty:c.ty,big;
    if(ty==='I')big=Math.abs(v)>=0o1000000&&v%0o1000000!==0;
    else if(ty==='R'){var a=Math.abs(v);big=a!==0&&!Number.isInteger(a*Math.pow(2,8-frexp(a)))}
    else big=ty==='D'&&v.m!==B0;
    if(big)lits[key(e)]=true;
  }
  function pow2(m){return m>0&&!(m&(m-1))}
  function mulw(m){return m===1?0:pow2(m-1)&&!pow2(m)?2:1} /* times 2 or 4: ASH; times 3 or 5: ASH and ADD; times 6 or 7: IMULI */
  function subs(e){ /* B(I,J) for B(3,4): J times 3 (ASH 3,1 and ADD 3,J), then ADD 3,I; the constant parts go in the address (B-4(3)) */
    var v=u.vars[e.v],m=1,terms=0;if(!v||!v.dims||e.ix.length<2)return;
    e.ix.forEach(function(x,k){
      if(k){var d=v.dims[k-1];m*=d&&d[0].k==='c'&&d[1].k==='c'?d[1].v-d[0].v+1:0}
      if(x.k==='c')return;
      terms++;if(!k)return;
      if(leaf(x)){if(regs[key(x)])delete regs[key(x)];else off++}
      off+=mulw(m);
    });
    if(terms>1)off+=terms-1;
  }
  function ixc(x){ /* a subscript: I+1 or I-1 as I, the constant going in the address (HRRZM 2,IA(2) for IA(I+1)=I) */
    if(x.k==='ar'&&(x.op==='+'||x.op==='-')&&x.b.k==='c'&&x.b.ty==='I'&&x.a.k==='v')x=x.a;else if(x.k==='ar'&&x.op==='+'&&x.a.k==='c'&&x.a.ty==='I'&&x.b.k==='v')x=x.b;
    if(!leaf(x))ex(x);
    else if(x.k==='v'&&matv[x.v]&&!regs['v:'+x.v]){off++;regs['v:'+x.v]=true} /* MOVE 3,I, then MOVEM 4,A-1(3) */
  }
  function ex(e){ /* the code that puts e in a register */
    if(!e)return;
    if(leaf(e)){if(!regs[key(e)]){off++;if(e.k!=='v')lit(e)}return}
    switch(e.k){
      case 'el':if(regs[key(e)])return;e.ix.forEach(ixc);subs(e);off++;return;
      case 'cv':if(e.ty==='R'&&e.e.k==='v'&&e.e.ty==='I'&&!loopv[e.e.v]){off++;return} /* FLTR 2,S; the variable of an AOBJN loop: MOVEI 3,0(2) and FLTR 3,3 */
      case 'neg':case 'not':case 'nz':ex(e.e);off++;return;
      case 'ar':case 'rel':case 'log':
        if(sig(e.a)===sig(e.b)&&!leaf(e.a)&&!hasFn(e.a)){e.same=true;ex(e.a);e.pc=off+1;off+=2;return} /* the same thing twice: worked out once */
        if(e.k==='rel'&&e.a.ty==='C')args+=3; /* LEQ. and the like */
        var A=e.a,B=e.b;
        if(e.k==='ar'&&(e.op==='+'||e.op==='*')&&A.k==='v'&&B.k==='v'&&vord.indexOf(B.v)<vord.indexOf(A.v)){A=e.b;B=e.a} /* J*I as I*J: MOVE 2,I and IMUL 2,J */
        if(!leaf(B)&&B.k!=='el')ex(B);else if(leaf(B)&&B.k!=='v')lit(B);
        if(e.k==='ar'&&e.op==='-'&&A.k==='v'&&B.k==='v'&&vord.indexOf(B.v)<vord.indexOf(A.v))off++; /* J-I as -I+J: MOVN 2,I and ADD 2,J, J kept where it is; I-J: SUB 2,J */
        else{ex(A);if(e.k==='ar'&&leaf(A))delete regs[key(A)]} /* I*J with I in a register: IMUL 2,J, and I is no longer there */
        e.pc=off;off++;if(e.k!=='ar')off++;
        if(e.k==='ar'&&e.op==='*'&&A.k==='v'&&B.k==='c'&&(B.ty==='I'||B.ty==='R')&&Number.isInteger(B.v)&&B.v>2&&mulw(B.v)===2)off++; /* J=I*3: ASH 2,1 and ADD 2,I; Y=X*5.0: FSC 3,2 and FADR 3,X; times 4: ASH or FSC alone; times 6: IMULI or FMPRI (FORTRAN-20 V10 under KLH10) */
        return;
      case 'pow':
        if(e.b.k==='c'&&e.b.ty==='I'&&e.b.v>=0&&e.b.v<=4096){ex(e.a);e.pc=off;off+=e.b.v<2?(e.b.v?0:1):powChain(e.b.v).length;return}
        [e.a,e.b].forEach(function(x){if(!leaf(x))ex(x),off++;else argl(x)});
        e.pc=off+1;off+=2;args+=3;return; /* EXP1., EXP2. or EXP3.; a constant passed to it is a literal (X**3000000000 and I**3000000000 share 400100,,[026264057000]) */
      case 'in':
        if(CONVFN[e.n]&&e.a.length===1&&e.a[0].k==='cv'){ex(e.a[0]);e.pc=off-1;return} /* FLOAT(S): the conversion itself, FLTR 2,S */
        if(INLINEFN[e.n]){e.a.forEach(function(x){ex(x)});e.pc=off;off++;return}
        e.a.forEach(function(x){if(!leaf(x))ex(x),off++;else argl(x)});ext[e.n]=true;e.pc=off+1;call(e.a.length);return; /* SQRT(2.0): 400200,,[202400000000] */
      case 'fn':e.a.forEach(function(x){if(!leaf(x))ex(x),off++;else argl(x)});e.pc=off+1;call(e.a.length);return;
      default:(e.a&&e.a.k?[e.a,e.b]:[]).forEach(function(x){if(x&&x.k)ex(x)});off+=2;return;
    }
  }
  function isZ(e){return e.k==='c'&&(e.ty==='D'?e.v.m===B0:e.v===0)}
  function shift(o,d){Object.keys(o).forEach(function(k){var v=o[k];if(typeof v==='number'&&/^(loc|pc|ioAt|lstAt|callAt)$/.test(k))o[k]=v+d;else if(v&&typeof v==='object')shift(v,d)})}
  function body(i,s){ /* what a DO loop holds: another DO or a call, or I/O */
    var o={sub:false,io:false},d=0;
    for(var j=i+1;j<u.stmts.length;j++){var b=u.stmts[j];
      [b,b.k==='lif'?b.s:null].forEach(function(x){if(!x)return;if(x.k==='do'||x.k==='call'||sig(x).indexOf('"k":"fn"')>=0)o.sub=true;else if(/^(io|pos|open|close)$/.test(x.k))o.io=true});
      if(s.end){if(b.label===s.end)break}else if(b.k==='do'&&!b.end)d++;else if(b.k==='enddo'){if(!d)break;d--}
    }
    return o;
  }
  function inMem(i,s){ /* a DO loop whose variable is wanted in memory: passed to FLOAT and the like (FLTR 4,I; A(I)=I is MOVEI 3,0(2)
       and FLTR 3,3), or a GOTO out of it (FORTRAN-20 V10 under KLH10) */
    var labs={},B=[],j,v=s.v.v;
    function passed(x){if(!x||typeof x!=='object')return false;if((x.k==='in'||x.k==='fn')&&x.a.some(function(a){var b=a.k==='cv'?a.e:a;return b.k==='v'&&b.v===v}))return true;return Object.keys(x).some(function(k){return passed(x[k])})}
    for(j=i+1;j<u.stmts.length;j++){B.push(u.stmts[j]);if(u.stmts[j].label)labs[u.stmts[j].label]=true;if(u.stmts[j].label===s.end)break}
    return B.some(function(b){
      if(passed(b))return true;
      var g=b.k==='lif'?b.s:b;
      return (g.k==='goto'?[g.l]:g.k==='cgoto'||g.k==='aif'?g.ls||g.l||[]:[]).some(function(l){return !labs[l]});
    });
  }
  function next(i,l){ /* nothing but GOTO l and CONTINUE between statement i and label l */
    for(var j=i+1;j<u.stmts.length;j++){var x=u.stmts[j];if(x.label===l)return true;if(x.label&&(jumps[x.label]||ends[x.label])||!(x.k==='cont'||x.k==='goto'&&x.l===l))return false}
    return false;
  }
  function lif(s,i){ /* IF (I.GT.0) GOTO 20 with I in 2: JUMPG 2,20P; with I in memory: SKIPLE 2,I and JRST 20P; IF (I.GT.J) GOTO 20: MOVE 2,I,
       CAMLE 2,J, JRST 20P; another statement is jumped around (JUMPLE 2,2M), or skipped when it is one word (SKIPL L and MOVEM 2,J); each
       half of .AND. or .OR. as MOVEI 2,0, CAML 2,I and JRST; a GOTO to the next statement leaves only the load (FORTRAN-20 V10 under KLH10) */
    var c=s.c,t=s.s,go=t.k==='goto'||t.k==='ret'&&u.kind!=='program',jr=1,skip=true,before=Object.assign({},regs);
    function num(r){return r.k==='rel'&&!/^[CDL]$/.test(r.ct)?r:null}
    function lv(r){return r.ty==='L'&&(r.k==='v'||r.k==='not'&&r.e.k==='v')?(r.k==='v'?r:r.e):null}
    var nxt=u.stmts[i+1];if(nxt)delete nxt.over;
    var over=go&&t.k==='goto'&&nxt&&!nxt.label&&u.stmts[i+2]&&u.stmts[i+2].label===t.l,use=go?(nxt&&!nxt.label?nxt:null):t; /* IF (I.EQ.J) GOTO 10, K=0, 10 ...: a skip over the one word */
    function uses(x,n){var re=new RegExp('"k":"v","ty":"\\w*","v":"'+n+'"');return (x.k==='set'?[x.e].concat(x.t.k==='el'?x.t.ix:[]):[x]).some(function(y){return re.test(sig(y))})}
    function cmp(r){ /* the operand the statement goes on to use is the one loaded: IF (I.LT.J) K=J+1 as MOVE 2,J, CAMG 2,I, JRST, ADDI 2,1 */
      var A=r.a,B=r.b;if(A.k==='v'&&B.k==='v'&&!regs[key(A)]&&!regs[key(B)]&&use&&uses(use,B.v)&&!uses(use,A.v)){A=r.b;B=r.a}
      if(!leaf(B))ex(B);else if(B.k!=='v')lit(B);ex(A);off++;if(A.k==='v'&&!loopv[A.v])regs[key(A)]=true} /* the variable of an AOBJN loop, MOVEI 3,0(2), is not looked for there again: IA(I)=I+1 as MOVEI 3,1 and ADDI 3,0(2) */
    var R=num(c),L=lv(c);
    if(t.k==='goto'&&next(i,t.l)&&(R||L)){if(R)ex(R.a);t.loc=off;return}
    if(R){if(isZ(R.b)&&R.a.k==='v'&&!regs[key(R.a)]){off++;regs[key(R.a)]=true;skip=false}else if(isZ(R.b)){ex(R.a);off++;jr=0}else cmp(R)} /* before one word, SKIPLE 2,I and JRST become MOVE 2,I and CAILE 2,0 */
    else if(L){off++;if(regs[key(L)])jr=0}
    else if(c.k==='log'&&(c.op==='.AND.'||c.op==='.OR.')&&(num(c.a)||lv(c.a))&&(num(c.b)||lv(c.b))){
      [c.a,c.b].forEach(function(x){var r=num(x);if(!r)off+=2;else if(isZ(r.b)&&r.a.k==='v'&&!regs[key(r.a)])off+=3;else{cmp(r);off++}});jr=0;skip=false;
    }
    else{ex(c);off++;st(t);return}
    var e1=nxt&&nxt.label&&nxt.k==='cont'&&endv[nxt.label]&&endv[nxt.label].length===1&&matv[endv[nxt.label][0]]&&u.stmts[i+2]&&u.stmts[i+2].label===t.l;
    if(t.k==='goto'&&e1)jr=0; /* IF (K.GT.20) GOTO 70 last in the loop, 70 just after it: CAIG 4,24 skips the AOBJN */
    off+=jr;
    if(go){t.loc=off-1;if(over&&jr&&skip)nxt.over=true;return}
    var at=off;st(t);
    if(jr&&skip&&off-at===1){off--;shift(t,-1)}
    regs=before;if(t.k==='set')drop(t.t.v);else if(t.k!=='io')regs={};
  }
  function st(s,i){
    s.loc=off;var nx=i===undefined?null:u.stmts[i+1],at0=off;
    switch(s.k){
      case 'set':
        if(s.t.ty==='C')args+=3; /* CASNN.'s argument block: its count, the two strings (FORTRAN-20 V10 under KLH10) */
        var o2=s.t.k==='v'&&s.e.k==='ar'&&(s.e.op==='+'||s.e.op==='*')?(s.e.a.k==='v'&&s.e.a.v===s.t.v?s.e.b:s.e.b.k==='v'&&s.e.b.v===s.t.v?s.e.a:null):null;
        if(o2&&!(o2.k==='v'&&o2.v===s.t.v)){ /* J=J+5: MOVEI 2,5 and ADDB 2,J; K=K+J with J in a register: ADDM 2,K; S=S+A(I): MOVE 3,A-1(2) and FADRM 3,S (FORTRAN-20 V10 under KLH10) */
          var kept=(leaf(o2)||o2.k==='el')&&regs[key(o2)];
          var aos=s.e.op==='+'&&s.t.ty==='I'&&o2.k==='c'&&o2.ty==='I'&&o2.v===1; /* K=K+1: AOS 4,K, K left in 4 (FORTRAN-20 V10 under KLH10) */
          if(!kept&&!aos){if(leaf(o2)){off++;if(o2.k!=='v')lit(o2)}else ex(o2)}
          s.e.pc=off;off++;drop(s.t.v);
          if(kept&&o2.k!=='el')delete regs['v:'+s.t.v];else{delete regs[key(o2)];regs['v:'+s.t.v]=true} /* IA(I)=I*I then S=S+IA(I): ADDB 3,S, S left in 3 */
          break;
        }
        var fnv=u.kind==='function'&&s.t.k==='v'&&s.t.v===(u.fv||u.name)&&nx&&nx.k==='ret'&&nx.end,la=u.args[u.args.length-1]; /* F=2.0 just before END: MOVSI 0,202400 and POPJ; G=X+1.0 first in FUNCTION G(X): FADRI 0,201400, X still in 0 from MOVE 0,@0(16) */
        if(fnv&&i===0&&la&&u.vars[la]&&!u.vars[la].dims&&u.vars[la].ty!=='C')regs['v:'+la]=true;
        var lv0=s.e.k==='v'&&loopv[s.e.v]; /* the variable of an AOBJN loop stored as it is: HRRZM 2,IA-1(2), HRRZM 2,K */
        if(s.t.k==='el')subs(s.t);
        if(s.e.k==='c'&&(!s.e.v||s.e.ty==='L')&&(s.t.k==='v'||s.t.k==='el')&&s.e.ty!=='C'&&s.e.ty!=='D'&&!(u.kind!=='program'&&off===off0)){if(s.t.k==='el')s.t.ix.forEach(ixc);off++;regs[key(s.e)]=true} /* SETZB 2,S; SETZB 3,IA-1(2); L=.TRUE.: SETOB 2,L; not at a subprogram's 3M, its first statement: MOVEI 2,0 and MOVEM 2,M */
        else{if(s.t.k==='el')s.t.ix.forEach(ixc);if(!lv0)ex(s.e);off+=fnv?0:1;if(leaf(s.e)&&!lv0)regs[key(s.e)]=true}
        drop(s.t.v);if(s.t.k==='v'||s.t.k==='el'&&s.t.ty!=='C'&&s.e.k!=='v')regs[key(s.t)]=true; /* the value stored stays in its register: IA(I)=I*I leaves IA(I) in 3; IA(I)=I leaves I there, and K=K+IA(I) loads the element again */
        break;
      case 'io':
        if(!s.unit||s.unit.k!=='v')iofs[s.kw==='TYPE'||s.kw==='ACCEPT'||s.kw==='PRINT'?s.kw:sig(s.unit)]=true; /* a low-segment word for each unit given as a constant (TYPE -1, ACCEPT -4, PRINT -3, 5), shared by every FORMAT and by reads and writes; none for a variable; .Q0000 for an expression (FORTRAN-20 V10 under KLH10) */
        s.list.forEach(function(x){if(x.k==='ido'){off+=4;return}if(leaf(x)&&x.k!=='v'&&rank(x.ty))lits[key(x)]=true;if(s.op==='w'&&!leaf(x)&&x.k!=='el')ex(x),off++}); /* a constant in the list: 401100,,[1] */
        if(s.unit&&!leaf(s.unit))ex(s.unit),off++;
        s.ioAt=off+1;args+=3;
        if(s.list.length){s.lstAt=off+3;off+=4;args+=s.list.length+2}else{s.lstAt=off+2;off+=3}
        break;
      case 'call':s.a.forEach(function(x){if(!leaf(x)&&x.k!=='el')ex(x),off++;else argl(x)});s.callAt=off+1;call(s.a.length);break;
      case 'pause':s.callAt=off+1;off+=2;calls=true;break;
      case 'stop':off+=2;calls=true;break;
      case 'ret':off+=s.end?(sv?2:1):nx&&nx.k==='ret'&&nx.end?0:1;break; /* RETURN just before END: no code; END: MOVE 16,.A0016 if it was saved, and POPJ */
      case 'goto':if(i===undefined||!next(i,s.l))off++;break; /* GOTO 20 to the next statement: no code */
      case 'cgoto':ex(s.e);off+=2;break;
      case 'aif':ex(s.e);off+=3;break;
      case 'lif':lif(s,i);break;
      case 'bif':case 'elseif':ex(s.c);off++;break;
      case 'else':off++;break;
      case 'do': /* MOVE 2,[-n,,1] for constant bounds */
        dos++;var tail=2,rin=false;
        if(s.wh){ex(s.wh);off++;nolit++}
        else if([s.e1,s.e2,s.e3].every(function(x){return !x||x.k==='c'})){
          var b=body(i,s),one=!s.e3||s.e3.v===1;
          if(one&&b.sub){off+=3;tail=3;lits['do:'+s.e1.v+','+s.e2.v+',1']=true} /* around another loop or a call: MOVE 2,[777775000001], HLREM 2,.S0000, HRRZM 2,I; at its end AOS 2,I, AOSGE .S0000, JRST */
          else if(one&&b.io){off+=2;tail=3;rin=true} /* around I/O: MOVNI 3,3, MOVEI 2,1; at its end ADDI 2,1, AOJL 3, MOVEM 2,I */
          else{off++;lits['do:'+s.e1.v+','+s.e2.v+','+(s.e3?s.e3.v:1)]=true;if(one&&s.v){if(s.end&&inMem(i,s)){off++;tail=1;matv[s.v.v]=true}else loopv[s.v.v]=true}} /* AOBJN 2 and HRRZM 2,I at its end; with I wanted in memory, HRRZM 2,I at its top and AOBJN alone at its end */
        }
        else if(s.e1.k==='c'&&s.e1.v===1&&!s.e3&&s.e2.k==='v'){if(body(i,s).sub){off+=5;tail=4}else{off+=3;tail=3;rin=true}nolit++} /* DO 20 I=1,N: MOVN 3,N, MOVEI 2,1, MOVEM 3,.S0000, JUMPGE, MOVEM 2,I; at its end AOS 2,I, AOSGE .S0000, JRST, MOVEM 2,I; with no loop or call inside, in registers: MOVN 3,N, MOVEI 2,1, JUMPGE; ADDI 2,1, AOJL 3, MOVEM 2,I (FORTRAN-20 V10 under KLH10) */
        else{[s.e1,s.e2,s.e3].forEach(function(x){if(x&&x.k!=='c')ex(x),off++});off++;nolit++}
        regs={};if(rin)regs['v:'+s.v.v]=true; /* the variable kept in 2: MOVEM 2,IA-1(2) */
        if(s.end){ends[s.end]=(ends[s.end]||0)+tail;(endv[s.end]=endv[s.end]||[]).push(s.v&&s.v.v)}else dstack.push(tail);break;
      case 'enddo':off+=dstack.pop()||2;break;
      case 'pos':case 'open':case 'close':off+=2;args+=3;break;
      case 'cont':break;
      default:off++;
    }
    if(s.over&&off-at0===1){off--;shift(s,-1)} /* the IF before it skips it: no JRST */
    if(s.label&&ends[s.label]){off+=ends[s.label];endv[s.label].forEach(function(v){drop(v);delete loopv[v];delete matv[v]})} /* the loop's end: AOBJN and the variable's last value; the rest stays in the registers (S after ADDB 3,S) */
  }
  var jumps={},endv={},loopv={},matv={},off0=off;
  u.stmts.forEach(function f(x){if(x.k==='goto')jumps[x.l]=true;else if(x.k==='cgoto'||x.k==='aif')(x.ls||x.l).forEach(function(l){jumps[l]=true});else if(x.k==='lif')f(x.s);else if(x.k!=='do')['end','err'].forEach(function(k){if(typeof x[k]==='string')jumps[x[k]]=true})});
  u.stmts.forEach(function(s,i){if(s.label&&(jumps[s.label]||!ends[s.label]))regs={};st(s,i)}); /* a label jumped to: nothing known in the registers there */
  return {words:off,args:args,ext:ext,dos:dos,lits:Object.keys(lits).length+nolit,iofs:Object.keys(iofs).length,calls:calls||args>0,sv:!!sv};
}
function Program(units,ctx){
  var self=this;
  this.units={};this.order=units;this.commons={};this.ctx=ctx;
  this.end=layoutUnits(units);
  units.forEach(function(u){self.units[u.name==='MAIN.'?'MAIN.':u.name]=u;u.st=null});
  this.main=units.filter(function(u){return u.kind==='program'})[0];
}
Program.prototype.storage=function(u){ /* the unit's variables, made once */
  if(u.st)return u.st;
  var st={},self=this,F={u:u,st:st};
  u.st=st;
  Object.keys(u.common).forEach(function(b){
    var blk=self.commons[b]||(self.commons[b]=[]);
    u.common[b].forEach(function(n,i){
      var v=u.vars[n];
      if(!blk[i])blk[i]=v.dims?{arr:{d:[]},off:0,ty:v.ty,len:v.len}:new Cell(zero(v.ty,v.len));
      var s=blk[i];
      if(v.dims){st[n]={arr:s.arr||{d:[]},off:0,ty:v.ty,len:v.len,dims:null};self.dims(F,n)}
      else st[n]=s instanceof Cell?s:new Cell(zero(v.ty,v.len));
    });
  });
  Object.keys(u.vars).forEach(function(n){
    if(P.has(st,n))return;
    var v=u.vars[n];
    if(v.dummy)return;
    if(v.dims){st[n]={arr:{d:[]},off:0,ty:v.ty,len:v.len,dims:null};self.dims(F,n);var A=st[n],z=zero(v.ty,v.len);for(var i=0;i<A.size;i++)A.arr.d[i]=z}
    else st[n]=new Cell(zero(v.ty,v.len));
  });
  u.data.forEach(function(d){ /* DATA */
    var refs=[];
    d.names.forEach(function(lv){
      if(lv.k==='v'&&u.vars[lv.v].dims){var A=st[lv.v];for(var i=0;i<A.size;i++)refs.push({ty:A.ty,len:A.len,r:new Ref(A.arr,A.off+i)})}
      else refs.push({ty:lv.ty,len:u.vars[lv.v].len,r:self.ref(F,lv)});
    });
    refs.forEach(function(x,i){var e=d.vals[i];if(!e)return;var val=self.ev(e,F);rset(x.r,x.ty==='C'?fitC(val,x.len):convV(val,e.ty,x.ty))});
  });
  return st;
};
Program.prototype.dims=function(F,n){
  var v=F.u.vars[n],A=F.st[n],self=this,size=1;
  A.dims=v.dims.map(function(d){var lo=self.ev(d[0],F),hi=self.ev(d[1],F);size*=Math.max(0,hi-lo+1);return [lo,hi]});
  A.size=size;
};
Program.prototype.where=function(F,s){ /* MAIN.+126 in MAIN. (PC 515) */
  var u=F.u,nm=u.name,off=(s&&s.loc||0);
  return nm+'+'+off.toString(8)+' in '+nm+' (PC '+(u.base+off).toString(8)+')';
};
Program.prototype.idx=function(F,e){
  var A=F.st[e.v],self=this,k=0,mul=1;
  if(!A.dims)this.dims(F,e.v);
  e.ix.forEach(function(x,i){var s=self.ev(x,F),d=A.dims[i];k+=(s-d[0])*mul;mul*=d[1]-d[0]+1});
  return k;
};
Program.prototype.ref=function(F,e){ /* what an argument or a target is */
  if(e.k==='v'){if(F.ov&&P.has(F.ov,e.v))return new Cell(F.ov[e.v]);var s=F.st[e.v];if(!s)throw new RunErr('fatal','Unbound dummy '+e.v);if(s.arr)return s;return s}
  if(e.k==='el'){var A=F.st[e.v];return new Ref(A.arr,A.off+this.idx(F,e))}
  return new Cell(this.ev(e,F));
};
Program.prototype.ev=function(e,F){ /* an expression with no user function in it */
  var self=this,ctx=this.ctx,a,b;
  switch(e.k){
    case 'c':return e.v;
    case 'v':{if(F.ov&&P.has(F.ov,e.v))return F.ov[e.v];var s=F.st[e.v];if(!s)throw new RunErr('fatal','Unbound dummy '+e.v);if(s.arr)return s.arr.d[s.off];return s.v}
    case 'el':{var A=F.st[e.v];return A.arr.d[A.off+this.idx(F,e)]}
    case 'ss':{var str=this.ev(e.e,F),i=e.a?this.ev(e.a,F):1,j=e.b?this.ev(e.b,F):str.length;return str.slice(i-1,j)}
    case 'cv':return convV(this.ev(e.e,F),e.e.ty,e.ty);
    case 'neg':a=this.ev(e.e,F);return e.ty==='D'?dpNeg(a):e.ty==='I'?iw(-a):-a;
    case 'nz':a=this.ev(e.e,F);return e.e.ty==='D'?a.m!==B0:!!a;
    case 'not':return !this.ev(e.e,F);
    case 'pack':{var ps=String(this.ev(e.e,F)).slice(0,5).padEnd(5),pw=0;for(var pi=0;pi<5;pi++)pw=pw*128+(ps.charCodeAt(pi)&127);pw*=2;return e.ty==='I'?s36(pw):pdpFloat(pw)}
    case 'cat':return String(this.ev(e.a,F))+String(this.ev(e.b,F));
    case 'log':a=this.ev(e.a,F);b=this.ev(e.b,F);return e.op==='.AND.'?a&&b:e.op==='.OR.'?a||b:e.op==='.EQV.'?a===b:a!==b;
    case 'rel':{
      a=this.ev(e.a,F);b=this.ev(e.b,F);var c;
      if(e.ct==='C'){var n=Math.max(a.length,b.length);a=a.padEnd(n);b=b.padEnd(n);c=a<b?-1:a>b?1:0}
      else if(e.ct==='D')c=dpCmp(a,b);
      else if(e.ct==='L')c=a===b?0:1;
      else c=a<b?-1:a>b?1:0;
      return {'.EQ.':c===0,'.NE.':c!==0,'.LT.':c<0,'.LE.':c<=0,'.GT.':c>0,'.GE.':c>=0}[e.op];
    }
    case 'ar':a=this.ev(e.a,F);b=e.same?a:this.ev(e.b,F);ctx.pcAt=e.pc;return this.arith(e.op,e.ty,a,b,F);
    case 'pow':return this.pow(e,this.ev(e.a,F),this.ev(e.b,F),F);
    case 'in':a=e.a.map(function(x){return self.ev(x,F)});ctx.pcAt=e.pc;return this.intr(e,a,F);
    case 'sf':{
      var sf=F.u.sf[e.n],ov={},F2={u:F.u,st:F.st,ov:ov};
      sf.args.forEach(function(nm,i){var x=e.a[i];var val=self.ev(x,F);var want=F.u.vars[nm]&&F.u.vars[nm].decl?F.u.vars[nm].ty:implicitType(F.u,nm).t;ov[nm]=x.ty!==want&&rank(x.ty)&&rank(want)?convV(val,x.ty,want):val});
      return this.ev(sf.body,F2);
    }
  }
  throw new RunErr('fatal','Bad expression '+e.k);
};
Program.prototype.evG=function*(e,F){ /* one that calls a user function */
  if(!hasFn(e))return this.ev(e,F);
  var self=this;
  if(e.k==='fn')return yield* this.call(e.n,e.a,F,true,e);
  /* evaluate its parts first, then the node over constants */
  var c={};Object.keys(e).forEach(function(k){c[k]=e[k]});c.hf=false;
  for(var k of ['a','b','e']){if(c[k]&&typeof c[k]==='object'&&!Array.isArray(c[k])&&hasFn(c[k])){var t=c[k].ty;c[k]={k:'c',ty:t,v:yield* this.evG(c[k],F),hf:false}}}
  if(Array.isArray(e.a)){c.a=[];for(var x of e.a)c.a.push(hasFn(x)?{k:'c',ty:x.ty,v:yield* this.evG(x,F),hf:false}:x)}
  if(e.ix){c.ix=[];for(var y of e.ix)c.ix.push(hasFn(y)?{k:'c',ty:'I',v:yield* this.evG(y,F),hf:false}:y)}
  return this.ev(c,F);
};
Program.prototype.arith=function(op,ty,a,b,F){
  var ctx=this.ctx;
  if(ty==='D'){
    if(op==='+')return dpAdd(a,b);if(op==='-')return dpAdd(a,dpNeg(b));if(op==='*')return dpMul(a,b);
    if(b.m===B0){ctx.trap('Floating divide check',F);return a.m<B0?dpNeg(dpOf(FMAX)):dpOf(FMAX)}
    return dpDiv(a,b);
  }
  if(ty==='I'){
    if(op==='+')return this.ovf(a+b,F);if(op==='-')return this.ovf(a-b,F);
    if(op==='*'){var p=a*b;if(!Number.isSafeInteger(p)){var bp=BigInt(a)*BigInt(b);if(bp>=BigInt(TWO35)||bp< -BigInt(TWO35)){ctx.trap('Integer overflow',F)}return Number(BigInt.asIntN(36,bp))}return this.ovf(p,F)}
    if(b===0){ctx.trap('Integer divide check',F);return a<0?-IMAX:IMAX}
    return Math.trunc(a/b);
  }
  var r;
  if(op==='+')r=a+b;else if(op==='-')r=a-b;else if(op==='*')r=a*b;
  else{if(b===0){ctx.trap('Floating divide check',F);return a<0?-FMAX:FMAX}r=a/b}
  return this.fchk(fr(r),F);
};
Program.prototype.ovf=function(x,F){if(x>=TWO35||x< -TWO35){this.ctx.trap('Integer overflow',F);return iw(x)}return x};
Program.prototype.fchk=function(r,F){
  var a=Math.abs(r);
  if(a>FMAX||!isFinite(r)){this.ctx.trap('Floating overflow',F);return r<0?-FMAX:FMAX}
  if(a&&a<FMIN){this.ctx.trap('Floating underflow',F);return 0}
  return r;
};
Program.prototype.pow=function(e,a,b,F){
  var ty=e.ty;
  if(e.b.ty==='I'){
    if(ty==='I'){if(b<0)return a===1?1:a===-1?(b%2?-1:1):a===0?(this.ctx.trap('Integer divide check',F),IMAX):0;var r=1;
      if(b>4096){ /* past 36 bits for any base but 0, 1 and -1: EXP1. gives the largest integer (I=3, I**3000000000: FORTRAN-20 V10 under KLH10) */
        if(a===0||a===1)return a;if(a===-1)return b%2?-1:1;
        this.ctx.pcAt=e.pc;this.ctx.mathErr('EXP1','Result overflow',F);return a<0&&b%2?-IMAX:IMAX;
      }
      /* a power to a constant: squarings and multiplications, each IMUL that overflows a trap at its own place (K=2,
         K**100: x**50 squared overflows, once; FORTRAN-20 V10 under KLH10); to a variable, EXP1. the same way */
      var ch=powChain(b),cst=e.b.k==='c';r=a;
      for(var i=0;i<ch.length;i++){var bp=BigInt(r)*BigInt(ch[i]==='s'?r:a);r=Number(BigInt.asIntN(36,bp));
        if(bp>=BigInt(TWO35)||bp< -BigInt(TWO35)){this.ctx.pcAt=(e.pc||0)+(cst?i:0);this.ctx.trap('Integer overflow',F)}}
      return b?r:1}
    var neg=b<0,n=Math.abs(b),acc=ty==='D'?dpOf(1):1,x=a;
    while(n){if(n&1)acc=ty==='D'?dpMul(acc,x):fr(acc*x);n=Math.floor(n/2);if(n)x=ty==='D'?dpMul(x,x):fr(x*x)}
    if(neg)acc=ty==='D'?dpDiv(dpOf(1),acc):fr(1/acc);
    return ty==='D'?acc:this.fchk(acc,F);
  }
  var av=ty==='D'?dpNum(a):a,bv=e.b.ty==='D'?dpNum(b):b;
  if(av<0){this.ctx.mathErr('EXP3','Negative base to a real power',F);av=-av}
  var r2=Math.pow(av,bv);
  return ty==='D'?dpOf(r2):this.fchk(fr(r2),F);
};
function dsqrt(d){ /* exactly, to 62 bits */
  if(d.m<=B0)return new DP(B0,0);
  var m=d.m,e=d.e;if(e%2){m<<=B1;e--}
  m<<=BigInt(128);e-=128;
  var x=BigInt(Math.floor(Math.sqrt(Number(m))))||B1;
  for(var i=0;i<200;i++){var y=(x+m/x)>>B1;if(y===x||y===x+B1&&y*y>m)break;x=y}
  while(x*x>m)x-=B1;
  return dn(x,e/2);
}
Program.prototype.intr=function(e,A,F){
  var n=e.n,ty=e.ty,aty=e.aty,self=this,ctx=this.ctx;
  function num(x){return aty==='D'?dpNum(x):x}
  function back(x){return ty==='D'?dpOf(x):ty==='I'?iw(Math.trunc(x)):self.fchk(fr(x),F)}
  function cmp(a,b){return aty==='D'?dpCmp(a,b):a<b?-1:a>b?1:0}
  switch(n){
    case 'ABS':case 'IABS':case 'DABS':return aty==='D'?(A[0].m<B0?dpNeg(A[0]):A[0]):Math.abs(A[0]);
    case 'MOD':case 'AMOD':case 'DMOD':
      if(aty==='I'){if(A[1]===0){ctx.trap('Integer divide check',F);return 0}return A[0]%A[1]}
      if(aty==='D'){var q=dpNum(A[0])/dpNum(A[1]);return dpAdd(A[0],dpNeg(dpMul(dpOf(Math.trunc(q)),A[1])))}
      return fr(A[0]-Math.trunc(A[0]/A[1])*A[1]);
    case 'MAX':case 'MAX0':case 'AMAX1':case 'DMAX1':case 'AMAX0':case 'MAX1':
    case 'MIN':case 'MIN0':case 'AMIN1':case 'DMIN1':case 'AMIN0':case 'MIN1':{
      var best=A[0],mx=/MAX/.test(n);A.forEach(function(x){var c=cmp(x,best);if(mx?c>0:c<0)best=x});
      return convV(best,aty,ty);
    }
    case 'INT':case 'IFIX':case 'IDINT':return iw(Math.trunc(num(A[0])));
    case 'REAL':case 'FLOAT':case 'SNGL':return convV(A[0],aty,'R');
    case 'DBLE':case 'DFLOAT':return convV(A[0],aty,'D');
    case 'NINT':case 'IDNINT':{var v=num(A[0]);return iw(v<0?-Math.floor(-v+0.5):Math.floor(v+0.5))}
    case 'ANINT':case 'DNINT':{var w=num(A[0]);return back(w<0?-Math.floor(-w+0.5):Math.floor(w+0.5))}
    case 'AINT':case 'DINT':return back(Math.trunc(num(A[0])));
    case 'SQRT':case 'DSQRT':case 'SQRTF':
      if(num(A[0])<0){ctx.mathErr('SQRT','SQRT of negative argument',F,ty==='D'?'DSQRT':'SQRT');A[0]=aty==='D'?dpNeg(A[0]):-A[0]}
      return aty==='D'?dsqrt(A[0]):back(Math.sqrt(A[0]));
    case 'SIN':case 'DSIN':return back(Math.sin(num(A[0])));
    case 'COS':case 'DCOS':return back(Math.cos(num(A[0])));
    case 'TAN':case 'DTAN':return back(Math.tan(num(A[0])));
    case 'ASIN':case 'DASIN':return back(Math.asin(num(A[0])));
    case 'ACOS':case 'DACOS':return back(Math.acos(num(A[0])));
    case 'ATAN':case 'DATAN':return back(Math.atan(num(A[0])));
    case 'ATAN2':case 'DATAN2':return back(Math.atan2(num(A[0]),num(A[1])));
    case 'SINH':return back(Math.sinh(num(A[0])));case 'COSH':return back(Math.cosh(num(A[0])));case 'TANH':return back(Math.tanh(num(A[0])));
    case 'EXP':case 'DEXP':{var x=Math.exp(num(A[0]));if(!isFinite(x)||x>FMAX){ctx.trap('Floating overflow',F);return back(FMAX)}return back(x)}
    case 'LOG':case 'ALOG':case 'DLOG':case 'LOG10':case 'ALOG10':case 'DLOG10':{
      var z=num(A[0]),ten=/10$/.test(n);
      if(z<=0){ctx.mathErr(ten?'ALOG10':'ALOG',(z===0?'Zero':'Negative')+' arg to '+(ten?'ALOG10':'ALOG'),F,n);if(z===0)return back(-FMAX);z=-z}
      return back(ten?Math.log10(z):Math.log(z));
    }
    case 'SIGN':case 'ISIGN':case 'DSIGN':{var mag=num(A[0]),sg=num(A[1]);return back(sg<0?-Math.abs(mag):Math.abs(mag))}
    case 'DIM':case 'IDIM':{var dd=num(A[0])-num(A[1]);return back(dd>0?dd:0)}
    case 'DPROD':return dpMul(dpOf(A[0]),dpOf(A[1]));
    case 'LEN':return String(A[0]).length;
    case 'INDEX':{var p=String(A[0]).indexOf(String(A[1]));return p+1}
    case 'CHAR':return String.fromCharCode(A[0]&127);
    case 'ICHAR':return String(A[0]).charCodeAt(0)||0;
    case 'LGE':return A[0]>=A[1];case 'LGT':return A[0]>A[1];case 'LLE':return A[0]<=A[1];case 'LLT':return A[0]<A[1];
    case 'RAN':{ctx.seed=(ctx.seed*1103515245+12345)%2147483648;return fr(ctx.seed/2147483648)}
  }
  throw new RunErr('fatal','No such function '+n);
};
Program.prototype.assign=function(F,t,val,vty){
  var u=F.u;
  if(t.k==='ss'){ /* into part of a string */
    var base=t.e,cur=this.ev(base,F),i=t.a?this.ev(t.a,F):1,j=t.b?this.ev(t.b,F):cur.length;
    var piece=fitC(val,j-i+1),nv=cur.slice(0,i-1)+piece+cur.slice(j);
    var r=this.ref(F,base);rset(r,nv);return;
  }
  var r2=this.ref(F,t),len=u.vars[t.v]?u.vars[t.v].len:1;
  if(t.ty==='C'){var s=F.st[t.v];if(s&&s.clen!==undefined)len=s.clen;rset(r2,fitC(val,len<0?String(rget(r2)).length:len));return}
  rset(r2,val);
};
Program.prototype.call=function*(name,args,F,isFn,node){ /* CALL, or a function in an expression */
  var u=this.units[name],self=this;
  if(!u)throw new RunErr('fatal','Undefined subprogram '+name);
  var refs=[];
  for(var x of args){
    var r;
    if(x.k==='v'&&!(F.ov&&P.has(F.ov,x.v))){var s=F.st[x.v];r=s&&s.arr?{arr:s.arr,off:s.off,ty:s.ty,len:s.len,whole:true,size:s.size}:this.ref(F,x)}
    else if(x.k==='el'){var A=F.st[x.v];r=new Ref(A.arr,A.off+this.idx(F,x));r.ty=A.ty;r.len=A.len}
    else r=new Cell(hasFn(x)?yield* this.evG(x,F):this.ev(x,F));
    refs.push({r:r,e:x});
  }
  var st=this.storage(u),F2={u:u,st:st};
  u.args.forEach(function(a,i){
    var got=refs[i],v=u.vars[a];
    if(!got){st[a]=new Cell(zero(v.ty,v.len));return}
    if(v.dims){
      var src=got.r,arr,off;
      if(src.whole){arr=src.arr;off=src.off}else if(src instanceof Ref){arr=src.arr;off=src.i}else{arr={d:[src.v]};off=0}
      st[a]={arr:arr,off:off,ty:v.ty,len:v.len,dims:null};
    }else if(got.r.whole){st[a]=new Ref(got.r.arr,got.r.off)}
    else{
      st[a]=got.r;
      if(v.ty==='C'&&v.len<0){var cv=String(rget(got.r));st[a].clen=cv.length}
    }
  });
  u.args.forEach(function(a){if(u.vars[a].dims)self.dims(F2,a)});
  if(isFn){var fv=u.vars[u.fv||u.name];if(!st[u.fv||u.name])st[u.fv||u.name]=new Cell(zero(fv.ty,fv.len))}
  var ctx=this.ctx,fr={u:u,F:F,s:ctx.at,o:isFn?node&&node.pc:ctx.at&&ctx.at.callAt,n:args.length,ty:args.map(function(x){return {I:'I',R:'F',D:'D',L:'L',C:'C'}[x.ty]||'I'}).join('')};
  ctx.depth++;(ctx.frames=ctx.frames||[]).push(fr); /* for the traceback: each subprogram, and where it was called from */
  yield* this.exec(u,F2); /* an error in it leaves them as they are, for its message */
  ctx.depth--;ctx.frames.pop();ctx.at=fr.s;ctx.F=F;
  if(isFn){var res=rget(st[u.fv||u.name]),rty=u.vars[u.fv||u.name].ty;return node&&node.ty!==rty&&rank(node.ty)&&rank(rty)?convV(res,rty,node.ty):res}
};
function Ret(){}
Program.prototype.exec=function*(u,F){ /* the statements of a unit, from the top */
  var S=u.stmts,pc=0,loops=[],ctx=this.ctx,self=this,chain=-1;
  function jump(l){var t=u.labels[l];if(t===undefined)throw new RunErr('fatal','Undefined label '+l);loops=loops.filter(function(L){return t>L.at&&t<=L.term});pc=t}
  for(;;){
    if(pc>=S.length){if(u.kind==='program')throw new Stop(null);return}
    var s=S[pc],next=pc+1;
    ctx.steps++;
    if((ctx.steps&255)===0)yield {tick:true};
    if(ctx.bps&&s.label&&ctx.bps[s.label]&&u.kind==='program')yield {bp:s.label};
    ctx.viaChain=chain===pc;chain=-1;
    var r=yield* this.stmt(s,F,u);
    if(r&&r.chain)chain=r.to;
    if(r===Ret)return;
    if(r&&r.jump!==undefined){jump(r.jump);continue}
    if(r&&r.to!==undefined){next=r.to}
    if(r&&r.loop){
      var L=r.loop;L.at=pc;
      if(L.n<=0){next=L.term+1;if(L.term===undefined)next=S.length}
      else loops.push(L);
    }
    pc=next;
    /* the end of DO loops whose last statement this was */
    for(;;){
      var top=loops[loops.length-1];
      if(!top||top.term!==pc-1||r&&r.jump!==undefined)break;
      if(top.wh){if(yield* this.cond(top.wh,F)){pc=top.at+1;break}loops.pop();continue}
      top.n--;
      if(top.n>0){
        var cur=rget(top.ref);rset(top.ref,top.ty==='D'?dpAdd(cur,top.inc):top.ty==='I'?iw(cur+top.inc):fr(cur+top.inc));
        pc=top.at+1;break;
      }
      var cur2=rget(top.ref);rset(top.ref,top.ty==='D'?dpAdd(cur2,top.inc):top.ty==='I'?iw(cur2+top.inc):fr(cur2+top.inc));
      loops.pop();
    }
  }
};
Program.prototype.cond=function*(e,F){return hasFn(e)?yield* this.evG(e,F):this.ev(e,F)};
Program.prototype.stmt=function*(s,F,u){
  var self=this,ctx=this.ctx;
  ctx.at=s;ctx.F=F;ctx.pcAt=null;
  switch(s.k){
    case 'set':{var val=hasFn(s.e)?yield* this.evG(s.e,F):this.ev(s.e,F);this.assign(F,s.t,val,s.e.ty);return}
    case 'lif':if(yield* this.cond(s.c,F))return yield* this.stmt(s.s,F,u);return;
    case 'aif':{var v=yield* this.cond(s.e,F),c=s.e.ty==='D'?dpCmp(v,dpOf(0)):v<0?-1:v>0?1:0;return {jump:s.l[c+1]}}
    case 'bif':case 'elseif':{ /* an ELSE IF reached from the branch above it is the end of that branch */
      if(s.k==='elseif'&&!ctx.viaChain)return {to:this.endifOf(u,s)};
      if(yield* this.cond(s.c,F))return;
      return {to:s.next,chain:true};
    }
    case 'else':if(ctx.viaChain)return;return {to:this.endifOf(u,s)};
    case 'endif':case 'cont':return;
    case 'enddo':return;
    case 'goto':return {jump:s.l};
    case 'cgoto':{var k=this.ev(s.e,F);if(k<1||k>s.ls.length)return;return {jump:s.ls[k-1]}}
    case 'do':{
      if(s.wh){var go=yield* this.cond(s.wh,F);return {loop:{wh:s.wh,term:s.term,n:go?1:0}}}
      var ref=this.ref(F,s.v),ty=s.v.ty,e1=this.ev(s.e1,F),e2=this.ev(s.e2,F),e3=s.e3?this.ev(s.e3,F):(ty==='D'?dpOf(1):1);
      var n;
      if(ty==='D'){var D1=dpNum(e1),D2=dpNum(e2),D3=dpNum(e3);n=Math.floor((D2-D1+D3)/D3)}
      else if(ty==='I'){if(e3===0)throw new RunErr('fatal','DO loop increment is zero');n=Math.trunc((e2-e1+e3)/e3)}
      else n=Math.floor(fr((e2-e1+e3)/e3)+1e-7);
      rset(ref,e1);
      return {loop:{ref:ref,ty:ty,inc:e3,n:Math.max(0,n),term:s.term}};
    }
    case 'call':{var r=yield* this.call(s.n,s.a,F,false);return}
    case 'ret':if(u.kind==='program')throw new Stop(null);return Ret;
    case 'stop':throw new Stop(s.msg==null?null:String(s.msg));
    case 'pause':{yield {pause:s.msg};return}
    case 'io':return yield* this.io(s,F);
    case 'open':this.open(s,F);return;
    case 'close':{var cu=this.ev(s.sp.UNIT,F);ctx.close(cu);return}
    case 'pos':{var pu=this.ev(s.u,F);ctx.rewind(pu,s.op);return}
  }
};
Program.prototype.endifOf=function(u,s){return s.endif!==undefined?s.endif:u.stmts.length};
Program.prototype.open=function(s,F){
  var sp={},self=this;Object.keys(s.sp).forEach(function(k){sp[k]=self.ev(s.sp[k],F)});
  this.ctx.open(sp.UNIT,sp);
};
/* the items an I/O list names, in order: {ty, v} to write, {ty, len, r, e} to read into. An implied DO steps as a DO loop does
   (an INTEGER one with a zero increment is the same error), and lets the keyboard in now and then; a list longer than the
   address space is FOROTS's memory full, as formatOut's records past it are */
Program.prototype.items=function*(L,F,rd,unit,out){
  out=out||[];
  function more(){if(out.length>=WORDS)throw new RunErr('fmt','Record too large - memory full',{op:rd?'READ':'WRITE',unit:unit,types:'IS'})}
  for(var x of L){
    if(x.k==='ido'){
      var ref=this.ref(F,x.v),e1=this.ev(x.e1,F),e2=this.ev(x.e2,F),e3=x.e3?this.ev(x.e3,F):1;
      if(x.v.ty==='I'&&e3===0)throw new RunErr('fatal','DO loop increment is zero');
      var n=Math.max(0,Math.trunc((e2-e1+e3)/e3)),cur=e1;
      for(var i=0;i<n;i++){rset(ref,cur);yield* this.items(x.items,F,rd,unit,out);cur+=e3;if((i&0xFFFF)===0xFFFF)yield {}}
      rset(ref,cur);continue;
    }
    if(x.k==='v'&&F.st[x.v]&&F.st[x.v].arr){ /* a whole array */
      var A=F.st[x.v];if(!A.dims)this.dims(F,x.v);
      for(var j=0;j<A.size;j++){more();out.push(rd?{ty:A.ty,len:A.len,r:new Ref(A.arr,A.off+j)}:{ty:A.ty,v:A.arr.d[A.off+j]})}
      continue;
    }
    more();
    if(rd)out.push({ty:x.ty,len:x.k==='v'||x.k==='el'?(F.u.vars[x.v]&&F.u.vars[x.v].len):1,lv:x,F:F});
    else out.push({ty:x.ty,v:hasFn(x)?yield* this.evG(x,F):this.ev(x,F)});
  }
  return out;
};
Program.prototype.io=function*(s,F){
  var ctx=this.ctx,unit=s.unit?this.ev(s.unit,F):-4,fmt=s.fmt,self=this,u=F.u;
  var FM=null;
  if(fmt&&fmt!=='*'){
    if(typeof fmt==='string'){FM=this.fmtOf(u,fmt)}
    else{var fv=this.ev(fmt.e,F);try{FM=parseFormat(String(fv))}catch(e){throw new RunErr('fatal','Illegal character in format',null,s)}}
  }
  if(s.op==='w'){
    var vals=yield* this.items(s.list,F,false,unit);
    ctx.curUnit=unit;ctx.recNo=(ctx.recNo||0)+1;
    var recs=FM?formatOut(FM,vals,ctx,F,s,self):listOut(vals);
    ctx.write(unit,recs,s,F,!fmt);
    return;
  }
  var targets=yield* this.items(s.list,F,true,unit);
  var got=yield* ctx.read(unit,FM,targets,s,F,self);
  if(got&&got.end!==undefined)return got.end;
};
Program.prototype.fmtOf=function(u,l){var f=u.formats[l];if(!f)throw new RunErr('fatal','Label '+l+' is not a FORMAT');return f};
Program.prototype.put=function(t,val,vty){ /* a value read into a target */
  if(t.r){rset(t.r,t.ty==='C'?fitC(val,t.len):convV(val,vty,t.ty));return}
  if(t.ty==='C'){this.assign(t.F,t.lv,val,'C');return}
  this.assign(t.F,t.lv,convV(val,vty,t.ty),t.ty);
};

/* ---------- formatted and list-directed output ---------- */
function listOut(vals){ /* records, each starting with its carriage-control blank */
  var recs=[],cur=' ',prevNum=false;
  vals.forEach(function(x){
    var s,num=x.ty!=='C';
    if(x.ty==='I')s=String(x.v);
    else if(x.ty==='R')s=ldNum(x.v,'R');
    else if(x.ty==='D')s=ldNum(x.v,'D');
    else if(x.ty==='L')s=x.v?'T':'F';
    else s=String(x.v);
    var w=x.ty==='I'?Math.max(s.length,5):s.length;
    if(prevNum&&num){
      if(cur.length+2+w>72){recs.push(cur+',');cur=' '+s}
      else cur+=', '+s;
    }else{
      if(cur.length>1&&cur.length+s.length>72){recs.push(cur);cur=' '+s}else cur+=s;
    }
    prevNum=num;
  });
  recs.push(cur);
  return recs;
}
function formatOut(FM,vals,ctx,F,s,prog){
  var recs=[],R=[],pos=0,k=0,scale=0,dollar=false,done=false,any=false,reps=0,total=0; /* R: the record being built, a character a cell (T and TL write over it in place) */
  function put(t){if(pos+t.length>5*WORDS)full();while(R.length<pos)R.push(' ');for(var i=0;i<t.length;i++)R[pos+i]=t.charAt(i);pos+=t.length}
  function end(){var r=R.join('');total+=r.length;if(total>40*WORDS)full();recs.push(r);R=[];pos=0;if(recs.length>WORDS)full()} /* (and all of a statement's records: ten megabytes, not one long record after another until the tab has no memory) */
  /* FOROTS builds a record in memory: 1000000000('AB') ends so (FORTRAN-20 V10 under KLH10); so too, here, a statement's
     records past the address space */
  function full(){throw new RunErr('fmt','Record too large - memory full',{op:'WRITE',unit:ctx.curUnit,types:'IS'})}
  function far(it,m){ /* T600000000: the format shown, the place marked (FORTRAN-20 V10 under KLH10) */
    if(it.n<WORDS)return;var f=FM.src||'';
    throw new RunErr('fmt',m||'Illegal field width',{op:'WRITE',unit:ctx.curUnit,types:'IS',line:f+' '.repeat((5-f.length%5)%5),col:it.at});
  }
  var cv={conv:function(){ctx.convErr(F,s)}};
  function item(it){
    switch(it.t){
      case '/':end();return;
      case ':':if(k>=vals.length)throw done=true;return;
      case '$':dollar=true;return;
      case 'lit':put(it.v);return;
      case 'X':far(it,'Illegal repeat count');pos+=it.n;return; /* 600000000X (FORTRAN-20 V10 under KLH10) */
      case 'T':far(it);pos=it.n-1;return;
      case 'TL':pos=Math.max(0,pos-it.n);return;
      case 'TR':far(it);pos+=it.n;return;
      case 'P':scale=it.n;return;
      case 'g':for(var r=0;r<it.rep;r++){if(++reps>5*WORDS)full();it.items.forEach(item)}return;
    }
    if(k>=vals.length)throw done=true;
    if(it.w>=WORDS||it.d>=WORDS||it.e>=WORDS)far({n:WORDS,at:it.at}); /* A600000000, F10.600000000: a field wider than memory, said as T's is, not a string the tab cannot hold */
    any=true;
    var x=vals[k++],v=x.v,ty=x.ty,w=it.w,d=it.d;
    var c=it.t;
    if(c==='I'||c==='O'||c==='Z'){
      if(ty==='C')mismatch(true);
      if(ty==='R'||ty==='D'){mismatch();v=s36(pdpBits(ty==='D'?dpNum(v):v))}
      else if(ty==='L')v=v?-1:0;
      if(c==='O'){put(String(v<0?(BigInt.asUintN(36,BigInt(v))).toString(8):v.toString(8)).padStart(w||12));return}
      put(fI(v,w,d,cv));return;
    }
    if(c==='F'||c==='E'||c==='D'||c==='G'){
      if(ty==='C')mismatch(true);
      if(ty==='I'||ty==='L'){ /* an integer under F: its bits, as a REAL would have them */
        if(c==='G'){put(fI(ty==='L'?(v?-1:0):v,w,undefined,cv));return}
        mismatch();v=pdpFloat(ty==='L'?(v?-1:0):v);ty='R';
      }
      if(w===undefined){w=ty==='D'?25:15;d=ty==='D'?16:7}
      if(d===undefined)d=0;
      if(c==='F'){put(fF(v,w,d,scale,cv));return}
      if(c==='G'){put(fG(v,w,d,it.e,ty==='D'?'D':'E',scale,cv));return}
      put(fE(v,w,d,it.e,c==='D'?'D':'E',scale,cv));return;
    }
    if(c==='L'){put(fitR(ty==='L'?(v?'T':'F'):(v?'T':'F'),w||15));return}
    if(c==='A'){
      var str=ty==='C'?String(v):ty==='I'?asciiOf(v):String(v);
      if(w===undefined){put(str);return}
      put(w<str.length?str.slice(0,w):str.padStart(w));return;
    }
  }
  function mismatch(fatal){
    if(fatal)throw new RunErr('fmt','Format and variable type do not match',{op:'WRITE',unit:ctx.curUnit,types:'CI',lst:true});
    ctx.count('I/O warning');ctx.warn('%'+ctx.ioAt(F,s));ctx.warn('%Format and variable type do not match');
    ctx.convAt=ctx.recNo; /* one message a record: an overflow after it says only its own line */
    ctx.mmAt=ctx.recNo;
  }
  function fitR(t,w){t=String(t);if(w===undefined)return t;return t.length>w?t.slice(0,w):t.padStart(w)}
  var hasData=JSON.stringify(FM).match(/"t":"[IFEDGLAOZ]"/);
  var rev=0;for(var i=FM.length-1;i>=0;i--)if(FM[i].t==='g'&&FM[i].top){rev=i;break}
  try{
    FM.forEach(item);
    var guard=0;
    while(k<vals.length&&hasData&&guard++<10000){end();for(var j=rev;j<FM.length;j++)item(FM[j])}
  }catch(e){if(e!==true)throw e}
  recs.push(R.join(''));
  recs.dollar=dollar;
  return recs;
}
function asciiOf(v){var b=BigInt.asUintN(36,BigInt(v)),o='';for(var i=0;i<5;i++){o+=String.fromCharCode(Number((b>>BigInt(29-7*i))&BigInt(127)))}return o.replace(/\0/g,' ')}

/* ---------- formatted and list-directed input ---------- */
function BadData(col,line){this.col=col;this.line=line}
function numIn(f,ty,d,line,col){ /* a numeric field as FOROTS reads it */
  var t=f.replace(/ /g,'');
  if(!t)return ty==='D'?dpOf(0):0;
  if(ty==='I'){if(!/^[+-]?\d+$/.test(t))throw new BadData(col+f.search(/[^ +\-0-9]/),line);return iw(Number(t))}
  var m=t.match(/^([+-]?)(\d*)(\.(\d*))?(?:([EDQ])?([+-]?\d+))?$/i);
  if(!m||!m[2]&&!m[4]){throw new BadData(col+Math.max(0,f.search(/[^ +\-.0-9EDQedq]/)),line)}
  var mant=(m[2]||'')+'.'+(m[4]||''),exp=+(m[6]||0);
  if(!m[3]&&d)mant=(m[2].slice(0,Math.max(0,m[2].length-d))||'0')+'.'+m[2].slice(-d).padStart(d,'0');
  var dv=dpParse(m[1]+mant+'E'+exp);
  return ty==='D'?dv:fr(dpNum(dv));
}
function ldTokens(l){ /* list-directed input: the values on a line; null for a null value, {slash} for a slash */
  var out=[],i=0,lastSep=true;
  while(i<l.length){
    var c=l.charAt(i);
    if(c===' '||c==='\t'){i++;continue}
    if(c===','){if(lastSep)out.push({nul:true,col:i});lastSep=true;i++;continue}
    if(c==='/'){out.push({slash:true});break}
    var col=i,tok;
    if(c==="'"){var v='';i++;for(;;){if(i>=l.length)break;if(l.charAt(i)==="'"){if(l.charAt(i+1)==="'"){v+="'";i+=2;continue}i++;break}v+=l.charAt(i++)}tok={s:v,str:true,col:col}}
    else{var m=l.slice(i).match(/^[^ ,\t\/]+/)[0];i+=m.length;tok={s:m,col:col}}
    var rm=!tok.str&&tok.s.match(/^(\d+)\*(.*)$/);
    if(rm){for(var r=0;r<+rm[1]&&out.length<WORDS;r++)out.push(rm[2]?{s:rm[2],col:col}:{nul:true,col:col})}
    else out.push(tok);
    lastSep=false;
    while(i<l.length&&(l.charAt(i)===' '||l.charAt(i)==='\t'))i++;
    if(l.charAt(i)===','){i++;lastSep=true}
  }
  return out;
}

/* =================================================================================================================
   The job running a FORTRAN program: the terminal, the files, the counts of what went wrong, and the end
   ================================================================================================================= */
var LIBMSG={'SQRT:SQRT of negative argument':'SQRT: Negative arg; result=SQRT(ABS(arg))','ALOG:Zero arg to ALOG':'ALOG: Arg is zero; result=-infinity',
  'ALOG10:Zero arg to ALOG10':'ALOG10: Arg is zero; result=-infinity','ALOG:Negative arg to ALOG':'ALOG: Negative arg; result=ALOG(ABS(arg))','ALOG10:Negative arg to ALOG10':'ALOG10: Negative arg; result=ALOG10(ABS(arg))',
  'EXP3:Negative base to a real power':'EXP3: Negative base; result=ABS(base)**exp'};
function Forots(prog,run){
  var ctx=this;
  this.prog=prog;this.run=run;this.steps=0;this.depth=0;this.seed=1;this.out=[];this.pend=null;
  this.counts={};this.units={};this.t0=Date.now();this.at=null;this.F=null;
}
var COUNTNAMES=['Integer overflow','Integer divide check','Floating divide check','Library routine error','Output conversion error','I/O warning'];
Forots.prototype={
  say:function(l){if(this.pend!==null){this.out.push(this.pend);this.pend=null}this.out.push(l)},
  warn:function(l){this.say(l);this.since=true}, /* a % message: the terminal's next record comes after a blank line, once one has been typed (TOPS-20 6.1 under KLH10) */
  flush:function(){if(this.out.length){P.say(this.out);this.out=[]}},
  where:function(F,s){return this.prog.where(F||this.F,s||this.at)},
  count:function(k){this.counts[k]=(this.counts[k]||0)+1;return this.counts[k]},
  trap:function(kind,F){if(/^Floating (over|under)flow/.test(kind))return;if(this.count(kind)<=2)this.warn('%'+kind+' at '+this.where(F))}, /* overflow and underflow go by in silence (TOPS-20 7.1 under KLH10) */
  convErr:function(F,s){this.count('Output conversion error');if(this.mmAt===this.recNo){this.warn('%Output field width too small');this.mmAt=-1;return}if(this.convAt===this.recNo)return;this.convAt=this.recNo;if(this.counts['Output conversion error']>2&&false)return;this.warn('%'+this.ioAt(F,s));this.warn('%Output field width too small')},
  ioAt:function(F,s){ /* %TYPE TTY: at MAIN.+47, the IOLST. call (FOROTS V10 under TOPS-20 6.1, KLH10) */
    s=s||this.at;var io=s&&s.k==='io',d=this.unitName(this.curUnit);
    return (io&&/^(TYPE|ACCEPT|PRINT)$/.test(s.kw)?s.kw+' '+d:'WRITE unit '+this.curUnit+' '+d)+' at '+this.prog.where(F||this.F,s,io?s.lstAt:undefined)},
  mathErr:function(code,msg,F,fn){if(this.count('Library routine error')<=2)this.warn('%'+(LIBMSG[code+':'+msg]||code+': '+msg)+' at '+this.where(F))},
  unitName:function(u){var d=this.dev(u);return d==='tty'?'TTY:':d==='dsk'?'PS:':d.toUpperCase()+':'},
  dev:function(u){var o=this.units[u];if(o&&o.file)return 'dsk';return UNITDEV[u]||'dsk'},
  open:function(u,sp){
    var name=sp.FILE!==undefined?String(sp.FILE).trim():fname(u),st=String(sp.STATUS||'UNKNOWN').trim().toUpperCase();
    this.close(u);
    var o={name:up(name),file:true,lines:null,rd:0,wr:null,status:st,wonly:/^(lpt|ptp)$/.test(UNITDEV[u]||'')}; /* a unit whose own device only writes opens its file to write */
    var r=T.find1(name,{ext:'dat'});
    if(st==='OLD'&&!r.e)throw new RunErr('io','File not found',{op:'OPEN',unit:u,name:o.name});
    if(r.e&&st!=='NEW'&&st!=='SCRATCH')o.lines=P.text(r.e.node).slice();
    this.units[u]=o;
  },
  file:function(u,write){
    var o=this.units[u];
    if(!o){o=this.units[u]={name:fname(u),file:true,lines:null,rd:0,wr:null};if(!write){var r=T.find1(o.name);if(r.e)o.lines=P.text(r.e.node).slice()}}
    if(write&&!o.wr)o.wr=o.lines&&o.rd?o.lines.slice(0,o.rd):[];
    return o;
  },
  close:function(u){
    var o=this.units[u];if(!o)return;
    if(o.wr){var spec=o.name.indexOf('.')<0?o.name+'.DAT':o.name;T.writeNew(spec.toLowerCase(),o.wr)}
    delete this.units[u];
  },
  rewind:function(u,op){var o=this.units[u];if(!o)return;if(o.wr){this.close(u);this.file(u,false)}else if(op==='REWIND')o.rd=0;else if(op==='BACKSPACE')o.rd=Math.max(0,o.rd-1)},
  write:function(u,recs,s,F,ld){
    var d=this.dev(u);this.curUnit=u;
    if(this.memFull)throw new RunErr('io','Memory full',{op:'WRITE',unit:u,nodev:true,floc:this.prog.order[0].base+0o16316}); /* no room left for the terminal's buffers; OUT. 16316 past MAIN. (TOPS-20 6.1 under KLH10) */
    if(d==='cdr')throw new RunErr('io','/ACCESS:SEQOUT illegal for this device',{op:'WRITE',unit:u,dlg:true,name:'CDR:FOR'+String(u).padStart(2,'0')+'.DAT.0'});
    if(d==='lpt'||d==='ptp'||d==='reread')return; /* to the printer's queue */
    if(d==='dsk'){var o=this.file(u,true);recs.forEach(function(r){o.wr.push(r)});if(recs.dollar)o.wr.dollar=true;return}
    var self=this;
    recs.forEach(function(r,i){
      var last=i===recs.length-1&&recs.dollar,cc=r.charAt(0),t=r.slice(1);
      if(self.since&&self.typed&&self.pend===null)self.out.push('');
      self.since=false;self.typed=true;
      if(cc==='0'){self.say('')}
      if(self.pend!==null){t=self.pend+t;self.pend=null}
      if(last)self.pend=t;else self.out.push(t);
    });
  },
  read:function*(u,FM,targets,s,F,prog){
    var self=this,d=this.dev(u),lines=[],first=true,curLine='';
    if(this.memFull)throw new RunErr('io','Memory full',{op:'READ',unit:u,nodev:true,floc:this.prog.order[0].base+0o16316});
    var getLine=function*(){
      if(d==='tty'){
        self.flush();
        var p=self.pend||'';self.pend=null;
        var l=yield {read:p};
        if(l===null||/\u001a/.test(l))return null;
        return l;
      }
      if(d==='dsk'){var o=self.file(u,false);if(o.wonly)throw new RunErr('io',"Can't read an output-only file",{op:'READ',unit:u,types:'IS'});if(!o.lines||o.rd>=o.lines.length)return null;return String(o.lines[o.rd++])}
      throw new RunErr('io','/ACCESS:SEQIN illegal for this device',{op:'READ',unit:u});
    };
    try{
      if(!FM){ /* list-directed */
        var toks=[],ti=0,ln=null;
        for(var k=0;k<targets.length;k++){
          while(ti>=toks.length){ln=yield* getLine();if(ln===null)return yield* this.eof(u,s,F);curLine=ln;toks=ldTokens(ln);ti=0;if(!toks.length)continue}
          var tk=toks[ti++];
          if(tk.slash)break;
          if(tk.nul)continue;
          var t=targets[k],v;
          if(t.ty==='C')v=tk.s;
          else if(t.ty==='L'){var lm=tk.s.toUpperCase().match(/^\.?([TF])/);if(!lm)throw new BadData(tk.col,curLine);v=lm[1]==='T'}
          else{if(tk.str)throw new BadData(tk.col,curLine);var ty=t.ty;if(ty==='I'&&/[.EDed]/.test(tk.s)){v=iw(Math.trunc(dpNum(numIn(tk.s,'D',0,curLine,tk.col))));}else v=numIn(tk.s,ty,0,curLine,tk.col)}
          prog.put(t,v,t.ty);
        }
        return;
      }
      var rec=yield* getLine();if(rec===null)return yield* this.eof(u,s,F);
      var pos=0,k2=0,scale=0;curLine=rec;
      var done=false;
      var item=function*(it){
        switch(it.t){
          case '/':rec=yield* getLine();if(rec===null){rec='';}curLine=rec;pos=0;return;
          case ':':if(k2>=targets.length)throw true;return;
          case '$':return;
          case 'lit':pos+=it.v.length;return;
          case 'X':pos+=it.n;return;
          case 'T':pos=it.n-1;return;
          case 'TL':pos=Math.max(0,pos-it.n);return;
          case 'TR':pos+=it.n;return;
          case 'P':scale=it.n;return;
          case 'g':for(var r=0;r<it.rep&&r<5*WORDS;r++)for(var x of it.items)yield* item(x);return; /* past that, nothing is left to read */
        }
        if(k2>=targets.length)throw true;
        var t=targets[k2++],w=it.w,f,col=pos;
        if(w===undefined){ /* free form: up to a comma */
          var rest=rec.slice(pos),mm=rest.match(/^\s*([^,\s]*)\s*,?/);f=mm[1];pos+=mm[0].length;
        }else{f=rec.substr(pos,w).padEnd(w);pos+=w}
        var c=it.t,v;
        if(c==='A'){if(t.ty==='C'){var len=t.len>0?t.len:f.length;v=w!==undefined&&w>len?f.slice(w-len):f}else v=0;prog.put(t,t.ty==='C'?v:0,t.ty);return}
        if(c==='L'){var lm=f.trim().toUpperCase().match(/^\.?([TF])/);v=lm?lm[1]==='T':false;prog.put(t,v,'L');return}
        if(c==='I'){v=numIn(f,'I',0,curLine,col);prog.put(t,v,'I');return}
        v=numIn(f,t.ty==='D'?'D':'R',it.d||0,curLine,col);
        prog.put(t,v,t.ty==='D'?'D':'R');
      };
      try{
        for(var x of FM)yield* item(x);
        var rev=0;for(var i=FM.length-1;i>=0;i--)if(FM[i].t==='g'&&FM[i].top){rev=i;break}
        var guard=0;
        while(k2<targets.length&&guard++<1000){rec=yield* getLine();if(rec===null)return yield* this.eof(u,s,F);curLine=rec;pos=0;for(var j=rev;j<FM.length;j++)yield* item(FM[j])}
      }catch(e){if(e!==true)throw e}
    }catch(e){
      if(e instanceof BadData){
        if(s.err)return {end:{jump:s.err}};
        throw new RunErr('data','Illegal character in data',{op:'READ',unit:u,line:e.line,col:e.col,fmt:!!FM});
      }
      throw e;
    }
  },
  eof:function*(u,s,F){
    if(s.end)return {end:{jump:s.end}};
    throw new RunErr('eof','End of file',{op:'READ',unit:u,fmt:true});
  },
  end:function(){var self=this;Object.keys(this.units).forEach(function(u){self.close(u)});if(this.pend!==null){this.out.push(this.pend);this.pend=null}}
};
function fname(u){return 'FOR'+String(Math.abs(u)).padStart(2,'0')+'.DAT'}

/* ---------- what FORTRAN-20 types as it compiles, and the .REL it writes ---------- */
function ftnCompile(L){ /* {lines, fatal, units, rel} */
  var res=compileFortran(L),out=[],fatal=0;
  var D=res.diags,shown={};
  function echo(d){if(d.raw!==undefined&&!d.noEcho&&!shown[d.line]){shown[d.line]=true;out.push(String(d.line).padStart(5,'0')+'\t'+d.raw)}}
  D.filter(function(d){return !d.unit}).forEach(function(d){echo(d);out.push('?FTN'+d.code+' Line:'+String(d.line).padStart(5,'0')+' '+d.msg)});
  res.units.forEach(function(u){
    var mine=D.filter(function(d){return d.unit===u}),f=0,w=0;
    var fatalLine={};mine.forEach(function(d){if(!d.noLine&&!d.warn&&!d.lwarn)fatalLine[d.line]=true});
    mine.filter(function(d){return !d.noLine&&!d.warn}).forEach(function(d){
      if(fatalLine[d.line])echo(d);
      var pre=(d.lwarn?'%FTN':'?FTN')+d.code+' Line:'+String(d.line).padStart(5,'0')+' ';
      out.push(pre+d.msg);(d.lines||[]).forEach(function(x){out.push(pre+x)});
      if(d.lwarn)w++;else f++;
    });
    mine.filter(function(d){return d.noLine}).forEach(function(d){out.push('?FTN'+d.code+' '+d.msg);f++});
    mine.filter(function(d){return d.warn}).forEach(function(d){out.push('%FTN'+d.code+' '+d.msg+(d.code==='NED'?' in program':''));w++});
    if(u.unterm.length){out.push('','','Unterminated DO and IF statements','');u.unterm.forEach(function(n){out.push('Line:'+String(n).padStart(6)+'\t');f++})}
    var nm=u.name.padEnd(6)+'\t';
    if(f)out.push('','?FTNFTL   '+nm+(f===1?'1 fatal error':f+' fatal errors')+' and '+(w?w+' warning'+(w>1?'s':''):'no warnings'));
    else if(w)out.push('','%FTNWRN   '+nm+'No fatal errors and '+w+' warning'+(w>1?'s':''));
    else out.push(nm);
    fatal+=f;
  });
  var ext={},ent={};
  res.units.forEach(function(u){if(u.kind!=='program')ent[u.name]=true;Object.keys(u.used).forEach(function(n){ext[n]=true})});
  return {lines:out,fatal:fatal+D.filter(function(d){return !d.unit}).length*0,units:res.units,
    rel:{v:1,lang:'F',src:L.slice(),units:res.units.map(function(u){return u.name}),ent:Object.keys(ent),ext:Object.keys(ext),start:res.units.some(function(u){return u.kind==='program'})}};
}
function ftnListing(name,L,res){ /* FORTRAN-20's listing: the source, numbered, and the names it used */
  var d=P.now(),out=[];
  (res.units.length?res.units:[{name:'MAIN.',vars:{}}]).forEach(function(u,i){
    out.push((i?'\f':'\f')+u.name.padEnd(6)+'\t'+up(name)+'\tFORTRAN V.11(4561)/F77\t'+T.day(d).replace(/-(\d\d)$/,'-'+d.getFullYear())+'\t'+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+'\tPage 1','','');
    if(!i)L.forEach(function(l,k){out.push(String(k+1).padStart(5,'0')+'\t'+l)});
    var V=Object.keys(u.vars||{}).filter(function(n){var v=u.vars[n];return !v.fn}).sort();
    if(V.length)out.push('','SCALARS AND ARRAYS [ "*" NO EXPLICIT DEFINITION - "%" NOT REFERENCED ]','',V.map(function(n){return (u.vars[n].decl?' ':'*')+n+'\t'+(1+V.indexOf(n))+'\t'}).join(''));
    out.push('',u.name.padEnd(6)+'\t[ No errors detected ]','');
  });
  return out;
}
function relBody(o){return ['REL1 '+JSON.stringify(o)]}
function relOf(node){var t=P.text(node)[0]||'';if(!/^(REL|EXE)1 /.test(t))return null;try{return JSON.parse(t.slice(5))}catch(e){return null}}
function putBin(dirAbs,name,ext,lines,pages){ /* a new generation of a binary file: the node */
  var spec=T.dirName(dirAbs).replace(/^PS:/,'ps:')+name+'.'+ext,g=T.writeNew(spec.toLowerCase(),lines);
  if(!g)return null;
  var n=P.find((dirAbs==='/'?'':dirAbs)+'/'+g.name+'.'+g.ext+'.'+g.gen,true);
  if(n){n.bin=true;n.size=Math.max(1,pages||1)*2560}
  return {node:n,g:g};
}
T.relOf=relOf;

/* =================================================================================================================
   MACRO-10: two passes over the source, literals at the end; a word is 36 bits, held in a JS number
   ================================================================================================================= */
var W36=68719476736,H18=262144;
function u36(x){x=x%W36;return x<0?x+W36:x}
function s36(w){return w>=TWO35?w-W36:w}
function LH(w){return Math.floor(w/H18)}
function RH(w){return w%H18}
function XW(l,r){return u36((l%H18+H18)%H18*H18+(r%H18+H18)%H18)}
var OPS={JSYS:0o104,IBP:0o133,ILDB:0o134,LDB:0o135,IDPB:0o136,DPB:0o137,FIX:0o122,FLTR:0o127,FAD:0o140,FADR:0o144,FSB:0o150,FSBR:0o154,FMP:0o160,FMPR:0o164,FDV:0o170,FDVR:0o174,
  ASH:0o240,ROT:0o241,LSH:0o242,ASHC:0o244,ROTC:0o245,LSHC:0o246,EXCH:0o250,BLT:0o251,AOBJP:0o252,AOBJN:0o253,JRST:0o254,JFCL:0o255,XCT:0o256,
  PUSHJ:0o260,PUSH:0o261,POP:0o262,POPJ:0o263,JSR:0o264,JSP:0o265,JSA:0o266,JRA:0o267,MUL:0o224,MULI:0o225,DIV:0o234,DIVI:0o235};
(function(){
  function fam(names,base){names.forEach(function(n,i){if(n)OPS[n]=base+i})}
  ['MOVE','MOVS','MOVN','MOVM'].forEach(function(n,i){fam([n,n+'I',n+'M',n+'S'],0o200+4*i)});
  fam(['IMUL','IMULI','IMULM','IMULB'],0o220);fam(['IDIV','IDIVI','IDIVM','IDIVB'],0o230);
  fam(['ADD','ADDI','ADDM','ADDB','SUB','SUBI','SUBM','SUBB'],0o270);
  var C=['','L','E','LE','A','GE','N','G'];
  [['CAI',0o300],['CAM',0o310],['JUMP',0o320],['SKIP',0o330],['AOJ',0o340],['AOS',0o350],['SOJ',0o360],['SOS',0o370]].forEach(function(f){C.forEach(function(c,i){OPS[f[0]+c]=f[1]+i})});
  ['SETZ','AND','ANDCA','SETM','ANDCM','SETA','XOR','IOR','ANDCB','EQV','SETCA','ORCA','SETCM','ORCM','ORCB','SETO'].forEach(function(n,i){fam([n,n+'I',n+'M',n+'B'],0o400+4*i)});
  OPS.OR=OPS.IOR;OPS.ORI=OPS.IORI;OPS.ORM=OPS.IORM;OPS.ORB=OPS.IORB;
  ['HLL','HRL','HLLZ','HRLZ','HLLO','HRLO','HLLE','HRLE','HRR','HLR','HRRZ','HLRZ','HRRO','HLRO','HRRE','HLRE'].forEach(function(n,i){fam([n,n+'I',n+'M',n+'S'],0o500+4*i)});
  ['N','Z','C','O'].forEach(function(m,i){
    var b=0o600+16*i;
    ['','E','A','N'].forEach(function(c,j){OPS['TR'+m+c]=b+2*j;OPS['TL'+m+c]=b+2*j+1;OPS['TD'+m+c]=b+8+2*j;OPS['TS'+m+c]=b+9+2*j});
  });
})();
var MONSYM={'.PRIIN':0o100,'.PRIOU':0o101,'.FHSLF':0o400000,'.NULIO':0o377777,'.CTTRM':0o777777};
var JSYSN={PSOUT:0o76,PBOUT:0o74,PBIN:0o73,NOUT:0o224,NIN:0o225,HALTF:0o170,RESET:0o147,BOUT:0o51,BIN:0o50,SOUT:0o53,SIN:0o52,RDTTY:0o523,TIME:0o14,GTAD:0o227,ODTIM:0o220,
  ESOUT:0o313,DOBE:0o104,CFIBF:0o100,DISMS:0o167,RUNTM:0o15,GJINF:0o13,KFORK:0o153,ERSTR:0o11,GETER:0o12};
/* a PDP-10 comparison: the condition in an instruction's last three bits (never, <, =, <=, always, >=, !=, >), signed */
function cmp10(cond,a,b){a=s36(a);b=s36(b);switch(cond){case 0:return false;case 1:return a<b;case 2:return a===b;case 3:return a<=b;case 4:return true;case 5:return a>=b;case 6:return a!==b;default:return a>b}}
/* a boolean instruction on an 18-bit half: fn's four bits, from the high one, are the result where the AC and memory bits
   are 00, 10, 01 and 11 (SETZ 0, AND 1, ..., SETO 17) */
function bool10(fn,x,y){var o=0,M=0o777777;if(fn&8)o|=~x&~y;if(fn&4)o|=x&~y;if(fn&2)o|=~x&y;if(fn&1)o|=x&y;return o&M}
function macroAssemble(L){ /* {words:[{v, rel, ext}], size, start, title, errs:[...], listing lines for errors, und:[...]} */
  var title='.MAIN',sym={},und=[],search=false,radix=8,stmts=[],errs=[];
  /* the statements: a literal or a quoted text may run over lines */
  for(var i=0;i<L.length;i++){
    var t=String(L[i]).replace(/\r$/,''),first=i;
    while(open(t)&&i+1<L.length){t+='\r\n'+String(L[++i]).replace(/\r$/,'')}
    stmts.push({text:t,line:first+1,raw:String(L[first]).replace(/\r$/,'')+(i>first?'':'')});
  }
  function open(t){ /* inside [ ] or a text that is not closed */
    var d=0,s=up(t),j=0;
    while(j<t.length){
      var c=t.charAt(j);
      if(c===';'&&!d)return false;
      if(c==='"'){var k=t.indexOf('"',j+1);if(k<0)return false;j=k+1;continue}
      var m=s.slice(j).match(/^(ASCIZ|ASCII|SIXBIT|COMMENT)\b\s*/);
      if(m&&(j===0||/[\s\[<,]/.test(t.charAt(j-1)))){j+=m[0].length;var dl=t.charAt(j);if(!dl)return false;var e=t.indexOf(dl,j+1);if(e<0)return true;j=e+1;continue}
      if(c==='[')d++;else if(c===']')d--;
      j++;
    }
    return d>0;
  }
  var lits=[],loc=0,pass=0,start=null,ended=false,litBase=0;
  function S6(n){return up(n).slice(0,6)}
  function val(v,rel,ext){return {v:v,rel:rel||0,ext:ext||null}}
  function lookup(n,st){
    n=S6(n);
    if(n==='.')return val(loc,1);
    if(P.has(sym,n))return sym[n];
    if(search&&P.has(MONSYM,n))return val(MONSYM[n]);
    if(pass===2){st.flags.U=true;if(und.indexOf(n)<0)und.push(n);return val(0,0,n)}
    st.fwd=true;return val(0,0,null);
  }
  function expr(s,st){ /* MACRO's expression: + - * / & ! with <> for grouping, ,, between halves */
    s=s.trim();
    var hh=splitTopM(s,',,');
    if(hh.length===2){var a=expr(hh[0],st),b=expr(hh[1],st);return val(XW(a.v,b.v),b.rel,a.ext||b.ext)}
    var P2={s:s,i:0};
    var r=sum(P2,st);
    return r;
  }
  function sum(p,st){
    var a=term(p,st);
    for(;;){ws(p);var c=p.s.charAt(p.i);if(c!=='+'&&c!=='-')return a;p.i++;var b=term(p,st);a=val(c==='+'?a.v+b.v:a.v-b.v,c==='+'?a.rel+b.rel:a.rel-b.rel,a.ext||b.ext)}
  }
  function term(p,st){
    var a=fact(p,st);
    for(;;){ws(p);var c=p.s.charAt(p.i);if('*/&!'.indexOf(c)<0||!c)return a;p.i++;var b=fact(p,st);
      var x=a.v,y=b.v,r;
      if(c==='*')r=x*y;else if(c==='/')r=y?Math.trunc(x/y):0;else if(c==='&')r=XW(LH(u36(x))&LH(u36(y)),RH(u36(x))&RH(u36(y)));else r=XW(LH(u36(x))|LH(u36(y)),RH(u36(x))|RH(u36(y)));
      a=val(r,a.rel,a.ext||b.ext);}
  }
  function ws(p){while(p.i<p.s.length&&/[ \t]/.test(p.s.charAt(p.i)))p.i++}
  function fact(p,st){
    ws(p);var r=p.s.slice(p.i),m;
    if(!r)return val(0);
    if(r.charAt(0)==='-'){p.i++;var f=fact(p,st);return val(-f.v,-f.rel,f.ext)}
    if(r.charAt(0)==='+'){p.i++;return fact(p,st)}
    if(r.charAt(0)==='<'){var e=matchClose(r,'<','>');p.i+=e+1;return expr(r.slice(1,e),st)}
    if(r.charAt(0)==='['){var e2=matchClose(r,'[',']');p.i+=e2+1;return literal(r.slice(1,e2),st)}
    if((m=r.match(/^\^([DOB])(\d+)/i))){p.i+=m[0].length;return val(parseInt(m[2],{D:10,O:8,B:2}[up(m[1])]))}
    if((m=r.match(/^\d+\.?/))){p.i+=m[0].length;var dec=/\.$/.test(m[0]);return val(parseInt(m[0],dec?10:radix))}
    if(r.charAt(0)==='"'){var e3=r.indexOf('"',1);if(e3<0)e3=r.length;p.i+=e3+1;var tx=r.slice(1,e3),v=0;for(var k=0;k<tx.length;k++)v=v*128+(tx.charCodeAt(k)&127);return val(v)}
    if(r.charAt(0)==="'"){var e4=r.indexOf("'",1);if(e4<0)e4=r.length;p.i+=e4+1;var t6=up(r.slice(1,e4)),v6=0;for(var q=0;q<t6.length;q++)v6=v6*64+((t6.charCodeAt(q)-32)&63);return val(v6)}
    if((m=r.match(/^[A-Z%$.][A-Z0-9%$.]*/i))){p.i+=m[0].length;return lookup(m[0],st)}
    st.flags.Q=true;p.i=p.s.length;return val(0);
  }
  function literal(body,st){ /* a literal's words go after the program; its address is the value */
    var sub={text:body.trim(),flags:{},line:st.line},save=loc;
    var ws2=statement(sub,true)||[];
    loc=save;
    Object.keys(sub.flags).forEach(function(f){if(sub.flags[f])st.flags[f]=true});
    if(pass===1)return val(0,1);
    var at=litNext;litNext+=ws2.length;lits.push({words:ws2});
    return val(litBase+at,1);
  }
  var litNext=0;
  function text(kind,s,st){ /* ASCIZ, ASCII, SIXBIT */
    s=s.replace(/^\s+/,'');var dl=s.charAt(0),e=s.indexOf(dl,1);if(e<0)e=s.length;var tx=s.slice(1,e),out=[];
    if(kind==='SIXBIT'){tx=up(tx);for(var a=0;a<tx.length||a===0;a+=6){var v=0;for(var b=0;b<6;b++){var ch=tx.charCodeAt(a+b);v=v*64+(isNaN(ch)?0:(ch-32)&63)}out.push(val(v))}return out}
    if(kind==='ASCIZ')tx+='\0';
    for(var i=0;i<tx.length;i+=5){var w=0;for(var j=0;j<5;j++){var c=i+j<tx.length?tx.charCodeAt(i+j)&127:0;w=w*128+c}out.push(val(w*2))}
    if(!out.length)out.push(val(0));
    return out;
  }
  function instr(op,rest,st,unknown){
    var ac=val(0),ind=0,addr=val(0),idx=val(0);
    rest=rest.trim();
    var parts=splitTopM(rest,',');
    if(parts.length>1){ac=expr(parts[0],st);rest=parts.slice(1).join(',')}
    rest=rest.trim();
    if(rest.charAt(0)==='@'){ind=1;rest=rest.slice(1)}
    var im=rest.match(/^([\s\S]*)\(([^()]*)\)\s*$/);
    if(im&&!/^\s*$/.test(im[2])&&balancedM(im[1])){addr=expr(im[1],st);idx=expr(im[2],st)}
    else addr=rest?expr(rest,st):val(0);
    var w=u36(op.v*Math.pow(2,27)+(ac.v&15)*Math.pow(2,23)+ind*Math.pow(2,22)+(idx.v&15)*H18+RH(u36(addr.v)));
    return {v:w,rel:addr.rel,ext:addr.ext||op.ext,ins:!unknown,unknown:unknown};
  }
  function statement(st,inLit){ /* the words one statement makes */
    var t=st.text,m,out=[];
    t=stripCmt(t);
    while((m=t.match(/^\s*([A-Z%$.][A-Z0-9%$.]*)\s*::?/i))&&!/^\s*[A-Z%$.][A-Z0-9%$.]*\s*:?:?=/i.test(t)){ /* labels */
      var nm=S6(m[1]);
      if(!inLit){if(pass===1){if(P.has(sym,nm)&&!sym[nm].lab2)st.flags.M=true;sym[nm]=val(loc,1);sym[nm].lab=true}else if(sym[nm]&&sym[nm].v!==loc)st.flags.P=true;st.label=nm}
      t=t.slice(m[0].length);
    }
    if((m=t.match(/^\s*([A-Z%$.][A-Z0-9%$.]*)\s*==?:?\s*([\s\S]*)$/i))&&!/^\s*\S+\s*==?\s*$/.test('')){
      if(/^[^=]*==?/.test(t)&&t.indexOf('=')>0&&/^\s*[A-Z%$.][A-Z0-9%$.]*\s*=/.test(t)){
        var v=expr(m[2],st);sym[S6(m[1])]=v;return out;
      }
    }
    t=t.trim();
    if(!t)return out;
    var w=t.match(/^([A-Z%$.][A-Z0-9%$.]*)([\s\S]*)$/i),kw=w?up(w[1]):'',rest=w?w[2]:'';
    switch(kw){
      case 'TITLE':title=rest.trim().split(/\s/)[0].slice(0,6)||title;return out;
      case 'SUBTTL':case 'PAGE':case 'LIST':case 'XLIST':case 'LALL':case 'SALL':case 'XALL':case 'PRINTX':case '.REQUEST':case '.REQUIRE':case 'COMMENT':case 'LIT':case 'RELOC':case 'TWOSEG':case '.DIRECTIVE':case 'OPDEF':case 'PURGE':return out;
      case 'SEARCH':search=true;return out;
      case 'RADIX':radix=parseInt(rest.trim(),10)||8;return out;
      case 'ENTRY':case 'INTERN':case 'EXTERN':case 'GLOBAL':rest.split(',').forEach(function(n){n=S6(n.trim());if(n)(st.glob=st.glob||[]).push([kw,n])});return out;
      case 'END':if(!inLit){var r2=rest.trim();if(r2)start=expr(r2,st);ended=true}return out;
      case 'ASCIZ':case 'ASCII':case 'SIXBIT':return text(kw,rest,st);
      case 'EXP':return splitTopM(rest,',').map(function(x){return expr(x,st)});
      case 'XWD':{var hw=splitTopM(rest,',');var a=expr(hw[0]||'',st),b=expr(hw[1]||'',st);return [val(XW(a.v,b.v),b.rel,a.ext||b.ext)]}
      case 'IOWD':{var io=splitTopM(rest,',');var n2=expr(io[0]||'',st),ad=expr(io[1]||'',st);return [val(XW(-n2.v,ad.v-1),ad.rel,ad.ext)]}
      case 'Z':return [instr(val(0),rest,st,true)];
      case 'BLOCK':{var nb=expr(rest,st).v;if(nb<0||nb>0o777777){st.flags.A=true;return []} /* BLOCK 1000000000: A (TOPS-20 6.1 under KLH10) */var B=[];for(var k=0;k<nb;k++)B.push(val(0));return B}
      case 'POINT':{var pp=splitTopM(rest,',');var sz=expr(pp[0]||'',st).v,adr=pp[1]!==undefined?pp[1].trim():'',pos=pp[2]!==undefined?expr(pp[2],st).v:-1;
        var ind2=0;if(adr.charAt(0)==='@'){ind2=1;adr=adr.slice(1)}var a2=adr?expr(adr,st):val(0);var P1=35-pos;
        return [val(u36(((P1&63)*Math.pow(2,30))+(sz&63)*Math.pow(2,24)+ind2*Math.pow(2,22)+RH(u36(a2.v))),a2.rel,a2.ext)]}
      case 'BYTE':{
        var o2=[],cur=0,bits=0,size=7,re=/\(([^)]*)\)|([^,()]+)/g,mm,txt=rest;
        while((mm=re.exec(txt))){
          if(mm[1]!==undefined){size=expr(mm[1],st).v;continue}
          if(!mm[2].trim())continue;
          var bv=expr(mm[2],st).v;
          if(bits+size>36){o2.push(val(cur*Math.pow(2,36-bits)));cur=0;bits=0}
          cur=cur*Math.pow(2,size)+((bv%Math.pow(2,size))+Math.pow(2,size))%Math.pow(2,size);bits+=size;
        }
        if(bits)o2.push(val(cur*Math.pow(2,36-bits)));
        return o2.length?o2:[val(0)];
      }
    }
    if(P.has(OPS,kw))return [instr(val(OPS[kw]),rest,st)];
    if(search&&P.has(JSYSN,kw)&&!rest.trim())return [{v:u36(0o104*Math.pow(2,27)+JSYSN[kw]),rel:0,ext:null,ins:true}];
    if(search&&(kw==='ERJMP'||kw==='ERCAL'))return [instr(val(0o320),(kw==='ERJMP'?'16,':'17,')+rest,st)];
    /* an expression: a word by itself, or a symbol used as an operation */
    if(w&&rest.trim()&&!/^[+\-*\/&!]/.test(rest.trim())){var opv=lookup(w[1],st);var iw2=instr(opv,rest,st,true);return [iw2]}
    var ev=expr(t,st);ev.data=true;return [ev];
  }
  function stripCmt(t){var q=null,d=0,s=up(t);for(var j=0;j<t.length;j++){var c=t.charAt(j);
    var m=s.slice(j).match(/^(ASCIZ|ASCII|SIXBIT)\b\s*/);if(m&&(j===0||/[\s\[<,:]/.test(t.charAt(j-1)))){j+=m[0].length;var e=t.indexOf(t.charAt(j),j+1);if(e<0)return t;j=e;continue}
    if(c==='"'){var e2=t.indexOf('"',j+1);if(e2<0)return t;j=e2;continue}
    if(c===';')return t.slice(0,j)}return t}
  for(pass=1;pass<=2;pass++){
    loc=0;ended=false;lits=[];litNext=0;und.length=0;
    stmts.forEach(function(st){
      st.flags={};st.words=null;
      if(ended)return;
      st.loc=loc;
      var ws2=statement(st,false);
      st.words=ws2;
      loc+=ws2.length;
    });
    if(pass===1)litBase=loc;
  }
  /* the program: code, then literals */
  var code=[],gl={ENTRY:[],EXTERN:[]};
  stmts.forEach(function(st){if(st.words)st.words.forEach(function(x){code.push(x)});(st.glob||[]).forEach(function(g){if(g[0]==='EXTERN')gl.EXTERN.push(g[1]);else gl.ENTRY.push(g[1])})});
  lits.forEach(function(l){l.words.forEach(function(x){code.push(x)})});
  /* the listing of the lines with errors */
  var lst=[],nerr=0,firstErr=true,lastLab='',labLine=0;
  stmts.forEach(function(st){
    if(st.label){lastLab=st.label;labLine=st.line}
    var f=Object.keys(st.flags||{}).filter(function(k){return st.flags[k]}).sort().join('');
    if(!f)return;
    nerr++;
    /* the last label and the lines since it, in decimal (or + the lines since the first), the title's place left
       blank: START+10, then PAGE 1 (MACRO under TOPS-20 6.1, KLH10) */
    var where=lastLab?lastLab+'+'+(st.line-labLine):'+'+(st.line-1);
    lst.push(where+'\t'+(firstErr?'       PAGE 1':''));firstErr=false;
    var x=st.words&&st.words[0],word;
    if(!x){lst.push(f+'\t\t\t\t\t'+st.raw);return} /* BLOCK 1000000000: no place and no word */
    if(!x)word='';
    else if(x.data)word=oct(x.v,12)+'#\t';
    else if(x.unknown)word=oct(LH(x.v),6)+'\t'+oct(RH(x.v),6)+(x.ext?'*':x.rel?"'":'')+'\t';
    else{var v=x.v;word=oct(Math.floor(v/Math.pow(2,27)),3)+' '+oct(Math.floor(v/Math.pow(2,23))%16,2)+' '+(Math.floor(v/Math.pow(2,22))%2)+' '+oct(Math.floor(v/H18)%16,2)+' '+oct(RH(v),6)+(x.ext?'*':x.rel?"'":'')}
    lst.push(f+'\t'+oct(st.loc,6)+"'\t"+word+'\t'+st.raw);
  });
  und.forEach(function(n){lst.push(n+'\tUNASSIGNED, DEFINED AS IF EXTERNAL')});
  return {code:code,size:code.length,start:start,title:title,nerr:nerr,listing:lst,und:und,entries:gl.ENTRY};
}
function oct(v,n){return Math.max(0,v).toString(8).padStart(n,'0')}
function matchClose(s,o,c){var d=0;for(var i=0;i<s.length;i++){if(s.charAt(i)===o)d++;else if(s.charAt(i)===c){d--;if(!d)return i}}return s.length}
function balancedM(s){var d=0;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='('||c==='<'||c==='[')d++;else if(c===')'||c==='>'||c===']')d--}return d===0}
function splitTopM(s,sep){
  var o=[],d=0,cur='',i=0,up2=up(s);
  while(i<s.length){
    var c=s.charAt(i);
    var m=up2.slice(i).match(/^(ASCIZ|ASCII|SIXBIT)\b\s*/);
    if(m&&(i===0||/[\s\[<,]/.test(s.charAt(i-1)))){var j=i+m[0].length,dl=s.charAt(j),e=s.indexOf(dl,j+1);if(e<0)e=s.length-1;cur+=s.slice(i,e+1);i=e+1;continue}
    if(c==='"'){var e2=s.indexOf('"',i+1);if(e2<0)e2=s.length-1;cur+=s.slice(i,e2+1);i=e2+1;continue}
    if('([<'.indexOf(c)>=0)d++;else if(')]>'.indexOf(c)>=0)d--;
    if(!d&&s.substr(i,sep.length)===sep&&!(sep===','&&s.substr(i,2)===',,')&&!(sep===','&&i>0&&s.charAt(i-1)===',')){o.push(cur);cur='';i+=sep.length;continue}
    cur+=c;i++;
  }
  o.push(cur);return o;
}

/* =================================================================================================================
   A small KL10: the program loaded at 140, the accumulators in words 0 to 17, and the JSYSes a MACRO program
   writing to the terminal uses
   ================================================================================================================= */
function CPU(image){
  this.m=new Float64Array(H18);this.pc=0o140;this.out='';this.lines=[];this.inbuf=null;this.halted=false;this.steps=0;
  var at=0o140,self=this;
  image.forEach(function(md){md.base=at;at+=md.size});
  image.forEach(function(md){md.code.forEach(function(w,i){self.m[md.base+i]=u36(w.v+(w.rel?md.base:0))})});
  this.top=at;
}
function Illegal(w,pc,why){this.w=w;this.pc=pc;this.why=why}
CPU.prototype={
  rd:function(a){return this.m[a%H18]},
  wr:function(a,v){this.m[a%H18]=u36(v)},
  ea:function(w){
    var n=0;
    for(;;){
      var y=RH(w),x=Math.floor(w/H18)%16,i=Math.floor(w/Math.pow(2,22))%2;
      if(x)y=(y+RH(this.m[x]))%H18;
      if(!i)return y;
      w=this.m[y];if(++n>1000)return y;
    }
  },
  put:function(c){c&=127;if(c===10){this.lines.push(this.out);this.out=''}else if(c!==13&&c!==0)this.out+=String.fromCharCode(c)},
  str:function(ptr,cnt,stop){ /* the bytes a pointer and a count name: -1,,addr is a 7-bit pointer to addr */
    if(LH(ptr)===0o777777)ptr=XW(0o440700,RH(ptr));
    var pos=Math.floor(ptr/Math.pow(2,30)),size=Math.floor(ptr/Math.pow(2,24))%64,a=RH(ptr),o='',n=0;
    for(;;){
      if(cnt>0&&n>=cnt)break;
      pos-=size;if(pos<0){pos=36-size;a=(a+1)%H18}
      var c=Math.floor(this.m[a]/Math.pow(2,pos))%Math.pow(2,size);
      if(c===0&&cnt<=0)break;
      if(cnt<0&&c===stop)break;
      o+=String.fromCharCode(c&127);n++;
      if(n>100000)break;
    }
    return {s:o,ptr:XW(pos*4096+LH(ptr)%4096,a)}; /* P (the bits to the byte's right) in bits 0-5, S, I and X as they were */
  },
  skip:function(c){if(c)this.pc=(this.pc+1)%H18},
  step:function(){ /* one instruction; a JSYS that may read the terminal is handed back to be run (a generator: jsys), anything else is done here */
    var pc=this.pc,w=this.m[pc],op=Math.floor(w/Math.pow(2,27)),ac=Math.floor(w/Math.pow(2,23))%16,E=this.ea(w),m=this.m;
    this.pc=(pc+1)%H18;this.steps++;
    var A=m[ac];
    if(op>=0o200&&op<0o300){
      var fam=op&0o774,mode=op&3;
      if(fam===0o200||fam===0o204||fam===0o210||fam===0o214){
        var src=mode===1?E:mode===2?A:m[E];
        var r=fam===0o200?src:fam===0o204?XW(RH(src),LH(src)):fam===0o210?u36(-s36(src)):u36(Math.abs(s36(src)));
        if(mode===1&&fam===0o204)r=XW(E,0);
        if(mode===2)this.wr(E,r);else if(mode===3){this.wr(E,r);if(ac)m[ac]=r}else m[ac]=r;
        return;
      }
      if(fam===0o220||fam===0o230){
        var b=s36(mode===1?E:m[E]),a=s36(A);
        if(fam===0o220){var p=Number(BigInt.asIntN(36,BigInt(a)*BigInt(b)));if(mode===2)this.wr(E,p);else{m[ac]=u36(p);if(mode===3)this.wr(E,p)}return}
        if(b===0)return; /* no divide: the AC is left */
        var q=Math.trunc(a/b),rm=a-q*b;
        if(mode===2)this.wr(E,q);else{m[ac]=u36(q);m[(ac+1)%16]=u36(rm);if(mode===3)this.wr(E,q)}return;
      }
      if(op>=0o240&&op<=0o246){
        var n=s36(XW(0,E))%H18;n=E>=0o400000?E-H18:E;
        var BA=BigInt(A),M36=BigInt(W36-1);
        if(op===0o242)m[ac]=Number(n>=0?(BA<<BigInt(Math.min(n,72)))&M36:BA>>BigInt(Math.min(-n,72)));
        else if(op===0o240){var SA=BigInt(s36(A));m[ac]=u36(Number(n>=0?BigInt.asIntN(36,SA<<BigInt(Math.min(n,72))):SA>>BigInt(Math.min(-n,72))))}
        else if(op===0o241){var k=((n%36)+36)%36,bi=BigInt(A);m[ac]=Number(((bi<<BigInt(k))|(bi>>BigInt(36-k)))&BigInt(W36-1))}
        return;
      }
      switch(op){
        case 0o250:{var t=m[E];this.wr(E,A);m[ac]=t;return}
        case 0o251:{var s0=LH(A),d0=RH(A);for(var g=0;g<H18;g++){m[d0]=m[s0];if(d0>=E)break;s0=(s0+1)%H18;d0=(d0+1)%H18}return}
        case 0o252:case 0o253:{var v=XW(LH(A)+1,RH(A)+1);m[ac]=v;var neg=LH(v)>=0o400000;if(op===0o252?!neg:neg)this.pc=E;return}
        case 0o254:if(ac&4){this.halted=true;return}this.pc=E;return;
        case 0o255:return;
        case 0o256:{this.pc=E;return}
        case 0o260:{m[ac]=XW(LH(A)+1,RH(A)+1);this.wr(RH(m[ac]),this.pc);this.pc=E;return}
        case 0o261:{m[ac]=XW(LH(A)+1,RH(A)+1);this.wr(RH(m[ac]),m[E]);return}
        case 0o262:{this.wr(E,m[RH(A)]);m[ac]=XW(LH(A)-1,RH(A)-1);return}
        case 0o263:{this.pc=RH(m[RH(A)]);m[ac]=XW(LH(A)-1,RH(A)-1);return}
        case 0o264:this.wr(E,this.pc);this.pc=(E+1)%H18;return;
        case 0o265:m[ac]=this.pc;this.pc=E;return;
      }
      if(op>=0o270&&op<=0o277){
        var add=op<0o274,md2=op&3,o2=md2===1?E:m[E],res=u36(add?s36(A)+s36(o2):s36(A)-s36(o2));
        if(md2===2)this.wr(E,res);else{m[ac]=res;if(md2===3)this.wr(E,res)}return;
      }
    }
    if(op>=0o300&&op<0o400){
      var fam2=op&0o770,cond=op&7;
      switch(fam2){
        case 0o300:this.skip(cmp10(cond,A,E));return;
        case 0o310:this.skip(cmp10(cond,A,m[E]));return;
        case 0o320:if(cmp10(cond,A,0))this.pc=E;return;
        case 0o330:{var x=m[E];if(ac)m[ac]=x;this.skip(cmp10(cond,x,0));return}
        case 0o340:{m[ac]=u36(s36(A)+1);if(cmp10(cond,m[ac],0))this.pc=E;return}
        case 0o350:{var y=u36(s36(m[E])+1);this.wr(E,y);if(ac)m[ac]=y;this.skip(cmp10(cond,y,0));return}
        case 0o360:{m[ac]=u36(s36(A)-1);if(cmp10(cond,m[ac],0))this.pc=E;return}
        case 0o370:{var z=u36(s36(m[E])-1);this.wr(E,z);if(ac)m[ac]=z;this.skip(cmp10(cond,z,0));return}
      }
    }
    if(op>=0o400&&op<0o500){ /* the boolean functions */
      var fn=(op-0o400)>>2,md3=op&3,B=md3===1?XW(0,E):m[E];
      var res2=u36(XW(bool10(fn,LH(A),LH(B)),bool10(fn,RH(A),RH(B))));
      if(md3===2)this.wr(E,res2);else{m[ac]=res2;if(md3===3)this.wr(E,res2)}return;
    }
    if(op>=0o500&&op<0o600){ /* the half-word moves */
      var hw=(op-0o500)>>2,md4=op&3,lr=hw&1,toR=hw>=8,ext=(hw>>1)&3; /* ext: 0 keep, 1 zeros, 2 ones, 3 sign */
      var src2=md4===1?XW(0,E):m[E],dst=A;
      var half=(toR?(lr?LH(src2):RH(src2)):(lr?RH(src2):LH(src2)));
      if(md4===2){src2=A;half=toR?(lr?LH(A):RH(A)):(lr?RH(A):LH(A));dst=m[E]}
      if(md4===3){dst=m[E]}
      var other=toR?LH(dst):RH(dst);
      if(ext===1)other=0;else if(ext===2)other=0o777777;else if(ext===3)other=(half&0o400000)?0o777777:0;
      var nv=toR?XW(other,half):XW(half,other);
      if(md4===0||md4===1)m[ac]=nv;else if(md4===2)this.wr(E,nv);else{this.wr(E,nv);if(ac)m[ac]=nv}
      return;
    }
    if(op>=0o600&&op<0o700){ /* the tests */
      var tf=(op-0o600),mod=tf>>4,dir=tf&1,mem=(tf>>3)&1,cnd=(tf>>1)&3;
      var mask=mem?m[E]:dir?XW(E,0):XW(0,E);
      if(mem&&dir)mask=XW(RH(m[E]),LH(m[E]));
      var hit=XW(LH(A)&LH(mask),RH(A)&RH(mask))!==0;
      var sk=cnd===0?false:cnd===1?!hit:cnd===2?true:hit;
      if(mod===1)m[ac]=XW(LH(A)&~LH(mask)&0o777777,RH(A)&~RH(mask)&0o777777);
      else if(mod===2)m[ac]=XW(LH(A)^LH(mask),RH(A)^RH(mask));
      else if(mod===3)m[ac]=XW(LH(A)|LH(mask),RH(A)|RH(mask));
      this.skip(sk);return;
    }
    if(op>=0o133&&op<=0o137){ /* bytes */
      var bp=op===0o134||op===0o136||op===0o133?null:m[E],ptrA=E;
      if(op===0o133||op===0o134||op===0o136){var q2=m[E],pos=Math.floor(q2/Math.pow(2,30)),sz=Math.floor(q2/Math.pow(2,24))%64,adr=RH(q2);pos-=sz;if(pos<0){pos=36-sz;adr=(adr+1)%H18}q2=XW((pos*64+sz)*64+(Math.floor(q2/Math.pow(2,18))%64),adr);this.wr(E,q2);bp=q2;if(op===0o133)return}
      var p2=Math.floor(bp/Math.pow(2,30)),s2=Math.floor(bp/Math.pow(2,24))%64,a2=this.ea(XW(Math.floor(bp/H18)%64,RH(bp))),mk=Math.pow(2,s2),word=m[a2];
      var fld=Math.floor(word/Math.pow(2,p2))%mk;
      if(op===0o134||op===0o135)m[ac]=fld;
      else{var nw=word-fld*Math.pow(2,p2)+(A%mk)*Math.pow(2,p2);this.wr(a2,nw)}
      return;
    }
    if(op===0o104)return this.jsys(E,pc);
    throw new Illegal(w,pc,'Undefined operation code');
  },
  idpb7:function(bp,c){ /* a 7-bit byte put where the pointer goes next (NOUT's and RDTTY's string), as IDPB: P less 7, or the next word's
                          first byte (P 29) when no byte is left in this one; the pointer after it */
    var pos=Math.floor(bp/Math.pow(2,30))-7,ad=RH(bp);if(pos<0){pos=29;ad=(ad+1)%H18}
    var w=this.m[ad],old=Math.floor(w/Math.pow(2,pos))%128;this.m[ad]=u36(w-old*Math.pow(2,pos)+(c&127)*Math.pow(2,pos));
    return XW(pos*4096+7*64+Math.floor(bp/H18)%64,ad);
  },
  jsys:function*(n,pc){
    var m=this.m,self=this;
    function ok2(){self.pc=(self.pc+1)%H18}
    function fail(code){ /* +1, and an ERJMP or ERCAL after it is taken */
      m[1]=code;var nx=m[self.pc],o=Math.floor(nx/Math.pow(2,27)),a=Math.floor(nx/Math.pow(2,23))%16;
      if(o===0o320&&(a===16||a===17))self.pc=self.ea(nx);
    }
    switch(n){
      case 0o147:return; /* RESET */
      case 0o170:this.halted=true;return; /* HALTF */
      case 0o74:this.put(m[1]);return; /* PBOUT */
      case 0o51:if(RH(m[1])===0o101||m[1]===0o101)this.put(m[2]);return; /* BOUT */
      case 0o76:{var r=this.str(m[1],0);for(var i=0;i<r.s.length;i++)this.put(r.s.charCodeAt(i));m[1]=r.ptr;return} /* PSOUT */
      case 0o53:{var cnt=s36(m[3]),r2=this.str(m[2],cnt===0?0:cnt>0?cnt:-1,cnt<0?m[4]:0);for(var j=0;j<r2.s.length;j++)this.put(r2.s.charCodeAt(j));m[2]=r2.ptr;m[3]=0;return} /* SOUT */
      case 0o313:{var r3=this.str(m[1],0);this.flushOut();this.lines.push('?'+r3.s);return} /* ESOUT */
      case 0o224:{ /* NOUT */
        var v=s36(m[2]),f=m[3],radix=RH(f)%64||10,col=Math.floor(f/H18)%128,mag=Math.floor(f/Math.pow(2,35))%2,sgn=Math.floor(f/Math.pow(2,34))%2,lfl=Math.floor(f/Math.pow(2,33))%2,zro=Math.floor(f/Math.pow(2,32))%2;
        if(radix<2||radix>36){fail(0o600034);return}
        var neg=v<0&&!mag,s=(mag&&v<0?u36(v):Math.abs(v)).toString(radix).toUpperCase();
        if(neg)s='-'+s;else if(sgn)s='+'+s;
        if(col&&s.length<col)s=lfl||zro?(zro?(neg?'-':'')+s.replace('-','').padStart(col-(neg?1:0),'0'):s.padStart(col)):s.padEnd(col);
        if(RH(m[1])===0o101&&LH(m[1])===0||m[1]===0o777777){for(var k=0;k<s.length;k++)this.put(s.charCodeAt(k))}
        else{var bp=m[1];if(LH(bp)===0o777777)bp=XW(0o440700,RH(bp));for(var q=0;q<=s.length;q++){var nb=this.idpb7(bp,q<s.length?s.charCodeAt(q):0);if(q<s.length)bp=nb}m[1]=bp}
        ok2();return;
      }
      case 0o225:{ /* NIN */
        var l=yield* this.readLine();if(l===null){fail(0o601136);return}
        var radix2=RH(m[3])||10,mm=l.trim().match(radix2===8?/^[+-]?[0-7]+/:/^[+-]?\d+/);
        if(!mm){fail(0o601241);return}
        m[2]=u36(parseInt(mm[0],radix2));ok2();return;
      }
      case 0o73:{ /* PBIN */
        if(!this.inbuf){var ln=yield* this.readLine();this.inbuf=ln===null?'\u001a':ln+'\r\n'}
        var ch=this.inbuf.charCodeAt(0);this.inbuf=this.inbuf.slice(1)||null;
        m[1]=ch;return;
      }
      case 0o50:{if(!this.inbuf){var ln2=yield* this.readLine();this.inbuf=ln2===null?'\u001a':ln2+'\n'}m[2]=this.inbuf.charCodeAt(0);this.inbuf=this.inbuf.slice(1)||null;return} /* BIN */
      case 0o523:{ /* RDTTY */
        if(m[3])this.flushOut(this.str(m[3],0).s);
        var ln3=yield* this.readLine();if(ln3===null){fail(0o601136);return}
        var t=ln3+'\r\n',bp2=m[1],cnt2=RH(m[2]);if(LH(bp2)===0o777777)bp2=XW(0o440700,RH(bp2));
        for(var z=0;z<t.length&&z<cnt2;z++)bp2=this.idpb7(bp2,t.charCodeAt(z));
        m[1]=bp2;m[2]=XW(LH(m[2]),Math.max(0,cnt2-t.length));ok2();return;
      }
      case 0o14:m[1]=u36(Date.now()%1e9);m[2]=1000;return; /* TIME */
      case 0o15:m[1]=u36(this.steps);m[2]=1000;m[3]=u36(Date.now()%1e9);return; /* RUNTM */
    }
    throw new Illegal(XW(0o104000,n),pc,'Undefined JSYS');
  },
  readLine:function*(){var p=this.out;this.out='';var l=yield {read:p,lines:this.take()};return l},
  take:function(){var L=this.lines;this.lines=[];return L},
  flushOut:function(pre){if(this.out){this.lines.push(this.out);this.out=''}if(pre)this.out=pre}
};

/* =================================================================================================================
   LINK: the modules of the .REL files into a program; undefined globals; the start address
   ================================================================================================================= */
var LIBFN={}; /* the FORTRAN library's own entries: the intrinsics, and what FOROTS offers */
Object.keys(INTR).forEach(function(k){LIBFN[k]=true});
['EXIT','DATE','TIME','SECNDS','ERRSET','ERRSNS','TRACE','SAVRAN','SETRAN','RANS','DUMP','PDUMP','SORT','IFILE','OFILE','CLOSE','RELEAS','SSWTCH','OVERFL','DIVERT'].forEach(function(k){LIBFN[k]=true});
function srcOf(node){ /* a source's lines, and the line numbers EDIT put on them, if any */
  var L=P.text(node).map(String),num=L.length&&L.every(function(l){return !l||/^\d{5}\t/.test(l)});
  if(!num)return {lines:L,nums:null};
  return {lines:L.map(function(l){return l.replace(/^\d{5}\t/,'')}),nums:L.map(function(l,i){var m=l.match(/^(\d{5})\t/);return m?+m[1]:i+1})};
}
function link(mods){ /* {mods, start, name, ugs:[[name,addr]]} */
  var defd={},ugs=[],start=null,at=0o145;
  mods.forEach(function(m){var r=m.rel;(r.lang==='F'?r.ent:(r.entries||[])).forEach(function(n){defd[n]=true})});
  mods.forEach(function(m){
    var r=m.rel;
    if(r.lang==='F')r.ext.forEach(function(n){if(!defd[n]&&!LIBFN[n]&&!ugs.some(function(x){return x[0]===n}))ugs.push([n.slice(0,6),at+ugs.length*2])});
    else (r.und||[]).forEach(function(n){if(!defd[n]&&!ugs.some(function(x){return x[0]===n}))ugs.push([n,0o141+ugs.length*2])});
    if(r.start)start=m;
  });
  return {kind:'user',mods:mods,start:start?mods.indexOf(start):-1,name:start?start.file:(mods[0]?mods[0].file:'NONAME'),ugs:ugs};
}
function ugsLines(img){
  if(!img.ugs.length)return [];
  return ['?LNKUGS\t'+img.ugs.length+' undefined global symbol'+(img.ugs.length>1?'s':'')].concat(img.ugs.map(function(x){return '\t'+x[0]+'\t'+x[1].toString(8)}));
}

/* LINK's room: FORLIB is loaded after the program, and all of it must fit below 1000000. What happens, by the program's
   size: the lowest size each outcome was seen at, as a DIMENSION A(n) program ending 120 words past A (TOPS-20 6.1 under
   KLH10; between the sizes tried, where one outcome gives way to the next is not known closer than the steps here) */
var LNKROOM=[[-Infinity,'run'],[233000,'tymem'],[233500,'issmem'],[242250,'issill'],[242500,'ptl','POWTAB'],[243000,'ptl','HEXIO'],
  [243250,'ptl','INTEG'],[243500,'ptl','FLIRT'],[243750,'ptl','MTHTRP'],[245000,'ptl','FORXIT'],[246000,'ptl','FORNML'],[247000,'ptl','ALPHA'],
  [248000,'ptl','FORMSG'],[249000,'ptl','FORERR'],[251000,'ptl','FORFMT'],[252000,'ptl','FORIO'],[255000,'pel','FOROPN'],[256000,'ptl','FOROPN'],
  [260000,'ptl','FORMEM'],[260500,'pel','FOROTS'],[261500,'pel','FORINI'],[261800,'hsl']];
var LNKTEXT={ptl:['        Your program extends beyond location 777777, which is  the','        highest location that LINK is capable of loading.  You may',
  '        be able to make your program fit by moving psect  origins,','        lowering  the  high  segment origin, loading into a single',
  '        segment, reducing the size of arrays in your  program,  or','        using the overlay facility.'],
  hsl:['        You have set the high-segment counter to a page containing','        low-segment code.  Reload, using the /SET:.HIGH.:n switch,',
  '        or (for MACRO programs)  reassemble  after  changing  your','        TWOSEG pseudo-op.']};
function linkRoom(img){ /* LINK's messages for a program too big for its room; false: it stops there */
  var at=0o140,ftn=null;
  img.mods.forEach(function(m){if(m.rel.lang==='F'){if(!ftn)ftn=m;at+=layoutUnits(unitsOf(m.rel))-0o140}else at+=m.rel.size||0});
  img.room=null;if(!ftn)return true;
  var n=at-120,r=LNKROOM.filter(function(x){return n>=x[0]}).pop(),k=r[1];
  if(k==='run')return true;
  var lib='\tDetected in module '+r[2]+' from file <SUBSYS>FORLIB.REL.1',iss='%LNKISS\tInsufficient space for symbol table after psect .LOW. -- table truncated';
  function stop(k,L){say(L.concat(['[\tType CONTINUE for more information]']));T.fork({kind:'link',resume:function(){T.fork(null);say([''].concat(LNKTEXT[k],['','EXIT']))}});return false}
  if(k==='ptl')return stop(k,['?LNKPTL\tProgram too long',lib]);
  if(k==='hsl')return stop(k,['?LNKHSL\tAttempt to set high segment origin too low','\tDetected in module MAIN. from file '+ftn.file+'.REL.1']);
  if(k==='pel')say(['%LNKPEL\tPSECT .LOW. exceeded limit of  1000000',lib,'?LNKCFS\tChained fixups have been suppressed']);
  if(k!=='tymem')say([iss]);
  img.room=k;return true;
}
/* ---------- running a loaded program ---------- */
var RUN=null; /* the program running now, which a ^C stops */
var I0=P.onInterrupt;
P.onInterrupt=function(t){if(RUN)RUN.intr=true;return I0?I0(t):null};
var UNITS_CACHE={};
function unitsOf(rel){ /* FORTRAN's units, compiled again from the source the .REL keeps */
  var k=JSON.stringify(rel.src);
  if(!UNITS_CACHE[k])UNITS_CACHE[k]=compileFortran(rel.src).units;
  return UNITS_CACHE[k];
}
function fresh(rel){ /* units with no storage yet */
  return compileFortran(rel.src).units;
}
function startImage(img,how){ /* run the program; how: 'exec' after LNKXCT, 'run' from an .EXE, 'debug' under FORDDT */
  if(img.ugs&&img.ugs.length||img.start<0){say(['?Illegal instruction 0 at 0 (PC = 0)','?Undefined operation code']);return}
  var sm=img.mods[img.start];
  T.fork(img);
  if(sm.rel.lang==='M'){runMacro(img);return}
  var units=[];img.mods.forEach(function(m){if(m.rel.lang==='F')units=units.concat(fresh(m.rel))});
  var main=null;fresh;img.mods.forEach(function(m,i){});
  var mainU=units.filter(function(u){return u.kind==='program'});
  var ctx={},prog=new Program(units,null);
  ctx=new Forots(prog);prog.ctx=ctx;
  var mu=mainU[mainU.length-1];
  if(img.room==='issmem'){say(['?Memory full at MAIN.-'+mu.base.toString(8)+' (PC 0)','CPU time 0.00   Elapsed time 0.00']);return} /* past LINK's room (see LNKROOM) */
  if(img.room==='issill'||img.room==='pel'){say(['?Illegal instruction 0 at 0','?Undefined operation code']);img.cont=['?Illegal instruction 762175 at 1','?Undefined operation code'];return}
  ctx.memFull=img.room==='tymem';
  var gen=(function*(){var st=prog.storage(mu);yield* prog.exec(mu,{u:mu,st:st})})();
  var job={gen:gen,ctx:ctx,prog:prog,img:img,input:undefined,debug:how==='debug'};
  img.job=job;
  if(how==='debug'){forddt(job,true);return}
  drive(job);
}
function cpuTimes(ctx){
  var cpu=Math.min(99,0.006+ctx.steps*3e-6),el=(Date.now()-ctx.t0)/1000;
  function t(x){return x>=60?Math.floor(x/60)+':'+(x%60).toFixed(2).padStart(5,'0'):x.toFixed(2)}
  return 'CPU time '+t(cpu)+'   Elapsed time '+t(el);
}
function finish(job,e){ /* the program's end: what it says, the times, and the counts of what went wrong */
  var ctx=job.ctx,L=[];
  job.done=true;
  if(e instanceof Stop){if(e.msg!==null){var m=e.msg;if(!/^\d+$/.test(m))m=m+' '.repeat((5-m.length%5)%5);ctx.say(m)}}
  else if(e instanceof RunErr)errBlock(job,e);
  else if(e&&!(e instanceof Stop)){console.error(e);ctx.say('?Illegal instruction 0 at 0 (PC = 0)')}
  try{ctx.end()}catch(x){}
  ctx.say(cpuTimes(ctx));
  COUNTNAMES.forEach(function(k){var n=ctx.counts[k];if(n)ctx.say('['+n+'  '+k+(n>1?'s':'')+']')});
  ctx.flush();
}
function errBlock(job,e){
  var ctx=job.ctx,x=e.extra||{},F=ctx.F,s=ctx.at;
  if(x.op){
    /* the routine the error came from: IOLST. for the data, else IN. or OUT., called at the statement's second word or
       its fourth (FOROTS V10 under TOPS-20 6.1, KLH10) */
    var lst=e.kind==='data'||x.lst,io=s&&s.k==='io',off=io?(lst?s.lstAt:s.ioAt):undefined;
    var op=io&&/^(TYPE|ACCEPT|PRINT)$/.test(s.kw)?s.kw+(x.nodev?'':' '+ctx.unitName(x.unit)):x.op+' unit '+(x.unit!==undefined?(x.name?x.unit+' '+x.name:x.unit+(x.nodev?'':' '+ctx.unitName(x.unit))):'');
    ctx.say('?'+op+' at '+where(job.prog,F,s,off));
    ctx.say('?'+e.msg);
    if(e.kind==='data'||x.line!==undefined){ctx.say(x.line);ctx.say(' '.repeat(Math.max(0,x.col))+'^')}
    if(x.dlg){ctx.say('[Enter correct file specs]');return}
    var who=lst?'IOLST.':/^(READ|ACCEPT|REREAD)$/.test(io?s.kw:x.op)?'IN.':'OUT.';
    traceback(job,[[who,x.floc||job.prog.end+FOROTSAT[who],F,s,off,2,x.types||(lst?'II':'IS')]]);
    return;
  }
  ctx.say('?'+e.msg+' at '+where(job.prog,F,s));
}
/* FOROTS's places, past the end of the program it is loaded after (OUT. and IN. at 1652 for a program ending at 164 or
   166, PAUS. at 3065 for one ending at 172: FOROTS V10 under TOPS-20 6.1, KLH10) */
var FOROTSAT={'OUT.':0o1466,'IN.':0o1464,'IOLST.':0o1504,'TRACE.':0o1526,'PAUS.':0o2673};
function traceback(job,rows){ /* rows: [routine, its place, the caller's frame and statement, the word, args, types] */
  var ctx=job.ctx,prog=job.prog;
  function col(t,n){return t.length<n?t.padEnd(n):t+' '}
  (ctx.frames||[]).slice().reverse().forEach(function(fr){rows.push([fr.u.name,fr.u.base,fr.F,fr.s,fr.o,fr.n,fr.ty])});
  ctx.say('');
  ctx.say('Name   (Loc)      <<---  Caller     (Loc)        Args  Types');
  rows.forEach(function(r){
    var c=r[2]?where(prog,r[2],r[3],r[4]).split(' in ')[0]:'MAIN.+0',u=r[2]?r[2].u:null,o=r[4]!==undefined?r[4]:r[3]?r[3].loc:0;
    var at=typeof r[3]==='string'?r[3]:u?u.name+'+'+o.toString(8):'MAIN.+0',sym=typeof r[3]==='string'?r[4]:c;
    ctx.say(col(r[0],7)+col('('+r[1].toString(8)+')',11)+'<<---  '+col(at,11)+col('('+sym+')',14)+col(String(r[5]),6)+r[6]);
  });
  ctx.say('');
}
function where(prog,F,s,o){ /* the place, by the nearest label above it: 99P+15 in MAIN. */
  if(!F)return 'MAIN.+0 in MAIN. (PC 147)';
  var u=F.u,i=u.stmts.indexOf(s),lab=null,ctx=prog.ctx;
  if(o===undefined)o=ctx&&ctx.pcAt!==null&&ctx.pcAt!==undefined&&ctx.at===s?ctx.pcAt:s?s.loc:0;
  for(var k=i;k>=0;k--)if(u.stmts[k].label){lab=u.stmts[k];break}
  var off=o,pc=(u.base+off).toString(8);
  if(lab&&off>lab.loc)return lab.label+'P+'+(off-lab.loc).toString(8)+' in '+u.name+' (PC '+pc+')';
  if(lab)return lab.label+'P in '+u.name+' (PC '+pc+')';
  return u.name+'+'+off.toString(8)+' in '+u.name+' (PC '+pc+')';
}
Program.prototype.where=function(F,s,o){return where(this,F,s,o)};
function drive(job){ /* run the program in slices, reading the terminal when it asks */
  RUN=job;job.intr=false;
  P.queue(function(){
    return new Promise(function(res){
      (function go(){
        var t=Date.now(),r;
        try{
          for(;;){
            var inp=job.input;job.input=undefined;
            r=job.gen.next(inp);
            if(r.done){finish(job,new Stop(null));end();return}
            var v=r.value;
            if(v.read!==undefined){
              job.ctx.flush();
              P.ask(v.read,function(l){
                if(l===P.INT){job.input=undefined;job.pendingRead=v;stopped(job);return}
                job.input=l===null?null:String(l);drive(job);
              },true);
              end();return;
            }
            if(v.pause!==undefined){job.ctx.flush();pause(job,v.pause);end();return}
            if(v.bp!==undefined){job.ctx.flush();forddtStop(job,v.bp);end();return}
            if(Date.now()-t>30)break;
          }
        }catch(e){
          finish(job,e);end();return; /* finish() reports anything else as an illegal instruction */
        }
        job.ctx.flush();
        P.sleep(0).then(function(){if(job.intr){stopped(job);end();return}go()});
      })();
      function end(){if(RUN===job)RUN=null;res()}
    });
  });
}
function stopped(job){ /* ^C: the program waits, and CONTINUE goes on with it */
  job.ctx.flush();job.intr=false;
  if(RUN===job)RUN=null;
  T.fork(job.img);job.img.job=job;job.cont=true;
}
function pause(job,msg){
  var ctx=job.ctx;
  var L=['PAUSE'];if(msg!==null&&msg!==undefined){var m=String(msg);if(!/^\d+$/.test(m))m+=' '.repeat((5-m.length%5)%5);L.push(m)}
  L.push('Type G to Continue, X to Exit, T To Trace.');
  say(L);
  (function ask(){
    P.ask('*',function(l){
      if(l===P.INT){job.cont=true;T.fork(job.img);return}
      if(l===null){finish(job,new Stop(null));return}
      var w=up(String(l).trim()).charAt(0);
      if(w==='G'){drive(job);return}
      if(w==='T'){ /* the trace, and the question again (FOROTS V10 under TOPS-20 6.1, KLH10) */
        var s=ctx.at,end=job.prog.end;
        traceback(job,[['TRACE.',end+FOROTSAT['TRACE.'],null,'PAUS.+143','PAUSE7+6',1,'I'],['PAUS.',end+FOROTSAT['PAUS.'],ctx.F,s,s&&s.callAt,msg!==null&&msg!==undefined?1:0,msg!==null&&msg!==undefined?'H':'']]);
        ctx.flush();P.typeLine('Type G to Continue, X to Exit, T To Trace.');ask();return;
      }
      if(w==='X'){finish(job,new Stop(null));return}
      P.typeLine('Type G to Continue, X to Exit, T To Trace.');ask();
    },true);
  })();
}
function contImage(img){ /* CONTINUE */
  if(img.cont){say(img.cont);return}
  var job=img.job;
  if(!job||job.done){if(img.mods&&img.mods[img.start]&&img.mods[img.start].rel.lang==='M'&&img.cpuJob&&!img.cpuJob.dead){runMacro(img,true);return}return}
  if(job.cpu){runMacro(img,true);return}
  if(job.pendingRead){var v=job.pendingRead;job.pendingRead=null;P.ask(v.read,function(l){if(l===P.INT){job.pendingRead=v;return}job.input=l===null?null:String(l);drive(job)},true);return}
  drive(job);
}

/* ---------- a MACRO program on the CPU ---------- */
function runMacro(img,cont){
  var job=img.cpuJob;
  if(!cont||!job||job.dead){
    var mods=img.mods.filter(function(m){return m.rel.lang==='M'}).map(function(m){var a=macroAssemble(m.rel.src);return {code:a.code,size:a.size,start:a.start,file:m.file,rel:m.rel}});
    var cpu=new CPU(mods);
    var sm=mods.filter(function(m){return m.file===img.mods[img.start].file})[0]||mods[mods.length-1];
    cpu.pc=sm.base+(sm.start?sm.start.v:0);
    job=img.cpuJob={cpu:cpu,img:img,cpuRun:true};
  }else job.cpu.halted=false;
  T.fork(img);
  var cpu2=job.cpu;
  RUN=job;job.intr=false;
  P.queue(function(){
    return new Promise(function(res){
      var g=null,inp;
      (function go(){
        var t=Date.now();
        try{
          for(;;){
            if(!g)g=cpu2.step()||null; /* a JSYS: run as a generator, which may stop to read the terminal */
            if(g){
              var r=g.next(inp);inp=undefined;
              if(!r.done){
                var v=r.value;
                say(v.lines);
                P.ask(v.read,function(l){
                  if(l===P.INT){job.intr=false;res2();return}
                  inp=l===null?null:String(l);P.queue(function(){return new Promise(function(r2){res=r2;go()})});
                },true);
                res2();return;
              }
              g=null;
            }
            if(cpu2.halted){say(cpu2.take());if(cpu2.out){P.typeLine(cpu2.out);cpu2.out=''}res2();return}
            if(Date.now()-t>30)break;
          }
        }catch(e){
          if(e instanceof Illegal){say(cpu2.take());if(cpu2.out){P.typeLine(cpu2.out);cpu2.out=''}err('?Illegal instruction '+e.w.toString(8)+' at '+e.pc.toString(8)+' (PC = '+e.pc.toString(8)+')');err('?'+e.why);job.dead=true;res2();return}
          res2();throw e;
        }
        say(cpu2.take());
        P.sleep(0).then(function(){if(job.intr){job.intr=false;res2();return}go()});
      })();
      function res2(){if(RUN===job)RUN=null;res()}
    });
  });
}

/* ---------- FORDDT, FORTRAN's debugger, as far as starting, pausing at a label and typing a variable ---------- */
var FDTCMD=['ACCEPT','CHARACTER','CONTINUE','DDT','DIMENSION','DOUBLE','GOTO','GROUP','HELP','LOCATE','MODE','NEXT','OPEN','PAUSE','REMOVE','START','STOP','STRACE','TYPE','WHAT'];
function forddt(job,first){
  if(first)say(['','STARTING FORTRAN DDT','']);
  job.ctx.bps=job.ctx.bps||{};
  (function loop(){
    P.ask('>>',function(l){
      if(l===null||l===P.INT)return;
      var s=String(l).trim(),w=up(s.split(/\s+/)[0]||''),arg=s.slice(w.length).trim();
      if(!w)return loop();
      if(/\?$/.test(s)){say([' one of the following:'].concat(T.cols(FDTCMD).map(function(x){return ' '+x.trim()})));return loop()}
      var k=T.kwOf(w,FDTCMD);
      if(!k){T.err('?Does not match switch or keyword - "'+w+'"');return loop()}
      if(k==='HELP'){var h=T.hlp('forddt');say(h.length?h.concat(['']):['%FDTNHF Cannot find help file; I\'m sorry I can\'t help you']);return loop()} /* FORDDT.MAC v10 HELP: HLP:, then SYS:, then HLPNHF */
      if(k==='START'){say(['']);job.started=true;drive(job);return}
      if(k==='CONTINUE'){if(!job.started){P.typeLine('?Program not started');return loop()}say(['','']);drive(job);return}
      if(k==='STOP'){say(['']);finish(job,new Stop(null));return}
      if(k==='PAUSE'){if(!/^\d+$/.test(arg)){T.err('?Bad statement label');return loop()}job.ctx.bps['MAIN.:'+(+arg)]=true;job.ctx.bps[String(+arg)]=true;say(['']);return loop()}
      if(k==='REMOVE'){job.ctx.bps={};say(['']);return loop()}
      if(k==='TYPE'){
        var u=job.prog.main||job.prog.order[0],nm=up(arg),st=job.prog.storage(job.prog.order.filter(function(x){return x.kind==='program'})[0]||u),cell=st[nm];
        if(!cell){T.err('?'+nm+' is not a variable');return loop()}
        var v=cell.arr?cell.arr.d[cell.off]:cell.v,uu=job.prog.order.filter(function(x){return x.kind==='program'})[0],ty=uu&&uu.vars[nm]?uu.vars[nm].ty:'R';
        say([nm+'\t=    '+fdtVal(v,ty),'']);return loop();
      }
      say(['']);loop();
    },true);
  })();
}
function fdtVal(v,ty){ /* FORDDT's /F, the mode it has for a program it has no symbols' types for */
  var x=ty==='R'?v:ty==='I'?pdpFloat(v):ty==='D'?dpNum(v):0;
  if(x===0)return '0.0000000';
  var a=Math.abs(x);
  if(a>=0.1&&a<1e7)return ldNum(fr(x),'R');
  var r=rsig(exact(x),7);return (x<0?'-':'')+'0.'+r.ds+'E'+(r.ex<0?'-':'+')+String(Math.abs(r.ex)).padStart(2,'0');
}
function pdpBits(x){ /* a REAL as the 36-bit word that holds it */
  if(!x)return 0;
  var a=Math.abs(x),e=frexp(a)+1,f=Math.round(a*Math.pow(2,27-e));
  if(f>=134217728){f/=2;e++}
  var w=(e+128)*134217728+f;
  if(e+128>255)w=W36/2-1;if(e+128<0)w=0;
  return x<0?u36(-w):w;
}
function pdpFloat(w){ /* a 36-bit word read as a single-precision number */
  var u=u36(w),neg=u>=TWO35;if(neg)u=W36-u;
  var ex=Math.floor(u/Math.pow(2,27))%256,fr2=u%Math.pow(2,27);
  var v=fr2*Math.pow(2,ex-128-27);return neg?-v:v;
}
function forddtStop(job,lab){say(['','Pause at '+lab+' in MAIN PROGRAM','']);forddt(job,false)}

/* =================================================================================================================
   The EXEC's COMPILE, LOAD, EXECUTE and DEBUG: each file compiled when its source is newer than its .REL (or
   /COMPILE says so), then LINK, then the program (TOPS-20 7.1 under KLH10)
   ================================================================================================================= */
var LAST=null;
function findSrc(spec){ /* {src, rel, lang} for a file spec, or null */
  var S=T.parse(spec),r;
  if(S.ext!==null){
    r=T.find1(spec);if(!r.e||r.e.node.type==='d')return null;
    if(r.e.ext==='rel')return {rel:r};
    return {src:r,lang:r.e.ext==='mac'?'M':'F'};
  }
  var o={},f=T.find1(spec+'.for'),m=T.find1(spec+'.mac'),rl=T.find1(spec+'.rel');
  if(f.e)o={src:f,lang:'F'};else if(m.e)o={src:m,lang:'M'};
  if(rl.e)o.rel=rl;
  return o.src||o.rel?o:null;
}
function newer(a,b){return (a.e.node.date||0)-(b.e.node.date||0)>0}
function compileOne(src,lang,opts){ /* the compiler's output, and the .REL it wrote: {mod, fatal} */
  var name=up(src.e.name),so=srcOf(src.e.node),out=[],rel,fatal=0;
  if(lang==='F'){
    if(!opts.quiet)out.push('FORTRAN: '+name);
    var r=ftnCompileN(so),fat=r.fatal;
    out=out.concat(r.lines);fatal=fat;rel=r.rel;
    if(opts.list){var lst=ftnListing(name+'.FOR',so.lines,r);T.writeNew(name.toLowerCase()+'.lst',lst)}
  }else{
    if(!opts.quiet)out.push('MACRO:\t'+name);
    var a=macroAssemble(so.lines);
    if(a.nerr){out=out.concat(a.listing,['','?'+a.nerr+' ERROR'+(a.nerr>1?'S':'')+' DETECTED']);fatal=a.nerr}
    rel={v:1,lang:'M',src:so.lines,title:a.title,size:a.size,start:!!a.start,entries:a.entries,und:a.und};
    if(opts.list){T.writeNew(name.toLowerCase()+(opts.cref?'.crf':'.lst'),a.listing)}
  }
  say(out);
  if(fatal&&lang==='F')return {fatal:fatal};
  if(opts.norel)return {fatal:fatal,mod:{file:name,rel:rel}};
  var w=putBin(opts.dir||P.st.cwd,src.e.name,'rel',relBody(rel),1+Math.floor(JSON.stringify(rel).length/5000));
  return {fatal:fatal,mod:{file:name,rel:rel},node:w&&w.node};
}
function ftnCompileN(so){ /* with the line numbers EDIT gave the lines */
  var r=ftnCompile(so.lines);
  if(so.nums){var map=so.nums;r.lines=r.lines.map(function(l){
    return l.replace(/^(\d{5})\t/,function(x,n){return String(map[+n-1]||+n).padStart(5,'0')+'\t'}).replace(/Line:(\d{5})/,function(x,n){return 'Line:'+String(map[+n-1]||+n).padStart(5,'0')});
  })}
  return r;
}
function compileCmd(a,raw,mode){
  var text=a.join(' '),sw=(text.match(/\/[A-Z-]+/gi)||[]).map(up);
  var specs=text.replace(/\/[A-Z0-9:-]+/gi,' ').split(/[,+]/).map(function(x){return x.trim()}).filter(Boolean);
  if(!specs.length){if(!LAST){err('?No saved arguments');return}specs=LAST.specs;sw=LAST.sw.concat(sw)}
  else LAST={specs:specs,sw:sw};
  var force=sw.indexOf('/COMPILE')>=0,list=sw.some(function(x){return /^\/(LIST|CREF)/.test(x)});
  var mods=[],fatal=0,macErr=false;
  for(var i=0;i<specs.length;i++){
    var f=findSrc(specs[i]);
    if(!f){err('?No such filename');return}
    var useRel=f.rel&&(!f.src||!force&&!newer(f.src,f.rel));
    if(useRel){var rl=relOf(f.rel.e.node);if(!rl){err('?File is not a REL file - '+T.show(f.rel.e));return}mods.push({file:up(f.rel.e.name),rel:rl});continue}
    var c=compileOne(f.src,f.lang,{list:list,cref:sw.indexOf('/CREF')>=0});
    if(c.fatal){fatal+=c.fatal;if(f.lang!=='F')macErr=true}
    if(c.mod)mods.push(c.mod);
  }
  if(mode==='compile'){if(macErr)say(['','EXIT']);return} /* MACRO with errors stops there: EXIT (TOPS-20 6.1 under KLH10); FORTRAN-20 does not */
  if(fatal){say(['LINK:','?LNKSUP Loading suppressed','','EXIT']);return}
  P.typeLine('LINK:\tLoading');
  var img=link(mods);
  say(ugsLines(img));
  if(!img.ugs.length&&!linkRoom(img))return;
  if(img.start<0)P.typeLine('[LNKNSA\tNo start address]');
  T.fork(img);
  if(mode==='load')return;
  if(img.ugs.length||img.start<0){P.typeLine('%LNKDLT\tExecution deleted');return}
  if(mode==='debug'){P.typeLine('[LNKDEB\t'+(img.mods[img.start].rel.lang==='F'?'FORDDT':'DDT')+' execution]');startImage(img,'debug');return}
  P.typeLine('[LNKXCT\t'+img.name+' execution]');
  startImage(img,'exec');
}

/* ---------- FORTRA, MACRO and LINK run by themselves, at their own prompts ---------- */
var FTNQ=[' Command, one of the following:',' COMPILE   EXIT       HELP       RUN        TAKE','  or filespec of source file to implicitly begin COMPILE command',
  '  or switch to implicitly begin COMPILE command, one of the following:',' /ABORT                 /BINARY:                /CROSS-REFERENCE',' /DEBUG:                /DFLOATING              /ECHO-OPTION',
  ' /ERRORS                /EXPAND                 /EXTEND:',' /F66                   /F77                    /FLAG-NON-STANDARD:',' /GFLOATING             /INCLUDE                /LISTING:',
  ' /LNMAP                 /MACHINE-CODE           /NOABORT',' /NOBINARY              /NOCROSS-REFERENCE      /NODEBUG',' /NOERRORS              /NOEXPAND               /NOEXTEND',
  ' /NOF77                 /NOFLAG-NON-STANDARD    /NOINCLUDE',' /NOLISTING             /NOLNMAP                /NOMACHINE-CODE',' /NOOPTIMIZE            /NOOPTION               /NOSYNTAX',
  ' /NOWARNINGS:           /OPTIMIZE               /OPTION:',' /SYNTAX                /WARNINGS'];
function fortra(){
  (function loop(){
    P.ask('FORTRAN>',function(l){
      if(l===null||l===P.INT)return;
      var s=String(l).trim();if(!s)return loop();
      var w=up(s.split(/[\s\/]/)[0]),rest=s;
      if(/^EXIT$/.test(w)||w.length>1&&'EXIT'.indexOf(w)===0&&w!=='E')return;
      if(s==='?'){say(FTNQ);return loop()} /* the COMND JSYS's help for the first field (FORTRAN-20 V10 under TOPS-20 6.1 on KLH10) */
      if(w.length>1&&'HELP'.indexOf(w)===0){var h=T.hlp('fortra');say(h.length?h:['%FTNCMD Can\'t open help file;  I\'m sorry but I can\'t help you.']);return loop()} /* CMND20.MAC v10 .HELP, HLPERR */
      if(w==='COMPILE'||w.length>2&&'COMPILE'.indexOf(w)===0)rest=s.slice(w.length).trim();
      var m=rest.match(/^([^\/=+\s]+)(.*)$/);
      if(!m){P.typeLine('?FTNCMD Does not match switch or keyword, or file not found -- "'+up(rest)+'"');return loop()}
      var tail=m[2].trim();
      if(tail&&!/^\//.test(tail)&&!/^\+/.test(tail)){
        if(/^=/.test(tail)){P.typeLine('?FTNCMD "+", switch, or confirm required -- Does not match token -- "'+up(tail)+'"');return loop()}
        P.typeLine('?FTNCMD Does not match switch or keyword, or file not found -- "'+up(rest)+'"');return loop();
      }
      var specs=rest.replace(/\/[A-Z0-9:-]+/gi,'').split('+').map(function(x){return x.trim()}).filter(Boolean),ok=true;
      specs.forEach(function(sp){
        if(!ok)return;
        var r=T.find1(sp,{ext:'for'});if(!r.e&&T.parse(sp).ext===null)r=T.find1(sp+'.for');
        if(!r.e){P.typeLine('?FTNCMD Does not match switch or keyword, or file not found -- "'+up(rest)+'"');ok=false;return}
        compileOne(r,'F',{quiet:true,list:/\/LIST/i.test(rest)});
      });
      loop();
    },true);
  })();
}
function macro(){
  P.typeLine('');
  (function loop(){
    P.ask('*',function(l){
      if(l===null||l===P.INT)return;
      var s=String(l).trim();if(!s)return loop();
      if(/^\/H(ELP)?$/i.test(s)){say(T.helper('macro'));return loop()}
      var eq=s.indexOf('='),outs=eq<0?'':s.slice(0,eq),ins=eq<0?s:s.slice(eq+1);
      var src=ins.replace(/\/\w+/g,'').split(',')[0].trim(),o=outs.split(','),relName=o[0]?o[0].replace(/\/\w+/g,'').trim():'',lst=o[1]?o[1].replace(/\/\w+/g,'').trim():'';
      if(eq<0)relName=src;
      var r=T.find1(src,{ext:'mac'});if(!r.e&&T.parse(src).ext===null)r=T.find1(src+'.mac');
      if(!r.e){say(['','?MCRLRE(0) FILE WAS NOT FOUND '+up(src)+' ','']);return loop()}
      var so=srcOf(r.e.node),a=macroAssemble(so.lines);
      var L=a.nerr?a.listing.concat(['','?'+a.nerr+' ERROR'+(a.nerr>1?'S':'')+' DETECTED','']):['','NO ERRORS DETECTED',''];
      L=L.concat(['PROGRAM BREAK IS '+oct(a.size,6),'CPU TIME USED 00:00.0'+String(10+Math.min(89,a.size)).padStart(2,'0'),'','55P CORE USED','']);
      say(L);
      if(relName){var rel={v:1,lang:'M',src:so.lines,title:a.title,size:a.size,start:!!a.start,entries:a.entries,und:a.und};putBin(P.st.cwd,T.parse(relName).name,'rel',relBody(rel),1)}
      if(lst)T.writeNew(T.parse(lst).name+(/\/C/i.test(outs)?'.crf':'.lst'),a.listing);
      loop();
    },true);
  })();
}
function linker(){
  var mods=[],saveAs=null,exec=false;
  (function loop(){
    P.ask('*',function(l){
      if(l===null||l===P.INT)return;
      var s=String(l).trim();if(!s)return loop();
      if(/^\/H(ELP)?(:\w+)?$/i.test(s)){say(T.helper('link'));return loop()}
      var parts=s.split('='),outs=parts.length>1?parts[0]:'',ins=parts.length>1?parts.slice(1).join('='):parts[0],go=/\/GO\b/i.test(s);
      if(/\/EXECUTE/i.test(s))exec=true;
      var all=(outs?outs.split(','):[]).concat(ins.split(','));
      for(var i=0;i<all.length;i++){
        var x=all[i].trim();if(!x)continue;
        var nm=x.replace(/\/[\w:]+/g,'').trim(),isOut=/\/(SAVE|SSAVE|MAP|LOG)\b/i.test(x);
        if(!nm)continue;
        if(/\/SAVE\b/i.test(x)){saveAs=nm;continue}
        if(/\/MAP\b/i.test(x)){T.writeNew(T.parse(nm).name+'.map',['LINK map of '+up(nm)]);continue}
        if(isOut)continue;
        var r=T.find1(nm,{ext:'rel'}),rl=r.e&&relOf(r.e.node);
        if(/\?/.test(nm)){say(['%LNKCOF\tCannot open file DSK:'+up(nm)+'.REL','\tInvalid character "?" in file specification','[\tPlease retype the incorrect parts of the file specification]']);return loop()} /* *? (TOPS-20 6.1 under KLH10) */
        if(!rl){
          var any=T.parse(nm).ext===null&&T.find1(nm+'.*').e;
          say(['%LNKCOF\tCannot open file DSK:'+up(T.parse(nm).name)+'.'+up(T.parse(nm).ext||'REL'),'\t'+(any?'No such file type':'File not found'),'[\tPlease retype the incorrect parts of the file specification]']);
          return loop();
        }
        mods.push({file:up(r.e.name),rel:rl});
      }
      if(!go)return loop();
      var img=link(mods);
      say(ugsLines(img));
      if(img.start<0&&exec)P.typeLine('[LNKNSA\tNo start address]');
      T.fork(img);
      if(saveAs){saveImage(img,saveAs)}
      if(exec){if(img.ugs.length||img.start<0){P.typeLine('%LNKDLT\tExecution deleted');return}P.typeLine('[LNKXCT\t'+img.name+' execution]');startImage(img,'exec')}
    },true);
  })();
}
function saveImage(img,spec){ /* an .EXE that RUN starts again */
  var S=T.parse(spec,{ext:'exe'}),dir=S.dirs[0],body=['EXE1 '+JSON.stringify({mods:img.mods,start:img.start,name:img.name,ugs:img.ugs})];
  return putBin(dir,S.name,S.ext||'exe',body,4);
}
T.lang={
  compile:compileCmd,
  fortra:fortra,macro:macro,link:linker,
  start:function(img){if(img.cpuJob)img.cpuJob=null;startImage(img,'run')},
  cont:contImage,
  save:function(img,spec){var w=saveImage(img,spec);return w&&w.g},
  runExe:function(node){var o=relOf(node);if(!o)return false;var img={kind:'user',mods:o.mods,start:o.start,name:o.name,ugs:o.ugs||[]};startImage(img,'run');return true},
  /* for tests of the compilers apart from the terminal */
  _:{compileFortran:compileFortran,ftnCompile:ftnCompile,macroAssemble:macroAssemble,formatOut:formatOut,listOut:listOut,ldNum:ldNum,fE:fE,fF:fF,parseFormat:parseFormat}
};
});
