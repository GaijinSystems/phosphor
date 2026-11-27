/* PHOSPHOR-9 terminal: machine "bsd-1987", the Fortran 77 compiler f77 and the programs it makes, loaded the first time it runs
   (later.js). f77 (usr.bin/f77: the driver f77.c and its first pass f77pass1) compiles a subset of Fortran 77 and says what the real
   one says as it does: each file's name, each program unit's (MAIN, the subroutines and functions, BLOCK DATA), and its errors and
   warnings, with their words and the line each is on (lex.c, gram.*, error.c, proc.c, exec.c, expr.c, setfmt.c); then ld's
   Undefined: list, or the a.out. The subset: the fixed form (a tab in the label field, & and C or * comments, columns past 72
   ignored), PROGRAM, SUBROUTINE, FUNCTION (typed or not), BLOCK DATA, statement functions, INTEGER (*2, *4), REAL (*4, *8),
   DOUBLE PRECISION, COMPLEX, DOUBLE COMPLEX, LOGICAL, CHARACTER*n, DIMENSION (adjustable and assumed size too), PARAMETER, COMMON,
   EQUIVALENCE, DATA, IMPLICIT (UNDEFINED too; IMPLICIT NONE is a syntax error to it, as to the real one), EXTERNAL, INTRINSIC,
   SAVE, assignment, the logical, arithmetic and block IF, DO, GO TO (plain, computed and assigned) with ASSIGN, CONTINUE, CALL,
   RETURN, STOP, PAUSE, END, READ, WRITE and PRINT with a FORMAT, a format in a string, list-directed (*) or unformatted,
   internal files, OPEN, CLOSE, REWIND, BACKSPACE, ENDFILE, the intrinsic functions, and libF77's and libU77's rand, irand,
   drand, iargc, getarg and exit, INQUIRE, direct access (OPEN with ACCESS='DIRECT' and RECL=, READ and WRITE with REC=),
   formatted and unformatted, ENTRY and NAMELIST (wsnmle.c, rsnmle.c). The code f77 -S lists and -c assembles is f77gen.js's.
   An a.out keeps the source it was made from (P.bsdAout) and runs it again with this file's run-time (P.bsdRun.f77), a port of
   libI77 and libF77: list-directed and formatted output and input (lwrite.c, lread.c, wrtfmt.c, rdfmt.c, fmt.c, dofio.c, with
   ecvt.c's conversions), the files (open.c, close.c: unit n is the file fort.n), and the run-time's own words for what goes wrong
   (err.c, f_errlist.c, main.c's signals, s_stop.c, s_paus.c, s_rnge.c, c_div.c). Integers are 32 bits and wrap; REAL is the VAX's F
   floating point and DOUBLE PRECISION has the same range: an overflow or a division by zero is the floating exception the VAX
   gives, an integer division by zero too, and what the math library cannot do is its reserved operand. A program runs in slices,
   so that a loop never holds up the page and ^C stops it. An object file is what as makes of the code f77gen.js generates (its
   size and nm as the real ones); the size of an a.out is reckoned from what it holds, near the real ones, not exact.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   The messages, and the logic of the routines ported here, are 4.3BSD's, under the Regents' licence:

   Copyright (c) 1980, 1983, 1985, 1986 The Regents of the University of California. All rights reserved.

   Redistribution and use in source and binary forms, with or without modification, are permitted provided that the
   following conditions are met:
   1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following
      disclaimer.
   2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following
      disclaimer in the documentation and/or other materials provided with the distribution.
   3. Neither the name of the University nor the names of its contributors may be used to endorse or promote products
      derived from this software without specific prior written permission.

   THIS SOFTWARE IS PROVIDED BY THE REGENTS AND CONTRIBUTORS ``AS IS'' AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
   LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL
   THE REGENTS OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
   (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
   INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
   NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH
   DAMAGE. */
(function(P){
'use strict';
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function err(t){P.typeLine(t,'err')}
function open(t){return Object.assign([t],{open:true})} /* text with no newline after it: a prompt */
var GL='\u0002'; /* the compiler's mark around a string (lex.c MYQUOTE), kept in a FORMAT's text as the run-time's GLITCH */

/* ================================================================================================================
   The VAX's numbers: REAL is F floating (24 bits), DOUBLE PRECISION D floating, both below 2^127; integers 32 bits
   ================================================================================================================ */
var TOP=Math.pow(2,127),BOT=Math.pow(2,-128);
function Sig(sig,msg){this.sig=sig;this.msg=msg} /* a signal the program dies of (main.c sigdie) */
function fpe(k){return new Sig(8,'Arithmetic Exception: '+k)}
function rop(){return new Sig(4,'Illegal operand')} /* a reserved operand, what the math library gives for what it cannot do */
function fr(x){ /* a REAL result */
  var r=Math.fround(x);
  if(r!==r)throw rop();
  if(Math.abs(r)>=TOP)throw fpe('Floating point overflow');
  return r!==0&&Math.abs(r)<BOT?0:r;
}
function dr(x){
  if(x!==x)throw rop();
  if(Math.abs(x)>=TOP)throw fpe('Floating point overflow');
  return x!==0&&Math.abs(x)<BOT?0:x;
}
function trunc(x){return x<0?Math.ceil(x):Math.floor(x)}
function idiv(a,b){if(b===0)throw fpe('Integer divide by 0');return trunc(a/b)|0}
function i32(x){if(x!==x)return 0;if(!isFinite(x)||Math.abs(x)>=2147483648)return Number(BigInt.asIntN(32,BigInt(isFinite(x)?trunc(x):0)));return trunc(x)|0} /* a float to an integer */

/* ecvt and fcvt (libc/vax/gen/ecvt.c cvt): the digits, the place of the point, the sign */
function modf(x){var i=trunc(x);return [x-i,i]}
function cvt(arg,nd,eflag){
  var NDIG=80,r2=0,sign=0,b=[],p=0,m,fj;
  if(nd<0)nd=0;if(nd>=NDIG-1)nd=NDIG-2;
  if(typeof arg!=='number'||!isFinite(arg))arg=0;
  if(arg<0){sign=1;arg=-arg}
  m=modf(arg);arg=m[0];var fi=m[1];
  if(fi!==0){
    var t=[];
    while(fi!==0){m=modf(fi/10);fi=m[1];t.unshift(Math.floor((m[0]+.03)*10)+48);r2++}
    b=t;p=b.length;
  }else if(arg>0){while((fj=arg*10)<1){arg=fj;r2--}}
  var p1=nd;if(!eflag)p1+=r2;
  var dp=r2;
  if(p1<0)return {s:'',dp:dp,sign:sign};
  while(p<=p1&&p<NDIG){arg*=10;m=modf(arg);arg=m[0];b[p++]=m[1]+48}
  if(p1>=NDIG)return {s:String.fromCharCode.apply(null,b.slice(0,NDIG-1)),dp:dp,sign:sign};
  p=p1;b[p1]+=5;
  while(b[p1]>57){
    b[p1]=48;
    if(p1>0)++b[--p1];
    else{b[p1]=49;dp++;if(!eflag){if(p>0)b[p]=48;p++}}
  }
  return {s:String.fromCharCode.apply(null,b.slice(0,p)),dp:dp,sign:sign};
}

/* ---------- the edit descriptors as libI77 writes them (wrtfmt.c): each gives the text of its field ---------- */
function stars(w){return '*'.repeat(Math.max(0,w))}
function wrtIM(x,w,m,o){
  if(x===0&&m===0)return ' '.repeat(w);
  var s=x===-2147483648?'2147483648':String(Math.abs(x)),sign=x<0,xs=sign||o.cplus?1:0;
  if(s.length+xs>w||m+xs>w)return stars(w);
  var spare=s.length>=m?w-s.length-xs:w-m-xs;
  return ' '.repeat(Math.max(0,spare))+(sign?'-':o.cplus?'+':'')+'0'.repeat(Math.max(0,m-s.length))+s;
}
function wrtF(x,w,d,o,cbl){
  var scale=o.scale||0,cblank=cbl!==undefined?cbl:o.cblank,i;
  if(scale&&x!==0){if(scale>0)for(i=0;i<scale;i++)x*=10;else for(i=0;i<-scale;i++)x/=10}
  var c=cvt(x,d,0),s=c.s,dp=c.dp,k=0,out='';
  var delta=1+(c.sign||o.cplus?1:0),nf=w-(d+delta+(dp>0?dp:0));
  if(nf<0)return stars(w);
  if(nf>0)out+=' '.repeat(Math.max(0,nf-(dp<=0?1:0)));
  if(c.sign)out+='-';else if(o.cplus)out+='+';
  if(dp>0){for(i=0;i<dp;i++)out+=s.charAt(k++)}
  else if(nf>0)out+='0';
  out+='.';
  for(i=0;i<-dp&&i<d;i++)out+='0';
  for(;i<d;i++){if(x===0&&!cblank)out+=' ';else if(k<s.length)out+=s.charAt(k++);else out+='0'}
  return out;
}
function wrtE(x,w,d,e,ch,o){
  var scale=o.scale||0,i,out='';
  if(x===0){
    out=wrtF(x,w-(e+2),d,{scale:scale,cplus:o.cplus},1)+ch+'+';
    for(i=0;i<e;i++)out+='0';
    return out;
  }
  var dd;
  if(scale>0){dd=d+1;d=dd-scale}else dd=d+scale;
  if(dd<=0||d<0)return stars(w);
  var c=cvt(x,dd,1),s=c.s,k=0,dp=c.dp;
  var delta=3+e;if(c.sign||o.cplus)delta++;
  var pad=w-(delta+d)-(scale>0?scale:0);
  if(pad<0)return stars(w);
  out+=' '.repeat(Math.max(0,pad-(scale<=0?1:0)));
  if(c.sign)out+='-';else if(o.cplus)out+='+';
  if(scale<=0&&pad)out+='0';
  if(scale<0&&scale>-d){out+='.';for(i=0;i<-scale;i++)out+='0';for(i=0;i<d+scale;i++)out+=s.charAt(k++)}
  else{if(scale>0)for(i=0;i<scale;i++)out+=s.charAt(k++);out+='.';for(i=0;i<d;i++)out+=s.charAt(k++)}
  dp-=scale;
  var ex=String(Math.abs(dp)),pl=ex.length;
  if(pl>e){if(pl>++e){out+=ch;for(i=0;i<e;i++)out+='*';return out}}
  else out+=ch;
  out+=dp<0?'-':'+';
  for(i=0;i<e-pl;i++)out+='0';
  return out+ex;
}
function wrtG(x,w,d,e,o){
  var up=1,i,a=Math.abs(x);
  if(x===0||a>=0.1){
    for(i=x===0?d:0;i<=d;i++,up*=10){
      if(x!==0&&a>=up)continue;
      return wrtF(x,w-(e+2),d-i,{scale:0,cplus:o.cplus,cblank:o.cblank})+' '.repeat(e+2);
    }
  }
  return wrtE(x,w,d,e,'e',o);
}
function wrtL(v,w){return ' '.repeat(Math.max(0,w-1))+(v?'t':'f')}
function wrtAW(s,w,len){var o='';while(w>len){w--;o+=' '}return o+s.slice(0,Math.max(0,w))}

/* ---------- list-directed output (lwrite.c, lio.h): each item with its own blanks, a new line before one that would pass column 80 ---------- */
function lwF(x,dbl){
  if(x===0)return '  0.';
  var a=Math.abs(x),FD=dbl?14:6,FW=FD+4,d;
  if(a>=Math.pow(10,FD)||a<0.1)return wrtE(x,FW+4,FD-1,2,dbl?'d':'e',{scale:1});
  for(d=FD;a>=1.0;a/=10.0,d--);
  return wrtF(x,FW,d,{scale:0});
}
function lwItem(v,ty){ /* the text, and the width chk_len wants room for */
  switch(ty){
    case 'i':case 'h':{var t='  '+v;return [t,t.length]}
    case 'r':case 'd':{var f=lwF(v,ty==='d');return [f,f.length]}
    case 'c':case 'z':{
      var dz=ty==='z',a=lwF(v[0],dz),b=lwF(v[1],dz);
      return ['  ('+a+','+b+')',a.length+b.length+5];
    }
    case 'l':return [wrtL(v,3),3];
    case 's':return ['  '+v,v.length+2];
  }
  return ['',0];
}

/* ---------- formats (fmt.c pars_f): the text into syllables; an error throws where it was found ---------- */
var OP={};'RET REVERT GOTO X SLASH STACK I ED NED IM APOS H TL TR T COLON S SP SS P BNZ B F E EE D DE G GE L A AW R DOLAR SU'.split(' ').forEach(function(n,i){OP[n]=i+1});
function FmtErr(ptr,msg){this.ptr=ptr;this.msg=msg}
function parsF(s){
  var syl=[],lvl=0,revloc=0,i=0;
  function gen(a,b,c,rep){syl.push({op:a,p1:b,p2:c,rep:rep});return syl.length-1}
  function skip(){while(s.charAt(i)===' ')i++}
  function lc(k){return s.charAt(k).toLowerCase()}
  function dig(c){return c>='0'&&c<='9'}
  function num(){var m=0,any=false;skip();while(dig(s.charAt(i))||s.charAt(i)===' '){if(dig(s.charAt(i))){m=10*m+(+s.charAt(i));any=true}i++}return any?m:1}
  function fs(cur){
    skip();
    if(s.charAt(i++)!=='(')throw new FmtErr(i);
    if(lvl++===1)revloc=cur;
    gen(OP.RET,cur,0,0);
    flist();skip();
  }
  function flist(){
    while(i<s.length){
      skip();item();skip();
      if(s.charAt(i)===',')i++;
      else if(s.charAt(i)===')'){if(--lvl===0)gen(OP.REVERT,revloc,0,0);else gen(OP.GOTO,0,0,0);i++;return}
    }
    throw new FmtErr(i);
  }
  function item(){
    if(s.charAt(i)===')')return;
    if(ned())return;
    if(ed())return;
    var n=num();
    if(n===0)throw new FmtErr(i);
    fs(gen(OP.STACK,n,0,0));
  }
  function ned(){ /* true when it was one of these */
    var sv=i,c=lc(i),sign=0,n,x,p1,p2;
    switch(c){
      case ':':gen(OP.COLON,10,0,0);break;
      case '$':gen(OP.DOLAR,0,0,0);break;
      case 'b':{var c2=lc(i+1);if(c2==='n'){i++;gen(OP.BNZ,0,0,0)}else if(c2==='z'){i++;gen(OP.BNZ,1,0,0)}else gen(OP.B,0,0,0);break}
      case 's':{var c3=lc(i+1);if(c3==='p'){i++;x=OP.SP;p1=1;p2=1}else if(c3==='u'){i++;x=OP.SU;p1=0;p2=0}else if(c3==='s'){i++;x=OP.SS;p1=0;p2=1}else{x=OP.S;p1=0;p2=1}gen(x,p1,p2,0);break}
      case '/':gen(OP.SLASH,0,0,0);break;
      case '-':case '+':case '0':case '1':case '2':case '3':case '4':case '5':case '6':case '7':case '8':case '9':{
        if(c==='-'){sign=1;i++}else if(c==='+')i++;
        n=num();
        var d=lc(i);
        if(d==='p'){if(sign)n=-n;gen(OP.P,n,0,0)}
        else if(d==='r'){if(n<=1)throw new FmtErr(i-1);gen(OP.R,n,0,0)}
        else if(d==='t')gen(OP.T,0,n,0);
        else if(d==='x')gen(OP.X,n,0,0);
        else if(d==='h'){gen(OP.H,n,i+1,0);i+=n}
        else{i=sv;return false}
        break;
      }
      case GL:case '"':case "'":{
        gen(OP.APOS,i,0,0);
        var q=s.charAt(i++);
        for(;i<s.length;i++){if(s.charAt(i)===q){i++;if(s.charAt(i)!==q)return true}}
        throw new FmtErr(i,'bad string');
      }
      case 't':{
        var c4=lc(i+1);
        if(c4==='l'){i++;x=OP.TL}else if(c4==='r'){i++;x=OP.TR}else x=OP.T;
        if(dig(s.charAt(i+1))){i++;n=num();i--}else n=0;
        gen(x,n,1,0);break;
      }
      case 'x':gen(OP.X,1,0,0);break;
      case 'p':gen(OP.P,0,0,0);break;
      case 'r':gen(OP.R,10,1,0);break;
      default:return false;
    }
    i++;return true;
  }
  function ed(){
    var sv=i,rep=num(),w,d,e,c;
    if(rep===0)throw new FmtErr(i-1);
    c=lc(i);i++;
    switch(c){
      case 'd':case 'e':case 'g':
        w=num();if(w===0)throw new FmtErr(i-1);
        if(s.charAt(i)==='.'){i++;d=num()}else d=0;
        if(lc(i)==='e'||s.charAt(i)==='.'){
          i++;e=num();if(e===0||e>127||d>127)throw new FmtErr(i-1);
          gen(c==='e'?OP.EE:c==='d'?OP.DE:OP.GE,w,d+(e<<8),rep);
        }else gen(c==='e'?OP.E:c==='d'?OP.D:OP.G,w,d,rep);
        break;
      case 'l':w=num();if(w===0)throw new FmtErr(i-1);gen(OP.L,w,0,rep);break;
      case 'a':
        skip();
        if(dig(s.charAt(i))){w=num();if(w===0)gen(OP.A,0,0,rep);else gen(OP.AW,w,0,rep);break}
        gen(OP.A,0,0,rep);break;
      case 'f':w=num();if(w===0)throw new FmtErr(i-1);if(s.charAt(i)==='.'){i++;d=num()}else d=0;gen(OP.F,w,d,rep);break;
      case 'o':case 'z':case 'i':{
        w=num();if(w===0)throw new FmtErr(i-1);
        var x;
        if(s.charAt(i)==='.'){i++;d=num();x=OP.IM}else{d=1;x=OP.I}
        if(c==='o')gen(OP.R,8,1,rep);else if(c==='z')gen(OP.R,16,1,rep);
        gen(x,w,d,rep);
        if(c==='o'||c==='z')gen(OP.R,10,1,rep);
        break;
      }
      default:i=sv;return false;
    }
    return true;
  }
  fs(0);
  return {syl:syl,s:s};
}
function ctl(c){var k=c.charCodeAt(0)&127;if(k<32||k===127)return '^'+String.fromCharCode(k^64);return String.fromCharCode(k)}
function fmtSeg(s,ptr,after){ /* the text around where a format went wrong: setfmt.c err_fmt (| before the place), err.c prnt_fmt (| after it) */
  var i=ptr,ep=ptr-(i<25?i:25),o='';
  if(after&&ep!==0)o+='... ';
  i=i+5;
  while(i&&ep<s.length){
    var ch=s.charAt(ep);
    if(!after&&ep===ptr)o+='|';
    o+=ch===GL?'"':ctl(ch);
    if(after&&ep===ptr)o+='|';
    ep++;i--;
  }
  if(after&&ep<s.length)o+=' ...';
  return o;
}

/* ================================================================================================================
   The compiler (f77pass1): cards into statements (lex.c getcd, crunch, analyz), statements into program units
   ================================================================================================================ */
function Ferr(msg){this.msg=msg} /* an error that drops the statement */
function Crash(){} /* the first pass dies: a floating exception folding a constant (expr.c fold_fpe_handler, then its longjmp botch) */
function cards(L){ /* the statements: {line, label, text, errs}; and the number of the last line */
  var out=[],cur=null,pend=[],ln=0;
  for(var k=0;k<L.length;k++){
    var l=String(L[k]);ln=k+1;
    var c=l.charAt(0);
    if(c==='c'||c==='C'||c==='*'||c==='#')continue;
    var a='',body,spec=false,p=0;
    if(c==='&'){a='     x';body=l.slice(1)}
    else{
      while(a.length<6&&p<l.length){var ch=l.charAt(p++);if(ch==='\t'){spec=true;break}a+=ch}
      a=a.padEnd(6);body=l.slice(p);
      if(!spec)body=body.slice(0,66);
    }
    var a5=a.charAt(5);
    if(a5!==' '&&a5!=='\t'&&a5!=='0'){
      if(cur){cur.text+=body;continue}
      pend.push({line:ln,msg:'illegal continuation card ignored'});continue;
    }
    if(!/\S/.test(a)&&!/\S/.test(body))continue;
    var lab=0,bad=false;
    for(var i=0;i<5;i++){var d=a.charAt(i);if(/\s/.test(d))continue;if(/\d/.test(d))lab=lab*10+(+d);else{bad=true;break}}
    cur={line:ln,label:bad?0:lab,text:body,errs:pend};pend=[];
    if(bad)cur.errs.push({line:ln,msg:'nondigit in statement number field'});
    out.push(cur);
  }
  return {st:out,last:ln,pend:pend};
}
function crunch(t,keep){ /* blanks out, strings and Holleriths between GL marks, capitals small (unless keep): {s, parlev, expeql, expcom, errs} */
  var o='',par=0,eql=false,com=false,errs=[],prv=0,i,n=t.length;
  function esc(k){var c=t.charAt(k+1);return c==='t'?'\t':c==='b'?'\b':c==='n'?'\n':c==='f'?'\f':c==='v'?'\v':c==='0'?'\0':c}
  for(i=0;i<n;i++){
    var c=t.charAt(i);
    if(c===' '||c==='\t')continue;
    if(c==="'"||c==='"'){
      var q=c,s='';
      for(;;){
        if(++i>=n){errs.push('unbalanced quotes; closing quote supplied');break}
        var d=t.charAt(i);
        if(d===q){if(i<n-1&&t.charAt(i+1)===q){i++;s+=q;continue}break}
        if(d==='\\'&&i<n-1){s+=esc(i);i++;continue}
        s+=d;
      }
      o+=GL+s+GL;prv=o.length;continue;
    }
    if((c==='h'||c==='H')&&o.length>prv&&/\d/.test(o.charAt(o.length-1))){
      var j=o.length-1,nh=0,ten=1,j1=Math.max(prv-1,o.length-5);
      while(j>j1&&/\d/.test(o.charAt(j))){nh+=ten*(+o.charAt(j));ten*=10;j--}
      var pc=o.charAt(j);
      if(j>j1&&(pc==='/'||pc==='('||pc===','||pc==='='||pc==='.'||pc==='*'&&o.charAt(0)==='d')){
        if(i+nh>=n){errs.push(nh+'H too big');nh=n-1-i}
        var hs='';
        for(var m=0;m<nh;m++){var e=t.charAt(++i);if(e==='\\'){hs+=esc(i);i++;m++}else hs+=e}
        o=o.slice(0,j+1)+GL+hs+GL;prv=o.length;continue;
      }
    }
    if(c==='(')par++;
    else if(c===')')par--;
    else if(par===0){if(c==='=')eql=true;else if(c===',')com=true}
    o+=keep?c:c.toLowerCase();
  }
  return {s:o,parlev:par,expeql:eql,expcom:com,errs:errs};
}
var KEYS='assign automatic backspace blockdata call character close common complex continue data dimension doubleprecision doublecomplex elseif else endfile endif end entry equivalence external format function goto implicit include inquire intrinsic integer logical namelist none open parameter pause print program punch read real return rewind save static stop subroutine then undefined write'.split(' ');
function analyz(c){ /* the kind of statement, and where the rest of it starts */
  var s=c.s;
  if(c.parlev!==0)return {k:'bad'};
  if(/^if\(/.test(s)){
    var lev=1,i;
    for(i=3;i<s.length;i++){
      var ch=s.charAt(i);
      if(ch===GL){i=s.indexOf(GL,i+1);if(i<0)i=s.length;continue}
      if(ch==='(')lev++;else if(ch===')'){if(--lev===0)break}
    }
    if(i>=s.length-1)return {k:'logif',at:2};
    if(s.charAt(i+1)==='=')return {k:'let',at:0};
    if(/\d/.test(s.charAt(i+1)))return {k:'arithif',at:2};
    return {k:'logif',at:2};
  }
  if(c.expeql){
    if(c.expcom&&/^do/.test(s))return {k:'do',at:2};
    return {k:'let',at:0};
  }
  if(!/^[a-z]/.test(s))return {k:'unknown'};
  for(var k=0;k<KEYS.length;k++)if(s.indexOf(KEYS[k])===0){
    var kw=KEYS[k];
    if(kw==='goto'&&s.length>4){if(s.charAt(4)==='(')return {k:'cgoto',at:4};if(/[a-z]/.test(s.charAt(4)))return {k:'agoto',at:4}}
    return {k:kw,at:kw.length};
  }
  return {k:'unknown'};
}

/* ---------- tokens ---------- */
var DOTS={eq:1,ne:1,lt:1,le:1,gt:1,ge:1,and:1,or:1,not:1,eqv:1,neqv:1,'true':1,'false':1};
function lex(s,i){
  var T=[],n=s.length,m;
  while(i<n){
    var c=s.charAt(i),r=s.slice(i);
    if(c===GL){var j=s.indexOf(GL,i+1);if(j<0)j=n;T.push({t:'s',v:s.slice(i+1,j)});i=j+1;continue}
    if(/[a-z_$]/i.test(c)){m=/^[a-z_$][a-z0-9_$]*/i.exec(r);T.push({t:'n',v:m[0]});i+=m[0].length;continue}
    if(/\d/.test(c)||c==='.'&&/\d/.test(s.charAt(i+1))){
      var j2=i,real=false,dbl=false;
      while(/\d/.test(s.charAt(j2)))j2++;
      if(s.charAt(j2)==='.'&&!(m=/^\.([a-z]+)\./.exec(s.slice(j2)))||s.charAt(j2)==='.'&&m&&!DOTS[m[1]]){real=true;j2++;while(/\d/.test(s.charAt(j2)))j2++}
      var ex=/^[ed][+-]?\d+/.exec(s.slice(j2));
      if(ex){real=true;dbl=ex[0].charAt(0)==='d';j2+=ex[0].length}
      var txt=s.slice(i,j2);
      if(real){var v=parseFloat(txt.replace('d','e'));T.push({t:'r',v:dbl?v:Math.fround(v),d:dbl,s:txt})}
      else T.push({t:'i',v:parseInt(txt,10),s:txt});
      i=j2;continue;
    }
    if(c==='.'&&(m=/^\.([a-z]+)\./.exec(r))&&DOTS[m[1]]){T.push(m[1]==='true'||m[1]==='false'?{t:'l',v:m[1]==='true'}:{t:'d',v:m[1]});i+=m[0].length;continue}
    if(r.slice(0,2)==='**'||r.slice(0,2)==='//'){T.push({t:'o',v:r.slice(0,2)});i+=2;continue}
    T.push({t:'o',v:c});i++;
  }
  return T;
}
function Toks(T){this.T=T;this.i=0}
Toks.prototype={
  peek:function(k){return this.T[this.i+(k||0)]||{t:'end'}},
  next:function(){return this.T[this.i++]||{t:'end'}},
  is:function(v,k){var t=this.peek(k);return t.t==='o'&&t.v===v},
  eat:function(v){if(this.is(v)){this.i++;return true}return false},
  want:function(v){if(!this.eat(v))throw new Ferr('syntax error')},
  end:function(){return this.i>=this.T.length},
  done:function(){if(!this.end())throw new Ferr('syntax error')},
  name:function(){var t=this.next();if(t.t!=='n')throw new Ferr('syntax error');return t.v}
};

/* ---------- types: i integer, h integer*2, r real, d double precision, c complex, z double complex, l logical, s character ---------- */
var TYPEKW={integer:1,real:1,doubleprecision:1,complex:1,doublecomplex:1,logical:1,character:1};
var RANK={h:1,i:1,r:2,d:3,c:4,z:5};
function numTy(t){return !!RANK[t]}
function maxTy(a,b){
  if((a==='c'&&b==='d')||(a==='d'&&b==='c'))return 'z';
  if(a==='h'&&b==='h')return 'h';
  var x=RANK[a]>=RANK[b]?a:b;return x==='h'?'i':x;
}
function words(ty,len){return ty==='d'||ty==='c'?2:ty==='z'?4:ty==='s'?Math.max(1,Math.ceil(len/4)):1}
function zero(ty,len){return ty==='c'||ty==='z'?[0,0]:ty==='l'?false:ty==='s'?'\0'.repeat(Math.max(0,len)):0}
function conv(v,from,to){ /* a value from one type to another (assignment, arguments of the run-time) */
  if(from===to||to==='s'||from==='s'&&to!=='s'&&!numTy(to))return v;
  switch(to){
    case 'i':case 'h':{var x=from==='c'||from==='z'?v[0]:from==='l'?(v?1:0):v;x=i32(x);return to==='h'?(x<<16>>16):x}
    case 'r':return fr(from==='c'||from==='z'?v[0]:+v);
    case 'd':return dr(from==='c'||from==='z'?v[0]:+v);
    case 'c':return from==='c'||from==='z'?[fr(v[0]),fr(v[1])]:[fr(+v),0];
    case 'z':return from==='c'||from==='z'?[v[0],v[1]]:[dr(+v),0];
    case 'l':return !!v;
  }
  return v;
}
function charNum(s){var x=0;for(var i=3;i>=0;i--)x=x*256+((s.charCodeAt(i)||32)&255);return x|0} /* a string read as an integer's 4 bytes */

/* ---------- the intrinsic functions (intr.c): generic name to specific, by the type of the first argument ---------- */
var GEN={
  int:{i:'int',r:'int',d:'idint',c:'int',z:'int'},real:{i:'float',r:'real',d:'sngl',c:'real',z:'real'},dble:{i:'dble',r:'dble',d:'dble',c:'dble',z:'dble'},
  cmplx:{i:'cmplx',r:'cmplx',d:'cmplx',c:'cmplx',z:'cmplx'},dcmplx:{i:'dcmplx',r:'dcmplx',d:'dcmplx',c:'dcmplx',z:'dcmplx'},
  aint:{r:'aint',d:'dint'},anint:{r:'anint',d:'dnint'},nint:{r:'nint',d:'idnint'},
  abs:{i:'iabs',r:'abs',d:'dabs',c:'cabs',z:'zabs'},mod:{i:'mod',r:'amod',d:'dmod'},sign:{i:'isign',r:'sign',d:'dsign'},dim:{i:'idim',r:'dim',d:'ddim'},
  max:{i:'max0',r:'amax1',d:'dmax1'},min:{i:'min0',r:'amin1',d:'dmin1'},
  sqrt:{r:'sqrt',d:'dsqrt',c:'csqrt',z:'zsqrt'},exp:{r:'exp',d:'dexp',c:'cexp',z:'zexp'},log:{r:'alog',d:'dlog',c:'clog',z:'zlog'},log10:{r:'alog10',d:'dlog10'},
  sin:{r:'sin',d:'dsin',c:'csin',z:'zsin'},cos:{r:'cos',d:'dcos',c:'ccos',z:'zcos'},tan:{r:'tan',d:'dtan'},asin:{r:'asin',d:'dasin'},acos:{r:'acos',d:'dacos'},
  atan:{r:'atan',d:'datan'},atan2:{r:'atan2',d:'datan2'},sinh:{r:'sinh',d:'dsinh'},cosh:{r:'cosh',d:'dcosh'},tanh:{r:'tanh',d:'dtanh'},
  aimag:{c:'aimag',z:'dimag'},conjg:{c:'conjg',z:'dconjg'}
};
/* specific: [argument type ('*' any numeric, 's' character), result type ('=' the argument's), number of arguments (-2: two or more)] */
var SPEC={
  int:['*','i',1],ifix:['r','i',1],idint:['d','i',1],float:['i','r',1],real:['*','r',1],sngl:['d','r',1],dble:['*','d',1],cmplx:['*','c',-1],dcmplx:['*','z',-1],
  ichar:['s','i',1],char:['i','s',1],aint:['r','r',1],dint:['d','d',1],anint:['r','r',1],dnint:['d','d',1],nint:['r','i',1],idnint:['d','i',1],
  iabs:['i','i',1],abs:['r','r',1],dabs:['d','d',1],cabs:['c','r',1],zabs:['z','d',1],mod:['i','i',2],amod:['r','r',2],dmod:['d','d',2],
  isign:['i','i',2],sign:['r','r',2],dsign:['d','d',2],idim:['i','i',2],dim:['r','r',2],ddim:['d','d',2],dprod:['r','d',2],
  max0:['i','i',-2],amax1:['r','r',-2],dmax1:['d','d',-2],amax0:['i','r',-2],max1:['r','i',-2],min0:['i','i',-2],amin1:['r','r',-2],dmin1:['d','d',-2],amin0:['i','r',-2],min1:['r','i',-2],
  len:['s','i',1],index:['s','i',2],aimag:['c','r',1],dimag:['z','d',1],conjg:['c','c',1],dconjg:['z','z',1],
  sqrt:['r','r',1],dsqrt:['d','d',1],csqrt:['c','c',1],zsqrt:['z','z',1],exp:['r','r',1],dexp:['d','d',1],cexp:['c','c',1],zexp:['z','z',1],
  alog:['r','r',1],dlog:['d','d',1],clog:['c','c',1],zlog:['z','z',1],alog10:['r','r',1],dlog10:['d','d',1],
  sin:['r','r',1],dsin:['d','d',1],csin:['c','c',1],zsin:['z','z',1],cos:['r','r',1],dcos:['d','d',1],ccos:['c','c',1],zcos:['z','z',1],
  tan:['r','r',1],dtan:['d','d',1],asin:['r','r',1],dasin:['d','d',1],acos:['r','r',1],dacos:['d','d',1],atan:['r','r',1],datan:['d','d',1],
  atan2:['r','r',2],datan2:['d','d',2],sinh:['r','r',1],dsinh:['d','d',1],cosh:['r','r',1],dcosh:['d','d',1],tanh:['r','r',1],dtanh:['d','d',1],
  lge:['s','l',2],lgt:['s','l',2],lle:['s','l',2],llt:['s','l',2]
};
function isIntr(n){return has(GEN,n)||has(SPEC,n)}
/* what libF77 and libU77 have that a program may call: functions with their types, and subroutines */
var LIBF={rand:'r',irand:'i',drand:'d',iargc:'i'},LIBS={getarg:1,exit:1};

/* ---------- a program unit and its names ---------- */
function Unit(kind,name){
  this.kind=kind;this.name=name;this.vars={};this.order=[];this.stmts=[];this.labels={};this.lline={};this.refl={};this.reflOrder=[];
  this.formats={};this.sf={};this.args=[];this.common={};this.commonOrder=[];this.data=[];this.equiv=[];this.implicit={};this.save=false;
  this.exts=[];this.state=0;this.libs={}; /* 0 header, 1 declarations, 2 executable */
}
function implicitOf(u,n){var c=n.charAt(0);if(has(u.implicit,c))return u.implicit[c];return /[i-n]/.test(c)?{ty:'i',len:4}:{ty:'r',len:4}}
function V(u,n,mk){ /* a name of the unit, made on first sight */
  if(has(u.vars,n))return u.vars[n];
  if(mk===false)return null;
  var v={name:n,ty:null,len:0,dims:null,cls:null,used:false};
  u.vars[n]=v;u.order.push(n);
  return v;
}
function tyOf(u,v){if(!v.ty){var im=implicitOf(u,v.name);if(im.ty==='undef'){v.undef=true;return {ty:'r',len:4}}return im}return {ty:v.ty,len:v.len}}
function setTy(u,v){var t=tyOf(u,v);v.ty=t.ty;v.len=t.len;v.typed=true}

/* ---------- the compilation of one file ---------- */
function compile(file,L,opt){ /* {out (what f77 types), nerr, units} */
  opt=opt||{};
  var out=[],nerr=0,units=[],u=null,C=cards(L),line=0,ctl=[],lastJump=false;
  var IMP0={};if(opt.u)'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function(c){IMP0[c]={ty:'undef'}});
  function E(msg,ln){out.push('Error on line '+(ln||line)+' of '+file+': '+msg);nerr++}
  function W(msg,ln){if(!opt.w)out.push('Warning on line '+(ln||line)+' of '+file+': '+msg)}
  function head(kind,name){
    u=new Unit(kind,name);units.push(u);ctl=[];lastJump=false;Object.assign(u.implicit,IMP0);
    if(!opt.q)out.push('   '+(kind==='main'?'MAIN'+(name?' '+name:''):kind==='bdata'?'BLOCK DATA'+(name?' '+name:''):name)+':');
  }
  function need(){if(!u)head('main','')}
  var touch=[],curRest='',crashed=false;
  function fpeCrash(m){E(m+' in constant expression');throw new Crash()}
  function use(v){touch.push(v)}
  C.st.forEach(function(st){
    st.errs.forEach(function(e){E(e.msg,e.line)});
    line=st.line;
    var c=crunch(st.text,opt.U);
    c.errs.forEach(function(m){E(m)});
    var a=analyz(c);
    if(a.k==='bad'){E('unbalanced parentheses, statement skipped');E('Execution error: unclassifiable statement');return}
    if(a.k==='unknown'){E('Execution error: unclassifiable statement');return}
    touch=[];
    if(crashed)return;
    try{statement(st,c.s,a)}catch(e){if(e instanceof Crash){crashed=true;return}if(!(e instanceof Ferr))throw e;E(e.msg);if(e.msg==='syntax error')touch=[]}
    touch.forEach(function(v){v.used=true});
    if(opt.genErr&&opt.genErr.line===st.line)E(opt.genErr.msg);
  });
  if(crashed)return {out:out,nerr:nerr,units:units,crash:true};
  C.pend.forEach(function(e){E(e.msg,e.line)});
  if(u){line=C.last;W('missing END statement');endUnit()}
  return {out:out,nerr:nerr,units:units};

  function statement(st,s,a){
    var hdr={program:1,subroutine:1,'function':1,blockdata:1},rest=s.slice(a.at);
    curRest=rest;
    if(TYPEKW[a.k]){var tf=typeOfKw(a.k,rest),fm=/^function([a-z][a-z0-9_$]*(\(.*\))?)$/.exec(tf.rest);if(fm)return subHead(fm[1],tf,true)}
    if(!hdr[a.k])need();
    switch(a.k){
      case 'program':if(u&&u.stmts.length)throw new Ferr('syntax error');head('main',rest);return;
      case 'subroutine':return subHead(rest,null);
      case 'function':return subHead(rest,null,true);
      case 'blockdata':head('bdata',rest);return;
      case 'end':if(rest)throw new Ferr('syntax error');label(st,{k:'end'});endUnit();return;
      case 'integer':case 'real':case 'doubleprecision':case 'complex':case 'doublecomplex':case 'logical':case 'character':return typeStmt(a.k,rest,st);
      case 'dimension':decl();return dimStmt(rest);
      case 'parameter':decl();return paramStmt(rest);
      case 'common':decl();return commonStmt(rest);
      case 'equivalence':decl();return equivStmt(rest);
      case 'data':if(u.state<1)u.state=1;return dataStmt(rest);
      case 'implicit':decl();return implicitStmt(rest);
      case 'external':case 'intrinsic':decl();rest.split(',').forEach(function(n){if(!/^[a-z][a-z0-9_$]*$/.test(n))throw new Ferr('syntax error');var v=V(u,n);if(a.k==='external'){v.ext=true;v.cls=v.cls||'proc'}else v.intr=true});return;
      case 'save':decl();u.save=true;return;
      case 'automatic':case 'static':decl();return typeStmt('real',rest,st,true);
      case 'format':return formatStmt(st,rest);
      case 'entry':return entryStmt(rest);
      case 'namelist':decl();return namelistStmt(rest);
      case 'include':case 'punch':throw new Ferr('Execution error: unclassifiable statement');
      case 'else':case 'elseif':case 'endif':case 'then':case 'none':case 'undefined':break;
    }
    exec(st,s,a);
  }
  function decl(){ /* a declaration after the executable statements: its names are entered, and nothing more */
    if(u.state<2){u.state=1;return}
    var T=lex(curRest,0),sl=false;
    T.forEach(function(t,i){if(t.t==='o'&&t.v==='/')sl=!sl;else if(t.t==='n'&&!sl&&!(T[i+1]&&T[i+1].t==='o'&&T[i+1].v==='='))V(u,t.v)});
    throw new Ferr('Declaration error: declaration among executables');
  }
  /* ENTRY (gram.head, proc.c entrypt): another way in to the subroutine or function, its name listed like the unit's own; in a
     function the entry's name is a result too, sharing the function's place */
  function entryStmt(rest){
    var m=/^([a-z][a-z0-9_$]*)(\((.*)\))?$/.exec(rest);
    if(!m)throw new Ferr('syntax error');
    if(u.kind==='main'||u.kind==='bdata')E('Execution error: misplaced entry statement');
    if(!opt.q)out.push('       entry    '+m[1]+':');
    if(u.kind==='main'||u.kind==='bdata')return;
    var args=[];
    if(m[3])m[3].split(',').forEach(function(x){if(x==='*')return;if(!/^[a-z][a-z0-9_$]*$/.test(x))throw new Ferr('syntax error');var v=V(u,x);v.dummy=true;args.push(x)});
    if(u.kind==='func'){var ev2=V(u,m[1]);ev2.fnres=true;if(!ev2.typed)setTy(u,ev2);u.equiv.push([{n:u.name,ix:null},{n:m[1],ix:null}])}
    u.entries=u.entries||[];
    u.entries.push({name:m[1],args:args,at:u.stmts.length});
    lastJump=false;
  }
  /* NAMELIST /name/ a, b ... (gram.dcl): the groups a READ or WRITE can name in place of a format */
  function namelistStmt(rest){
    var X=new Toks(lex(rest,0));
    u.namelists=u.namelists||{};
    do{
      X.want('/');var g=X.name();X.want('/');
      var gv=V(u,g);
      if(gv.cls||gv.ty||has(u.namelists,g))throw new Ferr('Declaration error for '+g+': cannot be a namelist name');
      gv.cls='nml';gv.ty='i';gv.len=4;gv.used=true;
      var L=[];
      do{var n=X.name(),v=V(u,n);use(v);L.push(n)}while(X.eat(','));
      u.namelists[g]=L;
    }while(X.is('/'));
    X.done();
  }
  function typeOfKw(k,rest){
    var ty={integer:'i',real:'r',doubleprecision:'d',complex:'c',doublecomplex:'z',logical:'l',character:'s'}[k],len=ty==='s'?1:ty==='d'||ty==='c'?8:ty==='z'?16:4,m;
    if(rest.charAt(0)==='*'){
      if((m=/^\*\(\*\)/.exec(rest))){len=-1;rest=rest.slice(m[0].length)}
      else if((m=/^\*\(([^)]*)\)/.exec(rest))){len=constInt(m[1]);rest=rest.slice(m[0].length)}
      else if((m=/^\*(\d+)/.exec(rest))){len=+m[1];rest=rest.slice(m[0].length)}
      if(ty==='i'&&len===2)ty='h';else if(ty==='r'&&len===8)ty='d';else if(ty==='c'&&len===16)ty='z';
      else if(ty!=='s'&&!(ty==='l'&&(len===1||len===2||len===4))&&!(ty==='i'&&len===4)&&!(ty==='r'&&len===4)&&!(ty==='c'&&len===8))throw new Ferr('incompatible type-length combination');
    }
    return {ty:ty,len:len,rest:rest};
  }
  function subHead(rest,t,isFn){
    var m=/^([a-z][a-z0-9_$]*)(\((.*)\))?$/.exec(rest);
    if(!m)throw new Ferr('syntax error');
    head(isFn?'func':'sub',m[1]);
    if(m[3])m[3].split(',').forEach(function(x){if(x==='*')return;if(!/^[a-z][a-z0-9_$]*$/.test(x))throw new Ferr('syntax error');var v=V(u,x);v.dummy=true;u.args.push(x)});
    else if(m[2]===undefined&&isFn)throw new Ferr('syntax error');
    if(isFn){var fv=V(u,m[1]);fv.fnres=true;if(t){fv.ty=t.ty;fv.len=t.len;fv.typed=true}}
  }
  function typeStmt(k,rest,st,noType){
    var t=typeOfKw(k,rest);
    decl();
    var X=new Toks(lex(t.rest,0));
    do{
      var n=X.name(),v=V(u,n),len=t.len;
      if(X.is('(')&&!v.dims){v.dims=dimList(X)}
      if(X.eat('*')){
        if(X.is('(')){X.want('(');if(X.eat('*'))len=-1;else len=constOf(expr(X)).v;X.want(')')}
        else{var nt=X.next();if(nt.t!=='i')throw new Ferr('syntax error');len=nt.v}
      }
      if(X.is('('))v.dims=dimList(X);
      if(!noType){
        if(v.typed&&v.explicit&&(v.ty!==t.ty))throw new Ferr('Declaration error for '+n+': incompatible type declarations');
        var ty=t.ty;
        if(t.ty==='i'&&len===2&&t.len!==2)ty='h';
        v.ty=ty;v.len=ty==='s'?len:len;v.typed=true;v.explicit=true;
        if(ty==='s'&&len<0&&!v.dummy&&!v.fnres&&!v.cls)v.starLen=true;
      }
    }while(X.eat(','));
    X.done();
  }
  function dimList(X){ /* (d1, lo:hi, *) */
    var D=[];X.want('(');
    do{
      var lo={k:'k',ty:'i',v:1},hi;
      if(X.eat('*')){hi=null}
      else{
        hi=expr(X);
        if(X.eat(':')){lo=hi;if(X.eat('*'))hi=null;else hi=expr(X)}
      }
      [lo,hi].forEach(function(e){if(e&&e.ty!=='i'&&e.ty!=='h')throw new Ferr('Declaration error: non-integer dimension')});
      D.push([lo,hi]);
    }while(X.eat(','));
    X.want(')');
    if(D.length>7)throw new Ferr('too many dimensions');
    return D;
  }
  function dimStmt(rest){
    var X=new Toks(lex(rest,0));
    do{var n=X.name(),v=V(u,n);if(v.dims)throw new Ferr('Declaration error for '+n+': redimensioned array');v.dims=dimList(X)}while(X.eat(','));
    X.done();
  }
  function paramStmt(rest){
    var X=new Toks(lex(rest,0));X.want('(');
    do{
      var n=X.name(),v=V(u,n);X.want('=');
      var e=expr(X);
      if(e.k!=='k')throw new Ferr(n+' set to a nonconstant');
      var t=tyOf(u,v);v.ty=t.ty;v.len=t.len;
      if(v.ty==='s'){var s=String(e.v);if(v.len<0)v.len=s.length;v.pval=s.slice(0,v.len).padEnd(v.len)}
      else{if(e.ty==='s')throw new Ferr('impossible conversion');v.pval=conv(e.v,e.ty,v.ty)}
      v.cls='param';use(v);
    }while(X.eat(','));
    X.want(')');X.done();
  }
  function commonStmt(rest){
    var X=new Toks(lex(rest,0)),blk='_BLNK_';
    for(;;){
      if(X.eat('//'))blk='_BLNK_';
      else if(X.eat('/')){blk=X.name();X.want('/')}
      var n=X.name(),v=V(u,n);
      if(v.dummy)throw new Ferr('Declaration error for '+n+': incompatible common declaration');
      if(v.common)throw new Ferr('Declaration error for '+n+': incompatible common declaration');
      if(X.is('('))v.dims=dimList(X);
      v.common=blk;use(v);
      if(!has(u.common,blk)){u.common[blk]=[];u.commonOrder.push(blk)}
      u.common[blk].push(n);
      if(X.end())break;
      X.eat(',');
    }
  }
  function equivStmt(rest){
    var X=new Toks(lex(rest,0));
    do{
      X.want('(');var g=[];
      do{var n=X.name(),v=V(u,n),ix=null;use(v);if(X.is('(')){X.want('(');ix=[];do{ix.push(constInt0(expr(X)))}while(X.eat(','));X.want(')')}g.push({n:n,ix:ix})}while(X.eat(','));
      X.want(')');u.equiv.push(g);
    }while(X.eat(','));
    X.done();
  }
  function implicitStmt(rest){
    var X=new Toks(lex(rest,0));
    do{
      var tn=X.name(),ty={integer:'i',real:'r',doubleprecision:'d',complex:'c',doublecomplex:'z',logical:'l',character:'s',undefined:'undef'}[tn],len=ty==='s'?1:4;
      if(!ty)throw new Ferr('syntax error');
      if(X.eat('*')){var lt=X.next();if(lt.t!=='i')throw new Ferr('syntax error');len=lt.v;if(ty==='i'&&len===2)ty='h';if(ty==='r'&&len===8)ty='d';if(ty==='c'&&len===16)ty='z'}
      X.want('(');
      do{
        var a=X.name(),b=a;if(X.eat('-'))b=X.name();
        if(a.length!==1||b.length!==1)throw new Ferr('Declaration error: implicit item must be single letter');
        for(var k=a.charCodeAt(0);k<=b.charCodeAt(0);k++)u.implicit[String.fromCharCode(k)]={ty:ty,len:len};
      }while(X.eat(','));
      X.want(')');
    }while(X.eat(','));
    X.done();
  }
  function dataStmt(rest){
    var X=new Toks(lex(rest,0));
    do{
      var names=[];
      do{names.push(dataItem(X))}while(X.eat(','));
      X.want('/');
      var vals=[];
      do{
        var rep=1,t=X.peek();
        if(t.t==='i'&&X.is('*',1)){rep=t.v;X.i+=2}
        else if(t.t==='n'&&X.is('*',1)){var pv=V(u,t.v,false);if(pv&&pv.cls==='param'){rep=pv.pval;X.i+=2}}
        var c=dataConst(X);
        for(var r=0;r<rep;r++)vals.push(c);
      }while(X.eat(','));
      X.want('/');
      u.data.push({names:names,vals:vals,line:line});
      X.eat(',');
    }while(!X.end());
  }
  function dataItem(X){
    if(X.is('(')){ /* (a(i), i = 1, n) */
      X.want('(');var items=[];
      for(;;){
        if(X.peek().t==='n'&&X.is('=',1))break;
        items.push(dataItem(X));X.want(',');
      }
      var vn=X.name();X.want('=');var e1=expr(X);X.want(',');var e2=expr(X),e3=null;if(X.eat(','))e3=expr(X);X.want(')');
      return {k:'ido',v:vn,e1:e1,e2:e2,e3:e3,items:items};
    }
    var e=primary(X,true);
    if(e.k!=='v'&&e.k!=='e'&&e.k!=='ss')throw new Ferr('syntax error');
    return e;
  }
  function dataConst(X){
    var sg=1;if(X.eat('-'))sg=-1;else X.eat('+');
    var t=X.next();
    if(t.t==='i')return {ty:'i',v:sg*t.v};
    if(t.t==='r')return {ty:t.d?'d':'r',v:sg*t.v};
    if(t.t==='s')return {ty:'s',v:t.v};
    if(t.t==='l')return {ty:'l',v:t.v};
    if(t.t==='n'){var v=V(u,t.v,false);if(v&&v.cls==='param')return {ty:v.ty,v:numTy(v.ty)&&sg<0?(v.ty==='c'||v.ty==='z'?[-v.pval[0],-v.pval[1]]:-v.pval):v.pval}}
    if(t.t==='o'&&t.v==='('){var re=dataConst(X);X.want(',');var im=dataConst(X);X.want(')');return {ty:'c',v:[sg*re.v,sg*im.v]}}
    throw new Ferr('syntax error');
  }
  function formatStmt(st,rest){
    if(!st.label)throw new Ferr('Execution error: unlabeled format statement');
    var l=st.label;
    if(has(u.lline,l))E('Execution error: label '+l+' already defined');
    u.lline[l]=line;u.formats[l]=rest;
    if(u.refl[l]&&u.refl[l].exec)throw new Ferr('label already that of a format');
    try{parsF(rest)}catch(e){if(e instanceof FmtErr){throw new Ferr('Error in format:  '+fmtSeg(rest,e.ptr,false))}throw e}
  }
  function constInt(s){var X=new Toks(lex(s,0));var e=expr(X);X.done();return constInt0(e)}
  function constInt0(e){var k=constOf(e);if(k.ty!=='i'&&k.ty!=='h')throw new Ferr('syntax error');return k.v}
  function constOf(e){if(e.k!=='k')throw new Ferr('syntax error');return e}

  /* ---------- expressions ---------- */
  function expr(X){return eqv(X)}
  function eqv(X){var a=or(X);for(;;){var t=X.peek();if(t.t==='d'&&(t.v==='eqv'||t.v==='neqv')){X.next();a=logic(t.v,a,or(X))}else return a}}
  function or(X){var a=and(X);while(X.peek().t==='d'&&X.peek().v==='or'){X.next();a=logic('or',a,and(X))}return a}
  function and(X){var a=not(X);while(X.peek().t==='d'&&X.peek().v==='and'){X.next();a=logic('and',a,not(X))}return a}
  function not(X){if(X.peek().t==='d'&&X.peek().v==='not'){X.next();var a=not(X);if(a.ty!=='l')throw new Ferr('non-logical expression in IF statement');if(a.k==='k')return {k:'k',ty:'l',v:!a.v};return {k:'not',a:a,ty:'l',hf:a.hf}}return rel(X)}
  function logic(op,a,b){
    if(a.ty!=='l'||b.ty!=='l')throw new Ferr('impossible conversion');
    return {k:'lg',op:op,a:a,b:b,ty:'l',hf:a.hf||b.hf};
  }
  function rel(X){
    var a=cat(X),t=X.peek();
    if(t.t==='d'&&/^(eq|ne|lt|le|gt|ge)$/.test(t.v)){
      X.next();var b=cat(X),ct;
      if(a.ty==='s'||b.ty==='s'){if(a.ty!==b.ty)throw new Ferr('impossible conversion');ct='s'}
      else if(a.ty==='l'||b.ty==='l')throw new Ferr('impossible conversion');
      else ct=maxTy(a.ty,b.ty);
      if((ct==='c'||ct==='z')&&t.v!=='eq'&&t.v!=='ne')throw new Ferr('impossible conversion');
      var n={k:'rel',op:t.v,a:a,b:b,ct:ct,ty:'l',hf:a.hf||b.hf};
      return fold(n);
    }
    return a;
  }
  function cat(X){
    var a=add(X);
    while(X.is('//')){X.next();u.libs.cat=1;var b=add(X);if(a.ty!=='s'||b.ty!=='s')throw new Ferr('impossible element in concatenation');a=fold({k:'cat',a:a,b:b,ty:'s',hf:a.hf||b.hf})}
    return a;
  }
  function add(X){
    var a,neg=false;
    if(X.is('-')||X.is('+')){neg=X.next().v==='-';a=mul(X);if(!numTy(a.ty))throw new Ferr('impossible conversion');if(neg)a=fold({k:'neg',a:a,ty:a.ty,hf:a.hf})}
    else a=mul(X);
    while(X.is('+')||X.is('-')){var op=X.next().v;a=arith(op,a,mul(X))}
    return a;
  }
  function mul(X){var a=pow(X);while(X.is('*')||X.is('/')){var op=X.next().v;a=arith(op,a,pow(X))}return a}
  function pow(X){
    var a=unary(X);
    if(X.is('**')){X.next();var b=pow(X);
      if(!numTy(a.ty)||!numTy(b.ty))throw new Ferr('impossible conversion');
      var ty=(b.ty==='i'||b.ty==='h')?(a.ty==='h'?'i':a.ty):maxTy(a.ty,b.ty);
      if(a.k==='k'&&b.k==='k'&&a.ty==='i'&&b.ty==='i'&&a.v===0&&b.v<0)throw new Ferr('zero raised to a negative power');
      u.libs['pow_'+a.ty+b.ty]=1;
      return fold({k:'pow',a:a.ty===ty||b.ty==='i'||b.ty==='h'?a:cv(a,ty),b:(b.ty==='i'||b.ty==='h')?b:cv(b,ty),ty:ty,hf:a.hf||b.hf});
    }
    return a;
  }
  function unary(X){ /* a sign after an operator (a*-b), as f77 takes it */
    if(X.is('-')||X.is('+')){var neg=X.next().v==='-',a=pow(X);if(!numTy(a.ty))throw new Ferr('impossible conversion');return neg?fold({k:'neg',a:a,ty:a.ty,hf:a.hf}):a}
    return primary(X);
  }
  function arith(op,a,b){
    if(a.ty==='s'||b.ty==='s'||a.ty==='p'||b.ty==='p')throw new Ferr('nonarithmetic operand of arithmetic operator');
    if(a.ty==='l'||b.ty==='l'){W('logical operand of nonlogical operator');if(a.ty==='l')a=lgInt(a);if(b.ty==='l')b=lgInt(b)}
    var ty=maxTy(a.ty,b.ty);
    if(op==='/'&&(ty==='c'||ty==='z'))u.libs.cdiv=1;
    if(op==='/'&&b.k==='k'&&(ty==='i'||ty==='h')&&b.v===0)throw new Ferr('attempted division by zero');
    return fold({k:'ar',op:op,a:cv(a,ty),b:cv(b,ty),ty:ty,hf:a.hf||b.hf});
  }
  function lgInt(e){return {k:'lgi',a:e,ty:'i',hf:e.hf}}
  function cv(e,ty){if(e.ty===ty||ty==='s')return e;return fold({k:'cv',a:e,ty:ty,hf:e.hf})}
  function fold(n){ /* an expression of constants worked out now (expr.c fold) */
    var ks=['a','b'].every(function(k){return !n[k]||n[k].k==='k'});
    if(!ks||n.k==='k')return n;
    if((n.ty==='i')&&n.k==='ar'&&n.op!=='/'){var ex=n.op==='+'?n.a.v+n.b.v:n.op==='-'?n.a.v-n.b.v:n.a.v*n.b.v;if(ex!==(ex|0))fpeCrash('integer overflow')}
    try{var v=evalConst(n);return {k:'k',ty:n.ty,v:v}}catch(e){
      if(e instanceof Sig)fpeCrash(/divide/.test(e.msg)?(n.ty==='i'?'integer divide by zero':'floating divide by zero'):/overflow/.test(e.msg)?'floating overflow':'arithmetic exception');
      if(e instanceof Abort)return n;
      throw e;
    }
  }
  function primary(X,lhs){
    var t=X.next();
    if(t.t==='i'){
      if(t.v>2147483648)throw new Ferr('integer constant too large');
      if(t.v===2147483648)W('minimum negative integer compiled - possibly bad code');
      return {k:'k',ty:'i',v:t.v|0};
    }
    if(t.t==='r'){
      var av=Math.abs(t.v);
      if(av>=TOP||!isFinite(av))fpeCrash('floating overflow');
      if(av!==0&&av<BOT)fpeCrash('floating underflow');
      return {k:'k',ty:t.d?'d':'r',v:t.v};
    }
    if(t.t==='s')return substrOf(X,{k:'k',ty:'s',v:t.v});
    if(t.t==='l')return {k:'k',ty:'l',v:t.v};
    if(t.t==='o'&&t.v==='('){
      var save=X.i,e=expr(X);
      if(X.eat(',')){ /* a complex constant */
        var im=expr(X);X.want(')');
        if(e.k!=='k'||im.k!=='k'||!numTy(e.ty)||!numTy(im.ty))throw new Ferr('invalid complex constant');
        var zt=e.ty==='d'||im.ty==='d'?'z':'c';
        return {k:'k',ty:zt,v:[conv(e.v,e.ty,zt==='z'?'d':'r'),conv(im.v,im.ty,zt==='z'?'d':'r')]};
      }
      X.want(')');
      return e.k==='k'?e:{k:'par',a:e,ty:e.ty,hf:e.hf};
    }
    if(t.t!=='n')throw new Ferr('syntax error');
    return nameRef(X,t.v,lhs);
  }
  function substrOf(X,base){
    if(!X.is('(')||base.ty!=='s')return base;
    var j=X.i+1,d=0,colon=false;
    for(;j<X.T.length;j++){var q=X.T[j];if(q.t==='o'&&q.v==='(')d++;else if(q.t==='o'&&q.v===')'){if(!d)break;d--}else if(!d&&q.t==='o'&&q.v===':')colon=true}
    if(!colon)return base;
    X.want('(');var lo=null,hi=null;
    if(!X.is(':'))lo=intE(expr(X));
    X.want(':');
    if(!X.is(')'))hi=intE(expr(X));
    X.want(')');
    return {k:'ss',b:base,lo:lo,hi:hi,ty:'s',hf:base.hf||lo&&lo.hf||hi&&hi.hf};
  }
  function intE(e){if(e.ty==='i'||e.ty==='h')return e;if(!numTy(e.ty))throw new Ferr('impossible conversion');return cv(e,'i')}
  function args(X){var A=[];X.want('(');if(X.eat(')'))return A;do{A.push(expr(X))}while(X.eat(','));X.want(')');return A}
  function nameRef(X,n,lhs){
    var sa=X.sfArgs&&has(X.sfArgs,n)?X.sfArgs[n]:-1;
    if(sa>=0){var st=tyOf(u,V(u,n));return substrOf(X,{k:'sa',i:sa,ty:st.ty,len:st.len})}
    var v=V(u,n);
    if(v.cls==='param'){use(v);return substrOf(X,{k:'k',ty:v.ty,v:v.pval})}
    if(X.is('(')){
      if(v.dims){
        use(v);setTy(u,v);
        var ix=args(X);
        if(ix.length!==v.dims.length)throw new Ferr('wrong number of subscripts on '+n);
        ix=ix.map(function(e){if(!numTy(e.ty))throw new Ferr(n+': non-integer subscript expression');return intE(e)});
        return substrOf(X,{k:'e',n:n,ix:ix,ty:v.ty,len:v.len,hf:ix.some(function(e){return e.hf})});
      }
      var ty0=tyOf(u,v);
      if(ty0.ty==='s'&&!v.ext&&v.cls!=='func'&&!has(u.sf,n)&&!v.fnres){ /* a substring of a character variable */
        var j=X.i+1,d=0,colon=false;
        for(;j<X.T.length;j++){var q=X.T[j];if(q.t==='o'&&q.v==='(')d++;else if(q.t==='o'&&q.v===')'){if(!d)break;d--}else if(!d&&q.t==='o'&&q.v===':')colon=true}
        if(colon){use(v);setTy(u,v);return substrOf(X,{k:'v',n:n,ty:v.ty,len:v.len})}
      }
      if(has(u.sf,n)){
        var sf=u.sf[n],A=args(X);
        if(A.length!==sf.args.length)throw new Ferr('statement function definition and argument list differ');
        return {k:'sf',n:n,a:A,ty:sf.ty,len:sf.len,hf:true};
      }
      if(isIntr(n)&&!v.ext&&!v.dummy&&!v.typedFn)return intrinsic(n,args(X),v);
      if(lhs)throw new Ferr('left side of assignment must be variable');
      var A2=args(X),ft=tyOf(u,v);
      if(v.cls==='sub')throw new Ferr('Declaration error for '+n+': subroutine invocation of function');
      if(v.fnres&&u.name===n)W('recursive call');
      v.cls='func';use(v);v.ty=ft.ty;v.len=ft.len;
      if(has(LIBF,n)&&!v.explicit){v.ty=LIBF[n];ft={ty:v.ty}}
      if(!v.dummy)ext(n);
      return {k:'f',n:n,a:A2,ty:ft.ty,len:ft.len,hf:true};
    }
    use(v);
    if(v.ext||v.cls==='func'||v.cls==='sub')return {k:'pn',n:n,ty:'p'}; /* a procedure passed as an argument */
    setTy(u,v);
    if(v.undef&&!v.undefSaid){v.undefSaid=true;throw new Ferr('Declaration error for '+n+': attempt to use undefined variable')}
    return substrOf(X,{k:'v',n:n,ty:v.ty,len:v.len,arr:!!v.dims});
  }
  function intrinsic(n,A,v){
    use(v);v.cls='intr';
    var sp=n,at;
    if(has(GEN,n)){
      if(!A.length)throw new Ferr('bad number of arguments to intrinsic '+n);
      at=A[0].ty==='h'?'i':A[0].ty;
      if(!has(GEN[n],at))throw new Ferr('bad argument type to intrinsic '+n);
      sp=GEN[n][at];
    }
    var S=SPEC[sp];
    if(S[2]===-2?A.length<2:S[2]===-1?A.length<1||A.length>2:A.length!==S[2])throw new Ferr('bad number of arguments to intrinsic '+n);
    A.forEach(function(x,i){
      var xt=x.ty==='h'?'i':x.ty;
      if(S[0]==='*'){if(!numTy(xt))throw new Ferr('bad argument type to intrinsic '+n)}
      else if(xt!==S[0]){
        if(n==='cmplx'||n==='dcmplx')return;
        if((sp==='max0'||sp==='min0'||sp==='amax0'||sp==='amin0'||sp==='mod')&&numTy(xt)&&false)return;
        throw new Ferr('bad argument type to intrinsic '+n);
      }
    });
    var ty=S[1];
    if(!/^(int|ifix|idint|float|real|sngl|dble|cmplx|dcmplx|ichar|char|iabs|abs|dabs|mod|max0|amax1|dmax1|amax0|max1|min0|amin1|dmin1|amin0|min1|aimag|dimag|conjg|dconjg|len)$/.test(sp))u.libs[sp.replace(/^[dcz](?=sqrt|exp|log|sin|cos|tan|abs|sign|dim|nint|int)/,'').replace(/^a(?=log|int|nint|mod|max|min)/,'')]=1;
    var node={k:'in',f:sp,a:A,ty:ty,aty:A[0].ty==='h'?'i':A[0].ty,len:sp==='char'?1:0,hf:A.some(function(x){return x.hf})};
    if(sp!=='cmplx'&&sp!=='dcmplx'&&(A.every(function(x){return x.k==='k'}))&&!/^(rand|irand)$/.test(sp)){try{return {k:'k',ty:ty,v:evalConst(node),len:node.len}}catch(e){if(!(e instanceof Sig))throw e}}
    return node;
  }
  function ext(n){if(u.exts.indexOf(n)<0)u.exts.push(n)}

  /* ---------- the executable statements ---------- */
  function label(st,o){
    o.line=line;
    if(st.label){
      var l=st.label;
      if(has(u.lline,l))E('Execution error: label '+l+' already defined');
      else{
        var rf=u.refl[String(l)];
        if(rf&&rf.blk!==0&&rf.blk<ctl.length)W('there is a branch to label '+l+' from outside block');
        u.lline[l]=line;u.labels[l]=u.stmts.length;o.label=l;
      }
      /* the DO loops that end here (exec.c enddo): IF blocks still open in them first */
      var j=ctl.length-1;while(j>=0&&ctl[j].k==='if')j--;
      if(j>=0&&ctl[j].term===l){
        while(ctl.length-1>j){E('Execution error: missing endif');var ib=ctl.pop();closeIf(ib,u.stmts.length)}
        while(ctl.length&&ctl[ctl.length-1].k==='do'&&ctl[ctl.length-1].term===l){var d=ctl.pop();d.st.term=l}
      }
    }
    u.stmts.push(o);
    return o;
  }
  function ref(l,exec,inner){var k=String(l);if(!has(u.refl,k)){u.refl[k]={line:line,blk:ctl.length+(inner?1:0)};u.reflOrder.push(k)}if(u.formats[k]&&exec)throw new Ferr('may not branch to a format');return +l}
  function lbl(X){var t=X.next();if(t.t!=='i')throw new Ferr('syntax error');return ref(t.v,true)}
  function exec(st,s,a){
    if(u.kind==='bdata')throw new Ferr('Execution error: unclassifiable statement');
    var o=execStmt(st,s,a);
    if(!o)return;
    if(o.k==='sfdef')return;
    if(lastJump&&!st.label&&!/^(else|elif|endif|end)$/.test(o.k))W('statement cannot be reached');
    u.state=2;
    label(st,o);
    lastJump=/^(goto|agoto|aif|ret|stop)$/.test(o.k);
    if(o.k==='do')ctl.push({k:'do',term:o.termL,st:o});
  }
  function execStmt(st,s,a){
    var rest=s.slice(a.at),X;
    switch(a.k){
      case 'let':{
        X=new Toks(lex(s,0));
        var t0=X.peek();
        if(t0.t==='n'&&X.is('(',1)){
          var v0=V(u,t0.v);
          if(!v0.dims&&!(tyOf(u,v0).ty==='s'&&hasColon(X))&&v0.cls!=='param'){
            if(u.state>=2)throw new Ferr('undimensioned array or statement function out of order');
            return sfDef(X,t0.v);
          }
        }
        var t=primary(X,true);
        if(t.k!=='v'&&t.k!=='e'&&t.k!=='ss'){if(t.k==='k')throw new Ferr('left side of assignment must be variable');throw new Ferr('syntax error')}
        if(t.k==='v'&&t.arr)throw new Ferr('left side of assignment must be variable');
        X.want('=');
        var e=expr(X);X.done();
        return {k:'let',t:t,e:assignConv(t,e)};
      }
      case 'logif':{
        X=new Toks(lex(rest,0));
        X.want('(');var c=expr(X);X.want(')');
        if(c.ty!=='l')throw new Ferr('non-logical expression in IF statement');
        var after=X.T.slice(X.i);
        if(after.length===1&&after[0].t==='n'&&after[0].v==='then'){ctl.push({k:'if',heads:[]});var bi={k:'bif',c:c};ctl[ctl.length-1].heads.push(bi);return bi}
        var restS=s.slice(s.length-restLen(rest,X));
        var c2=crunchAgain(restS),a2=analyz(c2);
        if(a2.k==='unknown'||a2.k==='bad')throw new Ferr('Execution error: unclassifiable statement');
        if(/^(do|logif|end|if|elseif|else|endif)$/.test(a2.k)||a2.k==='format'||KEYS.indexOf(a2.k)>=0&&!/^(goto|cgoto|agoto|call|return|stop|pause|read|write|print|continue|assign|open|close|rewind|backspace|endfile|arithif|let)$/.test(a2.k))throw new Ferr('syntax error');
        var inner=execStmt({label:0},c2.s,a2);
        if(inner&&inner.k==='sfdef')throw new Ferr('syntax error');
        return {k:'lif',c:c,s:inner};
      }
      case 'arithif':{
        X=new Toks(lex(rest,0));X.want('(');var e2=expr(X);X.want(')');
        if(!numTy(e2.ty)||e2.ty==='c'||e2.ty==='z')throw new Ferr('invalid type of arithmetic if expression');
        var L3=[lbl(X)];X.want(',');L3.push(lbl(X));X.want(',');L3.push(lbl(X));X.done();
        return {k:'aif',e:e2,l:L3};
      }
      case 'elseif':{
        var top=ctl[ctl.length-1];
        if(!top||top.k!=='if'||top.els)throw new Ferr('Execution error: elseif out of place');
        X=new Toks(lex(rest,0));X.want('(');var c3=expr(X);X.want(')');
        var th=X.next();if(th.t!=='n'||th.v!=='then')throw new Ferr('syntax error');X.done();
        if(c3.ty!=='l')throw new Ferr('non-logical expression in IF statement');
        var ei={k:'elif',c:c3};top.heads.push(ei);return ei;
      }
      case 'else':{
        var top2=ctl[ctl.length-1];
        if(rest)throw new Ferr('syntax error');
        if(!top2||top2.k!=='if'||top2.els)throw new Ferr('Execution error: else out of place');
        var el={k:'else'};top2.els=true;top2.heads.push(el);return el;
      }
      case 'endif':{
        var top3=ctl[ctl.length-1];
        if(rest)throw new Ferr('syntax error');
        if(!top3||top3.k!=='if')throw new Ferr('Execution error: endif out of place');
        ctl.pop();var ei2={k:'endif',heads:top3.heads};return ei2;
      }
      case 'do':{
        var m=/^(\d+),?/.exec(rest);
        if(!m)throw new Ferr('syntax error');
        X=new Toks(lex(rest.slice(m[0].length),0));
        var vn=X.name(),vv=V(u,vn);
        if(vv.cls==='param')throw new Ferr('symbolic constant not allowed as DO variable');
        if(vv.dims)throw new Ferr('syntax error');
        use(vv);setTy(u,vv);
        if(!numTy(vv.ty)||vv.ty==='c'||vv.ty==='z')throw new Ferr('bad type on DO variable');
        X.want('=');
        var e1=expr(X);if(!X.eat(','))throw new Ferr('too few DO parameters');
        var e3=null,eb=expr(X);if(X.eat(','))e3=expr(X);
        if(X.is(','))throw new Ferr('too many DO parameters');
        X.done();
        [e1,eb,e3].forEach(function(x){if(x&&(!numTy(x.ty)||x.ty==='c'||x.ty==='z'))throw new Ferr('bad type on DO parameter')});
        if(e3&&e3.k==='k'&&!(e3.ty==='c'||e3.ty==='z')&&+e3.v===0)throw new Ferr('zero DO increment');
        ctl.forEach(function(c4){if(c4.k==='do'&&c4.st.v.n===vn)throw new Ferr('nested loops with variable '+vn)});
        var termL=ref(+m[1],true,true);
        if(st.label&&+m[1]===st.label)throw new Ferr('Execution error: no backward DO loops');
        if(has(u.lline,+m[1]))throw new Ferr('Execution error: no backward DO loops');
        var dv={k:'v',n:vn,ty:vv.ty,len:vv.len};
        return {k:'do',v:dv,e1:cv(e1,vv.ty),e2:cv(eb,vv.ty),e3:e3?cv(e3,vv.ty):null,termL:+m[1]};
      }
      case 'continue':if(rest)throw new Ferr('syntax error');return {k:'cont'};
      case 'goto':{X=new Toks(lex(rest,0));var gl=lbl(X);X.done();return {k:'goto',l:gl}}
      case 'cgoto':{
        X=new Toks(lex(rest,0));X.want('(');var ls=[];do{ls.push(lbl(X))}while(X.eat(','));X.want(')');X.eat(',');
        var ge=expr(X);X.done();
        if(ge.ty!=='i'&&ge.ty!=='h')throw new Ferr('Execution error: computed goto index must be integer');
        return {k:'cgoto',ls:ls,e:ge};
      }
      case 'agoto':{
        X=new Toks(lex(rest,0));var an=X.name(),av=V(u,an);use(av);setTy(u,av);
        if(av.ty!=='i')throw new Ferr('assigned goto variable must be integer');
        var al=null;X.eat(',');if(X.eat('(')){al=[];do{al.push(lbl(X))}while(X.eat(','));X.want(')')}X.done();
        return {k:'agoto',v:{k:'v',n:an,ty:'i'},ls:al};
      }
      case 'assign':{
        var am=/^(\d+)to([a-z][a-z0-9_$]*)$/.exec(rest);if(!am)throw new Ferr('syntax error');
        var asv=V(u,am[2]);use(asv);setTy(u,asv);
        if(asv.ty!=='i')throw new Ferr('noninteger assign variable');
        ref(+am[1],false);
        return {k:'assign',l:+am[1],v:{k:'v',n:am[2],ty:'i'}};
      }
      case 'call':{
        X=new Toks(lex(rest,0));var cn=X.name(),cvn=V(u,cn),A=[];
        if(X.is('(')){X.want('(');if(!X.eat(')')){do{if(X.eat('*')){lbl(X);continue}A.push(expr(X))}while(X.eat(','));X.want(')')}}
        X.done();
        if(cvn.cls==='func'||cvn.cls==='intr'||cvn.dims||cvn.typed&&cvn.explicit&&!cvn.dummy)throw new Ferr('Declaration error for '+cn+': call to non-subroutine');
        cvn.cls='sub';use(cvn);
        if(!cvn.dummy)ext(cn);
        return {k:'call',n:cn,a:A,dummy:!!cvn.dummy};
      }
      case 'return':{
        X=new Toks(lex(rest,0));if(!X.end()){expr(X);X.done()}
        if(u.kind==='main'||u.kind==='bdata')W('RETURN statement in main or block data');
        return {k:'ret'};
      }
      case 'stop':case 'pause':{
        var msg=null;
        if(rest){
          X=new Toks(lex(rest,0));var mt=X.next();X.done();
          if(mt.t==='i'&&/^\d+$/.test(mt.s))msg=mt.s;
          else if(mt.t==='s')msg=mt.v;
          else if(mt.t==='n'){var pv2=V(u,mt.v,false);if(pv2&&pv2.cls==='param'&&(pv2.ty==='s'||pv2.ty==='i'))msg=String(pv2.pval);else throw new Ferr('Execution error: pause/stop argument must be constant')}
          else throw new Ferr('Execution error: pause/stop argument must be integer or string');
        }
        return {k:a.k,msg:msg};
      }
      case 'read':case 'write':case 'print':return ioStmt(a.k,rest);
      case 'open':case 'close':return openClose(a.k,rest);
      case 'inquire':return inquireStmt(rest);
      case 'rewind':case 'backspace':case 'endfile':return motion(a.k,rest);
    }
    throw new Ferr('Execution error: unclassifiable statement');
  }
  function closeIf(ib,at){var e={k:'endif',heads:ib.heads,line:line};u.stmts.splice(at,0,e);Object.keys(u.labels).forEach(function(k){if(u.labels[k]>=at)u.labels[k]++})}
  function hasColon(X){var j=X.i+2,d=0;for(;j<X.T.length;j++){var q=X.T[j];if(q.t==='o'&&q.v==='(')d++;else if(q.t==='o'&&q.v===')'){if(!d)return false;d--}else if(!d&&q.t==='o'&&q.v===':')return true}return false}
  function restLen(rest,X){ /* the length of what follows the condition of a logical IF, in the crunched text */
    var d=0,q=false;
    for(var i=0;i<rest.length;i++){var c=rest.charAt(i);if(c===GL)q=!q;if(q)continue;if(c==='(')d++;else if(c===')'){d--;if(!d)return rest.length-i-1}}
    return 0;
  }
  function crunchAgain(s){ /* a statement already crunched, for analyz: its parentheses and exposed = and , again */
    var par=0,eql=false,com=false,q=false;
    for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c===GL){q=!q;continue}if(q)continue;if(c==='(')par++;else if(c===')')par--;else if(par===0){if(c==='=')eql=true;else if(c===',')com=true}}
    return {s:s,parlev:par,expeql:eql,expcom:com,errs:[]};
  }
  function sfDef(X,n){
    var v=V(u,n);X.next();X.want('(');var A=[];
    if(!X.eat(')')){do{var t=X.next();if(t.t!=='n')throw new Ferr('non-variable argument in statement function definition');A.push(t.v)}while(X.eat(','));X.want(')')}
    X.want('=');
    var map={};A.forEach(function(a,i){map[a]=i});
    X.sfArgs=map;
    var body=expr(X);X.done();
    if(has(u.sf,n))throw new Ferr('Declaration error for '+n+': redeclaration of statement function');
    var t=tyOf(u,v);v.cls='sf';use(v);
    A.forEach(function(a){var av=V(u,a);if(!av.used&&!av.typed)av.sfOnly=true});
    u.sf[n]={args:A,body:assignConv({ty:t.ty,len:t.len},body),ty:t.ty,len:t.len,aty:A.map(function(a){return tyOf(u,V(u,a))})};
    u.state=Math.max(u.state,1);
    return {k:'sfdef'};
  }
  function assignConv(t,e){
    if(t.ty==='s'){if(e.ty!=='s')throw new Ferr('impossible conversion');return e}
    if(e.ty==='s'){
      if(e.k==='k'){W('implicit conversion of character to numeric type');return {k:'k',ty:t.ty,v:conv(charNum(e.v),'i',t.ty)}}
      throw new Ferr('impossible conversion');
    }
    if(t.ty==='l'){if(e.ty!=='l')throw new Ferr('impossible conversion');return e}
    if(e.ty==='l')throw new Ferr('impossible conversion');
    if(e.ty==='p')throw new Ferr('impossible conversion');
    return cv(e,t.ty);
  }

  /* ---------- I/O statements ---------- */
  function ioStmt(kw,rest){
    var X=new Toks(lex(rest,0)),o={k:'io',op:kw==='read'?'r':'w',unit:null,fmt:null,list:[],end:null,err:null,ios:null};
    if(kw==='print'||kw==='read'&&!X.is('(')||kw==='read'&&X.is('(')&&isFmtStart(X)){
      o.fmt=fmtSpec(X,true);
      if(!X.end()){X.want(',');o.list=ioList(X,o.op==='r')}
      X.done();
      if(o.fmt.nml&&o.list.length)throw new Ferr('no I/O list allowed in NAMELIST read/write');
      return o;
    }
    X.want('(');
    var pos=0;
    do{
      var t=X.peek();
      if(t.t==='n'&&X.is('=',1)){
        X.i+=2;var key=t.v;
        if(key==='unit')o.unit=unitSpec(X);
        else if(key==='fmt')o.fmt=fmtSpec(X);
        else if(key==='end'){o.end=lbl(X)}
        else if(key==='err'){o.err=lbl(X)}
        else if(key==='iostat'){var iv=primary(X,true);if(iv.ty!=='i'||iv.k!=='v'&&iv.k!=='e')throw new Ferr('iostat must be an integer variable');o.ios=iv}
        else if(key==='rec'){o.rec=expr(X);if(o.rec.ty!=='i'&&o.rec.ty!=='h')throw new Ferr('bad REC= clause')}
        else throw new Ferr('unknown iocontrol '+key);
      }else{
        if(pos===0)o.unit=unitSpec(X);
        else if(pos===1)o.fmt=fmtSpec(X);
        else throw new Ferr('illegal positional iocontrol');
        pos++;
      }
    }while(X.eat(','));
    X.want(')');
    if(o.unit===null)throw new Ferr('bad unit specifier');
    if(!X.end()){X.eat(',');o.list=ioList(X,o.op==='r')}
    X.done();
    if(o.fmt&&o.fmt.nml&&o.list.length)throw new Ferr('no I/O list allowed in NAMELIST read/write');
    if(o.fmt&&o.fmt.nml&&o.rec)throw new Ferr('direct namelist I/O not allowed');
    if(o.unit.internal&&!o.fmt)throw new Ferr('unformatted internal I/O not allowed');
    if(!o.fmt&&o.unit.star)throw new Ferr('syntax error');
    return o;
  }
  function isFmtStart(X){ /* read (format), list: a format in parentheses would be a string */
    return false;
  }
  function unitSpec(X){
    if(X.eat('*'))return {star:true};
    var e=expr(X);
    if(e.ty==='s'){if(e.k!=='v'&&e.k!=='e'&&e.k!=='ss')throw new Ferr('bad unit specifier');return {internal:true,e:e}}
    if(e.ty!=='i'&&e.ty!=='h')throw new Ferr('bad unit specifier type');
    return {e:e};
  }
  function fmtSpec(X,bare){
    if(X.eat('*'))return '*';
    var t=X.peek();
    if(t.t==='n'&&u.namelists&&has(u.namelists,t.v)&&(X.is(',',1)||X.is(')',1)||X.peek(1).t==='end')){X.next();return {nml:t.v}}
    if(t.t==='i'&&(bare?X.is(',',1)||X.peek(1).t==='end':X.is(',',1)||X.is(')',1))){X.next();var l=ref(t.v,false);return {l:l}}
    var e=expr(X);
    if(e.ty==='s')return {e:e};
    if(e.k==='v'&&e.ty==='i')return {av:e};
    throw new Ferr('bad format descriptor');
  }
  function ioList(X,rd){
    var L=[];
    do{L.push(ioItem(X,rd))}while(X.eat(','));
    return L;
  }
  function ioItem(X,rd){
    if(X.is('(')){
      var j=X.i+1,d=0,eqAt=-1;
      for(;j<X.T.length;j++){var q=X.T[j];if(q.t==='o'&&q.v==='(')d++;else if(q.t==='o'&&q.v===')'){if(!d)break;d--}else if(!d&&q.t==='o'&&q.v==='=')eqAt=j}
      if(eqAt>0){
        X.want('(');var items=[];
        for(;;){if(X.peek().t==='n'&&X.is('=',1))break;items.push(ioItem(X,rd));X.want(',')}
        var vn=X.name(),vv=V(u,vn);use(vv);setTy(u,vv);X.want('=');
        var e1=expr(X);X.want(',');var e2=expr(X),e3=null;if(X.eat(','))e3=expr(X);X.want(')');
        return {k:'ido',v:{k:'v',n:vn,ty:vv.ty},e1:cv(e1,vv.ty),e2:cv(e2,vv.ty),e3:e3?cv(e3,vv.ty):null,items:items};
      }
    }
    var e=expr(X);
    if(rd&&e.k!=='v'&&e.k!=='e'&&e.k!=='ss')throw new Ferr('non-left side in READ list');
    if(e.ty==='p')throw new Ferr('syntax error');
    return e;
  }
  function inquireStmt(rest){ /* INQUIRE (inquire.c): by unit or by file, the specifiers given back into variables */
    var X=new Toks(lex(rest,0)),sp={},pos=0;
    X.want('(');
    do{
      var t=X.peek();
      if(t.t==='n'&&X.is('=',1)){X.i+=2;var key=t.v;
        if(key==='err')sp.err=lbl(X);
        else if(key==='unit'||key==='file')sp[key]=expr(X);
        else if(/^(iostat|exist|opened|number|named|name|access|sequential|direct|form|formatted|unformatted|recl|nextrec|blank)$/.test(key))sp[key]=primary(X,true);
        else throw new Ferr('invalid control '+key+' for statement');
      }else{if(pos++)throw new Ferr('illegal positional iocontrol');sp.unit=expr(X)}
    }while(X.eat(','));
    X.want(')');X.done();
    if(!sp.unit===!sp.file)throw new Ferr('inquire: unit and file both given or neither');
    return {k:'inquire',sp:sp};
  }
  function openClose(kw,rest){
    var X=new Toks(lex(rest,0)),sp={},pos=0;
    X.want('(');
    do{
      var t=X.peek();
      if(t.t==='n'&&X.is('=',1)){X.i+=2;var key=t.v;
        if(key==='err')sp.err=lbl(X);
        else if(key==='iostat'){sp.ios=primary(X,true)}
        else if(/^(unit|file|status|access|form|recl|blank)$/.test(key))sp[key]=expr(X);
        else throw new Ferr('invalid control '+key+' for statement');
      }else{if(pos++)throw new Ferr('illegal positional iocontrol');sp.unit=expr(X)}
    }while(X.eat(','));
    X.want(')');X.done();
    if(!sp.unit||sp.unit.ty!=='i')throw new Ferr(kw==='open'?'bad unit in open':'bad unit in close statement');
    if(sp.file&&sp.file.ty!=='s')throw new Ferr('bad file in open');
    return {k:kw,sp:sp};
  }
  function motion(kw,rest){
    var X=new Toks(lex(rest,0)),sp={};
    if(X.is('(')){X.want('(');var pos=0;do{var t=X.peek();if(t.t==='n'&&X.is('=',1)){X.i+=2;if(t.v==='unit')sp.unit=expr(X);else if(t.v==='err')sp.err=lbl(X);else if(t.v==='iostat')sp.ios=primary(X,true);else throw new Ferr('invalid control '+t.v+' for statement')}else{if(pos++)throw new Ferr('illegal positional iocontrol');sp.unit=expr(X)}}while(X.eat(','));X.want(')')}
    else sp.unit=expr(X);
    X.done();
    if(!sp.unit||sp.unit.ty!=='i')throw new Ferr('bad unit in I/O motion statement');
    return {k:kw,sp:sp};
  }

  /* ---------- the end of a unit: what is still open, the labels never defined, the names never used ---------- */
  function endUnit(){
    if(ctl.length){E('DO loop or BLOCK IF not closed');ctl=[]}
    u.reflOrder.slice().sort(function(a,b){return a-b}).forEach(function(l){if(!has(u.lline,l))E('missing statement number '+l)});
    var unused=u.order.filter(function(n){var v=u.vars[n];return !v.used&&!v.dummy&&!v.fnres&&!v.sfOnly&&v.cls!=='param'});
    unused.map(function(n,i){var h=0;for(var k=0;k<n.length;k++)h+=n.charCodeAt(k);return {n:n,h:h%1009,i:i}})
      .sort(function(a,b){return a.h-b.h||a.i-b.i}).forEach(function(x){W('local variable '+x.n+' never used')});
    resolve(u);
    u=null;
  }
  function resolve(u){ /* the block IFs' branches, the DO loops' ends, labels to statements */
    u.stmts.forEach(function(o,i){
      if(o.k==='endif'){
        var H=o.heads;
        H.forEach(function(h,j){h.next=j+1<H.length?u.stmts.indexOf(H[j+1]):i;if(h.k!=='bif')h.endif=i});
      }
      if(o.k==='do'){o.term=has(u.labels,o.termL)?u.labels[o.termL]:u.stmts.length}
    });
  }
}

/* constants worked out at compile time, with the run-time's own arithmetic */
function evalConst(n){return ev(n,{u:{vars:{}},vw:{}})}

/* ================================================================================================================
   The run-time: storage, expressions, statements. Variables are static, as f77 keeps them; storage is in 4-byte words,
   so that COMMON and EQUIVALENCE line names up as the VAX does; an argument is passed by its place
   ================================================================================================================ */
function num(x){return typeof x==='number'?x:0}
function fit(s,len){s=String(s);return s.length>=len?s.slice(0,len):s+' '.repeat(len-s.length)}
function rd(w,k){
  var i=w.a+(k|0)*w.cw,x=w.m[i];
  switch(w.ty){
    case 's':{if(typeof x!=='string')x='\0'.repeat(w.flen||w.len);return w.co!==undefined?x.substr(w.co,w.len):x.slice(0,w.len)}
    case 'c':return [num(x),num(w.m[i+1])];
    case 'z':return [num(x),num(w.m[i+2])];
    case 'l':return !!x;
  }
  return num(x);
}
function wr(w,k,v){
  var i=w.a+(k|0)*w.cw;
  switch(w.ty){
    case 's':{
      if(w.co!==undefined){var b=w.m[i],fl=w.flen;if(typeof b!=='string')b='\0'.repeat(fl);w.m[i]=b.slice(0,w.co)+fit(v,w.len)+b.slice(w.co+w.len);return}
      w.m[i]=fit(v,w.len);return;
    }
    case 'c':w.m[i]=v[0];w.m[i+1]=v[1];return;
    case 'z':w.m[i]=v[0];w.m[i+2]=v[1];return;
  }
  w.m[i]=v;
}
function view(m,a,ty,len){return {m:m,a:a,ty:ty,len:len,cw:words(ty,len)}}
function RunSig(sig,msg){this.sig=sig;this.msg=msg}
function Exit(code,msg){this.code=code;this.msg=msg} /* the program's end: STOP, END in MAIN, exit */
function Abort(code,lines){this.code=code;this.lines=lines} /* f77_abort: its words, then *** Execution terminated */
function Ret(){}
var NEED={}; /* the keyboard has given all it has: the statement waits for a line and starts again */

/* VAX F floating seen as an integer and back: a REAL passed where an INTEGER is wanted, or the other way */
function i2f(n){
  var lo=n&0xffff,hi=(n>>>16)&0xffff,e=(lo>>7)&0xff,s=lo>>15;
  if(e===0)return 0;
  var f=((lo&0x7f)*65536+hi)/16777216+0.5;
  return (s?-1:1)*f*Math.pow(2,e-128);
}
function f2i(x){
  if(x===0)return 0;
  var s=x<0?1:0,a=Math.abs(x),e=Math.floor(Math.log2(a))+129,f=a/Math.pow(2,e-128);
  if(f>=1){f/=2;e++}if(f<0.5){f*=2;e--}
  var fr24=Math.round((f-0.5)*16777216);if(fr24>=8388608){fr24=0;e++}
  if(e<=0)return 0;if(e>255)e=255;
  var lo=(s<<15)|(e<<7)|((fr24>>16)&0x7f),hi=fr24&0xffff;
  return (lo|(hi<<16))|0;
}

function Prog(mods,opt,argv){ /* mods: [{units, file}] linked */
  var self=this;
  this.units={};this.commons={};this.opt=opt||{};this.argv=argv||[];this.randx=1;this.steps=0;
  this.entries={}; /* ENTRY names: the unit, and where in it they start */
  mods.forEach(function(md){md.units.forEach(function(u){u.file=md.file;u.check=md.check;self.units[u.kind==='main'?'MAIN_':u.kind==='bdata'?'BLOCKDATA_'+(u.name||''):u.name]=u;(u.entries||[]).forEach(function(e){self.entries[e.name]={u:u,e:e}})})});
  Object.keys(this.units).forEach(function(k){self.alloc(self.units[k])});
  Object.keys(this.units).forEach(function(k){self.initData(self.units[k])});
}
Prog.prototype.cblock=function(name){return this.commons[name]||(this.commons[name]={m:[],size:0})};
Prog.prototype.constDims=function(u,v){ /* bounds that are constants */
  return v.dims.map(function(d){var lo=d[0].k==='k'?d[0].v:1,hi=d[1]===null?lo:d[1].k==='k'?d[1].v:lo;return [lo,hi]});
};
function nElems(D){var n=1;D.forEach(function(d){n*=Math.max(0,d[1]-d[0]+1)});return n}
Prog.prototype.alloc=function(u){
  var self=this,st={},place={};u.st=st;
  u.order.forEach(function(n){
    var v=u.vars[n];if(v.ty===null||v.ty===undefined){var t=tyOf(u,v);v.ty=t.ty;v.len=t.len}
  });
  /* COMMON: the members one after another */
  u.commonOrder.forEach(function(b){
    var blk=self.cblock(b),off=0;
    u.common[b].forEach(function(n){
      var v=u.vars[n],cw=words(v.ty,v.len),cnt=v.dims?nElems(self.constDims(u,v)):1;
      place[n]={blk:blk,off:off};off+=cw*cnt;
    });
    blk.size=Math.max(blk.size,off);
  });
  /* the rest, each in a block of its own, and EQUIVALENCE joining them */
  var local=u.order.filter(function(n){var v=u.vars[n];return !place[n]&&!v.dummy&&v.cls!=='param'&&v.cls!=='func'&&v.cls!=='sub'&&v.cls!=='intr'&&v.cls!=='sf'&&v.cls!=='proc'&&!v.ext});
  local.forEach(function(n){place[n]={blk:{m:[],size:0,local:true},off:0}});
  function eoff(n,ix){
    var v=u.vars[n];if(!ix||!v.dims)return ix&&ix.length?(ix[0]-1)*words(v.ty,v.len):0;
    var D=self.constDims(u,v),k=0,mul=1;
    if(ix.length===1&&D.length>1){k=ix[0]-1}
    else ix.forEach(function(s,i){k+=(s-D[i][0])*mul;mul*=D[i][1]-D[i][0]+1});
    return k*words(v.ty,v.len);
  }
  u.equiv.forEach(function(g){
    var a=g[0];if(!place[a.n])return;
    g.slice(1).forEach(function(x){
      if(!place[x.n])return;
      var pa=place[a.n],px=place[x.n],A=pa.off+eoff(a.n,a.ix),X=px.off+eoff(x.n,x.ix);
      if(pa.blk===px.blk)return;
      var shift=A-X,old=px.blk;
      if(!old.local&&pa.blk.local){ /* the block joins the common one */
        var sh=X-A,ob=pa.blk;Object.keys(place).forEach(function(k){if(place[k].blk===ob){place[k]={blk:old,off:place[k].off+sh}}});return;
      }
      Object.keys(place).forEach(function(k){if(place[k].blk===old){place[k]={blk:pa.blk,off:place[k].off+shift}}});
    });
  });
  var lows=new Map();
  Object.keys(place).forEach(function(k){var p=place[k];if(p.blk.local){var lo=lows.has(p.blk)?lows.get(p.blk):0;lows.set(p.blk,Math.min(lo,p.off))}});
  Object.keys(place).forEach(function(k){
    var p=place[k],v=u.vars[k],off=p.off-(p.blk.local?lows.get(p.blk):0);
    var w=view(p.blk.m,off,v.ty,v.len);
    if(v.dims){w.dims=self.constDims(u,v);w.n=nElems(w.dims);w.asz=v.dims.some(function(d){return d[1]===null})}
    var cnt=w.n||1,z=zero(v.ty,v.len);
    for(var i=0;i<cnt;i++){var at=w.a+i*w.cw;if(w.m[at]===undefined)wr(w,i,z)}
    st[k]=w;
  });
};
Prog.prototype.initData=function(u){
  var self=this,F={u:u,vw:u.st,prog:this};
  u.data.forEach(function(d){
    var refs=[];
    (function walk(L){
      L.forEach(function(x){
        if(x.k==='ido'){
          var vw=F.vw[x.v],e1=ev(x.e1,F),e2=ev(x.e2,F),e3=x.e3?ev(x.e3,F):1;
          for(var i=e1;e3>0?i<=e2:i>=e2;i+=e3){wr(vw,0,i);walk(x.items)}
          return;
        }
        var w=F.vw[x.n];if(!w)return;
        if(x.k==='v'&&w.dims){for(var j=0;j<w.n;j++)refs.push([w,j]);return}
        if(x.k==='e'){refs.push([w,index(w,x.ix,F,x)]);return}
        if(x.k==='ss'){refs.push([subview(x,F),0]);return}
        refs.push([w,0]);
      });
    })(d.names);
    refs.forEach(function(r,i){
      var c=d.vals[i];if(!c)return;
      var w=r[0],val=c.v;
      if(w.ty==='s')val=c.ty==='s'?val:String(val);
      else if(c.ty==='s')val=conv(charNum(val),'i',w.ty);
      else val=conv(val,c.ty,w.ty);
      wr(w,r[1],val);
    });
  });
};
function index(w,ix,F,node){ /* the element, from 0; -C checks it (s_rnge.c) */
  var D=w.dims,k=0,mul=1;
  for(var i=0;i<ix.length;i++){var s=ev(ix[i],F);k+=(s-D[i][0])*mul;mul*=D[i][1]-D[i][0]+1}
  if(F.u.check&&!w.asz&&(k<0||k>=w.n)){
    throw new Abort(-2,['Subscript out of range on file line '+F.line+', procedure '+(F.u.kind==='main'?'MAIN    ':F.u.name.slice(0,8))+'.', /* s_rnge prints the name f77 gives it up to its _ (show_: show), or 8 characters: MAIN and its spaces */
      'Attempt to access the '+(k+1)+'-th element of variable '+node.n.slice(0,6)+'.']);
  }
  return k;
}
function subview(e,F){ /* the place of a substring: a view of part of its string */
  var b=e.b,w;
  if(b.k==='v')w=F.vw[b.n];
  else if(b.k==='e'){var aw=F.vw[b.n],k=index(aw,b.ix,F,b);w=view(aw.m,aw.a+k*aw.cw,'s',aw.len);if(aw.co!==undefined){w.co=aw.co;w.flen=aw.flen}}
  else return null;
  var full=w.len,lo=e.lo?ev(e.lo,F):1,hi=e.hi?ev(e.hi,F):full;
  var v2=view(w.m,w.a,'s',Math.max(0,hi-lo+1));v2.co=(w.co||0)+lo-1;v2.flen=w.co!==undefined?w.flen:full;
  return v2;
}
function cmpS(a,b){var n=Math.max(a.length,b.length);a=a.padEnd(n);b=b.padEnd(n);return a<b?-1:a>b?1:0}
function cdiv(a,b,dbl){
  var R=dbl?dr:fr,abr=Math.abs(b[0]),abi=Math.abs(b[1]),ratio,den;
  if(abr<=abi){
    if(abi===0)throw new Abort(33,['complex division by zero']);
    ratio=b[0]/b[1];den=b[1]*(1+ratio*ratio);
    return [R((a[0]*ratio+a[1])/den),R((a[1]*ratio-a[0])/den)];
  }
  ratio=b[1]/b[0];den=b[0]*(1+ratio*ratio);
  return [R((a[0]+a[1]*ratio)/den),R((a[1]-a[0]*ratio)/den)];
}
function arith(op,ty,a,b){
  switch(ty){
    case 'i':case 'h':{
      var r=op==='+'?(a+b)|0:op==='-'?(a-b)|0:op==='*'?Math.imul(a,b):idiv(a,b);
      return ty==='h'?(r<<16>>16):r;
    }
    case 'r':case 'd':{
      var R=ty==='r'?fr:dr;
      if(op==='/'&&b===0)throw fpe('Floating divide by zero');
      return R(op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b);
    }
    case 'c':case 'z':{
      var Q=ty==='c'?fr:dr;
      if(op==='+')return [Q(a[0]+b[0]),Q(a[1]+b[1])];
      if(op==='-')return [Q(a[0]-b[0]),Q(a[1]-b[1])];
      if(op==='*')return [Q(a[0]*b[0]-a[1]*b[1]),Q(a[0]*b[1]+a[1]*b[0])];
      return cdiv(a,b,ty==='z');
    }
  }
  return 0;
}
function power(e,a,b){
  var ty=e.ty,bt=e.b.ty;
  if(bt==='i'||bt==='h'){
    if(ty==='i'||ty==='h'){ /* pow_ii.c */
      if(b===0)return 1;
      if(a===0){if(b>0)return 0;throw fpe('Integer divide by 0')}
      if(a===1)return 1;
      if(a===-1){var n=b;if(n<0){if(n<-2)n+=2;n=-n}return n%2===0?1:-1}
      if(b<0)return 0;
      var p=1,x=a;for(;;){if(b&1)p=Math.imul(p,x);if(b>>=1)x=Math.imul(x,x);else break}
      return p;
    }
    if(ty==='c'||ty==='z'){
      var q=[1,0],y=a,m=b;if(m<0){y=cdiv([1,0],y,ty==='z');m=-m}
      for(;m;m>>=1){if(m&1)q=arith('*',ty,q,y);if(m>1)y=arith('*',ty,y,y)}
      return q;
    }
    var pw=1,xx=a,nn=b; /* pow_ri.c, pow_di.c */
    if(nn!==0){if(nn<0){if(xx===0)return ty==='r'?fr(pw):pw;nn=-nn;xx=1/xx}for(;;){if(nn&1)pw*=xx;if(nn>>=1)xx*=xx;else break}}
    return ty==='r'?fr(pw):dr(pw);
  }
  if(ty==='c'||ty==='z'){ /* pow_zz: through log and exp */
    if(a[0]===0&&a[1]===0)return [0,0];
    var lr=Math.log(Math.hypot(a[0],a[1])),li=Math.atan2(a[1],a[0]),er=Math.exp(lr*b[0]-li*b[1]),ei=li*b[0]+lr*b[1];
    var Q2=ty==='c'?fr:dr;return [Q2(er*Math.cos(ei)),Q2(er*Math.sin(ei))];
  }
  if(a<0||a===0&&b<=0)throw rop();
  return ty==='r'?fr(Math.pow(a,b)):dr(Math.pow(a,b));
}
function lib(f,x,ty){ /* a math library result: what it cannot do is a reserved operand */
  if(x!==x||!isFinite(x))throw rop();
  return ty==='d'?dr(x):fr(x);
}
function nint(x){return x>=0?Math.floor(x+0.5):-Math.floor(-x+0.5)}
function intr(e,A){
  var f=e.f,t=e.ty,aty=e.aty,R=function(x){return lib(f,x,t)};
  switch(f){
    case 'int':case 'ifix':case 'idint':return i32(aty==='c'||aty==='z'?A[0][0]:A[0]);
    case 'float':case 'real':case 'sngl':return fr(aty==='c'||aty==='z'?A[0][0]:A[0]);
    case 'dble':return dr(aty==='c'||aty==='z'?A[0][0]:A[0]);
    case 'cmplx':case 'dcmplx':{var Q=f==='cmplx'?fr:dr;if(aty==='c'||aty==='z')return [Q(A[0][0]),Q(A[0][1])];return [Q(A[0]),Q(A.length>1?(e.a[1].ty==='c'||e.a[1].ty==='z'?A[1][0]:A[1]):0)]}
    case 'ichar':return A[0].charCodeAt(0)&255||0;
    case 'char':return String.fromCharCode(A[0]&255);
    case 'aint':case 'dint':return t==='r'?fr(trunc(A[0])):dr(trunc(A[0]));
    case 'anint':case 'dnint':return t==='r'?fr(nint(A[0])):dr(nint(A[0]));
    case 'nint':case 'idnint':return i32(nint(A[0]));
    case 'iabs':return Math.abs(A[0])|0;
    case 'abs':case 'dabs':return Math.abs(A[0]);
    case 'cabs':case 'zabs':return R(Math.hypot(A[0][0],A[0][1]));
    case 'mod':return A[1]===0?(function(){throw fpe('Integer divide by 0')})():(A[0]%A[1])|0;
    case 'amod':case 'dmod':if(A[1]===0)throw rop();return t==='r'?fr(A[0]-trunc(A[0]/A[1])*A[1]):dr(A[0]-trunc(A[0]/A[1])*A[1]);
    case 'isign':case 'sign':case 'dsign':{var mg=Math.abs(A[0]);return A[1]<0?-mg:mg}
    case 'idim':case 'dim':case 'ddim':{var df=A[0]>A[1]?arith('-',t,A[0],A[1]):0;return df}
    case 'dprod':return dr(A[0]*A[1]);
    case 'max0':case 'amax1':case 'dmax1':case 'amax0':case 'max1':case 'min0':case 'amin1':case 'dmin1':case 'amin0':case 'min1':{
      var mx=/max/.test(f),best=A[0];A.forEach(function(x){if(mx?x>best:x<best)best=x});
      return t==='i'?i32(best):t==='r'?fr(best):best;
    }
    case 'len':return e.a[0].len>=0?A[0].length:A[0].length;
    case 'index':{return A[0].indexOf(A[1])+1}
    case 'aimag':case 'dimag':return A[0][1];
    case 'conjg':case 'dconjg':return [A[0][0],-A[0][1]];
    case 'sqrt':case 'dsqrt':if(A[0]<0)throw rop();return R(Math.sqrt(A[0]));
    case 'csqrt':case 'zsqrt':{var z=A[0],r=Math.hypot(z[0],z[1]),sr=Math.sqrt((r+Math.abs(z[0]))/2),Q3=t==='c'?fr:dr;if(sr===0)return [0,0];if(z[0]>=0)return [Q3(sr),Q3(z[1]/(2*sr))];return [Q3(Math.abs(z[1])/(2*sr)),Q3(z[1]<0?-sr:sr)]}
    case 'exp':case 'dexp':return R(Math.exp(A[0]));
    case 'cexp':case 'zexp':{var ex=Math.exp(A[0][0]),Q4=t==='c'?fr:dr;if(!isFinite(ex))throw rop();return [Q4(ex*Math.cos(A[0][1])),Q4(ex*Math.sin(A[0][1]))]}
    case 'alog':case 'dlog':if(A[0]<=0)throw rop();return R(Math.log(A[0]));
    case 'clog':case 'zlog':{var Q5=t==='c'?fr:dr,ab=Math.hypot(A[0][0],A[0][1]);if(ab===0)throw rop();return [Q5(Math.log(ab)),Q5(Math.atan2(A[0][1],A[0][0]))]}
    case 'alog10':case 'dlog10':if(A[0]<=0)throw rop();return R(Math.log10(A[0]));
    case 'sin':case 'dsin':return R(Math.sin(A[0]));
    case 'cos':case 'dcos':return R(Math.cos(A[0]));
    case 'csin':case 'zsin':{var Q6=t==='c'?fr:dr;return [Q6(Math.sin(A[0][0])*Math.cosh(A[0][1])),Q6(Math.cos(A[0][0])*Math.sinh(A[0][1]))]}
    case 'ccos':case 'zcos':{var Q7=t==='c'?fr:dr;return [Q7(Math.cos(A[0][0])*Math.cosh(A[0][1])),Q7(-Math.sin(A[0][0])*Math.sinh(A[0][1]))]}
    case 'tan':case 'dtan':return R(Math.tan(A[0]));
    case 'asin':case 'dasin':if(Math.abs(A[0])>1)throw rop();return R(Math.asin(A[0]));
    case 'acos':case 'dacos':if(Math.abs(A[0])>1)throw rop();return R(Math.acos(A[0]));
    case 'atan':case 'datan':return R(Math.atan(A[0]));
    case 'atan2':case 'datan2':if(A[0]===0&&A[1]===0)throw rop();return R(Math.atan2(A[0],A[1]));
    case 'sinh':case 'dsinh':return R(Math.sinh(A[0]));
    case 'cosh':case 'dcosh':return R(Math.cosh(A[0]));
    case 'tanh':case 'dtanh':return R(Math.tanh(A[0]));
    case 'lge':return cmpS(A[0],A[1])>=0;case 'lgt':return cmpS(A[0],A[1])>0;case 'lle':return cmpS(A[0],A[1])<=0;case 'llt':return cmpS(A[0],A[1])<0;
  }
  throw new Ferr('impossible intrinsic '+f);
}
function ev(e,F){ /* an expression with no call of a program's own function in it */
  switch(e.k){
    case 'k':return e.v;
    case 'v':{var w=F.vw[e.n];return w?rd(w,0):zero(e.ty,e.len)}
    case 'e':{var aw=F.vw[e.n];return rd(aw,index(aw,e.ix,F,e))}
    case 'ss':{
      var sv=e.b.k==='k'||e.b.k==='sa'?null:subview(e,F);
      if(sv)return rd(sv,0);
      var str=ev(e.b,F),lo=e.lo?ev(e.lo,F):1,hi=e.hi?ev(e.hi,F):str.length;return str.slice(lo-1,hi);
    }
    case 'sa':return F.sfv[e.i];
    case 'par':return ev(e.a,F);
    case 'neg':{var a=ev(e.a,F);switch(e.ty){case 'i':return (-a)|0;case 'h':return (-a)<<16>>16;case 'c':case 'z':return [-a[0],-a[1]];default:return -a}}
    case 'ar':return arith(e.op,e.ty,ev(e.a,F),ev(e.b,F));
    case 'pow':return power(e,ev(e.a,F),ev(e.b,F));
    case 'cv':return conv(ev(e.a,F),e.a.ty,e.ty);
    case 'cat':return ev(e.a,F)+ev(e.b,F);
    case 'rel':{
      var x=ev(e.a,F),y=ev(e.b,F),c;
      if(e.ct==='s')c=cmpS(x,y);
      else if(e.ct==='c'||e.ct==='z'){x=conv(x,e.a.ty,e.ct);y=conv(y,e.b.ty,e.ct);c=x[0]===y[0]&&x[1]===y[1]?0:1}
      else{x=conv(x,e.a.ty,e.ct);y=conv(y,e.b.ty,e.ct);c=x<y?-1:x>y?1:0}
      switch(e.op){case 'eq':return c===0;case 'ne':return c!==0;case 'lt':return c<0;case 'le':return c<=0;case 'gt':return c>0;default:return c>=0}
    }
    case 'lg':{var p=ev(e.a,F);if(e.op==='and')return p&&ev(e.b,F);if(e.op==='or')return p||ev(e.b,F);var q=ev(e.b,F);return e.op==='eqv'?p===q:p!==q}
    case 'not':return !ev(e.a,F);
    case 'lgi':return ev(e.a,F)?1:0;
    case 'in':return intr(e,e.a.map(function(x){return ev(x,F)}));
  }
  throw new Ferr('impossible expression '+e.k);
}
function* evG(e,F,P2){ /* one that may call the program's own functions: those run as statements do */
  if(!e.hf)return ev(e,F);
  if(e.k==='f')return yield* P2.call(e.n,e.a,F,e);
  if(e.k==='sf'){
    var sf=F.u.sf[e.n],vals=[];
    for(var i=0;i<e.a.length;i++){var x=e.a[i],xv=yield* evG(x,F,P2),at=sf.aty[i];vals.push(numTy(at.ty)&&numTy(x.ty)?conv(xv,x.ty,at.ty):at.ty==='s'?fit(xv,at.len>0?at.len:String(xv).length):xv)}
    return yield* evG(sf.body,{u:F.u,vw:F.vw,sfv:vals,line:F.line,prog:F.prog},P2);
  }
  var c=Object.assign({},e);c.hf=false;
  for(var k of ['a','b','lo','hi']){
    var s=e[k];
    if(s&&typeof s==='object'&&!Array.isArray(s)&&s.hf)c[k]={k:'k',ty:s.ty,v:yield* evG(s,F,P2)};
  }
  if(Array.isArray(e.a)){c.a=[];for(var y of e.a)c.a.push(y.hf?{k:'k',ty:y.ty,v:yield* evG(y,F,P2),len:y.len}:y)}
  if(e.ix){c.ix=[];for(var z of e.ix)c.ix.push(z.hf?{k:'k',ty:'i',v:yield* evG(z,F,P2)}:z)}
  return ev(c,F);
}

/* ---------- the statements of a unit, and calls ---------- */
Prog.prototype.call=function*(name,A,F,node){
  var bind=F.vw[name];
  if(bind&&bind.proc)name=bind.proc;
  var u=this.units[name],self=this,rt=this.rt,ent=null;
  if(!u&&has(this.entries,name)){ent=this.entries[name].e;u=this.entries[name].u}
  if(!u){ /* libF77 and libU77 */
    var vals=[];for(var x of A)vals.push(yield* evG(x,F,this));
    switch(name){
      case 'rand':case 'irand':case 'drand':{
        if(vals.length&&vals[0])this.randx=vals[0]|0;
        this.randx=(Math.imul(this.randx,1103515245)+12345)|0;var r=this.randx&0x7fffffff;
        return name==='irand'?r:name==='rand'?fr(r/2147483647):r/2147483647;
      }
      case 'iargc':return this.argv.length-1;
      case 'getarg':{var w=this.actual(A[1],F);if(w&&w.ty==='s')wr(w,0,this.argv[vals[0]]!==undefined&&vals[0]>=0?this.argv[vals[0]]:'');return}
      case 'exit':throw new Exit(vals.length?vals[0]|0:0);
    }
    throw new Abort(1,[name+': not loaded']);
  }
  var act=[];
  for(var a of A)act.push(a.k==='pn'?{proc:a.n}:(a.k==='v'||a.k==='e'||a.k==='ss')&&!a.hf?this.actual(a,F):this.temp(yield* evG(a,F,this),a));
  var vw=Object.create(u.st),F2={u:u,vw:vw,prog:this,line:0},args=ent?ent.args:u.args;
  if(u.entries)u.order.forEach(function(n){var v=u.vars[n];if(v.dummy&&args.indexOf(n)<0)vw[n]=view([zero(v.ty,v.len)],0,v.ty,v.len)}); /* the other ways in's arguments */
  args.forEach(function(n,i){
    var v=u.vars[n],w=act[i];
    if(!w){vw[n]=view([zero(v.ty,v.len)],0,v.ty,v.len);return}
    if(w.proc){vw[n]=w;return}
    var ty=v.ty||tyOf(u,v).ty,len=v.len;
    if(ty==='s'&&len<0)len=w.len;
    if(v.dims){var d=view(w.m,w.a,ty,len);if(w.co!==undefined){d.co=w.co;d.flen=w.flen}vw[n]=d;return}
    if(w.ty===ty&&(ty!=='s'||len===w.len)){vw[n]=w;return}
    if(ty==='s'){var s2=view(w.m,w.a,'s',Math.min(len,w.len));if(w.co!==undefined){s2.co=w.co;s2.flen=w.flen}else{s2.co=0;s2.flen=w.flen||w.len}vw[n]=s2;return}
    if((w.ty==='i'&&ty==='r')||(w.ty==='r'&&ty==='i')){ /* the same four bytes, read as the other type */
      vw[n]=view([w.ty==='i'?i2f(rd(w,0)):f2i(rd(w,0))],0,ty,len);return;
    }
    vw[n]=view([conv(rd(w,0),w.ty,ty)],0,ty,len);
  });
  args.forEach(function(n){ /* adjustable bounds, from the arguments now bound */
    var v=u.vars[n],w=vw[n];if(!v.dims||w.proc)return;
    w.dims=v.dims.map(function(d){var lo=ev(d[0],F2);return [lo,d[1]===null?lo:ev(d[1],F2)]});
    w.asz=v.dims.some(function(d){return d[1]===null});w.n=nElems(w.dims);
  });
  Object.keys(u.st).forEach(function(n){var v=u.vars[n];if(v&&v.dims&&v.dims.some(function(d){return d[0].k!=='k'||d[1]&&d[1].k!=='k'})){var w=Object.assign({},u.st[n]);w.dims=v.dims.map(function(d){var lo=ev(d[0],F2);return [lo,d[1]===null?lo:ev(d[1],F2)]});w.n=nElems(w.dims);vw[n]=w}});
  rt.depth++;
  try{yield* this.exec(u,F2,ent?ent.at:0)}finally{rt.depth--}
  if(node){ /* the result, as the caller takes its type to be */
    var res=u.st[ent?ent.name:u.name],v=res?rd(res,0):zero(node.ty,node.len),rt2=res?res.ty:node.ty;
    if(rt2===node.ty)return node.ty==='s'?fit(v,node.len>0?node.len:v.length):v;
    if(node.ty==='s')return fit(typeof v==='string'?v:aOf(v,rt2),node.len>0?node.len:4);
    if(rt2==='s')v=charNum(v),rt2='i';
    if(rt2==='i'&&node.ty==='r')return i2f(v);
    if(rt2==='r'&&node.ty==='i')return f2i(v);
    return numTy(node.ty)&&numTy(rt2)||node.ty==='l'?conv(v,rt2,node.ty):zero(node.ty,node.len);
  }
};
Prog.prototype.actual=function(a,F){ /* the place an argument names */
  if(a.k==='v'){var w=F.vw[a.n];return w||this.temp(zero(a.ty,a.len),a)}
  if(a.k==='e'){var aw=F.vw[a.n],k=index(aw,a.ix,F,a),e=view(aw.m,aw.a+k*aw.cw,aw.ty,aw.len);if(aw.co!==undefined){e.co=aw.co;e.flen=aw.flen}return e}
  if(a.k==='ss')return subview(a,F);
  return null;
};
Prog.prototype.temp=function(v,a){var ty=a.ty==='p'?'i':a.ty,len=ty==='s'?String(v).length:a.len;return view([v],0,ty,len)};
Prog.prototype.exec=function*(u,F,start){
  var S=u.stmts,pc=start||0,loops=[],rt=this.rt,self=this;
  function jump(l){
    var t=u.labels[l];
    if(t===undefined)throw new Abort(1,['label '+l+' not defined']);
    loops=loops.filter(function(L){return t>L.at&&t<=L.term});pc=t;
  }
  for(;;){
    if(pc>=S.length){if(u.kind==='main')throw new Exit(0);return}
    var s=S[pc],next=pc+1,r;
    F.line=s.line;
    if((++this.steps&511)===0)yield {tick:true};
    r=yield* this.stmt(s,F,u);
    if(r===Ret)return;
    if(r&&r.jump!==undefined){jump(r.jump);continue}
    if(r&&r.to!==undefined)next=r.to;
    if(r&&r.loop){var L=r.loop;L.at=pc;if(L.n<=0){next=L.term+1}else loops.push(L)}
    pc=next;
    for(;;){ /* the ends of the DO loops this statement ends */
      var top=loops[loops.length-1];
      if(!top||top.term!==pc-1||r&&r.loop===top)break;
      wr(top.w,0,arith('+',top.ty,rd(top.w,0),top.inc));
      if(--top.n>0){pc=top.at+1;break}
      loops.pop();
    }
  }
};
Prog.prototype.val=function*(e,F){return e.hf?yield* evG(e,F,this):ev(e,F)};
Prog.prototype.assign=function(t,v,F){
  if(t.k==='v'){var w=F.vw[t.n];wr(w,0,v);return}
  if(t.k==='e'){var aw=F.vw[t.n];wr(aw,index(aw,t.ix,F,t),v);return}
  if(t.k==='ss'){var sv=subview(t,F);wr(sv,0,v)}
};
Prog.prototype.stmt=function*(s,F,u){
  var rt=this.rt;
  switch(s.k){
    case 'let':{
      var v=yield* this.val(s.e,F);
      if(s.t.k==='e'&&s.t.hf){var ix=[];for(var x of s.t.ix)ix.push({k:'k',ty:'i',v:yield* this.val(x,F)});this.assign({k:'e',n:s.t.n,ix:ix},v,F);return}
      this.assign(s.t,v,F);return;
    }
    case 'lif':if(yield* this.val(s.c,F))return yield* this.stmt(s.s,F,u);return;
    case 'aif':{var a=yield* this.val(s.e,F);return {jump:s.l[a<0?0:a===0?1:2]}}
    case 'bif':case 'elif':{
      if(s.k==='elif')return {to:s.endif};
      if(yield* this.val(s.c,F))return;
      var nx=s.next;
      for(;;){
        var h=u.stmts[nx];
        if(h.k==='elif'){if(yield* this.val(h.c,F))return {to:nx+1};nx=h.next;continue}
        return {to:nx+1};
      }
    }
    case 'else':return {to:s.endif};
    case 'endif':case 'cont':case 'sfdef':return;
    case 'goto':return {jump:s.l};
    case 'cgoto':{var k=yield* this.val(s.e,F);if(k<1||k>s.ls.length)return;return {jump:s.ls[k-1]}}
    case 'agoto':{var l=ev(s.v,F);if(s.ls&&s.ls.indexOf(l)<0)return;return {jump:l}}
    case 'assign':wr(F.vw[s.v.n],0,s.l);return;
    case 'do':{
      var w=F.vw[s.v.n],ty=s.v.ty,e1=yield* this.val(s.e1,F),e2=yield* this.val(s.e2,F),e3=s.e3?yield* this.val(s.e3,F):conv(1,'i',ty),n;
      if(ty==='i'||ty==='h'){if(e3===0)throw fpe('Integer divide by 0');n=trunc((e2-e1+e3)/e3)}
      else{if(e3===0)throw fpe('Floating divide by zero');n=trunc(ty==='r'?fr((e2-e1+e3)/e3):(e2-e1+e3)/e3)}
      if(this.opt.onetrip&&n<1)n=1;
      wr(w,0,e1);
      return {loop:{w:w,ty:ty,inc:e3,n:n,term:s.term}};
    }
    case 'call':{yield* this.call(s.n,s.a,F,null);return}
    case 'ret':if(u.kind==='main')throw new Exit(0);return Ret;
    case 'end':if(u.kind==='main')throw new Exit(0);return Ret;
    case 'stop':throw new Exit(0,s.msg);
    case 'pause':{yield {pause:s.msg};return}
    case 'io':return yield* this.io(s,F,u);
    case 'open':case 'close':case 'rewind':case 'backspace':case 'endfile':return yield* this.fileOp(s,F);
    case 'inquire':return yield* this.inquire(s,F);
  }
};

/* ================================================================================================================
   libI77: the units and their files, and the I/O statements
   ================================================================================================================ */
function IOErr(n,s,x){this.n=n;this.s=s;this.x=x}
var FERR=['error in format','illegal unit number','formatted i/o not allowed','unformatted i/o not allowed','direct i/o not allowed',
  'sequential i/o not allowed',"can't backspace file",'off beginning of record',"can't stat file",'no * after repeat count','off end of record',
  'truncation failed','incomprehensible list input','out of free space','unit not connected','invalid data for integer format term',
  'invalid data for logical format term',"'new' file exists","can't find 'old' file",'opening too many files or unknown system error',
  'requires seek ability','illegal argument','negative repeat count','illegal operation for unit','invalid data for d,e,f, or g format term',
  'illegal input for namelist'];
var SYSERR={2:'No such file or directory',13:'Permission denied',20:'Not a directory',21:'Is a directory'};
var EOF=-1;
function Runtime(prog,words){
  this.prog=prog;prog.rt=this;this.depth=0;this.ob='';this.units={};this.files={};
  this.nmlKey='&';this.nmlNew=true;this.nmlFlag=false; /* namelistkey_, t_getc's newline and rsnmle.c's nameflag, kept from one read to the next */
  var S=P.stdin();
  this.units[5]={n:5,name:'stdin',ib:S?S.map(function(l){return l+'\n'}).join(''):'',ip:0,ieof:!!S,tty:!S,useek:false,uend:false,uwrt:false,ufmt:true};
  this.units[6]={n:6,name:'stdout',out:'tty',uwrt:true,useek:false,ufmt:true,rec:'',rp:0,reclen:0};
  this.units[0]={n:0,name:'stderr',out:'err',uwrt:true,useek:false,ufmt:true,rec:'',rp:0,reclen:0};
}
Runtime.prototype={
  /* stdout: a line at a time to the terminal, in blocks to a pipe */
  put:function(t){this.ob+=t;if(!P.piped()||this.ob.length>=1024)this.flush(false)},
  flush:function(all){
    var i=this.ob.lastIndexOf('\n');
    if(i>=0){P.say(clean(this.ob.slice(0,i)).split('\n'));this.ob=this.ob.slice(i+1)}
    if(all&&this.ob){P.say(open(clean(this.ob)));this.ob=''}
  },
  errLine:function(s){if(!P.piped())this.flush(false);else this.flush(true);P.typeLine(clean(s),'err')},
  errOpen:function(s){if(!P.piped())this.flush(false);P.typeLine(clean(s),'err',null,{open:true})},
  prompt:function(){var p=clean(this.ob);this.ob='';return p},
  emit:function(u,t){ /* text onto a unit's stream */
    if(u.out==='tty'){this.put(t);return}
    if(u.out==='err'){u.eb=(u.eb||'')+t;var k;while((k=u.eb.indexOf('\n'))>=0){this.errLine(u.eb.slice(0,k));u.eb=u.eb.slice(k+1)}return}
    if(u.internal){u.ib+=t;return}
    u.ib+=t;u.ip=u.ib.length;u.dirty=true;
  },
  unit:function(n,write,s,unf){ /* the unit, opened as fort.n on first use (fk_open), formatted or not as this first use is */
    if(n<0||n>=100)throw new IOErr(101,s,{n:n,name:''});
    var u=this.units[n];
    if(!u)u=this.openFile(n,'fort.'+n,'u',s,false,unf?'u':'f');
    return u;
  },
  path:function(name){var p=P.norm(name);return p},
  openFile:function(n,name,st,s,elist,form){
    var node=P.find(name),exists=!!node;
    if(!exists&&st==='o')throw new IOErr(118,'open',{n:n,name:name});
    if(exists&&st==='n')throw new IOErr(117,'open',{n:n,name:name});
    var text='';
    if(exists){
      if(node.type==='d'){text=''}
      else{var r=P.unread(node);if(r.prot)throw new IOErr(13,name,{n:n,name:name});text=node.bin&&!node.body?'':joinText(P.text(node))}
    }else if(!P.writeFile(name,[],false))throw new IOErr(P.find(name.replace(/\/[^\/]*$/,'')||'.')?13:2,name,{n:n,name:name});
    var u={n:n,name:name,ib:text,ip:0,ieof:true,useek:true,uend:false,uwrt:false,ufmt:form!=='u',rec:'',rp:0,reclen:0,file:true,scratch:st==='s'};
    this.units[n]=u;
    return u;
  },
  close:function(n,status){
    var u=this.units[n];if(!u)return;
    if(n===0&&status!=='from open')throw new IOErr(101,"can't close stderr");
    if(u.file){
      var del=status==='d'||u.scratch&&status!=='k';
      if(del)P.unlink(P.norm(u.name));
      else if(u.dirty||u.uwrt){var L=u.ib.split('\n'),o=L.length&&L[L.length-1]==='';if(o)L.pop();else L.open=true;if(!o&&!L.length)L.open=false;P.writeFile(u.name,L,false)}
    }else if(n===6)this.flush(true);
    delete this.units[n];
  },
  exit:function(){ /* f_exit: every unit closed */
    var self=this;Object.keys(this.units).forEach(function(k){if(+k!==5&&+k!==0)self.close(+k,'from open')});
    if(this.units[0]&&this.units[0].eb){this.errOpen(this.units[0].eb);this.units[0].eb=''}
    this.flush(true);
  },
  /* reading: a character, or EOF; NEED when the keyboard has to give more */
  getc:function(u){if(u.ip<u.ib.length)return u.ib.charAt(u.ip++);if(u.ieof)return EOF;throw NEED},
  ungetc:function(u,c){if(c!==EOF)u.ip--},
  nowReading:function(u){if(u.uwrt&&u.file){u.uwrt=false}},
  nowWriting:function(u){if(!u.uwrt&&u.file){u.ib=u.ib.slice(0,u.ip);u.uwrt=true;u.dirty=true}else u.uwrt=true}
};
function joinText(L){return L.length?L.join('\n')+(L.open?'':'\n'):''}
function clean(s){return s.replace(/\0/g,'')}

/* the context fatal() tells of: what kind of I/O was going on */
function Ctx(rt,u,reading,fmtd,fmtText,internal){this.rt=rt;this.u=u;this.reading=reading;this.fmtd=fmtd;this.fmt=fmtText;this.internal=internal;this.elist=false}
Runtime.prototype.fatal=function(e,c){ /* err.c fatal: the error, the unit, what was going on, and the end */
  var n=e.n,L=[],x=e.x||{};
  this.flush(true);
  if(n<0)L.push(e.s+': ['+n+'] end of file');
  else if(n<100)L.push(e.s+': ['+n+'] '+(SYSERR[n]||'Error '+n));
  else if(n-100<FERR.length)L.push(e.s+': ['+n+'] '+FERR[n-100]);
  else L.push(e.s+': ['+n+'] unknown error number');
  var lun=c?c.u.n:x.n,lname=c?(c.u.file?c.u.name:{0:'stderr',5:'stdin',6:'stdout'}[c.u.n]||''):x.name;
  if(c&&c.internal){}
  else if(lun!==undefined)L.push('logical unit '+lun+", named '"+(lname===undefined?'':lname)+"'");
  if(c&&c.elist){
    L.push('lately: '+(c.reading?'reading':'writing')+(c.direct?' direct ':' sequential ')+(c.fmtd>0?'formatted':c.fmtd===0?'unformatted':c.fmtd===-2?'namelist':'list')+' '+(c.internal?'internal':'external')+' I/O');
    if(c.fmtd){
      var f=c.fmt||'';
      if(n===100&&e.ptr!==undefined)L.push('format: '+fmtSeg(f,e.ptr,true));
      else L.push('format: '+(f.length>25?f.slice(0,25).replace(new RegExp(GL,'g'),'"')+' ...':f.replace(new RegExp(GL,'g'),'"')));
      if(!c.internal&&c.reading&&c.u.useek)L.push(partOf(c.u));
      if(c.internal)L.push(partInt(c));
    }
  }
  throw new Abort(n,L);
};
function lastChar(u){u.ip-=2;if(u.ip<0)u.ip=0;if(u.ip)return u.ib.charAt(u.ip++);return '\n'} /* util.c last_char */
function partOf(u){ /* err.c prnt_ext: the data just before and after the place it got to */
  var s=u.ib,o='part of last data: ',i=1,save=u.ip;
  if(u.ip){
    if(u.ip===1)u.ip=0;
    else for(;i<12&&lastChar(u)!=='\n';i++);
    while(i--){var c=s.charAt(u.ip++);if(c)o+=ctl(c)}
  }
  o+='|';
  for(var k=0;k<5&&u.ip<s.length;k++)o+=ctl(s.charAt(u.ip++));
  u.ip=save;
  return o;
}
function partInt(c){var u=c.u,s=u.ib,p=u.ip,b=Math.max(0,p-Math.min(c.recpos||0,12)),o='part of last string: ';o+=s.slice(b,p).split('').map(ctl).join('')+'|'+s.slice(p,p+5).split('').map(ctl).join('');return o}

/* ---------- the format machine (dofio.c do_fio) ---------- */
function Fio(rt,u,ctx,F,reading){
  this.rt=rt;this.u=u;this.ctx=ctx;this.reading=reading;this.syl=F.syl;this.s=F.s;
  this.pc=0;this.cnt=[0];this.ret=[0];this.cp=0;this.rp=0;this.inMid=false;this.rep=0;this.used=false;
  this.o={scale:0,cplus:false,cblank:u.ublnk||false,radix:10};this.cursor=0;this.tab=false;
  u.rp=0;u.reclen=0;
}
Fio.prototype.err=function(n,s){throw new IOErr(n,s||'dofio')};
Fio.prototype.doFio=function(it){ /* it: an item {get, set, ty, len}, or null at the end of the list */
  for(;;){
    var p=this.syl[this.pc],op=p.op,n;
    if(op===OP.X||op===OP.SLASH||op===OP.APOS||op===OP.H||op===OP.TL||op===OP.TR||op===OP.T){
      n=this.reading?this.rdNed(p):this.wNed(p);if(n)this.err(n);this.pc++;continue;
    }
    if(op===OP.I||op===OP.IM||op===OP.F||op===OP.E||op===OP.EE||op===OP.D||op===OP.DE||op===OP.G||op===OP.GE||op===OP.L||op===OP.A||op===OP.AW){
      if(!this.inMid)this.rep=p.rep;
      this.inMid=true;
      while(this.rep>0){
        if(!it){n=this.doend(10);if(n)this.err(n);return}
        if(it.done)return;
        this.used=true;
        n=this.reading?this.rdEd(p,it):this.wEd(p,it);if(n)this.err(n);
        it.done=true;this.rep--;
      }
      this.pc++;this.inMid=false;continue;
    }
    switch(op){
      case OP.STACK:this.cnt[++this.cp]=p.p1;this.pc++;break;
      case OP.RET:this.ret[++this.rp]=p.p1;this.pc++;break;
      case OP.GOTO:if(--this.cnt[this.cp]<=0){this.cp--;this.rp--;this.pc++}else this.pc=this.ret[this.rp--]+1;break;
      case OP.REVERT:
        if(!it){n=this.doend(10);if(n)this.err(n);return}
        if(it.done)return;
        if(!this.used)this.err(100);
        this.used=false;this.rp=this.cp=0;this.pc=p.p1;
        n=this.newrec();if(n)this.err(n);
        break;
      case OP.COLON:case OP.DOLAR:
        if(!it){n=this.doend(p.p1);if(n)this.err(n);return}
        if(it.done)return;
        this.pc++;break;
      case OP.S:case OP.SP:case OP.SS:case OP.SU:this.o.cplus=!!p.p1;this.pc++;break;
      case OP.P:this.o.scale=p.p1;this.pc++;break;
      case OP.R:this.o.radix=p.p1;this.pc++;break;
      case OP.B:this.o.cblank=this.u.ublnk||false;this.pc++;break;
      case OP.BNZ:this.o.cblank=!!p.p1;this.pc++;break;
      default:this.err(100);
    }
  }
};
/* writing (wsfe.c, wrtfmt.c) */
Fio.prototype.putn=function(c){
  var u=this.u;
  if(this.dir){ /* wdfe.c y_putc: into the record, which is recl long */
    if(c===''||c==='\n')return;
    var d=this.dir,at=d.recnum*d.url+u.rp,ib=u.ib;
    if(u.rp>=d.url)throw new IOErr(110,'write dfe');
    if(ib.length<at)ib+='\0'.repeat(at-ib.length);
    u.ib=ib.slice(0,at)+c+ib.slice(at+1);u.rp++;u.dirty=true;return;
  }
  if(c==='\n'){this.rt.emit(u,u.rec+'\n');u.rec='';u.rp=u.reclen=0;this.cursor=0;return}
  if(c==='')return;
  if(u.rp<u.rec.length)u.rec=u.rec.slice(0,u.rp)+c+u.rec.slice(u.rp+1);else u.rec+=c;
  u.rp++;
};
Fio.prototype.puts=function(t){for(var i=0;i<t.length;i++)this.putn(t.charAt(i))};
Fio.prototype.xtab=function(){ /* c_sfe.c x_tab */
  var u=this.u,n;
  if(this.dir){ /* c_dfe.c y_tab */
    if(u.reclen<u.rp)u.reclen=u.rp;
    if(u.rp+this.cursor<0)this.cursor=-u.rp;
    n=u.reclen-u.rp;
    if(!this.reading&&this.cursor-n>0){u.rp=u.reclen;this.cursor-=n;while(this.cursor--)this.putn(' ');this.cursor=0;return 0}
    u.rp+=this.cursor;this.cursor=0;
    if(u.rp>=this.dir.url)throw new IOErr(110,'dfe');
    return 0;
  }
  if(u.reclen<u.rp)u.reclen=u.rp;
  if(u.useek||u.internal){
    if(u.rp+this.cursor<0)this.cursor=-u.rp;
    n=u.reclen-u.rp;
    if(this.cursor-n>0){u.rp=u.reclen;this.cursor-=n}
    else{u.rp+=this.cursor;if(this.reading)u.ip+=this.cursor;this.cursor=0;return 0}
  }else if(this.cursor<0)return 120;
  while(this.cursor--){
    if(this.reading){var ch=this.getn();if(ch==='\n'){this.cursor=0;return 0}if(ch===EOF)return EOF}
    else this.putn(' ');
  }
  this.cursor=0;return 0;
};
Fio.prototype.mvcur=function(){
  if(this.tab)return this.xtab();
  if(this.cursor<0)return 120;
  while(this.cursor-->0){if(this.reading){var c=this.getn();if(c===EOF)return EOF}else this.putn(' ')}
  this.cursor=0;return 0;
};
Fio.prototype.wNed=function(p){
  switch(p.op){
    case OP.SLASH:return this.newrec();
    case OP.T:if(p.p1)this.cursor=p.p1-this.u.rp-1;else this.cursor=8*p.p2-this.u.rp%8;this.tab=true;return 0;
    case OP.TL:this.cursor-=p.p1;if(this.u.rp+this.cursor<0)this.cursor=-this.u.rp;this.tab=true;return 0;
    case OP.TR:case OP.X:this.cursor+=p.p1;this.tab=true;return 0;
    case OP.APOS:{if(this.cursor){var n=this.mvcur();if(n)return n}var s=this.s,i=p.p1,q=s.charAt(i++);for(;i<s.length;i++){var c=s.charAt(i);if(c!==q)this.putn(c);else if(s.charAt(++i)===q)this.putn(q);else return 0}return 0}
    case OP.H:{if(this.cursor){var n2=this.mvcur();if(n2)return n2}this.puts(this.s.substr(p.p2,p.p1));return 0}
  }
  return 100;
};
Fio.prototype.wEd=function(p,it){
  if(this.cursor){var n=this.mvcur();if(n)return n}
  var v=it.get(),ty=it.ty,o=this.o,t;
  if((p.op===OP.I||p.op===OP.IM)&&(ty==='r'||ty==='d'))v=f2i(v);
  else if(p.op!==OP.A&&p.op!==OP.AW&&p.op!==OP.L&&p.op!==OP.I&&p.op!==OP.IM&&(ty==='i'||ty==='h'))v=i2f(v);
  switch(p.op){
    case OP.I:case OP.IM:t=wrtIM(ty==='s'?charNum(v):ty==='l'?(v?1:0):v,p.p1,p.p2,o);break;
    case OP.L:t=wrtL(ty==='s'?!!v.length:v,p.p1);break;
    case OP.A:t=ty==='s'?v:aOf(v,ty);break;
    case OP.AW:{var s=ty==='s'?v:aOf(v,ty);t=wrtAW(s,p.p1,s.length);break}
    case OP.D:t=wrtE(+v,p.p1,p.p2,2,'d',o);break;
    case OP.DE:t=wrtE(+v,p.p1,p.p2&0xff,(p.p2>>8)&0xff,'d',o);break;
    case OP.E:t=wrtE(+v,p.p1,p.p2,2,'e',o);break;
    case OP.EE:t=wrtE(+v,p.p1,p.p2&0xff,(p.p2>>8)&0xff,'e',o);break;
    case OP.G:t=wrtG(+v,p.p1,p.p2,2,o);break;
    case OP.GE:t=wrtG(+v,p.p1,p.p2&0xff,(p.p2>>8)&0xff,o);break;
    case OP.F:t=wrtF(+v,p.p1,p.p2,o);break;
    default:return 100;
  }
  this.puts(t);return 0;
};
function aOf(v,ty){ /* a number's bytes as characters (an A edit of a numeric item) */
  var n=ty==='r'?f2i(v):ty==='l'?(v?1:0):v|0,s='';
  for(var i=0;i<(ty==='h'?2:4);i++){s+=String.fromCharCode(n&255);n>>>=8}
  return s;
}
Fio.prototype.newrec=function(){
  var u=this.u;
  if(this.dir){ /* rdfe.c y_rnew, wdfe.c y_wnew: on to the next record, the rest of this one blanks when writing */
    if(!this.reading){if(u.reclen>u.rp)u.rp=u.reclen;while(u.rp<this.dir.url)this.putn(' ')}
    this.dir.recnum++;u.rp=u.reclen=this.cursor=0;return 0;
  }
  if(this.reading){ /* x_rnew */
    if(u.uend)return EOF;
    var ch;while((ch=this.rt.getc(u))!=='\n'&&ch!==EOF);
    if(ch===EOF){u.uend=true;if(u.rp===0)return EOF}
    this.cursor=u.rp=u.reclen=0;return 0;
  }
  if(u.reclen>u.rp)u.rp=u.reclen;
  this.putn('\n');return 0;
};
Fio.prototype.doend=function(last){
  if(this.reading||this.dir)return this.newrec();
  var u=this.u;if(u.reclen>u.rp)u.rp=u.reclen;
  if(last===10)this.putn('\n');
  else{if(u.rec){this.rt.emit(u,u.rec);u.rec=''}u.rp++}
  return 0;
};
/* reading (rsfe.c, rdfmt.c) */
Fio.prototype.getn=function(){ /* x_getc */
  var u=this.u;if(u.uend)return EOF;
  if(this.dir){ /* rdfe.c y_getc: the record's characters, blanks past its end, the end of the file there */
    if(u.rp++<this.dir.url){var at=this.dir.recnum*this.dir.url+u.rp-1;if(at<u.ib.length)return u.ib.charAt(at);u.uend=true;return EOF}
    return ' ';
  }
  var ch=this.rt.getc(u);
  if(ch!==EOF&&ch!=='\n'){u.rp++;return ch}
  if(ch==='\n'){u.ip--;return '\n'}
  u.uend=true;return EOF;
};
Fio.prototype.rdNed=function(p){
  switch(p.op){
    case OP.APOS:{var s=this.s,i=p.p1,q=s.charAt(i++),ch='',o='';while(i<s.length){if(s.charAt(i)===q&&s.charAt(i+1)!==q)break;if(ch!=='\n'){ch=this.getn();if(ch===EOF)return EOF}o+=ch==='\n'?' ':ch;i++}return 0}
    case OP.H:{var ch2='';for(var k=0;k<p.p1;k++){if(ch2!=='\n'){ch2=this.getn();if(ch2===EOF)return EOF}}return 0}
    case OP.SLASH:return this.newrec();
    case OP.TR:case OP.X:this.cursor+=p.p1;this.tab=true;return 0;
    case OP.T:if(p.p1)this.cursor=p.p1-this.u.rp-1;else this.cursor=8*p.p2-this.u.rp%8;this.tab=true;return 0;
    case OP.TL:this.cursor-=p.p1;if(this.u.rp+this.cursor<0)this.cursor=-this.u.rp;this.tab=true;return 0;
  }
  return 100;
};
Fio.prototype.rdEd=function(p,it){
  if(this.cursor){var n=this.mvcur();if(n)return n}
  var r;
  switch(p.op){
    case OP.I:case OP.IM:r=this.rdI(p.p1);break;
    case OP.L:r=this.rdL(p.p1);break;
    case OP.A:r=this.rdAW(it.ty==='s'?it.len:4,it.ty==='s'?it.len:4);break;
    case OP.AW:r=this.rdAW(p.p1,it.ty==='s'?it.len:4);break;
    default:r=this.rdF(p.p1,p.p2);
  }
  if(typeof r==='number')return r;
  var v=r.v,ty=it.ty;
  if(r.k==='a'){if(ty!=='s'){var x=0;for(var i=3;i>=0;i--)x=x*256+(v.charCodeAt(i)&255);v=ty==='r'?i2f(x|0):x|0;it.set(conv(v,ty==='r'?'r':'i',ty));return 0}it.set(v);return 0}
  if(r.k==='l'){it.set(ty==='l'?v:conv(v?1:0,'i',ty));return 0}
  if(r.k==='i'){it.set(ty==='i'||ty==='h'?conv(v,'i',ty):ty==='r'||ty==='d'?(ty==='r'?i2f(v|0):i2f(v|0)):conv(v,'i',ty));return 0}
  if(ty==='i'||ty==='h'){it.set(f2i(fr(v)));return 0}
  it.set(conv(v,'d',ty));return 0;
};
Fio.prototype.rdI=function(w){
  var x=0,sign=0,sok=true,o=this.o,ch;
  for(var i=0;i<w;i++){
    ch=this.getn();if(ch===EOF)return EOF;
    if(ch===',')break;
    if(ch==='-'||ch==='+'){if(!sok)return 115;if(ch==='-')sign=1;sok=false;continue}
    if(ch===' '){if(o.cblank)x*=o.radix;continue}
    if(ch==='\n'){if(o.cblank){x*=o.radix;continue}break}
    sok=false;
    var c=ch.charCodeAt(0)-48;
    if(c>=0&&c<o.radix&&c<10){x=x*o.radix+c;continue}
    c=ch.toLowerCase().charCodeAt(0)-97+10;
    if(c>=10&&c<o.radix){x=x*o.radix+c;continue}
    return 115;
  }
  if(sign)x=-x;
  return {k:'i',v:x|0};
};
Fio.prototype.rdL=function(w){
  var v=-1,period=0,ch;
  for(var i=0;i<w;i++){
    ch=this.getn();if(ch===EOF)return EOF;
    var c=ch.toLowerCase();
    if(c==='t'&&v===-1)v=1;else if(c==='f'&&v===-1)v=0;else if(c==='.'&&!period)period++;
    else if(c===' '||c==='\t');else if(c===',')break;else if(v===-1)return 116;
  }
  if(v===-1)return 116;
  return {k:'l',v:!!v};
};
Fio.prototype.rdAW=function(w,len){
  var o='',i,ch;
  function val(c){return c==='\n'?' ':c}
  if(w>=len){for(i=0;i<w-len;i++){ch=this.getn();if(ch===EOF)return EOF}for(i=0;i<len;i++){ch=this.getn();if(ch===EOF)return EOF;o+=val(ch)}}
  else{for(i=0;i<w;i++){ch=this.getn();if(ch===EOF)return EOF;o+=val(ch)}o+=' '.repeat(len-w)}
  return {k:'a',v:o};
};
Fio.prototype.rdF=function(w,d){ /* rdfmt.c rd_F */
  var x=0,y=0,sx=0,sz=0,dot=0,ny=0,z=0,sawz=0,mode=0,i=0,ch='',cb=this.o.cblank,k;
  var done=false,toExp=false;
  while(i<w){
    i++;ch=this.getn();if(ch===EOF)return EOF;
    if(ch===' '){if(cb&&mode===2)x*=10}
    else if(ch>='0'&&ch<='9'){mode=2;x=10*x+(+ch)}
    else if(ch==='.')break;
    else if(/[edED]/.test(ch)){toExp=true;break}
    else if(ch==='+'||ch==='-'){if(mode===0){if(ch==='-')sx=1;mode=1}else if(mode===1)return 124;else{toExp=true;break}}
    else if(ch===','){done=true;break}
    else if(ch==='\n'){if(cb&&mode===2)x*=10}
    else return 124;
  }
  if(!done&&!toExp){
    if(ch==='.')dot=1;
    while(i<w){
      i++;ch=this.getn();if(ch===EOF)return EOF;
      if(ch>='0'&&ch<='9'){y=10*y+(+ch);ny++}
      else if(ch===' '||ch==='\n'){if(cb){y*=10;ny++}}
      else if(ch===','){done=true;break}
      else if(/[edED+-]/.test(ch))break;
      else return 124;
    }
  }
  if(!done){
    if(ch==='-'||ch==='+'){if(ch==='-')sz=1;mode=3}else mode=2;
    while(i<w){
      i++;sawz=1;ch=this.getn();if(ch===EOF)return EOF;
      if(ch>='0'&&ch<='9'){mode=3;z=10*z+(+ch)}
      else if(ch==='+'||ch==='-'){if(mode===3)return 124;mode=3;if(ch==='-')sz=1}
      else if(ch===' '||ch==='\n'){if(cb)z*=10}
      else if(ch===',')break;
      else return 124;
    }
  }
  if(!dot)for(k=0;k<d;k++)x/=10;
  for(k=0;k<ny;k++)y/=10;
  x=x+y;
  if(sz)for(k=0;k<z;k++)x/=10;else for(k=0;k<z;k++)x*=10;
  if(sx)x=-x;
  if(!sawz){var sc=this.o.scale;for(k=sc;k>0;k--)x/=10;for(k=sc;k<0;k++)x*=10}
  return {k:'f',v:x};
};

/* ---------- list-directed input (lread.c) ---------- */
function Lread(rt,u){this.rt=rt;this.u=u;this.first=true;this.quit=false;this.count=0;this.ltype=null;this.lx=0;this.ly=0;this.lchar=null;this.leof=u.uend}
Lread.prototype.GETC=function(){var u=this.u;if(u.uend)return EOF;var c=this.rt.getc(u);if(c!==EOF)return c;u.uend=true;this.leof=true;return EOF};
Lread.prototype.unget=function(c){if(c!==EOF)this.u.ip--};
function isblnk(c){return c===' '||c==='\t'||c==='\n'}
function issep(c){return c===' '||c==='\t'||c==='\n'||c===','}
function endlinp(c){return c===EOF||c==='\n'||c==='/'}
function isdig(c){return c!==EOF&&c>='0'&&c<='9'}
Lread.prototype.err=function(n,s){throw new IOErr(n,s)};
Lread.prototype.item=function(it){ /* l_read, one item */
  var ch;
  if(this.leof)this.err(EOF,'list read');
  if(this.first){this.first=false;while(isblnk(ch=this.GETC()));this.unget(ch)}
  else if(this.count===0){var n0=this.tsep();if(n0)this.err(n0,'list io');if(this.quit)return}
  var ty=it.ty,n;
  if(ty==='c'||ty==='z')n=this.lC();else if(ty==='l')n=this.lL();else if(ty==='s')n=this.lCHAR();else n=this.lR(1);
  if(n)this.err(n,'list io');
  ch=this.GETC();this.unget(ch);
  if(!issep(ch)&&!endlinp(ch)){while((ch=this.GETC())!=='\n'&&ch!==EOF);this.err(112,'list read')}
  if(this.quit)return;
  if(this.leof)this.err(EOF,'list read');
  if(this.ltype){
    switch(ty){
      case 'i':case 'h':it.set(conv(i32(this.lx),'i',ty));break;
      case 'l':it.set(!!this.lx);break;
      case 'r':it.set(fr(this.lx));break;
      case 'd':it.set(dr(this.lx));break;
      case 'c':it.set([fr(this.ly),fr(this.lx)]);break;
      case 'z':it.set([dr(this.ly),dr(this.lx)]);break;
      case 's':it.set(fit(this.lchar,it.len));break;
    }
  }
  if(this.count>0)this.count--;
};
Lread.prototype.comm=function(){
  if(this.count)return this.count;
  this.ltype=null;var ch;
  while(isblnk(ch=this.GETC()));
  this.unget(ch);
  if(ch===','){this.count=1;return 1}
  if(ch==='/'){this.quit=true;return 1}
  return 0;
};
Lread.prototype.rdint=function(){ /* {v, r}: r 0 for [+]0, -1 for -0, else the number of digits */
  var ch=this.GETC(),sign=0,i=0,y=0;
  if(ch==='-')sign=-1;else if(ch==='+')sign=0;else this.unget(ch);
  while(isdig(ch=this.GETC())){i++;y=10*y+(+ch)}
  this.unget(ch);
  if(sign)y=-y;
  return {v:y,r:y===0?sign:i};
};
Lread.prototype.repet=function(){
  var ch=this.GETC();
  if(isdig(ch)){this.unget(ch);var r=this.rdint();this.count=r.v|0;if(this.GETC()!=='*'){if(this.leof)return EOF;return 109}}
  else{this.count=1;this.unget(ch)}
  return 0;
};
Lread.prototype.nullfld=function(){var ch=this.GETC();this.unget(ch);return issep(ch)||endlinp(ch)};
Lread.prototype.lR=function(flg){
  var a,b=0,c=0,d=0,da,db=0,dc=0,dd=0,ch,sign=0,i,r;
  if(flg){
    if(this.comm())return 0;
    r=this.rdint();a=r.v;da=r.r;
    if((ch=this.GETC())==='*'){
      if(a<=0)return 122;
      this.count=a|0;
      if(this.nullfld())return 0;
      r=this.rdint();b=r.v;db=r.r;
    }else{this.unget(ch);db=da;b=a;this.count=1}
  }else{r=this.rdint();b=r.v;db=r.r}
  if((ch=this.GETC())==='.'&&isdig(ch=this.GETC())){this.unget(ch);r=this.rdint();c=r.v;dc=r.r}
  else{this.unget(ch);dc=0;c=0}
  ch=this.GETC();
  if(ch!==EOF&&/[edED]/.test(ch)){r=this.rdint();d=r.v;dd=r.r}
  else if(ch==='+'||ch==='-'){this.unget(ch);r=this.rdint();d=r.v;dd=r.r}
  else{this.unget(ch);dd=0}
  if(db<0||b<0){sign=1;b=-b}
  for(i=0;i<dc;i++)c/=10;
  b=b+c;
  if(dd>0||dd<0){for(i=0;i<d;i++)b*=10;for(i=0;i<-d;i++)b/=10}
  this.lx=sign?-b:b;this.ltype='n';
  return 0;
};
Lread.prototype.lC=function(){
  var ch,n;
  if(this.comm())return 0;
  if((n=this.repet()))return n;
  if(this.nullfld())return 0;
  if(this.GETC()!=='(')this.err(112,'no (');
  while(isblnk(ch=this.GETC()));
  this.unget(ch);
  this.lR(0);this.ly=this.lx;
  if(this.tsep())return EOF;
  this.lR(0);
  while(isblnk(ch=this.GETC()));
  if(ch!==')')this.err(112,'no )');
  this.ltype='c';return 0;
};
Lread.prototype.lL=function(){
  var ch,n;
  if(this.comm())return 0;
  if((n=this.repet()))return n;
  if(this.nullfld())return 0;
  if((ch=this.GETC())==='.')ch=this.GETC();
  if(ch==='t'||ch==='T')this.lx=1;
  else if(ch==='f'||ch==='F')this.lx=0;
  else{
    if(issep(ch)){this.unget(ch);this.lx=0;return 0}
    if(ch===EOF)return EOF;
    this.err(112,'logical not T or F');
  }
  this.ltype='l';
  while(!issep(ch=this.GETC())&&!endlinp(ch));
  this.unget(ch);
  return 0;
};
Lread.prototype.lCHAR=function(){
  var ch,n,quote='',o='';
  if(this.comm())return 0;
  if((n=this.repet()))return n;
  if(this.nullfld())return 0;
  ch=this.GETC();
  if(ch==="'"||ch==='"'||ch==='\u0002')quote=ch;
  else if(issep(ch)||ch===EOF||ch==='\n'){if(ch===EOF)return EOF;this.unget(ch);return 0}
  else this.unget(ch);
  this.ltype='s';
  for(;;){
    while(((quote&&(ch=this.GETC())!==quote)||(!quote&&!issep(ch=this.GETC())&&!endlinp(ch)))&&ch!=='\n'&&ch!==EOF)o+=ch;
    if(ch===EOF)return EOF;
    if(ch==='\n'){
      if(o.slice(-1)==='\\'){o=o.slice(0,-1)+'\n';continue}
      if(!quote){this.lchar=o;this.unget(ch);return 0}
      continue;
    }
    if(quote&&(ch=this.GETC())===quote){o+=ch;continue}
    this.unget(ch);this.lchar=o;return 0;
  }
};
Lread.prototype.tsep=function(){
  var ch;
  while(isblnk(ch=this.GETC()));
  if(this.leof)return EOF;
  if(ch==='/'){this.quit=true;this.unget(ch);return 0}
  if(issep(ch))while(isblnk(ch=this.GETC()));
  if(this.leof)return EOF;
  this.unget(ch);
  return 0;
};

/* ---------- an I/O statement: its unit, its format, its list one item at a time ---------- */
Prog.prototype.items=function*(L,F,rdg,each){
  for(var x of L){
    if(x.k==='ido'){
      var w=F.vw[x.v.n],ty=x.v.ty,e1=yield* this.val(x.e1,F),e2=yield* this.val(x.e2,F),e3=x.e3?yield* this.val(x.e3,F):conv(1,'i',ty);
      if(e3===0)throw fpe('Integer divide by 0');
      var n=trunc((e2-e1+e3)/e3);
      wr(w,0,e1);
      for(var i=0;i<n;i++){yield* this.items(x.items,F,rdg,each);wr(w,0,arith('+',ty,rd(w,0),e3))}
      continue;
    }
    if(x.k==='v'&&F.vw[x.n]&&F.vw[x.n].dims){
      var A=F.vw[x.n];
      for(var j=0;j<A.n;j++)(function(k){each(itemOf(A,k))})(j);
      continue;
    }
    if(rdg||x.k==='v'||x.k==='e'&&!x.hf||x.k==='ss'&&!x.hf){
      var pl=x.k==='e'?this.actual(x,F):x.k==='ss'?subview(x,F):x.k==='v'?F.vw[x.n]:null;
      if(pl){each(itemOf(pl,0));continue}
    }
    var v=yield* this.val(x,F);
    each({ty:x.ty==='h'?'h':x.ty,len:x.ty==='s'?String(v).length:0,get:function(){return v},set:function(){}});
  }
};
function itemOf(w,k){return {ty:w.ty,len:w.len,get:function(){return rd(w,k)},set:function(v){wr(w,k,v)}}}
function splitC(it,each){ /* a complex item is two REAL ones to a format */
  if(it.ty!=='c'&&it.ty!=='z'){each(it);return}
  var t=it.ty==='c'?'r':'d';
  each({ty:t,len:0,get:function(){return it.get()[0]},set:function(v){var c=it.get();it.set([v,c[1]])}});
  each({ty:t,len:0,get:function(){return it.get()[1]},set:function(v){var c=it.get();it.set([c[0],v])}});
}
Prog.prototype.fmtOf=function*(s,F,u){ /* the format's text, or '*' */
  var f=s.fmt;
  if(f===null)return null;
  if(f==='*')return '*';
  if(f.l!==undefined)return u.formats[f.l];
  if(f.av){var l=ev(f.av,F);if(u.formats[l]===undefined)throw new Abort(1,['bad format label']);return u.formats[l]}
  var v=yield* this.val(f.e,F);
  return String(v);
};
/* ---------- namelist I/O (wsnmle.c, rsnmle.c, nmlio.h) ---------- */
var NMLT=(function(){ /* rsnmle.c ltab: SP 1, B 2, AP 4, EX 8, INTG 16, RL 32, LGC 64 */
  var t={},IRL=16|32|64;t['\t']=t['\n']=1|2;t[' ']=1|2;t['"']=t["'"]=4;t['+']=t['-']=32|16;t[',']=1;t['.']=32|64;
  for(var d=0;d<10;d++)t[String(d)]=IRL;'DEde'.split('').forEach(function(c){t[c]=8});'FfTt'.split('').forEach(function(c){t[c]=64});
  return t;
})();
function nmlIs(c,b){return c!==EOF&&!!((NMLT[c]||0)&b)}
function isalpha(c){return c!==EOF&&/^[A-Za-z]$/.test(c)}
function isalnum(c){return c!==EOF&&/^[A-Za-z0-9]$/.test(c)}
/* a namelist read: rsnmle.c step for step, on the unit's characters (t_getc drops the first of each line) */
function Nread(rt,u,items){this.rt=rt;this.u=u;this.items=items;this.ch=EOF;this.leof=u.uend;this.lcount=0;this.ltype=null;this.lx=0;this.ly=0;this.lchar=null}
Nread.prototype.GETC=function(){
  var u=this.u,rt=this.rt,c;
  for(;;){
    if(u.uend){this.leof=true;return this.ch=EOF}
    c=rt.getc(u);
    if(c!==EOF){
      if(c==='\n')rt.nmlNew=true;
      else if(rt.nmlNew){rt.nmlNew=false;continue}
      return this.ch=c;
    }
    u.uend=true;this.leof=true;return this.ch=EOF;
  }
};
Nread.prototype.UNGETC=function(){if(this.ch!==EOF)this.u.ip--};
Nread.prototype.fail=function(n,s){throw new IOErr(n,s)};
Nread.prototype.read=function(){ /* s_rsne */
  var rt=this.rt,nml=this.name,nm_rd='namelist read',n=0,self=this,ch,i;
  function rderr(){var e=self.leof?EOF:125;self.flushErr(e,nm_rd)}
  while(nmlIs(ch=this.GETC(),2));
  if(ch!=='&'&&ch!=='$')return rderr();
  rt.nmlKey=ch;
  for(i=0;i<nml.length;i++)if(this.GETC()!==nml.charAt(i)){nm_rd='incorrect namelist name';return rderr()}
  if(!nmlIs(this.GETC(),2))return rderr();
  while(nmlIs(this.GETC(),2));
  if(this.leof)return rderr();
  this.UNGETC();
  while(this.GETC()!==rt.nmlKey){
    this.UNGETC();
    if(!rt.nmlFlag){var nmv=this.rdName();if(nmv===null)return rderr();this.var=nmv}
    var it=null;for(i=0;i<this.items.length;i++)if(this.items[i].n===this.var){it=this.items[i];break}
    if(!it){nm_rd='incorrect variable name';return rderr()}
    var gp=this.getPars(it);
    if(typeof gp==='number'){this.flushErr(gp,nm_rd);return}
    while(nmlIs(this.GETC(),2));
    if(this.ch!=='=')return rderr();
    rt.nmlFlag=false;
    n=this.lread(gp.n,it.w,gp.at);
    if(n){this.flushErr(n,nm_rd);return}
    while(nmlIs(this.GETC(),2));
    if(this.ch===',')while(nmlIs(this.GETC(),2));
    this.UNGETC();
    if(this.leof)return rderr();
  }
  if(this.GETC()!=='e'||this.GETC()!=='n'||this.GETC()!=='d')return rderr();
  while(this.GETC()!=='\n'&&this.ch!==EOF);
};
Nread.prototype.flushErr=function(n,s){ /* rderr_n: the end, or after an error the rest of the line, then err() */
  if(n===EOF)this.fail(EOF,s);
  if(this.ch!=='\n')while(this.GETC()!=='\n'&&this.ch!==EOF);
  this.fail(n,s);
};
Nread.prototype.getPars=function(it){
  var w=it.w;
  if(!w.dims)return {n:1,at:0};
  if(this.GETC()!=='('){this.UNGETC();return {n:w.n,at:0}}
  var subs=[];
  while(this.ch!==')'){
    if(subs.length>=7)return 125;
    var v=this.getInt();if(typeof v!=='number'||v===null)return v===EOF?EOF:125;
    subs.push(v);
    this.GETC();if(this.leof)return EOF;
    if(this.ch!==','&&this.ch!==')')return 125;
  }
  if(subs.length!==w.dims.length)return 125;
  var off=0,mul=1;subs.forEach(function(x,k){off+=(x-w.dims[k][0])*mul;mul*=w.dims[k][1]-w.dims[k][0]+1});
  if(off<0||off>=w.n)return 125;
  return {n:w.n-off,at:off};
};
Nread.prototype.getInt=function(){
  var sign=0,v=0,cnt=0;
  if(this.GETC()==='-')sign=-1;else if(this.ch==='+');else this.UNGETC();
  if(this.ch===EOF)return EOF;
  while(isdig(this.GETC())){v=10*v+(+this.ch);cnt++}
  this.UNGETC();
  if(cnt===0)return 125;
  return sign?-v:v;
};
Nread.prototype.rdName=function(){
  if(!isalpha(this.GETC())){this.UNGETC();return null}
  var s=this.ch;
  while(isalnum(this.GETC())){if(s.length>=16)return null;s+=this.ch}
  this.UNGETC();
  return s;
};
Nread.prototype.rdInt=function(){ /* rd_int: the value, and 0 for none or a + with 0, -1 for a - with 0, else how many digits */
  var sign=0,i=0,y=0;
  if(this.GETC()==='-')sign=-1;else if(this.ch==='+')sign=0;else this.UNGETC();
  while(isdig(this.GETC())){i++;y=10*y+(+this.ch)}
  this.UNGETC();
  if(sign)y=-y;
  return {v:y,r:y===0?sign:i};
};
Nread.prototype.getRepet=function(){
  if(isdig(this.GETC())){this.UNGETC();this.lcount=this.rdInt().v|0;if(this.GETC()!=='*')return this.leof?EOF:109}
  else{this.lcount=1;this.UNGETC()}
  return 0;
};
Nread.prototype.lR=function(flg){
  var a=0,b=0,c=0,d=0,da=0,db=0,dc=0,dd=0,sign=0,i,x;
  if(flg){
    x=this.rdInt();a=x.v;da=x.r;
    if(this.GETC()==='*'){if(a<=0)return 122;this.lcount=a|0;x=this.rdInt();b=x.v;db=x.r}
    else{this.UNGETC();db=da;b=a;this.lcount=1}
  }else{x=this.rdInt();b=x.v;db=x.r}
  if(this.GETC()==='.'&&isdig(this.GETC())){this.UNGETC();x=this.rdInt();c=x.v;dc=x.r}
  else{this.UNGETC();dc=0;c=0}
  if(nmlIs(this.GETC(),8)){x=this.rdInt();d=x.v;dd=x.r}
  else if(this.ch==='+'||this.ch==='-'){this.UNGETC();x=this.rdInt();d=x.v;dd=x.r}
  else{this.UNGETC();dd=0}
  if(db<0||b<0){sign=1;b=-b}
  for(i=0;i<dc;i++)c/=10;
  b=b+c;
  if(dd>0){for(i=0;i<d;i++)b*=10;for(i=0;i<-d;i++)b/=10}
  this.lx=sign?-b:b;this.ltype='i';
  return 0;
};
Nread.prototype.lC=function(){
  var n=this.getRepet();if(n)return n;
  if(this.GETC()!=='(')this.fail(125,'no (');
  while(nmlIs(this.GETC(),2));this.UNGETC();
  this.lR(0);this.ly=this.lx;
  while(nmlIs(this.GETC(),2));
  if(this.leof)return EOF;
  if(this.ch!==',')return 125;
  while(nmlIs(this.GETC(),2));this.UNGETC();
  if(this.leof)return EOF;
  this.lR(0);
  while(nmlIs(this.GETC(),2));
  if(this.ch!==')')this.fail(125,'no )');
  this.ltype='c';return 0;
};
Nread.prototype.lL=function(){
  var key=this.ch,scanned=false,n;
  if(/^[fFtT]$/.test(this.ch)){
    scanned=true;
    var nm=this.rdName();if(nm===null)return this.leof?EOF:125;
    this.var=nm;
    while(nmlIs(this.GETC(),2));this.UNGETC();
    if(this.ch==='='||this.ch==='('){this.rt.nmlFlag=true;return 0}
  }else{
    if((n=this.getRepet()))return n;
    if(this.GETC()==='.')this.GETC();
    key=this.ch;
  }
  if(key==='t'||key==='T')this.lx=1;
  else if(key==='f'||key==='F')this.lx=0;
  else{if(this.ch===EOF)return EOF;this.fail(125,'logical not T or F')}
  this.ltype='l';
  if(!scanned){while(!nmlIs(this.GETC(),1)&&this.ch!==EOF);this.UNGETC()}
  if(this.ch===EOF)return EOF;
  return 0;
};
Nread.prototype.lCHAR=function(){
  var n=this.getRepet(),q,o='';if(n)return n;
  if(nmlIs(this.GETC(),4))q=this.ch;else if(this.ch===EOF)return EOF;else return 125;
  this.ltype='s';
  for(;;){
    while(this.GETC()!==q&&this.ch!=='\n'&&this.ch!==EOF)o+=this.ch;
    if(this.ch===EOF)return EOF;
    if(this.ch==='\n'){if(o.charAt(o.length-1)==='\\')o=o.slice(0,-1)+'\n';continue}
    if(this.GETC()===q){o+=q;continue}
    this.UNGETC();this.lchar=o;return 0;
  }
};
Nread.prototype.lread=function(number,w,at){ /* l_read */
  var rt=this.rt,ty=w.ty,i,n;
  this.lcount=0;
  for(i=0;i<number;i++){
    if(this.leof)return EOF;
    if(this.lcount===0){
      this.ltype=null;
      if(i!==0){
        while(nmlIs(this.GETC(),2));
        if(this.leof)return EOF;
        if(this.ch===rt.nmlKey){this.UNGETC();return 0}
        if(this.ch!==',')return 125;
      }
      while(nmlIs(this.GETC(),2));
      if(this.leof)return EOF;
      this.UNGETC();
      var c=this.ch;
      if(i!==0&&c===rt.nmlKey)return 0;
      switch(ty){
        case 'h':case 'i':if(!nmlIs(c,16))return 0;if((n=this.lR(1)))return n;break;
        case 'r':case 'd':if(!nmlIs(c,32))return 0;if((n=this.lR(1)))return n;break;
        case 'c':case 'z':if(!isdig(c)&&c!=='(')return 0;if((n=this.lC()))return n;break;
        case 'l':if(!nmlIs(c,64))return 0;if((n=this.lL()))return n;if(rt.nmlFlag)return 0;break;
        case 's':if(!isdig(c)&&!nmlIs(c,4))return 0;if((n=this.lCHAR()))return n;break;
      }
      if(this.leof)return EOF;
      this.GETC();this.UNGETC();
      if(!nmlIs(this.ch,1)&&this.ch!==rt.nmlKey)return this.leof?EOF:125;
    }
    if(!this.ltype)return 125;
    var k=at+i,v;
    switch(ty){
      case 'h':case 'i':v=i32(this.lx);break;
      case 'l':v=!!this.lx;break;
      case 'r':v=fr(this.lx);break;
      case 'd':v=this.lx;break;
      case 'c':v=[fr(this.ly),fr(this.lx)];break;
      case 'z':v=[this.ly,this.lx];break;
      case 's':v=fit(this.lchar,w.len);break;
    }
    wr(w,k,v);
    if(this.lcount>0)this.lcount--;
  }
  if(this.lcount>0)return 125;
  return 0;
};
Prog.prototype.nmlio=function*(s,F,u){
  var rt=this.rt,rdg=s.op==='r',name=rdg?'namelist read':'namelist write',grp=s.fmt.nml,self=this;
  var items=u.namelists[grp].map(function(n){return {n:n,w:F.vw[n]}});
  for(;;){
    var un=null,ctx=null,mark=null;
    try{
      var unum=s.unit&&!s.unit.star?yield* this.val(s.unit.e,F):rdg?5:6;
      un=rt.unit(unum,!rdg,name);
      ctx=new Ctx(rt,un,rdg,-2,'ext namelist io',false);ctx.elist=true;
      if(!un.ufmt)throw new IOErr(102,name);
      if(rdg)rt.nowReading(un);else rt.nowWriting(un);
      if(!rdg){ /* s_wsne: " &name", then each " name=" and its values as list-directed output writes them, a character one quoted */
        var key=rt.nmlKey||'&';
        var put=function(c){if(c==='\n'){rt.emit(un,un.rec+'\n');un.rec='';un.rp=0;return}if(un.rp===0){un.rec+=' ';un.rp=2}else un.rp++;un.rec+=c};
        var puts=function(t){for(var i=0;i<t.length;i++)put(t.charAt(i))},chk=function(w){if(un.rp+w>79)put('\n')};
        if(un.rp)put('\n');
        put(key);puts(grp);put(' ');
        items.forEach(function(it,i){
          var w=it.w,cnt=w.n||1;
          chk(it.n.length+3);if(i)put(',');put(' ');puts(it.n);put('=');
          for(var k=0;k<cnt;k++){
            if(k)put(',');
            var v=rd(w,k);
            if(w.ty==='s'){chk(w.len+2);put("'");puts(fit(v,w.len));put("'");continue}
            var x=lwItem(v,w.ty);chk(x[1]);puts(x[0]);
          }
        });
        put('\n');put(key);puts('end');put('\n');
        return;
      }
      mark={ip:un.ip,uend:un.uend,nl:rt.nmlNew,key:rt.nmlKey,fl:rt.nmlFlag};
      var NR=new Nread(rt,un,items);NR.name=grp;NR.read();
      return;
    }catch(e){
      if(e===NEED){
        un.ip=mark.ip;un.uend=mark.uend;rt.nmlNew=mark.nl;rt.nmlKey=mark.key;rt.nmlFlag=mark.fl;
        var l=yield {read:rt.prompt()};
        if(l===null)un.ieof=true;else un.ib+=l+'\n';
        continue;
      }
      if(e instanceof IOErr){
        var bad=e.n,flag=bad>0?s.err!==null||!!s.ios:s.end!==null||!!s.ios;
        if(!flag)rt.fatal(e,ctx);
        if(s.ios)this.assign(s.ios,bad,F);
        if(bad>0&&s.err!==null)return {jump:s.err};
        if(bad<0&&s.end!==null)return {jump:s.end};
        return;
      }
      throw e;
    }
  }
};
Prog.prototype.io=function*(s,F,u){
  var rt=this.rt,rdg=s.op==='r';
  if(s.fmt&&s.fmt.nml)return yield* this.nmlio(s,F,u);
  for(;;){
    var un=null,mark=null,ctx=null,fm,self=this,ft=null;
    try{
      fm=yield* this.fmtOf(s,F,u);
      var name=fm==='*'?(rdg?'list read':'list write'):(rdg?'read sfe':'write sfe');
      if(s.unit&&s.unit.internal){
        var w=s.unit.e.k==='v'&&F.vw[s.unit.e.n]&&F.vw[s.unit.e.n].dims?F.vw[s.unit.e.n]:this.actual(s.unit.e,F);
        var cnt=w.n||1,recs=[];for(var r=0;r<cnt;r++)recs.push(rd(w,r));
        un={n:-1,internal:true,ib:rdg?recs.join('\n')+'\n':'',ip:0,ieof:true,useek:true,uend:false,uwrt:!rdg,ufmt:true,rec:'',rp:0,reclen:0,w:w,cnt:cnt};
        name=fm==='*'?(rdg?'list read':'list write'):(rdg?'read sfi':'write sfi');
      }else{
        var unum=s.unit&&!s.unit.star?yield* this.val(s.unit.e,F):rdg?5:6;
        if(fm===null)return yield* this.uio(s,F,unum);
        un=rt.unit(unum,!rdg,fm==='*'?'ext list io':name);
        if(fm!=='*'&&(s.rec||un.direct))return yield* this.dfio(s,F,un,fm);
      }
      ctx=new Ctx(rt,un,rdg,fm==='*'?-1:1,fm==='*'?'ext list io':fm,!!un.internal);
      if(un.internal&&fm==='*')ctx.fmt='int list io';
      ctx.elist=true;
      if(!un.ufmt)throw new IOErr(102,fm==='*'?'ext list io':name);
      if(rdg)rt.nowReading(un);else rt.nowWriting(un);
      mark={ip:un.ip,uend:un.uend};
      if(fm==='*'){
        if(rdg){
          var LR=new Lread(rt,un);
          yield* this.items(s.list,F,true,function(it){if(!LR.quit)LR.item(it)});
          if(!un.uend){var ch;while((ch=rt.getc(un))!=='\n'&&ch!==EOF);if(ch===EOF)un.uend=true}
        }else{
          un.rp=0;
          var put=function(t){for(var i=0;i<t.length;i++){var c=t.charAt(i);if(c==='\n'){rt.emit(un,un.rec+'\n');un.rec='';un.rp=0}else{un.rec+=c;un.rp++}}};
          yield* this.items(s.list,F,false,function(it){var x=lwItem(it.get(),it.ty);if(un.rp+x[1]>80)put('\n');put(x[0])});
          put('\n');
        }
      }else{
        try{ft=parsF(fm)}catch(e){if(e instanceof FmtErr){var fe=new IOErr(100,name);fe.ptr=e.ptr;throw fe}throw e}
        var FI=new Fio(rt,un,ctx,ft,rdg);
        yield* this.items(s.list,F,rdg,function(it){splitC(it,function(x){x.done=false;FI.doFio(x)})});
        FI.doFio(null);
        if(!rdg&&un.rec){rt.emit(un,un.rec);un.rec=''}
      }
      if(un.internal&&!rdg)this.intOut(un);
      return;
    }catch(e){
      if(e===NEED){
        un.ip=mark?mark.ip:un.ip;un.uend=mark?mark.uend:false;
        var l=yield {read:rt.prompt()};
        if(l===null)un.ieof=true;else un.ib+=l+'\n';
        continue;
      }
      if(e instanceof IOErr){
        var bad=e.n,flag=bad>0?s.err!==null||!!s.ios:s.end!==null||!!s.ios;
        if(!flag){if(un&&!rdg&&un.rec&&un.out){rt.emit(un,un.rec);un.rec=''}rt.fatal(e,ctx&&ctx.elist?ctx:e.x?null:ctx)}
        if(bad>0&&rdg&&un&&!un.internal&&fm!=='*'){try{var c2;while((c2=rt.getc(un))!=='\n'&&c2!==EOF);}catch(x){if(x!==NEED)throw x}}
        if(s.ios)this.assign(s.ios,bad,F);
        if(bad>0&&s.err!==null)return {jump:s.err};
        if(bad<0&&s.end!==null)return {jump:s.end};
        return;
      }
      throw e;
    }
  }
};
/* direct access, formatted (c_dfe.c, rdfe.c, wdfe.c): record rec is the recl characters at (rec-1)*recl, a written one filled out
   with blanks, the file grown with NULs to reach it; a read past the record's end gets blanks, past the file's end its end; a write
   past it is off the end of the record */
Prog.prototype.dfio=function*(s,F,un,fm){
  var rt=this.rt,rdg=s.op==='r',name=rdg?'read dfe':'write dfe',ctx=new Ctx(rt,un,rdg,1,fm,false);ctx.elist=true;ctx.direct=true;
  try{
    if(!s.rec){ctx.direct=false;throw new IOErr(105,rdg?'read sfe':'write sfe')}
    if(!un.ufmt)throw new IOErr(102,name);
    if(!un.direct)throw new IOErr(104,name);
    var rec=yield* this.val(s.rec,F),ft;
    if(!rdg){un.uend=false;rt.nowWriting(un)}else rt.nowReading(un);
    try{ft=parsF(fm)}catch(e){if(e instanceof FmtErr){var fe=new IOErr(100,name);fe.ptr=e.ptr;throw fe}throw e}
    var FI=new Fio(rt,un,ctx,ft,rdg);FI.dir={url:un.recl,recnum:Math.max(0,rec-1)};
    yield* this.items(s.list,F,rdg,function(it){splitC(it,function(x){x.done=false;FI.doFio(x)})});
    FI.doFio(null);
    un.nextrec=FI.dir.recnum+1;
  }catch(e){
    if(!(e instanceof IOErr))throw e;
    var flag=e.n>0?s.err!==null||!!s.ios:s.end!==null||!!s.ios;
    if(!flag)rt.fatal(e,ctx);
    if(s.ios)this.assign(s.ios,e.n,F);
    if(e.n>0&&s.err!==null)return {jump:s.err};
    if(e.n<0&&s.end!==null)return {jump:s.end};
  }
};
/* unformatted sequential I/O (sue.c, douio.c): each record its length, its bytes as the VAX keeps them, its length again */
function le(n,k){var o='';for(var i=0;i<k;i++){o+=String.fromCharCode(n&255);n>>>=8}return o}
function unle(s,at,k){var n=0;for(var i=k-1;i>=0;i--)n=n*256+(s.charCodeAt(at+i)&255);return k===4?n|0:k===2?n<<16>>16:n}
function d2b(x){ /* D floating: sign, 8-bit exponent, 55 bits after the hidden one, in 16-bit words high first */
  if(x===0)return le(0,4)+le(0,4);
  var s=x<0?1:0,a=Math.abs(x),e=Math.floor(Math.log2(a))+129,m=a/Math.pow(2,e-128);
  if(m>=1){m/=2;e++}if(m<0.5){m*=2;e--}
  var f=BigInt(Math.round((m-0.5)*Math.pow(2,53)))<<3n,w0=(s<<15)|(Math.max(0,Math.min(255,e))<<7)|Number((f>>48n)&0x7fn);
  return le(w0,2)+le(Number((f>>32n)&0xffffn),2)+le(Number((f>>16n)&0xffffn),2)+le(Number(f&0xffffn),2);
}
function b2d(s,at){
  var w=[0,1,2,3].map(function(i){return unle(s,at+2*i,2)&0xffff}),e=(w[0]>>7)&255;
  if(e===0)return 0;
  var f=(BigInt(w[0]&0x7f)<<48n)|(BigInt(w[1])<<32n)|(BigInt(w[2])<<16n)|BigInt(w[3]);
  return (w[0]>>15?-1:1)*(0.5+Number(f)/Math.pow(2,56))*Math.pow(2,e-128);
}
function ubytes(v,ty,len){
  switch(ty){
    case 'i':return le(v,4);case 'h':return le(v,2);case 'l':return le(v?1:0,4);
    case 'r':return le(f2i(v),4);case 'd':return d2b(v);
    case 'c':return le(f2i(v[0]),4)+le(f2i(v[1]),4);case 'z':return d2b(v[0])+d2b(v[1]);
    case 's':return v;
  }
  return '';
}
function usize(ty,len){return ty==='h'?2:ty==='d'||ty==='c'?8:ty==='z'?16:ty==='s'?len:4}
function uval(s,at,ty,len){
  switch(ty){
    case 'i':return unle(s,at,4);case 'h':return unle(s,at,2);case 'l':return !!unle(s,at,4);
    case 'r':return i2f(unle(s,at,4));case 'd':return b2d(s,at);
    case 'c':return [i2f(unle(s,at,4)),i2f(unle(s,at+4,4))];case 'z':return [b2d(s,at),b2d(s,at+8)];
    case 's':return s.substr(at,len);
  }
  return 0;
}
Prog.prototype.uio=function*(s,F,unum){
  var rt=this.rt,rdg=s.op==='r',un=null,ctx=null;
  try{
    un=rt.unit(unum,!rdg,'sue',true);
    if(s.rec||un.direct)return yield* this.dio(s,F,un);
    ctx=new Ctx(rt,un,rdg,0,'',false);ctx.elist=true;
    if(un.ufmt)throw new IOErr(103,'sue');
    if(!un.useek)throw new IOErr(120,'sue');
    if(!rdg){
      rt.nowWriting(un);var data='';
      yield* this.items(s.list,F,false,function(it){data+=ubytes(it.get(),it.ty,it.len)});
      rt.emit(un,le(data.length,4)+data+le(data.length,4));un.uend=false;
      return;
    }
    rt.nowReading(un);
    if(un.uend||un.ip+4>un.ib.length){un.uend=true;throw new IOErr(EOF,'read sue')}
    var rl=unle(un.ib,un.ip,4),start=un.ip+4,pos=0;un.ip=start;
    yield* this.items(s.list,F,true,function(it){
      var n=usize(it.ty,it.len);
      if(pos+n>rl){un.ip=start+rl+4;throw new IOErr(110,'eor/uio')}
      if(start+pos+n>un.ib.length){un.ip=un.ib.length;un.uend=true;throw new IOErr(EOF,'uio')}
      it.set(uval(un.ib,start+pos,it.ty,it.len));pos+=n;
    });
    un.ip=Math.min(un.ib.length,start+rl+4);
  }catch(e){
    if(!(e instanceof IOErr))throw e;
    var flag=e.n>0?s.err!==null||!!s.ios:s.end!==null||!!s.ios;
    if(!flag)rt.fatal(e,ctx&&ctx.elist?ctx:null);
    if(s.ios)this.assign(s.ios,e.n,F);
    if(e.n>0&&s.err!==null)return {jump:s.err};
    if(e.n<0&&s.end!==null)return {jump:s.end};
  }
};
/* direct access, unformatted (due.c, douio.c): record rec is the recl bytes at (rec-1)*recl, written out to its full length (zeros
   after the items), read from there; reading past the end of the file is its end, which only END= or IOSTAT= catch; nextrec is the
   record after the last one read or written */
Prog.prototype.dio=function*(s,F,un){
  var rt=this.rt,rdg=s.op==='r',ctx=new Ctx(rt,un,rdg,0,'',false);ctx.elist=true;ctx.direct=true;
  try{
    if(!s.rec)throw new IOErr(105,rdg?'read sue':'write sue');
    if(!un.direct)throw new IOErr(104,rdg?'read due':'write due');
    if(un.ufmt)throw new IOErr(103,'due');
    var rec=yield* this.val(s.rec,F);
    if(rec<1)throw new IOErr(130,'due');
    var at=(rec-1)*un.recl;
    if(!rdg){
      var data='';
      yield* this.items(s.list,F,false,function(it){data+=ubytes(it.get(),it.ty,it.len)});
      if(data.length>un.recl)throw new IOErr(110,'due');
      data+='\0'.repeat(un.recl-data.length);
      var ib=un.ib;if(ib.length<at)ib+='\0'.repeat(at-ib.length);
      un.ib=ib.slice(0,at)+data+ib.slice(at+un.recl);un.dirty=true;un.nextrec=rec+1;
      return;
    }
    if(at+un.recl>un.ib.length&&at>=un.ib.length)throw new IOErr(EOF,'uio');
    var pos=0;
    yield* this.items(s.list,F,true,function(it){
      var n=usize(it.ty,it.len);
      if(pos+n>un.recl)throw new IOErr(110,'eor/uio');
      if(at+pos+n>un.ib.length)throw new IOErr(EOF,'uio');
      it.set(uval(un.ib,at+pos,it.ty,it.len));pos+=n;
    });
    un.nextrec=rec+1;
  }catch(e){
    if(!(e instanceof IOErr))throw e;
    var flag=e.n>0?s.err!==null||!!s.ios:s.end!==null||!!s.ios;
    if(!flag)rt.fatal(e,ctx);
    if(s.ios)this.assign(s.ios,e.n,F);
    if(e.n>0&&s.err!==null)return {jump:s.err};
    if(e.n<0&&s.end!==null)return {jump:s.end};
  }
};
/* INQUIRE (inquire.c): of a file, whether it exists and whether a unit has it open; of a unit, what it was opened with. Strings are
   given back blank-padded; for a unit not open, the questions about it are left as they were but exist, opened and number */
Prog.prototype.inquire=function*(s,F){
  var rt=this.rt,sp=s.sp,self=this,u=null,exist=false;
  function put(k,v){if(sp[k])self.assign(sp[k],v,F)}
  try{
    if(sp.file){
      var fn=String(ev(sp.file,F)).replace(/ +$/,'');exist=!!P.find(fn);
      Object.keys(rt.units).forEach(function(k){var x=rt.units[k];if(x&&x.file&&P.norm(x.name)===P.norm(fn))u=x});
      put('name',fn);put('named',true);
    }else{
      var n=yield* this.val(sp.unit,F);
      exist=n>=0&&n<100;u=exist?rt.units[n]||null:null;
    }
    put('exist',exist);put('opened',!!u);put('number',u?u.n:-1);
    if(u){
      if(!sp.file){put('name',u.file?u.name:'');put('named',!!u.file)}
      put('access',u.direct?'direct':'sequential');put('sequential',u.direct?'no':'yes');put('direct',u.direct?'yes':'no');
      put('form',u.ufmt?'formatted':'unformatted');put('formatted',u.ufmt?'yes':'no');put('unformatted',u.ufmt?'no':'yes');
      if(u.direct){put('recl',u.recl);put('nextrec',u.nextrec)}
      put('blank',u.ublnk?'zero':'null');
    }
    if(sp.ios)this.assign(sp.ios,0,F);
  }catch(e){
    if(!(e instanceof IOErr))throw e;
    if(sp.err===undefined&&!sp.ios)rt.fatal(e,null);
    if(sp.ios)this.assign(sp.ios,e.n,F);
    if(sp.err!==undefined)return {jump:sp.err};
  }
};
Prog.prototype.intOut=function(un){ /* what was written into a character variable, a record to each element */
  var L=un.ib.split('\n');if(un.rec)L.push(un.rec);if(L.length&&L[L.length-1]===''&&un.ib.slice(-1)==='\n')L.pop();
  if(L.length>un.cnt)throw new IOErr(110,'write sfi');
  for(var i=0;i<L.length;i++)wr(un.w,i,fit(L[i],un.w.len));
};
Prog.prototype.fileOp=function*(s,F){
  var rt=this.rt,sp=s.sp,self=this,ctx=null;
  function sv(k){return sp[k]?ev(sp[k],F):undefined}
  try{
    var n=yield* this.val(sp.unit,F);
    if(s.k==='open'){
      if(n<0||n>=100)throw new IOErr(101,'open');
      var st=sp.status?String(sv('status')).trim().charAt(0).toLowerCase():'u',fn=sp.file?String(sv('file')).replace(/ +$/,''):'fort.'+n;
      if(st==='s')fn='tmp.F'+String(Math.floor(Math.random()*1e6)).padStart(6,'0');
      var cur=rt.units[n];
      if(cur&&(!sp.file||cur.name===fn)){if(sp.blank)cur.ublnk=String(sv('blank')).charAt(0).toLowerCase()==='z';return}
      if(cur)rt.close(n,'from open');
      var direct=sp.access?String(sv('access')).trim().charAt(0).toLowerCase()==='d':false;
      var form=sp.form?String(sv('form')).trim().charAt(0).toLowerCase():direct?'u':'f'; /* open.c: direct access is unformatted unless said */
      if(!/[fpu]/.test(form))throw new IOErr(121,'open form=');
      var u=rt.openFile(n,fn,st,'open',false,form);
      if(sp.blank)u.ublnk=String(sv('blank')).charAt(0).toLowerCase()==='z';
      if(sp.recl&&(!sp.access||String(sv('access')).charAt(0).toLowerCase()==='s'))rt.errLine('Warning: open: record length ignored on sequential access');
      if(direct){var rl=sp.recl?(yield* self.val(sp.recl,F)):0;if(!(rl>0))throw new IOErr(121,'open recl');u.direct=true;u.recl=rl;u.nextrec=1}
      return;
    }
    if(s.k==='close'){if(n<0||n>=100)return;var cs=sp.status?String(sv('status')).trim().charAt(0).toLowerCase():'k';rt.close(n,cs==='d'?'d':'k');return}
    if(n<0||n>=100)throw new IOErr(101,s.k==='rewind'?'rewind':s.k==='backspace'?'backspace':'endfile');
    var un=rt.units[n];
    if(s.k==='rewind'){if(!un)return;if(!un.file){if(!un.useek)throw new IOErr(106,'rewind');return}if(un.uwrt){un.ib=un.ib.slice(0,un.ip);un.uwrt=false}un.ip=0;un.uend=false;return}
    if(s.k==='backspace'){ /* backspace.c: after the end of the file, only the end is forgotten */
      if(!un)return;
      if(un.uend){un.uend=false;return}
      if(un.ip===0)return;
      if(!un.useek||!un.file)throw new IOErr(106,'backspace');
      if(un.uwrt){un.ib=un.ib.slice(0,un.ip);un.uwrt=false}
      if(un.ip===1){un.ip=0;return}
      while(lastChar(un)!=='\n');
      return;
    }
    if(s.k==='endfile'){if(!un)un=rt.unit(n,true,'endfile');if(un.file){un.ib=un.ib.slice(0,un.ip);un.dirty=true;un.uend=true}return}
  }catch(e){
    if(!(e instanceof IOErr))throw e;
    if(sp.err===undefined&&!sp.ios)rt.fatal(e,null);
    if(sp.ios)this.assign(sp.ios,e.n,F);
    if(sp.err!==undefined)return {jump:sp.err};
  }
};

/* ================================================================================================================
   Running an a.out: in slices of the page's time, reading the keyboard when the program asks, ^C its interrupt
   ================================================================================================================ */
var JOBS=[]; /* the programs running; ^C is for the one in the foreground, not those in the background */
var I0=P.onInterrupt;
P.onInterrupt=function(t){JOBS.forEach(function(j){if(!j.done&&!j.bg)j.intr=true});return I0?I0.apply(this,arguments):null};
var CACHE={};
function unitsOf(m){ /* a module compiled again from the source its object keeps */
  var k=m.file+'\n'+JSON.stringify(m.opt||{})+'\n'+m.src.join('\n');
  if(!has(CACHE,k))CACHE[k]=1;
  return compile(m.file,m.src,m.opt||{}).units;
}
P.bsdRun=P.bsdRun||{};
P.bsdF77lex={cards:cards,crunch:crunch,analyz:analyz,lex:lex,GL:GL}; /* the lexer, for f77gen.js's code generation */
P.bsdRun.f77=function(obj,words){
  var mods=(obj.mods||[]).map(function(m){return {file:m.file,units:unitsOf(m),check:!!(m.opt&&m.opt.C)}});
  var prog=new Prog(mods,{onetrip:(obj.mods||[]).some(function(m){return m.opt&&m.opt.onetrip})},(words||['a.out']).slice());
  var rt=new Runtime(prog,words),main=prog.units.MAIN_;
  if(!main){P.status(0);return}
  var job={rt:rt,prog:prog,intr:false,inp:undefined,done:false,bg:!!(P.asideNow&&P.asideNow()),lg:!!obj.lg,core:obj.data!=null?3072+Math.ceil(((obj.data||0)+(obj.bss||0))/1024)*1024+7168:19456}; /* core: its user area, data and bss, and the stack an f77 program has used (the real ones: 19456 and 20480) */
  job.gen=(function*(){yield* prog.exec(main,{u:main,vw:main.st,prog:prog,line:0})})();
  JOBS=JOBS.filter(function(j){return !j.done});JOBS.push(job);
  step(job);
};
function step(job){
  if(job.done)return;
  if(job.intr){finish(job,new Sig(2,'Interrupt!'));return}
  var t=Date.now(),ticks=0,r;
  try{
    for(;;){
      var inp=job.inp;job.inp=undefined;
      r=job.gen.next(inp);
      if(r.done){finish(job,new Exit(0));return}
      var v=r.value;
      if(v.tick){
        if(++ticks>=200||Date.now()-t>25){job.rt.flush(false);P.queue(function(){return P.sleep(0)},true);P.queue(function(){step(job)},true);return}
        continue;
      }
      if(v.read!==undefined){
        P.ask(v.read,function(l){if(l===P.INT||job.intr){finish(job,new Sig(2,'Interrupt!'));return}job.inp=l===null?null:String(l);step(job)},true);
        return;
      }
      if(v.pause!==undefined){pause(job,v.pause);return}
    }
  }catch(e){finish(job,e)}
}
function pause(job,msg){ /* s_paus.c */
  var rt=job.rt,tty=rt.units[5]&&rt.units[5].tty;
  var head='PAUSE: '+(msg!==null&&msg!==''?msg:'');
  if(msg!==null&&msg!=='')rt.errLine(head);
  var pre=msg!==null&&msg!==''?'':head;
  if(tty){
    rt.errLine(pre+'To resume execution, type:   go');rt.errLine('Any other input will terminate the program.');
    P.ask(rt.prompt(),function(l){
      if(l===P.INT||job.intr){finish(job,new Sig(2,'Interrupt!'));return}
      if(l!=='go'){rt.errLine('STOP');finish(job,new Exit(0));return}
      rt.errLine('Execution resumed after PAUSE.');step(job);
    },true);
    return;
  }
  rt.errLine(pre+'To resume execution, type:    kill -15 '+(job.pid||(job.pid=P.newPid?P.newPid():229)));
  (function wait(){ /* pause(2): until a signal comes; what is typed meanwhile is not for it */
    P.ask('',function(l){if(l===P.INT||job.intr){finish(job,new Sig(2,'Interrupt!'));return}wait()},true);
  })();
}
/* f77_abort.c: a core dump instead of "*** Execution terminated" when the program was loaded with -lg (f77 -g) and f77_dump_flag
   does not begin with n, or when f77_dump_flag begins with y; for the aborts of the library (s_rnge, the I/O errors) always, for
   a signal only for those main.c's table gives a core (not hangup, interrupt, pipe, alarm or terminate). It calls abort(), the
   VAX's halt in user mode: SIGILL, and csh says Illegal instruction (core dumped) (the real 4.3BSD: f77 -C -g, status 132) */
var SIGCORE={3:1,4:1,5:1,6:1,7:1,8:1,10:1,11:1,12:1};
function dumps(job,sig){
  if(sig&&!SIGCORE[sig])return false;
  var f=String(P.env.f77_dump_flag==null?'':P.env.f77_dump_flag).charAt(0);
  return job.lg&&f!=='n'||f==='y';
}
function coreOut(job){ /* abort(): the core file (its user area, data and stack), and csh's words */
  var cored=P.writeFile('core',[],false);
  if(cored){var cn=P.named('core');if(cn){delete cn.body;cn.bin=true;cn.size=job.core||19456;cn.mode='-rw-r--r--'}}
  P.typeLine('Illegal instruction'+(cored?' (core dumped)':''),'err');
  return 132;
}
function finish(job,e){
  if(job.done)return;
  job.done=true;JOBS=JOBS.filter(function(j){return j!==job});
  var rt=job.rt,code=0;
  try{
    if(e instanceof IOErr){try{rt.fatal(e,null)}catch(a){if(!(a instanceof Abort))throw a;e=a}}
    if(e instanceof Abort&&dumps(job,0)||e instanceof Sig&&dumps(job,e.sig)){
      if(e instanceof Sig)rt.errLine('*** '+e.msg);else e.lines.forEach(function(l){rt.errLine(l)});
      rt.exit();code=coreOut(job);
      P.queue(function(){P.status(code)});return;
    }
    if(e instanceof Exit){
      if(e.msg!==undefined&&e.msg!==null&&e.msg!=='')rt.errLine('STOP: '+e.msg);
      code=e.code;
    }else if(e instanceof Sig){
      rt.errLine('*** '+e.msg);rt.errLine('*** Execution terminated');code=e.sig;
    }else if(e instanceof Abort){
      e.lines.forEach(function(l){rt.errLine(l)});rt.errLine('*** Execution terminated');code=e.code;
    }else if(e instanceof IOErr){
      try{rt.fatal(e,null)}catch(a){if(!(a instanceof Abort))throw a;a.lines.forEach(function(l){rt.errLine(l)});rt.errLine('*** Execution terminated');code=a.code}
    }else{
      if(typeof console!=='undefined')console.error(e);
      rt.errLine('*** Illegal instruction');rt.errLine('*** Execution terminated');code=4;
    }
    rt.exit();
  }catch(x){if(typeof console!=='undefined')console.error(x)}
  P.queue(function(){P.status(code)});
}

/* ================================================================================================================
   f77, the command (f77.c): its flags, each file in turn, then ld
   ================================================================================================================ */
function lastField(f){return f.slice(f.lastIndexOf('/')+1)}
function dotChar(f){var b=lastField(f),m=/\.(.)$/.exec(b);return m?m[1]:''}
function setDotO(f){return lastField(f).replace(/\.[^.]$/,'.o')}
function aoutSize(units){ /* the a.out's size: what of libF77, libI77 and the math library it brings in, in 1024-byte pages (ld) */
  var lw=0,lr=0,fw=0,fr2=0,files=0,libs={};
  units.forEach(function(u){
    Object.keys(u.libs).forEach(function(k){libs[k]=1});
    u.stmts.forEach(function walk(s){
      if(s.k==='lif'){walk(s.s);return}
      if(s.k==='io'){if(s.fmt==='*'){if(s.op==='r')lr=1;else lw=1}else{if(s.op==='r')fr2=1;else fw=1}}
      if(s.k==='open'||s.k==='close'||s.k==='rewind'||s.k==='backspace'||s.k==='endfile')files=1;
    });
  });
  var k=25600;
  if(lw)k+=7168;if(fw)k+=9216;if(lr)k+=3072;if(fr2)k+=4096;if(files)k+=2048;
  return k+Math.min(10,Object.keys(libs).length)*1024;
}
/* what nm shows of an object f77 made, and its sizes: each program unit's entry point (_MAIN_, or the name with _), its common
   blocks (_BLNK_ for blank common) as commons of their size, and the routines its statements call in libI77 (the s_, do_ and e_
   calls of each READ and WRITE, f_open and the rest), libF77 (s_stop, s_paus, s_copy, s_cat, the pow_ routines) and in other
   units. The text and data are reckoned from the statements, not the real compiler's code */
function f77Obj(res){
  var syms=[],refs=[],seen={},text=0,data=0,comm={},commOrder=[];
  function ref(n){if(!seen[n]){seen[n]=1;refs.push(n)}}
  function nconst(e){return e&&e.k==='k'&&typeof e.v==='number'?e.v:null}
  res.units.forEach(function(u){
    var at=text;
    if(u.kind!=='bdata')syms.push(['T',at,u.kind==='main'?'_MAIN_':'_'+u.name+'_']);
    u.commonOrder.forEach(function(b){
      var sz=0;
      u.common[b].forEach(function(n){
        var v=u.vars[n]||{},cnt=1;
        (v.dims||[]).forEach(function(d){var lo=nconst(d[0]),hi=nconst(d[1]);if(lo===null)lo=1;cnt*=hi===null?1:Math.max(1,hi-lo+1)});
        sz+=4*words(v.ty||(/^[i-n]/.test(n)?'i':'r'),v.len||4)*cnt;
      });
      var nm=b?'_'+b+'_':'_BLNK_';
      if(!has(comm,nm)){comm[nm]=0;commOrder.push(nm)}
      comm[nm]=Math.max(comm[nm],sz);
    });
    var n=24,ents=u.entries||[];
    u.stmts.forEach(function walk(s,i){
      if(!s)return;
      if(typeof i==='number')ents.forEach(function(e){if(e.at===i)syms.push(['T',at+n,'_'+e.name+'_'])}); /* each ENTRY's way in, where it is */
      if(s.k==='lif'){walk(s.s);return}
      n+=10;
      if(s.k==='io'&&s.fmt&&s.fmt.nml){ref(s.op==='r'?'_s_rsne':'_s_wsne');n+=20;data+=24;return} /* a namelist read or write is one call */
      if(s.k==='io'){
        var f=s.fmt==='*'?'le':!s.fmt?'ue':s.unit&&s.unit.internal?'fi':'fe',w=s.op==='r'?'r':'w';
        if(s.rec)f=f==='ue'?'due':'dfe';
        var pre=/^d/.test(f)?'_s_'+w+f:'_s_'+w+'s'+f,post=/^d/.test(f)?'_e_'+w+f:'_e_'+w+'s'+f;
        ref(pre);ref(f==='le'?'_do_lio':/ue$/.test(f)?'_do_uio':'_do_fio');ref(post);
        if(/"ty":"s"/.test(JSON.stringify(s.list||[])))ref('_s_copy'); /* a character item goes through a temporary */
        n+=50+6*(s.list?s.list.length:0);data+=16;
      }
      else if(s.k==='inquire')ref('_f_inqu');else if(s.k==='open')ref('_f_open');else if(s.k==='close')ref('_f_clos');else if(s.k==='rewind')ref('_f_rew');
      else if(s.k==='backspace')ref('_f_back');else if(s.k==='endfile')ref('_f_end');
      else if(s.k==='stop')ref('_s_stop');else if(s.k==='pause')ref('_s_paus');
    });
    if(/"ty":"s"/.test(JSON.stringify(u.stmts.filter(function(s){return s&&s.k==='let'}))))ref('_s_copy');
    Object.keys(u.libs).forEach(function(k){if(k==='cat')ref('_s_cat');else if(/^pow_/.test(k))ref('_'+k)});
    u.exts.forEach(function(x){ref('_'+x+'_')});
    ents.forEach(function(e){if(e.at>=u.stmts.length)syms.push(['T',at+n,'_'+e.name+'_'])});
    if(u.kind==='main'&&u.name)syms.push(['T',at+n,'_'+u.name+'_']); /* PROGRAM name: the name too, after MAIN's code */
    text+=Math.ceil(n/2)*2;
  });
  var defs={};syms.forEach(function(s){defs[s[2]]=1});
  commOrder.forEach(function(c){syms.push(['C',comm[c],c])});
  refs.forEach(function(r){if(!defs[r])syms.push(['U',0,r])});
  text=Math.ceil(text/4)*4;data=Math.ceil(data/4)*4;
  return {text:text,data:data,bss:0,syms:syms};
}
function objSize(res){ /* an object file's size: its code, data and names, by what it has */
  var n=16;
  res.units.forEach(function(u){
    n+=157;
    u.stmts.forEach(function cost(s){if(s.k==='io')n+=157+51*s.list.length;else n+=2;if(s.k==='lif')cost(s.s)});
    Object.keys(u.formats).forEach(function(l){n+=8*u.formats[l].length});
  });
  return n;
}
P.command({names:['f77'],path:'/usr/bin',noHelpFlag:true,run:function(a){
  var A=a.slice(),opt={},out='a.out',newOut=false,load=true,names=true,verbose=false,erred=false,objs=[],ldflags=[],crashed=false;
  function diag(t){err(t)}
  while(A.length&&A[0].charAt(0)==='-'&&A[0].length>1){
    var w=A.shift();
    for(var i=1;i<w.length;i++){
      var c=w.charAt(i),rest=w.slice(i+1);
      switch(c){
        case 'w':opt.w=true;if(rest.slice(0,2)==='66')i+=2;break;
        case 'u':opt.u=true;break;
        case 'U':opt.U=true;break;
        case '1':opt.onetrip=true;break;
        case 'C':opt.C=true;break;
        case 'O':if(opt.g){diag('-O and -g are incompatible; -O ignored');break}opt.O=true;break;
        case 'g':if(opt.O){diag('-g and -O are incompatible; -g ignored');break}opt.g=true;break;
        case 'S':opt.S=true;/* and -c */
        case 'c':if(newOut){diag('-c prevents loading, -o '+out+' ignored');newOut=false}load=false;break;
        case 'v':verbose=true;diag('');diag('Berkeley F77, version 2.0 (4.3 bsd, SCCS level 6)');break;
        case 'q':names=false;opt.q=true;break;
        case 'o':
          if(w.slice(i)==='onetrip'){opt.onetrip=true;i=w.length;break}
          newOut=true;out=A.length?A.shift():'a.out';
          if(!load){diag('-c prevents loading, -o '+out+' ignored');newOut=false}
          break;
        case 'p':opt.p=true;if(rest.charAt(0)==='g')i++;break;
        case 'i':if(rest==='2'||rest==='4'){if(rest==='2')opt.i2=true;i=w.length;break}diag('invalid flag -i'+rest.charAt(0));P.status(1);return;
        case 'r':if(rest==='8'){opt.r8=true;i=w.length;break}ldflags.push('-r');break;
        case 'N':if(!/^[qxscn]/.test(rest)){diag('invalid flag -N'+rest.charAt(0));P.status(1);return}i=w.length;break;
        case 'l':case 'D':case 'I':case 'E':case 'R':case 'T':case 'd':i=w.length;break;
        case 'm':if(rest.charAt(0)==='4')i++;break;
        case 'M':case 'F':break;
        default:ldflags.push('-'+c);
      }
    }
  }
  var k=0;
  (function next(){
    while(k<A.length&&!crashed){
      var f=A[k++],d=dotChar(f);
      if(d==='f'||d==='F'){
        var n=P.named(f),r=n&&P.unread(n);
        if(!n||n.type==='d'||r.prot){diag('Error: Cannot read file '+f);erred=true;continue}
        if(!dofort(f,n)){erred=true;continue}
        var o=setDotO(f);if(objs.indexOf(o)<0)objs.push(o);
        continue;
      }
      if(d==='c'||d==='s'){
        var n2=P.named(f),r2=n2&&P.unread(n2);
        if(!n2||n2.type==='d'||r2.prot){diag('Error: Cannot read file '+f);erred=true;continue}
        if(names)diag(f+':');
        var o2=setDotO(f);
        if(P.cmds.cc){var back=P.keep?P.keep():null;P.exec('cc -c '+P.shQuote(f));P.queue(function(){if(back)back();if(P.statusNow&&P.statusNow())erred=true;else if(objs.indexOf(o2)<0)objs.push(o2);next()},true);return}
        erred=true;continue;
      }
      if(d==='o'){if(objs.indexOf(f)<0)objs.push(f);continue}
      if(f==='-o'){out=A[k++];newOut=true;if(!load){diag('-c prevents loading, -o '+out+' ignored');newOut=false}continue}
      if(objs.indexOf(f)<0)objs.push(f);
    }
    if(crashed){P.queue(function(){P.status(1)});return}
    if(load&&/^[focsreF]$/.test(dotChar(out))&&P.find(out)){diag('Loading on '+out+' would destroy it');erred=true}
    if(load&&!erred&&!doload())erred=true;
    P.queue(function(){P.status(erred?1:0)});
  })();

  function dofort(f,n){
    var src=P.text(n).map(String);
    if(names)diag(f+':');
    var o2=Object.assign({},opt),asm=null;
    if(opt.i2&&P.bsdF77gen){ /* with -i2, f77pass1's own errors about short integers (f77gen.js) join the others */
      asm=P.bsdF77gen(f,src,{onetrip:opt.onetrip,r8:opt.r8,O:opt.O,g:opt.g,C:opt.C,i2:true});
      if(asm===null&&P.bsdF77gen.err)o2.genErr=P.bsdF77gen.err;
    }
    var res=compile(f,src,o2);
    res.out.forEach(diag);
    if(res.crash){diag('longjmp botch');diag('Illegal instruction'); /* after the botch's NUL, which the terminal does not show */diag('Compiler error in file '+f+': see a system manager');crashed=true;return false}
    if(res.nerr){diag('');diag('Error.  No assembly.');return false}
    if(verbose)diag('PASS2.  ASM.');
    /* f77pass1's code generation and /lib/f1 (f77gen.js): the .s, which as assembles; f77.js's estimate where it cannot */
    if(!opt.i2)asm=P.bsdF77gen?P.bsdF77gen(f,src,{onetrip:opt.onetrip,r8:opt.r8,O:opt.O,g:opt.g,C:opt.C}):null;
    if(opt.S&&asm!==null){
      var sn=lastField(f).replace(/\.[^.]$/,'.s'),L=asm.split('\n');if(L[L.length-1]==='')L.pop();
      if(!P.writeFile(sn,L,false)){diag("Can't open "+sn);return false}
      return true;
    }
    var ob=f77Obj(res),osize=objSize(res);
    if(asm!==null&&P.bsdAs){var a=P.bsdAs.vaxAs(asm,f,{J:true});ob={text:a.text,data:a.data,bss:a.bss,syms:a.nm};osize=P.bsdAs.objSize(a)}
    var on=setDotO(f);
    if(!P.writeFile(on,[],false)){diag("Can't open "+on);return false}
    var node=P.named(on);
    if(node){node.mode='-rw-r--r--';node.size=osize;P.bsdAout.keep(node,Object.assign({lang:'f77',kind:'o',file:lastField(f),src:src,opt:modOpt(opt)},ob))}
    return true;
  }
  function modOpt(o){var m={};['C','onetrip','u','U','w'].forEach(function(x){if(o[x])m[x]=true});m.q=true;return m}
  function doload(){
    if(verbose)P.typeLine('LOAD.','err',null,{open:true});
    var mods=[],defs={},refs=[];
    for(var i=0;i<objs.length;i++){
      var f=objs[i];
      if(f.charAt(0)==='-')continue;
      var n=P.named(f);
      if(!n||n.type==='d'||P.unread(n).prot){P.say(['ld:'+f+': cannot open']);if(verbose)P.say(['']);return false}
      var o=P.bsdAout.obj(n);
      if(!o||o.lang!=='f77'||o.kind!=='o')continue;
      mods.push({file:o.file,src:o.src,opt:o.opt||{},name:lastField(f),ob:{text:o.text,data:o.data,bss:o.bss,syms:o.syms}});
    }
    var all=[];
    var lfiles=[];
    mods.forEach(function(m){var cr=compile(m.file,m.src,m.opt),ob=m.ob&&m.ob.syms?m.ob:f77Obj(cr);lfiles.push(Object.assign({name:m.name},ob));cr.units.forEach(function(u){all.push(u);defs[u.kind==='main'?'MAIN_':u.name]=true;(u.entries||[]).forEach(function(e){defs[e.name]=true});u.exts.forEach(function(x){if(refs.indexOf(x)<0)refs.push(x)})})});
    var und=refs.filter(function(x){return !has(defs,x)&&!has(LIBF,x)&&!has(LIBS,x)});
    if(!defs.MAIN_)und.push('MAIN');
    P.writeFile(out,[],false);
    var node=P.named(out);
    if(und.length){
      P.say(['Undefined:'].concat(und.map(function(x){return '_'+x+'_'})));
      if(node){node.body=null;node.bin=true;delete node.store;node.mode='-rw-r--r--';node.size=aoutSize(all)}
      if(verbose)P.say(['']);
      return false;
    }
    if(node){ /* where ld puts them (aout.js): /lib/crt0.o, the objects, then f77's libraries in drivedefs.h's order */
      var ao={lang:'f77',kind:'aout',mods:mods},sz=aoutSize(all);if(opt.g)ao.lg=true; /* f77.c: -g loads with -lg, whose _lg_flag f77_abort reads */
      if(P.bsdObj){
        var lay=P.bsdObj.link([P.bsdObj.crt0].concat(lfiles,opt.g&&P.bsdObj.libg?[P.bsdObj.libg]:[],[{lib:'U77'},{lib:'F77'},{lib:'I77'},{lib:'m'},{lib:'c'}])); /* -g: -lg, libg's object (the real f77 -g -C: bss 5572 to -C's 5060) */
        ao.text=lay.text;ao.data=lay.data;ao.bss=lay.bss;ao.syms=lay.syms;sz=Math.ceil((1024+lay.text+lay.data+P.bsdObj.symBytes(lay.syms))/1024)*1024;
      }
      node.mode='-rwxr-xr-x';node.size=sz;P.bsdAout.keep(node,ao);node.size=sz;
    }
    if(verbose)P.say(['']);
    return true;
  }
}});
})(window.Phosphor);
