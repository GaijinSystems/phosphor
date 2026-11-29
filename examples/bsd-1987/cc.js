/* PHOSPHOR-9 terminal: machine "bsd-1987", the C compiler and its kin, loaded the first time one runs (later.js): cc, its
   preprocessor (lib/cpp) and compiler (lib/mip and lib/pcc, the portable C compiler as 4.3BSD's /lib/ccom has it), with its
   messages, -E, -P, -S (VAX assembly language in pcc's layout), -c, -o, -O, -g, -p, -w; ld (bin/ld.c) and its messages; as
   (bin/as, as far as reading pcc's output back, sizing it and its messages); lint (usr.bin/lint: lint.c's checks, lpass2.c's
   cross-checks against the lint library); and the a.out they make, which runs: the C library's stdio, strings, memory and the
   system calls work on the program's own memory, laid out as a VAX's, with its floating formats and its faults, setjmp and
   longjmp, signals (signal, kill, alarm, pause, and ^C at a read), and csh's words
   when a program dies (sh.proc.c). Each source works here as its 4.3BSD source does, routine by routine where it matters.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   The headers of /usr/include given here (stdio.h, ctype.h, math.h, string.h, strings.h, memory.h, setjmp.h, varargs.h, time.h,
   assert.h, pwd.h, grp.h, sgtty.h, struct.h, utmp.h, fcntl.h, sysexits.h), the lint library's declarations (usr.bin/lint/llib-lc,
   llib-lm, llib-port) and the names in /lib/libc.a and /usr/lib/libm.a are 4.3BSD's, under the Regents' licence:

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
function cmd(name,path,run){P.command({names:[name],path:path,noHelpFlag:true,run:run})}
function err(t){P.typeLine(t,'err')}
function open(t){return Object.assign([t],{open:true})} /* text with no newline after it */
function hasOwn(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function baseName(f){return f.replace(/^.*\//,'')}
function suffix(f){var b=baseName(f);return b.length>2&&b.length<=255&&b.charAt(b.length-2)==='.'?b.charAt(b.length-1):''} /* cc.c getsuf */
function setSuf(f,c){return baseName(f).slice(0,-1)+c} /* cc.c setsuf: in the current folder */
function fileNode(f){var n=P.named(f);return n&&n.type==='f'?n:null}
function readText(n){return P.bytes(P.unread(n))}
var hashOf=P.bsdAout.hash; /* commands.js's, which its tidy() goes by */

/* ---------- /usr/include: the headers a program finds there (4.3BSD's own text; sys/ and the files linked into it are not on this
   machine, as on the distribution's disk, so <signal.h>, <errno.h> and <sys/types.h> are not found) ---------- */
var HDR={
"stdio.h":"/*\n * Copyright (c) 1980 Regents of the University of California.\n * All rights reserved.  The Berkeley software License Agreement\n * specifies the terms and conditions for redistribution.\n *\n *\t@(#)stdio.h\t5.3 (Berkeley) 3/15/86\n */\n\n# ifndef FILE\n#define\tBUFSIZ\t1024\nextern\tstruct\t_iobuf {\n\tint\t_cnt;\n\tchar\t*_ptr;\t\t/* should be unsigned char */\n\tchar\t*_base;\t\t/* ditto */\n\tint\t_bufsiz;\n\tshort\t_flag;\n\tchar\t_file;\t\t/* should be short */\n} _iob[];\n\n#define\t_IOREAD\t01\n#define\t_IOWRT\t02\n#define\t_IONBF\t04\n#define\t_IOMYBUF\t010\n#define\t_IOEOF\t020\n#define\t_IOERR\t040\n#define\t_IOSTRG\t0100\n#define\t_IOLBF\t0200\n#define\t_IORW\t0400\n#define\tNULL\t0\n#define\tFILE\tstruct _iobuf\n#define\tEOF\t(-1)\n\n#define\tstdin\t(&_iob[0])\n#define\tstdout\t(&_iob[1])\n#define\tstderr\t(&_iob[2])\n#ifndef lint\n#define\tgetc(p)\t\t(--(p)->_cnt>=0? (int)(*(unsigned char *)(p)->_ptr++):_filbuf(p))\n#endif not lint\n#define\tgetchar()\tgetc(stdin)\n#ifndef lint\n#define putc(x, p)\t(--(p)->_cnt >= 0 ?\\\n\t(int)(*(unsigned char *)(p)->_ptr++ = (x)) :\\\n\t(((p)->_flag & _IOLBF) && -(p)->_cnt < (p)->_bufsiz ?\\\n\t\t((*(p)->_ptr = (x)) != '\\n' ?\\\n\t\t\t(int)(*(unsigned char *)(p)->_ptr++) :\\\n\t\t\t_flsbuf(*(unsigned char *)(p)->_ptr, p)) :\\\n\t\t_flsbuf((unsigned char)(x), p)))\n#endif not lint\n#define\tputchar(x)\tputc(x,stdout)\n#define\tfeof(p)\t\t(((p)->_flag&_IOEOF)!=0)\n#define\tferror(p)\t(((p)->_flag&_IOERR)!=0)\n#define\tfileno(p)\t((p)->_file)\n#define\tclearerr(p)\t((p)->_flag &= ~(_IOERR|_IOEOF))\n\nFILE\t*fopen();\nFILE\t*fdopen();\nFILE\t*freopen();\nFILE\t*popen();\nlong\tftell();\nchar\t*fgets();\nchar\t*gets();\n#ifdef vax\nchar\t*sprintf();\t\t/* too painful to do right */\n#endif\n# endif\n",
"ctype.h":"/*\tctype.h\t4.2\t85/09/04\t*/\n\n#define\t_U\t01\n#define\t_L\t02\n#define\t_N\t04\n#define\t_S\t010\n#define _P\t020\n#define _C\t040\n#define _X\t0100\n#define\t_B\t0200\n\nextern\tchar\t_ctype_[];\n\n#define\tisalpha(c)\t((_ctype_+1)[c]&(_U|_L))\n#define\tisupper(c)\t((_ctype_+1)[c]&_U)\n#define\tislower(c)\t((_ctype_+1)[c]&_L)\n#define\tisdigit(c)\t((_ctype_+1)[c]&_N)\n#define\tisxdigit(c)\t((_ctype_+1)[c]&(_N|_X))\n#define\tisspace(c)\t((_ctype_+1)[c]&_S)\n#define ispunct(c)\t((_ctype_+1)[c]&_P)\n#define isalnum(c)\t((_ctype_+1)[c]&(_U|_L|_N))\n#define isprint(c)\t((_ctype_+1)[c]&(_P|_U|_L|_N|_B))\n#define isgraph(c)\t((_ctype_+1)[c]&(_P|_U|_L|_N))\n#define iscntrl(c)\t((_ctype_+1)[c]&_C)\n#define isascii(c)\t((unsigned)(c)<=0177)\n#define toupper(c)\t((c)-'a'+'A')\n#define tolower(c)\t((c)-'A'+'a')\n#define toascii(c)\t((c)&0177)\n",
"math.h":"/*\tmath.h\t4.6\t9/11/85\t*/\n\nextern double asinh(), acosh(), atanh();\nextern double erf(), erfc();\nextern double exp(), expm1(), log(), log10(), log1p(), pow();\nextern double fabs(), floor(), ceil(), rint();\nextern double lgamma();\nextern double hypot(), cabs();\nextern double copysign(), drem(), logb(), scalb();\nextern int finite();\n#ifdef vax\nextern double infnan();\n#endif\nextern double j0(), j1(), jn(), y0(), y1(), yn();\nextern double sin(), cos(), tan(), asin(), acos(), atan(), atan2();\nextern double sinh(), cosh(), tanh();\nextern double cbrt(), sqrt();\nextern double modf(), ldexp(), frexp(), atof();\n\n#define HUGE\t1.701411733192644270e38\n",
"string.h":"/*\n * Copyright (c) 1985 Regents of the University of California.\n * All rights reserved.  The Berkeley software License Agreement\n * specifies the terms and conditions for redistribution.\n *\n *\t@(#)string.h\t5.1 (Berkeley) 85/08/05\n */\n\n#include <strings.h>\n\n/*\n * these next few are obsolete trash\n */\n\nextern char *strcpyn();\nextern char *strcatn();\nextern int strcmpn();\n\n/*\n * and the rest are Sys5 functions supported just so\n * Sys5 progs will compile easily.\n */\n\nextern char *strchr();\nextern char *strrchr();\nextern char *strpbrk();\nextern int strspn();\nextern int strcspn();\nextern char *strtok();\n",
"strings.h":"/*\n * Copyright (c) 1980 Regents of the University of California.\n * All rights reserved.  The Berkeley software License Agreement\n * specifies the terms and conditions for redistribution.\n *\n *\t@(#)strings.h\t5.1 (Berkeley) 5/30/85\n */\n\n/*\n * External function definitions\n * for routines described in string(3).\n */\nchar\t*strcat();\nchar\t*strncat();\nint\tstrcmp();\nint\tstrncmp();\nchar\t*strcpy();\nchar\t*strncpy();\nint\tstrlen();\nchar\t*index();\nchar\t*rindex();\n",
"memory.h":"/*\n * Copyright (c) 1985 Regents of the University of California.\n * All rights reserved.  The Berkeley software License Agreement\n * specifies the terms and conditions for redistribution.\n *\n *\t@(#)memory.h\t5.1 (Berkeley) 85/08/05\n */\n\n/*\n * Definitions of the Sys5 compat memory manipulation routines\n */\n\nextern char *memccpy();\nextern char *memchr();\nextern int memcmp();\nextern char *memcpy();\nextern char *memset();\n",
"setjmp.h":"/*\tsetjmp.h\t4.1\t83/05/03\t*/\n\ntypedef int jmp_buf[10];\n",
"varargs.h":"/*\tvarargs.h\t4.1\t83/05/03\t*/\n\ntypedef char *va_list;\n# define va_dcl int va_alist;\n# define va_start(list) list = (char *) &va_alist\n# define va_end(list)\n# define va_arg(list,mode) ((mode *)(list += sizeof(mode)))[-1]\n",
"time.h":"/*\ttime.h\t1.1\t85/03/13\t*/\n\n/*\n * Structure returned by gmtime and localtime calls (see ctime(3)).\n */\nstruct tm {\n\tint\ttm_sec;\n\tint\ttm_min;\n\tint\ttm_hour;\n\tint\ttm_mday;\n\tint\ttm_mon;\n\tint\ttm_year;\n\tint\ttm_wday;\n\tint\ttm_yday;\n\tint\ttm_isdst;\n};\n\nextern\tstruct tm *gmtime(), *localtime();\nextern\tchar *asctime(), *ctime();\n",
"assert.h":"/*\tassert.h\t4.2\t85/01/21\t*/\n\n# ifndef NDEBUG\n# define _assert(ex)\t{if (!(ex)){fprintf(stderr,\"Assertion failed: file \\\"%s\\\", line %d\\n\", __FILE__, __LINE__);exit(1);}}\n# define assert(ex)\t_assert(ex)\n# else\n# define _assert(ex)\n# define assert(ex)\n# endif\n",
"pwd.h":"/*\tpwd.h\t4.1\t83/05/03\t*/\n\nstruct\tpasswd { /* see getpwent(3) */\n\tchar\t*pw_name;\n\tchar\t*pw_passwd;\n\tint\tpw_uid;\n\tint\tpw_gid;\n\tint\tpw_quota;\n\tchar\t*pw_comment;\n\tchar\t*pw_gecos;\n\tchar\t*pw_dir;\n\tchar\t*pw_shell;\n};\n\nstruct passwd *getpwent(), *getpwuid(), *getpwnam();\n",
"grp.h":"/*\tgrp.h\t4.1\t83/05/03\t*/\n\nstruct\tgroup { /* see getgrent(3) */\n\tchar\t*gr_name;\n\tchar\t*gr_passwd;\n\tint\tgr_gid;\n\tchar\t**gr_mem;\n};\n\nstruct group *getgrent(), *getgrgid(), *getgrnam();\n",
"sgtty.h":"/*\tsgtty.h\t4.2\t85/01/03\t*/\n\n#ifndef\t_IOCTL_\n#include <sys/ioctl.h>\n#endif\n",
"struct.h":"/*\tstruct.h\t4.1\t83/05/03\t*/\n\n/*\n * access to information relating to the fields of a structure\n */\n\n#define\tfldoff(str, fld)\t((int)&(((struct str *)0)->fld))\n#define\tfldsiz(str, fld)\t(sizeof(((struct str *)0)->fld))\n#define\tstrbase(str, ptr, fld)\t((struct str *)((char *)(ptr)-fldoff(str, fld)))\n",
"utmp.h":"/*\n * Copyright (c) 1980 Regents of the University of California.\n * All rights reserved.  The Berkeley software License Agreement\n * specifies the terms and conditions for redistribution.\n *\n *\t@(#)utmp.h\t5.1 (Berkeley) 5/30/85\n */\n\n/*\n * Structure of utmp and wtmp files.\n *\n * Assuming the number 8 is unwise.\n */\nstruct utmp {\n\tchar\tut_line[8];\t\t/* tty name */\n\tchar\tut_name[8];\t\t/* user id */\n\tchar\tut_host[16];\t\t/* host name, if remote */\n\tlong\tut_time;\t\t/* time on */\n};\n",
"fcntl.h":"/*\n * Copyright (c) 1983 Regents of the University of California.\n * All rights reserved.  The Berkeley software License Agreement\n * specifies the terms and conditions for redistribution.\n *\n *\t@(#)fcntl.h\t5.2 (Berkeley) 1/8/86\n */\n\n/*\n * Flag values accessible to open(2) and fcntl(2)-- copied from\n * <sys/file.h>.  (The first three can only be set by open.)\n */\n#define\tO_RDONLY\t000\t\t/* open for reading */\n#define\tO_WRONLY\t001\t\t/* open for writing */\n#define\tO_RDWR\t\t002\t\t/* open for read & write */\n#define\tO_NDELAY\tFNDELAY\t\t/* non-blocking open */\n\t\t\t\t\t/* really non-blocking I/O for fcntl */\n#define\tO_APPEND\tFAPPEND\t\t/* append on each write */\n#define\tO_CREAT\t\tFCREAT\t\t/* open with file create */\n#define\tO_TRUNC\t\tFTRUNC\t\t/* open with truncation */\n#define\tO_EXCL\t\tFEXCL\t\t/* error on create if file exists */\n\n#ifndef\tF_DUPFD\n/* fcntl(2) requests */\n#define\tF_DUPFD\t0\t/* Duplicate fildes */\n#define\tF_GETFD\t1\t/* Get fildes flags */\n#define\tF_SETFD\t2\t/* Set fildes flags */\n#define\tF_GETFL\t3\t/* Get file flags */\n#define\tF_SETFL\t4\t/* Set file flags */\n#define\tF_GETOWN 5\t/* Get owner */\n#define F_SETOWN 6\t/* Set owner */\n\n/* flags for F_GETFL, F_SETFL-- copied from <sys/file.h> */\n#define\tFNDELAY\t\t00004\t\t/* non-blocking reads */\n#define\tFAPPEND\t\t00010\t\t/* append on each write */\n#define\tFASYNC\t\t00100\t\t/* signal pgrp when data ready */\n#define\tFCREAT\t\t01000\t\t/* create if nonexistant */\n#define\tFTRUNC\t\t02000\t\t/* truncate to zero length */\n#define\tFEXCL\t\t04000\t\t/* error if already created */\n#endif\n",
"sysexits.h":"/*\n**  SYSEXITS.H -- Exit status codes for system programs.\n**\n**\tThis include file attempts to categorize possible error\n**\texit statuses for system programs, notably delivermail\n**\tand the Berkeley network.\n**\n**\tError numbers begin at EX__BASE to reduce the possibility of\n**\tclashing with other exit statuses that random programs may\n**\talready return.  The meaning of the codes is approximately\n**\tas follows:\n**\n**\tEX_USAGE -- The command was used incorrectly, e.g., with\n**\t\tthe wrong number of arguments, a bad flag, a bad\n**\t\tsyntax in a parameter, or whatever.\n**\tEX_DATAERR -- The input data was incorrect in some way.\n**\t\tThis should only be used for user's data & not\n**\t\tsystem files.\n**\tEX_NOINPUT -- An input file (not a system file) did not\n**\t\texist or was not readable.  This could also include\n**\t\terrors like \"No message\" to a mailer (if it cared\n**\t\tto catch it).\n**\tEX_NOUSER -- The user specified did not exist.  This might\n**\t\tbe used for mail addresses or remote logins.\n**\tEX_NOHOST -- The host specified did not exist.  This is used\n**\t\tin mail addresses or network requests.\n**\tEX_UNAVAILABLE -- A service is unavailable.  This can occur\n**\t\tif a support program or file does not exist.  This\n**\t\tcan also be used as a catchall message when something\n**\t\tyou wanted to do doesn't work, but you don't know\n**\t\twhy.\n**\tEX_SOFTWARE -- An internal software error has been detected.\n**\t\tThis should be limited to non-operating system related\n**\t\terrors as possible.\n**\tEX_OSERR -- An operating system error has been detected.\n**\t\tThis is intended to be used for such things as \"cannot\n**\t\tfork\", \"cannot create pipe\", or the like.  It includes\n**\t\tthings like getuid returning a user that does not\n**\t\texist in the passwd file.\n**\tEX_OSFILE -- Some system file (e.g., /etc/passwd, /etc/utmp,\n**\t\tetc.) does not exist, cannot be opened, or has some\n**\t\tsort of error (e.g., syntax error).\n**\tEX_CANTCREAT -- A (user specified) output file cannot be\n**\t\tcreated.\n**\tEX_IOERR -- An error occurred while doing I/O on some file.\n**\tEX_TEMPFAIL -- temporary failure, indicating something that\n**\t\tis not really an error.  In sendmail, this means\n**\t\tthat a mailer (e.g.) could not create a connection,\n**\t\tand the request should be reattempted later.\n**\tEX_PROTOCOL -- the remote system returned something that\n**\t\twas \"not possible\" during a protocol exchange.\n**\tEX_NOPERM -- You did not have sufficient permission to\n**\t\tperform the operation.  This is not intended for\n**\t\tfile system problems, which should use NOINPUT or\n**\t\tCANTCREAT, but rather for higher level permissions.\n**\t\tFor example, kre uses this to restrict who students\n**\t\tcan send mail to.\n**\n**\tMaintained by Eric Allman (eric@berkeley, ucbvax!eric) --\n**\t\tplease mail changes to me.\n**\n**\t\t\t@(#)sysexits.h\t4.2\t\t7/31/83\n*/\n\n# define EX_OK\t\t0\t/* successful termination */\n\n# define EX__BASE\t64\t/* base value for error messages */\n\n# define EX_USAGE\t64\t/* command line usage error */\n# define EX_DATAERR\t65\t/* data format error */\n# define EX_NOINPUT\t66\t/* cannot open input */\n# define EX_NOUSER\t67\t/* addressee unknown */\n# define EX_NOHOST\t68\t/* host name unknown */\n# define EX_UNAVAILABLE\t69\t/* service unavailable */\n# define EX_SOFTWARE\t70\t/* internal software error */\n# define EX_OSERR\t71\t/* system error (e.g., can't fork) */\n# define EX_OSFILE\t72\t/* critical OS file missing */\n# define EX_CANTCREAT\t73\t/* can't create (user) output file */\n# define EX_IOERR\t74\t/* input/output error */\n# define EX_TEMPFAIL\t75\t/* temp failure; user is invited to retry */\n# define EX_PROTOCOL\t76\t/* remote error in protocol */\n# define EX_NOPERM\t77\t/* permission denied */\n"
};

/* ---------- cpp: lib/cpp/cpp.c, John Reiser's preprocessor. Its output starts with # 1 "file"; each control line leaves an empty line;
   lines skipped by #if, #ifdef, #ifndef leave nothing, and where output starts again, # n "file" says where it is; an #include leaves
   its empty line, then # 1 "path" and the file, then # n "file" back where it came from. A comment goes, all but the newlines in it
   (-C keeps it). A function-like macro's body starts right after its ), blanks and all; an object-like one's after the blanks after
   its name; formals are put in for inside quotes too. Messages: "file: line: what" (pperror), warnings the same (ppwarn) ---------- */
var IDC=/[A-Za-z0-9_]/,IDS=/[A-Za-z_]/;
function cpp(o){
  var ev=[],fail=0,mac=Object.create(null),trulvl=0,flslvl=0,frames=[],cur=null,inCom=false,lastSkipEnd=false;
  function out(s){ev.push(['o',s])}
  function perr(msg,line,warn){var f=cur?cur.name:'';ev.push(['e',(f?f+': ':'')+(line==null?(cur?cur.ln:0):line)+': '+msg]);if(!warn)fail++}
  function mark(n){if(!o.P)out('# '+n+' "'+cur.name+'"')}
  mac.unix={p:null,b:'1'};mac.vax={p:null,b:'1'};
  (o.D||[]).forEach(function(d){var e=d.indexOf('=');if(e<0)mac[d]={p:null,b:'1'};else mac[d.slice(0,e)]={p:null,b:d.slice(e+1)}});
  (o.U||[]).forEach(function(u){delete mac[u.split('=')[0]]});
  function dirOf(f){var i=f.lastIndexOf('/');return i<0?'.':i===0?'/':f.slice(0,i)}
  function push(name,text){var L=text.split('\n');if(L[L.length-1]==='')L.pop();cur={name:name,dir:dirOf(name),L:L,i:0,ln:1};frames.push(cur)}
  push(o.name,o.text);mark(1);
  function raw(){ /* the next physical line of the current file, or null at its end */
    if(cur.i>=cur.L.length)return null;
    var l=cur.L[cur.i++];return l;
  }
  function strip(l){ /* the comments out of a line (-C keeps them); inCom carries on to the next */
    var r='',i=0,q=null;
    while(i<l.length){
      var c=l.charAt(i);
      if(inCom){var e=l.indexOf('*/',i);if(e<0){if(o.C)r+=l.slice(i);return r}if(o.C)r+=l.slice(i,e+2);i=e+2;inCom=false;continue}
      if(q){r+=c;if(c==='\\'&&i+1<l.length){r+=l.charAt(i+1);i+=2;continue}if(c===q)q=null;i++;continue}
      if(c==='"'||c==="'"){q=c;r+=c;i++;continue}
      if(c==='/'&&l.charAt(i+1)==='*'){inCom=true;if(o.C)r+='/*';i+=2;continue}
      r+=c;i++;
    }
    return r;
  }
  /* macro expansion of a piece of text; more() gives the next line when a call's arguments go on past this one */
  function expand(s,hide,more){
    var r='',i=0;
    while(i<s.length){
      var c=s.charAt(i);
      if(c==='"'||c==="'"){var j=i+1;while(j<s.length&&s.charAt(j)!==c){if(s.charAt(j)==='\\')j++;j++}r+=s.slice(i,j+1);i=j+1;continue}
      if(/[0-9]/.test(c)){var k=i;while(k<s.length&&(IDC.test(s.charAt(k))||s.charAt(k)==='.'))k++;r+=s.slice(i,k);i=k;continue}
      if(o.C&&c==='/'&&s.charAt(i+1)==='*'){var ce=s.indexOf('*/',i+2);ce=ce<0?s.length:ce+2;r+=s.slice(i,ce);i=ce;continue}
      if(!IDS.test(c)){r+=c;i++;continue}
      var e=i;while(e<s.length&&IDC.test(s.charAt(e)))e++;
      var nm=s.slice(i,e);i=e;
      if(nm==='__LINE__'&&!mac[nm]){r+=String(cur.ln);continue}
      if(nm==='__FILE__'&&!mac[nm]){r+='"'+cur.name+'"';continue}
      var m=mac[nm];
      if(!m||hide.indexOf(nm)>=0){r+=nm;continue}
      if(m.p===null){r+=expand(m.b,hide.concat([nm]),null);continue}
      /* a call: its ( may come after blanks, or on a following line */
      var j2=i;
      for(;;){while(j2<s.length&&/[ \t]/.test(s.charAt(j2)))j2++;if(j2<s.length||!more)break;var nx=more();if(nx===null)break;s+='\n'+nx;j2++}
      if(s.charAt(j2)!=='('){r+=nm;continue}
      var args=[],a='',depth=0,p=j2+1,closed=false;
      for(;;){
        if(p>=s.length){var nl=more?more():null;if(nl===null)break;s+='\n'+nl;}
        var ch=s.charAt(p);
        if(ch==='"'||ch==="'"){var q2=p+1;while(q2<s.length&&s.charAt(q2)!==ch){if(s.charAt(q2)==='\\')q2++;q2++}a+=s.slice(p,q2+1);p=q2+1;continue}
        if(ch==='('){depth++;a+=ch;p++;continue}
        if(ch===')'){if(depth===0){args.push(a);p++;closed=true;break}depth--;a+=ch;p++;continue}
        if(ch===','&&depth===0){args.push(a);a='';p++;continue}
        a+=ch;p++;
      }
      if(!closed){perr(nm+': unterminated macro call');args.push(a+'\n');}
      i=p;
      if(args.length===1&&m.p.length===0&&!args[0].trim())args=[];
      if(args.length!==m.p.length)perr(nm+': argument mismatch',null,true);
      r+=expand(subst(m,args),hide.concat([nm]),null);
    }
    return r;
  }
  function subst(m,args){ /* the formals replaced, inside quotes too */
    var b=m.b,r='',i=0;
    while(i<b.length){
      var c=b.charAt(i);
      if(IDS.test(c)){var e=i;while(e<b.length&&IDC.test(b.charAt(e)))e++;var w=b.slice(i,e),k=m.p.indexOf(w);r+=k>=0?(args[k]===undefined?'':args[k]):w;i=e;continue}
      if(/[0-9]/.test(c)){var e2=i;while(e2<b.length&&IDC.test(b.charAt(e2)))e2++;r+=b.slice(i,e2);i=e2;continue}
      r+=c;i++;
    }
    return r;
  }
  /* #if: its expression (lib/cpp/cpy.y), defined() first, then the macros, then any name left is 0 */
  function ifExpr(s){
    s=s.replace(/defined\s*\(\s*([A-Za-z_]\w*)\s*\)|defined\s+([A-Za-z_]\w*)/g,function(x,a,b){return mac[a||b]?' 1 ':' 0 '});
    s=expand(s,[],null);
    var T=[],re=/\s*(0[xX][0-9a-fA-F]+[lL]?|\d+[lL]?|'(?:\\.|[^'])*'|[A-Za-z_]\w*|<<|>>|<=|>=|==|!=|&&|\|\||[-+*\/%<>&|^!~?:(),])/g,m,pos=0;
    s=s.trim();
    while(pos<s.length){re.lastIndex=pos;m=re.exec(s);if(!m||m.index!==pos){if(/^\s+$/.test(s.slice(pos)))break;return null}T.push(m[1]);pos=re.lastIndex;while(pos<s.length&&/\s/.test(s.charAt(pos)))pos++}
    var k=0;
    function peek(){return T[k]}
    function prim(){
      var t=T[k++];if(t===undefined)throw 0;
      if(t==='('){var v=cond();if(T[k++]!==')')throw 0;return v}
      if(t==='-')return -prim()|0;if(t==='+')return prim();if(t==='!')return prim()?0:1;if(t==='~')return ~prim();
      if(/^0[xX]/.test(t))return parseInt(t,16)|0;
      if(/^\d/.test(t))return (t.charAt(0)==='0'?parseInt(t,8):parseInt(t,10))|0;
      if(t.charAt(0)==="'"){var b=t.slice(1,-1);if(b.charAt(0)==='\\'){var E={n:10,t:9,b:8,r:13,f:12,v:11};var x=b.charAt(1);return E[x]!==undefined?E[x]:/[0-7]/.test(x)?parseInt(b.slice(1),8):x.charCodeAt(0)}return b.charCodeAt(0)||0}
      if(IDS.test(t))return 0;
      throw 0;
    }
    var BIN=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']];
    function bin(l){
      if(l>=BIN.length)return prim();
      var v=bin(l+1);
      while(BIN[l].indexOf(peek())>=0){
        var op=T[k++],w=bin(l+1);
        switch(op){case '||':v=v||w?1:0;break;case '&&':v=v&&w?1:0;break;case '|':v|=w;break;case '^':v^=w;break;case '&':v&=w;break;
        case '==':v=v===w?1:0;break;case '!=':v=v!==w?1:0;break;case '<':v=v<w?1:0;break;case '>':v=v>w?1:0;break;case '<=':v=v<=w?1:0;break;case '>=':v=v>=w?1:0;break;
        case '<<':v<<=w;break;case '>>':v>>=w;break;case '+':v=(v+w)|0;break;case '-':v=(v-w)|0;break;case '*':v=Math.imul(v,w);break;
        case '/':v=w?(v/w)|0:0;break;case '%':v=w?v%w:0;break}
      }
      return v;
    }
    function cond(){var c=bin(0);if(peek()==='?'){k++;var a=cond();if(T[k++]!==':')throw 0;var b=cond();return c?a:b}return c}
    try{var v=cond();if(k<T.length)return null;return v}catch(e){return null}
  }
  function findInclude(nm,sys){
    var dirs=(sys?[]:[cur.dir]).concat(o.I||[],['/usr/include']);
    for(var i=0;i<dirs.length;i++){
      var p=nm.charAt(0)==='/'?nm:dirs[i]+'/'+nm,n=fileNode(p);
      if(n&&!P.unread(n).prot)return {name:p,text:readText(n)};
      if(dirs[i]==='/usr/include'&&nm.charAt(0)!=='/'&&hasOwn(HDR,nm)&&!P.find('/usr/include/'+nm,true))return {name:p,text:HDR[nm]};
    }
    return null;
  }
  function control(l){ /* a control line: what it leaves in the output */
    var s=l.slice(1).replace(/^[ \t]+/,''),m=s.match(/^[A-Za-z_]\w*/),w=m?m[0]:'',rest=s.slice(w.length),wasF=flslvl,ln=cur.ln;
    switch(w){
    case 'define':
      if(flslvl)break;
      rest=rest.replace(/^[ \t]+/,'');
      var nm=(rest.match(/^[A-Za-z_]\w*/)||[''])[0];
      if(!nm){perr('illegal macro name',null,true);break}
      var after=rest.slice(nm.length),pr=null,body;
      if(after.charAt(0)==='('){
        var close=after.indexOf(')');
        if(close<0){perr(nm+': missing )');pr=[];body=''}
        else{
          pr=after.slice(1,close).split(',').map(function(x){return x.trim()}).filter(function(x){return x!==''});
          var bad=pr.filter(function(x){return !/^[A-Za-z_]\w*$/.test(x)})[0];if(bad)perr('bad formal: '+bad);
          body=after.slice(close+1);
        }
      }else body=after.replace(/^[ \t]+/,'');
      var old=mac[nm];
      if(old&&(old.b!==body||JSON.stringify(old.p)!==JSON.stringify(pr)))perr(nm+' redefined',ln,true);
      mac[nm]={p:pr,b:body};
      break;
    case 'undef':if(!flslvl){var un=(rest.match(/[A-Za-z_]\w*/)||[''])[0];delete mac[un]}break;
    case 'include':
      if(flslvl)break;
      var t=rest.trim(),nm2=null,sys=false,mm;
      if((mm=t.match(/^"([^"]*)"/)))nm2=mm[1];else if((mm=t.match(/^<([^>]*)>/))){nm2=mm[1];sys=true}
      if(nm2===null){perr('bad include syntax');return ['']}
      if(frames.length>=10){perr('Unreasonable include nesting',ln+1);return ['']} /* MAXINC 10: the files open at once */
      var f=findInclude(nm2,sys);
      if(!f){perr("Can't find include file "+nm2,ln+1);return ['']}
      return {inc:f};
    case 'ifdef':case 'ifndef':
      var id=(rest.match(/[A-Za-z_]\w*/)||[''])[0],dv=!!mac[id];
      if(flslvl===0&&(w==='ifdef'?dv:!dv))trulvl++;else flslvl++;
      break;
    case 'if':
      if(flslvl===0){var v=ifExpr(rest);if(v===null){perr('syntax error');v=0}if(v)trulvl++;else flslvl++}else flslvl++;
      break;
    case 'endif':
      if(flslvl){if(--flslvl===0)return ['#',ln]}
      else if(trulvl)trulvl--;
      else perr('If-less endif');
      break;
    case 'else':
      if(flslvl){if(--flslvl!==0)flslvl++;else{trulvl++;return ['#',ln]}}
      else if(trulvl){flslvl++;trulvl--}
      else perr('If-less else');
      break;
    case 'line':case 'ident':break;
    default:if(!flslvl)perr('undefined control');
    }
    if(flslvl)return [];
    return [''];
  }
  for(;;){
    var l=raw();
    if(l===null){
      if(frames.length>1){frames.pop();cur=frames[frames.length-1];mark(cur.i+1);cur.ln=cur.i+1;continue}
      if(trulvl||flslvl)perr(inCom?'unterminated comment':'missing endif',cur.L.length+1);
      break;
    }
    cur.ln=cur.i;
    if(!inCom&&l.charAt(0)==='#'){
      var full=l;while(/\\$/.test(full)&&cur.i<cur.L.length){full=full.slice(0,-1)+' '+cur.L[cur.i++]}
      var extra=cur.i-cur.ln;
      var r=control(strip(full));
      if(r.inc){out('');push(r.inc.name,r.inc.text);mark(1);continue}
      if(r[0]==='#'){mark(r[1]);out('')}else if(r.length)out('');
      for(var x=0;x<extra&&!flslvl;x++)out('');
      continue;
    }
    if(flslvl){strip(l);continue}
    var sl=strip(l),startLn=cur.ln,got=0;
    var text=expand(sl,[],function(){var n=raw();if(n===null)return null;got++;cur.ln=cur.i;return strip(n)});
    text.split('\n').forEach(function(x){out(x)});
  }
  return {ev:ev,fail:fail};
}

/* ---------- ccom, the portable C compiler's first pass (lib/mip: scan.c, cgram.y, trees.c, pftn.c; lib/pcc: local.c, code.c), as
   4.3BSD's /lib/ccom has it: the same grammar and the same checks, in its words, on what cpp leaves ("# n "file"" lines set where it
   is). Errors (uerror) say "file", line n: what; warnings say warning: first; a compiler error (cerror) after an error says "cannot
   recover from earlier errors: goodbye!" and stops, as an illegal character does (scan.c leaves its switch and cerrors). yacc's error
   recovery is the grammar's: error ; and error } in a block, error ; among declarations, error at the outside; a string the parser
   throws away is read as what is in it, as yylex reads a string only when the grammar takes it (lxstr). Lint's first pass (lint.c) is
   the same with its own checks. Types are the VAX's: char 1, short 2, int and long 4, float 4, double 8, pointers 4 ---------- */
function CErr(){}
var KW='asm auto break char case continue double default do else enum extern float for fortran goto if int long register return short sizeof static struct switch typedef union unsigned void while'.split(' ');
var T={};['char','uchar','short','ushort','int','uint','long','ulong','float','double','void','undef'].forEach(function(k){T[k]={k:k}});
function tptr(t){return {k:'ptr',to:t}}
function tarr(t,n){return {k:'arr',to:t,n:n}}
function tfn(t){return {k:'fn',to:t}}
function isIntT(t){return /^(u?char|u?short|u?int|u?long|enum)$/.test(t.k)}
function isFlt(t){return t.k==='float'||t.k==='double'}
function isPtr(t){return t.k==='ptr'}
function isArr(t){return t.k==='arr'}
function isFn(t){return t.k==='fn'}
function isStr(t){return t.k==='struct'||t.k==='union'}
function isUns(t){return /^u/.test(t.k)}
function isScalar(t){return isIntT(t)||isFlt(t)||isPtr(t)}
function tsize(t){
  switch(t.k){case 'char':case 'uchar':return 1;case 'short':case 'ushort':return 2;case 'double':return 8;
  case 'arr':return t.n>0?t.n*tsize(t.to):0;case 'struct':case 'union':return t.sd.size;case 'fn':case 'void':case 'undef':return 0;default:return 4}
}
function talign(t){switch(t.k){case 'char':case 'uchar':return 1;case 'short':case 'ushort':return 2;case 'arr':return talign(t.to);case 'struct':case 'union':return t.sd.align||1;default:return 4}}
function tsame(a,b){
  if(a===b)return true;if(a.k!==b.k)return false;
  if(a.k==='ptr'||a.k==='fn')return tsame(a.to,b.to);
  if(a.k==='arr')return tsame(a.to,b.to)&&(a.n===b.n||a.n<0||b.n<0);
  if(isStr(a))return a.sd===b.sd;if(a.k==='enum')return a.ed===b.ed;
  return true;
}
function tname(t){ /* for lint's type words */
  switch(t.k){case 'ptr':return 'p'+tname(t.to);case 'arr':return 'p'+tname(t.to);case 'fn':return 'F'+tname(t.to);
  case 'struct':return 'S'+(t.sd.tag||'');case 'union':return 'U'+(t.sd.tag||'');case 'enum':return 'i';
  case 'char':return 'c';case 'uchar':return 'uc';case 'short':return 's';case 'ushort':return 'us';case 'int':return 'i';case 'uint':return 'u';
  case 'long':return 'l';case 'ulong':return 'ul';case 'float':return 'f';case 'double':return 'd';default:return 'v'}
}
/* moditype (trees.c): the classes opact works with */
var MINT=1,MDBI=2,MPTR=4,MPTI=8,MSTR=16,MENU=32,MVOID=64;
function modi(t){
  if(t.k==='void'||t.k==='undef')return MVOID;
  if(t.k==='enum')return MENU;
  if(isStr(t))return MSTR;
  if(isIntT(t))return MINT|MPTI|MDBI;
  if(isFlt(t))return MDBI;
  return MPTR|MPTI;
}
var LVAL=1,NCVT=2,NCVTR=4,TYPL=8,TYPR=16,CVTL=32,CVTR=64,TYMATCH=128,PTMATCH=256,PUN=512,OTHER=1024,CVTO=2048;
var OPST={'U*':'U*','U&':'U&','U-':'U-','!':'!','~':'~','+':'+','+=':'+=','-':'-','-=':'-=','*':'*','*=':'*=','&':'&','&=':'&=','?':'?',':':':','&&':'&&','||':'||',',':',OP','=':'=','/':'/','/=':'/=','%':'%','%=':'%=','<<':'<<','<<=':'<<=','>>':'>>','>>=':'>>=','|':'|','|=':'|=','^':'^','^=':'^=','INCR':'++','DECR':'--','==':'==','!=':'!=','<=':'<=','<':'<','>=':'>','>':'>','RETURN':'RETURN','CAST':'CAST','CALL':'CALL'};
function opact(o,l,r){ /* trees.c opact: what buildtree does with an operator and its operands, and its complaints */
  var mt1=l?modi(l.t):0,mt2=r?modi(r.t):0;
  if(((mt1|mt2)&MVOID)&&o!==','&&!(o==='CAST'&&(mt1&MVOID))){if(o!=='RETURN')return {err:'value of void expression used'};return {a:NCVT}}
  mt1&=~MVOID;mt2&=~MVOID;var mt12=mt1&mt2;
  switch(o){
  case 'U-':if(mt1&MDBI)return {a:TYPL};break;
  case '~':if(mt1&MINT)return {a:TYPL};break;
  case '!':case 'CBRANCH':if(mt1&MSTR)break;return {a:0};
  case '&&':case '||':if((mt1&MSTR)||(mt2&MSTR))break;return {a:0};
  case '*':case '/':if(mt12&MDBI)return {a:TYMATCH};break;
  case '%':case '&':case '|':case '^':if(mt12&MINT)return {a:TYMATCH};break;
  case '<<':case '>>':if(mt12&MINT)return {a:TYMATCH|OTHER};break;
  case '==':case '!=':case '<':case '<=':case '>':case '>=':
    if((mt1&MENU)||(mt2&MENU))return {a:PTMATCH|PUN|NCVT};
    if(mt12&MDBI)return {a:TYMATCH|CVTO};else if(mt12&MPTR)return {a:PTMATCH|PUN};else if(mt12&MPTI)return {a:PTMATCH|PUN};break;
  case '?':case ',':if(mt2&MENU)return {a:TYPR|NCVTR};return {a:TYPR};
  case ':':
    if(mt12&MENU)return {a:NCVT|PUN|PTMATCH};else if(mt12&MDBI)return {a:TYMATCH};else if(mt12&MPTR)return {a:TYPL|PTMATCH|PUN};
    else if((mt1&MINT)&&(mt2&MPTR))return {a:TYPR|PUN};else if((mt1&MPTR)&&(mt2&MINT))return {a:TYPL|PUN};else if(mt12&MSTR)return {a:NCVT|TYPL|OTHER};break;
  case '=':case 'RETURN':
    if(mt12&MSTR)return {a:LVAL|NCVT|TYPL|OTHER};
  case 'CAST':
    if(o==='CAST'&&mt1===0)return {a:TYPL|TYMATCH};
    if(mt12&MDBI)return {a:TYPL|LVAL|TYMATCH};
    else if((mt1&MENU)||(mt2&MENU))return {a:LVAL|NCVT|TYPL|PTMATCH|PUN};
    else if(mt2===0&&r&&r.op==='CALL')break;
    else if(mt1&MPTR)return {a:LVAL|PTMATCH|PUN};
    else if(mt12&MPTI)return {a:TYPL|LVAL|TYMATCH|PUN};
    break;
  case '<<=':case '>>=':if(mt12&MINT)return {a:TYPL|LVAL|OTHER};break;
  case '*=':case '/=':if(mt12&MDBI)return {a:LVAL|TYMATCH};break;
  case '%=':case '&=':case '|=':case '^=':if(mt12&MINT)return {a:LVAL|TYMATCH};break;
  case '+=':case '-=':case 'INCR':case 'DECR':
    if(mt12&MDBI)return {a:TYMATCH|LVAL};else if((mt1&MPTR)&&(mt2&MINT))return {a:TYPL|LVAL|CVTR};break;
  case '-':
    if(mt12&MPTR)return {a:CVTO|PTMATCH|PUN};
    if(mt2&MPTR)break;
  case '+':
    if(mt12&MDBI)return {a:TYMATCH};else if((mt1&MPTR)&&(mt2&MINT))return {a:TYPL|CVTR};else if((mt1&MINT)&&(mt2&MPTR))return {a:TYPR|CVTL};
  }
  if(mt12===MSTR)return {err:OPST[o]+' is not a permitted struct/union operation',a:NCVT};
  return {err:'operands of '+OPST[o]+' have incompatible types',a:NCVT};
}

function ccom(src,o){
  o=o||{};
  var S=src,pos=0,line=1,file=o.name||'',msgs=[],nerrors=0,tok=null,errFlag=0,lintNotes={};
  var scopes=[Object.create(null)],tags=[Object.create(null)],MEMB=Object.create(null),blevel=0,curFn=null,strs=[],statics=[],labels=null;
  var ALLSD=[],globals=[],funcs=[],TOKL=[],unit={globals:globals,funcs:funcs,strs:strs,file:o.name,uses:[],defs:[],lint:[],top:[],toks:TOKL};
  var reached=true,brk=0,cont=0,sw=null,retstat=0,fnLint=null,vaflag=-1,argsused=false,notreached=false;
  function where(){return o.lint?file+'('+line+'): ':'"'+file+'", line '+line+': '}
  function uerror(m,ln){if(ln!=null){var l0=line;line=ln}msgs.push(where()+m);if(ln!=null)line=l0;nerrors++;if(nerrors>30)cerror('too many errors')}
  function werror(m){if(o.w&&!o.lint)return;msgs.push(where()+'warning: '+m)}
  function cerror(m){msgs.push(where()+(nerrors&&nerrors<=30?'cannot recover from earlier errors: goodbye!':'compiler error: '+m));throw new CErr()}
  /* ---- yylex ---- */
  function title(){ /* lxtitle: a "# n "file"" line from cpp */
    while(S.charAt(pos)==='#'){
      var e=S.indexOf('\n',pos);if(e<0)e=S.length;
      var m=S.slice(pos,e).match(/^#\s*(\d+)\s*(?:"([^"]*)")?/);
      if(!m)break;
      line=+m[1];if(m[2]!==undefined)file=m[2];pos=e<S.length?e+1:e;
    }
  }
  title();
  function lexcom(){ /* a comment; lint takes its directives from it */
    var e=S.indexOf('*/',pos+2),body=S.slice(pos+2,e<0?S.length:e);
    for(var i=pos;i<(e<0?S.length:e);i++)if(S.charAt(i)==='\n')line++;
    pos=e<0?S.length:e+2;
    if(o.lint){var m=body.match(/^\s*(VARARGS|ARGSUSED|NOTREACHED|LINTLIBRARY)(\d*)\s*$/);if(m){if(m[1]==='VARARGS')vaflag=m[2]?+m[2]:0;if(m[1]==='ARGSUSED')argsused=true;if(m[1]==='NOTREACHED')notreached=true}}
  }
  function lex(){
    for(;;){
      var c=S.charAt(pos);
      if(c===''){return {t:'eof',line:line}}
      if(c==='\n'){pos++;line++;title();continue}
      if(c===' '||c==='\t'||c==='\b'||c==='\r'||c==='\f'||c==='\v'){pos++;continue}
      var ln=line;
      if(/[A-Za-z_]/.test(c)){var e=pos;while(/[A-Za-z0-9_]/.test(S.charAt(e)))e++;var w=S.slice(pos,e);pos=e;return KW.indexOf(w)>=0?{t:'kw',v:w,line:ln}:{t:'id',v:w,line:ln}}
      if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(S.charAt(pos+1))))return lexnum(ln);
      if(c==='"'){pos++;return {t:'str',line:ln,at:pos}}
      if(c==="'"){pos++;return lexcc(ln)}
      var c2=S.charAt(pos+1);
      if(c==='/'&&c2==='*'){lexcom();continue}
      pos++;
      switch(c){
      case '(':case ')':case '[':case ']':case '{':case '}':case ',':case ';':case ':':case '?':case '.':case '~':case '^':case '%':case '*':case '/':return {t:'op',v:c,line:ln};
      case '!':if(c2==='='){pos++;return {t:'op',v:'!=',line:ln}}return {t:'op',v:'!',line:ln};
      case '-':if(c2==='-'){pos++;return {t:'op',v:'--',line:ln}}if(c2==='>'){pos++;return {t:'op',v:'->',line:ln}}return {t:'op',v:'-',line:ln};
      case '+':if(c2==='+'){pos++;return {t:'op',v:'++',line:ln}}return {t:'op',v:'+',line:ln};
      case '&':if(c2==='&'){pos++;return {t:'op',v:'&&',line:ln}}return {t:'op',v:'&',line:ln};
      case '|':if(c2==='|'){pos++;return {t:'op',v:'||',line:ln}}return {t:'op',v:'|',line:ln};
      case '<':if(c2==='<'){pos++;return {t:'op',v:'<<',line:ln}}if(c2==='='){pos++;return {t:'op',v:'<=',line:ln}}return {t:'op',v:'<',line:ln};
      case '>':if(c2==='>'){pos++;return {t:'op',v:'>>',line:ln}}if(c2==='='){pos++;return {t:'op',v:'>=',line:ln}}return {t:'op',v:'>',line:ln};
      case '=':
        if(c2==='='){pos++;return {t:'op',v:'==',line:ln}}
        var A={'+':'+=','-':'-=','*':'*=','/':'/=','%':'%=','&':'&=','|':'|=','^':'^='}[c2];
        if(A){pos++;if((c2==='-'||c2==='*')&&/[A-Za-z0-9_.]/.test(S.charAt(pos)))werror('ambiguous assignment: assignment op taken');return {t:'op',v:A,old:true,line:ln}}
        if(c2==='<'||c2==='>'){pos++;var c3=S.charAt(pos);if(c3!==c2)uerror('='+c2+c3+' illegal');else pos++;return {t:'op',v:c2+c2+'=',old:true,line:ln}}
        return {t:'op',v:'=',line:ln};
      default:
        uerror('illegal character: '+('00'+c.charCodeAt(0).toString(8)).slice(-3)+' (octal)');
        cerror('out of switch in yylex');
      }
    }
  }
  function lexnum(ln){
    var st=pos,c;
    if(S.charAt(pos)==='.'){pos++;while(/[0-9]/.test(S.charAt(pos)))pos++;return lexexp(st,ln)}
    while(/[0-9]/.test(S.charAt(pos)))pos++;
    var digs=S.slice(st,pos);c=S.charAt(pos);
    if(c==='x'||c==='X'){
      if(digs!=='0')uerror('illegal hex constant');
      pos++;var h=pos;while(/[0-9a-fA-F]/.test(S.charAt(pos)))pos++;
      var v=0;for(var i=h;i<pos;i++)v=(v*16+parseInt(S.charAt(i),16))%4294967296;
      return icon(v,v>0xffff,ln);
    }
    if(c==='.'){pos++;while(/[0-9]/.test(S.charAt(pos)))pos++;return lexexp(st,ln)}
    if(c==='e'||c==='E')return lexexp(st,ln);
    var val=0;
    if(digs.charAt(0)==='0'){for(var j=1;j<digs.length;j++)val=(val*8+(digs.charCodeAt(j)-48))%4294967296;return icon(val,val>0xffff,ln)}
    for(var k=0;k<digs.length;k++)val=(val*10+(digs.charCodeAt(k)-48))%4294967296;
    var sv=val|0;return icon(val,!(sv>=-32768&&sv<=32767),ln);
  }
  function icon(v,lng,ln){if(S.charAt(pos)==='l'||S.charAt(pos)==='L'){pos++;lng=true}return {t:'num',v:v|0,lng:lng,line:ln}}
  function lexexp(st,ln){
    var c=S.charAt(pos);
    if(c==='e'||c==='E'){pos++;if(S.charAt(pos)==='+'||S.charAt(pos)==='-')pos++;while(/[0-9]/.test(S.charAt(pos)))pos++}
    return {t:'fnum',v:parseFloat(S.slice(st,pos).replace(/[eE]([^0-9+-]|$)/,'e0$1'))||0,txt:S.slice(st,pos),line:ln};
  }
  function lexcc(ln){ /* a character constant: lxstr with ' */
    var v=0,n=0;
    for(;;){
      var c=S.charAt(pos);
      if(c===''){uerror('unexpected EOF');break}
      pos++;
      if(c==="'")break;
      if(c==='\n'){uerror('newline in string or char constant');line++;title();break}
      var b=c.charCodeAt(0);
      if(c==='\\')b=escape();
      if(b<0)continue;
      b=b&255;if(b>127)b-=256;
      if(n===0)v=b;else v=(v&255)|((b&255)<<(8*n)); /* makecc: the characters packed, first in the low byte */
      n++;
    }
    if(n===0)uerror('empty character constant');
    else if(n>4)uerror('too many characters in character constant');
    return {t:'num',v:v|0,lng:false,line:ln,cc:true};
  }
  function escape(){
    var c=S.charAt(pos++);
    switch(c){
    case '\n':line++;return -1;
    case 'n':return 10;case 'r':return 13;case 'b':return 8;case 't':return 9;case 'f':return 12;case 'v':return 11;
    }
    if(/[0-7]/.test(c)){var v=c.charCodeAt(0)-48;if(/[0-7]/.test(S.charAt(pos))){v=v*8+S.charCodeAt(pos++)-48;if(/[0-7]/.test(S.charAt(pos)))v=v*8+S.charCodeAt(pos++)-48}return v}
    return c.charCodeAt(0);
  }
  function lxstr(){ /* the string the grammar took: its bytes, read now */
    var r=[];
    for(;;){
      var c=S.charAt(pos);
      if(c===''){uerror('unexpected EOF');break}
      pos++;
      if(c==='"')break;
      if(c==='\n'){uerror('newline in string or char constant');line++;title();break}
      var b=c.charCodeAt(0);
      if(c==='\\')b=escape();
      if(b<0)continue;
      r.push(b&255);
    }
    return r;
  }
  /* ---- tokens for the parser ---- */
  var peeked=null;
  function next(){tok=peeked||lex();peeked=null;if(tok.n==null){tok.n=TOKL.length;TOKL.push(tok.line)}return tok} /* n: the token's place in the stream, TOKL its line (cc -g: where pcc's scanner crosses a line) */
  function peek2(){if(!peeked)peeked=lex();return peeked}
  function take(){var t=tok;if(errFlag>0)errFlag--;next();return t}
  function is(v){return (tok.t==='op'||tok.t==='kw')&&tok.v===v}
  function eat(v){if(is(v)){take();return true}return false}
  function SynErr(){}
  function syntax(){if(errFlag===0){line=tok.line;uerror('syntax error')}errFlag=3;throw new SynErr()}
  function want(v){if(!eat(v))syntax()}
  function takeStr(){var b=lxstr();errFlag=errFlag>0?errFlag-1:0;next();return b}
  function recover(rc){ /* yacc: throw tokens away until one the error rule takes */
    for(;;){
      if(tok.t==='eof')return false;
      if(is(';')){next();return true}
      if(rc&&is('}')){next();return true}
      next();
    }
  }
  /* ---- symbols ---- */
  var SEQ=0;
  function lookup(n){for(var i=scopes.length-1;i>=0;i--)if(scopes[i][n])return scopes[i][n];return null}
  function lookTag(n){for(var i=tags.length-1;i>=0;i--)if(tags[i][n])return tags[i][n];return null}
  function newSym(n,cls,t,lev){var s={name:n,cls:cls,t:t,lev:lev,line:line,file:file,id:++SEQ,set:false,used:false,addr:false};return s}
  function isTypedef(n){var s=lookup(n);return s&&s.cls==='typedef'?s:null}
  /* ---- declarations ---- */
  function startsDecl(){
    if(tok.t==='kw')return /^(auto|register|static|extern|typedef|char|short|int|long|unsigned|float|double|void|struct|union|enum|fortran)$/.test(tok.v);
    return tok.t==='id'&&!!isTypedef(tok.v);
  }
  function attributes(){ /* class and type words: {cls, t} */
    var cls=null,base=null,sgn=null,lng=0,shrt=0,seen=false,tdef=null;
    for(;;){
      if(tok.t==='kw'){
        var v=tok.v;
        if(/^(auto|register|static|extern|typedef|fortran)$/.test(v)){if(cls)uerror('illegal class');cls=v;take();continue}
        if(v==='unsigned'){sgn='u';seen=true;take();continue}
        if(v==='long'){lng++;seen=true;take();continue}
        if(v==='short'){shrt++;seen=true;take();continue}
        if(/^(char|int|float|double|void)$/.test(v)){if(base)uerror('illegal type combination');base=v;seen=true;take();continue}
        if(v==='struct'||v==='union'){if(base||seen)uerror('illegal type combination');base=structSpec(v);seen=true;continue}
        if(v==='enum'){base=enumSpec();seen=true;continue}
      }
      if(tok.t==='id'&&!seen&&isTypedef(tok.v)){tdef=isTypedef(tok.v);base=tdef.t;seen=true;take();continue}
      break;
    }
    var t;
    if(base&&typeof base==='object')t=base;
    else{
      var b=base||'int';
      if(lng&&b==='float'){b='double'}
      else if(lng){b=b==='double'?'double':'long'}
      else if(shrt)b='short';
      if(sgn){if(b==='char')b='uchar';else if(b==='short')b='ushort';else if(b==='long')b='ulong';else if(b==='int')b='uint';else uerror('illegal type combination')}
      t=T[b==='void'?'void':b];
    }
    return {cls:cls,t:t,seen:seen||!!cls};
  }
  function structSpec(kind){
    take();
    var tag=null,sd;
    if(tok.t==='id'){tag=tok.v;take()}
    if(is('{')){
      take();
      sd=tag&&tags[tags.length-1][tag];
      if(!sd||sd.done||sd.kind!==kind){sd={kind:kind,tag:tag,mem:[],size:0,align:1,done:false};if(tag)tags[tags.length-1][tag]=sd}
      var off=0,al=1,bit=0;
      while(!is('}')&&tok.t!=='eof'){
        try{
          var a=attributes();
          for(;;){
            var d=null,width=null;
            if(!is(':'))d=declarator(a.t);
            if(eat(':')){var we=condExpr();width=we.op==='ICON'?we.v:0;if(we.op!=='ICON')uerror('constant expected')}
            if(d){
              if(isFn(d.t))uerror('function illegal in structure or union');
              if(sd.mem.some(function(m){return m.name===d.name}))uerror('redeclaration of: '+d.name);
              MEMB[d.name]=true;
              var mal=talign(d.t),m={name:d.name,t:d.t};
              if(width!==null&&isIntT(d.t)){ /* a field: in the int it starts in */
                if(width>32)uerror('field too big');
                if(kind==='union'){m.off=0;m.bit=0;m.width=width}
                else{if(bit+width>32||bit===0){off=Math.ceil(off/4)*4;if(bit+width>32)off+=4;bit=0}m.off=off;m.bit=bit;m.width=width;bit+=width;if(bit>=32){off+=4;bit=0}}
                al=Math.max(al,4);
              }else{
                if(bit){off=Math.ceil(off/4)*4+4;bit=0}
                if(kind==='union'){m.off=0;sd.size=Math.max(sd.size,tsize(d.t))}
                else{off=Math.ceil(off/mal)*mal;m.off=off;off+=tsize(d.t)}
                al=Math.max(al,mal);
              }
              sd.mem.push(m);
            }else if(width!==null){if(bit+width>32){off+=4;bit=0}bit+=width}
            if(!eat(','))break;
          }
          want(';');
        }catch(e){if(!(e instanceof SynErr))throw e;if(!recover(false))break}
      }
      if(bit){off=Math.ceil(off/4)*4+4;bit=0}
      want('}');
      if(kind==='struct')sd.size=off;
      sd.align=al;sd.size=Math.ceil(sd.size/al)*al;sd.done=true;ALLSD.push(sd);
      if(blevel===0)unit.top.push({sd:sd}); /* defined: its stab (cc -g) */
    }else{
      if(!tag)syntax();
      sd=lookTag(tag);
      if(!sd||sd.kind!==kind){sd={kind:kind,tag:tag,mem:[],size:0,align:1,done:false};tags[tags.length-1][tag]=sd}
    }
    return {k:kind,sd:sd};
  }
  function enumSpec(){
    take();var tag=null,ed;
    if(tok.t==='id'){tag=tok.v;take()}
    if(is('{')){
      take();ed={tag:tag,mem:[]};if(tag)tags[tags.length-1]['enum '+tag]=ed;var et={k:'enum',ed:ed};
      var v=0;
      while(tok.t==='id'){
        var n=tok.v;take();
        if(eat('=')){var e=condExpr();if(e.op!=='ICON')uerror('constant expected');else v=e.v}
        var s=newSym(n,'moe',et,blevel);s.v=v++;scopes[scopes.length-1][n]=s;ed.mem.push([n,s.v]);
        if(!eat(','))break;
      }
      want('}');
      if(blevel===0)unit.top.push({ed:ed});
    }else{ed=lookTag('enum '+tag)||{tag:tag}}
    return {k:'enum',ed:ed};
  }
  /* declarator: the name and its type, built on t; params: the names of a function's parameters */
  function declarator(t,abstract){
    var ptrs=0;
    while(eat('*'))ptrs++;
    var name=null,inner=null,params=null,line0=tok.line;
    if(is('(')&&(abstract?!(peek2().t==='op'&&peek2().v===')')&&!startsDeclAfterParen():true)){
      take();inner=declarator(T.int,abstract);want(')');
    }else if(tok.t==='id'&&!abstract){name=tok.v;take()}
    else if(!abstract)syntax();
    var suffix=[];
    for(;;){
      if(is('(')){
        take();var ps=[];
        if(tok.t==='id'&&!isTypedef(tok.v)){for(;;){if(tok.t!=='id')syntax();ps.push({name:tok.v,line:tok.line});take();if(!eat(','))break}}
        want(')');suffix.push({f:true,ps:ps});
        if(params===null)params=ps;
        continue;
      }
      if(is('[')){
        take();var n=-1;
        if(!is(']')){var e=condExpr();if(e.op!=='ICON'){uerror('constant expected');n=1}else{n=e.v;if(n<=0)werror('zero or negative subscript')}}
        want(']');suffix.push({n:n});continue;
      }
      break;
    }
    for(var j=0;j<ptrs;j++)t=tptr(t);
    for(var i=suffix.length-1;i>=0;i--){
      if(suffix[i].f){if(isArr(t))uerror('function returns illegal type');if(isFn(t))uerror('function returns illegal type');t=tfn(t)}
      else{if(isFn(t))uerror('array of functions is illegal');t=tarr(t,suffix[i].n)}
    }
    if(inner){ /* (declarator): the inner one's type is built on this one */
      var r=rebase(inner.t,t);
      return {name:inner.name,t:r,params:inner.params||(inner.name?null:params),line:inner.line,fparams:inner.params?inner.params:params};
    }
    return {name:name,t:t,params:params,line:line0};
  }
  function startsDeclAfterParen(){var p=peek2();return p.t==='kw'&&/^(char|short|int|long|unsigned|float|double|void|struct|union|enum)$/.test(p.v)||p.t==='id'&&isTypedef(p.v)}
  function rebase(t,base){ /* the type t was built on int: build it on base */
    if(t===T.int)return base;
    if(t.k==='ptr')return tptr(rebase(t.to,base));
    if(t.k==='arr')return tarr(rebase(t.to,base),t.n);
    if(t.k==='fn')return tfn(rebase(t.to,base));
    return base;
  }
  function typeName(){var a=attributes();var d=declarator(a.t,true);return d.t}
  /* defid: a name declared */
  function defid(d,cls,lev,init){
    var sc=scopes[scopes.length-1],old=sc[d.name];
    if(old&&old.cls!=='moe'){
      var same=tsame(old.t,d.t);
      if(lev===0){
        if(same||isFn(old.t)&&isFn(d.t)&&tsame(old.t.to,d.t.to)){
          if(isArr(old.t)&&old.t.n<0&&isArr(d.t))old.t=d.t;
          if(cls==='static')old.cls='static';
          if(init&&old.init){uerror('redeclaration of '+d.name);return old}
          if(init)old.init=true;
          return old;
        }
      }else if(cls==='extern'&&(old.cls==='extern'||old.cls==='fn')&&same)return old;
      else if(old.cls==='param'&&blevel===1&&!old.declared){old.t=d.t;old.declared=true;return old}
      uerror('redeclaration of '+d.name);return old;
    }
    if(lev>0&&cls==='extern'){ /* an extern in a block is the outside one */
      var g=scopes[0][d.name];
      if(g){sc[d.name]=g;return g}
      var s0=newSym(d.name,'extern',d.t,0);scopes[0][d.name]=s0;sc[d.name]=s0;globals.push(s0);return s0;
    }
    var s=newSym(d.name,cls,d.t,lev);sc[d.name]=s;
    if(init)s.init=true;
    return s;
  }
  /* ---- expressions: buildtree ---- */
  function nd(op,t,l,r){return {op:op,t:t,l:l,r:r,line:line}}
  /* each expression keeps its source form (src) for the code generator (pcc.js), which builds pcc's trees from it */
  function icn(v,t){return {op:'ICON',t:t||T.int,v:v|0,src:{o:'ICON',v:v|0}}}
  function withSrc(n,orig,src){if(n===orig)n=Object.assign({},n);n.src=src;return n}
  var LEXQ=[]; /* the strings and the undeclared functions met, in the order the scanner meets them */
  function fx(f){var a=LEXQ.length,e=f();if(e&&typeof e==='object'&&LEXQ.length>a){e=withSrc(e,e,e.src);e.lexev=LEXQ.slice(a)}return e}
  function isICON(e){return e.op==='ICON'&&!e.sym}
  function pconvert(e){ /* arrays and functions become pointers */
    if(isArr(e.t))return {op:'ADDR',t:tptr(e.t.to),l:e,line:e.line,src:e.src};
    if(isFn(e.t))return {op:'ADDR',t:tptr(e.t),l:e,line:e.line,src:e.src};
    return e;
  }
  function conv(e,t){var r=conv0(e,t);if(r!==e)r.src=e.src;return r}
  function conv0(e,t){ /* an operand made type t */
    if(tsame(e.t,t)&&!(isArr(e.t)))return e;
    if(isICON(e)&&isIntT(t)){var v=e.v;return icn(t.k==='char'?(v<<24>>24):t.k==='uchar'?v&255:t.k==='short'?(v<<16>>16):t.k==='ushort'?v&65535:v,t)}
    if(isICON(e)&&isFlt(t))return {op:'FCON',t:t,v:isUns(e.t)?e.v>>>0:e.v};
    if(e.op==='FCON'&&isFlt(t)){if(t.k==='float'&&Math.abs(e.v)>1.7014117331926443e38)cerror('floating point exception');return {op:'FCON',t:t,v:t.k==='float'?Math.fround(e.v):e.v}}
    return {op:'CONV',t:t,l:e,line:e.line};
  }
  function promote(t){if(/^(char|short|enum)$/.test(t.k))return T.int;if(t.k==='uchar'||t.k==='ushort')return T.int;if(t.k==='float')return T.double;return t}
  function tymatch(l,r){ /* the usual arithmetic conversions, as pcc does them: float goes to double, and unsigned wins */
    var a=promote(l.t),b=r?promote(r.t):a,t;
    if(a.k==='double'||b.k==='double')t=T.double;
    else if(isUns(a)||isUns(b))t=(a.k==='ulong'||b.k==='ulong')?T.ulong:T.uint;
    else if(a.k==='long'||b.k==='long')t=T.long;
    else t=T.int;
    return t;
  }
  function chkpun(o,l,r){
    var t1=l.t,t2=r.t;
    if(t1.k==='enum'||t2.k==='enum'){
      if(/^(<|<=|>|>=)$/.test(o)){uerror('illegal comparison of enums');return}
      if(t1.k==='enum'&&t2.k==='enum'&&t1.ed===t2.ed)return;
      werror('enumeration type clash, operator '+OPST[o]);return;
    }
    var q=(isPtr(t1)||isArr(t1))?r:l;
    if(!isPtr(q.t)&&!isArr(q.t)){if(!(isICON(q)&&q.v===0))werror('illegal combination of pointer and integer, op '+OPST[o])}
    else{
      for(;;){
        if(t1.k===t2.k&&!isPtr(t1)&&!isArr(t1)){if(isStr(t1)&&t1.sd!==t2.sd)werror('illegal structure pointer combination');return}
        if(isArr(t1)||isPtr(t1)){if(!isArr(t2)&&!isPtr(t2))break;if(isArr(t1)&&isArr(t2)&&t1.n!==t2.n){werror('illegal array size combination');return}}
        else break;
        t1=t1.to;t2=t2.to;
      }
      werror('illegal pointer combination');
    }
  }
  function notlval(e){
    if(e.op==='NAME')return isArr(e.t)||isFn(e.t)||e.sym.cls==='moe';
    if(e.op==='U*')return isArr(e.t)||isFn(e.t)||!!e.stcall;
    if(e.op==='FLD')return false;
    return true;
  }
  function bt(o,l,r){var res=bt0(o,l,r);if(res!==l&&res!==r&&!(r&&(res===r.l||res===r.r)))res.src={o:o,l:l&&l.src,r:r&&r.src};return res}
  function bt0(o,l,r){ /* buildtree */
    var opun=/^(U-|~|!)$/.test(o);
    if(opun&&isICON(l)){
      if(o==='U-')return icn(-l.v,l.t);if(o==='~')return icn(~l.v,l.t);if(o==='!')return icn(l.v?0:1);
    }
    if(o==='U-'&&l.op==='FCON')return {op:'FCON',t:l.t,v:-l.v};
    if(o==='?'&&isICON(l))return l.v?r.l:r.r;
    if(r&&isICON(l)&&isICON(r)&&/^(\+|-|\*|\/|%|&|\||\^|<<|>>|<|<=|>|>=|==|!=|&&|\|\|)$/.test(o)){
      var u=isUns(l.t)||isUns(r.t),a=l.v,b=r.v,v,tt=(l.t.k==='long'||r.t.k==='long'||l.t.k==='ulong'||r.t.k==='ulong')?(u?T.ulong:T.long):(u?T.uint:T.int);
      if(u){a=a>>>0;b=b>>>0}
      switch(o){
      case '+':v=a+b;break;case '-':v=a-b;break;case '*':v=u?Math.imul(a,b)>>>0:Math.imul(a,b);break;
      case '/':if(b===0){uerror('division by 0');v=a}else v=u?Math.floor(a/b):(a/b)|0;break;
      case '%':if(b===0){uerror('division by 0');v=a}else v=a%b;break;
      case '&':v=a&b;break;case '|':v=a|b;break;case '^':v=a^b;break;case '<<':v=a<<b;break;case '>>':v=u?a>>>b:a>>b;break;
      case '<':v=a<b?1:0;tt=T.int;break;case '<=':v=a<=b?1:0;tt=T.int;break;case '>':v=a>b?1:0;tt=T.int;break;case '>=':v=a>=b?1:0;tt=T.int;break;
      case '==':v=a===b?1:0;tt=T.int;break;case '!=':v=a!==b?1:0;tt=T.int;break;case '&&':v=a&&b?1:0;tt=T.int;break;case '||':v=a||b?1:0;tt=T.int;break;
      }
      return icn(v,tt);
    }
    if(r&&/^(\+|-|\*|\/)$/.test(o)&&(l.op==='FCON'||isICON(l))&&(r.op==='FCON'||isICON(r))&&(l.op==='FCON'||r.op==='FCON')){
      var x=l.v,y=r.v,z;
      if(o==='/'&&y===0){uerror('division by 0.');z=x}else z=o==='+'?x+y:o==='-'?x-y:o==='*'?x*y:x/y;
      if(!isFinite(z)||Math.abs(z)>1.7014118346046923e38){uerror('floating point exception in constant expression');z=1}
      return {op:'FCON',t:T.double,v:z};
    }
    if((o==='&&'||o==='||')&&(isICON(l)||isICON(r))){if(o_h())werror('constant in conditional context')}
    var A=opact(o,l,r),p={op:o,t:T.int,l:l,r:r,line:tok.line};
    if(A.err){uerror(A.err);if(o==='RETURN'||o==='='||o==='CAST')p.t=l.t;else if(r)p.t=T.int;p.bad=true;return p}
    var act=A.a;
    if(act&LVAL)if(notlval(l))uerror('illegal lhs of assignment operator');
    if(act&NCVTR)p.l=pconvert(l);
    else if(!(act&NCVT)){if(r)p.r=pconvert(r);p.l=pconvert(l)}
    l=p.l;r=p.r;
    if((act&PUN)&&o!=='CAST')chkpun(o,l,r);
    if(act&(TYPL|TYPR)){var q=(act&TYPL)?l:r;p.t=q.t}
    if(act&CVTL){p.l=ptrScale(l,r.t);p.t=r.t}
    if(act&CVTR){p.r=ptrScale(r,l.t);if(!(act&TYPL))p.t=l.t}
    if(act&TYMATCH){
      var tm=tymatch(l,r);
      if(/=$/.test(o)&&o!=='=='&&o!=='!='&&o!=='<='&&o!=='>='||o==='RETURN'||o==='CAST'||o==='INCR'||o==='DECR'){
        p.t=l.t;if(o==='='||o==='RETURN'||o==='CAST')p.r=conv(r,l.t);else{p.ct=tm;}
      }else if(/^(<|<=|>|>=|==|!=)$/.test(o)){p.l=conv(l,tm);p.r=conv(r,tm);p.t=T.int;p.ct=tm}
      else if(o==='<<'||o==='>>'){p.t=promote(l.t);p.l=conv(l,p.t);p.r=conv(r,T.int)}
      else{p.l=conv(l,tm);if(r)p.r=conv(r,tm);p.t=tm}
    }
    if(act&PTMATCH){
      if(/^(<|<=|>|>=|==|!=)$/.test(o))p.t=T.int;
      else if(o==='-'&&isPtr(l.t)&&isPtr(r.t)){p.t=T.int;p.psub=tsize(l.t.to)||1}
      else if(o==='='||o==='RETURN'||o==='CAST'){p.t=l.t;p.r=conv(r,l.t)}
      else if(o===':'){p.t=isPtr(l.t)?l.t:r.t}
    }
    if(act&OTHER){
      if(o==='<<'||o==='>>'){if(!(act&TYMATCH)){p.t=promote(l.t)}}
      if(o==='<<='||o==='>>='){p.t=l.t;p.ct=promote(l.t)}
      if(isStr(l.t)&&(o==='='||o==='RETURN'||o==='CAST')){if(l.t.sd!==r.t.sd)uerror('assignment of different structures');p.t=l.t;p.stasg=true}
      if(o===':'&&isStr(l.t)){if(l.t.sd!==r.t.sd)uerror('type clash in conditional');p.t=l.t}
    }
    if(!(act&(TYMATCH|PTMATCH|TYPL|TYPR))&&/^(&&|\|\||!)$/.test(o))p.t=T.int;
    if(o==='-'&&(act&PTMATCH)&&isPtr(l.t)&&isPtr(r.t)){p.t=T.int;p.psub=tsize(l.t.to)||1}
    if(o==='?'){p.t=r.t}
    return p;
  }
  function o_h(){return !!o.h}
  function ptrScale(e,pt){if(isPtr(pt)&&pt.to.k==='undef')uerror('unknown size');var n=isPtr(pt)?tsize(pt.to):1;if(n===0)n=1;if(n===1)return conv(e,T.int);if(isICON(e))return icn(Math.imul(e.v,n));return {op:'*',t:T.int,l:conv(e,T.int),r:icn(n),line:e.line}}
  function deref(e){ /* U* */
    if(e.op==='ADDR')return withSrc(e.l,e.l,{o:'U*',l:e.src});
    var p={op:'U*',t:T.int,l:e,line:tok.line,src:{o:'U*',l:e.src}};
    if(!isPtr(e.t)){uerror('illegal indirection');p.t=T.int;return p}
    p.t=e.t.to;return p;
  }
  function addrOf(e){ /* U& */
    if(e.op==='U*')return withSrc(e.l,e.l,{o:'U&',l:e.src});
    if(e.op==='NAME'){
      if(e.sym.cls==='register'){uerror('unacceptable operand of &');return e}
      if(e.sym.cls==='moe'){uerror('unacceptable operand of &');return e}
      e.sym.addr=true;
      return {op:'ADDR',t:tptr(e.t),l:e,line:e.line,src:{o:'U&',l:e.src}};
    }
    if(e.op===','){return {op:',',t:tptr(e.r.t),l:e.l,r:addrOf(e.r),line:e.line,src:{o:'U&',l:e.src}}}
    uerror('unacceptable operand of &');return e;
  }
  function member(base,name,dot){ /* STREF: p->x, a.x as (&a)->x */
    var p=base;
    if(dot){if(notlval(base))uerror('structure reference must be addressable');p=addrOf(base)}
    else p=pconvert(p);
    if(!MEMB[name]){uerror(name+' undefined');uerror('member of structure or union required');return {op:'U*',t:tptr(T.undef),l:icn(0),bad:true,line:line}}
    var sd=isPtr(p.t)&&isStr(p.t.to)?p.t.to.sd:null,m=null;
    if(!sd){werror('struct/union or struct/union pointer required');m=anyMember(name)}
    else{m=sd.mem.filter(function(x){return x.name===name})[0];if(!m){if(!sd.done&&!sd.mem.length)cerror('undefined structure or union');werror('illegal member use: '+name);m=anyMember(name)}}
    var addr={op:'+',t:tptr(m.t),l:{op:'CONV',t:tptr(T.char),l:p,line:line},r:icn(m.off),line:line},SRC={o:'STREF',l:base.src,dot:dot,m:m};
    if(m.width!=null)return {op:'FLD',t:m.t,l:addr,bit:m.bit,width:m.width,line:line,src:SRC};
    return {op:'U*',t:m.t,l:addr,line:line,src:SRC};
  }
  function anyMember(name){for(var i=0;i<ALLSD.length;i++){var m=ALLSD[i].mem.filter(function(x){return x.name===name})[0];if(m)return m}return {name:name,t:T.int,off:0}}
  function nameRef(n,ln){
    var s=lookup(n);
    if(!s){
      if(blevel===0&&o.init){werror('undeclared initializer name '+n)}
      uerror(n+' undefined',ln);
      s=newSym(n,'auto',T.int,blevel);s.undef=true;scopes[scopes.length-1][n]=s;
      if(curFn)curFn.locals.push(s);
      return {op:'NAME',t:T.int,sym:s,line:ln,src:{o:'NAME',sym:s}};
    }
    if(s.cls==='moe'){var mi=icn(s.v,s.t);mi.src={o:'ICON',v:s.v,enumT:s.t};return mi}
    if(s.cls==='typedef'){syntax()}
    return {op:'NAME',t:s.t,sym:s,line:ln,src:{o:'NAME',sym:s}};
  }
  /* the expression grammar */
  function expr(){var e=assign();while(is(',')){take();var r=assign();e=bt(',',e,r)}return e}
  var ASGOP={'*':'*=','/':'/=','%':'%=','+':'+=','-':'-=','<<':'<<=','>>':'>>=','&':'&=','|':'|=','^':'^='};
  function assign(){
    var l=condExpr();
    if(is('=')){take();var r=assign();useSet(l,r,'=');return bt('=',l,r)}
    if(tok.t==='op'&&ASGOP[tok.v]&&peek2().t==='op'&&peek2().v==='='){var op=ASGOP[tok.v];take();take();var r2=assign();useSet(l,r2,op);return bt(op,l,r2)}
    if(tok.t==='op'&&tok.old){var op2=tok.v;take();var r3=assign();werror('old-fashioned assignment operator');useSet(l,r3,op2);return bt(op2,l,r3)}
    return l;
  }
  function condExpr(){
    var c=binary(0);
    if(is('?')){take();var a=assign();while(is(',')){take();a=bt(',',a,assign())}want(':');var b=condExpr();return bt('?',c,bt(':',a,b))}
    return c;
  }
  var LEV=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','<=','>','>='],['<<','>>'],['+','-'],['*','/','%']];
  function binary(lv){
    if(lv>=LEV.length)return unary();
    var l=binary(lv+1);
    for(;;){
      if(!(tok.t==='op'&&LEV[lv].indexOf(tok.v)>=0))break;
      if(ASGOP[tok.v]&&peek2().t==='op'&&peek2().v==='=')break;
      var op=tok.v;take();var r=binary(lv+1);
      if(o.h&&/^(&|\||\^)$/.test(op)&&tok.t==='op'&&/^(==|!=|<|<=|>|>=)$/.test(tok.v))werror('precedence confusion possible: parenthesize!');
      l=bt(op,l,r);
    }
    return l;
  }
  function unary(){
    var t=tok;
    if(t.t==='op'){
      switch(t.v){
      case '*':take();return deref(pconvert(unary()));
      case '&':take();var a=unary();if(isFn(a.t)||isArr(a.t)){werror('& before array or function: ignored');return a}markAddr(a);return addrOf(a);
      case '-':take();var ng=pconvert(unary());if(isIntT(ng.t)&&!isICON(ng))ng=conv(ng,promote(ng.t));return bt('U-',ng);
      case '!':take();return bt('!',pconvert(unary()));
      case '~':take();var cm=unary();if(isIntT(cm.t)&&!isICON(cm))cm=conv(cm,promote(cm.t));return bt('~',cm);
      case '++':case '--':take();var e=unary();useSet(e,null,'++');return bt(t.v==='++'?'+=':'-=',e,icn(1));
      case '(':
        if(startsDeclAfterParen()){take();var ty=typeName();want(')');var x=unary();return cast(ty,x)}
      }
    }
    if(t.t==='kw'&&t.v==='sizeof'){
      take();
      if(is('(')&&startsDeclAfterParen()){take();var st=typeName();want(')');return szof(st)}
      var se=unary();return szof(se.t,true);
    }
    return postfix();
  }
  function szof(t,ex){var n=tsize(t);if(isStr(t)&&!t.sd.done)uerror('undefined structure');else if(n===0&&!isStr(t))werror('sizeof returns 0');return icn(n,T.uint)}
  function cast(ty,x){var r=cast0(ty,x);return withSrc(r,x,{o:'CAST',ty:ty,l:x.src})}
  function cast0(ty,x){
    x=pconvert(x);
    if(ty.k==='void')return {op:'CONV',t:T.void,l:x,line:line};
    var A=opact('CAST',{op:'TY',t:ty},x);
    if(A.err){uerror(A.err);return {op:'CONV',t:ty,l:x}}
    if(isICON(x)&&isIntT(ty))return conv(x,ty);
    if(isICON(x)&&isPtr(ty))return icn(x.v,ty);
    if(x.op==='FCON'&&isFlt(ty))return conv(x,ty);
    if(isStr(ty))return x;
    return {op:'CONV',t:ty,l:x,line:line,cast:true};
  }
  function postfix(){
    var e=primary();
    for(;;){
      if(is('[')){take();var i=expr();want(']');e=deref(bt('+',pconvert(e),pconvert(i)));continue}
      if(is('(')){take();var args=[];if(!is(')')){for(;;){args.push(pconvert(assign()));if(!eat(','))break}}want(')');e=call(e,args);continue}
      if(is('.')||is('->')){var dot=tok.v==='.';take();if(tok.t!=='id')syntax();var nm=tok.v;take();e=member(e,nm,dot);continue}
      if(is('++')||is('--')){var op=tok.v==='++'?'INCR':'DECR';take();useSet(e,null,'++');e=bt(op,e,icn(1));continue}
      break;
    }
    return e;
  }
  function call(f,args){
    var fp=pconvert(f),p={op:'CALL',t:T.int,l:fp,args:args.map(argConv),line:line,src:{o:'CALL',l:f.src,args:args.map(function(a){return a.src})}};
    if(!isPtr(fp.t))uerror('illegal function');
    var ft=isPtr(fp.t)?fp.t.to:T.int;
    if(!isFn(ft)){uerror('illegal function');ft=tfn(T.int)}
    p.t=ft.to;
    if(isStr(p.t)){p.stcall=true}
    if(o.lint&&f.op==='NAME')lintCall(f.sym,args,p);
    return p;
  }
  function argConv(a){if(a.t.k==='float')return conv(a,T.double);if(/^(char|short|uchar|ushort)$/.test(a.t.k))return conv(a,T.int);return a}
  function primary(){
    var t=tok;
    if(t.t==='id'){
      take();
      if(is('(')){ /* an undeclared name called: an extern int function */
        var s=lookup(t.v);
        if(!s){s=newSym(t.v,'extern',tfn(T.int),0);s.implicit=true;scopes[0][t.v]=s;globals.push(s);LEXQ.push({k:'fn',s:s})}
        else if(s.cls==='typedef')syntax();
        if(s.cls==='moe'){var mj=icn(s.v);mj.src={o:'ICON',v:s.v,enumT:s.t};return mj}
        useRef(s);
        return {op:'NAME',t:s.t,sym:s,line:t.line,src:{o:'NAME',sym:s}};
      }
      var e=nameRef(t.v,t.line);
      if(e.sym)useRef(e.sym);
      return e;
    }
    if(t.t==='num'){take();return icn(t.v,t.lng?T.long:T.int)}
    if(t.t==='fnum'){take();return {op:'FCON',t:T.double,v:t.v,src:{o:'FCON',v:t.v,txt:t.txt}}}
    if(t.t==='str'){var b=takeStr();var k=strs.length;b.push(0);strs.push(b);LEXQ.push({k:'str',i:k});return {op:'STRING',t:tarr(T.char,b.length),str:k,line:t.line,src:{o:'STRING',str:k}}}
    if(t.t==='op'&&t.v==='('){take();var x=expr();want(')');return x}
    syntax();
  }
  /* lint's notes on names */
  function useRef(s){if(s&&s.lev===0&&!s.useLine)s.useLine=tok.line}
  function markAddr(e){}
  function useSet(l,r,op){}
  /* lint.c lprt: each full expression walked for what it sets and what it uses: a local used before anything set it */
  function lw(e,ctx){
    if(!o.lint||!e)return;
    switch(e.op){
    case 'NAME':
      var s=e.sym;if(!s)return;
      if(ctx==='addr'){s.addr=true;s.set=true;s.used=true;return}
      if(ctx==='set'){s.set=true;return}
      if(ctx==='setuse'){if(isLocal(s)&&!s.set&&!isArr(s.t)){lintWarn(s.name+' may be used before set',s);}s.set=true;s.used=true;return}
      if(isLocal(s)&&!s.set&&!isArr(s.t)&&!isStr(s.t)){lintWarn(s.name+' may be used before set',s);s.set=true}
      s.used=true;return;
    case 'ICON':case 'FCON':case 'STRING':return;
    case 'ADDR':lw(e.l,'addr');return;
    case 'U*':case 'FLD':lw(e.l,'use');return;
    case '=':lw(e.r,'use');if(e.l.op==='NAME')lw(e.l,'set');else lw(e.l,'lv');return;
    case 'CALL':lw(e.l,'use');for(var i=e.args.length-1;i>=0;i--)lw(e.args[i],'use');
      if(e.lint){e.lint.used=ctx!=='eff';unit.uses.push(e.lint)}
      return;
    case 'CONV':lw(e.l,e.t.k==='void'?'eff':ctx==='eff'?'use':ctx);return;
    case ',':lw(e.l,'eff');lw(e.r,ctx);return;
    case '?':lw(e.l,'use');lw(e.r.l,ctx==='eff'?'eff':'use');lw(e.r.r,ctx==='eff'?'eff':'use');return;
    }
    if(/^(\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<=|>>=|INCR|DECR)$/.test(e.op)){lw(e.r,'use');if(e.l.op==='NAME')lw(e.l,'setuse');else lw(e.l,'lv');return}
    if(e.l)lw(e.l,'use');if(e.r)lw(e.r,'use');
  }
  function isLocal(s){return (s.cls==='auto'||s.cls==='register')&&s.lev>=1&&!s.undef}
  function lintCall(sym,args,p){p.lint={name:sym.name,line:line,rt:isFn(sym.t)?tname(sym.t.to):'i',nargs:args.length,types:args.map(function(a){var c=argConv(a);return {t:tname(c.t),c:isICON(c)}})}}
  /* ---- statements ---- */
  function stmt(){ /* t0, t1: its first and last tokens' places (cc -g) */
    var n0=tok.n,r=stmt1();
    if(r){if(r.t0==null)r.t0=n0;r.t1=tok.n-1}
    return r;
  }
  function stmt1(){
    var t=tok,s;
    if(notreached){notreached=false;reached=false;var nr=true}
    if(t.t==='id'&&peek2().t==='op'&&peek2().v===':'){
      take();take();var ncol=tok.n-1,L=labels[t.v];
      if(L&&L.def)uerror('redeclaration of '+t.v);
      else if(L)L.def=true;else labels[t.v]={def:true,line:t.line};
      reached=true;
      return {s:'label',lab:t.v,col:ncol,st:stmt()};
    }
    if(t.t==='kw'){
      switch(t.v){
      case 'case':
        take();var ce=condExpr();want(':');var ccol=tok.n-1;
        if(!sw)uerror('case not in switch');
        else if(ce.op!=='ICON')uerror('non-constant case expression');
        else{if(sw.cases.indexOf(ce.v)>=0)uerror('duplicate case in switch, '+ce.v);sw.cases.push(ce.v)}
        reached=true;
        return {s:'case',v:ce.v|0,col:ccol,st:stmt()};
      case 'default':
        take();want(':');var dcol=tok.n-1;
        if(!sw||sw.def)uerror('duplicate default in switch');else sw.def=true;
        reached=true;
        return {s:'default',col:dcol,st:stmt()};
      }
    }
    var unr=!reached;
    if(is('{'))return compound(false);
    if(is(';')){take();return {s:'nop'}}
    if(t.t==='kw'){
      switch(t.v){
      case 'if':
        take();want('(');var c=fx(expr);want(')');var irp=tok.n-1;chkCond(c);if(unr)unreach();lw(c,'use');
        var a=stmt(),ra=reached;reached=true;
        if(is('else')||(tok.t==='kw'&&tok.v==='else')){var iel=tok.n;take();var b=stmt();reached=reached||ra;return {s:'if',c:c,a:a,b:b,rp:irp,el:iel}}
        reached=true;
        return {s:'if',c:c,a:a,b:null,rp:irp,el:tok.n}; /* el: the token after it, which pcc's parser reads to see there is no else */
      case 'while':
        take();want('(');var wc=fx(expr);want(')');var wrp=tok.n-1;chkCond(wc);if(unr)unreach();lw(wc,'use');
        var lp=loop(function(){return stmt()});
        reached=lp.brk||!(isICON(wc)&&wc.v);
        return {s:'while',c:wc,body:lp.st,rp:wrp};
      case 'do':
        var dn=tok.n;take();var dl=loop(function(){return stmt()});
        if(!(tok.t==='kw'&&tok.v==='while'))syntax();take();want('(');var dc=fx(expr);want(')');want(';');chkCond(dc);lw(dc,'use');
        reached=true;
        return {s:'do',c:dc,body:dl.st,dn:dn};
      case 'for':
        take();want('(');var fi=is(';')?null:fx(expr);if(unr)unreach();lw(fi,'eff');want(';');var fc=is(';')?null:fx(expr);want(';');var fsm=tok.n-1;var fn=is(')')?null:fx(expr);want(')');var frp=tok.n-1;
        if(fc)chkCond(fc);lw(fc,'use');lw(fn,'eff');
        var fl=loop(function(){return stmt()});
        reached=fl.brk||!!(fc&&!(isICON(fc)&&fc.v));
        return {s:'for',i:fi,c:fc,n:fn,body:fl.st,sm:fsm,rp:frp};
      case 'switch':
        take();want('(');var se=fx(expr);want(')');var srp=tok.n-1;if(unr)unreach();lw(se,'use');
        if(!isIntT(se.t)){werror('switch expression not type int');se=conv(pconvert(se),T.int)}
        else se=conv(se,T.int);
        var osw=sw,ob=brk;sw={cases:[],def:false,brk:false};brk++;
        reached=false;
        var body=stmt();
        var r={s:'switch',e:se,body:body,rp:srp};
        reached=reached||sw.brk||!sw.def;
        sw=osw;brk=ob;
        return r;
      case 'break':
        take();want(';');
        if(!brk)uerror('illegal break');
        if(sw&&brk)sw.brk=true;
        loopBrk();
        reached=false;
        return {s:'break'};
      case 'continue':
        take();want(';');
        if(!cont)uerror('illegal continue');
        if(unr)unreach();
        reached=false;
        return {s:'cont'};
      case 'return':
        take();
        if(is(';')){take();if(unr)unreach();retstat|=1;reached=false;return {s:'ret',e:null}}
        var re=fx(expr);want(';');if(unr)unreach();lw(re,'use');
        var ft=curFn.t.to;
        if(ft.k==='void')uerror('void function '+curFn.name+' cannot return value');
        var rn=bt('RETURN',{op:'NAME',t:ft,sym:curFn.sym},pconvert(re));
        retstat|=2;reached=false;
        return {s:'ret',e:rn.op==='RETURN'&&!rn.bad?(rn.r||re):conv(pconvert(re),ft),rt:ft,rsrc:re.src,rlex:re};
      case 'goto':
        take();if(tok.t!=='id')syntax();var gl=tok.v;take();want(';');if(unr)unreach();
        if(!labels[gl])labels[gl]={def:false,line:line,used:true};else labels[gl].used=true;
        reached=false;
        return {s:'goto',lab:gl};
      }
    }
    var e=fx(expr);want(';');
    if(unr)unreach();
    if(o.lint){lintEffect(e);lw(e,'eff')}
    return {s:'expr',e:e};
  }
  function unreach(){werror('statement not reached');reached=true}
  var loopStack=[];
  function loop(f){var ob=brk,oc=cont;brk++;cont++;loopStack.push({brk:false,sw:sw});var osw=sw;sw=null;var st=f();sw=osw;var L=loopStack.pop();brk=ob;cont=oc;return {st:st,brk:L.brk}}
  function loopBrk(){if(sw)return;if(loopStack.length)loopStack[loopStack.length-1].brk=true}
  function chkCond(c){if(isICON(c)&&o.h)werror('constant in conditional context')}
  function lintEffect(e){if(o.h&&!/^(=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<=|>>=|INCR|DECR|CALL|CONV)$/.test(e.op))werror('null effect')}
  function compound(fnBody){
    var lb=tok.n;want('{');
    blevel++;scopes.push(Object.create(null));tags.push(Object.create(null));
    var list=[];list.decls=[]; /* decls: what the declarations allocate, in order, with the automatics' initializations */
    /* declarations first */
    while(startsDecl()){
      try{declaration(list)}catch(e){if(!(e instanceof SynErr))throw e;if(!recover(false))break}
      list.decls.ends=(list.decls.ends||[]).concat([[list.decls.length,tok.n-1]]); /* after each declaration: how many of decls, and its ; */
    }
    var dEnd=tok.n-1;
    while(!is('}')){
      if(tok.t==='eof'){syntax()}
      try{list.push(stmt())}
      catch(e){if(!(e instanceof SynErr))throw e;if(!recover(true)){break}}
    }
    var endLn=tok.line;if(is('}'))take();
    scopeEnd(endLn);
    blevel--;scopes.pop();tags.pop();
    return {s:'block',list:list,endLn:endLn,decls:list.decls,lb:lb,dEnd:dEnd,rb:tok.n-1};
  }
  function scopeEnd(endLn){ /* lint: the locals of this block */
    var sc=scopes[scopes.length-1];
    if(!o.lint||!curFn)return;
    Object.keys(sc).forEach(function(k){
      var s=sc[k];if(s.lev!==blevel||s.cls==='typedef'||s.cls==='moe'||s.cls==='extern'||s.undef)return;
      if(isFn(s.t))return;
      if(s.cls==='param')return;
      if(!s.used&&!s.set&&!s.addr)lintWarn(s.name+' unused in function '+curFn.name,s,endLn);
      else if(s.set&&!s.used&&!s.addr&&s.cls!=='static')lintWarn(s.name+' set but not used in function '+curFn.name,s,endLn);
    });
  }
  function lintWarn(m,s,ln){if(ln==null)ln=line;unit.lint.push({line:ln,file:file,m:m});msgs.push(file+'('+ln+'): warning: '+m)}
  function declaration(list){
    var a=attributes();
    if(is(';')){take();return}
    for(;;){
      var d=declarator(a.t);
      var cls=a.cls||(isFn(d.t)?'extern':'auto');
      if(cls==='typedef'){var ts=defid(d,'typedef',blevel);ts.cls='typedef';ts.t=d.t}
      else if(isFn(d.t)&&blevel>0){
        var fs=lookup(d.name);
        if(!fs||fs.lev>0&&fs.cls!=='extern'){fs=defid(d,'extern',blevel);if(list.decls)list.decls.push({sym:fs,ext:true,isNew:true})}
        else if(fs.implicit){fs.t=d.t;fs.implicit=false;scopes[scopes.length-1][d.name]=fs}
        else if(!tsame(fs.t,d.t)&&!(isFn(fs.t)&&tsame(fs.t.to,d.t.to)))uerror('redeclaration of '+d.name);
        else scopes[scopes.length-1][d.name]=fs;
      }else{
        if(cls==='auto'&&blevel===0)uerror('illegal class');
        if(cls==='register'&&!(isIntT(d.t)||isPtr(d.t))){cls='auto'}
        var known=cls==='extern'&&!!lookup(d.name);
        var s=defid(d,cls,blevel);
        if(list.decls&&s.cls!=='typedef')list.decls.push({sym:s,ext:cls==='extern',isNew:!known});
        if(s.lev===blevel&&s.cls!=='extern'){
          if(cls==='static'){s.cls='static';s.fn=curFn;s.label='L'+(++SEQ);statics.push(s);if(!s.inDecl){s.inDecl=true;globals.push(s)}}
          else if(!s.local){s.local=true;curFn.locals.push(s)}
        }
        if(is('=')||startsInit()){
          var old=!is('=');if(!old)take();else werror('old-fashioned initialization: use =');
          if(cls==='static'||cls==='extern'){s.init=initializer(s.t,true,s);if(cls==='extern')s.cls='extdef'}
          else autoInit(s,list,old);
        }
      }
      if(!eat(','))break;
    }
    want(';');
  }
  function startsInit(){return !is(',')&&!is(';')&&!is('{')&&tok.t!=='eof'&&!(tok.t==='kw')}
  function autoInit(s,list,old){
    if(isArr(s.t)||isStr(s.t)){ /* pftn.c: auto aggregates are not initialized, and what is given is assigned, as what it is */
      uerror('no automatic aggregate initialization');
      var lhs={op:'NAME',t:s.t,sym:s,line:line};
      if(is('{')){
        take();var n=0;
        while(!is('}')&&tok.t!=='eof'){assign();if(n>0)werror('illegal combination of pointer and integer, op =');uerror('illegal lhs of assignment operator');n++;if(!eat(','))break}
        want('}');
        if(n>0)werror('illegal combination of pointer and integer, op =');
      }else{var e=assign();uerror('illegal lhs of assignment operator');void e}
      void lhs;return;
    }
    var r=fx(function(){return is('{')?(take(),(function(){var x=assign();eat(',');want('}');return x})()):assign()});
    useSet({op:'NAME',sym:s},r,'=');
    var a=bt('=',{op:'NAME',t:s.t,sym:s,line:line,src:{o:'NAME',sym:s}},pconvert(r));
    lw(a,'eff');
    if(r.lexev){a=withSrc(a,a,a.src);a.lexev=r.lexev}
    var ist={s:'expr',e:a,isInit:true};
    list.push(ist);if(list.decls)list.decls.push({init:ist});
  }
  /* an initializer of static data: what goes in it */
  function initializer(t,top,sym){
    var items=[];
    function one(t){
      if(is('{')){take();var r=agg(t,true);eat(',');want('}');return r}
      return agg(t,false);
    }
    function agg(t,braced){
      if(isArr(t)){
        if(t.to.k==='char'&&tok.t==='str'){var b=takeStr();if(t.n<0){t.n=b.length+1;t.late=true}else if(b.length>t.n)werror('non-null byte ignored in string initializer');return {str:b,n:t.n}}
        var el=[],n=0;
        for(;;){
          if(is('}')||tok.t==='eof')break;
          if(t.n>=0&&n>=t.n){if(braced)uerror('too many initializers');break}
          el.push(one(t.to));n++;
          if(!is(','))break;
          if(peek2().t==='op'&&peek2().v==='}'){take();break}
          if(!braced&&t.n>=0&&n>=t.n)break;
          take();
        }
        if(t.n<0){t.n=n;t.late=true} /* late: its size from the initializer (cc -g gives its stab only then) */
        return {arr:el,t:t};
      }
      if(isStr(t)){
        var mv=[],sd=t.sd;
        if(!sd.done)uerror("can't initialize undefined structure");
        for(var i=0;i<sd.mem.length;i++){
          if(is('}')||tok.t==='eof')break;
          mv.push({m:sd.mem[i],v:one(sd.mem[i].t)});
          if(!is(','))break;
          if(i===sd.mem.length-1)break;
          if(peek2().t==='op'&&peek2().v==='}'){take();break}
          take();
        }
        return {st:mv,t:t};
      }
      var e=assign();
      if(isArr(e.t)||isFn(e.t))e=pconvert(e);
      return scalarInit(t,e);
    }
    function scalarInit(t,e){
      if(isFlt(t)){if(e.op==='ICON'&&!e.sym)return {f:e.v,t:t,src:e.src};if(e.op==='FCON'){if(t.k==='float'&&Math.abs(e.v)>1.7014117331926443e38)cerror('floating point exception');return {f:e.v,t:t,src:e.src}}uerror('illegal initialization');return {i:0,t:t}}
      if(isPtr(t)&&(isPtr(e.t))&&!isICON(e)){var ad=addrConst(e);if(ad)return ad;uerror('illegal initialization');return {i:0,t:t}}
      if(e.op==='ICON'){if(isPtr(t)&&e.v!==0&&!e.sym)werror('illegal combination of pointer and integer, op =');return {i:e.v,t:t,sym:e.sym}}
      if(e.op==='FCON'&&isIntT(t))return {i:e.v|0,t:t};
      var ad2=addrConst(e);if(ad2&&!isFlt(t))return ad2;
      uerror('illegal initialization');return {i:0,t:t};
    }
    function addrConst(e){
      if(e.op==='ADDR'&&e.l.op==='NAME'&&(e.l.sym.lev===0||e.l.sym.cls==='static'))return {a:e.l.sym,off:0,t:e.t};
      if(e.op==='ADDR'&&e.l.op==='STRING')return {s:e.l.str,off:0,t:e.t};
      if(e.op==='STRING')return {s:e.str,off:0,t:e.t};
      if(e.op==='CONV')return addrConst(e.l);
      if(e.op==='+'&&isICON(e.r)){var x=addrConst(e.l);if(x){x.off+=e.r.v;return x}}
      if(e.op==='-'&&isICON(e.r)){var y=addrConst(e.l);if(y){y.off-=e.r.v;return y}}
      return null;
    }
    o.init=true;var r=one(t);o.init=false;void top;void sym;
    return r;
  }
  /* ---- the outside: data and functions ---- */
  function extDef(){
    var a=attributes(),first=true;
    if(is(';')){take();return}
    for(;;){
      var d=declarator(a.t);
      if(first&&isFn(d.t)&&d.params!==null&&!is(',')&&!is(';')&&!is('=')){funcDef(a,d);return}
      first=false;
      var cls=a.cls||'';
      if(cls==='auto'||cls==='register')uerror('illegal class');
      if(cls==='typedef'){var ts=defid(d,'typedef',0);ts.cls='typedef';ts.t=d.t;unit.top.push({td:{name:d.name,t:d.t}})}
      else{
        var init=!isFn(d.t)&&(is('=')||startsInit());
        var s=defid(d,'x',0,false),had=s.cls,first=!s.inDecl&&!s.implicit;
        if(!s.inDecl){s.inDecl=true;globals.push(s)}
        unit.top.push({s:s,first:first,init:init,cls:cls});
        if(cls==='static')s.cls='static';
        else if(isFn(d.t))s.cls=had==='static'?'static':had==='fn'?'fn':'fn';
        else if(init)s.cls=had==='static'?'static':'extdef';
        else if(cls==='extern')s.cls=had==='x'?'extern':had;
        else s.cls=had==='extdef'||had==='static'?had:'common';
        if(had==='x'||!s.line){s.line=d.line;s.file=file}
        if(s.cls==='static'&&!s.label)s.label='L'+(++SEQ);
        if(init){
          if(s.hasInit)uerror('redeclaration of '+d.name);
          var old=!is('=');if(!old)take();else werror('old-fashioned initialization: use =');
          s.init=initializer(s.t,true,s);s.hasInit=true;s.line=d.line;
        }
      }
      if(!eat(','))break;
    }
    want(';');
  }
  function funcDef(a,d){
    var cls=a.cls==='static'?'static':'fn';
    var s=scopes[0][d.name];
    if(s&&s.defined){uerror('redeclaration of '+d.name);s={name:d.name,t:d.t}}
    else if(s){if(!tsame(s.t.to||T.int,d.t.to)&&!s.implicit)uerror('redeclaration of '+d.name);s.t=d.t;s.implicit=false}
    else{s=newSym(d.name,cls,d.t,0);scopes[0][d.name]=s;globals.push(s);s.inDecl=true;s.fnNew=true}
    if(cls==='static')s.cls='static';else if(s.cls!=='static')s.cls='fn';
    s.defined=true;s.line=d.line;s.file=file;
    var F={name:d.name,sym:s,t:d.t,params:[],locals:[],line:d.line,file:file,va:vaflag,argsused:argsused};
    vaflag=-1;argsused=false;
    F.isNew=!!s.fnNew;F.regDecl=[];unit.top.push({F:F});
    curFn=F;funcs.push(F);labels=Object.create(null);retstat=0;reached=true;
    blevel=1;scopes.push(Object.create(null));tags.push(Object.create(null));
    (d.fparams||d.params||[]).forEach(function(p){
      var ps=newSym(p.name,'param',T.int,1);ps.line=p.line;
      if(scopes[1][p.name])uerror('redeclaration of formal parameter, '+p.name);
      scopes[1][p.name]=ps;F.params.push(ps);
    });
    while(startsDecl()){ /* the parameters' declarations */
      try{
        var pa=attributes();
        if(!is(';'))for(;;){
          var pd=declarator(pa.t),ps2=scopes[1][pd.name];
          if(!ps2||ps2.cls!=='param'){uerror('declared argument '+pd.name+' is missing');ps2=newSym(pd.name,'auto',pd.t,1);scopes[1][pd.name]=ps2}
          else if(ps2.declared)uerror('redeclaration of formal parameter, '+pd.name);
          else{ps2.t=pd.t;ps2.declared=true;if(pa.cls==='register'){ps2.reg=true;F.regDecl.push(ps2)}}
          if(!eat(','))break;
        }
        want(';');
      }catch(e){if(!(e instanceof SynErr))throw e;if(!recover(false))break}
    }
    F.params.forEach(function(p){ /* pcc: char and short are passed as int, float as double; arrays and functions as pointers */
      if(isArr(p.t))p.t=tptr(p.t.to);else if(isFn(p.t))p.t=tptr(p.t);
      p.at=p.t.k==='float'?T.double:/^(char|short|uchar|ushort)$/.test(p.t.k)?T.int:p.t;
    });
    blevel=1;
    F.body=compoundFn();
    if(reached)retstat|=1;
    F.retstat=retstat;F.endLine=F.body.endLn||line;
    if(o.lint)lintFn(F);
    Object.keys(labels).forEach(function(k){if(!labels[k].def){uerror(k+' undefined',labels[k].line)}});
    scopes.pop();tags.pop();blevel=0;curFn=null;labels=null;
  }
  function compoundFn(){
    /* the body: its block is at level 2, as pcc's begin makes it */
    return compound(true);
  }
  function lintFn(F){
    if((F.retstat&3)===3)lintWarn('function '+F.name+' has return(e); and return;',null,F.endLine);
    F.params.forEach(function(p){if(!p.used&&!p.set&&!p.addr&&!F.argsused&&!o.noargs)lintWarn('argument '+p.name+' unused in function '+F.name,p,F.endLine)});
  }
  /* ---- the program ---- */
  next();
  try{
    while(tok.t!=='eof'){
      try{
        if(is(';')){take();continue}
        extDef();
      }catch(e){
        if(!(e instanceof SynErr))throw e;
        blevel=0;curFn=null;scopes.length=1;tags.length=1;
        for(;;){if(tok.t==='eof')break;if(is(';')){next();break}if(is('}')){next();break}next()}
      }
    }
  }catch(e){if(!(e instanceof CErr))throw e;nerrors++;unit.dead=true}
  unit.statics=statics;
  return {msgs:msgs,nerrors:nerrors,unit:unit};
}

/* ---------- what an a.out does: the units the compiler made are laid out as ld lays a ZMAGIC file out on the VAX (text from 0, data
   from the next 1K boundary, then bss, then what sbrk gives; the stack under 0x7ffff400, 512K of it), and each function becomes a
   JavaScript generator over that memory: a store into the text is a protection fault (SIGBUS), outside what is mapped a translation
   fault (SIGSEGV), integer division by zero and any floating fault SIGFPE. Floats and doubles are kept in the VAX's F and D formats,
   so what punning reads is what the VAX had. Arguments are pushed as longwords, the last evaluated first; char and short go as int,
   float as double (pcc's fixargs). Loops give the page its turn now and then, and a read of the terminal waits for a line ---------- */
var TEXT0=0,USRSTACK=0x7ffff400,STKLIM=512*1024;

/* the generator source for a program: units (from ccom), and where everything is */
function genProgram(units,L){
  var out=[],G=Object.create(null),gnext=0,strAddr=[],dataBytes=[],bss=[];
  var DATA0=Math.ceil(Math.max(L.textSize,1024)/1024)*1024,dp=DATA0;
  var NEXT=0;
  function newName(p){return p+(NEXT++).toString(36)}
  /* data: each unit's initialized data and strings, then bss */
  var symAddr=new Map(),inits=[];
  function alloc(sz,al){dp=Math.ceil(dp/al)*al;var a=dp;dp+=sz;return a}
  function gkey(s,ui){return s.cls==='static'||s.label?('s'+ui+'_'+s.name+'_'+s.id):s.name}
  var commons=Object.create(null);
  units.forEach(function(u,ui){
    u.globals.forEach(function(s){
      if(isFn(s.t))return;
      if(s.cls==='extern'||s.cls==='typedef'||s.cls==='x')return;
      var k=gkey(s,ui);
      if(s.init&&s.cls!=='common'){
        if(G[k]!==undefined&&!s.label)return;
        var a=alloc(Math.max(tsize(s.t),1),Math.min(talign(s.t),4));G[k]=a;inits.push({a:a,t:s.t,v:s.init,ui:ui});
      }
    });
    u.strs.forEach(function(b,i){var a=alloc(b.length,1);strAddr.push({ui:ui,i:i,a:a});dataBytes.push({a:a,b:b})});
  });
  var dataEnd=dp;
  units.forEach(function(u,ui){
    u.globals.forEach(function(s){
      if(isFn(s.t)||s.cls==='extern'||s.cls==='typedef'||s.cls==='x')return;
      var k=gkey(s,ui);
      if(G[k]!==undefined)return;
      if(s.cls==='common'&&commons[k]){commons[k].sz=Math.max(commons[k].sz,tsize(s.t));return}
      if(s.cls==='common'){commons[k]={sz:tsize(s.t),al:talign(s.t)};return}
      G[k]=alloc(Math.max(tsize(s.t),1),Math.min(talign(s.t),4));
    });
  });
  Object.keys(commons).forEach(function(k){if(G[k]===undefined)G[k]=alloc(Math.max(commons[k].sz,1),Math.min(commons[k].al,4))});
  var libData=alloc(LIBDATA_SIZE,4);
  var bssEnd=dp,bssEnd2=dp;
  function strA(ui,i){for(var j=0;j<strAddr.length;j++)if(strAddr[j].ui===ui&&strAddr[j].i===i)return strAddr[j].a;return 0}
  /* functions */
  var FN=Object.create(null),fnList=[];
  units.forEach(function(u,ui){u.funcs.forEach(function(F){var k=F.sym.cls==='static'?'s'+ui+'_'+F.name:F.name;if(!FN[k]){FN[k]=F;fnList.push(F)}F.k=k;F.ui=ui})});
  function fname(k){return 'F_'+k.replace(/[^A-Za-z0-9_]/g,'_')}
  function symKey(s,ui){return gkey(s,ui)}
  /* the source of each function */
  units.forEach(function(u,ui){
    u.funcs.forEach(function(F){if(FN[F.k]===F)out.push(genFn(F,ui))});
  });
  function genFn(F,ui){
    var tmpN=0,body=[],locals=[],frame=0,needAP=false,labelsTop=null,hasGoto=false;
    function tmp(){var n='t'+(tmpN++);return n}
    /* where each local lives */
    F.params.forEach(function(p){if(p.addr||isStr(p.t))needAP=true});
    var words=0;
    F.params.forEach(function(p){p.word=words;words+=p.at.k==='double'?2:isStr(p.t)?Math.ceil(tsize(p.t)/4):1});
    F.locals.forEach(function(s){
      if(s.cls==='static')return;
      if(s.addr||isArr(s.t)||isStr(s.t)){var sz=Math.max(tsize(s.t),1),al=Math.min(talign(s.t),4);frame=Math.ceil((frame+sz)/al)*al;s.off=frame;s.mem=true}
      else{s.mem=false;s.js='v'+s.id}
    });
    frame=Math.ceil(frame/4)*4;
    var head=[];
    head.push('function* '+fname(F.k)+'(A){');
    head.push('var S0=R.sp,AP,FP;');
    if(needAP){head.push('AP=S0-4-4*A.length;W32(AP,A.length);for(var i=0;i<A.length;i++)W32(AP+4+4*i,A[i]|0);FP=AP-20;')}
    else head.push('FP=S0-20-4*A.length;');
    head.push('R.sp=FP-'+frame+';if(R.sp<R.slim)throw SEGV;if(--R.tk<0)yield 0;');
    F.params.forEach(function(p){
      if(needAP){p.mem=true;p.apOff=4+4*p.word;
        if(p.t.k!==p.at.k&&!isStr(p.t)){ /* a float parameter is a double on the stack; char and short are ints */
          if(p.t.k==='float'){p.apOff2=p.apOff;}
        }
      }else{p.mem=false;p.js='v'+p.id;head.push('var '+p.js+'='+paramVal(p)+';')}
    });
    F.locals.forEach(function(s){if(!s.mem&&s.cls!=='static')head.push('var '+s.js+'=0;')});
    function paramVal(p){
      var w='A['+p.word+']';
      if(p.at.k==='double'){var v='W2D('+w+',A['+(p.word+1)+'])';return p.t.k==='float'?'FF('+v+')':v}
      return norm(p.t,w+'|0');
    }
    /* addresses and values */
    function symAddrOf(s){
      if(s.cls==='param'){if(!s.mem)return null;return '(AP+'+s.apOff+')'}
      if(s.lev>0&&s.cls!=='static'&&s.cls!=='extern'&&s.cls!=='extdef'&&s.cls!=='common'){if(!s.mem)return null;return '(FP-'+s.off+')'}
      if(isFn(s.t)){var fk=s.cls==='static'?'s'+ui+'_'+s.name:s.name;return String(fnAddrOf(fk))}
      var k=symKey(s,ui);
      if(G[k]===undefined){var ldo={_iob:IOB,_ctype_:CTYPE,environ:ENVIRON,errno:ERRNO}[s.name];if(ldo!==undefined)return String(libData+ldo);return 'UNDEF('+JSON.stringify(s.name)+')'}
      return String(G[k]);
    }
    function load(t,a){
      switch(t.k){
      case 'char':return 'R8('+a+')';case 'uchar':return 'RU8('+a+')';case 'short':return 'R16('+a+')';case 'ushort':return 'RU16('+a+')';
      case 'float':return 'RF('+a+')';case 'double':return 'RD('+a+')';
      case 'uint':case 'ulong':case 'ptr':return '(R32('+a+')>>>0)';
      case 'struct':case 'union':case 'arr':return a;
      default:return 'R32('+a+')';
      }
    }
    function store(t,a,v){
      switch(t.k){
      case 'char':case 'uchar':return 'W8('+a+','+v+')';case 'short':case 'ushort':return 'W16('+a+','+v+')';
      case 'float':return 'WF('+a+','+v+')';case 'double':return 'WD('+a+','+v+')';
      default:return 'W32('+a+','+v+')';
      }
    }
    function lvAddr(e){ /* the address of an lvalue, or null for a register variable kept in JavaScript */
      if(e.op==='NAME'){return symAddrOf(e.sym)}
      if(e.op==='U*')return ex(e.l);
      if(e.op==='STRING')return String(strA(ui,e.str));
      return '0';
    }
    function ex(e){
      switch(e.op){
      case 'RAW':return e.js;
      case 'ICON':return e.sym?String(symAddrOf(e.sym)):String(isUns(e.t)||isPtr(e.t)?e.v>>>0:e.v);
      case 'FCON':return e.t.k==='float'?String(Math.fround(e.v)):String(e.v);
      case 'STRING':return String(strA(ui,e.str));
      case 'NAME':{
        var s=e.sym;
        if(s.cls==='moe')return String(s.v);
        var a=symAddrOf(s);
        if(a===null)return s.js;
        if(isFn(s.t))return a;
        return load(e.t,a);
      }
      case 'ADDR':{
        if(e.l.op==='NAME'){var a2=symAddrOf(e.l.sym);return a2===null?'0':a2}
        if(e.l.op==='STRING')return String(strA(ui,e.l.str));
        if(e.l.op==='U*')return ex(e.l.l);
        return '0';
      }
      case 'U*':
        if(isFn(e.t))return ex(e.l);
        return load(e.t,ex(e.l));
      case 'FLD':{
        var fa=ex(e.l),sh=32-e.bit-e.width;
        return isUns(e.t)?'((R32('+fa+')<<'+sh+')>>>'+(32-e.width)+')':'((R32('+fa+')<<'+sh+')>>'+(32-e.width)+')';
      }
      case 'CONV':return convJS(e.l,e.t);
      case ',':return '('+ex(e.l)+','+ex(e.r)+')';
      case '?':return '('+ex(e.l)+'?'+ex(e.r.l)+':'+ex(e.r.r)+')';
      case ':':return ex(e.l);
      case '&&':return '('+ex(e.l)+'&&'+ex(e.r)+'?1:0)';
      case '||':return '('+ex(e.l)+'||'+ex(e.r)+'?1:0)';
      case '!':return '('+ex(e.l)+'?0:1)';
      case 'U-':return isFlt(e.t)?'(-'+ex(e.l)+')':norm(e.t,'-'+ex(e.l));
      case '~':return norm(e.t,'~'+ex(e.l));
      case 'CALL':return callJS(e);
      case '=':return assignJS(e);
      case 'INCR':case 'DECR':return incJS(e);
      }
      if(/^(\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<=|>>=)$/.test(e.op))return asgopJS(e);
      return binJS(e.op,e.l,e.r,e.t,e.psub);
    }
    function binJS(op,l,r,t,psub){
      var a=ex(l),b=ex(r),ct=l.t;
      if(/^(==|!=|<|<=|>|>=)$/.test(op)){var jo=op==='=='?'===':op==='!='?'!==':op;return '('+a+jo+b+'?1:0)'}
      if(isFlt(t)){
        switch(op){case '+':return 'FC('+a+'+'+b+')';case '-':return 'FC('+a+'-'+b+')';case '*':return 'FC('+a+'*'+b+')';case '/':return 'FDIV('+a+','+b+')'}
      }
      if(op==='-'&&psub)return '((('+a+'-'+b+')|0)/'+psub+'|0)';
      var u=isUns(t)||isPtr(t);
      switch(op){
      case '+':return norm(t,a+'+'+b);case '-':return norm(t,a+'-'+b);
      case '*':return u?'(Math.imul('+a+','+b+')>>>0)':'Math.imul('+a+','+b+')';
      case '/':return u?'UDIV('+a+','+b+')':'DIV('+a+','+b+')';
      case '%':return u?'UMOD('+a+','+b+')':'MOD('+a+','+b+')';
      case '&':return norm(t,a+'&'+b);case '|':return norm(t,a+'|'+b);case '^':return norm(t,a+'^'+b);
      case '<<':return r.op==='ICON'&&r.v>=0&&r.v<32?norm(t,a+'<<'+r.v):norm(t,'SHL('+a+','+b+')');
      case '>>':return isUns(t)?(r.op==='ICON'&&r.v>=0&&r.v<32?'('+a+'>>>'+r.v+')':'USHR('+a+','+b+')'):(r.op==='ICON'&&r.v>=0&&r.v<32?'('+a+'>>'+r.v+')':'SHR('+a+','+b+')');
      }
      void ct;
      return '0';
    }
    function convJS(l,t){
      var f=l.t,v=ex(l);
      if(t.k==='void')return '('+v+',0)';
      if(isStr(t)||isArr(t))return v;
      if(isFlt(t)){if(isFlt(f))return t.k==='float'&&f.k==='double'?'FF('+v+')':v;return t.k==='float'?'Math.fround('+v+')':v}
      if(isFlt(f))return norm(t,(isUns(t)?'D2U(':'D2I(')+v+')');
      return norm(t,v);
    }
    function norm(t,v){
      switch(t.k){
      case 'char':return '(('+v+')<<24>>24)';case 'uchar':return '(('+v+')&255)';case 'short':return '(('+v+')<<16>>16)';case 'ushort':return '(('+v+')&65535)';
      case 'uint':case 'ulong':case 'ptr':return '(('+v+')>>>0)';
      case 'float':return 'FF('+v+')';case 'double':return v;
      default:return '(('+v+')|0)';
      }
    }
    function assignJS(e){
      var l=e.l;
      if(e.stasg){var d=lvAddr(l);return 'CPY('+d+','+ex(e.r)+','+tsize(l.t)+')'}
      if(l.op==='FLD'){var fa=tmp(),fv=tmp(),mask=e.l.width>=32?-1:((1<<e.l.width)-1);return '('+fa+'='+ex(l.l)+','+fv+'='+ex(e.r)+',W32('+fa+',(R32('+fa+')&~('+mask+'<<'+l.bit+'))|(('+fv+'&'+mask+')<<'+l.bit+')),'+fv+')'}
      var a=lvAddr(l),v=ex(e.r);
      if(a===null)return '('+l.sym.js+'='+v+')';
      return store(l.t,a,v);
    }
    function asgopJS(e){
      var l=e.l,op=e.op.slice(0,-1),ct=e.ct||l.t,a=lvAddr(l);
      var cur,set;
      if(l.op==='FLD'){var fa=tmp();var fe={op:'FLD',t:l.t,l:{op:'RAW',js:fa},bit:l.bit,width:l.width};cur=ex2(fe);set=function(v){var fv=tmp(),mask=(1<<l.width)-1;return '('+fv+'='+v+',W32('+fa+',(R32('+fa+')&~('+mask+'<<'+l.bit+'))|(('+fv+'&'+mask+')<<'+l.bit+')),'+fv+')'};return '('+fa+'='+ex(l.l)+','+set(opv(cur))+')'}
      if(a===null){cur=l.sym.js;return '('+cur+'='+norm(l.t,opv2(cur))+')'}
      var ta=tmp();
      cur=load(l.t,ta);
      return '('+ta+'='+a+','+store(l.t,ta,opv2(cur))+')';
      function opv(c){return opv2(c)}
      function opv2(c){
        var lc={op:'RAW',js:c,t:l.t};
        var lv=ct===l.t||tsame(ct,l.t)?lc:{op:'CONV',t:ct,l:lc};
        var r=e.r;
        if(isPtr(l.t))return norm(l.t,c+(op==='+'?'+':'-')+ex(r));
        var res=binJS(op,lv,r.t===ct||op==='<<'||op==='>>'?r:{op:'CONV',t:ct,l:r},op==='<<'||op==='>>'?promote(l.t):ct);
        return convRaw(res,op==='<<'||op==='>>'?promote(l.t):ct,l.t);
      }
    }
    function ex2(e){return ex(e)}
    function convRaw(v,f,t){
      if(tsame(f,t))return v;
      if(isFlt(t)){if(isFlt(f))return t.k==='float'?'FF('+v+')':v;return t.k==='float'?'Math.fround('+v+')':v}
      if(isFlt(f))return norm(t,(isUns(t)?'D2U(':'D2I(')+v+')');
      return norm(t,v);
    }
    function incJS(e){
      var l=e.l,sgn=e.op==='INCR'?'+':'-',r=ex(e.r),a=lvAddr(l),t0=tmp();
      var step=isFlt(l.t)?r:r;
      if(a===null){var j=l.sym.js;return '('+t0+'='+j+','+j+'='+norm(l.t,t0+sgn+step)+','+t0+')'}
      var ta=tmp();
      return '('+ta+'='+a+','+t0+'='+load(l.t,ta)+','+store(l.t,ta,isFlt(l.t)?(l.t.k==='float'?'FF('+t0+sgn+step+')':t0+sgn+step):norm(l.t,t0+sgn+step))+','+t0+')';
    }
    function simple(e){return e.op==='ICON'||e.op==='FCON'||e.op==='STRING'||e.op==='ADDR'&&e.l.op!=='U*'||e.op==='NAME'||e.op==='CONV'&&simple(e.l)}
    function argWords(a){
      if(a.t.k==='double'||a.t.k==='float')return '...DW('+ex(a)+')';
      if(isStr(a.t))return '...SW('+ex(a)+','+tsize(a.t)+')';
      return ex(a);
    }
    function callJS(e){
      var f=e.l,args=e.args,target;
      if(f.op==='ADDR'&&f.l.op==='NAME'&&isFn(f.l.t)){
        var s=f.l.sym,k=s.cls==='static'?'s'+ui+'_'+s.name:s.name;
        target=FN[k]?fname(k):libcHas(s.name)||libmHas(s.name)?'L.'+s.name:null;
        if(!target)target='MISSING('+JSON.stringify(s.name)+')';
      }else target='CALLP('+ex(f)+')';
      if(hasSJ&&curSJ&&(target==='L.setjmp'||target==='L._setjmp')&&args.length){
        var tj=tmp();return '(SJV!==undefined?('+tj+'=SJV,SJV=undefined,'+tj+'):(yield* '+target+'(['+ex(args[0])+',FID,'+curSJ+'])))';
      }
      var A;
      if(args.length>1&&!args.every(simple)){
        var ts=args.map(function(){return tmp()});
        var pre=[];for(var i=args.length-1;i>=0;i--)pre.push(ts[i]+'='+(args[i].t.k==='double'||args[i].t.k==='float'?ex(args[i]):isStr(args[i].t)?ex(args[i]):ex(args[i])));
        A='('+pre.join(',')+',['+args.map(function(a,i){return a.t.k==='double'||a.t.k==='float'?'...DW('+ts[i]+')':isStr(a.t)?'...SW('+ts[i]+','+tsize(a.t)+')':ts[i]}).join(',')+'])';
      }else A='['+args.map(argWords).join(',')+']';
      var call='(yield* '+target+'('+A+'))';
      /* what comes back: as the function returns it, read as the caller thinks it is */
      var actual=null;
      if(f.op==='ADDR'&&f.l.op==='NAME'){var k2=f.l.sym.cls==='static'?'s'+ui+'_'+f.l.sym.name:f.l.sym.name;if(FN[k2])actual=FN[k2].t.to;else if(LIBRT[f.l.sym.name])actual=LIBRT[f.l.sym.name]==='d'?T.double:T.int}
      if(actual&&isFlt(actual)!==isFlt(e.t)&&!isStr(e.t)){
        if(isFlt(actual))call='D2W0('+call+')';else call='W2D('+call+',0)';
      }
      if(isStr(e.t))return call;
      if(e.t.k==='void')return call;
      return isFlt(e.t)?call:norm(e.t,call);
    }
    /* statements */
    var lab=Object.create(null),labN=1;
    function topLabels(b){(b.list||[]).forEach(function(s){while(s&&s.s==='label'){lab[s.lab]=labN++;s=s.st}})}
    function anyGoto(s){return JSON.stringify(s).indexOf('"s":"goto"')>=0}
    hasGoto=anyGoto(F.body);
    /* setjmp (lib/libc/vax/gen/setjmp.s) keeps its caller's frame and where it was called from; longjmp unwinds the frames above
       that one and returns from that setjmp again, with longjmp's value (0 too). Here the place is the top-level statement the call
       is in, which runs again with setjmp giving that value; the frame's locals keep what they hold, as memory does */
    var hasSJ=!FN.setjmp&&!FN._setjmp&&/"name":"_?setjmp"/.test(JSON.stringify(F.body)),curSJ=0;
    if(hasSJ){hasGoto=true;topLabels(F.body);F.body.list.forEach(function(x){if(/"name":"_?setjmp"/.test(JSON.stringify(x)))x.sjCase=labN++})}
    else if(hasGoto)topLabels(F.body);
    function st(s,sw){
      if(!s)return '';
      switch(s.s){
      case 'expr':return ex(s.e)+';';
      case 'nop':return ';';
      case 'block':return '{'+s.list.map(function(x){return st(x)}).join('\n')+'}';
      case 'if':return 'if('+ex(s.c)+'){'+st(s.a)+'}'+(s.b?'else{'+st(s.b)+'}':'');
      case 'while':return 'while('+ex(s.c)+'){if(--R.tk<0)yield 0;'+st(s.body)+'}';
      case 'do':return 'do{if(--R.tk<0)yield 0;'+st(s.body)+'}while('+ex(s.c)+');';
      case 'for':return 'for('+(s.i?ex(s.i):'')+';'+(s.c?ex(s.c):'')+';'+(s.n?ex(s.n):'')+'){if(--R.tk<0)yield 0;'+st(s.body)+'}';
      case 'switch':{
        var b=s.body,list=b&&b.s==='block'?b.list:[b];
        return 'switch('+ex(s.e)+'){'+list.map(function(x){return st(x,true)}).join('\n')+'}';
      }
      case 'case':return (sw?'case '+s.v+':':'')+st(s.st,sw);
      case 'default':return (sw?'default:':'')+st(s.st,sw);
      case 'break':return 'break;';
      case 'cont':return 'continue;';
      case 'ret':
        if(!s.e)return 'return R.r0;';
        if(isStr(F.t.to)){return 'return CPY('+F.retBuf+','+ex(s.e)+','+tsize(F.t.to)+');'}
        return 'return R.r0='+ex(s.e)+';';
      case 'goto':return lab[s.lab]?'{PC='+lab[s.lab]+';if(--R.tk<0)yield 0;continue GL;}':'throw ILL;';
      case 'label':return (hasGoto&&lab[s.lab]&&!sw?'case '+lab[s.lab]+':':'')+st(s.st,sw);
      }
      return '';
    }
    if(isStr(F.t.to)){F.retBuf=alloc2(tsize(F.t.to))}
    var bodyJS;
    if(hasGoto){
      bodyJS='var PC=0,SJV;'+(hasSJ?'R.live[FID]=1;':'')+'GL:for(;;){'+(hasSJ?'try{':'')+'switch(PC){case 0:'+F.body.list.map(function(x){curSJ=x.sjCase||0;return (curSJ?'case '+curSJ+':':'')+st(x)}).join('\n')+'}break;'+(hasSJ?'}catch(e){if(e&&e.lj===FID){SJV=e.v;PC=e.n;continue GL}throw e}':'')+'}';
    }else bodyJS=st(F.body);
    var temps=[];for(var i=0;i<tmpN;i++)temps.push('t'+i);
    return head.join('\n')+(hasSJ?'\nvar FID=++R.fid;':'')+(temps.length?'\nvar '+temps.join(',')+';':'')+'\ntry{'+bodyJS+'\nreturn R.r0;}finally{R.sp=S0'+(hasSJ?';delete R.live[FID]':'')+'}}';
  }
  function alloc2(n){var a=bssEnd2;bssEnd2+=Math.ceil(n/4)*4;return a}
  function fnAddrOf(k){return L.fnAddr[k]!==undefined?L.fnAddr[k]:LIBADDR[k]||0}
  /* static data's first contents */
  var init=[];
  inits.forEach(function(it){initData(it.a,it.t,it.v,it.ui,init)});
  function initData(a,t,v,ui,o){
    if(!v)return;
    if(v.str){for(var i=0;i<v.n;i++)o.push([1,a+i,i<v.str.length?v.str[i]:0]);return}
    if(v.arr){var es=tsize(t.to);v.arr.forEach(function(x,i){initData(a+i*es,t.to,x,ui,o)});return}
    if(v.st){v.st.forEach(function(m){initData(a+m.m.off,m.m.t,m.v,ui,o)});return}
    if(v.f!==undefined){o.push([t.k==='float'?'f':'d',a,v.f]);return}
    if(v.a){var k=v.a.label?'s'+ui+'_'+v.a.name+'_'+v.a.id:v.a.name;var base=isFn(v.a.t)?fnAddrOf(v.a.cls==='static'?'s'+ui+'_'+v.a.name:v.a.name):G[k];o.push([4,a,(base||0)+v.off]);return}
    if(v.s!==undefined){o.push([4,a,strA(ui,v.s)+v.off]);return}
    if(v.sym){o.push([4,a,fnAddrOf(v.sym.name)]);return}
    var n=tsize(t);o.push([n>=4?4:n,a,v.i|0]);
  }
  dataBytes.forEach(function(d){d.b.forEach(function(x,i){init.push([1,d.a+i,x])})});
  var fmap=fnList.map(function(F){return [L.fnAddr[F.k]||0,fname(F.k)]});
  var src='var '+['R8','RU8','R16','RU16','R32','RF','RD','W8','W16','W32','WF','WD','CPY','DW','SW','W2D','D2W0','FF','FC','FDIV','DIV','UDIV','MOD','UMOD','SHL','SHR','USHR','D2I','D2U','CALLP','SEGV','ILL','UNDEF','MISSING'].map(function(n){return n+'=M.'+n}).join(',')+';\n'+out.join('\n')+
    '\nreturn {main:typeof F_main==="function"?F_main:null,fns:['+fmap.map(function(x){return '['+x[0]+','+x[1]+']'}).join(',')+']};';
  return {src:src,init:init,G:G,dataStart:DATA0,dataEnd:dataEnd,bssEnd:bssEnd2,libData:libData,mainKey:FN.main?'main':null};
}

/* ---------- the machine under an a.out: memory, the VAX's floating formats, the system calls a program makes ---------- */
var SIG_SEGV={sig:11},SIG_BUS={sig:10},SIG_FPE={sig:8},SIG_ILL={sig:4};
function Exit(c){this.code=c}
var FMAX=1.7014118346046923e38,FMIN=2.938735877055719e-39;
function vaxF(x){ /* F_floating: sign, excess-128 exponent, 23 bits after the hidden one; the words in memory order */
  if(x===0||x!==x)return 0;
  var s=x<0?1:0;x=Math.abs(Math.fround(x));
  if(x>=FMAX)throw SIG_FPE;if(x<FMIN)return 0;
  var e=Math.floor(Math.log2(x))+1,m=x/Math.pow(2,e);
  if(m>=1){m/=2;e++}else if(m<0.5){m*=2;e--}
  var f=Math.round(m*16777216);if(f>=16777216){f/=2;e++}
  var exp=e+128;if(exp>255)throw SIG_FPE;if(exp<1)return 0;
  f-=8388608;
  return ((s<<15)|(exp<<7)|(f>>>16))|((f&0xffff)<<16);
}
function unF(w){var w0=w&0xffff,w1=(w>>>16)&0xffff,exp=(w0>>7)&255;if(!exp)return 0;var f=((w0&127)*65536+w1+8388608)/16777216;var x=f*Math.pow(2,exp-128);return (w0&0x8000)?-x:x}
function vaxD(x){ /* D_floating: as F with 55 bits of fraction; two longwords */
  if(x===0||x!==x)return [0,0];
  var s=x<0?1:0;x=Math.abs(x);
  if(x>=FMAX)throw SIG_FPE;if(x<FMIN)return [0,0];
  var e=Math.floor(Math.log2(x))+1,m=x/Math.pow(2,e);
  if(m>=1){m/=2;e++}else if(m<0.5){m*=2;e--}
  var exp=e+128;if(exp>255)throw SIG_FPE;if(exp<1)return [0,0];
  var f=m*72057594037927936-36028797018963968; /* m*2^56 - 2^55: exact */
  var w0=(s<<15)|(exp<<7)|Math.floor(f/281474976710656),w1=Math.floor(f/4294967296)%65536,w2=Math.floor(f/65536)%65536,w3=f%65536;
  return [(w0|(w1<<16))|0,(w2|(w3<<16))|0];
}
function unD(a,b){
  var w0=a&0xffff,w1=(a>>>16)&0xffff,w2=b&0xffff,w3=(b>>>16)&0xffff,exp=(w0>>7)&255;if(!exp)return 0;
  var f=((w0&127)*281474976710656+w1*4294967296+w2*65536+w3+36028797018963968)/72057594037927936;
  var x=f*Math.pow(2,exp-128);return (w0&0x8000)?-x:x;
}
function Mem(dataStart,brk){
  var M={},TX=dataStart,tx=new DataView(new ArrayBuffer(TX)),DB=dataStart,cap=Math.max(65536,Math.ceil((brk-DB+65536)/65536)*65536),db=new ArrayBuffer(cap),dv=new DataView(db),du=new Uint8Array(db),DE=brk;
  var SHI=USRSTACK,SLO=USRSTACK-STKLIM-16384,sb=new ArrayBuffer(SHI-SLO),sv=new DataView(sb),su=new Uint8Array(sb);
  tx.setUint8(1,0x0f);tx.setUint8(2,0x11);tx.setUint8(3,0x43); /* crt0's first bytes, as *(int *)0 reads them */
  function seg(a,n){ /* the view an address is in, and its offset there */
    if(a>=DB&&a+n<=DE)return 1;if(a>=SLO&&a+n<=SHI)return 2;if(a>=0&&a+n<=TX)return 3;return 0;
  }
  function rd(a,n,f){a=a>>>0;var s=seg(a,n);if(s===1)return f(dv,a-DB);if(s===2)return f(sv,a-SLO);if(s===3)return f(tx,a);throw SIG_SEGV}
  function wr(a,n,f){a=a>>>0;var s=seg(a,n);if(s===1)return f(dv,a-DB);if(s===2)return f(sv,a-SLO);if(a<DB)throw SIG_BUS;throw SIG_SEGV}
  M.R32=function(a){a=a>>>0;if(a>=DB&&a+4<=DE)return dv.getInt32(a-DB,true);if(a>=SLO&&a+4<=SHI)return sv.getInt32(a-SLO,true);return rd(a,4,function(v,o){return v.getInt32(o,true)})};
  M.W32=function(a,x){a=a>>>0;if(a>=DB&&a+4<=DE){dv.setInt32(a-DB,x|0,true);return x}if(a>=SLO&&a+4<=SHI){sv.setInt32(a-SLO,x|0,true);return x}wr(a,4,function(v,o){v.setInt32(o,x|0,true)});return x};
  M.R8=function(a){return rd(a,1,function(v,o){return v.getInt8(o)})};
  M.RU8=function(a){a=a>>>0;if(a>=DB&&a<DE)return du[a-DB];if(a>=SLO&&a<SHI)return su[a-SLO];return rd(a,1,function(v,o){return v.getUint8(o)})};
  M.R16=function(a){return rd(a,2,function(v,o){return v.getInt16(o,true)})};
  M.RU16=function(a){return rd(a,2,function(v,o){return v.getUint16(o,true)})};
  M.W8=function(a,x){a=a>>>0;if(a>=DB&&a<DE){du[a-DB]=x;return x}if(a>=SLO&&a<SHI){su[a-SLO]=x;return x}wr(a,1,function(v,o){v.setInt8(o,x)});return x};
  M.W16=function(a,x){wr(a,2,function(v,o){v.setInt16(o,x,true)});return x};
  M.RF=function(a){return unF(M.R32(a))};
  M.WF=function(a,x){M.W32(a,vaxF(x));return Math.fround(x)};
  M.RD=function(a){return unD(M.R32(a),M.R32(a+4))};
  M.WD=function(a,x){var w=vaxD(x);M.W32(a,w[0]);M.W32(a+4,w[1]);return x};
  M.CPY=function(d,s,n){for(var i=0;i<n;i++)M.W8(d+i,M.RU8(s+i));return d};
  M.DW=function(x){return vaxD(x)};
  M.SW=function(a,n){var r=[];for(var i=0;i<n;i+=4)r.push(M.R32(a+i));return r};
  M.W2D=function(a,b){return unD(a|0,b|0)};
  M.D2W0=function(x){return vaxD(x)[0]};
  M.FF=function(x){if(Math.abs(x)>=FMAX)throw SIG_FPE;return Math.fround(x)};
  M.FC=function(x){if(!(Math.abs(x)<FMAX))throw SIG_FPE;return Math.abs(x)<FMIN?0:x};
  M.FDIV=function(a,b){if(b===0)throw SIG_FPE;return M.FC(a/b)};
  M.DIV=function(a,b){if(b===0)throw SIG_FPE;return (a/b)|0};
  M.UDIV=function(a,b){a>>>=0;b>>>=0;if(b===0)throw SIG_FPE;return Math.floor(a/b)>>>0};
  M.MOD=function(a,b){if(b===0)throw SIG_FPE;return (a%b)|0};
  M.UMOD=function(a,b){a>>>=0;b>>>=0;if(b===0)throw SIG_FPE;return (a%b)>>>0};
  M.SHL=function(a,b){b|=0;return b>=32||b<=-32?0:b>=0?a<<b:a>>(-b)};
  M.SHR=function(a,b){b|=0;return b>=32?(a<0?-1:0):b<=-32?0:b>=0?a>>b:a<<(-b)};
  M.USHR=function(a,b){b|=0;return b>=32?0:b>=0?(a>>>b):(a<<(-b))>>>0};
  M.D2I=function(x){return x<0?Math.ceil(x)|0:Math.floor(x)|0};
  M.D2U=function(x){return (x<0?Math.ceil(x):Math.floor(x))>>>0};
  M.SEGV=SIG_SEGV;M.ILL=SIG_ILL;
  M.UNDEF=function(){return 0};
  M.MISSING=function(){return function*(){return 0}};
  M.brk=function(){return DE};
  M.sbrk=function(n){
    var old=DE,nw=DE+n;
    if(nw<DB||nw-DB>6*1024*1024)return -1;
    if(nw-DB>cap){var nc=cap;while(nw-DB>nc)nc*=2;var nb=new ArrayBuffer(nc);new Uint8Array(nb).set(du);db=nb;dv=new DataView(db);du=new Uint8Array(db);cap=nc}
    DE=nw;return old;
  };
  M.str=function(a){var s='';for(var i=0;i<1e6;i++){var c=M.RU8(a+i);if(!c)break;s+=String.fromCharCode(c)}return s};
  M.wstr=function(a,s){for(var i=0;i<s.length;i++)M.W8(a+i,s.charCodeAt(i)&255);M.W8(a+s.length,0);return a};
  M.bytes=function(a,n){var s='';for(var i=0;i<n;i++)s+=String.fromCharCode(M.RU8(a+i));return s};
  M.put=function(a,s){for(var i=0;i<s.length;i++)M.W8(a+i,s.charCodeAt(i)&255)};
  M.SLO=SLO;M.SHI=SHI;
  return M;
}

/* ---------- the library: lib/libc as 4.3BSD has it (stdio, gen, the system calls) and lib/libm, each routine doing what its source does ---------- */
var LIBDATA_SIZE=1024,IOB=0,CTYPE=400,ENVIRON=660,ERRNO=664,SMALLBUF=668,NFILE=20;
var _IOREAD=1,_IOWRT=2,_IONBF=4,_IOMYBUF=8,_IOEOF=16,_IOERR=32,_IOSTRG=64,_IOLBF=128,_IORW=256;
var CTYPE_TAB=(function(){var C=32,S=8,B=128,P=16,N=4,U=1,X=64,L=2,t=[0];
  for(var i=0;i<128;i++){var v=0;if(i<32||i===127)v=C;if(i>=9&&i<=13)v|=S;if(i===32)v=S|B;else if(i>32&&i<127)v=P;if(i>=48&&i<=57)v=N;if(i>=65&&i<=90)v=U|(i<=70?X:0);if(i>=97&&i<=122)v=L|(i<=102?X:0);t.push(v)}
  return t})();
var LIBRT=Object.create(null),LIBADDR=Object.create(null);
var LIBC_NAMES=null,LIBM_NAMES=null; /* filled in below from the archives' name lists */
function libcHas(n){return LIBC_NAMES.indexOf(' _'+n+' ')>=0}
function libmHas(n){return LIBM_NAMES.indexOf(' _'+n+' ')>=0}

/* printf's numbers: _doprnt (vax/stdio/doprnt.c) takes a double to 17 digits, then rounds where the format wants, half up */
function digits17(x){ /* the digits and the decimal exponent of |x|: 0.d1d2... x 10^e */
  if(x===0)return {d:'00000000000000000',e:1};
  var s=String(Math.abs(x)),m=s.match(/^(\d*)\.?(\d*)(?:e([+-]\d+))?$/),ip=m[1],fp=m[2],ex=m[3]?+m[3]:0;
  var all=(ip+fp).replace(/^0+/,''),lead=(ip+fp).length-all.length,e=ip.length+ex-lead;
  if(!all){all='0';e=1}
  all=(all+'00000000000000000').slice(0,17);
  return {d:all,e:e};
}
function roundDigits(D,n){ /* keep n digits (from the first), rounding half up: {d, e} */
  var d=D.d,e=D.e;
  if(n<0)return {d:'',e:e};
  if(n>=d.length)return {d:d+'0'.repeat(n-d.length),e:e};
  var keep=d.slice(0,n).split('').map(Number),up=+d.charAt(n)>=5;
  if(up){var i=keep.length-1;while(i>=0){keep[i]++;if(keep[i]<10)break;keep[i]=0;i--}if(i<0){keep.unshift(1);e++;keep.pop();if(n===0){keep=[];}}}
  if(n===0&&up)return {d:'1',e:e+1,carry:true};
  return {d:keep.join(''),e:e};
}
function fmtF(x,prec,alt){
  var D=digits17(x),r=roundDigits(D,D.e+prec);
  var ds=r.d,e=r.e;if(r.carry){ds='1'+'0'.repeat(Math.max(0,e+prec-1));}
  var ip,fp;
  if(e>0){ip=(ds+'0'.repeat(Math.max(0,e-ds.length))).slice(0,e)||'0';fp=ds.slice(e)}
  else{ip='0';fp='0'.repeat(-e)+ds}
  fp=(fp+'0'.repeat(prec)).slice(0,prec);
  ip=ip.replace(/^0+(?=\d)/,'');
  return ip+(prec>0||alt?'.':'')+fp;
}
function fmtE(x,prec,alt,caps){
  var D=digits17(x),r=roundDigits(D,prec+1),e=x===0?1:r.e;
  var ds=(r.d+'0'.repeat(prec+1)).slice(0,prec+1);
  var ex=e-1,es=(ex<0?'-':'+')+(Math.abs(ex)<10?'0':'')+Math.abs(ex);
  return ds.charAt(0)+(prec>0||alt?'.':'')+ds.slice(1)+(caps?'E':'e')+es;
}
function fmtG(x,prec,alt,caps){
  if(prec===0)prec=1;
  var D=digits17(x),r=roundDigits(D,prec),e=x===0?1:r.e;
  var s;
  if(e+3<0||e>prec){s=fmtE(x,prec-1,alt,caps);if(!alt){s=s.replace(/\.?0+(?=[eE])/,'')}return s}
  s=fmtF(x,prec-e,alt);
  if(!alt&&s.indexOf('.')>=0)s=s.replace(/\.?0+$/,'');
  return s;
}
function doprnt(fmt,arg,rstr){ /* arg(): the next longword of the argument list; the text it makes */
  var o='',i=0;
  while(i<fmt.length){
    var c=fmt.charAt(i++);
    if(c!=='%'){o+=c;continue}
    var left=false,plus=false,blank=false,alt=false,zero=false,width=0,prec=-1;
    for(;;){c=fmt.charAt(i);if(c==='-')left=!left;else if(c==='+')plus=true;else if(c===' ')blank=true;else if(c==='#')alt=true;else if(c==='0'&&!width)zero=true;else break;i++}
    if(fmt.charAt(i)==='*'){i++;width=arg()|0;if(width<0){left=!left;width=-width}}else while(/[0-9]/.test(fmt.charAt(i)))width=width*10+(+fmt.charAt(i++));
    if(fmt.charAt(i)==='.'){i++;prec=0;if(fmt.charAt(i)==='*'){i++;prec=arg()|0;if(prec<0)prec=-prec}else while(/[0-9]/.test(fmt.charAt(i)))prec=prec*10+(+fmt.charAt(i++))}
    while(fmt.charAt(i)==='l'||fmt.charAt(i)==='h')i++;
    c=fmt.charAt(i++);
    var s='',sign='',pre='';
    switch(c){
    case 'd':case 'D':case 'i':{var v=arg()|0;sign=v<0?'-':plus?'+':blank?' ':'';s=String(Math.abs(v));if(v===-2147483648)s='2147483648';if(prec>=0)s=s.padStart(prec,'0');break}
    case 'u':case 'U':s=String(arg()>>>0);if(prec>=0)s=s.padStart(prec,'0');break;
    case 'o':case 'O':s=(arg()>>>0).toString(8);if(alt&&s.charAt(0)!=='0')s='0'+s;if(prec>=0)s=s.padStart(prec,'0');break;
    case 'x':case 'X':{var xv=arg()>>>0;s=xv.toString(16);if(c==='X')s=s.toUpperCase();if(prec>=0)s=s.padStart(prec,'0');if(alt&&xv)pre=c==='X'?'0X':'0x';break}
    case 'c':s=String.fromCharCode(arg()&255);zero=false;break;
    case 's':{var a=arg()>>>0;s=rstr?rstr(a,prec):'';zero=false;break}
    case 'e':case 'E':case 'f':case 'g':case 'G':{
      var w0=arg(),w1=arg(),x=unD(w0,w1);sign=x<0?'-':plus?'+':blank?' ':'';x=Math.abs(x);
      var p=prec<0?6:prec;
      s=c==='f'?fmtF(x,p,alt):c==='e'||c==='E'?fmtE(x,p,alt,c==='E'):fmtG(x,p,alt,c==='G');
      break;
    }
    case '%':s='%';zero=false;break;
    case '':return o;
    default:s=c;zero=false;
    }
    var body=pre+s,len=sign.length+body.length;
    if(len>=width)o+=sign+body;
    else if(left)o+=sign+body+' '.repeat(width-len);
    else if(zero)o+=sign+pre+'0'.repeat(width-len)+s;
    else o+=' '.repeat(width-len)+sign+body;
  }
  return o;
}
/* the lint library: name -> return type | arguments | VARARGS n (-1: none) | returns a value | its line | the arguments' types */
var LLIB={"c":{"errno":"Vi|0|-1|0|38","accept":"i|3|-1|1|40|i|pSsockaddr|pi","access":"i|2|-1|1|41|pc|i","acct":"i|1|-1|1|42|pc","adjtime":"i|2|-1|1|43|pStimeval|pStimeval","bind":"i|3|-1|1|44|i|pSsockaddr|i","brk":"pc|1|-1|1|45|pc","chdir":"i|1|-1|1|46|pc","chmod":"i|2|-1|1|47|pc|i","chown":"i|3|-1|1|48|pc|i|i","chroot":"i|1|-1|1|49|pc","close":"i|1|-1|1|50|i","connect":"i|3|-1|1|51|i|pSsockaddr|i","dup":"i|1|-1|1|52|i","dup2":"i|2|-1|1|53|i|i","execve":"i|3|-1|0|54|pc|ppc|ppc","_exit":"i|1|-1|0|55|i","fchmod":"i|2|-1|1|56|i|i","fchown":"i|3|-1|1|57|i|i|i","fcntl":"i|3|-1|1|58|i|i|i","flock":"i|2|-1|1|59|i|i","fork":"i|0|-1|1|60","fsync":"i|1|-1|1|61|i","fstat":"i|2|-1|1|62|i|pSstat","ftruncate":"i|2|-1|1|63|i|l","getdtablesize":"i|0|-1|1|64","getegid":"i|0|-1|1|65","geteuid":"i|0|-1|1|66","getgid":"i|0|-1|1|67","getgroups":"i|2|-1|1|68|i|pi","gethostid":"l|0|-1|1|69","gethostname":"i|2|-1|1|70|pc|i","getitimer":"i|2|-1|1|71|i|pSitimerval","getpagesize":"i|0|-1|1|72","getpeername":"i|3|-1|1|73|i|pSsockaddr|pi","getpgrp":"i|1|-1|1|74|i","getpid":"i|0|-1|1|75","getppid":"i|0|-1|1|76","getpriority":"i|2|-1|1|77|i|i","getrlimit":"i|2|-1|1|78|i|pSrlimit","getrusage":"i|2|-1|1|79|i|pSrusage","getsockname":"i|3|-1|1|80|i|pc|pi","getsockopt":"i|5|-1|1|81|i|i|i|pc|pi","gettimeofday":"i|2|-1|1|82|pStimeval|pStimezone","getuid":"i|0|-1|1|83","ioctl":"i|3|-1|1|84|i|ul|pc","kill":"i|2|-1|1|85|i|i","killpg":"i|2|-1|1|86|i|i","link":"i|2|-1|1|87|pc|pc","listen":"i|2|-1|1|88|i|i","lseek":"l|3|-1|1|89|i|l|i","lstat":"i|2|-1|1|90|pc|pSstat","madvise":"i|3|-1|1|92|pc|i|i","mmap":"i|6|-1|1|93|pc|i|i|i|i|l","mincore":"i|3|-1|1|94|pc|i|pc","mkdir":"i|2|-1|1|96|pc|i","mknod":"i|3|-1|1|97|pc|i|i","mount":"i|3|-1|1|98|pc|pc|i","mprotect":"i|3|-1|1|100|pc|i|i","mremap":"i|5|-1|1|101|pc|i|i|i|i","munmap":"i|2|-1|1|102|pc|i","open":"i|3|2|1|105|pc|i|i","pipe":"i|1|-1|1|106|pi","profil":"i|4|-1|0|107|pc|i|i|i","ptrace":"i|4|-1|1|108|i|i|pi|i","quota":"i|4|-1|1|109|i|i|i|pc","read":"i|3|-1|1|110|i|pc|i","readv":"i|3|-1|1|111|i|pSiovec|i","readlink":"i|3|-1|1|112|pc|pc|i","reboot":"i|1|-1|0|113|i","recv":"i|4|-1|1|114|i|pc|i|i","recvmsg":"i|3|-1|1|117|i|pSmsghdr|i","rename":"i|2|-1|1|118|pc|pc","rmdir":"i|1|-1|1|119|pc","sbrk":"pc|1|-1|1|120|i","select":"i|5|-1|1|121|i|pi|pi|pi|pStimeval","send":"i|4|-1|1|122|i|pc|i|i","sendto":"i|6|-1|1|123|i|pc|i|i|pSsockaddr|i","sendmsg":"i|3|-1|1|124|i|pSmsghdr|i","setgroups":"i|2|-1|1|125|i|pi","sethostid":"i|1|-1|1|126|l","sethostname":"i|2|-1|1|127|pc|i","setitimer":"i|3|-1|1|128|i|pSitimerval|pSitimerval","setpgrp":"i|2|-1|1|129|i|i","setpriority":"i|3|-1|1|130|i|i|i","setquota":"i|2|-1|1|131|pc|pc","setregid":"i|2|-1|1|132|i|i","setreuid":"i|2|-1|1|133|i|i","setrlimit":"i|2|-1|1|134|i|pSrlimit","setsockopt":"i|5|0|1|136|i|i|i|pc|i","settimeofday":"i|2|-1|1|137|pStimeval|pStimezone","shutdown":"i|2|-1|1|138|i|i","signal":"pFi|2|-1|1|139|i|pFi","sigvec":"i|3|-1|1|140|i|pSsigvec|pSsigvec","sigblock":"i|1|-1|1|141|i","sigsetmask":"i|1|-1|1|142|i","sigpause":"i|1|-1|0|143|i","sigreturn":"i|1|-1|1|144|pSsigcontext","sigstack":"i|2|-1|1|145|pSsigstack|pSsigstack","socket":"i|3|-1|1|146|i|i|i","socketpair":"i|4|-1|1|147|i|i|i|pi","stat":"i|2|-1|1|148|pc|pSstat","stk":"pc|1|-1|1|150|pc","sstk":"pc|1|-1|1|151|i","swapon":"i|1|-1|1|153|pc","symlink":"i|2|-1|1|154|pc|pc","sync":"i|0|-1|0|155","truncate":"i|2|-1|1|156|pc|l","umask":"i|1|-1|1|157|i","umount":"i|1|-1|1|158|pc","unlink":"i|1|-1|1|159|pc","utimes":"i|2|-1|1|160|pc|pStimeval","vfork":"i|0|-1|1|161","vhangup":"i|0|-1|0|162","wait":"i|1|-1|1|163|pUwait","wait3":"i|3|-1|1|164|pUwait|i|pSrusage","write":"i|3|-1|1|165|i|pc|i","writev":"i|3|-1|1|166|i|pSiovec|i","_longjmp":"i|2|-1|0|178|pi|i","_setjmp":"i|1|-1|1|179|pi","abort":"i|0|-1|0|180","abs":"i|1|-1|1|181|i","alarm":"i|1|-1|1|182|u","alphasort":"i|2|-1|1|183|ppSdirect|ppSdirect","asctime":"pc|1|-1|1|184|pStm","atof":"d|1|-1|1|185|pc","atoi":"i|1|-1|1|186|pc","atol":"l|1|-1|1|187|pc","bcmp":"i|3|-1|1|188|pc|pc|i","bcopy":"i|3|-1|0|189|pc|pc|i","bzero":"i|2|-1|0|190|pc|i","calloc":"pc|2|-1|1|191|u|u","closedir":"v|1|-1|0|192|pS_dirdesc","closelog":"i|0|-1|0|193","creat":"i|2|-1|1|194|pc|i","crypt":"pc|2|-1|1|195|pc|pc","ctime":"pc|1|-1|1|196|pl","_ctype_":"Vpc|0|-1|0|197","dbm_open":"pSdbm|3|-1|1|198|pc|i|i","dbm_close":"v|1|-1|0|199|pSdbm","dbm_fetch":"Sdatum|2|-1|1|200|pSdbm|Sdatum","dbm_store":"i|4|-1|1|201|pSdbm|Sdatum|Sdatum|i","dbm_delete":"i|2|-1|1|202|pSdbm|Sdatum","dbm_firstkey":"Sdatum|1|-1|1|203|pSdbm","dbm_nextkey":"Sdatum|1|-1|1|204|pSdbm","ecvt":"pc|4|-1|1|205|d|i|pi|pi","encrypt":"i|2|-1|0|206|pc|i","endfsent":"i|0|-1|1|207","endgrent":"i|0|-1|1|208","endhostent":"i|0|-1|0|209","endnetent":"i|0|-1|0|210","endprotoent":"i|0|-1|0|211","endpwent":"i|0|-1|0|212","endservent":"i|0|-1|0|213","endttyent":"i|0|-1|0|214","endusershell":"i|0|-1|0|215","environ":"Vppc|0|-1|0|216","execl":"i|2|0|0|218|pc|pc","execle":"i|2|0|0|220|pc|pc","execlp":"i|2|0|0|222|pc|pc","execv":"i|2|-1|0|223|pc|ppc","execvp":"i|2|-1|0|224|pc|ppc","exect":"i|3|-1|0|225|pc|ppc|ppc","exit":"i|1|-1|0|226|i","fcvt":"pc|4|-1|1|227|d|i|pi|pi","ffs":"i|1|-1|1|228|i","free":"i|1|-1|0|229|pc","frexp":"d|2|-1|1|230|d|pi","ftime":"i|1|-1|0|231|pStimeb","gcvt":"pc|3|-1|1|232|d|i|pc","getdiskbyname":"pSdisktab|1|-1|1|233|pc","getenv":"pc|1|-1|1|234|pc","getfsent":"pSfstab|0|-1|1|235","getfsspec":"pSfstab|1|-1|1|236|pc","getfsfile":"pSfstab|1|-1|1|237|pc","getfstype":"pSfstab|1|-1|1|238|pc","getgrent":"pSgroup|0|-1|1|239","getgrgid":"pSgroup|1|-1|1|240|i","getgrnam":"pSgroup|1|-1|1|241|pc","gethostbyaddr":"pShostent|3|-1|1|242|pc|i|i","gethostbyname":"pShostent|1|-1|1|243|pc","gethostent":"pShostent|0|-1|1|244","getlogin":"pc|0|-1|1|245","getnetbyaddr":"pSnetent|2|-1|1|246|i|i","getnetbyname":"pSnetent|1|-1|1|247|pc","getnetent":"pSnetent|0|-1|1|248","getopt":"i|3|-1|1|249|i|ppc|pc","getpass":"pc|1|-1|1|250|pc","getprotobyname":"pSprotoent|1|-1|1|251|pc","getprotobynumber":"pSprotoent|1|-1|1|252|i","getprotoent":"pSprotoent|0|-1|1|253","getpw":"i|2|-1|1|254|i|pc","getpwent":"pSpasswd|0|-1|1|255","getpwuid":"pSpasswd|1|-1|1|256|i","getpwnam":"pSpasswd|1|-1|1|257|pc","getservbyname":"pSservent|2|-1|1|258|pc|pc","getservbyport":"pSservent|2|-1|1|259|i|pc","getservent":"pSservent|0|-1|1|260","getttynam":"pSttyent|1|-1|1|261|pc","getusershell":"pc|0|-1|1|262","getwd":"pc|1|-1|1|263|pc","gmtime":"pStm|1|-1|1|264|pl","gtty":"i|2|-1|1|265|i|pSsgttyb","htonl":"ul|1|-1|1|267|ul","htons":"us|1|-1|1|270|i","index":"pc|2|-1|1|272|pc|i","inet_addr":"ul|1|-1|1|273|pc","inet_lnaof":"i|1|-1|1|274|Sin_addr","inet_netof":"i|1|-1|1|275|Sin_addr","inet_makeaddr":"Sin_addr|2|-1|1|276|i|i","inet_network":"ul|1|-1|1|277|pc","inet_ntoa":"pc|1|-1|1|278|Sin_addr","initgroups":"i|2|-1|1|279|pc|i","initstate":"pc|3|-1|1|280|u|pc|i","insque":"i|2|-1|0|281|pSqelem|Sqelem","isatty":"i|1|-1|1|282|i","ldexp":"d|2|-1|1|283|d|i","longjmp":"i|2|-1|0|284|pi|i","longjmperror":"i|0|-1|0|285","localtime":"pStm|1|-1|1|286|pl","malloc":"pc|1|-1|1|287|u","memccpy":"pc|4|-1|1|288|pc|pc|i|i","memchr":"pc|3|-1|1|289|pc|i|i","memcmp":"i|3|-1|1|290|pc|pc|i","memcpy":"pc|3|-1|1|291|pc|pc|i","memset":"pc|3|-1|1|292|pc|i|i","mktemp":"pc|1|-1|1|293|pc","mkstemp":"i|1|-1|1|294|pc","modf":"d|2|-1|1|295|d|pd","moncontrol":"i|1|-1|0|296|i","monitor":"i|5|-1|0|297|pFi|pFi|ps|i|i","monstartup":"i|2|-1|0|298|pFi|pFi","nice":"i|1|-1|1|299|i","nlist":"i|2|-1|1|300|pc|pSnlist","ns_addr":"Sns_addr|1|-1|1|301|pc","ns_ntoa":"pc|1|-1|1|302|Sns_addr","ntohl":"ul|1|-1|1|304|ul","ntohs":"us|1|-1|1|307|i","opendir":"pS_dirdesc|1|-1|1|309|pc","openlog":"i|3|-1|0|310|pc|i|i","optarg":"Vpc|0|-1|0|311","optind":"Vi|0|-1|0|312","pause":"i|0|-1|0|313","perror":"i|1|-1|0|314|pc","psignal":"i|2|-1|0|315|u|pc","qsort":"i|4|-1|0|316|pc|i|i|pFi","rand":"i|0|-1|1|317","random":"l|0|-1|1|318","rcmd":"i|6|-1|1|319|ppc|i|pc|pc|pc|pi","re_comp":"pc|1|-1|1|320|pc","re_exec":"i|1|-1|1|321|pc","readdir":"pSdirect|1|-1|1|322|pS_dirdesc","realloc":"pc|2|-1|1|323|pc|u","remque":"i|1|-1|0|324|pSqelem","rexec":"i|6|-1|1|325|ppc|i|pc|pc|pc|pi","rindex":"pc|2|-1|1|326|pc|i","rresvport":"i|1|-1|1|327|pi","ruserok":"i|4|-1|1|328|pc|i|pc|pc","seekdir":"v|2|-1|0|331|pS_dirdesc|l","setegid":"i|1|-1|1|332|i","seteuid":"i|1|-1|1|333|i","setfsent":"i|0|-1|1|334","setgrent":"i|0|-1|1|335","setgid":"i|1|-1|1|336|i","sethostent":"i|1|-1|0|337|i","sethostfile":"i|1|-1|0|338|pc","setjmp":"i|1|-1|1|339|pi","setkey":"i|1|-1|0|340|pc","setlogmask":"i|1|-1|1|341|i","setnetent":"i|1|-1|0|342|i","setprotoent":"i|1|-1|0|343|i","setpwent":"i|0|-1|0|344","setpwfile":"i|1|-1|0|345|pc","setrgid":"i|1|-1|1|346|i","setruid":"i|1|-1|1|347|i","setservent":"i|1|-1|0|348|i","setstate":"pc|1|-1|1|349|pc","setttyent":"i|0|-1|0|350","setuid":"i|1|-1|1|351|i","setusershell":"i|0|-1|0|352","siginterrupt":"i|2|-1|1|353|i|i","sleep":"i|1|-1|0|354|u","srand":"i|1|-1|1|355|i","strcat":"pc|2|-1|1|356|pc|pc","strcatn":"pc|3|-1|1|357|pc|pc|i","strchr":"pc|2|-1|1|358|pc|i","strcmp":"i|2|-1|1|359|pc|pc","strcmpn":"i|3|-1|1|360|pc|pc|i","strcpy":"pc|2|-1|1|361|pc|pc","strcpyn":"pc|3|-1|1|362|pc|pc|i","strcspn":"i|2|-1|1|363|pc|pc","strlen":"i|1|-1|1|364|pc","strncat":"pc|3|-1|1|365|pc|pc|i","strncmp":"i|3|-1|1|366|pc|pc|i","strncpy":"pc|3|-1|1|367|pc|pc|i","strpbrk":"pc|2|-1|1|368|pc|pc","strrchr":"pc|2|-1|1|369|pc|i","strspn":"i|2|-1|1|370|pc|pc","strtok":"pc|2|-1|1|371|pc|pc","stty":"i|2|-1|1|372|i|pSsgttyb","swab":"i|3|-1|0|373|pc|pc|i","syslog":"i|2|2|0|375|i|pc","sys_errlist":"Vppc|0|-1|0|376","sys_siglist":"Vppc|0|-1|0|377","sys_nerr":"Vi|0|-1|0|378","system":"i|1|-1|1|379|pc","tell":"l|1|-1|1|380|i","telldir":"l|1|-1|1|381|pS_dirdesc","time":"l|1|-1|1|382|pl","times":"i|1|-1|1|383|pStms","timezone":"pc|2|-1|1|384|i|i","tmpnam":"pc|1|-1|1|385|pc","ttyname":"pc|1|-1|1|386|i","ttyslot":"i|0|-1|1|387","ualarm":"u|2|-1|1|388|u|u","usleep":"i|1|-1|0|389|u","utime":"i|2|-1|1|390|pc|pl","valloc":"pc|1|-1|1|391|u","vlimit":"i|2|-1|1|392|i|i","vtimes":"i|2|-1|1|393|pSvtimes|pSvtimes","fclose":"i|1|-1|1|397|pS_iobuf","fdopen":"pS_iobuf|2|-1|1|398|i|pc","fflush":"i|1|-1|1|399|pS_iobuf","fgetc":"i|1|-1|1|400|pS_iobuf","fgets":"pc|3|-1|1|401|pc|i|pS_iobuf","_filbuf":"i|1|-1|1|402|pS_iobuf","_flsbuf":"i|2|-1|1|403|i|pS_iobuf","fopen":"pS_iobuf|2|-1|1|404|pc|pc","fprintf":"i|2|2|0|406|pS_iobuf|pc","fputc":"i|2|-1|1|407|i|pS_iobuf","fputs":"i|2|-1|0|408|pc|pS_iobuf","fread":"i|4|-1|1|409|pc|i|i|pS_iobuf","freopen":"pS_iobuf|3|-1|1|410|pc|pc|pS_iobuf","fscanf":"i|2|2|1|412|pS_iobuf|pc","fseek":"i|3|-1|1|413|pS_iobuf|l|i","ftell":"l|1|-1|1|414|pS_iobuf","fwrite":"i|4|-1|1|415|pc|i|i|pS_iobuf","getc":"i|1|-1|1|417|pS_iobuf","getw":"i|1|-1|1|419|pS_iobuf","gets":"pc|1|-1|1|420|pc","_iob":"VpS_iobuf|0|-1|0|421","pclose":"i|1|-1|1|422|pS_iobuf","popen":"pS_iobuf|2|-1|1|423|pc|pc","printf":"i|1|1|0|425|pc","puts":"i|1|-1|0|426|pc","putc":"i|2|-1|1|428|i|pS_iobuf","putw":"i|2|-1|1|430|i|pS_iobuf","rewind":"i|1|-1|0|431|pS_iobuf","scanf":"i|1|1|1|433|pc","setbuf":"i|2|-1|0|434|pS_iobuf|pc","setbuffer":"i|3|-1|0|435|pS_iobuf|pc|i","setlinebuf":"i|1|-1|0|436|pS_iobuf","sprintf":"pc|2|2|1|438|pc|pc","sscanf":"i|2|2|1|440|pc|pc","ungetc":"i|2|-1|1|441|i|pS_iobuf"},"m":{"acos":"d|1|-1|1|3|d","asin":"d|1|-1|1|4|d","atan":"d|1|-1|1|5|d","atan2":"d|2|-1|1|6|d|d","cabs":"d|1|-1|1|7|i","cbrt":"d|1|-1|1|8|d","ceil":"d|1|-1|1|9|d","copysign":"d|2|-1|1|10|d|d","cos":"d|1|-1|1|11|d","cosh":"d|1|-1|1|12|d","drem":"d|2|-1|1|13|d|d","erf":"d|1|-1|1|14|d","erfc":"d|1|-1|1|15|d","exp":"d|1|-1|1|16|d","expm1":"d|1|-1|1|17|d","fabs":"d|1|-1|1|18|d","finite":"i|1|-1|1|19|d","floor":"d|1|-1|1|20|d","gamma":"d|1|-1|1|21|d","hypot":"d|2|-1|1|22|d|d","j0":"d|1|-1|1|24|d","j1":"d|1|-1|1|25|d","jn":"d|2|-1|1|26|i|d","lgamma":"d|1|-1|1|27|d","log":"d|1|-1|1|28|d","logb":"d|1|-1|1|29|d","log10":"d|1|-1|1|30|d","log1p":"d|1|-1|1|31|d","pow":"d|2|-1|1|32|d|d","rint":"d|1|-1|1|33|d","scalb":"d|2|-1|1|34|d|i","sin":"d|1|-1|1|35|d","sinh":"d|1|-1|1|36|d","sqrt":"d|1|-1|1|37|d","tan":"d|1|-1|1|38|d","tanh":"d|1|-1|1|39|d","y0":"d|1|-1|1|40|d","y1":"d|1|-1|1|41|d","yn":"d|2|-1|1|42|i|d"},"port":{"exit":"i|1|-1|0|6|i","lseek":"l|3|-1|1|7|i|l|i","mktemp":"pc|1|-1|1|8|pc","signal":"pFi|2|-1|1|9|i|pFi","strcat":"pc|2|-1|0|10|pc|pc","strcmp":"i|2|-1|1|11|pc|pc","strcpy":"pc|2|-1|0|12|pc|pc","strlen":"i|1|-1|1|13|pc","tell":"l|1|-1|1|14|i","time":"l|1|-1|1|15|pl","calloc":"pc|2|-1|1|16|u|u","malloc":"pc|1|-1|1|17|u","realloc":"pc|2|-1|1|18|pc|u","free":"i|1|-1|0|19|pc","fclose":"i|1|-1|1|20|pS_iobuf","fflush":"i|1|-1|1|21|pS_iobuf","fgets":"pc|3|-1|1|22|pc|i|pS_iobuf","fopen":"pS_iobuf|2|-1|1|23|pc|pc","freopen":"pS_iobuf|3|-1|1|24|pc|pc|pS_iobuf","fdopen":"pS_iobuf|2|-1|1|25|i|pc","fprintf":"i|2|0|0|27|pS_iobuf|pc","fputs":"i|2|-1|0|28|pc|pS_iobuf","fread":"i|4|-1|1|29|pc|i|i|pS_iobuf","fscanf":"i|2|0|1|31|pS_iobuf|pc","fwrite":"i|4|-1|1|32|pc|i|i|pS_iobuf","intss":"i|0|-1|1|33","printf":"i|1|0|0|35|pc","rewind":"i|1|-1|0|36|pS_iobuf","scanf":"i|1|0|1|38|pc","setbuf":"i|2|-1|0|39|pS_iobuf|pc","sprintf":"pc|2|0|1|41|pc|pc","sscanf":"i|2|0|1|43|pc|pc","ungetc":"i|2|-1|1|44|i|pS_iobuf","wdleng":"i|0|-1|1|45","_iob":"VpS_iobuf|0|-1|0|46","_ctype_":"Vpc|0|-1|0|47"}};
/* nm -g /lib/libc.a, nm -g /usr/lib/libm.a */
LIBC_NAMES=" __brk __checkhost __cleanup __ctype_ __doprnt __doscan __endhtent __exit __f_morefiles __filbuf __findiop __flsbuf __fwalk __gethtbyaddr __gethtbyname __gethtent __iob __longjmp __net_stayopen __proto_stayopen __pw_db __pw_file __pw_stayopen __res __res_close __serv_stayopen __sethtent __setjmp __sibuf __smallbuf __sobuf __strout __validuser _abort _abs _accept _access _acct _adjtime _alarm _alloca _alphasort _asctime _atof _atoi _atol _backref _bcmp _bcopy _bind _brk _bzero _calloc _cclass _cfree _chdir _chmod _chown _chroot _clearerr _close _closedir _closelog _conffile _connect _countbase _creat _crypt _ctime _dbm_close _dbm_delete _dbm_fetch _dbm_firstkey _dbm_forder _dbm_nextkey _dbm_open _dbm_store _dn_comp _dn_expand _dn_find _dn_skip _dup _dup2 _dysize _ecvt _encrypt _endfsent _endgrent _endhostent _endnetent _endprotoent _endpwent _endservent _endttyent _endusershell _errno _execl _execle _execlp _exect _execv _execve _execvp _exit _f_prealloc _fabs _fchmod _fchown _fclose _fcntl _fcvt _fdopen _fflush _ffs _fgetc _fgets _flock _fopen _fork _fp_query _fprintf _fputc _fputs _fread _free _freopen _frexp _fscanf _fseek _fstat _fsync _ftell _ftime _ftruncate _fwrite _gcvt _getchar _getdiskbyname _getdtablesize _getegid _getenv _geteuid _getfsent _getfsfile _getfsspec _getfstype _getgid _getgrent _getgrgid _getgrnam _getgroups _gethostbyaddr _gethostbyname _gethostid _gethostname _getitimer _getlogin _getlong _getnetbyaddr _getnetbyname _getnetent _getopt _getpagesize _getpass _getpeername _getpgrp _getpid _getppid _getpriority _getprotobyname _getprotobynumber _getprotoent _getpw _getpwent _getpwnam _getpwuid _getrlimit _getrusage _gets _getservbyname _getservbyport _getservent _getshort _getsockname _getsockopt _gettimeofday _getttyent _getttynam _getuid _getusershell _getw _getwd _gmtime _gtty _h_errno _htonl _htons _index _inet_addr _inet_lnaof _inet_makeaddr _inet_netof _inet_network _inet_ntoa _initgroups _initstate _insque _ioctl _isatty _kill _killpg _ldexp _link _listen _localtime _longjmp _longjmperror _lseek _lstat _malloc _memccpy _memchr _memcmp _memcpy _memset _mkdir _mknod _mkpwclear _mkpwunclear _mkstemp _mktemp _modf _moncontrol _monitor _monstartup _morecore _mount _nargs _nice _nlist _ns_addr _ns_ntoa _ntohl _ntohs _numctrs _opcodes _open _opendir _openlog _optarg _opterr _optind _optopt _p_cdname _p_class _p_query _p_rr _p_type _pause _pclose _perror _pipe _popen _printf _profil _psignal _ptrace _putchar _putlong _puts _putshort _putw _qsort _quota _rand _random _rcmd _rcodes _re_comp _re_exec _read _readdir _readlink _readv _realloc _realloc_srchlen _reboot _recv _recvfrom _recvmsg _remque _rename _res_init _res_mkquery _res_send _reset _rewind _rexec _rexecoptions _rindex _rmdir _rresvport _ruserok _ruserpass _sbrk _scandir _scanf _seekdir _select _send _sendmsg _sendto _setbuf _setbuffer _setegid _seteuid _setexit _setfsent _setgid _setgrent _setgroups _sethostent _sethostfile _sethostid _sethostname _setitimer _setjmp _setkey _setlinebuf _setlogmask _setnetent _setpgrp _setpriority _setprotoent _setpwent _setpwfile _setquota _setregid _setreuid _setrgid _setrlimit _setruid _setservent _setsockopt _setstate _settimeofday _setttyent _setuid _setusershell _shutdown _sigblock _siginterrupt _signal _sigpause _sigreturn _sigsetmask _sigstack _sigvec _sleep _socket _socketpair _sprintf _srand _srandom _sscanf _stat _strcat _strcatn _strchr _strcmp _strcmpn _strcpy _strcpyn _strcspn _strlen _strncat _strncmp _strncpy _strpbrk _strrchr _strspn _strtok _stty _swab _swapon _symlink _sync _sys_errlist _sys_nerr _sys_siglist _syscall _syslog _system _tell _telldir _time _times _timezone _tmpnam _truncate _ttyname _ttyslot _ualarm _umask _umount _ungetc _unlink _usleep _utime _utimes _vadvise _valloc _vfork _vhangup _vlimit _vtimes _wait _wait3 _write _writev ";
LIBM_NAMES=" _acos _acosh _asin _asinh _atan _atan2 _atanh _cabs _cbrt _ceil _copysign _cos _cosh _d_cbrt _d_sqrt _dcbrt_ _drem _erf _erfc _exp _exp__E _expm1 _finite _floor _hypot _infnan _j0 _j1 _jn _lgamma _log _log10 _log1p _log__L _logb _pow _rint _scalb _signgam _sin _sinh _sqrt _tan _tanh _y0 _y1 _yn _z_abs ";

var ERRS={1:'Not owner',2:'No such file or directory',3:'No such process',4:'Interrupted system call',5:'I/O error',6:'No such device or address',7:'Arg list too long',8:'Exec format error',9:'Bad file number',10:'No children',11:'No more processes',12:'Not enough memory',13:'Permission denied',14:'Bad address',17:'File exists',20:'Not a directory',21:'Is a directory',22:'Invalid argument',23:'File table overflow',24:'Too many open files',25:'Not a typewriter',28:'No space left on device',29:'Illegal seek',32:'Broken pipe',33:'Argument too large',34:'Result too large'};
function makeLib(R){
  var M=R.M,L={};
  function iob(i){return R.libData+IOB+20*i}
  var cnt=function(f){return M.R32(f)},setCnt=function(f,v){M.W32(f,v)},ptr=function(f){return M.R32(f+4)>>>0},setPtr=function(f,v){M.W32(f+4,v)},
      base=function(f){return M.R32(f+8)>>>0},setBase=function(f,v){M.W32(f+8,v)},bufsiz=function(f){return M.R32(f+12)},setBufsiz=function(f,v){M.W32(f+12,v)},
      flag=function(f){return M.RU16(f+16)},setFlag=function(f,v){M.W16(f+16,v)},fileno=function(f){return M.R8(f+18)};
  function errno(e){M.W32(R.libData+ERRNO,e);return -1}
  /* setjmp.s: the frame (12, where the caller's fp goes) and the place (20, its pc) in the jmp_buf. longjmp finds that frame among
     those still there, or calls longjmperror, which writes "longjmp botch" (and the string's NUL), and halts, which a user program
     may not: SIGILL */
  function setjmp(A){var b=A[0]>>>0;if(A.length>2){M.W32(b+12,A[1]|0);M.W32(b+20,A[2]|0)}else M.W32(b+12,0);return 0}
  /* a signal for this process (kill.2, sigvec.2): caught, its handler is called with the signal's number; ignored, nothing; else
     what each does by default: most end the program, some with a core; SIGKILL and SIGSTOP cannot be caught or ignored */
  R.deliver=function*(s){
    var h=s===9||s===17?0:R.sigs[s]>>>0;
    if(h===1)return;
    if(h===0){if(s===16||s===18||s===19||s===20||s===23||s===28)return;if(s===17||s===21||s===22)return;throw {sig:s}}
    yield* R.callp(h)([s,0,0]);
  };
  function longjmp(A){
    var b=A[0]>>>0,f=M.R32(b+12)|0;
    if(!f||!R.live[f]){R.wq.push([2,'longjmp botch\n']);throw SIG_ILL}
    throw {lj:f,n:M.R32(b+20)|0,v:A[1]|0};
  }
  /* system calls */
  function blksize(fd){var d=R.fds[fd];return !d?1024:d.kind==='tty'?1024:d.kind==='pipe'||d.kind==='out'||d.kind==='kpipe'?4096:8192}
  function isatty(fd){var d=R.fds[fd];return !!d&&d.kind==='tty'}
  function* read(fd,buf,n){
    var d=R.fds[fd];if(!d||!d.r)return errno(9);
    var s;
    if(d.kind==='tty'){
      if(!d.pend){var l=yield {read:true};if(l===null)return 0;d.pend=l+'\n'}
      s=d.pend.slice(0,n);d.pend=d.pend.slice(n);
    }else if(d.kind==='kpipe'){ /* a pipe from the program before it: it waits for what that writes, and an empty pipe no one writes is the end */
      var pb=d.pipe;
      while(!pb.data.length){if(!pb.writers)return 0;yield {pipe:pb,want:'r'}}
      s=pb.data.slice(0,Math.min(n,4096));pb.data=pb.data.slice(s.length); /* at most what a pipe holds, PIPSIZ */
    }else{s=d.data.slice(d.pos,d.pos+n);d.pos+=s.length}
    M.put(buf,s);return s.length;
  }
  function write(fd,buf,n){
    var d=R.fds[fd];if(!d||!d.w)return errno(9);
    var s=M.bytes(buf,n);
    if(d.kind==='tty'||d.kind==='out'){R.wq.push([fd,s]);return n}
    if(d.kind==='kpipe'){if(!d.pipe.readers)return epipe();d.pipe.data+=s;if(d.pipe.data.length>=4096)R.tk=0;return n} /* stdio's write: it takes all of it, and a full pipe stops the program at its next step until the reader takes some (fullPipe; the write system call waits, pwrite) */
    if(d.append)d.pos=d.data.length;
    d.data=d.data.slice(0,d.pos)+(d.pos>d.data.length?'\0'.repeat(d.pos-d.data.length):'')+s+d.data.slice(d.pos+s.length);d.pos+=s.length;d.dirty=true;
    return n;
  }
  function epipe(){ /* a write into a pipe no one reads: SIGPIPE, which kills unless it is caught or ignored, and EPIPE */
    var h=R.sigs[13]>>>0;
    if(!h)throw {sig:13};
    if(h!==1)R.pend=13;
    return errno(32);
  }
  function* pwrite(d,buf,n){ /* write(2) into a pipe to the next program: a pipe holds PIPSIZ (4096) bytes, and the writer waits for room */
    var pb=d.pipe,s=M.bytes(buf,n),off=0;
    for(;;){
      if(!pb.readers)return epipe(); /* even after part of it went in: sosend's EPIPE, with SIGPIPE */
      if(off>=s.length)return n;
      var room=4096-pb.data.length;
      if(room<=0){yield {pipe:pb,want:'w'};continue}
      var k=Math.min(room,s.length-off);pb.data+=s.slice(off,off+k);off+=k;
    }
  }
  R.closePipes=function(){R.fds.forEach(function(d,i){if(d&&d.kind==='kpipe')close(i)})};
  function freeFd(){for(var i=0;i<20;i++)if(!R.fds[i])return i;return -1}
  function open(path,mode){
    var n=P.named(path);
    if(!n)return errno(2);
    if(n.type==='d'){if(mode&3)return errno(21);var fd0=freeFd();if(fd0<0)return errno(24);R.fds[fd0]={kind:'file',r:true,data:'',pos:0};return fd0}
    var u=P.unread(n);if(u.prot&&!(mode&3))return errno(13);
    if((mode&3)&&!P.mayWrite(n))return errno(13);
    var fd=freeFd();if(fd<0)return errno(24);
    R.fds[fd]={kind:'file',path:path,node:n,r:(mode&3)!==1,w:(mode&3)!==0,data:u.prot?'':P.bytes(n),pos:0};
    return fd;
  }
  function creat(path){
    var n=P.named(path);
    if(n&&n.type==='d')return errno(21);
    if(!P.writeFile(path,[],false))return errno(13);
    var fd=freeFd();if(fd<0)return errno(24);
    R.fds[fd]={kind:'file',path:path,r:false,w:true,data:'',pos:0,dirty:true};
    return fd;
  }
  function close(fd){var d=R.fds[fd];if(!d)return errno(9);if(d.dirty)R.sync(d);if(d.kind==='kpipe'){if(d.r)d.pipe.readers--;if(d.w)d.pipe.writers--}R.fds[fd]=null;return 0}
  function lseek(fd,off,wh){var d=R.fds[fd];if(!d)return errno(9);if(d.kind!=='file')return errno(29);var p=wh===0?off:wh===1?d.pos+off:d.data.length+off;if(p<0)return errno(22);d.pos=p;return p}
  R.sync=function(d){if(d.path&&d.dirty){P.writeFile(d.path,P.lines(d.data),false);d.dirty=false}};
  /* malloc: power-of-two buckets, as gen/malloc.c's */
  var nextf=[];
  function malloc(n){
    n=n>>>0;var need=n+4,b=0,sz=8;while(sz<need){sz*=2;b++}
    if(!nextf[b]){
      var amt=Math.max(sz,1024),p=M.sbrk(0);if(p&7){M.sbrk(8-(p&7))}
      var at=M.sbrk(amt);if(at<0)return 0;
      for(var o=0;o+sz<=amt;o+=sz){M.W32(at+o,nextf[b]||0);nextf[b]=at+o}
    }
    var blk=nextf[b];nextf[b]=M.R32(blk)>>>0;M.W32(blk,0xff|(b<<8));return blk+4;
  }
  function free(a){a=a>>>0;if(!a)return;var h=M.R32(a-4);if((h&0xff)!==0xff)return;var b=(h>>8)&0xff;M.W32(a-4,nextf[b]||0);nextf[b]=a-4}
  function msize(a){var h=M.R32(a-4);return (8<<((h>>8)&0xff))-4}
  /* stdio: filbuf.c, flsbuf.c, fopen.c, fclose (flsbuf.c), findiop.c */
  function* filbuf(f){
    var fl=flag(f);
    if(fl&_IORW){fl|=_IOREAD;setFlag(f,fl)}
    if(!(fl&_IOREAD))return -1;
    if(fl&(_IOSTRG|_IOEOF))return -1;
    if(!base(f)){
      if(fl&_IONBF){setBase(f,R.libData+SMALLBUF+fileno(f))}
      else{var size=blksize(fileno(f)),b=malloc(size);if(!b){setFlag(f,fl|_IONBF);setBase(f,R.libData+SMALLBUF+fileno(f))}else{setBase(f,b);setFlag(f,flag(f)|_IOMYBUF);setBufsiz(f,size)}}
    }
    if(f===iob(0)){if(flag(iob(1))&_IOLBF)fflush(iob(1));if(flag(iob(2))&_IOLBF)fflush(iob(2))}
    var n=yield* read(fileno(f),base(f),(flag(f)&_IONBF)?1:bufsiz(f));
    setCnt(f,n);setPtr(f,base(f));
    var c=n-1;setCnt(f,c);
    if(c<0){if(c===-1){setFlag(f,flag(f)|_IOEOF);if(flag(f)&_IORW)setFlag(f,flag(f)&~_IOREAD)}else setFlag(f,flag(f)|_IOERR);setCnt(f,0);return -1}
    var p=ptr(f);setPtr(f,p+1);return M.RU8(p);
  }
  function flsbuf(c,f){
    c&=255;var fl=flag(f),n,rn,b;
    if(fl&_IORW){fl=(fl|_IOWRT)&~(_IOEOF|_IOREAD);setFlag(f,fl)}
    if(!(fl&_IOWRT))return -1;
    for(;;){
      fl=flag(f);
      if(fl&_IOLBF){
        b=base(f);var p=ptr(f);M.W8(p,c);p++;setPtr(f,p);
        if(p>=b+bufsiz(f)||c===10){rn=p-b;n=write(fileno(f),b,rn);setPtr(f,b);setCnt(f,0)}else rn=n=0;
      }else if(fl&_IONBF){
        var cb=R.libData+SMALLBUF+20;M.W8(cb,c);rn=1;n=write(fileno(f),cb,1);setCnt(f,0);
      }else{
        if(!(b=base(f))){
          var size=blksize(fileno(f)),nb=malloc(size);
          if(!nb){setFlag(f,fl|_IONBF);continue}
          setBase(f,nb);b=nb;setFlag(f,flag(f)|_IOMYBUF);setBufsiz(f,size);
          if(f===iob(1)&&isatty(1)){setFlag(f,flag(f)|_IOLBF);setPtr(f,nb);continue}
          rn=n=0;
        }else if((rn=n=ptr(f)-b)>0){setPtr(f,b);n=write(fileno(f),b,n)}
        setCnt(f,bufsiz(f)-1);M.W8(b,c);setPtr(f,b+1);
      }
      break;
    }
    if(rn!==n){setFlag(f,flag(f)|_IOERR);return -1}
    return c;
  }
  function fflush(f){
    var b,n;
    if((flag(f)&(_IONBF|_IOWRT))===_IOWRT&&(b=base(f))&&(n=ptr(f)-b)>0){
      setPtr(f,b);setCnt(f,(flag(f)&(_IOLBF|_IONBF))?0:bufsiz(f));
      if(write(fileno(f),b,n)!==n){setFlag(f,flag(f)|_IOERR);return -1}
    }
    return 0;
  }
  function putc(c,f){ /* the putc macro of stdio.h */
    var n=cnt(f)-1;setCnt(f,n);
    if(n>=0){var p=ptr(f);M.W8(p,c);setPtr(f,p+1);return c&255}
    if((flag(f)&_IOLBF)&&-n<bufsiz(f)){var q=ptr(f);M.W8(q,c);if((c&255)!==10){setPtr(f,q+1);return c&255}return flsbuf(M.RU8(q),f)}
    return flsbuf(c,f);
  }
  function* getc(f){var n=cnt(f)-1;setCnt(f,n);if(n>=0){var p=ptr(f);setPtr(f,p+1);return M.RU8(p)}return yield* filbuf(f)}
  function fclose(f){
    var r=-1;
    if(flag(f)&(_IOREAD|_IOWRT|_IORW)&&!(flag(f)&_IOSTRG)){
      r=flag(f)&_IONBF?0:fflush(f);
      if(close(fileno(f))<0)r=-1;
      if(flag(f)&_IOMYBUF)free(base(f));
    }
    setCnt(f,0);setBase(f,0);setPtr(f,0);setBufsiz(f,0);setFlag(f,0);M.W8(f+18,0);
    return r;
  }
  function findiop(){for(var i=0;i<NFILE;i++)if(!(flag(iob(i))&(_IOREAD|_IOWRT|_IORW)))return iob(i);return 0}
  function fopen(name,mode){
    var f=findiop();if(!f){errno(24);return 0}
    var rw=mode.charAt(1)==='+',fd;
    if(mode.charAt(0)==='w')fd=creat(name);
    else if(mode.charAt(0)==='a'){fd=open(name,rw?2:1);if(fd<0&&M.R32(R.libData+ERRNO)===2)fd=creat(name);if(fd>=0){R.fds[fd].append=true;lseek(fd,0,2)}}
    else if(mode.charAt(0)==='r')fd=open(name,rw?2:0);
    else return 0;
    if(fd<0)return 0;
    if(rw&&!R.fds[fd].r)R.fds[fd].r=true;
    setCnt(f,0);setFlag(f,rw?_IORW:mode.charAt(0)==='r'?_IOREAD:_IOWRT);M.W8(f+18,fd);setBase(f,0);setPtr(f,0);setBufsiz(f,0);
    return f;
  }
  function cleanup(){for(var i=0;i<NFILE;i++)fclose(iob(i))}
  R.cleanup=cleanup;
  function doexit(c){cleanup();throw new Exit(c)}
  /* exit's _cleanup, for a stream whose buffer goes into a pipe to the next program: its write is the write system call's (pwrite),
     which waits while the pipe is full, and a reader that goes away meanwhile gives SIGPIPE, whose handler runs before exit goes on */
  function* pipeCleanup(){
    for(var i=0;i<NFILE;i++){
      var f=iob(i),d=R.fds[fileno(f)],b,n;
      if(!d||d.kind!=='kpipe'||!d.w||(flag(f)&(_IONBF|_IOWRT|_IOSTRG))!==_IOWRT||!(b=base(f))||(n=ptr(f)-b)<=0)continue;
      setPtr(f,b);setCnt(f,(flag(f)&_IOLBF)?0:bufsiz(f));
      if((yield* pwrite(d,b,n))!==n)setFlag(f,flag(f)|_IOERR);
      if(R.pend){var ps=R.pend;R.pend=0;yield* R.deliver(ps)}
    }
  }
  function out(f,s){for(var i=0;i<s.length;i++)putc(s.charCodeAt(i),f)}
  function rstr(a,prec){var s='';for(var i=0;prec<0||i<prec;i++){var c=M.RU8(a+i);if(!c)break;s+=String.fromCharCode(c)}return s}
  function args(A,k){return function(){return A[k++]|0}}
  /* scanf: doscan.c */
  function* doscan(src,fmt,A,k){
    var n=0,i=0,c=yield* src.get(),eof=false,any=false;
    function* skipWS(){while(c===32||c===9||c===10||c===13||c===12||c===11)c=yield* src.get()}
    while(i<fmt.length){
      var fc=fmt.charAt(i++);
      if(/\s/.test(fc)){yield* skipWS();continue}
      if(fc!=='%'){if(c===fc.charCodeAt(0)){c=yield* src.get();continue}break}
      var supp=false,width=0,lng=false,sh=false;
      if(fmt.charAt(i)==='*'){supp=true;i++}
      while(/[0-9]/.test(fmt.charAt(i)))width=width*10+(+fmt.charAt(i++));
      if(fmt.charAt(i)==='l'){lng=true;i++}else if(fmt.charAt(i)==='h'){sh=true;i++}
      var cv=fmt.charAt(i++);
      if(cv==='%'){yield* skipWS();if(c===37){c=yield* src.get();continue}break}
      if(/[DOXEF]/.test(cv)){lng=true;cv=cv.toLowerCase()}
      if(cv!=='c'&&cv!=='[')yield* skipWS();
      if(c<0){eof=true;break}
      if(!width)width=cv==='c'?1:1e9;
      var s='';
      if(cv==='d'||cv==='o'||cv==='x'||cv==='u'){
        var base=cv==='o'?8:cv==='x'?16:10,re=base===16?/[0-9a-fA-F]/:base===8?/[0-7]/:/[0-9]/;
        if((c===45||c===43)&&width>0){s+=String.fromCharCode(c);c=yield* src.get();width--}
        if(base===16&&c===48&&width>0){s+='0';c=yield* src.get();width--;if((c===120||c===88)&&width>0){s='';c=yield* src.get();width--}}
        while(width>0&&c>=0&&re.test(String.fromCharCode(c))){s+=String.fromCharCode(c);c=yield* src.get();width--}
        if(!/[0-9a-fA-F]/.test(s))break;
        if(!supp){var v=parseInt(s,base)|0,a=A[k++]>>>0;if(sh)M.W16(a,v);else M.W32(a,v);n++}
        any=true;continue;
      }
      if(cv==='e'||cv==='f'||cv==='g'){
        var fre=/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d*)?$/;
        while(width>0&&c>=0){var t=s+String.fromCharCode(c);if(!fre.test(t)&&!/^[+-]?\.?$/.test(t)&&!/^[+-]?(\d+\.?\d*|\.\d+)[eE][+-]?$/.test(t))break;s=t;c=yield* src.get();width--}
        if(!/\d/.test(s))break;
        if(!supp){var fv=parseFloat(s),fa=A[k++]>>>0;if(lng)M.WD(fa,fv);else M.WF(fa,fv);n++}
        any=true;continue;
      }
      if(cv==='s'){
        while(width>0&&c>=0&&!(c===32||c===9||c===10||c===13||c===12||c===11)){s+=String.fromCharCode(c);c=yield* src.get();width--}
        if(!supp){M.wstr(A[k++]>>>0,s);n++}any=true;continue;
      }
      if(cv==='c'){
        while(width>0&&c>=0){s+=String.fromCharCode(c);width--;if(width>0)c=yield* src.get();else c=yield* src.get()}
        if(!s.length)break;
        if(!supp){M.put(A[k++]>>>0,s);n++}any=true;continue;
      }
      if(cv==='['){
        var neg=false,set='';if(fmt.charAt(i)==='^'){neg=true;i++}
        if(fmt.charAt(i)===']'){set+=']';i++}
        while(i<fmt.length&&fmt.charAt(i)!==']')set+=fmt.charAt(i++);i++;
        var inSet=function(ch){var x=String.fromCharCode(ch),hit=false;for(var j=0;j<set.length;j++){if(set.charAt(j+1)==='-'&&j+2<set.length){if(x>=set.charAt(j)&&x<=set.charAt(j+2))hit=true;j+=2}else if(set.charAt(j)===x)hit=true}return neg?!hit:hit};
        while(width>0&&c>=0&&inSet(c)){s+=String.fromCharCode(c);c=yield* src.get();width--}
        if(!s.length)break;
        if(!supp){M.wstr(A[k++]>>>0,s);n++}any=true;continue;
      }
      break;
    }
    src.unget(c);
    return eof&&!any&&n===0?-1:n;
  }
  function fileSrc(f){return {get:function*(){return yield* getc(f)},unget:function(c){ungetc(c,f)}}}
  function ungetc(c,f){if(c<0)return -1;if(flag(f)&_IOREAD&&ptr(f)>base(f)&&base(f)){setPtr(f,ptr(f)-1);M.W8(ptr(f),c);setCnt(f,cnt(f)+1);return c}if(!base(f))return -1;return -1}
  /* the routines */
  var D={
    printf:function*(A){out(iob(1),doprnt(M.str(A[0]>>>0),args(A,1),rstr));return flag(iob(1))&_IOERR?-1:0},
    fprintf:function*(A){var f=A[0]>>>0;if(!(flag(f)&_IOWRT)){if(flag(f)&_IORW)setFlag(f,flag(f)|_IOWRT);else return -1}out(f,doprnt(M.str(A[1]>>>0),args(A,2),rstr));return flag(f)&_IOERR?-1:0},
    sprintf:function*(A){var s=doprnt(M.str(A[1]>>>0),args(A,2),rstr);M.wstr(A[0]>>>0,s);return A[0]},
    putchar:function*(A){return putc(A[0],iob(1))},
    getchar:function*(){return yield* getc(iob(0))},
    fputc:function*(A){return putc(A[0],A[1]>>>0)},
    fgetc:function*(A){return yield* getc(A[0]>>>0)},
    _flsbuf:function*(A){return flsbuf(A[0],A[1]>>>0)},
    _filbuf:function*(A){return yield* filbuf(A[0]>>>0)},
    puts:function*(A){out(iob(1),M.str(A[0]>>>0)+'\n');return 10},
    fputs:function*(A){var f=A[1]>>>0;out(f,M.str(A[0]>>>0));return 0},
    gets:function*(A){var b=A[0]>>>0,p=b,c;for(;;){c=yield* getc(iob(0));if(c<0||c===10)break;M.W8(p++,c)}if(c<0&&p===b)return 0;M.W8(p,0);return b},
    fgets:function*(A){var b=A[0]>>>0,n=A[1]|0,f=A[2]>>>0,p=b,c=0;while(--n>0){c=yield* getc(f);if(c<0)break;M.W8(p++,c);if(c===10)break}if(c<0&&p===b)return 0;M.W8(p,0);return b},
    getw:function*(A){var w=0;for(var i=0;i<4;i++){var c=yield* getc(A[0]>>>0);if(c<0)return -1;w|=c<<(8*i)}return w},
    putw:function*(A){for(var i=0;i<4;i++)putc((A[0]>>(8*i))&255,A[1]>>>0);return A[0]},
    fflush:function*(A){return fflush(A[0]>>>0)},
    fopen:function*(A){return fopen(M.str(A[0]>>>0),M.str(A[1]>>>0))},
    freopen:function*(A){var f=A[2]>>>0;fclose(f);var g=fopen(M.str(A[0]>>>0),M.str(A[1]>>>0));if(!g)return 0;if(g!==f){M.CPY(f,g,20);setFlag(g,0)}return f},
    fdopen:function*(A){var f=findiop();if(!f)return 0;var m=M.str(A[1]>>>0);setCnt(f,0);M.W8(f+18,A[0]);setFlag(f,m.charAt(1)==='+'?_IORW:m.charAt(0)==='r'?_IOREAD:_IOWRT);return f},
    fclose:function*(A){return fclose(A[0]>>>0)},
    fread:function*(A){var p=A[0]>>>0,sz=A[1]|0,n=A[2]|0,f=A[3]>>>0,k;for(k=0;k<n;k++){for(var j=0;j<sz;j++){var c=yield* getc(f);if(c<0)return k;M.W8(p++,c)}}return n},
    fwrite:function*(A){var p=A[0]>>>0,sz=A[1]|0,n=A[2]|0,f=A[3]>>>0;for(var k=0;k<n;k++){for(var j=0;j<sz;j++)putc(M.RU8(p++),f);if(flag(f)&_IOERR)return k}return n},
    fseek:function*(A){var f=A[0]>>>0,off=A[1]|0,wh=A[2]|0;setFlag(f,flag(f)&~_IOEOF);if(flag(f)&_IOREAD){if(wh===1)off-=cnt(f);setCnt(f,0);setPtr(f,base(f))}else if(flag(f)&(_IOWRT|_IORW))fflush(f);return lseek(fileno(f),off,wh)<0?-1:0},
    ftell:function*(A){var f=A[0]>>>0,d=R.fds[fileno(f)];if(!d)return -1;var p=d.pos;if(flag(f)&_IOREAD)p-=cnt(f);else if(flag(f)&_IOWRT&&base(f))p+=ptr(f)-base(f);return p},
    rewind:function*(A){var f=A[0]>>>0;fflush(f);lseek(fileno(f),0,0);setCnt(f,0);setPtr(f,base(f));setFlag(f,flag(f)&~(_IOERR|_IOEOF));return 0},
    ungetc:function*(A){return ungetc(A[0],A[1]>>>0)},
    setbuf:function*(A){var f=A[0]>>>0,b=A[1]>>>0;if(base(f)&&(flag(f)&_IOMYBUF))free(base(f));setFlag(f,flag(f)&~(_IOMYBUF|_IONBF|_IOLBF));setBase(f,b);setPtr(f,b);if(!b)setFlag(f,flag(f)|_IONBF);else setBufsiz(f,1024);setCnt(f,0);return 0},
    setbuffer:function*(A){var f=A[0]>>>0,b=A[1]>>>0;setBase(f,b);setPtr(f,b);setBufsiz(f,A[2]|0);setCnt(f,0);if(!b)setFlag(f,flag(f)|_IONBF);return 0},
    setlinebuf:function*(A){var f=A[0]>>>0;setFlag(f,flag(f)|_IOLBF);return 0},
    clearerr:function*(A){var f=A[0]>>>0;setFlag(f,flag(f)&~(_IOERR|_IOEOF));return 0},
    scanf:function*(A){return yield* doscan(fileSrc(iob(0)),M.str(A[0]>>>0),A,1)},
    fscanf:function*(A){return yield* doscan(fileSrc(A[0]>>>0),M.str(A[1]>>>0),A,2)},
    sscanf:function*(A){var p=A[0]>>>0;return yield* doscan({get:function*(){var c=M.RU8(p);if(!c)return -1;p++;return c},unget:function(c){if(c>=0)p--}},M.str(A[1]>>>0),A,2)},
    exit:function*(A){yield* pipeCleanup();doexit(A[0]|0)},
    _exit:function*(A){throw new Exit(A[0]|0)},
    abort:function*(){throw SIG_ILL},
    malloc:function*(A){return malloc(A[0])},
    calloc:function*(A){var n=(A[0]>>>0)*(A[1]>>>0),p=malloc(n);for(var i=0;i<n;i++)M.W8(p+i,0);return p},
    realloc:function*(A){var o=A[0]>>>0,n=A[1]>>>0;if(!o)return malloc(n);var os=msize(o);if(n<=os)return o;var p=malloc(n);M.CPY(p,o,os);free(o);return p},
    free:function*(A){free(A[0]);return 0},cfree:function*(A){free(A[0]);return 0},
    sbrk:function*(A){return M.sbrk(A[0]|0)},brk:function*(A){var d=(A[0]>>>0)-M.sbrk(0);return M.sbrk(d)<0?-1:0},
    strcpy:function*(A){var d=A[0]>>>0,s=A[1]>>>0,i=0,c;do{c=M.RU8(s+i);M.W8(d+i,c);i++}while(c);return d},
    strncpy:function*(A){var d=A[0]>>>0,s=A[1]>>>0,n=A[2]|0,i=0,c=1;for(;i<n;i++){c=c?M.RU8(s+i):0;M.W8(d+i,c)}return d},
    strcat:function*(A){var d=A[0]>>>0,e=d;while(M.RU8(e))e++;var s=A[1]>>>0,i=0,c;do{c=M.RU8(s+i);M.W8(e+i,c);i++}while(c);return d},
    strncat:function*(A){var d=A[0]>>>0,e=d;while(M.RU8(e))e++;var s=A[1]>>>0,n=A[2]|0,i=0,c;while(i<n&&(c=M.RU8(s+i))){M.W8(e+i,c);i++}M.W8(e+i,0);return d},
    strcmp:function*(A){var a=A[0]>>>0,b=A[1]>>>0;for(var i=0;;i++){var x=M.R8(a+i),y=M.R8(b+i);if(x!==y)return x-y;if(!x)return 0}},
    strncmp:function*(A){var a=A[0]>>>0,b=A[1]>>>0,n=A[2]|0;for(var i=0;i<n;i++){var x=M.R8(a+i),y=M.R8(b+i);if(x!==y)return x-y;if(!x)return 0}return 0},
    strlen:function*(A){var a=A[0]>>>0,i=0;while(M.RU8(a+i))i++;return i},
    index:function*(A){var a=A[0]>>>0,c=A[1]&255;for(;;a++){var x=M.RU8(a);if(x===c)return a;if(!x)return 0}},
    rindex:function*(A){var a=A[0]>>>0,c=A[1]&255,r=0;for(;;a++){var x=M.RU8(a);if(x===c)r=a;if(!x)return r}},
    strspn:function*(A){var s=M.str(A[0]>>>0),t=M.str(A[1]>>>0),i=0;while(i<s.length&&t.indexOf(s.charAt(i))>=0)i++;return i},
    strcspn:function*(A){var s=M.str(A[0]>>>0),t=M.str(A[1]>>>0),i=0;while(i<s.length&&t.indexOf(s.charAt(i))<0)i++;return i},
    strpbrk:function*(A){var a=A[0]>>>0,t=M.str(A[1]>>>0);for(;;a++){var x=M.RU8(a);if(!x)return 0;if(t.indexOf(String.fromCharCode(x))>=0)return a}},
    strtok:function*(A){var t=M.str(A[1]>>>0),p=(A[0]>>>0)||R.tokp;if(!p)return 0;while(M.RU8(p)&&t.indexOf(String.fromCharCode(M.RU8(p)))>=0)p++;if(!M.RU8(p)){R.tokp=0;return 0}var s=p;while(M.RU8(p)&&t.indexOf(String.fromCharCode(M.RU8(p)))<0)p++;if(M.RU8(p)){M.W8(p,0);R.tokp=p+1}else R.tokp=0;return s},
    bcopy:function*(A){var s=A[0]>>>0,d=A[1]>>>0,n=A[2]|0,i;if(d<s)for(i=0;i<n;i++)M.W8(d+i,M.RU8(s+i));else for(i=n-1;i>=0;i--)M.W8(d+i,M.RU8(s+i));return 0},
    bzero:function*(A){for(var i=0;i<(A[1]|0);i++)M.W8((A[0]>>>0)+i,0);return 0},
    bcmp:function*(A){for(var i=0;i<(A[2]|0);i++)if(M.RU8((A[0]>>>0)+i)!==M.RU8((A[1]>>>0)+i))return 1;return 0},
    memcpy:function*(A){M.CPY(A[0]>>>0,A[1]>>>0,A[2]|0);return A[0]},
    memset:function*(A){for(var i=0;i<(A[2]|0);i++)M.W8((A[0]>>>0)+i,A[1]);return A[0]},
    memcmp:function*(A){for(var i=0;i<(A[2]|0);i++){var x=M.RU8((A[0]>>>0)+i),y=M.RU8((A[1]>>>0)+i);if(x!==y)return x-y}return 0},
    memchr:function*(A){for(var i=0;i<(A[2]|0);i++)if(M.RU8((A[0]>>>0)+i)===(A[1]&255))return (A[0]>>>0)+i;return 0},
    atoi:function*(A){var m=M.str(A[0]>>>0).match(/^[ \t\n]*([-+]?)(\d*)/),v=0;for(var i=0;i<m[2].length;i++)v=(Math.imul(v,10)+(m[2].charCodeAt(i)-48))|0;return m[1]==='-'?-v|0:v},
    abs:function*(A){var v=A[0]|0;return v<0?-v|0:v},
    atof:function*(A){var m=M.str(A[0]>>>0).match(/^\s*[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/);return m?parseFloat(m[0]):0},
    qsort:function*(A){
      var b=A[0]>>>0,n=A[1]|0,sz=A[2]|0,cmp=R.callp(A[3]>>>0),t=b;
      for(var i=1;i<n;i++)for(var j=i;j>0;j--){
        var x=b+(j-1)*sz,y=b+j*sz,r=yield* cmp([x,y]);
        if((r|0)<=0)break;
        for(var k=0;k<sz;k++){var c=M.RU8(x+k);M.W8(x+k,M.RU8(y+k));M.W8(y+k,c)}
      }
      void t;return 0;
    },
    rand:function*(){R.randx=(Math.imul(R.randx,1103515245)+12345)|0;return R.randx&0x7fffffff},
    srand:function*(A){R.randx=A[0]|0;return 0},
    random:function*(){return random()},
    srandom:function*(A){srandom(A[0]|0);return 0},
    time:function*(A){var t=Math.floor(P.now().getTime()/1000);if(A[0])M.W32(A[0]>>>0,t);return t},
    getpid:function*(){return R.pid},getppid:function*(){return R.pid-1},getuid:function*(){return 9},geteuid:function*(){return 9},getgid:function*(){return 20},getegid:function*(){return 20},
    sleep:function*(A){yield {sleep:(A[0]>>>0)*1000};return 0},
    isatty:function*(A){return isatty(A[0])?1:0},
    read:function*(A){return yield* read(A[0]|0,A[1]>>>0,A[2]|0)},
    write:function*(A){var d=R.fds[A[0]|0];if(d&&d.kind==='kpipe'&&d.w)return yield* pwrite(d,A[1]>>>0,A[2]|0);return write(A[0]|0,A[1]>>>0,A[2]|0)},
    open:function*(A){return open(M.str(A[0]>>>0),A[1]|0)},
    creat:function*(A){return creat(M.str(A[0]>>>0))},
    close:function*(A){return close(A[0]|0)},
    lseek:function*(A){return lseek(A[0]|0,A[1]|0,A[2]|0)},
    unlink:function*(A){var p=M.str(A[0]>>>0),n=P.named(p);if(!n)return errno(2);if(n.type==='d')return errno(1);P.unlink(P.norm(p));return 0},
    getenv:function*(A){var k=M.str(A[0]>>>0),e=R.envAddr;for(var a;(a=M.R32(e)>>>0);e+=4){var s=M.str(a);if(s.indexOf(k+'=')===0)return a+k.length+1}return 0},
    system:function*(A){var r=yield {system:M.str(A[0]>>>0)};return r|0},
    signal:function*(A){var s=A[0]|0,old=R.sigs[s]||0;R.sigs[s]=A[1]>>>0;return old},
    alarm:function*(A){var left=R.alarmAt?Math.max(0,Math.ceil((R.alarmAt-R.vt)/1000)):0;R.alarmAt=(A[0]>>>0)?R.vt+(A[0]>>>0)*1000:0;return left},
    pause:function*(){yield {read:true,pause:true};return errno(4)},
    kill:function*(A){var pid=A[0]|0,s=A[1]|0;if(s<0||s>31)return errno(22);if(pid!==R.pid&&pid!==0&&pid!==-1)return errno(pid>0?3:1);if(s)yield* R.deliver(s);return 0},
    perror:function*(A){var e=M.R32(R.libData+ERRNO),s=A[0]?M.str(A[0]>>>0):'';var t=(s?s+': ':'')+(ERRS[e]||'Error '+e)+'\n';R.wq.push([2,t]);return 0},
    setjmp:function*(A){return setjmp(A)},_setjmp:function*(A){return setjmp(A)},
    longjmp:function*(A){return longjmp(A)},_longjmp:function*(A){return longjmp(A)},
    ctime:function*(A){var t=M.R32(A[0]>>>0)>>>0;var s=ctimeOf(t);var b=R.ctimeBuf||(R.ctimeBuf=malloc(32));M.wstr(b,s);return b},
    fabs:function*(A){return Math.abs(M.W2D(A[0],A[1]))},
    ecvt:function*(){return 0},fcvt:function*(){return 0},gcvt:function*(){return 0},
    ldexp:function*(A){return M.FC(M.W2D(A[0],A[1])*Math.pow(2,A[2]|0))},
    modf:function*(A){var x=M.W2D(A[0],A[1]),i=x<0?Math.ceil(x):Math.floor(x);M.WD(A[2]>>>0,i);return x-i},
    frexp:function*(A){var x=M.W2D(A[0],A[1]);if(!x){M.W32(A[2]>>>0,0);return 0}var e=Math.floor(Math.log2(Math.abs(x)))+1,m=x/Math.pow(2,e);if(Math.abs(m)>=1){m/=2;e++}M.W32(A[2]>>>0,e);return m},
    nargs:function*(A){return A.length},
    sys_nerr:null
  };
  /* random.c: the additive feedback generator, degree 31, as srandom(1) leaves it */
  var rs=[],fp=3,rp=0;
  function srandom(x){rs[0]=x|0;for(var i=1;i<31;i++)rs[i]=(Math.imul(1103515245,rs[i-1])+12345)|0;fp=3;rp=0;for(var j=0;j<310;j++)random()}
  function random(){rs[fp]=(rs[fp]+rs[rp])|0;var i=(rs[fp]>>>1)&0x7fffffff;if(++fp>=31){fp=0;++rp}else if(++rp>=31)rp=0;return i}
  srandom(1);
  /* libm */
  var MF={sqrt:function(x){if(x<0)return 0;return Math.sqrt(x)},sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,exp:Math.exp,log:function(x){return x<=0?-FMAX*0.99:Math.log(x)},log10:function(x){return x<=0?-FMAX*0.99:Math.log10(x)},
    floor:Math.floor,ceil:Math.ceil,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,cbrt:Math.cbrt,rint:function(x){var r=Math.round(x);if(Math.abs(x%1)===0.5&&r%2)r-=1;return r},asinh:Math.asinh,acosh:Math.acosh,atanh:Math.atanh,expm1:Math.expm1,log1p:Math.log1p};
  Object.keys(MF).forEach(function(k){D[k]=function*(A){var r=MF[k](M.W2D(A[0],A[1]));return isFinite(r)?M.FC(r):FMAX*0.99}});
  D.pow=function*(A){var r=Math.pow(M.W2D(A[0],A[1]),M.W2D(A[2],A[3]));return isFinite(r)&&r===r?M.FC(r):FMAX*0.99};
  D.atan2=function*(A){return Math.atan2(M.W2D(A[0],A[1]),M.W2D(A[2],A[3]))};
  D.hypot=function*(A){return M.FC(Math.hypot(M.W2D(A[0],A[1]),M.W2D(A[2],A[3])))};
  D.copysign=function*(A){var x=Math.abs(M.W2D(A[0],A[1]));return M.W2D(A[2],A[3])<0?-x:x};
  D.drem=function*(A){var x=M.W2D(A[0],A[1]),y=M.W2D(A[2],A[3]);return x-Math.round(x/y)*y};
  D.finite=function*(){return 1};
  Object.keys(D).forEach(function(k){if(D[k]){var f=D[k];L[k]=function*(A){var r=yield* f(A);R.r0=r;return r}}});
  L._iobAddr=iob;L.putc=putc;
  return L;
}
function ctimeOf(t){return P.dateLine(new Date(t*1000))+'\n'} /* ctime(3) */
/* which routines return a double (for a caller who thinks otherwise) */
'sqrt sin cos tan asin acos atan atan2 exp log log10 pow floor ceil fabs sinh cosh tanh hypot cbrt rint asinh acosh atanh expm1 log1p copysign drem atof ldexp modf frexp'.split(' ').forEach(function(k){LIBRT[k]='d'});

/* ---------- running an a.out: crt0 calls exit(main(argc, argv, environ)); csh reports how it ended ---------- */
var UNITS=new Map();
function compileCached(src,name,opts){
  var k=hashOf(src)+'/'+name;
  if(UNITS.has(k))return UNITS.get(k);
  var r=ccom(src,Object.assign({name:name,w:true},opts||{}));
  UNITS.set(k,r);return r;
}
/* csh's words for a death by each signal (sh.init.c mesg), and those that leave a core */
var SIGSAY={1:'Hangup',3:'Quit',4:'Illegal instruction',5:'Trace/BPT trap',6:'IOT trap',7:'EMT trap',8:'Floating exception',9:'Killed',10:'Bus error',11:'Segmentation fault',12:'Bad system call',14:'Alarm clock',15:'Terminated',24:'Cputime limit exceeded',25:'Filesize limit exceeded',26:'Virtual timer expired',27:'Profiling timer expired',30:'User defined signal 1',31:'User defined signal 2'};
var SIGCORE={3:1,4:1,5:1,6:1,7:1,8:1,10:1,11:1,12:1};
function clock(){return typeof performance!=='undefined'&&performance.now?performance.now():Date.now()} /* the time an alarm runs by: the machine's own, not its clock's date */
function runC(obj,w,node){
  var units=[];
  (obj.mods||[]).forEach(function(m){if(typeof m.src==='string')units.push(compileCached(m.src,m.name).unit)});
  if(!units.some(function(u){return u.funcs.some(function(f){return f.name==='main'&&f.sym.cls!=='static'})})){P.status(0);return}
  var fnAddr=Object.create(null),ta=0x40;
  units.forEach(function(u,ui){u.funcs.forEach(function(F){var k=F.sym.cls==='static'?'s'+ui+'_'+F.name:F.name;if(fnAddr[k]===undefined){fnAddr[k]=ta;ta+=16+F.body.list.length*8}})});
  var textSize=Math.max(obj.text||1024,ta+1024);
  var libNames=(LIBC_NAMES+LIBM_NAMES).trim().split(/\s+/).map(function(x){return x.slice(1)});
  libNames.forEach(function(n,i){if(LIBADDR[n]===undefined)LIBADDR[n]=ta+16*i});
  var G=genProgram(units,{fnAddr:fnAddr,textSize:textSize});
  /* ccom sizes a variable in bits, in an int: one of 2^28 bytes or more wraps (char a[2000000000]: .comm _a,-147483648), ld then
     leaves the bss empty, and the program faults at once (Segmentation fault, status 139, on 4.3BSD) */
  if(units.some(function(u){return u.globals.some(function(s){return !isFn(s.t)&&s.cls!=='extern'&&s.cls!=='typedef'&&tsize(s.t)*8>0x7fffffff})})){
    var cored=P.writeFile('core',[],false);
    if(cored){var cn=P.named('core');if(cn){delete cn.body;cn.bin=true;cn.size=4096;cn.mode='-rw-r--r--'}}
    P.typeLine('Segmentation fault'+(cored?' (core dumped)':''),'err');P.queue(function(){P.status(139)});return;
  }
  /* exec's chksize: data and bss over the data limit (datasize 6144 kbytes) fail with ENOMEM, and csh's texec says so (Perror) */
  if(Math.ceil((G.bssEnd-G.dataStart)/1024)*1024>6*1024*1024){P.typeLine(w[0]+': Not enough memory','err');P.status(1);return}
  var M=Mem(G.dataStart,G.bssEnd),R={M:M,fds:[],wq:[],sigs:{},fid:0,live:{},vt:0,away:0,randx:1,pid:100+(P.hash?P.hash(String(Date.now()),900):Math.floor(Math.random()*900)),r0:128,libData:G.libData,tk:0};
  var mk;
  try{mk=new Function('M','L','R',G.src)}catch(e){console.error(e,G.src);P.typeLine('Illegal instruction (core dumped)','err');P.status(132);return}
  G.init.forEach(function(x){var k=x[0];if(k===1)M.W8(x[1],x[2]);else if(k===2)M.W16(x[1],x[2]);else if(k===4)M.W32(x[1],x[2]);else if(k==='f')M.WF(x[1],x[2]);else if(k==='d')M.WD(x[1],x[2])});
  var ld=G.libData;
  M.W16(ld+IOB+16,_IOREAD);M.W8(ld+IOB+18,0);M.W16(ld+IOB+36,_IOWRT);M.W8(ld+IOB+38,1);M.W16(ld+IOB+56,_IOWRT|_IONBF);M.W8(ld+IOB+58,2);
  CTYPE_TAB.forEach(function(v,i){M.W8(ld+CTYPE+i,v)});
  /* the descriptors: the terminal, the pipe or file given with <, the pipe or file > goes to */
  var S=P.stdin(),piped=P.piped();
  /* a program whose output goes straight into another C a.out runs with it, joined by a pipe (pout) as csh's and sh's pipelines join them;
     the one before it, if it is one, hands over the pipe it writes into (GRP) */
  var held=P.pipeHeld?P.pipeHeld():null,GRP=held&&!held.x.grp.over?held.x:null,nx=P.pipeNext?P.pipeNext():null,pout=nx&&cProg(nx.words[0])?{data:'',readers:1,writers:1}:null;
  R.fds[0]=GRP?{kind:'kpipe',r:true,pipe:GRP.pb}:S?{kind:'pipe',r:true,data:P.joined(S),pos:0}:{kind:'tty',r:true};
  R.fds[1]=pout?{kind:'kpipe',w:true,pipe:pout}:piped?{kind:'out',w:true}:{kind:'tty',w:true};
  var piped0=piped;if(pout)piped=false;
  var me={R:R,grp:null,state:'ready',h:null}; /* this program as one of a pipeline's (bsdGroup) */
  R.fds[2]={kind:'tty',w:true};
  var L=makeLib(R);
  libNames.forEach(function(n){if(!L[n])L[n]=function*(){R.r0=0;return 0}});
  var byAddr=Object.create(null);
  M.CALLP=function(a){return R.callp(a)};
  var prog=mk(M,L,R);
  prog.fns.forEach(function(x){byAddr[x[0]]=x[1]});
  libNames.forEach(function(n){byAddr[LIBADDR[n]]=L[n]});
  R.callp=function(a){var f=byAddr[a>>>0];if(!f)throw a>>>0<G.dataStart?SIG_ILL:SIG_SEGV;return f};
  /* argv and the environment, at the top of the stack */
  var argv=w.slice(),env=Object.keys(P.env).filter(function(k){return P.env[k]!=null}).map(function(k){return k+'='+P.env[k]});
  var sp=USRSTACK,strs=[];
  argv.concat(env).forEach(function(s){sp-=s.length+1;M.wstr(sp,s);strs.push(sp)});
  sp&=~3;
  var nA=argv.length,vec=sp-4*(strs.length+3);
  M.W32(vec,nA);for(var i=0;i<nA;i++)M.W32(vec+4+4*i,strs[i]);M.W32(vec+4+4*nA,0);
  var ep=vec+8+4*nA;for(var j=0;j<env.length;j++)M.W32(ep+4*j,strs[nA+j]);M.W32(ep+4*env.length,0);
  M.W32(ld+ENVIRON,ep);R.envAddr=ep;
  R.sp=vec;R.slim=M.SLO+16384;
  function* crt0(){var r=yield* prog.main([nA,vec+4,ep]);yield* L.exit([r|0])}
  var gen=crt0(),input,part={1:'',2:''},minSp=vec;
  function flush(asPrompt){
    var q=R.wq;R.wq=[];
    q.forEach(function(c){
      var fd=c[0],s=part[fd]+c[1],ls=s.split('\n');part[fd]=ls.pop();
      if(fd===2&&part[1]&&!piped){P.say(open(part[1]));part[1]=''}
      if(!ls.length)return;
      if(fd===1)P.say(ls);else ls.forEach(function(l){P.typeLine(l,'err')});
    });
    if(asPrompt){var p=piped?'':part[1];if(!piped)part[1]='';return p}
    return '';
  }
  function flushAll(){flush();if(part[1]){P.say(open(part[1]));part[1]=''}if(part[2]){P.say(open(part[2]));part[2]=''}}
  function syncFiles(){R.fds.forEach(function(d){if(d&&d.dirty)R.sync(d)})}
  function finish(e){
    if(!me.grp)RUNNING=null;syncFiles();
    if(e instanceof Exit){flushAll();var c=e.code|0;if(me.grp){gone({code:((c&255)<<24)>>24,sig:0});return}P.queue(function(){P.status(((c&255)<<24)>>24)});return}
    var sig=e&&e.sig,over=false;
    if(!sig){if(e instanceof RangeError){sig=11;over=true}else{console.error(e);sig=4}}
    flush();if(part[1]&&!piped){P.say(open(part[1]));part[1]=''}
    if(sig===2){if(me.grp){gone({code:1,sig:2});return}P.queue(function(){P.status(1)});return} /* SIGINT: csh says nothing, and leaves 1 */
    var cored=false;
    if(SIGCORE[sig]){
      var data=Math.ceil((M.brk()-G.dataStart)/1024)*1024,stack=over?STKLIM:Math.max(5120,Math.ceil((USRSTACK-minSp+4096)/1024)*1024);
      cored=P.writeFile('core',[],false);
      if(cored){var cn=P.named('core');if(cn){delete cn.body;cn.bin=true;cn.size=3072+data+stack;cn.mode='-rw-r--r--'}}
    }
    if(me.grp){gone({code:128+sig,sig:sig,say:SIGSAY[sig]?SIGSAY[sig]+(cored?' (core dumped)':''):''});return} /* its shell says it once the pipeline is over */
    if(SIGSAY[sig])P.typeLine(SIGSAY[sig]+(cored?' (core dumped)':''),'err');
    P.queue(function(){P.status(128+sig)});
  }
  /* a signal that comes while the program runs (alarm's SIGALRM, ^C at a read): its handler is called where the program is, and then
     the program goes on; a read it interrupted starts again, as 4.2BSD's signals restart it (again: what the program was waiting for) */
  function* sigWrap(g,s,again,first){
    if(s)yield* R.deliver(s);
    var inp=first,r;
    if(again)inp=yield again;
    for(;;){r=g.next(inp);if(r.done)return r.value;inp=yield r.value}
  }
  function intTrap(){var h=R.sigs[2]>>>0;return h!==0} /* SIGINT caught or ignored: the program takes ^C at a read */
  function fullPipe(){ /* a pipe this program writes that holds PIPSIZ (4096) bytes or more, which the program waits on */
    for(var i=0;i<R.fds.length;i++){var d=R.fds[i];if(d&&d.kind==='kpipe'&&d.w&&d.pipe.readers&&d.pipe.data.length>=4096)return d.pipe}
    return null;
  }
  function step(){
    if(me.state==='done')return;
    if(R.intr){RUNNING=null;syncFiles();P.status(1);return}
    if(piped&&P.statusNow()===141){finish({sig:13});return} /* a write met a reader that has gone: SIGPIPE, which csh does not report */
    var t0=Date.now(),c0=clock(),r,n=0;
    if(R.away){R.vt+=Math.max(0,c0-R.away);R.away=0} /* the time it waited for a line */
    for(;;){
      if(R.alarmAt&&R.vt>=R.alarmAt){R.alarmAt=0;gen=sigWrap(gen,14,null,input);input=undefined}
      if(R.pend){var ps=R.pend;R.pend=0;gen=sigWrap(gen,ps,null,input);input=undefined} /* a ^C it catches, which came while it computed */
      R.tk=4000;
      try{r=gen.next(input);input=undefined}
      catch(e){finish(e);return}
      if(R.sp<minSp)minSp=R.sp;
      if(r.done){finish(new Exit(0));return}
      var v=r.value;
      if(v&&v.pipe){flush();syncFiles();me.state='blocked';me.pb=v.pipe;me.want=v.want;return} /* its pipe is empty, or full: it waits for the program at its other end */
      var kp=!v&&me.grp&&fullPipe();if(kp){flush();syncFiles();me.state='blocked';me.pb=kp;me.want='w';return} /* stdio filled a pipe: it waits until the reader has taken some */
      if(v&&v.read){
        var pr=flush(true);syncFiles();
        if(v.pause&&R.alarmAt){var wt=Math.max(0,R.alarmAt-R.vt);R.vt=R.alarmAt;wait(wt);return} /* pause: until the alarm */
        R.away=clock();me.state='ask';
        P.ask(pr,function(l){
          if(me.state==='done')return;
          if(l===P.INT&&intTrap()){var ign=R.sigs[2]>>>0===1;gen=sigWrap(gen,ign?0:2,ign||!v.pause?v:null);resume();return}
          if(v.pause&&l!==null&&l!==P.INT){var d=R.fds[0];if(d&&d.kind==='tty')d.pend=(d.pend||'')+l+'\n';gen=sigWrap(gen,0,v);resume();return} /* typed ahead: pause goes on */
          input=l===null||l===P.INT?null:String(l);resume();
        },intTrap());
        return;
      }
      if(v&&v.sleep){flush();R.vt+=v.sleep;wait(v.sleep);return}
      if(v&&v.system){
        flushAll();
        var cmdl=v.system;
        me.state='ask';P.capture(cmdl,null,function(out){P.say(out);input=0;resume()});
        return;
      }
      if(Date.now()-t0>30||++n>60)break;
    }
    flush();syncFiles();
    if(!piped&&(part[1]||part[2])){var pf=part[1]?1:2;P.say(open(part[pf]));part[pf]=''} /* what it has written of a line so far is on the glass already, as it computes on (a ^C handler's write(1, "x", 1)) */
    R.vt+=Math.max(4,clock()-c0); /* the machine's own time, which alarm counts in: what it ran, and what it slept */
    wait(4);
  }
  /* the next step after ms: the wait is a step of its own, so the program's next step comes after it and not at once (a step queued
     from a step runs as soon as this one returns, before a sleep it returns is over), and ^C and the page get their turn between */
  function wait(ms){if(me.grp){me.grp.wait(me,ms);return}P.queue(function(){return P.sleep(ms)});P.queue(step)}
  function gone(res){R.closePipes();me.grp.exited(me,res)} /* its end of each pipe closes, and the pipeline goes on without it */
  function resume(){if(!me.grp){P.queue(step);return}if(me.state!=='done'){me.state='ready';me.grp.kick()}}
  me.step=step;
  me.kill=function(){R.intr=true;syncFiles();gone({code:1,sig:2,intr:true})}; /* ^C */
  me.catches=function(){return (R.sigs[2]>>>0)!==0};
  me.interrupt=function(t){if(!t&&(R.sigs[2]>>>0)!==1&&me.state!=='ask')R.pend=2}; /* caught while it computes: its handler runs where it is (at a read, the read takes it) */
  var grp=GRP?GRP.grp:pout?bsdGroup():null;
  if(pout){me.h=P.pipeHold({grp:grp,pb:pout});if(!me.h){R.fds[1]=piped0?{kind:'out',w:true}:{kind:'tty',w:true};piped=piped0;pout=null;if(!GRP)grp=null}}
  if(!grp){
    RUNNING=R;
    if(piped)P.status(0); /* so that a SIGPIPE before this program is not taken for its own */
    P.queue(step);return;
  }
  me.grp=grp;grp.progs.push(me);
  if(pout){me.h.lost=function(){pout.readers=0;grp.alone=true;RUNNING=grp;grp.kick()};return} /* it starts with the next program */
  if(piped)P.status(0);
  RUNNING=grp;grp.kick();
}
function cProg(word){ /* the a.out a command's name finds, when it is a C program that runs here */
  var n=P.bsdAout&&P.bsdAout.find(word);
  if(!n||!/^...[xs]/.test(P.modeOf(n)))return false;
  var o=P.bsdAout.obj(n);return !!o&&o.kind==='aout'&&o.lang==='c';
}
/* the programs of a pipeline of C a.outs, run together (P.pipeGroup). Once all have ended the shell says how each that a signal ended
   died (sh: another than the last with its process id, and a newline after each, as its await() does) and takes the status: sh the first
   that is not 0, in the order they ended; csh the last that is not 0, in the pipeline's order (pjwait) */
function bsdGroup(){
  var g=P.pipeGroup(function(order,alone){
    if(RUNNING===g)RUNNING=null;
    if(order.some(function(p){return p.res.intr})){if(!alone)P.queue(function(){P.status(1)},true);return} /* ^C: as for one program */
    var sh=!!(P.bourne&&P.bourne.sh&&P.bourne.sh()),last=g.progs[g.progs.length-1],rc=0;
    order.forEach(function(p){
      var r=p.res;
      if(r.sig){if(r.say)P.typeLine((sh&&p!==last?p.R.pid+' ':'')+r.say,'err');else if(sh)P.typeLine('','err')}
      if(sh&&!rc)rc=r.code;
    });
    if(!sh)g.progs.forEach(function(p){if(p.res.code)rc=p.res.code});
    if(!alone)P.queue(function(){P.status(rc)});
  });
  return g;
}
P.bsdRun=P.bsdRun||{};
/* ^C: the program dies of SIGINT, and csh, which says nothing for it, leaves 1 in $status (as the real one does after ^C) */
var RUNNING=null,I0=P.onInterrupt;
P.onInterrupt=function(t){ /* t: at a read that takes ^C, which a program that catches or ignores SIGINT does */
  if(RUNNING&&RUNNING.progs){ /* a pipeline of them (bsdGroup) */
    var g=RUNNING,goes=g.intr(t);
    if(!t)return goes?{says:'^C',fresh:true,take:true}:{says:'^C',fresh:true,same:!P.bourne.v7sh()};
    return I0?I0(t):null;
  }
  if(RUNNING&&!t){
    var h=RUNNING.sigs[2]>>>0;
    if(h){if(h!==1)RUNNING.pend=2;return {says:'^C',fresh:true,take:true}} /* caught while it computes: the handler runs where the program is, and it goes on (ignored: only the echo); the real 4.3BSD shows ^Ccaught on one line */
    RUNNING.intr=true;RUNNING=null;P.queue(function(){P.status(1)},true);
    return {says:'^C',fresh:true,same:!P.bourne.v7sh()}; /* the echo at the start of a line after a whole one, and csh's prompt straight after it: ^C% (at a read too, after what was typed) */
  }
  if(RUNNING&&!(t&&(RUNNING.sigs[2]>>>0)!==0)){RUNNING.intr=true;RUNNING=null;P.queue(function(){P.status(1)},true)}
  return I0?I0(t):null;
};
P.bsdRun.c=runC;
/* the a.out command: what csh does with a file a command's name finds (sh.exec.c): no file, Command not found.; no x in its
   mode (an s there is set-user-id with x: a setuid program runs, -rwsr-xr-x), Permission denied.; an object file whose header is a .o's, run as it is (it faults at once); a file of no known magic
   number is a shell script, run by sh (an empty one does nothing) */
P.command({names:['a.out'],hidden:true,noHelpFlag:true,run:function(a,raw,w){
  var word=w&&w[0]||'a.out',n=P.bsdAout.find(word);
  if(!n){P.typeLine(word+': Command not found.','err');P.status(1);return}
  if(!/^...[xs]/.test(P.modeOf(n))&&!(P.isRoot&&P.isRoot()&&/[xst]/.test(P.modeOf(n)))){P.typeLine(word+': Permission denied.','err');P.status(1);return}
  var o=P.bsdAout.obj(n);
  if(!o){
    if(n.bin){P.typeLine(word+': Permission denied.','err');P.status(1);return}
    var T=P.text(P.unread(n));
    if(!T.length){P.status(0);return}
    P.runScript(T,[word].concat(a));return;
  }
  if(o.kind==='aout'&&P.bsdRun[o.lang]){P.bsdRun[o.lang](o,[word].concat(a),n);return}
  /* a .o, or an a.out of something not runnable here: an OMAGIC image with no entry, which faults */
  var cored=P.writeFile('core',[],false);
  if(cored){var cn=P.named('core');if(cn){delete cn.body;cn.bin=true;cn.size=4096;cn.mode='-rw-r--r--'}}
  P.typeLine('Segmentation fault'+(cored?' (core dumped)':''),'err');P.queue(function(){P.status(139)});
}});

/* ---------- ccom's second half, cc -S: VAX assembly language as /lib/ccom writes it. The declarations and functions, in the
   source's order, go to pcc.js, which builds pcc's trees from each expression's source form and generates code from them as pcc's
   first and second passes do (lib/mip, lib/pcc: trees.c, optim.c, local.c, code.c, cgram.y's actions; reader.c, order.c, match.c,
   allo.c, local2.c and table.c). A function it cannot lay out is laid out by fn() below, pcc's layout for the common shapes: each
   function starts .word Lmask and jumps to its prologue at the end (subl2 for the frame), which jumps back; locals from -4(fp)
   down, parameters from 4(ap), register variables from r11. as reads it back: what each line assembles to, and so how big an
   object is ---------- */
function vaxAsm(unit,opt){ /* opt.p: cc -p, each function counting its calls through mcount; opt.g: cc -g's stabs, opt.name the source's name */
  var o=[],lab=10,pend=[],lab2=100000;
  function gl(){return ++lab}
  function gl2(){return --lab2} /* the second pass's own labels (&&, || and ?: in an expression), from 99999 down */
  function E(s){o.push(s)}
  function I(op,a){E('\t'+op+(a?'\t'+a:''))}
  function sname(s){return '_'+s.name}
  function asciz(b){var s='';b.forEach(function(c){s+=c===34?'\\"':c===92?'\\\\':c>=32&&c<127?String.fromCharCode(c):'\\'+c.toString(8)});return s}
  if(opt&&opt.g)E('\t.stabs\t"'+(opt.name||unit.file||'')+'",0144,0,0,LL0'); /* cc -g: the source file (N_SO) */
  E('LL0:');E('\t.data');
  var strLab={};
  var PC=P.bsdPcc?P.bsdPcc({gl:gl,E:E,T:T,tptr:tptr,tarr:tarr,tfn:tfn,tsize:tsize,talign:talign,isFn:isFn,isArr:isArr,strs:unit.strs,prof:!!(opt&&opt.p),g:!!(opt&&opt.g),toks:unit.toks,dataInit:function(t,v){dataInit(t,v)}}):null;
  if(PC&&unit.top){ /* pcc's order: each declaration and function where the source has it */
    unit.top.forEach(function(it){
      if(it.sd||it.ed||it.td){PC.stabTop(it);return} /* a structure's or a typedef's stab (cc -g) */
      if(it.F){var o0=o.length,l0=lab,l2=lab2;if(PC.fn(it.F,it.F.isNew)!==true){o.length=o0;lab=l0;lab2=l2;fn(it.F)}return}
      PC.glob(it);
    });
    return o.join('\n')+'\n';
  }
  unit.globals.forEach(function(s){
    if(isFn(s.t)||s.cls==='typedef'||s.cls==='x')return;
    if(s.cls==='extern'){if(!s.implicit&&s.lev===0)gl();return} /* pcc numbers a declared extern too (an unused extern int errno; moves the labels after it on by one) */
    if(s.lev>0)return;
    if(s.cls==='common'){gl();I('.comm',sname(s)+','+(Math.max(tsize(s.t),1)*8|0)/8);return} /* the size in bits, an int, wraps past 2^28 bytes */
    if(s.cls==='static'){gl();if(!s.init)gl()} /* and an uninitialized static twice */
    if(s.init){
      var al=talign(s.t)>=4?2:talign(s.t)===2?1:0;
      if(al)I('.align',String(al));
      if(s.cls!=='static')I('.globl',sname(s));
      E(sname(s)+':');
      dataInit(s.t,s.init);
      return;
    }
    if(s.cls==='static'){I('.lcomm',sname(s)+','+Math.max(tsize(s.t),1))}
  });
  function dataInit(t,v){
    if(v.str){var b=v.str.slice(0,v.n);while(b.length<v.n)b.push(0);I('.ascii','"'+asciz(b)+'"');return}
    if(v.arr){v.arr.forEach(function(x){dataInit(t.to,x)});var rest=t.n-v.arr.length;if(rest>0)I('.space',String(rest*tsize(t.to)));return}
    if(v.st){var at=0;v.st.forEach(function(m){if(m.m.off>at)I('.space',String(m.m.off-at));dataInit(m.m.t,m.v);at=m.m.off+tsize(m.m.t)});if(t.sd.size>at)I('.space',String(t.sd.size-at));return}
    if(v.f!==undefined){I(t.k==='float'?'.float':'.double',(t.k==='float'?'0f':'0d')+dexp(v.f));return}
    if(v.s!==undefined){gl();var L=gl();I('.data','2');E('L'+L+':');I('.ascii','"'+asciz(unit.strs[v.s])+'"');I('.data','');o[o.length-1]='\t.data';I('.long','L'+L+(v.off?'+'+v.off:''));return}
    if(v.a){I('.long','_'+v.a.name+(v.off?'+'+v.off:''));return}
    var n=tsize(t);I(n===1?'.byte':n===2?'.word':'.long',String(v.i|0));
  }
  function dexp(x){var s=Math.abs(x).toExponential(20);var m=s.match(/^(\d\.\d+)e([+-])(\d+)$/);return (x<0?'-':'')+m[1]+'e'+m[2]+(m[3].length<2?'0':'')+m[3]}
  unit.funcs.forEach(function(F){fn(F)});
  function fn(F){
    gl();var mask=gl(),ret=gl(),pro=gl(),body=gl(),regs=11,frame=0,maskv=0;
    void ret;
    I('.text');I('.align','1');if(F.sym.cls!=='static')I('.globl',sname(F.sym));E(sname(F.sym)+':');I('.word','L'+mask);I('jbr','L'+pro);E('L'+body+':');
    var loc={};
    unit.globals.forEach(function(s){ /* a static local: its storage where the body starts, under a label of its own */
      if(!(s.lev>0&&s.cls==='static'&&s.fn===F))return;
      var L=gl();loc[s.id]='L'+L;
      if(!s.init){I('.lcomm','L'+L+','+Math.max(tsize(s.t),1));return}
      I('.data');var al=talign(s.t)>=4?2:talign(s.t)===2?1:0;if(al)I('.align',String(al));E('L'+L+':');dataInit(s.t,s.init);I('.text');
    });
    var wd=0;F.params.forEach(function(p){loc[p.id]=(4+4*wd)+'(ap)';
      if(p.reg&&regs>=6&&(isIntT(p.t)||isPtr(p.t))&&tsize(p.t)===4){I('movl',loc[p.id]+',r'+regs);loc[p.id]='r'+regs;maskv|=1<<regs;regs--} /* a register parameter: copied from the argument list at the start */
      wd+=p.at&&p.at.k==='double'?2:isStr(p.t)?Math.ceil(tsize(p.t)/4):1});
    F.locals.forEach(function(s){
      if(s.cls==='static'){var L=gl();loc[s.id]='L'+L;return}
      if(s.cls==='register'&&regs>=6&&(isIntT(s.t)||isPtr(s.t))){loc[s.id]='r'+regs;maskv|=1<<regs;regs--;return}
      var sz=Math.max(tsize(s.t),1),al=Math.min(talign(s.t),4);frame=Math.ceil((frame+sz)/al)*al;loc[s.id]='-'+frame+'(fp)';
    });
    frame=Math.ceil(frame/4)*4;
    var brk=[],cont=[];
    function pow2(e){if(!e||e.op!=='ICON'||e.sym)return 0;var v=e.v|0;if(v<2||(v&(v-1)))return 0;var k=0;while(v>1){v>>=1;k++}return k}
    function opnd(e){ /* an operand that needs no code: or null */
      if(e.op==='ICON'&&!e.sym)return '$'+(e.v|0);
      if(e.op==='NAME'){var s=e.sym;if(isFn(s.t))return null;if(loc[s.id])return loc[s.id];if(s.cls==='moe')return '$'+s.v;return sname(s)}
      if(e.op==='ADDR'&&e.l.op==='NAME'&&(e.l.sym.lev===0||e.l.sym.cls==='static'||isFn(e.l.t)))return '$'+(loc[e.l.sym.id]||sname(e.l.sym));
      if(e.op==='ADDR'&&e.l.op==='STRING')return '$L'+strL(e.l.str);
      return null;
    }
    function strL(i){if(strLab[i])return strLab[i];gl();var L=gl();strLab[i]=L;I('.data','1');E('L'+L+':');I('.ascii','"'+asciz(unit.strs[i])+'"');I('.text');return L}
    function sfx(t){if(isFlt(t))return t.k==='float'?'f':'d';var n=tsize(t);return n===1?'b':n===2?'w':'l'}
    var tr=0;
    function reg(){return 'r'+(tr++%6)}
    function val(e){ /* code for e's value; the operand it is in */
      var x=opnd(e);if(x)return x;
      switch(e.op){
      case 'FCON':{var L=gl();I('.data');I('.align','2');E('L'+L+':');I('.double','0d'+dexp(e.v));I('.text');return 'L'+L}
      case 'STRING':return 'L'+strL(e.str);
      case 'ADDR':{if(e.l.op==='U*')return val(e.l.l);var la=lv(e.l),ra=reg();I('moval',la+','+ra);return ra}
      case 'U*':{var ai=autoinc(e);if(ai)return ai;var xi=indexed(e);if(xi)return xi;var a=val(e.l),r=/^r\d$/.test(a)?a:reg();if(a!==r)I('movl',a+','+r);return '('+r+')'}
      case 'CONV':{var v=val(e.l),f=e.l.t,t=e.t;if(sfx(f)===sfx(t)||t.k==='void'||isPtr(t)&&sfx(f)==='l'||isPtr(f)&&sfx(t)==='l')return v;var r2=reg();I((isUns(f)&&!isFlt(t)?'movz':'cvt')+sfx(f)+sfx(t),v+','+r2);return r2}
      case 'CALL':return call(e);
      case '=':return assign(e);
      case ',':val(e.l);tr=0;return val(e.r);
      }
      if(/^(\+|-|\*|\/|&|\||\^)$/.test(e.op)&&e.l&&e.r){
        if(e.op==='*'&&pow2(e.r)&&!isFlt(e.t)&&sfx(e.t)==='l'){var sa=val(e.l),r2=reg();I('ashl','$'+pow2(e.r)+','+sa+','+r2);return r2} /* pcc: a multiply by a power of two is a shift */
        var a1=val(e.l),b1=val(e.r),op={'+':'add','-':'sub','*':'mul','/':'div','&':'bic','|':'bis','^':'xor'}[e.op],s=sfx(e.t);
        if(e.op==='&'){var rc=reg();I('mcoml',b1+','+rc);I('bicl3',rc+','+a1+','+rc);return rc}
        if(/^r[0-5]$/.test(a1)){I(op+s+'2',b1+','+a1);return a1}
        if(/^r[0-5]$/.test(b1)&&/^(\+|\*|\||\^)$/.test(e.op)){I(op+s+'2',a1+','+b1);return b1} /* commutative: into the register the right side is in */
        var r3=reg();I(op+s+'3',b1+','+a1+','+r3);return r3;
      }
      if(e.op==='INCR'||e.op==='DECR'||/^(\+=|-=)$/.test(e.op)){var dst=lv(e.l),r4=reg();if(e.op==='INCR'||e.op==='DECR')I('mov'+sfx(e.l.t),dst+','+r4);var amt=val(e.r);if(amt==='$1'&&!isFlt(e.l.t))I((e.op==='INCR'||e.op==='+='?'inc':'dec')+sfx(e.l.t),dst);else I((e.op==='INCR'||e.op==='+='?'add':'sub')+sfx(e.l.t)+'2',amt+','+dst);return e.op==='INCR'||e.op==='DECR'?r4:dst}
      if(/^(==|!=|<|<=|>|>=|&&|\|\||!)$/.test(e.op)){var r5=reg(),T=gl(),Fl=gl();cond(e,Fl,false);I('movl','$1,'+r5);I('jbr','L'+T);E('L'+Fl+':');I('clrl',r5);E('L'+T+':');return r5}
      if(e.op==='U-'){var nv=val(e.l),r6=reg();I('mneg'+sfx(e.t),nv+','+r6);return r6}
      if(e.op==='~'){var cv=val(e.l),r7=reg();I('mcom'+sfx(e.t),cv+','+r7);return r7}
      if(e.op==='?'){var r8=reg(),Fq=gl2(),Tq=gl2();cond(e.l,Fq,false);I('movl',val(e.r.l)+','+r8);I('jbr','L'+Tq);E('L'+Fq+':');I('movl',val(e.r.r)+','+r8);E('L'+Tq+':');return r8}
      if(e.l&&e.r){var a9=val(e.l),b9=val(e.r),r9=reg();I((e.op==='%'?'ediv':e.op==='<<'||e.op==='>>'?'ashl':'movl'),b9+','+a9+','+r9);return r9}
      return '$0';
    }
    /* pcc's indexed mode: *(base + i*size), size the element's (1, 2, 4 or 8), is base[rN] with i in rN; base an array (its
       name, or its place on the stack), a pointer in memory (*4(ap)[rN], deferred) or in a register ((r11)[rN]) */
    function idxParts(e){
      var p=e.l,n=tsize(e.t);if(!p||p.op!=='+'||[1,2,4,8].indexOf(n)<0||isStr(e.t))return null;
      var pairs=[[p.l,p.r],[p.r,p.l]];
      for(var k=0;k<2;k++){
        var b=pairs[k][0],q=pairs[k][1],ix=null;
        if(!isPtr(b.t))continue;
        if(q.op==='*'&&q.r&&q.r.op==='ICON'&&!q.r.sym&&q.r.v===n)ix=q.l;
        else if(n===1&&!isPtr(q.t)&&q.op!=='ICON'&&isIntT(q.t))ix=q;
        if(!ix)continue;
        var bo=null;
        if(b.op==='ADDR'&&b.l.op==='NAME'&&!isFn(b.l.t))bo=loc[b.l.sym.id]||sname(b.l.sym);
        else if(b.op==='NAME'){var bl=loc[b.sym.id]||sname(b.sym);bo=/^r\d+$/.test(bl)?'('+bl+')':'*'+bl}
        if(bo)return {base:bo,ix:ix};
      }
      return null;
    }
    function offOf(e){ /* *(&name + k): the name's own place moved by k */
      var p=e.l;if(!p)return null;
      var b=null,k=0,unc=function(x){while(x&&x.op==='CONV'&&isPtr(x.t)&&isPtr(x.l.t))x=x.l;return x};
      if(p.op==='+'){var pl=unc(p.l),pr=unc(p.r);if(pl!==p.l||pr!==p.r)p={op:'+',l:pl,r:pr}}
      if(p.op==='+'){ /* a member through a pointer: k(rN), or k(fp) and the like deferred */
        var A2=[[p.l,p.r],[p.r,p.l]];
        for(var q2=0;q2<2;q2++){var pb=A2[q2][0],pk=A2[q2][1];if(pb.op==='NAME'&&isPtr(pb.t)&&pk.op==='ICON'&&!pk.sym){var pl2=loc[pb.sym.id]||sname(pb.sym);if(/^r\d+$/.test(pl2))return (pk.v|0?(pk.v|0):'')+'('+pl2+')'}}
      }
      if(p.op==='ADDR'&&p.l.op==='NAME'&&!isFn(p.l.t))b=p.l;
      else if(p.op==='+'){var A=[[p.l,p.r],[p.r,p.l]];for(var q=0;q<2;q++)if(A[q][0].op==='ADDR'&&A[q][0].l.op==='NAME'&&!isFn(A[q][0].l.t)&&A[q][1].op==='ICON'&&!A[q][1].sym){b=A[q][0].l;k=A[q][1].v|0;break}}
      if(!b)return null;
      var l=loc[b.sym.id]||sname(b.sym),m=/^(-?\d+)\((fp|ap)\)$/.exec(l);
      if(m)return (+m[1]+k)+'('+m[2]+')';
      if(/^r\d+$/.test(l))return null;
      return k?l+(k>0?'+':'')+k:l;
    }
    function dispOf(e){ /* *(x + k): x worked out into a register, k(rN); with x an array name plus an index, name+k(rN) */
      var p=e.l;while(p&&p.op==='CONV'&&isPtr(p.t))p=p.l;
      if(!p||p.op!=='+')return null;
      var A=[[p.l,p.r],[p.r,p.l]];
      for(var q=0;q<2;q++){
        var x=A[q][0],kk=A[q][1];while(x.op==='CONV'&&isPtr(x.t))x=x.l;
        if(kk.op!=='ICON'||kk.sym)continue;
        var k=kk.v|0;
        if(x.op==='+'){
          var B=[[x.l,x.r],[x.r,x.l]];
          for(var b=0;b<2;b++)if(B[b][0].op==='ADDR'&&B[b][0].l.op==='NAME'&&!isFn(B[b][0].l.t)&&!loc[B[b][0].l.sym.id]){
            var iv=val(B[b][1]),ir=/^r[0-5]$/.test(iv)?iv:reg();if(iv!==ir)I('movl',iv+','+ir);
            return sname(B[b][0].l.sym)+(k?(k>0?'+':'')+k:'')+'('+ir+')';
          }
        }
        var xv=val(x),xr=/^r\d+$/.test(xv)?xv:reg();if(xv!==xr)I('movl',xv+','+xr);
        return (k?k:'')+'('+xr+')';
      }
      return null;
    }
    function indexed(e,pre){var o=offOf(e);if(o)return o;var x=idxParts(e);if(!x)return dispOf(e);if(pre)pre();var v=val(x.ix),r=/^r\d+$/.test(v)?v:reg();if(v!==r)I('movl',v+','+r);return x.base+'['+r+']'}
    function autoinc(e){ /* *p++ with p in a register: (rN)+ */
      var q=e.l;if(!q||q.op!=='INCR'||q.l.op!=='NAME'||!q.r||q.r.op!=='ICON'||q.r.v!==tsize(e.t))return null;
      var l=loc[q.l.sym.id];return l&&/^r\d+$/.test(l)?'('+l+')+':null;
    }
    function lv(e){if(e.op==='NAME')return loc[e.sym.id]||sname(e.sym);if(e.op==='U*'){var ai=autoinc(e);if(ai)return ai;var xi=indexed(e);if(xi)return xi;var a=val(e.l),r=/^r\d$/.test(a)?a:reg();if(a!==r)I('movl',a+','+r);return '('+r+')'}return val(e)}
    function assign(e){
      var s0=sfx(e.l.t);
      if(e.l.op==='U*'&&!offOf(e.l)&&(idxParts(e.l)||e.l.l.op==='+')&&!opnd(e.r)&&!isFlt(e.l.t)){var v0=val(e.r),d0=indexed(e.l);I('mov'+s0,v0+','+d0);return d0}
      var d=lv(e.l),s=sfx(e.l.t),r=e.r;
      if(r.op==='ICON'&&!r.sym&&r.v!==0&&!isFlt(e.l.t)&&tsize(e.l.t)<4){I('cvtl'+s,'$'+r.v+','+d);return d}
      if(r.op==='ICON'&&r.v===0&&!r.sym){I('clr'+s,d);return d}
      if(/^(\+|-|\*|\/)$/.test(r.op)&&!isPtr(e.l.t)){
        var op={'+':'add','-':'sub','*':'mul','/':'div'}[r.op];
        if(r.l.op==='NAME'&&lv(r.l)===d&&opnd(r.r)){var b=val(r.r);I(op+s+'2',b+','+d);return d}
        if(opnd(r.l)&&opnd(r.r)&&!(r.l.op==='NAME'&&tsize(r.l.t)<4)&&!(r.r.op==='NAME'&&tsize(r.r.t)<4)){I(op+s+'3',opnd(r.r)+','+opnd(r.l)+','+d);return d}
      }
      var v=val(r);
      if(/^r\d$/.test(v)&&v===d)return d;
      I('mov'+(isFlt(e.l.t)?sfx(e.l.t):s),v+','+d);return d;
    }
    function call(e){
      var n=0;
      for(var i=e.args.length-1;i>=0;i--){var a=e.args[i];if(a.op==='ADDR'&&a.l.op==='NAME'&&!opnd(a)){var al=lv(a.l),am=/^-(\d+)\(fp\)$/.exec(al),ar=reg();if(am)I('subl3','$'+am[1]+',fp,'+ar);else I('moval',al+','+ar);I('pushl',ar);n++;tr=0;continue} /* pcc works out a local's address, then pushes it */var v=val(a);if(isFlt(a.t)){I('movd',v+',-(sp)');n+=2}else{I('pushl',v);n++}tr=0}
      var f=e.l,tgt=f.op==='ADDR'&&f.l.op==='NAME'?sname(f.l.sym):'*'+val(f);
      I('calls','$'+n+','+tgt);tr=0;return 'r0';
    }
    var NEG={'==':'jneq','!=':'jeql','<':'jgeq','<=':'jgtr','>':'jleq','>=':'jlss'},POS={'==':'jeql','!=':'jneq','<':'jlss','<=':'jleq','>':'jgtr','>=':'jgeq'};
    function cond(e,L,sense){ /* branch to L when e is sense (true/false) */
      if(e.op==='&&'||e.op==='||'){
        if((e.op==='&&')!==sense){cond(e.l,L,sense);cond(e.r,L,sense)}
        else{var M=gl2();cond(e.l,M,!sense);cond(e.r,L,sense);E('L'+M+':')}
        return;
      }
      if(e.op==='!'){cond(e.l,L,!sense);return}
      if(NEG[e.op]){
        var a=val(e.l),b=val(e.r),s=sfx(e.l.t),u=isUns(e.l.t)||isPtr(e.l.t);
        if(b==='$0'&&!isFlt(e.l.t))I('tst'+s,a);else I('cmp'+s,a+','+b);var j=(sense?POS:NEG)[e.op];if(u&&!/eql|neq/.test(j))j=j.replace(/(gtr|geq|lss|leq)$/,function(x){return {gtr:'gtru',geq:'gequ',lss:'lssu',leq:'lequ'}[x]});I(j,'L'+L);tr=0;return;
      }
      var v=val(e);if(e.op!=='=')I('tst'+sfx(e.t),v);I(sense?'jneq':'jeql','L'+L);tr=0; /* a move sets the condition codes itself */
    }
    function strsOf(e){if(!e||typeof e!=='object')return;if(e.op==='STRING'){strL(e.str);return}if(e.op==='CALL'){strsOf(e.l);e.args.forEach(strsOf);return}strsOf(e.l);strsOf(e.r)}
    function st(s){
      if(!s)return;tr=0;
      if(s.s==='expr')strsOf(s.e);else if(s.s==='ret')strsOf(s.e);else if(s.s==='if'||s.s==='while')strsOf(s.c);
      switch(s.s){
      case 'expr':{var e=s.e;if(e.op==='INCR'||e.op==='DECR'||(/^(\+=|-=)$/.test(e.op)&&e.r.op==='ICON'&&e.r.v===1)){var d=lv(e.l),inc=e.op==='INCR'||e.op==='+=';I((inc?'inc':'dec')+sfx(e.l.t),d)}else if(/^(\+=|-=|\*=|\/=|\|=|\^=)$/.test(e.op)){var d2=lv(e.l),b=val(e.r);I({'+=':'add','-=':'sub','*=':'mul','/=':'div','|=':'bis','^=':'xor'}[e.op]+sfx(e.l.t)+'2',b+','+d2)}else val(e);return}
      case 'nop':return;
      case 'block':s.list.forEach(st);return;
      case 'if':{var Fl=gl();cond(s.c,Fl,false);st(s.a);if(s.b){var En=gl();I('jbr','L'+En);E('L'+Fl+':');st(s.b);E('L'+En+':')}else E('L'+Fl+':');return}
      case 'while':{var C=gl(),B=gl();E('L'+C+':');cond(s.c,B,false);brk.push(B);cont.push(C);st(s.body);brk.pop();cont.pop();I('jbr','L'+C);E('L'+B+':');return}
      case 'do':{var B2=gl(),C2=gl(),Tp=gl();E('L'+Tp+':');brk.push(B2);cont.push(C2);st(s.body);brk.pop();cont.pop();E('L'+C2+':');cond(s.c,Tp,true);E('L'+B2+':');return}
      case 'for':{var C3=gl(),B3=gl(),T3=gl();if(s.i)st({s:'expr',e:s.i});E('L'+T3+':');if(s.c)cond(s.c,B3,false);brk.push(B3);cont.push(C3);st(s.body);brk.pop();cont.pop();E('L'+C3+':');if(s.n)st({s:'expr',e:s.n});I('jbr','L'+T3);E('L'+B3+':');return}
      case 'switch':{ /* cgram.y switchpart and swend, code.c genswitch: the value in r0 and a jump to the tests, which come after
          the cases: a casel table when the cases are dense enough (range at most 3n, n at least 4), else a compare for each */
        var B4=gl(),v=val(s.e);if(v!=='r0')I('movl',v+',r0');var TL=gl();I('jbr','L'+TL);brk.push(B4);var cases=[];
        (function walk(x){if(!x)return;if(x.s==='case'||x.s==='default'){x.L=gl();cases.push(x);walk(x.st)}else if(x.s==='block')x.list.forEach(walk);else if(x.s==='label')walk(x.st)})(s.body);
        st(s.body);brk.pop();
        var lastS=(function last(x){if(!x)return null;if(x.s==='block')return last(x.list[x.list.length-1]);if(x.s==='case'||x.s==='default'||x.s==='label')return last(x.st)||x;return x})(s.body);
        if(!lastS||!/^(break|cont|ret|goto)$/.test(lastS.s))I('jbr','L'+B4);
        E('L'+TL+':');
        var df=cases.filter(function(c){return c.s==='default'})[0],cs=cases.filter(function(c){return c.s==='case'}).sort(function(a,b){return a.v-b.v}),n=cs.length;
        if(n){
          var range=cs[n-1].v-cs[0].v;
          if(range>0&&range<=3*n&&n>=4){
            var SW=gl(),DL=df?df.L:gl();I('casel','r0,$'+cs[0].v+',$'+range);E('L'+SW+':');
            for(var ci=0,jv=cs[0].v;ci<n;jv++){if(jv===cs[ci].v){I('.word','L'+cs[ci].L+'-L'+SW);ci++}else I('.word','L'+DL+'-L'+SW)}
            if(df)I('jbr','L'+DL);else E('L'+DL+':');
          }else{cs.forEach(function(c){I('cmpl','r0,$'+c.v);I('jeql','L'+c.L)});if(df)I('jbr','L'+df.L)}
        }else if(df)I('jbr','L'+df.L);
        E('L'+B4+':');return}
      case 'case':case 'default':E('L'+s.L+':');st(s.st);return;
      case 'break':I('jbr','L'+brk[brk.length-1]);return;
      case 'cont':I('jbr','L'+cont[cont.length-1]);return;
      case 'ret':if(s.e){var rv=s.e;if(rv.op==='*'&&pow2(rv.r)&&!isFlt(rv.t)&&opnd(rv.l)){I('ashl','$'+pow2(rv.r)+','+opnd(rv.l)+',r0')}else if(rv.op==='*'&&opnd(rv.l)&&opnd(rv.r)){I('mull3',opnd(rv.r)+','+opnd(rv.l)+',r0')}else if(rv.op==='ICON'&&rv.v===0&&!rv.sym)I('clrl','r0');else{var x=val(rv);if(x!=='r0')I(isFlt(rv.t)?'movd':'movl',x+','+(isFlt(rv.t)?'r0':'r0'))}}I('ret');return;
      case 'goto':I('jbr','_'+s.lab);return;
      case 'label':E('_'+s.lab+':');st(s.st);return;
      }
    }
    F.body.list.forEach(st);
    I('ret');
    I('.set','L'+mask+',0x'+maskv.toString(16));
    E('L'+pro+':');
    if(frame)I('subl2','$'+frame+',sp');
    I('jbr','L'+body);
    I('.data');
  }
  return o.join('\n')+'\n';
}
/* as: what a line assembles to, its size, the symbols it defines and uses; the messages of bin/as (asparse.c) */
var VAXOPS=(function(){
  var s='halt nop rei bpt ret rsb ldpctx svpctx cvtps cvtsp index crc prober probew insque remque bsbb brb bneq bnequ beql beqlu bgtr bleq jsb jmp bgeq blss bgtru blequ bvc bvs bgequ bcc blssu bcs addp4 addp6 subp4 subp6 cvtpt mulp cvttp divp movc3 cmpc3 scanc spanc movc5 cmpc5 movtc movtuc bsbw brw cvtwl cvtwb movp cmpp3 cvtpl cmpp4 editpc matchc locc skpc movzwl acbw movaw pushaw addf2 addf3 subf2 subf3 mulf2 mulf3 divf2 divf3 cvtfb cvtfw cvtfl cvtrfl cvtbf cvtwf cvtlf acbf movf cmpf mnegf tstf emodf polyf cvtfd adawi insqhi insqti remqhi remqti addd2 addd3 subd2 subd3 muld2 muld3 divd2 divd3 cvtdb cvtdw cvtdl cvtrdl cvtbd cvtwd cvtld acbd movd cmpd mnegd tstd emodd polyd cvtdf ashl ashq emul ediv clrq movq movaq pushaq addb2 addb3 subb2 subb3 mulb2 mulb3 divb2 divb3 bisb2 bisb3 bicb2 bicb3 xorb2 xorb3 mnegb caseb movb cmpb mcomb bitb clrb tstb incb decb cvtbl cvtbw movzbl movzbw rotl acbb movab pushab addw2 addw3 subw2 subw3 mulw2 mulw3 divw2 divw3 bisw2 bisw3 bicw2 bicw3 xorw2 xorw3 mnegw casew movw cmpw mcomw bitw clrw tstw incw decw bispsw bicpsw popr pushr chms chme chmk chmu addl2 addl3 subl2 subl3 mull2 mull3 divl2 divl3 bisl2 bisl3 bicl2 bicl3 xorl2 xorl3 mnegl casel movl cmpl mcoml bitl clrl tstl incl decl adwc sbwc mtpr mfpr movpsl pushl moval pushal bbs bbc bbss bbcs bbsc bbcc bbssi bbcci blbs blbc ffs ffc cmpv cmpzv extv extzv insv acbl aoblss aobleq sobgeq sobgtr cvtlb cvtlw ashp cvtlp callg calls xfc movzbl clrd clrf clrq tstl jbr jeql jneq jlss jleq jgtr jgeq jlssu jlequ jgtru jgequ jeqlu jnequ jvc jvs jcc jcs jbs jbc jlbs jlbc jbcc jbss jbsc jbcs jacbl jaoblss jaobleq jsobgeq jsobgtr';
  var O=Object.create(null);s.split(' ').forEach(function(x){O[x]=true});return O;
})();
function vaxAs(text,name,opt){ /* opt.J: as -J, as f77 runs it (a jxxx too far for a byte becomes a jmp, not a brw); {text, data, bss, syms:[{n, ext, def, seg, off, sub, comm, val}], nm:[[letter, value, name], ...], relocs, errs:[...]} */
  var L=text.split('\n');if(L[L.length-1]==='')L.pop();
  var seg='t',sub=0,tsz=0,tsub=[0,0,0,0],dsub=[0,0,0,0],bss=0,syms=Object.create(null),order=[],relocs=0,errs=[],labels=Object.create(null),seen=0,lseen=Object.create(null);
  function sym(n){if(!syms[n]){syms[n]={n:n,def:false,ext:false,ord:lseen[n]!==undefined?lseen[n]:seen++};order.push(n)}return syms[n]}
  function lref(n){if(lseen[n]===undefined)lseen[n]=seen++} /* an L name's first appearance: where as enters it in its table, which matters if a .set defines it */
  function add(n){if(seg==='t'){if(sub)tsub[sub]+=n;else tsz+=n}else dsub[sub]+=n}
  function here(){return seg==='t'?(sub?tsub[sub]:tsz):dsub[sub]}
  function absval(x){ /* an expression's value when as knows it as a number: constants, and differences of labels in the same piece of
       data already defined (f77's v.3-v.1); null otherwise */
    var v=0,rel=Object.create(null),m,re=/\s*([+-]?)\s*(0x[0-9a-fA-F]+|-?\d+|[A-Za-z_.$][A-Za-z0-9_.$]*)/g,at=0;
    x=x.trim();if(!x)return null;
    while(at<x.length){
      re.lastIndex=at;m=re.exec(x);if(!m||m.index!==at)return null;at=re.lastIndex;
      var sg=m[1]==='-'?-1:1,t=m[2];
      if(/^(0x|-?\d)/.test(t)){v+=sg*(/^0x/i.test(t)?parseInt(t,16):parseInt(t,10));continue}
      var y=syms[t];if(y&&y.alias)y=syms[y.alias]||y;
      if(!y||!y.def)return null;
      if(y.seg==='a'){v+=sg*y.val;continue}
      if(y.seg!=='d')return null;
      var k='d'+y.sub;rel[k]=(rel[k]||0)+sg;v+=sg*y.off;
    }
    for(var k2 in rel)if(rel[k2])return null;
    return v;
  }
  var JBRF=opt&&opt.J?4:1,JXF=opt&&opt.J?6:3; /* asjxxx.c: what the long form adds, brw or (as -J) jmp */
  var TX=[],TL=Object.create(null),STB=[]; /* the text's labels, jxxx branches and aligns, in order, for asjxxx.c's jxxxfix; STB: the stabs of .lcomm symbols */
  function osize(op,a,sz,star){ /* an operand specifier's bytes */
    a=a.trim();if(!a)return 0;
    if(/^r\d+$|^(ap|fp|sp|pc)$/.test(a))return 1;
    if(/^\$-?\d+$/.test(a)){var v=+a.slice(1);return v>=0&&v<64?1:1+sz}
    if(/^\$/.test(a)&&!/^\$0[dDfF]/.test(a)){var av=absval(a.slice(1));if(av!==null){refs(a.slice(1));return av>=0&&av<64?1:1+sz}}
    if(/^\$0[dDfF]/.test(a))return 1+sz; /* a floating immediate */
    if(/^\$/.test(a)){refs(a.slice(1));relocs++;return 1+(sz>4?sz:4)}
    if(/^\*/.test(a))return osize(op,a.slice(1),sz,true);
    if(/^-?\(r\d+\)\+?$|^-\(sp\)$|^\((ap|fp|sp)\)$/.test(a))return 1;
    var m=a.match(/^(-?\d+)\((r\d+|ap|fp|sp)\)(\[r\d+\])?$/);if(m){var d=+m[1];return (m[3]?1:0)+(d>=-128&&d<128?2:d>=-32768&&d<32768?3:5)}
    var ix=a.match(/^(.*)\[r\d+\]$/);if(ix)return 1+osize(op,ix[1],sz);
    var dm=a.match(/^(.+)\((r\d+|ap|fp|sp)\)$/);if(dm){var dv=absval(dm[1]);refs(dm[1]);if(dv!==null)return dv===0&&!star?1:dv>=-128&&dv<128?2:dv>=-32768&&dv<32768?3:5;relocs+=/^L\d/.test(dm[1].trim())?0:1;return 5}
    refs(a);relocs+=/^L\d/.test(a)?0:1;return 5;
  }
  function refs(x){(x.match(/0x[0-9a-fA-F]+|\d+|[A-Za-z_.$][A-Za-z0-9_.$]*/g)||[]).forEach(function(n){if(/^r\d+$|^\.$|^\d/.test(n))return;if(/^L\d/.test(n)){lref(n);return}sym(n).used=true})}
  for(var i=0;i<L.length;i++){
    var l=L[i].replace(/#.*$/,''),ln=i+1;
    for(;;){
      var lm=l.match(/^\s*([A-Za-z_.$][A-Za-z0-9_.$]*|\d+)\s*:/);if(!lm)break;var nm=lm[1];
      if(!/^L|^\d/.test(nm)){var ds=sym(nm);ds.def=true;ds.seg=seg;ds.sub=sub;ds.off=here()}else{lref(nm);if(seg==='t'&&sub)TL[nm]={tsub:sub,v:tsub[sub]}}
      if(seg==='t'&&!sub){var te={tag:0xF6,v:tsz,s:/^L|^\d/.test(nm)?null:ds};TX.push(te);TL[nm]=te}
      labels[nm]=true;l=l.slice(lm[0].length);
    }
    l=l.trim();if(!l)continue;
    var w=l.match(/^([A-Za-z_.$][A-Za-z0-9_.$]*)\s*(.*)$/);
    if(!w){errs.push('"'+name+'", line '+ln+': Unrecognized instruction or directive');continue}
    var op=w[1],rest=w[2],args=splitArgs(rest);
    if(op.charAt(0)==='.'){
      switch(op){
      case '.text':seg='t';sub=Math.min(3,Math.max(0,+args[0]||0));break;case '.data':seg='d';sub=Math.min(3,Math.max(0,+args[0]||0));break;
      case '.globl':args.forEach(function(x){sym(x.trim()).ext=true});break;
      case '.align':var al=1<<(+args[0]||0);if(seg==='t'&&sub)tsub[sub]=Math.ceil(tsub[sub]/al)*al;else if(seg==='t'){tsz+=1;TX.push({tag:0xFD,v:tsz,fear:al-1})}else dsub[sub]=Math.ceil(dsub[sub]/al)*al;break;
      case '.byte':add(args.length);break;case '.word':add(2*args.length);args.forEach(function(x){refs(x)});break;case '.long':add(4*args.length);args.forEach(function(x){if(/[A-Za-z_]/.test(x.replace(/0x[0-9a-fA-F]+/g,''))){refs(x);relocs++}});break;
      case '.float':add(4*args.length);break;case '.double':case '.quad':add(8*args.length);break;
      case '.space':add(+args[0]||0);break;
      case '.ascii':case '.asciz':add(strLen(rest)+(op==='.asciz'?1:0));break;
      case '.comm':{var cs=sym(args[0].trim());cs.ext=true;cs.comm=+args[1]||0;break}
      case '.lcomm':{var ln0=args[0].trim();if(/^L/.test(ln0))lref(ln0);var ls=sym(ln0);ls.def=true;ls.seg='b';ls.off=bss;ls.lsize=+args[1]||0;bss+=ls.lsize;break} /* an L name too: it is no label, and nm shows it (b) */
      case '.stabs':case '.stabn':{ /* a stab whose value is a .lcomm symbol already defined gets space in bss as well, as 4.3BSD's as
           gives it: .lcomm leaves the symbol's size as its value and its segment number 0, and the stab (floating, as its value is
           not 0) is sorted among the text's labels and jxxxes by that value, so the jxxxes before it that explode bump it too (asparse.c,
           asjxxx.c jxxxbump); freezesymtab then counts it as a .lcomm of its own (the real as: f77 -g on a SAVEd array, bss 1608) */
        var sv2=args[args.length-1].trim();if(hasOwn(syms,sv2)&&syms[sv2].seg==='b'&&syms[sv2].lsize)STB.push({tag:0xF7,v:syms[sv2].lsize});break}
      case '.set':{if(args.length>1){var ss=sym(args[0].trim()),sv=args[1].trim();ss.def=true;
        if(/^[A-Za-z_.$]/.test(sv)&&syms[sv]&&syms[sv].def&&syms[sv].seg!=='a'){ss.alias=sv;refs(sv)}
        else{var aval=absval(sv);ss.seg='a';ss.val=aval!==null?aval:parseInt(sv,/^0x/i.test(sv)?16:10)||0}}break}
      case '.org':case '.stabd':case '.file':case '.line':break;
      default:errs.push('"'+name+'", line '+ln+': Unrecognized instruction or directive');
      }
      continue;
    }
    if(!VAXOPS[op]){
      errs.push('"'+name+'", line '+ln+': "'+op+'" is not followed by a \':\' for a label definition');
      continue;
    }
    var na=NARGS[op];
    if(na!==undefined&&args.length<na)errs.push('"'+name+'", line '+ln+': Too few arguments'); /* ascode.c insout */
    else if(na!==undefined&&args.length>na){errs.push('"'+name+'", line '+ln+': Too many arguments');args=args.slice(0,na)}
    var sz=/[d]$|q$/.test(op)&&!/^(cvt.d|movd|addd|subd|muld|divd|cmpd|tstd|mnegd|clrd)/.test(op)?8:/(b2|b3|b)$/.test(op)?1:/(w2|w3|w)$/.test(op)?2:/d[23]?$/.test(op)?8:4;
    if(/^j/.test(op)&&op!=='jmp'&&op!=='jsb'){ /* a jxxx: its short form (the branch, its operands and a byte displacement); jxxxfix lengthens it */
      var jn=2,jt=opTypes(op,4);for(var ja=0;ja<args.length-1;ja++)jn+=osize(op,args[ja],jt[ja]||4);
      var jd=(args[args.length-1]||'').trim();refs(jd);
      if(seg==='t'&&!sub){tsz+=jn;TX.push({tag:0xFF,v:tsz,fear:op==='jbr'?JBRF:JXF,dname:jd,bump:0})}else add(jn);
      continue;
    }
    if(/^b(r|neq|eql|gtr|leq|geq|lss|vc|vs|cc|cs)/.test(op)){args.forEach(function(x){refs(x)});add(2);continue}
    var n=1,ot=opTypes(op,sz);if(op==='calls'){n+=osize(op,args[0],1)+osize(op,args[1],4);add(n);continue}
    if(/^(aob|sob|acb|bb[sc]|blb[sc])/.test(op)){ /* the loop and bit branches: the operands, then a displacement of a byte (acb: a word) */
      var bt=/^acb/.test(op)?({b:1,w:2,l:4,f:4,d:8,g:8})[op.charAt(3)]||4:4; /* aobleq and aoblss are not quadword */
      for(var ka=0;ka<args.length-1;ka++)n+=osize(op,args[ka],bt);refs(args[args.length-1].trim());add(n+(/^acb/.test(op)?2:1));continue;
    }
    args.forEach(function(x,k){n+=osize(op,x,ot[k]||sz)});
    add(n);
  }
  /* asjxxx.c jxxxfix: a jxxx whose label is out of a byte's reach becomes brw, or a reversed branch over brw; one that can reach
     an earlier jump to the same label is tunnelled through it; the aligns then take what they need */
  STB.forEach(function(st){var k=0;while(k<TX.length&&TX[k].v<=st.v)k++;TX.splice(k,0,st)}); /* sortsymtab: by value */
  (function jxxxfix(E){
    var ACTIVE=0xFF,NOTYET=0xFE,ALIGN=0xFD,INACTIVE=0xFC,TUNNEL=0xFA,jbrf=JBRF,jxf=JXF,nchange=1,bad=0,a,b,j,d,displ;
    E.forEach(function(e){if(e.tag===ACTIVE){e.dest=TL[e.dname];if(!e.dest)e.tag=INACTIVE}});
    function bump(st){var cum=0;for(var k=st;k<E.length;k++){var e=E[k],tg=e.tag;if(tg===NOTYET){e.tag=INACTIVE;e.bump=1;cum+=e.fear}if(tg>=0xF5)e.v+=cum}tsz+=cum}
    while(nchange){
      nchange=0;var still=0,tunnel=null;
      for(a=0;a<E.length;a++){
        j=E[a];var tag=j.tag;
        if(tag<=0xF8)continue;
        if(tag===ALIGN){tunnel=null;continue}
        if(j.fear===jbrf||(tag===INACTIVE&&j.bump))tunnel=j;
        if(tag!==ACTIVE)continue;
        displ=j.dest.v-j.v;
        if(displ<-128||displ>127){
          if(j.fear>jbrf&&tunnel&&tunnel.dest===j.dest&&tunnel.v-j.v>=-128+jxf){j.dest=tunnel;j.tag=TUNNEL;continue}
          tunnel=j;j.tag=NOTYET;nchange++;continue;
        }
        if(displ>=0){
          for(b=a+1;b<E.length;b++){d=E[b];if(d.v>j.dest.v)break;if(d.tag<=0xFB)continue;if(d.tag===ALIGN)bad++;displ+=d.fear}
          if(displ<=127)j.tag=INACTIVE;else still++;
        }else{
          for(b=a-1;b>=0;b--){d=E[b];if(d.v<=j.dest.v)break;if(d.tag<=0xFB)continue;if(d.tag===ALIGN)bad++;displ-=d.fear}
          if(displ>=-128)j.tag=INACTIVE;else still++;
        }
      }
      if(nchange===0){
        if(still){E.forEach(function(e){if(e.tag===ACTIVE)e.tag=bad?NOTYET:INACTIVE});if(bad)bump(0)}
        for(a=0;a<E.length;a++){
          j=E[a];if(j.tag!==ALIGN)continue;
          displ=(j.v-1)&j.fear;
          if(displ===0)j.fear=-1;
          else{j.fear=(j.fear+1)-displ;if(j.fear===1)continue;j.fear-=1}
          j.tag=NOTYET;bump(a);j.tag=INACTIVE;
        }
      }else bump(0);
    }
    E.forEach(function(e){if(e.s)e.s.off=e.v});
  })(TX);
  STB.forEach(function(st){bss+=st.v});
  /* asmain.c roundsegments: each piece of text and data rounded to a longword, the data's pieces one after another after the text */
  var tbase=[0],text=Math.ceil(tsz/4)*4,dbase=[],data=0;
  for(var k0=1;k0<4;k0++){tbase[k0]=text;text+=Math.ceil(tsub[k0]/4)*4}
  for(var k=0;k<4;k++){dbase[k]=data;data+=Math.ceil(dsub[k]/4)*4}
  var S=order.map(function(n){return syms[n]}).filter(function(s){return s.def||s.ext||s.used||s.comm}).sort(function(a,b){return a.ord-b.ord});
  var NM=S.map(function(s){
    if(s.comm&&!s.def)return ['C',s.comm,s.n];
    if(s.alias&&syms[s.alias]){var al0=syms[s.alias];s={n:s.n,ext:s.ext,def:true,seg:al0.seg,sub:al0.sub,off:al0.off,val:al0.val}}
    if(!s.def)return ['U',0,s.n];
    var t=s.seg==='a'?'a':s.seg,v=s.seg==='a'?s.val:s.seg==='t'?(s.sub?tbase[s.sub]:0)+s.off:s.seg==='d'?text+dbase[s.sub]+s.off:text+data+s.off;
    return [s.ext?t.toUpperCase():t,v,s.n];
  });
  return {text:text,data:data,bss:bss,syms:S,nm:NM,relocs:relocs,errs:errs};
}
/* the size of the data each operand of an instruction is (bin/as/instrs): an immediate operand carries that many bytes */
function opTypes(op,sz){
  var B={b:1,w:2,l:4,f:4,d:8,q:8,g:8},m;
  if((m=/^cvtr?([bwlfdg])([bwlfdg])$/.exec(op))||(m=/^movz([bw])([wl])$/.exec(op)))return [B[m[1]],B[m[2]]];
  if(op==='ashl')return [1,4,4];if(op==='ashq')return [1,8,8];
  if(/^(extz?v|cmpz?v)$/.test(op))return [4,1,4,4];if(op==='insv')return [4,4,1,4];
  if(op==='emul')return [4,4,4,8];if(op==='ediv')return [4,8,4,4];
  if(op==='movc3'||op==='cmpc3')return [2,4,4];
  if(/^case([bwl])$/.test(op)){var c=B[op.charAt(4)];return [c,c,c]}
  if(/^jb[sc]{1,2}i?$/.test(op))return [4,1];if(/^jlb[sc]$/.test(op))return [4];
  if(/^jaob/.test(op))return [4,4];if(/^jsob/.test(op))return [4];
  return [sz,sz,sz,sz,sz,sz];
}
/* how many operands each instruction takes (bin/as/instrs) */
var NARGS=(function(){var O=Object.create(null);'0:rei ldpctx svpctx xfc bpt halt rsb ret nop escd esce escf|1:jbr jcc jcs jvc jvs jlss jlssu jleq jlequ jeql jeqlu jneq jnequ jgeq jgequ jgtr jgtru chmk chme chms chmu bugw bugl pushl clrb clrw clrf clrl clrd clrg clrq clrh clro incb incw incl tstb tstw tstl tstf tstd decb decw decl pushr popr movpsl bispsw bicpsw pushab pushaw pushaf pushal pushad pushag pushaq pushah pushao bneq bnequ beql beqlu bgtr bleq brb brw jmp bsbb bsbw jsb|2:jlbc jlbs jsobgeq jsobgtr mtpr mfpr movb movw movl movq movo movf mnegb mnegw mnegl mnegf mnegg mnegd mcomb mcomw mcoml cvtfl cvtrfl cvtdl cvtrdl cvtgl cvtrgl movzbw movzbl movzwl cmpb cmpw cmpl cmpf cmpd cmpg addb2 addh2 addw2 addl2 adwc adawi subb2 subw2 sbwc mulb2 mulw2 mull2 divb2 divw2 divl2 bitb bitl bitw bisb2 bisw2 bisl2 bicb2 bicw2 bicl2 xorb2 xorw2 xorl2 movab movaw movaf moval movad movag movaq insque remque insqhi insqti remqhi remqti blbs blbc sobgeq sobgtr callg calls|3:jbc jbs jbcc jbsc jbcs jbss jbcci jbssi jaoblss jaobleq prober probew addb3 addh3 addw3 addl3 subb3 subw3 mulb3 mulw3 mull3 divb3 divw3 divl3 bisb3 bisw3 bisl3 bicb3 bicw3 bicl3 xorb3 xorw3 xorl3 ashl ashq rotl polyf polyd polyg polyh bbs bbc bbss bbcs bbsc bbcc bbssi bbcci aoblss aobleq caseb casew casel movc3 cmpc3 locc skpc movp cmpp3 cvtlp cvtpl|4:jacbb jacbw jacbl jacbf jacbd emul ediv ffc ffs extv extzv cmpv cmpzv insv acbb acbw acbl acbf acbd acbg scanc spanc matchc crc cmpp4 addp4 subp4 cvtps cvtsp editpc|5:emodf emodd emodg emodh movc5 cmpc5 cvtpt cvttp|6:index movtc movtuc addp6 subp6 mulp divp ashp'.split('|').forEach(function(g){var x=g.split(':');x[1].split(' ').forEach(function(n){O[n]=+x[0]})});return O})();
function splitArgs(s){var r=[],cur='',q=false,d=0;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='"')q=!q;if(!q&&c==='(')d++;if(!q&&c===')')d--;if(c===','&&!q&&d===0){r.push(cur);cur=''}else cur+=c}if(cur.trim())r.push(cur);return r}
function strLen(s){var m=s.match(/"((?:\\.|[^"\\])*)"/);if(!m)return 0;var b=m[1],n=0;for(var i=0;i<b.length;i++){if(b.charAt(i)==='\\'){i++;if(/[0-7]/.test(b.charAt(i))){var k=0;while(k<2&&/[0-7]/.test(b.charAt(i+1))){i++;k++}}}n++}return n}
function objSize(a){ /* a.out.h: the header, text, data, relocation, symbols and their strings */
  var nsym=0,str=4;
  a.syms.forEach(function(s){nsym++;str+=s.n.length+1});
  return 32+a.text+a.data+8*a.relocs+12*nsym+str;
}

/* ---------- what the library archives hold (nm -g /lib/libc.a and /usr/lib/libm.a on the real system), and how big what ld takes from
   them is (calibrated on the real a.out sizes: hello, world 9216 bytes, main(){} 4096, with scanf 10240, -p 10240) ---------- */
var LIBGRP={printf:'printf fprintf sprintf _doprnt',putc:'puts fputs putchar fputc _flsbuf fflush fwrite putw',scanf:'scanf fscanf sscanf _doscan',getc:'gets fgets getchar fgetc _filbuf fread ungetc getw',fopen:'fopen fdopen freopen fclose',malloc:'malloc calloc realloc free cfree'};
var GRPSIZE={printf:[3700,0,500],putc:[1200,0,250],scanf:[5000,0,900],getc:[700,0,150],fopen:[400,0,100],malloc:[600,0,100]};
function libGroup(n){for(var g in LIBGRP)if((' '+LIBGRP[g]+' ').indexOf(' '+n+' ')>=0)return g;return null}
function aoutSize(userText,userData,userBss,userSyms,libs,prof){
  var text=600+userText,data=500+userData,bss=userBss,syms=700+userSyms,seen=Object.create(null);
  libs.forEach(function(n){
    var g=libGroup(n);
    if(g){if(!seen[g]){seen[g]=1;var s=GRPSIZE[g];text+=s[0];data+=s[1];syms+=s[2];if(g==='printf'||g==='scanf'){seen.putc=seen.getc=seen.malloc=1}if(g==='fopen')bss+=12}return}
    if(libmHas(n)&&!libcHas(n)){text+=300;syms+=20;return}
    text+=120;syms+=24;
  });
  if(prof){text+=1000;syms+=200}
  text=Math.ceil(text/1024)*1024;data=Math.ceil(data/1024)*1024;
  return {text:text,data:data,bss:bss,size:Math.ceil((1024+text+data+syms)/1024)*1024};
}
/* an object: what one compiled unit defines and uses, as nm would show it */
function objInfo(unit,asmText){
  var defs=[],refs=[],seen=Object.create(null); /* keyed by the program's names (int constructor; is one) */
  unit.globals.forEach(function(s){
    if(s.lev>0||s.cls==='static'||s.cls==='typedef'||s.cls==='x')return;
    if(isFn(s.t)){if(s.defined)defs.push(s.name);else if(s.refd!==false&&usedName(unit,s.name))refs.push(s.name);return}
    if(s.cls==='extern'){if(usedName(unit,s.name))refs.push(s.name);return}
    if(s.cls==='common'){if(!seen[s.name]){seen[s.name]=1;defs.push(s.name)}return}
    defs.push(s.name);
  });
  var a=vaxAs(asmText,'x.s');
  return {defs:defs,refs:refs.filter(function(n){return defs.indexOf(n)<0}),commons:unit.globals.filter(function(s){return s.cls==='common'}).map(function(s){return s.name}),text:a.text,data:a.data,bss:a.bss,size:objSize(a),nsym:a.syms.length,nm:a.nm};
}
function usedName(unit,n){
  var j=JSON.stringify(unit.funcs.map(function(f){return f.body}),function(k,v){if(k==='sym')return v&&v.name===n?'#USED#':undefined;return v});
  return j.indexOf('#USED#')>=0||unit.globals.some(function(s){return s.init&&JSON.stringify(s.init,function(k,v){if(k==='a'||k==='sym')return v&&v.name===n?'#USED#':undefined;return v}).indexOf('#USED#')>=0});
}
function keepObj(name,obj,mode,size,how){ /* the file name becomes an object or a.out holding obj: creat(2) keeps the mode of one that is there, and ld takes away its x bits when it fails, gives them when it works */
  var was=fileNode(name),wm=was?P.modeOf(was):null;
  if(!P.writeFile(name,[],false))return false;
  var n=P.named(name);if(!n)return false;
  if(wm){if(how==='ld'){var x=/x/.test(wm);mode=mode==='-rwxr-xr-x'?(x?wm:'-rwxr-xr-x'):wm.replace(/x/g,'-')}else mode=wm}
  obj.size=size;
  n.mode=mode;n.size=size;
  P.bsdAout.keep(n,obj);
  n.size=size;n.mode=mode;
  return true;
}
function libFind(l,Ldirs){ /* -lx: /lib/libx.a, /usr/lib/libx.a, /usr/local/lib/libx.a */
  if(l==='c'||l==='m'||l==='c_p'||l==='g')return l;
  if(l==='m_p')return 'm';
  var D=(Ldirs||[]).concat(['/lib','/usr/lib','/usr/local/lib']);
  for(var i=0;i<D.length;i++){if(fileNode(D[i]+'/lib'+l+'.a'))return 'other'}
  return null;
}
/* where ld puts each object and library member, and so the a.out's sizes and symbols (aout.js, from the real /lib/crt0.o, the
   profiling /lib/mcrt0.o and /usr/lib/gcrt0.o, and the libraries' members); null when an object or a library is one whose make-up
   is not known here */
function layout(files,crt,strip){
  var B=P.bsdObj;if(!B)return null;
  var F=crt?[crt==='/lib/crt0.o'?B.crt0:B.crts[crt]]:[];
  for(var i=0;i<files.length;i++){
    var f=files[i];
    if(f.obj){var s=B.syms(f.obj);if(!s)return null;F.push({name:f.name,text:f.obj.text||0,data:f.obj.data||0,bss:f.obj.bss||0,syms:s});continue}
    if(f.lib==='g'){F.push(B.libg);continue} /* libg.a: an object, loaded whole */
    if(!B.lib(f.lib))return null;
    F.push({lib:f.lib});
  }
  var r=B.link(F,null,{s:strip});
  return {text:r.text,data:r.data,bss:r.bss,syms:strip?null:r.syms,size:Math.ceil((1024+r.text+r.data+(strip?0:B.symBytes(r.syms)))/1024)*1024};
}
/* ld (bin/ld.c): its flags, the objects and archives in order; what is still undefined at the end; a.out made executable only
   when nothing went wrong */
function ld(args,out,silentMsgs){
  var files=[],libs=[],o='a.out',Ldirs=[],prof=false,strip=false,rflag=false,bad=null,i=0,haveCrt0=false,crt=null;
  function say(l){out.push(l)}
  for(i=0;i<args.length;i++){
    var a=args[i];
    if(a.charAt(0)==='-'&&a.length>1){
      var f=a.charAt(1);
      if(f==='o'){if(i+1>=args.length){say('ld:-o where?');return {fail:true}}o=args[++i];continue}
      if(f==='l'){var lb=libFind(a.slice(2),Ldirs);if(!lb){say('ld:'+a+': cannot open');return {fail:true}}files.push({lib:lb,name:a});continue}
      if(f==='L'){if(!a.slice(2)){say('ld:-L: pathname missing');return {fail:true}}Ldirs.push(a.slice(2));continue}
      if(/^[xXsSrdnNzMtiA]$/.test(f)||f==='e'||f==='u'||f==='T'||f==='D'||f==='H'||f==='y'){if(f==='s')strip=true;if(f==='r')rflag=true;if(/[euTDHAy]/.test(f)&&a.length===2)i++;continue}
      say('ld:'+a+': bad flag');return {fail:true};
    }
    if(a==='/lib/crt0.o'||a==='/lib/mcrt0.o'||a==='/usr/lib/gcrt0.o'){haveCrt0=true;crt=a;if(a!=='/lib/crt0.o')prof=true;continue}
    var n=fileNode(a);
    if(!n||P.unread(n).prot){say('ld:'+a+': cannot open');return {fail:true}}
    var ob=P.bsdAout.obj(n);
    if(!ob){
      if(n.size===0&&!n.body){continue}
      say('ld:'+a+': bad magic number');return {fail:true};
    }
    if(ob.kind==='o'&&ob.empty){say('ld:'+a+': no namelist');return {fail:true,keep:true}}
    if(ob.kind==='aout'){say('ld:'+a+': '+(ob.mods&&ob.mods.length?'multiply defined':'no namelist'));return {fail:true}}
    files.push({obj:ob,name:a});
  }
  void strip;void rflag;
  if(!files.length&&!haveCrt0)return {nothing:true};
  /* pass 1: what each defines, what is still wanted, in order */
  var def=Object.create(null),undef=[],mods=[],used=[],multi=[],libsSeen={};
  function want(nm){if(!def[nm]&&undef.indexOf(nm)<0)undef.push(nm)}
  if(haveCrt0){want('main');want('exit');def.start=true;def.environ=true}
  files.forEach(function(f){
    if(f.obj){
      (f.obj.defs||[]).forEach(function(nm){
        var common=(f.obj.commons||[]).indexOf(nm)>=0;
        if(def[nm]&&!common&&def[nm]!=='common')multi.push([nm,f.name]);
        def[nm]=common?(def[nm]||'common'):true;
        var k=undef.indexOf(nm);if(k>=0)undef.splice(k,1);
      });
      (f.obj.refs||[]).forEach(want);
      mods=mods.concat(f.obj.mods||[{name:f.obj.name,src:f.obj.src}]);
      return;
    }
    libsSeen[f.lib]=1;
    var again=true;
    while(again){
      again=false;
      undef.slice().forEach(function(nm){
        var has=f.lib==='c'||f.lib==='c_p'?libcHas(nm):f.lib==='m'?libmHas(nm):false;
        if(has){def[nm]=true;undef.splice(undef.indexOf(nm),1);used.push(nm);if(nm==='printf'||nm==='fprintf'){}again=true}
      });
    }
  });
  multi.forEach(function(m){say('_'+m[0]+': ld:'+m[1]+': multiply defined')});
  var U=undef.slice().sort();
  if(U.length){say('Undefined:');U.forEach(function(nm){say('_'+nm)})}
  var ut=0,udt=0,ub=0,us=0;
  files.forEach(function(f){if(f.obj){ut+=f.obj.text||0;udt+=f.obj.data||0;ub+=f.obj.bss||0;us+=(f.obj.nsym||3)*16}});
  var sz=layout(files,crt,strip)||aoutSize(ut,udt,ub,us,used,prof);
  var ok=!U.length&&!multi.length;
  var obj={lang:'c',kind:'aout',mods:mods,libs:Object.keys(libsSeen),text:sz.text,data:sz.data,bss:sz.bss,crt0:haveCrt0};if(sz.syms)obj.syms=sz.syms;if(strip)obj.stripped=true;
  if(!keepObj(o,obj,ok?'-rwxr-xr-x':'-rw-r--r--',sz.size,'ld')){say('ld:'+o+': Permission denied');return {fail:true}}
  return {fail:!ok,out:o};
}
/* the preprocessed text of a source file, or what cpp complained of */
function runCpp(file,plist,lint){
  var D=[],U=[],I=[];
  plist.forEach(function(p){var f=p.charAt(1),v=p.slice(2);if(f==='D'&&v)D.push(v);else if(f==='U')U.push(v);else if(f==='I')I.push(v)});
  if(lint)D.push('lint');
  var n=fileNode(file);
  if(!n||P.unread(n).prot)return {nofile:true};
  return cpp({name:file,text:readText(n),D:D,U:U,I:I,C:lint});
}
function cppText(r){return r.ev.filter(function(e){return e[0]==='o'}).map(function(e){return e[1]}).join('\n')+'\n'}
cmd('cc','/bin',function(a,raw,w){
  var args=w.slice(1),clist=[],llist=[],plist=[],nc=0,nxo=0,outfile=null,cflag=0,sflag=0,eflag=0,exflag=0,pflag=0,oflag=0,proflag=0,crtp=null,gflag=0,wflag=0,chpass=null,exfail=0,O=[];
  function say(l){P.say([l])}
  for(var i=0;i<args.length;i++){
    var x=args[i];
    if(x.charAt(0)==='-'){
      switch(x.charAt(1)){
      case 'S':sflag++;cflag++;continue;
      case 'o':if(++i<args.length){outfile=args[i];if(suffix(outfile)==='c'){say('cc: -o would overwrite '+outfile);P.status(8);return}}continue;
      case 'R':continue;case 'O':oflag++;continue;
      case 'p':proflag++;crtp=x.charAt(2)==='g'?'/usr/lib/gcrt0.o':'/lib/mcrt0.o';continue;case 'f':continue; /* cc.c: -p, mcrt0.o; -pg, gcrt0.o */
      case 'g':gflag++;continue;case 'w':wflag++;continue;
      case 'E':exflag++;pflag++;plist.push(x);cflag++;continue;
      case 'P':pflag++;err('cc: warning: -P option obsolete; you should use -E instead');plist.push(x);cflag++;continue;
      case 'c':cflag++;continue;
      case 'M':exflag++;pflag++;plist.push(x);continue;
      case 'D':case 'I':case 'U':case 'C':plist.push(x);continue;
      case 'L':llist.push(x);continue;
      case 't':chpass=x.slice(2)||'012p';continue;
      case 'B':if(!chpass)chpass='012p';continue;
      case 'd':continue;
      }
    }
    var c=suffix(x),t=x;
    if(c==='c'||c==='s'||exflag){clist.push(x);nc++;t=setSuf(x,'o')}
    if(suffix(t)!=='o'||llist.indexOf(t)<0){llist.push(t);if(suffix(t)==='o')nxo++}
  }
  if(gflag&&oflag){err('cc: warning: -g disables -O');oflag=0}
  if(chpass&&nc){ /* the passes taken from /usr/new, which this machine has not got */
    var pass=chpass.indexOf('p')>=0?'cpp':chpass.indexOf('0')>=0?'ccom':'c2';
    say("Can't find /usr/new"+pass);P.status(100);return;
  }
  var objs={};
  clist.forEach(function(f){
    if(nc>1)say(f+':');
    if(suffix(f)==='s'){assemble(f,f,cflag&&nc===1&&outfile?outfile:setSuf(f,'o'));return}
    var r=runCpp(f,plist,false);
    if(r.nofile){err('0: No source file '+f);exfail++;eflag=8;cflag++;return}
    if(pflag){
      var keepMarks=exflag&&plist.indexOf('-P')<0;
      var pl=[];
      var all=[];
      r.ev.forEach(function(e){if(e[0]==="e"){if(exflag&&pl.length&&!P.piped()){P.say(pl);pl=[]}err(e[1])}else if(keepMarks||!/^# \d+ "/.test(e[1])){pl.push(e[1]);all.push(e[1])}});
      if(exflag)P.say(pl);else P.writeFile(setSuf(f,"i"),all,false);
      if(r.fail){exfail++;eflag++}
      cflag++;return;
    }
    r.ev.forEach(function(e){if(e[0]==='e')err(e[1])});
    if(r.fail){exfail++;eflag++;cflag++;return}
    var src=cppText(r),c=ccom(src,{name:f,w:!!wflag});
    c.msgs.forEach(err);
    if(c.nerrors){cflag++;eflag++;return}
    var asm=vaxAsm(c.unit,{p:!!proflag,g:!!gflag,name:f});
    if(oflag&&P.bsdC2){try{asm=P.bsdC2(asm)}catch(e){}} /* -O: the assembly language through /lib/c2 (c2.js); cc keeps the unoptimized code if c2 fails */
    if(sflag){P.writeFile(nc===1&&outfile?outfile:setSuf(f,'s'),P.lines(asm),false);rememberAsm(asm,{name:f,src:src});return}
    var info=objInfo(c.unit,asm);
    var o={lang:'c',kind:'o',name:f,src:src,defs:info.defs,refs:info.refs,commons:info.commons,text:info.text,data:info.data,bss:info.bss,nsym:info.nsym,syms:info.nm};
    var on=cflag&&nc===1&&outfile?outfile:setSuf(f,'o');
    keepObj(on,o,'-rw-r--r--',info.size);objs[on]=1;
  });
  function assemble(src,name,on){
    var n=fileNode(src);
    if(!n||P.unread(n).prot){say('Assembler:');say('"'+src+'", line 1: Can\'t open source file '+src);say('');cflag++;eflag++;return}
    var r=asObject(readText(n),src);
    if(r.errs.length){say('Assembler:');r.errs.forEach(say);cflag++;eflag++;return}
    keepObj(on,r.obj,'-rw-r--r--',r.size);
  }
  if(!cflag&&llist.length){
    var la=['-X',crtp||'/lib/crt0.o'];if(outfile){la.push('-o',outfile)}
    la=la.concat(llist);if(gflag)la.push('-lg');la.push(proflag?'-lc_p':'-lc');
    var out=[],r2=ld(la,out);
    if(out.length)P.say(out);
    if(r2.fail)eflag=eflag||1;
    if(nc===1&&nxo===1&&!eflag){var on=setSuf(clist[0],'o'),nd=P.named(on);if(nd){P.unlink(P.norm(on));P.bsdAout.tidy()}}
  }
  P.queue(function(){P.status(eflag)});
});
var ASMKEY=P.bsdAout.ASKEY;
P.bsdAs={vaxAs:vaxAs,objSize:objSize}; /* f77 assembles what its passes write with the same as */
P.bsdCcS=function(name,text,opt){ /* cc -S of a source given as text (no #include), with opt.p (-p) and opt.g (-g): the assembly language, or null */
  var r=cpp({name:name,text:text,D:[],U:[],I:[]});if(r.fail)return null;
  var c=ccom(cppText(r),{name:name});if(c.nerrors)return null;
  return vaxAsm(c.unit,{p:!!(opt&&opt.p),g:!!(opt&&opt.g),name:name});
};
function rememberAsm(asm,info){P.save(ASMKEY+hashOf(asm),info);P.bsdAout.tidy()}
function asObject(text,name){
  var a=vaxAs(text,name),obj={lang:'c',kind:'o',name:name,asm:true,text:a.text,data:a.data,bss:a.bss,nsym:a.syms.length,syms:a.nm};
  var known=P.saved(ASMKEY+hashOf(text));
  obj.defs=a.syms.filter(function(s){return s.def&&s.ext}).map(function(s){return s.n.replace(/^_/,'')});
  obj.refs=a.syms.filter(function(s){return !s.def&&s.ext&&!s.comm||(!s.def&&s.used&&!s.comm)}).map(function(s){return s.n.replace(/^_/,'')}).filter(function(n){return obj.defs.indexOf(n)<0});
  obj.commons=a.syms.filter(function(s){return s.comm}).map(function(s){return s.n.replace(/^_/,'')});
  obj.defs=obj.defs.concat(obj.commons);
  if(known&&typeof known.src==='string'){obj.src=known.src;obj.name=known.name}
  if(!a.syms.length)obj.empty=true;
  return {obj:obj,errs:a.errs,size:objSize(a)};
}
cmd('as','/bin',function(a,raw,w){
  var args=w.slice(1),F=[],o='a.out';
  for(var i=0;i<args.length;i++){
    var x=args[i];
    if(x.charAt(0)==='-'){
      var f=x.charAt(1);
      if(f==='o'){if(i+1>=args.length){P.say(['Assembler:','"<argv error>", line 0: -o what???']);P.status(1);return}o=args[++i];continue}
      if(/[LWVRJd]/.test(f)||f==='t')continue;
      P.say(['Assembler:','"<argv error>", line 0: Unknown flag: '+f]);P.status(1);return;
    }
    F.push(x);
  }
  function go(text,name){
    var r=asObject(text,name);
    if(r.errs.length){P.say(['Assembler:'].concat(r.errs));P.status(1);return}
    keepObj(o,r.obj,'-rw-r--r--',r.size);P.status(0);
  }
  if(!F.length){P.input([],function(L){go(P.joined(L),'<stdin>')});return}
  var n=fileNode(F[0]);
  if(!n||P.unread(n).prot){P.say(['Assembler:','"'+F[0]+'", line 1: Can\'t open source file '+F[0],'']);P.status(1);return}
  go(readText(n),F[0]);
});
/* /lib/c2 [-] [in [out]]: lib/c2/c20.c main; the standard input and output when no file is named */
cmd('c2','/lib',function(a,raw,w){
  var F=[];w.slice(1).forEach(function(x){if(x.charAt(0)!=='-'&&x.charAt(0)!=='+')F.push(x)});
  function go(text){
    var out=P.bsdC2?P.bsdC2(text):text;
    if(F.length>1){if(!P.writeFile(F[1],P.lines(out),false)){err("C2: can't create "+F[1]);P.status(1);return}}
    else P.say(P.lines(out));
    P.status(0);
  }
  if(!F.length){P.input([],function(L){go(P.joined(L))});return}
  var n=fileNode(F[0]);
  if(!n||P.unread(n).prot){err("C2: can't find "+F[0]);P.status(1);return}
  go(readText(n));
});
cmd('ld','/bin',function(a,raw,w){
  var out=[],r=ld(w.slice(1),out);
  if(out.length)P.say(out);
  P.queue(function(){P.status(r.fail?1:0)});
});

/* ---------- lint: usr.bin/lint (the SHELL script, lint.c, lpass2.c). Each file: its name and a colon, then cpp -C -Dlint and the
   first pass, whose messages say file(line):; then the second pass over what every file defined and used, with the lint library
   (llib-lc, or llib-port with -p, none with -n) after them ---------- */
cmd('lint','/usr/bin',function(a,raw,w){
  var args=w.slice(1),flags='',plist=[],files=[],out=[],libs=[];
  args.forEach(function(x){
    if(/\.ln$/.test(x))return;
    if(/^-l/.test(x)){libs.push(x.slice(2));return}
    if(/^-[IDU]/.test(x)){plist.push(x);return}
    if(x==='-O'||/^-C./.test(x))return;
    if(x.charAt(0)==='-'){flags+=x.slice(1);return}
    files.push(x);
  });
  var lib=/n/.test(flags)?null:/p/.test(flags)?'port':'c',H=/h/.test(flags),V=/v/.test(flags),X=/x/.test(flags),Uf=/u/.test(flags);
  /* what the first pass writes, file by file (lint.c outdef): LDI at a function's start (bfcode), LUV/LUE at each call, LRV at its end
     when it returns a value, LDI/LDC for data, and at the end of the file LUM for each outside name used (ejobcode), LDX with -x for
     those declared and not used */
  var recs=[];
  files.forEach(function(f,fi){
    out.push(f+':');
    var r=runCpp(f,plist,true);
    if(r.nofile){out.push('0: No source file '+f);return}
    r.ev.forEach(function(e){if(e[0]==='e')out.push(e[1])});
    var c=ccom(cppText(r),{name:f,lint:true,h:H,noargs:V});
    c.msgs.forEach(function(m){out.push(m)});
    if(c.unit.dead)return;
    var u=c.unit,ev=[];
    u.funcs.forEach(function(F){
      ev.push({at:F.line,seq:0,k:F.sym.cls==='static'?'LST':'LDI',name:F.name,file:F.file||f,line:F.line,nargs:F.params.length,types:F.params.map(function(p){return tname(p.at)}),rt:tname(F.t.to),va:F.va,fi:fi});
      if(F.retstat&2)ev.push({at:F.endLine,seq:2,k:'LRV',name:F.name,file:f,line:F.endLine,fi:fi});
    });
    u.uses.forEach(function(x){ev.push({at:x.line,seq:1,k:x.used?'LUV':'LUE',name:x.name,file:f,line:x.line,nargs:x.nargs,types:x.types,rt:x.rt,fi:fi})});
    u.globals.forEach(function(s){
      if(isFn(s.t)||s.cls==='typedef'||s.lev>0)return;
      if(s.cls==='extdef'||s.cls==='static')ev.push({at:s.line,seq:0,k:s.cls==='static'?'LST':'LDI',name:s.name,file:s.file||f,line:s.line,rt:tname(s.t),v:true,fi:fi});
    });
    ev.sort(function(a,b){return a.at-b.at||a.seq-b.seq});
    u.globals.forEach(function(s){if(s.cls==='common'&&!isFn(s.t))ev.push({k:'LDC',name:s.name,file:f,line:s.line,rt:tname(s.t),v:true,fi:fi})});
    u.globals.forEach(function(s){
      if(s.lev>0||s.cls==='typedef'||s.cls==='static')return;
      if(s.useLine)ev.push({k:'LUM',name:s.name,file:f,line:s.useLine,rt:isFn(s.t)?tname(s.t.to):tname(s.t),v:!isFn(s.t),fi:fi});
      else if(X&&(s.cls==='extern'||isFn(s.t)&&!s.defined))ev.push({k:'LDX',name:s.name,file:f,line:s.line,rt:isFn(s.t)?tname(s.t.to):tname(s.t),v:!isFn(s.t),fi:fi});
    });
    recs=recs.concat(ev);
  });
  if(lib){var LB=LLIB[lib],lf='llib-l'+lib;Object.keys(LB).forEach(function(k){var p=LB[k].split('|');recs.push({k:'LIB',name:k,file:lf,line:+p[4],v:p[0].charAt(0)==='V',rt:p[0].replace(/^V/,''),nargs:+p[1],types:p.slice(5),rval:p[3]==='1',va:+p[2]})})}
  if(lib==='port'&&!Uf)out.push('_iob used( llib-port(25) ), but not defined');
  /* lpass2.c: three passes over them (definitions; commons and declarations; uses), then each name, in the order first met */
  var Q=Object.create(null),order=[],USED=1,VUSED=2,EUSED=4,RVAL=8,VARARGS=64;
  recs.forEach(function(r){if(!Q[r.name]){Q[r.name]={dec:null};order.push(r.name)}});
  function where(file,line){return file+'('+line+')'}
  function setuse(q,r){
    if(!q.dec){q.dec=r.k;q.rt=r.rt;q.v=r.v;q.va=r.va;q.use=r.va>=0&&r.k!=='LUV'&&r.k!=='LUE'?VARARGS:0;q.nargs=r.nargs||0;q.types=r.types||[];q.file=r.file;q.line=r.line;if(r.k==='LIB'&&r.rval)q.use|=RVAL}
    switch(r.k){case 'LRV':q.use|=RVAL;return;case 'LUV':q.use|=VUSED|USED;return;case 'LUE':q.use|=EUSED|USED;return;case 'LUM':q.use|=USED;return}
  }
  function isOne(k,set){return set.indexOf(k)>=0}
  function chk(q,r){
    setuse(q,r);
    var vv='\t'+where(q.file,q.line)+'  ::  '+where(r.file,r.line);
    if(isOne(q.dec,['LDI','LIB','LUV','LUE','LST'])&&isOne(r.k,['LUV','LIB','LUE'])&&!q.v){
      if(q.nargs!==r.nargs){if(!(q.use&VARARGS))out.push(r.name+': variable # of args.'+vv)}
      var n=Math.min(q.nargs,r.nargs);if(q.use&VARARGS&&q.va>0)n=Math.min(n,q.va);
      for(var i=0;i<n;i++){
        var dt=q.types[i],ut=r.types[i],u2=typeof ut==='object'?ut.t:ut,cst=typeof ut==='object'&&ut.c;
        if(dt===u2||cst&&(dt==='u'&&u2==='i'||dt==='ul'&&u2==='l'))continue;
        out.push(r.name+', arg. '+(i+1)+' used inconsistently'+vv);
      }
    }
    if(isOne(q.dec,['LDI','LIB','LUV','LST'])&&r.k==='LUV'&&q.rt!==r.rt)out.push(r.name+' value used inconsistently'+vv);
    if(isOne(q.dec,['LDI','LST'])&&isOne(r.k,['LDI','LIB','LST']))out.push(r.name+' multiply declared'+vv);
    if(isOne(q.dec,['LDI','LIB','LDX','LDC','LUM','LST'])&&isOne(r.k,['LDX','LDC','LUM'])&&q.rt!==r.rt)out.push(r.name+' value declared inconsistently'+vv);
  }
  [['LDI','LIB','LST'],['LDC','LDX'],['LRV','LUV','LUE','LUM']].forEach(function(m){
    recs.forEach(function(r){if(m.indexOf(r.k)<0)return;var q=Q[r.name];if(q.dec)chk(q,r);else setuse(q,r)});
  });
  order.forEach(function(k){
    var q=Q[k];if(!q.dec)return;
    var nu=0,nd=0,uses=q.use;
    if(!(uses&USED)&&q.dec!=='LIB'&&k!=='main')nu=1;
    if(q.v){if(q.dec==='LIB')nu=nd=0;else if(q.dec==='LDX'?X:/^(LUM)$/.test(q.dec))nd=1}
    if(!Uf&&(nu||nd)){
      var kind=nu&&nd?'declared':nu?'defined':'used';
      out.push(k+' '+kind+'( '+where(q.file,q.line)+' ), but '+(nu&&nd?'never used or defined':nu?'never used':'not defined'));
    }
    if((uses&(RVAL|EUSED))===(RVAL|EUSED))out.push((q.dec==='LST'?where(q.file,q.line)+':':'')+k+' returns value which is '+(uses&VUSED?'sometimes':'always')+' ignored');
    if((uses&(RVAL|VUSED))===VUSED&&isOne(q.dec,['LDI','LIB','LST']))out.push((q.dec==='LST'?where(q.file,q.line)+':':'')+k+' value is used, but none returned');
  });
  P.say(out);
});
})(window.Phosphor);
