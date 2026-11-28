/* PHOSPHOR-9 terminal: machine "irix-1993", the C compiler of the IRIS Development Option (C 3.10.1, the ANSI C of IRIX 4.0.5), and
   the programs it makes. cc is the driver: acpp (the preprocessor), accom (the front end, which by default takes ANSI C without
   __STDC__ defined: -xansi), then ugen, as1 and ld. The language is a subset of C that covers what small programs use: the base types
   (char is unsigned, as on the MIPS; short 2 bytes, int, long and pointers 4, float 4, double 8; no long long), pointers,
   arrays, structs, unions and their bit-fields, enums and typedefs, functions and function pointers, variable argument lists through
   <stdarg.h> and <varargs.h>, every operator, if, while, do, for, switch (its case labels anywhere in its body), break, continue, return and goto,
   with the C library a program commonly calls (stdio, string, stdlib, ctype; math with -lm; the Graphics Library with -lgl_s). The
   program it makes runs as a MIPS process would: big-endian memory with the data at 0x10000000 and the stack below 0x80000000, a word
   read at an odd address a Bus error, a null pointer a Segmentation fault, an integer divided by 0 a Floating exception, each with a
   core file, as csh or sh says it. cc -v tells each pass as the driver runs it, and its times. cc -S stops after ugen, which writes the
   assembler for each source as name.s (ugen.js; with -O2 uopt first, uopt.js).
   The diagnostics are accom's own, from its message table (accom of C 3.10.1, by number, warnings with theirs: "accom: Warning 201: f.c,
   line 12: possible precedence confusion, ops | and ==", the source line, and a line of dashes up to the place, as the C 3.10 release
   notes show it); acpp's are GNU cpp's ("f.c:2: foo.h: No such file or directory"); ld's list what is undefined after "Undefined:".
   Which messages count as errors and which as warnings follows pcc, from which accom comes.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';

/* ---------- accom's messages, by number (its message table) ---------- */
var MSG={4:'%s undefined',308:'variable in outer block of function renames parameter %s',75:'loop not entered at top',100:'statement not reached',156:'unsupported character escape \\%s, using %s',51:'illegal character: %s (octal)',314:'Trailing comma in enumeration is illegal: accepted as extension (ANSI C 3.5.2.2)',111:'undeclared initializer name %s',18:"can't take & of %s",20:'case not in switch',23:'integer constant expected',29:'default not inside switch',31:'integer division by 0',
  33:'duplicate case in switch, %d',34:'duplicate default in switch',36:'empty character constant illegal(ANSI 3.1.3.4)',50:'illegal break',53:'illegal combination of pointer and integer, op %s',
  55:'illegal continue',58:'illegal function',60:'illegal indirection',61:'illegal initialization',63:'illegal member use: %s',66:'illegal pointer combination',67:'illegal pointer subtraction',
  76:'member of structure or union required',85:'null dimension',89:'operands of %s have 1) incompatible types or 2) disallowed type(s)',90:'pointer required',96:'redeclaration of %s',
  103:'struct/union or struct/union pointer required',108:'too many initializers',110:'unacceptable operand of &',112:'undefined structure or union',114:'unknown size',116:'void function %s cannot return value',289:'types : %s',328:'function returns void, so return <expression> is illegal',
  117:'void type for %s',118:'void type illegal in expression',143:'illegal use of void. void specifies that the function has no parameters(ANSI 3.5.4.3)',
  201:'possible precedence confusion, ops %s and %s',229:'modifiable lvalue (3.2.2.1) required for assignment operators (3.3.16) and increment and decrement(ANSI 3.3.2.1,3.3.2.4)',
  235:'Non-portable character constant (more than 1 character)(ANSI 3.1.3.4)',249:'Actual parameters count %d while formal parameter count is %d',
  259:'lhs of assignment is not an lvalue. A modifiable lvalue is required',336:'Only one function body named %s allowed',
  39:'field too big',56:'illegal field size',57:'illegal field type',72:'illegal use of field (ANSI 3.5.2.1)',120:'zero size field',232:'sizeof is illegal on a bit field(ANSI 3.3.3.4)',
  309:'Only int, signed int, unsigned int bit-fields defined in ANSI C. char, short, and long versions are allowed as an extension (ANSI C 3.5.2.1)',324:'long long in case or switch statement may be truncated',296:'Value does not fit in 32 bits: truncated'};
function fmtMsg(n,args){var i=0;return MSG[n].replace(/%[sd]/g,function(){var v=args[i++];return v===undefined?'':String(v)})}
function Stop(){} /* compilation given up: what was said is said */
function SynErr(){} SynErr.prototype=Object.create(Stop.prototype); /* cc -cckr: a syntax error ccom's yacc recovers from */

/* ---------- the headers: what each declares, for the compiler, with the macros of IRIX 4.0.5's own headers as a program sees them
   (their values, under the same #if's; getc, putc, feof, ferror, clearerr and <ctype.h>'s is... are the library's functions here).
   limits.h's DBL_DIG, DBL_MAX, DBL_MIN and FLT_DIG and float.h's own stand on the real files' lines, the first with a blank where the
   comment was, for /usr/lib/cpp's "redefined" (cc -cckr with both). The files themselves are in /usr/include ---------- */
var HDR={
  'stdio.h':'#ifndef __STDIO_H__\n#define __STDIO_H__\n#ifndef _SIZE_T_\n#define _SIZE_T_\ntypedef unsigned int size_t;\n#endif\ntypedef unsigned fpos_t;\ntypedef struct {int _cnt;unsigned char *_ptr;unsigned char *_base;char _flag;char _file;} FILE;\n'+
    '#define _IOFBF 0000\n#define _IONBF 0004\n#define _IOLBF 0100\n#define _IOREAD 0001\n#define _IOWRT 0002\n#define _IOMYBUF 0010\n#define _IOEOF 0020\n#define _IOERR 0040\n#define _IORW 0200\n#define _SBFSIZ 8\n#define BUFSIZ 8192\n'+
    '#ifndef NULL\n#define NULL 0\n#endif\n#define EOF (-1)\n#define stdin (&_iob[0])\n#define stdout (&_iob[1])\n#define stderr (&_iob[2])\n#ifndef SEEK_SET\n#define SEEK_SET 0\n#define SEEK_CUR 1\n#define SEEK_END 2\n#endif\n'+
    '#define FOPEN_MAX 100\n#define _NFILE FOPEN_MAX\n#define FILENAME_MAX 255\n#define TMP_MAX 17576\n#define _P_tmpdir "/usr/tmp/"\n#define L_tmpnam (sizeof(_P_tmpdir) + 15)\nextern FILE _iob[_NFILE];\n'+
    'int printf(const char *,...);int fprintf(FILE *,const char *,...);int sprintf(char *,const char *,...);int vprintf(const char *,char *);int vfprintf(FILE *,const char *,char *);int vsprintf(char *,const char *,char *);'+
    'int scanf(const char *,...);int fscanf(FILE *,const char *,...);int sscanf(const char *,const char *,...);int getchar(void);int putchar(int);int getc(FILE *);int putc(int,FILE *);int fgetc(FILE *);int fputc(int,FILE *);char *gets(char *);'+
    'FILE *tmpfile(void);char *tmpnam(char *);FILE *freopen(const char *,const char *,FILE *);'+
    'char *fgets(char *,int,FILE *);int puts(const char *);int fputs(const char *,FILE *);int ungetc(int,FILE *);FILE *fopen(const char *,const char *);int fclose(FILE *);int fflush(FILE *);int feof(FILE *);int ferror(FILE *);'+
    'void clearerr(FILE *);void rewind(FILE *);void perror(const char *);size_t fread(void *,size_t,size_t,FILE *);size_t fwrite(const void *,size_t,size_t,FILE *);int fileno(FILE *);'+
    'void setbuf(FILE *,char *);int setvbuf(FILE *,char *,int,size_t);int fseek(FILE *,long int,int);long int ftell(FILE *);int fgetpos(FILE *,fpos_t *);int fsetpos(FILE *,const fpos_t *);int remove(const char *);int rename(const char *,const char *);\n#if (defined(__EXTENSIONS__) || defined(_POSIX_SOURCE))\n'+
    'FILE *fdopen(int,const char *);FILE *popen(const char *,const char *);char *ctermid(char *);char *cuserid(char *);int pclose(FILE *);int system(const char *);\n#define L_ctermid 9\n#define L_cuserid 9\n#define P_tmpdir _P_tmpdir\n'+
    '#if !defined(_POSIX_SOURCE)\nchar *tempnam(const char *,const char *);char *mktemp(char *);int mkstemp(char *);int getw(FILE *);int putw(int,FILE *);int setbuffer(FILE *,char *,int);int setlinebuf(FILE *);\n#endif\n#endif\n#endif',
  'stdlib.h':'#ifndef __STDLIB_H__\n#define __STDLIB_H__\n#ifndef NULL\n#define NULL 0\n#endif\n#define EXIT_FAILURE 1\n#define EXIT_SUCCESS 0\n#define RAND_MAX 32767\n#define MB_CUR_MAX 1\ntypedef struct __div_s {int quot, rem;} div_t;\n'+
    'typedef struct __ldiv_s {long int quot, rem;} ldiv_t;\n#ifndef _SIZE_T_\n#define _SIZE_T_\ntypedef unsigned int size_t;\n#endif\n#ifndef _WCHAR_T_\n#define _WCHAR_T_\ntypedef unsigned char wchar_t;\n#endif\n'+
    'int atoi(const char *);long atol(const char *);double atof(const char *);long strtol(const char *,char **,int);unsigned long strtoul(const char *,char **,int);double strtod(const char *,char **);void *malloc(size_t);'+
    'void *calloc(size_t,size_t);void *realloc(void *,size_t);void free(void *);void exit(int);void abort(void);int abs(int);long labs(long);int rand(void);void srand(unsigned);char *getenv(const char *);int system(const char *);'+
    'void qsort(void *,size_t,size_t,int (*)(const void *,const void *));void *bsearch(const void *,const void *,size_t,size_t,int (*)(const void *,const void *));int atexit(void (*)(void));'+
    'div_t div(int,int);ldiv_t ldiv(long int,long int);int mblen(const char *,size_t);int mbtowc(wchar_t *,const char *,size_t);int wctomb(char *,wchar_t);size_t mbstowcs(wchar_t *,const char *,size_t);size_t wcstombs(char *,const wchar_t *,size_t);'+
    '\n#if defined(__EXTENSIONS__) || defined(_POSIX_SOURCE)\nint putenv(const char *);\n#endif\n#endif',
  'string.h':'#ifndef __STRING_H__\n#define __STRING_H__\n#ifndef NULL\n#define NULL 0\n#endif\n#ifndef _SIZE_T_\n#define _SIZE_T_\ntypedef unsigned int size_t;\n#endif\n'+
    'size_t strlen(const char *);char *strcpy(char *,const char *);char *strncpy(char *,const char *,size_t);char *strcat(char *,const char *);char *strncat(char *,const char *,size_t);int strcmp(const char *,const char *);'+
    'int strncmp(const char *,const char *,size_t);char *strchr(const char *,int);char *strrchr(const char *,int);char *strstr(const char *,const char *);char *strdup(const char *);void *memset(void *,int,size_t);'+
    'void *memcpy(void *,const void *,size_t);void *memmove(void *,const void *,size_t);int memcmp(const void *,const void *,size_t);'+
    'void *memchr(const void *,int,size_t);size_t strcspn(const char *,const char *);char *strpbrk(const char *,const char *);size_t strspn(const char *,const char *);char *strtok(char *,const char *);char *strerror(int);'+
    'int strcoll(const char *,const char *);size_t strxfrm(char *,const char *,size_t);void *memccpy(void *,const void *,int,int);int strcasecmp(const char *,const char *);int strncasecmp(const char *,const char *,size_t);\n#endif',
  'strings.h':'#ifndef __BSD_STRINGS_H__\n#define __BSD_STRINGS_H__\n#include <string.h>\nchar *index(const char *,int);char *rindex(const char *,int);\n#endif',
  'memory.h':'#ifndef __MEMORY_H__\n#define __MEMORY_H__\nvoid *memset(void *,int,unsigned);void *memcpy(void *,const void *,unsigned);int memcmp(const void *,const void *,unsigned);\n#endif',
  'ctype.h':'#ifndef __CTYPE_H__\n#define __CTYPE_H__\n#define _U 01\n#define _L 02\n#define _N 04\n#define _S 010\n#define _P 020\n#define _C 040\n#define _B 0100\n#define _X 0200\n'+
    'int isalpha(int);int isupper(int);int islower(int);int isdigit(int);int isxdigit(int);int isalnum(int);int isspace(int);int ispunct(int);int isprint(int);int isgraph(int);int iscntrl(int);int isascii(int);int toupper(int);int tolower(int);'+
    'int toascii(int);\n#endif',
  'math.h':'#ifndef __MATH_H__\n#define __MATH_H__\n'+
    'double sqrt(double);double pow(double,double);double exp(double);double log(double);double log10(double);double sin(double);double cos(double);double tan(double);double asin(double);double acos(double);double atan(double);'+
    'double atan2(double,double);double sinh(double);double cosh(double);double tanh(double);double floor(double);double ceil(double);double fabs(double);double fmod(double,double);double hypot(double,double);double ldexp(double,int);'+
    'double frexp(double,int *);double modf(double,double *);\n'+
    '#ifndef HUGE_VAL\n#define HUGE_VAL 1.8e308\n#endif\n#if (defined(__EXTENSIONS__) && !defined(_POSIX_SOURCE))\n#define M_E 2.7182818284590452354\n#define M_LOG2E 1.4426950408889634074\n#define M_LOG10E 0.43429448190325182765\n'+
    '#define M_LN2 0.69314718055994530942\n#define M_LN10 2.30258509299404568402\n#define M_PI 3.14159265358979323846\n#define M_PI_2 1.57079632679489661923\n#define M_PI_4 0.78539816339744830962\n#define M_1_PI 0.31830988618379067154\n'+
    '#define M_2_PI 0.63661977236758134308\n#define M_2_SQRTPI 1.12837916709551257390\n#define M_SQRT2 1.41421356237309504880\n#define M_SQRT1_2 0.70710678118654752440\n#ifndef HUGE\n#define HUGE 3.40282347e+38\n#endif\n'+
    'long random(void);int srandom(unsigned);char *initstate(unsigned int,char *,int);char *setstate(char *);double drand48(void);double erand48(unsigned short [3]);long lrand48(void);long nrand48(unsigned short [3]);'+
    'long mrand48(void);long jrand48(unsigned short [3]);void srand48(long);unsigned short *seed48(const unsigned short [3]);void lcong48(const unsigned short [7]);\n#endif\n#endif',
  'time.h':'#ifndef __TIME_H__\n#define __TIME_H__\n#ifndef NULL\n#define NULL 0\n#endif\n#define CLOCKS_PER_SEC 1000000\n#ifndef _CLOCK_T_\n#define _CLOCK_T_\ntypedef long clock_t;\n#endif\n#ifndef _TIME_T_\n#define _TIME_T_\ntypedef long time_t;\n'+
    '#endif\n#ifndef _SIZE_T_\n#define _SIZE_T_\ntypedef unsigned int size_t;\n#endif\nstruct tm {int tm_sec;int tm_min;int tm_hour;int tm_mday;int tm_mon;int tm_year;int tm_wday;int tm_yday;int tm_isdst;};\n'+
    'time_t time(time_t *);char *ctime(const time_t *);clock_t clock(void);time_t mktime(struct tm *);double difftime(time_t,time_t);char *asctime(const struct tm *);struct tm *gmtime(const time_t *);struct tm *localtime(const time_t *);'+
    'size_t strftime(char *,size_t,const char *,const struct tm *);\n#if (defined(__EXTENSIONS__) || defined(_POSIX_SOURCE))\n#ifndef CLK_TCK\n'+
    '#define CLK_TCK 100\n#endif\n#endif\n#endif',
  'unistd.h':'#ifndef __UNISTD_H__\n#define __UNISTD_H__\n#include <sys/types.h>\n#include <time.h>\n#include <utime.h>\n#ifndef SEEK_SET\n#define SEEK_SET 0\n#define SEEK_CUR 1\n#define SEEK_END 2\n#endif\n#ifndef R_OK\n#define R_OK 4\n#define W_OK 2\n#define X_OK 1\n'+
    '#define F_OK 0\n#endif\n#define F_ULOCK 0\n#define F_LOCK 1\n#define F_TLOCK 2\n#define F_TEST 3\n#define GF_PATH "/etc/group"\n#define PF_PATH "/etc/passwd"\n#ifndef _POSIX_VERSION\n#define _POSIX_VERSION 198808L\n#endif\n'+
    '#define _POSIX_JOB_CONTROL 1\n#define _POSIX_SAVED_IDS 1\n#define _POSIX_VDISABLE 0xff\n#define STDIN_FILENO 0\n#define STDOUT_FILENO 1\n#define STDERR_FILENO 2\n#define __SYSSGI_H__\n#define SGI_SYSID 1\n#define SGI_RDUBLK 2\n'+
    '#define SGI_TUNE 3\n#define SGI_IDBG 4\n#define SGI_INVENT 5\n#define SGI_RDNAME 6\n#define SGI_SETLED 7\n#define SGI_SETNVRAM 8\n#define SGI_GETNVRAM 9\n#define SGI_ENABLE_FTIMER 10\n#define SGI_DISABLE_FTIMER 11\n'+
    '#define SGI_QUERY_FTIMER 12\n#define SGI_QUERY_CYCLECNTR 13\n#define SGI_PROCSZ 14\n#define SGI_SIGACTION 15\n#define SGI_SIGPENDING 16\n#define SGI_SIGPROCMASK 17\n#define SGI_SIGSUSPEND 18\n#define SGI_SETSID 20\n#define SGI_SETPGID 21\n'+
    '#define SGI_SYSCONF 22\n#define SGI_WAIT4 23\n#define SGI_PATHCONF 24\n#define SGI_READB 30\n#define SGI_WRITEB 31\n#define SGI_SETGROUPS 40\n#define SGI_GETGROUPS 41\n#define SGI_ENABLE_FASTCLOCK 50\n#define SGI_DISABLE_FASTCLOCK 51\n'+
    '#define SGI_SETTIMEOFDAY 52\n#define SGI_SETTIMETRIM 53\n#define SGI_GETTIMETRIM 54\n#define SGI_SPROFIL 55\n#define SGI_RUSAGE 56\n#define SGI_SIGSTACK 57\n#define SGI_SIGSTATUS 58\n#define SGI_NETPROC 59\n#define SGI_SIGALTSTACK 60\n'+
    '#define SGI_BDFLUSHCNT 61\n#define SGI_SSYNC 62\n#define SGI_NFSCNVT 63\n#define SGI_RMI_FIXECC 100\n#define SGI_R4K_CERRS 101\n#define RMI_ECC_OFF 0\n#define RMI_ECC_ON 1\n#define _INT_ARG_MAX 1\n#define _INT_CHILD_MAX 2\n'+
    '#define _INT_CLK_TCK 3\n#define _INT_NGROUPS_MAX 4\n#define _INT_OPEN_MAX 5\n#define _INT_JOB_CONTROL 6\n#define _INT_SAVED_IDS 7\n#define _INT_VERSION 8\n#define _INT_LINK_MAX 1\n#define _INT_MAX_CANON 2\n#define _INT_MAX_INPUT 3\n'+
    '#define _INT_NAME_MAX 4\n#define _INT_PATH_MAX 5\n#define _INT_PIPE_BUF 6\n#define _INT_CHOWN_RESTRICTED 7\n#define _INT_NO_TRUNC 8\n#define _INT_VDISABLE 9\n#define PATHCONF 1\n#define FPATHCONF 2\n#define GET_SYSID SGI_SYSID\n'+
    '#define MAXSYSIDSIZE 64\n#define SGI_INV_SIZEOF 1\n#define SGI_INV_READ 2\n#define SGI_NVSTRSIZE 128\n#define _SC_ARG_MAX _INT_ARG_MAX\n#define _SC_CHILD_MAX _INT_CHILD_MAX\n#define _SC_CLK_TCK _INT_CLK_TCK\n'+
    '#define _SC_NGROUPS_MAX _INT_NGROUPS_MAX\n#define _SC_OPEN_MAX _INT_OPEN_MAX\n#define _SC_JOB_CONTROL _INT_JOB_CONTROL\n#define _SC_SAVED_IDS _INT_SAVED_IDS\n#define _SC_VERSION _INT_VERSION\n#define _PC_LINK_MAX _INT_LINK_MAX\n'+
    '#define _PC_MAX_CANON _INT_MAX_CANON\n#define _PC_MAX_INPUT _INT_MAX_INPUT\n#define _PC_NAME_MAX _INT_NAME_MAX\n#define _PC_PATH_MAX _INT_PATH_MAX\n#define _PC_PIPE_BUF _INT_PIPE_BUF\n#define _PC_CHOWN_RESTRICTED _INT_CHOWN_RESTRICTED\n'+
    '#define _PC_NO_TRUNC _INT_NO_TRUNC\n#define _PC_VDISABLE _INT_VDISABLE\n#ifdef __EXTENSIONS__\n#define _DF_NOFORK 0x1\n#define _DF_NOCHDIR 0x2\n#define _DF_NOCLOSE 0x4\n#endif\n'+
    'pid_t fork(void);int execl(const char *,const char *,...);int execv(const char *,const char **);int execle(const char *,const char *,...);int execve(const char *,const char **,const char **);int execlp(const char *,const char *,...);'+
    'int execvp(const char *,const char **);void _exit(int);uint alarm(uint);int pause(void);uint sleep(uint);pid_t getpid(void);pid_t getppid(void);uid_t getuid(void);uid_t geteuid(void);gid_t getgid(void);gid_t getegid(void);'+
    'int setuid(uid_t);int setgid(gid_t);int setreuid(int,int);int setregid(int,int);int getgroups(int,gid_t *);char *getlogin(void);char *cuserid(char *);pid_t setsid(void);int setpgid(pid_t,pid_t);\n#ifdef _BSD_COMPAT\n'+
    'int getpgrp(int);int setpgrp(int,int);int setgroups(int,int *);int initgroups(char *,int);\n#else\npid_t getpgrp(void);int setpgrp(void);int setgroups(int,gid_t *);int initgroups(char *,gid_t);\n#endif\n'+
    'int BSDsetpgrp(int,int);int BSDsetgroups(int,int *);int BSDinitgroups(char *,int);char *getenv(const char *);char *ctermid(char *);char *ttyname(int);int isatty(int);long sysconf(int);int chdir(const char *);char *getcwd(char *,int);'+
    'char *getwd(char *);int link(const char *,const char *);int unlink(const char *);int symlink(const char *,const char *);int rmdir(const char *);int rename(const char *,const char *);int access(const char *,int);'+
    'int chown(const char *,uid_t,gid_t);int fchown(int,uid_t,gid_t);int utime(const char *,struct utimbuf *);long pathconf(const char *,int);long fpathconf(int,int);int pipe(int *);int dup(int);int dup2(int,int);int close(int);'+
    'int read(int,void *,unsigned int);int write(int,const void *,unsigned int);off_t lseek(int,off_t,int);int lockf(int,int,long);pid_t tcgetpgrp(int);int tcsetpgrp(int,pid_t);int truncate(char *,long);int ftruncate(int,long);\n'+
    '#ifdef __EXTENSIONS__\nint _daemonize(int,int,int,int);char *_getpty(int *,int,mode_t,int);\n#endif\n#endif',
  'sys/types.h':'#ifndef __SYS_TYPES_H__\n#define __SYS_TYPES_H__\ntypedef struct { int r[1]; } *physadr;\ntypedef long daddr_t;\ntypedef char *caddr_t;\ntypedef unsigned char unchar;\ntypedef unsigned short ushort;\ntypedef unsigned int uint;\n'+
    'typedef unsigned long ulong;\ntypedef ulong ino_t;\ntypedef short cnt_t;\n#ifndef _TIME_T_\n#define _TIME_T_\ntypedef long time_t;\n#endif\ntypedef int label_t[12];\ntypedef short dev_t;\ntypedef long off_t;\n'+
    'typedef unsigned long paddr_t;\ntypedef int key_t;\ntypedef unsigned char use_t;\ntypedef short sysid_t;\ntypedef short index_t;\ntypedef unsigned int lock_t;\ntypedef signed char cpuid_t;\n#ifndef _SIZE_T_\n#define _SIZE_T_\n'+
    'typedef unsigned int size_t;\n#endif\ntypedef unsigned char u_char;\ntypedef unsigned short u_short;\ntypedef unsigned int u_int;\ntypedef unsigned long u_long;\ntypedef long swblk_t;\ntypedef u_short uid_t;\ntypedef u_short gid_t;\n'+
    'typedef int pid_t;\ntypedef short nlink_t;\ntypedef ushort mode_t;\n#define NBBY 8\n#ifndef FD_SETSIZE\n#define FD_SETSIZE 256\n#endif\ntypedef unsigned long fd_mask;\n#define NFDBITS (sizeof(fd_mask) * NBBY)\n#ifndef howmany\n'+
    '#define howmany(x, y) (((x)+((y)-1))/(y))\n#endif\ntypedef struct fd_set {fd_mask fds_bits[howmany(FD_SETSIZE, NFDBITS)];} fd_set;\n#define FD_SET(n, p) ((p)->fds_bits[(n)/NFDBITS] |= (1 << ((n) % NFDBITS)))\n'+
    '#define FD_CLR(n, p) ((p)->fds_bits[(n)/NFDBITS] &= ~(1 << ((n) % NFDBITS)))\n#define FD_ISSET(n, p) ((p)->fds_bits[(n)/NFDBITS] & (1 << ((n) % NFDBITS)))\n#endif',
  'limits.h':'#ifndef __LIMITS_H__\n#define __LIMITS_H__\n#define CHAR_BIT 8\n#define CHAR_MAX UCHAR_MAX\n#define CHAR_MIN 0\n#define SCHAR_MAX 127\n#define SCHAR_MIN (-128)\n#define UCHAR_MAX 255\n#define SHRT_MAX 32767\n#define SHRT_MIN (-32768)\n'+
    '#define USHRT_MAX 65535\n#define INT_MAX 2147483647\n#define INT_MIN (-2147483647-1)\n#define UINT_MAX 4294967295\n#define LONG_MAX 2147483647\n#define LONG_MIN (-2147483647-1)\n#define ULONG_MAX 4294967295\n#define MB_LEN_MAX 1\n'+
    '#if (defined(__EXTENSIONS__) || defined(_POSIX_SOURCE))\n#define NGROUPS_MAX 16\n#define LINK_MAX 30000\n#define NAME_MAX 255\n#define PATH_MAX 1024\n#define PID_MAX 30000\n#define PIPE_BUF 10240\n#define PIPE_MAX 10240\n'+
    '#define UID_MAX 60000\n#ifndef CLK_TCK\n#define CLK_TCK 100\n#endif\n#define WORD_BIT 32\n#define _POSIX_ARG_MAX 4096\n#define _POSIX_CHILD_MAX 6\n#define _POSIX_LINK_MAX 8\n#define _POSIX_MAX_CANON 255\n#define _POSIX_MAX_INPUT 255\n'+
    '#define _POSIX_NAME_MAX 14\n#define _POSIX_NGROUPS_MAX 0\n#define _POSIX_OPEN_MAX 16\n#define _POSIX_PATH_MAX 255\n#define _POSIX_PIPE_BUF 512\n#define MAX_CANON _POSIX_MAX_CANON\n#define MAX_INPUT _POSIX_MAX_INPUT\n#endif\n'+
    '#if (defined(__EXTENSIONS__) && !defined(_POSIX_SOURCE))\n#define ARG_MAX 5120\n#define OPEN_MAX 20\n'+'\n'.repeat(48)+'#define DBL_DIG 15 \n#define DBL_MAX 1.7976931348623157e+308 \n#define DBL_MIN 2.2250738585072014e-308 \n#define FCHR_MAX 2147483647\n'+
    '#define FLT_DIG 6 \n#ifdef __STDC__\n#define FLT_MAX 3.40282347e+38F\n#define FLT_MIN 1.17549435e-38F\n#else\n#define FLT_MAX 3.40282347e+38\n#define FLT_MIN 1.17549435e-38\n#endif\n#ifndef HUGE_VAL\n#define HUGE_VAL 1.8e308\n#endif\n'+
    '#define PASS_MAX 8\n#define STD_BLK 1024\n#define SYS_NMLN 9\n#define USI_MAX 4294967295\n#endif\n#endif',
  'float.h':'#ifndef __FLOAT_H__\n#define __FLOAT_H__\n#define FLT_RADIX 2\n#define FLT_ROUNDS 1\n#define FLT_MANT_DIG 24\n#define DBL_MANT_DIG 53\n#define LDBL_MANT_DIG DBL_MANT_DIG\n#ifdef __STDC__\n#define FLT_EPSILON 1.19209290e-07F\n'+
    '#define FLT_MIN 1.17549435e-38F\n#define FLT_MAX 3.40282347e+38F\n#else\n#define FLT_EPSILON 1.19209290e-07\n#define FLT_MIN 1.17549435e-38\n#define FLT_MAX 3.40282347e+38\n#endif\n#define DBL_EPSILON 2.2204460492503131e-16\n'+
    '#define LDBL_EPSILON DBL_EPSILON\n'+'\n'.repeat(54)+'#define FLT_DIG 6\n#define DBL_DIG 15\n#define LDBL_DIG DBL_DIG\n#define FLT_MIN_EXP -125\n#define DBL_MIN_EXP -1021\n#define LDBL_MIN_EXP DBL_MIN_EXP\n'+'\n'.repeat(10)+'#define DBL_MIN 2.2250738585072014e-308\n'+
    '#define LDBL_MIN DBL_MIN\n#define FLT_MIN_10_EXP -37\n#define DBL_MIN_10_EXP -307\n#define LDBL_MIN_10_EXP DBL_MIN_10_EXP\n#define FLT_MAX_EXP 128\n#define DBL_MAX_EXP 1024\n#define LDBL_MAX_EXP DBL_MAX_EXP\n'+
    '\n'.repeat(12)+'#define DBL_MAX 1.7976931348623157e+308\n#define LDBL_MAX DBL_MAX\n#define FLT_MAX_10_EXP 38\n#define DBL_MAX_10_EXP 308\n#define LDBL_MAX_10_EXP DBL_MAX_10_EXP\n#endif',
  'errno.h':'#ifndef __ERRNO_H__\n#define __ERRNO_H__\n#include <sys/errno.h>\nextern int errno;\nextern char *_sys_errlist[];\nextern int _sys_nerr;\nextern int _oserror(void);\nextern int _setoserror(const int);\n'+
    '#if (defined(__EXTENSIONS__) && !defined(_POSIX_SOURCE))\nextern char *sys_errlist[];\nextern int sys_nerr;\nextern void perror(const char *);\nextern char *strerror(int);\nextern int oserror(void);\nextern int setoserror(const int);\n#endif\n#endif',
  'signal.h':'#ifndef __SIGNAL_H__\n#define __SIGNAL_H__\n#include <sys/signal.h>\nint raise(int);\n#if (defined(__EXTENSIONS__) || defined(_POSIX_SOURCE))\n#define ADDSIGS 1\n#define DELSIGS 2\n'+
    '#define sgi_siganyset(setptr) (sgi_sigffset(setptr,0) != 0)\nint sigaddset(sigset_t *,int);\nint sigdelset(sigset_t *,int);\nint sigemptyset(sigset_t *);\nint sigfillset(sigset_t *);\nint sigismember(sigset_t *,int);\n'+
    'int sgi_altersigs(int,sigset_t *,int[]);\nint sgi_sigffset(sigset_t *,int);\nint sgi_dumpset(sigset_t *);\nint sigaction(int, struct sigaction *, struct sigaction *);\nint sigprocmask(int, sigset_t *, sigset_t *);\n'+
    'int sigpending(sigset_t *);\nint sigsuspend(sigset_t *);\n#if !defined(_POSIX_SOURCE)\nvoid (*sigset(int, void (*)()))();\nint sigaltstack(stack_t *, stack_t *);\nint psignal(unsigned, char *);\n#endif\n#endif\n#endif',
  'sys/signal.h':'#ifndef __SYS_SIGNAL_H__\n#define __SYS_SIGNAL_H__\n#define SIGHUP 1\n#define SIGINT 2\n#define SIGQUIT 3\n#define SIGILL 4\n#define SIGTRAP 5\n#define SIGIOT 6\n#define SIGABRT 6\n#define SIGEMT 7\n#define SIGFPE 8\n#define SIGKILL 9\n'+
    '#define SIGBUS 10\n#define SIGSEGV 11\n#define SIGSYS 12\n#define SIGPIPE 13\n#define SIGALRM 14\n#define SIGTERM 15\n#define SIGUSR1 16\n#define SIGUSR2 17\n#define SIGCLD 18\n#define SIGPWR 19\n#define SIGSTOP 20\n#define SIGTSTP 21\n'+
    '#define SIGPOLL 22\n#define SIGIO 23\n#define SIGURG 24\n#define SIGWINCH 25\n#define SIGVTALRM 26\n#define SIGPROF 27\n#define SIGCONT 28\n#define SIGTTIN 29\n#define SIGTTOU 30\n#define SIGXCPU 31\n#define SIGXFSZ 32\n'+
    '#define SIGCHLD SIGCLD\n#if (defined(__EXTENSIONS__) || defined(_POSIX_SOURCE))\ntypedef unsigned long sigset_t;\ntypedef struct sigaction {\n#if defined(_BSD_COMPAT) || defined(_BSD_SIGNALS)\n'+
    'int (*sa_handler)();\n#else\nvoid (*sa_handler)();\n#endif\nsigset_t sa_mask;\nint sa_flags;\n} sigaction_t;\n#define SA_NOCLDSTOP 0x1\n#define _SA_BSDCALL 0x2\n#define SA_ONSTACK 0x4\n'+
    'struct sigstack {\nchar *ss_sp;\nint ss_onstack;\n};\n#define SIG_NOP 0\n#define SIG_BLOCK 1\n'+
    '#define SIG_UNBLOCK 2\n#define SIG_SETMASK 3\n#endif\n#if defined(_BSD_COMPAT) || defined(_BSD_SIGNALS)\ntypedef int (*SIG_PF)();\n#else\ntypedef void (*SIG_PF)();\n#endif\n'+
    '#define SIG_ERR ((SIG_PF)-1)\n#define SIG_IGN ((SIG_PF)1)\n#define SIG_HOLD ((SIG_PF)2)\n#define SIG_DFL ((SIG_PF)0)\ntypedef int sig_atomic_t;\n'+
    '#if (defined(__EXTENSIONS__) && !defined(_POSIX_SOURCE))\n#define NSIG 33\n#define MAXSIG (NSIG-1)\n#define NUMSIGS (NSIG-1)\n#define sigmask(sig) (1L << ((sig)-1))\n#define BRK_USERBP 0\n#define BRK_KERNELBP 1\n#define BRK_ABORT 2\n'+
    '#define BRK_BD_TAKEN 3\n#define BRK_BD_NOTTAKEN 4\n#define BRK_SSTEPBP 5\n#define BRK_OVERFLOW 6\n#define BRK_DIVZERO 7\n#define BRK_RANGE 8\n#define BRK_MULOVF 1023\n#define MINSIGSTKSZ 512\n#define SIGSTKSZ 8192\n'+
    '#define SS_ONSTACK 0x00000001\n#define SS_DISABLE 0x00000002\nstruct sigaltstack {\nchar *ss_sp;\nint ss_size;\nint ss_flags;\n};\ntypedef struct sigaltstack stack_t;\n#include <sys/types.h>\n'+
    '#if defined(_BSD_COMPAT) || defined(_BSD_SIGNALS)\nstruct sigvec {\nint (*sv_handler)();\nint sv_mask;\nint sv_flags;\n};\n#define SV_ONSTACK 0x0001\n#define SV_INTERRUPT 0x0002\n#define sv_onstack sv_flags\n'+
    '#define NUMBSDSIGS (NSIG-1)\n#define signal BSDsignal\n#define sigpause BSDsigpause\n#ifndef __SYS_SIGNAL_H_SIGNAL__\n#define __SYS_SIGNAL_H_SIGNAL__\nint (*signal(int,int (*)()))();\n#endif\n'+
    'int sigpause(int);\nint sigvec(int,struct sigvec *, struct sigvec *);\nint sigstack(struct sigstack *, struct sigstack *);\nint sigblock(int);\nint sigsetmask(int);\nint killpg(int, int);\nint kill(int, int);\n'+
    '#else\n#ifndef __SYS_SIGNAL_H_SIGNAL__\n#define __SYS_SIGNAL_H_SIGNAL__\nvoid (*signal(int,void (*)()))();\n#endif\nint sigpause(int);\nint sighold(int);\nint sigrelse(int);\nint kill(pid_t, int);\n#endif\n#endif\n'+
    '#ifndef __SYS_SIGNAL_H_SIGNAL__\n#define __SYS_SIGNAL_H_SIGNAL__\nvoid (*signal(int,void (*)()))();\n#endif\n#endif',
  'sys/errno.h':'#ifndef __SYS_ERRNO_H__\n#define __SYS_ERRNO_H__\n#define EPERM 1\n#define ENOENT 2\n#define ESRCH 3\n#define EINTR 4\n#define EIO 5\n#define ENXIO 6\n#define E2BIG 7\n#define ENOEXEC 8\n#define EBADF 9\n#define ECHILD 10\n'+
    '#define EAGAIN 11\n#define ENOMEM 12\n#define EACCES 13\n#define EFAULT 14\n#define ENOTBLK 15\n#define EBUSY 16\n#define EEXIST 17\n#define EXDEV 18\n#define ENODEV 19\n#define ENOTDIR 20\n#define EISDIR 21\n#define EINVAL 22\n'+
    '#define ENFILE 23\n#define EMFILE 24\n#define ENOTTY 25\n#define ETXTBSY 26\n#define EFBIG 27\n#define ENOSPC 28\n#define ESPIPE 29\n#define EROFS 30\n#define EMLINK 31\n#define EPIPE 32\n#define EDOM 33\n#define ERANGE 34\n'+
    '#define ENOMSG 35\n#define EIDRM 36\n#define ECHRNG 37\n#define EL2NSYNC 38\n#define EL3HLT 39\n#define EL3RST 40\n#define ELNRNG 41\n#define EUNATCH 42\n#define ENOCSI 43\n#define EL2HLT 44\n#define EDEADLK 45\n#define ENOLCK 46\n'+
    '#define EBADE 50\n#define EBADR 51\n#define EXFULL 52\n#define ENOANO 53\n#define EBADRQC 54\n#define EBADSLT 55\n#define EDEADLOCK 56\n#define EBFONT 57\n#define ENOSTR 60\n#define ENODATA 61\n#define ETIME 62\n#define ENOSR 63\n'+
    '#define ENONET 64\n#define ENOPKG 65\n#define EREMOTE 66\n#define ENOLINK 67\n#define EADV 68\n#define ESRMNT 69\n#define ECOMM 70\n#define EPROTO 71\n#define EMULTIHOP 74\n#define EBADMSG 77\n#define ENOTUNIQ 80\n#define EBADFD 81\n'+
    '#define EREMCHG 82\n#define ELIBACC 83\n#define ELIBBAD 84\n#define ELIBSCN 85\n#define ELIBMAX 86\n#define ELIBEXEC 87\n#define ENOSYS 88\n#define ETCP_EBASE 100\n#define EWOULDBLOCK (1+ETCP_EBASE)\n#define EINPROGRESS (2+ETCP_EBASE)\n'+
    '#define EALREADY (3+ETCP_EBASE)\n#define ENOTSOCK (4+ETCP_EBASE)\n#define EDESTADDRREQ (5+ETCP_EBASE)\n#define EMSGSIZE (6+ETCP_EBASE)\n#define EPROTOTYPE (7+ETCP_EBASE)\n#define ENOPROTOOPT (8+ETCP_EBASE)\n'+
    '#define EPROTONOSUPPORT (9+ETCP_EBASE)\n#define ESOCKTNOSUPPORT (10+ETCP_EBASE)\n#define EOPNOTSUPP (11+ETCP_EBASE)\n#define EPFNOSUPPORT (12+ETCP_EBASE)\n#define EAFNOSUPPORT (13+ETCP_EBASE)\n#define EADDRINUSE (14+ETCP_EBASE)\n'+
    '#define EADDRNOTAVAIL (15+ETCP_EBASE)\n#define ENETDOWN (16+ETCP_EBASE)\n#define ENETUNREACH (17+ETCP_EBASE)\n#define ENETRESET (18+ETCP_EBASE)\n#define ECONNABORTED (19+ETCP_EBASE)\n#define ECONNRESET (20+ETCP_EBASE)\n'+
    '#define ENOBUFS (21+ETCP_EBASE)\n#define EISCONN (22+ETCP_EBASE)\n#define ENOTCONN (23+ETCP_EBASE)\n#define ESHUTDOWN (24+ETCP_EBASE)\n#define ETOOMANYREFS (25+ETCP_EBASE)\n#define ETIMEDOUT (26+ETCP_EBASE)\n'+
    '#define ECONNREFUSED (27+ETCP_EBASE)\n#define EHOSTDOWN (28+ETCP_EBASE)\n#define EHOSTUNREACH (29+ETCP_EBASE)\n#define ETCP_ELIMIT EHOSTUNREACH\n#define ENAMI_EBASE ETCP_ELIMIT\n#define ELOOP (1+ENAMI_EBASE)\n'+
    '#define ENAMETOOLONG (2+ENAMI_EBASE)\n#define ENAMI_ELIMIT ENAMETOOLONG\n#define ENFS_EBASE ENAMI_ELIMIT\n#define ENOTEMPTY (1+ENFS_EBASE)\n#define EDQUOT (2+ENFS_EBASE)\n#define ESTALE (3+ENFS_EBASE)\n#define ENFSREMOTE (4+ENFS_EBASE)\n'+
    '#define ENFS_ELIMIT ENFSREMOTE\n#define ELASTERRNO ENFS_ELIMIT\n#if (defined(__EXTENSIONS__) && !defined(_POSIX_SOURCE))\n#define TCP_EBASE ETCP_EBASE\n#define TCP_ELIMIT ETCP_ELIMIT\n#define NAMI_EBASE ENAMI_EBASE\n'+
    '#define NAMI_ELIMIT ENAMI_ELIMIT\n#define NFS_EBASE ENFS_EBASE\n#define NFS_ELIMIT ENFS_ELIMIT\n#define LASTERRNO ELASTERRNO\n#endif\n#endif',
  /* <setjmp.h> (maint_dev dev_hdr, revision 1.19): a jmp_buf of 28 words (setjmp.s stores up to word 26); <fcntl.h> (1.10) and <sys/fcntl.h>
     (eoe1, 3.24): the open(2) flags */
  'setjmp.h':'#ifndef __SETJMP_H__\n#define __SETJMP_H__\n#define _JBLEN 28\n#if defined(_LANGUAGE_C) || defined(_LANGUAGE_C_PLUS_PLUS)\ntypedef int jmp_buf[_JBLEN];\nextern int setjmp(jmp_buf);\nextern void longjmp(jmp_buf,int);\n#endif\n'+
    '#if (defined(__EXTENSIONS__) || defined(_POSIX_SOURCE))\n#define JB_ONSIGSTK 0\n#define JB_SIGMASK 1\n#define JB_SP 2\n#define JB_PC 3\n#define JB_V0 4\n#define JB_S0 5\n#define JB_S1 6\n#define JB_S2 7\n#define JB_S3 8\n#define JB_S4 9\n'+
    '#define JB_S5 10\n#define JB_S6 11\n#define JB_S7 12\n#define JB_S8 13\n#define JB_F20 14\n#define JB_F21 15\n#define JB_F22 16\n#define JB_F23 17\n#define JB_F24 18\n#define JB_F25 19\n#define JB_F26 20\n#define JB_F27 21\n'+
    '#define JB_F28 22\n#define JB_F29 23\n#define JB_F30 24\n#define JB_F31 25\n#define JB_FPC_CSR 26\n#define JB_MAGIC 27\n#define JB_FP 13\n#define JBMAGIC 0xacedbade\n#define NJBREGS _JBLEN\n#define JB_ONSIGSTK_SVMASK 0x1\n#define JB_ONSIGSTK_ONSTACK 0x2\n'+
    '#if (defined(_LANGUAGE_C) || defined(_LANGUAGE_C_PLUS_PLUS))\n#define sigsetjmp _sigsetjmp\ntypedef jmp_buf sigjmp_buf;\nextern int sigsetjmp(sigjmp_buf,int);\nextern void siglongjmp(sigjmp_buf,int);\nextern int _setjmp(jmp_buf);\nextern void _longjmp(jmp_buf,int);\n'+
    '#if ((defined(_BSD_SIGNALS) || defined(_BSD_COMPAT)) && !defined(_POSIX_SOURCE))\n#define setjmp BSDsetjmp\n#define longjmp BSDlongjmp\nextern int BSDsetjmp(jmp_buf);\nextern void BSDlongjmp(jmp_buf,int);\n#endif\n#endif\n#endif\n#endif',
  'fcntl.h':'#ifndef __FCNTL_H__\n#define __FCNTL_H__\n#include <sys/types.h>\n#include <sys/fcntl.h>\nextern int open(const char *,int,...);\nextern int creat(const char *,mode_t);\nextern int fcntl(int,int,...);\n#endif',
  'sys/fcntl.h':'#ifndef __SYS_FNCTL_H__\n#define __SYS_FNCTL_H__\n#include <sys/types.h>\n#define FNDELAY 0x04\n#define FAPPEND 0x08\n#define FSYNC 0x10\n#define FRCACH 0x20\n#define FASYNC 0x40\n#define FNONBLK 0x80\n#define FCREAT 0x100\n#define FTRUNC 0x200\n#define FEXCL 0x400\n#define FNOCTTY 0x800\n'+
    '#define O_RDONLY 0\n#define O_WRONLY 1\n#define O_RDWR 2\n#define O_ACCMODE 0x3\n#define O_NDELAY FNDELAY\n#define O_APPEND FAPPEND\n#define O_SYNC FSYNC\n#define O_NONBLOCK FNONBLK\n#define O_CREAT FCREAT\n#define O_TRUNC FTRUNC\n#define O_EXCL FEXCL\n#define O_NOCTTY FNOCTTY\n'+
    '#define F_DUPFD 0\n#define F_GETFD 1\n#define F_SETFD 2\n#define F_GETFL 3\n#define F_SETFL 4\n#define F_GETLK 5\n#define F_SETLK 6\n#define F_SETLKW 7\n#define F_CHKFL 8\n#define F_ALLOCSP 10\n#define F_FREESP 11\n#define F_SETBSDLK 12\n#define F_SETBSDLKW 13\n#define F_RGETLK 20\n#define F_RSETLK 21\n#define F_RSETLKW 22\n#define F_GETOWN 10\n#define F_SETOWN 11\n'+
    '#if !(defined(_LANGUAGE_C_PLUS_PLUS) && defined(_BSD_COMPAT))\n#ifdef _POSIX_SOURCE\nstruct flock {short l_type;short l_whence;off_t l_start;off_t l_len;pid_t l_pid;};\n#else\n'+
    'struct flock {short l_type;short l_whence;off_t l_start;off_t l_len;short l_sysid;short l_pid;};\n#endif\n#endif\n#define F_RDLCK 01\n#define F_WRLCK 02\n#define F_UNLCK 03\n#define FD_CLOEXEC 0x1\n#ifdef sgi\n#define FD_NODUP_FORK 0x2\n#endif\n#endif',

  'assert.h':'#define assert(e) ((e)?(void)0:__assert(#e,__FILE__,__LINE__))\nvoid __assert(const char *,const char *,int);',
  /* the file system, the passwd and group files, processes and the system's names: maint_dev's dev_hdr and eoe1's sys/ */
  'utime.h':'#ifndef __UTIME_H__\n#define __UTIME_H__\n#include <sys/types.h>\nstruct utimbuf {time_t actime;time_t modtime;};\nint utime(const char *,struct utimbuf *);\n#endif',
  'stddef.h':'#ifndef __STDDEF_H__\n#define __STDDEF_H__\n#ifndef NULL\n#define NULL 0\n#endif\ntypedef int ptrdiff_t;\n#ifndef _SIZE_T_\n#define _SIZE_T_\ntypedef unsigned size_t;\n#endif\n#ifndef _WCHAR_T_\n#define _WCHAR_T_\ntypedef unsigned char wchar_t;\n#endif\n'+
    '#define offsetof(__strty,__fld) ((size_t)(&(((__strty *)0)->__fld)))\n#endif',
  'bstring.h':'#ifndef __BSTRING_H__\n#define __BSTRING_H__\nvoid bcopy(const void *,void *,int);int bcmp(const void *,const void *,int);void bzero(void *,int);void blkclr(void *,int);\n#endif',
  'sys/stat.h':'#ifndef __SYS_STAT_H__\n#define __SYS_STAT_H__\n#include <sys/types.h>\nstruct stat {ino_t st_ino;dev_t st_dev;mode_t st_mode;short st_nlink;ushort st_uid;ushort st_gid;dev_t st_rdev;off_t st_size;time_t st_atime;time_t st_mtime;time_t st_ctime;};\n'+
    '#define S_IFMT 0170000\n#define S_IFDIR 0040000\n#define S_IFCHR 0020000\n#define S_IFBLK 0060000\n#define S_IFREG 0100000\n#define S_IFIFO 0010000\n#define S_IFLNK 0120000\n#define S_IFSOCK 0140000\n#define S_ISUID 04000\n#define S_ISGID 02000\n#define S_ISVTX 01000\n'+
    '#define S_IREAD 00400\n#define S_IWRITE 00200\n#define S_IEXEC 00100\n#define S_ENFMT S_ISGID\n#define S_IRWXU 00700\n#define S_IRUSR 00400\n#define S_IWUSR 00200\n#define S_IXUSR 00100\n#define S_IRWXG 00070\n#define S_IRGRP 00040\n#define S_IWGRP 00020\n#define S_IXGRP 00010\n'+
    '#define S_IRWXO 00007\n#define S_IROTH 00004\n#define S_IWOTH 00002\n#define S_IXOTH 00001\n#ifndef _KERNEL\n#define S_ISDIR(m) (((m) & S_IFMT) == S_IFDIR)\n#define S_ISCHR(m) (((m) & S_IFMT) == S_IFCHR)\n#define S_ISBLK(m) (((m) & S_IFMT) == S_IFBLK)\n'+
    '#define S_ISREG(m) (((m) & S_IFMT) == S_IFREG)\n#define S_ISFIFO(m) (((m) & S_IFMT) == S_IFIFO)\n#define S_ISLNK(m) (((m) & S_IFMT) == S_IFLNK)\n#define S_ISSOCK(m) (((m) & S_IFMT) == S_IFSOCK)\n'+
    'mode_t umask(mode_t);int mkdir(const char *,mode_t);int mkfifo(const char *,mode_t);int stat(const char *,struct stat *);int lstat(const char *,struct stat *);int fstat(int,struct stat *);int chmod(const char *,mode_t);\n#endif\n#endif',
  'sys/dirent.h':'#ifndef __SYS_DIRENT_H__\n#define __SYS_DIRENT_H__\n#include <sys/types.h>\nstruct dirent {long d_ino;off_t d_off;unsigned short d_reclen;char d_name[1];};\n#define DIRENTBASESIZE (((struct dirent *) 0)->d_name - (char *) 0)\n'+
    '#define DIRENTSIZE(namelen) ((DIRENTBASESIZE + (namelen) + NBPW) & ~(NBPW - 1))\n#endif',
  'dirent.h':'#ifndef __DIRENT__H__\n#define __DIRENT__H__\n#define MAXNAMLEN 255\n#define DIRBUF 4096\ntypedef struct {int dd_fd;int dd_loc;int dd_size;char *dd_buf;} DIR;\nDIR *opendir(const char *);struct dirent *readdir(DIR *);int closedir(DIR *);\n'+
    '#define rewinddir(dirp) seekdir(dirp, 0L)\n#if !defined(_POSIX_SOURCE)\nlong telldir(DIR *);void seekdir(DIR *,long);int scandir(const char *,struct dirent **[],int (*)(struct dirent *),int (*)(struct dirent **,struct dirent **));int alphasort(struct dirent **,struct dirent **);\n#endif\n'+
    '#include <sys/dirent.h>\n#endif',
  'pwd.h':'#ifndef __PWD_H__\n#define __PWD_H__\n#include <sys/types.h>\nstruct passwd {char *pw_name;char *pw_passwd;ushort pw_upad;uid_t pw_uid;ushort pw_gpad;gid_t pw_gid;char *pw_age;char *pw_comment;char *pw_gecos;char *pw_dir;char *pw_shell;int pw_origin;'+
    'char *pw_yp_passwd;char *pw_yp_gecos;char *pw_yp_dir;char *pw_yp_shell;char *pw_yp_netgroup;};\n#if !defined(_POSIX_SOURCE)\n#define _PW_LOCAL 0\n#define _PW_YP_USER 1\n#define _PW_YP_NETGROUP 2\n#define _PW_YP_ALL 3\n#define _PW_YP_REMOTE 4\n'+
    'struct comment {char *c_dept;char *c_name;char *c_acct;char *c_bin;};\n#endif\nstruct passwd *getpwuid(uid_t);struct passwd *getpwnam(const char *);\n#if !defined(_POSIX_SOURCE)\nstruct __file_s;\nstruct passwd *getpwent(void);void setpwent(void);void endpwent(void);'+
    'struct passwd *fgetpwent(struct __file_s *);int putpwent(const struct passwd *,struct __file_s *);void _yp_setpwent(void);struct passwd *_yp_getpwent(void);struct passwd *_pw_interpret(char *,int,struct __file_s *);int lckpwdf(void);int ulckpwdf(void);\n#endif\n#endif',
  'grp.h':'#ifndef __GRP_H__\n#define __GRP_H__\n#include <sys/types.h>\nstruct group {char *gr_name;char *gr_passwd;ushort gr_pad;gid_t gr_gid;char **gr_mem;};\n'+
    'void setgrent(void);void endgrent(void);struct group *fgetgrent(struct __file_s *);struct group *getgrent(void);struct group *getgrgid(gid_t);struct group *getgrnam(const char *);\n#endif',
  'search.h':'#ifndef __SEARCH_H__\n#define __SEARCH_H__\n#include <stddef.h>\nvoid *bsearch(const void *,const void *,size_t,size_t,int (*)(const void *,const void *));\ntypedef struct entry {char *key,*data;} ENTRY;\ntypedef enum {FIND,ENTER} ACTION;\n'+
    'ENTRY *hsearch(ENTRY,ACTION);int hcreate(unsigned);void hdestroy(void);void *lsearch(const void *,void *,unsigned *,size_t,int (*)(const void *,const void *));void *lfind(const void *,void *,unsigned *,size_t,int (*)(const void *,const void *));\n'+
    'enum __visit_e {preorder,postorder,endorder,leaf};\ntypedef enum __visit_e VISIT;\nvoid *tsearch(const void *,void **,int (*)(const void *,const void *));void *tfind(const void *,void **,int (*)(const void *,const void *));'+
    'void *tdelete(const void *,void **,int (*)(const void *,const void *));void twalk(void *,void (*)(void *,VISIT,int));\n#endif',
  'locale.h':'#ifndef __LOCALE_H__\n#define __LOCALE_H__\n#ifndef NULL\n#define NULL 0\n#endif\nstruct lconv {char *decimal_point;char *thousands_sep;char *grouping;char *int_curr_symbol;char *currency_symbol;char *mon_decimal_point;char *mon_thousands_sep;char *mon_grouping;'+
    'char *positive_sign;char *negative_sign;int :32,:32;char int_frac_digits;char frac_digits;char p_cs_precedes;char p_sep_by_space;char n_cs_precedes;char n_sep_by_space;char p_sign_posn;char n_sign_posn;int :32,:32;};\ntypedef struct lconv __lconv_t;\n'+
    '#define LC_ALL 1\n#define LC_MIN LC_ALL\n#define LC_COLLATE 2\n#define LC_CTYPE 3\n#define LC_MONETARY 4\n#define LC_NUMERIC 5\n#define LC_TIME 6\n#define LC_MAX LC_TIME\nchar *setlocale(int,const char *);struct lconv *localeconv(void);\n#endif',
  'sys/utsname.h':'#ifndef __SYS_UTSNAME_H__\n#define __SYS_UTSNAME_H__\nstruct utsname {char sysname[9];char nodename[9];char release[9];char version[9];char machine[9];};\n#ifndef _KERNEL\nint uname(struct utsname *);\n#endif\n#endif',
  'sys/time.h':'#ifndef __SYS_TIME_H__\n#define __SYS_TIME_H__\n#ifndef _KERNEL\n#include <time.h>\n#endif\n#ifndef _CLOCK_T_\n#define _CLOCK_T_\ntypedef long clock_t;\n#endif\n#ifndef _TIME_T_\n#define _TIME_T_\ntypedef long time_t;\n#endif\n'+
    'struct timeval {long tv_sec;long tv_usec;};\ntypedef struct timestruc {time_t tv_sec;long tv_nsec;} timestruc_t;\nstruct timezone {int tz_minuteswest;int tz_dsttime;};\n#define DST_NONE 0\n#define DST_USA 1\n#define DST_AUST 2\n#define DST_WET 3\n#define DST_MET 4\n#define DST_EET 5\n#define DST_CAN 6\n'+
    '#define timerisset(tvp) ((tvp)->tv_sec || (tvp)->tv_usec)\n#define timercmp(tvp, uvp, cmp) ((tvp)->tv_sec cmp (uvp)->tv_sec || (tvp)->tv_sec == (uvp)->tv_sec && (tvp)->tv_usec cmp (uvp)->tv_usec)\n#define timerclear(tvp) (tvp)->tv_sec = (tvp)->tv_usec = 0\n'+
    '#define ITIMER_REAL 0\n#define ITIMER_VIRTUAL 1\n#define ITIMER_PROF 2\nstruct itimerval {struct timeval it_interval;struct timeval it_value;};\n#ifndef _KERNEL\nint gettimeofday(struct timeval *tp,struct timezone *tzp);int settimeofday(struct timeval *tp,struct timezone *tzp);'+
    'int adjtime(struct timeval *delta,struct timeval *odelta);int getitimer(int,struct itimerval *);int setitimer(int,struct itimerval *,struct itimerval *);\n#endif\n#endif',
  'sys/times.h':'#ifndef __SYS_TIMES_H__\n#define __SYS_TIMES_H__\n#include <sys/types.h>\n#ifndef _CLOCK_T_\n#define _CLOCK_T_\ntypedef long clock_t;\n#endif\nstruct tms {clock_t tms_utime;clock_t tms_stime;clock_t tms_cutime;clock_t tms_cstime;};\n#ifndef _KERNEL\nclock_t times(struct tms *);\n#endif\n#endif',
  'sys/wait.h':'#ifndef __SYS_WAIT_H__\n#define __SYS_WAIT_H__\n#ifndef BYTE_ORDER\n#define LITTLE_ENDIAN 1234\n#define BIG_ENDIAN 4321\n#define PDP_ENDIAN 3412\n#ifdef vax\n#define BYTE_ORDER LITTLE_ENDIAN\n#else\n#define BYTE_ORDER BIG_ENDIAN\n#endif\n#endif\n'+
    'typedef union wait {int w_status;struct {unsigned short w_Filler;unsigned char w_Retcode;unsigned char w_Coredump:1;unsigned char w_Termsig:7;} w_T;struct {unsigned short w_Filler;unsigned char w_Stopsig;unsigned char w_Stopval;} w_S;} wait_t;\n'+
    '#define w_termsig w_T.w_Termsig\n#define w_coredump w_T.w_Coredump\n#define w_retcode w_T.w_Retcode\n#define w_stopval w_S.w_Stopval\n#define w_stopsig w_S.w_Stopsig\n#define WSTOPPED 0177\n#define WNOHANG 0x1\n#define WUNTRACED 0x2\n#define WMASK 0x3\n'+
    '#define _WAITCAST(i) (*(union wait *)&(i))\n#define WIFSTOPPED(x) (_WAITCAST(x).w_stopval == WSTOPPED)\n#define WSTOPSIG(x) (_WAITCAST(x).w_stopsig)\n#define WIFSIGNALED(x) (_WAITCAST(x).w_stopval != WSTOPPED && _WAITCAST(x).w_termsig != 0)\n'+
    '#define WTERMSIG(x) (_WAITCAST(x).w_termsig)\n#define WIFEXITED(x) (_WAITCAST(x).w_stopval != WSTOPPED && _WAITCAST(x).w_termsig == 0)\n#define WEXITSTATUS(x) (_WAITCAST(x).w_retcode)\n#ifndef _KERNEL\n#include <sys/types.h>\n'+
    'pid_t wait();pid_t waitpid(pid_t,int *,int);int wait3(union wait *,int,struct rusage *);\n#endif\n#endif',
  'malloc.h':'#ifndef __MALLOC_H__\n#define __MALLOC_H__\n#define M_MXFAST 1\n#define M_NLBLKS 2\n#define M_GRAIN 3\n#define M_KEEP 4\n#define M_BLKSZ 5\n#define M_MXCHK 6\n#define M_FREEHD 7\n#define M_DEBUG 100\n#define M_LOG 101\n'+
    '#define M_LOGFILE 102\n#define M_LOGDEPTH 103\n#define MEM_SHARED 0x0001\n#define MEM_GROWABLE 0x0002\nvoid *malloc(unsigned);void free(void *);void *realloc(void *,unsigned);void *calloc(unsigned,unsigned);\n#endif',
  /* <stdarg.h> and <varargs.h>: their macros as IRIX's headers have them, on the arguments laid out in memory */
  'stdarg.h':'#ifndef _VA_LIST_\n#define _VA_LIST_\ntypedef char *va_list;\n#endif\n#define va_end(__list)\n#define va_start(__list, __parmN) (__list = (char *) ( (__builtin_alignof(__parmN) == 8) ? (((int)&__parmN + sizeof(__parmN) + 8 - 1) & -8 ) : (((int)&__parmN + sizeof(__parmN) + 4 - 1) & -4) ) )\n#define va_arg(__list, __mode) ((__mode *)(__list = (char *) ( (__builtin_alignof(__mode) == 8) ? (((int)__list + sizeof(__mode) + 8 - 1) & -8 ) : (((int)__list + sizeof(__mode) + 4 - 1) & -4) ) )) [-1]\n',
  'varargs.h':'#ifndef _VA_LIST_\n#define _VA_LIST_\ntypedef char *va_list;\n#endif\n#define va_dcl int va_alist;\n#define va_start(__list) __list = (char *) &va_alist\n#define va_end(__list)\n#ifdef mips\n#define va_arg(__list, __mode) ((__mode *)(__list = (char *) ( (__builtin_alignof(__mode) == 8) ? (((int)__list + sizeof(__mode) + 8 - 1) & -8 ) : (((int)__list + sizeof(__mode) + 4 - 1) & -4) ) )) [-1]\n#else\n#define va_arg(list, mode) ((mode *)(list += sizeof(mode)))[-1]\n#endif\n',
  'gl/gl.h':'#ifndef __GL_GL_H__\n#define __GL_GL_H__\n#ifndef NULL\n#define NULL 0\n#endif\n#ifndef FALSE\n#define FALSE 0\n#endif\n#ifndef TRUE\n#define TRUE 1\n#endif\n#define ATTRIBSTACKDEPTH 10\n#define VPSTACKDEPTH 8\n#define MATRIXSTACKDEPTH 32\n'+
    '#define NAMESTACKDEPTH 1025\n#define STARTTAG -2\n#define ENDTAG -3\n#define BLACK 0\n#define RED 1\n#define GREEN 2\n#define YELLOW 3\n#define BLUE 4\n#define MAGENTA 5\n#define CYAN 6\n#define WHITE 7\n#define PUP_CLEAR 0\n'+
    '#define PUP_COLOR 1\n#define PUP_BLACK 2\n#define PUP_WHITE 3\n#define NORMALDRAW 0x010\n#define PUPDRAW 0x020\n#define OVERDRAW 0x040\n#define UNDERDRAW 0x080\n#define CURSORDRAW 0x100\n#define DUALDRAW 0x200\n#define PATTERN_16 16\n'+
    '#define PATTERN_32 32\n#define PATTERN_64 64\n#define PATTERN_16_SIZE 16\n#define PATTERN_32_SIZE 64\n#define PATTERN_64_SIZE 256\n#define SRC_AUTO 0\n#define SRC_FRONT 1\n#define SRC_BACK 2\n#define SRC_ZBUFFER 3\n#define SRC_PUP 4\n'+
    '#define SRC_OVER 5\n#define SRC_UNDER 6\n#define SRC_FRAMEGRABBER 7\n#define BF_ZERO 0\n#define BF_ONE 1\n#define BF_DC 2\n#define BF_SC 2\n#define BF_MDC 3\n#define BF_MSC 3\n#define BF_SA 4\n#define BF_MSA 5\n#define BF_DA 6\n'+
    '#define BF_MDA 7\n#define BF_MIN_SA_MDA 8\n#define AF_NEVER 0\n#define AF_LESS 1\n#define AF_EQUAL 2\n#define AF_LEQUAL 3\n#define AF_GREATER 4\n#define AF_NOTEQUAL 5\n#define AF_GEQUAL 6\n#define AF_ALWAYS 7\n#define ZF_NEVER 0\n'+
    '#define ZF_LESS 1\n#define ZF_EQUAL 2\n#define ZF_LEQUAL 3\n#define ZF_GREATER 4\n#define ZF_NOTEQUAL 5\n#define ZF_GEQUAL 6\n#define ZF_ALWAYS 7\n#define ZSRC_DEPTH 0\n#define ZSRC_COLOR 1\n#define SMP_OFF 0x0\n#define SMP_ON 0x1\n'+
    '#define SMP_SMOOTHER 0x2\n#define SML_OFF 0x0\n#define SML_ON 0x1\n#define SML_SMOOTHER 0x2\n#define SML_END_CORRECT 0x4\n#define PYSM_OFF 0\n#define PYSM_ON 1\n#define PYSM_SHRINK 2\n#define DT_OFF 0\n#define DT_ON 1\n#define PUP_NONE 0\n'+
    '#define PUP_GREY 0x1\n#define PUP_BOX 0x2\n#define PUP_CHECK 0x4\n#define GLC_OLDPOLYGON 0\n#define GLC_ZRANGEMAP 1\n#define GLC_MQUEUERATE 2\n#define GLC_SOFTATTACH 3\n#define GLC_MANAGEBG 4\n#define GLC_SLOWMAPCOLORS 5\n'+
    '#define GLC_INPUTCHANGEBUG 6\n#define GLC_NOBORDERBUG 7\n#define GLC_SET_VSYNC 8\n#define GLC_GET_VSYNC 9\n#define GLC_VSYNC_SLEEP 10\n#define GLC_FORCECIMAP 11\n#define GLC_COMPATRATE 15\n#define GLC_CMPRESS 1\n#define C16X1 0\n'+
    '#define C16X2 1\n#define C32X1 2\n#define C32X2 3\n#define CCROSS 4\n#define FLAT 0\n#define GOURAUD 1\n#define LO_ZERO 0x0\n#define LO_AND 0x1\n#define LO_ANDR 0x2\n#define LO_SRC 0x3\n#define LO_ANDI 0x4\n#define LO_DST 0x5\n'+
    '#define LO_XOR 0x6\n#define LO_OR 0x7\n#define LO_NOR 0x8\n#define LO_XNOR 0x9\n#define LO_NDST 0xa\n#define LO_ORR 0xb\n#define LO_NSRC 0xc\n#define LO_ORI 0xd\n#define LO_NAND 0xe\n#define LO_ONE 0xf\n#define INFOCUSSCRN -2\n'+
    '#define ST_KEEP 0\n#define ST_ZERO 1\n#define ST_REPLACE 2\n#define ST_INCR 3\n#define ST_DECR 4\n#define ST_INVERT 5\n#define SF_NEVER 0\n#define SF_LESS 1\n#define SF_EQUAL 2\n#define SF_LEQUAL 3\n#define SF_GREATER 4\n'+
    '#define SF_NOTEQUAL 5\n#define SF_GEQUAL 6\n#define SF_ALWAYS 7\n#define SS_OFF 0\n#define SS_DEPTH 1\n#define PYM_FILL 1\n#define PYM_POINT 2\n#define PYM_LINE 3\n#define PYM_HOLLOW 4\n#define PYM_LINE_FAST 5\n#define FG_OFF 0\n'+
    '#define FG_ON 1\n#define FG_DEFINE 2\n#define FG_VTX_EXP 2\n#define FG_VTX_LIN 3\n#define FG_PIX_EXP 4\n#define FG_PIX_LIN 5\n#define FG_VTX_EXP2 6\n#define FG_PIX_EXP2 7\n#define PM_SHIFT 0\n#define PM_EXPAND 1\n#define PM_C0 2\n'+
    '#define PM_C1 3\n#define PM_ADD24 4\n#define PM_SIZE 5\n#define PM_OFFSET 6\n#define PM_STRIDE 7\n#define PM_TTOB 8\n#define PM_RTOL 9\n#define PM_ZDATA 10\n#define PM_WARP 11\n#define PM_RDX 12\n#define PM_RDY 13\n#define PM_CDX 14\n'+
    '#define PM_CDY 15\n#define PM_XSTART 16\n#define PM_YSTART 17\n#define PM_VO1 1000\n#define NAUTO 0\n#define NNORMALIZE 1\n#define AC_CLEAR 0\n#define AC_ACCUMULATE 1\n#define AC_CLEAR_ACCUMULATE 2\n#define AC_RETURN 3\n#define AC_MULT 4\n'+
    '#define AC_ADD 5\n#define CP_OFF 0\n#define CP_ON 1\n#define CP_DEFINE 2\n#define SB_RESET 0\n#define SB_TRACK 1\n#define SB_HOLD 2\n#define RD_FREEZE 0x00000001\n#define RD_ALPHAONE 0x00000002\n#define RD_IGNORE_UNDERLAY 0x00000004\n'+
    '#define RD_IGNORE_OVERLAY 0x00000008\n#define RD_IGNORE_PUP 0x00000010\n#define RD_OFFSCREEN 0x00000020\n#define GD_XPMAX 0\n#define GD_YPMAX 1\n#define GD_XMMAX 2\n#define GD_YMMAX 3\n#define GD_ZMIN 4\n#define GD_ZMAX 5\n'+
    '#define GD_BITS_NORM_SNG_RED 6\n#define GD_BITS_NORM_SNG_GREEN 7\n#define GD_BITS_NORM_SNG_BLUE 8\n#define GD_BITS_NORM_DBL_RED 9\n#define GD_BITS_NORM_DBL_GREEN 10\n#define GD_BITS_NORM_DBL_BLUE 11\n#define GD_BITS_NORM_SNG_CMODE 12\n'+
    '#define GD_BITS_NORM_DBL_CMODE 13\n#define GD_BITS_NORM_SNG_MMAP 14\n#define GD_BITS_NORM_DBL_MMAP 15\n#define GD_BITS_NORM_ZBUFFER 16\n#define GD_BITS_OVER_SNG_CMODE 17\n#define GD_BITS_UNDR_SNG_CMODE 18\n#define GD_BITS_PUP_SNG_CMODE 19\n'+
    '#define GD_BITS_NORM_SNG_ALPHA 21\n#define GD_BITS_NORM_DBL_ALPHA 22\n#define GD_BITS_CURSOR 23\n#define GD_OVERUNDER_SHARED 24\n#define GD_BLEND 25\n#define GD_CIFRACT 26\n#define GD_CROSSHAIR_CINDEX 27\n#define GD_DITHER 28\n'+
    '#define GD_LINESMOOTH_CMODE 30\n#define GD_LINESMOOTH_RGB 31\n#define GD_LOGICOP 33\n#define GD_NSCRNS 35\n#define GD_NURBS_ORDER 36\n#define GD_NBLINKS 37\n#define GD_NVERTEX_POLY 39\n#define GD_PATSIZE_64 40\n'+
    '#define GD_PNTSMOOTH_CMODE 41\n#define GD_PNTSMOOTH_RGB 42\n#define GD_PUP_TO_OVERUNDER 43\n#define GD_READSOURCE 44\n#define GD_READSOURCE_ZBUFFER 48\n#define GD_STEREO 50\n#define GD_SUBPIXEL_LINE 51\n#define GD_SUBPIXEL_PNT 52\n'+
    '#define GD_SUBPIXEL_POLY 53\n#define GD_TRIMCURVE_ORDER 54\n#define GD_WSYS 55\n#define GD_ZDRAW_GEOM 57\n#define GD_ZDRAW_PIXELS 58\n#define GD_SCRNTYPE 61\n#define GD_TEXTPORT 62\n#define GD_NMMAPS 63\n#define GD_FRAMEGRABBER 64\n'+
    '#define GD_TIMERHZ 66\n#define GD_DBBOX 67\n#define GD_AFUNCTION 68\n#define GD_ALPHA_OVERUNDER 69\n#define GD_BITS_ACBUF 70\n#define GD_BITS_ACBUF_HW 71\n#define GD_BITS_STENCIL 72\n#define GD_CLIPPLANES 73\n#define GD_FOGVERTEX 74\n'+
    '#define GD_LIGHTING_TWOSIDE 76\n#define GD_POLYMODE 77\n#define GD_POLYSMOOTH 78\n#define GD_SCRBOX 79\n#define GD_TEXTURE 80\n#define GD_FOGPIXEL 81\n#define GD_TEXTURE_PERSP 82\n#define GD_MUXPIPES 83\n#define GD_NOLIMIT -2\n'+
    '#define GD_WSYS_NONE 0\n#define GD_WSYS_4S 1\n#define GD_SCRNTYPE_WM 0\n#define GD_SCRNTYPE_NOWM 1\n#define N_PIXEL_TOLERANCE 1\n#define N_CULLING 2\n#define N_DISPLAY 3\n#define N_ERRORCHECKING 4\n#define N_SUBDIVISIONS 5\n'+
    '#define N_S_STEPS 6\n#define N_T_STEPS 7\n#define N_TILES 8\n#define N_TMP1 9\n#define N_TMP2 10\n#define N_TMP3 11\n#define N_TMP4 12\n#define N_TMP5 13\n#define N_TMP6 14\n#define N_FILL 1.0\n#define N_OUTLINE_POLY 2.0\n'+
    '#define N_OUTLINE_PATCH 5.0\n#define N_ISOLINE_S 12.0\n#define N_ST 0x8\n#define N_STW 0xd\n#define N_XYZ 0x4c\n#define N_XYZW 0x51\n#define N_TEX 0x88\n#define N_TEXW 0x8d\n#define N_RGBA 0xd0\n#define N_RGBAW 0xd5\n#define N_P2D 0x8\n'+
    '#define N_P2DR 0xd\n#define N_V3D 0x4c\n#define N_V3DR 0x51\n#define N_T2D 0x88\n#define N_T2DR 0x8d\n#define N_C4D 0xd0\n#define N_C4DR 0xd5\n#define LMNULL 0.0\n#define MSINGLE 0\n#define MPROJECTION 1\n#define MVIEWING 2\n'+
    '#define MTEXTURE 3\n#define MAXLIGHTS 8\n#define MAXRESTRICTIONS 4\n#define DEFMATERIAL 0\n#define EMISSION 1\n#define AMBIENT 2\n#define DIFFUSE 3\n#define SPECULAR 4\n#define SHININESS 5\n#define COLORINDEXES 6\n#define ALPHA 7\n'+
    '#define DEFLIGHT 100\n#define LCOLOR 101\n#define POSITION 102\n#define SPOTDIRECTION 103\n#define SPOTLIGHT 104\n#define DEFLMODEL 200\n#define LOCALVIEWER 201\n#define ATTENUATION 202\n#define ATTENUATION2 203\n#define TWOSIDE 204\n'+
    '#define MATERIAL 1000\n#define BACKMATERIAL 1001\n#define LIGHT0 1100\n#define LIGHT1 1101\n#define LIGHT2 1102\n#define LIGHT3 1103\n#define LIGHT4 1104\n#define LIGHT5 1105\n#define LIGHT6 1106\n#define LIGHT7 1107\n#define LMODEL 1200\n'+
    '#define LMC_COLOR 0\n#define LMC_EMISSION 1\n#define LMC_AMBIENT 2\n#define LMC_DIFFUSE 3\n#define LMC_SPECULAR 4\n#define LMC_AD 5\n#define LMC_NULL 6\n#define TX_MINFILTER 0x100\n#define TX_MAGFILTER 0x200\n#define TX_WRAP 0x300\n'+
    '#define TX_WRAP_S 0x310\n#define TX_WRAP_T 0x320\n#define TX_TILE 0x400\n#define TX_BORDER 0x500\n#define TX_NULL 0x000\n#define TX_POINT 0x110\n#define TX_BILINEAR 0x220\n#define TX_MIPMAP 0x120\n#define TX_MIPMAP_POINT 0x121\n'+
    '#define TX_MIPMAP_LINEAR 0x122\n#define TX_MIPMAP_BILINEAR 0x123\n#define TX_MIPMAP_TRILINEAR 0x124\n#define TX_REPEAT 0x301\n#define TX_CLAMP 0x302\n#define TX_SELECT 0x303\n#define TX_TEXTURE_0 0\n#define TV_MODULATE 0x101\n'+
    '#define TV_BLEND 0x102\n#define TV_DECAL 0x103\n#define TV_COLOR 0x200\n#define TV_NULL 0x000\n#define TV_ENV0 0\n#define TX_S 0\n#define TX_T 1\n#define TG_OFF 0\n#define TG_ON 1\n#define TG_CONTOUR 2\n#define TG_LINEAR 3\n'+
    '#define TG_SPHEREMAP 4\n#define TG_REFRACTMAP 5\n#define STR_B 0x000\n#define STR_2B 0x001\n#define STR_3B 0x010\n#define STR_4B 0x011\n#define STR_16 0x100\n#define STR_32 0x101\n#define DGLSINK 0\n#define DGLLOCAL 1\n'+
    '#define DGLTSOCKET 2\n#define DGL4DDN 3\n#define GLDEF __GL_GL_H__\n#define PUP_CURSOR PUP_COLOR\n#define FATAL 1\n#define WARNING 2\n#define ASK_CONT 3\n#define ASK_RESTART 4\n#define XMAXSCREEN 1279\n#define YMAXSCREEN 1023\n'+
    '#define XMAXMEDIUM 1023\n#define YMAXMEDIUM 767\n#define XMAX170 645\n#define YMAX170 484\n#define XMAXPAL 779\n#define YMAXPAL 574\n'+
    'typedef unsigned short Colorindex;typedef float Coord;typedef short Scoord;typedef long Icoord;typedef short Device;typedef unsigned char Boolean;long winopen(char *);void winclose(long);void prefsize(long,long);'+
    'void prefposition(long,long,long,long);void color(Colorindex);void clear(void);void swapbuffers(void);void doublebuffer(void);void singlebuffer(void);void gconfig(void);void qdevice(Device);void unqdevice(Device);long qread(short *);'+
    'long qtest(void);void qreset(void);void rectf(Coord,Coord,Coord,Coord);void rect(Coord,Coord,Coord,Coord);void circf(Coord,Coord,Coord);void circ(Coord,Coord,Coord);void move2(Coord,Coord);void draw2(Coord,Coord);void v2f(float *);'+
    'void v3f(float *);void bgnline(void);void endline(void);void bgnpolygon(void);void endpolygon(void);void ortho2(Coord,Coord,Coord,Coord);void cmov2(Coord,Coord);void charstr(char *);void foreground(void);void RGBmode(void);'+
    'void cpack(unsigned long);long getbutton(Device);long getvaluator(Device);void sleep(unsigned);void keepaspect(long,long);void winconstraints(void);void reshapeviewport(void);void finish(void);\n#endif',
  'gl/device.h':'#ifndef __GL_DEVICE_H__\n#define __GL_DEVICE_H__\n#define NULLDEV 0\n#define BUTOFFSET 1\n#define VALOFFSET 256\n#define PSEUDOFFSET 512\n#define BUT2OFFSET 3840\n#define TIMOFFSET 515\n#define XKBDOFFSET 143\n#define BUTCOUNT 255\n'+
    '#define VALCOUNT 256\n#define TIMCOUNT 4\n#define XKBDCOUNT 28\n#define USERBUTOFFSET 4096\n#define USERVALOFFSET 12288\n#define USERPSEUDOFFSET 16384\n#define BUT0 1\n#define BUT1 2\n#define BUT2 3\n#define BUT3 4\n#define BUT4 5\n'+
    '#define BUT5 6\n#define BUT6 7\n#define BUT7 8\n#define BUT8 9\n#define BUT9 10\n#define BUT10 11\n#define BUT11 12\n#define BUT12 13\n#define BUT13 14\n#define BUT14 15\n#define BUT15 16\n#define BUT16 17\n#define BUT17 18\n'+
    '#define BUT18 19\n#define BUT19 20\n#define BUT20 21\n#define BUT21 22\n#define BUT22 23\n#define BUT23 24\n#define BUT24 25\n#define BUT25 26\n#define BUT26 27\n#define BUT27 28\n#define BUT28 29\n#define BUT29 30\n#define BUT30 31\n'+
    '#define BUT31 32\n#define BUT32 33\n#define BUT33 34\n#define BUT34 35\n#define BUT35 36\n#define BUT36 37\n#define BUT37 38\n#define BUT38 39\n#define BUT39 40\n#define BUT40 41\n#define BUT41 42\n#define BUT42 43\n#define BUT43 44\n'+
    '#define BUT44 45\n#define BUT45 46\n#define BUT46 47\n#define BUT47 48\n#define BUT48 49\n#define BUT49 50\n#define BUT50 51\n#define BUT51 52\n#define BUT52 53\n#define BUT53 54\n#define BUT54 55\n#define BUT55 56\n#define BUT56 57\n'+
    '#define BUT57 58\n#define BUT58 59\n#define BUT59 60\n#define BUT60 61\n#define BUT61 62\n#define BUT62 63\n#define BUT63 64\n#define BUT64 65\n#define BUT65 66\n#define BUT66 67\n#define BUT67 68\n#define BUT68 69\n#define BUT69 70\n'+
    '#define BUT70 71\n#define BUT71 72\n#define BUT72 73\n#define BUT73 74\n#define BUT74 75\n#define BUT75 76\n#define BUT76 77\n#define BUT77 78\n#define BUT78 79\n#define BUT79 80\n#define BUT80 81\n#define BUT81 82\n#define BUT82 83\n'+
    '#define MAXKBDBUT 83\n#define BUT100 101\n#define BUT101 102\n#define BUT102 103\n#define BUT103 104\n#define BUT104 105\n#define BUT105 106\n#define BUT106 107\n#define BUT107 108\n#define BUT108 109\n#define BUT109 110\n'+
    '#define BUT110 111\n#define BUT111 112\n#define BUT112 113\n#define BUT113 114\n#define BUT114 115\n#define BUT115 116\n#define BUT116 117\n#define BUT117 118\n#define BUT118 119\n#define BUT119 120\n#define BUT120 121\n#define BUT121 122\n'+
    '#define BUT122 123\n#define BUT123 124\n#define BUT124 125\n#define BUT125 126\n#define BUT126 127\n#define BUT127 128\n#define BUT128 129\n#define BUT129 130\n#define BUT130 131\n#define BUT131 132\n#define BUT132 133\n#define BUT133 134\n'+
    '#define BUT134 135\n#define BUT135 136\n#define BUT136 137\n#define BUT137 138\n#define BUT138 139\n#define BUT139 140\n#define BUT140 141\n#define BUT141 142\n#define BUT142 143\n#define BUT143 144\n#define BUT144 145\n#define BUT145 146\n'+
    '#define BUT146 147\n#define BUT147 148\n#define BUT148 149\n#define BUT149 150\n#define BUT150 151\n#define BUT151 152\n#define BUT152 153\n#define BUT153 154\n#define BUT154 155\n#define BUT155 156\n#define BUT156 157\n#define BUT157 158\n'+
    '#define BUT158 159\n#define BUT159 160\n#define BUT160 161\n#define BUT161 162\n#define BUT162 163\n#define BUT163 164\n#define BUT164 165\n#define BUT165 166\n#define BUT166 167\n#define BUT167 168\n#define BUT168 169\n#define BUT181 182\n'+
    '#define BUT182 183\n#define BUT183 184\n#define BUT184 185\n#define BUT185 186\n#define BUT186 187\n#define BUT187 188\n#define BUT188 189\n#define BUT189 190\n#define MOUSE1 101\n#define MOUSE2 102\n#define MOUSE3 103\n'+
    '#define LEFTMOUSE 103\n#define MIDDLEMOUSE 102\n#define RIGHTMOUSE 101\n#define LPENBUT 104\n#define BPAD0 105\n#define BPAD1 106\n#define BPAD2 107\n#define BPAD3 108\n#define LPENVALID 109\n#define SWBASE 111\n#define SW0 111\n'+
    '#define SW1 112\n#define SW2 113\n#define SW3 114\n#define SW4 115\n#define SW5 116\n#define SW6 117\n#define SW7 118\n#define SW8 119\n#define SW9 120\n#define SW10 121\n#define SW11 122\n#define SW12 123\n#define SW13 124\n'+
    '#define SW14 125\n#define SW15 126\n#define SW16 127\n#define SW17 128\n#define SW18 129\n#define SW19 130\n#define SW20 131\n#define SW21 132\n#define SW22 133\n#define SW23 134\n#define SW24 135\n#define SW25 136\n#define SW26 137\n'+
    '#define SW27 138\n#define SW28 139\n#define SW29 140\n#define SW30 141\n#define SW31 142\n#define SBBASE 182\n#define SBPICK 182\n#define SBBUT1 183\n#define SBBUT2 184\n#define SBBUT3 185\n#define SBBUT4 186\n#define SBBUT5 187\n'+
    '#define SBBUT6 188\n#define SBBUT7 189\n#define SBBUT8 190\n#define AKEY 11\n#define BKEY 36\n#define CKEY 28\n#define DKEY 18\n#define EKEY 17\n#define FKEY 19\n#define GKEY 26\n#define HKEY 27\n#define IKEY 40\n#define JKEY 34\n'+
    '#define KKEY 35\n#define LKEY 42\n#define MKEY 44\n#define NKEY 37\n#define OKEY 41\n#define PKEY 48\n#define QKEY 10\n#define RKEY 24\n#define SKEY 12\n#define TKEY 25\n#define UKEY 33\n#define VKEY 29\n#define WKEY 16\n#define XKEY 21\n'+
    '#define YKEY 32\n#define ZKEY 20\n#define ZEROKEY 46\n#define ONEKEY 8\n#define TWOKEY 14\n#define THREEKEY 15\n#define FOURKEY 22\n#define FIVEKEY 23\n#define SIXKEY 30\n#define SEVENKEY 31\n#define EIGHTKEY 38\n#define NINEKEY 39\n'+
    '#define BREAKKEY 1\n#define SETUPKEY 2\n#define CTRLKEY 3\n#define LEFTCTRLKEY CTRLKEY\n#define CAPSLOCKKEY 4\n#define RIGHTSHIFTKEY 5\n#define LEFTSHIFTKEY 6\n#define NOSCRLKEY 13\n#define ESCKEY 7\n#define TABKEY 9\n#define RETKEY 51\n'+
    '#define SPACEKEY 83\n#define LINEFEEDKEY 60\n#define BACKSPACEKEY 61\n#define DELKEY 62\n#define SEMICOLONKEY 43\n#define PERIODKEY 52\n#define COMMAKEY 45\n#define QUOTEKEY 50\n#define ACCENTGRAVEKEY 55\n#define MINUSKEY 47\n'+
    '#define VIRGULEKEY 53\n#define BACKSLASHKEY 57\n#define EQUALKEY 54\n#define LEFTBRACKETKEY 49\n#define RIGHTBRACKETKEY 56\n#define LEFTARROWKEY 73\n#define DOWNARROWKEY 74\n#define RIGHTARROWKEY 80\n#define UPARROWKEY 81\n#define PAD0 59\n'+
    '#define PAD1 58\n#define PAD2 64\n#define PAD3 65\n#define PAD4 63\n#define PAD5 69\n#define PAD6 70\n#define PAD7 67\n#define PAD8 68\n#define PAD9 75\n#define PADPF1 72\n#define PADPF2 71\n#define PADPF3 79\n#define PADPF4 78\n'+
    '#define PADPERIOD 66\n#define PADMINUS 76\n#define PADCOMMA 77\n#define PADENTER 82\n#define LEFTALTKEY 143\n#define RIGHTALTKEY 144\n#define RIGHTCTRLKEY 145\n#define F1KEY 146\n#define F2KEY 147\n#define F3KEY 148\n#define F4KEY 149\n'+
    '#define F5KEY 150\n#define F6KEY 151\n#define F7KEY 152\n#define F8KEY 153\n#define F9KEY 154\n#define F10KEY 155\n#define F11KEY 156\n#define F12KEY 157\n#define PRINTSCREENKEY 158\n#define SCROLLLOCKKEY 159\n#define PAUSEKEY 160\n'+
    '#define INSERTKEY 161\n#define HOMEKEY 162\n#define PAGEUPKEY 163\n#define ENDKEY 164\n#define PAGEDOWNKEY 165\n#define NUMLOCKKEY 166\n#define PADVIRGULEKEY 167\n#define PADASTERKEY 168\n#define PADPLUSKEY 169\n#define SGIRESERVED 256\n'+
    '#define DIAL0 257\n#define DIAL1 258\n#define DIAL2 259\n#define DIAL3 260\n#define DIAL4 261\n#define DIAL5 262\n#define DIAL6 263\n#define DIAL7 264\n#define DIAL8 265\n#define MOUSEX 266\n#define MOUSEY 267\n#define LPENX 268\n'+
    '#define LPENY 269\n#define BPADX 270\n#define BPADY 271\n#define CURSORX 272\n#define CURSORY 273\n#define GHOSTX 274\n#define GHOSTY 275\n#define SBTX 276\n#define SBTY 277\n#define SBTZ 278\n#define SBRX 279\n#define SBRY 280\n'+
    '#define SBRZ 281\n#define SBPERIOD 282\n#define TIMER0 515\n#define TIMER1 516\n#define TIMER2 517\n#define TIMER3 518\n#define KEYBD 513\n#define RAWKEYBD 514\n#define VALMARK 523\n#define REDRAW 528\n#define INPUTCHANGE 534\n'+
    '#define QFULL 535\n#define QREADERROR 538\n#define WINFREEZE 539\n#define WINTHAW 540\n#define REDRAWICONIC 541\n#define WINQUIT 542\n#define DEPTHCHANGE 543\n#define WINSHUT 546\n#define DRAWOVERLAY 547\n#define MENUBUTTON RIGHTMOUSE\n'+
    '#define DEVICEDEF __GL_DEVICE_H__\n#define WINCLOSE 537\n#define KEYBDFNAMES 544\n#define KEYBDFSTRINGS 545\n#define MAXSGIDEVICE 20000\n#define GERROR 524\n#define WMSEND 529\n#define WMREPLY 530\n#define WMGFCLOSE 531\n'+
    '#define WMTXCLOSE 532\n#define MODECHANGE 533\n#define PIECECHANGE 536\n#endif',
  'gl.h':'#include <gl/gl.h>\n','device.h':'#include <gl/device.h>\n'
};
/* which library each function is in, and what it gives back (for a call with no declaration in scope): c the C library, m -lm, gl -lgl_s */
var LIBM='sqrt pow exp log log10 sin cos tan asin acos atan atan2 sinh cosh tanh floor ceil fabs fmod hypot ldexp'.split(' ');
var GLF='winopen winclose prefsize prefposition color clear swapbuffers doublebuffer singlebuffer gconfig qdevice unqdevice qread qtest qreset rectf rect circf circ move2 draw2 v2f v3f bgnline endline bgnpolygon endpolygon ortho2 cmov2 charstr foreground RGBmode cpack getbutton getvaluator keepaspect winconstraints reshapeviewport finish'.split(' ');
function libOf(name,libs){
  if(LIBM.indexOf(name)>=0)return libs.m?'m':null;
  if(GLF.indexOf(name)>=0)return libs.gl?'gl':null;
  if(name==='sleep')return 'c';
  return Object.prototype.hasOwnProperty.call(LIBC,name)?'c':null;
}

/* ---------- types ---------- */
function I(sz,u,n){return {k:'i',sz:sz,u:!!u,n:n}}
var T={void:{k:'v',sz:1,n:'void'},char:I(1,1,'char'),schar:I(1,0,'signed char'),uchar:I(1,1,'unsigned char'),short:I(2,0,'short'),ushort:I(2,1,'unsigned short'),
  int:I(4,0,'int'),uint:I(4,1,'unsigned int'),long:I(4,0,'long'),ulong:I(4,1,'unsigned long'),llong:I(8,0,'long long'),ullong:I(8,1,'unsigned long long'),float:{k:'f',sz:4,n:'float'},double:{k:'f',sz:8,n:'double'}};
function ptr(t){return {k:'p',to:t,sz:4}}
function arr(t,n){return {k:'a',of:t,n:n,sz:n==null?0:n*t.sz}}
function fnT(ret,params,va,proto){return {k:'fn',ret:ret,params:params,va:!!va,proto:!!proto,sz:1}}
function align(t){return t.k==='a'?align(t.of):t.k==='s'?(t.al||1):t.k==='fn'?4:t.sz}
function isInt(t){return t.k==='i'}
function isArith(t){return t.k==='i'||t.k==='f'}
function isPtr(t){return t.k==='p'}
function isScalar(t){return t.k==='i'||t.k==='f'||t.k==='p'}
function promote(t){return t.k==='i'&&t.sz<4?T.int:t}
function arith2(a,b){ /* the usual arithmetic conversions */
  if(a.k==='f'||b.k==='f')return (a.k==='f'&&a.sz===8)||(b.k==='f'&&b.sz===8)||a.k!=='f'||b.k!=='f'?T.double:T.float;
  a=promote(a);b=promote(b);
  if(a.sz===8||b.sz===8)return (a.sz===8&&a.u)||(b.sz===8&&b.u)?T.ullong:T.llong; /* long long, accom's extension: 64 bits */
  return a.u||b.u?(a.n==='unsigned long'||b.n==='unsigned long'?T.ulong:T.uint):(a.n==='long'||b.n==='long'?T.long:T.int);
}
function same(a,b){
  if(a===b)return true;if(a.k!==b.k)return false;
  if(a.k==='i')return a.sz===b.sz&&a.u===b.u;if(a.k==='f')return a.sz===b.sz;
  if(a.k==='p')return same(a.to,b.to)||a.to.k==='v'||b.to.k==='v';
  if(a.k==='a')return same(a.of,b.of);
  if(a.k==='s')return a===b;
  if(a.k==='fn')return same(a.ret,b.ret);
  return true;
}

/* ---------- acpp: the preprocessor, which makes the tokens ---------- */
var PUNCT=['...','<<=','>>=','->','++','--','<<','>>','<=','>=','==','!=','&&','||','+=','-=','*=','/=','%=','&=','^=','|=','##'];
function lexLine(s,file,line,diag,src){ /* the tokens of one line (comments gone) */
  var out=[],i=0,n=s.length,le=0;
  while(i<n){
    var c=s.charAt(i),st=i,ws=false,w0=i;
    while(i<n&&/[ \t\f\v\r\0]/.test(s.charAt(i))){i++;ws=true} /* \0: where acpp had a comment */
    if(i>=n)break;
    c=s.charAt(i);st=i;
    var tk={file:file,line:line,col:st,ws:ws||st===0,wt:s.slice(w0,st),src:src}; /* wt: the blanks before it as written (/usr/lib/cpp keeps them) */
    if(/[A-Za-z_$]/.test(c)){while(i<n&&/[A-Za-z0-9_$]/.test(s.charAt(i)))i++;tk.t='id';tk.v=s.slice(st,i)}
    else if(/\d/.test(c)||c==='.'&&/\d/.test(s.charAt(i+1))){
      while(i<n&&(/[A-Za-z0-9_.]/.test(s.charAt(i))||/[eE]/.test(s.charAt(i-1))&&/[+-]/.test(s.charAt(i))&&!/^0[xX]/.test(s.slice(st,i))))i++;
      tk.t='pnum';tk.v=s.slice(st,i);
    }
    else if(c==='"'||c==="'"){
      var j=i+1;while(j<n&&s.charAt(j)!==c){if(s.charAt(j)==='\\')j++;j++}
      if(j>=n){if(diag.kr)tk.nl=true;else diag.cpp(file,line,'unterminated string or character constant');tk.t=c==='"'?'str':'chr';tk.v=s.slice(i+1);i=n}
      else{tk.t=c==='"'?'str':'chr';tk.v=s.slice(i+1,j);i=j+1}
    }
    else{
      var p=null;for(var k=0;k<PUNCT.length;k++)if(s.substr(i,PUNCT[k].length)===PUNCT[k]){p=PUNCT[k];break}
      tk.t='op';tk.v=p||c;i+=tk.v.length;
    }
    out.push(tk);le=i;
  }
  if(out.length&&le<n)out[out.length-1].ta=s.slice(le); /* the blanks that end the line: both preprocessors keep them (f19-irix/realout/c1.out) */
  return out;
}
function Diag(say,name){ /* the messages of one compilation: say(line) prints, to the error output */
  var D={errs:0,warns:0,nowarn:false};
  D.cpp=function(file,line,m,warn){if(warn){if(!D.nowarn)say(file+':'+line+': warning: '+m);return}D.errs++;say(file+':'+line+': '+m)};
  D.krw=function(file,line,m){say('cpp: warning '+file+':'+line+': '+m)}; /* /usr/lib/cpp (cc -cckr): its own form; it takes no -w */
  D.kre=function(file,line,m){D.errs++;say('cpp: error '+file+':'+line+': '+m)};
  D.at=function(tk,n,args,warn){ /* accom: the message, the source line, and dashes up to the place */
    if(warn&&D.nowarn)return;
    if(warn)D.warns++;else D.errs++;
    var m=typeof n==='number'?fmtMsg(n,args||[]):n;
    var cc=D.kr&&!warn; /* cc -cckr: /usr/lib/ccom's error, in its form: its name and set in by its width (the real one under qemu-irix) */
    say((cc?'ccom: ':'accom: ')+(warn?'Warning '+String(n).padStart(3)+': ':'Error: ')+(tk?tk.file+', line '+tk.line+': ':'')+m);
    where(tk,cc?'      ':'       ');
    if(cc&&D.errs>30){say('(ccom): '+(tk?tk.file+', line '+tk.line+': ':'')+'ccom: Internal: too many errors');where(tk,'      ');throw new Stop()} /* ccom: past 30, pcc's uerror() then cerror() (g1-irixcc/realout/t35.out) */
    if(!cc&&!warn&&D.errs>50){D.fatal(tk,'accom: Internal: too many errors');throw new Stop()} /* accom: past 50 (g2-irix/realout/t36-A.out, t37-A.out) */
  };
  function where(tk,pre){ /* the line as it is (its tabs too), set in by the width of "accom: ", and dashes from there to the place, the tabs
                             counted from that column (the real accom, run under its own name as the driver runs it) */
    if(tk&&tk.t==='eof'&&(D.kr||tk.eofl)){say(pre+'END OF FILE');return} /* ccom and accom at the end of their input (g1-irixcc/realout/s3.out, s9.out; g2-irix/realout/s3-A.out) */
    if(!tk||tk.src==null)return;
    var src=tk.kt!=null?tk.kt:tk.src,at=tk.kt!=null?tk.kc+(tk.dc||0):tk.col; /* the line as the preprocessor gave it (dc: a place inside the token) */
    if(src.indexOf('\x01')>=0)src=src.slice(0,src.indexOf('\x01'))+'\\'; /* -cckr: a line a string goes on from, as far as its \ */
    var len=tk.pt||tk.t==='eof'?1:tk.t==='str'||tk.t==='chr'?tk.v.length+2:String(tk.v).length; /* the caret under the token's last character, where accom's reading stands */
    var col=detab(pre+src.slice(0,at+Math.max(0,len-1))).length;
    say(pre+src);
    say(pre+'-'.repeat(Math.max(0,col-pre.length))+'^');
  }
  D.fatal=function(tk,m){D.errs++;say((D.kr?'(ccom): ':'(accom): ')+(tk?tk.file+', line '+tk.line+': ':'')+m);where(tk,D.kr?'      ':'       ')}; /* accom or ccom giving up, in its own form */
  D.ccw=function(tk,m){ /* cc -cckr: the traditional front end, /usr/lib/ccom, its warning in its own form (no number), set in by "ccom: " */
    if(D.nowarn)return;
    D.warns++;say('ccom: Warning: '+tk.file+', line '+tk.line+': '+m);where(tk,'      ');
  };
  return D;
}
function detab(s){var o='';for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='\t')o+=' '.repeat(8-o.length%8);else o+=c}return o}

/* the preprocessor: files is a function name -> lines or null; it gives the tokens, or null after an error */
var WORK=33554432; /* the most the preprocessor reads through #include in one compilation (bytes and lines): ours, a bound on the work
   (a header of 1.3 MB that includes itself: 25 deep, not 200; 2000 entries of a 15 KB guarded header still fit) */
function preprocess(mainName,files,opts,diag){
  var macros=Object.create(null),out=[],now=new Date();
  function mkBody(text,file,ln){var B=lexLine(text,file,ln,diag,null),L=B[B.length-1],tr=L?L.ta||'':text;if(L)delete L.ta;return {body:B,trail:tr}} /* a #define's text: its tokens, and the blanks that end it */
  function def(n,body){macros[n]={body:mkBody(body,'',0).body,trail:'',fn:false,kt:body}}
  ['sgi','__sgi','mips','__mips','host_mips','__host_mips','unix','__unix','SVR3','__SVR3','SYSTYPE_SYSV','_SYSTYPE_SYSV','MIPSEB','_MIPSEB','LANGUAGE_C','_LANGUAGE_C','__EXTENSIONS__','__ANSI_CPP__'].forEach(function(m){def(m,'1')});
  if(opts.ansi){['sgi','mips','host_mips','unix','SVR3','SYSTYPE_SYSV','MIPSEB','LANGUAGE_C','__EXTENSIONS__'].forEach(function(m){delete macros[m]});def('__STDC__','1')}
  (opts.defs||[]).forEach(function(d){var m=/^([A-Za-z_]\w*)(?:=(.*))?$/.exec(d);if(m)def(m[1],m[2]===undefined?'1':m[2])});
  (opts.undefs||[]).forEach(function(u){delete macros[u]});
  var krNoP=null,krLast=''; /* /usr/lib/cpp: a macro with arguments named with no ( after it (where), the last macro it replaced */
  var depth=0,deep=0,work=0,krOpen=0,krMis=false,krEat=null,krUnt=false; /* krMis: /usr/lib/cpp met a macro call it could not take (argument mismatch, unterminated);
     krEat: that #if's text, its macros replaced; krUnt: an unterminated call */
  function openQ(x){var q=null;for(var k=0;k<x.length;k++){var c=x.charAt(k);if(q){if(c==='\\')k++;else if(c===q)q=null}else if(c==='"'||c==="'")q=c;else if(c==='/'&&x.charAt(k+1)==='*'){var e=x.indexOf('*/',k+2);if(e<0)return false;k=e+1}}return !!q} /* the line ends in a string or character constant */
  function cmtEnd(x,c){var q=null;for(var k=0;k<x.length;k++){var ch=x.charAt(k);if(c){if(x.substr(k,2)==='*/'){c=false;k++}}else if(q){if(ch==='\\')k++;else if(ch===q)q=null}else if(ch==='"'||ch==="'")q=ch;else if(x.substr(k,2)==='/*'){c=true;k++}}return c} /* the line ends inside a comment (one open at its start: c) */
  function doFile(name,lines,shown,kname){ /* kname: the name /usr/lib/cpp gives it ("./x.h" for one found beside its includer) */
    ++depth;
    var cond=[],i=0,chunk=[],kn=kname||name,path=name; /* path: where #include looks beside it, whatever #line names */
    function live(){return cond.every(function(c){return c.on})}
    function flush(){if(chunk.length){var X=expand(chunk,Object.create(null)),bl=-1,ba=0,bu=0;if(opts.kr)X.forEach(function(t){var o=t.line;if(o!==bl){bl=o;ba=bu}t.line+=ba;if(t.mx&&t.t==='str'&&t.v.indexOf('\x01')>=0)bu+=t.v.split('\x01').length-1});lnOff+=bu;out.push.apply(out,X);chunk=[]}} /* -cckr: a
      #define's string that goes on past a \ (below) puts its line breaks back where it is used: the lines after it count them again (x4c-KE.out, x4d) */
    var inComment=false,cline=0,eat=false,wasOn=true,prevLn=0,offAt=0,lnOff=0,cmn=0,kcm=0,krRs=false,krMang=false; /* cmn: line breaks so far inside comments; krMang: the next line gets quotes (#line) */
    /* /usr/lib/cpp (cc -cckr) reads an #if with yacc: a syntax error makes it true (yyparse gives 1). "defined" with no name before the end of
       the line leaves the lines after it skipped as well (yylex.c raises flslvl until a name comes), up to the next #endif or #else. After a
       macro call in it that it cannot take (argument mismatch, unterminated) it reads on: the lines after it are the program's, up to the next
       line with # in its first column, which goes into the #if as a syntax error, and then the #if is true (none by the end: nothing more).
       cpp.c, cpy.y, yylex.c; the real one under qemu-irix */
    while(i<lines.length){
      var ln=i+1+lnOff,raw=lines[i++],text=raw,mg=krMang;krMang=false;
      if(inComment&&opts.kr)kcm++; /* -cckr: kcm, the line breaks so far inside comments (/usr/lib/cpp writes them where they are, not in a macro's argument) */
      if(inComment&&!opts.kr)cmn++; /* acpp drops a line break inside a comment in a macro call's argument (discard_comments; f19-irix/realout/c3.out) */
      if((opts.marks||opts.lmarks)&&live()!==wasOn){wasOn=!wasOn;if(wasOn){flush();out.push({t:'mark',sk:1,file:shown,line:prevLn,from:offAt})}else offAt=prevLn} /* -cckr -E: where skipped lines end */
      else if(opts.kr&&live()!==wasOn){wasOn=!wasOn;if(wasOn)krRs=true} /* -cckr -c: the same place, where cpp's "# N" line sets ccom's count again */
      prevLn=ln;
      while(/\\$/.test(text)&&i<lines.length){
        if(opts.kr&&!inComment&&!/^\s*#/.test(text)){ /* -cckr: /usr/lib/cpp joins lines at a \ only in a directive; elsewhere it writes both
          lines as they are (f19-irix/realout/a3.out), a string going on to the next line too: ccom reads it as one, without the \ and the line
          break (\x01 here; g2-irix/realout/x1-KE.out, x2, x3, x7, x8; an escaped \ at the end does not, x5) */
          if(openQ(text)&&/(^|[^\\])(\\\\)*\\$/.test(text)){text=text.slice(0,-1)+'\x01'+lines[i++];continue}
          break;
        }
        if(opts.kr&&!inComment&&/^\s*#\s*define\b/.test(text)&&openQ(text)&&/(^|[^\\])(\\\\)*\\$/.test(text)){text=text.slice(0,-1)+'\x01'+lines[i++];lnOff--;continue} /* -cckr: a
          #define's string going on past a \ keeps the \ and the line break in the macro's text; /usr/lib/cpp writes one line for the #define and
          counts one line fewer from there (g2-irix/realout/x4-KE.out; g3-irixcc/realout/x4c-KE.out, x4d-KE.out) */
        if(!opts.kr&&cmtEnd(text,inComment))break; /* acpp: a \ at the end of a line inside a comment joins nothing: the comment's line
          break stays (g2-irix/realout/x6-AE.out) */
        text=text.slice(0,-1)+lines[i++];
      }
      /* comments become a blank */
      var s='',k=0,q=null,cs=false;
      while(k<text.length){
        var c=text.charAt(k);
        if(inComment){if(text.substr(k,2)==='*/'){inComment=false;k+=2;if(cs)s+='\0'}else k++;continue}
        if(q){s+=c;if(c==='\\'){s+=text.charAt(k+1);k+=2;continue}if(c===q)q=null;k++;continue}
        if(c==='"'||c==="'"){q=c;s+=c;k++;continue}
        if(text.substr(k,2)==='/*'){inComment=true;cline=ln;k+=2;cs=true;if(text.indexOf('*/',k)<0)s+='\0';continue} /* acpp: the blank where the comment begins, its line breaks kept (f19-irix/realout/c1.out) */
        s+=c;k++;
      }
      var s0=s,sk=s.replace(/\0/g,''),sa=s.replace(/\0$/,'').replace(/\0/g,' ');s=s.replace(/\0/g,' '); /* sk: the line as /usr/lib/cpp keeps a #define's text, comments gone; sa: as acpp does, a comment at the end gone, others a blank (do_define, handle_directive) */
      if(eat){if(s.charAt(0)!=='#'){lexLine(s,shown,ln,diag,raw).forEach(function(t){chunk.push(t)});continue}eat=false;lexLine(s,shown,ln,diag,raw).forEach(function(t){t.noexp=true;chunk.push(t)});flush();diag.kre(kn,ln,'syntax error');cond.push({on:live(),done:true,line:ln});continue}
      var d=/^\s*#\s*(\w*)\s*(.*)$/.exec(s);
      if(d&&!(inComment&&!/^\s*#/.test(text))){
        flush();
        var dir=d[1],rest=d[2].trim(),on=live();
        /* /usr/lib/cpp knows no #elif nor #error: an unknown name is an error even where the lines are skipped */
        if(opts.kr&&!/^(define|undef|include|if|ifdef|ifndef|else|endif|line|pragma|ident|)$/.test(dir)){diag.kre(kn,ln,'undefined control');continue}
        if(dir==='ifdef'||dir==='ifndef'){var nm=(/^\w+/.exec(rest)||[''])[0];if(!nm&&!opts.kr)diag.cpp(name,ln,'#'+dir+' with no argument');cond.push({on:on&&((nm in macros)===(dir==='ifdef')),done:false,line:ln});cond[cond.length-1].done=cond[cond.length-1].on;continue}
        if(dir==='if'){
          var v=on?ifExpr(rest,opts.kr?kn:name,ln):false;
          if(v==='eat'){eat=true;var lead=/^\s*#\s*if(\s*)/.exec(s)[1];krEat.forEach(function(t,j){chunk.push(Object.assign({},t,{file:shown,line:ln,src:raw,noexp:true,wt:j?t.wt:lead}))});continue} /* its text is the program's too */
          cond.push({on:on&&!!v,done:on&&!!v,line:ln});
          if(v==='stuck')cond.push({on:false,done:false,line:ln});
          continue;
        }
        if(dir==='elif'){var C=cond[cond.length-1];if(!C){diag.cpp(name,ln,'#elif not within a conditional');continue}var up=cond.slice(0,-1).every(function(c){return c.on});if(C.done)C.on=false;else{C.on=up&&ifExpr(rest,name,ln);C.done=C.on}continue}
        if(dir==='else'){var E=cond[cond.length-1];if(!E){if(opts.kr)diag.kre(kn,ln,'If-less else');else diag.cpp(name,ln,'#else not within a conditional');continue}var up2=cond.slice(0,-1).every(function(c){return c.on});E.on=up2&&(opts.kr?!E.on:!E.done);E.done=true;continue} /* /usr/lib/cpp: each #else turns the lines on or off again */
        if(dir==='endif'){if(!cond.length){if(opts.kr)diag.kre(kn,ln,'If-less endif');else diag.cpp(name,ln,'unbalanced #endif')}else cond.pop();continue}
        if(!on)continue;
        if(dir==='define'){
          var m=/^([A-Za-z_$][\w$]*)(\(([^)]*)\))?\s*(.*)$/.exec(rest);
          if(!m&&opts.kr){diag.krw(kn,rest?ln:ln+1,'illegal macro name');cond.push({on:false,done:true,line:ln});continue} /* and it reads no more of the file: "missing endif" at its end */
          if(!m){diag.cpp(name,ln,rest?'macro name in #define starts with an inappropriate character':'#define has no identifier (no macro name is present)');continue}
          var params=m[2]?m[3].split(',').map(function(x){return x.trim()}).filter(function(x){return x!==''}):null;
          var km=/^\s*#\s*define\s*[A-Za-z_$][\w$]*(\([^)]*\))?([\s\S]*)$/.exec(opts.kr?sk:sa),btx=(km?km[2]:m[4]).replace(/^[ \t]/,''),mb=mkBody(btx,name,ln); /* the text after the name (or the parameters) and one blank (GNU cpp's do_define; /usr/lib/cpp) */
          var nw={fn:!!m[2],params:params,body:mb.body,trail:mb.trail},old=macros[m[1]];
          if(opts.kr){ /* /usr/lib/cpp: the text after the name (or the parameters) and one blank, comments gone, the parameters by their place */
            nw.kt=btx.replace(/[A-Za-z_$][\w$]*/g,function(x){var p=params?params.indexOf(x):-1;return p<0?x:'\x01'+p});
            if(old&&(old.fn!==nw.fn||(old.params||[]).length!==(params||[]).length||old.kt!==nw.kt))diag.krw(kname||name,ln,m[1]+' redefined');
          }
          else if(old&&(old.fn!==nw.fn||String(old.params)!==String(params)||old.body.length!==nw.body.length||old.body.some(function(t,j){var u=nw.body[j];return t.t!==u.t||t.v!==u.v||j>0&&t.ws!==u.ws})))
            diag.cpp(name,ln,m[1]+' redefined',true); /* acpp: a different list of tokens, spacing between them or parameter names */
          macros[m[1]]=nw;
          continue;
        }
        if(dir==='undef'){delete macros[(/^\w+/.exec(rest)||[''])[0]];continue}
        if(dir==='include'){
          var hm=/^<([^>]+)>/.exec(rest)||/^"([^"]+)"/.exec(rest);
          if(!hm){var ex=expand(lexLine(rest,name,ln,diag,null),Object.create(null)).map(function(t){return t.t==='str'?'"'+t.v+'"':t.v}).join('');hm=/^<([^>]+)>/.exec(ex)||/^"([^"]+)"/.exec(ex)}
          if(!hm){if(opts.kr)diag.kre(kn,rest?ln:ln+1,'bad include syntax');else diag.cpp(name,ln,'#include expects "fname" or <fname>');continue}
          if(depth>=(opts.kr?40:200)||deep>=1000){deep++;diag.cpp(name,ln,'macro or #include recursion too deep');continue} /* acpp: 200 files
            deep, the message at the #include's line (bsf-irix/realout/inc.out: a file that includes itself). One that includes itself twice
            the real acpp goes through 2^200 times, the message at each; here after 1000 of them every #include is given it (unverified
            (source): a number of our own). The real one takes any number of files that stay in that depth: a header with an include guard
            entered 2000 times, or one with no guard 1500 times (bs2f-vi/realout/guard.out). -cckr: /usr/lib/cpp goes 30 deep and says
            "too much pushback" and "Unreasonable include nesting" (bsf-irix/realout/inc2.out); not modelled, the depth kept at 40 */
          var got=files(hm[1],hm[0].charAt(0)==='<',path);
          if(!got){if(opts.kr)diag.kre(kn,ln+1,"Can't find include file "+hm[1]);else diag.cpp(name,ln,hm[1]+': No such file or directory');continue} /* /usr/lib/cpp: the line after the #include */
          var sz=256+got.lines.length;for(var gi=0;gi<got.lines.length;gi++)sz+=got.lines[gi].length;
          if(work+sz>WORK){deep++;diag.cpp(name,ln,'macro or #include recursion too deep');continue} /* no more than WORK bytes read through
            #include in all, each file entered counted as 256 more (a large header that includes itself 200 deep, or an empty one entered millions of times); the message ours, unverified (source) */
          work+=sz;
          var kf=(got.dot?'./':'')+got.name,sf=opts.kr?kf:got.name; /* /usr/lib/cpp names one found beside its includer "./x.h" in its listing, and so does ccom (f19-irix/realout/a5.out) */
          if(opts.lmarks||opts.marks)out.push({t:'mark',inc:1,file:sf,line:1,from:ln}); /* the listing: "# 1 "file"", and after it "# N "x.c"": acpp's N the #include line, then an empty line for it; cpp's the line after (the real ones under qemu-irix, f19-irix/realout/a1.out, a2.out, a5.out) */
          doFile(got.name,got.lines,sf,kf);
          if(opts.lmarks||opts.marks)out.push({t:'mark',inc:1,ret:1,file:shown,line:ln,from:ln});
          continue;
        }
        if(dir==='error'){diag.cpp(name,ln,'#error '+rest);continue}
        if(dir==='line'&&opts.kr){ /* /usr/lib/cpp: the listing has "#" and the rest of the line, a file name not in quotes put in them ("#line 9 foo":
          # 9 "foo"); the next line is that number, of that file if it names one; with no number, ccom takes the text as the file name and the next
          line as line 0, and with nothing or a quoted name after #line the next line comes out with quotes after its first token (int" r;"); the
          real one under qemu-irix, f18-irix/realout/l1.out, l5.out, l7.out, f19-irix/realout/c7-c9.out, k1-k5.out, m1-m15.out */
          var r=s.slice(s.indexOf('line')+4),lw=/^([ \t]*)([^ \t"]+)[ \t]([^"].*)$/.exec(r),txt=lw?'#'+lw[1]+lw[2]+' "'+lw[3]+'"':'#'+r;
          var num=/^\d+/.test(rest),lf=/^#\s*\d+\s*"([^"]*)"/.exec(txt),nn=num?lf&&lf[1]:txt.slice(1).trim().replace(/"/g,'')||null;
          lnOff=(num?parseInt(rest,10):0)-(i+1);if(!num&&!/^[^"]/.test(rest))krMang=true;
          if(opts.marks)out.push({t:'mark',bare:true,file:shown,line:lnOff+i+1,from:ln,txt:txt,nf:nn});
          if(nn)name=shown=kn=nn;
          continue;
        }
        if(!opts.kr&&(dir==='line'||/^\d+$/.test(dir))){ /* acpp: "#line N" or "#line N "file"" (the listing: "# N-1 "file"" and the directive's own blank line); the "# N "file"" form with a warning, no line before it (the real one under qemu-irix, f18-irix/realout/l1-l7.out) */
          var lm=/^(\d+)(?:\s+"([^"]*)")?$/.exec(dir==='line'?rest:dir+' '+rest);
          if(dir!=='line')diag.cpp(name,ln,'Not a legal preprocessing directive; inappropriate non-whitespace characters are present (ANSI 3.8)',true);
          if(!lm){if(dir==='line')diag.cpp(name,ln,'invalid format #line command');continue}
          lnOff=parseInt(lm[1],10)-(i+1);if(lm[2]!=null)name=shown=lm[2];
          if(opts.lmarks)out.push({t:'mark',file:shown,line:parseInt(lm[1],10)-(dir==='line'?1:0),of:path,from:ln});
          continue;
        }
        continue; /* #pragma, #ident and the like */
      }
      if(!live())continue;
      if(mg&&sk){var mq=/^([A-Za-z0-9_$]+|"(?:[^"\\]|\\.)*"|[\s\S])([\s\S]*)$/.exec(sk);sk=mq[1]+'"'+mq[2]+'"'} /* after a #line with no number (see there) */
      var LT=lexLine(opts.kr?sk:s0,shown,ln,diag,raw);if(mg)LT.forEach(function(t){if(t.t==='str')t.pt=true}); /* ccom's syntax error at the quote that begins it */
      if(!opts.kr&&!LT.length&&s)LT=[{t:'ws',v:'',wt:s0,file:shown,line:ln,col:0,src:raw}]; /* acpp: a line of blanks alone stays */
      LT.forEach(function(t){if(opts.kr){t.kt=sk;t.kc=t.col;if(kcm)t.kcm=kcm;if(krRs){t.rs=1;krRs=false}}if(cmn)t.cm=cmn;chunk.push(t)}); /* -cckr: ccom gets (and shows) the line as cpp gave it, a comment gone with no blank (a comment between "int" and "j" makes intj; the real one under qemu-irix, f18-irix/realout/b2.out) */
    }
    flush();
    if(opts.lmarks)out.push({t:'mark',end:1,line:lines.length-(lines.length&&lines[lines.length-1]===''?1:0)+lnOff}); /* acpp: a line for each line of the file */
    if(opts.kr){ /* /usr/lib/cpp: at the end of the file, the line after its last; an #if left open in an #include'd file is the main file's */
      if(inComment)diag.kre(kn,lines.length+1,'unterminated comment');
      krOpen+=cond.length;
      if(depth===1&&krNoP){diag.kre(krNoP.file,krNoP.line,krLast+': unterminated macro call');krUnt=true;out.nl=true} /* and refill()'s "\n": a line more in the listing */
      if(depth===1&&krOpen)diag.kre(kn,lines.length+(krUnt?2:1),'missing endif'); /* after an unterminated call, cpp.c's refill() gives it the "\n" and ")" that end it: one line more (the real one under qemu-irix) */
    }else{
      if(inComment)diag.cpp(name,cline,'unterminated comment');
      if(cond.length)diag.cpp(name,cond[cond.length-1].line,'unterminated #'+'if conditional');
    }
    depth--;
  }
  function expand(toks,hide){ /* macros replaced, again and again, but none inside its own replacement */
    var o=[];
    for(var i=0;i<toks.length;i++){
      var t=toks[i];
      if(t.t!=='id'){o.push(t);continue}
      if(opts.kr&&(t.v==='__LINE__'||t.v==='__FILE__'))krLast=t.v; /* cpp.c's subst() for these too */
      if(t.v==='__LINE__'){o.push(Object.assign({},t,{t:'pnum',v:String(t.line),mx:true}));continue} /* mx: ccom's copy of the line has the number (f18-irix/realout/l5.out) */
      if(t.v==='__FILE__'){o.push(Object.assign({},t,{t:'str',v:t.file,mx:true}));continue}
      if(t.v==='__DATE__'){o.push(Object.assign({},t,{t:'str',v:now.toDateString().slice(4,10).replace(/ 0/,'  ')+' '+now.getFullYear()}));continue}
      if(t.v==='__TIME__'){o.push(Object.assign({},t,{t:'str',v:now.toTimeString().slice(0,8)}));continue}
      var m=macros[t.v];
      if(!m||hide[t.v]||t.noexp){o.push(t);continue}
      var h=Object.assign(Object.create(null),hide);h[t.v]=1;krLast=t.v;
      if(!m.fn){o.push.apply(o,around(expand(m.body.map(function(b){return Object.assign({},b,{file:t.file,line:t.line,col:t.col,src:t.src,mx:true})}),h),t,'',(m.trail||(opts.kr?'':' '))+(t.ta||'')));continue} /* the name's place gets the text as #define has it after the name and one blank (both preprocessors); acpp puts a blank after it when that text ends in none (collect_expansion in GNU cpp 1.35, which acpp is; the real ones under qemu-irix, f19-irix/realout/c2.out, a3.out) */
      var noP=!toks[i+1]||toks[i+1].v!=='('||toks[i+1].t!=='op';
      if(noP&&!(opts.kr&&toks[i+1]&&toks[i+1].t!=='ws')){o.push(t);continue}
      function al(q){return q.line-((opts.kr?q.kcm:q.cm)||0)} /* a token's line, line breaks in comments not counted */
      var args=[Object.assign([],{sl:al(toks[i+1])})],dp=0,j=noP?toks.length:i+2;
      for(;j<toks.length;j++){
        var a=toks[j];
        if(a.t==='op'&&a.v==='('){dp++}
        else if(a.t==='op'&&a.v===')'){if(!dp){args[args.length-1].ta=a.wt;args[args.length-1].el=al(a);break}dp--}
        else if(a.t==='op'&&a.v===','&&!dp){args[args.length-1].ta=a.wt;args[args.length-1].el=al(a);args.push(Object.assign([],{sl:al(a)}));continue} /* ta: the blanks that end the argument; sl, el: the lines of the ( or , before it and the , or ) after it */
        args[args.length-1].push(a);
      }
      if(noP){ /* -cckr, no ( after the name: /usr/lib/cpp says "argument mismatch", takes the next token (a line break before it too) in its
                  place and loses it, and gives the macro empty arguments; its search for the ( is left open, so the end of the file says
                  "unterminated macro call" with the last macro it replaced, unless a later call with ( closes it (the real one under qemu-irix:
                  g1-irixcc/realout/v2-v8.out, f19-irix/realout/a3.out) */
        j=i+1;diag.krw(t.file,toks[j].line,t.v+': argument mismatch');krNoP={file:t.file,line:toks[j].line};
        args=m.params.map(function(){return Object.assign([],{ta:'',sl:t.line,el:t.line})});
      }else{
      if(opts.kr)krNoP=null;
      if(j>=toks.length){if(opts.kr){diag.kre(t.file,t.line,t.v+': unterminated macro call');krMis=krUnt=true}else diag.cpp(t.file,t.line,'unterminated macro call');o.push(t);continue}
      if(args.length===1&&!args[0].some(function(q){return q.t!=='ws'})&&!m.params.length)args=[];
      }
      if(!noP&&args.length!==m.params.length){
        if(opts.kr){diag.krw(t.file,t.line,t.v+': argument mismatch');krMis=true}
        else diag.cpp(t.file,toks[j].line,args.length<m.params.length?'only '+args.length+' args to macro `'+t.v+"'":'too many ('+args.length+') args to macro `'+t.v+"'");
        var A0=args;args=m.params.map(function(x,k){return A0[k]||Object.assign([],{ta:'',sl:al(toks[j]),el:al(toks[j])})}); /* both: what is over goes, what is missing is empty (acpp: f18-irix/realout/l3.out, f19-irix/realout/a4.out) */
      }
      /* the expansion's text: the body's, with each parameter's place given its argument as written, blanks and all (acpp: a comment in it
         gone, discard_comments), and a line break kept where the argument has one (f18-irix/realout/b1.out, b3.out, b4.out; f19-irix/realout/
         c2.out, c3.out, a4.out) */
      var body=[],B=m.body,pend='',cl=t.line;
      function add(q,al){q=Object.assign({},q);if(al!=null){q.wt=(q.wt||'').replace(/\0/g,'');if(q.ta)q.ta=q.ta.replace(/\0/g,'');if(al>cl)cl=al}if(pend){q.wt=pend+(q.wt||'');pend=''}q.line=cl;delete q.cm;body.push(q)} /* al: an argument's token, the line it is on in the output */
      for(var b=0;b<B.length;b++){
        var x=B[b],pi=x.t==='id'?m.params.indexOf(x.v):-1;
        if(!opts.kr&&x.t==='op'&&x.v==='#'&&B[b+1]&&B[b+1].t==='id'&&m.params.indexOf(B[b+1].v)>=0){ /* /usr/lib/cpp has no # nor ## (f19-irix/realout/c2.out) */
          add({t:'str',v:args[m.params.indexOf(B[b+1].v)].filter(function(q){return q.t!=='ws'}).map(function(q,qi){return (qi&&q.ws?' ':'')+(q.t==='str'?'"'+q.v.replace(/["\\]/g,'\\$&')+'"':q.t==='chr'?"'"+q.v+"'":q.v)}).join(''),wt:x.wt,ws:x.ws});b++;continue;
        }
        if(!opts.kr&&x.t==='op'&&x.v==='##'&&body.length&&B[b+1]){
          var nx=B[++b],np=nx.t==='id'?m.params.indexOf(nx.v):-1,R=np>=0?args[np]:[nx],L=body.pop(),glued=lexLine((L.t==='str'?'"'+L.v+'"':L.v)+(R[0]?(R[0].t==='str'?'"'+R[0].v+'"':R[0].v):''),t.file,t.line,diag,null);
          if(glued[0]){glued[0].wt=L.wt;glued[0].ws=L.ws}glued.forEach(function(q){q.line=L.line});
          body.push.apply(body,glued);R.slice(1).forEach(function(q){add(q,cl)});if(np>=0&&!(B[b+1]&&B[b+1].v==='##'))pend+=(args[np].ta||'').replace(/\0/g,'');continue;
        }
        if(pi>=0){var nextPaste=!opts.kr&&B[b+1]&&B[b+1].v==='##',ea=nextPaste?args[pi]:expand(args[pi],hide);
          var base=cl,sl=args[pi].sl;
          if(ea.length){add(Object.assign({},ea[0],{wt:(x.wt||'')+(ea[0].wt||'').replace(/\0/g,'')}),base+al(ea[0])-sl);ea.slice(1).forEach(function(q){add(q,base+al(q)-sl)})}else pend+=x.wt||'';
          var eL=base+args[pi].el-sl;
          if(!nextPaste){var ta=(args[pi].ta||'').replace(/\0/g,'');if(ea.length&&!(eL>cl)){var lt=body[body.length-1];lt.ta=(lt.ta||'')+ta}else pend+=ta} /* its last blanks; on the line of the , or ) when that is a later one */
          if(eL>cl)cl=eL;continue}
        add(x);
      }
      var ex=expand(body.map(function(q){return Object.assign({},q,{file:t.file,col:t.col,src:t.src,mx:true})}),h),lead=opts.kr?' ':'',B=0,dl=0;
      if(opts.kr){ /* /usr/lib/cpp: a line break between the name and its ( (or the token a call with no ( lost) is gone from its output, and
                      ccom's count of lines with it; a call over lines whose line breaks the expansion does not keep (in arguments it threw away,
                      in a comment) has the expansion on the line of its ), after them, and a comment's line break is written as well, a line
                      more; a "# N" line (an #include, the end of skipped lines) sets the count again (the real one under qemu-irix:
                      g1-irixcc/realout/w1-w9.out, v3.out, f19-irix/realout/a4.out, c3.out) */
        if(noP)dl=t.line-toks[j].line;
        else{var P=toks[i+1].line,E=toks[j].line,C=(toks[j].kcm||0)-(toks[i+1].kcm||0);B=Math.max(0,C+(E-P)-(cl-t.line));dl=C-(P-t.line)}
        if(B&&ex.length){ex=ex.map(function(q){return Object.assign({},q,{line:q.line+B})});ex[0].wt=lead+(ex[0].wt||'');lead=''}
      }
      var ax=around(ex,t,lead,pend+(m.trail||(opts.kr?'':' '))+(toks[j].ta||''));if(dl)ax[ax.length-1].shA=dl;o.push.apply(o,ax); /* /usr/lib/cpp: a blank before what a macro with arguments gave; acpp: one after it, as for a macro without (the real ones under qemu-irix) */
      for(var k2=j+1;!opts.kr&&cl<toks[j].line&&k2<toks.length&&toks[k2].line===toks[j].line;k2++)toks[k2]=Object.assign({},toks[k2],{line:cl,cm:0}); /* what follows the ) is on the expansion's last line: a line break between the name and its ( is lost (f19-irix/realout/c3.out) */
      i=j;
    }
    return o;
  }
  function around(ex,t,lead,trail){ /* an expansion in the place of the name t: its blanks before, what comes before and after it; with nothing in it, a
    token of blanks alone (taken out before accom reads the tokens) */
    var before=(t.wt!=null?t.wt:t.ws?' ':'')+lead;
    if(!ex.length)return [{t:'ws',v:'',wt:before+trail,ws:t.ws,file:t.file,line:t.line,col:t.col,src:t.src,mx:true}];
    ex=ex.slice();if(ex[0].line>t.line)ex.unshift({t:'ws',v:'',wt:before,ws:t.ws,file:t.file,line:t.line,col:t.col,src:t.src,mx:true}); /* its first token on a later line: the blanks stay on the name's */
    else ex[0]=Object.assign({},ex[0],{wt:before+(ex[0].wt||''),ws:t.ws});
    var k=ex.length-1;ex[k]=Object.assign({},ex[k],{ta:(ex[k].ta||'')+trail});
    return ex;
  }
  function ifExpr(s,file,line){
    var T0=lexLine(s,file,line,diag,null),X=[];
    for(var i=0;i<T0.length;i++){
      var t=T0[i];
      if(t.t==='id'&&t.v==='defined'){
        var n=T0[i+1],par=n&&n.v==='(';if(par)n=T0[i+2];
        if(!n||n.t!=='id'||opts.kr&&par&&!(T0[i+3]&&T0[i+3].v===')')){if(opts.kr){diag.kre(file,line+1,'syntax error');return n?true:'stuck'}diag.cpp(file,line,"`defined' must be followed by ident or (ident)");return false}
        X.push({t:'pnum',v:(n.v in macros)?'1':'0'});i+=par?3:1;continue;
      }
      X.push(t);
    }
    krMis=false;X=expand(X,Object.create(null)).filter(function(t){return t.t!=="ws"});krEat=X;X=X.map(function(t){return t.t==='id'?{t:'pnum',v:'0'}:t});
    if(krMis)return 'eat';
    if(!X.length){if(opts.kr){diag.kre(file,line+1,'syntax error');return true}diag.cpp(file,line,'empty #if expression');return false} /* /usr/lib/cpp: a syntax error found at the end of the line is the next line's */
    var p=0;
    function nx(){return X[p]}
    function prim(){
      var t=X[p++];
      if(!t)throw 'e';
      if(t.v==='('&&t.t==='op'){var v=cond();if(!X[p]||X[p].v!==')')throw 'e';p++;return v}
      if(t.v==='!'&&t.t==='op')return prim()?0:1;
      if(t.v==='-'&&t.t==='op')return -prim();
      if(t.v==='+'&&t.t==='op')return prim();
      if(t.v==='~'&&t.t==='op')return ~prim();
      if(t.t==='pnum')return parseInt(t.v.replace(/[uUlL]+$/,''),/^0[xX]/.test(t.v)?16:/^0/.test(t.v)?8:10)||0;
      if(t.t==='chr')return charVal(t.v);
      throw 'e';
    }
    var OPS=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']];
    function bin(l){
      if(l>=OPS.length)return prim();
      var a=bin(l+1);
      while(nx()&&nx().t==='op'&&OPS[l].indexOf(nx().v)>=0){
        var o=X[p++].v,b=bin(l+1);
        if((o==='/'||o==='%')&&!b){if(opts.kr)diag.kre(file,line,a+(o==='/'?' Divided by zero ('+a+' / 0':' Modulo zero ('+a+' % 0')+' is illegal)!');else diag.cpp(file,line,'division by zero in #if');return 0}
        a=o==='||'?(a||b?1:0):o==='&&'?(a&&b?1:0):o==='|'?a|b:o==='^'?a^b:o==='&'?a&b:o==='=='?+(a===b):o==='!='?+(a!==b):o==='<'?+(a<b):o==='>'?+(a>b):o==='<='?+(a<=b):o==='>='?+(a>=b):o==='<<'?a<<b:o==='>>'?a>>b:o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:o==='/'?Math.trunc(a/b):a%b;
      }
      return a;
    }
    function cond(){var c=bin(0);if(nx()&&nx().v==='?'){p++;var a=cond();if(!nx()||nx().v!==':')throw 'e';p++;var b=cond();return c?a:b}return c}
    try{var v=cond();if(p<X.length){if(opts.kr){diag.kre(file,line,'syntax error');return true}diag.cpp(file,line,'Junk after end of expression.');return false}return !!v}catch(e){if(e!=='e')throw e;if(opts.kr){diag.kre(file,p>=X.length?line+1:line,'syntax error');return true}diag.cpp(file,line,'syntax error');return false}
  }
  var M=files(mainName,false,null,true);
  doFile(mainName,M.lines,mainName);
  if(opts.kr){var shd=0,shf=null;out.forEach(function(t){if(t.t==='mark'||t.rs||t.file!==shf)shd=0;if(t.t!=='mark'){shf=t.file;if(shd)t.line+=shd;if(t.shA)shd+=t.shA}})} /* the lines lost or gained above, up to cpp's next "# N" */
  return diag.errs&&!opts.marks&&!opts.lmarks?null:out; /* -E: /usr/lib/cpp and acpp list the file whatever they have said (acpp: f18-irix/realout/l3.out, l6.out) */
}
function charVal(s){ /* the value of a character constant's text */
  var v=decode(s);
  if(!v.length)return 0;
  var r=0;for(var i=0;i<v.length;i++)r=(r<<8)|(v[i]&255);
  return r;
}
function decode(s){ /* escapes: the bytes */
  var o=[];
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c==='\x01')continue; /* -cckr: a \ and line break inside it (preprocess) */
    if(c!=='\\'){o.push(s.charCodeAt(i)&255);continue}
    c=s.charAt(++i);
    var E={n:10,t:9,r:13,b:8,f:12,v:11,a:7,'\\':92,"'":39,'"':34,'?':63};
    if(c in E){o.push(E[c]);continue}
    if(/[0-7]/.test(c)){var m=/^[0-7]{1,3}/.exec(s.slice(i))[0];o.push(parseInt(m,8)&255);i+=m.length-1;continue}
    if(c==='x'){var h=/^[0-9a-fA-F]+/.exec(s.slice(i+1));if(h){o.push(parseInt(h[0],16)&255);i+=h[0].length}else o.push(120);continue}
    o.push(s.charCodeAt(i)&255);
  }
  return o;
}

/* ---------- accom: the parser and the checks, giving each expression its type ---------- */
function compileUnit(toks,diag,unitName){
  if(diag.kr)for(var k0=0;k0<toks.length;k0++){var t0=toks[k0]; /* ccom takes a \ or a # as a name ("undeclared initializer name \", "... #": f19-irix/realout/a3.out, c2.out); ## is two of them */
    if(t0.t==='op'&&(t0.v==='\\'||t0.v==='#'))t0.t='id';
    else if(t0.t==='op'&&t0.v==='##'){toks.splice(k0,1,Object.assign({},t0,{t:'id',v:'#'}),Object.assign({},t0,{t:'id',v:'#',col:t0.col+1,kc:t0.kc!=null?t0.kc+1:t0.kc,wt:'',ws:false}))}
    else if(t0.t==='op'&&t0.v==='`'&&t0.kt!=null){ /* ccom: pcc's GCOS BCD constant, read up to the next ` or the line's end: its errors when it is
        read, there, and then an ICON (the real one under qemu-irix: g3-irixcc/realout/b1-b8-K.out, g2-irix/realout/h38-K.out) */
      var bl=t0.kt,e0=bl.indexOf('`',t0.kc+1),bn=e0<0,be=bn?bl.length:e0,BM=[],j0=k0+1;
      if(bn)BM.push('newline in BCD constant');if(be-t0.kc-1>6)BM.push('BCD constant exceeds 6 characters');BM.push('gcos BCD constant illegal');
      while(j0<toks.length&&toks[j0].file===t0.file&&toks[j0].line===t0.line&&toks[j0].kt===bl)j0++;
      var BR=bn?[]:lexLine(bl.slice(be+1),t0.file,t0.line,diag,t0.src);BR.forEach(function(q){q.kt=bl;q.kc=be+1+q.col;q.col=q.kc});
      toks.splice.apply(toks,[k0,j0-k0,Object.assign({},t0,{t:'pnum',v:'0',kc:be,col:be,bcd:BM})].concat(BR));
      if(bn){for(var j1=k0+1;j1<toks.length;j1++)if(toks[j1].file===t0.file)toks[j1]=Object.assign({},toks[j1],{line:toks[j1].line-1});if(toks.eofLine)toks.eofLine--} /* the line
        break it read is not counted: ccom's numbers after it are one less (b3-K.out, b7, b8) */
    }}
  else toks.forEach(illCh);
  function illCh(t){ /* accom: a \ or @ is "illegal character" (warning 51) when its reader comes to it, and then a name of that character;
                        a ` stops it: "Internal: yylex error" (the real one under qemu-irix: g2-irix/realout/z7-A.out, z8-A.out, h37-A.out, h38-A.out) */
    if(t.t==='op'&&(t.v==='\\'||t.v==='@')){t.t='id';t.ill=true}else if(t.t==='op'&&t.v==='`')t.yyl=true}
  function lexd(t){ /* accom has read up to t: the warnings for what it met on the way */
    if(t.bcd){var bm=t.bcd;t.bcd=null;bm.forEach(function(m){diag.at(t,m)})} /* ccom: a BCD constant's errors (above) */
    if(t.ill){t.ill=false;diag.at(t,51,[t.v.charCodeAt(0).toString(8).padStart(3,'0')],true)}
    if(t.yyl){diag.fatal(t,'accom: Internal: yylex error, character '+t.v.charCodeAt(0).toString(8).padStart(3,'0')+' (octal)');throw new Stop()}
  }
  var p=0,EOF={t:'eof',v:'',file:unitName,line:toks.length?toks[toks.length-1].line:1,col:0,src:null};
  if(toks.length){var lt=toks[toks.length-1];EOF.src=lt.src;EOF.col=lt.src?lt.src.length:0;if(lt.kt!=null){EOF.kt=lt.kt;EOF.kc=lt.kt.length}}
  if(toks.eofLine)EOF.line=toks.eofLine;EOF.eofl=true; /* ccom and accom: the line after the file's last (g1-irixcc/realout/s3.out; g2-irix/realout/s3-A.out) */
  function pk(o){var t=toks[p+(o||0)]||EOF;if(!o&&(t.ill||t.yyl||t.bcd))lexd(t);return t}
  function nx(){var t=toks[p++]||EOF;if(t.ill||t.yyl||t.bcd)lexd(t);return t}
  function isOp(v,o){var t=pk(o);return t.t==='op'&&t.v===v}
  function acc(v){if(isOp(v)){p++;return true}return false}
  /* cc -cckr: /usr/lib/ccom is yacc's (pcc's cgram.y): after a syntax error it gives no new one until three tokens have been taken (yacc's
     yyerrflag), and goes on from where its grammar has "error" (stmt, declaration, compileUnit's loop: ccom's own tables, the real one under
     qemu-irix); okAt: the first token whose error is said again. The default cc's /usr/lib/accom is yacc's too, with "error" in fewer
     places (its own tables, read from the binary: before a statement, "error ;" only; at file level the rest of the file; in a parameter list
     the rest of the file too; the real one under qemu-irix, g2-irix/realout/*-A.out) */
  var okAt=0,lost=0; /* lost: accom gave up a block it had begun (its declarations); at the function's end it says goodbye */
  var rdTk=null,usz=0,sOpen=[],idl=0; /* usz: -cckr, "unknown size"s owed (enumSpec); sOpen: the structs/unions whose member lists are being read;
    idl: accom, identifier lists (K&R) since the last function definition (funcDef) */
  var uStk=[],uErr=[],kSo=0; /* -cckr: what enums left open put on ccom's argument stack (enumSpec, uCount), where their errors were, and ccom's
    strucoff at file level (an enum left open leaves its counter there) */
  var strErr=false,MTS='Missing trailing ; in struct/union element list'; /* -cckr: a struct left open by a syntax error in its members */
  var INCX='Incomplete external data declaration (missing storage class) or function definition missing () before {function body}';
  function la(){var t=pk();return t.t==='str'?Object.assign({},t,{pt:true}):t} /* accom: where it stands at the lookahead (a string at its quote) */
  function said(t){var i=t===pk()?p:toks.indexOf(t);if(i<0)i=p-1;if(i>=okAt)diag.at(t.t==='str'?Object.assign({},t,{pt:true}):t,'syntax error')} /* a string at its quote, its text not yet read (g2-irix/realout/h22-A.out, h22-K.out) */
  function syn(t){t=t||pk();said(t);var i=t===pk()?p:toks.indexOf(t);p=i<0?p-1:i;throw new SynErr()} /* the token in error is yacc's lookahead, not yet taken */
  function dropAll(){while(pk().t!=='eof')drop();throw new Stop()} /* accom: the rest of the file passed over (its reader still meets what is in it) */
  function drop(){ /* a token passed over in recovery; ccom reads a string's text only when it uses it (pcc's scan.c and getstr), so a string
                      passed over leaves its text, from after its quote, to be read as tokens (f19-irix/realout/k1.out, g1-irixcc/realout/q4.out) */
    var t=toks[p];if(t.t!=='str'||t.kt==null){p++;return}
    var j=p+1;while(j<toks.length&&toks[j].file===t.file&&toks[j].line===t.line&&toks[j].kt===t.kt)j++;
    var R=lexLine(t.kt.slice(t.kc+1),t.file,t.line,diag.kr?diag:{kr:true},t.src);
    R.forEach(function(q){q.kt=t.kt;q.kc=t.kc+1+q.col;q.col=q.kc;if(q.t==='str'){q.pt=true;q.rl=true}if(!diag.kr)illCh(q);else if(q.t==='op'&&q.v==='\\')q.t='id'});
    toks.splice.apply(toks,[p,j-p].concat(R));
  }
  function exp(v){if(!acc(v))syn()}
  var KW=Object.assign(Object.create(null),{'auto':1,'break':1,'case':1,'char':1,'const':1,'continue':1,'default':1,'do':1,'double':1,'else':1,'enum':1,'extern':1,'float':1,'for':1,'goto':1,'if':1,'int':1,'long':1,'register':1,'return':1,'short':1,'signed':1,'sizeof':1,'static':1,'struct':1,'switch':1,'typedef':1,'union':1,'unsigned':1,'void':1,'volatile':1,'while':1});
  var scopes=[Object.create(null)],tags=[Object.create(null)],U={globals:[],funcs:Object.create(null),strs:[],refs:Object.create(null),defined:Object.create(null),order:[],inl:Object.create(null)},fnNow=null; /* maps by name: a name like constructor or __proto__ is only that name */
  function look(n){for(var i=scopes.length-1;i>=0;i--)if(Object.prototype.hasOwnProperty.call(scopes[i],n))return scopes[i][n];return null}
  function lookTag(n){for(var i=tags.length-1;i>=0;i--)if(Object.prototype.hasOwnProperty.call(tags[i],n))return tags[i][n];return null}
  function isTypeName(t){t=t||pk();if(t.t!=='id')return false;if(KW[t.v])return /^(char|short|int|long|float|double|signed|unsigned|void|struct|union|enum|const|volatile)$/.test(t.v);var s=look(t.v);return !!s&&s.kind==='typedef'}
  function isDeclStart(t){t=t||pk();return isTypeName(t)||t.t==='id'&&/^(typedef|extern|static|auto|register)$/.test(t.v)}

  /* declaration specifiers */
  function specs(){
    var st=null,base=null,n={},tk=pk(),any=false;
    for(;;){
      var t=pk();
      if(t.t!=='id')break;
      if(/^(typedef|extern|static|auto|register)$/.test(t.v)){st=t.v;p++;any=true;continue}
      if(/^(const|volatile)$/.test(t.v)){p++;any=true;continue}
      if(/^(char|short|int|long|float|double|signed|unsigned|void)$/.test(t.v)){if(base&&diag.kr)break; /* ccom: no type word after a struct's: an
        error where its declarator goes (its tables; g2-irix/realout/u13-K.out) */n[t.v]=(n[t.v]||0)+1;p++;any=true;continue}
      if(t.v==='struct'||t.v==='union'){p++;base=structSpec(t.v==='union');any=true;continue}
      if(t.v==='enum'){p++;base=enumSpec();any=true;continue}
      if(!base&&!Object.keys(n).length&&!KW[t.v]){var s=look(t.v);if(s&&s.kind==='typedef'){p++;base=s.type;any=true;continue}}
      break;
    }
    if(!any)return null;
    if(n.long>1){diag.at(pk(),'Duplicated type words illegal(ANSI 3.5.2)  long');n.long=1} /* accom of C 3.10.1 has no long long: one long is kept, and the error
                                                                                          falls on what follows the type words (the real accom, with any of its options) */
    if(!base){
      if(n.void)base=T.void;
      else if(n.float)base=T.float;
      else if(n.double)base=T.double;
      else if(n.char)base=n.unsigned?T.uchar:n.signed?T.schar:T.char;
      else if(n.short)base=n.unsigned?T.ushort:T.short;
      else if(n.long)base=n.unsigned?T.ulong:T.long;
      else base=n.unsigned?T.uint:T.int;
    }
    return {st:st,type:base,tk:tk,implicit:!Object.keys(n).length&&!base};
  }
  function structSpec(uni){
    var tag=pk().t==='id'&&!KW[pk().v]?nx().v:null,S;
    if(isOp('{')){
      S=tag&&Object.prototype.hasOwnProperty.call(tags[tags.length-1],tag)?tags[tags.length-1][tag]:null;
      if(!S||S.done){S={k:'s',tag:tag,uni:uni,fields:[],sz:0,al:1,done:false};if(tag)tags[tags.length-1][tag]=S}
      p++;sOpen.push({tag:tag,so:sOpen.length?sOpen[sOpen.length-1].b():kSo,b:function(){return bit||0}});try{ /* so: the strucoff ccom's
        bstruct() pushes: the enclosing struct's offset in bits so far, at file level what is left there (enumSpec) */
      var bit=0; /* where the next member goes, in bits from the start */
      mem:while(!isOp('}')){
        var sp=specs();if(!sp){if(diag.kr)strErr=true;syn()} /* -cckr: ccom's member list has no "error": it leaves the struct open (below) */
        if(diag.kr&&isOp('}')){diag.ccw(pk(),MTS);break} /* -cckr: a type with no member, and no ; before the } (g2-irix/realout/u3-K.out) */
        var cm=false;
        do{
          var d;
          if(isOp(':'))d={name:null,type:sp.type,tk:pk()};
          else try{d=declarator(sp.type,false)}catch(e){ /* -cckr: ccom's "error" as a member's declarator: after a , the list goes on; after
            the type, its empty "optsemi" (the warning) and tokens passed over up to the } (its own tables, g1-irixcc/yacc/att.py; g2-irix/
            realout/u10-K.out) */
            if(!(e instanceof SynErr)||!diag.kr)throw e;
            okAt=p+3;if(cm)continue;
            diag.ccw(pk(),MTS);while(!isOp('}')){if(pk().t==='eof')throw new Stop();drop()}okAt=p+3;break mem;
          }
          var t=d.type,al=align(t),off;
          if(acc(':')){ /* a bit-field: as the MIPS lays them out, from the high-order end of a unit of its type, never across a unit's end */
            var wt=pk(),w=constInt(condExpr(),wt),us=t.sz*8;
            if(t.k!=='i'||t.sz>4){diag.at(wt,57);throw new Stop()}
            if(w<0||w===0&&d.name){diag.at(wt,w<0?56:120);throw new Stop()}
            if(w>us){diag.at(wt,39);throw new Stop()}
            if(uni){if(d.name){S.fields.push({name:d.name,type:t,off:0,bits:{w:w,sh:us-w}});S.sz=Math.max(S.sz,t.sz);S.al=Math.max(S.al,al)}continue}
            if(!w||Math.floor(bit/us)!==Math.floor((bit+w-1)/us))bit=Math.ceil(bit/us)*us;
            if(!w)continue;
            var at0=Math.floor(bit/us)*us;
            if(d.name){S.fields.push({name:d.name,type:t,off:at0/8,bits:{w:w,sh:us-(bit-at0)-w}});S.al=Math.max(S.al,al)}
            bit+=w;continue;
          }
          if(d.name){
            if(t.k==='fn'){diag.at(d.tk,'function illegal in structure or union(ANSI 3.5.2.1)')}
            if(uni){S.fields.push({name:d.name,type:t,off:0});S.sz=Math.max(S.sz,t.sz)}
            else{off=Math.ceil(Math.ceil(bit/8)/al)*al;S.fields.push({name:d.name,type:t,off:off});bit=(off+t.sz)*8}
            S.al=Math.max(S.al,al);
          }
        }while(acc(',')&&(cm=true));
        if(diag.kr&&!isOp(';')){diag.ccw(pk(),MTS);if(isOp('}'))break;strErr=true} /* -cckr: ccom takes a member list's last ; as optional, with a
          warning; anything else there leaves the struct open: its next declarator says goodbye (g2-irix/realout/u1-K.out, u2, u13, u14) */
        exp(';');
      }
      }finally{sOpen.pop()}
      p++;
      S.sz=Math.ceil((uni?S.sz:Math.ceil(bit/8))/S.al)*S.al;S.done=true;
      return S;
    }
    if(!tag)syn();
    S=lookTag(tag);
    if(!S){S={k:'s',tag:tag,uni:uni,fields:[],sz:0,al:1,done:false};tags[tags.length-1][tag]=S}
    return S;
  }
  function enumSpec(){
    var tag=pk().t==='id'&&!KW[pk().v]?nx().v:null;
    if(acc('{')){
      var v=0,nm=0,mo=[];
      try{
      while(!isOp('}')){
        var t=nx();if(t.t!=='id')syn(t);
        if(acc('='))v=constInt(condExpr(),t);
        scopes[scopes.length-1][t.v]={kind:'enumc',v:v,type:T.int};v++;nm++;mo.push(t.v);
        if(!acc(','))break;
        if(isOp('}')&&!diag.kr)diag.at(pk(),314,null,true); /* accom (g2-irix/realout/u11-A.out) */
      }
      exp('}');
      }catch(e){ /* -cckr: a syntax error in the list at file level leaves ccom's enum open (enum_head and its members taken, the enum never
        closed: the yacc trace of u15, g3-irixcc/yacc). Traced in the real ccom under qemu-irix with gdb (g5-irix/trace.sh, g2.gdb): ccom's
        bstruct() pushes instruct, curclass, strucoff and the tag's symbol (-1 with no tag) on the argument stack, and moedef() each member;
        a struct/union being read around it is left there the same way. The next function's { (dclargs: oalloc() of each entry >= 0; then
        bfcode(): two tsize() of every entry, -1 too) says "unknown size" once plus twice for each open enum or struct tag and each member
        taken (their size is still 0), twice for each -1, nothing for the three numbers (empty symbol slots) or complete struct members.
        Each open enum adds its own; a declaration of a function with no prototype at file level empties the stack first (declaration()).
        g3-irixcc/realout/v1-v13-K.out, g5-irix/realout/c1-c27, s1-s4, d6-d12-K.out. The pushed strucoff is a symbol slot to oalloc() too:
        the enclosing struct's offset in bits (char a[337] before the enum: 2696), at file level the counter an earlier enum left open stopped
        at; when a symbol is there it counts as its kind does (uCount; g6-irix/realout/n*, k*, m*, w*-K.out) */
        if(e instanceof SynErr&&diag.kr&&scopes.length===1){
          sOpen.forEach(function(o){uStk.push({v:o.so},{k:o.tag?'u':'m'})});
          uStk.push({v:sOpen.length?sOpen[sOpen.length-1].b():kSo},{k:tag?'u':'m'});mo.forEach(function(n){uStk.push({k:'u'});scopes[0][n].open=true});
          uErr.push({at:p,lv:sOpen.length+1});kSo=v;usz=uStk.length;
        }
        throw e;
      }
      if(tag)tags[tags.length-1][tag]={k:'i',sz:4,u:false,n:'int',en:true};
    }
    return T.int;
  }
  /* a declarator: the name it declares (or none) and its type, built on base */
  function declarator(base,abstract){
    var res={name:null,tk:null,params:null};
    var t=(function inner(){
      var stars=0;
      while(acc('*')){stars++;while(pk().t==='id'&&/^(const|volatile)$/.test(pk().v))p++}
      var nested=null,suf=[];
      if(isOp('(')&&(isOp('*',1)||isOp('(',1)||(pk(1).t==='id'&&!isTypeName(pk(1))&&!abstract)||(abstract&&isOp('[',1)))){p++;nested=inner();exp(')')}
      else if(pk().t==='id'&&!KW[pk().v]){if(abstract===true&&isTypeName())syn();var nt=nx();res.name=nt.v;res.tk=nt}
      else if(!abstract)syn();
      for(;;){
        if(acc('[')){var n=null;if(!isOp(']')){var e=condExpr();n=constInt(e,pk());if(n<=0)diag.at(pk(),n<0?'zero or negative subscript':'Illegal zero sized array definition (ANSI C 3.5.4.2)')}exp(']');suf.push({a:n});continue}
        if(isOp('(')){p++;suf.push(params());continue}
        break;
      }
      return function(b){
        for(var i=0;i<stars;i++)b=ptr(b);
        for(var j=suf.length-1;j>=0;j--){
          var s=suf[j];
          if(s.a!==undefined){if(b.k==='fn')diag.at(res.tk||pk(),'array of functions is illegal (ANSI 3.1.2.5)');b=arr(b,s.a)}
          else{if(b.k==='a'||b.k==='fn')diag.at(res.tk||pk(),'function returns illegal type (ANSI 3.3.2.2, 3.5.4.3)');b=fnT(b,s.types,s.va,s.proto);b.names=s.names;b.knr=s.knr;if(!res.params)res.params=s}
        }
        return nested?nested(b):b;
      };
    })();
    res.type=t(base);
    return res;
  }
  function params(){ /* after the (: a prototype, an identifier list, or nothing */
    var r={types:[],names:[],tks:[],va:false,proto:false,knr:false};
    try{return params1(r)}catch(e){if(!(e instanceof SynErr))throw e;if(!diag.kr)dropAll()} /* accom: its "( error )" is followed by
       another error it cannot leave: the rest of the file goes (its tables; g2-irix/realout/n2-A.out, n3-A.out, r16-A.out, h33-A.out) */
    /* -cckr: ccom's "error" in the list: tokens passed over up to a , (a name may follow) or the ) that ends it (ccom's own tables, g1-irixcc/
       yacc/tr.py; the real one under qemu-irix: g1-irixcc/realout/n2.out, n3.out, r16.out) */
    r.knr=true;r.proto=false;var bad=true;
    for(;;){
      if(bad){while(!isOp(',')&&!isOp(')')){if(pk().t==='eof')throw new Stop();drop()}okAt=p+3}
      if(acc(')'))return r;
      if(!acc(',')){said(pk());bad=true;continue}
      var t=pk();bad=!(t.t==='id'&&!KW[t.v]&&!isTypeName(t));
      if(bad)said(t);else{p++;r.names.push(t.v);r.tks.push(t);r.types.push(T.int)}
    }
  }
  function params1(r){
    if(acc(')'))return r;
    if(pk().t==='id'&&!isTypeName()&&!KW[pk().v]){ /* K&R: names only */
      r.knr=true;
      do{var t=nx();if(t.t!=='id')syn(t);r.names.push(t.v);r.tks.push(t);r.types.push(T.int)}while(acc(','));
      if(scopes.length>1&&isOp(')'))diag.at(pk(),'function declaration in bad context'); /* both: an identifier list inside a function
        (pcc's blevel!=0), said at its ) (the real ones under qemu-irix, g5-irix/realout/d4-K.out, d4-A.out, a10-A.out) */
      idl++;
      exp(')');return r;
    }
    r.proto=true;
    do{
      if(acc('...')){r.va=true;break}
      var sp=specs();if(!sp)syn();
      var d=declarator(sp.type,'maybe'),ty=d.type;
      if(ty.k==='v'&&!d.name&&r.types.length===0&&isOp(')'))break;
      if(ty.k==='v')diag.at(d.tk||pk(),143);
      if(ty.k==='a')ty=ptr(ty.of);else if(ty.k==='fn')ty=ptr(ty);
      r.types.push(ty);r.names.push(d.name);r.tks.push(d.tk||sp.tk);
    }while(acc(','));
    exp(')');
    return r;
  }
  function typeName(){var sp=specs();if(!sp)syn();return declarator(sp.type,true).type}

  /* ---------- expressions ---------- */
  function N(o,ty,tk,x){x=x||{};x.o=o;x.ty=ty;x.tk=tk;return x}
  /* accom checks an expression when its whole tree is built: at the end of an expression statement, a condition, a return, an
     initializer or a call's arguments. So a name that is not declared and a pointer mixed with a number are told there, the caret
     under the token that ends it (the 4.0.5F compiler under qemu-irix: "x = 1;" under the ;, "printf("%d\n", zz);" under the ),
     "char *q = i, *r = 7;" under the , and the ;) */
  var LATE=[],gInit=false,gUnd=false; /* gInit: in a file-scope initializer; gUnd: a name no declaration names seen in it */
  function late(n,args){if(LATE.length)LATE[LATE.length-1].push([n,args]);else say1(pk(),[n,args])}
  function say1(t,m){if(typeof m[0]==='string')diag.ccw(t,m[0]);else diag.at(t,m[0],m[1])}
  function full(f){LATE.push([]);var r,fr;try{r=f()}finally{fr=LATE.pop()}var t=pk();fr.forEach(function(m){say1(t,m)});return r}
  function tname(t,kr){ /* a type as accom's messages name it; ccom's (kr) say "unsigned char" for char and "int" for long */
    return t.k==='p'?'pointer to '+tname(t.to,kr):t.k==='fn'?'function returning '+tname(t.ret,kr):t.k==='a'?'array of '+tname(t.of,kr):t.k==='s'?(t.uni?'union':'struct'):kr&&t===T.char?'unsigned char':kr&&t===T.long?'int':t.n;
  }
  function mixed(op,a,b){ /* an error, and the two types; cc -cckr's ccom: two warnings, and it builds (the real one under qemu-irix) */
    if(diag.kr){late('illegal combination of pointer and integer, op '+op);late(' types :  '+tname(a,true)+'  versus  '+tname(b,true));return}
    late(53,[op]);late(289,['  '+tname(a)+'  versus   '+tname(b)]);
  }
  function num(v,ty,tk){return N('num',ty||T.int,tk,{v:v})}
  function pnum(t){
    var s=t.v,m;
    if(/^(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)?[fFlL]?$/.test(s)&&/[.eE]/.test(s.replace(/^0[xX].*/,''))){
      var f=/[fF]$/.test(s),v=parseFloat(s.replace(/[fFlL]$/,''));
      return num(f?Math.fround(v):v,f?T.float:T.double,t);
    }
    if((m=/^(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9]\d*)([uU]?[lL]|[lL][uU]|[uU])?([lL][uU]?|[uU])$/.exec(s))&&/[lL].*[lL]|[uU].*[uU]/.test((m[2]||'')+m[3])){
      /* 10LL, 10ull: accom of C 3.10.1 reads the number with one suffix (10L, 0x...UL) and the rest as a name after it: a syntax error there, after
         "Value does not fit in 32 bits" under the last digit for a number too big (the real accom) */
      var B=/^0[xX]/.test(m[1])?BigInt(m[1]):/^0./.test(m[1])?BigInt('0o'+m[1].slice(1)):BigInt(m[1]);
      if(B>4294967295n)diag.at(Object.assign({},t,{col:t.col+m[1].length-1,dc:m[1].length-1,pt:true}),296,[],true);
      syn(Object.assign({},t,{col:t.col+m[1].length+(m[2]||'').length,dc:m[1].length+(m[2]||'').length,pt:true}));
    }
    if((m=/^(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9]\d*)([uU]?[lL]?|[lL][uU])$/.exec(s))){
      var d=m[1],v2=/^0[xX]/.test(d)?parseInt(d,16):/^0/.test(d)?parseInt(d,8)||0:parseInt(d,10),u=/[uU]/.test(m[2]),dec=/^[1-9]/.test(d);
      var ty=u?(/[lL]/.test(m[2])?T.ulong:T.uint):v2>2147483647?(dec?T.ulong:T.uint):(/[lL]/.test(m[2])?T.long:T.int);
      if(v2>4294967295){diag.at(Object.assign({},t,{col:t.col+d.length-1,dc:d.length-1,pt:true}),296,[],true);v2=v2%4294967296}
      return num(ty.u?v2>>>0:v2|0,ty,t);
    }
    if(/^0[0-7]*[89]/.test(s)){diag.at(t,'bad octal digit '+/[89]/.exec(s)[0]);return num(0,T.int,t)}
    syn(t);
  }
  function esc(t){ /* accom: an escape it does not know, said as it reads the string (g2-irix/realout/x5-A.out) */
    if(diag.kr)return;
    for(var i=0;i<t.v.length;i++)if(t.v.charAt(i)==='\\'){var c=t.v.charAt(++i);if(c&&!/[ntrbfva\\'"?0-7x]/.test(c))diag.at(Object.assign({},t,{pt:true,dc:i+1}),156,[c,c],true)}
  }
  function primary(){
    var t=nx();
    if(t.t==='pnum')return pnum(t);
    if(t.t==='chr'){var b=decode(t.v);if(!b.length)diag.at(t,36);else if(b.length>1)diag.at(t,235,null,true);return num(charVal(t.v)|0,T.int,t)}
    if(t.t==='str'){
      if(t.nl&&(t.rl||diag.kr))diag.at(t.rl?Object.assign({},t,{dc:t.v.length+1}):t,'newline in string or char constant'+(diag.kr?'':'(ANSI 3.1.4)')); /* a string read from a passed-over one's text, said as ccom and accom read it (g1-irixcc/realout/q4.out, q4-A.out) */
      esc(t);var bytes=decode(t.v);
      while(pk().t==='str'){var t2=nx();esc(t2);bytes=bytes.concat(decode(t2.v))}
      bytes.push(0);
      var id=U.strs.length;U.strs.push(bytes);U.order.push({s:id});
      return N('str',arr(T.char,bytes.length),t,{id:id,lv:true});
    }
    if(t.t==='op'&&t.v==='('){
      var e=expr();exp(')');return e;
    }
    if(t.t==='id'&&!KW[t.v]){
      var s=look(t.v);
      if(!s){
        if(isOp('(')){ /* a function no declaration names: int f() */
          s={kind:'fn',type:fnT(T.int,[],false,false),name:t.v,ext:true,implicit:true};scopes[0][t.v]=s;
          U.refs[t.v]=U.refs[t.v]||t;return N('var',s.type,t,{sym:s});
        }
        if(gInit){gUnd=true;if(diag.kr)diag.ccw(pk(),'undeclared initializer name '+t.v);else diag.at(t,111,[t.v],true)} /* in a file-scope initializer: a warning, the name an int (f19-irix/realout/g1-g10.out, c1.out) */
        else if(diag.kr)say1(pk(),[4,[t.v]]);else late(4,[t.v]);s={kind:'var',type:T.int,name:t.v,glob:true,dummy:true};scopes[scopes.length-1][t.v]=s;
      }
      if(s.dummy&&gInit)gUnd=true;
      if(s.kind==='enumc')return num(s.v,T.int,t);
      if(s.kind==='typedef')syn(t);
      if(s.kind==='fn'||s.glob&&s.ext)U.refs[s.name]=U.refs[s.name]||t;
      return N('var',s.type,t,{sym:s,lv:s.kind!=='fn'});
    }
    syn(t);
  }
  function rv(e){ /* an expression used for its value: arrays and functions become pointers */
    if(e.ty.k==='a')return N('addr',ptr(e.ty.of),e.tk,{a:e});
    if(e.ty.k==='fn')return N('addr',ptr(e.ty),e.tk,{a:e});
    return e;
  }
  function cast(e,ty){
    e=rv(e);
    if(e.ty===ty||e.ty.k==='i'&&ty.k==='i'&&e.ty.sz===ty.sz&&e.ty.u===ty.u||e.ty.k==='f'&&ty.k==='f'&&e.ty.sz===ty.sz)return e;
    if(e.o==='num'&&(ty.k==='i'||ty.k==='f'))return num(cvt(e.v,ty),ty,e.tk);
    return N('cast',ty,e.tk,{a:e});
  }
  function postfix(){
    var e=primary();
    for(;;){
      var t=pk();
      if(acc('[')){
        var i=expr();exp(']');
        var a=rv(e),b=rv(i);
        if(!isPtr(a.ty)&&isPtr(b.ty)){var x=a;a=b;b=x}
        if(!isPtr(a.ty)||!isInt(b.ty)){diag.at(t,60);throw new Stop()}
        e=deref(N('bin',a.ty,t,{op:'+',a:a,b:scale(b,a.ty.to,t)}),t);continue;
      }
      if(acc('(')){
        var args=[];
        if(!isOp(')'))full(function(){do{args.push(assign())}while(acc(','))});
        exp(')');
        e=call(e,args,t);continue;
      }
      if(acc('.')||acc('->')){
        var arrow=t.v==='->',nt=nx();if(nt.t!=='id')syn(nt);
        var base=arrow?deref(rv(e),t,true):e;
        if(base.ty.k!=='s'){diag.at(t,103);throw new Stop()}
        if(!base.ty.done){diag.at(t,112);throw new Stop()}
        var f=base.ty.fields.filter(function(x){return x.name===nt.v})[0];
        if(!f){diag.at(nt,63,[nt.v]);throw new Stop()}
        e=N('mem',f.type,nt,{a:base,off:f.off,lv:base.lv!==false,bits:f.bits});continue;
      }
      if(acc('++')||acc('--')){e=incdec(e,t.v,true,t);continue}
      return e;
    }
  }
  function deref(a,t,quiet){
    a=rv(a);
    if(!isPtr(a.ty)){diag.at(t,quiet?103:60);throw new Stop()}
    if(a.ty.to.k==='v'){diag.at(t,118);throw new Stop()}
    return N('deref',a.ty.to,t,{a:a,lv:true});
  }
  function scale(i,to,t){
    if(to.k==='v'||to.k==='fn'||to.k==='s'&&!to.done){diag.at(t,114);throw new Stop()}
    i=cast(i,T.int);
    return to.sz===1?i:i.o==='num'?num(i.v*to.sz|0,T.int,t):N('bin',T.int,t,{op:'*',a:i,b:num(to.sz,T.int,t)});
  }
  function lvalue(e,t,n){if(!e.lv||e.ty.k==='a'||e.ty.k==='fn'){diag.at(t,n||229);throw new Stop()}}
  function incdec(e,op,post,t){
    lvalue(e,t);
    if(!isScalar(e.ty)){diag.at(t,89,[op]);throw new Stop()}
    var step=isPtr(e.ty)?e.ty.to.sz:1;
    return N('incdec',e.ty,t,{a:e,d:op==='++'?step:-step,post:post});
  }
  function call(f,args,t){
    var fn=f.ty.k==='p'&&f.ty.to.k==='fn'?f.ty.to:f.ty;
    if(fn.k!=='fn'){diag.at(t,58);throw new Stop()}
    var A=[];
    if(fn.proto&&!fn.va&&args.length!==fn.params.length||fn.proto&&fn.va&&args.length<fn.params.length){diag.at(t,249,[args.length,fn.params.length]);throw new Stop()}
    args.forEach(function(a,i){
      a=rv(a);
      if(a.ty.k==='v'){diag.at(a.tk||t,118);throw new Stop()}
      if(fn.proto&&i<fn.params.length)A.push(conv(a,fn.params[i],'arg',a.tk||t));
      else A.push(a.ty.k==='f'?cast(a,T.double):a.ty.k==='i'?cast(a,promote(a.ty)):a);
    });
    if(!diag.kr&&f.o==='var'&&/^(exit|abort)$/.test(f.sym.name))exits++; /* accom: these do not return (g3-irixcc/realout/n18, m8, m9, q15-A.out) */
    var cn=N('call',fn.ret,t,{f:f.ty.k==='fn'?f:rv(f),args:A,fn:fn});U.order.push({c:cn});return cn;
  }
  function conv(e,ty,why,t){ /* assignment conversion, with accom's warnings */
    e=rv(e);
    if(e.ty.k==='v'&&(why==='='||why==='init')){diag.at(pk(),'Right operand of = is void.');throw new Stop()} /* both front ends (g3-irixcc/realout/vr2, vr3-A.out, -K.out) */
    var op=why==='return'?'RETURN':'=';
    if(ty.k==='s'){if(e.ty!==ty){diag.at(why==='arg'?t:pk(),diag.kr?'operands of '+op+' have incompatible types':89,[op]);throw new Stop()}return e} /* a struct returned from 0: RETURN; ccom in pcc's words (g2-irix/realout/h7-A.out, h7-K.out) */
    if(isArith(ty)&&isArith(e.ty))return cast(e,ty);
    if(isPtr(ty)&&isPtr(e.ty)){if(!same(ty,e.ty)&&!(ty.to.k==='v'||e.ty.to.k==='v'))diag.at(t,66,null,true);return e.ty===ty?e:N('cast',ty,e.tk,{a:e})}
    if(why==='arg'&&(isPtr(ty)&&isInt(e.ty)||isInt(ty)&&isPtr(e.ty))){if(!(e.o==='num'&&e.v===0))diag.at(t,53,['='],true);return N('cast',ty,e.tk,{a:e})}
    if(isPtr(ty)&&isArith(e.ty)){if(!(e.o==='num'&&e.v===0))mixed(op,ty,e.ty);return N('cast',ty,e.tk,{a:e})} /* a double too ("pointer to int  versus   double") */
    if(isInt(ty)&&isPtr(e.ty)){mixed(op,ty,e.ty);return N('cast',ty,e.tk,{a:e})}
    if(ty.k==='v'||e.ty.k==='v'){diag.at(t,118);throw new Stop()}
    diag.at(why==='arg'?t:pk(),89,['=']);throw new Stop(); /* the caret where the expression ends, as above */
  }
  function unary(){
    var t=pk();
    if(t.t==='op'){
      if(acc('++')||acc('--'))return incdec(unary(),t.v,false,t);
      if(acc('&')){
        var e=unary();
        if(e.o==='var'&&e.sym.reg){diag.at(t,18,[e.sym.name]);throw new Stop()}
        if(e.o==='mem'&&e.bits){diag.at(t,72);throw new Stop()}
        if(!(e.lv||e.ty.k==='fn'||e.ty.k==='a')){diag.at(t,110);throw new Stop()}
        return N('addr',ptr(e.ty),t,{a:e});
      }
      if(acc('*'))return deref(unary(),t);
      if(acc('-')||acc('+')||acc('~')||acc('!')){
        var a=rv(unary());
        if(t.v==='!'){if(!isScalar(a.ty)){diag.at(t,89,['!']);throw new Stop()}return fold(N('not',T.int,t,{a:a}))}
        if(t.v==='~'?!isInt(a.ty):!isArith(a.ty)){diag.at(t,89,[t.v]);throw new Stop()}
        a=cast(a,promote(a.ty));
        return t.v==='+'?a:fold(N('neg',a.ty,t,{a:a,op:t.v}));
      }
    }
    if(t.t==='id'&&t.v==='__builtin_alignof'){ /* the front end's own, which <stdarg.h> and <varargs.h> use: the alignment of a type or an expression's type */
      p++;var at;
      if(isOp('(')&&isTypeName(pk(1))){p++;at=typeName();exp(')')}else at=unary().ty;
      return num(align(at),T.uint,t);
    }
    if(t.t==='id'&&t.v==='sizeof'){
      p++;var ty;
      if(isOp('(')&&isTypeName(pk(1))){p++;ty=typeName();exp(')')}
      else{var se=unary();ty=se.ty;if(se.o==='mem'&&se.bits){diag.at(t,232);throw new Stop()}}
      if(ty.k==='fn'){diag.at(t,'taking size of function (even indirectly or implicitly) is illegal(ANSI 3.3.3.4, and other sections)');throw new Stop()}
      if(ty.k==='s'&&!ty.done||ty.k==='a'&&ty.n==null){diag.at(t,114);throw new Stop()}
      return num(ty.sz,T.uint,t);
    }
    if(t.t==='op'&&t.v==='('&&isTypeName(pk(1))){
      p++;var ct=typeName();exp(')');
      var x=rv(unary());
      if(ct.k==='v')return N('cast',T.void,t,{a:x});
      if(ct.k==='s'||x.ty.k==='s'){diag.at(t,'Cast of struct/union is illegal (ANSI 3.3.4)');throw new Stop()}
      if(x.ty.k==='f'&&ct.k==='p'){diag.at(t,89,['cast']);throw new Stop()}
      return x.o==='num'&&ct.k!=='p'?num(cvt(x.v,ct),ct,t):N('cast',ct,t,{a:x});
    }
    return postfix();
  }
  var PREC={'*':10,'/':10,'%':10,'+':9,'-':9,'<<':8,'>>':8,'<':7,'>':7,'<=':7,'>=':7,'==':6,'!=':6,'&':5,'^':4,'|':3,'&&':2,'||':1};
  function binary(min){
    var a=unary();
    for(;;){
      var t=pk(),pr=t.t==='op'?PREC[t.v]:0;
      if(!pr||pr<min)return a;
      p++;
      var b=binary(pr+1);
      a=mkbin(t.v,a,b,t);
    }
  }
  function mkbin(op,a,b,t){
    if(op==='&&'||op==='||'){a=rv(a);b=rv(b);if(!isScalar(a.ty)||!isScalar(b.ty)){diag.at(t,89,[op]);throw new Stop()}return fold(N(op==='&&'?'and':'or',T.int,t,{a:a,b:b}))}
    if((op==='&'||op==='|'||op==='^')&&(isCmp(a)||isCmp(b)))diag.at(pk(),201,[op,isCmp(a)?a.op:b.op],true); /* a comparison beside a bit operator, in parentheses or not (the C 3.10 release notes: "z = (x==y)|k[y+1].j;" draws it, the caret under the ;) */
    a=rv(a);b=rv(b);
    if(b.ty.k==='v'&&a.ty.k!=='v'){diag.at(pk(),'Right operand of '+op+' is void.');throw new Stop()} /* both front ends' words, where the operand ends (g3-irixcc/realout/vr4-A.out, vr4-K.out) */
    if(a.ty.k==='v'||b.ty.k==='v'){diag.at(t,118);throw new Stop()}
    if(op==='+'||op==='-'){
      if(isPtr(a.ty)&&isInt(b.ty))return N('bin',a.ty,t,{op:op,a:a,b:scale(b,a.ty.to,t)});
      if(op==='+'&&isInt(a.ty)&&isPtr(b.ty))return N('bin',b.ty,t,{op:op,a:b,b:scale(a,b.ty.to,t)});
      if(op==='-'&&isPtr(a.ty)&&isPtr(b.ty)){if(!same(a.ty.to,b.ty.to))diag.at(t,67,null,true);return N('pdiff',T.int,t,{a:a,b:b,sz:Math.max(1,a.ty.to.sz)})}
    }
    if(/^(==|!=|<|>|<=|>=)$/.test(op)){
      if(isPtr(a.ty)||isPtr(b.ty)){
        if(isPtr(a.ty)&&isPtr(b.ty)){if(!same(a.ty,b.ty))diag.at(t,66,null,true)}
        else if(!((a.o==='num'&&a.v===0)||(b.o==='num'&&b.v===0)))mixed(op,a.ty,b.ty);
        return N('cmp',T.int,t,{op:op,a:cast(a,T.uint),b:cast(b,T.uint)});
      }
      if(!isArith(a.ty)||!isArith(b.ty)){diag.at(t,89,[op]);throw new Stop()}
      var ct=arith2(a.ty,b.ty);
      return fold(N('cmp',T.int,t,{op:op,a:cast(a,ct),b:cast(b,ct)}));
    }
    var ints=/^(%|<<|>>|&|\||\^)$/.test(op);
    if(ints?!isInt(a.ty)||!isInt(b.ty):!isArith(a.ty)||!isArith(b.ty)){diag.at(t,89,[op]);throw new Stop()}
    if(op==='<<'||op==='>>'){var lt=promote(a.ty);return fold(N('bin',lt,t,{op:op,a:cast(a,lt),b:cast(b,T.int)}))}
    var rt=arith2(a.ty,b.ty);
    var r=N('bin',rt,t,{op:op,a:cast(a,rt),b:cast(b,rt)});
    if((op==='/'||op==='%')&&r.b.o==='num'&&r.b.v===0&&rt.k==='i'){diag.at(t,31,null,true);return r}
    return fold(r);
  }
  function isCmp(e){return e.o==='cmp'}
  function fold(e){ /* constants worked out as the compiler does */
    try{
      if(e.o==='bin'&&e.a.o==='num'&&e.b.o==='num'){var v=arith(e.op,e.a.v,e.b.v,e.ty);if(v!==undefined)return num(v,e.ty,e.tk)}
      if(e.o==='cmp'&&e.a.o==='num'&&e.b.o==='num')return num(cmpv(e.op,e.a.v,e.b.v)?1:0,T.int,e.tk);
      if(e.o==='neg'&&e.a.o==='num')return num(e.op==='-'?cvt(-e.a.v,e.ty):cvt(~e.a.v,e.ty),e.ty,e.tk);
      if(e.o==='not'&&e.a.o==='num')return num(e.a.v?0:1,T.int,e.tk);
      if(e.o==='and'&&e.a.o==='num'&&e.b.o==='num')return num(e.a.v&&e.b.v?1:0,T.int,e.tk);
      if(e.o==='or'&&e.a.o==='num'&&e.b.o==='num')return num(e.a.v||e.b.v?1:0,T.int,e.tk);
    }catch(x){if(!(x instanceof Sig))throw x}
    return e;
  }
  function condExpr(){
    var c=binary(1),t=pk();
    if(!acc('?'))return c;
    c=rv(c);
    var a=rv(expr());exp(':');var b=rv(condExpr()),ty;
    if(isArith(a.ty)&&isArith(b.ty)){ty=arith2(a.ty,b.ty);a=cast(a,ty);b=cast(b,ty)}
    else if(isPtr(a.ty)&&isPtr(b.ty))ty=a.ty.to.k==='v'?b.ty:a.ty;
    else if(isPtr(a.ty)&&b.o==='num'&&b.v===0){ty=a.ty;b=N('cast',ty,b.tk,{a:b})}
    else if(isPtr(b.ty)&&a.o==='num'&&a.v===0){ty=b.ty;a=N('cast',ty,a.tk,{a:a})}
    else if(a.ty.k==='s'&&a.ty===b.ty||a.ty.k==='v'&&b.ty.k==='v')ty=a.ty;
    else if(isPtr(a.ty)&&isInt(b.ty)||isInt(a.ty)&&isPtr(b.ty)){mixed(':',a.ty,b.ty);ty=isPtr(a.ty)?a.ty:b.ty;a=cast(a,ty);b=cast(b,ty)}
    else{diag.at(t,'illegal types in :');throw new Stop()}
    if(c.o==='num')return c.v?a:b;
    return N('cond',ty,t,{c:c,a:a,b:b});
  }
  var AOPS=['=','+=','-=','*=','/=','%=','<<=','>>=','&=','^=','|='];
  function assign(){
    var a=condExpr(),t=pk();
    if(t.t==='op'&&AOPS.indexOf(t.v)>=0){
      p++;
      var b=assign();
      if(!a.lv||a.ty.k==='a'||a.ty.k==='fn'){diag.at(t,259);throw new Stop()}
      if(t.v==='=')return N('asg',a.ty,t,{a:a,b:conv(b,a.ty,'=',t)});
      var op=t.v.slice(0,-1),bb=rv(b);
      if((op==='+'||op==='-')&&isPtr(a.ty)){if(!isInt(bb.ty)){diag.at(t,89,[t.v]);throw new Stop()}return N('opasg',a.ty,t,{op:op,a:a,b:scale(bb,a.ty.to,t),ct:a.ty})}
      var ints=/^(%|<<|>>|&|\||\^)$/.test(op);
      if(ints?!isInt(a.ty)||!isInt(bb.ty):!isArith(a.ty)||!isArith(bb.ty)){diag.at(t,89,[t.v]);throw new Stop()}
      var ct=op==='<<'||op==='>>'?promote(a.ty):arith2(a.ty,bb.ty);
      return N('opasg',a.ty,t,{op:op,a:a,b:cast(bb,op==='<<'||op==='>>'?T.int:ct),ct:ct});
    }
    return a;
  }
  function expr(){
    var e=assign();
    while(isOp(',')){var t=nx();var b=assign();e=N('comma',b.ty,t,{a:e,b:rv(b)})}
    return e;
  }
  function constInt(e,t){e=rv(e);if(e.o!=='num'||e.ty.k!=='i'){diag.at(t||e.tk,23);return 1}return typeof e.v==='bigint'?Number(BigInt.asIntN(32,e.v)):e.v}

  /* ---------- statements ---------- */
  var loops=0,switches=[],labels=Object.create(null),gotos=[];
  /* accom's Warning 100 "statement not reached" and 75 "loop not entered at top" (ccom's the same, unnumbered), as pcc's reached flag: what
     follows a return, goto, break or continue, a loop that ends only by break, an if whose both arms do not go on, a switch with a default
     and no break, or (accom) an expression calling exit or abort; a label, case or default is reached again. A while or for loop tests at
     its foot (and steps there): a body that does not go on leaves that unreached, unless a continue goes there. Said at the token the
     statement ends with (the real accom and ccom under qemu-irix: g3-irixcc/realout/n*, m*, q*, r*-A.out, -K.out) */
  var reached=true,fls=[],exits=0;
  function nrw(t,n,m){if(diag.kr)diag.ccw(t,m);else diag.at(t,n,null,true)}
  function ecomp(t){if(!reached){nrw(t,100,'statement not reached');reached=true}}
  function lnt(t){if(!reached)nrw(t,75,'loop not entered at top');reached=true}
  function foot(f,tests,inf){if(f.cont)reached=true;if(tests)ecomp(toks[p-1]);reached=f.brk||!inf} /* a loop's end: its step and test */
  function stmt(){ /* each statement knows its line, for the assembler listing (cc -S) */
    var t=pk(),n=[scopes.length,tags.length,loops,switches.length,fls.length],r;
    try{r=stmt0()}
    catch(e){ /* -cckr: ccom's "statement: error SM | error RC": tokens passed over up to a ; or a } it takes (g1-irixcc/realout/e3-e5, q2-q4) */
      if(!(e instanceof SynErr))throw e;
      if(!diag.kr&&scopes.length>n[0])lost++; /* accom: a block given up in its declarations stays open to it: what it declared there is
                                                   still known (g2-irix/realout/z6-A.out, z10-A.out) */
      else{scopes.length=n[0];tags.length=n[1]}
      loops=n[2];switches.length=n[3];fls.length=n[4];
      while(!isOp(';')&&!(diag.kr&&isOp('}'))){if(pk().t==='eof')throw new Stop();drop()} /* accom: "error ;" alone, a } passed over too
                                                   (its tables; g2-irix/realout/s9-A.out, h36-A.out) */
      okAt=p+3;p++;r={o:'nop'};
    }
    if(r&&r.line==null){r.line=t.line}return r;
  }
  function stmt0(){
    var t=pk();
    if(t.t==='op'&&t.v==='{')return block(true);
    if(t.t==='op'&&t.v===';'){p++;return {o:'nop'}}
    if(t.t==='id'&&!KW[t.v]&&isOp(':',1)){p+=2;if(labels[t.v]){diag.at(t,'redeclaration of '+t.v)}labels[t.v]=1;reached=true;return {o:'label',name:t.v,s:stmt(),tk:t}}
    if(t.t==='id')switch(t.v){
      case 'if':{p++;exp('(');var c=cond();exp(')');ecomp(toks[p-1]);var a=stmt(),b=null;if(pk().t==='id'&&pk().v==='else'){p++;var r1=reached;reached=true;b=stmt();reached=reached||r1}else reached=true;return {o:'if',c:c,a:a,b:b}}
      case 'while':{p++;exp('(');var c2=cond();exp(')');lnt(toks[p-1]);var f1={loop:true};fls.push(f1);loops++;var s=stmt();loops--;fls.pop();var inf=c2.o==='num'&&c2.v!=0;foot(f1,!inf,inf);return {o:'while',c:c2,s:s}}
      case 'do':{p++;lnt(t);var f2={loop:true};fls.push(f2);loops++;var s2=stmt();loops--;fls.pop();var w=nx();if(w.v!=='while')syn(w);exp('(');var c3=cond();exp(')');exp(';');foot(f2,true,false);return {o:'do',c:c3,s:s2}}
      case 'for':{
        p++;exp('(');var i=isOp(';')?null:full(expr);exp(';');var c4=isOp(';')?null:cond();exp(';');if(i)ecomp(toks[p-1]);else lnt(toks[p-1]);var st=isOp(')')?null:full(expr);exp(')');
        var f3={loop:true};fls.push(f3);loops++;var s3=stmt();loops--;fls.pop();var inf3=!c4||c4.o==='num'&&c4.v!=0;foot(f3,st||!inf3,inf3);return {o:'for',i:i,c:c4,st:st,s:s3,next:pk().line};
      }
      case 'switch':{
        p++;exp('(');var e=rv(full(expr));exp(')');var rp=toks[p-1];
        if(!isInt(e.ty)){diag.at(t,'expression must have integral type');throw new Stop()}
        if(e.ty.sz===8){diag.at(t,324,null,true);e=cast(e,e.ty.u?T.uint:T.int)}
        e=cast(e,promote(e.ty));
        var sw={cases:[],def:false};switches.push(sw);loops+=0;ecomp(rp);reached=false;var f4={};fls.push(f4);
        var s4=stmt();switches.pop();fls.pop();if(f4.brk||!sw.def)reached=true;
        return {o:'switch',e:e,s:s4,sw:sw};
      }
      case 'case':{
        p++;var v=constInt(condExpr(),t);exp(':');
        var cur=switches[switches.length-1];
        if(!cur)diag.at(t,20);
        else{if(cur.cases.indexOf(v)>=0)diag.at(t,33,[v]);cur.cases.push(v)}
        reached=true;return {o:'case',v:v,s:stmt()};
      }
      case 'default':{
        p++;exp(':');var cd=switches[switches.length-1];
        if(!cd)diag.at(t,29);else{if(cd.def)diag.at(t,34);cd.def=true}
        reached=true;return {o:'default',s:stmt()};
      }
      case 'break':p++;exp(';');if(!loops&&!switches.length)diag.at(t,50);if(fls.length)fls[fls.length-1].brk=true;reached=false;return {o:'break'};
      case 'continue':{p++;exp(';');if(!loops)diag.at(t,55);ecomp(toks[p-1]);for(var fi=fls.length-1;fi>=0;fi--)if(fls[fi].loop){fls[fi].cont=true;break}reached=false;return {o:'continue'}}
      case 'return':{
        p++;var r=null;
        if(!isOp(';')){
          r=full(expr);
          if(fnNow.type.ret.k==='v'){diag.at(pk(),diag.kr?'left operand is void':328);r=null} /* ccom's words (g3-irixcc/realout/vr1-K.out, h33-K.out) */
          else r=conv(r,fnNow.type.ret,'return',t);
        }
        exp(';');ecomp(toks[p-1]);reached=false;return {o:'return',e:r};
      }
      case 'goto':{p++;var lt=nx();if(lt.t!=='id')syn(lt);exp(';');ecomp(toks[p-1]);reached=false;gotos.push(lt);return {o:'goto',name:lt.v}}
    }
    if(isDeclStart())syn(t);
    var x0=exits,x=full(expr);exp(';');ecomp(toks[p-1]);if(exits>x0)reached=false;return {o:'expr',e:x};
  }
  function cond(){var e=rv(full(expr));if(!isScalar(e.ty)){diag.at(e.tk,89,['?']);throw new Stop()}return e}
  function block(scope){
    p++;
    if(scope){scopes.push(Object.create(null));tags.push(Object.create(null))}
    var L=[];
    var nd=0;while(isDeclStart()){nd++;L=L.concat(declaration(false))}
    while(!isOp('}')){if(pk().t==='eof')syn();L.push(stmt())}
    var end=pk().line;p++;
    if(scope){scopes.pop();tags.pop()}
    return {o:'block',L:L,end:end,decl:nd>0};
  }

  /* ---------- declarations ---------- */
  function newLocal(name,ty,tk,st){
    var sc=scopes[scopes.length-1];
    if(Object.prototype.hasOwnProperty.call(sc,name)&&!(st==='extern'&&sc[name].ext)){if(!sc[name].param)diag.at(rdTk||tk,96,[name]);else if(!diag.kr)diag.at(rdTk||tk,308,[name],true)} /* a parameter
      named again in the function's block: accom's warning, ccom silent (g3-irixcc/realout/rd6-A.out, rd6-K.out) */
    if(st==='extern'||ty.k==='fn'){var g=globalSym(name,ty,tk,'extern',true);sc[name]=g;return g}
    if(st==='static'){var s={kind:'var',type:ty,name:name,glob:true,stat:true,id:U.globals.length,line:tk&&tk.line,fn:fnNow};U.globals.push(s);U.order.push({g:s});sc[name]=s;return s}
    var l={kind:'var',type:ty,name:name,local:true,reg:st==='register'};fnNow.locals.push(l);sc[name]=l;return l;
  }
  function globalSym(name,ty,tk,st,fromBlock){
    var old=scopes[0][name];
    if(old&&old.kind!=='typedef'&&old.kind!=='enumc'){
      if(old.implicit){old.type=ty;old.implicit=false;old.kind=ty.k==='fn'?'fn':'var';return old}
      if(old.kind==='fn'&&ty.k==='fn'){if(ty.proto&&!old.type.proto)old.type=ty;else if(ty.proto&&old.type.proto&&!same(old.type.ret,ty.ret))diag.at(rdTk||tk,96,[name]);return old}
      if(old.kind!=='fn'&&ty.k!=='fn'){if(old.type.k==='a'&&old.type.n==null&&ty.k==='a')old.type=ty;else if(!same(old.type,ty)||old.type.k==='a'&&ty.k==='a'&&old.type.n!=null&&ty.n!=null&&old.type.n!==ty.n)diag.at(rdTk||tk,96,[name]);if(st!=='extern'){old.ext=false}return old} /* int x[2]; int x[3]; (rd5-A.out, rd5-K.out) */
      diag.at(rdTk||tk,96,[name]);return old;
    }
    var s=ty.k==='fn'?{kind:'fn',type:ty,name:name,ext:true,stat:st==='static',file:tk&&tk.file}:{kind:'var',type:ty,name:name,glob:true,ext:st==='extern',stat:st==='static',id:U.globals.length,file:tk&&tk.file};
    if(s.kind==='var'){U.globals.push(s);U.order.push({g:s})}else U.order.push({pf:s});
    if(!fromBlock||!scopes[0][name])scopes[0][name]=s;
    return s;
  }
  function declaration(top){
    var sp=specs(),out=[];
    if(!sp){
      if(top&&pk().t==='id'&&isOp('(',1))sp={st:null,type:T.int,tk:pk(),implicit:true}; /* main() { ... } */
      else if(top&&diag.kr&&(pk().t==='id'&&!KW[pk().v]||isOp('*')||isOp('(')))sp={st:null,type:T.int,tk:pk()}; /* ccom: no type at all is int's (its
        empty oattributes): r = 2; x; (g1-irixcc/realout/k2.out, m1.out, f19-irix/realout/m7.out) */
      else if(top&&!diag.kr&&pk().t==='id'&&!KW[pk().v]){if(declarator(T.int,false).type.k!=='fn')diag.at(la(),INCX);syn()} /* accom: a
        name with no type at file level can only begin a function definition: z = 2; z; a b; (g2-irix/realout/s2-A.out, h14, h20, h21) */
      else syn();
    }
    if(acc(';'))return out;
    var first=true;
    for(;;){try{
      var p1=p,d=declarator(sp.type,false),ty=d.type,name=d.name,bare=p-p1===1&&!sp.implicit,inited=false;
      if(strErr){diag.fatal(pk(),'cannot recover from earlier errors: goodbye!');throw new Stop()} /* ccom: pcc's cerror after errors (g2-irix/realout/u1-K.out, u8, u9, u14, u18) */
      if(sp.st==='typedef'){scopes[scopes.length-1][name]={kind:'typedef',type:ty};fdcl(d);if(acc(','))continue;exp(';');return out}
      if(ty.k==='v'){diag.at(d.tk,117,[name]);throw new Stop()}
      if(top&&ty.k==='fn'&&(isOp('{')||ty.knr&&isDeclStart()||diag.kr&&first&&!isOp(';')&&!isOp(','))){funcDef(d,sp);return out} /* ccom: its yacc takes
        any other token there as the start of a definition (its tables: g3-irixcc/yacc trace of h15; g2-irix/realout/h15-K.out), = too: int f() = 1;
        is a syntax error in the parameter declarations, which then pass over the rest of the file (g5-irix/tr.py trace; g5-irix/realout/d13-K.out) */
      rdTk=pk(); /* redeclared: said when the declarator is taken, its lookahead read (pcc's defid; g3-irixcc/realout/rd1-rd5-K.out, h31-K.out, rd5-A.out) */
      try{var sym=top?globalSym(name,ty,d.tk,sp.st):newLocal(name,ty,d.tk,sp.st)}finally{rdTk=null}
      fdcl(d);
      if(diag.kr&&sym.local&&(sym.type.k==='a'||sym.type.k==='s')&&isOp('=')){ /* ccom: pcc's beginit for an automatic aggregate, an error; then
        each initializer assigned to the whole name, said where it ends: not an lvalue, and for an array of numbers the types; a struct's
        say nothing more (g3-irixcc/realout/ai1-ai6-K.out, g2-irix/realout/h28-K.out) */
        diag.at(pk(),'no automatic aggregate initialization');p++;
        (function els(){var br=acc('{');do{if(br&&isOp('{')){els();continue}var e=rv(full(assign));
          if(sym.type.k==='a'){diag.at(pk(),'illegal lhs of assignment operator');if(isArith(e.ty)&&!(e.o==='num'&&e.v===0))mixed('=',ptr(sym.type.of),e.ty)}}while(br&&acc(',')&&!isOp('}'));if(br)exp('}')})();
        if(acc(','))continue;exp(';');return out;
      }
      if(acc('=')){
        inited=true;
        if(ty.k==='fn'){diag.at(d.tk,61);throw new Stop()}
        if(sym.ext&&!top){diag.at(d.tk,'Block scope extern declaration may not have an initializer (ANSI 3.5.7)')}
        gInit=top;try{var ini=initializer(sym.type,d.tk)}finally{gInit=false}
        if(sym.type.k==='a'&&sym.type.n==null){sym.type=arr(sym.type.of,ini.count);}
        if(sym.glob){if(sym.init)diag.at(d.tk,'Redeclaration of external or static '+name+': duplicate initializers');sym.init=ini;sym.ext=false;U.defined[name]=true}
        else{out.push({o:'init',sym:sym,ini:ini,line:d.tk.line});ecomp(pk())} /* an automatic's initializer is code (g3-irixcc/realout/m7, r4) */
      }else if(sym.glob&&!sym.ext&&ty.k!=='fn'){U.defined[name]=true}
      if(sym.type.k==='a'&&sym.type.n==null&&sym.local){diag.at(d.tk,"size of array "+name+" is required unless 'extern' specified");throw new Stop()}
      if(sym.type.k==='s'&&!sym.type.done&&!sym.ext&&ty.k!=='p'){diag.at(d.tk,'Tentative definition with internal linkage must not be an incomplete type. (ANSI C 3.7.2)');throw new Stop()}
      if(acc(','))continue;
      if(top&&!diag.kr&&first&&!inited&&!isOp(';')){ /* accom: its first declarator at file level followed by anything else is taken as
        a function definition's head first (g2-irix/realout/e8-A.out, h13, h16, h17, h22, h23) */
        if(bare)diag.at(la(),'X '+name+' { } ,for any X, is illegal function definition. () missing. (ANSI 3.7.1)');
        if(ty.k!=='fn')diag.at(la(),INCX);
      }
      exp(';');return out;
    }catch(e){if(!(e instanceof SynErr)||!diag.kr||top&&fnNow)throw e;if(declErr())continue;return out}finally{first=false}}
  }
  function fdcl(d){ /* -cckr: ccom's init_declarator: fdeclarator, after defid(): a function with no prototype declared while the argument stack
    is not empty (its own identifier list, or what an enum left open by an error put there) is "Function declarator looks like function call",
    at the token after the declarator, and the stack is emptied (the real one under qemu-irix, g5-irix/realout/d1-d12-K.out, c1, c11, c18,
    c23, c27; ccom's code at 0x402130, traced with gdb: g5-irix/trace.sh) */
    if(d.type.k==='fn'&&!d.type.proto&&(diag.kr&&usz||d.params&&d.params.knr&&d.params.names.length)){diag.at(pk(),'Function declarator looks like function call');usz=0;uStk=[]} /* accom
      too for an identifier list (g5-irix/realout/d1-A.out, d2-A.out, a1-a10-A.out) */
  }
  function declErr(){ /* -cckr: ccom's "error" in place of a declarator after a declaration's type: with a ; there it takes error ; as a declarator
                         that still wants its =, otherwise it passes over tokens up to the , that goes on with the list or the ; that ends it (ccom's
                         own tables, g1-irixcc/yacc/tr.py; the real one under qemu-irix: g1-irixcc/realout/e1, f1-f10, p3-p16, r1-r16) */
    for(;;){
      if(pk().t==='eof')throw new Stop();
      if(isOp(';')){
        okAt=p+3;p++;
        if(isOp('=')){p++;try{full(assign)}catch(e){if(!(e instanceof SynErr))throw e;continue}if(isOp(',')||isOp(';')){p++;return toks[p-1].v===','}}
        said(pk());continue;
      }
      while(!isOp(',')&&!isOp(';')){if(pk().t==='eof')throw new Stop();drop()}
      okAt=p+3;p++;return toks[p-1].v===',';
    }
  }
  function initializer(ty,tk){ /* {list} or an expression, laid out as ty: a list of {off, ty, e} and how many array items */
    var items=[],count=0;
    function one(ty,off,braced,bits){
      if(ty.k==='a'){
        var n=0;
        if(ty.of.k==='i'&&ty.of.sz===1&&pk().t==='str'){
          var s=primary();var b=U.strs[s.id];
          if(ty.n!=null&&b.length-1>ty.n)diag.at(s.tk,108);
          items.push({off:off,str:s.id,max:ty.n==null?b.length:ty.n});U.inl[s.id]=true;return ty.n==null?b.length:ty.n;
        }
        var br=acc('{');
        if(!br&&!braced){diag.at(pk(),61);throw new Stop()}
        while(!isOp('}')&&(ty.n==null||n<ty.n||br)){
          if(ty.n!=null&&n>=ty.n){diag.at(pk(),108);throw new Stop()}
          one(ty.of,off+n*ty.of.sz,br||braced);n++;
          if(!acc(','))break;
          if(!br&&ty.n!=null&&n>=ty.n)break;
        }
        if(br)exp('}');
        return n;
      }
      if(ty.k==='s'){
        var br2=acc('{');
        if(!br2&&!braced){var e0=rv(assign());if(e0.ty!==ty){diag.at(tk,61);throw new Stop()}items.push({off:off,ty:ty,e:e0});return 1}
        var fi=0;
        while(!isOp('}')&&fi<(ty.uni?1:ty.fields.length)){one(ty.fields[fi].type,off+ty.fields[fi].off,true,ty.fields[fi].bits);fi++;if(!acc(','))break;if(!br2&&fi>=ty.fields.length)break}
        if(br2){if(!isOp('}')){diag.at(pk(),108);throw new Stop()}exp('}')}
        return 1;
      }
      var b3=acc('{');
      gUnd=false;var e=full(assign),cv=conv(e,ty,'init',e.tk||tk);
      if(gInit&&gUnd&&!diag.errs){var ce=diag.kr?'constant expected':23;diag.at(pk(),ce);if(e.o!=='var'){diag.at(pk(),ce);diag.at(pk(),61)}} /* not a constant: accom's (and ccom's) errors after it and the conversion's messages, unless there were errors before (the real ones under qemu-irix, f19-irix/realout/g1-g10.out) */
      if(b3){acc(',');exp('}')}
      items.push({off:off,ty:ty,e:cv,bits:bits});
      return 1;
    }
    count=one(ty,0,false);
    return {items:items,count:count};
  }
  function uCount(){ /* -cckr: the "unknown size"s at a function's { from what enums left open put on the argument stack (enumSpec): 3 for each
    entry whose size is unknown (1 from oalloc(), 2 from bfcode()), 2 for each -1. A pushed strucoff is a slot of ccom's symbol table:
    traced in the real ccom under qemu-irix with gdb (g6-irix/trace2.sh, g5.gdb, g9.gdb): 5000 slots, a name's slot its interned string's
    address modulo 5000 (then the next free one: ordinary, member and tag names apart); the strings are laid end to end, each first spelling of
    a name in the order read, the first at slot 2696 when the file name has up to 7 characters, 8 further for each 8 more. Left there: file
    level names, tags and members, functions called undeclared; names local to a function or a prototype are gone at its end. What a slot
    holds gives: nothing for an empty slot, a complete type, a pointer or an array of either; unknown size for a name only read so far (after
    the error), an incomplete tag (the open ones too) or the open enum's members; for a function tsize()'s compiler error, and with errors
    before it "goodbye" after the oalloc() ones before it (g6-irix/realout/n*, u*, y*, k*, m*, b*, p1, w*, h399, fn338xx-K.out). Not here:
    slots past 5000 (outside the table; real ccom reads whatever is there and from about 4000 bytes dies), names past the first 8192
    bytes of strings (another block), and a file that includes a system header: the messages here are made with the shorter header text
    of HDR, not the names the real header puts in the table (with <stdio.h> they fill slots 2696-3212: g6-irix/out/h337.stab) */
    var tab=null,n=0,o=0;
    for(var i=0;i<uStk.length;i++){var e=uStk[i],k;
      if(e.v!=null){if(e.v<0||e.v>=5000)continue;tab=tab||uSlots()||[];k=tab[e.v];if(k==='f')return {n:o,f:true}}else k=e.k;
      if(k==='u'){n+=3;o++}else if(k==='m')n+=2;
    }
    return {n:n};
  }
  function uKind(s){if(!s)return 'u';if(s.kind==='enumc')return s.open?'u':'z';var t=s.type;if(!t)return 'z';if(t.k==='fn')return 'f';while(t.k==='a')t=t.of;return t.k==='s'&&!t.done?'u':'z'}
  function uSlots(){ /* uCount: what each symbol slot holds at the { (toks before p): 'u' unknown size, 'f' a function, 'z' anything else */
    var L=unitName.length,base=2688+8*Math.ceil((L+1)/8),off=0,at=Object.create(null),tab=[],has=Object.create(null),st=[],par=0,brk=0,ef=-1,ea=-1,knr=false,fp=false;
    for(var i=0;i<p;i++){var t=toks[i],pv=toks[i-1],e=uErr.filter(function(x){return x.at===i})[0];
      if(t.file&&t.file.indexOf('/usr/include/')===0&&HDR[t.file.slice(13)]!==undefined)return null;
      if(e&&ef<0){ef=Math.max(0,st.length-e.lv);ea=i}
      if(t.t==='op'){
        if(t.v==='{'){var q=pv&&pv.t==='id'&&!KW[pv.v]?toks[i-2]:pv,ag=q&&q.t==='id'&&/^(struct|union|enum)$/.test(q.v);
          st.push(ag?(q.v==='enum'?'e':'s'):pv&&pv.v==='='||st[st.length-1]==='i'?'i':'b');knr=false}
        else if(t.v==='}'){st.pop();if(ef>=0&&st.length<=ef)ef=-1}
        else if(t.v==='('){if(!par++)fp=!!pv&&pv.t==='id'&&!KW[pv.v]}
        else if(t.v===')'){par--;if(!par&&fp&&!st.length&&toks[i+1]&&toks[i+1].t==='id')knr=true} /* f(x) int x; {: its parameters */
        else if(t.v==='[')brk++;else if(t.v===']')brk--;
        else if(t.v===';'&&!st.length&&!knr)par=brk=0;
        continue;
      }
      if(t.t!=='id'||KW[t.v])continue;
      var nm=t.v;if(at[nm]==null){if(off+nm.length+1>8192)break;at[nm]=base+off;off+=nm.length+1}
      var tg=pv&&pv.t==='id'&&/^(struct|union|enum)$/.test(pv.v),top=st[st.length-1],ns,k,g=scopes[0][nm];
      if(st.indexOf('b')>=0){if(tg||!g||g.kind!=='fn')continue;ns='o';k='f'}
      else if(tg){var S=Object.prototype.hasOwnProperty.call(tags[0],nm)?tags[0][nm]:null;ns='t';k=!S||S.k==='s'&&!S.done?'u':'z'}
      else if(ef>=0){ns='o';k=i===ea?'z':uKind(g)} /* the name at the error becomes an extern int (g6-irix/realout/m3-K.out) */
      else if(knr||par>0||brk>0){if(knr||!g)continue;ns='o';k=uKind(g)} /* parameters gone; a name declared in parentheses, (*fp)() */
      else if(top==='s'){if(g&&g.kind==='typedef'&&!/^[;,:[)]$/.test((toks[i+1]||{}).v))continue;ns='m';k='z'}
      else{ns='o';k=uKind(g)}
      if(has[ns+' '+nm])continue;
      var h=at[nm]%5000,c=0;while(tab[h]&&c++<5000)h=(h+1)%5000;tab[h]=k;has[ns+' '+nm]=1;
    }
    return tab;
  }
  function funcDef(d,sp){
    var ty=d.type,ps=d.params||{types:[],names:[],tks:[]};
    var kt=Object.create(null),kx=[];
    if(ty.knr||diag.kr&&!ty.proto){ /* the parameters' types, declared before the { */
      for(;;)try{ /* ccom: "error ;" in that list, and "error" as a declarator there (up to a , or the ;): its tables (g3-irixcc/yacc trace of h15;
                     g3-irixcc/realout/hf1-hf4-K.out, g2-irix/realout/h15-K.out); a name not in the list still declared (hf4) */
        while(isDeclStart()){var s=specs();if(isOp(';')){if(!diag.kr)diag.at(pk(),'No parameter mentioned');p++;continue} /* a type alone: accom's error, ccom says nothing (g2-irix/realout/u12-A.out, u12-K.out) */do{try{var pd=declarator(s.type,false),pt=pd.type;if(ps.names.indexOf(pd.name)<0){if(diag.kr){diag.at(pk(),'declared argument '+pd.name+' is missing');kx.push(pd.name)}else diag.at(pd.tk,'"'+pd.name+'" in argument declaration list is not in list of argument names')} /* ccom's words, at the token after the name (g1-irixcc/realout/n2.out) */kt[pd.name]=pt.k==='a'?ptr(pt.of):pt.k==='fn'?ptr(pt):pt;if(diag.kr&&!isOp(',')&&!isOp(';'))syn()}
          catch(e){if(!(e instanceof SynErr)||!diag.kr)throw e;while(!isOp(',')&&!isOp(';')){if(pk().t==='eof')throw new Stop();drop()}okAt=p+3}}while(acc(','));exp(';')}
        if(diag.kr&&!isOp('{'))syn();
        break;
      }catch(e){if(!(e instanceof SynErr)||!diag.kr)throw e;while(!isOp(';')){if(pk().t==='eof')throw new Stop();drop()}okAt=p+3;p++}
      if(ty.knr){ty=fnT(ty.ret,ps.names.map(function(n){return kt[n]||T.int}),false,false);ty.knr=true}
    }
    var sym=globalSym(d.name,ty,d.tk,sp.st);
    if(U.funcs[d.name]){diag.at(d.tk,336,[d.name]);throw new Stop()}
    if(!sym.type.proto&&ty.proto)sym.type=ty;
    U.defined[d.name]=true;
    var F={name:d.name,type:ty,params:[],locals:[],tk:d.tk,stat:sp.st==='static',implicit:!!sp.implicit};
    fnNow=F;labels=Object.create(null);gotos=[];reached=true;fls=[];
    scopes.push(Object.create(null));tags.push(Object.create(null));
    kx.forEach(function(n){var l={kind:'var',type:kt[n],name:n,local:true,param:true};scopes[scopes.length-1][n]=l});
    ps.names.forEach(function(n,i){
      if(!n)return;
      var pt=ty.params[i],l={kind:'var',type:pt,name:n,local:true,param:true};
      if(ty.knr&&pt.k==='f'&&pt.sz===4)l.fromDouble=true; /* a K&R float parameter came as a double */
      F.params.push(l);scopes[scopes.length-1][n]=l;
    });
    if(diag.kr&&usz&&isOp('{')){var uc=uCount();for(var ui=0;ui<uc.n;ui++)diag.at(pk(),114);usz=0;uStk=[];if(uc.f){diag.fatal(pk(),'cannot recover from earlier errors: goodbye!');throw new Stop()}}
    if(!diag.kr){if(idl>1&&isOp('{'))diag.at(pk(),'Too many indentifier lists in the definition of function '+d.name);idl=0} /* accom: more than one
      identifier list since the last definition (declarations', the definition's own), at its {; its spelling (g5-irix/realout/d2, a1-a5, a7-a10-A.out) */
    U.order.push({fn:F});F.l0=pk().line;F.body=block(false);if(lost){diag.fatal(toks[p-1],'cannot recover from earlier errors: goodbye!');throw new Stop()} /* accom: a block given up (above) and its function then ended (g2-irix/realout/h12-A.out, z5, z6, z9, z10) */
    F.l1=toks[p-1].line;U.order.push({fe:F});
    scopes.pop();tags.pop();
    gotos.forEach(function(g){if(!labels[g.v])diag.at(g,'goto label '+g.v+' undefined')});
    U.funcs[d.name]=F;fnNow=null;
  }
  try{
    while(pk().t!=='eof'){
      if(diag.kr&&acc(';'))continue; /* accom: a ; alone at file level is an error, after a function's } too (g2-irix/realout/p1-A.out, z1, z2) */
      var p0=p;
      try{declaration(true)}
      catch(e){ /* -cckr: ccom's "external_def: error": tokens passed over up to one that can begin a definition (g1-irixcc/realout/k2.out, m2.out,
                   q1.out; f19-irix/realout/k2.out, m2.out) */
        if(!(e instanceof SynErr))throw e;
        if(!diag.kr){if(pk().t==='str')p++;dropAll()} /* accom: "error" at file level wants only the end of the file (a string,
                   ) or ] in error it takes whole: its tables; g2-irix/realout/e1-A.out, p1, s1, h22) */
        if(strErr&&fnNow)while(pk().t!=="eof"&&!isOp(";")&&!isOp(","))drop(); /* -cckr: a struct member error inside a function: ccom's "error" as
                   the definition's declarator, the tokens up to its ; passed over (its tables; g2-irix/realout/u9-K.out) */
        scopes.length=1;tags.length=1;fnNow=null;loops=0;switches.length=0;fls.length=0;if(p===p0)drop();
        while(pk().t!=='eof'&&!(pk().t==='id'&&(!KW[pk().v]||isDeclStart())||isOp('*')||isOp('(')||isOp(';')))drop();
        okAt=p+3;
      }
    }
  }catch(e){if(!(e instanceof Stop))throw e}
  return U;
}

/* ---------- the program: memory, the library, and the code ---------- */
function Sig(n,a){this.sig=n;this.addr=a}
function Exit(c){this.code=c}
function LJump(to,at,v){this.to=to;this.at=at;this.v=v} /* longjmp: back to the frame (to) and the statement (at) of its setjmp */
/* the signals by default (IRIX 4.0.5's <sys/signal.h> numbers): those that leave a core; those that do nothing (SIGCLD, SIGPWR, SIGIO,
   SIGURG, SIGWINCH, SIGCONT; the stop signals too, as a program here cannot be stopped); what csh says for the others (its own words) and
   what sh says (its sysmsg[]) */
var CORE={3:1,4:1,5:1,6:1,7:1,8:1,10:1,11:1,12:1},SIGNONE={18:1,19:1,20:1,21:1,23:1,24:1,25:1,28:1,29:1,30:1};
var CSHSIG={1:'Hangup',9:'Killed',14:'Alarm clock',15:'Terminated',16:'User defined signal 1',17:'User defined signal 2',22:'I/O possible',26:'Virtual timer expired',27:'Profiling timer expired',31:'Cputime limit exceeded',32:'Filesize limit exceeded'};
var SHSIG={1:'Hangup',9:'Killed',14:'Alarm call',15:'Terminated'};
function cvt(v,t){ /* a number made the given type's; a long long is a BigInt */
  if(typeof v==='bigint'){
    if(t.k==='i'&&t.sz===8)return t.u?BigInt.asUintN(64,v):BigInt.asIntN(64,v);
    if(t.k==='f')return t.sz===4?Math.fround(Number(v)):Number(v);
    v=Number(BigInt.asIntN(32,v));
  }
  if(t.k==='i'&&t.sz===8){
    if(typeof v!=='number'||v!==v)v=0;
    if(!isFinite(v)||Math.abs(v)>=9223372036854775807)return t.u?0x8000000000000000n:-0x8000000000000000n; /* an overflowing convert: the largest negative */
    var B=BigInt(Math.trunc(v));return t.u?BigInt.asUintN(64,B):BigInt.asIntN(64,B);
  }
  if(t.k==='i'){
    if(typeof v!=='number'||v!==v)v=0;
    if(!isFinite(v)||Math.abs(v)>=4294967296*2){v=v>0?2147483647:-2147483648} /* the MIPS gives the largest int for an overflowing convert */
    else v=Math.trunc(v);
    if(t.sz===4)return t.u?v>>>0:v|0;
    if(t.sz===2)return t.u?v&65535:v<<16>>16;
    return t.u?v&255:v<<24>>24;
  }
  if(t.k==='f')return t.sz===4?Math.fround(v):+v;
  if(t.k==='p')return v>>>0;
  return v;
}
function arith(op,a,b,t){
  if(t.k==='i'&&t.sz===8){ /* long long: 64 bits, in BigInts */
    a=BigInt(a);b=BigInt(b);
    switch(op){
      case '+':return cvt(a+b,t);case '-':return cvt(a-b,t);case '*':return cvt(a*b,t);
      case '/':if(!b)throw new Sig(8);return cvt(a/b,t);
      case '%':if(!b)throw new Sig(8);return cvt(a%b,t);
      case '<<':return cvt(a<<(b&63n),t);
      case '>>':return cvt((t.u?BigInt.asUintN(64,a):a)>>(b&63n),t);
      case '&':return cvt(a&b,t);case '|':return cvt(a|b,t);case '^':return cvt(a^b,t);
    }
    return undefined;
  }
  if(t.k==='f'){var r=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:op==='/'?a/b:undefined;return r===undefined?r:cvt(r,t)}
  switch(op){
    case '+':return cvt(a+b,t);case '-':return cvt(a-b,t);
    case '*':return cvt(t.u?(Math.imul(a,b)>>>0):Math.imul(a,b),t);
    case '/':if(!b)throw new Sig(8);return cvt(a/b,t);
    case '%':if(!b)throw new Sig(8);return cvt(a%b,t);
    case '<<':return cvt(a<<(b&31),t);
    case '>>':return t.u?cvt(a>>>(b&31),t):cvt(a>>(b&31),t);
    case '&':return cvt(a&b,t);case '|':return cvt(a|b,t);case '^':return cvt(a^b,t);
  }
}
function cmpv(op,a,b){return op==='=='?a===b:op==='!='?a!==b:op==='<'?a<b:op==='>'?a>b:op==='<='?a<=b:a>=b}

var DB=0x10000000,STOP=0x80000000,SSZ=4<<20,SB=STOP-SSZ,TEXT=0x400000;
function Machine(){
  var M={dsz:1<<18,brk:DB},buf=new ArrayBuffer(M.dsz),dv=new DataView(buf),sv=new DataView(new ArrayBuffer(SSZ));
  function grow(n){
    if(n<=M.dsz)return;
    var z=M.dsz;while(z<n)z*=2;
    if(z>(64<<20))throw new Sig(11,DB+n);
    var nb=new ArrayBuffer(z);new Uint8Array(nb).set(new Uint8Array(buf));buf=nb;dv=new DataView(buf);M.dsz=z;
  }
  M.sbrk=function(n){var a=M.brk;n=(n+7)&~7;grow(a+n-DB);M.brk+=n;return a};
  function at(a,n){ /* the view and offset for n bytes at a; the MIPS's faults otherwise */
    if(n>1&&a%n)throw new Sig(10,a);
    if(a>=SB){var o=a-SB;if(o+n>SSZ)throw new Sig(11,a);W=sv;return o}
    var d=a-DB;if(d<0||d+n>M.brk-DB)throw new Sig(11,a);W=dv;return d;
  }
  var W=null;
  M.L8=function(a){var o=at(a,1);return W.getUint8(o)};
  M.S8=function(a,v){var o=at(a,1);W.setUint8(o,v&255)};
  M.ld=function(t){
    if(t.k==='i'&&t.sz===8)return t.u?function(a){var o=at(a,8);return W.getBigUint64(o)}:function(a){var o=at(a,8);return W.getBigInt64(o)};
    if(t.k==='p'||t.k==='i'&&t.sz===4&&t.u)return function(a){var o=at(a,4);return W.getUint32(o)};
    if(t.k==='i'){
      if(t.sz===4)return function(a){var o=at(a,4);return W.getInt32(o)};
      if(t.sz===2)return t.u?function(a){var o=at(a,2);return W.getUint16(o)}:function(a){var o=at(a,2);return W.getInt16(o)};
      return t.u?function(a){var o=at(a,1);return W.getUint8(o)}:function(a){var o=at(a,1);return W.getInt8(o)};
    }
    if(t.k==='f')return t.sz===4?function(a){var o=at(a,4);return W.getFloat32(o)}:function(a){var o=at(a,8);return W.getFloat64(o)};
    return function(a){return a}; /* a struct: its address stands for it */
  };
  M.st=function(t){
    if(t.k==='i'&&t.sz===8)return function(a,v){var o=at(a,8);W.setBigInt64(o,BigInt.asIntN(64,BigInt(typeof v==='bigint'?v:Math.trunc(+v||0))))};
    if(t.k==='p'||t.k==='i'&&t.sz===4)return function(a,v){var o=at(a,4);W.setUint32(o,v>>>0)};
    if(t.k==='i')return t.sz===2?function(a,v){var o=at(a,2);W.setUint16(o,v&65535)}:function(a,v){var o=at(a,1);W.setUint8(o,v&255)};
    if(t.k==='f')return t.sz===4?function(a,v){var o=at(a,4);W.setFloat32(o,v)}:function(a,v){var o=at(a,8);W.setFloat64(o,v)};
    var n=t.sz;return function(a,v){M.copy(a,v,n)};
  };
  M.copy=function(d,s,n){if(d===s)return;var B=[];for(var i=0;i<n;i++)B.push(M.L8(s+i));for(var j=0;j<n;j++)M.S8(d+j,B[j])};
  M.str=function(a,max){ /* a C string */
    var s='';if(!a)throw new Sig(11,0);
    for(var i=0;max===undefined||i<max;i++){var c=M.L8(a+i);if(!c)break;s+=String.fromCharCode(c)}
    return s;
  };
  M.put=function(a,s,nul){for(var i=0;i<s.length;i++)M.S8(a+i,s.charCodeAt(i));if(nul!==false)M.S8(a+s.length,0)};
  /* malloc: SVR3's, in spirit: blocks from sbrk, each with its size in the word before it */
  var free=[];
  M.malloc=function(n){
    n=Math.max(8,(n+7)&~7);
    for(var i=0;i<free.length;i++)if(free[i].n>=n){var f=free.splice(i,1)[0];return f.a}
    var a=M.sbrk(n+8);M.st(T.uint)(a+4,n);return a+8;
  };
  M.free=function(a){if(!a)return;var n=M.ld(T.uint)(a-4);free.push({a:a,n:n})};
  M.size=function(a){return M.ld(T.uint)(a-4)};
  /* fork: a copy of the memory for the child (snap); each process's own put aside while another runs (state) and given back (restore) */
  M.snap=function(){return {buf:buf.slice(0),sv:sv.buffer.slice(0),brk:M.brk,dsz:M.dsz,free:free.map(function(f){return {a:f.a,n:f.n}})}};
  M.state=function(){return {buf:buf,sv:sv.buffer,brk:M.brk,dsz:M.dsz,free:free}};
  M.restore=function(s){buf=s.buf;dv=new DataView(buf);sv=new DataView(s.sv);M.brk=s.brk;M.dsz=s.dsz;free=s.free};
  return M;
}

/* ---------- printf and scanf ---------- */
function Words(vals){ /* the arguments as the MIPS lays them out for a varargs function: words, doubles on an even word */
  var w=[];
  vals.forEach(function(x){
    if(x.t.k==='f'){if(w.length&1)w.push(0);var b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x.v);w.push(b.getUint32(0),b.getUint32(4))}
    else if(typeof x.v==='bigint'){if(w.length&1)w.push(0);var q=BigInt.asUintN(64,x.v);w.push(Number(q>>32n),Number(q&0xffffffffn))}
    else w.push(x.v>>>0);
  });
  var i=0;
  return {skip:function(n){i+=n},
    word:function(){return i<w.length?w[i++]:0},
    dbl:function(){if(i&1)i++;var b=new DataView(new ArrayBuffer(8));b.setUint32(0,i<w.length?w[i]:0);b.setUint32(4,i+1<w.length?w[i+1]:0);i+=2;return b.getFloat64(0)},
    ll:function(){if(i&1)i++;var h=i<w.length?w[i]:0,l=i+1<w.length?w[i+1]:0;i+=2;return BigInt.asIntN(64,(BigInt(h)<<32n)|BigInt(l))}};
}
function format(fmt,A,M){ /* SVR3's _doprnt, for the conversions programs use */
  var o='',i=0;
  while(i<fmt.length){
    var c=fmt.charAt(i++);
    if(c!=='%'){o+=c;continue}
    var m=/^([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?(ll|[hlL]?)([diouxXcsfeEgGp%n])/.exec(fmt.slice(i));
    if(!m){o+='%';continue}
    i+=m[0].length;
    var fl=m[1],w=m[2]==='*'?A.word()|0:m[2]?+m[2]:null,pr=m[3]==='*'?A.word()|0:m[3]!==undefined?+(m[3]||0):null,cv=m[5],s;
    if(w!==null&&w<0){fl+='-';w=-w}
    if(cv==='%'){o+='%';continue}
    if(cv==='n'){var na=A.word();try{M.st(T.int)(na,o.length)}catch(e){}continue}
    if(cv==='c')s=String.fromCharCode(A.word()&255);
    else if(cv==='s'){var sa=A.word();s=sa?M.str(sa,pr===null?undefined:pr):'(null)';}
    else if(/[diouxXp]/.test(cv)){
      var neg=false;
      if(m[4]==='ll'&&cv!=='p'){ /* a long long: two words */
        var q=A.ll();if(cv==='d'||cv==='i'){if(q<0n){neg=true;q=-q}}else q=BigInt.asUintN(64,q);
        v=q===0n?0:1;s=cv==='o'?q.toString(8):cv==='x'||cv==='X'?q.toString(16):q.toString();if(cv==='X')s=s.toUpperCase();
      }
      else{var v=A.word();if(m[4]==='h')v=cv==='d'||cv==='i'?v<<16>>16:v&65535;
      if(cv==='d'||cv==='i'){v|=0;if(v<0){neg=true;v=-v}s=String(v)}
      else{v>>>=0;s=cv==='o'?v.toString(8):cv==='u'?String(v):cv==='p'?v.toString(16):v.toString(16);if(cv==='X')s=s.toUpperCase()}}
      if(pr!==null){if(pr===0&&v===0)s='';while(s.length<pr)s='0'+s}
      if(fl.indexOf('#')>=0){if(cv==='o'&&s.charAt(0)!=='0')s='0'+s;else if((cv==='x'||cv==='X')&&v)s=(cv==='x'?'0x':'0X')+s}
      var sg=neg?'-':(cv==='d'||cv==='i')?(fl.indexOf('+')>=0?'+':fl.indexOf(' ')>=0?' ':''):'';
      if(fl.indexOf('0')>=0&&fl.indexOf('-')<0&&pr===null&&w!==null){var pre=/^0[xX]/.test(s)?s.slice(0,2):'';s=pre+s.slice(pre.length).padStart(w-sg.length-pre.length,'0')}
      s=sg+s;
    }
    else{ /* f e E g G */
      var d=A.dbl();s=fnum(d,cv,pr===null?6:pr,fl);
      if(fl.indexOf('0')>=0&&fl.indexOf('-')<0&&w!==null&&isFinite(d)){var sg2=/^[-+ ]/.test(s)?s.charAt(0):'';s=sg2+s.slice(sg2.length).padStart(w-sg2.length,'0')}
      else if(fl.indexOf('0')>=0&&fl.indexOf('-')<0&&w!==null)s=s.padStart(w,'0'); /* Infinity and NaN: the zeros go before the sign too ("000-Infinity") */
    }
    if(w!==null&&s.length<w)s=fl.indexOf('-')>=0?s.padEnd(w):s.padStart(w);
    o+=s;
  }
  return o;
}
function fnum(d,cv,pr,fl){
  var sg=d<0||(d===0&&1/d<0)?'-':fl.indexOf('+')>=0?'+':fl.indexOf(' ')>=0?' ':'';
  d=Math.abs(d);
  if(d!==d)return 'NaN'; /* IRIX's libc: "NaN" with no sign, whatever the flags and the case of the conversion */
  if(!isFinite(d))return (sg===' '?'':sg)+'Infinity'; /* "Infinity", "-Infinity", "+Infinity" with +; a space flag adds nothing */
  var s;
  function ex(x,p){var t=x.toExponential(Math.min(p,100)),k=t.indexOf('e'),m=t.slice(0,k),e=+t.slice(k+1);if(fl.indexOf('#')>=0&&m.indexOf('.')<0)m+='.';return m+'e'+(e<0?'-':'+')+String(Math.abs(e)).padStart(2,'0')}
  if(cv==='f'){s=d.toFixed(Math.min(pr,100));if(fl.indexOf('#')>=0&&pr===0)s+='.'}
  else if(cv==='e'||cv==='E'){s=ex(d,pr);if(cv==='E')s=s.toUpperCase()}
  else{
    var P0=pr===0?1:pr,X=d===0?0:+d.toExponential(P0-1).split('e')[1];
    if(X<-4||X>=P0)s=ex(d,P0-1);else s=d.toFixed(P0-1-X);
    if(fl.indexOf('#')<0){if(s.indexOf('e')>=0)s=s.replace(/\.?0+e/,'e');else if(s.indexOf('.')>=0)s=s.replace(/\.?0+$/,'')}
    if(cv==='G')s=s.toUpperCase();
  }
  return sg+s;
}

/* ---------- the C library ---------- */
var LIBC=Object.create(null); /* name: {r: what it gives back ('i' int, 'd' double, 'p' pointer, 'v' nothing), f: the function (vals, ctx), g: it may wait (a generator)} */
function lib(names,r,f,g){names.split(' ').forEach(function(n){LIBC[n]={r:r,f:f,g:!!g}})}
function V(a,i){return a[i]?a[i].v:0}
lib('strlen','i',function(a,X){return X.M.str(V(a,0)).length});
lib('strcpy','p',function(a,X){X.M.put(V(a,0),X.M.str(V(a,1)));return V(a,0)});
lib('strncpy','p',function(a,X){var s=X.M.str(V(a,1)),n=V(a,2);for(var i=0;i<n;i++)X.M.S8(V(a,0)+i,i<s.length?s.charCodeAt(i):0);return V(a,0)});
lib('strcat','p',function(a,X){var d=V(a,0);X.M.put(d+X.M.str(d).length,X.M.str(V(a,1)));return d});
lib('strncat','p',function(a,X){var d=V(a,0);X.M.put(d+X.M.str(d).length,X.M.str(V(a,1)).slice(0,V(a,2)));return d});
lib('strcmp','i',function(a,X){return scmp(X.M.str(V(a,0)),X.M.str(V(a,1)))});
lib('strncmp','i',function(a,X){var n=V(a,2);return scmp(X.M.str(V(a,0)).slice(0,n),X.M.str(V(a,1)).slice(0,n))});
lib('strtok','p',function(a,X){ /* the place after the last token is kept for a NULL first argument */
  var M=X.M,p=V(a,0)||X.tok||0,d=M.str(V(a,1));
  function sep(q){return d.indexOf(String.fromCharCode(M.L8(q)))>=0}
  if(!p)return 0;
  while(M.L8(p)&&sep(p))p++;
  if(!M.L8(p)){X.tok=0;return 0}
  var q=p;while(M.L8(q)&&!sep(q))q++;
  if(M.L8(q)){M.S8(q,0);X.tok=q+1}else X.tok=q;
  return p;
});
lib('strspn','i',function(a,X){var s=X.M.str(V(a,0)),d=X.M.str(V(a,1)),i=0;while(i<s.length&&d.indexOf(s.charAt(i))>=0)i++;return i});
lib('strcspn','i',function(a,X){var s=X.M.str(V(a,0)),d=X.M.str(V(a,1)),i=0;while(i<s.length&&d.indexOf(s.charAt(i))<0)i++;return i});
lib('strpbrk','p',function(a,X){var s=X.M.str(V(a,0)),d=X.M.str(V(a,1));for(var i=0;i<s.length;i++)if(d.indexOf(s.charAt(i))>=0)return V(a,0)+i;return 0});
lib('memchr','p',function(a,X){var p=V(a,0),c=V(a,1)&255;for(var i=0;i<V(a,2);i++)if(X.M.L8(p+i)===c)return p+i;return 0});
/* sys_errlist: IRIX 4.0.5's messages for errno 0 to 135 (sys_nerr 136), "Error n" for those it has none for; strerror of any other
   number "Unknown error: n", perror's "Unknown error" */
var ERRS="|No permission match|No such file or directory|No such process|Interrupted system call|I/O error|No such device or address|Arg list too long|Exec format error|Bad file number|No child processes|Resource temporarily unavailable|Not enough space|Permission denied|Bad address|Block device required|Device or resource busy|File exists|Cross-device link|No such device|Not a directory|Is a directory|Invalid argument|Too many open files in system|Too many open files in a process|Inappropriate IOCTL operation|Text file busy|File too large|No space left on device|Illegal seek|Read-only file system|Too many links|Broken pipe|Argument out of domain|Result too large|No message of desired type|Identifier removed|Channel number out of range|Level 2 not synchronized|Level 3 halted|Level 3 reset|Link number out of range|Protocol driver not attached|No CSI structure available|Level 2 halted|Deadlock situation detected/avoided|No record locks available||||Bad exchange descriptor|Bad request descriptor|Message tables full|Anode table overflow|Bad request code|Invalid slot|File locking deadlock|Bad font file format|||Not a stream device|No data available|Timer expired|Out of stream resources|Machine is not on the network|Package not installed|Object is remote|Link has been severed|Advertise error|Srmount error|Communication error on send|Protocol error|||Multihop attempted|||Not a data message|||Name not unique on network|File descriptor in bad state|Remote address changed|Can not access a needed shared library|Accessing a corrupted shared library|.lib section in a.out corrupted|Attempting to link in more shared libraries than system limit|Can not exec a shared library directly|Invalid System Call|||||||||||||Operation would block|Operation now in progress|Operation already in progress|Socket operation on non-socket|Destination address required|Message too long|Protocol wrong type for socket|Option not supported by protocol|Protocol not supported|Socket type not supported|Operation not supported on socket|Protocol family not supported|Address family not supported by protocol family|Address already in use|Can't assign requested address|Network is down|Network is unreachable|Network dropped connection on reset|Software caused connection abort|Connection reset by peer|No buffer space available|Socket is already connected|Socket is not connected|Can't send after socket shutdown|Too many references: can't splice|Connection timed out|Connection refused|Host is down|Host is unreachable|Too many levels of symbolic links|File name too long|Directory not empty|Disc quota exceeded|Stale NFS file handle|Too many levels of remote in path".split('|');
function errText(n){return n>=0&&n<ERRS.length?ERRS[n]||'Error '+n:null}
lib('strerror','p',function(a,X){var n=V(a,0)|0,s=errText(n);if(s===null)s='Unknown error: '+n;if(!X.ebuf)X.ebuf=X.M.malloc(80);X.M.put(X.ebuf,s);return X.ebuf});
function scmp(x,y){for(var i=0;;i++){var a=i<x.length?x.charCodeAt(i):0,b=i<y.length?y.charCodeAt(i):0;if(a!==b||!a)return a-b}}
lib('strchr index','p',function(a,X){var p=V(a,0),c=V(a,1)&255;for(;;p++){var v=X.M.L8(p);if(v===c)return p;if(!v)return 0}});
lib('strrchr rindex','p',function(a,X){var p=V(a,0),c=V(a,1)&255,r=0;for(;;p++){var v=X.M.L8(p);if(v===c)r=p;if(!v)return r}});
lib('strstr','p',function(a,X){var s=X.M.str(V(a,0)),k=s.indexOf(X.M.str(V(a,1)));return k<0?0:V(a,0)+k});
lib('strdup','p',function(a,X){var s=X.M.str(V(a,0)),p=X.M.malloc(s.length+1);X.M.put(p,s);return p});
lib('memset','p',function(a,X){for(var i=0;i<V(a,2);i++)X.M.S8(V(a,0)+i,V(a,1));return V(a,0)});
lib('memcpy memmove','p',function(a,X){X.M.copy(V(a,0),V(a,1),V(a,2));return V(a,0)});
lib('memcmp','i',function(a,X){for(var i=0;i<V(a,2);i++){var d=X.M.L8(V(a,0)+i)-X.M.L8(V(a,1)+i);if(d)return d}return 0});
lib('atoi atol','i',function(a,X){var m=/^\s*([-+]?\d+)/.exec(X.M.str(V(a,0)));return m?cvt(+m[1],T.int):0});
lib('atof','d',function(a,X){return strtod(X.M.str(V(a,0))).v});
lib('strtod','d',function(a,X){var s=X.M.str(V(a,0)),r=strtod(s);if(V(a,1))X.M.st(T.uint)(V(a,1),V(a,0)+r.n);return r.v});
lib('strtol strtoul','i',function(a,X){
  var s=X.M.str(V(a,0)),b=V(a,2),m=/^(\s*)([-+]?)(0[xX])?/.exec(s),i=m[0].length,base=b||(m[3]?16:s.charAt(i)==='0'?8:10);
  if(m[3]&&b&&b!==16)i-=m[3].length-1;
  var v=0,st=i;for(;i<s.length;i++){var d=parseInt(s.charAt(i),36);if(isNaN(d)||d>=base)break;v=v*base+d}
  if(V(a,1))X.M.st(T.uint)(V(a,1),V(a,0)+(i===st?0:i));
  return cvt(m[2]==='-'?-v:v,T.int);
});
function strtod(s){var m=/^\s*[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(s);return m?{v:parseFloat(m[0]),n:m[0].length}:{v:0,n:0}}
lib('abs labs','i',function(a){var v=V(a,0)|0;return v<0?-v|0:v});
lib('malloc','p',function(a,X){return X.M.malloc(V(a,0))});
lib('calloc','p',function(a,X){var n=V(a,0)*V(a,1),p=X.M.malloc(n);for(var i=0;i<n;i++)X.M.S8(p+i,0);return p});
lib('realloc','p',function(a,X){var o=V(a,0),n=V(a,1);if(!o)return X.M.malloc(n);var p=X.M.malloc(n);X.M.copy(p,o,Math.min(n,X.M.size(o)));X.M.free(o);return p});
lib('free','v',function(a,X){X.M.free(V(a,0))});
lib('exit','v',function(a,X){throw new Exit(V(a,0))});
lib('_exit','v',function(a,X){var e=new Exit(V(a,0));e.raw=true;throw e}); /* _exit(2): no atexit, nothing stdio holds written */
lib('abort','v',function(){throw new Sig(6)});
lib('__assert','v',function(a,X){X.err('Assertion failed: '+X.M.str(V(a,0))+', file '+X.M.str(V(a,1))+', line '+V(a,2)+'\n');throw new Sig(6)});
lib('rand','i',function(a,X){X.seed=(Math.imul(X.seed,1103515245)+12345)>>>0;return (X.seed>>>16)&32767}); /* SVR3's rand */
lib('srand','v',function(a,X){X.seed=V(a,0)>>>0});
lib('bsearch','p',function*(a,X){ /* SVR3's: the middle of what is left, (last - base) / (2 * width) elements on */
  var key=V(a,0),base=V(a,1),w=V(a,3),f=V(a,4),lo=0,hi=V(a,2)-1;
  while(hi>=lo){var m=lo+Math.floor((hi-lo)/2),p=base+m*w,r=(yield* X.callPtr(f,[{v:key,t:ptr(T.void)},{v:p,t:ptr(T.void)}]))|0;if(!r)return p;if(r<0)hi=m-1;else lo=m+1}
  return 0;
},true);
lib('atexit','i',function(a,X){X.atexit.push(V(a,0));return 0}); /* called at exit, the last first, before stdio's buffers are written */
/* signal(2), System V's: the handler a signal now has, the old one given back (SIG_DFL 0, SIG_IGN 1, SIG_HOLD 2); a caught signal is set back to
   SIG_DFL as it is delivered, but for SIGILL, SIGTRAP and SIGPWR; sigset's handler stays. SIGKILL and SIGSTOP, and numbers outside 1 to 32: EINVAL.
   raise and kill(getpid(), sig): delivered there and then; kill of a process that is not there: ESRCH.
   The signal mask (X.hold, the kernel's p_hold): a signal held when it comes waits, one of each, and is delivered, the lowest first, as soon
   as it is let go. sigset's handler runs with its signal held and the library lets it go when the handler returns (a longjmp out leaves it
   held); sigset(sig, SIG_HOLD) holds it, any other sigset lets it go; signal() forgets one waiting; sighold, sigrelse, sigignore, sigpause.
   sigaction (and BSD's signal, sigvec) keep the handler, with sa_mask and the signal itself held while it runs and the mask as it was after;
   sigprocmask, sigpending, sigsuspend, sigblock, sigsetmask, BSD's sigpause; SIGKILL and SIGSTOP are never held. Unverified (source): SVR3
   os/sys4.c ssig, os/sig.c psig, issig, fsig, libc-m32 sys/signal.s; qemu-irix fails these calls. sigemptyset and the rest: the real one */
function sigOk(s){return s>=1&&s<=32&&s!==9&&s!==20}
function sbit(s){return (1<<(s-1))>>>0}
var NOHOLD=(sbit(9)|sbit(20))>>>0;
function setSig(a,X,keep){var s=V(a,0)|0;if(!sigOk(s)){X.errno=22;return -1}var o=X.sigs[s]||0,h=V(a,1)>>>0,b=sbit(s);delete X.act[s];
  if(!keep){X.chold&=~b;X.psig&=~b;X.sigs[s]=h;return o}
  if(h>2)X.chold|=b;
  if(X.hold&b)o=2;
  if(h===2)X.hold=(X.hold|b)>>>0;else{X.sigs[s]=h;X.hold=(X.hold&~b)>>>0}
  return o;
}
function sigArg(a,X){var s=V(a,0)|0;if(!sigOk(s)){X.errno=22;return 0}return s}
/* {block:cond, until:t}: the process sleeps (another one runs) until cond() holds, the time t has come or a signal is sent to it (run's
   scheduler); NEVER: only a signal ends it */
function NEVER(){return false}
function* sigWait(X){X.woke=false;yield* X.unheld();while(!X.woke)yield {block:NEVER};X.errno=4;return -1}
lib('signal','p',function(a,X){return setSig(a,X,false)});
lib('sigset','p',function*(a,X){var o=setSig(a,X,true);yield* X.unheld();return o},true);
lib('sighold','i',function(a,X){var s=sigArg(a,X);if(!s)return -1;X.hold=(X.hold|sbit(s))>>>0;return 0});
lib('sigrelse','i',function*(a,X){var s=sigArg(a,X);if(!s)return -1;X.hold=(X.hold&~sbit(s))>>>0;yield* X.unheld();return 0},true);
lib('sigignore','i',function(a,X){var s=sigArg(a,X);if(!s)return -1;var b=sbit(s);X.sigs[s]=1;delete X.act[s];X.psig&=~b;X.hold=(X.hold&~b)>>>0;return 0});
lib('sigpause','i',function*(a,X){var s=sigArg(a,X);if(!s)return -1;X.hold=(X.hold&~sbit(s))>>>0;return yield* sigWait(X)},true);
function* suspend(X,m){var old=X.hold;X.hold=(m&~NOHOLD)>>>0;var r=yield* sigWait(X);X.hold=old;yield* X.unheld();return r}
lib('sigsuspend','i',function*(a,X){return yield* suspend(X,X.M.ld(T.uint)(V(a,0)))},true);
lib('BSDsigpause','i',function*(a,X){return yield* suspend(X,V(a,0)>>>0)},true);
lib('sigprocmask','i',function*(a,X){var how=V(a,0)|0,sp=V(a,1),op=V(a,2),old=X.hold;
  if(sp){var m=(X.M.ld(T.uint)(sp)&~NOHOLD)>>>0;if(how===1)X.hold=(X.hold|m)>>>0;else if(how===2)X.hold=(X.hold&~m)>>>0;else if(how===3)X.hold=m;else{X.errno=22;return -1}}
  if(op)X.M.st(T.int)(op,old|0);
  yield* X.unheld();return 0},true);
lib('sigblock','i',function(a,X){var old=X.hold;X.hold=(X.hold|(V(a,0)&~NOHOLD))>>>0;return old|0});
lib('sigsetmask','i',function*(a,X){var old=X.hold;X.hold=(V(a,0)&~NOHOLD)>>>0;yield* X.unheld();return old|0},true);
lib('sigpending','i',function(a,X){X.M.st(T.int)(V(a,0),(X.psig&X.hold)|0);return 0});
function sigAct(X,s,ap,op){ /* sigaction and sigvec: the handler, the mask and the flags, a word each */
  if(s<1||s>32||ap&&!sigOk(s)){X.errno=22;return -1}
  var M=X.M,st=M.st(T.int),ld=M.ld(T.uint),b=sbit(s);
  if(op){st(op,(X.sigs[s]||0)|0);st(op+4,(X.act[s]||0)|0);st(op+8,0)}
  if(ap){var h=ld(ap);X.sigs[s]=h;X.act[s]=(ld(ap+4)&~NOHOLD)>>>0;X.chold&=~b;if(h===1)X.psig&=~b}
  return 0;
}
lib('sigaction sigvec','i',function(a,X){return sigAct(X,V(a,0)|0,V(a,1),V(a,2))});
lib('BSDsignal','p',function(a,X){var s=V(a,0)|0;if(!sigOk(s)){X.errno=22;return -1}var o=X.sigs[s]||0,b=sbit(s);X.sigs[s]=V(a,1)>>>0;X.act[s]=0;X.chold&=~b;if(X.sigs[s]===1)X.psig&=~b;return o});
function setArg(a,X){var s=V(a,1)|0;if(s<1||s>32){X.errno=22;return 0}return s}
lib('sigemptyset','i',function(a,X){X.M.st(T.int)(V(a,0),0);return 0});
lib('sigfillset','i',function(a,X){X.M.st(T.int)(V(a,0),-1);return 0});
lib('sigaddset','i',function(a,X){var s=setArg(a,X);if(!s)return -1;X.M.st(T.int)(V(a,0),X.M.ld(T.uint)(V(a,0))|sbit(s));return 0});
lib('sigdelset','i',function(a,X){var s=setArg(a,X);if(!s)return -1;X.M.st(T.int)(V(a,0),X.M.ld(T.uint)(V(a,0))&~sbit(s));return 0});
lib('sigismember','i',function(a,X){var s=setArg(a,X);if(!s)return -1;return X.M.ld(T.uint)(V(a,0))&sbit(s)?1:0});
lib('raise','i',function*(a,X){var s=V(a,0)|0;if(s<0||s>32){X.errno=22;return -1}if(s)yield* X.deliver(s);return 0},true);
/* kill(2): this process, a child or another of the program's (0 and -1: all of them, -pgrp the group), signalled; one that has ended and
   waits to be reaped takes it and nothing happens; anyone else ESRCH. A process asleep that a signal wakes runs next (SVR3 os/sig.c psignal,
   os/slp.c setrun: its kernel priority is better than the sender's) */
lib('kill','i',function*(a,X){var pid=V(a,0)|0,s=V(a,1)|0;if(s<0||s>32){X.errno=22;return -1}var r=X.sendSig(pid,s);if(r<0){X.errno=3;return -1}if(r&1&&s)yield* X.deliver(s);if(r&2)yield {resched:true};return 0},true);
/* alarm(2): SIGALRM after so many seconds, what was left of the last one given back; pause(2): until a caught signal, then -1 with EINTR.
   sleep(3C), alarm and pause underneath: what is left unslept when a caught signal (or an earlier alarm) ends it */
var SKEW=0; /* the time skipped for the running program's orphans while they all sleep (run's slice sets it to that program's own) */
function clockMs(){return (typeof performance!=='undefined'&&performance.now?performance.now():Date.now())+SKEW} /* the time alarms and sleeps run by: the machine's own */
function alarmLeft(X){return X.alarmAt?Math.max(1,Math.ceil((X.alarmAt-clockMs())/1000)):0}
lib('alarm','i',function(a,X){var left=alarmLeft(X),n=V(a,0)>>>0;X.alarmAt=n?clockMs()+n*1000:0;return left});
lib('pause','i',function*(a,X){return yield* sigWait(X)},true);
lib('sleep','i',function*(a,X){var n=V(a,0)>>>0;if(!n)return 0;var end=clockMs()+n*1000;X.woke=false;
  while(!X.woke&&clockMs()<end)yield {block:function(){return clockMs()>=end},until:end};
  return X.woke?Math.max(0,Math.ceil((end-clockMs())/1000)):0},true);
/* setjmp(3C) and longjmp: setjmp.s keeps the caller's stack pointer and return address (words 2 and 3 of the jmp_buf); longjmp returns from
   that setjmp again, with its value, 1 for 0. The call itself is the program's (build: callx), these only for a call through a pointer.
   <setjmp.h>'s _sigsetjmp (sigsetjmp) and BSDsetjmp (setjmp under _BSD_SIGNALS) as setjmp: libc.a has them. In libc.a, setjmp and longjmp
   keep no signal mask; _sigsetjmp(env, savemask) and BSDsetjmp (savemask 1) call _sigstat_save first, and siglongjmp and BSDlongjmp
   _sigstat_restore, which keep and give back the mask (X.sjm; unverified (source): under qemu-irix both return -1); siglongjmp lets go
   what the old mask does not hold before it jumps */
lib('setjmp _setjmp _sigsetjmp BSDsetjmp','i',function(){return 0});
lib('longjmp _longjmp','v',function(a,X){X.longjmp(V(a,0),V(a,1)|0)});
lib('siglongjmp BSDlongjmp','v',function*(a,X){var m=X.sjm[V(a,0)];if(m!==undefined){X.hold=m;yield* X.unheld()}X.longjmp(V(a,0),V(a,1)|0)},true);
/* getopt(3C), System V's (libc-port gen/getopt.c): its messages written to file 2 as "argv0: illegal option -- c" and
   "argv0: option requires an argument -- c" unless opterr is 0; optopt the option letter each time, optarg left as it was after an error */
lib('getopt','i',function(a,X){
  var M=X.M,argc=V(a,0)|0,argv=V(a,1),opts=M.str(V(a,2)),ip=X.dataAt('optind'),I=M.ld(T.int);
  function arg(i){return M.ld(T.uint)(argv+4*i)}
  function err(s,c){if(I(X.dataAt('opterr')))X.wout(2,M.str(arg(0))+s+String.fromCharCode(c)+'\n')}
  var oi=I(ip),sp=X.optsp||1;
  if(sp===1){if(oi>=argc||M.L8(arg(oi))!==45||!M.L8(arg(oi)+1))return -1;if(M.str(arg(oi))==='--'){M.st(T.int)(ip,oi+1);return -1}}
  var c=M.L8(arg(oi)+sp),k=c?opts.indexOf(String.fromCharCode(c)):-1;M.st(T.int)(X.dataAt('optopt'),c);
  if(c===58||k<0){err(': illegal option -- ',c);if(!M.L8(arg(oi)+ ++sp)){M.st(T.int)(ip,oi+1);sp=1}X.optsp=sp;return 63}
  if(opts.charAt(k+1)===':'){
    if(M.L8(arg(oi)+sp+1)){M.st(T.uint)(X.dataAt('optarg'),arg(oi)+sp+1);M.st(T.int)(ip,oi+1)}
    else if(oi+1>=argc){M.st(T.int)(ip,oi+1);err(': option requires an argument -- ',c);X.optsp=1;return 63}
    else{M.st(T.uint)(X.dataAt('optarg'),arg(oi+1));M.st(T.int)(ip,oi+2)}
    X.optsp=1;
  }else{if(!M.L8(arg(oi)+ ++sp)){sp=1;M.st(T.int)(ip,oi+1)}X.optsp=sp;M.st(T.uint)(X.dataAt('optarg'),0)}
  return c;
});
/* the system calls on file descriptors: 0, 1 and 2, the files open(2) and creat(2) open (the lowest free number, as fopen's streams take theirs),
   dup(2) and dup2 sharing the offset. read and write go to the file there and then; stdio's own buffers are its own (a stream that has read
   has its whole small file in its buffer: the descriptor is at its end) */
function fdOf(X,fd){return fd>=0&&fd<20?X.fds[fd]:undefined}
function openFd(a,X,fl){
  var path=P.norm(pathIn(X,X.M.str(V(a,0)))),acc=fl&3,n=P.find(path),fd=X.freeFd();
  if(fd<0){X.errno=24;return -1}
  if(n&&(fl&0x500)===0x500){X.errno=17;return -1}
  if(!n&&!(fl&0x100)){X.errno=2;return -1}
  if(n&&n.type==='d'){if(acc){X.errno=21;return -1}X.fds[fd]={o:{name:path,pos:0,rd:true,dir:true}};return fd}
  if(n&&(P.unread(n).prot||acc!==1&&!P.may(n,'r'))){X.errno=13;return -1}
  if(!n||fl&0x200&&acc){if(!P.writeFile(path,[],false)){X.errno=n?13:P.find(P.dirOf(P.norm(path)))?13:2;return -1}}
  else if(acc&&!P.may(n,'w')){X.errno=13;return -1}
  X.fds[fd]={o:{name:path,pos:0,rd:acc!==1,wr:acc!==0,app:!!(fl&8)}};return fd;
}
lib('open','i',function(a,X){return openFd(a,X,V(a,1)|0)});
lib('creat','i',function(a,X){return openFd(a,X,0x301)}); /* O_WRONLY|O_CREAT|O_TRUNC */
/* close: a pipe's end goes when no descriptor (here or in another process) has it.
   dup and dup2 onto 0, 1 or 2 put stdin's, stdout's or stderr's stdio on what the descriptor is (X.stdMap) */
lib('close','i',function*(a,X){var fd=V(a,0)|0;if(!fdOf(X,fd)){X.errno=9;return -1}X.closeFd(fd);return 0},true);
lib('dup','i',function(a,X){var d=fdOf(X,V(a,0)|0),fd=X.freeFd();if(!d){X.errno=9;return -1}if(fd<0){X.errno=24;return -1}X.fds[fd]=d;X.pipeRef(d,1);X.stdMap(fd);return fd});
lib('dup2','i',function*(a,X){var d=fdOf(X,V(a,0)|0),to=V(a,1)|0;if(!d||to<0||to>=20){X.errno=9;return -1}if(X.fds[to]===d)return to;if(X.fds[to])X.closeFd(to);X.fds[to]=d;X.pipeRef(d,1);X.stdMap(to);return to},true);
/* pipe(2): fd[0] reads, fd[1] writes, a pipe holding PIPSIZ (10240) bytes (SVR3 fs/s5/s5rdwri.c, readi and writei for a FIFO). read gives
   what is there, up to what was asked; with nothing there it sleeps while anyone may still write (another process runs; a caught signal
   ends the wait: EINTR), then gives 0. A write of PIPSIZ bytes or less goes in whole: it sleeps until there is room for all of it; a longer
   one puts in what fits and sleeps for the rest. With no one left to read: SIGPIPE, EPIPE when it is caught or ignored. A reader or writer
   woken by the other does not run at once: the one that woke it goes on (curpri = PPIPE before the wakeup) */
function* pipeRead(X,d,n){
  if(d.w){X.errno=9;return null}
  X.woke=false;var p=d.p;
  for(;;){
    if(p.data.length){var s=p.data.slice(0,n);p.data=p.data.slice(s.length);return s}
    if(!p.writers)return '';
    yield {block:function(){return p.data.length>0||!p.writers}};if(X.woke){X.errno=4;return null}
  }
}
function* pipeWrite(X,p,s){
  var done=0;X.woke=false;
  for(;;){
    if(!p.readers){yield* X.deliver(13);X.errno=32;return -1}
    var rest=s.length-done,room=PIPSIZ-p.data.length;
    if(p.sink||rest<=room){p.data+=s.slice(done);return s.length} /* sink: a reader that takes it all at once (an exec waiting for its input) */
    if(rest>PIPSIZ&&room>0){p.data+=s.slice(done,done+room);done+=room;continue}
    var need=rest>PIPSIZ?1:rest;
    yield {block:function(){return !p.readers||p.data.length+need<=PIPSIZ}};
    if(X.woke){if(done)return done;X.errno=4;return -1} /* unverified (source): what a signal leaves of a part-written long write */
  }
}
lib('pipe','i',function(a,X){
  var r=X.freeFd();if(r<0){X.errno=24;return -1}X.fds[r]={};var w=X.freeFd();delete X.fds[r];if(w<0){X.errno=24;return -1}
  var p={data:'',readers:1,writers:1};X.fds[r]={p:p,w:false};X.fds[w]={p:p,w:true};X.M.st(T.int)(V(a,0),r);X.M.st(T.int)(V(a,0)+4,w);return 0;
});
lib('read','i',function*(a,X){
  var d=fdOf(X,V(a,0)|0),b=V(a,1),n=V(a,2)>>>0,s;
  if(d&&d.p&&!d.f){s=yield* pipeRead(X,d,n);if(s===null)return -1;X.M.put(b,s,false);return s.length}
  if(!d||d.o&&!d.o.rd||d.std>0||d.f&&!d.f.rd){X.errno=9;return -1}
  if(d.o&&d.o.dir){X.errno=21;return -1}
  if(d.std===0){s=yield* X.rawIn(n);if(s===null){X.errno=4;return -1}}
  else if(d.f){var f=d.f;if(f.filled)s='';else{s=f.buf.slice(0,n);f.buf=f.buf.slice(s.length)}} /* under a stream: before stdio has read, from where it is */
  else{var t=X.fileStr(d.o.name);s=t.slice(d.o.pos,d.o.pos+n);d.o.pos+=s.length}
  X.M.put(b,s,false);return s.length;
},true);
lib('write','i',function*(a,X){
  var d=fdOf(X,V(a,0)|0),b=V(a,1),n=V(a,2)>>>0,s='';
  if(d&&d.p){if(!d.w){X.errno=9;return -1}if(!d.p.readers){yield* X.deliver(13);X.errno=32;return -1}}
  else if(!d||d.o&&!d.o.wr||d.std===0||d.f&&!d.f.wr){X.errno=9;return -1}
  for(var i=0;i<n;i++)s+=String.fromCharCode(X.M.L8(b+i));
  if(d.p)return yield* pipeWrite(X,d.p,s);
  if(d.std)X.wout(d.std,s);
  else if(d.f){if(!X.fout(d.a,s,'w'))return -1} /* past what the file holds: ENOSPC (fout) */
  else{ /* the file: a gap before where it writes filled with zero bytes; what goes past FMAX does not fit: what does is written (the count),
           none of it -1 and ENOSPC, as on a full disk; the engine refusing it (the file made read-only since): -1, ENOSPC too */
    var o=d.o,t=X.fileStr(o.name);if(o.app)o.pos=t.length;
    if(!n)return 0; /* nothing to write: 0, wherever the offset is */
    if(o.pos+s.length>FMAX){s=s.slice(0,Math.max(0,FMAX-o.pos));n=s.length;if(!n){X.errno=28;return -1}}
    if(o.pos>t.length)t+='\0'.repeat(o.pos-t.length);t=t.slice(0,o.pos)+s+t.slice(o.pos+s.length);
    if(!X.putStr(o.name,t)){X.errno=28;return -1}
    o.pos+=s.length;
  }
  return n;
},true);
lib('lseek','i',function(a,X){
  var d=fdOf(X,V(a,0)|0),off=V(a,1)|0,wh=V(a,2)|0;
  if(!d){X.errno=9;return -1}
  if(d.p){X.errno=29;return -1}
  if(d.std!==undefined){if(d.std===1&&X.piped||d.std===0&&X.pin){X.errno=29;return -1}return 0}
  if(d.f){var f=d.f,len=(f.wr?f.text:f.src).length;return f.filled||f.wr?len:len-f.buf.length}
  var o=d.o,to=wh===0?off:wh===1?o.pos+off:wh===2?(o.dir?0:X.fileStr(o.name).length)+off:-1;
  if(to<0){X.errno=22;return -1}
  o.pos=to;return to;
});
lib('access','i',function(a,X){
  var path=pathIn(X,X.M.str(V(a,0))),m=V(a,1)|0,n=P.find(path);
  if(m&~7){X.errno=22;return -1}
  if(!n){X.errno=2;return -1}
  if(m&4&&!P.may(n,'r')||m&2&&(n.prot||!P.may(n,'w'))||m&1&&!P.may(n,'x')){X.errno=13;return -1}
  return 0;
});
/* getenv and putenv (libc-port gen/getenv.c, putenv.c) on environ, the program's own: putenv puts the string itself there, replacing the
   entry whose name before its = is the same, or adding it at the end of a copy of the list; a name with no = is added and never found */
lib('getenv','p',function(a,X){
  var M=X.M,k=M.str(V(a,0)),p=M.ld(T.uint)(X.envAt());
  for(;p&&M.ld(T.uint)(p);p+=4){var e=M.ld(T.uint)(p),s=M.str(e);if(s.slice(0,k.length+1)===k+'=')return e+k.length+1;if(k.indexOf('=')>=0&&s.slice(0,k.indexOf('=')+1)===k.slice(0,k.indexOf('=')+1))return e+k.indexOf('=')+1}
  return 0;
});
lib('putenv','i',function(a,X){
  var M=X.M,ch=V(a,0),s=M.str(ch),at=X.envAt(),env=M.ld(T.uint)(at),n=0;
  for(;M.ld(T.uint)(env+4*n);n++){var e=M.str(M.ld(T.uint)(env+4*n)),i=0;while(i<e.length&&e.charAt(i)===s.charAt(i)&&e.charAt(i)!=='=')i++;if(i<e.length&&e.charAt(i)==='='&&s.charAt(i)==='='){M.st(T.uint)(env+4*n,ch);return 0}}
  var nv=M.malloc(4*(n+2));M.copy(nv,env,4*n);M.st(T.uint)(nv+4*n,ch);M.st(T.uint)(nv+4*n+4,0);if(X.envMine)M.free(env);X.envMine=true;M.st(T.uint)(at,nv);
  return 0;
});
/* system(3S): sh -c the command, its status as wait(2) gives it; system(NULL) 1. popen(3S): the command runs with its output read through
   the stream ("r"), or with what was written to it as its input when it is closed ("w"); pclose: its status, -1 for a stream popen did not open */
lib('system','i',function*(a,X){if(!V(a,0))return 1;return yield {sys:X.M.str(V(a,0))}},true);
lib('popen','p',function*(a,X){
  var cmd=X.M.str(V(a,0)),m=X.M.str(V(a,1));
  if(m!=='r'&&m!=='w'){X.errno=22;return 0}
  if(m==='w')return X.popen(cmd,null);
  var r=yield {cap:cmd,input:null};return X.popen(cmd,r);
},true);
lib('pclose','i',function*(a,X){
  var f=X.file(V(a,0));if(!f||!f.pcmd)return -1;
  var st=f.pst;X.fclose(V(a,0));
  if(f.wr){var r=yield {cap:f.pcmd,input:f.text?f.text.replace(/\n$/,'').split('\n'):[],show:true};st=r.st}
  return st;
},true);
/* qsort(3C), System V's (libc-port gen/qsort.c): its quicker sort, the program's comparison called in its order; not a stable sort */
lib('qsort','v',function*(a,X){
  var M=X.M,es=V(a,2)>>>0,fc=V(a,3);
  function* cmp(x,y){return (yield* X.callPtr(fc,[{v:x,t:ptr(T.void)},{v:y,t:ptr(T.void)}]))|0}
  function exc(i,j){for(var k=0;k<es;k++){var c=M.L8(i+k);M.S8(i+k,M.L8(j+k));M.S8(j+k,c)}}
  function texc(i,j,k){for(var n=0;n<es;n++){var c=M.L8(i+n);M.S8(i+n,M.L8(k+n));M.S8(k+n,M.L8(j+n));M.S8(j+n,c)}}
  function* qs1(a,l){
    for(;;){
      var n=l-a;if(n<=es)return;
      n=es*Math.floor(n/(2*es));
      var lp=a+n,hp=lp,i=a,j=l-es,c,top=true;
      for(;;){
        if(top&&i<lp){c=yield* cmp(i,lp);if(c===0){exc(i,lp-=es);continue}if(c<0){i+=es;continue}}
        top=true;
        if(j>hp){
          c=yield* cmp(hp,j);
          if(c===0){exc(hp+=es,j);top=false;continue}
          if(c>0){if(i===lp){texc(i,hp+=es,j);i=lp+=es;top=false;continue}exc(i,j);j-=es;i+=es;continue}
          j-=es;top=false;continue;
        }
        if(i===lp){if(lp-a>=l-hp){yield* qs1(hp+es,l);l=lp}else{yield* qs1(a,lp);a=hp+es}break}
        texc(j,lp-=es,i);j=hp-=es;
      }
    }
  }
  if(es)yield* qs1(V(a,0),V(a,0)+(V(a,1)>>>0)*es);
},true);
/* <ctype.h>'s is...(): ((_ctype + 1)[c] & mask), the class bits themselves (_U 1, _L 2, _N 4, _S 010, _P 020, _C 040, _B 0100, _X 0200).
   IRIX's table is ISO 8859-1's above 127: 128-159 control, 160 blank only, 161-191 punctuation, 192-223 upper, 224-255 lower case */
/* after the 257 class bytes the real _ctype goes on with its case table, (_ctype + 258)[c], each character's other case, then libc's
   strings "CHRCLASS" and "/lib/chrclass/": an is...() of 257 to 512 reads the case table, toupper and tolower of 256 on the bytes after it */
var CTAIL='\0\0CHRCLASS\0\0\0\0/lib/chrclass/';
function caseOf(i){return i<256?(i>=97&&i<=122||i>=224&&i<=254&&i!==247?i-32:i>=65&&i<=90||i>=192&&i<=222&&i!==215?i+32:i):i-256<CTAIL.length?CTAIL.charCodeAt(i-256):0}
function ctypeBits(c){
  if(c>256)return caseOf(c-257);
  if(c<0||c>255)return 0; /* EOF */
  if(c<32)return c>=9&&c<=13?40:32; if(c===32)return 72; /* _C, _S|_C; _S|_B */
  if(c>=48&&c<=57)return 132; if(c>=65&&c<=90)return c<=70?129:1; if(c>=97&&c<=122)return c<=102?130:2; /* _N|_X; _U, _L (with _X for A-F, a-f) */
  if(c<127)return 16; if(c<160)return 32; if(c===160)return 64; return c<192?16:c<224?1:2;
}
'isalpha isupper islower isdigit isxdigit isalnum isspace ispunct isprint isgraph iscntrl'.split(' ').forEach(function(n){
  var mask={isalpha:3,isupper:1,islower:2,isdigit:4,isxdigit:128,isalnum:7,isspace:8,ispunct:16,isprint:87,isgraph:23,iscntrl:32}[n];
  lib(n,'i',function(a,X){var c=V(a,0);return X.ascii&&c>127&&c<256?0:ctypeBits(c)&mask}); /* after setlocale(LC_CTYPE, "C"): /lib/chrclass/ascii, nothing past 127 */
});
lib('isascii','i',function(a){var c=V(a,0);return c>=0&&c<128?1:0});
lib('toupper','i',function(a,X){var c=V(a,0);if(X.ascii&&c>127&&c<256)return c;return c>255?(ctypeBits(c)&2?caseOf(c):c):c>=97&&c<=122||c>=224&&c<=254&&c!==247?c-32:c}); /* the ISO 8859-1 letters too, not the multiply and divide signs */
lib('tolower','i',function(a,X){var c=V(a,0);if(X.ascii&&c>127&&c<256)return c;return c>255?(ctypeBits(c)&1?caseOf(c):c):c>=65&&c<=90||c>=192&&c<=222&&c!==215?c+32:c});
lib('toascii','i',function(a){return V(a,0)&127});
var MF={sqrt:Math.sqrt,exp:Math.exp,log:Math.log,log10:Math.log10,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,floor:Math.floor,ceil:Math.ceil,fabs:Math.abs};
Object.keys(MF).forEach(function(n){lib(n,'d',function(a){return MF[n](V(a,0))})});
lib('pow','d',function(a){return Math.pow(V(a,0),V(a,1))});
lib('atan2','d',function(a){return Math.atan2(V(a,0),V(a,1))});
lib('fmod','d',function(a){return V(a,0)%V(a,1)});
lib('hypot','d',function(a){return Math.hypot(V(a,0),V(a,1))});
lib('ldexp','d',function(a){return V(a,0)*Math.pow(2,V(a,1))});
lib('time','i',function(a,X){var t=Math.floor(P.now().getTime()/1000);if(V(a,0))X.M.st(T.int)(V(a,0),t);return t});
lib('clock','i',function(a,X){return Math.floor((Date.now()-X.t0)*1000)});
lib('ctime','p',function(a,X){var s=asc(tmOf(new Date(X.M.ld(T.int)(V(a,0))*1000),false));if(!X.ctbuf)X.ctbuf=X.M.malloc(32);X.M.put(X.ctbuf,s);return X.ctbuf}); /* asctime(localtime(clock)) */
lib('getpid','i',function(a,X){return X.pid});
lib('getppid','i',function(a,X){return X.ppid||244});
lib('getuid geteuid','i',function(){var r=P.colonRows('/etc/passwd').filter(function(x){return x[0]===(P.isRoot()?'root':P.st.user)})[0];return r?+r[2]:1001});
lib('getgid','i',function(){return 20});
lib('getlogin','p',function(a,X){var p=X.M.malloc(9);X.M.put(p,P.st.user.slice(0,8));return p});
lib('isatty','i',function(a,X){var f=V(a,0);return f===0?(X.IN?0:1):f===1?(X.piped?0:1):1});
lib('unlink remove','i',function(a,X){var n=pathIn(X,X.M.str(V(a,0))),x=P.find(n);if(!x||x.type==='d'){X.errno=2;return -1}if(x.hard>1)x.hard--;P.unlink(P.norm(n));return 0});
lib('rename','i',function(a,X){
  var f=P.norm(pathIn(X,X.M.str(V(a,0)))),t=P.norm(pathIn(X,X.M.str(V(a,1)))),n=P.find(f,true),up=P.find(P.dirOf(t)),there=P.find(t,true),nm=t.split('/').pop();
  if(!n||!up||up.type!=='d'){X.errno=2;return -1}
  if(n.prot||!P.canWrite(f)||!P.canWrite(t)){X.errno=13;return -1}
  if(there&&there.type==='d'&&n.type!=='d'){X.errno=21;return -1}
  if(there===n)return 0;
  if(n.type==='d'){ /* a directory: not into itself or one under it (EINVAL), not onto a file (ENOTDIR) or onto a directory with entries
    (EEXIST); nothing is moved. 4.3BSD's rename(2) and POSIX.1 (EEXIST or ENOTEMPTY; IRIX 4.0.5's <errno.h> has both); unverified (source):
    IRIX's own rename(2) page is not among those here, and under qemu-irix the answers are the host's */
    for(var p=up,k=0;p&&k<256;p=p.parent,k++){if(p===n){X.errno=22;return -1}if(!p.parent||p.parent===p)break}
    if(there&&there.type!=='d'){X.errno=20;return -1}
    if(there&&Object.keys(there.kids||{}).length){X.errno=17;return -1}
  }
  var was=P.pathOf(n);P.unlink(f);if(there)P.unlink(t);up.kids[nm]=n;
  if(f===was){n.name=nm;n.parent=up;P.moved(was,t)}
  return 0;
});
/* the time functions: localtime and gmtime fill one static struct tm (nine ints), asctime writes into ctime's buffer */
var WDAY='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),MONTH='January February March April May June July August September October November December'.split(' ');
function tmOf(d,utc){ /* IRIX 4.0.5's libc takes a year divisible by 100 as no leap year: from March 2000 its dates are a day ahead */
  var Y=d.getFullYear(),dst=utc?0:d.getTimezoneOffset()<Math.max(new Date(Y,0,1).getTimezoneOffset(),new Date(Y,6,1).getTimezoneOffset())?1:0;
  var s=Math.floor(d.getTime()/1000)-(utc?0:d.getTimezoneOffset()*60),days=Math.floor(s/86400),r=s-days*86400,wd=((days+4)%7+7)%7,y=1970;
  function yl(y){return y%4===0&&y%100!==0?366:365}
  while(days<0){y--;days+=yl(y)}
  while(days>=yl(y)){days-=yl(y);y++}
  var yd=days,m=0,ML=[31,yl(y)-337,31,30,31,30,31,31,30,31,30,31];
  while(days>=ML[m]){days-=ML[m];m++}
  return [r%60,Math.floor(r/60)%60,Math.floor(r/3600),days+1,m,y-1900,wd,yd,dst];
}
function tmPut(X,p,t){t.forEach(function(x,i){X.M.st(T.int)(p+4*i,x)});return p}
function tmGet(X,p){var t=[];for(var i=0;i<9;i++)t.push(X.M.ld(T.int)(p+4*i));return t}
function tmBuf(X){return X.tmbuf||(X.tmbuf=X.M.malloc(36))}
function p2(n){return (n<10?'0':'')+n}
function asc(t){return (WDAY[t[6]]||'???').slice(0,3)+' '+(MONTH[t[4]]||'???').slice(0,3)+' '+String(t[3]).padStart(2)+' '+p2(t[2])+':'+p2(t[1])+':'+p2(t[0])+' '+(1900+t[5])+'\n'}
function zoneName(t){ /* the zone's own name for standard or summer time, the year's January and July */
  var y=1900+t[5],J=new Date(y,0,1),L=new Date(y,6,1),sum=J.getTimezoneOffset()>L.getTimezoneOffset()?L:J,win=sum===L?J:L;
  return P.irixZone(t[8]>0?sum:win)||P.tz(); /* fs.js */
}
function strftime(fmt,t){ /* %y is '0' plus the tens of tm_year: ":1" in 2001; what it does not know is left as it is */
  function f(c){switch(c){
    case 'a':return (WDAY[t[6]]||'').slice(0,3);case 'A':return WDAY[t[6]]||'';case 'b':case 'h':return (MONTH[t[4]]||'').slice(0,3);case 'B':return MONTH[t[4]]||'';
    case 'c':return f('a')+' '+f('b')+' '+f('e')+' '+f('T')+' '+f('Z')+' '+f('Y');case 'd':return p2(t[3]);case 'D':case 'x':return f('m')+'/'+f('d')+'/'+f('y');
    case 'e':return String(t[3]).padStart(2);case 'H':return p2(t[2]);case 'I':return p2(t[2]%12||12);case 'j':return String(t[7]+1).padStart(3,'0');
    case 'm':return p2(t[4]+1);case 'M':return p2(t[1]);case 'n':return '\n';case 'p':return t[2]<12?'AM':'PM';case 'r':return f('I')+':'+f('M')+':'+f('S')+' '+f('p');
    case 'R':return f('H')+':'+f('M');case 'S':return p2(t[0]);case 't':return '\t';case 'T':case 'X':return f('H')+':'+f('M')+':'+f('S');
    case 'U':return p2(Math.floor((t[7]+7-t[6])/7));case 'w':return String(t[6]);case 'W':return p2(Math.floor((t[7]+7-(t[6]+6)%7)/7));
    case 'y':return String.fromCharCode(48+Math.floor(t[5]/10))+t[5]%10;case 'Y':return String(1900+t[5]);case 'Z':return zoneName(t);case '%':return '%';
  }return '%'+c}
  return fmt.replace(/%([\s\S]?)/g,function(x,c){return c?f(c):x});
}
lib('localtime','p',function(a,X){return tmPut(X,tmBuf(X),tmOf(new Date(X.M.ld(T.int)(V(a,0))*1000),false))});
lib('gmtime','p',function(a,X){return tmPut(X,tmBuf(X),tmOf(new Date(X.M.ld(T.int)(V(a,0))*1000),true))});
lib('asctime','p',function(a,X){if(!X.ctbuf)X.ctbuf=X.M.malloc(32);X.M.put(X.ctbuf,asc(tmGet(X,V(a,0))));return X.ctbuf});
lib('mktime','i',function(a,X){var t=tmGet(X,V(a,0)),d=new Date(1900+t[5],t[4],t[3],t[2],t[1],t[0]);tmPut(X,V(a,0),tmOf(d,false));return Math.floor(d.getTime()/1000)});
lib('difftime','d',function(a){return V(a,0)-V(a,1)});
lib('strftime','i',function(a,X){var s=strftime(X.M.str(V(a,2)),tmGet(X,V(a,3)));if(s.length>=V(a,1))return 0;X.M.put(V(a,0),s);return s.length});
/* stdio */
lib('printf','i',function(a,X){var s=format(X.M.str(V(a,0)),fw(a),X.M);X.sout(s);return s.length});
lib('fprintf','i',function(a,X){var s=format(X.M.str(V(a,1)),fw(a,1),X.M);return X.fout(V(a,0),s)?s.length:-1});
lib('sprintf','i',function(a,X){var s=format(X.M.str(V(a,1)),fw(a,1),X.M);X.M.put(V(a,0),s);return s.length});
/* vprintf, vfprintf and vsprintf: the arguments from where a va_list points, a word at a time, doubles and long longs on an 8-byte boundary */
function memWords(M,ap){
  return {skip:function(n){ap+=4*n},word:function(){var v=M.ld(T.uint)(ap);ap+=4;return v},
    dbl:function(){ap=(ap+7)&~7;var v=M.ld(T.double)(ap);ap+=8;return v},ll:function(){ap=(ap+7)&~7;var v=M.ld(T.llong)(ap);ap+=8;return v}};
}
lib('vprintf','i',function(a,X){var s=format(X.M.str(V(a,0)),memWords(X.M,V(a,1)),X.M);X.sout(s);return s.length});
lib('vfprintf','i',function(a,X){var s=format(X.M.str(V(a,1)),memWords(X.M,V(a,2)),X.M);return X.fout(V(a,0),s)?s.length:-1});
lib('vsprintf','i',function(a,X){var s=format(X.M.str(V(a,1)),memWords(X.M,V(a,2)),X.M);X.M.put(V(a,0),s);return s.length});
function fw(a,n){var A=Words(a);A.skip(1+(n||0));if(n)A.skip(0);return A}
lib('puts','i',function(a,X){X.sout(X.M.str(V(a,0))+'\n');return 0});
lib('fputs','i',function(a,X){var s=X.M.str(V(a,0));return X.fout(V(a,1),s,'s')?s.length:-1}); /* the number of characters written */
lib('putchar','i',function(a,X){X.sout(String.fromCharCode(V(a,0)&255));return V(a,0)&255});
lib('putc fputc','i',function(a,X){return X.fout(V(a,1),String.fromCharCode(V(a,0)&255),'c')?V(a,0)&255:-1});
lib('getchar','i',function*(a,X){return yield* X.getc(X.iob(0))},true);
lib('getc fgetc','i',function*(a,X){return yield* X.getc(V(a,0))},true);
lib('ungetc','i',function(a,X){var f=X.file(V(a,1));if(!f||(V(a,0)|0)===-1)return -1;f.buf=String.fromCharCode(V(a,0)&255)+f.buf;f.eof=false;return V(a,0)&255});
lib('gets','p',function*(a,X){var s='',c;for(;;){c=yield* X.getc(X.iob(0));if(c<0||c===10)break;s+=String.fromCharCode(c)}if(c<0&&!s)return 0;X.M.put(V(a,0),s);return V(a,0)},true);
lib('fgets','p',function*(a,X){var s='',n=V(a,1),c=0;while(s.length<n-1){c=yield* X.getc(V(a,2));if(c<0)break;s+=String.fromCharCode(c);if(c===10)break}if(!s)return 0;X.M.put(V(a,0),s);return V(a,0)},true);
lib('scanf','i',function*(a,X){return yield* X.scan(X.iob(0),X.M.str(V(a,0)),fw(a))},true);
lib('fscanf','i',function*(a,X){return yield* X.scan(V(a,0),X.M.str(V(a,1)),fw(a,1))},true);
lib('sscanf','i',function*(a,X){var f={buf:X.M.str(V(a,0)),str:true,rd:true};return yield* X.scan(f,X.M.str(V(a,1)),fw(a,1))},true);
lib('fopen','p',function(a,X){return X.fopen(X.M.str(V(a,0)),X.M.str(V(a,1)))});
lib('fclose','i',function(a,X){return X.fclose(V(a,0))});
lib('fflush','i',function(a,X){X.flushAll(V(a,0));var f=V(a,0)&&X.file(V(a,0));if(f&&f.bad){delete f.bad;return -1}return 0});
lib('feof','i',function(a,X){var f=X.file(V(a,0));return f&&f.eof?16:0}); /* <stdio.h>'s ((p)->_flag & _IOEOF), _IOEOF 020 */
lib('ferror','i',function(){return 0}); /* _IOERR: a write on a stream opened for reading, or a read on one for writing, does not set it */
lib('clearerr','v',function(a,X){var f=X.file(V(a,0));if(f)f.eof=false});
/* fseek(3S) and ftell: where a stream has got to in its file. A seek that fails (EINVAL: whence not 0, 1 or 2, or a place before the start)
   leaves a stream that has been read at the end of what stdio had read, the whole of a file this small; past the end reads EOF, and a write
   there fills the gap with zero bytes; "a" writes at the end wherever it was put, but ftell counts on from where fseek put it. stdout into
   a pipe cannot seek (ESPIPE), and its ftell is -1 plus what its buffer holds; a terminal or /dev/null seeks to 0 */
function ftellOf(X,f){
  if(f.fd<3){if(f.fd===1&&X.piped){X.errno=29;return X.held()-1}return 0}
  if(f.at!==undefined)return f.at;
  if(f.lost)return f.text.length-BUFSZ;
  if(f.ap!==undefined)return f.ap;
  return (f.wr?f.text:f.src).length-f.buf.length;
}
function fseekTo(X,a,off,wh){
  var f=X.file(a);
  if(!f)throw new Sig(11,a);
  f.eof=false;delete f.rs;delete f.q;delete f.wrt;delete f.lost; /* what was put into the read buffer is lost (fseek.c) */
  if(f.fd<3){if(f.fd===1&&X.piped){X.errno=29;return -1}return 0}
  var to=wh===0?off:wh===1?ftellOf(X,f)+off:wh===2?(f.wr?f.text:f.src).length+off:-1;
  if(to<0){X.errno=22;if(!f.wr&&f.buf!==f.src)f.buf='';return -1}
  delete f.at;
  if(!f.wr){if(to>f.src.length)f.at=to;f.buf=f.src.slice(to);return 0}
  if(f.app){if(f.rd)f.buf=f.text.slice(to);else f.ap=to;return 0}
  if(to>f.text.length){f.at=to;f.buf='';return 0}
  f.ov=true;f.buf=f.text.slice(to);return 0; /* r+, w and w+: over the file from there */
}
lib('fseek','i',function(a,X){return fseekTo(X,V(a,0),V(a,1)|0,V(a,2)|0)});
lib('ftell','i',function(a,X){var f=X.file(V(a,0));if(!f)throw new Sig(11,V(a,0));return ftellOf(X,f)});
lib('rewind','v',function(a,X){fseekTo(X,V(a,0),0,0)});
lib('fgetpos','i',function(a,X){var f=X.file(V(a,0));if(!f)throw new Sig(11,V(a,0));var p=ftellOf(X,f);X.M.st(T.int)(V(a,1),p);return p===-1?-1:0});
lib('fsetpos','i',function(a,X){return fseekTo(X,V(a,0),X.M.ld(T.int)(V(a,1)),0)});
/* setbuf(stdout, NULL) and setvbuf(stdout, ...) with _IONBF or _IOLBF: what it writes into a pipe goes as it is written; _IOFBF holds even a
   terminal's lines. Both set stdio's pointer back to the start of its buffer: what it held and had not written is lost (the real one into a
   pipe or a file; libc-port setbuf.c, setvbuf.c). A type it does not know leaves it fully buffered, with what it held. A size below 0 with
   _IOFBF or _IOLBF (size_t here, so a huge one) gives 0, and the next write to the stream, or setvbuf on it again, is a Segmentation
   fault (the real one under qemu-irix) */
lib('setvbuf','i',function(a,X){var t=V(a,2),o=V(a,0)===X.iob(1);if(X.badbuf[V(a,0)])throw new Sig(11);if(o){X.lbuf=X.nbf=false;X.fbf=true}if(t!==0&&t!==4&&t!==64)return -1;if(o){X.drop();X.lbuf=t!==0;X.fbf=t===0;X.nbf=t===4}if(t!==4&&(V(a,3)|0)<0)X.badbuf[V(a,0)]=true;return 0});
lib('setbuf','v',function(a,X){if(V(a,0)===X.iob(1)){X.drop();X.lbuf=X.nbf=!V(a,1);X.fbf=false}}); /* a buffer of its own: a terminal's line-buffered still */
lib('fileno','i',function(a,X){var f=X.file(V(a,0));return f?f.fd:-1});
lib('fread','i',function*(a,X){var n=V(a,1)*V(a,2),k=0;for(;k<n;k++){var c=yield* X.getc(V(a,3));if(c<0)break;X.M.S8(V(a,0)+k,c)}return V(a,1)?Math.floor(k/V(a,1)):0},true);
lib('fwrite','i',function(a,X){var s='';for(var k=0;k<V(a,1)*V(a,2);k++)s+=String.fromCharCode(X.M.L8(V(a,0)+k));return X.fout(V(a,3),s)?V(a,2):0}); /* past what the file holds (fout): none of it */
lib('perror','v',function(a,X){var s=V(a,0)?X.M.str(V(a,0)):'';X.err((s?s+': ':'')+(errText(X.errno)||'Unknown error')+'\n')});
/* ---------- more of libc.a: strings and memory, numbers, the random number generators, searching, locales ---------- */
/* strcasecmp and strncasecmp: the difference of the first two characters that differ once lower case, ISO 8859-1's letters too, as
   tolower() makes them ("\311" and "\351" alike; "[" and "{" -32); bcopy (overlapping), bzero, bcmp (1 or 0), ffs (ffs(0) -1),
   memccpy, swab (whole pairs only). The real ones under qemu-irix (realout p1) */
function lowc(c){return c>=65&&c<=90||c>=192&&c<=222&&c!==215?c+32:c}
function casecmp(X,p,q,n){for(var i=0;n===undefined||i<n;i++){var a=lowc(X.M.L8(p+i)),b=lowc(X.M.L8(q+i));if(a!==b||!a)return a-b}return 0}
lib('strcasecmp','i',function(a,X){return casecmp(X,V(a,0),V(a,1))});
lib('strncasecmp','i',function(a,X){return casecmp(X,V(a,0),V(a,1),V(a,2)>>>0)});
lib('bcopy','v',function(a,X){X.M.copy(V(a,1),V(a,0),V(a,2)>>>0)});
lib('bzero','v',function(a,X){for(var i=0;i<V(a,1)>>>0;i++)X.M.S8(V(a,0)+i,0)});
lib('bcmp','i',function(a,X){for(var i=0;i<V(a,2)>>>0;i++)if(X.M.L8(V(a,0)+i)!==X.M.L8(V(a,1)+i))return 1;return 0});
lib('ffs','i',function(a){var v=V(a,0)>>>0,i=1;if(!v)return -1;while(!(v&1)){v>>>=1;i++}return i});
lib('memccpy','p',function(a,X){var d=V(a,0),s=V(a,1),c=V(a,2)&255;for(var i=0;i<V(a,3)>>>0;i++){var b=X.M.L8(s+i);X.M.S8(d+i,b);if(b===c)return d+i+1}return 0});
lib('swab','v',function(a,X){var s=V(a,0),d=V(a,1),n=(V(a,2)|0)>>1;for(var i=0;i<n;i++){var x=X.M.L8(s+2*i),y=X.M.L8(s+2*i+1);X.M.S8(d+2*i,y);X.M.S8(d+2*i+1,x)}});
/* div and ldiv: the quotient toward 0, the remainder with the dividend's sign, in a struct the caller copies */
lib('div ldiv','p',function(a,X){var x=V(a,0)|0,y=V(a,1)|0;if(!y)throw new Sig(8);var b=X.divb||(X.divb=X.M.malloc(8));X.M.st(T.int)(b,(x/y)|0);X.M.st(T.int)(b+4,x%y);return b});
/* frexp and modf; ecvt, fcvt and gcvt (SVR3's, one static buffer for ecvt and fcvt): ecvt's digits rounded to ndigit, 0 as ndigit zeros and
   its point 0; fcvt's to ndigit places after the point, none at all when even the first rounds away (fcvt(0.001, 2): "" and -2); gcvt as
   %.*g (realout p1) */
lib('frexp','d',function(a,X){var d=V(a,0),e=0;if(d!==0&&isFinite(d)){e=Math.floor(Math.log2(Math.abs(d)))+1;d/=Math.pow(2,e);if(Math.abs(d)>=1){d/=2;e++}else if(Math.abs(d)<0.5){d*=2;e--}}X.M.st(T.int)(V(a,1),e);return d});
lib('modf','d',function(a,X){var d=V(a,0),ip=d<0?Math.ceil(d):Math.floor(d);X.M.st(T.double)(V(a,1),ip);return d-ip});
function cvtDigits(d,nd,f){
  var neg=d<0||d===0&&1/d<0,s,dp;d=Math.abs(d);
  if(d===0||!isFinite(d)){s='0'.repeat(Math.max(0,Math.min(nd,100)));dp=0}
  else{
    var e=+d.toExponential(20).split('e')[1],n=Math.min(f?e+1+nd:nd,100);dp=e+1;
    if(n<=0){s='';if(n===0&&+d.toExponential(0).charAt(0)>=5){s='1';dp++}}
    else{var t=d.toExponential(n-1).split('e');s=t[0].replace('.','');if(+t[1]>e){dp++;if(f)s+='0'}}
  }
  return {s:s,dp:dp,neg:neg};
}
function cvtLib(f){return function(a,X){var r=cvtDigits(V(a,0),V(a,1)|0,f),b=X.cvtb||(X.cvtb=X.M.malloc(360));X.M.put(b,r.s);X.M.st(T.int)(V(a,2),r.dp);X.M.st(T.int)(V(a,3),r.neg?1:0);return b}}
lib('ecvt','p',cvtLib(false));lib('fcvt','p',cvtLib(true));
lib('gcvt','p',function(a,X){X.M.put(V(a,2),fnum(V(a,0),'g',Math.max(1,V(a,1)|0),''));return V(a,2)});
/* l64a and a64l: base 64 in "./0-9A-Za-z", the low six bits first, l64a into one static buffer */
var B64='./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
lib('l64a','p',function(a,X){var v=V(a,0)>>>0,s='';while(v&&s.length<6){s+=B64.charAt(v&63);v>>>=6}var b=X.l64b||(X.l64b=X.M.malloc(8));X.M.put(b,s);return b});
lib('a64l','i',function(a,X){var s=X.M.str(V(a,0)),v=0;for(var i=0;i<6&&i<s.length;i++){var k=B64.indexOf(s.charAt(i));if(k<0)break;v+=k*Math.pow(64,i)}return v|0});
/* random(3B), 4.3BSD's: an additive feedback generator over 31 longs (TYPE_3), or initstate's 7, 15 or 63, or for 8 to 31 bytes of state
   rand's own LCG (TYPE_0); the table it starts with is srandom(1)'s, and srandom's state is run on 10 times its length. initstate
   gives back the old state, setstate switches back to one (realout p2) */
function rndState(n){var o={type:n<32?0:n<64?1:n<128?2:n<256?3:4};o.deg=[1,7,15,31,63][o.type];o.sep=[0,3,1,3,1][o.type];o.st=new Array(o.deg).fill(0);o.f=o.sep;o.r=0;return o}
function rndNext(o){
  if(!o.type){o.st[0]=(Math.imul(o.st[0],1103515245)+12345)&0x7fffffff;return o.st[0]}
  o.st[o.f]=(o.st[o.f]+o.st[o.r])|0;var i=(o.st[o.f]>>>1)&0x7fffffff;
  if(++o.f>=o.deg){o.f=0;++o.r}else if(++o.r>=o.deg)o.r=0;
  return i;
}
function rndSeed(o,x){o.st[0]=x|0;if(!o.type)return;for(var i=1;i<o.deg;i++)o.st[i]=(Math.imul(1103515245,o.st[i-1])+12345)|0;o.f=o.sep;o.r=0;for(i=0;i<10*o.deg;i++)rndNext(o)}
function rndOf(X){if(!X.rnd){X.rnd=rndState(128);rndSeed(X.rnd,1);X.rnd.addr=X.M.malloc(128);X.rnds={};X.rnds[X.rnd.addr]=X.rnd}return X.rnd}
lib('random','i',function(a,X){return rndNext(rndOf(X))});
lib('srandom','i',function(a,X){rndSeed(rndOf(X),V(a,0)|0);return 0});
lib('initstate','p',function(a,X){var n=V(a,2)>>>0,old=rndOf(X).addr;if(n<8){X.err('initstate: not enough state ('+n+' bytes); ignored.\n');return 0}
  var r=rndState(n);r.addr=V(a,1);X.rnds[r.addr]=r;X.rnd=r;rndSeed(r,V(a,0)|0);return old});
lib('setstate','p',function(a,X){var old=rndOf(X).addr,r=X.rnds[V(a,0)];if(r)X.rnd=r;return old});
/* drand48 and its family: the 48-bit LCG, a 0x5DEECE66D, c 11, starting at 0x1234ABCD330E; srand48 puts its seed above 0x330E;
   erand48, nrand48 and jrand48 work on the caller's three shorts; seed48 gives back the old ones in a static array (realout p2) */
function d48(X){return X.d48||(X.d48={x:0x1234ABCD330En,a:0x5DEECE66Dn,c:0xBn})}
function d48step(X,x){var g=d48(X);return (g.a*x+g.c)&0xFFFFFFFFFFFFn}
function d48get(X,p){var ld=X.M.ld(T.ushort);return BigInt(ld(p))|BigInt(ld(p+2))<<16n|BigInt(ld(p+4))<<32n}
function d48put(X,p,x){var st=X.M.st(T.ushort);st(p,Number(x&0xFFFFn));st(p+2,Number(x>>16n&0xFFFFn));st(p+4,Number(x>>32n))}
function d48own(X){var g=d48(X);g.x=d48step(X,g.x);return g.x}
function d48arr(X,p){var x=d48step(X,d48get(X,p));d48put(X,p,x);return x}
lib('drand48','d',function(a,X){return Number(d48own(X))/281474976710656});
lib('erand48','d',function(a,X){return Number(d48arr(X,V(a,0)))/281474976710656});
lib('lrand48','i',function(a,X){return Number(d48own(X)>>17n)});
lib('nrand48','i',function(a,X){return Number(d48arr(X,V(a,0))>>17n)});
lib('mrand48','i',function(a,X){return Number(BigInt.asIntN(32,d48own(X)>>16n))});
lib('jrand48','i',function(a,X){return Number(BigInt.asIntN(32,d48arr(X,V(a,0))>>16n))});
lib('srand48','v',function(a,X){var g=d48(X);g.x=BigInt(V(a,0)>>>0)<<16n|0x330En;g.a=0x5DEECE66Dn;g.c=0xBn});
lib('seed48','p',function(a,X){var g=d48(X),b=X.s48||(X.s48=X.M.malloc(8));d48put(X,b,g.x);g.x=d48get(X,V(a,0));g.a=0x5DEECE66Dn;g.c=0xBn;return b});
lib('lcong48','v',function(a,X){var g=d48(X),p=V(a,0);g.x=d48get(X,p);g.a=d48get(X,p+6);g.c=BigInt(X.M.ld(T.ushort)(p+12))});
/* crypt(3C): DES, its E table bent by the salt's twelve bits, 25 times over a block of zeros with the first eight characters (seven bits
   each) as the key; the result, two salt characters and eleven more, in a static buffer; a one-character salt is written twice (as
   4.3BSD's crypt.c does; realout p3) */
var DESF=(function(){
  var IP=[58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7],
  FP=[40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25],
  PC1C=[57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36],PC1D=[63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4],
  SH=[1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1],PC2C=[14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2],PC2D=[41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32],
  E0=[32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1],
  PP=[16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25],
  S=('14 4 13 1 2 15 11 8 3 10 6 12 5 9 0 7 0 15 7 4 14 2 13 1 10 6 12 11 9 5 3 8 4 1 14 8 13 6 2 11 15 12 9 7 3 10 5 0 15 12 8 2 4 9 1 7 5 11 3 14 10 0 6 13 '+
   '15 1 8 14 6 11 3 4 9 7 2 13 12 0 5 10 3 13 4 7 15 2 8 14 12 0 1 10 6 9 11 5 0 14 7 11 10 4 13 1 5 8 12 6 9 3 2 15 13 8 10 1 3 15 4 2 11 6 7 12 0 5 14 9 '+
   '10 0 9 14 6 3 15 5 1 13 12 7 11 4 2 8 13 7 0 9 3 4 6 10 2 8 5 14 12 11 15 1 13 6 4 9 8 15 3 0 11 1 2 12 5 10 14 7 1 10 13 0 6 9 8 7 4 15 14 3 11 5 2 12 '+
   '7 13 14 3 0 6 9 10 1 2 8 5 11 12 4 15 13 8 11 5 6 15 0 3 4 7 2 12 1 10 14 9 10 6 9 0 12 11 7 13 15 1 3 14 5 2 8 4 3 15 0 6 10 1 13 8 9 4 5 11 12 7 2 14 '+
   '2 12 4 1 7 10 11 6 8 5 3 15 13 0 14 9 14 11 2 12 4 7 13 1 5 0 15 10 3 9 8 6 4 2 1 11 10 13 7 8 15 9 12 5 6 3 0 14 11 8 12 7 1 14 2 13 6 15 0 9 10 4 5 3 '+
   '12 1 10 15 9 2 6 8 0 13 3 4 14 7 5 11 10 15 4 2 7 12 9 5 6 1 13 14 0 11 3 8 9 14 15 5 2 8 12 3 7 0 4 10 1 13 11 6 4 3 2 12 9 5 15 10 11 14 1 7 6 0 8 13 '+
   '4 11 2 14 15 0 8 13 3 12 9 7 5 10 6 1 13 0 11 7 4 9 1 10 14 3 5 12 2 15 8 6 1 4 11 13 12 3 7 14 10 15 6 8 0 5 9 2 6 11 13 8 1 4 10 7 9 5 0 15 14 2 3 12 '+
   '13 2 8 4 6 15 11 1 10 9 3 14 5 0 12 7 1 15 13 8 10 3 7 4 12 5 6 11 0 14 9 2 7 11 4 1 9 12 14 2 0 6 10 13 15 3 5 8 2 1 14 7 4 10 8 13 15 12 9 0 3 5 6 11').split(' ').map(Number);
  return function(pw,salt){
    var key=new Array(64).fill(0),i,j,k,t;
    for(i=0;i<8&&i<pw.length;i++){var c=pw.charCodeAt(i);for(j=0;j<7;j++)key[i*8+j]=(c>>(6-j))&1}
    var C=PC1C.map(function(x){return key[x-1]}),D=PC1D.map(function(x){return key[x-1]}),KS=[];
    for(i=0;i<16;i++){for(k=0;k<SH[i];k++){C.push(C.shift());D.push(D.shift())}KS.push(PC2C.map(function(x){return C[x-1]}).concat(PC2D.map(function(x){return D[x-29]})))}
    var E=E0.slice();
    for(i=0;i<2;i++){var s=salt.charCodeAt(i)||0,v=s>90?s-59:s>57?s-53:s-46;for(j=0;j<6;j++)if((v>>j)&1){t=E[6*i+j];E[6*i+j]=E[6*i+j+24];E[6*i+j+24]=t}}
    var blk=new Array(64).fill(0);
    for(var n=0;n<25;n++){
      var L=IP.slice(0,32).map(function(x){return blk[x-1]}),R=IP.slice(32).map(function(x){return blk[x-1]});
      for(i=0;i<16;i++){
        var K=KS[i],pre=E.map(function(x,q){return R[x-1]^K[q]}),f=[];
        for(j=0;j<8;j++){var sv=S[j*64+(pre[6*j]*2+pre[6*j+5])*16+pre[6*j+1]*8+pre[6*j+2]*4+pre[6*j+3]*2+pre[6*j+4]];for(k=0;k<4;k++)f.push((sv>>(3-k))&1)}
        var nr=PP.map(function(x,q){return L[q]^f[x-1]});L=R;R=nr;
      }
      var LR=R.concat(L);blk=FP.map(function(x){return LR[x-1]});
    }
    var o=salt.charAt(0)+(salt.charAt(1)||salt.charAt(0));
    for(i=0;i<11;i++){var c2=0;for(j=0;j<6;j++)c2=c2<<1|(blk[6*i+j]||0);c2+=46;if(c2>57)c2+=7;if(c2>90)c2+=6;o+=String.fromCharCode(c2)}
    return o;
  };
})();
lib('crypt','p',function(a,X){var b=X.crb||(X.crb=X.M.malloc(16));X.M.put(b,DESF(X.M.str(V(a,0)),X.M.str(V(a,1))));return b});
/* hsearch(3C): one table, hcreate's; an ENTER of a key already there gives the entry there, a full table NULL. tsearch, tfind, tdelete and
   twalk: SVR3's tree, unbalanced, each node the key, the left and the right (tdelete puts the right below in its place, or the leftmost
   of the right's left; it gives the parent back); lsearch adds what it does not find at the end (realout p3) */
lib('hcreate','i',function(a,X){X.htab={n:Math.max(1,V(a,0)>>>0),at:new Map()};return 1});
lib('hdestroy','v',function(a,X){X.htab=null});
lib('hsearch','p',function(a,X){
  var M=X.M,h=X.htab,e=V(a,0),k=M.ld(T.uint)(e),s=M.str(k);if(!h)return 0;
  if(h.at.has(s))return h.at.get(s);
  if((V(a,1)|0)!==1||h.at.size>=h.n)return 0;
  var p=M.malloc(8);M.st(T.uint)(p,k);M.st(T.uint)(p+4,M.ld(T.uint)(e+4));h.at.set(s,p);return p;
});
function* tcmp(X,f,k,n){return (yield* X.callPtr(f,[{v:k,t:ptr(T.void)},{v:X.M.ld(T.uint)(n),t:ptr(T.void)}]))|0}
function* tfindAt(X,key,rp,f){var L=X.M.ld(T.uint);while(L(rp)){var n=L(rp),c=yield* tcmp(X,f,key,n);if(!c)return {n:n,rp:rp};rp=n+(c<0?4:8)}return {n:0,rp:rp}}
lib('tsearch','p',function*(a,X){var M=X.M,rp=V(a,1);if(!rp)return 0;var r=yield* tfindAt(X,V(a,0),rp,V(a,2));if(r.n)return r.n;
  var q=M.malloc(12),st=M.st(T.uint);st(q,V(a,0));st(q+4,0);st(q+8,0);st(r.rp,q);return q},true);
lib('tfind','p',function*(a,X){if(!V(a,1))return 0;return (yield* tfindAt(X,V(a,0),V(a,1),V(a,2))).n},true);
lib('tdelete','p',function*(a,X){
  var M=X.M,L=M.ld(T.uint),St=M.st(T.uint),rp=V(a,1),p=1;
  if(!rp||!L(rp))return 0;
  for(;;){var c=yield* tcmp(X,V(a,2),V(a,0),L(rp));if(!c)break;p=L(rp);rp=p+(c<0?4:8);if(!L(rp))return 0}
  var d=L(rp),r=L(d+8),q=L(d+4);
  if(!q)q=r;
  else if(r){if(!L(r+4)){St(r+4,q);q=r}else{for(q=L(r+4);L(q+4);q=L(r+4))r=q;St(r+4,L(q+8));St(q+4,L(d+4));St(q+8,L(d+8))}}
  M.free(d);St(rp,q);return p;
},true);
lib('twalk','v',function*(a,X){
  var L=X.M.ld(T.uint),f=V(a,1);
  function* act(n,v,lv){yield* X.callPtr(f,[{v:n,t:ptr(T.void)},{v:v,t:T.int},{v:lv,t:T.int}])}
  function* walk(n,lv){var l=L(n+4),r=L(n+8);if(!l&&!r){yield* act(n,3,lv);return}yield* act(n,0,lv);if(l)yield* walk(l,lv+1);yield* act(n,1,lv);if(r)yield* walk(r,lv+1);yield* act(n,2,lv)}
  if(V(a,0)&&f)yield* walk(V(a,0),0);
},true);
function* lsearch(a,X,add){
  var M=X.M,key=V(a,0),base=V(a,1),np=V(a,2),w=V(a,3)>>>0,n=M.ld(T.uint)(np);
  for(var i=0;i<n;i++){var c=(yield* X.callPtr(V(a,4),[{v:key,t:ptr(T.void)},{v:base+i*w,t:ptr(T.void)}]))|0;if(!c)return base+i*w}
  if(!add)return 0;
  M.copy(base+n*w,key,w);M.st(T.uint)(np,n+1);return base+n*w;
}
lib('lsearch','p',function*(a,X){return yield* lsearch(a,X,true)},true);
lib('lfind','p',function*(a,X){return yield* lsearch(a,X,false)},true);
/* strcoll and strxfrm: the C locale's, strcmp and a copy; setlocale: the character class (LC_CTYPE) is ISO 8859-1's, "iso8859", at
   the start and for "", "C" (or "ascii", which it names "C") takes /lib/chrclass/ascii, where nothing past 127 is a letter or has a case;
   the other categories know only "C"; a name it has no file for, NULL. localeconv: the C locale's (realout p1; unverified (source) for
   setlocale with LANG set) */
lib('strcoll','i',function(a,X){return scmp(X.M.str(V(a,0)),X.M.str(V(a,1)))});
lib('strxfrm','i',function(a,X){var s=X.M.str(V(a,1));if(s.length<V(a,2)>>>0)X.M.put(V(a,0),s);return s.length});
lib('setlocale','p',function(a,X){
  var c=V(a,0)|0,M=X.M,nm=V(a,1)?M.str(V(a,1)):null,L=X.loc||(X.loc={ct:'iso8859'});
  if(c<1||c>6)return 0;
  if(nm!==null){
    var ct=nm===''?'iso8859':nm==='C'||nm==='ascii'?'C':nm==='iso8859'?'iso8859':null;
    if(ct===null||(c!==1&&c!==3&&ct!=='C'&&nm!==''))return 0;
    if(c===1||c===3){L.ct=ct;X.ascii=ct==='C'}
  }
  var r=c===1||c===3?L.ct:'C',b=X.locb||(X.locb=M.malloc(16));M.put(b,r);return b;
});
lib('localeconv','p',function(a,X){
  var M=X.M,b=X.lcb;if(b)return b;b=X.lcb=M.malloc(64);var dot=M.malloc(4),em=M.malloc(4);M.put(dot,'.');M.put(em,'');
  for(var i=0;i<10;i++)M.st(T.uint)(b+4*i,i?em:dot);for(var j=0;j<8;j++)M.S8(b+48+j,255);return b;
});
/* the multibyte characters: a byte each (MB_CUR_MAX 1, wchar_t an unsigned char) */
lib('mblen','i',function(a,X){var s=V(a,0);if(!s)return 0;if((V(a,1)|0)<1)return -1;return X.M.L8(s)?1:0});
lib('mbtowc','i',function(a,X){var s=V(a,1);if(!s)return 0;if((V(a,2)|0)<1)return -1;var c=X.M.L8(s);if(V(a,0))X.M.S8(V(a,0),c);return c?1:0});
lib('wctomb','i',function(a,X){if(!V(a,0))return 0;X.M.S8(V(a,0),V(a,1));return 1});
lib('mbstowcs wcstombs','i',function(a,X){var d=V(a,0),s=V(a,1),n=V(a,2)>>>0,i=0;for(;i<n;i++){var c=X.M.L8(s+i);if(d)X.M.S8(d+i,c);if(!c)return i}return i});
/* ---------- the file system from a program: stat, directories, its own current directory and umask ---------- */
/* a name as the program means it: from its own current directory, which chdir changes for it (and what it runs) alone */
function pathIn(X,p){return p.charAt(0)==='/'||!X.cwd?p:X.cwd+'/'+p}
function errOf(path){var w=P.why(path);return w==='Not a directory'?20:w==='Permission denied'?13:2}
function nodeAt(X,p,nofollow){var path=pathIn(X,p);if(p===''){X.errno=2;return null}var n=P.find(path,false,false,nofollow);if(!n)X.errno=errOf(path);return n}
/* struct stat (sys/stat.h): st_ino, st_dev, st_mode, st_nlink, st_uid, st_gid, st_rdev, st_size and the three times, 32 bytes. The inode
   number is the one ls -i gives, the links ls -l's; st_dev and st_rdev 0 (unverified (source)); a terminal or pipe on 0, 1 or 2: a
   character special file (crw--w----) or a FIFO */
function gidOf(n){var r=P.pwnam(n.owner);return r?+r[3]:0}
function statPut(X,b,n){
  var M=X.M,s16=M.st(T.ushort),s32=M.st(T.uint),t=n.date instanceof Date?Math.floor(n.date.getTime()/1000):0;
  var ty=n.type==='d'?0x4000:n.type==='s'?0xA000:n.dev?0x2000:0x8000;
  s32(b,P.ino(n.name));s16(b+4,0);s16(b+6,ty|P.modeBits(P.modeOf(n)));s16(b+8,n.type!=="d"&&n.hard?n.hard:P.links(n));s16(b+10,P.uidOf(n)&65535);s16(b+12,gidOf(n)&65535);s16(b+14,0);
  s32(b+16,P.fsize(n));s32(b+20,t);s32(b+24,t);s32(b+28,t);
}
function statSpecial(X,b,mode,size){var M=X.M,t=Math.floor(P.now().getTime()/1000);for(var i=0;i<32;i+=4)M.st(T.uint)(b+i,0);M.st(T.ushort)(b+6,mode);M.st(T.ushort)(b+8,1);M.st(T.uint)(b+16,size||0);[20,24,28].forEach(function(o){M.st(T.uint)(b+o,t)})}
lib('stat','i',function(a,X){var n=nodeAt(X,X.M.str(V(a,0)));if(!n)return -1;statPut(X,V(a,1),n);return 0});
lib('lstat','i',function(a,X){var n=nodeAt(X,X.M.str(V(a,0)),true);if(!n)return -1;statPut(X,V(a,1),n);return 0});
lib('fstat','i',function(a,X){
  var fd=V(a,0)|0,d=fdOf(X,fd),n=null;if(!d){X.errno=9;return -1}
  if(d.p){statSpecial(X,V(a,1),0x1180,d.p.data.length);return 0}
  if(d.std!==undefined){var tty=d.std===0?!X.IN&&!X.pin:d.std===1?!X.piped:true;statSpecial(X,V(a,1),tty?0x2190:0x1180,0);return 0}
  var nm=d.o?d.o.name:d.f&&d.f.name;if(nm!==undefined)n=P.find(nm,true);
  if(!n){statSpecial(X,V(a,1),0x1180,0);return 0}
  statPut(X,V(a,1),n);return 0;
});
lib('chdir','i',function(a,X){var n=nodeAt(X,X.M.str(V(a,0)));if(!n)return -1;if(n.type!=='d'){X.errno=20;return -1}if(n.prot||!P.may(n,'x')){X.errno=13;return -1}X.cwd=P.pathOf(n);return 0});
/* getcwd: size 0 EINVAL; the name fills exactly size bytes with no NUL (realout p8: "/w" into 2), a longer one ERANGE (unverified (source));
   a NULL buffer malloc's size bytes. getwd (BSD) */
function cwdOf(X){return X.cwd||P.st.cwd}
lib('getcwd','p',function(a,X){var s=cwdOf(X),n=V(a,1)|0,b=V(a,0);if(n<=0){X.errno=22;return 0}if(s.length>n){X.errno=34;return 0}if(!b)b=X.M.malloc(n);X.M.put(b,s,s.length<n);return b});
lib('getwd','p',function(a,X){X.M.put(V(a,0),cwdOf(X));return V(a,0)});
function umaskOf(X){return X.um===undefined?P.umask()||0:X.um}
lib('umask','i',function(a,X){var o=umaskOf(X);X.um=V(a,0)&511;return o});
lib('mkdir','i',function(a,X){
  var p=X.M.str(V(a,0)).replace(/(.)\/+$/,'$1'),abs=P.norm(pathIn(X,p)),up=P.find(P.dirOf(abs));
  if(P.find(abs,true,false,true)){X.errno=17;return -1}
  if(!up){X.errno=errOf(P.dirOf(abs));return -1}
  if(up.type!=='d'){X.errno=20;return -1}
  if(!P.mayPut(up)||!P.may(up,'w')){X.errno=13;return -1}
  P.put(abs,'d',{owner:P.st.user,date:P.now(),mode:P.modeText((V(a,1)&~umaskOf(X))&511,'d')});return 0;
});
lib('rmdir','i',function(a,X){
  var p=X.M.str(V(a,0)),n=nodeAt(X,p,true);if(!n)return -1;
  if(n.type!=='d'){X.errno=20;return -1}
  if(/(^|\/)\.\.?\/*$/.test(p)){X.errno=22;return -1}
  if(Object.keys(n.kids).length){X.errno=93;return -1}
  if(n===P.root||!P.mayPut(n.parent)||!P.may(n.parent,'w')){X.errno=13;return -1}
  if(P.inUse(P.pathOf(n))){X.errno=16;return -1} /* where the shell or su is: EBUSY (unverified (source)) */
  P.unkid(n.parent,n.name);return 0;
});
/* link(2): a second name for the file (ln's way); a directory EPERM, a name there already EEXIST (realout p5) */
lib('link','i',function(a,X){
  var n=nodeAt(X,X.M.str(V(a,0))),to=P.norm(pathIn(X,X.M.str(V(a,1)))),up;if(!n)return -1;
  if(n.type==='d'){X.errno=1;return -1}
  if(P.find(to,true,false,true)){X.errno=17;return -1}
  up=P.find(P.dirOf(to));if(!up){X.errno=errOf(P.dirOf(to));return -1}
  if(!P.canWrite(to)||n.prot){X.errno=13;return -1}
  up.kids[to.split('/').pop()]=n;n.hard=(n.hard||1)+1;return 0; /* hard: its names, for st_nlink */
});
lib('fork','i',function(a,X){X.errno=11;return -1}); /* fork called through a pointer: here EAGAIN (a direct call is build's) */
lib('chmod','i',function(a,X){var p=X.M.str(V(a,0)),n=nodeAt(X,p);if(!n)return -1;if(!P.mayChmod(n,pathIn(X,p))){X.errno=1;return -1}n.mode=P.modeText(V(a,1)&4095,P.modeOf(n).charAt(0));return 0});
/* opendir, readdir and the rest (libc's own, over getdents): DIR is dd_fd, dd_loc, dd_size and dd_buf, a descriptor open on the directory;
   readdir gives its names in the directory's order, . and .. first, each a struct dirent (d_ino, d_off, d_reclen, d_name) packed in
   dd_buf, d_reclen DIRENTSIZE(namelen) of sys/dirent.h; telldir and seekdir by the entry's place (unverified (source)) */
lib('opendir','p',function(a,X){
  var M=X.M,n=nodeAt(X,M.str(V(a,0)));if(!n)return 0;
  if(n.type!=='d'){X.errno=20;return 0}
  if(n.prot||!P.may(n,'r')){X.errno=13;return 0}
  var fd=X.freeFd();if(fd<0){X.errno=24;return 0}
  X.fds[fd]={o:{name:P.pathOf(n),pos:0,rd:true,dir:true}};
  var d=M.malloc(16),buf=M.malloc(4096);M.st(T.int)(d,fd);M.st(T.int)(d+4,0);M.st(T.int)(d+8,0);M.st(T.uint)(d+12,buf);
  (X.dirs||(X.dirs={}))[d]={names:P.diskNames(n),i:0,loc:0,buf:buf,fd:fd};return d;
});
lib('readdir','p',function(a,X){
  var M=X.M,D=X.dirs&&X.dirs[V(a,0)];if(!D){X.errno=9;return 0}
  if(D.i>=D.names.length)return 0;
  var nm=D.names[D.i++],len=(10+nm.length+4)&~3;if(D.loc+len>4096)D.loc=0;
  var e=D.buf+D.loc;D.loc+=len;M.st(T.uint)(e,P.ino(nm));M.st(T.uint)(e+4,D.i);M.st(T.ushort)(e+8,len);M.put(e+10,nm);
  M.st(T.int)(V(a,0)+4,D.loc);return e;
});
lib('telldir','i',function(a,X){var D=X.dirs&&X.dirs[V(a,0)];return D?D.i:-1});
lib('seekdir','v',function(a,X){var D=X.dirs&&X.dirs[V(a,0)];if(D){D.i=Math.max(0,V(a,1)|0);D.loc=0}});
lib('closedir','i',function(a,X){var D=X.dirs&&X.dirs[V(a,0)];if(!D){X.errno=9;return -1}delete X.fds[D.fd];X.M.free(D.buf);X.M.free(V(a,0));delete X.dirs[V(a,0)];return 0});
/* ---------- the passwd and group files, the system's names, the time ---------- */
/* getpwnam, getpwuid, getpwent, setpwent, endpwent: struct passwd (60 bytes, uid and gid as ushorts after a pad), in one static place;
   pw_passwd up to a comma, pw_age after it (or ""), pw_comment the gecos field; getgrnam, getgrgid, getgrent: struct group, gr_mem a NULL-
   ended list (realout p4, the real /etc/passwd and /etc/group of eoe1) */
function strsAt(X,key,L){var M=X.M,o=X[key];if(o)M.free(o);var n=L.reduce(function(t,s){return t+s.length+1},0),b=M.malloc(n),at=[],p=b;L.forEach(function(s){M.put(p,s);at.push(p);p+=s.length+1});X[key]=b;return at}
function pwPut(X,r){
  if(!r)return 0;
  var M=X.M,b=X.pwb||(X.pwb=M.malloc(60)),pw=r[1]||'',k=pw.indexOf(','),s=strsAt(X,'pws',[r[0],k<0?pw:pw.slice(0,k),k<0?'':pw.slice(k+1),r[4]||'',r[5]||'',r[6]||'']),u=M.st(T.uint),h=M.st(T.ushort);
  u(b,s[0]);u(b+4,s[1]);h(b+8,0);h(b+10,(+r[2]||0)&65535);h(b+12,0);h(b+14,(+r[3]||0)&65535);u(b+16,s[2]);u(b+20,s[3]);u(b+24,s[3]);u(b+28,s[4]);u(b+32,s[5]);
  for(var i=36;i<60;i+=4)u(b+i,0);return b;
}
function pwRows(){return P.colonRows('/etc/passwd').filter(function(r){return r.length>=7})}
lib('getpwnam','p',function(a,X){var k=X.M.str(V(a,0));return pwPut(X,pwRows().filter(function(r){return r[0]===k})[0])});
lib('getpwuid','p',function(a,X){var u=V(a,0)&65535;return pwPut(X,pwRows().filter(function(r){return ((+r[2]||0)&65535)===u})[0])});
lib('getpwent','p',function(a,X){var R=pwRows(),i=X.pwi||0;if(i>=R.length)return 0;X.pwi=i+1;return pwPut(X,R[i])});
lib('setpwent endpwent','v',function(a,X){X.pwi=0});
function grPut(X,r){
  if(!r)return 0;
  var M=X.M,b=X.grb||(X.grb=M.malloc(16)),mem=(r[3]||'').split(',').filter(Boolean),s=strsAt(X,'grs',[r[0],r[1]||''].concat(mem)),u=M.st(T.uint);
  var v=X.grv;if(v)M.free(v);v=X.grv=M.malloc(4*(mem.length+1));mem.forEach(function(x,i){u(v+4*i,s[2+i])});u(v+4*mem.length,0);
  u(b,s[0]);u(b+4,s[1]);M.st(T.ushort)(b+8,0);M.st(T.ushort)(b+10,(+r[2]||0)&65535);u(b+12,v);return b;
}
function grRows(){return P.colonRows('/etc/group').filter(function(r){return r.length>=3})}
lib('getgrnam','p',function(a,X){var k=X.M.str(V(a,0));return grPut(X,grRows().filter(function(r){return r[0]===k})[0])});
lib('getgrgid','p',function(a,X){var g=V(a,0)&65535;return grPut(X,grRows().filter(function(r){return ((+r[2]||0)&65535)===g})[0])});
lib('getgrent','p',function(a,X){var R=grRows(),i=X.gri||0;if(i>=R.length)return 0;X.gri=i+1;return grPut(X,R[i])});
lib('setgrent endgrent','v',function(a,X){X.gri=0});
lib('getegid','i',function(){var r=P.pwnam(P.isRoot()?'root':P.st.user);return r?+r[3]:20});
/* uname: struct utsname, five 9-byte names, as uname -a gives them (the node name cut to 8) */
lib('uname','i',function(a,X){var b=V(a,0);['IRIX',String(P.st.hostname).slice(0,8),'4.0.5','06151813','IP17'].forEach(function(s,i){for(var j=0;j<9;j++)X.M.S8(b+9*i+j,j<s.length?s.charCodeAt(j):0)});return 0});
/* gettimeofday: struct timeval and, if asked, struct timezone (minutes west in standard time, and 1 where the zone has summer time;
   unverified (source)); times: the clock's ticks (100 a second) since the machine came up, the program's own time as user time */
lib('gettimeofday','i',function(a,X){
  var ms=P.now().getTime(),M=X.M;M.st(T.int)(V(a,0),Math.floor(ms/1000));M.st(T.int)(V(a,0)+4,(ms%1000)*1000);
  if(V(a,1)){var y=new Date(ms).getFullYear(),j=new Date(y,0,1).getTimezoneOffset(),l=new Date(y,6,1).getTimezoneOffset();M.st(T.int)(V(a,1),Math.max(j,l));M.st(T.int)(V(a,1)+4,j!==l?1:0)}
  return 0;
});
lib('times','i',function(a,X){var u=Math.floor((Date.now()-X.t0)/10),M=X.M;if(V(a,0)){M.st(T.int)(V(a,0),u);M.st(T.int)(V(a,0)+4,0);M.st(T.int)(V(a,0)+8,X.cut||0);M.st(T.int)(V(a,0)+12,0)}return Math.floor(clockMs()/10)+360000});
/* ttyname: the terminal's name for a descriptor on it, else NULL (ENOTTY); ctermid "/dev/tty"; cuserid the login name */
function onTty(X,f){var d=fdOf(X,f);return !!d&&d.std!==undefined&&(d.std===0?!X.IN&&!X.pin:d.std===1?!X.piped:true)}
lib('ttyname','p',function(a,X){if(!onTty(X,V(a,0)|0)){X.errno=25;return 0}var b=X.ttb||(X.ttb=X.M.malloc(32));X.M.put(b,'/dev/'+P.profile.tty);return b});
lib('ctermid','p',function(a,X){var b=V(a,0)||X.ctb||(X.ctb=X.M.malloc(9));X.M.put(b,'/dev/tty');return b});
lib('cuserid','p',function(a,X){var b=V(a,0)||X.cub||(X.cub=X.M.malloc(9));X.M.put(b,P.st.user.slice(0,8));return b});
/* ---------- stdio's extras ---------- */
/* mktemp: the template's last X's the process ID (its low digits), the first X a letter, 'a' and on to 'z' while a file has that name
   ("fileXXXXXX": "filea00027"); none left: "". tmpnam: P_tmpdir, then "aaa", "baa" ... (its seed), then mktemp's six; into a static buffer
   for NULL. tempnam: TMPDIR, else the directory given, else P_tmpdir, else /tmp, where it may write; then up to 5 of the prefix, "AAA",
   "BAA" ..., mktemp's six (realout p6, p8). tmpfile: a w+ stream on a file with no name */
function mktempIn(X,s){
  var k=0;while(k<s.length&&s.charAt(s.length-1-k)==='X')k++;
  if(!k)return s;
  var pid=String(X.pid%Math.pow(10,k-1)).padStart(k-1,'0'),base=s.slice(0,s.length-k);
  for(var c=97;c<=122;c++){var t=base+String.fromCharCode(c)+(k>1?pid:'');if(!P.find(pathIn(X,t),true,false,true))return t}
  return '';
}
lib('mktemp','p',function(a,X){X.M.put(V(a,0),mktempIn(X,X.M.str(V(a,0))));return V(a,0)});
function seedNext(s,a){var q=s.split(''),i=0;while(i<q.length&&q[i]===String.fromCharCode(a+25)){q[i]=String.fromCharCode(a);i++}if(i<q.length)q[i]=String.fromCharCode(q[i].charCodeAt(0)+1);return q.join('')}
lib('tmpnam','p',function(a,X){var sd=X.tseed||'aaa';X.tseed=seedNext(sd,97);var s=mktempIn(X,'/usr/tmp/'+sd+'XXXXXX'),b=V(a,0)||X.tnb||(X.tnb=X.M.malloc(25));X.M.put(b,s);return b});
lib('tempnam','p',function(a,X){
  function ok(d){var n=d&&P.find(pathIn(X,d));return !!n&&n.type==='d'&&P.may(n,'w')&&P.may(n,'x')&&P.mayPut(n)}
  var M=X.M,dir=V(a,0)?M.str(V(a,0)):null,env=null,p=M.ld(T.uint)(X.envAt());
  for(;p&&M.ld(T.uint)(p);p+=4){var e=M.str(M.ld(T.uint)(p));if(e.slice(0,7)==='TMPDIR=')env=e.slice(7)}
  var d=ok(env)?env:ok(dir)?dir:ok('/usr/tmp')?'/usr/tmp':'/tmp',sd=X.Tseed||'AAA';X.Tseed=seedNext(sd,65);
  var s=mktempIn(X,d+'/'+(V(a,1)?M.str(V(a,1)).slice(0,5):'')+sd+'XXXXXX'),b=M.malloc(s.length+1);M.put(b,s);return b;
});
lib('tmpfile','p',function(a,X){
  var s=null;for(var i=3;i<20;i++)if(!X.files[X.iob(i)]){s=X.iob(i);break}
  var fd=X.freeFd();if(!s||fd<0){X.errno=24;return 0}
  var F=X.files[s]={fd:fd,rd:true,wr:true,buf:'',src:'',all:'',text:'',ov:false,eof:false,app:false};X.fds[fd]={f:F,a:s};return s;
});
/* fdopen: a stream on a descriptor already open; it does not look at the descriptor (fdopen(99, "r") is a stream that only ever reads
   EOF), and a write through it that the descriptor does not allow fails at the flush, fflush -1 (realout p6) */
lib('fdopen','p',function(a,X){
  var fd=V(a,0)|0,m=X.M.str(V(a,1)),d=fdOf(X,fd),s=null;
  if(!/^[rwa]/.test(m)){X.errno=22;return 0}
  for(var i=3;i<20;i++)if(!X.files[X.iob(i)]){s=X.iob(i);break}
  if(!s){X.errno=24;return 0}
  var rd=/^r|\+/.test(m),wr=/^[wa]|\+/.test(m),F={fd:fd,rd:rd,wr:wr,buf:'',src:'',all:'',text:'',ov:false,eof:false,app:/^a/.test(m)};
  if(d&&d.p){F.pipe=d.p;F.text='';F.filled=true}
  else if(d&&d.o&&!d.o.dir){var t=X.fileStr(d.o.name);F.name=d.o.name;if(rd){F.buf=F.src=t.slice(d.o.pos);F.filled=true}if(wr)F.text=t.slice(0,F.app?t.length:d.o.pos);if(wr&&!d.o.wr||rd&&!d.o.rd)F.nowr=true}
  else if(d&&d.std===fd)return X.iob(fd); /* 0, 1 or 2 as they are: their own streams */
  else F.nowr=true;
  X.files[s]=F;if(d)X.fds[fd]=Object.assign({},d,{f:F,a:s});return s;
});
/* freopen: the stream closed, then the file opened on it in its place, the same descriptor: printf after freopen(name, "w", stdout) goes
   into the file; a file it cannot open leaves the stream closed and NULL (realout p6) */
lib('freopen','p',function(a,X){
  var name=X.M.str(V(a,0)),m=X.M.str(V(a,1)),s=V(a,2),old=X.file(s),key=s===X.iob(0)?0:s===X.iob(1)?1:s===X.iob(2)?2:s;if(!old)throw new Sig(11,s);
  var fd=old.fd;X.flushAll(s);X.fclose(s,true);
  var b=X.fopen(name,m);
  if(!b){X.files[key]={fd:fd,closed:true};return 0}
  var F=X.files[b];delete X.files[b];delete X.fds[F.fd];F.fd=fd;X.files[key]=F;X.fds[fd]={f:F,a:s};return s;
});
/* getw and putw: a word, its four bytes as the MIPS keeps them (high first); getw at the end -1 with EOF set */
lib('putw','i',function(a,X){var w=V(a,0)>>>0,s='';for(var i=3;i>=0;i--)s+=String.fromCharCode(w>>>(8*i)&255);return X.fout(V(a,1),s,'c')?0:1});
lib('getw','i',function*(a,X){var w=0;for(var i=0;i<4;i++){var c=yield* X.getc(V(a,0));if(c<0)return -1;w=w<<8|c}return w|0},true);
/* setbuffer and setlinebuf (BSD): setvbuf with the buffer given (or none: unbuffered), or line buffered; what was held is lost as with
   setvbuf (realout p6b) */
lib('setbuffer','v',function(a,X){LIBC.setvbuf.f([a[0],a[1],{v:V(a,1)?0:4},a[2]],X)});
lib('setlinebuf','v',function(a,X){LIBC.setvbuf.f([a[0],{v:0},{v:64},{v:0}],X)});
lib('mkstemp','i',function(a,X){var t=mktempIn(X,X.M.str(V(a,0)));X.M.put(V(a,0),t);if(!t)return -1;return openFd([{v:V(a,0)}],X,0x502)}); /* O_RDWR|O_CREAT|O_EXCL */
/* utime(2): the file's time, or now for NULL (its owner, or one who may write it, for now) */
lib('utime','i',function(a,X){var p=X.M.str(V(a,0)),n=nodeAt(X,p);if(!n)return -1;if(V(a,1)?!P.mayChmod(n,pathIn(X,p)):!P.mayChmod(n,pathIn(X,p))&&!P.may(n,'w')){X.errno=V(a,1)?1:13;return -1}
  n.date=V(a,1)?new Date(X.M.ld(T.int)(V(a,1)+4)*1000):P.now();return 0});
/* ---------- processes: fork, the exec family, wait ---------- */
/* fork (in build and run's scheduler): the child is a process of its own, with a copy of the memory, stdio's buffers (realout p7b: a line
   buffered before fork comes out twice into a file), the descriptors (a file's offset and a pipe shared) and the signals; fork gives it
   0, and its parent the child's process ID. The child runs first (SVR3 os/fork.c newproc: the parent gives up the processor "so that the
   child runs first"), until it sleeps (a pipe, wait, pause, sleep) or ends; then the parent, and so on: one runs until it sleeps, ends or
   has had its second, and one woken by a signal or a timer runs next. A process's memory, stack and calls are its own: a child may return
   from the function that forked it, or read a pipe its parent writes into. Unverified (source): the order under the real IRIX's
   scheduler (under qemu-irix the host's decides).
   The exec family: the program named (execlp and execvp look along PATH and hand a text file to sh), with its arguments and execle's or
   execve's environment (else environ, with putenv's changes), in this process's place: what stdio held is lost, and the process ends
   with the program's status. ENOENT, EACCES for a directory or a file without x, ENOEXEC for a text file with no "#!" (execl, execv,
   execle, execve). It runs as a command of the system, its input and output what descriptors 0 and 1 are (a pipe, a file, the terminal);
   one reading a pipe that another process may still write into waits until no one else can, and then has all that was written */
function strList(X,p){var M=X.M,L=[];if(!p)return L;for(;;p+=4){var s=M.ld(T.uint)(p);if(!s)break;L.push(M.str(s))}return L}
function* execLib(a,X,nm){
  var M=X.M,path=M.str(V(a,0)),argv=[],env=null,i,n;
  if(/^execl/.test(nm)){for(i=1;i<a.length&&V(a,i);i++)argv.push(M.str(V(a,i)));if(nm==='execle')env=strList(X,V(a,i+1))}
  else{argv=strList(X,V(a,1));if(nm==='execve')env=strList(X,V(a,2))}
  var srch=/p$/.test(nm)&&path.indexOf('/')<0;
  if(srch)n=path?(P.pathFind(path,function(x){return x.type==='f'})||{}).n:null;else n=path?P.find(pathIn(X,path)):null;
  if(!n){X.errno=path&&!srch?errOf(pathIn(X,path)):2;return -1}
  if(n.type==='d'||n.prot||!P.may(n,'x')||!/x/.test(P.modeOf(n))){X.errno=13;return -1}
  if(!srch&&!n.bin&&!unpack(n)){var T0=P.text(n);if(!T0.length||T0[0].slice(0,2)!=='#!'){X.errno=8;return -1}}
  var d0=X.fds[0],d1=X.fds[1],inp=null,out=null;
  if(!d0)inp={lines:[]};else if(d0.p)inp={pipe:d0.p};else if(d0.o)inp={lines:P.lines(X.fileStr(d0.o.name).slice(d0.o.pos))};
  if(!d1)out={drop:true};else if(d1.p)out={pipe:d1.p};else if(d1.o)out={o:d1.o};
  var spec={line:[srch?path:pathIn(X,path)].concat(argv.slice(1)).map(P.shQuote).join(' '),env:env||X.envList(),cwd:X.cwd,inp:inp,out:out};
  X.drop();
  if(inp&&inp.pipe){var ip=inp.pipe,own=0;Object.keys(X.fds).forEach(function(k){var e=X.fds[k];if(e.p===ip&&e.w)own++});
    if(ip.writers-own>0){ip.sink=(ip.sink||0)+1;try{while(ip.writers-own>0)yield {block:function(){return ip.writers-own<=0}}}finally{ip.sink--}}}
  var e2=new Exit((yield {exec:spec})&255);e2.raw=true;throw e2;
}
'execl execv execle execve execlp execvp'.split(' ').forEach(function(nm){lib(nm,'i',function*(a,X){return yield* execLib(a,X,nm)},true)});
/* wait, waitpid and wait3: a child that has ended (exit status << 8; a signal's number, 0200 if it left a core), the one forked last
   first (SVR3 os/exit.c wait: p_child, where newproc puts each new child in front; unverified (source) for IRIX); none at all ECHILD;
   WNOHANG 0 while one still runs; otherwise it sleeps until one ends; a caught signal ends the wait, EINTR. SIGCLD ignored: no child
   waits to be reaped */
function* waitFor(X,pid,stp,opt){
  X.woke=false;
  var zs=X.zombies,me=X.self(),pick=function(){var b=-1;for(var i=0;i<zs.length;i++)if((pid<=0||zs[i].pid===pid)&&(b<0||zs[i].seq>zs[b].seq))b=i;return b};
  for(;;){
    var i=pick();if(i>=0){var z=zs.splice(i,1)[0];if(stp)X.M.st(T.int)(stp,z.st);return z.pid}
    if(!X.liveKids(me,pid)){X.errno=10;return -1}
    if(opt&1)return 0;
    yield {block:function(){return pick()>=0||!X.liveKids(me,pid)}};if(X.woke){X.errno=4;return -1}
  }
}
lib('wait','i',function*(a,X){return yield* waitFor(X,-1,V(a,0),0)},true);
lib('waitpid','i',function*(a,X){return yield* waitFor(X,V(a,0)|0,V(a,1),V(a,2)|0)},true);
lib('wait3','i',function*(a,X){return yield* waitFor(X,-1,V(a,0),V(a,1)|0)},true);
/* the Graphics Library, with -lgl_s: the window opens on the console, in the other room; here it only takes time */
GLF.forEach(function(n){LIBC['gl.'+n]={r:n==='winopen'?'i':n==='qread'||n==='qtest'||n==='getbutton'||n==='getvaluator'?'i':'v',f:function(a,X){if(n==='winopen'){X.gl=true;return 1}return 0},g:false}});
LIBC['gl.qread']={r:'i',g:true,f:function*(){for(;;)yield {sleep:600e3}}};

/* ---------- the code: each expression and statement made into a function ---------- */
var BRK={b:1},CNT={c:1};
function build(units,X){
  var M=X.M,FP=0,SP=STOP-4096,TICK=0,LAST=0; /* LAST: what the last call left in the result register */
  var GL=Object.create(null),FUN=Object.create(null),FADDR=Object.create(null),FLIST=[];
  /* the data: string constants, then the globals, as ld lays them out */
  units.forEach(function(u){
    u.strAddr=u.strs.map(function(b){var a=M.sbrk(b.length);for(var i=0;i<b.length;i++)M.S8(a+i,b[i]);return a});
  });
  var iob=M.sbrk(16*20);X.iobBase=iob;
  units.forEach(function(u){
    u.globals.forEach(function(g){
      var key=g.stat?u.name+'\u0000'+g.name+'\u0000'+g.id:g.name;
      if(g.dummy)return;
      if(!GL[key]){var al=align(g.type);M.sbrk((al-((M.brk-DB)%al))%al);GL[key]={a:M.sbrk(Math.max(g.type.sz,1)),type:g.type}}
      else if(g.type.sz>GL[key].type.sz)GL[key]=Object.assign(GL[key],{a:M.sbrk(g.type.sz),type:g.type});
      g.addr=GL[key];
    });
  });
  if(GL._iob)GL._iob.a=iob;
  /* the C library's data a program may name: getopt's optind, opterr, optopt and optarg, sys_nerr and sys_errlist, crt1's environ */
  var DAT=Object.create(null),CURF=null,CURST=null,SJN=0,SJS=[],SJLIVE={},SJSTMT=[];
  var FRS=[],REPLAY=[],RF=new WeakMap(); /* the calls under way, main's first (each with what was done in it, rec); a forked child's calls
                                           still to be made again (X.forkChain); RF: whether a statement can fork (forky) */
  [['optind',1],['opterr',1],['optopt',0],['optarg',0],['sys_nerr',136]].forEach(function(d){var a=GL[d[0]]?GL[d[0]].a:M.malloc(4);M.st(T.int)(a,d[1]);DAT[d[0]]=a});
  if(GL.sys_errlist){var el=M.sbrk(4*136);for(var ei=0;ei<136;ei++){var es=errText(ei),ea=M.sbrk(es.length+1);M.put(ea,es);M.st(T.uint)(el+4*ei,ea)}GL.sys_errlist.a=el}
  DAT.environ=GL.environ?GL.environ.a:M.malloc(4);
  X.dataAt=function(n){return DAT[n]};X.envAt=function(){return DAT.environ};
  X.longjmp=function(env,v){var me=SJLIVE[M.ld(T.int)(env+12)],at=SJSTMT[M.ld(T.int)(env+8)];if(!me||!at)throw new Sig(11,env);throw new LJump(me,at,v||1)}; /* a frame that has returned: undefined, here a fault */
  if(GL.errno){X.errnoAt=GL.errno.a;Object.defineProperty(X,'errno',{get:function(){return M.ld(T.int)(X.errnoAt)},set:function(v){M.st(T.int)(X.errnoAt,v)}})} /* the program's own errno */
  units.forEach(function(u){Object.keys(u.funcs).forEach(function(n){var F=u.funcs[n];var key=F.stat?u.name+'\u0000'+n:n;F.addr=TEXT+0x1a0+FLIST.length*0x60;FLIST.push(F);FADDR[F.addr]=F;if(!F.stat)FUN[n]=F;F.key=key;F.unit=u})});
  function fnFor(u,name){var s=u.funcs[name];return s||FUN[name]||null}
  function libFn(name){var L=X.libs.gl&&LIBC['gl.'+name]||LIBC[name];return L||null}
  var LADDR=Object.create(null),LNEXT=TEXT+0x20000;
  function libAddr(name){if(!LADDR[name]){LADDR[name]=LNEXT;FADDR[LNEXT]={lib:name};LNEXT+=0x40}return LADDR[name]}

  function S(f){return {s:f}}
  /* a bit-field: its unit read whole, the field taken out (sign-extended unless unsigned) or put in with the rest of the unit kept */
  function bitLd(b,t){
    var ld=M.ld(t.sz===1?T.uchar:t.sz===2?T.ushort:T.uint),P2=Math.pow(2,b.sh),W2=Math.pow(2,b.w);
    return function(a){var x=Math.floor(ld(a)/P2)%W2;if(!t.u&&x>=W2/2)x-=W2;return x};
  }
  function bitSt(b,t){
    var ld=M.ld(t.sz===1?T.uchar:t.sz===2?T.ushort:T.uint),st=M.st(t.sz===1?T.uchar:t.sz===2?T.ushort:T.uint),P2=Math.pow(2,b.sh),W2=Math.pow(2,b.w);
    return function(a,v){var cur=ld(a),old=Math.floor(cur/P2)%W2,n=((Math.trunc(Number(v))%W2)+W2)%W2;st(a,cur-old*P2+n*P2)};
  }
  function LD(e){return e.bits?bitLd(e.bits,e.ty):M.ld(e.ty)}
  function ST(e){if(!e.bits)return M.st(e.ty);var st=bitSt(e.bits,e.ty),ld=bitLd(e.bits,e.ty);return function(a,v){st(a,v);return ld(a)}}
  function G(e){return e.g||function*(){return e.s()}}
  function lift(es,f){
    if(es.every(function(e){return e.s})){
      if(es.length===1){var a=es[0].s;return S(function(){return f(a())})}
      if(es.length===2){var x=es[0].s,y=es[1].s;return S(function(){return f(x(),y())})}
      return S(function(){return f.apply(null,es.map(function(e){return e.s()}))});
    }
    return {g:function*(){var v=[];for(var i=0;i<es.length;i++){var e=es[i];v.push(e.s?e.s():yield* e.g())}return f.apply(null,v)}};
  }
  function addrOf(e,u){ /* the address of an lvalue */
    switch(e.o){
      case 'var':{
        var s=e.sym;
        if(s.local){var off=s.off;return S(function(){return FP+off})}
        if(s.kind==='fn'){var F=fnFor(u,s.name);if(F){var fa=F.addr;return S(function(){return fa})}var la=libAddr(s.name);return S(function(){return la})}
        var g=s.addr;if(!g)return S(function(){throw new Sig(11,0)});
        return S(function(){return g.a});
      }
      case 'str':{var sa=u.strAddr[e.id];return S(function(){return sa})}
      case 'deref':return cx(e.a,u);
      case 'mem':{var off2=e.off;return lift([e.a.o==='call'||e.a.o==='asg'||e.a.o==='cond'||e.a.o==='comma'?cx(e.a,u):addrOf(e.a,u)],function(a){return a+off2})}
      case 'call':case 'asg':case 'cond':case 'comma':return cx(e,u); /* a struct value: its address */
    }
    throw new Error('not an lvalue '+e.o);
  }
  function cx(e,u){ /* the value of an expression */
    var t=e.ty;
    function once(x){ /* an assignment, ++ or -- in a statement that can fork: what it gave is kept (rec), and a forked child going through the
                         statement again to where it forked gets that, the store not made again (X.forkChain) */
      if(!forky(u))return x;
      var st0=CURST;
      if(x.s){var xs=x.s;return S(function(){if(REPLAY.length){var rv=replayed(e);if(rv)return rv.v}return rec(e,xs(),st0)})}
      var xg=x.g;return {g:function*(){if(REPLAY.length){var rv=replayed(e);if(rv)return rv.v}return rec(e,yield* xg(),st0)}};
    }
    switch(e.o){
      case 'num':{var v=e.v;return S(function(){return v})}
      case 'var':case 'deref':case 'mem':case 'str':{
        if(e.o==='var'&&e.sym.local&&t.k!=='s'&&t.k!=='a'){var L=M.ld(t),off=e.sym.off;return S(function(){return L(FP+off)})}
        var ld=LD(e);return lift([addrOf(e,u)],ld);
      }
      case 'addr':return addrOf(e.a,u);
      case 'cast':{var to=t,from=e.a.ty;if(to.k==='v')return cx(e.a,u);return lift([cx(e.a,u)],from.k==='f'&&to.k==='i'?function(v){return cvt(v,to)}:function(v){return cvt(v,to)})}
      case 'neg':return lift([cx(e.a,u)],e.op==='-'?function(v){return cvt(-v,t)}:function(v){return cvt(~v,t)});
      case 'not':return lift([cx(e.a,u)],function(v){return v?0:1});
      case 'bin':{var op=e.op;
        if(t.k==='p'){return lift([cx(e.a,u),cx(e.b,u)],op==='+'?function(a,b){return (a+b)>>>0}:function(a,b){return (a-b)>>>0})}
        if(t.k==='i'&&op==='+'&&t.sz===4&&!t.u)return lift([cx(e.a,u),cx(e.b,u)],function(a,b){return (a+b)|0});
        return lift([cx(e.a,u),cx(e.b,u)],function(a,b){return arith(op,a,b,t)});
      }
      case 'pdiff':{var sz=e.sz;return lift([cx(e.a,u),cx(e.b,u)],function(a,b){return ((a-b)|0)/sz|0})}
      case 'cmp':{var o2=e.op;return lift([cx(e.a,u),cx(e.b,u)],o2==='<'?function(a,b){return a<b?1:0}:o2==='>'?function(a,b){return a>b?1:0}:o2==='<='?function(a,b){return a<=b?1:0}:o2==='>='?function(a,b){return a>=b?1:0}:o2==='=='?function(a,b){return a===b?1:0}:function(a,b){return a!==b?1:0})}
      case 'and':case 'or':{
        var A=cx(e.a,u),B=cx(e.b,u),and=e.o==='and';
        if(A.s&&B.s){var as=A.s,bs=B.s;return S(and?function(){return as()&&bs()?1:0}:function(){return as()||bs()?1:0})}
        return {g:function*(){var x=A.s?A.s():yield* A.g();if(and?!x:x)return and?0:1;var y=B.s?B.s():yield* B.g();return y?1:0}};
      }
      case 'cond':{
        var C=cx(e.c,u),Ta=cx(e.a,u),Fa=cx(e.b,u);
        if(C.s&&Ta.s&&Fa.s){var cs=C.s,ts=Ta.s,fs=Fa.s;return S(function(){return cs()?ts():fs()})}
        return {g:function*(){var c=C.s?C.s():yield* C.g();var r=c?Ta:Fa;return r.s?r.s():yield* r.g()}};
      }
      case 'comma':return lift([cx(e.a,u),cx(e.b,u)],function(a,b){return b});
      case 'asg':{
        var st=M.st(t),tt=t;
        if(e.a.o==='var'&&e.a.sym.local&&t.k!=='s'){var o3=e.a.sym.off,R=cx(e.b,u);return once(lift([R],function(v){st(FP+o3,v);return v}))}
        if(e.a.bits){var sb=ST(e.a);return once(lift([addrOf(e.a,u),cx(e.b,u)],function(a,v){return sb(a,v)}))}
        return once(lift([addrOf(e.a,u),cx(e.b,u)],tt.k==='s'?function(a,v){st(a,v);return a}:function(a,v){st(a,v);return v}));
      }
      case 'opasg':{
        var ld2=LD(e.a),st2=ST(e.a),op3=e.op,ct=e.ct;
        return once(lift([addrOf(e.a,u),cx(e.b,u)],function(a,v){
          var cur=ld2(a),r;
          if(t.k==='p')r=op3==='+'?(cur+v)>>>0:(cur-v)>>>0;
          else r=cvt(arith(op3,cvt(cur,ct),v,ct),t);
          var r2=st2(a,r);return e.a.bits?r2:r;
        }));
      }
      case 'incdec':{
        var ld3=LD(e.a),st3=ST(e.a),d=e.d,post=e.post;
        if(t.k==='i'&&t.sz===8)d=BigInt(d);
        var bits=!!e.a.bits;return once(lift([addrOf(e.a,u)],function(a){var cur=ld3(a),n=t.k==='p'?(cur+d)>>>0:cvt(cur+d,t),r=st3(a,n);return post?cur:bits?r:n}));
      }
      case 'call':return callx(e,u);
    }
    throw new Error('expression '+e.o);
  }
  function callx(e,u){
    var args=e.args.map(function(a){return cx(a,u)}),types=e.args.map(function(a){return a.ty}),ret=e.ty,cst=CURST,rk=forky(u);
    var direct=e.f.o==='var'&&e.f.sym.kind==='fn'?e.f.sym.name:null,F=direct?fnFor(u,direct):null;
    function pack(vals){return vals.map(function(v,i){return {v:v,t:types[i]}})}
    if(direct==='fork'&&!F&&CURF){ /* fork: run's scheduler makes the child from the calls under way (X.forkChain); in the parent this gives
                                      the child's process ID (or -1), in the child, whose calls are made again up to here (REPLAY), 0 */
      var fkSt=CURST;
      return {g:function*(){
        if(REPLAY.length){var rp=REPLAY[0],rv=replayed(e);if(rp.fork&&rp.site===e&&rp.fr===FRS[FRS.length-1]){REPLAY.shift();LAST=0;return rec(e,0,fkSt)}if(rv)return rv.v}
        LAST=yield {fork:{site:e,st:fkSt}};return rec(e,LAST,fkSt);
      }};
    }
    if(direct&&!F&&/^(_?setjmp|_sigsetjmp|BSDsetjmp)$/.test(direct)&&CURF){ /* setjmp: where it was called from, in the jmp_buf (words 2 and 3) */
      var sjAt=CURST,ea=args[0],sa=direct==='_sigsetjmp'?args[1]:null,bsd=direct==='BSDsetjmp';CURF.sj=true;
      return {g:function*(){
        var env=ea?ea.s?ea.s():yield* ea.g():0,me=SJS[SJS.length-1];
        if(me&&me.v!==undefined&&me.at===sjAt){var v=me.v;me.v=undefined;LAST=v;return v}
        if(sa||bsd)X.sjm[env]=bsd||(sa.s?sa.s():yield* sa.g())?X.hold:undefined; /* _sigstat_save(env, savemask) */
        if(sjAt.sjid===undefined){sjAt.sjid=SJSTMT.length;SJSTMT.push(sjAt)}
        if(me){M.st(T.int)(env+8,sjAt.sjid);M.st(T.int)(env+12,me.id)}
        LAST=0;return 0;
      }};
    }
    if(direct&&!F){ /* the library */
      var L=libFn(direct),noProto=!e.fn.proto;
      return {g:function*(){
        if(rk&&REPLAY.length){var rv=replayed(e);if(rv)return rv.v}
        var vals=[];for(var i=0;i<args.length;i++){var a=args[i];vals.push(a.s?a.s():yield* a.g())}
        if(++TICK>=4000){TICK=0;yield 0}
        var r=L.g?yield* L.f(pack(vals),X):L.f(pack(vals),X);
        if(X.wq.length)yield* X.pwait();
        if(noProto&&L.r==='d'&&ret.k==='i')return rk?rec(e,LAST,cst):LAST; /* a double where an int was expected: the register the caller reads has none of it */
        if(L.r!=='v'&&L.r!=='d')LAST=r|0;
        r=ret.k==='v'||ret.k==='s'?r:cvt(r===undefined?LAST:r,ret);return rk?rec(e,r,cst):r;
      }};
    }
    var fe=F?null:cx(e.f,u);
    return {g:function*(){
      if(REPLAY.length){ /* a forked child: the call it was in goes on into the next of its calls; one made before it gives what it gave */
        var rp=REPLAY[0],rv=replayed(e);if(!rp.fork&&rp.site===e&&rp.fr===FRS[FRS.length-1]){REPLAY.shift();return yield* resume(rp.ch,rp.j,rp.st)}if(rv)return rv.v}
      var f=F,vals=[];
      if(!f){var fa=fe.s?fe.s():yield* fe.g();f=FADDR[fa];if(!f)throw new Sig(fa<TEXT||fa>LNEXT?11:4,fa)}
      for(var i=0;i<args.length;i++){var a=args[i];vals.push(a.s?a.s():yield* a.g())}
      if(f.lib){var L=libFn(f.lib);var r=L.g?yield* L.f(pack(vals),X):L.f(pack(vals),X);if(L.r!=='v'&&L.r!=='d')LAST=r|0;return rec(e,ret.k==='v'?r:cvt(r===undefined?LAST:r,ret),cst)}
      return rec(e,yield* invoke(f,vals,types,e,cst),cst);
    }};
  }
  X.calls=calls;
  X.callPtr=function*(fa,vals){var f=FADDR[fa];if(!f)throw new Sig(11,fa);if(f.lib){var L=libFn(f.lib);return L.g?yield* L.f(vals,X):L.f(vals,X)}return yield* invoke(f,vals.map(function(x){return x.v}),vals.map(function(x){return x.t}))};
  function calls(g){ /* the program's calls on a stack of their own, not JavaScript's: a call yields {run}, its body runs here, and
                       what it returns or throws goes back to its caller */
    var S=[g];
    function step(m,v){
      for(;;){
        var r;
        try{r=S[S.length-1][m](v)}catch(e){S.pop();if(!S.length)throw e;m='throw';v=e;continue}
        if(r.done){S.pop();if(!S.length)return r;m='next';v=r.value;continue}
        if(r.value&&r.value.run){S.push(r.value.run());m='next';v=undefined;continue}
        return r;
      }
    }
    return {next:function(v){return step('next',v)},throw:function(e){return step('throw',e)}};
  }
  function* invoke(F,vals,types,site,st){ /* site, st: the call and its statement, when the program makes it (FRS: the calls under way) */
    if(!F.run)prepare(F);
    var oFP=FP,oSP=SP,lay=null,extra=0;
    if(F.va){ /* a function that takes a variable list (... or va_alist): every argument in memory, one after another, as the MIPS's calling
                 convention leaves them (words; doubles and long longs on an 8-byte boundary), where <stdarg.h> and <varargs.h> look for them */
      lay=[];var run=F.argBase;
      for(var k=0;k<vals.length;k++){var tk=(types&&types[k])||T.int,al=tk.k==='s'?Math.max(4,tk.al||4):tk.sz===8?8:4;run=Math.ceil(run/al)*al;lay.push(run);run+=tk.k==='s'?Math.ceil(tk.sz/4)*4:Math.max(4,tk.sz)}
      extra=Math.max(0,run-F.argEnd);
    }
    SP=(SP-F.frame-extra)&~7;
    if(SP<SB+256)throw new Sig(11,SP);
    FP=SP;
    function raw(t,o,v){
      if(t.k==='s')M.copy(FP+o,v,t.sz);
      else if(t.k==='f'||t.k==='i'&&t.sz===8)M.st(t)(FP+o,v);
      else M.st(T.uint)(FP+o,v);
    }
    for(var i=0;i<F.params.length;i++){
      var p=F.params[i],v=vals[i]===undefined?0:vals[i],at=types&&types[i];
      if(lay&&at&&i<vals.length&&((at.k==='f')!==(p.type.k==='f')||(at.sz===8)!==(p.type.sz===8))){raw(at,lay[i],v);continue} /* va_alist given a double */
      if(p.type.k==='s'){M.copy(FP+p.off,v,p.type.sz);continue}
      if(at&&at.k==='f'&&p.type.k!=='f')v=0; /* a double went where the function looks for an int */
      else if(at&&at.k!=='f'&&p.type.k==='f')v=0;
      F.pst[i](FP+p.off,cvt(v,p.type));
    }
    if(lay)for(var j=F.params.length;j<vals.length;j++)raw((types&&types[j])||T.int,lay[j],vals[j]);
    if(++TICK>=4000){TICK=0;yield 0}
    var r,fr={F:F,fp:FP,sp:SP,ofp:oFP,osp:oSP,site:site||null,st:st||null,me:null};FRS.push(fr);
    try{r=yield {run:F.run}}finally{FP=oFP;SP=oSP;FRS.splice(FRS.lastIndexOf(fr),1)} /* the body runs on the call stack below (calls), as deep as the stack it has */
    return retOf(F,r);
  }
  function retOf(F,r){ /* what a call gives its caller */
    if(r&&r.ret!==undefined){
      if(F.type.ret.k==='s'){M.copy(F.retbuf,r.ret,F.type.ret.sz);return F.retbuf}
      if(F.type.ret.k!=='f')LAST=typeof r.ret==='bigint'?Number(BigInt.asIntN(32,r.ret)):r.ret|0;
      return r.ret;
    }
    return F.type.ret.k==='s'?F.retbuf:F.type.ret.k==='f'?0:cvt(LAST,F.type.ret); /* no return: the caller gets whatever the result register held, often what the last call gave back */
  }
  /* fork: the child's calls are the parent's (ch, a copy of FRS, main's first), each entered again at the statement its call was in, with its
     frame where it was (the child's copy of the memory); the calls the child meets there that are the ones under way (REPLAY, in order)
     go on into the next frame of ch, and the fork itself gives 0; a call made there before it, and an assignment, ++ or -- (asg, opasg,
     incdec), gives what it gave in the parent without being made or stored again (vals: what each frame's statement under way did, rec). Not
     done again either way: a plain read of what the statement changed before the fork (i < n && (a[i++] = fork())) reads the changed value.
     A fork under a call the program did not make itself (a signal's handler, qsort's comparison, atexit's function) is refused: EAGAIN */
  function rec(e,v,st){var f=FRS[FRS.length-1];if(f)(f.rv||(f.rv=new Map())).set(e,{v:v,l:LAST,st:st});return v} /* what e gave last in this call, in statement st */
  function holds(x,y,seen){ /* is expression y part of expression x */
    if(x===y)return true;if(!x||typeof x!=='object')return false;seen=seen||new Set();if(seen.has(x))return false;seen.add(x);
    for(var k in x)if(!/^(sym|ty|type|fn|unit|tk)$/.test(k)&&holds(x[k],y,seen))return true;
    return false;
  }
  function forky(u){ /* can the statement being made (CURST) fork: its own expressions call fork, or anything but the library */
    var s=CURST;if(!s)return false;if(RF.has(s))return RF.get(s);
    var seen=new Set(),r=false,E=s.o==='init'?s.ini.items.map(function(it){return it.e}):[s.o==='if'||s.o==='while'||s.o==='for'||s.o==='do'?s.c:null,s.o==='for'?s.i:null,s.o==='for'?s.st:null,/^(expr|switch|return)$/.test(s.o)?s.e:null];
    function walk(x){
      if(r||!x||typeof x!=='object'||seen.has(x))return;seen.add(x);
      if(x.o==='call'&&!(x.f&&x.f.o==='var'&&x.f.sym&&x.f.sym.kind==='fn'&&x.f.sym.name!=='fork'&&!fnFor(u,x.f.sym.name))){r=true;return}
      for(var k in x)if(!/^(sym|ty|type|fn|unit|tk)$/.test(k))walk(x[k]);
    }
    E.forEach(walk);
    RF.set(s,r);return r;
  }
  function replayed(e){var rp=REPLAY[0];if(rp.fr!==FRS[FRS.length-1]||!rp.vals.has(e))return null;var x=rp.vals.get(e);LAST=x.l;return x}
  function* resume(ch,j,fkSt){
    var fr=ch[j],F=fr.F,at=j+1<ch.length?ch[j+1].st:fkSt,nf={F:F,fp:fr.fp,sp:fr.sp,ofp:fr.ofp,osp:fr.osp,site:fr.site,st:fr.st,me:null,rv:new Map(fr.vals)},r;
    FP=fr.fp;SP=fr.sp;FRS.push(nf);if(REPLAY.length)REPLAY[0].fr=nf;
    try{r=yield {run:function(){return F.runAt(at,fr.me?fr.me.id:0)}}}finally{FP=fr.ofp;SP=fr.osp;FRS.splice(FRS.lastIndexOf(nf),1)}
    return retOf(F,r);
  }
  X.forkChain=function(fk){
    if(!FRS.length||!fk.st||FRS.some(function(f,i){return i>0&&(!f.site||!f.st)}))return null;
    FLIST.forEach(function(f){if(!f.run)prepare(f)}); /* each function's own data (a struct's return buffer) in both */
    var ch=FRS.map(function(f,i){ /* what each frame's statement under way has done so far: its calls, assignments, ++ and -- */
      var at=i+1<FRS.length?FRS[i+1].st:fk.st,site=i+1<FRS.length?FRS[i+1].site:fk.site,m=new Map();
      if(f.rv)f.rv.forEach(function(x,e){if(x.st===at&&!holds(e,site))m.set(e,x)}); /* not one the call under way is part of: what that gave was
                                                                                         an earlier time through the statement (a loop's) */
      return Object.assign({},f,{vals:m,rv:null});
    }),rp=[];
    for(var j=1;j<ch.length;j++)rp.push({site:ch[j].site,ch:ch,j:j,st:fk.st,vals:ch[j-1].vals,fr:null});
    rp.push({site:fk.site,fork:true,vals:ch[ch.length-1].vals,fr:null});
    return {gen:calls(atExit(resume(ch,0,fk.st))),b:{FP:FP,SP:SP,LAST:0,TICK:0,SJS:[],SJLIVE:{},FRS:[],REPLAY:rp}};
  };
  X.bctx=function(c){ /* the running process's registers and calls, put aside and given back as run's scheduler switches */
    if(!c)return {FP:FP,SP:SP,LAST:LAST,TICK:TICK,SJS:SJS,SJLIVE:SJLIVE,FRS:FRS,REPLAY:REPLAY};
    FP=c.FP;SP=c.SP;LAST=c.LAST;TICK=c.TICK;SJS=c.SJS;SJLIVE=c.SJLIVE;FRS=c.FRS;REPLAY=c.REPLAY;
  };
  function prepare(F){
    var off=0;
    function place(l){var al=Math.max(4,align(l.type));off=Math.ceil(off/al)*al;l.off=off;off+=Math.max(4,l.type.sz)}
    F.va=F.type.va||F.params.some(function(p){return p.name==='va_alist'});
    if(F.va){F.locals.forEach(place);off=Math.ceil(off/8)*8;F.argBase=off;F.params.forEach(place);F.argEnd=off} /* the arguments last, so that what follows them can be reached */
    else{F.params.forEach(place);F.locals.forEach(place)}
    F.frame=Math.ceil((off+8)/8)*8;
    F.pst=F.params.map(function(p){return M.st(p.type)});
    if(F.type.ret.k==='s')F.retbuf=M.sbrk(F.type.ret.sz);
    F.sj=!FUN.setjmp&&!FUN._setjmp&&callsSJ(F.body,new Set()); /* a setjmp anywhere in it, a switch's cases too (made when first entered) */
    var oF=CURF;CURF=F;
    try{var body=cs(F.body,F.unit,{})}finally{CURF=oF}
    var plain=body.g||function*(){return body.s()},memo=new Map();
    function from(at){return at?enterAt(F.body,at,F.unit,{},contains,memo,F):plain}
    F.runAt=function(at,id){return F.sj?sjRun(from(at),id):from(at)()}; /* the body from its start, or from the statement at (a forked child) */
    F.run=function(){return F.runAt(null)};
    function* sjRun(g,id){ /* it calls setjmp: a longjmp to it unwinds the calls above, and the function goes on at that setjmp's statement, which
                              gives longjmp's value (its locals keep what memory holds); id: a forked child's, the parent's frame's own */
      var me={id:id||++SJN,v:undefined,at:null},fr=FRS[FRS.length-1];SJS.push(me);SJLIVE[me.id]=me;if(fr&&fr.F===F)fr.me=me;
      try{for(;;){try{return yield* g()}catch(e){if(!(e instanceof LJump)||e.to!==me)throw e;me.v=e.v;me.at=e.at;g=enterAt(F.body,e.at,F.unit,{},contains,memo,F)}}}
      finally{delete SJLIVE[me.id];SJS.splice(SJS.lastIndexOf(me),1)}
    }
  }
  function cs(s,u,ctx){var o=CURST;CURST=s;try{return cs1(s,u,ctx)}finally{CURST=o}} /* CURST: the statement being made, where a setjmp in it returns again */
  function cs1(s,u,ctx){ /* a statement: undefined, or BRK, CNT, {ret}, {go} */
    switch(s.o){
      case 'nop':return S(function(){});
      case 'expr':{var e=cx(s.e,u);return e.s?S(function(){e.s()}):{g:function*(){yield* e.g()}}}
      case 'init':{
        var sym=s.sym,parts=s.ini.items.map(function(it){
          if(it.str!==undefined){var sa=u.strAddr[it.str],n=it.max,b=u.strs[it.str];return S(function(){for(var i=0;i<n;i++)M.S8(FP+sym.off+it.off+i,i<b.length?b[i]:0)})}
          var st=it.bits?bitSt(it.bits,it.ty):M.st(it.ty),o=it.off,v=cx(it.e,u);return lift([v],function(x){st(FP+sym.off+o,x)});
        });
        var zero=sym.type.k==='a'||sym.type.k==='s',n2=sym.type.sz;
        var z=S(function(){if(zero)for(var i=0;i<n2;i++)M.S8(FP+sym.off+i,0)});
        return seq([z].concat(parts));
      }
      case 'block':return blockx(s.L,u,ctx);
      case 'label':return blockx([s],u,ctx);
      case 'if':{
        var C=cx(s.c,u),A=cs(s.a,u,ctx),B=s.b?cs(s.b,u,ctx):null;
        if(C.s&&A.s&&(!B||B.s)){var c=C.s,a=A.s,b=B?B.s:null;return S(function(){if(c())return a();if(b)return b()})}
        var ga=G(A),gb=B?G(B):null;
        return {g:function*(){var v=C.s?C.s():yield* C.g();if(v)return yield* ga();if(gb)return yield* gb()}};
      }
      case 'while':case 'for':case 'do':{
        var C2=s.c?cx(s.c,u):S(function(){return 1}),B=cs(s.s,u,ctx),bs=B.s,bg=B.g,I=s.i?cx(s.i,u):null,ST=s.st?cx(s.st,u):null,isDo=s.o==='do';
        return {g:function*(){
          if(I){if(I.s)I.s();else yield* I.g()}
          for(var first=true;;first=false){
            if(!(isDo&&first)){var v=C2.s?C2.s():yield* C2.g();if(!v)return}
            var r=bs?bs():yield* bg();
            if(r===BRK)return;
            if(r&&r!==CNT)return r;
            if(ST){if(ST.s)ST.s();else yield* ST.g()}
            if(++TICK>=4000){TICK=0;yield 0}
          }
        }};
      }
      case 'switch':{ /* a jump to the case label, wherever it stands in the body: inside a block, a loop or an if as well (Duff's device) */
        var E=cx(s.e,u),idx={},def=null,sets=new Map(),entered=new Map();
        var kids=function(st){return st.o==='block'?st.L:st.o==='if'?[st.a,st.b]:/^(while|for|do|label|case|default)$/.test(st.o)?[st.s]:[]};
        var cset=function(st){ /* the case and default labels inside st, not those of a switch inside it */
          if(!st)return new Set();
          if(sets.has(st))return sets.get(st);
          var c=new Set();sets.set(st,c);
          if(st.o==='case'||st.o==='default')c.add(st);
          if(st.o!=='switch')kids(st).forEach(function(k){cset(k).forEach(function(x){c.add(x)})});
          return c;
        };
        cset(s.s).forEach(function(x){if(x.o==='case')idx[x.v]=x;else def=x});
        var swF=CURF,entry=function(st,T){return enterAt(st,T,u,ctx,function(x,T){return cset(x).has(T)},entered,swF)};
        return {g:function*(){
          var v=E.s?E.s():yield* E.g(),T=Object.prototype.hasOwnProperty.call(idx,v)?idx[v]:def;
          if(!T)return;
          var r=yield* entry(s.s,T)();
          if(r===BRK)return;
          if(r)return r;
        }};
      }
      case 'case':case 'default':return cs(s.s,u,ctx);
      case 'break':return S(function(){return BRK});
      case 'continue':return S(function(){return CNT});
      case 'return':{
        if(!s.e)return S(function(){return {ret:undefined}});
        var R=cx(s.e,u);return lift([R],function(v){return {ret:v}});
      }
      case 'goto':{var g={go:s.name};return S(function(){return g})}
    }
    throw new Error('statement '+s.o);
  }
  function loopRest(st,C2,BG,ST2,isDo){ /* a loop entered in its body: what is left of that pass, then on as ever */
    return function*(r){
      for(var first=true;;first=false){
        if(!first){r=yield* BG()}
        if(r===BRK)return;
        if(r&&r!==CNT)return r;
        if(ST2){if(ST2.s)ST2.s();else yield* ST2.g()}
        var v=C2.s?C2.s():yield* C2.g();if(!v)return;
        if(++TICK>=4000){TICK=0;yield 0}
      }
    };
  }
  function enterAt(st,T,u,ctx,has,entered,F){ /* st, started at the statement T inside it (a case label, or a setjmp's statement): has(x, T), x holds T */
    var oF=CURF;CURF=F||CURF;try{return entry(st,T)}finally{CURF=oF}
    function entry(st,T){
      if(st===T)return G(cs(st,u,ctx));
      var key=entered.get(st);if(!key){key=new Map();entered.set(st,key)}
      if(key.has(T))return key.get(T);
      var f;
      if(st.o==='case'||st.o==='default'||st.o==='label')f=entry(st.s,T);
      else if(st.o==='if')f=entry(has(st.a,T)?st.a:st.b,T);
      else if(st.o==='switch'){var EW=entry(st.s,T);f=function*(){var r=yield* EW();return r===BRK?undefined:r}} /* inside a case: on from there */
      else if(st.o==='while'||st.o==='for'||st.o==='do'){
        var EB=entry(st.s,T),rest=loopRest(st,st.c?cx(st.c,u):S(function(){return 1}),G(cs(st.s,u,ctx)),st.st?cx(st.st,u):null,st.o==='do');
        f=function*(){var r=yield* EB();return yield* rest(r)};
      }
      else if(st.o==='block'){
        var labs=Object.create(null),flat=[];
        st.L.forEach(function(x){var y=x;while(y.o==='label'){labs[y.name]=flat.length;y=y.s}flat.push({top:x,st:y})});
        var at=-1;flat.forEach(function(x,i){if(at<0&&(x.top===T||has(x.top,T)))at=i});
        var EN=entry(flat[at].top,T),R=flat.map(function(x){return G(cs(x.st,u,ctx))});
        f=function*(){
          var r=yield* EN();
          for(var i=at+1;;i++){
            if(r){if(r.go!==undefined&&Object.prototype.hasOwnProperty.call(labs,r.go)){i=labs[r.go];r=yield* R[i]();continue}return r}
            if(i>=R.length)return;
            r=yield* R[i]();
          }
        };
      }
      else f=G(cs(st,u,ctx));
      key.set(T,f);return f;
    }
  }
  function callsSJ(x,seen,re){ /* does the tree x call setjmp (or what re matches) */
    if(!x||typeof x!=='object'||seen.has(x))return false;seen.add(x);
    if(x.o==='call'&&x.f&&x.f.o==='var'&&x.f.sym&&(re||/^(_?setjmp|_sigsetjmp|BSDsetjmp)$/).test(x.f.sym.name))return true;
    for(var k in x)if(!/^(sym|ty|type|fn|unit|tk)$/.test(k)&&callsSJ(x[k],seen,re))return true;
    return false;
  }
  /* does statement x hold statement T, itself or in what it is made of */
  function contains(x,T){
    if(!x)return false;if(x===T)return true;
    if(x.o==='block')return x.L.some(function(y){return contains(y,T)});
    if(x.o==='if')return contains(x.a,T)||contains(x.b,T);
    return /^(while|for|do|label|case|default|switch)$/.test(x.o)&&contains(x.s,T);
  }
  function seq(parts){
    if(parts.every(function(p){return p.s}))return S(function(){for(var i=0;i<parts.length;i++)parts[i].s()});
    return {g:function*(){for(var i=0;i<parts.length;i++){var p=parts[i];if(p.s)p.s();else yield* p.g()}}};
  }
  function blockx(L,u,ctx){
    var labs=Object.create(null),flat=[];
    L.forEach(function(st){while(st.o==='label'){labs[st.name]=flat.length;st=st.s}flat.push(st)});
    var C=flat.map(function(st){return cs(st,u,ctx)}),anyLab=Object.keys(labs).length>0;
    if(!anyLab&&C.every(function(c){return c.s})){var F=C.map(function(c){return c.s});return S(function(){for(var i=0;i<F.length;i++){var r=F[i]();if(r)return r}})}
    /* a statement that cannot wait runs as it is; one that can, as a generator */
    return {g:function*(){for(var i=0;i<C.length;i++){var c=C[i],r=c.s?c.s():yield* c.g();if(r){if(r.go!==undefined&&Object.prototype.hasOwnProperty.call(labs,r.go)){i=labs[r.go]-1;continue}return r}}}};
  }
  /* the globals' first values */
  var inits=[];
  units.forEach(function(u){
    u.globals.forEach(function(g){
      if(!g.init||!g.addr)return;
      var base=g.addr.a;
      g.init.items.forEach(function(it){
        if(it.str!==undefined){var b=u.strs[it.str];for(var i=0;i<it.max;i++)M.S8(base+it.off+i,i<b.length?b[i]:0);return}
        var v=cx(it.e,u),st=it.bits?bitSt(it.bits,it.ty):M.st(it.ty);inits.push(function*(){st(base+it.off,v.s?v.s():yield* v.g())});
      });
    });
  });
  var main=FUN.main;
  function* atExit(g){var code;try{code=yield* g}catch(e){if(!(e instanceof Exit))throw e;code=e.code;if(e.raw){X.raw=true;return code}}while(X.atexit.length)yield* X.callPtr(X.atexit.pop(),[]);return code} /* exit's, or main's return: atexit's functions, the last first; _exit and exec: none, and nothing of stdio's written */
  return function(argv){return calls(atExit(start(argv)))};
  function* start(argv){
    for(var i=0;i<inits.length;i++)yield* inits[i]();
    /* argc, argv and the environment, at the top of the stack */
    var V=P.env,G0=['PATH','SHELL','MAIL','TZ'],has=function(k){return P.has(V,k)}; /* login's order (HOME, PATH, LOGNAME, SHELL, MAIL, TZ), then what was added */
    var env=['HOME='+P.st.home].concat(has('PATH')?['PATH='+V.PATH]:[],['LOGNAME='+P.st.user],G0.slice(1).filter(has).map(function(k){return k+'='+V[k]}),
      Object.keys(V).filter(function(k){return G0.indexOf(k)<0&&k!=='HOME'&&k!=='LOGNAME'}).map(function(k){return k+'='+V[k]})),strs=argv.concat(env),at=STOP-16,ptrs=[];
    strs.forEach(function(s){at-=s.length+1;ptrs.push(at)});
    at&=~7;
    var vec=at-4*(strs.length+2);
    SP=vec-64;
    strs.forEach(function(s,i){M.put(ptrs[i],s)});
    for(var j=0;j<argv.length;j++)M.st(T.uint)(vec+4*j,ptrs[j]);
    for(var k=argv.length;k<strs.length;k++)M.st(T.uint)(vec+4*(k+1),ptrs[k]); /* the environment after argv's null */
    M.st(T.uint)(vec+4*(strs.length+1),0);
    M.st(T.uint)(vec+4*argv.length,0);
    var envp=vec+4*(argv.length+1);
    M.st(T.uint)(DAT.environ,envp);
    return yield* invoke(main,[argv.length,vec,envp],[T.int,ptr(ptr(T.char)),ptr(ptr(T.char))]);
  }
}

/* ---------- running a.out ---------- */
var FMAX=4194304; /* the most a file holds here: the engine's DISK (what fits goes in, the way a full disk takes it); a write past it ENOSPC.
                     Unverified (source): the real EFS would keep a file with a hole far past its end (unless the ulimit, EFBIG), and its disk is larger */
var BUFSZ=8192,PIPSIZ=10240; /* stdio's buffer for a pipe or a file (<stdio.h> BUFSIZ; the real libc's _bufsiz(stdout)); what a pipe holds (<limits.h> PIPE_BUF, PIPE_MAX) */
function run(prog,words,node){
  var M=Machine(),IN=P.stdin(),piped=P.piped(),csh=!P.bourne.sh||!P.bourne.sh();
  /* a program whose output goes straight into another a.out runs with it (P.pipeGroup), joined by a pipe (pout) that holds PIPSIZ bytes;
     the one before it, if it is one, hands over the pipe it writes into (pin) */
  var held=P.pipeHeld?P.pipeHeld():null,GRP=held&&!held.x.g.over?held.x:null,nx=P.pipeNext?P.pipeNext():null,pout=nx&&ccProg(nx.words[0])?{data:'',readers:1,writers:1}:null,pin=GRP?GRP.pb:null;
  if(pin)IN=null;
  var me={state:'ready',h:null,g:null,shut:false};
  /* lone: not in a pipeline nor a background job, the shell waits for this process alone (SVR3 sh service.c await, csh's pjwait: its own
     children); a child still running when it has ended (an orphan, init's now: 31-exit.c) does not hold the shell's prompt. The orphans
     run on at once, their sleeps skipped (SKEW), and what they write to the terminal goes after the prompt (P.afterPrompt), no notice of
     their end. unverified (source): qemu-irix loses the orphan's output (g3-irix realout/u12.out); there it comes as the time goes by */
  var lone=!nx&&!GRP&&!(P.asideNow&&P.asideNow());me.skew=0;me.late='';
  function tl(t,cls,cb,o){if(lone&&ROOT.done&&CUR!==ROOT&&!piped){me.late+=t+(o&&o.open?'':'\n');if(cb)cb();return}return P.typeLine(t,cls,cb,o)} /* a line on the terminal, an orphan's kept for after the prompt */
  function shut(){if(me.shut)return;me.shut=true;if(pout)pout.writers--;if(pin)pin.readers--} /* its ends of the pipes close as it ends */
  /* stdio's write(2) into the pipe: what does not fit waits (wq) until the reader has taken enough, as a write of PIPE_BUF bytes or
     less goes in whole; a pipe no one reads gives SIGPIPE, also to a writer waiting for room */
  var wq=[];
  function toPipe(t){if(!pout.readers)throw new Sig(13);wq.push(t)}
  function room(n){return {get data(){return {length:pout.data.length+n>PIPSIZ?Infinity:0}},get readers(){return pout.readers},get writers(){return pout.writers}}} /* what the writer waits on: the pipe has room for n */
  function fits(){while(wq.length&&pout.data.length+wq[0].length<=PIPSIZ)pout.data+=wq.shift();return !wq.length}
  var X={M:M,libs:prog.libs||{},seed:1,pid:P.newPid(),t0:Date.now(),IN:IN,piped:piped,errno:0,files:{},gl:false,wq:wq,pin:pin,sigs:{},act:{},hold:0,psig:0,chold:0,sjm:{},badbuf:{},pend:[],alarmAt:0,fds:{0:{std:0},1:{std:1},2:{std:2}}};
  X.freeFd=function(){for(var i=0;i<20;i++)if(!X.fds[i])return i;return -1}; /* the lowest descriptor not open */
  var outb=['',''],nextFile=3;
  X.out=function(fd,s){
    var k=fd===2?1:0;outb[k]+=s;
    if(k===0&&pout&&X.lbuf){toPipe(outb[0]);outb[0]='';return} /* setbuf or setvbuf made it unbuffered */
    if(k===0&&X.nbf){outPart();return} /* unbuffered (setbuf(stdout, NULL), _IONBF): each write goes out as it is made */
    if(k===0&&pout){while(outb[0].length>=BUFSZ){var t=outb[0].slice(0,BUFSZ);outb[0]=outb[0].slice(BUFSZ);toPipe(t)}return} /* the stdio buffer, each time it is full */
    var cut=outb[k].lastIndexOf('\n');
    if(cut<0)return;
    if(k===0&&piped&&!X.lbuf&&outb[0].length<BUFSZ)return; /* a pipe or a file gets the stdio buffer when it is full */
    if(k===0&&!piped&&X.fbf&&outb[0].length<BUFSZ)return; /* a terminal's too, after setvbuf(stdout, ..., _IOFBF, ...) */
    var L=outb[k].slice(0,cut).split('\n');outb[k]=outb[k].slice(cut+1);
    L.forEach(function(l){tl(l,k?'err':undefined)});
  };
  X.err=function(s){X.out(2,s)};
  X.wout=function(fd,s){ /* write(2) on 1 or 2: past stdio's buffer, before what it still holds */
    if(fd===2){X.out(2,s);return}
    if(pout){toPipe(s);return}
    var held=outb[0];outb[0]=s;lines(0);outb[0]+=held;
  };
  function outPart(){if(pout){if(outb[0]){toPipe(outb[0]);outb[0]=''}return}lines(0);if(outb[0]){tl(outb[0],undefined,null,{open:true});outb[0]=''}} /* stdout's buffer written out, a line left open */
  X.held=function(){return outb[0].length};X.atexit=[];X.drop=function(){outb[0]=''};
  /* processes: the program's own (PT: this one, ROOT, then each child as it is forked). The one running (CUR) has its state in X, the memory,
     stdio's buffers (outb) and build's registers and calls; the others' are put aside (ctx) until it is their turn. zombies: a process's
     children that have ended and wait to be reaped */
  X.zombies=[];
  var ROOT={pid:X.pid,seq:0,cond:null},PT=[ROOT],CUR=ROOT,FORKS=0;
  X.envList=function(){var p=M.ld(T.uint)(X.envAt()),L=[];for(;p&&M.ld(T.uint)(p);p+=4)L.push(M.str(M.ld(T.uint)(p)));return L};
  X.pipeRef=function(d,n){if(d&&d.p){if(d.w)d.p.writers+=n;else d.p.readers+=n}};
  X.closeFd=function(fd){var d=X.fds[fd];if(!d)return;delete X.fds[fd];X.pipeRef(d,-1);if(fd<3)X.stdMap(fd)};
  X.stdMap=function(k){ /* stdin's, stdout's or stderr's stdio once its descriptor has changed: on a pipe or a file, or the terminal again */
    if(k>2)return;var d=X.fds[k],f=X.files[k];
    if(f&&f.wr&&(f.pipe||f.name!==undefined)){qflush(f);flushFile(f)}
    if(!d){X.files[k]={fd:k,closed:true};return}
    if(d.std!==undefined){delete X.files[k];return}
    var F={fd:k,rd:k===0,wr:k>0,buf:'',src:'',all:'',text:'',eof:false},p=d.p||d.f&&d.f.pipe,nm=d.o?d.o.name:d.f&&d.f.name;
    if(p)F.pipe=p;
    else if(nm!==undefined){var t=X.fileStr(nm),at=d.o?d.o.pos:t.length;F.name=nm;if(k===0){F.buf=F.src=t.slice(at);F.filled=true}else F.text=t.slice(0,at)}
    else{X.files[k]={fd:k,closed:true};return}
    X.files[k]=F;
  };
  function childEnv(env,cwd){ /* what system, popen and exec run gets the program's environ (putenv's changes) and its chdir's directory;
                                 back() gives the shell its own again */
    var back=P.keep(),E=P.env,L=env||X.envList();
    Object.keys(E).forEach(function(k){delete E[k]});
    L.forEach(function(s){var i=s.indexOf('=');if(i>0)E[s.slice(0,i)]=s.slice(i+1)});
    if(cwd&&P.find(cwd,true))P.st.cwd=cwd;
    return back;
  }
  var SHAREDX={M:1,libs:1,t0:1,IN:1,piped:1,gl:1,wq:1,pin:1,iobBase:1,errnoAt:1}; /* what the program's processes have in common */
  function own(k){var d=Object.getOwnPropertyDescriptor(X,k);return d&&!d.get&&typeof d.value!=='function'&&!SHAREDX[k]}
  function xsnap(){ /* a copy of the process for its child: memory, stdio's buffers and streams, descriptors (a file's offset and a pipe
                       shared), signals, the library's own state */
    var plain={},fm=new Map(),files={},fds={},c;
    Object.keys(X).forEach(function(k){if(own(k)&&k!=='files'&&k!=='fds'&&k!=='zombies')plain[k]=X[k]});
    try{c=structuredClone(plain)}catch(e){c={};Object.keys(plain).forEach(function(k){var v=plain[k];c[k]=Array.isArray(v)?v.slice():v&&typeof v==='object'?Object.assign({},v):v})}
    Object.keys(X.files).forEach(function(k){var f=X.files[k],g=Object.assign({},f);fm.set(f,g);files[k]=g});
    Object.keys(X.fds).forEach(function(k){var d=X.fds[k];fds[k]=d.f?Object.assign({},d,{f:fm.get(d.f)||d.f}):d});
    c.files=files;c.fds=fds;c.zombies=[];
    return {x:c,mem:M.snap(),outb:outb.slice()};
  }
  function xout(){var c={};Object.keys(X).forEach(function(k){if(own(k)){c[k]=X[k];delete X[k]}});return {x:c,mem:M.state(),outb:outb.slice(),b:X.bctx()}} /* the running process put aside */
  function xin(S){Object.keys(X).forEach(function(k){if(own(k))delete X[k]});Object.keys(S.x).forEach(function(k){X[k]=S.x[k]});M.restore(S.mem);outb[0]=S.outb[0];outb[1]=S.outb[1];X.bctx(S.b)}
  function px(p){return p===CUR?X:p.ctx.x} /* a process's own state, whether it runs or not */
  function switchTo(q){ /* the processor to q */
    if(q===CUR)return;
    CUR.gen=gen;CUR.input=input;CUR.ctx=xout();
    CUR=q;xin(q.ctx);q.ctx=null;gen=q.gen;input=q.input;q.gen=null;q.input=undefined;q.since=clockMs();
  }
  X.self=function(){return CUR};
  X.liveKids=function(p,pid){return PT.some(function(q){return q.ppid===p.pid&&!q.done&&(pid<=0||q.pid===pid)})};
  X.forkProc=function(fk){ /* fork(2): the child, ready to run; null: EAGAIN (too many, or a fork under a call the program did not make) */
    var c=PT.filter(function(p){return !p.done}).length<=20?X.forkChain(fk):null;
    if(!c){X.errno=11;return null}
    var S=xsnap(),x=S.x,pid=P.newPid();
    Object.keys(X.fds).forEach(function(fd){X.pipeRef(X.fds[fd],1)});
    x.ppid=X.pid;x.pid=pid;x.alarmAt=0;x.psig=0;x.pend=[];x.cut=0;x.isKid=true;x.woke=false;delete x.raw;
    var kid={pid:pid,ppid:X.pid,seq:++FORKS,gen:c.gen,ctx:{x:x,mem:S.mem,outb:S.outb,b:c.b},cond:null};
    PT.push(kid);return kid;
  };
  X.sendSig=function(pid,s){ /* kill(2) among the program's processes: -1 none such; 1 this one is among them, 2 one asleep was woken */
    var L=PT.filter(function(p){return !p.done&&(pid>0?p.pid===pid:pid===0||pid===-1||-pid===ROOT.pid)}),r=0;
    if(!L.length)return pid>0&&PT.some(function(p){return !p.done&&px(p).zombies.some(function(z){return z.pid===pid})})?0:-1;
    L.forEach(function(p){if(p===CUR){r|=1;return}if(s){px(p).pend.push(s);if(p.cond)r|=2}});
    return r;
  };
  function due(p){var x=px(p),t=clockMs();return x.pend.length>0||!!x.alarmAt&&t>=x.alarmAt||!!p.until&&t>=p.until} /* a signal or the time has come */
  function ready(p){return !p.done&&(!p.cond||due(p)||!!p.cond())}
  function nextReady(){var i=PT.indexOf(CUR);for(var k=1;k<=PT.length;k++){var q=PT[(i+k)%PT.length];if(q!==CUR&&ready(q))return q}return null} /* in turn */
  function runnable(){ /* the running process, or the next that can run; false: all sleep */
    if(PT.length>1){ /* one asleep that a signal or its time wakes runs before one that has not slept (SVR3 os/slp.c setrun: runrun), and one
                        that has run on for a second gives way (unverified (source): the real quantum) */
      var w=PT.filter(function(q){return q!==CUR&&q.cond&&!q.done&&due(q)})[0]||(CUR.since&&clockMs()-CUR.since>1000&&ready(CUR)?nextReady():null);
      if(w)switchTo(w);
    }
    if(!ready(CUR)){var q=nextReady();if(!q)return false;switchTo(q)}
    CUR.cond=null;CUR.until=0;return true;
  }
  function idle(){ /* all asleep: how long until a timer may wake one */
    var t=clockMs(),w=250;
    PT.forEach(function(p){if(p.done)return;var x=px(p);if(x.alarmAt)w=Math.min(w,x.alarmAt-t);if(p.until)w=Math.min(w,p.until-t)});
    return Math.max(1,Math.ceil(w));
  }
  function stuck(){return ROOT.done&&PT.every(function(p){return p.done||!px(p).alarmAt&&!p.until&&!px(p).pend.length})} /* the program has ended and those left sleep for good */
  function reap(par,k,st){var x=px(par);if((x.sigs[18]>>>0)===1)return;x.zombies.push({pid:k.pid,seq:k.seq,st:st});if((x.sigs[18]>>>0)>2)x.pend.push(18)} /* SIGCLD caught: delivered */
  function kidEnd(how){ /* a child has ended (exit or main's return; _exit or exec: X.raw; a signal): what stdio holds written (not after
                           _exit, exec or a signal), its descriptors closed, a core, its status for its parent; true: the program is over */
    if(how.sig===undefined&&!X.raw){
      Object.keys(X.files).forEach(function(f){qflush(X.files[f]);flushFile(X.files[f])});
      if(pout){if(outb[0]){toPipe(outb[0]);outb[0]=''}}else{lines(0);if(outb[0]){tl(outb[0],undefined,null,{open:true});outb[0]=''}}
      lines(1);if(outb[1]){tl(outb[1],'err',null,{open:true});outb[1]=''}
    }
    if(how.sig!==undefined&&CORE[how.sig]){var cp=pathIn(X,'core'),cn=P.writeFile(cp,[],false)&&P.find(cp,true);if(cn){cn.bin=true;cn.size=Math.max(65536,M.brk-DB+SSZ/4);cn.mode='-rw-r--r--'}}
    Object.keys(X.fds).forEach(function(fd){X.closeFd(+fd)});
    var k=CUR,par=null;k.done=true;PT.splice(PT.indexOf(k),1);
    PT.forEach(function(q){if(q.ppid===k.pid){q.ppid=1;px(q).ppid=1}if(q.pid===k.ppid&&!q.done)par=q}); /* its own children go to init */
    if(par)reap(par,k,how.sig!==undefined?how.sig|(CORE[how.sig]?128:0):((how.code|0)&255)<<8);
    var to=par||ROOT;xout();CUR=to;xin(to.ctx);to.ctx=null;gen=to.gen;input=to.input;to.gen=null;to.input=undefined;to.since=clockMs(); /* its parent, woken from wait, runs first */
    if(ROOT.done&&PT.every(function(p){return p.done})){finish(ROOT.code);return true}
    return false;
  }
  function rootEnd(code){ /* the program's own process has ended: true when it is over; otherwise its children run on, its stdio written and its
                             descriptors closed (a child reading its pipe gets the end), and the shell gets its status when they have ended
                             too (lone: at once, as far as it can tell; see run) */
    ROOT.done=true;ROOT.code=code;me.endT=clockMs();me.endR=me.endT-SKEW;
    if(PT.every(function(p){return p.done})){finish(code);return true}
    PT.forEach(function(q){if(q.ppid===ROOT.pid){q.ppid=1;px(q).ppid=1}}); /* its children go to init */
    if(!X.raw){Object.keys(X.files).forEach(function(k){qflush(X.files[k]);flushFile(X.files[k])});if(!pout)lines(0);lines(1)}
    Object.keys(X.fds).forEach(function(fd){X.closeFd(+fd)});
    return false;
  }
  X.pwait=function*(){while(pout&&wq.length){if(!pout.readers)throw new Sig(13);if(!fits())yield {pipe:room(wq[0].length),want:'w'}}}; /* after a library call: its write waits for room */
  function lines(k){var s=outb[k],i=s.lastIndexOf('\n');if(i<0)return;outb[k]=s.slice(i+1);s.slice(0,i).split('\n').forEach(function(l){tl(l,k?'err':undefined)})}
  function partial(){ /* what waits at the end of the line when the program reads the terminal: the prompt; stdout into a pipe or file keeps its own */
    lines(1);var s=outb[1];outb[1]='';
    if(!piped&&!X.fbf){lines(0);s=outb[0]+s;outb[0]=''} /* reading the terminal writes out the line-buffered streams (filbuf.c) */
    return s;
  }
  function drain(k){lines(k);var s=outb[k];outb[k]='';if(s)tl(s,k?'err':undefined)}
  X.iob=function(i){return X.iobBase+16*i};
  X.sout=function(s){if(X.badbuf[X.iob(1)])throw new Sig(11);if(moved(1)){X.fout(X.iob(1),s);return}X.out(1,s)}; /* printf, puts ...: stdout's stdio */
  function moved(k){var f=X.files[k];return !!f&&(f.name!==undefined||f.closed||!!f.pipe)} /* a standard stream freopen put on a file, or closed */
  X.file=function(a){
    if(a===X.iob(0))return X.files[0]||(X.files[0]={fd:0,buf:'',rd:true,tty:!IN&&!pin});
    if(a===X.iob(1))return X.files[1]||(X.files[1]={fd:1,wr:true});
    if(a===X.iob(2))return X.files[2]||(X.files[2]={fd:2,wr:true});
    return X.files[a]||null;
  };
  X.fout=function(a,s,how){ /* how: 's' fputs, 'c' putc and fputc, 'w' write(2) on the stream's descriptor */
    var f=X.file(a);
    if(!f||how!=='w'&&X.badbuf[a])throw new Sig(11,a);
    if(!f.wr)return false;
    if((f.fd===1||f.fd===2)&&f.name===undefined&&!f.pipe){X.out(f.fd,s);return true}
    if(f.rs!==undefined&&how!=='w'){ /* an "r+", "w+" or "a+" stream written after a read with no fseek between: stdio puts it into its read buffer
      where the reading stands (fputs's memccpy its NUL after it too), and fflush writes the buffer from its start up to there at the file's
      offset, the end of what was read: the end of a file this small. putc and fputc do not mark the stream as writing: theirs is never
      written (libc-port fputs.c, flsbuf.c; the real one under qemu-irix) */
      if(f.q===undefined)f.q=f.text.slice(f.rs,f.text.length-f.buf.length);
      f.q+=s;if(how!=='c')f.wrt=true;
      f.buf=how==='s'&&f.buf.length>s.length?'\0'+f.buf.slice(s.length+1):f.buf.slice(s.length);
      return true;
    }
    if(f.nowr&&!f.pipe&&f.pcmd===undefined)return true; /* fdopen's on a descriptor that cannot write: its flush throws the text away, so nothing is kept */
    if((f.pipe||f.pcmd!==undefined)&&f.text.length+s.length>4*FMAX){f.bad=true;X.errno=28;return false} /* a pipe's or popen's: kept until it is handed on, so
      no more than 4*FMAX of it (the sim's own bound, unverified (source): a real one's writer blocks until the reader takes it) */
    if(!f.pipe&&f.pcmd===undefined&&!f.nowr&&(f.at!==undefined?f.at:f.ov?f.text.length-f.buf.length:f.text.length)+s.length>FMAX){ /* past what a
      file holds here (FMAX; a file's stream only: a pipe's, popen's or fdopen's on a descriptor that cannot write never runs out of room): stdio's
      write of its buffer fails (ENOSPC), what was in it lost; the call gives EOF and fclose -1. Unverified (source): the real one's putc takes
      the character into its buffer and only the write that empties it fails */
      if(f.at===undefined&&!f.ov&&f.text.length<=FMAX)f.text+=s.slice(0,FMAX+1-f.text.length); /* the engine's own "No space left on device" when it is written */
      f.bad=true;X.errno=28;return false;
    }
    if(f.at!==undefined){f.text+='\0'.repeat(f.at-f.text.length);f.buf='';f.ov=true;delete f.at} /* after a seek past the end: zero bytes up to there */
    if(f.ov){var p=f.text.length-f.buf.length;f.text=f.text.slice(0,p)+s+f.text.slice(p+s.length);f.buf=f.text.slice(p+s.length);return true} /* r+: over the file from where it has been read to */
    f.text+=s;if(f.ap!==undefined)f.ap+=s.length;return true;
  };
  X.getc=function*(a){
    var f=typeof a==='object'?a:X.file(a);
    if(!f)throw new Sig(11,a);
    if(!f.rd)return -1;
    if(f.fd>=3)f.filled=true; /* stdio's first read takes in the whole of a small file */
    while(!f.buf.length){
      if(f.eof||f.str)return -1;
      if(f.pipe){var pp=f.pipe;if(pp.data.length){f.buf=pp.data.slice(0,BUFSZ);pp.data=pp.data.slice(f.buf.length);continue}if(!pp.writers){f.eof=true;return -1}yield {block:function(){return pp.data.length>0||!pp.writers}};continue} /* a pipe(2) made: what is in it, EOF once no one can write */
      if(f.fd!==0||f.name!==undefined||f.nowr){f.eof=true;delete f.rs;delete f.q;delete f.wrt;return -1} /* the end: stdio's buffer is empty again */
      if(f.fd===0&&X.raw0){f.buf=X.raw0;X.raw0='';if(IN)f.inFill=true;continue} /* what read(2) left of the line */
      if(pin){if(pin.data.length){f.buf=pin.data.slice(0,BUFSZ);pin.data=pin.data.slice(BUFSZ);continue}if(!pin.writers){f.eof=true;return -1}yield {pipe:pin,want:'r'};continue} /* the pipe from the program before it: it waits for what that writes */
      if(IN){if(!IN.length){f.eof=true;return -1}f.inFill=true;var l=IN.shift();f.buf=l+(IN.length||!IN.open?'\n':'');continue}
      if(outb[0]&&outb[0].indexOf('\n')<0||outb[1]){} /* what is waiting on the line is the prompt */
      var got=yield {read:true};
      if(got&&got.again)continue; /* ^C with SIGINT ignored: the read goes on */
      if(got&&got.intr){X.errno=4;return -1} /* a caught signal: the read gives up, EINTR */
      if(got===null){f.eof=true;return -1}
      f.buf=got+'\n';
    }
    var c=f.buf.charCodeAt(0)&255;
    if(f.rd&&f.wr&&f.fd>=3){if(f.rs===undefined)f.rs=f.text.length-f.buf.length;if(f.q!==undefined)f.q+=f.buf.charAt(0)} /* rs: where stdio's read buffer begins */
    f.buf=f.buf.slice(1);return c;
  };
  X.scan=function*(a,fmt,A){ /* SVR3's doscan, for the common conversions */
    var f=typeof a==='object'?a:X.file(a),n=0,i=0,pend=-2;
    if(!f)throw new Sig(11,a);
    function* gc(){if(pend!==-2){var c=pend;pend=-2;return c}return yield* X.getc(f)}
    function ug(c){pend=c}
    while(i<fmt.length){
      var fc=fmt.charAt(i);
      if(/\s/.test(fc)){i++;var c;do{c=yield* gc()}while(c>=0&&/\s/.test(String.fromCharCode(c)));ug(c);continue}
      if(fc!=='%'||fmt.charAt(i+1)==='%'){var c2=yield* gc();if(fc==='%')i++;i++;if(c2!==fc.charCodeAt(0)){ug(c2);break}continue}
      var m=/^%(\*)?(\d+)?([hlL]?)([dioxXufeEgsc\[n])/.exec(fmt.slice(i));
      if(!m)break;
      i+=m[0].length;
      var skip=!!m[1],w=m[2]?+m[2]:Infinity,cv=m[4],set=null;
      if(cv==='['){var k=fmt.indexOf(']',i+(fmt.charAt(i)===']'||fmt.charAt(i)==='^'&&fmt.charAt(i+1)===']'?2:0));set=fmt.slice(i,k<0?fmt.length:k);i=k<0?fmt.length:k+1}
      if(cv==='n'){if(!skip)M.st(T.int)(A.word(),0);continue}
      var c3;
      if(cv!=='c'&&cv!=='['){do{c3=yield* gc()}while(c3>=0&&/\s/.test(String.fromCharCode(c3)));}else c3=yield* gc();
      if(c3<0){if(!n)n=-1;break}
      var s='';
      if(cv==='c'){if(w===Infinity)w=1;while(c3>=0&&s.length<w){s+=String.fromCharCode(c3);if(s.length<w)c3=yield* gc()}if(!skip){M.put(A.word(),s,false);n++}continue}
      var ok;
      if(cv==='s'){ok=function(ch){return !/\s/.test(ch)}}
      else if(cv==='['){var neg=set.charAt(0)==='^',body=neg?set.slice(1):set;ok=function(ch){var inSet=body.indexOf(ch)>=0||body.split('').some(function(x,j){return x==='-'&&j>0&&j<body.length-1&&ch>=body.charAt(j-1)&&ch<=body.charAt(j+1)});return neg?!inSet:inSet}}
      else if(/[feEg]/.test(cv)){ok=function(ch,sofar){return /^[-+]?(\d*\.?\d*([eE][-+]?\d*)?)$/.test(sofar+ch)}}
      else{var base=cv==='o'?8:cv==='x'||cv==='X'?16:10;ok=function(ch,sofar){if(sofar===''&&/[-+]/.test(ch))return true;if(base===16&&/^[-+]?0$/.test(sofar)&&/[xX]/.test(ch))return true;var d=parseInt(ch,16);return !isNaN(d)&&d<base}}
      while(c3>=0&&s.length<w&&ok(String.fromCharCode(c3),s)){s+=String.fromCharCode(c3);c3=yield* gc()}
      ug(c3);
      if(!s||/^[-+]$/.test(s)){break}
      if(skip)continue;
      var dst=A.word();
      if(cv==='s'||cv==='['){M.put(dst,s)}
      else if(/[feEg]/.test(cv)){var v=parseFloat(s)||0;if(m[3]==='l'||m[3]==='L')M.st(T.double)(dst,v);else M.st(T.float)(dst,v)}
      else{var iv=parseInt(s,cv==='o'?8:cv==='x'||cv==='X'?16:10)||0;if(m[3]==='h')M.st(T.short)(dst,iv);else M.st(T.int)(dst,cvt(iv,T.int))}
      n++;
    }
    if(pend>=0&&f.buf!==undefined)f.buf=String.fromCharCode(pend)+f.buf;
    return n;
  };
  /* read(2) on 0: what the terminal or the pipe gives, a line at a time from the terminal; null for EINTR. Once stdio has read a file given
     as input, its buffer holds up to BUFSZ of it */
  X.rawIn=function*(n){
    var f0=X.files[0];
    if(f0&&f0.inFill&&IN){var k=f0.buf.length;while(IN.length&&k<BUFSZ){var l0=IN.shift()+(IN.length||!IN.open?'\n':'');f0.buf+=l0;k+=l0.length}}
    while(!X.raw0){
      if(pin){if(pin.data.length){X.raw0=pin.data;pin.data='';break}if(!pin.writers)return '';yield {pipe:pin,want:'r'};continue}
      if(IN){if(!IN.length)return '';X.raw0=IN.shift()+(IN.length||!IN.open?'\n':'');break}
      var got=yield {read:true};
      if(got&&got.again)continue;
      if(got&&got.intr)return null;
      if(got===null)return '';
      X.raw0=got+'\n';
    }
    var s=X.raw0.slice(0,n);X.raw0=X.raw0.slice(s.length);return s;
  };
  /* a file as the bytes read(2) and write(2) see, and back */
  X.fileStr=function(name){var n=P.find(name);if(!n||n.type!=='f')return '';var L=P.text(n),t=P.joined(L);return t+(t&&!/\n$/.test(t)&&!L.open?'\n':'')};
  X.putStr=function(name,t){var L=t.split('\n'),open=L[L.length-1]!=='';if(!open)L.pop();if(open)L.open=true;return P.writeFile(name,L,false)}; /* false: the engine would not */
  /* popen's stream: "r" reads what the command printed, "w" keeps what is written for the command */
  X.popen=function(cmd,r){
    var a=null;for(var i=3;i<20;i++)if(!X.files[X.iob(i)]){a=X.iob(i);break}
    var fd=X.freeFd();if(!a||fd<0){X.errno=24;return 0}
    var text=r?r.lines.map(function(l){return l+'\n'}).join(''):'';
    var F=X.files[a]={fd:fd,rd:!!r,wr:!r,buf:text,src:text,text:'',eof:false,pcmd:cmd,pst:r?r.st:0};
    X.fds[fd]={f:F,a:a};return a;
  };
  X.fopen=function(name,mode){
    if(name!=='')name=P.norm(pathIn(X,name)); /* the file itself, wherever the program goes after */
    var n=P.find(name);
    if(/^r/.test(mode)){
      if(!n){X.errno=2;return 0}
      if(n.type==='d'&&/\+/.test(mode)){X.errno=21;return 0}
      if(n.type==='d'||P.unread(n).prot||!P.may(n,'r')){X.errno=n.type==='d'?21:13;if(n.type!=='d')return 0}
    }
    var text=n&&n.type==='f'?P.joined(P.text(n)):'';
    if(/^[wa]/.test(mode)){
      if(n&&n.type==='d'){X.errno=21;return 0}
      if(!P.writeFile(name,mode.charAt(0)==='a'&&n?P.text(n):[],false)){X.errno=13;return 0}
    }
    var a=null;for(var si=3;si<20;si++)if(!X.files[X.iob(si)]){a=X.iob(si);break} /* the first free stream, and the lowest free descriptor */
    var fd=X.freeFd();
    if(!a||fd<0){X.errno=24;return 0}
    var F=X.files[a]={fd:fd,name:name,rd:/^r|\+/.test(mode),wr:/^[wa]|\+/.test(mode),buf:/^r|^a.*\+/.test(mode)?(text+(text&&!/\n$/.test(text)&&n&&!P.text(n).open?'\n':'')):'',all:text,text:/^a|^r.*\+/.test(mode)?text:'',ov:/^r.*\+/.test(mode),eof:false};
    F.src=F.buf;F.app=/^a/.test(mode); /* src: the file as it was read; app: it writes at the end; "a+" reads from the start (the real one) */
    X.fds[fd]={f:F,a:a};
    return a;
  };
  function flushFile(f){
    if(f&&f.wr&&f.nowr){if(f.text){f.text='';f.bad=true}return} /* fdopen's stream on a descriptor that cannot write */
    if(f&&f.wr&&f.pipe){if(f.text){f.pipe.data+=f.text;f.text=''}return}
    if(f&&f.wr&&f.name!==undefined&&f.text!==undefined){var L=f.text.split('\n'),open=L[L.length-1]!=='';if(!open)L.pop();if(open)L.open=true;P.writeFile(f.name,L,false)}}
  function qflush(f){ /* fflush of a stream written into its read buffer (fout): what it holds from the buffer's start, at the end; ftell then
                        counts a whole empty buffer (BUFSIZ) back from there */
    if(!f||f.q===undefined)return;
    f.buf='';if(!f.wrt)return;
    f.text+=f.q;f.lost=true;delete f.q;delete f.rs;delete f.wrt;
  }
  X.fclose=function(a,force){ /* a standard stream only when freopen put it on a file (or force: freopen's own close) */
    var f=X.file(a),k=a===X.iob(0)?0:a===X.iob(1)?1:a===X.iob(2)?2:a;if(!f||f.closed)return -1;
    if(f.fd<3&&k!==a&&!force&&f.name===undefined&&!f.pipe)return -1;
    qflush(f);flushFile(f);
    if(k!==a)X.files[k]={fd:f.fd,closed:true};else delete X.files[a];
    if(X.fds[f.fd]&&X.fds[f.fd].f===f)X.closeFd(f.fd);
    if(f.bad){delete f.bad;return -1}return 0;
  };
  X.flushAll=function(a){ /* fflush: stdout's line so far too, the next output going on in it */
    if(!a||a===X.iob(1))outPart();
    Object.keys(X.files).forEach(function(k){if(!a||X.files[k]===X.file(a))qflush(X.files[k]);flushFile(X.files[k])});
  };
  var main;
  try{main=build(prog.units,X)}catch(e){if(e instanceof Sig){killed(e);return}throw e}
  var gen=main([words[0]].concat(words.slice(1))),input;
  function finish(code){
    if(RUNNING===me)RUNNING=null;
    if(X.raw&&me.fin===undefined){outb[0]='';X.files={}} /* _exit, or an exec: stdio's buffers are not written */
    if(pout){ /* exit's flush: its write waits for room in the pipe like any other, and the reader's going gives SIGPIPE */
      if(outb[0]){wq.push(outb[0]);outb[0]=''}
      if(wq.length&&!pout.readers){killed(new Sig(13));return}
      if(!fits()){me.state='blocked';me.pb=room(wq[0].length);me.want='w';me.fin=code;return}
    }
    Object.keys(X.files).forEach(function(k){qflush(X.files[k]);flushFile(X.files[k])});
    lines(0);lines(1);
    var t0=outb[0],t1=outb[1];outb[0]=outb[1]='';
    if(t0)P.typeLine(t0,undefined,null,{open:!piped&&!t1});
    if(t1)P.typeLine(t1,'err',null,{open:true}); /* a last line with no newline: the shell's prompt follows it there (csh sh.c printprompt, sh's prs(ps1): no
                                                    newline before it; unverified (source)) */
    if(me.late&&P.afterPrompt){var LL=me.late.split('\n');me.late='';if(LL[LL.length-1]==='')LL.pop();else LL.open=true;P.afterPrompt(LL)} /* the orphans' output */
    if(me.g){shut();me.g.exited(me,{code:(code|0)&255,sig:0});return}
    P.status((code|0)&255);
  }
  function killed(e){ /* the process ends on a signal: what stdio still held is lost; the shell says how it ended, and the kernel leaves a core */
    if(RUNNING===me)RUNNING=null;
    if(e.sig===13){outb[0]='';wq.length=0;drain(1);Object.keys(X.files).forEach(function(k){flushFile(X.files[k])});if(me.g){shut();me.g.exited(me,{code:141,sig:13});return}P.status(141);return} /* SIGPIPE: no core, and the shells say nothing */
    var names={4:'Illegal instruction',6:'Abort',8:'Floating exception',10:'Bus error',11:csh?'Segmentation fault':'Memory fault'};
    if(!CORE[e.sig]){ /* one that leaves no core: csh's words for it (none for SIGINT), sh's sysmsg[] */
      outb[0]='';drain(1);var say=e.sig===2?'':csh?CSHSIG[e.sig]||'Signal '+e.sig:SHSIG[e.sig]||'Signal '+e.sig;
      if(say)P.typeLine(say,'err');
      if(me.g){shut();me.g.exited(me,{code:128+e.sig,sig:e.sig});return}
      P.status(128+e.sig);return;
    }
    names[3]='Quit';names[5]='Trace/BPT trap';names[7]='EMT trap';names[12]='Bad system call';
    outb[0]=''; /* stdout's buffer: a terminal's unfinished line, or a pipe's whole buffer */
    drain(1);
    var core=P.writeFile('core',[],false),cn=core&&P.find('core',true);
    if(cn){cn.bin=true;cn.size=Math.max(65536,M.brk-DB+SSZ/4);cn.mode='-rw-r--r--'}
    P.typeLine(names[e.sig]+(cn?csh?' (core dumped)':' - core dumped':''),'err');
    if(me.g){shut();me.g.exited(me,{code:128+e.sig,sig:e.sig});return}
    P.status(128+e.sig);
  }
  /* a signal delivered while the program runs (alarm's SIGALRM, a ^C it catches): its handler is called where the program is, and the
     program goes on; a longjmp or exit from the handler goes on in the program, as from there */
  function* sigRun(g,s,inp){
    var th=null,r;
    try{yield* X.deliver(s)}catch(e){if(!(e instanceof LJump)&&!(e instanceof Exit))throw e;th=e}
    r=th?g.throw(th):g.next(inp);
    for(;;){if(r.done)return r.value;inp=yield r.value;r=g.next(inp)}
  }
  X.deliver=function*(s){
    var b=sbit(s);
    if(X.hold&b){X.psig=(X.psig|b)>>>0;return} /* held: it waits */
    var h=X.sigs[s]>>>0;
    if(h===1||h===2)return; /* ignored, or SIG_HOLD given to signal() */
    if(h===0&&(s===20||s===21||s===29||s===30)){ /* SIGSTOP, SIGTSTP, SIGTTIN, SIGTTOU by default: the process stops, as at a ^Z, and csh
        says why ("Stopped (signal)", "Stopped", "Stopped (tty input)", "Stopped (tty output)"); it goes on at fg, bg or SIGCONT (4.3BSD csh's
        pjwait and its mesg[], IRIX 4.0.5 <sys/signal.h>; unverified (source): qemu-irix has no job control). A forked child that stops
        itself is not modelled: it goes on */
      if(X.isKid||!P.stopSelf)return;
      P.stopSelf(s);yield {sleep:1};return;
    }
    if(h===0){if(SIGNONE[s])return;throw new Sig(s)}
    var old=X.hold,m=X.act[s],held=m===undefined&&X.chold&b;
    if(m!==undefined)X.hold=(X.hold|m|b)>>>0;else if(held)X.hold=(X.hold|b)>>>0;else if(s!==4&&s!==5&&s!==19)X.sigs[s]=0;
    yield* X.callPtr(h,[{v:s,t:T.int}]);
    if(m!==undefined)X.hold=old;else if(held)X.hold=(X.hold&~b)>>>0;
    X.woke=true;
    yield* X.unheld();
  };
  X.unheld=function*(){var n;while((n=(X.psig&~X.hold)>>>0)){var s=1;while(!(n&1)){n>>>=1;s++}X.psig=(X.psig&~sbit(s))>>>0;yield* X.deliver(s)}};
  function intTrap(){return (X.sigs[2]>>>0)!==0||!!(X.hold&2)}
  var ALRM={alarm:true};
  function slice(){
    var t=Date.now(),n=0;RUNNING=me;SKEW=me.skew;
    if(me.state==='done')return;
    if(me.fin!==undefined){finish(me.fin);return} /* exit waiting for room for its flush */
    if(piped&&!pout&&P.pipeGone&&P.pipeGone()){killed(new Sig(13));return} /* the command it writes into has read what it wants and gone: SIGPIPE */
    try{
      for(;;){
        if(!runnable()){ /* all asleep: the time goes by; those left after the program's end sleeping for good are left */
          if(stuck()||orphansOver()){switchTo(ROOT);finish(ROOT.code);return}
          var w=idle();
          if(lone&&ROOT.done){me.skew+=w;SKEW=me.skew;continue} /* only orphans are left, all asleep: their time skipped */
          if(me.g){me.g.wait(me,w);return}P.queue(function(){return P.sleep(w)});more();return;
        }
        var y;
        try{
          if(X.alarmAt&&clockMs()>=X.alarmAt){X.alarmAt=0;X.pend.push(14)}
          if(X.pend.length){gen=X.calls(sigRun(gen,X.pend.shift(),input));input=undefined}
          var r=gen.next(input);input=undefined;
          if(r.done){if(CUR===ROOT?rootEnd(r.value===undefined?0:r.value):kidEnd({code:r.value|0}))return;continue}
          y=r.value;
        }catch(e){if(CUR===ROOT||!(e instanceof Sig||e instanceof RangeError))throw e;if(kidEnd({sig:e instanceof Sig?e.sig:11}))return;continue} /* a child killed */
        if(y&&y.block){CUR.cond=y.block;CUR.until=y.until||0;continue} /* it sleeps: another runs */
        if(y&&y.fork){var kid=X.forkProc(y.fork);input=kid?kid.pid:-1;if(kid)switchTo(kid);continue} /* the child first */
        if(y&&y.resched)continue; /* kill woke one that sleeps: it runs (runnable) */
        if(y&&y.pipe){me.state='blocked';me.pb=y.pipe;me.want=y.want;return} /* its pipe is empty: it waits for the program before it */
        if(y&&y.read&&lone&&ROOT.done){input=null;continue} /* an orphan reading the terminal: the end of the input (unverified (source)) */
        if(y&&y.read){
          var pr=partial();me.state='ask';
          var tok=me.tok=(me.tok||0)+1; /* an alarm that comes while it waits for the line ends the read */
          if(X.alarmAt)setTimeout(function(){if(me.state==='ask'&&me.tok===tok&&X.alarmAt)P.endRead(ALRM)},Math.max(0,X.alarmAt-clockMs()));
          P.ask(pr,function(l){
            if(l===ALRM){X.alarmAt=0;X.pend.push(14);input=(X.sigs[14]>>>0)===1||X.hold&sbit(14)?{again:true}:{intr:true};more();return}
            if(l===P.INT){if(!intTrap())return;if((X.sigs[2]>>>0)===1)input={again:true};else{X.pend.push(2);input=X.hold&2?{again:true}:{intr:true}}more();return} /* ^C at the read, SIGINT caught, ignored or held */
            input=l;more();
          },intTrap());
          return;
        }
        if(y&&y.sleep){if(me.g){me.g.wait(me,y.sleep);return}P.queue(function(){return P.sleep(y.sleep)});more();return}
        if(y&&y.cap){ /* popen: the command run as a child, its output read (or shown) */
          var cb=childEnv(null,X.cwd);me.state='ask';
          P.capture('sh -c '+P.shQuote(y.cap),y.input,function(out){var s=(P.statusNow()&255)<<8;cb();if(y.show)P.say(out);input={lines:out,st:s};more()});
          return;
        }
        if(y&&y.sys){
          var back=childEnv(null,X.cwd);me.state='ask';
          P.exec('sh -c '+P.shQuote(y.sys)); /* system(3S): execl("/bin/sh", "sh", "-c", string) in a child */
          P.queue(function(){var s=P.statusNow();back();input=(s&255)<<8;more()},true);
          return;
        }
        if(y&&y.exec){ /* exec: the program as a command, its input and output what descriptors 0 and 1 are */
          var sp=y.exec,bx=childEnv(sp.env,sp.cwd),inL=null;me.state='ask';
          M.restore({buf:new ArrayBuffer(0),sv:new ArrayBuffer(0),brk:DB,dsz:0,free:[]}); /* exec replaces the image: this process's memory is let go
            while the program runs (it only ends with that program's status after); its signals' handlers and alarm go with it */
          var gone=function(){X.pend=[];X.psig=0;X.alarmAt=0;X.files={}};
          if(sp.inp){if(sp.inp.pipe){inL=P.lines(sp.inp.pipe.data);sp.inp.pipe.data=''}else inL=sp.inp.lines}
          if(inL||sp.out){
            P.capture(sp.line,inL||[],function(out){
              var s=P.statusNow(),txt=out.map(function(l){return l+'\n'}).join('');bx();
              if(!sp.out)P.say(out);else if(sp.out.pipe)sp.out.pipe.data+=txt;
              else if(sp.out.o){var o=sp.out.o,ft=X.fileStr(o.name);X.putStr(o.name,ft.slice(0,o.pos)+txt+ft.slice(o.pos+txt.length));o.pos+=txt.length}
              gone();input=s&255;more();
            });
          }else{P.exec(sp.line);P.queue(function(){var s=P.statusNow();bx();gone();input=s&255;more()},true)}
          return;
        }
        if(Date.now()-t>40||++n>=64){
          if(orphansOver()){switchTo(ROOT);finish(ROOT.code);return}
          if(me.g){me.g.wait(me,1);return}
          P.queue(function(){return P.sleep(piped?1:0)});more();return; /* a slice of the program, then the terminal has its turn (a ^C), and a command it writes into reads what it has written */
        }
      }
    }catch(e){
      if(e instanceof Exit){finish(e.code);return}
      if(e instanceof Sig){killed(e);return}
      if(e instanceof RangeError){killed(new Sig(11));return}
      throw e;
    }
  }
  function orphansOver(){return lone&&ROOT.done&&(clockMs()-me.endT>60000||clockMs()-SKEW-me.endR>2000)} /* orphans run on a minute of their time or two
                                                                            seconds of the processor after the program's end, then are left */
  function more(){if(!me.g){P.queue(slice);return}if(me.state!=='done'){me.state='ready';me.g.kick()}}
  me.step=slice;me.catches=function(){return PT.some(function(p){if(p.done)return false;var x=px(p);return (x.sigs[2]>>>0)!==0||!!(x.hold&2)})}; /* ^C goes to all of them */
  me.interrupt=function(t){PT.forEach(function(p){if(p.done)return;var x=px(p);if(!t&&(x.sigs[2]>>>0)!==1)x.pend.push(2)})};me.kill=function(){shut();me.g.exited(me,{code:130,sig:2})};
  var g=GRP?GRP.g:pout?P.pipeGroup(function(order,alone){ /* all have ended: the status, as csh's pjwait takes it (the last that is not 0, in
                                                              the pipeline's order) or sh's await (the first that is not 0, as they ended) */
    var rc=0;
    if(csh)g.progs.forEach(function(p){if(p.res.code)rc=p.res.code});else order.forEach(function(p){if(!rc)rc=p.res.code});
    if(!alone)P.queue(function(){P.status(rc)});
  }):null;
  if(pout){me.h=P.pipeHold({g:g,pb:pout});if(!me.h){pout=null;if(!GRP)g=null}}
  if(!g){more();return}
  me.g=g;g.progs.push(me);
  if(pout){me.h.lost=function(){pout.readers=0;g.alone=true;g.kick()};return} /* it starts with the next program */
  g.kick();
}
/* ^C while a program computes: one that catches SIGINT has its handler run where it is, and goes on; one that ignores it, only the echo */
var RUNNING=null,I0=P.onInterrupt;
P.onInterrupt=function(t){
  var R=RUNNING;
  if(R&&!t&&R.state!=='done'){
    if(R.g){if(R.g.progs.some(function(p){return p.state!=='done'&&p.catches()})){R.g.intr(t);return {says:'^C',fresh:true,take:true}}}
    else if(R.catches()){R.interrupt(false);return {says:'^C',fresh:true,take:true}}
  }
  return I0?I0.apply(this,arguments):null;
};
function ccProg(word){ /* a program cc made, that a command's name finds and may run */
  var n=word.indexOf('/')>=0?P.find(word,true):(P.pathFind(word,function(x){return x.type==='f'})||{}).n;
  var o=n&&n.type==='f'&&unpack(n);return !!o&&o.kind==='exe'&&P.may(n,'x');
}

/* ---------- the object files: what cc keeps in a.out and in .o ---------- */
var MAGIC='\u0001`\u0000\u0003'; /* 0x0160, the MIPS big-endian magic number, at the front as in a real one */
function pack(o){
  var s=btoa(unescape(encodeURIComponent(JSON.stringify(o)))),L=[MAGIC+'\u0000\u0038\u0001'+(o.kind==='exe'?'\u000b':'\u0007')]; /* then the optional header's magic: 0413 a demand paged a.out, 0407 an object */
  for(var i=0;i<s.length;i+=64)L.push(s.slice(i,i+64));
  return L;
}
function unpack(n){
  var L=P.body(n)||[];
  if(!L.length||L[0].slice(0,4)!==MAGIC)return null;
  try{return JSON.parse(decodeURIComponent(escape(atob(L.slice(1).join('')))))}catch(e){return null}
}
P.ccObject=unpack;

/* ---------- the driver ---------- */
function err(t){P.typeLine(t,'err')}
function driver(a,raw,words){
  /* the driver's exit status, set after its messages have gone out: a line on the error output would make it 1 */
  function status(n){P.queue(function(){P.status(n)})}
  var A=words.slice(1),srcs=[],objs=[],ldargs=[],libs={c:true},opts={defs:[],undefs:[],inc:[]},cppx=[],out=null,conly=false,E=false,Pi=false,asm=false,nowarn=false,verbose=false,gl='0',ol='1',kr=false,lflags=[];
  for(var i=0;i<A.length;i++){
    var x=A[i];
    if(x==='-o'){out=A[++i];if(out===undefined){err('cc: Error: -o must have an argument');status(2);return}if(/\.[cs]$/.test(out)){err('cc: Error: -o '+out+' resembles the name of a source file, disallowed');status(2);return}continue}
    if(x==='-c'){conly=true;continue}
    if(x==='-S'){asm=true;continue}
    if(x==='-E'){E=true;continue}
    if(x==='-P'){E=true;Pi=true;cppx.push('-P');continue} /* -P: acpp's output, without its line marks, into name.i */
    if(x==='-w'){nowarn=true;cppx.push('-w');continue}
    if(x==='-v'){verbose=true;continue}
    if(/^-g[0-3]?$/.test(x)){gl=x==='-g'?'2':x.slice(2);continue}
    if(/^-O[0-3]?$/.test(x)){ol=x==='-O'?'2':x.slice(2);continue}
    if(/^-[DUI]/.test(x)){var v=x.slice(2)||A[++i]||'';(x.charAt(1)==='D'?opts.defs:x.charAt(1)==='U'?opts.undefs:opts.inc).push(v);cppx.push(x.slice(0,2)+v);continue}
    if(/^-l/.test(x)){lflags.push(x);ldargs.push(x);var ln=x.slice(2);if(ln==='m')libs.m=true;else if(ln==='gl_s'||ln==='gl')libs.gl=true;else if(!/^(c|c_s|sun|bsd|malloc|X11_s|X11|fm_s|fm|Xt|Xm|curses|termcap|mpc|y|l|PW|ld|mld|gen)$/.test(ln)){err('ld: Can\'t locate file for: -l'+ln);status(1);return}continue}
    if(x==='-ansi'||x==='-ansiposix'){opts.ansi=true;kr=false;continue}
    if(x==='-cckr'){opts.ansi=false;kr=true;continue} /* the traditional compiler: /usr/lib/cpp and ccom */
    if(x==='-xansi'){opts.ansi=false;kr=false;continue}
    if(/^-(p[0-2]?|s|mips[12]|fullwarn|prototypes|non_shared|call_shared|nostdinc|L.*|G\d*|Olimit|woff|Wf,.*|Wl,.*|signed|float)$/.test(x)){if(x==='-Olimit'||x==='-woff')i++;continue}
    if(/^-(K|j|X.+|b.*)$/.test(x))continue; /* the driver's own (-K, -j, -Xpass,...), nothing that changes what is made here */
    if(x==='-q'){err('cc: Warning: -q ignored (reserved for SVID)');continue}
    if(x==='-Zg'){err('cc: Warning: -Zg is obsolete and is ignored.');err('cc: Warning: perhaps replace -Zg with -lgl_s. See your graphics documentation.');continue}
    if(/^-Z[fz]$/.test(x)){err('cc: Warning: '+x+' not supported');continue}
    if(x.charAt(0)==='-'){err(/^-Z/.test(x)?'cc: Error: Unknown character in '+x:'cc: Error: malformed or unknown option '+x);status(2);return} /* the driver's messages (its strings), and it stops */
    if(/\.[cs]$/.test(x)){srcs.push(x);ldargs.push({src:x});continue}
    objs.push(x);ldargs.push(x); /* anything else goes to ld as it is */
  }
  if(!srcs.length&&!objs.length){err('cc: Error: no source, object or ucode file specified');status(2);return}
  if((conly||asm)&&!E&&!srcs.some(function(f){return /\.c$/.test(f)})){err('cc: Error: no source file');status(0);return}
  if((asm||ol==='3'&&verbose)&&!E&&!P.irixUgen&&!driver.tried){driver.tried=true;P.queue(function(){return P.load(['include.js','ugen.js','uopt.js'])});P.queue(function(){driver(a,raw,words)});return} /* ugen.js, the code generator, comes when cc -S first needs it */
  opts.kr=kr; /* /usr/lib/cpp's own rule and form for a macro defined again */
  var units=[],bad=0,made=[],pid=P.newPid(),O3=ol==='3'&&!E,joined=O3&&asm?[]:null,nC=srcs.filter(function(f){return /\.c$/.test(f)}).length;
  /* -v: each pass as the driver runs it (a space after its last word), then the time it took in the driver's form ("%.2fu %.2fs %u:%04.1f %.0f%%").
     Its temporaries are /tmp/ctm, a letter or two for what each holds, "a" and the process number in five digits */
  function tmp(k){return '/tmp/ctm'+k+'a'+String(pid%100000).padStart(5,'0')}
  function times(cost){
    var u=cost*0.01,sy=Math.max(0.01,cost*0.006),el=Math.max(0.1,Math.round((u+sy+0.04)*10)/10);
    err(u.toFixed(2)+'u '+sy.toFixed(2)+'s 0:'+el.toFixed(1).padStart(4,'0')+' '+Math.min(99,Math.round((u+sy)/el*100))+'%');
  }
  function pass(line,cost){if(verbose){err(line+' ');times(cost)}}
  var G=['-G','8'],W=nowarn?['-w']:[],EB=['-EB','-g'+gl,'-O'+ol];
  function cppLine(f){
    var D=kr?['-DLANGUAGE_C','-D_LANGUAGE_C','-Dsgi','-DSVR3','-D__sgi','-D__SVR3','-Dunix','-Dmips','-Dhost_mips','-D__unix','-D__mips','-D__host_mips','-D__DSO__','-DSYSTYPE_SYSV','-D_SYSTYPE_SYSV']:
      opts.ansi?['-trigraphs','-undef','-p','-D_LANGUAGE_C','-D__sgi','-D__SVR3','-D__unix','-D__mips','-D__host_mips','-D__DSO__','-D_SYSTYPE_SYSV']:
      ['-D__EXTENSIONS__','-trigraphs','-undef','-p','-DLANGUAGE_C','-D_LANGUAGE_C','-Dsgi','-DSVR3','-D__sgi','-D__SVR3','-Dunix','-Dmips','-Dhost_mips','-D__unix','-D__mips','-D__host_mips','-D__DSO__','-DSYSTYPE_SYSV','-D_SYSTYPE_SYSV'];
    return [kr?'/usr/lib/cpp':'/usr/lib/acpp','-v'].concat(D,cppx,opts.ansi?['-D_MIPSEB','-D__STDC__=1']:['-D_MIPSEB','-DMIPSEB'],['-I/usr/include',f]).join(' ');
  }
  srcs.forEach(function(f){
    if(nC>1)err(f+':');
    var base=f.replace(/^.*\//,'').replace(/\.[cs]$/,''),n=P.find(f);
    if(/\.s$/.test(f)){if(n&&n.type!=='d')err('as0: Error: '+f+', line 1: Syntax error');bad++;return}
    var tp=tmp('p'),tf=tmp('f'),ts=tmp('st'),tc=tmp(asm?'cb':'c'),tg=tmp('gt'),s=joined?'u.out.s':base+'.s',o=O3?tmp('b'):base+'.o';
    if(verbose)err(cppLine(f)+(Pi?' > '+base+'.i ':E?' ':' > '+tp+' '));
    if(verbose&&!kr)err('GNU CPP version 1.35.95x');
    if(kr&&nowarn)err('cpp: error 0: unknown flag -w'); /* the driver hands -w to /usr/lib/cpp too, which does not know it and goes on */
    if(!n||n.type==='d'||P.unread(n).prot||!P.may(n,'r')){ /* the driver does not look first: acpp says so and fails, and the driver goes on to the next file */
      err((kr?'cpp: ':'acpp: ')+f+': '+(!n||n.type==='d'?'No such file or directory':'Permission denied'));
      if(verbose)times(2);bad++;return;
    }
    var u=compileFile(f,opts,err,nowarn,E,false,function(ok){ /* acpp done: its time, then accom (ccom for -cckr) */
      if(!verbose||E)return;times(2);
      if(ok&&!E)err((kr?['/usr/lib/ccom','-Xv']:['/usr/lib/accom','-Xv']).concat(W,['-EB','-Xg'+gl,'-O'+ol],kr?[]:['-Xprototypes','-Xxansi'],['-XS'+ts,'<',tp,'>',tf]).join(' ')+' ');
    });
    if(E){
      if(!u){bad++;return}
      if(Pi){var L=u.filter(function(l){return !/^# \d+ "/.test(l)});if(!P.writeFile(base+'.i',L,false)){err('acpp: '+base+'.i: Permission denied');bad++}}
      else u.forEach(function(l){P.typeLine(l)});
      if(u.errs)bad++; /* -cckr: listed, but cpp's errors still make it fail */
      if(verbose)times(2);return;
    }
    if(verbose)times(Math.max(4,Math.round((u&&u.size||600)/200)));
    if(!u){bad++;return} /* accom failed: nothing more for this file, not even a listing */
    var tin=tf;
    if(O3){ /* -O3: the ucode joined with the libraries' and split again, merged, then optimized as one */
      pass(['/usr/lib/ujoin','-v','-o',base+'.u',tf,ts].join(' '),2);
      pass(['/usr/bin/uld','/usr/lib/crt1.o',base+'.u','-lc','/usr/lib/crtn.o','-ko',tmp('lu')].join(' '),1);
      pass(['/usr/lib/usplit','-v','-o',tmp('s'),'-t',ts,tmp('lu')].join(' '),1);
      if(verbose){ /* umerge -v: each function as it goes, and each call it puts into it */
        err(['/usr/lib/umerge','-v','-g'+gl,'-O3',tmp('s'),'-o',tmp('m'),'-t',ts].join(' ')+' ');
        var ru3=null;try{ru3=compileFile(f,opts,function(){},true,false,true)}catch(e){ru3=null}
        var pl=P.irixO3?P.irixO3((ru3||u).U):null;
        if(pl)pl.order.forEach(function(n){err('  '+pl.fid[n]+' ('+n+')');pl.inlined(n).forEach(function(c){err('    inlining '+pl.fid[c]+' ('+c+')')})});
        times(2);
      }
      tin=tmp('m');
    }
    if(ol!=='0'&&ol!=='1'){
      if(verbose){err(['/usr/lib/uopt','-v'].concat(G,W,EB,[tin,tmp('o'),'-t',ts,tmp('os')]).join(' ')+' ');var ru=null;try{ru=compileFile(f,opts,function(){},true,false,true)}catch(e){ru=null}
        var U3=O3&&P.irixO3?P.irixO3((ru||u).U):null; /* -O3: in umerge's order, and the functions it deletes */
        err('uopt:'+(U3?U3.order.map(function(n){return (ru||u).U.funcs[n]}):(ru||u).U.order.filter(function(e){return e.fn}).map(function(e){return e.fn})).map(function(f){return ' '+f.name+'('+(U3&&U3.gone.has(f.name)?'deleted':blocks(U3&&P.irixMerge?P.irixMerge((ru||u).U,U3,f):f))+')'+(U3&&U3.kept(f.name)?'i':'')}).join('')+' ');times(3)}
      tin=tmp('o');
    }
    pass(['/usr/lib/ugen','-v'].concat(G,W,EB,[tin,'-o',tc],asm?['-l',s]:[],['-t',ts,'-temp',tg]).join(' '),3);
    if(asm){
      if(!P.irixUgen){err('cc: Error: can\'t exec /usr/lib/ugen');bad++;return}
      var r=null;try{r=compileFile(f,opts,function(){},true,false,true)}catch(e){r=null} /* the code is made from the headers' own text, their macros as they are */
      var lines=P.irixUgen((r||u).U,{name:f,src:P.text(n),ol:ol,gl:gl});
      if(joined){lines.forEach(function(l,i){if(i||!joined.length)joined.push(l)});lines=joined}
      if(!P.writeFile(s,lines,false)){err('ugen: Error: cannot open '+s);bad++}
      return;
    }
    pass(['/usr/lib/as1','-v'].concat(G,['-p0'],W,EB,[tc,'-o',o,'-t',ts]).join(' '),2);
    u.obj=o;units.push(u);
    ldargs.forEach(function(x,k){if(x&&x.src===f)ldargs[k]=o});
    if(!O3&&(conly||nC+objs.length>1)){
      if(!writeBin(o,{kind:'o',units:[u.src],libs:{}},4096+u.size)){err('as1: Error: '+o+': Permission denied');bad++;return}
      made.push(o);
    }
  });
  if(E||asm||conly||bad){status(bad?1:0);return} /* a pass that failed: no loading, and the driver's status is 1 */
  var srcUnits=units.map(function(u){return u.src});
  if(verbose)err(['/usr/bin/ld'].concat(out?['-o',out]:[],G,['-g'+gl,'-nocount','/usr/lib/crt1.o','-count'],ldargs.filter(function(x){return typeof x==='string'}),['-nocount','-lc','/usr/lib/crtn.o']).join(' ')+' ');
  for(var j=0;j<objs.length;j++){
    var on=P.find(objs[j]);
    if(!on){err('ld:');err('Can\'t open: '+objs[j]+' (No such file or directory)');if(verbose)times(2);status(1);return}
    var ob=on.type==='f'?unpack(on):null;
    if(!ob||ob.kind!=='o'){err('ld:');err(objs[j]+': not an object file');if(verbose)times(2);status(1);return}
    ob.units.forEach(function(s){srcUnits.push(s)});
  }
  /* ld: every name used must be defined somewhere, in the program or a library it names */
  var linked=link(srcUnits,libs);
  if(!linked){if(verbose)times(3);return}
  if(linked.undef.length){err('ld:');err('Error: Undefined:');linked.undef.forEach(function(n){err(n)});if(verbose)times(3);status(1);return}
  if(verbose)times(3);
  var size=linked.units.reduce(function(s,u){return s+u.size},0);
  if(!writeBin(out||'a.out',{kind:'exe',units:srcUnits,libs:libs},(libs.gl?28672:20480)+size*2)){err('ld:');err('Can\'t create output file: '+(out||'a.out'));status(1);return}
  if(nC===1&&!objs.length)made.forEach(function(o){P.unlink(P.norm(o))}); /* one source compiled and loaded: its .o goes */
  status(0);
}
/* uopt -v names each procedure with the number of its basic blocks: one, then one more after each call; a test with its arms and where they
   meet (if, ?:, && and ||), a loop's test, body and exit (a for whose first test is known true has one fewer), a switch's arms, and a jump
   (the real uopt's counts for the programs cc commonly compiles) */
function blocks(F){
  var n=1,seen=[];
  function ex(e,test){
    if(!e||typeof e!=='object'||seen.indexOf(e)>=0)return;seen.push(e);
    if(Array.isArray(e)){e.forEach(function(x){ex(x)});return}
    if(e.o==='call'&&e.inl){ex(e.args);(function rs(x){if(!x||typeof x!=='object')return;if(x.o==='return')n++;for(var k in x)if(k!=='ty'&&k!=='tk'&&k!=='fn'&&k!=='sym'&&k!=='inl'&&x[k]&&typeof x[k]==='object')rs(x[k])})(e.inl.body);st(e.inl.body);return} /* a body put in its caller: its blocks, and a block after each return in it */
    if(e.o==='call')n++;
    if(e.o==='and'||e.o==='or'){n+=test?1:2;ex(e.a,test);ex(e.b,test);return}
    if(e.o==='not'&&test){ex(e.a,true);return}
    if(e.o==='cond')n+=3;
    for(var k in e)if(k!=='ty'&&k!=='tk'&&k!=='fn'&&k!=='sym'&&k!=='v'&&k!=='decl'&&e[k]&&typeof e[k]==='object')ex(e[k]);
  }
  function known(s){ /* for (i = 0; i < 10; ...): the first test true */
    function un(x){while(x&&x.o==='cast')x=x.a;return x}
    var i=un(s.i),c=un(s.c),ib=i&&un(i.b),cb=c&&un(c.b);
    if(!i||!c||i.o!=='asg'||!ib||ib.o!=='num'||c.o!=='cmp'||!cb||cb.o!=='num')return false;
    var v=Number(ib.v),w=Number(cb.v),op=c.op;
    return (op==='<'&&v<w)||(op==='<='&&v<=w)||(op==='>'&&v>w)||(op==='>='&&v>=w)||(op==='!='&&v!==w);
  }
  var inner=[];
  function ends(s){while(s&&(s.o==='case'||s.o==='default'||s.o==='label'))s=s.s;if(!s)return false;if(s.o==='return')return true;if(s.o==='block')return s.L.length>0&&ends(s.L[s.L.length-1]);return false}
  function hasBreak(s){var f=false;(function w(x){if(!x||f||typeof x!=='object')return;if(x.o==='break'){f=true;return}if(x.o==='while'||x.o==='for'||x.o==='do'||x.o==='switch')return;if(x.o==='block')x.L.forEach(w);else{w(x.s);w(x.a);w(x.b)}})(s&&s.o==='block'?{o:'block',L:s.L}:s);return f}
  function st(s){
    if(!s)return;
    if(/^(while|for|do|switch)$/.test(s.o)){inner.push(s.o);st1(s);inner.pop();return}
    st1(s);
  }
  function st1(s){
    switch(s.o){
      case 'block':(s.L||[]).forEach(function(x){if(x&&x.o&&/^(block|if|while|for|do|switch|case|default|label|return|expr|break|continue|goto)$/.test(x.o))st(x);else ex(x)});return;
      case 'if':ex(s.c,true);n+=s.b?(ends(s.a)&&ends(s.b)?2:3):2;st(s.a);st(s.b);return;
      case 'while':ex(s.c,true);n+=4;st(s.s);return;
      case 'for':ex(s.i);ex(s.c,true);ex(s.st);n+=!s.c?2:known(s)?3:4;st(s.s);return;
      case 'do':ex(s.c,true);n+=1;st(s.s);return;
      case 'switch':{ex(s.e);var def=s.sw&&s.sw.def,all=true,arms=0;
        (function walk(b){ /* the arms: a run of labels together is one */
          var L=b&&b.o==='block'?b.L:[b],prev=false;
          (L||[]).forEach(function(x){var lab=false;while(x&&(x.o==='case'||x.o==='default')){lab=true;x=x.s}if(lab){if(!prev)arms++;prev=!x||x.o==='case'||x.o==='default'}else prev=false;
            if(x&&x.o==='block'&&!lab)walk(x);});
        })(s.s);
        if(!(s.s&&s.s.o==='block'&&s.s.L.length&&ends(s.s.L[s.s.L.length-1])))all=false;
        n+=2+arms+(def?0:1)-(def&&all&&!hasBreak(s.s)?1:0);
        (function inner2(b){var L=b&&b.o==='block'?b.L:[b];(L||[]).forEach(function(x){while(x&&(x.o==='case'||x.o==='default'))x=x.s;if(x&&x.o)st(x);})})(s.s);
        return;}
      case 'case':case 'default':n++;st(s.s);return;
      case 'label':st(s.s);return;
      case 'break':if(inner[inner.length-1]!=='switch')n++;return; /* out of a switch it is the arm's end */
      case 'continue':case 'goto':n++;return;
      case 'return':ex(s.e);return;
      case 'expr':ex(s.e);return;
    }
  }
  st(F.body);
  return n;
}
function writeBin(name,o,size){
  if(!P.writeFile(name,pack(o),false))return false;
  var n=P.find(name,true);if(!n)return false;
  n.bin=true;n.size=Math.ceil(size/16)*16;if(o.kind==='exe')n.mode='-rwxr-xr-x';
  return true;
}
/* one source file through acpp and accom; its text and the files it included are kept, to be built again when the program runs */
function compileFile(f,opts,say,nowarn,E,real,onCpp){
  var keep=Object.create(null),diag=Diag(say,f);diag.nowarn=nowarn;diag.kr=!!opts.kr;
  function files(name,sys,from,main){
    if(main){var L=P.text(P.find(f));keep[f]=L.slice();return {name:f,lines:L}}
    var dirs=sys?opts.inc.concat(['/usr/include']):[from&&from.indexOf('/')>=0?from.replace(/\/[^\/]*$/,''):'.'].concat(opts.inc,['/usr/include']);
    for(var i=0;i<dirs.length;i++){
      var path=(dirs[i]==='.'?'':dirs[i]+'/')+name,n=P.find(path,true);
      if(n&&n.type==='f'&&!n.prot){
        if(dirs[i]==='/usr/include'&&HDR[name]!==undefined&&!real)return {name:path,lines:HDR[name].split('\n'),sys:true};
        var L2=P.text(n);keep[path]=L2.slice();return {name:path,lines:L2,dot:dirs[i]==='.'};
      }
    }
    if(real)return {name:'/usr/include/'+name,lines:[],sys:true}; /* a header the disk here lacks: for the listing, nothing in it */
    return null;
  }
  var toks;
  try{toks=preprocess(f,files,E?Object.assign({},opts,opts.kr?{marks:true}:{lmarks:true}):opts,diag)}catch(e){if(e instanceof Stop){if(onCpp)onCpp(false);return null}throw e}
  if(onCpp)onCpp(!!toks&&!diag.errs);
  if(!toks)return null;
  function tline(T){var s='',at=[];T.forEach(function(t){s+=(t.wt!=null?t.wt:t.ws?' ':'').replace(/\0/g,' ');at.push(s.length);s+=(t.t==='ws'?'':t.t==='str'?'"'+t.v.replace(/\x01/g,'\\\n')+(t.nl?'':'"'):t.t==='chr'?"'"+t.v.replace(/\x01/g,'\\\n')+"'":t.v)+(t.ta||'').replace(/\0/g,' ')});return {s:s,at:at}} /* a line of the output: blanks as written */
  function byLine(T){var G=[],g=null;T.forEach(function(t){if(t.t==='mark')return;if(!g||t.file!==g.f||t.line!==g.l)G.push(g={f:t.file,l:t.line,T:[]});g.T.push(t);if(t.mx)g.x=true});return G}
  if(E&&opts.kr){ /* /usr/lib/cpp's listing: "# 1" and then a line for each line of the file (a directive's empty), the text with the line's
    own indentation; where lines were skipped, nothing for them and "# n" where it goes on (cpp.c sayline) */
    var o=[],line=0,cur=null,last=null,seen=Object.create(null);
    enter(f,1);
    function to(n){if(cur!==null){o.push(cur);line+=cur.split('\n').length-1}for(var k=line+1;k<n;k++)o.push('');line=n;cur=''}
    function enter(f,n){if(cur!==null)o.push(cur);var first=!seen[f];seen[f]=1;o.push('# '+(first?1:n)+' "'+f+'"');last=f;line=first?1:n;cur=''}
    toks.forEach(function(t){
      if(t.t==='mark'&&t.inc){if(t.ret){if(last!==t.file)enter(t.file,t.from+1)}else{if(line<t.from)to(t.from);enter(t.file,1)}return}
      if(t.t==='mark'){if(t.file!==last){enter(t.file,t.line);if(line===t.line)return}if(line<t.from)to(t.from);o.push(t.txt!=null?t.txt:'# '+t.line+(t.bare?'':' "'+t.file+'"'));if(t.nf){last=t.nf;seen[t.nf]=1}line=t.line;cur='';return}
      if(t.file!==last)enter(t.file,t.line);
      if(t.line!==line)to(t.line);
      cur+=tline([t]).s;
    });
    if(cur!==null)o.push(cur);if(toks.nl)o.push('');o.errs=diag.errs;return o;
  }
  if(E){ /* acpp's listing (GNU cpp 1.35's rescan and output_line_command): "# 1 "x.c"", then a line for each line of the file as written, a
    directive's empty, a comment a blank (its line breaks kept); lines skipped by #if give empty lines too, or "# N "x.c"" for 8 and more;
    "# 1 "file"" into an #include'd file and "# N "x.c"" back for the #include line (the real one under qemu-irix, f19-irix/realout) */
    var o=['# 1 "'+f+'"'],at=1,cur=null,last=f;
    function fin(n){if(cur!==null){o.push(cur);at++;cur=null}while(at<=n){o.push('');at++}} /* the lines up to n done */
    function mk(n,file){o.push('# '+n+' "'+file+'"');at=n;cur=null;last=file}
    toks.forEach(function(t){
      if(t.t==='mark'){
        if(t.end)fin(t.line);
        else if(t.sk){if(t.line-t.from>=8){fin(t.from-1);mk(t.line,t.file)}}
        else if(t.inc){if(!t.ret)fin(t.from-1);mk(t.line,t.file)}
        else{fin(t.from-1);mk(t.line,t.file)} /* #line */
        return;
      }
      if(t.file!==last){fin(at-1);mk(t.line,t.file)}
      if(t.line>at&&cur!==null){o.push(cur);at++;cur=null}
      while(at<t.line){o.push('');at++}
      cur=(cur||'')+tline([t]).s;
    });
    if(cur!==null)o.push(cur);o.errs=diag.errs;return o;
  }
  if(diag.errs)return null; /* acpp failed: the driver stops there */
  /* the line as the preprocessor gave it, for the front end's messages: accom shows acpp's line (macros replaced, a comment a blank; f18-irix/
     realout/b1.out, f19-irix/realout/c1.out); -cckr: a line with a macro's text in it as the -E listing has it, a string or character constant
     cut by the end of its line is ccom's error (/usr/lib/cpp says nothing; the real ones under qemu-irix) */
  byLine(toks).forEach(function(g){if(opts.kr&&!g.x)return;var L=tline(g.T);g.T.forEach(function(t,k){t.kt=L.s;t.kc=L.at[k]})});
  toks=toks.filter(function(t){return t.t!=='ws'});
  if(opts.kr){
    toks.forEach(function(t){if(t.nl&&t.t!=='str')diag.at(t,'newline in string or char constant')}); /* a string's when ccom reads it (primary): one passed over says nothing (g2-irix/realout/x5-KE.out) */
  }
  var KL=keep[f]||[];toks.eofLine=KL.length-(KL.length&&KL[KL.length-1]===''?1:0)+1;
  var U=compileUnit(toks,diag,f),fl=Object.create(null);toks.forEach(function(t){fl[t.file]=1});U.files=Object.keys(fl); /* the files it read, for cc -S */
  if(diag.errs)return null;
  return {src:{name:f,files:keep,opts:{defs:opts.defs,undefs:opts.undefs,inc:opts.inc,ansi:!!opts.ansi,kr:!!opts.kr}},size:toks.length*6+U.strs.reduce(function(s,b){return s+b.length},0),U:U};
}
function rebuild(src,say){ /* a unit again from what was kept */
  var diag=Diag(say||function(){},src.name);diag.nowarn=true;diag.kr=!!src.opts.kr;
  function files(name,sys,from,main){
    if(main)return {name:src.name,lines:src.files[src.name]||[]};
    var dirs=sys?src.opts.inc.concat(['/usr/include']):[from&&from.indexOf('/')>=0?from.replace(/\/[^\/]*$/,''):'.'].concat(src.opts.inc,['/usr/include']);
    for(var i=0;i<dirs.length;i++){var path=(dirs[i]==='.'?'':dirs[i]+'/')+name;if(src.files[path])return {name:path,lines:src.files[path]};if(dirs[i]==='/usr/include'&&HDR[name]!==undefined)return {name:path,lines:HDR[name].split('\n')}}
    return null;
  }
  var toks=preprocess(src.name,files,src.opts,diag);
  if(!toks)return null;
  toks=toks.filter(function(t){return t.t!=="ws"});
  var U=compileUnit(toks,diag,src.name);
  if(diag.errs)return null;
  U.name=src.name;
  return U;
}
function link(srcUnits,libs){
  var units=[],defined=Object.create(null),undef=[];
  for(var i=0;i<srcUnits.length;i++){var U=rebuild(srcUnits[i]);if(!U){err('ld:');err('Object file format error in: '+srcUnits[i].name.replace(/\.c$/,'.o'));P.status(1);return null}U.size=200;units.push(U)}
  units.forEach(function(U){Object.keys(U.funcs).forEach(function(n){if(!U.funcs[n].stat)defined[n]=true});U.globals.forEach(function(g){if(!g.ext&&!g.stat)defined[g.name]=true})});
  if(!defined.main)undef.push('main');
  units.forEach(function(U){Object.keys(U.refs).forEach(function(n){
    if(defined[n]||undef.indexOf(n)>=0)return;
    if(U.funcs[n])return;
    if(n==='_iob'||n==='errno'||/^(optarg|optind|opterr|optopt|sys_errlist|sys_nerr|environ)$/.test(n))return;
    if(!libOf(n,libs))undef.push(n);
  })});
  return {units:units,undef:undef};
}

P.command({names:['cc'],path:'/usr/bin',noHelpFlag:true,run:driver});
/* a program cc made, run by name */
P.ccRun=function(n,words){
  var o=unpack(n);
  if(!o||o.kind!=='exe'){err(words[0]+': Exec format error. Wrong Architecture.');P.status(1);return}
  var units=[];
  for(var i=0;i<o.units.length;i++){var U=rebuild(o.units[i]);if(!U){err(words[0]+': Exec format error. Wrong Architecture.');P.status(1);return}units.push(U)}
  run({units:units,libs:o.libs||{}},words,n);
};
})(window.Phosphor);
