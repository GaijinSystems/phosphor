/* PHOSPHOR-9 terminal: machine "bsd-1987", what is in an object file and an a.out, loaded with the compilers (later.js): size, nm and
   strip (bin/size.c, nm.c, strip.c), and ld's placing of the objects and library members it takes (bin/ld.c pass 1 and middle()),
   which cc.js and f77.js use for the a.outs they make. The libraries' members, their sizes and symbols, /lib/crt0.o's, and the
   sizes of the programs installed with the system are the real 4.3BSD's, as ar, size and nm listed them there.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
function err(t){P.typeLine(t,'err')}
function hasOwn(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function hex8(v){var s=(v>>>0).toString(16);return '00000000'.slice(s.length)+s}
function round(v,n){return Math.ceil(v/n)*n}
function baseName(f){return f.replace(/^.*\//,'')}

/* ---------- the libraries: each member as ar x and size show it, its symbols as nm -p does (their order in its symbol table, which is
   the order ranlib put them in the table of contents) ---------- */
var LIBS={c:"Ovadvise,20,0,0,U.cerror T8._vadvise;_setjmp,164,4,0,T24.__setjmp T38.__longjmp U._longjmperror;abort,60,36,0,T._abort U._sigblock U._signal U._sigsetmask U._getpid U._kill;abs,44,0,0,T20._abs;acct,16,0,0,U.cerror T8._acct;adjtime,20,0,0,U.cerror T8._adjtime;alloca,64,0,0,T24._alloca;atol,92,36,0,T._atol;brk,48,0,0,U.cerror U.curbrk U.minbrk T.__brk T4._brk;chdir,16,0,0,U.cerror T8._chdir;chmod,16,0,0,U.cerror T8._chmod;chown,16,0,0,U.cerror T8._chown;chroot,16,0,0,U.cerror T8._chroot;clrerr,12,36,0,T._clearerr;creat,16,0,0,U.cerror T8._creat;crypt,1036,876,1132,T._setkey Tf4._encrypt T2a4._crypt;disktab,1104,132,204,T._getdiskbyname U._strcpy U._strlen U._open U._read U._close U._write U.__ctype_;dup,16,0,0,U.cerror T8._dup;execle,24,0,0,U.cerror T._execle U._execve;exect,12,0,0,U.cerror T._exect;execvp,348,68,0,T._execlp T12._execvp U._getenv U._index U._errno U._execv U._sleep;fabs,48,0,0,T24._fabs;fchmod,20,0,0,U.cerror T8._fchmod;fchown,20,0,0,U.cerror T8._fchown;ffs,48,0,0,T20._ffs;fgetc,36,36,0,T._fgetc U.__filbuf;fork,20,0,0,U.cerror T8._fork;freopen,220,36,0,T._freopen U._fclose U._open U._lseek;frexp,68,0,0,T24._frexp;fstab,556,56,1048,U.__ctype_ U._fgets Tfa._setfsent T134._endfsent U._fopen U._fclose T156._getfsent T198._getfsspec U._strcmp T1c8._getfsfile T1fa._getfstype;fsync,20,0,0,U.cerror T8._fsync;ftell,88,36,0,T._ftell U._lseek;ftime,60,36,0,T._ftime U._gettimeofday;ftruncate,20,0,0,U.cerror T8._ftruncate;fwrite,200,36,0,T._fwrite U.__flsbuf U.udiv U._bcopy;gcvt,268,36,0,T._gcvt U._ecvt;ecvt,440,116,80,T._ecvt T1a._fcvt U._modf;getchar,44,36,0,T._getchar U.__iob U.__filbuf;getegid,8,0,0,U.cerror T._getegid;geteuid,8,0,0,U.cerror T._geteuid;getgid,16,0,0,U.cerror T8._getgid;getgrgid,44,40,0,T._getgrgid U._setgrent U._getgrent U._endgrent;getgrnam,52,40,0,T._getgrnam U._setgrent U._getgrent U._strcmp U._endgrent;getgroups,20,0,0,U.cerror T8._getgroups;gethostid,20,0,0,U.cerror T8._gethostid;getitimer,20,0,0,U.cerror T8._getitimer;getnetbyaddr,68,44,0,T._getnetbyaddr U.__net_stayopen U._setnetent U._getnetent U._endnetent;getnetbyname,96,44,0,T._getnetbyname U.__net_stayopen U._setnetent U._getnetent U._strcmp U._endnetent;getnetent,440,76,1184,C4.__net_stayopen T._setnetent U._fopen U._rewind T3c._endnetent U._fclose T60._getnetent U._fgets U._inet_network;getopt,388,108,0,D1a8._opterr D1ac._optind C4._optopt C4._optarg T._getopt U._index U.__iob U._fputs U._fputc;fputc,88,36,0,T._fputc U.__flsbuf;fputs,232,0,0,T24._fputs U.__flsbuf U._fflush;getpeername,20,0,0,U.cerror T8._getpeername;getpgrp,20,0,0,U.cerror T8._getpgrp;getppid,8,0,0,U.cerror T._getppid;getproto,56,40,0,T._getprotobynumber U.__proto_stayopen U._setprotoent U._getprotoent U._endprotoent;getprotoname,96,44,0,T._getprotobyname U.__proto_stayopen U._setprotoent U._getprotoent U._strcmp U._endprotoent;getprotoent,432,80,1180,C4.__proto_stayopen T._setprotoent U._fopen U._rewind T3c._endprotoent U._fclose T60._getprotoent U._fgets U._atoi;getpw,200,52,4,T._getpw U._fopen U._rewind U.__filbuf;gets,148,0,0,T24._gets U.__iob U.__filbuf;getservbyname,116,44,0,T._getservbyname U.__serv_stayopen U._setservent U._getservent U._strcmp U._endservent;getservbyport,76,44,0,T._getservbyport U.__serv_stayopen U._setservent U._getservent U._strcmp U._endservent;getservent,460,80,1184,C4.__serv_stayopen T._setservent U._fopen U._rewind T3c._endservent U._fclose T60._getservent U._fgets U._atoi U._htons;getsockopt,20,0,0,U.cerror T8._getsockopt;getttynam,48,40,0,T._getttynam U._setttyent U._getttyent U._strcmp U._endttyent;getuid,16,0,0,U.cerror T8._getuid;getusershell,448,92,16,T._getusershell T38._endusershell U._free T78._setusershell U._fopen U._fstat U._malloc U.udiv U._calloc U._fclose U.__ctype_ U._fgets;getw,64,36,0,T._getw U.__filbuf;getwd,552,160,4,T._getwd U._stat U._strcpy U._fstat U._closedir U._readdir U._lstat U._opendir;gtty,24,36,0,T._gtty U._ioctl;inet_lnaof,52,40,0,T._inet_lnaof U._ntohl;inet_makeaddr,100,44,4,T._inet_makeaddr U._htonl;inet_netof,80,40,0,T._inet_netof U._ntohl;inet_network,248,44,0,T._inet_network U.__ctype_;initgroups,168,88,0,T._initgroups U._setgrent U._getgrent U._strcmp U.__iob U._fprintf U._endgrent U._setgroups U._perror;getgrent,332,60,1844,T._setgrent U._fopen U._rewind T34._endgrent U._fclose T76._getgrent U._fgets U._atoi;insque,44,0,0,T24._insque;kill,16,0,0,U.cerror T8._kill;killpg,20,0,0,U.cerror T8._killpg;link,16,0,0,U.cerror T8._link;lstat,16,0,0,U.cerror T8._lstat;memccpy,44,40,0,T._memccpy;memchr,36,40,0,T._memchr;memcmp,36,40,0,T._memcmp;memcpy,32,40,0,T._memcpy;memset,32,40,0,T._memset;mkdir,20,0,0,U.cerror T8._mkdir;mknod,16,0,0,U.cerror T8._mknod;mkstemp,128,36,0,T._mkstemp U._getpid U.urem U.udiv U._open;mktemp,112,40,0,T._mktemp U._getpid U.urem U.udiv U._access;access,16,0,0,U.cerror T8._access;modf,60,0,0,T24._modf;mount,20,0,0,U.cerror T8._mount;nargs,44,0,0,T24._nargs;nice,68,36,0,T._nice U._errno U._getpriority U._setpriority;getpriority,20,0,0,U.cerror T8._getpriority;nlist,452,40,0,T._nlist U._strlen U._fopen U._fread U._fclose U._fseek;fseek,332,36,0,T._fseek U._lseek U.__filbuf U._fflush;ns_addr,1108,108,36,T._ns_addr U._strncpy U._index U._sscanf U._htons;ns_ntoa,408,56,40,T._ns_ntoa U._htons U._ntohl U._sprintf;ntohl,56,0,0,T24._ntohl;pause,24,36,0,T._pause U._sigblock U._sigpause;popen,496,52,8,T._popen U._getdtablesize U._malloc U._pipe U._vfork U._close U._dup2 U._execl U.__exit U._fdopen T15c._pclose U._fclose U._sigblock U._wait U._sigsetmask;dup2,20,0,0,U.cerror T8._dup2;pipe,28,0,0,U.cerror T8._pipe;profil,16,0,0,U.cerror T8._profil;psignal,116,56,0,T._psignal U._sys_siglist U._strlen U._write;ptrace,20,0,0,U.cerror T._ptrace U._errno;putchar,128,36,0,T._putchar U.__iob U.__flsbuf;puts,240,0,0,T24._puts U.__iob U.__flsbuf U._fflush;putw,100,36,0,T._putw U.__flsbuf;quota,20,0,0,U.cerror T8._quota;rand,52,40,0,T._srand Tc._rand;random,896,356,0,T._srandom T2ea._random T94._initstate U.__iob U._fprintf T1e2._setstate;rcmd,1820,248,68,T._rcmd U._getpid U._gethostbyname U.__iob U._fprintf U._errno U._perror U._sigsetmask U._sigblock T396._rresvport U._fcntl U._bcopy U._connect U._close U._sleep U._inet_ntoa U._write U._strlen U._read U._listen U._sprintf U._accept U._ntohs U._socket U._htons U._bind T418._ruserok U.__ctype_ U._fopen T550.__validuser U._fclose U._getpwnam U._strcpy U._strcat U._fstat U._fgets T620.__checkhost U._strcmp U._strncmp U._gethostname U._index;bind,20,0,0,U.cerror T8._bind;getpwnamuid,596,40,1064,C4.__pw_db C4.__pw_stayopen U._dbm_fetch U._bcopy Tbe._getpwnam U.__pw_file U._dbm_open U._setpwent U._getpwent U._strcmp U._endpwent U._flock U._dbm_close U._strlen T192._getpwuid;flock,20,0,0,U.cerror T8._flock;getpwent,412,68,1064,D1cc.__pw_file C4.__pw_db C4.__pw_stayopen T._setpwent U._fopen U._rewind T34._endpwent U._fclose U._dbm_close T96._getpwent U._fgets U._atoi T190._setpwfile;atoi,84,36,0,T._atoi;inet_ntoa,48,52,20,T._inet_ntoa U._sprintf;ndbm,2504,392,32,T._dbm_open U._malloc U._errno U._strcpy U._strcat U._open U._fstat U._close U._free Tf4._dbm_close T11a._dbm_forder T168._dbm_fetch T1dc._dbm_delete U._lseek U._write T27a._dbm_store U._bzero U.__iob U._fprintf T48c._dbm_firstkey T4b8._dbm_nextkey U._read U._bcmp U._bcopy;readlink,16,0,0,U.cerror T8._readlink;readv,20,0,0,U.cerror T8._readv;reboot,16,0,0,U.cerror T8._reboot;recvfrom,20,0,0,U.cerror T8._recvfrom;recvmsg,20,0,0,U.cerror T8._recvmsg;regex,1140,156,588,T._re_comp T204._re_exec T446._cclass T41e._backref;remque,44,0,0,T24._remque;rename,20,0,0,U.cerror T8._rename;res_debug,436,436,20,D1dc._opcodes D21c._rcodes T._p_query T4._fp_query T8._p_cdname Tc._p_rr T10._p_type U._sprintf T17a._p_class;reset,104,40,0,T24._setexit T48._reset;rexec,656,92,0,C4._rexecoptions T._rexec U._gethostbyname U.__iob U._fprintf U._ruserpass U._socket U._perror U._bcopy U._connect U._errno U._close U._sleep U._write U._listen U._getsockname U._ntohs U._sprintf U._strlen U._accept U._read;accept,20,0,0,U.cerror T8._accept;gethostnamadr,1712,108,2412,C4._h_errno U._res_send U._ntohs U._dn_expand U._strlen U._dn_skip U._getshort U._bcopy T302._gethostbyname U._res_mkquery U._errno T5f0.__gethtbyname T364._gethostbyaddr U._sprintf T670.__gethtbyaddr T42c.__sethtent U._fopen U._rewind T468.__endhtent U._fclose T48e.__gethtent U._fgets U._inet_addr U._strcmp U.__ctype_ U._bcmp;bcmp,80,0,0,T24._bcmp;getsockname,20,0,0,U.cerror T8._getsockname;listen,20,0,0,U.cerror T8._listen;res_mkquery,600,52,0,T._res_mkquery U.__res U._htons U._index U._res_init U._sprintf U._dn_comp U._putshort U._putlong U._bcopy;res_comp,788,40,0,T._dn_expand Tbe._dn_comp T204._dn_find T1d2._dn_skip T288._getshort T2a0._getlong T2d2._putshort T2ea._putlong;rmdir,20,0,0,U.cerror T8._rmdir;ruserpass,3428,1264,1732,T._ruserpass U._getlogin U._malloc U._printf U.__iob U._fflush U._read U._exit U._index U._getpass U.__ctype_ U._strncpy U._strlen U._strcpy Td1c._mkpwclear U._strncmp U._environ U._getenv U._sprintf U._fopen U._errno U._perror U._strcmp U._fprintf U._fstat U._fclose U.__filbuf U._strcat U._fread U._isatty U._ttyname Tcd4._mkpwunclear;fread,152,36,0,T._fread U._bcopy U.__filbuf U.udiv;getlogin,132,52,36,T._getlogin U._ttyslot U._open U._lseek U._read U._close;getpass,344,52,12,T._getpass U._open U._fdopen U.__iob U._setbuf U._signal U._ioctl U._fprintf U._fflush U.__filbuf U._fclose;fdopen,148,40,0,T._fdopen U._getdtablesize U.__findiop U._lseek;fprintf,108,36,0,T._fprintf U.__doprnt U._fflush;perror,152,56,0,C4._errno C4._sys_nerr U._sys_errlist T._perror U._strlen U._writev;printf,40,36,0,T._printf U.__iob U.__doprnt;scandir,280,36,0,T._scandir U._opendir U._fstat U._malloc U._realloc U._readdir U._closedir U._qsort T104._alphasort U._strcmp;qsort,724,36,16,T._qsort;scanf,104,36,0,T._scanf U.__iob U.__doscan T18._fscanf T2c._sscanf;doscan,1668,292,0,T.__doscan U.__ctype_ U.__filbuf U._ungetc U._atof;atof,428,0,0,T24._atof U._ldexp;ldexp,100,8,0,U._errno T24._ldexp;seekdir,92,36,0,T._seekdir U._telldir U._lseek U._readdir;sendmsg,20,0,0,U.cerror T8._sendmsg;setbuf,64,36,0,T._setbuf U._free;setbuffer,140,40,0,T._setbuffer U._free T3e._setlinebuf U._fflush U._malloc;setegid,20,36,0,T._setegid U._setregid;seteuid,20,36,0,T._seteuid U._setreuid;setgid,16,36,0,T._setgid U._setregid;setgroups,20,0,0,U.cerror T8._setgroups;sethostent,48,40,0,T._sethostent U.__res T14._endhostent U.__res_close T2a._sethostfile;res_send,872,44,0,T._res_send U.__res U._res_init U._socket U._connect U._close U._htons U._writev U._read U._ntohs U._recv U._send U._bzero U._select U._errno T342.__res_close;connect,20,0,0,U.cerror T8._connect;ntohs,52,0,0,T24._ntohs;recv,20,0,0,U.cerror T8._recv;res_init,492,444,0,D214._conffile D218.__res T._res_init U._htons U._fopen U._strncpy U._index U._strncmp U._inet_addr U._fgets U._fclose U._gethostname U._strcpy;gethostname,20,0,0,U.cerror T8._gethostname;htons,52,0,0,T24._htons;inet_addr,320,40,0,T._inet_addr U.__ctype_ U._htonl;ctype_,0,296,0,D24.__ctype_;htonl,56,0,0,T24._htonl;select,20,0,0,U.cerror T8._select;send,20,0,0,U.cerror T8._send;sethostid,20,0,0,U.cerror T8._sethostid;sethostname,20,0,0,U.cerror T8._sethostname;setjmp,196,0,0,T24._setjmp U._sigstack U._sigblock T64._longjmp U._sigreturn U._longjmperror;setjmperr,20,72,0,T._longjmperror U._write;setpgrp,20,0,0,U.cerror T8._setpgrp;setpriority,20,0,0,U.cerror T8._setpriority;setquota,20,0,0,U.cerror T8._setquota;setrgid,20,36,0,T._setrgid U._setregid;setregid,20,0,0,U.cerror T8._setregid;setruid,20,36,0,T._setruid U._setreuid;setsockopt,20,0,0,U.cerror T8._setsockopt;settimeofday,20,0,0,U.cerror T8._settimeofday;setuid,16,36,0,T._setuid U._setreuid;setreuid,20,0,0,U.cerror T8._setreuid;shutdown,20,0,0,U.cerror T8._shutdown;sibuf,0,36,0,C400.__sibuf;siginterrupt,60,44,0,T._siginterrupt U._sigvec;siglist,0,652,0,D24._sys_siglist;sigreturn,20,0,0,U.cerror T8._sigreturn;sigstack,20,0,0,U.cerror T8._sigstack;sleep,252,36,4,T._sleep U._setitimer U._sigvec U._sigblock U._sigpause U._sigsetmask;sobuf,0,36,0,C400.__sobuf;socketpair,20,0,0,U.cerror T8._socketpair;strcatn,40,36,0,T._strcatn;strchr,24,40,0,T._strchr;strcmpn,48,36,0,T._strcmpn;strcpyn,44,36,0,T._strcpyn;strcspn,52,40,0,T._strcspn;strncat,120,0,0,T24._strncat;strout,332,36,0,T.__strout U.__flsbuf;strpbrk,48,40,0,T._strpbrk;strrchr,28,40,0,T._strrchr;strspn,52,40,0,T._strspn;strtok,112,40,4,T._strtok U._index;stty,24,36,0,T._stty U._ioctl;swab,124,36,0,T._swab;swapon,20,0,0,U.cerror T8._swapon;symlink,16,0,0,U.cerror T8._symlink;sync,16,0,0,U.cerror T8._sync;syscall,24,0,0,U.cerror T._syscall;syslog,924,124,16,T._syslog U._errno T2e8._openlog U._sprintf U._strlen U._time U._ctime U._strcpy U._getpid U._sys_errlist U._sys_nerr U._sendto U._vfork U._signal U._sigblock U._sigsetmask U._alarm U._open U._strcat U._index U._write U._close U.__exit U._wait U._strncpy U._socket U._fcntl T364._closelog T37c._setlogmask;alarm,60,36,0,T._alarm U._setitimer;ctime,988,432,72,T._ctime T16._localtime T290._asctime U._gettimeofday T170._gmtime T37e._dysize;errlst,1828,4,0,t._sccsid T24._sys_errlist D724._sys_nerr;fcntl,20,0,0,U.cerror T8._fcntl;sendto,20,0,0,U.cerror T8._sendto;socket,20,0,0,U.cerror T8._socket;strlen,56,0,0,T24._strlen;system,160,52,0,T._system U._vfork U._execl U.__exit U._signal U._wait;Ovfork,52,0,0,T._vfork U._errno;_exit,4,0,0,U.cerror T.__exit;execl,16,0,0,U.cerror T._execl U._execv;execv,24,0,0,U.cerror T._execv U._environ U._execve;execve,16,0,0,U.cerror T8._execve;signal,132,36,256,T._signal U._sigvec;tell,20,36,0,T._tell U._lseek;telldir,32,36,0,T._telldir U._lseek;time,40,36,0,T._time U._gettimeofday;gettimeofday,20,0,0,U.cerror T8._gettimeofday;times,132,36,0,T._times U._getrusage;timezone,220,304,12,T._timezone U._getenv U._index U._strncpy U._sprintf;getenv,76,36,0,T._getenv U._environ;strncpy,132,0,0,T24._strncpy;tmpnam,48,48,4,T._tmpnam U._getpid U._sprintf;getpid,16,0,0,U.cerror T8._getpid;sprintf,116,36,0,T._sprintf U.__doprnt U.__flsbuf;doprnt,2196,36,0,T100.__doprnt U.__flsbuf;truncate,20,0,0,U.cerror T8._truncate;ttyslot,128,36,0,T._ttyslot U._ttyname U._rindex U._setttyent U._getttyent U._strcmp U._endttyent;getttyent,692,84,284,T._setttyent U._fopen U._rewind T34._endttyent U._fclose U._index Tea._getttyent U._fgets U._strncmp;fgets,176,0,0,T24._fgets U.__filbuf;filbuf,296,36,0,T.__filbuf U.__smallbuf U._fstat U._malloc U.__iob U._fflush U._read;fopen,216,36,0,T._fopen U.__findiop U._open U._lseek;index,144,256,0,T24._index;rew,52,32,0,T._rewind U._fflush U._lseek;lseek,16,0,0,U.cerror T8._lseek;rindex,172,256,0,T24._rindex;strcmp,128,0,0,T24._strcmp;strncmp,132,0,0,T24._strncmp;ttyname,200,44,32,T._ttyname U._isatty U._fstat U._opendir U._readdir U._strcpy U._strcat U._stat U._closedir;closedir,32,40,0,T._closedir U._close U._free;opendir,68,36,0,T._opendir U._open U._malloc U._close;open,16,0,0,U.cerror T8._open;readdir,104,36,0,T._readdir U._read;read,16,0,0,U.cerror T8._read;stat,16,0,0,U.cerror T8._stat;strcat,88,0,0,T24._strcat;strcpy,80,0,0,T24._strcpy;ualarm,128,36,0,T._ualarm U.urem U.udiv U._setitimer;umask,16,0,0,U.cerror T8._umask;umount,16,0,0,U.cerror T8._umount;ungetc,72,36,0,T._ungetc;unlink,16,0,0,U.cerror T8._unlink;usleep,308,36,4,T._usleep U._setitimer U.udiv U.urem U._sigvec U._sigblock U._sigpause U._sigsetmask;setitimer,20,0,0,U.cerror T8._setitimer;sigblock,20,0,0,U.cerror T8._sigblock;sigpause,20,0,0,U.cerror T8._sigpause;sigsetmask,20,0,0,U.cerror T8._sigsetmask;sigvec,20,0,0,U.cerror T8._sigvec;udiv,128,0,0,T24.udiv T4c.audiv;urem,128,0,0,T24.urem T4c.aurem;utime,40,36,0,T._utime U._utimes;utimes,20,0,0,U.cerror T8._utimes;valloc,60,36,0,T._valloc U._getpagesize U._malloc;vhangup,20,0,0,U.cerror T8._vhangup;vlimit,88,36,0,T._vlimit U._getrlimit U._setrlimit;getrlimit,20,0,0,U.cerror T8._getrlimit;setrlimit,20,0,0,U.cerror T8._setrlimit;vtimes,216,36,0,T._vtimes U._getrusage;getrusage,20,0,0,U.cerror T8._getrusage;wait,28,0,0,U.cerror T8._wait;wait3,40,0,0,U.cerror T._wait3 U._errno;writev,20,0,0,U.cerror T8._writev;flsbuf,508,36,0,T.__flsbuf U._write U._fstat U._malloc U.__iob U._isatty T148._fflush T1a2._fclose U._close U._free;close,16,0,0,U.cerror T8._close;findiop,412,440,28,D1c0.__iob D350.__smallbuf T.__findiop T82.__f_morefiles U._errno U._calloc U._getdtablesize Tf2._f_prealloc T130.__fwalk T18a.__cleanup U._fclose;exit,20,36,0,T._exit U.__cleanup U.__exit;fakcu,4,36,0,T.__cleanup;calloc,56,36,0,T._calloc U._malloc U._bzero T2a._cfree U._free;bzero,76,0,0,T24._bzero;fstat,16,0,0,U.cerror T8._fstat;getdtablesize,20,0,0,U.cerror T8._getdtablesize;isatty,36,36,0,T._isatty U._ioctl;ioctl,16,0,0,U.cerror T8._ioctl;malloc,656,40,128,T._malloc U._getpagesize U._sbrk Td4._morecore T140._free D2b4._realloc_srchlen T170._realloc U._bcopy;bcopy,136,0,0,T24._bcopy;getpagesize,20,0,0,U.cerror T8._getpagesize;sbrk,48,8,0,U.cerror U._end D30.minbrk D34.curbrk T._sbrk;write,16,0,0,U.cerror T8._write;cerror,12,0,0,T.cerror U._errno;mon,596,172,24,C4._countbase C4._numctrs T._monstartup U._sbrk U._write U.minbrk T10e._monitor Ta0.mcount T20a._moncontrol U._creat U._close U._profil"},PARSED={};
LIBS["m"]="atan2,596,0,0,T._atan2;cabs,208,0,0,T._cabs T._hypot T10._z_abs T4a.libm$cdabs_r6 U.libm$dsqrt_r5;cbrt,148,24,0,T._cbrt T._d_cbrt Tc._dcbrt_;sqrt,140,0,0,Tc._sqrt T._d_sqrt T1d.libm$dsqrt_r5 U._infnan;sincos,96,0,0,T._sin U.libm$argred U.libm$sincos T2c._cos;tan,72,0,0,T._tan U.libm$argred U.libm$sincos;argred,824,856,0,T.libm$argred T23.libm$sincos;support,468,0,0,T._copysign T1e._logb T4e._finite T66._scalb U._infnan Tc2._drem;infnan,48,0,0,T._infnan U._errno;acosh,104,76,0,T._acosh U._log1p U._sqrt;asincos,184,80,0,T._asin U._copysign U._sqrt U._atan2 T66._acos;asinh,156,76,0,T._asinh U._copysign U._sqrt U._log1p;atan,32,44,0,T._atan U._atan2;atanh,128,76,0,T._atanh U._copysign U._infnan U._log1p;cosh,240,128,0,T._cosh U._copysign U._exp__E U._exp U._scalb;erf,336,368,0,T._erf Tbc._erfc U._exp;exp,236,116,0,T._exp U._copysign U._exp__E U._scalb U._finite;exp__E,220,108,0,T._exp__E U._copysign;expm1,456,112,0,T._expm1 U._copysign U._exp__E U._scalb U._finite;floor,180,40,0,T._floor U._modf T54._ceil T66._rint U._copysign;lgamma,544,376,0,D244._signgam T._lgamma U._log U._floor U._infnan U._sin;j0,632,672,16,T._j0 U._sin U._sqrt U._cos Tc6._y0 U._infnan U._log;j1,696,720,16,T._j1 U._sin U._sqrt U._cos Tec._y1 U._infnan U._log;jn,524,112,0,T._jn U._j0 U._j1 T148._yn U._infnan U._y0 U._y1;log,296,100,0,T._log U._finite U._logb U._scalb U._log__L U._infnan;log10,24,44,0,T._log10 U._log;log1p,352,116,0,T._log1p U._finite U._copysign U._logb U._scalb U._log__L U._infnan;log__L,92,100,0,T._log__L;pow,1028,132,0,T._pow U._finite U._copysign U._drem U._infnan U._logb U._scalb U._log__L U._exp__E;sinh,200,88,0,T._sinh U._copysign U._expm1 U._scalb;tanh,212,84,0,T._tanh U._copysign U._expm1 U._finite";
LIBS["F77"]="abort_,112,16,0,T._abort_ U.__iob U._fprintf U._nargs U._fputc U._f77_abort;besj0_,16,0,0,T._besj0_ U._j0;besj1_,20,0,0,T._besj1_ U._j1;besjn_,20,0,0,T._besjn_ U._jn;besy0_,20,0,0,T._besy0_ U._y0;besy1_,20,0,0,T._besy1_ U._y1;besyn_,20,0,0,T._besyn_ U._yn;c_abs,28,0,0,T._c_abs U._cabs;c_cos,88,0,0,T._c_cos U._cosh U._cos U._sin U._sinh;c_div,300,68,0,T._c_div U.__iob U._fprintf U._f77_abort;c_exp,72,0,0,T._c_exp U._exp U._cos U._sin;c_log,64,0,0,T._c_log U._atan2 U._cabs U._log;c_sin,88,0,0,T._c_sin U._cosh U._sin U._sinh U._cos;c_sqrt,232,60,0,T._c_sqrt U._cabs U._sqrt;d_abs,24,8,0,T._d_abs;d_acos,16,0,0,T._d_acos U._acos;d_asin,16,0,0,T._d_asin U._asin;d_atan,16,0,0,T._d_atan U._atan;d_atn2,20,0,0,T._d_atn2 U._atan2;d_cnjg,24,0,0,T._d_cnjg;d_cos,16,0,0,T._d_cos U._cos;d_cosh,16,0,0,T._d_cosh U._cosh;d_dim,28,8,0,T._d_dim;d_dprod,12,0,0,T._d_dprod;d_exp,16,0,0,T._d_exp U._exp;d_imag,12,0,0,T._d_imag;d_int,48,8,0,T._d_int U._floor;d_lg10,16,0,0,T._d_lg10 U._log10;d_log,16,0,0,T._d_log U._log;d_mod,72,8,0,T._d_mod U._floor;d_nint,60,24,0,T._d_nint U._floor;d_prod,16,0,0,T._d_prod;d_sign,48,16,0,T._d_sign;d_sin,16,0,0,T._d_sin U._sin;d_sinh,16,0,0,T._d_sinh U._sinh;d_tan,16,0,0,T._d_tan U._tan;d_tanh,16,0,0,T._d_tanh U._tanh;dbesj0_,16,0,0,T._dbesj0_ U._j0;dbesj1_,16,0,0,T._dbesj1_ U._j1;dbesjn_,20,0,0,T._dbesjn_ U._jn;dbesy0_,16,0,0,T._dbesy0_ U._y0;dbesy1_,16,0,0,T._dbesy1_ U._y1;dbesyn_,20,0,0,T._dbesyn_ U._yn;derf_,16,0,0,T._derf_ U._erf;derfc_,16,0,0,T._derfc_ U._erfc;ef1asc_,28,0,0,T._ef1asc_ U._s_copy;ef1cmc_,24,0,0,T._ef1cmc_ U._s_cmp;erf_,20,0,0,T._erf_ U._erf;erfc_,20,0,0,T._erfc_ U._erfc;exit_,52,0,0,T._exit_ U._nargs U._f_exit U.__cleanup U._exit;h_abs,20,0,0,T._h_abs;h_dim,32,0,0,T._h_dim;h_dnnt,60,24,0,T._h_dnnt U._floor;h_indx,88,0,0,T._h_indx;h_len,8,0,0,T._h_len;h_mod,28,0,0,T._h_mod;h_nint,72,24,0,T._h_nint U._floor;h_sign,52,0,0,T._h_sign;hl_ge,36,0,0,T._hl_ge U._s_cmp;hl_gt,36,0,0,T._hl_gt U._s_cmp;hl_le,36,0,0,T._hl_le U._s_cmp;hl_lt,36,0,0,T._hl_lt U._s_cmp;i_abs,20,0,0,T._i_abs;i_dim,20,0,0,T._i_dim;i_dnnt,60,24,0,T._i_dnnt U._floor;i_indx,88,0,0,T._i_indx;i_len,8,0,0,T._i_len;i_mod,20,0,0,T._i_mod;i_nint,72,24,0,T._i_nint U._floor;i_sign,36,0,0,T._i_sign;l_ge,36,0,0,T._l_ge U._s_cmp;l_gt,36,0,0,T._l_gt U._s_cmp;l_le,36,0,0,T._l_le U._s_cmp;l_lt,36,0,0,T._l_lt U._s_cmp;lnblnk_,32,0,0,T._lnblnk_;long_,8,0,0,T._long_;main,424,700,0,C4._xargc C4._xargv T._main D1a8._sig_act D228._act_fpe D278._act_ill T5a._sigdie U._signal U._f_init U._MAIN_ U._f_exit U._units U._fprintf U.__flsbuf U._f77_abort;pow_ci,52,0,0,T._pow_ci U._pow_zi;pow_dd,20,0,0,T._pow_dd U._pow;pow_di,88,24,0,T._pow_di;pow_hh,180,0,0,T._pow_hh;pow_ii,144,0,0,T._pow_ii;pow_ri,100,24,0,C4._flt_retval T._pow_ri;pow_zi,184,24,0,T._pow_zi U._z_div;pow_zz,156,0,0,T._pow_zz U._cabs U._log U._atan2 U._exp U._cos U._sin;r_abs,24,4,0,T._r_abs;r_acos,20,0,0,T._r_acos U._acos;r_asin,20,0,0,T._r_asin U._asin;r_atan,20,0,0,T._r_atan U._atan;r_atn2,24,0,0,T._r_atn2 U._atan2;r_cnjg,28,0,0,T._r_cnjg;r_cos,20,0,0,T._r_cos U._cos;r_cosh,20,0,0,T._r_cosh U._cosh;r_dim,48,8,0,C4._flt_retval T._r_dim;r_exp,20,0,0,T._r_exp U._exp;r_imag,12,0,0,T._r_imag;r_int,56,4,0,T._r_int U._floor;r_lg10,20,0,0,T._r_lg10 U._log10;r_log,20,0,0,T._r_log U._log;r_mod,96,8,0,C4._flt_retval T._r_mod U._floor;r_nint,80,24,0,C4._flt_retval T._r_nint U._floor;r_sign,48,8,0,T._r_sign;r_sin,20,0,0,T._r_sin U._sin;r_sinh,20,0,0,T._r_sinh U._sinh;r_sqrt,20,0,0,T._r_sqrt U._sqrt;r_tan,20,0,0,T._r_tan U._tan;r_tanh,20,0,0,T._r_tanh U._tanh;rand_,104,12,0,T._irand_ U._srand U._rand T1a._rand_ T3e._drand_;random_,104,12,0,T._irandm_ U._srandom U._random T1a._random_ T3e._drandm_;range,120,0,0,T._flmax_ T12._dflmax_ T28._flmin_ T38._dflmin_ T4a._inmax_ T54._ffrac_ T64._dffrac_;rindex_,60,0,0,T._rindex_;s_cat,96,0,0,T._s_cat;s_cmp,108,0,0,T._s_cmp;s_copy,96,0,0,T._s_copy;s_paus,588,168,0,T._s_paus U.__iob U._fprintf U.__flsbuf U._isatty U.__filbuf U._f_exit U.__cleanup U._exit U._getpid U._signal U._pause;s_rnge,376,108,0,T._s_rnge U.__iob U._fprintf U.__flsbuf U._f77_abort;s_stop,312,8,0,T._s_stop U.__iob U._fprintf U.__flsbuf U._f_exit U.__cleanup U._exit;short_,8,0,0,T._short_;signal_,136,0,132,T._signal_ U._errno T6a._sig_trap U._signal;subout,376,104,0,T._subout U.__iob U._fprintf U.__flsbuf U._f77_abort;traper_,76,0,0,T._traper_;trapov_,2696,604,32,bce4._pc bce8._regs0t6 bcec._regs7t11 bcf0._max_messages bcf4._total_overflows bcf8._retrn da88._sigill_default bd00._sigfpe_default T._trapov_ af10.L37 T56._got_overflow U._signal T140._got_illegal_instruction af10.L44 U._units U._sigdie U._act_fpe U._fprintf U._fputc T130._ovcnt_ af10.L72 af10.L76 T832._fetch_byte T314._is_floating_operation T3a2._got_illegal_poly T3c4._got_illegal_emod T3e6._no_operands T44a._operand_type T486._advance_pc T578._get_operand_address U._f77_abort T7da._addr_of_reg af10.L105 af10.L153 af10.L158 af10.L163 af10.L178 ac00.L184 T866._fetch_long T848._fetch_word ae00.L218 T884._type_length T718._contents_of_reg af10.L246 af10.L263 af10.L270 af10.L274 af10.L278 af10.L282 T8c0._opcode_name af10.L289;trpfpe_,1588,240,40,D63c._fpeflt_ T24._get_operand U.__iob U._fprintf U._exit T370._on_fpe U._units U._sigdie U._act_fpe U._fputc U._signal T5fa._trpfpe_ T62a._fpecnt_;z_cos,84,0,0,T._z_cos U._cosh U._cos U._sin U._sinh;z_div,240,76,0,T._z_div U.__iob U._fprintf U._f77_abort;z_exp,72,0,0,T._z_exp U._exp U._cos U._sin;z_log,64,0,0,T._z_log U._atan2 U._cabs U._log;z_sin,84,0,0,T._z_sin U._cosh U._sin U._sinh U._cos;z_sqrt,200,64,0,T._z_sqrt U._cabs U._sqrt;Version.,0,3612,0,D._libF77_id";
LIBS["I77"]="backspace,420,12,0,T._f_back U._lfname U._elist U._external U._errflag U._lunit U._errno U._ftell U._fatal U._units U._t_runc U._fseek U._fread U._rewind U._last_char;c_dfe,796,4,0,T._c_dfe U._sequential U._external U._formatted U._lfname U._elist U._reclen U._recpos U._scale U._cursor U._radix U._signit U._fmtbuf U._errflag U._endflag U._lunit U._errno U._fatal U._units U._curunit U._fk_open U._cf U._recnum U._fseek U._cblank U._cplus T1d0._y_tab U._ftell U._rewind U._reading U._putn;c_iio,1196,28,8,T._z_getc U._formatted U._recnum U._recpos U._icptr U._icend U._leof T92._z_putc T2ee._z_wnew U._errflag U._errno U._fatal U._endflag T132._z_ungetc U._fmtbuf U._external U._cplus U._cblank U._cursor U._scale U._radix U._signit U._elist U._reclen T252._c_si U._sequential T278._c_di T2ac._z_rnew U._putn T35c._z_tab U._reading T412._c_li;c_sfe,624,0,0,T._c_sfe U._external U._formatted U._fmtbuf U._lfname U._elist U._errflag U._endflag U._lunit U._errno U._fatal U._units U._curunit U._fk_open U._cf U._reclen U._scale U._recpos U._cursor U._radix U._signit U._cblank U._cplus T172._x_tab U._fseek U._putn U._reading U._getn;close,640,32,0,T._f_clos U._lfname U._elist U._external U._errflag U._lunit U._errno U._fatal U._units T1d8._t_runc U._fclose U._unlink U._free T188._f_exit U._fflush U._ftell U._truncate U._nowreading;dofio,1208,260,96,C4._used_data T._en_fio T18._do_fio U._pc U._syl_ptr U._errflag U._fatal U._doned U._endflag U._doend U._errno U._doed U._dorevert U._cplus U._signit U._scale U._radix U._external U._curunit U._cblank T43a._fmt_bg U._cursor U._reading U._sequential U._donewrec;dolio,420,0,0,T._c_le U._lfname U._elist U._external U._sequential U._errflag U._endflag U._lunit U._errno U._fmtbuf U._fatal U._units U._curunit U._fk_open U._cf U._cursor U._recpos U._scale U._cblank U._cplus T18e._do_lio U._lioproc;douio,480,20,0,U._reading U._recpos U._reclen U._e_rsue U._errflag U._errno U._fatal U._cf U._fread T17e._due_err U._fwrite Tb6._do_uio U._sequential U._curunit U._endflag;due,756,24,0,T._s_rdue U._reading U._curunit U._nowreading U._errflag U._errno U._fatal T6a._s_wdue U._nowwriting U._lfname U._elist U._formatted U._sequential U._reclen U._recpos U._external U._endflag U._lunit U._units U._fk_open U._cf U._fseek U._due_err T282._e_rdue T288._e_wdue U._fwrite;endfile,236,8,0,T._f_end U._lfname U._elist U._errflag U._lunit U._errno U._fatal U._units U._fk_open U._t_runc;err,1300,304,0,C1130._units C4._reading C4._external C4._sequential C4._formatted C4._fmtbuf C4._icptr C4._icend C4._fmtptr C4._doed C4._doned C4._doend C4._donewrec C4._dorevert C4._dotab C4._lioproc C4._getn C4._putn C4._ungetn C4._cf C4._curunit C4._lunit C4._lfname C4._recpos C4._recnum C4._reclen C4._cursor C4._scale C4._radix C1._signit C1._tab C1._cplus C1._cblank C1._elist C1._errflag C1._endflag C1._lquit C1._l_first C4._leof C4._lcount C4._line_len C6._ioiflg_ T._fatal T4da._flush_ U._sys_nerr U._sys_errlist U._f_nerr U._f_errlist U.__iob U._fprintf U._f77_abort U._ftell U._rewind U._fgetc U._last_char U._fputc U._fflush;f77_abort,204,40,0,C4.__lg_flag T._f77_abort U._getenv U._signal U._sigsetmask U._nargs U._units U._fprintf U._f_exit U.__cleanup U._errno U._abort U._exit;f_errlist,0,752,0,D._f_errlist D68._f_nerr;fmt,2580,68,2408,C4._syl_ptr C400._low_case C2._pc C4._s_init T._pars_f U._fmtbuf U._fmtptr U._fatal;fmtlib,212,40,36,T._icvt U._radix U._signit;inquire,1132,144,0,T._f_inqu U._elist U._lfname U._lunit U._external U._g_char U._inode U._units U._b_char U._ftell;lread,3352,340,24,T._s_rsle U._reading U._formatted U._fmtbuf U._c_le U._l_first U._lquit T17c._l_read U._lioproc U._getn U._ungetc U._ungetn U._curunit U._leof U._lcount U._nowreading U._errflag U._errno U._fatal U._cf U.__filbuf T13c._e_rsle U._endflag U._external U._b_char U._free U._malloc U._realloc;lwrite,2368,384,0,T._s_wsle U._reading U._formatted U._fmtbuf U._c_le U._putn T156._l_write U._lioproc U._line_len U._curunit U._leof U._nowwriting U._errflag U._errno U._fatal U._cf U._recpos U.__flsbuf T13e._e_wsle U._endflag U._sprintf U._strlen U._wrt_L U._scale U._wrt_F U._wrt_E;open,2516,192,0,T._f_open U._lfname U._elist U._external U._errflag U._lunit U._errno U._fatal U._units U._strcpy U._mktemp U._strcmp U._g_char U._sprintf U._getenv U._strlen T9b4._inode U._f_clos U._access U._fopen U._freopen U._ioiflg_ U._fseek U._calloc U._fputs U._rewind T7b0._fk_open U._stat T87e._f_init U.__iob U._setlinebuf U._fstat U._isatty;rdfe,536,12,0,T._s_rdfe U._reading U._c_dfe U._curunit U._nowreading U._errflag U._errno U._fatal U._getn U._rd_ed U._doed U._rd_ned U._doned U._y_tab U._dotab U._donewrec U._doend U._dorevert U._pars_f U._fmt_bg Tf4._e_rdfe U._en_fio U._recpos U._cf U.__filbuf U._recnum U._fseek U._cursor U._reclen;rdfmt,2204,112,0,T._rd_ed U._cursor U._errno U._cf Tfc._rd_ned U._s_init U._donewrec U._recpos U._tab U._dotab U._getn U._radix U._low_case U._cblank U._scale U._used_data;rewind,248,8,0,T._f_rew U._lfname U._elist U._external U._lunit U._errflag U._errno U._fatal U._units U._t_runc U._rewind;rfi,312,12,0,U._reading U._rd_ed U._doed U._rd_ned U._doned U._z_getc U._getn U._z_rnew U._donewrec U._doend U._dorevert U._z_tab U._dotab T5a._s_rsfi U._c_si U._pars_f U._errflag U._errno U._fatal U._fmt_bg Tb8._s_rdfi U._c_di T116._e_rsfi U._en_fio U._fmtbuf T12e._e_rdfi;rsfe,616,12,0,T._s_rsfe U._reading U._sequential U._c_sfe U._curunit U._errflag U._errno U._fatal U._nowreading U._getn U._rd_ed U._doed U._rd_ned U._doned U._doend U._dorevert U._donewrec U._x_tab U._dotab U._pars_f U._fmt_bg U._cf U.__filbuf U._recpos U._reclen U._cursor U._ungetc T24e._e_rsfe U._en_fio U._fmtbuf;rsli,84,0,0,T._s_rsli U._reading U._l_read U._lioproc U._z_getc U._getn U._z_ungetc U._ungetn U._l_first U._lcount U._lquit U._c_li T48._e_rsli U._fmtbuf;rsnmle,4348,392,56,T._s_rsne U._reading U._formatted U._fmtbuf U._c_le U._getn U._ungetc U._ungetn U._curunit U._leof U._nowreading U._errflag U._errno U._fatal U._namelistkey_ U._cf U._strcmp U._endflag U.__ctype_ U.__filbuf U._lcount U._b_char U._free U._malloc U._realloc;sue,944,24,4,T._s_rsue U._reading U._curunit U._nowreading U._errflag U._errno U._fatal U._recpos U._cf U._reclen U._fread U._endflag Tf0._s_wsue U._nowwriting U._ftell U._fseek U._sequential U._external U._formatted U._lfname U._elist U._lunit U._units U._fk_open T31c._e_wsue U._fwrite T38a._e_rsue;util,452,8,0,T._nowreading T14._nowwriting U._errno U._ftell U._freopen U._fseek U._fopen Tec._g_char T13c._b_char T17a._last_char U.__filbuf;wdfe,616,12,0,T._s_wdfe U._reading U._c_dfe U._curunit U._nowwriting U._errflag U._errno U._fatal U._putn U._w_ed U._doed U._w_ned U._doned U._y_tab U._dotab U._donewrec U._doend U._dorevert U._pars_f U._fmt_bg Tfe._e_wdfe U._en_fio U._recpos U._cf U.__flsbuf U._reclen U._fseek U._recnum U._cursor;wfi,312,12,0,U._reading U._w_ed U._doed U._w_ned U._doned U._z_putc U._putn U._z_wnew U._donewrec U._doend U._dorevert U._z_tab U._dotab T5a._s_wsfi U._c_si U._pars_f U._errflag U._errno U._fatal U._fmt_bg Tb8._s_wdfi U._c_di T116._e_wsfi U._en_fio U._fmtbuf T12e._e_wdfi;wrtfmt,3160,84,0,T._w_ed U._cursor U._errno T4e0._wrt_L T596._wrt_E Ta3c._wrt_F T162._w_ned U._donewrec U._recpos U._tab U._s_init U._dotab U._putn U._icvt U._cplus U._cblank U._scale U._ecvt U._sprintf U._strlen U._fcvt;wsfe,816,12,4,T._s_wsfe U._reading U._sequential U._c_sfe U._curunit U._errflag U._errno U._fatal U._nowwriting U._putn U._w_ed U._doed U._w_ned U._doned U._doend U._donewrec U._dorevert U._x_tab U._dotab U._pars_f U._fmt_bg U._cursor U._reclen U._recpos U._cf U.__flsbuf U._fseek T318._e_wsfe U._en_fio U._fmtbuf;wsli,80,0,0,T._s_wsli U._reading U._z_putc U._putn U._l_write U._lioproc U._line_len U._c_li T34._e_wsli U._fmtbuf U._recpos U._reclen U._z_wnew;wsnmle,904,44,0,D398._namelistkey_ T._s_wsne U._reading U._formatted U._fmtbuf U._c_le U._putn U._line_len U._curunit U._leof U._nowwriting U._errflag U._errno U._fatal U._recpos U._strlen U._l_write U._cf U.__flsbuf;Version.,0,976,0,D._libI77_id";
LIBS["U77"]="access_,188,0,0,T._access_ U._errno U._g_char U._access;alarm_,52,0,0,T._alarm_ U._alarm U._signal;chdir_,68,0,0,T._chdir_ U._errno U._g_char U._chdir;chmod_,156,20,0,T._chmod_ U._errno U._g_char U._fork U._wait U._execl;ctime_,40,0,0,T._ctime_ U._ctime U._b_char;dtime_,100,24,0,D64._dutime D68._dstime T._dtime_ U._times;etime_,68,16,0,T._etime_ U._times;f77lid_,0,12,0,D._f77lid_ U._libU77_id U._libI77_id U._libF77_id;fdate_,52,0,0,T._fdate_ U._time U._ctime U._b_char;fgetc_,172,0,0,T._fgetc_ U._errno U._units U._nowreading U.__filbuf;fork_,56,0,0,T._fork_ U._flush_ U._fork U._errno;fputc_,216,0,0,T._fputc_ U._errno U._units U._nowwriting U.__flsbuf;fseek_,108,0,0,T._fseek_ U._errno U._units U._fseek;fstat_,204,0,0,T._fstat_ U._errno U._units U._fstat;ftell_,76,0,0,T._ftell_ U._errno U._units U._ftell;gerror_,128,24,0,T._gerror_ U._errno U._sys_nerr U._sys_errlist U._f_nerr U._f_errlist U._b_char;getarg_,80,4,0,T._getarg_ U._xargc U._xargv;getc_,140,0,0,T._getc_ U._units U._errno U._nowreading U.__filbuf;getcwd_,56,0,0,T._getcwd_ U._getwd U._b_char U._errno;getenv_,92,4,0,T._getenv_ U._environ U._b_char;getgid_,12,0,0,T._getgid_ U._getgid;getlog_,48,4,0,T._getlog_ U._getlogin U._b_char;getpid_,12,0,0,T._getpid_ U._getpid;getuid_,12,0,0,T._getuid_ U._getuid;gmtime_,44,0,0,T._gmtime_ U._gmtime;hostnm_,56,0,0,T._hostnm_ U._gethostname U._b_char U._errno;iargc_,12,0,0,T._iargc_ U._xargc;idate_,76,0,0,T._idate_ U._time U._localtime;ierrno_,12,0,0,T._ierrno_ U._errno;ioinit,1380,292,0,T._ioinit_ C6._ioiflg_ U._f_open U._s_cmp U._i_indx U._s_copy U._s_wsfe U._do_fio U._e_wsfe U._s_wsfi U._e_wsfi U._getenv_ U._lnblnk_ U._perror_ U._flush_;isatty_,72,0,0,T._isatty_ U._units U._isatty;itime_,60,0,0,T._itime_ U._time U._localtime;kill_,68,0,0,T._kill_ U._errno U._kill;link_,112,0,0,T._link_ U._errno U._g_char U._link;loc_,8,0,0,T._loc_;lstat_,192,0,0,T._lstat_ U._errno U._g_char U._lstat;ltime_,44,0,0,T._ltime_ U._localtime;malloc_,104,0,0,T._malloc_ U._malloc T12._free_ U._free T20._falloc_ U._calloc;perror_,336,32,0,T._perror_ U._errno U._sys_nerr U._sys_errlist U._f_nerr U._f_errlist U._sprintf U._units U._nowwriting U._fprintf U.__flsbuf;putc_,188,0,0,T._putc_ U._units U._errno U._nowwriting U.__flsbuf;qsort_,24,0,0,T._qsort_ U._qsort;rename_,120,0,0,T._rename_ U._errno U._g_char U._rename;sleep_,16,0,0,T._sleep_ U._sleep;stat_,192,0,0,T._stat_ U._errno U._g_char U._stat;symlnk_,112,0,0,T._symlnk_ U._errno U._g_char U._symlink;system_,296,20,0,T._system_ U._errno U._flush_ U._g_char T58._system U._getenv U._rindex U._fork U._execl U.__exit U._signal U._wait;tapeio,1468,0,0,Ca0._tunits C10._mtget T._topen_ U._errno Tb8._tclose_ U._g_char U._open U._close T108._tread_ U._read T1c8._twrite_ T286._trewin_ T3ae._tskipf_ U._write U.__ctype_ U._strlen T510._tstate_ U._ioctl;time_,12,0,0,T._time_ U._time;ttynam_,96,4,0,T._ttynam_ U._units U._ttyname U._b_char;unlink_,68,0,0,T._unlink_ U._errno U._g_char U._unlink;wait_,44,0,0,T._wait_ U._wait U._errno;Version.,0,1488,0,D._libU77_id";
function lib(k){
  if(PARSED[k])return PARSED[k];
  if(!LIBS[k])return null;
  return PARSED[k]=LIBS[k].split(';').map(function(m){
    var f=m.split(',');
    return {name:/\.$/.test(f[0])?f[0].slice(0,-1):f[0]+'.o', /* a name ending in . is the whole name: the Fortran libraries' Version */
     text:+f[1],data:+f[2],bss:+f[3],syms:f[4]?f[4].split(' ').map(symOf):[]};
  });
}
function symOf(s){var d=s.indexOf('.'),t=s.charAt(0),v=s.slice(1,d);return [t,v?parseInt(v,16):0,s.slice(d+1)]}
/* /usr/lib/libg.a, which cc -g and f77 -g load with -lg: libg's Makefile assembles dbxxx.s straight into it, so it is an object, not
   an archive, and ld always loads it: __lg_flag, and dbx's 512-byte __dbargs among the commons */
var LIBG={name:'/usr/lib/libg.a',text:48,data:4,bss:0,syms:[['t',0,'_sccsid'],['T',36,'__dbsubc'],['T',47,'__dbsubn'],['C',512,'__dbargs'],['D',48,'__lg_flag']]};
var CRT0={name:'crt0.o',text:84,data:8,bss:4,syms:"D54._environ T.start U._errno U._main U._exit T4a._moncontrol D58.mcount".split(' ').map(symOf)};
/* the profiling start-ups, /lib/mcrt0.o (cc -p) and /usr/lib/gcrt0.o (cc -pg), as nm lists them (sorted) */
var OTHERCRT={'/lib/mcrt0.o':'U.__cleanup U._close C4._countbase U._creat D2d0._environ U._errno U._etext T5c._exit U._main T286._moncontrol T18a._monitor T7c._monstartup C4._numctrs U._profil U._sbrk U._write T11c.mcount U.minbrk T.start'.split(' ').map(symOf),'/usr/lib/gcrt0.o':'U.__cleanup T1fa.__mcleanup U._close U._creat D50c._environ U._errno U._etext T5c._exit U._main T4b8._moncontrol T428._monitor T7c._monstartup U._perror U._profil U._sbrk U._write T2fc.mcount U.minbrk T.start U.udiv'.split(' ').map(symOf)};

/* ---------- ld (bin/ld.c), as far as where things go: pass 1 (load1, ldrand) takes each object, then from each archive's table of
   contents the members that define a symbol still undefined (a common counts as undefined there), pass after pass until a pass adds
   nothing; middle() puts the commons at the start of the bss, each rounded to its size (2, 4 or 8), and the text, data and bss of the
   objects in the order they were taken; the a.out's text and data are whole pages (ZMAGIC), the bss what is left past the data's page.
   files: [{name, text, data, bss, syms: [[letter, value, name], ...]}] as nm -p shows them; libs: archive keys. The result: the header's
   sizes, the symbol table (each file's name and locals, then the externals), and what was undefined, in ld's order ---------- */
function link(files,libs,opt){
  opt=opt||{};
  var tab=Object.create(null),order=[],loaded=[],tsize=0,dsize=0,bsize=0;
  function load1(f,libflg){
    var ndef=0,mark=order.length,ctrel=tsize,cdrel=dsize-f.text,cbrel=bsize-f.text-f.data;
    f.syms.forEach(function(s){
      var t=s[0];
      if(t===t.toLowerCase()||t==='-')return; /* a local */
      var v=s[1];
      if(t==='T')v+=ctrel;else if(t==='D')v+=cdrel;else if(t==='B')v+=cbrel;
      var und=t==='U'||t==='C';
      if(!hasOwn(tab,s[2])){tab[s[2]]={t:und?'U':t,v:und?(t==='C'?s[1]:0):v};order.push(s[2]);return}
      var sp=tab[s[2]];
      if(sp.t!=='U')return;
      if(und){if(t==='C'&&s[1]>sp.v)sp.v=s[1];return}
      if(sp.v!==0&&t==='T')return;
      ndef++;sp.t=t;sp.v=v;
    });
    if(!libflg||ndef){
      loaded.push({f:f,t:tsize,d:dsize,b:bsize});
      tsize+=f.text;dsize+=round(f.data,4);bsize+=round(f.bss,4);
      return true;
    }
    order.splice(mark).forEach(function(n){delete tab[n]}); /* symfree: what this member entered goes again */
    return false;
  }
  files.forEach(function(f){if(f.lib){
    var L=lib(f.lib);if(!L)return;
    var toc=[];
    L.forEach(function(m,mi){m.syms.forEach(function(s){if(s[0]!=='U'&&s[0]===s[0].toUpperCase()&&s[0]!=='-')toc.push([s[2],mi])})});
    for(;;){
      var n0=order.length;
      for(var i=0;i<toc.length;i++){
        var sp=tab[toc[i][0]];
        if(!sp||sp.t!=='U')continue;
        var mi=toc[i][1];load1(L[mi],true);
        while(i+1<toc.length&&toc[i+1][1]===mi)i++;
      }
      if(order.length===n0)break;
    }
  }else load1(f,false)});
  /* middle() */
  var database=round(tsize,1024);
  ['_etext','_edata','_end'].forEach(function(n,k){var sp=tab[n];if(sp&&sp.t==='U'&&!sp.v){sp.t='TDB'.charAt(k);sp.v=[tsize,dsize,bsize][k];sp.special=true}});
  var csize=0;
  order.forEach(function(n){var sp=tab[n];if(sp.t==='U'&&sp.v){var t=sp.v,rnd=t>=8?8:t>=4?4:2;csize=round(csize,rnd);sp.v=csize;sp.t='C';csize+=t}});
  csize=round(csize,4);
  var dorigin=database,corigin=dorigin+dsize,borigin=corigin+csize,undef=[];
  order.forEach(function(n){
    var sp=tab[n];
    if(sp.t==='U'){undef.push(n);return}
    if(sp.t==='D')sp.v+=dorigin;else if(sp.t==='B')sp.v+=borigin;else if(sp.t==='C'){sp.t='B';sp.v+=corigin}
  });
  bsize+=csize;
  /* the symbol table: for each file, a symbol of its name at its text (mkfsym), then its locals but those named L... (-X) */
  var syms=[];
  if(!opt.s)loaded.forEach(function(l){
    var f=l.f;
    syms.push(['t',l.t,f.lib?f.name:baseName(f.name)]);
    f.syms.forEach(function(s){
      var t=s[0];
      if(t==='-'){syms.push(s);return}
      if(t!==t.toLowerCase())return;
      if(opt.X!==false&&s[2].charAt(0)==='L')return;
      var v=s[1];
      if(t==='t')v+=l.t;else if(t==='d')v+=dorigin+l.d-f.text;else if(t==='b')v+=borigin+l.b-f.text-f.data;
      syms.push([t,v,s[2]]);
    });
  });
  if(!opt.s)order.forEach(function(n){var sp=tab[n];syms.push([sp.t==='U'?'U':sp.t,sp.t==='U'?0:sp.v,n])});
  var atext=round(tsize,1024),adata=round(dsize,1024),abss=Math.max(0,bsize-(adata-dsize));
  return {text:atext,data:adata,bss:abss,syms:syms,undef:undef,files:loaded.map(function(l){return l.f.name})};
}
/* an a.out's or object's size on the disk: the header (a page for ZMAGIC), text, data, relocation, symbols and their strings */
function symBytes(syms){var n=4;syms.forEach(function(s){n+=12+s[2].length+1});return n}

/* ---------- the programs installed with the system: their header's text, data and bss (size on the real 4.3BSD); the few with a
   symbol table are named in WITHSYMS ---------- */
var SIZES=null,SIZE_DATA="bin|[:3072:1024:0 adb:38912:6144:9296 ar:16384:4096:8120 as:52224:11264:20188 awk:35840:22528:12176 cat:9216:2048:0 cc:10240:2048:0 chfn:20480:6144:8292 chgrp:14336:3072:3600 chmod:9216:2048:0 chsh:20480:6144:8292 cmp:8192:2048:0 cp:9216:2048:0 csh:76800:3072:5908 date:16384:4096:1896 dd:10240:2048:392 df:10240:2048:10472 diff:24576:5120:2020 du:9216:2048:9844 e:13312:1024:5020 echo:3072:1024:0 ed:13312:1024:5020 expr:10240:3072:436 grep:10240:2048:1176 hostid:16384:3072:2292 hostname:7168:1024:92 kill:7168:2048:0 ld:19456:4096:5180 ln:8192:2048:440 login:30720:7168:8444 ls:16384:3072:10208 mail:28672:6144:8952 make:19456:7168:19176 mkdir:7168:1024:72 mt:9216:2048:132 mv:9216:2048:0 nice:6144:2048:0 nm:10240:2048:28 od:12288:2048:3428 pagesize:5120:1024:0 passwd:20480:6144:8292 pr:13312:2048:10784 ps:27648:5120:12048 pwd:6144:2048:0 rcp:26624:5120:5912 rm:7168:2048:0 rmail:10240:3072:0 rmdir:7168:1024:72 sed:17408:2048:31528 sh:18432:4096:48 size:6144:1024:108 strip:8192:2048:0 stty:12288:5120:0 su:19456:5120:5920 sync:1024:1024:0 tar:22528:5120:1436 tee:2048:1024:15892 test:3072:1024:0 time:8192:2048:0 tp:12288:2048:18896 wall:12288:3072:3060 who:13312:3072:3000 write:13312:3072:360\netc|XNSrouted:19456:5120:1388 ac:8192:2048:55964 accton:3072:1024:0 arff:13312:35840:304 arp:19456:4096:2120 bad144:13312:4096:1512 badsect:8192:2048:24140 catman:11264:4096:656 chown:14336:3072:3800 clri:6144:1024:16464 comsat:13312:3072:0 config:29696:14336:1704 cron:17408:4096:3620 dcheck:6144:2048:269592 diskpart:9216:3072:944 dmesg:8192:2048:8008 dump:27648:6144:20776 dump.4.1:21504:6144:56212 dumpfs:11264:3072:17420 edquota:19456:4096:45344 fingerd:8192:2048:0 flcopy:6144:2048:0 fsck:33792:9216:36968 ftpd:38912:12288:10236 gettable:15360:3072:4712 getty:16384:6144:2440 halt:17408:4096:2380 htable:24576:6144:5804 icheck:13312:3072:282004 ifconfig:22528:5120:3156 implog:11264:4096:1096 implogd:3072:1024:400 inetd:21504:5120:5292 kgmon:11264:2048:0 mkfs:16384:5120:286700 mknod:7168:1024:44 mkpasswd:12288:2048:1952 mkproto:13312:2048:17096 mount:10240:3072:1636 named:41984:7168:9008 ncheck:8192:2048:268876 newfs:12288:4096:2596 ntalkd:19456:4096:2988 pac:12288:3072:312 ping:17408:4096:11644 pstat:17408:5120:0 quot:18432:3072:112804 quotacheck:16384:3072:49112 quotaoff:10240:3072:2744 quotaon:10240:3072:2744 rdump:39936:9216:25980 reboot:17408:4096:2312 renice:12288:2048:2080 repquota:13312:3072:5664 restore:35840:10240:22760 rexecd:16384:4096:4824 rlogind:19456:4096:2340 rmt:9216:2048:680 route:19456:4096:3756 routed:30720:7168:5592 rrestore:49152:13312:27940 rshd:24576:5120:6740 rwhod:16384:4096:1960 rxformat:8192:2048:0 sa:16384:3072:1376 savecore:16384:4096:1404 swapon:9216:2048:668 syslogd:21504:5120:9636 talkd:18432:4096:2608 telnetd:22528:4096:7344 tftpd:14336:3072:2432 timed:28672:7168:5188 trpt:15360:3072:16556 tunefs:10240:3072:8896 umount:10240:2048:2312 update:1024:1024:0 vipw:10240:2048:1320\nusr/bin|addbib:11264:5120:0 aedplot:10240:2048:908 ar11:12288:3072:304 at:18432:4096:2796 atoplot:11264:3072:0 atq:18432:4096:2312 atrm:17408:3072:2016 basename:3072:1024:0 bc:11264:6144:14384 bgplot:9216:2048:68 cal:6144:2048:0 cb:8192:1024:2892 checkeq:8192:2048:0 col:8192:1024:1876 comm:8192:1024:144 crtplot:18432:3072:3884 crypt:7168:2048:460 dc:24576:3072:3484 deroff:29696:3072:0 dumbplot:10240:2048:12324 efl:64512:31744:57896 egrep:11264:2048:43928 enroll:22528:4096:2576 eqn:23552:11264:6536 ex:112640:5120:119324 f77:12288:4096:784 fgrep:8192:2048:95504 file:12288:3072:1052 find:23552:5120:10968 gigiplot:10240:2048:260 graph:16384:3072:244 hp7221plot:11264:2048:144 hpplot:17408:2048:188 implot:9216:2048:0 iostat:10240:3072:0 join:8192:2048:1804 learn:25600:8192:3308 lex:29696:8192:4172 look:7168:2048:0 lookbib:10240:2048:0 m4:15360:3072:10408 mesg:6144:1024:228 neqn:22528:10240:6908 nroff:40960:15360:593128 plottoa:7168:2048:0 prof:15360:3072:0 ptx:10240:2048:8736 ranlib:10240:2048:54240 ratfor:14336:4096:3188 refer:30720:6144:36416 rev:6144:1024:252 sleep:5120:1024:0 sort:13312:3072:1668 sortbib:14336:3072:0 spellin:6144:1024:51472 spellout:7168:1024:51420 spline:8192:1024:8208 split:8192:1024:212 sum:6144:1024:64 t300:9216:2048:80 t300s:9216:2048:56 t4013:9216:2048:0 t450:9216:2048:96 tabs:5120:1024:112 tbl:29696:7168:49732 tc:11264:3072:416 tek:9216:2048:0 tk:9216:2048:0 touch:8192:1024:140 tr:4096:1024:672 troff:43008:17408:592564 tsort:9216:2048:0 tty:6144:1024:100 uniq:7168:2048:1372 units:8192:2048:20300 uudecode:15360:3072:1548 uuencode:9216:1024:84 xget:26624:5120:3236 xsend:27648:5120:6812 yacc:26624:6144:228952\nusr/ucb|Mail:70656:4096:14648 apply:6144:2048:0 apropos:11264:3072:0 biff:8192:2048:0 checknr:10240:6144:1604 clear:4096:2048:0 colcrt:8192:1024:35424 colrm:4096:1024:0 compress:14336:2048:414468 ctags:15360:3072:5716 dbx:122880:41984:77272 e:112640:5120:119324 edit:112640:5120:119324 error:29696:7168:4912 ex:112640:5120:119324 expand:9216:1024:536 f:26624:6144:5264 finger:26624:6144:5264 fmt:11264:2048:9396 fold:8192:1024:140 fp:122880:647680:0 fpr:8192:1024:52 from:12288:3072:2404 fsplit:8192:2048:1988 ftp:54272:13312:22468 gcore:11264:2048:8472 gprof:21504:5120:808 grep:9216:2048:516 groups:10240:2048:3856 head:8192:2048:0 indent:24576:6144:18168 last:14336:3072:9852 lastcomm:14336:3072:20000 leave:10240:3072:504 lisp:122880:502272:0 liszt:122880:901120:0 lock:17408:5120:3308 logger:13312:4096:148 lptest:3072:1024:0 lxref:10320:752:0 mail:70656:4096:14648 mailq:76800:18432:18080 man:11264:3072:0 mkstr:11264:2048:1568 more:23552:3072:2612 mset:9216:7168:6912 msgs:26624:5120:3828 netstat:29696:10240:40320 newaliases:76800:18432:18080 page:23552:3072:2612 pc:12288:5120:1924 pdx:55296:34816:34468 pi:74752:24576:38172 pix:4096:1024:108 pmerge:12288:2048:348 printenv:5120:1024:0 px:31744:11264:1616 pxp:38912:21504:36660 pxref:18432:5120:34252 quota:14336:3072:2840 reset:17408:4096:2344 rlogin:24576:5120:13956 rsh:22528:4096:6100 ruptime:10240:2048:1428 rwho:10240:2048:56920 sccs:20480:5120:2492 script:11264:2048:336 soelim:8192:1024:132 strings:9216:2048:688 symorder:11264:2048:2464 sysline:20480:6144:6980 systat:58368:12288:40112 tail:9216:2048:32240 talk:31744:7168:8012 tcopy:8192:2048:65360 telnet:26624:9216:10952 tftp:22528:6144:5616 tn3270:56320:11264:45204 tset:17408:4096:2344 u:7168:1024:696 ul:14336:3072:832 uncompress:14336:2048:414468 unexpand:8192:2048:1224 unifdef:10240:2048:776 uptime:13312:3072:7196 users:7168:1024:696 vacation:13312:3072:2488 vi:112640:5120:119324 view:112640:5120:119324 vlp:13756:752:0 vmstat:12288:4096:1528 w:13312:3072:7196 wc:8192:2048:0 what:8192:2048:176 whatis:11264:3072:0 whereis:6144:3072:0 whoami:10240:2048:1820 whois:15360:3072:3388 window:69632:3072:5576 xstr:12288:2048:3228 yes:5120:1024:0 zcat:14336:2048:414468\nusr/games|adventure:33608:66556:0 arithmetic:7168:2048:300 backgammon:32768:11264:2892 banner:7168:11264:260 battlestar:55296:139264:7256 bcd:4096:2048:0 boggle:17408:6144:16212 btlgammon:15360:3072:32428 canfield:28672:8192:4920 cfscores:12288:3072:1348 chess:5120:1024:0 cribbage:28672:10240:5728 doctor:22708:752:0 factor:8192:2048:0 fish:8192:3072:140 hangman:21504:5120:6212 hunt:30720:6144:9944 mille:35840:7168:5596 monop:33240:4464:3972 number:6144:2048:0 primes:8192:2048:1068 quiz:9216:2048:1628 rain:11264:3072:3432 sail:60416:22528:11072 snake:29696:6144:4940 snscore:12288:2048:3968 teachgammon:27648:25600:3068 trek:39936:19456:4128 worm:18432:4096:4268 worms:12288:4096:4520 wump:8192:4096:0 zork:6144:2048:60\nlib|c2:26624:3072:2716 ccom:88064:15360:158944 cpp:19456:3072:34548 crt0.o:84:8:4 f1:40960:6144:38348 mcrt0.o:720:176:28 sccom:88064:15360:158944\nusr/lib|atrun:20480:4096:4184 bugfiler:18432:4096:10640 calendar:6144:2048:0 diff3:9216:2048:9860 diffh:8192:2048:0 dprog:10240:2048:103988 ex3.7preserve:15360:4096:3516 ex3.7recover:12288:2048:40092 f77pass1:119808:35840:18660 gcrt0.o:1292:336:20 getNAME:10240:2048:0 libI66.a:0:8:0 libdbm.a:472:64:24 libdbm_p.a:560:92:24 libg.a:48:4:0 lpf:7168:1024:1448 makekey:2048:2048:172 necf:5120:1024:996 pc0:93184:26624:46436 pc2:9216:11264:17508 pc3:9216:3072:7552 pcexterns.o:0:0:0 px_header:1268:464:176 sendmail:76800:18432:18080 spell:9216:4096:51560 style1:15360:60416:11408 style2:18432:32768:13448 style3:22528:5120:5724 unixtomh:11264:3072:0 vfontedpr:16384:3072:3640\nusr/lib/learn/bin|lcount:5120:1024:0 learn:25600:8192:3308 lrntee:1024:1024:0\n|vmunix:279844:80872:100324 boot:17152:4568:149688";
function sysSize(path){
  if(!SIZES){
    SIZES=Object.create(null);
    SIZE_DATA.split('\n').forEach(function(l){var x=l.split('|'),d=x[0]?'/'+x[0]+'/':'/';x[1].split(' ').forEach(function(e){var f=e.split(':');SIZES[d+f[0]]=[+f[1],+f[2],+f[3]]})});
  }
  return SIZES[path]||null;
}
var WITHSYMS={'/usr/lib/pcexterns.o':1,'/usr/ucb/lisp':1,'/usr/ucb/liszt':1,'/usr/ucb/lxref':1,'/usr/ucb/vlp':1,'/usr/games/doctor':1,'/vmunix':1,'/boot':1};
/* their symbol tables, and those of /usr/lib's other archives, are in nmdata.js, loaded when nm first reads one of them */
function inNmData(path){return WITHSYMS[path]===1||/^\/usr\/lib\/lib\w+\.a$/.test(path)&&!/^\/usr\/lib\/lib(m|F77|I77|U77)\.a$/.test(path)}
var NMPARSED=Object.create(null);
function symsOfData(t){ /* nmdata.js's form: L<hex>.name, or -<type><other><desc><hex>.name for a debugger symbol */
  if(!t)return [];
  return t.split(' ').map(function(e){
    if(e.charAt(0)!=='-')return symOf(e);
    var d=e.indexOf('.',9),v=e.slice(9,d);
    return ['-',v?parseInt(v,16):0,e.slice(d+1),e.slice(3,5)+' '+e.slice(5,9),parseInt(e.slice(1,3),16)];
  });
}
function nmData(path){
  var D=P.bsdNmData,v=D&&D[path];
  if(v==null)return null;
  if(v.charAt(0)==='=')return nmData(v.slice(1));
  if(v.charAt(0)==='@')return {ar:lib(v.slice(1))};
  if(NMPARSED[path])return NMPARSED[path];
  var r;
  if(v.charAt(0)==='*')r={ar:v.slice(1).split(';').map(function(m){ /* an archive (libg.a, libdbm.a and libI66.a are single objects) */
    var b=m.search(/[:!]/),name=m.slice(0,b);
    return m.charAt(b)==='!'?{name:name,err:m.slice(b+1),syms:[]}:{name:name,syms:symsOfData(m.slice(b+1))};
  })};
  else r=v.charAt(0)==='!'?{err:v.slice(1)}:{syms:symsOfData(v)};
  return NMPARSED[path]=r;
}

/* what a file is to size and nm: {hdr:[text,data,bss], syms (null: no name list)}, {ar: members}, or a reason it is not one */
function objectOf(name,wantSyms){
  var n=P.named(name);
  if(!n)return {cannot:true};
  var r=P.unread(n);if(!r||r.prot)return {cannot:true};
  if(n.type!=='f')return {bad:true};
  var o=P.bsdAout&&P.bsdAout.obj(n);
  if(o){
    var s=P.bsdObj.syms(o);
    return {hdr:[o.text||0,o.data||0,o.bss||0],syms:o.stripped||!s||!s.length?null:s,kind:o.kind};
  }
  var path=P.norm?P.norm(name):name;
  if(path==='/lib/crt0.o')return {hdr:[CRT0.text,CRT0.data,CRT0.bss],syms:CRT0.syms};
  if(OTHERCRT[path])return {hdr:sysSize(path),syms:OTHERCRT[path]};
  var am=/^\/(?:usr\/)?lib\/lib(c|m|F77|I77|U77)\.a$/.exec(path);
  if(am&&(path.indexOf('/usr')===0)===(am[1]!=='c'))return {ar:lib(am[1])};
  var sz=sysSize(path);
  if(n.bin&&!n.stripped&&inNmData(path)){
    if(wantSyms&&!P.bsdNmData)return {need:true};
    var d=wantSyms&&nmData(path);
    if(d&&d.ar)return d;
    if(sz)return {hdr:sz,syms:d&&d.syms||null,err:d&&d.err};
  }
  if(sz&&n.bin)return {hdr:sz,syms:null};
  if(n.bin&&/\.a$/.test(path))return {ar:[]}; /* an archive whose members are not known here */
  return {bad:true};
}

/* size: bin/size.c. Each file's text, data and bss and their sum in decimal and hex, the heading once, the name when there is more
   than one; "not found" and "not an object file" go to the standard output too, and the status is how many were not */
P.command({names:['size'],path:'/bin',noHelpFlag:true,run:function(a){
  var A=a.length?a:['a.out'],O=[],errs=0,head=false;
  A.forEach(function(f){
    var o=objectOf(f);
    if(o.cannot){O.push('size: '+f+' not found');errs++;return}
    if(!o.hdr){O.push('size: '+f+' not an object file');errs++;return}
    if(!head){O.push('text\tdata\tbss\tdec\thex');head=true}
    var h=o.hdr,sum=h[0]+h[1]+h[2];
    O.push(h[0]+'\t'+h[1]+'\t'+h[2]+'\t'+sum+'\t'+sum.toString(16)+(A.length>1?'\t'+f:''));
  });
  P.say(O);P.status(errs);
}});

/* nm: bin/nm.c. One argument of flags (-n by value, -g externals only, -u undefined only, -r backwards, -p as they are, -o the file's
   name on each line, -a the debugger's symbols too); each symbol's value, its letter (capital when external) and name, sorted by name
   unless -p; a heading for each file when there is more than one, and for each member of an archive */
var STABS={0x20:'GSYM',0x22:'FNAME',0x24:'FUN',0x26:'STSYM',0x28:'LCSYM',0x40:'RSYM',0x44:'SLINE',0x60:'SSYM',0x64:'SO',0x80:'LSYM',0x84:'SOL',0xa0:'PSYM',0xa4:'ENTRY',0xc0:'LBRAC',0xe0:'RBRAC',0xe2:'BCOMM',0xe4:'ECOMM',0xe8:'ECOML',0xfe:'LENG',0x30:'PC'};
/* qsort as 4.3BSD's libc has it (lib/libc/gen/qsort.c): a quicksort on the median of three down to partitions of fewer than four,
   then an insertion sort behind the smallest of the first four. Not stable, so symbols that compare equal come out as there */
function qsort43(A,cmp){
  var n=A.length;if(n<=1)return A;
  function sw(x,y){var t=A[x];A[x]=A[y];A[y]=t}
  function qst(base,max){
    var lo=max-base,hi,i,j,jj,mid,tmp;
    do{
      mid=i=base+(lo>>1);
      if(lo>=6){
        jj=base;j=cmp(A[jj],A[i])>0?jj:i;tmp=max-1;
        if(cmp(A[j],A[tmp])>0){j=j===jj?i:jj;if(cmp(A[j],A[tmp])<0)j=tmp}
        if(j!==i)sw(i,j);
      }
      for(i=base,j=max-1;;){
        while(i<mid&&cmp(A[i],A[mid])<=0)i++;
        var swap=false;
        while(j>mid){
          if(cmp(A[mid],A[j])<=0){j--;continue}
          tmp=i+1;
          if(i===mid)mid=jj=j;else{jj=j;j--}
          swap=true;break;
        }
        if(!swap){if(i===mid)break;jj=mid;tmp=mid=i;j--}
        sw(i,jj);i=tmp;
      }
      i=(j=mid)+1;
      if((lo=j-base)<=(hi=max-i)){if(lo>=4)qst(base,j);base=i;lo=hi}
      else{if(hi>=4)qst(i,max);max=j}
    }while(lo>=4);
  }
  var hi,j,k,t;
  if(n>=4){qst(0,n);hi=4}else hi=n;
  for(j=0,k=1;k<hi;k++)if(cmp(A[j],A[k])>0)j=k;
  if(j!==0)sw(0,j);
  for(var min=1;min<n;min++){
    for(hi=min-1;cmp(A[hi],A[min])>0;hi--);
    if(++hi!==min){t=A[min];for(k=min;k>hi;k--)A[k]=A[k-1];A[hi]=t}
  }
  return A;
}
P.command({names:['nm'],path:'/bin',noHelpFlag:true,run:function(a){
  var A=a.slice(),fl={},errs=0,O=[];
  if(A.length&&A[0].charAt(0)==='-'&&A[0].length>1){
    var w=A.shift();
    for(var i=1;i<w.length;i++){var c=w.charAt(i);if('ngurpoa'.indexOf(c)<0){err('nm: invalid argument -'+c);P.status(2);return}fl[c]=true}
  }
  if(!A.length)A=['a.out'];
  var narg=A.length;
  function flush(){if(O.length){P.say(O);O=[]}}
  function bad(f,mem,s){flush();err('nm: '+f+':'+(mem?'('+mem+'): ':' ')+s);errs=1}
  function list(f,mem,syms){
    /* as it reads them: -g keeps the externals, and the debugger's symbols stay only with -a (and neither -g nor -u) */
    var S=syms.filter(function(s){
      if(s[0]==='-')return fl.a&&!fl.g&&!fl.u;
      if(fl.g&&s[0]===s[0].toLowerCase())return false; /* not external */
      return true;
    });
    if(!fl.p){
      var r=fl.r?-1:1;
      S=qsort43(S.slice(),function(x,y){
        if(fl.n){var vx=x[1]>>>0,vy=y[1]>>>0;if(vx>vy)return r;if(vx<vy)return -r}
        return x[2]<y[2]?-r:x[2]>y[2]?r:0;
      });
    }
    if((mem||narg>1)&&!fl.o)O.push('',(mem||f)+':');
    S.forEach(function(s){
      var pre=fl.o?(mem?f+':':'')+(mem||f)+':':'';
      if(s[0]==='-'){O.push(pre+hex8(s[1])+' - '+s[3]+' '+('     '+(STABS[s[4]]||(s[4]>>>0).toString(16))).slice(-5)+' '+s[2]);return}
      if(fl.u){if(s[0]==='U'||s[0]==='u')O.push(pre+s[2]);return} /* -u: the undefined, not the commons, when it prints */
      O.push(pre+(s[0]==='U'||s[0]==='u'?'        ':hex8(s[1]))+' '+s[0]+' '+s[2]);
    });
  }
  function go(){
    A.forEach(function(f){
      var o=objectOf(f,true);
      if(o.cannot){bad(f,null,'cannot open');return}
      if(o.need){bad(f,null,'no name list');return} /* nmdata.js did not arrive */
      if(o.ar){
        if(narg>1)O.push('',f+':');
        o.ar.forEach(function(m){if(m.err){bad(f,m.name,m.err);return}if(!m.syms.length){bad(f,m.name,'no name list');return}list(f,m.name,m.syms)});
        return;
      }
      if(!o.hdr){bad(f,null,'bad format');return}
      if(o.err){bad(f,null,o.err);return}
      if(!o.syms){bad(f,null,'no name list');return}
      list(f,null,o.syms);
    });
    flush();P.status(errs);
  }
  if(A.some(function(f){return objectOf(f,true).need})){P.queue(function(){return P.load(['nmdata.js'])});P.queue(go)}
  else go();
}});

/* strip: bin/strip.c. The symbols and relocation go, so the file is its header, text and data; one that has none left is already
   stripped (said on the standard output) */
P.command({names:['strip'],path:'/bin',noHelpFlag:true,run:function(a){
  var st=0;
  a.forEach(function(f){
    var n=P.named(f),r=n&&P.unread(n);
    if(!n||!r||r.prot){err('strip: '+f+': '+(n?'Permission denied':P.why(f)));st=1;return}
    var o=P.bsdAout&&P.bsdAout.obj(n);
    if(!o){
      var sz=n.type==='f'&&n.bin?sysSize(P.norm?P.norm(f):f):null;
      if(sz&&WITHSYMS[P.norm?P.norm(f):f]&&!n.stripped){n.size=1024+sz[0]+sz[1];n.stripped=true;return}
      if(objectOf(f).ar){P.say(['strip: '+f+' not in a.out format']);st=1;return} /* an archive's magic is not an a.out's */
      if(sz||n.type==='f'&&n.bin&&!n.unstripped){P.say(['strip: '+f+' already stripped']);return}
      if(n.unstripped){delete n.unstripped;n.size=Math.max(1024,n.size-1024);return}
      P.say(['strip: '+f+' not in a.out format']);st=1;return;
    }
    if(o.stripped||!(P.bsdObj.syms(o)||[]).length){P.say(['strip: '+f+' already stripped']);return}
    var x=Object.assign({},o,{stripped:true}),mode=n.mode;
    x.size=(o.kind==='o'?32:1024)+(o.text||0)+(o.data||0);
    P.bsdAout.keep(n,x);n.size=x.size;n.mode=mode;
  });
  P.status(st);
}});

P.bsdObj={link:link,lib:lib,crt0:CRT0,libg:LIBG,symBytes:symBytes,sysSize:sysSize,
  syms:function(o){ /* an object's or a.out's symbols, [letter, value, name] as nm -p lists them */
    if(o.syms)return o.syms;
    if(P.bsdObj.symsOf)return P.bsdObj.symsOf(o);
    return null;
  }};
})(window.Phosphor);
