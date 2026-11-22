/* PHOSPHOR-9 terminal: machine "bsd-1987", c2, the VAX peephole optimizer cc -O runs (lib/c2: c2.h, c20.c, c21.c, c22.c,
   instrs.c2), loaded with the C compiler (later.js). It reads pcc's assembly language and writes it back improved as 4.3BSD's
   /lib/c2 does, routine by routine: the code is read into a list of nodes (input, getline, oplook), branches to branches,
   code after jumps, cross jumps, code motion and loop inversion are dealt with (refcount, iterate, xjump, codemove,
   comjump), registers and operands are followed backwards (bmove, bflow: three-address forms, address arithmetic, bit
   tests, fields) and forwards (rmove: redundant moves and tests, known register contents), branches are reversed where
   that is shorter (jumpsw), loops get sob, aob and acb instructions (addsob), and the result is printed in c2's layout
   (output). Its strings live in a byte memory of their own, as c2's do in the VAX's, so that its operands, its register
   records and its in-place edits of instructions behave as the C code's pointers do, with the VAX's signed characters.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   c2 (lib/c2) is 4.3BSD's, under the Regents' licence:

   Copyright (c) 1980, 1983, 1985, 1986 The Regents of the University of California. All rights reserved.

   Redistribution and use in source and binary forms, with or without modification, are permitted provided that the
   following conditions are met:
   1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following
      disclaimer.
   2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following
      disclaimer in the documentation and/or other materials provided with the distribution.
   3. Neither the name of the University nor the names of its contributors may be used to endorse or promote products
      derived from this software without specific prior written permission.

   THIS SOFTWARE IS PROVIDED BY THE REGENTS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
   LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL
   THE REGENTS OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
   (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
   INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
   NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH
   DAMAGE. */
Phosphor.setup(function(P){ /* taken up as it loads, with cc */
'use strict';
/* c2.h: node operators, branch kinds and operand types */
var JBR=1,CBR=2,JMP=3,LABEL=4,DLABEL=5,EROU=7,JSW=9,MOV=10,CLR=11,INC=12,DEC=13,TST=14,PUSH=15,CVT=16,CMP=17,ADD=18,SUB=19,
  BIT=20,BIC=21,BIS=22,XOR=23,COM=24,NEG=25,MUL=26,DIV=27,ASH=28,EXTV=29,EXTZV=30,INSV=31,CALLS=32,RET=33,CASE=34,SOB=35,
  TEXT=36,DATA=37,BSS=38,ALIGN=39,END=40,MOVZ=41,WGEN=42,SOBGEQ=43,SOBGTR=44,AOBLEQ=45,AOBLSS=46,ACB=47,MOVA=48,PUSHA=49,
  LGEN=50,SET=51,MOVC3=52,RSB=53,JSB=54,MFPR=55,MTPR=56,PROBER=57,PROBEW=58,LCOMM=59,COMM=60;
var JEQ=0,JNE=1,JLE=2,JGE=3,JLT=4,JGT=5,JLOS=8,JHIS=9,JLO=10,JHI=11,JBC=12,JBS=13,JLBC=14,JLBS=15,JBCC=16,JBSC=17,JBCS=18,
  JBSS=19;
var BYTE=1,WORD=2,LONG=3,FFLOAT=4,DFLOAT=5,QUAD=6,OP2=7,OP3=8,OPB=9,OPX=10,GFLOAT=11,HFLOAT=12,OCTA=13;
var TYPB=BYTE,TYPW=WORD,TYPL=LONG,TYPQ=QUAD,TYPO=OCTA,TYPF=FFLOAT,TYPD=DFLOAT,TYPG=GFLOAT,TYPH=HFLOAT;
var C2_ASIZE=128,NREG=12,RT1=12,RT2=13,RT3=14,RT4=15,LABHS=127,NUSE=6,NRG=NREG+5;
function T(a,b){return a|(b<<8)}
function U(a,b){return a|(b<<4)}
function sx8(v){return (v<<24)>>24}
function sx16(v){return (v<<16)>>16}
function isdigit(c){return c>=48&&c<=57}
function isspace(c){return c===32||(c>=9&&c<=13)}

/* c22.c: revbr and the operator table, instrs.c2 */
var revbr=[JNE,JEQ,JGT,JLT,JGE,JLE,JNE,JEQ,JHI,JLO,JHIS,JLOS,JBS,JBC,JLBS,JLBC,JBSC,JBCC,JBSS,JBCS];
var OPS=[
".word",WGEN, ".int",LGEN, ".long",LGEN, ".data",DATA, ".text",TEXT, ".align",ALIGN, ".globl",EROU, ".comm",COMM,
".lcomm",LCOMM, ".set",SET, "jbc",T(CBR,JBC), "jlbc",T(CBR,JLBC), "jbs",T(CBR,JBS), "jlbs",T(CBR,JLBS), "jbcc",T(CBR,JBCC),
"jbsc",T(CBR,JBSC), "jbcs",T(CBR,JBCS), "jbss",T(CBR,JBSS), "jbr",JBR, "jlss",T(CBR,JLT), "jlssu",T(CBR,JLO),
"jleq",T(CBR,JLE), "jlequ",T(CBR,JLOS), "jeql",T(CBR,JEQ), "jeqlu",T(CBR,JEQ), "jneq",T(CBR,JNE), "jnequ",T(CBR,JNE),
"jgeq",T(CBR,JGE), "jgequ",T(CBR,JHIS), "jgtr",T(CBR,JGT), "jgtru",T(CBR,JHI), "chmk",0, "chme",0, "chms",0, "chmu",0,
"prober",T(PROBER,TYPB), "probew",T(PROBEW,TYPB), "rei",0, "ldpctx",0, "svpctx",0, "mtpr",T(MTPR,TYPL), "mfpr",T(MFPR,TYPL),
"xfc",0, "bpt",0, "bugw",0, "bugl",0, "halt",0, "movb",T(MOV,TYPB), "movw",T(MOV,TYPW), "movl",T(MOV,TYPL), "movq",T(MOV,TYPQ),
"movo",T(MOV,TYPO), "movf",T(MOV,TYPF), "movd",T(MOV,TYPD), "movg",T(MOV,TYPG), "movh",T(MOV,TYPH), "pushl",T(PUSH,TYPL),
"clrb",T(CLR,TYPB), "clrw",T(CLR,TYPW), "clrf",T(CLR,TYPF), "clrl",T(CLR,TYPL), "clrd",T(CLR,TYPD), "clrg",T(CLR,TYPG),
"clrq",T(CLR,TYPQ), "clrh",T(CLR,TYPH), "clro",T(CLR,TYPO), "mnegb",T(NEG,TYPB), "mnegw",T(NEG,TYPW), "mnegl",T(NEG,TYPL),
"mnegf",T(NEG,TYPF), "mnegg",T(NEG,TYPG), "mnegd",T(NEG,TYPD), "mnegh",T(NEG,TYPH), "mcomb",T(COM,TYPB), "mcomw",T(COM,TYPW),
"mcoml",T(COM,TYPL), "cvtbw",T(CVT,U(TYPB,TYPW)), "cvtbl",T(CVT,U(TYPB,TYPL)), "cvtwb",T(CVT,U(TYPW,TYPB)),
"cvtwl",T(CVT,U(TYPW,TYPL)), "cvtlb",T(CVT,U(TYPL,TYPB)), "cvtlw",T(CVT,U(TYPL,TYPW)), "cvtbf",T(CVT,U(TYPB,TYPF)),
"cvtbd",T(CVT,U(TYPB,TYPD)), "cvtbg",T(CVT,U(TYPB,TYPG)), "cvtbh",T(CVT,U(TYPB,TYPH)), "cvtwf",T(CVT,U(TYPW,TYPF)),
"cvtwd",T(CVT,U(TYPW,TYPD)), "cvtwg",T(CVT,U(TYPW,TYPG)), "cvtwh",T(CVT,U(TYPW,TYPH)), "cvtlf",T(CVT,U(TYPL,TYPF)),
"cvtld",T(CVT,U(TYPL,TYPD)), "cvtlg",T(CVT,U(TYPL,TYPG)), "cvtlh",T(CVT,U(TYPL,TYPH)), "cvtfb",T(CVT,U(TYPF,TYPB)),
"cvtdb",T(CVT,U(TYPD,TYPB)), "cvtgb",T(CVT,U(TYPG,TYPB)), "cvthb",T(CVT,U(TYPH,TYPB)), "cvtfw",T(CVT,U(TYPF,TYPW)),
"cvtdw",T(CVT,U(TYPD,TYPW)), "cvtgw",T(CVT,U(TYPG,TYPW)), "cvthw",T(CVT,U(TYPH,TYPW)), "cvtfl",T(CVT,U(TYPF,TYPL)),
"cvtrfl",T(CVT,U(TYPF,TYPL)), "cvtdl",T(CVT,U(TYPD,TYPL)), "cvtrdl",T(CVT,U(TYPD,TYPL)), "cvtgl",T(CVT,U(TYPG,TYPL)),
"cvtrgl",T(CVT,U(TYPG,TYPL)), "cvthl",T(CVT,U(TYPH,TYPL)), "cvtrhl",T(CVT,U(TYPH,TYPL)), "cvtfd",T(CVT,U(TYPF,TYPD)),
"cvtfg",T(CVT,U(TYPF,TYPG)), "cvtfh",T(CVT,U(TYPF,TYPH)), "cvtdf",T(CVT,U(TYPD,TYPF)), "cvtdh",T(CVT,U(TYPD,TYPH)),
"cvtgf",T(CVT,U(TYPG,TYPF)), "cvtgh",T(CVT,U(TYPG,TYPH)), "cvthf",T(CVT,U(TYPH,TYPF)), "cvthd",T(CVT,U(TYPH,TYPD)),
"cvthg",T(CVT,U(TYPH,TYPG)), "movzbw",T(MOVZ,U(TYPB,TYPW)), "movzbl",T(MOVZ,U(TYPB,TYPL)), "movzwl",T(MOVZ,U(TYPW,TYPL)),
"cmpb",T(CMP,TYPB), "cmpw",T(CMP,TYPW), "cmpl",T(CMP,TYPL), "cmpf",T(CMP,TYPF), "cmpd",T(CMP,TYPD), "cmpg",T(CMP,TYPG),
"cmph",T(CMP,TYPH), "incb",T(INC,TYPB), "incw",T(INC,TYPW), "incl",T(INC,TYPL), "tstb",T(TST,TYPB), "tstw",T(TST,TYPW),
"tstl",T(TST,TYPL), "tstf",T(TST,TYPF), "tstd",T(TST,TYPD), "tstg",T(TST,TYPG), "tsth",T(TST,TYPH), "addb2",T(ADD,U(TYPB,OP2)),
"addh2",T(ADD,U(TYPH,OP2)), "addb3",T(ADD,U(TYPB,OP3)), "addh3",T(ADD,U(TYPH,OP3)), "addw2",T(ADD,U(TYPW,OP2)),
"addw3",T(ADD,U(TYPW,OP3)), "addl2",T(ADD,U(TYPL,OP2)), "addl3",T(ADD,U(TYPL,OP3)), "addf2",T(ADD,U(TYPF,OP2)),
"addf3",T(ADD,U(TYPF,OP3)), "addd2",T(ADD,U(TYPD,OP2)), "addd3",T(ADD,U(TYPD,OP3)), "addg2",T(ADD,U(TYPG,OP2)),
"addg3",T(ADD,U(TYPG,OP3)), "adwc",0, "adawi",0, "subb2",T(SUB,U(TYPB,OP2)), "subb3",T(SUB,U(TYPB,OP3)),
"subw2",T(SUB,U(TYPW,OP2)), "subw3",T(SUB,U(TYPW,OP3)), "subl2",T(SUB,U(TYPL,OP2)), "subl3",T(SUB,U(TYPL,OP3)),
"subf2",T(SUB,U(TYPF,OP2)), "subf3",T(SUB,U(TYPF,OP3)), "subd2",T(SUB,U(TYPD,OP2)), "subd3",T(SUB,U(TYPD,OP3)),
"subg2",T(SUB,U(TYPG,OP2)), "subg3",T(SUB,U(TYPG,OP3)), "subh2",T(SUB,U(TYPH,OP2)), "subh3",T(SUB,U(TYPH,OP3)),
"decb",T(DEC,TYPB), "decw",T(DEC,TYPW), "decl",T(DEC,TYPL), "sbwc",0, "mulb2",T(MUL,U(TYPB,OP2)), "mulb3",T(MUL,U(TYPB,OP3)),
"mulw2",T(MUL,U(TYPW,OP2)), "mulw3",T(MUL,U(TYPW,OP3)), "mull2",T(MUL,U(TYPL,OP2)), "mull3",T(MUL,U(TYPL,OP3)),
"mulf2",T(MUL,U(TYPF,OP2)), "mulf3",T(MUL,U(TYPF,OP3)), "muld2",T(MUL,U(TYPD,OP2)), "muld3",T(MUL,U(TYPD,OP3)),
"mulg2",T(MUL,U(TYPG,OP2)), "mulg3",T(MUL,U(TYPG,OP3)), "mulh2",T(MUL,U(TYPH,OP2)), "mulh3",T(MUL,U(TYPH,OP3)), "emodf",0,
"emul",0, "emodd",0, "emodg",0, "emodh",0, "divb2",T(DIV,U(TYPB,OP2)), "divb3",T(DIV,U(TYPB,OP3)), "divw2",T(DIV,U(TYPW,OP2)),
"divw3",T(DIV,U(TYPW,OP3)), "divl2",T(DIV,U(TYPL,OP2)), "divl3",T(DIV,U(TYPL,OP3)), "divf2",T(DIV,U(TYPF,OP2)),
"divf3",T(DIV,U(TYPF,OP3)), "divd2",T(DIV,U(TYPD,OP2)), "divd3",T(DIV,U(TYPD,OP3)), "divg2",T(DIV,U(TYPG,OP2)),
"divg3",T(DIV,U(TYPG,OP3)), "divh2",T(DIV,U(TYPH,OP2)), "divh3",T(DIV,U(TYPH,OP3)), "ediv",0, "bitb",T(BIT,TYPB),
"bitl",T(BIT,TYPL), "bitw",T(BIT,TYPW), "bisb2",T(BIS,U(TYPB,OP2)), "bisb3",T(BIS,U(TYPB,OP3)), "bisw2",T(BIS,U(TYPW,OP2)),
"bisw3",T(BIS,U(TYPW,OP3)), "bisl2",T(BIS,U(TYPL,OP2)), "bisl3",T(BIS,U(TYPL,OP3)), "bicb2",T(BIC,U(TYPB,OP2)),
"bicb3",T(BIC,U(TYPB,OP3)), "bicw2",T(BIC,U(TYPW,OP2)), "bicw3",T(BIC,U(TYPW,OP3)), "bicl2",T(BIC,U(TYPL,OP2)),
"bicl3",T(BIC,U(TYPL,OP3)), "xorb2",T(XOR,U(TYPB,OP2)), "xorb3",T(XOR,U(TYPB,OP3)), "xorw2",T(XOR,U(TYPW,OP2)),
"xorw3",T(XOR,U(TYPW,OP3)), "xorl2",T(XOR,U(TYPL,OP2)), "xorl3",T(XOR,U(TYPL,OP3)), "ashl",T(ASH,TYPL), "ashq",T(ASH,TYPQ),
"rotl",0, "polyf",0, "polyd",0, "polyg",0, "polyh",0, "pushr",0, "popr",0, "movpsl",0, "bispsw",0, "bicpsw",0,
"movab",T(MOVA,TYPB), "pushab",T(PUSHA,TYPB), "movaw",T(MOVA,TYPW), "pushaw",T(PUSHA,TYPW), "movaf",T(MOVA,TYPF),
"moval",T(MOVA,TYPL), "pushaf",T(PUSHA,TYPF), "pushal",T(PUSHA,TYPL), "pushad",T(PUSHA,TYPD), "pushag",T(PUSHA,TYPG),
"pushaq",T(PUSHA,TYPQ), "pushah",T(PUSHA,TYPH), "pushao",T(PUSHA,TYPO), "movad",T(MOVA,TYPD), "movag",T(MOVA,TYPG),
"movaq",T(MOVA,TYPQ), "movah",T(MOVA,TYPH), "movao",T(MOVA,TYPO), "index",0, "insque",0, "remque",0, "insqhi",0, "insqti",0,
"remqhi",0, "remqti",0, "ffc",0, "ffs",0, "extv",T(EXTV,TYPL), "extzv",T(EXTZV,TYPL), "cmpv",0, "cmpzv",0, "insv",T(INSV,-1),
"bneq",T(CBR,JNE), "bnequ",T(CBR,JNE), "beql",T(CBR,JEQ), "beqlu",T(CBR,JEQ), "bgtr",T(CBR,JGT), "bleq",T(CBR,JLE),
"bgeq",T(CBR,JGE), "blss",T(CBR,JLT), "bgtru",T(CBR,JHI), "blequ",T(CBR,JLOS), "bvc",T(CBR,0), "bvs",T(CBR,0),
"bgequ",T(CBR,JHIS), "bcc",T(CBR,JHIS), "blssu",T(CBR,JLO), "bcs",T(CBR,JLO), "brb",JBR, "brw",JBR, "jmp",JMP,
"bbs",T(CBR,JBS), "bbc",T(CBR,JBC), "bbss",T(CBR,JBSS), "bbcs",T(CBR,JBCS), "bbsc",T(CBR,JBSC), "bbcc",T(CBR,JBCC),
"bbssi",T(CBR,JBSS), "bbcci",T(CBR,JBCC), "blbs",T(CBR,JLBS), "blbc",T(CBR,JLBC), "acbb",T(ACB,TYPB), "acbw",T(ACB,TYPW),
"acbl",T(ACB,TYPL), "acbf",T(ACB,TYPF), "acbd",T(ACB,TYPD), "acbg",T(ACB,TYPG), "acbh",T(ACB,TYPH), "aoblss",AOBLSS,
"aobleq",AOBLEQ, "sobgeq",SOBGEQ, "sobgtr",SOBGTR, "caseb",T(CASE,TYPB), "casew",T(CASE,TYPW), "casel",T(CASE,TYPL), "bsbb",0,
"bsbw",0, "jsb",JSB, "rsb",T(JBR,RSB), "callg",CALLS, "calls",CALLS, "ret",T(JBR,RET), "movc3",MOVC3, "movc5",0, "movtc",0,
"movtuc",0, "cmpc3",0, "cmpc5",0, "scanc",0, "spanc",0, "locc",0, "skpc",0, "matchc",0, "crc",0, "movp",0, "cmpp3",0,
"cmpp4",0, "addp4",0, "addp6",0, "subp4",0, "subp6",0, "mulp",0, "divp",0, "cvtlp",0, "cvtpl",0, "cvtpt",0, "cvttp",0,
"cvtps",0, "cvtsp",0, "ashp",0, "editpc",0, "nop",0, "escd",0, "esce",0, "escf",0,
];
var optab=[],ophash=Object.create(null);
(function(){for(var i=0;i<OPS.length;i+=2){var e={s:OPS[i],opcode:sx16(OPS[i+1])};optab.push(e);
  if(!ophash[e.s])ophash[e.s]=e}})();
var OPLABEL={s:'',opcode:LABEL},OPEND={s:'',opcode:END},OPNULL={s:'',opcode:0},F77JSW={s:'.long',opcode:sx16(T(JSW,1))};
var biti=[1,2,4,8,16,32];
var bitsize=[0,8,16,32,32,64,64,0,0,0,0,64,128,128];
function bitsz(i){return i<0?biti[NUSE+i]:bitsize[i]} /* bitsize[] follows biti[] in c21.c's data */

/* the node of c2.h; op and subop are the VAX's signed chars, combop the short they make together */
function Node(){this._op=0;this._sub=0;this.refc=0;this.forw=null;this.back=null;this.ref=null;this.code=0;this.pop=null;
  this.labno=0;this.seq=0}
Object.defineProperty(Node.prototype,'op',{get:function(){return this._op},set:function(v){this._op=sx8(v)}});
Object.defineProperty(Node.prototype,'subop',{get:function(){return this._sub},set:function(v){this._sub=sx8(v)}});
Object.defineProperty(Node.prototype,'combop',{get:function(){return sx16((this._op&255)|(this._sub<<8))},
  set:function(v){this._op=sx8(v&255);this._sub=sx8((v>>8)&255)}});

/* c2's memory: bytes as signed chars, pointers as indices; 0 is NULL and reads as zeros */
var H,hp,ARENA0,LINE,CONLOC,CONVAL,CCLOC,BUF,SRCBF,SRCBI,L_fp,L_fpc,L_fpp,L_msp,L_zero,L_one,L_mcount;
var fflag=0,regs,uses,first,ZERO,curlp,lastrand,nchange,isn,lgensym,pos,siz,f,src,sp,out;
function grow(n){if(n>H.length){var h=new Int8Array(Math.max(n,H.length*2));h.set(H);H=h}}
function alloc(n){var a=hp;hp+=(n+7)&~3;grow(hp+8);return a} /* the space allocator, with a gap */
function scpy(d,s){while((H[d++]=H[s++])!==0);return d}
function putS(d,s){for(var i=0;i<s.length;i++)H[d++]=s.charCodeAt(i);H[d]=0}
function cstr(p){var s='';if(!p)return s;while(H[p]!==0)s+=String.fromCharCode(H[p++]&255);return s}
function lit(s){var p=alloc(s.length+1);putS(p,s);return p}
function nz(p){return p||ZERO}
function setup(){
  H=new Int8Array(1<<18);hp=64;
  LINE=alloc(4096);
  regs=[];for(var i=NRG;--i>=0;)regs[i]=alloc(252); /* malloc(C2_ASIZE) each, highest register first */
  for(i=NRG;i<20;i++)regs[i]=alloc(252);
  CONLOC=alloc(C2_ASIZE);CONVAL=alloc(C2_ASIZE);CCLOC=alloc(C2_ASIZE);
  BUF=alloc(C2_ASIZE*2);SRCBF=alloc(C2_ASIZE*2);SRCBI=alloc(C2_ASIZE*2);
  L_fp=lit('fp');L_fpc=lit('(fp),');L_fpp=lit('(fp)');L_msp=lit('-(sp)');L_zero=lit('$0');L_one=lit('$1');
  L_mcount=lit('mcount');
  ARENA0=hp;
  uses=[null,null,null,null,null,null];first=new Node();ZERO=new Node();
  isn=2000000;lgensym=[100000,200000,300000,400000,500000,600000,700000,800000,900000,1000000];
  nchange=0;lastrand=regs[RT1];curlp=LINE;pos=siz=f=0;
}
function copy(ap){
  if(H[ap]===0)return 0;
  var n=0,p=ap;do n++;while(H[p++]!==0);
  var np=alloc(n);scpy(np,ap);return np;
}

/* c20.c */
function getchar(){return sp<src.length?src.charCodeAt(sp++)&255:-1}
function getline(){
  var lp=LINE,c;
  while((c=getchar())!==-1&&isspace(c));
  while(c!==-1){
    if(c===58){H[lp++]=0;return OPLABEL}
    if(c===10){H[lp++]=0;return oplook()}
    H[lp++]=c;c=getchar();
  }
  H[lp++]=0;return OPEND;
}
function oplook(){
  var p=LINE,t='',p2;
  for(;H[p]!==0&&!isspace(H[p]);p++)t+=String.fromCharCode(H[p]&255);
  p2=p;while(isspace(H[p2]))++p2;curlp=p2;
  var e=ophash[t];if(e)return e;
  curlp=LINE;return OPNULL;
}
function getnum(p){
  var c,neg=0,n=0;
  if(H[p]===45){++neg;++p}
  while(isdigit(c=H[p++])){c-=48;n=(n*10+(neg?-c:c))|0}
  if(H[--p]!==0)return 0;
  return n;
}
function locuse(p){
  if(!isdigit(H[p])||H[p+1]!==102&&H[p+1]!==98||H[p+2])return 0;
  return lgensym[H[p]-48]-(H[p+1]===98?1:0);
}
function locdef(p){
  if(!isdigit(H[p])||H[p+1])return 0;
  return lgensym[H[p]-48]++;
}
function link(p,lastp,opp){p.forw=null;p.back=lastp;p.pop=opp;lastp.forw=p;p.ref=null;return p}
function input(){
  var p,lastp=first,opp,cp1,lp,ncase,mode,op8;
  for(;;){
    opp=getline();op8=opp.opcode&255;mode=0; /* 1: label, 2: branch, 3: mova, 4: anything else */
    switch(op8){
    case LABEL:mode=1;break;
    case LGEN:
      if(H[curlp]!==76&&!locuse(curlp)){mode=4;break}
      opp=F77JSW;mode=2;break;
    case JBR:mode=(opp.opcode===T(JBR,RET)||opp.opcode===T(JBR,RSB))?4:2;break;
    case CBR:case JMP:case JSW:case SOBGEQ:case SOBGTR:case AOBLEQ:case AOBLSS:case ACB:mode=2;break;
    case MOVA:mode=3;break;
    case SET:case COMM:case LCOMM:out.push(cstr(LINE)+'\n');continue;
    case BSS:case DATA:
      var totop=false;
      for(;;){
        out.push(cstr(LINE)+(opp.opcode===LABEL?':':'\n'));
        if(opp.opcode===TEXT){totop=true;break}
        if(END===(opp=getline()).opcode){out.push('.text\n');break} /* dangling .data is bad for you */
      }
      if(totop)continue;
      mode=4;break;
    default:mode=4;
    }
    p=new Node();
    if(mode===1){
      if(isdigit(H[LINE])&&(p.labno=locdef(LINE))||H[LINE]===76&&(p.labno=getnum(LINE+1))){
        p.combop=LABEL;
        if(p.labno<100000&&isn<=p.labno)isn=1+p.labno;
        p.code=0;
      }else{p.combop=DLABEL;p.labno=0;p.code=copy(LINE)}
    }else if(mode===2){
      p.combop=opp.opcode;p.code=0;cp1=curlp;
      if((!isdigit(H[cp1])||0===(p.labno=locuse(cp1)))&&(H[cp1]!==76||0===(p.labno=getnum(cp1+1)))){/* jbs, etc.? */
        while(H[cp1++]!==0);while(H[--cp1]!==44&&cp1!==curlp);
        if(cp1===curlp||(!isdigit(H[++cp1])||0===(p.labno=locuse(cp1)))&&(H[cp1]!==76||0===(p.labno=getnum(cp1+1))))
          p.labno=0;
        else H[--cp1]=0;
        p.code=copy(curlp);
      }
      if(isn<=p.labno)isn=1+p.labno;
    }else if(mode===3){
      p.combop=opp.opcode;p.code=0;cp1=curlp+1;
      if(H[cp1-1]===76||isdigit(H[cp1-1])){
        while(H[cp1++]!==44);H[--cp1]=0;
        if(0!==(p.labno=locuse(curlp))||0!==(p.labno=getnum(curlp+1)))p.code=copy(cp1+1);
        else{H[cp1]=44;p.code=copy(curlp)}
      }else{p.code=copy(--cp1);p.labno=0}
    }else{p.combop=opp.opcode;p.labno=0;p.code=copy(curlp)}
    lastp=link(p,lastp,opp);
    if(p.op===CASE){
      lp=curlp;while(H[lp++]!==0);while(H[--lp]!==36);ncase=getnum(lp+1);
      if(LABEL!==getline().opcode)throw new Error("c2: garbled 'case' instruction");
      do{
        if(WGEN!==getline().opcode)throw new Error("c2: garbled 'case' instruction");
        p=new Node();p.combop=JSW;p.code=0;
        lp=curlp;while(H[lp++]!==45);H[--lp]=0;p.labno=getnum(curlp+1);
        if(isn<=p.labno)isn=1+p.labno;
        lastp=link(p,lastp,null);
      }while(--ncase>=0);
    }
    if(opp.opcode===EROU)return 1;
    if(opp.opcode===END)return 0;
  }
}
function output(){
  var t=first,casebas=0;
  while((t=t.forw))switch(t.op){
  case END:return;
  case LABEL:out.push('L'+t.labno+':');continue;
  case DLABEL:out.push(cstr(t.code)+':');continue;
  case MOVA:
    if(t.labno===0){std(t);continue}
    out.push('mova'+'bwlq\0'.charAt(t.subop-BYTE)+'\tL'+t.labno+','+cstr(t.code)+'\n');continue;
  case JSW:
    if(t.subop!==0){out.push('.long\tL'+t.labno+'\n');continue} /* F77JSW */
    if(casebas===0){casebas=isn++;out.push('L'+casebas+':\n')}
    out.push('.word\tL'+t.labno+'-L'+casebas+'\n');continue;
  case CASE:casebas=0;std(t);continue;
  case MOV: /* -f (f77 -O): a floating move not followed by a conditional branch, and not of a constant, is written as an
     integer move of the same size */
    if(!fflag||(t.forw&&t.forw.op===CBR)||H[t.code]===36){std(t);continue}
    if(t.subop===FFLOAT){out.push('movl\t'+cstr(t.code)+'\n');continue}
    if(t.subop===DFLOAT||t.subop===GFLOAT){out.push('movq\t'+cstr(t.code)+'\n');continue}
    if(t.subop===HFLOAT){out.push('movo\t'+cstr(t.code)+'\n');continue}
    std(t);continue;
  default:std(t);
  }
  function std(t){
    if(t.pop===null){/* must find it */
      for(var i=0;i<optab.length;i++)if(optab[i].opcode===t.combop){t.pop=optab[i];break}
    }
    var s=t.pop?t.pop.s:'';
    if(t.code)s+='\t'+cstr(t.code);
    if(t.labno!==0)s+=(t.code?',':'\t')+'L'+t.labno;
    out.push(s+'\n');
  }
}
function refcount(){
  var p,lp,tp,labhash=[],i;
  for(i=0;i<LABHS;i++)labhash[i]=null;
  for(p=first.forw;p!==null;p=p.forw)
    if(p.op===LABEL){labhash[p.labno%LABHS]=p;p.refc=0}
  for(p=first.forw;p!==null;p=p.forw){
    if(p.combop===JBR||p.op===CBR||p.op===JSW||p.op===JMP||p.op===SOBGEQ||p.op===SOBGTR||p.op===AOBLEQ||p.op===AOBLSS
      ||p.op===ACB||(p.op===MOVA&&p.labno!==0)){
      p.ref=null;
      lp=labhash[p.labno%LABHS]||null;
      if(lp===null||p.labno!==lp.labno)
        for(lp=first.forw;lp!==null;lp=lp.forw)
          if(lp.op===LABEL&&p.labno===lp.labno)break;
      if(lp){
        tp=nz(nonlab(lp)).back;
        if(tp!==lp){p.labno=tp.labno;lp=tp}
        p.ref=lp;lp.refc++;
      }
    }
  }
  for(p=first.forw;p!==null;p=p.forw)
    if(p.op===LABEL&&p.refc===0&&(lp=nz(nonlab(p))).op&&lp.op!==JSW)decref(p);
}
function iterate(){
  var p,rp,p1;
  nchange=0;
  for(p=first.forw;p!==null;p=p.forw){
    if((p.op===JBR||p.op===CBR||p.op===JSW)&&p.ref){
      rp=nz(nonlab(p.ref));
      if(rp.op===JBR&&rp.labno&&p.labno!==rp.labno){
        p.labno=rp.labno;decref(p.ref);if(rp.ref)rp.ref.refc++;p.ref=rp.ref;nchange++;
      }
    }
    if(p.op===CBR&&(p1=p.forw).combop===JBR&&p.ref){/* combop: RET problems */
      rp=p.ref;
      do rp=rp.back;while(rp.op===LABEL);
      if(rp===p1){
        decref(p.ref);p.ref=p1.ref;p.labno=p1.labno;
        if(p.labno===0)p.code=p1.code;
        p1.forw.back=p;p.forw=p1.forw;p.subop=revbr[p.subop];p.pop=null;nchange++;
      }
    }
    if(p.op===JBR||p.op===JMP){
      while(p.forw&&p.forw.op!==LABEL&&p.forw.op!==DLABEL&&p.forw.op!==EROU&&p.forw.op!==END&&p.forw.op!==ALIGN
        &&p.forw.op!==0&&p.forw.op!==DATA){
        nchange++;
        if(p.forw.ref)decref(p.forw.ref);
        p.forw=p.forw.forw;p.forw.back=p;
      }
      rp=p.forw;
      while(rp&&rp.op===LABEL){
        if(p.ref===rp){p.back.forw=p.forw;p.forw.back=p.back;p=p.back;decref(rp);nchange++;break}
        rp=rp.forw;
      }
      xjump(p);
      p=codemove(p);
    }
  }
}
function xjump(p1){
  var p2,p3;
  if(!(p2=p1.ref))return;
  for(;;){
    while((p1=p1.back)&&p1.op===LABEL);
    while((p2=p2.back)&&p2.op===LABEL);
    if(!equop(p1,p2)||p1===p2)return;
    p3=insertl(p2);
    p1.combop=JBR;p1.pop=null;p1.ref=p3;p1.labno=p3.labno;p1.code=0;nchange++;
  }
}
function insertl(np){
  var lp;
  if(np.op===LABEL){np.refc++;return np}
  if(np.back.op===LABEL){np=np.back;np.refc++;return np}
  lp=new Node();lp.combop=LABEL;lp.labno=isn++;lp.ref=null;lp.code=0;lp.refc=1;
  lp.back=np.back;lp.forw=np;np.back.forw=lp;np.back=lp;
  return lp;
}
function codemove(ap){
  var p1=ap,p2,p3,t,tl,n;
  if(p1.op!==JBR||(p2=p1.ref)===null||p2===p1.forw)return p1;
  while(p2.op===LABEL)if((p2=p2.back)===null)return p1;
  if(p2.op===JBR||p2.op===JMP){
    p2=p2.forw;p3=p1.ref;
    while(p3){
      if(p3.op===JBR||p3.op===JMP){
        if(p1===p3)return p1;
        nchange++;
        p1.back.forw=p2;p1.forw.back=p3;p2.back.forw=p3.forw;p3.forw.back=p2.back;p2.back=p1.back;p3.forw=p1.forw;
        decref(p1.ref);
        return p2;
      }else p3=p3.forw;
    }
    return p1;
  }
  /* ivloop */
  if(p1.forw.op!==LABEL)return p1;
  p3=p2=p2.forw;
  n=16;
  do{if((p3=p3.forw)===null||p3===p1||--n===0)return p1}while(p3.op!==CBR||p3.labno!==p1.forw.labno);
  do if((p1=p1.back)===null)return ap;while(p1!==p3);
  p1=ap;
  tl=insertl(p1);
  p3.subop=revbr[p3.subop];p3.pop=null;
  decref(p3.ref);
  p2.back.forw=p1;p3.forw.back=p1;p1.back.forw=p2;p1.forw.back=p3;
  t=p1.back;p1.back=p2.back;p2.back=t;
  t=p1.forw;p1.forw=p3.forw;p3.forw=t;
  p2=insertl(p1.forw);
  p3.labno=p2.labno;
  if(p3.labno===0)p3.code=p2.code;
  p3.ref=p2;
  decref(tl);
  nchange++;
  return p3;
}
function comjump(){
  var p1,p2,p3;
  for(p1=first.forw;p1!==null;p1=p1.forw)
    if(p1.op===JBR&&(((p2=p1.ref)&&p2.refc>1)||p1.subop===RET||p1.subop===RSB))
      for(p3=p1.forw;p3!==null;p3=p3.forw)
        if(p3.op===JBR&&p3.ref===p2)backjmp(p1,p3);
}
function backjmp(ap1,ap2){
  var p1=ap1,p2=ap2,p3;
  for(;;){
    while((p1=p1.back)&&p1.op===LABEL);
    p2=p2.back;
    if(equop(p1,p2)){
      p3=insertl(p1);
      p2.back.forw=p2.forw;p2.forw.back=p2.back;
      p2=p2.forw;
      decref(p2.ref);
      p2.combop=JBR;/* to handle RET */
      p2.pop=null;p2.labno=p3.labno;p2.code=0;p2.ref=p3;
      nchange++;
    }else return;
  }
}

/* c21.c */
function redun3(p,split){/* check for 3 addr instr which should be 2 addr */
  if(OP3===((p.subop>>4)&15)){
    if(split)splitrand(p);
    if(equstr(regs[RT1],regs[RT3])&&(p.op===ADD||p.op===MUL||p.op===BIS||p.op===XOR)){
      var t=regs[RT1];regs[RT1]=regs[RT2];regs[RT2]=t;
    }
    if(equstr(regs[RT2],regs[RT3])){
      p.subop=(p.subop&15)|(OP2<<4);p.pop=null;
      lastrand=regs[RT2];H[regs[RT3]]=0;return 1;
    }
  }return 0;
}
function bmove(){
  var p,lastp,cp1,cp2,r,std;
  refcount();
  for(p=lastp=first;(p=p.forw)!==null;lastp=p);
  clearreg();clearuse();
  for(p=lastp;p!==first;p=p.back){
    r=(p.subop>>4)&15;
    if(OP2===r&&(cp1=p.code,H[cp1++])===36&&H[cp1++]===48&&H[cp1++]===44&&!source(cp1)){/* a no-op unless MUL or DIV */
      if(p.op===MUL){p.op=MOV;p.subop&=15;p.pop=null}
      else if(p.op===DIV){/* c2: zero divide, on the standard error */}
      else{delnode(p);continue}
    }
    if(OP3===r&&0!==redun3(p,1))newcode(p);
    std=false;
    switch(p.op){
    case LABEL:case DLABEL:
      for(r=NUSE;--r>=0;)if(uses[r])p.ref=(p.ref|0)|biti[r];
      break;
    case CALLS:clearuse();std=true;break;
    case 0:/* if we don't know what it is, assume that it can set anything */
      for(r=0;r<NUSE;++r)uses[r]=p;
      break;
    case SUB:
      std=true;
      if((p.subop&15)!==LONG)break;cp1=p.code;
      if(H[cp1++]!==36)break;splitrand(p);
      if(equstr(regs[RT2],L_fp)&&!indexa(regs[RT1])){/* address comp. */
        cp2=BUF;H[cp2++]=45;
        cp2=scpy(cp2,regs[RT1]+1)-1;
        cp2=scpy(cp2,L_fpc)-1;
        scpy(cp2,regs[RT3]);
        p.code=copy(BUF);p.combop=T(MOVA,LONG);p.pop=null;
      }else if(H[cp1++]===45&&0<=(r=getnum(cp1))){p.op=ADD;p.pop=null;H[--cp1]=36;p.code=cp1}
      break;
    case ADD:
      std=true;
      if((p.subop&15)!==LONG)break;cp1=p.code;
      if(H[cp1++]!==36)break;splitrand(p);
      if(isstatic(cp1)&&(r=isreg(regs[RT2]))>=0&&r<NUSE&&uses[r]===p.forw){
        /* address comp: addl2 $_foo,r0; movl r0,bar becomes movab _foo[r0],bar */
        var pnext=p.forw;
        if(pnext.op===MOV&&pnext.subop===LONG){
          cp2=scpy(BUF,regs[RT1]+1)-1;
          splitrand(pnext);
          if(r===isreg(regs[RT1])){
            delnode(p);p=pnext;p.op=MOVA;p.subop=BYTE;p.pop=null;
            H[cp2++]=91;cp2=scpy(cp2,regs[RT1])-1;H[cp2++]=93;H[cp2++]=44;scpy(cp2,regs[RT2]);
            p.code=copy(BUF);
          }
        }
      }else if(equstr(regs[RT2],L_fp)&&!indexa(regs[RT1])){/* address comp. */
        cp2=cp1-1;cp2=scpy(cp2,regs[RT1]+1)-1;cp2=scpy(cp2,L_fpp);H[--cp2]=44;
        p.combop=T(MOVA,LONG);p.pop=null;
      }else if(H[cp1++]===45&&0<=(r=getnum(cp1))){p.op=SUB;p.pop=null;H[--cp1]=36;p.code=cp1}
      break;
    case MUL:p=bmul(p);std=true;break;
    case ASH:p=bash(p);std=true;break;
    case EXTV:case EXTZV:p=bext(p);std=true;break;
    case CMP:p=bcmp(p);std=true;break;
    case JSB:
      if(equstr(p.code,L_mcount)){uses[0]=p;H[regs[0]]=-1}
      std=true;break;
    case JBR:case JMP:
      clearuse();
      if(p.subop===RET||p.subop===RSB){uses[0]=p;H[regs[0]]=-1;break}
      if(p.ref===null){std=true;break}/* jmp (r0) */
      /* falls through */
    case CBR:
      var lb=p.ref?p.ref.ref:0;
      if(lb)for(r=NUSE;--r>=0;)if(biti[r]&lb){uses[r]=p;H[regs[r]]=-1}
      break;
    case EROU:case JSW:case TEXT:case DATA:case BSS:case ALIGN:case WGEN:case END:break;
    default:std=true;
    }
    if(std)p=bflow(p);
  }
  for(p=first;p!==null;p=p.forw)if(p.op===LABEL||p.op===DLABEL)p.ref=null;/* erase our tracks */
}
function bmul(p){/* multiplication by constant powers of 2 becomes shifts */
  var r;
  splitrand(p);
  if(H[regs[RT1]]!==36||H[regs[RT1]+1]===45)return p;
  if((r=ispow2(getnum(regs[RT1]+1)))<0)return p;
  switch(r){
  case 0:/* mull3 $1,x,y */
    if(p.subop===U(LONG,OP3)){
      if(equstr(regs[RT2],regs[RT3])){delnode(p);p=p.forw}
      else{p.op=MOV;p.subop=LONG;p.pop=null;newcode(p);nchange++}
    }else if(p.subop===U(LONG,OP2)){delnode(p);p=p.forw}
    return p;
  case 1:/* mull2 $2,x */
    if(p.subop===U(LONG,OP2)&&!source(regs[RT2])){
      scpy(regs[RT1],regs[RT2]);p.op=ADD;p.pop=null;newcode(p);nchange++;
    }
    return p;
  }
  if(p.subop===U(LONG,OP3)||(p.subop===U(LONG,OP2)&&!source(regs[RT2]))){
    if(p.subop===U(LONG,OP2))scpy(regs[RT3],regs[RT2]);
    putS(regs[RT1],'$'+r);
    p.op=ASH;p.subop=LONG;p.pop=null;newcode(p);nchange++;
  }
  return p;
}
function bash(p){
  /* address comp: ashl $1,bar,r0; movab _foo[r0] becomes movl bar,r0; movaw _foo[r0]
     and ashl $2,r0,r0; movab _foo[r0] becomes moval _foo[r0] */
  var pf,shfrom,shto,shcnt,regfrom=0,cp1,cp2,regnum;
  splitrand(p);
  if(H[regs[RT1]]!==36)return p;
  if((shcnt=getnum(regs[RT1]+1))<1||shcnt>3)return p;
  if((shfrom=isreg(regs[RT2]))>=0)regfrom=copy(regs[RT2]);
  if((shto=isreg(regs[RT3]))>=0&&shto<NUSE&&uses[shto]===(pf=p.forw)&&(pf.op===MOVA||pf.op===PUSHA)&&pf.subop===BYTE){
    splitrand(pf);
    if(!indexa(regs[RT1]))return p;
    cp2=regs[RT1];
    if(!isstatic(cp2))return p;
    while(H[cp2++]!==91);
    if(H[cp2++]!==114||!isdigit(H[cp2]))return p;
    regnum=H[cp2++]-48;
    if(isdigit(H[cp2])){
      if(H[cp2+1]!==93)return p;
      regnum*=10;regnum+=H[cp2]-48;
    }
    if(regnum!==shto)return p;
    if(shfrom>=0){/* ashl $N,r*,r0 */
      delnode(p);
      if(shfrom!==shto){
        uses[shto]=null;splitrand(pf);
        cp2=regs[RT1];while(H[cp2++]!==91);
        cp1=regfrom;while((H[cp2++]=H[cp1++])!==0);
        H[--cp2]=93;H[++cp2]=0;
        newcode(pf);
      }
    }else{
      p.op=MOV;splitrand(p);
      scpy(regs[RT1],regs[RT2]);scpy(regs[RT2],regs[RT3]);H[regs[RT3]]=0;
      p.pop=null;newcode(p);
    }
    switch(shcnt){case 1:pf.subop=WORD;break;case 2:pf.subop=LONG;break;case 3:pf.subop=QUAD;break}
    nchange++;
    return p;
  }
  /* ashadd: RT2 and RT3 are simple registers here */
  if(shcnt===1&&equstr(regs[RT2],regs[RT3])){/* ashl $1,A,A becomes addl2 A,A */
    p.op=ADD;p.subop=U(LONG,OP2);p.pop=null;
    scpy(regs[RT1],regs[RT2]);H[regs[RT3]]=0;
    newcode(p);nchange++;
  }
  return p;
}
function bext(p){
  /* bit tests: extv A,$1,B,rC; tstl rC; jeql D becomes jbc A,B,D;
     byte and word fields: extv $n*8,$8,A,B becomes cvtbl n+A,B, extzv likewise movzbl, and so on */
  var pf,pn,flen,extreg,boff,coff,cp1,cp2;
  splitrand(p);
  if(H[regs[RT2]]!==36)return p;
  if((flen=getnum(regs[RT2]+1))<0)return p;
  if(flen===1){
    extreg=isreg(regs[RT4]);
    if(extreg<0||extreg>=NUSE)return p;
    if((pf=p.forw).op!==TST)return p;
    if(uses[extreg]&&uses[extreg]!==pf)return p;
    splitrand(pf);
    if(extreg!==isreg(regs[RT1]))return p;
    if((pn=pf.forw).op!==CBR)return p;
    if(pn.subop!==JEQ&&pn.subop!==JNE)return p;
    delnode(p);delnode(pf);
    pn.subop=(pn.subop===JEQ)?JBC:JBS;
    for(cp2=p.code;H[cp2++]!==44;);
    for(cp1=cp2;H[cp1++]!==44;);
    while(H[cp1]!==44)H[cp2++]=H[cp1++];H[cp2]=0;
    pn.code=p.code;pn.pop=null;
    uses[extreg]=null;
  }else if(flen===8||flen===16){
    if(H[regs[RT1]]!==36)return p;
    if((boff=getnum(regs[RT1]+1))<0)return p;
    coff=(boff/flen)|0;
    if(coff&&(isreg(regs[RT3])>=0))return p;
    if(boff<0||(boff%flen)!==0)return p;
    p.op=(p.op===EXTV)?CVT:MOVZ;
    p.subop=U((flen===8?BYTE:WORD),LONG);
    if(coff===0)scpy(regs[RT1],regs[RT3]);
    else putS(regs[RT1],(flen===8?coff:2*coff)+(H[regs[RT3]]===40?'':'+')+cstr(regs[RT3]));
    scpy(regs[RT2],regs[RT4]);
    H[regs[RT3]]=0;H[regs[RT4]]=0;
    p.pop=null;newcode(p);
  }
  nchange++;
  return p;
}
function bcmp(p){
  /* comparison to -63 to -1: cmpl r0,$-1; jeql becomes incl r0; jeql, and cmpl r0,$-63 becomes addl2 $63,r0 */
  var num,reg,r,regp=p.back,t;
  if(p.forw.op!==CBR)return p;
  if(p.forw.subop!==JEQ&&p.forw.subop!==JNE)return p;
  splitrand(p);
  if(H[regs[RT2]]!==36||H[regs[RT2]+1]!==45)return p;
  reg=r=isreg(regs[RT1]);
  if(r<0)return p;
  if(r<NUSE&&uses[r]!==null)return p;
  if(r>=NUSE&&regp.op===MOV&&p.subop===regp.subop){
    if(H[regp.code]!==114)return p;
    reg=H[regp.code+1]-48;
    if(isdigit(H[regp.code+2])||reg>=NUSE||uses[reg])return p;
  }
  if(r>=NUSE)return p;
  if(reg!==r)putS(regs[RT1],'r'+reg);
  if((num=getnum(regs[RT2]+2))<=0||num>63)return p;
  if(num===1){p.op=INC;H[regs[RT2]]=0}
  else{
    t=regs[RT1];regs[RT1]=regs[RT2];regs[RT2]=t;
    p.op=ADD;p.subop=U(p.subop,OP2);
    for(t=regs[RT1]+2;(H[t-1]=H[t])!==0;t++);
  }
  p.pop=null;newcode(p);
  nchange++;
  return p;
}
function rmove(){
  var p,r,r1;
  clearreg();
  for(p=first.forw;p!==null;p=p.forw){
    switch(p.op){
    case CVT:splitrand(p);mov(p);break;
    case MOV:
      splitrand(p);
      if((r=findrand(regs[RT1],p.subop))>=0){
        if(r===isreg(regs[RT2])&&p.forw.op!==CBR){delnode(p);break}
      }
      mov(p);break;
    case MFPR:case COM:case NEG:/* .rx,.wx */
    case ADD:case SUB:case BIC:case BIS:case XOR:case MUL:case DIV:case ASH:case MOVZ:/* .rx,.wx or .rx,.rx,.wx */
    case EXTV:case EXTZV:case INSV:/* .rx,.rx,.rx,.wx */
      splitrand(p);repladdr(p);dest(lastrand,p.subop);
      if(p.op===INSV)H[CCLOC]=0;
      break;
    case CLR:case INC:case DEC:/* .mx or .wx */
      splitrand(p);dest(lastrand,p.subop);
      if(p.op===CLR){
        if((r=isreg(regs[RT1]))>=0)savereg(r,L_zero,p.subop);
        else setcon(L_zero,regs[RT1],p.subop);
      }
      break;
    case TST:case PUSH:/* .rx */
      splitrand(p);
      lastrand=regs[RT1+1];/* fool repladdr into doing 1 operand */
      repladdr(p);
      if(p.op===TST&&equstr(lastrand=regs[RT1],CCLOC+1)&&((15&(H[CCLOC]>>4))===p.subop||equtype(H[CCLOC],p.subop))
        &&!source(lastrand)){
        delnode(p);p=p.back;nchange++;
      }
      setcc(lastrand,p.subop);
      break;
    case PROBER:case PROBEW:case CASE:case MOVC3:/* .rx,.rx,.rx */
    case MTPR:case CALLS:case CMP:case BIT:/* .rx,.rx */
      splitrand(p);
      /* fool repladdr into doing right number of operands */
      if(p.op===CASE||p.op===PROBER||p.op===PROBEW)lastrand=regs[RT4];
      else if(p.op===MOVC3)lastrand=regs[RT1];
      else lastrand=regs[RT3];
      repladdr(p);
      if(p.op===CALLS||p.op===MOVC3)clearreg();
      if(p.op===BIT)bitopt(p);
      H[CCLOC]=0;break;
    case CBR:
      if(p.subop>=JBC){
        splitrand(p);
        if(p.subop<JBCC)lastrand=regs[RT3];/* 2 operands can be optimized */
        else lastrand=regs[RT2];/* .mb destinations lose */
        repladdr(p);
      }
      H[CCLOC]=0;
      break;
    case JBR:redunbr(p);clearreg();break;
    default:clearreg();/* SOB too */
    }
  }
  function mov(p){
    repladdr(p);
    r=isreg(regs[RT1]);
    r1=isreg(regs[RT2]);
    dest(regs[RT2],p.subop);
    if(r>=0){
      if(r1>=0)savereg(r1,regs[r]+1,p.subop);
      else if(p.op!==CVT)savereg(r,regs[RT2],p.subop);
    }else if(r1>=0)savereg(r1,regs[RT1],p.subop);
    else if(p.op!==CVT)setcon(regs[RT1],regs[RT2],p.subop);
  }
}
function byondrd(p){/* the register "beyond last read/modify operand" */
  if(OP2===(p.subop>>4))return regs[RT3];
  switch(p.op){
  case MFPR:case JSB:case PUSHA:case TST:case INC:case DEC:case PUSH:return regs[RT2];
  case MTPR:case BIT:case CMP:case CALLS:return regs[RT3];
  case PROBER:case PROBEW:case CASE:case MOVC3:return regs[RT4];
  }
  return lastrand;
}
function bflow(p){
  var cp1,cp2,preg,r,r2,flow=-1,olduse=null,movit=false,nmatch,q,t;
  splitrand(p);
  if(p.op!==PUSH&&p.subop&&0<=(r=isreg(lastrand))&&r<NUSE&&uses[r]===p.forw){
    if(equtype(p.subop,H[regs[r]])
      ||((p.op===CVT||p.op===MOVZ)&&(15&H[regs[r]])&&compat(15&(p.subop>>4),H[regs[r]]))){
      if(H[regs[r]+1]!==0){/* send directly to destination */
        if(p.op===INC||p.op===DEC){
          if(p.op===DEC)p.op=SUB;else p.op=ADD;
          p.subop=(OP2<<4)+(p.subop&15);/* use 2 now, convert to 3 later */
          p.pop=null;
          scpy(regs[RT2],lastrand);/* copy reg */
          cp1=lastrand;H[cp1++]=36;H[cp1++]=49;H[cp1]=0;
        }
        cp1=regs[r]+1;cp2=lastrand;
        if(OP2===(p.subop>>4)){/* use 3 operand form of instruction */
          p.pop=null;
          p.subop+=(OP3-OP2)<<4;lastrand=cp2=regs[RT3];
        }
        scpy(cp2,cp1);
        if(p.op===MOVA&&p.forw.op===PUSH){p.op=PUSHA;H[regs[RT2]]=0;p.pop=null}
        else if(p.op===MOV&&p.forw.op===PUSH){p.op=PUSH;H[regs[RT2]]=0;p.pop=null}
        delnode(p.forw);
        if(0<=(r2=isreg(lastrand))&&r2<NUSE){uses[r2]=uses[r];uses[r]=null}
        redun3(p,0);
        newcode(p);flow=r;
      }else if(p.op===MOV&&p.forw.op!==EXTV&&p.forw.op!==EXTZV)movit=true;/* superfluous fetch */
    }else if(p.op===MOV&&(p.forw.op===CVT||p.forw.op===MOVZ)
      &&(p.forw.subop&15)/* if base or index, then forget it */
      &&compat(p.subop,p.forw.subop)&&!source(cp1=regs[RT1])
      &&!indexa(cp1))movit=true;
    if(movit){
      scpy(SRCBF,regs[RT1]);
      splitrand(p.forw);
      if(p.forw.op!==INC&&p.forw.op!==DEC)lastrand=byondrd(p.forw);
      nmatch=0;
      for(preg=RT1;preg<NRG&&regs[preg]!==lastrand;preg++)
        if(r===isreg(regs[preg])){scpy(regs[preg],SRCBF);++nmatch}
      if(nmatch===1){
        if(OP2===(p.forw.subop>>4)&&equstr(SRCBF,regs[RT2])){
          p.forw.pop=null;
          p.forw.subop+=(OP3-OP2)<<4;cp1=regs[RT3];
          H[cp1++]=114;H[cp1++]=r+48;H[cp1]=0;
        }
        delnode(p);p=p.forw;
        if(0<=(r2=isreg(SRCBF))&&r2<NUSE){uses[r2]=uses[r];uses[r]=null}
        redun3(p,0);
        newcode(p);flow=r;
      }else splitrand(p);
    }
  }
  /* adjust 'lastrand' past any 'read' or 'modify' operands. */
  lastrand=byondrd(p);
  /* a 'write' clobbers the register. */
  if((0<=(r=isreg(lastrand))&&r<NUSE)
    ||(OP2===(p.subop>>4)&&0<=(r=isreg(regs[RT2]))&&r<NUSE&&uses[r]===null)){
    /* writing a dead register is useless, but watch side effects */
    switch(p.op){
    case ACB:case AOBLEQ:case AOBLSS:case SOBGTR:case SOBGEQ:break;
    default:
      if(uses[r]===null){/* no direct uses, check for use of condition codes */
        q=p;
        while((q=nz(nonlab(q.forw))).combop===JBR)q=nz(q.ref);/* cc unused, unchanged */
        if(q.op!==CBR){/* ... and destroyed */
          preg=RT1;
          while(preg<NRG&&(cp1=regs[preg++])){
            if(cp1===lastrand){delnode(p);return p.forw}
            if(source(cp1)||equstr(cp1,lastrand))break;
          }
        }
      }
      flow=r;
    }
  }
  if(0<=(r=flow)){
    olduse=uses[r];
    uses[r]=null;
    H[regs[r]]=H[regs[r]+1]=0;
  }
  /* these two are here, rather than in bmove(), to go for 3-address code rather than fancy jbxx
     on sequences like bisl2 $64,r0; movl r0,foo */
  if(p.op===BIC){p=bicopt(p);splitrand(p);lastrand=byondrd(p)}
  if(p.op===BIS){bixprep(p,JBSS);lastrand=byondrd(p)}
  /* now look for 'read' or 'modify' (read & write) uses */
  preg=RT1;
  while(preg<NRG&&H[cp1=regs[preg++]]!==0){
    /* check for  r  */
    if(lastrand!==cp1&&0<=(r=isreg(cp1))&&r<NUSE&&uses[r]===null){
      uses[r]=p;cp2=regs[r];H[cp2++]=p.subop;
      if(p.op===ASH&&preg===RT1+1)H[cp2-1]=BYTE;/* stupid DEC */
      if(p.op===MOV||p.op===PUSH||p.op===CVT||p.op===MOVZ||p.op===COM||p.op===NEG){
        if(p.op===PUSH)cp1=L_msp;
        else{
          cp1=regs[RT2];
          if(0<=(r=isreg(cp1))&&r<NUSE&&uses[r]===null)
            uses[r]=olduse;/* reincarnation!! as in addl2 r0,r1; movl r1,r0; ret */
          if(p.op!==MOV)cp1=0;
        }
        if(cp1)scpy(cp2,cp1);
        else H[cp2]=0;
      }else H[cp2]=0;
      continue;
    }
    /* check for (r),(r)+,-(r),[r] */
    do if(H[cp1]===40||H[cp1]===91){/* get register number */
      cp2=++cp1;while(H[++cp1]!==41&&H[cp1]!==93);t=H[cp1];H[cp1]=0;
      if(0<=(r=isreg(cp2))&&r<NUSE&&(uses[r]===null||uses[r]===p)){
        uses[r]=p;H[regs[r]]=(H[--cp2]===91?OPX<<4:OPB<<4);
      }
      H[cp1]=t;
    }while(H[++cp1]!==0);
  }
  /* pushax or movax possibility? */
  cp1=regs[RT1];
  if(H[cp1++]===36&&isstatic(cp1)&&natural(regs[RT1])){
    if(p.combop===T(MOV,LONG)){
      if(H[regs[RT1]+1]===76&&0!==(p.labno=getnum(regs[RT1]+2))){
        cp1=p.code;while(H[cp1++]!==44);p.code=--cp1;
      }
      p.combop=T(MOVA,LONG);++p.code;p.pop=null;
    }else if(p.combop===T(PUSH,LONG)){
      p.combop=T(PUSHA,LONG);++p.code;p.pop=null;
    }else if((p.combop&0xFFFF)===T(ADD,U(LONG,OP3))&&0<=(r=isreg(regs[RT2]))){
      cp1=cp2=p.code;++cp1;
      do H[cp2++]=H[cp1];while(H[cp1++]!==44);H[cp2-1]=91;
      do H[cp2++]=H[cp1];while(H[cp1++]!==44);H[cp2-1]=93;
      if(!equstr(regs[RT3],L_msp))p.combop=T(MOVA,BYTE);
      else{p.combop=T(PUSHA,BYTE);H[cp2]=0}
      if(r<NUSE&&uses[r]===null){uses[r]=p;H[regs[r]]=OPX<<4}
      p.pop=null;
    }
  }
  return p;
}
function ispow2(n){/* -1 -> no; else -> log to base 2 */
  var log;n|=0;
  if(n===0||(n&(n-1)))return -1;log=0;
  for(;;){n>>=1;if(n===0)return log;++log;if(n===-1)return log}
}
function bitopt(p){
  /* change "bitx $<power_of_2>,a" followed by JEQ or JNE into JBC or JBS; splitrand has been called */
  var cp1,cp2,b;
  cp1=regs[RT1];cp2=regs[RT2];
  if(H[cp1++]!==36||!okio(cp2)||p.forw.op!==CBR||(p.forw.subop&-2)||0>(b=ispow2(getnum(cp1))))return;
  if(p.subop!==BYTE&&!(b===0&&p.subop===LONG)&&(source(cp2)||indexa(cp2)))return;
  if(b>=bitsize[p.subop]){/* you dummy! */
    if(source(cp2)){/* side effect: auto increment or decrement */
      p.pop=null;
      p.op=TST;--cp1;while((H[cp1++]=H[cp2++])!==0);
      H[regs[RT2]]=0;newcode(p);
    }else delnode(p);
    p=p.forw;
    if(p.subop===JEQ){p.combop=JBR;p.pop=null}
    else delnode(p);
    nchange++;return;
  }
  if((cp1=p.forw.code)){/* destination is not an internal label */
    scpy(regs[RT3],cp1);
  }
  if(b===0&&(p.subop===LONG||!(source(regs[RT2])||indexa(regs[RT2])))){/* JLB optimization, ala BLISS */
    scpy(regs[RT1],regs[RT2]);
    scpy(regs[RT2],regs[RT3]);
    H[regs[RT3]]=0;p.forw.subop+=JLBC-JBC;
    p.forw.pop=null;
  }else{
    cp1=regs[RT1]+1;
    if(b>9)H[cp1++]=((b/10)|0)+48;H[cp1++]=b%10+48;H[cp1]=0;/* $<bit_number> */
  }
  newcode(p);p.combop=p.forw.combop+((JBC-JEQ)<<8);
  p.labno=p.forw.labno;delnode(p.forw);
  p.pop=null;
}
function isfield(n){/* -1 -> no; else -> position of low bit */
  var p,t;n|=0;
  t=(((n-1)|n)+1)|0;
  if(n!==0&&(0===t||0<=ispow2(t))){
    p=0;while(!(n&1)){n>>=1;++p}return p;
  }else return -1;
}
function bixprep(p,bix){
  /* initial setup, single-bit checking for bisopt, bicopt; 0: don't bother any more, 1: worthwhile trying */
  var cp1,cp2;
  splitrand(p);cp1=regs[RT1];cp2=regs[RT2];
  if(H[cp1++]!==36||0>(pos=isfield(f=getnum(cp1)))
    ||!okio(cp2)||indexa(cp2)||source(cp2)||!okio(lastrand))return 0;
  f=(f|(f-1))|0;f=(f+1)|0;if(f===0)siz=32-pos;else siz=ispow2(f)-pos;
  if(siz===1&&pos>5&&(p.subop>>4)===OP2&&(p.subop&15)!==BYTE&&pos<bitsize[p.subop&15]){
    p.ref=insertl(p.forw);p.combop=CBR|(bix<<8);
    p.pop=null;
    p.labno=p.ref.labno;
    if(pos>9){H[cp1++]=((pos/10)|0)+48;pos%=10}
    H[cp1++]=pos+48;H[cp1]=0;newcode(p);return 0;
  }
  return 1;
}
function bicopt(p){
  /* use field operations or MOVZ if possible; done as part of bflow */
  var cp1,cp2,r,lhssiz,sop;
  if(!bixprep(p,JBCC))return p;
  if(f===0){/* the BIC isolates low order bits */
    siz=pos;pos=0;
    if((p.subop&15)===LONG&&H[regs[RT2]]!==36){/* result of EXTZV is long */
      /* save source of BICL in 'src' */
      scpy(SRCBI,regs[RT2]);
      if(p.back.op===ASH){/* try for more */
        splitrand(p.back);cp1=regs[RT1];cp2=regs[RT3];
        if(H[cp1++]===36&&H[regs[RT2]]!==36&&!indexa(regs[RT2])
          &&0>(f=getnum(cp1))&&equstr(SRCBI,cp2)
          &&0<=(r=isreg(cp2))&&r<NUSE
          &&siz-f<=32){/* a good ASH */
          pos-=f;scpy(SRCBI,regs[RT2]);
          delnode(p.back);
        }
      }
      /* the size of the left-hand operand of what the bicl will turn into */
      if(pos===0&&siz===16)lhssiz=WORD;/* movzwl */
      else lhssiz=BYTE;/* movzbl or extzvl */
      if(p.back.op===CVT||p.back.op===MOVZ){/* greedy, aren't we? */
        splitrand(p.back);cp1=regs[RT1];cp2=regs[RT2];
        sop=p.back.subop&15;/* type of LHS of CVT/MOVZ */
        if(equstr(SRCBI,cp2)&&okio(cp1)
          &&sop!==FFLOAT&&sop!==DFLOAT&&sop!==GFLOAT&&sop!==HFLOAT
          &&((!indexa(cp1)&&!autoid(cp1))||lhssiz===sop)
          &&0<=(r=isreg(cp2))&&r<NUSE
          &&bitsz(sop)>=(pos+siz)
          &&bitsz(p.back.subop>>4)>=(pos+siz)){/* good CVT */
          scpy(SRCBI,regs[RT1]);
          delnode(p.back);
        }
      }
      /* 'pos', 'siz' known; source of field is in 'src' */
      splitrand(p);/* retrieve destination of BICL */
      if((siz===8||siz===16)&&pos===0){
        p.combop=T(MOVZ,U(lhssiz,LONG));
        putS(LINE,cstr(SRCBI)+','+cstr(lastrand));
      }else{
        p.combop=T(EXTZV,LONG);
        putS(LINE,'$'+pos+',$'+siz+','+cstr(SRCBI)+','+cstr(lastrand));
      }
      p.pop=null;
      p.code=copy(LINE);return p;
    }
  }
  /* INSV clears the condition codes, thus cannot be used */
  return p;
}
function jumpsw(){
  var p,p1,tp,tl,tcp,ti=0,nj=0;
  for(p=first.forw;p!==null;p=p.forw)p.seq=sx16(++ti);
  for(p=first.forw;p!==null;p=p1){
    p1=p.forw;
    if(p.op===CBR&&p1.op===JBR&&p.ref&&p1.ref&&Math.abs(p.seq-p.ref.seq)>Math.abs(p1.seq-p1.ref.seq)){
      if(p.ref===p1.ref)continue;
      p.subop=revbr[p.subop];
      p.pop=null;
      tp=p1.ref;p1.ref=p.ref;p.ref=tp;
      tl=p1.labno;p1.labno=p.labno;p.labno=tl;
      if(p.labno===0){tcp=p1.code;p1.code=p.code;p.code=tcp}
      nj++;
    }
  }
  return nj;
}
function addsob(){
  var p,p1,p2,p3;
  for(p=first;(p1=p.forw)!==null;p=p1){
    if(p.combop===T(DEC,LONG)&&p1.op===CBR){
      if(Math.abs(p.seq-nz(p1.ref).seq)>8)continue;
      if(p1.subop===JGE||p1.subop===JGT){
        if(p1.subop===JGE)p.combop=SOBGEQ;else p.combop=SOBGTR;
        p.pop=null;
        p.labno=p1.labno;delnode(p1);
      }
    }else if(p.combop===T(INC,LONG)){
      if(p1.op===LABEL&&p1.refc===1&&p1.forw.combop===T(CMP,LONG)
        &&(p2=p1.forw.forw).combop===T(CBR,JLE)
        &&(p3=nz(nz(p2.ref).back)).combop===JBR&&p3.ref===p1
        &&p3.forw.op===LABEL&&p3.forw===p2.ref){
        /* change INC LAB: CMP to LAB: INC CMP */
        p.back.forw=p1;p1.back=p.back;
        p.forw=p1.forw;p1.forw.back=p;
        p.back=p1;p1.forw=p;
        p1=p.forw;
        /* adjust beginning value by 1 */
        p2=new Node();p2.combop=T(DEC,LONG);
        p2.pop=null;
        p2.forw=p3;p2.back=p3.back;p3.back.forw=p2;
        p3.back=p2;p2.code=p.code;p2.labno=0;
      }
      if(p1.combop===T(CMP,LONG)&&(p2=p1.forw).op===CBR){
        splitrand(p1);if(!equstr(p.code,regs[RT1]))continue;
        if(Math.abs(p.seq-nz(p2.ref).seq)>8){/* outside byte displ range */
          if(p2.subop!==JLE)continue;
          p.combop=T(ACB,LONG);
          scpy(regs[RT1],regs[RT2]);/* limit */
          scpy(regs[RT2],L_one);/* increment */
          scpy(regs[RT3],p.code);/* index */
          p.pop=null;newcode(p);
          p.labno=p2.labno;delnode(p2);delnode(p1);
        }else if(p2.subop===JLE||p2.subop===JLT){
          if(p2.subop===JLE)p.combop=AOBLEQ;else p.combop=AOBLSS;
          scpy(regs[RT1],regs[RT2]);/* limit */
          scpy(regs[RT2],p.code);/* index */
          p.pop=null;newcode(p);
          p.labno=p2.labno;delnode(p2);delnode(p1);
        }
      }
    }
  }
}
function equop(p1,p2){
  var cp1,cp2;
  if(!p1||!p2)return 0;
  if(p1.combop!==p2.combop)return 0;
  if(p1.op>0&&p1.op<MOV)return 0;
  switch(p1.combop){
  case EROU:case JSW:case TEXT:case DATA:case BSS:case ALIGN:case WGEN:case END:
    return 0;/* consider all pseudo-ops to be unique */
  }
  if(p1.op===MOVA&&p1.labno!==p2.labno)return 0;
  cp1=p1.code;cp2=p2.code;
  if(!cp1&&!cp2)return 1;
  if(!cp1||!cp2)return 0;
  while(H[cp1]===H[cp2++])if(H[cp1++]===0)return 1;
  return 0;
}
function delnode(p){p.back.forw=p.forw;p.forw.back=p.back}
function decref(p){if(p&&--p.refc<=0)delnode(p)}
function nonlab(p){while(p&&p.op===LABEL)p=p.forw;return p}
function clearuse(){for(var i=NUSE;i>0;)uses[--i]=null}
function clearreg(){
  for(var i=0;i<NREG;++i){H[regs[i]]=0;H[regs[i]+1]=0}
  H[CONLOC]=0;H[CCLOC]=0;
}
function savereg(ai,s,type){
  var p,sp;
  sp=p=regs[ai];
  if(source(s))return;/* side effects in addressing */
  /* if any indexing, must be parameter or local; indirection (as in "*-4(fp)") is ok, however */
  H[p++]=type;
  while((H[p++]=H[s])!==0)
    if(H[s]===91||(H[s++]===40&&H[s]!==97&&H[s]!==102)){H[sp]=0;return}
}
function dest(s,type){
  var i;
  source(s);/* handle addressing side effects */
  if(!natural(s)){/* wild store, everything except constants vanishes */
    for(i=NREG;--i>=0;)if(H[regs[i]+1]!==36)H[regs[i]]=H[regs[i]+1]=0;
    H[CONLOC]=0;H[CCLOC]=0;
    return;
  }
  if((i=isreg(s))>=0){/* if register destination, that reg is a goner */
    H[regs[i]]=H[regs[i]+1]=0;
    switch(type&15){
    case DFLOAT:case GFLOAT:H[regs[i+1]]=H[regs[i+1]+1]=0;break;/* clobber two at once */
    case HFLOAT:/* clobber four at once */
      H[regs[i+1]]=H[regs[i+1]+1]=0;H[regs[i+2]]=H[regs[i+2]+1]=0;H[regs[i+3]]=H[regs[i+3]+1]=0;break;
    }
    switch((type>>4)&15){
    case DFLOAT:case GFLOAT:H[regs[i+1]]=H[regs[i+1]+1]=0;break;
    case HFLOAT:
      H[regs[i+1]]=H[regs[i+1]+1]=0;H[regs[i+2]]=H[regs[i+2]+1]=0;H[regs[i+3]]=H[regs[i+3]+1]=0;break;
    }
  }
  for(i=NREG;--i>=0;)
    if(H[regs[i]+1]===42&&equstr(s,regs[i]+2))
      H[regs[i]]=H[regs[i]+1]=0;/* previous indirection through destination is invalid */
  while((i=findrand(s,0))>=0)/* previous values of destination are invalid */
    H[regs[i]]=H[regs[i]+1]=0;
  if(H[CONLOC]&&equstr(CONLOC,s))H[CONLOC]=0;
  setcc(s,type);/* natural destinations set condition codes */
}
function splitrand(p){/* separate operands at commas, set up 'regs' and 'lastrand' */
  var p1,p2,preg=RT1;
  if((p1=p.code))
    while(H[p1]!==0){
      lastrand=p2=regs[preg<19?preg:19];preg++;
      while(H[p1]!==0)if(44===(H[p2++]=H[p1++])){--p2;break}
      H[p2]=0;
    }
  while(preg<RT1+5)H[regs[preg++]]=0;
}
function compat(have,want){
  var hsrc,hdst;
  if(0===(want&=15))return 1;/* anything satisfies a wildcard want */
  hsrc=have&15;
  if(0===(hdst=(have>>4)&15)||(hdst>=OP2&&hdst<=OPX))hdst=hsrc;
  if(want>=FFLOAT)return hdst===want&&hsrc===want?1:0;
  /* FLOAT, DFLOAT not compat: rounding */
  return hsrc>=want&&hdst>=want&&hdst<FFLOAT?1:0;
}
function equtype(t1,t2){return compat(t1,t2)&&compat(t2,t1)}
function findrand(as,type){
  for(var i=NREG;--i>=0;)
    if(H[regs[i]]&&equstr(regs[i]+1,as)&&compat(H[regs[i]],type))return i;
  return -1;
}
function isreg(s){
  if(H[s++]!==114||!isdigit(H[s++]))return -1;
  if(H[s]===0)return H[--s]-48;
  if(H[s-1]===49&&isdigit(H[s++])&&H[s]===0)return 10+H[--s]-48;
  return -1;
}
function clr2(i){var b=regs[i<20?i:19];H[b]=H[b+1]=0}
function source(ap){
  var p1=ap,p2=ap;
  if(H[p1]===0)return 0;
  while(H[p2++]!==0&&H[p2-1]!==91);
  if(H[p1]===45&&H[p1+1]===40||H[p1]===42&&H[p1+1]===45&&H[p1+2]===40||H[p2-2]===43){
    while(H[p1]!==0&&H[p1++]!==114);
    if(isdigit(H[p1++])){
      if(isdigit(H[p1]))clr2(10+H[p1]-48);
      else{--p1;clr2(H[p1]-48)}
    }
    return 1;
  }
  return 0;
}
function newcode(p){
  var p1,p2=LINE,preg=RT1;
  while(preg<NRG&&H[p1=regs[preg++]]!==0){while((H[p2++]=H[p1++])!==0);H[p2-1]=44}
  H[--p2]=0;
  p.code=copy(LINE);
}
function repladdr(p){
  var r,p1,preg=RT1,nrepl=0;
  while(preg<NRG&&lastrand!==(p1=regs[preg++]))
    if(!source(p1)&&0<=(r=findrand(p1,p.subop))){
      H[p1++]=114;if(r>9){H[p1++]=49;r-=10}H[p1++]=r+48;H[p1]=0;
      nrepl++;
    }
  if(nrepl)newcode(p);
}
function redunbr(p){
  var p1,ap1,ap2;
  if((p1=p.ref)===null)return;
  p1=nz(nonlab(p1));
  if(p1.op===TST){splitrand(p1);savereg(RT2,L_zero,p1.subop)}
  else if(p1.op===CMP)splitrand(p1);
  else return;
  if(p1.forw.op===CBR){
    ap1=findcon(RT1,p1.subop);
    ap2=findcon(RT2,p1.subop);
    p1=p1.forw;
    if(compare(p1.subop,ap1,ap2)){
      nchange++;
      decref(p.ref);
      p.ref=p1.ref;p.labno=p1.labno;
      if(p.labno===0)p.code=p1.code;
      if(p.ref)p.ref.refc++;
    }
  }else if(p1.op===TST&&equstr(regs[RT1],CCLOC+1)&&equtype(H[CCLOC],p1.subop)){
    p1=insertl(p1.forw);decref(p.ref);p.ref=p1;
    nchange++;
  }
}
function findcon(i,type){
  var p=regs[i],r;
  if(H[p]===36)return p;
  if((r=isreg(p))>=0&&compat(H[regs[r]],type))return regs[r]+1;
  if(equstr(p,CONLOC))return CONVAL+1;
  return p;
}
function compare(opc,acp1,acp2){
  var cp1=acp1,cp2=acp2,n1,n2,sign;
  if(H[cp1++]!==36||H[cp2++]!==36)return 0;
  n1=0;sign=1;if(H[cp2]===45){++cp2;sign=-1}
  while(isdigit(H[cp2])){n1=(n1*10+(H[cp2++]-48)*sign)|0}
  n2=n1;
  n1=0;sign=1;if(H[cp1]===45){++cp1;sign=-1}
  while(isdigit(H[cp1])){n1=(n1*10+(H[cp1++]-48)*sign)|0}
  if(H[cp1]===43)cp1++;
  if(H[cp2]===43)cp2++;
  do{if(H[cp1++]!==H[cp2])return 0}while(H[cp2++]!==0);
  switch(opc){
  case JEQ:return n1===n2;
  case JNE:return n1!==n2;
  case JLE:return n1<=n2;
  case JGE:return n1>=n2;
  case JLT:return n1<n2;
  case JGT:return n1>n2;
  case JLO:return (n1>>>0)<(n2>>>0);
  case JHI:return (n1>>>0)>(n2>>>0);
  case JLOS:return (n1>>>0)<=(n2>>>0);
  case JHIS:return (n1>>>0)>=(n2>>>0);
  }
  return 0;
}
function setcon(cv,cl,type){
  if(H[cv]!==36)return;
  if(!natural(cl))return;
  scpy(CONLOC,cl);
  H[CONVAL]=type;scpy(CONVAL+1,cv);
}
function equstr(p1,p2){
  do{if(H[p1++]!==H[p2])return 0}while(H[p2++]!==0);
  return 1;
}
function setcc(ap,type){
  if(!natural(ap)){H[CCLOC]=0;return}
  H[CCLOC]=type;scpy(CCLOC+1,ap);
}
function okio(p){return 1}/* probable I/O space addresses matter only under -i, which cc does not give */
function indexa(p){while(H[p]!==0)if(H[p++]===91)return 1;return 0}/* uses [r] addressing mode */
function natural(p){/* 1: simple local, parameter, global, or register; 0: otherwise */
  if(H[p]===42||H[p]===40||H[p]===45&&H[p+1]===40||H[p]===36&&getnum(p+1))return 0;
  while(H[p++]!==0);
  p--;
  if(H[--p]===43||H[p]===93||H[p]===41&&H[p-2]!==97&&H[p-2]!==102)return 0;
  return 1;
}
function isstatic(cp){/* most likely static */
  if(H[cp]===95||H[cp]===76||(H[cp++]===118&&H[cp]===46))return 1;
  return 0;
}
function autoid(p){/* uses autoincrement or autodecrement */
  if(H[p]===45&&H[p+1]===40)return 1;
  while(H[p]!==0)p++;
  if(H[--p]===43&&H[--p]===41)return 1;
  return 0;
}

/* c20.c main: each part of the file up to a .globl is read, improved and written in turn */
P.bsdC2=function(text,fopt){/* text: the whole .s file, with \n line ends and real tabs; fopt: c2 -f, as f77 -O runs it; returns c2's output file */
  var isend;fflag=fopt?1:0;
  setup();src=String(text);sp=0;out=[];
  do{
    hp=ARENA0;
    isend=input();
    bmove();
    do{
      refcount();
      do{iterate();clearreg()}while(nchange);
      comjump();
      rmove();
    }while(nchange||jumpsw());
    addsob();
    output();
  }while(isend);
  out.push('\n');
  var s=out.join('');H=null;out=null;src=null;
  return s;
};
});
