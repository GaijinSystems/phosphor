/* PHOSPHOR-9 terminal: machine "bsd-1987", the text formatting programs of 4.3BSD, loaded the first time one runs (later.js):
   nroff, its preprocessors tbl, eqn and neqn, and the filters col, colcrt, ul, deroff, soelim, checknr and checkeq. The logic of each
   follows its 4.3BSD source (usr.bin/troff and usr.bin/nroff, usr.bin/tbl, usr.bin/eqn, usr.bin/col.c, usr.bin/deroff.c,
   usr.bin/checkeq.c, ucb/colcrt.c, ucb/ul.c, ucb/soelim.c, ucb/checknr.c), routine by routine under the same names, and its output is
   byte for byte what the program writes; on the glass, overstrikes and the Model 37's escape sequences show as a glass terminal
   shows them.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   With them come the files nroff reads, as 4.3BSD installs them, for when the file system here has none: the -man macros
   (/usr/lib/tmac/tmac.an, tmac.an.new, tmac.an6n, tmac.an6t, from usr.lib/man), the -me macros (/usr/lib/tmac/tmac.e and
   /usr/lib/me/*.me, from usr.lib/me, with the comments taken out as its Makefile installs them; Eric Allman's) and the terminal
   tables tab37 and tablpr (usr.bin/nroff/term). These, and the programs' logic, are 4.3BSD's, under the Regents' licence:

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

/* ---------- the files that come with nroff (see above) ---------- */
var LIB={'/usr/lib/tmac/tmac.an':
'.\\" Copyright (c) 1980 Regents of the University of California.\n.\\" All rights reserved.  The Berkeley software License Agreement\n.\\" specifies the terms and conditions for redistribution.\n.\\"\n.\\"\t@(#)tmac.an\t6.1 (Berkeley) 5/28/85\n.\\"\n.de th\n.if t .so /usr/lib/tmac/tmac.an6t\n.if n .so /usr/lib/tmac/tmac.an6n\n.t1 "\\\\$1" "\\\\$2" "\\\\$3"\n..\n.de TH\n.rn TH xx\n.so /usr/lib/tmac/tmac.an.new\n.TH "\\\\$1" "\\\\$2" "\\\\$3" "\\\\$4" "\\\\$5"\n.rm xx\n..\n',
'/usr/lib/tmac/tmac.an.new':
'.\\" Copyright (c) 1980 Regents of the University of California.\n.\\" All rights reserved.  The Berkeley software License Agreement\n.\\" specifies the terms and conditions for redistribution.\n.\\"\n.\\"\t@(#)tmac.an.new\t6.3 (Berkeley) 2/2/86\n.\\"\n\'\tDT, PD, SM, and B macros invoked internally.\n\'\t# month name\n.if "\\nd"0" .nr m \\n(mo-1\n.if "\\nm"0" .ds ]m January\n.if "\\nm"1" .ds ]m February\n.if "\\nm"2" .ds ]m March\n.if "\\nm"3" .ds ]m April\n.if "\\nm"4" .ds ]m May\n.if "\\nm"5" .ds ]m June\n.if "\\nm"6" .ds ]m July\n.if "\\nm"7" .ds ]m August\n.if "\\nm"8" .ds ]m September\n.if "\\nm"9" .ds ]m October\n.if "\\nm"10" .ds ]m November\n.if "\\nm"11" .ds ]m December\n\'\t# set the date\n.if n \\{.nr m \\nm+1\n.\t ie \\nd .ds ]W Modified \\nm/\\nd/\\ny\n.\t el .ds ]W Printed \\n(mo/\\n(dy/\\n(yr\\}\n.if t \\{.ie \\nd .ds ]W \\*(]m \\nd, 19\\ny\n.\t el .ds ]W \\*(]m \\n(dy, 19\\n(yr\\}\n.if t .tr *\\(**\n.ie n \\{\\\n.\tds lq \\&"\\"\n.\tds rq \\&"\\"\n.\\}\n.el \\{\\\n.\tds rq \'\'\n.\tds lq ``\n.\\}\n.de AT\n.if t \\{\\\n.\tds ]W 7th Edition\n.\tif "\\\\$1"3" .ds ]W 7th Edition\n.\tif "\\\\$1"4" .ds ]W System III\n.\tif "\\\\$1"5" \\{\\\n.\t\tie "\\\\$2""  .ds ]W System V\n.\t\tel .ds ]W System V Release \\\\$2\n.\t\\}\n.\\}\n..\n.de UC\n.if t \\{\\\n.\tds ]W 3rd Berkeley Distribution\n.\tif "\\\\$1"3" .ds ]W 3rd Berkeley Distribution\n.\tif "\\\\$1"4" .ds ]W 4th Berkeley Distribution\n.\tif "\\\\$1"5" .ds ]W 4.2 Berkeley Distribution\n.\tif "\\\\$1"6" .ds ]W 4.3 Berkeley Distribution\n.\\}\n..\n\'\t# reset the basic page layout\n.de }E\n.}f\n.in \\\\n()Ru+\\\\n(INu\n.ll \\\\n(LLu\n..\n\'\t# default tabs\n.de DT\n\'ta .5i 1i 1.5i 2i 2.5i 3i 3.5i 4i 4.5i 5i 5.5i 6i 6.5i\n..\n\'\t# set type font and size\n.de }f\n.ps 10\n.ft 1\n..\n\'\t# handle the head of the page\n.de }H\n.ev 1\n.}C\n.ie "\\*(.T"va" \'sp .1i\n.el \'sp .5i\n.ft 1\n.ps 10\n.tl @\\\\*(]H@\\\\*(]D@\\\\*(]H@\n\'sp .5i\n.ev\n.ns\n..\n\'\t# handle the foot of the page\n.de }F\n.ev 1\n.ft 1\n.ps 10\n\'sp .5i\n.tl @\\\\*(]W@\\\\*(]L@%@\n\'bp\n.ev\n..\n\'\t# the cut mark\n.if n .ig\n.if \\nv>0 .ig\n.de }C\n.po 0i\n.lt 7.45i\n.tl \'__\'\'__\'\n.po\n.lt\n..\n\'\t# the final cut mark\n.de }M\n.}N\n.wh -1p }C\n.ll \\\\n(LLu\n..\n\'\t# no runout unless there was a .TH\n.de }K\n.}N\n.pl 1\n.ll \\\\n(LLu\n..\n.em }K\n\'\t# set title and heading\n.de TH\n.PD\n.DT\n.if n .nr IN .5i\n.if t .nr IN .5i\n.nr LL \\\\n(.l\n.ds ]H \\\\$1\\|(\\|\\\\$2\\|)\n.ie "\\\\$5"" .ds ]D UNIX Programmer\'s Manual\n.el .ds ]D \\\\$5\n.wh 0 }H\n.if t .ie !"\\*(.T"va" .wh -1i }F\n.if t .el .wh -1.4i }F\n.if n .wh -1.167i }F\n.em }M\n.if \\\\n(nl .bp 1\n.ds ]L \\\\$3\n.}E\n.DT\n.nr )I .5i\n.nr )R 0\n.if n .na\n.mk ka\n.if !\'\\\\n(ka\'-1\' .bp\n.if t \\{\\\n.\tie "\\\\$4""  .ds ]W 7th Edition\n.\tel .ds ]W \\\\$4\n.\\}\n..\n\'\t# section heading\n.de SH\n.ss 12\n.if "\\\\$2"SYNOPSIS" .ss 18\n.}X 0\n.nr )E 2\n.SM\n\\&\\\\$1 \\|\\\\$2 \\|\\\\$3 \\|\\\\$4 \\|\\\\$5 \\|\\\\$6\n..\n\'\t# sub section heading\n.de SS\n.}X \\\\n()Ru+\\\\n(INu\n\\&\\\\$1 \\|\\\\$2 \\|\\\\$3 \\|\\\\$4 \\|\\\\$5 \\|\\\\$6\n.br\n..\n\'\t# subroutine for section heading\n.de }X\n.}E\n.ti \\\\$1\n.sp \\\\n()Pu\n.ne 2\n.nr )R 0\n.fi\n.it 1 }N\n.B\n..\n\'\t# end of SH (cf }X above and }N below)\n.de }2\n.nr )E 0\n.}E\n.nr )I .5i\n.ns\n..\n\'\t# italic\n.de I\n.ft 2\n.it 1 }N\n.if !"\\\\$1"" \\&\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6\n..\n\'\t# bold\n.de B\n.ft 3\n.it 1 }N\n.if !"\\\\$1"" \\&\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6\n..\n\'\t# small\n.de SM\n.ps 9\n.it 1 }N\n.if !"\\\\$1"" \\&\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6\n..\n\'\t# combinations of Roman, italic, bold\n.de RI\n.}S 1 2 \\& "\\\\$1" "\\\\$2" "\\\\$3" "\\\\$4" "\\\\$5" "\\\\$6"\n..\n.de VS\n\'if \'\\\\$1\'4\' .mc \\s12\\(br\\s0\n..\n.de VE\n\'mc\n..\n.de RB\n.}S 1 3 \\& "\\\\$1" "\\\\$2" "\\\\$3" "\\\\$4" "\\\\$5" "\\\\$6"\n..\n.de IR\n.}S 2 1 \\& "\\\\$1" "\\\\$2" "\\\\$3" "\\\\$4" "\\\\$5" "\\\\$6"\n..\n.de IB\n.}S 2 3 \\& "\\\\$1" "\\\\$2" "\\\\$3" "\\\\$4" "\\\\$5" "\\\\$6"\n..\n.de BR\n.}S 3 1 \\& "\\\\$1" "\\\\$2" "\\\\$3" "\\\\$4" "\\\\$5" "\\\\$6"\n..\n.de BI\n.}S 3 2 \\& "\\\\$1" "\\\\$2" "\\\\$3" "\\\\$4" "\\\\$5" "\\\\$6"\n..\n\'\t# make special case of shift out of italic\n.de }S\n.ds ]F\n.if "\\\\$1"2" .if !"\\\\$5"" .ds ]F\\^\n.ie !"\\\\$4"" .}S \\\\$2 \\\\$1 "\\\\$3\\f\\\\$1\\\\$4\\\\*(]F" "\\\\$5" "\\\\$6" "\\\\$7" "\\\\$8" "\\\\$9"\n.el \\\\$3\n.}f\n..\n\'\t# paragraph\n.de LP\n.PP\n..\n.de PP\n.sp \\\\n()Pu\n.ne 2\n.}E\n.nr )I .5i\n.ns\n..\n\'\t# synonym for .PP\n.de P\n.PP\n..\n\'\t# paragraph distance\n.de PD\n.if t .nr )P .4v\n.if n .nr )P 1v\n.if !"\\\\$1"" .nr )P \\\\$1v\n..\n\'\t# paragraph with hanging indent\n.de HP\n.sp \\\\n()Pu\n.ne 2\n.if !"\\\\$1"" .nr )I \\\\$1n\n.ll \\\\n(LLu\n.in \\\\n()Ru+\\\\n(INu+\\\\n()Iu\n.ti \\\\n()Ru+\\\\n(INu\n.}f\n..\n\'\t# indented paragraph\n.de IP\n.TP \\\\$2\n\\&\\\\$1\n..\n\'\t# tagged paragraph (paragraph with hanging label)\n.de TP\n.if !"\\\\$1"" .nr )I \\\\$1n\n.sp \\\\n()Pu\n.ne 1.1v\n.in \\\\n()Ru\n.nr )E 1\n.ns\n.it 1 }N\n.di ]B\n..\n\'\t# end of TP (cf }N below)\n.de }1\n.ds ]X \\&\\\\*(]B\\\\\n.nr )E 0\n.if !"\\\\$1"" .nr )I \\\\$1n\n.}f\n.ll \\\\n(LLu\n.in \\\\n()Ru+\\\\n(INu+\\\\n()Iu\n.ti \\\\n(INu\n.ie !\\\\n()Iu+\\\\n()Ru-\\w@\\\\*(]X@u-3p \\{\\\\*(]X\n.br\\}\n.el \\\\*(]X\\h@|\\\\n()Iu+\\\\n()Ru@\\c\n.}f\n..\n\'\t# handle end of 1-line features\n.de }N\n.if \\\\n()E .br\n.di\n.if "\\\\n()E"0" .}f\n.if "\\\\n()E"1" .}1\n.if "\\\\n()E"2" .}2\n.nr )E 0\n..\n\'\t# increase relative indent\n.de RS\n.nr ]\\\\n+()p \\\\n()I\n.nr )\\\\n()p \\\\n()R\n.ie !"\\\\$1"" .nr )R +\\\\$1n\n.el .nr )R +\\\\n()I\n.nr )I .5i\n.}E\n..\n.de DS\n.RS\n.nf\n.sp\n..\n\'\t# decrease relative indent\n.de RE\n.if !"\\\\$1"" \\{.ie "\\\\$1"0" .nr )p 1 1\n.\t\tel .nr )p \\\\$1 1\\}\n.ds ]i \\\\*(]I\\\\n()p\n.ds ]r \\\\*(]R\\\\n()p\n.nr )I \\\\*(]i\n.nr )R \\\\*(]r\n.if \\\\n()p .nr )p -1\n.}E\n..\n.de DE\n.fi\n.RE\n.sp .5\n..\n.nr )p 0 1\n.ds ]I \\\\\\\\n(]\n.ds ]R \\\\\\\\n()\n.bd S B 3\n.if t .ds R \\(rg\n.if n .ds R (Reg.)\n.ds S \\s10\n.hy 14\n.if "\\*(.T"va" .po -0.4i\n',
'/usr/lib/tmac/tmac.an6n':
'.\\" Copyright (c) 1980 Regents of the University of California.\n.\\" All rights reserved.  The Berkeley software License Agreement\n.\\" specifies the terms and conditions for redistribution.\n.\\"\n.\\"\t@(#)tmac.an6n\t6.1 (Berkeley) 5/28/85\n.\\"\n.nr in 5\n.de i0\n.in \\n(in\n..\n.de lp\n.i0\n.ta \\\\$2\n.in \\\\$1\n.ti -\\\\$2\n..\n.de s1\n.sp 1\n.ne 4\n..\n.de s2\n.sp 1\n..\n.de s3\n.sp 1\n..\n.de fo\n.ev 1\n.sp 1\n.tl \'\'- % -\'\'\n.bp\n.ev\n..\n.de t1\n.de x1\n\'sp 2\n\'tl \'\\\\$1(\\\\$2)\'\\\\$3\'\\\\$1(\\\\$2)\'\n\'sp 1\n\\\\..\n.wh -6  fo\n.wh 0 x1\n.in \\n(in\n..\n.de sh\n.s1\n.ne 5\n.ti 0\n\\\\$1\n.br\n..\n.rn bd Bd\n.de bd\n.tr __\n.ul\n\\\\$1\n..\n.de bn\n.tr __\n.ul\n\\\\$1\t\\c\n..\n.rn it il\n.de it\n.tr __\n.ul\n.li\n\\\\$1\n..\n.de dt\n.ta 8 16 24 32 40 48 56 64\n..\n.ds b \\(*b\n.ds G \\(*G\n.ds a \'\n.ds - -\n.ds _ _\n.ds v |\n.ds \' \'\n.ds p \\(*p\n.ds r\n.ds g `\n.ds X X\n.ds u u\n.ds > ->\n.ds | \n',
'/usr/lib/tmac/tmac.an6t':
'.\\" Copyright (c) 1980 Regents of the University of California.\n.\\" All rights reserved.  The Berkeley software License Agreement\n.\\" specifies the terms and conditions for redistribution.\n.\\"\n.\\"\t@(#)tmac.an6t\t6.1 (Berkeley) 5/28/85\n.\\"\n.nr in .5i\n.de CM\n.po 0\n.tl \'-\'\n.po\n..\n.de EM\n.wh -1p CM\n..\n.em EM\n.de i0\n.in \\n(inu\n..\n.de lp\n.tc \x07\n.tr \x07\n.i0\n.ta \\\\$2/2u\n.in \\\\$1/2u\n.ti -\\\\$2/2u\n..\n.de s1\n.sp .10i\n.ne 2\n..\n.de s2\n.sp .07i\n..\n.de s3\n.sp .07i\n.ne 2\n..\n.de fo\n.ev 1\n.ft R\n.ps 10\n.sp .50i\n.tl \'\'- % -\'\'\n.ft\n.ps\n.bp\n.ev\n..\n.de t1\n.de x1\n.CM\n\'ft R\n\'ps 10\n\'sp .50i\n\'tl \'\\\\$1\\|(\\|\\\\$2\\|)\'\\\\$3\'\\\\$1\\|(\\|\\\\$2\\|)\'\n\'ft\n\'ps\n\'sp .50i\n\\\\..\n.wh -1i fo\n.wh 0 x1\n.ft R\n.ps 10\n.vs 11p\n.in \\n(inu\n..\n.wh 0 x1\n.de sh\n.s1\n.ft B\n.ps 8\n.ti 0\n\\\\$1\n.ft\n.ps\n.br\n..\n.rn it il\n.de it\n\'ft I\n\'li\n\\\\$1\n\'ft\n..\n.rn bd Bd\n.de bd\n\'ft B\n\\\\$1\n\'ft R\n..\n.de bn\n\'ft B\n\\\\$1\t\\\\fR\\\\\n..\n.ds b \\(*b\n.ds _ \\(ul\n.ds - \\-\n.ds a \\(aa\n.ds v \\(vb\n.ds p \\(*p\n.ds r \\(rg\n.ds g \\(ga\n.ds | \\|\n.ds X \\(mu\n.ds u \\(*m\n.ds G \\(*G\n.ds > \\(->\n.de dt\n.ta .5i 1i 1.5i 2i 2.5i 3i 3.5i 4i 4.5i 6i\n..\n.lg\n',
'/usr/lib/tmac/tmac.e':
'.nr _0 \\n(.c\n.\\"**********************************************************************\n.\\"*\t\t\t\t\t\t\t\t\t*\n.\\"*\t******  - M E   N R O F F / T R O F F   M A C R O S  ******\t*\n.\\"*\t\t\t\t\t\t\t\t\t*\n.\\"*\tProduced for your edification and enjoyment by:\t\t\t*\n.\\"*\t\tEric Allman\t\t\t\t\t\t*\n.\\"*\t\tElectronics Research Laboratory\t\t\t\t*\n.\\"*\t\tU.C. Berkeley.\t\t\t\t\t\t*\n.\\"*\tcurrent address:\t\t\t\t\t\t*\n.\\"*\t\tBritton-Lee, Inc.\t\t\t\t\t*\n.\\"*\t\t1919 Addison Street Suite 105\t\t\t\t*\n.\\"*\t\tBerkeley, California  94704\t\t\t\t*\n.\\"*\t\t\t\t\t\t\t\t\t*\n.\\"*\tVERSION 2.28\tFirst Release: 11 Sept 1978\t\t\t*\n.\\"*\tSee file \\*(||/revisions for revision history\t\t\t*\n.\\"*\t\t\t\t\t\t\t\t\t*\n.\\"*\tDocumentation is available.\t\t\t\t\t*\n.\\"*\t\t\t\t\t\t\t\t\t*\n.\\"**********************************************************************\n.\\"\n.\\"\t@(#)tmac.e\t2.28\t5/12/86\n.\\" This version has had comments stripped; an unstripped version is available.\n.if !\\n(.V .tm You are using the wrong version of NROFF/TROFF!!\n.if !\\n(.V .tm This macro package works only on the version seven\n.if !\\n(.V .tm release of NROFF and TROFF.\n.if !\\n(.V .ex\n.if \\n(pf \\\n.\tnx \\*(||/null.me\n.de @C\n.nr _S \\\\n(.s\n.nr _V \\\\n(.v\n.nr _F \\\\n(.f\n.nr _I \\\\n(.i\n.ev \\\\$1\n.ps \\\\n(_S\n.vs \\\\n(_Vu\n.ft \\\\n(_F\n\'in \\\\n(_Iu\n.xl \\\\n($lu\n.lt \\\\n($lu\n.rr _S\n.rr _V\n.rr _F\n.rr _I\n.ls 1\n\'ce 0\n..\n.de @D\n.ds |p "\\\\$3\n.nr _d \\\\$1\n.ie "\\\\$2"C" \\\n.\tnr _d 1\n.el .ie "\\\\$2"L" \\\n.\tnr _d 2\n.el .ie "\\\\$2"I" \\\n.\tnr _d 3\n.el .ie "\\\\$2"M" \\\n.\tnr _d 4\n.el \\\n.\tds |p "\\\\$2\n..\n.de @z\n.if !"\\\\n(.z"" \\\n\\{\\\n.\ttm Line \\\\n(c. -- Unclosed block, footnote, or other diversion (\\\\n(.z)\n.\tdi\n.\tex\n.\\}\n.if \\\\n(?a \\\n.\tbp\n.rm bp\n.rm @b\\"\n.if t \\\n.\twh -1p @m\n.br\n..\n.de @I\n.rm th\n.rm ac\n.rm lo\n.rm sc\n.rm @I\n..\n.de he\n.ie !\\\\n(.$ \\\n\\{\\\n.\trm |4\n.\trm |5\n.\\}\n.el \\\n\\{\\\n.\tds |4 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n.\tds |5 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n.\\}\n..\n.de eh\n.ie !\\\\n(.$ \\\n.\trm |4\n.el \\\n.\tds |4 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n..\n.de oh\n.ie !\\\\n(.$ \\\n.\trm |5\n.el \\\n.\tds |5 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n..\n.de fo\n.ie !\\\\n(.$ \\\n\\{\\\n.\trm |6\n.\trm |7\n.\\}\n.el \\\n\\{\\\n.\tds |6 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n.\tds |7 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n.\\}\n..\n.de ef\n.ie !\\\\n(.$ \\\n.\trm |6\n.el \\\n.\tds |6 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n..\n.de of\n.ie !\\\\n(.$ \\\n.\trm |7\n.el \\\n.\tds |7 "\\\\$1 \\\\$2 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8 \\\\$9\n..\n.de ep\n.if \\\\n(nl>0 \\\n\\{\\\n.\twh 0\n.\trs\n.\t@b\n.\\}\n..\n.de @h\n.if (\\\\n(.i+\\\\n(.o)>=\\\\n(.l \\\n.\ttm Line \\\\n(c. -- Offset + indent exceeds line length\n.if t .if (\\\\n(.l+\\\\n(.o)>7.75i \\\n.\ttm Line \\\\n(c. -- Offset + line length exceeds paper width\n.nr ?h \\\\n(?H\n.rr ?H\n.nr ?c \\\\n(?C\n.rr ?C\n.rn |4 |0\n.rn |5 |1\n.rn |6 |2\n.rn |7 |3\n.nr _w 0\n.nr ?W 0\n.nr ?I 1\n.ev 2\n.rs\n.if t .@m\n.if \\\\n(hm>0 \\\n.\tsp |\\\\n(hmu\n.@t $h\n.if \\\\n(tm<=0 \\\n.\tnr tm \\n(.Vu\n.sp |\\\\n(tmu\n.ev\n.mk _k\n.if \\\\n(?n .nm 1\n.nr $c 1\n.ie \\\\n(?s \\\n\\{\\\n.\trr ?s\n.\trs\n\'\t@b\n.\\}\n.el \\\n.\t@n\n..\n.if \\nv=2 \\\n\\{\\\n.\tde @m\n.\t@O 0\n.\tlt 7.5i\n.\ttl \'\\(rn\'\'\\(rn\'\n.\t@O\n.\tlt\n..\n.\\}\n.de @n\n.if \\\\n(bm<=0 \\\n.\tnr bm \\\\n(.Vu\n.if (\\\\n(_w<=\\\\n($l)&(\\\\n(?W=0) \\\n\\{\\\n.\tnr _b (\\\\n(ppu*\\\\n($ru)/2u\n.\tif \\\\n(_bu>((\\\\n(bmu-\\\\n(fmu-(\\\\n(tpu*\\\\n($ru))/2u) \\\n.\t\tnr _b (\\\\n(ppu*\\\\n($ru)-\\n(.Vu\n.\tnr _b +\\\\n(bmu\n.\\}\n.nr _B \\\\n(_bu\n.ch @f\n.wh -\\\\n(_bu @f\n.nr _b +(\\\\n(ppu*\\\\n($ru)\n.nr ?f 0\n.if \\\\n(?o \\\n\\{\\\n.\t(f _\n.\tnf\n.\t|o\n.\tfi\n.\t)f\n.\trm |o\n.\\}\n.nr ?o 0\n.if \\\\n(?T \\\n\\{\\\n.\tnr _i \\\\n(.i\n.\tin \\\\n($iu\n.\t|h\n.\tin \\\\n(_iu\n.\trr _i\n.\tmk #T\n.\tns\n.\\}\n.if (\\\\n(?a)&((\\\\n($c<2):(\\\\n(?w=0)) \\\n\\{\\\n.\tnr ?a 0\n.\t@k |t\n.\tif \\\\n(?w \\\n.\t\tmk _k\n.\tnr ?w 0\n.\\}\n.os\n.$H\n.ns\n..\n.de @f\n.ec\n.if \\\\n(?T \\\n\\{\\\n.\tnr T. 1\n.\tT# 1\n.\tbr\n.\\}\n.ev 2\n.ce 0\n.if \\\\n(?b \\\n\\{\\\n.\tnr ?b 0\n.\t@k |b\\"\n.\\}\n.if \\\\n(?f \\\n.\t@o\n.ie \\\\n($c<\\\\n($m \\\n.\t@c\n.el \\\n.\t@e\n.ev\n..\n.de @o\n.nf\n.ls 1\n.in 0\n.wh -\\\\n(_Bu @r\n.|f\n.fi\n.if \\\\n(?o \\\n\\{\\\n.\tdi\n.\tif \\\\n(dn=0 \\\n\\{\\\n.\t\trm |o\n.\t\tnr ?o 0\n.\t\\}\n.\tnr dn \\\\n(_D\n.\trr _D\n.\\}\n.rm |f\n.ch @r\n..\n.de @c\n.rs\n.sp |\\\\n(_ku\n.@O +\\\\n($lu+\\\\n($su\n.nr $c +1\n.@n\n..\n.de @e\n.@O \\\\n(_ou\n.rs\n.sp |\\\\n(.pu-\\\\n(fmu-(\\\\n(tpu*\\\\n($ru)\n.@t $f\n.nr ?h 0\n.bp\n..\n.de @t\n.if !\\\\n(?h \\\n\\{\\\n.\tsz \\\\n(tp\n.\t@F \\\\n(tf\n.\tlt \\\\n(_Lu\n.\tnf\n.\t\\\\$1\n.\tbr\n.\\}\n..\n.de $h\n.rm |z\n.if !\\\\n(?c \\\n\\{\\\n.\tif e .ds |z "\\\\*(|0\n.\tif o .ds |z "\\\\*(|1\n.\\}\n.if !\\(ts\\\\*(|z\\(ts\\(ts \\\n\'\ttl \\\\*(|z\n.rm |z\n..\n.de $f\n.rm |z\n.if \\\\n(?c \\\n\\{\\\n.\tif e .ds |z "\\\\*(|0\n.\tif o .ds |z "\\\\*(|1\n.\\}\n.if \\(ts\\\\*(|z\\(ts\\(ts \\\n\\{\\\n.\tif e .ds |z "\\\\*(|2\n.\tif o .ds |z "\\\\*(|3\n.\\}\n.if !\\(ts\\\\*(|z\\(ts\\(ts \\\n\'\ttl \\\\*(|z\n.rm |z\n..\n.de @r\n.di |o\n.nr ?o 1\n.nr _D \\\\n(dn\n.ns\n..\n.rn bp @b\n.de bp\n.nr $c \\\\n($m\n.ie \\\\n(nl>0 \\\n.\t@b \\\\$1\n.el \\\n\\{\\\n.\tif \\\\n(.$>0 \\\n.\t\tpn \\\\$1\n.\tif \\\\n(?I \\\n.\t\t@h\n.\\}\n.br\n.wh 0 @h\n..\n.rn ll xl\n.de ll\n.xl \\\\$1\n.lt \\\\$1\n.nr $l \\\\n(.l\n.if (\\\\n($m<=1):(\\\\n($l>\\\\n(_L) \\\n.\tnr _L \\\\n(.l\n..\n.rn po @O\n.de po\n.@O \\\\$1\n.nr _o \\\\n(.o\n..\n.de hx\n.nr ?H 1\n..\n.de ix\n\'in \\\\$1\n..\n.de bl\n.br\n.ne \\\\$1\n.rs\n.sp \\\\$1\n..\n.de n1\n.nm 1\n.xl -\\w\'0000\'u\n.nr ?n 1\n..\n.de n2\n.nm \\\\$1\n.ie \\\\n(.$ \\\n.\txl -\\w\'0000\'u\n.el \\\n.\txl \\\\n($lu\n..\n.de pa\n.bp \\\\$1\n..\n.de ro\n.af % i\n..\n.de ar\n.af % 1\n..\n.de m1\n.nr _0 \\\\n(hmu\n.nr hm \\\\$1v\n.nr tm +\\\\n(hmu-\\\\n(_0u\n.rr _0\n..\n.de m2\n.nr tm \\\\n(hmu+\\\\n(tpp+\\\\$1v\n..\n.de m3\n.nr bm \\\\n(fmu+\\\\n(tpp+\\\\$1v\n..\n.de m4\n.nr _0 \\\\n(fmu\n.nr fm \\\\$1v\n.nr bm +\\\\n(fmu-\\\\n(_0u\n..\n.de sk\n.if \\\\n(.$>0 \\\n.\ttm Line \\\\n(c. -- I cannot skip multiple pages\n.nr ?s 1\n..\n.de re\n.ta 0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i +0.5i\n..\n.if t .ig\n.de re\n.ta 0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i +0.8i\n..\n.de ba\n.ie \\\\n(.$ \\\n.\tnr $i \\\\$1n\n.el \\\n.\tnr $i \\\\n(siu*\\\\n($0u\n..\n.de hl\n.br\n\\l\'\\\\n(.lu-\\\\n(.iu\'\n.sp\n..\n.de pp\n.lp \\\\n(piu\n..\n.de lp\n.@p\n.if \\\\n(.$ \\\n.\tti +\\\\$1\n.nr $p 0 1\n..\n.de ip\n.if (\\\\n(ii>0)&(\\\\n(ii<1n) \\\n.\tnr ii \\\\n(iin\n.nr _0 \\\\n(ii\n.if \\\\n(.$>1 \\\n.\tnr _0 \\\\$2n\n.@p \\\\n(_0u\n.if \\\\w"\\\\$1" \\\n\\{\\\n.\tti -\\\\n(_0u\n.\tie \\\\w"\\\\$1">=\\\\n(_0 \\\n\\{\\\n\\&\\\\$1\n.\t\tbr\n.\t\\}\n.\tel \\&\\\\$1\\h\'|\\\\n(_0u\'\\c\n.\\}\n.rr _0\n..\n.de np\n.if \\\\n($p<0 \\\n.\tnr $p 0\n.nr $p +1\n.@p \\w\'\\0(000)\\0\'u\n.ti -\\w\'\\0(000)\\0\'u\n\\0(\\\\n($p)\\h\'|\\w\'\\0(000)\\0\'u\'\\c\n..\n.de bu\n.br\n.if \\\\n($p<0 \\\n.\tns\n.nr $p 0-1\n.@p \\w\'\\0\\(bu\\0\'u\n.ti -\\w\'\\0\\(bu\\0\'u\n\\0\\(bu\\0\\c\n..\n.de @p\n.@I\n.if "\\\\n(.z"|e" .tm Line \\\\n(c. -- Unmatched continued equation\n.in \\\\n($iu+\\\\n(pou\n.if \\\\n(.$ \\\n.\tin +\\\\$1n\n.ce 0\n.fi\n.@F \\\\n(pf\n.sz \\\\n(pp\n.sp \\\\n(psu\n.ne \\\\n(.Lv+\\\\n(.Vu\n.ns\n..\n.de sh\n.rn sh @T\n.so \\\\*(||/sh.me\n.sh "\\\\$1" "\\\\$2" \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8\n.rm @T\n..\n.de $p\n.if (\\\\n(si>0)&(\\\\n(.$>2) \\\n.\tnr $i \\\\$3*\\\\n(si\n.in \\\\n($iu\n.ie !"\\\\$1\\\\$2"" \\\n\\{\\\n.\tsp \\\\n(ssu\n.\tne \\\\n(.Lv+\\\\n(.Vu+\\\\n(psu+(\\\\n(spu*\\\\n($ru*\\\\n(.Lu)\n.\tie \\\\n(.$>2 \\\n.\t\tti -(\\\\n(siu-\\\\n(sou)\n.\tel \\\n.\t\tti +\\\\n(sou\n.\t@F \\\\n(sf\n.\tsz \\\\n(sp\n.\tif \\\\$3>0 \\\n.\t\t$\\\\$3\n.\tif \\w"\\\\$2">0 \\\\$2.\n.\tif \\w"\\\\$1">0 \\\\$1\\f1\\ \\ \\&\n.\\}\n.el \\\n.\tsp \\\\n(psu\n.@F \\\\n(pf\n.sz \\\\n(pp\n..\n.de uh\n.rn uh @T\n.so \\\\*(||/sh.me\n.uh "\\\\$1"\n.rm @T\n..\n.de 2c\n.br\n.if \\\\n($m>1 \\\n.\t1c\n.nr $c 1\n.nr $m 2\n.if \\\\n(.$>1 \\\n.\tnr $m \\\\$2\n.if \\\\n(.$>0 \\\n.\tnr $s \\\\$1n\n.nr $l (\\\\n(.l-((\\\\n($m-1)*\\\\n($s))/\\\\n($m\n.xl \\\\n($lu\n.mk _k\n.ns\n..\n.de 1c\n.br\n.nr $c 1\n.nr $m 1\n.ll \\\\n(_Lu\n.sp |\\\\n(.hu\n.@O \\\\n(_ou\n..\n.de bc\n.sp 24i\n..\n.de (z\n.rn (z @V\n.so \\\\*(||/float.me\n.(z \\\\$1 \\\\$2\n.rm @V\n..\n.de )z\n.tm Line \\\\n(c. -- unmatched .)z\n..\n.de (t\n.(z \\\\$1 \\\\$2\n..\n.de )t\n.)z \\\\$1 \\\\$2\n..\n.de (b\n.br\n.@D 3 \\\\$1 \\\\$2\n.sp \\\\n(bsu\n.@(\n..\n.de )b\n.br\n.@)\n.if (\\\\n(bt=0):(\\\\n(.t<\\\\n(bt) \\\n.\tne \\\\n(dnu\n.ls 1\n.nf\n.|k\n.ec\n.fi\n.in 0\n.xl \\\\n($lu\n.ev\n.rm |k\n.sp \\\\n(bsu+\\\\n(.Lv-1v\n..\n.de @(\n.if !"\\\\n(.z"" .tm Line \\\\n(c. -- Illegal nested keep \\\\n(.z\n.@M\n.di |k\n\\!\'rs\n..\n.de @M\n.nr ?k 1\n.@C 1\n.@F \\\\n(df\n.vs \\\\n(.su*\\\\n($Ru\n.nf\n.if "\\\\*(|p"F" \\\n.\tfi\n.if \\\\n(_d=4 \\\n.\tin 0\n.if \\\\n(_d=3 \\\n\\{\\\n.\tin +\\\\n(biu\n.\txl -\\\\n(biu\n.\\}\n.if \\\\n(_d=1 \\\n.\tce 10000\n..\n.de @)\n.br\n.if !"\\\\n(.z"|k" .tm Line \\\\n(c. -- Close of a keep which has never been opened\n.nr ?k 0\n.di\n.in 0\n.ce 0\n..\n.de (c\n.if "\\\\n(.z"|c" .tm Line \\\\n(c. -- Nested .(c requests\n.di |c\n..\n.de )c\n.if !"\\\\n(.z"|c" .tm Line \\\\n(c. -- Unmatched .)c\n.br\n.di\n.ev 1\n.ls 1\n.in (\\\\n(.lu-\\\\n(.iu-\\\\n(dlu)/2u\n.nf\n.|c\n.ec\n.in\n.ls\n.ev\n.rm |c\n..\n.de (q\n.br\n.@C 1\n.fi\n.sp \\\\n(qsu\n.in +\\\\n(qiu\n.xl -\\\\n(qiu\n.sz \\\\n(qp\n..\n.de )q\n.br\n.ev\n.sp \\\\n(qsu+\\\\n(.Lv-1v\n.nr ?k 0\n..\n.de (l\n.br\n.sp \\\\n(bsu\n.@D 3 \\\\$1 \\\\$2\n.@M\n..\n.de )l\n.br\n.ev\n.sp \\\\n(bsu+\\\\n(.Lv-1v\n.nr ?k 0\n..\n.de EQ\n.rn EQ @T\n.so \\\\*(||/eqn.me\n.EQ \\\\$1 \\\\$2\n.rm @T\n..\n.de TS\n.rn TS @W\n.so \\\\*(||/tbl.me\n.TS \\\\$1 \\\\$2\n.rm @W\n..\n.de ]-\n.rn ]- @]\n.so \\\\*(||/refer.me\n.]-\n.rm @]\n..\n.de ]<\n.rn ]< @]\n.so \\\\*(||/refer.me\n.]<\n.rm @]\n..\n.if n .ds [. " [\n.if t .ds [. \\s-2\\v\'-.4m\'\\f1\n.if n .ds .] ]\n.if t .ds .] \\v\'.4m\'\\s+2\\fP\n.if n .ds <. "\n.if t .ds <. .\n.if n .ds >. .\n.if t .ds >. "\n.de IS\n.nr g7 \\\\n(.u\n.ls 1\n..\n.de IF\n.if \\\\n(g7 .fi\n.ls\n..\n.de IE\n.if \\\\n(g7 .fi\n.ls\n..\n.de PS\n.if t \\\n.\tsp 0.3\n.in (\\\\n(.lu-\\\\$2u)/2u\n.ne \\\\$1u\n.nr g7 \\\\n(.u\n.ls 1\n..\n.de PE\n.ls\n.in\n.if \\\\n(g7 .fi\n.if t .sp .6\n..\n.de GS\n.nr g7 (\\\\n(.lu-\\\\n(g1u)/2u\n.if "\\\\$1"L" .nr g7 \\\\n(.iu\n.if "\\\\$1"R" .nr g7 \\\\n(.lu-\\\\n(g1u\n.in \\\\n(g7u\n.nr g7 \\\\n(.u\n.ls 1\n.nf\n.ne \\\\n(g2u\n..\n.de GE\n.GF\n.if t .sp .6\n..\n.de GF\n.ls\n.in\n.if \\\\n(g7 .fi\n..\n.de sz\n.ps \\\\$1\n.vs \\\\n(.su*\\\\n($ru\n.bd S B \\\\n(.su/3u\n..\n.de r\n.nr _F \\\\n(.f\n.ul 0\n.ft 1\n.if \\\\n(.$ \\&\\\\$1\\f\\\\n(_F\\\\$2\n.rr _F\n..\n.de i\n.nr _F \\\\n(.f\n.ul 0\n.ft 2\n.if \\\\n(.$ \\&\\\\$1\\f\\\\n(_F\\\\$2\n.rr _F\n..\n.de b\n.nr _F \\\\n(.f\n.ul 0\n.ft \\\\n($b\n.if \\\\n(.$ \\&\\\\$1\\f\\\\n(_F\\\\$2\n.rr _F\n..\n.de rb\n.nr _F \\\\n(.f\n.ul 0\n.ft 3\n.if \\\\n(.$ \\&\\\\$1\\f\\\\n(_F\\\\$2\n.rr _F\n..\n.de u\n\\&\\\\$1\\l\'|0\\(ul\'\\\\$2\n..\n.de q\n\\&\\\\*(lq\\\\$1\\\\*(rq\\\\$2\n..\n.de bi\n.ft 2\n.ie t \\&\\k~\\\\$1\\h\'|\\\\n~u+(\\\\w\' \'u/4u)\'\\\\$1\\fP\\\\$2\n.el \\&\\\\$1\\fP\\\\$2\n..\n.de bx\n.ie \\\\n($T \\&\\f2\\\\$1\\fP\\\\$2\n.el \\k~\\(br\\|\\\\$1\\|\\(br\\l\'|\\\\n~u\\(rn\'\\l\'|\\\\n~u\\(ul\'\\^\\\\$2\n..\n.de sm\n\\s-1\\\\$1\\\\s0\\\\$2\n..\n.de @F\n.nr ~ \\\\$1\n.if \\\\n~>0 \\\n\\{\\\n.\tul 0\n.\tif \\\\n~>4 \\\n.\t\tnr ~ \\\\n($b\n.\tft \\\\n~\n.\\}\n.rr ~\n..\n.de (f\n.rn (f @U\n.so \\\\*(||/footnote.me\n.(f \\\\$1 \\\\$2\n.rm @U\n..\n.de )f\n.tm Line \\\\n(c. -- unmatched .)f\n..\n.de $s\n\\l\'2i\'\n.if n \\\n.\tsp 0.3\n..\n.de (d\n.rn (d @U\n.so \\\\*(||/deltext.me\n.(d \\\\$1 \\\\$2\n.rm @U\n..\n.de )d\n.tm Line \\\\n(c. -- unmatched .)d\n..\n.de (x\n.rn (x @U\n.so \\\\*(||/index.me\n.(x \\\\$1 \\\\$2\n.rm @U\n..\n.de )x\n.tm Line \\\\n(c. -- unmatched .)x\n..\n.de th\n.so \\\\*(||/thesis.me\n.rm th\n..\n.de +c\n.ep\n.if \\\\n(?o:\\\\n(?a \\\n\\{\\\n.\tbp\n.\trs\n.\tep\n.\\}\n.nr ?C 1\n.nr $f 1 1\n.ds * \\\\*[1\\\\*]\\k*\n.if \\\\n(?R \\\n.\tpn 1\n.bp\n.in \\\\n($iu\n.rs\n.ie \\\\n(.$ \\\n.\t$c "\\\\$1"\n.el \\\n.\tsp 3\n..\n.de ++\n.nr _0 0\n.if "\\\\$1"C" \\\n.\tnr _0 1\n.if "\\\\$1"RC" \\\n.\tnr _0 11\n.if "\\\\$1"A" \\\n.\tnr _0 2\n.if "\\\\$1"RA" \\\n.\tnr _0 12\n.if "\\\\$1"P" \\\n.\tnr _0 3\n.if "\\\\$1"B" \\\n.\tnr _0 4\n.if "\\\\$1"AB" \\\n.\tnr _0 5\n.if \\\\n(_0=0 \\\n.\ttm Line \\\\n(c. -- Bad mode to .++\n.nr ?R 0\n.if \\\\n(_0>10 \\\n.\\{\n.\tnr ?R 1\n.\tnr _0 -10\n.\\}\n.nr ch 0 1\n.if (\\\\n(_0=3):(\\\\n(_0=5) \\\n.\tpn 1\n.ep\n.if \\\\n(_0=1 \\\n\\{\\\n.\taf ch 1\n.\taf % 1\n.\\}\n.if \\\\n(_0=2 \\\n\\{\\\n.\taf ch A\n.\taf % 1\n.\\}\n.if \\\\n(_0=3 \\\n.\taf % i\n.if \\\\n(_0=4 \\\n.\taf % 1\n.if \\\\n(_0=5 \\\n.\taf % 1\n.if \\\\n(.$>1 \\\n.\the \\\\$2\n.if !\\\\n(_0=\\\\n(_M .if \\\\n(_M=3 \\\n.\tpn 1\n.nr _M \\\\n(_0\n.rr _0\n..\n.de $c\n.sz 12\n.ft B\n.ce 1000\n.if \\\\n(_M<3 \\\n.\tnr ch +1\n.ie \\\\n(_M=1 CHAPTER\\ \\ \\\\n(ch\n.el .if \\\\n(_M=2 APPENDIX\\ \\ \\\\n(ch\n.if \\w"\\\\$1" .sp 3-\\\\n(.L\n.if \\w"\\\\$1" \\\\$1\n.if (\\\\n(_M<3):(\\w"\\\\$1") \\\n.\tsp 4-\\\\n(.L\n.ce 0\n.ft\n.sz\n.ie \\\\n(_M=1 \\\n.\t$C Chapter \\\\n(ch "\\\\$1"\n.el .if \\\\n(_M=2 \\\n.\t$C Appendix \\\\n(ch "\\\\$1"\n..\n.de tp\n.hx\n.bp\n.br\n.rs\n.pn \\\\n%\n..\n.de ac\n.rn ac @T\n.so \\\\*(||/acm.me\n.ac "\\\\$1" "\\\\$2"\n.rm @T\n..\n.de lo\n.so \\\\*(||/local.me\n.rm lo\n..\n.de lh\n.so \\\\*(||/letterhead.me\n..\n.if \\n(mo=1 .ds mo January\n.if \\n(mo=2 .ds mo February\n.if \\n(mo=3 .ds mo March\n.if \\n(mo=4 .ds mo April\n.if \\n(mo=5 .ds mo May\n.if \\n(mo=6 .ds mo June\n.if \\n(mo=7 .ds mo July\n.if \\n(mo=8 .ds mo August\n.if \\n(mo=9 .ds mo September\n.if \\n(mo=10 .ds mo October\n.if \\n(mo=11 .ds mo November\n.if \\n(mo=12 .ds mo December\n.if \\n(dw=1 .ds dw Sunday\n.if \\n(dw=2 .ds dw Monday\n.if \\n(dw=3 .ds dw Tuesday\n.if \\n(dw=4 .ds dw Wednesday\n.if \\n(dw=5 .ds dw Thursday\n.if \\n(dw=6 .ds dw Friday\n.if \\n(dw=7 .ds dw Saturday\n.ds td \\*(mo \\n(dy, 19\\n(yr\n.if (1m<0.1i)&(\\nx!=0) \\\n.\tvs 9p\n.rr x\n.nr $r \\n(.v/\\n(.s\n.nr $R \\n($r\n.nr hm 4v\n.nr tm 7v\n.nr bm 6v\n.nr fm 3v\n.nr tf 3\n.nr tp 10\n.hy 14\n.nr bi 4m\n.nr pi 5n\n.nr pf 1\n.nr pp 10\n.nr qi 4n\n.nr qp -1\n.nr ii 5n\n.nr $m 1\n.nr $s 4n\n.ds || /usr/lib/me\n.bd S B 3\n.ds [ \\u\\x\'-0.25v\'\n.ds ] \\d\n.ds < \\d\\x\'0.25v\'\n.ds > \\u\n.ds - --\n.if t \\\n\\{\\\n.\tds [ \\v\'-0.4m\'\\x\'-0.2m\'\\s-3\n.\tds ] \\s0\\v\'0.4m\'\n.\tds < \\v\'0.4m\'\\x\'0.2m\'\\s-3\n.\tds > \\s0\\v\'-0.4m\'\n.\tds - \\(em\n.\tnr fi 0.3i\n.\\}\n.if n \\\n\\{\\\n.\tnr fi 3n\n.\\}\n.nr _o \\n(.o\n.if n .po 1i\n.if \\n(.V=1v \\\n.\tnr $T 2\n.if n .if \\n(.T=0 \\\n.\tnr $T 1\n.if \\nv=2 \\\n\\{\\\n.\tnr $T 0\n.\tpo -0.5i\n.\\}\n.if \\n($T \\\n\\{\\\n.\tif \\n($T=1 \\\n.\t\tpo 0\n.\tds [ [\n.\tds ] ]\n.\tds < <\n.\tds > >\n.\\}\n.nr $b \\nb\n.rr b\n.if \\n($b=0 \\\n\\{\\\n.\tif n .nr $b 2\n.\tif t .nr $b 3\n.\\}\n.nr ps 0.5v\n.if \\n($T \\\n.\tnr ps 1v\n.if t .nr ps 0.35v\n.nr bs \\n(ps\n.nr qs \\n(ps\n.nr zs 1v\n.nr xs 0.2v\n.nr fs 0.2v\n.if \\n($T \\\n.\tnr fs 0\n.if n .nr es 1v\n.if t .nr es 0.5v\n.wh 0 @h\n.nr $l \\n(.lu\n.nr _L \\n(.lu\n.nr $c 1\n.nr $f 1 1\n.ds * \\*[1\\*]\\k*\\"\n.nr $d 1 1\n.ds # [1]\\k#\\"\n.nr _M 1\n.ds lq \\&"\\"\n.ds rq \\&"\\"\n.if t \\\n.\tds lq ``\n.if t \\\n.\tds rq \'\'\n.em @z\n.de sc\n.so \\\\*(||/chars.me\n.rm sc\n..\n.ll 6.0i\n.lt 6.0i\n',
'/usr/lib/me/acm.me':
'.nr _0 \\n(c.\n.\\"\t@(#)acm.me\t2.1\t8/18/80\n.\\" This version has had comments stripped; an unstripped version is available.\n.de ac\n.ll 8.9i\n.nr $s 0.5i\n.if !\\\\n($T \\\n.\tpo 1.0i\n.ie "\\\\$2"*" \\\n\\{\\\n.\tnr hm 0.375i\n.\tnr tm 1.125i\n.\tpl 14.25i\n.\tnr bm 1.5i\n.\tde $h ..\n.\ttl \'\'%\'\'\n...\n.\trm $f\n.\\}\n.el \\\n\\{\\\n.\tnr hm 0\n.\tnr tm 0\n.\tpl 15i\n.\tnr bm 3i\n.\tnr fm 0.9i\n.\tde $f ..\n.\tti 0\n\\h\'|0.5i\'\\\\\\\\n%\\h\'|1.25i\'\\\\$2\\h\'|3i\'\\\\$1\n.\tbr\n...\n.\trm $h\n.\\}\n.bp\n.rs\n.sp 0.75i\n.rm ac\n..\n.if t .tm Line \\n(c. -- macro .ac will not work in TROFF -- request ignored.\n.if t .rm ac\n.de +c\n.if \\\\n(?A \\\n\\{\\\n.\tnr ch 0 1\n.\tpn 1\n.\tep\n.\taf % 1\n.\tbp\n.\\}\n.nr ?A 0\n.sp 1i\n.if \\\\n(.$ \\\n.\t$c "\\\\$1"\n..\n.nr c. \\n(_0\n',
'/usr/lib/me/chars.me':
'.nr _0 \\n(c.\n.\\"\t@(#)chars.me\t2.2\t8/29/80\n.\\" This version has had comments stripped; an unstripped version is available.\n.if n \\\n\\{\\\n.\tds #[ \\f1\n.\tds #] \\fP\n.\tds #h 0\n.\tds #v 0.8m\n.\tds #f 0.3m\n.\\}\n.if t \\\n\\{\\\n.\tds #[ \\&\n.\tds #] \\&\n.\tds #h ((1u-(\\\\\\\\n(.fu%2u))*0.13m)\n.\tds #v 0.6m\n.\tds #f 0\n.\\}\n.ds \' \\k_\\h\'-(\\\\n(.wu*8/10-\\*(#h)\'\\*(#[\\(aa\\h\'|\\\\n_u\'\\*(#]\n.ds ` \\k_\\h\'-(\\\\n(.wu*7/10-\\*(#h)\'\\*(#[\\(ga\\h\'|\\\\n_u\'\\*(#]\n.ds : \\k_\\h\'-(\\\\n(.wu*8/10-\\*(#h+0.1m+\\*(#f)\'\\v\'-\\*(#v\'\\*(#[\\z.\\h\'0.2m+\\*(#f\'.\\h\'|\\\\n_u\'\\v\'\\*(#v\'\\*(#]\n.ds ^ \\k_\\h\'-(\\\\n(.wu-\\*(#h-0.05m)\'\\*(#[^\\h\'|\\\\n_u\'\\*(#]\n.ds ~ \\k_\\h\'-(\\\\n(.wu-\\*(#h-0.05m)\'\\*(#[~\\h\'|\\\\n_u\'\\*(#]\n.ds , \\k_\\h\'-(\\\\n(.wu)\'\\*(#[,\\h\'|\\\\n_u\'\\*(#]\n.ds v \\k_\\h\'-(\\\\n(.wu*9/10-\\*(#h)\'\\v\'-\\*(#v\'\\*(#[\\s-4v\\s0\\v\'\\*(#v\'\\h\'|\\\\n_u\'\\*(#]\n.ds o \\k_\\h\'-(\\\\n(.wu+\\w\'\\(de\'u-\\*(#h)/2u\'\\v\'-0.4n\'\\*(#[\\z\\(de\\v\'0.4n\'\\h\'|\\\\n_u\'\\*(#]\n.ds qe \\*(#[\\v\'0.5m\'\\z\\(em\\v\'-0.65m\'\\z\\(em\\v\'-0.65m\'\\z\\(em\\v\'0.8m\'\\h\'0.3m\'|\\h\'-0.3m\'\\*(#]\n.ds qa \\*(#[\\h\'-0.24m\'\\z\\e\\h\'0.48m\'\\z\\(sl\\h\'-0.24m\'\\v\'-0.15m\'\\(em\\v\'0.15m\'\\*(#]\n.if t \\\n\\{\\\n.\tds qe \\s-2\\v\'0.45m\'\\z\\(em\\v\'-0.625m\'\\z\\(em\\v\'-0.625m\'\\(em\\v\'0.8m\'\\s0\\h\'-0.1m\'\\v\'-0.05m\'\\(br\\v\'0.05m\'\\h\'0.1m\'\n.\tds qa \\z\\e\\h\'0.35m\'\\z\\(sl\\h\'-0.33m\'\\v\'-0.3m\'\\s-4\\(em\\s0\\v\'0.3m\'\\h\'0.15m\'\n.\\}\n.if \\n($T \\\n\\{\\\n.\tds \' \\*(#[\\h\'-1\'\\(aa\\*(#]\n.\tds ` \\*(#[\\h\'-1\'\\(ga\\*(#]\n.\tds : \\&\n.\tds ^ \\*(#[\\h\'-1\'^\\*(#]\n.\tds ~ \\*(#[\\h\'-1\'~\\*(#]\n.\tds , \\*(#[\\h\'-1\',\\*(#]\n.\tds v \\&\n.\tds o \\&\n.\tds qe EXISTS\n.\tds qa FORALL\n.\\}\n.rm #[\n.rm #]\n.rm #h\n.rm #v\n.rm #f\n.nr c. \\n(_0\n',
'/usr/lib/me/deltext.me':
'.nr _0 \\n(c.\n.\\"\t@(#)deltext.me\t2.1\t8/18/80\n.\\" This version has had comments stripped; an unstripped version is available.\n.de (d\n.am |d )d\n.sp \\\\n(bsu\n..\n.de )d\n.if \\\\n# \\\n.\tnr $d +1\n.ds # [\\\\n($d]\\k#\n.rr #\n..\n.de pd\n.|d\n.rm |d\n.nr $d 1 1\n.ds # [1]\\k#\n..\n.nr c. \\n(_0\n',
'/usr/lib/me/eqn.me':
'.nr _0 \\n(c.\n.\\"\t@(#)eqn.me\t2.1\t8/18/80\n.\\" This version has had comments stripped; an unstripped version is available.\n.de EQ\n.ec\n.if !\\\\n(?e \\\n\\{\\\n.\tif "\\\\n(.z"|e" .tm Line \\\\n(c. -- Nested .EQ request\n.\t@D 1 "\\\\$1" "\\\\$2"\n.\t@C 2\n.\tdi |e\n.\\}\n.ls 1\n.in 0\n.nf\n..\n.de EN\n.br\n.ie "\\\\$1"C" \\\n\\{\\\n.\tnr ?e 1\n.\tsp \\\\n(esu\n.\\}\n.el \\\n\\{\\\n.\tnr ?e 0\n.\tdi\n.\tif \\\\n(dn \\\n.\t\t@q\n.\trm |e\n.\trm 10\n.\trm 11\n.\trm 12\n.\trm 13\n.\trm 14\n.\trm 15\n.\trm 16\n.\trm 17\n.\trm 18\n.\trm 19\n.\trm 20\n.\trm 21\n.\trm 22\n.\trm 23\n.\tev\n.\\}\n..\n.de @q\n.nr _Q \\\\n(dnu\n.ev\n.sp \\\\n(esu\n.@C 2\n.ie \\\\n(_d=1 \\\n.\tin (\\\\n(.lu+\\\\n($iu-\\\\n(dlu)/2u\n.el .ie \\\\n(_d=2 \\\n.\tin \\\\n($iu\n.el .ie \\\\n(_d=3 \\\n.\tin \\\\n(biu+\\\\n($iu\n.el .if \\\\n(_d=4 \\\n.\tin 0\n.if !"\\\\n(.z"" \\!.ne \\\\n(_Qu\n.ne \\\\n(_Qu+\\n(.Vu\n.mk _q\n.if !"\\\\*(|p"" \\\n\\{\\\n.\trs\n.\tsp (\\\\n(_Qu-\\\\n(.vu)/2u\n.\ttl """\\\\*(|p"\n.\trt \\\\n(_qu\n.\\}\n.|e\n.sp |\\\\n(_qu+\\\\n(_Qu\n.sp \\\\n(esu+\\\\n(.Lv-1v\n.rr _q\n.rr _Q\n..\n.nr c. \\n(_0\n',
'/usr/lib/me/float.me':
'.nr _0 \\n(c.\n.\\"\t@(#)float.me\t2.2\t2/26/81\n.\\" This version has had comments stripped; an unstripped version is available.\n.de (z\n.@D 4 \\\\$1 \\\\$2\n.@(\n.nr ?T 0\n..\n.de )z\n.sp \\\\n(zsu\n.@)\n.rr _0\n.if !\\\\n(?b \\\n.\tnr dn +(\\\\n(ppu*\\\\n($ru)/2u+\\\\n(zsu\n.nr dl -\\n(.H\n.ie ((\\\\n(dn+\\n(.V)>=\\\\n(.t):(\\\\n(?a):((\\\\n(dl>\\\\n($l)&(\\\\n($c>1)) \\\n\\{\\\n.\tnr ?a 1\n.\tif (\\\\n(dl>\\\\n($l)&(\\\\n($m>1) \\\n.\t\tnr ?w 1\n.\tds |x |t\n.\\}\n.el \\\n\\{\\\n.\tnr ?b 1\n.\tif (\\\\n(dl>\\\\n($l)&(\\\\n($m>1) \\\n.\t\tnr ?W 1\n.\tnr _b +\\\\n(dnu\n.\tch @f -\\\\n(_bu\n.\tds |x |b\n.\\}\n.da \\\\*(|x\n.nf\n.ls 1\n.nr ?k 1\n\\!.if \\\\\\\\n(nl>(\\\\\\\\n(tm+2v) .ne \\\\n(dnu-\\\\n(zsu\n.|k\\"\n.ec\n.nr ?k 0\n.rm |k\\"\n.da\n.in 0\n.ls 1\n.xl \\\\n($lu\n.ev\n..\n.de @k\n.ev 1\n.nf\n.ls 1\n.in 0\n.sp \\\\n(zsu\n.\\\\$1\n.ec\n.br\n.rm \\\\$1\n.ev\n.nr ?T 0\n..\n.nr c. \\n(_0\n',
'/usr/lib/me/footnote.me':
'.nr _0 \\n(c.\n.\\"\t@(#)footnote.me\t2.6\t3/10/86\n.\\" This version has had comments stripped; an unstripped version is available.\n.de (f\n.ec\n.if "\\\\n(.z"|f" .tm Line \\\\n(c. -- Illegal footnote nesting\n.ie "\\\\n(.z"" \\\n\\{\\\n.\tnr _D \\\\n(dn\n.\tnr _0 1v+\\\\n(nlu\n.\tev 2\n.\tda |f\n.\tin 0\n.\txl \\\\n($lu-\\\\n(fuu\n.\t@F \\\\n(ff\n.\tsz \\\\n(fp\n.\tvs \\\\n(.su*\\\\n($Ru\n.\tif !\\\\n(?f \\\n\\{\\\n.\t\tnr _b +1v\n.\t\t$s\n.\t\\}\n.\tbr\n.\tif \\\\n(.p-\\\\n(_b-\\\\n(_0-\\\\n(.h-1v-\\\\n(fs<0 \\\n\\{\\\n.\t\tda\\"\n.\t\tbc\n.\t\tif !\\\\n(?f \\\n.\t\t\trm |f\n.\t\tda |f\n.\t\tin 0\n.\t\txl \\\\n($lu-\\\\n(fuu\n.\t\t@F \\\\n(ff\n.\t\tsz \\\\n(fp\n.\t\tvs \\\\n(.su*\\\\n($Ru\n.\t\tif !\\\\n(?f \\\n.\t\t\t$s\n.\t\tbr\n.\t\\}\n.\trr _0\n.\tsp \\\\n(fsu\n.\tnr ?f 1\n.\tfi\n.\tif !"\\\\$1"_" \\\n.\t\tti \\\\n(fiu\n.\\}\n.el \\\n\\{\\\n.\tev 2\n\\!.(f \\\\$1\n.\\}\n..\n.de )f\n.ie "\\\\n(.z"|f" \\\n\\{\\\n.\tif \\\\n* \\\n.\t\tnr $f +1\n.\tds * \\\\*[\\\\n($f\\\\*]\\k*\n.\trr *\n.\tin 0\n.\tda\n.\tev\n.\tif \\\\n(_w<\\\\n(dl \\\n.\t\tnr _w \\\\n(dl\n.\tnr _b +\\\\n(dn\n.\tch @f -\\\\n(_bu\n.\tif \\\\n(.p-\\\\n(_b<=\\\\n(nl \\\n.\t\tch @f \\\\n(nlu+\\n(.Vu\n.\tnr dn _D\n.\trr _D\n.\\}\n.el \\\n\\{\\\n.\tbr\n\\!.)f\n.\tev\n.\\}\n..\n.if \\n(ff<=0 \\\n.\tnr ff 1\n.if \\n(fp<=0 \\\n.\tnr fp 8\n.nr c. \\n(_0\n',
'/usr/lib/me/index.me':
'.nr _0 \\n(c.\n.\\"\t@(#)index.me\t2.8\t3/19/81\n.\\" This version has had comments stripped; an unstripped version is available.\n.de (x\n.ds |X x\n.if \\\\n(.$>0 \\\n.\tds |X \\\\$1\n.ie !"\\\\n(.z"" \\\n\\{\\\n.\tev 2\n\\!.(x \\\\*(|X\n.rm |X\n.\\}\n.el \\\n\\{\\\n.\tam %\\\\*(|X )x\n.\tsp \\\\n(xsu\n.\tti -\\\\n(piu\n.\\}\n..\n.de )x\n.ie "\\\\n(.z"" \\\n\\{\\\n.\tds |x \\\\n%\n.\tif \\\\n(.$>0 \\\n.\t\tds |x \\\\$1\n.\tif "\\\\*(|x"_" \\\n.\t\tig ..\n.\tam %\\\\*(|X ..\n.\tif \\w"\\\\$2">(\\\\n(.l-\\\\n(.i-\\\\n(.k) \\\n.\t\tti +\\\\n(xuu\n\\\\\\\\a\\\\\\\\t\\\\$2\\\\*(|x\n...\n.\trm |x\n.\trm |X\n.\\}\n.el \\\n\\{\\\n\\!.)x \\\\$1 \\\\$2\n.\tbr\n.\tev\n.\\}\n..\n.de xp\n.br\n.@C 2\n.ls 1\n.vs \\\\n(.su*\\\\n($Ru\n.fi\n.in +\\\\n(piu\n.ds |X x\n.if \\\\n(.$>0 \\\n.\tds |X \\\\$1\n.xl -(\\\\n(xuu+\\w\'...\'u)\n.di |x\n.%\\\\*(|X\n.br\n.di\n.rm %\\\\*(|X\n.xl \\\\n($lu\n.rm |X\n.ev\n.nf\n.in 0\n.ta \\\\n(.lu-\\\\n(xuuR \\\\n(.luR\n.|x\n.fi\n.in\n.rm |x\n..\n.if \\n(xu<=0 \\\n.\tnr xu 0.5i\n.nr c. \\n(_0\n',
'/usr/lib/me/local.me':
'.nr _0 \\n(c.\n.\\" this file may contain local macros, which are initialized with\n.\\" the ".lo" request.  All macros and number registers in this file\n.\\" should be named ".*X", where X is any letter (upper or lower case)\n.\\" or digit, to avoid naming conflicts.\n.\\"\n.\\"\t@(#)local.me\t2.1\t8/18/80\n.\\" This version has had comments stripped; an unstripped version is available.\n.nr c. \\n(_0\n',
'/usr/lib/me/null.me':
'.\\"\t@(#)null.me\t2.1\t8/18/80\n.\\" This version has had comments stripped; an unstripped version is available.\n.cc .\n',
'/usr/lib/me/refer.me':
'.nr _0 \\n(c.\n.\\"\t@(#)refer.me\t2.2\t8/17/84\n.\\" This version has had comments stripped; an unstripped version is available.\n.de ][\n.if \\\\$1>5 .tm Bad arg to []\n.[\\\\$1\n..\n.de [0\n.(f\n.ip "\\\\*([F.\\0"\n.if !"\\\\*([A"" \\\\*([A,\n.if !"\\\\*([T"" \\\\f2\\\\*([T\\\\f1\\c\n.if !"\\\\*([T"" .if !"\\\\*([O"" ,\\ \n.ie !"\\\\*([O"" \\\\*([O\n.el .if !"\\\\*([T"" \\&.\n.if !"\\\\*([D"" \\\\*([D.\n.@p\n.)f\n..\n.de [1\n.(f\n.ip "\\\\*([F.\\0"\n\\\\*([A,\n.if !"\\\\*([T"" \\\\*(lq\\\\*([T,\\\\*(rq\n.if "\\\\*([V"" \\\\f2\\\\*([J\\\\f1,\n.if !"\\\\*([V"" \\\\f2\\\\*([J\\\\f1\n.if !"\\\\*([V"" .if n Vol.\\&\n.if !"\\\\*([V"" \\\\f3\\\\*([V\\\\f1\\c\n.if !"\\\\*([N"" (\\\\*([N)\\c\n.if !"\\\\*([P"" \\\n\\{\\\n.\tie \\\\n([P>0 \\ pp.\\&\n.\tel \\ p.\\&\n\\\\*([P\n.\\}\n.if !"\\\\*([I"" .if "\\\\*([R"" \\\\*([I,\n(\\\\*([D).\n.if !"\\\\*([O"" \\\\*([O\n.)f\n..\n.de [2\n.(f\n.ip "\\\\*([F.\\0"\n\\\\*([A, \\\\f2\\\\*([T,\\\\f1\n\\\\*([I\\c\n.if !"\\\\*([C"" , \\\\*([C\\c\n (\\\\*([D).\n.if !"\\\\*([G"" Gov\'t. ordering no. \\\\*([G\n.if !"\\\\*([O"" \\\\*([O\n.)f\n..\n.de [3\n.(f\n.ip "\\\\*([F.\\0"\n\\\\*([A, \\\\*(lq\\\\*([T,\\\\*(rq\n.if !"\\\\*([P"" pp. \\\\*([P\nin \\\\f2\\\\*([B\\\\f1, \\c\n.if !"\\\\*([E"" ed. \\\\*([E,\\c\n.if !"\\\\*([I"" \\\\*([I\\c\n.if !"\\\\*([C"" ,  \\\\*([C\\c\n (\\\\*([D).\n.if !"\\\\*([O"" \\\\*([O\n.)f\n..\n.de [4\n.(f\n.ip "\\\\*([F.\\0"\n\\\\*([A, \\\\*(lq\\\\*([T,\\\\*(rq\n\\\\*([R\\c\n.if !"\\\\*([G"" \\& (\\\\*([G)\\c\n.if !"\\\\*([I"" ,  \\\\*([I\\c\n.if !"\\\\*([C"" ,  \\\\*([C\\c\n (\\\\*([D).\n.if !"\\\\*([O"" \\\\*([O\n.)f\n..\n.de [5\n.(f\n.ip "\\\\*([F.\\0"\n\\\\*([A, \\\\f2\\\\*([T\\\\f1,\n.ie \\\\n(TN \\\\*([M.\n.el Bell Laboratories internal memorandum (\\\\*([D).\n.)f\n..\n.de ]<\n.$p References\n.lp\n.rm (f )f\n..\n.de ]>\n.sp\n..\n.de ]-\n.rm [V [P [A [T [N [C [B [O [R [I [E [D\n..\n.nr c. \\n(_0\n',
'/usr/lib/me/sh.me':
'.nr _0 \\n(c.\n.\\"\t@(#)sh.me\t2.4\t3/27/86\n.\\" This version has had comments stripped; an unstripped version is available.\n.de sh\n.fi\n.if (\\\\n(si>0)&(\\\\n(si<1n) \\\n.\tnr si \\\\n(sin\n.ce 0\n.@d "\\\\$1" +1 \\\\$3 \\\\$4 \\\\$5 \\\\$6 \\\\$7 \\\\$8\n.if !"\\\\$2"_" \\\n\\{\\\n.\tds |n \\&\\\\$2\n.\t$p "\\\\*(|n" "\\\\*($n" \\\\n($0\n.\t$0 "\\\\*(|n" "\\\\*($n" \\\\n($0\n.\trm |n\n.\\}\n.nr $p 0 1\n..\n.de @d\n.if !""\\\\$1" \\\n.\tnr $0 \\\\$1\n.if \\\\n($0&(\\\\n(.$>1) \\\n.\tnr $\\\\n($0 \\\\$2\n.ds $n \\&\\"\n.ie \\\\n($0>=1 \\\n\\{\\\n.\tif \'\\\\n($1\'0\' \\\n.\t\tnr $1 1\n.\tif (\\\\n(.$>=3) .if !"\\\\$3"-" \\\n.\t\tnr $1 \\\\$3\n.\tas $n \\\\n($1\n.\\}\n.el \\\n.\tnr $1 0\n.ie \\\\n($0>=2 \\\n\\{\\\n.\tif \'\\\\n($2\'0\' \\\n.\t\tnr $2 1\n.\tif (\\\\n(.$>=4) .if !"\\\\$4"-" \\\n.\t\tnr $2 \\\\$4\n.\tas $n .\\\\n($2\n.\\}\n.el \\\n.\tnr $2 0\n.ie \\\\n($0>=3 \\\n\\{\\\n.\tif \'\\\\n($3\'0\' \\\n.\t\tnr $3 1\n.\tif (\\\\n(.$>=5) .if !"\\\\$5"-" \\\n.\t\tnr $3 \\\\$5\n.\tas $n .\\\\n($3\n.\\}\n.el \\\n.\tnr $3 0\n.ie \\\\n($0>=4 \\\n\\{\\\n.\tif \'\\\\n($4\'0\' \\\n.\t\tnr $4 1\n.\tif (\\\\n(.$>=6) .if !"\\\\$6"-" \\\n.\t\tnr $4 \\\\$6\n.\tas $n .\\\\n($4\n.\\}\n.el \\\n.\tnr $4 0\n.ie \\\\n($0>=5 \\\n\\{\\\n.\tif \'\\\\n($5\'0\' \\\n.\t\tnr $5 1\n.\tif (\\\\n(.$>=7) .if !"\\\\$7"-" \\\n.\t\tnr $5 \\\\$7\n.\tas $n .\\\\n($5\n.\\}\n.el \\\n.\tnr $5 0\n.ie \\\\n($0>=6 \\\n\\{\\\n.\tif \'\\\\n($6\'0\' \\\n.\t\tnr $6 1\n.\tif (\\\\n(.$>=8) .if !"\\\\$8"-" \\\n.\t\tnr $6 \\\\$8\n.\tas $n .\\\\n($6\n.\\}\n.el \\\n.\tnr $6 0\n..\n.de sx\n.ce 0\n.ul 0\n.nr _0 \\\\n($0-1\n.if \\\\n(.$ .nr _0 +1\n.if \\\\n(.$ .nr _0 \\\\$1\n.@d \\\\n(_0\n.rr _0\n.$p "" "" \\\\n($0\n.nr $p 0 1\n..\n.de uh\n.$p "\\\\$1"\n.$0 "\\\\$1"\n..\n.if \\n(sf<=0 \\\n.\tnr sf 8\n.if \\n(sp<=0 \\\n.\tnr sp 10\n.if \\n(ss<=0 \\\n.\tnr ss 12p\n.if \\n(si<=0 \\\n.\tnr si 0\n.nr c. \\n(_0\n',
'/usr/lib/me/tbl.me':
'.nr _0 \\n(c.\n.\\"\t@(#)tbl.me\t2.2\t4/27/85\n.\\" This version has had comments stripped; an unstripped version is available.\n.de TS\n.sp \\\\n(bsu\n.@C 1\n.fi\n.if "\\\\$1"H" \\\n\\{\\\n.\tdi |h\n.\tnr ?T 1\n.\\}\n.ls 1\n.ch @f -(\\\\n(_bu+1v)\n..\n.de TH\n.nr T. 0\n.T# 0\n.di\n.nr _i \\\\n(.i\n.in 0\n.|h\n.in \\\\n(_iu\n.rr _i\n.mk #T\n..\n.de TE\n.nr ?T 0\n.ch @f -\\\\n(_bu\n.ev\n.sp \\\\n(bsu+\\\\n(.Lv-1v\n.re\n.rr 31\n.rr 32\n.rr 33\n.rr 34\n.rr 35\n.rr 36\n.rr 37\n.rr 38\n.rr 39\n.rr 40\n.rr 41\n.rr 42\n.rr 43\n.rr 44\n.rr 45\n.rr 46\n.rr 47\n.rr 48\n.rr 49\n.rr 50\n.rr 51\n.rr 52\n.rr 53\n.rr 54\n.rr 55\n.rr 56\n.rr 57\n.rr 58\n.rr 59\n.rr 60\n.rr 61\n.rr 62\n.rr 63\n.rr 64\n.rr 65\n.rr 66\n.rr 67\n.rr 68\n.rr 69\n.rr 70\n.rr 71\n.rr 72\n.rr 73\n.rr 74\n.rr 75\n.rr 76\n.rr 77\n.rr 78\n.rr 79\n.rr 80\n.rr 81\n.rr 82\n.rr 83\n.rr 84\n.rr 85\n.rr 86\n.rr 87\n.rr 88\n.rr 89\n.rr 90\n.rr 91\n.rr 92\n.rr 93\n.rr 94\n.rr 95\n.rr 96\n.rr 97\n.rr 98\n.rr 99\n.rr #I\n.rr #T\n.rr #a\n.rr ##\n.rr #-\n.rr #^\n.rr T.\n..\n.nr c. \\n(_0\n',
'/usr/lib/me/thesis.me':
'.nr _0 \\n(c.\n.\\"  Setup for thesis.\n.\\"\tThis file should be modified to keep up with the standard\n.\\"\tfor a doctoral thesis at Berkeley.  Other macros which may\n.\\"\tbe useful for a thesis are defined here.\n.\\"\t@(#)thesis.me\t2.1\t8/18/80\n.\\" This version has had comments stripped; an unstripped version is available.\n.nr tf 1\n.he \'\'\'%\'\n.if n .if \\n(_o \\\n.\tpo 1.5i\n.if t .po 1.125i\n.ll 5.75i\n.if n .if 1n=0.1i \\\n.\tll 5.8i\n.m1 1i\n.nr ?t 1\n.ls 2\n.nr c. \\n(_0\n'};

/* ---------- nroff's tables: the terminals (term/tab37.c, tablpr.c: their widths, motions and the codes of each character from
   040 on), the names of its special characters (ntab.c), the hyphenation digrams (hytab.c) and suffixes (suftab.c) ---------- */
var TERMS={'37':{n:[0,0,24,20,40,24,24,20,24],s:['','','\x0a','\x1b8','\x1b9','\x1b7','','','','','','','',''],
 code:['\x01 ','\x01!','\x01"','\x01#','\x01$','\x01%','\x01&','\x01\'','\x01(','\x01)','\x01*','\x01+','\x01,','\x01-','\x01.','\x01/','\x810','\x811','\x812','\x813','\x814','\x815','\x816','\x817','\x818','\x819','\x01:','\x01;','\x01<','\x01=','\x01>','\x01?','\x01@','\x81A','\x81B','\x81C','\x81D','\x81E','\x81F','\x81G','\x81H','\x81I','\x81J','\x81K','\x81L','\x81M','\x81N','\x81O','\x81P','\x81Q','\x81R','\x81S','\x81T','\x81U','\x81V','\x81W','\x81X','\x81Y','\x81Z','\x01[','\x01\\','\x01]','\x01^','\x01_','\x01`','\x81a','\x81b','\x81c','\x81d','\x81e','\x81f','\x81g','\x81h','\x81i','\x81j','\x81k','\x81l','\x81m','\x81n','\x81o','\x81p','\x81q','\x81r','\x81s','\x81t','\x81u','\x81v','\x81w','\x81x','\x81y','\x81z','\x01{','\x01|','\x01}','\x01~','\x00\x00','\x01-','\x01o\x08+','\x02[]','\x01-','\x01_','\x031/4','\x031/2','\x033/4','\x01-','\x82fi','\x82fl','\x82ff','\x83ffi','\x83ffl','\x01\x1b8o\x1b9','\x01|\x08-','\x00\x00','\x01\'','\x01\'','\x01`','\x01_','\x01/','\x00\x00','\x01 ','\x81\x0eA\x0f','\x81\x0eB\x0f','\x81\x0e\\\x0f','\x81\x0eD\x0f','\x81\x0eS\x0f','\x81\x0eQ\x0f','\x81\x0eN\x0f','\x81\x0eO\x0f','\x81i','\x81k','\x81\x0eL\x0f','\x81\x0eM\x0f','\x81\x0e@\x0f','\x81\x0eX\x0f','\x81o','\x81\x0eJ\x0f','\x81\x0eK\x0f','\x81\x0eY\x0f','\x81\x0eI\x0f','\x81v','\x81\x0eU\x0f','\x81x','\x81\x0eV\x0f','\x81\x0eC\x0f','\x81\x0eG\x0f','\x81\x0eW\x0f','\x81\x0eT\x0f','\x81\x0eE\x0f','\x00\x00','\x81\x0eP\x0f','\x81\x0eR\x0f','\x00\x00','\x81Y','\x81\x0eF\x0f','\x81\x0eH\x0f','\x81\x0eZ\x0f','\x00\x00','\x00\x00','\x00\x00','\x01>\x08_','\x01<\x08_','\x01=\x08_','\x01-','\x01=\x08~','\x01\x1b9~\x1b8','\x01=\x08/','\x02->','\x02<-','\x01|\x08^','\x00\x00','\x01=','\x01x','\x01/','\x01+\x08_','\x01U','\x00\x00','\x00\x00','\x00\x00','\x00\x00','\x00\x00','\x02oo','\x01\x0e]\x0f','\x01\x0e[\x0f','\x01\x0e_\x0f','\x01\x0e^\x0f','\x00\x00','\x00\x00','\x00\x00','\x01+','\x01\x1b8r\x1b9','\x01\x1b8c\x1b9','\x01|','\x01c\x08/','\x01|\x08=','\x02=>','\x02<=','\x01*','\x00\x00','\x01|','\x01O','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|']},
'lpr':{n:[0,0,24,40,40,24,24,20,24],s:['','','\x0a','','','','','','','','','','',''],
 code:['\x01 ','\x01!','\x01"','\x01#','\x01$','\x01%','\x01&','\x01\'','\x01(','\x01)','\x01*','\x01+','\x01,','\x01-','\x01.','\x01/','\x810','\x811','\x812','\x813','\x814','\x815','\x816','\x817','\x818','\x819','\x01:','\x01;','\x01<','\x01=','\x01>','\x01?','\x01@','\x81A','\x81B','\x81C','\x81D','\x81E','\x81F','\x81G','\x81H','\x81I','\x81J','\x81K','\x81L','\x81M','\x81N','\x81O','\x81P','\x81Q','\x81R','\x81S','\x81T','\x81U','\x81V','\x81W','\x81X','\x81Y','\x81Z','\x01[','\x01\\','\x01]','\x01^','\x01_','\x01`','\x81a','\x81b','\x81c','\x81d','\x81e','\x81f','\x81g','\x81h','\x81i','\x81j','\x81k','\x81l','\x81m','\x81n','\x81o','\x81p','\x81q','\x81r','\x81s','\x81t','\x81u','\x81v','\x81w','\x81x','\x81y','\x81z','\x01{','\x01|','\x01}','\x01~','\x00','\x01-','\x01o\x08+','\x02[]','\x01-','\x01_','\x031/4','\x031/2','\x033/4','\x01-','\x82fi','\x82fl','\x82ff','\x83ffi','\x83ffl','\x00\x00','\x01|\x08-','\x01s\x08S','\x01\'','\x01\'','\x01`','\x01_','\x01/','\x00','\x01 ','\x81o\x08(','\x818\x08|','\x81>\x08/','\x81d\x08`','\x81C\x08-','\x00\x00','\x81n','\x81o\x08-','\x81i','\x81k','\x81,\x08\\','\x81u','\x81v','\x00\x00','\x81o','\x82i\x08~i\x08~','\x81p','\x81o\x08~','\x81i\x08~','\x81u','\x81o\x08|','\x81x','\x81u\x08|','\x81w','\x81I\x08~','\x82/\x08_\\\x08_','\x81O\x08-','\x82/\\','\x81=\x08_','\x82TT','\x81>\x08_\x08~','\x00','\x81Y','\x81O\x08|','\x81U\x08|','\x81O\x08_','\x01v\x08/','\x00\x00','\x01~','\x01>\x08_','\x01<\x08_','\x01=\x08_','\x01-','\x01~\x08_','\x01~','\x01=\x08/','\x02->','\x02<-','\x01|\x08^','\x01|\x08v','\x01=','\x01x','\x01:\x08-','\x01+\x08_','\x02(\x08~)\x08~','\x02(\x08_)\x08_','\x02(=','\x02=)','\x02(=\x08_','\x02=\x08_)','\x02oo','\x01o\x08`','\x02\\\x08~/\x08~','\x00\x00','\x00\x00','\x02oc','\x01O\x08/','\x01<\x08-','\x01+','\x03(R)','\x03(C)','\x01|','\x01c\x08/','\x01|\x08=','\x02=>','\x02<=','\x01*','\x00\x00','\x01|','\x01O','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|','\x01|']}};
var CHTAB='hybusqemru141234mififlffFiFldedgscfmaagaulsl*a*b*g*d*e*z*y*h*i*k*l*m*n*c*o*p*r*s*t*u*f*x*q*w*A*B*G*D*E*Z*Y*H*I*K*L*M*N*C*O*P*R*S*T*U*F*X*Q*Wsrtsrn>=<===~=ap!=-><-uadaeqmudi+-cucasbspibipifpdgrnoisptesmoplrgcobrctddrhlh**bsorciltlbrtrblkrkbvlfrflcrc',CHCODE=[128,129,130,131,132,133,134,135,194,137,138,139,140,141,142,143,144,145,146,147,148,149,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,65,66,176,177,69,90,72,178,73,75,179,77,78,180,79,181,80,182,84,184,185,88,186,187,188,189,190,191,192,193,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242];
var BXH=[48,0,32,0,32,0,0,32,0,0,32,0,32];
var HXX=[6,34,33,83,17,20,51,34,2,35,17,1,18,96,0,128,3,176,6,0,112,7,0,96,0,208,144,0,112,5,160,8,0,64,6,0,128,0,208,160,0,80,3,96,0,0,160,8,0,144,0,112,34,19,33,32,32,18,35,33,24,52,17,0,33,64,0,96,0,144,6,0,96,3,0,128,0,0,128,0,80,2,144,8,0,112,6,0,96,0,208,16,0,16,0,16,0,0,16,0,0,16,0,0,35,115,53,36,18,35,68,34,49,102,49,0,7,64,0,96,0,32,0,0,64,0,0,80,0,0,96,0,32,9,48,4,1,80,3,0,96,0,32,128,0,64,0,96,0,0,96,0,0,96,0,160,128,0,96,0,112,0,0,144,0,0,96,0,160,128,0,96,0,112,0,0,144,0,0,48,0,160,17,35,33,81,32,19,34,3,98,34,49,1,18,80,0,96,8,96,8,0,96,2,0,80,0,80,0,0,0,0,240,0,0,0,0,0,112,0,0,64,0,32,5,80,0,0,64,0,0,48,0,96,96,32,64,1,160,33,0,162,0,2,96,0,64,160,0,80,2,128,0,0,208,7,0,160,0,224,65,17,33,16,32,5,34,81,2,17,129,0,16,112,0,64,0,96,0,0,112,6,0,144,0,96,96,0,16,1,16,0,0,64,1,0,192,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,70,33,32,103,32,0,51,33,1,66,112,2,2,192,0,32,15,96,15,0,160,0,0,96,0,80];
var BXXH=[5,104,107,50,50,166,106,87,102,131,200,15,134,64,0,80,0,96,0,0,64,0,0,80,0,48,64,0,32,0,48,0,0,48,0,0,144,0,32,64,0,80,0,128,0,0,64,0,0,96,0,48,35,98,38,96,50,103,136,89,38,70,166,15,73,48,0,16,0,48,0,0,32,0,0,64,0,0,48,0,32,0,32,0,0,32,0,0,64,0,32,64,0,64,0,64,0,0,32,0,0,64,0,96,54,37,101,96,0,56,255,24,88,67,3,15,6,32,0,32,0,16,0,0,32,0,0,64,0,0,128,0,16,0,96,0,0,80,0,0,80,0,32,80,0,32,0,48,0,0,48,0,0,112,0,32,80,0,32,0,80,0,0,32,0,0,112,0,32,80,0,16,0,96,0,0,80,0,0,96,0,32,41,86,104,96,48,136,102,6,6,117,3,15,164,80,0,32,0,112,0,0,96,0,0,48,0,96,0,0,0,0,0,0,0,0,0,0,0,0,0,96,0,96,0,48,0,0,64,0,0,96,0,16,80,0,16,0,48,0,0,48,0,0,48,0,32,96,0,16,0,64,0,0,96,0,0,96,0,16,56,85,41,114,80,69,86,68,6,36,0,15,42,96,0,16,0,96,0,0,48,0,0,48,0,32,16,0,0,0,16,0,0,0,0,0,0,0,48,96,0,112,0,128,0,0,96,0,0,0,0,160,53,34,48,128,0,136,146,102,6,132,144,10,3,160,0,16,0,80,0,0,128,0,0,128,0,160];
var XXH=[37,104,108,114,34,166,136,103,106,67,152,15,134,64,0,32,0,96,0,0,64,0,17,80,15,48,64,0,32,2,96,208,0,48,0,1,144,15,32,64,1,80,1,161,0,0,64,0,16,96,15,48,19,114,38,98,18,135,136,89,42,70,168,15,72,48,0,34,0,112,0,0,32,0,138,64,15,0,96,0,32,2,96,0,0,80,0,32,80,15,32,64,0,64,0,96,1,17,96,0,38,64,15,96,54,37,21,129,16,88,102,24,88,67,21,15,6,64,0,32,0,16,0,0,32,0,0,128,15,0,128,0,16,1,96,0,0,96,0,0,80,15,32,80,22,34,16,96,113,34,99,0,18,114,15,32,81,34,48,16,96,128,0,83,0,17,144,15,33,81,34,48,80,96,128,0,83,0,17,112,15,33,41,86,104,97,48,136,102,54,22,117,22,15,167,80,0,32,3,112,0,0,96,0,17,64,15,96,0,0,0,0,128,0,0,0,0,0,0,15,0,97,19,82,32,112,99,34,98,0,39,99,15,16,80,0,32,6,96,48,0,97,0,22,64,15,32,96,0,16,7,64,0,0,96,0,1,96,15,16,72,85,41,114,80,85,87,68,6,68,0,15,42,96,0,32,0,112,0,0,96,0,0,48,15,0,32,5,16,0,32,203,153,24,0,96,0,15,46,96,0,112,0,128,0,0,96,0,0,0,15,160,53,34,48,32,0,134,153,102,6,148,144,15,4,160,0,16,0,96,0,0,144,0,0,128,15,97];
var XHX=[26,102,34,71,62,66,34,102,130,40,6,0,41,30,255,47,11,47,246,255,47,1,255,47,0,32,31,255,16,0,64,18,255,47,242,78,64,0,15,47,255,47,25,95,243,255,31,242,184,63,0,79,60,98,10,158,62,85,51,117,225,38,39,0,20,16,15,61,255,32,1,255,15,1,132,16,0,32,47,15,47,224,96,242,204,79,3,194,64,0,47,47,239,63,15,64,246,204,47,226,230,31,0,48,170,101,58,111,255,117,51,54,116,40,243,0,242,0,0,16,0,16,0,0,15,0,0,16,0,0,79,15,159,255,128,236,85,72,4,175,0,0,192,47,247,44,239,111,142,204,76,143,235,43,0,47,63,139,63,63,127,207,255,76,255,234,63,0,62,63,139,63,63,111,127,255,44,255,234,79,0,61,85,152,53,142,47,54,51,39,229,86,9,0,27,47,255,41,240,80,241,187,46,1,174,47,0,48,0,0,0,0,0,0,0,0,0,0,0,0,0,62,200,46,200,95,124,187,45,221,182,27,0,109,63,111,47,240,47,51,34,20,63,134,16,0,32,47,31,63,240,64,245,255,31,242,126,40,0,22,119,102,34,74,63,72,50,172,246,42,255,0,115,48,0,32,0,80,0,255,48,10,0,31,0,175,31,154,111,241,32,3,85,8,1,174,0,0,224,255,255,255,255,255,255,255,255,255,255,255,15,191,171,205,175,142,255,134,102,198,249,86,154,0,4,47,10,64,240,112,240,0,32,0,15,111,0,126];
var SUFTAB=['\x02\xf4\x02\xf3\x03\xf4r\x03\xe4r\x03\xe2r\x02\xf0\x02\xee\x02\xed\x03\xf0l\x02\xec\x02\xeb\x03\xf4h\x03\xf3h\x02\xe7\x02\xe4\x02\xe3\x02\xe2\x00',null,'\x04et\xe9\x07al\xe9s\xf4i\x04s\xf4i\x04p\xf4i\x05\xecyt\xe9\x04ot\xe9\x05an\xf4i\x04n\xf4i\x04c\xf4i\x04at\xe9\x04h\xeei\x03n\xe9\x03m\xe9\x04l\xeci\x04b\xeci\x04\xe3li\x03l\xe9\x03h\xe9\x03f\xe9\x03d\xe9\x03\xe2i\x03a\xe9\x03\xeda\x03i\xe1\x00','\x04\xf7or\x04\xecor\x04\xe6or\x04\xf9ar\x04\xf7ar\x05\xe7uar\x04\xf4ar\x05\xe2oar\x04\xeear\x05\xeciar\x04\xe9ar\x04\xe7ar\x04\xe2ar\x03\xf2o\x04\xf7oo\x04\xe8oo\x04\xedon\x04\xf4en\x05\xf3tan\x04\xecan\x04\xe8an\x04\xe8ol\x04\xe6ol\x05\xe6iel\x03\xf6i\x03\xe3i\x04\xf3ai\x04\xedai\x04t\xf4e\x03t\xe5\x04\xe4re\x04\xe3re\x04\xe2re\x05v\xe5le@\x04al\xe5`\x03\xe5e \x05ed\xe4e\x04d\xe4e \x04ed\xe5\x03d\xe5\x05\xe4uce\xc0\x02e\x05\xf3tea\x04\xe8ea\x00','\x05ar\xe9z\x05an\xe9z\x05al\xe9z\x06\xe1rd\xe9z\x05\xf3elv\x05\xebniv\x05\xeciev@\x03\xf1u\x07on\xf4in\xf5\x03\xeeu\x03\xe4u\xc0\x02u\xc0\x05quat\x04u\xe1t\x05\xf3tat\x04\xf4at\x06\xf4or\xe1t\x05en\xe1t\x04\xedat\x05\xe8ous\x05\xe3los\x04i\xefs\x04\xf7is\x05as\xf5r \x04\xf3ur\x06\xe6ig\xf5r \x03\xf4r\x05\xf3tor\x04\xe6or\x05\xf7her\x06\xf3pher\x03\xe4r\x03\xe3r\x03\xe2r\x05\xf3cop\x04y\xefn\x05\xf3ton\x05\xf0hon\x04\xe7on\x04e\xefn \x04\xe5nn \x05a\xf2in\x05\xe3lin\x04\xecin\x07\x80rou\x80tin\x04\xf3om\x04\xe3om\x04\xf4im\x03\xfal\x03\xf4l\x03\xf3l\x03\xf0l\x05\xf6ill\x04ck\xec\x03\xebl\x03\xe7l\x03\xe6l\x03\xe4l\x03\xe3l\x05\xf0a\xe2l\x05fa\xe2l\x05\xe3a\xe2l\x06\xf3tabl\x04\xe1bl\x03\xe2l\x04\xe4al\x04\xedal\x04\xf3al\x04\xecik\xe0\x05g\xf5ag\x05\xf2iag\x05er\xe1g\x04m\xe1g\x04k\xe1g\x04d\xe1g\x04\xf7if\x05\xebnif\x03\xf3e\x04\xe6re\xe0\x02e\x04\xf7id\x04\xf4id\x04\xf3id\x06\xf1uenc\x07\xe6lu\xe5nc \x06es\xe5nc\x06er\xe5nc\x05i\xe5nc \x05\xf3anc\x06er\xe1nc\x06ar\xe1nc\x05\xeeanc\x07\xe2al\xe1nc\x05i\xe1nc\x07\xeaus\xf4ic\x05\xf3tic\x05\xf0iec\x05\xf0lac\xe0\x01\x00','\x03\xeff\x05\xf0roo\x04\xf3el\x03\xf2i \x04\xecie\x00','\x03\xeco\x04\xecon\x05t\xf4in\x06\xf3trin\x05r\xf2in\x05p\xf0in\x05n\xeein\x05m\xedin\x05l\xecin\x05\xfalin\x05\xf4lin \x05s\xecin\x05r\xecin\x05\xf0lin\x06n\xeblin\x05k\xecin\x05\xe7lin\x05\xe6lin\x05\xe4lin\x05\xe3lin\x05\xe2lin\x06y\xf4hin\x07eeth\xe9n\x06e\xf4hin\x05g\xe7in\x05d\xe4in\x05b\xe2in\x03\xe9n\x00','\x05\xedout\x05\xf7ort\x04\xf7it\x05t\xf4is\x05e\xf4is\x05p\xf0is\x05r\xeeis\x05n\xeeis\x05\xf0lis\x05\xe7uis\x05\xe7lis\x05b\xecis\x05g\xe7is\x05d\xe4is\x03\xe9s\x05\xe7rap\x07\xe2or\xefug\x05\xe2urg\x04\xf6ic\x03\xeea\x03\xeca\x04\xedi\xe1\x00','\x03\xf4r\x03\xe3h\x80\x03if\x80\x03ed\x05\xe1sci\x04\xf3em\x00',null,'\x04\xf7or\x04\xedar\x04\xe2oo\x04\xf7al\x05\xe3rac\x04\xe2ac\x00','\x03\xe6u\x05s\xf7el\x04\xf4el\x05\xf3hel\x05\xf3tal\x04\xf3ta\x04\xe2al\x04\xe3al\x03v\xe5\x03u\xe5\x03k\xe5\x04th\xe5\x05tch\xe5\x03a\xe5`\x04\xf1ua \x03u\xe1\x03\xf4a\x04ur\xe1 \x05g\xef\xeea\x04on\xe1\x03\xeea\x04\xf4ia\x04\xf3ia \x05\xf4ri\xe1\x04ri\xe1\x04\xeei\xe1\x04\xe4i\xe1\x04\xe3ia\x03\xe7a\x04\xedea \x04\xf2ea\x06c\xf4i\xe3a\x05\xf3i\xe3a\x04\xe9\xe3a\x03\xe3a\x03\xe2a\x06\xeeo\xedi\xe1\x00','\x03\xeeu\x05o\xf2i\xf5 \x03i\xf5 \x03e\xf5\x05iv\xe9s\x04\xf4is\x05i\xedis\x05al\xe9s \x04e\xe9s \x04a\xe9s\x04\xf2oo\x03\xe4o\x03\xe8a\x06\xe1\xf2ith\x05\xf2ith\x00','\x04\xf4ow\x04\xe4ow\x04\xf4ur\x05\xf3poo\x04\xeeoo\x04\xedoo\x09al\xe9\xfaa\xf4io\x07\xe9\xfaa\xf4io\x07l\xe9\xe1\xf4io\x04\xf4io \x05s\xf3io\x04\xf3io\x04n\xe9o\x04\xe7io\x04\xe3io\x03\xe3o\x05\xe3olo\x03\xf4o\x04is\xef\x03\xf3o\x03\xf2i\x03\xf0i\x03\xeei\x03\xedi\x03\xeci\x03\xebi\x05\xf3tei\x04\xf4ai\x05ght\xe5\x05\xf7om\xe5\x03\xede\x04o\xebe\x03k\xe5\x04\xf4ee\x04\xf3ee \x03\xf3a\x05\xf7om\xe1\x03\xeda\x04\xf4ia\x04\xf3ia \x04e\xe9a\x04\xe3ia\xc0\x03ia\x05\xe3lea\x04\xedea \x03e\xe1\x00','\x05\xedac\xf2\x00','\x05\xe7rou\x02\xf5\x04\xf3hi\x04\xebee\x00',null,'\x04\xfaar\xc0\x02r\x03\xf4o \x03\xf3o \x04\xf2i\xef\x04iz\xe5\x05\xe3ov\xe5\x04\xefve\x04\xe5v\xe5\xe3om\xf0ut\xe5 \x05us\xf4e\x05ost\xe5 \x05\xe1c\xf4e\x06\xf7rit\xe5 \x05is\xf4e \x05es\xf4e \x05as\xf4e\x04\xf3te\x05ar\xf4e\x04rt\xe5 \x05m\xe5\xf4e\x05\xf7a\xf4e\x03r\xe5\x04op\xe5\x05\xf0a\xf0e\x04wn\xe5 \x04s\xeee\x04on\xe5\x04rm\xe5\x03\xede\x04ll\xe5\x05d\xe4le\x04\xe2le\x03k\xe5\x05n\xf4he\x06\xe6a\xf4he\x06ei\xf4he\x04th\xe5\x04sh\xe5\x04\xf0he\x04ch\xe5\x04dg\xe5\x04rd\xe5\x06ound\xe5\x04ld\xe5\x04id\xe5\x05\xe4uc\xe5\x04nc\xe5@\x02\xe5\x03\xf3a \x06ac\xf5\xeca \x06ec\xf5\xeca \x06ic\xf5\xeca \x06eg\xf5\xeca\x00',' \x04u\xefu\x05\xf4iou\x05\xe7iou\x05\xe3iou \x04i\xefu\x05\xe7eou\x05\xe3eou\x04e\xefu`\x02\xf5\x04\xeees\x04\xeces`\x02\xf3 \x05p\xef\xeci`\x02\xe9@\x03\xf8e@\x03\xf3e@\x04sh\xe5@\x04ch\xe5\xc0\x01\x00','\x06ion\xe9s\x05in\xe9s\x05al\xe9s\x06l\xef\xe7is\x05ht\xe5s\x04i\xe5s\x05g\xe7es\x04g\xe5s\x05d\xe4es\x04d\xe5s\x04\xe3as\x05\xe8ear\x04\xe6oo\x03i\xef\x05\xe6ron\x05\xf0rin\x04\xeden\x05\xe3ien\x04i\xe1n\x06\xf7righ\x06\xe2righ\x06\xe6ligh\x06\xf7eigh\x05\xf3hif\x05\xe3raf \x04dg\xe5\x04\xe7oa\x04\xe3oa\x04\xe2oa\x04\xf7ha\x04\xe3ui\x00',null,null,null,null,' \x04es\xf4 \x05qui\xf4\x04\xf4i\xf4 \x05os\xe9\xf4\x04\xf3i\xf4\x05in\xe9\xf4\x04ni\xf4 \x08fa\xe2il\xe9\xf4\x08\xe3a\xe2il\xe9\xf4\x08\xf0a\xe2il\xe9\xf4\x06\xe2il\xe9\xf4\x03i\xf4\x04\xe2ur\x04\xf4o\xf2\x05\xf1uar \x04u\xe1r\x07\xeden\xf4a\xf2\x06ion\xe1r\x04i\xe1r\x04n\xef\xed\x03\xf0l\x04g\xe7l\x05\xf0a\xe2l\x05fa\xe2l\x05\xe3a\xe2l\x04\xe1bl\x03\xe2l\x02\xec\x03\xf3k \x06g\xf2a\xf0h\x04l\xef\xe7\x02\xe6\x03\xeee\x03\xece\x04ck\xe5\x03\xebe\x04\xe2od\x05\xf3tud\xe0\x04eed\x02\xe2\x03\xf7a\x03\xe4a\x00',null];
var TERMLINK={crt:'lpr',tn300:'lpr'}; /* term/Makefile: links */

/* ---------- nroff: usr.bin/troff (n1.c-n9.c, ni.c, nii.c, ntab.c, hytab.c, suftab.c, tdef.h) as built with NROFF and VMUNIX,
   and usr.bin/nroff (n6.c, n10.c): the same routines under their own names, characters as ints with the font in bits 9-10, motions
   with MOT, macros and diversions in blocks of the temporary store (Buf). It runs to the end of its input at once; io gives it its
   files (open), its standard input and the time. Its output comes back in pieces, standard output and error in the order written ---------- */
function NROFF(argv,io){
var INCH=240,SPS=24,SS=24,TRAILER=0,UNPAD=0o227,PO=0,ASCII=1,PTID=1,LG=0,NARSP=0o177,HNSP=0o226,PS=10,FT=0,LL=1560,VS=40,NN=528,NNAMES=14,
  NIF=15,NTM=256,NEV=3,EVLSZ=10,NM=600,EVS=1536,NHYP=10,NHEX=128,NTAB=35,NSO=5,WDSIZE=340,LNSIZE=960,NDI=5,MOT=0o100000,MOTV=0o160000,
  VMOT=0o40000,NMOT=0o20000,MMASK=0o100000,CMASK=0o100377,ZBIT=0o400,BMASK=0o377,BYTE=8,IMP=4,FILLER=0o37,PRESC=0o26,HX=0o376,LX=0o375,CONT=0o25,
  COLON=0o13,XPAR=0o30,ESC=0o33,FLSS=0o31,RPT=0o14,JREG=0o374,NTRAP=20,NPN=20,NPP=10,FBUFSZ=1024,OBUFSZ=8192,NC=256,NOV=10,LEFT=0o35,
  RIGHT=0o36,LEADER=1,TAB=0o11,TMASK=0o37777,RTAB=0o100000,CTAB=0o40000,OHC=0o24,BLK=128,NBLIST=1024,BLKBITS=7,APERMAC=9,CPERMAC=200,THRESH=160;
var JMP={},EXIT={};OUT=io.out||[];
function PAIR(a,b){return a|b<<BYTE}
function c(s){return s.charCodeAt(0)}
function dv(a,b){return a/b|0}
/* v.h: the predefined number registers are the first of vlist */
var PN=0,NL=1,YR=2,HP=3,CT=4,DN=5,MO=6,DY=7,DW=8,LN=9,DL=10,ST=11,SB=12,CD=13,vl=new Int32Array(NN);
var r=new Int32Array(NN),inc=new Int32Array(NN),fmt=new Int32Array(NN);
[PAIR(37,0),PAIR(110,108),PAIR(121,114),PAIR(104,112),PAIR(99,116),PAIR(100,110),PAIR(109,111),PAIR(100,121),PAIR(100,119),PAIR(108,110),PAIR(100,108),PAIR(115,116),PAIR(115,98),PAIR(99,46)].forEach(function(x,i){r[i]=x});
/* d.h: the diversions, d[0] the page itself */
var D=[];for(var q0=0;q0<NDI;q0++)D.push({op:0,dnl:0,dimac:0,ditrap:0,ditf:0,alss:0,blss:0,nls:0,mkline:0,maxl:0,hnl:0,curd:0});
var dip=D[0],dilev=0;
var t={codetab:[],Char:0}; /* tw.h: the terminal's table, read in by ptinit() */
/* nii.c and ni.c */
var pto=10000,pfrom=1,print=1,nextf='/usr/lib/tmac/tmac.xxxxx',termtab='/usr/lib/term/tab37',init=1,fc=IMP,eschar=92,pl=11*INCH,po=PO,
  dfact=1,dfactd=1,res=1,smnt=4,ascii=ASCII,ptid=PTID,lg=LG,pnlist=[-1],pnp=0,npn=1,npnflg=1,dpn=-1,totout=1,ulfont=1,ulbit=1<<9,
  tabch=TAB,ldrch=LEADER,pipeflg=0,hflg=0,eqflg=0,level=0,stdi=0,waitf=0,nofeed=0,quiet=0,stop=0,cbuf=new Int32Array(NC),cpA=null,cpI=0,
  nx=0,mflg=0,ch=0,iflg=0,rargc=0,argp=0,trtab=new Uint8Array(256),lgf=0,copyf=0,ch0=0,ip=0,nlflg=0,apA=null,apI=0,donef=0,nflush=0,
  nchar=0,rchar=0,nfo=0,ifile=0,padc=32,raw=0,ifl=[],ifi=0,flss=0,nonumb=0,trap=0,tflg=0,ejf=0,lit=0,gflag=0,tlss=0,offset=0,em=0,
  ds=0,woff=0,wbfi=0,app=0,ndone=0,lead=0,ralss=0,nextb=0,nrbits=0,nform=0,oldmn=0,newmn=0,macerr=0,apptr=0,diflg=0,evi=0,vflag=0,
  noscale=0,po1=0,nlist=new Int32Array(NTRAP),mlist=new Int32Array(NTRAP),evlist=[],ev=0,tty=0,sfont=0,sv=0,esc=0,widthp=0,xfont=0,
  setwdf=0,xbitf=0,over=0,nhyp=0,hyp=0,olinep=0,oline=new Int32Array(LNSIZE+1),esct=0,dotT=0,no_out=0,error=0,toolate=0,brflg=0,
  pagech=37,strflg=0,ipl=[],offl=[],ioff=0,inchar=new Int32Array(LNSIZE),pinchar=0,iflist=new Int32Array(NIF),ifx=0,dtab=0,bdmode=0,
  plotmode=0,spcnt=0,regcnt=NNAMES,numerr=0,hbuf=new Int32Array(NHEX),nexth=0,hyend=0,thresh=THRESH,hsegq=0,obuf='',OUT;
var frame,stk,nxf,ejl,litlev;
var IB='',ibp=0,eib=0,xIB='',xibp=0,xeib=0; /* ibuf, ibufp, eibuf and the copy kept while a .so reads another file (xbuf) */
var blist=new Int32Array(NBLIST),Buf=new Int32Array(NBLIST*BLK+NEV*EVS);
var fontlab=[82,73,66,83,0];
var contab=[];
/* the environment (ni.c's block): one set of these for each .ev */
var ics=2*SPS,ic=0,icf=0,chbits=0,spbits=0,nmbits=0,apts=PS,apts1=PS,pts=PS,pts1=PS,font=FT,font1=FT,sps=SPS,spacesz=SS,lss=VS,lss1=VS,
  ls=1,ls1=1,ll=LL,ll1=LL,lt=LL,lt1=LL,ad=1,nms=1,ndf=1,fi=1,cc=46,c2=39,ohc=OHC,tdelim=IMP,hyf=1,hyoff=0,un1=-1,tabc=0,dotc=46,adsp=0,
  adrem=0,lastl=0,nel=0,admod=0,wordp=0,spflg=0,linep=0,wdend=0,wdstart=0,wne=0,ne=0,nc=0,nb=0,lnmod=0,nwd=0,nn=0,ni=0,ul=0,cu=0,ce=0,
  inn=0,in1=0,un=0,wch=0,pendt=0,pendw=0,pendnf=0,spread=0,it=0,itmac=0,lnsize=LNSIZE,hyptr=new Int32Array(NHYP+8),tabtab=new Int32Array(NTAB),
  line=new Int32Array(LNSIZE),word=new Int32Array(WDSIZE);
function evGet(){return [ics,ic,icf,chbits,spbits,nmbits,apts,apts1,pts,pts1,font,font1,sps,spacesz,lss,lss1,ls,ls1,ll,ll1,lt,lt1,ad,nms,ndf,fi,cc,c2,ohc,tdelim,
  hyf,hyoff,un1,tabc,dotc,adsp,adrem,lastl,nel,admod,wordp,spflg,linep,wdend,wdstart,wne,ne,nc,nb,lnmod,nwd,nn,ni,ul,cu,ce,inn,in1,un,wch,pendt,pendw,pendnf,
  spread,it,itmac,lnsize,hyptr,tabtab,line,word]}
function evSet(a){var k=0;ics=a[k++];ic=a[k++];icf=a[k++];chbits=a[k++];spbits=a[k++];nmbits=a[k++];apts=a[k++];apts1=a[k++];pts=a[k++];pts1=a[k++];
  font=a[k++];font1=a[k++];sps=a[k++];spacesz=a[k++];lss=a[k++];lss1=a[k++];ls=a[k++];ls1=a[k++];ll=a[k++];ll1=a[k++];lt=a[k++];lt1=a[k++];ad=a[k++];
  nms=a[k++];ndf=a[k++];fi=a[k++];cc=a[k++];c2=a[k++];ohc=a[k++];tdelim=a[k++];hyf=a[k++];hyoff=a[k++];un1=a[k++];tabc=a[k++];dotc=a[k++];adsp=a[k++];
  adrem=a[k++];lastl=a[k++];nel=a[k++];admod=a[k++];wordp=a[k++];spflg=a[k++];linep=a[k++];wdend=a[k++];wdstart=a[k++];wne=a[k++];ne=a[k++];nc=a[k++];
  nb=a[k++];lnmod=a[k++];nwd=a[k++];nn=a[k++];ni=a[k++];ul=a[k++];cu=a[k++];ce=a[k++];inn=a[k++];in1=a[k++];un=a[k++];wch=a[k++];pendt=a[k++];
  pendw=a[k++];pendnf=a[k++];spread=a[k++];it=a[k++];itmac=a[k++];lnsize=a[k++];hyptr=a[k++];tabtab=a[k++];line=a[k++];word=a[k++]}
var ENVS=[];
function EM(){return t.Em}
function newFrame(){return {nargs:0,args:[],depth:0}}

/* ---------- n1.c: options, the main loop, input ---------- */
function prstr(s){OUT.push(['e',s])}
function prstrfl(s){flusho();prstr(s)}
function cnum(a){IB=a;ibp=0;eib=Infinity;var i=atoi();ch=0;return i}
function main(){
  var i,j,k,a,p;
  init1();
  var A=argv,ai=0;
  options:for(;;){
    while(ai<A.length&&A[ai].charAt(0)==='-'){
      a=A[ai++];
      switch(a.charAt(1)){
      case '':ai--;break options;
      case 'i':stdi++;continue;
      case 'q':quiet++;continue;
      case 'n':npn=cnum(a.slice(2));continue;
      case 'p':cnum(a.slice(2));continue;
      case 'S':continue;
      case 's':if(!(stop=cnum(a.slice(2))))stop++;continue;
      case 'r':vl[findr(a.charCodeAt(2)||0)]=cnum(a.slice(3));continue;
      case 'm':
        nextf='/usr/lib/tmac/tmac.'+a.slice(2);
        if(!io.exists(nextf)&&io.exists('/usr/local/lib/tmac/tmac.'+a.slice(2)))nextf='/usr/local/lib/tmac/tmac.'+a.slice(2);
        mflg++;continue;
      case 'o':getpn(a.slice(2));continue;
      case 'h':hflg++;continue;
      case 'z':no_out++;continue;
      case 'e':eqflg++;continue;
      case 'T':if(!a.charAt(2))continue;termtab='/usr/lib/term/tab'+a.slice(2);dotT++;continue;
      default:pto=cnum(a.slice(1));continue;
      }
    }
    if(ai<A.length&&A[ai].charAt(0)==='+'){pfrom=cnum(A[ai].slice(1));print=0;ai++;if(ai<A.length)continue options}
    break;
  }
  argp=A.slice(ai);rargc=argp.length;argp.i=0;
  init2();
  for(;;){
    try{for(;;)loop()}
    catch(e){if(e!==JMP)throw e}
  }
}
function loop(){
  var i,j;
  copyf=lgf=nb=nflush=nlflg=0;
  if(ip&&rbf0(ip)===0&&ejf&&frame.pframe&&frame.pframe.depth<=ejl.depth){nflush++;trap=0;eject(null);return}
  i=getch();
  if(pendt){ch=i;text();return}
  if(lit&&frame.depth<=litlev.depth){lit--;ch=i;text();return}
  if((j=i&CMASK)===XPAR){copyf++;tflg++;for(;(i&CMASK)!==10;)pchar(i=getch());tflg=0;copyf--;return}
  if(j===cc||j===c2){
    if(j===c2)nb++;
    copyf++;
    while((j=(i=getch())&CMASK)===32||j===9);
    ch=i;copyf--;
    control(getrq(),1);flushi();return;
  }
  ch=i;text();
}
function init1(){for(var i=256;--i;)trtab[i]=i;trtab[UNPAD]=32;mchbits()}
function init2(){
  iflg=io.stdinTty?0:1;
  ptinit();
  var e=evGet();for(var i=0;i<NEV;i++)ENVS.push(e.map(function(x){return x&&x.slice?x.slice():x}));evSet(ENVS[0]);
  olinep=0;IB='';ibp=eib=0;vl[HP]=init=0;pinchar=0;ioff=0;vl[NL]=-1;
  cvtime();
  frame=stk=newFrame();dip=D[0];nxf=newFrame();nxf.depth=1;nx=mflg;
}
function cvtime(){var d=io.now;vl[DY]=d.getDate();vl[DW]=d.getDay()+1;vl[YR]=d.getFullYear()-1900;vl[MO]=d.getMonth()+1}
function control(a,b){
  var i=a,j;
  if(i===0||(j=findmn(i))===-1)return 0;
  if(contab[j].rq&MMASK){nxf.nargs=0;nxf.args=[];if(b)collect();flushi();return pushi(contab[j].mx<<BLKBITS)}
  if(!b)return 0;
  return contab[j].f(0);
}
function getrq(){var i,j;if((i=getach())===0||(j=getach())===0)return i;return PAIR(i,j)}
function getch(){
  var i,j,k;
  level++;
  for(;;){
    if(ch){if(((i=ch)&CMASK)===10)nlflg++;ch=0;level--;return i}
    if(nlflg){level--;return 10}
    if((k=(i=getch0())&CMASK)!==ESC){
      if(i&MOT)return g2(i);
      if(k===FLSS){copyf++;raw++;i=getch0();if(!fi)flss=i;copyf--;raw--;continue}
      if(k===RPT){setrpt();continue}
      if(!copyf){
        if(k===fc||k===tabch||k===ldrch){if((i=setfield(k))===0)continue;return g2(i)}
        if(k===8)return g2(makem(-width(32|chbits)));
      }
      return g2(i);
    }
    k=(j=getch0())&CMASK;
    if(j&MOT)return g2(j);
    switch(k){
    case 10:continue;
    case 110:setn();continue;
    case 42:setstr();continue;
    case 36:seta();continue;
    case 123:return g2(j&~CMASK|LEFT);
    case 125:return g2(j&~CMASK|RIGHT);
    case 34:while(((i=getch0())&CMASK)!==10);return g2(i);
    case ESC:return g2(j&~CMASK|eschar);
    case 101:return g2(j&~CMASK|PRESC);
    case 32:return g2(j&~CMASK|UNPAD);
    case 124:return g2(j&~CMASK|NARSP);
    case 94:return g2(j&~CMASK|HNSP);
    case 39:return g2(j&~CMASK|0o222);
    case 96:return g2(j&~CMASK|0o223);
    case 95:return g2(j&~CMASK|0o224);
    case 45:return g2(j&~CMASK|0o210);
    case 38:return g2(j&~CMASK|FILLER);
    case 99:return g2(j&~CMASK|CONT);
    case 58:return g2(j&~CMASK|COLON);
    case 33:return g2(j&~CMASK|XPAR);
    case 116:return g2(9);
    case 97:return g2(LEADER);
    case 37:return g2(OHC);
    case 46:return g2(j&~CMASK|46);
    }
    if(!copyf)switch(k){
      case 112:spread++;continue;
      case 40:if((i=setch())===0)continue;break;
      case 115:setps();continue;
      case 102:setfont(0);continue;
      case 119:setwd();continue;
      case 118:if((i=vmot()))break;continue;
      case 104:if((i=hmot()))break;continue;
      case 122:i=setz();break;
      case 108:setline();continue;
      case 76:setvline();continue;
      case 98:setbra();continue;
      case 111:setov();continue;
      case 107:if((i=findr(getsn()))===-1)continue;vl[i]=vl[HP]=sumhp();continue;
      case 106:if(!(i=getach()))continue;i=i<<BYTE|JREG;break;
      case 48:i=makem(width(48|chbits));break;
      case 120:if((i=xlss()))break;continue;
      case 117:case 114:case 100:i=sethl(k);break;
      default:i=j;
    }else{ch0=j;i=eschar}
    return g2(i);
  }
}
function g2(i){
  if((i&CMASK)===10){nlflg++;vl[HP]=0;pinchar=0;if(ip===0)vl[CD]++}
  if(!--level){if(pinchar>=LNSIZE){inchar[0]=makem(sumhp());pinchar=1}inchar[pinchar++]=i}
  return i;
}
function sumhp(){var n=0;for(var p=0;p<pinchar;p++)n+=width(inchar[p]);return n}
var ifilt=[0,1,2,3,0,5,6,7,8,9,10];
function getch0(){
  var i,j,direct=false;
  if(ch0){i=ch0;ch0=0;return i}
  if(nchar){nchar--;return rchar}
  for(;;){
    if(cpA){if((i=cpA[cpI++])===0){cpA=null;continue}}
    else if(apA){if((i=apA[apI++])===0){apA=null;continue}}
    else if(ip){if(ip===-1)i=rdtty();else i=rbf()}
    else{
      if(donef)done(0);
      if(nx||ibp>=eib){
        var st=nfo?1:0,again=false;
        for(;;){
          if(st===0){if(nextfile()){if(ip){again=true;break}if(ibp<eib)break}}
          nx=0;st=0;
          var s=readf(ifile);if(!s)continue;
          IB=s;ibp=0;eib=s.length;
          if(ip)again=true;
          break;
        }
        if(again)continue;
      }
      i=ibp<IB.length?IB.charCodeAt(ibp)&0o177:0;ibp++;ioff++;
      if(i>=32){direct=true;break}
      i=ifilt[i]||0;
    }
    if(raw)return i;
    if((i&CMASK)===IMP)continue;
    if(i===0&&!init)continue;
    break;
  }
  if(copyf===0&&(i&~BMASK)===0&&(i&CMASK)<0o370)i|=chbits;
  if((i&CMASK)===eschar)i=i&~CMASK|ESC;
  return i;
}
function readf(f){ /* read(): a file at once, then end of file */
  if(f===0){var S=io.ttyIn(),x=S.text.slice(S.pos);S.pos=S.text.length;return x}
  var s=f.text.slice(f.pos);f.pos=f.text.length;return s;
}
function openf(p){var s=io.open(p);return s==null?null:{text:s,pos:0}}
function nextfile(){
  var p;
  for(;;){ /* n0 */
    var n1=false;
    if(nx){p=nextf;if(p)n1=true}
    if(!n1){
      if(ifi>0){if(popf())continue;return 1}
      if(rargc--<=0){
        if((nfo-=mflg)&&!stdi)done(0);
        nfo++;vl[CD]=ifile=stdi=mflg=0;ioff=0;return 0;
      }
      p=argp[argp.i++];
    }
    if(p==='-')ifile=0;
    else if(!(ifile=openf(p))){ifile=0;prstr('Cannot open '+p+'\n');nfo-=mflg;done(2)}
    nfo++;vl[CD]=0;ioff=0;return 0;
  }
}
function popf(){
  ioff=offl[--ifi];ip=ipl[ifi];
  if((ifile=ifl[ifi])===0){IB=xIB;ibp=xibp;eib=xeib;return 0}
  IB=ifile.text;ibp=ioff;eib=IB.length;ifile.pos=IB.length;
  if(ibp>=eib)return 1;
  return 0;
}
function flushi(){
  if(nflush)return;
  ch=0;if((ch0&CMASK)===10)nlflg++;ch0=0;
  copyf++;
  while(!nlflg){if(donef&&frame===stk)break;getch()}
  copyf--;vl[HP]=0;pinchar=0;
}
function getach(){
  var i;lgf++;
  if((i=getch())&MOT||(i&CMASK)===32||(i&CMASK)===10||i&0o200){ch=i;i=0}
  lgf--;return i&0o177;
}
function casenx(){lgf++;skip();getname();nx++;nextfile();nlflg++;ip=0;apA=null;nchar=pendt=0;frame=stk;nxf=newFrame();nxf.depth=1}
function getname(){
  var i,j,k,s='';lgf++;
  for(k=0;k<63;k++){if((j=(i=getch())&CMASK)<=32||j>0o176)break;s+=String.fromCharCode(j)}
  nextf=s;ch=i;lgf--;return s.length;
}
function caseso(){
  var f;lgf++;nextf='';
  if(skip()||!getname()||!(f=openf(nextf))||ifi>=NSO){prstr("can't open file "+nextf+'\n');done(2)}
  flushi();
  ifl[ifi]=ifile;ifile=f;offl[ifi]=ioff;ioff=0;ipl[ifi]=ip;ip=0;nx++;nflush++;
  if(!ifl[ifi++]){xIB=IB;xibp=ibp;xeib=eib}
}
function casecf(){
  var f;flusho();lgf++;nextf='';
  if(skip()||!getname()||!(f=openf(nextf))||ifi>=NSO){prstr("can't open file "+nextf+'\n');done(2)}
  for(var i=0;i<f.text.length;i++)oput(f.text.charCodeAt(i));
  flusho();
}
function getpn(a){
  var i,neg=0;
  if(!a)return;
  IB=a;ibp=0;eib=Infinity;noscale++;pnlist=[];
  while((i=getch()&CMASK)!==0){
    if(i===43||i===44)continue;
    if(i===45)neg=MOT;else ch=i;
    i=atoi1();if(nonumb)break;
    pnlist.push(i|neg);neg=0;
    if(pnlist.length>=NPN-2){prstr('Too many page numbers\n');done3(-3)}
  }
  if(neg)pnlist.push(-2);
  pnlist.push(-1);ch=noscale=print=0;pnp=0;
  if(pnlist[0]!==-1)chkpn();
}
function setrpt(){
  var i,j;
  copyf++;raw++;i=getch0();copyf--;raw--;
  if(i<0||((j=getch0())&CMASK)===RPT)return;
  rchar=j;nchar=i&BMASK;
}

/* ---------- n2.c: output, the end ---------- */
function pchar(cc0){
  var i=cc0,j;
  if(i&MOT){pchar1(i);return}
  switch(j=i&CMASK){
  case 0:case IMP:case RIGHT:case LEFT:return;
  case HX:
    j=tlss>>9|(i&~0o777)>>3;
    if(i&0o40000){j&=~(0o40000>>3);if(j>dip.blss)dip.blss=j}
    else{if(j>dip.alss)dip.alss=j;ralss=dip.alss}
    tlss=0;return;
  case LX:tlss=i;return;
  case PRESC:if(dip===D[0])j=eschar;
  default:i=trtab[j]&BMASK|i&~CMASK;
  }
  pchar1(i);
}
function pchar1(i){
  var j=i&CMASK;
  if(dip!==D[0]){wbf(i);dip.op=offset;return}
  if(!tflg&&!print){if(j===10)dip.alss=dip.blss=0;return}
  if(no_out||j===FILLER)return;
  ptout(i);
}
function oput(i){obuf+=String.fromCharCode(i&0o377);if(obuf.length===OBUFSZ)flusho()}
function oputs(s){for(var i=0;i<s.length;i++)oput(s.charCodeAt(i))}
function flusho(){
  if(no_out===0){
    if(!toolate){toolate++;if(t.twinit)OUT.push(['o',t.twinit])}
    toolate+=obuf.length;if(obuf)OUT.push(['o',obuf]);
  }
  obuf='';
}
function done(x){
  var i;
  error|=x;level=0;app=ds=lgf=0;
  if((i=em)){donef=-1;em=0;if(control(i,0))throw JMP}
  if(!nfo)done3(0);
  mflg=0;dip=D[0];
  if(woff)wbt(0);
  if(pendw)getword(1);
  pendnf=0;
  if(donef===1)done1(0);
  donef=1;ip=0;frame=stk;nxf=newFrame();nxf.depth=1;
  if(!ejf)tbreak();
  nflush++;eject(null);
  throw JMP;
}
function done1(x){
  error|=x;
  if(vl[NL]){trap=0;eject(null);throw JMP}
  if(nofeed){ptlead();flusho();done3(0)}
  else{lead+=TRAILER;done2(0)}
}
function done2(x){ptlead();flusho();done3(x)}
function done3(x){error|=x;twdone();throw EXIT}
function edone(x){frame=stk;nxf=newFrame();nxf.depth=1;ip=0;done(x)}
function casepi(){
  if(toolate||skip()||!getname()){prstr('Pipe not created.\n');return}
  /* the program it would pipe the output into is not run here: the output goes on to the standard output */
}

/* ---------- n3.c: macros and strings, the store ---------- */
function caseig(){var i;offset=0;if((i=copyb())!==46)control(i,1)}
function casern(){
  var i,j;lgf++;skip();
  if((i=getrq())===0||(oldmn=findmn(i))<0)return;
  skip();clrmn(findmn(j=getrq()));
  if(j)contab[oldmn].rq=contab[oldmn].rq&MMASK|j;
}
function caserm(){lgf++;while(!skip())clrmn(findmn(getrq()))}
function caseas(){app++;caseds()}
function caseds(){ds++;casede()}
function caseam(){app++;casede()}
function casede(){
  var i,req,savoff;
  if(dip!==D[0])wbfl();
  req=46;lgf++;skip();
  if((i=getrq())!==0&&(offset=finds(i))!==0){
    if(ds)copys();else req=copyb();
    wbfl();clrmn(oldmn);
    if(newmn)contab[newmn].rq=i|MMASK;
    if(apptr){savoff=offset;offset=apptr;wbt(IMP);offset=savoff}
    offset=dip.op;
    if(req!==46)control(req,1);
  }
  ds=app=0;
}
function findmn(i){for(var j=0;j<NM;j++)if(contab[j]&&i===(contab[j].rq&~MMASK))return j;return -1}
function clrmn(i){if(i>=0){if(contab[i].rq&MMASK)ffree(contab[i].mx<<BLKBITS);contab[i].rq=0;contab[i].mx=0}}
function finds(mn){
  var i,savip;
  oldmn=findmn(mn);newmn=0;apptr=0;
  if(app&&oldmn>=0&&contab[oldmn].rq&MMASK){
    savip=ip;ip=contab[oldmn].mx<<BLKBITS;oldmn=-1;
    while((i=rbf())!==0);
    apptr=ip;
    if(!diflg)ip=incoff(ip);
    nextb=ip;ip=savip;
  }else{
    for(i=0;i<NM;i++)if(!contab[i]||contab[i].rq===0)break;
    if(i===NM||(nextb=alloc())===0){
      app=0;
      if(macerr++>1)done2(2);
      prstr('Too many string/macro names.\n');edone(4);return offset=0;
    }
    if(!contab[i])contab[i]={rq:0,f:null,mx:0};
    contab[i].mx=nextb>>BLKBITS;
    if(!diflg){newmn=i;if(oldmn===-1)contab[i].rq=-1}
    else contab[i].rq=mn|MMASK;
  }
  app=0;
  return offset=nextb;
}
function skip(){var i;while(((i=getch())&CMASK)===32);ch=i;return nlflg}
function copyb(){
  var i,j,k,ii,req,state,savoff=0;
  if(skip()||!(j=getrq()))j=46;
  req=j;k=j>>BYTE;j&=BMASK;
  copyf++;flushi();nlflg=0;state=1;
  for(;;){
    i=(ii=getch())&CMASK;
    if(state===3){
      if(i===k)break;
      if(!k){ch=ii;i=getach();ch=ii;if(!i)break}
      state=0;
    }else if(i===10){state=1;nlflg=0}
    else if(state===1&&i===46){state++;savoff=offset}
    else if(state===2&&i===j)state++;
    else state=0;
    if(offset)wbf(ii);
  }
  if(offset){wbfl();offset=savoff;wbt(0)}
  copyf--;
  return req;
}
function copys(){
  var i;copyf++;
  if(!skip()){
    if(((i=getch())&CMASK)!==34)wbf(i);
    while(((i=getch())&CMASK)!==10)wbf(i);
  }
  wbt(0);copyf--;
}
function alloc(){
  var i,j;
  for(i=0;i<NBLIST;i++)if(blist[i]===0)break;
  if(i===NBLIST)j=0;
  else{blist[i]=-1;if((j=boff(i))<NEV*EVS)j=0}
  return nextb=j;
}
function ffree(i){var j;while(blist[j=blisti(i)]!==-1){i=blist[j]<<BLKBITS;blist[j]=0}blist[j]=0}
function boff(i){return i*BLK+NEV*EVS}
function wbt(i){wbf(i);wbfl()}
function wbf(i){
  var j;
  if(!offset)return;
  if(!woff){woff=offset;wbfi=0}
  Buf[woff+wbfi++]=i;
  if(!((++offset)&(BLK-1))){
    wbfl();
    if(blist[j=blisti(--offset)]===-1){
      if(alloc()===0){prstr('Out of temp file space.\n');done2(1)}
      blist[j]=nextb>>BLKBITS;
    }
    offset=blist[j]<<BLKBITS;
  }
  if(wbfi>=BLK)wbfl();
}
function wbfl(){woff=0}
function blisti(i){return dv(i-NEV*EVS,BLK)}
function rbf(){var i;if((i=rbf0(ip))===0){if(!app)i=popi()}else ip=incoff(ip);return i}
function rbf0(p){return Buf[p]}
function incoff(p){
  var i,j;
  if(!((j=++p)&(BLK-1))){
    if((i=blist[blisti(--p)])===-1){prstr('Bad storage allocation.\n');done2(-5)}
    j=i<<BLKBITS;
  }
  return j;
}
function popi(){
  var p;
  if(frame===stk)return 0;
  if(strflg)strflg--;
  p=frame;nxf=newFrame();nxf.depth=p.depth;
  frame=p.pframe;ip=p.pip;nchar=p.pnchar;rchar=p.prchar;pendt=p.ppendt;
  apA=p.pap;apI=p.papI;cpA=p.pcp;cpI=p.pcpI;ch0=p.pch0;
  return p.pch;
}
function pushi(newip){
  var p=nxf;
  p.pframe=frame;p.pip=ip;p.pnchar=nchar;p.prchar=rchar;p.ppendt=pendt;p.pap=apA;p.papI=apI;p.pcp=cpA;p.pcpI=cpI;p.pch0=ch0;p.pch=ch;
  cpA=apA=null;nchar=rchar=pendt=ch0=ch=0;
  frame=nxf;p.depth=frame.pframe.depth+1;
  nxf=newFrame();nxf.depth=p.depth+1;
  return ip=newip;
}
function getsn(){var i;if((i=getach())===0)return 0;if(i===40)return getrq();return i}
function setstr(){
  var i;lgf++;
  if((i=getsn())===0||(i=findmn(i))===-1||!(contab[i].rq&MMASK)){lgf--;return 0}
  nxf.nargs=0;nxf.args=[];strflg++;lgf--;
  return pushi(contab[i].mx<<BLKBITS);
}
function collect(){
  var i,quote,tot=0,A=[];
  copyf++;nxf.nargs=0;nxf.args=A;
  var sav=nxf;nxf=newFrame();nxf.depth=sav.depth; /* strings read meanwhile go in frames of their own, after the arguments */
  if(!skip()){
    strflg=0;
    while(A.length<APERMAC&&!skip()){
      var s=[];A.push(s);quote=0;
      if(((i=getch())&CMASK)===34)quote++;else ch=i;
      for(;;){
        i=getch();
        if(nlflg||!quote&&(i&CMASK)===32)break;
        if(quote&&(i&CMASK)===34&&((i=getch())&CMASK)!==34){ch=i;break}
        s.push(i);tot++;
        if(strflg&&tot>=CPERMAC){prstrfl('Macro argument too long.\n');copyf--;edone(4)}
      }
      s.push(0);
    }
  }
  nxf=sav;nxf.nargs=A.length;
  copyf--;
}
function seta(){var i;if((i=(getch()&CMASK)-48)>0&&i<=APERMAC&&i<=frame.nargs){apA=frame.args[i-1];apI=0}}
function caseda(){app++;casedi()}
function casedi(){
  var i;lgf++;
  if(skip()||(i=getrq())===0){
    if(dip!==D[0])wbt(0);
    if(dilev>0){vl[DN]=dip.dnl;vl[DL]=dip.maxl;dip=D[--dilev];offset=dip.op}
  }else{
    if(++dilev===NDI){--dilev;prstr('Cannot divert.\n');edone(2)}
    if(dip!==D[0])wbt(0);
    diflg++;dip=D[dilev];dip.op=finds(i);dip.curd=i;clrmn(oldmn);
    dip.dnl=dip.dimac=dip.ditrap=dip.ditf=dip.alss=dip.blss=dip.nls=dip.mkline=dip.maxl=dip.hnl=0;
  }
  app=0;diflg=0;
}
function casedt(){
  lgf++;dip.dimac=dip.ditrap=dip.ditf=0;skip();
  dip.ditrap=vnumb(null);if(nonumb)return;
  skip();dip.dimac=getrq();
}
function casetl(){
  var i,j=0,w1,w2,w3,delim,begin;
  dip.nls=0;skip();
  if(dip!==D[0])wbfl();
  if((offset=begin=alloc())===0)return;
  if((delim=getch())&MOT){ch=delim;delim=39}else delim&=CMASK;
  if(!nlflg)while(((i=getch())&CMASK)!==10){if((i&CMASK)===delim)i=IMP;wbf(i)}
  wbf(IMP);wbf(IMP);wbt(0);
  w1=hseg(width,begin);w2=hseg(width,0);w3=hseg(width,0);
  offset=dip.op;
  if(!offset)horiz(po);
  hseg(pchar,begin);
  if(w2||w3)horiz(j=quant(dv(lt-w2,2)-w1,t.Hor));
  hseg(pchar,0);
  if(w3){horiz(lt-w1-w2-w3-j);hseg(pchar,0)}
  newline(0);
  if(dip!==D[0]){if(dip.dnl>dip.hnl)dip.hnl=dip.dnl}else{if(vl[NL]>dip.hnl)dip.hnl=vl[NL]}
  ffree(begin);
}
function casepc(){pagech=chget(IMP)}
function hseg(f,p){
  var acc=0,i;
  if(p)hsegq=p;
  for(;;){
    i=rbf0(hsegq);hsegq=incoff(hsegq);
    if(!i||i===IMP)return acc;
    if((i&CMASK)===pagech){nrbits=i&~CMASK;nform=fmt[findr(37)];acc+=fnumb(vl[PN],f)}
    else acc+=f(i)||0;
  }
}
function casepm(){
  var i,k,xx,cnt=0,kk=0,tot,j;
  tot=!skip();
  for(i=0;i<NM;i++){
    if(!contab[i]||!((xx=contab[i].rq)&MMASK))continue;
    j=contab[i].mx<<BLKBITS;k=1;
    while((j=blist[blisti(j)])!==-1){k++;j<<=BLKBITS}
    cnt++;kk+=k;
    if(!tot)prstr(String.fromCharCode(xx&0o177)+(xx>>BYTE&0o177?String.fromCharCode(xx>>BYTE&0o177):' ')+' '+k+'\n');
  }
  if(tot||cnt>1)prstr(kk+'\n');
}

/* ---------- n4.c: number registers, numbers ---------- */
function setn(){
  var i,j,f=0;
  nform=0;
  if((i=getch()&CMASK)===43)f=1;else if(i===45)f=-1;else ch=i;
  if((i=getsn())===0)return;
  if((i&0o177)===46){
    switch(i>>BYTE){
    case 115:i=pts&0o77;break;
    case 118:i=lss;break;
    case 102:i=font+1;break;
    case 112:i=pl;break;
    case 116:i=findt1();break;
    case 111:i=po;break;
    case 108:i=ll;break;
    case 105:i=inn;break;
    case 36:i=frame.nargs;break;
    case 65:i=ascii;break;
    case 99:i=vl[CD];break;
    case 110:i=lastl;break;
    case 97:i=ralss;break;
    case 104:i=dip.hnl;break;
    case 100:i=dip!==D[0]?dip.dnl:vl[NL];break;
    case 117:i=fi;break;
    case 106:i=ad+2*admod;break;
    case 119:i=width(pinchar?inchar[pinchar-1]:0);break;
    case 120:i=nel;break;
    case 121:i=un;break;
    case 84:i=dotT;break;
    case 86:i=t.Vert;break;
    case 72:i=t.Hor;break;
    case 107:i=ne;break;
    case 80:i=print;break;
    case 76:i=ls;break;
    case 82:i=NN-regcnt;break;
    case 122:i=dip.curd;cbuf[0]=i&BMASK;cbuf[1]=i>>BYTE&BMASK;cbuf[2]=0;cpA=cbuf;cpI=0;return;
    default:
      if((j=findr(i))===-1)i=0;else{i=vl[j]=vl[j]+inc[j]*f;nform=fmt[j]}
    }
  }else{
    if((j=findr(i))===-1)i=0;else{i=vl[j]=vl[j]+inc[j]*f;nform=fmt[j]}
  }
  setn1(i);cpA=cbuf;cpI=0;
}
var wrcI=0;
function setn1(i){cpA=cbuf;wrcI=0;nrbits=0;fnumb(i,wrc);cbuf[wrcI]=0;cpA=cbuf;cpI=0}
function wrc(i){if(wrcI>=NC)return 0;cbuf[wrcI++]=i;return 1}
function findr(i){
  var j;
  if(i===0)return -1;
  for(j=0;j<NN;j++)if(i===r[j])return j;
  for(j=0;j<NN;j++)if(r[j]===0){r[j]=i;regcnt++;break}
  if(j===NN){if(!numerr)prstrfl('Too many number registers.\n');if(++numerr>1)done2(4);else edone(4)}
  return j;
}
function fnumb(i,f){
  var j=0;
  if(i<0){j=f(45|nrbits);i=-i}
  switch(nform){
  case 105:case 73:return roman(i,f)+j;
  case 97:case 65:return abc(i,f)+j;
  default:return decml(i,f)+j;
  }
}
function decml(i,f){var j,k=0;nform--;if((j=dv(i,10))||nform>0)k=decml(j,f);return k+f(i%10+48|nrbits)}
function roman(i,f){if(!i)return f(48|nrbits);return nform===105?roman0(i,f,'ixcmz',0,'vldw'):roman0(i,f,'IXCMZ',0,'VLDW')}
function roman0(i,f,ones,o,fives){
  var q,rem,k=0;
  if(!i)return 0;
  k=roman0(dv(i,10),f,ones,o+1,fives);
  q=dv(i=i%10,5);rem=i%5;
  if(rem===4){k+=f(ones.charCodeAt(o)|nrbits);i=q?ones.charCodeAt(o+1):fives.charCodeAt(o);return k+=f(i|nrbits)}
  if(q)k+=f(fives.charCodeAt(o)|nrbits);
  while(--rem>=0)k+=f(ones.charCodeAt(o)|nrbits);
  return k;
}
function abc(i,f){if(!i)return f(48|nrbits);return abc0(i-1,f)}
function abc0(i,f){var j,k=0;if((j=dv(i,26)))k=abc0(j-1,f);return k+f(i%26+nform|nrbits)}
function atoi(){return atoi0()|0}
function atoi0(){
  var ii,k,cnt=-1,i=0,acc=0;
  nonumb=0;
  for(;;){
    cnt++;
    switch((ii=getch())&CMASK){
    default:ch=ii;if(cnt)return acc;
    case 43:i=ckph();if(nonumb)return acc;acc+=i;continue;
    case 45:i=ckph();if(nonumb)return acc;acc-=i;continue;
    case 42:i=ckph();if(nonumb)return acc;acc=Math.imul(acc,i);continue;
    case 47:i=ckph();if(nonumb)return acc;if(i===0){prstrfl('Divide by zero.\n');acc=0}else acc=dv(acc,i);continue;
    case 37:i=ckph();if(nonumb)return acc;acc%=i;continue;
    case 38:i=ckph();if(nonumb)return acc;acc=acc>0&&i>0?1:0;continue;
    case 58:i=ckph();if(nonumb)return acc;acc=acc>0||i>0?1:0;continue;
    case 61:if(((ii=getch())&CMASK)!==61)ch=ii;i=ckph();if(nonumb)return 0;acc=i===acc?1:0;continue;
    case 62:k=0;if(((ii=getch())&CMASK)===61)k++;else ch=ii;i=ckph();if(nonumb)return 0;acc=acc>i-k?1:0;continue;
    case 60:k=0;if(((ii=getch())&CMASK)===61)k++;else ch=ii;i=ckph();if(nonumb)return 0;acc=acc<i+k?1:0;continue;
    case 41:return acc;
    case 40:acc=atoi0();continue;
    }
  }
}
function ckph(){var i,j;if(((i=getch())&CMASK)===40)j=atoi0();else{ch=i;j=atoi1()}return j}
function atoi1(){
  var i,j,digits=0,acc=0,neg=0,abs=0,field=0;
  for(;;){
    switch((i=getch())&CMASK){
    default:ch=i;break;
    case 43:continue;
    case 45:neg=1;continue;
    case 124:abs=1+neg;neg=0;continue;
    }
    break;
  }
  for(;;){
    while((j=((i=getch())&CMASK)-48)>=0&&j<=9){field++;digits++;acc=10*acc+j|0}
    if((i&CMASK)===46){field++;digits=0;continue}
    break;
  }
  ch=i;
  if(field){
    switch((i=getch())&CMASK){
    case 117:i=j=1;break;
    case 118:j=lss;i=1;break;
    case 109:j=t.Em;i=1;break;
    case 110:j=t.Em;i=1;break;
    case 112:j=INCH;i=72;break;
    case 105:j=INCH;i=1;break;
    case 99:j=INCH*50;i=127;break;
    case 80:j=INCH;i=6;break;
    default:j=dfact;ch=i;i=dfactd;
    }
    if(neg)acc=-acc;
    if(!noscale)acc=dv(Math.imul(acc,j),i);
    if(field!==digits&&digits>0)while(digits--)acc=dv(acc,10);
    if(abs){
      j=dip!==D[0]?dip.dnl:vl[NL];
      if(!vflag)j=vl[HP]=sumhp();
      if(abs===2)j=-j;
      acc-=j;
    }
  }
  nonumb=!field?1:0;
  return acc;
}
function caserr(){
  var i,j;lgf++;
  while(!skip()&&(i=getrq())){
    for(j=NNAMES;j<NN;j++)if(i===r[j])break;
    if(j!==NN){r[j]=vl[j]=inc[j]=fmt[j]=0;regcnt--}
  }
}
function casenr(){
  var i,j;lgf++;skip();
  if((i=findr(getrq()))===-1)return;
  skip();j=inumb(vl[i]);if(nonumb)return;
  vl[i]=j;skip();j=atoi();if(nonumb)return;
  inc[i]=j;
}
function caseaf(){
  var i,j,k=0;lgf++;
  if(skip()||!(i=getrq())||skip())return;
  if(!alph(j=getch())){ch=j;while((j=getch()&CMASK)>=48&&j<=57)k++}
  if(!k)k=j;
  fmt[findr(i)]=k&BMASK;
}
function vnumb(n){vflag++;dfact=lss;res=t.Vert;return inumb(n)}
function hnumb(n){dfact=t.Em;res=t.Hor;return inumb(n)}
function inumb(n){
  var i,j,f=0;
  if(n!=null){if((j=(i=getch())&CMASK)===43)f=1;else if(j===45)f=-1;else ch=i}
  i=atoi();
  if(n!=null&&f)i=n+f*i;
  i=quant(i,res);vflag=0;res=dfactd=dfact=1;
  if(nonumb)i=0;
  return i;
}
function quant(n,m){var i,neg=0;if(n<0){neg++;n=-n}i=dv(n,m);if(n-m*i>dv(m,2))i+=1;i*=m;if(neg)i=-i;return i}

/* ---------- n5.c: requests ---------- */
function casead(){
  var i;ad=1;
  if(skip())return;
  switch(i=getch()&CMASK){
  case 114:admod=2;break;
  case 108:admod=ad=0;break;
  case 99:admod=1;break;
  case 98:case 110:admod=0;break;
  case 48:case 50:case 52:ad=0;
  case 49:case 51:case 53:admod=dv(i-48,2);
  }
}
function casena(){ad=0}
function casefi(){tbreak();fi++;pendnf=0;lnsize=LNSIZE}
function casenf(){tbreak();fi=0}
function casers(){dip.nls=0}
function casens(){dip.nls++}
function chget(cv){var i;if(skip()||(i=getch())&MOT||(i&CMASK)===32||(i&CMASK)===10){ch=i;return cv}return i&BMASK}
function casecc(){cc=chget(46)}
function casec2(){c2=chget(39)}
function casehc(){ohc=chget(OHC)}
function casetc(){tabc=chget(0)}
function caselc(){dotc=chget(0)}
function casehy(){var i;hyf=1;if(skip())return;noscale++;i=atoi();noscale=0;if(nonumb)return;hyf=Math.max(i,0)}
function casenh(){hyf=0}
function casece(){var i;noscale++;skip();i=Math.max(atoi(),0);if(nonumb)i=1;tbreak();ce=i;noscale=0}
function casein(){var i;if(skip())i=in1;else i=Math.max(hnumb(inn),0);tbreak();in1=inn;inn=i;if(!nc){un=inn;setnel()}}
function casell(){var i;if(skip())i=ll1;else i=Math.max(hnumb(ll),dv(INCH,10));ll1=ll;ll=i;setnel()}
function caselt(){var i;if(skip())i=lt1;else i=Math.max(hnumb(lt),0);lt1=lt;lt=i}
function caseti(){var i;if(skip())return;i=Math.max(hnumb(inn),0);tbreak();un1=i;setnel()}
function casels(){var i;noscale++;if(skip())i=ls1;else i=Math.max(inumb(ls),1);ls1=ls;ls=i;noscale=0}
function casepo(){var i;if(skip())i=po1;else i=Math.max(hnumb(po),0);po1=po;po=i}
function casepl(){var i;skip();if((i=vnumb(pl))===0)pl=11*INCH;else pl=i;if(vl[NL]>pl)vl[NL]=pl}
function casewh(){
  var i,j,k;lgf++;skip();
  i=vnumb(null);if(nonumb)return;
  skip();j=getrq();
  if((k=findn(i))!==NTRAP){mlist[k]=j;return}
  for(k=0;k<NTRAP;k++)if(mlist[k]===0)break;
  if(k===NTRAP){prstrfl('Cannot plant trap.\n');return}
  mlist[k]=j;nlist[k]=i;
}
function casech(){
  var i,j,k;lgf++;skip();
  if(!(j=getrq()))return;
  for(k=0;k<NTRAP;k++)if(mlist[k]===j)break;
  if(k===NTRAP)return;
  skip();i=vnumb(null);if(nonumb)mlist[k]=0;nlist[k]=i;
}
function findn(i){var k;for(k=0;k<NTRAP;k++)if(nlist[k]===i&&mlist[k]!==0)break;return k}
function casepn(){var i;skip();noscale++;i=Math.max(inumb(vl[PN]),0);noscale=0;if(!nonumb){npn=i;npnflg++}}
function casebp(){
  var i,savframe;
  if(dip!==D[0])return;
  savframe=frame;skip();
  if((i=inumb(vl[PN]))<0)i=0;
  tbreak();
  if(!nonumb){npn=i;npnflg++}else if(dip.nls)return;
  eject(savframe);
}
function casetm(x){
  var i,s='';lgf++;copyf++;
  if(skip()&&x)prstrfl('User Abort.');
  for(i=0;i<NTM-2;){i++;var k=getch();s+=String.fromCharCode(k&0o377);if((k&0o377)===10)break}
  if(i===NTM-2)s+='\n';
  prstrfl(s);copyf--;
}
function casesp(a){
  var i,j,savlss;
  tbreak();
  if(dip.nls||trap)return;
  i=findt1();
  if(!a){skip();j=vnumb(null);if(nonumb)j=lss}else j=a;
  if(j===0)return;
  if(i<j)j=i;
  savlss=lss;
  i=dip!==D[0]?dip.dnl:vl[NL];
  if(i+j<0)j=-i;
  lss=j;newline(0);lss=savlss;
}
function casert(){
  var a,p;skip();
  p=dip!==D[0]?dip.dnl:vl[NL];
  a=vnumb(p);if(nonumb)a=dip.mkline;
  if(a<0||a>=p)return;
  nb++;casesp(a-p);
}
function caseem(){lgf++;skip();em=getrq()}
function casefl(){tbreak();flusho()}
function caseev(){
  var nxev;
  if(skip()){if(evi===0)return;nxev=evlist[--evi]}
  else{
    noscale++;nxev=atoi();noscale=0;
    if(nonumb){if(evi===0)return;nxev=evlist[--evi]}
    else{
      flushi();
      if(nxev>=NEV||nxev<0||evi>=EVLSZ){prstrfl('Cannot do ev.\n');if(error)done2(0o40);else edone(0o40);return}
      evlist[evi++]=ev;
    }
  }
  if(ev===nxev)return;
  ENVS[ev]=evGet();evSet(ENVS[nxev]);ev=nxev;
}
function caseel(){if(--ifx<0){ifx=0;iflist[0]=0}caseif(2)}
function caseie(){if(ifx>=NIF){prstr('if-else overflow.\n');ifx=0;edone(0o40)}caseif(1);ifx++}
function caseif(x){
  var i,notflag,tru;
  if(x===2){notflag=0;tru=iflist[ifx]}
  else{
    tru=0;skip();
    if(((i=getch())&CMASK)===33)notflag=1;else{notflag=0;ch=i}
    i=atoi();
    if(!nonumb){if(i>0)tru++}
    else switch((i=getch())&CMASK){
      case 101:if(!(vl[PN]&1))tru++;break;
      case 111:if(vl[PN]&1)tru++;break;
      case 110:tru++;
      case 116:case 32:break;
      default:tru=cmpstr(i);
    }
  }
  tru^=notflag;
  if(x===1)iflist[ifx]=tru?0:1;
  if(tru){
    do{
      do{vl[HP]=0;pinchar=0}while(((i=getch())&CMASK)===32);
    }while((i&CMASK)===LEFT);
    ch=i;nflush++;
  }else{
    copyf++;
    if(eat(LEFT)===LEFT)while(eatblk(RIGHT,LEFT)!==RIGHT)nlflg=0;
    copyf--;
  }
}
function eatblk(right,left){
  var i;
  for(;;){
    while((i=getch()&CMASK)!==right&&i!==left&&i!==10);
    if(i===left){while((i=eatblk(right,left))!==right)nlflg=0;continue}
    return i;
  }
}
function cmpstr(delim){
  var i,j,p,begin,cnt,k,sa=apts,sa1=apts1,sf=font,sf1=font1,sp=pts,sp1=pts1;
  if(delim&MOT)return 0;
  delim&=CMASK;
  if(dip!==D[0])wbfl();
  if((offset=begin=alloc())===0)return 0;
  cnt=0;vl[HP]=0;pinchar=0;
  while((j=(i=getch())&CMASK)!==delim&&j!==10){wbf(i);cnt++}
  wbt(0);
  k=!cnt?1:0;
  if(!nlflg){
    p=begin;
    apts=sa;apts1=sa1;font=sf;font1=sf1;pts=sp;pts1=sp1;mchbits();
    vl[HP]=0;pinchar=0;
    while((j=(i=getch())&CMASK)!==delim&&j!==10){
      if(rbf0(p)!==i){eat(delim);k=0;break}
      p=incoff(p);k=!(--cnt)?1:0;
    }
  }
  apts=sa;apts1=sa1;font=sf;font1=sf1;pts=sp;pts1=sp1;mchbits();
  offset=dip.op;ffree(begin);
  return k;
}
function caserd(){
  lgf++;skip();getname();
  if(!iflg){if(quiet)prstrfl('\x07');else prstr(nextf?nextf+':':'\x07')}
  collect();tty++;pushi(-1);
}
function rdtty(){
  var s=io.ttyIn();
  if(s.pos<s.text.length){
    var onechar=s.text.charCodeAt(s.pos++)&0o377;
    if(onechar===10)tty++;else tty=1;
    if(tty!==3)return onechar;
  }
  popi();tty=0;return 0;
}
function caseec(){eschar=chget(92)}
function caseeo(){eschar=0}
function caseli(){skip();lit=Math.max(inumb(null),1);litlev=frame;if(dip===D[0]&&vl[NL]===-1)newline(1)}
function caseta(){
  var i;
  tabtab[0]=nonumb=0;
  for(i=0;i<NTAB-1&&!nonumb;i++){
    if(skip())break;
    tabtab[i]=tabtab[Math.max(i-1,0)]&TMASK;
    tabtab[i]=Math.max(hnumb(tabtab[i]),0)&TMASK;
    if(!nonumb)switch(ch&CMASK){case 67:tabtab[i]|=CTAB;break;case 82:tabtab[i]|=RTAB;break}
    nonumb=ch=0;
  }
  tabtab[i]=0;
}
function casene(){var i,j;skip();i=vnumb(null);if(nonumb)i=lss;if(i>(j=findt1())){i=lss;lss=j;dip.nls=0;newline(0);lss=i}}
function casetr(){
  var i,j;lgf++;skip();
  while((i=getch()&CMASK)!==10){
    if(i&MOT||(j=getch())&MOT)return;
    if((j&=CMASK)===10)j=32;
    trtab[i&0o377]=j;
  }
}
function casecu(){cu++;caseul()}
function caseul(){
  var i;noscale++;
  if(skip())i=1;else i=atoi();
  if(ul&&i===0){font=sfont;ul=cu=0}
  if(i){if(!ul){sfont=font;font=ulfont}ul=i}
  noscale=0;mchbits();
}
function caseuf(){
  var i,j;
  if(skip()||!(i=getrq())||i===83||(j=find(i,fontlab))===-1)ulfont=1;else ulfont=j;
  if(ulfont===0)ulfont=1;
  ulbit=ulfont<<9;
}
function caseit(){var i;lgf++;it=itmac=0;noscale++;skip();i=atoi();skip();if(!nonumb&&(itmac=getrq()))it=i;noscale=0}
function casemc(){
  var i;
  if(icf>1)ic=0;
  icf=0;
  if(skip())return;
  ic=getch();icf=1;skip();
  i=Math.max(hnumb(null),0);if(!nonumb)ics=i;
}
function casemk(){var i,j;j=dip!==D[0]?dip.dnl:vl[NL];if(skip()){dip.mkline=j;return}if((i=getrq())===0)return;vl[findr(i)]=j}
function casesv(){var i;skip();if((i=vnumb(null))<0)return;if(nonumb)i=1;sv+=i;caseos()}
function caseos(){var savlss;if(sv<=findt1()){savlss=lss;lss=sv;newline(0);lss=savlss;sv=0}}
function casenm(){
  var i;lnmod=nn=0;
  if(skip())return;
  lnmod++;noscale++;
  i=inumb(vl[LN]);if(!nonumb)vl[LN]=Math.max(i,0);
  var g;
  if((g=getnm(1))!=null)ndf=g;if((g=getnm(0))!=null)nms=g;if((g=getnm(0))!=null)ni=g;
  noscale=0;nmbits=chbits;
}
function getnm(min){var i;eat(32);if(skip())return null;i=atoi();if(nonumb)return null;return Math.max(i,min)}
function casenn(){noscale++;skip();nn=Math.max(atoi(),1);noscale=0}
function caseab(){casetm(1);done2(0)}

/* ---------- n6.c (nroff's): widths, fonts, motions ---------- */
function width(cv){
  var i,j=cv,k=0;
  if(j&MOT){if(j&VMOT)return 0;k=j&~MOTV;if(j&NMOT)k=-k;return k}
  if((i=j&CMASK)===8)return -widthp;
  if(i===PRESC)i=eschar;
  if(i===ohc||i>=0o370)return 0;
  if(j&ZBIT)return 0;
  i=trtab[i]&BMASK;
  if(i<32)return 0;
  var cd=t.codetab[i-32];
  k=cd?(cd.charCodeAt(0)&0o177)*t.Char:0;
  widthp=k;
  return k;
}
function setch(){var i,j;if((i=getrq())===0)return 0;for(j=0;j<CHCODE.length;j++)if((CHTAB.charCodeAt(2*j)|CHTAB.charCodeAt(2*j+1)<<BYTE)===i)return CHCODE[j]|chbits;return 0}
function find(i,j){var k;if((k=i-48)>=1&&k<=4&&k!==smnt)return --k;for(k=0;j[k]!==i;k++)if(j[k]===0)return -1;return k}
function mchbits(){chbits=(pts<<2|font)<<(BYTE+1);sps=width(32|chbits)}
function setps(){
  var i,j;
  if(((i=getch()&CMASK)===43||i===45)&&(j=(ch=getch()&CMASK)-48)>=0&&j<=9){ch=0;return}
  if((i-=48)===0)return;
  if(i>0&&i<=9){if(i<=3&&(j=(ch=getch()&CMASK)-48)>=0&&j<=9){ch=0}}
}
function caseft(){skip();setfont(1)}
function setfont(a){
  var i,j;
  i=a?getrq():getsn();
  if(!i||i===80)j=font1;
  else{if(i===83)return;if((j=find(i,fontlab))===-1)return}
  font1=font;font=j;mchbits();
}
function setwd(){
  var i,base=0,wid=0,delim,emv,k,savlevel,savhp,savfont,savfont1,savpinchar,temp;
  vl[ST]=vl[SB]=vl[CT]=0;
  if((delim=getch()&CMASK)&MOT)return;
  savhp=vl[HP];savpinchar=pinchar;temp=inchar.slice(0,pinchar);pinchar=0;
  savlevel=level;vl[HP]=level=0;savfont=font;savfont1=font1;setwdf++;
  while(((i=getch())&CMASK)!==delim&&!nlflg){
    wid+=width(i);
    if(!(i&MOT))emv=2*t.Halfline;
    else if(i&VMOT){k=i&~MOTV;if(i&NMOT)k=-k;base-=k;emv=0}
    else continue;
    if(base<vl[SB])vl[SB]=base;
    if((k=base+emv)>vl[ST])vl[ST]=k;
  }
  nform=0;setn1(wid);
  vl[HP]=savhp;pinchar=savpinchar;inchar.set(temp);
  level=savlevel;font=savfont;font1=savfont1;mchbits();setwdf=0;
}
function vmot(){dfact=lss;vflag++;return mot()}
function hmot(){dfact=t.Em;return mot()}
function mot(){var i,j=t.Hor;getch();if((i=atoi())){if(vflag)j=t.Vert;i=makem(quant(i,j))}getch();vflag=0;dfact=1;return i}
function sethl(k){var i=t.Halfline;if(k===117)i=-i;else if(k===114)i=-2*i;vflag++;i=makem(i);vflag=0;return i}
function makem(i){var j=i<0?-i:i;j=j&~MOTV|MOT;if(i<0)j|=NMOT;if(vflag)j|=VMOT;return j}
function casefp(){var i,j;skip();if((i=(getch()&CMASK)-48-1)<0||i>3)return;if(skip()||!(j=getrq()))return;fontlab[i]=j}
function casevs(){var i;skip();vflag++;dfact=INCH;dfactd=72;res=t.Vert;i=inumb(lss);if(nonumb)i=lss1;if(i<t.Vert)i=t.Vert;lss1=lss;lss=i}
function xlss(){
  var i,j;getch();dfact=lss;i=quant(atoi(),t.Vert);dfact=1;getch();
  j=i<0?-i:i;ch0=(j&0o3700)<<3|HX;if(i<0)ch0|=0o40000;
  return (j&0o77)<<9|LX;
}
function nop(){}

/* ---------- n7.c: text, lines, pages ---------- */
function GETCH(){
  var i,j;
  if(!((i=getch())&MOT)&&i&ulbit){
    j=i&CMASK;
    if(cu&&trtab[j&0o377]===32)i=i&~ulbit&~CMASK|95;
    if(!cu&&j>32&&j<0o370&&!(t.codetab[j-32]&&t.codetab[j-32].charCodeAt(0)&0o200))i&=~ulbit;
  }
  return i;
}
function tbreak(){
  var i,j,pad,res;
  trap=0;
  if(nb)return;
  if(dip===D[0]&&vl[NL]===-1){newline(1);return}
  if(!nc){setnel();if(!wch)return;if(pendw)getword(1);movword()}
  else if(pendw&&!brflg){getword(1);movword()}
  line[linep]=dip.nls=0;
  if(dip===D[0])horiz(po);
  if(lnmod)donum();
  lastl=ne;
  if(brflg!==1)totout=0;
  else if(ad){if((lastl=ll-un)<ne)lastl=ne}
  if(admod&&ad&&brflg!==2){
    lastl=ne;adsp=adrem=0;
    if(admod===1)un+=quant(dv(nel,2),t.Adj);
    else if(admod===2)un+=nel;
  }
  totout++;brflg=0;
  if(lastl+un>dip.maxl)dip.maxl=lastl+un;
  horiz(un);
  res=adrem%t.Adj?t.Hor:t.Adj;
  for(i=0;nc>0;){
    if(((j=line[i++])&CMASK)===32){
      pad=0;
      do{pad+=width(j);nc--}while(((j=line[i++])&CMASK)===32);
      i--;pad+=adsp;--nwd;
      if(adrem){
        if(adrem<0){pad-=res;adrem+=res}
        else if(totout&1||dv(adrem,res)>=nwd){pad+=res;adrem-=res}
      }
      horiz(pad);
    }else{pchar(j);nc--}
  }
  if(ic){if((j=ll-un-lastl+ics)>0)horiz(j);pchar(ic)}
  if(icf)icf++;else ic=0;
  ne=nwd=0;un=inn;setnel();newline(0);
  if(dip!==D[0]){if(dip.dnl>dip.hnl)dip.hnl=dip.dnl}else{if(vl[NL]>dip.hnl)dip.hnl=vl[NL]}
  for(j=ls-1;j>0&&!trap;j--)newline(0);
  spread=0;
}
function donum(){
  var i,nw;
  nrbits=nmbits;nw=width(49|nrbits);
  if(nn){nn--;un+=nw*(3+nms+ni);return}
  if(vl[LN]%ndf){vl[LN]++;un+=nw*(3+nms+ni);return}
  i=0;if(vl[LN]<100)i++;if(vl[LN]<10)i++;
  horiz(nw*(ni+i));nform=0;fnumb(vl[LN],pchar);un+=nw*nms;vl[LN]++;
}
function text(){
  var i,st;
  nflush++;
  if(dip===D[0]&&vl[NL]===-1){newline(1);return}
  setnel();
  if(ce||!fi){nofill();return}
  if(pendw)st=4;
  else if(pendt)st=spcnt?2:3;
  else{
    pendt++;
    if(spcnt)st=2;
    else{
      while(((i=GETCH())&CMASK)===32)spcnt++;
      if(nlflg)st=1;else{ch=i;st=spcnt?2:3}
    }
  }
  for(;;)switch(st){
  case 1:nflush=pendt=ch=spcnt=0;callsp();return;
  case 2:tbreak();if(nc||wch){st=9;break}un+=spcnt*sps;spcnt=0;setnel();if(trap){st=9;break}if(nlflg){st=1;break}
  case 3:if(spread){st=5;break}if(!(pendw||!wch)){st=7;break}
  case 4:if(getword(0)){st=6;break}
  case 7:if(!movword()){st=3;break}
  case 5:
    if(nlflg)pendt=0;
    adsp=adrem=0;
    if(ad){adsp=nwd===1?nel:dv(nel,nwd-1);adsp=dv(adsp,t.Adj)*t.Adj;adrem=nel-adsp*(nwd-1)}
    brflg=1;tbreak();spread=0;
    if(!trap){st=3;break}
    if(!nlflg){st=9;break}
  case 6:pendt=0;ckul();
  case 9:nflush=0;return;
  }
}
function nofill(){
  var i,j;
  if(!pendnf){
    over=0;tbreak();
    if(trap){pendnf=nflush=0;return}
    if(nlflg){ch=nflush=0;callsp();return}
    adsp=adrem=0;nwd=10000;
  }
  while((j=(i=GETCH())&CMASK)!==10){
    if(j===ohc)continue;
    if(j===CONT){pendnf++;nflush=0;flushi();ckul();return}
    storeline(i,-1);
  }
  if(ce){ce--;if((i=quant(dv(nel,2),t.Hor))>0)un+=i}
  if(!nc)storeline(FILLER,0);
  brflg=2;tbreak();ckul();
  pendnf=nflush=0;
}
function callsp(){var i=flss?flss:lss;flss=0;casesp(i)}
function ckul(){
  if(ul&&--ul===0){cu=0;font=sfont;mchbits()}
  if(it&&--it===0&&itmac)control(itmac,0);
}
function storeline(cv,w){
  var i;
  if((cv&CMASK)===JREG){if((i=findr(cv>>BYTE))!==-1)vl[i]=ne;return}
  if(linep>=lnsize-1){
    if(over)return;
    prstrfl('Line overflow.\n');over++;cv=0o343;w=-1;
  }
  if(w===-1)w=width(cv);
  ne+=w;nel-=w;line[linep++]=cv;nc++;
}
function newline(a){
  var i,j,nlss=0,opn;
  if(!a){
    if(dip!==D[0]){
      j=lss;pchar1(FLSS);
      if(flss)lss=flss;
      i=lss+dip.blss;dip.dnl+=i;pchar1(i);pchar1(10);
      lss=j;dip.blss=flss=0;
      if(dip.alss){pchar1(FLSS);pchar1(dip.alss);pchar1(10);dip.dnl+=dip.alss;dip.alss=0}
      if(dip.ditrap&&!dip.ditf&&dip.dnl>=dip.ditrap&&dip.dimac)if(control(dip.dimac,0)){trap++;dip.ditf++}
      return;
    }
    j=lss;if(flss)lss=flss;
    nlss=dip.alss+dip.blss+lss;
    vl[NL]+=nlss;
    pchar1(10);flss=0;lss=j;
    if(vl[NL]<pl){nl2(nlss);return}
  }
  /* nl1 */
  ejf=dip.hnl=vl[NL]=0;ejl=frame;
  if(donef){
    if(!nc&&!wch||ndone)done1(0);
    ndone++;donef=0;
    if(frame===stk)nflush++;
  }
  opn=vl[PN];vl[PN]++;
  if(npnflg){vl[PN]=npn;npn=npnflg=0}
  for(;;){
    if(vl[PN]===pfrom){print++;pfrom=-1}
    else if(opn===pto){print=0;opn=-1;chkpn();continue}
    break;
  }
  if(stop&&print){dpn++;if(dpn>=stop){dpn=0;flusho()}}
  nl2(nlss);
}
function nl2(nlss){
  var i,j;
  trap=0;
  if(vl[NL]===0){if((j=findn(0))!==NTRAP)trap=control(mlist[j],0)}
  else if((i=findt(vl[NL]-nlss))<=nlss){
    if((j=findn1(vl[NL]-nlss+i))===NTRAP){prstrfl('Trap botch.\n');done2(-5)}
    trap=control(mlist[j],0);
  }
}
function findn1(a){var i,j;for(i=0;i<NTRAP;i++)if(mlist[i]){if((j=nlist[i])<0)j+=pl;if(j===a)break}return i}
function chkpn(){
  pto=pnlist[pnp++];pfrom=pto&~MOT;
  if(pto===-1){flusho();done1(0)}
  if(pto&MOT){pto&=~MOT;print++;pfrom=0}
}
function findt(a){
  var i,j,k=32767;
  if(dip!==D[0]){if(dip.dimac&&(i=dip.ditrap-a)>0)k=i;return k}
  for(i=0;i<NTRAP;i++)if(mlist[i]){if((j=nlist[i])<0)j+=pl;if((j-=a)<=0)continue;if(j<k)k=j}
  i=pl-a;if(k>i)k=i;
  return k;
}
function findt1(){return findt(dip!==D[0]?dip.dnl:vl[NL])}
function eject(a){
  var savlss;
  if(dip!==D[0])return;
  ejf++;ejl=a?a:frame;
  if(trap)return;
  do{savlss=lss;lss=findt(vl[NL]);newline(0);lss=savlss}while(vl[NL]&&!trap);
}
function movword(){
  var i,w,wp,savwch,hys;
  over=0;wp=wordp;
  if(!nwd){while(((i=word[wp++])&CMASK)===32){wch--;wne-=width(i)}wp--}
  if(wne>nel&&!hyoff&&hyf&&(!nwd||nel>3*sps)&&(!(hyf&2)||findt1()>lss))hyphen(wp);
  savwch=wch;hyp=0;nhyp=0;
  while(hyptr[hyp]&&hyptr[hyp]<=wp)hyp++;
  while(wch){
    if(hyoff!==1&&hyptr[hyp]&&hyptr[hyp]===wp){ /* (a pointer there: never word[0]) */
      hyp++;
      if(!wdstart||wp>wdstart+1&&wp<wdend&&(!(hyf&4)||wp<wdend-1)&&(!(hyf&0o10)||wp>wdstart+2)){nhyp++;storeline(IMP,0)}
    }
    i=word[wp++];w=width(i);wne-=w;wch--;storeline(i,w);
  }
  if(nel>=0){nwd++;return 0}
  xbitf=1;hys=width(0o200);
  for(;;){ /* m1 */
    var st=0;
    if(!nhyp){if(!nwd)st=3;else if(wch===savwch)st=4}
    if(!st){
      if(line[--linep]!==IMP)st=5;
      else{
        if(!--nhyp&&!nwd)st=2;
        else if(nel<hys){nc--;continue}
        else st=2;
      }
    }
    if(st===5){nc--;w=width(line[linep]);ne-=w;nel+=w;wne+=w;wch++;wp--;continue}
    if(st===2){
      if((i=line[linep-1]&CMASK)!==45&&i!==0o203){line[linep]=line[linep-1]&~CMASK|0o200;w=width(line[linep]);nel-=w;ne+=w;linep++}
      st=3;
    }
    if(st===3)nwd++;
    wordp=wp;return 1;
  }
}
function horiz(i){vflag=0;if(i)pchar(makem(i))}
function setnel(){if(!nc){linep=0;if(un1>=0){un=un1;un1=-1}nel=ll-un;ne=adsp=adrem=0}}
function getword(x){
  var i,j,swp,noword=0;
  rtn:{
    if(x&&pendw){word[pendw]=0;break rtn}
    var g1=!!(wordp=pendw);
    if(!g1){
      hyp=0;wordp=0;over=wne=wch=0;hyoff=0;
      for(;;){
        j=(i=GETCH())&CMASK;
        if(j===10){wne=wch=0;noword=1;break rtn}
        if(j===ohc){hyoff=1;continue}
        if(j===32){storeword(i,width(i));continue}
        break;
      }
      swp=widthp;storeword(32|chbits,-1);
      if(spflg){storeword(32|chbits,-1);spflg=0}
      widthp=swp;
    }
    for(;;){
      if(!g1){ /* g0 */
        if(j===CONT){pendw=wordp;nflush=0;flushi();return 1}
        var skipStore=false;
        if(hyoff!==1){
          if(j===ohc){hyoff=2;hyptr[hyp++]=wordp;if(hyp>NHYP-1)hyp=NHYP-1;skipStore=true}
          else if((j===45||j===0o203)&&wordp>1){hyoff=2;hyptr[hyp++]=wordp+1;if(hyp>NHYP-1)hyp=NHYP-1}
        }
        if(!skipStore)storeword(i,width(i));
      }
      g1=false;
      j=(i=GETCH())&CMASK;
      if(j!==32){
        if(j!==10)continue;
        j=word[wordp-1]&CMASK;
        if(j===46||j===33||j===63)spflg++;
      }
      word[wordp]=0;
      break;
    }
  }
  wdstart=0;wordp=0;pendw=0;hyptr[hyp++]=0;setnel();
  return noword;
}
function storeword(cv,w){
  if(wordp>=WDSIZE-1){
    if(over)return;
    prstrfl('Word overflow.\n');over++;cv=0o343;w=-1;
  }
  if(w===-1)w=width(cv);
  wne+=w;word[wordp++]=cv;wch++;
}

/* ---------- n8.c: hyphenation ---------- */
function hyphen(wp){
  var i,j;
  i=wp;
  while(punct(word[i++]));
  if(!alph(word[--i]))return;
  wdstart=i++;
  while(alph(word[i++]));
  hyend=wdend=--i-1;
  while(punct(word[i++]));
  if(word[--i])return;
  if(wdend-wdstart-4<0)return;
  hyp=0;hyptr[0]=0;hyoff=2;
  if(!exword()&&!suffix())digram();
  hyptr[hyp++]=0;
  if(hyptr[0])for(j=1;j;){
    j=0;
    for(hyp=1;hyptr[hyp]!==0;hyp++)if(hyptr[hyp-1]>hyptr[hyp]){j++;i=hyptr[hyp];hyptr[hyp]=hyptr[hyp-1];hyptr[hyp-1]=i}
  }
}
function punct(i){return !i||alph(i)?0:1}
function alph(i){var j=i&CMASK;return j>=65&&j<=90||j>=97&&j<=122?1:0}
function caseht(){thresh=THRESH;if(skip())return;noscale++;thresh=atoi();noscale=0}
function casehw(){
  var i,k=0,j;
  while(!skip()){
    if((j=nexth)>=NHEX-2){prstr('Exception word list full.\n');hbuf[nexth]=0;return}
    for(;;){
      if((i=getch())&MOT)continue;
      if((i&=CMASK)===32||i===10){hbuf[j++]=0;nexth=j;hbuf[j]=0;if(i===32)break;return}
      if(i===45){k=0o200;continue}
      hbuf[j++]=maplow(i)|k;k=0;
      if(j>=NHEX-2){prstr('Exception word list full.\n');hbuf[nexth]=0;return}
    }
  }
}
function exword(){
  var w,e=0,save;
  for(;;){
    save=e;
    if(hbuf[e]===0)return 0;
    w=wdstart;
    while(hbuf[e]&&w<=hyend&&(hbuf[e]&0o177)===maplow(word[w]&CMASK)){e++;w++}
    if(!hbuf[e]){
      if(w-1===hyend||w===wdend&&maplow(word[w]&CMASK)===115){
        w=wdstart;
        for(e=save;hbuf[e];e++){if(hbuf[e]&0o200)hyptr[hyp++]=w;if(hyp>NHYP-1)hyp=NHYP-1;w++}
        return 1;
      }else{e++;continue}
    }else while(hbuf[e++]);
  }
}
function suffix(){
  var w,s,s0,i,S;
  for(;;){ /* again */
    if(!alph(i=word[hyend]&CMASK))return 0;
    if(i<97)i-=65-97;
    if(!(S=SUFTAB[i-97]))return 0;
    s0=0;
    for(;;){
      if((i=S.charCodeAt(s0)&0o17)===0)return 0;
      s=s0+i-1;w=hyend-1;
      while(s>s0&&w>=wdstart&&(S.charCodeAt(s)&0o177)===maplow(word[w])){s--;w--}
      if(s===s0)break;
      s0+=i;
    }
    s=s0+i-1;w=hyend;
    var mark=!!(S.charCodeAt(s0)&0o200);
    while(mark||s>s0){
      if(!mark){w--;if(!(S.charCodeAt(s--)&0o200))continue}
      mark=false;
      hyend=w-1;
      if(S.charCodeAt(s0)&0o100)continue;
      if(chkvow(w)<0)return 0;
      hyptr[hyp++]=w;
    }
    if(S.charCodeAt(s0)&0o40)return 0;
    if(exword())return 1;
  }
}
function maplow(i){if((i&=CMASK)<97)i+=97-65;return i}
function vowel(i){switch(maplow(i)){case 97:case 101:case 105:case 111:case 117:case 121:return 1}return 0}
function chkvow(w){while(--w>=wdstart)if(vowel(word[w]&CMASK))return w;return -1}
function digram(){
  var w,val,nhyend,maxw=0,maxval;
  for(;;){
    if((w=chkvow(hyend+1))<0)return;
    hyend=w;
    if((w=chkvow(hyend))<0)return;
    nhyend=w;maxval=0;w--;
    while(++w<hyend&&w<wdend-1){
      val=1;
      if(w===wdstart)val*=dilook(97,word[w],BXH);
      else if(w===wdstart+1)val*=dilook(word[w-1],word[w],BXXH);
      else val*=dilook(word[w-1],word[w],XXH);
      val*=dilook(word[w],word[w+1],XHX);
      val*=dilook(word[w+1],word[w+2],HXX);
      if(val>maxval){maxval=val;maxw=w+1}
    }
    hyend=nhyend;
    if(maxval>thresh)hyptr[hyp++]=maxw;
  }
}
function dilook(a,b,T){var i,j;i=T[(maplow(a)-97)*13+((j=maplow(b)-97)>>1)];if(!(j&1))i>>=4;return i&0o17}

/* ---------- n9.c: \z \l \L \o \b, fields and tabs ---------- */
function setz(){var i;if(!((i=getch())&MOT))i|=ZBIT;return i}
function setline(){
  var i=0,length,cv,w,cnt,delim,rem,temp;
  if((delim=getch())&MOT)return;
  delim&=CMASK;vflag=0;dfact=t.Em;length=quant(atoi(),t.Hor);dfact=1;
  if(!length){eat(delim);return}
  for(;;){
    if(((cv=getch())&CMASK)===delim){ch=cv;cv=0o204|chbits}
    else if((cv&CMASK)===FILLER)continue;
    break;
  }
  w=width(cv);
  if(length<0){cbuf[i++]=makem(length);length=-length}
  if(!(cnt=dv(length,w))){
    cbuf[i++]=makem(-(temp=dv(w-length,2)));cbuf[i++]=cv;cbuf[i++]=makem(-(w-length-temp));
  }else{
    if((rem=length%w)){
      switch(cv&CMASK){case 0o204:case 0o224:case 0o276:cbuf[i++]=cv|ZBIT}
      cbuf[i++]=makem(rem);
    }
    if(cnt){cbuf[i++]=RPT;cbuf[i++]=cnt;cbuf[i++]=cv}
  }
  cbuf[i++]=0;eat(delim);cpA=cbuf;cpI=0;
}
function eat(cv){var i;while((i=getch()&CMASK)!==cv&&i!==10);return i}
function setov(){
  var i,j,k,delim,o=[],w=[];
  if((delim=getch())&MOT)return;
  delim&=CMASK;
  for(k=0;k<NOV&&(j=(i=getch())&CMASK)!==delim&&j!==10;k++){o[k]=i;w[k]=width(i)}
  o[k]=w[k]=0;
  if(!o[0])return;
  for(j=1;j;){
    j=0;
    for(k=1;o[k];k++)if(w[k-1]<w[k]){j++;i=w[k];w[k]=w[k-1];w[k-1]=i;i=o[k];o[k]=o[k-1];o[k-1]=i}
  }
  var p=0;
  for(k=0;o[k];k++){cbuf[p++]=o[k];cbuf[p++]=makem(-dv(w[k]+w[k+1],2))}
  cbuf[p++]=makem(dv(w[0],2));cbuf[p]=0;cpA=cbuf;cpI=0;
}
function setbra(){
  var i,j,k,cnt=0,delim,dwn;
  if((delim=getch())&MOT)return;
  delim&=CMASK;j=1;
  dwn=2*t.Halfline|MOT|VMOT;
  while((k=(i=getch())&CMASK)!==delim&&k!==10&&j<=NC-4){cbuf[j++]=i|ZBIT;cbuf[j++]=dwn;cnt++}
  if(--cnt<0)return;
  if(!cnt){ch=cbuf[j-2];return}
  cbuf[j]=0;
  cbuf[--j]=cbuf[0]=cnt*t.Halfline|MOT|NMOT|VMOT;
  cbuf[--j]&=~ZBIT;
  cpA=cbuf;cpI=0;
}
function setvline(){
  var i,cv,k,cnt,neg,rem,ver,delim;
  if((delim=getch())&MOT)return;
  delim&=CMASK;dfact=lss;vflag++;i=quant(atoi(),t.Vert);dfact=1;
  if(!i){eat(delim);vflag=0;return}
  if(((cv=getch())&CMASK)===delim)cv=0o337|chbits;else getch();
  cv|=ZBIT;neg=0;
  if(i<0){i=-i;neg=NMOT}
  ver=2*t.Halfline;cnt=dv(i,ver);rem=makem(i%ver)|neg;ver=makem(ver)|neg;
  k=0;
  if(!neg)cbuf[k++]=ver;
  if(rem&~MOTV){cbuf[k++]=cv;cbuf[k++]=rem}
  while(k<NC-3&&cnt--){cbuf[k++]=cv;cbuf[k++]=ver}
  cbuf[k-2]&=~ZBIT;
  if(!neg)k--;
  cbuf[k]=0;cpA=cbuf;cpI=0;vflag=0;
}
function casefc(){
  var i;fc=IMP;padc=32;
  if(skip()||(i=getch())&MOT||(i&=CMASK)===10)return;
  fc=i;
  if(skip()||ch&MOT||(ch&=CMASK)===fc)return;
  padc=ch;
}
var fbuf=new Int32Array(FBUFSZ);
function setfield(x){
  var i,j,fp,length,ws,npad,temp,type,pp,padptr=[],savfc,savtc,savlc;
  if(x===tabch)rchar=tabc|chbits;else if(x===ldrch)rchar=dotc|chbits;
  temp=npad=ws=0;savfc=fc;savtc=tabch;savlc=ldrch;tabch=ldrch=fc=IMP;
  for(j=0;;j++){
    if((tabtab[j]&TMASK)===0){if(x===savfc)prstr('Zero field width.\n');j=0;fc=savfc;tabch=savtc;ldrch=savlc;return j}
    vl[HP]=sumhp();
    if((length=(tabtab[j]&TMASK)-vl[HP])>0)break;
  }
  type=tabtab[j]&~TMASK;fp=0;pp=0;
  if(x===savfc){
    for(;;){
      if((j=(i=getch())&CMASK)===padc){npad++;padptr[pp++]=fp;if(pp>NPP-1)break}
      else if(j===savfc)break;
      else if(j===10){temp=j;nlflg=0;break}
      else ws+=width(i);
      fbuf[fp++]=i;
      if(fp>FBUFSZ-3)break;
    }
    if(!npad){npad++;padptr[pp++]=fp;fbuf[fp++]=0}
    fbuf[fp++]=temp;fbuf[fp++]=0;
    temp=i=dv(j=length-ws,npad);
    i=dv(i,t.Hor)*t.Hor;
    if((j-=i*npad)<0)j=-j;
    i=makem(i);
    if(temp<0)i|=NMOT;
    for(;npad>0;npad--){fbuf[padptr[--pp]]=i;if(j){j-=t.Hor;fbuf[padptr[pp]]+=t.Hor}}
    cpA=fbuf;cpI=0;j=0;
  }else if(type===0){
    if((j=width(rchar))===0)nchar=0;
    else{nchar=dv(length,j);length%=j}
    if(length)j=length|MOT;else j=getch0();
  }else{
    while((j=(i=getch())&CMASK)!==savtc&&j!==10&&j!==savlc){ws+=width(i);fbuf[fp++]=i;if(fp>FBUFSZ-3)break}
    fbuf[fp++]=i;fbuf[fp++]=0;
    if(type===RTAB)length-=ws;else length-=dv(ws,2);
    if((j=width(rchar))===0||length<=0)nchar=0;
    else{nchar=dv(length,j);length%=j}
    length=dv(length,t.Hor)*t.Hor;
    j=makem(length);cpA=fbuf;cpI=0;nlflg=0;
  }
  fc=savfc;tabch=savtc;ldrch=savlc;
  return j;
}

/* ---------- n10.c: the terminal ---------- */
function ptinit(){
  var name=termtab.slice(17);
  var T=TERMS[TERMLINK[name]||name]||TERMS.lpr; /* a terminal it has no table for: tablpr */
  var n=T.n,s=T.s;
  t={bset:n[0],breset:n[1],Hor:n[2],Vert:n[3],Newline:n[4],Char:n[5],Em:n[6],Halfline:n[7],Adj:n[8],twinit:s[0],twrest:s[1],twnl:s[2],
    hlr:s[3],hlf:s[4],flr:s[5],bdon:s[6],bdoff:s[7],ploton:s[8],plotoff:s[9],up:s[10],down:s[11],right:s[12],left:s[13],codetab:T.code};
  sps=t.Em;ics=t.Em*2;dtab=8*t.Em;
  for(var i=0;i<16;i++)tabtab[i]=dtab*(i+1);
  if(eqflg)t.Adj=t.Hor;
}
function twdone(){obuf='';oputs(t.twrest);flusho()}
function ptout(i){
  oline[olinep++]=i;
  if(olinep>=LNSIZE)olinep--;
  if((i&CMASK)!==10)return;
  olinep--;
  lead+=dip.blss+lss-t.Newline;dip.blss=0;esct=esc=0;
  if(olinep>0){move();ptout1();oputs(t.twnl)}
  else{lead+=t.Newline;move()}
  lead+=dip.alss;dip.alss=0;olinep=0;
}
function ptout1(){
  var i,k,q,w,j,phyw,cd,cp;
  for(q=0;q<olinep;q++){
    if((i=oline[q])&MOT){j=i&~MOTV;if(i&NMOT)j=-j;if(i&VMOT)lead+=j;else esc+=j;continue}
    if((k=i&CMASK)<=32){if(k===32)esc+=t.Char;continue}
    cd=t.codetab[k-32]||'\0\0';
    w=t.Char*(cd.charCodeAt(0)&0o177);phyw=w;
    if(i&ZBIT)w=0;
    cp=1;
    if(cd.charCodeAt(1)&&(esc||lead))move();
    esct+=w;
    if(i&0o74000)xfont=i>>9&3;
    if(t.bdon){
      if(!bdmode&&xfont===2){oputs(t.bdon);bdmode++}
      if(bdmode&&xfont!==2){oputs(t.bdoff);bdmode=0}
    }
    if(xfont===ulfont){for(k=dv(w,t.Char);k>0;k--)oput(95);for(k=dv(w,t.Char);k>0;k--)oput(8)}
    while(cp<cd.length&&cd.charCodeAt(cp)!==0){
      if(cd.charCodeAt(cp)&0o200){cp=plot(cd,cp);oputs(t.plotoff);oput(32)}
      else{if(plotmode)oputs(t.plotoff);oput(cd.charCodeAt(cp++))}
    }
    if(!w)for(k=dv(phyw,t.Char);k>0;k--)oput(8);
  }
}
function plot(cd,k){
  var i,j;
  if(!plotmode)oputs(t.ploton);
  if((cd.charCodeAt(k)&0o377)===0o200)k++;
  for(;k<cd.length&&cd.charCodeAt(k);k++){
    var x=cd.charCodeAt(k);
    if(x&0o200){
      j=x&0o100?(x&0o40?t.up:t.down):(x&0o40?t.left:t.right);
      if(!(i=x&0o37))return ++k;
      while(i--)oputs(j);
    }else oput(x);
  }
  return k;
}
function move(){
  var k,i,j,p,q,iesct,dt;
  iesct=esct;
  i=(esct+=esc)?'':'\n';
  j=t.hlf;p=t.right;q=t.down;
  if(lead){
    if(lead<0){lead=-lead;i=t.flr;j=t.hlr;q=t.up}
    if(i){k=dv(lead,t.Newline);lead%=t.Newline;while(k--)oputs(i)}
    if(j){k=dv(lead,t.Halfline);lead%=t.Halfline;while(k--)oputs(j)}
    else{k=dv(lead,t.Newline);lead%=t.Newline;if(k>0)esc=esct;i='\n';while(k--)oputs(i)}
  }
  if(esc){
    if(esc<0){esc=-esc;j='\b';p=t.left}
    else{
      j=' ';
      if(hflg)while((dt=dtab-iesct%dtab)<=esc){if(dt%t.Em||dt===t.Em)break;oput(TAB);esc-=dt;iesct+=dt}
    }
    k=dv(esc,t.Em);esc%=t.Em;
    while(k--)oputs(j);
  }
  if(t.ploton&&(esc||lead)){
    if(!plotmode)oputs(t.ploton);
    esc=dv(esc,t.Hor);lead=dv(lead,t.Vert);
    while(esc-->0)oputs(p);
    while(lead-->0)oputs(q);
    oputs(t.plotoff);
  }
  esc=lead=0;
}
function ptlead(){move()}

/* ni.c's table of requests */
[['ds',caseds],['as',caseas],['sp',casesp],['ft',caseft],['ps',nop],['vs',casevs],['nr',casenr],['if',caseif],['ie',caseie],['el',caseel],
 ['po',casepo],['tl',casetl],['tm',casetm],['bp',casebp],['ch',casech],['pn',casepn],['br',tbreak],['ti',caseti],['ne',casene],['nf',casenf],
 ['ce',casece],['fi',casefi],['in',casein],['li',caseli],['ll',casell],['ns',casens],['mk',casemk],['rt',casert],['am',caseam],['de',casede],
 ['di',casedi],['da',caseda],['wh',casewh],['dt',casedt],['it',caseit],['rm',caserm],['rr',caserr],['rn',casern],['ad',casead],['rs',casers],
 ['na',casena],['pl',casepl],['ta',caseta],['tr',casetr],['ul',caseul],['cu',casecu],['lt',caselt],['nx',casenx],['so',caseso],['ig',caseig],
 ['tc',casetc],['fc',casefc],['ec',caseec],['eo',caseeo],['lc',caselc],['ev',caseev],['rd',caserd],['ab',caseab],['fl',casefl],['ex',done],
 ['ss',nop],['fp',casefp],['cs',nop],['bd',nop],['lg',nop],['hc',casehc],['hy',casehy],['nh',casenh],['nm',casenm],['nn',casenn],['sv',casesv],
 ['os',caseos],['ls',casels],['cc',casecc],['c2',casec2],['em',caseem],['af',caseaf],['hw',casehw],['mc',casemc],['pm',casepm],['pi',casepi],
 ['uf',caseuf],['pc',casepc],['ht',caseht],['cf',casecf]].forEach(function(x){contab.push({rq:PAIR(x[0].charCodeAt(0),x[0].charCodeAt(1)),f:x[1],mx:0})});
while(contab.length<NM)contab.push({rq:0,f:null,mx:0});

try{main()}catch(e){if(e!==EXIT)throw e}
return {out:OUT,status:error&0o377};
}


/* ---------- what the programs share ---------- */
function cmd(name,path,run){P.command({names:[name],path:path,noHelpFlag:true,run:run})}
function err(t){P.typeLine(t,'err')}
function st(n){P.queue(function(){P.status(n)})} /* the exit status, once what it wrote is out */
function errOpen(t){P.typeLine(t,'err',null,{open:true})} /* a prompt left on its line */
function node(f){var n=P.find(f),r=n&&P.unread(n);return n&&r&&!r.prot?n:null}
function why(f){return P.find(f)?'Permission denied':P.why(f)} /* perror() after open() said no */
function bytesOf(n){return n.type==='d'?'':P.joined(P.text(n))}
/* a file as open() and read() give it: the macro packages and terminal tables come with nroff when the file system here has no copy */
function fileText(f){var n=node(f);if(n)return bytesOf(n);if(!P.find(f)&&LIB[f]!=null)return LIB[f];return null}
function stdin(then){P.input([],function(L){then(P.joined(L))})}
/* what a glass terminal shows of a line: a backspace or carriage return lets the next character write over the one there, the
   Model 37's half-line and reverse line feeds (ESC 7, 8, 9) and its shifts (SO, SI) move nothing on it, other controls show nothing */
function crt(l){
  if(!/[\x00-\x08\x0a-\x1f\x7f]/.test(l))return l;
  var o=[],c=0;
  for(var i=0;i<l.length;i++){
    var k=l.charCodeAt(i);
    if(k===8){if(c)c--;continue}
    if(k===13){c=0;continue}
    if(k===27){i++;continue}
    if(k===9){var n=c+8&~7;while(c<n){if(o[c]==null)o[c]=' ';c++}continue}
    if(k<32||k===127)continue;
    o[c++]=l.charAt(i);
  }
  for(i=0;i<o.length;i++)if(o[i]==null)o[i]=' ';
  return o.join('');
}
/* a program's output as it wrote it: [['o',text] or ['e',text] ...], the standard output and its errors in turn. To the glass it is
   shown as crt() has it; to a pipe or a file byte for byte */
function show(out,skip){
  var piped=P.piped(),ob='',eb='';
  function so(end){
    var L=ob.split('\n');ob=L.pop();
    if(end&&ob){L.push(ob);ob='';L.open=true}
    if(!L.length)return;
    if(!piped){var op=L.open;L=L.map(crt);L.open=op}
    P.say(L);
  }
  function se(end){var L=eb.split('\n');eb=L.pop();L.forEach(function(l){err(l)});if(end&&eb){errOpen(eb);eb=''}}
  out.forEach(function(x,i){if(i<(skip||0))return;if(x[0]==='o'){if(eb)se(true);ob+=x[1]}else{so();eb+=x[1]}});
  so(true);se(true);
}

/* ---------- nroff: NROFF() above, run to the end of its input. When it needs its standard input (no file named, "-", or a .rd
   request) it waits for that, showing what it has said till then, and runs again with it ---------- */
var NEEDIN={};
cmd('nroff','/usr/bin',function(a,raw,words){
  var args=words.slice(1),input=null,shown=0;
  (function go(){
    var S=input==null?null:{text:input,pos:0},out=[];
    try{
      var r=NROFF(args,{out:out,open:fileText,exists:function(f){return fileText(f)!=null},now:P.now(),stdinTty:!P.stdin(),
        ttyIn:function(){if(!S)throw NEEDIN;return S}});
    }catch(e){
      if(e!==NEEDIN)throw e;
      show(out,shown);shown=out.length;
      stdin(function(s){input=s;go()});
      return;
    }
    show(r.out,shown);st(r.status);
  })();
});

/* ---------- col: usr.bin/col.c. Reverse and half-line motions (ESC 7, 8, 9, VT) are done by keeping the last 256 half-lines and
   writing each out when it can no longer change: half-lines it cannot move to become ESC 9; overstrikes stay as backspaces unless -b;
   -f keeps half-line forward feeds; -h makes tabs of spaces. It reads only its standard input ---------- */
cmd('col','/usr/bin',function(a,raw,words){
  var A=words.slice(1),bflag=0,hflag=0,fflag=0,me=words[0];
  for(var i=0;i<A.length;i++){
    if(A[i].charAt(0)!=='-'){err(me+': bad option '+A[i]);st(2);return}
    for(var j=1;j<A[i].length;j++){
      var c=A[i].charAt(j);
      if(c==='b')bflag++;else if(c==='h')hflag++;else if(c==='f')fflag++;
      else{err(me+': bad option letter '+c);st(2);return}
    }
  }
  stdin(function(s){
    var PL=256,GREEK=0o200,page=[],lb=new Array(801).fill(0),line=0,half=0,cp=0,lp=0,ll=0,llh=0,mustwr=PL,pcp=0,o='',cline=0,gflag=0,greek=0;
    function lbuff(){var k=0,t='';while(lb[k])t+=String.fromCharCode(lb[k++]);return t}
    function store(n){page[n%PL]=lbuff()}
    function fetch(n){lb.fill(0);line=0;lp=0;var p=page[n%PL];if(p!=null)for(var k=0;k<p.length;k++)lb[k]=p.charCodeAt(k)}
    function emit(t,lineno){
      if(!t.length)return;
      while(cline<lineno-1){o+='\n';pcp=0;cline+=2}
      if(cline!==lineno){o+='\x1b9';cline++}
      if(pcp)o+='\r';
      pcp=0;
      for(var p=0;;){
        var ncp=pcp;
        while(t.charCodeAt(p++)===32)if((++ncp&7)===0&&hflag){pcp=ncp;o+='\t'}
        if(--p>=t.length)break;
        while(pcp<ncp){o+=' ';pcp++}
        var k=t.charCodeAt(p);
        if(gflag!==(k&GREEK)&&k!==8){o+=gflag?'\x0f':'\x0e';gflag^=GREEK}
        o+=String.fromCharCode(k&~GREEK);
        if(t.charCodeAt(p++)===8)pcp--;else pcp++;
      }
    }
    function incr(){store(ll++);if(ll>llh)llh=ll;if(ll>=mustwr&&page[ll%PL]!=null){emit(page[ll%PL],ll-PL);mustwr++;page[ll%PL]=null}fetch(ll)}
    function decr(){if(ll>mustwr-PL){store(ll--);fetch(ll)}}
    function outc(c){
      if(lp>cp){line=0;lp=0}
      while(lp<cp){if(lb[line]===0){lb[line]=32;lp++}else if(lb[line]===8)lp--;else lp++;line++}
      while(lb[line]===8)line+=2;
      if(bflag||lb[line]===0||lb[line]===32)lb[line]=c;
      else{
        var c1=lb[++line],c2,c3;lb[line++]=8;c2=lb[line];lb[line++]=c;
        while(c1){c3=lb[line];lb[line++]=c1;c1=c2;c2=c3}
        lp=0;line=0;
      }
    }
    for(var i=0;i<s.length;i++){
      var c=s.charCodeAt(i)&0o377;
      switch(c){
      case 10:incr();incr();cp=0;continue;
      case 0:continue;
      case 27:
        c=i+1<s.length?s.charCodeAt(++i):-1;
        if(c===55){decr();decr()}
        else if(c===56){if(fflag)decr();else if(--half< -1){decr();decr();half+=2}}
        else if(c===57){if(fflag)incr();else if(++half>0){incr();incr();half-=2}}
        continue;
      case 0o16:greek=GREEK;continue;
      case 0o17:greek=0;continue;
      case 0o13:decr();decr();continue;
      case 13:cp=0;continue;
      case 9:cp=cp+8&-8;continue;
      case 8:if(cp>0)cp--;continue;
      case 32:cp++;continue;
      default:c&=0o177;if(c>32&&c<0o177){outc(c|greek);cp++}
      }
    }
    for(i=0;i<PL;i++)if(page[(mustwr+i)%PL]!=null)emit(page[(mustwr+i)%PL],mustwr+i-PL);
    emit(' ',llh+1&-2);
    show([['o',o]]);st(0);
  });
});

/* ---------- colcrt: ucb/colcrt.c. A page of 267 half-lines by 132 columns: half-line motions put the half-line between two lines
   on a line of its own, underlining (_) becomes a line of - under the text (- alone: none at all; -2 every half-line). A file it cannot
   open leaves it reading a standard input it has closed: nothing ---------- */
cmd('colcrt','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),suppresul=0,printall=0;
  while(A.length&&A[0].charAt(0)==='-'){
    var c=A[0].charAt(1);
    if(c==='')suppresul=1;else if(c==='2')printall=1;
    else{show([['o','usage: '+words[0]+' [ - ] [ -2 ] [ file ... ]\n']]);st(1);return}
    A.shift();
  }
  var page=[],outline=1,outcol=0,first=0,o='';
  for(var r=0;r<267;r++)page.push(new Array(132).fill(0));
  function rowStr(row){var t='';for(var k=0;k<132&&row[k];k++)t+=String.fromCharCode(row[k]);return t}
  function move(l,m){
    var L=page[l],M=page[m],k;
    for(k=0;k<132&&L[k];k++){
      if(L[k]===124){if(M[k]!==32&&M[k]!==124&&M[k]!==0)return}
      else if(L[k]!==32)return;
    }
    for(k=0;k<132&&L[k];k++)if(L[k]===124)M[k]=124;else if(M[k]===0)M[k]=32;
    L[0]=0;
  }
  function pflush(ol){
    var i,lastomit=0,l=ol;
    if(l>266)l=266;else l|=1;
    for(i=first|1;i<l;i++){move(i,i-1);move(i,i+1)}
    for(i=first;i<l;i++){
      if(printall===0&&lastomit===0&&page[i][0]===0){lastomit=1;continue}
      lastomit=0;o+=rowStr(page[i])+'\n';
    }
    var rest=page.slice(ol).map(function(x){return x.slice()});
    for(i=0;i<267;i++)page[i]=i<rest.length?rest[i]:new Array(132).fill(0);
    outline-=ol;outcol=0;first=1;
  }
  function plus(c,d){return c===124&&d===45||d===95}
  function run(s){
    for(var i=0;i<s.length;i++){
      var c=s.charCodeAt(i)&0o377;
      switch(c){
      case 10:if(outline>=265)pflush(62);outline+=2;outcol=0;continue;
      case 0o16:case 0o17:continue;
      case 0o33:
        c=i+1<s.length?s.charCodeAt(++i):-1;
        if(c===57){if(outline>=266)pflush(62);outline++}
        else if(c===56){if(outline>=1)outline--}
        else if(c===55){outline-=2;if(outline<0)outline=0}
        continue;
      case 8:if(outcol)outcol--;continue;
      case 9:outcol+=8;outcol&=~7;outcol--;c=32;
      default:
        if(outcol>=132){outcol++;continue}
        var row=outline,col=outcol;
        outcol++;
        if(c===95){if(suppresul)continue;row++;c=45}
        var P0=page[row];
        if(P0[col]===0){P0[col]=c;for(var k=col-1;k>=0&&P0[k]===0;k--)P0[k]=32}
        else if(plus(c,P0[col])||plus(P0[col],c))P0[col]=43;
        else if(P0[col]===32||P0[col]===0)P0[col]=c;
      }
    }
    pflush(outline);
  }
  if(!A.length){stdin(function(s){run(s);show([['o',o]]);st(0)});return}
  A.forEach(function(f){var n=node(f);run(n?bytesOf(n):'')});
  show([['o',o]]);st(0);
});

/* ---------- ul: ucb/ul.c. Underlining (_ and backspace) and overstruck bold become the terminal's own: its termcap entry, for
   $TERM or -t; one it has no entry for is taken as dumb (os), and its underlines and bolds are struck over on a second pass after a
   carriage return. -i puts the modes on a line of their own below ---------- */
var TERMCAP={ /* 4.3BSD's /etc/termcap (etc/termcap/termcap.src), the entries ul looks for */
  'su|dumb|un|unknown':':am:co#80:do=^J:',
  'sa|network':':tc=unknown:','sd|du|dialup':':tc=unknown:',
  'sl|lpr|printer|print|printing|line printer':':do=^J:le=^H:bs:co#132:hc:os:',
  'd0|vt100|vt100-am|vt100am|dec vt100':':do=^J:co#80:li#24:cl=50\\E[;H\\E[2J:sf=5\\ED:le=^H:bs:am:cm=5\\E[%i%d;%dH:nd=2\\E[C:up=2\\E[A:ce=3\\E[K:cd=50\\E[J:so=2\\E[7m:se=2\\E[m:us=2\\E[4m:ue=2\\E[m:md=2\\E[1m:mr=2\\E[7m:mb=2\\E[5m:me=2\\E[m:sr=5\\EM:'
};
function tgetent(name){
  var keys=Object.keys(TERMCAP);
  for(var i=0;i<keys.length;i++)if(keys[i].split('|').indexOf(name)>=0){
    var e=TERMCAP[keys[i]],m=/:tc=([^:]*):/.exec(e);
    if(m){var b=tgetent(m[1]);return e.replace(m[0],':')+(b||'')}
    return e;
  }
  return null;
}
function tgetflag(e,id){return new RegExp(':'+id+':').test(e)}
function tgetstr(e,id){
  var m=new RegExp(':'+id+'=([^:]*)').exec(e);if(!m)return null;
  var s=m[1].replace(/^[\d.]*\*?/,''); /* tputs() leaves out the padding */
  return s.replace(/\\E/g,'\x1b').replace(/\^(.)/g,function(x,c){return String.fromCharCode(c.charCodeAt(0)&0o37)}).replace(/\\(.)/g,function(x,c){return {n:'\n',r:'\r',t:'\t',b:'\b',f:'\f'}[c]||c});
}
cmd('ul','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),me=words[0],iflag=0,term=P.env.TERM,files=[],k;
  if(term==null||me.charAt(0)==='c'&&P.piped())term='lpr';
  for(k=0;k<A.length;k++){ /* getopt(argc, argv, "it:T:") */
    var w=A[k];
    if(w.charAt(0)!=='-'||w==='-'){files=A.slice(k);break}
    if(w==='--'){files=A.slice(k+1);break}
    for(var j=1;j<w.length;j++){
      var c=w.charAt(j);
      if(c==='i')iflag=1;
      else if(c==='t'||c==='T'){if(j+1<w.length)term=w.slice(j+1);else if(k+1<A.length)term=A[++k];else{err(me+': option requires an argument -- '+c);err('Usage: '+me+' [ -i ] [ -tTerm ] file...');st(1);return}break}
      else{err(me+': illegal option -- '+c);err('Usage: '+me+' [ -i ] [ -tTerm ] file...');st(1);return}
    }
  }
  var tc=tgetent(term)||'dumb:os:col#80:cr=^M:sf=^J:am:';
  var UP=tgetstr(tc,'up'),RIGHT=tgetstr(tc,'ri')||tgetstr(tc,'nd'),LEFT=tgetstr(tc,'le')||tgetstr(tc,'bc')||(tgetflag(tc,'bs')?'\b':null),
    SO=tgetstr(tc,'so'),SE=tgetstr(tc,'se'),US=tgetstr(tc,'us'),UE=tgetstr(tc,'ue'),DIM=tgetstr(tc,'mh'),BOLD=tgetstr(tc,'md'),
    REV=tgetstr(tc,'mr'),ME=tgetstr(tc,'me'),UC;
  if(!BOLD&&REV)BOLD=REV;
  if(!BOLD&&SO)BOLD=SO;
  if(!US&&SO){US=SO;UE=SE}
  if(!DIM&&SO)DIM=SO;
  if(!REV&&SO)REV=SO;
  if(!ME&&SE)ME=SE;
  UC=tgetstr(tc,'uc');
  var must_use_uc=UC&&!US,must_overstrike=tgetflag(tc,'os')&&!BOLD||tgetflag(tc,'ul')&&!US&&!UC;
  var NORMAL=0,ALTSET=1,SUPERSC=2,SUBSC=4,UNDERL=0o10,BOLDM=0o20;
  var ob=[],col=0,maxcol=0,mode=0,halfpos=0,upln=0,curmode=0,o='';
  function initbuf(){ob=[];for(var i=0;i<512;i++)ob.push({m:0,c:0});col=maxcol=0;mode&=ALTSET}
  function puts(s){if(s)o+=s.replace(/[\x80-\xff]/g,function(x){return String.fromCharCode(x.charCodeAt(0)&0o177)})}
  function outc(c){o+=String.fromCharCode(c);if(must_use_uc&&curmode&UNDERL){puts(LEFT);puts(UC)}}
  function setmode(n){
    if(!iflag){
      if(curmode!==NORMAL&&n!==NORMAL)setmode(NORMAL);
      switch(n){
      case NORMAL:if(curmode===UNDERL)puts(UE);else if(curmode!==NORMAL)puts(ME);break;
      case ALTSET:puts(REV);break;
      case SUPERSC:puts(US);puts(DIM);break;
      case SUBSC:puts(DIM);break;
      case UNDERL:puts(US);break;
      case BOLDM:puts(BOLD);break;
      default:puts(SO);
      }
    }
    curmode=n;
  }
  function trim(t){return t.replace(/ +$/,'')}
  function overstrike(){
    var t='',hadbold=0;
    for(var i=0;i<maxcol;i++){var m=ob[i].m;if(m===UNDERL)t+='_';else if(m===BOLDM){t+=String.fromCharCode(ob[i].c);hadbold=1}else t+=' '}
    o+='\r';t=trim(t);o+=t;
    if(hadbold){var u=t.replace(/_/g,' ');o+='\r'+u+'\r'+u}
  }
  function iattr(){
    var t='';
    for(var i=0;i<maxcol;i++)t+={0:' ',1:'g',2:'^',4:'v',8:'_',16:'!'}[ob[i].m]||'X';
    o+=trim(t)+'\n';
  }
  function flushln(){
    var last=NORMAL,had=0;
    for(var i=0;i<maxcol;i++){
      if(ob[i].m!==last){had++;setmode(ob[i].m);last=ob[i].m}
      if(ob[i].c===0){if(upln)puts(RIGHT);else outc(32)}else outc(ob[i].c);
    }
    if(last!==NORMAL)setmode(0);
    if(must_overstrike&&had)overstrike();
    o+='\n';
    if(iflag&&had)iattr();
    if(upln)upln--;
    initbuf();
  }
  function fwd(){var oc=col,om=maxcol;flushln();col=oc;maxcol=om}
  function reverse(){upln++;fwd();puts(UP);puts(UP);upln++}
  function filter(s){
    for(var i=0;i<s.length;i++){
      var c=s.charCodeAt(i)&0o377,x;
      switch(c){
      case 8:if(col>0)col--;continue;
      case 9:col=col+8&~7;if(col>maxcol)maxcol=col;continue;
      case 13:col=0;continue;
      case 0o16:mode|=ALTSET;continue;
      case 0o17:mode&=~ALTSET;continue;
      case 0o33:
        c=i+1<s.length?s.charCodeAt(++i):-1;
        if(c===56){if(halfpos===0){mode|=SUPERSC;halfpos--}else if(halfpos>0){mode&=~SUBSC;halfpos--}else{halfpos=0;reverse()}}
        else if(c===57){if(halfpos===0){mode|=SUBSC;halfpos++}else if(halfpos<0){mode&=~SUPERSC;halfpos++}else{halfpos=0;fwd()}}
        else if(c===55)reverse();
        else{show([['o',o],['e','Unknown escape sequence in input: 33, '+(c<0?'37777777777':c.toString(8))+'\n']]);st(1);return false}
        continue;
      case 95:x=ob[col];if(x.c)x.m|=UNDERL|mode;else x.c=95;
      case 32:col++;if(col>maxcol)maxcol=col;continue;
      case 10:flushln();continue;
      default:
        if(c<32)continue;
        x=ob[col];
        if(x.c===0){x.c=c;x.m=mode}
        else if(x.c===95){x.c=c;x.m|=UNDERL|mode}
        else if(x.c===c)x.m|=BOLDM|mode;
        else x.m=mode;
        col++;if(col>maxcol)maxcol=col;
      }
    }
    if(maxcol)flushln();
    return true;
  }
  initbuf();
  if(!files.length){stdin(function(s){if(filter(s)){show([['o',o]]);st(0)}});return}
  for(k=0;k<files.length;k++){
    var n=node(files[k]);
    if(!n){show([['o',o],['e',files[k]+': '+why(files[k])+'\n']]);st(1);return}
    if(!filter(bytesOf(n)))return;
  }
  show([['o',o]]);st(0);
});

/* ---------- soelim: ucb/soelim.c. Each .so file line at the start of a line is replaced by that file, itself soelim'd; one it
   cannot open is perror()'d and the .so line kept ---------- */
cmd('soelim','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),out=[];
  function o(t){if(out.length&&out[out.length-1][0]==='o')out[out.length-1][1]+=t;else out.push(['o',t])}
  function process(name,s){
    if(s==null){out.push(['e',name+': '+why(name)+'\n']);return -1}
    var i=0,c;
    function g(){return i<s.length?s.charAt(i++):null}
    for(;;){
      c=g();
      if(c==null)break;
      if(c==='.'){
        c=g();
        if(c!=='s')o('.');
        else{
          c=g();
          if(c!=='o')o('.s');
          else{
            do c=g();while(c===' '||c==='\t');
            var fname='';
            while(c!=null&&c!==' '&&c!=='\t'&&c!=='\n'){fname+=c;c=g()}
            if(!fname)o('.so');
            else{
              var n=node(fname);
              if(process(fname,n?bytesOf(n):null)<0)o('.so '+fname+'\n');
              continue;
            }
          }
        }
      }
      for(;;){if(c==null)break;o(c);if(c==='\n')break;c=g()}
      if(c==null)break;
    }
    return 0;
  }
  function done(){show(out);st(0)}
  if(!A.length){stdin(function(s){process('-',s);done()});return}
  var k=0;
  (function next(){
    if(k>=A.length){done();return}
    var f=A[k++];
    if(f==='-'){stdin(function(s){process(f,s);next()});return}
    var n=node(f);process(f,n?bytesOf(n):null);next();
  })();
});

/* ---------- checknr: ucb/checknr.c. Lines starting with a request are looked up among the requests of nroff and its macro
   packages (and the .de'd ones), and the pairs that open and close (.TS .TE, .ft, \f, \s ...) are matched; what is left unmatched
   is listed at the end of each file, the last first ---------- */
var KNOWN='$c $f $h $p $s (b (c (d (f (l (q (t (x (z )b )c )d )f )l )q )t )x )z ++ +c 1C 1c 2C 2c @( @) @C @D @F @I @M @c @e @f @h @m @n @o @p @r @t @z AB AE AF AI AL AM AS AT AU AX B B1 B2 BD BE BG BL BS BT BX C1 C2 CD CM CT D DA DE DF DL DS DT EC EF EG EH EM EN EQ EX FA FD FE FG FJ FK FL FN FO FQ FS FV FX H HC HD HM HO HU I ID IE IH IM IP IX IZ KD KE KF KQ KS LB LC LD LE LG LI LP MC ME MF MH ML MR MT ND NE NH NL NP NS OF OH OK OP P P1 PF PH PP PT PX PY QE QP QS R RA RC RE RL RP RQ RS RT S S0 S2 S3 SA SG SH SK SM SP SY T& TA TB TC TD TE TH TL TM TP TQ TR TS TX UL US UX VL WC WH XA XD XE XF XK XP XS [ [- [0 [1 [2 [3 [4 [5 [< [> [] ] ]- ]< ]> ][ ab ac ad af am ar as b ba bc bd bi bl bp br bx c. c2 cc ce cf ch cs ct cu da de di dl dn ds dt dw dy ec ef eh el em eo ep ev ex fc fi fl fo fp ft fz hc he hl hp ht hw hx hy i ie if ig in ip it ix lc lg li ll ln lo lp ls lt m1 m2 m3 m4 mc mk mo n1 n2 na ne nf nh nl nm nn np nr ns nx of oh os pa pc pi pl pm pn po pp ps q r rb rd re rm rn ro rr rs rt sb sc sh sk so sp ss st sv sz ta tc th ti tl tm tp tr u uf uh ul vs wh xp yr';
var BRACKETS='sz sz ft ft AL LE AS AE BL LE BS BE DF DE DL LE DS DE FS FE ML LE NS NE RL LE VL LE AB AE BD DE CD DE DS DE FS FE ID DE KF KE KS KE LD DE LG NL QS QE RS RE SM NL XA XE XS XE (b )b (c )c (d )d (f )f (l )l (q )q (x )x (z )z EQ EN TS TE [ ]';
cmd('checknr','/usr/ucb',function(a,raw,words){
  var A=words.slice(1),known=KNOWN.split(' '),br=[],stk=[],stktop=-1,lineno=0,fflag=0,sflag=0,nfiles,cfilename,out='',slot=0,k,i;
  var B=BRACKETS.split(' ');for(i=0;i<B.length;i+=2)br.push([B[i],B[i+1]]);
  var SZ=0,FT=1;
  function pr(t){out+=t}
  function usage(){pr('Usage: checknr -s -f -a.xx.yy.xx.yy... -c.xx.xx.xx...\n');show([['o',out]]);st(1)}
  function code(s,n){return n<s.length?s.charCodeAt(n):0}
  function binsrch(mac){
    var top=known.length-1,bot=0,mid,d;
    while(top>=bot){
      mid=top+bot>>1;var p=known[mid];
      d=code(p,0)-code(mac,0);if(d===0)d=code(p,1)-code(mac,1);
      if(d===0)return mid;
      if(d<0)bot=mid+1;else top=mid-1;
    }
    slot=bot;return -1;
  }
  function addmac(mac){if(binsrch(mac)>=0)return;known.splice(slot,0,mac.slice(0,2))}
  while(A.length&&A[0].charAt(0)==='-'){
    var w=A[0];
    switch(w.charAt(1)){
    case 'a':
      if((w.length-2)%6!==0){usage();return}
      for(var cp=3;cp-1<w.length;cp+=6){var o1=w.substr(cp,2),c1=w.substr(cp+3,2);br.push([o1,c1]);addmac(o1);addmac(c1)}
      break;
    case 'c':
      if((w.length-2)%3!==0){usage();return}
      for(cp=3;cp-1<w.length;cp+=3){if(w.charAt(cp+2)&&w.charAt(cp+2)!=='.'){usage();return}addmac(w.substr(cp,2))}
      break;
    case 'f':fflag=1;break;
    case 's':sflag=1;break;
    default:usage();return;
    }
    A.shift();
  }
  nfiles=A.length;
  function pe(n){if(nfiles>1)pr(cfilename+': ');pr(n+': ')}
  function top(){return stktop>=0?stk[stktop]:{opno:-1}}
  function prop(i){
    var s=stk[i];
    if(s.pl===0)pr('.'+br[s.opno][0]);
    else if(s.opno===SZ)pr('\\s'+s.pl+s.parm);
    else if(s.opno===FT)pr('\\f'+s.parm);
  }
  function complain(i){pe(stk[i].lno);pr('Unmatched ');prop(i);pr('\n')}
  function nomatch(mac){
    for(var j=stktop;j>=0;j--)if(mac===br[stk[j].opno][1]){
      if(j===stktop-2){
        if(stk[j+1].opno===FT&&stk[j+1].parm!=='R'&&stk[j+2].opno===FT&&stk[j+2].parm==='R'){stktop=j-1;return}
        pe(stk[j+1].lno);prop(j+1);pr(' does not match '+stk[j+2].lno+': ');prop(j+2);pr('\n');
      }else for(var i=j+1;i<=stktop;i++)complain(i);
      stktop=j-1;return;
    }
    pe(lineno);pr('Unmatched .'+mac+'\n');
  }
  function chkcmd(mac){
    if(stktop>=0&&mac===br[stk[stktop].opno][1]){stktop--;return}
    for(var i=0;i<br.length;i++){
      if(mac===br[i][0]){stk[++stktop]={opno:i,pl:0,parm:0,lno:lineno};return}
      if(mac===br[i][1]){nomatch(mac);return}
    }
  }
  function sp(c){return c===' '||c==='\t'||c==='\n'||c==='\r'||c==='\f'||c==='\v'}
  function process(s){
    stktop=-1;
    var L=[],p=0;
    while(p<s.length){var e=s.indexOf('\n',p);if(e<0||e-p>=255)e=Math.min(e<0?s.length:e+1,p+255);else e++;L.push(s.slice(p,e));p=e} /* fgets() into 256 characters */
    for(lineno=1;lineno<=L.length;lineno++){
      var line=L[lineno-1];
      if(line.charAt(0)==='.'){
        var m=(line.slice(1,5)+'\0\0\0\0').slice(0,4),mac;
        if(sp(m.charAt(0))){pe(lineno);pr('Empty command\n');mac=m}
        else if(sp(m.charAt(1)))mac=m.charAt(0);
        else if(sp(m.charAt(2)))mac=m.slice(0,2);
        else{if(m.charAt(0)!=='\\'||m.charAt(1)!=='"'){pe(lineno);pr('Command too long\n')}mac=m}
        mac=mac.replace(/\0.*$/,'');
        if(mac!=='.'&&binsrch(mac)<0&&!(mac.charAt(0)==='\\'&&mac.charAt(1)==='"')){pe(lineno);pr('Unknown command: .'+mac+'\n')}
        if(mac==='de'){
          var q=4;while(sp(line.charAt(q)))q++;
          if(q>=line.length){pe(lineno);pr('illegal define: '+line+'\n')}
          else{var nm=line.substr(q,2);if(sp(nm.charAt(1))||nm.charAt(1)==='\\'||nm.length<2)nm=nm.charAt(0);addmac(nm)}
        }
        chkcmd(mac);
      }
      for(i=0;i<line.length;i++)
        if(line.charAt(i)==='\\'&&(i===0||line.charAt(i-1)!=='\\')){
          if(!sflag&&line.charAt(++i)==='s'){
            var pl=line.charAt(++i),n;
            if(/[0-9]/.test(pl)){n=+pl;pl=' '}else n=0;
            while(/[0-9]/.test(line.charAt(++i)))n=10*n+ +line.charAt(i);
            i--;
            if(n===0){if(top().opno===SZ)stktop--;else{pe(lineno);pr('unmatched \\s0\n')}}
            else stk[++stktop]={opno:SZ,pl:pl,parm:n,lno:lineno};
          }else if(!fflag&&line.charAt(i)==='f'){
            n=line.charAt(++i);
            if(n==='P'){if(top().opno===FT)stktop--;else{pe(lineno);pr('unmatched \\fP\n')}}
            else stk[++stktop]={opno:FT,pl:1,parm:n,lno:lineno};
          }
        }
    }
    for(i=stktop;i>=0;i--)complain(i);
  }
  if(!nfiles){cfilename='stdin';stdin(function(s){process(s);show([['o',out]]);st(0)});return}
  var res=[];
  for(k=0;k<A.length;k++){
    cfilename=A[k];var nd=node(cfilename);
    if(!nd){res.push(['o',out]);out='';res.push(['e',cfilename+': '+why(cfilename)+'\n']);continue}
    process(bytesOf(nd));
  }
  res.push(['o',out]);show(res);st(0);
});

/* ---------- checkeq: usr.bin/checkeq.c. Each file's .EQ and .EN pairs, and its in-line equations between the delimiters (delim,
   $ at first), checked line by line ---------- */
cmd('checkeq','/usr/bin',function(a,raw,words){
  var A=words.slice(1),out='',delim='$';
  function pr(t){out+=t}
  function check(s){
    var start=0,line=0,eq=0,ndel=0,totdel=0,D=function(){return delim+delim},p=0;
    while(p<s.length){
      var e=s.indexOf('\n',p);if(e<0||e-p>=599)e=Math.min(e<0?s.length:e+1,p+599);else e++;
      var l=s.slice(p,e);p=e;line++;ndel=0;
      for(var i=0;i<l.length;i++)if(l.charAt(i)===delim)ndel++;
      if(l.slice(0,3)==='.EQ'){
        if(eq++)pr('   Spurious EQ, line '+line+'\n');
        if(totdel)pr('   EQ in '+D()+', line '+line+'\n');
      }else if(l.slice(0,3)==='.EN'){
        if(eq===0)pr('   Spurious EN, line '+line+'\n');else eq=0;
        if(totdel>0)pr('   EN in '+D()+', line '+line+'\n');
        start=0;
      }else if(eq&&l.slice(0,5)==='delim'){
        for(i=5;i<l.length;i++)if(l.charAt(i)!==' '){delim=l.charAt(i)==='o'&&l.charAt(i+1)==='f'?'':l.charAt(i);break}
        if(delim==='')pr('   Delim off, line '+line+'\n');else pr('   New delims '+D()+', line '+line+'\n');
      }
      if(ndel>0&&eq>0)pr('   '+D()+' in EQ, line '+line+'\n');
      if(ndel===0)continue;
      totdel+=ndel;
      if(totdel%2){
        if(start===0)start=line;
        else{pr('   '+(line-start+1)+' line '+D()+', lines '+start+'-'+line+'\n');start=line}
      }else{
        if(start>0){pr('   '+(line-start+1)+' line '+D()+', lines '+start+'-'+line+'\n');start=0}
        totdel=0;
      }
    }
    if(totdel)pr('   Unfinished '+D()+'\n');
    if(eq)pr('   Unfinished EQ\n');
  }
  if(!A.length){stdin(function(s){check(s);show([['o',out]]);st(0)});return}
  for(var k=0;k<A.length;k++){
    var n=node(A[k]);
    if(!n){show([['o',out],['e',A[k]+': '+why(A[k])+'\n']]);st(1);return}
    pr(A[k]+':\n');check(bytesOf(n));
  }
  show([['o',out]]);st(0);
});

/* ---------- deroff: usr.bin/deroff.c. Takes out requests, macro calls (their words kept, unless -m says which package's to
   drop), escapes, eqn (.EQ to .EN and between the delimiters) and tbl's lines; follows .so and .nx. -w a word a line ---------- */
cmd('deroff','/usr/bin',function(a,raw,words){
  var av=words.slice(1),o='',out=[],DONE={},stdinS=null;
  var YES=1,NO=0,MS=0,MM=1,ME=2,MA=3,ONE=1,TWO=2,NOCHAR=-2,SPECIAL=0,APOS=1,PUNCT=2,DIGIT=3,LETTER=4;
  var NONE=0,FNEST=1,NOMAC=2,MAC=3,PARAG=4,NBLK=6,COMX=1,COM=2;
  var wordflag=NO,msflag=NO,mac=ME,disp=NO,parag=NO,inmacro=NO,intable=NO,keepblock=YES,kflag=NO,errflg=0;
  var chars=new Array(256).fill(0),line=new Array(600).fill(0),lp=0,c=0,pc=0,ldelim=NOCHAR,rdelim=NOCHAR,argc,argv=0,fname='',files=[],filesp=0,infile,argconcat=0,namechain=[];
  var i,p;
  for(argc=av.length;argc>0&&av[argv].charAt(0)==='-'&&av[argv].length>1;--argc,++argv){
    var w=av[argv];
    for(p=1;p<w.length;++p)switch(w.charAt(p)){
    case 'p':parag=YES;break;
    case 'k':kflag=YES;break;
    case 'w':wordflag=YES;kflag=YES;break;
    case 'm':
      msflag=YES;keepblock=NO;
      switch(w.charAt(p+1)){case 'm':mac=MM;p++;break;case 's':mac=MS;p++;break;case 'e':mac=ME;p++;break;case 'a':mac=MA;p++;break;case 'l':disp=YES;p++;break;default:errflg++}
      break;
    default:errflg++;
    }
  }
  if(kflag)keepblock=YES;
  function flushO(){if(o){out.push(['o',o]);o=''}}
  function quit(code){flushO();show(out);st(code);throw DONE}
  if(errflg){out.push(['e','Deroff: usage: deroff [ -w ] [ -k] [ -m (a e m s l) ] [ file ] ... \n']);show(out);st(1);return}
  function stream(s){return {s:s,i:0,back:[]}}
  function opn(f){var n=node(f);if(!n){flushO();out.push(['e','Deroff: '+f+': '+why(f)+'\n']);quit(1)}return stream(bytesOf(n))}
  function getc(f){if(f.back.length)return f.back.pop();return f.i<f.s.length?f.s.charCodeAt(f.i++)&0o377:-1}
  function ungetc(x,f){if(x>=0)f.back.push(x)}
  function putchar(x){o+=typeof x==='number'?String.fromCharCode(x&0o377):x}
  function C(){return (c=getc(infile))===-1?eof():c===ldelim&&filesp===0?skeqn():c}
  function C1(){return (c=getc(infile))===-1?eof():c}
  function SKIP(){while(C()!==10);}
  function SKIP_TO_COM(){SKIP();SKIP();pc=c;while(C()!==46||pc!==10||C()>90)pc=c}
  function ch(x){return chars[x]||0}
  function skeqn(){
    while((c=getc(infile))!==rdelim)
      if(c===-1)c=eof();
      else if(c===34)while((c=getc(infile))!==34){if(c===-1)c=eof();else if(c===92)if((c=getc(infile))===-1)c=eof()}
    if(msflag)return c=120;
    return c=32;
  }
  function eof(){
    if(filesp>0)infile=files[--filesp];
    else if(argc>0){infile=files[0]=opn(av[argv]);--argc;++argv}
    else quit(0);
    return C();
  }
  function getfname(){
    while(C()===32);
    var f='';
    for(;c!==10&&c!==32&&c!==9&&c!==92;C())f+=String.fromCharCode(c);
    fname=f;
    while(c!==10)C();
    if(namechain.indexOf(fname)>=0){fname='';return}
    namechain.push(fname);
  }
  function lstr(arr,from){var t='';for(var k=from||0;arr[k];k++)t+=String.fromCharCode(arr[k]);return t}
  function textline(){if(wordflag){msputwords(0);return}o+=lstr(line)+'\n'}
  function regline(pfunc,cst){
    line[0]=c;lp=0;
    for(;;){
      if(c===92){line[lp]=32;backsl()}
      if(c===10)break;
      if(intable&&c===84){line[++lp]=C();if(c===123||c===125){line[lp-1]=32;line[lp]=C()}}
      else line[++lp]=C();
    }
    line[lp]=0;
    if(line[0]!==0)pfunc(cst);
  }
  function macro(){
    if(msflag){do SKIP();while(C()!==46||C()!==46||C()===46);if(c!==10)SKIP();return}
    SKIP();inmacro=YES;
  }
  function tbl(){while(C()!==46);SKIP();intable=YES}
  function stbl(){
    while(C()!==46);
    SKIP_TO_COM();
    if(c!==84||C()!==69){SKIP();pc=c;while(C()!==46||pc!==10||C()!==84||C()!==69)pc=c}
  }
  function eqn(){
    var c1,c2,dflg=1,last=0;
    SKIP();
    for(;;){
      if(C1()===46||c===39){
        while(C1()===32||c===9);
        if(c===69&&C1()===78){
          SKIP();
          if(msflag&&dflg){putchar('x');putchar(' ');if(last){putchar(last);putchar('\n')}}
          return;
        }
      }else if(c===100){
        if(C1()===101&&C1()===108)
          if(C1()===105&&C1()===109){
            while(C1()===32);
            if((c1=c)===10||(c2=C1())===10||c1===111&&c2===102&&C1()===102){ldelim=rdelim=NOCHAR}
            else{ldelim=c1;rdelim=c2}
          }
        dflg=0;
      }
      if(c!==10)while(C1()!==10){if(ch(c)===PUNCT)last=c;else if(c!==32)last=0}
    }
  }
  function backsl(){
    var bdelim;
    for(;;){
      switch(C()){
      case 34:SKIP();return;
      case 115:
        if(C()===92)backsl();
        else{while(C()>=48&&c<=57);ungetc(c,infile);c=48}
        --lp;return;
      case 102:case 110:case 42:if(C()!==40)return;
      case 40:
        if(msflag){if(C()===101){if(C()===109){line[lp]=45;return}}else if(c!==10)C();return}
        if(C()!==10)C();
        return;
      case 36:C();return;
      case 98:case 120:case 118:case 104:case 119:case 111:case 108:case 76:
        if((bdelim=C())===10)return;
        while(C()!==10&&c!==bdelim)if(c===92)backsl();
        return;
      case 92:if(inmacro)continue;
      default:return;
      }
    }
  }
  function sce(){
    var A='',n,k;
    while(C()!==10){A+=String.fromCharCode(c);if(A.length===10){SKIP();A='';break}}
    n=A?parseInt(A,10)||0:1;
    for(k=0;k<n;){
      if(C()===46){
        if(C()===99){
          if(C()===101){while(C()===32);if(c===48){SKIP();break}else SKIP()}
          else SKIP();
        }else if(c===80||C()===80){if(c!==10)SKIP();break}
        else if(c!==10)SKIP();
      }else{SKIP();k++}
    }
  }
  function refer(c1){
    var c2=0;
    if(c1!==10)SKIP();
    for(;;){
      if(C()!==46)SKIP();
      else if(C()!==93)SKIP();
      else{while(C()!==10)c2=c;if(ch(c2)===PUNCT)putchar(c2);return}
    }
  }
  function inpic(){
    var c1,p1=0;
    SKIP();c=10;
    for(;;){
      c1=c;
      if(C()===46&&c1===10){
        if(C()!==80){if(c===10)continue;SKIP();c=10;continue}
        if(C()!==69){if(c===10)continue;SKIP();c=10;continue}
        SKIP();return;
      }else if(c===34){
        while(C()!==34){
          if(c===92){if(C()===34)continue;ungetc(c,infile);backsl()}
          else line[p1++]=c;
        }
        line[p1++]=32;
      }else if(c===10&&p1!==0){
        line[p1]=0;
        if(wordflag)msputwords(NO);else o+=lstr(line)+'\n\n';
        p1=0;
      }
    }
  }
  function msputmac(cst){
    var s=0,t,found=0,last=0;
    if(wordflag){msputwords(YES);return}
    while(line[s]){
      while(line[s]===32||line[s]===9)putchar(line[s++]);
      for(t=s;line[t]!==32&&line[t]!==9&&line[t]!==0;++t);
      if(line[s]===34)s++;
      if(t>s+cst&&ch(line[s])===LETTER&&ch(line[s+1])===LETTER){
        while(s<t)if(line[s]===34)s++;else putchar(line[s++]);
        last=line[t-1];found++;
      }else if(found&&ch(line[s])===PUNCT&&line[s+1]===0)putchar(line[s++]);
      else{last=line[t-1];s=t}
    }
    putchar('\n');
    if(msflag&&ch(last)===PUNCT){putchar(last);putchar('\n')}
  }
  function msputwords(){
    var p,p1=0,k,nlet;
    for(;;){
      while(ch(line[p1])<DIGIT)if(line[p1++]===0)return;
      nlet=0;
      for(p=p1;(k=ch(line[p]))!==SPECIAL;++p)if(k===LETTER)++nlet;
      if(nlet>1&&ch(line[p1])===LETTER){
        while((k=ch(line[p-1]))===PUNCT||k===APOS)--p;
        while(p1<p)putchar(line[p1++]);
        putchar('\n');
      }else p1=p;
    }
  }
  function meputmac(cst){
    var cp=0,np,found=0,argno,last=0,inquote;
    if(wordflag){msputwords(YES);return}
    for(argno=0;line[cp];argno++){
      while(line[cp]===32||line[cp]===9)cp++;
      inquote=line[cp]===34;
      if(inquote)cp++;
      endarg:for(np=cp;line[np];np++){
        switch(line[np]){
        case 10:break endarg;
        case 9:case 32:if(inquote)continue;break endarg;
        case 34:
          if(inquote&&line[np+1]===34){line.splice(np,1);line.push(0);np++;continue}
          line[np]=32;break endarg;
        default:continue;
        }
      }
      if(argconcat===0||argconcat!==argno)putchar(' ');
      if(np-cp>cst&&(inquote||ch(line[cp])===LETTER)){for(;cp<np;cp++)putchar(line[cp]);last=line[np-1];found++}
      else if(found&&np-cp===1&&ch(line[cp])===PUNCT)putchar(line[cp]);
      else last=line[np-1];
      cp=np;
    }
    if(msflag&&ch(last)===PUNCT)putchar(last);
    putchar('\n');
  }
  function noblock(a1,a2){
    var c1,c2,eqnf=1,lct=0;
    SKIP();
    for(;;){
      while(C()!==46)if(c===10)continue;else SKIP();
      if((c1=C())===10)continue;
      if((c2=C())===10)continue;
      if(c1===a1&&c2===a2){
        SKIP();
        if(lct!==0){lct--;continue}
        if(eqnf)putchar('.');
        putchar('\n');return;
      }else if(a1===76&&c2===76){lct++;SKIP()}
      else if(c1===69&&c2===81){if(mac===ME&&a1===41||mac!==ME&&a1===68){eqn();eqnf=0}}
      else if(a1===102){if(mac===ME&&(c2===104||c2===112)||mac!==ME&&(c1===80||c2===80)){SKIP();return}}
      else SKIP();
    }
  }
  function PP(c12){putchar('.'+String.fromCharCode(c12>>8,c12&255));while(C()!==10)putchar(c);putchar('\n');return 0}
  function SH(c12){
    if(parag){
      putchar('.'+String.fromCharCode(c12>>8,c12&255));
      while(C()!==10)putchar(c);
      putchar(c);putchar('!');
      for(;;){while(C()!==10)putchar(c);putchar('\n');if(C()===46)return COM;putchar('!');putchar(c)}
    }
    SKIP_TO_COM();return COMX;
  }
  function MMHU(c12){if(parag){putchar('.'+String.fromCharCode(c12>>8,c12&255));while(C()!==10)putchar(c);putchar('\n')}else SKIP();return 0}
  function mepp(c12){PP(c12);return 0}
  function mefont(c12){argconcat=1;defcomline(c12);argconcat=0;return 0}
  var F={
    skip:function(){SKIP();return 0},domacro:function(){macro();return 0},nf:function(){noblock(102,105);return 0},ce:function(){sce();return 0},
    so:function(){getfname();if(fname)infile=files[++filesp]=opn(fname);return 0},
    nx:function(){getfname();if(!fname)quit(0);infile=files[filesp]=opn(fname);return 0},
    EQ:function(){eqn();return 0},intbl:function(){if(msflag)stbl();else tbl();return 0},outtbl:function(){intable=NO;return 0},
    PS:function(){if(!msflag)inpic();else noblock(80,69);return 0},
    skiptocom:function(){SKIP_TO_COM();return COMX},PP:PP,AU:function(){if(mac===MM)return 0;SKIP_TO_COM();return COMX},SH:SH,
    UX:function(){putchar(wordflag?'UNIX\n':'UNIX ');return 0},MMHU:MMHU,
    mesnblock:function(c12){noblock(41,c12&255);return 0},mssnblock:function(c12){noblock(c12>>8,69);return 0},
    meip:function(c12){if(parag)mepp(c12);else if(wordflag)regline(meputmac,ONE);else SKIP();return 0},
    mepp:mepp,mesh:function(c12){if(parag)mepp(c12);else if(wordflag)defcomline(c12);else SKIP();return 0},mefont:mefont
  };
  function T(s){return s.split(' ').map(function(e){var x=e.split(':');return {cond:+x[0],name:x[1].charCodeAt(0)<<8|x[1].charCodeAt(1),f:F[x[2]]}})}
  var troffmac='0:\\":skip 2:de:domacro 2:ig:domacro 2:am:domacro 6:nf:nf 6:ce:ce 0:so:so 0:nx:nx 0:tm:skip 0:hw:skip',
    ppmac='1:EQ:EQ 1:TS:intbl 1:TC:intbl 1:T&:intbl 0:TE:outtbl 0:PS:PS',
    msmac='0:TL:skiptocom 0:FS:skiptocom 0:OK:skiptocom 0:NR:skip 0:ND:skip 4:PP:PP 4:IP:PP 4:LP:PP 0:AU:AU 0:AI:AU 0:SH:SH 0:SN:SH 0:UX:UX 6:DS:mssnblock 6:KS:mssnblock 6:KF:mssnblock',
    mmmac='0:H :MMHU 0:HU:MMHU 4:P :PP 6:NS:mssnblock',
    memac='4:pp:mepp 4:lp:mepp 4:np:mepp 0:ip:meip 0:sh:mesh 0:uh:mesh 6:(l:mesnblock 6:(q:mesnblock 6:(b:mesnblock 6:(z:mesnblock 6:(c:mesnblock 6:(d:mesnblock 6:(f:mesnblock 6:(x:mesnblock 0:r :mefont 0:i :mefont 0:b :mefont 0:u :mefont 0:q :mefont 0:rb:mefont 0:bi:mefont 0:bx:mefont',
    manmac='4:BI:mefont 4:BR:mefont 4:IB:mefont 4:IR:mefont 4:RB:mefont 4:RI:mefont 4:PP:mepp 4:LP:mepp 4:HP:mepp';
  var mactab=T(troffmac).concat(T(ppmac));
  if(msflag)mactab=mactab.concat(mac===ME?T(memac):mac===MM?T(msmac).concat(T(mmmac)):mac===MS?T(msmac):mac===MA?T(manmac):[]);
  mactab.sort(function(x,y){return x.name-y.name});
  function defcomline(c12){
    var c1=c12>>8,c2=c12&255;
    if(msflag&&mac===MM&&c2===76){if(disp||c1===82)noblock(76,69);else{SKIP();putchar('.')}}
    else if(c1===46&&c2===46){if(msflag){SKIP();return}while(C()===46);}
    ++inmacro;
    if(mac===ME)regline(meputmac,ONE);
    else regline(msputmac,c1<=90&&msflag?ONE:TWO);
    --inmacro;
  }
  function comline(){
    var c1,c2,c12,st='com';
    for(;;){
      if(st==='com')while(C()===32||c===9);
      if((c1=c)===10)return;
      c2=C();
      if(c1===46&&c2!==46)inmacro=NO;
      if(msflag&&c1===91){refer(c2);return}
      if(parag&&mac===MM&&c1===80&&c2===10){o+='.P\n';return}
      if(c2===10)return;
      if(mac===ME&&(c2===32||c2===9))c2=32;
      c12=c1<<8|c2;
      var lb=0,ub=mactab.length-1,mid,mp,r=-1;
      while(lb<=ub){
        mid=lb+ub>>1;mp=mactab[mid];
        if(mp.name<c12)lb=mid+1;
        else if(mp.name>c12)ub=mid-1;
        else{
          var hit=mp.cond===NONE?1:mp.cond===FNEST?filesp===0:mp.cond===NOMAC?!inmacro:mp.cond===MAC?inmacro:mp.cond===PARAG?parag:mp.cond===NBLK?!keepblock:0;
          if(hit)r=mp.f(c12)||0;
          break;
        }
      }
      if(r===COMX){st='comx';continue}
      if(r===COM){st='com';continue}
      if(r>=0)return;
      defcomline(c12);return;
    }
  }
  for(i=97;i<=122;++i)chars[i]=LETTER;
  for(i=65;i<=90;++i)chars[i]=LETTER;
  for(i=48;i<=57;++i)chars[i]=DIGIT;
  chars[39]=chars[38]=APOS;
  chars[46]=chars[44]=chars[59]=chars[63]=chars[58]=PUNCT;
  function work(){
    try{for(;;){C();if(c===46||c===39)comline();else regline(textline,TWO)}}
    catch(e){if(e!==DONE)throw e}
  }
  if(argc===0){stdin(function(s){infile=files[0]=stream(s);work()});return}
  try{infile=files[0]=opn(av[argv]);--argc;++argv}catch(e){if(e!==DONE)throw e;return}
  work();
});


/* ---------- tbl: usr.bin/tbl (t0.c-t9.c, tb.c-tv.c), routine by routine. Between .TS and .TE it reads the options, the format
   lines and the data, and writes the nroff requests that measure each column (number registers 80 on), set the tabs and fields
   and draw the lines; everything else is copied. A data entry is a string, or a text block's name (a number: its character), as the
   C has a pointer or a small integer ---------- */
cmd('tbl','/usr/bin',function(a,raw,words){
  var MAXLIN=200,MAXHEAD=100,MAXCOL=20,MAXCHS=2000,CLLEN=10,SHORTLINE=4,CRIGHT=80,CLEFT=40,CMID=60,S1=31,S2=32,TMP=38,SF=35,SL=34,
    LSIZE=33,SIND=37,SVS=36,LEFT=1,RIGHT=2,THRU=3,TOP=1,BOT=2,BUFSIZ=1024,QUIT={},SPAN='\\^',
    MACROS='/usr/lib/tmac.s',PYMACS='/usr/lib/tmac.m';
  var expflg=0,ctrflg=0,boxflg=0,dboxflg=0,tab=9,linsize=0,pr1403=0,delim1=0,delim2=0,evenup=[],evenflg=0,F1=0,F2=0,allflg=0,leftover=0,
    textflg=0,left1flg=0,rightl=0,last='',table=[],style=[],ctop=[],font=[],csize=[],vsize=[],lefline=[],cll=[],stynum=[],nslin=0,nclin=0,
    sep=[],fullbot=[],instead=[],used=[],lused=[],rused=[],linestop=[],nlin=0,ncol=0,iline=1,ifile='Input',texname=97,texct=0,
    texstr='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWYXZ0123456789',linstart=0,tabin=null,o='',out=[],backup=[],oncol=0,
    watchout=0,once=0,topat=[],useln=0,sargv=words.slice(1),si=0,pending=[];
  function pr(t){o+=t}
  function chr(x){return String.fromCharCode(x)}
  function d2(n){return (n<10?'0':'')+n}
  function quit(code){if(o){out.push(['o',o]);o=''}show(out);st(code);throw QUIT}
  function error(s){if(o){out.push(['o',o]);o=''}out.push(['e','\n'+ifile+': line '+iline+': '+s+'\ntbl quits\n']);quit(1)}
  for(var h=0;h<MAXHEAD;h++){style.push([]);ctop.push([]);font.push([]);csize.push([]);vsize.push([]);lefline.push([])}
  /* t1.c */
  function swapin(){
    while(si<sargv.length&&sargv[si].charAt(0)==='-'){
      if(sargv[si]==='-ms'){sargv[si]=MACROS;break}
      if(sargv[si]==='-mm'){sargv[si]=PYMACS;break}
      if(sargv[si]==='-TX')pr1403=1;
      si++;
    }
    if(si>=sargv.length)return 0;
    ifile=sargv[si];
    var n=node(ifile);
    tabin=n?{s:bytesOf(n),i:0}:null;iline=1;
    pr('.ds f. '+ifile+'\n');
    if(!tabin)error("Can't open file");
    si++;
    return 1;
  }
  /* tb.c: input */
  function fgets(){
    if(!tabin||tabin.i>=tabin.s.length)return null;
    var e=tabin.s.indexOf('\n',tabin.i),n=e<0?tabin.s.length:e+1;
    if(n-tabin.i>BUFSIZ-1)n=tabin.i+BUFSIZ-1;
    var l=tabin.s.slice(tabin.i,n);tabin.i=n;return l;
  }
  function gets1(){
    iline++;
    var p=fgets();
    while(p==null){if(swapin()===0)return null;p=fgets()}
    if(p.charAt(p.length-1)==='\n')p=p.slice(0,-1);
    var nbl=0,k;for(k=p.length-1;k>0&&p.charAt(k)==='\\';k--)nbl++;
    if(linstart&&nbl%2){var q=gets1();p=p.slice(0,k+1)+(q==null?'':q)} /* an escaped newline in a table: the next line goes on in place of its backslashes */
    return p;
  }
  function un1getc(c){if(c===10)iline--;backup.push(c);if(backup.length>=500)error('too much backup')}
  function getc(){if(!tabin||tabin.i>=tabin.s.length)return -1;return tabin.s.charCodeAt(tabin.i++)}
  function get1char(){
    var c=backup.length?backup.pop():getc();
    if(c===-1){if(swapin()===0)error('unexpected EOF');c=getc()}
    if(c===10)iline++;
    return c<0?0:c;
  }
  /* ts.c */
  function prefix(small,big){return big.slice(0,small.length)===small}
  function letter(c){return c>=97&&c<=122||c>=65&&c<=90}
  function digit(c){return c>=48&&c<=57}
  function point(s){return typeof s==='string'}
  /* t3.c: the options line */
  var OPTS=['expand','EXPAND','center','CENTER','box','BOX','allbox','ALLBOX','doublebox','DOUBLEBOX','frame','FRAME','doubleframe','DOUBLEFRAME','tab','TAB','linesize','LINESIZE','delim','DELIM'];
  function getcomm(){
    expflg=ctrflg=boxflg=allflg=dboxflg=tab=linsize=delim1=0;
    texname=texstr.charCodeAt(texct=0);tab=9;
    pr('.nr '+LSIZE+' \\n(.s\n');
    var line=gets1()||'',cp,k;
    if(line.indexOf(';')<0){backrest(line);return}
    for(cp=0;cp<line.length&&line.charAt(cp)!==';';cp++){
      if(!letter(line.charCodeAt(cp)))continue;
      var found=0;
      for(k=0;k<OPTS.length;k++){
        var nm=OPTS[k];
        if(line.substr(cp,nm.length)!==nm)continue;
        var opt=nm.toLowerCase();
        if(opt==='expand')expflg=1;else if(opt==='center')ctrflg=1;else if(opt==='box'||opt==='frame')boxflg=1;else if(opt==='allbox')allflg=1;
        else if(opt==='doublebox'||opt==='doubleframe')dboxflg=1;else if(opt==='tab')tab=1;else if(opt==='linesize')linsize=1;else if(opt==='delim')delim1=1;
        cp+=nm.length;
        if(letter(line.charCodeAt(cp)))error('Misspelled global option');
        while(line.charAt(cp)===' ')cp++;
        var nb='';
        if(line.charAt(cp)==='(')while(cp+1<line.length&&line.charAt(++cp)!==')')nb+=line.charAt(cp);
        else cp--;
        if(opt==='tab'&&nb)tab=nb.charCodeAt(0);
        if(opt==='linesize')pr('.nr '+LSIZE+' '+nb+'\n');
        if(opt==='delim'){delim1=nb.charCodeAt(0)||0;delim2=nb.charCodeAt(1)||0}
        found=1;break;
      }
      if(!found)error('Illegal option');
    }
    backrest(line.slice(cp+1));
  }
  function backrest(s){un1getc(10);for(var k=s.length;k>0;)un1getc(s.charCodeAt(--k))}
  /* t4.c: the format lines */
  function getspec(){
    for(var icol=0;icol<MAXCOL;icol++){
      sep[icol]=-1;evenup[icol]=0;cll[icol]='';
      for(var i=0;i<MAXHEAD;i++){csize[i][icol]='';vsize[i][icol]='';font[i][icol]='';lefline[i][icol]=0;ctop[i][icol]=0;style[i][icol]=108}
    }
    nclin=ncol=0;oncol=0;left1flg=rightl=0;
    readspec();
    var t='.rm';for(i=0;i<ncol;i++)t+=' '+d2(80+i);pr(t+'\n');
  }
  function readspec(){
    var icol=0,c,sawchar=0,stopc,i,snp;
    while((c=get1char())){
      switch(c){
      default:if(c!==tab)error('bad table specification character');
      case 32:continue;
      case 10:if(sawchar===0)continue;
      case 44:case 46:
        ncol=Math.max(ncol,icol);
        if(lefline[nclin][ncol]>0){ncol++;rightl++}
        if(sawchar)nclin++;
        if(nclin>=MAXHEAD)error('too many lines in specification');
        icol=0;
        if(ncol===0||nclin===0)error('no specification');
        if(c===46){
          while((c=get1char())&&c!==10)if(c!==32&&c!==9)error('dot not last character on format line');
          for(icol=0;icol<ncol;icol++)if(sep[icol]<0)sep[icol]=icol+1<ncol?3:1;
          if(oncol===0)oncol=ncol;else if(oncol+2<ncol)error('tried to widen table in T&, not allowed');
          return;
        }
        sawchar=0;continue;
      case 67:case 83:case 82:case 78:case 76:case 65:c+=32;
      case 95:if(c===95)c=45;
      case 61:case 45:case 94:case 99:case 115:case 110:case 114:case 108:case 97:
        style[nclin][icol]=c;
        if(c===115&&icol<=0)error('first column can not be S-type');
        if(c===115&&style[nclin][icol-1]===97){pr(".tm warning: can't span a-type cols, changed to l\n");style[nclin][icol-1]=108}
        if(c===115&&style[nclin][icol-1]===110){pr(".tm warning: can't span n-type cols, changed to c\n");style[nclin][icol-1]=99}
        icol++;
        if(c===94&&nclin<=0)error('first row can not contain vertical span');
        if(icol>=MAXCOL)error('too many columns in table');
        sawchar=1;continue;
      case 98:case 105:c-=32;
      case 66:case 73:
        if(icol===0)continue;
        font[nclin][icol-1]=c===73?'2':'3';continue;
      case 116:case 84:if(icol>0)ctop[nclin][icol-1]=1;continue;
      case 100:case 68:if(icol>0)ctop[nclin][icol-1]=-1;continue;
      case 102:case 70:
        if(icol===0)continue;
        snp='';stopc=0;
        for(i=0;i<2;i++){
          c=get1char();
          if(i===0&&c===40){stopc=41;c=get1char()}
          if(c===0)break;
          if(c===stopc){stopc=0;break}
          if(stopc===0)if(c===32||c===tab)break;
          if(c===10){un1getc(c);break}
          snp+=chr(c);
          if(digit(c))break;
        }
        font[nclin][icol-1]=snp;
        if(stopc)if(get1char()!==stopc)error('Nonterminated font name');
        continue;
      case 80:case 112:case 86:case 118:
        if(icol<=0)continue;
        var isv=c===86||c===118;snp='';
        while((c=get1char())){
          if(c===32||c===tab||c===10)break;
          if(c===45||c===43){if(snp.length)break;snp+=chr(c)}
          else if(digit(c))snp+=chr(c);
          else break;
          if(snp.length>4)error(isv?'vertical spacing value too large':'point size too large');
        }
        if(isv)vsize[nclin][icol-1]=snp;
        else{csize[nclin][icol-1]=snp;if((parseInt(snp,10)||0)>36)error('point size unreasonable')}
        un1getc(c);continue;
      case 119:case 87:
        snp='';stopc=0;
        while((c=get1char())){
          if(snp===''&&c===40&&!stopc){stopc=41;continue}
          if(!stopc&&(c>57||c<48))break;
          if(stopc&&c===stopc)break;
          snp+=chr(c);
        }
        cll[icol-1]=snp;
        if(snp.length>CLLEN)error('column width too long');
        if(!stopc)un1getc(c);
        continue;
      case 101:case 69:if(icol<1)continue;evenup[icol-1]=1;evenflg=1;continue;
      case 48:case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:
        var sn=chr(c);
        while(digit(c=get1char()))sn+=chr(c);
        un1getc(c);
        sep[icol-1]=Math.max(sep[icol-1],parseInt(sn,10));
        continue;
      case 124:lefline[nclin][icol]++;if(icol===0)left1flg=1;continue;
      }
    }
    error('EOF reading table specification');
  }
  /* t5.c: the data */
  function gettbl(){
    var icol,ch,line;
    textflg=0;
    for(nlin=nslin=0;(line=gets1())!=null;nlin++){
      stynum[nlin]=nslin;
      if(prefix('.TE',line)){leftover=0;last=line;break}
      if(prefix('.TC',line)||prefix('.T&',line)){readspec();nslin++}
      if(nlin>=MAXLIN){leftover=line;break}
      fullbot[nlin]=0;
      if(line.charAt(0)==='.'&&!digit(line.charCodeAt(1))){instead[nlin]=line;continue}
      else instead[nlin]=0;
      if(nodata(nlin)){
        if((ch=oneh(nlin)))fullbot[nlin]=ch;
        nlin++;nslin++;instead[nlin]=0;fullbot[nlin]=0;
      }
      table[nlin]=[];for(var k=0;k<ncol+2;k++)table[nlin].push({col:null,rcol:null});
      if(line.length===1&&(line==='_'||line==='=')){fullbot[nlin]=line==='_'?45:61;continue}
      stynum[nlin]=nslin;
      nslin=Math.min(nslin+1,nclin-1);
      var rest=line;
      for(icol=0;icol<ncol;icol++){
        var T=table[nlin][icol];
        T.col=rest;T.rcol=null;ch=1;
        if(rest==='T{'){T.col=gettext(nlin,icol,font[stynum[nlin]][icol],csize[stynum[nlin]][icol]);rest=pending}
        else{
          var e=rest.indexOf(chr(tab));
          if(e<0){T.col=rest;rest='';ch=0}else{T.col=rest.slice(0,e);rest=rest.slice(e+1)}
          switch(ctype(nlin,icol)){
          case 110:var m=maknew(T.col);if(m){T.col=m[0];T.rcol=m[1]}break;
          case 97:T.rcol=T.col;T.col='';break;
          }
        }
        while(ctype(nlin,icol+1)===115)table[nlin][++icol].col='';
        if(ch===0)break;
      }
      while(++icol<ncol+2){table[nlin][icol].col='';table[nlin][icol].rcol=null}
    }
    if(line==null)last='';
    permute();
    if(textflg)untext();
  }
  function nodata(il){for(var c=0;c<ncol;c++)switch(ctype(il,c)){case 99:case 110:case 114:case 108:case 115:case 97:return 0}return 1}
  function oneh(lin){var k=ctype(lin,0);for(var icol=1;icol<ncol;icol++)if(k!==ctype(lin,icol))return 0;return k}
  function permute(){
    var irow,jcol,is,start,strig;
    for(jcol=0;jcol<ncol;jcol++)
      for(irow=1;irow<nlin;irow++)
        if(vspand(irow,jcol,0)){
          is=prev(irow);
          if(is<0)error('Vertical spanning in first row not allowed');
          start=table[is][jcol].col;strig=table[is][jcol].rcol;
          while(irow<nlin&&vspand(irow,jcol,0))irow++;
          table[--irow][jcol].col=start;table[irow][jcol].rcol=strig;
          while(is<irow){table[is][jcol].rcol=null;table[is][jcol].col=SPAN;is=next(is)}
        }
  }
  function vspand(ir,ij,ifform){
    if(ir<0||ir>=nlin||instead[ir])return 0;
    if(ifform===0&&ctype(ir,ij)===94)return 1;
    var T=table[ir]&&table[ir][ij];
    if(T&&T.rcol!=null||fullbot[ir])return 0;
    return vspen(T?T.col:null);
  }
  function vspen(s){return point(s)&&s===SPAN?1:0}
  /* t6.c: the widths */
  function maktab(){
    var icol,ilin,tsep,k,ik,vforml,il,text,doubled=[],acase=[],s;
    function FN(i,c){return font[stynum[i]][c]}
    function SZ(i,c){return csize[stynum[i]][c]}
    for(icol=0;icol<ncol;icol++){
      doubled[icol]=acase[icol]=0;
      pr('.nr '+(icol+CRIGHT)+' 0\n');
      for(text=0;text<2;text++){
        if(text)pr('.'+d2(icol+80)+'\n.rm '+d2(icol+80)+'\n');
        for(ilin=0;ilin<nlin;ilin++){
          if(instead[ilin]||fullbot[ilin])continue;
          vforml=ilin;
          for(il=prev(ilin);il>=0&&vspen(table[il][icol].col);il=prev(il))vforml=il;
          if(fspan(vforml,icol))continue;
          if(filler(table[ilin][icol].col))continue;
          var ct=ctype(vforml,icol);
          if(ct===97){
            acase[icol]=1;s=table[ilin][icol].col;
            if(typeof s==='number'&&text){
              if(doubled[icol]===0)pr('.nr '+S1+' 0\n.nr '+S2+' 0\n');
              doubled[icol]=1;
              pr('.if \\n('+chr(s)+'->\\n('+S2+' .nr '+S2+' \\n('+chr(s)+'-\n');
            }
          }
          if((ct===97||ct===110)&&table[ilin][icol].rcol!=null){
            if(doubled[icol]===0&&text===0)pr('.nr '+S1+' 0\n.nr '+S2+' 0\n');
            doubled[icol]=1;
            if(real(s=table[ilin][icol].col)&&!vspen(s)){
              if(tx(s)!==text)continue;
              pr('.nr '+TMP+' ');wide(s,FN(vforml,icol),SZ(vforml,icol));pr('\n');
              pr('.if \\n('+S1+'<\\n('+TMP+' .nr '+S1+' \\n('+TMP+'\n');
            }
            if(text===0&&real(s=table[ilin][icol].rcol)&&!vspen(s)&&!barent(s)){
              pr('.nr '+TMP+' \\w'+chr(F1)+s+chr(F1)+'\n');
              pr('.if \\n('+S2+'<\\n('+TMP+' .nr '+S2+' \\n('+TMP+'\n');
            }
            continue;
          }
          if(ct===97||ct===110||ct===114||ct===99||ct===108){
            if(real(s=table[ilin][icol].col)&&!vspen(s)){
              if(tx(s)!==text)continue;
              pr('.nr '+TMP+' ');wide(s,FN(vforml,icol),SZ(vforml,icol));pr('\n');
              pr('.if \\n('+(icol+CRIGHT)+'<\\n('+TMP+' .nr '+(icol+CRIGHT)+' \\n('+TMP+'\n');
            }
          }
        }
      }
      if(acase[icol])pr('.if \\n('+S2+'>=\\n('+(icol+CRIGHT)+' .nr '+(icol+CRIGHT)+' \\n('+S2+'u+2n\n');
      if(doubled[icol]){
        pr('.nr '+(icol+CMID)+' \\n('+S1+'\n');
        pr('.nr '+TMP+' \\n('+(icol+CMID)+'+\\n('+S2+'\n');
        pr('.if \\n('+TMP+'>\\n('+(icol+CRIGHT)+' .nr '+(icol+CRIGHT)+' \\n('+TMP+'\n');
        pr('.if \\n('+TMP+'<\\n('+(icol+CRIGHT)+' .nr '+(icol+CMID)+' +(\\n('+(icol+CRIGHT)+'-\\n('+TMP+')/2\n');
      }
      if(cll[icol]){
        pr('.nr '+TMP+' '+cll[icol]+'n\n');
        pr('.if \\n('+(icol+CRIGHT)+'<\\n('+TMP+' .nr '+(icol+CRIGHT)+' \\n('+TMP+'\n');
      }
      for(ilin=0;ilin<nlin;ilin++)
        if((k=lspan(ilin,icol))){
          s=table[ilin][icol-k].col;
          if(!real(s)||barent(s)||vspen(s))continue;
          pr('.nr '+TMP+' ');
          wide(table[ilin][icol-k].col,FN(ilin,icol-k),SZ(ilin,icol-k));
          for(ik=k;ik>=0;ik--){pr('-\\n('+(CRIGHT+icol-ik));if(!expflg&&ik>0)pr('-'+sep[icol-ik]+'n')}
          pr('\n');
          pr('.if \\n('+TMP+'>0 .nr '+TMP+' \\n('+TMP+'/'+k+'\n');
          pr('.if \\n('+TMP+'<0 .nr '+TMP+' 0\n');
          for(ik=1;ik<=k;ik++){
            if(doubled[icol-k+ik])pr('.nr '+(icol-k+ik+CMID)+' +\\n('+TMP+'/2\n');
            pr('.nr '+(icol-k+ik+CRIGHT)+' +\\n('+TMP+'\n');
          }
        }
    }
    if(textflg)untext();
    if(evenflg){
      pr('.nr '+TMP+' 0\n');
      for(icol=0;icol<ncol;icol++){if(evenup[icol]===0)continue;pr('.if \\n('+(icol+CRIGHT)+'>\\n('+TMP+' .nr '+TMP+' \\n('+(icol+CRIGHT)+'\n')}
      for(icol=0;icol<ncol;icol++){
        if(evenup[icol]===0)continue;
        if(doubled[icol])pr('.nr '+(icol+CMID)+' (100*\\n('+(icol+CMID)+'/\\n('+(icol+CRIGHT)+')*\\n('+TMP+'/100\n');
        pr('.nr '+(icol+CRIGHT)+' \\n('+TMP+'\n');
      }
    }
    for(tsep=icol=0;icol<ncol;icol++)tsep+=sep[icol];
    if(expflg){
      pr('.nr '+TMP+' 0');
      for(icol=0;icol<ncol;icol++)pr('+\\n('+(icol+CRIGHT));
      pr('\n');
      pr('.nr '+TMP+' \\n(.l-\\n('+TMP+'\n');
      if(boxflg||dboxflg||allflg)tsep+=1;else tsep-=sep[ncol-1];
      pr('.nr '+TMP+' \\n('+TMP+'/'+tsep+'\n');
      pr('.if \\n('+TMP+'<0 .nr '+TMP+' 0\n');
    }else pr('.nr '+TMP+' 1n\n');
    pr('.nr '+(CRIGHT-1)+' 0\n');
    tsep=boxflg||allflg||dboxflg||left1flg?1:0;
    for(icol=0;icol<ncol;icol++){
      pr('.nr '+(icol+CLEFT)+' \\n('+(icol+CRIGHT-1)+'+('+tsep+'*\\n('+TMP+')\n');
      pr('.nr '+(icol+CRIGHT)+' +\\n('+(icol+CLEFT)+'\n');
      if(doubled[icol])pr('.nr '+(icol+CMID)+' +\\n('+(icol+CLEFT)+'\n');
      tsep=sep[icol];
    }
    if(rightl)pr('.nr '+(ncol+CRIGHT-1)+' (\\n('+(ncol+CLEFT-1)+'+\\n('+(ncol+CRIGHT-2)+')/2\n');
    pr('.nr TW \\n('+(ncol+CRIGHT-1)+'\n');
    if(boxflg||allflg||dboxflg)pr('.nr TW +'+sep[ncol-1]+'*\\n('+TMP+'\n');
    pr('.if t .if \\n(TW>\\n(.li .tm Table at line '+(iline-1)+' file '+ifile+' is too wide - \\n(TW units\n');
  }
  function wide(s,fn,size){
    if(point(s)){
      pr('\\w'+chr(F1));
      if(fn)putfont(fn);
      if(size)putsize(size);
      pr(s);
      if(fn)putfont('P');
      if(size)putsize('0');
      pr(chr(F1));
    }else pr('\\n('+chr(s)+'-');
  }
  function filler(s){return point(s)&&s.slice(0,2)==='\\R'}
  /* t7.c: the table itself */
  function runout(){
    if(boxflg||allflg||dboxflg)need();
    if(ctrflg){pr('.nr #I \\n(.i\n');pr('.in +(\\n(.lu-\\n(TWu-\\n(.iu)/2u\n')}
    pr('.fc '+chr(F1)+' '+chr(F2)+'\n');
    pr('.nr #T 0-1\n');
    deftail();
    for(var i=0;i<nlin;i++)putline(i,i);
    if(leftover)yetmore();
    pr('.fc\n');pr('.nr T. 1\n');pr('.T# 1\n');
    if(ctrflg)pr('.in \\n(#Iu\n');
  }
  function runtabs(lform,ldata){
    var c,ct,vforml,lf,t='.ta ';
    for(c=0;c<ncol;c++){
      vforml=lform;
      for(lf=prev(lform);lf>=0&&vspen(table[lf][c].col);lf=prev(lf))vforml=lf;
      if(fspan(vforml,c))continue;
      ct=ctype(vforml,c);
      if((ct===110||ct===97)&&table[ldata][c].rcol!=null&&lused[c])t+='\\n('+(c+CMID)+'u ';
      if(ct===110||ct===97||ct===99||ct===108||ct===114){
        var realsplit=(ct===97||ct===110)&&table[ldata][c].rcol!=null;
        if(realsplit?rused[c]:used[c]+lused[c])t+='\\n('+(c+CRIGHT)+'u ';
      }else if(ct===115){if(lspan(lform,c))t+='\\n('+(c+CRIGHT)+'u '}
    }
    pr(t+'\n');
  }
  function ifline(s){
    if(!point(s))return 0;
    if(s.charAt(0)==='\\')s=s.slice(1);
    if(s.length!==1)return 0;
    return s==='_'?45:s==='='?61:0;
  }
  function need(){
    var texlin=0,horlin=0;
    for(var i=0;i<nlin;i++){if(fullbot[i]!==0)horlin++;else if(instead[i])continue;else texlin++}
    pr('.ne '+texlin+'v+'+2*horlin+'p\n');
  }
  function deftail(){
    var i,c,lf,lw={v:0};
    for(i=0;i<MAXHEAD;i++)if(linestop[i])pr('.nr #'+chr(linestop[i]+96)+' 0-1\n');
    pr('.nr #a 0-1\n');pr('.eo\n');pr('.de T#\n');pr('.ds #d .d\n');pr('.if \\(ts\\n(.z\\(ts\\(ts .ds #d nl\n');
    pr('.mk ##\n');pr('.nr ## -1v\n');pr('.ls 1\n');
    for(i=0;i<MAXHEAD;i++)if(linestop[i])pr('.if \\n(#T>=0 .nr #'+chr(linestop[i]+96)+' \\n(#T\n');
    if(boxflg||allflg||dboxflg)
      if(fullbot[nlin-1]===0){
        if(!pr1403)pr('.if \\n(T. .vs \\n(.vu-\\n(.sp\n');
        pr('.if \\n(T. ');drawline(nlin,0,ncol,dboxflg?61:45,1,0);pr('\n.if \\n(T. .vs\n');
      }
    for(c=0;c<ncol;c++)
      if((lf=left(nlin-1,c,lw))>=0){
        pr('.if \\n(#'+chr(linestop[lf]+96)+'>=0 .sp -1\n');
        pr('.if \\n(#'+chr(linestop[lf]+96)+'>=0 ');
        tohcol(c);drawvert(lf,nlin-1,c,lw.v);pr("\\h'|\\n(TWu'\n");
      }
    if(boxflg||allflg||dboxflg){
      pr('.if \\n(#a>=0 .sp -1\n');pr(".if \\n(#a>=0 \\h'|\\n(TWu'");drawvert(0,nlin-1,ncol,dboxflg?2:1);pr('\n');
    }
    pr('.ls\n');pr('..\n');pr('.ec\n');
  }
  /* t8.c: one line of the table */
  function putline(i,nl){
    var c,lf,ct,form,lw={v:0},vspf=0,ip=-1,cmidx=0,exvspen=0,vforml,vct,chfont,s,size,fn;
    watchout=vspf=exvspen=0;
    if(i===0)once=0;
    if(i===0&&(allflg||boxflg||dboxflg))fullwide(0,dboxflg?61:45);
    if(instead[nl]===0&&fullbot[nl]===0)
      for(c=0;c<ncol;c++){
        s=table[nl][c].col;
        if(s==null)continue;
        if(vspen(s)){
          for(ip=nl;ip<nlin;ip=next(ip))if(!vspen(s=table[ip][c].col))break;
          if(typeof s==='number')pr('.ne \\n('+chr(s)+'|u+\\n(.Vu\n');
          continue;
        }
        if(point(s))continue;
        pr('.ne \\n('+chr(s)+'|u+\\n(.Vu\n');watchout=1;
      }
    if(linestop[nl])pr('.mk #'+chr(linestop[nl]+96)+'\n');
    lf=prev(nl);
    if(instead[nl]){pr(instead[nl]+'\n');return}
    if(fullbot[nl]){ct=fullbot[nl];if(ct===61||ct===45)fullwide(nl,ct);return}
    for(c=0;c<ncol;c++){
      if(instead[nl]===0&&fullbot[nl]===0)if(vspen(table[nl][c].col))vspf=1;
      if(lf>=0)if(vspen(table[lf][c].col))vspf=1;
    }
    if(vspf){pr('.nr #^ \\n(\\*(#du\n');pr('.nr #- \\n(#^\n')}
    vspf=0;chfont=0;
    for(c=0;c<ncol;c++){
      s=table[nl][c].col;
      if(s==null)continue;
      chfont=1; /* the C ors in the address of the column's font name: never 0 */
      if(point(s))continue;
      lf=prev(nl);
      if(lf>=0&&vspen(table[lf][c].col))
        pr('.if (\\n('+chr(s)+'|+\\n(^'+chr(97+c)+'-1v)>\\n(#- .nr #- +(\\n('+chr(s)+'|+\\n(^'+chr(97+c)+'-\\n(#--1v)\n');
      else pr('.if (\\n('+chr(s)+'|+\\n(#^-1v)>\\n(#- .nr #- +(\\n('+chr(s)+'|+\\n(#^-\\n(#--1v)\n');
    }
    if(allflg&&once>0)fullwide(i,45);
    once=1;
    runtabs(i,nl);
    if(allh(i)&&!pr1403){pr('.nr '+SVS+' \\n(.v\n');pr('.vs \\n(.vu-\\n(.sp\n')}
    if(chfont)pr('.nr '+S1+' \\n(.f\n');
    pr('.nr 35 1m\n');pr('\\&');
    vct=0;
    for(c=0;c<ncol;c++){
      if(watchout===0&&i+1<nlin&&(lf=left(i,c,lw))>=0){tohcol(c);drawvert(lf,i,c,lw.v);vct+=2}
      if(rightl&&c+1===ncol)continue;
      vforml=i;
      for(lf=prev(nl);lf>=0&&vspen(table[lf][c].col);lf=prev(lf))vforml=lf;
      form=ctype(vforml,c);
      if(form!==115){
        ct=c+CLEFT;
        if(form===97)ct=c+CMID;
        if(form===110&&table[nl][c].rcol!=null&&lused[c]===0)ct=c+CMID;
        pr("\\h'|\\n("+ct+"u'");
      }
      s=table[nl][c].col;fn=font[stynum[vforml]][c];size=csize[stynum[vforml]][c]||null;
      ct=ctype(vforml,c);
      var skipc=false;
      if((ct===110||ct===97)&&table[nl][c].rcol!=null){
        if(lused[c]){
          ip=prev(nl);
          if(ip>=0)if(vspen(table[ip][c].col)){
            if(exvspen===0){
              pr("\\v'-(\\n(\\*(#du-\\n(^"+chr(c+97)+'u');
              if(cmidx)pr('-((\\n(#-u-\\n(^'+chr(c+97)+'u)/2u)');
              vct++;pr("'");exvspen=1;
            }
          }
          pr(chr(F1)+chr(F2));puttext(s,fn,size);pr(chr(F1));
        }
        s=table[nl][c].rcol;form=1;
      }else if(ct===110||ct===97||ct===99)form=3;
      else if(ct===114)form=2;
      else if(ct===108)form=1;
      else if(ct===45||ct===61){
        if(real(table[nl][c].col)){if(o){out.push(['o',o]);o=''}out.push(['e',ifile+': line '+(iline-1)+': Data ignored on table line '+(i+1)+'\n'])}
        makeline(i,c,ct);skipc=true;
      }else skipc=true;
      if(skipc)continue;
      var realsplit=(ct===97||ct===110)&&table[nl][c].rcol!=null;
      if(realsplit?rused[c]:used[c]){
        if(ifline(s)){makeline(i,c,ifline(s));continue}
        if(filler(s)){pr("\\l'|\\n("+(c+CRIGHT)+'u\\&'+s.slice(2)+"'");continue}
        ip=prev(nl);
        cmidx=ctop[stynum[nl]][c]===0?1:0;
        if(ip>=0)if(vspen(table[ip][c].col)){
          if(exvspen===0){
            pr("\\v'-(\\n(\\*(#du-\\n(^"+chr(c+97)+'u');
            if(cmidx)pr('-((\\n(#-u-\\n(^'+chr(c+97)+'u)/2u)');
            vct++;pr("'");
          }
        }
        pr(chr(F1));
        if(form!==1)pr(chr(F2));
        if(vspen(s))vspf=1;else puttext(s,fn,size);
        if(form!==2)pr(chr(F2));
        pr(chr(F1));
      }
      if(ip>=0&&vspen(table[ip][c].col)){
        exvspen=c+1<ncol&&vspen(table[ip][c+1].col)&&topat[c]===topat[c+1]&&cmidx===(ctop[stynum[nl]][c+1]===0?1:0)&&left(i,c+1,lw)<0?1:0;
        if(exvspen===0){
          pr("\\v'(\\n(\\*(#du-\\n(^"+chr(c+97)+'u');
          if(cmidx)pr('-((\\n(#-u-\\n(^'+chr(c+97)+'u)/2u)');
          vct++;pr("'");
        }
      }else exvspen=0;
      if(vct>7&&c<ncol){pr('\n.sp-1\n\\&');vct=0}
    }
    pr('\n');
    if(allh(i)&&!pr1403)pr('.vs \\n('+SVS+'u\n');
    if(watchout)funnies(i,nl);
    if(vspf)
      for(c=0;c<ncol;c++)
        if(vspen(table[nl][c].col)&&(nl===0||(lf=prev(nl))<0||!vspen(table[lf][c].col))){pr('.nr ^'+chr(97+c)+' \\n(#^u\n');topat[c]=nl}
  }
  function puttext(s,fn,size){
    if(point(s)){
      putfont(fn);putsize(size);pr(s);
      if(fn)pr('\\f\\n('+S1);
      if(size!=null)putsize('0');
    }
  }
  function funnies(stl,lin){
    var c,s,pl,lw={v:0},dv,lf,ct=0,fn;
    pr('.mk ##\n');pr('.nr '+S1+' \\n(##\n');
    for(c=0;c<ncol;c++){
      s=table[lin][c].col;
      if(point(s)||s==null)continue;
      pr('.sp |\\n(##u-1v\n');pr('.nr '+SIND+' ');
      for(pl=stl;pl>=0&&!letter(ct=ctype(pl,c));pl=prev(pl));
      switch(ct){
      case 110:case 99:pr('(\\n('+(c+CLEFT)+'u+\\n('+(c-1+ctspan(lin,c)+CRIGHT)+'u-\\n('+chr(s)+'-u)/2u\n');break;
      case 108:pr('\\n('+(c+CLEFT)+'u\n');break;
      case 97:pr('\\n('+(c+CMID)+'u\n');break;
      case 114:pr('\\n('+(c+CRIGHT)+'u-\\n('+chr(s)+'-u\n');break;
      }
      pr('.in +\\n('+SIND+'u\n');
      fn=font[stynum[stl]][c];putfont(fn);
      pl=prev(stl);
      if(stl>0&&pl>=0&&vspen(table[pl][c].col)){
        pr('.sp |\\n(^'+chr(97+c)+'u\n');
        if(ctop[stynum[stl]][c]===0){
          pr('.nr '+TMP+' \\n(#-u-\\n(^'+chr(97+c)+'-\\n('+chr(s)+'|+1v\n');
          pr('.if \\n('+TMP+'>0 .sp \\n('+TMP+'u/2u\n');
        }
      }
      pr('.'+chr(s)+'+\n');pr('.in -\\n('+SIND+'u\n');
      if(fn)putfont('P');
      pr('.mk '+S2+'\n');pr('.if \\n('+S2+'>\\n('+S1+' .nr '+S1+' \\n('+S2+'\n');
    }
    pr('.sp |\\n('+S1+'u\n');
    for(c=dv=0;c<ncol;c++)
      if(stl+1<nlin&&(lf=left(stl,c,lw))>=0){
        if(dv++===0)pr('.sp -1\n');
        tohcol(c);dv++;drawvert(lf,stl,c,lw.v);
      }
    if(dv)pr('\n');
  }
  function putfont(fn){if(fn)pr((fn.length>1?'\\f(':'\\f')+fn.slice(0,2))}
  function putsize(s){if(s)pr('\\s'+s)}
  /* t9.c: a table longer than MAXLIN lines */
  function yetmore(){
    for(useln=0;useln<MAXLIN&&!table[useln];useln++);
    if(useln>=MAXLIN)error('Wierd.  No data in table.');
    table[0]=table[useln];
    for(useln=nlin-1;useln>=0&&(fullbot[useln]||instead[useln]);useln--);
    if(useln<0)error('Wierd.  No real lines in table.');
    domore(leftover);
    var l;
    while((l=gets1())!=null&&domore(l));
    last=l==null?'':l;
  }
  function domore(dataln){
    var icol,ch=1;
    if(prefix('.TE',dataln))return 0;
    if(dataln.charAt(0)==='.'&&!digit(dataln.charCodeAt(1))){pr(dataln+'\n');return 1}
    instead[0]=fullbot[0]=0;
    if(dataln==='_'||dataln==='='){fullbot[0]=dataln==='_'?45:61;putline(useln,0);return 1}
    var rest=dataln;
    for(icol=0;icol<ncol;icol++){
      var T=table[0][icol],e=rest.indexOf(chr(tab));
      if(e<0){T.col=rest;rest='';ch=0}else{T.col=rest.slice(0,e);rest=rest.slice(e+1)}
      T.rcol=null;
      switch(ctype(useln,icol)){
      case 110:var m=maknew(T.col);if(m){T.col=m[0];T.rcol=m[1]}break;
      case 97:T.rcol=T.col;T.col='';break;
      }
      while(ctype(useln,icol+1)===115)table[0][++icol].col='';
      if(ch===0)break;
    }
    while(++icol<ncol)table[0][icol].col='';
    putline(useln,0);
    return 1;
  }
  /* tb.c: which columns have anything in them */
  function checkuse(){
    for(var c=0;c<ncol;c++){
      used[c]=lused[c]=rused[c]=0;
      for(var i=0;i<nlin;i++){
        if(instead[i]||fullbot[i])continue;
        var k=ctype(i,c);
        if(k===45||k===61)continue;
        if(k===110||k===97){
          rused[c]|=real(table[i][c].rcol);
          if(!real(table[i][c].rcol))used[c]|=real(table[i][c].col);
          if(table[i][c].rcol!=null)lused[c]|=real(table[i][c].col);
        }else used[c]|=real(table[i][c].col);
      }
    }
  }
  function real(s){if(s==null)return 0;if(!point(s))return 1;return s===''?0:1}
  /* tc.c: the two field delimiters */
  function choochar(){
    var had=[],ilin,icol,k,s,j;
    F1=F2=0;
    /* the terminal here passes \001-\005 down a pipe as its own markup, not as bytes: piped, tbl leaves them for the next choices
       (\006 and \007), so that tbl | nroff still sees its fields */
    if(P.piped())had[2]=had[3]=had[5]=1;
    for(ilin=0;ilin<nlin;ilin++){
      if(instead[ilin]||fullbot[ilin])continue;
      for(icol=0;icol<ncol;icol++){
        k=ctype(ilin,icol);
        if(k===0||k===45||k===61)continue;
        s=table[ilin][icol].col;if(point(s))for(j=0;j<s.length;j++)had[s.charCodeAt(j)]=1;
        s=table[ilin][icol].rcol;if(point(s))for(j=0;j<s.length;j++)had[s.charCodeAt(j)]=1;
      }
    }
    s='\x02\x03\x05\x06\x07!%&#/?,:;<=>@`^~_{}+-*ABCDEFGHIJKMNOPQRSTUVWXYZabcdefgjkoqrstwxyz';
    for(j=0;j<s.length;j++)if(!had[s.charCodeAt(j)]){F1=s.charCodeAt(j);had[F1]=1;break}
    s='\x02\x03\x05\x06\x07:_~^`@;,<=>#%&!/?{}+-*ABCDEFGHIJKMNOPQRSTUVWXZabcdefgjkoqrstuwxyz';
    for(j=0;j<s.length;j++)if(!had[s.charCodeAt(j)]){F2=s.charCodeAt(j);break}
    if(F1===0||F2===0)error("couldn't find characters to use for delimiters");
  }
  /* tf.c: saving and putting back nroff's state */
  function savefill(){
    pr('.de '+SF+'\n.ps \\n(.s\n.vs \\n(.vu\n.in \\n(.iu\n.if \\n(.u .fi\n.if \\n(.j .ad\n.if \\n(.j=0 .na\n..\n.nf\n');
    pr('.nr #~ 0\n.if n .nr #~ 0.6n\n');
  }
  function rstofill(){pr('.'+SF+'\n')}
  function endoff(){
    var i;
    for(i=0;i<MAXHEAD;i++)if(linestop[i])pr('.nr #'+chr(97+i)+' 0\n');
    for(i=0;i<texct;i++)pr('.rm '+texstr.charAt(i)+'+\n');
    pr(last+'\n');
  }
  function ifdivert(){pr('.ds #d .d\n');pr('.if \\(ts\\n(.z\\(ts\\(ts .ds #d nl\n')}
  function saveline(){pr('.if \\n+(b.=1 .nr d. \\n(.c-\\n(c.-1\n');linstart=iline}
  function restline(){pr('.if \\n-(b.=0 .nr c. \\n(.c-\\n(d.-'+(iline-linstart)+'\n');linstart=0}
  function cleanfc(){pr('.fc\n')}
  /* tg.c: a text block, T{ ... T} */
  function gettext(ilin,icol,fn,sz){
    var line,vs;
    if(texname===0)error('Too many text block diversions');
    if(textflg===0){pr('.nr '+SL+' \\n(.lu\n');textflg=1}
    pr('.eo\n');pr('.am '+d2(icol+80)+'\n');pr('.br\n');pr('.di '+chr(texname)+'+\n');
    rstofill();
    if(fn)pr('.nr '+S1+' \\n(.f\n.ft '+fn+'\n');
    pr('.ft \\n(.f\n');
    vs=vsize[stynum[ilin]][icol];
    if(sz||vs){
      pr('.nr '+S2+' \\n(.v\n');
      if(!vs)vs='\\n(.s+2';
      if(sz)pr('.ps '+sz+'\n');
      pr('.vs '+vs+'\n');
      pr('.if \\n('+S2+'u>\\n(.vu .sp \\n('+S2+'u-\\n(.vu\n');
    }
    if(cll[icol])pr('.ll '+cll[icol]+'n\n');
    else pr('.ll \\n('+SL+'u*'+ctspan(ilin,icol)+'u/'+(ncol+1)+'u\n');
    pr('.if \\n(.l<\\n('+(icol+CRIGHT)+' .ll \\n('+(icol+CRIGHT)+'u\n');
    if(ctype(ilin,icol)===97)pr('.ll -2n\n');
    pr('.in 0\n');
    while((line=gets1())!=null){
      if(line.slice(0,2)==='T}'&&line.charCodeAt(2)===tab)break;
      if(line==='T}')break;
      pr(line+'\n');
    }
    if(fn)pr('.ft \\n('+S1+'\n');
    if(sz)pr('.br\n.ps\n.vs\n');
    pr('.br\n');pr('.di\n');pr('.nr '+chr(texname)+'| \\n(dn\n');pr('.nr '+chr(texname)+'- \\n(dl\n');pr('..\n');pr('.ec \\\n');
    pending=line!=null&&line.length>2?line.slice(3):'';
    var oname=texname;
    texname=texstr.charCodeAt(++texct)||0;
    return oname;
  }
  function untext(){rstofill();pr('.nf\n');pr('.ll \\n('+SL+'u\n')}
  /* ti.c: where lines meet */
  function interv(i,c){
    var ku,kl;
    if(c>=ncol||c===0){
      if(dboxflg){if(i===0)return BOT;if(i>=nlin)return TOP;return THRU}
      if(c>=ncol)return 0;
    }
    ku=i>0?lefdata(i-1,c):0;
    if(i+1>=nlin)kl=0;else kl=lefdata(allh(i)?i+1:i,c);
    if(ku===2&&kl===2)return THRU;
    if(ku===2)return TOP;
    if(kl===BOT)return 2;
    return 0;
  }
  function interh(i,c){
    var kl,kr;
    if(fullbot[i]===61||dboxflg&&(i===0||i>=nlin-1)){if(c===ncol)return LEFT;if(c===0)return RIGHT;return THRU}
    if(i>=nlin)return 0;
    kl=c>0?thish(i,c-1):0;
    if(kl<=1&&i>0&&allh(up1(i)))kl=c>0?thish(up1(i),c-1):0;
    kr=thish(i,c);
    if(kr<=1&&i>0&&allh(up1(i)))kr=c>0?thish(up1(i),c):0;
    if(kl===61&&kr===61)return THRU;
    if(kl===61)return LEFT;
    if(kr===61)return RIGHT;
    return 0;
  }
  function up1(i){i--;while(instead[i]&&i>0)i--;return i}
  /* tm.c: a numeric entry split at its decimal point */
  function maknew(str){
    var dpoint=-1,ba=-1,k,at;
    for(k=0;k<str.length;k++)if(str.charAt(k)==='\\'&&str.charAt(k+1)==='&')ba=k;
    if(ba<0){
      for(k=0;k<str.length;k++)
        if(str.charAt(k)==='.'&&!ineqn(k,str)&&(k>0&&digit(str.charCodeAt(k-1))||digit(str.charCodeAt(k+1))))dpoint=k;
      at=str.length;
      if(dpoint<0)for(;at>0;at--)if(digit(str.charCodeAt(at-1))&&!ineqn(at,str))break;
      if(dpoint<0&&at===0)return null;
      if(dpoint>=0)at=dpoint;
    }else at=ba;
    return [str.slice(0,at),str.slice(at)];
  }
  function ineqn(s,p){
    var ineq=0,c;
    for(var k=0;k<p.length;k++){
      if(s===k)return ineq;
      c=p.charCodeAt(k);
      if(ineq===0&&c===delim1)ineq=1;else if(ineq===1&&c===delim2)ineq=0;
    }
    return 0;
  }
  /* tt.c: the kind of each entry */
  function ctype(il,ic){if(instead[il]||fullbot[il])return 0;return style[stynum[il]][ic]||0}
  function fspan(i,c){c++;return c<ncol&&ctype(i,c)===115}
  function lspan(i,c){
    var k;
    if(ctype(i,c)!==115)return 0;
    c++;
    if(c<ncol&&ctype(i,c)===115)return 0;
    for(k=0;ctype(i,--c)===115;k++);
    return k;
  }
  function ctspan(i,c){var k;c++;for(k=1;c<ncol&&ctype(i,c)===115;k++)c++;return k}
  function tohcol(ic){if(ic===0)pr("\\h'|0'");else pr("\\h'(|\\n("+(ic+CLEFT)+'u+|\\n('+(ic+CRIGHT-1)+"u)/2u'")}
  function allh(i){
    var c,one=0,k;
    if(fullbot[i])return 1;
    for(c=0;c<ncol;c++){k=thish(i,c);if(k===0)return 0;if(k===1)continue;one=1}
    return one;
  }
  function thish(i,c){
    var t,s;
    if(c<0||i<0)return 0;
    t=ctype(i,c);
    if(t===95||t===45)return 45;
    if(t===61)return 61;
    if(t===94)return 1;
    if(fullbot[i])return fullbot[i];
    if(t===115)return thish(i,c-1);
    if(t===0)return 1;
    var pc=table[i][c];
    s=t===97?pc.rcol:pc.col;
    if(s==null||point(s)&&s==='')return 1;
    if(vspen(s))return 1;
    if((t=barent(s)))return t;
    return 0;
  }
  /* tu.c: horizontal lines */
  function makeline(i,c,lintype){
    var cr,type,shortl;
    type=thish(i,c);
    if(type===0)return;
    cr=c;
    var col=table[i][c].col;
    shortl=typeof col==='string'&&col.charAt(0)==='\\'?1:0;
    if(c>0&&!shortl&&thish(i,c-1)===type)return;
    if(shortl===0)for(cr=c;cr<ncol&&(ctype(i,cr)===115||type===thish(i,cr));cr++);
    else for(cr=c+1;cr<ncol&&ctype(i,cr)===115;cr++);
    drawline(i,c,cr-1,lintype,0,shortl);
  }
  function fullwide(i,lintype){
    var cr=0,cl;
    if(!pr1403)pr('.nr '+SVS+' \\n(.v\n.vs \\n(.vu-\\n(.sp\n');
    while(cr<ncol){
      cl=cr;
      while(i>0&&vspand(prev(i),cl,1))cl++;
      for(cr=cl;cr<ncol;cr++)if(i>0&&vspand(prev(i),cr,1))break;
      if(cl<ncol)drawline(i,cl,cr<ncol?cr-1:cr,lintype,1,0);
    }
    pr('\n');
    if(!pr1403)pr('.vs \\n('+SVS+'u\n');
  }
  function drawline(i,cl,cr,lintype,noheight,shortl){
    var exhr='',exhl='',lcount=0,ln,linpos,oldpos,nodata,lnch;
    switch(lintype){case 45:lcount=1;break;case 61:lcount=pr1403?1:2;break;case SHORTLINE:lcount=1;break}
    if(lcount<=0)return;
    nodata=cr-cl>=ncol||noheight||allh(i);
    if(!nodata)pr("\\v'-.5m'");
    for(ln=oldpos=0;ln<lcount;ln++){
      linpos=2*ln-lcount+1;
      if(linpos!==oldpos)pr("\\v'"+(linpos-oldpos)+"p'");
      oldpos=linpos;
      if(shortl===0){
        tohcol(cl);
        if(lcount>1){
          switch(interv(i,cl)){case TOP:exhl=ln===0?'1p':'-1p';break;case BOT:exhl=ln===1?'1p':'-1p';break;case THRU:exhl='1p';break}
          if(exhl)pr("\\h'"+exhl+"'");
        }else if(lcount===1){
          switch(interv(i,cl)){case TOP:case BOT:exhl='-1p';break;case THRU:exhl='1p';break}
          if(exhl)pr("\\h'"+exhl+"'");
        }
        if(lcount>1){
          switch(interv(i,cr+1)){case TOP:exhr=ln===0?'-1p':'+1p';break;case BOT:exhr=ln===1?'-1p':'+1p';break;case THRU:exhr='-1p';break}
        }else if(lcount===1){
          switch(interv(i,cr+1)){case TOP:case BOT:exhr='+1p';break;case THRU:exhr='-1p';break}
        }
      }else pr("\\h'|\\n("+(cl+CLEFT)+"u'");
      pr('\\s\\n('+LSIZE);
      if(linsize)pr("\\v'-\\n("+LSIZE+"p/6u'");
      if(shortl)pr("\\l'|\\n("+(cr+CRIGHT)+"u'");
      else{
        lnch='\\(ul';
        if(pr1403)lnch=lintype===2?'=':'\\(ru';
        if(cr+1>=ncol)pr("\\l'|\\n(TWu"+exhr+lnch+"'");
        else pr("\\l'(|\\n("+(cr+CRIGHT)+'u+|\\n('+(cr+1+CLEFT)+'u)/2u'+exhr+lnch+"'");
      }
      if(linsize)pr("\\v'\\n("+LSIZE+"p/6u'");
      pr('\\s0');
    }
    if(oldpos!==0)pr("\\v'"+(-oldpos)+"p'");
    if(!nodata)pr("\\v'+.5m'");
  }
  function getstop(){
    var i,c,k,lw={v:0},stopp=1;
    for(i=0;i<MAXLIN;i++)linestop[i]=0;
    for(i=0;i<nlin;i++)for(c=0;c<ncol;c++){k=left(i,c,lw);if(k>=0&&linestop[k]===0)linestop[k]=++stopp}
    if(boxflg||allflg||dboxflg)linestop[0]=1;
  }
  function left(i,c,lw){
    var kind,li=0,lj;
    lw.v=0;
    kind=lefdata(i,c);
    if(kind===0)return -1;
    if(i+1<nlin)if(lefdata(next(i),c)===kind)return -1;
    while(i>=0&&lefdata(i,c)===kind)i=prev(li=i);
    if(prev(li)===-1)li=0;
    lw.v=kind;
    for(lj=i+1;lj<li;lj++)if(instead[lj]&&instead[lj]==='.TH')return li;
    for(i=i+1;i<li;i++)if(fullbot[i])li=i;
    return li;
  }
  function lefdata(i,c){
    var ck;
    if(i>=nlin)i=nlin-1;
    if(ctype(i,c)===115){for(ck=c;ctype(i,ck)===115;ck--);if(thish(i,ck)===0)return 0}
    i=lefline[stynum[i]][c];
    if(i>0)return i;
    if(dboxflg&&c===0)return 2;
    if(allflg)return 1;
    if(boxflg&&c===0)return 1;
    return 0;
  }
  function next(i){while(i+1<nlin){i++;if(!fullbot[i]&&!instead[i])break}return i}
  function prev(i){while(--i>=0&&(fullbot[i]||instead[i]));return i}
  /* tv.c: vertical lines */
  function drawvert(start,end,c,lwid){
    var exb=null,ext=null,tp=0,sl,ln,pos,epb,ept,vm=118;
    end++;
    while(instead[end])end++;
    for(ln=0;ln<lwid;ln++){
      epb=ept=0;
      pos=2*ln-lwid+1;
      if(pos!==tp)pr("\\h'"+(pos-tp)+"p'");
      tp=pos;
      if(end<nlin){
        if(fullbot[end]||!instead[end]&&allh(end))epb=2;
        else switch(midbar(end,c)){case 45:exb='1v-.5m';break;case 61:exb='1v-.5m';epb=1;break}
      }
      if(lwid>1)switch(interh(end,c)){case THRU:epb-=1;break;case RIGHT:epb+=ln===0?1:-1;break;case LEFT:epb+=ln===1?1:-1;break}
      if(lwid===1)switch(interh(end,c)){case THRU:epb-=1;break;case RIGHT:case LEFT:epb+=1;break}
      if(start>0){
        sl=start-1;
        while(sl>=0&&instead[sl])sl--;
        if(sl>=0&&(fullbot[sl]||allh(sl)))ept=0;
        else if(sl>=0)switch(midbar(sl,c)){case 45:ext='.5m';break;case 61:ext='.5m';ept=-1;break;default:vm=109}
        else ept=-4;
      }else if(start===0&&allh(0)){ept=0;vm=109}
      if(lwid>1)switch(interh(start,c)){case THRU:ept+=1;break;case LEFT:ept+=ln===0?1:-1;break;case RIGHT:ept+=ln===1?1:-1;break}
      else if(lwid===1)switch(interh(start,c)){case THRU:ept+=1;break;case LEFT:case RIGHT:ept-=1;break}
      if(exb)pr("\\v'"+exb+"'");
      if(epb)pr("\\v'"+epb+"p'");
      pr('\\s\\n('+LSIZE);
      if(linsize)pr("\\v'-\\n("+LSIZE+"p/6u'");
      pr("\\h'-\\n(#~u'");
      pr("\\L'|\\n(#"+chr(linestop[start]+96)+'u-'+(vm===118?'1v':'\\n(35u'));
      if(ext)pr('-('+ext+')');
      if(exb)pr('-('+exb+')');
      pos=ept-epb;
      if(pos)pr((pos>=0?'+':'')+pos+'p');
      pr("'\\s0\\v'\\n(\\*(#du-\\n(#"+chr(linestop[start]+96)+'u+'+(vm===118?'1v':'\\n(35u'));
      if(ext)pr('+'+ext);
      if(ept)pr((-ept>0?'+':'')+(-ept)+'p');
      pr("'");
      if(linsize)pr("\\v'\\n("+LSIZE+"p/6u'");
    }
  }
  function midbar(i,c){var k=midbcol(i,c);if(k===0&&c>0)k=midbcol(i,c-1);return k}
  function midbcol(i,c){
    var ct;
    while((ct=ctype(i,c))===115)c--;
    if(ct===45||ct===61)return ct;
    if((ct=barent(table[i][c].col)))return ct;
    return 0;
  }
  function barent(s){
    if(s==null||!point(s))return 1;
    if(s.charAt(0)==='\\')s=s.slice(1);
    if(s.length!==1)return 0;
    return s==='_'?45:s==='='?61:0;
  }
  function tx(s){return typeof s==='number'?1:0} /* tx(): a text block */
  /* t2.c: one table; t1.c: the input */
  function tableput(){
    saveline();savefill();ifdivert();cleanfc();getcomm();getspec();gettbl();getstop();checkuse();choochar();maktab();runout();
    rstofill();endoff();restline();
  }
  function main(){
    try{
      if(sargv.length)swapin();
      var line;
      while((line=gets1())!=null){pr(line+'\n');if(prefix('.TS',line))tableput()}
      quit(0);
    }catch(e){if(e!==QUIT)throw e}
  }
  if(!sargv.length||sargv.every(function(x){return x.charAt(0)==='-'})){
    stdin(function(s){tabin={s:s,i:0};main()});return;
  }
  main();
});


/* ---------- eqn and neqn: usr.bin/eqn (e.y and the routines named for what they build: text.c, over.c, sqrt.c, shift.c, pile.c,
   matrix.c, paren.c, fromto.c, diacrit.c, font.c, size.c, move.c, funny.c, integral.c, mark.c, eqnbox.c, io.c, lex.c, lookup.c).
   neqn is the same built with NEQN, for nroff: half-line motions and no point sizes. The grammar is parsed as yacc's parser does
   (/usr/lib/yaccpar), with the tables 4.3BSD's yacc makes of e.y; each token's text is in the one buffer lex reads into, as in the C,
   so an action sees what is there when it runs ---------- */
var YY={tokens:{CONTIG:257,QTEXT:258,SPACE:259,THIN:260,TAB:261,MATRIX:262,LCOL:263,CCOL:264,RCOL:265,COL:266,MARK:267,LINEUP:268,SUM:269,INT:270,PROD:271,UNION:272,INTER:273,LPILE:274,PILE:275,CPILE:276,RPILE:277,ABOVE:278,DEFINE:279,TDEFINE:280,NDEFINE:281,DELIM:282,GSIZE:283,GFONT:284,INCLUDE:285,FROM:286,TO:287,OVER:288,SQRT:289,SUP:290,SUB:291,SIZE:292,FONT:293,ROMAN:294,ITALIC:295,BOLD:296,FAT:297,UP:298,DOWN:299,BACK:300,FWD:301,LEFT:302,RIGHT:303,DOT:304,DOTDOT:305,HAT:306,TILDE:307,BAR:308,UNDER:309,VEC:310,DYAD:311},LAST:560,FLAG:-1000,ERRCODE:256,exca:[-1,1,0,-1,-2,0],act:[34,60,61,52,152,59,58,59,58,151,150,149,132,59,58,131,88,89,141,67,69,62,68,65,66,63,64,67,69,62,68,65,66,63,64,67,69,62,68,65,66,63,64,119,120,121,122,34,53,123,130,128,140,139,87,138,135,86,78,77,105,2,76,75,79,21,20,137,19,18,57,55,17,111,16,92,15,81,14,13,12,11,90,8,7,126,118,117,91,116,115,113,124,22,34,93,50,114,1,94,95,96,97,0,0,0,0,0,0,56,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,36,35,37,38,39,48,34,0,0,0,6,51,40,32,41,42,43,28,31,29,30,0,0,129,104,0,0,0,129,129,129,129,10,134,129,23,27,24,25,26,9,45,47,46,44,33,112,36,35,37,38,39,48,34,88,89,144,6,51,40,32,41,42,43,28,31,29,30,133,129,129,119,120,121,122,88,89,136,127,10,0,0,23,27,24,25,26,9,45,47,46,44,33,3,36,35,37,38,39,48,34,106,107,108,6,5,40,32,41,42,43,28,31,29,30,0,0,0,0,0,0,0,0,0,0,0,10,0,0,23,27,24,25,26,9,45,47,46,44,33,36,35,37,38,39,48,0,0,0,0,6,51,40,32,41,42,43,28,31,29,30,0,0,145,146,147,148,0,0,0,0,0,10,0,0,23,27,24,25,26,9,45,47,46,44,33,0,36,35,37,38,39,48,54,0,0,0,6,5,40,32,41,42,43,28,31,29,30,0,80,0,0,0,0,0,0,0,0,0,10,0,0,23,27,24,25,26,9,45,47,46,44,33,0,36,35,37,38,39,48,0,0,0,0,6,0,40,32,41,42,43,28,31,29,30,0,0,0,0,0,0,0,0,0,0,0,10,0,0,23,27,24,25,26,9,45,47,46,44,33,4,0,0,49,0,0,0,70,71,72,73,74,0,0,125,0,0,0,0,82,83,84,85,125,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,98,99,100,101,102,103,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,109,110,49,0,0,0,0,0,0,0,0,0,0,0,49,0,0,0,0,0,0,0,0,0,0,0,49,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,142,0,143,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,49],pact:[-29,-1000,17,-1000,-285,-1000,111,111,111,111,111,-60,-61,-64,-65,-283,64,-1000,111,111,111,111,-66,-241,-1000,-1000,-1000,-241,-1000,-1000,-1000,-1000,-1000,-48,64,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-241,-241,-241,-241,-1000,-285,-1000,111,111,111,111,111,111,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-285,-269,-269,-269,-277,64,64,64,64,111,111,-123,-269,-269,-269,-269,-220,-1000,-1000,-1000,-1000,-1000,-1000,-76,-1000,-1000,-1000,-1000,-285,-277,-277,-277,-285,-285,-74,17,-75,-110,-113,-277,-277,-1000,-69,-58,-1000,-68,-70,-71,-105,-1000,-1000,-1000,-1000,-1000,-1000,111,-1000,111,-1000,64,-1000,-1000,-1000,-1000,-1000,-1000,-1000,-1000,64,64,64,64,-277,-285,17,-114,-115,-116,-121,-1000,-1000,-1000,-1000],pgo:[0,98,60,414,96,93,91,97,90,158,89,87,86,92,327,85,109,84,83,81,80,79,78,48,76,74,73,72,71,70,69,68,66,65,54],r1:[0,1,1,1,2,2,2,2,4,5,6,6,7,7,7,7,8,10,11,12,13,15,15,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,24,30,31,32,33,29,29,29,29,29,29,29,29,28,16,25,25,26,26,26,9,9,19,20,22,21,17,18,18,18,18,23,14,27,27,27,27,27,27,27,27,27,27,34,34],r2:[0,1,1,0,1,2,2,1,2,1,1,2,4,4,4,4,1,1,1,1,2,2,0,3,2,2,2,2,2,4,4,4,4,4,3,3,4,3,3,1,3,1,4,3,2,2,2,2,2,4,1,2,2,2,2,1,1,1,1,1,1,1,1,1,1,2,2,2,2,0,1,3,1,1,1,1,2,1,1,1,2,1,1,3,1,1,1,1,1,1,1,1,1,1,1],chk:[-1000,-1,-2,256,-3,268,267,-17,-18,297,289,-19,-20,-21,-22,-24,-25,-27,-30,-31,-32,-33,-5,292,294,295,296,293,274,276,277,275,270,302,123,258,257,259,260,261,269,271,272,273,301,298,300,299,262,-3,-4,268,288,-23,-14,-28,-16,-29,291,290,286,287,306,310,311,308,309,304,307,305,-3,-3,-3,-3,-3,123,123,123,123,-23,-14,-2,-3,-3,-3,-3,123,-34,257,258,-34,-34,123,-2,-34,-34,-34,-34,-3,-3,-3,-3,-3,-3,-9,-2,-9,-9,-9,-3,-3,-26,303,-6,-7,-8,-10,-11,-12,263,264,265,266,125,-13,-14,-15,-16,125,278,125,125,125,-13,-34,125,-7,125,123,123,123,123,-3,-3,-2,-9,-9,-9,-9,125,125,125,125],def:[3,-2,1,2,4,7,0,0,0,0,0,0,0,0,0,39,0,41,0,0,0,0,0,0,77,78,79,0,72,73,75,74,50,0,0,84,85,86,87,88,89,90,91,92,0,0,0,0,9,5,6,0,0,0,0,0,0,44,81,82,63,64,55,56,57,58,59,60,61,62,24,25,26,27,28,0,0,0,0,0,0,69,45,46,47,48,0,76,93,94,80,65,66,0,51,52,53,54,8,23,34,35,22,43,0,70,0,0,0,37,38,40,0,0,10,0,0,0,0,16,17,18,19,83,33,0,42,0,29,0,30,31,32,36,67,68,11,49,0,0,0,0,20,21,71,0,0,0,0,12,13,14,15]}; /*TABLES*/
function EQN(argv,NEQN,io){
  var FATAL=1,ROM=49,ITAL=NEQN?49:50,BLD=NEQN?49:51,EOF=-1,OUT=io.out,o='',QUIT={};
  var T=YY.tokens,CONTIG=T.CONTIG,QTEXT=T.QTEXT,SPACE=T.SPACE,THIN=T.THIN,TAB=T.TAB,SUM=T.SUM,PROD=T.PROD,UNION=T.UNION,INTER=T.INTER,
    SUB=T.SUB,SUP=T.SUP,FWD=T.FWD,BACK=T.BACK,UP=T.UP,DOWN=T.DOWN,HAT=T.HAT,VEC=T.VEC,DYAD=T.DYAD,BAR=T.BAR,UNDER=T.UNDER,DOT=T.DOT,
    TILDE=T.TILDE,DOTDOT=T.DOTDOT,DEFINE=T.DEFINE,NDEFINE=T.NDEFINE,TDEFINE=T.TDEFINE,DELIM=T.DELIM,GSIZE=T.GSIZE,GFONT=T.GFONT,INCLUDE=T.INCLUDE;
  var dbg=0,lp=[],ct=0,used=[],ps=0,deltaps=3,gsize=10,gfont=ITAL,ft=0,curfile=null,ifile=0,linect=0,eqline=0,svargc=0,svargv,eht=[],ebase=[],
    lfont=[],rfont=[],eqnreg=0,eqnht=0,lefteq=0,righteq=0,lastchar=0,markline=0,noeqn=0,yyval=0,yylval=0,fromflg=0,lf=0,rf=0,cs=[],csp=0,psp=0;
  var TOKEN={s:''},ibuf=[],PUSHBACK=300,SSIZE=400;
  function VERT(n){return NEQN?20*n:((n+1)/3|0)*3}
  function EFFPS(p){return p>=6?p:6}
  function max(i,j){return i>j?i:j}
  function dv(a,b){return a/b|0}
  function printf(t){o+=t}
  function putchar(c){o+=typeof c==='number'?String.fromCharCode(c&0o377):c;return c}
  function chr(c){return String.fromCharCode(c&0o377)}
  function flush(){if(o){OUT.push(['o',o]);o=''}}
  function eqnexit(n){flush();throw {quit:n}}
  function error(fatal,s){
    if(fatal>0)printf('eqn fatal error: ');
    var where='\nfile '+svargv[ifile]+', between lines '+eqline+' and '+linect+'\n';
    printf(s+where);flush();
    OUT.push(['e','eqn: '+(fatal>0?'fatal error: ':'')+s+where]);
    if(fatal>0)eqnexit(1);
  }
  function cut(s,n){return s.slice(0,n)} /* %.20s */
  /* lex.c */
  function gtc(){
    for(;;){
      if(ibuf.length)return ibuf.pop();
      lastchar=curfile.i<curfile.s.length?curfile.s.charCodeAt(curfile.i++)&0o377:EOF;
      if(lastchar===10)linect++;
      if(lastchar!==EOF)return lastchar;
      if(++ifile>svargc)return EOF;
      linect=1;
      if(openinfile()===0)continue;
      return EOF;
    }
  }
  function openinfile(){
    if(svargv[ifile]==='-'){curfile=io.stdin();return 0}
    var s=io.open(svargv[ifile]);
    if(s!=null){curfile={s:s,i:0};return 0}
    error(FATAL,"can't open file "+svargv[ifile]);
    return 1;
  }
  function putbak(c){ibuf.push(c)}
  function pbstr(s){if(ibuf.length>=PUSHBACK)error(FATAL,'pushback overflow');for(var k=s.length;k>0;)putbak(s.charCodeAt(--k))}
  function yylex(){
    var c,tp;
    for(;;){
      while((c=gtc())===32||c===10);
      yylval=c;
      switch(c){
      case EOF:return EOF;
      case 126:return SPACE;
      case 94:return THIN;
      case 9:return TAB;
      case 123:return 123;
      case 125:return 125;
      case 34:
        var s='';
        while((c=gtc())!==34&&c!==10){
          if(c===92)if((c=gtc())!==34)s+='\\';
          s+=chr(c);
          if(s.length>=SSIZE){TOKEN.s=s;error(FATAL,'quoted string '+cut(s,20)+'... too long')}
        }
        TOKEN.s=s;yylval=TOKEN;
        if(c===10)error(!FATAL,'missing " in '+cut(s,20));
        return QTEXT;
      }
      if(c===righteq)return EOF;
      putbak(c);
      getstr(TOKEN,SSIZE);
      if(dbg)printf('.\tlex token = |'+TOKEN.s+'|\n');
      if((tp=deftbl.get(TOKEN.s))!=null){
        putbak(32);pbstr(tp);putbak(32);
        if(dbg)printf('.\tfound '+TOKEN.s+'|='+tp+'|\n');
      }else if((tp=KEYS[TOKEN.s])==null){
        if(dbg)printf('.\t'+TOKEN.s+' is not a keyword\n');
        return CONTIG;
      }
      else if(tp===DEFINE||tp===NDEFINE||tp===TDEFINE)define(tp);
      else if(tp===DELIM)delim();
      else if(tp===GSIZE)globsize();
      else if(tp===GFONT)globfont();
      else if(tp===INCLUDE)error(!FATAL,'Include not yet implemented');
      else return tp;
    }
  }
  function getstr(buf,n){
    var c,s='';
    while((c=gtc())===32||c===10);
    if(c===EOF){buf.s='';return}
    while(c!==32&&c!==9&&c!==10&&c!==123&&c!==125&&c!==34&&c!==126&&c!==94&&c!==righteq&&c!==EOF){
      if(c===92)if((c=gtc())!==34)s+='\\';
      s+=chr(c);
      if(--n<=0){buf.s=s;error(FATAL,'token '+cut(s,20)+'... too long')}
      c=gtc();
    }
    if(c===123||c===125||c===34||c===126||c===94||c===9||c===righteq&&c!==EOF)putbak(c);
    buf.s=s;yylval=buf;
  }
  function cstr(buf,quote,maxs){
    var del,c,s='';
    while((del=gtc())===32||del===9||del===10);
    if(quote){for(;(c=gtc())!==del&&c!==EOF;){s+=chr(c);if(s.length>=maxs){buf.s=s;return 1}}}
    else{s=chr(del);for(;(c=gtc())!==32&&c!==9&&c!==10&&c!==EOF;){s+=chr(c);if(s.length>=maxs){buf.s=s;return 1}}}
    buf.s=s;
    if(c===EOF)error(FATAL,'Unexpected end of input at '+cut(s,20));
    return 0;
  }
  function define(type){
    getstr(TOKEN,SSIZE);
    if(type!==DEFINE){cstr(TOKEN,1,SSIZE);return}
    var p1=TOKEN.s;
    if(cstr(TOKEN,1,SSIZE))error(FATAL,'Unterminated definition at '+cut(TOKEN.s,20));
    deftbl.set(p1,TOKEN.s);
    if(dbg)printf('.\tname '+p1+' defined as '+TOKEN.s+'\n');
  }
  function delim(){
    yyval=eqnreg=0;
    if(cstr(TOKEN,0,SSIZE))error(FATAL,'Bizarre delimiters at '+cut(TOKEN.s,20));
    lefteq=TOKEN.s.charCodeAt(0)||0;righteq=TOKEN.s.charCodeAt(1)||0;
    if(lefteq===111&&righteq===102)lefteq=righteq=0;
  }
  /* lookup.c */
  var KEYS={sub:SUB,sup:SUP,'.EN':EOF,from:T.FROM,to:T.TO,sum:SUM,hat:HAT,vec:VEC,dyad:DYAD,dot:DOT,dotdot:DOTDOT,bar:BAR,tilde:TILDE,
    under:UNDER,prod:PROD,'int':T.INT,integral:T.INT,union:UNION,inter:INTER,pile:T.PILE,lpile:T.LPILE,cpile:T.CPILE,rpile:T.RPILE,
    over:T.OVER,sqrt:T.SQRT,above:T.ABOVE,size:T.SIZE,font:T.FONT,fat:T.FAT,roman:T.ROMAN,italic:T.ITALIC,bold:T.BOLD,left:T.LEFT,
    right:T.RIGHT,delim:DELIM,define:DEFINE,tdefine:NEQN?TDEFINE:DEFINE,ndefine:NEQN?DEFINE:NDEFINE,gsize:GSIZE,'.gsize':GSIZE,
    gfont:GFONT,include:INCLUDE,up:UP,down:DOWN,fwd:FWD,back:BACK,mark:T.MARK,lineup:T.LINEUP,matrix:T.MATRIX,col:T.COL,lcol:T.LCOL,
    ccol:T.CCOL,rcol:T.RCOL};
  var RES={'>=':'\\(>=','<=':'\\(<=','==':'\\(==','!=':'\\(!=','+-':'\\(+-','->':'\\(->','<-':'\\(<-',inf:'\\(if',infinity:'\\(if',
    partial:'\\(pd',half:'\\f1\\(12\\fP',prime:'\\f1\\(fm\\fP',dollar:'\\f1$\\fP',nothing:'',times:'\\(mu',del:'\\(gr',grad:'\\(gr'};
  if(NEQN){RES['<<']='<<';RES['>>']='>>';RES.approx='~\b\\d~\\u';RES.cdot="\\v'-.5'.\\v'.5'";RES['...']='...';RES[',...,']=',...,'}
  else{RES['<<']="<\\h'-.3m'<";RES['>>']=">\\h'-.3m'>";RES.approx="\\v'-.2m'\\z\\(ap\\v'.25m'\\(ap\\v'-.05m'";RES.cdot="\\v'-.3m'.\\v'.3m'";
    RES['...']="\\v'-.3m'\\ .\\ .\\ .\\ \\v'.3m'";RES[',...,']=',\\ .\\ .\\ .\\ ,\\|'}
  ('alpha:a beta:b gamma:g GAMMA:G delta:d DELTA:D epsilon:e omega:w OMEGA:W lambda:l LAMBDA:L mu:m nu:n theta:h THETA:H phi:f PHI:F pi:p '+
   'PI:P sigma:s SIGMA:S xi:c XI:C zeta:z iota:i eta:y kappa:k rho:r tau:t omicron:o upsilon:u UPSILON:U psi:q PSI:Q chi:x').split(' ').forEach(function(x){x=x.split(':');RES[x[0]]='\\(*'+x[1]});
  RES.EPSILON='\\f1E\\fP';
  'and for if Re Im sin cos tan sec csc arc asin acos atan asec acsc sinh coth tanh cosh lim log max min ln exp det'.split(' ').forEach(function(w){RES[w]='\\f1'+w+'\\fP'});
  var deftbl=new Map();
  /* io.c */
  function oalloc(){for(var i=11;i<100;i++)if(used[i]++===0)return i;error(FATAL,'no eqn strings left');return 0}
  function ofree(n){used[n]=0}
  function setps(p){printf('.ps '+EFFPS(p)+'\n')}
  function nrwid(n1,p,n2){printf('.nr '+n1+" \\w'\\s"+EFFPS(p)+'\\*('+n2+"'\n")}
  function init(){ct=0;ps=gsize;ft=gfont;setps(ps);printf('.ft '+chr(ft)+'\n')}
  function putout(p1){
    var before,after;
    if(dbg)printf('.\tanswer <- S'+p1+', h='+eht[p1]+',b='+ebase[p1]+'\n');
    eqnht=eht[p1];
    printf('.ds '+p1+" \\x'0'");
    before=eht[p1]-ebase[p1]-(NEQN?VERT(3):VERT(dv(ps*6*12,10)));
    if(before>0)printf("\\x'0-"+before+"u'");
    printf('\\f'+chr(gfont)+'\\s'+gsize+'\\*('+p1+(rfont[p1]===ITAL?'\\|':'')+'\\s\\n(99\\f\\n(98');
    after=ebase[p1]-(NEQN?VERT(1):VERT(dv(ps*6*2,10)));
    if(after>0)printf("\\x'"+after+"u'");
    putchar('\n');
    eqnreg=p1;
  }
  var IN='';
  function getline(){
    var c,s='';
    for(;;){c=gtc();s+=c===EOF?'\xff':chr(c);if(c===10||c===EOF||c===lefteq)break;if(s.length>=1200){error(!FATAL,'input line too long: '+cut(s,20)+'\n');break}}
    if(c===lefteq)s=s.slice(0,-1);
    IN=s.split('\0')[0];
    return c;
  }
  function inline(){
    var ds;
    printf('.nr 99 \\n(.s\n.nr 98 \\n(.f\n');
    ds=oalloc();
    printf('.rm '+ds+' \n');
    do{
      if(IN)printf('.as '+ds+' "'+IN+'\n');
      init();yyparse();
      if(eqnreg>0){printf('.as '+ds+' \\*('+eqnreg+'\n');ofree(eqnreg)}
      printf('.ps \\n(99\n.ft \\n(98\n');
    }while(getline()===lefteq);
    if(IN)printf('.as '+ds+' "'+IN);
    printf('.ps \\n(99\n.ft \\n(98\n');
    printf('\\*('+ds+'\n');
    ofree(ds);
  }
  function eqn(){
    var i,type;
    /* setfile() */
    svargv=['eqn'].concat(argv);svargc=argv.length;
    var k=0;
    args:while(svargc>0&&svargv[k+1].charAt(0)==='-'){
      var x=svargv[k+1];
      switch(x.charAt(1)){
      case 'd':lefteq=x.charCodeAt(2)||0;righteq=x.charCodeAt(3)||0;break;
      case 's':gsize=parseInt(x.slice(2),10)||0;break;
      case 'p':deltaps=parseInt(x.slice(2),10)||0;break;
      case 'f':gfont=x.charCodeAt(2)||0;break;
      case 'e':noeqn++;break;
      case '':break args; /* "-": the standard input, as a file */
      default:dbg=1;
      }
      svargc--;k++;
    }
    svargv=['eqn'].concat(svargv.slice(k+1));
    ifile=1;linect=1;
    if(svargc<=0){curfile=io.stdin();svargv[1]='-'}
    else openinfile();
    while((type=getline())!==EOF){
      eqline=linect;
      if(IN.slice(0,3)==='.EQ'){
        for(i=11;i<100;used[i++]=0);
        printf(IN);
        printf('.nr 99 \\n(.s\n.nr 98 \\n(.f\n');
        markline=0;
        init();yyparse();
        if(eqnreg>0){
          printf('.nr '+eqnreg+" \\w'\\*("+eqnreg+"'\n");
          printf('.nr MK '+markline+'\n');
          printf('.if '+eqnht+'>\\n(.v .ne '+eqnht+'u\n');
          printf('.rn '+eqnreg+' 10\n');
          if(!noeqn)printf('\\*(10\n');
        }
        printf('.ps \\n(99\n.ft \\n(98\n');
        printf('.EN');
        if(lastchar===EOF){putchar('\n');break}
        if(putchar(lastchar)!==10)while(putchar(gtc())!==10);
      }else if(type===lefteq)inline();
      else printf(IN);
    }
    return 0;
  }
  /* text.c */
  function text(t,p1){
    var c,p;
    yyval=oalloc();
    ebase[yyval]=0;
    eht[yyval]=NEQN?VERT(2):VERT(6*(ps>6?ps:6));
    lfont[yyval]=rfont[yyval]=ROM;
    if(t===QTEXT)p=p1;
    else if(t===SPACE)p='\\ ';
    else if(t===THIN)p='\\|';
    else if(t===TAB)p='\\t';
    else if(RES[p1]!=null)p=RES[p1];
    else{
      lf=rf=0;cs=[];
      for(csp=psp=0;psp<p1.length&&(c=p1.charCodeAt(psp++))!==0;){
        rf=trans(c,p1);
        if(lf===0)lf=rf;
        if(csp>400)error(FATAL,'converted token '+p1.slice(0,25)+'... too long');
      }
      p=cs.join('').split('\0')[0];
      lfont[yyval]=lf;rfont[yyval]=rf;
    }
    if(dbg)printf('.\t'+t+'text: S'+yyval+' <- '+p+'; b='+ebase[yyval]+',h='+eht[yyval]+',lf='+chr(lfont[yyval])+',rf='+chr(rfont[yyval])+'\n');
    printf('.ds '+yyval+' "'+p+'\n');
  }
  function at(s,i){return i<s.length?s.charAt(i):'\0'}
  function put(x){cs[csp++]=typeof x==='number'?chr(x):x}
  function trans(c,p1){
    var f=ROM;
    switch(c){
    case 48:case 49:case 50:case 51:case 52:case 53:case 54:case 55:case 56:case 57:
    case 58:case 59:case 33:case 37:case 40:case 91:case 41:case 93:case 44:
      if(rf===ITAL)shim();
      roman(c);break;
    case 46:if(rf===ROM)roman(c);else put(c);f=rf;break;
    case 124:if(rf===ITAL)shim();shim();roman(c);shim();break;
    case 61:if(rf===ITAL)shim();name4('e','q');break;
    case 43:if(rf===ITAL)shim();name4('p','l');break;
    case 62:case 60:
      if(rf===ITAL)shim();
      if(at(p1,psp)==='='){name4(chr(c),'=');psp++}else put(c);
      break;
    case 45:
      if(rf===ITAL)shim();
      if(at(p1,psp)==='>'){name4('-','>');psp++}else name4('m','i');
      break;
    case 47:if(rf===ITAL)shim();name4('s','l');break;
    case 126:case 32:shim();shim();break;
    case 94:shim();break;
    case 92:
      if(rf===ITAL)shim();
      put(c);var cc=at(p1,psp++);put(cc);put(at(p1,psp++));
      if(cc==='(')put(at(p1,psp++));
      if(cc==='*'&&cs[csp-1]==='('){put(at(p1,psp++));put(at(p1,psp++))}
      break;
    case 39:
      put('\\');put('f');put(rf===ITAL?ITAL:ROM);name4('f','m');put('\\');put('f');put('P');
      f=rf===ITAL?ITAL:ROM;break;
    case 102:if(ft===ITAL){put('\\');put('^');put('f');put('\\');put('|');f=ITAL}else put('f');break;
    case 106:if(ft===ITAL){put('\\');put('^');put('j');f=ITAL}else put('j');break;
    default:put(c);f=ft===ITAL?ITAL:ROM;
    }
    return f;
  }
  function shim(){put('\\');put('|')}
  function roman(c){put('\\');put('f');put(ROM);put(c);put('\\');put('f');put('P')}
  function name4(c1,c2){put('\\');put('(');put(c1);put(c2)}
  /* eqnbox.c */
  function eqnbox(p1,p2,lu){
    var b,h,sh;
    yyval=p1;
    b=max(ebase[p1],ebase[p2]);
    eht[yyval]=h=b+max(eht[p1]-ebase[p1],eht[p2]-ebase[p2]);
    ebase[yyval]=b;
    if(dbg)printf('.\te:eb: S'+yyval+' <- S'+p1+' S'+p2+'; b='+b+', h='+h+'\n');
    sh=rfont[p1]===ITAL&&lfont[p2]===ROM?'\\|':'';
    if(lu){printf('.nr '+p1+" \\w'\\s"+ps+'\\*('+p1+sh+"'\n");printf('.ds '+p1+" \\h'|\\n(97u-\\n("+p1+"u'\\*("+p1+'\n')}
    printf('.as '+yyval+' "'+sh+'\\*('+p2+'\n');
    rfont[p1]=rfont[p2];
    ofree(p2);
  }
  /* over.c */
  function boverb(p1,p2){
    var h,b,treg,d;
    treg=oalloc();yyval=p1;
    if(NEQN){d=VERT(1);h=eht[p1]+eht[p2]}else{d=VERT(dv(ps*6*3,10));h=eht[p1]+eht[p2]+d}
    b=eht[p2]-d;
    if(dbg)printf('.\tb:bob: S'+yyval+' <- S'+p1+' over S'+p2+'; b='+b+', h='+h+'\n');
    nrwid(p1,ps,p1);nrwid(p2,ps,p2);
    printf('.nr '+treg+' \\n('+p1+'\n');
    printf('.if \\n('+p2+'>\\n('+treg+' .nr '+treg+' \\n('+p2+'\n');
    if(!NEQN)printf('.nr '+treg+' \\n('+treg+'+\\s'+EFFPS(ps)+'.5m\\s0\n');
    printf('.ds '+yyval+" \\v'"+(eht[p2]-ebase[p2]-d)+"u'\\h'\\n("+treg+'u-\\n('+p2+"u/2u'\\*("+p2+'\\\n');
    if(!NEQN){
      printf("\\h'-\\n("+p2+'u-\\n('+p1+"u/2u'\\v'"+(-(eht[p2]-ebase[p2]+d+ebase[p1]))+"u'\\*("+p1+'\\\n');
      printf("\\h'-\\n("+treg+'u-\\n('+p1+"u/2u+.1m'\\v'"+(ebase[p1]+d)+"u'\\l'\\n("+treg+"u-.2m'\\h'.1m'\\v'"+d+"u'\n");
    }else{
      printf("\\h'-\\n("+p2+'u-\\n('+p1+"u/2u'\\v'"+(-eht[p2]+ebase[p2]-ebase[p1])+"u'\\*("+p1+'\\\n');
      printf("\\h'-\\n("+treg+'u-\\n('+p1+"u-2u/2u'\\v'"+ebase[p1]+"u'\\l'\\n("+treg+"u'\\v'"+d+"u'\n");
    }
    ebase[yyval]=b;eht[yyval]=h;lfont[yyval]=rfont[yyval]=0;
    ofree(p2);ofree(treg);
  }
  /* mark.c */
  function mark(p1){markline=1;printf('.ds '+p1+' \\k(97\\*('+p1+'\n');yyval=p1;if(dbg)printf('.\tmark '+p1+'\n')}
  function lineup(p1){markline=1;if(p1===0){yyval=oalloc();printf('.ds '+yyval+" \\h'|\\n(97u'\n")}if(dbg)printf('.\tlineup '+p1+'\n')}
  /* size.c */
  function setsize(p){
    var a=parseInt(p.slice(1),10)||0;
    if(p.charAt(0)==='+')ps+=a;else if(p.charAt(0)==='-')ps-=a;else ps=parseInt(p,10)||0;
    if(dbg)printf('.\tsetsize '+p+'; ps = '+ps+'\n');
  }
  function size(p1,p2){
    yyval=p2;
    if(dbg)printf('.\tb:sb: S'+yyval+' <- \\s'+ps+' S'+p2+' \\s'+p1+'; b='+ebase[yyval]+', h='+eht[yyval]+'\n');
    printf('.ds '+yyval+' \\s'+EFFPS(ps)+'\\*('+p2+'\\s'+EFFPS(p1)+'\n');
    ps=p1;
  }
  function globsize(){
    var t={s:''};getstr(t,20);var a=parseInt(t.s.slice(1),10)||0;
    if(t.s.charAt(0)==='+')gsize+=a;else if(t.s.charAt(0)==='-')gsize-=a;else gsize=parseInt(t.s,10)||0;
    yyval=eqnreg=0;setps(gsize);ps=gsize;
    deltaps=gsize>=12?dv(gsize,4):dv(gsize,3);
  }
  /* font.c */
  function setfont(ch1){
    yyval=ft;
    if(ch1===114||ch1===82)ft=ROM;else if(ch1===105||ch1===73)ft=ITAL;else if(ch1===98||ch1===66)ft=BLD;else ft=ch1;
    printf('.ft '+chr(ft)+'\n');
    if(dbg)printf(NEQN?'.\tsetfont '+chr(ft)+'\n':'.\tsetfont '+chr(ch1)+' '+chr(ft)+'\n');
  }
  function font(p1,p2){
    yyval=p2;
    lfont[yyval]=rfont[yyval]=ft===ITAL?ITAL:ROM;
    if(dbg)printf('.\tb:fb: S'+yyval+' <- \\f'+chr(ft)+' S'+p2+' \\f'+chr(p1)+' b='+ebase[yyval]+',h='+eht[yyval]+',lf='+chr(lfont[yyval])+',rf='+chr(rfont[yyval])+'\n');
    printf('.ds '+yyval+' \\f'+chr(ft)+'\\*('+p2+'\\f'+chr(p1)+'\n');
    ft=p1;
    printf('.ft '+chr(ft)+'\n');
  }
  function fatbox(p){
    var sh;yyval=p;sh=dv(ps,4);
    nrwid(p,ps,p);
    printf('.ds '+p+' \\*('+p+"\\h'-\\n("+p+'u+'+sh+"u'\\*("+p+'\n');
    if(dbg)printf('.\tfat '+p+', sh='+sh+'\n');
  }
  function globfont(){
    var t={s:''};getstr(t,20);
    yyval=eqnreg=0;
    gfont=t.s.charCodeAt(0)||0;
    switch(gfont){case 114:case 82:gfont=49;break;case 105:case 73:gfont=50;break;case 98:case 66:gfont=51;break}
    printf('.ft '+chr(gfont)+'\n');
    ft=gfont;
  }
  /* sqrt.c */
  function sqrt(p2){
    var nps;
    if(!NEQN)nps=EFFPS(dv(dv(eht[p2]*9,10)+5,6));
    yyval=p2;
    if(!NEQN){
      eht[yyval]=VERT(dv(nps*6*12,10));
      if(dbg)printf('.\tsqrt: S'+yyval+' <- S'+p2+';b='+ebase[yyval]+', h='+eht[yyval]+'\n');
      if(rfont[yyval]===ITAL)printf('.as '+yyval+' \\|\n');
    }
    nrwid(p2,ps,p2);
    if(!NEQN){
      printf('.ds '+yyval+" \\v'"+ebase[p2]+"u'\\s"+nps+"\\v'-.2m'\\(sr\\l'\\n("+p2+"u\\(rn'\\v'.2m'\\s"+ps);
      printf("\\v'"+(-ebase[p2])+"u'\\h'-\\n("+p2+"u'\\*("+p2+'\n');
      lfont[yyval]=ROM;
    }else{
      printf('.ds '+p2+" \\v'"+ebase[p2]+"u'\\e\\L'"+(-eht[p2])+"u'\\l'\\n("+p2+"u'");
      printf("\\v'"+(eht[p2]-ebase[p2])+"u'\\h'-\\n("+p2+"u'\\*("+p2+'\n');
      eht[p2]+=VERT(1);
      if(dbg)printf('.\tsqrt: S'+p2+' <- S'+p2+';b='+ebase[p2]+', h='+eht[p2]+'\n');
    }
  }
  /* shift.c */
  function bshiftb(p1,dir,p2){
    var shval,d1,h1,b1,h2,b2,diffps,effps,effps2,sh1='',sh2='';
    yyval=p1;h1=eht[p1];b1=ebase[p1];h2=eht[p2];b2=ebase[p2];
    if(!NEQN){effps=EFFPS(ps);effps2=EFFPS(ps+deltaps);diffps=deltaps}
    if(dir===SUB){
      d1=NEQN?VERT(1):VERT(dv(effps2*6,2));
      shval=-d1+h2-b2;
      if(d1+b1>h2)shval=b1-b2;
      ebase[yyval]=b1+max(0,h2-b1-d1);
      eht[yyval]=h1+max(0,h2-b1-d1);
      if(!NEQN){if(rfont[p1]===ITAL&&lfont[p2]===ROM)sh1='\\|';if(rfont[p2]===ITAL)sh2='\\|'}
    }else{
      d1=NEQN?VERT(1):VERT(dv(effps*6*2,10));
      ebase[yyval]=b1;
      if(!NEQN){shval=-VERT(dv(4*(h1-b1),10))-b2;if(VERT(dv(4*(h1-b1),10))+h2<h1-b1)shval=-(h1-b1)+h2-b2-d1}
      else{shval=-VERT(1)-b2;if(VERT(1)+h2<h1-b1)shval=-(h1-b1)+h2-b2-d1}
      if(!NEQN){eht[yyval]=h1+max(0,h2-VERT(dv(6*(h1-b1),10)));if(rfont[p1]===ITAL)sh1='\\|';if(rfont[p2]===ITAL)sh2='\\|'}
      else eht[yyval]=h1+max(0,h2-VERT(1));
    }
    if(dbg)printf('.\tb:b shift b: S'+yyval+' <- S'+p1+' vert '+shval+' S'+p2+' vert '+(-shval)+'; b='+ebase[yyval]+', h='+eht[yyval]+'\n');
    if(!NEQN){
      printf('.as '+yyval+" \\v'"+shval+"u'\\s-"+diffps+sh1+'\\*('+p2+'\\s+'+diffps+sh2+"\\v'"+(-shval)+"u'\n");
      ps+=deltaps;
      if(rfont[p2]===ITAL)rfont[p1]=0;else rfont[p1]=rfont[p2];
    }else printf('.as '+yyval+" \\v'"+shval+"u'\\*("+p2+"\\v'"+(-shval)+"u'\n");
    ofree(p2);
  }
  function shift(p1){ps-=deltaps;yyval=p1;if(dbg)printf('.\tshift: '+yyval+';ps='+ps+'\n')}
  function shift2(p1,p2,p3){
    var effps,h1,h2,h3,b1,b2,b3,subsh,d1,d2,supsh,treg,effps2;
    treg=oalloc();yyval=p1;
    if(dbg)printf('.\tshift2 s'+yyval+' <- '+p1+' '+p2+' '+p3+'\n');
    effps=EFFPS(ps+deltaps);
    if(!NEQN){eht[p3]=h3=VERT(dv(eht[p3]*effps,EFFPS(ps)));ps+=deltaps;effps2=EFFPS(ps+deltaps)}
    h1=eht[p1];b1=ebase[p1];h2=eht[p2];b2=ebase[p2];
    if(!NEQN){b3=ebase[p3];d1=VERT(dv(effps2*6,2))}else{h3=eht[p3];b3=ebase[p3];d1=VERT(1)}
    subsh=-d1+h2-b2;
    if(d1+b1>h2)subsh=b1-b2;
    if(!NEQN){supsh=-VERT(dv(4*(h1-b1),10))-b3;d2=VERT(dv(effps*6*2,10));if(VERT(dv(4*(h1-b1),10))+h3<h1-b1)supsh=-(h1-b1)+(h3-b3)-d2}
    else{supsh=-VERT(1)-b3;d2=VERT(1);if(VERT(1)+h3<h1-b1)supsh=-(h1-b1)+(h3-b3)-d2}
    eht[yyval]=h1+max(0,h3-(NEQN?VERT(1):VERT(dv(6*(h1-b1),10))))+max(0,h2-b1-d1);
    ebase[yyval]=b1+max(0,h2-b1-d1);
    if(!NEQN){
      if(rfont[p1]===ITAL&&lfont[p2]===ROM)printf('.ds '+p2+' \\|\\*('+p2+'\n');
      if(rfont[p2]===ITAL)printf('.as '+p2+' \\|\n');
    }
    nrwid(p2,effps,p2);
    if(!NEQN){if(rfont[p1]===ITAL&&lfont[p3]===ROM)printf('.ds '+p3+' \\|\\|\\*('+p3+'\n');else printf('.ds '+p3+' \\|\\*('+p3+'\n')}
    nrwid(p3,effps,p3);
    printf('.nr '+treg+' \\n('+p3+'\n');
    printf('.if \\n('+p2+'>\\n('+treg+' .nr '+treg+' \\n('+p2+'\n');
    if(!NEQN){
      printf('.as '+p1+" \\v'"+subsh+"u'\\s"+effps+'\\*('+p2+"\\h'-\\n("+p2+"u'\\v'"+(-subsh+supsh)+"u'\\\n");
      printf('\\s'+effps+'\\*('+p3+"\\h'-\\n("+p3+'u+\\n('+treg+"u'\\s"+effps2+"\\v'"+(-supsh)+"u'\n");
    }else{
      printf('.as '+p1+" \\v'"+subsh+"u'\\*("+p2+"\\h'-\\n("+p2+"u'\\v'"+(-subsh+supsh)+"u'\\\n");
      printf('\\*('+p3+"\\h'-\\n("+p3+'u+\\n('+treg+"u'\\v'"+(-supsh)+"u'\n");
    }
    ps+=deltaps;
    if(!NEQN&&rfont[p2]===ITAL)rfont[yyval]=0;
    ofree(p2);ofree(p3);ofree(treg);
  }
  /* integral.c */
  function integral(p,p1,p2){
    if(!NEQN){
      if(p1!==0)printf('.ds '+p1+" \\h'-0.4m'\\v'0.4m'\\*("+p1+"\\v'-0.4m'\n");
      if(p2!==0)printf('.ds '+p2+" \\v'-0.3m'\\*("+p2+"\\v'0.3m'\n");
    }
    if(p1!==0&&p2!==0)shift2(p,p1,p2);
    else if(p1!==0)bshiftb(p,SUB,p1);
    else if(p2!==0)bshiftb(p,SUP,p2);
    if(dbg)printf('.\tintegral: S'+p+'; h='+eht[p]+' b='+ebase[p]+'\n');
    lfont[p]=ROM;
  }
  function setintegral(){
    var f='\\(is';
    yyval=oalloc();
    if(!NEQN){
      printf('.ds '+yyval+' \\s'+ps+"\\v'.1m'\\s+4"+f+"\\s-4\\v'-.1m'\\s"+ps+'\n');
      eht[yyval]=VERT(dv((ps+4)*12,10)*6);ebase[yyval]=VERT(dv(ps*6*3,10));
    }else{printf('.ds '+yyval+' '+f+'\n');eht[yyval]=VERT(2);ebase[yyval]=0}
    lfont[yyval]=rfont[yyval]=ROM;
  }
  /* funny.c */
  function funny(n){
    var f;
    yyval=oalloc();
    f=n===SUM?'\\(*S':n===UNION?'\\(cu':n===INTER?'\\(ca':n===PROD?'\\(*P':null;
    if(f==null)error(FATAL,'funny type '+n+' in funny');
    if(!NEQN){
      printf('.ds '+yyval+' \\s'+ps+"\\v'.3m'\\s+5"+f+"\\s-5\\v'-.3m'\\s"+ps+'\n');
      eht[yyval]=VERT((ps+5)*6-dv(ps*6*2,10));ebase[yyval]=VERT(dv(ps*6*3,10));
    }else{printf('.ds '+yyval+' '+f+'\n');eht[yyval]=VERT(2);ebase[yyval]=0}
    if(dbg)printf('.\tfunny: S'+yyval+' <- '+f+'; h='+eht[yyval]+' b='+ebase[yyval]+'\n');
    lfont[yyval]=rfont[yyval]=ROM;
  }
  /* fromto.c */
  function fromto(p1,p2,p3){
    var b,h1,b1,pss;
    yyval=oalloc();
    lfont[yyval]=rfont[yyval]=0;
    h1=eht[yyval]=eht[p1];b1=ebase[p1];b=0;
    pss=EFFPS(ps);ps+=3;
    nrwid(p1,ps,p1);
    printf('.nr '+yyval+' \\n('+p1+'\n');
    if(p2>0){nrwid(p2,pss,p2);printf('.if \\n('+p2+'>\\n('+yyval+' .nr '+yyval+' \\n('+p2+'\n');eht[yyval]+=eht[p2];b=eht[p2]}
    if(p3>0){nrwid(p3,pss,p3);printf('.if \\n('+p3+'>\\n('+yyval+' .nr '+yyval+' \\n('+p3+'\n');eht[yyval]+=eht[p3]}
    printf('.ds '+yyval+' ');
    if(p2>0){
      printf("\\v'"+(eht[p2]-ebase[p2]+b1)+"u'\\h'\\n("+yyval+'u-\\n('+p2+"u/2u'\\s"+pss+'\\*('+p2+'\\s'+EFFPS(ps));
      printf("\\h'-\\n("+yyval+'u-\\n('+p2+"u/2u'\\v'"+(-(eht[p2]-ebase[p2]+b1))+"u'\\\n");
    }
    printf("\\h'\\n("+yyval+'u-\\n('+p1+"u/2u'\\*("+p1+"\\h'\\n("+yyval+'u-\\n('+p1+(NEQN?'u+2u':'u')+"/2u'\\\n");
    if(p3>0)printf("\\v'"+(-(h1-b1+ebase[p3]))+"u'\\h'-\\n("+yyval+'u-\\n('+p3+"u/2u'\\s"+pss+'\\*('+p3+'\\s'+EFFPS(ps)+"\\h'\\n("+yyval+'u-\\n('+p3+"u/2u'\\v'"+(h1-b1+ebase[p3])+"u'\\\n");
    printf('\n');
    ebase[yyval]=b+b1;
    if(dbg)printf('.\tfrom to: S'+yyval+' <- '+p1+' f '+p2+' t '+p3+'; h='+eht[yyval]+' b='+ebase[yyval]+'\n');
    ofree(p1);if(p2>0)ofree(p2);if(p3>0)ofree(p3);
  }
  /* paren.c */
  function paren(leftc,p1,rightc){
    var n,m,h1,j,b1,v;
    h1=eht[p1];b1=ebase[p1];yyval=p1;
    if(!NEQN){lfont[yyval]=rfont[yyval]=0;n=dv(h1+(6*EFFPS(ps)-1),6*EFFPS(ps))}
    else n=dv(max(b1+VERT(1),h1-b1-VERT(1)),VERT(1));
    if(n<2)n=1;
    m=n-2;
    if(leftc===123||rightc===125){n=n%2?n:++n;if(n<3)n=3;m=n-3}
    if(!NEQN){eht[yyval]=VERT(6*ps*n);ebase[yyval]=b1+dv(eht[yyval]-h1,2);v=b1-dv(h1,2)+VERT(dv(ps*6*4,10))}
    else{eht[yyval]=VERT(2*n);ebase[yyval]=dv(n,2)*VERT(2);if(n%2===0)ebase[yyval]-=VERT(1);v=b1-dv(h1,2)+VERT(1)}
    printf('.ds '+yyval+" \\|\\v'"+v+"u'");
    switch(leftc){
    case 110:case 0:break;
    case 102:if(n<=1)printf('\\(lf');else brack(m,'\\(bv','\\(bv','\\(lf');break;
    case 99:if(n<=1)printf('\\(lc');else brack(m,'\\(lc','\\(bv','\\(bv');break;
    case 123:
      printf("\\b'\\(lt");for(j=0;j<m;j+=2)printf('\\(bv');printf('\\(lk');for(j=0;j<m;j+=2)printf('\\(bv');printf("\\(lb'");break;
    case 40:brack(m,'\\(lt','\\(bv','\\(lb');break;
    case 91:brack(m,'\\(lc','\\(bv','\\(lf');break;
    case 124:brack(m,'|','|','|');break;
    default:brack(m,chr(leftc),chr(leftc),chr(leftc));
    }
    printf("\\v'"+(-v)+"u'\\*("+p1);
    if(rightc){
      printf("\\|\\v'"+v+"u'");
      switch(rightc){
      case 102:if(n<=1)printf('\\(rf');else brack(m,'\\(bv','\\(bv','\\(rf');break;
      case 99:if(n<=1)printf('\\(rc');else brack(m,'\\(rc','\\(bv','\\(bv');break;
      case 125:
        printf("\\b'\\(rt");for(j=0;j<m;j+=2)printf('\\(bv');printf('\\(rk');for(j=0;j<m;j+=2)printf('\\(bv');printf("\\(rb'");break;
      case 93:brack(m,'\\(rc','\\(bv','\\(rf');break;
      case 41:brack(m,'\\(rt','\\(bv','\\(rb');break;
      case 124:brack(m,'|','|','|');break;
      default:brack(m,chr(rightc),chr(rightc),chr(rightc));
      }
      printf("\\v'"+(-v)+"u'");
    }
    printf('\n');
    if(dbg)printf('.\tcurly: h='+eht[yyval]+' b='+ebase[yyval]+' n='+n+' v='+v+' l='+chr(leftc)+', r='+chr(rightc)+'\n');
  }
  function brack(m,t,c,b){printf("\\b'"+t);for(var j=0;j<m;j++)printf(c);printf(b+"'")}
  /* diacrit.c */
  function diacrit(p1,type){
    var c,t,effps;
    c=oalloc();t=oalloc();
    if(NEQN){nrwid(p1,ps,p1);printf('.nr 10 '+max(eht[p1]-ebase[p1]-VERT(2),0)+'u\n')}
    else{
      effps=EFFPS(ps);nrwid(p1,effps,p1);
      printf('.nr 10 '+VERT(max(eht[p1]-ebase[p1]-6*ps,0))+'u\n');
      printf('.if \\n(ct>1 .nr 10 \\n(10+\\s'+effps+'.25m\\s0\n');
      printf('.nr '+t+' \\s'+effps+'.1m\\s0\n');
      printf('.if \\n(ct>1 .nr '+t+' \\s'+effps+'.15m\\s0\n');
    }
    if(type===VEC&&!NEQN)printf('.ds '+c+" \\v'-.4m'\\s"+max(effps-3,6)+"\\(->\\s0\\v'.4m'\n");
    else if(type===VEC||type===DYAD){
      if(NEQN)printf('.ds '+c+" \\v'-1'_\\v'1'\n");
      else printf('.ds '+c+" \\v'-.4m'\\s"+max(effps-3,6)+"\\z\\(<-\\(->\\s0\\v'.4m'\n");
    }
    else if(type===HAT)printf('.ds '+c+' ^\n');
    else if(type===TILDE)printf('.ds '+c+' ~\n');
    else if(type===DOT)printf(NEQN?'.ds '+c+" \\v'-1'.\\v'1'\n":'.ds '+c+' \\s'+effps+"\\v'-.67m'.\\v'.67m'\\s0\n");
    else if(type===DOTDOT)printf(NEQN?'.ds '+c+" \\v'-1'..\\v'1'\n":'.ds '+c+' \\s'+effps+"\\v'-.67m'..\\v'.67m\\s0'\n");
    else if(type===BAR)printf(NEQN?'.ds '+c+" \\v'-1'\\l'\\n("+p1+"u'\\v'1'\n":'.ds '+c+' \\s'+effps+"\\v'.18m'\\h'.05m'\\l'\\n("+p1+"u-.1m\\(rn'\\h'.05m'\\v'-.18m'\\s0\n");
    else if(type===UNDER){
      if(NEQN)printf('.ds '+c+" \\l'\\n("+p1+"u'\n");
      else{printf('.ds '+c+" \\l'\\n("+p1+"u\\(ul'\n");printf('.nr '+t+' 0\n');printf('.nr 10 0-'+ebase[p1]+'\n')}
    }
    nrwid(c,ps,c);
    if(!NEQN){
      if(lfont[p1]!==ITAL)printf('.nr '+t+' 0\n');
      printf('.as '+p1+" \\h'-\\n("+p1+'u-\\n('+c+'u/2u+\\n('+t+"u'\\v'0-\\n(10u'\\*("+c);
      printf("\\v'\\n(10u'\\h'-\\n("+c+'u+\\n('+p1+'u/2u-\\n('+t+"u'\n");
      if(type!==UNDER)eht[p1]+=VERT(dv(6*ps*15,100));
      if(dbg)printf('.\tdiacrit: '+chr(type)+' over S'+p1+', lf='+chr(lfont[p1])+', rf='+chr(rfont[p1])+', h='+eht[p1]+',b='+ebase[p1]+'\n');
    }else{
      printf('.as '+p1+" \\h'-\\n("+p1+'u-\\n('+c+"u/2u'\\v'0-\\n(10u'\\*("+c);
      printf("\\v'\\n(10u'\\h'-\\n("+c+'u+\\n('+p1+"u/2u'\n");
      if(type!==UNDER)eht[p1]+=VERT(1);
      if(dbg)printf('.\tdiacrit: '+chr(type)+' over S'+p1+', h='+eht[p1]+', b='+ebase[p1]+'\n');
    }
    ofree(c);ofree(t);
  }
  /* move.c */
  function move(dir,amt,p){
    var a;
    yyval=p;
    a=NEQN?VERT(dv(amt+49,50)):VERT(dv(EFFPS(ps)*6*amt,100));
    printf('.ds '+yyval+' ');
    if(dir===FWD||dir===BACK)printf("\\h'"+(dir===BACK?'-':'')+a+"u'\\*("+p+'\n');
    else if(dir===UP)printf("\\v'-"+a+"u'\\*("+p+"\\v'"+a+"u'\n");
    else if(dir===DOWN)printf("\\v'"+a+"u'\\*("+p+"\\v'-"+a+"u'\n");
    if(dbg)printf('.\tmove '+p+' dir '+dir+' amt '+a+'; h='+eht[yyval]+' b='+ebase[yyval]+'\n');
  }
  /* pile.c */
  function lpile(type,p1,p2){
    var bi,hi,i,gap,h,b,nlist,nlist2,mid;
    yyval=oalloc();
    gap=NEQN?VERT(1):VERT(dv(ps*6*4,10));
    if(type===45)gap=0;
    nlist=p2-p1;nlist2=dv(nlist+1,2);mid=p1+nlist2-1;
    h=0;for(i=p1;i<p2;i++)h+=eht[lp[i]];
    eht[yyval]=h+(nlist-1)*gap;
    b=0;for(i=p2-1;i>mid;i--)b+=eht[lp[i]]+gap;
    ebase[yyval]=nlist%2?b+ebase[lp[mid]]:b-(NEQN?VERT(1):VERT(dv(ps*6*5,10)))-gap;
    if(dbg){var d='.\tS'+yyval+' <- '+chr(type)+' pile of:';for(i=p1;i<p2;i++)d+=' S'+lp[i];printf(d+';h='+eht[yyval]+' b='+ebase[yyval]+'\n')}
    nrwid(lp[p1],ps,lp[p1]);
    printf('.nr '+yyval+' \\n('+lp[p1]+'\n');
    for(i=p1+1;i<p2;i++){nrwid(lp[i],ps,lp[i]);printf('.if \\n('+lp[i]+'>\\n('+yyval+' .nr '+yyval+' \\n('+lp[i]+'\n')}
    printf('.ds '+yyval+" \\v'"+ebase[yyval]+"u'\\h'"+(type===82?1:0)+'u*\\n('+yyval+"u'\\\n");
    for(i=p2-1;i>=p1;i--){
      hi=eht[lp[i]];bi=ebase[lp[i]];
      if(type===76)printf("\\v'"+(-bi)+"u'\\*("+lp[i]+"\\h'-\\n("+lp[i]+"u'\\v'0-"+(hi-bi+gap)+"u'\\\n");
      else if(type===82)printf("\\v'"+(-bi)+"u'\\h'-\\n("+lp[i]+"u'\\*("+lp[i]+"\\v'0-"+(hi-bi+gap)+"u'\\\n");
      else if(type===67||type===45){
        printf("\\v'"+(-bi)+"u'\\h'\\n("+yyval+'u-\\n('+lp[i]+"u/2u'\\*("+lp[i]);
        printf("\\h'-\\n("+yyval+'u-\\n('+lp[i]+"u/2u'\\v'0-"+(hi-bi+gap)+"u'\\\n");
      }
    }
    printf("\\v'"+(eht[yyval]-ebase[yyval]+gap)+"u'\\h'"+(type!==82?1:0)+'u*\\n('+yyval+"u'\n");
    for(i=p1;i<p2;i++)ofree(lp[i]);
    lfont[yyval]=rfont[yyval]=0;
  }
  /* matrix.c */
  function column(type,p1){
    var i;
    lp[p1]=ct-p1-1;
    if(dbg){var d='.\t'+type+' column of';for(i=p1+1;i<ct;i++)d+=' S'+lp[i];printf(d+', rows='+lp[p1]+'\n')}
    lp[ct++]=type;
  }
  function matrix(p1){
    var nrow,ncol=0,i,j,k,hb,b,val=[],space='\\ \\ ';
    nrow=lp[p1];
    for(i=p1;i<ct;i+=lp[i]+2){ncol++;if(dbg)printf('.\tcolct='+lp[i]+'\n')}
    for(k=1;k<=nrow;k++){
      hb=b=0;j=p1+k;
      for(i=0;i<ncol;i++){hb=max(hb,eht[lp[j]]-ebase[lp[j]]);b=max(b,ebase[lp[j]]);j+=nrow+2}
      if(dbg)printf('.\trow '+k+': b='+b+', hb='+hb+'\n');
      j=p1+k;
      for(i=0;i<ncol;i++){ebase[lp[j]]=b;eht[lp[j]]=b+hb;j+=nrow+2}
    }
    j=p1;
    for(i=0;i<ncol;i++){lpile(lp[j+lp[j]+1],j+1,j+lp[j]+1);val[i]=yyval;j+=nrow+2}
    yyval=oalloc();
    eht[yyval]=eht[val[0]];ebase[yyval]=ebase[val[0]];lfont[yyval]=rfont[yyval]=0;
    if(dbg)printf('.\tmatrix S'+yyval+': r='+nrow+', c='+ncol+', h='+eht[yyval]+', b='+ebase[yyval]+'\n');
    printf('.ds '+yyval+' "');
    for(i=0;i<ncol;i++){printf('\\*('+val[i]+(i===ncol-1?'':space));ofree(val[i])}
    printf('\n');
    ct=p1;
  }
  /* e.y's actions, by the number yacc gives each rule */
  function str(v){return typeof v==='object'?v.s:String.fromCharCode(v)}
  function action(n,$){
    switch(n){
    case 1:putout($(1));break;
    case 2:error(!FATAL,'syntax error');break;
    case 3:eqnreg=0;break;
    case 5:eqnbox($(1),$(2),0);break;
    case 6:eqnbox($(1),$(2),1);break;
    case 7:lineup(0);break;
    case 8:yyval=$(2);lineup(1);break;
    case 9:yyval=ct;break;
    case 12:column(76,$(1));break;
    case 13:column(67,$(1));break;
    case 14:column(82,$(1));break;
    case 15:column(45,$(1));break;
    case 16:case 17:case 18:case 19:yyval=ct++;break;
    case 20:yyval=$(2);break;
    case 21:yyval=$(2);break;
    case 22:yyval=0;break;
    case 23:boverb($(1),$(3));break;
    case 24:mark($(2));break;
    case 25:size($(1),$(2));break;
    case 26:font($(1),$(2));break;
    case 27:fatbox($(2));break;
    case 28:sqrt($(2));break;
    case 29:lpile(76,$(1),ct);ct=$(1);break;
    case 30:lpile(67,$(1),ct);ct=$(1);break;
    case 31:lpile(82,$(1),ct);ct=$(1);break;
    case 32:lpile(45,$(1),ct);ct=$(1);break;
    case 33:shift2($(1),$(3),$(4));break;
    case 34:case 35:bshiftb($(1),$(2),$(3));break;
    case 36:integral($(1),$(3),$(4));break;
    case 37:integral($(1),$(3),0);break;
    case 38:integral($(1),0,$(3));break;
    case 39:integral($(1),0,0);break;
    case 40:paren($(1),$(2),$(3));break;
    case 42:fromto($(1),$(3),$(4));fromflg=0;break;
    case 43:fromto($(1),0,$(3));break;
    case 44:diacrit($(1),$(2));break;
    case 45:move(FWD,$(1),$(2));break;
    case 46:move(UP,$(1),$(2));break;
    case 47:move(BACK,$(1),$(2));break;
    case 48:move(DOWN,$(1),$(2));break;
    case 49:matrix($(1));break;
    case 50:setintegral();break;
    case 51:case 52:case 53:case 54:yyval=parseInt(str($(2)),10)||0;break;
    case 55:yyval=HAT;break;
    case 56:yyval=VEC;break;
    case 57:yyval=DYAD;break;
    case 58:yyval=BAR;break;
    case 59:yyval=UNDER;break;
    case 60:yyval=DOT;break;
    case 61:yyval=TILDE;break;
    case 62:yyval=DOTDOT;break;
    case 63:yyval=ps;ps-=3;fromflg=1;if(dbg)printf('.\tfrom: old ps '+yyval+', new ps '+ps+', fflg '+fromflg+'\n');break;
    case 64:yyval=ps;if(fromflg===0)ps-=3;if(dbg)printf('.\tto: old ps '+yyval+', new ps '+ps+'\n');break;
    case 65:yyval=str($(2)).charCodeAt(0)||0;break;
    case 66:yyval=123;break;
    case 67:yyval=str($(2)).charCodeAt(0)||0;break;
    case 68:yyval=125;break;
    case 69:yyval=0;break;
    case 70:lp[ct++]=$(1);break;
    case 71:lp[ct++]=$(3);break;
    case 72:case 73:case 74:case 75:yyval=ct;break;
    case 76:yyval=ps;setsize(str($(2)));break;
    case 77:setfont(ROM);break;
    case 78:setfont(ITAL);break;
    case 79:setfont(BLD);break;
    case 80:setfont(str($(2)).charCodeAt(0)||0);break;
    case 81:shift(SUB);break;
    case 82:shift(SUP);break;
    case 83:yyval=$(2);break;
    case 84:text(QTEXT,str($(1)));break;
    case 85:text(CONTIG,str($(1)));break;
    case 86:text(SPACE,0);break;
    case 87:text(THIN,0);break;
    case 88:text(TAB,0);break;
    case 89:funny(SUM);break;
    case 90:funny(PROD);break;
    case 91:funny(UNION);break;
    case 92:funny(INTER);break;
    }
  }
  /* /usr/lib/yaccpar */
  function yyparse(){
    var Y=YY,yys=[],yyv=[],yystate=0,yychar=-1,yyerrflag=0,yyn,yyj,yym,yyx,yyps=-1,yypv=-1,yypvt;
    for(;;){
      yys[++yyps]=yystate;yyv[++yypv]=yyval; /* yystack */
      newstate:for(;;){
        yyn=Y.pact[yystate];
        if(yyn>Y.FLAG){
          if(yychar<0)if((yychar=yylex())<0)yychar=0;
          if((yyn+=yychar)>=0&&yyn<Y.LAST&&Y.chk[yyn=Y.act[yyn]]===yychar){ /* valid shift */
            yychar=-1;yyval=yylval;yystate=yyn;if(yyerrflag>0)--yyerrflag;
            break newstate;
          }
        }
        if((yyn=Y.def[yystate])===-2){ /* yydefault */
          if(yychar<0)if((yychar=yylex())<0)yychar=0;
          for(yyx=0;Y.exca[yyx]!==-1||Y.exca[yyx+1]!==yystate;yyx+=2);
          while(Y.exca[yyx+=2]>=0)if(Y.exca[yyx]===yychar)break;
          if((yyn=Y.exca[yyx+1])<0)return 0; /* accept */
        }
        if(yyn===0){ /* error: yyerror() says nothing here */
          if(yyerrflag===3){
            if(yychar===0)return 1;
            yychar=-1;continue newstate;
          }
          yyerrflag=3;
          while(yyps>=0){
            yyn=Y.pact[yys[yyps]]+Y.ERRCODE;
            if(yyn>=0&&yyn<Y.LAST&&Y.chk[Y.act[yyn]]===Y.ERRCODE){yystate=Y.act[yyn];break newstate}
            --yyps;--yypv;
          }
          return 1;
        }
        /* reduction by production yyn */
        yyps-=Y.r2[yyn];yypvt=yypv;yypv-=Y.r2[yyn];yyval=yyv[yypv+1];yym=yyn;
        yyn=Y.r1[yyn];yyj=Y.pgo[yyn]+yys[yyps]+1;
        if(yyj>=Y.LAST||Y.chk[yystate=Y.act[yyj]]!==-yyn)yystate=Y.act[Y.pgo[yyn]];
        var len=Y.r2[yym];
        action(yym,function(k){return yyv[yypvt-(len-k)]});
        break newstate;
      }
    }
  }
  try{eqnexit(eqn())}catch(e){if(e&&e.quit!=null){flush();return {out:OUT,status:e.quit}}throw e}
}
/* eqn and neqn as commands: EQN() above, run again with the standard input when it turns out to need it */
[['eqn',false],['neqn',true]].forEach(function(x){
  cmd(x[0],'/usr/bin',function(a,raw,words){
    var input=null,shown=0;
    (function go(){
      var out=[],r;
      try{r=EQN(words.slice(1),x[1],{out:out,open:function(f){var n=node(f);return n?bytesOf(n):null},
        stdin:function(){if(input==null)throw NEEDIN;return input}})}
      catch(e){if(e!==NEEDIN)throw e;show(out,shown);shown=out.length;stdin(function(s){input={s:s,i:0};go()});return}
      show(r.out,shown);st(r.status);
    })();
  });
});


})(window.Phosphor);
