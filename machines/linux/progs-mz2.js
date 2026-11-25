/* PHOSPHOR-9 terminal: machine "linux", more of the programs of trixie's packages (names m to z), as they work there, run as the
   guest at the serial console: fortune-mod's strfile and unstr, procps' tload, util-linux's scriptreplay and scriptlive, glibc's
   tzselect, newt's whiptail, ncurses' tic, perl's piconv, and the systemd and system tools whose answers to the guest come from a
   booted trixie server (progs-mz3.js holds those answers; what runs a command runs it here). Their messages are the programs' own,
   captured from Debian 13's. Their first answers (no arguments, --help, --version and the like, as captured) are kept below with
   them. Loaded when one of them is first run. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian,TE=D.TE,TD=D.TD;
/*R4*/var R={"modprobe":[[1,"modprobe: ERROR: missing parameters. See -h.\n"],[0,"Usage:\n\tmodprobe [options] [-i] [-b] modulename\n\tmodprobe [options] -a [-i] [-b] modulename [modulename...]\n\tmodprobe [options] -r [-i] modulename\n\tmodprobe [options] -r -a [-i] modulename [modulename...]\n\tmodprobe [options] -c\n\tmodprobe [options] --dump-modversions filename\nManagement Options:\n\t-a, --all                   Consider every non-argument to\n\t                            be a module name to be inserted\n\t                            or removed (-r)\n\t-r, --remove                Remove modules instead of inserting\n\t    --remove-dependencies   Deprecated: use --remove-holders\n\t    --remove-holders        Also remove module holders (use together with -r)\n\t-w, --wait=<MSEC>           When removing a module, wait up to MSEC for\n\t                            module's refcount to become 0 so it can be\n\t                            removed (use together with -r)\n\t    --first-time            Fail if module already inserted or removed\n\t-i, --ignore-install        Ignore install commands\n\t-i, --ignore-remove         Ignore remove commands\n\t-b, --use-blacklist         Apply blacklist to resolved alias.\n\t-f, --force                 Force module insertion or removal.\n\t                            implies --force-modversions and\n\t                            --force-vermagic\n\t    --force-modversion      Ignore module's version\n\t    --force-vermagic        Ignore module's version magic\n\nQuery Options:\n\t-R, --resolve-alias         Only lookup and print alias and exit\n\t-D, --show-depends          Only print module dependencies and exit\n\t-c, --showconfig            Print out known configuration and exit\n\t-c, --show-config           Same as --showconfig\n\t    --show-modversions      Dump module symbol version and exit\n\t    --dump-modversions      Same as --show-modversions\n\t    --show-exports          Only print module exported symbol versions and exit\n\nGeneral Options:\n\t-n, --dry-run               Do not execute operations, just print out\n\t-n, --show                  Same as --dry-run\n\t-C, --config=FILE           Use FILE instead of default search paths\n\t-d, --dirname=DIR           Use DIR as filesystem root for /lib/modules\n\t-S, --set-version=VERSION   Use VERSION instead of `uname -r`\n\t-s, --syslog                print to syslog, not stderr\n\t-q, --quiet                 disable messages\n\t-v, --verbose               enables more messages\n\t-V, --version               show version\n\t-h, --help                  show this help\n"],[0,"kmod version 34.2\n+ZSTD +XZ -ZLIB +OPENSSL\n"],{"-h":1,"-V":2,"-Z":[1,"modprobe: invalid option -- 'Z'\n"],"--bogus":[1,"modprobe: unrecognized option '--bogus'\n"]}],"networkctl":[[0,"IDX LINK TYPE     OPERATIONAL SETUP    \n  1 lo   loopback \u001b[0;38:5:245m-           unmanaged\n  2 eth0 ether    \u001b[0;38:5:245m-           unmanaged\n\n2 links listed.\n"],[0,"networkctl [OPTIONS...] COMMAND\n\nQuery and control the networking subsystem.\n\nCommands:\n  list [PATTERN...]      List links\n  status [PATTERN...]    Show link status\n  lldp [PATTERN...]      Show LLDP neighbors\n  label                  Show current address label entries in the kernel\n  delete DEVICES...      Delete virtual netdevs\n  up DEVICES...          Bring devices up\n  down DEVICES...        Bring devices down\n  renew DEVICES...       Renew dynamic configurations\n  forcerenew DEVICES...  Trigger DHCP reconfiguration of all connected clients\n  reconfigure DEVICES... Reconfigure interfaces\n  reload                 Reload .network and .netdev files\n  edit FILES|DEVICES...  Edit network configuration files\n  cat [FILES|DEVICES...] Show network configuration files\n  mask FILES...          Mask network configuration files\n  unmask FILES...        Unmask network configuration files\n  persistent-storage BOOL\n                         Notify systemd-networkd if persistent storage is ready\n\nOptions:\n  -h --help              Show this help\n     --version           Show package version\n     --no-pager          Do not pipe output into a pager\n     --no-legend         Do not show the headers and footers\n     --no-ask-password   Do not prompt for password\n  -a --all               Show status for all links\n  -s --stats             Show detailed link statistics\n  -l --full              Do not ellipsize output\n  -n --lines=INTEGER     Number of journal entries to show\n     --json=pretty|short|off\n                         Generate JSON output\n     --no-reload         Do not reload systemd-networkd or systemd-udevd\n                         after editing network config\n     --drop-in=NAME      Edit specified drop-in instead of main config file\n     --runtime           Edit runtime config files\n     --stdin             Read new contents of edited file from stdin\n\nSee the \u001b]8;;man:networkctl(1)\u001b\\networkctl(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"networkctl [OPTIONS...] COMMAND\n\nQuery and control the networking subsystem.\n\nCommands:\n  list [PATTERN...]      List links\n  status [PATTERN...]    Show link status\n  lldp [PATTERN...]      Show LLDP neighbors\n  label                  Show current address label entries in the kernel\n  delete DEVICES...      Delete virtual netdevs\n  up DEVICES...          Bring devices up\n  down DEVICES...        Bring devices down\n  renew DEVICES...       Renew dynamic configurations\n  forcerenew DEVICES...  Trigger DHCP reconfiguration of all connected clients\n  reconfigure DEVICES... Reconfigure interfaces\n  reload                 Reload .network and .netdev files\n  edit FILES|DEVICES...  Edit network configuration files\n  cat [FILES|DEVICES...] Show network configuration files\n  mask FILES...          Mask network configuration files\n  unmask FILES...        Unmask network configuration files\n  persistent-storage BOOL\n                         Notify systemd-networkd if persistent storage is ready\n\nOptions:\n  -h --help              Show this help\n     --version           Show package version\n     --no-pager          Do not pipe output into a pager\n     --no-legend         Do not show the headers and footers\n     --no-ask-password   Do not prompt for password\n  -a --all               Show status for all links\n  -s --stats             Show detailed link statistics\n  -l --full              Do not ellipsize output\n  -n --lines=INTEGER     Number of journal entries to show\n     --json=pretty|short|off\n                         Generate JSON output\n     --no-reload         Do not reload systemd-networkd or systemd-udevd\n                         after editing network config\n     --drop-in=NAME      Edit specified drop-in instead of main config file\n     --runtime           Edit runtime config files\n     --stdin             Read new contents of edited file from stdin\n\nSee the networkctl(1) man page for details.\n"],"-V":[1,"networkctl: invalid option -- 'V'\n"],"-v":[1,"networkctl: invalid option -- 'v'\n"],"-Z":[1,"networkctl: invalid option -- 'Z'\n"],"--bogus":[1,"networkctl: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Unknown command verb 'nosuchfile'.\n"]}],"nsenter":[[1,"nsenter: no namespace specified\n"],[0,"\nUsage:\n nsenter [options] [<program> [<argument>...]]\n\nRun a program with namespaces of other processes.\n\nOptions:\n -a, --all              enter all namespaces\n -t, --target <pid>     target process to get namespaces from\n -m, --mount[=<file>]   enter mount namespace\n -u, --uts[=<file>]     enter UTS namespace (hostname etc)\n -i, --ipc[=<file>]     enter System V IPC namespace\n -n, --net[=<file>]     enter network namespace\n -N, --net-socket <fd>  enter socket's network namespace (use with --target)\n -p, --pid[=<file>]     enter pid namespace\n -C, --cgroup[=<file>]  enter cgroup namespace\n -U, --user[=<file>]    enter user namespace\n     --user-parent      enter parent user namespace\n -T, --time[=<file>]    enter time namespace\n -S, --setuid[=<uid>]   set uid in entered namespace\n -G, --setgid[=<gid>]   set gid in entered namespace\n     --preserve-credentials do not touch uids or gids\n     --keep-caps        retain capabilities granted in user namespaces\n -r, --root[=<dir>]     set the root directory\n -w, --wd[=<dir>]       set the working directory\n -W, --wdns <dir>       set the working directory in namespace\n -e, --env              inherit environment variables from target process\n -F, --no-fork          do not fork before exec'ing <program>\n -c, --join-cgroup      join the cgroup of the target process\n -Z, --follow-context   set SELinux context according to --target PID\n\n -h, --help             display this help\n -V, --version          display version\n\nFor more details see nsenter(1).\n"],[0,"nsenter from util-linux 2.41.5\n"],{"-h":1,"-V":2,"-v":[1,"nsenter: invalid option -- 'v'\nTry 'nsenter --help' for more information.\n"],"--bogus":[1,"nsenter: unrecognized option '--bogus'\nTry 'nsenter --help' for more information.\n"]}],"piconv":[[0,"piconv [-f from_encoding] [-t to_encoding]\n      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]\n      [-s string|file...]\npiconv -l\npiconv -r encoding_alias\npiconv -h\nCommon options:\n  -l,--list\n     lists all available encodings\n  -r,--resolve encoding_alias\n    resolve encoding to its (Encode) canonical name\n  -f,--from from_encoding  \n     when omitted, the current locale will be used\n  -t,--to to_encoding    \n     when omitted, the current locale will be used\n  -s,--string string         \n     \"string\" will be the input instead of STDIN or files\nThe following are mainly of interest to Encode hackers:\n  -C N | -c           check the validity of the input\n  -D,--debug          show debug information\n  -S,--scheme scheme  use the scheme for conversion\nThose are handy when you can only see ASCII characters:\n  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}\n                      where HHHH is the hexadecimal Unicode code point\n  --htmlcref          transliterate characters missing in encoding to &#NNN;\n                      where NNN is the decimal Unicode code point\n  --xmlcref           transliterate characters missing in encoding to &#xHHHH;\n                      where HHHH is the hexadecimal Unicode code point\n\n"],0,[0,"Unknown option: version\npiconv [-f from_encoding] [-t to_encoding]\n      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]\n      [-s string|file...]\npiconv -l\npiconv -r encoding_alias\npiconv -h\nCommon options:\n  -l,--list\n     lists all available encodings\n  -r,--resolve encoding_alias\n    resolve encoding to its (Encode) canonical name\n  -f,--from from_encoding  \n     when omitted, the current locale will be used\n  -t,--to to_encoding    \n     when omitted, the current locale will be used\n  -s,--string string         \n     \"string\" will be the input instead of STDIN or files\nThe following are mainly of interest to Encode hackers:\n  -C N | -c           check the validity of the input\n  -D,--debug          show debug information\n  -S,--scheme scheme  use the scheme for conversion\nThose are handy when you can only see ASCII characters:\n  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}\n                      where HHHH is the hexadecimal Unicode code point\n  --htmlcref          transliterate characters missing in encoding to &#NNN;\n                      where NNN is the decimal Unicode code point\n  --xmlcref           transliterate characters missing in encoding to &#xHHHH;\n                      where HHHH is the hexadecimal Unicode code point\n\n"],{"-h":[0,"Option h is ambiguous (help, htmlcref)\npiconv [-f from_encoding] [-t to_encoding]\n      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]\n      [-s string|file...]\npiconv -l\npiconv -r encoding_alias\npiconv -h\nCommon options:\n  -l,--list\n     lists all available encodings\n  -r,--resolve encoding_alias\n    resolve encoding to its (Encode) canonical name\n  -f,--from from_encoding  \n     when omitted, the current locale will be used\n  -t,--to to_encoding    \n     when omitted, the current locale will be used\n  -s,--string string         \n     \"string\" will be the input instead of STDIN or files\nThe following are mainly of interest to Encode hackers:\n  -C N | -c           check the validity of the input\n  -D,--debug          show debug information\n  -S,--scheme scheme  use the scheme for conversion\nThose are handy when you can only see ASCII characters:\n  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}\n                      where HHHH is the hexadecimal Unicode code point\n  --htmlcref          transliterate characters missing in encoding to &#NNN;\n                      where NNN is the decimal Unicode code point\n  --xmlcref           transliterate characters missing in encoding to &#xHHHH;\n                      where HHHH is the hexadecimal Unicode code point\n\n"],"-V":[0,"Unknown option: V\npiconv [-f from_encoding] [-t to_encoding]\n      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]\n      [-s string|file...]\npiconv -l\npiconv -r encoding_alias\npiconv -h\nCommon options:\n  -l,--list\n     lists all available encodings\n  -r,--resolve encoding_alias\n    resolve encoding to its (Encode) canonical name\n  -f,--from from_encoding  \n     when omitted, the current locale will be used\n  -t,--to to_encoding    \n     when omitted, the current locale will be used\n  -s,--string string         \n     \"string\" will be the input instead of STDIN or files\nThe following are mainly of interest to Encode hackers:\n  -C N | -c           check the validity of the input\n  -D,--debug          show debug information\n  -S,--scheme scheme  use the scheme for conversion\nThose are handy when you can only see ASCII characters:\n  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}\n                      where HHHH is the hexadecimal Unicode code point\n  --htmlcref          transliterate characters missing in encoding to &#NNN;\n                      where NNN is the decimal Unicode code point\n  --xmlcref           transliterate characters missing in encoding to &#xHHHH;\n                      where HHHH is the hexadecimal Unicode code point\n\n"],"-v":[0,"Unknown option: v\npiconv [-f from_encoding] [-t to_encoding]\n      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]\n      [-s string|file...]\npiconv -l\npiconv -r encoding_alias\npiconv -h\nCommon options:\n  -l,--list\n     lists all available encodings\n  -r,--resolve encoding_alias\n    resolve encoding to its (Encode) canonical name\n  -f,--from from_encoding  \n     when omitted, the current locale will be used\n  -t,--to to_encoding    \n     when omitted, the current locale will be used\n  -s,--string string         \n     \"string\" will be the input instead of STDIN or files\nThe following are mainly of interest to Encode hackers:\n  -C N | -c           check the validity of the input\n  -D,--debug          show debug information\n  -S,--scheme scheme  use the scheme for conversion\nThose are handy when you can only see ASCII characters:\n  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}\n                      where HHHH is the hexadecimal Unicode code point\n  --htmlcref          transliterate characters missing in encoding to &#NNN;\n                      where NNN is the decimal Unicode code point\n  --xmlcref           transliterate characters missing in encoding to &#xHHHH;\n                      where HHHH is the hexadecimal Unicode code point\n\n"],"-Z":[0,"Unknown option: Z\npiconv [-f from_encoding] [-t to_encoding]\n      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]\n      [-s string|file...]\npiconv -l\npiconv -r encoding_alias\npiconv -h\nCommon options:\n  -l,--list\n     lists all available encodings\n  -r,--resolve encoding_alias\n    resolve encoding to its (Encode) canonical name\n  -f,--from from_encoding  \n     when omitted, the current locale will be used\n  -t,--to to_encoding    \n     when omitted, the current locale will be used\n  -s,--string string         \n     \"string\" will be the input instead of STDIN or files\nThe following are mainly of interest to Encode hackers:\n  -C N | -c           check the validity of the input\n  -D,--debug          show debug information\n  -S,--scheme scheme  use the scheme for conversion\nThose are handy when you can only see ASCII characters:\n  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}\n                      where HHHH is the hexadecimal Unicode code point\n  --htmlcref          transliterate characters missing in encoding to &#NNN;\n                      where NNN is the decimal Unicode code point\n  --xmlcref           transliterate characters missing in encoding to &#xHHHH;\n                      where HHHH is the hexadecimal Unicode code point\n\n"],"--bogus":[0,"Unknown option: bogus\npiconv [-f from_encoding] [-t to_encoding]\n      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]\n      [-s string|file...]\npiconv -l\npiconv -r encoding_alias\npiconv -h\nCommon options:\n  -l,--list\n     lists all available encodings\n  -r,--resolve encoding_alias\n    resolve encoding to its (Encode) canonical name\n  -f,--from from_encoding  \n     when omitted, the current locale will be used\n  -t,--to to_encoding    \n     when omitted, the current locale will be used\n  -s,--string string         \n     \"string\" will be the input instead of STDIN or files\nThe following are mainly of interest to Encode hackers:\n  -C N | -c           check the validity of the input\n  -D,--debug          show debug information\n  -S,--scheme scheme  use the scheme for conversion\nThose are handy when you can only see ASCII characters:\n  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}\n                      where HHHH is the hexadecimal Unicode code point\n  --htmlcref          transliterate characters missing in encoding to &#NNN;\n                      where NNN is the decimal Unicode code point\n  --xmlcref           transliterate characters missing in encoding to &#xHHHH;\n                      where HHHH is the hexadecimal Unicode code point\n\n"]}],"prlimit":[[2,""],[0,"\nUsage:\n prlimit [options] [--<resource>=<limit>] [-p PID]\n prlimit [options] [--<resource>=<limit>] COMMAND\n\nShow or change the resource limits of a process.\n\nOptions:\n -p, --pid <pid>        process id\n -o, --output <list>    define which output columns to use\n     --noheadings       don't print headings\n     --raw              use the raw output format\n     --verbose          verbose output\n -h, --help             display this help\n -V, --version          display version\n\nResources:\n -c, --core             maximum size of core files created\n -d, --data             maximum size of a process's data segment\n -e, --nice             maximum nice priority allowed to raise\n -f, --fsize            maximum size of files written by the process\n -i, --sigpending       maximum number of pending signals\n -l, --memlock          maximum size a process may lock into memory\n -m, --rss              maximum resident set size\n -n, --nofile           maximum number of open files\n -q, --msgqueue         maximum bytes in POSIX message queues\n -r, --rtprio           maximum real-time scheduling priority\n -s, --stack            maximum stack size\n -t, --cpu              maximum amount of CPU time in seconds\n -u, --nproc            maximum number of user processes\n -v, --as               size of virtual memory\n -x, --locks            maximum number of file locks\n -y, --rttime           CPU time in microseconds a process scheduled\n                        under real-time scheduling\n\nArguments:\n <limit> is defined as a range soft:hard, soft:, :hard or a value to\n         define both limits (e.g. -e=0:10 -r=:10).\n\nAvailable output columns:\n DESCRIPTION  resource description\n    RESOURCE  resource name\n        SOFT  soft limit\n        HARD  hard limit (ceiling)\n       UNITS  units\n\nFor more details see prlimit(1).\n"],[0,"prlimit from util-linux 2.41.5\n"]],"readprofile":[[2,""],0,[0,"readprofile from util-linux 2.41.5\n"],{"-V":2,"-v":[1,"readprofile: /proc/profile: No such file or directory\n"],"-Z":[1,"readprofile: invalid option -- 'Z'\nTry 'readprofile --help' for more information.\n"],"--bogus":[1,"readprofile: unrecognized option '--bogus'\nTry 'readprofile --help' for more information.\n"],"nosuchfile":[1,"readprofile: /proc/profile: No such file or directory\n"]}],"rmmod":[[1,"rmmod: ERROR: missing module name.\n"],[0,"Usage:\n\trmmod [options] [list of modulenames]\nOptions:\n\t-f, --force       DANGEROUS: forces a module unload and may\n\t                  crash your machine\n\t-s, --syslog      print to syslog, not stderr\n\t-v, --verbose     enables more messages\n\t-V, --version     show version\n\t-h, --help        show this help\n"],[0,"kmod version 34.2\n+ZSTD +XZ -ZLIB +OPENSSL\n"],{"-h":1,"-V":2,"-Z":[1,"rmmod: invalid option -- 'Z'\n"],"--bogus":[1,"rmmod: unrecognized option '--bogus'\n"],"nosuchfile":[1,"rmmod: ERROR: Module nosuchfile is not currently loaded\n"]}],"routel":[[2,""],[64,"Usage: /usr/bin/routel [tablenr [raw ip args...]]\n"],[64,"option --version not recognized\nUsage: /usr/bin/routel [tablenr [raw ip args...]]\n"]],"rtcwake":[[1,"rtcwake: assuming RTC uses UTC ...\nrtcwake: must provide wake time (see --seconds, --time and --date options)\n"],[0,"\nUsage:\n rtcwake [options]\n\nEnter a system sleep state until a specified wakeup time.\n\nOptions:\n -a, --auto               reads the clock mode from adjust file (default)\n -A, --adjfile <file>     specifies the path to the adjust file\n                            the default is /etc/adjtime\n     --date <timestamp>   date time of timestamp to wake\n -d, --device <device>    select rtc device (rtc0|rtc1|...)\n -n, --dry-run            does everything, but suspend\n -l, --local              RTC uses local timezone\n     --list-modes         list available modes\n -m, --mode <mode>        standby|mem|... sleep mode\n -s, --seconds <seconds>  seconds to sleep\n -t, --time <time_t>      time to wake\n -u, --utc                RTC uses UTC\n -v, --verbose            verbose messages\n\n -h, --help               display this help\n -V, --version            display version\n\nFor more details see rtcwake(8).\n"],[0,"rtcwake from util-linux 2.41.5\n"],{"-h":1,"-V":2,"-v":[1,"rtcwake: must provide wake time (see --seconds, --time and --date options)\nrtcwake: assuming RTC uses UTC ...\nUsing UTC time.\n"],"-Z":[1,"rtcwake: invalid option -- 'Z'\nTry 'rtcwake --help' for more information.\n"],"--bogus":[1,"rtcwake: unrecognized option '--bogus'\nTry 'rtcwake --help' for more information.\n"],"nosuchfile":[1,"rtcwake: must provide wake time (see --seconds, --time and --date options)\nrtcwake: assuming RTC uses UTC ...\n"]}],"run0":[[1,"\u001b]11;?\u001b\\Failed to execute /usr/bin/pkttyagent: No such file or directory\nFailed to start transient service unit: Access denied\n"],[0,"run0 [OPTIONS...] COMMAND [ARGUMENTS...]\n\nElevate privileges interactively.\n\n  -h --help                       Show this help\n  -V --version                    Show package version\n     --no-ask-password            Do not prompt for password\n     --machine=CONTAINER          Operate on local container\n     --unit=UNIT                  Run under the specified unit name\n     --property=NAME=VALUE        Set service or scope unit property\n     --description=TEXT           Description for unit\n     --slice=SLICE                Run in the specified slice\n     --slice-inherit              Inherit the slice\n  -u --user=USER                  Run as system user\n  -g --group=GROUP                Run as system group\n     --nice=NICE                  Nice level\n  -D --chdir=PATH                 Set working directory\n     --setenv=NAME[=VALUE]        Set environment variable\n     --background=COLOR           Set ANSI color for background\n     --pty                        Request allocation of a pseudo TTY for stdio\n     --pipe                       Request direct pipe for stdio\n     --shell-prompt-prefix=PREFIX Set $SHELL_PROMPT_PREFIX\n\nSee the \u001b]8;;man:run0(1)\u001b\\run0(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"run0 [OPTIONS...] COMMAND [ARGUMENTS...]\n\nElevate privileges interactively.\n\n  -h --help                       Show this help\n  -V --version                    Show package version\n     --no-ask-password            Do not prompt for password\n     --machine=CONTAINER          Operate on local container\n     --unit=UNIT                  Run under the specified unit name\n     --property=NAME=VALUE        Set service or scope unit property\n     --description=TEXT           Description for unit\n     --slice=SLICE                Run in the specified slice\n     --slice-inherit              Inherit the slice\n  -u --user=USER                  Run as system user\n  -g --group=GROUP                Run as system group\n     --nice=NICE                  Nice level\n  -D --chdir=PATH                 Set working directory\n     --setenv=NAME[=VALUE]        Set environment variable\n     --background=COLOR           Set ANSI color for background\n     --pty                        Request allocation of a pseudo TTY for stdio\n     --pipe                       Request direct pipe for stdio\n     --shell-prompt-prefix=PREFIX Set $SHELL_PROMPT_PREFIX\n\nSee the run0(1) man page for details.\n"],"-V":2,"-v":[1,"run0: invalid option -- 'v'\n"],"-Z":[1,"run0: invalid option -- 'Z'\n"],"--bogus":[1,"run0: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Failed to find executable nosuchfile: No such file or directory\n"]}],"runlevel":[[1,"unknown\n"],[0,"runlevel [OPTIONS...]\n\nPrints the previous and current runlevel of the init system.\n\nOptions:\n     --help      Show this help\n\nSee the \u001b]8;;man:runlevel(8)\u001b\\runlevel(8) man page\u001b]8;;\u001b\\ for details.\n"],[1,"runlevel: unrecognized option '--version'\n"],{"-h":[1,"runlevel: invalid option -- 'h'\n"],"-V":[1,"runlevel: invalid option -- 'V'\n"],"-v":[1,"runlevel: invalid option -- 'v'\n"],"-Z":[1,"runlevel: invalid option -- 'Z'\n"],"--bogus":[1,"runlevel: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Too many arguments.\n"]}],"scriptlive":[[1,"scriptlive: timing file not specified\n"],[0,"\nUsage:\n scriptlive [options] <timingfile> <typescript>\n\nExecute terminal typescript.\n\nOptions:\n -t, --timing <file>     script timing log file\n -T, --log-timing <file> alias to -t\n -I, --log-in <file>     script stdin log file\n -B, --log-io <file>     script stdin and stdout log file\n\n -c, --command <command> run command rather than interactive shell\n -d, --divisor <num>     speed up or slow down execution with time divisor\n -E, --echo <when>       echo input in session (auto, always or never)\n -m, --maxdelay <num>    wait at most this many seconds between updates\n\n -h, --help              display this help\n -V, --version           display version\n\nFor more details see scriptlive(1).\n"],[0,"scriptlive from util-linux 2.41.5\n"],{"-h":1,"-V":2,"-v":[1,"scriptlive: invalid option -- 'v'\nTry 'scriptlive --help' for more information.\n"],"-Z":[1,"scriptlive: invalid option -- 'Z'\nTry 'scriptlive --help' for more information.\n"],"--bogus":[1,"scriptlive: unrecognized option '--bogus'\nTry 'scriptlive --help' for more information.\n"],"nosuchfile":[1,"scriptlive: stdin typescript file not specified\n"]}],"scriptreplay":[[1,"scriptreplay: timing file not specified\n"],[0,"\nUsage:\n scriptreplay [options] <timingfile> [<typescript> [<divisor>]]\n\nPlay back terminal typescripts, using timing information.\n\nOptions:\n -t, --timing <file>     script timing log file\n -T, --log-timing <file> alias to -t\n -I, --log-in <file>     script stdin log file\n -O, --log-out <file>    script stdout log file (default)\n -B, --log-io <file>     script stdin and stdout log file\n\n -s, --typescript <file> deprecated alias to -O\n\n     --summary           display overview about recorded session and exit\n -d, --divisor <num>     speed up or slow down execution with time divisor\n -m, --maxdelay <num>    wait at most this many seconds between updates\n -x, --stream <name>     stream type (out, in, signal or info)\n -c, --cr-mode <type>    CR char mode (auto, never, always)\n\n -h, --help              display this help\n -V, --version           display version\n\nKey bindings:\n space        toggles between pause and play\n up-arrow     increases playback speed with ten percent\n down-arrow   decreases playback speed with ten percent\n\nFor more details see scriptreplay(1).\n"],[0,"scriptreplay from util-linux 2.41.5\n"],{"-h":1,"-V":2,"-v":[1,"scriptreplay: invalid option -- 'v'\nTry 'scriptreplay --help' for more information.\n"],"-Z":[1,"scriptreplay: invalid option -- 'Z'\nTry 'scriptreplay --help' for more information.\n"],"--bogus":[1,"scriptreplay: unrecognized option '--bogus'\nTry 'scriptreplay --help' for more information.\n"],"nosuchfile":[1,"scriptreplay: cannot open nosuchfile: No such file or directory\n"]}],"setpci":[[1,"setpci: No operation specified.\nTry `setpci --help' for more information.\n"],[0,"Usage: setpci [<options>] (<device>+ <reg>[=<values>]*)*\n\nGeneral options:\n-f\t\tDon't complain if there's nothing to do\n-v\t\tBe verbose\n-D\t\tList changes, don't commit them\n-r\t\tUse raw access without bus scan if possible\n--dumpregs\tDump all known register names and exit\n\nPCI access options:\n-A <method>\tUse the specified PCI access method (see `-A help' for a list)\n-O <par>=<val>\tSet PCI access parameter (see `-O help' for a list)\n-G\t\tEnable PCI access debugging\n-H <mode>\tUse direct hardware access (<mode> = 1 or 2)\n\nSetting commands:\n<device>:\t-s [[[<domain>]:][<bus>]:][<slot>][.[<func>]]\n\t\t-d [<vendor>]:[<device>]\n<reg>:\t\t<base>[+<offset>][.(B|W|L)][@<number>]\n<base>:\t\t<address>\n\t\t<named-register>\n\t\t[E]CAP_<capability-name>\n\t\t[E]CAP<capability-number>\n<values>:\t<value>[,<value>...]\n<value>:\t<hex>\n\t\t<hex>:<mask>\n"],[0,"setpci version 3.13.0\n"],{"-h":[1,"setpci: Invalid option -h.\nTry `setpci --help' for more information.\n"],"-V":[1,"setpci: Invalid option -V.\nTry `setpci --help' for more information.\n"],"-Z":[1,"setpci: Invalid option -Z.\nTry `setpci --help' for more information.\n"],"--bogus":[1,"setpci: Invalid option --.\nTry `setpci --help' for more information.\n"],"nosuchfile":[1,"setpci: Filter specification expected.\nTry `setpci --help' for more information.\n"]}],"setpriv":[[1,"setpriv: No program specified\n"],[0,"\nUsage:\n setpriv [options] <program> [<argument>...]\n\nRun a program with different privilege settings.\n\nOptions:\n -d, --dump                  show current state (and do not exec)\n --nnp, --no-new-privs       disallow granting new privileges\n --ambient-caps <caps>       set ambient capabilities\n --inh-caps <caps>           set inheritable capabilities\n --bounding-set <caps>       set capability bounding set\n --ruid <uid|user>           set real uid\n --euid <uid|user>           set effective uid\n --rgid <gid|group>          set real gid\n --egid <gid|group>          set effective gid\n --reuid <uid|user>          set real and effective uid\n --regid <gid|group>         set real and effective gid\n --clear-groups              clear supplementary groups\n --keep-groups               keep supplementary groups\n --init-groups               initialize supplementary groups\n --groups <group>[,...]      set supplementary group(s) by GID or name\n --securebits <bits>         set securebits\n --pdeathsig keep|clear|<signame>\n                             set or clear parent death signal\n --ptracer <pid>|any|none    allow ptracing from the given process\n --selinux-label <label>     set SELinux label\n --apparmor-profile <pr>     set AppArmor profile\n --landlock-access <access>  add Landlock access\n --landlock-rule <rule>      add Landlock rule\n --seccomp-filter <file>     load seccomp filter from file\n --reset-env                 clear all environment and initialize\n                               HOME, SHELL, USER, LOGNAME and PATH\n\n -h, --help                  display this help\n -V, --version               display version\n\n This tool can be dangerous.  Read the manpage, and be careful.\n\nFor more details see setpriv(1).\n\nLandlock accesses:\n Access: fs\n Rule types: path-beneath\n Rules: execute,write-file,read-file,read-dir,remove-dir,remove-file,make-char,make-dir,make-reg,make-sock,make-fifo,make-block,make-sym,refer,truncate\n"],[0,"setpriv from util-linux 2.41.5\n"],{"-h":1,"-V":2,"-v":[1,"setpriv: invalid option -- 'v'\nTry 'setpriv --help' for more information.\n"],"-Z":[1,"setpriv: invalid option -- 'Z'\nTry 'setpriv --help' for more information.\n"],"--bogus":[1,"setpriv: unrecognized option '--bogus'\nTry 'setpriv --help' for more information.\n"],"nosuchfile":[127,"setpriv: failed to execute nosuchfile: No such file or directory\n"]}],"slabtop":[[1,"slabtop: Unable to create slabinfo structure: Permission denied\n"],[0,"\nUsage:\n slabtop [options]\n\nOptions:\n -d, --delay <secs>  delay updates\n -o, --once          only display once, then exit\n -s, --sort <char>   specify sort criteria by character (see below)\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nThe following are valid sort criteria:\n a: sort by number of active objects\n b: sort by objects per slab\n c: sort by cache size\n l: sort by number of slabs\n v: sort by (non display) number of active slabs\n n: sort by name\n o: sort by number of objects (the default)\n p: sort by (non display) pages per slab\n s: sort by object size\n u: sort by cache utilization\n\nFor more details see slabtop(1).\n"],[0,"slabtop from procps-ng 4.0.4\n"],{"-h":1,"-V":2,"-v":[1,"slabtop: invalid option -- 'v'\n\nUsage:\n slabtop [options]\n\nOptions:\n -d, --delay <secs>  delay updates\n -o, --once          only display once, then exit\n -s, --sort <char>   specify sort criteria by character (see below)\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nThe following are valid sort criteria:\n a: sort by number of active objects\n b: sort by objects per slab\n c: sort by cache size\n l: sort by number of slabs\n v: sort by (non display) number of active slabs\n n: sort by name\n o: sort by number of objects (the default)\n p: sort by (non display) pages per slab\n s: sort by object size\n u: sort by cache utilization\n\nFor more details see slabtop(1).\n"],"-Z":[1,"slabtop: invalid option -- 'Z'\n\nUsage:\n slabtop [options]\n\nOptions:\n -d, --delay <secs>  delay updates\n -o, --once          only display once, then exit\n -s, --sort <char>   specify sort criteria by character (see below)\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nThe following are valid sort criteria:\n a: sort by number of active objects\n b: sort by objects per slab\n c: sort by cache size\n l: sort by number of slabs\n v: sort by (non display) number of active slabs\n n: sort by name\n o: sort by number of objects (the default)\n p: sort by (non display) pages per slab\n s: sort by object size\n u: sort by cache utilization\n\nFor more details see slabtop(1).\n"],"--bogus":[1,"slabtop: unrecognized option '--bogus'\n\nUsage:\n slabtop [options]\n\nOptions:\n -d, --delay <secs>  delay updates\n -o, --once          only display once, then exit\n -s, --sort <char>   specify sort criteria by character (see below)\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nThe following are valid sort criteria:\n a: sort by number of active objects\n b: sort by objects per slab\n c: sort by cache size\n l: sort by number of slabs\n v: sort by (non display) number of active slabs\n n: sort by name\n o: sort by number of objects (the default)\n p: sort by (non display) pages per slab\n s: sort by object size\n u: sort by cache utilization\n\nFor more details see slabtop(1).\n"],"nosuchfile":[1,"\nUsage:\n slabtop [options]\n\nOptions:\n -d, --delay <secs>  delay updates\n -o, --once          only display once, then exit\n -s, --sort <char>   specify sort criteria by character (see below)\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nThe following are valid sort criteria:\n a: sort by number of active objects\n b: sort by objects per slab\n c: sort by cache size\n l: sort by number of slabs\n v: sort by (non display) number of active slabs\n n: sort by name\n o: sort by number of objects (the default)\n p: sort by (non display) pages per slab\n s: sort by object size\n u: sort by cache utilization\n\nFor more details see slabtop(1).\n"]}],"strfile":[[1,"No input file name\nstrfile [-iorsx] [-c char] sourcefile [datafile]\n"],[1,"strfile: invalid option -- '-'\nstrfile [-iorsx] [-c char] sourcefile [datafile]\n"],[1,"strfile: invalid option -- '-'\nstrfile [-iorsx] [-c char] sourcefile [datafile]\n"],{"-h":[1,"strfile: invalid option -- 'h'\nstrfile [-iorsx] [-c char] sourcefile [datafile]\n"],"-V":[1,"strfile: invalid option -- 'V'\nstrfile [-iorsx] [-c char] sourcefile [datafile]\n"],"-v":[1,"strfile: invalid option -- 'v'\nstrfile [-iorsx] [-c char] sourcefile [datafile]\n"],"-Z":[1,"strfile: invalid option -- 'Z'\nstrfile [-iorsx] [-c char] sourcefile [datafile]\n"],"--bogus":1,"nosuchfile":[1,"nosuchfile: No such file or directory\n"]}],"swapon":[[2,""],[0,"\nUsage:\n swapon [options] [<spec>]\n\nEnable devices and files for paging and swapping.\n\nOptions:\n -a, --all                enable all swaps from /etc/fstab\n -d, --discard[=<policy>] enable swap discards, if supported by device\n -e, --ifexists           silently skip devices that do not exist\n -f, --fixpgsz            reinitialize the swap space if necessary\n -o, --options <list>     comma-separated list of swap options\n -p, --priority <prio>    specify the priority of the swap device\n -s, --summary            display summary about used swap devices (DEPRECATED)\n -T, --fstab <path>       alternative file to /etc/fstab\n     --show[=<columns>]   display summary in definable table\n     --noheadings         don't print table heading (with --show)\n     --raw                use the raw output format (with --show)\n     --bytes              display swap size in bytes in --show output\n -v, --verbose            verbose mode\n\n -h, --help               display this help\n -V, --version            display version\n\nThe <spec> parameter:\n -L <label>             synonym for LABEL=<label>\n -U <uuid>              synonym for UUID=<uuid>\n LABEL=<label>          specifies device by swap area label\n UUID=<uuid>            specifies device by swap area UUID\n PARTLABEL=<label>      specifies device by partition label\n PARTUUID=<uuid>        specifies device by partition UUID\n <device>               name of device to be used\n <file>                 name of file to be used\n\nAvailable discard policy types (for --discard):\n once    : only single-time area discards are issued\n pages   : freed pages are discarded before they are reused\nIf no policy is selected, both discard types are enabled (default).\n\nAvailable output columns:\n NAME   device file or partition path\n TYPE   type of the device\n SIZE   size of the swap area\n USED   bytes in use\n PRIO   swap priority\n UUID   swap uuid\n LABEL  swap label\n\nFor more details see swapon(8).\n"],[0,"swapon from util-linux 2.41.5\n"]],"systemd-ask-password":[[-1,"🔐 Password: \u001b[0;38:5:245m(press TAB for no echo) "],[0,"systemd-ask-password [OPTIONS...] MESSAGE\n\nQuery the user for a passphrase, via the TTY or a UI agent.\n\n  -h --help           Show this help\n     --icon=NAME      Icon name\n     --id=ID          Query identifier (e.g. \"cryptsetup:/dev/sda5\")\n     --keyname=NAME   Kernel key name for caching passwords (e.g. \"cryptsetup\")\n     --credential=NAME\n                      Credential name for ImportCredential=, LoadCredential= or\n                      SetCredential= credentials\n     --timeout=SEC    Timeout in seconds\n     --echo=yes|no|masked\n                      Control whether to show password while typing (echo)\n  -e --echo           Equivalent to --echo=yes\n     --emoji=yes|no|auto\n                      Show a lock and key emoji\n     --no-tty         Ask question via agent even on TTY\n     --accept-cached  Accept cached passwords\n     --multiple       List multiple passwords if available\n     --no-output      Do not print password to standard output\n  -n                  Do not suffix password written to standard output with\n                      newline\n     --user           Ask only our own user's agents\n     --system         Ask agents of the system and of all users\n\nSee the \u001b]8;;man:systemd-ask-password(1)\u001b\\systemd-ask-password(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-ask-password [OPTIONS...] MESSAGE\n\nQuery the user for a passphrase, via the TTY or a UI agent.\n\n  -h --help           Show this help\n     --icon=NAME      Icon name\n     --id=ID          Query identifier (e.g. \"cryptsetup:/dev/sda5\")\n     --keyname=NAME   Kernel key name for caching passwords (e.g. \"cryptsetup\")\n     --credential=NAME\n                      Credential name for ImportCredential=, LoadCredential= or\n                      SetCredential= credentials\n     --timeout=SEC    Timeout in seconds\n     --echo=yes|no|masked\n                      Control whether to show password while typing (echo)\n  -e --echo           Equivalent to --echo=yes\n     --emoji=yes|no|auto\n                      Show a lock and key emoji\n     --no-tty         Ask question via agent even on TTY\n     --accept-cached  Accept cached passwords\n     --multiple       List multiple passwords if available\n     --no-output      Do not print password to standard output\n  -n                  Do not suffix password written to standard output with\n                      newline\n     --user           Ask only our own user's agents\n     --system         Ask agents of the system and of all users\n\nSee the systemd-ask-password(1) man page for details.\n"],"-V":[1,"systemd-ask-password: invalid option -- 'V'\n"],"-v":[1,"systemd-ask-password: invalid option -- 'v'\n"],"-Z":[1,"systemd-ask-password: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-ask-password: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Failed to query password: No such device or address\n"]}],"systemd-cat":[[-1,""],[0,"systemd-cat [OPTIONS...] COMMAND ...\n\nExecute process with stdout/stderr connected to the journal.\n\n  -h --help                      Show this help\n     --version                   Show package version\n  -t --identifier=STRING         Set syslog identifier\n  -p --priority=PRIORITY         Set priority value (0..7)\n     --stderr-priority=PRIORITY  Set priority value (0..7) used for stderr\n     --level-prefix=BOOL         Control whether level prefix shall be parsed\n     --namespace=NAMESPACE       Connect to specified journal namespace\n\nSee the \u001b]8;;man:systemd-cat(1)\u001b\\systemd-cat(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-cat [OPTIONS...] COMMAND ...\n\nExecute process with stdout/stderr connected to the journal.\n\n  -h --help                      Show this help\n     --version                   Show package version\n  -t --identifier=STRING         Set syslog identifier\n  -p --priority=PRIORITY         Set priority value (0..7)\n     --stderr-priority=PRIORITY  Set priority value (0..7) used for stderr\n     --level-prefix=BOOL         Control whether level prefix shall be parsed\n     --namespace=NAMESPACE       Connect to specified journal namespace\n\nSee the systemd-cat(1) man page for details.\n"],"-V":[1,"systemd-cat: invalid option -- 'V'\n"],"-v":[1,"systemd-cat: invalid option -- 'v'\n"],"-Z":[1,"systemd-cat: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-cat: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Failed to create stream fd: No such file or directory\n"]}],"systemd-cgls":[[-1,"CGroup /:\n-.slice\n├─user.slice\n│ └─user-1001.slice\n│   ├─user@1001.service …\n│   │ └─init.scope\n│   │   ├─968 /usr/lib/systemd/systemd --user\n│   │   └─970 (sd-pam)\n│   └─session-1.scope\n│     ├─ 664 login -- guest\n│     ├─ 983 -bash\n│     ├─1569 systemd-cgls\n│     └─1570 pager\n├─init.scope\n│ └─1 /sbin/init\n└─system.slice\n  ├─systemd-udevd.service …\nlines 1-23"],[0,"systemd-cgls [OPTIONS...] [CGROUP...]\n\nRecursively show control group contents.\n\n  -h --help           Show this help\n     --version        Show package version\n     --no-pager       Do not pipe output into a pager\n  -a --all            Show all groups, including empty\n  -u --unit           Show the subtrees of specified system units\n     --user-unit      Show the subtrees of specified user units\n  -x --xattr=BOOL     Show cgroup extended attributes\n  -c --cgroup-id=BOOL Show cgroup ID\n  -l --full           Do not ellipsize output\n  -k                  Include kernel threads in output\n  -M --machine=NAME   Show container NAME\n\nSee the \u001b]8;;man:systemd-cgls(1)\u001b\\systemd-cgls(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-cgls [OPTIONS...] [CGROUP...]\n\nRecursively show control group contents.\n\n  -h --help           Show this help\n     --version        Show package version\n     --no-pager       Do not pipe output into a pager\n  -a --all            Show all groups, including empty\n  -u --unit           Show the subtrees of specified system units\n     --user-unit      Show the subtrees of specified user units\n  -x --xattr=BOOL     Show cgroup extended attributes\n  -c --cgroup-id=BOOL Show cgroup ID\n  -l --full           Do not ellipsize output\n  -k                  Include kernel threads in output\n  -M --machine=NAME   Show container NAME\n\nSee the systemd-cgls(1) man page for details.\n"],"-V":[1,"systemd-cgls: invalid option -- 'V'\n"],"-v":[1,"systemd-cgls: invalid option -- 'v'\n"],"-Z":[1,"systemd-cgls: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-cgls: unrecognized option '--bogus'\n"],"nosuchfile":[-1,"CGroup /:\n├─user.slice\n│ └─user-1001.slice\n│   ├─user@1001.service …\n│   │ └─init.scope\n│   │   ├─968 /usr/lib/systemd/systemd --user\n│   │   └─970 (sd-pam)\n│   └─session-1.scope\n│     ├─ 664 login -- guest\n│     ├─ 983 -bash\n│     ├─1771 systemd-cgls nosuchfile\n│     └─1772 pager\n├─init.scope\n│ └─1 /sbin/init\n└─system.slice\n  ├─systemd-udevd.service …\n  │ └─udev\nlines 1-23"]}],"systemd-confext":[[0,"HIERARCHY EXTENSIONS SINCE\n/etc      \u001b[0;38:5:245mnone       \u001b[0;38:5:245m-    \n"],[0,"systemd-confext [OPTIONS...] COMMAND\n\nMerge configuration extension images into /etc/.\n\nCommands:\n  status                  Show current merge status (default)\n  merge                   Merge extensions into relevant hierarchies\n  unmerge                 Unmerge extensions from relevant hierarchies\n  refresh                 Unmerge/merge extensions again\n  list                    List installed extensions\n  -h --help               Show this help\n     --version            Show package version\n\nOptions:\n     --mutable=yes|no|auto|import|ephemeral|ephemeral-import\n                          Specify a mutability mode of the merged hierarchy\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --root=PATH          Operate relative to root path\n     --json=pretty|short|off\n                          Generate JSON output\n     --force              Ignore version incompatibilities\n     --no-reload          Do not reload the service manager\n     --image-policy=POLICY\n                          Specify disk image dissection policy\n     --noexec=BOOL        Whether to mount extension overlay with noexec\n\nSee the \u001b]8;;man:systemd-confext(8)\u001b\\systemd-confext(8) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-confext [OPTIONS...] COMMAND\n\nMerge configuration extension images into /etc/.\n\nCommands:\n  status                  Show current merge status (default)\n  merge                   Merge extensions into relevant hierarchies\n  unmerge                 Unmerge extensions from relevant hierarchies\n  refresh                 Unmerge/merge extensions again\n  list                    List installed extensions\n  -h --help               Show this help\n     --version            Show package version\n\nOptions:\n     --mutable=yes|no|auto|import|ephemeral|ephemeral-import\n                          Specify a mutability mode of the merged hierarchy\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --root=PATH          Operate relative to root path\n     --json=pretty|short|off\n                          Generate JSON output\n     --force              Ignore version incompatibilities\n     --no-reload          Do not reload the service manager\n     --image-policy=POLICY\n                          Specify disk image dissection policy\n     --noexec=BOOL        Whether to mount extension overlay with noexec\n\nSee the systemd-confext(8) man page for details.\n"],"-V":[1,"systemd-confext: invalid option -- 'V'\n"],"-v":[1,"systemd-confext: invalid option -- 'v'\n"],"-Z":[1,"systemd-confext: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-confext: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Unknown command verb 'nosuchfile'.\n"]}],"systemd-creds":[[1,"No credentials passed. (i.e. $CREDENTIALS_DIRECTORY not set.)\n"],[0,"systemd-creds [OPTIONS...] COMMAND ...\n\nDisplay and Process Credentials.\n\nCommands:\n  list                    Show list of passed credentials\n  cat CREDENTIAL...       Show contents of specified credentials\n  setup                   Generate credentials host key, if not existing yet\n  encrypt INPUT OUTPUT    Encrypt plaintext credential file and write to\n                          ciphertext credential file\n  decrypt INPUT [OUTPUT]  Decrypt ciphertext credential file and write to\n                          plaintext credential file\n\nOptions:\n  -h --help               Show this help\n     --version            Show package version\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --json=pretty|short|off\n                          Generate JSON output\n     --system             Show credentials passed to system\n     --transcode=base64|unbase64|hex|unhex\n                          Transcode credential data\n     --newline=auto|yes|no\n                          Suffix output with newline\n  -p --pretty             Output as SetCredentialEncrypted= line\n     --name=NAME          Override filename included in encrypted credential\n     --timestamp=TIME     Include specified timestamp in encrypted credential\n     --not-after=TIME     Include specified invalidation time in encrypted\n                          credential\n     --with-key=host|tpm2|host+tpm2|null|auto|auto-initrd\n                          Which keys to encrypt with\n  -H                      Shortcut for --with-key=host\n  -T                      Shortcut for --with-key=tpm2\n     --tpm2-device=PATH\n                          Pick TPM2 device\n     --tpm2-pcrs=PCR1+PCR2+PCR3+…\n                          Specify TPM2 PCRs to seal against (fixed hash)\n     --tpm2-public-key=PATH\n                          Specify PEM certificate to seal against\n     --tpm2-public-key-pcrs=PCR1+PCR2+PCR3+…\n                          Specify TPM2 PCRs to seal against (public key)\n     --tpm2-signature=PATH\n                          Specify signature for public key PCR policy\n     --user               Select user-scoped credential encryption\n     --uid=UID            Select user for scoped credentials\n     --allow-null         Allow decrypting credentials with empty key\n\nSee the \u001b]8;;man:systemd-creds(1)\u001b\\systemd-creds(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-creds [OPTIONS...] COMMAND ...\n\nDisplay and Process Credentials.\n\nCommands:\n  list                    Show list of passed credentials\n  cat CREDENTIAL...       Show contents of specified credentials\n  setup                   Generate credentials host key, if not existing yet\n  encrypt INPUT OUTPUT    Encrypt plaintext credential file and write to\n                          ciphertext credential file\n  decrypt INPUT [OUTPUT]  Decrypt ciphertext credential file and write to\n                          plaintext credential file\n\nOptions:\n  -h --help               Show this help\n     --version            Show package version\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --json=pretty|short|off\n                          Generate JSON output\n     --system             Show credentials passed to system\n     --transcode=base64|unbase64|hex|unhex\n                          Transcode credential data\n     --newline=auto|yes|no\n                          Suffix output with newline\n  -p --pretty             Output as SetCredentialEncrypted= line\n     --name=NAME          Override filename included in encrypted credential\n     --timestamp=TIME     Include specified timestamp in encrypted credential\n     --not-after=TIME     Include specified invalidation time in encrypted\n                          credential\n     --with-key=host|tpm2|host+tpm2|null|auto|auto-initrd\n                          Which keys to encrypt with\n  -H                      Shortcut for --with-key=host\n  -T                      Shortcut for --with-key=tpm2\n     --tpm2-device=PATH\n                          Pick TPM2 device\n     --tpm2-pcrs=PCR1+PCR2+PCR3+…\n                          Specify TPM2 PCRs to seal against (fixed hash)\n     --tpm2-public-key=PATH\n                          Specify PEM certificate to seal against\n     --tpm2-public-key-pcrs=PCR1+PCR2+PCR3+…\n                          Specify TPM2 PCRs to seal against (public key)\n     --tpm2-signature=PATH\n                          Specify signature for public key PCR policy\n     --user               Select user-scoped credential encryption\n     --uid=UID            Select user for scoped credentials\n     --allow-null         Allow decrypting credentials with empty key\n\nSee the systemd-creds(1) man page for details.\n"],"-V":[1,"systemd-creds: invalid option -- 'V'\n"],"-v":[1,"systemd-creds: invalid option -- 'v'\n"],"-Z":[1,"systemd-creds: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-creds: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Unknown command verb 'nosuchfile'.\n"]}],"systemd-delta":[[-1,"[EXTENDED]   /usr/lib/systemd/system/rc-local.service → /usr/lib/systemd/system>\n[EXTENDED]   /usr/lib/systemd/system/systemd-fsck-root.service → /usr/lib/syste>\n[EXTENDED]   /usr/lib/systemd/system/systemd-localed.service → /usr/lib/systemd>\n[EXTENDED]   /usr/lib/systemd/system/systemd-logind.service → /usr/lib/systemd/>\n[EXTENDED]   /usr/lib/systemd/system/systemd-udevd.service → /usr/lib/systemd/s>\n[EXTENDED]   /usr/lib/systemd/system/user@.service → /usr/lib/systemd/system/us>\n\n6 overridden configuration files found.\nlines 1-8/8 (END)"],[0,"systemd-delta [OPTIONS...] [SUFFIX...]\n\nFind overridden configuration files.\n\n  -h --help           Show this help\n     --version        Show package version\n     --no-pager       Do not pipe output into a pager\n     --diff[=1|0]     Show a diff when overridden files differ\n  -t --type=LIST...   Only display a selected set of override types\n\nSee the \u001b]8;;man:systemd-delta(1)\u001b\\systemd-delta(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-delta [OPTIONS...] [SUFFIX...]\n\nFind overridden configuration files.\n\n  -h --help           Show this help\n     --version        Show package version\n     --no-pager       Do not pipe output into a pager\n     --diff[=1|0]     Show a diff when overridden files differ\n  -t --type=LIST...   Only display a selected set of override types\n\nSee the systemd-delta(1) man page for details.\n"],"-V":[1,"systemd-delta: invalid option -- 'V'\n"],"-v":[1,"systemd-delta: invalid option -- 'v'\n"],"-Z":[1,"systemd-delta: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-delta: unrecognized option '--bogus'\n"],"nosuchfile":[0,"0 overridden configuration files found.\n"]}],"systemd-firstboot":[[1,"Failed to access shadow: Permission denied\n"],[0,"systemd-firstboot [OPTIONS...]\n\nConfigures basic settings of the system.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --root=PATH                  Operate on an alternate filesystem root\n     --image=PATH                 Operate on disk image as filesystem root\n     --image-policy=POLICY        Specify disk image dissection policy\n     --locale=LOCALE              Set primary locale (LANG=)\n     --locale-messages=LOCALE     Set message locale (LC_MESSAGES=)\n     --keymap=KEYMAP              Set keymap\n     --timezone=TIMEZONE          Set timezone\n     --hostname=NAME              Set hostname\n     --setup-machine-id           Set a random machine ID\n     --machine-id=ID              Set specified machine ID\n     --root-password=PASSWORD     Set root password from plaintext password\n     --root-password-file=FILE    Set root password from file\n     --root-password-hashed=HASH  Set root password from hashed password\n     --root-shell=SHELL           Set root shell\n     --kernel-command-line=CMDLINE\n                                  Set kernel command line\n     --prompt-locale              Prompt the user for locale settings\n     --prompt-keymap              Prompt the user for keymap settings\n     --prompt-timezone            Prompt the user for timezone\n     --prompt-hostname            Prompt the user for hostname\n     --prompt-root-password       Prompt the user for root password\n     --prompt-root-shell          Prompt the user for root shell\n     --prompt                     Prompt for all of the above\n     --copy-locale                Copy locale from host\n     --copy-keymap                Copy keymap from host\n     --copy-timezone              Copy timezone from host\n     --copy-root-password         Copy root password from host\n     --copy-root-shell            Copy root shell from host\n     --copy                       Copy locale, keymap, timezone, root password\n     --force                      Overwrite existing files\n     --delete-root-password       Delete root password\n     --welcome=no                 Disable the welcome text\n     --reset                      Remove existing files\n\nSee the \u001b]8;;man:systemd-firstboot(1)\u001b\\systemd-firstboot(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-firstboot [OPTIONS...]\n\nConfigures basic settings of the system.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --root=PATH                  Operate on an alternate filesystem root\n     --image=PATH                 Operate on disk image as filesystem root\n     --image-policy=POLICY        Specify disk image dissection policy\n     --locale=LOCALE              Set primary locale (LANG=)\n     --locale-messages=LOCALE     Set message locale (LC_MESSAGES=)\n     --keymap=KEYMAP              Set keymap\n     --timezone=TIMEZONE          Set timezone\n     --hostname=NAME              Set hostname\n     --setup-machine-id           Set a random machine ID\n     --machine-id=ID              Set specified machine ID\n     --root-password=PASSWORD     Set root password from plaintext password\n     --root-password-file=FILE    Set root password from file\n     --root-password-hashed=HASH  Set root password from hashed password\n     --root-shell=SHELL           Set root shell\n     --kernel-command-line=CMDLINE\n                                  Set kernel command line\n     --prompt-locale              Prompt the user for locale settings\n     --prompt-keymap              Prompt the user for keymap settings\n     --prompt-timezone            Prompt the user for timezone\n     --prompt-hostname            Prompt the user for hostname\n     --prompt-root-password       Prompt the user for root password\n     --prompt-root-shell          Prompt the user for root shell\n     --prompt                     Prompt for all of the above\n     --copy-locale                Copy locale from host\n     --copy-keymap                Copy keymap from host\n     --copy-timezone              Copy timezone from host\n     --copy-root-password         Copy root password from host\n     --copy-root-shell            Copy root shell from host\n     --copy                       Copy locale, keymap, timezone, root password\n     --force                      Overwrite existing files\n     --delete-root-password       Delete root password\n     --welcome=no                 Disable the welcome text\n     --reset                      Remove existing files\n\nSee the systemd-firstboot(1) man page for details.\n"],"-V":[1,"systemd-firstboot: invalid option -- 'V'\n"],"-v":[1,"systemd-firstboot: invalid option -- 'v'\n"],"-Z":[1,"systemd-firstboot: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-firstboot: unrecognized option '--bogus'\n"]}],"systemd-inhibit":[[-1,"WHO                          UID USER PID COMM            WHAT     WHY         >\nUnattended Upgrades Shutdown 0   root 132 unattended-upgr shutdown Stop ongoing>\n\n1 inhibitors listed.\nlines 1-4/4 (END)"],[0,"systemd-inhibit [OPTIONS...] COMMAND ...\n\nExecute a process while inhibiting shutdown/sleep/idle.\n\n  -h --help               Show this help\n     --version            Show package version\n     --no-ask-password    Do not attempt interactive authorization\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --what=WHAT          Operations to inhibit, colon separated list of:\n                          shutdown, sleep, idle, handle-power-key,\n                          handle-suspend-key, handle-hibernate-key,\n                          handle-lid-switch\n     --who=STRING         A descriptive string who is inhibiting\n     --why=STRING         A descriptive string why is being inhibited\n     --mode=MODE          One of block, block-weak, or delay\n     --list               List active inhibitors\n\nSee the \u001b]8;;man:systemd-inhibit(1)\u001b\\systemd-inhibit(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-inhibit [OPTIONS...] COMMAND ...\n\nExecute a process while inhibiting shutdown/sleep/idle.\n\n  -h --help               Show this help\n     --version            Show package version\n     --no-ask-password    Do not attempt interactive authorization\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --what=WHAT          Operations to inhibit, colon separated list of:\n                          shutdown, sleep, idle, handle-power-key,\n                          handle-suspend-key, handle-hibernate-key,\n                          handle-lid-switch\n     --who=STRING         A descriptive string who is inhibiting\n     --why=STRING         A descriptive string why is being inhibited\n     --mode=MODE          One of block, block-weak, or delay\n     --list               List active inhibitors\n\nSee the systemd-inhibit(1) man page for details.\n"],"-V":[1,"systemd-inhibit: invalid option -- 'V'\n"],"-v":[1,"systemd-inhibit: invalid option -- 'v'\n"],"-Z":[1,"systemd-inhibit: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-inhibit: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Failed to connect to system scope bus via local transport: No such file or directory\n"]}],"systemd-machine-id-setup":[[0,""],[0,"systemd-machine-id-setup [OPTIONS...]\n\nInitialize /etc/machine-id from a random source.\n\n  -h --help                 Show this help\n     --version              Show package version\n     --root=PATH            Operate on an alternate filesystem root\n     --image=PATH           Operate on disk image as filesystem root\n     --image-policy=POLICY  Specify disk image dissection policy\n     --commit               Commit transient ID\n     --print                Print used machine ID\n\nSee the \u001b]8;;man:systemd-machine-id-setup(1)\u001b\\systemd-machine-id-setup(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-machine-id-setup [OPTIONS...]\n\nInitialize /etc/machine-id from a random source.\n\n  -h --help                 Show this help\n     --version              Show package version\n     --root=PATH            Operate on an alternate filesystem root\n     --image=PATH           Operate on disk image as filesystem root\n     --image-policy=POLICY  Specify disk image dissection policy\n     --commit               Commit transient ID\n     --print                Print used machine ID\n\nSee the systemd-machine-id-setup(1) man page for details.\n"],"-V":[1,"systemd-machine-id-setup: invalid option -- 'V'\n"],"-v":[1,"systemd-machine-id-setup: invalid option -- 'v'\n"],"-Z":[1,"systemd-machine-id-setup: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-machine-id-setup: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Extraneous arguments\n"]}],"systemd-mount":[[1,"At least one argument required.\n"],[0,"systemd-mount [OPTIONS...] WHAT [WHERE]\nsystemd-mount [OPTIONS...] --tmpfs [NAME] WHERE\nsystemd-mount [OPTIONS...] --list\nsystemd-mount [OPTIONS...] --umount WHAT|WHERE...\n\nEstablish a mount or auto-mount point transiently.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --no-block                   Do not wait until operation finished\n     --no-pager                   Do not pipe output into a pager\n     --no-legend                  Do not show the headers\n  -l --full                       Do not ellipsize output\n     --no-ask-password            Do not prompt for password\n  -q --quiet                      Suppress information messages during runtime\n     --json=pretty|short|off      Generate JSON output\n     --user                       Run as user unit\n  -H --host=[USER@]HOST           Operate on remote host\n  -M --machine=CONTAINER          Operate on local container\n     --discover                   Discover mount device metadata\n  -t --type=TYPE                  File system type\n  -o --options=OPTIONS            Mount options\n     --owner=USER                 Add uid= and gid= options for USER\n     --fsck=no                    Don't run file system check before mount\n     --description=TEXT           Description for unit\n  -p --property=NAME=VALUE        Set mount unit property\n     --automount=BOOL             Create an automount point\n  -A                              Same as --automount=yes\n     --timeout-idle-sec=SEC       Specify automount idle timeout\n     --automount-property=NAME=VALUE\n                                  Set automount unit property\n     --bind-device                Bind automount unit to device\n     --list                       List mountable block devices\n  -u --umount                     Unmount mount points\n  -G --collect                    Unload unit after it stopped, even when failed\n  -T --tmpfs                      Create a new tmpfs on the mount point\n\nSee the \u001b]8;;man:systemd-mount(1)\u001b\\systemd-mount(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-mount [OPTIONS...] WHAT [WHERE]\nsystemd-mount [OPTIONS...] --tmpfs [NAME] WHERE\nsystemd-mount [OPTIONS...] --list\nsystemd-mount [OPTIONS...] --umount WHAT|WHERE...\n\nEstablish a mount or auto-mount point transiently.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --no-block                   Do not wait until operation finished\n     --no-pager                   Do not pipe output into a pager\n     --no-legend                  Do not show the headers\n  -l --full                       Do not ellipsize output\n     --no-ask-password            Do not prompt for password\n  -q --quiet                      Suppress information messages during runtime\n     --json=pretty|short|off      Generate JSON output\n     --user                       Run as user unit\n  -H --host=[USER@]HOST           Operate on remote host\n  -M --machine=CONTAINER          Operate on local container\n     --discover                   Discover mount device metadata\n  -t --type=TYPE                  File system type\n  -o --options=OPTIONS            Mount options\n     --owner=USER                 Add uid= and gid= options for USER\n     --fsck=no                    Don't run file system check before mount\n     --description=TEXT           Description for unit\n  -p --property=NAME=VALUE        Set mount unit property\n     --automount=BOOL             Create an automount point\n  -A                              Same as --automount=yes\n     --timeout-idle-sec=SEC       Specify automount idle timeout\n     --automount-property=NAME=VALUE\n                                  Set automount unit property\n     --bind-device                Bind automount unit to device\n     --list                       List mountable block devices\n  -u --umount                     Unmount mount points\n  -G --collect                    Unload unit after it stopped, even when failed\n  -T --tmpfs                      Create a new tmpfs on the mount point\n\nSee the systemd-mount(1) man page for details.\n"],"-V":[1,"systemd-mount: invalid option -- 'V'\n"],"-v":[1,"systemd-mount: invalid option -- 'v'\n"],"-Z":[1,"systemd-mount: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-mount: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Failed to make path nosuchfile absolute: No such file or directory\n"]}],"systemd-notify":[[1,"systemd-notify [OPTIONS...] [VARIABLE=VALUE...]\nsystemd-notify [OPTIONS...] --exec [VARIABLE=VALUE...] ; CMDLINE...\n\nNotify the init system about service status updates.\n\n  -h --help            Show this help\n     --version         Show package version\n     --ready           Inform the service manager about service start-up/reload\n                       completion\n     --reloading       Inform the service manager about configuration reloading\n     --stopping        Inform the service manager about service shutdown\n     --pid[=PID]       Set main PID of daemon\n     --uid=USER        Set user to send from\n     --status=TEXT     Set status text\n     --booted          Check if the system was booted up with systemd\n     --no-block        Do not wait until operation finished\n     --exec            Execute command line separated by ';' once done\n     --fd=FD           Pass specified file descriptor with along with message\n     --fdname=NAME     Name to assign to passed file descriptor(s)\n\nSee the \u001b]8;;man:systemd-notify(1)\u001b\\systemd-notify(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd-notify [OPTIONS...] [VARIABLE=VALUE...]\nsystemd-notify [OPTIONS...] --exec [VARIABLE=VALUE...] ; CMDLINE...\n\nNotify the init system about service status updates.\n\n  -h --help            Show this help\n     --version         Show package version\n     --ready           Inform the service manager about service start-up/reload\n                       completion\n     --reloading       Inform the service manager about configuration reloading\n     --stopping        Inform the service manager about service shutdown\n     --pid[=PID]       Set main PID of daemon\n     --uid=USER        Set user to send from\n     --status=TEXT     Set status text\n     --booted          Check if the system was booted up with systemd\n     --no-block        Do not wait until operation finished\n     --exec            Execute command line separated by ';' once done\n     --fd=FD           Pass specified file descriptor with along with message\n     --fdname=NAME     Name to assign to passed file descriptor(s)\n\nSee the \u001b]8;;man:systemd-notify(1)\u001b\\systemd-notify(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-notify [OPTIONS...] [VARIABLE=VALUE...]\nsystemd-notify [OPTIONS...] --exec [VARIABLE=VALUE...] ; CMDLINE...\n\nNotify the init system about service status updates.\n\n  -h --help            Show this help\n     --version         Show package version\n     --ready           Inform the service manager about service start-up/reload\n                       completion\n     --reloading       Inform the service manager about configuration reloading\n     --stopping        Inform the service manager about service shutdown\n     --pid[=PID]       Set main PID of daemon\n     --uid=USER        Set user to send from\n     --status=TEXT     Set status text\n     --booted          Check if the system was booted up with systemd\n     --no-block        Do not wait until operation finished\n     --exec            Execute command line separated by ';' once done\n     --fd=FD           Pass specified file descriptor with along with message\n     --fdname=NAME     Name to assign to passed file descriptor(s)\n\nSee the systemd-notify(1) man page for details.\n"],"-V":[1,"systemd-notify: invalid option -- 'V'\n"],"-v":[1,"systemd-notify: invalid option -- 'v'\n"],"-Z":[1,"systemd-notify: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-notify: unrecognized option '--bogus'\n"],"nosuchfile":[1,"No status data could be sent: $NOTIFY_SOCKET was not set\n"]}],"systemd-run":[[1,"Command line to execute required.\n"],[0,"systemd-run [OPTIONS...] COMMAND [ARGUMENTS...]\n\nRun the specified command in a transient scope or service.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --no-ask-password            Do not prompt for password\n     --user                       Run as user unit\n  -H --host=[USER@]HOST           Operate on remote host\n  -M --machine=CONTAINER          Operate on local container\n     --scope                      Run this as scope rather than service\n  -u --unit=UNIT                  Run under the specified unit name\n  -p --property=NAME=VALUE        Set service or scope unit property\n     --description=TEXT           Description for unit\n     --slice=SLICE                Run in the specified slice\n     --slice-inherit              Inherit the slice from the caller\n     --expand-environment=BOOL    Control expansion of environment variables\n     --no-block                   Do not wait until operation finished\n  -r --remain-after-exit          Leave service around until explicitly stopped\n     --wait                       Wait until service stopped again\n     --send-sighup                Send SIGHUP when terminating\n     --service-type=TYPE          Service type\n     --uid=USER                   Run as system user\n     --gid=GROUP                  Run as system group\n     --nice=NICE                  Nice level\n     --working-directory=PATH     Set working directory\n  -d --same-dir                   Inherit working directory from caller\n  -E --setenv=NAME[=VALUE]        Set environment variable\n  -t --pty                        Run service on pseudo TTY as STDIN/STDOUT/\n                                  STDERR\n  -P --pipe                       Pass STDIN/STDOUT/STDERR directly to service\n  -q --quiet                      Suppress information messages during runtime\n     --json=pretty|short|off      Print unit name and invocation id as JSON\n  -G --collect                    Unload unit after it ran, even when failed\n  -S --shell                      Invoke a $SHELL interactively\n     --ignore-failure             Ignore the exit status of the invoked process\n     --background=COLOR           Set ANSI color for background\n\nPath options:\n     --path-property=NAME=VALUE   Set path unit property\n\nSocket options:\n     --socket-property=NAME=VALUE Set socket unit property\n\nTimer options:\n     --on-active=SECONDS          Run after SECONDS delay\n     --on-boot=SECONDS            Run SECONDS after machine was booted up\n     --on-startup=SECONDS         Run SECONDS after systemd activation\n     --on-unit-active=SECONDS     Run SECONDS after the last activation\n     --on-unit-inactive=SECONDS   Run SECONDS after the last deactivation\n     --on-calendar=SPEC           Realtime timer\n     --on-timezone-change         Run when the timezone changes\n     --on-clock-change            Run when the realtime clock jumps\n     --timer-property=NAME=VALUE  Set timer unit property\n\nSee the \u001b]8;;man:systemd-run(1)\u001b\\systemd-run(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-run [OPTIONS...] COMMAND [ARGUMENTS...]\n\nRun the specified command in a transient scope or service.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --no-ask-password            Do not prompt for password\n     --user                       Run as user unit\n  -H --host=[USER@]HOST           Operate on remote host\n  -M --machine=CONTAINER          Operate on local container\n     --scope                      Run this as scope rather than service\n  -u --unit=UNIT                  Run under the specified unit name\n  -p --property=NAME=VALUE        Set service or scope unit property\n     --description=TEXT           Description for unit\n     --slice=SLICE                Run in the specified slice\n     --slice-inherit              Inherit the slice from the caller\n     --expand-environment=BOOL    Control expansion of environment variables\n     --no-block                   Do not wait until operation finished\n  -r --remain-after-exit          Leave service around until explicitly stopped\n     --wait                       Wait until service stopped again\n     --send-sighup                Send SIGHUP when terminating\n     --service-type=TYPE          Service type\n     --uid=USER                   Run as system user\n     --gid=GROUP                  Run as system group\n     --nice=NICE                  Nice level\n     --working-directory=PATH     Set working directory\n  -d --same-dir                   Inherit working directory from caller\n  -E --setenv=NAME[=VALUE]        Set environment variable\n  -t --pty                        Run service on pseudo TTY as STDIN/STDOUT/\n                                  STDERR\n  -P --pipe                       Pass STDIN/STDOUT/STDERR directly to service\n  -q --quiet                      Suppress information messages during runtime\n     --json=pretty|short|off      Print unit name and invocation id as JSON\n  -G --collect                    Unload unit after it ran, even when failed\n  -S --shell                      Invoke a $SHELL interactively\n     --ignore-failure             Ignore the exit status of the invoked process\n     --background=COLOR           Set ANSI color for background\n\nPath options:\n     --path-property=NAME=VALUE   Set path unit property\n\nSocket options:\n     --socket-property=NAME=VALUE Set socket unit property\n\nTimer options:\n     --on-active=SECONDS          Run after SECONDS delay\n     --on-boot=SECONDS            Run SECONDS after machine was booted up\n     --on-startup=SECONDS         Run SECONDS after systemd activation\n     --on-unit-active=SECONDS     Run SECONDS after the last activation\n     --on-unit-inactive=SECONDS   Run SECONDS after the last deactivation\n     --on-calendar=SPEC           Realtime timer\n     --on-timezone-change         Run when the timezone changes\n     --on-clock-change            Run when the realtime clock jumps\n     --timer-property=NAME=VALUE  Set timer unit property\n\nSee the systemd-run(1) man page for details.\n"],"-V":[1,"systemd-run: invalid option -- 'V'\n"],"-v":[1,"systemd-run: invalid option -- 'v'\n"],"-Z":[1,"systemd-run: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-run: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Failed to find executable nosuchfile: No such file or directory\n"]}],"systemd-sysext":[[0,"HIERARCHY EXTENSIONS SINCE\n/opt      \u001b[0;38:5:245mnone       \u001b[0;38:5:245m-    \n/usr      \u001b[0;38:5:245mnone       \u001b[0;38:5:245m-    \n"],[0,"systemd-sysext [OPTIONS...] COMMAND\n\nMerge system extension images into /usr/ and /opt/.\n\nCommands:\n  status                  Show current merge status (default)\n  merge                   Merge extensions into relevant hierarchies\n  unmerge                 Unmerge extensions from relevant hierarchies\n  refresh                 Unmerge/merge extensions again\n  list                    List installed extensions\n  -h --help               Show this help\n     --version            Show package version\n\nOptions:\n     --mutable=yes|no|auto|import|ephemeral|ephemeral-import\n                          Specify a mutability mode of the merged hierarchy\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --root=PATH          Operate relative to root path\n     --json=pretty|short|off\n                          Generate JSON output\n     --force              Ignore version incompatibilities\n     --no-reload          Do not reload the service manager\n     --image-policy=POLICY\n                          Specify disk image dissection policy\n     --noexec=BOOL        Whether to mount extension overlay with noexec\n\nSee the \u001b]8;;man:systemd-sysext(8)\u001b\\systemd-sysext(8) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-sysext [OPTIONS...] COMMAND\n\nMerge system extension images into /usr/ and /opt/.\n\nCommands:\n  status                  Show current merge status (default)\n  merge                   Merge extensions into relevant hierarchies\n  unmerge                 Unmerge extensions from relevant hierarchies\n  refresh                 Unmerge/merge extensions again\n  list                    List installed extensions\n  -h --help               Show this help\n     --version            Show package version\n\nOptions:\n     --mutable=yes|no|auto|import|ephemeral|ephemeral-import\n                          Specify a mutability mode of the merged hierarchy\n     --no-pager           Do not pipe output into a pager\n     --no-legend          Do not show the headers and footers\n     --root=PATH          Operate relative to root path\n     --json=pretty|short|off\n                          Generate JSON output\n     --force              Ignore version incompatibilities\n     --no-reload          Do not reload the service manager\n     --image-policy=POLICY\n                          Specify disk image dissection policy\n     --noexec=BOOL        Whether to mount extension overlay with noexec\n\nSee the systemd-sysext(8) man page for details.\n"],"-V":[1,"systemd-sysext: invalid option -- 'V'\n"],"-v":[1,"systemd-sysext: invalid option -- 'v'\n"],"-Z":[1,"systemd-sysext: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-sysext: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Unknown command verb 'nosuchfile'.\n"]}],"systemd-sysusers":[[1,"Failed to take /etc/passwd lock: Permission denied\n"],[0,"systemd-sysusers [OPTIONS...] [CONFIGURATION FILE...]\n\nCreates system user accounts.\n\n  -h --help                 Show this help\n     --version              Show package version\n     --cat-config           Show configuration files\n     --tldr                 Show non-comment parts of configuration\n     --root=PATH            Operate on an alternate filesystem root\n     --image=PATH           Operate on disk image as filesystem root\n     --image-policy=POLICY  Specify disk image dissection policy\n     --replace=PATH         Treat arguments as replacement for PATH\n     --dry-run              Just print what would be done\n     --inline               Treat arguments as configuration lines\n     --no-pager             Do not pipe output into a pager\n\nSee the \u001b]8;;man:systemd-sysusers.service(8)\u001b\\systemd-sysusers.service(8) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-sysusers [OPTIONS...] [CONFIGURATION FILE...]\n\nCreates system user accounts.\n\n  -h --help                 Show this help\n     --version              Show package version\n     --cat-config           Show configuration files\n     --tldr                 Show non-comment parts of configuration\n     --root=PATH            Operate on an alternate filesystem root\n     --image=PATH           Operate on disk image as filesystem root\n     --image-policy=POLICY  Specify disk image dissection policy\n     --replace=PATH         Treat arguments as replacement for PATH\n     --dry-run              Just print what would be done\n     --inline               Treat arguments as configuration lines\n     --no-pager             Do not pipe output into a pager\n\nSee the systemd-sysusers.service(8) man page for details.\n"],"-V":[1,"systemd-sysusers: invalid option -- 'V'\n"],"-v":[1,"systemd-sysusers: invalid option -- 'v'\n"],"-Z":[1,"systemd-sysusers: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-sysusers: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Failed to read 'nosuchfile': No such file or directory\n"]}],"systemd-tmpfiles":[[1,"You need to specify at least one of --clean, --create, --remove, or --purge.\n"],[0,"systemd-tmpfiles COMMAND [OPTIONS...] [CONFIGURATION FILE...]\n\nCreate, delete, and clean up files and directories.\n\nCommands:\n     --create               Create and adjust files and directories\n     --clean                Clean up files and directories\n     --remove               Remove files and directories marked for removal\n     --purge                Delete files and directories marked for creation in\n                            specified configuration files (careful!)\n  -h --help                 Show this help\n     --version              Show package version\n\nOptions:\n     --user                 Execute user configuration\n     --cat-config           Show configuration files\n     --tldr                 Show non-comment parts of configuration files\n     --boot                 Execute actions only safe at boot\n     --graceful             Quietly ignore unknown users or groups\n     --prefix=PATH          Only apply rules with the specified prefix\n     --exclude-prefix=PATH  Ignore rules with the specified prefix\n  -E                        Ignore rules prefixed with /dev, /proc, /run, /sys\n     --root=PATH            Operate on an alternate filesystem root\n     --image=PATH           Operate on disk image as filesystem root\n     --image-policy=POLICY  Specify disk image dissection policy\n     --replace=PATH         Treat arguments as replacement for PATH\n     --dry-run              Just print what would be done\n     --no-pager             Do not pipe output into a pager\n\nSee the \u001b]8;;man:systemd-tmpfiles(8)\u001b\\systemd-tmpfiles(8) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-tmpfiles COMMAND [OPTIONS...] [CONFIGURATION FILE...]\n\nCreate, delete, and clean up files and directories.\n\nCommands:\n     --create               Create and adjust files and directories\n     --clean                Clean up files and directories\n     --remove               Remove files and directories marked for removal\n     --purge                Delete files and directories marked for creation in\n                            specified configuration files (careful!)\n  -h --help                 Show this help\n     --version              Show package version\n\nOptions:\n     --user                 Execute user configuration\n     --cat-config           Show configuration files\n     --tldr                 Show non-comment parts of configuration files\n     --boot                 Execute actions only safe at boot\n     --graceful             Quietly ignore unknown users or groups\n     --prefix=PATH          Only apply rules with the specified prefix\n     --exclude-prefix=PATH  Ignore rules with the specified prefix\n  -E                        Ignore rules prefixed with /dev, /proc, /run, /sys\n     --root=PATH            Operate on an alternate filesystem root\n     --image=PATH           Operate on disk image as filesystem root\n     --image-policy=POLICY  Specify disk image dissection policy\n     --replace=PATH         Treat arguments as replacement for PATH\n     --dry-run              Just print what would be done\n     --no-pager             Do not pipe output into a pager\n\nSee the systemd-tmpfiles(8) man page for details.\n"],"-V":[1,"systemd-tmpfiles: invalid option -- 'V'\n"],"-v":[1,"systemd-tmpfiles: invalid option -- 'v'\n"],"-Z":[1,"systemd-tmpfiles: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-tmpfiles: unrecognized option '--bogus'\n"]}],"systemd-umount":[[1,"At least one argument required.\n"],[0,"systemd-mount [OPTIONS...] WHAT [WHERE]\nsystemd-mount [OPTIONS...] --tmpfs [NAME] WHERE\nsystemd-mount [OPTIONS...] --list\nsystemd-umount [OPTIONS...] WHAT|WHERE...\n\nEstablish a mount or auto-mount point transiently.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --no-block                   Do not wait until operation finished\n     --no-pager                   Do not pipe output into a pager\n     --no-legend                  Do not show the headers\n  -l --full                       Do not ellipsize output\n     --no-ask-password            Do not prompt for password\n  -q --quiet                      Suppress information messages during runtime\n     --json=pretty|short|off      Generate JSON output\n     --user                       Run as user unit\n  -H --host=[USER@]HOST           Operate on remote host\n  -M --machine=CONTAINER          Operate on local container\n     --discover                   Discover mount device metadata\n  -t --type=TYPE                  File system type\n  -o --options=OPTIONS            Mount options\n     --owner=USER                 Add uid= and gid= options for USER\n     --fsck=no                    Don't run file system check before mount\n     --description=TEXT           Description for unit\n  -p --property=NAME=VALUE        Set mount unit property\n     --automount=BOOL             Create an automount point\n  -A                              Same as --automount=yes\n     --timeout-idle-sec=SEC       Specify automount idle timeout\n     --automount-property=NAME=VALUE\n                                  Set automount unit property\n     --bind-device                Bind automount unit to device\n     --list                       List mountable block devices\n  -u --umount                     Unmount mount points\n  -G --collect                    Unload unit after it stopped, even when failed\n  -T --tmpfs                      Create a new tmpfs on the mount point\n\nSee the \u001b]8;;man:systemd-mount(1)\u001b\\systemd-mount(1) man page\u001b]8;;\u001b\\ for details.\n"],[0,"systemd 257 (257.13-1~deb13u1)\n+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE\n"],{"-h":[0,"systemd-mount [OPTIONS...] WHAT [WHERE]\nsystemd-mount [OPTIONS...] --tmpfs [NAME] WHERE\nsystemd-mount [OPTIONS...] --list\nsystemd-umount [OPTIONS...] WHAT|WHERE...\n\nEstablish a mount or auto-mount point transiently.\n\n  -h --help                       Show this help\n     --version                    Show package version\n     --no-block                   Do not wait until operation finished\n     --no-pager                   Do not pipe output into a pager\n     --no-legend                  Do not show the headers\n  -l --full                       Do not ellipsize output\n     --no-ask-password            Do not prompt for password\n  -q --quiet                      Suppress information messages during runtime\n     --json=pretty|short|off      Generate JSON output\n     --user                       Run as user unit\n  -H --host=[USER@]HOST           Operate on remote host\n  -M --machine=CONTAINER          Operate on local container\n     --discover                   Discover mount device metadata\n  -t --type=TYPE                  File system type\n  -o --options=OPTIONS            Mount options\n     --owner=USER                 Add uid= and gid= options for USER\n     --fsck=no                    Don't run file system check before mount\n     --description=TEXT           Description for unit\n  -p --property=NAME=VALUE        Set mount unit property\n     --automount=BOOL             Create an automount point\n  -A                              Same as --automount=yes\n     --timeout-idle-sec=SEC       Specify automount idle timeout\n     --automount-property=NAME=VALUE\n                                  Set automount unit property\n     --bind-device                Bind automount unit to device\n     --list                       List mountable block devices\n  -u --umount                     Unmount mount points\n  -G --collect                    Unload unit after it stopped, even when failed\n  -T --tmpfs                      Create a new tmpfs on the mount point\n\nSee the systemd-mount(1) man page for details.\n"],"-V":[1,"systemd-umount: invalid option -- 'V'\n"],"-v":[1,"systemd-umount: invalid option -- 'v'\n"],"-Z":[1,"systemd-umount: invalid option -- 'Z'\n"],"--bogus":[1,"systemd-umount: unrecognized option '--bogus'\n"]}],"tc":[[0,"Usage:\ttc [ OPTIONS ] OBJECT { COMMAND | help }\n\ttc [-force] -batch filename\nwhere  OBJECT := { qdisc | class | filter | chain |\n\t\t    action | monitor | exec }\n       OPTIONS := { -V[ersion] | -s[tatistics] | -d[etails] | -r[aw] |\n\t\t    -o[neline] | -j[son] | -p[retty] | -c[olor]\n\t\t    -b[atch] [filename] | -n[etns] name | -N[umeric] |\n\t\t     -nm | -nam[es] | { -cf | -conf } path\n\t\t     -br[ief] | -echo }\n"],[255,"Option \"--help\" is unknown, try \"tc -help\".\n"],[255,"Option \"--version\" is unknown, try \"tc -help\".\n"],{"-V":[0,"tc utility, iproute2-6.15.0, libbpf 1.5.0\n"],"-v":[255,"Option \"-v\" is unknown, try \"tc -help\".\n"],"-Z":[255,"Option \"-Z\" is unknown, try \"tc -help\".\n"],"--bogus":[255,"Option \"--bogus\" is unknown, try \"tc -help\".\n"],"nosuchfile":[255,"Object \"nosuchfile\" is unknown, try \"tc help\".\n"]}],"telinit":[[1,"telinit: required argument missing.\n"],[0,"telinit [OPTIONS...] COMMAND\n\nSend control commands to the init daemon.\n\nCommands:\n  0              Power-off the machine\n  6              Reboot the machine\n  2, 3, 4, 5     Start runlevelX.target unit\n  1, s, S        Enter rescue mode\n  q, Q           Reload init daemon configuration\n  u, U           Reexecute init daemon\n\nOptions:\n     --help      Show this help\n     --no-wall   Don't send wall message before halt/power-off/reboot\n\nSee the \u001b]8;;man:telinit(8)\u001b\\telinit(8) man page\u001b]8;;\u001b\\ for details.\n"],[1,"telinit: unrecognized option '--version'\n"],{"-h":[1,"telinit: invalid option -- 'h'\n"],"-V":[1,"telinit: invalid option -- 'V'\n"],"-v":[1,"telinit: invalid option -- 'v'\n"],"-Z":[1,"telinit: invalid option -- 'Z'\n"],"--bogus":[1,"telinit: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Expected single character argument.\n"]}],"tic":[[1,"tic: File name needed.  Usage:\n\ttic [-e names] [-o dir] [-R name] [-v[n]] [-V] [-w[n]] [-1aCDcfGgIKLNrsTtUx] source-file\n"],[1,"tic: invalid option -- '-'\nUsage: tic [-e names] [-o dir] [-R name] [-v[n]] [-V] [-w[n]] [-1aCDcfGgIKLNrsTtUx] source-file\n\nOptions:\n  -0         format translation output all capabilities on one line\n  -1         format translation output one capability per line\n  -a         retain commented-out capabilities (sets -x also)\n  -C         translate entries to termcap source form\n  -D         print list of tic's database locations (first must be writable)\n  -c         check only, validate input without compiling or translating\n  -e<names>  translate/compile only entries named by comma-separated list\n  -f         format complex strings for readability\n  -G         format %{number} to %'char'\n  -g         format %'char' to %{number}\n  -I         translate entries to terminfo source form\n  -K         translate entries to termcap source form with BSD syntax\n  -L         translate entries to full terminfo source form\n  -N         disable smart defaults for source translation\n  -o<dir>    set output directory for compiled entry writes\n  -Q[n]      dump compiled description\n  -q    brief listing, removes headers\n  -R<name>   restrict translation to given terminfo/termcap version\n  -r         force resolution of all use entries in source translation\n  -s         print summary statistics\n  -T         remove size-restrictions on compiled description\n  -t         suppress commented-out capabilities\n  -U         suppress post-processing of entries\n  -V         print version\n  -W         wrap long strings according to -w[n] option\n  -v[n]      set verbosity level\n  -w[n]      set format width for translation output\n  -x         treat unknown capabilities as user-defined\n\nParameters:\n  <file>     file to translate or compile\n"],[1,"tic: invalid option -- '-'\nUsage: tic [-e names] [-o dir] [-R name] [-v[n]] [-V] [-w[n]] [-1aCDcfGgIKLNrsTtUx] source-file\n\nOptions:\n  -0         format translation output all capabilities on one line\n  -1         format translation output one capability per line\n  -a         retain commented-out capabilities (sets -x also)\n  -C         translate entries to termcap source form\n  -D         print list of tic's database locations (first must be writable)\n  -c         check only, validate input without compiling or translating\n  -e<names>  translate/compile only entries named by comma-separated list\n  -f         format complex strings for readability\n  -G         format %{number} to %'char'\n  -g         format %'char' to %{number}\n  -I         translate entries to terminfo source form\n  -K         translate entries to termcap source form with BSD syntax\n  -L         translate entries to full terminfo source form\n  -N         disable smart defaults for source translation\n  -o<dir>    set output directory for compiled entry writes\n  -Q[n]      dump compiled description\n  -q    brief listing, removes headers\n  -R<name>   restrict translation to given terminfo/termcap version\n  -r         force resolution of all use entries in source translation\n  -s         print summary statistics\n  -T         remove size-restrictions on compiled description\n  -t         suppress commented-out capabilities\n  -U         suppress post-processing of entries\n  -V         print version\n  -W         wrap long strings according to -w[n] option\n  -v[n]      set verbosity level\n  -w[n]      set format width for translation output\n  -x         treat unknown capabilities as user-defined\n\nParameters:\n  <file>     file to translate or compile\n"],{"-h":[1,"tic: invalid option -- 'h'\nUsage: tic [-e names] [-o dir] [-R name] [-v[n]] [-V] [-w[n]] [-1aCDcfGgIKLNrsTtUx] source-file\n\nOptions:\n  -0         format translation output all capabilities on one line\n  -1         format translation output one capability per line\n  -a         retain commented-out capabilities (sets -x also)\n  -C         translate entries to termcap source form\n  -D         print list of tic's database locations (first must be writable)\n  -c         check only, validate input without compiling or translating\n  -e<names>  translate/compile only entries named by comma-separated list\n  -f         format complex strings for readability\n  -G         format %{number} to %'char'\n  -g         format %'char' to %{number}\n  -I         translate entries to terminfo source form\n  -K         translate entries to termcap source form with BSD syntax\n  -L         translate entries to full terminfo source form\n  -N         disable smart defaults for source translation\n  -o<dir>    set output directory for compiled entry writes\n  -Q[n]      dump compiled description\n  -q    brief listing, removes headers\n  -R<name>   restrict translation to given terminfo/termcap version\n  -r         force resolution of all use entries in source translation\n  -s         print summary statistics\n  -T         remove size-restrictions on compiled description\n  -t         suppress commented-out capabilities\n  -U         suppress post-processing of entries\n  -V         print version\n  -W         wrap long strings according to -w[n] option\n  -v[n]      set verbosity level\n  -w[n]      set format width for translation output\n  -x         treat unknown capabilities as user-defined\n\nParameters:\n  <file>     file to translate or compile\n"],"-V":[0,"ncurses 6.5.20250216\n"],"-Z":[1,"tic: invalid option -- 'Z'\nUsage: tic [-e names] [-o dir] [-R name] [-v[n]] [-V] [-w[n]] [-1aCDcfGgIKLNrsTtUx] source-file\n\nOptions:\n  -0         format translation output all capabilities on one line\n  -1         format translation output one capability per line\n  -a         retain commented-out capabilities (sets -x also)\n  -C         translate entries to termcap source form\n  -D         print list of tic's database locations (first must be writable)\n  -c         check only, validate input without compiling or translating\n  -e<names>  translate/compile only entries named by comma-separated list\n  -f         format complex strings for readability\n  -G         format %{number} to %'char'\n  -g         format %'char' to %{number}\n  -I         translate entries to terminfo source form\n  -K         translate entries to termcap source form with BSD syntax\n  -L         translate entries to full terminfo source form\n  -N         disable smart defaults for source translation\n  -o<dir>    set output directory for compiled entry writes\n  -Q[n]      dump compiled description\n  -q    brief listing, removes headers\n  -R<name>   restrict translation to given terminfo/termcap version\n  -r         force resolution of all use entries in source translation\n  -s         print summary statistics\n  -T         remove size-restrictions on compiled description\n  -t         suppress commented-out capabilities\n  -U         suppress post-processing of entries\n  -V         print version\n  -W         wrap long strings according to -w[n] option\n  -v[n]      set verbosity level\n  -w[n]      set format width for translation output\n  -x         treat unknown capabilities as user-defined\n\nParameters:\n  <file>     file to translate or compile\n"],"--bogus":1,"nosuchfile":[1,"tic: cannot open 'nosuchfile': No such file or directory\n"]}],"tload":[[-1," 22.21, 19.76, 14.35                                                            -                                                                               -                                                                               =                                                                               -                                                                               -                                                                               =                                                                               -                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                               =                                                                             \u0000"],[0,"\nUsage:\n tload [options] [tty]\n\nOptions:\n -d, --delay <secs>  update delay in seconds\n -s, --scale <num>   vertical scale\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nFor more details see tload(1).\n"],[0,"tload from procps-ng 4.0.4\n"],{"-h":1,"-V":2,"-v":[1,"tload: invalid option -- 'v'\n\nUsage:\n tload [options] [tty]\n\nOptions:\n -d, --delay <secs>  update delay in seconds\n -s, --scale <num>   vertical scale\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nFor more details see tload(1).\n"],"-Z":[1,"tload: invalid option -- 'Z'\n\nUsage:\n tload [options] [tty]\n\nOptions:\n -d, --delay <secs>  update delay in seconds\n -s, --scale <num>   vertical scale\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nFor more details see tload(1).\n"],"--bogus":[1,"tload: unrecognized option '--bogus'\n\nUsage:\n tload [options] [tty]\n\nOptions:\n -d, --delay <secs>  update delay in seconds\n -s, --scale <num>   vertical scale\n\n -h, --help     display this help and exit\n -V, --version  output version information and exit\n\nFor more details see tload(1).\n"],"nosuchfile":[1,"tload: can not open tty: No such file or directory\n"]}],"tzselect":[[-1,"Please identify a location so that time zone rules can be set correctly.\nPlease select a continent, ocean, \"coord\", \"TZ\", \"time\", or \"now\".\n 1) Africa\n 2) Americas\n 3) Antarctica\n 4) Arctic Ocean\n 5) Asia\n 6) Atlantic Ocean\n 7) Australia\n 8) Europe\n 9) Indian Ocean\n10) Pacific Ocean\n11) coord - I want to use geographical coordinates.\n12) TZ - I want to specify the timezone using a proleptic TZ string.\n13) time - I know local time already.\n14) now - Like \"time\", but configure only for timestamps from now on.\n#? "],[0,"Usage: tzselect [--version] [--help] [-c COORD] [-n LIMIT]\nSelect a timezone interactively.\n\nOptions:\n\n  -c COORD\n    Instead of asking for continent and then country and then city,\n    ask for selection from time zones whose largest cities\n    are closest to the location with geographical coordinates COORD.\n    COORD should use ISO 6709 notation, for example, '-c +4852+00220'\n    for Paris (in degrees and minutes, North and East), or\n    '-c -35-058' for Buenos Aires (in degrees, South and West).\n\n  -n LIMIT\n    Display at most LIMIT locations when -c is used (default 10).\n\n  --version\n    Output version information.\n\n  --help\n    Output this help.\n\nReport bugs to <http://www.debian.org/Bugs/>.\n"],[0,"tzselect (Debian GLIBC 2.41-12+deb13u4) 2.41\n"],{"-h":[1,"/usr/bin/tzselect: illegal option -- h\n/usr/bin/tzselect: try '/usr/bin/tzselect --help'\n"],"-V":[1,"/usr/bin/tzselect: illegal option -- V\n/usr/bin/tzselect: try '/usr/bin/tzselect --help'\n"],"-v":[1,"/usr/bin/tzselect: illegal option -- v\n/usr/bin/tzselect: try '/usr/bin/tzselect --help'\n"],"-Z":[1,"/usr/bin/tzselect: illegal option -- Z\n/usr/bin/tzselect: try '/usr/bin/tzselect --help'\n"],"--bogus":[1,"/usr/bin/tzselect: --bogus: unknown option; try '/usr/bin/tzselect --help'\n"],"nosuchfile":[1,"/usr/bin/tzselect: nosuchfile: unknown argument\n"]}],"uclampset":[[0,"\nUsage:\n uclampset [options]\n uclampset [options] --pid <pid> | --system | <command> <arg>...\n\nShow or change the utilization clamping attributes.\n\nOptions:\n -m <value>           util_min value to set\n -M <value>           util_max value to set\n -a, --all-tasks      operate on all the tasks (threads) for a given pid\n -p, --pid <pid>      operate on existing given pid\n -s, --system         operate on system\n -R, --reset-on-fork  set reset-on-fork flag\n -v, --verbose        display status information\n -h, --help           display this help\n -V, --version        display version\n\nUtilization value range is [0:1024]. Use special -1 value to reset to system's default.\n\nFor more details see uclampset(1).\n"],0,[0,"uclampset from util-linux 2.41.5\n"],{"-V":2,"-Z":[1,"uclampset: invalid option -- 'Z'\nTry 'uclampset --help' for more information.\n"],"--bogus":[1,"uclampset: unrecognized option '--bogus'\nTry 'uclampset --help' for more information.\n"]}],"udevadm":[[1,"Command verb required (one of info, trigger, settle, control, monitor, hwdb, test, test-builtin, wait, lock, verify, version, help).\n"],[0,"udevadm [--help] [--version] [--debug] COMMAND [COMMAND OPTIONS]\n\nSend control commands or test the device manager.\n\nCommands:\n  info          Query sysfs or the udev database\n  trigger       Request events from the kernel\n  settle        Wait for pending udev events\n  control       Control the udev daemon\n  monitor       Listen to kernel and udev events\n  test          Test an event run\n  test-builtin  Test a built-in command\n  verify        Verify udev rules files\n  wait          Wait for device or device symlink\n  lock          Lock a block device\n\nSee the \u001b]8;;man:udevadm(8)\u001b\\udevadm(8) man page\u001b]8;;\u001b\\ for details.\n"],[0,"257\n"],{"-h":[0,"udevadm [--help] [--version] [--debug] COMMAND [COMMAND OPTIONS]\n\nSend control commands or test the device manager.\n\nCommands:\n  info          Query sysfs or the udev database\n  trigger       Request events from the kernel\n  settle        Wait for pending udev events\n  control       Control the udev daemon\n  monitor       Listen to kernel and udev events\n  test          Test an event run\n  test-builtin  Test a built-in command\n  verify        Verify udev rules files\n  wait          Wait for device or device symlink\n  lock          Lock a block device\n\nSee the udevadm(8) man page for details.\n"],"-V":2,"-v":[1,"udevadm: invalid option -- 'v'\n"],"-Z":[1,"udevadm: invalid option -- 'Z'\n"],"--bogus":[1,"udevadm: unrecognized option '--bogus'\n"],"nosuchfile":[1,"Unknown command verb 'nosuchfile'.\n"]}],"unshare":[[-1,"$ "],[0,"\nUsage:\n unshare [options] [<program> [<argument>...]]\n\nRun a program with some namespaces unshared from the parent.\n\nOptions:\n -m, --mount[=<file>]      unshare mounts namespace\n -u, --uts[=<file>]        unshare UTS namespace (hostname etc)\n -i, --ipc[=<file>]        unshare System V IPC namespace\n -n, --net[=<file>]        unshare network namespace\n -p, --pid[=<file>]        unshare pid namespace\n -U, --user[=<file>]       unshare user namespace\n -C, --cgroup[=<file>]     unshare cgroup namespace\n -T, --time[=<file>]       unshare time namespace\n\n --mount-proc[=<dir>]      mount proc filesystem first (implies --mount)\n --mount-binfmt[=<dir>]    mount binfmt filesystem first (implies --user and --mount)\n -l, --load-interp <file>  load binfmt definition in the namespace (implies --mount-binfmt)\n --propagation slave|shared|private|unchanged\n                           modify mount propagation in mount namespace\n -R, --root <dir>          run the command with root directory set to <dir>\n -w, --wd <dir>            change working directory to <dir>\n\n -S, --setuid <uid>        set uid in entered namespace\n -G, --setgid <gid>        set gid in entered namespace\n --map-user <uid>|<name>   map current user to uid (implies --user)\n --map-group <gid>|<name>  map current group to gid (implies --user)\n -r, --map-root-user       map current user to root (implies --user)\n -c, --map-current-user    map current user to itself (implies --user)\n --map-auto                map users and groups automatically (implies --user)\n --map-users <inneruid>:<outeruid>:<count>\n                           map count users from outeruid to inneruid (implies --user)\n --map-groups <innergid>:<outergid>:<count>\n                           map count groups from outergid to innergid (implies --user)\n\n -f, --fork                fork before launching <program>\n --kill-child[=<signame>]  when dying, kill the forked child (implies --fork)\n                             defaults to SIGKILL\n\n --setgroups allow|deny    control the setgroups syscall in user namespaces\n --keep-caps               retain capabilities granted in user namespaces\n\n --monotonic <offset>      set clock monotonic offset (seconds) in time namespaces\n --boottime <offset>       set clock boottime offset (seconds) in time namespaces\n\n -h, --help                display this help\n -V, --version             display version\n\nFor more details see unshare(1).\n"],[0,"unshare from util-linux 2.41.5\n"],{"-h":1,"-V":2,"-v":[1,"unshare: invalid option -- 'v'\nTry 'unshare --help' for more information.\n"],"-Z":[1,"unshare: invalid option -- 'Z'\nTry 'unshare --help' for more information.\n"],"--bogus":[1,"unshare: unrecognized option '--bogus'\nTry 'unshare --help' for more information.\n"],"nosuchfile":[127,"unshare: failed to execute nosuchfile: No such file or directory\n"]}],"unstr":[[1,"No input file name\nUsage:\n\tunstr [-c C] datafile[.ext] [outputfile]\n"],[1,"unstr: invalid option -- '-'\nUsage:\n\tunstr [-c C] datafile[.ext] [outputfile]\n"],[1,"unstr: invalid option -- '-'\nUsage:\n\tunstr [-c C] datafile[.ext] [outputfile]\n"],{"-h":[1,"unstr: invalid option -- 'h'\nUsage:\n\tunstr [-c C] datafile[.ext] [outputfile]\n"],"-V":[1,"unstr: invalid option -- 'V'\nUsage:\n\tunstr [-c C] datafile[.ext] [outputfile]\n"],"-v":[1,"unstr: invalid option -- 'v'\nUsage:\n\tunstr [-c C] datafile[.ext] [outputfile]\n"],"-Z":[1,"unstr: invalid option -- 'Z'\nUsage:\n\tunstr [-c C] datafile[.ext] [outputfile]\n"],"--bogus":1,"nosuchfile":[1,"Input file: nosuchfile\nnosuchfile: No such file or directory\n"]}],"whiptail":[[255,"Box options: \n\t--msgbox <text> <height> <width>\n\t--yesno  <text> <height> <width>\n\t--infobox <text> <height> <width>\n\t--inputbox <text> <height> <width> [init] \n\t--passwordbox <text> <height> <width> [init] \n\t--textbox <file> <height> <width>\n\t--menu <text> <height> <width> <listheight> [tag item] ...\n\t--checklist <text> <height> <width> <listheight> [tag item status]...\n\t--radiolist <text> <height> <width> <listheight> [tag item status]...\n\t--gauge <text> <height> <width> <percent>\nOptions: (depend on box-option)\n\t--clear\t\t\t\tclear screen on exit\n\t--defaultno\t\t\tdefault no button\n\t--default-item <string>\t\tset default string\n\t--fb, --fullbuttons\t\tuse full buttons\n\t--nocancel\t\t\tno cancel button\n\t--yes-button <text>\t\tset text of yes button\n\t--no-button <text>\t\tset text of no button\n\t--ok-button <text>\t\tset text of ok button\n\t--cancel-button <text>\t\tset text of cancel button\n\t--noitem\t\t\tdon't display items\n\t--notags\t\t\tdon't display tags\n\t--separate-output\t\toutput one line at a time\n\t--output-fd <fd>\t\toutput to fd, not stdout\n\t--title <title>\t\t\tdisplay title\n\t--backtitle <backtitle>\t\tdisplay backtitle\n\t--scrolltext\t\t\tforce vertical scrollbars\n\t--topleft\t\t\tput window in top-left corner\n\t-h, --help\t\t\tprint this message\n\t-v, --version\t\t\tprint version information\n\n"],[0,"Box options: \n\t--msgbox <text> <height> <width>\n\t--yesno  <text> <height> <width>\n\t--infobox <text> <height> <width>\n\t--inputbox <text> <height> <width> [init] \n\t--passwordbox <text> <height> <width> [init] \n\t--textbox <file> <height> <width>\n\t--menu <text> <height> <width> <listheight> [tag item] ...\n\t--checklist <text> <height> <width> <listheight> [tag item status]...\n\t--radiolist <text> <height> <width> <listheight> [tag item status]...\n\t--gauge <text> <height> <width> <percent>\nOptions: (depend on box-option)\n\t--clear\t\t\t\tclear screen on exit\n\t--defaultno\t\t\tdefault no button\n\t--default-item <string>\t\tset default string\n\t--fb, --fullbuttons\t\tuse full buttons\n\t--nocancel\t\t\tno cancel button\n\t--yes-button <text>\t\tset text of yes button\n\t--no-button <text>\t\tset text of no button\n\t--ok-button <text>\t\tset text of ok button\n\t--cancel-button <text>\t\tset text of cancel button\n\t--noitem\t\t\tdon't display items\n\t--notags\t\t\tdon't display tags\n\t--separate-output\t\toutput one line at a time\n\t--output-fd <fd>\t\toutput to fd, not stdout\n\t--title <title>\t\t\tdisplay title\n\t--backtitle <backtitle>\t\tdisplay backtitle\n\t--scrolltext\t\t\tforce vertical scrollbars\n\t--topleft\t\t\tput window in top-left corner\n\t-h, --help\t\t\tprint this message\n\t-v, --version\t\t\tprint version information\n\n"],[0,"whiptail (newt): 0.52.25\n"],{"-h":1,"-V":[1,"-V: unknown option\n"],"-v":2,"-Z":[1,"-Z: unknown option\n"],"--bogus":[1,"--bogus: unknown option\n"]}],"wtmpdb":[[0,"Usage: wtmpdb [command] [options]\nCommands: last, boot, boottime, rotate, shutdown, import\n\nOptions for last:\n  -a, --hostlast      Display hostnames as last entry\n  -d, --dns           Translate IP addresses into a hostname\n  -f, --file FILE     Use FILE as wtmpdb database\n  -F, --fulltimes     Display full times and dates\n  -i, --ip            Translate hostnames to IP addresses\n  -j, --json          Generate JSON output\n  -n, --limit N, -N   Display only first N entries\n  -p, --present TIME  Display who was present at TIME\n  -R, --nohostname    Don't display hostname\n  -S, --service       Display PAM service used to login\n  -s, --since TIME    Display who was logged in after TIME\n  -t, --until TIME    Display who was logged in until TIME\n  -w, --fullnames     Display full IP addresses and user and domain names\n  -x, --system        Display system shutdown entries\n      --time-format FORMAT  Display timestamps in the specified FORMAT:\n                              notime|short|full|iso\n  [username...]       Display only entries matching these arguments\n  [tty...]            Display only entries matching these arguments\nTIME must be in the format \"YYYY-MM-DD HH:MM:SS\"\n\nOptions for boot (writes boot entry to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for boottime (print time of last system boot):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for rotate (exports old entries to wtmpdb_<datetime>)):\n  -f, --file FILE     Use FILE as wtmpdb database\n  -d, --days INTEGER  Export all entries which are older than the given days\n\nOptions for shutdown (writes shutdown time to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for import (imports legacy wtmp logs):\n  -f, --file FILE     Use FILE as wtmpdb database\n  logs...             Legacy log files to import\n\nGeneric options:\n  -h, --help          Display this help message and exit\n  -v, --version       Print version number and exit\n\n"],0,[0,"wtmpdb 0.73.0\n"],{"-V":[1,"wtmpdb: invalid option -- 'V'\nUsage: wtmpdb [command] [options]\nCommands: last, boot, boottime, rotate, shutdown, import\n\nOptions for last:\n  -a, --hostlast      Display hostnames as last entry\n  -d, --dns           Translate IP addresses into a hostname\n  -f, --file FILE     Use FILE as wtmpdb database\n  -F, --fulltimes     Display full times and dates\n  -i, --ip            Translate hostnames to IP addresses\n  -j, --json          Generate JSON output\n  -n, --limit N, -N   Display only first N entries\n  -p, --present TIME  Display who was present at TIME\n  -R, --nohostname    Don't display hostname\n  -S, --service       Display PAM service used to login\n  -s, --since TIME    Display who was logged in after TIME\n  -t, --until TIME    Display who was logged in until TIME\n  -w, --fullnames     Display full IP addresses and user and domain names\n  -x, --system        Display system shutdown entries\n      --time-format FORMAT  Display timestamps in the specified FORMAT:\n                              notime|short|full|iso\n  [username...]       Display only entries matching these arguments\n  [tty...]            Display only entries matching these arguments\nTIME must be in the format \"YYYY-MM-DD HH:MM:SS\"\n\nOptions for boot (writes boot entry to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for boottime (print time of last system boot):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for rotate (exports old entries to wtmpdb_<datetime>)):\n  -f, --file FILE     Use FILE as wtmpdb database\n  -d, --days INTEGER  Export all entries which are older than the given days\n\nOptions for shutdown (writes shutdown time to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for import (imports legacy wtmp logs):\n  -f, --file FILE     Use FILE as wtmpdb database\n  logs...             Legacy log files to import\n\nGeneric options:\n  -h, --help          Display this help message and exit\n  -v, --version       Print version number and exit\n\n"],"-v":2,"-Z":[1,"wtmpdb: invalid option -- 'Z'\nUsage: wtmpdb [command] [options]\nCommands: last, boot, boottime, rotate, shutdown, import\n\nOptions for last:\n  -a, --hostlast      Display hostnames as last entry\n  -d, --dns           Translate IP addresses into a hostname\n  -f, --file FILE     Use FILE as wtmpdb database\n  -F, --fulltimes     Display full times and dates\n  -i, --ip            Translate hostnames to IP addresses\n  -j, --json          Generate JSON output\n  -n, --limit N, -N   Display only first N entries\n  -p, --present TIME  Display who was present at TIME\n  -R, --nohostname    Don't display hostname\n  -S, --service       Display PAM service used to login\n  -s, --since TIME    Display who was logged in after TIME\n  -t, --until TIME    Display who was logged in until TIME\n  -w, --fullnames     Display full IP addresses and user and domain names\n  -x, --system        Display system shutdown entries\n      --time-format FORMAT  Display timestamps in the specified FORMAT:\n                              notime|short|full|iso\n  [username...]       Display only entries matching these arguments\n  [tty...]            Display only entries matching these arguments\nTIME must be in the format \"YYYY-MM-DD HH:MM:SS\"\n\nOptions for boot (writes boot entry to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for boottime (print time of last system boot):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for rotate (exports old entries to wtmpdb_<datetime>)):\n  -f, --file FILE     Use FILE as wtmpdb database\n  -d, --days INTEGER  Export all entries which are older than the given days\n\nOptions for shutdown (writes shutdown time to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for import (imports legacy wtmp logs):\n  -f, --file FILE     Use FILE as wtmpdb database\n  logs...             Legacy log files to import\n\nGeneric options:\n  -h, --help          Display this help message and exit\n  -v, --version       Print version number and exit\n\n"],"--bogus":[1,"wtmpdb: unrecognized option '--bogus'\nUsage: wtmpdb [command] [options]\nCommands: last, boot, boottime, rotate, shutdown, import\n\nOptions for last:\n  -a, --hostlast      Display hostnames as last entry\n  -d, --dns           Translate IP addresses into a hostname\n  -f, --file FILE     Use FILE as wtmpdb database\n  -F, --fulltimes     Display full times and dates\n  -i, --ip            Translate hostnames to IP addresses\n  -j, --json          Generate JSON output\n  -n, --limit N, -N   Display only first N entries\n  -p, --present TIME  Display who was present at TIME\n  -R, --nohostname    Don't display hostname\n  -S, --service       Display PAM service used to login\n  -s, --since TIME    Display who was logged in after TIME\n  -t, --until TIME    Display who was logged in until TIME\n  -w, --fullnames     Display full IP addresses and user and domain names\n  -x, --system        Display system shutdown entries\n      --time-format FORMAT  Display timestamps in the specified FORMAT:\n                              notime|short|full|iso\n  [username...]       Display only entries matching these arguments\n  [tty...]            Display only entries matching these arguments\nTIME must be in the format \"YYYY-MM-DD HH:MM:SS\"\n\nOptions for boot (writes boot entry to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for boottime (print time of last system boot):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for rotate (exports old entries to wtmpdb_<datetime>)):\n  -f, --file FILE     Use FILE as wtmpdb database\n  -d, --days INTEGER  Export all entries which are older than the given days\n\nOptions for shutdown (writes shutdown time to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for import (imports legacy wtmp logs):\n  -f, --file FILE     Use FILE as wtmpdb database\n  logs...             Legacy log files to import\n\nGeneric options:\n  -h, --help          Display this help message and exit\n  -v, --version       Print version number and exit\n\n"],"nosuchfile":[1,"Unexpected argument: nosuchfile\nUsage: wtmpdb [command] [options]\nCommands: last, boot, boottime, rotate, shutdown, import\n\nOptions for last:\n  -a, --hostlast      Display hostnames as last entry\n  -d, --dns           Translate IP addresses into a hostname\n  -f, --file FILE     Use FILE as wtmpdb database\n  -F, --fulltimes     Display full times and dates\n  -i, --ip            Translate hostnames to IP addresses\n  -j, --json          Generate JSON output\n  -n, --limit N, -N   Display only first N entries\n  -p, --present TIME  Display who was present at TIME\n  -R, --nohostname    Don't display hostname\n  -S, --service       Display PAM service used to login\n  -s, --since TIME    Display who was logged in after TIME\n  -t, --until TIME    Display who was logged in until TIME\n  -w, --fullnames     Display full IP addresses and user and domain names\n  -x, --system        Display system shutdown entries\n      --time-format FORMAT  Display timestamps in the specified FORMAT:\n                              notime|short|full|iso\n  [username...]       Display only entries matching these arguments\n  [tty...]            Display only entries matching these arguments\nTIME must be in the format \"YYYY-MM-DD HH:MM:SS\"\n\nOptions for boot (writes boot entry to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for boottime (print time of last system boot):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for rotate (exports old entries to wtmpdb_<datetime>)):\n  -f, --file FILE     Use FILE as wtmpdb database\n  -d, --days INTEGER  Export all entries which are older than the given days\n\nOptions for shutdown (writes shutdown time to wtmpdb):\n  -f, --file FILE     Use FILE as wtmpdb database\n\nOptions for import (imports legacy wtmp logs):\n  -f, --file FILE     Use FILE as wtmpdb database\n  logs...             Legacy log files to import\n\nGeneric options:\n  -h, --help          Display this help message and exit\n  -v, --version       Print version number and exit\n\n"]}]};/*R4end*/
D.progs(R);
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})}
function st(n){P.queue(function(){P.status(n)})}
function say(L){if(L.length)P.say(L)}
function out(s){var L=String(s).split('\n');if(L[L.length-1]==='')L.pop();say(L)}
function first(n,a){D.progFirst(n,a)}
function zero(n,w){var w0=w&&w[0]||n;return w0} /* argv[0], as glibc's getopt names the program: the word typed */
/* run by the path of a link to it (/usr/bin/systemd-umount, a link to systemd-mount): the program is the link's name to itself (argv[0]),
   whatever file loaded since has put it in place under its own name; a copy is the program it was copied from */
function byLink(n,a,raw,w){
  var w0=w&&w[0]||'',b=w0.replace(/^.*\//,'');
  if(w0.indexOf('/')<0||b===n||!P.has(P.cmds,b)||!P.has(P.paths,b))return false;
  var x=P.find(w0);if(!x||x.prog||P.find(P.paths[b]+'/'+b)!==x)return false; /* the program's own link by that name (or one to the same file) */
  P.cmds[b](a,raw,w);return true;
}
/* a program of this file: run(args, name, words). What lives in sbin is not found by its name alone on the guest's PATH */
function prog(names,run){[].concat(names).forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||'';
  if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!D.inPath(n)){err(P.profile.notFound.replace('%s',w0));st(127);return}
  if(byLink(n,a,raw,w))return;
  run(w.slice(1),n,w);
}})})}
/* a file's bytes, or the reason it cannot be opened for reading, as perror gives it (a folder opens, and reads as nothing) */
function findExact(f){return P.find(f,true,true)} /* that name only (P.find alone takes photo01 for photo01.pic), its folders' modes kept */
function readOr(f){
  var n=findExact(f);
  if(!n)return {why:P.shut&&P.shut(f)?'Permission denied':'No such file or directory'};
  if(n.type==='d')return {u:new Uint8Array(0),dir:true};
  var r=P.unread(n);
  if(!r||r.prot)return {why:'Permission denied'};
  return {u:D.bytesOf(P.text(r))};
}
/* bytes written to a file: text as text, anything else as the bytes are kept. false if it may not be written */
function putBytes(path,u){
  var bin=!D.isText(u),L=P.lines(bin?D.toBin(u):TD.decode(u));if(bin)L.raw=true;
  if(!P.writeFile(path,L,false))return false;
  var n=P.find(path,true);if(n)n.bin=bin;return true;
}
/* why fopen(path, "w") fails, or null */
function wOpen(path){
  var n=P.find(path,true);
  if(n&&n.type==='d'||/\/$/.test(path))return n&&n.type==='d'?'Is a directory':P.find(path.replace(/\/+$/,''))?'Not a directory':'Is a directory';
  var dir=path.indexOf('/')>=0?path.replace(/\/[^\/]*$/,'')||'/':'.',dn=P.find(dir);
  if(!dn)return 'No such file or directory';
  if(dn.type!=='d')return 'Not a directory';
  if(!P.canWrite(P.norm(path)))return 'Permission denied';
  return null;
}
function be32(u,o){return (u[o]<<24|u[o+1]<<16|u[o+2]<<8|u[o+3])>>>0}
function put32(a,v){a.push(v>>>24&255,v>>>16&255,v>>>8&255,v&255)}
/* a C-style getopt over the words (glibc's, which takes options after operands too): {o, v, ops}, or null after bad(message) */
function getopt(W,spec,bad){
  var r={o:{},v:{},ops:[],seq:[]},end=false;
  for(var i=0;i<W.length;i++){var x=W[i];
    if(end||x==='-'||x.charAt(0)!=='-'){r.ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if(/^--/.test(x)){bad("unrecognized option '"+x+"'");return null}
    for(var j=1;j<x.length;j++){var c=x.charAt(j),k=spec.indexOf(c);
      if(k<0||c===':'){bad("invalid option -- '"+c+"'");return null}
      if(spec.charAt(k+1)===':'){var v=j+1<x.length?x.slice(j+1):W[++i];if(v===undefined){bad("option requires an argument -- '"+c+"'");return null}r.o[c]=(r.o[c]||0)+1;r.v[c]=v;r.seq.push([c,v]);break}
      r.o[c]=(r.o[c]||0)+1;r.seq.push([c]);
    }
  }
  return r;
}

/* ---------- fortune-mod 1.99.1's strfile and unstr ---------- */
var ALNUM=function(c){return c>=48&&c<=57||c>=65&&c<=90||c>=97&&c<=122};
prog('strfile',function(W,n,w){
  var z=zero(n,w),U='strfile [-iorsx] [-c char] sourcefile [datafile]';
  var g=getopt(W,'c:iorsx',function(t){err(z+': '+t);err(U);st(1)});if(!g)return;
  var delim=37,lines=[];
  if(g.o.c!==undefined){delim=TE.encode(g.v.c)[0]||0;if(delim>127)lines.push("bad delimiting character: '\\"+delim.toString(8)+"\n'")}
  var Iflag=!!g.o.i,Oflag=!!g.o.o,Rflag=!!g.o.r,Sflag=!!g.o.s,Xflag=!!g.o.x;
  if(!g.ops.length){out(lines.concat(['No input file name']).join('\n'));err(U);st(1);return}
  var inf=g.ops[0],outf=g.ops.length>1?g.ops[1]:inf+'.dat';
  var r=readOr(inf);if(r.why){say(lines);err(inf+': '+r.why);st(1);return}
  var e=wOpen(outf);if(e){say(lines);err(outf+': '+e);st(1);return}
  var u=r.u,pts=[0],first=Oflag,lastOff=0,pos=0,longlen=0,shortlen=0xffffffff,FC=[];
  while(true){
    var s=pos,stop=Math.min(u.length,pos+255),k=s;while(k<stop&&u[k]!==10)k++;if(k<stop)k++; /* fgets with 256 bytes of room */
    var got=s<u.length;pos=k;
    if(!got||u[s]===delim&&k-s>=2&&u[s+1]===10){
      var length=pos-lastOff-(got?k-s:0);
      if(!length){if(pos-lastOff===2)pts[pts.length-1]=pos;lastOff=pos;if(!got)break;continue}
      lastOff=pos;pts.push(pos);
      if(longlen<length)longlen=length;if(shortlen>length)shortlen=length;
      first=Oflag;
    }else if(first){
      var q=s;while(q<u.length&&!ALNUM(u[q]))q++;
      var ch=q<u.length?u[q]:0;if(Iflag&&ch>=65&&ch<=90)ch+=32;
      FC.push({first:ch,pos:pts[pts.length-1]});first=false;
    }
    if(!got)break;
  }
  var flags=0;
  if(Oflag){ /* in the order of their text, from the first letter or digit on (case aside with -i) */
    var get=function(p){return p<u.length?u[p]:-1};
    FC.sort(function(a,b){
      var c1=a.first,c2=b.first;if(c1!==c2)return c1-c2;
      var p1=a.pos,p2=b.pos,n1=false,n2=false;
      while(!ALNUM(c1=get(p1++))&&c1!==0&&c1>=0)n1=c1===10;
      while(!ALNUM(c2=get(p2++))&&c2!==0&&c2>=0)n2=c2===10;
      while(!(c1===delim&&n1)&&!(c2===delim&&n2)){
        if(c1<0&&c2<0)return 0;
        if(Iflag){if(c1>=65&&c1<=90)c1+=32;if(c2>=65&&c2<=90)c2+=32}
        if(c1!==c2)return c1-c2;
        n1=c1===10;n2=c2===10;c1=get(p1++);c2=get(p2++);
      }
      if(c1===delim&&n1)c1=0;if(c2===delim&&n2)c2=0;
      return c1-c2;
    });
    for(var i=0;i<FC.length&&i<pts.length-1;i++)pts[i]=FC[i].pos;
    flags|=2;
  }else if(Rflag){
    flags|=1;
    for(var j=0,cnt=pts.length;cnt>0;cnt--,j++){var x=j+Math.floor(Math.random()*cnt),t=pts[j];pts[j]=pts[x];pts[x]=t}
  }
  if(Xflag)flags|=4;
  var b=[];put32(b,2);put32(b,pts.length-1);put32(b,longlen);put32(b,shortlen);put32(b,flags);b.push(delim,0,0,0);
  pts.forEach(function(p){put32(b,p)});
  if(!putBytes(outf,new Uint8Array(b))){say(lines);err(outf+': Permission denied');st(1);return}
  if(!Sflag){
    lines.push('"'+outf+'" created');
    if(pts.length===1)lines.push('There was no string');
    else{
      lines.push(pts.length===2?'There was 1 string':'There were '+(pts.length-1)+' strings');
      lines.push('Longest string: '+longlen+' byte'+(longlen===1?'':'s'),'Shortest string: '+shortlen+' byte'+(shortlen===1?'':'s'));
    }
  }
  say(lines);
});
/* unstr: Debian's reads each field of the table as one item of its size, and checks for as many items as the size: so every
   data file it is given is "corrupted" (once it and the strings file are open) */
prog('unstr',function(W,n,w){
  var z=zero(n,w),U='Usage:\n\tunstr [-c C] datafile[.ext] [outputfile]';
  var g=getopt(W,'c:',function(t){err(z+': '+t);err(U);st(1)});if(!g)return;
  if(g.o.c!==undefined){var c=TE.encode(g.v.c)[0]||0;if(c>127)err("Bad delimiting characher: '\\"+c.toString(8)+"'")}
  if(!g.ops.length){err('No input file name');err(U);st(1);return}
  var inf=g.ops[0],dat,outf='';
  err('Input file: '+inf);
  if(inf.lastIndexOf('.')<0)dat=inf+'.dat';else{dat=inf;inf=inf.slice(0,inf.lastIndexOf('.'))}
  if(g.ops.length>1){outf=g.ops[1];err('Output file: '+outf)}
  if(inf===outf){err('The input file for strings ('+inf+') must be different from the output file ('+outf+')');st(1);return}
  var r=readOr(inf);if(r.why){err(inf+': '+r.why);st(1);return}
  r=readOr(dat);if(r.why){err(dat+': '+r.why);st(1);return}
  if(outf){var e=wOpen(outf);if(e||!putBytes(outf,new Uint8Array(0))){err(outf+': '+(e||'Permission denied'));st(1);return}}
  err('unstr: data file corrupted');st(1);
});

/* ---------- procps 4.0.4's tload: the load average as a graph, the whole screen written again every delay seconds ---------- */
function longOpt(x,L){ /* a long option given in full or in part: its name, '?' if ambiguous, or null */
  var m=/^--([^=]*)/.exec(x),k=m[1],ex=L.filter(function(l){return l===k});if(ex.length)return k;
  var c=L.filter(function(l){return l.indexOf(k)===0});return c.length===1?c[0]:c.length?'?':null;
}
prog('tload',function(W,n,w){
  var z='tload',max=0,dly=5,ops=[],end=false;
  function bad(t){err(z+': '+t);D.usageOf('tload').forEach(function(l){err(l)});st(1)}
  for(var i=0;i<W.length;i++){var x=W[i],c,v;
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if(/^--/.test(x)){var k=longOpt(x,['scale','delay','help','version']);
      if(!k){bad("unrecognized option '"+x.replace(/=.*/,'')+"'");return}
      if(k==='?'){bad("option '"+x+"' is ambiguous; possibilities:"+['scale','delay','help','version'].filter(function(l){return l.indexOf(x.slice(2))===0}).map(function(l){return " '--"+l+"'"}).join(''));return}
      c=k.charAt(0);if(k==='help')c='h';if(k==='version')c='V';
      if(c==='s'||c==='d'){v=/=/.test(x)?x.slice(x.indexOf('=')+1):W[++i];if(v===undefined){bad("option '--"+k+"' requires an argument");return}}
      else if(/=/.test(x)){bad("option '--"+k+"' doesn't allow an argument");return}
    }else{
      c=x.charAt(1);
      if('sdVh'.indexOf(c)<0){bad("invalid option -- '"+c+"'");return}
      if(c==='s'||c==='d'){v=x.length>2?x.slice(2):W[++i];if(v===undefined){bad("option requires an argument -- '"+c+"'");return}}
      else if(x.length>2)W.splice(i+1,0,'-'+x.slice(2));
    }
    if(c==='V'){P.typeLine('tload from procps-ng 4.0.4');return}
    if(c==='h'){first('tload',['--help']);return}
    if(c==='s'){var f=/^\s*[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(v)?parseFloat(v):NaN;if(isNaN(f)){err(z+": failed to parse argument: '"+v+"'");st(1);return}
      if(!isFinite(f)||f===0&&/[1-9]/.test(v.replace(/e.*$/i,''))){err(z+": failed to parse argument: '"+v+"': Numerical result out of range");st(1);return} /* strtod's ERANGE: too big, or too small to be anything but 0 */
      if(f<0){err(z+': scale cannot be negative');st(1);return}max=f}
    if(c==='d'){if(!/^\s*[-+]?\d+$/.test(v)){err(z+": failed to parse argument: '"+v+"'");st(1);return}var d=parseInt(v,10);if(d<1){err(z+': delay must be positive integer');st(1);return}if(d>4294967295){err(z+': too large delay value');st(1);return}dly=d}
  }
  var toFile=null;
  if(ops.length){ /* the terminal (or file) it writes to, opened for writing */
    var t=ops[0],tn=findExact(t);
    var why=!tn?'No such file or directory':tn.type==='d'?'Is a directory':!P.canWrite(P.norm(t))?'Permission denied':null;
    if(why){err(z+': can not open tty: '+why);st(1);return}
    if(!/^\/dev\/(tty|pts|console)/.test(P.norm(t))||P.norm(t)!==(P.st.tty||'/dev/ttyS0')&&P.norm(t)!=='/dev/tty')toFile=t;
  }
  function frame(rows,cols,state){ /* one pass of the loop: the screen as it is written */
    var av=D.loads().map(Number),scr=state.scr;
    if(state.sf<max)state.sf*=2;
    var lines,row,col=state.col;
    do{lines=Math.trunc(av[0]*state.sf);row=rows-1;
      while(0<=--lines){scr[row*cols+col]='*';if(--row<0){state.sf/=2;break}}
    }while(0<=lines);
    while(row>=0)scr[row--*cols+col]=' ';
    for(var i=1;;++i){row=Math.trunc(rows-i*state.sf);if(row<0||row>=rows)break;var p=row*cols+col;scr[p]=scr[p]===' '?'-':'='}
    if(++state.col===cols){--state.col;scr.copyWithin(0,1,rows*cols-1);for(row=rows-2;row>=0;--row)scr[row*cols+state.col]=' '}
    var s=' '+av.map(function(x){return x.toFixed(2)}).join(', ');
    for(i=0;i<s.length&&i<rows*cols-1;i++)scr[i]=s.charAt(i);if(s.length<rows*cols)scr[s.length]=' ';
    var L=[];for(row=0;row<rows;row++)L.push(scr.slice(row*cols,(row+1)*cols).join('').replace(/\u0000/g,' '));
    return L;
  }
  function init(rows,cols){var scr=new Array(rows*cols).fill(' ');scr[rows*cols-2]='\u0000';return {scr:scr,col:0,sf:max||rows}}
  if(toFile||P.piped()){ /* not a terminal: 25 rows of 80, written out once a delay, until it is stopped */
    var s0=init(25,80);
    function txt(){return '\u001b[H'+frame(25,80,s0).join('').slice(0,25*80-1).replace(/ $/,'\u0000')}
    if(toFile){P.writeFile(toFile,[txt()],false);var fn=P.find(toFile,true);if(fn){var l=P.text(fn);l.open=true}P.input([],function(){});return}
    (function more(){ /* into a pipe: a screen each delay, with no newline; once its reader has gone, the next write kills it (SIGPIPE) */
      var L=[txt()];L.open=true;P.say(L);
      P.queue(function(){return P.sleep(dly*1000)});
      P.queue(function(){if(P.statusNow()!==141)more()});
    })();
    return;
  }
  var last=[];
  P.program(function(S,done){
    var state=init(S.rows,S.cols),R=S.rows,C=S.cols;
    function tick(){if(S.rows!==R||S.cols!==C){R=S.rows;C=S.cols;state=init(R,C)}last=frame(R,C,state);S.draw(last.map(function(l){return l.trimEnd()}),R-1,C-1)}
    S.every(dly*1000,tick);tick();
    return {feed:function(k){if(k==='C-c'||k==='C-\\'){S.close();done()}},draw:function(){S.draw(last.map(function(l){return l.trimEnd()}),R-1,C-1)},resize:tick};
  });
  P.queue(function(){say(last.map(function(l){return l.trimEnd()}));P.status(130,true)}); /* stopped by ^C: the graph stays on the terminal */
});

/* ---------- util-linux 2.41's scriptreplay and scriptlive: a session script recorded, played back by its timing file ---------- */
/* their options, as getopt_long takes them: {opts: [[letter, value]], ops}, or null after the message */
function ulOpts(z,W,short,longs){
  var r={opts:[],ops:[]},end=false;
  function bad(t){err(z+': '+t);err("Try '"+z+" --help' for more information.");st(1);return null}
  for(var i=0;i<W.length;i++){var x=W[i];
    if(end||x==='-'||x.charAt(0)!=='-'){r.ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if(/^--/.test(x)){
      var nm=x.slice(2).replace(/=.*/,''),L=Object.keys(longs),ex=L.filter(function(l){return l===nm}),c=ex.length?ex:L.filter(function(l){return l.indexOf(nm)===0});
      if(!c.length)return bad("unrecognized option '"+x.replace(/=.*/,'')+"'");
      if(c.length>1)return bad("option '"+x+"' is ambiguous; possibilities:"+c.map(function(l){return " '--"+l+"'"}).join(''));
      var spec=longs[c[0]],v;
      if(spec.charAt(1)===':'){v=/=/.test(x)?x.slice(x.indexOf('=')+1):W[++i];if(v===undefined)return bad("option '--"+c[0]+"' requires an argument")}
      else if(/=/.test(x))return bad("option '--"+c[0]+"' doesn't allow an argument");
      r.opts.push([spec.charAt(0),v,'--'+c[0]]);continue;
    }
    for(var j=1;j<x.length;j++){var ch=x.charAt(j),k=short.indexOf(ch);
      if(k<0||ch===':')return bad("invalid option -- '"+ch+"'");
      if(short.charAt(k+1)===':'){var w=j+1<x.length?x.slice(j+1):W[++i];if(w===undefined)return bad("option requires an argument -- '"+ch+"'");r.opts.push([ch,w,'-'+ch]);break}
      r.opts.push([ch,undefined,'-'+ch]);
    }
  }
  return r;
}
function numOr(z,s,what){ /* strtod as util-linux's getnum and strtotimeval_or_err take it */
  if(/^\s*[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?\s*$/i.test(s))return parseFloat(s);
  err(z+': '+what+": '"+s+"'");st(1);return null;
}
/* a timing file read as the replay code reads it (simple "delay size" lines, or typed "O|I delay size", "H|S delay name value"):
   the steps {type, delay (s), size, name, value}, and the line it gave up at, or the error */
function timing(u){
  var s=TD.decode(u),i=0,steps=[],line=0;
  if(!s.length)return {steps:steps};
  var multi=!/[0-9]/.test(s.charAt(0));
  function ws(){while(i<s.length&&/\s/.test(s.charAt(i)))i++}
  function num(){var m=/^[-+]?\d+/.exec(s.slice(i));if(!m)return null;i+=m[0].length;return +m[0]}
  function delay(){ws();var a=num();if(a===null)return null;if(s.charAt(i)!=='.')return null;i++;var m=/^\d{1,6}/.exec(s.slice(i));if(!m)return null;i+=m[0].length;return a+(+m[0].padEnd(6,'0'))/1e6}
  while(true){
    if(i>=s.length)return {steps:steps};
    line++;
    var t='O';
    if(multi){t=s.charAt(i++);ws();if(i>=s.length&&!/[OISH]/.test(t))return {steps:steps}}
    if(t==='O'||t==='I'){
      var d=delay();if(d===null){if(i>=s.length)return {steps:steps};return {steps:steps,bad:line}}
      ws();var z=num();if(z===null||s.charAt(i)!=='\n'){if(i>=s.length)return {steps:steps};return {steps:steps,bad:line}}
      i++;ws();steps.push({type:t,delay:d,size:z});
    }else if(t==='H'||t==='S'){
      var d2=delay();if(d2===null){if(i>=s.length)return {steps:steps};continue}
      ws();var m2=/^\S{1,128}/.exec(s.slice(i));if(!m2)continue;i+=m2[0].length;
      var e=s.indexOf('\n',i),v=s.slice(i,e<0?s.length:e);i=e<0?s.length:e+1;
      steps.push({type:t,delay:d2,name:m2[0],value:v});
    }else{ /* any other letter is a step of a stream nobody has: its delay is added to the next one's */
      var e2=s.indexOf('\n',i);i=e2<0?s.length:e2+1;
    }
  }
}
function cannot(z,f,why){err(z+': cannot open '+f+': '+why);st(1)}
var SR_LONG={'cr-mode':'c:','timing':'t:','log-timing':'T:','log-in':'I:','log-out':'O:','log-io':'B:','typescript':'s:','divisor':'d:','maxdelay':'m:','stream':'x:','summary':'S','version':'V','help':'h'};
prog('scriptreplay',function(W,n,w){
  var z='scriptreplay',g=ulOpts(z,W,'B:c:I:O:T:t:s:d:m:x:Vh',SR_LONG);if(!g)return;
  var tm=null,lout=null,lin=null,lio=null,divi=1,dopt=false,maxd=0,streams='',summary=false,seen={},crm='auto';
  for(var k=0;k<g.opts.length;k++){var o=g.opts[k],c=o[0],v=o[1];
    if(c==='O'||c==='s'){var other=c==='O'?'s':'O';if(seen[other]){err(z+': mutually exclusive arguments: --log-out --typescript');st(1);return}seen[c]=1}
    if(c==='c'){if(!/^(auto|never|always)$/.test(v)){err(z+": unsupported mode name: '"+v+"'");st(1);return}crm=v}
    else if(c==='t'||c==='T')tm=v;else if(c==='O'||c==='s')lout=v;else if(c==='I')lin=v;else if(c==='B')lio=v;
    else if(c==='d'){dopt=true;divi=numOr(z,v,'failed to parse number');if(divi===null)return}
    else if(c==='m'){maxd=numOr(z,v,'failed to parse maximal delay argument');if(maxd===null)return}
    else if(c==='x'){var X={'in':'I',out:'O',signal:'S',info:'H'}[v];if(!X){err(z+": unsupported stream name: '"+v+"'");st(1);return}if(streams.indexOf(X)<0)streams+=X}
    else if(c==='S')summary=true;
    else if(c==='V'){P.typeLine('scriptreplay from util-linux 2.41.5');return}
    else if(c==='h'){first('scriptreplay',['--help']);return}
  }
  var A=g.ops,idx=0;
  if(summary)streams='H';
  if(!tm&&idx<A.length)tm=A[idx++];
  if(!lout&&!summary&&!lin&&!lio)lout=idx<A.length?A[idx++]:'typescript';
  if(!dopt&&idx<A.length){divi=numOr(z,A[idx],'failed to parse number');if(divi===null)return}
  if(!tm){err(z+': timing file not specified');st(1);return}
  if(!(lout||lin||lio)&&!summary){err(z+': data log file not specified');st(1);return}
  var T=readOr(tm);if(T.why){cannot(z,tm,T.why);return}
  var logs=[];
  function assoc(str,f){var r=readOr(f);if(r.why){cannot(z,f,r.why);return false}var u=r.u,nl=u.indexOf(10);logs.push({streams:str,name:f,u:u,at:nl<0?u.length:nl+1});return true}
  if(lout&&!assoc('O',lout))return;if(lin&&!assoc('I',lin))return;if(lio&&!assoc('IO',lio))return;
  if(!streams)streams=lout||lio?'O':lin?'I':'';
  var tmr=timing(T.u),hdr=!/^[0-9]/.test(TD.decode(T.u.subarray(0,1)));
  play(z,tmr,logs,streams,divi,maxd,summary,hdr,tm,null,crm);
});
/* the steps of the wanted streams written out as their delays come round (the delays of the others added on); then a newline */
function play(z,tmr,logs,streams,divi,maxd,summary,multi,tmName,each,crmode){
  var extra=0,steps=tmr.steps;
  function logFor(t){if(multi&&(t==='S'||t==='H'))return {timing:true};for(var i=0;i<logs.length;i++)if(logs[i].streams.indexOf(t)>=0)return logs[i];return null}
  steps.forEach(function(sp){
    var lg=logFor(sp.type);
    if(!lg){extra+=sp.delay;return}
    if(streams.indexOf(sp.type)<0){if(!lg.timing)lg.at+=sp.size;extra+=sp.delay;return}
    var d=(sp.delay+extra)/(divi||1);extra=0;if(maxd&&d>maxd)d=maxd;if(d<0.0001||summary)d=0;
    if(d)P.queue(function(){return P.sleep(d*1000)});
    if(sp.type==='H'||sp.type==='S'){P.queue(function(){P.typeLine(sp.type==='H'?sp.name.padStart(10)+': '+sp.value:sp.name+' '+sp.value)});return}
    var data=lg.u.subarray(lg.at,lg.at+sp.size);lg.at+=sp.size; /* what the log has of it: a short log just ends there */
    if(!data.length)return;
    if(crmode==='always'||crmode!=='never'&&sp.type==='I')data=data.map(function(b){return b===13?10:b});
    P.queue(function(){(each||write)(data,sp.type)});
  });
  P.queue(function(){
    if(tmr.bad){err(z+': '+tmName+': line '+tmr.bad+': timing file error: Resource temporarily unavailable');P.status(1);return}
    P.typeLine('');P.status(0);
  });
}
var PART=''; /* what was written out with no newline yet: the line the next write goes on with */
function write(u){
  var s=TD.decode(u).replace(/\r\n/g,'\n').replace(/\r/g,'').replace(/\u001b\[[0-9;?]*[A-Za-z]|\u001b[()][0-9A-B]|\u001b[=>78]|\u001b\][^\u0007]*\u0007/g,''); /* this terminal keeps no colours */
  var L=s.split('\n');
  L.forEach(function(l,i){if(i<L.length-1)P.typeLine(l,undefined,undefined,{open:false});else if(l)P.typeLine(l,undefined,undefined,{open:true})});
}
var SL_LONG={'timing':'t:','log-timing':'T:','log-in':'I:','log-io':'B:','divisor':'d:','maxdelay':'m:','version':'V','help':'h'};
prog('scriptlive',function(W,n,w){
  var z='scriptlive',g=ulOpts(z,W,'B:I:T:t:d:m:Vh',SL_LONG);if(!g)return;
  var tm=null,lin=null,divi=1,dopt=false,maxd=0;
  for(var k=0;k<g.opts.length;k++){var o=g.opts[k],c=o[0],v=o[1];
    if(c==='t'||c==='T')tm=v;else if(c==='I'||c==='B')lin=v;
    else if(c==='d'){dopt=true;divi=numOr(z,v,'failed to parse number');if(divi===null)return}
    else if(c==='m'){maxd=numOr(z,v,'failed to parse maximal delay argument');if(maxd===null)return}
    else if(c==='V'){P.typeLine('scriptlive from util-linux 2.41.5');return}
    else if(c==='h'){first('scriptlive',['--help']);return}
  }
  var A=g.ops,idx=0;
  if(!tm&&idx<A.length)tm=A[idx++];
  if(!lin&&idx<A.length)lin=A[idx++];
  if(!dopt&&idx<A.length){divi=numOr(z,A[idx],'failed to parse number');if(divi===null)return}
  if(!tm){err(z+': timing file not specified');st(1);return}
  if(!lin){err(z+': stdin typescript file not specified');st(1);return}
  var T=readOr(tm);if(T.why){cannot(z,tm,T.why);return}
  var r=readOr(lin);if(r.why){cannot(z,lin,r.why);return}
  var nl=r.u.indexOf(10),logs=[{streams:'I',name:lin,u:r.u,at:nl<0?r.u.length:nl+1}];
  var sh=P.env.SHELL||'/bin/sh';
  say(['>>> '+z+': Starting your typescript execution by '+sh+'.']);
  /* the shell started for it is an interactive one: its prompt, then each line the input brings, typed at it, and what it does */
  var buf='';
  function ps(){var c=P.st.cwd,h=P.st.home;if(c===h||c.indexOf(h+'/')===0)c='~'+c.slice(h.length);return P.st.user+'@'+P.st.hostname+':'+c+'$ '}
  P.queue(function(){P.typeLine(ps(),undefined,undefined,{open:true})});
  play(z,timing(T.u),logs,'I',divi,maxd,false,!/^[0-9]/.test(TD.decode(T.u.subarray(0,1))),tm,function(u){
    buf+=TD.decode(u).replace(/\r/g,'\n');
    var L=buf.split('\n');buf=L.pop();
    L.forEach(function(l){P.queue(function(){P.typeLine(l)});if(/^\s*exit(\s|$)/.test(l))return;P.exec(l);P.queue(function(){P.typeLine(ps(),undefined,undefined,{open:true})})});
  });
  P.queue(function(){P.typeLine('');P.typeLine('>>> '+z+': done.');P.status(0)});
});

/* ---------- glibc 2.41's tzselect (the tz project's script, as Debian ships it): asks for a place, and prints its TZ value ---------- */
/* the tables it reads from /usr/share/zoneinfo (tzdata 2026f): zone1970.tab, iso3166.tab and zonenow.tab, their comments left out */
var TZ1970="AD\t+4230+00131\tEurope/Andorra\nAE,OM,RE,SC,TF\t+2518+05518\tAsia/Dubai\tCrozet\nAF\t+3431+06912\tAsia/Kabul\nAL\t+4120+01950\tEurope/Tirane\nAM\t+4011+04430\tAsia/Yerevan\nAQ\t-6617+11031\tAntarctica/Casey\tCasey\nAQ\t-6835+07758\tAntarctica/Davis\tDavis\nAQ\t-6736+06253\tAntarctica/Mawson\tMawson\nAQ\t-6448-06406\tAntarctica/Palmer\tPalmer\nAQ\t-6734-06808\tAntarctica/Rothera\tRothera\nAQ\t-720041+0023206\tAntarctica/Troll\tTroll\nAQ\t-7824+10654\tAntarctica/Vostok\tVostok\nAR\t-3436-05827\tAmerica/Argentina/Buenos_Aires\tBuenos Aires (BA, CF)\nAR\t-3124-06411\tAmerica/Argentina/Cordoba\tmost areas: CB, CC, CN, ER, FM, MN, SE, SF\nAR\t-2447-06525\tAmerica/Argentina/Salta\tSalta (SA, LP, NQ, RN)\nAR\t-2411-06518\tAmerica/Argentina/Jujuy\tJujuy (JY)\nAR\t-2649-06513\tAmerica/Argentina/Tucuman\tTucumán (TM)\nAR\t-2828-06547\tAmerica/Argentina/Catamarca\tCatamarca (CT), Chubut (CH)\nAR\t-2926-06651\tAmerica/Argentina/La_Rioja\tLa Rioja (LR)\nAR\t-3132-06831\tAmerica/Argentina/San_Juan\tSan Juan (SJ)\nAR\t-3253-06849\tAmerica/Argentina/Mendoza\tMendoza (MZ)\nAR\t-3319-06621\tAmerica/Argentina/San_Luis\tSan Luis (SL)\nAR\t-5138-06913\tAmerica/Argentina/Rio_Gallegos\tSanta Cruz (SC)\nAR\t-5448-06818\tAmerica/Argentina/Ushuaia\tTierra del Fuego (TF)\nAS,UM\t-1416-17042\tPacific/Pago_Pago\tMidway\nAT\t+4813+01620\tEurope/Vienna\nAU\t-3133+15905\tAustralia/Lord_Howe\tLord Howe Island\nAU\t-5430+15857\tAntarctica/Macquarie\tMacquarie Island\nAU\t-4253+14719\tAustralia/Hobart\tTasmania\nAU\t-3749+14458\tAustralia/Melbourne\tVictoria\nAU\t-3352+15113\tAustralia/Sydney\tNew South Wales (most areas)\nAU\t-3157+14127\tAustralia/Broken_Hill\tNew South Wales (Yancowinna)\nAU\t-2728+15302\tAustralia/Brisbane\tQueensland (most areas)\nAU\t-2016+14900\tAustralia/Lindeman\tQueensland (Whitsunday Islands)\nAU\t-3455+13835\tAustralia/Adelaide\tSouth Australia\nAU\t-1228+13050\tAustralia/Darwin\tNorthern Territory\nAU\t-3157+11551\tAustralia/Perth\tWestern Australia (most areas)\nAU\t-3143+12852\tAustralia/Eucla\tWestern Australia (Eucla)\nAZ\t+4023+04951\tAsia/Baku\nBB\t+1306-05937\tAmerica/Barbados\nBD\t+2343+09025\tAsia/Dhaka\nBE,LU,NL\t+5050+00420\tEurope/Brussels\nBG\t+4241+02319\tEurope/Sofia\nBM\t+3217-06446\tAtlantic/Bermuda\nBO\t-1630-06809\tAmerica/La_Paz\nBR\t-0351-03225\tAmerica/Noronha\tAtlantic islands\nBR\t-0127-04829\tAmerica/Belem\tPará (east), Amapá\nBR\t-0343-03830\tAmerica/Fortaleza\tBrazil (northeast: MA, PI, CE, RN, PB)\nBR\t-0803-03454\tAmerica/Recife\tPernambuco\nBR\t-0712-04812\tAmerica/Araguaina\tTocantins\nBR\t-0940-03543\tAmerica/Maceio\tAlagoas, Sergipe\nBR\t-1259-03831\tAmerica/Bahia\tBahia\nBR\t-2332-04637\tAmerica/Sao_Paulo\tBrazil (southeast: GO, DF, MG, ES, RJ, SP, PR, SC, RS)\nBR\t-2027-05437\tAmerica/Campo_Grande\tMato Grosso do Sul\nBR\t-1535-05605\tAmerica/Cuiaba\tMato Grosso\nBR\t-0226-05452\tAmerica/Santarem\tPará (west)\nBR\t-0846-06354\tAmerica/Porto_Velho\tRondônia\nBR\t+0249-06040\tAmerica/Boa_Vista\tRoraima\nBR\t-0308-06001\tAmerica/Manaus\tAmazonas (east)\nBR\t-0640-06952\tAmerica/Eirunepe\tAmazonas (west)\nBR\t-0958-06748\tAmerica/Rio_Branco\tAcre\nBT\t+2728+08939\tAsia/Thimphu\nBY\t+5354+02734\tEurope/Minsk\nBZ\t+1730-08812\tAmerica/Belize\nCA\t+4734-05243\tAmerica/St_Johns\tNewfoundland, Labrador (SE)\nCA\t+4439-06336\tAmerica/Halifax\tAtlantic - NS (most areas), PE\nCA\t+4612-05957\tAmerica/Glace_Bay\tAtlantic - NS (Cape Breton)\nCA\t+4606-06447\tAmerica/Moncton\tAtlantic - New Brunswick\nCA\t+5320-06025\tAmerica/Goose_Bay\tAtlantic - Labrador (most areas)\nCA,BS\t+4339-07923\tAmerica/Toronto\tEastern - ON & QC (most areas)\nCA\t+6344-06828\tAmerica/Iqaluit\tEastern - NU (most areas)\nCA\t+4953-09709\tAmerica/Winnipeg\tEST - Manitoba, ON (northwest)\nCA\t+744144-0944945\tAmerica/Resolute\tCentral - NU (Resolute)\nCA\t+624900-0920459\tAmerica/Rankin_Inlet\tCentral - NU (central)\nCA\t+5024-10439\tAmerica/Regina\tCST - SK (most areas)\nCA\t+5017-10750\tAmerica/Swift_Current\tCST - SK (midwest)\nCA\t+5333-11328\tAmerica/Edmonton\tCST - AB, BC(E), NT(E), SK(W)\nCA\t+690650-1050310\tAmerica/Cambridge_Bay\tMountain - NU (west)\nCA\t+682059-1334300\tAmerica/Inuvik\tCST - NT (west)\nCA\t+4916-12307\tAmerica/Vancouver\tMST - BC (most areas)\nCA\t+5546-12014\tAmerica/Dawson_Creek\tMST - BC (Dawson Cr, Ft St John)\nCA\t+5848-12242\tAmerica/Fort_Nelson\tMST - BC (Ft Nelson)\nCA\t+6043-13503\tAmerica/Whitehorse\tMST - Yukon (east)\nCA\t+6404-13925\tAmerica/Dawson\tMST - Yukon (west)\nCH,DE,LI\t+4723+00832\tEurope/Zurich\tBüsingen\nCI,BF,GH,GM,GN,IS,ML,MR,SH,SL,SN,TG\t+0519-00402\tAfrica/Abidjan\nCK\t-2114-15946\tPacific/Rarotonga\nCL\t-3327-07040\tAmerica/Santiago\tmost of Chile\nCL\t-4534-07204\tAmerica/Coyhaique\tAysén Region\nCL\t-5309-07055\tAmerica/Punta_Arenas\tMagallanes Region\nCL\t-2709-10926\tPacific/Easter\tEaster Island\nCN\t+3114+12128\tAsia/Shanghai\tBeijing Time\nCN\t+4348+08735\tAsia/Urumqi\tXinjiang Time\nCO\t+0436-07405\tAmerica/Bogota\nCR\t+0956-08405\tAmerica/Costa_Rica\nCU\t+2308-08222\tAmerica/Havana\nCV\t+1455-02331\tAtlantic/Cape_Verde\nCY\t+3510+03322\tAsia/Nicosia\tmost of Cyprus\nCY\t+3507+03357\tAsia/Famagusta\tNorthern Cyprus\nCZ,SK\t+5005+01426\tEurope/Prague\nDE,DK,NO,SE,SJ\t+5230+01322\tEurope/Berlin\tmost of Germany\nDO\t+1828-06954\tAmerica/Santo_Domingo\nDZ\t+3647+00303\tAfrica/Algiers\nEC\t-0210-07950\tAmerica/Guayaquil\tEcuador (mainland)\nEC\t-0054-08936\tPacific/Galapagos\tGalápagos Islands\nEE\t+5925+02445\tEurope/Tallinn\nEG\t+3003+03115\tAfrica/Cairo\nEH\t+2709-01312\tAfrica/El_Aaiun\nES\t+4024-00341\tEurope/Madrid\tSpain (mainland)\nES\t+3553-00519\tAfrica/Ceuta\tCeuta, Melilla\nES\t+2806-01524\tAtlantic/Canary\tCanary Islands\nFI,AX\t+6010+02458\tEurope/Helsinki\nFJ\t-1808+17825\tPacific/Fiji\nFK\t-5142-05751\tAtlantic/Stanley\nFM\t+0519+16259\tPacific/Kosrae\tKosrae\nFO\t+6201-00646\tAtlantic/Faroe\nFR,MC\t+4852+00220\tEurope/Paris\nGB,GG,IM,JE\t+513030-0000731\tEurope/London\nGE\t+4143+04449\tAsia/Tbilisi\nGF\t+0456-05220\tAmerica/Cayenne\nGI\t+3608-00521\tEurope/Gibraltar\nGL\t+6411-05144\tAmerica/Nuuk\tmost of Greenland\nGL\t+7646-01840\tAmerica/Danmarkshavn\tNational Park (east coast)\nGL\t+7029-02158\tAmerica/Scoresbysund\tScoresbysund/Ittoqqortoormiit\nGL\t+7634-06847\tAmerica/Thule\tThule/Pituffik\nGR\t+3758+02343\tEurope/Athens\nGS\t-5416-03632\tAtlantic/South_Georgia\nGT\t+1438-09031\tAmerica/Guatemala\nGU,MP\t+1328+14445\tPacific/Guam\nGW\t+1151-01535\tAfrica/Bissau\nGY\t+0648-05810\tAmerica/Guyana\nHK\t+2217+11409\tAsia/Hong_Kong\nHN\t+1406-08713\tAmerica/Tegucigalpa\nHT\t+1832-07220\tAmerica/Port-au-Prince\nHU\t+4730+01905\tEurope/Budapest\nID\t-0610+10648\tAsia/Jakarta\tJava, Sumatra\nID\t-0002+10920\tAsia/Pontianak\tBorneo (west, central)\nID\t-0507+11924\tAsia/Makassar\tBorneo (east, south), Sulawesi/Celebes, Bali, Nusa Tengarra, Timor (west)\nID\t-0232+14042\tAsia/Jayapura\tNew Guinea (West Papua / Irian Jaya), Malukus/Moluccas\nIE\t+5320-00615\tEurope/Dublin\nIL\t+314650+0351326\tAsia/Jerusalem\nIN\t+2232+08822\tAsia/Kolkata\nIO\t-0720+07225\tIndian/Chagos\nIQ\t+3321+04425\tAsia/Baghdad\nIR\t+3540+05126\tAsia/Tehran\nIT,SM,VA\t+4154+01229\tEurope/Rome\nJM\t+175805-0764736\tAmerica/Jamaica\nJO\t+3157+03556\tAsia/Amman\nJP,AU\t+353916+1394441\tAsia/Tokyo\tEyre Bird Observatory\nKE,DJ,ER,ET,KM,MG,SO,TZ,UG,YT\t-0117+03649\tAfrica/Nairobi\nKG\t+4254+07436\tAsia/Bishkek\nKI,MH,TV,UM,WF\t+0125+17300\tPacific/Tarawa\tGilberts, Marshalls, Wake\nKI\t-0247-17143\tPacific/Kanton\tPhoenix Islands\nKI\t+0152-15720\tPacific/Kiritimati\tLine Islands\nKP\t+3901+12545\tAsia/Pyongyang\nKR\t+3733+12658\tAsia/Seoul\nKZ\t+4315+07657\tAsia/Almaty\tmost of Kazakhstan\nKZ\t+4448+06528\tAsia/Qyzylorda\tQyzylorda/Kyzylorda/Kzyl-Orda\nKZ\t+5312+06337\tAsia/Qostanay\tQostanay/Kostanay/Kustanay\nKZ\t+5017+05710\tAsia/Aqtobe\tAqtöbe/Aktobe\nKZ\t+4431+05016\tAsia/Aqtau\tMangghystaū/Mankistau\nKZ\t+4707+05156\tAsia/Atyrau\tAtyraū/Atirau/Gur’yev\nKZ\t+5113+05121\tAsia/Oral\tWest Kazakhstan\nLB\t+3353+03530\tAsia/Beirut\nLK\t+0656+07951\tAsia/Colombo\nLR\t+0618-01047\tAfrica/Monrovia\nLT\t+5441+02519\tEurope/Vilnius\nLV\t+5657+02406\tEurope/Riga\nLY\t+3254+01311\tAfrica/Tripoli\nMA\t+3339-00735\tAfrica/Casablanca\nMD\t+4700+02850\tEurope/Chisinau\nMH\t+0905+16720\tPacific/Kwajalein\tKwajalein\nMM,CC\t+1647+09610\tAsia/Yangon\nMN\t+4755+10653\tAsia/Ulaanbaatar\tmost of Mongolia\nMN\t+4801+09139\tAsia/Hovd\tBayan-Ölgii, Hovd, Uvs\nMO\t+221150+1133230\tAsia/Macau\nMQ\t+1436-06105\tAmerica/Martinique\nMT\t+3554+01431\tEurope/Malta\nMU\t-2010+05730\tIndian/Mauritius\nMV,TF\t+0410+07330\tIndian/Maldives\tKerguelen, St Paul I, Amsterdam I\nMX\t+1924-09909\tAmerica/Mexico_City\tCentral Mexico\nMX\t+2105-08646\tAmerica/Cancun\tQuintana Roo\nMX\t+2058-08937\tAmerica/Merida\tCampeche, Yucatán\nMX\t+2540-10019\tAmerica/Monterrey\tDurango; Coahuila, Nuevo León, Tamaulipas (most areas)\nMX\t+2550-09730\tAmerica/Matamoros\tCoahuila, Nuevo León, Tamaulipas (US border)\nMX\t+2838-10605\tAmerica/Chihuahua\tChihuahua (most areas)\nMX\t+3144-10629\tAmerica/Ciudad_Juarez\tChihuahua (US border - west)\nMX\t+2934-10425\tAmerica/Ojinaga\tChihuahua (US border - east)\nMX\t+2313-10625\tAmerica/Mazatlan\tBaja California Sur, Nayarit (most areas), Sinaloa\nMX\t+2048-10515\tAmerica/Bahia_Banderas\tBahía de Banderas\nMX\t+2904-11058\tAmerica/Hermosillo\tSonora\nMX\t+3232-11701\tAmerica/Tijuana\tBaja California\nMY,BN\t+0133+11020\tAsia/Kuching\tSabah, Sarawak\nMZ,BI,BW,CD,MW,RW,ZM,ZW\t-2558+03235\tAfrica/Maputo\tCentral Africa Time\nNA\t-2234+01706\tAfrica/Windhoek\nNC\t-2216+16627\tPacific/Noumea\nNF\t-2903+16758\tPacific/Norfolk\nNG,AO,BJ,CD,CF,CG,CM,GA,GQ,NE\t+0627+00324\tAfrica/Lagos\tWest Africa Time\nNI\t+1209-08617\tAmerica/Managua\nNP\t+2743+08519\tAsia/Kathmandu\nNR\t-0031+16655\tPacific/Nauru\nNU\t-1901-16955\tPacific/Niue\nNZ,AQ\t-3652+17446\tPacific/Auckland\tNew Zealand time\nNZ\t-4357-17633\tPacific/Chatham\tChatham Islands\nPA,CA,KY\t+0858-07932\tAmerica/Panama\tEST - ON (Atikokan), NU (Coral H)\nPE\t-1203-07703\tAmerica/Lima\nPF\t-1732-14934\tPacific/Tahiti\tSociety Islands\nPF\t-0900-13930\tPacific/Marquesas\tMarquesas Islands\nPF\t-2308-13457\tPacific/Gambier\tGambier Islands\nPG,AQ,FM\t-0930+14710\tPacific/Port_Moresby\tPapua New Guinea (most areas), Chuuk, Yap, Dumont d’Urville\nPG\t-0613+15534\tPacific/Bougainville\tBougainville\nPH\t+143512+1205804\tAsia/Manila\nPK\t+2452+06703\tAsia/Karachi\nPL\t+5215+02100\tEurope/Warsaw\nPM\t+4703-05620\tAmerica/Miquelon\nPN\t-2504-13005\tPacific/Pitcairn\nPR,AG,CA,AI,AW,BL,BQ,CW,DM,GD,GP,KN,LC,MF,MS,SX,TT,VC,VG,VI\t+182806-0660622\tAmerica/Puerto_Rico\tAST - QC (Lower North Shore)\nPS\t+3130+03428\tAsia/Gaza\tGaza Strip\nPS\t+313200+0350542\tAsia/Hebron\tWest Bank\nPT\t+3843-00908\tEurope/Lisbon\tPortugal (mainland)\nPT\t+3238-01654\tAtlantic/Madeira\tMadeira Islands\nPT\t+3744-02540\tAtlantic/Azores\tAzores\nPW\t+0720+13429\tPacific/Palau\nPY\t-2516-05740\tAmerica/Asuncion\nQA,BH\t+2517+05132\tAsia/Qatar\nRO\t+4426+02606\tEurope/Bucharest\nRS,BA,HR,ME,MK,SI\t+4450+02030\tEurope/Belgrade\nRU\t+5443+02030\tEurope/Kaliningrad\tMSK-01 - Kaliningrad\nRU\t+554521+0373704\tEurope/Moscow\tMSK+00 - Moscow area\nRU,UA\t+4457+03406\tEurope/Simferopol\tCrimea\nRU\t+5836+04939\tEurope/Kirov\tMSK+00 - Kirov\nRU\t+4844+04425\tEurope/Volgograd\tMSK+00 - Volgograd\nRU\t+4621+04803\tEurope/Astrakhan\tMSK+01 - Astrakhan\nRU\t+5134+04602\tEurope/Saratov\tMSK+01 - Saratov\nRU\t+5420+04824\tEurope/Ulyanovsk\tMSK+01 - Ulyanovsk\nRU\t+5312+05009\tEurope/Samara\tMSK+01 - Samara, Udmurtia\nRU\t+5651+06036\tAsia/Yekaterinburg\tMSK+02 - Urals\nRU\t+5500+07324\tAsia/Omsk\tMSK+03 - Omsk\nRU\t+5502+08255\tAsia/Novosibirsk\tMSK+04 - Novosibirsk\nRU\t+5322+08345\tAsia/Barnaul\tMSK+04 - Altai\nRU\t+5630+08458\tAsia/Tomsk\tMSK+04 - Tomsk\nRU\t+5345+08707\tAsia/Novokuznetsk\tMSK+04 - Kemerovo\nRU\t+5601+09250\tAsia/Krasnoyarsk\tMSK+04 - Krasnoyarsk area\nRU\t+5216+10420\tAsia/Irkutsk\tMSK+05 - Irkutsk, Buryatia\nRU\t+5203+11328\tAsia/Chita\tMSK+06 - Zabaykalsky\nRU\t+6200+12940\tAsia/Yakutsk\tMSK+06 - Lena River\nRU\t+623923+1353314\tAsia/Khandyga\tMSK+06 - Tomponsky, Ust-Maysky\nRU\t+4310+13156\tAsia/Vladivostok\tMSK+07 - Amur River\nRU\t+643337+1431336\tAsia/Ust-Nera\tMSK+07 - Oymyakonsky\nRU\t+5934+15048\tAsia/Magadan\tMSK+08 - Magadan\nRU\t+4658+14242\tAsia/Sakhalin\tMSK+08 - Sakhalin Island\nRU\t+6728+15343\tAsia/Srednekolymsk\tMSK+08 - Sakha (E), N Kuril Is\nRU\t+5301+15839\tAsia/Kamchatka\tMSK+09 - Kamchatka\nRU\t+6445+17729\tAsia/Anadyr\tMSK+09 - Bering Sea\nSA,AQ,KW,YE\t+2438+04643\tAsia/Riyadh\tSyowa\nSB,FM\t-0932+16012\tPacific/Guadalcanal\tPohnpei\nSD\t+1536+03232\tAfrica/Khartoum\nSG,AQ,MY\t+0117+10351\tAsia/Singapore\tpeninsular Malaysia, Concordia\nSR\t+0550-05510\tAmerica/Paramaribo\nSS\t+0451+03137\tAfrica/Juba\nST\t+0020+00644\tAfrica/Sao_Tome\nSV\t+1342-08912\tAmerica/El_Salvador\nSY\t+3330+03618\tAsia/Damascus\nTC\t+2128-07108\tAmerica/Grand_Turk\nTD\t+1207+01503\tAfrica/Ndjamena\nTH,CX,KH,LA,VN\t+1345+10031\tAsia/Bangkok\tnorth Vietnam\nTJ\t+3835+06848\tAsia/Dushanbe\nTK\t-0922-17114\tPacific/Fakaofo\nTL\t-0833+12535\tAsia/Dili\nTM\t+3757+05823\tAsia/Ashgabat\nTN\t+3648+01011\tAfrica/Tunis\nTO\t-210800-1751200\tPacific/Tongatapu\nTR\t+4101+02858\tEurope/Istanbul\nTW\t+2503+12130\tAsia/Taipei\nUA\t+5026+03031\tEurope/Kyiv\tmost of Ukraine\nUS\t+404251-0740023\tAmerica/New_York\tEastern (most areas)\nUS\t+421953-0830245\tAmerica/Detroit\tEastern - MI (most areas)\nUS\t+381515-0854534\tAmerica/Kentucky/Louisville\tEastern - KY (Louisville area)\nUS\t+364947-0845057\tAmerica/Kentucky/Monticello\tEastern - KY (Wayne)\nUS\t+394606-0860929\tAmerica/Indiana/Indianapolis\tEastern - IN (most areas)\nUS\t+384038-0873143\tAmerica/Indiana/Vincennes\tEastern - IN (Da, Du, K, Mn)\nUS\t+410305-0863611\tAmerica/Indiana/Winamac\tEastern - IN (Pulaski)\nUS\t+382232-0862041\tAmerica/Indiana/Marengo\tEastern - IN (Crawford)\nUS\t+382931-0871643\tAmerica/Indiana/Petersburg\tEastern - IN (Pike)\nUS\t+384452-0850402\tAmerica/Indiana/Vevay\tEastern - IN (Switzerland)\nUS\t+415100-0873900\tAmerica/Chicago\tCentral (most areas)\nUS\t+375711-0864541\tAmerica/Indiana/Tell_City\tCentral - IN (Perry)\nUS\t+411745-0863730\tAmerica/Indiana/Knox\tCentral - IN (Starke)\nUS\t+450628-0873651\tAmerica/Menominee\tCentral - MI (Wisconsin border)\nUS\t+470659-1011757\tAmerica/North_Dakota/Center\tCentral - ND (Oliver)\nUS\t+465042-1012439\tAmerica/North_Dakota/New_Salem\tCentral - ND (Morton rural)\nUS\t+471551-1014640\tAmerica/North_Dakota/Beulah\tCentral - ND (Mercer)\nUS\t+394421-1045903\tAmerica/Denver\tMountain (most areas)\nUS\t+433649-1161209\tAmerica/Boise\tMountain - ID (south), OR (east)\nUS,CA\t+332654-1120424\tAmerica/Phoenix\tMST - AZ (most areas), Creston BC\nUS\t+340308-1181434\tAmerica/Los_Angeles\tPacific\nUS\t+611305-1495401\tAmerica/Anchorage\tAlaska (most areas)\nUS\t+581807-1342511\tAmerica/Juneau\tAlaska - Juneau area\nUS\t+571035-1351807\tAmerica/Sitka\tAlaska - Sitka area\nUS\t+550737-1313435\tAmerica/Metlakatla\tAlaska - Annette Island\nUS\t+593249-1394338\tAmerica/Yakutat\tAlaska - Yakutat\nUS\t+643004-1652423\tAmerica/Nome\tAlaska (west)\nUS\t+515248-1763929\tAmerica/Adak\tAlaska - western Aleutians\nUS\t+211825-1575130\tPacific/Honolulu\tHawaii\nUY\t-345433-0561245\tAmerica/Montevideo\nUZ\t+3940+06648\tAsia/Samarkand\tUzbekistan (west)\nUZ\t+4120+06918\tAsia/Tashkent\tUzbekistan (east)\nVE\t+1030-06656\tAmerica/Caracas\nVN\t+1045+10640\tAsia/Ho_Chi_Minh\tsouth Vietnam\nVU\t-1740+16825\tPacific/Efate\nWS\t-1350-17144\tPacific/Apia\nZA,LS,SZ\t-2615+02800\tAfrica/Johannesburg\n#@AQ\tAntarctica/\n#@IS,SH\tAtlantic/\n#@CY,TR\tAsia/,Europe/\n#@SJ\tArctic/\n#@CC,CX,KM,MG,YT\tIndian/",
  TZISO="AD\tAndorra\nAE\tUnited Arab Emirates\nAF\tAfghanistan\nAG\tAntigua & Barbuda\nAI\tAnguilla\nAL\tAlbania\nAM\tArmenia\nAO\tAngola\nAQ\tAntarctica\nAR\tArgentina\nAS\tSamoa (American)\nAT\tAustria\nAU\tAustralia\nAW\tAruba\nAX\tÅland Islands\nAZ\tAzerbaijan\nBA\tBosnia & Herzegovina\nBB\tBarbados\nBD\tBangladesh\nBE\tBelgium\nBF\tBurkina Faso\nBG\tBulgaria\nBH\tBahrain\nBI\tBurundi\nBJ\tBenin\nBL\tSt Barthelemy\nBM\tBermuda\nBN\tBrunei\nBO\tBolivia\nBQ\tCaribbean NL\nBR\tBrazil\nBS\tBahamas\nBT\tBhutan\nBV\tBouvet Island\nBW\tBotswana\nBY\tBelarus\nBZ\tBelize\nCA\tCanada\nCC\tCocos (Keeling) Islands\nCD\tCongo (Dem. Rep.)\nCF\tCentral African Rep.\nCG\tCongo (Rep.)\nCH\tSwitzerland\nCI\tCôte d’Ivoire\nCK\tCook Islands\nCL\tChile\nCM\tCameroon\nCN\tChina\nCO\tColombia\nCR\tCosta Rica\nCU\tCuba\nCV\tCape Verde\nCW\tCuraçao\nCX\tChristmas Island\nCY\tCyprus\nCZ\tCzech Republic\nDE\tGermany\nDJ\tDjibouti\nDK\tDenmark\nDM\tDominica\nDO\tDominican Republic\nDZ\tAlgeria\nEC\tEcuador\nEE\tEstonia\nEG\tEgypt\nEH\tWestern Sahara\nER\tEritrea\nES\tSpain\nET\tEthiopia\nFI\tFinland\nFJ\tFiji\nFK\tFalkland Islands\nFM\tMicronesia\nFO\tFaroe Islands\nFR\tFrance\nGA\tGabon\nGB\tBritain (UK)\nGD\tGrenada\nGE\tGeorgia\nGF\tFrench Guiana\nGG\tGuernsey\nGH\tGhana\nGI\tGibraltar\nGL\tGreenland\nGM\tGambia\nGN\tGuinea\nGP\tGuadeloupe\nGQ\tEquatorial Guinea\nGR\tGreece\nGS\tSouth Georgia & the South Sandwich Islands\nGT\tGuatemala\nGU\tGuam\nGW\tGuinea-Bissau\nGY\tGuyana\nHK\tHong Kong\nHM\tHeard Island & McDonald Islands\nHN\tHonduras\nHR\tCroatia\nHT\tHaiti\nHU\tHungary\nID\tIndonesia\nIE\tIreland\nIL\tIsrael\nIM\tIsle of Man\nIN\tIndia\nIO\tBritish Indian Ocean Territory\nIQ\tIraq\nIR\tIran\nIS\tIceland\nIT\tItaly\nJE\tJersey\nJM\tJamaica\nJO\tJordan\nJP\tJapan\nKE\tKenya\nKG\tKyrgyzstan\nKH\tCambodia\nKI\tKiribati\nKM\tComoros\nKN\tSt Kitts & Nevis\nKP\tKorea (North)\nKR\tKorea (South)\nKW\tKuwait\nKY\tCayman Islands\nKZ\tKazakhstan\nLA\tLaos\nLB\tLebanon\nLC\tSt Lucia\nLI\tLiechtenstein\nLK\tSri Lanka\nLR\tLiberia\nLS\tLesotho\nLT\tLithuania\nLU\tLuxembourg\nLV\tLatvia\nLY\tLibya\nMA\tMorocco\nMC\tMonaco\nMD\tMoldova\nME\tMontenegro\nMF\tSt Martin (French)\nMG\tMadagascar\nMH\tMarshall Islands\nMK\tNorth Macedonia\nML\tMali\nMM\tMyanmar (Burma)\nMN\tMongolia\nMO\tMacau\nMP\tNorthern Mariana Islands\nMQ\tMartinique\nMR\tMauritania\nMS\tMontserrat\nMT\tMalta\nMU\tMauritius\nMV\tMaldives\nMW\tMalawi\nMX\tMexico\nMY\tMalaysia\nMZ\tMozambique\nNA\tNamibia\nNC\tNew Caledonia\nNE\tNiger\nNF\tNorfolk Island\nNG\tNigeria\nNI\tNicaragua\nNL\tNetherlands\nNO\tNorway\nNP\tNepal\nNR\tNauru\nNU\tNiue\nNZ\tNew Zealand\nOM\tOman\nPA\tPanama\nPE\tPeru\nPF\tFrench Polynesia\nPG\tPapua New Guinea\nPH\tPhilippines\nPK\tPakistan\nPL\tPoland\nPM\tSt Pierre & Miquelon\nPN\tPitcairn\nPR\tPuerto Rico\nPS\tPalestine\nPT\tPortugal\nPW\tPalau\nPY\tParaguay\nQA\tQatar\nRE\tRéunion\nRO\tRomania\nRS\tSerbia\nRU\tRussia\nRW\tRwanda\nSA\tSaudi Arabia\nSB\tSolomon Islands\nSC\tSeychelles\nSD\tSudan\nSE\tSweden\nSG\tSingapore\nSH\tSt Helena\nSI\tSlovenia\nSJ\tSvalbard & Jan Mayen\nSK\tSlovakia\nSL\tSierra Leone\nSM\tSan Marino\nSN\tSenegal\nSO\tSomalia\nSR\tSuriname\nSS\tSouth Sudan\nST\tSao Tome & Principe\nSV\tEl Salvador\nSX\tSt Maarten (Dutch)\nSY\tSyria\nSZ\tEswatini (Swaziland)\nTC\tTurks & Caicos Is\nTD\tChad\nTF\tFrench S. Terr.\nTG\tTogo\nTH\tThailand\nTJ\tTajikistan\nTK\tTokelau\nTL\tEast Timor\nTM\tTurkmenistan\nTN\tTunisia\nTO\tTonga\nTR\tTurkey\nTT\tTrinidad & Tobago\nTV\tTuvalu\nTW\tTaiwan\nTZ\tTanzania\nUA\tUkraine\nUG\tUganda\nUM\tUS minor outlying islands\nUS\tUnited States\nUY\tUruguay\nUZ\tUzbekistan\nVA\tVatican City\nVC\tSt Vincent\nVE\tVenezuela\nVG\tVirgin Islands (UK)\nVI\tVirgin Islands (US)\nVN\tVietnam\nVU\tVanuatu\nWF\tWallis & Futuna\nWS\tSamoa (western)\nYE\tYemen\nYT\tMayotte\nZA\tSouth Africa\nZM\tZambia\nZW\tZimbabwe",
  TZNOW="XX\t-1416-17042\tPacific/Pago_Pago\tMidway; Samoa (SST)\nXX\t-1901-16955\tPacific/Niue\tNiue\nXX\t+211825-1575130\tPacific/Honolulu\tHawaii (HST)\nXX\t-1732-14934\tPacific/Tahiti\tTahiti; Cook Islands\nXX\t+515248-1763929\tAmerica/Adak\twestern Aleutians in Alaska (HST/HDT)\nXX\t-0900-13930\tPacific/Marquesas\tMarquesas\nXX\t-2308-13457\tPacific/Gambier\tGambier\nXX\t+611305-1495401\tAmerica/Anchorage\tmost of Alaska (AKST/AKDT)\nXX\t-2504-13005\tPacific/Pitcairn\tPitcairn\nXX\t+340308-1181434\tAmerica/Los_Angeles\tPacific (PST/PDT) - US; Mexico near US border\nXX\t+4916-12307\tAmerica/Vancouver\tMountain Standard (MST) - British Columbia (most areas)\nXX\t+332654-1120424\tAmerica/Phoenix\tMountain Standard (MST) - Arizona; western Mexico; Yukon\nXX\t+394421-1045903\tAmerica/Denver\tMountain (MST/MDT) - US; Mexico near US border; western Nunavut\nXX\t+5333-11328\tAmerica/Edmonton\tCentral Standard (CST) - Alberta, NWT, and some neighbors\nXX\t-0054-08936\tPacific/Galapagos\tGalápagos\nXX\t+1924-09909\tAmerica/Mexico_City\tCentral Standard (CST) - Saskatchewan; central Mexico; Central America\nXX\t-2709-10926\tPacific/Easter\tEaster Island\nXX\t+415100-0873900\tAmerica/Chicago\tCentral (CST/CDT) - US; Mexico near US border; central Nunavut\nXX\t+4953-09709\tAmerica/Winnipeg\tEastern Standard (EST) - Manitoba, northwestern Ontario\nXX\t-1203-07703\tAmerica/Lima\teastern South America\nXX\t+175805-0764736\tAmerica/Jamaica\tEastern Standard (EST) - Caymans; Jamaica; eastern Mexico; Panama\nXX\t+2308-08222\tAmerica/Havana\tCuba\nXX\t+404251-0740023\tAmerica/New_York\tEastern (EST/EDT) - US & Canada\nXX\t+1030-06656\tAmerica/Caracas\twestern South America\nXX\t+1828-06954\tAmerica/Santo_Domingo\tAtlantic Standard (AST) - eastern Caribbean\nXX\t-3327-07040\tAmerica/Santiago\tmost of Chile\nXX\t+4439-06336\tAmerica/Halifax\tAtlantic (AST/ADT) - Canada; Bermuda\nXX\t+4734-05243\tAmerica/St_Johns\tNewfoundland (NST/NDT)\nXX\t-2332-04637\tAmerica/Sao_Paulo\teastern and southern South America\nXX\t+4703-05620\tAmerica/Miquelon\tSt Pierre & Miquelon\nXX\t-0351-03225\tAmerica/Noronha\tFernando de Noronha; South Georgia\nXX\t+6411-05144\tAmerica/Nuuk\tmost of Greenland\nXX\t+1455-02331\tAtlantic/Cape_Verde\tCape Verde\nXX\t+3744-02540\tAtlantic/Azores\tAzores\nXX\t+0519-00402\tAfrica/Abidjan\tfar western Africa; Iceland (GMT)\nXX\t+513030-0000731\tEurope/London\tUnited Kingdom (GMT/BST)\nXX\t+3843-00908\tEurope/Lisbon\twestern Europe (WET/WEST)\nXX\t-720041+0023206\tAntarctica/Troll\tTroll Station in Antarctica\nXX\t+3647+00303\tAfrica/Algiers\tAlgeria, Tunisia (CET)\nXX\t+0627+00324\tAfrica/Lagos\twestern Africa (WAT)\nXX\t+5320-00615\tEurope/Dublin\tIreland (IST/GMT)\nXX\t+3339-00735\tAfrica/Casablanca\tMorocco\nXX\t+4852+00220\tEurope/Paris\tcentral Europe (CET/CEST)\nXX\t-2558+03235\tAfrica/Maputo\tcentral Africa (CAT)\nXX\t+3254+01311\tAfrica/Tripoli\tLibya; Kaliningrad (EET)\nXX\t-2615+02800\tAfrica/Johannesburg\tsouthern Africa (SAST)\nXX\t+3758+02343\tEurope/Athens\teastern Europe (EET/EEST)\nXX\t+3003+03115\tAfrica/Cairo\tEgypt\nXX\t+3353+03530\tAsia/Beirut\tLebanon\nXX\t+3130+03428\tAsia/Gaza\tPalestine\nXX\t+314650+0351326\tAsia/Jerusalem\tIsrael\nXX\t+4101+02858\tEurope/Istanbul\tNear East; Belarus\nXX\t-0117+03649\tAfrica/Nairobi\teastern Africa (EAT)\nXX\t+554521+0373704\tEurope/Moscow\tMoscow (MSK)\nXX\t+3540+05126\tAsia/Tehran\tIran\nXX\t+2518+05518\tAsia/Dubai\tRussia; Caucasus; Persian Gulf; Seychelles; Réunion\nXX\t+3431+06912\tAsia/Kabul\tAfghanistan\nXX\t+4120+06918\tAsia/Tashkent\tRussia; Kazakhstan; Tajikistan; Turkmenistan; Uzbekistan; Maldives\nXX\t+2452+06703\tAsia/Karachi\tPakistan (PKT)\nXX\t+0656+07951\tAsia/Colombo\tSri Lanka\nXX\t+2232+08822\tAsia/Kolkata\tIndia (IST)\nXX\t+2743+08519\tAsia/Kathmandu\tNepal\nXX\t+2343+09025\tAsia/Dhaka\tRussia; Kyrgyzstan; Bhutan; Bangladesh; Chagos\nXX\t+1647+09610\tAsia/Yangon\tMyanmar; Cocos\nXX\t+1345+10031\tAsia/Bangkok\tRussia; Indochina; Christmas Island\nXX\t-0610+10648\tAsia/Jakarta\tIndonesia (WIB)\nXX\t+0117+10351\tAsia/Singapore\tRussia; Brunei; Malaysia; Singapore; Concordia\nXX\t-3157+11551\tAustralia/Perth\tWestern Australia (AWST)\nXX\t+3114+12128\tAsia/Shanghai\tChina (CST)\nXX\t+2217+11409\tAsia/Hong_Kong\tHong Kong (HKT)\nXX\t+143512+1205804\tAsia/Manila\tPhilippines (PHT)\nXX\t-0507+11924\tAsia/Makassar\tIndonesia (WITA)\nXX\t-3143+12852\tAustralia/Eucla\tEucla\nXX\t+5203+11328\tAsia/Chita\tRussia; Palau; East Timor\nXX\t+353916+1394441\tAsia/Tokyo\tJapan (JST); Eyre Bird Observatory\nXX\t+3733+12658\tAsia/Seoul\tKorea (KST)\nXX\t-0232+14042\tAsia/Jayapura\tIndonesia (WIT)\nXX\t-1228+13050\tAustralia/Darwin\tNorthern Territory (ACST)\nXX\t-3455+13835\tAustralia/Adelaide\tSouth Australia (ACST/ACDT)\nXX\t+4310+13156\tAsia/Vladivostok\tRussia; Yap; Chuuk; Papua New Guinea; Dumont d’Urville\nXX\t-2728+15302\tAustralia/Brisbane\tQueensland (AEST)\nXX\t+1328+14445\tPacific/Guam\tMariana Islands (ChST)\nXX\t-3352+15113\tAustralia/Sydney\tsoutheast Australia (AEST/AEDT)\nXX\t-3133+15905\tAustralia/Lord_Howe\tLord Howe Island\nXX\t-0613+15534\tPacific/Bougainville\tRussia; Kosrae; Bougainville; Solomons\nXX\t-2903+16758\tPacific/Norfolk\tNorfolk Island\nXX\t+5301+15839\tAsia/Kamchatka\tRussia; Tuvalu; Fiji; etc.\nXX\t-3652+17446\tPacific/Auckland\tNew Zealand (NZST/NZDT)\nXX\t-4357-17633\tPacific/Chatham\tChatham Islands\nXX\t-210800-1751200\tPacific/Tongatapu\tKanton; Tokelau; Samoa (western); Tonga\nXX\t+0152-15720\tPacific/Kiritimati\tKiritimati";
var TZDIR='/usr/share/zoneinfo';
function tabRows(s){return s.split('\n').map(function(l){return l.split('\t')})}
/* one line of input for the script's read: the pipe's next line, or what is typed after the prompt; null at the end */
function reader(){
  var IN=P.stdin();IN=IN?IN.slice():null;
  return function(prompt,then){
    var got;
    P.queue(function(){
      if(IN){if(prompt)P.typeLine(prompt,'err',undefined,{open:true});got=IN.length?IN.shift():null;return}
      return P.readLine(prompt).then(function(l){got=l});
    });
    P.queue(function(){then(got)}); /* in a step of its own, once the line is in */
  };
}
/* displen as bash counts it: each character's width */
function dlen(s){return D.cwidth?D.cwidth(s):[...s].length}
/* bash's select: the menu in columns (as many as fit in $COLUMNS, each as wide as the widest entry), PS3, and the number read */
function bashSelect(read,items,then){
  var n=items.length,cols0=+(P.env.COLUMNS||0)||P.columns()||80,numLen=function(x){return String(x).length};
  var ilen=numLen(n),max=0;items.forEach(function(s){max=Math.max(max,dlen(s))});max+=ilen+2+2;
  function menu(){
    var cols=Math.floor(cols0/max)||1,rows=Math.floor(n/cols)+(n%cols?1:0);cols=Math.floor(n/rows)+(n%rows?1:0);
    if(rows===1){rows=cols;cols=1}
    var first=numLen(rows),L=[];
    for(var r=0;r<rows;r++){
      var ind=r,pos=0,line='';
      while(true){
        var il=pos===0?first:ilen,t=String(ind+1).padStart(il)+') '+items[ind];line+=t;
        var el=dlen(items[ind])+il+2;ind+=rows;if(ind>=n)break;
        var from=pos+el,to=pos+max;while(from<to){if(Math.floor(to/8)>Math.floor(from/8)){line+='\t';from+=8-from%8}else{line+=' ';from++}}
        pos+=max;
      }
      L.push(line);
    }
    L.forEach(function(l){err(l)});
  }
  menu();
  (function ask(){
    read('#? ',function(l){
      if(l===null){P.typeLine('');then(null);return}
      if(l===''){menu();ask();return}
      var m=/^\s*[-+]?\d+\s*$/.exec(l),k=m?parseInt(l,10):0;
      if(!m||k<1||k>n){err('Please enter a number in range.');ask();return}
      then(items[k-1]);
    });
  })();
}
/* awk's output_country_list: the countries (by name) with a zone whose continent part matches re, as sort -f orders them */
function countryList(re,ztab){
  var seen={},list=[],elsewhere={},names={};
  tabRows(ztab).forEach(function(f){
    var com=/^#@/.test(f[0]),ccs=(com?f[0].slice(2):f[0]).split(','),conts=(com?f[1]:f[2]||'').split(',');
    for(var i=0;i<ccs.length;i++){
      var e=com;
      conts.forEach(function(c){if(re.test(c)){if(!seen[ccs[i]]){seen[ccs[i]]=1;list.push(ccs[i])}e=false}});
      if(e){ccs.forEach(function(c){elsewhere[c]=1});break}
    }
  });
  tabRows(TZISO).forEach(function(f){names[f[0]]=f[1]});
  var out=list.filter(function(c){return !elsewhere[c]}).map(function(c){return names[c]||c});
  return out.sort(function(a,b){var x=[...a.toUpperCase()],y=[...b.toUpperCase()];for(var i=0;i<x.length&&i<y.length;i++){var d=x[i].codePointAt(0)-y[i].codePointAt(0);if(d)return d}return x.length-y.length||(a<b?-1:a>b?1:0)});
}
function ccOf(country){var cc=country;tabRows(TZISO).some(function(f){if(f[1]===country){cc=f[0];return true}});return cc}
function awkRe(s){try{return new RegExp(s)}catch(e){return /$^/}}
/* the geographical part: ISO 6709 to radians, and the distance the script ranks zones by */
function convCoord(c){
  var deg;
  if(/^[-+]?[0-9]?[0-9][0-9][0-9][0-9][0-9][0-9]([^0-9]|$)/.test(c)){var v=parseFloat(c)||0,id=v<0?-Math.trunc(-v/10000):Math.trunc(v/10000),ms=v-id*10000,im=ms<0?-Math.trunc(-ms/100):Math.trunc(ms/100),sc=ms-im*100;deg=(id*3600+im*60+sc)/3600}
  else if(/^[-+]?[0-9]?[0-9][0-9][0-9][0-9]([^0-9]|$)/.test(c)){var v2=parseFloat(c)||0,id2=v2<0?-Math.trunc(-v2/100):Math.trunc(v2/100);deg=(id2*60+(v2-id2*100))/60}
  else deg=parseFloat(c)||0;
  return deg*0.017453292519943296;
}
function latOf(c){var m=/^.(.*)[-+]/.exec(c);var len=m?m[0].length:0;return convCoord(c.slice(0,Math.max(0,len-1)))}
function lonOf(c){var m=/^.(.*)[-+]/.exec(c);var len=m?m[0].length:0;return convCoord(len?c.slice(len-1):'')}
function dist(a1,o1,a2,o2){var dl=o2-o1,x=Math.cos(a2)*Math.sin(dl),y=Math.cos(a1)*Math.sin(a2)-Math.sin(a1)*Math.cos(a2)*Math.cos(dl);
  return Math.atan2(Math.sqrt(x*x+y*y),Math.sin(a1)*Math.sin(a2)+Math.cos(a1)*Math.cos(a2)*Math.cos(dl))+Math.abs(o1-o2)*Math.min(Math.cos(a1),Math.cos(a2))}
function gfmt(x){var s=x.toPrecision(6);if(/e/.test(s)){var m=/^(-?[\d.]+)e([-+])(\d+)$/.exec(s);s=m[1].replace(/\.?0+$/,'')+'e'+m[2]+m[3].padStart(2,'0');return s}return s.indexOf('.')>=0?s.replace(/\.?0+$/,''):s}
/* each zone of the table with its countries (or its comment, for a country with several): [cc, coord, TZ, items] */
function outlines(ztab,withNames){
  var rows=tabRows(ztab).filter(function(f){return !/^#/.test(f[0])}),used={},names={};
  if(withNames){tabRows(TZISO).forEach(function(f){names[f[0]]=f[1]});names.US='US'}
  rows.forEach(function(f){f[0].split(',').forEach(function(c){used[c]=(used[c]||0)+1})});
  return rows.map(function(f){
    var items=[],seen={'':1};
    f[0].split(',').forEach(function(c){var it=used[c]<=1?(names[c]||''):(f[3]||'');if(seen[it]++)return;seen[it]=1;items.push(it)});
    return [f[0],f[1],f[2],items.join('; ')];
  });
}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WDAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function localParts(zone,t){ /* the zone's local time now, from the browser's copy of the tz database */
  try{var f=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23',weekday:'short'}),o={};
    f.formatToParts(new Date(t)).forEach(function(p){o[p.type]=p.value});
    return {y:+o.year,m:+o.month,d:+o.day,H:+o.hour%24,M:+o.minute,a:o.weekday};}catch(e){return null}
}
/* what LANG=C TZ=spec date prints at time t (seconds): the zone's file (/usr/share/zoneinfo/...) from tzdata.js, else spec as a
   POSIX TZ string, as glibc reads it */
function posixTZ(s){ /* {std:[abbr, offset east (s)], dst:[abbr, offset], r:[start rule, end rule]} or null */
  var i=0;
  function name(){var m=/^(<[A-Za-z0-9+-]{3,}>|[A-Za-z]{3,})/.exec(s.slice(i));if(!m)return null;i+=m[0].length;return m[0].replace(/^<|>$/g,'')}
  function off(){var m=/^([-+]?)(\d{1,3})(?::(\d{1,2})(?::(\d{1,2}))?)?/.exec(s.slice(i));if(!m)return null;i+=m[0].length;return (m[1]==='-'?-1:1)*(+m[2]*3600+(+m[3]||0)*60+(+m[4]||0))}
  function rule(){var m=/^,(?:M(\d+)\.(\d)\.(\d)|J(\d+)|(\d+))(?:\/([-+]?\d+(?::\d+(?::\d+)?)?))?/.exec(s.slice(i));if(!m)return null;i+=m[0].length;
    var tm=7200;if(m[6]!==undefined){var q=/^([-+]?)(\d+)(?::(\d+)(?::(\d+))?)?$/.exec(m[6]);tm=(q[1]==='-'?-1:1)*(+q[2]*3600+(+q[3]||0)*60+(+q[4]||0))}
    return m[1]?{M:[+m[1],+m[2],+m[3]],t:tm}:m[4]?{J:+m[4],t:tm}:{n:+m[5],t:tm}}
  var a=name();if(a===null)return null;var o=off();if(o===null)return null;
  var r={std:[a,-o]};if(i>=s.length)return r;
  var b=name();if(b===null)return r;var o2=i<s.length&&s.charAt(i)!==','?off():null;r.dst=[b,o2===null?-o+3600:-o2];
  if(i>=s.length){r.r=[{M:[3,2,0],t:7200},{M:[11,1,0],t:7200}];return r}
  var r1=rule(),r2=r1&&rule();r.r=r1&&r2?[r1,r2]:[{M:[3,2,0],t:7200},{M:[11,1,0],t:7200}];return r;
}
function ruleAt(R,y){ /* the rule's day of year y, as seconds from the year's start (UTC), plus its time */
  var y0=Date.UTC(y,0,1)/1000,leap=y%4===0&&(y%100!==0||y%400===0),d;
  if(R.M){var m=R.M[0],w=R.M[1],wd=R.M[2],f=new Date(Date.UTC(y,m-1,1)).getUTCDay(),day=1+(wd-f+7)%7+(w-1)*7,dim=new Date(Date.UTC(y,m,0)).getUTCDate();if(day>dim)day-=7;d=(Date.UTC(y,m-1,day)/1000-y0)/86400}
  else if(R.J!==undefined){d=R.J-1;if(leap&&R.J>=60)d++}else d=R.n;
  return y0+d*86400+R.t;
}
function posixLocal(z,t){ /* [offset, abbr] at t */
  if(!z.dst)return z.std;
  var y=new Date(t*1000).getUTCFullYear(),s=ruleAt(z.r[0],y)-z.std[1],e=ruleAt(z.r[1],y)-z.dst[1];
  var on=s<e?t>=s&&t<e:!(t>=e&&t<s);return on?z.dst:z.std;
}
function tzDate(spec,t,Z){
  var off=0,ab='UTC',zf=null,nm=spec.indexOf(TZDIR+'/')===0?spec.slice(TZDIR.length+1):null;
  if(nm&&Z)zf=Z.get(nm);
  if(zf){
    var k=-1;for(var i=0;i<zf.tt.length;i++){if(zf.tt[i]<=t)k=i;else break}
    var foot=zf.footer?posixTZ(zf.footer):null;
    if((k===zf.tt.length-1||!zf.tt.length)&&foot){var x=posixLocal(foot,t);off=x[1];ab=x[0]}
    else{var ty=zf.types[k<0?0:zf.ti[k]];off=ty[0];ab=ty[2]}
  }else{var p=posixTZ(spec.replace(/^:/,''));if(p){var x2=posixLocal(p,t);off=x2[1];ab=x2[0]}}
  var d=new Date((t+off)*1000),D2=function(n){return String(n).padStart(2,'0')};
  return WDAY[d.getUTCDay()]+' '+MON[d.getUTCMonth()]+' '+String(d.getUTCDate()).padStart(2)+' '+D2(d.getUTCHours())+':'+D2(d.getUTCMinutes())+':'+D2(d.getUTCSeconds())+' '+ab+' '+d.getUTCFullYear();
}
prog('tzselect',function(W,n,w){
  var z=w[0]&&w[0].indexOf('/')>=0?w[0]:'/usr/bin/tzselect',coord='',limit='10',tabtype='zone1970',i;
  for(i=0;i<W.length;i++){var x=W[i];
    if(x==='--'){i++;break}
    if(x.charAt(0)!=='-'||x==='-')break;
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if('cnt-'.indexOf(c)<0){err(z+': illegal option -- '+c);err(z+": try '"+z+" --help'");st(1);return}
      var v=j+1<x.length?x.slice(j+1):W[++i];
      if(v===undefined){err(z+': option requires an argument -- '+c);err(z+": try '"+z+" --help'");st(1);return}
      if(c==='c')coord=v;else if(c==='n')limit=v;else if(c==='t')tabtype=v;
      else if(v==='help'){P.say(D.usageOf('tzselect'));return}
      else if(v==='version'){P.typeLine('tzselect (Debian GLIBC 2.41-12+deb13u5) 2.41');return}
      else{err(z+': --'+v+": unknown option; try '"+z+" --help'");st(1);return}
      break;
    }
  }
  if(i<W.length){err(z+': '+W[i]+': unknown argument');st(1);return}
  var TABS={zone1970:TZ1970,zonenow:TZNOW,zone:null};
  if(!TABS[tabtype]){err(z+': time zone files are not set up correctly');st(1);return}
  var read=reader(),ZT=TABS[tabtype];
  function bye(){st(1)}
  function round(){
    err('Please identify a location so that time zone rules can be set correctly.');
    var continent='',country='',countryResult='',region='',time='',ztab=ZT;
    if(coord){continent='coord';place()}
    else{
      err('Please select a continent, ocean, "coord", "TZ", "time", or "now".');
      var C={};
      function h(e){var k=e.indexOf('/');e=k>=0?e.slice(0,k):'';if(e==='America')e+='s';if(/^(Arctic|Atlantic|Indian|Pacific)$/.test(e))e+=' Ocean';C[e]=1}
      tabRows(ZT).forEach(function(f){if(/^[^#]/.test(f[0]))h(f[2]||'');else if(/^#@/.test(f[0]))(f[1]||'').split(',').forEach(h)});
      var conts=Object.keys(C).sort();
      bashSelect(read,conts.concat(['coord - I want to use geographical coordinates.','TZ - I want to specify the timezone using a proleptic TZ string.',
        'time - I know local time already.','now - Like "time", but configure only for timestamps from now on.']),function(s){
        if(s===null){bye();return}
        continent=s==='Americas'?'America':s.split(' ')[0];
        if(continent==='now'&&tabtype!=='zonenow')ztab=TZNOW;
        place();
      });
    }
    function place(){
      if(continent==='TZ'){askTZ();return}
      if(continent==='coord'){
        if(!coord){err('Please enter coordinates in ISO 6709 notation.');err('For example, +4042-07403 stands for');err('40 degrees 42 minutes north, 74 degrees 3 minutes west.');
          read('',function(l){if(l===null)l='';coord=l;byCoord()});return}
        byCoord();return;
      }
      if(continent==='now'||continent==='time'){byTime();return}
      byCountry(new RegExp('^'+continent.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'/'),ztab);
    }
    function byCoord(){
      var la=latOf(coord),lo=lonOf(coord),L=outlines(ztab,true).map(function(o){return {d:dist(la,lo,latOf(o[1]),lonOf(o[1])),o:o}});
      L.forEach(function(x){x.s=gfmt(x.d)});
      L.sort(function(a,b){var d=parseFloat(a.s)-parseFloat(b.s);if(d)return d;var A=a.s+'\t'+a.o.join('\t'),B=b.s+'\t'+b.o.join('\t');return A<B?-1:A>B?1:0});
      var lim=parseInt(limit,10);if(!(lim>=1))lim=L.length;L=L.slice(0,lim);
      err('Please select one of the following timezones,');err('listed roughly in increasing order of distance from '+coord+'.');
      bashSelect(read,L.map(function(x){return x.o[3]}),function(s){
        if(s===null){bye();return}
        region=s;var tz=L.filter(function(x){return x.o[3]===s}).map(function(x){return x.o[2]}).join('\n');
        confirm(tz,TZDIR+'/'+tz);
      });
    }
    function byTime(){
      var now=P.now(),u=localParts('UTC',now),fmt=function(p){return p.a+' '+MON[p.m-1]+' '+String(p.d).padStart(2,'0')+' '+String(p.H).padStart(2,'0')+':'+String(p.M).padStart(2,'0')};
      var T=outlines(ztab,false).map(function(o,h){var p=localParts(o[2],now)||u;return {h:h,p:p,key:p.y+' '+String(p.m).padStart(2,'0')+' '+String(p.d).padStart(2,'0')+' '+String(p.H).padStart(2,'0')+':'+String(p.M).padStart(2,'0'),t:fmt(p),o:o}});
      err('The system says Universal Time is '+fmt(u)+'.');err("Assuming that's correct, what is the local time?");
      T.sort(function(a,b){return a.key<b.key?-1:a.key>b.key?1:a.h-b.h});
      var opts=[];T.forEach(function(x){if(!opts.length||opts[opts.length-1]!==x.t)opts.push(x.t)});
      bashSelect(read,opts,function(s){
        if(s===null){bye();return}
        time=s;var zt=T.filter(function(x){return x.t===s}).map(function(x){return x.o.join('\t')}).join('\n');
        byCountry(/^/,zt);
      });
    }
    function byCountry(re,zt){
      var countries=countryList(re,zt);
      function regions(){
        var cc=ccOf(country),R=awkRe(cc),rows=tabRows(zt).filter(function(f){return !/^#/.test(f[0])&&R.test(f[0])});
        var regs=rows.map(function(f){return f[3]||''});
        function done(){var tz=rows.filter(function(f){return (f[3]||'')===region||!region}).map(function(f){return f[2]}).join('\n');confirm(tz,TZDIR+'/'+tz)}
        if(regs.length>1){err('Please select one of the following timezones.');bashSelect(read,regs,function(s){if(s===null){bye();return}region=s;done()});return}
        done();
      }
      if(countries.length>1){err('Please select a country whose clocks agree with yours.');
        bashSelect(read,countries,function(s){if(s===null){bye();return}countryResult=country=s;regions()});return}
      country=countries[0]||'';regions();
    }
    function askTZ(){
      err('Please enter the desired value of the TZ environment variable.');err('For example, AEST-10 is abbreviated AEST and is 10 hours');err('ahead (east) of Greenwich, with no daylight saving time.');
      read('',function(l){
        var tz=l===null?'':l,nm='(<[A-Za-z0-9+-][A-Za-z0-9+-][A-Za-z0-9+-]+>|[A-Za-z][A-Za-z][A-Za-z]+)',hm='(:[0-5][0-9](:[0-5][0-9])?)?',off='[-+]?(2[0-4]|[0-1]?[0-9])'+hm,
          tm='[-+]?(16[0-7]|(1[0-5]|[0-9]?)[0-9])'+hm,dt=',(M([1-9]|1[0-2])\\.[1-5]\\.[0-6]|((J[1-9]|[0-9]|J?[1-9][0-9]|J?[1-2][0-9][0-9])|J?3[0-5][0-9]|J?36[0-5]))(/'+tm+')?';
        if(new RegExp('^(:.*|'+nm+off+'('+nm+'('+off+')?('+dt+dt+')?)?)$').test(tz)){confirm(tz,tz);return}
        err("'"+tz+"' is not a conforming POSIX proleptic TZ string.");
        if(l===null){bye();return} /* (the real one asks again for ever at the end of its input) */
        askTZ();
      });
    }
    function confirm(tz,forDate){
      var TZd=null,UTd=null,Z=null;
      P.queue(function(){if(!D.tzdata)return P.load(['tzdata.js'])});
      P.queue(function(){if(D.tzdata)return D.tzdata().then(function(T){Z=T})});
      P.queue(function(){var t=Math.floor(P.now()/1000);TZd=tzDate(forDate,t,Z);UTd=tzDate('UTC0',t,Z)});
      P.queue(function(){
        var extra=TZd&&UTd?['Selected time is now:\t'+TZd+'.','Universal Time is now:\t'+UTd+'.']:[];
        err('');err('Based on the following information:');err('');
        var k=(time?1:0)+'%'+(countryResult?1:0)+'%'+(region?1:0)+'%'+(coord?1:0),L;
        if(time&&countryResult&&region&&!coord)L=[time,countryResult,region];
        else if(time&&!coord&&(countryResult?!region:region))L=[time,countryResult+region];
        else if(time&&!countryResult&&!region&&!coord)L=[time];
        else if(!time&&countryResult&&region&&!coord)L=[countryResult,region];
        else if(!time&&countryResult&&!region&&!coord)L=[countryResult];
        else if(!time&&!countryResult&&region&&coord)L=['coord '+coord,region];
        else if(!time&&!countryResult&&!region&&coord)L=['coord '+coord];
        else L=["TZ='"+tz+"'"];
        L.forEach(function(x){err('\t'+x)});err('');
        err("TZ='"+tz+"' will be used.");extra.forEach(function(x){err(x)});err('Is the above information OK?');
        bashSelect(read,['Yes','No'],function(s){
          if(s===null){bye();return}
          if(s!=='Yes'){coord='';round();return}
          var csh=/csh$/.test(P.env.SHELL||''),line=csh?"setenv TZ '"+tz+"'":"export TZ='"+tz+"'";
          if(!P.piped())['','You can make this change permanent for yourself by appending the line','\t'+line,"to the file '"+(csh?'.login':'.profile')+"' in your home directory; then log out and log in again.",'',
            'Here is that TZ value again, this time on standard output so that you','can use the '+z+' command in shell scripts:'].forEach(function(x){err(x)});
          P.typeLine(tz);st(0);
        });
      });
    }
  }
  round();
});

/* ---------- perl 5.40's piconv (Encode 3.21): character sets converted as Encode converts them ---------- */
/* Encode's names (piconv -l), and for each single-byte one what each byte stands for (U+FFFF: nothing), dumped from Debian 13's perl */
var ENC_ALL="7bit-jis AdobeStandardEncoding AdobeSymbol AdobeZdingbat ascii ascii-ctrl big5-eten big5-hkscs cp1006 cp1026 cp1047 cp1250 cp1251 cp1252 cp1253 cp1254 cp1255 cp1256 cp1257 cp1258 cp37 cp424 cp437 cp500 cp737 cp775 cp850 cp852 cp855 cp856 cp857 cp858 cp860 cp861 cp862 cp863 cp864 cp865 cp866 cp869 cp874 cp875 cp932 cp936 cp949 cp950 dingbats euc-cn euc-jp euc-kr gb12345-raw gb2312-raw gsm0338 hp-roman8 hz iso-2022-jp iso-2022-jp-1 iso-2022-kr iso-8859-1 iso-8859-10 iso-8859-11 iso-8859-13 iso-8859-14 iso-8859-15 iso-8859-16 iso-8859-2 iso-8859-3 iso-8859-4 iso-8859-5 iso-8859-6 iso-8859-7 iso-8859-8 iso-8859-9 iso-ir-165 jis0201-raw jis0208-raw jis0212-raw johab koi8-f koi8-r koi8-u ksc5601-raw MacArabic MacCentralEurRoman MacChineseSimp MacChineseTrad MacCroatian MacCyrillic MacDingbats MacFarsi MacGreek MacHebrew MacIcelandic MacJapanese MacKorean MacRoman MacRomanian MacRumanian MacSami MacSymbol MacThai MacTurkish MacUkrainian MIME-B MIME-Header MIME-Header-ISO_2022_JP MIME-Q nextstep null posix-bc shiftjis symbol UCS-2BE UCS-2LE UTF-16 UTF-16BE UTF-16LE UTF-32 UTF-32BE UTF-32LE UTF-7 utf-8-strict utf8 viscii",
  ENC_SB={"AdobeStandardEncoding":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&’()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_‘abcdefghijklmnopqrstuvwxyz{|}~￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿¡¢£⁄¥ƒ§¤'“«‹›ﬁﬂ￿–†‡·￿¶•‚„”»…‰￿¿￿`´ˆ˜¯˘˙¨￿˚¸￿˝˛ˇ—￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿Æ￿ª￿￿￿￿ŁØŒº￿￿￿￿￿æ￿￿￿ı￿￿łøœß￿￿￿￿","AdobeSymbol":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !∀#∃%&∋()∗+,−./0123456789:;<=>?≅ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_αβχδεφγηιϕκλµνοπθρστυϖωξψζ{|}∼￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿€ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…↵ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇∏√⋅¬∧∨⇔⇐⇑⇒⇓◊〈∑￿〉∫⌠⌡￿","AdobeZdingbat":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f ✁✂✃✄☎✆✇✈✉☛☞✌✍✎✏✐✑✒✓✔✕✖✗✘✙✚✛✜✝✞✟✠✡✢✣✤✥✦✧★✩✪✫✬✭✮✯✰✱✲✳✴✵✶✷✸✹✺✻✼✽✾✿❀❁❂❃❄❅❆❇❈❉❊❋●❍■❏❐❑❒▲▼◆❖◗❘❙❚❛❜❝❞￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿❡❢❣❤❥❦❧♣♦♥♠①②③④⑤⑥⑦⑧⑨⑩❶❷❸❹❺❻❼❽❾❿➀➁➂➃➄➅➆➇➈➉➊➋➌➍➎➏➐➑➒➓➔→↔↕➘➙➚➛➜➝➞➟➠➡➢➣➤➥➦➧➨➩➪➫➬➭➮➯￿➱➲➳➴➵➶➷➸➹➺➻➼➽➾￿","MacArabic":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f￿￿￿￿￿%￿￿￿￿￿￿,￿￿￿0123456789￿;￿￿￿?@ABCDEFGHIJKLMNOPQRSTUVWXYZ￿￿￿￿￿`abcdefghijklmnopqrstuvwxyz￿￿￿~￿Ä ÇÉÑÖÜáàâäں«çéèêëí…îïñó»ôö÷úùûü !\"#$٪&'()*+،-./٠١٢٣٤٥٦٧٨٩:؛<=>؟❊ءآأؤإئابةتثجحخدذرزسشصضطظعغ[\\]^_ـفقكلمنهوىيًٌٍَُِّْپٹچەڤگڈڑ{|}ژے","MacCentralEurRoman":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿ÄĀāÉĄÖÜáąČäčĆćéŹźĎíďĒēĖóėôöõúĚěü†°Ę£§•¶ß®©™ę¨≠ģĮįĪ≤≥īĶ∂∑łĻļĽľĹĺŅņŃ¬√ńŇ∆«»… ňŐÕőŌ–—“”‘’÷◊ōŔŕŘ‹›řŖŗŠ‚„šŚśÁŤťÍŽžŪÓÔūŮÚůŰűŲųÝýķŻŁżĢˇ","MacCroatian":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®Š™´¨≠ŽØ∞±≤≥∆µ∂∑∏š∫ªºΩžø¿¡¬√ƒ≈Ć«Č… ÀÃÕŒœĐ—“”‘’÷◊©⁄€‹›Æ»–·‚„‰ÂćÁčÈÍÎÏÌÓÔđÒÚÛÙıˆ˜¯πË˚¸Êæˇ","MacCyrillic":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ†°Ґ£§•¶І®©™Ђђ≠Ѓѓ∞±≤≥іµґЈЄєЇїЉљЊњјЅ¬√ƒ≈∆«»… ЋћЌќѕ–—“”‘’÷„ЎўЏџ№Ёёяабвгдежзийклмнопрстуфхцчшщъыьэю€","MacDingbats":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f ✁✂✃✄☎✆✇✈✉☛☞✌✍✎✏✐✑✒✓✔✕✖✗✘✙✚✛✜✝✞✟✠✡✢✣✤✥✦✧★✩✪✫✬✭✮✯✰✱✲✳✴✵✶✷✸✹✺✻✼✽✾✿❀❁❂❃❄❅❆❇❈❉❊❋●❍■❏❐❑❒▲▼◆❖◗❘❙❚❛❜❝❞￿❨❩❪❫❬❭❮❯❰❱❲❳❴❵￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿❡❢❣❤❥❦❧♣♦♥♠①②③④⑤⑥⑦⑧⑨⑩❶❷❸❹❺❻❼❽❾❿➀➁➂➃➄➅➆➇➈➉➊➋➌➍➎➏➐➑➒➓➔→↔↕➘➙➚➛➜➝➞➟➠➡➢➣➤➥➦➧➨➩➪➫➬➭➮➯￿➱➲➳➴➵➶➷➸➹➺➻➼➽➾￿","MacFarsi":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f￿￿￿￿￿%￿￿￿￿￿￿,￿￿￿0123456789￿;￿￿￿?@ABCDEFGHIJKLMNOPQRSTUVWXYZ￿￿￿￿￿`abcdefghijklmnopqrstuvwxyz￿￿￿~￿Ä ÇÉÑÖÜáàâäں«çéèêëí…îïñó»ôö÷úùûü !\"#$٪&'()*+،-./۰۱۲۳۴۵۶۷۸۹:؛<=>؟❊ءآأؤإئابةتثجحخدذرزسشصضطظعغ[\\]^_ـفقكلمنهوىيًٌٍَُِّْپٹچەڤگڈڑ{|}ژے","MacGreek":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿Ä¹²É³ÖÜ΅àâä΄¨çéèêë£™îï•½‰ôö¦€ùûü†ΓΔΘΛΞΠß®©ΣΪ§≠°·Α±≤≥¥ΒΕΖΗΙΚΜΦΫΨΩάΝ¬ΟΡ≈Τ«»… ΥΧΆΈœ–―“”‘’÷ΉΊΌΎέήίόΏύαβψδεφγηιξκλμνοπώρστθωςχυζϊϋΐΰ­","MacHebrew":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f￿￿￿￿￿￿&￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿@ABCDEFGHIJKLMNOPQRSTUVWXYZ￿\\￿^_`abcdefghijklmnopqrstuvwxyz￿￿￿~￿Ä￿ÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü !\"#$%₪')(*+,-./0123456789:;<=>?￿„ּוֹוּ… ִֵֶַָ–—“”‘’שׁשְֱֲֹֻֿׂ￿ֳאבגדהוזחטיךכלםמןנסעףפץצקרשת}]{[|","MacIcelandic":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûüÝ°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€ÐðÞþý·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ","MacRoman":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ","MacRomanian":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ĂȘ∞±≤≥¥µ∂∑∏π∫ªºΩăș¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›Țț‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ","MacRumanian":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ĂŞ∞±≤≥¥µ∂∑∏π∫ªºΩăş¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄¤‹›Ţţ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ","MacSami":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&￿')*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóôöõúùûüÝ°Č£§•¶ß®©™´¨≠ÆØĐŊȞȟŠŦ∂Žčđŋšŧžæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄¤ÐðÞþý·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıƷʒǮǯǤǥǦǧǨǩ","MacSymbol":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !∀#∃%&∍()∗+,−./0123456789:;<=>?≅ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_αβχδεφγηιϕκλμνοπθρστυϖωξψζ{|}∼￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿€ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…⎯↵ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇®©™∏√⋅¬∧∨⇔⇐⇑⇒⇓⋄〈￿￿￿∑⎛⎜⎝⎡⎢⎣⎧⎨⎩⎪〉∫⌠⎮⌡⎞⎟⎠⎤⎥⎦⎫⎬⎭￿","MacThai":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿«»…￿￿￿￿￿￿￿￿￿￿“”￿￿•￿￿￿￿￿￿￿￿￿￿￿‘’￿ กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮฯะัาำิีึืฺุู⁠​–—฿เแโใไๅๆ็่้๊๋์ํ™๏๐๑๒๓๔๕๖๗๘๙®©￿￿￿￿","MacTurkish":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸĞğİıŞş‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙˆ˜¯˘˙˚¸˝˛ˇ","MacUkrainian":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿","ascii":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿","ascii-ctrl":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿","cp1006":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ۰۱۲۳۴۵۶۷۸۹،؛­؟ﺁﺍ￿ﺎﺏﺑﭖﭘﺓﺕﺗﭦﭨﺙﺛﺝﺟﭺﭼﺡﺣﺥﺧﺩﮄﺫﺭﮌﺯﮊﺱﺳﺵﺷﺹﺻﺽﺿﻁﻅﻉﻊﻋﻌﻍﻎﻏﻐﻑﻓﻕﻗﻙﻛﮒﮔﻝﻟﻠﻡﻣﮞﻥﻧﺅﻭﮦﮨﮩﮪﺀﺉﺊﺋﻱﻲﻳﮰﮮﹼﹽ","cp1026":"\u0000\u0001\u0002\u0003\t\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\b\u0018\u0019\u001c\u001d\u001e\u001f\n\u0017\u001b\u0005\u0006\u0007\u0016\u0004\u0014\u0015\u001a  âäàáãå{ñÇ.<(+!&éêëèíîïìßĞİ*);^-/ÂÄÀÁÃÅ[Ñş,%_>?øÉÊËÈÍÎÏÌı:ÖŞ'=ÜØabcdefghi«»}`¦±°jklmnopqrªºæ¸Æ¤µöstuvwxyz¡¿]$@®¢£¥·©§¶¼½¾¬|¯¨´×çABCDEFGHI­ô~òóõğJKLMNOPQR¹û\\ùúÿü÷STUVWXYZ²Ô#ÒÓÕ0123456789³Û\"ÙÚ","cp1047":"\u0000\u0001\u0002\u0003\t\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\n\b\u0018\u0019\u001c\u001d\u001e\u001f\u0017\u001b\u0005\u0006\u0007\u0016\u0004\u0014\u0015\u001a  âäàáãåçñ¢.<(+|&éêëèíîïìß!$*);^-/ÂÄÀÁÃÅÇÑ¦,%_>?øÉÊËÈÍÎÏÌ`:#@'=\"Øabcdefghi«»ðýþ±°jklmnopqrªºæ¸Æ¤µ~stuvwxyz¡¿Ð[Þ®¬£¥·©§¶¼½¾Ý¨¯]´×{ABCDEFGHI­ôöòóõ}JKLMNOPQR¹ûüùúÿ\\÷STUVWXYZ²ÔÖÒÓÕ0123456789³ÛÜÙÚ","cp1250":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿‚￿„…†‡￿‰Š‹ŚŤŽŹ￿‘’“”•–—￿™š›śťžź ˇ˘Ł¤Ą¦§¨©Ş«¬­®Ż°±˛ł´µ¶·¸ąş»Ľ˝ľżŔÁÂĂÄĹĆÇČÉĘËĚÍÎĎĐŃŇÓÔŐÖ×ŘŮÚŰÜÝŢßŕáâăäĺćçčéęëěíîďđńňóôőö÷řůúűüýţ˙","cp1251":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ЂЃ‚ѓ„…†‡€‰Љ‹ЊЌЋЏђ‘’“”•–—￿™љ›њќћџ ЎўЈ¤Ґ¦§Ё©Є«¬­®Ї°±Ііґµ¶·ё№є»јЅѕїАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя","cp1252":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿‚ƒ„…†‡ˆ‰Š‹Œ￿Ž￿￿‘’“”•–—˜™š›œ￿žŸ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ","cp1253":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿‚ƒ„…†‡￿‰￿‹￿￿￿￿￿‘’“”•–—￿™￿›￿￿￿￿ ΅Ά£¤¥¦§¨©￿«¬­®―°±²³΄µ¶·ΈΉΊ»Ό½ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ￿ΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώ￿","cp1254":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿‚ƒ„…†‡ˆ‰Š‹Œ￿￿￿￿‘’“”•–—˜™š›œ￿￿Ÿ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏĞÑÒÓÔÕÖ×ØÙÚÛÜİŞßàáâãäåæçèéêëìíîïğñòóôõö÷øùúûüışÿ","cp1255":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿‚ƒ„…†‡ˆ‰￿‹￿￿￿￿￿‘’“”•–—˜™￿›￿￿￿￿ ¡¢£₪¥¦§¨©×«¬­®¯°±²³´µ¶·¸¹÷»¼½¾¿ְֱֲֳִֵֶַָֹ￿ֻּֽ־ֿ׀ׁׂ׃װױײ׳״￿￿￿￿￿￿￿אבגדהוזחטיךכלםמןנסעףפץצקרשת￿￿‎‏￿","cp1256":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€پ‚ƒ„…†‡ˆ‰ٹ‹Œچژڈگ‘’“”•–—ک™ڑ›œ‌‍ں ،¢£¤¥¦§¨©ھ«¬­®¯°±²³´µ¶·¸¹؛»¼½¾؟ہءآأؤإئابةتثجحخدذرزسشصض×طظعغـفقكàلâمنهوçèéêëىيîïًٌٍَôُِ÷ّùْûü‎‏ے","cp1257":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿‚￿„…†‡￿‰￿‹￿¨ˇ¸￿‘’“”•–—￿™￿›￿¯˛￿ ￿¢£¤￿¦§Ø©Ŗ«¬­®Æ°±²³´µ¶·ø¹ŗ»¼½¾æĄĮĀĆÄÅĘĒČÉŹĖĢĶĪĻŠŃŅÓŌÕÖ×ŲŁŚŪÜŻŽßąįāćäåęēčéźėģķīļšńņóōõö÷ųłśūüżž˙","cp1258":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿‚ƒ„…†‡ˆ‰￿‹Œ￿￿￿￿‘’“”•–—˜™￿›œ￿￿Ÿ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂĂÄÅÆÇÈÉÊË̀ÍÎÏĐÑ̉ÓÔƠÖ×ØÙÚÛÜỮßàáâăäåæçèéêë́íîïđṇ̃óôơö÷øùúûüư₫ÿ","cp37":"\u0000\u0001\u0002\u0003\t\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\b\u0018\u0019\u001c\u001d\u001e\u001f\n\u0017\u001b\u0005\u0006\u0007\u0016\u0004\u0014\u0015\u001a  âäàáãåçñ¢.<(+|&éêëèíîïìß!$*);¬-/ÂÄÀÁÃÅÇÑ¦,%_>?øÉÊËÈÍÎÏÌ`:#@'=\"Øabcdefghi«»ðýþ±°jklmnopqrªºæ¸Æ¤µ~stuvwxyz¡¿ÐÝÞ®^£¥·©§¶¼½¾[]¯¨´×{ABCDEFGHI­ôöòóõ}JKLMNOPQR¹ûüùúÿ\\÷STUVWXYZ²ÔÖÒÓÕ0123456789³ÛÜÙÚ","cp424":"\u0000\u0001\u0002\u0003\t\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\b\u0018\u0019\u001c\u001d\u001e\u001f\n\u0017\u001b\u0005\u0006\u0007\u0016\u0004\u0014\u0015\u001a אבגדהוזחט¢.<(+|&יךכלםמןנס!$*);¬-/עףפץצקרש¦,%_>?￿ת￿￿ ￿￿￿‗`:#@'=\"￿abcdefghi«»￿￿￿±°jklmnopqr￿￿￿¸￿¤µ~stuvwxyz￿￿￿￿￿®^£¥·©§¶¼½¾[]¯¨´×{ABCDEFGHI­￿￿￿￿￿}JKLMNOPQR¹￿￿￿￿￿\\÷STUVWXYZ²￿￿￿￿￿0123456789³￿￿￿￿","cp437":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ","cp500":"\u0000\u0001\u0002\u0003\t\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\b\u0018\u0019\u001c\u001d\u001e\u001f\n\u0017\u001b\u0005\u0006\u0007\u0016\u0004\u0014\u0015\u001a  âäàáãåçñ[.<(+!&éêëèíîïìß]$*);^-/ÂÄÀÁÃÅÇÑ¦,%_>?øÉÊËÈÍÎÏÌ`:#@'=\"Øabcdefghi«»ðýþ±°jklmnopqrªºæ¸Æ¤µ~stuvwxyz¡¿ÐÝÞ®¢£¥·©§¶¼½¾¬|¯¨´×{ABCDEFGHI­ôöòóõ}JKLMNOPQR¹ûüùúÿ\\÷STUVWXYZ²ÔÖÒÓÕ0123456789³ÛÜÙÚ","cp737":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρσςτυφχψ░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀ωάέήϊίόύϋώΆΈΉΊΌΎΏ±≥≤ΪΫ÷≈°∙·√ⁿ²■ ","cp775":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ĆüéāäģåćłēŖŗīŹÄÅÉæÆōöĢ¢ŚśÖÜø£Ø×¤ĀĪóŻżź”¦©®¬½¼Ł«»░▒▓│┤ĄČĘĖ╣║╗╝ĮŠ┐└┴┬├─┼ŲŪ╚╔╩╦╠═╬Žąčęėįšųūž┘┌█▄▌▐▀ÓßŌŃõÕµńĶķĻļņĒŅ’­±“¾¶§÷„°∙·¹³²■ ","cp850":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ ","cp852":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâäůćçłëŐőîŹÄĆÉĹĺôöĽľŚśÖÜŤťŁ×čáíóúĄąŽžĘę¬źČş«»░▒▓│┤ÁÂĚŞ╣║╗╝Żż┐└┴┬├─┼Ăă╚╔╩╦╠═╬¤đĐĎËďŇÍÎě┘┌█▄ŢŮ▀ÓßÔŃńňŠšŔÚŕŰýÝţ´­˝˛ˇ˘§÷¸°¨˙űŘř■ ","cp855":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ђЂѓЃёЁєЄѕЅіІїЇјЈљЉњЊћЋќЌўЎџЏюЮъЪаАбБцЦдДеЕфФгГ«»░▒▓│┤хХиИ╣║╗╝йЙ┐└┴┬├─┼кК╚╔╩╦╠═╬¤лЛмМнНоОп┘┌█▄Пя▀ЯрРсСтТуУжЖвВьЬ№­ыЫзЗшШэЭщЩчЧ§■ ","cp856":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~אבגדהוזחטיךכלםמןנסעףפץצקרשת￿£￿×￿￿￿￿￿￿￿￿￿￿®¬½¼￿«»░▒▓│┤￿￿￿©╣║╗╝¢¥┐└┴┬├─┼￿￿╚╔╩╦╠═╬¤￿￿￿￿￿￿￿￿￿┘┌█▄¦￿▀￿￿￿￿￿￿µ￿￿￿￿￿￿￿¯´­±‗¾¶§÷¸°¨·¹³²■ ","cp857":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâäàåçêëèïîıÄÅÉæÆôöòûùİÖÜø£ØŞşáíóúñÑĞğ¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ºªÊËÈ￿ÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµ￿×ÚÛÙìÿ¯´­±￿¾¶§÷¸°¨·¹³²■ ","cp858":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈ€ÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ ","cp860":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâãàÁçêÊèÍÔìÃÂÉÀÈôõòÚùÌÕÜ¢£Ù₧ÓáíóúñÑªº¿Ò¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ","cp861":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâäàåçêëèÐðÞÄÅÉæÆôöþûÝýÖÜø£Ø₧ƒáíóúÁÍÓÚ¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ","cp862":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~אבגדהוזחטיךכלםמןנסעףפץצקרשת¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ","cp863":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâÂà¶çêëèïî‗À§ÉÈÊôËÏûù¤ÔÜ¢£ÙÛƒ¦´óú¨¸³¯Î⌐¬½¼¾«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ","cp864":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$٪&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~°·∙√▒─│┼┤┬├┴┐┌└┘β∞φ±½¼≈«»ﻷﻸ￿￿ﻻﻼ￿ ­ﺂ£¤ﺄ￿￿ﺎﺏﺕﺙ،ﺝﺡﺥ٠١٢٣٤٥٦٧٨٩ﻑ؛ﺱﺵﺹ؟¢ﺀﺁﺃﺅﻊﺋﺍﺑﺓﺗﺛﺟﺣﺧﺩﺫﺭﺯﺳﺷﺻﺿﻁﻅﻋﻏ¦¬÷×ﻉـﻓﻗﻛﻟﻣﻧﻫﻭﻯﻳﺽﻌﻎﻍﻡﹽّﻥﻩﻬﻰﻲﻐﻕﻵﻶﻝﻙﻱ■￿","cp865":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø₧ƒáíóúñÑªº¿⌐¬½¼¡«¤░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ","cp866":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмноп░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀рстуфхцчшщъыьэюяЁёЄєЇїЎў°∙·√№¤■ ","cp869":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~￿￿￿￿￿￿Ά￿·¬¦‘’Έ―ΉΊΪΌ￿￿ΎΫ©Ώ²³ά£έήίϊΐόύΑΒΓΔΕΖΗ½ΘΙ«»░▒▓│┤ΚΛΜΝ╣║╗╝ΞΟ┐└┴┬├─┼ΠΡ╚╔╩╦╠═╬ΣΤΥΦΧΨΩαβγ┘┌█▄δε▀ζηθικλμνξοπρσςτ΄­±υφχ§ψ΅°¨ωϋΰώ■ ","cp874":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~€￿￿￿￿…￿￿￿￿￿￿￿￿￿￿￿‘’“”•–—￿￿￿￿￿￿￿￿ กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮฯะัาำิีึืฺุู￿￿￿￿฿เแโใไๅๆ็่้๊๋์ํ๎๏๐๑๒๓๔๕๖๗๘๙๚๛￿￿￿￿","cp875":"\u0000\u0001\u0002\u0003\t\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\b\u0018\u0019\u001c\u001d\u001e\u001f\n\u0017\u001b\u0005\u0006\u0007\u0016\u0004\u0014\u0015￿ ΑΒΓΔΕΖΗΘΙ[.<(+!&ΚΛΜΝΞΟΠΡΣ]$*);^-/ΤΥΦΧΨΩΪΫ|,%_>?¨ΆΈΉ ΊΌΎΏ`:#@'=\"΅abcdefghiαβγδεζ°jklmnopqrηθικλμ´~stuvwxyzνξοπρσ£άέήϊίόύϋώςτυφχψ{ABCDEFGHI­ωΐΰ‘―}JKLMNOPQR±½￿·’¦\\￿STUVWXYZ²§￿￿«¬0123456789³©￿\u001a»","dingbats":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f ✁✂✃✄☎✆✇✈✉☛☞✌✍✎✏✐✑✒✓✔✕✖✗✘✙✚✛✜✝✞✟✠✡✢✣✤✥✦✧★✩✪✫✬✭✮✯✰✱✲✳✴✵✶✷✸✹✺✻✼✽✾✿❀❁❂❃❄❅❆❇❈❉❊❋●❍■❏❐❑❒▲▼◆❖◗❘❙❚❛❜❝❞￿❡❢❣❤❥❦❧♣♦♥♠①②③④⑤⑥⑦⑧⑨⑩❶❷❸❹❺❻❼❽❾❿➀➁➂➃➄➅➆➇➈➉➊➋➌➍➎➏➐➑➒➓➔→↔↕➘➙➚➛➜➝➞➟➠➡➢➣➤➥➦➧➨➩➪➫➬➭➮➯￿➱➲➳➴➵➶➷➸➹➺➻➼➽➾￿","hp-roman8":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ÀÂÈÊËÎÏ´ˋˆ¨˜ÙÛ₤¯Ýý°ÇçÑñ¡¿¤£¥§ƒ¢âêôûáéóúàèòùäëöüÅîØÆåíøæÄìÖÜÉïßÔÁÃãÐðÍÌÓÒÕõŠšÚŸ￿Þþ·µ¶¾—¼½ªº«■»±ÿ","iso-8859-1":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ","iso-8859-10":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ĄĒĢĪĨĶ§ĻĐŠŦŽ­ŪŊ°ąēģīĩķ·ļđšŧž―ūŋĀÁÂÃÄÅÆĮČÉĘËĖÍÎÏÐŅŌÓÔÕÖŨØŲÚÛÜÝÞßāáâãäåæįčéęëėíîïðņōóôõöũøųúûüýþĸ","iso-8859-11":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮฯะัาำิีึืฺุู￿￿￿￿฿เแโใไๅๆ็่้๊๋์ํ๎๏๐๑๒๓๔๕๖๗๘๙๚๛￿￿￿￿","iso-8859-13":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ”¢£¤„¦§Ø©Ŗ«¬­®Æ°±²³“µ¶·ø¹ŗ»¼½¾æĄĮĀĆÄÅĘĒČÉŹĖĢĶĪĻŠŃŅÓŌÕÖ×ŲŁŚŪÜŻŽßąįāćäåęēčéźėģķīļšńņóōõö÷ųłśūüżž’","iso-8859-14":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ Ḃḃ£ĊċḊ§Ẁ©ẂḋỲ­®ŸḞḟĠġṀṁ¶ṖẁṗẃṠỳẄẅṡÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏŴÑÒÓÔÕÖṪØÙÚÛÜÝŶßàáâãäåæçèéêëìíîïŵñòóôõöṫøùúûüýŷÿ","iso-8859-15":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ¡¢£€¥Š§š©ª«¬­®¯°±²³Žµ¶·ž¹º»ŒœŸ¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ","iso-8859-16":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ĄąŁ€„Š§š©Ș«Ź­źŻ°±ČłŽ”¶·žčș»ŒœŸżÀÁÂĂÄĆÆÇÈÉÊËÌÍÎÏĐŃÒÓÔŐÖŚŰÙÚÛÜĘȚßàáâăäćæçèéêëìíîïđńòóôőöśűùúûüęțÿ","iso-8859-2":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ Ą˘Ł¤ĽŚ§¨ŠŞŤŹ­ŽŻ°ą˛ł´ľśˇ¸šşťź˝žżŔÁÂĂÄĹĆÇČÉĘËĚÍÎĎĐŃŇÓÔŐÖ×ŘŮÚŰÜÝŢßŕáâăäĺćçčéęëěíîďđńňóôőö÷řůúűüýţ˙","iso-8859-3":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ Ħ˘£¤￿Ĥ§¨İŞĞĴ­￿Ż°ħ²³´µĥ·¸ışğĵ½￿żÀÁÂ￿ÄĊĈÇÈÉÊËÌÍÎÏ￿ÑÒÓÔĠÖ×ĜÙÚÛÜŬŜßàáâ￿äċĉçèéêëìíîï￿ñòóôġö÷ĝùúûüŭŝ˙","iso-8859-4":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ĄĸŖ¤ĨĻ§¨ŠĒĢŦ­Ž¯°ą˛ŗ´ĩļˇ¸šēģŧŊžŋĀÁÂÃÄÅÆĮČÉĘËĖÍÎĪĐŅŌĶÔÕÖ×ØŲÚÛÜŨŪßāáâãäåæįčéęëėíîīđņōķôõö÷øųúûüũū˙","iso-8859-5":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ЁЂЃЄЅІЇЈЉЊЋЌ­ЎЏАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя№ёђѓєѕіїјљњћќ§ўџ","iso-8859-6":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ￿￿￿¤￿￿￿￿￿￿￿،­￿￿￿￿￿￿￿￿￿￿￿￿￿؛￿￿￿؟￿ءآأؤإئابةتثجحخدذرزسشصضطظعغ￿￿￿￿￿ـفقكلمنهوىيًٌٍَُِّْ￿￿￿￿￿￿￿￿￿￿￿￿￿","iso-8859-7":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ‘’£€₯¦§¨©ͺ«¬­￿―°±²³΄΅Ά·ΈΉΊ»Ό½ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ￿ΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώ￿","iso-8859-8":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ￿¢£¤¥¦§¨©×«¬­®¯°±²³´µ¶·¸¹÷»¼½¾￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿‗אבגדהוזחטיךכלםמןנסעףפץצקרשת￿￿‎‏￿","iso-8859-9":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏĞÑÒÓÔÕÖ×ØÙÚÛÜİŞßàáâãäåæçèéêëìíîïğñòóôõö÷øùúûüışÿ","jis0201-raw":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}‾￿｡｢｣､･ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝﾞﾟ￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿￿","koi8-f":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~─│┌┐└┘├┤┬┴┼▀▄█▌▐░‘’“”•–—©™￿»®«·¤ ђѓёєѕіїјљњћќґўџ№ЂЃЁЄЅІЇЈЉЊЋЌҐЎЏюабцдефгхийклмнопярстужвьызшэщчъЮАБЦДЕФГХИЙКЛМНОПЯРСТУЖВЬЫЗШЭЩЧЪ","koi8-r":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~─│┌┐└┘├┤┬┴┼▀▄█▌▐░▒▓⌠■∙√≈≤≥ ⌡°²·÷═║╒ё╓╔╕╖╗╘╙╚╛╜╝╞╟╠╡Ё╢╣╤╥╦╧╨╩╪╫╬©юабцдефгхийклмнопярстужвьызшэщчъЮАБЦДЕФГХИЙКЛМНОПЯРСТУЖВЬЫЗШЭЩЧЪ","koi8-u":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~─│┌┐└┘├┤┬┴┼▀▄█▌▐░▒▓⌠■∙√≈≤≥ ⌡°²·÷═║╒ёє╔ії╗╘╙╚╛ґ╝╞╟╠╡ЁЄ╣ІЇ╦╧╨╩╪Ґ╬©юабцдефгхийклмнопярстужвьызшэщчъЮАБЦДЕФГХИЙКЛМНОПЯРСТУЖВЬЫЗШЭЩЧЪ","nextstep":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖÙÚÛÜÝÞµ×÷©¡¢£⁄¥ƒ§¤’“«‹›ﬁﬂ®–†‡·¦¶•‚„”»…‰¬¿¹ˋ´ˆ˜¯˘˙¨²˚¸³˝˛ˇ—±¼½¾àáâãäåçèéêëìÆíªîïðñŁØŒºòóôõöæùúûıüýłøœßþÿ￿�","posix-bc":"\u0000\u0001\u0002\u0003\t\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\n\b\u0018\u0019\u001c\u001d\u001e\u001f\u0017\u001b\u0005\u0006\u0007\u0016\u0004\u0014\u0015\u001a  âäàáãåçñ`.<(+|&éêëèíîïìß!$*);-/ÂÄÀÁÃÅÇÑ^,%_>?øÉÊËÈÍÎÏÌ¨:#@'=\"Øabcdefghi«»ðýþ±°jklmnopqrªºæ¸Æ¤µ¯stuvwxyz¡¿ÐÝÞ®¢£¥·©§¶¼½¾¬[\\]´×ùABCDEFGHI­ôöòóõ¦JKLMNOPQR¹ûüÛúÿÙ÷STUVWXYZ²ÔÖÒÓÕ0123456789³{Ü}Ú~","symbol":"\u0000\u0001\u0002\u0003\u0004\u0005\u0006\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013\u0014\u0015\u0016\u0017\u0018\u0019\u001a\u001b\u001c\u001d\u001e\u001f !∀#∃%&∍()∗+,−./0123456789:;<=>?≅ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_αβχδεφγηιϕκλμνοπθρστυϖωξψζ{|}∼￿ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…↵ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇®©™∏√⋅¬∧∨⇔⇐⇑⇒⇓⋄〈∑〉∫⌠⌡￿","viscii":"\u0000\u0001Ẳ\u0003\u0004ẴẪ\u0007\b\t\n\u000b\f\r\u000e\u000f\u0010\u0011\u0012\u0013Ỷ\u0015\u0016\u0017\u0018Ỹ\u001a\u001b\u001c\u001dỴ\u001f !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ẠẮẰẶẤẦẨẬẼẸẾỀỂỄỆỐỒỔỖỘỢỚỜỞỊỎỌỈỦŨỤỲÕắằặấầẩậẽẹếềểễệốồổỗỠƠộờởịỰỨỪỬơớƯÀÁÂÃẢĂẳẵÈÉÊẺÌÍĨỳĐứÒÓÔạỷừửÙÚỹỵÝỡưàáâãảăữẫèéêẻìíĩỉđựòóôõỏọụùúũủýợỮ"};
/* Encode::Alias's rules, newest first as define_alias leaves them: [pattern or name, what it stands for (a function of the match)] */
var ALIAS=(function(){
  var L2I=[0,1,2,3,4,9,10,13,14,15,16],W2C={latin1:1252,latin2:1250,cyrillic:1251,greek:1253,turkish:1254,hebrew:1255,arabic:1256,baltic:1257,vietnamese:1258};
  var defs=[ /* in the order init_aliases defines them; each call's pairs in their order */
    [[/^(.*)$/,function(m){return m[1].toLowerCase()}]],
    [[/^(unicode-1-1-)?UTF-?7$/i,'UTF-7']],[[/^UCS-?2-?LE$/i,'UCS-2LE']],
    [[/^UCS-?2-?(BE)?$/i,'UCS-2BE'],[/^UCS-?4-?(BE|LE|)?$/i,function(m){return ('UTF-32'+(m[1]||'')).toUpperCase()}],[/^iso-10646-1$/i,'UCS-2BE']],
    [[/^UTF-?(16|32)-?BE$/i,function(m){return 'UTF-'+m[1]+'BE'}],[/^UTF-?(16|32)-?LE$/i,function(m){return 'UTF-'+m[1]+'LE'}],[/^UTF-?(16|32)$/i,function(m){return 'UTF-'+m[1]}]],
    [[/^(?:US-?)ascii$/i,'ascii']],[['C','ascii']],[[/\b(?:ISO[-_]?)?646(?:[-_]?US)?$/i,'ascii']],
    [[/\biso[-_]?(\d+)[-_](\d+)$/i,function(m){return 'iso-'+m[1]+'-'+m[2]}]],[[/\biso[-_]8859[-_]8[-_]I$/i,'iso-8859-8']],
    [[/\biso8859(\d+)$/i,function(m){return 'iso-8859-'+m[1]}]],
    [[/\b(?:hp-)?(arabic|greek|hebrew|kana|roman|thai|turkish)8$/i,function(m){return m[1]+'8'}]],
    [[/\bANSI[-_]?X3\.4[-_]?1968$/i,'ascii']],[[/^(.+)@euro$/i,function(m){return m[1]}]],
    [[/\b(?:iso[-_]?)?latin[-_]?(\d+)$/i,function(m){var k=+m[1];return L2I[k]!==undefined?'iso-8859-'+L2I[k]:null}]],
    [[/\bwin(latin[12]|cyrillic|baltic|greek|turkish|hebrew|arabic|baltic|vietnamese)$/i,function(m){return 'cp'+W2C[m[1].toLowerCase()]}]],
    [['ascii','US-ascii'],['cyrillic','iso-8859-5'],['arabic','iso-8859-6'],['greek','iso-8859-7'],['hebrew','iso-8859-8'],['thai','iso-8859-11']],
    [[/\btis-?620\b/i,'iso-8859-11']],[[/\b(?:cp|ibm|ms|windows)[-_ ]?(\d{2,4})$/i,function(m){return 'cp'+m[1]}]],
    [[/^(?:x[_-])?mac[_-](.*)$/i,function(m){return 'mac'+m[1]}]],[[/^macintosh$/i,'MacRoman']],[[/^macce$/i,'MacCentralEurRoman']],
    [[/\bkoi8[\s\-_]*([ru])$/i,function(m){return 'koi8-'+m[1]}]],
    [[/\beuc.*cn$/i,'euc-cn']],[[/\bcn.*euc$/i,'euc-cn']],[[/^gbk$/i,'cp936']],[[/\bGB[-_ ]?2312(?!-?raw)/i,'euc-cn']],
    [[/\bjis$/i,'7bit-jis']],[[/\beuc.*jp$/i,'euc-jp']],[[/\bjp.*euc$/i,'euc-jp']],[[/\bujis$/i,'euc-jp']],[[/\bshift.*jis$/i,'shiftjis']],[[/\bsjis$/i,'shiftjis']],[[/\bwindows-31j$/i,'cp932']],
    [[/\beuc.*kr$/i,'euc-kr']],[[/\bkr.*euc$/i,'euc-kr']],[[/(?:x-)?uhc$/i,'cp949']],[[/(?:x-)?windows-949$/i,'cp949']],[[/\bks_c_5601-1987$/i,'cp949']],
    [[/\bbig-?5$/i,'big5-eten']],[[/\bbig5-?et(?:en)?$/i,'big5-eten']],[[/\btca[-_]?big5$/i,'big5-eten']],[[/\bbig5-?hk(?:scs)?$/i,'big5-hkscs']],[[/\bhk(?:scs)?[-_]?big5$/i,'big5-hkscs']],
    [[/cp65000/i,'UTF-7']],[[/cp65001/i,'utf-8-strict']],[[/\bUTF-8$/i,'utf-8-strict']],[[/^([^\s_]+)[\s_]+([^\s_]*)$/i,function(m){return m[1]+'-'+m[2]}]]];
  var L=[];defs.forEach(function(call){call.forEach(function(p){L.unshift(p)})});return L;
})();
var ENC_NAMES=ENC_ALL.split(' '),ENC_SET={};ENC_NAMES.forEach(function(n){ENC_SET[n]=1});ENC_SET['utf-8-strict']=1;ENC_SET.utf8=1;
/* Encode's lookup: getEncoding tries the name, then find_alias (Encode::Alias), whose every rule that gives a new name calls find_encoding,
   which calls getEncoding again, so a name an alias leads from to another (x@euro@euro: x@euro, then x) goes one level deeper each time.
   %Alias, which remembers each name's answer (undef while it is being looked for: the recursion guard), lasts as long as the program.
   Perl says "Deep recursion" each time one of the three is entered a 100th time without returning (sub_crush_depth, PERL_SUB_DEPTH_WARN), at
   the line it was called from; perl itself sets no limit. Here the calls are frames on a list of their own, so a chain of any length is
   followed as perl follows it, however deep */
var ENC_PM='/usr/lib/x86_64-linux-gnu/perl/5.40/Encode';
function encCtx(warn){return {cache:{},depth:{'Encode::getEncoding':0,'Encode::Alias::find_alias':0,'Encode::find_encoding':0},warn:warn||null}}
function encLookup(cx,name,top){ /* top: 'getEncoding' (Encode->getEncoding) or 'find_encoding': the canonical name, or null */
  function* enter(sub,site,body){var d=cx.depth;if(++d[sub]===100&&cx.warn)cx.warn('Deep recursion on subroutine "'+sub+'" at '+site+'.');var r=yield* body();d[sub]--;return r}
  function* G(name){return yield* enter('Encode::getEncoding',ENC_PM+'.pm line 153',function*(){
    if(name==null)return null;name=String(name).replace(/\s+/g,'');
    if(P.has(ENC_SET,name))return name;var lc=name.toLowerCase();if(P.has(ENC_SET,lc))return lc;
    var o=yield ['A',name];if(o)return o;
    if(lc!==name){o=yield ['A',lc];if(o)return o}
    return null})}
  function* A(f){return yield* enter('Encode::Alias::find_alias',ENC_PM+'.pm line 145',function*(){
    var C=cx.cache;if(P.has(C,f))return C[f];
    C[f]=null;
    for(var i=0;i<ALIAS.length;i++){var a=ALIAS[i][0],v=ALIAS[i][1],nw=null,m;
      if(a instanceof RegExp){if((m=a.exec(f)))nw=typeof v==='function'?v(m):v}else if(f.toLowerCase()===a.toLowerCase())nw=v;
      if(nw!==null&&nw!==undefined){if(nw===f)continue;var e=yield ['F',nw,ENC_PM+'/Alias.pm line 44'];if(e){C[f]=e;break}}
    }
    if(!C[f]){var lc=f.toLowerCase();for(var k=0;k<ENC_NAMES.length;k++)if(ENC_NAMES[k].toLowerCase()===lc)C[f]=yield ['F',ENC_NAMES[k],ENC_PM+'/Alias.pm line 60']}
    return C[f]})}
  function* F(name,site){return yield* enter('Encode::find_encoding',site,function*(){return yield ['G',name]})}
  var S=[top==='find_encoding'?F(name,''):G(name)],r;
  for(;;){var x=S[S.length-1].next(r);
    if(x.done){S.pop();r=x.value;if(!S.length)return r;continue}
    r=undefined;S.push(x.value[0]==='G'?G(x.value[1]):x.value[0]==='A'?A(x.value[1]):F(x.value[1],x.value[2]));
  }
}
var ENC_RES={};
function getEnc(name){var k=String(name);if(!P.has(ENC_RES,k))ENC_RES[k]=encLookup(encCtx(),name,'getEncoding');return ENC_RES[k]} /* Encode->getEncoding in a program of its own: the canonical name, or null */
/* the browser's decoders for the multibyte sets it has (the closest it has, for the iso-2022-jp family) */
var MBW={shiftjis:'shift_jis',cp932:'shift_jis','euc-jp':'euc-jp','euc-kr':'euc-kr',cp949:'euc-kr',
  cp936:'gbk','euc-cn':'gbk','big5-eten':'big5',cp950:'big5','big5-hkscs':'big5',
  'iso-2022-jp':'iso-2022-jp','iso-2022-jp-1':'iso-2022-jp','7bit-jis':'iso-2022-jp'};
/* the sets Encode has tables of its own for, which the browser has not (johab, the Mac CJK sets, iso-ir-165, the raw sets): their
   tables in progs-mz4.js, loaded when one is wanted; hz and iso-2022-kr are made of them, as Encode makes them, and so are the
   MIME encodings' words */
var TBN={johab:1,MacChineseSimp:1,MacChineseTrad:1,MacJapanese:1,MacKorean:1,'iso-ir-165':1,'gb2312-raw':1,'ksc5601-raw':1,'gb12345-raw':1,'jis0208-raw':1,'jis0212-raw':1};
function needTB(e){return !!e&&(P.has(TBN,e)||e==='hz'||e==='iso-2022-kr'||/^MIME-/.test(e))}
function TBX(){return D.piconvTB}
function asc(s){return Array.from(s,function(c){return c.charCodeAt(0)})} /* a string of bytes (each character one byte) as bytes */
function bstr(u){var s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return s}
var REV={};
function mbRev(w){ /* code point -> bytes, for a browser decoder: its one and two byte sequences */
  if(REV[w])return REV[w];
  var m=new Map(),d=new TextDecoder(w,{fatal:true}),i,j;
  for(i=0;i<128;i++)m.set(i,[i]);
  for(i=0x80;i<0x100;i++){try{var c=d.decode(new Uint8Array([i]));if([...c].length===1)m.set(c.codePointAt(0),[i])}catch(e){}
    for(j=0x40;j<0x100;j++){try{var c2=d.decode(new Uint8Array([i,j]));if([...c2].length===1&&!m.has(c2.codePointAt(0)))m.set(c2.codePointAt(0),[i,j])}catch(e){}}}
  if(w==='euc-jp')for(i=0xA1;i<0xFF;i++)for(j=0xA1;j<0xFF;j++){try{var c3=d.decode(new Uint8Array([0x8F,i,j]));if([...c3].length===1&&!m.has(c3.codePointAt(0)))m.set(c3.codePointAt(0),[0x8F,i,j])}catch(e){}}
  return REV[w]=m;
}
function sbTab(e){var s=ENC_SB[e],T=new Int32Array(256);for(var i=0;i<256;i++){var c=s.charCodeAt(i);T[i]=c===0xFFFF?-1:c}return T}
var SBR={};
function sbRev(e){if(SBR[e])return SBR[e];var T=sbTab(e),m=new Map();for(var i=255;i>=0;i--)if(T[i]>=0)m.set(T[i],i);return SBR[e]=m}
function utf8Dec(u,strict){ /* Encode's lax decoding: U+FFFD for each byte that does not start a whole sequence */
  var out=[],i=0,n=u.length;
  while(i<n){var b=u[i],need=b<0x80?0:b>=0xC2&&b<0xE0?1:b>=0xE0&&b<0xF0?2:b>=0xF0&&b<0xF5?3:-1;
    if(need<0||i+need>=n&&need){out.push(0xFFFD);i++;continue}
    var cp=need?b&(0x3F>>need):b,ok=true;for(var k=1;k<=need;k++){var c=u[i+k];if((c&0xC0)!==0x80){ok=false;break}cp=cp<<6|c&0x3F}
    if(!ok||need===2&&cp<0x800||need===3&&(cp<0x10000||cp>0x10FFFF)||strict&&cp>=0xD800&&cp<0xE000){out.push(0xFFFD);i++;continue}
    out.push(cp);i+=need+1}
  return out;
}
function encDecode(e,u){ /* the line's bytes as code points, or {die: message} */
  var out=[],i;
  if(e==='utf8'||e==='utf-8-strict')return utf8Dec(u,e!=='utf8');
  if(/^(UTF-(16|32)(BE|LE)?|UCS-2(BE|LE))$/.test(e)){
    var w=/32/.test(e)?4:2,le=/LE$/.test(e),st=0;
    if(e==='UTF-16'||e==='UTF-32'){
      if(u.length<w)return {die:e+':Unrecognised BOM '+Array.from(u).map(function(x){return x.toString(16)}).join('')};
      var bom=w===2?u[0]<<8|u[1]:(u[0]<<24|u[1]<<16|u[2]<<8|u[3])>>>0;
      if(bom===0xFEFF)le=false;else if(bom===(w===2?0xFFFE:0xFFFE0000))le=true;else return {die:e+':Unrecognised BOM '+bom.toString(16)};st=w}
    for(i=st;i+w<=u.length;i+=w){var v=w===2?(le?u[i]|u[i+1]<<8:u[i]<<8|u[i+1]):(le?(u[i]|u[i+1]<<8|u[i+2]<<16|u[i+3]<<24)>>>0:(u[i]<<24|u[i+1]<<16|u[i+2]<<8|u[i+3])>>>0);
      if(w===2&&/UTF/.test(e)&&v>=0xD800&&v<0xDC00&&i+3<u.length){var x=le?u[i+2]|u[i+3]<<8:u[i+2]<<8|u[i+3];if(x>=0xDC00&&x<0xE000){out.push(0x10000+((v-0xD800)<<10)+(x-0xDC00));i+=2;continue}}
      out.push(v>0x10FFFF||v>=0xD800&&v<0xE000?0xFFFD:v)}
    if(i<u.length)out.push(0xFFFD);
    return out;
  }
  if(e==='null')return [];
  if(e==='UTF-7')return utf7Dec(u);
  if(/^MIME-/.test(e))return [...mimeDec(e,bstr(u))].map(function(c){return c.codePointAt(0)});
  if(e==='hz')return hzDec(u);
  if(e==='iso-2022-kr')return krDec(u);
  if(P.has(TBN,e))return TBX().decode(e,u);
  if(P.has(ENC_SB,e)){var T=sbTab(e);for(i=0;i<u.length;i++)out.push(T[u[i]]<0?0xFFFD:T[u[i]]);return out}
  if(e==='gsm0338'){return Array.from(u).map(function(b){return b<0x80?b:0xFFFD})}
  if(MBW[e]){
    return [...new TextDecoder(MBW[e]).decode(u instanceof Uint8Array?u:new Uint8Array(u))].map(function(c){return c.codePointAt(0)});
  }
  return utf8Dec(u,true);
}
function encOne(e,cp){ /* the bytes of one character, or null where the set has none */
  if(e==='utf8'||e==='utf-8-strict'){if(e!=='utf8'&&cp>=0xD800&&cp<0xE000)return null;return Array.from(TE.encode(String.fromCodePoint(cp)))}
  var m;
  if((m=/^(UTF|UCS)-(16|32|2)(BE|LE)?$/.exec(e))){
    var le=m[3]==='LE',w=m[2]==='32'?4:2;
    if(w===4)return le?[cp&255,cp>>8&255,cp>>16&255,cp>>>24&255]:[cp>>>24&255,cp>>16&255,cp>>8&255,cp&255];
    var W2=[cp];if(cp>=0x10000){if(m[1]==='UCS')return null;W2=[0xD800+(cp-0x10000>>10),0xDC00+(cp-0x10000&1023)]}
    var o=[];W2.forEach(function(v){o.push.apply(o,le?[v&255,v>>8]:[v>>8,v&255])});return o;
  }
  if(e==='null')return [];
  if(P.has(ENC_SB,e)){var b=sbRev(e).get(cp);return b===undefined?null:[b]}
  if(e==='gsm0338')return cp<0x80?[cp]:null;
  if(P.has(TBN,e))return TBX().encOne(e,cp);
  if(MBW[e]){var r=mbRev(MBW[e]).get(cp);return r?r.slice():null}
  return null;
}
function hex4(cp){return cp.toString(16).padStart(4,'0')}
function encEncode(e,cps,check,line,who){ /* {bytes, die: message} as Encode's encode with that check */
  var out=[],bom=e==='UTF-16'?[0xFE,0xFF]:e==='UTF-32'?[0,0,0xFE,0xFF]:[];out.push.apply(out,bom);
  if(e==='UTF-7')return {bytes:utf7Enc(cps)};
  if(e==='MIME-Header-ISO_2022_JP'){var jp=mimeJpEnc(cps); /* a line of nothing but blanks has no word, and perl says so */
    if(jp.undef)err('Use of uninitialized value $word in pattern match (m//) at /usr/lib/x86_64-linux-gnu/perl/5.40/Encode/MIME/Header/ISO_2022_JP.pm line 63, '+who+'.');
    return {bytes:asc(jp.s)}}
  if(/^MIME-/.test(e))return {bytes:asc(mimeEnc(e,cps))};
  if(e==='hz')return hzEnc(cps,check,line,who);
  if(e==='iso-2022-kr')return {bytes:krEnc(cps)};
  var tb=P.has(TBN,e); /* Encode's own tables: what stands for a missing character goes in as it is, not through the set */
  for(var i=0;i<cps.length;i++){var cp=cps[i],b=encOne(e,cp);
    if(b){out.push.apply(out,b);continue}
    var msg='"\\x{'+hex4(cp)+'}" does not map to '+e;
    if(check&1)return {bytes:out,die:msg};
    if(check&2)err(msg+' at /usr/bin/piconv line '+line+', '+who+'.');
    if(check&4)return {bytes:out};
    var sub=qqSub(check,cp);
    if(tb)out.push.apply(out,asc(sub!==null?sub:TBX().sub(e)));
    else if(sub!==null){for(var k=0;k<sub.length;k++)out.push.apply(out,encOne(e,sub.charCodeAt(k))||[0x3F])}
    else out.push.apply(out,encOne(e,0x3F)||[0x3F]);
  }
  return {bytes:out};
}
function qqSub(check,cp){return check&0x100?'\\x{'+hex4(cp)+'}':check&0x200?'&#'+cp+';':check&0x400?'&#x'+cp.toString(16)+';':null}
/* Encode::CN::HZ 2.10: GB 2312 (gb2312-raw) between ~{ and ~}, ~~ a tilde, ~ and a newline nothing; each line begins in ASCII. Reading
   stops at what is none of these (a byte of 0x80 or more, a bad escape, a newline inside ~{ }) */
function hzDec(u){
  var out=[],i=0,n=u.length,a=true;
  while(i<n){var c=u[i],c2=u[i+1];
    if(a){
      if(c<0x80&&c!==0x7E){out.push(c);i++;continue}
      if(c===0x7E&&c2===0x7E){out.push(0x7E);i+=2;continue}
      if(c===0x7E&&c2===0x0A){i+=2;continue}
      if(c===0x7E&&c2===0x7B){a=false;i+=2;continue}
      break;
    }
    var j=i;while(j+1<n&&u[j]>=0x21&&u[j]<=0x77&&u[j+1]>=0x21&&u[j+1]<=0x7E)j+=2;
    if(j>i){out.push.apply(out,TBX().decode('gb2312-raw',u.slice(i,j)));i=j;continue}
    if(c===0x7E&&c2===0x7D){a=true;i+=2;continue}
    break;
  }
  return out;
}
function hzEnc(cps,check,line,who){
  var out=[],a=true,i=0,at='/usr/lib/x86_64-linux-gnu/perl/5.40/Encode/CN/HZ.pm line 159';
  while(i<cps.length){
    if(cps[i]<0x80){if(!a){out.push(0x7E,0x7D);a=true}while(i<cps.length&&cps[i]<0x80){if(cps[i]===0x7E)out.push(0x7E);out.push(cps[i++])}continue}
    var cp=cps[i++],t=TBX().encOne('gb2312-raw',cp);
    if(!t){var msg='"\\x{'+hex4(cp)+'}" does not map to gb2312-raw';
      if(check&1)return {bytes:out,die:msg,at:at};
      if(check&2)err(msg+' at '+at+', '+who+'.');
      if(check&4)continue;
      var sub=qqSub(check,cp);t=asc(sub!==null?sub:TBX().sub('gb2312-raw'))}
    if(t.length===2){if(a){out.push(0x7E,0x7B);a=false}out.push.apply(out,t)}
    else if(t.length){if(!a){out.push(0x7E,0x7D);a=true}out.push.apply(out,t)}
  }
  if(!a)out.push(0x7E,0x7D);
  return {bytes:out};
}
/* Encode::KR::2022_KR 2.4: euc-kr with the designator at the head of each line and KS X 1001 between SO and SI; reading takes the
   designators out, brings what is between SO and SI up, drops all from an ESC on, and reads euc-kr with \xHH for a bad byte */
function krDec(u){
  var s=bstr(u).replace(/\x1b\$\)C/g,'').replace(/\x0e([^\x0f]*)\x0f/g,function(m,x){return x.replace(/[\x21-\x7e]/g,function(c){return String.fromCharCode(c.charCodeAt(0)|0x80)})});
  s=s.replace(/\x1b[\s\S]*$/,'');
  return TBX().decode('euc-kr',new Uint8Array(asc(s)),true);
}
function krEnc(cps){
  var s=cps.map(function(cp){var b=TBX().encOne('euc-kr',cp);return b?bstr(b):'\\x{'+hex4(cp)+'}'}).join('');
  return asc('\x1b$)C'+s.replace(/(?:[\xa1-\xfe][\xa1-\xfe])+/g,function(r){return '\x0e'+r.replace(/[\s\S]/g,function(c){return String.fromCharCode(c.charCodeAt(0)&0x7F)})+'\x0f'}));
}
function utf7Dec(u){ /* RFC 2152 */
  var s=String.fromCharCode.apply(null,Array.from(u)),out=[],i=0;
  while(i<s.length){var c=s.charAt(i);
    if(c!=='+'){out.push(s.charCodeAt(i));i++;continue}
    var j=i+1;while(j<s.length&&/[A-Za-z0-9+\/]/.test(s.charAt(j)))j++;
    var b64=s.slice(i+1,j);if(!b64.length&&s.charAt(j)==='-'){out.push(43);i=j+1;continue}
    var bits=0,acc=0,units=[];for(var k=0;k<b64.length;k++){acc=acc<<6|'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(b64.charAt(k));bits+=6;if(bits>=16){bits-=16;units.push(acc>>bits&0xFFFF)}}
    for(k=0;k<units.length;k++){var v=units[k];if(v>=0xD800&&v<0xDC00&&k+1<units.length){out.push(0x10000+((v-0xD800)<<10)+(units[++k]-0xDC00))}else out.push(v)}
    i=s.charAt(j)==='-'?j+1:j;
  }
  return out;
}
function utf7Enc(cps){
  var A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',o='',i=0;
  function direct(c){return c<128&&/[A-Za-z0-9'(),\-.\/:?!"#$%&*;<=>@\[\]^_`{|} \t\r\n]/.test(String.fromCharCode(c))}
  while(i<cps.length){var c=cps[i];
    if(c===43){o+='+-';i++;continue}
    if(direct(c)){o+=String.fromCharCode(c);i++;continue}
    var units=[];while(i<cps.length&&!direct(cps[i])&&cps[i]!==43){var v=cps[i++];if(v>=0x10000){units.push(0xD800+(v-0x10000>>10),0xDC00+(v-0x10000&1023))}else units.push(v)}
    var bits=0,acc=0,s='+';units.forEach(function(x){acc=acc<<16|x;bits+=16;while(bits>=6){bits-=6;s+=A.charAt(acc>>bits&63)}acc&=(1<<bits)-1});if(bits)s+=A.charAt(acc<<(6-bits)&63);
    o+=s+'-'; /* Encode ends each run with -, whatever follows */
  }
  return Array.from(o).map(function(ch){return ch.charCodeAt(0)});
}
/* Encode::MIME::Header 2.29 (MIME-Header, MIME-B, MIME-Q): reading takes each encoded word (those next to each other with the same
   charset and encoding joined into one first, the missing = of a B word added) and decodes it in its charset; the rest stays as the
   bytes were. Writing makes UTF-8 words of at most 75 characters, B or Q, folded with CRLF and a space */
var MW_CS="[!\"#$%&'+\\-0-9A-Z\\\\^_`a-z{|}~]+",MW_LANG='[A-Za-z]{1,8}(?:-[0-9A-Za-z]{1,8})*',MW_WORD='=\\?'+MW_CS+'(?:\\*'+MW_LANG+')?\\?[QqBb]\\?[^?]*\\?=';
function b64dec(t){ /* MIME::Base64::decode: other characters skipped, an = ends it, a group cut short gives what it holds */
  var A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',o='',i=0,n=t.length;
  while(i<n){var c=[],k=0,end=false;
    do{var ch=t.charAt(i++),v=ch==='='?64:A.indexOf(ch);if(v>=0)c[k++]=v;
      if(i>=n){if(k<4){if(k<2)return o;if(k===2)c[2]=64;c[3]=64}break}}while(k<4);
    if(c[0]===64||c[1]===64)break;
    o+=String.fromCharCode(c[0]<<2|(c[1]&0x30)>>4);if(c[2]===64)break;
    o+=String.fromCharCode((c[1]&0x0F)<<4|(c[2]&0x3C)>>2);if(c[3]===64)break;
    o+=String.fromCharCode((c[2]&0x03)<<6|c[3]);}
  return o;
}
function mimeDec(e,str){ /* the bytes (as a string of them) -> the text */
  var db=e!=='MIME-Q',dq=e!=='MIME-B',output='',stop=false,
    reMatch=new RegExp('^([\\s\\S]*?)((?:'+MW_WORD+'\\s*)*'+MW_WORD+')'),reCap=new RegExp('^([\\s\\S]*?)(=\\?('+MW_CS+')((?:\\*'+MW_LANG+')?)\\?([QqBb]\\?[^?]*)\\?=(?:\\s*)?)'),
    rePad=new RegExp('(=\\?'+MW_CS+'(?:\\*'+MW_LANG+')?\\?[Bb]\\?)((?:[^?]{4})*[^?]{1,3})(\\?=)'),
    reJoin=new RegExp('=\\?('+MW_CS+')((?:\\*'+MW_LANG+')?)\\?([QqBb])\\?([^?]*)\\?=\\s*=\\?\\1\\2\\?\\3\\?([^?]*)\\?=');
  function word(cs,mt,text){ /* the decoded word, or null if it stays as it was */
    var enc=getEnc(cs.toLowerCase()==='utf8'?'UTF-8':cs);if(!enc)return null;
    var oct;if(/b/i.test(mt)&&db)oct=text.split(/(?<==)(?=[^=])/).map(b64dec).join('');
    else if(/q/i.test(mt)&&dq)oct=text.replace(/_/g,' ').replace(/=([0-9A-Fa-f]{2})/g,function(m,h){return String.fromCharCode(parseInt(h,16))});
    else return null;
    var cp=encDecode(enc,new Uint8Array(asc(oct)));return Array.isArray(cp)?String.fromCodePoint.apply(null,cp):oct;
  }
  while(!stop){
    var m=/^((?:[^\r\n]*(?:(?:\r\n|[\r\n])[ \t])?)*)(\r\n|[\r\n])?/.exec(str),line=m[1],sep=m[2]||'';str=str.slice(m[0].length);
    if(!line.length&&!sep.length)stop=true;
    var r;while((r=rePad.exec(line)))line=line.slice(0,r.index)+r[1]+r[2]+'='.repeat(4-r[2].length%4)+r[3]+line.slice(r.index+r[0].length);
    while((r=reJoin.exec(line)))line=line.slice(0,r.index)+'=?'+r[1]+r[2]+'?'+r[3]+'?'+r[4]+r[5]+'?='+line.slice(r.index+r[0].length);
    while((r=reMatch.exec(line))){
      output+=r[1].replace(/[\r\n]/g,'');var words=r[2];line=line.slice(r[0].length);
      var w;while((w=reCap.exec(words))){
        output+=w[1];words=words.slice(w[0].length);
        var p=w[5].split('?'),d=word(w[3],p[0],p[1].replace(/[\r\n]/g,''));
        if(d===null)output+=(/(?:^|[ \t])\n?$/.test(output)?'':' ')+w[2];else output+=d;
      }
      output+=words;
    }
    output+=line.replace(/[\r\n]/g,'')+sep;
  }
  return output;
}
function mimeEnc(e,cps){ /* the line, its newline too, as words of UTF-8 */
  var Q=e==='MIME-Q',words=[],oct=[];
  function bad(b){return !/[0-9A-Za-z !*+\-\/]/.test(String.fromCharCode(b))}
  function len(o){if(!Q)return 12+(o.length+2)/3*4;var n=o.filter(bad).length;return 12+n*3+o.length-n} /* as Encode counts them: B's not rounded */
  function word(o){return '=?UTF-8?'+(Q?'Q':'B')+'?'+(Q?o.map(function(b){return b===32?'_':bad(b)?'='+b.toString(16).toUpperCase().padStart(2,'0'):String.fromCharCode(b)}).join(''):btoa(bstr(o)))+'?='}
  cps.forEach(function(cp){var q=Array.from(TE.encode(String.fromCodePoint(cp)));if(len(oct.concat(q))>75){words.push(word(oct));oct=[]}oct=oct.concat(q)});
  if(oct.length)words.push(word(oct));
  var line=words.join(' '),o='',m;
  while(line.length){
    if((m=/^([^\n]{0,75})(\s|$)/.exec(line))){o+=m[1];line=line.slice(m[0].length);if(line.length)o+='\r\n'+m[2]}
    else if((m=/(\s)([^\n]*)$/.exec(line))){o+=line.slice(0,m.index);line=m[2];if(line.length)o+='\r\n'+m[1]}
    else{o+=line;break}
  }
  return o;
}
/* Encode::MIME::Header::ISO_2022_JP 1.9: the line in EUC-JP, its words of other than ASCII as ISO-2022-JP B words, lines kept
   to 76 (counting as it does: a word's room is measured against all of the header so far) */
var EJ_CHAR=/(\x8f[\xa1-\xfe][\xa1-\xfe]|\x8e[\xa1-\xdf]|[\xa1-\xfe][\xa1-\xfe]|[\x00-\x7f])$/;
function ejEnc(cps){return cps.map(function(cp){var b=TBX().encOne('euc-jp',cp);return b?bstr(b):'?'}).join('')}
function eucJis(s){ /* Encode::JP::JIS7 2.8's euc_jis for iso-2022-jp: JIS X 0212 has no place there, its bytes go as ? */
  s=s.replace(/(?:[\xa1-\xfe][\xa1-\xfe])+|(?:\x8e[\xa1-\xdf])+|(?:\x8f[\xa1-\xfe][\xa1-\xfe])+/g,function(c){
    var esc=c.indexOf('\x8e')>=0?'\x1b(I':c.indexOf('\x8f')>=0?'\x1b$(D':'\x1b$B',t=c.replace(/[\x8e\x8f]/g,'');
    t=t.replace(/[\xa1-\xfe]/g,function(x){return esc==='\x1b$(D'?'?':String.fromCharCode(x.charCodeAt(0)-0x80)});return esc+t+'\x1b(B'});
  return s.replace(/\x1b\(B(\x1b\(I|\x1b\$\(D|\x1b\$B)/g,'$1');
}
function mimeJpEnc(cps){
  var str=ejEnc(cps),bpl=76,trail=nlEnd(str)!==null;
  function lastLine(h){var i=h.lastIndexOf('\n');return h.slice(i+1)}
  function addWord(s,line){
    var result='';
    while(s.length){var target=s;s='';
      if(line.length+22+(/^(?:\x8f[\xa1-\xfe][\xa1-\xfe]|[\xa1-\xfe][\xa1-\xfe])/.test(target)?8:0)>bpl){line=line.replace(/[ \t\n\r]*$/,'\n');result+=line;line=' '}
      for(;;){var iso=eucJis(TBX().h2z(ejEnc(TBX().decode('euc-jp',new Uint8Array(asc(target))))));
        var enc='=?ISO-2022-JP?B?'+btoa(iso)+'?=';
        if(enc.length+line.length>bpl){var m=EJ_CHAR.exec(target);if(!m)break;target=target.slice(0,m.index);s=m[1]+s}
        else{line+=enc;break}}
    }
    return result+line;
  }
  var crlf=/\n\n?$/.test(str),old=str.replace(/\s+$/,''),tmp=old.split(/\s+/),words=[],i,header='';
  if(old==='')tmp=[];
  for(i=0;i<tmp.length-1;i++){if(!/^[\x21-\x7E]+$/.test(tmp[i])&&!/^[\x21-\x7E]+$/.test(tmp[i+1]))tmp[i+1]=tmp[i]+' '+tmp[i+1];else words.push(tmp[i])}
  words.push(tmp.length?tmp[tmp.length-1]:'');
  words.forEach(function(w){
    if(/^[\x21-\x7E]+$/.test(w)){if(lastLine(header).length+w.length>bpl)header+='\n '+w;else header+=w}
    else header=addWord(w,header);
    header+=lastLine(header).length===bpl?'\n ':' ';
  });
  header=header.replace(/\n? (?=\n|$)/g,'');
  str=crlf?header+'\n':header;
  var r=trail?null:nlEnd(str);if(r)str=str.slice(0,r[0])+str.slice(r[0]+r[1]);
  return {s:str,undef:old===''};
}
function nlEnd(s){ /* where perl's /(\n|\r|\x0d\x0a)$/ matches (its $ also before a newline at the very end): [at, length], or null */
  for(var i=0;i<s.length;i++){var c=s.charAt(i),L=c==='\n'?[1]:c==='\r'?[1,2]:[];
    for(var k=0;k<L.length;k++){var j=i+L[k];if(L[k]===2&&s.charAt(i+1)!=='\n')continue;if(j===s.length||j===s.length-1&&s.charAt(j)==='\n')return [i,L[k]]}}
  return null;
}
var PICONV_USAGE=['@N@ [-f from_encoding] [-t to_encoding]','      [-p|--perlqq|--htmlcref|--xmlcref] [-C N|-c] [-D] [-S scheme]','      [-s string|file...]','@N@ -l','@N@ -r encoding_alias','@N@ -h','Common options:',
  '  -l,--list','     lists all available encodings','  -r,--resolve encoding_alias','    resolve encoding to its (Encode) canonical name','  -f,--from from_encoding  ','     when omitted, the current locale will be used',
  '  -t,--to to_encoding    ','     when omitted, the current locale will be used','  -s,--string string         ','     "string" will be the input instead of STDIN or files',
  'The following are mainly of interest to Encode hackers:','  -C N | -c           check the validity of the input','  -D,--debug          show debug information','  -S,--scheme scheme  use the scheme for conversion',
  'Those are handy when you can only see ASCII characters:','  -p,--perlqq         transliterate characters missing in encoding to \\x{HHHH}','                      where HHHH is the hexadecimal Unicode code point',
  '  --htmlcref          transliterate characters missing in encoding to &#NNN;','                      where NNN is the decimal Unicode code point','  --xmlcref           transliterate characters missing in encoding to &#xHHHH;',
  '                      where HHHH is the hexadecimal Unicode code point',''];
prog('piconv',function(W,n,w){
  var name=(w[0]||'piconv').replace(/^.*\//,''),O={},ops=[],bad=false;
  function help(msg){if(msg)err(name+' error: '+msg);PICONV_USAGE.forEach(function(l){err(l.replace(/@N@/g,name))});st(0)}
  /* Getopt::Long, case kept, no bundling: a name or a unique beginning of one, after - or --; =value or the next word */
  var SPEC={from:['from','s'],f:['from','s'],to:['to','s'],t:['to','s'],list:['list'],l:['list'],string:['string','s'],s:['string','s'],check:['check','i'],C:['check','i'],c:['c'],
    perlqq:['perlqq'],p:['perlqq'],htmlcref:['htmlcref'],xmlcref:['xmlcref'],debug:['debug'],D:['debug'],scheme:['scheme','s'],S:['scheme','s'],resolve:['resolve','s'],r:['resolve','s'],help:['help']};
  for(var i=0;i<W.length;i++){var x=W[i];
    if(x==='--'){ops=ops.concat(W.slice(i+1));break}
    if(x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    var m=/^--?([^=]*)(?:=([\s\S]*))?$/.exec(x),k=m[1],cands;
    if(P.has(SPEC,k))cands=[k];else{cands=Object.keys(SPEC).filter(function(s){return s.indexOf(k)===0});var seen={};cands=cands.filter(function(s){var t=SPEC[s][0];if(seen[t])return false;seen[t]=1;return true})}
    if(!cands.length||!k){err('Unknown option: '+k);bad=true;continue}
    if(cands.length>1){err('Option '+k+' is ambiguous ('+cands.map(function(s){return SPEC[s][0]}).sort().join(', ')+')');bad=true;continue}
    var sp=SPEC[cands[0]],v=m[2];
    if(sp[1]){if(v===undefined){if(i+1<W.length&&(sp[1]==='s'||!/^-./.test(W[i+1])))v=W[++i];else{err('Option '+k+' requires an argument');bad=true;continue}}
      if(sp[1]==='i'&&!/^[-+]?\d+$/.test(v)){err('Value "'+v+'" invalid for option '+k+' (number expected)');bad=true;continue}
      O[sp[0]]=sp[1]==='i'?parseInt(v,10):v}
    else{if(v!==undefined){err('Option '+k+' does not take an argument');bad=true;continue}O[sp[0]]=1}
  }
  if(bad||O.help){help();return}
  if(O.list){say(ENC_NAMES);return}
  var env=D.envAll(),locale=env.LC_CTYPE||env.LC_ALL||env.LANG||'';
  var cx=encCtx(function(l){err(l)}); /* this piconv's own %Alias, and what perl warns as it looks */
  if(O.resolve!==undefined){var rv=encLookup(cx,O.resolve,'find_encoding');if(rv){P.typeLine(rv);return}err(name+': '+O.resolve+' is not known to Encode');st(1);return}
  if(!O.from&&!O.to){help();return}
  var from=O.from||locale,to=O.to||locale;
  if(!from){help('from_encoding unspecified');return}
  if(!to){help('to_encoding unspecified');return}
  if((needTB(getEnc(from))||needTB(getEnc(to)))&&!TBX()){P.queue(function(){return P.load(['progs-mz4.js'])});P.queue(function(){if(TBX())convert();else{err(name+': cannot load its tables');P.status(1)}});return}
  convert();
  function convert(){
  if(O.string){
    var ef=encLookup(cx,from,'find_encoding'),et=ef&&encLookup(cx,to,'find_encoding');
    if(!ef){err("Unknown encoding '"+from+"' at /usr/bin/piconv line 46.");st(255);return}
    if(!et){err("Unknown encoding '"+to+"' at /usr/bin/piconv line 46.");st(255);return}
    var sL=[O.string];sL.open=true;var cp0=encDecode(ef,D.bytesOf(sL));var r0=encEncode(et,Array.isArray(cp0)?cp0:[],0,46,'');if(r0.bytes.length)emit(r0.bytes);return;
  }
  var scheme='from_to';
  if(O.scheme!==undefined){if(/^(from_to|decode_encode|perlio)$/.test(O.scheme))scheme=O.scheme;else err("Unknown scheme '"+O.scheme+"', fallback to 'from_to'.")}
  var check=O.check||O.c||0;if(O.perlqq)check=0x100;if(O.htmlcref)check=0x200;if(O.xmlcref)check=0x400;
  var efrom=encLookup(cx,from,'getEncoding');if(!efrom){err("Unknown encoding '"+from+"' at /usr/bin/piconv line 65.");st(255);return}
  var eto=encLookup(cx,to,'getEncoding');if(!eto){err("Unknown encoding '"+to+"' at /usr/bin/piconv line 66.");st(255);return}
  if(O.debug)say(['Scheme: '+scheme,'From:   '+from+' => '+efrom,'To:     '+to+' => '+eto]);
  var srcs=ops.length?ops:['-'],IN=P.stdin(),outB=[];
  function flush(){if(outB.length){emit(outB);outB=[]}}
  for(var s=0;s<srcs.length;s++){var f=srcs[s],u;
    if(f==='-'&&!ops.length){u=IN?D.bytesOf(IN):null;if(u===null){P.input([],function(){});return}} /* the keyboard: read until ^D */
    else{var r=readOr(f);if(r.why){flush();err("Can't open "+f+': '+r.why+' at /usr/bin/piconv line 90.');continue}u=r.u}
    var who=ops.length?'<$ifh>':'<STDIN>',lineNo=0,at=0;
    while(at<u.length){var e2=u.indexOf(10,at),end=e2<0?u.length:e2+1,line=u.subarray(at,end);at=end;lineNo++;
      var cps=encDecode(efrom,line);
      if(!Array.isArray(cps)){flush();err(cps.die+' at /usr/bin/piconv line 101, '+who+' line '+lineNo+'.');st(ops.length?25:255);return}
      if(scheme==='decode_encode'&&check&1){var bad1=cps.indexOf(0xFFFD);if(bad1>=0&&efrom!=='utf8'&&efrom!=='utf-8-strict'||bad1>=0&&!/�/.test(TD.decode(line))){flush();err(efrom+' "\\x'+line[0].toString(16).toUpperCase()+'" does not map to Unicode at /usr/bin/piconv line 115, '+who+' line '+lineNo+'.');st(255);return}}
      var r2=encEncode(eto,cps,scheme==='decode_encode'?0:scheme==='perlio'?0x100:check,101,who+' line '+lineNo);
      if(r2.die){flush();err(r2.die+' at '+(r2.at||'/usr/bin/piconv line 101')+', '+who+' line '+lineNo+'.');st(ops.length?25:255);return}
      outB.push.apply(outB,r2.bytes);
    }
  }
  flush();st(0);
  }
});
/* bytes to the standard output: text as text, anything else as the bytes are kept; open: no newline of its own at the end */
function emit(b){
  var u=b instanceof Uint8Array?b:new Uint8Array(b),bin=!D.isText(u),L=P.lines(bin?D.toBin(u):TD.decode(u));if(bin)L.raw=true;P.say(L);
}

/* ---------- ncurses 6.5's tic: terminal descriptions compiled into the terminfo database (the guest's: ~/.terminfo), or translated to
   termcap or terminfo source; the compiler is progs-full-d2.js's, which captoinfo and infotocap share ---------- */
prog('tic',function(W,n,w){P.queue(function(){if(!D.ncProg)return P.load(['progs-full-d2.js'])});P.queue(function(){if(D.ncProg)D.ncProg('tic',W,w&&w[0])})});

/* ---------- newt 0.52.25's whiptail: dialog boxes drawn as newt draws them on a VT220 (no colours: the entry fields as
   underscores, the shadow unseen), the answer on the standard error (or --output-fd) ---------- */
function wtWidth(s){return [...s].length}
function wtWrap(text,w){ /* newt's textbox reflow: words to width w; \n ends a line */
  var out=[];String(text).split('\n').forEach(function(par){
    var words=par.split(' '),line='';
    if(par===''){out.push('');return}
    words.forEach(function(wd){
      if(line===''){line=wd}else if(wtWidth(line)+1+wtWidth(wd)<=w){line+=' '+wd}else{out.push(line);line=wd}
      while(wtWidth(line)>w){out.push([...line].slice(0,w).join(''));line=[...line].slice(w).join('')}
    });
    out.push(line);
  });
  return out;
}
var WT_USAGE=null;
prog('whiptail',function(W,n,w){
  var o={},mode=null,args=[],bad=null,MODES=['msgbox','yesno','infobox','inputbox','passwordbox','textbox','menu','checklist','radiolist','gauge'];
  var STR=['backtitle','default-item','title','yes-button','no-button','ok-button','cancel-button'],FL=['clear','defaultno','nocancel','noitem','notags','scrolltext','separate-output','topleft','fb','fullbuttons','help','version'];
  function usage(err){var L=D.usageOf('whiptail');if(err){L.forEach(function(l){P.typeLine(l,'err')});st(255)}else say(L)}
  for(var i=0;i<W.length;i++){var x=W[i];
    if(x==='--'){args=args.concat(W.slice(i+1));break}
    if(/^--./.test(x)){var k=x.slice(2).replace(/=.*/,''),v=/=/.test(x)?x.slice(x.indexOf('=')+1):undefined;
      if(MODES.indexOf(k)>=0){if(mode){usage(true);return}mode=k;continue}
      if(STR.indexOf(k)>=0||k==='output-fd'){if(v===undefined)v=W[++i];if(v===undefined){bad=[x,'missing argument'];break}if(k==='output-fd'&&!/^-?\d+$/.test(v)){bad=[x,'invalid numeric value'];break}o[k]=v;continue}
      if(FL.indexOf(k)>=0){o[k]=1;continue}
      bad=[x,'unknown option'];break}
    if(x==='-h'){o.help=1;continue}if(x==='-v'){o.version=1;continue}
    if(/^-./.test(x)&&!/^-\d/.test(x)){bad=[x,'unknown option'];break}
    args.push(x);
  }
  if(o.help){usage(false);return}
  if(o.version){P.typeLine('whiptail (newt): 0.52.25');return}
  if(bad){err(bad[0]+': '+bad[1]);st(1);return} /* popt's own words, with no program name */
  if(!mode||args.length<3){usage(true);return}
  var text=args[0],num=function(s){if(!/^\d+$/.test(s))return NaN;var b=BigInt(s),M=(1n<<63n)-1n;return Number(BigInt.asIntN(32,b>M?M:b))},H=num(args[1]),Wd=num(args[2]),LH=1,rest=args.slice(3);
  if(isNaN(H)||isNaN(Wd)){usage(true);return}
  if(/^(menu|checklist|radiolist)$/.test(mode)){if(!rest.length||isNaN(num(rest[0]))){usage(true);return}LH=num(rest.shift())}
  if(mode==='textbox'){var r=readOr(text);if(r.why){err(text+': '+r.why);st(255);return}text=TD.decode(r.u)}
  text=text.replace(/\\n/g,'\n');
  var items=[];
  if(/^(menu|checklist|radiolist)$/.test(mode)){
    var per=mode==='menu'?2:(o.noitem?2:3);
    if(!rest.length||rest.length%per){usage(true);return}
    for(var j=0;j<rest.length;j+=per){var it={tag:rest[j],text:o.noitem?'':rest[j+1]};if(mode!=='menu'){var s=rest[j+per-1];it.on=s==='1'||/^(on|yes)$/i.test(s)}items.push(it)}
  }
  var gaugeIn=mode==='gauge'?(P.stdin()||[]).slice():null,init=mode==='gauge'?parseInt(rest[0],10)||0:null;
  if(mode==='gauge'&&(!rest.length||!/^\d+$/.test(rest[0]))){usage(true);return}
  var fullB=!!(o.fb||o.fullbuttons),bh=fullB?3:1,last=[],result=null,rc=0;
  if(H>0&&Wd>0&&(Wd+5)*(H+3)>6e8){err('Segmentation fault');st(139);return} /* newt saves the screen under a window that size and has no memory for it (trixie: 10 by 50000000 and 25000000 by 20 crash, 10 by 40000000 and 20000000 by 20 do not) */
  if(!document.getElementById('p9-rb')){var css=document.createElement('style');css.id='p9-rb';css.textContent='.line .k3{font-weight:bold;background:var(--phos);color:#020603;text-shadow:none}';document.head.appendChild(css)} /* reverse and bold at once */
  P.program(function(S,done){
    var R=S.rows,C=S.cols,h=H,wd=Wd,lh=LH;
    if(h<=0||wd<=0||lh<=0){ /* whiptail's guessSize: the text's lines (and their overflow) and widest line, the title, the buttons, the list */
      var gw=0,gh=0,mw0=C-4;
      text.split('\n').forEach(function(l,k,A){if(k===A.length-1&&l==='')return;var ch=wtWidth(l);gw=Math.max(gw,ch);gh+=1+Math.floor(ch/mw0)});
      gh+=2;gw+=2;gw=Math.min(gw,mw0);
      if(o.title)gw=Math.max(gw,wtWidth(o.title));
      if(gw>0)gw+=4;
      function sfb(cnt){if(fullB){gh+=4;gw=Math.max(gw,cnt===1?7:20)}else{gh+=2;gw=Math.max(gw,cnt===1?7:19)}}
      if(/^(menu|checklist|radiolist)$/.test(mode)){
        sfb(o.nocancel?1:2);
        var ov=mode==='menu'?5:10,tw0=0,dw=0;items.forEach(function(t){tw0=Math.max(tw0,wtWidth(t.tag));dw=Math.max(dw,wtWidth(o.noitem?'':t.text))});
        if(o.notags){tw0=0;ov-=mode==='menu'?1:2}if(o.noitem)dw=0;
        gw=Math.min(Math.max(gw,tw0+dw+ov),C);var hh=Math.min(items.length,R-gh-4);gh+=hh+1;lh=hh;
      }else if(mode==='yesno')sfb(2);else if(mode==='msgbox')sfb(1);else if(/^(inputbox|passwordbox)$/.test(mode)){sfb(o.nocancel?1:2);gh+=1}else if(mode==='gauge')gh+=2;
      gw+=2;gh+=2;if(gh>R-1){gh=R-1;gw+=2}
      wd=Math.min(Math.max(wd,gw),C);h=Math.max(h,gh);
    }
    /* a window bigger than the screen is drawn where it would be, its edges off the screen; one more than ten screens (and its text)
       across or down is drawn as one that size: the same on the screen, all but where a gauge's filled part ends */
    var big=[...text].length+items.length+40;wd=Math.min(wd,10*C+2*big);h=Math.min(h,10*R+2*big);lh=Math.min(lh,10*R+2*big);
    var iw2=wd-2,ih=h-2,left=o.topleft?1:Math.floor((C-iw2)/2),top=o.topleft?1:Math.floor((R-ih)/2);
    var G=[],A=[];for(var r=0;r<R;r++){G.push(new Array(C).fill(' '));A.push(new Array(C).fill(''))}
    function put(y,x,s){y+=top;x+=left;[...s].forEach(function(ch,k){if(y>=0&&y<R&&x+k>=0&&x+k<C)G[y][x+k]=ch})}
    /* newt's colours on a terminal with none: the focused button's label (and the menu's current item) in reverse video, bold too
       while the menu has the focus; a checklist's mark at the cursor reversed; the gauge's filled part reversed, the rest underlined */
    function att(y,x,n,a){y+=top;x+=left;for(var k=0;k<n;k++)if(y>=0&&y<R&&x+k>=0&&x+k<C)A[y][x+k]=a}
    function row(y){var o='',cur='';for(var x=0;x<C;x++){var a=A[y][x];if(a!==cur){o+='\u0005'+(a||'-');cur=a}o+=G[y][x]}
      return o.replace(/(\u0005-)?\s+$/,'').replace(/\u0005-$/,'')}
    function putAbs(y,x,s){[...s].forEach(function(ch,k){if(y>=0&&y<R&&x+k>=0&&x+k<C)G[y][x+k]=ch})}
    if(o.backtitle)putAbs(0,0,o.backtitle);
    /* the window: its border round the inside, the title centred in the top */
    putAbs(top-1,left-1,'┌'+'─'.repeat(iw2)+'┐');putAbs(top+ih,left-1,'└'+'─'.repeat(iw2)+'┘');
    for(r=0;r<ih;r++){putAbs(top+r,left-1,'│');putAbs(top+r,left+iw2,'│')}
    if(o.title){var tl2=wtWidth(o.title),tx=left+Math.floor((iw2-tl2)/2);putAbs(top-1,tx-2,'┤ '+o.title+' ├')}
    var comps=[],focus=0,txtTop;
    function button(x,y,label,id){comps.push({k:'btn',x:x,y:y,label:label,id:id})}
    function textAt(x,y,wdt,maxh){var L=wtWrap(text,wdt);if(maxh!==undefined&&L.length>maxh)L=L.slice(0,Math.max(0,maxh));L.forEach(function(l,k){put(y+k,x,l)});return L.length}
    function bt(i){return [o['ok-button']||'Ok',o['cancel-button']||'Cancel',o['yes-button']||'Yes',o['no-button']||'No'][i]}
    function addButtons(){if(o.nocancel)button(Math.floor((iw2-8)/2),ih-bh-1,bt(0),'ok');else{button(Math.floor((iw2-18)/3),ih-bh-1,bt(0),'ok');button(Math.floor((iw2-18)/3)*2+9,ih-bh-1,bt(1),'cancel')}}
    if(/^(msgbox|textbox|infobox|yesno)$/.test(mode)){
      var tl3=textAt(1,1,iw2-2,ih-3-bh);
      if(mode==='msgbox'||mode==='textbox')button(Math.floor((iw2-8)/2),ih-1-bh,bt(0),'ok');
      if(mode==='yesno'){button(Math.floor((iw2-16)/3),ih-1-bh,bt(2),'yes');button(Math.floor((iw2-16)/3)*2+9,ih-1-bh,bt(3),'no');if(o.defaultno)focus=1}
    }else if(mode==='inputbox'||mode==='passwordbox'){
      txtTop=Math.min(textAt(1,0,iw2-2,ih-3-bh),ih-3-bh);
      comps.push({k:'entry',x:1,y:txtTop+1,w:iw2-2,v:rest[0]||'',pw:mode==='passwordbox'});addButtons();
    }else if(mode==='menu'){
      txtTop=Math.min(textAt(1,0,iw2-2,ih-4-bh-lh),Math.max(0,ih-4-bh-lh));
      var mt=0,mx=0;items.forEach(function(t){mt=Math.max(mt,wtWidth(t.tag));mx=Math.max(mx,wtWidth(t.text))});if(o.notags)mt=0;
      var sc=lh<items.length?2:0,lw=Math.min(mt+mx+sc+1,C-6),tw2=mx,gw2=mt;
      if(mx===0)gw2=lw;else{gw2++;while(tw2+gw2+sc>lw){if(tw2>=gw2&&tw2>0)tw2--;else if(gw2>0)gw2--;else break}}
      var cur=0;if(o['default-item']!==undefined)items.forEach(function(t,k){if(t.tag===o['default-item'])cur=k});
      comps.push({k:'list',x:Math.floor((iw2-lw)/2),y:txtTop+1,h:lh,w:lw,sc:!!sc,cur:cur,first:Math.max(0,Math.min(cur,items.length-lh)),
        rows:items.map(function(t){return o.notags?t.text:[...t.tag].slice(0,gw2).join('').padEnd(gw2)+[...t.text].slice(0,tw2).join('')})});
      addButtons();
    }else if(mode==='checklist'||mode==='radiolist'){
      txtTop=Math.min(textAt(1,0,iw2-2,ih-3-bh-lh),Math.max(0,ih-3-bh-lh));
      var mw=0;items.forEach(function(t){mw=Math.max(mw,wtWidth(t.tag))});
      if(mode==='radiolist'){var on=-1;items.forEach(function(t,k){if(t.on&&on<0)on=k;t.on=false});if(on>=0)items[on].on=true}
      comps.push({k:'checks',x:2,y:txtTop+1,h:lh,cur:0,first:0,sb:lh<items.length,radio:mode==='radiolist',rows:items.map(function(t){return o.notags?t.text:t.tag.padEnd(mw)+'  '+t.text})});
      addButtons();
    }else if(mode==='gauge'){
      txtTop=textAt(1,0,iw2-2,ih-3);comps.push({k:'scale',x:2,y:ih-2,w:iw2-4,v:init});
    }
    function scroll(c){var sx=c.x+c.w,y0=c.y,n2=c.rows.length;put(y0,sx,'↑');put(y0+c.h-1,sx,'↓');for(var k=1;k<c.h-1;k++)put(y0+k,sx,'▒');
      var pos=c.h>2?1+Math.floor(c.cur*(c.h-3)/Math.max(1,n2-1)):0;if(c.h>2)put(y0+pos,sx,'▮')}
    function drawComp(c){
      var on=c===comps[focus];
      if(c.k==='btn'){if(fullB){var L=wtWidth(c.label);put(c.y,c.x,'┌'+'─'.repeat(L+2)+'┐');put(c.y+1,c.x,'│ '+c.label+' │');put(c.y+2,c.x,'└'+'─'.repeat(L+2)+'┘');att(c.y+1,c.x+1,L+2,on?'2':'')}
        else{put(c.y,c.x+1,'<'+c.label+'>');att(c.y,c.x+1,wtWidth(c.label)+2,on?'2':'')}} /* a compact button: one blank, then <label> */
      else if(c.k==='entry'){var shown=c.pw?'*'.repeat([...c.v].length):c.v,sv=[...shown];var off=Math.max(0,sv.length-(c.w-1));put(c.y,c.x,(sv.slice(off).join('')+'_'.repeat(c.w)).slice(0,c.w))}
      else if(c.k==='list'){for(var k=0;k<c.h;k++){var t=c.rows[c.first+k];put(c.y+k,c.x,(t===undefined?'':t).padEnd(c.w-(c.sc?2:0)));att(c.y+k,c.x,c.w-(c.sc?2:0),c.first+k===c.cur?(on?'3':'2'):'')}if(c.sc){c.w=c.w;scroll({x:c.x,w:c.w,y:c.y,h:c.h,cur:c.cur,rows:c.rows})}}
      else if(c.k==='checks'){for(var k2=0;k2<c.h;k2++){var i2=c.first+k2,t2=c.rows[i2];if(t2===undefined)continue;var on2=items[i2].on;put(c.y+k2,c.x,(c.radio?(on2?'(*) ':'( ) '):(on2?'[*] ':'[ ] '))+t2);att(c.y+k2,c.x+1,1,on&&i2===c.cur?'2':'')}
        if(c.sb)scroll({x:iw2-4-1,w:1,y:c.y,h:c.h,cur:c.cur,rows:c.rows})}
      else if(c.k==='scale'){var pct=Math.max(0,Math.min(100,c.v)),lab=pct+'%',fill=Math.floor(c.w*pct/100),bar=' '.repeat(c.w);var st0=Math.floor((c.w-lab.length)/2)+1;bar=bar.slice(0,st0)+lab+bar.slice(st0+lab.length);put(c.y,c.x,bar);att(c.y,c.x,fill,'2');att(c.y,c.x+fill,c.w-fill,'4')}
    }
    function paint(){comps.forEach(drawComp);last=G.map(function(r,y){return row(y)});var f=comps[focus];
      var cy=0,cx=0;if(f){cy=top+f.y+(f.k==='list'||f.k==='checks'?f.cur-f.first:0);cx=left+f.x+(f.k==='btn'?(fullB?2:2):f.k==='entry'?Math.min([...f.v].length,f.w-1):f.k==='checks'?1:0)}
      S.draw(last,cy,cx)}
    var focusable=comps.filter(function(c){return c.k!=='scale'});
    if(focusable.length&&focus>=focusable.length)focus=0;
    comps=focusable.concat(comps.filter(function(c){return c.k==='scale'}));
    function finish(code,res){rc=code;result=res;S.close();done()}
    if(mode==='infobox'){paint();S.close();done();return {feed:function(){},draw:paint}}
    if(mode==='gauge'){paint();
      var Q=gaugeIn,qi=0;
      (function step(){if(qi>=Q.length){S.close();done();return}var l=Q[qi++];
        if(l==='XXX'){var pc=Q[qi++];var buf=[];while(qi<Q.length&&Q[qi]!=='XXX')buf.push(Q[qi++]);qi++;text=buf.join('\n');for(var r=0;r<ih-3;r++)put(r,1,' '.repeat(iw2-2));textAt(1,0,iw2-2,ih-3);l=pc}
        if(/^\d+$/.test(l||'')){comps[0].v=parseInt(l,10);paint()}
        S.after(80,step)})();
      return {feed:function(k){if(k==='C-c'){S.close();done()}},draw:paint};
    }
    paint();
    return {draw:paint,feed:function(k){
      var c=comps[focus];
      if(k==='C-c'){rc=-2;S.close();done();return}
      if(k==='Escape'){finish(255,null);return}
      if(k==='Tab'||k==='ArrowRight'&&c.k==='btn'){focus=(focus+1)%comps.length;paint();return}
      if(k==='M-Tab'||k==='ArrowLeft'&&c.k==='btn'){focus=(focus+comps.length-1)%comps.length;paint();return}
      if((c.k==='list'||c.k==='checks')&&(k==='ArrowDown'||k==='ArrowUp'||k==='PageDown'||k==='PageUp'||k==='Home'||k==='End')){
        var n3=c.rows.length,d=k==='ArrowDown'?1:k==='ArrowUp'?-1:k==='PageDown'?c.h:k==='PageUp'?-c.h:k==='Home'?-n3:n3;
        c.cur=Math.max(0,Math.min(n3-1,c.cur+d));if(c.cur<c.first)c.first=c.cur;if(c.cur>=c.first+c.h)c.first=c.cur-c.h+1;paint();return}
      if(c.k==='btn'&&k==='ArrowDown'||c.k==='btn'&&k==='ArrowUp'){focus=(focus+(k==='ArrowDown'?1:comps.length-1))%comps.length;paint();return}
      if(c.k==='checks'&&k===' '){var it=items[c.cur];if(c.radio){items.forEach(function(t){t.on=false});it.on=true}else it.on=!it.on;paint();return}
      if(c.k==='entry'){
        if(k==='Backspace'||k==='C-h'){c.v=[...c.v].slice(0,-1).join('');paint();return}
        if(k.length===1&&k>=' '){c.v+=k;paint();return}
      }
      if(k==='Enter'||k===' '&&c.k==='btn'||k==='F12'){
        var id=c.k==='btn'?c.id:'ok';if(k==='F12')id='ok';
        if(id==='cancel'||id==='no'){finish(1,null);return}
        if(mode==='msgbox'||mode==='textbox'||mode==='yesno'){finish(0,null);return}
        if(mode==='inputbox'||mode==='passwordbox'){var e=comps.filter(function(x){return x.k==='entry'})[0];finish(0,e.v);return}
        if(mode==='menu'){var l2=comps.filter(function(x){return x.k==='list'})[0];finish(0,items[l2.cur].tag);return}
        if(mode==='radiolist'){var sel=items.filter(function(t){return t.on})[0];finish(0,sel?sel.tag:null);return}
        if(mode==='checklist'){var S2=items.filter(function(t){return t.on}).map(function(t){return t.tag});finish(0,o['separate-output']?S2.map(function(t){return t+'\n'}).join(''):S2.map(function(t){return '"'+t+'"'}).join(' '));return}
      }
    }};
  },{all:true});
  P.queue(function(){
    if(rc===-2){P.status(130,true);return}
    var keep=o.clear?[]:last.slice();while(keep.length&&keep[keep.length-1]==='')keep.pop();say(keep); /* newt leaves the screen as it was, the cursor at its foot */
    if(result!==null&&result!==undefined&&result!==''){var fd=o['output-fd']===undefined?'2':o['output-fd'];
      var L=P.lines(result);
      if(fd==='1')P.say(L);else if(fd==='2')L.forEach(function(l,i){P.typeLine(l,'err',undefined,{open:!!L.open&&i===L.length-1})});
      else{err('Cannot open output-fd');P.status(255);return}}
    st(rc);
  });
});

/* ---------- the programs that answer the guest as a booted trixie server answers (their answers in progs-mz3.js, picked by
   progs-full-b.js): what runs a command here runs it, and systemd-cgls shows this machine's own processes ---------- */
var BNAMES=["systemd-cat", "systemd-cgls", "systemd-delta", "systemd-inhibit", "systemd-sysext", "systemd-confext", "systemd-ask-password", "systemd-run", "systemd-mount", "systemd-umount", "systemd-tmpfiles", "systemd-sysusers", "systemd-firstboot", "systemd-machine-id-setup", "systemd-notify", "systemd-creds", "udevadm", "networkctl", "wtmpdb", "routel", "tc", "swapon", "prlimit", "setpriv", "runlevel", "telinit", "run0", "modprobe", "rmmod", "nsenter", "unshare", "uclampset", "slabtop", "readprofile", "rtcwake", "setpci"];
function bdef(n){for(var i=P.defs.length-1;i>=0;i--){var d=P.defs[i];if(d.names&&d.names.indexOf(n)>=0&&/progs-mz3\.js$/.test(d.from||''))return d}return null}
var HOOK={};
BNAMES.forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||'';
  if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!D.inPath(n)){err(P.profile.notFound.replace('%s',w0));st(127);return}
  if(byLink(n,a,raw,w))return;
  if(P.has(HOOK,n)&&HOOK[n](a,w)===true)return;
  var d=bdef(n);if(d)d.run(a,raw,w);else first(n,a);
}})});
/* systemd-cgls: the control groups as systemd 257 lists them (the order a booted trixie server lists them in), with this machine's
   processes: its services' as systemctl status has them, the login session's (login, the shell, what runs from it, cgls itself) */
var CG_ORDER=['systemd-udevd.service','cron.service','systemd-journald.service','ssh.service','exim4.service','dbus.service','systemd-timesyncd.service','getty@tty1.service','systemd-logind.service'];
function cgTree(then){
  P.capture('systemctl status',null,function(L){
    var units={},cur=null,inCg=false;
    L.forEach(function(l){
      if(/^\s+CGroup: \//.test(l)){inCg=true;return}
      if(!inCg)return;
      var t=l.replace(/^[\s│├└─]+/,'');
      var m=/^(\d+) (.*)$/.exec(t);
      if(m){if(cur)units[cur].push([+m[1],m[2].replace(/^"(.*)"$/,'$1')]);return} /* systemctl quotes a name in brackets; cgls does not */
      cur=t;units[cur]=units[cur]||[];
    });
    then(units);
  });
}
function cgRender(units,args,self){
  var sess=[],procs=P.procs(),byPid={};procs.forEach(function(p){byPid[p.pid]=p.cmd});
  var login=procs.filter(function(p){return /^(\/bin\/)?login\b/.test(p.cmd)})[0]; /* login, in the session's scope since pam_systemd moved it there */
  if(login)sess.push([login.pid,login.cmd]);
  sess.push([868,'-bash']);
  (P.bourne&&P.bourne.shells?P.bourne.shells():[]).forEach(function(t){sess.push([t.pid,t.bash?'bash':'sh'])});
  (P.jobs?P.jobs():[]).forEach(function(j){sess.push([j.pid,j.cmd])});
  sess.push(self);
  var user=(units['init.scope']&&units['user@1001.service']===undefined)?[]:null;
  var um=units['init.scope'];
  function procLines(L){var wd=0;L.forEach(function(p){wd=Math.max(wd,String(p[0]).length)});return L.map(function(p){return {t:String(p[0]).padStart(wd)+' '+p[1]}})}
  var userInit=[];Object.keys(units).forEach(function(k){if(k==='init.scope'&&units[k].some(function(p){return /systemd --user|sd-pam/.test(p[1])}))userInit=units[k].filter(function(p){return /systemd --user|sd-pam/.test(p[1])})});
  var tree={t:'-.slice',k:[
    {t:'user.slice',k:[{t:'user-1001.slice',k:[{t:'user@1001.service …',k:[{t:'init.scope',k:procLines(userInit.length?userInit:[[844,'/usr/lib/systemd/systemd --user'],[848,'(sd-pam)']])}]},{t:'session-1.scope',k:procLines(sess)}]}]},
    {t:'init.scope',k:procLines([[1,'/sbin/init']])},
    {t:'system.slice',k:[]}]};
  var sys=tree.k[2].k;
  CG_ORDER.concat(Object.keys(units).filter(function(u){return /\.service$/.test(u)&&CG_ORDER.indexOf(u)<0&&!/^(serial-getty@ttyS0|user@)/.test(u)})).forEach(function(u){
    var p=units[u];if(!p||!p.length)return;
    if(u==='systemd-udevd.service'){sys.push({t:u+' …',k:[{t:'udev',k:procLines(p)}]});return}
    if(/^getty@/.test(u)){sys.push({t:'system-getty.slice',k:[{t:u,k:procLines(p)}]});return}
    sys.push({t:u,k:procLines(p)});
  });
  function find(node,path){if(!path.length)return node;var nx=(node.k||[]).filter(function(c){return c.t.replace(/ …$/,'')===path[0]})[0];return nx?find(nx,path.slice(1)):null}
  /* -c (--cgroup-id): each control group's id after its name; -x (--xattr): its extended attributes below it, as the guest may read
     them: the system manager's units and slices (not system.slice, nor the scopes) carry user.invocation_id (systemctl status's
     Invocation), the delegated ones user.delegate too. The ids are those of a booted trixie server's */
  var CGID={'user.slice':243,'user-1001.slice':2454,'user@1001.service':2595,'user@1001.service/init.scope':2643,'session-1.scope':2868,'init.scope':28,'system.slice':71,
    'systemd-udevd.service':1490,'systemd-udevd.service/udev':1533,'cron.service':2024,'systemd-journald.service':845,'ssh.service':2282,'exim4.service':2239,'dbus.service':2067,
    'systemd-timesyncd.service':1361,'system-getty.slice':114,'getty@tty1.service':2368,'systemd-logind.service':2153};
  var want={id:false,x:false};args.forEach(function(x){var m;
    if(/^-[a-zA-Z]+$/.test(x)){if(x.indexOf('c')>0)want.id=true;if(x.indexOf('x')>0)want.x=true}
    if((m=/^--(cgroup-id|xattr)(?:=(.*))?$/.exec(x)))want[m[1]==='xattr'?'x':'id']=m[2]===undefined||/^(1|yes|y|true|t|on)$/.test(m[2])});
  function nm(c,par){var n=c.t.replace(/ …$/,'');return /^(init\.scope|udev)$/.test(n)&&par&&par!=='-.slice'?par+'/'+n:n}
  function lines(node,pre,out,par){(node.k||[]).forEach(function(c,i,A){var last=i===A.length-1,cp=pre+(last?'  ':'│ ');
    if(/^\d/.test(c.t.trim())){out.push(pre+(last?'└─':'├─')+c.t);return}
    var n=nm(c,par),id=want.id?CGID[n]||(1000+(D.invocation?parseInt(D.invocation(n).slice(0,4),16)%2000:0)):0;
    out.push(pre+(last?'└─':'├─')+c.t+(id?' (#'+id+')':''));
    if(want.x&&/\.(slice|service)$/.test(n)&&n!=='system.slice'&&D.invocation){out.push(cp+'→ user.invocation_id: '+D.invocation(n));if(/^(user@\d+|systemd-udevd)\.service$/.test(n))out.push(cp+'→ user.delegate: 1')}
    lines(c,cp,out,c.t.replace(/ …$/,''))});return out}
  /* each operand as cg_split_spec takes it: an absolute, normalized path; or a controller name (letters, digits and _, not first; name=
     before it allowed), with :path after it or not, which shows the tree from / (the controllers are one hierarchy here). One it cannot
     split is said at once; one with no such group shows its header; the first failure is told at the end. Only with no operand at
     all is -.slice shown (trixie, as the guest, booted and in a container) */
  function split(s){var p=s,i=s.indexOf(':');
    if(s.charAt(0)!=='/'){var c=(i<0?s:s.slice(0,i)).replace(/^name=/,'');
      if(c!=='_systemd'&&!/^[A-Za-z0-9][A-Za-z0-9_]{0,254}$/.test(c))return null;p=i<0||i===s.length-1?'/':s.slice(i+1);if(p.charAt(0)!=='/')return null}
    return /\/\/|\/\.\.?(\/|$)/.test(p)?null:p}
  var out=[],ops=args.filter(function(x){return !/^-/.test(x)}),none=!ops.length;
  if(none)ops=['/'];
  var bad=null;
  ops.forEach(function(p0){
    var sp=split(p0);if(sp===null){err('Failed to split argument '+p0+': Invalid argument');bad=bad||'Invalid argument';return}
    var path=sp.split('/').filter(Boolean),node=path.length?find(tree,path):tree;
    out.push('CGroup /'+path.join('/')+':');
    if(!node){bad=bad||'No such file or directory';return}
    if(none)out.push('-.slice');
    lines(node,'',out,path.length?path[path.length-1]:'-.slice');
  });
  return {L:out,bad:bad};
}
HOOK['systemd-cgls']=function(a,w){
  var au=a.filter(function(x){return !/^(-[xc]+|--(xattr|cgroup-id)(=(1|yes|y|true|t|on|0|no|n|false|f|off))?|--no-pager)$/.test(x)}); /* a unit's processes: no ids, no attributes */
  var um=au.length===2&&/^(-u|--unit)$/.test(au[0])?au[1]:au.length===1&&/^--unit=/.test(au[0])?au[0].slice(7):null;
  if(um!==null){var un=/\.\w+$/.test(um)?um:um+'.service';
    cgTree(function(U){var p=U[un];if(!p){err('Failed to get unit path for '+un+': Unit '+un+' not loaded.');P.status(1);return}
      var wd=0;p.forEach(function(x){wd=Math.max(wd,String(x[0]).length)});
      P.say(['Unit '+un+' (/system.slice/'+un+'):'].concat(p.map(function(x,i){return (i===p.length-1?'└─':'├─')+String(x[0]).padStart(wd)+' '+x[1]})));P.status(0)});
    return true}
  if(a.some(function(x){var m=/^--(xattr|cgroup-id)=(.*)$/.exec(x);return m&&!/^(1|yes|y|true|t|on|0|no|n|false|f|off)$/.test(m[2])}))return false; /* a word that is no boolean: as the server answers */
  if(a.some(function(x){return /^-(h|-help|-version|M|-machine.*|-[a-z-]*=.*bogus)$/.test(x)||/^-/.test(x)&&!/^(-[alkxcu]+|--(all|full|no-pager|xattr=.*|cgroup-id=.*|user-unit|unit|kernel-threads))$/.test(x)}))return false; /* the rest: as the server answered them */
  var self=[P.pidNow&&P.pidNow()||(P.newPid?P.newPid():9999),w.join(' ')];
  cgTree(function(U){var r=cgRender(U,a,self);P.say(r.L);if(r.bad){err('Failed to list cgroup tree: '+r.bad);P.status(1)}else P.status(0)});
  return true;
};

/* the command a program runs, its words as the shell gives them */
function runWords(W){P.exec(W.map(function(x){return P.shQuote(x)}).join(' '))}
function cmdExists(c){if(c.indexOf('/')>=0){var n=P.find(c);return !!n&&n.type!=='d'}return P.has(P.cmds,c)&&(!P.paths[c]||D.inPath(c))}
/* where a program's own options stop and the command starts: opts with values (as a set of names), at the first word not an option */
function splitCmd(a,withVal){var i=0;for(;i<a.length;i++){var x=a[i];if(x==='--'){i++;break}if(x.charAt(0)!=='-'||x==='-')break;if(withVal.indexOf(x)>=0)i++}return {o:a.slice(0,Math.min(i,a.length)).filter(function(x){return x!=='--'}),c:a.slice(i)}}
/* setpriv (util-linux 2.41): what the guest may not change ends it, as the server's says; the rest runs the command */
HOOK.setpriv=function(a){
  var s=splitCmd(a,['--reuid','--ruid','--euid','--regid','--rgid','--egid','--groups','--inh-caps','--ambient-caps','--bounding-set','--securebits','--pdeathsig','--selinux-label','--apparmor-profile']);
  if(!s.c.length||s.o.some(function(x){return /^-(d|-dump|L|-list-caps|V|-version|h|-help)$/.test(x)}))return false;
  var me=['1001','guest'],why=null;
  s.o.forEach(function(x,i){var v=x.indexOf('=')>=0?x.slice(x.indexOf('=')+1):s.o[i+1];
    if(/^--(reuid|ruid|euid)\b/.test(x)&&me.indexOf(v)<0)why=why||['setresuid failed: Operation not permitted',127];
    if(/^--(regid|rgid|egid)\b/.test(x)&&me.indexOf(v)<0)why=why||['setresgid failed: Operation not permitted',127];
    if(/^--(clear-groups|groups|init-groups)\b/.test(x))why=why||['setgroups failed: Operation not permitted',127];
    if(/^--bounding-set\b/.test(x))why=why||['apply bounding set: Operation not permitted',127];
  });
  if(why){err('setpriv: '+why[0]);st(why[1]);return true}
  if(s.o.some(function(x){return /^--(securebits|selinux-label|apparmor-profile|ambient-caps|landlock)/.test(x)}))return false; /* those: as the server answered */
  if(!cmdExists(s.c[0])){err('setpriv: failed to execute '+s.c[0]+': No such file or directory');st(127);return true}
  runWords(s.c);return true;
};
/* prlimit: with a command, its limits set (a hard one may only come down; a soft one up to the hard), then the command */
var RLIM={AS:[-1,-1],CORE:[0,-1],CPU:[-1,-1],DATA:[-1,-1],FSIZE:[-1,-1],LOCKS:[-1,-1],MEMLOCK:[8388608,8388608],MSGQUEUE:[819200,819200],NICE:[0,0],NOFILE:[1024,524288],
  NPROC:[7388,7388],RSS:[-1,-1],RTPRIO:[0,0],RTTIME:[-1,-1],SIGPENDING:[7388,7388],STACK:[8388608,-1]};
var RLOPT={as:'AS',core:'CORE',cpu:'CPU',data:'DATA',fsize:'FSIZE',locks:'LOCKS',memlock:'MEMLOCK',msgqueue:'MSGQUEUE',nice:'NICE',nofile:'NOFILE',nproc:'NPROC',rss:'RSS',rtprio:'RTPRIO',rttime:'RTTIME',sigpending:'SIGPENDING',stack:'STACK',
  v:'AS',c:'CORE',t:'CPU',d:'DATA',f:'FSIZE',x:'LOCKS',l:'MEMLOCK',q:'MSGQUEUE',e:'NICE',n:'NOFILE',u:'NPROC',m:'RSS',r:'RTPRIO',y:'RTTIME',i:'SIGPENDING',s:'STACK'};
HOOK.prlimit=function(a){
  var set=[],verbose=false,i=0;
  for(;i<a.length;i++){var x=a[i],m;
    if(x==='--verbose'){verbose=true;continue}
    if((m=/^--([a-z]+)=(.*)$/.exec(x))&&P.has(RLOPT,m[1])&&m[1].length>1){set.push([RLOPT[m[1]],m[2]]);continue}
    if((m=/^-([vctdfxlqenumrysi])(.+)$/.exec(x))){set.push([RLOPT[m[1]],m[2]]);continue}
    break;
  }
  var c=a.slice(i);if(!c.length||!set.length||/^-/.test(c[0]))return false;
  function val(s){return s==='unlimited'||s==='infinity'?-1:/^\d+$/.test(s)?+s:null}
  var pid=P.newPid?P.newPid():0,lines=[];
  for(var k=0;k<set.length;k++){var r=set[k][0],v=set[k][1],cur=RLIM[r],sv,hv;
    if(v.indexOf(':')>=0){var p=v.split(':');sv=p[0]===''?cur[0]:val(p[0]);hv=p[1]===''?cur[1]:val(p[1])}else{sv=hv=val(v)}
    if(sv===null||hv===null)return false;
    var big=function(x,y){return y===-1?false:x===-1||x>y};
    if(big(hv,cur[1])||big(sv,hv)){err('prlimit: failed to set the '+r+' resource limit: Operation not permitted');st(1);return true}
    if(verbose)lines.push('New '+r+' limit for pid '+pid+': <'+(sv<0?'unlimited':sv)+':'+(hv<0?'unlimited':hv)+'>');
  }
  if(!cmdExists(c[0])){say(lines);err('prlimit: failed to execute '+c[0]+': No such file or directory');st(127);return true}
  say(lines);runWords(c);return true;
};
/* uclampset: this kernel has no utilization clamping to set; a command with nothing to set is told how it is used */
HOOK.uclampset=function(a){
  var s=splitCmd(a,['-m','-M','-p','--pid']);if(!s.c.length||s.o.some(function(x){return /^-(p|-pid|s|-system|V|-version|h|-help)$/.test(x)}))return false;
  var d=bdef('uclampset');if(!d)return false;
  d.run(s.o.some(function(x){return /^-[mM]/.test(x)})?['-m','10','true']:['true'],'',['uclampset']);return true;
};
/* nsenter: the guest may enter no other namespace */
HOOK.nsenter=function(a){var d=bdef('nsenter');if(!d)return false;var s=splitCmd(a,['-t','--target','-S','--setuid','-G','--setgid','-w','--wd','-r','--root']);
  if(s.c.length&&s.o.some(function(x){return /^-([mutinpUCa]|-(mount|uts|ipc|net|pid|user|cgroup|time|all))/.test(x)})){d.run(['-t','1','-m','true'],'',['nsenter']);return true}return false};
/* unshare: a namespace of its own needs a user one (-r, -U, -c, --map-user, --map-group), and the command runs in it (a shell at the
   terminal, until it exits): the guest stays the guest to every file (what root may do inside is only what the guest may), but sees
   itself and the owners as the kernel shows them through the namespace's one-line maps: its own uid and gid as those it is mapped to,
   every other as 65534 (nobody, nogroup), its other groups too; id, whoami, groups, logname, ls -l, stat and the prompt show that,
   and chown and chgrp to an owner with no place in the maps fail with EINVAL (D.ns, which those programs read) */
function nsMaps(o){
  var me=P.st.user,pw=P.colonRows('/etc/passwd'),gr=P.colonRows('/etc/group'),mine=pw.filter(function(r){return r[0]===me})[0],uid=mine?+mine[2]:1001,gid=mine?+mine[3]:1001;
  function uname(n){var r=pw.filter(function(x){return +x[2]===n})[0];return r?r[0]:String(n)}
  function gname(n){var r=gr.filter(function(x){return +x[2]===n})[0];return r?r[0]:String(n)}
  function num(v,rows){if(/^\d+$/.test(v))return +v;var r=rows.filter(function(x){return x[0]===v})[0];return r?+r[2]:NaN}
  var mu=o.u===undefined?undefined:num(o.u,pw),mg=o.g===undefined?undefined:num(o.g,gr);
  if(o.u==='current')mu=uid;if(o.g==='current')mg=gid;
  var U=mu===undefined?65534:mu,G=mg===undefined?65534:mg,own=gname(gid),L=[G];
  gr.forEach(function(r){if(+r[2]!==gid&&(r[3]||'').split(',').indexOf(me)>=0&&L.indexOf(65534)<0)L.push(65534)});
  return {who:uname(U),uid:U,G:L.map(function(g){return [g,gname(g)]}), /* id -u, -g, -G: the numbers (and names) it shows */
    id:'uid='+U+'('+uname(U)+') gid='+G+'('+gname(G)+') groups='+L.map(function(g){return g+'('+gname(g)+')'}).join(','),
    groups:L.map(gname).join(' '),login:mu===uid,
    user:function(n){return n===me&&mu!==undefined?uname(mu):'nobody'},
    group:function(g){return g===own&&mg!==undefined?gname(mg):'nogroup'},
    chown:function(u,g){ /* the owner and group to give the file outside, or {bad} for one the maps have no place for */
      var r={user:u,grp:g};
      if(u!==null){var n=num(u,pw);if(mu===undefined||n!==mu)return {bad:true};r.user=me}
      if(g!==null){var k=num(g,gr);if(mg===undefined||k!==mg)return {bad:true};r.grp=own}
      return r}};
}
/* util-linux 2.41's unshare.c: getopt_long over "+fhVmuinpCTUl:rR:w:S:G:c" and its long options in the order it lists them (a long
   one may be shortened to any start that is no other's: --fo, --map-r); options end at the first word that is none. They are taken in
   turn, each value read as it comes (a signal, a uid, a mapping, an offset), so the first wrong one is what it says; -h and -V answer
   there and then (trixie, as the guest) */
var UNS_LONG=[['help',0,'h'],['version',0,'V'],['mount',2,'m'],['uts',2,'u'],['ipc',2,'i'],['net',2,'n'],['pid',2,'p'],['user',2,'U'],['cgroup',2,'C'],
  ['time',2,'T'],['fork',0,'f'],['kill-child',2],['mount-proc',2],['mount-binfmt',2],['map-user',1],['map-users',1],['map-group',1],['map-groups',1],
  ['map-root-user',0,'r'],['map-current-user',0,'c'],['map-auto',0],['map-subids',0],['propagation',1],['setgroups',1],['keep-caps',0],
  ['setuid',1,'S'],['setgid',1,'G'],['root',1,'R'],['wd',1,'w'],['monotonic',1],['boottime',1],['load-interp',1,'l']];
var UNS_SIGS='HUP INT QUIT ILL TRAP ABRT IOT BUS FPE KILL USR1 SEGV USR2 PIPE ALRM TERM STKFLT CHLD CLD CONT STOP TSTP TTIN TTOU URG XCPU XFSZ VTALRM PROF WINCH IO POLL PWR SYS'.split(' ');
function unsSignal(s){ /* lib/signames.c signame_to_signum: a name, SIG before it or not, in any case; RTMIN+n and RTMAX-n within the 31 real-time ones */
  var t=s.toUpperCase().replace(/^SIG/,''),m=/^RT(MIN|MAX)(?:([+-])(\d+))?$/.exec(t);
  if(m){if(m[2]&&m[2]!==(m[1]==='MIN'?'+':'-'))return false;return m[3]===undefined||+m[3]<=30}
  return UNS_SIGS.indexOf(t)>=0;
}
function unsWhy(why,num){return why+(/^-\d+$/.test(num)?': Numerical result out of range':'')} /* strtoul_or_err of a negative number */
function myUid(){var r=P.colonRows('/etc/passwd').filter(function(x){return x[0]===P.st.user})[0];return r?+r[2]:1001}
function dirWhy(p){var n=findExact(p);if(!n)return P.shut&&P.shut(p)?'Permission denied':'No such file or directory';if(n.type!=='d')return 'Not a directory';return n.prot||!P.may(n,'x')?'Permission denied':null}
HOOK.unshare=function(a,w){
  var z=zero('unshare',w),d0=bdef('unshare');
  function fail(t){err('unshare: '+t);st(1);return true}
  function usage(t){err(z+': '+t);err("Try 'unshare --help' for more information.");st(1);return true}
  function answer(W){if(!d0)return false;d0.run(W,'',[z].concat(W));return true} /* the server's own answer */
  function short(c){for(var j=0;j<UNS_LONG.length;j++)if(UNS_LONG[j][2]===c)return UNS_LONG[j];return null}
  var O=[],i=0,m={},ns={},num=/^\d+$/,o;
  function take(x,v){ /* one option and its value, as unshare's switch takes it: a message if the value is wrong */
    if(x==='help'||x==='version')return true;
    if(/^(mount|uts|ipc|net|pid|cgroup|time|mount-proc)$/.test(x))ns.other=true;
    if(/^(user|map-|mount-binfmt|load-interp)/.test(x))ns.user=true;
    if(/^(mount-binfmt|load-interp)$/.test(x))ns.binfmt=true;
    if(/^(map-users|map-auto|map-subids)$/.test(x))ns.newmap='newuidmap';else if(x==='map-groups'&&!ns.newmap)ns.newmap='newgidmap';
    if(/^(mount|uts|ipc|net|pid|user|cgroup|time)$/.test(x)&&v!==null)(ns.file=ns.file||{})[x]=v; /* a namespace kept on a file (--user=f): the last one named */
    if(x==='map-root-user')m.u=m.g='0';
    if(x==='map-current-user')m.u=m.g='current';
    if(x==='map-user'||x==='map-group'){if(x==='map-user')m.u=v;else m.g=v;
      if(!num.test(v)&&!P.colonRows(x==='map-user'?'/etc/passwd':'/etc/group').some(function(r){return r[0]===v}))return unsWhy('failed to parse '+(x==='map-user'?'uid':'gid')+": '"+v+"'",v)} /* a number, or a name it has */
    if((x==='map-users'||x==='map-groups')&&!/^\d+:\d+:\d+$/.test(v))return "invalid mapping '"+v+"'";
    if(x==='setuid'||x==='setgid'){if(!num.test(v))return unsWhy('failed to parse '+(x==='setuid'?'uid':'gid')+": '"+v+"'",v);ns[x]=v}
    if(x==='kill-child'&&v!==null&&!unsSignal(v))return 'unknown signal: '+v;
    if(x==='propagation'&&!/^(slave|shared|private|unchanged)$/.test(v))return 'unsupported propagation mode: '+v;
    if(x==='setgroups'){if(!/^(allow|deny)$/.test(v))return "unsupported --setgroups argument '"+v+"'";ns.setgroups=true}
    if(x==='monotonic'||x==='boottime'){var b=/^\s*[+-]?\d+$/.test(v)?BigInt(v.trim()):null;ns.offset=true;
      if(b===null||b>9223372036854775807n||b< -9223372036854775808n)return 'failed to parse '+x+" offset: '"+v+"'"+(b===null?'':': Numerical result out of range')}
    if(x==='root')ns.root=v;if(x==='wd')ns.wd=v;
    return null;
  }
  for(;i<a.length;i++){var x=a[i],r=null;
    if(x==='--'){i++;break}
    if(x.charAt(0)!=='-'||x==='-')break;
    if(/^--/.test(x)){
      var eq=x.indexOf('='),nm=x.slice(2,eq<0?x.length:eq),val=eq<0?null:x.slice(eq+1),L=null,hits=[];
      UNS_LONG.forEach(function(l){if(l[0]===nm)L=l;else if(l[0].indexOf(nm)===0)hits.push(l)});
      if(!L&&hits.length===1)L=hits[0];
      if(!L&&hits.length>1)return usage("option '"+x+"' is ambiguous; possibilities:"+hits.map(function(l){return " '--"+l[0]+"'"}).join(''));
      if(!L)return usage("unrecognized option '"+x+"'");
      if(L[1]===0&&val!==null)return usage("option '--"+L[0]+"' doesn't allow an argument");
      if(L[1]===1&&val===null){if(i+1>=a.length)return usage("option '--"+L[0]+"' requires an argument");val=a[++i]}
      O.push(L[0]);r=take(L[0],val);
    }else for(var j=1;j<x.length;j++){var c=x.charAt(j),S=short(c),v=null;
      if(!S)return usage("invalid option -- '"+c+"'");
      if(S[1]===1){v=j+1<x.length?x.slice(j+1):a[++i];if(v===undefined)return usage("option requires an argument -- '"+c+"'");j=x.length}
      O.push(S[0]);r=take(S[0],v);if(r)break;
    }
    if(r===true)return answer(['--'+O[O.length-1]]); /* -h, -V */
    if(r)return fail(r);
  }
  var C=a.slice(i);
  if(ns.offset&&O.indexOf('time')<0)return fail('options --monotonic and --boottime require unsharing of a time namespace (-T)');
  if(ns.other&&!ns.user)return fail('unshare failed: Operation not permitted'); /* a namespace other than the user's needs one of the user's */
  if(ns.binfmt)return fail('mount /proc failed: Operation not permitted');
  if(ns.newmap){err('unshare: failed to execute '+ns.newmap+': No such file or directory');st(127);return true} /* newuidmap is not installed */
  var force=0;
  if(ns.file){ /* each namespace to keep is bind-mounted on its file once it is made, in the order unshare.c lists them; the guest may
    mount nothing, so the first of them ends it (an existing file: EPERM). With --fork the command was started first and runs anyway (in
    the namespace, as the guest is mapped there), but not with --kill-child (it dies with unshare) nor in a new pid namespace; unshare's
    status is still 1 (trixie, as the guest: f9-debb real u.out, u2.out) */
    var NSF=[['user','user'],['cgroup','cgroup'],['ipc','ipc'],['uts','uts'],['net','net'],['pid','pid_for_children'],['mount','mnt'],['time','time_for_children']];
    var k=NSF.filter(function(n){return P.has(ns.file,n[0])})[0],f=ns.file[k[0]],fn=f===''?null:findExact(f);
    err('unshare: mount /proc/'+(P.pidNow&&P.pidNow()||(P.newPid?P.newPid():1500))+'/ns/'+k[1]+' on '+f+' failed: '+(fn?'Operation not permitted':f!==''&&P.shut&&P.shut(f)?'Permission denied':'No such file or directory'));
    if(O.indexOf('fork')<0||O.indexOf('kill-child')>=0||O.indexOf('pid')>=0||!C.length){st(1);return true}
    force=1;
  }
  if(!ns.user){ /* no namespace at all (-f, --kill-child, --keep-caps, --propagation, or none): the command runs as it is, the guest */
    if(ns.setgroups)return fail('cannot open /proc/self/setgroups: Permission denied');
    if(ns.root!==undefined)return fail("cannot change root directory to '"+ns.root+"': "+(dirWhy(ns.root)||'Operation not permitted'));
  }
  var wd=ns.wd!==undefined?ns.wd:null,wy=wd!==null?dirWhy(wd):null;
  if(wy)return fail("cannot chdir to '"+wd+"': "+wy);
  if(!ns.user){
    if(ns.setgid!==undefined)return fail('setgroups failed: Operation not permitted');
    if(ns.setuid!==undefined&&+ns.setuid!==myUid())return fail('setuid() failed: Operation not permitted');
  }
  if(C.length&&!cmdExists(C[0])){err('unshare: failed to execute '+C[0]+': No such file or directory');st(force||127);return true}
  var dp=P.bourne.depth(),was=D.ns;if(ns.user)D.ns=nsMaps(m);
  var line=C.length?C.map(function(x){return P.shQuote(x)}).join(' '):P.shQuote(P.env.SHELL||'/bin/sh');
  if(wd===null)P.exec(line);
  else if(C.length)P.exec('( cd -- '+P.shQuote(wd)+' && '+line+' )'); /* -w: the command starts there */
  else{P.exec(line);P.queue(function(){P.st.cwd=P.norm(wd);P.env.PWD=P.st.cwd})} /* and the shell: its folder, until it exits */
  if(ns.user)P.queue(function(){function back(){D.ns=was}if(!P.bourne.later(dp,null,back))back()},true); /* a shell at the terminal: until it exits */
  if(force)P.queue(function(){P.status(force)});
  return true;
};
/* systemd-cat: the command's output goes to the journal, which the guest does not see here; without one, what it reads goes there */
HOOK['systemd-cat']=function(a){
  var s=splitCmd(a,['-t','-p']);if(s.o.some(function(x){return !/^(-t|-p|--identifier=.*|--priority=.*|--stderr-priority=.*|--level-prefix=(yes|no|true|false|1|0)|-t.+|-p.+)$/.test(x)}))return false;
  if(!s.c.length){if(P.stdin())P.input([],function(){});else P.input([],function(){});return true}
  if(!cmdExists(s.c[0])){err('Failed to execute process: No such file or directory');st(1);return true}
  P.exec(s.c.map(function(x){return P.shQuote(x)}).join(' ')+' >/dev/null 2>&1');return true;
};
/* wtmpdb last is this machine's last */
HOOK.wtmpdb=function(a){if(a[0]==='last'&&a.length>1&&!a.some(function(x){return /^-(f|-database|h|-help)/.test(x)})){P.exec('last '+a.slice(1).map(function(x){return P.shQuote(x)}).join(' '));return true}if(a[0]==='last'&&a.length===1){P.exec('last');return true}return false};

/* systemd-ask-password at the terminal, as systemd 257 asks there: the question in bold (🔐 before it, unless the answer is echoed),
   and the answer read a key at a time. Masked (the default): a grey "(press TAB for no echo) " until the first key, then • for each
   character; TAB, or BACKSPACE as the very first key, turns the echo off ("(no echo) " in place of the dots); --echo shows the
   characters, --echo=no nothing. BACKSPACE takes a character back (rings with none left), ^U all of them, ^D gives up ("(skipped)").
   The answer is written out with a newline (-n: without; --no-output: not at all). With no terminal to ask at (a pipe), or
   --no-tty, it would ask the agents, which the guest may not reach: the server's answer */
HOOK['systemd-ask-password']=function(a){
  var o={mode:'masked',nl:true,out:true,emoji:true,msg:[]},i;
  for(i=0;i<a.length;i++){var x=a[i];
    if(x==='--'){o.msg=o.msg.concat(a.slice(i+1));break}
    if(/^-(e|-echo|-echo=yes)$/.test(x)){o.mode='yes';continue}
    if(x==='--echo=no'){o.mode='no';continue}
    if(x==='--echo=masked'){o.mode='masked';continue}
    if(x==='-n'){o.nl=false;continue}
    if(x==='--no-output'){o.out=false;continue}
    if(/^--emoji=(no|false|0)$/.test(x)){o.emoji=false;continue}
    if(/^--(icon|id|keyname|credential|timeout|emoji)=./.test(x)||/^--(accept-cached|multiple|user|system)$/.test(x))continue;
    if(x.charAt(0)==='-'&&x.length>1)return false;
    o.msg.push(x);
  }
  if(P.stdin()||a.indexOf('--no-tty')>=0)return false;
  var base=(o.emoji&&o.mode!=='yes'?'🔐 ':'')+(o.msg.length?o.msg.join(' '):'Password:')+' ';
  var pw=[],shown='',hint=o.mode==='masked',silent=o.mode==='no',dirty=false,k;
  function text(){return base+(hint?'(press TAB for no echo) ':'')+shown}
  function wipe(){var ob=document.getElementById('out'),l=ob&&ob.lastElementChild;if(l)ob.removeChild(l)} /* the line written again, as the program's backspaces leave it */
  function chr(k){if(k.length===1)return k;if(k==='Tab')return '\t';if(k==='Escape')return '\u001b';var m=/^C-([a-z])$/.exec(k);return m?String.fromCharCode(m[1].charCodeAt(0)-96):null}
  (function next(){
    P.queue(function(){return P.readKey(text(),false,true,{all:true}).then(function(v){k=v})});
    P.queue(function(){
      if(k==null||k==='C-c')return; /* ^C: it is killed */
      wipe();hint=false;
      if(k==='Enter'){P.typeLine(text());if(o.out){var got=pw.join('');if(o.nl)P.typeLine(got);else P.typeLine(got,undefined,undefined,{open:true})}P.status(0);return}
      if(k==='C-d'){P.typeLine(text()+'(skipped)');err('Failed to query password: Operation canceled');P.status(1);return}
      if(k==='C-u'){pw=[];if(!silent)shown=''}
      else if(k==='Backspace'||k==='C-h'){if(pw.length){pw.pop();if(!silent)shown=[...shown].slice(0,-1).join('')}else if(!dirty&&!silent){silent=true;shown='(no echo) '}}
      else if(k==='Tab'&&!silent){silent=true;shown='(no echo) '}
      else{var c=chr(k);if(c!==null){pw.push(c);dirty=true;if(!silent)shown+=o.mode==='yes'?c:'•'}}
      next();
    });
  })();
  return true;
};

/* systemd-run --user: the guest's own manager runs it, as a transient service (its output to the journal), a scope, or on the
   terminal (--pty, --pipe); --wait reports how it ended. The system manager refuses the guest: the server's answer */
function hex32(){var s='';for(var i=0;i<32;i++)s+='0123456789abcdef'.charAt(Math.floor(Math.random()*16));return s}
HOOK['systemd-run']=function(a){
  var o={},i,VAL=/^-(u|p|E|H|M|r?)$|^--(unit|property|description|slice|setenv|host|machine|service-type|uid|gid|nice|working-directory|on-active|on-boot|on-startup|on-unit-active|on-unit-inactive|on-calendar|on-clock-change|on-timezone-change|path-property|socket-property|timer-property|json|expand-environment)$/;
  for(i=0;i<a.length;i++){var x=a[i];
    if(x==='--'){i++;break}
    if(x.charAt(0)!=='-'||x==='-')break;
    var m=/^--([^=]+)(?:=(.*))?$/.exec(x);
    if(m){if(m[2]===undefined&&VAL.test('--'+m[1])){o[m[1]]=a[++i];continue}o[m[1]]=m[2]===undefined?true:m[2];continue}
    if(/^-[upEHM]$/.test(x)){o[x.charAt(1)]=a[++i];continue}
    if(/^-[upEHM]./.test(x)){o[x.charAt(1)]=x.slice(2);continue}
    for(var j=1;j<x.length;j++)o[x.charAt(j)]=true;
  }
  var c=a.slice(i);
  if(!o.user||!c.length||o.help||o.version||o.h||o.H||o.M||o.host||o.machine||o.json||o.r||o['remain-after-exit']||/^(no|false|0)$/.test(o['expand-environment']||'x'))return false;
  if(!cmdExists(c[0])){err('Failed to find executable '+c[0]+': No such file or directory');st(1);return true}
  var pid=P.newPid?P.newPid():40000,timer=Object.keys(o).some(function(k){return /^on-/.test(k)}),scope=!!o.scope,quiet=o.q||o.quiet,pty=o.t||o.pty,pipe=o.P||o.pipe,wait=o.wait||pty||pipe;
  var name=o.u||o.unit;name=name?(/\.\w+$/.test(name)?name:name+(scope?'.scope':'.service')):'run-p'+pid+'-i'+(pid+300)+(scope?'.scope':'.service');
  if(timer){var tn=name.replace(/\.service$/,'.timer');if(!quiet)say(['Running timer as unit: '+tn,'Will run service as unit: '+name]);st(0);return true}
  if(!quiet)P.typeLine('Running as unit: '+name+'; invocation ID: '+hex32());
  var line=c.map(function(x){return P.shQuote(x)}).join(' ');
  if(scope||pty||pipe){if(pty&&!quiet)err('Press ^] three times within 1s to disconnect TTY.');P.exec(line);if(!o.wait||quiet)return true}
  else P.exec(line+' >/dev/null 2>&1');
  if(!o.wait||quiet){if(!scope&&!pty&&!pipe)st(0);return true}
  P.queue(function(){var rc=P.statusNow();
    err('Finished with result: '+(rc?'exit-code':'success'));err('Main processes terminated with: code=exited, status='+rc+'/'+(rc?'FAILURE':'SUCCESS'));
    say(['Service runtime: '+(90+Math.floor(Math.random()*60))+'ms','CPU time consumed: '+(60+Math.floor(Math.random()*30))+'ms','Memory peak: 1.'+(5+Math.floor(Math.random()*5))+'M (swap: 0B)']);
    P.status(rc?1:0)});
  return true;
};

})(window.Phosphor);
