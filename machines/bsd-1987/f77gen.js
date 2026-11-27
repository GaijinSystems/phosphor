/* PHOSPHOR-9 terminal: machine "bsd-1987", the code generation of f77's first pass, /usr/lib/f77pass1, loaded with f77 (later.js):
   what f77 -S writes and f77 -c assembles. f77.js reads and checks a source file and runs the programs; this file compiles it again
   as f77pass1 does, statement by statement as its grammar's actions run (gram.head, gram.dcl, gram.exec, gram.expr, gram.io), with
   the routines of proc.c (procedures, storage, the prologue and epilogue), expr.c (expression trees, conversions, folding of
   constants in the VAX's D floating point), exec.c (IF, DO, GO TO, CALL, STOP), io.c (the I/O control blocks and calls), intr.c
   (the intrinsic functions), equiv.c, data.c (what DATA puts in a variable), fmt.c (FORMATs compiled at compile time), put.c,
   putpcc.c and vax.c (constants and data in the assembly language, and the trees handed to the second pass). The second pass is
   pcc's, /lib/f1 (pcc.js with FORT), which turns those trees into VAX code; the .s is f77pass1's assembly language file, its data
   file, then what /lib/f1 wrote, as the driver f77.c concatenates them (with -g, the data file last). With -O, f77pass1's own
   optimizer runs at each END (optim.c, bb.c, optcse.c, optloop.c, regalloc.c) and /lib/c2 -f (c2.js) goes over /lib/f1's output;
   -g adds the debugger's stabs (stab.c), -C the subscript checks (expr.c subcheck), -i2 makes integers and logicals short.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   f77pass1 is 4.3BSD's, under the Regents' licence:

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
Phosphor.setup(function(P){
'use strict';
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
var VSBUF=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]; /* misc.c varstr's static buffer, zeroed as each run of f77pass1 starts */
function Unsupported(m){this.message=m} /* something this port does not lay out: f77.js's estimate stands */

/* ---------------- defines.h, machdefs.h, ftypes.h ---------------- */
var TYUNKNOWN=0,TYADDR=1,TYSHORT=2,TYLONG=3,TYREAL=4,TYDREAL=5,TYCOMPLEX=6,TYDCOMPLEX=7,TYLOGICAL=8,TYCHAR=9,TYSUBR=10,TYERROR=11,
  NTYPES=12,TYINT=TYLONG,TYLENG=TYLONG,TYIREG=TYLONG;
var TNAME=1,TCONST=2,TEXPR=3,TADDR=4,TTEMP=5,TPRIM=6,TLIST=7,TIMPLDO=8,TERROR=9;
var OUTSIDE=0,INSIDE=1,INDCL=2,INDATA=3,INEXEC=4;
var STGUNKNOWN=0,STGARG=1,STGAUTO=2,STGBSS=3,STGINIT=4,STGCONST=5,STGEXT=6,STGINTR=7,STGSTFUNCT=8,STGCOMMON=9,STGEQUIV=10,
  STGREG=11,STGLENG=12,STGNULL=13,STGPREG=14;
var CLUNKNOWN=0,CLPARAM=1,CLVAR=2,CLENTRY=3,CLMAIN=4,CLBLOCK=5,CLPROC=6,CLNAMELIST=7;
var PUNKNOWN=0,PEXTERNAL=1,PINTRINSIC=2,PSTFUNCT=3,PTHISPROC=4;
var CTLDO=1,CTLIF=2,CTLELSE=3;
var OPPLUS=1,OPMINUS=2,OPSTAR=3,OPSLASH=4,OPPOWER=5,OPNEG=6,OPOR=7,OPAND=8,OPEQV=9,OPNEQV=10,OPNOT=11,OPCONCAT=12,OPLT=13,OPEQ=14,
  OPGT=15,OPLE=16,OPNE=17,OPGE=18,OPCALL=19,OPCCALL=20,OPASSIGN=21,OPPLUSEQ=22,OPSTAREQ=23,OPCONV=24,OPLSHIFT=25,OPMOD=26,
  OPCOMMA=27,OPQUEST=28,OPCOLON=29,OPABS=30,OPMIN=31,OPMAX=32,OPADDR=33,OPINDIRECT=34,OPBITOR=35,OPBITAND=36,OPBITXOR=37,
  OPBITNOT=38,OPRSHIFT=39,OPPAREN=40;
var LABUNKNOWN=0,LABEXEC=1,LABFORMAT=2;
var INTREND=0,INTRCONV=1,INTRMIN=2,INTRMAX=3,INTRGEN=4,INTRSPEC=5,INTRBOOL=6;
var IOINQUIRE=1,IOOPEN=2,IOCLOSE=3,IOREWIND=4,IOBACKSPACE=5,IOENDFILE=6,IOREAD=7,IOWRITE=8;
function M(x){return 1<<x}
var MSKLOGICAL=M(TYLOGICAL),MSKADDR=M(TYADDR),MSKCHAR=M(TYCHAR),MSKINT=M(TYSHORT)|M(TYLONG),MSKREAL=M(TYREAL)|M(TYDREAL),
  MSKCOMPLEX=M(TYCOMPLEX)|M(TYDCOMPLEX),MSKSTATIC=M(STGINIT)|M(STGBSS)|M(STGCOMMON)|M(STGEQUIV)|M(STGCONST),MSKIREG=M(TYSHORT)|M(TYLONG);
function ONEOF(x,y){return (M(x)&y)!==0}
function ISCOMPLEX(z){return ONEOF(z,MSKCOMPLEX)}
function ISREAL(z){return ONEOF(z,MSKREAL)}
function ISNUMERIC(z){return ONEOF(z,MSKINT|MSKREAL|MSKCOMPLEX)}
function ISINT(z){return ONEOF(z,MSKINT)}
function INT(z){return ONEOF(z,MSKINT|MSKCHAR)}
function ISICON(z){return z.tag===TCONST&&ISINT(z.vtype)}
function ISCHAR(z){return z.vtype===TYCHAR}
function ISCONST(z){return z.tag===TCONST}
function ISERROR(z){return z.tag===TERROR}
function ISPLUSOP(z){return z.tag===TEXPR&&z.opcode===OPPLUS}
function ISSTAROP(z){return z.tag===TEXPR&&z.opcode===OPSTAR}
function ISONE(z){return !!z&&ISICON(z)&&z.ci===1}
var SZADDR=4,SZSHORT=2,SZLONG=4,SZINT=4,SZLENG=4,ALIADDR=4,ALILONG=4,ALIDOUBLE=4,AUTOREG=13,ARGREG=12,ARGOFFSET=4,XL=16,VL=16,
  MAXREGVAR=5,MAXHASH=1009,MAXSTNO=401,MAXDIM=20,MAXLITERALS=30;
var USETEXT='.text\t0',USECONST='.text\t1',USEBSS='.data\t0',USEINIT='.data\t1';
function SMALLVAR(x){return x<512}
function roundup(a,b){return b*Math.floor((a+b-1)/b)}
var typesize=[1,SZADDR,SZSHORT,SZLONG,SZLONG,2*SZLONG,2*SZLONG,4*SZLONG,SZLONG,1,1,1];
var typealign=[1,ALIADDR,2,ALILONG,ALILONG,ALIDOUBLE,ALILONG,ALIDOUBLE,ALILONG,1,1,1];
/* pcc.h: the second pass's operators and types (the type a long becomes as /lib/f1 reads it: fort.c FIXINT) */
var P_ICON=4,P_NAME=7,P_REG=8,P_OREG=9,P_PLUS=12,P_PLUSEQ=13,P_MINUS=15,P_UMINUS=17,P_MUL=18,P_MULEQ=19,P_DEREF=20,P_DIV=21,
  P_MOD=23,P_ASSIGN=27,P_AND=28,P_OR=31,P_ER=33,P_LS=35,P_RS=37,P_COMPL=39,P_EQ=40,P_NE=41,P_LE=42,P_LT=43,P_GE=44,P_GT=45,
  P_QUEST=50,P_COLON=51,P_ANDAND=52,P_OROR=53,P_NOT=54,P_CALL=55,P_UCALL=57,P_SCONV=71,P_COMOP=78,P_CM=79,P_FORCE=80,P_GOTO=81,
  P_CBRANCH=82,P_ERROR=1;
var PT_INT=4,PT_CHAR=2,PT_SHORT=3,PT_LONG=5,PT_FLOAT=6,PT_DOUBLE=7,PTM_PTR=0o20,PTM_FTN=0o40;
var ops2=[P_ERROR,P_PLUS,P_MINUS,P_MUL,P_DIV,P_ERROR,P_UMINUS,P_OROR,P_ANDAND,P_EQ,P_NE,P_NOT,P_ERROR,P_LT,P_EQ,P_GT,P_LE,P_NE,P_GE,
  P_CALL,P_CALL,P_ASSIGN,P_PLUSEQ,P_MULEQ,P_SCONV,P_LS,P_MOD,P_COMOP,P_QUEST,P_COLON,P_ERROR,P_ERROR,P_ERROR,P_ERROR,P_DEREF,
  P_OR,P_AND,P_ER,P_COMPL,P_RS,P_ERROR];
var TYPES2=[P_ERROR,PT_INT|PTM_PTR,PT_SHORT,PT_LONG,PT_FLOAT,PT_DOUBLE,PT_FLOAT,PT_DOUBLE,PT_LONG,PT_CHAR,PT_INT,P_ERROR];
/* the operators of pcc's trees: leaf, unary or binary (common.c's dope) */
var P2UN={},P2BI={};
[P_UMINUS,P_DEREF,P_COMPL,P_NOT,P_UCALL,P_SCONV,P_FORCE,P_GOTO].forEach(function(o){P2UN[o]=1});
[P_PLUS,P_PLUSEQ,P_MINUS,P_MUL,P_MULEQ,P_DIV,P_MOD,P_ASSIGN,P_AND,P_OR,P_ER,P_LS,P_RS,P_EQ,P_NE,P_LE,P_LT,P_GE,P_GT,P_QUEST,P_COLON,
 P_ANDAND,P_OROR,P_CALL,P_COMOP,P_CM,P_CBRANCH].forEach(function(o){P2BI[o]=1});

/* ---------------- the VAX's D floating point, in which f77pass1 (a VAX program) reads and folds constants: a value is
   m*2^e exactly, m holding at most 56 bits, rounded to nearest (ties away from zero) after each operation ---------------- */
var B0=BigInt(0),B1=BigInt(1),B2=BigInt(2),B10=BigInt(10);
function blen(x){return x===B0?0:x.toString(2).length}
function Dv(m,e){return {m:m,e:e}}
var DZERO=Dv(B0,0);
function dround(num,den,bits){ /* the value num/den (BigInts, den>0) to bits significant bits */
  if(num===B0)return DZERO;
  var neg=num<B0;if(neg)num=-num;
  var sh=bits-(blen(num)-blen(den))+1,n2=num,d2=den;
  if(sh>=0)n2=num<<BigInt(sh);else d2=den<<BigInt(-sh);
  var q=n2/d2,r=n2-q*d2;
  while(blen(q)>bits+1){r=r+((q&B1)*d2);q>>=B1;d2<<=B1;sh--} /* never more than a step or two */
  while(blen(q)<bits+1){q=(q<<B1)|((r<<B1)>=d2?B1:B0);r=(r<<B1)>=d2?(r<<B1)-d2:(r<<B1);sh++}
  /* q holds bits+1 bits: round off the last (ties, and anything above a tie, away from zero) */
  var last=q&B1;q>>=B1;sh--;
  if(last===B1)q+=B1;
  if(blen(q)>bits){q>>=B1;sh--}
  return Dv(neg?-q:q,-sh);
}
function dnorm(m,e,bits){if(m===B0)return DZERO;return e>=0?dround(m<<BigInt(e),B1,bits):dround(m,B1<<BigInt(-e),bits)}
function dfromint(i){return dnorm(BigInt(i),0,56)}
function dfromdec(t){ /* atof of a constant's digits (d or e exponent) */
  var m=/^([0-9]*)(?:\.([0-9]*))?(?:[eEdD]([+-]?[0-9]+))?$/.exec(t);if(!m)return DZERO;
  var ip=m[1]||'',fp=m[2]||'',ex=+(m[3]||0),digits=(ip+fp).replace(/^0+/,'')||'0',e10=ex-fp.length,n=BigInt(digits);
  if(e10>=0)return dround(n*(B10**BigInt(e10)),B1,56);
  return dround(n,B10**BigInt(-e10),56);
}
function dval(a){return {num:a.e>=0?a.m<<BigInt(a.e):a.m,den:a.e>=0?B1:B1<<BigInt(-a.e)}}
function dadd(a,b){var x=dval(a),y=dval(b);return dround(x.num*y.den+y.num*x.den,x.den*y.den,56)}
function dneg(a){return Dv(-a.m,a.e)}
function dsub(a,b){return dadd(a,dneg(b))}
function dmul(a,b){var x=dval(a),y=dval(b);return dround(x.num*y.num,x.den*y.den,56)}
function ddiv(a,b){var x=dval(a),y=dval(b);if(y.num===B0)throw new Unsupported('constant divided by zero');var n=x.num*y.den,d=x.den*y.num;if(d<B0){n=-n;d=-d}return dround(n,d,56)}
function dcmp(a,b){var x=dval(a),y=dval(b),l=x.num*y.den,r=y.num*x.den;return l<r?-1:l>r?1:0}
function dsgn(a){return a.m>B0?1:a.m<B0?-1:0}
function dtof(a){return a.m===B0?DZERO:dnorm(a.m,a.e,24)} /* float y = x: to F floating's 24 bits */
function dtoint(a){var x=dval(a),q=x.num/x.den;return Number(BigInt.asIntN(32,q))} /* C's (long) of a double: towards zero */
function hexu(v){return (v>>>0).toString(16).toUpperCase()}
function vaxbits(a,fbits){ /* the words of a VAX F (fbits 24) or D (56) floating value, as a VAX's memory holds them */
  if(a.m===B0)return fbits===24?[0]:[0,0];
  var neg=a.m<B0,m=neg?-a.m:a.m,L=blen(m);
  m<<=BigInt(fbits-L); /* value = 0.1m * 2^(e+L) */
  var exp=a.e+L+128;
  var frac=m-(B1<<BigInt(fbits-1)); /* the bits after the hidden one */
  var w0=(neg?0x8000:0)|((exp&0xff)<<7)|Number(frac>>BigInt(fbits-8));
  if(fbits===24)return [(w0|(Number(frac&BigInt(0xffff))<<16))>>>0];
  var w1=Number((frac>>BigInt(32))&BigInt(0xffff)),w2=Number((frac>>BigInt(16))&BigInt(0xffff)),w3=Number(frac&BigInt(0xffff));
  return [(w0|(w1<<16))>>>0,(w2|(w3<<16))>>>0];
}

/* ================================================================================================================
   f77pass1 on one source file: the .s f77 -S would leave (asmfile, initfile, then /lib/f1's output)
   ================================================================================================================ */
function pass1(infname,srcLines,opt){
  var LX=P.bsdF77lex;VSBUF.fill(0);
  /* ---------- the three output files ---------- */
  var asmT=[],initT=[],p2rec=[];
  var a_offset=0,i_offset=0;           /* vax.c: how far into the asm file's constants and the init file's data */
  function asmf(s){asmT.push(s)}
  function initf(s){initT.push(s)}
  /* ---------- main.c, init.c ---------- */
  var tyint=opt.i2?TYSHORT:TYLONG,tylogical=tyint,shortsubs=true,onetripflag=!!opt.onetrip,checksubs=!!opt.C,sdbflag=!!opt.g&&!opt.O,lineno=0,dblflag=!!opt.r8,optimflag=!!opt.O;
  var procno=0,lwmno=0,lastlabno=10,lastvarno=0,nliterals=0,litpool=[],nerr=0;
  var extsymtab=[],eqvclass=[],nequiv=0,eqvstart=0,hashtab=new Array(MAXHASH),labeltab=[],ctlstack=[];
  var parstate,headerdone,blklevel,saveall,substars,thislabel,proctype,procname,procclass,nentry,multitype,typeaddr,retslot,
    cxslot,chslot,chlgslot,procleng,lastargslot,autoleng,templist,argtemplist,activearglist,holdtemps,dorange,nregvar,highregvar,
    regnamep,entries,rpllist,inioctl,ioblkp,rtvlabel,fudgelabel,impltype,implleng,implstg,bsslabel,anylocals,anyinits,retlabel,
    ret0label,argloc,headrec,iodata,lastwasbranch,thiswasbranch;
  var regnum=[10,9,8,7,6],regmask=[0x800,0xc00,0xe00,0xf00,0xf80,0xfc0];
  var types2=TYPES2.slice(),typesizeL=typesize.slice(),typealignL=typealign.slice();
  function setlog(){types2[TYLOGICAL]=types2[tylogical];typesizeL[TYLOGICAL]=typesizeL[tylogical];typealignL[TYLOGICAL]=typealignL[tylogical]}
  function fileinit(){pruse(initf,USEINIT)}
  function procinit(){
    pruse(asmf,USECONST);
    p2pass(USETEXT);
    parstate=OUTSIDE;headerdone=false;blklevel=1;saveall=false;substars=false;thislabel=null;
    ++procno;proctype=TYUNKNOWN;procname='MAIN';procclass=CLUNKNOWN;nentry=0;multitype=false;typeaddr=null;retslot=null;
    cxslot=-1;chslot=-1;chlgslot=-1;procleng=0;lastargslot=0;autoleng=0;
    labeltab=[];
    for(var i=0;i<MAXHASH;i++)hashtab[i]=null;
    ctlstack=[];templist=[];argtemplist=[];activearglist=[];holdtemps=[];dorange=0;nregvar=0;highregvar=0;regnamep=[];
    entries=[];rpllist=[];inioctl=false;ioblkp=null;eqvstart+=nequiv;nequiv=0;eqvclass=[];rtvlabel=[];for(i=0;i<NTYPES;i++)rtvlabel[i]=0;
    fudgelabel=0;impltype=[];implleng=[];implstg=[];
    setimpl(dblflag?TYDREAL:TYREAL,0,'a','z');setimpl(tyint,0,'i','n');setimpl(-STGBSS,0,'a','z');
    setlog();
    setopt();
    bsslabel=++lastvarno;anylocals=false;anyinits=false;
  }
  function setimpl(type,length,c1,c2){
    var a=c1.charCodeAt(0)-97,b=c2.charCodeAt(0)-97,i;
    if(type<0){for(i=a;i<=b;i++)implstg[i]=-type;return}
    type=lengtype(type,length);if(type!==TYCHAR)length=0;
    for(i=a;i<=b;i++){impltype[i]=type;implleng[i]=length}
  }
  function err(m){nerr++;var e=new Unsupported('error: '+m);e.line=lineno;throw e}
  function dclerr(m,v){err('Declaration error for '+varstr(v.varname)+': '+m)}
  function warn(){}
  function badtype(w,t){throw new Unsupported(w+': bad type '+t)}
  function badop(w,o){throw new Unsupported(w+': bad op '+o)}
  function badtag(w,t){throw new Unsupported(w+': bad tag '+t)}
  function fatal(m){throw new Unsupported(m)}

  /* ---------------- misc.c ---------------- */
  function cmpstr(a,b,la,lb){
    var i;
    if(la<=lb){for(i=0;i<la;i++)if(a.charCodeAt(i)!==b.charCodeAt(i))return a.charCodeAt(i)-b.charCodeAt(i);for(;i<lb;i++)if(b.charCodeAt(i)!==32)return 32-b.charCodeAt(i)}
    else{for(i=0;i<lb;i++)if(a.charCodeAt(i)!==b.charCodeAt(i))return a.charCodeAt(i)-b.charCodeAt(i);for(;i<la;i++)if(a.charCodeAt(i)!==32)return a.charCodeAt(i)-32}
    return 0;
  }
  function convic(n){return String(n)}
  /* misc.c varstr: a name up to its first blank, in a static buffer whose bytes past the name stay from the names before it, which
     a NAMELIST's block shows */
  function varstr(s){for(var i=0;i<XL&&i<s.length&&s.charAt(i)!==' ';i++)VSBUF[i]=s.charCodeAt(i);VSBUF[i]=0;return s.slice(0,i)}
  function mkname(s){ /* the hash table: the sum of the name's characters, then the next free slot */
    s=s.slice(0,VL);
    var hash=0,i;for(i=0;i<s.length;i++)hash+=s.charCodeAt(i);hash%=MAXHASH;
    var hp=hash;
    for(;;){var q=hashtab[hp];if(!q)break;if(q.hashval===hash&&q.varname===s)return q;if(++hp>=MAXHASH)hp=0}
    q=hashtab[hp]={tag:TNAME,hashval:hash,varname:s,vtype:TYUNKNOWN,vclass:CLUNKNOWN,vstg:STGUNKNOWN,vleng:null,vparamval:null,
      vdovar:false,vdcldone:false,vadjdim:false,vsave:false,vprocclass:PUNKNOWN,varno:0,intr:0,vdim:null,voffset:0,namelist:null,
      vstfdesc:null,inlcomm:false,init:false,initoffset:0,varsize:0};
    return q;
  }
  function hashorder(){var r=[];for(var i=0;i<MAXHASH;i++)if(hashtab[i])r.push(hashtab[i]);return r}
  function newlabel(){return ++lastlabno}
  function mklabel(l){
    for(var i=0;i<labeltab.length;i++)if(labeltab[i].stateno===l)return labeltab[i];
    var lp={stateno:l,labelno:newlabel(),blklevel:0,labused:false,labdefined:false,labinacc:false,labtype:LABUNKNOWN};
    labeltab.push(lp);return lp;
  }
  function execlab(stateno){
    var lp=mklabel(stateno);
    if(!lp.labinacc&&!lp.labdefined)lp.blklevel=blklevel;
    lp.labused=true;
    if(lp.labtype===LABFORMAT)err('may not branch to a format');else lp.labtype=LABEXEC;
    return lp;
  }
  function mkext(s){
    s=s.slice(0,XL);
    for(var i=0;i<extsymtab.length;i++)if(extsymtab[i].extname===s)return extsymtab[i];
    var p={idx:extsymtab.length,extname:s,extstg:STGUNKNOWN,extsave:false,extp:[],extleng:0,maxleng:0,extinit:false,init:false,initoffset:0,data:null};
    extsymtab.push(p);return p;
  }
  function varunder(s){return s.slice(0,XL)+'_'}
  function nounder(s){return s.replace(/_/g,'')}
  function builtin(t,s){
    var p=mkext(s);
    if(p.extstg===STGUNKNOWN)p.extstg=STGEXT;else if(p.extstg!==STGEXT)err('improper use of builtin '+s);
    return {tag:TADDR,vtype:t,vclass:CLPROC,vstg:STGEXT,memno:p.idx,memoffset:null,vleng:null,istemp:false,isarray:false,issaved:false,ntempelt:0,varleng:0,varsize:0};
  }
  function maxtype(t1,t2){var t=Math.max(t1,t2);if(t===TYCOMPLEX&&(t1===TYDREAL||t2===TYDREAL))t=TYDCOMPLEX;return t}
  function log2(n){if(n<=0||(n&(n-1))!==0)return -1;var k=0;while((n>>=1))++k;return k}
  function mklist(a){return {tag:TLIST,vtype:0,listp:a||[]}}
  function callk(type,name,args){var p=mkexpr(OPCALL,builtin(type,name),args);p.vtype=type;return p}
  function call4(t,n,a,b,c,d){return callk(t,n,mklist([a,b,c,d]))}
  function call3(t,n,a,b,c){return callk(t,n,mklist([a,b,c]))}
  function call2(t,n,a,b){return callk(t,n,mklist([a,b]))}
  function call1(t,n,a){return callk(t,n,mklist([a]))}
  function call0(t,n){return callk(t,n,null)}
  function isstatic(p){
    if(p.vleng&&!ISCONST(p.vleng))return false;
    if(p.tag===TCONST)return true;
    if(p.tag===TADDR)return ONEOF(p.vstg,MSKSTATIC)&&ISCONST(p.memoffset);
    return false;
  }
  function addressable(p){if(p.tag===TCONST)return true;if(p.tag===TADDR)return addressable(p.memoffset);return false}

  /* ---------------- expr.c ---------------- */
  function mkconst(t){return {tag:TCONST,vtype:t,vleng:null,ci:0,cd:[DZERO,DZERO],ccp:''}}
  function mklogcon(l){var p=mkconst(TYLOGICAL);p.ci=l;return p}
  function mkintcon(l){var p=mkconst(tyint);p.ci=l|0;return p}
  function ICON(l){return mkintcon(l)}
  function mkaddcon(l){var p=mkconst(TYADDR);p.ci=l;return p}
  function mkrealcon(t,d){if(t===TYREAL)d=dtof(d);var p=mkconst(t);p.cd[0]=d;return p}
  function mkstrcon(l,v){var p=mkconst(TYCHAR);p.vleng=ICON(l);p.ccp=(v||'').slice(0,l);while(p.ccp.length<l)p.ccp+='\0';return p}
  function mkcxcon(realp,imagp){
    var rt=realp.vtype,it=imagp.vtype;
    if(!(ISCONST(realp)&&ISNUMERIC(rt)&&ISCONST(imagp)&&ISNUMERIC(it)))err('invalid complex constant');
    var p=mkconst(rt===TYDREAL||it===TYDREAL?TYDCOMPLEX:TYCOMPLEX);
    p.cd[0]=ISINT(rt)?dfromint(realp.ci):realp.cd[0];
    p.cd[1]=ISINT(it)?dfromint(imagp.ci):imagp.cd[0];
    return p;
  }
  function errnode(){return {tag:TERROR,vtype:TYERROR}}
  function mkconv(t,p){
    var q,pt=p.vtype;
    if(t===TYUNKNOWN||t===TYERROR)badtype('mkconv',t);
    if(t===pt)return p;
    if(pt===TYCHAR&&ISNUMERIC(t)){
      var s=mkaltemp(t,null),r=cpexpr(s);r.vtype=TYCHAR;r.varleng=typesizeL[t];r.vleng=mkintcon(r.varleng);
      q=mkexpr(OPASSIGN,r,p);q=mkexpr(OPCOMMA,q,s);return q;
    }
    if(pt===TYADDR&&t===TYSHORT)err('insufficient precision to hold address type');
    if(ISCONST(p)&&pt!==TYADDR){q=mkconst(t);consconv(t,q,p.vtype,p)}
    else q=opconv(p,t);
    if(t===TYCHAR)q.vleng=ICON(1);
    return q;
  }
  function intrconv(t,p){
    var q,pt=p.vtype;
    if(t===TYUNKNOWN||t===TYERROR)badtype('intrconv',t);
    if(t===pt)return p;
    if(ISCONST(p)&&pt!==TYADDR){q=mkconst(t);consconv(t,q,p.vtype,p)}
    else q=opconv(p,t);
    if(t===TYCHAR)q.vleng=ICON(1);
    return q;
  }
  function opconv(p,t){var q=mkexpr(OPCONV,p,null);q.vtype=t;return q}
  function addrof(p){return mkexpr(OPADDR,p,null)}
  function cpexpr(p){
    if(p===null||p===undefined)return p;
    if(p.tag===TNAME)return p;
    var e=Object.assign({},p);
    switch(p.tag){
    case TCONST:e.cd=p.cd.slice();if(e.vtype===TYCHAR)e.vleng=cpexpr(p.vleng);break;
    case TERROR:break;
    case TEXPR:e.leftp=cpexpr(p.leftp);e.rightp=cpexpr(p.rightp);e.vleng=cpexpr(p.vleng);break;
    case TLIST:e.listp=p.listp.map(cpexpr);break;
    case TADDR:e.vleng=cpexpr(p.vleng);e.memoffset=cpexpr(p.memoffset);e.istemp=false;break;
    case TPRIM:e.argsp=cpexpr(p.argsp);e.fcharp=cpexpr(p.fcharp);e.lcharp=cpexpr(p.lcharp);break;
    case TTEMP:e.vleng=cpexpr(p.vleng);e.istemp=false;break;
    case TIMPLDO:break;
    default:badtag('cpexpr',p.tag);
    }
    return e;
  }
  function frexpr(p){ /* only a temporary given back matters here (frtemp): the rest is garbage */
    if(!p)return;
    switch(p.tag){
    case TADDR:if(!optimflag&&p.istemp){frtemp(p);return}frexpr(p.memoffset);break;
    case TEXPR:frexpr(p.leftp);if(p.rightp)frexpr(p.rightp);if(p.vleng)frexpr(p.vleng);break;
    case TLIST:p.listp.forEach(frexpr);break;
    case TPRIM:frexpr(p.argsp);frexpr(p.fcharp);frexpr(p.lcharp);break;
    }
  }
  function fixtype(p){
    if(!p)return p;
    switch(p.tag){
    case TCONST:case TTEMP:case TERROR:case TLIST:return p;
    case TADDR:p.memoffset=fixtype(p.memoffset);return p;
    case TEXPR:return fixexpr(p);
    case TPRIM:
      if(p.argsp&&p.namep.vclass!==CLVAR){
        if(p.namep.vtype===TYSUBR)err('function invocation of subroutine');
        return mkfunct(p);
      }
      return mklhs(p);
    }
    badtag('fixtype',p.tag);
  }
  function fixexpr(p){
    var lp,rp,q,opcode,ltype,rtype,ptype,mtype,lconst,rconst;
    if(ISERROR(p))return p;
    if(p.tag!==TEXPR)badtag('fixexpr',p.tag);
    opcode=p.opcode;
    lconst=ISCONST(p.leftp)?cpexpr(p.leftp):null;
    rconst=p.rightp&&ISCONST(p.rightp)?cpexpr(p.rightp):null;
    lp=p.leftp=fixtype(p.leftp);ltype=lp.vtype;
    if(opcode===OPASSIGN&&lp.tag!==TADDR&&lp.tag!==TTEMP)err('left side of assignment must be variable');
    if(p.rightp){rp=p.rightp=fixtype(p.rightp);rtype=rp.vtype}else{rp=null;rtype=0}
    if(ltype===TYERROR||rtype===TYERROR)return errnode();
    if(ISCONST(lp)&&(rp===null||ISCONST(rp))){q=mkexpr(opcode,lp,rp);if(ISCONST(q))return q}
    if((ptype=cktype(opcode,ltype,rtype))===TYERROR)return errnode();
    switch(opcode){
    case OPCONCAT:if(p.vleng===null||p.vleng===undefined)p.vleng=mkexpr(OPPLUS,cpexpr(lp.vleng),cpexpr(rp.vleng));break;
    case OPASSIGN:case OPPLUSEQ:case OPSTAREQ:
      if(ltype===rtype)break;
      if(!rconst&&ISREAL(ltype)&&ISREAL(rtype))break;
      if(ISCOMPLEX(ltype)||ISCOMPLEX(rtype))break;
      if(ONEOF(ltype,MSKADDR|MSKINT)&&ONEOF(rtype,MSKADDR|MSKINT)&&typesizeL[ltype]>=typesizeL[rtype])break;
      if(rconst){p.rightp=fixtype(mkconv(ptype,cpexpr(rconst)));frexpr(rp)}
      else p.rightp=fixtype(mkconv(ptype,rp));
      break;
    case OPSLASH:
      if(ISCOMPLEX(rtype)){p=call2(ptype,ptype===TYCOMPLEX?'c_div':'z_div',mkconv(ptype,lp),mkconv(ptype,rp));break}
      /* falls through */
    case OPPLUS:case OPMINUS:case OPSTAR:case OPMOD:
      if(ptype===TYDREAL&&((ltype===TYREAL&&!lconst)||(rtype===TYREAL&&!rconst)))break;
      if(ISCOMPLEX(ptype))break;
      if(ltype!==ptype){if(lconst){p.leftp=fixtype(mkconv(ptype,cpexpr(lconst)));frexpr(lp)}else p.leftp=fixtype(mkconv(ptype,lp))}
      if(rtype!==ptype){if(rconst){p.rightp=fixtype(mkconv(ptype,cpexpr(rconst)));frexpr(rp)}else p.rightp=fixtype(mkconv(ptype,rp))}
      break;
    case OPPOWER:return mkpower(p);
    case OPLT:case OPLE:case OPGT:case OPGE:case OPEQ:case OPNE:
      if(ltype===rtype)break;
      mtype=cktype(OPMINUS,ltype,rtype);
      if(mtype===TYDREAL&&((ltype===TYREAL&&!lconst)||(rtype===TYREAL&&!rconst)))break;
      if(ISCOMPLEX(mtype))break;
      if(ltype!==mtype){if(lconst){p.leftp=fixtype(mkconv(mtype,cpexpr(lconst)));frexpr(lp)}else p.leftp=fixtype(mkconv(mtype,lp))}
      if(rtype!==mtype){if(rconst){p.rightp=fixtype(mkconv(mtype,cpexpr(rconst)));frexpr(rp)}else p.rightp=fixtype(mkconv(mtype,rp))}
      break;
    case OPCONV:
      if(ISCOMPLEX(p.vtype)){ptype=cktype(OPCONV,p.vtype,ltype);if(p.rightp)ptype=cktype(OPCONV,ptype,rtype);break}
      ptype=cktype(OPCONV,p.vtype,ltype);
      if(lp.tag===TEXPR&&lp.opcode===OPCOMMA){lp.rightp=fixtype(mkconv(ptype,lp.rightp));p=lp}
      break;
    case OPADDR:if(lp.tag===TEXPR&&lp.opcode===OPADDR)fatal('addr of addr');break;
    case OPCOMMA:case OPQUEST:case OPCOLON:break;
    case OPPAREN:p.vleng=cpexpr(lp.vleng);break;
    case OPMIN:case OPMAX:ptype=p.vtype;break;
    }
    p.vtype=ptype;
    return p;
  }
  function fixargs(doput,p0){
    var nargs=0;
    if(p0)p0.listp.forEach(function(q,i){
      ++nargs;var t;
      if(q.tag===TCONST){if(q.vtype===TYSHORT)q=mkconv(tyint,q);p0.listp[i]=q}
      else if(q.tag===TPRIM&&!q.argsp&&q.namep.vclass===CLPROC)p0.listp[i]=mkaddr(q.namep);
      else if(q.tag===TPRIM&&!q.argsp&&q.namep.vdim)p0.listp[i]=mkscalar(q.namep);
      else if(q.tag===TPRIM&&!q.argsp&&q.namep.vdovar&&(t=memversion(q.namep)))p0.listp[i]=fixtype(t);
      else p0.listp[i]=fixtype(q);
    });
    return nargs;
  }
  function mkscalar(np){
    vardcl(np);
    var ap=mkaddr(np);
    if(!checksubs&&!sdbflag&&np.vstg===STGARG){
      var dp=np.vdim;
      ap.memoffset=mkexpr(OPSTAR,np.vtype===TYCHAR?cpexpr(np.vleng):ICON(typesizeL[np.vtype]),cpexpr(dp.baseoffset));
    }
    return ap;
  }
  function mkfunct(p){
    var ap,extp,np,q,k,nargs,cls;
    if(p.tag!==TPRIM)return errnode();
    np=p.namep;cls=np.vclass;
    if(cls===CLUNKNOWN){
      np.vclass=cls=CLPROC;
      if(np.vstg===STGUNKNOWN){
        if(np.vtype!==TYSUBR&&(k=intrfunct(np.varname))){np.vstg=STGINTR;np.intr=k;np.vprocclass=PINTRINSIC}
        else{extp=mkext(varunder(np.varname));extp.extstg=STGEXT;np.vstg=STGEXT;np.varno=extp.idx;np.vprocclass=PEXTERNAL}
      }else if(np.vstg===STGARG){np.vprocclass=PEXTERNAL}
    }
    if(cls!==CLPROC)fatal('invalid class code '+cls+' for function');
    if(p.fcharp||p.lcharp)err('no substring of function call');
    impldcl(np);
    nargs=fixargs(np.vprocclass!==PINTRINSIC,p.argsp);
    switch(np.vprocclass){
    case PEXTERNAL:
      ap=mkaddr(np);
      q=mkexpr(OPCALL,ap,p.argsp);
      if((q.vtype=np.vtype)===TYUNKNOWN)err('attempt to use untyped function');
      if(np.vleng)q.vleng=cpexpr(np.vleng);
      break;
    case PINTRINSIC:q=intrcall(np,p.argsp,nargs);break;
    case PSTFUNCT:q=stfcall(np,p.argsp);break;
    case PTHISPROC:
      var ep=null;for(var i=0;i<entries.length;i++)if(entries[i].enamep===np){ep=entries[i];break}
      if(!ep)fatal('mkfunct: impossible recursion');
      ap=builtin(np.vtype,varstr(ep.entryname.extname));
      q=mkexpr(OPCALL,ap,p.argsp);
      if((q.vtype=np.vtype)===TYUNKNOWN)err('attempt to use untyped function');
      if(np.vleng)q.vleng=cpexpr(np.vleng);
      break;
    default:fatal('mkfunct: impossible vprocclass');
    }
    return q;
  }
  function stfcall(np,actlist){
    var actuals=actlist?actlist.listp.slice():[],formals,rhs,q,type,tlist=[],nargs=0,i;
    if((type=np.vtype)===TYUNKNOWN)err('attempt to use untyped statement function');
    formals=np.vstfdesc.args;rhs=np.vstfdesc.rhs;
    for(i=0;i<actuals.length&&i<formals.length;i++){
      var tnp=formals[i],ap=fixtype(actuals[i]),rp={rplnp:tnp};
      if(tnp.vtype===ap.vtype&&tnp.vtype!==TYCHAR&&(ap.tag===TCONST||ap.tag===TADDR||ap.tag===TTEMP)){rp.rplvp=ap;rp.rplxp=null;rp.rpltag=ap.tag}
      else{
        rp.rplvp=mktemp(tnp.vtype,tnp.vleng);
        rp.rplxp=fixtype(mkexpr(OPASSIGN,cpexpr(rp.rplvp),ap));
        if((rp.rpltag=rp.rplxp.tag)===TERROR)err('disagreement of argument types in statement function call');
      }
      tlist.unshift(rp);nargs++;
    }
    if(actuals.length!==formals.length)err('statement function definition and argument list differ');
    rpllist=tlist.concat(rpllist);
    q=mkconv(type,fixtype(cpexpr(rhs)));
    while(--nargs>=0){
      if(rpllist[0].rplxp)q=mkexpr(OPCOMMA,rpllist[0].rplxp,q);
      frexpr(rpllist[0].rplvp);
      rpllist.shift();
    }
    return q;
  }
  function mkplace(np){
    var s,regn,i;
    for(i=0;i<rpllist.length;i++){
      var rp=rpllist[i];
      if(np===rp.rplnp){if(rp.rpltag===TNAME){np=rp.rplvp;break}return cpexpr(rp.rplvp)}
    }
    if(np.vdovar&&(regn=inregister(np))>=0){
      if(np.vtype===TYERROR)return errnode();
      return {tag:TADDR,vtype:TYIREG,vclass:0,vstg:STGREG,issaved:np.vsave,memno:regn,memoffset:ICON(0),vleng:null,istemp:false,isarray:false,ntempelt:0,varleng:0,varsize:0};
    }
    vardcl(np);
    return mkaddr(np);
  }
  function mklhs(p){
    var ep=null,s,np;
    if(p.tag!==TPRIM)return p;
    np=p.namep;s=mkplace(np);
    if(s.tag!==TADDR||s.vstg===STGREG)return s;
    if(p.fcharp||p.lcharp){
      if(np.vtype!==TYCHAR)err('substring of noncharacter '+np.varname);
      if(!p.lcharp)p.lcharp=cpexpr(s.vleng);
      if(p.fcharp){
        if(p.fcharp.tag===TPRIM&&p.lcharp.tag===TPRIM&&p.fcharp.namep===p.lcharp.namep&&!p.fcharp.argsp&&!p.lcharp.argsp)s.vleng=ICON(1);
        else{
          if(p.fcharp.tag===TEXPR||(p.fcharp.tag===TPRIM&&p.fcharp.argsp)){ep=fixtype(cpexpr(p.fcharp));p.fcharp=mktemp(ep.vtype,null)}
          s.vleng=mkexpr(OPMINUS,p.lcharp,mkexpr(OPMINUS,cpexpr(p.fcharp),ICON(1)));
        }
      }else s.vleng=p.lcharp;
    }
    s.memoffset=mkexpr(OPPLUS,s.memoffset,suboffset(p));
    p.argsp=null;
    s.vleng=fixtype(s.vleng);
    s.memoffset=fixtype(s.memoffset);
    if(ep)s.memoffset=mkexpr(OPCOMMA,mkexpr(OPASSIGN,cpexpr(p.fcharp),ep),s.memoffset);
    frexpr(p.fcharp);
    return s;
  }
  function deregister(np){if(nregvar>0&&regnamep[nregvar-1]===np)--nregvar}
  function memversion(np){
    if(!np.vdovar||inregister(np)<0)return null;
    np.vdovar=false;var s=mkplace(np);np.vdovar=true;return s;
  }
  function inregister(np){for(var i=0;i<nregvar;i++)if(regnamep[i]===np)return regnum[i];return -1}
  function enregister(np){
    if(inregister(np)>=0)return true;
    if(nregvar>=MAXREGVAR)return false;
    vardcl(np);
    if(ONEOF(np.vtype,MSKIREG)){regnamep[nregvar++]=np;if(nregvar>highregvar)highregvar=nregvar;return true}
    return false;
  }
  function suboffset(p){
    var n=0,size,offp,prod,sub=[],dimp,np=p.namep;
    offp=ICON(0);
    if(p.argsp)p.argsp.listp.forEach(function(e){
      var s=fixtype(cpexpr(e));
      if(!ISINT(s.vtype))err(np.varname+': non-integer subscript expression');
      sub[n++]=s;
    });
    dimp=np.vdim;
    if(n>0&&!dimp)err(np.varname+': subscripts on scalar variable');
    else if(dimp&&dimp.ndim!==n)err('wrong number of subscripts on '+np.varname);
    else if(n>0){
      prod=sub[--n];
      while(--n>=0)prod=mkexpr(OPPLUS,sub[n],mkexpr(OPSTAR,prod,cpexpr(dimp.dims[n].dimsize)));
      if(checksubs||np.vstg!==STGARG||sdbflag)prod=mkexpr(OPMINUS,prod,cpexpr(dimp.baseoffset));
      if(checksubs)prod=subcheck(np,prod);
      size=np.vtype===TYCHAR?cpexpr(np.vleng):ICON(typesizeL[np.vtype]);
      var o2=oftwo(size);
      if(!o2)prod=mkexpr(OPSTAR,prod,size);else prod=mkexpr(OPLSHIFT,prod,o2);
      offp=mkexpr(OPPLUS,offp,prod);
    }
    if(p.fcharp&&np.vtype===TYCHAR)offp=mkexpr(OPPLUS,offp,mkexpr(OPMINUS,cpexpr(p.fcharp),ICON(1)));
    return offp;
  }
  /* expr.c subcheck (-C): a subscript checked against the array's size, s_rnge called when it is out of range; the names it
     passes are the array's name and the procedure's, XL bytes of f77pass1's memory each (blank-padded names; for a main
     program without a name, the string "MAIN     " and the bytes after it in f77pass1's data) */
  function subcheck(np,p){
    var dimp=np.vdim,t,checkvar,checkcond,badcall;
    if(dimp.nelt===null)return p;
    if(ISICON(p)){
      if(p.ci<0)return badsub();
      if(ISICON(dimp.nelt)){if(p.ci<dimp.nelt.ci)return p;return badsub()}
    }
    if(p.tag===TADDR&&p.vstg===STGREG){checkvar=cpexpr(p);t=p}
    else{checkvar=mktemp(p.vtype,null);t=mkexpr(OPASSIGN,cpexpr(checkvar),p)}
    checkcond=mkexpr(OPLT,t,cpexpr(dimp.nelt));
    if(!ISICON(p))checkcond=mkexpr(OPAND,checkcond,mkexpr(OPLE,ICON(0),cpexpr(checkvar)));
    badcall=call4(p.vtype,'s_rnge',mkstrcon(VL,blankpad(np.varname,VL)),mkconv(TYLONG,cpexpr(checkvar)),mkstrcon(XL,procbytes()),ICON(lineno));
    badcall.opcode=OPCCALL;
    return mkexpr(OPQUEST,checkcond,mkexpr(OPCOLON,checkvar,badcall));
    function badsub(){err('subscript on variable '+np.varname+' out of range');return ICON(0)}
  }
  function blankpad(s,n){while(s.length<n)s+=' ';return s.slice(0,n)}
  function procbytes(){return procname==='MAIN'?'MAIN     \0\0\0ï\u0001\u0002\0':blankpad(procname,XL)}
  function newaddr(){return {tag:TADDR,vtype:0,vclass:0,vstg:0,vleng:null,memno:0,memoffset:null,istemp:false,isarray:false,issaved:false,ntempelt:0,varleng:0,varsize:0}}
  function mkaddr(p){
    var extp,t;
    switch(p.vstg){
    case STGUNKNOWN:
      if(p.vclass!==CLPROC)break;
      extp=mkext(varunder(p.varname));extp.extstg=STGEXT;p.vstg=STGEXT;p.varno=extp.idx;p.vprocclass=PEXTERNAL;
      /* falls through */
    case STGCOMMON:case STGEXT:case STGBSS:case STGINIT:case STGEQUIV:case STGARG:case STGLENG:case STGAUTO:
      t=newaddr();
      t.vclass=p.vclass===CLPROC&&p.vprocclass===PTHISPROC?CLVAR:p.vclass;
      t.vtype=p.vtype;t.vstg=p.vstg;t.memno=p.varno;t.issaved=p.vsave;if(p.vdim)t.isarray=true;
      t.memoffset=ICON(p.voffset);
      if(p.vleng){t.vleng=cpexpr(p.vleng);if(ISICON(t.vleng))t.varleng=t.vleng.ci}
      if(p.vstg===STGBSS)t.varsize=p.varsize;else if(p.vstg===STGEQUIV)t.varsize=eqvclass[t.memno].eqvtop;
      return t;
    case STGINTR:return intraddr(p);
    }
    fatal('mkaddr: bad storage '+p.vstg);
  }
  function mkarg(type,argno){var p=newaddr();p.vtype=type;p.vclass=CLVAR;p.vstg=type===TYLENG?STGLENG:STGARG;p.memno=argno;return p}
  function mkprim(v,args,substr){
    if(v.vclass===CLPARAM){
      if(args||substr)err('no qualifiers on parameter name '+v.varname);
      return cpexpr(v.vparamval);
    }
    var p={tag:TPRIM,vtype:v.vtype,namep:v,argsp:args,fcharp:null,lcharp:null};
    if(substr){
      p.fcharp=substr[0];if(p.fcharp&&!ISINT(p.fcharp.vtype))p.fcharp=mkconv(TYINT,p.fcharp);
      p.lcharp=substr[1];if(p.lcharp&&!ISINT(p.lcharp.vtype))p.lcharp=mkconv(TYINT,p.lcharp);
    }
    return p;
  }
  function vardcl(v){
    var nelt,t,p,neltp,eltsize;
    if(v.vdcldone)return;
    if(v.vclass===CLNAMELIST)return;
    if(v.vtype===TYUNKNOWN)impldcl(v);
    if(v.vclass===CLUNKNOWN)v.vclass=CLVAR;
    else if(v.vclass!==CLVAR&&v.vprocclass!==PTHISPROC)err('used both as variable and non-variable');
    if(v.vstg===STGUNKNOWN)v.vstg=implstg[letter(v.varname)];
    switch(v.vstg){
    case STGBSS:
      v.varno=++lastvarno;
      if(v.vclass!==CLVAR)break;
      nelt=1;t=v.vdim;
      if(t){neltp=t.nelt;if(neltp&&ISICON(neltp))nelt=neltp.ci;else err('improperly dimensioned array')}
      if(v.vtype===TYCHAR){
        v.vleng=fixtype(v.vleng);
        if(!v.vleng)eltsize=typesizeL[TYCHAR];
        else if(ISICON(v.vleng))eltsize=typesizeL[TYCHAR]*v.vleng.ci;
        else err('nonconstant string length on '+v.varname);
      }else eltsize=typesizeL[v.vtype];
      v.varsize=nelt*eltsize;
      break;
    case STGAUTO:
      if(v.vclass===CLPROC&&v.vprocclass===PTHISPROC)break;
      nelt=1;
      if((t=v.vdim)){if((neltp=t.nelt)&&ISCONST(neltp))nelt=neltp.ci;else err('adjustable automatic array')}
      p=autovar(nelt,v.vtype,v.vleng);
      v.varno=p.memno;v.voffset=p.memoffset.ci;
      break;
    }
    v.vdcldone=true;
  }
  function impldcl(p){
    if(p.vdcldone||(p.vclass===CLPROC&&p.vprocclass===PINTRINSIC))return;
    if(p.vtype===TYUNKNOWN){
      var k=letter(p.varname),type=impltype[k],leng=implleng[k];
      if(type===TYUNKNOWN)err('attempt to use undefined variable');
      settype(p,type,leng);
    }
  }
  function letter(s){return s.charCodeAt(0)-97}
  function ICONEQ(z,c){return ISICON(z)&&z.ci===c}
  function mkexpr(opcode,lp,rp){
    var e,e1,etype,ltype,rtype,ltag,rtag,q,q1,k;
    ltype=lp.vtype;ltag=lp.tag;
    if(rp&&opcode!==OPCALL&&opcode!==OPCCALL){rtype=rp.vtype;rtag=rp.tag}else{rtype=0;rtag=0}
    if(ltype===TYUNKNOWN&&ltag===TPRIM&&!lp.argsp)ltype=impltype[letter(lp.namep.varname)];
    if(rtype===TYUNKNOWN&&rtag===TPRIM&&!rp.argsp)rtype=impltype[letter(rp.namep.varname)];
    if(lp.tag===TEXPR&&lp.opcode===OPPAREN&&lp.leftp.tag===TCONST){lp=cpexpr(lp.leftp);ltag=TCONST;ltype=lp.vtype}
    if(rp&&rp.tag===TEXPR&&rp.opcode===OPPAREN&&rp.leftp.tag===TCONST){rp=cpexpr(rp.leftp);rtag=TCONST;rtype=rp.vtype}
    etype=cktype(opcode,ltype,rtype);
    if(etype===TYERROR)return errnode();
    if(ltag===TCONST&&(!rp||rtag===TCONST))return makenode();
    if(etype===TYUNKNOWN)return makenode();
    switch(opcode){
    case OPSTAR:
      if(ISCONST(lp)){e=lp;lp=rp;rp=e}
      if(ISICON(rp)){
        if(rp.ci===0){if(etype===TYUNKNOWN)break;rp=mkconv(etype,rp);return rp}
        if(lp.tag===TEXPR&&(lp.opcode===OPPLUS||lp.opcode===OPMINUS)&&ISCONST(lp.rightp)&&ISINT(lp.rightp.vtype)){
          q1=mkexpr(OPSTAR,lp.rightp,cpexpr(rp));
          q=mkexpr(OPSTAR,lp.leftp,rp);
          return mkexpr(lp.opcode,q,q1);
        }
        return mulop();
      }
      break;
    case OPSLASH:case OPMOD:
      if(ICONEQ(rp,0)){err('attempted division by zero')}
      if(opcode===OPMOD)break;
      return mulop();
    case OPPLUS:
      if(ISCONST(lp)){e=lp;lp=rp;rp=e}
      return addop();
    case OPMINUS:
      if(ICONEQ(lp,0))return mkexpr(OPNEG,rp,null);
      if(ISCONST(rp)){opcode=OPPLUS;consnegop(rp)}
      return addop();
    case OPNEG:if(ltag===TEXPR&&lp.opcode===OPNEG)return lp.leftp;break;
    case OPNOT:if(ltag===TEXPR&&lp.opcode===OPNOT)return lp.leftp;break;
    case OPCALL:case OPCCALL:
      etype=ltype;
      if(rp&&rp.listp.length===0)rp=null;
      break;
    case OPAND:case OPOR:
      if(ISCONST(lp)){e=lp;lp=rp;rp=e}
      if(ISCONST(rp)){
        if(rp.ci===0)return opcode===OPOR?lp:rp;
        return opcode===OPOR?rp:lp;
      }
      /* falls through */
    case OPLSHIFT:
      if(ISICON(rp)){
        if(rp.ci===0)return lp;
        if(lp.tag===TEXPR&&(lp.opcode===OPPLUS||lp.opcode===OPMINUS)&&ISICON(lp.rightp)){
          q1=mkexpr(OPLSHIFT,lp.rightp,cpexpr(rp));
          q=mkexpr(OPLSHIFT,lp.leftp,rp);
          return mkexpr(lp.opcode,q,q1);
        }
      }
      break;
    }
    return makenode();
    function makenode(){
      e={tag:TEXPR,vtype:etype,vleng:null,opcode:opcode,leftp:lp,rightp:rp||null};
      if(ltag===TCONST&&(!rp||rtag===TCONST))e=fold(e);
      return e;
    }
    function mulop(){
      if(ISICON(rp)){
        if(rp.ci===1)return lp;
        if(rp.ci===-1)return mkexpr(OPNEG,lp,null);
      }
      if(ISSTAROP(lp)&&ISICON(lp.rightp)){
        if(opcode===OPSTAR)e=mkexpr(OPSTAR,lp.rightp,rp);
        else if(ISICON(rp)&&(lp.rightp.ci%rp.ci)===0)e=mkexpr(OPSLASH,lp.rightp,rp);
        else return makenode();
        e1=lp.leftp;
        return mkexpr(OPSTAR,e1,e);
      }
      return makenode();
    }
    function addop(){
      if(ISICON(rp)){
        if(rp.ci===0)return lp;
        if(ISPLUSOP(lp)&&ISICON(lp.rightp)){
          e=mkexpr(OPPLUS,lp.rightp,rp);e1=lp.leftp;
          return mkexpr(OPPLUS,e1,e);
        }
      }
      return makenode();
    }
  }
  function cktype(op,lt,rt){
    if(lt===TYERROR||rt===TYERROR)return TYERROR;
    if(lt===TYUNKNOWN)return TYUNKNOWN;
    if(rt===TYUNKNOWN&&op!==OPNOT&&op!==OPBITNOT&&op!==OPNEG&&op!==OPCALL&&op!==OPCCALL&&op!==OPADDR&&op!==OPPAREN)return TYUNKNOWN;
    switch(op){
    case OPPLUS:case OPMINUS:case OPSTAR:case OPSLASH:case OPPOWER:case OPMOD:
      if(ISNUMERIC(lt)&&ISNUMERIC(rt))return maxtype(lt,rt);
      err('nonarithmetic operand of arithmetic operator');break;
    case OPNEG:if(ISNUMERIC(lt))return lt;err('nonarithmetic operand of negation');break;
    case OPNOT:if(lt===TYLOGICAL)return TYLOGICAL;err('NOT of nonlogical');break;
    case OPAND:case OPOR:case OPEQV:case OPNEQV:if(lt===TYLOGICAL&&rt===TYLOGICAL)return TYLOGICAL;err('nonlogical operand of logical operator');break;
    case OPLT:case OPGT:case OPLE:case OPGE:case OPEQ:case OPNE:
      if(lt===TYCHAR||rt===TYCHAR||lt===TYLOGICAL||rt===TYLOGICAL){
        if(lt!==rt)err('illegal comparison');
        if(lt===TYLOGICAL&&op!==OPEQ&&op!==OPNE)err('order comparison of complex data');
      }else if(ISCOMPLEX(lt)||ISCOMPLEX(rt)){if(op!==OPEQ&&op!==OPNE)err('order comparison of complex data')}
      else if(!ISNUMERIC(lt)||!ISNUMERIC(rt))err('comparison of nonarithmetic data');
      return TYLOGICAL;
    case OPCONCAT:if(lt===TYCHAR&&rt===TYCHAR)return TYCHAR;err('concatenation of nonchar data');break;
    case OPCALL:case OPCCALL:return lt;
    case OPADDR:return TYADDR;
    case OPCONV:
      if(ISCOMPLEX(lt)){if(ISNUMERIC(rt))return lt;err('impossible conversion')}
      if(rt===0)return 0;
      if(lt===TYCHAR&&ISINT(rt))return TYCHAR;
      /* falls through */
    case OPASSIGN:case OPPLUSEQ:case OPSTAREQ:
      if(ISINT(lt)&&rt===TYCHAR)return lt;
      if(lt===TYCHAR||rt===TYCHAR||lt===TYLOGICAL||rt===TYLOGICAL)if(op!==OPASSIGN||lt!==rt)err('impossible conversion');
      return lt;
    case OPMIN:case OPMAX:case OPBITOR:case OPBITAND:case OPBITXOR:case OPBITNOT:case OPLSHIFT:case OPRSHIFT:case OPPAREN:return lt;
    case OPCOMMA:case OPQUEST:case OPCOLON:return rt;
    }
    badop('cktype',op);
  }
  function fold(e){
    var p,lp,rp,etype,mtype,ltype,rtype,opcode,ll,lr,lcon,rcon;
    opcode=e.opcode;etype=e.vtype;lp=e.leftp;ltype=lp.vtype;rp=e.rightp;
    if(!rp)switch(opcode){
      case OPNOT:lp.ci=lp.ci?0:1;return lp;
      case OPBITNOT:lp.ci=~lp.ci;return lp;
      case OPNEG:consnegop(lp);return lp;
      case OPCONV:case OPADDR:case OPPAREN:return e;
      default:badop('fold',opcode);
    }
    rtype=rp.vtype;
    p=mkconst(etype);p.vleng=e.vleng;
    switch(opcode){
    case OPCOMMA:case OPQUEST:case OPCOLON:return e;
    case OPAND:p.ci=lp.ci&&rp.ci?1:0;break;
    case OPOR:p.ci=lp.ci||rp.ci?1:0;break;
    case OPEQV:p.ci=lp.ci===rp.ci?1:0;break;
    case OPNEQV:p.ci=lp.ci!==rp.ci?1:0;break;
    case OPBITAND:p.ci=lp.ci&rp.ci;break;
    case OPBITOR:p.ci=lp.ci|rp.ci;break;
    case OPBITXOR:p.ci=lp.ci^rp.ci;break;
    case OPLSHIFT:p.ci=lp.ci<<rp.ci;break;
    case OPRSHIFT:p.ci=lp.ci>>rp.ci;break;
    case OPCONCAT:
      ll=lp.vleng.ci;lr=rp.vleng.ci;
      p.ccp=lp.ccp.slice(0,ll)+rp.ccp.slice(0,lr);p.vleng=ICON(ll+lr);break;
    case OPPOWER:
      if(!ISINT(rtype))return e;
      conspower(p,lp,rp.ci);break;
    default:
      if(ltype===TYCHAR){lcon={ci:cmpstr(lp.ccp,rp.ccp,lp.vleng.ci,rp.vleng.ci),cd:[DZERO,DZERO]};rcon={ci:0,cd:[DZERO,DZERO]};mtype=tyint}
      else{mtype=maxtype(ltype,rtype);lcon={ci:0,cd:[DZERO,DZERO]};rcon={ci:0,cd:[DZERO,DZERO]};consconv(mtype,lcon,ltype,lp);consconv(mtype,rcon,rtype,rp)}
      consbinop(opcode,mtype,p,lcon,rcon);
    }
    return p;
  }
  function consconv(lt,lv,rt,rv){
    switch(lt){
    case TYCHAR:lv.ccp=String.fromCharCode(rv.ci&255);break;
    case TYSHORT:case TYLONG:
      if(rt===TYCHAR)lv.ci=rv.ccp.charCodeAt(0)<<24>>24;
      else if(ISINT(rt))lv.ci=rv.ci;
      else lv.ci=dtoint(rv.cd[0]);
      break;
    case TYCOMPLEX:case TYDCOMPLEX:
      switch(rt){
      case TYSHORT:case TYLONG:case TYREAL:case TYDREAL:lv.cd[1]=DZERO;break;
      case TYCOMPLEX:case TYDCOMPLEX:lv.cd[1]=rv.cd[1];break;
      }
      /* falls through */
    case TYREAL:case TYDREAL:
      lv.cd[0]=ISINT(rt)?dfromint(rv.ci):rv.cd[0];
      if(lt===TYREAL)lv.cd[0]=dtof(lv.cd[0]);
      break;
    case TYLOGICAL:lv.ci=rv.ci;break;
    }
  }
  function consnegop(p){
    switch(p.vtype){
    case TYSHORT:case TYLONG:p.ci=(-p.ci)|0;break;
    case TYCOMPLEX:case TYDCOMPLEX:p.cd[1]=dneg(p.cd[1]);
      /* falls through */
    case TYREAL:case TYDREAL:p.cd[0]=dneg(p.cd[0]);break;
    default:badtype('consnegop',p.vtype);
    }
  }
  function conspower(powp,ap,n){
    var type=ap.vtype,x={ci:0,cd:[DZERO,DZERO]};
    switch(type){
    case TYSHORT:case TYLONG:powp.ci=1;break;
    case TYCOMPLEX:case TYDCOMPLEX:powp.cd[1]=DZERO;
      /* falls through */
    case TYREAL:case TYDREAL:powp.cd[0]=dfromint(1);break;
    default:badtype('conspower',type);
    }
    if(n===0)return;
    if(n<0){
      if(ISINT(type)){
        if(ap.ci===0)err('zero raised to a negative power');
        else if(ap.ci===1)return;
        else if(ap.ci===-1){if(n<-2)n=n+2;n=-n;if(n%2===1)powp.ci=-1}
        else powp.ci=0;
        return;
      }
      n=-n;consbinop(OPSLASH,type,x,powp,ap);
    }else consbinop(OPSTAR,type,x,powp,ap);
    for(;;){
      if(n&1)consbinop(OPSTAR,type,powp,powp,x);
      if((n>>=1))consbinop(OPSTAR,type,x,x,x);else break;
    }
  }
  function consbinop(opcode,type,cp,ap,bp){
    var k,temp;
    switch(opcode){
    case OPPLUS:case OPMINUS:
      var f=opcode===OPPLUS?dadd:dsub;
      switch(type){
      case TYSHORT:case TYLONG:cp.ci=(opcode===OPPLUS?ap.ci+bp.ci:ap.ci-bp.ci)|0;break;
      case TYCOMPLEX:case TYDCOMPLEX:cp.cd[1]=f(ap.cd[1],bp.cd[1]);
        /* falls through */
      case TYREAL:case TYDREAL:cp.cd[0]=f(ap.cd[0],bp.cd[0]);break;
      }
      break;
    case OPSTAR:
      switch(type){
      case TYSHORT:case TYLONG:cp.ci=Math.imul(ap.ci,bp.ci);break;
      case TYREAL:case TYDREAL:cp.cd[0]=dmul(ap.cd[0],bp.cd[0]);break;
      case TYCOMPLEX:case TYDCOMPLEX:
        temp=dsub(dmul(ap.cd[0],bp.cd[0]),dmul(ap.cd[1],bp.cd[1]));
        cp.cd[1]=dadd(dmul(ap.cd[0],bp.cd[1]),dmul(ap.cd[1],bp.cd[0]));
        cp.cd[0]=temp;break;
      }
      break;
    case OPSLASH:
      switch(type){
      case TYSHORT:case TYLONG:if(bp.ci===0)fatal('integer divide by zero');cp.ci=(ap.ci/bp.ci)|0;break;
      case TYREAL:case TYDREAL:cp.cd[0]=ddiv(ap.cd[0],bp.cd[0]);break;
      case TYCOMPLEX:case TYDCOMPLEX:zdiv(cp,ap,bp);break;
      }
      break;
    case OPMOD:
      if(ISINT(type)){if(bp.ci===0)fatal('integer divide by zero');cp.ci=ap.ci%bp.ci;break}
      fatal('inline mod of noninteger');break;
    default:
      switch(type){
      case TYSHORT:case TYLONG:k=ap.ci<bp.ci?-1:ap.ci===bp.ci?0:1;break;
      case TYREAL:case TYDREAL:k=dcmp(ap.cd[0],bp.cd[0]);break;
      case TYCOMPLEX:case TYDCOMPLEX:k=dcmp(ap.cd[0],bp.cd[0])===0&&dcmp(ap.cd[1],bp.cd[1])===0?0:1;break;
      case TYLOGICAL:k=ap.ci===bp.ci?0:1;break;
      }
      switch(opcode){
      case OPEQ:cp.ci=k===0?1:0;break;case OPNE:cp.ci=k!==0?1:0;break;case OPGT:cp.ci=k===1?1:0;break;
      case OPLT:cp.ci=k===-1?1:0;break;case OPGE:cp.ci=k>=0?1:0;break;case OPLE:cp.ci=k<=0?1:0;break;
      default:badop('consbinop',opcode);
      }
    }
  }
  function conssgn(p){
    if(!ISCONST(p))fatal('sgn(nonconstant)');
    switch(p.vtype){
    case TYSHORT:case TYLONG:return p.ci>0?1:p.ci<0?-1:0;
    case TYREAL:case TYDREAL:return dsgn(p.cd[0]);
    case TYCOMPLEX:case TYDCOMPLEX:return dsgn(p.cd[0])!==0||dsgn(p.cd[1])!==0?1:0;
    }
    badtype('conssgn',p.vtype);
  }
  var powint=['pow_ii','pow_ri','pow_di','pow_ci','pow_zi'];
  function mkpower(p){
    var q,lp,rp,ltype,rtype,mtype,args,ap;
    lp=p.leftp;rp=p.rightp;ltype=lp.vtype;rtype=rp.vtype;
    if(ISICON(rp)){
      if(rp.ci===0){if(ISINT(ltype))return ICON(1);return mkconv(ltype,ICON(1))}
      if(rp.ci<0){
        if(ISINT(ltype))err('integer**negative');
        rp.ci=-rp.ci;
        p.leftp=lp=fixexpr(mkexpr(OPSLASH,ICON(1),lp));
      }
      if(rp.ci===1)return lp;
      if(ONEOF(ltype,MSKINT|MSKREAL)){p.vtype=ltype;return p}
    }
    if(ISINT(rtype)){
      if(ltype===TYSHORT&&rtype===TYSHORT&&(!ISCONST(lp)||tyint===TYSHORT))q=call2(TYSHORT,'pow_hh',lp,rp);
      else{
        if(ltype===TYSHORT){ltype=TYLONG;lp=mkconv(TYLONG,lp)}
        q=call2(ltype,powint[ltype-TYLONG],lp,mkconv(TYLONG,rp));
      }
    }else if(ISREAL((mtype=maxtype(ltype,rtype)))){
      args=mklist([mkconv(TYDREAL,lp),mkconv(TYDREAL,rp)]);
      fixargs(true,args);
      ap=builtin(TYDREAL,'pow');ap.vstg=STGINTR;
      q=fixexpr(mkexpr(OPCCALL,ap,args));
      q.vtype=mtype;
    }else{
      q=call2(TYDCOMPLEX,'pow_zz',mkconv(TYDCOMPLEX,lp),mkconv(TYDCOMPLEX,rp));
      if(mtype===TYCOMPLEX)q=mkconv(TYCOMPLEX,q);
    }
    return q;
  }
  function zdiv(c,a,b){
    var ratio,den,abr,abi,one=dfromint(1);
    abr=b.cd[0];if(dsgn(abr)<0)abr=dneg(abr);
    abi=b.cd[1];if(dsgn(abi)<0)abi=dneg(abi);
    if(dcmp(abr,abi)<=0){
      if(dsgn(abi)===0)fatal('complex division by zero');
      ratio=ddiv(b.cd[0],b.cd[1]);den=dmul(b.cd[1],dadd(one,dmul(ratio,ratio)));
      var r0=ddiv(dadd(dmul(a.cd[0],ratio),a.cd[1]),den),r1=ddiv(dsub(dmul(a.cd[1],ratio),a.cd[0]),den);c.cd[0]=r0;c.cd[1]=r1;
    }else{
      ratio=ddiv(b.cd[1],b.cd[0]);den=dmul(b.cd[0],dadd(one,dmul(ratio,ratio)));
      var s0=ddiv(dadd(a.cd[0],dmul(a.cd[1],ratio)),den),s1=ddiv(dsub(a.cd[1],dmul(a.cd[0],ratio)),den);c.cd[0]=s0;c.cd[1]=s1;
    }
  }
  function oftwo(e){
    if(!ISCONST(e))return null;
    var res={2:1,4:2,8:3,16:4,32:5,64:6,128:7,256:8}[e.ci];
    return res?ICON(res):null;
  }

  /* ---------------- intr.c ---------------- */
  var intrtab={};
  [['int',INTRCONV,TYLONG],['real',INTRCONV,TYREAL],['dble',INTRCONV,TYDREAL],['dreal',INTRCONV,TYDREAL],['cmplx',INTRCONV,TYCOMPLEX],
   ['dcmplx',INTRCONV,TYDCOMPLEX],['ifix',INTRCONV,TYLONG],['idint',INTRCONV,TYLONG],['float',INTRCONV,TYREAL],['dfloat',INTRCONV,TYDREAL],
   ['sngl',INTRCONV,TYREAL],['ichar',INTRCONV,TYLONG],['char',INTRCONV,TYCHAR],['max',INTRMAX,TYUNKNOWN],['max0',INTRMAX,TYLONG],
   ['amax0',INTRMAX,TYREAL],['max1',INTRMAX,TYLONG],['amax1',INTRMAX,TYREAL],['dmax1',INTRMAX,TYDREAL],['and',INTRBOOL,TYUNKNOWN,OPBITAND],
   ['or',INTRBOOL,TYUNKNOWN,OPBITOR],['xor',INTRBOOL,TYUNKNOWN,OPBITXOR],['not',INTRBOOL,TYUNKNOWN,OPBITNOT],['lshift',INTRBOOL,TYUNKNOWN,OPLSHIFT],
   ['rshift',INTRBOOL,TYUNKNOWN,OPRSHIFT],['min',INTRMIN,TYUNKNOWN],['min0',INTRMIN,TYLONG],['amin0',INTRMIN,TYREAL],['min1',INTRMIN,TYLONG],
   ['amin1',INTRMIN,TYREAL],['dmin1',INTRMIN,TYDREAL],['aint',INTRGEN,2,0],['dint',INTRSPEC,TYDREAL,1],['anint',INTRGEN,2,2],
   ['dnint',INTRSPEC,TYDREAL,3],['nint',INTRGEN,4,4],['idnint',INTRGEN,2,6],['abs',INTRGEN,6,8],['iabs',INTRGEN,2,9],['dabs',INTRSPEC,TYDREAL,11],
   ['cabs',INTRSPEC,TYREAL,12],['zabs',INTRSPEC,TYDREAL,13],['cdabs',INTRSPEC,TYDREAL,13],['mod',INTRGEN,4,14],['amod',INTRSPEC,TYREAL,16],
   ['dmod',INTRSPEC,TYDREAL,17],['sign',INTRGEN,4,18],['isign',INTRGEN,2,19],['dsign',INTRSPEC,TYDREAL,21],['dim',INTRGEN,4,22],
   ['idim',INTRGEN,2,23],['ddim',INTRSPEC,TYDREAL,25],['dprod',INTRSPEC,TYDREAL,26],['len',INTRSPEC,TYLONG,27],['index',INTRSPEC,TYLONG,29],
   ['imag',INTRGEN,2,31],['aimag',INTRSPEC,TYREAL,31],['dimag',INTRSPEC,TYDREAL,32],['conjg',INTRGEN,2,33],['dconjg',INTRSPEC,TYDCOMPLEX,34],
   ['sqrt',INTRGEN,4,35],['dsqrt',INTRSPEC,TYDREAL,36],['csqrt',INTRSPEC,TYCOMPLEX,37],['zsqrt',INTRSPEC,TYDCOMPLEX,38],['cdsqrt',INTRSPEC,TYDCOMPLEX,38],
   ['exp',INTRGEN,4,39],['dexp',INTRSPEC,TYDREAL,40],['cexp',INTRSPEC,TYCOMPLEX,41],['zexp',INTRSPEC,TYDCOMPLEX,42],['cdexp',INTRSPEC,TYDCOMPLEX,42],
   ['log',INTRGEN,4,43],['alog',INTRSPEC,TYREAL,43],['dlog',INTRSPEC,TYDREAL,44],['clog',INTRSPEC,TYCOMPLEX,45],['zlog',INTRSPEC,TYDCOMPLEX,46],
   ['cdlog',INTRSPEC,TYDCOMPLEX,46],['log10',INTRGEN,2,47],['alog10',INTRSPEC,TYREAL,47],['dlog10',INTRSPEC,TYDREAL,48],['sin',INTRGEN,4,49],
   ['dsin',INTRSPEC,TYDREAL,50],['csin',INTRSPEC,TYCOMPLEX,51],['zsin',INTRSPEC,TYDCOMPLEX,52],['cdsin',INTRSPEC,TYDCOMPLEX,52],['cos',INTRGEN,4,53],
   ['dcos',INTRSPEC,TYDREAL,54],['ccos',INTRSPEC,TYCOMPLEX,55],['zcos',INTRSPEC,TYDCOMPLEX,56],['cdcos',INTRSPEC,TYDCOMPLEX,56],['tan',INTRGEN,2,57],
   ['dtan',INTRSPEC,TYDREAL,58],['asin',INTRGEN,2,59],['dasin',INTRSPEC,TYDREAL,60],['acos',INTRGEN,2,61],['dacos',INTRSPEC,TYDREAL,62],
   ['atan',INTRGEN,2,63],['datan',INTRSPEC,TYDREAL,64],['atan2',INTRGEN,2,65],['datan2',INTRSPEC,TYDREAL,66],['sinh',INTRGEN,2,67],
   ['dsinh',INTRSPEC,TYDREAL,68],['cosh',INTRGEN,2,69],['dcosh',INTRSPEC,TYDREAL,70],['tanh',INTRGEN,2,71],['dtanh',INTRSPEC,TYDREAL,72],
   ['lge',INTRSPEC,TYLOGICAL,73],['lgt',INTRSPEC,TYLOGICAL,75],['lle',INTRSPEC,TYLOGICAL,77],['llt',INTRSPEC,TYLOGICAL,79]
  ].forEach(function(x){intrtab[x[0]]={f1:x[1],f2:x[2],f3:x[3]||0}});
  var spectab=[
   [TYREAL,TYREAL,1,'r_int'],[TYDREAL,TYDREAL,1,'d_int'],[TYREAL,TYREAL,1,'r_nint'],[TYDREAL,TYDREAL,1,'d_nint'],[TYREAL,TYSHORT,1,'h_nint'],
   [TYREAL,TYLONG,1,'i_nint'],[TYDREAL,TYSHORT,1,'h_dnnt'],[TYDREAL,TYLONG,1,'i_dnnt'],[TYREAL,TYREAL,1,'r_abs'],[TYSHORT,TYSHORT,1,'h_abs'],
   [TYLONG,TYLONG,1,'i_abs'],[TYDREAL,TYDREAL,1,'d_abs'],[TYCOMPLEX,TYREAL,1,'c_abs'],[TYDCOMPLEX,TYDREAL,1,'z_abs'],[TYSHORT,TYSHORT,2,'h_mod'],
   [TYLONG,TYLONG,2,'i_mod'],[TYREAL,TYREAL,2,'r_mod'],[TYDREAL,TYDREAL,2,'d_mod'],[TYREAL,TYREAL,2,'r_sign'],[TYSHORT,TYSHORT,2,'h_sign'],
   [TYLONG,TYLONG,2,'i_sign'],[TYDREAL,TYDREAL,2,'d_sign'],[TYREAL,TYREAL,2,'r_dim'],[TYSHORT,TYSHORT,2,'h_dim'],[TYLONG,TYLONG,2,'i_dim'],
   [TYDREAL,TYDREAL,2,'d_dim'],[TYREAL,TYDREAL,2,'d_prod'],[TYCHAR,TYSHORT,1,'h_len'],[TYCHAR,TYLONG,1,'i_len'],[TYCHAR,TYSHORT,2,'h_indx'],
   [TYCHAR,TYLONG,2,'i_indx'],[TYCOMPLEX,TYREAL,1,'r_imag'],[TYDCOMPLEX,TYDREAL,1,'d_imag'],[TYCOMPLEX,TYCOMPLEX,1,'r_cnjg'],
   [TYDCOMPLEX,TYDCOMPLEX,1,'d_cnjg'],[TYREAL,TYREAL,1,'r_sqrt',1],[TYDREAL,TYDREAL,1,'d_sqrt',1],[TYCOMPLEX,TYCOMPLEX,1,'c_sqrt'],
   [TYDCOMPLEX,TYDCOMPLEX,1,'z_sqrt'],[TYREAL,TYREAL,1,'r_exp',2],[TYDREAL,TYDREAL,1,'d_exp',2],[TYCOMPLEX,TYCOMPLEX,1,'c_exp'],
   [TYDCOMPLEX,TYDCOMPLEX,1,'z_exp'],[TYREAL,TYREAL,1,'r_log',3],[TYDREAL,TYDREAL,1,'d_log',3],[TYCOMPLEX,TYCOMPLEX,1,'c_log'],
   [TYDCOMPLEX,TYDCOMPLEX,1,'z_log'],[TYREAL,TYREAL,1,'r_lg10',14],[TYDREAL,TYDREAL,1,'d_lg10',14],[TYREAL,TYREAL,1,'r_sin',4],
   [TYDREAL,TYDREAL,1,'d_sin',4],[TYCOMPLEX,TYCOMPLEX,1,'c_sin'],[TYDCOMPLEX,TYDCOMPLEX,1,'z_sin'],[TYREAL,TYREAL,1,'r_cos',5],
   [TYDREAL,TYDREAL,1,'d_cos',5],[TYCOMPLEX,TYCOMPLEX,1,'c_cos'],[TYDCOMPLEX,TYDCOMPLEX,1,'z_cos'],[TYREAL,TYREAL,1,'r_tan',6],
   [TYDREAL,TYDREAL,1,'d_tan',6],[TYREAL,TYREAL,1,'r_asin',7],[TYDREAL,TYDREAL,1,'d_asin',7],[TYREAL,TYREAL,1,'r_acos',8],
   [TYDREAL,TYDREAL,1,'d_acos',8],[TYREAL,TYREAL,1,'r_atan',9],[TYDREAL,TYDREAL,1,'d_atan',9],[TYREAL,TYREAL,2,'r_atn2',10],
   [TYDREAL,TYDREAL,2,'d_atn2',10],[TYREAL,TYREAL,1,'r_sinh',11],[TYDREAL,TYDREAL,1,'d_sinh',11],[TYREAL,TYREAL,1,'r_cosh',12],
   [TYDREAL,TYDREAL,1,'d_cosh',12],[TYREAL,TYREAL,1,'r_tanh',13],[TYDREAL,TYDREAL,1,'d_tanh',13],[TYCHAR,TYLOGICAL,2,'hl_ge'],
   [TYCHAR,TYLOGICAL,2,'l_ge'],[TYCHAR,TYLOGICAL,2,'hl_gt'],[TYCHAR,TYLOGICAL,2,'l_gt'],[TYCHAR,TYLOGICAL,2,'hl_le'],[TYCHAR,TYLOGICAL,2,'l_le'],
   [TYCHAR,TYLOGICAL,2,'hl_lt'],[TYCHAR,TYLOGICAL,2,'l_lt'],[TYDREAL,TYDREAL,2,'d_dprod']
  ].map(function(x){return {atype:x[0],rtype:x[1],nargs:x[2],spxname:x[3],othername:x[4]||0}});
  spectab.push({atype:-1});
  var callbyvalue=['sqrt','exp','log','sin','cos','tan','asin','acos','atan','atan2','sinh','cosh','tanh','log10'];
  function intrfunct(s){return has(intrtab,s)?intrtab[s]:0}
  function intrcall(np,argsp,nargs){
    var i,rettype,ap,sp,q,mtype=0,op,d=np.intr,f1=d.f1,f2=d.f2,f3=d.f3;
    if(nargs===0)err('bad number of arguments to intrinsic '+np.varname);
    argsp.listp.forEach(function(ep,k){if(ISCONST(ep)&&ep.vtype===TYSHORT)argsp.listp[k]=mkconv(tyint,ep);mtype=maxtype(mtype,ep.vtype)});
    switch(f1){
    case INTRBOOL:
      op=f3;
      if(!ONEOF(mtype,MSKINT|MSKLOGICAL))err('bad argument type to intrinsic '+np.varname);
      if(op===OPBITNOT){if(nargs!==1)err('bad number of arguments');q=mkexpr(OPBITNOT,argsp.listp[0],null)}
      else{if(nargs!==2)err('bad number of arguments');q=mkexpr(op,argsp.listp[0],argsp.listp[1])}
      return q;
    case INTRCONV:
      rettype=f2;
      if(ISCOMPLEX(rettype)&&nargs===2){
        var qr=argsp.listp[0],qi=argsp.listp[1];
        if(dblflag)rettype=TYDCOMPLEX;
        if(ISCONST(qr)&&ISCONST(qi))q=mkcxcon(qr,qi);
        else q=mkexpr(OPCONV,intrconv(rettype-2,qr),intrconv(rettype-2,qi));
      }else if(nargs===1){
        if(rettype===TYLONG)rettype=tyint;
        else if(dblflag){if(rettype===TYREAL)rettype=TYDREAL;else if(rettype===TYCOMPLEX)rettype=TYDCOMPLEX}
        q=intrconv(rettype,argsp.listp[0]);
      }else err('bad number of arguments to intrinsic '+np.varname);
      q.vtype=rettype;
      return q;
    case INTRGEN:
      sp=f3;
      for(i=0;i<f2;++i){if(spectab[sp].atype===mtype)return specfunct();++sp}
      err('bad argument type to intrinsic '+np.varname);break;
    case INTRSPEC:
      sp=f3;
      if(dblflag&&((spectab[sp].atype===TYCOMPLEX&&spectab[sp+1].atype===TYDCOMPLEX)||(spectab[sp].atype===TYREAL&&spectab[sp+1].atype===TYDREAL)))sp++;
      return specfunct();
    case INTRMIN:case INTRMAX:
      if(nargs<2)err('bad number of arguments to intrinsic '+np.varname);
      if(!ONEOF(mtype,MSKINT|MSKREAL))err('bad argument type to intrinsic '+np.varname);
      argsp.vtype=mtype;
      q=mkexpr(f1===INTRMIN?OPMIN:OPMAX,argsp,null);
      q.vtype=mtype;
      rettype=f2;
      if(rettype===TYLONG)rettype=tyint;else if(rettype===TYUNKNOWN)rettype=mtype;else if(dblflag&&rettype===TYREAL)rettype=TYDREAL;
      return intrconv(rettype,q);
    }
    fatal('intrcall: bad intrgroup');
    function specfunct(){
      var s=spectab[sp];
      if(tyint===TYLONG&&ONEOF(s.rtype,M(TYSHORT)|M(TYLOGICAL))&&spectab[sp+1].atype===s.atype){++sp;s=spectab[sp]}
      if(nargs!==s.nargs)err('bad number of arguments to intrinsic '+np.varname);
      if(mtype!==s.atype&&(!dblflag||f3!==26||mtype!==TYDREAL))err('bad argument type to intrinsic '+np.varname);
      fixargs(true,argsp);
      if((q=inline(sp,mtype,argsp.listp)))return q;
      if(s.othername){
        ap=builtin(TYDREAL,callbyvalue[s.othername-1]);ap.vstg=STGINTR;
        q=fixexpr(mkexpr(OPCCALL,ap,argsp));
        if(s.rtype!==TYDREAL)q=mkconv(s.rtype,q);
        return q;
      }
      ap=builtin(s.rtype,s.spxname);ap.vstg=STGINTR;
      return fixexpr(mkexpr(OPCALL,ap,argsp));
    }
  }
  function intraddr(np){
    var q,sp,d=np.intr,f3=d.f3;
    if(np.vclass!==CLPROC||np.vprocclass!==PINTRINSIC)fatal('intraddr: '+np.varname+' is not intrinsic');
    switch(d.f1){
    case INTRGEN:if(f3===31||f3===43||f3===47)err('cannot pass '+np.varname+' as actual');
      /* falls through */
    case INTRSPEC:
      sp=f3;
      if(tyint===TYLONG&&spectab[sp].rtype===TYSHORT)++sp;
      q=builtin(spectab[sp].rtype,spectab[sp].spxname);q.vstg=STGINTR;
      return q;
    }
    err('cannot pass '+np.varname+' as actual');
  }
  function inline(fno,type,args){
    var q,t,t1;
    switch(fno){
    case 8:case 9:case 10:case 11:
      if(addressable((q=args[0]))){t=q;q=null}else t=mktemp(type,null);
      t1=mkexpr(OPQUEST,mkexpr(OPLE,intrconv(type,ICON(0)),cpexpr(t)),mkexpr(OPCOLON,cpexpr(t),mkexpr(OPNEG,cpexpr(t),null)));
      if(q)t1=mkexpr(OPCOMMA,mkexpr(OPASSIGN,cpexpr(t),q),t1);
      return t1;
    case 26:return mkexpr(OPSTAR,intrconv(TYDREAL,args[0]),args[1]);
    case 27:case 28:return cpexpr(args[0].vleng);
    case 14:case 15:return mkexpr(OPMOD,args[0],args[1]);
    }
    return null;
  }

  /* ---------------- proc.c ---------------- */
  function newproc(){if(parstate!==OUTSIDE){endproc()}parstate=INSIDE;procclass=CLMAIN}
  function endproc(){
    if(parstate<INDATA)enddcl();
    if(ctlstack.length)err('DO loop or BLOCK IF not closed');
    labeltab.forEach(function(lp){if(lp.stateno!==0&&!lp.labdefined)err('missing statement number '+lp.stateno)});
    if(optimflag)optimize();
    outiodata();
    epicode();
    procode();
    donmlist();
    dobss();
    putbracket();
    fixlwm();
    procinit();
  }
  function enddcl(){
    parstate=INEXEC;
    docommon();
    doequiv();
    docomleng();
    entries.forEach(function(ep){doentry(ep)});
  }
  function startproc(prgname,cls){
    var progname=null,p={entryname:null,arglist:[],entrylabel:0,typelabel:0,enamep:null};
    if(prgname){procname=prgname.varname;varstr(procname)} /* the name f77pass1 prints: "   MAIN name:" */
    if(prgname)progname=newentry(prgname);
    if(cls===CLMAIN)puthead('MAIN_',CLMAIN);else puthead(null,CLBLOCK);
    if(cls===CLMAIN)newentry(mkname('MAIN'));
    p.entryname=progname;
    p.entrylabel=newlabel();
    entries=[p];
    procclass=cls;
    retlabel=newlabel();
    if(sdbflag)entrystab(p,cls);
  }
  function newentry(v){
    var p=mkext(varunder(v.varname));
    if(p.extinit||!ONEOF(p.extstg,M(STGUNKNOWN)|M(STGEXT)))err('external name already used');
    v.vstg=STGAUTO;v.vprocclass=PTHISPROC;v.vclass=CLPROC;
    p.extstg=STGEXT;p.extinit=true;
    return p;
  }
  function entrypt(cls,type,length,entname,args){
    var entry,q,p;
    if(entname.vclass===CLPARAM)err('entry name used in parameter statement');
    if((type===TYSUBR||(cls===CLENTRY&&proctype===TYSUBR))&&entname.vtype!==TYUNKNOWN&&entname.vtype!==TYSUBR)err('subroutine entry previously declared');
    if((entname.vstg!==STGEXT&&entname.vstg!==STGUNKNOWN)||entname.vdim)err('subroutine or function entry previously declared');
    if((cls===CLPROC||cls===CLENTRY)&&type!==TYSUBR)entname.vsave=true;
    varstr(entname.varname); /* the name it prints */
    entry=newentry(entname);
    if(cls!==CLENTRY)puthead(varstr(procname=entry.extname),cls);
    q=mkname(nounder(entry.extname));
    if((type=lengtype(type,length))!==TYCHAR)length=0;
    if(cls===CLPROC){
      procclass=CLPROC;proctype=type;procleng=length;
      retlabel=newlabel();
      if(type===TYSUBR)ret0label=newlabel();
    }
    p={entryname:entry,arglist:args||[],entrylabel:newlabel(),typelabel:0,enamep:q};
    entries.push(p);
    if(cls===CLENTRY){cls=CLPROC;if(proctype===TYSUBR)type=TYSUBR}
    q.vclass=cls;q.vprocclass=PTHISPROC;
    settype(q,type,length);
    if(parstate>=INDATA)doentry(p);
    if(sdbflag)entrystab(p,cls);
  }
  function epicode(){
    if(procclass===CLPROC){
      if(proctype===TYSUBR){
        putlabel(ret0label);
        if(substars)putforce(TYINT,ICON(0));
        putlabel(retlabel);
        goret(TYSUBR);
      }else{
        putlabel(retlabel);
        if(multitype){
          typeaddr=autovar(1,TYADDR,null);
          putbranch(cpexpr(typeaddr));
          for(var i=0;i<NTYPES;++i)if(rtvlabel[i]!==0){putlabel(rtvlabel[i]);retval(i)}
        }else retval(proctype);
      }
    }else if(procclass!==CLBLOCK){putlabel(retlabel);goret(TYSUBR)}
  }
  function retval(t){
    var p;
    switch(t){
    case TYCHAR:case TYCOMPLEX:case TYDCOMPLEX:break;
    case TYLOGICAL:t=tylogical;
      /* falls through */
    case TYADDR:case TYSHORT:case TYLONG:case TYREAL:case TYDREAL:
      p=cpexpr(retslot);p.vtype=t;putforce(t,p);break;
    case TYERROR:return;
    default:badtype('retval',t);
    }
    goret(t);
  }
  function procode(){
    var argvec=null;
    if(lastargslot>0&&nentry>1)argvec=autovar(1+lastargslot/SZADDR,TYADDR,null);
    entries.forEach(function(p){prolog(p,argvec)});
    putrbrack(procno);
  }
  function doentry(ep){
    var type,np,q;
    ++nentry;
    if(procclass===CLMAIN){xlabel(ep.entrylabel);return}
    else if(procclass===CLBLOCK)return;
    impldcl(np=mkname(nounder(ep.entryname.extname)));
    type=np.vtype;
    if(proctype===TYUNKNOWN)if((proctype=type)===TYCHAR)procleng=np.vleng?np.vleng.ci:-1;
    if(proctype===TYCHAR){
      if(type!==TYCHAR)err('noncharacter entry of character function');
      else if((np.vleng?np.vleng.ci:-1)!==procleng)err('mismatched character entry lengths');
    }else if(type===TYCHAR)err('character entry of noncharacter function');
    else if(type!==proctype)multitype=true;
    if(rtvlabel[type]===0)rtvlabel[type]=newlabel();
    ep.typelabel=rtvlabel[type];
    if(type===TYCHAR){
      if(chslot<0){chslot=nextarg(TYADDR);chlgslot=nextarg(TYLENG)}
      np.vstg=STGARG;np.varno=chslot;
      if(procleng<0)np.vleng=mkarg(TYLENG,chlgslot);
    }else if(ISCOMPLEX(type)){
      np.vstg=STGARG;
      if(cxslot<0)cxslot=nextarg(TYADDR);
      np.varno=cxslot;
    }else if(type!==TYSUBR){
      if(retslot===null)retslot=autovar(1,TYDREAL,null);
      np.vstg=STGAUTO;np.voffset=retslot.memoffset.ci;
    }
    ep.arglist.forEach(function(q){if(!q.vdcldone)q.varno=nextarg(TYADDR)});
    ep.arglist.forEach(function(q){
      if(q.vdcldone)return;
      if(q.vclass===CLPROC&&q.vtype===TYUNKNOWN)return;
      impldcl(q);
      if(q.vtype===TYCHAR){
        if(q.vleng===null)q.vleng=mkarg(TYLENG,nextarg(TYLENG));
        else if(nentry===1)nextarg(TYLENG);
      }else if(q.vclass===CLPROC&&nentry===1)nextarg(TYLENG);
    });
    xlabel(ep.entrylabel);
  }
  function nextarg(type){var k=lastargslot;lastargslot+=typesizeL[type];return k}
  function dobss(){
    var varsizes=[];
    pruse(asmf,USEBSS);
    hashorder().forEach(function(q){
      var qstg=q.vstg,qclass=q.vclass;
      if((qclass===CLUNKNOWN&&qstg!==STGARG)||(qclass===CLVAR&&qstg===STGUNKNOWN))varstr(q.varname); /* the warning "local variable never used" */
      else if(qclass===CLPROC&&q.vprocclass===PEXTERNAL&&qstg!==STGARG)mkext(varunder(q.varname)).extstg=STGEXT;
      if(qclass===CLVAR&&qstg===STGBSS){
        if(SMALLVAR(q.varsize)){enlist(varsizes,q.varsize,q,null);q.inlcomm=false}
        else if(!q.init){preven(ALIDOUBLE);prlocvar('v.'+q.varno,q.varsize);q.inlcomm=true}
        else prlocdata('v.'+q.varno,q.varsize,q.vtype,q.initdata,q);
      }
    });
    for(var i=0;i<nequiv;++i){
      var e=eqvclass[i],leng=e.eqvtop;
      if(leng!==0){
        if(SMALLVAR(leng))enlist(varsizes,leng,null,e);
        else if(!e.init){preven(ALIDOUBLE);prlocvar('q.'+(i+eqvstart),leng);e.inlcomm=true}
        else prlocdata('q.'+(i+eqvstart),leng,TYDREAL,e.initdata,e);
      }
    }
    outlocvars(varsizes);
    if(sdbflag){
      entries.forEach(function(ep){ep.arglist.forEach(function(q){if(q&&q.vstg===STGARG){q.vdcldone=true;namestab(q)}})});
      hashorder().forEach(function(q){
        if(q.vtype===TYUNKNOWN||q.vtype===TYERROR)return;
        q.vdcldone=true;
        if(ONEOF(q.vclass,M(CLVAR)|M(CLPARAM)|M(CLPROC))&&!ONEOF(q.vstg,M(STGCOMMON)|M(STGARG)))namestab(q);
      });
    }
  }
  function enlist(vs,size,np,ep){ /* the lists of small variables by size, from the first one's size up; each newest first */
    var sp=0;
    if(!vs.length)vs.push({size:size,vars:[]});
    else while(vs[sp].size!==size){if(sp+1<vs.length&&vs[sp+1].size<=size)sp++;else{vs.splice(sp+1,0,{size:size,vars:[]});sp++}}
    vs[sp].vars.unshift({np:np,ep:ep});
  }
  function outlocvars(varsizes){
    var first=[],alt=false,setbuff;
    if(!varsizes.length)return;
    var v0=varsizes[0].vars[0];
    if(v0.np)setbuff='\t.set\tv.'+bsslabel+',v.'+v0.np.varno;
    else setbuff='\t.set\tv.'+bsslabel+',q.'+(eqvclass.indexOf(v0.ep)+eqvstart);
    varsizes.forEach(function(sp){sp.vars.forEach(function(vp){if(alt){alt=false;first.unshift(vp)}else{alt=true;first.push(vp)}})});
    first.forEach(function(vp){
      if(vp.np){
        var np=vp.np,sname='v.'+np.varno;
        if(np.init)prlocdata(sname,np.varsize,np.vtype,np.initdata,np);
        else{pralign(typealignL[np.vtype]);initf(sname+':');prspace(np.varsize)}
        np.inlcomm=false;
      }else{
        var ep=vp.ep,i=eqvclass.indexOf(ep),type,sn='q.'+(i+eqvstart);
        type=ep.eqvtop>=8?TYDREAL:ep.eqvtop>=4?TYLONG:ep.eqvtop>=2?TYSHORT:TYCHAR;
        if(ep.init)prlocdata(sn,ep.eqvtop,type,ep.initdata,ep);
        else{pralign(typealignL[type]);initf(sn+':');prspace(ep.eqvtop)}
        ep.inlcomm=false;
      }
    });
    initf(setbuff+'\n');
  }
  function donmlist(){
    pruse(asmf,USEINIT);
    hashorder().forEach(function(q){if(q.vclass===CLNAMELIST)namelist(q)});
  }
  function doext(){extsymtab.forEach(function(p){prext(p)})}
  function putbuf(){putstr(asmf,String.fromCharCode.apply(null,VSBUF.slice(0,16)),16)}
  function iarrlen(q){
    var leng=typesizeL[q.vtype];
    if(leng<=0)return -1;
    if(q.vdim){if(ISICON(q.vdim.nelt))leng*=q.vdim.nelt.ci;else return -1}
    if(q.vleng){if(ISICON(q.vleng))leng*=q.vleng.ci;else return -1}
    return leng;
  }
  function namelist(np){
    var dimno,dimoffset=0;
    preven(ALILONG);
    asmf('v.'+np.varno+':');
    varstr(np.varname);putbuf();
    dimno=++lastvarno;
    np.namelist.forEach(function(v){
      vardcl(v);
      var type=v.vtype;
      if(!ONEOF(v.vstg,MSKSTATIC))err('may not appear in namelist');
      preven(ALILONG);
      varstr(v.varname);putbuf();
      praddr(asmf,v.vstg,v.varno,v.voffset);
      prconi(asmf,TYSHORT,type);
      prconi(asmf,TYSHORT,type===TYCHAR?v.vleng.ci:typesizeL[type]);
      if(v.vdim){praddr(asmf,STGINIT,dimno,dimoffset);dimoffset+=(3+v.vdim.ndim)*SZINT}
      else praddr(asmf,STGNULL,0,0);
    });
    putstr(asmf,'\0%s:\n\0common ali',16); /* "", and the 15 bytes after it in f77pass1's data, its next strings */
    if(dimoffset>0){
      asmf('v.'+dimno+':');
      np.namelist.forEach(function(v){
        var dp=v.vdim;if(!dp)return;
        prconi(asmf,TYINT,dp.ndim);prconi(asmf,TYINT,dp.nelt.ci);prconi(asmf,TYINT,dp.baseoffset.ci);
        for(var i=0;i<dp.ndim;++i)prconi(asmf,TYINT,dp.dims[i].dimsize.ci);
      });
    }
  }
  function docommon(){
    extsymtab.forEach(function(p){
      if(p.extstg!==STGCOMMON)return;
      if(sdbflag)prstab(varstr(p.extname),N_BCOMM,0,null);
      p.extp.forEach(function(v){
        if(!v.vdcldone)vardcl(v);
        var type=v.vtype,size,t;
        if(p.extleng%typealignL[type]!==0){dclerr('common alignment',v)}
        v.voffset=p.extleng;v.varno=p.idx;
        size=type===TYCHAR?v.vleng.ci:typesizeL[type];
        if((t=v.vdim)){if(t.nelt&&ISCONST(t.nelt))size*=t.nelt.ci;else err('adjustable array in common')}
        p.extleng+=size;
        if(sdbflag)namestab(v);
      });
      p.extp=[];
      if(sdbflag)prstab(varstr(p.extname),N_ECOMM,0,null);
    });
  }
  function docomleng(){
    extsymtab.forEach(function(p){
      if(p.extstg!==STGCOMMON)return;
      if(p.maxleng<p.extleng)p.maxleng=p.extleng;
      p.extleng=0;
    });
  }
  function frtemp(p){if(optimflag)frtempopt(p)} /* not optimizing: the blocks given back are not used again */
  function autovar(nelt,t,lengp){
    var leng,q;
    if(lengp){if(ISICON(lengp))leng=lengp.ci;else fatal('automatic variable of nonconstant length')}
    else leng=typesizeL[t];
    autoleng=roundup(autoleng,typealignL[t]);
    q=newaddr();q.vtype=t;
    if(lengp){q.vleng=ICON(leng);q.varleng=leng}
    q.vstg=STGAUTO;q.memno=newlabel();q.ntempelt=nelt;
    autoleng+=nelt*leng;
    q.memoffset=ICON(-autoleng);
    return q;
  }
  function mktemp(type,lengp){return mktmpn(1,type,lengp)}
  function mkaltemp(type,lengp){return mkaltmpn(1,type,lengp)}
  function mkaltmpn(nelt,type,lengp){
    if(type===TYUNKNOWN||type===TYERROR)badtype('mkaltmpn',type);
    if(type===TYCHAR&&!ISICON(lengp))err('adjustable length');
    var q=autovar(nelt,type,lengp);q.istemp=true;return q;
  }
  function mkargtemp(type,lengp){
    var leng,q,i;
    if(type===TYUNKNOWN||type===TYERROR)badtype('mkargtemp',type);
    if(type===TYCHAR){if(ISICON(lengp))leng=lengp.ci;else err('adjustable length')}
    for(i=0;i<argtemplist.length;i++){
      q=argtemplist[i];
      if(q.vtype===type&&(type!==TYCHAR||q.vleng.ci===leng)){argtemplist.splice(i,1);activearglist.unshift(q);return cpexpr(q)}
    }
    q=autovar(1,type,lengp);
    activearglist.unshift(q);
    return cpexpr(q);
  }
  function comblock(s){
    if(!s)s='_BLNK_';
    var p=mkext(varunder(s));
    if(p.extstg===STGUNKNOWN)p.extstg=STGCOMMON;else if(p.extstg!==STGCOMMON)err(s+' cannot be a common block name');
    return p;
  }
  function incomm(c,v){
    if(v.vstg!==STGUNKNOWN)err('incompatible common declaration');
    v.vstg=STGCOMMON;c.extp.push(v);
  }
  function settype(v,type,length){
    if(type===TYUNKNOWN)return;
    if(type===TYSUBR&&v.vtype!==TYUNKNOWN&&v.vstg===STGARG){v.vtype=TYSUBR;v.vleng=null}
    else if(type<0){if(v.vstg===STGUNKNOWN)v.vstg=-type;else if(v.vstg!==-type)err('incompatible storage declarations')}
    else if(v.vtype===TYUNKNOWN){
      if((v.vtype=lengtype(type,length))===TYCHAR){
        if(length>=0)v.vleng=ICON(length);
        else if(!(v.vstg===STGARG||v.vclass===CLENTRY||(v.vclass===CLPROC&&v.vprocclass===PTHISPROC)))err('illegal adjustable length character variable');
      }
    }else if(v.vtype!==type||(type===TYCHAR&&v.vleng.ci!==length))err('incompatible type declarations');
  }
  function lengtype(type,length){
    switch(type){
    case TYREAL:if(length===8)return TYDREAL;if(length===4)return type;break;
    case TYCOMPLEX:if(length===16)return TYDCOMPLEX;if(length===8)return type;break;
    case TYSHORT:case TYDREAL:case TYDCOMPLEX:case TYCHAR:case TYUNKNOWN:case TYSUBR:case TYERROR:return type;
    case TYLOGICAL:if(length===typesizeL[TYLOGICAL])return type;break;
    case TYLONG:if(length===0)return tyint;if(length===2)return TYSHORT;if(length===4)return type;break;
    default:badtype('lengtype',type);
    }
    if(length!==0)err('incompatible type-length combination');
    return type;
  }
  function setintr(v){
    var k;
    if(v.vstg===STGUNKNOWN)v.vstg=STGINTR;else if(v.vstg!==STGINTR)err('incompatible use of intrinsic function');
    if(v.vclass===CLUNKNOWN)v.vclass=CLPROC;
    if(v.vprocclass===PUNKNOWN)v.vprocclass=PINTRINSIC;else if(v.vprocclass!==PINTRINSIC)err('invalid intrinsic declaration');
    if((k=intrfunct(v.varname)))v.intr=k;else err('unknown intrinsic function');
  }
  function setext(v){
    if(v.vclass===CLUNKNOWN)v.vclass=CLPROC;else if(v.vclass!==CLPROC)err('conflicting declarations');
    if(v.vprocclass===PUNKNOWN)v.vprocclass=PEXTERNAL;else if(v.vprocclass!==PEXTERNAL)err('conflicting declarations');
  }
  function setbound(v,nd,dims){
    var q,t,p,i;
    if(v.vclass===CLUNKNOWN)v.vclass=CLVAR;else if(v.vclass!==CLVAR)err('only variables may be arrays');
    if(v.vdim)err('redimensioned array');
    v.vdim=p={ndim:nd,nelt:ICON(1),baseoffset:null,basexpr:null,dims:[],lbs:[]};
    for(i=0;i<nd;++i)p.lbs[i]=dims[i].lb&&ISICON(dims[i].lb)?dims[i].lb.ci:1;
    for(i=0;i<nd;++i){
      p.dims[i]={dimsize:null,dimexpr:null,lb:null,ub:null,lbaddr:null,ubaddr:null};
      if(sdbflag){ /* the bounds kept for the stabs */
        p.dims[i].lb=dims[i].lb?cpexpr(dims[i].lb):ICON(1);
        p.dims[i].lbaddr=ISCONST(p.dims[i].lb)?null:autovar(1,tyint,null);
        p.dims[i].ub=dims[i].ub?cpexpr(dims[i].ub):ICON(1);
        p.dims[i].ubaddr=ISCONST(p.dims[i].ub)?null:autovar(1,tyint,null);
      }
      if((q=dims[i].ub)===null){
        if(i===nd-1)p.nelt=null;else err('only last bound may be asterisk');
        p.dims[i].dimsize=ICON(1);p.dims[i].dimexpr=null;
      }else{
        if(dims[i].lb){q=mkexpr(OPMINUS,q,cpexpr(dims[i].lb));q=mkexpr(OPPLUS,q,ICON(1))}
        if(ISCONST(q)){
          if(!ISINT(q.vtype))err('dimension bounds must be integer expression');
          if(q.ci<=0)err('array bounds out of sequence');
          p.dims[i].dimsize=q;p.dims[i].dimexpr=null;
        }else{p.dims[i].dimsize=autovar(1,tyint,null);p.dims[i].dimexpr=q}
        if(p.nelt)p.nelt=mkexpr(OPSTAR,p.nelt,cpexpr(p.dims[i].dimsize));
      }
    }
    q=dims[nd-1].lb;
    if(!q)q=ICON(1);
    for(i=nd-2;i>=0;--i){
      t=dims[i].lb;if(!t)t=ICON(1);
      if(p.dims[i].dimsize)q=mkexpr(OPPLUS,t,mkexpr(OPSTAR,cpexpr(p.dims[i].dimsize),q));
    }
    if(ISCONST(q)){p.baseoffset=q;p.basexpr=null}
    else{p.baseoffset=autovar(1,tyint,null);p.basexpr=q}
  }

  /* ---------------- equiv.c ---------------- */
  function doequiv(){
    var i,p,comno,comoffset,offset,leng,np,offp;
    for(i=0;i<nequiv;++i){
      p=eqvclass[i];p.eqvbottom=p.eqvtop=0;comno=-1;
      p.equivs.forEach(function(q){
        offset=0;
        var itemp=q.eqvlhs;
        vardcl(np=itemp.namep);
        if(itemp.argsp||itemp.fcharp){
          if(np.vdim&&np.vdim.ndim>1&&itemp.argsp.listp.length===1){
            var ns=np.vdim.ndim;while(--ns>0)itemp.argsp.listp.push(ICON(1));
          }
          offp=suboffset(itemp);
          if(ISICON(offp))offset=offp.ci;else err('illegal subscript in equivalence');
        }
        if((leng=iarrlen(np))<0)err('argument in equivalence');
        switch(np.vstg){
        case STGUNKNOWN:case STGBSS:case STGEQUIV:break;
        case STGCOMMON:comno=np.varno;comoffset=np.voffset+offset;break;
        default:err('bad storage class in equivalence');
        }
        q.eqvoffset=offset;
        p.eqvbottom=Math.min(p.eqvbottom,-offset);
        p.eqvtop=Math.max(p.eqvtop,leng-offset);
        q.eqvname=np;
      });
      if(comno>=0)eqvcommon(p,comno,comoffset);
      else p.equivs.slice().forEach(function(q){
        var np=q.eqvname,inequiv=false,ovarno,off2=0;
        if(!np)return;
        if(np.vstg===STGEQUIV){
          if((ovarno=np.varno)===i){if(np.voffset+q.eqvoffset!==0)err('inconsistent equivalence')}
          else{off2=np.voffset;inequiv=true}
        }
        np.vstg=STGEQUIV;np.varno=i;np.voffset=-q.eqvoffset;
        if(inequiv)eqveqv(i,ovarno,q.eqvoffset+off2);
      });
    }
    for(i=0;i<nequiv;++i){
      p=eqvclass[i];
      if(p.eqvbottom!==0||p.eqvtop!==0){
        p.equivs.forEach(function(q){var np=q.eqvname;np.voffset-=p.eqvbottom;if(np.voffset%typealignL[np.vtype]!==0)err('bad alignment forced by equivalence')});
        p.eqvtop-=p.eqvbottom;p.eqvbottom=0;
      }
      p.equivs=[];
    }
  }
  function eqvcommon(p,comno,comoffset){
    var k,ext=extsymtab[comno];
    if(comoffset+p.eqvbottom<0)err('attempt to extend common backward');
    if((k=comoffset+p.eqvtop)>ext.extleng)ext.extleng=k;
    if(sdbflag)prstab(varstr(ext.extname),N_BCOMM,0,null);
    p.equivs.forEach(function(q){
      var np=q.eqvname,ovarno,offq;
      if(!np)return;
      switch(np.vstg){
      case STGUNKNOWN:case STGBSS:np.vstg=STGCOMMON;np.varno=comno;np.voffset=comoffset-q.eqvoffset;if(sdbflag)namestab(np);break;
      case STGEQUIV:
        ovarno=np.varno;offq=comoffset-q.eqvoffset-np.voffset;
        np.vstg=STGCOMMON;np.varno=comno;np.voffset=comoffset+q.eqvoffset;
        if(ovarno!==eqvclass.indexOf(p))eqvcommon(eqvclass[ovarno],comno,offq);
        if(sdbflag)namestab(np);
        break;
      case STGCOMMON:if(comno!==np.varno||comoffset!==np.voffset+q.eqvoffset)err('inconsistent common usage');break;
      }
    });
    if(sdbflag)prstab(varstr(ext.extname),N_ECOMM,0,null);
    p.equivs=[];p.eqvbottom=p.eqvtop=0;
  }
  function eqveqv(nvarno,ovarno,delta){
    var p0=eqvclass[nvarno],p=eqvclass[ovarno];
    p0.eqvbottom=Math.min(p0.eqvbottom,p.eqvbottom-delta);
    p0.eqvtop=Math.max(p0.eqvtop,p.eqvtop-delta);
    p.eqvbottom=p.eqvtop=0;
    p.equivs.forEach(function(q){
      var np=q.eqvname;
      if(np&&np.varno===ovarno){p0.equivs.unshift(q);q.eqvoffset-=delta;np.varno=nvarno;np.voffset-=delta}
    });
    p.equivs=[];
  }

  /* ---------------- the intermediate file for /lib/f1: its records, and the trees built as putpcc.c's p2 calls write them
     (operands first, then the operator, which takes them off the stack as fort.c reads them back) ---------------- */
  var p2stack=[];
  function FIX(t){return t===PT_LONG?PT_INT:t}
  function p2leaf(op,type,lval,rval,name){p2stack.push({op:op,type:FIX(type),lval:lval|0,rval:rval|0,name:name||'',left:null,right:null})}
  function p2op(op,type){
    var n={op:op,type:FIX(type),lval:0,rval:0,name:'',left:null,right:null};
    if(P2BI[op]){n.right=p2stack.pop();n.left=p2stack.pop()}
    else if(P2UN[op])n.left=p2stack.pop();
    else fatal('p2op: '+op);
    p2stack.push(n);
  }
  function p2icon(off,type){p2leaf(P_ICON,type,off,0,'')}
  function p2oreg(off,reg,type){p2leaf(P_OREG,type,off,reg,'')}
  function p2reg(reg,type){p2leaf(P_REG,type,0,reg,'')}
  function p2pass(s){p2rec.push({k:'text',s:s})}
  function putstmt(){
    if(!p2stack.length)return;
    if(p2stack.length!==1)fatal('expression poorly formed');
    p2rec.push({k:'expr',t:p2stack.pop()});
  }
  function pruse(f,s){f('\t'+s)}

  /* ---------------- put.c ---------------- */
  function putex1(p){putx(fixtype(p))}
  function putassign(lp,rp){putx(fixexpr(mkexpr(OPASSIGN,lp,rp)))}
  function puteq(lp,rp){putexpr(mkexpr(OPASSIGN,lp,rp))}
  function putsteq(a,b){putx(fixexpr(mkexpr(OPSTAREQ,cpexpr(a),cpexpr(b))))}
  function realpart(p){var q=cpexpr(p);if(ISCOMPLEX(p.vtype))q.vtype+=TYREAL-TYCOMPLEX;return q}
  function imagpart(p){
    var q;
    if(ISCONST(p)){
      if(ISCOMPLEX(p.vtype))return mkrealcon(p.vtype===TYCOMPLEX?TYREAL:TYDREAL,p.cd[1]);
      return mkrealcon(p.vtype===TYDREAL?TYDREAL:TYREAL,DZERO);
    }
    if(p.tag===TADDR){
      if(ISCOMPLEX(p.vtype)){q=cpexpr(p);q.vtype+=TYREAL-TYCOMPLEX;q.memoffset=mkexpr(OPPLUS,q.memoffset,ICON(typesizeL[q.vtype]));return q}
      return mkrealcon(ISINT(p.vtype)?TYDREAL:p.vtype,DZERO);
    }
    badtag('imagpart',p.tag);
  }
  function ncat(p){if(p.tag===TEXPR&&p.opcode===OPCONCAT)return ncat(p.leftp)+ncat(p.rightp);return 1}
  function lencat(p){
    if(p.tag===TEXPR&&p.opcode===OPCONCAT)return lencat(p.leftp)+lencat(p.rightp);
    if(p.vleng&&ISICON(p.vleng))return p.vleng.ci;
    if(p.tag===TADDR&&p.varleng)return p.varleng;
    if(p.tag===TTEMP&&p.varleng)return p.varleng;
    err('impossible element in concatenation');
  }
  function putconst(p){
    var q,type,k,i,litflavor=0,lp;
    if(p.tag!==TCONST)badtag('putconst',p.tag);
    q=newaddr();type=p.vtype;
    q.vtype=type===TYADDR?TYINT:type;q.vleng=cpexpr(p.vleng);q.vstg=STGCONST;q.memno=newlabel();q.memoffset=ICON(0);
    switch(type=p.vtype){
    case TYCHAR:if(p.vleng.ci>XL)break;litflavor=1;break;
    case TYREAL:case TYDREAL:litflavor=2;break;
    case TYLOGICAL:type=tylogical;
      /* falls through */
    case TYSHORT:case TYLONG:litflavor=3;break;
    }
    if(litflavor){
      for(i=0;i<litpool.length;i++){
        lp=litpool[i];if(type!==lp.littype)continue;
        if(litflavor===1&&p.vleng.ci===lp.len&&p.ccp.slice(0,p.vleng.ci)===lp.str){q.memno=lp.litnum;return q}
        if(litflavor===2&&dcmp(p.cd[0],lp.d)===0){q.memno=lp.litnum;return q}
        if(litflavor===3&&p.ci===lp.ci){q.memno=lp.litnum;return q}
      }
      if(litpool.length<MAXLITERALS)litpool.push({littype:type,litnum:q.memno,len:litflavor===1?p.vleng.ci:0,str:litflavor===1?p.ccp.slice(0,p.vleng.ci):'',d:p.cd[0],ci:p.ci});
    }
    preven(typealignL[type===TYCHAR?TYLONG:type]);
    asmf('L'+q.memno+':');
    k=1;
    switch(type){
    case TYLOGICAL:case TYSHORT:case TYLONG:prconi(asmf,type,p.ci);break;
    case TYCOMPLEX:k=2;
      /* falls through */
    case TYREAL:for(i=0;i<k;i++)prconr(asmf,TYREAL,p.cd[i]);break;
    case TYDCOMPLEX:k=2;
      /* falls through */
    case TYDREAL:for(i=0;i<k;i++)prconr(asmf,TYDREAL,p.cd[i]);break;
    case TYCHAR:putstr(asmf,p.ccp,p.vleng.ci);break;
    case TYADDR:prcona(asmf,p.ci);break;
    default:badtype('putconst',p.vtype);
    }
    return q;
  }
  function putstr(f,s,n){ /* a string, from a longword, padded with NULs (at least one longword more if it fills them) */
    var b=[],i=0,k;
    for(k=0;k<n;k++){b[i++]=k<s.length?(s.charCodeAt(k)&255)<<24>>24:0;if(i===4){prchars(f,b,0);prchars(f,b,2);i=0}}
    while(i<4)b[i++]=0;
    prchars(f,b,0);prchars(f,b,2);
  }
  function oct(n){return '0'+(n>>>0).toString(8)}
  function prchars(f,b,o){f('.byte '+oct(b[o]).replace(/^00$/,'00')+','+oct(b[o+1]))}

  /* ---------------- vax.c ---------------- */
  function prsave(){p2pass('\tsubl2\t$LF'+procno+',sp')}
  function goret(){p2pass('\tret')}
  function mvarg(type,arg1,arg2){p2pass('\tmovl\t'+(arg1+ARGOFFSET)+'(ap),'+(arg2+argloc)+'(fp)')}
  function prconi(f,type,n){if(type===TYSHORT){f('\t.word\t'+n);adv(f,2)}else{f('\t.long\t'+n);adv(f,4)}}
  function adv(f,n){if(f===initf)i_offset+=n;else a_offset+=n}
  function prcona(f,a){f('\t.long\tL'+a);adv(f,4)}
  function prconr(f,type,x){
    if(type===TYREAL){f('\t.long\t0x'+hexu(vaxbits(dtof(x),24)[0]));adv(f,4)}
    else{var w=vaxbits(x,56);f('\t.long\t0x'+hexu(w[0])+',0x'+hexu(w[1]));adv(f,8)}
  }
  function memname(stg,mem){
    switch(stg){
    case STGCOMMON:case STGEXT:case STGINTR:return '_'+varstr(extsymtab[mem].extname);
    case STGBSS:case STGINIT:return 'v.'+mem;
    case STGCONST:return 'L'+mem;
    case STGEQUIV:return 'q.'+(mem+eqvstart);
    }
    fatal('memname: bad storage '+stg);
  }
  function praddr(f,stg,varno,offset){
    if(stg===STGNULL)f('\t.long\t0');
    else f('\t.long\t'+memname(stg,varno)+(offset?'+'+offset:''));
    adv(f,SZADDR);
  }
  function pralign(k){
    var lg=0;
    if(k>4){if(i_offset&7)lg=8-(i_offset&7)}
    else if(k>2){if(i_offset&3)lg=4-(i_offset&3)}
    else if(k>1){if(i_offset&1)lg=1}
    else return;
    if(lg>0){initf('\t.space\t'+lg);i_offset+=lg}
  }
  function prspace(n){initf('\t.space\t'+n);i_offset+=n}
  function preven(k){
    var lg=0;
    if(k>4){if(a_offset&7)lg=8-(a_offset&7)}
    else if(k>2){if(a_offset&3)lg=4-(a_offset&3)}
    else if(k>1){if(a_offset&1)lg=1}
    else return;
    if(lg>0){asmf('\t.space\t'+lg);a_offset+=lg}
  }
  function vaxgoto(index,nlab,labs){
    var arrlab;
    putforce(TYINT,index);
    p2pass('\tcasel\tr0,$1,$'+(nlab-1));
    p2pass('L'+(arrlab=newlabel())+':');
    for(var i=0;i<nlab;++i)if(labs[i])p2pass('\t.word\tL'+labs[i].labelno+'-L'+arrlab);
  }
  function prarif(p,neg,zer,pos){
    var type=p.vtype;
    putforce(type,p);
    p2pass(type===TYLONG?'\ttstl\tr0':type===TYSHORT?'\ttstw\tr0':'\ttstd\tr0');
    p2pass('\tjlss\tL'+neg);p2pass('\tjeql\tL'+zer);p2pass('\tjbr\tL'+pos);
  }
  function prlocvar(s,len){asmf('\t.lcomm\t'+s+','+len)}
  /* the image a DATA statement made of a variable or common block (data.c's temporary files): bytes, 0 where nothing was put */
  function word32(b,o){return ((b[o]|0)|((b[o+1]|0)<<8)|((b[o+2]|0)<<16)|((b[o+3]|0)<<24))>>>0}
  function prsdata(b,o,len){
    var i=0;
    if(len-i>=4){initf('\t.long\t0x'+word32(b,o).toString(16));i+=4}
    if(len-i>=2){initf('\t.word\t0x'+(((b[o+i]|0)|((b[o+i+1]|0)<<8))&0xffff).toString(16));i+=2}
    if(len-i>0)initf('\t.byte\t0x'+((b[o+i]|0)&0xff).toString(16));
    i_offset+=len;
  }
  function prquad(b,o){
    var lo=word32(b,o),hi=word32(b,o+4);
    if(hi===0)initf('\t.quad\t0x'+lo.toString(16));
    else initf('\t.quad\t0x'+hi.toString(16)+('00000000'+lo.toString(16)).slice(-8));
    i_offset+=8;
  }
  function zero8(b,o){for(var i=0;i<8;i++)if(b[o+i])return false;return true}
  function same8(b,o,c){for(var i=0;i<8;i++)if((b[o+i]|0)!==(b[c+i]|0))return false;return true}
  function prext(ep){
    var tag=varstr(ep.extname),leng=ep.maxleng;
    if(leng===0){asmf('\t.globl\t_'+tag);return}
    if(!ep.init){asmf('\t.comm\t_'+tag+','+leng);return}
    asmf('\t.globl\t_'+tag);
    pralign(ALIDOUBLE);
    initf('_'+tag+':');
    emitimage(ep.data,leng,null,null);
  }
  function emitimage(b,leng,label,type){ /* prext's and prlocdata's walk over the image, eight bytes at a time */
    var o=0,repl,old,first=label!==null;
    function lab(){if(first){pralign(typealignL[type]);initf(label+':');first=false}}
    if(leng<=8){
      var i=leng;while(i>0&&!b[--i]){}
      if(!b[i]){if(label!==null){if(SMALLVAR(leng)){pralign(typealignL[type]);initf(label+':');prspace(leng)}else{preven(ALIDOUBLE);prlocvar(label,leng);return true}}else prspace(leng);return false}
      if(label!==null)initf(label+':');
      if(leng===8)prquad(b,0);else prsdata(b,0,leng);
      return false;
    }
    repl=1;old=0;var k=leng-8,cur=8;
    while(k>=8){
      k-=8;
      if(same8(b,old,cur))repl++;
      else{
        lab();
        if(zero8(b,old))prspace(8*repl);else while(repl-->0)prquad(b,old);
        old=cur;repl=1;
      }
      cur+=8;
    }
    var tail=[];for(var t=0;t<8;t++)tail[t]=t<k?(b[cur+t]|0):0;
    if(zero8(b,old)&&zero8(tail,0)){
      if(label!==null&&first&&!SMALLVAR(leng)){prlocvar(label,leng);return true}
      lab();prspace(8*repl+k);return false;
    }
    lab();
    if(zero8(b,old))prspace(8*repl);else while(repl-->0)prquad(b,old);
    prsdata(tail,0,k);
    return false;
  }
  function prlocdata(sname,leng,type,b,obj){obj.inlcomm=emitimage(b,leng,sname,type)}
  function prolog(ep,argvec){
    var i,argslot,size,dp,tp;
    p2pass('\t.align\t1');
    if(procclass===CLMAIN){
      if(fudgelabel){
        if(ep.entryname){p2pass('_'+ep.entryname.extname+':');p2pass('\t.word\tLWM'+procno)}
        putlabel(fudgelabel);fudgelabel=0;fixlwm();
      }else{p2pass('_MAIN_:');if(!ep.entryname)p2pass('\t.word\tLWM'+procno)}
    }else if(ep.entryname){
      if(fudgelabel){putlabel(fudgelabel);fudgelabel=0;fixlwm()}
      else{p2pass('_'+ep.entryname.extname+':');p2pass('\t.word\tLWM'+procno);newlabel();prsave()}
    }
    if(procclass===CLBLOCK)return;
    if(anylocals)p2pass('\tmovl\t$v.'+bsslabel+',r11');
    if(argvec){
      argloc=argvec.memoffset.ci+SZINT;
      if(proctype===TYCHAR){mvarg(TYADDR,0,chslot);mvarg(TYLENG,SZADDR,chlgslot);argslot=SZADDR+SZLENG}
      else if(ISCOMPLEX(proctype)){mvarg(TYADDR,0,cxslot);argslot=SZADDR}
      else argslot=0;
      ep.arglist.forEach(function(q){mvarg(TYADDR,argslot,q.varno);argslot+=SZADDR});
      ep.arglist.forEach(function(q){
        if(q.vtype===TYCHAR&&q.vclass!==CLPROC){
          if(q.vleng&&!ISCONST(q.vleng))mvarg(TYLENG,argslot,q.vleng.memno);
          argslot+=SZLENG;
        }
      });
      p2pass('\taddl3\t$'+(argloc-ARGOFFSET)+',fp,ap');
      p2pass('\tmovl\t$'+(lastargslot/SZADDR)+',(ap)\n');
    }
    ep.arglist.forEach(function(q){
      if(!(dp=q.vdim))return;
      for(i=0;i<dp.ndim;++i)if(dp.dims[i].dimexpr)puteq(fixtype(cpexpr(dp.dims[i].dimsize)),fixtype(cpexpr(dp.dims[i].dimexpr)));
      if(sdbflag)for(i=0;i<dp.ndim;++i){
        if(dp.dims[i].lbaddr)puteq(fixtype(cpexpr(dp.dims[i].lbaddr)),fixtype(cpexpr(dp.dims[i].lb)));
        if(dp.dims[i].ubaddr)puteq(fixtype(cpexpr(dp.dims[i].ubaddr)),fixtype(cpexpr(dp.dims[i].ub)));
      }
      size=typesizeL[q.vtype];
      if(q.vtype===TYCHAR){if(ISICON(q.vleng))size*=q.vleng.ci;else size=-1}
      if(dp.basexpr)puteq(cpexpr(fixtype(dp.baseoffset)),cpexpr(fixtype(dp.basexpr)));
      if(!checksubs&&!sdbflag){
        if(dp.basexpr){
          tp=size>0?ICON(size):cpexpr(q.vleng);
          putforce(TYINT,fixtype(mkexpr(OPSTAR,tp,cpexpr(dp.baseoffset))));
          p2pass('\tsubl2\tr0,'+(q.varno+ARGOFFSET)+'(ap)');
        }else if(dp.baseoffset.ci!==0){
          if(size>0)p2pass('\tsubl2\t$'+(dp.baseoffset.ci*size)+','+(q.varno+ARGOFFSET)+'(ap)');
          else{putforce(TYINT,mkexpr(OPSTAR,cpexpr(dp.baseoffset),cpexpr(q.vleng)));p2pass('\tsubl2\tr0,'+(q.varno+ARGOFFSET)+'(ap)')}
        }
      }
    });
    if(typeaddr)puteq(cpexpr(typeaddr),mkaddcon(ep.typelabel));
    p2pass('\tjbr\tL'+ep.entrylabel);
  }
  function fixlwm(){
    if(lwmno===procno)return;
    asmf('\t.set\tLWM'+procno+',0x'+regmask[highregvar].toString(16));
    lwmno=procno;
  }
  function prhead(){ /* FLBRAC: the registers left to /lib/f1 and the size of the automatic variables, rewritten at the end */
    headrec={k:'lbrac',treg:ARGREG-highregvar,ftn:procno,off:8*autoleng};
    p2rec.push(headrec);
  }

  /* ---------------- putpcc.c ---------------- */
  function puthead(s,cls){
    if(s)p2pass('\t.globl\t_'+s);
    if(!headerdone){
      prhead();
      headerdone=true;
      if(s!==null&&cls!==CLBLOCK){
        newlabel();
        p2pass('_'+s+':');
        p2pass('\t.word\tLWM'+procno);
        prsave();
        p2pass('\tjbr\tL'+(fudgelabel=newlabel()));
      }
    }
  }
  function putbracket(){headrec.treg=ARGREG-highregvar;headrec.off=8*autoleng}
  function putrbrack(k){p2rec.push({k:'rbrac',n:k})}
  function putif(p,l){
    var k;
    if((k=(p=fixtype(p)).vtype)!==TYLOGICAL){err('non-logical expression in IF statement')}
    putex1(p);
    p2icon(l,PT_INT);
    p2op(P_CBRANCH,0);
    putstmt();
  }
  function putgoto(label){p2rec.push({k:'jump',n:label})}
  function putbranch(p){putex1(p);p2op(P_GOTO,PT_INT);putstmt()}
  function putlabel(label){p2rec.push({k:'label',n:label})}
  function putexpr(p){putex1(p);putstmt()}
  function putcmgo(index,nlab,labs){
    if(!ISINT(index.vtype))err('computed goto index must be integer');
    vaxgoto(index,nlab,labs);
  }
  function putx(p){
    var opc,type,k,ncomma;
    if(!p)return;
    switch(p.tag){
    case TERROR:break;
    case TCONST:
      switch(type=p.vtype){
      case TYLOGICAL:type=tyint;
        /* falls through */
      case TYLONG:case TYSHORT:p2icon(p.ci,types2[type]);break;
      case TYADDR:p2leaf(P_ICON,PT_INT|PTM_PTR,0,0,memname(STGCONST,p.ci));break;
      default:putx(putconst(p));
      }
      break;
    case TEXPR:
      switch(opc=p.opcode){
      case OPCALL:case OPCCALL:if(ISCOMPLEX(p.vtype))putcxop(p);else putcall(p);break;
      case OPMIN:case OPMAX:putmnmx(p);break;
      case OPASSIGN:
        if(ISCOMPLEX(p.leftp.vtype)||ISCOMPLEX(p.rightp.vtype))putcxeq(p);
        else if(ISCHAR(p))putcheq(p);
        else putop(p);
        break;
      case OPEQ:case OPNE:
        if(ISCOMPLEX(p.leftp.vtype)||ISCOMPLEX(p.rightp.vtype)){putcxcmp(p);break}
        /* falls through */
      case OPLT:case OPLE:case OPGT:case OPGE:
        if(ISCHAR(p.leftp)){putchcmp(p);break}
        putop(p);break;
      case OPPOWER:putpower(p);break;
      case OPSTAR:
        if(INT(p.leftp.vtype)&&ISICON(p.rightp)&&(k=log2(p.rightp.ci))>0){p.opcode=OPLSHIFT;p.rightp=ICON(k)}
        putop(p);break;
      case OPMOD:putop(p);break;
      case OPPLUS:case OPMINUS:case OPSLASH:case OPNEG:if(ISCOMPLEX(p.vtype))putcxop(p);else putop(p);break;
      case OPCONV:
        if(ISCOMPLEX(p.vtype))putcxop(p);
        else if(ISCOMPLEX(p.leftp.vtype)){
          ncomma={n:0};
          putx(mkconv(p.vtype,realpart(putcx1(p.leftp,ncomma))));
          putcomma(ncomma.n,p.vtype,false);
        }else putop(p);
        break;
      case OPNOT:case OPOR:case OPAND:case OPEQV:case OPNEQV:case OPADDR:case OPPLUSEQ:case OPSTAREQ:case OPCOMMA:case OPQUEST:
      case OPCOLON:case OPBITOR:case OPBITAND:case OPBITXOR:case OPBITNOT:case OPLSHIFT:case OPRSHIFT:putop(p);break;
      case OPPAREN:putx(p.leftp);break;
      default:badop('putx',opc);
      }
      break;
    case TADDR:putaddr(p,true);break;
    case TTEMP:break;
    default:badtag('putx',p.tag);
    }
  }
  function putop(p){
    var k,lp,tp,pt,lt,tt,comma;
    switch(p.opcode){
    case OPCONV:
      tt=pt=p.vtype;lp=p.leftp;lt=lp.vtype;
      if(pt===TYREAL&&lt===TYDREAL){putx(lp);p2op(P_SCONV,PT_FLOAT);return}
      while(p.tag===TEXPR&&p.opcode===OPCONV&&((ISREAL(pt)&&ISREAL(lt))||(INT(pt)&&ONEOF(lt,MSKINT|MSKADDR|MSKCHAR|M(TYSUBR))))){
        if(pt===TYDREAL&&lt===TYREAL){
          if(lp.tag===TEXPR&&lp.opcode===OPCONV&&lp.leftp.vtype===TYDREAL){putx(lp.leftp);p2op(P_SCONV,PT_FLOAT);p2op(P_SCONV,PT_DOUBLE);return}
          break;
        }
        if(lt===TYCHAR&&lp.tag===TEXPR){var nc={n:0};p.leftp=putch1(lp,nc);putop(p);putcomma(nc.n,pt,false);return}
        p=lp;pt=lt;
        if(p.tag===TEXPR){lp=p.leftp;lt=lp.vtype}
      }
      if(p.tag===TEXPR&&p.opcode===OPCONV)break;
      putx(p);
      if(types2[tt]!==types2[pt]&&!((ISREAL(tt)&&ISREAL(pt))||(INT(tt)&&ONEOF(pt,MSKINT|MSKADDR|MSKCHAR|M(TYSUBR)))))p2op(P_SCONV,types2[tt]);
      return;
    case OPADDR:
      comma=false;lp=p.leftp;
      if(lp.tag!==TADDR){tp=mkaltemp(lp.vtype,lp.vleng);putx(mkexpr(OPASSIGN,cpexpr(tp),lp));lp=tp;comma=true}
      putaddr(lp,false);
      if(comma)putcomma(1,TYINT,false);
      return;
    case OPASSIGN:case OPLT:case OPLE:case OPGT:case OPGE:case OPEQ:case OPNE:
      if(ISREAL(p.leftp.vtype)&&ISREAL(p.rightp.vtype)&&ISCONST(p.rightp)&&dsgn(p.rightp.cd[0])===0){p.rightp.vtype=TYINT;p.rightp.ci=0}
    }
    if((k=ops2[p.opcode])<=1)badop('putop',p.opcode);
    putx(p.leftp);
    if(p.rightp)putx(p.rightp);
    p2op(k,types2[p.vtype]);
  }
  function putforce(t,p){
    p=mkconv(t,fixtype(p));
    putx(p);
    p2op(P_FORCE,t===TYSHORT?PT_SHORT:t===TYLONG?PT_LONG:PT_DOUBLE);
    putstmt();
  }
  function putpower(p){
    var base,t1,t2,k,type,ncomma;
    if(!ISICON(p.rightp)||(k=p.rightp.ci)<2)fatal('putpower: bad call');
    base=p.leftp;type=base.vtype;
    if(k===2&&base.tag===TADDR&&ISCONST(base.memoffset)){putx(mkexpr(OPSTAR,cpexpr(base),cpexpr(base)));return}
    t1=mkaltemp(type,null);t2=null;ncomma=1;
    putassign(cpexpr(t1),cpexpr(base));
    for(;(k&1)===0&&k>2;k>>=1){++ncomma;putsteq(t1,t1)}
    if(k===2)putx(mkexpr(OPSTAR,cpexpr(t1),cpexpr(t1)));
    else{
      t2=mkaltemp(type,null);++ncomma;
      putassign(cpexpr(t2),cpexpr(t1));
      for(k>>=1;k>1;k>>=1){++ncomma;putsteq(t1,t1);if(k&1){++ncomma;putsteq(t2,t1)}}
      putx(mkexpr(OPSTAR,cpexpr(t2),mkexpr(OPSTAR,cpexpr(t1),cpexpr(t1))));
    }
    putcomma(ncomma,type,false);
  }
  function intdouble(p,nc){var t=mkaltemp(TYDREAL,null);++nc.n;putassign(cpexpr(t),p);return t}
  function putcxeq(p){
    var lp,rp,nc={n:0};
    if(p.tag!==TEXPR)badtag('putcxeq',p.tag);
    lp=putcx1(p.leftp,nc);rp=putcx1(p.rightp,nc);
    putassign(realpart(lp),realpart(rp));
    if(ISCOMPLEX(p.vtype)){++nc.n;putassign(imagpart(lp),imagpart(rp))}
    putcomma(nc.n,TYREAL,false);
    return lp;
  }
  function putcxop(p){var nc={n:0};putaddr(putcx1(p,nc),false);putcomma(nc.n,TYINT,false)}
  function putcx1(p,nc){
    var q,lp,rp,resp,opcode,ltype,rtype;
    if(!p)return null;
    switch(p.tag){
    case TCONST:if(ISCOMPLEX(p.vtype))p=putconst(p);return p;
    case TADDR:
      if(!addressable(p)){++nc.n;resp=mkaltemp(tyint,null);putassign(cpexpr(resp),p.memoffset);p.memoffset=resp}
      return p;
    case TEXPR:
      if(ISCOMPLEX(p.vtype))break;
      ++nc.n;resp=mkaltemp(TYDREAL,null);putassign(cpexpr(resp),p);return resp;
    default:badtag('putcx1',p.tag);
    }
    opcode=p.opcode;
    if(opcode===OPCALL||opcode===OPCCALL){++nc.n;return putcall(p)}
    else if(opcode===OPASSIGN){++nc.n;return putcxeq(p)}
    resp=mkaltemp(p.vtype,null);
    if((lp=putcx1(p.leftp,nc)))ltype=lp.vtype;
    if((rp=putcx1(p.rightp,nc)))rtype=rp.vtype;
    switch(opcode){
    case OPPAREN:resp=lp;break;
    case OPCOMMA:resp=rp;break;
    case OPNEG:
      putassign(realpart(resp),mkexpr(OPNEG,realpart(lp),null));
      putassign(imagpart(resp),mkexpr(OPNEG,imagpart(lp),null));
      nc.n+=2;break;
    case OPPLUS:case OPMINUS:
      putassign(realpart(resp),mkexpr(opcode,realpart(lp),realpart(rp)));
      if(rtype<TYCOMPLEX)putassign(imagpart(resp),imagpart(lp));
      else if(ltype<TYCOMPLEX){if(opcode===OPPLUS)putassign(imagpart(resp),imagpart(rp));else putassign(imagpart(resp),mkexpr(OPNEG,imagpart(rp),null))}
      else putassign(imagpart(resp),mkexpr(opcode,imagpart(lp),imagpart(rp)));
      nc.n+=2;break;
    case OPSTAR:
      if(ltype<TYCOMPLEX){
        if(ISINT(ltype))lp=intdouble(lp,nc);
        putassign(realpart(resp),mkexpr(OPSTAR,cpexpr(lp),realpart(rp)));
        putassign(imagpart(resp),mkexpr(OPSTAR,cpexpr(lp),imagpart(rp)));
      }else if(rtype<TYCOMPLEX){
        if(ISINT(rtype))rp=intdouble(rp,nc);
        putassign(realpart(resp),mkexpr(OPSTAR,cpexpr(rp),realpart(lp)));
        putassign(imagpart(resp),mkexpr(OPSTAR,cpexpr(rp),imagpart(lp)));
      }else{
        putassign(realpart(resp),mkexpr(OPMINUS,mkexpr(OPSTAR,realpart(lp),realpart(rp)),mkexpr(OPSTAR,imagpart(lp),imagpart(rp))));
        putassign(imagpart(resp),mkexpr(OPPLUS,mkexpr(OPSTAR,realpart(lp),imagpart(rp)),mkexpr(OPSTAR,imagpart(lp),realpart(rp))));
      }
      nc.n+=2;break;
    case OPSLASH:
      if(ISINT(rtype))rp=intdouble(rp,nc);
      putassign(realpart(resp),mkexpr(OPSLASH,realpart(lp),cpexpr(rp)));
      putassign(imagpart(resp),mkexpr(OPSLASH,imagpart(lp),cpexpr(rp)));
      nc.n+=2;break;
    case OPCONV:
      putassign(realpart(resp),realpart(lp));
      if(ISCOMPLEX(lp.vtype))q=imagpart(lp);
      else if(rp)q=realpart(rp);
      else q=mkrealcon(TYDREAL,DZERO);
      putassign(imagpart(resp),q);
      nc.n+=2;break;
    default:badop('putcx1',opcode);
    }
    return resp;
  }
  function putcxcmp(p){
    var nc={n:0},opcode=p.opcode,lp,rp,q;
    lp=putcx1(p.leftp,nc);rp=putcx1(p.rightp,nc);
    q=mkexpr(opcode===OPEQ?OPAND:OPOR,mkexpr(opcode,realpart(lp),realpart(rp)),mkexpr(opcode,imagpart(lp),imagpart(rp)));
    putx(fixexpr(q));
    putcomma(nc.n,TYINT,false);
  }
  function putch1(p,nc){
    var t,q;
    switch(p.tag){
    case TCONST:return putconst(p);
    case TADDR:return p;
    case TEXPR:
      ++nc.n;
      switch(p.opcode){
      case OPCALL:case OPCCALL:t=putcall(p);break;
      case OPPAREN:--nc.n;t=putch1(p.leftp,nc);break;
      case OPCONCAT:
        t=mkaltemp(TYCHAR,ICON(lencat(p)));
        q=cpexpr(p.vleng);
        putcat(cpexpr(t),p);
        t.vleng=q;
        break;
      case OPCONV:
        if(!ISICON(p.vleng)||p.vleng.ci!==1||!INT(p.leftp.vtype))fatal('putch1: bad character conversion');
        t=mkaltemp(TYCHAR,ICON(1));
        putop(mkexpr(OPASSIGN,cpexpr(t),p));
        break;
      default:badop('putch1',p.opcode);
      }
      return t;
    }
    badtag('putch1',p.tag);
  }
  function putchop(p){var nc={n:0};putaddr(putch1(p,nc),false);putcomma(nc.n,TYCHAR,true)}
  function putcheq(p){
    var nc={n:0},lp=p.leftp,rp=p.rightp;
    if(rp.tag===TEXPR&&rp.opcode===OPCONCAT)putcat(lp,rp);
    else if(ISONE(lp.vleng)&&ISONE(rp.vleng)){
      putaddr(putch1(lp,nc),true);putaddr(putch1(rp,nc),true);putcomma(nc.n,TYINT,false);p2op(P_ASSIGN,PT_CHAR);
    }else{putx(call2(TYINT,'s_copy',lp,rp));putcomma(nc.n,TYINT,false)}
  }
  function putchcmp(p){
    var nc={n:0},lp=p.leftp,rp=p.rightp;
    if(ISONE(lp.vleng)&&ISONE(rp.vleng)){
      putaddr(putch1(lp,nc),true);putcomma(nc.n,TYINT,false);nc.n=0;
      putaddr(putch1(rp,nc),true);putcomma(nc.n,TYINT,false);
      p2op(ops2[p.opcode],PT_CHAR);
    }else{p.leftp=call2(TYINT,'s_cmp',lp,rp);p.rightp=ICON(0);putop(p)}
  }
  function putcat(lhs,rhs){
    var n,nc={n:0},lp,cp,ip={i:0};
    n=ncat(rhs);
    lp=mkaltmpn(n,TYLENG,null);cp=mkaltmpn(n,TYADDR,null);
    putct1(rhs,lp,cp,ip,nc);
    putx(call4(TYSUBR,'s_cat',lhs,cp,lp,mkconv(TYLONG,ICON(ip.i))));
    putcomma(nc.n,TYINT,false);
  }
  function putct1(q,lp,cp,ip,nc){
    var i,lp1,cp1;
    if(q.tag===TEXPR&&q.opcode===OPCONCAT){putct1(q.leftp,lp,cp,ip,nc);putct1(q.rightp,lp,cp,ip,nc);return}
    i=ip.i++;
    cp1=cpexpr(cp);cp1.memoffset=mkexpr(OPPLUS,cp1.memoffset,ICON(i*SZADDR));
    lp1=cpexpr(lp);lp1.memoffset=mkexpr(OPPLUS,lp1.memoffset,ICON(i*SZLENG));
    putassign(cp1,addrof(putch1(cpexpr(q),nc)));
    putassign(lp1,q.vleng);
    nc.n+=2;
  }
  function putaddr(p,indir){
    var type,type2,funct,offset,offp,o;
    if(p.tag===TERROR||(p.memoffset&&ISERROR(p.memoffset)))return;
    if(p.tag!==TADDR)badtag('putaddr',p.tag);
    type=p.vtype;type2=types2[type];funct=p.vclass===CLPROC?PTM_FTN<<2:0;
    o={p:p.memoffset?cpexpr(p.memoffset):null};
    offset=simoffset(o);offp=o.p;
    if(offp)offp=mkconv(TYINT,offp);
    if(p.vclass===CLVAR&&(p.vstg===STGBSS||p.vstg===STGEQUIV)&&SMALLVAR(p.varsize)&&offset>=-32768&&offset<=32767){
      anylocals=true;
      if(indir&&!offp)p2leaf(P_OREG,type2,offset,11,memname(p.vstg,p.memno)+'-v.'+bsslabel);
      else{
        p2reg(11,type2|PTM_PTR);
        p2leaf(P_ICON,PT_INT,offset,0,memname(p.vstg,p.memno)+'-v.'+bsslabel);
        p2op(P_PLUS,type2|PTM_PTR);
        if(offp){putx(offp);p2op(P_PLUS,type2|PTM_PTR)}
        if(indir)p2op(P_DEREF,type2);
      }
      return;
    }
    switch(p.vstg){
    case STGAUTO:
      if(indir&&!offp){p2oreg(offset,AUTOREG,type2);break}
      if(!indir&&!offp&&!offset){p2reg(AUTOREG,type2|PTM_PTR);break}
      p2reg(AUTOREG,type2|PTM_PTR);
      if(offp){putx(offp);if(offset)p2icon(offset,PT_INT)}else p2icon(offset,PT_INT);
      if(offp&&offset)p2op(P_PLUS,type2|PTM_PTR);
      p2op(P_PLUS,type2|PTM_PTR);
      if(indir)p2op(P_DEREF,type2);
      break;
    case STGARG:
      p2oreg(ARGOFFSET+p.memno,ARGREG,type2|PTM_PTR|funct);
      based();
      break;
    case STGLENG:
      if(indir)p2oreg(ARGOFFSET+p.memno,ARGREG,type2);
      else{p2reg(ARGREG,type2|PTM_PTR);p2icon(ARGOFFSET+p.memno,PT_INT);p2op(P_PLUS,type2|PTM_PTR)}
      break;
    case STGBSS:case STGINIT:case STGEXT:case STGINTR:case STGCOMMON:case STGEQUIV:case STGCONST:
      if(offp){putx(offp);putmem(p,P_ICON,offset);p2op(P_PLUS,type2|PTM_PTR);if(indir)p2op(P_DEREF,type2)}
      else putmem(p,indir?P_NAME:P_ICON,offset);
      break;
    case STGREG:if(indir)p2reg(p.memno,type2);else fatal('attempt to take address of a register');break;
    case STGPREG:
      if(indir&&!offp)p2oreg(offset,p.memno,type2);else{p2reg(p.memno,type2|PTM_PTR);based()}
      break;
    default:fatal('putaddr: bad storage '+p.vstg);
    }
    function based(){
      if(offset){p2icon(offset,PT_INT);p2op(P_PLUS,type2|PTM_PTR)}
      if(offp){putx(offp);p2op(P_PLUS,type2|PTM_PTR)}
      if(indir)p2op(P_DEREF,type2);
    }
  }
  function putmem(p,cls,offset){
    var type2=types2[p.vtype],name=memname(p.vstg,p.memno);
    if(p.vclass===CLPROC)type2|=PTM_FTN<<2;
    if(cls===P_ICON)p2leaf(P_ICON,type2|PTM_PTR,offset,0,name);
    else p2leaf(P_NAME,type2,offset,0,name);
  }
  function putcall(p){
    var arglist,charsp=[],n=0,first=true,q,fval,type,type2,ctype,indir;
    type2=types2[type=p.vtype];
    indir=p.opcode===OPCCALL;
    arglist=p.rightp?p.rightp.listp:[];
    arglist.forEach(function(q,i){
      if(indir)++n;
      else{
        if(ISCONST(q)){q=putconst(q);arglist[i]=q}
        if(ISCHAR(q)&&q.vclass!==CLPROC){charsp.push(cpexpr(q.vleng));n+=2}
        else n+=1;
      }
    });
    if(type===TYCHAR){if(ISICON(p.vleng)){fval=mkargtemp(TYCHAR,p.vleng);n+=2}else err('adjustable character function')}
    else if(ISCOMPLEX(type)){fval=mkargtemp(type,null);n+=1}
    else fval=null;
    ctype=fval?PT_INT:type2;
    putaddr(p.leftp,false);
    if(fval){
      first=false;
      putaddr(cpexpr(fval),false);
      if(type===TYCHAR){putx(mkconv(TYLENG,p.vleng));p2op(P_CM,type2)}
    }
    arglist.forEach(function(q){
      if(q.tag===TADDR&&(indir||q.vstg!==STGREG))putaddr(q,indir&&q.vtype!==TYCHAR);
      else if(ISCOMPLEX(q.vtype))putcxop(q);
      else if(ISCHAR(q))putchop(q);
      else if(!ISERROR(q)){
        if(indir)putx(q);
        else{
          var qtype=q.vtype,t=mkargtemp(qtype,q.vleng);
          putassign(cpexpr(t),q);putaddr(t,false);putcomma(1,qtype,true);
        }
      }
      if(first)first=false;else p2op(P_CM,type2);
    });
    charsp.forEach(function(l){putx(mkconv(TYLENG,l));p2op(P_CM,type2)});
    p2op(n>0?P_CALL:P_UCALL,ctype);
    return fval;
  }
  function putmnmx(p){
    var op,type,ncomma,qp,p0,sp,tp;
    type=p.vtype;
    op=p.opcode===OPMIN?OPLT:OPGT;
    p0=p.leftp.listp;
    sp=mkaltemp(type,null);tp=mkaltemp(type,null);
    qp=mkexpr(OPCOLON,cpexpr(tp),cpexpr(sp));
    qp=mkexpr(OPQUEST,mkexpr(op,cpexpr(tp),cpexpr(sp)),qp);
    qp=fixexpr(qp);
    ncomma=1;
    putassign(cpexpr(sp),p0[0]);
    for(var i=1;i<p0.length;i++){
      ++ncomma;
      putassign(cpexpr(tp),p0[i]);
      if(i+1<p0.length){++ncomma;putassign(cpexpr(sp),cpexpr(qp))}
      else putx(qp);
    }
    putcomma(ncomma,type,false);
  }
  function putcomma(n,type,indir){
    type=types2[type];if(indir)type|=PTM_PTR;
    while(--n>=0)p2op(P_COMOP,type);
  }
  function simoffset(o){
    var offset=0,prod,p=o.p,lp,rp;
    if(!p)return 0;
    if(!ISINT(p.vtype))return 0;
    if(p.tag===TEXPR&&p.opcode===OPSTAR){
      lp=p.leftp;rp=p.rightp;
      if(ISICON(rp)&&lp.tag===TEXPR&&lp.opcode===OPPLUS&&ISICON(lp.rightp)){
        p.opcode=OPPLUS;lp.opcode=OPSTAR;
        prod=Math.imul(rp.ci,lp.rightp.ci);
        lp.rightp.ci=rp.ci;rp.ci=prod;
      }
    }
    if(p.tag===TEXPR&&p.opcode===OPPLUS&&ISICON(p.rightp)){offset+=p.rightp.ci;o.p=p=p.leftp}
    if(ISCONST(p)){offset+=p.ci;o.p=null}
    return offset;
  }

  /* ---------------- stab.c: the debugger's symbol table entries (-g) ---------------- */
  var N_GSYM=0x20,N_FUN=0x24,N_STSYM=0x26,N_LCSYM=0x28,N_SLINE=0x44,N_SO=0x64,N_LSYM=0x80,N_PSYM=0xa0,N_BCOMM=0xe2,N_ECOMM=0xe4;
  var typenum=[]; /* stab.c's static: which types' entries this run of f77pass1 has written */
  function hex(n){return (n>>>0).toString(16)}
  function prstab(s,code,type,loc){
    if(!sdbflag)return;
    var locout=loc===null?'0':loc;
    if(s===null)p2pass('\t.stabn\t0x'+hex(code)+',0,0x'+hex(type)+','+locout+'\n');
    else p2pass('\t.stabs\t"'+s+'",0x'+hex(code)+',0,0x'+hex(type)+','+locout+'\n');
  }
  function linenostab(n){p2pass('\t.stabd\t0x'+hex(N_SLINE)+',0,'+n+'\n')}
  function pad2(n){n=String(n);return n.length<2?' '+n:n}
  function entrystab(p,cls){
    var et,q,s;
    switch(cls){
    case CLMAIN:
      et=writestabtype(TYSUBR);
      p2pass('\t.stabs\t"MAIN:F'+pad2(et)+'",0x'+hex(N_FUN)+',0,0,L'+p.entrylabel+'\n');
      break;
    case CLBLOCK:break;
    default:
      if(!(q=p.enamep))fatal('entrystab has no nameblock');
      s='\t.stabs\t"'+varstr(q.varname)+':F';
      if(q.vtype===TYUNKNOWN||(q.vtype===TYCHAR&&!q.vleng))s+=pad2(writestabtype(TYSUBR));
      else s+=addtypeinfo(q);
      p2pass(s+'",0x'+hex(N_FUN)+',0,0,L'+p.entrylabel+'\n');
    }
  }
  function namestab(p){
    var varname,classname,ep,ignore=false,s;
    if(!p.vdcldone)return;
    varname=varstr(p.varname);
    switch(p.vclass){
    case CLPARAM:
      if((ep=p.vparamval)&&ep.tag===TCONST){
        switch(ep.vtype){
        case TYLONG:case TYSHORT:case TYLOGICAL:case TYADDR:classname='c=i'+ep.ci;break;
        case TYREAL:case TYDREAL:classname='c=r'+dnumber(ep.cd[0]).toFixed(6);break;
        default:ignore=true;
        }
      }else ignore=true;
      break;
    case CLVAR:case CLUNKNOWN:classname=p.vstg===STGARG?'v':'V';break;
    case CLPROC:if(p.vstg===STGARG){classname='v';break}
      /* falls through */
    case CLMAIN:case CLENTRY:case CLBLOCK:ignore=true;break;
    }
    if(ignore)return;
    s='\t.stabs\t"'+varname+':'+classname+addtypeinfo(p);
    switch(p.vstg){
    case STGUNKNOWN:case STGCONST:case STGEXT:case STGINTR:case STGSTFUNCT:case STGLENG:case STGNULL:case STGREG:case STGINIT:
      if(p.vclass===CLPARAM){s+='",0x'+hex(N_LSYM)+',0,0,0\n';break}
      s+='",0x'+hex(N_LSYM)+",0,0,0 /* don't know how to calc loc for stg "+p.vstg+'*/ \n';break;
    case STGARG:s+='",0x'+hex(N_PSYM)+',0,0,'+(p.varno+ARGOFFSET)+' \n';break;
    case STGCOMMON:s+='",0x'+hex(N_GSYM)+',0,0,'+p.voffset+'\n';break;
    case STGBSS:s+='",0x'+hex(p.inlcomm?N_LCSYM:N_STSYM)+',0,0,v.'+p.varno+'\n';break;
    case STGEQUIV:s+='",0x'+hex(p.inlcomm?N_LCSYM:N_STSYM)+',0,0,'+memname(STGEQUIV,p.varno)+' + '+p.voffset+' \n';break;
    case STGAUTO:s+='",0x'+hex(N_LSYM)+',0,0,-'+p.voffset+' \n';break;
    }
    p2pass(s);
  }
  var STABNAME=['unknown','addr','integer*2','integer','real','double precision','complex','double complex','logical','char','void','error','logical*2'],
    STABLO=[0,0,-32768,-2147483648,4,8,8,16,4,0,0,0,2],STABHI=[0,-1,32767,2147483647,0,0,0,0,0,127,0,0,0];
  function writestabtype(type){
    if(type<0||type>NTYPES)badtype('writestabtype',type);
    if(type===TYLOGICAL&&tylogical===TYSHORT)type=NTYPES;
    if(typenum[type])return typenum[type];
    typenum[type]=type;
    p2pass('\t.stabs\t"'+STABNAME[type]+':t'+type+'=r'+type+';'+STABLO[type]+';'+STABHI[type]+';",0x'+hex(N_GSYM)+',0,0,0 \n');
    return typenum[type];
  }
  function getbasenum(p){
    var t=p.vclass===CLPROC&&p.vstg===STGARG?TYADDR:p.vtype;
    if(t<TYADDR||t>TYSUBR)err("can't get dbx basetype information");
    if(p.vtype===TYCHAR||p.vdim)writestabtype(TYINT);
    return writestabtype(t);
  }
  function addtypeinfo(p){ /* the type part of an entry, as text */
    var i,tnum,lb,ub,s='',d;
    if(p.tag!==TNAME)badtag('addtypeinfo',p.tag);
    if(p.vclass===CLPARAM)return '';
    tnum=getbasenum(p);
    if(p.vdim){
      for(i=p.vdim.ndim-1;i>=0;--i){
        d=p.vdim.dims[i];
        lb=d.lbaddr?'T'+d.lbaddr.memoffset.ci:String(d.lb.ci);
        ub=d.ubaddr?'T'+d.ubaddr.memoffset.ci:String(d.ub.ci);
        s+='ar'+TYINT+';'+lb+';'+ub+';';
      }
    }
    if(p.vtype===TYCHAR){
      if(!p.vleng)fatal('missing length in addtypeinfo for character variable '+p.varname);
      s+='ar'+TYINT+';1;'+(ISCONST(p.vleng)?String(p.vleng.ci):'A'+(p.vleng.memno+ARGOFFSET))+';';
    }
    return s+tnum;
  }
  function dnumber(a){var x=dval(a);return Number(x.num)/Number(x.den)}

  /* ---------------- exec.c ---------------- */
  function top(){return ctlstack[ctlstack.length-1]}
  function exif(p){
    pushctl(CTLIF);
    top().elselabel=newlabel();
    if((p=fixtype(p)).vtype!==TYLOGICAL)err('non-logical expression in IF statement');
    xif(p,top().elselabel);
  }
  function exelif(p){
    var oldelse,c=top();
    if((p=fixtype(p)).vtype!==TYLOGICAL)err('non-logical expression in IF statement');
    if(!c||c.ctltype!==CTLIF)err('elseif out of place');
    if(c.endlabel===0)c.endlabel=newlabel();
    oldelse=c.elselabel;c.elselabel=newlabel();
    xgoto(c.endlabel);xlabel(oldelse);xif(p,c.elselabel);
  }
  function exelse(){
    var c=top();
    if(!c||c.ctltype!==CTLIF)err('else out of place');
    if(c.endlabel===0)c.endlabel=newlabel();
    c.ctltype=CTLELSE;
    xgoto(c.endlabel);xlabel(c.elselabel);
  }
  function exendif(){
    var c=top();
    if(c&&c.ctltype===CTLIF){xlabel(c.elselabel);if(c.endlabel)xlabel(c.endlabel);popctl()}
    else if(c&&c.ctltype===CTLELSE){xlabel(c.endlabel);popctl()}
    else err('endif out of place');
  }
  function pushctl(code){ctlstack.push({ctltype:code,endlabel:0,elselabel:0,doposlabel:0,doneglabel:0,dolabel:0,donamep:null,domax:null,dostep:null,dostepsign:0});++blklevel}
  function popctl(){if(!ctlstack.length)fatal('control stack empty');ctlstack.pop();--blklevel}
  function poplab(){
    labeltab.forEach(function(lp){
      if(lp.labdefined){if(lp.blklevel>blklevel)lp.labinacc=true}
      else if(lp.blklevel>blklevel)lp.blklevel=blklevel;
    });
  }
  function exgoto(lab){xgoto(lab.labelno)}
  function exequals(lp,rp){
    var np;
    if(lp.tag!==TPRIM)err('assignment to a non-variable');
    else if(lp.namep.vclass!==CLVAR&&lp.argsp){
      if(parstate>=INEXEC)err('undimensioned array or statement function out of order');
      else mkstfunct(lp,rp);
    }else{
      np=lp.namep;
      if(np.vclass===CLPROC&&np.vprocclass===PTHISPROC&&proctype===TYSUBR)err('assignment to a subroutine name');
      if(parstate<INDATA)enddcl();
      parstate=INEXEC;
      var rr=fixtype(rp);xeq(mklhs(lp),rr); /* pcc evaluates the arguments right to left */
    }
  }
  function mkstfunct(lp,rp){
    var np,args;
    if(parstate<INDATA){enddcl();parstate=INDATA}
    np=lp.namep;
    if(np.vclass===CLUNKNOWN)np.vclass=CLPROC;else err('redeclaration of statement function');
    np.vprocclass=PSTFUNCT;np.vstg=STGSTFUNCT;
    impldcl(np);
    args=lp.argsp?lp.argsp.listp:[];
    np.vstfdesc={args:args.map(function(p){
      if(p.tag!==TPRIM||p.argsp||p.fcharp||p.lcharp)err('non-variable argument in statement function definition');
      vardcl(p.namep);return p.namep;
    }),rhs:rp};
  }
  function excall(name,args,nstars,labels){
    var p;
    if(name.vdcldone){
      if(name.vclass!==CLPROC&&name.vclass!==CLENTRY)err('call to non-subroutine');
      else if(name.vtype!==TYSUBR)err('subroutine invocation of function');
    }
    settype(name,TYSUBR,0);
    p=mkfunct(mkprim(name,args,null));
    p.vtype=p.leftp.vtype=TYINT;
    if(nstars>0){if(optimflag)optbuff(SKCMGOTO,p,nstars,labels);else putcmgo(p,nstars,labels)}
    else if(optimflag)optbuff(SKCALL,p,0,0);else putexpr(p);
  }
  function exstop(stop,p){
    var q;
    if(p){
      if(!ISCONST(p))err('pause/stop argument must be constant');
      else if(ISINT(p.vtype)){
        q=convic(p.ci);
        if(q.length>0){p.ccp=q;p.vtype=TYCHAR;p.vleng=ICON(q.length)}else p=mkstrcon(0,'');
      }else if(p.vtype!==TYCHAR)err('pause/stop argument must be integer or string');
    }else p=mkstrcon(0,'');
    if(optimflag)optbuff(stop?SKSTOP:SKPAUSE,p,0,0);
    else putexpr(call1(TYSUBR,stop?'s_stop':'s_paus',p));
  }
  var VARSTEP=0,POSSTEP=1,NEGSTEP=2;
  function exdo(range,spec){
    var p,q,q1,np,i,dotype,incsign,dovarp,dostgp,par=[],cst=[],c;
    pushctl(CTLDO);c=top();
    dorange=c.dolabel=range;
    np=spec[0];c.donamep=null;
    if(np.vdovar)err('nested loops with variable '+np.varname);
    dovarp=mkplace(np);dotype=dovarp.vtype;
    if(!ONEOF(dotype,MSKINT|MSKREAL))err('bad type on DO variable');
    for(i=0;i+1<spec.length&&i<3;i++){
      q=spec[i+1];
      p=fixtype(cpexpr(q));
      if(!ONEOF(p.vtype,MSKINT|MSKREAL))err('bad type on DO parameter');
      cst[i]=ISCONST(q)?mkconv(dotype,q):null;
      par[i]=mkconv(dotype,p);
    }
    if(i<2)err('too few DO parameters');
    if(spec.length>4)err('too many DO parameters');
    if(i===2){par[2]=ICON(1);cst[2]=ICON(1)}
    c.donamep=np;np.vdovar=true;
    if(!optimflag&&enregister(np)){dostgp=dovarp;dovarp=mkplace(np)}else dostgp=null;
    c.endlabel=newlabel();c.dobodylabel=newlabel();c.doposlabel=newlabel();c.doneglabel=newlabel();
    c.domax=cst[1]?par[1]:mktemp(dotype,null);
    if(cst[2]){
      c.dostep=par[2];
      if((incsign=conssgn(cst[2]))===0)err('zero DO increment');
      c.dostepsign=incsign>0?POSSTEP:NEGSTEP;
    }else{c.dostep=mktemp(dotype,null);c.dostepsign=VARSTEP}
    var doslot=optimflag?optbuff(SKDOHEAD,null,0,c):null;
    if(cst[1]&&cst[0]&&c.dostepsign!==VARSTEP){
      xeq(cpexpr(dovarp),cpexpr(par[0]));
      if(!onetripflag){
        q=mkexpr(OPMINUS,cpexpr(cst[1]),cpexpr(cst[0]));
        if(incsign*conssgn(q)===-1)xgoto(c.endlabel);
      }
    }else if(c.dostepsign!==VARSTEP&&!onetripflag){
      if(cst[1])q=cpexpr(c.domax);else q=mkexpr(OPASSIGN,cpexpr(c.domax),par[1]);
      q1=mkexpr(OPASSIGN,cpexpr(dovarp),par[0]);
      q=mkexpr(c.dostepsign===POSSTEP?OPGE:OPLE,q,q1);
      xif(q,c.endlabel);
    }else{
      if(!cst[1])xeq(cpexpr(c.domax),par[1]);
      q=par[0];
      if(!onetripflag)q=mkexpr(OPMINUS,q,mkexpr(OPASSIGN,cpexpr(c.dostep),par[2]));
      xeq(cpexpr(dovarp),q);
      if(onetripflag&&c.dostepsign===VARSTEP)xeq(cpexpr(c.dostep),par[2]);
    }
    if(c.dostepsign===VARSTEP){
      if(onetripflag)xgoto(c.dobodylabel);
      else xif(mkexpr(OPGE,cpexpr(c.dostep),ICON(0)),c.doneglabel);
      xlabel(c.doposlabel);
      var incr=mkexpr(OPPLUSEQ,cpexpr(dovarp),cpexpr(c.dostep));
      xif(mkexpr(OPLE,incr,cpexpr(c.domax)),c.endlabel);
    }
    xlabel(c.dobodylabel);
    if(dostgp)xeq(dostgp,dovarp);
    if(optimflag)doslot.nullslot=optbuff(SKNULL,null,0,0);
  }
  function enddo(here){
    var c,np,ap,rv,t;
    while(here===dorange){
      c=top();
      while(c.ctltype===CTLIF||c.ctltype===CTLELSE){err('missing endif')}
      if((np=c.donamep)){
        rv=mkplace(np);
        t=mkexpr(OPPLUSEQ,cpexpr(rv),cpexpr(c.dostep));
        var doslot=optimflag?optbuff(SKENDDO,null,0,c):null;
        if(c.dostepsign===VARSTEP){
          xif(mkexpr(OPLE,cpexpr(c.dostep),ICON(0)),c.doposlabel);
          xlabel(c.doneglabel);
          xif(mkexpr(OPLT,t,c.domax),c.dobodylabel);
        }else xif(mkexpr(c.dostepsign===POSSTEP?OPGT:OPLT,t,c.domax),c.dobodylabel);
        xlabel(c.endlabel);
        if((ap=memversion(np)))xeq(ap,rv);
        if(!optimflag)deregister(c.donamep);
        c.donamep.vdovar=false;
        if(optimflag)doslot.nullslot=optbuff(SKNULL,null,0,0);
      }
      popctl();poplab();
      dorange=0;
      for(var i=ctlstack.length-1;i>=0;--i)if(ctlstack[i].ctltype===CTLDO){dorange=ctlstack[i].dolabel;break}
    }
  }
  function exassign(vname,labelval){
    var p=mkplace(vname);
    if(p.vtype===TYSHORT)err('insufficient precision in ASSIGN variable');
    else if(!ONEOF(p.vtype,MSKINT|MSKADDR))err('noninteger assign variable');
    else if(optimflag)optbuff(SKASSIGN,p,labelval.labelno,0);
    else puteq(p,intrconv(p.vtype,mkaddcon(labelval.labelno)));
  }
  function exarif(expr,neglab,zerlab,poslab){
    var lm=neglab.labelno,lz=zerlab.labelno,lp=poslab.labelno;
    expr=fixtype(expr);
    if(!ONEOF(expr.vtype,MSKINT|MSKREAL))err('invalid type of arithmetic if expression');
    if(lm===lz)exar2(OPLE,expr,lm,lp);
    else if(lm===lp)exar2(OPNE,expr,lm,lz);
    else if(lz===lp)exar2(OPGE,expr,lz,lm);
    else if(optimflag)optbuff(SKARIF,expr,0,[neglab,zerlab,poslab]);
    else prarif(expr,lm,lz,lp);
  }
  function exar2(op,e,l1,l2){xif(mkexpr(op,e,ICON(0)),l2);xgoto(l1)}
  function exreturn(p){
    if(p&&(proctype!==TYSUBR||procclass!==CLPROC))err('alternate return in nonsubroutine');
    if(optimflag)optbuff(SKRETURN,p||null,p?retlabel:proctype===TYSUBR?ret0label:retlabel,0);
    else if(p){putforce(TYINT,p);putgoto(retlabel)}
    else putgoto(proctype===TYSUBR?ret0label:retlabel);
  }
  function exasgoto(labvar){
    var p=mkplace(labvar);
    if(!ISINT(p.vtype))err('assigned goto variable must be integer');
    if(optimflag)optbuff(SKASGOTO,p,0,0);else putbranch(p);
  }

  /* ---------------- io.c ---------------- */
  var IOSUNIT=1,IOSFMT=2,IOSERR=3,IOSEND=4,IOSIOSTAT=5,IOSREC=6,IOSRECL=7,IOSFILE=8,IOSSTATUS=9,IOSACCESS=10,IOSFORM=11,IOSBLANK=12,
    IOSEXISTS=13,IOSOPENED=14,IOSNUMBER=15,IOSNAMED=16,IOSNAME=17,IOSSEQUENTIAL=18,IOSDIRECT=19,IOSFORMATTED=20,IOSUNFORMATTED=21,
    IOSNEXTREC=22,NIOS=22,IOALL=0o7777;
  var ioc=[['',0],['unit',IOALL],['fmt',M(IOREAD)|M(IOWRITE)],['err',IOALL],['end',M(IOREAD)],['iostat',IOALL],['rec',M(IOREAD)|M(IOWRITE)],
    ['recl',M(IOOPEN)|M(IOINQUIRE)],['file',M(IOOPEN)|M(IOINQUIRE)],['status',M(IOOPEN)|M(IOCLOSE)],['access',M(IOOPEN)|M(IOINQUIRE)],
    ['form',M(IOOPEN)|M(IOINQUIRE)],['blank',M(IOOPEN)|M(IOINQUIRE)],['exist',M(IOINQUIRE)],['opened',M(IOINQUIRE)],['number',M(IOINQUIRE)],
    ['named',M(IOINQUIRE)],['name',M(IOINQUIRE)],['sequential',M(IOINQUIRE)],['direct',M(IOINQUIRE)],['formatted',M(IOINQUIRE)],
    ['unformatted',M(IOINQUIRE)],['nextrec',M(IOINQUIRE)]];
  var SZFLAG=4,SZIOINT=4,MAXIO=SZFLAG+10*SZIOINT+15*SZADDR;
  var XERR=0,XUNIT=SZFLAG,XEND=SZFLAG+SZIOINT,XFMT=2*SZFLAG+SZIOINT,XREC=2*SZFLAG+SZIOINT+SZADDR,XRLEN=2*SZFLAG+2*SZADDR,
    XRNUM=2*SZFLAG+2*SZADDR+SZIOINT,XIERR=0,XIUNIT=SZFLAG,XIEND=SZFLAG+SZADDR,XIFMT=2*SZFLAG+SZADDR,XIRLEN=2*SZFLAG+2*SZADDR,
    XIRNUM=2*SZFLAG+2*SZADDR+SZIOINT,XIREC=2*SZFLAG+2*SZADDR+2*SZIOINT,XFNAME=SZFLAG+SZIOINT,XFNAMELEN=SZFLAG+SZIOINT+SZADDR,
    XSTATUS=SZFLAG+2*SZIOINT+SZADDR,XACCESS=SZFLAG+2*SZIOINT+2*SZADDR,XFORMATTED=SZFLAG+2*SZIOINT+3*SZADDR,
    XRECLEN=SZFLAG+2*SZIOINT+4*SZADDR,XBLANK=SZFLAG+3*SZIOINT+4*SZADDR,XCLSTATUS=SZFLAG+SZIOINT,XFILE=SZFLAG+SZIOINT,
    XFILELEN=SZFLAG+SZIOINT+SZADDR,XEXISTS=SZFLAG+2*SZIOINT+SZADDR,XOPEN=SZFLAG+2*SZIOINT+2*SZADDR,XNUMBER=SZFLAG+2*SZIOINT+3*SZADDR,
    XNAMED=SZFLAG+2*SZIOINT+4*SZADDR,XNAME=SZFLAG+2*SZIOINT+5*SZADDR,XNAMELEN=SZFLAG+2*SZIOINT+6*SZADDR,
    XQACCESS=SZFLAG+3*SZIOINT+6*SZADDR,XQACCLEN=SZFLAG+3*SZIOINT+7*SZADDR,XSEQ=SZFLAG+4*SZIOINT+7*SZADDR,
    XSEQLEN=SZFLAG+4*SZIOINT+8*SZADDR,XDIRECT=SZFLAG+5*SZIOINT+8*SZADDR,XDIRLEN=SZFLAG+5*SZIOINT+9*SZADDR,
    XFORM=SZFLAG+6*SZIOINT+9*SZADDR,XFORMLEN=SZFLAG+6*SZIOINT+10*SZADDR,XFMTED=SZFLAG+7*SZIOINT+10*SZADDR,
    XFMTEDLEN=SZFLAG+7*SZIOINT+11*SZADDR,XUNFMT=SZFLAG+8*SZIOINT+11*SZADDR,XUNFMTLEN=SZFLAG+8*SZIOINT+12*SZADDR,
    XQRECL=SZFLAG+9*SZIOINT+12*SZADDR,XNEXTREC=SZFLAG+9*SZIOINT+13*SZADDR,XQBLANK=SZFLAG+9*SZIOINT+14*SZADDR,
    XQBLANKLEN=SZFLAG+9*SZIOINT+15*SZADDR;
  var UNFORMATTED=0,FORMATTED=1,LISTDIRECTED=2,NAMEDIRECTED=3;
  var V=[],iostmt,nioctl,ioformatted,ioendlab,ioerrlab,endbit,errbit,jumplab,skiplab,statstruct=false,blklen,ioroutine;
  iodata=[];
  function fmtstmt(lp){
    if(!lp)err('unlabeled format statement');
    if(lp.labtype===LABUNKNOWN)lp.labtype=LABFORMAT;
    else if(lp.labtype!==LABFORMAT)err('bad format number');
    return lp.labelno;
  }
  function startioctl(){inioctl=true;nioctl=0;ioformatted=UNFORMATTED;for(var i=1;i<=NIOS;i++)V[i]=null}
  function endioctl(){
    var p;
    inioctl=false;
    ioerrlab=ioendlab=skiplab=jumplab=0;
    if((p=V[IOSEND])){if(ISICON(p))ioendlab=execlab(p.ci).labelno;else err('bad end= clause')}
    if((p=V[IOSERR])){if(ISICON(p))ioerrlab=execlab(p.ci).labelno;else err('bad err= clause')}
    if(V[IOSIOSTAT]&&(V[IOSIOSTAT].tag!==TADDR||!ISINT(V[IOSIOSTAT].vtype)))err('iostat must be an integer variable');
    if(iostmt===IOREAD){
      if(V[IOSIOSTAT]){if(ioerrlab&&ioendlab&&ioerrlab===ioendlab)jumplab=ioerrlab;else skiplab=jumplab=newlabel()}
      else{
        if(ioerrlab&&ioendlab&&ioerrlab!==ioendlab){V[IOSIOSTAT]=mktemp(TYINT,null);skiplab=jumplab=newlabel()}
        else jumplab=ioerrlab?ioerrlab:ioendlab;
      }
    }else if(iostmt===IOWRITE){
      if(V[IOSIOSTAT]&&!ioerrlab)skiplab=jumplab=newlabel();else jumplab=ioerrlab;
    }else jumplab=ioerrlab;
    endbit=V[IOSIOSTAT]!==null||ioendlab!==0;
    errbit=V[IOSIOSTAT]!==null||ioerrlab!==0;
    if(iostmt!==IOREAD&&iostmt!==IOWRITE){
      if(ioblkp===null)ioblkp=autovar(Math.floor((MAXIO+SZIOINT-1)/SZIOINT),TYLONG,null);
      ioset(TYLONG,XERR,ICON(errbit?1:0));
    }
    switch(iostmt){
    case IOOPEN:dofopen();break;case IOCLOSE:dofclose();break;case IOINQUIRE:dofinquire();break;
    case IOBACKSPACE:dofmove('f_back');break;case IOREWIND:dofmove('f_rew');break;case IOENDFILE:dofmove('f_end');break;
    case IOREAD:case IOWRITE:startrw();break;
    }
  }
  function iocname(name){
    var found=0,mask=M(iostmt);
    for(var i=1;i<=NIOS;i++)if(name===ioc[i][0]){if(ioc[i][1]&mask)return i;found=i}
    err(found?'invalid control '+name+' for statement':'unknown iocontrol '+name);
  }
  function ioclause(n,p){
    ++nioctl;
    if(n===0){
      if(nioctl>IOSFMT||(nioctl>IOSUNIT&&!(iostmt===IOREAD||iostmt===IOWRITE)))err('illegal positional iocontrol');
      n=nioctl;
    }
    if(p===null){
      if(n===IOSUNIT)p=ICON(iostmt===IOREAD?5:6);
      else if(n!==IOSFMT)err('illegal * iocontrol');
    }
    if(n===IOSFMT)ioformatted=p===null?LISTDIRECTED:FORMATTED;
    if(V[n]===null){
      p=cpexpr(p);
      if(n!==IOSFMT&&(n!==IOSUNIT||(p!==null&&p.vtype!==TYCHAR)))p=fixtype(p);
      if(p!==null&&ISCONST(p)&&p.vtype===TYCHAR)p=putconst(p);
      V[n]=p;
    }else err('iocontrol '+ioc[n][0]+' repeated');
  }
  function doio(list){
    if(ioformatted===NAMEDIRECTED){if(list&&list.length)err('no I/O list allowed in NAMELIST read/write')}
    else{doiolist(list||[]);ioroutine='e'+ioroutine.slice(1);putiocall(call0(TYINT,ioroutine))}
  }
  function doiolist(p0){
    p0.forEach(function(q){
      var qe,qn,tp,range;
      if(q.tag===TIMPLDO){exdo(range=newlabel(),q.impdospec);doiolist(q.datalist);enddo(range);return}
      if(q.tag===TPRIM&&!q.argsp&&q.namep.vdim){
        vardcl(qn=q.namep);
        if(qn.vdim.nelt)putio(fixtype(cpexpr(qn.vdim.nelt)),mkscalar(qn));else err('attempt to i/o array of unknown size');
      }else if(q.tag===TPRIM&&!q.argsp&&(qe=memversion(q.namep)))putio(ICON(1),qe);
      else if((qe=fixtype(cpexpr(q))).tag===TADDR)putio(ICON(1),qe);
      else if(qe.vtype!==TYERROR){
        if(iostmt===IOWRITE){
          var qvl=null;
          if(ISCHAR(qe)){qvl=cpexpr(qe.vleng);tp=mktemp(qe.vtype,ICON(lencat(qe)))}
          else tp=mktemp(qe.vtype,qe.vleng);
          xeq(cpexpr(tp),qe);
          if(qvl)tp.vleng=qvl;
          putio(ICON(1),tp);
        }else err('non-left side in READ list');
      }
    });
  }
  function putio(nelt,addr){
    var type=addr.vtype,q;
    if(ioformatted!==LISTDIRECTED&&ISCOMPLEX(type)){nelt=mkexpr(OPSTAR,ICON(2),nelt);type-=TYCOMPLEX-TYREAL}
    if(type!==TYCHAR){addr.vtype=TYCHAR;addr.vleng=ICON(typesizeL[type])}
    nelt=fixtype(mkconv(TYLENG,nelt));
    if(ioformatted===LISTDIRECTED)q=call3(TYINT,'do_lio',mkconv(TYLONG,ICON(type)),nelt,addr);
    else q=call2(TYINT,ioformatted===FORMATTED?'do_fio':'do_uio',nelt,addr);
    putiocall(q);
  }
  function endio(){
    if(skiplab){
      xlabel(skiplab);
      if(ioendlab)xioif(mkexpr(OPGE,cpexpr(V[IOSIOSTAT]),ICON(0)),ioendlab);
      if(ioerrlab)xioif(mkexpr(iostmt===IOREAD||iostmt===IOWRITE?OPLE:OPEQ,cpexpr(V[IOSIOSTAT]),ICON(0)),ioerrlab);
    }
  }
  function putiocall(q){
    if(V[IOSIOSTAT]){q.vtype=TYINT;q=fixexpr(mkexpr(OPASSIGN,cpexpr(V[IOSIOSTAT]),q))}
    if(jumplab)xioif(mkexpr(OPEQ,q,ICON(0)),jumplab);
    else if(optimflag)optbuff(SKEQ,q,0,0);
    else putexpr(q);
  }
  function xioif(p,l){if(optimflag)optbuff(SKIOIFN,p,l,0);else putif(p,l)}
  function startrw(){
    var p,np,unitp,fmtp,recp,tioblkp,nump,k,intfile=false,sequential=true,varfmt=true;
    statstruct=true;
    if((p=V[IOSUNIT])){
      if(ISINT(p.vtype))unitp=cpexpr(p);
      else if(p.vtype===TYCHAR){
        intfile=true;
        if(p.tag===TPRIM&&!p.argsp&&(np=p.namep).vdim){
          vardcl(np);
          if(np.vdim.nelt){nump=cpexpr(np.vdim.nelt);if(!ISCONST(nump))statstruct=false}
          else err('attempt to use internal unit array of unknown size');
          unitp=mkscalar(np);
        }else{nump=ICON(1);unitp=fixtype(cpexpr(p))}
        if(!isstatic(unitp))statstruct=false;
      }else err('bad unit specifier type');
    }else err('bad unit specifier');
    if((p=V[IOSREC])){if(ISINT(p.vtype)){recp=cpexpr(p);sequential=false}else err('bad REC= clause')}
    else recp=null;
    fmtp=null;
    endfmt:if((p=V[IOSFMT])){
      if(p.tag===TPRIM&&!p.argsp){
        np=p.namep;
        if(np.vclass===CLNAMELIST){ioformatted=NAMEDIRECTED;fmtp=fixtype(cpexpr(p));break endfmt}
        vardcl(np);
        if(np.vdim){if(!ONEOF(np.vstg,MSKSTATIC))statstruct=false;fmtp=mkscalar(np);break endfmt}
        if(ISINT(np.vtype)){statstruct=false;varfmt=false;fmtp=fixtype(cpexpr(p));break endfmt}
      }
      p=V[IOSFMT]=fixtype(p);
      if(p.vtype===TYCHAR){
        if(p.tag===TCONST)p=putconst(p);
        if(!isstatic(p))statstruct=false;
        fmtp=cpexpr(p);
      }else if(ISICON(p)){
        if((k=fmtstmt(mklabel(p.ci)))>0){fmtp=mkaddcon(k);varfmt=false}else ioformatted=UNFORMATTED;
      }else err('bad format descriptor');
    }
    if(intfile&&ioformatted===UNFORMATTED)err('unformatted internal I/O not allowed');
    if(!sequential&&ioformatted===LISTDIRECTED)err('direct list-directed I/O not allowed');
    if(!sequential&&ioformatted===NAMEDIRECTED)err('direct namelist I/O not allowed');
    if(optimflag&&fmtp&&ISCONST(fmtp))fmtp=putconst(fmtp);
    if(statstruct){
      tioblkp=ioblkp;
      ioblkp=newaddr();ioblkp.vtype=TYLONG;ioblkp.vclass=CLVAR;ioblkp.vstg=STGINIT;ioblkp.memno=++lastvarno;ioblkp.memoffset=ICON(0);
      blklen=intfile?XIREC+SZIOINT:sequential?XFMT+SZADDR:XRNUM+SZIOINT;
      iodata.unshift({blkno:ioblkp.memno,len:blklen,olist:[]});
    }else if(ioblkp===null)ioblkp=autovar(Math.floor((MAXIO+SZIOINT-1)/SZIOINT),TYLONG,null);
    ioset(TYLONG,XERR,ICON(errbit?1:0));
    if(iostmt===IOREAD)ioset(TYLONG,intfile?XIEND:XEND,ICON(endbit?1:0));
    if(intfile){
      ioset(TYLONG,XIRNUM,nump);
      ioseta(XIUNIT,cpexpr(unitp));
      ioset(TYLONG,XIRLEN,cpexpr(unitp.vleng));
    }else ioset(TYLONG,XUNIT,unitp);
    if(recp)ioset(TYLONG,intfile?XIREC:XREC,recp);
    if(varfmt)ioseta(intfile?XIFMT:XFMT,fmtp);
    else ioset(TYADDR,intfile?XIFMT:XFMT,fmtp);
    ioroutine='s_'+(iostmt===IOREAD?'r':'w')+(sequential?'s':'d')+'ufln'.charAt(ioformatted)+(intfile?'i':'e');
    putiocall(call1(TYINT,ioroutine,cpexpr(ioblkp)));
    if(statstruct){ioblkp=tioblkp;statstruct=false}
  }
  function dofopen(){
    var p;
    if((p=V[IOSUNIT])&&ISINT(p.vtype))ioset(TYLONG,XUNIT,cpexpr(p));else err('bad unit in open');
    if((p=V[IOSFILE])){if(p.vtype===TYCHAR)ioset(TYLONG,XFNAMELEN,cpexpr(p.vleng));else err('bad file in open')}
    iosetc(XFNAME,p);
    if((p=V[IOSRECL])){if(ISINT(p.vtype))ioset(TYLONG,XRECLEN,cpexpr(p));else err('bad recl')}
    else ioset(TYLONG,XRECLEN,ICON(0));
    iosetc(XSTATUS,V[IOSSTATUS]);iosetc(XACCESS,V[IOSACCESS]);iosetc(XFORMATTED,V[IOSFORM]);iosetc(XBLANK,V[IOSBLANK]);
    putiocall(call1(TYINT,'f_open',cpexpr(ioblkp)));
  }
  function dofclose(){
    var p;
    if((p=V[IOSUNIT])&&ISINT(p.vtype)){ioset(TYLONG,XUNIT,cpexpr(p));iosetc(XCLSTATUS,V[IOSSTATUS]);putiocall(call1(TYINT,'f_clos',cpexpr(ioblkp)))}
    else err('bad unit in close statement');
  }
  function dofinquire(){
    var p;
    if((p=V[IOSUNIT])){if(V[IOSFILE])err('inquire by unit or by file, not both');ioset(TYLONG,XUNIT,cpexpr(p))}
    else if(!V[IOSFILE])err('must inquire by unit or by file');
    iosetlc(IOSFILE,XFILE,XFILELEN);iosetip(IOSEXISTS,XEXISTS);iosetip(IOSOPENED,XOPEN);iosetip(IOSNUMBER,XNUMBER);
    iosetip(IOSNAMED,XNAMED);iosetlc(IOSNAME,XNAME,XNAMELEN);iosetlc(IOSACCESS,XQACCESS,XQACCLEN);iosetlc(IOSSEQUENTIAL,XSEQ,XSEQLEN);
    iosetlc(IOSDIRECT,XDIRECT,XDIRLEN);iosetlc(IOSFORM,XFORM,XFORMLEN);iosetlc(IOSFORMATTED,XFMTED,XFMTEDLEN);
    iosetlc(IOSUNFORMATTED,XUNFMT,XUNFMTLEN);iosetip(IOSRECL,XQRECL);iosetip(IOSNEXTREC,XNEXTREC);iosetlc(IOSBLANK,XQBLANK,XQBLANKLEN);
    putiocall(call1(TYINT,'f_inqu',cpexpr(ioblkp)));
  }
  function dofmove(sub){
    var p;
    if((p=V[IOSUNIT])&&ISINT(p.vtype)){ioset(TYLONG,XUNIT,cpexpr(p));putiocall(call1(TYINT,sub,cpexpr(ioblkp)))}
    else err('bad unit in I/O motion statement');
  }
  function ioset(type,offset,p){
    var q=cpexpr(ioblkp),op;
    q.vtype=type;
    q.memoffset=fixtype(mkexpr(OPPLUS,q.memoffset,ICON(offset)));
    if(statstruct&&ISCONST(p)){
      if(!ISICON(q.memoffset))fatal('badoffset in ioset');
      op=mkiodata(q.memno,q.memoffset.ci,blklen);
      if(op.tag)fatal('badoffset in ioset');
      if(type===TYADDR){op.tag='label';op.label=p.ci}
      else{op.tag='data';var c=mkconst(type);consconv(type,c,p.vtype,p);op.ci=c.ci;op.type=type}
    }else xeq(q,p);
  }
  function iosetc(offset,p){
    if(p===null||p===undefined)ioset(TYADDR,offset,ICON(0));
    else if(p.vtype===TYCHAR)ioset(TYADDR,offset,addrof(cpexpr(p)));
    else err('non-character control clause');
  }
  function ioseta(offset,p){
    var op;
    if(statstruct){
      op=mkiodata(ioblkp.memno,offset,blklen);
      if(op.tag)fatal('bad offset in ioseta');
      if(!p)op.tag='null';
      else if(p.tag===TADDR){op.tag='addr';op.stg=p.vstg;op.memno=p.memno;op.aoff=p.memoffset.ci}
      else badtag('ioseta',p.tag);
    }else ioset(TYADDR,offset,p?addrof(p):ICON(0));
  }
  function iosetip(i,offset){
    var p;
    if((p=V[i])){
      if(p.tag===TADDR&&ONEOF(p.vtype,M(TYLONG)|M(TYLOGICAL)))ioset(TYADDR,offset,addrof(cpexpr(p)));
      else err('impossible inquire parameter '+ioc[i][0]);
    }else ioset(TYADDR,offset,ICON(0));
  }
  function iosetlc(i,offp,offl){
    var p;
    if((p=V[i])&&p.vtype===TYCHAR)ioset(TYLONG,offl,cpexpr(p.vleng));
    iosetc(offp,p);
  }
  function mkiodata(blkno,offset,len){
    var t=null,i;
    for(i=0;i<iodata.length;i++)if(iodata[i].blkno===blkno){t=iodata[i];break}
    if(!t){t={blkno:blkno,len:0,olist:[]};iodata.unshift(t)}
    if(len>t.len)t.len=len;
    for(i=0;i<t.olist.length;i++){
      if(t.olist[i].offset===offset)return t.olist[i];
      if(t.olist[i].offset>offset)break;
    }
    var o={offset:offset,tag:null};t.olist.splice(i,0,o);return o;
  }
  function outiodata(){
    iodata.forEach(function(p){
      pralign(ALIDOUBLE);
      initf('v.'+p.blkno+':');
      var clen=0;
      p.olist.forEach(function(op){
        if(clen>op.offset)fatal('overlapping i/o fields in outolist');
        if(clen<op.offset){prspace(op.offset-clen);clen=op.offset}
        switch(op.tag){
        case 'data':prconi(initf,op.type,op.ci);clen+=typesizeL[op.type];break;
        case 'label':prcona(initf,op.label);clen+=typesizeL[TYADDR];break;
        case 'addr':praddr(initf,op.stg,op.memno,op.aoff);clen+=typesizeL[TYADDR];break;
        case 'null':praddr(initf,STGNULL,0,0);clen+=typesizeL[TYADDR];break;
        default:badtag('outolist',op.tag);
        }
      });
      if(clen>p.len)fatal('offset too large in outolist');
      if(clen<p.len)prspace(p.len-clen);
    });
    iodata=[];
  }

  /* ---------------- fmt.c and setfmt.c: a FORMAT compiled into the program, after its text ---------------- */
  var GLITCH='\u0002';
  function pars_f(s){
    var syl=[],parenlvl=0,revloc=0,fmt_strings=false,pos=0,bad=false;
    function c(i){return s.charAt(i===undefined?pos:i)}
    function lc(i){return c(i).toLowerCase()}
    function isdig(ch){return ch>='0'&&ch<='9'}
    function skip(){while(c()===' ')pos++}
    function op_gen(a,b,cc,rep){syl.push([a,b,cc,rep]);return syl.length-1}
    function gt_num(){var m=0,any=false;skip();while(isdig(c())||c()===' '){if(isdig(c())){m=10*m+(+c());any=true}pos++}return any?m:1}
    function f_s(curloc){
      skip();
      if(c()!=='('){pos++;return false}
      pos++;
      if(parenlvl++===1)revloc=curloc;
      op_gen(1,curloc,0,0);
      if(!f_list())return false;
      skip();return true;
    }
    function f_list(){
      while(pos<s.length){
        skip();
        if(!i_tem())return false;
        skip();
        if(c()===',')pos++;
        else if(c()===')'){
          if(--parenlvl===0)op_gen(2,revloc,0,0);else op_gen(3,0,0,0);
          pos++;return true;
        }
      }
      return false;
    }
    function i_tem(){
      var n,save;
      if(c()===')')return true;
      n=ne_d();if(n===1)return true;if(n===0)return false;
      n=e_d();if(n===1)return true;if(n===0)return false;
      n=gt_num();
      if(n===0)return false;
      var curloc=op_gen(6,n,0,0);
      return f_s(curloc);
    }
    function ne_d(){
      var n,x,sign=0,pp1,pp2,start=pos;
      switch(lc()){
      case ':':op_gen(16,10,0,0);break;
      case '$':op_gen(34,0,0,0);break;
      case 'b':
        if(lc(pos+1)==='n'){pos++;op_gen(21,0,0,0)}else if(lc(pos+1)==='z'){pos++;op_gen(21,1,0,0)}else op_gen(22,0,0,0);
        break;
      case 's':
        if(lc(pos+1)==='p'){pos++;x=18;pp1=1;pp2=1}else if(lc(pos+1)==='u'){pos++;x=35;pp1=0;pp2=0}
        else if(lc(pos+1)==='s'){pos++;x=19;pp1=0;pp2=1}else{x=17;pp1=0;pp2=1}
        op_gen(x,pp1,pp2,0);break;
      case '/':op_gen(5,0,0,0);break;
      case '-':sign=1;
        /* falls through */
      case '+':if(lc()==='-'||lc()==='+')pos++;
        /* falls through */
      case '0':case '1':case '2':case '3':case '4':case '5':case '6':case '7':case '8':case '9':
        n=gt_num();
        switch(lc()){
        case 'p':if(sign)n=-n;op_gen(20,n,0,0);break;
        case 'r':if(n<=1){pos--;return 0}op_gen(33,n,0,0);break;
        case 't':op_gen(15,0,n,0);break;
        case 'x':op_gen(4,n,0,0);break;
        case 'h':op_gen(12,n,pos+1,0);pos+=n;fmt_strings=true;break;
        default:pos=start;return -1;
        }
        break;
      case GLITCH:case '"':case "'":
        op_gen(11,pos,0,0);
        var q=c();pos++;
        for(;pos<s.length;pos++){if(c()===q&&c(++pos)!==q)break}
        fmt_strings=true;
        return 1;
      case 't':
        if(lc(pos+1)==='l'){pos++;x=13}else if(lc(pos+1)==='r'){pos++;x=14}else x=12+3;
        if(isdig(c(pos+1))){pos++;n=gt_num();pos--}else n=0;
        op_gen(x,n,1,0);break;
      case 'x':op_gen(4,1,0,0);break;
      case 'p':op_gen(20,0,0,0);break;
      case 'r':op_gen(33,10,1,0);break;
      default:return -1;
      }
      pos++;
      return 1;
    }
    function e_d(){
      var n,w,d,e,x=0,rep,sv=pos,ch;
      rep=gt_num();
      if(rep===0){pos--;return 0}
      ch=lc();pos++;
      switch(ch){
      case 'd':case 'e':case 'g':
        w=gt_num();if(w===0){pos--;return 0}
        if(c()==='.'){pos++;d=gt_num()}else d=0;
        if(lc()==='e'||c()==='.'){
          pos++;e=gt_num();
          if(e===0||e>127||d>127){pos--;return 0}
          n=ch==='e'?25:ch==='d'?27:29;
          op_gen(n,w,d+(e<<8),rep);
        }else{n=ch==='e'?24:ch==='d'?26:28;op_gen(n,w,d,rep)}
        break;
      case 'l':w=gt_num();if(w===0){pos--;return 0}op_gen(30,w,0,rep);break;
      case 'a':
        skip();
        if(isdig(c())){w=gt_num();if(w===0)op_gen(31,0,0,rep);else op_gen(32,w,0,rep);break}
        op_gen(31,0,0,rep);break;
      case 'f':
        w=gt_num();if(w===0){pos--;return 0}
        if(c()==='.'){pos++;d=gt_num()}else d=0;
        op_gen(23,w,d,rep);break;
      case 'o':case 'z':case 'i':
        w=gt_num();if(w===0){pos--;return 0}
        if(c()==='.'){pos++;d=gt_num();x=10}else{d=1;x=7}
        if(ch==='o')op_gen(33,8,1,rep);else if(ch==='z')op_gen(33,16,1,rep);
        op_gen(x,w,d,rep);
        if(ch==='o'||ch==='z')op_gen(33,10,1,rep);
        break;
      default:pos=sv;return -1;
      }
      return 1;
    }
    if(!f_s(0))return null;
    return {syl:syl,strings:fmt_strings};
  }
  function setfmt(lp,s){
    var f,lab;
    preven(ALILONG);
    asmf('L'+lp.labelno+':');
    f=pars_f(s);
    if(!f)fatal('Error in format');
    asmf('.word 257');
    asmf('.word '+f.syl.length);
    lab=newlabel();
    prcona(asmf,lab);
    f.syl.forEach(function(x){x.forEach(function(v){asmf('.word '+((v<<16)>>16))})});
    if(f.strings)pruse(asmf,USEINIT);
    asmf('L'+lab+':');
    putstr(asmf,s,s.length);
    if(f.strings)pruse(asmf,USECONST);
  }

  /* ---------------- data.c: what DATA puts in a variable, kept as the bytes of its image ---------------- */
  function dataimage(np){ /* setdfiles: the image a variable's initial values go in, and where in it the variable starts */
    var stg=np.vstg,ep,cp,size;
    if(stg===STGBSS||stg===STGINIT){
      if(!np.init){np.init=true;np.initdata=[]}
      return {b:np.initdata,base:0};
    }
    if(stg===STGEQUIV){ep=eqvclass[np.varno];if(!ep.init){ep.init=true;ep.initdata=[]}return {b:ep.initdata,base:np.voffset}}
    if(stg===STGCOMMON){cp=extsymtab[np.varno];if(!cp.init){cp.init=true;cp.data=[]}return {b:cp.data,base:np.voffset}}
    fatal('bad class in DATA');
  }
  function constbytes(type,c,len){ /* the bytes of a constant converted to the variable's type (data.c convconst, vax.c packbytes) */
    var b=[],i,w;
    function put32(v){b.push(v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255)}
    if(type===TYCHAR){
      var s=c.vtype===TYCHAR?c.ccp.slice(0,c.vleng.ci):String.fromCharCode(c.ci&255);
      for(i=0;i<len;i++)b.push(i<s.length?s.charCodeAt(i)&255:32);
      return b;
    }
    var t=mkconst(type);
    if(c.vtype===TYCHAR&&type!==TYCHAR){ /* a string put in a number: its bytes, blank-padded */
      for(i=0;i<len;i++)b.push(i<c.vleng.ci?c.ccp.charCodeAt(i)&255:32);return b;
    }
    if(type===TYLOGICAL){if(c.vtype!==TYLOGICAL)fatal('DATA type');put32(c.ci);return b}
    consconv(type,t,c.vtype,c);
    switch(type){
    case TYSHORT:b.push(t.ci&255,(t.ci>>>8)&255);break;
    case TYLONG:put32(t.ci);break;
    case TYREAL:put32(vaxbits(dtof(t.cd[0]),24)[0]);break;
    case TYDREAL:w=vaxbits(t.cd[0],56);put32(w[0]);put32(w[1]);break;
    case TYCOMPLEX:put32(vaxbits(dtof(t.cd[0]),24)[0]);put32(vaxbits(dtof(t.cd[1]),24)[0]);break;
    case TYDCOMPLEX:w=vaxbits(t.cd[0],56);put32(w[0]);put32(w[1]);w=vaxbits(t.cd[1],56);put32(w[0]);put32(w[1]);break;
    default:fatal('DATA type');
    }
    return b;
  }
  function savedata(lvals,rvals){ /* the variables' elements in order, each given the next value (a repeat count gives it to several) */
    var elts=[],ri=0,rep=0;
    lvals.forEach(function(l){dataelts(l,elts,{})});
    elts.forEach(function(e){
      while(rep===0){if(ri>=rvals.length)err('not enough data values');rep=rvals[ri].repl;if(rep===0)ri++}
      var c=rvals[ri].val;
      var im=dataimage(e.np),bytes=constbytes(e.type,c,e.len);
      for(var i=0;i<bytes.length;i++)im.b[im.base+e.off+i]=bytes[i];
      if(--rep===0)ri++;
    });
    if(ri<rvals.length)err('too many data values');
  }
  function dataelts(l,out,env){
    var np,dp,nelt,esize,i;
    if(l.dodo){ /* an implied DO in DATA */
      var lo=dataiexpr(l.lo,env),hi=dataiexpr(l.hi,env),st=l.step?dataiexpr(l.step,env):1;
      for(i=lo;st>0?i<=hi:i>=hi;i+=st){env[l.var]=i;l.list.forEach(function(x){dataelts(x,out,env)})}
      delete env[l.var];return;
    }
    np=l.np;
    if(np.vclass===CLUNKNOWN||(np.vclass===CLVAR&&!np.vdcldone))vardcl(np);
    if(np.vstg===STGARG||np.vclass!==CLVAR||np.vstg===STGAUTO)err('bad DATA variable');
    esize=np.vtype===TYCHAR?np.vleng.ci:typesizeL[np.vtype];
    dp=np.vdim;
    if(l.subs){ /* one element */
      var off=0,mult=1;
      for(i=0;i<l.subs.length;i++){
        var sub=dataiexpr(l.subs[i],env),lb=dp.dims[i].lb!==undefined?dp.dims[i].lb:1;
        off+=(sub-dp.lbs[i])*mult;mult*=dp.dims[i].dimsize.ci;
      }
      out.push(datasub(np,off*esize,esize,l.range,env));return;
    }
    nelt=dp?dp.nelt.ci:1;
    for(i=0;i<nelt;i++)out.push(datasub(np,i*esize,esize,l.range,env));
  }
  function datasub(np,off,esize,range,env){
    if(range){var a=range[0]?dataiexpr(range[0],env):1,b=range[1]?dataiexpr(range[1],env):esize;return {np:np,off:off+a-1,len:b-a+1,type:np.vtype}}
    return {np:np,off:off,len:esize,type:np.vtype};
  }
  function dataiexpr(e,env){ /* the integer expressions of DATA subscripts and implied DOs */
    if(typeof e==='number')return e;
    if(e.k==='name'){if(has(env,e.v))return env[e.v];var n=mkname(e.v);if(n.vclass===CLPARAM&&ISICON(n.vparamval))return n.vparamval.ci;err('bad DATA subscript')}
    var a=dataiexpr(e.a,env),b=e.b!==undefined?dataiexpr(e.b,env):0;
    switch(e.k){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return (a/b)|0;case 'neg':return -a;case '**':return Math.pow(a,b)|0}
    fatal('DATA expression');
  }

  /* ---------------- the grammar's actions, statement by statement (gram.head, gram.dcl, gram.exec, gram.expr, gram.io) ---------------- */
  var yystno=0,X=null;
  function Tk(T){this.T=T;this.i=0}
  Tk.prototype={
    peek:function(k){return this.T[this.i+(k||0)]||{t:'end'}},
    next:function(){return this.T[this.i++]||{t:'end'}},
    is:function(v,k){var t=this.peek(k);return t.t==='o'&&t.v===v},
    isd:function(v,k){var t=this.peek(k);return t.t==='d'&&t.v===v},
    eat:function(v){if(this.is(v)){this.i++;return true}return false},
    want:function(v){if(!this.eat(v))fatal('syntax error: expected '+v)},
    end:function(){return this.i>=this.T.length},
    done:function(){if(!this.end())fatal('syntax error at end')},
    name:function(){var t=this.next();if(t.t!=='n')fatal('syntax error: name');return t.v}
  };
  function toks(s,at){return new Tk(LX.lex(s,at||0))}
  /* expressions: expr (with parentheses kept as OPPAREN in executable statements), and fexpr (I/O lists' and controls') */
  var BIN={eqv:[1,OPEQV],neqv:[1,OPNEQV],or:[2,OPOR],and:[3,OPAND],eq:[5,OPEQ],ne:[5,OPNE],lt:[5,OPLT],le:[5,OPLE],gt:[5,OPGT],ge:[5,OPGE]};
  function binop(t,f){
    if(t.t==='d'&&has(BIN,t.v)&&!f)return BIN[t.v];
    if(t.t!=='o')return null;
    switch(t.v){case '//':return [6,OPCONCAT];case '+':return [7,OPPLUS];case '-':return [7,OPMINUS];case '*':return [8,OPSTAR];case '/':return [8,OPSLASH];case '**':return [9,OPPOWER]}
    return null;
  }
  function expr(T,minp,f){
    var l,t=T.peek(),b;
    minp=minp||0;
    if(t.t==='o'&&(t.v==='+'||t.v==='-')){T.next();l=expr(T,9,f);if(t.v==='-')l=mkexpr(OPNEG,l,null)}
    else if(!f&&t.t==='d'&&t.v==='not'){T.next();l=expr(T,5,f);l=mkexpr(OPNOT,l,null)}
    else l=primary(T,f);
    for(;;){
      b=binop(T.peek(),f);
      if(!b||b[0]<minp)break;
      T.next();
      var r=expr(T,b[1]===OPPOWER?9:b[0]+1,f);
      l=mkexpr(b[1],l,r);
      if(b[0]===5){var b2=binop(T.peek(),f);if(b2&&b2[0]===5)fatal('syntax error: chained comparison')}
    }
    return l;
  }
  function primary(T,f){
    var t=T.next(),e;
    switch(t.t){
    case 'o':
      if(t.v==='('){
        e=expr(T,0,f);
        if(!f&&T.is(',')){T.next();var im=expr(T,0,f);T.want(')');return mkcxcon(e,im)}
        T.want(')');
        if((!f||optimflag)&&parstate>INDCL)return mkexpr(OPPAREN,e,null);
        return e;
      }
      break;
    case 'i':return mkintcon(convci(t.s));
    case 'r':return mkrealcon(t.d?TYDREAL:TYREAL,dfromdec(t.s));
    case 'l':return mklogcon(t.v?1:0);
    case 's':return mkstrcon(t.v.length,t.v);
    case 'n':return lhs(T,t.v);
    }
    fatal('syntax error in expression');
  }
  function convci(s){var n=0;for(var i=0;i<s.length;i++)n=n*10+(s.charCodeAt(i)-48);return n|0}
  function hasColon(T){ /* name ( ... : ... ): a substring, not arguments */
    var d=0;
    for(var j=T.i;j<T.T.length;j++){var q=T.T[j];if(q.t!=='o')continue;if(q.v==='(')d++;else if(q.v===')'){if(--d===0)return false}else if(d===1&&q.v===':')return true}
    return false;
  }
  function substring(T){
    var a=null,b=null;
    T.want('(');
    if(!T.is(':'))a=expr(T);
    T.want(':');
    if(!T.is(')'))b=expr(T);
    T.want(')');
    return [a,b];
  }
  function lhs(T,n){
    var np=mkname(n),args=null,sub=null;
    if(T.is('(')){
      if(hasColon(T))sub=substring(T);
      else{
        T.want('(');var a=[];
        if(!T.is(')')){do{a.push(expr(T))}while(T.eat(','))}
        T.want(')');
        args=mklist(a);
        if(T.is('(')&&hasColon(T))sub=substring(T);
      }
    }
    if(np.vclass===CLPARAM&&(args||sub))err('qualifiers on parameter');
    return mkprim(np,args,sub);
  }

  /* the nonterminals with actions of their own */
  function inside(){if(parstate<INSIDE){newproc();startproc(null,CLMAIN);parstate=INSIDE}}
  function in_dcl(){inside();if(parstate<INDCL)parstate=INDCL}
  function in_data(){inside();if(parstate<INDATA){enddcl();parstate=INDATA}}
  function end_spec(){
    if(parstate===OUTSIDE){newproc();startproc(null,CLMAIN)}
    if(parstate<INDATA)enddcl();
    parstate=INEXEC;
    if(yystno!==0&&thislabel.labtype!==LABFORMAT)xlabel(thislabel.labelno);
    yystno=0;
  }
  function let_(){
    if(parstate===OUTSIDE){newproc();startproc(null,CLMAIN)}
    if(yystno!==0&&thislabel.labtype!==LABFORMAT)xlabel(thislabel.labelno);
  }
  function label(T){var t=T.next();if(t.t!=='i')fatal('syntax error: label');return execlab(convci(t.s))}
  function arglist(T){
    var a=[];
    if(!T.eat('('))return a;
    if(T.eat(')'))return a;
    do{
      if(T.eat('*')){substars=true;continue}
      var np=mkname(T.name());
      if((np.vstg!==STGUNKNOWN&&np.vstg!==STGARG)||np.vclass===CLPARAM)err('name declared as argument after use');
      np.vstg=STGARG;a.push(np);
    }while(T.eat(','));
    T.want(')');
    return a;
  }
  var TYPEKW={integer:TYLONG,real:TYREAL,complex:TYCOMPLEX,doubleprecision:TYDREAL,doublecomplex:TYDCOMPLEX,logical:TYLOGICAL,
    character:TYCHAR,undefined:TYUNKNOWN,dimension:TYUNKNOWN,automatic:-STGAUTO,'static':-STGBSS};
  var varleng=0,vartype=0;
  function typespec(k){
    var t=TYPEKW[k];
    if(dblflag){if(t===TYREAL)t=TYDREAL;else if(t===TYCOMPLEX)t=TYDCOMPLEX}
    varleng=t<0||t===TYLONG?0:typesizeL[t];vartype=t;
    return t;
  }
  function lengspec(T){
    if(!T.is('*'))return varleng;
    T.next();
    if(T.is('(')&&T.is('*',1)&&T.is(')',2)){T.i+=3;return -1}
    var p=expr(T,9);
    if(!ISICON(p))err('length expression is not type integer');
    return p.ci;
  }
  function dims(T){
    var d=[];
    if(!T.eat('('))return d;
    do{
      var lb=null,ub;
      if(T.is('*')){T.next();ub=null}
      else{ub=expr(T);if(T.eat(':')){lb=ub;if(T.is('*')){T.next();ub=null}else ub=expr(T)}}
      d.push({lb:lb,ub:ub});
    }while(T.eat(','));
    T.want(')');
    return d;
  }
  function comblockTok(T){
    if(T.eat('//'))return comblock('');
    if(T.is('/')){T.next();var n=T.name();T.want('/');return comblock(n)}
    return null;
  }
  function dataStmt(T){
    in_data();
    do{
      var lv=[];
      do{lv.push(dlval(T))}while(T.eat(','));
      T.want('/');
      var rv=[];
      do{rv.push(drval(T))}while(T.eat(','));
      T.want('/');
      savedata(lv,rv);
      T.eat(',');
    }while(!T.end());
  }
  function dlval(T){
    if(T.is('(')){ /* (list, i = lo, hi [, step]) */
      T.next();var list=[];
      for(;;){
        if(T.peek().t==='n'&&T.is('=',1))break;
        list.push(dlval(T));T.want(',');
      }
      var v=T.name();T.want('=');var lo=iexpr(T);T.want(',');var hi=iexpr(T),st=null;if(T.eat(','))st=iexpr(T);T.want(')');
      return {dodo:true,list:list,'var':v,lo:lo,hi:hi,step:st};
    }
    var n=T.name(),np=mkname(n),subs=null,range=null;
    if(T.is('(')&&!hasColon(T)){T.next();subs=[];do{subs.push(iexpr(T))}while(T.eat(','));T.want(')')}
    if(T.is('(')){T.next();var a=T.is(':')?null:iexpr(T);T.want(':');var b=T.is(')')?null:iexpr(T);T.want(')');range=[a,b]}
    return {np:np,subs:subs,range:range};
  }
  function iexpr(T){ /* data.c's integer expressions over constants, PARAMETERs and implied DO variables */
    function prim(){
      var t=T.next();
      if(t.t==='i')return convci(t.s);
      if(t.t==='n')return {k:'name',v:t.v};
      if(t.t==='o'&&t.v==='('){var e=sum();T.want(')');return e}
      fatal('DATA subscript');
    }
    function fac(){var a=prim();if(T.eat('**'))return {k:'**',a:a,b:fac()};return a}
    function term(){var a=fac();for(;;){if(T.eat('*'))a={k:'*',a:a,b:fac()};else if(T.eat('/'))a={k:'/',a:a,b:fac()};else return a}}
    function sum(){
      var a;
      if(T.eat('+'))a=term();else if(T.eat('-'))a={k:'neg',a:term()};else a=term();
      for(;;){if(T.eat('+'))a={k:'+',a:a,b:term()};else if(T.eat('-'))a={k:'-',a:a,b:term()};else return a}
    }
    return sum();
  }
  function drval(T){
    var repl=1,t=T.peek();
    if((t.t==='i'||t.t==='n')&&T.is('*',1)){
      T.next();T.next();
      repl=t.t==='i'?convci(t.s):dataiexpr({k:'name',v:t.v},{});
    }
    return {repl:repl,val:dvalue(T)};
  }
  function dvalue(T){
    var t=T.next(),neg=false,c;
    if(t.t==='o'&&(t.v==='+'||t.v==='-')){neg=t.v==='-';t=T.next()}
    switch(t.t){
    case 'i':c=mkintcon(convci(t.s));if(neg)c.ci=-c.ci|0;return c;
    case 'r':c=mkrealcon(t.d?TYDREAL:TYREAL,dfromdec(t.s));if(neg)consnegop(c);return c;
    case 'l':return mklogcon(t.v?1:0);
    case 's':return mkstrcon(t.v.length,t.v);
    case 'n':var np=mkname(t.v);if(np.vclass!==CLPARAM)err('DATA value');c=cpexpr(np.vparamval);if(neg)consnegop(c);return c;
    case 'o':
      if(t.v==='('){var a=dvalue(T);T.want(',');var b=dvalue(T);T.want(')');return mkcxcon(a,b)}
    }
    fatal('DATA value');
  }
  function paramStmt(T){
    inside();
    T.want('(');
    do{
      var np=mkname(T.name());T.want('=');var v=expr(T);
      if(np.vstg!==STGUNKNOWN&&np.vstg!==STGCONST)err('conflicting declarations');
      else if(np.vclass===CLUNKNOWN)np.vclass=CLPARAM;
      else err('redefining PARAMETER value');
      if(!ISCONST(v))v=fixtype(v);
      if(np.vtype===TYUNKNOWN){var k=letter(np.varname);np.vtype=impltype[k];np.vleng=ICON(implleng[k])}
      if(!ISCONST(v))err('set to a nonconstant');
      if(np.vtype===TYCHAR){
        var len=np.vleng&&np.vleng.ci?np.vleng.ci:v.vtype===TYCHAR?v.vleng.ci:1;
        np.vparamval=mkstrcon(len,(v.ccp+' '.repeat(len)).slice(0,Math.max(len,0)));
      }else{np.vparamval=mkconv(np.vtype,v);np.vparamval.vtype=np.vtype}
    }while(T.eat(','));
    T.want(')');
  }
  function implicitStmt(T){
    inside();
    do{
      var kw=T.name(),k=null;
      for(var w in TYPEKW)if(kw.indexOf(w)===0){k=w;break}
      if(!k)fatal('implicit type');
      if(kw.length>k.length)fatal('implicit syntax');
      vartype=typespec(k);varleng=lengspec(T);
      T.want('(');
      do{
        var a=T.name(),b=a;if(T.eat('-'))b=T.name();
        setimpl(vartype,varleng,a,b);
      }while(T.eat(','));
      T.want(')');
    }while(T.eat(','));
  }
  /* I/O */
  function ioclist(T){ /* ( ctllist ) or ( fexpr ) */
    T.want('(');
    var items=[],single=null;
    if(T.peek().t==='n'&&T.is('=',1)&&!T.is('=',2)){}
    var first=true;
    do{
      if(T.peek().t==='n'&&T.is('=',1)){var nm=T.name();T.next();var n=iocname(nm);if(T.eat('*'))ioclause(n,null);else if(T.eat('**'))ioclause(n,ICON(0));else ioclause(n,expr(T))}
      else if(T.is('*')&&(T.is(',',1)||T.is(')',1))){T.next();ioclause(0,null)}
      else if(T.is('**')){T.next();ioclause(0,ICON(0))}
      else{
        var e=expr(T,0,true);
        if(first&&T.is(')')){ /* ioctl: SLPAR fexpr SRPAR */
          T.want(')');
          if(e.vtype===TYCHAR){ioclause(IOSUNIT,null);ioclause(IOSFMT,e)}else ioclause(IOSUNIT,e);
          endioctl();return;
        }
        ioclause(0,e);
      }
      first=false;
    }while(T.eat(','));
    T.want(')');
    endioctl();
  }
  function implieddo(T,inner){ /* (items, i = e1, e2 [, e3]) after its opening parenthesis */
    var list=[];
    for(;;){
      if(T.peek().t==='n'&&T.is('=',1))break;
      list.push(inner(T));T.want(',');
    }
    var spec=dospec(T);T.want(')');
    return {tag:TIMPLDO,impdospec:spec,datalist:list};
  }
  function dospec(T){
    var np=mkname(T.name());T.want('=');
    if(np.vclass===CLPARAM)err('symbolic constant not allowed as DO variable');
    var l=[np];do{l.push(expr(T))}while(T.eat(','));
    return l;
  }
  function isImpliedDo(T){ /* ( ... , name = ... ) at the top level of these parentheses */
    var d=0;
    for(var j=T.i;j<T.T.length;j++){
      var q=T.T[j];
      if(q.t==='o'){if(q.v==='(')d++;else if(q.v===')'){if(--d===0)return false}else if(d===1&&q.v===','){var a=T.T[j+1],b=T.T[j+2];if(a&&a.t==='n'&&b&&b.t==='o'&&b.v==='=')return true}}
    }
    return false;
  }
  function inelt(T){
    if(T.is('(')&&isImpliedDo(T)){T.next();return implieddo(T,inelt)}
    var t=T.next();if(t.t!=='n')fatal('syntax error in input list');
    return lhs(T,t.v);
  }
  function outelt(T){
    if(T.is('(')&&isImpliedDo(T)){T.next();return implieddo(T,outelt)}
    return expr(T,0,false);
  }
  function list(T,f){var l=[];do{l.push(f(T))}while(T.eat(','));return l}

  function statement(st){
    var c=LX.crunch(st.text),a=LX.analyz(c),s=c.s,T,k=a.k,np,e,t;
    lineno=st.line;
    if(sdbflag)linenostab(lineno); /* gram.head thislabel */
    /* thislabel */
    if(st.label){
      yystno=st.label;thislabel=mklabel(st.label);
      if(!thislabel.labdefined){thislabel.blklevel=blklevel;thislabel.labdefined=true}
    }else{yystno=0;thislabel=null}
    if(TYPEKW[k]!==undefined&&k!=='dimension'&&k!=='automatic'&&k!=='static'){ /* a typed FUNCTION? */
      T=toks(s,a.at);var ty=typespec(k),ln=lengspec(T),rest=T.peek();
      if(rest.t==='n'&&/^function[a-z]/.test(rest.v)&&!T.is('=',1)){
        var fn=rest.v.slice(8);T.next();
        newproc();np=mkname(fn);entrypt(CLPROC,ty,ln,np,arglist(T));T.done();return;
      }
    }
    switch(k){
    case 'program':newproc();T=toks(s,a.at);np=T.end()?null:mkname(T.name());startproc(np,CLMAIN);return;
    case 'blockdata':newproc();T=toks(s,a.at);np=T.end()?null:mkname(T.name());startproc(np,CLBLOCK);return;
    case 'subroutine':newproc();T=toks(s,a.at);np=mkname(T.name());entrypt(CLPROC,TYSUBR,0,np,arglist(T));T.done();return;
    case 'function':newproc();T=toks(s,a.at);np=mkname(T.name());entrypt(CLPROC,TYUNKNOWN,0,np,arglist(T));T.done();return;
    case 'entry':T=toks(s,a.at);np=mkname(T.name());entrypt(CLENTRY,0,0,np,arglist(T));T.done();return;
    case 'end':end_spec();endproc();return;
    case 'integer':case 'real':case 'complex':case 'doubleprecision':case 'doublecomplex':case 'logical':case 'character':
    case 'undefined':case 'dimension':case 'automatic':case 'static':
      T=toks(s,a.at);var ty2=typespec(k),vl=lengspec(T);varleng=vl;
      T.eat(',');
      var firstd=true;
      do{
        np=mkname(T.name());
        if(firstd){in_dcl();firstd=false}
        var d=dims(T),l2=lengspec(T);
        settype(np,ty2,l2);
        if(d.length)setbound(np,d.length,d);
      }while(T.eat(','));
      T.done();return;
    case 'common':
      T=toks(s,a.at);in_dcl();
      var cb=comblockTok(T),blk;
      if(cb===null){np=mkname(T.name());var dd=dims(T);if(dd.length)setbound(np,dd.length,dd);blk=comblock('');incomm(blk,np)}
      else{blk=cb;np=mkname(T.name());dd=dims(T);if(dd.length)setbound(np,dd.length,dd);incomm(blk,np)}
      while(!T.end()){
        var hadc=T.eat(',');
        var nb=comblockTok(T);
        if(nb){blk=nb;T.eat(',')}
        np=mkname(T.name());dd=dims(T);if(dd.length)setbound(np,dd.length,dd);incomm(blk,np);
        void hadc;
      }
      return;
    case 'external':T=toks(s,a.at);in_dcl();do{setext(mkname(T.name()))}while(T.eat(','));T.done();return;
    case 'intrinsic':T=toks(s,a.at);in_dcl();do{setintr(mkname(T.name()))}while(T.eat(','));T.done();return;
    case 'equivalence':
      T=toks(s,a.at);in_dcl();
      do{
        T.want('(');var chain=[];
        do{var n=T.name();chain.unshift({eqvlhs:lhs(T,n),eqvoffset:0,eqvname:null})}while(T.eat(','));
        T.want(')');
        eqvclass[nequiv++]={equivs:chain,eqvinit:false,eqvbottom:0,eqvtop:0,init:false,initdata:null,inlcomm:false};
      }while(T.eat(','));
      T.done();return;
    case 'implicit':T=toks(s,a.at);implicitStmt(T);T.done();return;
    case 'data':T=toks(s,a.at);dataStmt(T);return;
    case 'namelist':
      T=toks(s,a.at);
      while(!T.end()){
        T.want('/');np=mkname(T.name());T.want('/');
        var nl=[];do{nl.push(mkname(T.name()))}while(T.eat(',')&&!T.is('/'));
        if(np.vclass!==CLUNKNOWN)err('cannot be a namelist name');
        np.vclass=CLNAMELIST;np.vtype=TYINT;np.vstg=STGINIT;np.namelist=nl;np.varno=++lastvarno;
      }
      return;
    case 'save':
      T=toks(s,a.at);in_dcl();
      if(T.end()){saveall=true;return}
      do{
        var cbs=comblockTok(T);
        if(cbs)cbs.extsave=true;
        else{np=mkname(T.name());np.vsave=true;if(!ONEOF(np.vstg,M(STGUNKNOWN)|M(STGBSS)|M(STGINIT))||np.vclass===CLPARAM)err('can only save static variables')}
      }while(T.eat(','));
      return;
    case 'format':inside();fmtstmt(thislabel);setfmt(thislabel,s.slice(a.at));return;
    case 'parameter':T=toks(s,a.at);paramStmt(T);T.done();return;
    }
    exec(k,s,a.at);
    if(thislabel&&thislabel.labelno===dorange)enddo(thislabel.labelno);
    if(thislabel){if(thislabel.labtype===LABFORMAT)err('label already that of a format');else thislabel.labtype=LABEXEC}
    if(!optimflag){argtemplist=argtemplist.concat(activearglist);activearglist=[]}
  }
  function exec(k,s,at){
    var T,e,np,l1,l2,l3;
    switch(k){
    case 'let':
      T=toks(s,at);let_();
      var lt=T.next();if(lt.t!=='n')fatal('syntax error in assignment');
      var lp=lhs(T,lt.v);T.want('=');e=expr(T);T.done();
      exequals(lp,e);return;
    case 'do':
      end_spec();T=toks(s,at);
      var lb=label(T);T.eat(',');var sp=dospec(T);T.done();
      if(lb.labdefined)err('no backward DO loops');
      lb.blklevel=blklevel+1;
      exdo(lb.labelno,sp);return;
    case 'logif':
      end_spec();T=toks(s,at);T.want('(');e=expr(T);T.want(')');
      exif(e);
      var rest=s.slice(restAt(T,s,at));
      if(rest==='then')return;
      var c2=LX.crunch(rest.replace(new RegExp(LX.GL+'([^'+LX.GL+']*)'+LX.GL,'g'),function(m,x){return "'"+x.replace(/'/g,"''")+"'"}),true),a2=LX.analyz(c2);
      if(a2.k==='logif'||a2.k==='do'||a2.k==='end'||a2.k==='unknown'||a2.k==='bad')fatal('statement after logical IF');
      exec(a2.k,c2.s,a2.at);
      exendif();return;
    case 'arithif':
      end_spec();T=toks(s,at);T.want('(');e=expr(T);T.want(')');
      l1=label(T);T.want(',');l2=label(T);T.want(',');l3=label(T);T.done();
      exarif(e,l1,l2,l3);return;
    case 'elseif':end_spec();T=toks(s,at);T.want('(');e=expr(T);T.want(')');if(T.name()!=='then')fatal('elseif');exelif(e);return;
    case 'else':end_spec();exelse();return;
    case 'endif':end_spec();exendif();return;
    case 'goto':end_spec();T=toks(s,at);exgoto(label(T));T.done();return;
    case 'agoto':
      end_spec();T=toks(s,at);np=mkname(T.name());
      if(!T.end()){T.eat(',');T.want('(');do{label(T)}while(T.eat(','));T.want(')')}
      if(np.vclass===CLPARAM)err('must go to label or assigned variable');
      exasgoto(np);return;
    case 'cgoto':
      end_spec();T=toks(s,at);T.want('(');var labs=[];do{labs.push(label(T))}while(T.eat(','));T.want(')');T.eat(',');
      e=expr(T);T.done();
      if(optimflag)optbuff(SKCMGOTO,fixtype(e),labs.length,labs);else putcmgo(fixtype(e),labs.length,labs);return;
    case 'assign':
      end_spec();var m=/^(\d+)to([a-z][a-z0-9_]*)$/.exec(s.slice(at));if(!m)fatal('assign');
      var al=mklabel(+m[1]);np=mkname(m[2]);
      if(np.vclass===CLPARAM)err('can only assign to a variable');
      exassign(np,al);return;
    case 'continue':end_spec();return;
    case 'call':
      end_spec();T=toks(s,at);np=mkname(T.name());
      var labs2=[],args=null;
      if(T.eat('(')){
        if(!T.eat(')')){
          var al2=[];
          do{if(T.eat('*')){labs2.push(label(T))}else al2.push(expr(T))}while(T.eat(','));
          T.want(')');
          args=mklist(al2);
        }
      }
      T.done();
      excall(np,args,labs2.length,labs2);return;
    case 'return':end_spec();T=toks(s,at);e=T.end()?null:expr(T);T.done();exreturn(e);return;
    case 'stop':case 'pause':end_spec();T=toks(s,at);e=T.end()?null:expr(T);T.done();exstop(k==='stop',e);return;
    case 'read':
      end_spec();startioctl();iostmt=IOREAD;T=toks(s,at);
      if(T.is('(')&&!(T.peek(1).t==='s'||false)){ioclist(T);T.eat(',');doio(T.end()?null:list(T,inelt))}
      else{
        if(T.eat('*')){ioclause(IOSUNIT,null);ioclause(IOSFMT,null)}
        else{e=expr(T,0,true);ioclause(IOSUNIT,null);ioclause(IOSFMT,e)}
        endioctl();
        doio(T.eat(',')?list(T,inelt):null);
      }
      T.done();endio();inioctl=false;return;
    case 'write':
      end_spec();startioctl();iostmt=IOWRITE;T=toks(s,at);
      ioclist(T);T.eat(',');doio(T.end()?null:list(T,outelt));T.done();endio();inioctl=false;return;
    case 'print':
      end_spec();T=toks(s,at);
      var pf=null;if(T.eat('*'))pf=null;else pf=expr(T,0,true);
      startioctl();iostmt=IOWRITE;ioclause(IOSUNIT,null);ioclause(IOSFMT,pf);endioctl();
      doio(T.eat(',')?list(T,outelt):null);T.done();endio();inioctl=false;return;
    case 'open':case 'close':case 'inquire':
      iostmt=k==='open'?IOOPEN:k==='close'?IOCLOSE:IOINQUIRE;
      end_spec();startioctl();T=toks(s,at);ioclist(T);T.done();endio();inioctl=false;return;
    case 'rewind':case 'backspace':case 'endfile':
      iostmt=k==='rewind'?IOREWIND:k==='backspace'?IOBACKSPACE:IOENDFILE;
      end_spec();startioctl();T=toks(s,at);
      if(T.is('('))ioclist(T);
      else if(T.eat('*')){ioclause(IOSUNIT,null);endioctl()}
      else{e=expr(T,0,true);ioclause(IOSUNIT,e);endioctl()}
      T.done();endio();inioctl=false;return;
    }
    fatal('statement not handled: '+k);
  }
  function restAt(T,s,at){ /* where in the crunched text the statement after a logical IF's condition starts */
    var d=0;
    for(var i=at;i<s.length;i++){
      var ch=s.charAt(i);
      if(ch===LX.GL){i=s.indexOf(LX.GL,i+1);continue}
      if(ch==='(')d++;else if(ch===')'){if(--d===0)return i+1}
    }
    return s.length;
  }

  /* ================================================================================================================
     f77pass1's optimizer (-O): optim.c (the buffer of statements, "slots", that the code of a procedure is kept in until
     its END, and what is put out of it), bb.c (basic blocks, copy propagation, the temporaries' places), optcse.c (common
     subexpressions), optloop.c (loop invariants) and regalloc.c (variables kept in registers). A slot is
     {type, lineno, next, prev, nullslot, expr, label, ctlinfo}, in a doubly linked list as in optim.h.
     ================================================================================================================ */
  var SKNULL=0,SKIFN=1,SKGOTO=2,SKLABEL=3,SKEQ=4,SKCALL=5,SKCMGOTO=6,SKSTOP=7,SKDOHEAD=8,SKENDDO=9,SKARIF=10,SKRETURN=11,
    SKASGOTO=12,SKPAUSE=13,SKASSIGN=14,SKIOIFN=15,SKFRTEMP=16;
  var firstslot=null,lastslot=null,numslots=0,firstblock=null,lastblock=null,optcalled=false;

  /* ---------------- proc.c: temporaries as TTEMP blocks, given their places after optimizing ---------------- */
  function mktmpn(nelt,type,lengp){
    var leng,q;
    if(!optimflag)return mkaltmpn(nelt,type,lengp);
    if(type===TYUNKNOWN||type===TYERROR)badtype('mktmpn',type);
    if(type===TYCHAR){if(ISICON(lengp))leng=lengp.ci;else{err('adjustable length');return errnode()}}
    else leng=typesizeL[type];
    q={tag:TTEMP,vtype:type,vclass:0,vleng:null,memalloc:null,istemp:true,ntempelt:nelt,varleng:0};
    if(type===TYCHAR){q.vleng=ICON(leng);q.varleng=leng}
    q.memalloc=newaddr();q.memalloc.vstg=STGUNKNOWN;
    return q;
  }
  function altmpn(tp){ /* the place of a temporary: given the first time it is asked for */
    var t,q;
    if(tp.tag!==TTEMP)badtag('altmpn',tp.tag);
    t=tp.memalloc;
    if(t.vstg!==STGUNKNOWN){
      if(tp.vtype===TYCHAR){t=cpexpr(t);t.vtype=tp.vtype;t.vleng=tp.vleng;t.varleng=tp.varleng}
      return t;
    }
    q=mkaltmpn(tp.ntempelt,tp.vtype,tp.vleng);
    var keep=t;Object.keys(keep).forEach(function(k){delete keep[k]});Object.assign(keep,q); /* cpn: copied into the block */
    return t;
  }
  function frtempopt(p){ /* frtemp when optimizing: the temporary's block goes on holdtemps */
    var t;
    if(p.tag!==TTEMP)badtag('frtemp',p.tag);
    t=p.memalloc;
    if(t.vtype===TYCHAR&&t.varleng!==0){t.vleng=ICON(t.varleng)}
    holdtemps.unshift(t);
  }

  /* ---------------- optim.c ---------------- */
  function setopt(){firstslot=lastslot=null;numslots=0}
  function flushopt(){
    var sp,savelineno;
    if(optcalled)return;
    optcalled=true;
    frtempbuff();
    savelineno=lineno;
    for(sp=firstslot;sp;sp=sp.next){
      if(nerr===0)putopt(sp);
      numslots--;
    }
    firstslot=lastslot=null;numslots=0;
    clearbb();
    lineno=savelineno;
    optcalled=false;
  }
  function putopt(sp){
    lineno=sp.lineno;
    switch(sp.type){
    case SKNULL:break;
    case SKIFN:case SKIOIFN:putif(sp.expr,sp.label);break;
    case SKGOTO:putgoto(sp.label);break;
    case SKCMGOTO:putcmgo(sp.expr,sp.label,sp.ctlinfo);break;
    case SKCALL:putexpr(sp.expr);break;
    case SKSTOP:putexpr(call1(TYSUBR,'s_stop',sp.expr));break;
    case SKPAUSE:putexpr(call1(TYSUBR,'s_paus',sp.expr));break;
    case SKASSIGN:puteq(sp.expr,intrconv(sp.expr.vtype,mkaddcon(sp.label)));break;
    case SKDOHEAD:case SKENDDO:break;
    case SKEQ:putexpr(sp.expr);break;
    case SKARIF:prarif(sp.expr,sp.ctlinfo[0].labelno,sp.ctlinfo[1].labelno,sp.ctlinfo[2].labelno);break;
    case SKASGOTO:putbranch(sp.expr);break;
    case SKLABEL:putlabel(sp.label);break;
    case SKRETURN:
      if(sp.expr){putforce(TYINT,sp.expr);putgoto(sp.label)}
      else putgoto(sp.label);
      break;
    case SKFRTEMP:templist.unshift(sp.expr);break;
    default:fatal('putopt: SKtype '+sp.type);
    }
    /* argument temporaries recycled statement by statement */
    argtemplist=argtemplist.concat(activearglist);activearglist=[];
  }
  function cpframe(p){return Object.assign({},p)}
  function cplabarr(n,arr){var r=[];for(var i=0;i<n;i++)r.push(Object.assign({},arr[i]));return r}
  function newslot(){
    var sp;
    ++numslots;
    sp={type:0,flags:0,lineno:0,next:null,prev:null,nullslot:null,expr:null,label:0,ctlinfo:null};
    if(lastslot){sp.prev=lastslot;lastslot=lastslot.next=sp}
    else{firstslot=lastslot=sp;sp.prev=null}
    sp.lineno=lineno;
    return sp;
  }
  function removeslot(sl){
    if(sl.next)sl.next.prev=sl.prev;else lastslot=sl.prev;
    if(sl.prev)sl.prev.next=sl.next;else firstslot=sl.next;
    sl.next=sl.prev=null;
    --numslots;
  }
  function insertslot(s1,s2){
    if(s2){
      if(s2.prev)s2.prev.next=s1;else firstslot=s1;
      s1.prev=s2.prev;s2.prev=s1;
    }else{s1.prev=lastslot;lastslot.next=s1;lastslot=s1}
    s1.next=s2;
    ++numslots;
  }
  function delslot(sl){removeslot(sl);frexpr(sl.expr);numslots--}
  function optinsert(type,p,l,c,currslot){
    var savelast,nw;
    savelast=lastslot;
    if(currslot)lastslot=currslot.prev;
    nw=optbuff(type,p,l,c);
    nw.next=currslot;
    if(currslot)currslot.prev=nw;
    nw.lineno=-1;
    if(currslot)lastslot=savelast;
    return nw;
  }
  function frtempbuff(){
    holdtemps.forEach(function(t){
      var sp=newslot();
      sp.lineno=sp.lineno-1;
      sp.type=SKFRTEMP;sp.expr=t;sp.label=0;sp.ctlinfo=null;
    });
    holdtemps=[];
  }
  function optbuff(type,p,l,c){
    var sp;
    p=expand(p);
    sp=newslot();
    sp.type=type;sp.expr=p;sp.label=l;sp.ctlinfo=null;
    switch(type){
    case SKCMGOTO:sp.ctlinfo=cplabarr(l,c);break;
    case SKARIF:sp.ctlinfo=cplabarr(3,c);break;
    case SKDOHEAD:case SKENDDO:sp.ctlinfo=cpframe(c);break;
    }
    frtempbuff();
    return sp;
  }
  function expand(p){
    var t,q;
    if(!p)return null;
    switch(p.tag){
    case TEXPR:
      switch(p.opcode){
      case OPASSIGN:
        if(p.vtype!==TYCHAR)break;
        q=p.rightp;
        if(!(q.tag===TEXPR&&q.opcode===OPCONCAT))break;
        t=expand(p.leftp);
        p=q;
        q=cpexpr(p.vleng);p=buffcat(t,p);p.vleng=q;
        return p;
      case OPCONCAT:
        t=mktemp(TYCHAR,ICON(lencat(p)));
        q=cpexpr(p.vleng);p=buffcat(t,p);p.vleng=q;
        return p;
      case OPMIN:case OPMAX:return buffmnmx(p);
      case OPPOWER:return buffpower(p);
      }
      p.leftp=expand(p.leftp);
      if(p.rightp)p.rightp=expand(p.rightp);
      break;
    case TLIST:
      for(var i=0;i<p.listp.length;i++)p.listp[i]=expand(p.listp[i]);
      break;
    case TTEMP:if(p.istemp)frtemp(p);break;
    case TADDR:p.memoffset=expand(p.memoffset);break;
    }
    return p;
  }
  function buffcat(lhs,rhs){
    var n,lp,cp,ep,ip={i:0};
    n=ncat(rhs);
    lp=mkaltmpn(n,TYLENG,null);cp=mkaltmpn(n,TYADDR,null);
    ep=buffct1(rhs,lp,cp,ip);
    return mkexpr(OPCOMMA,ep,call4(TYSUBR,'s_cat',lhs,cp,lp,mkconv(TYLONG,ICON(ip.i))));
  }
  function buffct1(q,lp,cp,ip){
    var i,lp1,cp1,eleft,eright;
    if(q.tag===TEXPR&&q.opcode===OPCONCAT){eleft=buffct1(q.leftp,lp,cp,ip);eright=buffct1(q.rightp,lp,cp,ip)}
    else{
      i=ip.i++;
      cp1=cpexpr(cp);cp1.memoffset=mkexpr(OPPLUS,cp1.memoffset,ICON(i*SZADDR));
      lp1=cpexpr(lp);lp1.memoffset=mkexpr(OPPLUS,lp1.memoffset,ICON(i*SZLENG));
      eleft=mkexpr(OPASSIGN,cp1,addrof(expand(cpexpr(q))));
      eright=mkexpr(OPASSIGN,lp1,cpexpr(q.vleng));
      frexpr(q);
    }
    return mkexpr(OPCOMMA,eleft,eright);
  }
  function buffmnmx(p){
    var op,type,qp,p0,sp,tp,newtemp,result,res;
    if(p.tag!==TEXPR)badtag('buffmnmx',p.tag);
    type=p.vtype;
    op=p.opcode===OPMIN?OPLT:OPGT;
    qp=expand(p.leftp);
    if(qp.tag!==TLIST)badtag('buffmnmx list',qp.tag);
    p0=qp.listp;
    sp=mktemp(type,null);tp=mktemp(type,null);
    qp=mkexpr(OPCOLON,cpexpr(tp),cpexpr(sp));
    qp=mkexpr(OPQUEST,mkexpr(op,cpexpr(tp),cpexpr(sp)),qp);
    qp=fixexpr(qp);
    newtemp=mktemp(type,null);
    result=res=mkexpr(OPCOMMA,mkexpr(OPASSIGN,cpexpr(sp),p0[0]),cpexpr(newtemp));
    function APPEND(z){res=res.rightp=mkexpr(OPCOMMA,z,newtemp)}
    for(var i=1;i<p0.length;i++){
      APPEND(mkexpr(OPASSIGN,cpexpr(tp),p0[i]));
      if(i+1<p0.length)APPEND(mkexpr(OPASSIGN,cpexpr(sp),cpexpr(qp)));
      else APPEND(mkexpr(OPASSIGN,cpexpr(newtemp),qp));
    }
    frtemp(sp);frtemp(tp);frtemp(newtemp);
    return result;
  }
  function buffpower(p){
    var base,newtemp,storetemp=null,result,ex;
    if(!ISICON(p.rightp))fatal('buffpower: bad non-integer exponent');
    base=expand(p.leftp);
    ex=p.rightp.ci;
    if(ex<2)fatal('buffpower: bad exponent less than 2');
    if(ex>64){p.leftp=base;return p}
    if(!(base.tag===TADDR&&ISCONST(base.memoffset))){
      newtemp=mktemp(base.vtype,null);
      storetemp=mkexpr(OPASSIGN,cpexpr(newtemp),cpexpr(base));
      base=newtemp;
    }
    result=powtree(base,ex);
    if(storetemp!==null)result=mkexpr(OPCOMMA,storetemp,result);
    frexpr(p);
    return result;
  }
  function powtree(base,ex){
    var r=null,r1,i;
    for(i=0;ex;++i,ex>>=1)
      if(ex&1){
        if(i===0)r=cpexpr(base);
        else{r1=powtree(base,1<<(i-1));r1=mkexpr(OPSTAR,r1,cpexpr(r1));r=r?mkexpr(OPSTAR,r1,r):r1}
      }
    return r;
  }

  /* ---------------- bb.c ---------------- */
  function optimize(){
    var sl,nextsl;
    optloops();
    formbblock();
    optcse();
    copyprop();
    for(sl=firstslot;sl;sl=nextsl){
      nextsl=sl.next;
      if(sl.type===SKFRTEMP){templist.unshift(sl.expr);sl.expr=null;delslot(sl)}
      else sl.expr=tempalloc(sl.expr);
    }
    regalloc();
    flushopt();
  }
  function newblock(sl){
    var bb={first:sl,last:null,headid:null,headnode:null,tailnode:null,next:null,prev:null};
    if(lastblock){bb.prev=lastblock;lastblock.next=bb;lastblock=bb}
    else{firstblock=lastblock=bb;bb.prev=null}
    return bb;
  }
  function formbblock(){
    var sl,newbb=null;
    for(sl=firstslot;sl;sl=sl.next){
      switch(sl.type){
      case SKEQ:
        if(!newbb)newbb=newblock(sl);
        if(containscall(sl.expr)){newbb.last=sl;newbb=null}
        break;
      case SKNULL:case SKASSIGN:case SKFRTEMP:if(!newbb)newbb=newblock(sl);break;
      case SKPAUSE:case SKSTOP:case SKIFN:case SKGOTO:case SKCMGOTO:case SKARIF:case SKASGOTO:case SKIOIFN:case SKCALL:case SKRETURN:
        if(!newbb)newbb=newblock(sl);
        newbb.last=sl;newbb=null;break;
      case SKLABEL:if(newbb)newbb.last=sl.prev;newbb=newblock(sl);break;
      case SKDOHEAD:case SKENDDO:if(!newbb)newbb=newblock(sl);break;
      default:fatal('formbblock: SKtype '+sl.type);
      }
    }
    if(newbb)newbb.last=lastslot;
  }
  function clearbb(){firstblock=lastblock=null}
  var sublist;
  function copyprop(){
    var sl,nextsl,expr,lp,rp;
    for(sl=firstslot;sl;sl=sl.next)sl.expr=rmcommaop(sl.expr,sl);
    sublist=[];
    findcopies();
    for(sl=firstslot;sl;sl=nextsl){
      nextsl=sl.next;
      expr=sl.expr;
      if(sl.type===SKFRTEMP&&subfor(expr)){delslot(sl);expr=null}
      else if(expr&&expr.tag===TEXPR&&expr.opcode===OPASSIGN){
        lp=expr.leftp;rp=expr.rightp;
        if(lp.tag===TTEMP&&rp.tag===TTEMP)
          if(subfor(lp.memalloc)===rp.memalloc&&!subfor(rp.memalloc)){frexpr(expr);expr=sl.expr=null}
      }
      propagate(expr);
    }
  }
  function findcopies(){
    var sl,expr;
    for(sl=firstslot;sl;sl=sl.next){
      expr=sl.expr;
      if(expr)switch(expr.tag){
      case TEXPR:ckexpr(expr);break;
      case TLIST:expr.listp.forEach(function(e){ckexpr(e)});break;
      }
    }
  }
  function ckexpr(expr){
    var lp,rp,oc=expr.opcode;
    if(oc===OPASSIGN||oc===OPPLUSEQ||oc===OPSTAREQ){
      lp=expr.leftp;rp=expr.rightp;
      if(lp.tag===TTEMP){
        if(rp.tag===TTEMP&&oc===OPASSIGN)enter(lp.memalloc,rp.memalloc);
        else enter(lp.memalloc,null);
      }
    }
  }
  function enter(m1,m2){
    for(var i=0;i<sublist.length;i++)if(sublist[i].lmem===m1){sublist[i].sets++;return}
    sublist.unshift({lmem:m1,rmem:m2,sets:1});
  }
  function sublookup(mem){for(var i=0;i<sublist.length;i++)if(sublist[i].lmem===mem)return sublist[i];return null}
  function subfor(mem){
    var rec=sublookup(mem),rec2,sub;
    if(rec&&rec.sets===1){sub=rec.rmem;rec2=sublookup(sub);if(rec2&&rec2.sets===1)return sub}
    return null;
  }
  function propagate(expr){
    var nw;
    if(!expr)return;
    switch(expr.tag){
    case TEXPR:propagate(expr.leftp);propagate(expr.rightp);break;
    case TADDR:propagate(expr.vleng);propagate(expr.memoffset);break;
    case TLIST:expr.listp.forEach(propagate);break;
    case TTEMP:nw=subfor(expr.memalloc);if(nw)expr.memalloc=nw;break;
    }
  }
  function tempalloc(expr){
    if(!expr)return null;
    switch(expr.tag){
    case TEXPR:expr.leftp=tempalloc(expr.leftp);expr.rightp=tempalloc(expr.rightp);break;
    case TADDR:expr.vleng=tempalloc(expr.vleng);expr.memoffset=tempalloc(expr.memoffset);break;
    case TLIST:for(var i=0;i<expr.listp.length;i++)expr.listp[i]=tempalloc(expr.listp[i]);break;
    case TTEMP:expr.vleng=tempalloc(expr.vleng);return cpexpr(altmpn(expr));
    }
    return expr;
  }
  function containscall(p){
    if(p===null||p===undefined)return false;
    switch(p.tag){
    case TADDR:return containscall(p.vleng)||containscall(p.memoffset);
    case TCONST:case TERROR:return false;
    case TEXPR:
      if(p.opcode===OPCALL||p.opcode===OPCCALL)return true;
      return containscall(p.vleng)||containscall(p.leftp)||containscall(p.rightp);
    case TLIST:for(var i=0;i<p.listp.length;i++)if(containscall(p.listp[i]))return true;return false;
    }
    return true;
  }
  /* optcse.c rmcommaop: a comma's left side becomes a statement of its own before the slot */
  function rmcommaop(p,sl){
    var leftp,rightp;
    if(!p)return null;
    switch(p.tag){
    case TEXPR:
      leftp=p.leftp;rightp=p.rightp;
      leftp=rmcommaop(leftp,sl);
      if(p.opcode===OPCOMMA){optinsert(SKEQ,leftp,0,0,sl);return rmcommaop(rightp,sl)}
      p.leftp=leftp;
      p.rightp=rmcommaop(rightp,sl);
      return p;
    case TLIST:for(var i=0;i<p.listp.length;i++)p.listp[i]=rmcommaop(p.listp[i],sl);return p;
    case TADDR:p.memoffset=rmcommaop(p.memoffset,sl);return p;
    }
    return p;
  }
  /* statement-level helpers for the put/optbuff choice exec.c, io.c and proc.c make everywhere */
  function xif(p,l){if(optimflag)optbuff(SKIFN,p,l,0);else putif(p,l)}
  function xgoto(l){if(optimflag)optbuff(SKGOTO,null,l,0);else putgoto(l)}
  function xlabel(l){if(optimflag)optbuff(SKLABEL,null,l,0);else putlabel(l)}
  function xeq(lp,rp){if(optimflag)optbuff(SKEQ,mkexpr(OPASSIGN,lp,rp),0,0);else puteq(lp,rp)}

  /* ---------------- optcse.c: common subexpressions, block by block. Each basic block gets a list of identifiers (IDblocks:
     variables, temporaries and constants) and a list of value nodes, one for each computation in it; a computation found again
     while its operands are unchanged is a duplicate, and prunetrees gives the first a temporary that the others use. The C keeps
     the places of subtrees as pointers (expptr *); here a place is {o, k}, the object (or array) and the key (or index) that
     hold it. The identifier lists are ordered by where the IDblocks lie in memory, which is the order they were made in. ---------------- */
  var current_BB=null,idseq=0;
  function rget(r){return r.o[r.k]}
  function rset(r,v){r.o[r.k]=v}
  function mergedeps(lnode,rnode){
    var l1=lnode?lnode.deplist:[],l2=rnode?rnode.deplist:[],i=0,j=0,out=[];
    while(i<l1.length||j<l2.length){
      if(i>=l1.length)out.push(l2[j++]);
      else if(j>=l2.length)out.push(l1[i++]);
      else if(l1[i].seq<l2[j].seq)out.push(l1[i++]);
      else if(l1[i].seq>l2[j].seq)out.push(l2[j++]);
      else{out.push(l1[i++]);j++}
    }
    return out;
  }
  function removenode(nodep){
    if(nodep===null)return;
    nodep.deplist.forEach(function(idp){
      var k=idp.headnodelist.indexOf(nodep);
      if(k>=0)idp.headnodelist.splice(k,1);
    });
    nodep.is_dead=true;
  }
  function killid(idp){
    idp.headnodelist.slice().forEach(function(n){removenode(n)});
    idp.headnodelist=[];
  }
  function idstg(e){return e.tag===TTEMP?0:(e.vstg||0)} /* a temporary's block has 0 where an address's vstg is */
  function killdepnodes(idp){
    var thismemno,q;
    if(idstg(idp.idaddr)===STGCOMMON){
      for(q=current_BB.headid;q;q=q.next)if(idstg(q.idaddr)===STGCOMMON)killid(q);
    }else if(idstg(idp.idaddr)===STGEQUIV){
      thismemno=idp.idaddr.memno;
      for(q=current_BB.headid;q;q=q.next)if(idstg(q.idaddr)===STGEQUIV&&q.idaddr.memno===thismemno)killid(q);
    }else killid(idp);
  }
  function appendnode(nodep){
    nodep.deplist.forEach(function(idp){
      if(idp.idaddr.tag===TADDR||idp.idaddr.tag===TTEMP)idp.headnodelist.unshift(nodep);
    });
  }
  function addadep(idp,nodep){
    var L=nodep.deplist,i=0;
    while(i<L.length&&idp.seq>L[i].seq)i++;
    L.splice(i,0,idp);
  }
  function newnode(expr,left,right,rslt){
    var p={opp:expr,parent:null,lc:left,rc:right,rs:rslt,n_dups:0,is_dead:false,next:null,deplist:mergedeps(left,right),duplist:[]};
    if(current_BB.headnode===null)current_BB.headnode=p;
    else if(current_BB.tailnode)current_BB.tailnode.next=p;
    current_BB.tailnode=p;
    return p;
  }
  function newid(idaddr){
    var p={seq:++idseq,idaddr:null,initval:null,assgnval:null,headnodelist:[],next:null};
    p.initval=newnode(idaddr,null,null,null);
    p.initval.rs=p.initval;
    addadep(p,p.initval);
    p.idaddr=idaddr;
    return p;
  }
  function addadup(parent,nodep){
    var child;
    nodep.duplist.unshift(parent);
    ++nodep.n_dups;
    if((child=nodep.lc)&&child.n_dups){child.duplist.shift();--child.n_dups}
    if((child=nodep.rc)&&child.n_dups){child.duplist.shift();--child.n_dups}
  }
  function samebase(ep1,ep2){
    if(ep1.tag===ep2.tag)switch(ep2.tag){
    case TTEMP:if(ep1.memalloc===ep2.memalloc)return true;break;
    case TADDR:
      if(ep1.vstg===ep2.vstg){
        switch(ep1.vstg){
        case STGEQUIV:case STGCOMMON:
          if(ep1.memno===ep2.memno&&ISCONST(ep1.memoffset)&&ISCONST(ep2.memoffset)&&ep1.memoffset.ci===ep2.memoffset.ci)return true;
          break;
        default:if(ep1.memno===ep2.memno)return true;
        }
      }
      break;
    case TCONST:
      if(ep1.vtype===ep2.vtype){
        switch(ep1.vtype){
        case TYSHORT:case TYLONG:if(ep1.ci===ep2.ci)return true;break;
        case TYREAL:case TYDREAL:if(dcmp(ep1.cd[0],ep2.cd[0])===0)return true;break;
        case TYCOMPLEX:case TYDCOMPLEX:if(dcmp(ep1.cd[0],ep2.cd[0])===0&&dcmp(ep1.cd[1],ep2.cd[1])===0)return true;break;
        }
      }
      break;
    default:badtag('samebase',ep2.tag);
    }
    return false;
  }
  function findid(idaddr){
    var idp;
    if(current_BB.headid===null)current_BB.headid=newid(idaddr);
    idp=current_BB.headid;
    for(;;){
      if(samebase(idp.idaddr,idaddr))break;
      if(idp.next===null){idp.next=newid(idaddr);idp=idp.next;break}
      idp=idp.next;
    }
    return idp;
  }
  function findnode(ep,leftc,rightc){
    for(var p=current_BB.headnode;p;p=p.next){
      if(!p.is_dead&&p.lc===leftc&&p.rc===rightc&&
        ((ep.tag===TEXPR&&p.opp.tag===TEXPR&&p.opp.opcode===ep.opcode&&p.opp.vtype===ep.vtype)||ep.tag===TADDR||ep.tag===TTEMP))
        return p;
    }
    return null;
  }
  function scanchain(listp,i){ /* the value nodes of a list's items from the i-th on */
    var lnode,rnode,nw;
    if(i>=listp.length)return null;
    lnode=scantree({o:listp,k:i});
    rnode=scanchain(listp,i+1);
    nw=newnode(listp,lnode,rnode,null);
    nw.rs=nw;
    return nw.rs;
  }
  function scantree(pp){
    var lnode,rnode,rsltnode,nw,p,idp,ap;
    p=rget(pp);
    if(p===null||p===undefined)return null;
    switch(p.tag){
    case TCONST:return findid(p).initval;
    case TTEMP:case TADDR:
      idp=findid(p);
      if(idp.assgnval)return idp.assgnval;
      lnode=idp.initval;
      rnode=scantree(p.tag===TTEMP?{o:p,k:'memalloc'}:{o:p,k:'memoffset'});
      rsltnode=findnode(p,lnode,rnode);
      if(rsltnode)return rsltnode;
      nw=newnode(p,lnode,rnode,null);nw.rs=nw;nw.parent=pp;
      return nw.rs;
    case TLIST:return scanchain(p.listp,0);
    case TEXPR:
      lnode=scantree({o:p,k:'leftp'});
      rnode=scantree({o:p,k:'rightp'});
      switch(p.opcode){
      case OPASSIGN:
        ap=p.leftp;
        idp=findid(ap);
        killdepnodes(idp);
        if(!ap.isarray){if(rnode.is_dead)idp.assgnval=idp.initval;else idp.assgnval=rnode}
        nw=newnode(p,idp.initval,null,null);
        appendnode(nw);
        nw.rs=nw;
        return nw.rs;
      case OPPLUSEQ:case OPSTAREQ: /* not made common: too much trouble */
        ap=p.leftp;
        idp=findid(ap);
        killdepnodes(idp);
        idp.assgnval=null;
        nw=newnode(p,lnode,rnode,null);nw.rs=nw;
        return nw.rs;
      case OPCALL: /* the variables passed may change: what depends on them is gone */
        if(p.rightp)p.rightp.listp.forEach(function(d){
          if(d.tag===TADDR||d.tag===TTEMP){idp=findid(d);killdepnodes(idp);idp.assgnval=null}
        });
        nw=newnode(p,lnode,rnode,null);nw.rs=nw;
        return nw.rs;
      case OPCONCAT:case OPADDR:case OPCOLON:case OPLSHIFT:
        nw=newnode(p,lnode,rnode,null);nw.rs=nw;
        return nw.rs;
      case OPCOMMA:badop('scantree',OPCOMMA);break;
      default:
        rsltnode=findnode(p,lnode,rnode);
        if(rsltnode){addadup(pp,rsltnode);return rsltnode}
        nw=newnode(p,lnode,rnode,null);nw.rs=nw;nw.parent=pp;
        appendnode(nw);
        return nw.rs;
      }
      break;
    default:badtag('scantree',p.tag);
    }
  }
  function prunetrees(){
    var tempv,p,i,dl,as,addr_tree1=null,tree2=null;
    for(p=current_BB.headnode;p;p=p.next){
      if(p.rs===null){ /* a statement's mark: the temporaries' assignments found in the one before go before it */
        if(addr_tree1&&tree2)rset(addr_tree1,fixtype(mkexpr(OPCOMMA,tree2,rget(addr_tree1))));
        addr_tree1=p.opp;
        tree2=null;
      }
      if(p.n_dups){
        if(p.opp.tag===TADDR)fatal('prunetrees: common address'); /* needs OPINDIRECT; addresses are never made common */
        tempv=mktemp(p.opp.vtype,p.opp.vleng);
        as=fixtype(mkexpr(OPASSIGN,cpexpr(tempv),p.opp));
        tree2=tree2?fixtype(mkexpr(OPCOMMA,tree2,as)):as;
        rset(p.parent,cpexpr(tempv));
        dl=p.duplist;
        for(i=0;i<dl.length-1;i++){frexpr(rget(dl[i]));rset(dl[i],cpexpr(tempv))}
        frexpr(rget(dl[i]));
        rset(dl[i],tempv);
        frtemp(tempv);
      }
    }
    if(addr_tree1&&tree2)rset(addr_tree1,fixtype(mkexpr(OPCOMMA,tree2,rget(addr_tree1))));
  }
  function rewritebb(bb){
    var sp,r;
    if(bb===null)return;
    current_BB=bb;
    for(sp=current_BB.first;;sp=sp.next){
      switch(sp.type){
      case SKEQ:case SKIFN:case SKCMGOTO:case SKCALL:
        r={o:sp,k:'expr'};
        newnode(r,null,null,null);
        scantree(r);
        break;
      }
      if(sp===current_BB.last)break;
    }
    prunetrees();
    current_BB=null;
  }
  function optcse(){
    var sl,bb;
    for(sl=firstslot;sl;sl=sl.next)sl.expr=rmcommaop(sl.expr,sl);
    for(bb=firstblock;bb;bb=bb.next)rewritebb(bb);
  }

  /* ---------------- optloop.c: loop optimizations. In each DO loop, and each loop a backward GO TO to a label makes, what is
     computed from values the loop does not change is moved before the loop into a temporary of its own ---------------- */
  var OL_SCFREE=0,OL_SCSAFE=1;
  var oltable=null,olfirst=null,ollast=null,olnewcode=null,olcommonset=false,olcomocount=0;
  /* the table of variables: storage class and number (for a temporary, its block), and how often each is set and used */
  function olfreetable(){oltable={addr:{},temps:new Map(),order:[]}}
  function ollookup(p){
    var vstg,memno,q;
    switch(p.tag){
    case TTEMP:
      q=oltable.temps.get(p.memalloc);
      if(!q){q={vstg:0,memno:p.memalloc,sets:0,uses:0,setfirst:false};oltable.temps.set(p.memalloc,q);oltable.order.push(q)}
      return q;
    case TADDR:vstg=p.vstg;memno=p.memno;break;
    default:badtag('lookup',p.tag);
    }
    var key=vstg+':'+memno;
    q=oltable.addr[key];
    if(!q){q=oltable.addr[key]={vstg:vstg,memno:memno,sets:0,uses:0,setfirst:false};oltable.order.push(q)}
    return q;
  }
  function optloops(){
    var match,nextslot,sl1,sl2,lastlabslot,lab;
    if(!optimflag)return;
    lastlabslot=null;olcomocount=0;
    for(sl1=firstslot;sl1;sl1=nextslot){
      nextslot=sl1.next;
      switch(sl1.type){
      case SKLABEL:lastlabslot=sl1;break;
      case SKGOTO:
        if(lastlabslot&&sl1.label===lastlabslot.label){
          lab=newlabel();
          olfirst=optinsert(SKLABEL,null,lab,0,lastlabslot.next);
          ollast=sl1;
          ollast.label=lab;
          optloop();
        }
        break;
      case SKDOHEAD:
        match=0;
        for(sl2=sl1;sl2;sl2=sl2.next){
          if(sl2.type===SKDOHEAD)match++;
          else if(sl2.type===SKENDDO)match--;
          if(match===0)break;
        }
        if(sl2)ollast=sl2;else fatal('unmatched do in code buffer');
        if(sl2.type!==SKENDDO)fatal('internal error in optloops');
        ollast=ollast.nullslot; /* the SKNULL slot after the loop's end */
        olfirst=sl1;
        optloop();
        break;
      }
    }
  }
  function optloop(){olnewcode=null;olmodify()}
  function olmodify(){
    var sp,s;
    olfreetable();
    olscanvars();
    for(sp=olfirst;sp!==ollast.next;sp=sp.next)
      switch(sp.type){
      case SKEQ:case SKARIF:case SKASGOTO:case SKCALL:case SKCMGOTO:case SKIFN:case SKSTOP:case SKRETURN:case SKPAUSE:case SKIOIFN:
        s=olanex(sp.expr);
        if(s===OL_SCSAFE)olremovesafe(sp,'expr');
        break;
      }
    olfreetable();
  }
  function olscanvars(){
    var sp;
    olcommonset=false;
    for(sp=olfirst;sp!==ollast.next;sp=sp.next)
      switch(sp.type){
      case SKARIF:case SKASGOTO:case SKCALL:case SKCMGOTO:case SKIFN:case SKSTOP:case SKRETURN:case SKPAUSE:case SKIOIFN:case SKEQ:
        olsetsuses(sp.expr);break;
      }
    if(olcommonset)oltable.order.forEach(function(p){if(p.vstg===STGCOMMON){p.sets++;p.setfirst=false}});
  }
  function olsetsuses(p){
    var lhs,varinfo,args,i;
    if(!p)return;
    switch(p.tag){
    case TEXPR:
      switch(p.opcode){
      default:
        olsetsuses(p.leftp);olsetsuses(p.rightp);olsetsuses(p.vleng);break;
      case OPASSIGN:
        switch(p.leftp.tag){
        case TTEMP:lhs=p.leftp;break;
        case TADDR:lhs=p.leftp;olsetsuses(lhs.memoffset);olsetsuses(lhs.vleng);break;
        default:fatal('O6:  l-value expected');
        }
        olsetsuses(p.rightp);olsetsuses(p.vleng);
        varinfo=ollookup(lhs);
        varinfo.sets++;
        if(varinfo.uses===0)varinfo.setfirst=true;
        break;
      case OPSTAREQ:case OPPLUSEQ:
        if(p.leftp.tag!==TADDR&&p.leftp.tag!==TTEMP)fatal('O7:  l-value expected');
        lhs=p.leftp;
        olsetsuses(p.leftp);olsetsuses(p.rightp);olsetsuses(p.vleng);
        varinfo=ollookup(lhs);
        varinfo.sets++;
        break;
      case OPCALL:
        if(p.leftp.tag!==TADDR)fatal('O8:  subprogram expected');
        olsetsuses(p.rightp);olsetsuses(p.vleng);
        if(p.leftp.vstg===STGINTR)break;
        olcommonset=true;
        if(!p.rightp)break;
        args=p.rightp.listp;
        for(i=0;i<args.length;i++){
          lhs=args[i];
          if(lhs.tag===TADDR){
            switch(lhs.vstg){
            case STGARG:case STGAUTO:case STGBSS:case STGINIT:case STGCOMMON:case STGEQUIV:case STGREG:case STGPREG:
              ollookup(lhs).sets++;
            }
          }else if(lhs.tag===TTEMP)ollookup(lhs).sets++;
        }
        break;
      }
      return;
    case TTEMP:ollookup(p).uses++;return;
    case TADDR:
      olsetsuses(p.memoffset);olsetsuses(p.vleng);
      ollookup(p).uses++;
      return;
    case TLIST:p.listp.forEach(olsetsuses);return;
    case TCONST:case TERROR:return;
    default:fatal('O9:  bad tag value');
    }
  }
  function olanex(p){
    var s1,s2,s3,varinfo,setfirst,expr,i;
    if(p===null||p===undefined)return OL_SCSAFE;
    switch(p.tag){
    case TCONST:return OL_SCSAFE;
    case TLIST:
      for(i=0;i<p.listp.length;i++){
        s1=olanex(p.listp[i]);
        if(s1===OL_SCSAFE)olremovesafe(p.listp,i);
      }
      return OL_SCFREE;
    case TEXPR:
      s1=olanex(p.leftp);s2=olanex(p.rightp);s3=olanex(p.vleng);
      switch(p.opcode){
      case OPASSIGN:
        expr=p.leftp;
        varinfo=ollookup(expr);
        setfirst=varinfo.setfirst&&varinfo.sets===1;
        if(expr.tag===TTEMP&&setfirst&&s2===OL_SCSAFE&&s3===OL_SCSAFE){olmovefrtemp(expr);return OL_SCSAFE}
        if(s2===OL_SCSAFE)olremovesafe(p,'rightp');
        if(s3===OL_SCSAFE)olremovesafe(p,'vleng');
        return OL_SCFREE;
      case OPNEG:case OPNOT:case OPABS:case OPADDR:case OPBITNOT:
        if(s2===OL_SCSAFE&&s3===OL_SCSAFE)return s1;
        return OL_SCFREE;
      case OPCONV:
        if(s2!==OL_SCSAFE||s3!==OL_SCSAFE)return OL_SCFREE;
        if(ISINT(p.vtype))return s1;
        if(ISINT(p.leftp.vtype))return s1;
        return OL_SCFREE;
      case OPSTAR:
        if(ISINT(p.vtype))return safeop();
        if(olsafefactor(p.leftp)||olsafefactor(p.rightp))return safeop();
        return floatop();
      case OPPLUS:case OPMINUS:
        if(ISINT(p.vtype))return safeop();
        return floatop();
      case OPOR:case OPAND:case OPEQV:case OPNEQV:case OPLT:case OPEQ:case OPGT:case OPLE:case OPNE:case OPGE:case OPLSHIFT:
      case OPMIN:case OPMAX:case OPBITOR:case OPBITAND:case OPBITXOR:case OPRSHIFT:
        return safeop();
      default:
        if(s1===OL_SCSAFE)olremovesafe(p,'leftp');
        if(s2===OL_SCSAFE)olremovesafe(p,'rightp');
        if(s3===OL_SCSAFE)olremovesafe(p,'vleng');
        return OL_SCFREE;
      }
    case TTEMP:
      varinfo=ollookup(p);
      return varinfo.sets===0?OL_SCSAFE:OL_SCFREE;
    case TADDR:
      s1=olanex(p.memoffset);s2=olanex(p.vleng);
      varinfo=ollookup(p);
      if(varinfo.sets===0){
        if(s1===OL_SCSAFE){if(s2===OL_SCFREE)olremovesafe(p,'memoffset');return s2}
        if(s2===OL_SCSAFE)olremovesafe(p,'vleng');
        return OL_SCFREE;
      }
      if(s1===OL_SCSAFE)olremovesafe(p,'memoffset');
      if(s2===OL_SCSAFE)olremovesafe(p,'vleng');
      return OL_SCFREE;
    default:return OL_SCFREE;
    }
    function floatop(){
      if(!(ISREAL(p.vtype)||ISCOMPLEX(p.vtype)))return OL_SCFREE;
      if(s1===OL_SCSAFE){
        olremovesafe(p,'leftp');
        if(s2===OL_SCSAFE)olremovesafe(p,'leftp'); /* optloop.c moves the left side a second time here, not the right */
        return OL_SCFREE;
      }
      if(s2===OL_SCSAFE)olremovesafe(p,'rightp');
      return OL_SCFREE;
    }
    function safeop(){
      if(p.vleng&&!ISCONST(p.vleng))return OL_SCFREE;
      if(s1===OL_SCSAFE){if(s2===OL_SCFREE)olremovesafe(p,'leftp');return s2}
      if(s2===OL_SCSAFE)olremovesafe(p,'rightp');
      return OL_SCFREE;
    }
  }
  function olsafefactor(p){ /* optloop.c takes C's abs(), an int's, so a real factor is cut to an integer first */
    if(!ISCONST(p))return false;
    if(ISINT(p.vtype)&&Math.abs(p.ci)<=1)return true;
    if(ISREAL(p.vtype)&&Math.abs(Math.trunc(dnumber(p.cd[0])))<=1)return true;
    return false;
  }
  function olworthcost(p){
    var cost,i,memoffset,vleng;
    if(p===null||p===undefined)return false;
    switch(p.tag){
    case TCONST:case TTEMP:return false;
    case TADDR:
      if((vleng=p.vleng)&&!ISCONST(vleng))return false; /* no temporaries of variable length */
      if((memoffset=p.memoffset)&&!ISCONST(memoffset))return true;
      return false;
    case TEXPR:return true;
    case TLIST:
      cost=0;
      for(i=0;i<p.listp.length;i++){if(olworthcost(p.listp[i]))return true;cost++}
      return cost>2;
    }
    return false;
  }
  function olremovesafe(obj,key){ /* obj[key]: the expression to move to before the loop */
    var ep=obj[key],ap,nslot;
    if(!olworthcost(ep))return;
    if(ep.tag===TEXPR&&ep.opcode===OPASSIGN){
      if(ep.leftp.tag!==TTEMP)fatal('non-TEMP in assignment to be moved in optloop');
      nslot=optinsert(SKEQ,ep,0,0,olfirst);
      obj[key]=cpexpr(ep.leftp);
    }else{
      ap=mktemp(ep.vtype,ep.vleng);
      nslot=optinsert(SKEQ,mkexpr(OPASSIGN,cpexpr(ap),ep),0,0,olfirst);
      obj[key]=ap;
      optinsert(SKFRTEMP,ap.memalloc,0,0,ollast.next);
    }
    olcomocount++;
    if(!olnewcode)olnewcode=nslot;
  }
  function olmovefrtemp(expr){
    var s;
    if(expr.tag!==TTEMP)badtag('movefrtemp',expr.tag);
    for(s=olfirst;s;s=s.next)
      if(s.type===SKFRTEMP&&s.expr===expr.memalloc){removeslot(s);insertslot(s,ollast.next);return}
  }

  /* ---------------- regalloc.c: variables kept in registers through DO loops. Each loop nest, innermost loop first, is
     scanned for the variables it uses and sets (scanvars), their references are counted (countrefs), the most used ones
     that fit get the registers left over (alreg), loads are put before the loop and stores after it, and the code inside
     is rewritten to use the registers (regwrite). The tables are hashed as regalloc.c's are, and walked in the same order,
     which decides which variables win registers. ---------------- */
  var LABTABSIZE=101,VARTABSIZE=1009,TABLELIMIT=12,maxregvar=MAXREGVAR;
  var MSKREGTYPES=M(TYLOGICAL)|M(TYADDR)|M(TYSHORT)|M(TYLONG)|M(TYREAL);
  var MSKVARS=M(STGAUTO)|M(STGBSS)|M(STGINIT)|M(STGCONST)|M(STGEQUIV)|M(STGARG)|M(STGCOMMON);
  function ISREGTYPE(x){return ONEOF(x,MSKREGTYPES)}
  function ISVAR(x){return (x.vclass===CLVAR||x.vclass===CLUNKNOWN)&&ONEOF(x.vstg,MSKVARS)}
  function newregdata(){return {vstg:0,vtype:0,memno:0,memoffset:0,refs:0,stgp:null,isarrayarg:false,istemp:false,isset:false,setfirst:false}}
  var ra_dqptr=null,ra_dqtop=null,ra_dqbottom=null,ra_dohead=null,ra_doend=null,ra_newcode=null,ra_dqp=null;
  var labeltable=[],vartable=[],commonvars=null,setlist=null,topregvar=0,toplcv=0,allset=false,currentaddr=null,loopcost=0;
  var regtab=[],rt=[],tabletop=0,linearcode=false,docount=0,globalbranch=false,commonunusable=false;
  var regdefined=[],memdefined=[],regaltered=[];
  (function(){var i;for(i=0;i<LABTABSIZE;i++)labeltable[i]=null;for(i=0;i<VARTABSIZE;i++)vartable[i]=null;
    for(i=0;i<MAXREGVAR;i++)regtab[i]=null;for(i=0;i<TABLELIMIT;i++)rt[i]=null})();
  /* regtab[i] for an index past its five entries: regalloc.c's static rt[] follows regtab[] in memory */
  function regtabx(i){return i<MAXREGVAR?regtab[i]:rt[i-MAXREGVAR]||null}

  function insertlabel(l){
    var key=l%LABTABSIZE,p;
    for(p=labeltable[key];p;p=p.link)if(p.labelno===l)return;
    labeltable[key]={link:labeltable[key],labelno:l};
  }
  function locallabel(l){
    for(var p=labeltable[l%LABTABSIZE];p;p=p.link)if(p.labelno===l)return true;
    return false;
  }
  function freelabtab(){for(var i=0;i<LABTABSIZE;i++)labeltable[i]=null}
  function getaddr(ap){
    var key,vstg,memno,q;
    if(!ISVAR(ap))fatal('regalloc: bad data sent to getaddr');
    vstg=ap.vstg;memno=ap.memno;
    key=(256*vstg+memno)%VARTABSIZE;
    for(q=vartable[key];q;q=q.link)
      if(q.vstg===vstg&&q.memno===memno){
        if(ap.istemp)q.istemp=true;
        if(ap.vtype!==q.vtype)q.mixedtype=true;
        if(!fixedaddress(ap))q.fixed=false;
        return q;
      }
    q={link:vartable[key],vtype:ap.vtype,vstg:vstg,memno:memno,istemp:!!ap.istemp,isset:false,loopset:false,freeuse:false,
      mixedtype:false,fixed:fixedaddress(ap),refs:0,commonlink:null,varlist:null};
    vartable[key]=q;
    if(vstg===STGCOMMON){q.commonlink=commonvars;commonvars=q}
    return q;
  }
  function getvar(ainfo,ap){
    var q,memoffset;
    if(!ISVAR(ap))fatal('regalloc:  bad data sent to getvar');
    memoffset=ap.memoffset.ci;
    for(q=ainfo.varlist;q;q=q.link)if(q.memoffset===memoffset)return q;
    q={link:ainfo.varlist,memoffset:memoffset,isset:false,isused:false,setfirst:false,unusable:false,refs:0,stgp:cpexpr(ap)};
    ainfo.varlist=q;
    return q;
  }
  function lookupaddr(vstg,memno){
    for(var q=vartable[(256*vstg+memno)%VARTABSIZE];q;q=q.link)if(q.vstg===vstg&&q.memno===memno)return q;
    fatal('regalloc:  lookupaddr');
  }
  function lookupvar(ainfo,memoffset){
    for(var q=ainfo.varlist;q;q=q.link)if(q.memoffset===memoffset)return q;
    fatal('regalloc:  lookupvar');
  }
  function invartable(p){
    for(var q=vartable[(256*p.vstg+p.memno)%VARTABSIZE];q;q=q.link)if(q.vstg===p.vstg&&q.memno===p.memno)return true;
    return false;
  }
  function freevartab(){for(var i=0;i<VARTABSIZE;i++)vartable[i]=null}
  function varloopset(){ /* only the first entry of each hash chain, as regalloc.c does */
    var p;
    for(var i=0;i<VARTABSIZE;i++)if((p=vartable[i]))if(p.isset)p.loopset=true;
  }
  function insertset(vstg,memno,memoffset){
    var p;
    if(allset)return;
    for(p=setlist;p;p=p.link)if(p.vstg===vstg&&p.memno===memno&&p.memoffset===memoffset)return;
    setlist={link:setlist,vstg:vstg,memno:memno,memoffset:memoffset};
  }
  function insetlist(vstg,memno,memoffset){
    if(allset)return true;
    for(var p=setlist;p;p=p.link)if(p.vstg===vstg&&p.memno===memno&&p.memoffset===memoffset)return true;
    return false;
  }
  function clearsets(){allset=false;setlist=null}

  function alreg(){
    var sp,i,p,q,sp1,sp2,addrinfo,varinfo,lp,toptrack,track=[],ap,ap1,rp,regp,done;
    if(nregvar>=maxregvar)return;
    commonvars=null;
    docount=0;
    for(sp=ra_dohead;sp!==ra_doend.next;sp=sp.next)
      if(docount>1)switch(sp.type){
        case SKDOHEAD:docount++;break;
        case SKENDDO:docount--;break;
      }
      else switch(sp.type){
        case SKLABEL:insertlabel(sp.label);break;
        case SKARIF:case SKASGOTO:case SKCALL:case SKCMGOTO:case SKEQ:case SKIFN:case SKIOIFN:case SKSTOP:case SKPAUSE:case SKRETURN:
          ra_scanvars(sp.expr);break;
        case SKDOHEAD:++docount;break;
        case SKENDDO:--docount;break;
        case SKNULL:case SKGOTO:case SKASSIGN:break;
        default:fatal('alreg-1: SKtype '+sp.type);
      }
    loopcost=0;
    docount=1;
    commonunusable=false;
    if(!ra_dohead.nullslot)fatal('missing dohead->nullslot -cbb');
    for(sp=ra_dohead.next,globalbranch=false;docount;sp=sp.next,clearsets(),globalbranch=false)
      if(docount>1)switch(sp.type){
        case SKDOHEAD:docount++;break;
        case SKENDDO:docount--;break;
      }
      else switch(sp.type){
        case SKARIF:
          if(!locallabel(sp.ctlinfo[0].labelno)||!locallabel(sp.ctlinfo[1].labelno)||!locallabel(sp.ctlinfo[2].labelno)){setall();globalbranch=true}
          countrefs(sp.expr);break;
        case SKASGOTO:setall();globalbranch=true;countrefs(sp.expr);break;
        case SKCMGOTO:
          lp=sp.ctlinfo;
          for(i=0;i<sp.label;i++)if(!locallabel(lp[i].labelno)){setall();globalbranch=true;break}
          countrefs(sp.expr);break;
        case SKDOHEAD:globalbranch=true;loopcost=2;docount++;break;
        case SKENDDO:docount=0;break;
        case SKGOTO:if(!locallabel(sp.label)){setall();globalbranch=true}break;
        case SKIFN:case SKIOIFN:
          if(!locallabel(sp.label)){setall();globalbranch=true}
          countrefs(sp.expr);break;
        case SKEQ:case SKCALL:case SKSTOP:case SKPAUSE:
          linearcode=true;countrefs(sp.expr);linearcode=false;break;
      }

    topregvar=toplcv=nregvar-1;
    for(i=0;i<nregvar;i++){
      ap=memversion(regnamep[i]);
      regtab[i]=rp=newregdata();
      rp.vstg=ap.vstg;rp.vtype=ap.vtype;rp.memno=ap.memno;rp.memoffset=ap.memoffset.ci;rp.isarrayarg=false;rp.stgp=ap;
    }
    for(i=0;i<MAXREGVAR;i++)track[i]=true;
    for(ra_dqp=ra_dqptr.down;ra_dqp;ra_dqp=ra_dqp.down){
      if(ra_dqp.nregvars-1>topregvar)topregvar=ra_dqp.nregvars-1;
      for(i=toplcv+1;i<ra_dqp.nregvars;i++)
        if(track[i]){
          if((regp=ra_dqp.reg[i])){
            if((rp=regtab[i])){if(!samevar(rp,regp))track[i]=false}
            else if(invartable(regp)){
              regtab[i]=rp=newregdata();
              rp.vstg=regp.vstg;rp.vtype=regp.vtype;rp.memno=regp.memno;rp.memoffset=regp.memoffset;
              addrinfo=lookupaddr(rp.vstg,rp.memno);
              if(regp.isarrayarg){rp.isarrayarg=true;rp.refs=addrinfo.refs}
              else{
                varinfo=lookupvar(addrinfo,regp.memoffset);
                rp.refs=varinfo.refs;rp.stgp=cpexpr(varinfo.stgp);rp.istemp=addrinfo.istemp;rp.isset=varinfo.isset;rp.setfirst=varinfo.setfirst;
              }
            }else track[i]=false;
          }else track[i]=false;
        }
    }
    toptrack=topregvar;
    for(i=toplcv+1;i<=topregvar;i++)
      if(regtab[i])if(!track[i]||regtab[i].refs<=0)regtab[i]=null;

    tabletop=-1;
    if(topregvar<maxregvar-1)
      for(i=0;i<VARTABSIZE;i++)
        for(p=vartable[i];p;p=p.link){
          entableaddr(p);
          if(!p.loopset&&!p.mixedtype&&p.vstg!==STGARG&&!(p.vstg===STGCOMMON&&(!p.fixed||commonunusable)))
            for(q=p.varlist;q;q=q.link)entablevar(q);
        }
    for(i=0;i<=tabletop&&topregvar+1<maxregvar;i++){
      if(inregtab(rt[i])||(loopcost&&rt[i].isset))continue;
      topregvar++;
      regtab[topregvar]=rp=newregdata();
      rp.vstg=rt[i].vstg;rp.vtype=rt[i].vtype;rp.memno=rt[i].memno;rp.memoffset=rt[i].memoffset;rp.refs=rt[i].refs;
      rp.stgp=cpexpr(rt[i].stgp);rp.isarrayarg=rt[i].isarrayarg;rp.istemp=rt[i].istemp;rp.isset=rt[i].isset;rp.setfirst=rt[i].setfirst;
    }

    for(i=toplcv+1;i<=topregvar;i++){
      if((rp=regtab[i])){
        if(rp.isarrayarg){
          ap=newaddr();ap.vstg=STGREG;ap.vtype=TYADDR;ap.vclass=CLVAR;ap.memno=regnum[i];ap.memoffset=ICON(0);
          ap1=newaddr();ap1.vstg=rp.vstg;ap1.vtype=rp.vtype;ap1.vclass=CLVAR;ap1.memno=rp.memno;ap1.memoffset=ICON(0);
          insertassign(ra_dohead,ap,addrof(ap1));
        }else if(!(rp.setfirst&&rp.istemp)){
          done=false;
          if(rp.istemp)
            for(sp=ra_newcode;sp&&sp!==ra_dohead;sp=sp.next)
              if(sp.type===SKEQ){
                ap=sp.expr.leftp;
                if(ap.vstg===rp.vstg&&ap.memno===rp.memno&&fixedaddress(ap)&&ap.memoffset.ci===rp.memoffset){changetoreg(ap,i);done=true;break}
              }
          if(!done){
            ap=cpexpr(rp.stgp);changetoreg(ap,i);
            insertassign(ra_dohead,ap,cpexpr(rp.stgp));
          }
        }
      }
    }
    for(i=toplcv+1;i<=topregvar;i++)
      if((rp=regtab[i]))
        if(rp.isset&&!(rp.istemp||rp.isarrayarg)){
          ap=cpexpr(rp.stgp);changetoreg(ap,i);
          appendassign(ra_doend,cpexpr(rp.stgp),ap);
        }

    docount=1;
    clearmems();
    setregs();
    sp=ra_dohead.next;
    if(loopcost)
      for(i=toptrack+1;i<=topregvar;i++)
        if((rp=regtab[i])&&!rp.isarrayarg){
          ap=cpexpr(rp.stgp);changetoreg(ap,i);
          insertassign(sp,cpexpr(rp.stgp),ap);
        }

    for(sp=ra_dohead.next;docount||sp.type!==SKNULL;sp=sp.next)
      if(docount>1){
        switch(sp.type){
        case SKDOHEAD:docount++;break;
        case SKENDDO:
          if(--docount===1){
            /* redundant stores to memory removed */
            sp1=sp.nullslot.next;
            while(sp1){
              if(regtomem(sp1)){
                ap=sp1.expr.rightp;sp2=sp1.next;
                for(i=toplcv+2;i<=toptrack;i++)if(regtab[i]&&regnum[i]===ap.memno){deleteslot(sp1);break}
                sp1=sp2;
              }else sp1=null;
            }
            /* register variables restored (the complement of the DOHEAD code) */
            sp1=sp.nullslot.next;
            for(i=toplcv+1;i<=topregvar;i++)
              if((rp=regtab[i]))
                if(!regdefined[i])
                  if(i>=ra_dqp.nregvars||!samevar(rp,ra_dqp.reg[i])){
                    ap=cpexpr(rp.stgp);changetoreg(ap,i);
                    insertassign(sp1,ap,cpexpr(rp.stgp));
                    regdefined[i]=true;
                  }
            clearmems();
            if(toplcv+1<maxregvar)memdefined[toplcv+1]=true;
            sp=sp1.prev;
          }
          break;
        }
      }else{
        setregs();
        for(i=0;i<=MAXREGVAR;i++)regaltered[i]=false;
        globalbranch=false;
        switch(sp.type){
        case SKLABEL:clearmems();break;
        case SKGOTO:if(!locallabel(sp.label))gensetall(sp);break;
        case SKENDDO:docount=0;break;
        case SKRETURN:gensetreturn(sp);linearcode=true;regwrite(sp,sp.expr);linearcode=false;break;
        case SKDOHEAD:
          /* a register variable of this loop not in a register in the inner loop is saved first */
          for(ra_dqp=ra_dqptr.down;ra_dqp;ra_dqp=ra_dqp.down)if(ra_dqp.dohead===sp)break;
          if(ra_dqp===null)fatal('confused in alreg loop analysis');
          for(i=toplcv+1;i<=topregvar;i++)
            if((rp=regtab[i]))
              if(!memdefined[i])
                if(i>=ra_dqp.nregvars||!samevar(rp,ra_dqp.reg[i])){
                  ap=cpexpr(rp.stgp);changetoreg(ap,i);
                  insertassign(sp,cpexpr(rp.stgp),ap);
                  memdefined[i]=true;regdefined[i]=false;
                }
          docount++;
          globalbranch=true;
          break;
        case SKEQ:case SKCALL:case SKSTOP:case SKPAUSE:
          linearcode=true;
          regwrite(sp,sp.expr);
          for(i=toplcv+1;i<=topregvar;i++)
            if(!regdefined[i]&&((rp=regtab[i])&&rp.isset)){
              ap=cpexpr(rp.stgp);changetoreg(ap,i);
              appendassign(sp,ap,cpexpr(rp.stgp));
              sp=sp.next;
              regdefined[i]=true;
            }
          linearcode=false;
          /* redundant register moves removed */
          if(regtoreg(sp)){
            ap=sp.expr.leftp;sp1=sp.prev;
            for(i=toplcv+1;i<=toptrack;i++)if(regtab[i]&&regnum[i]===ap.memno){deleteslot(sp);sp=sp1;break}
          }
          break;
        case SKARIF:
          if(!locallabel(sp.ctlinfo[0].labelno)||!locallabel(sp.ctlinfo[1].labelno)||!locallabel(sp.ctlinfo[2].labelno)){gensetall(sp);globalbranch=true}
          regwrite(sp,sp.expr);break;
        case SKASGOTO:gensetall(sp);globalbranch=true;regwrite(sp,sp.expr);break;
        case SKCMGOTO:
          lp=sp.ctlinfo;
          for(i=0;i<sp.label;i++)if(!locallabel(lp[i].labelno)){gensetall(sp);globalbranch=true;break}
          regwrite(sp,sp.expr);break;
        case SKIFN:case SKIOIFN:
          if(!locallabel(sp.label)){gensetall(sp);globalbranch=true}
          regwrite(sp,sp.expr);break;
        case SKNULL:case SKASSIGN:break;
        default:fatal('alreg-3: SKtype '+sp.type);
        }
        for(i=toplcv+1;i<=topregvar;i++)if(regaltered[i])memdefined[i]=false;
      }

    if(topregvar+1>highregvar)highregvar=topregvar+1;
    ra_dqptr.nregvars=topregvar+1;
    for(i=0;i<=topregvar;i++)
      if((rp=regtab[i])){
        ra_dqptr.reg[i]={vstg:rp.vstg,vtype:rp.vtype,memno:rp.memno,memoffset:rp.memoffset,isarrayarg:rp.isarrayarg};
        regtab[i]=null;
      }
    tabletop=-1; /* rt's entries are freed but left in place */
    varloopset();
  }

  function ra_scanvars(p){
    var ap,addrinfo,varinfo,q;
    if(p===null||p===undefined)return;
    switch(p.tag){
    case TCONST:return;
    case TEXPR:
      switch(p.opcode){
      case OPASSIGN:scanassign(p);return;
      case OPPLUSEQ:case OPSTAREQ:scanopeq(p);return;
      case OPCALL:scancall(p);return;
      default:ra_scanvars(p.vleng);ra_scanvars(p.leftp);ra_scanvars(p.rightp);return;
      }
    case TADDR:
      ap=p;
      ra_scanvars(ap.vleng);ra_scanvars(ap.memoffset);
      if(!ISVAR(ap))return;
      addrinfo=getaddr(ap);
      if(fixedaddress(ap)){
        if(ISREGTYPE(ap.vtype)){varinfo=getvar(addrinfo,ap);varinfo.isused=true}
      }else{
        addrinfo.freeuse=true;
        for(q=addrinfo.varlist;q;q=q.link)q.isused=true;
      }
      return;
    case TLIST:p.listp.forEach(ra_scanvars);return;
    default:badtag('regalloc:scanvars',p.tag);
    }
  }
  function scanassign(ep){
    var lhs,varinfo,addrinfo;
    ra_scanvars(ep.rightp);
    if(ep.leftp.tag===TADDR){
      lhs=ep.leftp;
      ra_scanvars(lhs.vleng);ra_scanvars(lhs.memoffset);
      if(lhs.vstg===STGREG||lhs.vstg===STGPREG)return;
      if(ISVAR(lhs)){
        addrinfo=getaddr(lhs);
        addrinfo.isset=true;
        if(docount>1)addrinfo.loopset=true;
        if(fixedaddress(lhs)&&ISREGTYPE(lhs.vtype)){
          varinfo=getvar(addrinfo,lhs);
          if(addrinfo.freeuse)varinfo.isused=true;
          varinfo.isset=true;
          if(!addrinfo.freeuse&&!varinfo.isused)varinfo.setfirst=true;
        }
      }
    }else badtag('regalloc:scanassign',ep.leftp.tag);
  }
  function scanopeq(ep){
    var lhs,addrinfo,varinfo;
    ra_scanvars(ep.rightp);
    if(ep.leftp.tag===TADDR){
      lhs=ep.leftp;
      ra_scanvars(lhs.vleng);ra_scanvars(lhs.memoffset);
      if(lhs.vstg===STGREG||lhs.vstg===STGPREG)return;
      if(ISVAR(lhs)){
        addrinfo=getaddr(lhs);
        addrinfo.isset=true;
        if(docount>1)addrinfo.loopset=true;
        if(fixedaddress(lhs)){
          if(ISREGTYPE(lhs.vtype)){varinfo=getvar(addrinfo,lhs);varinfo.isused=true;varinfo.isset=true}
        }
      } /* regalloc.c's else here sets freeuse through a pointer not yet set for this variable: no entry shows it */
    }else badtag('regalloc:scanopeq',ep.leftp.tag);
  }
  function scancall(ep){
    var lhs,ap,varinfo,addrinfo,args,k;
    lhs=ep.leftp;
    ra_scanvars(lhs.vleng);ra_scanvars(lhs.memoffset);
    if(ep.rightp===null||ep.rightp===undefined)return;
    if(lhs.vstg!==STGINTR){
      args=ep.rightp.listp;
      for(k=0;k<args.length;k++){
        if(args[k].tag===TADDR){
          ap=args[k];
          ra_scanvars(ap.vleng);ra_scanvars(ap.memoffset);
          if(!ISVAR(ap))continue;
          addrinfo=getaddr(ap);
          addrinfo.isset=true;
          if(docount>1)addrinfo.loopset=true;
          if(fixedaddress(ap)&&ISREGTYPE(ap.vtype)){
            varinfo=getvar(addrinfo,ap);
            if(ap.vstg!==STGCONST)varinfo.isset=true;
            varinfo.isused=true;
          }else addrinfo.freeuse=true;
        }else ra_scanvars(args[k]);
      }
    }else ra_scanvars(ep.rightp);
  }
  function fixedaddress(ap){
    if(!ap.memoffset)return false;
    return ISCONST(ap.memoffset)&&ISINT(ap.memoffset.vtype);
  }
  function countrefs(p){
    var ap,addrinfo,varinfo,vp,args,k;
    if(p===null||p===undefined)return;
    switch(p.tag){
    case TCONST:return;
    case TEXPR:
      switch(p.opcode){
      case OPCALL:
        if(p.leftp.tag!==TADDR)badtag('regalloc:countrefs',p.leftp.tag);
        countrefs(p.leftp.vleng);countrefs(p.leftp.memoffset);
        if(p.leftp.vstg!==STGINTR){
          if(!commonunusable){if(linearcode)setcommon();else commonunusable=true}
          if(p.rightp===null||p.rightp===undefined)return;
          args=p.rightp.listp;
          for(k=0;k<args.length;k++)
            if(args[k].tag===TADDR){
              ap=args[k];
              countrefs(ap.vleng);countrefs(ap.memoffset);
              if(!ISVAR(ap)||ap.vstg===STGCONST)continue;
              addrinfo=lookupaddr(ap.vstg,ap.memno);
              if(ap.vstg===STGARG)addrinfo.refs++;
              for(vp=addrinfo.varlist;vp;vp=vp.link)
                if(linearcode){
                  if(!insetlist(ap.vstg,ap.memno,vp.memoffset)){
                    if(addrinfo.istemp)vp.refs--;
                    else{vp.refs-=2;insertset(ap.vstg,ap.memno,vp.memoffset)}
                  }else vp.refs--;
                }else{if(!addrinfo.istemp)vp.unusable=true}
            }else countrefs(args[k]);
        }else{
          if(p.rightp===null||p.rightp===undefined)return;
          args=p.rightp.listp;
          for(k=0;k<args.length;k++)
            if(args[k].tag===TADDR){
              ap=args[k];
              countrefs(ap.vleng);countrefs(ap.memoffset);
              if(!ISVAR(ap)||ap.vstg===STGCONST)continue;
              addrinfo=lookupaddr(ap.vstg,ap.memno);
              addrinfo.refs++;
              for(vp=addrinfo.varlist;vp;vp=vp.link)
                if(!insetlist(ap.vstg,ap.memno,vp.memoffset)){vp.refs--;insertset(ap.vstg,ap.memno,vp.memoffset)}
            }else countrefs(args[k]);
        }
        return;
      case OPASSIGN:case OPPLUSEQ:case OPSTAREQ:
        countrefs(p.vleng);countrefs(p.rightp);
        ap=p.leftp;
        if(fixedaddress(ap)){
          if(globalbranch){countrefs(ap.vleng);countrefs(ap.memoffset)}
          else countrefs(ap);
        }else if(linearcode){
          countrefs(ap);
          for(vp=lookupaddr(ap.vstg,ap.memno).varlist;vp;vp=vp.link)vp.refs--;
        }else{
          countrefs(ap);
          for(vp=lookupaddr(ap.vstg,ap.memno).varlist;vp;vp=vp.link)vp.unusable=true;
        }
        return;
      default:countrefs(p.vleng);countrefs(p.leftp);countrefs(p.rightp);return;
      }
    case TADDR:
      ap=p;
      countrefs(ap.vleng);countrefs(ap.memoffset);
      if(!ISVAR(ap))return;
      addrinfo=lookupaddr(ap.vstg,ap.memno);
      if(ap.vstg===STGARG)addrinfo.refs++;
      if(fixedaddress(ap)){
        if(ISREGTYPE(ap.vtype)){varinfo=lookupvar(addrinfo,ap.memoffset.ci);varinfo.refs++}
      }else
        for(vp=addrinfo.varlist;vp;vp=vp.link)
          if(!insetlist(ap.vstg,ap.memno,vp.memoffset)){vp.refs--;insertset(ap.vstg,ap.memno,vp.memoffset)}
      return;
    case TLIST:p.listp.forEach(countrefs);return;
    default:badtag('regalloc:countrefs',p.tag);
    }
  }
  function regwrite(sp,p){
    var i,rp,args,ap,ap1,memoffset,k;
    if(p===null||p===undefined)return;
    switch(p.tag){
    case TCONST:return;
    case TEXPR:
      switch(p.opcode){
      case OPCALL:
        ap=p.leftp;
        regwrite(sp,ap.vleng);regwrite(sp,ap.memoffset);
        if(ap.vstg!==STGINTR){
          if(linearcode){
            gensetcommon(sp);
            for(i=toplcv+1;i<=topregvar;i++)if((rp=regtab[i])&&rp.vstg===STGCOMMON)regdefined[i]=false;
          }
          if(p.rightp===null||p.rightp===undefined)return;
          args=p.rightp.listp;
          for(k=0;k<args.length;k++)
            if(args[k].tag===TADDR){
              ap=args[k];
              regwrite(sp,ap.vleng);regwrite(sp,ap.memoffset);
              for(i=toplcv+1;i<=topregvar;i++){
                rp=regtab[i];
                if(rp&&!rp.isarrayarg&&!rp.istemp&&rp.vstg===ap.vstg&&rp.memno===ap.memno){
                  regdefined[i]=false;
                  if(!memdefined[i]){
                    ap1=cpexpr(rp.stgp);changetoreg(ap1,i);
                    insertassign(sp,cpexpr(rp.stgp),ap1);
                    memdefined[i]=true;
                  }
                }else if(rp&&rp.isarrayarg&&ap.vstg===STGARG&&ap.memno===rp.memno){ap.vstg=STGPREG;ap.memno=regnum[i]}
              }
            }else regwrite(sp,args[k]);
        }else{
          if(p.rightp===null||p.rightp===undefined)return;
          args=p.rightp.listp;
          for(k=0;k<args.length;k++)
            if(args[k].tag===TADDR){
              ap=args[k];
              regwrite(sp,ap.vleng);regwrite(sp,ap.memoffset);
              for(i=toplcv+1;i<=topregvar;i++){
                rp=regtab[i];
                if(rp&&!rp.isarrayarg&&!rp.istemp&&rp.vstg===ap.vstg&&rp.memno===ap.memno&&!memdefined[i]){
                  ap1=cpexpr(rp.stgp);changetoreg(ap1,i);
                  insertassign(sp,cpexpr(rp.stgp),ap1);
                  memdefined[i]=true;
                }else if(rp&&rp.isarrayarg&&ap.vstg===STGARG&&rp.memno===ap.memno){ap.vstg=STGPREG;ap.memno=regnum[i]}
              }
            }else regwrite(sp,args[k]);
        }
        return;
      case OPASSIGN:case OPPLUSEQ:case OPSTAREQ:
        regwrite(sp,p.vleng);regwrite(sp,p.rightp);
        ap=p.leftp;
        regwrite(sp,ap.vleng);regwrite(sp,ap.memoffset);
        if(ap.vstg===STGARG)
          for(i=toplcv+1;i<=topregvar;i++)
            if((rp=regtab[i])&&rp.isarrayarg&&rp.memno===ap.memno){ap.vstg=STGPREG;ap.memno=regnum[i];return}
        if(fixedaddress(ap)){
          memoffset=ap.memoffset.ci;
          for(i=toplcv+1;i<=topregvar;i++)
            if((rp=regtab[i])&&!rp.isarrayarg&&rp.vstg===ap.vstg&&rp.memno===ap.memno&&rp.memoffset===memoffset){
              changetoreg(ap,i);
              if(globalbranch){
                p.rightp=cpexpr(p);
                p.leftp=cpexpr(rp.stgp);
                p.opcode=OPASSIGN;
                memdefined[i]=true;
              }else{regaltered[i]=true;regdefined[i]=true}
            }
          return;
        }
        if(linearcode)
          for(i=toplcv+1;i<=topregvar;i++)
            if((rp=regtab[i])&&!rp.isarrayarg&&rp.vstg===ap.vstg&&rp.memno===ap.memno)regdefined[i]=false;
        return;
      default:regwrite(sp,p.vleng);regwrite(sp,p.leftp);regwrite(sp,p.rightp);return;
      }
    case TADDR:
      ap=p;
      regwrite(sp,ap.vleng);regwrite(sp,ap.memoffset);
      if(ap.vstg===STGARG)
        for(i=toplcv+1;i<=topregvar;i++)
          if((rp=regtab[i])&&rp.isarrayarg&&rp.memno===ap.memno){ap.vstg=STGPREG;ap.memno=regnum[i];return}
      if(fixedaddress(ap)){
        memoffset=ap.memoffset.ci;
        for(i=toplcv+1;i<=topregvar;i++)
          if((rp=regtab[i])&&!rp.isarrayarg&&rp.vstg===ap.vstg&&rp.memno===ap.memno&&rp.memoffset===memoffset){changetoreg(ap,i);return}
      }else
        for(i=toplcv+1;i<=topregvar;i++)
          if((rp=regtab[i])&&!rp.isarrayarg&&rp.vstg===ap.vstg&&rp.memno===ap.memno&&!memdefined[i]){
            ap1=cpexpr(rp.stgp);changetoreg(ap1,i);
            insertassign(sp,cpexpr(rp.stgp),ap1);
            memdefined[i]=true;
          }
      return;
    case TLIST:for(k=0;k<p.listp.length;k++)regwrite(sp,p.listp[k]);return;
    default:badtag('regalloc:regwrite',p.tag);
    }
  }
  function setcommon(){
    var ap,vp;
    for(ap=commonvars;ap;ap=ap.commonlink)
      for(vp=ap.varlist;vp;vp=vp.link)
        if(!insetlist(ap.vstg,ap.memno,vp.memoffset)){vp.refs-=2;insertset(ap.vstg,ap.memno,vp.memoffset)}
        else vp.refs--;
  }
  function setall(){
    var i,p,q;
    for(i=0;i<VARTABSIZE;i++)
      for(p=vartable[i];p;p=p.link){
        if(p.istemp||!p.isset)break;
        for(q=p.varlist;q;q=q.link)if(q.isset&&!insetlist(p.vstg,p.memno,q.memoffset))q.refs--;
      }
    allset=true;
  }
  function samevar(r1,r2){
    if(r1.vstg!==r2.vstg||r1.memno!==r2.memno||!!r1.isarrayarg!==!!r2.isarrayarg)return false;
    if(r1.isarrayarg)return true;
    return r1.memoffset===r2.memoffset;
  }
  function entableaddr(p){
    var refs,i;
    if(p.vstg!==STGARG){currentaddr=p;return}
    refs=p.refs;
    if(refs<=0)return;
    if(tabletop<0)tabletop=i=0;
    else if(refs>rt[tabletop].refs){
      if(tabletop+1<TABLELIMIT)tabletop++;
      for(i=tabletop;i>0;i--)if(refs>rt[i-1].refs)rt[i]=rt[i-1];else break;
    }else if(tabletop+1<TABLELIMIT)i=++tabletop;
    else return;
    rt[i]=newregdata();
    rt[i].vstg=p.vstg;rt[i].vtype=p.vtype;rt[i].memno=p.memno;rt[i].refs=refs;rt[i].isarrayarg=true;
  }
  function entablevar(p){
    var refs,i;
    if(p.unusable)return;
    refs=p.refs-loopcost;
    if(refs<=0)return;
    if(tabletop<0)tabletop=i=0;
    else if(refs>rt[tabletop].refs){
      if(tabletop+1<TABLELIMIT)tabletop++;
      for(i=tabletop;i>0;i--)if(refs>rt[i-1].refs)rt[i]=rt[i-1];else break;
    }else if(tabletop+1<TABLELIMIT)i=++tabletop;
    else return;
    rt[i]=newregdata();
    rt[i].vstg=currentaddr.vstg;rt[i].vtype=currentaddr.vtype;rt[i].memno=currentaddr.memno;rt[i].memoffset=p.memoffset;
    rt[i].refs=refs;rt[i].stgp=cpexpr(p.stgp);rt[i].isarrayarg=false;rt[i].istemp=currentaddr.istemp;rt[i].isset=p.isset;
    rt[i].setfirst=p.setfirst;
  }
  function inregtab(p){
    var rp;
    for(var i=0;i<=topregvar;i++)
      if((rp=regtab[i]))
        if(rp.vstg===p.vstg&&rp.memno===p.memno&&!!rp.isarrayarg===!!p.isarrayarg){
          if(rp.isarrayarg)return true;
          else if(rp.memoffset===p.memoffset)return true;
        }
    return false;
  }
  function changetoreg(ap,i){
    ap.vstg=STGREG;ap.memno=regnum[i];
    ap.memoffset=ICON(0);
    if(ap.vtype===TYSHORT)ap.vtype=TYINT; /* pcc keeps values in registers at least int wide */
    ap.istemp=false;
  }
  function insertassign(sp,dest,src){
    var ns=optinsert(SKEQ,mkexpr(OPASSIGN,dest,src),0,0,sp);
    if(sp===ra_dohead)if(!ra_newcode)ra_newcode=ns;
  }
  function appendassign(sp,dest,src){
    if(!sp)fatal('regalloc:appendassign');
    optinsert(SKEQ,mkexpr(OPASSIGN,dest,src),0,0,sp.next);
  }
  function regtomem(sp){
    var p,l,r,rx;
    if(sp.type!==SKEQ)return false;
    p=sp.expr;
    if(!p||p.tag!==TEXPR||p.opcode!==OPASSIGN)return false;
    r=p.rightp;
    if(r.tag!==TADDR||r.vstg!==STGREG)return false;
    l=p.leftp;
    if(l.tag!==TADDR)return false;
    rx=regtabx(r.memno); /* regalloc.c indexes regtab with the register's own number */
    return !!(rx&&l.vstg===rx.vstg&&l.memno===rx.memno&&fixedaddress(l)&&l.memoffset.ci===rx.memoffset);
  }
  function regtoreg(sp){
    var p,l,r;
    if(sp.type!==SKEQ)return false;
    p=sp.expr;
    if(!p||p.tag!==TEXPR||p.opcode!==OPASSIGN)return false;
    l=p.leftp;
    if(l.tag!==TADDR||l.vstg!==STGREG)return false;
    r=p.rightp;
    if(r.tag===TADDR&&r.vstg===STGREG&&r.memno===l.memno)return true;
    if(r.tag===TEXPR&&r.opcode===OPADDR&&r.leftp.tag===TADDR&&r.leftp.vstg===STGPREG&&r.leftp.memno===l.memno)return true;
    return false;
  }
  function deleteslot(sp){
    if(ra_newcode===sp){ra_newcode=sp.next;if(ra_newcode===ra_dohead)ra_newcode=null}
    delslot(sp);
  }
  function gensetall(sp){
    var i,rp,ap;
    for(i=toplcv+1;i<=topregvar;i++)
      if((rp=regtab[i]))
        if(rp.isset&&!(rp.istemp||rp.isarrayarg))
          if(!memdefined[i]){
            ap=cpexpr(rp.stgp);changetoreg(ap,i);
            insertassign(sp,cpexpr(rp.stgp),ap);
            memdefined[i]=true;
          }
  }
  function gensetcommon(sp){
    var i,rp,ap;
    for(i=toplcv+1;i<=topregvar;i++)
      if((rp=regtab[i]))
        if(rp.vstg===STGCOMMON&&!rp.isarrayarg)
          if(!memdefined[i]){
            ap=cpexpr(rp.stgp);changetoreg(ap,i);
            insertassign(sp,cpexpr(rp.stgp),ap);
            memdefined[i]=true;
          }
  }
  function gensetreturn(sp){
    var i,rp,ap;
    for(i=toplcv+1;i<=topregvar;i++)
      if((rp=regtab[i]))
        if((rp.vstg===STGCOMMON&&!rp.isarrayarg)||(rp.isset&&(saveall||rp.stgp.issaved)&&!(rp.istemp||rp.isarrayarg)))
          if(!memdefined[i]){
            ap=cpexpr(rp.stgp);changetoreg(ap,i);
            insertassign(sp,cpexpr(rp.stgp),ap);
            memdefined[i]=true;
          }
  }
  function clearmems(){
    var rp,i;
    for(i=0;i<=toplcv;i++)memdefined[i]=true;
    for(;i<=topregvar;i++)memdefined[i]=!((rp=regtab[i])&&rp.isset);
  }
  function setregs(){for(var i=0;i<=topregvar;i++)regdefined[i]=true}

  function regalloc(){
    var match,nextslot,sl1,sl2;
    if(!optimflag)return;
    docount=0;
    for(sl1=firstslot;sl1;sl1=nextslot){
      nextslot=sl1.next;
      switch(sl1.type){
      case SKDOHEAD:++docount;pushq(sl1);break;
      case SKENDDO:
        --docount;
        match=0;
        for(sl2=sl1;sl2;sl2=sl2.prev){
          if(sl2.type===SKDOHEAD)match++;
          else if(sl2.type===SKENDDO)match--;
          if(match===0)break;
        }
        if(sl2)ra_dohead=sl2;else fatal('unmatched enddo in code buffer');
        if(sl2.type!==SKDOHEAD)fatal('internal error in regalloc');
        for(ra_dqptr=ra_dqbottom;ra_dqptr;ra_dqptr=ra_dqptr.up)if(ra_dqptr.dohead===ra_dohead)break;
        if(!ra_dqptr)fatal('garbled doqueue in regalloc');
        ra_dqptr.doend=sl1.nullslot;
        if(docount===0){
          for(ra_dqptr=ra_dqbottom;ra_dqptr;ra_dqptr=ra_dqptr.up){
            ra_dohead=ra_dqptr.dohead;ra_doend=ra_dqptr.doend;
            alreg();
          }
          while(ra_dqtop)popq(ra_dqtop.dohead);
          docount=0;
          freelabtab();
          freevartab();
        }
        break;
      }
    }
  }
  function pushq(sp){
    var t;
    if(sp.type!==SKDOHEAD)fatal('regalloc:pushq:  DO statement expected');
    t={up:null,down:null,dohead:sp,doend:null,nregvars:0,reg:[null,null,null,null,null]};
    if(ra_dqbottom){t.up=ra_dqbottom;ra_dqbottom.down=t;ra_dqbottom=t}
    else ra_dqtop=ra_dqbottom=t;
  }
  function popq(sp){
    var t;
    if(!ra_dqtop)fatal('regalloc:popq:  empty DO queue');
    if(ra_dqtop.dohead!==sp)fatal('regalloc:popq:  garbled DO queue');
    t=ra_dqtop;
    ra_dqtop=t.down;
    if(ra_dqtop)ra_dqtop.up=null;else ra_dqbottom=null;
  }

  /* ---------------- main.c: the file, then the second pass over what it wrote ---------------- */
  p2pass('\t.stabs\t"'+infname+'",0x64,0,0,0\n'); /* filenamestab */
  fileinit();
  procinit();
  var cd=LX.cards(srcLines);
  cd.st.forEach(function(st){statement(st)});
  if(parstate!==OUTSIDE)endproc();
  doext();
  preven(ALIDOUBLE);
  /* /lib/f1 */
  var out=[];
  var F1=P.bsdPcc({fort:true,O:!!opt.O,E:function(l){out.push(l)}});
  p2rec.forEach(function(r){
    switch(r.k){
    case 'text':F1.text(r.s);break;
    case 'label':F1.label(r.n);break;
    case 'jump':F1.jump(r.n);break;
    case 'lbrac':F1.lbrac(r.off,r.treg,r.ftn);break;
    case 'rbrac':F1.rbrac();break;
    case 'expr':F1.expr(tree(r.t));break;
    }
  });
  function tree(n){
    var p=F1.node(n.op,n.type,n.left?tree(n.left):null,n.right?tree(n.right):null);
    p.lval=n.lval;p.rval=n.rval;p.name=n.name;
    return p;
  }
  if(opt.O&&P.bsdC2){ /* f77.c: /lib/c2 -f over /lib/f1's output */
    var c2o=P.bsdC2(out.join('\n')+'\n',true).split('\n');if(c2o[c2o.length-1]==='')c2o.pop();if(c2o[c2o.length-1]==='')c2o.pop();out=c2o;
  }
  return (sdbflag?asmT.concat(out,initT):asmT.concat(initT,out)).join('\n')+'\n'; /* f77.c: with -g, the data file last */
}
/* f77 -S's .s, or null when this file cannot lay the source out (raw: let what goes wrong be thrown); an error f77pass1 reports
   that the checks in f77.js do not make (those -i2's short integers bring) is left in P.bsdF77gen.err: {line, msg} */
P.bsdF77gen=function(file,src,opt,raw){
  P.bsdF77gen.err=null;
  if(raw)return pass1(file,src,opt||{});
  try{return pass1(file,src,opt||{})}
  catch(e){
    if(!(e instanceof Unsupported)&&typeof console!=='undefined')console.error(e);
    else if(/^error: /.test(e.message)&&e.line)P.bsdF77gen.err={line:e.line,msg:e.message.slice(7)};
    return null;
  }
};
});
