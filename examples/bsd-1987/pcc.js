/* PHOSPHOR-9 terminal: machine "bsd-1987", the code generation of /lib/ccom, the portable C compiler as 4.3BSD has it for the
   VAX, loaded with the C compiler (later.js): what cc -S writes for a function. The parse (cc.js) leaves each expression's
   source form; from it the first pass's trees are built as lib/mip/trees.c builds them (buildtree, its conversions, stref,
   pointer scaling), with lib/pcc/local.c's clocal and lib/mip/optim.c's optim, and the statements are laid out as the
   actions of lib/mip/cgram.y and lib/pcc/code.c do (labels, branches, switches, the prologue and epilogue). The second pass
   is lib/mip/reader.c, match.c and allo.c with lib/pcc/order.c, local2.c and table.c: delayed ++ and --, Sethi-Ullman
   numbers, OREGs and double indexing, register allocation, the table of code templates matched against each tree and
   expanded, rewriting when nothing matches, and the temporaries a tree needs on the stack.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   pcc (lib/mip, lib/pcc) is 4.3BSD's, under the Regents' licence:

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
/* pcc.h: the operators (an assignment op is one more than its op, a unary op two more) */
var FREE=2,STRING=3,ICON=4,FCON=5,DCON=6,NAME=7,REG=8,OREG=9,CCODES=10,FLD=11,PLUS=12,MINUS=15,UMINUS=17,MUL=18,UMUL=20,
  DIV=21,MOD=23,INCR=25,DECR=26,ASSIGN=27,AND=28,UAND=30,OR=31,ER=33,LS=35,RS=37,COMPL=39,EQ=40,NE=41,LE=42,LT=43,GE=44,GT=45,
  ULE=46,ULT=47,UGE=48,UGT=49,QUEST=50,COLON=51,ANDAND=52,OROR=53,NOT=54,CALL=55,UCALL=57,FORTCALL=58,UFORTCALL=60,STREF=65,
  STASG=66,STARG=67,STCALL=68,USTCALL=70,SCONV=71,PCONV=72,PMCONV=73,PVCONV=74,CAST=75,COMOP=78,CM=79,FORCE=80,GOTO=81,
  CBRANCH=82,RETURN=83,INIT=84;
var APLUS=13,AMINUS=16,AMUL=19,ADIV=22,AMOD=24,AAND=29,AOR=32,AER=34,ALS=36,ARS=38;
/* the types (manifest.h, pcc.h) */
var UNDEF=0,FARG=1,CHAR=2,SHORT=3,INT=4,LONG=5,FLOAT=6,DOUBLE=7,STRTY=8,UNIONTY=9,ENUMTY=10,MOETY=11,UCHAR=12,USHORT=13,
  UNSIGNED=14,ULONG=15,PTR=0o20,FTN=0o40,ARY=0o60,TMASK=0o60,BTMASK=0o17;
function BTYPE(x){return x&BTMASK}
function ISUNSIGNED(x){return x<=ULONG&&x>=UCHAR}
function UNSIGNABLE(x){return x<=LONG&&x>=CHAR}
function ISPTR(x){return (x&TMASK)===PTR}
function ISFTN(x){return (x&TMASK)===FTN}
function ISARY(x){return (x&TMASK)===ARY}
function INCREF(x){return ((x&~BTMASK)<<2)|PTR|(x&BTMASK)}
function DECREF(x){return ((x>>2)&~BTMASK)|(x&BTMASK)}
/* common.c: the operators' descriptions */
var LTYPE=2,UTYPE=4,BITYPE=8,TYFLG=0o16,ASGFLG=1,LOGFLG=0o20,SIMPFLG=0o40,COMMFLG=0o100,DIVFLG=0o200,FLOFLG=0o400,
  CALLFLG=0o2000,MULFLG=0o4000,SHFFLG=0o10000,ASGOPFLG=0o20000,SPFLG=0o40000;
var dope=[],opst=[];
[[NAME,'NAME',LTYPE],[STRING,'STRING',LTYPE],[REG,'REG',LTYPE],[OREG,'OREG',LTYPE],[ICON,'ICON',LTYPE],[FCON,'FCON',LTYPE],
 [DCON,'DCON',LTYPE],[CCODES,'CCODES',LTYPE],[UMINUS,'U-',UTYPE],[UMUL,'U*',UTYPE],[UAND,'U&',UTYPE],[UCALL,'UCALL',UTYPE|CALLFLG],
 [UFORTCALL,'UFCALL',UTYPE|CALLFLG],[NOT,'!',UTYPE|LOGFLG],[COMPL,'~',UTYPE],[FORCE,'FORCE',UTYPE],[INIT,'INIT',UTYPE],
 [SCONV,'SCONV',UTYPE],[PCONV,'PCONV',UTYPE],[PLUS,'+',BITYPE|FLOFLG|SIMPFLG|COMMFLG],[APLUS,'+=',BITYPE|ASGFLG|ASGOPFLG|FLOFLG|SIMPFLG|COMMFLG],
 [MINUS,'-',BITYPE|FLOFLG|SIMPFLG],[AMINUS,'-=',BITYPE|FLOFLG|SIMPFLG|ASGFLG|ASGOPFLG],[MUL,'*',BITYPE|FLOFLG|MULFLG],
 [AMUL,'*=',BITYPE|FLOFLG|MULFLG|ASGFLG|ASGOPFLG],[AND,'&',BITYPE|SIMPFLG|COMMFLG],[AAND,'&=',BITYPE|SIMPFLG|COMMFLG|ASGFLG|ASGOPFLG],
 [QUEST,'?',BITYPE],[COLON,':',BITYPE],[ANDAND,'&&',BITYPE|LOGFLG],[OROR,'||',BITYPE|LOGFLG],[CM,',',BITYPE],[COMOP,',OP',BITYPE],
 [ASSIGN,'=',BITYPE|ASGFLG],[DIV,'/',BITYPE|FLOFLG|MULFLG|DIVFLG],[ADIV,'/=',BITYPE|FLOFLG|MULFLG|DIVFLG|ASGFLG|ASGOPFLG],
 [MOD,'%',BITYPE|DIVFLG],[AMOD,'%=',BITYPE|DIVFLG|ASGFLG|ASGOPFLG],[LS,'<<',BITYPE|SHFFLG],[ALS,'<<=',BITYPE|SHFFLG|ASGFLG|ASGOPFLG],
 [RS,'>>',BITYPE|SHFFLG],[ARS,'>>=',BITYPE|SHFFLG|ASGFLG|ASGOPFLG],[OR,'|',BITYPE|COMMFLG|SIMPFLG],[AOR,'|=',BITYPE|COMMFLG|SIMPFLG|ASGFLG|ASGOPFLG],
 [ER,'^',BITYPE|COMMFLG|SIMPFLG],[AER,'^=',BITYPE|COMMFLG|SIMPFLG|ASGFLG|ASGOPFLG],[INCR,'++',BITYPE|ASGFLG],[DECR,'--',BITYPE|ASGFLG],
 [STREF,'->',BITYPE],[CALL,'CALL',BITYPE|CALLFLG],[FORTCALL,'FCALL',BITYPE|CALLFLG],[EQ,'==',BITYPE|LOGFLG],[NE,'!=',BITYPE|LOGFLG],
 [LE,'<=',BITYPE|LOGFLG],[LT,'<',BITYPE|LOGFLG],[GE,'>',BITYPE|LOGFLG],[GT,'>',BITYPE|LOGFLG],[UGT,'UGT',BITYPE|LOGFLG],
 [UGE,'UGE',BITYPE|LOGFLG],[ULT,'ULT',BITYPE|LOGFLG],[ULE,'ULE',BITYPE|LOGFLG],[CBRANCH,'CBRANCH',BITYPE],[FLD,'FLD',UTYPE],
 [PMCONV,'PMCONV',BITYPE],[PVCONV,'PVCONV',BITYPE],[RETURN,'RETURN',BITYPE|ASGFLG|ASGOPFLG],[CAST,'CAST',BITYPE|ASGFLG|ASGOPFLG],
 [GOTO,'GOTO',UTYPE],[STASG,'STASG',BITYPE|ASGFLG],[STARG,'STARG',UTYPE],[STCALL,'STCALL',BITYPE|CALLFLG],[USTCALL,'USTCALL',UTYPE|CALLFLG]
].forEach(function(d){dope[d[0]]=d[2];opst[d[0]]=d[1]});
function optype(o){return dope[o]&TYFLG}
function asgop(o){return dope[o]&ASGFLG}
function logop(o){return dope[o]&LOGFLG}
function callop(o){return dope[o]&CALLFLG}
/* pass2.h: cookies, shapes, types, needs and reclamation */
var FOREFF=1,INAREG=2,INTAREG=4,INBREG=0o10,INTBREG=0o20,FORCC=0o40,INTEMP=0o10000,FORARG=0o20000,FORREW=0o40000;
var OPSIMP=0o10000,OPCOMM=0o10002,OPMUL=0o10004,OPDIV=0o10006,OPUNARY=0o10010,OPLEAF=0o10012,OPANY=0o10014,OPLOG=0o10016,
  OPFLOAT=0o10020,OPSHFT=0o10022,OPLTYPE=0o10024,MNOPE=0o10000,MDONE=0o10001;
var SANY=1,SAREG=2,STAREG=4,SBREG=0o10,STBREG=0o20,SCC=0o40,SNAME=0o100,SCON=0o200,SFLD=0o400,SOREG=0o1000,STARNM=0o2000,
  STARREG=0o4000,SWADD=0o40000,SPECIAL=0o100000,SZERO=SPECIAL,SONE=SPECIAL|1,SMONE=SPECIAL|2,SCCON=SPECIAL|3,SSCON=SPECIAL|4,
  SSOREG=SPECIAL|5;
var TCHAR=1,TSHORT=2,TINT=4,TLONG=0o10,TFLOAT=0o20,TDOUBLE=0o40,TPOINT=0o100,TUCHAR=0o200,TUSHORT=0o400,TUNSIGNED=0o1000,
  TULONG=0o2000,TPTRTO=0o4000,TANY=0o10000,TSTRUCT=0o20000;
var RNULL=0,RLEFT=1,RRIGHT=2,RESC1=4,RESC2=0o10,RESC3=0o20,RESCC=0o4000,RNOP=0o10000;
var NAREG=1,NACOUNT=3,NAMASK=0o17,NASL=4,NASR=0o10,NBREG=0o20,NBCOUNT=0o60,NBMASK=0o360,NBSL=0o100,NBSR=0o200,NTEMP=0o400,
  NTMASK=0o7400,REWRITE=0o10000,EITHER=0o40000,MUSTDO=0o10000,NOPREF=0o20000;
var R0=0,AP=12,FP=13,TMPREG=FP,STKREG=13,ARGREG=12,MINRVAR=6,MAXRVAR=11,SZCHAR=8,SZINT=32,SZPOINT=32,SZFLOAT=32,SZDOUBLE=64,
  ALINT=32,ALSTACK=32,ALDOUBLE=32,ALFLOAT=32,ARGINIT=32,AUTOINIT=0,NONAME=0o40000,NOLAB=-1;
function R2PACK(x,y,z){return 0o200*(x+1)+y+0o40000*z}
function R2UPK1(x){return ((x>>7)-1)&0o177}
function R2UPK2(x){return x&0o177}
function R2UPK3(x){return x>>14}
function R2TEST(x){return x>=0o200}
function szty(t){return t===DOUBLE||t===FLOAT?2:1}
var rnames=['r0','r1','r2','r3','r4','r5','r6','r7','r8','r9','r10','r11','ap','fp','sp','pc'];
var rstatus=[SAREG|STAREG,SAREG|STAREG,SAREG|STAREG,SAREG|STAREG,SAREG|STAREG,SAREG|STAREG,SAREG,SAREG,SAREG,SAREG,SAREG,SAREG,
  SAREG,SAREG,SAREG,SAREG];
function isbreg(r){return (rstatus[r]||0)&SBREG}
function istreg(r){return (rstatus[r]||0)&(STBREG|STAREG)}
function istnode(p){return p.op===REG&&istreg(p.rval)}
/* table.c: the code templates */
var AWD=SNAME|SOREG|SCON|STARNM|STARREG,
  ANYSIGNED=TPOINT|TINT|TLONG|TSHORT|TCHAR,ANYUSIGNED=TUNSIGNED|TULONG|TUSHORT|TUCHAR,ANYFIXED=ANYSIGNED|ANYUSIGNED,
  TWORD=TINT|TUNSIGNED|TPOINT|TLONG|TULONG,NIAWD=SNAME|SCON|STARNM;
function DF(x){return [FORREW,SANY,TANY,SANY,TANY,REWRITE,x,'']}
var table=[
[PCONV,INAREG|INTAREG,SAREG|AWD,TCHAR|TSHORT,SANY,TPOINT,NAREG|NASL,RESC1,'\tcvtZLl\tAL,A1\n'],
[PCONV,INAREG|INTAREG,SAREG|AWD,TUCHAR|TUSHORT,SANY,TPOINT,NAREG|NASL,RESC1,'\tmovzZLl\tAL,A1\n'],
[PCONV,INAREG|INTAREG,SAREG|AWD,TINT|TUNSIGNED,SANY,TPOINT,NAREG|NASL,RLEFT,''],
[SCONV,INTAREG|FORCC,SAREG|AWD,TDOUBLE,SANY,TFLOAT,NAREG|NASL,RESC1|RESCC,'\tcvtdf\tAL,A1\n','F'],
[SCONV,INTAREG|FORCC,SAREG|AWD,ANYSIGNED,SANY,TFLOAT,NAREG|NASL,RESC1|RESCC,'\tcvtZLf\tAL,TA1\n','F'],
[SCONV,INTAREG|FORCC,SAREG|AWD,TUCHAR|TUSHORT,SANY,TFLOAT,NAREG|NASL,RESC1|RESCC,'\tmovzZLl\tAL,A1\n\tcvtlf\tA1,TA1\n','F'],
[SCONV,INTAREG|FORCC,SAREG|AWD,TUCHAR|TUSHORT,SANY,TFLOAT|TDOUBLE,NAREG|NASL,RESC1|RESCC,'\tmovzZLl\tAL,A1\n\tcvtld\tA1,A1\n'],
[SCONV,INTAREG,STAREG,TWORD,SANY,TWORD,0,RLEFT,''],
[SCONV,INTAREG|FORCC,SAREG|AWD,TANY,SANY,TANY,NAREG|NASL,RESC1|RESCC,'\tZA\n'],
[INIT,FOREFF,SCON,TANY,SANY,TWORD,0,RNOP,'\t.long\tCL\n'],
[INIT,FOREFF,SCON,TANY,SANY,TSHORT|TUSHORT,0,RNOP,'\t.word\tCL\n'],
[INIT,FOREFF,SCON,TANY,SANY,TCHAR|TUCHAR,0,RNOP,'\t.byte\tCL\n'],
[GOTO,FOREFF,SCON,TANY,SANY,TANY,0,RNOP,'\tjbr\tCL\n'],
[GOTO,FOREFF,SNAME|SOREG,TANY,SANY,TANY,0,RNOP,'\tjmp\t*AL\n'],
[GOTO,FOREFF,SAREG,TANY,SANY,TANY,0,RNOP,'\tjmp\t(AL)\n'],
[STARG,FORARG,SCON|SOREG,TANY,SANY,TANY,0,RNULL,'\tsubl2\tZT,sp\nZS'],
[STASG,FOREFF,SNAME|SOREG,TANY,SCON|SAREG,TANY,0,RNOP,'ZS'],
[STASG,INAREG,SNAME|SOREG,TANY,SCON,TANY,NAREG,RESC1,'ZS\tmovl\tAR,A1\n'],
[STASG,INAREG,SNAME|SOREG,TANY,SAREG,TANY,0,RRIGHT,'\tpushl\tAR\nZS\tmovl\t(sp)+,AR\n'],
[FLD,INAREG|INTAREG,SANY,TANY,SFLD,ANYSIGNED,NAREG|NASR,RESC1,'\textv\t$H,$S,AR,A1\n'],
[FLD,INAREG|INTAREG,SANY,TANY,SFLD,ANYUSIGNED,NAREG|NASR,RESC1,'\textzv\t$H,$S,AR,A1\n'],
[FLD,FORARG,SANY,TANY,SFLD,ANYSIGNED,0,RNULL,'\textv\t$H,$S,AR,-(sp)\n'],
[FLD,FORARG,SANY,TANY,SFLD,ANYUSIGNED,0,RNULL,'\textzv\t$H,$S,AR,-(sp)\n'],
[OPLOG,FORCC,SAREG|AWD,TWORD,SAREG|AWD,TWORD,0,RESCC,'\tcmpl\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TSHORT,SAREG|AWD,TSHORT,0,RESCC,'\tcmpw\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TUSHORT,SAREG|AWD,TUSHORT,0,RESCC,'\tcmpw\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TCHAR,SAREG|AWD,TCHAR,0,RESCC,'\tcmpb\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TUCHAR,SAREG|AWD,TUCHAR,0,RESCC,'\tcmpb\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TSHORT|TUSHORT,SSCON,TANY,0,RESCC,'\tcmpw\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TCHAR|TUCHAR,SCCON,TANY,0,RESCC,'\tcmpb\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TDOUBLE,SAREG|AWD,TDOUBLE,0,RESCC,'\tcmpd\tAL,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TDOUBLE,SAREG|AWD,TFLOAT,NAREG|NASR,RESCC,'\tcvtfd\tAR,A1\n\tcmpd\tAL,A1\nZP'],
[OPLOG,FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TDOUBLE,NAREG|NASL,RESCC,'\tcvtfd\tAL,A1\n\tcmpd\tA1,AR\nZP'],
[OPLOG,FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TFLOAT,0,RESCC,'\tcmpf\tAL,AR\nZP'],
[CCODES,INAREG|INTAREG,SANY,TANY,SANY,TANY,NAREG,RESC1,'\tmovl\t$1,A1\nZN'],
[UCALL,INTAREG,SCON,TANY,SANY,TWORD|TCHAR|TUCHAR|TSHORT|TUSHORT|TFLOAT|TDOUBLE,NAREG|NASL,RESC1,'\tcalls\tZC,CL\n'],
[UCALL,INTAREG,SAREG,TANY,SANY,TWORD|TCHAR|TUCHAR|TSHORT|TUSHORT|TFLOAT|TDOUBLE,NAREG|NASL,RESC1,'\tcalls\tZC,(AL)\n'],
[UCALL,INAREG|INTAREG,SNAME,TANY,SANY,TANY,NAREG|NASL,RESC1,'\tcalls\tZC,*AL\n'],
[UCALL,INAREG|INTAREG,SSOREG,TANY,SANY,TANY,NAREG|NASL,RESC1,'\tcalls\tZC,*AL\n'],
[ARS,INAREG|FOREFF|FORCC,SAREG,TWORD,SCON,TINT,0,RLEFT|RESCC,'\textzv\tAR,ZU,AL,AL\n'],
[ARS,INAREG|FOREFF|FORCC,SAREG,TWORD,SAREG,ANYFIXED,NAREG,RLEFT|RESCC,'\tsubl3\tAR,$32,A1\n\textzv\tAR,A1,AL,AL\n'],
[ARS,INAREG|FOREFF|FORCC,SAREG,TWORD,SAREG|AWD,TWORD,NAREG,RLEFT|RESCC,'\tsubl3\tAR,$32,A1\n\textzv\tAR,A1,AL,AL\n'],
[RS,INAREG|INTAREG|FORCC,SAREG,TWORD,SCON,TINT,NAREG|NASL,RESC1|RESCC,'\textzv\tAR,ZU,AL,A1\n'],
[ALS,INAREG|FOREFF|FORCC,SAREG|AWD,TWORD,SAREG|NIAWD,ANYSIGNED|ANYUSIGNED,0,RLEFT|RESCC,'\tashl\tAR,AL,AL\n'],
[ALS,INAREG|FOREFF|FORCC,SAREG|AWD,TWORD,SSOREG,ANYSIGNED|ANYUSIGNED,0,RLEFT|RESCC,'\tashl\tAR,AL,AL\n'],
[ALS,INAREG|FOREFF|FORCC,SAREG|AWD,TWORD,SOREG,ANYSIGNED|ANYUSIGNED,NAREG,RLEFT|RESCC,'\tZB\tAR,A1\n\tashl\tA1,AL,AL\n'],
[LS,INAREG|INTAREG|FORCC,SAREG|AWD,TWORD,SAREG|NIAWD,ANYSIGNED|ANYUSIGNED,NAREG|NASL|NASR,RESC1|RESCC,'\tashl\tAR,AL,A1\n'],
[LS,INAREG|INTAREG|FORCC,SAREG|AWD,TWORD,SSOREG,ANYSIGNED|ANYUSIGNED,NAREG|NASL|NASR,RESC1|RESCC,'\tashl\tAR,AL,A1\n'],
[LS,INAREG|INTAREG|FORCC,SAREG|AWD,TWORD,SOREG,ANYSIGNED|ANYUSIGNED,NAREG|NASR,RESC1|RESCC,'\tZB\tAR,A1\n\tashl\tA1,AL,A1\n'],
[INCR,FOREFF,AWD,TANY,SCON,TANY,0,RLEFT,'\tZE\n'],
[DECR,FOREFF,AWD,TANY,SCON,TANY,0,RLEFT,'\tZE\n'],
[INCR,FOREFF,SAREG,TWORD,SCON,TANY,0,RLEFT,'\tZE\n'],
[DECR,FOREFF,SAREG,TWORD,SCON,TANY,0,RLEFT,'\tZE\n'],
[INCR,INAREG|INTAREG,AWD,TANY,SCON,TANY,NAREG,RESC1,'\tZD\n'],
[DECR,INAREG|INTAREG,AWD,TANY,SCON,TANY,NAREG,RESC1,'\tZD\n'],
[INCR,INAREG|INTAREG,SAREG,TWORD,SCON,TANY,NAREG,RESC1,'\tZD\n'],
[DECR,INAREG|INTAREG,SAREG,TWORD,SCON,TANY,NAREG,RESC1,'\tZD\n'],
[ASSIGN,INAREG|FOREFF|FORCC,SAREG|AWD,TDOUBLE,SAREG|AWD,TUCHAR|TUSHORT,NAREG|NASR,RLEFT|RESCC,'\tmovzZRl\tAR,A1\n\tcvtld\tA1,AL\n'],
[ASSIGN,INAREG|FOREFF|FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TUCHAR|TUSHORT,NAREG|NASR,RLEFT|RESCC,'\tmovzZRl\tAR,A1\n\tcvtlf\tA1,AL\n'],
[ASSIGN,INAREG|FOREFF|FORCC,SAREG|AWD,TANY,SAREG|AWD,TANY,0,RLEFT|RESCC,'\tZA\n'],
[ASSIGN,INAREG|FOREFF,SFLD,TANY,SAREG|AWD,TWORD,0,RRIGHT,'\tinsv\tAR,$H,$S,AL\n'],
[ASSIGN,INAREG|FOREFF|FORCC,SAREG|AWD,TWORD,SFLD,ANYSIGNED,0,RLEFT|RESCC,'\textv\t$H,$S,AR,AL\n'],
[ASSIGN,INAREG|FOREFF|FORCC,SAREG|AWD,TWORD,SFLD,ANYUSIGNED,0,RLEFT|RESCC,'\textzv\t$H,$S,AR,AL\n'],
[UMUL,FOREFF,SCC,TANY,SCC,TANY,0,RNULL,'\tHELP HELP HELP\n'],
[REG,INTEMP,SANY,TANY,SAREG,TDOUBLE,2*NTEMP,RESC1,'\tmovd\tAR,A1\n'],
[REG,INTEMP,SANY,TANY,SAREG,TANY,NTEMP,RESC1,'\tmovZF\tAR,A1\n'],
[REG,FORARG,SANY,TANY,SAREG,TFLOAT,0,RNULL,'\tcvtfd\tAR,-(sp)\n','F'],
[REG,FORARG,SANY,TANY,SAREG,TDOUBLE,0,RNULL,'\tmovZR\tAR,-(sp)\n','F'],
[OPLEAF,FOREFF,SANY,TANY,SAREG|AWD,TANY,0,RLEFT,''],
[OPLTYPE,INAREG|INTAREG,SANY,TANY,SANY,TANY,NAREG|NASR,RESC1,'\tZA\n'],
[OPLTYPE,FORCC,SANY,TANY,SANY,TANY,0,RESCC,'\ttstZR\tAR\n'],
[OPLTYPE,FORARG,SANY,TANY,SANY,TWORD,0,RNULL,'\tpushl\tAR\n'],
[OPLTYPE,FORARG,SANY,TANY,SANY,TCHAR|TSHORT,0,RNULL,'\tcvtZRl\tAR,-(sp)\n'],
[OPLTYPE,FORARG,SANY,TANY,SANY,TUCHAR|TUSHORT,0,RNULL,'\tmovzZRl\tAR,-(sp)\n'],
[OPLTYPE,FORARG,SANY,TANY,SANY,TDOUBLE,0,RNULL,'\tmovd\tAR,-(sp)\n'],
[OPLTYPE,FORARG,SANY,TANY,SANY,TFLOAT,0,RNULL,'\tcvtfd\tAR,-(sp)\n'],
[UMINUS,INTAREG|FORCC,SAREG|AWD,TFLOAT,SANY,TANY,NAREG|NASL,RESC1|RESCC,'\tmnegZL\tTAL,A1\n','F'],
[UMINUS,INTAREG|FORCC,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG|TDOUBLE,SANY,TANY,NAREG|NASL,RESC1|RESCC,'\tmnegZL\tAL,A1\n'],
[COMPL,INTAREG|FORCC,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,SANY,TANY,NAREG|NASL,RESC1|RESCC,'\tmcomZL\tAL,A1\n'],
[COMPL,INTAREG|FORCC,SAREG|AWD,ANYSIGNED|ANYUSIGNED,SANY,TANY,NAREG|NASL,RESC1|RESCC,'\tcvtZLl\tAL,A1\n\tmcoml\tA1,A1\n'],
[AND,FORCC,SAREG|AWD,TWORD,SCON,TWORD,0,RESCC,'\tbitl\tZZ,AL\n'],
[AND,FORCC,SAREG|AWD,TSHORT|TUSHORT,SSCON,TWORD,0,RESCC,'\tbitw\tZZ,AL\n'],
[AND,FORCC,SAREG|AWD,TCHAR|TUCHAR,SCCON,TWORD,0,RESCC,'\tbitb\tZZ,AL\n'],
[AAND,INAREG|FOREFF|FORCC,SAREG,TWORD,SCON,TWORD,0,RLEFT|RESCC,'\tbicl2\tAR,AL\n'],
[OPMUL+1,INAREG|FOREFF|FORCC,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,0,RLEFT|RESCC,'\tOL2\tAR,AL\n'],
[OPMUL,INAREG|INTAREG|FORCC,STAREG,TINT|TUNSIGNED|TLONG|TULONG,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,0,RLEFT|RESCC,'\tOL2\tAR,AL\n'],
[OPMUL,INAREG|INTAREG|FORCC,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,NAREG|NASL|NASR,RESC1|RESCC,'\tOL3\tAR,AL,A1\n'],
[AMOD,INAREG|INTAREG|FOREFF|FORCC,SAREG,TINT|TUNSIGNED|TLONG|TULONG,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,NAREG,RLEFT|RESCC,'\tdivl3\tAR,AL,A1\n\tmull2\tAR,A1\n\tsubl2\tA1,AL\n'],
[MOD,INAREG|INTAREG,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,SAREG|AWD,TINT|TUNSIGNED|TLONG|TULONG,NAREG,RESC1,'\tdivl3\tAR,AL,A1\n\tmull2\tAR,A1\n\tsubl3\tA1,AL,A1\n'],
[APLUS,INAREG|FOREFF|FORCC,SAREG,TPOINT|TINT|TLONG|TUNSIGNED|TULONG,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tincZL\tAL\n'],
[APLUS,INAREG|FOREFF|FORCC,AWD,ANYSIGNED|ANYUSIGNED,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tincZL\tAL\n'],
[APLUS,INAREG|FOREFF|FORCC,SAREG,TSHORT|TCHAR,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tincZL\tAL\n\tcvtZLl\tAL,AL\n'],
[APLUS,INAREG|FOREFF|FORCC,SAREG,TUSHORT|TUCHAR,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tincZL\tAL\n\tmovzZLl\tAL,AL\n'],
[AMINUS,INAREG|FOREFF|FORCC,SAREG,TPOINT|TINT|TLONG|TUNSIGNED|TULONG,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tdecZL\tAL\n'],
[AMINUS,INAREG|FOREFF|FORCC,AWD,ANYSIGNED|ANYUSIGNED,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tdecZL\tAL\n'],
[AMINUS,INAREG|FOREFF|FORCC,SAREG,TSHORT|TCHAR,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tdecZL\tAL\n\tcvtZLl\tAL,AL\n'],
[AMINUS,INAREG|FOREFF|FORCC,SAREG,TUSHORT|TUCHAR,SONE,TINT|TLONG,0,RLEFT|RESCC,'\tdecZL\tAL\n\tmovzZLl\tAL,AL\n'],
[PLUS,INAREG|INTAREG|FORCC,STAREG,TWORD,SONE,TWORD,0,RLEFT|RESCC,'\tincZL\tAL\n'],
[PLUS,INAREG|INTAREG|FORCC,STAREG,TSHORT|TCHAR,SONE,TWORD,0,RLEFT|RESCC,'\tincZL\tAL\n\tcvtZLl\tAL,AL\n'],
[PLUS,INAREG|INTAREG|FORCC,STAREG,TUSHORT|TUCHAR,SONE,TWORD,0,RLEFT|RESCC,'\tincZL\tAL\n\tmovzZLl\tAL,AL\n'],
[MINUS,INAREG|INTAREG|FORCC,STAREG,TWORD,SONE,TWORD,0,RLEFT|RESCC,'\tdecZL\tAL\n'],
[MINUS,INAREG|INTAREG|FORCC,STAREG,TSHORT|TCHAR,SONE,TWORD,0,RLEFT|RESCC,'\tdecZL\tAL\n\tcvtZLl\tAL,AL\n'],
[MINUS,INAREG|INTAREG|FORCC,STAREG,TUSHORT|TUCHAR,SONE,TWORD,0,RLEFT|RESCC,'\tdecZL\tAL\n\tmovzZLl\tAL,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,SAREG|AWD,TWORD,SAREG|AWD,TWORD,0,RLEFT|RESCC,'\tOL2\tAR,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,SAREG,TWORD,SAREG,TSHORT|TUSHORT|TCHAR|TUCHAR,0,RLEFT|RESCC,'\tOL2\tAR,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,AWD,TSHORT|TUSHORT,SAREG|AWD,TSHORT|TUSHORT,0,RLEFT|RESCC,'\tOW2\tAR,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,AWD,TSHORT|TUSHORT,SSCON,TWORD,0,RLEFT|RESCC,'\tOW2\tAR,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,AWD,TCHAR|TUCHAR,SAREG|AWD,TCHAR|TUCHAR,0,RLEFT|RESCC,'\tOB2\tAR,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,AWD,TCHAR|TUCHAR,SCCON,TWORD,0,RLEFT|RESCC,'\tOB2\tAR,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,SAREG,TSHORT,SAREG|AWD,ANYFIXED,0,RLEFT|RESCC,'\tOW2\tAR,AL\n\tcvtZLl\tAL,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,SAREG,TUSHORT,SAREG|AWD,ANYFIXED,0,RLEFT|RESCC,'\tOW2\tAR,AL\n\tmovzZLl\tAL,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,SAREG,TCHAR,SAREG|AWD,ANYFIXED,0,RLEFT|RESCC,'\tOB2\tAR,AL\n\tcvtZLl\tAL,AL\n'],
[OPSIMP+1,INAREG|FOREFF|FORCC,SAREG,TUCHAR,SAREG|AWD,ANYFIXED,0,RLEFT|RESCC,'\tOB2\tAR,AL\n\tmovzZLl\tAL,AL\n'],
[OPSIMP,INAREG|INTAREG|FORCC,STAREG,ANYFIXED,SAREG|AWD,TWORD,0,RLEFT|RESCC,'\tOL2\tAR,AL\n'],
[OPSIMP,INAREG|INTAREG|FORCC,SAREG|AWD,TWORD,SAREG|AWD,TWORD,NAREG|NASL|NASR,RESC1|RESCC,'\tOL3\tAR,AL,A1\n'],
[OPFLOAT+1,INAREG|FOREFF|FORCC,SAREG|AWD,TDOUBLE,SAREG|AWD,TDOUBLE,0,RLEFT|RESCC,'\tOD2\tAR,AL\n'],
[OPFLOAT+1,INAREG|FOREFF|FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TFLOAT,0,RLEFT|RESCC,'\tOF2\tAR,AL\n','C'],
[OPFLOAT+1,INAREG|FOREFF|FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TFLOAT,0,RLEFT|RESCC,'\tOF2\tAR,TAL\n','F'],
[OPFLOAT+1,INAREG|FOREFF|FORCC,SAREG|AWD,TDOUBLE,SAREG|AWD,TFLOAT,NAREG|NASR,RLEFT|RESCC,'\tcvtfd\tAR,A1\n\tOD2\tA1,AL\n'],
[OPFLOAT+1,INAREG|INTAREG|FOREFF|FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TDOUBLE,NAREG,RLEFT|RESC1|RESCC,'\tcvtfd\tAL,A1\n\tOD2\tAR,A1\n\tcvtdf\tA1,AL\n'],
[OPFLOAT+1,INAREG|FOREFF|FORCC,SAREG|AWD,ANYFIXED,SAREG|AWD,TDOUBLE,NAREG,RLEFT|RESCC,'\tZG\n'],
[OPFLOAT,INAREG|INTAREG|FORCC,STAREG,TDOUBLE,SAREG|AWD,TDOUBLE,0,RLEFT|RESCC,'\tOD2\tAR,AL\n'],
[OPFLOAT,INAREG|INTAREG|FORCC,SAREG|AWD,TDOUBLE,SAREG|AWD,TDOUBLE,NAREG|NASL|NASR,RESC1|RESCC,'\tOD3\tAR,AL,A1\n'],
[OPFLOAT,INAREG|INTAREG|FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TDOUBLE,NAREG|NASL,RESC1|RESCC,'\tcvtfd\tAL,A1\n\tOD2\tAR,A1\n'],
[OPFLOAT,INAREG|INTAREG|FORCC,SAREG|AWD,TDOUBLE,SAREG|AWD,TFLOAT,NAREG|NASR,RESC1|RESCC,'\tcvtfd\tAR,A1\n\tOD3\tA1,AL,A1\n'],
[OPFLOAT,INAREG|INTAREG|FORCC,STAREG,TFLOAT,SAREG|AWD,TFLOAT,0,RLEFT|RESCC,'\tOF2\tAR,TAL\n','F'],
[OPFLOAT,INAREG|INTAREG|FORCC,SAREG|AWD,TFLOAT,SAREG|AWD,TFLOAT,NAREG|NASL|NASR,RESC1|RESCC,'\tOF3\tAR,AL,TA1\n','F'],
/* default actions for hard trees */
[UMUL].concat(DF(UMUL)),[INCR].concat(DF(INCR)),[DECR].concat(DF(INCR)),[ASSIGN].concat(DF(ASSIGN)),[STASG].concat(DF(STASG)),
[FLD].concat(DF(FLD)),[OPLEAF].concat(DF(NAME)),
[OPLOG,FORCC,SANY,TANY,SANY,TANY,REWRITE,BITYPE,''],
[OPLOG].concat(DF(NOT)),[COMOP].concat(DF(COMOP)),[INIT].concat(DF(INIT)),[OPUNARY].concat(DF(UMINUS)),
[OPANY+1].concat(DF(APLUS)),[OPANY].concat(DF(BITYPE)),
[FREE,FREE,FREE,FREE,FREE,FREE,FREE,FREE,"help; I'm in trouble\n"]];
/* the rows marked F are table.c's #if defined(FORT) ones, there only in f77's second pass /lib/f1; C, the ones it has not */
table=table.map(function(e){return {op:e[0],visit:e[1],lshape:e[2],ltype:e[3],rshape:e[4],rtype:e[5],needs:e[6],rewrite:e[7],cstring:e[8],only:e[9]||''}});
var mamask=[SIMPFLG,SIMPFLG|ASGFLG,COMMFLG,COMMFLG|ASGFLG,MULFLG,MULFLG|ASGFLG,DIVFLG,DIVFLG|ASGFLG,UTYPE,TYFLG,LTYPE,TYFLG,
  0,ASGOPFLG|ASGFLG,LOGFLG,TYFLG,FLOFLG,FLOFLG|ASGFLG,SHFFLG,SHFFLG|ASGFLG,SPFLG,TYFLG];
function PccErr(m){this.message=m}

P.bsdPcc=function(H){
  var FORT=!!H.fort,Oflag=!!H.O; /* f77's second pass /lib/f1 (pcc built with FORT), and its -O */
  function szty(t){return t===DOUBLE||(t===FLOAT&&!FORT)?2:1} /* mac2defs.h: with FORT a float takes one register */
  /* H: the compiler's own helpers: gl() pcc's getlab, E(line), the sim's types and their sizes */
  var out='';
  function put(s){
    out+=s;
    var i;
    while((i=out.indexOf('\n'))>=0){H.E(out.slice(0,i));out=out.slice(i+1)}
  }
  function cerror(m){throw new PccErr(m)}
  function uerror(m){void m}
  function werror(m){void m}
  /* ---------------- nodes ---------------- */
  function N(op){return {op:op,rall:NOPREF,type:INT,su:0,name:'',left:null,right:null,lval:0,rval:0,label:0,stsize:0,stalign:0,st:null,dval:0,sym:null}}
  var KEYS=['op','rall','type','su','name','left','right','lval','rval','label','stsize','stalign','st','dval','sym'];
  function ncopy(q,p){for(var i=0;i<KEYS.length;i++)q[KEYS[i]]=p[KEYS[i]];return q}
  function talloc(){return N(FREE)}
  function walkf(t,f){var ty=optype(t.op);if(ty!==LTYPE)walkf(t.left,f);if(ty===BITYPE)walkf(t.right,f);f(t)}
  function tfree(p){if(p.op!==FREE)walkf(p,function(q){q.op=FREE})}

  /* ================= the second pass ================= */
  var busy=[],maxa,mina,maxb,minb,resc=[N(REG),N(REG),N(REG)];
  var tmpoff=0,maxoff=0,baseoff=0,maxtemp=0,maxtreg=0,nrecur=0,stotree=null,stocook=0,callflag=0,fregs=6,deli=0,deltrees=[];
  var fldsz=0,fldshf=0,rtyflg=0,gc_numbytes=0,maxargs=-1,crs2lab=99999,offsz=0x7fffffff;
  function allo0(){maxa=maxb=-1;mina=minb=0;for(var i=0;i<16;i++){busy[i]=0;if(rstatus[i]&STAREG){if(maxa<0)mina=i;maxa=i}if(rstatus[i]&STBREG){if(maxb<0)minb=i;maxb=i}}}
  allo0();
  var opptr=[],rwtable=0;
  (function setrew(){
    for(var q=0;table[q].op!==FREE;q++)if(table[q].needs===REWRITE){rwtable=q;break}
    for(var i=0;i<dope.length;i++){
      if(!dope[i])continue;
      for(q=0;table[q].op!==FREE;q++){
        var t=table[q];
        if(t.op<OPSIMP){if(t.op===i)break}
        else{var m=mamask[t.op-OPSIMP];if(m&SPFLG){if(i===NAME||i===ICON||i===OREG)break;else if(shltype(i,null))break}else if((dope[i]&(m|ASGFLG))===m)break}
      }
      opptr[i]=q;
    }
  })();
  function shltype(o,p){return o===REG||o===NAME||o===ICON||o===OREG||(o===UMUL&&!!p&&!!shumul(p.left))}
  function getlab2(){return crs2lab--}
  function deflab2(l){put('L'+l+':\n')}
  function rcount(){if(++nrecur>10000)cerror('expression causes compiler loop: try simplifying')}

  /* reader.c */
  function p2compile(p){
    tmpoff=baseoff;
    myreader(p);
    nrecur=0;
    delay(p);
    reclaim(p,RNULL,0);
    allchk();
  }
  function p2bbeg(aoff,myreg,ftn){
    tmpoff=baseoff=aoff;maxtreg=myreg;
    if(myftn!==ftn){maxoff=baseoff;myftn=ftn;maxtemp=0}
    else if(baseoff>maxoff)maxoff=baseoff;
  }
  var myftn=-1;
  function p2bend(){if(maxoff%ALSTACK)maxoff=(Math.floor(maxoff/ALSTACK)+1)*ALSTACK;eobl2()}
  function delay(p){
    while(delay1(p)){}
    deli=0;deltrees=[];
    delay2(p);
    codgen(p,FOREFF);
    for(var i=0;i<deli;i++)codgen(deltrees[i],FOREFF);
  }
  function delay1(p){
    var o=p.op,ty=optype(o);
    if(ty===LTYPE)return 0;
    if(ty===UTYPE)return delay1(p.left);
    switch(o){
    case QUEST:case ANDAND:case OROR:return delay1(p.left);
    case COMOP:delay(p.left);var q=p.right;ncopy(p,p.right);q.op=FREE;return 1;
    }
    return delay1(p.left)||delay1(p.right);
  }
  function delay2(p){
    var o=p.op,ty=optype(o);
    switch(o){
    case NOT:case QUEST:case ANDAND:case OROR:case CALL:case UCALL:case STCALL:case USTCALL:case FORTCALL:case UFORTCALL:case COMOP:case CBRANCH:
      return;
    case UMUL:if(autoincr(p))return;break;
    case INCR:case DECR:
      if(deltest(p)&&deli<20){var q=p.left;deltrees[deli++]=tcopy(p);p.right.op=FREE;ncopy(p,q);q.op=FREE;return}
    }
    if(ty===BITYPE)delay2(p.right);
    if(ty!==LTYPE)delay2(p.left);
  }
  function codgen(p,cookie){
    for(;;){
      canon(p);
      stotree=null;
      store(p);
      if(stotree===null)break;
      order(stotree,stocook);
    }
    order(p,cookie);
  }
  function order(p,cook){
    var o,ty,m,m1,cookie,p1,p2,first=true;
    cookie=cook;rcount();canon(p);rallo(p,p.rall);
    again:for(;;){
      if(!first){
        if(p.op===FREE)return;
        cookie=cook;rcount();canon(p);rallo(p,p.rall);
        if(tshape(p,cook&~(FOREFF|FORREW|INTEMP)))return;
      }
      first=false;
      o=p.op;ty=optype(o);
      var cleanup=false;
      switch(m=p.op){
      default:
        for(;;){
          if((m=match(p,cookie))===MDONE){cleanup=true;break}
          else if(m===MNOPE){if(!(cookie=nextcook(p,cookie)))cerror('no table entry for op '+opst[p.op]);continue}
          else break;
        }
        break;
      case COMOP:case FORCE:case CBRANCH:case QUEST:case ANDAND:case OROR:case NOT:case UCALL:case CALL:case USTCALL:case STCALL:case UFORTCALL:case FORTCALL:
        break;
      }
      if(!cleanup){
        p1=p.left;p2=ty===BITYPE?p.right:null;
        switch(m){
        default:cerror('no table entry for op '+opst[p.op]);break;
        case COMOP:codgen(p1,FOREFF);p2.rall=p.rall;codgen(p2,cookie);ncopy(p,p2);p2.op=FREE;break;
        case FORCE:p=p.left;cook=INTAREG|INTBREG;continue again;
        case CBRANCH:o=p2.lval;cbranch(p1,-1,o);p2.op=FREE;p.op=FREE;return;
        case QUEST:
          cbranch(p1,-1,m=getlab2());
          p2.left.rall=p.rall;
          codgen(p2.left,INTAREG|INTBREG);
          p2.right.rall=p2.left.rval|MUSTDO;
          reclaim(p2.left,RNULL,0);
          cbgen(0,m1=getlab2(),'I');
          deflab2(m);
          codgen(p2.right,INTAREG|INTBREG);
          deflab2(m1);
          p.op=REG;p.lval=0;p.rval=p2.right.rval;p.type=p2.right.type;
          tfree(p2.right);p2.op=FREE;
          break;
        case ANDAND:case OROR:case NOT:
          cbranch(p,-1,m=getlab2());
          p.op=CCODES;p.label=m;
          order(p,INTAREG);
          break;
        case FLD:
          if(p1.op===UMUL){offstar(p1.left);continue again}
          order(p1,INBREG|INAREG);continue again;
        case UMINUS:order(p1,INBREG|INAREG);continue again;
        case NAME:
          if(o===REG)cerror('no table entry for op '+opst[p.op]);
          order(p,INTAREG|INTBREG);continue again;
        case INIT:uerror('illegal initialization');return;
        case UFORTCALL:case FORTCALL:cerror('no table entry for op '+opst[p.op]);break;
        case UCALL:p.right=null;o=p.op=UCALL;if(gencall(p,cookie))cerror('no table entry for op '+opst[p.op]);break;
        case CALL:o=p.op=UCALL;if(gencall(p,cookie))cerror('no table entry for op '+opst[p.op]);break;
        case USTCALL:p.right=null;o=p.op=USTCALL;if(gencall(p,cookie))cerror('no table entry for op '+opst[p.op]);break;
        case STCALL:o=p.op=USTCALL;if(gencall(p,cookie))cerror('no table entry for op '+opst[p.op]);break;
        case UMUL:
          if(cook===FOREFF){order(p.left,FOREFF);p.op=FREE;return}
          offstar(p.left);continue again;
        case INCR:
          if(setincr(p))continue again;
          if(cook&FOREFF){p.op=p.op===INCR?APLUS:AMINUS;continue again}
          p1=tcopy(p);reclaim(p.left,RNULL,0);p.left=p1;
          p1.op=p.op===INCR?APLUS:AMINUS;
          p.op=p.op===INCR?MINUS:PLUS;
          continue again;
        case STASG:if(setstr(p))continue again;cerror('no table entry for op '+opst[p.op]);break;
        case APLUS:
          if(setasop(p))continue again;
          p2=tcopy(p);p.op=ASSIGN;reclaim(p.right,RNULL,0);p.right=p2;
          canon(p);rallo(p,p.rall);
          order(p2.left,INTBREG|INTAREG);
          order(p2,INTBREG|INTAREG);
          continue again;
        case ASSIGN:if(setasg(p))continue again;cerror('no table entry for op '+opst[p.op]);break;
        case BITYPE:
          if(setbin(p))continue again;
          switch(o){case PLUS:case MINUS:case MUL:case DIV:case MOD:case AND:case OR:case ER:case LS:case RS:p.op=o+1;continue again}
          cerror('no table entry for op '+opst[p.op]);
        }
      }
      /* cleanup */
      if(cook&FOREFF){reclaim(p,RNULL,0);return}
      if(p.op===FREE)return;
      if(tshape(p,cook))return;
      if((m=match(p,cook))===MDONE)return;
      cerror('no table entry for op '+opst[p.op]);
    }
  }
  function store(p){
    var o=p.op,ty=optype(o);
    if(ty===LTYPE)return;
    switch(o){
    case UCALL:case UFORTCALL:case USTCALL:++callflag;break;
    case UMUL:if(asgop(p.left.op))stoasg(p.left,UMUL);break;
    case CALL:case FORTCALL:case STCALL:store(p.left);stoarg(p.right,o);++callflag;return;
    case COMOP:markcall(p.right);if(p.right.su>fregs){stotree=p;stocook=INTEMP}store(p.left);return;
    case ANDAND:case OROR:case QUEST:markcall(p.right);if(p.right.su>fregs){stotree=p;stocook=INTEMP}
      /* falls through */
    case CBRANCH:case NOT:constore(p.left);return;
    }
    if(ty===UTYPE){store(p.left);return}
    if(asgop(p.right.op))stoasg(p.right,o);
    if(p.su>fregs)mkadrs(p);
    store(p.right);
    store(p.left);
  }
  function constore(p){
    switch(p.op){
    case ANDAND:case OROR:case QUEST:markcall(p.right);
      /* falls through */
    case NOT:constore(p.left);return;
    }
    store(p);
  }
  function markcall(p){
    for(;;){
      switch(p.op){case UCALL:case USTCALL:case UFORTCALL:case CALL:case STCALL:case FORTCALL:++callflag;return}
      switch(optype(p.op)){case BITYPE:markcall(p.right);p=p.left;continue;case UTYPE:p=p.left;continue;default:return}
    }
  }
  function stoarg(p,calltype){
    if(p.op===CM){stoarg(p.left,calltype);p=p.right}
    void calltype;
    callflag=0;
    store(p);
  }
  var negrel=[NE,EQ,GT,GE,LT,LE,UGT,UGE,ULT,ULE];
  function cbranch(p,tr,fa){
    var o,lab=-1,flab,tlab;
    switch(o=p.op){
    case ULE:case ULT:case UGE:case UGT:case EQ:case NE:case LE:case LT:case GE:case GT:
      if(tr<0){o=p.op=negrel[o-EQ];tr=fa;fa=-1}
      if(p.right.op===ICON&&p.right.lval===0&&p.right.name===''){
        switch(o){
        case UGT:case ULE:o=p.op=o===UGT?NE:EQ;
          /* falls through */
        case EQ:case NE:case LE:case LT:case GE:case GT:
          if(logop(p.left.op))codgen(p.left,INAREG|INBREG);
          codgen(p.left,FORCC);
          cbgen(o,tr,'I');
          break;
        case UGE:codgen(p.left,FORCC);cbgen(0,tr,'I');break;
        case ULT:codgen(p.left,FORCC);
        }
      }else{p.label=tr;codgen(p,FORCC)}
      if(fa>=0)cbgen(0,fa,'I');
      reclaim(p,RNULL,0);
      return;
    case ANDAND:
      lab=fa<0?getlab2():fa;
      cbranch(p.left,-1,lab);
      cbranch(p.right,tr,fa);
      if(fa<0)deflab2(lab);
      p.op=FREE;return;
    case OROR:
      lab=tr<0?getlab2():tr;
      cbranch(p.left,lab,-1);
      cbranch(p.right,tr,fa);
      if(tr<0)deflab2(lab);
      p.op=FREE;return;
    case NOT:cbranch(p.left,fa,tr);p.op=FREE;break;
    case COMOP:codgen(p.left,FOREFF);p.op=FREE;cbranch(p.right,tr,fa);return;
    case QUEST:
      flab=fa<0?getlab2():fa;
      tlab=tr<0?getlab2():tr;
      cbranch(p.left,-1,lab=getlab2());
      cbranch(p.right.left,tlab,flab);
      deflab2(lab);
      cbranch(p.right.right,tr,fa);
      if(tr<0)deflab2(tlab);
      if(fa<0)deflab2(flab);
      p.right.op=FREE;p.op=FREE;return;
    case ICON:
      if(p.type!==FLOAT&&p.type!==DOUBLE){
        if(p.lval||p.name!==''){if(tr>=0)cbgen(0,tr,'I')}
        else if(fa>=0)cbgen(0,fa,'I');
        p.op=FREE;return;
      }
      /* falls through */
    default:
      codgen(p,FORCC);
      if(tr>=0)cbgen(NE,tr,'I');
      if(fa>=0)cbgen(tr>=0?0:EQ,fa,'I');
      reclaim(p,RNULL,0);
      return;
    }
  }
  function oreg2(p){
    var q,i,r,cp,ql,qr,temp;
    if(p.op!==UMUL)return;
    q=p.left;
    if(q.op===REG){temp=q.lval;r=q.rval;cp=q.name}
    else{
      if(q.op!==PLUS&&q.op!==MINUS)return;
      ql=q.left;qr=q.right;
      if(q.op===PLUS){
        if((r=base(ql))>=0&&(i=offset(qr,tlen(p)))>=0){makeor2(p,ql,r,i);return}
        else if((r=base(qr))>=0&&(i=offset(ql,tlen(p)))>=0){makeor2(p,qr,r,i);return}
      }
      if((q.op===PLUS||q.op===MINUS)&&qr.op===ICON&&ql.op===REG&&szty(qr.type)===1){
        temp=qr.lval;if(q.op===MINUS)temp=-temp;
        r=ql.rval;temp+=ql.lval;cp=qr.name;
        if(cp!==''&&(q.op===MINUS||ql.name!==''))return;
        if(cp==='')cp=ql.name;
      }else return;
    }
    /* ormake: */
    p.op=OREG;p.rval=r;p.lval=temp;p.name=cp;
    tfree(q);
  }
  function canon(p){walkf(p,oreg2);walkf(p,sucomp)}
  /* order.c */
  function stoasg(p,o){void p;void o}
  function deltest(p){p=p.left;return p.op===REG||p.op===NAME} /* the installed /lib/ccom leaves x++ of an OREG (an argument or an automatic) in place */
  function autoincr(p){var q=p.left;return q.op===INCR&&q.left.op===REG&&ISPTR(q.type)&&p.type===DECREF(q.type)&&tlen(p)===q.right.lval?1:0}
  function mkadrs(p){
    var o=p.op;
    if(asgop(o)){
      if(p.left.su>=p.right.su){
        if(p.left.op===UMUL){stotree=p.left.left;stocook=INTEMP}
        else if(p.left.op===FLD&&p.left.left.op===UMUL){stotree=p.left.left.left;stocook=INTEMP}
        else{stotree=p.left;stocook=INTEMP}
      }else{stotree=p.right;stocook=INTEMP}
    }else{
      if(p.left.su>p.right.su){stotree=p.left;stocook=INTEMP}
      else{stotree=p.right;stocook=INTEMP}
    }
  }
  function sucomp(p){
    var o=p.op,ty=optype(o),sul,sur,szr,r,temp;
    p.su=szty(p.type);
    if(ty===LTYPE){
      if(o===OREG){
        r=p.rval;
        if(R2TEST(r)){if(R2UPK1(r)!==100&&istreg(R2UPK1(r)))++p.su;if(istreg(R2UPK2(r)))++p.su}
        else if(istreg(r))++p.su;
      }
      if(p.su===szty(p.type)&&(p.op!==REG||!istreg(p.rval))&&(p.type===INT||p.type===UNSIGNED||(FORT&&p.type===FLOAT)||p.type===DOUBLE||ISPTR(p.type)||ISARY(p.type)))p.su=0;
      return;
    }else if(ty===UTYPE){
      switch(o){case UCALL:case USTCALL:p.su=fregs;return;default:p.su=p.left.su+(szty(p.type)>1?2:0);return}
    }
    sul=p.left.su;sur=p.right.su;szr=szty(p.right.type);
    if(szty(p.type)>szr&&szr>=1){szr=szty(p.type);sur=Math.max(szr,sur)}
    if(o===ASSIGN){p.su=Math.max(sur,sul+1);return}
    if(o===CALL||o===STCALL){p.su=fregs;return}
    if(o===STASG){p.su=Math.max(Math.max(1+sul,sur),fregs);return}
    if(asgop(o)){p.su=Math.max(sur,sul+2);return}
    switch(o){
    case ANDAND:case OROR:case QUEST:case COLON:case COMOP:p.su=Math.max(Math.max(sul,sur),1);return;
    case MUL:case PLUS:case OR:case ER:
      if(p.right.su>p.left.su&&!istnode(p.left)){
        temp=p.left;p.left=p.right;p.right=temp;
        sul=p.left.su;sur=p.right.su;szr=szty(p.right.type);
        if(szty(p.type)>szr&&szr>=1){szr=szty(p.type);sur=Math.max(szr,sur)}
      }
      break;
    }
    p.su=Math.max(sul,szr+sur);
  }
  function rallo(p,down){
    var o,type,down1,down2,ty;
    down2=NOPREF;p.rall=down;down1=(down&=~MUSTDO);
    ty=optype(o=p.op);type=p.type;
    if(type===DOUBLE||type===FLOAT){if(o===FORCE)down1=R0|MUSTDO}
    else switch(o){
    case ASSIGN:down1=NOPREF;down2=down;break;
    case CALL:case STASG:case EQ:case NE:case GT:case GE:case LT:case LE:case NOT:case ANDAND:case OROR:down1=NOPREF;break;
    case FORCE:down1=R0|MUSTDO;break;
    }
    if(ty!==LTYPE)rallo(p.left,down1);
    if(ty===BITYPE)rallo(p.right,down2);
  }
  function offstar(p){
    if(p.op===PLUS){
      if(p.left.su===fregs){order(p.left,INTAREG|INAREG);return}
      else if(p.right.su===fregs){order(p.right,INTAREG|INAREG);return}
      if(p.left.op===LS&&(p.left.left.op!==REG||tlen(p.left.left)!==4)){order(p.left.left,INTAREG|INAREG);return}
      if(p.right.op===LS&&(p.right.left.op!==REG||tlen(p.right.left)!==4)){order(p.right.left,INTAREG|INAREG);return}
      if(p.type===(PTR|CHAR)||p.type===(PTR|UCHAR)){
        if(p.left.op!==REG||tlen(p.left)!==4){order(p.left,INTAREG|INAREG);return}
        else if(p.right.op!==REG||tlen(p.right)!==4){order(p.right,INTAREG|INAREG);return}
      }
    }
    if(p.op===PLUS||p.op===MINUS){if(p.right.op===ICON){p=p.left;order(p,INTAREG|INAREG);return}}
    if(p.op===UMUL&&!canaddr(p)){offstar(p.left);return}
    order(p,INTAREG|INAREG);
  }
  function setincr(p){p=p.left;if(p.op===UMUL){offstar(p);return 1}return 0}
  function setbin(p){
    var ro,rt;
    rt=p.right.type;ro=p.right.op;
    if(canaddr(p.left)&&!canaddr(p.right)){
      if(ro===UMUL){offstar(p.right.left);return 1}
      else{order(p.right,INAREG|INTAREG|SOREG);return 1}
    }
    if(!istnode(p.left)){order(p.left,INAREG|INTAREG|INBREG|INTBREG|SOREG);return 1}
    else if(ro===UMUL&&rt!==CHAR&&rt!==UCHAR){offstar(p.right.left);return 1}
    else if(rt===CHAR||rt===UCHAR||rt===SHORT||rt===USHORT||rt===FLOAT||(ro!==REG&&ro!==NAME&&ro!==OREG&&ro!==ICON)){order(p.right,INAREG|INBREG);return 1}
    return 0;
  }
  function setstr(p){
    if(p.right.op!==REG){order(p.right,INTAREG);return 1}
    p=p.left;
    if(p.op!==NAME&&p.op!==OREG){if(p.op!==UMUL)cerror('bad setstr');order(p.left,INTAREG);return 1}
    return 0;
  }
  function setasg(p){
    if(!canaddr(p.right)){
      if(p.right.op===UMUL)offstar(p.right.left);
      else order(p.right,INAREG|INBREG|SOREG);
      return 1;
    }
    if(p.left.op===UMUL){offstar(p.left.left);return 1}
    if(p.left.op===FLD&&p.left.left.op===UMUL){offstar(p.left.left.left);return 1}
    if(p.left.op===FLD&&!(p.right.type===INT||p.right.type===UNSIGNED)){order(p.right,INAREG);return 1}
    return 0;
  }
  function setasop(p){
    var rt=p.right.type,ro=p.right.op;
    if(ro===UMUL&&rt!==CHAR){offstar(p.right.left);return 1}
    if(rt===CHAR||rt===SHORT||rt===UCHAR||rt===USHORT||rt===FLOAT||(ro!==REG&&ro!==ICON&&ro!==NAME&&ro!==OREG)){order(p.right,INAREG|INBREG);return 1}
    p=p.left;
    if(p.op===FLD)p=p.left;
    switch(p.op){
    case REG:case ICON:case NAME:case OREG:return 0;
    case UMUL:if(p.left.op===OREG)return 0;offstar(p.left);return 1;
    }
    cerror('illegal setasop');
  }
  function genargs(p){
    var pasg,align,size,count;
    while(p.op===CM){genargs(p.right);p.op=FREE;p=p.left}
    if(p.op===STARG){
      size=p.stsize;align=p.stalign;
      if(p.left.op===ICON){p.op=FREE;p=p.left}
      else{
        p.op=UMUL;canon(p);
        for(count=0;p.op!==OREG&&count<10;++count){offstar(p.left);canon(p)}
        if(p.op!==OREG)cerror('stuck starg');
      }
      pasg=talloc();pasg.op=STARG;pasg.rall=NOPREF;pasg.stsize=size;pasg.stalign=align;pasg.left=p;
      order(pasg,FORARG);
      return;
    }
    order(p,FORARG);
  }
  function argsize(p){
    var t=0;
    if(p.op===CM){t=argsize(p.left);p=p.right}
    if(p.type===DOUBLE||p.type===FLOAT){t=Math.ceil(t/4)*4;return t+8}
    else if(p.op===STARG){t=Math.ceil(t/4)*4;return t+Math.floor((p.stsize+3)/4)*4}
    t=Math.ceil(t/4)*4;return t+4;
  }
  /* match.c */
  function tshape(p,shape){
    var o=p.op,mask;
    if(shape&SPECIAL){
      switch(shape){
      case SZERO:case SONE:case SMONE:case SSCON:case SCCON:
        if(o!==ICON||p.name!=='')return 0;
        if(p.lval===0&&shape===SZERO)return 1;
        else if(p.lval===1&&shape===SONE)return 1;
        else if(p.lval===-1&&shape===SMONE)return 1;
        else if(p.lval>-129&&p.lval<128&&shape===SCCON)return 1;
        else if(p.lval>-32769&&p.lval<32768&&shape===SSCON)return 1;
        return 0;
      case SSOREG:return o===OREG&&!R2TEST(p.rval)?1:0;
      default:return 0;
      }
    }
    if(shape&SANY)return 1;
    if((shape&INTEMP)&&shtemp(p))return 1;
    if((shape&SWADD)&&(o===NAME||o===OREG)){if(p.lval&3)return 0}
    switch(o){
    case NAME:return shape&SNAME;
    case ICON:return shape&SCON;
    case FLD:
      if(shape&SFLD){if(!flshape(p.left))return 0;fldsz=p.rval&0o77;fldshf=p.rval>>6;return 1}
      return 0;
    case CCODES:return shape&SCC;
    case REG:
      mask=isbreg(p.rval)?SBREG:SAREG;
      if(istreg(p.rval)&&busy[p.rval]<=1)mask|=mask===SAREG?STAREG:STBREG;
      return shape&mask;
    case OREG:return shape&SOREG;
    case UMUL:return shumul(p.left)&shape;
    }
    return 0;
  }
  function ttype(t,tword){
    if(tword&TANY)return 1;
    if(t===UNDEF)t=INT;
    if(ISPTR(t)&&(tword&TPTRTO)){do{t=DECREF(t)}while(ISARY(t));return ttype(t,tword&~TPTRTO)}
    if(t!==BTYPE(t))return tword&TPOINT;
    if(tword&TPTRTO)return 0;
    switch(t){
    case CHAR:return tword&TCHAR;case SHORT:return tword&TSHORT;case STRTY:case UNIONTY:return tword&TSTRUCT;
    case INT:return tword&TINT;case UNSIGNED:return tword&TUNSIGNED;case USHORT:return tword&TUSHORT;case UCHAR:return tword&TUCHAR;
    case ULONG:return tword&TULONG;case LONG:return tword&TLONG;case FLOAT:return tword&TFLOAT;case DOUBLE:return tword&TDOUBLE;
    }
    return 0;
  }
  function match(p,cookie){
    var q,r,e;
    rcount();
    q=cookie===FORREW?rwtable:opptr[p.op];
    if(q===undefined)return MNOPE;
    for(;table[q].op!==FREE;++q){
      e=table[q];
      if(e.op<OPSIMP){if(e.op!==p.op)continue}
      else{var m=mamask[e.op-OPSIMP];if(m&SPFLG){if(p.op!==NAME&&p.op!==ICON&&p.op!==OREG&&!shltype(p.op,p))continue}else if((dope[p.op]&(m|ASGFLG))!==m)continue}
      if(e.only&&(e.only==='F')!==FORT)continue;
      if(!(e.visit&cookie))continue;
      r=getlr(p,'L');
      if(!tshape(r,e.lshape))continue;
      if(!ttype(r.type,e.ltype))continue;
      r=getlr(p,'R');
      if(!tshape(r,e.rshape))continue;
      if(!ttype(r.type,e.rtype))continue;
      if(e.needs&REWRITE)return e.rewrite;
      if(!allo(p,e))continue;
      expand(p,cookie,e.cstring);
      reclaim(p,e.rewrite,cookie);
      return MDONE;
    }
    return MNOPE;
  }
  function expand(p,cookie,cp){
    var val;
    rtyflg=0;
    for(var i=0;i<cp.length;i++){
      var c=cp.charAt(i);
      switch(c){
      default:put(c);continue;
      case 'T':rtyflg=1;continue;
      case 'Z':zzzcode(p,cp.charAt(++i));continue;
      case 'F':if(cookie&FOREFF){while(cp.charAt(++i)!=='\n'){}}continue;
      case 'S':put(String(fldsz));continue;
      case 'H':put(String(fldshf));continue;
      case 'M':case 'N':val=1;val=val*Math.pow(2,fldsz);--val;val=(val*Math.pow(2,fldshf))|0;adrcon(c==='M'?val:~val);continue;
      case 'L':put(String(p.label));continue;
      case 'O':hopcode(cp.charAt(++i),p.op);continue;
      case 'B':val=getlr(p,cp.charAt(++i)).lval;put(String(val&3));continue;
      case 'C':conput(getlr(p,cp.charAt(++i)));continue;
      case 'I':cerror('insput');continue;
      case 'A':adrput(getlr(p,cp.charAt(++i)));continue;
      case 'U':cerror('upput');continue;
      }
    }
  }
  function getlr(p,c){
    switch(c){
    case '1':case '2':case '3':return resc[c.charCodeAt(0)-49];
    case 'L':return optype(p.op)===LTYPE?p:p.left;
    case 'R':return optype(p.op)!==BITYPE?p:p.right;
    }
    cerror('bad getlr: '+c);
  }
  /* allo.c */
  function allo(p,q){
    var n,i,j,either;
    n=q.needs;either=EITHER&n;i=0;
    while(n&NACOUNT){resc[i]=N(REG);resc[i].rval=freereg(p,n&NAMASK);resc[i].lval=0;resc[i].name='';n-=NAREG;++i}
    var ok=false;
    if(either){for(j=0;j<i;j++)if(resc[j].rval<0){i=0;break}if(i!==0)ok=true}
    if(!ok){
      while(n&NBCOUNT){resc[i]=N(REG);resc[i].rval=freereg(p,n&NBMASK);resc[i].lval=0;resc[i].name='';n-=NBREG;++i}
      if(either){for(j=0;j<i;j++)if(resc[j].rval<0){i=0;break}if(i!==0)ok=true}
    }
    if(!ok&&(n&NTMASK)){
      resc[i]=N(OREG);resc[i].rval=TMPREG;
      if(p.op===STCALL||p.op===STARG||p.op===USTCALL||p.op===STASG)resc[i].lval=freetemp(Math.floor((SZCHAR*p.stsize+(SZINT-1))/SZINT));
      else resc[i].lval=freetemp((n&NTMASK)/NTEMP);
      resc[i].name='';
      resc[i].lval=resc[i].lval>>3;
      ++i;
    }
    for(j=0;j<16;j++)busy[j]&=~0o1000;
    for(j=0;j<i;++j)if(resc[j].rval<0)return 0;
    return 1;
  }
  function freetemp(k){
    tmpoff+=k*SZINT;
    if(k>1){if(tmpoff%ALDOUBLE)tmpoff=(Math.floor(tmpoff/ALDOUBLE)+1)*ALDOUBLE}
    if(tmpoff>maxoff)maxoff=tmpoff;
    if(tmpoff>=offsz)cerror('stack overflow');
    if(tmpoff-baseoff>maxtemp)maxtemp=tmpoff-baseoff;
    return -tmpoff;
  }
  function freereg(p,n){
    var j;
    if(callop(p.op)){j=R0;if(usable(p,n,j))return j}
    j=p.rall&~MUSTDO;
    if(j!==NOPREF&&usable(p,n,j))return j;
    if(n&NAMASK){for(j=mina;j<=maxa;++j)if(rstatus[j]&STAREG){if(usable(p,n,j))return j}}
    else if(n&NBMASK){for(j=minb;j<=maxb;++j)if(rstatus[j]&STBREG){if(usable(p,n,j))return j}}
    return -1;
  }
  function usable(p,n,r){
    if(!istreg(r))cerror('usable asked about nontemp register');
    if(busy[r]>1)return 0;
    if(isbreg(r)){if(n&NAMASK)return 0}else{if(n&NBMASK)return 0}
    if((n&NAMASK)&&(szty(p.type)===2||(logop(p.op)&&(szty(p.left.type)===2||szty(p.right.type)===2))||(asgop(p.op)&&szty(p.right.type)===2&&szty(p.left.type)===1))){
      if(r&1)return 0;
      if(!istreg(r+1))return 0;
      if(busy[r+1]>1)return 0;
      if(busy[r]===0&&busy[r+1]===0||busy[r+1]===0&&shareit(p,r,n)||busy[r]===0&&shareit(p,r+1,n)){busy[r]|=0o1000;busy[r+1]|=0o1000;return 1}
      return 0;
    }
    if(busy[r]===0){busy[r]|=0o1000;return 1}
    return shareit(p,r,n);
  }
  function shareit(p,r,n){
    if((n&(NASL|NBSL))&&ushare(p,'L',r))return 1;
    if((n&(NASR|NBSR))&&ushare(p,'R',r))return 1;
    return 0;
  }
  function ushare(p,f,r){
    p=getlr(p,f);
    if(p.op===UMUL)p=p.left;
    if(p.op===OREG){if(R2TEST(p.rval))return r===R2UPK1(p.rval)||r===R2UPK2(p.rval)?1:0;return r===p.rval?1:0}
    if(p.op===REG)return r===p.rval||(szty(p.type)===2&&r===p.rval+1)?1:0;
    return 0;
  }
  function recl2(p){
    var r=p.rval,op=p.op;
    if(op===REG&&r>=16)op=OREG;
    if(op===REG)rfree(r,p.type);
    else if(op===OREG){
      if(R2TEST(r)){if(R2UPK1(r)!==100)rfree(R2UPK1(r),PTR+INT);rfree(R2UPK2(r),INT)}
      else rfree(r,PTR+INT);
    }
  }
  function rfree(r,t){
    if(istreg(r)){
      if(--busy[r]<0)cerror('register overfreed');
      if(szty(t)===2){if((r&1)||(istreg(r)^istreg(r+1)))cerror('illegal free');if(--busy[r+1]<0)cerror('register overfreed')}
    }
  }
  function rbusy(r,t){
    if(istreg(r))++busy[r];
    if(szty(t)===2){if(istreg(r+1))++busy[r+1];if((r&1)||(istreg(r)^istreg(r+1)))cerror('illegal register pair freed')}
  }
  var respref=[[INTAREG|INTBREG,INTAREG|INTBREG],[INAREG|INBREG,INAREG|INBREG|SOREG|STARREG|STARNM|SNAME|SCON],[INTEMP,INTEMP],
    [FORARG,FORARG],[INTEMP,INTAREG|INAREG|INTBREG|INBREG|SOREG|STARREG|STARNM]];
  function reclaim(p,rw,cookie){
    var q,i,recres=[];
    if(rw===RNOP||(p.op===FREE&&rw===RNULL))return;
    walkf(p,recl2);
    if(callop(p.op))allchk();
    if(rw===RNULL||(cookie&FOREFF)){tfree(p);return}
    if((cookie&FORCC)&&(rw&RESCC)){tfree(p);p.op=CCODES;p.lval=0;p.rval=0;return}
    if(rw&RLEFT)recres.push(getlr(p,'L'));
    if(rw&RRIGHT)recres.push(getlr(p,'R'));
    if(rw&RESC1)recres.push(resc[0]);
    if(rw&RESC2)recres.push(resc[1]);
    if(rw&RESC3)recres.push(resc[2]);
    if(!recres.length)cerror('illegal reclaim');
    var got=null;
    for(var k=0;k<respref.length&&!got;k++){
      if(cookie&respref[k][0]){for(var j=0;j<recres.length;j++)if(tshape(recres[j],respref[k][1])){got=recres[j];break}}
    }
    if(!got)cerror('cannot reclaim');
    q=got;
    if(p.op===STARG)p=p.left;
    q.type=p.type;
    q=tcopy(q);
    tfree(p);
    p.op=q.op;p.lval=q.lval;p.rval=q.rval;p.name=q.name;p.stalign=q.stalign;
    q.op=FREE;
    switch(p.op){
    case REG:
      if(!rtyflg){
        if(p.type===CHAR||p.type===SHORT)p.type=INT;
        else if(p.type===UCHAR||p.type===USHORT)p.type=UNSIGNED;
        else if(p.type===FLOAT&&!FORT)p.type=DOUBLE;
      }
      if(!(p.rall&MUSTDO))return;
      i=p.rall&~MUSTDO;
      if(i&NOPREF)return;
      if(i!==p.rval){
        if(busy[i]||(szty(p.type)===2&&busy[i+1]))cerror('faulty register move');
        rbusy(i,p.type);rfree(p.rval,p.type);rmove(i,p.rval,p.type);p.rval=i;
      }
      /* falls through */
    case OREG:
      if(p.op===REG||!R2TEST(p.rval)){if(busy[p.rval]>1&&istreg(p.rval))cerror('potential register overwrite')}
      else if((R2UPK1(p.rval)!==100&&busy[R2UPK1(p.rval)]>1&&istreg(R2UPK1(p.rval)))||(busy[R2UPK2(p.rval)]>1&&istreg(R2UPK2(p.rval))))cerror('potential register overwrite');
    }
  }
  function tcopy(p){
    var q=ncopy(talloc(),p),r=p.rval;
    if(p.op===REG)rbusy(r,p.type);
    else if(p.op===OREG){
      if(R2TEST(r)){if(R2UPK1(r)!==100)rbusy(R2UPK1(r),PTR+INT);rbusy(R2UPK2(r),INT)}
      else rbusy(r,PTR+INT);
    }
    switch(optype(q.op)){
    case BITYPE:q.right=tcopy(p.right);
      /* falls through */
    case UTYPE:q.left=tcopy(p.left);
    }
    return q;
  }
  function allchk(){for(var i=0;i<16;i++)if(istreg(i)&&busy[i])cerror('register allocation error')}
  /* local2.c */
  function eobl2(){
    var spoff=maxoff;
    if(FORT){if(spoff>=AUTOINIT)spoff-=AUTOINIT;spoff=Math.floor(spoff/SZCHAR);if(spoff%4)spoff=(Math.floor(spoff/4)+1)*4;put('\t.set\tLF'+myftn+','+spoff+'\n');return}
    if(spoff>=AUTOINIT)spoff-=AUTOINIT;
    spoff=Math.floor(spoff/SZCHAR);
    if(spoff%4)spoff=(Math.floor(spoff/4)+1)*4;
    put('L'+F1.ftlab1+':\n');
    if(spoff!==0){if(spoff<64)put('\tsubl2\t$'+spoff+',sp\n');else put('\tmovab\t-'+spoff+'(sp),sp\n')}
    put('\tjbr \tL'+F1.ftlab2+'\n');
    maxargs=-1;
  }
  var ioptab=[[APLUS,'add'],[AMINUS,'sub'],[AMUL,'mul'],[ADIV,'div'],[AOR,'bis'],[AER,'xor'],[AAND,'bic'],[PLUS,'add'],[MINUS,'sub'],
    [MUL,'mul'],[DIV,'div'],[OR,'bis'],[ER,'xor'],[AND,'bic']];
  function hopcode(f,o){
    for(var i=0;i<ioptab.length;i++)if(ioptab[i][0]===o){put(ioptab[i][1]);if('LWBDF'.indexOf(f)>=0)put(f.toLowerCase());return}
    cerror('no hoptab for '+opst[o]);
  }
  function tlen(p){switch(p.type){case CHAR:case UCHAR:return 1;case SHORT:case USHORT:return 2;case DOUBLE:return 8;default:return 4}}
  function mixtypes(p,q){var tp=p.type,tq=q.type;return (tp===FLOAT||tp===DOUBLE)!==(tq===FLOAT||tq===DOUBLE)}
  function prtype(n){
    switch(n.type){
    case DOUBLE:put('d');return;case FLOAT:put('f');return;
    case LONG:case ULONG:case INT:case UNSIGNED:put('l');return;
    case SHORT:case USHORT:put('w');return;case CHAR:case UCHAR:put('b');return;
    default:if(!ISPTR(n.type))cerror('zzzcode- bad type');else{put('l');return}
    }
  }
  function zzzcode(p,c){
    var m;
    switch(c){
    case 'N':cbgen(0,m=getlab2(),'I');deflab2(p.label);put('\tclrl\t'+rnames[getlr(p,'1').rval]+'\n');deflab2(m);return;
    case 'I':case 'P':cbgen(p.op,p.label,c);return;
    case 'A':{
      var l,r=getlr(p,'R');
      if(p.op===ASSIGN)l=getlr(p,'L');
      else if(p.op===SCONV){l=resc[0];l.type=r.type===FLOAT&&!FORT?DOUBLE:r.type;r=getlr(p,'L')}
      else{l=resc[0];l.type=r.type===FLOAT||r.type===DOUBLE?(FORT?r.type:DOUBLE):INT}
      var ops=false;
      if(r.op===ICON){
        if(r.name===''){
          if(r.lval===0){put('clr');prtype(l);put('\t');adrput(l);return}
          if(r.lval<0&&r.lval>=-63){put('mneg');prtype(l);r.lval=-r.lval;ops=true}
          else if(r.lval<0)r.type=r.lval>=-128?CHAR:r.lval>=-32768?SHORT:INT;
          else if(l.type===FLOAT||l.type===DOUBLE)r.type=r.lval<=63?INT:r.lval<=127?CHAR:r.lval<=32767?SHORT:INT;
          else r.type=r.lval<=63?INT:r.lval<=127?CHAR:r.lval<=255?UCHAR:r.lval<=32767?SHORT:r.lval<=65535?USHORT:INT;
        }else{put('moval');put('\t');acon(r);put(',');adrput(l);return}
      }
      if(!ops){
        if(p.op===SCONV&&!(l.type===FLOAT||l.type===DOUBLE)&&!mixtypes(l,r)){
          if((m=collapsible(l,r)))r.type=m;
          else{
            var x=resc[1]=ncopy(N(REG),l);
            if(tlen(x)>tlen(r)&&ISUNSIGNED(r.type))put('movz');else put('cvt');
            prtype(r);prtype(x);put('\t');adrput(r);put(',');adrput(x);put('\n');put('\t');
            r=x;
          }
          l.type=ISUNSIGNED(l.type)?UNSIGNED:INT;
        }
        if((r.type===UNSIGNED||r.type===ULONG)&&mixtypes(l,r)){
          var label1=getlab2(),label2=getlab2();
          put('movl\t');adrput(r);put(',');adrput(l);put('\n\tjbsc\t$31,');adrput(l);put(',L'+label1+'\n\tcvtl');prtype(l);put('\t');
          adrput(l);put(',');adrput(l);put('\n\tjbr\tL'+label2+'\nL'+label1+':\n\tcvtl');prtype(l);put('\t');adrput(l);put(',');
          adrput(l);put('\n\tadd');prtype(l);put('2\t$0');prtype(l);put('2.147483648e9,');adrput(l);put('\nL'+label2+':');
          return;
        }
        if(!mixtypes(l,r)){
          if(tlen(l)===tlen(r)){put('mov');if(FORT&&!Oflag&&(l.type===DOUBLE||l.type===FLOAT))put(l.type===DOUBLE?'q':'l');else prtype(l);ops=true}
          else if(tlen(l)>tlen(r)&&ISUNSIGNED(r.type))put('movz');
          else put('cvt');
        }else put('cvt');
        if(!ops){prtype(r);prtype(l)}
      }
      put('\t');adrput(r);put(',');adrput(l);
      return;
    }
    case 'G':{
      var gl=p.left,gr=p.right,s=talloc(),rt=gr.type;
      s.op=SCONV;s.left=gl;s.type=rt;
      zzzcode(s,'A');put('\n\t');
      hopcode(rt===FLOAT?'F':'D',p.op);put('2\t');adrput(gr);put(',');adrput(resc[0]);put('\n\t');
      s.op=ASSIGN;s.left=gl;s.right=resc[0];s.type=gl.type;
      zzzcode(s,'A');
      s.op=FREE;return;
    }
    case 'B':{var br=p.right;if(tlen(br)===4&&br.type!==FLOAT)put('movl');else{put('cvt');prtype(br);put('l')}return}
    case 'C':put('$'+Math.floor(gc_numbytes/4));return;
    case 'D':zzzcode(p.left,'A');put('\n');put('\t');
      /* falls through */
    case 'E':
      if(p.right.lval===1){put(p.op===INCR?'inc':'dec');prtype(p.left);put('\t');adrput(p.left);return}
      put(p.op===INCR?'add':'sub');prtype(p.left);put('2');put('\t');adrput(p.right);put(',');adrput(p.left);return;
    case 'F':{var fty=getlr(p,'R').type;put(fty===DOUBLE?'d':fty===FLOAT?'f':'l');return}
    case 'L':case 'R':prtype(getlr(p,c));return;
    case 'Z':put('$'+(~p.right.lval));return;
    case 'U':put('$'+(32-p.right.lval));return;
    case 'T':{var size=p.stsize;size=Math.ceil(size/4)*4;put('$'+size);return}
    case 'S':{
      var sl,sr,sz;
      if(p.op===STASG){sl=p.left;sr=p.right}
      else if(p.op===STARG)sr=p.left;
      else cerror('STASG bad');
      if(sr.op===ICON)sr.op=NAME;else if(sr.op===REG)sr.op=OREG;else if(sr.op!==OREG)cerror('STASG-r');
      sz=p.stsize;
      if(sz<=0||sz>65535)cerror('structure size <0=0 or >65535');
      switch(sz){case 1:put('\tmovb\t');break;case 2:put('\tmovw\t');break;case 4:put('\tmovl\t');break;case 8:put('\tmovq\t');break;default:put('\tmovc3\t$'+sz+',')}
      adrput(sr);
      if(p.op===STASG){put(',');adrput(sl);put('\n')}else put(',(sp)\n');
      if(sr.op===NAME)sr.op=ICON;else if(sr.op===OREG)sr.op=REG;
      return;
    }
    default:cerror('illegal zzzcode');
    }
  }
  function collapsible(dest,src){
    var st=src.type,dt=dest.type;
    if(tlen(src)>tlen(dest)){if(tshape(src,STARREG))return 0;if(src.op===OREG&&R2TEST(src.rval))return 0}
    if(st===CHAR&&dt===USHORT)return 0;
    return tlen(src)<tlen(dest)?st:dt;
  }
  function rmove(rt,rs,t){put('\t'+(FORT&&!Oflag?(t===DOUBLE?'movq':'movl'):t===FLOAT?'movf':t===DOUBLE?'movd':'movl')+'\t'+rnames[rs]+','+rnames[rt]+'\n')}
  function base(p){
    var o=p.op;
    if(o===ICON&&p.name!=='')return 100;
    if(o===REG)return p.rval;
    if((o===PLUS||o===MINUS)&&p.left.op===REG&&p.right.op===ICON)return p.left.rval;
    if(o===OREG&&!R2TEST(p.rval)&&(p.type===INT||p.type===UNSIGNED||ISPTR(p.type)))return p.rval+0o200*1;
    if(o===INCR&&p.left.op===REG)return p.left.rval+0o200*2;
    if(o===AMINUS&&p.left.op===REG)return p.left.rval+0o200*4;
    if(o===UMUL&&p.left.op===INCR&&p.left.left.op===REG&&(p.type===INT||p.type===UNSIGNED||ISPTR(p.type)))return p.left.left.rval+0o200*(1+2);
    return -1;
  }
  function offset(p,tyl){
    if(tyl===1&&p.op===REG&&(p.type===INT||p.type===UNSIGNED))return p.rval;
    if(p.op===LS&&p.left.op===REG&&(p.left.type===INT||p.left.type===UNSIGNED)&&p.right.op===ICON&&p.right.name===''&&(1<<p.right.lval)===tyl)return p.left.rval;
    if(tyl===2&&p.op===PLUS&&(p.left.type===INT||p.left.type===UNSIGNED)&&p.left.op===REG&&p.right.op===REG&&p.left.rval===p.right.rval)return p.left.rval;
    return -1;
  }
  function makeor2(p,q,b,o){
    var t,f;
    p.op=OREG;f=p.left;
    switch(q.op){
    case ICON:case REG:case OREG:t=q;break;
    case MINUS:q.right.lval=-q.right.lval;
      /* falls through */
    case PLUS:t=q.right;break;
    case INCR:case AMINUS:t=q.left;break;
    case UMUL:t=q.left.left;break;
    default:cerror('illegal makeor2');
    }
    p.lval=t.lval;p.name=t.name;
    p.rval=R2PACK(b&0o177,o,b>>7);
    tfree(f);
  }
  function canaddr(p){var o=p.op;return o===NAME||o===REG||o===ICON||o===OREG||(o===UMUL&&shumul(p.left))?1:0}
  function flshape(p){return p.op===REG||p.op===NAME||p.op===ICON||(p.op===OREG&&(!R2TEST(p.rval)||tlen(p)===1))}
  function shtemp(p){if(p.op===STARG)p=p.left;return p.op===NAME||p.op===ICON||p.op===OREG||(p.op===UMUL&&shumul(p.left))}
  function shumul(p){
    var o=p.op;
    if(o===NAME||(o===OREG&&!R2TEST(p.rval))||o===ICON)return STARNM;
    if((o===INCR||o===AMINUS)&&(p.left.op===REG&&p.right.op===ICON)&&p.right.name===''){
      switch(p.type){
      case CHAR|PTR:case UCHAR|PTR:o=1;break;
      case SHORT|PTR:case USHORT|PTR:o=2;break;
      case INT|PTR:case UNSIGNED|PTR:case LONG|PTR:case ULONG|PTR:case FLOAT|PTR:o=4;break;
      case DOUBLE|PTR:o=8;break;
      default:if(ISPTR(p.type)&&ISPTR(DECREF(p.type))){o=4;break}return 0;
      }
      return p.right.lval===o?STARREG:0;
    }
    return 0;
  }
  function adrcon(val){put('$'+val)}
  function conput(p){
    switch(p.op){case ICON:acon(p);return;case REG:put(rnames[p.rval]);return;default:cerror('illegal conput')}
  }
  function adrput(p){
    var r;
    if(p.op===FLD)p=p.left;
    switch(p.op){
    case NAME:acon(p);return;
    case ICON:put('$');acon(p);return;
    case REG:put(rnames[p.rval]);return;
    case OREG:
      r=p.rval;
      if(R2TEST(r)){
        var flags=R2UPK3(r);
        if(flags&1)put('*');
        if(flags&4)put('-');
        if(p.lval!==0||p.name!=='')acon(p);
        if(R2UPK1(r)!==100)put('('+rnames[R2UPK1(r)]+')');
        if(flags&2)put('+');
        put('['+rnames[R2UPK2(r)]+']');
        return;
      }
      if(r===AP){if(p.lval<=0||p.name!=='')werror('bad arg temp');put(String(p.lval));put('(ap)');return}
      if(p.lval!==0||p.name!=='')acon(p);
      put('('+rnames[p.rval]+')');
      return;
    case UMUL:
      if(tshape(p,STARNM)){put('*');adrput(p.left)}
      else{
        var q=p.left;
        if(q.right.lval!==tlen(p))cerror('adrput: bad auto-increment/decrement');
        put((q.op===INCR?'':'-')+'('+rnames[q.left.rval]+')'+(q.op===INCR?'+':''));
        p.op=OREG;p.rval=q.left.rval;p.lval=q.op===INCR?-q.right.lval:0;p.name='';
        tfree(q);
      }
      return;
    default:cerror('illegal address');
    }
  }
  function acon(p){
    if(p.name==='')put(String(p.lval));
    else if(p.lval===0)put(p.name);
    else put(p.name+'+'+p.lval);
  }
  function gencall(p,cookie){
    var p1,temp,temp1,m;
    void cookie;
    temp=p.right?argsize(p.right):0;
    if(p.op===STCALL||p.op===USTCALL){temp1=p.stsize>temp?p.stsize:temp}
    if(temp>maxargs)maxargs=temp;
    if(p.right)genargs(p.right);
    p1=p.left;
    if(p1.op!==ICON){if(p1.op!==REG){if(p1.op!==OREG||R2TEST(p1.rval)){if(p1.op!==NAME)order(p1,INAREG)}}}
    gc_numbytes=temp&0x3ff;
    p.op=UCALL;
    m=match(p,INTAREG|INTBREG);
    if(temp>=1024)put('\taddl2\t$'+(temp&~0x3ff)+',sp\n');
    void temp1;
    return m!==MDONE;
  }
  var ccbranches=['jeql','jneq','jleq','jlss','jgeq','jgtr','jlequ','jlssu','jgequ','jgtru'];
  function cbgen(o,lab,mode){
    void mode;
    if(o===0)put('\tjbr\tL'+lab+'\n');
    else{if(o>UGT)cerror('bad conditional branch: '+opst[o]);put('\t'+ccbranches[o-EQ]+'\tL'+lab+'\n')}
  }
  function nextcook(p,cookie){
    if(cookie===FORREW)return 0;
    if(!(cookie&(INTAREG|INTBREG)))return INTAREG|INTBREG;
    if(!(cookie&INTEMP)&&asgop(p.op))return INTEMP|INAREG|INTAREG|INTBREG|INBREG;
    return FORREW;
  }
  function optim2(p){
    var l,r;
    switch(p.op){
    case AND:
      if((l=p.left).op===ICON&&l.name===''||l.op===COMPL){p.left=p.right;p.right=l}
      /* falls through */
    case AAND:
      r=p.right;
      if(r.op===ICON&&r.name==='')r.lval=~r.lval;
      else if(r.op===COMPL){r.op=FREE;p.right=r.left}
      else{p.right=l=talloc();l.op=COMPL;l.rall=NOPREF;l.type=r.type;l.left=r;l.right=null}
      break;
    case SCONV:
      l=p.left;
      if(FORT?p.type===FLOAT||p.type===DOUBLE||l.type===FLOAT||l.type===DOUBLE:mixtypes(p,l))return;
      if(l.op===PCONV)return;
      if(tlen(p)!==tlen(l))return;
      if(l.op!==FLD)l.type=p.type;
      ncopy(p,l);l.op=FREE;
      break;
    case ASSIGN:
      r=p.right;l=p.left;
      if(r.op===SCONV&&!mixtypes(l,r)&&tlen(l)===tlen(r)){p.right=r.left;r.op=FREE}
      break;
    }
  }
  var opfunc=[[DIV,'udiv'],[MOD,'urem'],[ADIV,'audiv'],[AMOD,'aurem']];
  function hardops(p){
    var q,f,o,old,temp;
    o=p.op;
    if(!(optype(o)===BITYPE&&(ISUNSIGNED(p.left.type)||ISUNSIGNED(p.right.type))))return;
    for(f=0;f<opfunc.length;f++)if(o===opfunc[f][0])break;
    if(f===opfunc.length)return;
    if(asgop(o)){
      old=null;
      switch(p.left.op){
      case FLD:
        q=p.left.left;
        if(q.op===UMUL){temp=talloc();temp.op=OREG;temp.rval=TMPREG;temp.lval=freetemp(1)>>3;temp.type=INCREF(p.type);temp.name='';old=q.left;q.left=temp}
        /* falls through */
      case REG:case NAME:case OREG:
        q=talloc();q.op=o-1;q.rall=NOPREF;q.type=p.type;q.left=tcopy(p.left);q.right=p.right;
        p.op=ASSIGN;p.right=q;p=q;f-=2;
        if(old){temp=q.left.left;q=talloc();q.op=ASSIGN;q.left=temp.left;q.right=old;q.type=old.type;q.name='';temp.left=q}
        break;
      case UMUL:q=p.left;p.left=q.left;q.op=FREE;break;
      default:cerror("hardops: can't compute & LHS");
      }
    }
    q=talloc();q.op=CM;q.rall=NOPREF;q.type=INT;q.left=p.left;q.right=p.right;
    p.op=CALL;p.right=q;
    p.left=q=talloc();q.op=ICON;q.rall=NOPREF;q.type=INCREF(FTN+p.type);q.name=opfunc[f][1];q.lval=0;q.rval=0;
  }
  function strip(p){for(;;){if(p.op===SCONV){var q=p.left;ncopy(p,q);q.op=FREE}else return}}
  function myreader(p){strip(p);canon(p);walkf(p,hardops);walkf(p,optim2)}

  /* ================= the first pass ================= */
  var T=H.T,F1={ftlab1:0,ftlab2:0,retlab:NOLAB,strftn:0,ftnno:0};
  var PROG=0,DATA=1,ADATA=2,STRNG=3,ISTRNG=4,lastloc=DATA;
  var NCVT=1,PUN=2,TYPL=4,TYPR=0o10,TYMATCH=0o40,LVAL=0o100,CVTO=0o200,CVTL=0o400,CVTR=0o1000,PTMATCH=0o2000,OTHER=0o4000,NCVTR=0o10000;
  var MINT=1,MDBI=2,MSTR=4,MPTR=0o10,MPTI=0o20,MENU=0o40,MVOID=0o100000;
  var AUTO=1,EXTERN=2,STATIC=3,REGISTER=4,EXTDEF=5,PARAM=9;
  function locctr(l){
    if(l===lastloc)return l;
    var t=lastloc;lastloc=l;
    switch(l){case PROG:put('\t.text\n');psline();break;case DATA:case ADATA:put('\t.data\n');break;case STRNG:put('\t.data\t1\n');break;case ISTRNG:put('\t.data\t2\n');break}
    return t;
  }
  function getlab(){return H.gl()}
  function deflab(n){put('L'+n+':\n')}
  /* stab.c, cc -g: the symbols and lines for dbx. Types get numbers as they are first seen (the predefined ones first, at the
     first symbol defined); a declaration's stab comes as it is defined; the line stabs come as the scanner crosses into a new line
     while the text is where it writes (scan.c lxtitle, psline), which readTo plays over the tokens' lines (H.toks) up to the
     token the parser reads before it writes each piece of code */
  var G=!!H.g,TT=Object.create(null),tcount=1,firsttime=true,lastlineno=0,fdefflag=0,rd=0,TOKL=H.toks||[],SDID=[];
  function readTo(i){if(!G||i==null)return;for(var k=rd+1;k<=i&&k<TOKL.length;k++){var ch=TOKL[k]!==TOKL[k-1];rd=k;if(ch&&lastloc===PROG)psline()}}
  function psline(){if(!G)return;var n=TOKL[rd]||0;if(n===lastlineno)return;lastlineno=n;if(fdefflag)put('\t.stabd\t0104,0,0'+n.toString(8)+'\n')}
  function stabd(type,v){put('\t.stabd\t0'+type.toString(8)+',0,0'+v.toString(8)+'\n')}
  function sid(x){var i=SDID.indexOf(x);if(i<0){SDID.push(x);i=SDID.length-1}return i}
  function tkey(t){
    switch(t.k){case 'ptr':return '*'+tkey(t.to);case 'arr':return '['+(t.n>0?t.n:0)+']'+tkey(t.to);case 'fn':return '()'+tkey(t.to);
    case 'struct':case 'union':return t.k+'#'+sid(t.sd);case 'enum':return 'enum#'+sid(t.ed);case 'undef':return 'void';
    case 'long':return 'int';case 'ulong':return 'uint';default:return t.k} /* long is int on the VAX (local.c ctype) */
  }
  function enter(k){TT[k]=tcount;return tcount++}
  function inittypes(){
    function mk(name,k,lo,hi){var n=enter(k);put('\t.stabs\t"'+name+':t'+n+'=r'+(k==='char'?n:1)+';'+lo+';'+hi+';",0x80,0,0,0\n')}
    mk('int','int','-2147483648','2147483647');mk('char','char','0','127');mk('long','long','-2147483648','2147483647');mk('short','short','-32768','32767');
    mk('unsigned char','uchar','0','255');mk('unsigned short','ushort','0','65535');mk('unsigned long','ulong','0','-1');mk('unsigned int','uint','0','-1');
    mk('float','float','4','0');mk('double','double','8','0');
    var v=enter('void');put('\t.stabs\t"void:t'+v+'='+v+'",0x80,0,0,0\n');
    var f=enter('farg');put('\t.stabs\t"???:t'+f+'=1",0x80,0,0,0\n');
  }
  function first(){if(firsttime){firsttime=false;inittypes()}}
  function basic(t){return !/^(ptr|arr|fn|struct|union|enum)$/.test(t.k)}
  function gentype(t){
    var o='';if(t.k==='fn')t=t.to;
    while(!basic(t)&&!/^(struct|union|enum)$/.test(t.k)&&TT[tkey(t)]==null){
      o+=enter(tkey(t))+'=';
      o+=t.k==='ptr'?'*':t.k==='fn'?'f':'ar1;0;'+((t.n>0?t.n:0)-1)+';';
      t=t.to;
    }
    var n=TT[tkey(t)];
    return o+(n!=null?n:genstruct(t,enter(tkey(t))));
  }
  function genstruct(t,id){
    if(t.k==='enum')return id+'=e'+(t.ed.mem||[]).map(function(m){return m[0]+':'+m[1]+','}).join('')+';';
    return id+'='+(t.k==='struct'?'s':'u')+t.sd.size+t.sd.mem.map(function(m){
      var w=m.width!=null?m.width:H.tsize(m.t)*SZCHAR;return m.name+':'+gentype(m.t)+','+(m.off*SZCHAR+(m.bit||0))+','+w+';';
    }).join('')+';';
  }
  function bsize(t){while(t.k==='ptr'||t.k==='arr'||t.k==='fn')t=t.to;return t.k==='struct'||t.k==='union'?t.sd.size:t.k==='enum'?4:H.tsize(t)}
  function zlen(t){return t.k==='arr'&&!(t.n>0)} /* a global array with no size yet: no stab (zero_length_array) */
  function stab(name,cls,t,type,val){put('\t.stabs\t"'+name+':'+cls+gentype(t)+'",0x'+type.toString(16)+',0,'+bsize(t)+','+val+'\n')}
  function stabTop(it){ /* a structure, union or enumeration defined (outstruct), a typedef (outstab) */
    if(!G)return;first();
    if(it.sd||it.ed){var x=it.sd||it.ed;if(!x.tag)return;var t=it.sd?{k:it.sd.kind,sd:it.sd}:{k:'enum',ed:it.ed},k=tkey(t),n=TT[k]!=null?TT[k]:enter(k);
      put('\t.stabs\t"'+x.tag+':T'+genstruct(t,n)+'",0x80,0,'+bsize(t)+',-1275\n');return} /* the tag's offset: NOOFFSET, -10201 bits */
    if(it.td)stab(it.td.name,'t',it.td.t,0x80,-1275);
  }
  function branch(n){if(n===F1.retlab&&!F1.strftn)put('\tret\n');else put('\tjbr \tL'+n+'\n')}
  /* the sim's types as pcc's type words; long is int on the VAX (local.c ctype) */
  function tw(t){
    if(!t)return INT;
    switch(t.k){
    case 'char':return CHAR;case 'uchar':return UCHAR;case 'short':return SHORT;case 'ushort':return USHORT;case 'int':case 'long':return INT;
    case 'uint':case 'ulong':return UNSIGNED;case 'float':return FLOAT;case 'double':return DOUBLE;case 'void':case 'undef':return UNDEF;
    case 'enum':return ENUMTY;case 'struct':return STRTY;case 'union':return UNIONTY;
    case 'ptr':return INCREF(tw(t.to));
    case 'arr':{var a=tw(t.to);return ((a&~BTMASK)<<2)|ARY|(a&BTMASK)}
    case 'fn':{var f=tw(t.to);return ((f&~BTMASK)<<2)|FTN|(f&BTMASK)}
    }
    return INT;
  }
  var BASIC={2:'char',3:'short',4:'int',6:'float',7:'double',12:'uchar',13:'ushort',14:'uint',0:'void'};
  function stFor(t){
    if(ISPTR(t))return H.tptr(stFor(DECREF(t)));
    if(ISFTN(t))return H.tfn(stFor(DECREF(t)));
    if(ISARY(t))return H.tarr(stFor(DECREF(t)),1);
    return T[BASIC[t]]||T.int;
  }
  function stOf(p){return p.st&&tw(p.st)===p.type?p.st:stFor(p.type)}
  function stDec(p){var s=stOf(p);return s.to||T.int}
  function tsizeb(st){return H.tsize(st)*SZCHAR}
  function talignb(st){return H.talign(st)*SZCHAR}
  function block(o,l,r,t,st){var p=N(o);p.left=l;p.right=r;p.type=t;p.st=st||null;p.rall=NOPREF;return p}
  function bcon(i){var p=block(ICON,null,null,INT,T.int);p.lval=i|0;p.rval=NONAME;return clocal(p)}
  function offcon(off){var p=bcon(0);p.lval=(off/SZCHAR)|0;return p}
  function psize(p){if(!ISPTR(p.type)){uerror('pointer required');return SZINT}return tsizeb(stDec(p))}
  function bpsize(p){return offcon(psize(p))}
  function econvert(p){
    var ty=BTYPE(p.type);
    if(ty===ENUMTY||ty===MOETY){ty=INT;p.type=(p.type&~BTMASK)|ty;if(p.op===ICON)p.type=INT;p.st=stFor(p.type)}
  }
  function conval(p,o,q){
    var val=q.lval,u=ISUNSIGNED(p.type)||ISUNSIGNED(q.type);
    if(u&&(o===LE||o===LT||o===GE||o===GT))o+=UGE-GE;
    if(p.rval!==NONAME&&q.rval!==NONAME)return 0;
    if(q.rval!==NONAME&&o!==PLUS)return 0;
    if(p.rval!==NONAME&&o!==PLUS&&o!==MINUS)return 0;
    var v=p.lval;
    switch(o){
    case PLUS:p.lval=(v+val)|0;if(p.rval===NONAME){p.rval=q.rval;p.sym=q.sym;p.type=q.type;p.st=q.st}break;
    case MINUS:p.lval=(v-val)|0;break;
    case MUL:p.lval=Math.imul(v,val);break;
    case DIV:if(val===0)uerror('division by 0');else if(u)p.lval=((v>>>0)/(val>>>0))|0;else p.lval=(v/val)|0;break;
    case MOD:if(val===0)uerror('division by 0');else if(u)p.lval=((v>>>0)%(val>>>0))|0;else p.lval=(v%val)|0;break;
    case AND:p.lval=v&val;break;case OR:p.lval=v|val;break;case ER:p.lval=v^val;break;
    case LS:p.lval=v<<val;break;
    case RS:p.lval=u?(v>>>val)|0:v>>val;break;
    case UMINUS:p.lval=(-v)|0;break;case COMPL:p.lval=~v;break;case NOT:p.lval=v?0:1;break;
    case LT:p.lval=v<val?1:0;break;case LE:p.lval=v<=val?1:0;break;case GT:p.lval=v>val?1:0;break;case GE:p.lval=v>=val?1:0;break;
    case ULT:p.lval=((v-val)|0)<0?1:0;break;case ULE:p.lval=((v-val)|0)<=0?1:0;break;case UGE:p.lval=((v-val)|0)>=0?1:0;break;case UGT:p.lval=((v-val)|0)>0?1:0;break;
    case EQ:p.lval=v===val?1:0;break;case NE:p.lval=v!==val?1:0;break;
    default:return 0;
    }
    return 1;
  }
  function moditype(ty){
    switch(ty){
    case FTN:return MPTR;case UNDEF:return MVOID;case ENUMTY:case MOETY:return MENU;case STRTY:case UNIONTY:return MSTR;
    case CHAR:case SHORT:case UCHAR:case USHORT:return MINT|MPTI|MDBI;
    case UNSIGNED:case ULONG:case INT:case LONG:return MINT|MDBI|MPTI;
    case FLOAT:case DOUBLE:return MDBI;
    default:return MPTR|MPTI;
    }
  }
  function opact(p){
    var mt12,mt1=0,mt2=0,o;
    switch(optype(o=p.op)){case BITYPE:mt2=moditype(p.right.type);/* falls through */case UTYPE:mt1=moditype(p.left.type)}
    if(((mt1|mt2)&MVOID)&&o!==COMOP&&!(o===CAST&&(mt1&MVOID))){if(o!==RETURN)uerror('value of void expression used');return NCVT}
    mt1&=~MVOID;mt2&=~MVOID;mt12=mt1&mt2;
    switch(o){
    case NAME:case STRING:case ICON:case FCON:case DCON:case CALL:case UCALL:case UMUL:return OTHER;
    case UMINUS:if(mt1&MDBI)return TYPL;break;
    case COMPL:if(mt1&MINT)return TYPL;break;
    case UAND:return NCVT+OTHER;
    case INIT:case CM:return 0;
    case NOT:case CBRANCH:if(mt1&MSTR)break;return 0;
    case ANDAND:case OROR:if((mt1&MSTR)||(mt2&MSTR))break;return 0;
    case MUL:case DIV:if(mt12&MDBI)return TYMATCH;break;
    case MOD:case AND:case OR:case ER:if(mt12&MINT)return TYMATCH;break;
    case LS:case RS:if(mt12&MINT)return TYMATCH+OTHER;break;
    case EQ:case NE:case LT:case LE:case GT:case GE:
      if((mt1&MENU)||(mt2&MENU))return PTMATCH+PUN+NCVT;
      if(mt12&MDBI)return TYMATCH+CVTO;
      else if(mt12&MPTR)return PTMATCH+PUN;
      else if(mt12&MPTI)return PTMATCH+PUN;
      break;
    case QUEST:case COMOP:if(mt2&MENU)return TYPR+NCVTR;return TYPR;
    case STREF:return NCVTR+OTHER;
    case FORCE:return TYPL;
    case COLON:
      if(mt12&MENU)return NCVT+PUN+PTMATCH;
      else if(mt12&MDBI)return TYMATCH;
      else if(mt12&MPTR)return TYPL+PTMATCH+PUN;
      else if((mt1&MINT)&&(mt2&MPTR))return TYPR+PUN;
      else if((mt1&MPTR)&&(mt2&MINT))return TYPL+PUN;
      else if(mt12&MSTR)return NCVT+TYPL+OTHER;
      break;
    case ASSIGN:case RETURN:
      if(mt12&MSTR)return LVAL+NCVT+TYPL+OTHER;
      /* falls through */
    case CAST:
      if(o===CAST&&mt1===0)return TYPL+TYMATCH;
      if(mt12&MDBI)return TYPL+LVAL+TYMATCH;
      else if((mt1&MENU)||(mt2&MENU))return LVAL+NCVT+TYPL+PTMATCH+PUN;
      else if(mt2===0&&(p.right.op===CALL||p.right.op===UCALL))break;
      else if(mt1&MPTR)return LVAL+PTMATCH+PUN;
      else if(mt12&MPTI)return TYPL+LVAL+TYMATCH+PUN;
      break;
    case ALS:case ARS:if(mt12&MINT)return TYPL+LVAL+OTHER;break;
    case AMUL:case ADIV:if(mt12&MDBI)return LVAL+TYMATCH;break;
    case AMOD:case AAND:case AOR:case AER:if(mt12&MINT)return LVAL+TYMATCH;break;
    case APLUS:case AMINUS:case INCR:case DECR:
      if(mt12&MDBI)return TYMATCH+LVAL;
      else if((mt1&MPTR)&&(mt2&MINT))return TYPL+LVAL+CVTR;
      break;
    case MINUS:
      if(mt12&MPTR)return CVTO+PTMATCH+PUN;
      if(mt2&MPTR)break;
      /* falls through */
    case PLUS:
      if(mt12&MDBI)return TYMATCH;
      else if((mt1&MPTR)&&(mt2&MINT))return TYPL+CVTR;
      else if((mt1&MINT)&&(mt2&MPTR))return TYPR+CVTL;
    }
    uerror('operands of '+opst[o]+' have incompatible types');
    return NCVT;
  }
  function pconvert(p){
    if(ISARY(p.type)){p.st=stDec(p);p.type=DECREF(p.type);return buildtree(UAND,p,null)}
    if(ISFTN(p.type))return buildtree(UAND,p,null);
    return p;
  }
  function convert(p,f){
    var q=f===CVTL?p.left:p.right;
    var r=block(PMCONV,q,bpsize(f===CVTL?p.right:p.left),INT,T.int);
    r=clocal(r);
    if(f===CVTL)p.left=r;else p.right=r;
    return p;
  }
  function oconvert(p){
    switch(p.op){
    case LE:case LT:case GE:case GT:if(ISUNSIGNED(p.left.type)||ISUNSIGNED(p.right.type))p.op+=ULE-LE;
      /* falls through */
    case EQ:case NE:return p;
    case MINUS:return clocal(block(PVCONV,p,bpsize(p.left),INT,T.int));
    }
    cerror('illegal oconvert');
  }
  function ptmatch(p){
    var t,t1,t2,o=p.op,st,st2;
    t=t1=p.left.type;t2=p.right.type;st=stOf(p.left);st2=stOf(p.right);
    switch(o){
    case ASSIGN:case RETURN:case CAST:break;
    case MINUS:if(psize(p.left)!==psize(p.right))uerror('illegal pointer subtraction');break;
    case COLON:if(t1!==t2)uerror('illegal types in :');break;
    default:
      if(!ISPTR(t1)){t=t2;st=st2;break}
      if(!ISPTR(t2))break;
      if(talignb(st2)<talignb(st)){t=t2;st=st2}
      break;
    }
    p.left=makety(p.left,t,st);
    p.right=makety(p.right,t,st);
    if(o!==MINUS&&!logop(o)){p.type=t;p.st=st}
    return clocal(p);
  }
  function tymatch(p){
    var t1,t2,t,tu,o=p.op,u=0;
    t1=p.left.type;t2=p.right.type;
    if((t1===UNDEF||t2===UNDEF)&&o!==CAST)uerror('void type illegal in expression');
    if(ISUNSIGNED(t1)){u=1;t1=t1+(INT-UNSIGNED)}
    if(ISUNSIGNED(t2)){u=1;t2=t2+(INT-UNSIGNED)}
    if((t1===CHAR||t1===SHORT)&&o!==RETURN)t1=INT;
    if(t2===CHAR||t2===SHORT)t2=INT;
    if(t1===DOUBLE||t1===FLOAT||t2===DOUBLE||t2===FLOAT)t=DOUBLE;
    else if(t1===LONG||t2===LONG)t=LONG;
    else t=INT;
    if(o===ASSIGN||o===CAST||o===RETURN){tu=p.left.type;t=t1}
    else tu=u&&UNSIGNABLE(t)?t+(UNSIGNED-INT):t;
    var tst=tu===p.left.type?stOf(p.left):stFor(tu);
    if(t!==t1&&!asgop(o))p.left=makety(p.left,tu,tst);
    if(t!==t2||o===CAST)p.right=makety(p.right,tu,tst);
    if(asgop(o)){p.type=p.left.type;p.st=p.left.st}
    else if(!logop(o)){p.type=tu;p.st=stFor(tu)}
    return p;
  }
  function makety(p,t,st){
    if(p.type===ENUMTY&&p.op===ICON)econvert(p);
    if(t===p.type){if(st)p.st=st;return p}
    if(t&TMASK)return block(PCONV,p,null,t,st||stFor(t));
    if(p.op===ICON){
      if(t===DOUBLE){p.op=DCON;p.dx=rint(p.lval);p.dval=p.lval;p.type=t;p.st=T.double;return clocal(p)}
      if(t===FLOAT){p.op=FCON;p.dx=rround(rint(p.lval),24);p.dval=rnum(p.dx);p.type=t;p.st=T.float;return clocal(p)}
    }else if(p.op===FCON&&t===DOUBLE){p.op=DCON;p.type=t;p.st=T.double;return clocal(p)}
    else if(p.op===DCON&&t===FLOAT){p.op=FCON;p.dx=rround(p.dx,24);p.dval=rnum(p.dx);p.type=t;p.st=T.float;return clocal(p)}
    return clocal(block(SCONV,p,null,t,st||stFor(t)));
  }
  function stref(p){
    var q=p.right.mem,t,st,off,dsc,align=ALINT;
    p.right.op=FREE;p.op=FREE;
    p=pconvert(p.left);
    if(!ISPTR(p.type))p.type=PTR+UNIONTY;
    t=INCREF(q.stype);st=H.tptr(q.st);
    p=makety(p,t,st);
    off=q.offset;dsc=q.width!=null;
    if(dsc)off=Math.floor(off/align)*align;
    if(off!==0)p=clocal(block(PLUS,p,offcon(off),t,st));
    p=buildtree(UMUL,p,null);
    if(dsc){p=block(FLD,p,null,q.stype,q.st);p.rval=(((q.offset%align)<<6)|q.width)}
    return clocal(p);
  }
  function fixargs(p){
    var o=p.op;
    if(o===CM){p.left=fixargs(p.left);p.right=fixargs(p.right);return p}
    if(p.type===STRTY||p.type===UNIONTY){
      p=block(STARG,p,null,p.type,p.st);
      p.left=buildtree(UAND,p.left,null);
      p=clocal(p);
    }else if(o===FCON)p=makety(p,DOUBLE,T.double);
    return p;
  }
  function buildtree(o,l,r){
    var p,q,actions,opty=optype(o),lr,ll,t,st;
    if(opty===UTYPE&&l.op===ICON){
      switch(o){case NOT:case UMINUS:case COMPL:if(conval(l,o,l))return l;break}
    }
    else if(o===UMINUS&&(l.op===FCON||l.op===DCON)){l.dval=-l.dval;l.dx=rneg(l.dx);return l}
    else if(o===QUEST&&l.op===ICON){
      l.op=FREE;r.op=FREE;
      if(l.lval){tfree(r.right);return r.left}
      tfree(r.left);return r.right;
    }
    else if((o===ANDAND||o===OROR)&&(l.op===ICON||r.op===ICON)){if(conval(l,o,r)){r.op=FREE;return l}}
    else if(opty===BITYPE&&l.op===ICON&&r.op===ICON){
      switch(o){
      case ULT:case UGT:case ULE:case UGE:case LT:case GT:case LE:case GE:case EQ:case NE:case ANDAND:case OROR:case CBRANCH:
      case PLUS:case MINUS:case MUL:case DIV:case MOD:case AND:case OR:case ER:case LS:case RS:
        if(conval(l,o,r)){r.op=FREE;return l}
        break;
      }
    }
    else if(opty===BITYPE&&(l.op===FCON||l.op===DCON||l.op===ICON)&&(r.op===FCON||r.op===DCON||r.op===ICON)){
      if(o===PLUS||o===MINUS||o===MUL||o===DIV){
        var a=l.op===ICON?rint(l.lval):l.dx,b=r.op===ICON?rint(r.lval):r.dx;
        switch(o){case PLUS:a=radd(a,b);break;case MINUS:a=radd(a,rneg(b));break;case MUL:a=rmul(a,b);break;case DIV:if(b.n===B0)uerror('division by 0.');else a=rdiv(a,b);break}
        a=rround(a,56);
        l.dx=a;l.dval=rnum(a);l.op=DCON;l.type=DOUBLE;l.st=T.double;r.op=FREE;
        return l;
      }
    }
    p=block(o,l,r,INT,T.int);
    actions=opact(p);
    if(actions&NCVTR)p.left=pconvert(p.left);
    else if(!(actions&NCVT)){
      switch(opty){case BITYPE:p.right=pconvert(p.right);/* falls through */case UTYPE:p.left=pconvert(p.left)}
    }
    if(actions&(TYPL|TYPR)){q=(actions&TYPL)?p.left:p.right;p.type=q.type;p.st=q.st}
    if(actions&CVTL)p=convert(p,CVTL);
    if(actions&CVTR)p=convert(p,CVTR);
    if(actions&TYMATCH)p=tymatch(p);
    if(actions&PTMATCH)p=ptmatch(p);
    if(actions&OTHER){
      l=p.left;r=p.right;
      switch(o){
      case STREF:p=stref(p);break;
      case UMUL:
        if(l.op===UAND){p.op=l.op=FREE;p=l.left}
        if(!ISPTR(l.type))uerror('illegal indirection');
        p.type=DECREF(l.type);p.st=stDec(l);
        break;
      case UAND:
        switch(l.op){
        case UMUL:p.op=l.op=FREE;p=l.left;
          /* falls through */
        case NAME:p.type=INCREF(l.type);p.st=H.tptr(stOf(l));break;
        case COMOP:lr=buildtree(UAND,l.right,null);p.op=l.op=FREE;p=buildtree(COMOP,l.left,lr);break;
        case QUEST:lr=buildtree(UAND,l.right.right,null);ll=buildtree(UAND,l.right.left,null);p.op=l.op=l.right.op=FREE;p=buildtree(QUEST,l.left,buildtree(COLON,ll,lr));break;
        default:uerror('unacceptable operand of &');
        }
        break;
      case LS:case RS:case ALS:case ARS:break;
      case RETURN:case ASSIGN:case CAST:
        r=buildtree(UAND,r,null);t=r.type;st=r.st;
        l=block(STASG,l,r,t,st);
        if(o===RETURN){p.op=FREE;p=l;break}
        p.op=UMUL;p.left=l;p.right=null;
        break;
      case COLON:break;
      case CALL:p.right=r=fixargs(p.right);
        /* falls through */
      case UCALL:
        if(!ISPTR(l.type))uerror('illegal function');
        p.type=DECREF(l.type);
        if(!ISFTN(p.type))uerror('illegal function');
        p.type=DECREF(p.type);p.st=(stOf(l).to||T.int).to||T.int;
        if(p.type===STRTY||p.type===UNIONTY){p.op+=STCALL-CALL;p.type=INCREF(p.type);p.st=H.tptr(p.st);p=buildtree(UMUL,p,null)}
        break;
      }
    }
    if(actions&CVTO)p=oconvert(p);
    p=clocal(p);
    return p;
  }
  function clocal(p){
    var q,r,o,m,ml;
    switch(o=p.op){
    case NAME:
      if(p.rval<0||!p.sym)return p;
      q=p.sym.pc;
      switch(q.sclass){
      case AUTO:case PARAM:
        r=block(REG,null,null,PTR+STRTY,null);r.lval=0;r.rval=q.sclass===AUTO?STKREG:ARGREG;
        var nm=p;nm.mem={stype:q.stype,st:q.st,offset:q.offset};
        p=stref(block(STREF,r,nm,0,null));
        break;
      case STATIC:if(q.slevel===0)break;p.lval=0;p.rval=-q.offset;break;
      case REGISTER:p.op=REG;p.lval=0;p.rval=q.offset;break;
      }
      break;
    case PCONV:
      ml=p.left.type;
      if((ml===CHAR||ml===UCHAR||ml===SHORT||ml===USHORT)&&p.left.op!==ICON)break;
      p.left.type=p.type;p.left.st=p.st;p.op=FREE;
      return p.left;
    case SCONV:
      m=p.type===FLOAT||p.type===DOUBLE;
      ml=p.left.type===FLOAT||p.left.type===DOUBLE;
      o=p.left.op;
      if((o===FCON||o===DCON)&&ml&&!m){
        r=block(ICON,null,null,INT,T.int);r.lval=Number(BigInt.asIntN(32,p.left.dx.n/p.left.dx.d));r.rval=NONAME;
        p.left.op=FREE;p.left=r;
      }else if(ml!==m)break;
      m=p.type;ml=p.left.type;
      if(p.left.op===ICON){
        var val=p.left.lval;
        switch(m){case CHAR:p.left.lval=val<<24>>24;break;case UCHAR:p.left.lval=val&0xff;break;case USHORT:p.left.lval=val&0xffff;break;
          case SHORT:p.left.lval=val<<16>>16;break;case UNSIGNED:p.left.lval=val|0;break;case INT:p.left.lval=val|0;break}
        p.left.type=m;p.left.st=p.st;
      }else if(m!==FLOAT&&m!==DOUBLE)break;
      p.op=FREE;
      return p.left;
    case PVCONV:case PMCONV:
      if(p.right.op!==ICON)cerror('bad conversion');
      p.op=FREE;
      return buildtree(o===PMCONV?MUL:DIV,p.left,p.right);
    case RS:case ARS:
      if(ISUNSIGNED(p.left.type))break;
      if(p.right.op!==UMINUS)p.right=buildtree(UMINUS,p.right,null);
      else{r=p.right;p.right=p.right.left;r.op=FREE}
      if(p.op===RS)p.op=LS;else p.op=ALS;
      break;
    case FLD:
      if(p.left.op===UMUL&&(r=p.left.left).op===PCONV)
        if(r.left.op===PLUS||r.left.op===MINUS)
          if(ISPTR(r.type)){if(ISUNSIGNED(p.left.type))p.left.type=UCHAR;else p.left.type=CHAR}
      break;
    }
    return p;
  }
  var revrel=[EQ,NE,GE,GT,LE,LT,UGE,UGT,ULE,ULT];
  function nncon(p){return p.op===ICON&&p.rval===NONAME}
  function ispow2(c){if(c<=0||(c&(c-1)))return -1;var i=0;for(;c>1;++i)c>>=1;return i}
  function optim(p){
    var o,ty,sp,i,t;
    if((t=BTYPE(p.type))===ENUMTY||t===MOETY)econvert(p);
    ty=optype(o=p.op);
    if(ty===LTYPE)return p;
    if(ty===BITYPE)p.right=optim(p.right);
    p.left=optim(p.left);
    function zapright(){p.right.op=FREE;p.left=makety(p.left,p.type,p.st);p.op=FREE;return clocal(p.left)}
    function zeroop(){
      if(asgop(o))p.op=ASSIGN;
      else if(optype(p.left.op)===LTYPE){p.op=FREE;p.left.op=FREE;p=p.right}
      else p.op=COMOP;
    }
    switch(o){
    case SCONV:case PCONV:return clocal(p);
    case UAND:
      if(p.left.op!==NAME)return p;
      p.left.op=ICON;
      p.left.type=p.type;p.left.st=p.st;p.op=FREE;return p.left;
    case UMUL:
      if(p.left.op!==ICON)break;
      p.left.op=NAME;
      p.left.type=p.type;p.left.st=p.st;p.op=FREE;return p.left;
    case MINUS:
      if(!nncon(p.right))break;
      p.right.lval=(-p.right.lval)|0;
      o=p.op=PLUS;
      /* falls through */
    case MUL:case PLUS:case AND:case OR:case ER:
      if(nncon(p.left)||(p.left.op===ICON&&p.right.op!==ICON)){sp=p.left;p.left=p.right;p.right=sp}
      if(p.right.op===o){
        var t1=p.left;sp=p.right;var t2=sp.left,t3=sp.right;
        p.left=sp;sp.left=t1;sp.right=t2;p.right=t3;
      }
      if(o===PLUS&&p.left.op===MINUS&&p.right.op===ICON&&p.left.right.op===ICON&&conval(p.right,MINUS,p.left.right)){
        p.left.right.op=FREE;p.left.op=FREE;p.left=p.left.left;
      }
      if(p.right.op===ICON&&p.left.op===o&&p.left.right.op===ICON&&conval(p.right,o,p.left.right)){
        p.left.right.op=FREE;p.left.op=FREE;p.left=p.left.left;
      }else if(p.left.op===ICON&&p.right.op===ICON&&conval(p.left,o,p.right))return zapright();
      /* falls through */
    case AMUL:
      if((o===MUL||o===AMUL)&&nncon(p.right)&&(i=ispow2(p.right.lval))>=0){
        if(i===0)return zapright();
        p.op=asgop(o)?ALS:LS;o=p.op;
        p.right.type=INT;p.right.st=T.int;p.right.lval=i;
      }
      if(o===PLUS&&nncon(p.right)&&p.right.lval<0){p.right.lval=(-p.right.lval)|0;o=p.op=MINUS}
      /* falls through */
    case AAND:case APLUS:case AMINUS:case RS:case LS:
      if(nncon(p.right)&&p.right.lval===0){
        if(o===MUL||o===AMUL||o===AND||o===AAND){zeroop()}
        else if(o===PLUS||o===MINUS||o===APLUS||o===AMINUS||o===OR||o===ER||o===LS||o===RS)return zapright();
      }
      if(o!==LS&&o!==RS)break;
      /* falls through */
    case ARS:case ALS:
      if(!ISUNSIGNED(p.left.type))break;
      if(p.right.op===ICON&&p.right.lval<0){
        p.right.lval=-p.right.lval;
        switch(o){case LS:p.op=RS;break;case ALS:p.op=ARS;break;case RS:p.op=LS;break;case ARS:p.op=ALS;break}
      }
      break;
    case ADIV:case DIV:
      if(nncon(p.right)){
        if(p.right.lval===0)uerror('division by zero');
        else if(p.right.lval===1)return zapright();
        else if((i=ispow2(p.right.lval))>=0&&(ISUNSIGNED(p.left.type)||ISUNSIGNED(p.right.type))){
          p.op=asgop(o)?ARS:RS;p.right.type=INT;p.right.st=T.int;p.right.lval=i;
        }
      }
      break;
    case AMOD:case MOD:
      if(nncon(p.right)){
        if(p.right.lval===0)uerror('modulus of zero');
        else if(p.right.lval===1){p.right.lval=0;zeroop()}
        else if((i=ispow2(p.right.lval))>=0&&(ISUNSIGNED(p.left.type)||ISUNSIGNED(p.right.type))){p.op=asgop(o)?AAND:AND;p.right.lval--}
      }
      break;
    case EQ:case NE:case LT:case LE:case GT:case GE:case ULT:case ULE:case UGT:case UGE:
      if(p.left.op!==ICON)break;
      sp=p.left;p.left=p.right;p.right=sp;
      p.op=revrel[p.op-EQ];
      break;
    }
    return p;
  }
  /* floating values as the VAX keeps them, exactly: fractions of big integers, rounded as the VAX rounds (to the nearest, a half
     away from zero) to the 56 bits of a D_floating or the 24 of an F_floating */
  var B0=BigInt(0),B1=BigInt(1),B2=BigInt(2),B10=BigInt(10);
  function R(n,d){return {n:n,d:d===undefined?B1:d}}
  function rint(v){return R(BigInt(v|0))}
  function rneg(a){return R(-a.n,a.d)}
  function radd(a,b){return R(a.n*b.d+b.n*a.d,a.d*b.d)}
  function rmul(a,b){return R(a.n*b.n,a.d*b.d)}
  function rdiv(a,b){var n=a.n*b.d,d=a.d*b.n;if(d<B0){n=-n;d=-d}return R(n,d)}
  function blen(x){return x===B0?0:x.toString(2).length}
  function rround(a,bits){
    if(a.n===B0)return R(B0);
    var neg=a.n<B0,n=neg?-a.n:a.n,d=a.d,e=blen(n)-blen(d)-bits,q,r,sn,sd;
    function sc(e){if(e>=0){sn=n;sd=d<<BigInt(e)}else{sn=n<<BigInt(-e);sd=d}}
    for(;;){sc(e);q=sn/sd;var bl=blen(q);if(bl>bits){e++;continue}if(bl<bits){e--;continue}break}
    r=sn-q*sd;if(r*B2>=sd)q+=B1;
    if(blen(q)>bits){q>>=B1;e++}
    var res=e>=0?R(q<<BigInt(e)):R(q,B1<<BigInt(-e));
    return neg?rneg(res):res;
  }
  function rsame(a,b){return a.n*b.d===b.n*a.d}
  function rnum(a){var n=a.n,d=a.d,sh=Math.max(blen(n<B0?-n:n),blen(d))-1000;if(sh>0){n>>=BigInt(sh);d>>=BigInt(sh)}return Number(n)/Number(d)}
  function rtxt(t){ /* a constant's digits, exactly */
    var m=/^(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d*))?$/.exec(t||'');if(!m)return null;
    var ip=m[1]||'',fp=m[2]||'',ex=parseInt(m[3]||'0',10)||0,n=BigInt((ip+fp)||'0');ex-=fp.length;
    return ex>=0?R(n*B10**BigInt(ex)):R(n,B10**BigInt(-ex));
  }
  function rfromnum(x){
    if(!x||!isFinite(x))return R(B0);
    var neg=x<0;x=Math.abs(x);var e=0;while(x!==Math.floor(x)&&e<1100){x*=2;e++}
    var r=R(BigInt(x),B1<<BigInt(e));return neg?rneg(r):r;
  }
  /* the VAX's printf %.20e (libc/vax/stdio/doprnt.c fltcvt): seventeen digits, the last rounded, and zeros after */
  function fmte(a){
    if(!a||a.n===B0)return '0.00000000000000000000e+00';
    var neg=a.n<B0,n=neg?-a.n:a.n,d=a.d,e=Math.floor((blen(n)-blen(d))*0.30103)-2,P10=function(k){return B10**BigInt(k)};
    function gt(e){return e>=0?P10(e)*d>n:d>n*P10(-e)}
    while(gt(e))e--;
    while(!gt(e))e++;
    var k=17-e,num=k>=0?n*P10(k):n,den=k>=0?d:d*P10(-k),q=num/den,r=num-q*den;
    if(r*B2>=den)q+=B1;
    var s=q.toString();if(s.length>17){s=s.slice(0,17);e++}
    var ex=e-1;
    return (neg?'-':'')+s.charAt(0)+'.'+s.slice(1)+'0000e'+(ex<0?'-':'+')+(Math.abs(ex)<10?'0':'')+Math.abs(ex);
  }
  function prtdcon(p){
    var o=p.op,i;
    if(o===DCON||o===FCON){
      locctr(DATA);
      put('\t.align\t2\n');
      deflab(i=getlab());
      if(o===FCON)put('\t.float\t0f'+fmte(p.dx)+'\n');
      else put('\t.double\t0d'+fmte(p.dx)+'\n');
      p.lval=0;p.rval=-i;p.type=o===DCON?DOUBLE:FLOAT;p.st=o===DCON?T.double:T.float;p.op=NAME;p.sym=null;
    }
  }
  function structSt(n){var s=stOf(n);while(s&&(s.k==='ptr'||s.k==='arr'||s.k==='fn'))s=s.to;return s||T.int}
  function p2tree(p){
    var ty=optype(p.op);
    switch(p.op){
    case NAME:case ICON:
      if(p.rval===NONAME)p.name='';
      else if(p.rval>=0)p.name=p.sym?'_'+p.sym.name:'';
      else p.name='L'+(-p.rval);
      break;
    case STARG:case STASG:case STCALL:case USTCALL:
      p.stsize=Math.floor((tsizeb(structSt(p.left))+SZCHAR-1)/SZCHAR);
      p.stalign=Math.floor(talignb(structSt(p.left))/SZCHAR);
      break;
    case REG:rbusy(p.rval,p.type);
      /* falls through */
    default:p.name='';
    }
    p.rall=NOPREF;
    if(ty!==LTYPE)p2tree(p.left);
    if(ty===BITYPE)p2tree(p.right);
  }
  var reached=1;
  function ecomp(p){
    if(!reached)reached=1;
    p=optim(p);
    walkf(p,prtdcon);
    locctr(PROG);
    p2tree(p);
    p2compile(p);
    tfree(p);
  }
  /* code.c bycode, with ASSTRINGS: a string as .ascii lines */
  var lastoctal=0;
  function bycode(t,i){
    i&=0o77;
    if(t<0){if(i!==0)put('"\n');return}
    if(i===0)put('\t.ascii\t"');
    if(t===92||t===34){lastoctal=0;put('\\'+String.fromCharCode(t))}
    else if(t===58||t<0o40||t>=0o177){lastoctal++;put('\\'+t.toString(8))}
    else if(lastoctal&&t>=48&&t<=57){lastoctal=0;put('"\n\t.ascii\t"'+String.fromCharCode(t))}
    else{lastoctal=0;put(String.fromCharCode(t))}
    if(i===0o77)put('"\n');
  }
  /* pftn.c getstr for a string in a function: its label, and its bytes in .data 1 */
  var strLab={};
  function getstr(k){
    var temp=locctr(STRNG),l;
    deflab(l=getlab());
    var b=H.strs[k],i;
    for(i=0;i<b.length;i++)bycode(b[i]&255,i);
    bycode(-1,i);
    locctr(temp);
    strLab[k]=l;
  }
  function lex(e){
    if(!e||!e.lexev)return;
    e.lexev.forEach(function(x){if(x.k==='str')getstr(x.i);else if(x.k==='fn'){if(!x.s.pcLab)x.s.pcLab=getlab()}});
  }
  /* the source forms the parse leaves, built into trees as cgram.y's actions build them */
  var BOP={'+':PLUS,'-':MINUS,'*':MUL,'/':DIV,'%':MOD,'&':AND,'|':OR,'^':ER,'<<':LS,'>>':RS,'==':EQ,'!=':NE,'<':LT,'<=':LE,'>':GT,
    '>=':GE,'&&':ANDAND,'||':OROR,'=':ASSIGN,'+=':APLUS,'-=':AMINUS,'*=':AMUL,'/=':ADIV,'%=':AMOD,'&=':AAND,'|=':AOR,'^=':AER,
    '<<=':ALS,'>>=':ARS,',':COMOP,'?':QUEST,':':COLON,'INCR':INCR,'DECR':DECR,'U-':UMINUS,'!':NOT,'~':COMPL,'U*':UMUL,'U&':UAND};
  function mkname(s){
    var p=block(NAME,null,null,INT,T.int);
    var q=symInfo(s);
    p.type=q.stype;p.st=q.st;p.lval=0;p.rval=1;p.sym=s;
    return clocal(p);
  }
  function build(s){
    if(!s)cerror('no source form');
    var p,l,r;
    switch(s.o){
    case 'NAME':return mkname(s.sym);
    case 'ICON':p=block(ICON,null,null,INT,T.int);p.lval=s.v|0;p.rval=NONAME;if(s.enumT){p.type=ENUMTY;p.st=s.enumT}return clocal(p);
    case 'FCON':{
      var x=rround(rtxt(s.txt)||rfromnum(s.v),56); /* scan.c and local.c isitfloat: FCON when a float holds it exactly */
      if(rsame(rround(x,24),x)){p=block(FCON,null,null,FLOAT,T.float)}
      else{p=block(DCON,null,null,DOUBLE,T.double)}
      p.dx=x;p.dval=rnum(x);
      return p;
    }
    case 'STRING':{
      var n=H.strs[s.str].length;
      p=block(NAME,null,null,ARY|CHAR,H.tarr(T.char,n));p.lval=0;p.rval=-(strLab[s.str]||0);
      return p;
    }
    case 'CAST':{
      var tn=block(NAME,null,null,tw(s.ty),s.ty);tn.rval=-1;
      p=buildtree(CAST,tn,build(s.l));
      p.left.op=FREE;p.op=FREE;
      return p.right;
    }
    case 'CALL':{
      var f=build(s.l);
      if(!s.args.length)return buildtree(UCALL,f,null);
      var a=build(s.args[0]);
      for(var i=1;i<s.args.length;i++)a=buildtree(CM,a,build(s.args[i]));
      return buildtree(CALL,f,a);
    }
    case 'STREF':{
      l=build(s.l);
      if(s.dot)l=buildtree(UAND,l,null);
      r=block(NAME,null,null,tw(s.m.t),s.m.t);
      r.mem={stype:tw(s.m.t),st:s.m.t,offset:s.m.off*SZCHAR+(s.m.width!=null?(s.m.bit||0):0),width:s.m.width!=null?s.m.width:null};
      return buildtree(STREF,l,r);
    }
    case 'INCR':case 'DECR':return buildtree(BOP[s.o],build(s.l),bcon(1));
    }
    var o=BOP[s.o];
    if(o===undefined)cerror('source form '+s.o);
    if(optype(o)===UTYPE)return buildtree(o,build(s.l),null);
    l=build(s.l);r=build(s.r);
    return buildtree(o,l,r);
  }
  /* the storage of a name: pftn.c defid and oalloc, local.c cisreg */
  function symInfo(s){
    if(s.pc)return s.pc;
    var t=s.t,q={sclass:EXTERN,offset:0,slevel:0,stype:tw(t),st:t};
    if(s.cls==='moe')q.sclass=0;
    else if(s.lev>0&&s.cls==='static'){q.sclass=STATIC;q.slevel=s.lev}
    else if(s.lev===0&&s.cls==='static'){q.sclass=STATIC}
    s.pc=q;
    return q;
  }
  function cisreg(t){return t===INT||t===UNSIGNED||t===LONG||t===ULONG||ISPTR(t)}
  var autooff=0,regvar=MAXRVAR,reg_use=11,argoff=0,brklab=NOLAB,contlab=NOLAB,flostat=0,swtab=[],swx=0;
  var FBRK=2,FCONT=4,FDEF=8,FLOOP=1,bcstack=[];
  function oalloc(q,poff,isAuto){
    var al=talignb(q.st),off=poff.v,noff=off,tsz=tsizeb(q.st);
    if(isAuto){noff=off+tsz;if(noff%al)noff=(Math.floor(noff/al)+1)*al;off=-noff}
    else if(q.sclass===PARAM&&tsz<SZINT){if(noff%ALINT)noff=(Math.floor(noff/ALINT)+1)*ALINT;off=noff;noff+=SZINT}
    else{if(noff%al)noff=(Math.floor(noff/al)+1)*al;off=noff;noff+=tsz}
    poff.v=noff;
    return off;
  }
  function bccode(){
    if(autooff%SZINT)autooff=(Math.floor(autooff/SZINT)+1)*SZINT;
    p2bbeg(autooff,regvar,F1.ftnno);
    reg_use=reg_use>regvar?regvar:reg_use;
  }
  function savebc(){bcstack.push([brklab,contlab,flostat,swx]);flostat=0}
  function resetbc(mask){var b=bcstack.pop();swx=b[3];flostat=b[2]|(flostat&mask);contlab=b[1];brklab=b[0]}
  /* code.c genswitch, makeheap, walkheap */
  function genswitch(sw,n){
    var i,j,range,dlab,swlab;
    range=sw[n].sval-sw[1].sval;
    if(range>0&&range<=3*n&&n>=4){
      swlab=getlab();
      dlab=sw[0].slab>=0?sw[0].slab:getlab();
      put('\tcasel\tr0,$'+sw[1].sval+',$'+range+'\n');
      put('L'+swlab+':\n');
      for(i=1,j=sw[1].sval;i<=n;j++){var lb;if(j===sw[i].sval){lb=sw[i].slab;i++}else lb=dlab;put('\t.word\tL'+lb+'-L'+swlab+'\n')}
      if(sw[0].slab>=0)branch(dlab);else put('L'+dlab+':\n');
      return;
    }
    if(n>8){
      var heapsw=[];
      heapsw[0]={slab:dlab=sw[0].slab>=0?sw[0].slab:getlab()};
      (function makeheap(base,m,k){var q=select(m);heapsw[k]=sw[base+q];if(q>1)makeheap(base,q-1,2*k);if(q<m)makeheap(base+q,m-q,2*k+1)})(0,n,1);
      (function walkheap(start,limit){
        var label;
        if(start>limit)return;
        put('\tcmpl\tr0,$'+heapsw[start].sval+'\n');
        put('\tjeql\tL'+heapsw[start].slab+'\n');
        if(2*start>limit){put('\tjbr \tL'+heapsw[0].slab+'\n');return}
        if(2*start+1<=limit){label=getlab();put('\tjgtr\tL'+label+'\n')}
        else put('\tjgtr\tL'+heapsw[0].slab+'\n');
        walkheap(2*start,limit);
        if(2*start+1<=limit){put('L'+label+':\n');walkheap(2*start+1,limit)}
      })(1,n);
      if(sw[0].slab>=0)branch(dlab);else put('L'+dlab+':\n');
      return;
    }
    for(i=1;i<=n;++i){put('\tcmpl\tr0,$'+sw[i].sval+'\n');put('\tjeql\tL'+sw[i].slab+'\n')}
    if(sw[0].slab>=0)branch(sw[0].slab);
  }
  function select(m){var l,i,k;for(i=1;;i*=2)if(i-1>m)break;l=((k=i/2-1)+1)/2;return l+(m-k<l?m-k:l)}
  function swend(){
    var beg=swx+1,list=swtab.slice(beg);
    list.sort(function(a,b){return a.sval-b.sval});
    var sw=[swtab[swx]].concat(list);
    genswitch(sw,list.length);
    swtab.length=swx;
  }
  /* cgram.y's statements */
  var labs=Object.create(null);
  function ulabel(name){if(!labs[name])labs[name]={lab:getlab(),def:false};return labs[name]}
  function stmt(s,lev){
    if(!s)return;
    var L,L2,q,top,e;
    switch(s.s){
    case 'nop':readTo(s.t1);return;
    case 'expr':if(s.isInit)return;readTo(s.t1);lex(s.e);ecomp(build(s.e.src));return;
    case 'block':compound(s,(lev||2)+1);return;
    case 'if':
      readTo(s.rp);
      lex(s.c);
      q=build(s.c.src);
      ecomp(buildtree(CBRANCH,q,bcon(L=getlab())));
      reached=1;
      stmt(s.a,lev);
      readTo(s.el); /* the else, or the token after: the parser looks for an else */
      if(s.b){
        if(reached)branch(L2=getlab());else L2=NOLAB;
        deflab(L);reached=1;
        stmt(s.b,lev);
        if(L2!==NOLAB){deflab(L2);reached=1}
      }else{deflab(L);reached=1}
      return;
    case 'while':
      readTo(s.rp);
      lex(s.c);
      q=build(s.c.src);
      savebc();
      if(q.op===ICON&&q.lval!==0)flostat=FLOOP;
      deflab(contlab=getlab());
      reached=1;
      brklab=getlab();
      if(flostat===FLOOP)tfree(q);else ecomp(buildtree(CBRANCH,q,bcon(brklab)));
      stmt(s.body,lev);
      branch(contlab);deflab(brklab);
      reached=(flostat&FBRK)||!(flostat&FLOOP)?1:0;
      resetbc(0);
      return;
    case 'do':
      readTo(s.dn);
      savebc();
      brklab=getlab();contlab=getlab();deflab(top=getlab());reached=1;
      stmt(s.body,lev);
      readTo(s.t1);
      lex(s.c);
      q=build(s.c.src);
      deflab(contlab);
      if(flostat&FCONT)reached=1;
      ecomp(buildtree(CBRANCH,buildtree(NOT,q,null),bcon(top)));
      deflab(brklab);reached=1;
      resetbc(0);
      return;
    case 'for':
      readTo(s.sm);
      lex(s.i);lex(s.c);
      if(s.i)ecomp(build(s.i.src));
      savebc();
      contlab=getlab();brklab=getlab();deflab(top=getlab());reached=1;
      if(s.c)ecomp(buildtree(CBRANCH,build(s.c.src),bcon(brklab)));else flostat|=FLOOP;
      readTo(s.rp);
      lex(s.n);
      e=s.n?build(s.n.src):null;
      stmt(s.body,lev);
      deflab(contlab);
      if(flostat&FCONT)reached=1;
      if(e)ecomp(e);
      branch(top);deflab(brklab);
      reached=(flostat&FBRK)||!(flostat&FLOOP)?1:0;
      resetbc(0);
      return;
    case 'switch':{
      readTo(s.rp);
      lex(s.e);
      q=build(s.e.src);
      savebc();
      brklab=getlab();
      switch(q.type){case CHAR:case UCHAR:case SHORT:case USHORT:case INT:case UNSIGNED:case MOETY:case ENUMTY:break;default:q=makety(q,INT,T.int)}
      ecomp(buildtree(FORCE,q,null));
      branch(L=getlab());
      swx=swtab.length;swtab.push({sval:0,slab:-1});
      reached=0;
      stmt(s.body,lev);
      if(reached)branch(brklab);
      deflab(L);
      swend();
      deflab(brklab);
      if((flostat&FBRK)||!(flostat&FDEF))reached=1;
      resetbc(FCONT);
      return;
    }
    case 'case':{readTo(s.col);var c={sval:s.v|0,slab:getlab()};deflab(c.slab);swtab.push(c);reached=1;stmt(s.st,lev);return}
    case 'default':readTo(s.col);deflab(swtab[swx].slab=getlab());reached=1;flostat|=FDEF;stmt(s.st,lev);return;
    case 'break':readTo(s.t1);if(brklab!==NOLAB&&reached)branch(brklab);flostat|=FBRK;reached=0;return;
    case 'cont':readTo(s.t1);if(contlab!==NOLAB)branch(contlab);flostat|=FCONT;reached=0;return;
    case 'ret':
      readTo(s.t1);
      if(s.rsrc){
        lex(s.rlex);
        var rt=F1.fn.sym.t.to,tn=block(NAME,null,null,tw(rt),rt);tn.rval=-1;
        var rr=buildtree(RETURN,tn,build(s.rsrc));
        rr.left.op=FREE;rr.op=FREE;
        ecomp(buildtree(FORCE,rr.right,null));
      }
      branch(F1.retlab);reached=0;
      return;
    case 'goto':{readTo(s.t1);var ug=labs[s.lab];if(G)put('/* no info for '+s.lab+' ('+(ug&&ug.def?6:7)+') */\n');branch(ulabel(s.lab).lab);reached=0;return} /* outstab on the label: LABEL 6, ULABEL 7 */
    case 'label':{readTo(s.col);var seen=!!labs[s.lab],ul=ulabel(s.lab);locctr(PROG);if(G&&seen)put('/* no info for '+s.lab+' (7) */\n');deflab(ul.lab);if(G&&!seen)put('/* no info for '+s.lab+' (6) */\n');ul.def=true;reached=1;stmt(s.st,lev);return}
    }
  }
  function compound(b,lev){
    var sv=[regvar,autooff],ends=(b.decls&&b.decls.ends)||[],ge=0,nd=(b.decls||[]).length;
    lev=lev||2;readTo(b.lb);readTo(b.lb+1); /* the { and the token after it, which says whether declarations come */
    (b.decls||[]).forEach(function(d,di){
      decl(d);
      if(G&&ends[ge]&&di+1>=ends[ge][0]){readTo(ends[ge][1]+1);ge++} /* each declaration's ; and the token after it */
    });
    function decl(d){
      if(d.init){bccode();lex(d.init.e);ecomp(build(d.init.e.src));return}
      var s=d.sym,q;
      if(s.cls==='typedef'||s.cls==='moe')return;
      if(d.ext||s.cls==='extern'||s.cls==='extdef'||s.cls==='fn'||H.isFn(s.t)){if(d.isNew&&!s.pcLab)s.pcLab=getlab();if(G&&d.isNew&&!H.isFn(s.t)&&!zlen(s.t))stab(s.name,'G',s.t,0x20,0);return}
      q={sclass:AUTO,offset:0,slevel:s.lev,stype:tw(s.t),st:s.t};
      s.pc=q;
      if(s.cls==='static'){
        q.sclass=STATIC;q.offset=getlab();
        var vst=G?function(){stab(s.name,'V',s.t,s.init?0x26:0x28,'L'+q.offset)}:null;
        if(vst&&!(s.t.late&&s.init)){if(!zlen(s.t))vst();vst=null}
        if(!s.init){var sz=Math.max(H.tsize(s.t),1);if(sz%4)sz+=4-sz%4;put('\t.lcomm\tL'+q.offset+','+sz+'\n')}
        else{locctr(H.isArr(s.t)?ADATA:DATA);defalign(H.talign(s.t));deflab(q.offset);pinit(s.t,s.init,s.lev);if(vst)vst()}
        return;
      }
      if(s.cls==='register'&&regvar>=MINRVAR&&cisreg(q.stype)){q.sclass=REGISTER;q.offset=regvar--;if(G)stab(s.name,'r',s.t,0x40,q.offset);return}
      var po={v:autooff};q.offset=oalloc(q,po,true);autooff=po.v;
      if(G)stab(s.name,'',s.t,0x80,Math.trunc(q.offset/SZCHAR));
    }
    var hasD=G&&(b.decls&&b.decls.ends&&b.decls.ends.length);
    if(hasD)stabd(0o300,lev); /* LBRAC, after the declarations */
    bccode();locctr(PROG);
    b.list.forEach(function(st){stmt(st,lev)});
    readTo(b.rb);
    if(hasD)stabd(0o340,lev); /* RBRAC */
    regvar=sv[0];autooff=sv[1];
  }
  var toreg={2:'cvtbl',3:'cvtwl',4:'movl',5:'movl',6:'movf',7:'movd',12:'movzbl',13:'movzwl',14:'movl',15:'movl'};
  /* a function: dclargs, bfcode, the body, efcode and ftnend */
  function fn(F,isNew){
    var i,s,q;
    reached=1;regvar=MAXRVAR;reg_use=11;autooff=AUTOINIT;brklab=contlab=NOLAB;flostat=0;swtab=[];swx=0;bcstack=[];labs=Object.create(null);
    F1.fn=F;
    if(isNew)getlab();
    (F.regDecl||[]).forEach(function(p){
      var t=tw(p.t);if(t===FLOAT)t=DOUBLE;
      if(regvar>=MINRVAR&&cisreg(t)){p.pc={sclass:REGISTER,offset:regvar--,slevel:1,stype:t,st:p.t}}
    });
    argoff=ARGINIT;
    F.params.forEach(function(p){
      var t=tw(p.t),st=p.t;if(t===FLOAT){t=DOUBLE;st=T.double}
      if(p.pc&&p.pc.sclass===REGISTER){p.pc.argoff=oalloc({sclass:PARAM,st:st},{v:argoff},false);var po={v:argoff};oalloc({sclass:PARAM,st:st},po,false);argoff=po.v;return}
      q={sclass:PARAM,offset:0,slevel:1,stype:t,st:st};
      var po2={v:argoff};q.offset=oalloc(q,po2,false);argoff=po2.v;p.pc=q;
    });
    autooff=AUTOINIT;
    if(G){ /* pfstab, then fixarg for each parameter, as dclargs takes them */
      first();readTo(F.body.lb);
      stab(F.sym.name,F.sym.cls==='static'?'f':'F',F.sym.t,0x24,'_'+F.sym.name);
      (F.regDecl||[]).forEach(function(p){if(p.pc&&p.pc.sclass===REGISTER)stab(p.name,'r',p.t,0x40,p.pc.offset)}); /* a register parameter, as its declaration defines it */
      var ao=ARGINIT;F.params.forEach(function(p){var at=p.pc&&p.pc.sclass===REGISTER?p.pc.argoff:p.pc?p.pc.offset:ao;stab(p.name,'p',p.pc&&p.pc.st||p.t,0xa0,Math.trunc(at/SZCHAR))});
    }
    locctr(PROG);
    F1.ftnno=getlab();
    /* bfcode */
    put('\t.align\t1\n');
    if(F.sym.cls!=='static')put('\t.globl\t_'+F.sym.name+'\n');
    put('_'+F.sym.name+':\n');
    var rt=tw(F.sym.t.to);
    F1.strftn=rt===STRTY||rt===UNIONTY?1:0;
    F1.retlab=getlab();
    put('\t.word\tL'+F1.ftnno+'\n');
    F1.ftlab1=getlab();F1.ftlab2=getlab();
    put('\tjbr \tL'+F1.ftlab1+'\n');
    put('L'+F1.ftlab2+':\n');
    if(H.prof){ /* proflg (cc -p): the call counter, a word of data for mcount */
      i=getlab();
      put('\tmovab\tL'+i+',r0\n');put('\tjsb \tmcount\n');put('\t.data\n');put('\t.align\t2\n');put('L'+i+':\t.long\t0\n');put('\t.text\n');
    }
    F.params.forEach(function(p){if(p.pc&&p.pc.sclass===REGISTER)put('\t'+(toreg[p.pc.stype]||'movl')+'\t'+(p.pc.argoff/SZCHAR)+'(ap),r'+p.pc.offset+'\n')});
    if(G){stabd(0o104,TOKL[rd]||0);fdefflag=1} /* bfcode: the line of the {, as it is */
    compound(F.body,2);
    fdefflag=0;
    /* efcode */
    if(F1.strftn){
      var st=F.sym.t.to;
      deflab(F1.retlab);
      i=getlab();
      var sz=H.tsize(st);if(sz%4)sz+=4-sz%4;
      put('\t.lcomm\tL'+i+','+sz+'\n');
      put('\tmovab\tL'+i+',r1\n');
      reached=1;
      var l=block(REG,null,null,PTR|tw(st),H.tptr(st));l.rval=1;l.lval=0;
      var r=block(REG,null,null,PTR|tw(st),H.tptr(st));r.rval=0;r.lval=0;
      l=buildtree(UMUL,l,null);r=buildtree(UMUL,r,null);l=buildtree(ASSIGN,l,r);
      l.op=FREE;
      ecomp(l.left);
      put('\tmovab\tL'+i+',r0\n');
      F1.strftn=0;
    }
    branch(F1.retlab);
    var ent=[0,0,0,0,0,0xfc0,0xf80,0xf00,0xe00,0xc00,0x800,0];
    put('\t.set\tL'+F1.ftnno+',0x'+ent[reg_use].toString(16)+'\n');
    reg_use=11;
    p2bend();
    locctr(DATA);
    void s;
  }
  /* pftn.c beginit, doinit, endinit and local.c incode, fincode, cinit: initialized data, packed as pcc packs it: what is
     narrower than an int goes into words written as .long 0x..., gaps as zero bits or .space, each word filled out */
  function pinit(t,v,blev){
    var inoff=0,inwd=0,word=0,ilocctr=lastloc;
    function wout(){put('\t.long\t0x'+(word>>>0).toString(16)+'\n');word=inwd=0}
    function vfdzero(n){if(n<=0)return;inwd+=n;inoff+=n;if(inoff%SZINT===0)wout()}
    function zecode(n){if(n<=0)return;put('\t.space\t'+(4*n)+'\n');inoff+=n*SZINT}
    function inforce(n){
      if(inoff===n)return;
      var wb=Math.ceil(inoff/SZINT)*SZINT;
      if(wb>=n){vfdzero(n-inoff);return}
      vfdzero(wb-inoff);zecode(Math.floor((n-inoff)/SZINT));vfdzero(n-inoff);
    }
    function vfdalign(n){inforce(Math.ceil(inoff/n)*n)}
    function incode(val,sz){word|=((val<<(32-sz))>>>0)>>>(32-sz-inwd);inwd+=sz;inoff+=sz;if(inoff%SZINT===0)wout()}
    function str(k){ /* getstr for a pointer's string */
      vfdalign(SZPOINT);
      var temp=locctr(blev===0?ISTRNG:STRNG),l;
      deflab(l=getlab());
      var b=H.strs[k],i;
      for(i=0;i<b.length;i++)bycode(b[i]&255,i);
      bycode(-1,i);
      locctr(blev===0?ilocctr:temp);
      return l;
    }
    function scalar(t,v,off,width){
      var sz=width!=null?width:H.tsize(t)*SZCHAR,lab=null;
      if(v.s!==undefined)lab=str(v.s);
      inforce(off);
      if(sz<SZINT){incode(v.i|0,sz);return}
      if(t.k==='float'||t.k==='double'){
        var dx=null;
        if(v.src){try{var cn=optim(build(v.src));if(cn.op===DCON||cn.op===FCON)dx=cn.dx;else if(cn.op===ICON)dx=rint(cn.lval)}catch(e){dx=null}}
        if(!dx)dx=rfromnum(v.f!==undefined?v.f:(v.i|0));
        if(t.k==='float')dx=rround(dx,24);
        put(t.k==='float'?'\t.float\t0f'+fmte(dx)+'\n':'\t.double\t0d'+fmte(dx)+'\n');inoff+=sz;return;
      }
      var c;
      if(lab!==null)c='L'+lab+(v.off?'+'+v.off:'');
      else if(v.a)c=(v.a.lev>0&&v.a.cls==='static'?'L'+symInfo(v.a).offset:'_'+v.a.name)+(v.off?'+'+v.off:'');
      else c=String(v.i|0);
      put('\t.long\t'+c+'\n');inoff+=SZINT;
    }
    function walk(t,v,off){
      if(v.str){
        var b=v.str,n=t.n,i;
        for(i=0;i<b.length&&i<n;i++)scalar(T.char,{i:b[i]<<24>>24},off+i*SZCHAR);
        if(i<n)scalar(T.char,{i:0},off+i*SZCHAR);
        return;
      }
      if(v.arr){var es=H.tsize(t.to)*SZCHAR;v.arr.forEach(function(x,k){walk(t.to,x,off+k*es)});return}
      if(v.st){v.st.forEach(function(m){walk(m.m.t,m.v,off+m.m.off*SZCHAR+(m.m.width!=null?(m.m.bit||0):0),m.m.width)});return}
      scalar(t,v,off,arguments[3]);
    }
    walk(t,v,0);
    if(H.isArr(t))vfdalign(H.tsize(t.to)*SZCHAR);
    inforce(H.tsize(t)*SZCHAR);
    vfdalign(ALINT);
  }
  function defalign(al){if(lastloc!==PROG&&al>1)put('\t.align\t'+(al>=0&&al<9?[0,0,1,2,2,3,3,3,3][al]:0)+'\n')}
  /* a declaration outside any function, in its place: pftn.c defid, nidcl, beginit; local.c commdec */
  function glob(it){
    var s=it.s;
    var gst=null;
    if(G&&s){if(H.isFn(s.t))first();else if(it.cls!=='typedef'&&s.cls!=='typedef'){ /* outstab: nothing (not even the predefined types) for an array with no size yet */
      gst=s.cls==='static'||it.cls==='static'?function(){first();stab(s.name,'S',s.t,it.init?0x26:0x28,'_'+s.name)}:function(){first();stab(s.name,'G',s.t,0x20,0)};
      if(s.t.late&&it.init){}else if(!zlen(s.t)){gst();gst=null}else gst=null}} /* an array sized by its initializer: its stab after the data */
    if(it.cls==='typedef'||s.cls==='typedef'||s.cls==='x')return;
    if(H.isFn(s.t)){if(it.first)getlab();return}
    if(!it.init){
      if(!it.first){if(it.cls===''&&s.cls==='common')put('\t.comm\t_'+s.name+','+(Math.max(H.tsize(s.t),1)*8|0)/8+'\n');return}
      getlab();
      if(it.cls==='extern')return;
      if(it.cls==='static'){var sz=Math.max(H.tsize(s.t),1);if(sz%4)sz+=4-sz%4;put('\t.lcomm\t_'+s.name+','+sz+'\n');return}
      put('\t.comm\t_'+s.name+','+(Math.max(H.tsize(s.t),1)*8|0)/8+'\n'); /* the size in bits, an int: it wraps past 2^28 bytes */
      return;
    }
    if(it.first)getlab();
    locctr(H.isArr(s.t)?ADATA:DATA);
    defalign(H.talign(s.t));
    if(s.cls!=='static')put('\t.globl\t_'+s.name+'\n');
    put('_'+s.name+':\n');
    pinit(s.t,s.init,0);
    if(gst)gst();
  }
  /* a function pcc's tables here do not cover leaves no partial output: cc.js then lays it out its own simpler way */
  if(FORT)return {
    node:function(op,type,l,r){var p=N(op);p.type=type;p.left=l||null;p.right=r||null;p.rall=NOPREF;return p},
    text:function(t){put(t+'\n')},                       /* FTEXT */
    label:function(n){put('L'+n+':\n')},                 /* FLABEL */
    jump:function(n){cbgen(0,n,'I')},                     /* GOTO with a label */
    expr:function(p){p2compile(p)},                       /* FEXPR */
    lbrac:function(off,treg,ftn){p2bbeg(off,treg,ftn)},  /* FLBRAC */
    rbrac:function(){p2bend()},                           /* FRBRAC */
    busy:function(r,t){rbusy(r,t)}
  };
  return {glob:glob,stabTop:stabTop,fn:function(F,isNew){try{fn(F,isNew);return true}catch(e){out='';lastloc=DATA;return String(e&&e.message||e)}},
  };
};
});
