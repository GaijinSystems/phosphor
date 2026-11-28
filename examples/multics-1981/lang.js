/* PHOSPHOR-9 terminal: machine "multics-1981", the PL/I and FORTRAN compilers: pl1 and fortran read a source segment,
   report what is wrong with it as the compilers do, and, unless an error of severity 3 was found, make an object
   segment in the working directory, which runs when its name is typed. The languages are subsets: for PL/I,
   procedures (external and internal), declare (fixed, float, binary, decimal, character, varying, bit, arrays,
   initial, entry, file, builtin), assignment, call, if/then/else, do groups and loops, goto, return, stop,
   put list/edit/skip, get list, and the common builtin functions, with ioa_ for formatted output; for FORTRAN,
   the free-form source Multics takes, integer, real, double precision, logical, character, dimension, assignment,
   if (logical and block), do loops, goto, continue, print, write and read with format statements or *, stop, end,
   and the intrinsic functions. Numbers are kept as the machine keeps them: double precision (and PL/I's float binary
   above 27) with a 63-bit mantissa, worked on exactly (BigInt fractions) and cut as the DPS-8 cuts them, decimal floats
   to their digits, and printed from the exact value, eighteen digits for FORTRAN's double precision and as many as the
   precision gives for PL/I. A QUIT stops a program, and start goes on with it. Loaded the first time either
   compiler or a program they made runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The texts of the diagnostics (MSG and FMSG below) are those of pl1_error_messages_ and fort_message_table, from
   the Multics sources, which carry these notices:
     Copyright, (C) Honeywell Information Systems Inc., 1982
     Copyright, (C) Honeywell Limited, 1983
     Copyright (c) 1972 by Massachusetts Institute of Technology and Honeywell Information Systems, Inc.
   and were released by Bull HN with this permission:
     Permission to use, copy, modify, and distribute these programs and their documentation for any purpose and
     without fee is hereby granted, provided that this copyright notice and the above historical background appear
     in all copies and that both the copyright notice and historical background and this permission notice appear
     in supporting documentation, and that the names of MIT, HIS, BULL or BULL HN not be used in advertising or
     publicity pertaining to distribution of the programs without specific prior written permission.
       Copyright 1972 by the Massachusetts Institute of Technology and Honeywell Information Systems Inc.
       Copyright 2006 by Bull HN Information Systems Inc.
       Copyright 2006 by Bull SAS
       All Rights Reserved
   (The historical background is that of the MIT Multics Internet Server: Bull donated the Multics software
   materials to MIT as a contribution to computer science knowledge, and as evidence of the common contributions
   of MIT, Bell Laboratories, General Electric, Honeywell and Bull to the development of the system.)
   The layout of the diagnostics follows pl1_error_print.pl1; the output formats are those of programs compiled
   and run under MR12.8 on the DPS8M simulator. The code is new. */
Phosphor.setup(function(P){
'use strict';
var M=P.multics,S=M.S;
var pending=null; /* a program stopped by a QUIT, which start goes on with */
var R0=M.resume,D0=M.drop;
M.resume=function(){if(pending){var p=pending;pending=null;p();return true}return R0()};
M.drop=function(){pending=null;D0()};

/* ---------- the diagnostics, as the compilers word them ---------- */
var MSG={
  1:[3,'A syntax error has been found in this statement.  Processing of the statement has been terminated.'],
  2:[3,'Excess left parentheses have been found in this statement.  Processing of the statement has been terminated.'],
  3:[3,'A syntax error has been found in this declare statement.  Processing will continue with what appears to be the next declaration.'],
  4:[3,'Excess right parentheses have been found in this statement.'],
  7:[3,'An unrecognizable attribute has been found in the declaration of $.'],
  49:[3,'The right-hand-side of this apparent assignment statement is not an expression.'],
  54:[3,'The identifier $ appears as a label prefix on more than one statement in the same block.'],
  64:[2,'The undeclared identifier $ has been used as an entry but is not a builtin function known to this implementation.  It has been declared as an external entry constant.'],
  75:[1,'The undeclared identifier $ has been contextually declared as a file constant.  It will acquire default attributes.'],
  76:[2,'The identifier $ has been multiply declared.  References to it may not have been properly resolved.'],
  77:[1,'The undeclared identifier $ has been declared by implication.  It will acquire default attributes.'],
  87:[3,'$ has been invoked with the wrong number of arguments.'],
  96:[3,'A statement must begin with an identifier or semicolon, not a $.'],
  99:[2,'Text follows the logical end of the program.  Check for a premature end statement.'],
  101:[2,'The source program had insufficient end statements.  One has been supplied.'],
  121:[3,'The number of arguments used in a reference to the builtin function $ is not equal to the number of arguments required by that function.'],
  145:[3,'The left hand side of an assignment operator cannot be an expression or a label constant.'],
  150:[2,'This else clause has no if statement preceding it and has been ignored.  Check for a missing end statement.'],
  180:[4,'The first statement of a program must be a procedure statement.'],
  230:[3,'$ has been used in a context which requires a label value.'],
  254:[3,'A data list is required in this get or put statement.  Only the get data or put data statement can be written without a data list.'],
  255:[3,'The "edit" or "list" keywords of a get or put statement must be followed by a parenthesized data list.  $ was found in place of the left parenthesis.'],
  361:[2,'The last statement of the source program does not end in a semicolon.  One has been supplied.'],
  362:[3,'The source segment $ ends while in a string constant.  The string has been closed.'],
  401:[3,'An invalid occurrence of an else clause.'],
  407:[3,'The control variable of a do statement was not followed by an equal sign.  Iteration has been omitted.'],
  417:[2,'The identifier $ following the keyword "end" on an end statement could not be matched with a previous label on a do, begin, or procedure statement.'],
  431:[2,'The keyword "then" is missing from an if statement.'],
  445:[3,'The keyword "call" is not followed by an identifier in a call statement.']
};
var FMSG={
  1:[3,'This segment contains no FORTRAN statements, just comment lines.'],
  6:[3,'Syntax error in ^a statement. Text follows logical end of statement.'],
  8:[3,'The do loop ending with ^a has not been terminated.'],
  11:[3,'Syntax error. A right parenthesis is required in place of ^a.'],
  12:[3,'The label ^a has been referenced but not declared.'],
  32:[3,'This is not an assignment statement and ^a is not a known keyword.'],
  37:[3,'Syntax error. A format statement must have a statement label.'],
  70:[3,'The statement label ^a has been previously defined. This definition is ignored.'],
  102:[3,'Syntax error. Unexpected occurance of ^a.'],
  121:[3,'Exponent overflow while converting the floating point constant ^a.'],
  122:[3,'Exponent underflow while converting the floating point constant ^a.'],
  140:[3,'The end statement is missing.']
};
function wrap(text,w){ /* words, a blank between, as many to a line as go in w columns */
  var L=[],cur='';
  text.split(/\s+/).forEach(function(x){
    if(!x)return;
    if(!cur)cur=x;else if(cur.length+1+x.length<=w)cur+=' '+x;else{L.push(cur);cur=x}
  });
  if(cur)L.push(cur);
  return L;
}

/* ---------- exact numbers: a BigInt fraction, for the 63-bit mantissa of double precision and for long decimals ---------- */
var Z0=BigInt(0),Z1=BigInt(1),Z2=BigInt(2),Z10=BigInt(10);
function zgcd(a,b){if(a<Z0)a=-a;if(b<Z0)b=-b;while(b){var t=a%b;a=b;b=t}return a}
function Q(n,d){
  if(d===undefined)d=Z1;
  if(d<Z0){n=-n;d=-d}
  if(d!==Z1){var g=zgcd(n,d);if(g>Z1){n/=g;d/=g}}
  return {n:n,d:d};
}
function qnum(x){ /* a JavaScript number, exactly */
  if(!x||!isFinite(x))return Q(Z0);
  var e=0;while(!Number.isInteger(x)&&e<1100){x*=2;e++}
  return Q(BigInt(x),Z2**BigInt(e));
}
function qstr(s){ /* a decimal literal, exactly: 1.5, .25e-3, 2.0d0 */
  var m=String(s).trim().match(/^([-+]?)(\d*)\.?(\d*)(?:[eEdDqQ]([-+]?\d+))?/);
  if(!m||!(m[2]+m[3]))return Q(Z0);
  var n=BigInt((m[2]+m[3])||'0'),e=(m[4]?+m[4]:0)-m[3].length;
  if(m[1]==='-')n=-n;
  if(!n)return Q(Z0);
  /* far beyond the range of any of the machine's numbers (decimal floats reach 1e127, binary 2**127): a value just
     past it either way, which the callers find too large or too small as they find any other */
  var mag=zlen(n,10)+e,sg=n<Z0?-Z1:Z1;
  if(mag>400)return Q(sg*Z10**BigInt(401));
  if(mag<-400)return Q(sg,Z10**BigInt(401));
  return e>=0?Q(n*Z10**BigInt(e)):Q(n,Z10**BigInt(-e));
}
function qadd(a,b){return Q(a.n*b.d+b.n*a.d,a.d*b.d)}
function qsub(a,b){return Q(a.n*b.d-b.n*a.d,a.d*b.d)}
function qmul(a,b){return Q(a.n*b.n,a.d*b.d)}
function qdiv(a,b){return Q(a.n*b.d,a.d*b.n)}
function qneg(a){return {n:-a.n,d:a.d}}
function qsign(a){return a.n>Z0?1:a.n<Z0?-1:0}
function qcmp(a,b){return qsign(qsub(a,b))}
function zlen(z,base){return (z<Z0?-z:z).toString(base).length}
/* to p significant digits in base 2 or 10: cut toward zero, or rounded to the nearest (a half going away from zero) */
function qprec(x,p,base,round){
  if(!x.n)return x;
  var B=BigInt(base),a=x.n<Z0?-x.n:x.n,d=x.d,s=p-(zlen(a,base)-zlen(d,base)),q,r,den;
  for(var k=0;k<3;k++){
    var num=s>=0?a*B**BigInt(s):a;den=s>=0?d:d*B**BigInt(-s);
    q=num/den;r=num%den;
    if(q>=B**BigInt(p)){s--;continue}
    if(q<B**BigInt(p-1)){s++;continue}
    break;
  }
  if(round&&Z2*r>=den)q+=Z1;
  if(x.n<Z0)q=-q;
  return s>=0?Q(q,B**BigInt(s)):Q(q*B**BigInt(-s));
}
function qbits(x,p,round){return qprec(x,p,2,round)}
function qtrunc(x){return x.n/x.d} /* toward zero, as a BigInt */
/* the digits: k of them, rounded, and the exponent e with the value .ddd x 10^e */
function qdigits(x,k){
  if(!x.n)return {neg:false,s:'0'.repeat(k),e:0};
  var a=x.n<Z0?-x.n:x.n,d=x.d,s=k-(zlen(a,10)-zlen(d,10)),q,r,den,K=Z10**BigInt(k);
  for(var i=0;i<3;i++){
    var num=s>=0?a*Z10**BigInt(s):a;den=s>=0?d:d*Z10**BigInt(-s);
    q=num/den;r=num%den;
    if(q>=K){s--;continue}
    if(q<K/Z10){s++;continue}
    break;
  }
  if(Z2*r>=den)q+=Z1;
  var e=k-s;if(q>=K){q/=Z10;e++}
  return {neg:x.n<Z0,s:q.toString(),e:e};
}
/* fixed point with d places after the point, rounded: the digits as a string, sign apart */
function qfixed(x,d){
  var a=x.n<Z0?-x.n:x.n,sc=Z10**BigInt(d),num=a*sc,q=num/x.d,r=num%x.d;
  if(Z2*r>=x.d)q+=Z1;
  var s=q.toString().padStart(d+1,'0');
  return {neg:x.n<Z0&&q>Z0,i:s.slice(0,s.length-d),f:s.slice(s.length-d)};
}
function qval(x){var g=qdigits(x,20);return parseFloat((g.neg?'-':'')+'0.'+g.s+'e'+g.e)}

/* the mathematical functions to 120 bits, in fixed point (FX = 2^120), for the double-precision library */
var FB=BigInt(120),FX=Z1<<FB;
function fx(q){return (q.n<<FB)/q.d}
function fq(f){return Q(f,FX)}
function fmul(a,b){return (a*b)>>FB}
function fdiv(a,b){return (a<<FB)/b}
function fatanInv(k){ /* atan(1/k) */
  var K=BigInt(k),t=FX/K,s=t,n=Z1,k2=K*K,sg=-1;
  for(;;){t/=k2;var term=t/(Z2*n+Z1);if(!term)break;s+=sg<0?-term:term;sg=-sg;n++}
  return s;
}
var FPI=null,FLN2=null;
function fpi(){if(FPI===null)FPI=BigInt(16)*fatanInv(5)-BigInt(4)*fatanInv(239);return FPI}
function fatanh(y){var y2=fmul(y,y),t=y,s=y,n=Z1;for(;;){t=fmul(t,y2);var term=t/(Z2*n+Z1);if(!term)break;s+=term;n++}return s}
function fln2(){if(FLN2===null)FLN2=Z2*fatanh(FX/BigInt(3));return FLN2}
function isqrt(n){if(n<Z2)return n;var x=BigInt(1)<<BigInt(Math.ceil(zlen(n,2)/2)),y;for(;;){y=(x+n/x)>>Z1;if(y>=x)return x;x=y}}
var QLN10=null;function qln10(){return QLN10||(QLN10=QM.log(qstr('10')))} /* ln 10, worked out the first time it is wanted */
var QM={
  sqrt:function(q){return Q(isqrt((q.n<<(Z2*FB))/q.d),FX)},
  exp:function(q){
    var x=fx(q),l=fln2(),k=(x+(x<Z0?-l/Z2:l/Z2))/l,r=x-k*l,t=FX,s=FX,n=Z1;
    for(;;){t=fmul(t,r)/n;if(!t)break;s+=t;n++}
    return k>=Z0?Q(s<<k,FX):Q(s,FX<<(-k));
  },
  log:function(q){
    var e=zlen(q.n,2)-zlen(q.d,2),m=e>=0?Q(q.n,q.d<<BigInt(e)):Q(q.n<<BigInt(-e),q.d),f=fx(m); /* m near 1 */
    return fq(Z2*fatanh(fdiv(f-FX,f+FX))+BigInt(e)*fln2());
  },
  sin:function(q){return trig(q,0)},cos:function(q){return trig(q,1)},
  tan:function(q){var s=fx(trig(q,0)),c=fx(trig(q,1));return fq(fdiv(s,c))},
  atan:function(q){
    var x=fx(q),neg=x<Z0;if(neg)x=-x;
    var inv=x>FX;if(inv)x=fdiv(FX,x);
    for(var h=0;h<2;h++)x=fdiv(x,FX+isqrt((FX*FX+x*x)));
    var x2=fmul(x,x),t=x,s=x,n=Z1,sg=-1;
    for(;;){t=fmul(t,x2);var term=t/(Z2*n+Z1);if(!term)break;s+=sg<0?-term:term;sg=-sg;n++}
    s*=BigInt(4);if(inv)s=fpi()/Z2-s;
    return fq(neg?-s:s);
  }
};
function trig(q,cos){
  var x=fx(q),h=fpi()/Z2,k=(x+(x<Z0?-h/Z2:h/Z2))/h,r=x-k*h,j=Number(((k%BigInt(4))+BigInt(4))%BigInt(4))+cos;
  var r2=fmul(r,r),s,t,n;
  if(j%2===0){t=r;s=r;n=Z1;for(;;){t=-fmul(t,r2)/((Z2*n)*(Z2*n+Z1));if(!t)break;s+=t;n++}}
  else{t=FX;s=FX;n=Z1;for(;;){t=-fmul(t,r2)/((Z2*n-Z1)*(Z2*n));if(!t)break;s+=t;n++}}
  return fq(j%4>=2?-s:s);
}

/* double_exponential_, step for step as MR12.8's library computes it on the DPS-8 (bound_library_wired_'s ALM: y = x
   log2 e, its integer part split off, 2**fraction from the rational (q+p)/(q-p), the exponent added back), the
   EAQ's 72-bit mantissa cut, aligned and normalized as the processor does, and stores rounded by dfstr. MR12.8:
   dexp (1.0d0) is .2718281828459045235D+01 (octal 004533741242612127322514), one bit under e cut to 63 bits */
var DX=(function(){
  var B=BigInt,T71=Z1<<BigInt(71),T70=Z1<<BigInt(70),T64=Z1<<BigInt(64),T63=Z1<<BigInt(63),K8=BigInt(8);
  function norm(r){if(r.M===Z0){r.E=-128;return r}while(r.M>=Z0?r.M<T70:r.M>=-T70){r.M<<=Z1;r.E--}return r}
  function align(M,sh){if(!sh)return M;var r=M>>B(sh);return sh>71&&r===-Z1?Z0:r}
  function add(r,M2,E2,nm){ /* ufa, dufa: the smaller exponent's mantissa shifted right, the sum, an overflow shifted back */
    var M1=r.M,E3;
    if(r.E===E2)E3=E2;else if(r.E<E2){M1=align(M1,E2-r.E);E3=E2}else{M2=align(M2,r.E-E2);E3=r.E}
    var S=M1+M2;if(S>=T71||S<-T71){S>>=Z1;E3++}
    r.M=S;r.E=S===Z0?-128:E3;return nm?norm(r):r;
  }
  function dfmp(r,y){ /* the 72-bit mantissa times the 64-bit one, cut */
    if(r.M===Z0||y.m===Z0){r.M=Z0;r.E=-128;return r}
    var E3=r.E+y.e,M3=(r.M*y.m)>>BigInt(63);
    if(r.M===-T71&&y.m===-T63){M3>>=Z1;E3++}
    r.M=M3;r.E=E3;return norm(r);
  }
  function dfstr(r){ /* stored rounded: 64 bits of mantissa */
    if(r.M===Z0)return {m:Z0,e:-128};
    var S=(r.M+BigInt(127)+(r.M>=Z0?Z1:Z0))&~BigInt(255),E=r.E;
    if(S>=T71){S>>=Z1;E++}
    var t=norm({M:S,E:E});return {m:t.M>>K8,e:t.E};
  }
  function dfad(r,y,sub){var M2=y.m<<K8,E2=y.e;if(sub&&M2!==Z0){if(M2===-T71){M2>>=Z1;E2++}else M2=-M2}return add(r,M2,E2,true)}
  function dfdv(r,y){
    var m1=r.M,e1=r.E,m2=y.m<<K8,e2=y.e,sg=1;
    if(m1===Z0){r.E=-128;return r}
    if(m1<Z0){if(m1===-T71){m1=T70;e1++}else m1=-m1;sg=-sg}
    if(m2<Z0){if(m2===-T71){m2=T70;e2++}else m2=-m2;sg=-sg}
    while(m1>=m2){m1>>=Z1;e1++}
    var M3=((m1<<BigInt(55))/(m2>>K8))<<K8;
    r.M=sg<0?-M3:M3;r.E=r.M===Z0?-128:e1-e2;return r;
  }
  function dbl(q){ /* a value as the nearest double: 64-bit mantissa and exponent */
    if(!q.n)return {m:Z0,e:-128};
    var n=q.n<Z0?-q.n:q.n,d=q.d,e=0;
    while(n>=d){d*=Z2;e++}while(Z2*n<d){n*=Z2;e--}
    var m=(n*T63)/d;if(Z2*((n*T63)%d)>=d)m++;
    if(m>=T63){m>>=Z1;e++}
    return {m:q.n<Z0?-m:m,e:e};
  }
  var P0=dbl(qstr('2.0803843466946630014d6')),P1=dbl(qstr('3.0286971697440362990d4')),P2=dbl(qstr('6.0614853300610808416d1')),
    Q0=dbl(qstr('6.0027203602388325282d6')),Q1=dbl(qstr('3.2772515180829144230d5')),Q2=dbl(qstr('1.7492876890930764038d3')),
    L2E=BigInt('0o270524354512701376056737'),LB=qstr('-8.94159862922329449148d1'),UB=qstr('8.80296919311130543d1');
  function part(r){ /* part_exp2: 2**z for -0.5 <= z < 0.5 */
    add(r,Z0,-128,true);
    if(r.M===Z0)return {M:T70,E:1};
    var z=dfstr(r);dfmp(r,z);var zz=dfstr(r);
    dfmp(r,P2);dfad(r,P1);dfmp(r,zz);dfad(r,P0);dfmp(r,z);var p=dfstr(r);
    r={M:zz.m<<K8,E:zz.e};dfad(r,Q2);dfmp(r,zz);dfad(r,Q1);dfmp(r,zz);dfad(r,Q0);
    dfad(r,p,true);var qp=dfstr(r);dfad(r,p);dfad(r,p);return dfdv(r,qp);
  }
  return function(q){ /* e**q, or null out of range (the caller's own handling) */
    if(qcmp(q,LB)<=0)return Q(Z0);
    if(qcmp(q,UB)>=0)return null;
    var r={M:L2E,E:1};dfmp(r,dbl(q));
    add(r,T70,1,true); /* fad =1.0,du: y+1 */
    add(r,Z0,7,false); /* ufa =7b25,du: the integer part in the top eight bits */
    var iy=Number(r.M>>BigInt(64));
    r.M=(r.M&(T64-Z1))-T64;r.E=7; /* ora =o776000,du: ry = y - floor(y+1) */
    add(r,Z0,-128,true);
    var half=r.E>=0?(r.M<<B(r.E))< -T70:r.M< -(T70<<B(-r.E));
    if(!half)r=part(r);
    else{add(r,T70,1,true);r=part(r);r.M=(r.M*(Z1<<BigInt(26)))>>BigInt(27);norm(r)} /* ry+1, then fmp =0.5,du */
    r.E+=iy;
    var m=r.M>>K8;
    return r.E>=63?Q(m*(Z2**BigInt(r.E-63))):Q(m,Z2**BigInt(63-r.E));
  };
})();

/* ---------- output: a line that grows until a newline ends it ---------- */
function Stream(){
  var line='';
  return {
    put:function(s){
      var parts=String(s).split('\n');
      for(var i=0;i<parts.length-1;i++){fold(line+parts[i]);line=''}
      line+=parts[parts.length-1];
    },
    trim:function(){line=line.replace(/ +$/,'')},
    col:function(){return line.length},
    flush:function(){if(line){fold(line);line=''}}
  };
  function fold(l){ /* the terminal's line is 79 columns: a longer one goes on in the next after \c (as tty_ folds it) */
    if(l.length<=79){M.out(l);return}
    M.out(l.slice(0,79).replace(/ +$/,''));
    for(var i=79;i<l.length;i+=77)M.out('\\c'+l.slice(i,i+77));
  }
}
function RunErr(name,extra){this.name=name;this.extra=extra}
/* the largest a variable can be: a segment, 262144 words (pl1_error_messages_ 357: "The variable $ exceeds the maximum
   size of 262144 words"), so 1048576 characters; a program that asks for more at run time gets the storage condition */
var MAXW=262144,MAXC=MAXW*4;
function room(n,max){if(!(n<=max))throw new RunErr('storage');return n}
/* a result past the largest the processor holds (2**127 less a bit): the exponent overflow fault, taken in the
   library operator named, if any (MR12.8: dexp (100.0d0) in double_exponential_, a float bin (27) exp in exponential_,
   a real to an integer power in single_power_integer_) */
function ovf(v,op){if(!isFinite(v)||Math.abs(v)>=1.7014118346046923e38){var e=new RunErr('overflow');e.op=op;throw e}return v}

/* ---------- the object segments ---------- */
function objectFor(srcN,srcName,lang,prog){
  var name=srcName.replace(/\.(pl1|fortran)$/,''),abs=M.join(P.st.cwd,name),n=M.node(abs),ok;
  ok=M.write(abs,[]);
  if(ok!==true){M.err(lang+': '+ok+' '+M.mp(abs));return}
  n=M.node(abs);
  n.bin=true;n.recs=1;n.obj={lang:lang,src:P.text(srcN).slice(),name:name};
  n.acl=[['re',S.person+'.'+S.project+'.*'],['re','*.SysDaemon.*']];
  M.changed();
}
M.runObject=function(n,args,typed){ /* a program that pl1 or fortran made: it runs until it ends, an error, or a QUIT */
  var o=n.obj,prog;
  try{prog=o.lang==='pl1'?pl1Compile(o.src,o.name).prog:ftCompile(o.src,o.name).prog}catch(e){prog=null}
  if(!prog){M.err('Error:  Bad object segment. '+M.mp(P.pathOf(n)));return}
  var where=M.mp(P.pathOf(n))+(o.lang==='pl1'?'':'$main_'),st=Stream(); /* a FORTRAN program's entry is main_ (MR12.8: de$main_|61) */
  var gen=o.lang==='pl1'?pl1Run(prog,st,where,args):ftRun(prog,st,where);
  drive(gen,st,where);
};
function drive(gen,st,where,input){ /* input: the line a get list or read is given, going on after it */
  var level=S.level;
  if(input===undefined)input=null;
  /* The program runs in time slices, each a step of its own queued inside the one before, so that the command line's
     step lasts until the program ends: its output and errors come before the ready message, as on Multics, where
     the command processor types that only once the program has returned. Between slices the terminal is let go, for
     BREAK; the slices are queued to run even after one (always), so that a QUIT leaves the program waiting for start. */
  P.queue(function slice(){
    if(S.level!==level||S.quit){pending=function(){drive(gen,st,where)};return} /* a QUIT: the program waits at the new level */
    try{
      var t=Date.now();
      for(;;){
        var r=gen.next(input);input=null;
        if(r.done){st.flush();return}
        if(r.value&&r.value.read){ /* get list, read: a line from the terminal */
          st.flush();
          P.ask(r.value.prompt||'',function(l){
            if(l===P.INT||l===null){M.quitHere(l===P.INT?l:null);if(l===P.INT){pending=function(){drive(gen,st,where,'')}}return}
            drive(gen,st,where,String(l));
          },true);
          return;
        }
        if(Date.now()-t>40)break;
      }
      st.flush();
      P.queue(function(){return P.sleep(0)},true);
      P.queue(slice,true);
    }catch(e){
      st.flush();
      /* anything else the program runs into (a string or array past what the browser can make) ends it as the
         storage or error condition would, so that the command level comes back */
      if(!(e instanceof RunErr)){console.error(e);e=new RunErr(e instanceof RangeError?'storage':'error')}
      S.level++;
      M.err('');
      M.err('Error:  '+(e.name==='overflow'?'Exponent overflow by ':e.name==='zerodivide'?'Attempt to divide by zero at ':e.name+' condition by ')+where+ /* MR12.8's words for the zerodivide fault */(e.line?'|'+((e.line*7+13)&0o777).toString(8)+' (line '+e.line+')':''));
      if(e.op)M.err('(while in operator '+e.op+')');
      if(e.extra)e.extra.forEach(function(x){M.err(x)});
      M.err('system handler for error returns to command level');
    }
  });
}

/* =================================================================================================================
   PL/I
   ================================================================================================================= */
var BUILTINS={abs:1,mod:2,max:-2,min:-2,sqrt:1,sin:1,cos:1,tan:1,atan:-1,exp:1,log:1,log10:1,floor:1,ceil:1,trunc:1,round:2,fixed:-1,float:-1,
  length:1,substr:-2,index:2,verify:2,search:2,ltrim:-1,rtrim:-1,copy:2,reverse:1,translate:-2,char:-1,character:-1,bit:-1,divide:-3,
  sign:1,hbound:2,lbound:2,dim:2,date:0,time:0,null:0,binary:-1,bin:-1,decimal:-1,dec:-1,unspec:1,string:1,collate:0,high:1,low:1,before:2,after:2,
  min0:-2,maxlength:1,rank:1,byte:1,addr:1,clock:0,vclock:0};
function plLex(src,name,diag){ /* tokens with the line each is on */
  var T=[],i=0,line=1,s=src;
  while(i<s.length){
    var c=s.charAt(i);
    if(c==='\n'){line++;i++;continue}
    if(/\s/.test(c)){i++;continue}
    if(c==='/'&&s.charAt(i+1)==='*'){var e=s.indexOf('*/',i+2);if(e<0)e=s.length;for(var k=i;k<e;k++)if(s.charAt(k)==='\n')line++;i=e+2;continue}
    if(c==='"'){
      var v='',j=i+1,ln=line;
      for(;;){
        if(j>=s.length){diag(362,ln,name);break}
        var d=s.charAt(j);
        if(d==='"'){if(s.charAt(j+1)==='"'){v+='"';j+=2;continue}j++;break}
        if(d==='\n')line++;
        v+=d;j++;
      }
      if(/^b[1-4]?$/i.test(s.slice(j).match(/^[bB][1-4]?(?![A-Za-z0-9_$])/)?s.slice(j).match(/^[bB][1-4]?/)[0]:'x')){j+=s.slice(j).match(/^[bB][1-4]?/)[0].length;T.push({t:'bit',v:v.replace(/[^01]/g,''),line:ln});i=j;continue}
      T.push({t:'str',v:v,line:ln});i=j;continue;
    }
    var m;
    if((m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?([bB](?![A-Za-z0-9_$]))?/))){
      var txt=m[0],isFloat=!!m[2]||txt.indexOf('.')>=0;
      T.push({t:'num',v:parseFloat(m[1]+(m[2]||'')),fl:!!m[2],dot:txt.indexOf('.')>=0,line:line,s:txt});i+=txt.length;continue;
    }
    if((m=s.slice(i).match(/^[A-Za-z][A-Za-z0-9_$]*/))){T.push({t:'id',v:m[0],line:line});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^(\*\*|\|\||\^=|\^<|\^>|<=|>=|->|[-+*\/=<>&|^(),;:.%])/))){T.push({t:'op',v:m[0],line:line});i+=m[0].length;continue}
    T.push({t:'bad',v:c,line:line});i++;
  }
  return T;
}
function pl1Compile(lines,name){
  var src=lines.join('\n'),D=[],seen={};
  function diag(num,line,tok,stmt){D.push({n:num,line:line,tok:tok,stmt:stmt})}
  var T=plLex(src,name+'.pl1',function(n,l,t){diag(n,l,t?'"'+t+'"':null)});
  /* statements: the tokens up to each semicolon */
  var ST=[],cur=[];
  T.forEach(function(t){if(t.t==='op'&&t.v===';'){ST.push(cur);cur=[]}else cur.push(t)});
  if(cur.length){diag(361,cur[0].line,null);ST.push(cur)}
  function srcOf(st){ /* the statement as written, for SOURCE: */
    if(!st||!st.length)return '';
    var L=lines[st[0].line-1]||'';
    return L.replace(/^\s+/,'');
  }
  var pos=0,prog=null,decl={},scopes=[],procs={};
  function err(n,st,tok){diag(n,st&&st.length?st[0].line:0,tok,st)}
  /* ---------- expressions ---------- */
  function Parser(toks,st){
    var p=0;
    function peek(v){var t=toks[p];return t&&t.t==='op'&&t.v===v}
    function next(){return toks[p++]}
    function expect(v){if(peek(v)){p++;return true}throw 'syntax'}
    function prim(){
      var t=next();
      if(!t)throw 'syntax';
      if(t.t==='num')return {k:'num',v:t.v,fl:t.fl,dot:t.dot,s:t.s};
      if(t.t==='str')return {k:'str',v:t.v};
      if(t.t==='bit')return {k:'bit',v:t.v};
      if(t.t==='op'&&t.v==='('){var e=expr();expect(')');return e}
      if(t.t==='op'&&(t.v==='-'||t.v==='+'||t.v==='^')){var a=pow();return {k:'un',op:t.v,a:a}}
      if(t.t==='id'){
        var r={k:'ref',name:t.v.toLowerCase(),args:null,line:t.line,tok:t.v};
        if(peek('(')){p++;r.args=[];if(!peek(')')){do{r.args.push(expr())}while(peek(',')&&++p)}expect(')')}
        return r;
      }
      throw 'syntax';
    }
    function pow(){var a=prim();if(peek('**')){p++;var b=unary();return {k:'bin',op:'**',a:a,b:b}}return a}
    function unary(){if(peek('-')||peek('+')||peek('^')){var o=next().v;return {k:'un',op:o,a:unary()}}return pow()}
    function mul(){var a=unary();while(peek('*')||peek('/')){var o=next().v;a={k:'bin',op:o,a:a,b:unary()}}return a}
    function add(){var a=mul();while(peek('+')||peek('-')){var o=next().v;a={k:'bin',op:o,a:a,b:mul()}}return a}
    function cat(){var a=add();while(peek('||')){p++;a={k:'bin',op:'||',a:a,b:add()}}return a}
    function cmp(){var a=cat();while(peek('=')||peek('^=')||peek('<')||peek('>')||peek('<=')||peek('>=')||peek('^<')||peek('^>')){var o=next().v;a={k:'bin',op:o,a:a,b:cat()}}return a}
    function and(){var a=cmp();while(peek('&')){p++;a={k:'bin',op:'&',a:a,b:cmp()}}return a}
    function expr(){var a=and();while(peek('|')){p++;a={k:'bin',op:'|',a:a,b:and()}}return a}
    return {expr:expr,peek:peek,next:next,expect:expect,at:function(){return p},set:function(x){p=x},end:function(){return p>=toks.length},prim:prim};
  }
  /* ---------- statements ---------- */
  function kw(st,i){var t=st[i];return t&&t.t==='id'?t.v.toLowerCase():null}
  function isAssign(st,j){ /* an identifier, maybe subscripted, then = at the top level */
    if(!st[j]||st[j].t!=='id')return false;
    var n1=st[j+1];if(!n1||n1.t!=='op'||!/^(=|\(|,|->|\.)$/.test(n1.v))return false; /* do i = ...: a keyword, then a name */
    var d=0;
    for(var i=j+1;i<st.length;i++){var t=st[i];if(t.t!=='op')continue;if(t.v==='(')d++;else if(t.v===')')d--;else if(d===0)return t.v==='='||t.v===','&&!(kw(st,j)==='dcl'||kw(st,j)==='declare');}
    return false;
  }
  var blocks=[]; /* do, begin and procedure being built */
  function parseDcl(st,i){ /* dcl a fixed bin, (b, c) char (8) varying init ("x"), ... */
    var p=Parser(st,st);p.set(i);
    function attrs(){
      var a={type:null,base:null,prec:null,len:null,varying:false,dims:null,init:null,entry:false,file:false,builtin:false,ext:false,label:false,ptr:false,bad:null};
      while(!p.end()&&!p.peek(',')&&!p.peek(')')){
        var t=p.next();
        if(t.t==='op'&&t.v==='('){ /* dimensions */
          var dims=[];do{var lo=p.expr();if(p.peek(':')){p.next();dims.push([lo,p.expr()])}else dims.push([{k:'num',v:1},lo])}while(p.peek(',')&&p.next());
          p.expect(')');a.dims=dims;continue;
        }
        if(t.t!=='id'){throw 'dcl'}
        var w=t.v.toLowerCase();
        if(w==='fixed'||w==='float'){a.type=w}
        else if(w==='bin'||w==='binary'||w==='dec'||w==='decimal'){a.base=w.slice(0,3);if(!a.type)a.type='fixed'}
        else if(w==='real'||w==='aligned'||w==='unaligned'||w==='unal'||w==='automatic'||w==='auto'||w==='static'||w==='internal'||w==='int'||w==='signed'||w==='unsigned'||w==='constant'||w==='parameter'||w==='parm'){}
        else if(w==='external'||w==='ext')a.ext=true;
        else if(w==='char'||w==='character'||w==='bit'){a.type=w==='bit'?'bit':'char';a.len=1;if(p.peek('(')){p.next();if(p.peek('*')){p.next();a.len=-1}else a.len=p.expr();p.expect(')')}}
        else if(w==='varying'||w==='var')a.varying=true;
        else if(w==='init'||w==='initial'){p.expect('(');a.init=[];do{var rep=null;if(p.peek('(')){var at=p.at();p.next();rep=p.expr();p.expect(')');if(p.peek(',')||p.peek(')')){p.set(at);rep=null}}a.init.push({rep:rep,e:p.expr()})}while(p.peek(',')&&p.next());p.expect(')')}
        else if(w==='entry'){a.entry=true;if(p.peek('(')){var d=0;do{var x=p.next();if(x.t==='op'&&x.v==='(')d++;if(x.t==='op'&&x.v===')')d--}while(d>0&&!p.end())}}
        else if(w==='options'||w==='returns'){p.expect('(');var dd=1;while(dd>0&&!p.end()){var y=p.next();if(y.t==='op'&&y.v==='(')dd++;if(y.t==='op'&&y.v===')')dd--}}
        else if(w==='file'||w==='stream'||w==='print'||w==='output'||w==='input')a.file=true;
        else if(w==='builtin')a.builtin=true;
        else if(w==='label')a.label=true;
        else if(w==='pointer'||w==='ptr'||w==='offset')a.ptr=true;
        else if(w==='condition'||w==='cond'||w==='area'||w==='based'||w==='like'||w==='defined'||w==='def'||w==='controlled'||w==='ctl'){a.other=true;if(p.peek('(')){p.next();var e3=1;while(e3>0&&!p.end()){var z=p.next();if(z.t==='op'&&z.v==='(')e3++;if(z.t==='op'&&z.v===')')e3--}}else if(w==='like'||w==='defined'||w==='def')p.next()}
        else{a.bad=a.bad||w;}
        if(p.peek('(')&&(a.type==='fixed'||a.type==='float')&&a.prec===null){p.next();a.prec=p.expr();if(p.peek(',')){p.next();a.scale=p.expr()}p.expect(')')}
      }
      return a;
    }
    function one(){
      var names=[];
      if(p.peek('(')){p.next();do{var t=p.next();if(!t||t.t!=='id')throw 'dcl';names.push(t.v.toLowerCase())}while(p.peek(',')&&p.next());p.expect(')')}
      else{var t2=p.next();if(!t2||t2.t!=='id')throw 'dcl';names.push(t2.v.toLowerCase())}
      /* a level number: structures are not here */
      var a=attrs();
      names.forEach(function(n){
        if(a.bad){err(7,st,'"'+n+'"')}
        var sc=scopes[scopes.length-1];
        if(P.has(sc.decl,n))err(76,st,'"'+n+'"');
        sc.decl[n]=Object.assign({},a,{name:n});
      });
    }
    try{
      do{one()}while(p.peek(',')&&p.next());
      if(!p.end())throw 'dcl';
    }catch(e){if(e==='dcl'||e==='syntax')err(3,st,null);else throw e}
  }
  function parseStmt(){ /* one statement and what it takes with it: a then, a do group; null at the end */
    if(pos>=ST.length)return null;
    var st=ST[pos++],labels=[],i=0;
    while(st[i]&&st[i].t==='id'&&st[i+1]&&st[i+1].t==='op'&&st[i+1].v===':'){labels.push(st[i].v.toLowerCase());i+=2}
    var node=stmt(st,i,labels);
    if(node)node.labels=labels,node.line=st.length?st[0].line:0,node.src=srcOf(st),node.st=st;
    return node;
  }
  function stmt(st,i,labels){
    if(i>=st.length)return {k:'null'};
    var w=kw(st,i);
    if(!w){var t=st[i];err(96,st,t.t==='str'?'"'+t.v+'"':t.v);return {k:'null'}}
    if(isAssign(st,i)&&!(w==='if'&&false))return assign(st,i);
    var p=Parser(st,st);p.set(i+1);
    switch(w){
      case 'dcl':case 'declare':parseDcl(st,i+1);return {k:'null',dcl:true};
      case 'proc':case 'procedure':{
        if(!labels.length){err(1,st);return {k:'null'}}
        var params=[];
        if(p.peek('(')){p.next();if(!p.peek(')'))do{params.push(p.next().v.toLowerCase())}while(p.peek(',')&&p.next());p.expect(')')}
        var pr={k:'proc',name:labels[0],params:params,body:[],decl:{},procs:{},labels:{},labs:labels};
        if(scopes.length)scopes[scopes.length-1].procs[labels[0]]=pr;
        scopes.push(pr);
        block(pr.body,pr);
        scopes.pop();
        return pr;
      }
      case 'begin':{var b={k:'do',body:[],labs:labels};block(b.body,b);return b}
      case 'do':return doStmt(st,p,labels);
      case 'end':{
        var lab=st[i+1];
        if(lab&&lab.t==='id'){var L=lab.v.toLowerCase();if(!blocks.some(function(x){return x.labs&&x.labs.indexOf(L)>=0}))err(417,st,'"'+lab.v+'"')}
        return {k:'end'};
      }
      case 'if':{
        var thenAt=-1,d=0;
        for(var j=i+1;j<st.length;j++){var x=st[j];if(x.t==='op'&&x.v==='(')d++;if(x.t==='op'&&x.v===')')d--;if(d===0&&x.t==='id'&&x.v.toLowerCase()==='then'){thenAt=j;break}}
        if(thenAt<0){err(431,st);return {k:'null'}}
        var cp=Parser(st.slice(i+1,thenAt),st),c;
        try{c=cp.expr();if(!cp.end())throw 'syntax'}catch(e){if(e!=='syntax')throw e;err(1,st);return {k:'null'}}
        var inner=st.slice(thenAt+1),then;
        if(inner.length){then=stmt(inner,0,[])}else{then=parseStmt()}
        if(then&&then.line===undefined){then.line=st[0].line;then.src=srcOf(st);then.labels=[]}
        var node={k:'if',c:c,then:then,els:null};
        /* else: the next statement */
        if(pos<ST.length&&kw(ST[pos],0)==='else'){
          var es=ST[pos++],rest=es.slice(1);
          var el;
          if(rest.length)el=stmt(rest,0,[]);else el=parseStmt();
          if(el&&el.line===undefined){el.line=es[0].line;el.src=srcOf(es);el.labels=[]}
          node.els=el;
        }
        return node;
      }
      case 'else':err(150,st);return {k:'null'};
      case 'call':{
        var t=st[i+1];
        if(!t||t.t!=='id'){err(445,st);return {k:'null'}}
        try{var r=p.prim();if(!p.end())throw 'syntax';return {k:'call',ref:r}}catch(e){if(e!=='syntax')throw e;err(1,st);return {k:'null'}}
      }
      case 'goto':case 'go':{
        var q=i+1;if(w==='go'&&kw(st,q)==='to')q++;
        var lt=st[q];
        if(!lt||lt.t!=='id'){err(1,st);return {k:'null'}}
        return {k:'goto',label:lt.v.toLowerCase(),tok:lt.v};
      }
      case 'return':{if(p.end())return {k:'return'};try{p.expect('(');var e=p.expr();p.expect(')');return {k:'return',e:e}}catch(x){err(1,st);return {k:'null'}}}
      case 'stop':return {k:'stop'};
      case 'put':case 'get':return io(w,st,p);
      case 'on':case 'revert':case 'signal':case 'format':case 'close':case 'open':return {k:'null'};
      default:
        if(isAssign(st,i))return assign(st,i);
        err(1,st);return {k:'null'};
    }
  }
  function assign(st,i){
    var eq=-1,d=0;
    for(var j=i;j<st.length;j++){var x=st[j];if(x.t!=='op')continue;if(x.v==='(')d++;else if(x.v===')')d--;else if(d===0&&x.v==='='){eq=j;break}}
    var lp=Parser(st.slice(i,eq),st),targets=[];
    try{do{var r=lp.prim();if(r.k!=='ref')throw 'lhs';targets.push(r)}while(lp.peek(',')&&lp.next());if(!lp.end())throw 'lhs'}
    catch(e){if(e==='lhs'||e==='syntax'){err(145,st);return {k:'null'}}throw e}
    var rp=Parser(st.slice(eq+1),st),v;
    try{v=rp.expr();if(!rp.end())throw 'syntax'}catch(e){if(e!=='syntax')throw e;err(49,st);return {k:'null'}}
    return {k:'assign',targets:targets,e:v};
  }
  function doStmt(st,p,labels){
    var g={k:'do',body:[],labs:labels};
    try{
      if(p.end()){}
      else if(kw(st,p.at())==='while'){p.next();p.expect('(');g.w=p.expr();p.expect(')')}
      else{
        var v=p.prim();
        if(v.k!=='ref'||!p.peek('=')){err(407,st);v=null}
        else{
          p.next();g.v=v;g.from=p.expr();
          for(;;){
            var k=kw(st,p.at());
            if(k==='to'){p.next();g.to=p.expr()}
            else if(k==='by'){p.next();g.by=p.expr()}
            else if(k==='while'){p.next();p.expect('(');g.w=p.expr();p.expect(')')}
            else break;
          }
          if(!p.end())throw 'syntax';
        }
      }
    }catch(e){if(e!=='syntax')throw e;err(1,st)}
    block(g.body,g);
    return g;
  }
  function block(body,owner){ /* statements until the end that closes this one */
    blocks.push(owner||{});
    var lastEnd=false;
    for(;;){
      var s=parseStmt();
      if(!s){ /* the source ran out: one end is supplied for each open block */
        var last=ST[ST.length-1]||[];
        D.push({n:101,line:last.length?last[0].line:0,tok:null,stmt:last,supplied:true});
        break;
      }
      if(s.k==='end'){if(owner)owner.endLine=s.line;break}
      if(s.k==='proc'){continue}
      body.push(s);
    }
    blocks.pop();
  }
  /* the procedure statement */
  var first=ST[0]||[],li=0,flabels=[];
  while(first[li]&&first[li].t==='id'&&first[li+1]&&first[li+1].t==='op'&&first[li+1].v===':'){flabels.push(first[li].v.toLowerCase());li+=2}
  var fk=kw(first,li);
  if(!(fk==='proc'||fk==='procedure')||!flabels.length){
    if(first.length)D.push({n:180,line:first[0].line,tok:null,stmt:first});
  }else{
    pos=1;
    prog=stmt(first,li,flabels); /* the procedure statement, and its body to the end that closes it */
  }
  if(prog&&pos<ST.length){
    var rest=ST[pos];
    D.push({n:99,line:rest.length?rest[0].line:0,tok:null,stmt:rest});
  }
  /* ---------- names: what is declared, builtin, or declared by implication ---------- */
  if(prog){
    var usedPut=false,implicit={};
    (function walk(pr,outer){
      var vis=Object.assign({},outer);
      Object.keys(pr.decl).forEach(function(k){vis[k]=pr.decl[k]});
      pr.params.forEach(function(k){if(!vis[k]||vis[k]===outer[k])vis[k]=pr.decl[k]||(pr.decl[k]={name:k,type:'fixed',implicitParam:true})});
      Object.keys(pr.procs).forEach(function(k){vis[k]={name:k,proc:pr.procs[k]}});
      var labels={};
      (function lab(L){L.forEach(function(s){(s.labels||[]).forEach(function(l){if(labels[l])D.push({n:54,line:s.line,tok:'"'+l+'"',stmt:s.st});labels[l]=s});if(s.body)lab(s.body);if(s.k==='if'){if(s.then)lab([s.then]);if(s.els)lab([s.els])}})})(pr.body);
      pr.labelMap=labels;
      Object.keys(labels).forEach(function(l){if(!vis[l])vis[l]={name:l,label:true,isLabel:true}});
      function ref(r,s,callee){
        if(r.k==='ref'){
          var d=vis[r.name];
          if(!d){
            if(callee||r.args&&!P.has(BUILTINS,r.name)){
              if(!implicit[r.name]){implicit[r.name]=true;D.push({n:64,line:s.line,tok:'"'+r.tok+'"',stmt:s.st})}
              d=vis[r.name]=prog.decl[r.name]={name:r.name,entry:true,ext:true};
            }
            else if(P.has(BUILTINS,r.name)&&(r.args||BUILTINS[r.name]===0)){d=vis[r.name]={name:r.name,builtin:true}}
            else{
              if(!implicit[r.name]){implicit[r.name]=true;D.push({n:77,line:s.line,tok:'"'+r.tok+'"',stmt:s.st})}
              d=vis[r.name]=prog.decl[r.name]={name:r.name,type:'fixed',implicit:true};
            }
          }
          r.d=d;
          (r.args||[]).forEach(function(a){ref(a,s)});
        }
        else if(r.k==='bin'){ref(r.a,s);ref(r.b,s)}
        else if(r.k==='un')ref(r.a,s);
      }
      function walkS(L){L.forEach(function(s){
        if(!s)return;
        if(s.k==='assign'){s.targets.forEach(function(t){ref(t,s)});ref(s.e,s)}
        else if(s.k==='call')ref(s.ref,s,true);
        else if(s.k==='if'){ref(s.c,s);walkS([s.then]);if(s.els)walkS([s.els])}
        else if(s.k==='do'){if(s.v)ref(s.v,s);['from','to','by','w'].forEach(function(k){if(s[k])ref(s[k],s)});walkS(s.body)}
        else if(s.k==='return'&&s.e)ref(s.e,s);
        else if(s.k==='goto'){if(!labels[s.label]&&!(vis[s.label]&&vis[s.label].label)){if(!vis[s.label])D.push({n:77,line:s.line,tok:'"'+s.tok+'"',stmt:s.st});D.push({n:230,line:s.line,tok:'"'+s.tok+'"',stmt:s.st})}}
        else if(s.k==='put'||s.k==='get'){
          if(!vis.sysprint&&!vis.sysin&&!usedPut){usedPut=true;D.push({n:75,line:0,tok:'"'+(s.k==='put'?'sysprint':'sysin')+'"',stmt:null})}
          (s.items||[]).forEach(function(e){ref(e,s)});(s.fmt||[]).forEach(function(f){(f.args||[]).forEach(function(a){ref(a,s)})});
        }
      })}
      walkS(pr.body);
      Object.keys(pr.decl).forEach(function(k){var d=pr.decl[k];if(d.init)d.init.forEach(function(x){ref(x.e,{line:0,st:null})});if(d.dims)d.dims.forEach(function(b){ref(b[0],{});ref(b[1],{})});if(d.len&&typeof d.len==='object')ref(d.len,{});if(d.prec&&typeof d.prec==='object'){}});
      Object.keys(pr.procs).forEach(function(k){walk(pr.procs[k],vis)});
      pr.vis=vis;
    })(prog,{});
  }
  D.sort(function(a,b){return (a.line||0)-(b.line||0)||(a.n===75?-1:0)});
  return {prog:prog,D:D};
  function io(w,st,p){
    var s={k:w,skip:null,items:[],mode:null,fmt:null,page:false};
    try{
      while(!p.end()){
        var k=kw(st,p.at());
        if(k==='skip'){p.next();s.skip={k:'num',v:1};if(p.peek('(')){p.next();s.skip=p.expr();p.expect(')')}}
        else if(k==='page'){p.next();s.page=true}
        else if(k==='line'){p.next();p.expect('(');s.line=p.expr();p.expect(')')}
        else if(k==='list'||k==='edit'||k==='data'){
          p.next();s.mode=k;
          if(!p.peek('(')){var tk=st[p.at()];err(255,st,tk?(tk.t==='str'?'"'+tk.v+'"':tk.v):';');return {k:'null'}}
          p.next();
          do{s.items.push(p.expr())}while(p.peek(',')&&p.next());
          p.expect(')');
          if(k==='edit'){
            p.expect('(');s.fmt=fmtList(p);p.expect(')');
          }
        }
        else if(k==='file'){p.next();p.expect('(');p.next();p.expect(')')}
        else throw 'syntax';
      }
      if(!s.mode&&!s.skip&&!s.page&&!s.line){err(254,st);return {k:'null'}}
    }catch(e){if(e!=='syntax')throw e;err(1,st);return {k:'null'}}
    return s;
  }
  function fmtList(p){ /* a(n) f(w,d) e(w,d) x(n) skip column(n) b, and a count before a parenthesized list */
    var F=[];
    do{
      var rep=null;
      if(!p.end()&&p.peek('(')){var at=p.at();p.next();var inner=fmtList(p);p.expect(')');F.push({k:'group',rep:{k:'num',v:1},items:inner});continue}
      var t=st0(p);
      if(t&&t.t==='num'){p.next();rep={k:'num',v:t.v};if(p.peek('(')){p.next();var g=fmtList(p);p.expect(')');F.push({k:'group',rep:rep,items:g});continue}}
      var id=p.next();
      if(!id||id.t!=='id')throw 'syntax';
      var f={k:id.v.toLowerCase(),args:[],rep:rep};
      if(p.peek('(')){p.next();do{f.args.push(p.expr())}while(p.peek(',')&&p.next());p.expect(')')}
      F.push(f);
    }while(p.peek(',')&&p.next());
    return F;
    function st0(p){var at=p.at();var t=p.next();p.set(at);return t}
  }
}
/* ---------- the compiler's report ---------- */
function pl1Report(lines,name,D){
  var mem={},lastStmt=null,worst=0;
  D.forEach(function(d){
    var m=MSG[d.n]||[3,''],sev=m[0];
    worst=Math.max(worst,sev);
    M.out('');
    M.out((sev===1?'WARNING '+d.n:sev===4?'FATAL ERROR '+d.n:'ERROR '+d.n+', SEVERITY '+sev)+(d.line?' ON LINE '+d.line:''));
    if(mem[d.n]){
      if(d.tok&&m[1].indexOf('$')>=0)M.out(d.tok);
    }else{
      mem[d.n]=true;
      var text=m[1].replace('$',d.tok||'');
      wrap(text,79).forEach(function(l){M.out(l)});
    }
    if(d.stmt&&d.line&&d.stmt!==lastStmt){
      lastStmt=d.stmt;
      var L=(lines[d.line-1]||'').replace(/^\s+/,'');
      M.out('SOURCE:   '+L);
      if(d.supplied)M.out('');
    }
  });
  return worst;
}
M.pl1=function(a){
  var paths=[];
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x.charAt(0)==='-'){
      if(/^-(table|tb|brief_table|bftb|list|ls|map|symbols|sb|optimize|ot|profile|pf|brief|bf|check|ck|source|sc|severity[1-4]|sv[1-4]|time|tm|no_optimize|not|separate_static|ss|link|lk)$/.test(x))continue;
      M.err('pl1: Specified control argument is not accepted. '+x);return;
    }
    paths.push(x);
  }
  M.out('PL/I 25a'); /* MR8.0's compiler was PL/I release 25a (MTB-433); MR12.8 says "PL/1 33f" */
  if(!paths.length)return;
  var src=paths[0],r=M.path(/\.pl1$/.test(src)?src:src+'.pl1');
  if(r.err){M.bad('pl1',r.err,r.shown);return}
  if(!r.n){M.bad('pl1','Entry not found.',src);return}
  if(!M.can(r.n,'r')||r.n.type==='d'){M.bad('pl1','Incorrect access on entry.',src);return}
  M.charge(6);
  var lines=P.text(r.n),C=pl1Compile(lines,r.name.replace(/\.pl1$/,''));
  var worst=pl1Report(lines,r.name,C.D);
  if(worst>=3||!C.prog){
    M.err('pl1: An error of severity '+worst+' has occurred.');
    M.err('pl1: Translation failed. '+r.name);
    return;
  }
  objectFor(r.n,r.name,'pl1',C.prog);
};

/* ---------- running PL/I ---------- */
function* pl1Run(prog,st,where,args){
  var steps=0,REG=null; /* REG: the float binary value in the EAQ after an assignment, and the variables it is the value of */
  function tick(){return ++steps%2000===0}
  /* storage: each block activation has its variables */
  function* Frame(pr,outer){
    var F={pr:pr,vars:{},outer:outer},K=Object.keys(pr.decl);
    for(var i=0;i<K.length;i++){
      var d=pr.decl[K[i]];
      if(d.entry||d.file||d.builtin||d.label&&!d.dims||d.other)continue;
      yield* pre([d.len,d.prec,d.dims,(d.init||[]).map(function(x){return [x.rep,x.e]})],F);
      F.vars[K[i]]=alloc(d,F);
    }
    return F;
  }
  function lookup(F,name){for(var f=F;f;f=f.outer)if(P.has(f.vars,name))return f.vars[name];return null}
  function evalConst(e,F){return val(e,F)}
  function alloc(d,F){
    var len=d.len===null||d.len===undefined?null:typeof d.len==='object'?num(evalConst(d.len,F)):d.len;
    if(len!==null)room(len,d.type==='bit'?MAXW*36:MAXC);
    var v={d:d,type:d.type||(d.ptr?'ptr':'fixed'),len:len,varying:d.varying,fl:d.type==='float',prec:d.prec?num(evalConst(d.prec,F)):null};
    /* the defaults: float binary (27), float decimal (10), fixed binary (17), fixed decimal (7) (MR12.8: dcl x float prints
       nine digits, dcl z float dec ten, dcl y fixed a number ten columns wide) */
    v.base=d.base==='dec'?'d':'b';
    if(v.prec===null)v.prec=v.type==='float'?(v.base==='d'?10:27):v.base==='d'?7:17;
    if(d.dims){
      v.lo=d.dims.map(function(b){return num(evalConst(b[0],F))});v.hi=d.dims.map(function(b){return num(evalConst(b[1],F))});
      var n=1;for(var i=0;i<v.lo.length;i++)n*=Math.max(0,v.hi[i]-v.lo[i]+1);
      room(n*(v.type==='char'?Math.ceil((len||1)/4):v.type==='bit'?Math.ceil((len||1)/36):1),MAXW);
      v.a=[];for(var j=0;j<n;j++)v.a.push(blank(v));
    }else v.v=blank(v);
    if(d.init){
      var vals=[];d.init.forEach(function(x){var n2=x.rep?room(num(val(x.rep,F)),MAXW):1;for(var q=0;q<n2;q++)vals.push(val(x.e,F))});
      if(v.a)for(var k=0;k<v.a.length&&k<vals.length;k++)v.a[k]=conv(v,vals[k]);
      else if(vals.length)v.v=conv(v,vals[0]);
    }
    return v;
  }
  function blank(v){return v.type==='char'?(v.varying?'':' '.repeat(Math.max(0,v.len||1))):v.type==='bit'?{b:(v.varying?'':'0'.repeat(Math.max(0,v.len||1)))}:v.type==='ptr'?null:0}
  /* values: numbers (with fl true for float), strings, {b:'0101'} for bits */
  /* a number carries its base and precision (b 'b' or 'd', p) where they are known, and a float its exact value q */
  function N(x,fl,at){var o={n:x,fl:!!fl};if(at)for(var k in at)o[k]=at[k];return o}
  function attrs(x){var o={};['bs','p','q','lit','sc','fixdec'].forEach(function(k){if(x[k]!==undefined)o[k]=x[k]});return o}
  function qv(x){return x.q||qnum(num(x))}
  function fA(x){ /* as a float: a fixed value becomes a float of its own base and precision */
    if(x.fl&&!x.fixdec)return {b:x.bs||'b',p:x.p||27};
    return {b:x.bs||'b',p:x.p||(x.bs==='d'?7:17)};
  }
  function pb(f){return f.b==='b'?f.p:Math.ceil(f.p*3.32)}
  function fRes(f,g){return f.b==='b'||g.b==='b'?{b:'b',p:Math.min(63,Math.max(pb(f),pb(g)))}:{b:'d',p:Math.min(59,Math.max(f.p,g.p))}}
  function toBase(x,f){ /* an operand's exact value, a decimal one rounded to the binary mantissa when the result is binary */
    var q=qv(x);if(f.b==='b'&&(x.bs==='d'))q=qbits(q,f.p<=27?27:63,true);return q;
  }
  /* the float result of an operation: binary in the EAQ, sums, differences and products to 71 bits, a quotient to 35 bits
     (fdv fills the A register) or 63 (dfdv), the bits beyond cut off; decimal rounded to its digits */
  function fOut(q,f,op){
    q=f.b==='b'?qbits(q,op==='/'?(f.p<=27?35:63):71,false):qprec(q,f.p,10,true);
    return N(qval(q),true,{bs:f.b,p:f.p,q:q});
  }
  function fFn(x,name){ /* sqrt, sin and the rest: a float of the argument's base and precision */
    var f=fA(x),q=qv(x),r;
    if(f.b==='b'&&f.p<=27)r=qbits(qnum(name==='exp'?ovf(Math.exp(num(x)),'exponential_'):Math[name](num(x))),27,false);
    else{
      if(name==='exp'&&f.b==='b'){r=DX(q);if(!r)ovf(Infinity,'double_exponential_')} /* double_exponential_, as the processor computes it */
      if(!r){r=name==='log10'?qdiv(QM.log(q),qln10()):QM[name](q);r=f.b==='b'?qbits(r,63,name==='sqrt'):qprec(r,f.p,10,false)}
    }
    return N(qval(r),true,{bs:f.b,p:f.p,q:r});
  }
  function num(x){
    if(x&&typeof x==='object'&&'n' in x)return x.n;
    if(typeof x==='number')return x;
    if(x&&typeof x==='object'&&'b' in x)return x.b?parseInt(x.b,2)||0:0;
    var s=String(x).trim();
    if(!s)return 0;
    if(!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s))throw new RunErr('conversion',['Attempt to convert to numeric from a character string with characters that are not numeric.']);
    return parseFloat(s);
  }
  function isNum(x){return x&&typeof x==='object'&&'n' in x}
  function isBit(x){return x&&typeof x==='object'&&'b' in x}
  function str(x){ /* conversion to character */
    if(typeof x==='string')return x;
    if(isBit(x))return x.b;
    if(isNum(x))return listNum(x).trim();
    return String(x);
  }
  function conv(v,x){ /* assignment to a variable of v's type */
    if(v.type==='char'){
      var s=isNum(x)?listNum(x):str(x);
      if(v.len===null||v.len<0)return s;
      if(v.varying)return s.slice(0,v.len);
      return (s+' '.repeat(Math.max(0,v.len-s.length))).slice(0,v.len);
    }
    if(v.type==='bit'){
      var b=isBit(x)?x.b:isNum(x)?Math.abs(Math.trunc(x.n)).toString(2):String(x).replace(/[^01]/g,'');
      if(v.varying)return {b:b.slice(0,v.len)};
      return {b:(b+'0'.repeat(Math.max(0,v.len-b.length))).slice(0,v.len)};
    }
    if(v.type==='ptr')return x;
    var n=num(x);
    if(v.type==='fixed'){
      if(!isFinite(n))throw new RunErr('size');
      return v.d&&v.d.scale?n:Math.trunc(n);
    }
    /* a float variable: binary keeps 27 or 63 bits of mantissa, cut off from a binary value and rounded from a decimal
       one; decimal keeps its digits, rounded (MR12.8: a float bin (27) set from a float bin (63) third prints
       3.33333332e-001, set to 0.7 prints 7.00000003e-001) */
    var q=isNum(x)?qv(x):qnum(n);
    if(v.base==='b')q=qbits(q,v.prec<=27?27:63,isNum(x)&&x.bs==='d');
    else q=qprec(q,v.prec,10,true);
    return {n:qval(q),q:q};
  }
  function elem(v,subs){
    if(!v.a)throw new RunErr('subscriptrange');
    var k=0,m=1;
    for(var i=v.lo.length-1;i>=0;i--){var s=subs[i];if(s<v.lo[i]||s>v.hi[i])throw new RunErr('subscriptrange');k+=(s-v.lo[i])*m;m*=v.hi[i]-v.lo[i]+1}
    return k;
  }
  function typed(v,x){ /* a variable's value, with what it is */
    if(v.type==='fixed')return N(x,false,{bs:v.base,p:v.prec});
    if(v.type==='float')return x&&typeof x==='object'?N(x.n,true,{bs:v.base,p:v.prec,q:x.q}):N(x,true,{bs:v.base,p:v.prec});
    return x;
  }
  function get(r,F){
    var v=lookup(F,r.name);
    if(!v)throw new RunErr('error');
    if(v.a){
      if(!r.args)return {arr:v};
      return typed(v,v.a[elem(v,r.args.map(function(a){return Math.trunc(num(val(a,F)))}))]);
    }
    if(REG&&REG.vars.indexOf(v)>=0)return N(qval(REG.q),true,{bs:'b',p:v.prec,q:REG.q}); /* still in the EAQ, longer than stored */
    return typed(v,v.v);
  }
  function set(r,F,x){
    var v=lookup(F,r.name);
    if(!v){ /* substr as a pseudovariable */
      throw new RunErr('error');
    }
    if(v.a){
      if(!r.args){for(var i=0;i<v.a.length;i++)v.a[i]=conv(v,x);return}
      v.a[elem(v,r.args.map(function(a){return Math.trunc(num(val(a,F)))}))]=conv(v,x);return;
    }
    v.v=conv(v,x);
  }
  function fixA(x){ /* a fixed value's base and precision; a decimal integer constant meeting a binary one is converted */
    return {b:x.bs||'b',p:x.p||(x.bs==='d'?7:17),lit:!!x.lit};
  }
  function arith(op,a,b){
    var fl=!!(a.fl||b.fl),x=a.n,y=b.n,r;
    if(fl&&op!=='**'){ /* float: exact, then cut to the result's precision */
      var f=fRes(fA(a),fA(b)),p=toBase(a,f),q=toBase(b,f);
      if(op==='/'&&!q.n)throw new RunErr('zerodivide');
      return fOut(op==='+'?qadd(p,q):op==='-'?qsub(p,q):op==='*'?qmul(p,q):qdiv(p,q),f,op);
    }
    if(!fl&&op==='/'){ /* fixed division: the largest precision, the scale what is left (decimal 59 digits, binary 71 bits);
      the quotient cut to the scale (MR12.8: put list (7/2) prints 3.5 and 57 zeros, fixed decimal (59,58)) */
      if(y===0)throw new RunErr('zerodivide');
      var A0=fixA(a),C0=fixA(b),dec=A0.b==='d'&&C0.b==='d',pp=dec?59:71,
        pa0=dec?A0.p:(A0.b==='d'?Math.ceil(A0.p*3.32):A0.p),sc=Math.max(0,pp-pa0),dsc=dec?sc:Math.ceil(sc/3.32),dp=dec?59:Math.ceil(71/3.32)+1;
      var qq=qdiv(qnum(x),qnum(y)),sz=Z10**BigInt(dsc),tq=Q(qtrunc(qmul(qq,Q(sz))),sz);
      return N(qval(tq),qval(tq)!==Math.trunc(qval(tq)),{bs:'d',p:dp,q:tq,fixdec:true,sc:dsc});
    }
    if(fl&&op==='**'&&!b.fl&&Number.isInteger(y)&&Math.abs(y)<=64){
      var f2=fA(a),base=toBase(a,f2),acc=Q(Z1);for(var i=0;i<Math.abs(y);i++)acc=qmul(acc,base);
      if(y<0){if(!acc.n)throw new RunErr('zerodivide');acc=qdiv(Q(Z1),acc)}
      return fOut(acc,f2,'*');
    }
    switch(op){
      case '+':r=x+y;break;case '-':r=x-y;break;case '*':r=x*y;break;
      case '/':if(y===0)throw new RunErr('zerodivide');r=x/y;fl=fl||r!==Math.trunc(r);break;
      case '**':r=Math.pow(x,y);if(!isFinite(r))throw new RunErr('overflow');fl=fl||y<0;break;
    }
    if(!fl&&Math.abs(r)>34359738367)throw new RunErr('fixedoverflow');
    if(fl)return N(r,fl);
    if(op==='+'||op==='-'||op==='*'){ /* the precision of the result: p+1 for a sum, p+q+1 for a product (71 binary digits at most, 59 decimal) */
      var A=fixA(a),C=fixA(b),bb=A.b==='b'||C.b==='b',pa=bb&&A.b==='d'?Math.ceil(A.p*3.32):A.p,pc=bb&&C.b==='d'?Math.ceil(C.p*3.32):C.p;
      var pr=op==='*'?pa+pc+1:Math.max(pa,pc)+1;
      return N(r,false,{bs:bb?'b':'d',p:Math.min(bb?71:59,pr)});
    }
    return N(r,fl);
  }
  function cmp(op,a,b){
    var r;
    if(typeof a==='string'||typeof b==='string'){
      var s=str(a),t=str(b),n=Math.max(s.length,t.length);s=s.padEnd(n);t=t.padEnd(n);r=s<t?-1:s>t?1:0;
    }else if(isBit(a)&&isBit(b)){var u=a.b,w=b.b,m=Math.max(u.length,w.length);u=u.padEnd(m,'0');w=w.padEnd(m,'0');r=u<w?-1:u>w?1:0}
    else{var x=num(a),y=num(b);r=x<y?-1:x>y?1:0}
    var t2={'=':r===0,'^=':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0,'^<':r>=0,'^>':r<=0}[op];
    return {b:t2?'1':'0'};
  }
  function truth(x){if(isBit(x))return x.b.indexOf('1')>=0;if(isNum(x))return x.n!==0;return String(x).replace(/[^01]/g,'').indexOf('1')>=0}
  function val(e,F){
    switch(e.k){
      case 'num':{ /* a constant: decimal, of as many digits as it is written with */
        var src=e.s||String(e.v),mant=src.replace(/[eE].*$/,''),dg=mant.replace('.','').length,frac=mant.indexOf('.')>=0?mant.length-mant.indexOf('.')-1:0;
        if(e.fl)return N(e.v,true,{bs:'d',p:dg,q:qstr(src)});
        if(e.dot&&e.v!==Math.trunc(e.v))return N(e.v,true,{bs:'d',p:dg,q:qstr(src),fixdec:true,sc:frac});
        return N(e.v,false,{bs:'d',p:dg,lit:true});
      }
      case 'str':return e.v;
      case 'bit':return {b:e.v};
      case 'un':{
        var a=val(e.a,F);
        if(e.op==='^'){var b=isBit(a)?a.b:str(a);return {b:b.replace(/[01]/g,function(c){return c==='1'?'0':'1'})}}
        if(e.op==='-'){var n=isNum(a)?a:N(num(a)),at=attrs(n);if(at.q)at.q=qneg(at.q);return N(-n.n,n.fl,at)}
        return isNum(a)?a:N(num(a));
      }
      case 'bin':{
        var x=val(e.a,F),y=val(e.b,F);
        if(e.op==='||')return str(x)+str(y);
        if(e.op==='&'||e.op==='|'){
          var p=isBit(x)?x.b:str(x),q=isBit(y)?y.b:str(y),m=Math.max(p.length,q.length);p=p.padEnd(m,'0');q=q.padEnd(m,'0');
          var o='';for(var i=0;i<m;i++)o+=e.op==='&'?(p[i]==='1'&&q[i]==='1'?'1':'0'):(p[i]==='1'||q[i]==='1'?'1':'0');
          return {b:o};
        }
        if(/^(=|\^=|<|>|<=|>=|\^<|\^>)$/.test(e.op))return cmp(e.op,x,y);
        return arith(e.op,isNum(x)?x:N(num(x)),isNum(y)?y:N(num(y)));
      }
      case 'ref':{
        var d=e.d||{};
        if(d.builtin||!lookup(F,e.name)&&P.has(BUILTINS,e.name)&&!d.proc&&!d.entry)return builtin(e,F);
        if(d.proc||d.entry){var r=F.pre&&F.pre.has(e)?F.pre.get(e):callProc(e,F);if(F.pre)F.pre.delete(e);if(r===undefined)throw new RunErr('error');return r}
        return get(e,F);
      }
    }
  }
  function builtin(e,F){
    var A=(e.args||[]).map(function(a){return val(a,F)}),n=e.name,x=A[0];
    function need(k){if(A.length<k)throw new RunErr('error')}
    switch(n){
      case 'abs':{need(1);var ab=attrs(x);if(ab.q&&ab.q.n<Z0)ab.q=qneg(ab.q);delete ab.lit;return N(Math.abs(num(x)),x.fl,ab)}
      case 'mod':{need(2);var a=num(A[0]),b=num(A[1]);if(b===0)return N(a,A[0].fl);return N(a-b*Math.floor(a/b),A[0].fl||A[1].fl)}
      case 'max':return N(Math.max.apply(null,A.map(num)),A.some(function(v){return v.fl}));
      case 'min':return N(Math.min.apply(null,A.map(num)),A.some(function(v){return v.fl}));
      /* the mathematical builtins give a float of the argument's base and precision (MR12.8: sqrt (2) prints 1.e+000,
         a fixed decimal (1) argument making a float decimal (1) result; sqrt (2.0e0) 1.4e+000) */
      case 'sqrt':{need(1);var s=num(x);if(s<0)throw new RunErr('error',['sqrt: argument is negative']);return fFn(x,'sqrt')}
      case 'sin':need(1);return fFn(x,'sin');case 'cos':need(1);return fFn(x,'cos');case 'tan':need(1);return fFn(x,'tan');
      case 'atan':if(A.length>1)return N(Math.atan2(num(A[0]),num(A[1])),true);need(1);return fFn(x,'atan');
      case 'exp':need(1);return fFn(x,'exp');
      case 'log':need(1);if(num(x)<=0)throw new RunErr('error',['log: argument is zero or negative']);return fFn(x,'log');
      case 'log10':need(1);if(num(x)<=0)throw new RunErr('error',['log10: argument is zero or negative']);return fFn(x,'log10');
      case 'floor':return N(Math.floor(num(x)),x.fl);case 'ceil':return N(Math.ceil(num(x)),x.fl);case 'trunc':return N(Math.trunc(num(x)),x.fl);
      case 'round':{var f=Math.pow(10,num(A[1]||N(0)));return N(Math.round(num(x)*f)/f,x.fl)}
      case 'sign':return N(Math.sign(num(x)),false);
      case 'fixed':case 'binary':case 'bin':case 'decimal':case 'dec':return N(n==='fixed'?Math.trunc(num(x)):num(x),n==='fixed'?false:x.fl);
      case 'float':{var ff=fA(x),fp=A.length>1?Math.trunc(num(A[1])):ff.p;return N(num(x),true,{bs:ff.b,p:fp,q:qv(x)})}
      case 'divide':{var dv=num(A[1]);if(dv===0)throw new RunErr('zerodivide');var q=num(A[0])/dv;return N(A.length>3&&num(A[3])>0?q:Math.trunc(q),false)}
      case 'length':return N((isBit(x)?x.b:str(x)).length);
      case 'substr':{
        var s2=isBit(x)?x.b:str(x),i=Math.trunc(num(A[1])),l=A.length>2?Math.trunc(num(A[2])):s2.length-i+1;
        if(i<1||l<0||i+l-1>s2.length)throw new RunErr('stringrange');
        var r=s2.substr(i-1,l);return isBit(x)?{b:r}:r;
      }
      case 'index':{var h=str(x),nd=str(A[1]);return N(nd?h.indexOf(nd)+1:0)}
      case 'verify':{var h2=str(x),c=str(A[1]);for(var k=0;k<h2.length;k++)if(c.indexOf(h2[k])<0)return N(k+1);return N(0)}
      case 'search':{var h3=str(x),c2=str(A[1]);for(var k2=0;k2<h3.length;k2++)if(c2.indexOf(h3[k2])>=0)return N(k2+1);return N(0)}
      case 'ltrim':{var t=str(x),set=A.length>1?str(A[1]):' ';var j=0;while(j<t.length&&set.indexOf(t[j])>=0)j++;return t.slice(j)}
      case 'rtrim':{var t2=str(x),set2=A.length>1?str(A[1]):' ';var j2=t2.length;while(j2>0&&set2.indexOf(t2[j2-1])>=0)j2--;return t2.slice(0,j2)}
      case 'copy':{var cs=str(x),cn=Math.max(0,Math.trunc(num(A[1])));room(cs.length*cn,MAXC);return cs.repeat(cn)}
      case 'reverse':return str(x).split('').reverse().join('');
      case 'translate':{var s3=str(x),to=str(A[1]),fr=A.length>2?str(A[2]):'';return s3.split('').map(function(ch){var p=fr?fr.indexOf(ch):ch.charCodeAt(0);return p>=0&&p<to.length?to[p]:ch}).join('')}
      case 'char':case 'character':{var s4=isNum(x)?listNum(x).trim():str(x);if(A.length>1){var w=room(Math.trunc(num(A[1])),MAXC);s4=(s4+' '.repeat(w)).slice(0,w)}return s4}
      case 'bit':{var b2=isBit(x)?x.b:Math.trunc(num(x)).toString(2);if(A.length>1){var w2=room(Math.trunc(num(A[1])),MAXC);b2=b2.padStart(w2,'0').slice(-w2)}return {b:b2}}
      case 'hbound':case 'lbound':case 'dim':{var v=lookup(F,e.args[0].name),dd=Math.trunc(num(A[1]))-1;if(!v||!v.a)throw new RunErr('error');return N(n==='hbound'?v.hi[dd]:n==='lbound'?v.lo[dd]:v.hi[dd]-v.lo[dd]+1)}
      case 'date':{var D=P.now();return P.p2(D.getFullYear()%100)+P.p2(D.getMonth()+1)+P.p2(D.getDate())}
      case 'time':{var T=P.now();return P.p2(T.getHours())+P.p2(T.getMinutes())+P.p2(T.getSeconds())+'000000'}
      case 'clock':case 'vclock':return N(P.now().getTime()*1000);
      case 'null':return null;
      case 'collate':{var o='';for(var z=0;z<128;z++)o+=String.fromCharCode(z);return o}
      case 'high':return '\x7f'.repeat(room(Math.trunc(num(x)),MAXC));case 'low':return '\0'.repeat(room(Math.trunc(num(x)),MAXC));
      case 'before':{var h4=str(x),p4=h4.indexOf(str(A[1]));return p4<0?h4:h4.slice(0,p4)}
      case 'after':{var h5=str(x),f5=str(A[1]),p5=h5.indexOf(f5);return p5<0?'':h5.slice(p5+f5.length)}
      case 'rank':return N(str(x).charCodeAt(0)||0);case 'byte':return String.fromCharCode(Math.trunc(num(x)));
      case 'unspec':case 'string':return isBit(x)?x:str(x);
      case 'maxlength':return N(str(x).length);
    }
    throw new RunErr('error');
  }
  /* list-directed output of a number: fixed as an integer, right-justified, float in E-form */
  /* list-directed output of a number, as Multics PL/I converts it to characters: fixed right-justified in its
     precision's width (decimal p+3, binary that of the decimal precision ceil(p/3.32)+1; a decimal integer constant is
     taken as binary), float as d.ddd...e+xxx with as many digits as its precision (decimal p, binary ceil(p/3.32))
     (MR12.8: fixed bin (17) is ten wide, fixed bin (35) fifteen, float bin (63) prints 6.666666666666666666e-001) */
  function fixW(x){
    if(!x.p)return LISTW;
    if(x.bs==='d'&&!x.lit)return x.p+3;
    var p=x.bs==='d'?Math.ceil(x.p*3.32):x.p;
    return Math.ceil(p/3.32)+4;
  }
  function listNum(x){
    if(x.fixdec){var fq2=qfixed(qv(x),x.sc);return ((x.n<0?'-':'')+fq2.i+'.'+fq2.f).padStart(x.p+3)}
    if(!x.fl)return String(Math.trunc(x.n)).padStart(fixW(x),' ');
    var f=fA(x),k=f.b==='d'?f.p:Math.ceil(f.p/3.32),q=qv(x),g=qdigits(q,k),e=q.n?g.e-1:0;
    return (g.neg?'-':' ')+g.s.charAt(0)+'.'+g.s.slice(1)+'e'+(e<0?'-':'+')+String(Math.abs(e)).padStart(3,'0');
  }
  /* ---------- calls ---------- */
  var callDepth=0;
  function isCall(e){var d=e.d||{};return !d.builtin&&!!(d.proc||d.entry)}
  var HC=new WeakMap();
  function hc(e){ /* whether an expression (or a list of them) calls a procedure */
    if(!e||typeof e!=='object')return false;
    if(Array.isArray(e))return e.some(hc);
    var h=HC.get(e);if(h!==undefined)return h;
    h=e.k==='ref'?isCall(e)||hc(e.args):e.k==='bin'?hc(e.a)||hc(e.b):e.k==='un'?hc(e.a):false;
    HC.set(e,h);return h;
  }
  /* the procedures an expression calls run first, stepped as the program is (a QUIT stops them, get list reads in
     them), and val takes their results from the frame */
  function* pre(e,F){
    if(!hc(e))return;
    if(Array.isArray(e)){for(var i=0;i<e.length;i++)yield* pre(e[i],F);return}
    if(e.k==='ref'){if(isCall(e))(F.pre||(F.pre=new Map())).set(e,yield* callG(e,F));else yield* pre(e.args,F)}
    else if(e.k==='bin'){yield* pre(e.a,F);yield* pre(e.b,F)}
    else if(e.k==='un')yield* pre(e.a,F);
  }
  function callProc(r,F){ /* a call met where the program cannot step (a format item read again): run to its end */
    var g=callG(r,F),x,n=0;
    for(;;){
      x=g.next();if(x.done)return x.value;
      if(x.value&&x.value.read||++n>5000)throw new RunErr('error');
    }
  }
  function* callG(r,F){
    var d=r.d||{},name=r.name;
    yield* pre(r.args,F);
    var A=(r.args||[]).map(function(a){return val(a,F)});
    REG=null;
    if(d.proc){
      if(++callDepth>200)throw new RunErr('storage',['Attempt to reference beyond end of stack.']);
      var pr=d.proc,G=yield* Frame(pr,F);
      pr.params.forEach(function(p,i){if(G.vars[p])G.vars[p].v=conv(G.vars[p],A[i]===undefined?N(0):A[i])});
      var res=yield* procBody(pr,G);
      callDepth--;
      return res;
    }
    if(name==='ioa_'||name==='ioa_$nnl'){ioa(A,name!=='ioa_$nnl');return}
    if(name==='com_err_'){var code=A[0],who=str(A[1]);st.flush();M.err(who+': '+ioaFmt(A.slice(2)));return}
    /* an external procedure: another object segment in the working directory, else the linker's complaint */
    var r2=M.path(name);
    if(!r2.err&&r2.n&&r2.n.obj&&r2.n.obj.lang==='pl1'){
      var C=pl1Compile(r2.n.obj.src,r2.n.obj.name);
      if(C.prog){var G2=yield* Frame(C.prog,null);C.prog.params.forEach(function(p,i){if(G2.vars[p])G2.vars[p].v=conv(G2.vars[p],A[i]===undefined?N(0):A[i])});return yield* procBody(C.prog,G2)}
    }
    var e=new RunErr('Linkage error',['referencing '+name+'|'+name,'Segment not found.']);e.link=true;e.line=r.line;
    throw e;
  }
  function ioaFmt(A){ /* ioa_'s controls: ^a ^d ^f ^e ^o ^b ^/ ^- ^x ^^, with a width after the ^ */
    var f=str(A[0]),o='',k=1;
    for(var i=0;i<f.length;i++){
      var c=f.charAt(i);
      if(c!=='^'){o+=c;continue}
      var m=f.slice(i+1).match(/^(\d*)(?:\.(\d+))?([adfeobi\/\-x^s])/i);
      if(!m){o+=c;continue}
      i+=m[0].length;
      var w=m[1]?room(+m[1],MAXC):null,dg=m[2]?room(+m[2],MAXC):null,t=m[3].toLowerCase(),v=A[k];
      if(t==='/'){o+='\n'.repeat(w||1);continue}
      if(t==='-'){var n=w||1;for(var q=0;q<n;q++){var col=o.length-o.lastIndexOf('\n')-1;o+=' '.repeat(10-col%10)}continue}
      if(t==='x'){o+=' '.repeat(w||1);continue}
      if(t==='^'){o+='^';continue}
      k++;
      var s;
      if(v===undefined){s='';}
      else if(t==='a'){s=isNum(v)?listNum(v).trim():str(v).replace(/ +$/,'')}
      else if(t==='d'||t==='i'){s=String(Math.trunc(num(v)))}
      else if(t==='f'){var nn=num(v);s=dg!==null?nn.toFixed(dg):String(+nn.toPrecision(8))}
      else if(t==='e'){s=eForm(num(v)).trim()}
      else if(t==='o'){s=(Math.trunc(num(v))>>>0).toString(8)}
      else if(t==='b'){s=isBit(v)?v.b:Math.trunc(num(v)).toString(2)}
      else s=str(v);
      if(w!==null&&t!=='a')s=s.padStart(w);
      else if(w!==null)s=(s+' '.repeat(w)).slice(0,w);
      o+=s;
    }
    return o;
  }
  function ioa(A,nl){st.put(ioaFmt(A)+(nl?'\n':''))}
  /* ---------- stream output: put list, put edit, put skip ---------- */
  function putItem(s){ /* list-directed: each item at the next tab stop, every tenth column, a blank after it; one that does
    not fit in the 79 columns goes on a new line (MR12.8) */
    var c=st.col(),t=s.replace(/ $/,'');
    if(c>0){
      var stop=Math.ceil(c/10)*10;
      if(stop+t.length>79){st.trim();st.put('\n')}
      else st.put(' '.repeat(stop-c));
    }
    st.put(s);
  }
  function listForm(x){
    if(isNum(x))return listNum(x)+' ';
    if(isBit(x))return '"'+x.b+'"b ';
    if(x===null)return 'null ';
    return String(x)+' ';
  }
  function fmtExprs(L){var o=[];(L||[]).forEach(function(f){o.push(f.rep,f.args);if(f.items)o.push(fmtExprs(f.items))});return o}
  function* editItems(items,fmts,F){
    var flat=[];
    var work=0; /* (and groups of nothing, repeated in each other: as many rounds as items at most) */
    (function expand(L){L.forEach(function(f){var n=f.rep?room(Math.trunc(num(val(f.rep,F))),MAXC):1;for(var i=0;i<n;i++){room(++work,MAXC);if(f.k==='group')expand(f.items);else room(flat.push(f),MAXC)}})})(fmts);
    if(!flat.length)return;
    var fi=0;
    function nextData(){
      for(var guard=0;guard<1000;guard++){
        var f=flat[fi%flat.length];fi++;
        var A=f.args.map(function(a){return room(Math.trunc(num(val(a,F))),MAXC)});
        if(f.k==='x'){st.put(' '.repeat(A[0]||1));continue}
        if(f.k==='skip'){st.put('\n'.repeat(A.length?A[0]:1));continue}
        if(f.k==='column'||f.k==='col'){var c=st.col(),w=(A[0]||1)-1;if(c>w)st.put('\n');st.put(' '.repeat(Math.max(0,w-st.col())));continue}
        if(f.k==='page'){st.put('\n');continue}
        return {f:f,A:A};
      }
      return null;
    }
    for(var j=0;j<items.length;j++){
      var it=items[j];yield* pre(it,F);
      var x=val(it,F),g=nextData();if(!g)continue;
      var f=g.f,A=g.A,s;
      if(f.k==='a'){s=isNum(x)?listNum(x).trim():str(x);if(A.length)s=(s+' '.repeat(A[0])).slice(0,A[0])}
      else if(f.k==='f'){ /* from the exact value (MR12.8: f(25,22) of a float bin (63) third is 0.3333333333333333333153) */
        var w=A[0]||10,dd=A[1]||0,qx=isNum(x)?qv(x):qnum(num(x)),fx=qfixed(qx,dd),neg=qx.n<Z0&&/[1-9]/.test(fx.i+fx.f);
        s=(neg?'-':'')+fx.i+(dd?'.'+fx.f:'');if(s.length>w)throw new RunErr('size');s=s.padStart(w);
      }
      else if(f.k==='e'){ /* d places after the point, s significant digits (d+1 if not given), a three-digit exponent */
        var w2=A[0]||13,d2=A.length>1?A[1]:6,sg=A.length>2?A[2]:d2+1,qe=isNum(x)?qv(x):qnum(num(x)),g=qdigits(qe,Math.max(1,sg)),ex=qe.n?g.e-(sg-d2):0;
        s=(g.neg?'-':'')+g.s.slice(0,sg-d2)+'.'+g.s.slice(sg-d2)+'e'+(ex<0?'-':'+')+String(Math.abs(ex)).padStart(3,'0');
        s=s.padStart(w2);
      }
      else if(f.k==='b'){s=isBit(x)?x.b:Math.trunc(num(x)).toString(2);if(A.length)s=(s+' '.repeat(A[0])).slice(0,A[0])}
      else if(f.k==='p'){s=str(x)}
      else s=str(x);
      st.put(s);
    }
  }
  /* ---------- statements ---------- */
  function Goto(label,frame){this.label=label;this.frame=frame}
  function Ret(v){this.v=v}
  function Stop(){}
  function* runList(L,F,from){
    for(var i=from||0;i<L.length;i++){
      var s=L[i];
      if(tick())yield {};
      yield* one(s,F);
    }
  }
  function* one(s,F){
    if(!s)return;
    if(s.labels&&s.labels.length||s.k!=='assign'&&s.k!=='if'&&s.k!=='null')REG=null; /* a label may be reached from elsewhere; other statements use the registers */
    try{
      switch(s.k){
        case 'null':return;
        case 'assign':{yield* pre(s.pe||(s.pe=[s.e,s.targets.map(function(t){return t.args})]),F);var v=val(s.e,F); /* pe: what is evaluated first, made once */s.targets.forEach(function(t){
          if(t.d&&t.d.builtin&&t.name==='substr'){ /* substr as a pseudovariable */
            var base=t.args[0],cur2=str(get(base,F)),i=Math.trunc(num(val(t.args[1],F))),l=t.args.length>2?Math.trunc(num(val(t.args[2],F))):cur2.length-i+1;
            if(i<1||l<0||i+l-1>cur2.length)throw new RunErr('stringrange');
            var ins=(str(v)+' '.repeat(l)).slice(0,l);set(base,F,cur2.slice(0,i-1)+ins+cur2.slice(i-1+l));return;
          }
          set(t,F,v)});
          /* the value stays in the EAQ, as long as the operation left it, for the statements after this one to use in
             place of the stored variable (MR12.8: f = f/3; f = f*3 - 1 in float bin (27) gives -1.45519152e-011, the
             35-bit quotient, where f = f/3; put list (f); f = f*3 - 1 gives -3.72529030e-009) */
          var tv=isNum(v)&&v.fl&&v.bs==='b'&&v.q?s.targets.map(function(t){var x=!t.args&&!(t.d&&t.d.builtin)&&lookup(F,t.name);return x&&!x.a&&x.type==='float'&&x.base==='b'?x:null}):null; /* (looked for only when the value can stay) */
          if(tv&&tv.every(Boolean))REG={q:v.q,vars:(REG&&REG.q===v.q?REG.vars:[]).concat(tv)};
          else REG=null;
          return}
        case 'call':yield* callG(s.ref,F);return;
        case 'if':yield* pre(s.c,F);if(truth(val(s.c,F)))yield* one(s.then,F);else if(s.els)yield* one(s.els,F);return;
        case 'do':{
          if(!s.v&&!s.w&&!s.to&&!s.from){yield* block(s.body,F);return}
          if(!s.v){for(;;){yield* pre(s.w,F);if(!truth(val(s.w,F)))break;if(tick())yield {};yield* block(s.body,F)}return}
          yield* pre([s.by,s.to,s.from,s.v.args],F);
          var by=s.by?val(s.by,F):N(1),to=s.to?val(s.to,F):null;
          set(s.v,F,val(s.from,F));
          for(;;){
            var cv=num(get(s.v,F)),b=num(by);
            if(to!==null&&(b>=0?cv>num(to):cv<num(to)))break;
            if(s.w){yield* pre(s.w,F);if(!truth(val(s.w,F)))break}
            if(tick())yield {};
            yield* block(s.body,F);
            set(s.v,F,N(num(get(s.v,F))+b,by.fl));
          }
          return;
        }
        case 'goto':throw new Goto(s.label,F);
        case 'return':yield* pre(s.e,F);throw new Ret(s.e?val(s.e,F):undefined);
        case 'stop':throw new Stop();
        case 'put':{
          yield* pre(s.skip,F);
          if(s.page)st.put('\n');
          if(s.skip){var n=room(Math.trunc(num(val(s.skip,F))),MAXC);st.put('\n'.repeat(Math.max(1,n)))}
          if(s.mode==='edit'){yield* pre(fmtExprs(s.fmt),F);yield* editItems(s.items,s.fmt,F);return}
          for(var j=0;j<(s.mode==='list'||s.mode==='data'?s.items.length:0);j++){ /* each item evaluated as it is put */
            var e=s.items[j];yield* pre(e,F);
            if(s.mode==='data'){putItem(e.tok+'='+listForm(val(e,F)).trim()+';');continue}
            var x=val(e,F);if(x&&x.arr){x.arr.a.forEach(function(y){putItem(listForm(typed(x.arr,y)))})}else putItem(listForm(x));
          }
          return;
        }
        case 'get':{
          for(var k=0;k<s.items.length;k++){
            if(!inbuf.length){var l=yield {read:true};inbuf=String(l||'').split(/[\s,]+/).filter(function(x){return x})}
            if(!inbuf.length){k--;continue}
            yield* pre(s.items[k].args,F);
            var tok=inbuf.shift(),m=tok.match(/^"(.*)"$/);
            set(s.items[k],F,m?m[1]:/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(tok)?N(parseFloat(tok),/[.eE]/.test(tok)):tok);
          }
          return;
        }
      }
    }catch(e){
      if(e instanceof RunErr&&!e.line)e.line=s.line;
      throw e;
    }
  }
  var inbuf=[];
  function* block(L,F){ /* a do group's statements, and the gotos to its labels */
    var from=0;
    for(;;){
      REG=null;
      try{yield* runList(L,F,from);return}
      catch(e){
        if(e instanceof Goto&&e.frame===F){var k=findLabel(L,e.label);if(k>=0){from=k;continue}}
        throw e;
      }
    }
  }
  function findLabel(L,l){for(var i=0;i<L.length;i++)if(L[i]&&(L[i].labels||[]).indexOf(l)>=0)return i;return -1}
  function* procBody(pr,F){
    try{yield* block(pr.body,F)}
    catch(e){
      if(e instanceof Ret)return e.v;
      if(e instanceof Goto){throw new RunErr('error',['label not in block'])}
      throw e;
    }
  }
  var main=yield* Frame(prog,null);
  prog.params.forEach(function(p,i){if(main.vars[p])main.vars[p].v=conv(main.vars[p],args[i]===undefined?'':args[i])});
  try{
    yield* procBody(prog,main);
  }catch(e){
    if(e instanceof Stop)return;
    if(e instanceof RunErr&&e.link){
      st.flush();
      S.level++;
      M.err('Error:  Linkage error by '+where+'|'+((e.line*7+13)&511).toString(8)+' (line '+e.line+')');
      e.extra.forEach(function(x){M.err(x)});
      return;
    }
    throw e;
  }
}
var LISTW=10; /* list-directed output: a fixed number whose precision is not known, right-justified in ten columns */
function eForm(n){ /* float list-directed form, as 1.50000e+00 */
  if(n===0)return ' 0.00000e+00';
  var s=n.toExponential(5).replace(/e([+-])(\d)$/,'e$10$2');
  return (n<0?'':' ')+s;
}

/* =================================================================================================================
   FORTRAN
   ================================================================================================================= */
function ftCompile(lines,name){
  var D=[],stmts=[],labels={},fmts={};
  function diag(n,line,a,b){D.push({n:n,line:line,a:a,b:b})}
  /* statements: a line each; a label is the number it starts with; & at the end of a line goes on in the next */
  var L=[];
  lines.forEach(function(raw,i){
    var l=raw.replace(/\t/g,' ');
    if(/^[cC*](\s|$)/.test(l)||/^\s*$/.test(l)||/^\s*!/.test(l))return;
    l=l.replace(/!.*$/,'');
    if(L.length&&L[L.length-1].cont){L[L.length-1].t+=' '+l.trim();L[L.length-1].cont=/&\s*$/.test(l);if(L[L.length-1].cont)L[L.length-1].t=L[L.length-1].t.replace(/&\s*$/,'');return}
    var m=l.match(/^\s*(\d{1,5})\s+(.*)$/),cont=/&\s*$/.test(l);
    L.push({line:i+1,label:m?+m[1]:null,t:(m?m[2]:l.trim()).replace(/&\s*$/,''),cont:cont,src:raw});
  });
  if(!L.length){diag(1,0);return {prog:null,D:D}}
  var ended=false;
  L.forEach(function(s,idx){
    if(ended){return}
    var r=ftStmt(s,diag);
    if(!r)return;
    ftConsts(r,s.line,diag);
    r.line=s.line;r.label=s.label;
    if(s.label!==null){if(labels[s.label]!==undefined)diag(70,s.line,String(s.label));else labels[s.label]=stmts.length}
    if(r.k==='format'){if(s.label===null)diag(37,s.line);else fmts[s.label]=r.f;}
    stmts.push(r);
    if(r.k==='end')ended=true;
  });
  if(!ended)diag(140,L[L.length-1].line);
  /* labels referenced */
  function refd(l,line){if(labels[l]===undefined&&!refd[l]){refd[l]=true;D.push({n:12,line:0,a:String(l),late:true})}}
  stmts.forEach(function(s){
    if(s.k==='goto')refd(s.to,s.line);
    if(s.k==='do'&&s.end!==null)refd(s.end,s.line);
    if((s.k==='print'||s.k==='write'||s.k==='read')&&typeof s.fmt==='number'&&fmts[s.fmt]===undefined)refd(s.fmt,s.line);
    if(s.k==='if'&&s.then&&s.then.k==='goto')refd(s.then.to,s.line);
  });
  /* block ifs and do loops matched */
  var stack=[];
  stmts.forEach(function(s,i){
    if(s.k==='ifthen'){stack.push({k:'if',i:i,arms:[i]})}
    else if(s.k==='elseif'||s.k==='else'){var t=stack[stack.length-1];if(t&&t.k==='if')t.arms.push(i);else diag(102,s.line,'else')}
    else if(s.k==='endif'){var t2=stack.pop();if(!t2||t2.k!=='if')diag(102,s.line,'end if');else{t2.arms.push(i);t2.arms.forEach(function(a){stmts[a].arms=t2.arms})}}
    else if(s.k==='do'&&s.end===null){stack.push({k:'do',i:i})}
    else if(s.k==='enddo'){var t3=stack.pop();if(!t3||t3.k!=='do')diag(102,s.line,'end do');else{stmts[t3.i].endAt=i;s.start=t3.i}}
  });
  stmts.forEach(function(s,i){if(s.k==='do'&&s.end!==null){var e=labels[s.end];if(e!==undefined&&e<i)diag(8,s.line,String(s.end));s.endAt=e}});
  var worst=0;D.forEach(function(d){worst=Math.max(worst,(FMSG[d.n]||[3])[0])});
  return {prog:worst>=3?null:{stmts:stmts,labels:labels,fmts:fmts},D:D};
}
/* the floating constants of a statement, converted as the compiler converts them: rounded to the mantissa (63 bits
   double precision, 27 single), one of 2**127 or more is ERROR 121 and one under 2**-129 ERROR 122 (MR12.8's new_fortran:
   1.70141183460469231d38 compiles, 1.70141183460469232d38 and 1.0e39 overflow, 1.0d-99 underflows) */
function ftConsts(r,line,diag){
  var seen=[],BIG=Q(Z2**BigInt(127)),SMALL=Q(Z1,Z2**BigInt(129));
  (function walk(x){
    if(!x||typeof x!=='object'||seen.indexOf(x)>=0)return;
    seen.push(x);
    if(x.k==='num'&&x.real&&x.s){
      var q=qstr(x.s);if(!q.n)return;
      var b=qbits(q,x.dp?63:27,true);if(b.n<Z0)b=qneg(b);
      if(qcmp(b,BIG)>=0)diag(121,line,x.s);else if(qcmp(b,SMALL)<0)diag(122,line,x.s);
      return;
    }
    (Array.isArray(x)?x:Object.keys(x).map(function(k){return x[k]})).forEach(walk);
  })(r);
}
function ftStmt(s,diag){
  var t=s.t,low=t.toLowerCase(),m;
  try{
    /* an assignment: a name, perhaps subscripted, then = */
    if((m=t.match(/^([a-z][a-z0-9_$]*)\s*(\([^=]*\))?\s*=(?!=)(.*)$/i))&&!/^(do\s*\d|if\s*\()/i.test(t)&&!(/^do\s/i.test(t)&&/,/.test(m[3]))){
      return {k:'assign',lhs:fexpr(m[1]+(m[2]||'')),rhs:fexpr(m[3])};
    }
    if((m=low.match(/^(integer|real|double\s*precision|logical|character(?:\s*\*\s*\d+)?)\s+(.*)$/))){
      var ty=m[1].replace(/\s+/g,''),len=1,lm=ty.match(/character\*(\d+)/);if(lm){len=+lm[1];ty='character'}
      return {k:'decl',type:ty,len:len,items:splitTop(t.slice(t.length-m[2].length)).map(function(x){var mm=x.trim().match(/^([a-z][a-z0-9_$]*)(?:\s*\*\s*(\d+))?\s*(?:\((.*)\))?$/i);if(!mm)throw ['syntax',x];return {name:mm[1].toLowerCase(),len:mm[2]?+mm[2]:len,dims:mm[3]?splitTop(mm[3]).map(fexpr):null}})};
    }
    if((m=low.match(/^dimension\s+(.*)$/)))return {k:'decl',type:null,items:splitTop(t.slice(9)).map(function(x){var mm=x.trim().match(/^([a-z][a-z0-9_$]*)\s*\((.*)\)$/i);if(!mm)throw ['syntax',x];return {name:mm[1].toLowerCase(),dims:splitTop(mm[2]).map(fexpr)}})};
    if(/^(implicit|common|save|external|intrinsic|program|data)\b/.test(low))return {k:'null'};
    if((m=low.match(/^print\s*(\*|\d+)\s*(?:,(.*))?$/)))return {k:'print',fmt:m[1]==='*'?'*':+m[1],items:m[2]?splitTop(t.slice(t.indexOf(',')+1)).map(fexpr):[]};
    /* print, list: list-directed, as print * (MR12.8: print, x prints .165163625499400186D+39 for dexp (88.0d0)) */
    if((m=low.match(/^print\s*,(.*)$/)))return {k:'print',fmt:'*',items:splitTop(t.slice(t.indexOf(',')+1)).map(fexpr)};
    if((m=low.match(/^(write|read)\s*\(\s*([^,)]+)\s*(?:,\s*([^)]*))?\)\s*(.*)$/))){
      var f=m[3]===undefined?'*':m[3].trim().replace(/^fmt\s*=\s*/,'');
      return {k:m[1],unit:m[2],fmt:f==='*'?'*':/^\d+$/.test(f)?+f:f,items:m[4]?splitTop(t.slice(t.length-m[4].length)).map(fexpr):[]};
    }
    if((m=low.match(/^read\s*(\*|\d+)\s*(?:,(.*))?$/)))return {k:'read',fmt:m[1]==='*'?'*':+m[1],items:m[2]?splitTop(t.slice(t.indexOf(',')+1)).map(fexpr):[]};
    if((m=low.match(/^format\s*\((.*)\)\s*$/)))return {k:'format',f:fparse(t.slice(t.indexOf('(')+1,t.lastIndexOf(')')))};
    if((m=low.match(/^do\s*(\d+)?\s*,?\s*([a-z][a-z0-9_$]*)\s*=\s*(.*)$/))){
      var parts=splitTop(m[3]);
      if(parts.length<2)throw ['syntax','end of this statement'];
      return {k:'do',end:m[1]?+m[1]:null,v:m[2],from:fexpr(parts[0]),to:fexpr(parts[1]),by:parts[2]?fexpr(parts[2]):null};
    }
    if(/^do\s+while\s*\(/.test(low)){return {k:'dowhile',c:fexpr(t.slice(t.indexOf('(')))}}
    if(low==='continue')return {k:'null'};
    if((m=low.match(/^go\s*to\s*(\d+)$/)))return {k:'goto',to:+m[1]};
    if((m=low.match(/^(else\s*if)\s*(\(.*\))\s*then$/)))return {k:'elseif',c:fexpr(t.slice(t.indexOf('('),t.toLowerCase().lastIndexOf('then')))};
    if(/^if\s*\(/.test(low)){
      var close=matchParen(t,t.indexOf('('));
      if(close<0)throw ['syntax','end of this statement'];
      var c=fexpr(t.slice(t.indexOf('('),close+1)),rest=t.slice(close+1).trim();
      if(/^then$/i.test(rest))return {k:'ifthen',c:c};
      if(!rest)throw ['syntax','end of this statement'];
      var inner=ftStmt({t:rest,line:s.line},diag);
      return {k:'if',c:c,then:inner};
    }
    if(low==='else')return {k:'else'};
    if(/^end\s*if$/.test(low))return {k:'endif'};
    if(/^end\s*do$/.test(low))return {k:'enddo'};
    if(/^stop\b/.test(low))return {k:'stop'};
    if(/^pause\b/.test(low))return {k:'null'};
    if(low==='end')return {k:'end'};
    if(low==='return')return {k:'stop'};
    if((m=low.match(/^call\s+([a-z][a-z0-9_$]*)\s*(\(.*\))?$/)))return {k:'call',name:m[1],args:m[2]?splitTop(t.slice(t.indexOf('(')+1,t.lastIndexOf(')'))).map(fexpr):[]};
    var w=(low.match(/^[a-z]+/)||[''])[0];
    diag(32,s.line,w||t.split(/\s/)[0]);
    return null;
  }catch(e){
    if(Array.isArray(e)&&e[0]==='syntax'){diag(102,s.line,e[1]);return null}
    throw e;
  }
}
function matchParen(t,i){var d=0,q=null;for(var j=i;j<t.length;j++){var c=t[j];if(q){if(c===q)q=null;continue}if(c==='"'||c==="'"){q=c;continue}if(c==='(')d++;else if(c===')'){d--;if(!d)return j}}return -1}
function splitTop(s){var o=[],cur='',d=0,q=null;for(var i=0;i<s.length;i++){var c=s[i];if(q){cur+=c;if(c===q)q=null;continue}if(c==='"'||c==="'"){q=c;cur+=c;continue}if(c==='(')d++;if(c===')')d--;if(c===','&&!d){o.push(cur);cur='';continue}cur+=c}if(cur.trim()||o.length)o.push(cur);return o.filter(function(x){return x.trim()!==''||o.length===1})}
function fexpr(s){ /* a FORTRAN expression */
  var T=[],i=0,m;
  s=String(s);
  while(i<s.length){
    var c=s[i];
    if(/\s/.test(c)){i++;continue}
    if(c==='"'||c==="'"){var j=i+1,v='';for(;;){if(j>=s.length)throw ['syntax','end of this statement'];if(s[j]===c){if(s[j+1]===c){v+=c;j+=2;continue}break}v+=s[j++]}T.push({t:'str',v:v});i=j+1;continue}
    if((m=s.slice(i).match(/^\.(eq|ne|lt|le|gt|ge|and|or|not|eqv|neqv|true|false)\./i))){var w=m[1].toLowerCase();T.push(w==='true'||w==='false'?{t:'log',v:w==='true'}:{t:'op',v:'.'+w+'.'});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eEdD][+-]?\d+)?/))){T.push({t:'num',v:parseFloat(m[1]+(m[2]?'e'+m[2].slice(1):'')),real:/[.eEdD]/.test(m[0]),dp:/[dD]/.test(m[0]),s:m[0]});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^[a-z][a-z0-9_$]*/i))){T.push({t:'id',v:m[0].toLowerCase()});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^(\*\*|\/\/|==|\/=|<=|>=|[-+*\/(),<>])/))){T.push({t:'op',v:m[0]});i+=m[0].length;continue}
    throw ['syntax','the characters '+c];
  }
  var p=0;
  function peek(v){return T[p]&&T[p].t==='op'&&T[p].v===v}
  function need(v){if(peek(v)){p++;return}throw ['syntax',T[p]?T[p].v:'the end of this statement']}
  function prim(){
    var t=T[p++];
    if(!t)throw ['syntax','the end of this statement'];
    if(t.t==='num')return {k:'num',v:t.v,real:t.real,dp:t.dp,s:t.s};
    if(t.t==='str')return {k:'str',v:t.v};
    if(t.t==='log')return {k:'log',v:t.v};
    if(t.t==='op'&&t.v==='('){var e=or();need(')');return e}
    if(t.t==='op'&&(t.v==='-'||t.v==='+')){var a=mul();return {k:'un',op:t.v,a:a}}
    if(t.t==='op'&&t.v==='.not.'){return {k:'un',op:'.not.',a:cmp()}}
    if(t.t==='id'){var r={k:'ref',name:t.v,args:null};if(peek('(')){p++;r.args=[];if(!peek(')'))do{r.args.push(or())}while(peek(',')&&++p);need(')')}return r}
    throw ['syntax',t.v];
  }
  function pw(){var a=prim();if(peek('**')){p++;return {k:'bin',op:'**',a:a,b:un()}}return a}
  function un(){if(peek('-')||peek('+')){var o=T[p++].v;return {k:'un',op:o,a:pw()}}return pw()}
  function mul(){var a=un();while(peek('*')||peek('/')){var o=T[p++].v;a={k:'bin',op:o,a:a,b:un()}}return a}
  function add(){var a=mul();while(peek('+')||peek('-')){var o=T[p++].v;a={k:'bin',op:o,a:a,b:mul()}}return a}
  function cat(){var a=add();while(peek('//')){p++;a={k:'bin',op:'//',a:a,b:add()}}return a}
  var REL={'.eq.':'==','.ne.':'/=','.lt.':'<','.le.':'<=','.gt.':'>','.ge.':'>=','==':'==','/=':'/=','<':'<','<=':'<=','>':'>','>=':'>='};
  function cmp(){var a=cat();var t=T[p];if(t&&t.t==='op'&&REL[t.v]){p++;a={k:'bin',op:REL[t.v],a:a,b:cat()}}return a}
  function not(){if(peek('.not.')){p++;return {k:'un',op:'.not.',a:not()}}return cmp()}
  function and(){var a=not();while(peek('.and.')){p++;a={k:'bin',op:'.and.',a:a,b:not()}}return a}
  function or(){var a=and();while(peek('.or.')||peek('.eqv.')||peek('.neqv.')){var o=T[p++].v;a={k:'bin',op:o,a:a,b:and()}}return a}
  var e=or();
  if(p<T.length)throw ['syntax',T[p].v];
  return e;
}
function fparse(s){ /* a format: I F E A X L / and 'text', with counts and groups */
  var o=[],i=0;
  function list(){
    var L=[];
    for(;;){
      while(s[i]===' '||s[i]===',')i++;
      if(i>=s.length||s[i]===')')return L;
      if(s[i]==='/'){L.push({k:'/'});i++;continue}
      if(s[i]==='"'||s[i]==="'"){var q=s[i],v='';i++;while(i<s.length){if(s[i]===q){if(s[i+1]===q){v+=q;i+=2;continue}i++;break}v+=s[i++]}L.push({k:'lit',v:v});continue}
      var m=s.slice(i).match(/^(\d*)\s*([a-zA-Z(])/);
      if(!m)throw ['syntax',s.slice(i,i+1)];
      var rep=m[1]?+m[1]:1;i+=m[0].length;
      var c=m[2].toLowerCase();
      if(c==='('){var g=list();if(s[i]!==')')throw ['syntax','end of this statement'];i++;L.push({k:'group',rep:rep,items:g});continue}
      if(c==='h'){L.push({k:'lit',v:s.substr(i,rep)});i+=rep;continue}
      if(c==='x'){L.push({k:'x',n:rep});continue}
      if(c==='p'){L.push({k:'p',n:m[1]?+m[1]:0});continue}
      if(c==='t'){var tm=s.slice(i).match(/^\d+/);i+=tm?tm[0].length:0;L.push({k:'t',n:tm?+tm[0]:1});continue}
      var wm=s.slice(i).match(/^(\d+)(?:\.(\d+))?(?:[eE](\d+))?/);
      if(wm)i+=wm[0].length;
      var it={k:c,w:wm?+wm[1]:null,d:wm&&wm[2]!==undefined?+wm[2]:null};
      L.push(rep===1?it:{k:'group',rep:rep,items:[it]}); /* 5i4 as the group 5(i4): run so, not written out a billion times over */
    }
  }
  o=list();
  return o;
}
M.fortran=function(a){
  var paths=[];
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x.charAt(0)==='-'){
      if(/^-(table|tb|brief_table|bftb|list|ls|map|brief|bf|card|free|optimize|ot|subscriptrange|subrg|stringrange|strg|time|tm|ansi66|ansi77|check|ck|debug|db|round|truncate|tc|line_numbers|lnb|profile|pf|severity[1-4]|sv[1-4])$/.test(x))continue;
      M.err('fortran: Specified control argument is not accepted. "'+x+'"');return;
    }
    paths.push(x);
  }
  if(!paths.length){M.err('fortran: Usage: fortran source_path {-control_args}');return}
  var src=paths[0],r=M.path(/\.fortran$/.test(src)?src:src+'.fortran');
  if(r.err){M.bad('fortran',r.err,r.shown);return}
  if(!r.n){M.bad('fortran','Entry not found.',src);return}
  if(!M.can(r.n,'r')||r.n.type==='d'){M.bad('fortran','Incorrect access on entry.',src);return}
  M.charge(4);
  var lines=P.text(r.n),C=ftCompile(lines,r.name.replace(/\.fortran$/,''));
  var worst=0;
  C.D.sort(function(x,y){return (x.late?1:0)-(y.late?1:0)||x.line-y.line});
  var once={};
  C.D.forEach(function(d){
    var m=FMSG[d.n]||[3,''],sev=m[0];worst=Math.max(worst,sev);
    M.out('');
    M.out((sev===1?'WARNING ':'ERROR ')+d.n+', severity '+sev+(d.line?' on line '+d.line:''));
    if(d.n===121||d.n===122){if(once[d.n]){M.out(d.a);return}once[d.n]=true} /* print_once: the text the first time, then the constant alone */
    var k=0,args=[d.a,d.b];
    wrap(m[1].replace(/\^a/g,function(){var v=args[k++];return v===undefined?'':v}),79).forEach(function(l){M.out(l)});
  });
  if(worst>=3||!C.prog){M.err('fortran: Translation failed. '+r.name);return}
  objectFor(r.n,r.name,'fortran',C.prog);
};
function* ftRun(prog,st,where){
  var V=Object.create(null),steps=0,S2=prog.stmts,inbuf=[]; /* (no Object.prototype: a variable named constructor is a variable) */
  function decl(s){
    s.items.forEach(function(it){
      var ty=s.type||(V[it.name]&&V[it.name].type)||implicitType(it.name);
      var v={type:ty,len:room(it.len||1,MAXC)};
      if(it.dims){v.dims=it.dims.map(function(e){return Math.trunc(num(ev(e)))});var n=room(v.dims.reduce(function(a,b){return a*b},1)*(ty==='character'?Math.ceil(v.len/4):ty==='doubleprecision'?2:1),MAXW);v.a=[];for(var i=0;i<n;i++)v.a.push(zero(v))}
      else v.v=zero(v);
      V[it.name]=v;
    });
  }
  function implicitType(n){return /^[i-n]/.test(n)?'integer':'real'}
  function zero(v){return v.type==='character'?' '.repeat(v.len):v.type==='logical'?false:v.type==='doubleprecision'?D(Q(Z0)):0}
  function vr(n){if(!V[n])V[n]={type:implicitType(n),v:0};return V[n]}
  function num(x){if(typeof x==='number')return x;if(typeof x==='boolean')return x?1:0;if(x&&typeof x==='object')return x.n;var f=parseFloat(x);return isNaN(f)?0:f}
  function I(x){return {n:x,i:true}}
  function R(x,dp){return dp?D(qOf(x)):{n:x,i:false}}
  /* double precision: the exact value of the 63-bit mantissa (n is near it, for comparisons and loops) */
  function D(q){return {n:qval(q),i:false,dp:true,q:q}}
  function qOf(x){return x&&typeof x==='object'&&x.q?x.q:qnum(num(x))}
  function isDp(x){return !!(x&&typeof x==='object'&&x.dp)}
  function isInt(x){return x&&typeof x==='object'&&x.i}
  /* a value going into a variable: real keeps the first 27 bits of the mantissa and double precision the first 63
     (fst and dfst store the high part of the register, the rest cut off) */
  function store(v,x){
    if(v.type==='integer')return isDp(x)?Number(qtrunc(x.q)):Math.trunc(num(x));
    if(v.type==='character'){var s=typeof x==='string'?x:String(num(x));return (s+' '.repeat(v.len)).slice(0,v.len)}
    if(v.type==='logical')return typeof x==='boolean'?x:!!num(x);
    if(v.type==='doubleprecision')return D(qbits(qOf(x),63,false));
    return sgl(isDp(x)?qval(qbits(x.q,27,false)):num(x),false);
  }
  function wrapv(v,x){if(v.type==='integer')return I(x);if(v.type==='character'||v.type==='logical')return x;if(v.type==='doubleprecision')return x&&x.q?x:D(qOf(x));return R(x)}
  function idx(v,args){
    var subs=args.map(function(a){return Math.trunc(num(ev(a)))}),k=0,m=1;
    for(var i=0;i<subs.length;i++){if(subs[i]<1||subs[i]>v.dims[i])throw new RunErr('subscriptrange');k+=(subs[i]-1)*m;m*=v.dims[i]}
    return k;
  }
  function intr(n,A){
    var a=A.map(ev),x=a[0];
    /* the double-precision library: the d names, and the generic names given a double-precision argument; the result
       is the exact value cut to 63 bits (MR12.8: dsqrt(2.0d0) .141421356237309505D+01, dsin(1.0d0) .841470984807896507D+00) */
    var dn=n.charAt(0)==='d'&&P.has(DPF,n.slice(1))?n.slice(1):a.some(isDp)&&P.has(DPF,n)?n:null;
    if(dn!==null&&x!==undefined){
      var q=qOf(x),q2=a.length>1?qOf(a[1]):null;
      switch(dn){
        case 'sqrt':if(q.n<Z0)throw new RunErr('error',['dsqrt: argument is negative']);return D(qbits(QM.sqrt(q),63,true)); /* the square root rounded, the others cut */
        case 'exp':{var dx=DX(q);if(!dx)ovf(Infinity,'double_exponential_');return D(dx)}
        case 'log':case 'alog':if(q.n<=Z0)throw new RunErr('error',['dlog: argument is zero or negative']);return D(qbits(QM.log(q),63,false));
        case 'log10':case 'alog10':if(q.n<=Z0)throw new RunErr('error',['dlog10: argument is zero or negative']);return D(qbits(qdiv(QM.log(q),qln10()),63,false));
        case 'sin':return D(qbits(QM.sin(q),63,false));case 'cos':return D(qbits(QM.cos(q),63,false));
        case 'tan':return D(qbits(QM.tan(q),63,false));
        case 'atan':return D(qbits(QM.atan(q),63,false));
        case 'abs':return D(q.n<Z0?qneg(q):q);
        case 'mod':{if(!q2.n)throw new RunErr('zerodivide');var t=qtrunc(qdiv(q,q2));return D(qbits(qsub(q,qmul(Q(t),q2)),63,false))}
        case 'int':return D(Q(qtrunc(q)));
        case 'nint':{var h=qadd(q,Q(q.n<Z0?-Z1:Z1,Z2));return D(Q(qtrunc(h)))}
        case 'sign':return D(q2.n<Z0?(q.n<Z0?q:qneg(q)):(q.n<Z0?qneg(q):q));
        case 'max':case 'max1':case 'min':case 'min1':{var best=qOf(a[0]),mx=dn.charAt(1)==='a';for(var i=1;i<a.length;i++){var c=qcmp(qOf(a[i]),best);if(mx?c>0:c<0)best=qOf(a[i])}return D(best)}
      }
    }
    switch(n){
      case 'dble':return D(qOf(x));
      case 'sngl':return R(qval(qbits(qOf(x),27,false)));
      case 'idint':return I(isDp(x)?Number(qtrunc(x.q)):Math.trunc(num(x)));
      case 'idnint':return I(Math.round(num(x)));
      case 'mod':{var b=num(a[1]);if(b===0)throw new RunErr('zerodivide');var r=num(x)%b;return isInt(x)&&isInt(a[1])?I(r):R(r)}
      case 'abs':case 'iabs':return isInt(x)?I(Math.abs(num(x))):R(Math.abs(num(x)));
      case 'sqrt':{if(num(x)<0)throw new RunErr('error',['sqrt: argument is negative']);return R(Math.sqrt(num(x)))}
      case 'sin':return R(Math.sin(num(x)));case 'cos':return R(Math.cos(num(x)));case 'tan':return R(Math.tan(num(x)));
      case 'atan':return R(Math.atan(num(x)));case 'exp':return R(ovf(Math.exp(num(x)),'exponential_'));
      case 'alog':case 'log':return R(Math.log(num(x)));case 'alog10':case 'log10':return R(Math.log10(num(x)));
      case 'int':case 'ifix':return I(isDp(x)?Number(qtrunc(x.q)):Math.trunc(num(x)));case 'nint':return I(Math.round(num(x)));
      case 'real':case 'float':return R(isDp(x)?qval(qbits(x.q,27,false)):num(x));
      case 'max':case 'max0':case 'amax1':{var m=Math.max.apply(null,a.map(num));return a.every(isInt)?I(m):R(m)}
      case 'min':case 'min0':case 'amin1':{var m2=Math.min.apply(null,a.map(num));return a.every(isInt)?I(m2):R(m2)}
      case 'len':return I(String(x).length);
      case 'index':return I(String(x).indexOf(String(a[1]))+1);
      case 'char':return String.fromCharCode(num(x));case 'ichar':return I(String(x).charCodeAt(0)||0);
    }
    return undefined;
  }
  /* double-precision arithmetic in the AQ register: sums, differences and products keep 71 bits of mantissa until the
     value is stored; dfdv gives a 63-bit quotient. The bits beyond are cut off, as the DPS-8 does (MR12.8: x = 1.0d0/3.0d0
     then x*3.0d0 - 1.0d0 prints -.542101086242752217D-19) */
  function dpArith(op,a,b,intPow){
    switch(op){
      case '+':return D(qbits(qadd(a,b),71,false));
      case '-':return D(qbits(qsub(a,b),71,false));
      case '*':return D(qbits(qmul(a,b),71,false));
      case '/':if(!b.n)throw new RunErr('zerodivide');return D(qbits(qdiv(a,b),63,false));
      case '**':{
        if(intPow&&b.d===Z1){var k=b.n<Z0?-b.n:b.n,r=Q(Z1),base=a;if(k>BigInt(4096))k=BigInt(4096);for(;k>Z0;k>>=Z1){if(k&Z1)r=qbits(qmul(r,base),71,false);base=qbits(qmul(base,base),71,false)}if(b.n<Z0){if(!r.n)throw new RunErr('zerodivide');r=qdiv(Q(Z1),r)}return D(qbits(r,63,false))}
        if(a.n<=Z0){if(!a.n)return D(Q(Z0));throw new RunErr('error',['dexp: argument is negative'])}
        return D(qbits(QM.exp(qmul(b,QM.log(a))),63,false));
      }
    }
  }
  function ev(e){
    switch(e.k){
      case 'num': /* a constant is converted when the program is compiled, to the nearest value the mantissa holds */
        if(!e.real)return I(e.v);
        if(!e.c)e.c=e.dp?D(qbits(qstr(e.s||String(e.v)),63,true)):R(qval(qbits(qstr(e.s||String(e.v)),27,true)));
        return e.c;
      case 'str':return e.v;
      case 'log':return e.v;
      case 'un':{var a=ev(e.a);if(e.op==='.not.')return !truth(a);return e.op==='-'?(isInt(a)?I(-num(a)):isDp(a)?D(qneg(a.q)):R(-num(a))):a}
      case 'bin':{
        var x=ev(e.a),y=ev(e.b);
        if(e.op==='//')return String(x)+String(y);
        if(e.op==='.and.')return truth(x)&&truth(y);if(e.op==='.or.')return truth(x)||truth(y);
        if(e.op==='.eqv.')return truth(x)===truth(y);if(e.op==='.neqv.')return truth(x)!==truth(y);
        if(/^(==|\/=|<|<=|>|>=)$/.test(e.op)){
          var p=typeof x==='string'?x:num(x),q=typeof y==='string'?y:num(y);
          if(isDp(x)||isDp(y)){p=qcmp(qOf(x),qOf(y));q=0}
          return {'==':p===q,'/=':p!==q,'<':p<q,'<=':p<=q,'>':p>q,'>=':p>=q}[e.op];
        }
        var ii=isInt(x)&&isInt(y),u=num(x),w=num(y),r;
        if(isDp(x)||isDp(y))return dpArith(e.op,qOf(x),qOf(y),isInt(y));
        switch(e.op){
          case '+':r=u+w;break;case '-':r=u-w;break;case '*':r=u*w;break;
          case '/':if(w===0)throw new RunErr(ii?'zerodivide':'zerodivide');r=ii?Math.trunc(u/w):sgl(u/w,false);break; /* fdv: a 27-bit quotient */
          case '**':r=Math.pow(u,w);if(ii)r=Math.trunc(r);else ovf(r,isInt(y)?'single_power_integer_':null);break;
        }
        if(ii&&Math.abs(r)>34359738367)throw new RunErr('fixedoverflow');
        return ii?I(r):R(r,isDp(x)||isDp(y));
      }
      case 'ref':{
        var v=V[e.name];
        if(e.args&&(!v||!v.a)){var f=intr(e.name,e.args);if(f!==undefined)return f;throw new RunErr('Linkage error',['referencing '+e.name+'|'+e.name,'Segment not found.'])}
        v=vr(e.name);
        var x2=v.a?v.a[idx(v,e.args||[])]:v.v;
        return wrapv(v,x2);
      }
    }
  }
  function truth(x){return typeof x==='boolean'?x:!!num(x)}
  function assign(lhs,x){var v=vr(lhs.name);if(v.a)v.a[idx(v,lhs.args||[])]=store(v,x);else v.v=store(v,x)}
  /* list-directed and formatted output */
  function listItem(x){
    if(typeof x==='string')return x;
    if(typeof x==='boolean')return x?' T':' F';
    if(isInt(x))return String(x.n).padStart(FTLIST_I);
    return isDp(x)?ftDouble(x.q):ftReal(x.n);
  }
  function fmtOut(F,items,cc){ /* cc: write's records, whose first character is carriage control and is not printed
      (MR12.8: write with ("ab", 1x, "cd") prints "b cd"; print with the same format prints all of it) */
    var line='',k=0,scale=0,work=0;
    function out(){st.put((cc?line.slice(1):line)+'\n');line=''}
    /* a record longer than a segment holds, or a format that goes round more than that many times (1000000000(1x), groups
       in groups), is the storage condition, as put edit's is, and not a tab that never comes back */
    function run(L){
      for(var i=0;i<L.length;i++){
        var f=L[i];
        room(++work,MAXC);
        if(f.k==='group'){for(var r=0;r<f.rep;r++){room(++work,MAXC);if(run(f.items)===false)return false}continue}
        if(f.k==='lit'){line+=f.v;room(line.length,MAXC);continue}
        if(f.k==='x'){line+=' '.repeat(room(f.n,MAXC-line.length));continue}
        if(f.k==='p'){scale=f.n;continue}
        if(f.k==='t'){line=(line+' '.repeat(room(f.n,MAXC))).slice(0,f.n-1);continue}
        if(f.k==='/'){out();continue}
        if(k>=items.length)return false;
        var x=items[k++],w=f.w===null?null:room(f.w,MAXC),s;
        if(f.k==='i'){s=String(Math.trunc(num(x)));if(w===null)w=s.length;s=s.length>w?'*'.repeat(w):s.padStart(w)}
        else if(f.k==='f'||f.k==='e'||f.k==='d'||f.k==='g'){
          s=ftEdit(f.k,qOf(x),w,f.d===null?(f.k==='f'?0:6):f.d,scale);
        }
        else if(f.k==='a'){s=typeof x==='string'?x:String(listItem(x));if(w!==null)s=s.length>w?s.slice(0,w):s.padStart(w)}
        else if(f.k==='l'){s=truth(x)?'T':'F';if(w)s=s.padStart(w)}
        else s=String(listItem(x));
        line+=s;room(line.length,MAXC);
      }
      return true;
    }
    var guard=0;
    for(;;){
      var r=run(F);
      if(k>=items.length||r===false||!items.length||++guard>1000)break;
      out(); /* the format starts again on a new record */
    }
    out();
  }
  function fmtOf(s){return s.fmt==='*'?'*':typeof s.fmt==='number'?prog.fmts[s.fmt]:fparse(String(s.fmt).replace(/^['"(]+|['")]+$/g,''))}
  function* exec(){
    var pc=0,doStack=[];
    while(pc<S2.length){
      if(++steps%2000===0)yield {};
      var s=S2[pc];
      try{
        var r=yield* step(s,pc);
        if(r==='stop')return;
        pc=r===undefined?pc+1:r;
      }catch(e){if(e instanceof RunErr&&!e.line)e.line=s.line;throw e}
    }
    function* step(s,pc){
      switch(s.k){
        case 'null':case 'format':case 'else':case 'endif':break;
        case 'decl':decl(s);break;
        case 'assign':assign(s.lhs,ev(s.rhs));break;
        case 'end':case 'stop':return 'stop';
        case 'goto':return prog.labels[s.to];
        case 'if':if(truth(ev(s.c))){var r=yield* step(s.then,pc);return r}break;
        case 'ifthen':case 'elseif':{
          if(s.k==='elseif'){return s.arms[s.arms.length-1]+1} /* reached by falling out of an arm */
          var arms=s.arms;
          if(truth(ev(s.c)))break;
          for(var a=1;a<arms.length;a++){
            var t=S2[arms[a]];
            if(t.k==='elseif'){if(truth(ev(t.c)))return arms[a]+1;continue}
            if(t.k==='else')return arms[a]+1;
            if(t.k==='endif')return arms[a]+1;
          }
          break;
        }
        case 'do':{
          var v=vr(s.v),from=ev(s.from),to=num(ev(s.to)),by=s.by?num(ev(s.by)):1;
          if(by===0)throw new RunErr('error',['do loop increment is zero']);
          v.v=store(v,from);
          var count=Math.max(0,Math.floor((to-num(from)+by)/by));
          s.count=count;
          if(count===0)return s.endAt+1;
          doStack.push(s);
          break;
        }
        case 'enddo':{var d=S2[s.start];var vv=vr(d.v);d.count--;if(d.count>0){vv.v=store(vv,num(vv.v)+(d.by?num(ev(d.by)):1));return s.start+1}break}
        case 'dowhile':break;
        case 'print':case 'write':{
          var items=[];s.items.forEach(function(e){var x=ev(e.k==='ref'&&!e.args&&V[e.name]&&V[e.name].a?{k:'ref',name:e.name,args:null}:e);items.push(x)});
          if(s.items.length===1&&s.items[0].k==='ref'&&V[s.items[0].name]&&V[s.items[0].name].a&&!s.items[0].args)items=V[s.items[0].name].a.map(function(x){return wrapv(V[s.items[0].name],x)});
          var F=fmtOf(s);
          if(F==='*'){st.put(items.map(listItem).join('')+'\n')} /* each item right after the last: text with no blank before it */
          else{
            fmtOut(F,items,s.k==='write');
          }
          break;
        }
        case 'read':{
          for(var k=0;k<s.items.length;k++){
            if(!inbuf.length){var l=yield {read:true};inbuf=String(l||'').split(/[\s,]+/).filter(function(x){return x})}
            if(!inbuf.length){k--;continue}
            var tok=inbuf.shift(),it=s.items[k],vv2=vr(it.name);
            var val=vv2.type==='character'?tok.replace(/^['"]|['"]$/g,''):vv2.type==='logical'?/^\.?t/i.test(tok):parseFloat(tok)||0;
            assign(it,vv2.type==='integer'?I(val):val);
          }
          break;
        }
        case 'call':{
          var r2=M.path(s.name);
          throw new RunErr('Linkage error',['referencing '+s.name+'|'+s.name,'Segment not found.']);
        }
      }
      /* the end of a labelled do loop */
      if(s.label!==null){
        for(var j=doStack.length-1;j>=0;j--){
          var dd=doStack[j];
          if(dd.end===s.label){
            var w2=vr(dd.v);dd.count--;
            if(dd.count>0){w2.v=store(w2,num(w2.v)+(dd.by?num(ev(dd.by)):1));doStack.length=j+1;return S2.indexOf(dd)+1}
            w2.v=store(w2,num(w2.v)+(dd.by?num(ev(dd.by)):1));
            doStack.splice(j,1);
          }
        }
      }
      return undefined;
    }
  }
  try{yield* exec()}
  catch(e){
    if(e instanceof RunErr&&e.name==='Linkage error'){
      st.flush();S.level++;
      M.err('Error:  Linkage error by '+where+'|'+((e.line*7+13)&511).toString(8)+' (line '+e.line+')');
      e.extra.forEach(function(x){M.err(x)});
      return;
    }
    throw e;
  }
}
var FTLIST_I=16; /* list-directed output: an integer right-justified in sixteen columns */
var DPF={sqrt:1,exp:1,log:1,log10:1,sin:1,cos:1,tan:1,atan:1,abs:1,mod:1,int:1,nint:1,sign:1,max:1,max1:1,min:1,min1:1,alog:1,alog10:1};
function sgl(n,round){ /* a single-precision value: 27 bits of mantissa, cut off or rounded */
  if(!n||!isFinite(n))return n;
  var a=Math.abs(n),e2=Math.floor(Math.log2(a))+1,m=a/Math.pow(2,e2);
  if(m>=1){m/=2;e2++}else if(m<0.5){m*=2;e2--}
  m=(round?Math.round(m*134217728):Math.floor(m*134217728))/134217728;
  return (n<0?-1:1)*m*Math.pow(2,e2);
}
function dExp(e,letter,w){return letter+(e<0?'-':'+')+String(Math.abs(e)).padStart(w||2,'0')}
function ftReal(n){ /* a real in list-directed output: always in E-form, .xxxxxxxxE+yy in sixteen columns, eight digits
   rounded (MR12.8: 1.0/3.0*3.0 - 1.0 prints -.37252903E-08, 2.0/3.0 .66666666E+00) */
  if(n===0)return '.00000000E+00'.padStart(16);
  var g=qdigits(qnum(n),8);
  return ((g.neg?'-':'')+'.'+g.s+dExp(g.e,'E')).padStart(16);
}
function ftDouble(q){ /* double precision in list-directed output: .xxxxxxxxxxxxxxxxxxD+yy, the 63-bit value rounded to
   eighteen digits, in twenty-six columns (MR12.8: 2.0d0/3.0d0 prints .666666666666666667D+00) */
  if(!q.n)return '.000000000000000000D+00'.padStart(26);
  var g=qdigits(q,18);
  return ((g.neg?'-':'')+'.'+g.s+dExp(g.e,'D')).padStart(26);
}
/* formatted output of a real or double-precision value, from its exact value: F, E, D and G, with a scale factor
   for E and D (MR12.8: f22.18 of 2.0d0/3.0d0 is "  0.666666666666666667", 1pd25.15 of 1.0d0/7.0d0
   "    1.428571428571429D-01", g20.10 of 0.5d0 "     .5000000000    ") */
function ftEdit(k,q,w,d,scale){
  var s;
  if(k==='f'){
    var f=qfixed(q,d),neg=q.n<Z0&&/[1-9]/.test(f.i+f.f);
    s=(neg?'-':'')+(f.i==='0'?'0':f.i)+'.'+f.f;
    if(w!==null&&s.length>w&&f.i==='0')s=(neg?'-':'')+'.'+f.f;
  }else if(k==='g'){
    var a=q.n<Z0?qneg(q):q,n=q.n?qdigits(q,d).e:0;
    if(q.n&&qcmp(a,qstr('0.1'))>=0&&n<=d){
      var f2=qfixed(q,d-n),neg2=q.n<Z0;
      s=(neg2?'-':'')+(f2.i==='0'?'':f2.i)+'.'+f2.f+'    ';
    }else return ftEdit('e',q,w,d,scale);
  }else{ /* e and d */
    var L=k==='d'?'D':'E',sc=scale||0,nd=sc>0?d+1:d+sc,g=qdigits(q,Math.max(1,nd)),ex=q.n?g.e-sc:0,dig=q.n?g.s:'0'.repeat(Math.max(1,nd));
    var mant=sc>0?dig.slice(0,sc)+'.'+dig.slice(sc):'0.'+'0'.repeat(-sc)+dig.slice(0,d+sc);
    s=(g.neg?'-':'')+mant+dExp(ex,L);
    if(w!==null&&s.length>w&&sc<=0)s=(g.neg?'-':'')+mant.slice(1)+dExp(ex,L);
  }
  if(w===null)return s;
  return s.length>w?'*'.repeat(w):s.padStart(w);
}

/* ---------- the commands ---------- */
M.compile=function(which,a){if(which==='pl1')M.pl1(a);else M.fortran(a)};
});
