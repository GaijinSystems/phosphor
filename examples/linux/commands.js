/* PHOSPHOR-9 terminal: machine "linux", the commands of a Debian 13 server: bash's prompt and builtins,
   GNU's ls, procps, iproute2, systemd, sudo and apt, as an unprivileged user sees them.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian={ /* what the machine is, for this file and fs.js */
  krel:'6.12.117+deb13-amd64',kbuild:'#1 SMP PREEMPT_DYNAMIC Debian 6.12.117-1 (2026-11-12)',debian:'13.7',systemd:'257.13-1~deb13u1',
  uuid:'7d3c51e2-0b4f-4a8e-9c61-2f5e8a90d1b7', /* the root file system's (vda1), as fstab, the kernel's command line and the boot have it */
  ip4:'203.0.113.24',ip6:'2001:db8:4f2::24',gw:'203.0.113.1',mac:'52:54:00:3a:7c:1e',cpu:'AMD EPYC-Rome Processor',ncpu:2,
  mem:{MemTotal:2014976,MemFree:1352196,MemAvailable:1689556,Buffers:31220,Cached:409852,Shmem:1124,SReclaimable:25228},
  links:{'/bin':'usr/bin','/sbin':'usr/sbin','/lib':'usr/lib','/lib64':'usr/lib64','/etc/os-release':'../usr/lib/os-release',
    '/vmlinuz':'boot/vmlinuz-6.12.117+deb13-amd64','/initrd.img':'boot/initrd.img-6.12.117+deb13-amd64','/usr/games/cowthink':'cowsay','/usr/bin/python3':'python3.13'},
  loads:loads,
  zone:function(){var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}return !z||/^(UTC|Etc\/UTC|GMT)$/.test(z)?'Etc/UTC':z} /* the visitor's zone, as tzdata names it */
};
/* Can a backtracking RegExp take time out of all proportion to the line on this source: a backreference, a repeated group with a
   repeat or an alternative inside it ((a+)+, (a|aa)*), or three repeats that can match more or less (.*.*.*x, a?a?a?aaa, .{0,99}.{0,99}.{0,99}x) */
D.reRisky=function(src){
  var st=[],g={q:false},unb=0,m;
  for(var i=0;i<src.length;i++){
    var c=src.charAt(i);
    if(c==='\\'){if(/[1-9k]/.test(src.charAt(i+1)))return true;i++;continue}
    if(c==='['){for(i++;i<src.length&&src.charAt(i)!==']';i++)if(src.charAt(i)==='\\')i++;continue}
    if(c==='('){st.push(g);g={q:false};if((m=/^\?(?::|=|!|<=|<!|<[A-Za-z_$][\w$]*>)/.exec(src.slice(i+1))))i+=m[0].length;continue}
    if(c===')'){var in_=g;g=st.pop()||{q:false};if(in_.q){if(/^(?:[*+?]|\{\d+(?:,\d*)?\})/.test(src.slice(i+1)))return true;g.q=true}continue}
    if(c==='|'){g.q=true;continue}
    if(c==='*'||c==='+'||c==='?'||c==='{'&&(m=/^\{\d+(,\d*)?\}/.exec(src.slice(i)))){g.q=true;if(c!=='{'||m[1])if(++unb>=3)return true;if(m&&c==='{')i+=m[0].length-1}
  }
  return false;
};
/* A visitor's pattern as a RegExp. One that could freeze the page (D.reRisky) is the engine's P.safeRe (as grep's), where the
   engine's matcher knows the pattern: the s flag's . is [\s\S] there, and the m flag's ^ and $ are "after a newline or at the start"
   and "before a newline or at the end" (glibc's REG_NEWLINE: a newline only). Any other is the RegExp's own: the matcher's allowance
   per command would run out on a long ordinary job (sed over a million lines), and it does not know named groups or long lookarounds */
D.safeRe=function(src,fl){
  fl=fl||'';
  var ds=/s/.test(fl),ml=/m/.test(fl),o=src;
  if(ds||ml){o='';for(var i=0;i<src.length;i++){var c=src.charAt(i);
    if(c==='\\'){o+=c+src.charAt(++i);continue}
    if(c==='['){var j=i+1;for(;j<src.length&&src.charAt(j)!==']';j++)if(src.charAt(j)==='\\')j++;o+=src.slice(i,j+1);i=j;continue}
    o+=c==='.'&&ds?'[\\s\\S]':c==='^'&&ml?'(?<![^\\n])':c==='$'&&ml?'(?![^\\n])':c}}
  if(!D.reRisky(src))return new RegExp(o,fl.replace(/[sm]/g,'')); /* the same newline-only ^ and $ either way */
  try{return P.safeRe(o,fl.replace(/[sm]/g,''))}catch(e){new RegExp(src,fl);throw e} /* a bad pattern's error is the RegExp's own; one the matcher refuses matches nothing (as REG_ESPACE), never the RegExp's */
};
/* f, ending as xalloc_die does ("memory exhausted", status 1) when it would make a string longer than the page can hold: a field
   width of a billion, which the real program pads out */
D.oom=function(me,f){return function(){try{return f.apply(this,arguments)}catch(e){if(!(e instanceof RangeError)||!/Invalid (string|array) length/.test(e.message))throw e;P.typeLine(me+': memory exhausted','err');P.queue(function(){P.status(1)})}}};
var BOOT=null,STK=[],RUN=0; /* the shells su started, newest last: what each says as it ends ('exit', or 'logout' after su -), and who and where to go back to */
P.setup(function(){
  BOOT=new Date(P.st.login.getTime()-52e3); /* the machine came up as the terminal did */
  P.env.SHLVL='1'; /* bash's shell level: the login shell's is 1 */
  /* what the console login adds: pam_systemd's session (XDG_*, and the user bus dbus-user-session gives it: booted trixie's /proc/$$/environ),
     pam_motd's mark that it showed the message of the day, and the skel .bashrc's eval "$(dircolors -b)" (coreutils 9.7's database, which knows TERM=vt220) */
  P.env.XDG_SESSION_ID='1';P.env.XDG_RUNTIME_DIR='/run/user/1001';P.env.XDG_SESSION_TYPE='tty';P.env.XDG_SESSION_CLASS='user';P.env.MOTD_SHOWN='pam';P.env.DBUS_SESSION_BUS_ADDRESS='unix:path=/run/user/1001/bus';
  P.env.LS_COLORS='rs=0:di=01;34:ln=01;36:mh=00:pi=40;33:so=01;35:do=01;35:bd=40;33;01:cd=40;33;01:or=40;31;01:mi=00:su=37;41:sg=30;43:ca=00:tw=30;42:ow=34;42:st=37;44:ex=01;32:*.7z=01;31:*.ace=01;31:*.alz=01;31:*.apk=01;31:*.arc=01;31:*.arj=01;31:*.bz=01;31:*.bz2=01;31:*.cab=01;31:*.cpio=01;31:*.crate=01;31:*.deb=01;31:*.drpm=01;31:*.dwm=01;31:*.dz=01;31:*.ear=01;31:*.egg=01;31:*.esd=01;31:*.gz=01;31:*.jar=01;31:*.lha=01;31:*.lrz=01;31:*.lz=01;31:*.lz4=01;31:*.lzh=01;31:*.lzma=01;31:*.lzo=01;31:*.pyz=01;31:*.rar=01;31:*.rpm=01;31:*.rz=01;31:*.sar=01;31:*.swm=01;31:*.t7z=01;31:*.tar=01;31:*.taz=01;31:*.tbz=01;31:*.tbz2=01;31:*.tgz=01;31:*.tlz=01;31:*.txz=01;31:*.tz=01;31:*.tzo=01;31:*.tzst=01;31:*.udeb=01;31:*.war=01;31:*.whl=01;31:*.wim=01;31:*.xz=01;31:*.z=01;31:*.zip=01;31:*.zoo=01;31:*.zst=01;31:*.avif=01;35:*.jpg=01;35:*.jpeg=01;35:*.jxl=01;35:*.mjpg=01;35:*.mjpeg=01;35:*.gif=01;35:*.bmp=01;35:*.pbm=01;35:*.pgm=01;35:*.ppm=01;35:*.tga=01;35:*.xbm=01;35:*.xpm=01;35:*.tif=01;35:*.tiff=01;35:*.png=01;35:*.svg=01;35:*.svgz=01;35:*.mng=01;35:*.pcx=01;35:*.mov=01;35:*.mpg=01;35:*.mpeg=01;35:*.m2v=01;35:*.mkv=01;35:*.webm=01;35:*.webp=01;35:*.ogm=01;35:*.mp4=01;35:*.m4v=01;35:*.mp4v=01;35:*.vob=01;35:*.qt=01;35:*.nuv=01;35:*.wmv=01;35:*.asf=01;35:*.rm=01;35:*.rmvb=01;35:*.flc=01;35:*.avi=01;35:*.fli=01;35:*.flv=01;35:*.gl=01;35:*.dl=01;35:*.xcf=01;35:*.xwd=01;35:*.yuv=01;35:*.cgm=01;35:*.emf=01;35:*.ogv=01;35:*.ogx=01;35:*.aac=00;36:*.au=00;36:*.flac=00;36:*.m4a=00;36:*.mid=00;36:*.midi=00;36:*.mka=00;36:*.mp3=00;36:*.mpc=00;36:*.ogg=00;36:*.ra=00;36:*.wav=00;36:*.oga=00;36:*.opus=00;36:*.spx=00;36:*.xspf=00;36:*~=00;90:*#=00;90:*.bak=00;90:*.crdownload=00;90:*.dpkg-dist=00;90:*.dpkg-new=00;90:*.dpkg-old=00;90:*.dpkg-tmp=00;90:*.old=00;90:*.orig=00;90:*.part=00;90:*.rej=00;90:*.rpmnew=00;90:*.rpmorig=00;90:*.rpmsave=00;90:*.swp=00;90:*.tmp=00;90:*.ucf-dist=00;90:*.ucf-new=00;90:*.ucf-old=00;90:';
  if(!document.getElementById('p9-bold')){var st=document.createElement('style');st.id='p9-bold';st.textContent='.line .k1{font-weight:bold}.line .k2{background:var(--phos);color:#020603;text-shadow:none}.line .k4{text-decoration:underline;text-underline-offset:.15em}.line .k5{animation:blink 1.06s steps(1) infinite}@media (prefers-reduced-motion:reduce){.line .k5{animation:none}}';document.head.appendChild(st)} /* the VT220's bold, which ls --color asks for (\u0005 1), its reverse video, nano's bars (\u0005 2), its underline, a manual page's (\u0005 4), and its blink (\u0005 5: SGR 5, which xterm blinks too) */
  P.umask(2); /* pam_umask at login: login.defs' 022, with the group's bits as the owner's (USERGROUPS_ENAB: the guest's group is the guest's own) */
  exported(); /* what the session starts with is exported */
  function ps1(){
    var S=P.st;
    if(S.user==='root'&&S.home==='/'){S.home='/root';if(S.cwd==='/')S.cwd='/root'} /* root logged in at the console: root's home */
    var w=S.cwd===S.home?'~':S.cwd.indexOf(S.home+'/')===0?'~'+S.cwd.slice(S.home.length):S.cwd;
    pkgSync(); /* what root removed, before a reload too */
    var who=D.ns?D.ns.who:S.user; /* in a user namespace (unshare): who it is there */
    return who+'@'+S.hostname+':'+w+(who==='root'?'# ':'$ ');
  }
  P.setPrompt(ps1);
  Object.defineProperty(P.profile,'rootPrompt',{get:ps1,configurable:true}); /* root's prompt is the same PS1, ending in # */
  var bye=P.cmds.exit; /* a login shell says so as it goes */
  if(bye)P.cmds.exit=P.cmds.logout=function(a,raw,w){
    if(RUN&&!P.subshell()&&!P.inScript()){P.status(parseInt(a[0],10)||0);P.loop('exit');return} /* in su -c's line: only that shell ends */
    var nb=P.bourne.top()==='bash'&&!P.subshell()&&!P.inScript(); /* a bash started at the terminal: exit says so, and logout is not its */
    if(nb&&w&&w[0]==='logout'){err(P.bashAt()+'logout: not login shell: use `exit\'');P.status(1);return}
    if(w&&w[0]==='logout'&&P.inScript()&&!P.bourne.dash()&&!/^-/.test(P.args()[0]||'')){err(P.bashAt()+'logout: not login shell: use `exit\'');P.status(1);return} /* bash -c and a script are no login shell (real trixie: bash -c logout, "bash: line 1: logout: not login shell: use `exit'"); a file sourced by the login shell is */
    if(P.bourne.canLeave()){ /* dash at the terminal: back to the shell it was started from, saying nothing */
      var st=a[0]===undefined?P.lastStatus():parseInt(a[0],10)||0;
      if(nb)P.typeLine('exit');
      if(P.stoppedWarn())return; /* bash says exit first, then There are stopped jobs. (exit_builtin, exit_or_logout) */
      P.status(st,false);if(P.exitTrap(function(){P.bourne.leave(st);P.loop('exit')}))return; /* its EXIT trap, after the exit */
      P.bourne.leave(st);P.loop('exit');return;
    }
    if(!P.subshell()&&!P.inScript()){
      var top=STK[STK.length-1];
      if(top&&top.say==='exit'&&w&&w[0]==='logout'){err(P.bashAt()+'logout: not login shell: use `exit\'');P.status(1);return}
      P.typeLine(top?top.say:'logout');
      if(top&&top.um!==undefined)P.umask(top.um); /* the shell that ran su has its own */
      if(top&&top.path!==undefined)P.env.PATH=top.path; /* and its own PATH */
      if(top&&!top.base){STK.pop();P.st.user=top.user;P.st.home=top.home;P.st.cwd=top.cwd;P.aliases=top.al;P.relock(top.user!=='root');if(top.done){var ec=a[0]===undefined?P.lastStatus():parseInt(a[0],10)||0;P.queue(function(){top.done(ec)})}return} /* back to the shell that ran su (or script) */
      STK.length=0;
    }
    bye(a,raw,w);
  };
  var shown=P.cmds.set; /* bash's set: with no words, the variables; options are taken and change nothing here; the words after them (after --, or
                           the first word that is no option) are the positional parameters, $1 $2 ... $# and $@, silently */
  if(shown)P.cmds.set=function(a,raw,w){
    var W=w.slice(1),i=0,pos=null;
    if(!W.length&&P.bourne.dash()){ /* dash's set: every variable, sorted, its value in single quotes (var.c's showvars, single_quote) */
      var V=Object.create(null),D={IFS:' \t\n',OPTIND:'1',PS1:P.st.user==='root'?'# ':'$ ',PS2:'> ',PS4:'+ '},S=P.bourne.shells();
      D.PPID=String(S.length>1?S[S.length-2].pid:868);
      Object.keys(D).forEach(function(k){V[k]=D[k]});
      Object.keys(P.env).forEach(function(k){if(typeof P.env[k]==='string')V[k]=P.env[k]});
      ['HOME','LOGNAME','USER'].forEach(function(k){if(!(k in V)&&P.bashVars.value(k)!==null)V[k]=P.vars('$'+k)});V._=P.lastArg(); /* and $_, which dash started from bash has in its environment and, at its prompt, sets to each command's last word */
      lines([].concat.apply([],Object.keys(V).sort().map(function(k){return (k+"='"+V[k].replace(/'+/g,function(q){return '\'"'+q+'"\''})+"'").split('\n')})));
      return;
    }
    if(!W.length){shown(a,raw,w);return}
    if((W[0]==='-o'||W[0]==='+o')&&W.length===1){lines(P.bourne.dash()?dashOList(W[0]==='+o'):setOList(W[0]==='+o'));return} /* the options, as a table or as the commands that set them */
    for(;i<W.length;i++){
      var x=W[i];
      if(x==='--'){pos=W.slice(i+1);break}
      if(x==='-'){if(i+1<W.length)pos=W.slice(i+1);break}
      if(!/^[-+]./.test(x)){pos=W.slice(i);break}
      var bad=x.slice(1).replace(/[abefhkmnptuvxBCEHPTo]/g,'');
      if(bad){err(P.bashPre()+'set: '+x.charAt(0)+bad.charAt(0)+': invalid option');err('set: usage: set [-abefhkmnptuvxBCEHPT] [-o option-name] [--] [-] [arg ...]');P.queue(function(){P.status(2)});return}
      var on=x.charAt(0)==='-';
      x.slice(1).split('').forEach(function(c){if(P.has(SETF,c))SETO[SETF[c]]=on?1:0});
      if(/o/.test(x)&&i+1<W.length){ /* -o name */
        i++;
        if(P.bourne.dash()){if(!dashOpt(W[i],on)){P.failed(P.bashAt()+'set: Illegal option -o '+W[i],2);P.queue(function(){P.status(2)});return}}
        else if(!setOpt(W[i],on)){err(P.bashAt()+'set: '+W[i]+': invalid option name');P.queue(function(){P.status(2)});return}
      }
      else if(/o/.test(x)){lines(P.bourne.dash()?dashOList(!on):setOList(!on));return}
    }
    if(pos)P.args([P.args()[0]||''].concat(pos));
  };
  if(P.cmds['.'])P.cmds.source=function(a,raw,w){ /* bash's source is its . (with no file: bash's own usage, status 2); dash has none */
    if(P.bourne.dash()){err(P.bashAt()+w[0]+': not found');P.queue(function(){P.status(127)});return}
    P.cmds['.'](a,raw,['source'].concat(w.slice(1)));
  };
  var sh=P.bourne.wrapSh(); /* /bin/sh is dash: sh at the terminal starts one, which exit or ^D ends; sh file, sh -c and #!/bin/sh scripts run theirs with it */
  if(sh){
    P.cmds.bash=function(a,raw,w){
      if((!a.length||a.length===1&&a[0]==='-i')&&!P.stdin()){ /* bash on its own (or -i), at the terminal: a new one, a child process, until its exit or ^D */
        if(P.subshell()||P.inScript())return;
        var d=P.bourne.depth(),pf=childStart(P.profile.aliases.slice());P.bourne.start(true);pf(d);
        P.bashVars.fresh();unexported(Object.keys(P.env).concat(P.bashVars.names())).forEach(function(k){P.bashVars.unset(k)}); /* it has only what was exported */
        level();pwd();return;
      }
      var back=P.keep(),last=P.lastArg(),ec=envChild('bash');
      if(a[0]==='-c'&&a.length>1){var t=execLast(a[1]);if(t!==null){a=a.slice();a[1]=t}}
      level();pwd();P.lastArg(ec?ec.clear?w[0]:'/usr/bin/env':P.bourne.dash()?last:'/usr/bin/bash'); /* its $_ starts as the _ its parent put in its environment (from bash the program's path, from dash dash's own $_), or argv[0] when there is none */
      var pf=childStart([]);P.bourne.bash(function(){sh(a,raw,w)});P.queue(function(){back();P.lastArg(last)},true);pf(P.bourne.depth()); /* bash -c and bash file: a process of its own */
    };
    P.bashLevel=level;
    P.cmds[EXECD]=function(a,raw,w){ /* the program bash -c execs: the shell's level one less (adjust_shell_level(-1)), then the program in its place */
      P.env.SHLVL=String((parseInt(P.env.SHLVL,10)||0)-1);
      var T=P.prefixed();if(T.length)P.prefixed(T); /* X=1 cmd: X still in its temporary environment */
      P.exec(w.slice(1).map(function(x){return "'"+x.replace(/'/g,"'\\''")+"'"}).join(' '));
    };
    var dsh=P.cmds.sh;
    P.cmds.sh=function(a,raw,w){ /* dash started with no PATH sets its own default, a variable it does not export (dash's var.c: defpathvar); and PWD, exported */
      var path=!P.has(P.env,'PATH');
      var X=exported(),was=X.PATH,d=P.bourne.depth(),had=!path&&P.has(P.env,'PWD');
      var pf=childStart([]);dsh(a,raw,w);pf(d);
      if(P.bourne.depth()>d&&P.bourne.top()==='sh')unexported(Object.keys(P.env)).forEach(function(k){delete P.env[k]}); /* a dash at the terminal has only what was exported */
      if(had)return;
      pwd();
      if(path){P.env.PATH='/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin';X.PATH=false}
      function back(){X.PATH=was}
      if(P.bourne.depth()>d&&P.bourne.top()==='sh')P.bourne.later(d,null,back);else P.queue(back,true); /* at the terminal: until it ends */
    };
    P.paths.bash='/usr/bin';
    P.cmds.dash=P.cmds.sh;P.paths.dash='/usr/bin'; /* sh is a link to dash: the same program by its own name */
    if(P.has(P.man,'sh'))P.man.dash=P.man.sh;
  }
  var GNU={cat:['concatenate files and print on the standard output','cat [OPTION]... [FILE]...'],pwd:['print name of current/working directory','pwd [OPTION]...'],
    echo:['display a line of text','echo [SHORT-OPTION]... [STRING]...'],mkdir:['make directories','mkdir [OPTION]... DIRECTORY...'],rm:['remove files or directories','rm [OPTION]... [FILE]...'],
    rmdir:['remove empty directories','rmdir [OPTION]... DIRECTORY...'],cp:['copy files and directories','cp [OPTION]... SOURCE... DIRECTORY'],mv:['move (rename) files','mv [OPTION]... SOURCE... DIRECTORY'],
    touch:['change file timestamps','touch [OPTION]... FILE...'],chmod:['change file mode bits','chmod [OPTION]... MODE[,MODE]... FILE...'],grep:['print lines that match patterns','grep [OPTION...] PATTERNS [FILE...]'],
    wc:['print newline, word, and byte counts for each file','wc [OPTION]... [FILE]...'],sort:['sort lines of text files','sort [OPTION]... [FILE]...'],uniq:['report or omit repeated lines','uniq [OPTION]... [INPUT [OUTPUT]]'],
    head:['output the first part of files','head [OPTION]... [FILE]...'],tail:['output the last part of files','tail [OPTION]... [FILE]...'],tr:['translate or delete characters','tr [OPTION]... STRING1 [STRING2]'],
    tee:['read from standard input and write to standard output and files','tee [OPTION]... [FILE]...'],sleep:['delay for a specified amount of time','sleep NUMBER[SUFFIX]...'],
    file:['determine file type','file [file ...]'],du:['estimate file space usage','du [OPTION]... [FILE]...'],ln:['make links between files','ln [OPTION]... [-T] TARGET LINK_NAME'],
    date:['print or set the system date and time','date [OPTION]... [+FORMAT]'],whoami:['print effective user name','whoami [OPTION]...'],clear:['clear the terminal screen','clear [-Ttype] [-x]'],
    sh:['command interpreter (shell)','sh [-aCefnuvxIimqVEb] [+aCefnuvxIimqVEb] [-o option_name] [command_file [argument ...]] or sh -c command_string'],
    vi:["Vi IMproved, a programmer's text editor",'vi [file]'],'true':['do nothing, successfully','true [ignored command line arguments]'],
    'false':['do nothing, unsuccessfully','false [ignored command line arguments]'],test:['check file types and compare values','test EXPRESSION'],expr:['evaluate expressions','expr EXPRESSION']};
  Object.keys(GNU).forEach(function(k){if(P.has(P.man,k)){P.man[k].what=GNU[k][0];P.man[k].syn=GNU[k][1]}});
  if(P.cmds.bash)P.man.bash={names:'bash',what:'GNU Bourne-Again SHell',syn:'bash [options] [command_string | file]',bugs:[],desc:[ /* the bash above, which is sh's */
    'runs the commands in a file, one line at a time, with any words after it as $1, $2 and on. with no file, it does nothing: you are in bash already.','',
    '-c   the commands are read from the first argument, command_string.'].map(P.fill)};
  if(P.has(P.man,'sh'))P.man.sh.desc=['dash, the Debian Almquist shell: the commands of a file, or of command_string with -c, read and run with the POSIX grammar, and no more (no [[ ]], arrays, brace expansion or history). each argument is passed to the script: $1, $2 and so on. with no file, at the terminal, it reads commands from there, with its $ prompt, until exit or end of file (^D).',
    '','-c   read commands from the command_string operand instead of from the standard input.'];
});
function cmd(names,where,what,syn,desc,run,o){
  P.command(Object.assign({names:[].concat(names),path:where||undefined,man:{what:what,syn:syn,desc:[].concat(desc)},run:run},o||{}));
}
function err(s){P.typeLine(s,'err')}
function lines(L){P.say(L)}
function out(L){var w=P.piped()?0:Math.max(80,P.columns());P.say(L.map(function(l){return w&&l.length>w?l.slice(0,w):l}))} /* procps cuts its rows to the terminal, which it takes to be 80 wide at least */
function p2(x){return P.p2(x)}
function hm(d){return p2(d.getHours())+':'+p2(d.getMinutes())}
function hms(d){return hm(d)+':'+p2(d.getSeconds())}
function ymd(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
/* an exim message id of the moment d, as exim 4.98 makes it: in base 62 (0-9, A-Z, a-z) the second, the process id and the microsecond */
function b62(v,w){var s='',c='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';for(var i=0;i<w;i++){s=c.charAt(v%62)+s;v=Math.floor(v/62)}return s}
function eximId(d,pid){return b62(Math.floor(d.getTime()/1000),6)+'-'+b62(pid,11)+'-'+b62(d.getMilliseconds()*1000+Math.floor(Math.random()*1000),4)}
function reEsc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')} /* s as a regular expression that matches it literally */
function stamp(d){var z=P.tz();return P.days[d.getDay()]+' '+ymd(d)+' '+hms(d)+(z?' '+z:'')}
function jstamp(d){return P.short(d).replace(/^(\w+) +(\d+)/,function(m,a,b){return a+' '+p2(b)})+':'+p2(d.getSeconds())}
function since(){return P.now()-BOOT}
function ago(ms){
  var s=Math.max(0,Math.floor(ms/1000)),m=Math.floor(s/60),h=Math.floor(m/60),d=Math.floor(h/24);
  return d?d+' day'+(d>1?'s':'')+' '+h%24+'h ago':h?h+'h '+m%60+'min ago':m?m+'min '+s%60+'s ago':s+'s ago';
}
function upText(){ /* as procps writes it */
  var m=Math.floor(since()/6e4),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
  return 'up '+(d?d+' day'+(d!==1?'s':'')+', ':'')+(h?String(h).padStart(2)+':'+p2(m%60):m%60+' min');
}
function loads(){ /* the boot settling down */
  var m=since()/6e4;
  return [.02+.55*Math.exp(-m/1.5),.03+.3*Math.exp(-m/6),.01+.12*Math.exp(-m/16)].map(function(x){return x.toFixed(2)});
}
function upLine(){
  var n=P.now();
  return ' '+hms(n)+' '+upText()+',  1 user,  load average: '+loads().join(', ');
}
function opts(a){ /* flags and operands, GNU style: -la, --long=x, and -- */
  var f='',L={},ops=[],end=false;
  a.forEach(function(x){
    if(end||x==='-'||x.charAt(0)!=='-')ops.push(x);
    else if(x==='--')end=true;
    else if(x.slice(0,2)==='--'){var m=x.slice(2).split('=');L[m[0]]=m.length>1?m.slice(1).join('='):true}
    else f+=x.slice(1);
  });
  return {f:f,L:L,ops:ops,has:function(c,long){return f.indexOf(c)>=0||!!(long&&L[long])}};
}
function human(b,suffix){ /* 4.0K, 13K, 1.9G: GNU rounds up */
  if(b<1024)return String(b)+(suffix&&b?'B':'');
  var u='KMGTP',i=0;b/=1024;
  while(b>=1023.95&&i<4){b/=1024;i++}
  var r=b<10?Math.ceil(b*10-1e-9)/10:Math.ceil(b-1e-9);
  if(r>=1024&&i<4){r=1;i++}
  return (r<10?r.toFixed(1):String(r))+u.charAt(i)+(suffix||'');
}

/* --version (GNU's, and what the others answer to it), as trixie's programs print it: coreutils 9.7's own form, with each one's authors; the rest as they are.
   s: the exit status, which is also where it goes: 0 to the output, anything else as an error */
var CORE={
  "basename":["Written by David MacKenzie."],
  "cat":["Written by Torbj\u00f6rn Granlund and Richard M. Stallman."],
  "chmod":["Written by David MacKenzie and Jim Meyering."],
  "cp":["Written by Torbj\u00f6rn Granlund, David MacKenzie, and Jim Meyering."],
  "cut":["Written by David M. Ihnat, David MacKenzie, and Jim Meyering."],
  "date":["Written by David MacKenzie."],
  "df":["Written by Torbj\u00f6rn Granlund, David MacKenzie, and Paul Eggert."],
  "dirname":["Written by David MacKenzie and Jim Meyering."],
  "du":["Written by Torbj\u00f6rn Granlund, David MacKenzie, Paul Eggert,", "and Jim Meyering."],
  "env":["Written by Richard Mlynarik, David MacKenzie, and Assaf Gordon."],
  "expr":["Written by Mike Parker, James Youngman, and Paul Eggert."],
  "groups":["Written by David MacKenzie and James Youngman."],
  "head":["Written by David MacKenzie and Jim Meyering."],
  "id":["Written by Arnold Robbins and David MacKenzie."],
  "ln":["Written by Mike Parker and David MacKenzie."],
  "ls":["Written by Richard M. Stallman and David MacKenzie."],
  "mkdir":["Written by David MacKenzie."],
  "mv":["Written by Mike Parker, David MacKenzie, and Jim Meyering."],
  "nproc":["Written by Giuseppe Scrivano."],
  "printenv":["Written by David MacKenzie and Richard Mlynarik."],
  "readlink":["Written by Dmitry V. Levin."],
  "rm":["Written by Paul Rubin, David MacKenzie, Richard M. Stallman,", "and Jim Meyering."],
  "rmdir":["Written by David MacKenzie."],
  "seq":["Written by Ulrich Drepper."],
  "sleep":["Written by Jim Meyering and Paul Eggert."],
  "sort":["Written by Mike Haertel and Paul Eggert."],
  "stat":["Written by Michael Meskes."],
  "stty":["Written by David MacKenzie."],
  "tail":["Written by Paul Rubin, David MacKenzie, Ian Lance Taylor,", "and Jim Meyering."],
  "tee":["Written by Mike Parker, Richard M. Stallman, and David MacKenzie."],
  "touch":["Written by Paul Rubin, Arnold Robbins, Jim Kingdon,", "David MacKenzie, and Randy Smith."],
  "tr":["Written by Jim Meyering."],
  "tty":["Written by David MacKenzie."],
  "uname":["Written by David MacKenzie."],
  "uniq":["Written by Richard M. Stallman and David MacKenzie."],
  "wc":["Written by Paul Rubin and David MacKenzie."],
  "who":["Written by Joseph Arceneaux, David MacKenzie, and Michael Stone."],
  "whoami":["Written by Richard Mlynarik."]
};
var VERSION={
  "apropos":["apropos 2.13.1"],
  "apt":["apt 3.0.4 (amd64)"],
  "apt-cache":["apt 3.0.4 (amd64)"],
  "apt-get":["apt 3.0.4 (amd64)", "Supported modules:", "*Ver: Standard .deb", "*Pkg:  Debian dpkg interface (Priority 30)", " Pkg:  Debian APT solver interface (Priority -1000)", " Pkg:  Debian APT planner interface (Priority -1000)", " S.L: 'deb' Debian binary tree", " S.L: 'deb-src' Debian source tree", " Idx: Debian Source Index", " Idx: Debian Package Index", " Idx: Debian Translation Index", " Idx: Debian dpkg status file", " Idx: Debian deb file", " Idx: Debian dsc file", " Idx: Debian control file", " Idx: EDSP scenario file", " Idx: EIPP scenario file"],
  "bash":["GNU bash, version 5.2.37(1)-release (x86_64-pc-linux-gnu)", "Copyright (C) 2022 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <http://gnu.org/licenses/gpl.html>", "", "This is free software; you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law."],
  "chattr":{"L": ["Usage: chattr [-RVf] [-+=aAcCdDeijPsStTuFx] [-p project] [-v version] files..."], "s": 1},
  "clear":{"L": ["clear: invalid option -- '-'", "Usage: clear [options]", "", "Options:", "  -T TERM     use this instead of $TERM", "  -V          print curses-version", "  -x          do not try to clear scrollback"], "s": 1},
  "cmp":["cmp (GNU diffutils) 3.10", "Copyright (C) 2023 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.", "This is free software: you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law.", "", "Written by Torbjörn Granlund and David MacKenzie."],
  "crontab":{"L": ["crontab: invalid option -- '-'", "crontab: usage error: unrecognized option", "usage:\tcrontab [-u user] [-n] file", "\tcrontab [ -u user ] [ -i ] { -e | -l | -r }", "", "\t-h\t(displays this help message)", "", "\tfile\t(default operation is replace, per 1003.2)", "\t-n\t(dry run: checks the syntax, then bails out)", "\t-u user\t(choose the user whose crontab is touched)", "", "\t-e\t(edit user's crontab)", "\t-l\t(list user's crontab)", "\t-r\t(delete user's crontab)", "", "\t-i\t(prompt before deleting user's crontab)"], "s": 1},
  "dash":{"L": ["dash: 0: Illegal option --"], "s": 2},
  "diff":["diff (GNU diffutils) 3.10", "Copyright (C) 2023 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.", "This is free software: you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law.", "", "Written by Paul Eggert, Mike Haertel, David Hayes,", "Richard Stallman, and Len Tower."],
  "dmesg":["dmesg from util-linux 2.41.5"],
  "dpkg":["Debian 'dpkg' package management program version 1.22.22 (amd64).", "This is free software; see the GNU General Public License version 2 or", "later for copying conditions. There is NO warranty."],
  "fastfetch":["fastfetch 2.40.4-debug (x86_64)"],
  "file":["file-5.46", "magic file from /etc/magic:/usr/share/misc/magic"],
  "find":["find (GNU findutils) 4.10.0", "Copyright (C) 2024 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.", "This is free software: you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law.", "", "Written by Eric B. Decker, James Youngman, and Kevin Dalley.", "Features enabled: D_TYPE O_NOFOLLOW(enabled) LEAF_OPTIMISATION FTS(FTS_CWDFD) CBO(level=1) "],
  "fortune":{"L": ["fortune: invalid option -- '-'", "fortune-mod version 9708", "fortune [-afilosw] [-m pattern] [-n number] [ [#%] file/directory/all]"], "s": 1},
  "free":["free from procps-ng 4.0.4"],
  "grep":["grep (GNU grep) 3.11", "Copyright (C) 2023 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.", "This is free software: you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law.", "", "Written by Mike Haertel and others; see", "<https://git.savannah.gnu.org/cgit/grep.git/tree/AUTHORS>.", "", "grep -P uses PCRE2 10.46 2025-08-27"],
  "hostname":["hostname 3.25"],
  "ip":{"L": ["Option \"-version\" is unknown, try \"ip -help\"."], "s": 255},
  "last":{"L": ["last: unrecognized option '--version'", "Usage: wtmpdb [command] [options]", "Commands: last, boot, boottime, rotate, shutdown, import", "", "Options for last:", "  -a, --hostlast      Display hostnames as last entry", "  -d, --dns           Translate IP addresses into a hostname", "  -f, --file FILE     Use FILE as wtmpdb database", "  -F, --fulltimes     Display full times and dates", "  -i, --ip            Translate hostnames to IP addresses", "  -j, --json          Generate JSON output", "  -n, --limit N, -N   Display only first N entries", "  -p, --present TIME  Display who was present at TIME", "  -R, --nohostname    Don't display hostname", "  -S, --service       Display PAM service used to login", "  -s, --since TIME    Display who was logged in after TIME", "  -t, --until TIME    Display who was logged in until TIME", "  -w, --fullnames     Display full IP addresses and user and domain names", "  -x, --system        Display system shutdown entries", "      --time-format FORMAT  Display timestamps in the specified FORMAT:", "                              notime|short|full|iso", "  [username...]       Display only entries matching these arguments", "  [tty...]            Display only entries matching these arguments", "TIME must be in the format \"YYYY-MM-DD HH:MM:SS\"", "", "Options for boot (writes boot entry to wtmpdb):", "  -f, --file FILE     Use FILE as wtmpdb database", "", "Options for boottime (print time of last system boot):", "  -f, --file FILE     Use FILE as wtmpdb database", "", "Options for rotate (exports old entries to wtmpdb_<datetime>)):", "  -f, --file FILE     Use FILE as wtmpdb database", "  -d, --days INTEGER  Export all entries which are older than the given days", "", "Options for shutdown (writes shutdown time to wtmpdb):", "  -f, --file FILE     Use FILE as wtmpdb database", "", "Options for import (imports legacy wtmp logs):", "  -f, --file FILE     Use FILE as wtmpdb database", "  logs...             Legacy log files to import", "", "Generic options:", "  -h, --help          Display this help message and exit", "  -v, --version       Print version number and exit"], "s": 1},
  "less":["less 668 (GNU regular expressions)", "Copyright (C) 1984-2024  Mark Nudelman", "", "less comes with NO WARRANTY, to the extent permitted by law.", "For information about the terms of redistribution,", "see the file named README in the less distribution.", "Home page: https://greenwoodsoftware.com/less"],
  "locale":["locale (Debian GLIBC 2.41-12+deb13u4) 2.41", "Copyright (C) 2024 Free Software Foundation, Inc.", "This is free software; see the source for copying conditions.  There is NO", "warranty; not even for MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.", "Written by Ulrich Drepper."],
  "lsattr":{"L": ["lsattr: invalid option -- '-'", "Usage: lsattr [-RVadlpv] [files...]"], "s": 1},
  "lsblk":["lsblk from util-linux 2.41.5"],
  "lscpu":["lscpu from util-linux 2.41.5"],
  "man":["man 2.13.1"],
  "more":["more from util-linux 2.41.5"],
  "mount":["mount from util-linux 2.41.5 (libmount 2.41.5: selinux, smack, btrfs, verity, namespaces, idmapping, fd-based-mount, statmount, statx, assert, debug)"],
  "nano":[" GNU nano, version 8.4", " (C) 2025 the Free Software Foundation and various contributors", " Compiled options: --disable-libmagic --enable-utf8"],
  "perl":["", "This is perl 5, version 40, subversion 1 (v5.40.1) built for x86_64-linux-gnu-thread-multi", "(with 70 registered patches, see perl -V for more detail)", "", "Copyright 1987-2025, Larry Wall", "", "Perl may be copied only under the terms of either the Artistic License or the", "GNU General Public License, which may be found in the Perl 5 source kit.", "", "Complete documentation for Perl, including FAQ lists, should be found on", "this system using \"man perl\" or \"perldoc perl\".  If you have access to the", "Internet, point your browser at https://www.perl.org/, the Perl Home Page."],
  "pgrep":["pgrep from procps-ng 4.0.4"],
  "ps":["ps from procps-ng 4.0.4"],
  "python3":["Python 3.13.5"],
  "python3.13":["Python 3.13.5"],
  "sed":["sed (GNU sed) 4.9", "Packaged by Debian", "Copyright (C) 2022 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.", "This is free software: you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law.", "", "Written by Jay Fenlason, Tom Lord, Ken Pizzini,", "Paolo Bonzini, Jim Meyering, and Assaf Gordon.", "", "This sed program was built with SELinux support.", "SELinux is disabled on this system.", "", "GNU sed home page: <https://www.gnu.org/software/sed/>.", "General help using GNU software: <https://www.gnu.org/gethelp/>.", "E-mail bug reports to: <bug-sed@gnu.org>."],
  "sh":{"L": ["sh: 0: Illegal option --"], "s": 2},
  "ss":["ss utility, iproute2-6.15.0"],
  "su":["su from util-linux 2.41.5"],
  "sudo":["Sudo version 1.9.16p2", "Sudoers policy plugin version 1.9.16p2", "Sudoers file grammar version 50", "Sudoers I/O plugin version 1.9.16p2", "Sudoers audit plugin version 1.9.16p2"],
  "systemctl":["systemd 257 (257.13-1~deb13u1)", "+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE"],
  "tar":["tar (GNU tar) 1.35", "Copyright (C) 2023 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.", "This is free software: you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law.", "", "Written by John Gilmore and Jay Fenlason."],
  "top":["top from procps-ng 4.0.4"],
  "uptime":["uptime from procps-ng 4.0.4"],
  "vi":["VIM - Vi IMproved 9.1 (2024 Jan 02, compiled Nov 04 2026 22:12:34)", "Included patches: 1-948, 950-1230, 1242, 1244", "Modified by team+vim@tracker.debian.org", "Compiled by team+vim@tracker.debian.org", "Tiny version without GUI.  Features included (+) or not (-):", "+acl               +file_in_path      -mouse_urxvt       -tcl", "-arabic            -find_in_path      +mouse_xterm       -termguicolors", "+autocmd           +float             +multi_byte        -terminal", "-autochdir         -folding           -multi_lang        +terminfo", "-autoservername    -footer            -mzscheme          +termresponse", "-balloon_eval      +fork()            -netbeans_intg     +textobjects", "-balloon_eval_term -gettext           +num64             -textprop", "-browse            -hangul_input      -packages          -timers", "++builtin_terms    +iconv             +path_extra        +title", "-byte_offset       +insert_expand     -perl              -toolbar", "-channel           -ipv6              -persistent_undo   +user_commands", "+cindent           -job               -popupwin          -vartabs", "-clientserver      +jumplist          -printer           +vertsplit", "-clipboard         -keymap            -profile           +vim9script", "+cmdline_compl     -lambda            -python            -viminfo", "+cmdline_hist      -langmap           -python3           +virtualedit", "+cmdline_info      -libcall           -quickfix          +visual", "+comments          -linebreak         -reltime           +visualextra", "-conceal           +lispindent        -rightleft         +vreplace", "-cryptv            +listcmds          -ruby              +wildignore", "-cscope            +localmap          +scrollbind        +wildmenu", "+cursorbind        -lua               -signs             +windows", "-cursorshape       -menu              +smartindent       +writebackup", "-dialog            -mksession         -sodium            -X11", "-diff              +modify_fname      -sound             -xattr", "-digraphs          +mouse             -spell             +xfontset", "-dnd               -mouseshape        -startuptime       -xim", "-ebcdic            -mouse_dec         -statusline        -xpm", "-emacs_tags        -mouse_gpm         -sun_workshop      -xsmp", "-eval              -mouse_jsbterm     -syntax            -xterm_clipboard", "+ex_extra          -mouse_netterm     +tag_binary        -xterm_save", "-extra_search      +mouse_sgr         -tag_old_static    ", "-farsi             -mouse_sysmouse    -tag_any_white     ", "   system vimrc file: \"/etc/vim/vimrc\"", "     user vimrc file: \"$HOME/.vimrc\"", " 2nd user vimrc file: \"~/.vim/vimrc\"", " 3rd user vimrc file: \"~/.config/vim/vimrc\"", "      user exrc file: \"$HOME/.exrc\"", "       defaults file: \"$VIMRUNTIME/defaults.vim\"", "  fall-back for $VIM: \"/usr/share/vim\"", "Compilation: gcc -c -I. -Iproto -DHAVE_CONFIG_H -Wdate-time -g -O2 -Werror=implicit-function-declaration -ffile-prefix-map=/build/reproducible-path/vim-9.1.1230=. -fstack-protector-strong -fstack-clash-protection -Wformat -Werror=format-security -fcf-protection -DSYS_VIMRC_FILE=\\\"/etc/vim/vimrc\\\" -DSYS_GVIMRC_FILE=\\\"/etc/vim/gvimrc\\\" -DTINY_VIMRC -DSYS_TINYRC_FILE=\\\"/etc/vim/vimrc.tiny\\\" -D_REENTRANT -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=1 ", "Linking: gcc -Wl,-z,relro -Wl,-z,now -Wl,--as-needed -o vim -lSM -lICE -lXt -lX11 -lXdmcp -lSM -lICE -lm -ltinfo -lselinux -lacl -lattr "],
  "w":["w from procps-ng 4.0.4"],
  "whatis":["whatis 2.13.1"],
  "which":{"L": ["Illegal option --", "Usage: /usr/bin/which [-as] args"], "s": 2},
  "xargs":["xargs (GNU findutils) 4.10.0", "Copyright (C) 2024 Free Software Foundation, Inc.", "License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.", "This is free software: you are free to change and redistribute it.", "There is NO WARRANTY, to the extent permitted by law.", "", "Written by Eric B. Decker, James Youngman, and Kevin Dalley."]
};
['ex','view'].forEach(function(k){VERSION[k]=VERSION.vi});['journalctl','hostnamectl','timedatectl','loginctl'].forEach(function(k){VERSION[k]=VERSION.systemctl}); /* the same program by other names */
P.argv0=function(t,A){ /* Debian's programs name themselves by argv[0] (cp /bin/cat c; ./c nosuch): coreutils' error() by its last part, getopt's
                           complaints and the usage lines by all of it; grep, sed, tar and find all of it in their errors, grep's usage lines by
                           its last part (under trixie). The others' usage and "Try" lines keep the short name (util-linux, glibc's argp, gzip);
                           ldd (a script) and lsb_release (Python) name themselves alike however they were run.
                           A: the engine's {me, full, short} for the command running, which keeps the patterns made */
  if(/^(ldd|lsb_release)$/.test(A.me))return t;
  if(!A.re){var me=A.me.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    A.re=[new RegExp('^'+me+": (invalid option|unrecognized option|option requires an argument|option '[^']*' (is ambiguous|requires an argument|doesn't allow an argument))"),
      new RegExp('^Usage: '+me+'(?= )'),new RegExp("'"+me+" --(help|usage)'",'g'),new RegExp('^'+me+': ')]}
  var R=A.re,own=/^(grep|egrep|fgrep|sed|tar|find)$/.test(A.me),u=A.me==='grep'?A.short:A.full;
  if(R[0].test(t))return A.full+t.slice(A.me.length);
  if(own||BINS.coreutils.indexOf('/usr/bin/'+A.me)>=0||A.me==='chroot')t=t.replace(R[1],'Usage: '+u).replace(R[2],"'"+u+" --$1'");
  if(/^(tic|captoinfo|infotocap|infocmp|toe|tput|tset|reset|tabs|clear)$/.test(A.me)){ /* ncurses' programs: _nc_progname, the last part of argv[0], in their usage
    lines too (tic by another name is tic, named so: ln -s /usr/bin/tic foo; ./foo, "Usage: foo [-e names] ...", "foo: File name needed.  Usage:") */
    if(!A.nc)A.nc=new RegExp('^(Usage: |usage: |\\t)'+reEsc(A.me)+'(?= )','gm');
    t=t.replace(A.nc,'$1'+A.short.replace(/\$/g,'$$$$'))}
  return t.replace(R[3],(own?A.full:A.short)+': ');
};
P.diskFull=function(by,nm){ /* a write that did not fit: each GNU program its own words (coreutils 9.7, sed and bash 5.2 under trixie, on a full tmpfs);
                               close_stdout's for the rest. No program: the engine's line */
  var E='No space left on device';
  if(!by)return;
  if(/^(cp|mv|install)$/.test(by)&&nm)return by+": error writing '"+nm+"': "+E; /* copy.c */
  if(by==='tee'&&nm)return 'tee: '+nm+': '+E;
  if(by==='sort')return "sort: write failed: 'standard output': "+E+'\nsort: write error';
  if(by==='head')return "head: error writing 'standard output': "+E;
  if(/^(echo|printf|pwd|type|help|history|jobs|alias|declare|typeset|set|export|times|ulimit|umask|dirs|kill)$/.test(by))return P.bashPre()+by+': write error: '+E; /* a builtin's: the shell names itself first */
  return by+': write error: '+E;
};
/* the programs whose --help (and --version) trixie's own texts answer (helps.js): 1 where getopt finds --help among the operands too,
   0 where options end at the first operand (a command it runs, a script, or a program that reads its options first) */
var HELPN={},VERN={};
('apropos apt apt-cache apt-get arch b2sum base32 base64 basename:0 basenc bash:0 cat chgrp chmod chown chroot:0 cksum clear cmp colrm column comm cp csplit cut dash:0 '+
  'date dd:0 df dir dircolors dirname dmesg dpkg env:0 expand expr:0 factor fastfetch:0 findmnt fmt fold fortune free fuser:0 getopt:0 groups hd head hexdump hostid:0 id '+
  'install ip:0 ischroot join killall last:0 link:0 ln locale logger logname:0 look ls lsblk lscpu mcookie md5sum mkdir mkfifo mknod mktemp mount mv namei nice:0 nl nohup:0 '+
  'nproc numfmt od paste pathchk perl:0 perl5.40-x86_64-linux-gnu:0 perl5.40.1:0 pgrep pidof ping:0 pinky pkill pr printenv ps:0 pwdx python3:0 python3.13:0 readlink '+
  'realpath rev rm rmdir run-parts seq:0 sh:0 sha1sum sha224sum sha256sum sha384sum sha512sum shred shuf sleep:0 sort split ss:0 stat stdbuf:0 stty su:0 sudo:0 sum sync '+
  'tac tail tee tempfile timeout:0 top touch tr truncate tsort:0 tty uname unexpand uniq unlink:0 users:0 vdir vmstat watch:0 wc whatis whereis who whoami:0 xxd:0 yes:0 '+
  /* and programs of their own here whose --help said less than the real one, or something else */
  'file:0 getent:0 lsipc:0 lslocks:0 lsns:0 fincore:0 querybts:0 reportbug:0 gunzip:0 zcat:0 uncompress:0 zstd:0 zstdcat:0 zstdmt:0 unzstd:0 dpkg-realpath:0 '+
  'dpkg-statoverride:0 chvt:0 deallocvt:0 dumpkeys:0 fgconsole:0 getkeycodes:0 kbd_mode:0 kbdinfo:0 loadkeys:0 loadunimap:0 mapscrn:0 openvt:0 screendump:0 '+
  'setkeycodes:0 setleds:0 setlogcons:0 setmetamode:0 setvtrgb:0 showconsolefont:0 showkey:0 setupcon:0 ctstat:0 lnstat:0 rtstat:0 dbus-run-session:0 pzstd:0 ucfr:0 '+
  'crontab:0 host:0 lsof:0 scp:0 ssh:0 ssh-agent:0 sftp:0 strfile:0 unstr:0 bsd-mailx:0 nc.traditional:0 dig:0 debconf:0 debconf-communicate:0 debconf-copydb:0 '+
  'debconf-escape:0 mailtest:0 pod2text:0 pod2usage:0 podchecker:0 prove:0 perlivp:0 pl2pm:0 splain:0 encguess:0 mk_modmap:0 which.debianutils:0 nisdomainname:0 '+
  'ypdomainname:0 xdg-user-dir:0 dotlockfile:0 prtstat:0 traceroute.db:0 bzexe:0 '+
  /* and systemd's, whose texts on the terminal are not those to a file */
  'busctl hostnamectl journalctl kernel-install localectl loginctl networkctl run0:0 systemctl systemd-ac-power systemd-analyze '+
  'systemd-ask-password:0 systemd-cat:0 systemd-cgls systemd-cgtop systemd-confext systemd-creds systemd-cryptenroll systemd-cryptsetup '+
  'systemd-delta systemd-detect-virt systemd-escape systemd-firstboot systemd-hwdb systemd-id128 systemd-inhibit:0 systemd-machine-id-setup '+
  'systemd-mount systemd-notify systemd-path systemd-run:0 systemd-socket-activate:0 systemd-stdio-bridge systemd-sysext systemd-sysusers '+
  'systemd-tmpfiles systemd-tty-ask-password-agent systemd-umount systemd-vpick timedatectl udevadm:0 varlinkctl').split(' ').forEach(function(w){var p=w.split(':');HELPN[p[0]]=p[1]==='0'?0:1});
('dd gunzip zcat uncompress zgrep zegrep zless zmore xzgrep xzegrep xzless xzmore bzgrep bzegrep bzfgrep hd killall fuser prtstat pslog pzstd traceroute.db lsb_release '+
  'json_pp getent tempfile bzip2 bunzip2 bzcat ischroot ptx realpath stdbuf timeout truncate querybts reportbug xdg-user-dirs-update xdg-user-dir grub-menulst2cfg '+
  'encguess pl2pm splain perlivp wget perl run-parts dig lsinitramfs host scp ssh ssh-agent sftp strfile unstr nc.traditional bsd-mailx lsof dotlockfile '+
  'which.debianutils mk_modmap debconf xxd zstdcat '+
  'busctl hostnamectl journalctl kernel-install localectl loginctl networkctl run0 systemctl systemd-ac-power systemd-analyze '+
  'systemd-ask-password systemd-cat systemd-cgls systemd-cgtop systemd-confext systemd-creds systemd-cryptenroll systemd-cryptsetup '+
  'systemd-delta systemd-detect-virt systemd-escape systemd-firstboot systemd-hwdb systemd-id128 systemd-inhibit systemd-machine-id-setup '+
  'systemd-mount systemd-notify systemd-path systemd-run systemd-socket-activate systemd-stdio-bridge systemd-sysext systemd-sysusers '+
  'systemd-tmpfiles systemd-tty-ask-password-agent systemd-umount systemd-vpick timedatectl udevadm varlinkctl').split(' ').forEach(function(w){VERN[w]=1});
function helpsSay(name,k,np){P.queue(function(){if(!D.helpText)return P.load(['helps.js'])});P.queue(function(){if(D.helpText)D.helpText(name,k,np)})} /* helps.js, loaded the first time */
/* systemd's programs take -h as --help (getopt_long's "h" with "help"): the same text, paged the same (real trixie: -h and --help
   the same for all 41 of them), and --no-pager before it keeps it off the pager */
var SDH={};'busctl hostnamectl journalctl kernel-install localectl loginctl networkctl run0 systemctl systemd-ac-power systemd-analyze systemd-ask-password systemd-cat systemd-cgls systemd-cgtop systemd-confext systemd-creds systemd-cryptenroll systemd-cryptsetup systemd-delta systemd-detect-virt systemd-escape systemd-firstboot systemd-hwdb systemd-id128 systemd-inhibit systemd-machine-id-setup systemd-mount systemd-notify systemd-path systemd-run systemd-socket-activate systemd-stdio-bridge systemd-sysext systemd-sysusers systemd-tmpfiles systemd-tty-ask-password-agent systemd-umount systemd-vpick timedatectl udevadm varlinkctl'.split(' ').forEach(function(w){SDH[w]=1});
/* systemd's errors and warnings (log.c, write_to_console): \e[0;1;31m, a warning \e[0;1;38:5:185m, up to \e[0m, when its standard output and
   standard error are both the terminal (on_tty()), TERM is set and not dumb, and there is no $NO_COLOR or SYSTEMD_COLORS=0; plain into a
   file or a pipe (real trixie, systemd 257 booted, as the guest: telinit x, telinit 0, systemctl start cron; telinit 0 2>f, | cat). The
   VT220 shows either as bold */
function sdColors(){var E=envAll();return !!E.TERM&&E.TERM!=='dumb'&&E.NO_COLOR===undefined&&!/^(0|no|n|false|f|off)$/i.test(E.SYSTEMD_COLORS||'')}
function sdTty(){return !P.piped()&&(!P.errTty||P.errTty())&&sdColors()}
function sdErr(s){err(sdTty()?'\u00051'+s+'\u0005z':s)}
D.sdTty=sdTty;D.sdErr=sdErr;
/* systemd's tools' getopt_long: their option string and long options (systemd 257.13's systemctl.c, journalctl.c, loginctl.c,
   timedatectl.c, detect-virt.c); an option they do not take is glibc's complaint, plain, and status 1 before anything else (real trixie,
   booted, as the guest: g1-deb/real/vm1.txt s01 s02 s40 s52 s68 s80 s101). "c::" takes its argument only joined to it. gopts's result (ops: the operands), or null */
var SDOPT={systemctl:['hC:t:p:P:alqfs:H:M:n:o:iTr.::','help version type= property= all reverse after before show-types failed full job-mode= fail irreversible ignore-dependencies ignore-inhibitors check-inhibitors= value user system global capsule= wait no-block legend= no-legend no-pager no-wall dry-run quiet no-warn root= image= image-policy= force no-reload kill-whom= kill-value= signal= no-ask-password host= machine= runtime lines= output= plain state= recursive with-dependencies preset-mode= firmware-setup boot-loader-menu= boot-loader-entry= now message= show-transaction what= reboot-argument= timestamp= read-only mkdir marked drop-in= when= stdin'],
  journalctl:['hefo:aln::qmb::kD:p:g:c:S:U:t:T:u:INF:xrM:i:','help version no-pager pager-end follow force output= all full no-full lines? truncate-newline no-tail new-id128 quiet merge this-boot boot? list-boots list-invocations dmesg system user directory= file= root= image= image-policy= header identifier= exclude-identifier= priority= facility= grep= case-sensitive? setup-keys interval= verify verify-key= disk-usage cursor= cursor-file= after-cursor= show-cursor since= until= unit= user-unit= invocation= field= fields catalog list-catalog dump-catalog update-catalog reverse machine= utc flush relinquish-var smart-relinquish-var sync rotate vacuum-size= vacuum-files= vacuum-time= no-hostname output-fields= namespace= list-namespaces'],
  loginctl:['hp:P:als:H:M:n:o:j','help version property= all value full no-pager no-legend json= kill-whom= signal= host= machine= no-ask-password lines= output='],
  timedatectl:['hH:M:p:P:a','help version no-pager host= machine= no-ask-password adjust-system-clock monitor property= value all'],
  'systemd-detect-virt':['hqcvr','help version container vm chroot private-users quiet cvm list list-cvm']};
function sdGetopt(me,a,each){
  var s=SDOPT[me][0],sh='',req='',opt='',W=[],i,j,c,x;
  for(i=0;i<s.length;i++){c=s.charAt(i);if(c===':')continue;sh+=c;if(s.charAt(i+1)===':')(s.charAt(i+2)===':'?opt+=c:req+=c)}
  var LO=SDOPT[me][1].split(' ');
  for(i=0;i<a.length;i++){x=a[i];if(x==='--'){W=W.concat(a.slice(i));break}
    if(/^-[^-]/.test(x))for(j=1;j<x.length;j++){c=x.charAt(j);if(opt.indexOf(c)>=0){
      if(nextTheirs(x,j,a[i+1]))i++;
      x=x.slice(0,j+1);break}if(req.indexOf(c)>=0)break}
    if(longTheirs(x,a[i+1]))i++;
    W.push(x)}
  var r=gopts(me,W,sh,LO,req,each,function(t){err(me+': '+t);P.queue(function(){P.status(1)});return null});
  /* getopt_long takes any unique beginning of a long option (--lin=2, --no-pag); the tools read the words again after this, by the
     full names, so each long option is written out in full in a itself. The words that are an option's argument are left as they are */
  if(r)for(i=0;i<a.length;i++){x=a[i];if(x==='--')break;var m=/^--([^=]+)(=[\s\S]*)?$/.exec(x);
    if(m){var nm=function(l){return l.replace(/[=?]$/,'')},L=LO.filter(function(l){return nm(l)===m[1]});if(!L.length)L=LO.filter(function(l){return nm(l).indexOf(m[1])===0});
      if(L.length===1){a[i]='--'+nm(L[0])+(m[2]||'');if(/=$/.test(L[0])&&m[2]===undefined||longTheirs(a[i],a[i+1]))i++}continue}
    if(/^-[^-]/.test(x))for(j=1;j<x.length;j++){c=x.charAt(j);if(opt.indexOf(c)>=0){if(nextTheirs(x,j,a[i+1]))i++;break}if(req.indexOf(c)>=0){if(j===x.length-1)i++;break}}}
  return r;
  function nextTheirs(x,j,y){return me==='journalctl'&&j===x.length-1&&(x.charAt(j)==='n'?/^(\+?\d+|all)$/:/^([+-]?\d+|[0-9a-f]{32})$/).test(y||'')} /* -b -1, -n 5: journalctl takes the next word as theirs when it is one */
  function longTheirs(x,y){ /* --lines 5, --boot -1 (or a unique beginning of either): the same, as they are -n and -b in journalctl.c */
    var m=me==='journalctl'&&/^--([^=]+)$/.exec(x);if(!m)return false;
    var nm=function(l){return l.replace(/[=?]$/,'')},L=LO.filter(function(l){return nm(l)===m[1]});if(!L.length)L=LO.filter(function(l){return nm(l).indexOf(m[1])===0});
    return L.length===1&&/^(lines|boot)\?$/.test(L[0])&&nextTheirs(L[0]==='lines?'?'-n':'-b',1,y);
  }
}
D.sdGetopt=sdGetopt;
/* polkit's text agent, which systemctl's unit verbs (and logind's, timedated's ... clients) fork and which is not installed: the child's
   complaint comes on the terminal itself, in colour, wherever systemctl's own output and errors go (real trixie, booted, as the guest:
   systemctl start cron 2>f, >/dev/null, | cat: g1-deb/real/vm2.txt t023-t026) */
var PK='Failed to execute /usr/bin/pkttyagent: No such file or directory';
function sdAgent(){var c=sdColors(),m=PK;
  P.typeLine(c?'\u00051'+m+'\u0005z':m,'err',null,{glass:true})}
D.sdAgent=sdAgent;D.sdColors=sdColors;
/* the lines of the systemd programs' captured answers that are their log_error()s, in colour on a terminal like the rest (real trixie,
   booted, as the guest: g1-deb/real/vm1.txt s85-s122; their usage texts and what they print before setting up the log stay plain) */
var SDPROG=/^(busctl|localectl|kernel-install|udevadm|networkctl|systemd-[\w-]+)$/,
  SDLINE=/^(Unknown command verb '[^']*'(, did you mean '[^']*'\?|\.)|Too (few|many) arguments\.|Not enough arguments\.|Path .* not known\.|No status data could be sent: \$NOTIFY_SOCKET was not set|systemd-socket-activate: command to execute is missing\.|At least one argument required\.|Failed to make path .* absolute: .*|Failed to issue method call: .*|Failed to set keymap: .*|Command line to execute required\.)$/;
D.unknownVerb=function(v,verbs){unknownVerb(v,verbs)};
D.sdLine=function(n,l){return SDPROG.test(n)&&SDLINE.test(l)};
/* the compatibility programs systemd-sysv links to systemctl (systemctl-compat-halt.c, -shutdown.c, -sysv.c): their --help, anywhere among the
   words as getopt_long permutes them; halt's names the action the options before it chose. As systemd 257 prints them on a terminal */
function compatHelp(base,args,hp){
  var E='\u001b[',A={halt:'Halt',reboot:'Reboot',poweroff:'Power off'},act=base,L;
  function see(m){return 'See the \u001b]8;;man:'+m+'\u001b\\'+m+' man page\u001b]8;;\u001b\\ for details.'}
  function hi(t,red){return E+(red?'0;1;31m':'0;1;39m')+t+E+'0m'}
  var wall="     --no-wall   Don't send wall message before halt/power-off/reboot";
  if(A[base]){
    args.slice(0,hp).forEach(function(x){if(x==='-p'||x==='--poweroff')act='poweroff';else if(x==='--halt')act='halt';else if(x==='--reboot')act='reboot'});
    L=[base+' [OPTIONS...]'+(act==='reboot'?' [ARG]':''),'',hi(A[act]+' the system.'),'','Options:','     --help      Show this help','     --halt      Halt the machine',
      '  -p --poweroff  Switch off the machine','     --reboot    Reboot the machine','  -f --force     Force immediate halt/power-off/reboot',
      "  -w --wtmp-only Don't halt/power-off/reboot, just write wtmp record","  -d --no-wtmp   Don't write wtmp record",wall,'',
      hi("This is a compatibility interface, please use the more powerful 'systemctl "+act+"' command instead.",true),'',see('halt(8)')];
  }
  else if(base==='shutdown')L=['shutdown [OPTIONS...] [TIME] [WALL...]','',hi('Shut down the system.'),'','Options:','     --help      Show this help','  -H --halt      Halt the machine',
      '  -P --poweroff  Power-off the machine','  -r --reboot    Reboot the machine','  -h             Equivalent to --poweroff, overridden by --halt',
      "  -k             Don't halt/power-off/reboot, just send warnings",wall,'  -c             Cancel a pending shutdown','     --show      Show pending shutdown','',
      E+"0;1;31mThis is a compatibility interface, please use the more powerful 'systemctl halt',","'systemctl poweroff', 'systemctl reboot' commands instead."+E+'0m','',see('shutdown(8)')];
  else if(base==='telinit'||base==='init')L=[base+' [OPTIONS...] COMMAND','',hi('Send control commands to the init daemon.'),'','Commands:','  0              Power-off the machine','  6              Reboot the machine',
      '  2, 3, 4, 5     Start runlevelX.target unit','  1, s, S        Enter rescue mode','  q, Q           Reload init daemon configuration','  u, U           Reexecute init daemon','',
      'Options:','     --help      Show this help',wall,'',see('telinit(8)')];
  else if(base==='runlevel')L=['runlevel [OPTIONS...]','',hi('Prints the previous and current runlevel of the init system.'),'','Options:','     --help      Show this help','',see('runlevel(8)')];
  else return false;
  P.queue(function(){if(!D.sdText)return P.load(['helps.js'])});P.queue(function(){if(D.sdText)D.sdText(base,'h',L)});
  return true;
}
/* systemd 257 itself, /usr/lib/systemd/systemd, run by the guest (it is not PID 1): -h or --help (paged on the terminal), --version, and
   what it says to the rest. Real trixie, systemd 257.13-1~deb13u1. (/usr/sbin/init, a link to it, is init: telinit under that name) */
P.command({names:['systemd'],path:'/usr/lib/systemd',noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||'systemd',E='\u001b[',i,x,pos=[];
  if(w0.indexOf('/')<0&&!P.pathFind(w0,function(n){return n.type==='f'})){err(P.profile.notFound.replace('%s',w0));P.queue(function(){P.status(127)});return} /* not in PATH */
  function fail(t){err(t);P.queue(function(){P.status(1)})}
  function bad(x){fail(x.charAt(1)==='-'?w0+": unrecognized option '"+x+"'":w0+": invalid option -- '"+x.charAt(1)+"'")}
  for(i=0;i<a.length;i++){x=a[i]; /* parse_argv(): getopt_long "hDbsz:" and the long options */
    if(x==='--')break;
    if(x==='-h'||x==='--help'){
      var L=['systemd [OPTIONS...]','',E+'0;1;39mStarts and monitors system and user services.'+E+'0m','','This program takes no positional arguments.','',E+'0;4mOptions'+E+'0m:',
        '  -h --help                      Show this help','     --version                   Show version','     --test                      Determine initial transaction, dump it and exit',
        '     --system                    Combined with --test: operate in system mode','     --user                      Combined with --test: operate in user mode',
        '     --dump-configuration-items  Dump understood unit configuration items','     --dump-bus-properties       Dump exposed bus properties',
        '     --bus-introspect=PATH       Write XML introspection data','     --unit=UNIT                 Set default unit','     --dump-core[=BOOL]          Dump core on crash',
        '     --crash-vt=NR               Change to specified VT on crash','     --crash-action=ACTION       Specify what to do on crash','     --crash-shell[=BOOL]        Run shell on crash',
        '     --confirm-spawn[=BOOL]      Ask for confirmation when spawning processes','     --show-status[=BOOL]        Show status updates on the console during boot',
        '     --log-target=TARGET         Set log target (console, journal, kmsg,','                                                 journal-or-kmsg, null)',
        '     --log-level=LEVEL           Set log level (debug, info, notice, warning,','                                                err, crit, alert, emerg)',
        '     --log-color[=BOOL]          Highlight important log messages','     --log-location[=BOOL]       Include code location in log messages',
        '     --log-time[=BOOL]           Prefix log messages with current time','     --default-standard-output=  Set default standard output for services',
        '     --default-standard-error=   Set default standard error output for services','     --no-pager                  Do not pipe output into a pager','',
        'See the \u001b]8;;man:systemd(1)\u001b\\systemd(1) man page\u001b]8;;\u001b\\ for details.'],np=a.slice(0,i).indexOf('--no-pager')>=0;
      P.queue(function(){if(!D.sdText)return P.load(['helps.js'])});P.queue(function(){if(D.sdText)D.sdText('systemd','h',L,np)});return;
    }
    if(x==='--version'){lines(['systemd 257 (257.13-1~deb13u1)','+PAM +AUDIT +SELINUX +APPARMOR +IMA +IPE +SMACK +SECCOMP +GCRYPT -GNUTLS +OPENSSL +ACL +BLKID +CURL +ELFUTILS +FIDO2 +IDN2 -IDN +IPTC +KMOD +LIBCRYPTSETUP +LIBCRYPTSETUP_PLUGINS +LIBFDISK +PCRE2 +PWQUALITY +P11KIT +QRENCODE +TPM2 +BZIP2 +LZ4 +XZ +ZLIB +ZSTD +BPF_FRAMEWORK +BTF -XKBCOMMON -UTMP +SYSVINIT +LIBARCHIVE']);return}
    if(/^--(no-pager|user|system)$/.test(x))continue;
    if(x.charAt(0)==='-'&&x.length>1){bad(x);return}
    pos.push(x);
  }
  if(pos.length||i<a.length-1){fail('Excess arguments.');return}
  fail(a.indexOf('--user')>=0?'Trying to run as user instance, but the system has not been booted with systemd.':a.indexOf('--system')>=0?"Can't run system mode unless PID 1.":'Explicit --user argument required to run as user manager.');
}});
P.versionOf=function(name,args,own){ /* --version or --help given to a program (before any --): what it prints, and true; false for one that has none here (own: the program asks it itself).
  A builtin given --help as its first word (bash's CHECK_HELPOPT) prints what help says of it, status 2; echo, true, false, test, [ and : take none */
  var at=args.indexOf('--version'),hp=args.indexOf('--help'),dd=args.indexOf('--');
  if(dd>=0){if(at>dd)at=-1;if(hp>dd)hp=-1}
  if(P.builtin(name)){
    if(args[0]==='--help'&&!/^(:|\[|echo|true|false|test|help)$/.test(name)&&!(P.bourne&&P.bourne.dash&&P.bourne.dash())&&P.cmds.help){
      P.cmds.help([name],name,['help',name]);P.queue(function(){P.status(2)});return true}
    if(hp>=0&&/^(:|true|false)$/.test(name)||name==='test'&&args.length===1&&hp===0){var s=name==='false'?1:0;P.queue(function(){P.status(s)});return true} /* they take no options: a word is ignored (test: one word is true) */
    return false;
  }
  function opt(i,any){if(any)return true;for(var j=0;j<i;j++)if(args[j].charAt(0)!=='-')return false;return true} /* only options before it */
  var s0=String(P.source()||'').trim().split(/\s+/)[0].replace(/['"\\\uE036]/g,'');
  if(/^\$(\w+|\{\w+\})$/.test(s0))s0=String(P.vars(s0)).trim().split(/\s+/)[0]||name; /* $c: the word it gave (c=/usr/bin/cat is a path, which the shell does not look up) */
  var w0=s0.indexOf('/')>=0&&!/[$`]/.test(s0)?s0:name,sh=P.has(SDH,name)&&w0.replace(/.*\//,'')===name?args.indexOf('-h'):-1; /* the word it was run by */
  if(sh>=0&&!(dd>=0&&sh>dd)&&(hp<0||sh<hp))hp=sh;
  if(!own&&w0.indexOf('/')<0&&/sbin$/.test(P.paths[w0]||'')&&!inPath(w0)&&(hp>=0||at>=0)){err(P.profile.notFound.replace('%s',w0));P.queue(function(){P.status(127)});return true} /* not in the guest's PATH: not found, --help or not */
  if(!own&&hashRun(w0,args))return true;
  if(hp>=0&&(name==='systemctl'||name===w0.replace(/.*\//,'')||name==='systemd'&&args.slice(0,hp).every(function(x){return x==='--no-wall'||!/^-./.test(x)}))&&compatHelp(w0.replace(/.*\//,''),args,hp))return true; /* systemd run as init: telinit's --help, after no other option */
  if(hp>=0&&(at<0||hp<at)&&P.has(HELPN,name)&&opt(hp,HELPN[name])){helpsSay(name,'h',P.has(SDH,name)&&args.slice(0,hp).indexOf('--no-pager')>=0);return true}
  if(hp>=0&&at<0&&P.has(HELPN,name))return 'run'; /* after its first operand: the program's own (env ls --help runs ls --help) */
  if(at<0||hp>=0&&hp<at&&P.has(HELPN,name))return false;
  if(/^(halt|reboot|poweroff|shutdown)$/.test(w0.replace(/.*\//,'')))return false; /* systemctl by these names takes no --version: getopt's complaint (real trixie) */
  if(P.has(VERN,name)&&opt(at,HELPN[name]!==0)){helpsSay(name,'v');return true}
  var v=P.has(CORE,name)?[name+' (GNU coreutils) 9.7','Packaged by Debian (9.7-3)','Copyright (C) 2025 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.',
    'This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.',''].concat(CORE[name]):P.has(VERSION,name)?VERSION[name]:null;
  if(!v)return false;
  if(Array.isArray(v)){lines(v);return true}
  v.L.forEach(function(l){err(l)});
  P.queue(function(){P.status(v.s)});
  return true;
};

/* ---------- the shell ---------- */
var BUILTIN=new Set(['.',':','[','alias','bg','break','builtin','cd','command','continue','declare','echo','eval','exec','exit','export','false','fg','getopts','help','history','jobs','kill','let','local','logout','printf','pwd','read','readonly','return','set','shift','shopt','source','test','trap','true','type','typeset','ulimit','umask','unalias','unset','wait']);
P.builtin=function(w){return BUILTIN.has(w)}; /* the shell's own commands: it forks for none of them */
BUILTIN.add('hash');
/* the shells' tables of programs found in PATH (bash 5.2's hashcmd.c and hash.def; dash's exec.c): the name typed, the file a search of PATH
   found and, in bash, its hits, one more for each time it is looked up (the run, type, command -v, hash -t). bash lists them as hashlib.c keeps
   them: FNV-1 of the name into 256 buckets, the newest first in a bucket; dash in 31 buckets of its own hash, the oldest first. What a pipeline's
   command, ( ), $( ) or & finds is that process's, not the shell's; a program run by another (env, sudo, xargs) is not looked up by the shell.
   A PATH other than the one the table was filled under empties it (an assignment to PATH, as sv_path's phash_flush). Each shell at the
   terminal has its own table, and so has a script or bash -c, starting empty (real trixie: f16-deb/real/c1.out, c3.out) */
var HT={},NOHASH=0;
function htKey(){var S=P.bourne.shells();return P.inScript()?'s'+P.bourne.depth():S.length?'t'+S[S.length-1].pid:'login'}
P.pathAssigned=function(){var t=P.subshell()?HT.fork:HT[htKey()];if(t)t.m.clear()}; /* PATH=..., its own value too (sv_path's phash_flush), for the shell to call as it assigns PATH */
P.pathKept=function(){var t=P.subshell()?HT.fork:HT[htKey()];if(t)t.path=P.has(P.env,'PATH')?String(P.env.PATH):''}; /* PATH changed without sv_path (bash's getopts a PATH): the table stays as it was */
function htab(){
  var k=htKey(),path=P.has(P.env,'PATH')?String(P.env.PATH):'';
  if(!P.inScript())Object.keys(HT).forEach(function(q){if(q.charAt(0)==='s')delete HT[q]});
  if(!P.subshell())delete HT.fork;
  if(!HT[k]||HT[k].path!==path)HT[k]={path:path,m:new Map()};
  if(P.subshell()){if(!HT.fork)HT.fork={path:path,m:new Map(HT[k].m)};return HT.fork.m} /* ( ), a pipeline's command: a copy of the shell's, its own to change */
  return HT[k].m;
}
function hashFind(x){var h=P.pathFind(x,function(n){return n.type==='f'&&P.execOk(n)});return h?h.path:null} /* find_user_command */
function hashed(x,hit){var e=SETO.hashall&&x.indexOf('/')<0?htab().get(x):null;if(e&&hit&&!P.subshell())e.hits++;return e?e.path:null} /* phash_search, one hit more */
function hashPut(x,path,hits){var m=htab();m.delete(x);m.set(x,{path:path,hits:hits})}
function hashOrder(m){ /* the table in the order the shell walks it */
  var K=Array.from(m.keys());
  if(P.bourne.dash())return K.map(function(k,i){var h=k.charCodeAt(0)<<4;for(var j=0;j<k.length;j++)h+=k.charCodeAt(j);return [(h&0x7fff)%31,i,k]}).sort(function(x,y){return x[0]-y[0]||x[1]-y[1]}).map(function(x){return x[2]});
  return K.map(function(k,i){return [fnv(k)&255,i,k]}).sort(function(x,y){return x[0]-y[0]||y[1]-x[1]}).map(function(x){return x[2]});
}
function hashRun(w0,args){ /* a program the shell looked for in PATH: in the table, one hit more. One the table has at another path (hash -p) runs from there */
  if(!SETO.hashall||NOHASH||P.subshell()||w0.indexOf('/')>=0)return false;
  var m=htab(),e=m.get(w0),f=hashFind(w0);
  if(e){e.hits++;if(e.path!==f){P.exec([P.shQuote(e.path)].concat(args.map(P.shQuote)).join(' '));return true}return false}
  if(f)m.set(w0,{path:f,hits:1});
  return false;
}
D.hashed=hashed;
P.fallback=function(word,s,args){ /* a name only the table knows (hash -p /bin/echo myecho): run from where it says */
  var p=hashed(word,true);if(!p)return false;
  P.exec([P.shQuote(p)].concat(args.map(P.shQuote)).join(' '));return true;
};
(function(){var ex=P.exec;P.exec=function(line,own){ /* a program running another: no lookup of the shell's (command's own line is the shell's) */
  if(own||String(line).indexOf('\\'+P.fn.skip)===0)return ex.apply(this,arguments);
  P.queue(function(){NOHASH++});var r=ex.apply(this,arguments);P.queue(function(){NOHASH=Math.max(0,NOHASH-1)},true);return r}})();
cmd('hash','','remember or display program locations','hash [-lr] [-p pathname] [-dt] [name ...]','remembers where each program named is (the shell does so itself for each one it runs), or with no names lists those it remembers and how often each was used. -r forgets them all, -d one, -t shows where one is, -p pathname puts one where you say.',function(a,raw,w){
  var me=P.bashAt()+'hash: ',W=w.slice(1),i=0,o={},p=null,st=0,fail=function(n){P.queue(function(){P.status(n)})};
  if(P.bourne.dash()){ /* dash 0.5.12's hashcmd: -r only; the table as paths */
    for(;i<W.length&&/^-./.test(W[i]);i++){if(W[i]==='--'){i++;break}var bad=W[i].slice(1).replace(/r/g,'');if(bad){err(me+'Illegal option -'+bad.charAt(0));fail(2);return}o.r=1}
    if(o.r)htab().clear();
    var m0=htab();
    if(i>=W.length&&!o.r){lines(hashOrder(m0).map(function(k){return m0.get(k).path}));return}
    W.slice(i).forEach(function(x){if(BUILTIN.has(x)||P.fn.has(x)||x.indexOf('/')>=0)return;var f=hashFind(x);if(f)hashPut(x,f,0);else{err(me+x+': not found');st=1}});
    if(st)fail(1);return;
  }
  if(!SETO.hashall){err(me+'hashing disabled');fail(1);return}
  for(;i<W.length&&/^-./.test(W[i]);i++){ /* internal_getopt "dlp:rt" */
    if(W[i]==='--'){i++;break}
    for(var j=1;j<W[i].length;j++){var c=W[i].charAt(j);
      if(c==='p'){p=j+1<W[i].length?W[i].slice(j+1):W[++i];if(p===undefined){err(me+'-p: option requires an argument');err('hash: usage: hash [-lr] [-p pathname] [-dt] [name ...]');fail(2);return}break}
      if('dlrt'.indexOf(c)<0){err(me+'-'+c+': invalid option');err('hash: usage: hash [-lr] [-p pathname] [-dt] [name ...]');fail(2);return}
      o[c]=1}
  }
  var N=W.slice(i);
  if(!N.length&&(o.d||o.t)){err(me+(o.d?'-d':'-t')+': option requires an argument');fail(1);return}
  var m=htab();
  if(!N.length&&!o.r){
    if(!m.size){if(!o.l)P.typeLine('hash: hash table empty');return}
    var K=hashOrder(m);
    lines(o.l?K.map(function(k){return 'builtin hash -p '+P.shQuote(m.get(k).path)+' '+k}):['hits\tcommand'].concat(K.map(function(k){return String(m.get(k).hits).padStart(4)+'\t'+m.get(k).path})));
    return;
  }
  if(o.r)m.clear();
  if(o.t){ /* list_hashed_filename_targets: each one looked up (a hit) */
    N.forEach(function(x){var t=hashed(x,true);if(!t){err(me+x+': not found');st=1;return}P.typeLine(o.l?'builtin hash -p '+t+' '+x:N.length>1?x+'\t'+t:t)});
    if(st)fail(1);return;
  }
  N.forEach(function(x){
    if(x.indexOf('/')>=0)return; /* absolute_program */
    if(p!==null){var pn=P.find(p),e0=m.get(x);if(pn&&pn.type==='d'){err(me+p+': Is a directory');st=1}else if(e0){e0.path=p;e0.hits=0}else m.set(x,{path:p,hits:0});return} /* phash_insert: one it has keeps its place */
    if(o.d){if(!m.has(x)){err(me+x+': not found');st=1}else m.delete(x);return}
    if(P.fn.has(x)||BUILTIN.has(x))return; /* add_hashed_command: a function or builtin is none of its business */
    m.delete(x);var f=hashFind(x);if(f)hashPut(x,f,0);else{err(me+x+': not found');st=1}
  });
  if(st)fail(1);
});
/* bash's own variables, worked out when they are read (variables.c): its version, where it is, the machine's name, who is running it and its
   parent. The login shell's parent is login (the serial getty's process); a shell started from another has that one as its parent. dash sets PPID only */
function uidOf(u){var r=idOf(u);return r?r.uid:1001}
P.shellVar=function(k){
  if(k==='PPID'){ /* a script or -c line: the shell that started it; a shell at the terminal: the one it was started from */
    var S=P.bourne.shells();
    if(P.inScript())return String(S.length?S[S.length-1].pid:868);
    return String(S.length>1?S[S.length-2].pid:S.length?868:553);
  }
  if(P.bourne.dash())return k==='-'&&!P.inScript()?'smi':null;
  switch(k){
    case 'BASH_VERSION':return '5.2.37(1)-release';
    case 'BASH':return '/usr/bin/bash'; /* -bash, found in PATH */
    case 'HOSTNAME':return P.st.hostname;
    case 'UID':case 'EUID':return String(uidOf(P.st.user));
    case 'HOSTTYPE':return 'x86_64';
    case 'MACHTYPE':return 'x86_64-pc-linux-gnu';
    case 'OSTYPE':return 'linux-gnu';
    case '-':return P.inScript()?'h'+(SETO.nounset?'u':'')+'B':'him'+(SETO.nounset?'u':'')+'BHs'; /* the flags: an interactive login shell's, and a script's; u after set -u (real trixie bash: himuBHs) */
  }
  return null;
};
/* set -o and shopt (bash 5.2's flags.c and shopt.def): the options, as an interactive login shell with Debian's ~/.bashrc has them. They are
   kept, and shown as set; what they would change is not done here */
var SETO={allexport:0,braceexpand:1,emacs:1,errexit:0,errtrace:0,functrace:0,hashall:1,histexpand:1,history:1,ignoreeof:0,'interactive-comments':1,keyword:0,monitor:1,
  noclobber:0,noexec:0,noglob:0,nolog:0,notify:0,nounset:0,onecmd:0,physical:0,pipefail:0,posix:0,privileged:0,verbose:0,vi:0,xtrace:0};
var SETF={a:'allexport',B:'braceexpand',e:'errexit',E:'errtrace',T:'functrace',h:'hashall',H:'histexpand',k:'keyword',m:'monitor',C:'noclobber',n:'noexec',f:'noglob',
  b:'notify',u:'nounset',t:'onecmd',P:'physical',p:'privileged',v:'verbose',x:'xtrace'};
P.monitorOff=function(){return !SETO.monitor}; /* set +m: the engine says nothing of how the jobs ended */
var SHOPT={autocd:0,assoc_expand_once:0,cdable_vars:0,cdspell:0,checkhash:0,checkjobs:0,checkwinsize:1,cmdhist:1,compat31:0,compat32:0,compat40:0,compat41:0,compat42:0,
  compat43:0,compat44:0,complete_fullquote:1,direxpand:0,dirspell:0,dotglob:0,execfail:0,expand_aliases:1,extdebug:0,extglob:0,extquote:1,failglob:0,force_fignore:1,
  globasciiranges:1,globskipdots:1,globstar:0,gnu_errfmt:0,histappend:1,histreedit:0,histverify:0,hostcomplete:1,huponexit:0,inherit_errexit:0,interactive_comments:1,
  lastpipe:0,lithist:0,localvar_inherit:0,localvar_unset:0,login_shell:1,mailwarn:0,no_empty_cmd_completion:0,nocaseglob:0,nocasematch:0,noexpand_translation:0,
  nullglob:0,patsub_replacement:1,progcomp:1,progcomp_alias:0,promptvars:1,restricted_shell:0,shift_verbose:0,sourcepath:1,varredir_close:0,xpg_echo:0};
Object.defineProperty(SETO,'xtrace',{enumerable:true,get:function(){return P.xtrace()?1:0},set:function(v){P.xtrace(!!v)}}); /* -x: the engine traces, for the shell reading now */
function optRow(k,v){return (k.length<15?k.padEnd(15):k)+'\t'+(v?'on':'off')} /* "%-15s\t%s" */
function setOList(plus){return Object.keys(SETO).map(function(k){return plus?'set '+(SETO[k]?'-':'+')+'o '+k:optRow(k,SETO[k])})}
function setOpt(name,on){ /* set -o name, set +o name: false if there is no such */
  if(!P.has(SETO,name))return false;
  SETO[name]=on?1:0;
  if(on&&(name==='vi'||name==='emacs'))SETO[name==='vi'?'emacs':'vi']=0; /* one editing mode at a time */
  return true;
}
P.pipefail=function(){return !!SETO.pipefail}; /* set -o pipefail: a pipeline's status is the last command's that is not 0 (the shell's pipeStatus) */
P.nounset=function(on){if(on!==undefined)SETO.nounset=on?1:0;return !!SETO.nounset}; /* set -u / set -o nounset, for the shell's expansions */
/* dash 0.5.12-12's set -o, as trixie has it (Debian's dash has pipefail too): its own options in its own order, "%-16s%s" under its heading;
   set +o as the commands that would set them; a name it does not have: Illegal option, status 2, which ends a script. The flags bash has
   too are the same here; interactive and stdin are on in a dash at the terminal, and vi, emacs and debug are dash's own (off) */
var DOPT=['errexit','noglob','ignoreeof','interactive','monitor','noexec','stdin','xtrace','verbose','vi','emacs','noclobber','allexport','notify','nounset','privileged','nolog','pipefail','debug'],
  DOWN={vi:0,emacs:0,debug:0};
function dashVal(k){if(k==='interactive'||k==='stdin')return !P.inScript();if(k==='monitor')return !P.inScript()&&!!SETO.monitor;return P.has(DOWN,k)?DOWN[k]:SETO[k]}
function dashOList(plus){var L=DOPT.map(function(k){var v=dashVal(k);return plus?'set '+(v?'-':'+')+'o '+k:k.padEnd(16)+(v?'on':'off')});return plus?L:['Current option settings'].concat(L)}
function dashOpt(name,on){
  if(DOPT.indexOf(name)<0)return false;
  if(P.has(DOWN,name)){DOWN[name]=on?1:0;if(on&&name!=='debug')DOWN[name==='vi'?'emacs':'vi']=0}
  else if(name!=='interactive'&&name!=='stdin')SETO[name]=on?1:0;
  return true;
}
var SETO0=Object.create(null),DOWN0=Object.assign({},DOWN); /* the options a shell starts with (-x is the shell's) */
Object.keys(SETO).forEach(function(k){if(k!=='xtrace')SETO0[k]=SETO[k]});
function childStart(al){ /* a bash or dash starting has its own options, as a shell starts (pipefail off), and what NAME=value put before it is
  in its environment, so exported in it; done(d), once it has started from depth d: its parent's come back when it ends (at the terminal:
  when it exits). al: the aliases it starts with (aliases are not inherited: dash and a bash not at the terminal have none, a bash at the
  terminal those of its ~/.bashrc; real trixie: sh -c 'type ls', bash -c 'type zz', bash -i) */
  var O=Object.keys(SETO0),was0=O.map(function(k){return SETO[k]}),dw=Object.assign({},DOWN),al0=P.aliases,
    X=exported(),K=P.prefixed().filter(function(k){return X[k]!==true}),was=K.map(function(k){return X[k]});
  O.forEach(function(k){SETO[k]=SETO0[k]});Object.assign(DOWN,DOWN0);K.forEach(function(k){X[k]=true});if(al)P.aliases=al;
  return function(d){
    function back(){O.forEach(function(k,j){SETO[k]=was0[j]});Object.assign(DOWN,dw);K.forEach(function(k,j){if(was[j]===undefined)delete X[k];else X[k]=was[j]});if(al)P.aliases=al0}
    if(!(P.bourne.depth()>d&&P.bourne.later(d,null,back)))P.queue(back,true);
  };
}
/* trap: bash 5.2's (trap.def, trap.c, sig.c) and dash 0.5.12's (trap.c), as trixie's run them. Signals by number (0 is EXIT) or name: Linux's
   names (32 and 33 have none, and dash has none for 16 either); bash takes them with or without SIG, in any case, and has DEBUG, ERR and RETURN too;
   dash takes only the bare name. The traps the shell has are listed as commands that would set them again */
var SIGN=['HUP','INT','QUIT','ILL','TRAP','ABRT','BUS','FPE','KILL','USR1','SEGV','USR2','PIPE','ALRM','TERM','STKFLT','CHLD','CONT','STOP','TSTP','TTIN','TTOU','URG','XCPU','XFSZ','VTALRM','PROF','WINCH','IO','PWR','SYS'];
function sigName(n,dash){
  if(n>=1&&n<=31)return dash&&n===16?null:SIGN[n-1];
  if(n<34||n>64)return null;
  return n===34?'RTMIN':n<50?'RTMIN+'+(n-34):n===64?'RTMAX':'RTMAX-'+(64-n);
}
function trapSig(w,dash){ /* a signal's number (0 for EXIT), bash's 'DEBUG', 'ERR' or 'RETURN', or -1 */
  if(/^\d+$/.test(w))return +w<65?+w:-1; /* NSIG is 65 */
  var u=w.toUpperCase();
  if(u==='EXIT')return 0;
  if(!dash){if(u==='DEBUG'||u==='ERR'||u==='RETURN')return u;u=u.replace(/^SIG/,'')}
  for(var n=1;n<65;n++)if(sigName(n,dash)===u)return n;
  return -1;
}
var TRAPORD=['DEBUG','ERR','RETURN']; /* bash's after the signals */
function trapRows(T,dash,only){ /* trap -- 'cmd' NAME, one for each trap set (only: those keys, in that order) */
  var K=only||Object.keys(T).filter(function(k){return /^\d+$/.test(k)}).map(Number).sort(function(a,b){return a-b}).concat(dash?[]:TRAPORD.filter(function(k){return P.has(T,k)}));
  return K.filter(function(k){return P.has(T,k)&&!(dash&&T.hard&&T.hard.has(String(k)))}).map(function(k){ /* dash does not list what was ignored as it started */
    var c=T[k],q=dash?(c===''?"''":c.replace(/[^']+|'+/g,function(m){return m.charAt(0)==="'"?'"'+m+'"':"'"+m+"'"})):"'"+c.replace(/'/g,"'\\''")+"'"; /* dash's single_quote, bash's sh_single_quote */
    var nm=k===0?'EXIT':typeof k==='string'?k:sigName(k,dash);
    return 'trap -- '+q+' '+(nm===null?String(k):dash||typeof k==='string'||k===0?nm:'SIG'+nm);
  });
}
cmd('trap','','trap signals and other events','trap [-lp] [[arg] signal_spec ...]',['defines and activates handlers to be run when the shell receives signals or other conditions. arg is a command to be read and executed when the shell receives the signal(s) signal_spec; if it is absent (and a single signal_spec is given) or -, each one is reset to its original value; if it is the null string, each one is ignored by the shell and by the commands it invokes. with no arguments, lists the commands associated with each trapped signal.','',
  '-l   print a list of signal names and their corresponding numbers',
  '-p   display the trap commands associated with each signal_spec, or all of them'],function(a,raw,w){
  var T=P.traps(),W=w.slice(1),l=false,p=false,bad=false;
  function st(n){D.st(n)}
  if(P.bourne.dash()){ /* trapcmd: nextopt() takes only --; no listing of one, no -l or -p; the first bad signal ends it, status 1 */
    if(W.length&&/^-./.test(W[0])){if(W[0]!=='--'){P.failed(P.bashAt()+'trap: Illegal option '+W[0].slice(0,2),2);st(2);return}W.shift()}
    if(!W.length){lines(trapRows(T,true));return}
    var act=W.length>1&&!/^\d+$/.test(W[0])||W.length>1&&+W[0]>64?W.shift():null; /* decode_signum: only a number is a signal there */
    for(var i=0;i<W.length;i++){
      var d=trapSig(W[i],true);
      if(d<0){err('trap: '+W[i]+': bad trap');st(1);return}
      if(T.hard)T.hard.delete(String(d));
      if(act===null||act==='-')delete T[d];else T[d]=act;
    }
    return;
  }
  if(!P.bashOpts('trap',W,'lp','trap [-lp] [[arg] signal_spec ...]',function(c){if(c==='l')l=true;else p=true}))return;
  if(l){ /* display_signal_list: the numbers and names, five to a line, whatever else was asked */
    var L=[],row='',k=0;
    for(var n=1;n<65;n++){var nm=sigName(n,false);if(!nm)continue;row+=(n<10?' ':'')+n+') SIG'+nm;if(++k%5===0){L.push(row);row=''}else row+='\t'}
    if(row)L.push(row);
    lines(L);return;
  }
  if(!W.length||p){ /* the traps set, or those named; a name that is no signal is an error, and the rest are still shown */
    if(!W.length){lines(trapRows(T,false));return}
    W.forEach(function(x){var s=trapSig(x,false);if(s===-1){err(P.bashAt()+'trap: '+x+': invalid signal specification');bad=true}else lines(trapRows(T,false,[s]))});
    if(bad)st(1);
    return;
  }
  if(T.sub){Object.keys(T).forEach(function(k){if(T[k]!=='')delete T[k]});T.sub=false} /* in ( ): the parent's traps it showed go once it sets one */
  var first=W[0],op='set';
  if(/^\d+$/.test(first)&&trapSig(first,false)!==-1||(first.charAt(0)!=='-'||first.length>1)&&trapSig(first,false)!==-1&&W.length===1)op='reset'; /* trap 2 3, or trap INT: back to what they were */
  else{
    W.shift();
    if(!W.length){err('trap: usage: trap [-lp] [[arg] signal_spec ...]');st(2);return}
    if(first==='')op='ignore';else if(first==='-')op='reset';
  }
  W.forEach(function(x){
    var s=trapSig(x,false);
    if(s===-1){err(P.bashAt()+'trap: '+x+': invalid signal specification');bad=true;return}
    if(T.hard&&T.hard.has(String(s)))return; /* ignored as the shell started: it stays so */
    if(op==='reset')delete T[s];else T[s]=op==='ignore'?'':first;
  });
  if(bad)st(1);
});
cmd('shopt','','set and unset shell options','shopt [-pqsu] [-o] [optname ...]',['toggles the values of settings controlling optional shell behavior. with no options, or with -p, lists them all, or those named, and whether each is set.','',
  '-o   restrict OPTNAMEs to those defined for use with set -o',
  '-p   print each shell option with an indication of its status',
  '-q   suppress output',
  '-s   enable (set) each OPTNAME',
  '-u   disable (unset) each OPTNAME'],function(a,raw,w){
  var W=w.slice(1),s=false,u=false,p=false,q=false,o=false;
  if(!P.bashOpts('shopt',W,'psuqo','shopt [-pqsu] [-o] [optname ...]',function(c){if(c==='s')s=true;else if(c==='u')u=true;else if(c==='p')p=true;else if(c==='q')q=true;else o=true}))return;
  if(s&&u){err(P.bashAt()+'shopt: cannot set and unset shell options simultaneously');P.queue(function(){P.status(1)});return}
  var T=o?SETO:SHOPT,bad=false,off=false;
  function row(k){return p?(o?'set '+(T[k]?'-':'+')+'o '+k:'shopt '+(T[k]?'-s':'-u')+' '+k):optRow(k,T[k])}
  if(!W.length){
    var K=Object.keys(T).filter(function(k){return s?T[k]:u?!T[k]:true});
    if(!q)lines(K.map(row));
    return;
  }
  var L=[];
  W.forEach(function(k){
    if(!P.has(T,k)){err(P.bashAt()+'shopt: '+k+': invalid '+(o?'option':'shell option')+' name');bad=true;return}
    if(s||u){if(o)setOpt(k,s);else T[k]=s?1:0;return}
    if(!T[k])off=true;
    if(!q)L.push(row(k));
  });
  lines(L);
  if(bad||off)P.queue(function(){P.status(1)});
});
/* umask (umask.def): the mask in octal, %04o; -S as u=,g=,o=; -p in a form that may be read back. Each shell keeps its own: the guest's
   login gets 0002 from Debian's pam_umask (USERGROUPS_ENAB, the user's own group), root's 0022 */
function umaskSym(m){var c='rwx',o=[];['u','g','o'].forEach(function(w,i){var b=(~m>>(6-3*i))&7,t='';for(var j=0;j<3;j++)if(b&(4>>j))t+=c.charAt(j);o.push(w+'='+t)});return o.join(',')}
cmd('umask','','display or set file mode mask','umask [-p] [-S] [mode]',['sets the file mode creation mask to mode, which may be octal or symbolic as chmod takes it. with no mode, prints the mask.','',
  '-p   the output is in a form that may be reused as input',
  '-S   makes the output symbolic; otherwise an octal number is output'],function(a,raw,w){
  var W=w.slice(1),S=false,pr=false;
  if(!P.bashOpts('umask',W,'Sp','umask [-p] [-S] [mode]',function(c){if(c==='S')S=true;else pr=true}))return;
  var m=P.umask();
  if(!W.length){P.typeLine((pr?'umask '+(S?'-S ':''):'')+(S?umaskSym(m):'0'+('00'+m.toString(8)).slice(-3)));return}
  var x=W[0];
  if(/^\d/.test(x)){
    if(!/^[0-7]+$/.test(x)||parseInt(x,8)>511){err(P.bashAt()+'umask: '+x+': octal number out of range');P.queue(function(){P.status(1)});return}
    P.umask(parseInt(x,8));
  }else{ /* parse_symbolic_mode, on the permissions the mask leaves */
    var perm=~m&511,cl=x.split(','),bad=null;
    for(var i=0;i<cl.length&&!bad;i++){
      var r=/^([ugoa]*)(.*)$/.exec(cl[i]),who=r[1]||'a',rest=r[2],wm=0;
      if(/a/.test(who))wm=511;else{if(/u/.test(who))wm|=448;if(/g/.test(who))wm|=56;if(/o/.test(who))wm|=7}
      do{
        var op=rest.charAt(0);
        if('+-='.indexOf(op)<0||!op){bad="`"+(op||'')+"': invalid symbolic mode operator";break}
        rest=rest.slice(1);var b=0,k=0;
        while(k<rest.length&&'+-='.indexOf(rest.charAt(k))<0){var ch=rest.charAt(k);if(ch==='r')b|=292;else if(ch==='w')b|=146;else if(ch==='x')b|=73;else{bad="`"+ch+"': invalid symbolic mode character";break}k++}
        if(bad)break;
        rest=rest.slice(k);b&=wm;
        if(op==='+')perm|=b;else if(op==='-')perm&=~b;else perm=(perm&~wm)|b;
      }while(rest);
    }
    if(bad){err(P.bashAt()+'umask: '+bad);P.queue(function(){P.status(1)});return}
    P.umask(~perm&511);
    if(S)P.typeLine(umaskSym(P.umask()));
  }
});
/* ulimit (ulimit.def): the limits a process here starts with: the kernel's for a 2 GB machine (max user processes and pending
   signals from its memory), and systemd's (core 0, locked memory 8 MB, open files 1024 of 524288) */
var ULIM=[['R','real-time non-blocking time','microseconds',null],['c','core file size','blocks',0],['d','data seg size','kbytes',null],['e','scheduling priority','',0],
  ['f','file size','blocks',null],['i','pending signals','',7871],['l','max locked memory','kbytes',8192],['m','max memory size','kbytes',null],['n','open files','',1024],
  ['p','pipe size','512 bytes',8],['q','POSIX message queues','bytes',819200],['r','real-time priority','',0],['s','stack size','kbytes',8192],['t','cpu time','seconds',null],
  ['u','max user processes','',7871],['v','virtual memory','kbytes',null],['x','file locks','',null]];
var UHARD={c:null,i:7871,l:8192,n:524288,p:8,q:819200,u:7871,e:0,r:0};
cmd('ulimit','','modify shell resource limits','ulimit [-SHabcdefiklmnpqrstuvxPRT] [limit]',['provides control over the resources available to the shell and the processes it creates. with no limit, prints the one asked for, the file size if none is; -a prints them all.'],function(a,raw,w){
  var W=w.slice(1),pick=[],all=false,hard=false,v=null,bad=false;
  for(var i=0;i<W.length;i++){
    var x=W[i];
    if(x==='--'){W=W.slice(i+1);i=-1;break}
    if(!/^-./.test(x))break;
    if(P.bashHelpOpt('ulimit',x))return;
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='a')all=true;else if(c==='H')hard=true;else if(c==='S'){}
      else if(ULIM.some(function(r){return r[0]===c}))pick.push(c);
      else{err(P.bashAt()+'ulimit: -'+c+': invalid option');err('ulimit: usage: ulimit [-SHabcdefiklmnpqrstuvxPRT] [limit]');P.queue(function(){P.status(2)});return}
    }
  }
  var rest=W.slice(i>=0?i:0);if(rest.length)v=rest[0];
  if(!pick.length&&!all)pick=['f'];
  function cur(r){return hard?(P.has(UHARD,r[0])?UHARD[r[0]]:null):r[3]}
  function show(x){return x===null?'unlimited':String(x)}
  function row(r){return r[1].padEnd(20)+' '+((r[2]?'('+r[2]+', -'+r[0]+') ':'(-'+r[0]+') ').padStart(20))+show(cur(r))} /* printone(): "%-20s %20s" */
  if(all){lines(ULIM.map(row));return}
  var R=pick.map(function(c){return ULIM.filter(function(r){return r[0]===c})[0]});
  if(v===null){if(R.length===1)P.typeLine(show(cur(R[0])));else lines(R.map(row));return}
  var n=v==='unlimited'||v==='hard'||v==='soft'?null:/^\d+$/.test(v)?+v:NaN;
  if(isNaN(n)){err(P.bashAt()+'ulimit: '+v+': invalid number');P.queue(function(){P.status(1)});return}
  R.forEach(function(r){
    var h=P.has(UHARD,r[0])?UHARD[r[0]]:null;
    if(r[0]==='p'&&n!==8){err(P.bashAt()+'ulimit: pipe size: cannot modify limit: Invalid argument');bad=true;return}
    if(v==='hard')n=h;else if(v==='soft')n=r[3];
    if(h!==null&&(n===null||n>h)&&P.st.user!=='root'){err(P.bashAt()+'ulimit: '+r[1]+': cannot modify limit: Operation not permitted');bad=true;return}
    r[3]=n;
  });
  if(bad)P.queue(function(){P.status(1)});
});
cmd('cd','','change the shell working directory','cd [-L|[-P [-e]] [-@]] [dir]',
  ['changes the working directory to dir, or to your home directory if there is none. cd - goes back to the one before, and says where that is.','',
  '-L   force symbolic links to be followed: resolve symbolic links in dir after processing instances of .. (the default)',
  '-P   use the physical directory structure without following symbolic links: resolve symbolic links in dir before processing instances of ..',
  '-e   if the -P option is supplied, and the current working directory cannot be determined successfully, exit with a non-zero status',
  '-@   on systems that support it, present a file with extended attributes as a directory containing the file attributes; Linux is not one of them'],
  function(a,raw,w){
    /* bash's cd.def: -L (the default) keeps the name as given, with . and .. taken off it; -P the folder's own name. -@ is only for systems
       with O_XATTR, so on Linux it is an invalid option, as any other is */
    var W=w.slice(1),phys=false;
    if(!P.bashOpts('cd',W,'PLe','cd [-L|[-P [-e]] [-@]] [dir]',function(c){if(c!=='e')phys=c==='P'}))return;
    if(W.length>1&&!P.bourne.dash()){err(P.bashAt()+'cd: too many arguments');return} /* dash's cd takes the first and leaves the rest (real trixie: sh: 2: cd: can't cd to a, for cd a b) */
    var h=W.length?null:P.homeVar(); /* no dir: $HOME. Unset, bash says so and dash does nothing; empty, neither does anything */
    if(!W.length&&h===null&&!P.bourne.dash()){err(P.bashAt()+'cd: HOME not set');return}
    if(!W.length&&!h)return;
    var t=W.length?W[0]:h,back=t==='-';
    if(t==='')t='.'; /* cd "": bash and dash stay where they are, status 0, and set OLDPWD as for any cd */
    if(back){ /* cd -: $OLDPWD, as it is now (bash's cd.def, dash's cd.c bltinlookup). dash: unset or empty, it stays and says where it is; bash: empty, an empty line */
      var o=P.has(P.env,'OLDPWD')?String(P.env.OLDPWD):null,dash=P.bourne.dash();
      if(o===null&&!dash){err(P.bashAt()+'cd: OLDPWD not set');return}
      if(!o){P.typeLine(dash?P.st.cwd:'');return}
      t=o;
    }
    var n=P.find(t);
    if((!n||n.type!=='d'||n.prot||!P.may(n,'x'))&&P.bourne.dash()){err(P.bashAt()+"cd: can't cd to "+t);P.queue(function(){P.status(2)});return} /* dash's, status 2 (real trixie: sh s, with cd /nonexist; echo $?: 2) */
    if(!n||n.type!=='d'||n.prot||!P.may(n,'x')){err(P.bashAt()+'cd: '+t+': '+(!n&&!P.shut(t)?'No such file or directory':n&&n.type!=='d'?'Not a directory':'Permission denied'));return}
    if(P.bourne.dash())P.env.OLDPWD=P.st.cwd; /* dash: the directory it was in (cd.c's curdir) */
    else if(P.has(P.env,'PWD'))P.env.OLDPWD=String(P.env.PWD);else delete P.env.OLDPWD; /* bash's bindpwd: $PWD as it is, even one assigned; none, and OLDPWD is unset too */
    var log=P.norm(t);
    P.st.cwd=phys||P.find(log)!==n?P.pathOf(n):log;
    PWDO=null;pwdVar();
    if(back)P.typeLine(P.bourne.dash()?P.st.cwd:t); /* bash prints $OLDPWD as it was given (cd.def: printf dirname), dash the directory it is now in */
  },{core:true,help:'change directory'});
/* bash's own list is the engine's (for !n and the arrows): -c, -d, -s and -p change a copy and put it back */
cmd('history','','display the command history','history [-c] [-d offset] [n] or history -anrw [filename] or history -ps arg [arg...]',['lists the commands typed so far, numbered. with n, only the last n. -c clears the list, -d offset deletes one entry. !n runs number n again, and !! the last one.','',
  '-c   clear the history list by deleting all of the entries',
  '-d offset   delete the history entry at position offset. negative offsets count back from the end of the history list',
  '-a, -n, -r, -w   append to, read from, or write the history file. it is not kept here, so they change nothing',
  '-p   perform history expansion on each arg and display the result without storing it in the history list',
  '-s   append the args to the history list as a single entry'],function(a){
  var H=P.hist(),USAGE='history: usage: history [-c] [-d offset] [n] or history -anrw [filename] or history -ps arg [arg...]';
  function bad(m,st){err(P.bashAt()+'history: '+m);if(st===2)err(USAGE);P.queue(function(){P.status(st)})} /* after the error lines, which set 1 as they go out */
  var o=a[0]||'';
  if(o==='--'){a=a.slice(1);o=a[0]||''}
  else if(/^-./.test(o)){
    var f=o.charAt(1);
    if('cdanrwps'.indexOf(f)<0){bad(o.slice(0,2)+': invalid option',2);return}
    if(f==='c'){P.setHist([]);return}
    if(f==='d'){
      var arg=o.length>2?o.slice(2):a[1];
      if(arg===undefined){bad('-d: option requires an argument',2);return}
      var d=/^-?[0-9]+$/.test(arg)?parseInt(arg,10):NaN,at=d<0?H.length+d:d-1;
      if(isNaN(d)||d===0||at<0||at>=H.length){bad(arg+': history position out of range',1);return}
      H.splice(at,1);P.setHist(H);return;
    }
    if(f==='s'){if(a.length>1){H.pop();H.push(a.slice(1).join(' '));P.setHist(H)}return} /* in place of the history -s line itself */
    if(f==='p'){if(a.length>1&&!P.subshell()){H.pop();P.setHist(H)}lines(a.slice(1));return} /* nor is the history -p line kept, unless bare or in a pipeline or $(...) */
    return; /* -a -n -r -w: to and from ~/.bash_history, which shows nothing */
  }
  if(a.length>1){bad('too many arguments',1);return}
  var n=parseInt(o,10),from=n>=0?Math.max(0,H.length-n):0;
  if(o&&isNaN(n)){bad(o+': numeric argument required',1);return}
  lines(H.slice(from).map(function(l,i){return String(from+i+1).padStart(5)+'  '+l}));
});
var DASHSPECIAL=['.',':','break','continue','eval','exec','exit','export','local','readonly','return','set','shift','times','trap','unset'],DASHNOT=['declare','typeset','let','history','logout','help','source','builtin']; /* dash's type: its special builtins, and bash's it does not have */
function inPath(x){ /* is the program's folder in PATH (bin and sbin being /usr's)? */
  var d=P.paths[x];if(P.st.user==='root')return true; /* root's PATH has sbin however root came (su's ENV_SUPATH, sudo's secure_path, /etc/profile) */
  return (P.has(P.env,'PATH')?P.env.PATH:'').split(':').some(function(p){return p.replace(/\/+$/,'').replace(/^\/(s?bin)$/,'/usr/$1')===d});
}
D.inPath=inPath;
/* run by the path of a link to it (/usr/sbin/depmod, a link to /usr/bin/kmod): the program is the link's name to itself (argv[0]), whatever
   file loaded since has put it in place under its own name; a copy (cp /usr/bin/kmod ~/k) is the program it was copied from */
function byLink(n,a,raw,w){
  var w0=w&&w[0]||'',b=w0.replace(/^.*\//,'');
  if(w0.indexOf('/')<0||b===n||!P.has(P.cmds,b)||!P.has(P.paths,b))return false;
  var x=P.find(w0);if(!x||x.prog||P.find(P.paths[b]+'/'+b)!==x)return false; /* the program's own link by that name (or one to the same file) */
  P.cmds[b](a,raw,w);return true;
}
D.byLink=byLink;
function where(x){
  if(P.has(P.paths,x)&&P.has(P.cmds,x)&&inPath(x))return P.paths[x]+'/'+x;
  return null;
}
cmd('type','','display information about command type','type [-afptP] name [name ...]','says how each name would be read if it were typed as a command: an alias, a shell keyword, a shell builtin, or a file, and which. -t gives just one of the words alias, keyword, function, builtin or file; -p the file that would run, if it is one; -P looks for a file in PATH however the name would be read; -a gives every one there is.',function(a,raw,w){
  /* bash 5.2's type.def and describe_command (command.c): options first (-afptP), then each name: an alias, a keyword, a builtin, a
     file named with a /, a file in PATH. -t prints one word and -p or -P only the file, nothing for a name not found; the status is 1
     when any name was not found. A function comes after a keyword, with its body as bash prints it */
  var W=w.slice(1),fl='',i=0,dash=P.bourne.dash();
  for(;i<W.length&&/^-./.test(W[i])&&!dash;i++){
    if(W[i]==='--'){i++;break}
    if(P.bashHelpOpt('type',W[i]))return;
    var bad1=W[i].slice(1).replace(/[afptP]/g,'');
    if(bad1){err(P.bashAt()+'type: -'+bad1.charAt(0)+': invalid option');err('type: usage: type [-afptP] name [name ...]');P.queue(function(){P.status(2)});return}
    fl+=W[i].slice(1);
  }
  var N=dash?W.filter(function(x){return x.charAt(0)!=='-'}):W.slice(i);
  var all=fl.indexOf('a')>=0,force=fl.indexOf('P')>=0,pathOnly=force||fl.indexOf('p')>=0,tOnly=fl.indexOf('t')>=0&&!pathOnly;
  var KW=['!','case','coproc','do','done','elif','else','esac','fi','for','function','if','in','select','then','until','while','{','}','time','[[',']]'];
  var bad=false;
  N.forEach(function(x){
    var found=false;
    function say(word,long,path){found=true;if(tOnly)P.typeLine(word);else if(pathOnly){if(path)P.typeLine(path)}else [].concat(long).forEach(function(l){P.typeLine(l)})}
    var al=P.aliases.filter(function(y){return y.from.length===1&&y.from[0]===x})[0];
    if(!force&&al){say('alias',x+' is aliased to `'+al.to+"'");if(!all)return}
    if(!force&&!dash&&KW.indexOf(x)>=0){say('keyword',x+' is a shell keyword');if(!all)return}
    if(!force&&P.fn.has(x)&&!(dash&&DASHSPECIAL.indexOf(x)>=0)){say('function',dash?x+' is a shell function':[x+' is a function'].concat(P.fn.text(x)));if(!all)return} /* a function, before a builtin */
    if(!force&&dash&&DASHSPECIAL.indexOf(x)>=0){say('builtin',x+' is a special shell builtin');if(!all)return}
    else if(!force&&BUILTIN.has(x)&&!(dash&&DASHNOT.indexOf(x)>=0)){say('builtin',x+' is a shell builtin');if(!all)return}
    if(x.indexOf('/')>=0){var n=P.find(x);if(n&&n.type!=='d'&&/x/.test(P.modeOf(n)))say('file',x+' is '+x,x)}
    else if((!all||force)&&!(dash&&force)&&hashed(x,true)){var hx=hashed(x);say('file',dash?x+' is a tracked alias for '+hx:x+' is hashed ('+hx+')',hx)} /* describe_command: the table first, unless -a */
    else{
      var F=[],f=where(x);
      if(f){
        if(all)(P.has(P.env,'PATH')?P.env.PATH:'').split(':').forEach(function(p){var q=p.replace(/\/+$/,'');if(q.replace(/^\/(s?bin)$/,'/usr/$1')===P.paths[x]&&F.indexOf(q+'/'+x)<0)F.push(q+'/'+x)});
        if(!F.length)F=[f];
        (all?F:F.slice(0,1)).forEach(function(p){say('file',x+' is '+p,p)});
      }
    }
    if(!found){bad=true;if(dash)P.typeLine(x+': not found');else if(!tOnly&&!pathOnly)err(P.bashAt()+'type: '+x+': not found')}
  });
  if(bad)P.status(dash?127:1);
});
cmd('command','','execute a simple command or display information about commands','command [-pVv] command [arg ...]',['runs the command with its arguments, passing over any alias or shell function of that name. -v says how the name would be read (the alias, the builtin, or the path), -V says it in words, as type does; -p uses a default PATH.'],function(a,raw,w){
  var W=w.slice(1),v=false,V=false,i=0;
  for(;i<W.length&&/^-[pvV]+$/.test(W[i]);i++){if(/v/.test(W[i]))v=true;if(/V/.test(W[i]))V=true} /* bash's command.def: -p, -v, -V, then the name */
  if(i<W.length&&W[i]==='--')i++; /* after --, the command's name even if it starts with - (real trixie: command -V -- --help, "command: --help: not found") */
  else if(i<W.length&&/^-./.test(W[i])){if(P.bashHelpOpt('command',W[i]))return;err(P.bashPre()+'command: -'+(/[^pvV]/.exec(W[i].slice(1))||[W[i].charAt(1)])[0]+': invalid option');err('command: usage: command [-pVv] command [arg ...]');P.queue(function(){P.status(2)});return}
  var N=W.slice(i);
  if(!N.length)return;
  if(v||V){ /* bash: -V wins over -v */
    var bad=false,any=false; /* the status is 0 when any name is found (bash 5.2 on trixie) */
    N.forEach(function(x){
      var al=P.aliases.filter(function(y){return y.from.length===1&&y.from[0]===x})[0],f;
      var fn=P.fn.has(x);
      any=any||!!al||fn||BUILTIN.has(x)||!!where(x)||x.indexOf('/')>=0&&!!P.find(x);
      if(V){
        if(al)P.typeLine(x+' is aliased to `'+al.to+"'");
        else if(fn)(P.bourne.dash()?[x+' is a shell function']:[x+' is a function'].concat(P.fn.text(x))).forEach(function(l){P.typeLine(l)});
        else if(BUILTIN.has(x))P.typeLine(x+' is a shell builtin');
        else if((f=hashed(x,true)))P.typeLine(P.bourne.dash()?x+' is a tracked alias for '+f:x+' is hashed ('+f+')');
        else if((f=where(x)))P.typeLine(x+' is '+f);
        else{err(P.bashPre()+'command: '+x+': not found');bad=true}
      }
      else if(al)P.typeLine("alias "+x+"='"+al.to+"'");
      else if(fn||BUILTIN.has(x))P.typeLine(x);
      else if(x.indexOf('/')>=0&&P.find(x)&&P.find(x).type!=='d')P.typeLine(x);
      else if((f=hashed(x,true)||where(x)))P.typeLine(f);
      else bad=true;
    });
    if(bad&&!any)P.status(1);
    return;
  }
  var rest=(raw||'').replace(/^\s*\S+/,'').replace(/^(\s*-[pvV]+)*\s*(--\s+)?/,'').trim(); /* the rest of the line as typed, the name first */
  P.exec('\\'+P.fn.skip+rest); /* \name: no alias is looked for; P.fn.skip: nor a function */
});
cmd('which','/usr/bin','locate a command','which [-a] filename ...','prints the full path of each program that would run for the names given, searching the directories in PATH. aliases and shell builtins are not programs.',function(a,raw,w){
  /* debianutils 5.23's which, a dash script: getopts as (dash's "Illegal option" for any other), its usage named by $0; no names is status 1 */
  var bad=false,silent=false,i=0;
  for(;i<a.length&&/^-./.test(a[i]);i++){
    if(a[i]==='--'){i++;break}
    for(var j=1;j<a[i].length;j++){var c=a[i].charAt(j);
      if(c==='s')silent=true;
      else if(c!=='a'){err('Illegal option -'+c);P.typeLine('Usage: '+(/\//.test(w&&w[0]||'')?w[0]:'/usr/bin/which')+' [-as] args');P.queue(function(){P.status(2)});return}}
  }
  if(i>=a.length){P.status(1);return}
  a.slice(i).forEach(function(x){var f=where(x);if(f){if(!silent)P.typeLine(f)}else bad=true});
  if(bad)P.status(1);
});
var ENVRUN=[]; /* the shell depths env is running a program at: that program was started by env, not by a shell */
function envChild(me){var t=ENVRUN[ENVRUN.length-1];return t&&t.d===P.bourne.depth()&&t.c===me?t:null} /* this program is the one env started (no shell between): env's entry, {clear: env -i} */
/* bash -c (bash 5.2): the last command of the string, when it is a simple command that runs a program, is exec'd in place of the shell
   (execute_cmd.c: CMD_NO_FORK, after adjust_shell_level(-1)), so it has the SHLVL the bash was given; the last one inside a ( ) too.
   Not a pipeline, { }, !, a compound command, a command started with &, a builtin or a function. execLast(string): the string with
   EXECD, a command name nobody can type, before that command's name; null when there is none */
var EXECD='\uE0A1',KEYW=/^(if|then|else|elif|fi|while|until|for|do|done|case|esac|select|function|time|coproc|in|\{|\}|!|\[\[|\]\])$/;
function execLast(s){
  var seps=[],pipe=-1,depth=0,dq=false,i,c;
  for(i=0;i<s.length;i++){
    c=s.charAt(i);
    if(c==='\\'){i++;continue}
    if(c==="'"&&!dq){i=s.indexOf("'",i+1);if(i<0)return null;continue}
    if(c==='"'){dq=!dq;continue}
    if(c==='`'){for(i++;i<s.length&&s.charAt(i)!=='`';i++)if(s.charAt(i)==='\\')i++;continue}
    if(c==='('){depth++;continue}
    if(c===')'){depth--;continue}
    if(dq||depth)continue;
    if(c==='#'&&(!i||/[\s;&|(]/.test(s.charAt(i-1)))){var nl=s.indexOf('\n',i);if(nl<0)break;i=nl-1;continue}
    if(c===';'||c==='\n')seps.push([i,i+1,c]);
    else if(c==='&'&&s.charAt(i+1)==='&'||c==='|'&&s.charAt(i+1)==='|'){seps.push([i,i+2,c+c]);i++}
    else if(c==='&'&&!/[<>]/.test(s.charAt(i-1))&&s.charAt(i+1)!=='>')seps.push([i,i+1,'&']);
    else if(c==='|'&&s.charAt(i-1)!=='>')pipe=i;
  }
  if(dq||depth)return null;
  var k=seps.length,from;
  while(true){ /* the last command that is not empty: a ; or newline may end the string */
    from=k?seps[k-1][1]:0;
    var to=k<seps.length?seps[k][0]:s.length;
    if(s.slice(from,to).trim())break;
    if(!k||!/^[;\n]$/.test(seps[k-1][2]))return null;
    k--;
  }
  if(k<seps.length&&seps[k][2]==='&'||pipe>=from)return null;
  var seg=s.slice(from,k<seps.length?seps[k][0]:s.length),lead=seg.length-seg.replace(/^\s+/,'').length,body=seg.trim(),at=from+lead;
  if(body.charAt(0)==='('){
    if(body.charAt(1)==='('||body.charAt(body.length-1)!==')')return null;
    var inner=execLast(body.slice(1,-1));
    return inner===null?null:s.slice(0,at+1)+inner+s.slice(at+body.length-1);
  }
  var re=/(?:[^\s'"\\]|\\.|'[^']*'|"(?:[^"\\]|\\.)*")+/g,m,word=null,skip=false;
  while((m=re.exec(body))){
    var x=m[0];
    if(skip){skip=false;continue}
    if(/^\d*(<|>|>>|<<|&>|>&|<&|<>|>\|)$/.test(x)){skip=true;continue} /* a redirection, its file the next word */
    if(/^\d*(<|>|&>)/.test(x))continue;
    if(word===null&&/^[A-Za-z_]\w*\+?=/.test(x))continue; /* NAME=value before it */
    word=m;break;
  }
  if(!word)return null;
  var name=word[0];
  if(/['"\\$`]/.test(name)||KEYW.test(name)||BUILTIN.has(name)||name==='exec'||P.fn.has(name))return null;
  if(name.indexOf('/')>=0?!P.find(name):!P.has(P.paths,name))return null;
  var pos=at+word.index;
  return s.slice(0,pos)+EXECD+' '+s.slice(pos);
}
/* the order a program gets its environment in, which env and printenv keep. bash builds it from its hash tables (variables.c
   maybe_make_export_env; hashlib.c: FNV-1, the newest first in a bucket): the NAME=value words before the command (4 buckets), its
   exported variables (1024), its exported functions (512), then _ (put_command_name_into_env). dash's (var.c hashvar): 39 buckets by
   the first byte times 16 plus the sum of the name's bytes, a new one after the others in its bucket. A program env started gets env's
   own order */
function fnv(k){var v=2166136261;for(var i=0;i<k.length;i++){v=Math.imul(v,16777619)>>>0;v=(v^k.charCodeAt(i))>>>0}return v}
function buckets(K,h,newest){return K.map(function(k,i){return [k,h(k),newest?-i:i]}).sort(function(x,y){return x[1]-y[1]||x[2]-y[2]}).map(function(x){return x[0]})}
function envKeys(E,me){
  var K=Object.keys(E),ec=envChild(me);
  if(ec&&ec.order){var o=ec.order.filter(function(k){return P.has(E,k)});return o.concat(K.filter(function(k){return o.indexOf(k)<0}))}
  if(P.bourne.dash())return buckets(K,function(k){var n=k.charCodeAt(0)<<4;for(var i=0;i<k.length;i++)n+=k.charCodeAt(i);return n%39},false);
  var T=P.prefixed(),fn=function(k){return /^BASH_FUNC_.*%%$/.test(k)};
  var tmp=K.filter(function(k){return T.indexOf(k)>=0}),vars=K.filter(function(k){return k!=='_'&&!fn(k)&&T.indexOf(k)<0});
  return buckets(tmp,function(k){return fnv(k)&3},true).concat(buckets(vars,function(k){return fnv(k)&1023},true),
    buckets(K.filter(fn),function(k){return fnv(k.slice(10,-2))&511},true),K.indexOf('_')>=0?['_']:[]);
}
function shellVars(){ /* every variable that is set */
  var E=Object.assign(Object.create(null),{HOME:P.st.home,LOGNAME:P.st.user,USER:P.st.user}); /* no prototype: any name, __proto__ too */
  Object.keys(P.env).forEach(function(k){E[k]=P.env[k]});
  return E;
}
function envAll(){ /* the environment: the variables exported (or given for the one command), less what export -n took out of it */
  var E=shellVars();
  var NR=P.bashVars.refs();Object.keys(NR).forEach(function(k){if(NR[k]&&exported()[k]===true)E[k]=NR[k]}); /* declare -nx r=x: r=x */
  Object.keys(E).forEach(function(k){if(exported()[k]===false||!P.exportedVar(k))delete E[k]}); /* x=5 alone is not in env's list (real g7-eng/real/o6.out) */
  return E;
}
cmd('export','','set export attribute for shell variables','export [-fn] [name[=value] ...] or export -p',['marks each name for the environment of the commands run from now on, giving it the value after the = if there is one. with no name, lists what is exported.','',
  '-f   refer to shell functions; this shell has none, so it says so',
  '-n   remove the export property from each name',
  '-p   display a list of all exported variables and functions'],function(a,raw,w){
  var W=w.slice(1),fn=false,un=false,xbad=false;
  if(P.bourne.dash()){for(var o;W.length&&/^-./.test(W[0])&&W[0]!=='--';W.shift())for(var j=1;j<W[0].length;j++)if((o=W[0].charAt(j))!=='p'){P.failed(P.bashAt()+'export: Illegal option -'+o,2);P.queue(function(){P.status(2)});return} /* dash's export: -p only (var.c exportcmd, nextopt("p")); another is an error of a special builtin */
    if(W[0]==='--')W.shift()}
  else if(!P.bashOpts('export',W,'fnp','export [-fn] [name[=value] ...] or export -p',function(c){if(c==='f')fn=true;else if(c==='n')un=true}))return; /* bash's export.def: -f, -n and -p, then names */
  if(!W.length&&fn){P.fn.names().filter(P.fn.exported).forEach(function(n){lines(P.fn.text(n).concat(['declare -fx '+n]))});return} /* the exported functions, and how to export them */
  if(!W.length){var E=envAll();lines(Object.keys(E).sort().map(function(k){return 'declare -x '+k+'="'+E[k]+'"'}));return}
  W.forEach(function(x){
    var m=x.match(/^([A-Za-z_]\w*)(?:\+?=[\s\S]*)?$/);
    if(!m){err(P.bashPre()+"export: `"+x+"': not a valid identifier");return}
    if(fn){if(!P.fn.export(m[1],!un))err(P.bashAt()+'export: '+m[1]+': not a function');return} /* export -f: BASH_FUNC_name%% for each bash it starts */
    var en=P.bashVars.xref(m[1],'export');
    if(en===null){if(x!==m[1]){P.bashVars.asg(x);xbad=true}return} /* a circle of namerefs: xref's two warnings; with a value the assignment's third, and status 1 (real trixie bash 5.2.37, g3-eng/real/c6.out, c7.out) */
    exported()[en]=!un;if(un)delete XU[en];else XU[en]=true;P.bashVars.asg(x); /* through a nameref: the variable it names (real trixie bash 5.2.37, g3-eng/real/c1.out, c6.out) */
  });
  if(xbad)P.status(1);
});
/* PWD: the directory cd went to, or what was assigned to it since (bash's and dash's cd set it, unset or not) */
var PWDO=null;
function pwdVar(){Object.defineProperty(P.env,'PWD',{get:function(){return PWDO!==null?PWDO:P.st.cwd},set:function(v){v=String(v);PWDO=v===P.st.cwd?null:v},enumerable:true,configurable:true})}
D.pwd=pwdVar; /* the login shell's, for fs.js */
function pwd(){ /* a shell starting sets PWD: the one it was given if that is the directory it is in (bash's set_working_directory, dash's getpwd) */
  var d=Object.getOwnPropertyDescriptor(P.env,'PWD'),v=d&&String(d.get?d.get():d.value);
  if(d&&v!==P.st.cwd&&(v.charAt(0)!=='/'||P.find(v,true)!==P.find(P.st.cwd,true)))v=null;
  pwdVar();PWDO=null;if(v!=null)P.env.PWD=v;
}
function level(){P.env.SHLVL=String((parseInt(P.env.SHLVL,10)||0)+1);exported().SHLVL=true} /* a bash starting: its SHLVL is one more than it was given, exported (variables.c's adjust_shell_level) */
var XU=Object.create(null),RO=Object.create(null); /* the names export, declare -x or readonly gave the attribute, which declare -p shows even before they have a value */
var EXP=null; /* the exported names, which declare -p shows with -x: the ones the session started with, and export's */
function unexported(K){return K.filter(function(k){return !exported()[k]&&!/^(PWD|HOME|USER|LOGNAME)$/.test(k)})} /* those a new shell does not get */
P.exportedVar=function(k){return !unexported([k]).length||P.prefixed().indexOf(k)>=0}; /* for the shell's procVars */
P.assigned=function(k){if(SETO.allexport&&exported()[k]!==true)exported()[k]=true}; /* set -a: each name given a value is exported (bash's and dash's allexport) */
function exported(){if(!EXP){EXP=Object.create(null);Object.keys(P.env).concat(['HOME','LOGNAME','USER','TERM','SHELL','LANG','MAIL','INFOCOM_PATH']).forEach(function(k){EXP[k]=true})}return EXP}
function declared(n){ /* declare -p's line for n, or null when it is not set */
  var V=P.bashVars,k=V.kind(n),v=V.value(n);
  if(k===null&&v===null){var g=(RO[n]?'r':'')+(XU[n]&&exported()[n]?'x':'');return g?'declare -'+g+' '+n:null} /* k '': a local with no value yet; export z: declare -x z (real trixie bash 5.2.37, g3-eng/real/c7.out, c6.out) */
  var f=(k||'')+(RO[n]?'r':'')+(exported()[n]&&!/[aA]/.test(k||'')?'x':''); /* bash's order (setattr.def's var_attribute_string): a A i n, r, then x */
  return 'declare '+(f?'-'+f:'--')+' '+n+(v===null?'':'='+v);
}
function assigns(name,w,decl,int){ /* declare, typeset and readonly: name=value, name=( ... ), name[i]=value each; -a and -A make arrays, -i (int true) and +i (false)
                                        make it an integer or not, before its value is set. false when one went wrong */
  var ok=true,V=P.bashVars;
  w.forEach(function(x){
    var m=x.match(/^([A-Za-z_]\w*)(\[[^\]]*\])?(\+?=[\s\S]*)?$/);
    if(!m||m[2]&&m[3]===undefined){err(P.bashPre()+name+": `"+x+"': not a valid identifier");ok=false;return}
    if(decl&&!V.make(m[1],decl==='A')){err(P.bashPre()+name+': '+m[1]+': cannot convert '+(decl==='A'?'indexed to associative':'associative to indexed')+' array');ok=false;return}
    if(int!==undefined)V.int(m[1],int);
    if(m[3]!==undefined&&name!=='readonly'&&/n/.test(V.kind(m[1])||'')&&V.xref(m[1])===null)return; /* declare c1=5 on a circle of namerefs: xref's two warnings, status 0 (real g3-eng/real/c7.out) */
    if(m[3]!==undefined&&V.asg(x,decl)===false)ok=false;
    if(m[3]===undefined&&m[1]==='PATH'&&(name==='declare'||name==='typeset')&&P.pathAssigned)P.pathAssigned(); /* declare PATH with no value empties the command hash table, as an assignment does (real trixie bash 5.2.37) */
  });
  return ok;
}
function namerefs(name,W,off){ /* declare -n, typeset -n, local -n: each name made a nameref to the name after its = (none: one to be given later); +n: a variable again, keeping the name as its value (real trixie bash 5.2.37) */
  var ok=true;
  W.forEach(function(x){
    var m=/^([A-Za-z_]\w*)(?:=([\s\S]*))?$/.exec(x);
    if(!m){err(P.bashAt()+name+": `"+x+"': not a valid identifier");ok=false;return}
    if(off){P.bashVars.nameref(m[1],false);if(m[2]!==undefined&&P.bashVars.asg(x)===false)ok=false;return}
    if(m[2]===undefined&&/n/.test(P.bashVars.kind(m[1])||''))return;
    var t=m[2]===undefined?'':m[2];
    if(t!==''&&!/^[A-Za-z_]\w*(\[[^\]]*\])?$/.test(t)){err(P.bashAt()+name+": `"+t+"': invalid variable name for name reference");ok=false;return}
    if(t===m[1]){err(P.bashAt()+name+': '+m[1]+': nameref variable self references not allowed');ok=false;return}
    P.bashVars.nameref(m[1],t);
  });
  return ok;
}
cmd(['declare','typeset'],'','set variable values and attributes','declare [-aAfFgiIlnrtux] [name[=value] ...] or declare -p [name ...]','gives each name the value after its =; -a makes an indexed array, -A an associative one, and name=( ... ) gives an array its elements. -p shows each name as a declare command; with no name, lists the variables. -i makes each name an integer: whatever it is set to is worked out as arithmetic first, and += adds; +i takes that away. the other attributes are not kept here.',function(a,raw,w){
  var o='',off='',args=[],help=false;
  w.slice(1).forEach(function(x){if(help)return;if(!args.length&&x==='--help'){help=true;return}if(!args.length&&/^[-+][A-Za-z]+$/.test(x)){if(x.charAt(0)==='-')o+=x.slice(1);else off+=x.slice(1)}else args.push(x)});
  var bo=w[0]==='declare'&&/[^aAfFgiIlnrtuxp]/.exec(o);if(bo){err(P.bashAt()+'declare: -'+bo[0]+': invalid option');err('declare: usage: declare [-aAfFgiIlnrtux] [name[=value] ...] or declare -p [-aAfFilnrtux] [name ...]');P.queue(function(){P.status(2)});return} /* real trixie: declare -Z */
  if(help&&P.bashHelpOpt(w[0],'--help'))return; /* --help among the options, after any bad one (real trixie: declare -i --help, declare -Z --help) */
  var int=o.indexOf('i')>=0?true:off.indexOf('i')>=0?false:undefined;
  var decl=o.indexOf('A')>=0?'A':o.indexOf('a')>=0?'a':null,E=shellVars(); /* its lists: every variable, exported or not */
  if(/[fF]/.test(o)){ /* -f: each function (or those named) as bash prints it; -F: just the names. A name that is no function: status 1, nothing said */
    var only=o.indexOf('F')>=0,fb=false;
    (args.length?args:P.fn.names()).forEach(function(n){if(!P.fn.has(n)){fb=true;return}if(only)P.typeLine(args.length?n:'declare -f'+(P.fn.exported(n)?'x':'')+' '+n);else lines(P.fn.text(n))});
    if(fb)P.status(1);
    return;
  }
  if(o.indexOf('p')>=0){
    var bad=false;
    (args.length?args:Object.keys(E).concat(P.bashVars.names(),Object.keys(P.bashVars.refs())).filter(function(k,i,L){return L.indexOf(k)===i&&(o.indexOf('n')<0||/n/.test(P.bashVars.kind(k)||''))}).sort()).forEach(function(n){var t=declared(n);if(t===null){err(P.bashPre()+w[0]+': '+n+': not found');bad=true}else P.typeLine(t)});
    if(bad)P.status(1);
    return;
  }
  if(!args.length&&/n/.test(o)){Object.keys(P.bashVars.refs()).sort().forEach(function(n){P.typeLine(declared(n))});return} /* declare -n: the namerefs, as declare -p shows them (real trixie bash 5.2.37, g3-eng/real/c2.out) */
  if(!args.length&&int){P.bashVars.ints().sort().forEach(function(n){var t=declared(n);if(t!==null)P.typeLine(t)});return} /* declare -i: the integers, as declare -p shows them */
  if(!args.length){
    var arr=P.bashVars.names(),NR=P.bashVars.refs();Object.keys(NR).forEach(function(k){if(NR[k])E[k]=NR[k]}); /* a nameref that names one: name=that (real g3-eng/real/c2.out) */
    lines(Object.keys(E).concat(arr).filter(function(k,i,L){return L.indexOf(k)===i}).sort().filter(function(k){return arr.indexOf(k)<0||P.bashVars.value(k)!==null}).map(function(k){return k+'='+(arr.indexOf(k)>=0?P.bashVars.value(k):E[k])}));
    return;
  }
  if(/n/.test(o+off)){if(!namerefs(w[0],args,off.indexOf('n')>=0&&o.indexOf('n')<0))P.status(1);if(o.indexOf('x')>=0&&o.indexOf('n')>=0)args.forEach(function(x){var n=x.split('=')[0];if(/n/.test(P.bashVars.kind(n)||''))exported()[n]=XU[n]=true});return} /* declare -nx r=x: r itself exported, its value the name it holds (real g7-eng/real/n1.out) */
  if(!assigns(w[0],args,decl,int))P.status(1);
  if(/[xr]/.test(o)||/x/.test(off))varAttrs(args,o.indexOf('x')>=0?true:off.indexOf('x')>=0?false:undefined,o.indexOf('r')>=0); /* declare -x name[=v] exports it, +x no longer; -r marks it readonly (real g3-eng/real/c6.out, c7.out) */
});
function varAttrs(W,x,r){W.forEach(function(a){var m=/^([A-Za-z_]\w*)(?:\[[^\]]*\])?(?:\+?=[\s\S]*)?$/.exec(a);if(!m)return;var en=qref(m[1]);if(en===null)return;
  if(x!==undefined){exported()[en]=x;if(x)XU[en]=true;else delete XU[en]}if(r)RO[en]=true})} /* export's and readonly's attributes, given through a nameref to the variable it names */
function qref(n){var R=P.bashVars.refs(),seen=Object.create(null);while(R[n]&&!seen[n]){seen[n]=1;n=R[n]}return seen[n]?null:/\[/.test(n)?null:n} /* the name a nameref stands for, without bash's warnings; null for a circle (or an element) */
cmd('readonly','','mark shell variables as unchangeable','readonly [-aAf] [name[=value] ...] or readonly -p','gives each name the value after its =; that it may not be changed is not kept here.',function(a,raw,w){
  var W=w.slice(1);if(!P.bourne.dash()&&!P.bashOpts('readonly',W,'aAfp','readonly [-aAf] [name[=value] ...] or readonly -p'))return; /* readonly.def's options: --help, a bad letter (real trixie: readonly -p --help, readonly -Z) */
  var RW=W.filter(function(x){return x.charAt(0)!=='-'});if(!assigns('readonly',RW,null))P.status(1);
  varAttrs(RW,undefined,true); /* declare -p shows it with -r (real g3-eng/real/c6.out) */
});
cmd('local','','define local variables','local [option] name[=value] ...','makes each name a variable of the shell function running, giving it the value after its =; the one it had before comes back when the function returns. with no name, lists them.',function(a,raw,w){
  if(!P.fn.depth()){if(P.bourne.dash()){err(P.bashAt()+'local: not in a function');P.status(2);return}err(P.bashAt()+'local: can only be used in a function');return}
  for(var li=1;li<w.length&&/^[-+]./.test(w[li])&&w[li]!=='--';li++)if(P.bashHelpOpt('local',w[li]))return; /* --help among its options (real trixie: local -i --help in a function) */
  var W=w.slice(1).filter(function(x){return !/^[-+][A-Za-z]+$/.test(x)});
  if(!W.length){if(!P.bourne.dash())P.fn.locals().forEach(function(n){var t=declared(n);P.typeLine(t===null?'declare -- '+n:t)});return} /* bash: the function's own, as declare -p shows them */
  W.forEach(function(x){var m=/^([A-Za-z_]\w*)(\[[^\]]*\])?(\+?=|$)/.exec(x);if(m)P.fn.local(m[1])});
  if(!P.bourne.dash()&&w.slice(1).some(function(x){return /^-[A-Za-z]*n/.test(x)})){if(!namerefs('local',W))P.status(1);return}
  if(!assigns('local',W,null))P.status(1);
});
/* bash's printf builtin (printf.def): the format's backslash escapes, %s %b %q %c %d %i %o %u %x %X %e %f %g and %%, with flags, widths and
   precisions (* takes them from the words), the format again for words left over, and -v name to set a variable instead */
function pfByte(n){return n<128?String.fromCharCode(n):String.fromCharCode(0xF700+n)} /* a byte an escape made, kept apart from text until it is written */
function pfOut(s,toBytes){ /* printf's output: to a pipe or a file, its bytes (text as UTF-8, escapes' bytes as they are); on the glass, those bytes read as UTF-8, a byte that makes no character as the terminal's replacement */
  if(!/[\uF780-\uF7FF]/.test(s))return s;
  var b='';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);b+=c>=0xF780&&c<=0xF7FF?String.fromCharCode(c-0xF700):unescape(encodeURIComponent(s.charAt(i)))}
  if(toBytes)return b;
  return b.replace(/[\xC2-\xDF][\x80-\xBF]|[\xE0-\xEF][\x80-\xBF]{2}|[\xF0-\xF4][\x80-\xBF]{3}|[\x80-\xFF]/g,function(q){if(q.length===1)return '\ufffd';try{return decodeURIComponent(escape(q))}catch(e){return '\ufffd'.repeat(q.length)}});
}
var PFESC={a:'\x07',b:'\b',e:'\x1b',E:'\x1b',f:'\f',n:'\n',r:'\r',t:'\t',v:'\v','\\':'\\','"':'"',"'":"'",'?':'?'};
function pfEsc(s,b){ /* the escapes of a format, or of a %b word (b), where \0nnn is octal and \c ends all output: {s, stop} */
  var o='',m;
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i),n=s.charAt(i+1);
    if(c!=='\\'||i+1>=s.length){o+=c;continue}
    if(b&&n==='c')return {s:o,stop:true};
    if((m=(b?/^0([0-7]{0,3})/:/^([0-7]{1,3})/).exec(s.slice(i+1)))){o+=pfByte(parseInt(m[1]||'0',8)&255);i+=m[0].length;continue}
    if((m=/^x([0-9a-fA-F]{1,2})/.exec(s.slice(i+1)))){o+=pfByte(parseInt(m[1],16));i+=m[0].length;continue}
    if((m=/^(u[0-9a-fA-F]{1,4}|U[0-9a-fA-F]{1,8})/.exec(s.slice(i+1)))){ /* past U+10FFFF bash still writes UTF-8 bytes up to 0x7FFFFFFF, which the terminal shows as no character; past that, nothing */
      var u=parseInt(m[1].slice(1),16);o+=u<=0x10ffff?String.fromCodePoint(u):u<=0x7fffffff?'\ufffd':'';i+=m[0].length;continue}
    if(P.has(PFESC,n)&&(!b||(n!=='"'&&n!=="'"&&n!=='?'))){o+=PFESC[n];i++;continue}
    o+=c;
  }
  return {s:o,stop:false};
}
var INTMAX=2147483647,PFCAP=1<<24; /* widths and precisions are kept to 16 MB of padding: bash would write up to 2 GB */
function pfBig(x){ /* a decimal word of 1e21 or more as bash's long double holds it (x86's 64-bit mantissa, rounded to even), as a BigInt
  integer, or null for a smaller one: its printf gives every digit of it, where JavaScript's toFixed turns to an exponent */
  var m=/^\s*[-+]?(\d*)\.?(\d*)(?:[eE]([-+]?\d+))?/.exec(x||''),N,E,num,den,k,q,r,one=BigInt(1),two=BigInt(2);
  if(!m||!(m[1]+m[2])||(E=Number(m[3]||0)-m[2].length)>5000)return null;
  N=BigInt(m[1]+m[2]);if(N===BigInt(0)||m[1].replace(/^0+/,'').length+Number(m[3]||0)<22)return null;
  num=E>=0?N*BigInt(10)**BigInt(E):N;den=E>=0?one:BigInt(10)**BigInt(-E);
  k=Math.max(0,(num/den).toString(2).length-64);q=num/(den<<BigInt(k));r=num-q*(den<<BigInt(k));
  if(r*two>den<<BigInt(k)||r*two===den<<BigInt(k)&&q%two===one)q++;
  return q<<BigInt(k);
}
function pfQuote(x){ /* %q: bash's sh_backslash_quote, or $'...' for a word with a control character in it */
  if(x==='')return "''";
  if(/[\x00-\x1f\x7f]/.test(x))return "$'"+x.replace(/[\\']/g,'\\$&').replace(/[\x00-\x1f\x7f]/g,function(c){var k={'\x07':'a','\b':'b','\x1b':'E','\f':'f','\n':'n','\r':'r','\t':'t','\v':'v'}[c];return '\\'+(k||('00'+c.charCodeAt(0).toString(8)).slice(-3))})+"'";
  return x.replace(/[ \t'"\\|&;()<>!{}*\[?\]^$`,]|^[~#]/g,'\\$&');
}
cmd('printf','','formats and prints ARGUMENTS under control of the FORMAT','printf [-v var] format [arguments]',
  'prints its arguments as the format says: %s a string, %d a number, %x hex, %o octal, %c a character, %b a string with backslash escapes, %q quoted for the shell, %% a %; widths and precisions as in C. the format is used again while arguments are left. -v var puts the output in var.',
  function(a,raw,w){
    var W=w.slice(1),to=null,at=P.bashVars.at();
    function usage(){err('printf: usage: printf [-v var] format [arguments]');P.queue(function(){P.status(2)})}
    if(W[0]==='-v'){if(W.length<2){err(at+'printf: -v: option requires an argument');usage();return}to=W[1];W=W.slice(2)}
    if(W[0]==='--')W=W.slice(1);
    if(!W.length){usage();return}
    var F=W[0],A=W.slice(1),k=0,out='',bad=false,stop=false,warned=false,vbad=false;
    function arg(){return k<A.length?A[k++]:undefined}
    function star(){ /* a * width or precision: bash holds it to an int, warning (with the word after it, as bash 5.2 does) */
      var v=Number(num(arg()));
      if(Math.abs(v)>INTMAX){if(k<A.length){err(at+'printf: warning: '+A[k]+': Numerical result out of range');warned=true}v=v<0?-INTMAX:INTMAX} /* only a warning: the status stays 0 */
      return v;
    }
    function num(x,conv){ /* an integer word: 'c is its character's code; 0x and 0 prefixes; a word that is not all number is an error, with the part that was */
      if(x===undefined||x==='')return BigInt(0);
      if(/^['"]/.test(x))return BigInt(x.length>1?x.codePointAt(1):0);
      var m=/^\s*([-+]?)(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9][0-9]*)/.exec(x),v=BigInt(0);
      if(m){var d=m[2];v=/^0[xX]/.test(d)?BigInt(d):/^0./.test(d)?BigInt('0o'+d.slice(1)):BigInt(d);if(m[1]==='-')v=-v}
      if(!m||m[0].length<x.length)badNum(x);
      return v;
    }
    function badNum(x){flush();err(at+'printf: '+x+': invalid number');bad=true}
    function flo(x){
      if(x===undefined||x==='')return 0;
      if(/^['"]/.test(x))return x.length>1?x.codePointAt(1):0;
      var m=/^\s*[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?|^\s*[-+]?(inf|nan)/i.exec(x),v=m?parseFloat(m[0]):0;
      if(!m||m[0].length<x.length)badNum(x);
      return v;
    }
    function flush(){ /* what it has made so far goes out before an error: bash writes as it goes */
      if(to!==null||!out)return;
      var bin=/[\uF780-\uF7FF\u0001-\u0005]/.test(out),o2=pfOut(out,P.piped()); /* \001 to \005 are bytes it wrote, not the glass's marks: down a pipe as they are; a terminal shows nothing for them */
      if(!P.piped())o2=o2.replace(/[\u0001-\u0005]/g,'');
      var L=o2.split('\n'),last=L.pop();if(last)L.push(last);L.open=!!last;if(bin&&P.piped())L.raw=true;lines(L);out='';
    }
    function pad(s,fl,wd){if(wd===null||s.length>=wd)return s;return fl.indexOf('-')>=0?s+' '.repeat(wd-s.length):' '.repeat(wd-s.length)+s}
    function strOut(s,fl,wd,pr){return pad(pr!==null?s.slice(0,pr):s,fl,wd)}
    function intOut(v,c,fl,wd,pr){
      var neg=false,s;
      if(c==='d'||c==='i'){neg=v<BigInt(0);s=(neg?-v:v).toString()}
      else{s=BigInt.asUintN(64,v).toString(c==='o'?8:c==='u'?10:16);if(c==='X')s=s.toUpperCase()}
      if(pr!==null){if(!pr&&v===BigInt(0))s='';s=s.padStart(pr,'0')}
      var pre='';
      if(fl.indexOf('#')>=0){if(c==='o'&&s.charAt(0)!=='0')s='0'+s;else if((c==='x'||c==='X')&&v!==BigInt(0))pre=c==='x'?'0x':'0X'}
      if(c==='d'||c==='i')pre=neg?'-':fl.indexOf('+')>=0?'+':fl.indexOf(' ')>=0?' ':'';
      if(fl.indexOf('0')>=0&&fl.indexOf('-')<0&&pr===null&&wd!==null)return pre+s.padStart(wd-pre.length,'0');
      return pad(pre+s,fl,wd);
    }
    function floOut(v,c,fl,wd,pr,x){
      var p=pr===null?6:pr,lc=c.toLowerCase(),s,B=isFinite(v)&&Math.abs(v)>=1e21?pfBig(x):null,D=B===null?'':B.toString();
      function ex(t){return t.replace(/e([+-])(\d)$/,'e$10$2')}
      function fix(n){return B!==null?D+(n?'.'+'0'.repeat(n):''):n>100?fix(100)+'0'.repeat(n-100):Math.abs(v).toFixed(n)} /* JavaScript stops at 100 digits; the rest are taken as zeros */
      function expo(n){
        if(B===null)return n>100?expo(100).replace('e','0'.repeat(n-100)+'e'):ex(Math.abs(v).toExponential(n));
        var d=BigInt(D.slice(0,n+1)||'0'),rest=D.slice(n+1),X=D.length-1; /* the exact digits, rounded to n after the point, half to even */
        if(rest&&(rest>'5'+'0'.repeat(rest.length-1)||rest==='5'+'0'.repeat(rest.length-1)&&d%BigInt(2)===BigInt(1)))d++;
        var t=d.toString();if(t.length>n+1){t=t.slice(0,n+1);X++}
        return t.charAt(0)+(n?'.'+t.slice(1).padEnd(n,'0'):'')+'e+'+X;
      }
      if(!isFinite(v))s=isNaN(v)?'nan':(v<0?'-':'')+'inf';
      else if(lc==='f')s=fix(p);
      else if(lc==='e')s=expo(p);
      else{
        var P0=p||1,X=v?Math.floor(Math.log10(Math.abs(v))):0;
        if(v&&Number(expo(Math.min(P0-1,100)).split('e')[1])!==X)X++;
        s=P0>X&&X>=-4?fix(Math.max(0,P0-1-X)):expo(P0-1);
        if(fl.indexOf('#')<0)s=s.replace(/(\.\d*?)0+(e|$)/,'$1$2').replace(/\.(e|$)/,'$1'); /* only zeros after the point go */
      }
      if(fl.indexOf('#')>=0&&isFinite(v)&&s.indexOf('.')<0)s=s.replace(/e|$/,'.$&'); /* # keeps the point */
      if(c!==lc)s=s.toUpperCase();
      var pre=v<0||Object.is(v,-0)?'-':fl.indexOf('+')>=0?'+':fl.indexOf(' ')>=0?' ':'';
      if(fl.indexOf('0')>=0&&fl.indexOf('-')<0&&wd!==null&&isFinite(v))return pre+s.padStart(wd-pre.length,'0');
      return pad(pre+s,fl,wd);
    }
    var T=[]; /* the format read once: {s: text}, a conversion {fl, wd, pr, cv} as written, or {bad: one with no format character}, the last */
    for(var i=0;i<F.length;i++){
      var c=F.charAt(i);
      if(c==='\\'){var e=/^\\(0[0-7]{0,3}|[0-7]{1,3}|x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{1,4}|U[0-9a-fA-F]{1,8}|.)?/.exec(F.slice(i))[0];c=pfEsc(e,false).s;i+=e.length-1}
      else if(c==='%'){
        var m=/^%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?[hjlLtz]*([\s\S])?/.exec(F.slice(i)),cv=m[4]; /* C's length modifiers are passed over */
        if(!cv){T.push({bad:"`"+F.slice(i)+"': missing format character"});break}
        if(!/[sbqcdiouxXeEfFgG%]/.test(cv)){T.push({bad:"`"+cv+"': invalid format character"});break}
        i+=m[0].length-1;
        if(cv!=='%'){T.push({fl:m[1],wd:m[2]===undefined?null:m[2],pr:m[3]===undefined?null:m[3],cv:cv});continue}
      }
      if(T.length&&T[T.length-1].s!==undefined)T[T.length-1].s+=c;else T.push({s:c});
    }
    do{
      var took=false;
      for(var j=0;j<T.length&&!stop;j++){
        var tk=T[j];
        if(tk.s!==undefined){out+=tk.s;continue}
        if(tk.bad!==undefined){flush();err(at+'printf: '+tk.bad);P.queue(function(){P.status(1)});stop=true;bad=null;break}
        var fl=tk.fl,wd=tk.wd,pr=tk.pr;cv=tk.cv;
        if(wd==='*'){took=true;wd=star();if(wd<0){fl+='-';wd=-wd}}else if(wd!==null)wd=+wd;
        if(pr==='*'){took=true;pr=star();if(pr<0)pr=null}else if(pr!==null)pr=+pr||0;
        var x=arg();if(x!==undefined)took=true;
        if(wd>INTMAX||pr>INTMAX)continue; /* C's printf refuses a width or precision past INT_MAX, and bash writes nothing for it */
        if(wd>PFCAP)wd=PFCAP;if(pr>PFCAP&&!/[sbq]/.test(cv))pr=PFCAP;
        var sx=x===undefined?'':x;
        if(cv==='s')out+=strOut(sx,fl,wd,pr);
        else if(cv==='b'){var r=pfEsc(sx,true);out+=strOut(r.s,fl,wd,pr);if(r.stop)stop=true}
        else if(cv==='q')out+=strOut(pfQuote(sx),fl,wd,pr);
        else if(cv==='c')out+=pad(sx.charAt(0),fl,wd);
        else if(/[diouxX]/.test(cv))out+=intOut(num(x),cv,fl,wd,pr);
        else out+=floOut(flo(x),cv,fl,wd,pr,x);
      }
    }while(!stop&&took&&k<A.length);
    if(to!==null){out=pfOut(out,true);if(!P.bashVars.asg(to+'='+out)){err(at+'printf: `'+to+"': not a valid identifier");vbad=true;P.queue(function(){P.status(2)})}}
    else flush();
    if(bad)P.queue(function(){P.status(1)});
    else if(warned&&!vbad)P.queue(function(){P.status(0)}); /* the warning's red line set it to 1 */
  });
cmd('unset','','unset values and attributes of shell variables and functions','unset [-f] [-v] [-n] [name ...]','removes each variable named, or one element of an array: unset \'x[1]\'.',function(a,raw,w){
  var bad=false,dash=P.bourne.dash(),ui=1;
  if(!dash)for(;ui<w.length&&/^-./.test(w[ui]);ui++){ /* bash: the options before the first name, up to -- (internal_getopt) */
    if(w[ui]==='--'){ui++;break}
    if(P.bashHelpOpt('unset',w[ui]))return; /* real trixie: unset -f --help */
    var uc=/[^fvn]/.exec(w[ui].slice(1));if(uc){err(P.bashAt()+'unset: -'+uc[0]+': invalid option');err('unset: usage: unset [-f] [-v] [-n] [name ...]');P.queue(function(){P.status(2)});return} /* real trixie: unset -Z */
  }
  var fl=(dash?w.slice(1).filter(function(x){return /^-[fvn]+$/.test(x)}):w.slice(1,ui)).join(''); /* -f: functions; none: a variable, else (bash) the function of that name */
  var stop=false;
  (dash?w.slice(1).filter(function(x){return !/^-[fvn]+$/.test(x)}):w.slice(ui)).forEach(function(k){
    if(stop)return;
    if(/f/.test(fl)){P.fn.unset(k);return}
    if(dash&&!/^[A-Za-z_]\w*$/.test(k)){stop=true;P.failed(P.bashAt()+'unset: '+k+': bad variable name',2);if(!P.subExit(['2'])&&P.inScript())P.loop('exit');P.queue(function(){P.status(2)});return} /* dash's unsetvar: a name that is no variable name is sh_error's, status 2, which ends a script and the line (real trixie dash 0.5.12) */
    if(!/v/.test(fl)&&!P.bourne.dash()&&P.fn.has(k)&&P.bashVars.value(k)===null&&!P.bashVars.kind(k)){P.fn.unset(k);return}
    if(!dash&&!/v/.test(fl)&&!/^[A-Za-z_]\w*(\[[^\]]*\])?$/.test(k))return; /* bash: a name that is no identifier is taken for a function's, silently, unless -v (real trixie: unset 1abc, unset x --help: status 0; unset -v 1abc: not a valid identifier) */
    if(!dash&&/n/.test(fl)&&/n/.test(P.bashVars.kind(k)||'')){P.bashVars.nameref(k,null);return} /* unset -n: the nameref itself */
    var ux=qref(k);if(ux)delete XU[ux];
    if(!P.bashVars.unset(k)){err(P.bashPre()+"unset: `"+k+"': not a valid identifier");bad=true}});
  if(bad&&!stop)P.status(1);
});
cmd('env','/usr/bin','run a program in a modified environment','env [OPTION]... [-] [NAME=VALUE]... [COMMAND [ARG]...]',['sets each NAME to VALUE in the environment and runs COMMAND. with no command, prints the resulting environment, one NAME=value to a line.','',
  '-i, --ignore-environment   start with an empty environment',
  '-u, --unset=NAME   remove variable from the environment'],function(a,raw,w){
  /* coreutils' env: its options stop at the first word that is none (getopt's +), then NAME=VALUE words, then the program, which it
     execs: a program file, not a builtin of the shell (127 if there is none) */
  var W=w.slice(1),clear=false,un=[],set=[],i=0;
  for(;i<W.length;i++){
    var x=W[i],m;
    if(x==='-'||x==='-i'||x==='--ignore-environment'){clear=true;continue}
    if(x==='--'){i++;break}
    if(x==='-u'||x==='--unset'){if(i+1>=W.length){P.tryHelp('env',x==='-u'?"option requires an argument -- 'u'":"option '--unset' requires an argument",125);return}un.push(W[++i]);continue}
    if((m=/^(?:-u(.+)|--unset=([\s\S]*))$/.exec(x))){un.push(m[1]!==undefined?m[1]:m[2]);continue}
    if(/^--./.test(x)){P.tryHelp('env',"unrecognized option '"+x+"'",125);return}
    if(/^-./.test(x)){P.tryHelp('env',"invalid option -- '"+x.charAt(1)+"'",125);return}
    break;
  }
  var no=un.filter(function(k){return !k||k.indexOf('=')>=0})[0]; /* unsetenv's EINVAL */
  if(no!==undefined){err('env: cannot unset '+lq(no)+': Invalid argument');P.queue(function(){P.status(125)});return}
  for(;i<W.length&&/^[^=]+=/.test(W[i]);i++)set.push(W[i]);
  var E=clear?Object.create(null):envAll();
  if(!clear&&!P.bourne.dash()&&!envChild('env'))E._='/usr/bin/env'; /* bash puts the program's path in $_ of what it runs; dash does not, nor env itself */
  if(!clear)P.fn.env().forEach(function(r){if(!P.has(E,r[0]))E[r[0]]=r[1]}); /* export -f's functions, BASH_FUNC_name%% */
  var K=clear?[]:envKeys(E,'env'); /* the order it got them in; unsetenv takes one out, setenv changes one where it is or adds it at the end */
  un.forEach(function(k){delete E[k];K=K.filter(function(x){return x!==k})});
  set.forEach(function(x){var k=x.slice(0,x.indexOf('='));if(!P.has(E,k))K.push(k);E[k]=x.slice(k.length+1)});
  if(i>=W.length){lines(K.map(function(k){return k+'='+E[k]}).join('\n').split('\n'));return}
  P.fn.env().forEach(function(r){if(E[r[0]]===r[1])delete E[r[0]]}); /* the functions go to the program as the shell's own */
  var c=W[i],at=c.indexOf('/')>=0?P.find(c):null;
  if(c.indexOf('/')>=0?!at||at.type==='d':!P.has(P.paths,c)){err("env: '"+c+"': No such file or directory");P.queue(function(){P.status(127)});return}
  var keep=Object.assign(Object.create(null),P.env),pwd0=Object.getOwnPropertyDescriptor(P.env,'PWD'),q=function(s){return "'"+s.replace(/'/g,"'\\''")+"'"};
  Object.keys(P.env).forEach(function(k){if(!P.has(E,k))delete P.env[k]});
  Object.keys(E).forEach(function(k){P.env[k]=E[k]});
  var X=exported(),gone=['HOME','LOGNAME','USER'].filter(function(k){return !P.has(E,k)}),was=gone.map(function(k){return X[k]});
  gone.forEach(function(k){X[k]=false}); /* those the session sets itself are left out of the program's environment as export -n leaves them out */
  var ek=Object.keys(E),wasE=ek.map(function(k){return X[k]});ek.forEach(function(k){X[k]=true}); /* and what it gives the program is in its environment: a shell it starts has them */
  var own=P.ownEnv(true); /* HOME, USER and LOGNAME too: a shell it runs expands what it got, not the session's own */
  var d=P.bourne.depth();ENVRUN.push({d:d,c:W[i].replace(/^.*\//,''),clear:clear,order:K});
  P.exec(W.slice(i).map(q).join(' '));
  P.queue(function(){ENVRUN.pop();
    function back(){Object.keys(P.env).forEach(function(k){delete P.env[k]});if(pwd0)Object.defineProperty(P.env,'PWD',pwd0);Object.assign(P.env,keep);gone.forEach(function(k,j){X[k]=was[j]});ek.forEach(function(k,j){if(wasE[j]===undefined)delete X[k];else X[k]=wasE[j]});P.ownEnv(own)} /* the program's environment was its own */
    if(!P.bourne.later(d,keep,back))back(); /* a shell it started at the terminal has it until it ends */
  },true);
});
cmd('printenv','/usr/bin','print all or part of environment','printenv [OPTION]... [VARIABLE]...',['prints the values of the specified environment VARIABLE(s). if no VARIABLE is specified, prints name and value pairs for them all.','',
  '-0, --null   end each output line with NUL, not newline','',
  'exit status: 0 if all variables specified were found, 1 if at least one was not, 2 if a write error occurred.'],function(a,raw,w){
  var g=gopts('printenv',w.slice(1),'0',['null'],'');
  if(!g)return P.queue(function(){P.status(2)});
  var E=envAll();if(!P.bourne.dash()&&!envChild('printenv'))E._='/usr/bin/printenv';P.fn.env().forEach(function(r){E[r[0]]=r[1]});
  var nul=g.o['0']||g.o['null'],L=g.ops.length?g.ops.filter(function(k){return k.indexOf('=')<0&&P.has(E,k)}).map(function(k){return E[k]}):envKeys(E,'printenv').map(function(k){return k+'='+E[k]});
  if(L.length)nul?P.typeLine(L.join('')):lines(L.join('\n').split('\n')); /* NUL shows as nothing */
  if(L.length<g.ops.length)P.queue(function(){P.status(1)});
});
/* man, whatis and apropos: man-db's own over the machine's real pages (mandb.js) when manpages.js has been made (_build/build.sh);
   without it, the short summaries below */
function realMan(which,a,raw,w,fallback){
  var ok=false;
  P.queue(function(){return P.load(['manpages.js','mandb.js']).then(function(x){ok=x&&!!D.manDb;if(ok)return D.manDb.ready().then(null,function(){ok=false})})});
  P.queue(function(){if(ok)D.manDb[which](which==='man'?a:w,raw,w);else if(a.indexOf('--help')>=0)P.typeLine('Usage: '+P.man[which].syn);else fallback(a,raw,w)});
}
cmd('man','/usr/bin','an interface to the system reference manuals','man [OPTION...] [SECTION] PAGE...','prints the manual page for each page named. the section number, if given, is accepted and changes nothing here.',function(a,raw,w){realMan('man',a,raw,w,shortMan)},{core:true,help:'the manual',noHelpFlag:true});
function shortMan(a){
  if(a[0]==='-k'||a[0]==='--apropos'){apropos(a.slice(1));return} /* man -k is apropos, man -f whatis */
  if(a[0]==='-f'||a[0]==='--whatis'){shortWhatis(a.slice(1));return}
  var w=a.filter(function(x){return !/^\d\w*$/.test(x)&&x.charAt(0)!=='-'});
  if(!w.length){P.say(['What manual page do you want?',"For example, try 'man man'."]);P.status(1);return}
  w.forEach(function(x,i){
    if(i)P.typeLine('');
    if(P.has(P.man,x))P.say(P.manPage(x));
    else{err('No manual entry for '+x);P.status(16)}
  });
}
function homeOf(u){return u==='root'?'/root':'/home/'+u}
function maskOf(u){return u==='root'?18:2} /* the umask PAM gives a session: root 022, a user with a group of their own 002 */
function known(u){return u==='root'||u===P.st.owner||u===P.st.user||/^[a-z_][a-z0-9_-]*$/.test(u)&&!!P.find('/home/'+u,true)}
/* the PATH util-linux's su gives the shell it starts, with or without -: /etc/login.defs's ENV_SUPATH for root, ENV_PATH for anyone else */
function suPath(who){return who==='root'?'/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin':'/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games'}
/* script's shell: the same user's, and exit comes back to script, which is told its status */
D.scriptShell=function(done){STK.push({say:'exit',user:P.st.user,home:P.st.home,cwd:P.st.cwd,al:P.aliases,um:P.umask(),path:P.env.PATH,done:done})};
function nest(who,login){ /* a shell started by root, as root or anyone: no password, and exit comes back. Anyone else is kept out of root's files */
  STK.push({say:login?'logout':'exit',user:P.st.user,home:P.st.home,cwd:P.st.cwd,al:P.aliases,um:P.umask(),path:P.env.PATH}); /* al: the aliases of the shell su was typed in; the new shell's go with it */
  P.env.PATH=suPath(who);
  P.umask(maskOf(who));
  P.st.user=who;P.st.home=homeOf(who);if(login)P.st.cwd=P.st.home;P.relock(who!=='root');
}
function as(who,line,sudo,login){ /* one command line as another user, then back, ^C or not */
  var w0=line.trim().split(/\s+/)[0]||'';
  if(sudo&&BUILTIN.has(w0)&&!/^(echo|false|kill|printf|pwd|test|true|\[)$/.test(w0)){err('sudo: '+w0+': command not found');P.status(1);return} /* the shell's own commands are no programs sudo can find; these few are both */
  if(/^(exit|logout)$/.test(w0))return; /* su's shell just ends */
  var n=STK.length,u=P.st.user,h=P.st.home,c=P.st.cwd,al=P.aliases,held=P.rootHeld(),um=P.umask(),path=P.env.PATH;
  P.umask(maskOf(who));P.env.PATH=sudo?suPath('root'):suPath(who); /* sudo: /etc/sudoers' secure_path, the same as root's */
  if(held){P.st.user=who;P.relock(who!=='root')}
  else{P.su('bash');P.st.home='/root'}
  if(login)P.st.cwd=homeOf(who); /* su - starts in the user's home */
  RUN++;P.exec(line);
  P.queue(function(){
    RUN--;P.loop(null); /* an exit in the line ended that line only */
    P.umask(um);P.env.PATH=path;
    if(STK.length>n)STK.length=n; /* any shell the command started has ended with it */
    if(!held){P.unsu();return}
    if(P.rootHeld()){P.st.user=u;P.st.home=h;P.st.cwd=c;P.aliases=al;P.relock(u!=='root')}
  },true);
}
cmd('su','/usr/bin','run a command with substitute user and group ID','su [options] [-] [user [argument...]]',
  ['asks for the password of the user named, root if none is, and starts a shell as that user. -c runs one command instead.','',
  '-c, --command command   pass command to the shell with the -c option',
  '-g, --group group   specify the primary group. this option is available to the root user only',
  '-G, --supp-group group   specify a supplementary group. this option is available to the root user only',
  '-, -l, --login   start the shell as a login shell, in the user\'s home directory',
  '-s, --shell shell   run the specified shell instead of the default; here it is always bash'],function(a){
  var A=[],who=null,login=false,run=null,grp=false,m,i;
  a.forEach(function(x){ /* -lc id is -l -c id */
    if(!/^-[^-]./.test(x)){A.push(x);return}
    for(var k=1;k<x.length;k++){var ch=x.charAt(k);A.push('-'+ch);if('csgG'.indexOf(ch)>=0){if(k+1<x.length)A.push(x.slice(k+1));break}}
  });
  for(i=0;i<A.length;i++){
    var x=A[i];
    if(/^(-|-l|--login)$/.test(x))login=true;
    else if(/^(-c|--command|-s|--shell|-g|--group|-G|--supp-group)$/.test(x)){
      if(i+1>=A.length){P.tryHelp('su',"option requires an argument -- '"+(x.charAt(1)==='-'?x.charAt(2):x.charAt(1))+"'",1,true);return}
      if(/^(-c|--command)$/.test(x))run=A[i+1];
      else if(/^-[gG]|^--(group|supp)/.test(x))grp=true;
      i++;
    }
    else if((m=x.match(/^--command=(.*)$/)))run=m[1];
    else if(/^--(group|supp-group)=/.test(x))grp=true;
    else if(x.charAt(0)==='-'&&x.length>1){ /* its other options (util-linux 2.41 su-common.c) change nothing here; others are getopt's complaint */
      if(!gopts('su',[x],'cfgGlmpPTsuhVw',['command?/c','session-command?/C','fast/f','login/l','preserve-environment/p','pty/P','no-pty/T','shell?/s','group?/g','supp-group?/G',
        'user?/u','whitelist-environment?/w','help/h','version/V'],'',null,function(t){return P.tryHelp('su',t,1,true)}))return;
      continue;
    }
    else if(who===null)who=x;
  }
  who=who||'root';
  if(grp&&P.st.user!=='root'){err('su: only root can specify alternative groups');P.status(1);return}
  if(!known(who)){err('su: user '+who+' does not exist or the user entry does not contain all the required fields');P.status(1);return}
  if(P.st.user==='root'){if(run!=null)as(who,run,false,login);else nest(who,login);return} /* root is asked nothing */
  var piped=P.stdin(); /* a password piped in is read like a typed one */
  function tried(l){
    if(l===null||l===P.INT)return;
    var word=P.profile.rootPassword;
    if(who==='root'&&word&&P.fold(l)===P.fold(word)){
      if(piped){P.typeLine('Password: ','err',null,{open:true});P.queue(function(){P.status(0)})} /* to the terminal, not the pipe, and the line stays open */
      if(run!=null){as('root',run,false,login);return}
      if(piped)return; /* the shell reads the rest of the pipe, finds nothing, and ends */
      if(P.rootHeld()){nest('root',login);return} /* under root already: one more shell */
      STK.push({say:login?'logout':'exit',base:true,from:P.st.user,um:P.umask(),path:P.env.PATH});P.umask(18);P.env.PATH=suPath('root');
      P.su('bash',login?'-bash':'bash');P.st.home='/root';if(login)P.st.cwd='/root'; /* su keeps the folder; su - goes to root's. $0: -bash for a login shell */
      return;
    }
    P.pause(2200);
    err((piped?'Password: ':'')+'su: Authentication failure');P.status(1);
  }
  if(piped){tried(String([].concat(piped)[0]||''));return}
  P.ask('Password: ',tried,false,true);
});
cmd('sudo','/usr/bin','execute a command as another user','sudo -K | -k | -V or sudo [-u user] [-i | -s] [command [arg ...]]',
  ['runs a command as the superuser or another user, after asking for your own password, if the security policy says you may.','',
  '-i, --login   run the target user\'s shell as a login shell, or the command given',
  '-K   remove every cached credential for the user',
  '-k   invalidate the user\'s cached credentials',
  '-s, --shell   run a shell as the target user, or the command given',
  '-u user, --user=user   run the command as a user other than the default target user (usually root)',
  '-V   print the sudo version string'],function(a,raw){
  if(!a.length){P.say(['usage: sudo -h | -K | -k | -V','usage: sudo -v [-ABkNnS] [-g group] [-h host] [-p prompt] [-u user]','usage: sudo [-ABbEHkNnPS] [-u user] [VAR=value] [-i | -s] [command [arg ...]]']);P.status(1);return}
  for(var k=0;k<a.length;k++){ /* sudo 1.9.16's parse_args.c: getopt_long "+..." with VAR=value among the options; a mistake is getopt's complaint and the usage */
    var x=a[k];
    if(x==='--'||x==='-'||x.charAt(0)!=='-'&&!/^[A-Za-z_]\w*=/.test(x))break;
    if(x.charAt(0)!=='-')continue;
    var go=gopts('sudo',[x].concat(a.slice(k+1,k+2)),'AaBbCcDEeghiKklNnPpRrSsTtUuVv',['background/b','preserve-env?/E','edit/e','set-home/H','login/i','remove-timestamp/K','list/l',
      'preserve-groups/P','shell/s','other-user=/U','validate/v','askpass/A','auth-type=/a','bell/B','close-from=/C','login-class=/c','chdir=/D','group=/g','help/h','host=','reset-timestamp/k',
      'no-update/N','non-interactive/n','prompt=/p','chroot=/R','role=/r','stdin/S','command-timeout=/T','type=/t','user=/u','version/V'],'aCcDgpRrTtUu',null,function(t){err('sudo: '+t);
      ['usage: sudo -h | -K | -k | -V','usage: sudo -v [-ABkNnS] [-g group] [-h host] [-p prompt] [-u user]','usage: sudo -l [-ABkNnS] [-g group] [-h host] [-p prompt] [-U user]',
       '            [-u user] [command [arg ...]]','usage: sudo [-ABbEHkNnPS] [-r role] [-t type] [-C num] [-D directory]','            [-g group] [-h host] [-p prompt] [-R directory] [-T timeout]',
       '            [-u user] [VAR=value] [-i | -s] [command [arg ...]]','usage: sudo -e [-ABkNnS] [-r role] [-t type] [-C num] [-D directory]',
       '            [-g group] [-h host] [-p prompt] [-R directory] [-T timeout]','            [-u user] file ...'].forEach(function(l){err(l)});P.status(1);return null});
    if(!go)return;
    if(a[k+1]!==undefined&&!go.ops.length)k++; /* the option's argument */
  }
  if(a[0]==='-V'){P.typeLine('Sudo version 1.9.16p2');return}
  if(a[0]==='-k'||a[0]==='-K')return;
  if(P.st.user==='root'){ /* root may do anything, and is not asked: the rest of the line, quotes and all, as it was typed */
    var line=String(raw||'').replace(/^\s*\S+\s*/,''),u='root',sh=0,m;
    while((m=line.match(/^(?:(?:-u|--user)\s+|--user=|-u)(\S+)\s*|^(-i|--login|-s|--shell)(?=\s|$)\s*|^(--)(?=\s|$)\s*|^-\S+\s*/))){
      line=line.slice(m[0].length);
      if(m[1])u=m[1];else if(m[2])sh=/i|login/.test(m[2])?2:1;else if(m[3])break;
    }
    if(!known(u)){err('sudo: unknown user '+u);err('sudo: error initializing audit plugin sudoers_audit');P.status(1);return}
    if(!line.trim()){if(sh)nest(u,sh===2);else P.say(['usage: sudo -h | -K | -k | -V','usage: sudo -v [-ABkNnS] [-g group] [-h host] [-p prompt] [-u user]','usage: sudo [-ABbEHkNnPS] [-u user] [VAR=value] [-i | -s] [command [arg ...]]']);return}
    as(u,line,true);
    return;
  }
  /* the guest's password is empty, and Debian's common-auth takes that (pam_unix nullok): sudo asks for none, finds no rule for the
     user in /etc/sudoers, says so, and mails root about it (sudo 1.9.16's "This incident has been reported") */
  err(P.st.user+' is not in the sudoers file.');
  err('This incident has been reported to the administrator.');
  P.status(1);
});
cmd('tty','/usr/bin','print the file name of the terminal connected to standard input','tty [OPTION]...','prints the name of the terminal you are typing on.',function(a){
  var g=gopts('tty',a,'s',['silent/s','quiet/s','help','version'],'',null,function(t){return P.tryHelp('tty',t,2)});if(!g)return; /* coreutils 9.7 tty.c: usage errors are status 2 */
  if(g.ops.length){P.tryHelp('tty','extra operand '+lq(g.ops[0]),2);return}
  var no=!!P.stdin(); /* a pipe or a file is no terminal: "not a tty", status 1 */
  if(!g.o.s)P.typeLine(no?'not a tty':'/dev/ttyS0');
  if(no)P.status(1);
});
/* stty: GNU coreutils 9.7's, on the serial console agetty left it (Debian's serial-getty@: --noreset --keep-baud 115200,..., its
   termio_init and termio_final): 115200 baud, cs8 hupcl cread clocal, icrnl ixon ixoff, opost onlcr, isig icanon echo echoe echok
   echoke (no iexten, no echoctl). A serial line has no window size: rows 0, columns 0. The settings are kept; the speed is the
   line's (below 115200 the output comes at that speed), the rest change only what stty reports */
var TSANE={intr:3,quit:28,erase:127,kill:21,eof:4,eol:0,eol2:0,swtch:0,start:17,stop:19,susp:26,rprnt:18,werase:23,lnext:22,discard:15};
var TT={speed:115200,rows:0,cols:0,line:0,f:{c:0x400|0x80|0x800|0x30,i:0x100|0x400|0x1000,o:1|4,l:1|2|8|0x10|0x20|0x800},cc:Object.assign({},TSANE,{min:1,time:0})};
P.echoCtl=function(){return !!(TT.f.l&0x200)}; /* echoctl: the tty echoes ^C as ^C; agetty leaves it off, and then it echoes nothing */
/* stty.c's mode_info: [name, field, bits, mask, how]. how: S set by sane, U unset by sane, R may be negated (-name) */
var TMODE=[['parenb','c',0x100,0,'R'],['parodd','c',0x200,0,'R'],['cmspar','c',0x40000000,0,'R'],['cs5','c',0,0x30,''],['cs6','c',0x10,0x30,''],['cs7','c',0x20,0x30,''],['cs8','c',0x30,0x30,''],
  ['hupcl','c',0x400,0,'R'],['hup','c',0x400,0,'RO'],['cstopb','c',0x40,0,'R'],['cread','c',0x80,0,'SR'],['clocal','c',0x800,0,'R'],['crtscts','c',0x80000000,0,'R'],
  ['ignbrk','i',1,0,'UR'],['brkint','i',2,0,'SR'],['ignpar','i',4,0,'R'],['parmrk','i',8,0,'R'],['inpck','i',0x10,0,'R'],['istrip','i',0x20,0,'R'],['inlcr','i',0x40,0,'UR'],['igncr','i',0x80,0,'UR'],
  ['icrnl','i',0x100,0,'SR'],['ixon','i',0x400,0,'R'],['ixoff','i',0x1000,0,'UR'],['tandem','i',0x1000,0,'URO'],['iuclc','i',0x200,0,'UR'],['ixany','i',0x800,0,'UR'],['imaxbel','i',0x2000,0,'SR'],['iutf8','i',0x4000,0,'UR'],
  ['opost','o',1,0,'SR'],['olcuc','o',2,0,'UR'],['ocrnl','o',8,0,'UR'],['onlcr','o',4,0,'SR'],['onocr','o',0x10,0,'UR'],['onlret','o',0x20,0,'UR'],['ofill','o',0x40,0,'UR'],['ofdel','o',0x80,0,'UR'],
  ['nl1','o',0x100,0x100,'U'],['nl0','o',0,0x100,'S'],['cr3','o',0x600,0x600,'U'],['cr2','o',0x400,0x600,'U'],['cr1','o',0x200,0x600,'U'],['cr0','o',0,0x600,'S'],
  ['tab3','o',0x1800,0x1800,'U'],['tab2','o',0x1000,0x1800,'U'],['tab1','o',0x800,0x1800,'U'],['tab0','o',0,0x1800,'S'],['bs1','o',0x2000,0x2000,'U'],['bs0','o',0,0x2000,'S'],
  ['vt1','o',0x4000,0x4000,'U'],['vt0','o',0,0x4000,'S'],['ff1','o',0x8000,0x8000,'U'],['ff0','o',0,0x8000,'S'],
  ['isig','l',1,0,'SR'],['icanon','l',2,0,'SR'],['iexten','l',0x8000,0,'SR'],['echo','l',8,0,'SR'],['echoe','l',0x10,0,'SR'],['crterase','l',0x10,0,'RO'],['echok','l',0x20,0,'SR'],['echonl','l',0x40,0,'UR'],
  ['noflsh','l',0x80,0,'UR'],['xcase','l',4,0,'UR'],['tostop','l',0x100,0,'UR'],['echoprt','l',0x400,0,'UR'],['prterase','l',0x400,0,'URO'],['echoctl','l',0x200,0,'SR'],['ctlecho','l',0x200,0,'SRO'],
  ['echoke','l',0x800,0,'SR'],['crtkill','l',0x800,0,'SRO'],['flusho','l',0x1000,0,'UR'],['extproc','l',0x10000,0,'UR']];
var TCC=['intr','quit','erase','kill','eof','eol','eol2','swtch','start','stop','susp','rprnt','werase','lnext','discard'],
  TCCX=['intr','quit','erase','kill','eof','time','min','swtch','start','stop','susp','eol','rprnt','discard','werase','lnext','eol2']; /* c_cc[] in Linux's order, for -g */
var TSPEEDS=[0,50,75,110,134,150,200,300,600,1200,1800,2400,4800,9600,19200,38400,57600,115200,230400,460800,500000,576000,921600,1000000,1152000,1500000,2000000,2500000,3000000,3500000,4000000];
var TBAUD={0:0,50:1,75:2,110:3,134:4,150:5,200:6,300:7,600:8,1200:9,1800:10,2400:11,4800:12,9600:13,19200:14,38400:15,57600:0x1001,115200:0x1002,230400:0x1003,460800:0x1004,500000:0x1005,
  576000:0x1006,921600:0x1007,1000000:0x1008,1152000:0x1009,1500000:0x100a,2000000:0x100b,2500000:0x100c,3000000:0x100d,3500000:0x100e,4000000:0x100f}; /* Bnnn in c_cflag, for -g */
/* the combination settings: what each turns on and off (and the characters it sets); [plus, minus] for those that may be negated */
var TCOMBO={evenp:['parenb -parodd cs7','-parenb cs8'],parity:['parenb -parodd cs7','-parenb cs8'],oddp:['parenb parodd cs7','-parenb cs8'],nl:['-icrnl -onlcr','icrnl -inlcr -igncr onlcr -ocrnl -onlret'],
  ek:['erase=127 kill=21'],sane:[TMODE.filter(function(m){return /[SU]/.test(m[4])&&!/O/.test(m[4])&&(!m[3]||/S/.test(m[4]))}).map(function(m){return (/U/.test(m[4])&&!m[3]?'-':'')+m[0]}).join(' ')+' sane'],
  raw:['-ignbrk -brkint -ignpar -parmrk -inpck -istrip -inlcr -igncr -icrnl -ixon -ixoff -iuclc -ixany -imaxbel -iutf8 -opost -isig -icanon -xcase min=1 time=0','brkint ignpar istrip icrnl ixon opost isig icanon'],
  cbreak:['-icanon','icanon'],pass8:['-parenb -istrip cs8','parenb istrip cs7'],litout:['-parenb -istrip -opost cs8','parenb istrip opost cs7'],decctlq:['-ixany','ixany'],tabs:['tab0','tab3'],
  lcase:['xcase iuclc olcuc','-xcase -iuclc -olcuc'],crt:['echoe echoctl echoke'],dec:['echoe echoctl echoke -ixany intr=3 erase=127 kill=21']};
TCOMBO.cooked=[TCOMBO.raw[1],TCOMBO.raw[0]];TCOMBO.LCASE=TCOMBO.lcase;
function ttyChar(c){return c===0?'<undef>':c===127?'^?':c<32?'^'+String.fromCharCode(c+64):c>127?'M-'+(c===128?'^@':ttyChar(c-128)):String.fromCharCode(c)} /* GNU stty's visible(): 128 is M-^@, only 0 is <undef> */
function ttyMode(m){var T=TT.f[m[1]];return m[3]?(T&m[3])===m[2]:(T&m[2])===m[2]}
function ttyShow(all){ /* display_all and display_changed, wrapped as wrapf does at 80 columns (a serial line has none of its own) */
  var L=[],col=0,cur='',max=TT.cols||80;
  function wrapf(s){if(col>0){if(max-col<=s.length){L.push(cur);cur='';col=0}else{cur+=' ';col++}}cur+=s;col+=s.length}
  function nl(){if(col){L.push(cur);cur='';col=0}}
  wrapf('speed '+TT.speed+' baud;');
  if(all)wrapf('rows '+TT.rows+'; columns '+TT.cols+';');
  wrapf('line = '+TT.line+';');nl();
  TCC.forEach(function(k){if(all||TT.cc[k]!==TSANE[k])wrapf(k+' = '+ttyChar(TT.cc[k])+';')});
  if(all||!(TT.f.l&2)){wrapf('min = '+TT.cc.min+'; time = '+TT.cc.time+';')}
  nl();
  var prev='';
  TMODE.forEach(function(m){
    if(/O/.test(m[4]))return; /* another name for one already shown */
    if(m[1]!==prev){nl();prev=m[1]}
    var on=ttyMode(m);
    if(all){if(on)wrapf(m[0]);else if(/R/.test(m[4]))wrapf('-'+m[0])}
    else if(on){if(/U/.test(m[4]))wrapf(m[0])}
    else if(/S/.test(m[4])&&/R/.test(m[4]))wrapf('-'+m[0]);
  });
  nl();
  return L;
}
function ttySave(){
  var cc=[],h=function(x){return (x>>>0).toString(16)}; /* unsigned: crtscts is the top bit */
  for(var i=0;i<32;i++)cc.push(h(TCCX[i]?TT.cc[TCCX[i]]:0));
  return [h(TT.f.i),h(TT.f.o),h((TT.f.c&~0x100f)|TBAUD[TT.speed]),h(TT.f.l)].concat(cc).join(':');
}
cmd('stty','/usr/bin','change and print terminal line settings','stty [-F DEVICE | --file=DEVICE] [SETTING]...',['print or change terminal characteristics. with no setting, it prints the line speed, the line discipline and the settings that differ from what stty sane would make them.','',
  '-a, --all   print all current settings in human-readable form',
  '-g, --save   print all current settings in a stty-readable form',
  '-F, --file=DEVICE   open and use the specified DEVICE instead of stdin',
  'N   set the input and output speeds to N bauds: 0 50 75 110 134 150 200 300 600 1200 1800 2400 4800 9600 19200 38400 57600 115200 and up to 4000000. below 115200 you can watch the output arrive',
  'ispeed N, ospeed N   set the input or output speed to N',
  'rows N, cols N, columns N   tell the kernel that the terminal has N rows or columns',
  'line N   use line discipline N',
  'size   print the number of rows and columns according to the kernel',
  'speed   print the terminal speed',
  'intr, quit, erase, kill, eof, eol, eol2, swtch, start, stop, susp, rprnt, werase, lnext, discard CHAR   set the special character: CHAR is a character, ^c, ^? or ^-, or undef to disable it',
  'min N, time N   with -icanon, read at least N characters, or time out after N tenths of a second',
  '[-]parenb [-]parodd [-]cmspar cs5 cs6 cs7 cs8 [-]hupcl [-]hup [-]cstopb [-]cread [-]clocal [-]crtscts   control settings',
  '[-]ignbrk [-]brkint [-]ignpar [-]parmrk [-]inpck [-]istrip [-]inlcr [-]igncr [-]icrnl [-]ixon [-]ixoff [-]tandem [-]iuclc [-]ixany [-]imaxbel [-]iutf8   input settings',
  '[-]opost [-]olcuc [-]ocrnl [-]onlcr [-]onocr [-]onlret [-]ofill [-]ofdel nl0 nl1 cr0 cr1 cr2 cr3 tab0 tab1 tab2 tab3 bs0 bs1 vt0 vt1 ff0 ff1   output settings',
  '[-]isig [-]icanon [-]iexten [-]echo [-]echoe [-]crterase [-]echok [-]echonl [-]noflsh [-]xcase [-]tostop [-]echoprt [-]prterase [-]echoctl [-]ctlecho [-]echoke [-]crtkill [-]flusho [-]extproc   local settings',
  '[-]evenp [-]parity [-]oddp [-]nl ek sane [-]raw [-]cooked [-]cbreak [-]pass8 [-]litout [-]decctlq [-]tabs [-]lcase [-]LCASE crt dec   combination settings, as stty(1) tells them',
  'the settings are kept and reported; apart from the speed, this terminal goes on as it was.'],function(a,raw,w){
  var W=w.slice(1),S=[],style=null,dev=null,bad=function(t){P.tryHelp('stty',t,1)};
  for(var i=0;i<W.length;i++){
    var x=W[i],f=/^(?:-F|--file=?)(.*)$/.exec(x);
    if(f){dev=f[1]||(/=$/.test(x)?'':W[++i]);if(dev===undefined){bad("option requires an argument -- 'F'");return}continue}
    var sty=x==='-a'||x==='--all'?'a':x==='-g'||x==='--save'?'g':null;
    if(sty){if(style&&style!==sty){err('stty: the options for verbose and stty-readable output styles are');err('mutually exclusive');P.queue(function(){P.status(1)});return}style=sty;continue}
    if(/^-[ag]+$/.test(x)&&x.length>2){W.splice.apply(W,[i,1].concat(x.slice(1).split('').map(function(c){return '-'+c})));i--;continue}
    S.push(x);
  }
  if(style&&S.length){err('stty: when specifying an output style, modes may not be set');P.queue(function(){P.status(1)});return}
  var noTty=null; /* stty.c main: the settings are checked (apply_settings' checking pass) before the device is opened and read, so a bad one is named first */
  if(dev!==null){ /* this terminal (its own name, or /dev/tty) is the one it sets; another is not the guest's to open */
    var dn=P.find(dev);
    if(!dn||!dn.dev||dn.prot||!/^\/dev\/(tty|ttyS0)$/.test(P.norm(dev)))noTty='stty: '+dev+': '+(!dn?'No such file or directory':dn.prot||/^\/dev\/(tty|console)/.test(P.norm(dev))?'Permission denied':'Inappropriate ioctl for device');
  }
  else if(P.stdin())noTty="stty: 'standard input': Inappropriate ioctl for device"; /* a pipe is no terminal */
  if(noTty&&(style||!S.length)){err(noTty);P.queue(function(){P.status(1)});return}
  if(style==='g'){P.typeLine(ttySave());return}
  if(style==='a'||!S.length){P.say(ttyShow(style==='a'));return}
  var was=JSON.stringify(TT),num=function(v){var x=big(v);return x===null?NaN:Number(x)},
      big=function(v){ /* integer_arg's xnumtoumax: base 0 (0x hex, 0 octal), blanks and a + before it, and a suffix b (512) or B (1024). The exact value, or null */
        var m=/^\s*\+?(0x[0-9a-f]+|0[0-7]*|[1-9]\d*)([bB]?)$/i.exec(v);if(!m)return null;
        var d=m[1];return BigInt(/^0x/i.test(d)?d:/^0[0-7]/.test(d)?'0o'+d.slice(1):d)*(m[2]==='b'?512n:m[2]==='B'?1024n:1n);
      },
      over=function(v){undo('invalid integer argument: '+lq(v)+': Value too large for defined data type')}; /* integer_arg: more than the setting's maximum */
  var warned=false;
  function undo(m,help){TT=JSON.parse(was);if(help)bad(m);else{err('stty: '+m);P.queue(function(){P.status(1)})}} /* a setting that is wrong: none of them is made */
  function set(t,inner){ /* one setting: false if there is no such. inner: a combination's own, which may set a character (name=code) */
    var neg=t.charAt(0)==='-',n=neg?t.slice(1):t,kv=inner&&/^(\w+)=(\d+)$/.exec(t);
    if(kv){TT.cc[kv[1]]=+kv[2];return true}
    var m=TMODE.filter(function(m){return m[0]===n})[0];
    if(m){
      if(neg&&!/R/.test(m[4]))return false;
      var T=TT.f[m[1]];
      TT.f[m[1]]=m[3]?(T&~m[3])|m[2]:neg?T&~m[2]:T|m[2];
      return true;
    }
    var c=TCOMBO[n];
    if(!c||neg&&!c[1])return false;
    (neg?c[1]:c[0]).split(' ').forEach(function(s){if(s==='sane'){Object.assign(TT.cc,TSANE,{min:1,time:0})}else set(s,true)});
    return true;
  }
  for(var j=0;j<S.length;j++){
    var s=S[j];
    if(TCC.indexOf(s)>=0||s==='min'||s==='time'||/^(ispeed|ospeed|rows|cols|columns|line)$/.test(s)){
      var v=S[++j];
      if(v===undefined){undo('missing argument to '+lq(s),true);return}
      if(TCC.indexOf(s)>=0){
        var ch=v==='^-'||v==='undef'?0:v==='^?'?127:/^\^.$/.test(v)?v.charCodeAt(1)&31:v.length===1?v.charCodeAt(0):num(v);
        if(isNaN(ch)){undo('invalid integer argument: '+lq(v));return}
        if(ch>255){over(v);return} /* cc_t */
        TT.cc[s]=ch;
      }
      else{
        var k=num(v);
        if(/speed$/.test(s)){if(TSPEEDS.indexOf(+v)<0||!/^\d+$/.test(v)){undo('invalid '+s+' '+lq(v),true);return}TT.speed=+v}
        else if(isNaN(k)){undo('invalid integer argument: '+lq(v));return}
        else if(s==='line'){ /* any uintmax_t, then ckd_add into the one-byte c_line: one too large for that is said (on stty's checking pass and again
                                when it sets) and kept modulo 256, and stty goes on */
          if(big(v)>0xffffffffffffffffn){over(v);return}
          if(k>255){err('stty: invalid line discipline '+lq(v)+': Value too large for defined data type');if(!noTty)err('stty: invalid line discipline '+lq(v)+': Value too large for defined data type');warned=true} /* error (0, ...): status 0 */
          TT.line=Number(big(v)%256n);
        }
        else if(s==='min'||s==='time'){if(k>255){over(v);return}TT.cc[s]=k}
        else if(k>2147483647){over(v);return} /* rows and columns: at most INT_MAX, then kept in the window size's unsigned short */
        else if(s==='rows')TT.rows=k&0xffff;else TT.cols=k&0xffff;
      }
      continue;
    }
    if(s==='size'){if(!noTty)P.typeLine(TT.rows+' '+TT.cols);continue}
    if(s==='speed'){if(!noTty)P.typeLine(String(TT.speed));continue}
    if(/^\d+$/.test(s)&&TSPEEDS.indexOf(+s)>=0){TT.speed=+s;continue}
    if(/^[0-9a-f]+(:[0-9a-f]+){35}$/i.test(s)){ /* what -g printed */
      var g=s.split(':').map(function(x){return parseInt(x,16)}),bd=g[2]&0x100f;
      if(g.some(function(x,i){return x>(i<4?0xffffffff:0xff)})){undo('invalid argument '+lq(s),true);return} /* recover_mode: a flag word is a tcflag_t, a character a cc_t */
      TT.f={i:g[0],o:g[1],c:g[2]&~0x100f,l:g[3]};
      TCCX.forEach(function(k,i){TT.cc[k]=g[4+i]});
      Object.keys(TBAUD).forEach(function(b){if(TBAUD[b]===bd)TT.speed=+b});
      continue;
    }
    if(!set(s)){undo('invalid argument '+lq(s),true);return}
  }
  if(noTty){TT=JSON.parse(was);err(noTty);P.queue(function(){P.status(1)});return} /* all good: then the device could not be read */
  P.baud(TT.speed&&TT.speed<115200?TT.speed:0);
  if(warned)P.queue(function(){P.status(0)});
});
function idOf(u){ /* what id and groups read for the user u: the numbers in /etc/passwd, the groups in /etc/group (the user's own first). null if there is no such user */
  var f=P.passwd(u,3),r=f&&{uid:+f[2],gid:+f[3],G:[]};
  if(!r){ /* not listed: as this machine's own users have always been */
    if(u!=='root'&&u!==P.st.user&&u!==P.st.owner)return null;
    var k=u==='root'?0:u===P.st.owner?1000:1001;
    return {uid:k,gid:k,G:u==='root'?[[0,'root']]:[[k,u],[100,'users']]};
  }
  var L=P.colonRows('/etc/group'),own=L.filter(function(f){return +f[2]===r.gid})[0];
  r.G.push([r.gid,own?own[0]:String(r.gid)]);
  L.forEach(function(f){if(+f[2]!==r.gid&&(f[3]||'').split(',').indexOf(u)>=0)r.G.push([+f[2],f[0]])});
  return r;
}
cmd('id','/usr/bin','print real and effective user and group IDs','id [OPTION]... [USER]...','prints who you are to the system, or who USER is: the user and group numbers, and the groups.',function(a,raw,w){
  /* coreutils 9.7: -u, -g or -G alone (with -n names, -r the real ids, the same here; -z each ended by a NUL), each USER in turn */
  function die(t){err('id: '+t);P.queue(function(){P.status(1)});return false}
  var g=gopts('id',w.slice(1),'aZgGnruz',['context','group','groups','name','real','user','zero'],'',function(k){
    return k==='Z'||k==='context'?die('--context (-Z) works only on an SELinux-enabled kernel'):true});if(!g)return;
  var O=g.o,ju=O.u||O.user,jg=O.g||O.group,jG=O.G||O.groups,nm=O.n||O.name,z=O.z||O.zero,dflt=!(ju||jg||jG);
  if((ju?1:0)+(jg?1:0)+(jG?1:0)>1){die('cannot print "only" of more than one choice');return}
  if(dflt&&(nm||O.r||O.real)){die('printing only names or real IDs requires -u, -g, or -G');return}
  if(dflt&&z){die('option --zero not permitted in default format');return}
  var U=g.ops.length?g.ops:[null],bad=false;
  function out(l){var L=[l];if(z)L.open=true;P.say(L)}
  U.forEach(function(u){
    var r,who;
    if(u===null&&D.ns){if(dflt){out(D.ns.id);return}r={uid:D.ns.uid,G:D.ns.G};who=D.ns.who} /* in a user namespace (unshare): as its maps show it */
    else{who=u===null?P.st.user:u;r=idOf(who);
      if(!r&&/^\+?\d+$/.test(who)){var pw=P.colonRows('/etc/passwd').filter(function(f){return +f[2]===+who})[0];if(pw){who=pw[0];r=idOf(who)}} /* a number: the user with that uid */
      if(!r){err("id: '"+who+"': no such user");bad=true;return}}
    if(dflt){out('uid='+r.uid+'('+who+') gid='+r.G[0][0]+'('+r.G[0][1]+') groups='+r.G.map(function(x){return x[0]+'('+x[1]+')'}).join(','));return}
    var L=ju?[nm?who:String(r.uid)]:jg?[String(r.G[0][nm?1:0])]:r.G.map(function(x){return String(x[nm?1:0])});
    out(z?L.join('\0')+'\0':L.join(' '));
  });
  if(bad)P.queue(function(){P.status(1)});
});
cmd('groups','/usr/bin','print the groups a user is in','groups [OPTION]... [USERNAME]...','prints the groups you are in, or those of each user named, after the name and a colon.',function(a,raw,w){
  var g=gopts('groups',w.slice(1),'',['help','version'],'');if(!g)return; /* coreutils: --help and --version, no other option */
  var U=g.ops;
  if(!U.length&&D.ns){P.typeLine(D.ns.groups);return} /* in a user namespace (unshare) */
  if(!U.length){P.typeLine((idOf(P.st.user)||{G:[]}).G.map(function(g){return g[1]}).join(' '));return}
  U.forEach(function(u){var r=idOf(u);if(!r)err("groups: '"+u+"': no such user");else P.typeLine(u+' : '+r.G.map(function(g){return g[1]}).join(' '))});
});


/* ---------- coreutils 9.7's cut and diffutils 3.10's cmp, on the bytes of each file (UTF-8) ---------- */
var TE=new TextEncoder(),TD=new TextDecoder();
function isText(u){if(u.indexOf(0)>=0)return false;try{new TextDecoder('utf-8',{fatal:true}).decode(u);return true}catch(e){return false}} /* bytes that are UTF-8 text, with no NUL */
function toBin(u){ /* bytes as the characters a binary file keeps */
  var s='',CH=4096;
  for(var i=0;i<u.length;i+=CH){
    var a=u.subarray(i,i+CH),t=[];
    for(var j=0;j<a.length;j++){var b=a[j];t.push(b>=1&&b<=5?0xE000+b:b)}
    s+=String.fromCharCode.apply(null,t);
  }
  return s;
}
function concat(A){var n=A.reduce(function(s,a){return s+a.length},0),u=new Uint8Array(n),o=0;A.forEach(function(a){u.set(a,o);o+=a.length});return u} /* byte arrays one after another */
function withCore(fn){if(D.HASH){fn();return}P.queue(function(){return P.load(['coreutils.js'])});P.queue(fn)} /* fn once coreutils.js (the sums) is loaded */
function bytesOf(L){ /* a file's lines as its bytes: text as its UTF-8; what a program wrote as bytes (the engine's raw, characters
                       that are all bytes and already make UTF-8, as printf '\303\251' leaves them, or a compressor's file, kept a character
                       a byte with bytes 1 to 5 as U+E001 to U+E005) as they are */
  var s=L.join('\n')+(L.length&&!L.open?'\n':'');
  var raw=!/[^\x00-\xff\uE001-\uE005]/.test(s)&&(L.raw||/[\uE001-\uE005]/.test(s)||/^(BZh[1-9]|\x1f\x8b|\xfd7zXZ\x00|\x28\xb5\x2f\xfd)/.test(s)||
    /[\x80-\xff]/.test(s)&&(function(){try{decodeURIComponent(escape(s));return true}catch(e){return false}})());
  if(!raw)return TE.encode(s);
  var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);u[i]=c>=0xE001?c-0xE000:c}return u;
}
function openOr(me,x){ /* the file x to read, or null after me: x: why not */
  var n=P.unread(P.find(x));
  if(!n||n.prot||n.type==='d'){err(me+': '+x+': '+(!n&&P.shut(x)?'Permission denied':why(n)));return null}
  return n;
}
function readEach(me,ops,each,done){ /* each file named (- or none: the standard input) in turn: each(its lines), or me: name: why, and status 1 */
  var bad=false;
  (ops.length?ops:['-']).forEach(function(x){
    if(x==='-'){P.input([],function(L){each(L)});return}
    P.queue(function(){
      var n=openOr(me,x);
      if(n)each(P.text(n));else bad=true;
    });
  });
  P.queue(function(){done(bad)});
}
cmd('cut','/usr/bin','remove sections from each line of files','cut OPTION... [FILE]...',['Print selected parts of lines from each FILE to standard output. With no FILE, or when FILE is -, read standard input.','',
  '-b, --bytes=LIST   select only these bytes',
  '-c, --characters=LIST   select only these characters',
  '-d, --delimiter=DELIM   use DELIM instead of TAB for field delimiter',
  '-f, --fields=LIST   select only these fields; also print any line that contains no delimiter character, unless the -s option is specified',
  '-n   (ignored)',
  '--complement   complement the set of selected bytes, characters or fields',
  '-s, --only-delimited   do not print lines not containing delimiters',
  '--output-delimiter=STRING   use STRING as the output delimiter; the default is to use the input delimiter',
  '-z, --zero-terminated   line delimiter is NUL, not newline','',
  'Use one, and only one of -b, -c or -f. Each LIST is made up of one range, or many ranges separated by commas. Selected input is written in the same order that it is read, and is written exactly once. Each range is one of:','',
  'N   N\'th byte, character or field, counted from 1','N-   from N\'th byte, character or field, to end of line','N-M   from N\'th to M\'th (included) byte, character or field','-M   from first to M\'th (included) byte, character or field'],function(a,raw,w){
  var kind=null,list=null,delim=null,od=null,only=false,comp=false,zero=false;
  function bad(m){P.tryHelp('cut',m,1);return true}
  function opt(c,v){ /* each option as getopt gives it: false once it has said what is wrong, or after --help or --version */
    if(c==='help'){P.say(['Usage: cut OPTION... [FILE]...']);return false}
    if(c==='version'){P.say(['cut (GNU coreutils) 9.7','Packaged by Debian (9.7-3)','Copyright (C) 2025 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.','This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.','','Written by David M. Ihnat, David MacKenzie, and Jim Meyering.']);return false}
    c={bytes:'b',characters:'c',fields:'f',delimiter:'d','only-delimited':'s','zero-terminated':'z'}[c]||c;
    if(c==='b'||c==='c'||c==='f'){if(kind)return !bad('only one list may be specified');kind=c;list=v;return true}
    if(c==='d'){if(v.length>1&&TE.encode(v).length>1)return !bad('the delimiter must be a single character');delim=v===''?'\0':v;return true}
    if(c==='s')only=true;else if(c==='z')zero=true;else if(c==='complement')comp=true;else if(c==='output-delimiter')od=v;
    return true;
  }
  var g=gopts('cut',w.slice(1),'bcfdnsz',['bytes=','characters=','fields=','delimiter=','only-delimited','output-delimiter=','complement','zero-terminated','help','version'],'bcfd',opt);
  if(!g)return;
  var ops=g.ops;
  if(!kind){bad('you must specify a list of bytes, characters, or fields');return}
  if(delim!==null&&kind!=='f'){bad('an input delimiter may be specified only when operating on fields');return}
  if(only&&kind!=='f'){err('cut: suppressing non-delimited lines makes sense');err('\tonly when operating on fields');err("Try 'cut --help' for more information.");P.queue(function(){P.status(1)});return}
  /* set_fields: N, N-, N-M, -M, at commas (or blanks) */
  var what=kind==='f'?'field':'byte/character',R=[];
  var items=list.split(/[,\s]/);
  for(var q=0;q<items.length;q++){
    var it=items[q],r=/^(\d*)(-?)(\d*)$/.exec(it);
    if(!r){bad(kind==='f'?'invalid field value '+lq(it.replace(/^[\d-]*/,'')):'invalid byte/character position '+lq(it.replace(/^[\d-]*/,'')));return}
    if(it==='-'){bad('invalid range with no endpoint: -');return}
    var lo=r[1]===''?(r[2]?1:0):+r[1],hi=r[2]?(r[3]===''?Infinity:+r[3]):lo;
    if(lo===0){bad(kind==='f'?'fields are numbered from 1':'byte/character positions are numbered from 1');return} /* a lone 0 or a 0- start; 1-0 and -0 are decreasing ranges (coreutils' set_fields) */
    if(hi<lo){bad('invalid decreasing range');return}
    R.push([lo,hi]);
  }
  R.sort(function(x,y){return x[0]-y[0]});R=R.reduce(function(F,r){var l=F[F.length-1];if(l&&r[0]<=l[1]+1)l[1]=Math.max(l[1],r[1]);else F.push(r.slice());return F},[]); /* in order, and joined where they meet */
  function sel(n){for(var s=false,q=0;q<R.length&&R[q][0]<=n;q++)if(n<=R[q][1]){s=true;break}return comp?!s:s} /* is the nth (from 1) one of those wanted */
  var out=[],odB=od===null?null:TE.encode(od);
  function line(t){ /* one line, as it comes out */
    if(kind==='f'){
      var dl=delim===null?'\t':delim;
      if(t.indexOf(dl)<0){if(!only)out.push(t);return}
      var F=t.split(dl);out.push(F.filter(function(f,i){return sel(i+1)}).join(od===null?dl:od));return;
    }
    var B=TE.encode(t),o=[],last=-1;
    for(var k=0;k<B.length;k++)if(sel(k+1)){
      if(odB&&last>=0&&last!==k-1)for(var y=0;y<odB.length;y++)o.push(odB[y]); /* between ranges */
      o.push(B[k]);last=k;
    }
    out.push(TD.decode(new Uint8Array(o)));
  }
  readEach('cut',ops,function(L){
    var recs;
    if(!zero&&L.every(function(l){return typeof l==='string'&&!/[\n\uD800-\uDFFF]/.test(l)})){recs=L.slice();if(L.open&&recs[recs.length-1]==='')recs.pop()} /* the lines as they are: no UTF-8 round trip to change them */
    else{recs=TD.decode(bytesOf(L)).split(zero?'\0':'\n');if(recs[recs.length-1]==='')recs.pop()}
    recs.forEach(line);
    lines(out);out=[];
  },function(b){if(b)P.status(1)});
});
cmd('cmp','/usr/bin','compare two files byte by byte','cmp [OPTION]... FILE1 [FILE2 [SKIP1 [SKIP2]]]',['Compare two files byte by byte. The optional SKIP1 and SKIP2 specify the number of bytes to skip at the beginning of each file (zero by default).','',
  '-b, --print-bytes   print differing bytes',
  '-i, --ignore-initial=SKIP   skip first SKIP bytes of both inputs',
  '-i, --ignore-initial=SKIP1:SKIP2   skip first SKIP1 bytes of FILE1 and first SKIP2 bytes of FILE2',
  '-l, --verbose   output byte numbers and differing byte values',
  '-n, --bytes=LIMIT   compare at most LIMIT bytes',
  '-s, --quiet, --silent   suppress all normal output',
  '-v, --version   output version information and exit','',
  'SKIP values may be followed by the following multiplicative suffixes: kB 1000, K 1024, MB 1,000,000, M 1,048,576, GB 1,000,000,000, G 1,073,741,824, and so on for T, P, E, Z, Y.','',
  'If a FILE is \'-\' or missing, read standard input. Exit status is 0 if inputs are the same, 1 if different, 2 if trouble.'],function(a,raw,w){
  var pb=false,verb=false,quiet=false,skip=[0,0],limit=Infinity;
  function trouble(m){err('cmp: '+m);err("cmp: Try 'cmp --help' for more information.");P.queue(function(){P.status(2)});return null}
  function num(v){ /* a count with diffutils' suffixes: k K 1024, kB 1000, KiB 1024, and on for M G T P E Z Y */
    var m=/^(\d+)(?:([kKMGTPEZY])(B|iB)?)?$/.exec(v);if(!m)return null;
    var p='KMGTPEZY'.indexOf(m[2]?m[2].toUpperCase():'K')+1;return m[2]?+m[1]*Math.pow(m[3]==='B'?1000:1024,p):+m[1];
  }
  function opt(c,v){ /* each option as getopt gives it: false once it has said what is wrong, or after --help or --version */
    if(c==='help'){P.say(['Usage: cmp [OPTION]... FILE1 [FILE2 [SKIP1 [SKIP2]]]']);return false}
    if(c==='version'||c==='v'){P.say(['cmp (GNU diffutils) 3.10','Copyright (C) 2023 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.','This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.','','Written by Torbjorn Granlund and David MacKenzie.']);return false}
    c={'print-bytes':'b','ignore-initial':'i',verbose:'l',bytes:'n',quiet:'s',silent:'s'}[c]||c;
    if(c==='b')pb=true;else if(c==='l')verb=true;else if(c==='s')quiet=true;
    else if(c==='n'){var n=num(v);if(n===null)return trouble("invalid --bytes value '"+v+"'");limit=Math.min(limit,n)}
    else if(c==='i'){var s=v.split(':'),a0=num(s[0]),a1=s.length>1?num(s[1]):a0;if(a0===null||a1===null||s.length>2)return trouble("invalid --ignore-initial value '"+v+"'");skip=[a0,a1]}
    return true;
  }
  var g=gopts('cmp',w.slice(1),'bilnsv',['print-bytes','ignore-initial=','verbose','bytes=','quiet','silent','version','help'],'in',opt,trouble);
  if(!g)return;
  var ops=g.ops;
  if(verb&&quiet){trouble('options -l and -s are incompatible');return}
  if(!ops.length){trouble("missing operand after 'cmp'");return}
  if(ops.length>4){trouble("extra operand '"+ops[4]+"'");return}
  for(var q=2;q<ops.length;q++){var sk=num(ops[q]);if(sk===null){trouble("invalid --ignore-initial value '"+ops[q]+"'");return}skip[q-2]=sk}
  var F=[ops[0],ops[1]===undefined?'-':ops[1]],B=[null,null],inFile=!!(P.stdin()&&P.stdin().from); /* inFile: standard input is a file (< f), not a pipe */
  for(var f=0;f<2;f++){if(F[f]==='-')continue;var n=openOr('cmp',F[f]);if(!n){P.queue(function(){P.status(2)});return}B[f]=bytesOf(P.text(n))}
  function run(){
    var X=B[0].subarray(Math.min(skip[0],B[0].length)),Y=B[1].subarray(Math.min(skip[1],B[1].length)),len=Math.min(X.length,Y.length,limit),diff=false,R=[];
    function lineAt(Z,k){for(var l=1,i=0;i<k;i++)if(Z[i]===10)l++;return l} /* the line the byte at k is on */
    function ch(c){return c>=128?'M-'+ch(c-128):c<32?'^'+String.fromCharCode(c+64):c===127?'^?':String.fromCharCode(c)} /* sprintc */
    var mx=Math.min(limit,9223372036854775807); /* cmp.c's offset_width: the digits of the most bytes it could compare, from the files whose size it knows (not a pipe) */
    for(var f=0;f<2;f++)if(F[f]!=='-'||inFile)mx=Math.min(mx,B[f].length-skip[f]);
    var wd=mx<10?1:String(mx).length;
    for(var k=0;k<len;k++){
      if(X[k]===Y[k])continue;
      diff=true;
      if(quiet)break;
      if(!verb){P.typeLine(F[0]+' '+F[1]+' differ: byte '+(k+1)+', line '+lineAt(X,k)+(pb?' is '+X[k].toString(8).padStart(3)+' '+ch(X[k])+' '+Y[k].toString(8).padStart(3)+' '+ch(Y[k]):''));break}
      R.push(String(k+1).padStart(wd)+' '+X[k].toString(8).padStart(3)+' '+(pb?ch(X[k]).padEnd(4)+' ':'')+Y[k].toString(8).padStart(3)+(pb?' '+ch(Y[k]):''));
    }
    if(R.length)lines(R);
    var shortOne=X.length<Y.length?0:1;
    if(X.length!==Y.length&&len<limit&&(verb||!diff)){ /* one ended first, with no difference before (with -l, whatever came before) */
      diff=true;
      var Z=shortOne?Y:X,nm=F[shortOne];
      if(!quiet)err('cmp: EOF on '+nm+(Z.length?' after byte '+Z.length+(verb?'':', line '+lineAt(Z,Z.length-1)):' which is empty'));
    }
    P.queue(function(){P.status(diff?1:0)});
  }
  if(B[0]&&B[1]){run();return}
  P.input([],function(L){var s=bytesOf(L);if(!B[0])B[0]=s;if(!B[1])B[1]=s;run()});
});

/* ---------- cat, rm and mkdir, with GNU's messages; the work is the engine's ---------- */
function why(n){return !n?'No such file or directory':n.type==='d'?'Is a directory':'Permission denied'}
cmd('cat','/usr/bin','concatenate files and print on the standard output','cat [OPTION]... [FILE]...',['prints each file in turn, or its standard input. -n numbers the lines. with no file, or when file is -, it reads standard input.','',
  '-A, --show-all   equivalent to -vET','-b, --number-nonblank   number nonempty output lines, overrides -n','-e   equivalent to -vE','-E, --show-ends   display $ at end of each line',
  '-n, --number   number all output lines','-s, --squeeze-blank   suppress repeated empty output lines','-t   equivalent to -vT','-T, --show-tabs   display TAB characters as ^I',
  '-v, --show-nonprinting   use ^ and M- notation, except for LFD and TAB'],function(a){
  var o=opts(a);
  /* cat.c's getopt_long: "benstuvAET", and its long options by a unique prefix; anything else is refused before any input is read */
  var CL=['number-nonblank','number','squeeze-blank','show-nonprinting','show-ends','show-tabs','show-all','help','version'];
  var badS=o.f.replace(/[benstuvAET]/g,'').charAt(0);
  if(badS){P.tryHelp('cat',"invalid option -- '"+badS+"'",1);return}
  for(var lk in o.L){
    var hit=CL.filter(function(n){return n.indexOf(lk)===0});
    if(CL.indexOf(lk)>=0)continue;
    if(hit.length===1){o.L[hit[0]]=o.L[lk];delete o.L[lk];continue}
    if(!hit.length){P.tryHelp('cat',"unrecognized option '--"+lk+"'",1);return}
    P.tryHelp('cat',"option '--"+lk+"' is ambiguous; possibilities:"+hit.map(function(n){return " '--"+n+"'"}).join(''),1);return;
  }
  var all=o.has('A','show-all'),nb=o.has('b','number-nonblank'),num=nb||o.has('n','number'),k=0,bad=false,cont=false,blank=false;
  var V=all||o.has('v','show-nonprinting')||o.has('e')||o.has('t'),E=all||o.has('E','show-ends')||o.has('e'),T=all||o.has('T','show-tabs')||o.has('t'),sq=o.has('s','squeeze-blank');
  function vis(l){ /* cat.c's -v: each byte as ^X, ^? or M- before it. A line already of UTF-8 bytes (printf '\303\251') is its bytes; other text, its UTF-8 */
    if(!V&&!T)return l;
    var b=l,r='';
    if(V&&/[^\x00-\x7f]/.test(l)){var asBytes=!/[^\x00-\xff]/.test(l);if(asBytes)try{decodeURIComponent(escape(l))}catch(e){asBytes=false}if(!asBytes)b=unescape(encodeURIComponent(l))}
    for(var i=0;i<b.length;i++){
      var c=b.charCodeAt(i);
      if(c===9){r+=T?'^I':'\t';continue}
      if(!V){r+=b.charAt(i);continue}
      if(c>=128){r+='M-';c-=128}
      r+=c<32?'^'+String.fromCharCode(c+64):c===127?'^?':String.fromCharCode(c);
    }
    return r;
  }
  function put(L){ /* a last line with no newline stays open, and the next file goes on in it without a number of its own */
    var R=[];
    L.forEach(function(l,i){
      var first=i===0&&cont,last=i===L.length-1&&L.open;
      if(sq&&l===''&&!first){if(blank)return;blank=true}else if(l!==''||first)blank=false;
      var x=vis(l)+(E&&!last?'$':'');
      if(num&&!first&&!(nb&&l===''))x=String(++k).padStart(6)+'\t'+x;
      R.push(x);
    });
    R.open=L.open;if(L.raw)R.raw=true;if(L.length)cont=!!L.open;P.say(R)} /* raw: a file of bytes goes on down a pipe as its bytes */
  if(!o.ops.length){P.input([],put);return}
  var kb=false; /* once - has read the keyboard, the rest waits for it */
  o.ops.forEach(function(x){
    function one(){
      var n=P.unread(P.find(x));
      if(!n||n.prot||n.type==='d'){err('cat: '+x+': '+(!n&&P.shut(x)?'Permission denied':why(n)));bad=true;return}
      if(n.bin)P.typeLine('\u007fELF^B^A^A^@^@^@^@^@^@^@^@^@^C^@>^@^A^@^@^@','dim');
      else if(P.zeroDev(n))P.zeroFlow(Infinity); /* /dev/zero: NUL bytes until it is stopped */
      else put(P.text(n));
    }
    if(x==='-'){P.input([],put);if(!P.stdin())kb=true;return}
    if(kb)P.queue(one);else one();
  });
  if(kb)P.queue(function(){if(bad)P.status(1)});else if(bad)P.status(1);
},{core:true,help:'print a file'});
P.setup(function(){
  var rm=P.cmds.rm;
  if(rm)P.cmds.rm=function(a,raw,w){ /* what plainly cannot go is refused here, as GNU words it; the rest goes to the engine */
    var g=gopts('rm',a,'dfirvIR',['force/f','interactive?','one-file-system','no-preserve-root','preserve-root?','-presume-input-tty','recursive/r','dir/d','verbose/v','help','version'],'',null,
      function(t){return P.tryHelp('rm',t,1,true)});if(!g)return; /* coreutils 9.7 rm.c's options: any other is getopt's complaint, before anything is removed */
    var o=opts(a),force=!!g.o.f,rec=!!(g.o.r||g.o.R),keep=[];
    if(!o.ops.length){if(!force)P.tryHelp('rm','missing operand',1,true);return}
    var wreck=P.wreck.on&&P.isRoot(); /* root, where the machine can be wrecked: nothing is held back but what the kernel holds */
    o.ops.forEach(function(x){
      var n=P.find(x,true,false,true),abs=P.norm(x); /* lstat: a symbolic link goes, not what it names */
      if(!n){if(!force){err("rm: cannot remove '"+x+"': No such file or directory");P.status(1)}return}
      if(n.type==='d'&&!rec){err("rm: cannot remove '"+x+"': Is a directory");P.status(1);return}
      if(n===P.root&&wreck){ /* GNU's --preserve-root, on unless --no-preserve-root */
        if(!o.L['no-preserve-root']){err("rm: it is dangerous to operate recursively on '/'");err('rm: use --no-preserve-root to override this failsafe');P.status(1);return}
        Object.keys(n.kids).forEach(function(k){sweep(n.kids[k],'/'+k,'/'+k,n,k)});
        P.status(1);return; /* / itself stays */
      }
      if(wreck&&rec&&n.type==='d'&&n.parent===P.find(P.dirOf(abs),true)){sweep(n,x,abs,P.find(P.dirOf(abs),true),abs.split('/').pop());return}
      if(n!==P.root&&!n.prot&&P.immutable(abs)){P.notPermitted('rm',x);P.status(1);return}
      if(n===P.root||n.prot||!P.canWrite(abs)){err("rm: cannot remove '"+x+"': Permission denied");P.status(1);return}
      if(rec&&n.type==='d'&&fixed(n)){sweep(n,x,abs,P.find(P.dirOf(abs),true),abs.split('/').pop());return}
      keep.push(x);
    });
    if(keep.length)rm((rec?['-r']:[]).concat(keep),raw,w);
  };
  function fixed(n){ /* anything immutable in the tree (by its own place, not through a link) */
    return n.ro||n.type==='d'&&Object.keys(n.kids).some(function(k){var x=n.kids[k];return x.parent===n&&x.name===k&&fixed(x)});
  }
  function sweep(n,x,abs,up,key,shut){ /* rm -r over a tree that holds immutable things, as GNU's does it: what can go goes, and each
                                       immutable thing, and the folders it keeps, stays, named once (its folders are not tried again).
                                       shut: a locked folder above up, which nobody gets through */
    if(n.ro||up.ro){P.notPermitted('rm',x);P.status(1);return false}
    var all=true,wreck=P.wreck.on&&P.isRoot(),mount=wreck&&n.type==='d'&&n.parent===up&&n.name===key&&P.wreck.mounts.indexOf(abs)>=0;
    if(mount&&P.wreck.virtual.indexOf(abs)>=0){err("rm: cannot remove '"+x+"': Device or resource busy");P.status(1);return false} /* the kernel's own (proc, sysfs, devtmpfs, a tmpfs): nothing in it is on the disk */
    if(n.type==='d'&&n.parent===up&&n.name===key)Object.keys(n.kids).sort().forEach(function(k){if(!sweep(n.kids[k],x+'/'+k,abs+'/'+k,n,k,shut||up.prot))all=false});
    if(!all)return false;
    if(mount){err("rm: cannot remove '"+x+"': Device or resource busy");P.status(1);return false} /* another file system is mounted on it */
    if(n.prot||shut||n.parent===up&&n.name===key&&!P.mayAlter(n)||!P.mayPut(up)||P.inUse(abs)&&!wreck){err("rm: cannot remove '"+x+"': Permission denied");P.status(1);return false}
    delete up.kids[key];return true;
  }
});
P.setup(function(){ /* /usr/bin/kill, run by its path, is procps-ng 4.0.4's kill.c, not the shell's: its own options (getopt_long "l::Ls:hVq:", with opterr 0)
  and its own usage, after a -SIGNAL word is taken out (skill_sig_option). Signals sent go as the shell's kill sends them */
  var k=P.cmds.kill;if(!k)return;
  P.cmds.kill=function(a,raw,w){
    if(!w||String(w[0]).indexOf('/')<0)return k.apply(this,arguments);
    var U=['','Usage:',' kill [options] <pid> [...]','','Options:',' <pid> [...]            send signal to every <pid> listed',' -<signal>, -s, --signal <signal>',
      '                        specify the <signal> to be sent',' -q, --queue <value>    integer value to be sent with the signal',' -l, --list=[<signal>]  list all signal names, or convert one to a name',
      ' -L, --table            list all signal names in a nice table','',' -h, --help     display this help and exit',' -V, --version  output version information and exit','','For more details see kill(1).'];
    function bad(t){if(t!==null)err(w[0]+': invalid argument '+t);U.forEach(function(l){err(l)});P.queue(function(){P.status(1)})}
    if(!a.length){bad(null);return}
    var A=a.slice(),LONG=['list','table','signal','help','version','queue'];
    for(var i=0;i<A.length;i++)if(A[i].charAt(0)==='-'&&/^(?:SIG)?(?:\d+|HUP|INT|QUIT|ILL|TRAP|ABRT|IOT|BUS|FPE|KILL|USR1|SEGV|USR2|PIPE|ALRM|TERM|STKFLT|CHLD|CLD|CONT|STOP|TSTP|TTIN|TTOU|URG|XCPU|XFSZ|VTALRM|PROF|WINCH|IO|POLL|PWR|SYS|EXIT|RTMIN|RTMAX)$/i.test(A[i].slice(1))){A.splice(i,1);break}
    for(i=0;i<A.length;i++){var x=A[i],o=null;
      if(x==='--')break;
      if(/^--./.test(x)){var nm=x.slice(2).split('=')[0],M=LONG.filter(function(l){return l.indexOf(nm)===0}),eq=x.indexOf('=')>0;
        if(LONG.indexOf(nm)>=0)M=[nm];
        if(M.length!==1){bad('\u0000');return} /* optopt is 0 for a long option it does not know: %c prints a NUL */
        o=M[0]==='table'?'L':M[0]==='version'?'V':M[0].charAt(0);
        if((o==='s'||o==='q')&&!eq&&++i>=A.length){bad(o);return}
      }
      else if(/^-./.test(x)){
        for(var j=1;j<x.length;j++){var c=x.charAt(j);
          if('lLshVq'.indexOf(c)<0){if(/\d/.test(c))return k.apply(this,arguments);bad(c);return} /* a digit: a negative process number, sent to */
          if(c==='s'||c==='q'){if(j===x.length-1&&++i>=A.length){bad(c);return}o=o||c;break}
          o=o||c;if(/[lLhV]/.test(c)){if(c==='l'&&j<x.length-1)o='l=';break}
        }
      }
      if(o==='l'&&(x.indexOf('=')>0||i+1<A.length&&A[i+1].charAt(0)!=='-'))o='l='; /* -l with a signal to name or number: as the shell's */
      if(o==='h'){lines(U);return}
      if(o==='V'){P.typeLine('kill from procps-ng 4.0.4');return}
      if(o==='l'){lines(['HUP INT QUIT ILL TRAP ABRT BUS FPE KILL USR1 SEGV USR2 PIPE ALRM TERM STKFLT','CHLD CONT STOP TSTP TTIN TTOU URG XCPU XFSZ VTALRM PROF WINCH POLL PWR SYS']);return}
      if(o==='L'){var N='HUP INT QUIT ILL TRAP ABRT BUS FPE KILL USR1 SEGV USR2 PIPE ALRM TERM STKFLT CHLD CONT STOP TSTP TTIN TTOU URG XCPU XFSZ VTALRM PROF WINCH POLL PWR SYS'.split(' '),T=[];
        N.forEach(function(n,q){if(q%7===0)T.push('');T[T.length-1]+=String(q+1).padStart(2)+' '+n.padEnd(8)});lines(T);return} /* pretty_print_signals: "%2d %-8s", seven a line */
      if(o==='l=')break;
    }
    return k.apply(this,arguments);
  };
});
P.setup(function(){ /* Debian's clear is ncurses 6.5's clear.c: getopt "T:Vx"; a bad option, or any word that is not one, gets its usage on standard error,
  status 1, and the glass is not cleared; -V its version */
  var c0=P.cmds.clear;if(!c0)return;
  P.cmds.clear=function(a){
    var ops=0;
    function use(t){if(t)err('clear: '+t);['Usage: clear [options]','','Options:','  -T TERM     use this instead of $TERM','  -V          print curses-version','  -x          do not try to clear scrollback'].forEach(function(l){err(l)});P.queue(function(){P.status(1)})}
    for(var i=0;i<a.length;i++){var x=a[i];
      if(x==='--'){ops+=a.length-i-1;break}
      if(x.charAt(0)!=='-'||x==='-'){ops++;continue}
      for(var j=1;j<x.length;j++){var c=x.charAt(j);
        if(c==='T'){if(j===x.length-1&&++i>=a.length){use("option requires an argument -- 'T'");return}break}
        if(c==='V'){P.typeLine('ncurses 6.5.20250216');return}
        if(c!=='x'){use("invalid option -- '"+c+"'");return}
      }
    }
    if(ops){use(null);return}
    return c0.apply(this,arguments);
  };
});
cmd('mkdir','/usr/bin','make directories','mkdir [OPTION]... DIRECTORY...',['makes each directory named. -p makes any parents that are missing too, and does not mind if it is there already.','',
  '-m, --mode=MODE   set file mode (as in chmod), not a=rwx - umask',
  '-p, --parents   no error if existing, make parent directories as needed',
  '-v, --verbose   print a message for each created directory'],function(a){
  var g=gopts('mkdir',a,'mpvZ',['mode=','parents','verbose','context'],'m');if(!g)return;
  var o={ops:g.ops},par=!!(g.o.p||g.o.parents),verb=!!(g.o.v||g.o.verbose),ms=g.v.mode!==undefined?g.v.mode:g.v.m,mode=null;
  if(ms!==undefined){mode=mkMode(ms);if(mode===null){err('mkdir: invalid mode '+lq(ms));P.status(1);return}}
  if(!o.ops.length){P.tryHelp('mkdir','missing operand',1,true);return}
  o.ops.forEach(function(x){
    var abs=P.norm(x),ex=P.find(abs,true);
    if(x===''){err('mkdir: cannot create directory '+lq('')+': No such file or directory');P.status(1);return} /* mkdir(2) of an empty name: ENOENT, -p or not */
    if(par&&/(^|\/)\.\.?(\/|$)|\/\/|.\/$/.test(x)){walk(x);return} /* . or .. among its parts, // or a / at the end */
    if(ex){if(!par||ex.type!=='d'){err('mkdir: cannot create directory '+lq(x)+': File exists');P.status(1)}return}
    var up=abs,todo=[];
    while(!P.find(up,true)){todo.unshift(up);up=P.dirOf(up)}
    var top=P.find(up,true);
    var tp=x.replace(/\/+$/,'').split('/'),at=function(k){return par?tp.slice(0,tp.length-k).join('/')||'/':x}; /* -p (mkancesdirs): the part it was at when it failed, as typed */
    if(todo.length>1&&!par||top.type!=='d'){err('mkdir: cannot create directory '+lq(at(todo.length))+': '+(top.type!=='d'?'Not a directory':'No such file or directory'));P.status(1);return}
    if(P.immutable(todo[0])){P.notPermitted('mkdir',x);P.status(1);return}
    if(par&&top!==P.root&&(top.prot||!P.may(top,'x'))){err('mkdir: cannot create directory '+lq(at(todo.length))+': Permission denied');P.status(1);return} /* it cannot go into the folder */
    if(!P.canWrite(todo[0])){err('mkdir: cannot create directory '+lq(at(todo.length-1))+': Permission denied');P.status(1);return}
    todo.forEach(function(d,i){
      var last=i===todo.length-1;
      P.put(d,'d',{owner:P.st.user,date:P.now(),mode:last&&mode!==null?P.modeText(mode,'d'):P.newMode('d')}); /* -p's parents: the umask's, and u+wx */
      if(verb){var parts=x.replace(/\/+$/,'').split('/');P.typeLine("mkdir: created directory '"+parts.slice(0,parts.length-(todo.length-1-i)).join('/').replace(/'/g,"'\\''")+"'")}
    });
  });
  function walk(x){ /* -p (mkancesdirs): each part as typed, in turn, from where it is; . and .. are gone through, not made, and each message
                       names the parts up to there as typed (real trixie: mkdir -pv u/../v/w makes u, u/../v and u/../v/w; a//b/ makes a and a//b/) */
    var cs=x.replace(/\/+$/,'').split('/'),pre,pa,pn,k;
    function no(t,why){err('mkdir: cannot create directory '+lq(t)+': '+why);P.status(1)}
    for(k=0;k<cs.length-1;k++){
      if(cs[k]===''||cs[k]==='.'||cs[k]==='..')continue;
      pre=cs.slice(0,k+1).join('/');pa=P.norm(pre);pn=P.find(pa,true);
      if(pn){
        if(pn.type!=='d'){no(pre,'Not a directory');return}
        if(pn!==P.root&&(pn.prot||!P.may(pn,'x'))){no(pre,'Permission denied');return} /* it cannot go into it */
        continue;
      }
      if(P.immutable(pa)){P.notPermitted('mkdir',x);P.status(1);return}
      if(!P.canWrite(pa)){no(pre,'Permission denied');return}
      P.put(pa,'d',{owner:P.st.user,date:P.now(),mode:P.newMode('d')});
      if(verb)P.typeLine("mkdir: created directory '"+pre.replace(/'/g,"'\\''")+"'");
    }
    pa=P.norm(x);pn=P.find(pa,true);
    if(pn){if(pn.type!=='d')no(x,'File exists');return}
    if(P.immutable(pa)){P.notPermitted('mkdir',x);P.status(1);return}
    if(!P.canWrite(pa)){no(x,'Permission denied');return}
    P.put(pa,'d',{owner:P.st.user,date:P.now(),mode:mode!==null?P.modeText(mode,'d'):P.newMode('d')});
    if(verb)P.typeLine("mkdir: created directory '"+x.replace(/'/g,"'\\''")+"'");
  }
});
function mkMode(spec){ /* mkdir -m: modechange.c on a=rwx, the umask only where no who is given; octal as it is, set-id and sticky bits too */
  if(/^[0-7]+$/.test(spec))return parseInt(spec,8)>4095?null:parseInt(spec,8);
  var m=511,ok=true,um=P.umask();
  spec.split(',').forEach(function(c){
    var x=/^([ugoa]*)((?:[-+=][rwxXst]*)+)$/.exec(c);if(!x){ok=false;return}
    var who=x[1],mask=0;if(!who||/[ua]/.test(who))mask|=2496;if(!who||/[ga]/.test(who))mask|=1080;if(!who||/[oa]/.test(who))mask|=519;
    x[2].replace(/([-+=])([rwxXst]*)/g,function(_,op,ps){
      var perm=0;ps.split('').forEach(function(p){if(p==='r')perm|=292;else if(p==='w')perm|=146;else if(p==='x'||p==='X')perm|=73;else if(p==='s')perm|=3072;else if(p==='t')perm|=512});
      perm&=mask;if(!who)perm&=~um;
      if(op==='+')m|=perm;else if(op==='-')m&=~perm;else m=(m&~mask)|perm;
    });
  });
  return ok?m:null;
}

/* ---------- coreutils 9.7's touch, rmdir, ln and readlink, and the options of cp and mv; the copying and moving is the engine's ---------- */
function gopts(me,W,short,longs,argful,each,say){ /* GNU getopt over the words: {o: letters and long names given, v: their arguments, ops}, or null after
                                        saying what is wrong. short: the letters; argful: those taking an argument (and long names in longs with =,
                                        or ? for an optional one). A long name may end /c: it is option c's (so names of one option are not ambiguous).
                                        each(name, argument): called for each option as it comes, false to stop there (null); say: what says a usage error */
  var r={o:{},v:{},ops:[]},end=false;
  function no(t){return say?say(t):P.tryHelp(me,t,1)}
  for(var i=0;i<W.length;i++){
    var x=W[i],m;
    if(end||x==='-'||x.charAt(0)!=='-'){r.ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(x))){
      var nm=function(l){return l.replace(/\/.$/,'').replace(/[=?]$/,'')},L=longs.filter(function(l){return nm(l).indexOf(m[1])===0}),ex=longs.filter(function(l){return nm(l)===m[1]});
      if(ex.length)L=ex;
      if(L.length>1&&L.every(function(l){return /\/.$/.test(l)&&l.slice(-1)===L[0].slice(-1)&&/[=?]?(?=\/.$)/.exec(l)[0]===/[=?]?(?=\/.$)/.exec(L[0])[0]}))L=L.slice(0,1); /* names for the same option (name/c): not ambiguous */
      if(L.length!==1)return no(L.length?"option '"+x+"' is ambiguous; possibilities:"+L.map(function(l){return " '--"+nm(l)+"'"}).join(''):"unrecognized option '"+x+"'"); /* glibc 2.41's words */
      var lv=L[0].replace(/\/.$/,''),k=nm(lv),v=undefined;
      if(/=$/.test(lv)){v=m[2]!==undefined?m[2]:W[++i];if(v===undefined)return no("option '--"+k+"' requires an argument");r.v[k]=v}
      else if(/\?$/.test(lv)){if(m[2]!==undefined)r.v[k]=m[2]} /* an optional argument: only after = */
      else if(m[2]!==undefined)return no("option '--"+k+"' doesn't allow an argument");
      r.o[k]=true;if(/\/.$/.test(L[0]))r.o[L[0].slice(-1)]=true; /* name/c: the long name of option c */
      if(each&&!each(k,v))return null;
      continue;
    }
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j);
      if(short.indexOf(c)<0)return no("invalid option -- '"+c+"'");
      r.o[c]=true;
      if(argful.indexOf(c)>=0){var w=j+1<x.length?x.slice(j+1):W[++i];if(w===undefined)return no("option requires an argument -- '"+c+"'");r.v[c]=w;if(each&&!each(c,w))return null;break}
      if(each&&!each(c))return null;
    }
  }
  return r;
}
function procpsSay(me,U){return function(t){if(t)err(me+': '+t);U.forEach(function(l){err(l)});P.queue(function(){P.status(1)});return null}} /* procps' usage(stderr): getopt's
  complaint (if any), the usage, status 1 */
/* what the programs that load later (later.js) share with these: GNU getopt, reading each file, the messages */
Object.assign(D,{envAll:envAll,ymd:ymd,hms:hms,eximId:eximId,reEsc:reEsc,TT:TT,gopts:gopts,readEach:readEach,openOr:openOr,bytesOf:bytesOf,err:err,lines:lines,why:why,human:human,opts:opts,lq:lq,argmatch:argmatch,lsDate:lsDate,group:group,linkOf:linkOf,into:into,base:base,gwhy:gwhy,TE:TE,TD:TD,isText:isText,toBin:toBin,concat:concat,withCore:withCore});
D.st=function(n){P.queue(function(){P.status(n)})}; /* the exit status, once what the program wrote is out; and an error of one line or more: for the other files */
D.errLines=function(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})};
function gwhy(x){var abs=P.norm(x);return P.shut(x)?'Permission denied':x===''||!P.find(P.dirOf(abs))?'No such file or directory':'Permission denied'} /* why a name could not be made */
function base(x){return P.nameOf(x)||x}
function into(dest,src){var d=P.find(dest);return d&&d.type==='d'?dest.replace(/\/+$/,'')+'/'+base(src):dest} /* a folder: the name inside it */
function when(s){ /* touch -d: the dates GNU's parse_datetime takes that a visitor is likely to type; NaN if not one */
  var now=P.now(),d=new Date(now),m;
  if((m=/^@(-?\d+)$/.exec(s)))return +m[1]*1000;
  if(/^(now|today)$/i.test(s))return +now;
  if(/^yesterday$/i.test(s)){d.setDate(d.getDate()-1);return +d}
  if(/^tomorrow$/i.test(s)){d.setDate(d.getDate()+1);return +d}
  if((m=/^(\d+) (sec|second|min|minute|hour|day|week|month|year)s?( ago)?$/i.exec(s))){
    var n=+m[1]*(m[3]?-1:1),u=m[2].toLowerCase();
    if(u==='month')d.setMonth(d.getMonth()+n);else if(u==='year')d.setFullYear(d.getFullYear()+n);
    else d=new Date(+d+n*{sec:1e3,second:1e3,min:6e4,minute:6e4,hour:36e5,day:864e5,week:6048e5}[u]);
    return +d;
  }
  if((m=/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?$/.exec(s)))return +new Date(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0));
  return NaN;
}
function touchT(s){ /* touch -t [[CC]YY]MMDDhhmm[.ss] */
  var m=/^(\d{2}|\d{4})?(\d\d)(\d\d)(\d\d)(\d\d)(?:\.(\d\d))?$/.exec(s);
  if(!m)return NaN;
  var y=m[1]===undefined?P.now().getFullYear():m[1].length===4?+m[1]:+m[1]<69?2000+ +m[1]:1900+ +m[1],d=new Date(y,+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0));
  return d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?+d:NaN;
}
cmd('touch','/usr/bin','change file timestamps','touch [OPTION]... FILE...',['updates the access and modification times of each FILE to the current time. a FILE that does not exist is created empty, unless -c is supplied.','',
  '-a   change only the access time',
  '-c, --no-create   do not create any files',
  '-d, --date=STRING   parse STRING and use it instead of current time: 2025-08-21 10:14, yesterday, 3 days ago, @seconds',
  '-m   change only the modification time',
  '-r, --reference=FILE   use this file\'s times instead of current time',
  '-t [[CC]YY]MMDDhhmm[.ss]   use specified time instead of current time'],function(a,raw,w){
  var g=gopts('touch',w.slice(1),'acdfhmrt',['no-create','date=','reference=','time=','no-dereference'],'drt');
  if(!g)return;
  var t=null;
  if(g.v.d!==undefined||g.v.date!==undefined){var s=g.v.date!==undefined?g.v.date:g.v.d;t=when(s);if(isNaN(t)){err('touch: invalid date format '+lq(s));return}}
  if(g.v.t!==undefined){t=touchT(g.v.t);if(isNaN(t)){err('touch: invalid date format '+lq(g.v.t));return}}
  var rf=g.v.reference!==undefined?g.v.reference:g.v.r;
  if(rf!==undefined){var rn=P.find(rf);if(!rn){err("touch: failed to get attributes of '"+rf+"': "+P.why(rf,true));return}t=+rn.date}
  if(!g.ops.length){P.tryHelp('touch','missing file operand');return}
  g.ops.forEach(function(x){
    var n=P.find(x,true);
    if(!n&&(g.o.c||g.o['no-create']))return;
    if(n&&n.type==='d'){if(n.prot||!P.mayAlter(n)){err("touch: cannot touch '"+x+"': Permission denied");return}n.date=t===null?P.now():new Date(t);return} /* a folder's times */
    if(n&&P.unwritable(n)&&!P.isImmutable(n)&&n.owner===P.st.user){n.date=t===null?P.now():new Date(t);return} /* utimensat(2): the owner sets the times of a file it may not write */
    if(!P.writeFile(x,[],true)){if(P.immutable(P.norm(x),true))P.notPermitted('touch',x);else err("touch: cannot touch '"+x+"': "+(n?'Permission denied':gwhy(x)));return}
    if(t!==null)P.find(x,true).date=new Date(t);
  });
});
cmd('rmdir','/usr/bin','remove empty directories','rmdir [OPTION]... DIRECTORY...',['removes each directory named, if it is empty.','',
  '--ignore-fail-on-non-empty   ignore each failure to remove a non-empty directory',
  '-p, --parents   remove DIRECTORY and its ancestors; e.g., \'rmdir -p a/b\' is similar to \'rmdir a/b a\'',
  '-v, --verbose   output a diagnostic for every directory processed'],function(a,raw,w){
  var g=gopts('rmdir',w.slice(1),'pv',['ignore-fail-on-non-empty','parents','verbose'],'');
  if(!g)return;
  var par=g.o.p||g.o.parents,verb=g.o.v||g.o.verbose,ign=g.o['ignore-fail-on-non-empty'];
  if(!g.ops.length){P.tryHelp('rmdir','missing operand');return}
  function one(x,up){ /* rmdir(2) on the name x: true if it went. up: a folder above an operand (remove_parents says "directory") */
    var n=P.find(x,true,false,true),abs=P.norm(x),why=null;
    if(verb)P.typeLine("rmdir: removing directory, '"+x+"'");
    if(!n)why=P.why(x,true);
    else if(n.type!=='d')why='Not a directory';
    else if(/(^|\/)\.$/.test(x))why='Invalid argument';
    else if(P.st.cwd===abs||P.st.cwd.indexOf(abs+'/')===0||P.inUse(P.pathOf(n)))why='Device or resource busy';
    else if(!n.prot&&P.immutable(abs)){P.notPermitted('rmdir',x);return false}
    else if(!n.prot&&Object.keys(n.kids).length){if(ign)return false;why='Directory not empty'}
    else if(n.prot||n===P.root||!P.canWrite(abs))why='Permission denied';
    if(why){err('rmdir: failed to remove '+(up?'directory ':'')+"'"+x+"': "+why);return false}
    P.unlink(abs);
    return true;
  }
  g.ops.forEach(function(x){
    if(!one(x)||!par)return;
    for(var p=x.replace(/\/+$/,'');/\/[^\/]/.test(p);){p=p.replace(/\/+[^\/]*$/,'');if(!p||!one(p,true))break} /* then each folder above it in the name */
  });
});
P.setup(function(){ /* cp and mv: GNU's -i -f -n -v, cp's -r, and more than one source into a folder; the rest is the engine's */
  ['cp','mv'].forEach(function(v){
    var run=P.cmds[v];
    if(!run)return;
    if(P.man[v])P.man[v].desc=(v==='cp'?['copies SOURCE to DEST, or each SOURCE into DIRECTORY. a directory is copied only with -r, and everything in it with it.']:
      ['renames SOURCE to DEST, or moves each SOURCE into DIRECTORY.']).concat(['',
      '-f, --force   do not prompt before overwriting',
      '-i, --interactive   prompt before overwrite',
      '-n, --no-clobber   do not overwrite an existing file'],v==='cp'?['-p   preserve the mode and the time of last change (and for root the owner too)','-R, -r, --recursive   copy directories recursively']:[],[
      '-v, --verbose   explain what is being done','',
      'if you specify more than one of -i, -f, -n, only the final one takes effect'+(v==='cp'?'; -n wins over -i.':'.')]);
    P.cmds[v]=function(a,raw,w){
      var g=gopts(v,w.slice(1),v==='cp'?'finvprR':'finv',['interactive','force','no-clobber','verbose','recursive'],'');
      if(!g)return;
      var mode=null;
      w.slice(1).forEach(function(x){if(/^-[^-]/.test(x))x.slice(1).split('').forEach(function(c){if(/[fin]/.test(c))mode=c});else if(/^--(interactive|force|no-clobber)$/.test(x))mode={interactive:'i',force:'f','no-clobber':'n'}[x.slice(2)]}); /* the last of them counts */
      if(v==='cp'&&(g.o.n||g.o['no-clobber']))mode='n'; /* cp: -n over -i */
      var O=g.ops;
      if(!O.length){P.tryHelp(v,'missing file operand');return}
      if(O.length<2){P.tryHelp(v,"missing destination file operand after '"+O[0]+"'");return}
      var dest=O[O.length-1],dn=P.find(dest);
      if(O.length>2&&(!dn||dn.type!=='d')){err(v+": target '"+dest+"': "+(dn?'Not a directory':'No such file or directory'));return}
      var verb=g.o.v||g.o.verbose;
      (function next(i){
        if(i>=O.length-1)return;
        var src=O[i],to=into(dest,src),there=P.find(to,true,false,true),sn=P.find(src,true,false,true),was=there&&there.date;
        function go(){
          var A=[src,dest],dir=v==='cp'&&sn&&sn.type==='d';
          A.rec=!!(g.o.r||g.o.R||g.o.recursive);A.verb=!!verb;A.keep=!!g.o.p;A.force=mode==='f'; /* cp -r: the engine's copies the folder, and with -v says each thing it copies */
          run(A,raw,[v,src,dest]);
          var t=P.find(to,true,false,true);
          if(verb&&!dir&&t&&(v==='cp'?sn&&t!==sn&&(!there||t.date!==was):t===sn&&!P.find(src,true,false,true)))P.typeLine((v==='mv'?'renamed ':'')+"'"+src+"' -> '"+to+"'"); /* once it is done */
          next(i+1);
        }
        if(there&&sn&&there!==sn&&mode==='n'){next(i+1);return} /* skipped, quietly */
        var shut=there&&sn&&there!==sn&&P.unwritable(there); /* a file there it may not write: mv asks whether to replace it
          when it may ask (the keyboard, and no -f), cp -i says so in its question; the mode as coreutils' copy.c prints it */
        var q=shut&&(v==='mv'?mode==='i'||mode===null&&P.stdin()===null:mode==='i')?(v==='mv'?"mv: replace '"+to+"', overriding mode 0"+P.octMode(there)+' ('+P.modeOf(there).slice(1)+')? ':
          "cp: unwritable '"+to+"' (mode 0"+P.octMode(there)+', '+P.modeOf(there).slice(1)+'); try anyway? '):null;
        if(!q&&there&&sn&&there!==sn&&mode==='i')q=v+": overwrite '"+to+"'? ";
        if(q){P.ask(q,function(l){if(l===P.INT)return;if(l&&/^y/i.test(l))go();else next(i+1)});return}
        go();
      })(0);
    };
  });
});
cmd('ln','/usr/bin','make links between files','ln [OPTION]... [-T] TARGET LINK_NAME',['makes LINK_NAME a hard link to TARGET, or with -s a symbolic link. with one TARGET and no LINK_NAME, the link is made in the current directory; with more than one, in the last argument, a directory.','',
  '-f, --force   remove existing destination files',
  '-n, --no-dereference   treat LINK_NAME as a normal file if it is a symbolic link to a directory',
  '-s, --symbolic   make symbolic links instead of hard links',
  '-T, --no-target-directory   treat LINK_NAME as a normal file always',
  '-v, --verbose   print name of each linked file',
  'hard links to a file of someone else\'s that you may not read and write are refused, as Linux\'s fs.protected_hardlinks has it.'],function(a,raw,w){
  var g=gopts('ln',w.slice(1),'fnsTv',['force','no-dereference','symbolic','no-target-directory','verbose'],'');
  if(!g)return;
  var O=g.ops,sym=g.o.s||g.o.symbolic,force=g.o.f||g.o.force,flat=g.o.T||g.o['no-target-directory'],nod=g.o.n||g.o['no-dereference'];
  if(!O.length){P.tryHelp('ln','missing file operand');return}
  if(O.length===1)O=O.concat(['.']);
  var dest=O[O.length-1],dn=nod?P.find(dest,true,true,true):P.find(dest);
  if(flat&&O.length>2){P.tryHelp('ln',"extra operand '"+O[2]+"'");return}
  if(O.length>2&&(!dn||dn.type!=='d')){err("ln: target '"+dest+"': "+(dn?'Not a directory':'No such file or directory'));return}
  O.slice(0,-1).forEach(function(src){
    var name=!flat&&dn&&dn.type==='d'?(dest==='.'&&O.length===2&&g.ops.length===1?base(src):dest.replace(/\/+$/,'')+'/'+base(src)):dest,abs=P.norm(name),
        ex=P.find(abs,true,false,true),kind=sym?'symbolic link':'hard link';
    if(sym&&src.length>4095){err("ln: failed to create symbolic link '"+name+"' -> '"+src+"': File name too long");return} /* symlinkat: a target of PATH_MAX (4096) or more, before it looks at the name */
    if(!sym){ /* the file first: it must be there, and not a folder */
      var n=P.find(src);
      if(!n){err("ln: failed to access '"+src+"': "+P.why(src,true));return}
      if(n.type==='d'){err('ln: '+src+': hard link not allowed for directory');return}
    }
    if(name===''){err('ln: failed to create '+kind+" ''"+(sym?'':" => '"+src+"'")+': No such file or directory');return} /* linkat(2) or symlinkat(2) to an empty name: ENOENT */
    if(ex&&!force){err("ln: failed to create "+kind+" '"+name+"': File exists");return}
    if(!sym&&ex===n){err("ln: '"+src+"' and '"+name+"' are the same file");return}
    if(!sym&&P.st.user!=='root'&&n.owner!==P.st.user&&!(n.type==='f'&&!n.dev&&!/s/.test(P.modeOf(n).charAt(3))&&P.modeOf(n).slice(7,9)==='rw')){P.notPermitted('ln',name,src);return} /* may_linkat: protected_hardlinks */
    if(!sym&&P.isImmutable(n)||P.immutable(abs)){if(sym)err("ln: failed to create symbolic link '"+name+"': Operation not permitted");else P.notPermitted('ln',name,src);return}
    if(!P.canWrite(abs)){err('ln: failed to create '+kind+" '"+name+"'"+(sym?'':" => '"+src+"'")+': '+gwhy(name));return}
    if(ex)P.unlink(abs);
    if(sym)P.symlink(abs,src,'lrwxrwxrwx');
    else P.find(P.dirOf(abs),true).kids[abs.split('/').pop()]=n;
    if(g.o.v||g.o.verbose)P.typeLine("'"+name+"' "+(sym?'->':'=>')+" '"+src+"'");
  });
});
cmd('readlink','/usr/bin','print resolved symbolic links or canonical file names','readlink [OPTION]... FILE...',['prints the value of each symbolic link FILE. with nothing to print (FILE is no link), it fails quietly.','',
  '-f, --canonicalize   canonicalize by following every symlink in every component of the given name recursively; all but the last component must exist',
  '-e, --canonicalize-existing   canonicalize by following every symlink in every component of the given name recursively, all components must exist',
  '-n, --no-newline   do not output the trailing delimiter'],function(a,raw,w){
  var g=gopts('readlink',w.slice(1),'efmnqsvz',['canonicalize','canonicalize-existing','canonicalize-missing','no-newline','quiet','silent','verbose','zero'],'');
  if(!g)return;
  if(!g.ops.length){P.tryHelp('readlink','missing operand');return}
  var canon=g.o.f||g.o.canonicalize||g.o.e||g.o['canonicalize-existing'],L=[],bad=false;
  g.ops.forEach(function(x){
    var abs=P.norm(x);
    if(x===''){bad=true;return} /* an empty name: nothing to print, -f, -e or -m */
    if(canon){
      var n=P.find(abs,true,true),up=!n&&!(g.o.e||g.o['canonicalize-existing'])&&P.find(P.dirOf(abs),true,true);
      if(n)L.push(P.pathOf(n));else if(up&&up.type==='d')L.push((P.pathOf(up)+'/').replace(/\/+$/,'/')+abs.split('/').pop());else bad=true;
      return;
    }
    var l=P.find(abs,true,true,true),t=l&&abs!=='/'?linkOf(abs,l):null;
    if(t!==null&&(l.type==='s'||P.has(D.links,abs)))L.push(t);else bad=true;
  });
  if(g.o.n||g.o['no-newline']){var R=L.slice();R.open=true;P.say(R)}else P.say(L);
  if(bad)P.status(1);
});
/* ---------- lsattr and chattr, e2fsprogs 1.47.2's: the ext4 flags, of which this machine keeps one, i (immutable: the
   engine's ro), which the site owner's files in the guest's home carry. Only root may set or clear it. ---------- */
var E2V='1.47.2 (1-Jan-2025)';
function ext4(n){return (n.type==='f'||n.type==='d')&&!n.dev&&!/^\/(proc|sys|dev|run|tmp)(\/|$)/.test(P.pathOf(n))} /* tmpfs and the kernel's: no flags (ENOTTY, said as EOPNOTSUPP) */
function attrs(n,long,noe){return long?(n.ro?'Immutable, Extents':'Extents'):'----'+(n.ro?'i':'-')+'---------'+(noe?'-':'e')+'-------'} /* print_flags: i and e of its 22 */
function lstatOf(x){ /* what lstat finds at x: the node, whether the name is a link to it, and its path */
  var abs=P.norm(x),n=P.find(abs,true,false,true);
  if(!n)return null;
  if(n===P.root)return {n:n,link:false,abs:abs};
  return {n:n,link:!!linkOf(abs,n),abs:abs};
}
function kidOf(e,k){var n=e.n.kids[k],abs=join(e.abs,k);return {n:n,link:!!linkOf(abs,n),abs:abs}} /* lstatOf of the name k in the folder e, without going back to / */
function join(dir,k){return (/\/$/.test(dir)?dir:dir+'/')+k} /* a name in a folder: dir/k, and /k in / */
function e2out(){ /* what goes out, in its order with the complaints */
  var B=[];
  return {say:function(l){B.push(l)},err:function(s){if(B.length)P.say(B.splice(0));err(s)},end:function(){if(B.length)P.say(B.splice(0))}};
}
cmd('lsattr','/usr/bin','list file attributes on a Linux second extended file system','lsattr [ -RVadlpv ] [ files...  ]',
  'lists the attributes of each file, or of what is in each directory named (and with no name, of the working directory). -a includes names starting with a dot, -d lists a directory itself, -R goes down into directories, -l spells the attributes out. i is the immutable attribute: nobody, root included, may change, rename or remove the file, or add to or take from the directory, until root clears it with chattr -i.',function(a){
  var o=opts(a),bad=o.f.replace(/[RVadlpv]/g,'').charAt(0)||(Object.keys(o.L).length?'-':''),st=0,O=e2out();
  if(bad){err("lsattr: invalid option -- '"+bad+"'");err('Usage: lsattr [-RVadlpv] [files...]');P.status(1);return}
  var R=o.has('R'),all=o.has('a'),dirs=o.has('d'),long=o.has('l'),gen=o.has('v'),proj=o.has('p');
  if(o.has('V'))err('lsattr '+E2V);
  function list(name,e){ /* list_attributes: fgetflags opens the file, so a locked one is refused */
    var n=e.n;
    if(e.link||!ext4(n)){O.err('lsattr: Operation not supported While reading flags on '+name);return false}
    if(n.prot){O.err('lsattr: Permission denied While reading flags on '+name);return false}
    O.say((proj?'    0 ':'')+(gen?String(P.ino(P.pathOf(n))*2654435761%4294967296>>>0).padEnd(10)+' ':'')+(long?name.padEnd(28)+' '+attrs(n,true):attrs(n)+' '+name));
    return true;
  }
  function walk(name,d){ /* iterate_on_dir: an unreadable directory fails quietly */
    if(d.prot)return false;
    var pre=join(name,''),at=join(P.pathOf(d),'');
    ['.','..'].concat(Object.keys(d.kids).sort()).filter(function(k){return all||k.charAt(0)!=='.'}).forEach(function(k){
      var dot=k==='.'||k==='..',n=k==='.'?d:k==='..'?d.parent:d.kids[k],path=pre+k,e={n:n,link:!dot&&!!linkOf(at+k,n)};
      list(path,e);
      if(R&&n.type==='d'&&!e.link&&!dot){O.say('');O.say(path+':');walk(path,n);O.say('')}
    });
    return true;
  }
  (o.ops.length?o.ops:['.']).forEach(function(x){
    var e=lstatOf(x);
    if(!e){O.err('lsattr: No such file or directory while trying to stat '+x);st=1;return}
    if(e.n.type==='d'&&!e.link&&!dirs){if(!walk(x,e.n))st=1}
    else if(!list(x,e))st=1;
  });
  O.end();P.status(st);
},{noHelpFlag:true});
cmd('chattr','/usr/bin','change file attributes on a Linux file system','chattr [ -RVf ] [ -v version ] [ -p project ] [ mode ] files...',
  'changes the attributes of each file: +i sets the immutable attribute, -i clears it, =i makes it the only one. -R goes down into directories, -V says what it set, -f keeps quiet about what fails. only root may set or clear i; the immutable attribute stops root too, until it is cleared.',function(a){
  var W=a.slice(),i=0,R=false,V=false,f=false,rf='',af='',sf='',ver=false,prj=false,st=0,O=e2out();
  function usage(){err('Usage: chattr [-RVf] [-+=aAcCdDeijPsStTuFx] [-p project] [-v version] files...');P.status(1)}
  var FL='ASDacmdeijPsutTCxF';
  for(;i<W.length;i++){
    var x=W[i],c=x.charAt(0),k;
    if(x==='--'){i++;break}
    if(c!=='-'&&c!=='+'&&c!=='=')break;
    for(k=1;k<x.length;k++){
      var ch=x.charAt(k);
      if(c==='-'&&/[RVf]/.test(ch)){if(ch==='R')R=true;else if(ch==='V')V=true;else f=true;continue}
      if(c==='-'&&(ch==='p'||ch==='v')){
        if(++i>=W.length){usage();return}
        if(!/^(0x[0-9a-f]+|0[0-7]*|[1-9]\d*)$/i.test(W[i])){err('chattr: bad '+(ch==='p'?'project':'version')+' - '+W[i]);err('');usage();return}
        if(ch==='p')prj=true;else ver=true;
        continue;
      }
      if(FL.indexOf(ch)<0){usage();return}
      if(c==='-')rf+=ch;else if(c==='+')af+=ch;else sf+=ch;
    }
  }
  if(i>=W.length){usage();return}
  if(sf&&(af||rf)){err('= is incompatible with - and +');P.status(1);return}
  if(rf.split('').some(function(ch){return af.indexOf(ch)>=0})){err("Can't both set and unset same flag.");P.status(1);return}
  if(!(af||rf||sf||ver||prj)){err("Must use '-v', =, - or +");P.status(1);return}
  if(V)err('chattr '+E2V);
  var root=P.st.user==='root';
  function change(name,e){ /* e: what lstat found at name, when chattr -R already has it */
    e=e||lstatOf(name);var n=e&&e.n;
    if(!e){if(!f)O.err('chattr: No such file or directory while trying to stat '+name);return false}
    if(e.link||!ext4(n)){if(!f)O.err('chattr: Operation not supported while reading flags on '+name);return false}
    if(n.prot){if(!f)O.err('chattr: Permission denied while reading flags on '+name);return false}
    var was=!!n.ro,now=sf?sf.indexOf('i')>=0:(was&&rf.indexOf('i')<0)||af.indexOf('i')>=0;
    if(sf||af||rf){
      var noe=sf?sf.indexOf('e')<0:rf.indexOf('e')>=0,why=!root&&(n.owner!==P.st.user||now!==was)?'Operation not permitted': /* FS_IOC_SETFLAGS: the owner's, and i takes CAP_LINUX_IMMUTABLE */
        noe?'Operation not supported':''; /* ext4 will not turn an extent-mapped file back */
      if(V)O.say('Flags of '+name+' set as '+attrs({ro:now},false,noe));
      if(why&&sf)O.err(name+': '+why); /* = says it with perror, and goes on as if it had worked */
      else if(why){if(!f)O.err('chattr: '+why+' while setting flags on '+name);return false}
      else if(now)n.ro=true;
      else delete n.ro;
    }
    if((ver||prj)&&!root&&n.owner!==P.st.user){if(!f)O.err('chattr: Operation not permitted while setting '+(ver?'version':'project')+' on '+name);return false}
    var ok=true;
    if(R&&n.type==='d'&&!e.link)Object.keys(n.kids).sort().forEach(function(k){if(!change(name+'/'+k,kidOf(e,k)))ok=false});
    return ok;
  }
  W.slice(i).forEach(function(x){if(!change(x))st=1});
  O.end();P.queue(function(){P.status(st)}); /* after its complaints: a failed = is said, and still exits 0 */
},{noHelpFlag:true});

/* ---------- ls, as GNU's ---------- */
function sizeOf(n){return n.type==='d'?4096:n.dev?0:P.fsize(n)}
/* coreutils 9.7's du: disk usage, the blocks a file takes (4096-byte ones here, ext4's; nothing for an empty file or a symbolic link), in
   1024-byte units rounded up; --apparent-size and -b its length instead, and nothing for a directory (trixie, as the guest). Each directory
   after what is in it, its entries in the order the directory gives them (fts with no comparison): the order this file system keeps its
   names, which find (find.js) reads them in too */
var DUHELP=["Usage: du [OPTION]... [FILE]...", "  or:  du [OPTION]... --files0-from=F", "Summarize device usage of the set of FILEs, recursively for directories.", "", "Mandatory arguments to long options are mandatory for short options too.", "  -0, --null            end each output line with NUL, not newline", "  -a, --all             write counts for all files, not just directories", "      --apparent-size   print apparent sizes rather than device usage; although", "                          the apparent size is usually smaller, it may be", "                          larger due to holes in ('sparse') files, internal", "                          fragmentation, indirect blocks, and the like", "  -B, --block-size=SIZE  scale sizes by SIZE before printing them; e.g.,", "                           '-BM' prints sizes in units of 1,048,576 bytes;", "                           see SIZE format below", "  -b, --bytes           equivalent to '--apparent-size --block-size=1'", "  -c, --total           produce a grand total", "  -D, --dereference-args  dereference only symlinks that are listed on the", "                          command line", "  -d, --max-depth=N     print the total for a directory (or file, with --all)", "                          only if it is N or fewer levels below the command", "                          line argument;  --max-depth=0 is the same as", "                          --summarize", "      --files0-from=F   summarize device usage of the", "                          NUL-terminated file names specified in file F;", "                          if F is -, then read names from standard input", "  -H                    equivalent to --dereference-args (-D)", "  -h, --human-readable  print sizes in human readable format (e.g., 1K 234M 2G)", "      --inodes          list inode usage information instead of block usage", "  -k                    like --block-size=1K", "  -L, --dereference     dereference all symbolic links", "  -l, --count-links     count sizes many times if hard linked", "  -m                    like --block-size=1M", "  -P, --no-dereference  don't follow any symbolic links (this is the default)", "  -S, --separate-dirs   for directories do not include size of subdirectories", "      --si              like -h, but use powers of 1000 not 1024", "  -s, --summarize       display only a total for each argument", "  -t, --threshold=SIZE  exclude entries smaller than SIZE if positive,", "                          or entries greater than SIZE if negative", "      --time            show time of the last modification of any file in the", "                          directory, or any of its subdirectories", "      --time=WORD       show time as WORD instead of modification time:", "                          atime, access, use, ctime or status", "      --time-style=STYLE  show times using STYLE, which can be:", "                            full-iso, long-iso, iso, or +FORMAT;", "                            FORMAT is interpreted like in 'date'", "  -X, --exclude-from=FILE  exclude files that match any pattern in FILE", "      --exclude=PATTERN    exclude files that match PATTERN", "  -x, --one-file-system    skip directories on different file systems", "      --help        display this help and exit", "      --version     output version information and exit", "", "Display values are in units of the first available SIZE from --block-size,", "and the DU_BLOCK_SIZE, BLOCK_SIZE and BLOCKSIZE environment variables.", "Otherwise, units default to 1024 bytes (or 512 if POSIXLY_CORRECT is set).", "", "The SIZE argument is an integer and optional unit (example: 10K is 10*1024).", "Units are K,M,G,T,P,E,Z,Y,R,Q (powers of 1024) or KB,MB,... (powers of 1000).", "Binary prefixes can be used, too: KiB=K, MiB=M, and so on.", "", "GNU coreutils online help: <https://www.gnu.org/software/coreutils/>", "Report any translation bugs to <https://translationproject.org/team/>", "Full documentation <https://www.gnu.org/software/coreutils/du>", "or available locally via: info '(coreutils) du invocation'"];
function absPath(x){var R=[];((x.charAt(0)==='/'?'':P.st.cwd+'/')+x).split('/').forEach(function(p){if(p==='..')R.pop();else if(p&&p!=='.')R.push(p)});return '/'+R.join('/')} /* the name, absolute, as written (no links followed) */
function humanSi(b){if(b<1000)return String(b);var u='kMGTPE',i=0;b/=1000;while(b>=999.95&&i<5){b/=1000;i++}var r=b<10?Math.ceil(b*10-1e-9)/10:Math.ceil(b-1e-9);if(r>=1000&&i<5){r=1;i++}return (r<10?r.toFixed(1):String(r))+u.charAt(i)}
cmd(['du'],'/usr/bin','estimate file space usage','du [OPTION]... [FILE]...',['summarizes the device usage of each file, recursively for directories. -a counts files too, -s only a total for each, -c adds a grand total, -h prints 1K 234M 2G, -b or --apparent-size the files\' lengths, -d N stops N levels down.'],function(a,raw,w){
  var o={},F=[],B=1024,suf='',app=false,hum=0,depth=null,thr=0,rc=0,end=false;
  function bad(m){P.tryHelp('du',m,1,true)}
  function size(v,opt){var m=/^(\d*)([KMGTPEZYRQ])?(iB|B)?$/.exec(v),U='KMGTPEZYRQ';
    if(!m||(!m[1]&&!m[2])||m[1]&&+m[1]===0||!m[2]&&m[3]){err('du: invalid '+opt+" argument '"+v+"'");P.status(1);return null}
    var base=m[3]==='B'?1000:1024,n=(m[1]?+m[1]:1)*(m[2]?Math.pow(base,U.indexOf(m[2])+1):1);
    return {n:n,s:m[1]||!m[2]?'':m[3]==='B'?(m[2]==='K'?'k':m[2])+'B':m[2]+(m[3]||'')}}
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(end||x==='-'||x.charAt(0)!=='-'){F.push(x);continue}
    if(x==='--'){end=true;continue}
    if(x.slice(0,2)==='--'){
      var m=/^--([^=]+)(=(.*))?$/.exec(x),L=['all','apparent-size','block-size','bytes','total','dereference-args','max-depth','human-readable','inodes','dereference','count-links','no-dereference','separate-dirs','si','summarize','threshold','time','time-style','exclude','exclude-from','one-file-system','null','help','files0-from'].filter(function(k){return k.indexOf(m[1])===0});
      var k=L.indexOf(m[1])>=0?m[1]:L.length===1?L[0]:null;
      if(!k){if(L.length>1){P.tryHelp('du',"option '"+x+"' is ambiguous",1,true);return}P.tryHelp('du',"unrecognized option '"+x+"'",1,true);return}
      var NEED={'block-size':1,'max-depth':1,threshold:1,'time-style':1,exclude:1,'exclude-from':1,'files0-from':1},v=m[2]?m[3]:NEED[k]?a[++i]:null;
      if(NEED[k]&&v===undefined){P.tryHelp('du',"option '--"+k+"' requires an argument",1,true);return}
      if(k==='help'){lines(DUHELP);return}
      if(k==='all')o.a=1;else if(k==='apparent-size')app=true;else if(k==='bytes'){app=true;B=1;suf=''}else if(k==='total')o.c=1;else if(k==='human-readable')hum=1024;else if(k==='si')hum=1000;
      else if(k==='summarize')o.s=1;else if(k==='separate-dirs')o.S=1;else if(k==='block-size'){var z=size(v,'--block-size');if(!z)return;B=z.n;suf=z.s;hum=0}
      else if(k==='max-depth'){if(!/^\d+$/.test(v)){bad('invalid maximum depth '+lq(v));return}depth=+v}else if(k==='threshold'){var t=size(v.replace(/^-/,''),'--threshold');if(!t)return;thr=/^-/.test(v)?-t.n:t.n}
      continue;
    }
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j);
      if(/[BdtX]/.test(c)){var arg=x.slice(j+1)||a[++i];if(arg===undefined){bad("option requires an argument -- '"+c+"'");return}
        if(c==='B'){var y=size(arg,'-B');if(!y)return;B=y.n;suf=y.s;hum=0}else if(c==='d'){if(!/^\d+$/.test(arg)){bad('invalid maximum depth '+lq(arg));return}depth=+arg}
        else if(c==='t'){var tt=size(arg.replace(/^-/,''),'-t');if(!tt)return;thr=/^-/.test(arg)?-tt.n:tt.n}
        break}
      if(c==='a')o.a=1;else if(c==='b'){app=true;B=1;suf='';hum=0}else if(c==='c')o.c=1;else if(c==='h')hum=1024;else if(c==='k'){B=1024;suf='';hum=0}else if(c==='m'){B=1048576;suf='';hum=0}
      else if(c==='s')o.s=1;else if(c==='S')o.S=1;else if(/[0DHLlPx]/.test(c)){}else{bad("invalid option -- '"+c+"'");return}
    }
  }
  if(o.s&&depth!==null&&depth>0){P.tryHelp('du','cannot both summarize and show all entries',1,true);return}
  if(o.s)depth=0;
  function fmt(b){return hum===1024?human(b):hum===1000?humanSi(b):String(Math.ceil(b/B))+suf}
  function own(n,path){var ln=linkOf(path,n);if(ln!==null)return app?String(ln).length:0;if(n.type==='d')return /^\/(proc|sys)(\/|$)/.test(path)?0:app?0:4096;if(/^\/(proc|sys)\//.test(path))return 0;var s=sizeOf(n);return app?s:Math.ceil(s/4096)*4096}
  var out=[],grand=0;
  function show(b,at){if(thr>0?b>=thr:thr<0?b<=-thr:true)out.push(fmt(b)+'\t'+at)}
  function walk(n,at,path,lv){
    var t=own(n,path),sub=0;
    if(n.type==='d'&&linkOf(path,n)===null){
      if(n.prot||!P.may(n,'r')){flush();err("du: cannot read directory '"+at+"': Permission denied");rc=1}
      else{var ok=P.may(n,'x');
        Object.keys(n.kids).forEach(function(k){if(k==='.'||k==='..')return;var c=n.kids[k],p2=(at==='/'?'':at.replace(/\/+$/,''))+'/'+k;
          if(!ok){flush();err("du: cannot access '"+p2+"': Permission denied");rc=1;return}
          var r=walk(c,p2,(path==='/'?'':path)+'/'+k,lv+1);if(c.type==='d'&&o.S)return;t+=r})}
      if(depth===null||lv<=depth)show(t,at);
    }else if(lv===0||o.a&&(depth===null||lv<=depth))show(t,at);
    return t;
  }
  function flush(){if(out.length){lines(out);out=[]}}
  (F.length?F:['.']).forEach(function(x){
    var path=absPath(x),n=P.find(x,true,false,true);
    if(!n){flush();err("du: cannot access '"+x+"': "+(P.find(P.dirOf?P.dirOf(path):'/',true)===null?'No such file or directory':'No such file or directory'));rc=1;return}
    grand+=walk(n,x,path,0);
  });
  if(o.c)out.push(fmt(grand)+'\ttotal');
  flush();P.status(rc);
},{noHelpFlag:true});
function group(n){return n.group||(n.owner==='root'||n.owner==='bin'?'root':n.owner)}
function nsU(u){return D.ns?D.ns.user(u):u} /* an owner as a user namespace (unshare) shows it */
function nsG(g){return D.ns?D.ns.group(g):g}
function linkOf(path,n){ /* a name that is really somewhere else: the merged /usr, os-release, cowthink; and a symbolic link the visitor made */
  if(n&&n.type==='s')return n.sym;
  if(P.has(D.links,path))return D.links[path];
  return null; /* any other second name is a hard link: the file itself */
}
function lsDate(d){
  var now=P.now(),old=now-d>15552e6||d-now>36e5;
  return P.short(d).slice(0,6)+' '+(old?' '+d.getFullYear():hm(d));
}
function vis(x){return x.replace(/\u0005[\s\S]?/g,'').length} /* how wide a name is on the glass: the bold marks take no room */
function columns(names){
  if(P.piped()||!names.length)return names;
  var W=P.columns(),best=[names];
  for(var c=Math.min(names.length,Math.floor(W/3)||1);c>1;c--){
    var rows=Math.ceil(names.length/c),wd=[],tot=0;
    for(var k=0;k<c;k++){
      var col=names.slice(k*rows,(k+1)*rows);if(!col.length)continue;
      wd[k]=col.reduce(function(m,x){return Math.max(m,vis(x))},0)+2;tot+=wd[k];
    }
    if(tot-2<=W){
      best=[];
      for(var r=0;r<rows;r++){
        var l='';
        for(k=0;k<c;k++){var i=k*rows+r;if(i<names.length)l+=(k*rows+r+rows<names.length&&k<c-1?names[i]+' '.repeat(Math.max(0,wd[k]-vis(names[i]))):names[i])}
        best.push(l.replace(/\s+$/,''));
      }
      return best;
    }
  }
  return names;
}
cmd('ls','/usr/bin','list directory contents','ls [OPTION]... [FILE]...',[
  'lists information about the files named, or the current directory, sorted by name.','',
  '-a, --all   do not ignore entries starting with .',
  '-A, --almost-all   like -a, without . and ..',
  '-d, --directory   list directories themselves, not their contents',
  '-F, --classify   append a mark to entries: / for a directory, * for a program, @ for a link',
  '-g, -n, -o   like -l; here they list the owner and group as -l does',
  '-h, --human-readable   with -l, print sizes like 1K 234M 2G',
  '-l          use a long listing format',
  '-r, --reverse   reverse order while sorting',
  '-R, --recursive   list subdirectories recursively',
  '-S          sort by file size, largest first',
  '-t          sort by time, newest first',
  '-1          list one file per line',
  '-f          same as -a -U',
  '-U          do not sort; list entries in directory order',
  '-i, --inode   print the index number of each file',
  '--color[=WHEN], --colour[=WHEN]   color the output WHEN: always, auto (when it goes to the terminal) or never. this terminal has one colour; what is bold in LS_COLORS comes out bold',
  '--group-directories-first   accepted, and changes nothing here',
  '-b -B -c -C -D -G -H -I -k -L -m -N -p -q -Q -s -T -u -v -w -x -X -Z   accepted, and change nothing here'],function(a){
  var o=opts(a),long=/[lgno]/.test(o.f),hum=o.has('h','human-readable'),self=o.has('d','directory'),
      mark=o.has('F','classify'),inode=o.has('i','inode'),one=o.has('1'),rev=o.has('r','reverse'),rec=o.has('R','recursive'),files=[],dirs=[],bad=0;
  /* the last of -f, -U, -t and -S decides the order, and the last of -a, -A and -f which dot names show (coreutils 9.7's ls: -f is -a -U,
     and leaves -l, -s and --color as they are). Unsorted is the order the folder holds its names, . and ..
     first; -r has then nothing to reverse */
  function last(set){for(var i=o.f.length-1;i>=0;i--)if(set.indexOf(o.f.charAt(i))>=0)return o.f.charAt(i);return ''}
  var srt=last('fUtS'),dots=last('aAf'),none=srt==='f'||srt==='U',byT=srt==='t',byS=srt==='S';
  var all=dots==='a'||dots==='f'||!dots&&o.has('a','all'),almost=dots==='A'||!dots&&o.has('A','almost-all');
  var unknown=Object.keys(o.L).filter(function(k){return !/^(all|almost-all|human-readable|directory|classify|inode|reverse|recursive|color|colour|group-directories-first)$/.test(k)})[0];
  /* its status goes after its complaints, each of which makes it 1 as it is written */
  if(unknown){P.tryHelp('ls',"unrecognized option '--"+unknown+"'",2);return}
  var badc=o.f.replace(/[aAbBcCdDfFgGhHiIklLmnNopqQrRsStTuUvwxXZ1]/g,'').charAt(0);
  if(badc){P.tryHelp('ls',"invalid option -- '"+badc+"'",2);return}
  var want=o.ops.length?o.ops:['.'],cw=typeof o.L.color==='string'?o.L.color:typeof o.L.colour==='string'?o.L.colour:o.L.color||o.L.colour?'always':'never';
  var colour=/^(always|yes|force)$/.test(cw)||/^(auto|tty|if-tty)$/.test(cw)&&!P.piped();
  /* --color: the codes the skel .bashrc's dircolors -b put in LS_COLORS (coreutils 9.7's database, which lists vt220). Of each, a VT220 shows
     only the 01, bold: folders (di 01;34), links (ln 01;36), programs (ex 01;32), sockets and doors, devices, broken links, archives (01;31) and
     pictures (01;35). The colours themselves it has none of */
  var ARCH=/\.(7z|ace|alz|apk|arc|arj|bz|bz2|cab|cpio|crate|deb|drpm|dwm|dz|ear|egg|esd|gz|jar|lha|lrz|lz|lz4|lzh|lzma|lzo|pyz|rar|rpm|rz|sar|swm|t7z|tar|taz|tbz|tbz2|tgz|tlz|txz|tz|tzo|tzst|udeb|war|whl|wim|xz|z|zip|zoo|zst|avif|jpg|jpeg|mjpg|mjpeg|gif|bmp|pbm|pgm|ppm|tga|xbm|xpm|tif|tiff|png|svg|svgz|mng|pcx|mov|mpg|mpeg|m2v|mkv|webm|webp|ogm|mp4|m4v|mp4v|vob|qt|nuv|wmv|asf|rm|rmvb|flc|avi|fli|flv|gl|dl|xcf|xwd|yuv|cgm|emf|ogv|ogx)$/i;
  function hue(e,name){ /* the name as ls --color writes it: bold where LS_COLORS has 01 */
    if(!colour)return name;
    var n=e.n,b=!!e.link||n.type==='s'||n.type==='d'||n.type==='c'||n.bin||/^-..[xs]/.test(P.modeOf(n))||ARCH.test(name); /* a link is ln, or or when what it names is gone: both 01 */
    return b?'\u00051'+name+'\u0005z':name;
  }
  function sorter(L){
    if(none)return L;
    L.sort(function(x,y){
      if(byS&&sizeOf(x.n)!==sizeOf(y.n))return sizeOf(y.n)-sizeOf(x.n);
      if(byT&&x.n.date-y.n.date)return y.n.date-x.n.date;
      return x.name<y.name?-1:x.name>y.name?1:0;
    });
    return rev?L.reverse():L;
  }
  /* -i: each name after its inode number, the numbers right-aligned to the widest in the listing (coreutils' inode_number_width) */
  function inos(L){if(!inode)return;var W=0;L.forEach(function(e){e.ino=String(P.ino(e.p));W=Math.max(W,e.ino.length)});L.forEach(function(e){e.ino=e.ino.padStart(W)+' '})}
  function nm(e){return (inode?e.ino:'')+hue(e,e.name)+tag(e)}
  function tag(e){return !mark?'':e.link?'@':e.n.type==='d'?'/':e.n.bin||/^-..x/.test(P.modeOf(e.n))?'*':''}
  function longRows(L){
    var R=L.map(function(e){
      var n=e.n,m=e.link?'lrwxrwxrwx':P.modeOf(n),sz=e.link?e.link.length:sizeOf(n);
      var nl=e.link?1:n.type!=='d'?1:2+Object.keys(n.kids).filter(function(k){return n.kids[k].type==='d'&&n.kids[k].parent===n}).length;
      var lo=e.link&&n.type!=='s'; /* the system's own links are root's; one the visitor made, theirs */
      return {c:[m,String(nl),nsU(lo?'root':n.owner),nsG(lo?'root':group(n)),n.dev?n.dev[0]+', '+n.dev[1]:hum?human(sz):String(sz),lsDate(n.date)],
        name:hue(e,e.name)+(e.link?' -> '+e.link:tag(e)),dim:n.prot&&!e.link,ino:inode?e.ino:''};
    });
    var W=[0,0,0,0,0];
    R.forEach(function(r){for(var i=1;i<5;i++)W[i]=Math.max(W[i],r.c[i].length)});
    return R.map(function(r){
      var t=r.ino+r.c[0]+' '+r.c[1].padStart(W[1])+' '+r.c[2].padEnd(W[2])+' '+r.c[3].padEnd(W[3])+' '+r.c[4].padStart(W[4])+' '+r.c[5]+' '+r.name;
      return r.dim?[t,'dim']:t;
    });
  }
  function total(L){return 'total '+L.reduce(function(t,e){var s=e.link?0:sizeOf(e.n);return t+(e.n.dev?0:Math.ceil(s/4096)*4)},0)}
  want.forEach(function(w){
    var n=P.find(w),abs=P.norm(w),l=P.find(abs,true,true,true),sym=l&&l.type==='s'&&!/\/$/.test(w)?l:null,
        link=abs!=='/'&&!/\/$/.test(w)&&(long||self||sym&&(!n||n.type!=='d'))?linkOf(abs,sym||n):null; /* lstat's, with -l or -d, or when it does not name a folder */
    if(sym&&link){files.push({name:w,n:sym,link:link,p:abs});return}
    if(!n){err("ls: cannot access '"+w+"': "+P.why(w,true));bad=2;return}
    if(link||self||n.type!=='d')files.push({name:w,n:n,link:link,p:abs});
    else dirs.push({name:w.replace(/^~(?=\/|$)/,P.st.home),n:n,arg:true}); /* bash gave ls ~ as the home folder's name. One it cannot open says so in its turn, after the files and their blank line */
  });
  var O=e2out(),first=true;
  function say(L){L.forEach(O.say)}
  if(files.length){
    sorter(files);inos(files);
    if(long)say(longRows(files));
    else say(one?files.map(nm):columns(files.map(nm)));
    if(dirs.length)O.say('');
  }
  /* coreutils' print_dir, a folder at a time. -R (extract_dirs_from_files): then the folders in it, each in full before the next,
     named dir/name ("./src" in "."), never . or .. or a link; every folder is titled, "." too. A folder already on the way down is
     not listed again (its dev and inode in active_dir_set), and opendir fails on a name longer than PATH_MAX */
  var todo=sorter(dirs).reverse(),titled=want.length>1||rec;
  while(todo.length){
    var d=todo.pop(),n=d.n,at=P.pathOf(n);
    if(n.prot||!P.may(n,'r')||d.name.length>=4096){O.err("ls: cannot open directory '"+d.name+"': "+(d.name.length<4096?'Permission denied':'File name too long'));bad=d.arg?2:bad||1;continue} /* one named on the line: status 2 */
    for(var up=d.up,loop=false;up&&!loop;up=up.up)loop=up.n===n;
    if(loop){O.err('ls: '+d.name+': not listing already-listed directory');bad=2;continue}
    var E=Object.keys(n.kids).filter(function(k){return all||almost||k.charAt(0)!=='.'}).map(function(k){
      var kid=n.kids[k];return {name:k,n:kid,link:linkOf(join(at,k),kid),p:join(at,k)};
    });
    sorter(E);
    if(all)E=[{name:'.',n:n,p:at},{name:'..',n:n.parent,p:P.pathOf(n.parent||n)}].concat(E);
    inos(E);
    if(titled){if(!first)O.say('');O.say(d.name+':')}
    first=false;
    if(long){O.say(total(E));say(longRows(E))}
    else say(one?E.map(nm):columns(E.map(nm)));
    if(rec)for(var i=E.length-1;i>=0;i--){
      var e=E[i];
      if(e.n.type==='d'&&!e.link&&e.name!=='.'&&e.name!=='..')todo.push({name:join(d.name,e.name),n:e.n,up:d});
    }
  }
  O.end();
  if(bad)P.queue(function(){P.status(bad)});
},{core:true,help:'list files'});

/* ---------- what every trixie has that the commands above do not cover: coreutils' stat, seq, basename and dirname, libc-bin's locale,
   man-db's whatis and apropos, util-linux's mount and lscpu, iproute2's ss, systemd's timedatectl and loginctl, and wtmpdb's last ---------- */
function statT(d){return ymd(d)+' '+hms(d)+'.'+String(P.hash(String(d.getTime()),999999999)).padStart(9,'0')+' '+P.zoneNum(d)}
function ftype(n,link){return link?'symbolic link':n.type==='d'?'directory':n.dev?(/^b/.test(P.modeOf(n))?'block special file':'character special file'):P.fsize(n)?'regular file':'regular empty file'}
function uidName(u){var r=idOf(u);return r?r.uid:0}
function gidOf(g){var f=P.colonRows('/etc/group').filter(function(x){return x[0]===g})[0];return f?+f[2]:0}
cmd('stat','/usr/bin','display file or file system status','stat [OPTION]... FILE...',['shows the status of each file: its size, blocks, inode, links, mode, owner and times.','',
  '-c, --format=FORMAT   use the specified FORMAT instead of the default: %n name, %s size, %a octal mode, %A mode, %U %u owner, %G %g group, %F type, %i inode, %h links, %y %Y modified',
  '-L, --dereference   follow links',
  '-t, --terse   print the information in terse form'],D.oom('stat',function(a,raw,w){
  var fmt=null,deref=false,terse=false,g=gopts('stat',w.slice(1),'c:Lft',['format=','printf=','dereference','file-system','terse','cached='],'c',function(k,v){if(k==='c'||k==='format'||k==='printf')fmt=k==='printf'?v:v+'\n';else if(k==='L'||k==='dereference')deref=true;else if(k==='t'||k==='terse')terse=true;return true});
  if(!g)return;
  if(!g.ops.length){P.tryHelp('stat','missing operand',1);return}
  var bad=false;
  g.ops.forEach(function(x){
    var abs=P.norm(x),l=P.find(abs,true,true,true),n=deref?P.find(x):l&&l.type==='s'?l:P.find(x),link=!deref&&n?linkOf(abs,n):null;
    if(!n){err("stat: cannot statx '"+x+"': "+P.why(x,true));bad=true;return}
    var sz=link?link.length:sizeOf(n),m=link?'lrwxrwxrwx':P.modeOf(n),oct=link?'777':P.octMode?P.octMode(n):'644',own=nsU(link?'root':n.owner),grp=nsG(link?'root':group(n)),ino=P.ino(abs),nl=n.type==='d'?2+Object.keys(n.kids).filter(function(k){return n.kids[k].type==='d'}).length:1;
    var dev=/^\/(dev)(\/|$)/.test(abs)?'0,6':/^\/(proc)(\/|$)/.test(abs)?'0,22':/^\/(sys)(\/|$)/.test(abs)?'0,21':/^\/(tmp|run)(\/|$)/.test(abs)?'0,30':/^\/boot\/efi(\/|$)/.test(abs)?'254,15':'254,1';
    var blocks=n.type==='d'?8:Math.ceil(sz/4096)*8,o=('000'+oct).slice(-4);
    var V={n:x,N:"'"+x.replace(/'/g,"'\\''")+"'"+(link?" -> '"+link.replace(/'/g,"'\\''")+"'":''),s:String(sz),b:String(blocks),B:'512',o:'4096',a:String(parseInt(oct,8).toString(8)),A:m,F:ftype(n,link),i:String(ino),h:String(nl),u:String(uidName(own)),U:own,g:String(gidOf(grp)),G:grp,
      y:statT(n.date),Y:String(Math.floor(n.date/1000)),x:statT(n.date),X:String(Math.floor(n.date/1000)),z:statT(n.date),Z:String(Math.floor(n.date/1000)),w:statT(n.date),W:String(Math.floor(n.date/1000)),d:dev==='254,1'?'65025':'0',D:dev,'%':'%'};
    if(fmt!==null||terse){
      var f=fmt!==null?fmt:'%n %s %b %f %u %g %D %i %h %t %T %X %Y %Z %W %o\n';
      V.f=(n.type==='d'?16384+parseInt(oct,8):32768+parseInt(oct,8)).toString(16);V.t='0';V.T='0';
      var t=f.replace(/%([-#0 +]*\d*)([a-zA-Z%])/g,function(mm,fl,k){var v=P.has(V,k)?V[k]:'?';var wd=parseInt(fl.replace(/[^\d]/g,''),10);return wd?(/-/.test(fl)?v.padEnd(wd):v.padStart(wd,/0/.test(fl)?'0':' ')):v}).replace(/\\n/g,'\n').replace(/\\t/g,'\t');
      var L=P.lines(t);
      lines(L);return;
    }
    var D=n.dev?'Device: '+dev+'\tInode: '+String(ino).padEnd(11)+' Links: '+String(nl).padEnd(5)+' Device type: '+n.dev[0]+','+n.dev[1]:'Device: '+dev+'\tInode: '+String(ino).padEnd(11)+' Links: '+nl;
    lines(['  File: '+(/[^\w.\/+@%:,-]/.test(x)?"'"+x+"'":x)+(link?' -> '+link:''),'  Size: '+String(sz).padEnd(10)+'\tBlocks: '+String(blocks).padEnd(10)+' IO Block: 4096   '+V.F,D,
      'Access: ('+o+'/'+m+')  Uid: ('+String(uidName(own)).padStart(5)+'/'+own.padStart(8)+')   Gid: ('+String(gidOf(grp)).padStart(5)+'/'+grp.padStart(8)+')',
      'Access: '+V.x,'Modify: '+V.y,'Change: '+V.z,' Birth: '+V.w]);
  });
  if(bad)P.queue(function(){P.status(1)});
}));
cmd('seq','/usr/bin','print a sequence of numbers','seq [OPTION]... LAST or seq [OPTION]... FIRST LAST or seq [OPTION]... FIRST INCREMENT LAST',['prints numbers from FIRST to LAST, in steps of INCREMENT.','',
  '-f, --format=FORMAT   use printf style floating-point FORMAT','-s, --separator=STRING   use STRING to separate numbers (default: \\n)','-w, --equal-width   equalize width by padding with leading zeroes'],D.oom('seq',function(a,raw,w){
  var sep='\n',eq=false,fmt=null,W=w.slice(1),ops=[];
  for(var i=0;i<W.length;i++){ /* a negative number is an operand, not an option */
    var x=W[i],m;
    if(/^-\d|^-\.\d/.test(x)||x.charAt(0)!=='-'||x==='-'){ops.push(x);continue}
    if(x==='--'){ops=ops.concat(W.slice(i+1));break}
    if(x==='-w'||x==='--equal-width'){eq=true;continue}
    if((m=/^(?:-s|--separator=?)([\s\S]*)$/.exec(x))){sep=m[1]!==''||/=$/.test(x)?m[1]:W[++i];if(sep===undefined){P.tryHelp('seq',"option requires an argument -- 's'",1);return}continue}
    if((m=/^(?:-f|--format=?)([\s\S]*)$/.exec(x))){fmt=m[1]!==''||/=$/.test(x)?m[1]:W[++i];if(fmt===undefined){P.tryHelp('seq',"option requires an argument -- 'f'",1);return}continue}
    P.tryHelp('seq',/^--/.test(x)?"unrecognized option '"+x+"'":"invalid option -- '"+x.charAt(1)+"'",1);return;
  }
  if(!ops.length){P.tryHelp('seq','missing operand',1);return}
  if(ops.length>3){P.tryHelp('seq','extra operand '+lq(ops[3]),1);return}
  for(var k=0;k<ops.length;k++)if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(ops[k])){P.tryHelp('seq','invalid floating point argument: '+lq(ops[k]),1);return}
  var f=ops.length>1?+ops[0]:1,inc=ops.length>2?+ops[1]:1,l=+ops[ops.length-1];
  if(inc===0){P.tryHelp('seq','invalid Zero increment value: '+lq(ops[1]),1);return}
  var dec=Math.max.apply(null,ops.slice(0,ops.length===3?2:ops.length-1).concat(ops.length===1?[]:[]).map(function(o){var d=o.split('.')[1];return d&&!/e/i.test(o)?d.length:0}).concat([0]));
  /* the numbers are made and written a chunk at a time, as seq writes them, so there is no limit to how many: ^C ends it, and so does
     a pipe's reader that has gone (SIGPIPE, status 141) */
  var n=Math.floor((l-f)/inc+1e-9)+1;if(!(n>0))return; /* how many there are */
  function num(k){return (f+inc*k).toFixed(dec)}
  function show(x){
    if(fmt!==null)x=fmt.replace(/%(-?\d*)(?:\.(\d+))?([gfeG])/,function(m,wd,pr,c){var t=c==='f'?(+x).toFixed(pr===undefined?6:+pr):String(+x);return wd?(wd.charAt(0)==='-'?t.padEnd(+wd.slice(1)):t.padStart(+wd)):t}).replace(/%%/g,'%');
    else if(eq)x=x.charAt(0)==='-'?'-'+x.slice(1).padStart(EW-1,'0'):x.padStart(EW,'0');
    return x;
  }
  var EW=Math.max(num(0).length,num(n-1).length),k=0,PER=4096; /* -w: the widest is the first or the last */
  (function more(){
    var O=[];for(var e=Math.min(n,k+PER);k<e;k++)O.push(show(num(k)));
    var last=k>=n;
    if(sep==='\n')P.say(O);
    else P.typeLine(O.join(sep)+(last?'':sep),'',null,last?{}:{open:true}); /* one line, its numbers apart by sep */
    if(last)return;
    P.queue(function(){return P.sleep(1)});
    P.queue(function(){if(P.statusNow()===141||P.pipeGone())return;more()});
  })();
}));
function baseOf(x,suf){ /* basename(3) as coreutils uses it: trailing slashes go, then the last part, then the suffix if it is not all of it */
  if(x==='')return '';
  var t=x.replace(/\/+$/,'');if(t==='')return '/';
  t=t.slice(t.lastIndexOf('/')+1);
  if(suf&&t!==suf&&t.slice(-suf.length)===suf)t=t.slice(0,-suf.length);
  return t;
}
function dirOf(x){var t=x.replace(/\/+$/,'');if(t==='')return x?'/':'.';var i=t.lastIndexOf('/');if(i<0)return '.';t=t.slice(0,i).replace(/\/+$/,'');return t===''?'/':t}
cmd('basename','/usr/bin','strip directory and suffix from filenames','basename NAME [SUFFIX] or basename OPTION... NAME...',['prints NAME with any leading directory components removed, and a trailing SUFFIX too.','',
  '-a, --multiple   support multiple arguments and treat each as a NAME','-s, --suffix=SUFFIX   remove a trailing SUFFIX; implies -a','-z, --zero   end each output line with NUL, not newline'],function(a,raw,w){
  var multi=false,suf=null,g=gopts('basename',w.slice(1),'as:z',['multiple','suffix=','zero'],'s',function(k,v){if(k==='a'||k==='multiple')multi=true;else if(k==='s'||k==='suffix'){suf=v;multi=true}return true});
  if(!g)return;
  if(!g.ops.length){P.tryHelp('basename','missing operand',1);return}
  if(!multi&&g.ops.length>2){P.tryHelp('basename','extra operand '+lq(g.ops[2]),1);return}
  if(!multi){lines([baseOf(g.ops[0],g.ops[1])]);return}
  lines(g.ops.map(function(x){return baseOf(x,suf)}));
});
cmd('dirname','/usr/bin','strip last component from file name','dirname [OPTION] NAME...',['prints each NAME with its last part (and the slashes after it) removed: the folder it is in, or . when there is none.','',
  '-z, --zero   end each output line with NUL, not newline'],function(a,raw,w){
  var g=gopts('dirname',w.slice(1),'z',['zero'],'');
  if(!g)return;
  if(!g.ops.length){P.tryHelp('dirname','missing operand',1);return}
  lines(g.ops.map(dirOf));
});
cmd('locale','/usr/bin','get locale-specific information','locale [OPTION]... [NAME]... or locale [-a|-m]',['with no option, prints the locale settings: LANG, and each LC_ category as it follows from them. -a lists the locales there are.','',
  '-a, --all-locales   write names of available locales','-m, --charmaps   write names of available charmaps'],function(a){
  if(a[0]==='-a'||a[0]==='--all-locales'){lines(['C','C.utf8','POSIX']);return}
  if(a[0]==='-m'||a[0]==='--charmaps'){lines(['ANSI_X3.4-1968','UTF-8']);return}
  var E=envAll(),all=E.LC_ALL||'',lang=E.LANG||'';
  var L=['LANG='+lang,'LANGUAGE='+(E.LANGUAGE||'')];
  ['LC_CTYPE','LC_NUMERIC','LC_TIME','LC_COLLATE','LC_MONETARY','LC_MESSAGES','LC_PAPER','LC_NAME','LC_ADDRESS','LC_TELEPHONE','LC_MEASUREMENT','LC_IDENTIFICATION'].forEach(function(k){
    L.push(!all&&E[k]?k+'='+E[k]:k+'="'+(all||E[k]||lang||'POSIX')+'"');
  });
  L.push('LC_ALL='+all);
  lines(L);
});
function whatisRow(k){var m=P.man[k],sec=m.sec||(P.paths[k]==='/usr/games'?6:/sbin$/.test(P.paths[k]||'')?8:1);var l=(k+' ('+sec+')').padEnd(20)+' - '+m.what;return l.length>80?l.slice(0,77)+'...':l}
function pages(){return Object.keys(P.man).filter(function(k){return P.has(P.paths,k)&&P.man[k].what})} /* the shell's builtins have no pages of their own */
function slLS(){if(!P.has(P.paths,'sl'))return null;var l=('LS (6)').padEnd(20)+' - '+P.man.sl.what;return l.length>80?l.slice(0,77)+'...':l} /* sl ships its page as LS(6) too */
cmd('whatis','/usr/bin','display one-line manual page descriptions','whatis [-dlv?V] [-r|-w] [-s list] [-m system[,...]] [-M path] [-L locale] [-C file] name ...',['prints the one-line description of each manual page named.'],function(a,raw,w){realMan('whatis',a,raw,w,shortWhatis)},{noHelpFlag:true});
function shortWhatis(a){
  var W=a.filter(function(x){return x.charAt(0)!=='-'});
  if(!W.length){err('whatis what?');P.status(1);return}
  var bad=false;
  W.forEach(function(x){
    var L=pages().filter(function(k){return k.toLowerCase()===x.toLowerCase()}).map(whatisRow);
    if(x.toLowerCase()==='ls'&&slLS())L.unshift(slLS());
    if(L.length)lines(L);else{P.typeLine(x+': nothing appropriate.');bad=true}
  });
  if(bad)P.status(16);
}
function apropos(a){
  var W=a.filter(function(x){return x.charAt(0)!=='-'}),exact=a.indexOf('-e')>=0||a.indexOf('--exact')>=0;
  if(!W.length){err('apropos what?');P.status(1);return}
  var R=[];
  W.forEach(function(x){
    var re;try{re=D.safeRe(exact?'^'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$':x,'i')}catch(e){re=/$^/}
    var hit=pages().filter(function(k){return exact?re.test(k):re.test(k)||re.test(P.man[k].what)});
    if(!hit.length){P.typeLine(x+': nothing appropriate.');return}
    hit.forEach(function(k){if(R.indexOf(k)<0)R.push(k)});
  });
  if(!R.length){P.status(16);return}
  var L=R.sort().map(whatisRow);
  if(slLS()&&W.some(function(x){try{if(exact)return x.toLowerCase()==='ls';var r=D.safeRe(x,'i');return r.test('LS')||r.test(P.man.sl.what)}catch(e){return false}}))L.push(slLS());
  lines(L.sort(function(x,y){return x.toLowerCase()<y.toLowerCase()?-1:x.toLowerCase()>y.toLowerCase()?1:0}));
}
cmd('apropos','/usr/bin','search the manual page names and descriptions','apropos [-dalv?V] [-e|-w|-r] [-s list] [-m system[,...]] [-M path] [-L locale] [-C file] keyword ...',['lists the manual pages whose name or one-line description matches each keyword, a regular expression.','',
  '-e, --exact   search each keyword for exact match'],function(a,raw,w){realMan('apropos',a,raw,w,apropos)},{noHelpFlag:true});
var MOUNTED=['sysfs on /sys type sysfs (rw,nosuid,nodev,noexec,relatime)','proc on /proc type proc (rw,nosuid,nodev,noexec,relatime)',
    'udev on /dev type devtmpfs (rw,nosuid,relatime,size=977320k,nr_inodes=244330,mode=755,inode64)','devpts on /dev/pts type devpts (rw,nosuid,noexec,relatime,gid=5,mode=600,ptmxmode=000)',
    'tmpfs on /run type tmpfs (rw,nosuid,nodev,noexec,relatime,size=201496k,mode=755,inode64)','/dev/vda1 on / type ext4 (rw,relatime,errors=remount-ro)',
    'securityfs on /sys/kernel/security type securityfs (rw,nosuid,nodev,noexec,relatime)','tmpfs on /dev/shm type tmpfs (rw,nosuid,nodev,inode64)',
    'tmpfs on /run/lock type tmpfs (rw,nosuid,nodev,noexec,relatime,size=5120k,inode64)','cgroup2 on /sys/fs/cgroup type cgroup2 (rw,nosuid,nodev,noexec,relatime,nsdelegate,memory_recursiveprot)',
    'pstore on /sys/fs/pstore type pstore (rw,nosuid,nodev,noexec,relatime)','bpf on /sys/fs/bpf type bpf (rw,nosuid,nodev,noexec,relatime,mode=700)',
    'systemd-1 on /proc/sys/fs/binfmt_misc type autofs (rw,relatime,fd=32,pgrp=1,timeout=0,minproto=5,maxproto=5,direct,pipe_ino=1873)',
    'hugetlbfs on /dev/hugepages type hugetlbfs (rw,nosuid,nodev,relatime,pagesize=2M)','mqueue on /dev/mqueue type mqueue (rw,nosuid,nodev,noexec,relatime)',
    'debugfs on /sys/kernel/debug type debugfs (rw,nosuid,nodev,noexec,relatime)','tracefs on /sys/kernel/tracing type tracefs (rw,nosuid,nodev,noexec,relatime)',
    'tmpfs on /run/credentials/systemd-journald.service type tmpfs (ro,nosuid,nodev,noexec,relatime,nosymfollow,size=1024k,nr_inodes=1024,mode=700,inode64,noswap)',
    'fusectl on /sys/fs/fuse/connections type fusectl (rw,nosuid,nodev,noexec,relatime)','configfs on /sys/kernel/config type configfs (rw,nosuid,nodev,noexec,relatime)',
    'tmpfs on /tmp type tmpfs (rw,nosuid,nodev,size=1007488k,nr_inodes=1048576,inode64)','/dev/vda15 on /boot/efi type vfat (rw,relatime,fmask=0077,dmask=0077,codepage=437,iocharset=ascii,shortname=mixed,utf8,errors=remount-ro)',
    'tmpfs on /run/credentials/serial-getty@ttyS0.service type tmpfs (ro,nosuid,nodev,noexec,relatime,nosymfollow,size=1024k,nr_inodes=1024,mode=700,inode64,noswap)',
    'tmpfs on /run/user/1001 type tmpfs (rw,nosuid,nodev,relatime,size=201496k,nr_inodes=50374,mode=700,uid=1001,gid=1001,inode64)']; /* what is mounted, in the kernel's order (/proc/self/mounts) */
D.mounts=function(){return MOUNTED.map(function(l){var m=/^(\S+) on (\S+) type (\S+) \((.*)\)$/.exec(l);return m[1]+' '+m[2]+' '+m[3]+' '+m[4]+' 0 0'})}; /* as /proc/self/mounts has them */
cmd('mount','/usr/bin','mount a filesystem','mount [-lhV] or mount -a [options] or mount [options] [--source] <source> | [--target] <directory>',['with no arguments, lists what is mounted. only root may mount anything.'],function(a){
  if(!a.length||a[0]==='-l'){lines(MOUNTED);return}
  if(P.st.user!=='root'){err('mount: '+(a[0]==='-a'?'only root can use "--all" option':'only root can do that'));P.status(1);return}
  if(a[0]==='-a')return; /* everything in fstab is mounted already */
  var t=a.filter(function(x){return x.charAt(0)!=='-'});
  err('mount: '+(t[t.length-1]||'')+': '+(t.length<2&&!P.find(t[0]||'')?"can't find in /etc/fstab.":'special device '+t[0]+' does not exist.'));P.status(32);
});
var LSCPU=[['Architecture:','x86_64',0],['CPU op-mode(s):','32-bit, 64-bit',1],['Address sizes:','40 bits physical, 48 bits virtual',1],['Byte Order:','Little Endian',1],['CPU(s):','2',0],['On-line CPU(s) list:','0,1',1],
  ['Vendor ID:','AuthenticAMD',0],['BIOS Vendor ID:','QEMU',1],['Model name:','AMD EPYC-Rome Processor',1],['BIOS Model name:','pc-i440fx-9.2  CPU @ 2.0GHz',2],['BIOS CPU family:','1',2],['CPU family:','23',2],['Model:','49',2],
  ['Thread(s) per core:','1',2],['Core(s) per socket:','2',2],['Socket(s):','1',2],['Stepping:','0',2],['BogoMIPS:','5589.49',2],['Flags:','flags',2],['Virtualization features:','',0],['Hypervisor vendor:','KVM',1],
  ['Virtualization type:','full',1],['Caches (sum of all):','',0],['L1d:','64 KiB (2 instances)',1,'L1d cache:'],['L1i:','64 KiB (2 instances)',1,'L1i cache:'],['L2:','1 MiB (2 instances)',1,'L2 cache:'],['L3:','16 MiB (1 instance)',1,'L3 cache:'],
  ['NUMA:','',0],['NUMA node(s):','1',1],['NUMA node0 CPU(s):','0,1',1],['Vulnerabilities:','',0],['Gather data sampling:','Not affected',1],['Ghostwrite:','Not affected',1],['Indirect target selection:','Not affected',1],
  ['Itlb multihit:','Not affected',1],['L1tf:','Not affected',1],['Mds:','Not affected',1],['Meltdown:','Not affected',1],['Mmio stale data:','Not affected',1],['Old microcode:','Not affected',1],
  ['Reg file data sampling:','Not affected',1],['Retbleed:','Mitigation; untrained return thunk; SMT disabled',1],['Spec rstack overflow:','Mitigation; Safe RET',1],
  ['Spec store bypass:','Mitigation; Speculative Store Bypass disabled via prctl',1],['Spectre v1:','Mitigation; usercopy/swapgs barriers and __user pointer sanitization',1],
  ['Spectre v2:','Mitigation; Retpolines; IBPB conditional; STIBP disabled; RSB filling; PBRSB-eIBRS Not affected; BHI Not affected',1],['Srbds:','Not affected',1],['Tsa:','Not affected',1],
  ['Tsx async abort:','Not affected',1],['Vmscape:','Not affected',1]];
cmd('lscpu','/usr/bin','display information about the CPU architecture','lscpu [options]',['prints what the processors are: their architecture, how many, their model, caches and the known hardware vulnerabilities. on a terminal the fields are grouped under their sections.'],function(){
  var flags=(P.text(P.find('/proc/cpuinfo'))||[]).filter(function(l){return /^flags\t/.test(l)})[0]||'',F=flags.replace(/^flags\t+: /,'');
  if(P.piped()){ /* not a terminal: one level, without the section headings; a cache by its own name, a vulnerability's after Vulnerability */
    var sec='',R=[];
    LSCPU.forEach(function(r){if(!r[1]){sec=r[0];return}R.push([r[3]||(sec==='Vulnerabilities:'?'Vulnerability '+r[0]:r[0]),r[1]==='flags'?F:r[1]])});
    var wd=R.reduce(function(m,r){return Math.max(m,r[0].length)},0)+1;lines(R.map(function(r){return r[0].padEnd(wd)+r[1]}));return;
  }
  var lw=LSCPU.reduce(function(m,r){return Math.max(m,r[0].length+2*r[2])},0)+1,L=[],W=Math.max(80,P.columns())-lw;
  LSCPU.forEach(function(r){var k=' '.repeat(2*r[2])+r[0],v=r[1]==='flags'?F:r[1],first=true;k+=' '.repeat(lw-k.length);if(!v){L.push(k);return}
    while(v.length){L.push((first?k:' '.repeat(lw))+v.slice(0,W));v=v.slice(W);first=false}});
  lines(L);
});
cmd('ss','/usr/bin','another utility to investigate sockets','ss [ options ] [ FILTER ]',['dumps socket statistics: what is listening and what is connected. -t TCP, -u UDP, -x unix sockets, -l listening ones only, -a all, -n numbers, not names, -p the processes (yours only).'],function(a){
  var o=opts(a),tcp=o.has('t','tcp'),udp=o.has('u','udp'),unx=o.has('x','unix'),lis=o.has('l','listening'),all=o.has('a','all'),num=o.has('n','numeric');
  if(!tcp&&!udp&&!unx){tcp=udp=unx=true}
  var port=function(p){return num?p:p==='22'?'ssh':p==='123'?'ntp':p==='68'?'bootpc':p},R=[];
  var T=[['tcp','LISTEN','0','128','0.0.0.0:'+port('22'),'0.0.0.0:*',true],['tcp','LISTEN','0','128','[::]:'+port('22'),'[::]:*',true],
    ['udp','UNCONN','0','0',D.ip4+'%ens3:'+port('68'),'0.0.0.0:*',false],['udp','ESTAB','0','0',D.ip4+':'+(num?'51874':'51874'),'192.0.2.123:'+port('123'),false]];
  var U=[['u_str','ESTAB','0','0','/run/systemd/journal/stdout 14833','* 14832'],['u_str','ESTAB','0','0','/run/dbus/system_bus_socket 15912','* 15911'],['u_dgr','ESTAB','0','0','* 13054','* 13055'],
    ['u_str','ESTAB','0','0','* 15911','* 15912'],['u_str','ESTAB','0','0','/run/systemd/journal/stdout 16027','* 16026'],['u_seq','ESTAB','0','0','* 14204','* 14205']];
  T.forEach(function(r){if((r[0]==='tcp'?tcp:udp)&&(lis?r[1]==='LISTEN'||r[1]==='UNCONN':all||!r[6]))R.push(r)});
  if(unx&&!lis)U.forEach(function(r){R.push(r)});
  var one=[tcp,udp,unx].filter(Boolean).length===1;
  var rows=R.map(function(r){return (one?[]:[r[0]]).concat([r[1],r[2],r[3],r[4],r[5]])}),H=(one?[]:['Netid']).concat(['State','Recv-Q','Send-Q','Local Address:Port','Peer Address:Port']);
  var Wd=H.map(function(h,i){return rows.reduce(function(m,r){return Math.max(m,r[i].length)},h.length)});
  lines([H.map(function(h,i){return i>=H.length-2?h:h.padEnd(Wd[i])}).join(' ')+' Process'].concat(rows.map(function(r){return r.map(function(c,i){return i===H.length-3||i===H.length-4?c.padStart(Wd[i]):c.padEnd(Wd[i])}).join(' ').replace(/\s+$/,'')})));
});
/* systemd's unknown verb: a verb it starts, the shortest, else the nearest by Levenshtein distance, if within five edits (checked on trixie) */
function lev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++){d[i]=[i];for(j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j}return d[a.length][b.length]}
function unknownVerb(v,verbs){
  var pre=verbs.filter(function(x){return x.indexOf(v)===0}),best=null,bd=6;
  if(pre.length)best=pre.reduce(function(m,x){return x.length<m.length?x:m});
  else verbs.forEach(function(x){var d=lev(v,x);if(d<bd){bd=d;best=x}});
  sdErr('Unknown command verb \''+v+'\''+(best?', did you mean \''+best+'\'?':'.'));P.status(1);
}
var VERBS={loginctl:['help','list-sessions','session-status','show-session','activate','lock-session','unlock-session','lock-sessions','unlock-sessions','terminate-session','kill-session','list-users','user-status','show-user','enable-linger','disable-linger','terminate-user','kill-user','list-seats','seat-status','show-seat','attach','flush-devices','terminate-seat'],
  timedatectl:['status','show','set-time','set-timezone','list-timezones','set-local-rtc','set-ntp','timesync-status','show-timesync','ntp-servers','revert'],
  systemctl:['list-units','list-sockets','list-timers','list-jobs','list-unit-files','list-dependencies','list-machines','list-paths','list-automounts','stop','start','reload','restart','try-restart','reload-or-restart','isolate','kill','clean','is-active','is-failed','status','show','cat','set-property','help','reset-failed','enable','disable','reenable','preset','is-enabled','mask','unmask','link','edit','daemon-reload','daemon-reexec','default','rescue','emergency','halt','poweroff','reboot','kexec','exit','suspend','hibernate','hybrid-sleep','get-default','set-default','show-environment','freeze','thaw']};
cmd('timedatectl','/usr/bin','Control the system time and date','timedatectl [OPTIONS...] COMMAND ...',['with no command, shows the local and universal time, the time zone, and whether the clock is synchronized. setting any of them needs root.'],function(a){
  if(!sdGetopt('timedatectl',a))return;
  var v=a.filter(function(x){return x.charAt(0)!=='-'})[0]||'status',n=P.now(),u=new Date(n.getTime()+n.getTimezoneOffset()*6e4);
  if(v==='status'){if(a.filter(function(x){return x.charAt(0)!=='-'}).length>1){sdErr('Too many arguments.');P.status(1);return}
    lines(['               Local time: '+stamp(n),'           Universal time: '+P.days[u.getDay()]+' '+ymd(u)+' '+hms(u)+' UTC','                 RTC time: '+P.days[u.getDay()]+' '+ymd(u)+' '+hms(u),
    '                Time zone: '+D.zone()+' ('+(P.tz()||'UTC')+', '+P.zoneNum(n)+')','System clock synchronized: yes','              NTP service: active','          RTC in local TZ: no']);return}
  if(v==='list-timezones'){lines(['Africa/Abidjan','America/Chicago','America/New_York','Asia/Tokyo','Etc/UTC','Europe/Berlin','Europe/London'].concat(D.zone()).filter(function(x,i,A){return A.indexOf(x)===i}).sort());return}
  if(/^(set-time|set-timezone|set-local-rtc|set-ntp)$/.test(v)){
    /* the guest, without polkit (real trixie, booted: g1-deb/real/vm1.txt s81-s84, vm2.txt t079-t086): polkit's agent, then timedated's
       refusal, or timedatectl's own complaint about the value; the time while NTP keeps the clock is refused before anyone is asked */
    var ops=a.filter(function(x){return x.charAt(0)!=='-'}).slice(1),z=ops[0];
    if(!ops.length){sdErr('Too few arguments.');P.status(1);return}
    if(ops.length>1){sdErr('Too many arguments.');P.status(1);return}
    if(P.st.user==='root')return;
    if(!P.has(opts(a).L,'no-ask-password'))D.sdAgent();
    if(v==='set-time'){sdErr(/^(\d{4}-\d\d-\d\d( \d\d:\d\d(:\d\d)?)?|\d\d:\d\d(:\d\d)?|now|today|yesterday|tomorrow|[+-]\d+\w*|@\d+)$/.test(z)?'Failed to set time: Automatic time synchronization is enabled':"Failed to parse time specification '"+z+"': Invalid argument");P.status(1);return}
    if(v==='set-ntp'||v==='set-local-rtc'){
      if(!/^(1|yes|y|true|t|on|0|no|n|false|f|off)$/i.test(z)){sdErr('Failed to parse '+(v==='set-ntp'?'NTP':'local RTC')+" setting '"+z+"': Invalid argument");P.status(1);return}
      if(v==='set-local-rtc'&&/^(1|yes|y|true|t|on)$/i.test(z))['Warning: The system is now being configured to read the RTC time in the local time zone','         This mode cannot be fully supported. It will create various problems',
        '         with time zone changes and daylight saving time adjustments. The RTC','         time is never updated, it relies on external facilities to maintain it.','         If at all possible, use RTC in UTC'].forEach(sdErr);
      sdErr('Failed to set '+(v==='set-ntp'?'ntp':'local RTC')+': Access denied');P.status(1);return;
    }
    var TZ=null;
    P.queue(function(){if(!D.tzdata)return P.load(['tzdata.js'])});
    P.queue(function(){if(D.tzdata)return D.tzdata().then(function(T){TZ=T})});
    P.queue(function(){sdErr(TZ&&TZ.get(z)?'Failed to set time zone: Access denied':"Failed to set time zone: Invalid or not installed time zone '"+z+"'");P.status(1)});
    return;
  }
  if(v==='show'){lines(['Timezone='+D.zone(),'LocalRTC=no','CanNTP=yes','NTP=yes','NTPSynchronized=yes','TimeUSec='+stamp(n),'RTCTimeUSec='+stamp(n)]);return}
  /* systemd-timesyncd's state, a few minutes after the boot, from a pool server (real trixie, booted: g2-deb/real/vm1.txt u073-u080); the
     per-link servers are systemd-networkd's, which this server does not run (g1-deb/real/vm2.txt t090, t091) */
  var ops2=a.filter(function(x){return x.charAt(0)!=='-'}).slice(1),poll=stamp(new Date(n.getTime()-(n.getTime()-BOOT.getTime())%64000));
  if(v==='timesync-status'){if(ops2.length){sdErr('Too many arguments.');P.status(1);return}
    lines(['       Server: 192.231.84.118 (2.debian.pool.ntp.org)','Poll interval: 1min 4s (min: 32s; max 34min 8s)','         Leap: normal','      Version: 4','      Stratum: 2','    Reference: C0E75472',
      '    Precision: 1us (-24)','Root distance: 35.995ms (max: 5s)','       Offset: -71.212ms','        Delay: 25.988ms','       Jitter: 79.505ms',' Packet count: 3','    Frequency: -194.218ppm']);return}
  if(v==='show-timesync'){if(ops2.length){sdErr('Too many arguments.');P.status(1);return}
    lines((a.some(function(x){return /^-(a|-all)$/.test(x)})?['LinkNTPServers=','SystemNTPServers=','RuntimeNTPServers=']:[]).concat(['FallbackNTPServers=0.debian.pool.ntp.org 1.debian.pool.ntp.org 2.debian.pool.ntp.org 3.debian.pool.ntp.org',
      'ServerName=2.debian.pool.ntp.org','ServerAddress=192.231.84.118','RootDistanceMaxUSec=5s','PollIntervalMinUSec=32s','PollIntervalMaxUSec=34min 8s','PollIntervalUSec=1min 4s',
      'NTPMessage={ Leap=0, Version=4, Mode=4, Stratum=2, Precision=-24, RootDelay=152us, RootDispersion=35.919ms, Reference=C0E75472, OriginateTimestamp='+poll+', ReceiveTimestamp='+poll+', TransmitTimestamp='+poll+', DestinationTimestamp='+poll+', Ignored=no, PacketCount=3, Jitter=79.505ms }',
      'Frequency=-12728271']));return}
  if(v==='ntp-servers'||v==='revert'){if(ops2.length<(v==='revert'?1:2)){sdErr('Too few arguments.');P.status(1);return}
    sdErr('Failed to get ifindex of interfaces '+ops2[0]+': Unit dbus-org.freedesktop.network1.service not found.');P.status(1);return}
  unknownVerb(v,VERBS.timedatectl);
});
cmd('loginctl','/usr/bin','Control the systemd login manager','loginctl [OPTIONS...] COMMAND ...',['with no command, lists the login sessions: here the one on the serial console. list-users lists who is logged in.'],function(a){
  if(!sdGetopt('loginctl',a))return;
  var v=a.filter(function(x){return x.charAt(0)!=='-'})[0]||'list-sessions',g=P.profile.user;
  if(v==='list-sessions'){lines(['SESSION  UID USER  SEAT LEADER CLASS   TTY   IDLE SINCE','      1 1001 '+g.padEnd(5)+' -    553    user    ttyS0 no   -','      2 1001 '+g.padEnd(5)+' -    844    manager -     no   -','','2 sessions listed.']);return} /* systemd 257: the user's service manager has a session of its own, of class manager (checked on trixie) */
  if(v==='list-users'){lines([' UID USER  LINGER STATE','1001 '+g.padEnd(5)+' no     active','','1 users listed.']);return}
  if(v==='list-seats'){lines(['SEAT','seat0','','1 seats listed.']);return}
  /* the guest, without polkit (real trixie, booted: g1-deb/real/vm1.txt s69-s74, vm2.txt t096-t106): what needs logind's leave tries
     polkit's agent first; a session or user that is not there is named before anyone is asked */
  var ops=a.filter(function(x){return x.charAt(0)!=='-'}).slice(1),me=ops[0];
  if(/^(show-session|session-status)$/.test(v)&&ops.length&&!/^(1|2|self|auto)$/.test(me)){sdErr("Failed to get path for session '"+me+"': No session '"+me+"' known");P.status(1);return}
  if(/^(show-user|user-status)$/.test(v)&&ops.length&&!idOf(me)){sdErr('Failed to look up user '+me+': No such process');P.status(1);return}
  if(/^(session|user)-status$/.test(v)){P.queue(function(){return D.loginStatus?0:P.load(['progs-mz4s.js'])});P.queue(function(){if(D.loginStatus)D.loginStatus(v,a)});return} /* the session's processes, as systemd-logind shows them */
  var pk=function(){if(P.st.user!=='root'&&!P.has(opts(a).L,'no-ask-password'))D.sdAgent()};
  /* logind lets a user end their own session, or all of theirs: the session on the console ends, and the getty logs the guest in again;
     the manager's session has no scope of its own to end. attach takes a seat and a device under /sys (real trixie, booted, as the
     guest: g2-deb/real/vm1.txt u081-u086, u232-u238) */
  if(/^(terminate|kill)-session$/.test(v)&&/^(1|self|auto)$/.test(me)||/^(terminate|kill)-user$/.test(v)&&ops.length&&idOf(me)&&idOf(me).uid===idOf(P.profile.user).uid){pk();P.queue(function(){P.logout()});return}
  if(/^(terminate|kill)-session$/.test(v)&&me==='2'){pk();sdErr('Could not '+v.replace(/-.*/,'')+" session: Session '2' has no associated scope");P.status(1);return}
  if(v==='attach'){if(ops.length<2){sdErr('Too few arguments.');P.status(1);return}
    pk();sdErr('Could not attach device: '+(/^\/sys\//.test(ops[1])?'Access denied':'Path '+ops[1]+' is not in /sys'));P.status(1);return}
  if(P.st.user!=='root'){
    if(/^(enable|disable)-linger$/.test(v)){pk();sdErr('Could not enable linger: Access denied');P.status(1);return} /* "enable" for both (loginctl.c) */
    if(v==='lock-sessions'||v==='unlock-sessions'){pk();sdErr('Could not '+v.replace(/-.*/,'')+' sessions: Access denied');P.status(1);return}
    if(v==='flush-devices'){pk();sdErr('Could not flush devices: Access denied');P.status(1);return}
    var U=/^(terminate|kill)-user$/.test(v)&&ops.length?idOf(me):null;
    if(U&&U.uid!==idOf(P.st.user).uid||ops.length&&/^(terminate|kill)-user$/.test(v)&&!U){pk();
      sdErr(!U?'Failed to look up user '+me+': No such process':'Could not '+v.replace(/-.*/,'')+' user: User ID '+U.uid+' is not logged in or lingering');P.status(1);return}
    if(/^(terminate|kill)-session$/.test(v)&&ops.length&&!/^(1|2|self|auto)$/.test(me)){pk();sdErr("Failed to issue method call: No session '"+me+"' known");P.status(1);return}
    if(/^(lock|unlock)-session$/.test(v)&&!ops.length){pk();P.queue(function(){P.status(0)});return} /* its own session: allowed */
  }
  if(/^(terminate|kill|lock|unlock|enable-linger|disable-linger)/.test(v)&&P.st.user!=='root'){err('Could not '+v.replace(/-.*/,'')+' session: Interactive authentication required.');P.status(1);return}
  unknownVerb(v,VERBS.loginctl);
});
cmd('last','/usr/bin','display a listing of last logged in users','last [options] [username...] [tty...]',['lists the logins and boots wtmpdb has kept, newest first: who, on which line, when, and for how long, or still logged in.','',
  '-n, --limit N   display only first N entries','-F, --fulltimes   display full times and dates','-x, --system   display system shutdown entries'],function(a){
  var n=null,full=false,who=[];
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if((m=/^(?:-n|--limit)(?:=?(\d+))?$/.exec(x))){n=+(m[1]||a[++i]);continue}
    if(/^-\d+$/.test(x)){n=+x.slice(1);continue}
    if(x==='-F'||x==='--fulltimes'){full=true;continue}
    if(/^-[adiwxjR]+$|^--(hostlast|dns|ip|fullnames|system|json)$/.test(x))continue;
    if(x.charAt(0)==='-'){VERSION.last.L.forEach(function(l,k){err(k?l:l.replace("'--version'","'"+x+"'"))});P.queue(function(){P.status(1)});return}
    who.push(x);
  }
  function t(d){return full?P.dateLine(d):P.days[d.getDay()]+' '+P.short(d)}
  var me=STK.length&&STK[0].base?STK[0].from:STK.length?STK[0].user:P.st.user==='root'?'root':P.profile.user;
  var R=[[me,'ttyS0','',P.st.login,'still logged in'],['reboot','system boot',D.krel.slice(0,16),BOOT,'still running']];
  R=R.filter(function(r){return !who.length||who.indexOf(r[0])>=0||who.indexOf(r[1])>=0});
  if(n!==null)R=R.slice(0,n);
  lines(R.map(function(r){return r[0].padEnd(8)+' '+r[1].padEnd(12)+' '+r[2].padEnd(16)+' '+t(r[3])+' - '+r[4]}).concat(['','wtmpdb begins '+P.dateLine(BOOT)]));
});

/* ---------- date: coreutils 9.7's, in the C.UTF-8 locale: +FORMAT (strftime with GNU's flags), -u, -d (what parse_datetime takes that a visitor
   is likely to type), -r, -I, -R, --rfc-3339, and -s or MMDDhhmm[[CC]YY][.ss], which only root may do (root's is taken, and this machine's clock,
   which is the visitor's own, goes on as it was) ---------- */
var WDAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function lq(x){return '‘'+x+'’'} /* quote() in a UTF-8 locale */
function argmatch(me,opt,v,list){ /* gnulib's argmatch: v, or the one of list it is a unique start of; else what is wrong, the valid ones and status 1, and null */
  var L=list.filter(function(x){return x.indexOf(v)===0});if(L.indexOf(v)>=0)L=[v];
  if(L.length===1)return L[0];
  err(me+': '+(L.length?'ambiguous':'invalid')+' argument '+lq(v)+' for '+lq(opt));err('Valid arguments are:');list.forEach(function(x){err('  - '+lq(x))});err("Try '"+me+" --help' for more information.");P.queue(function(){P.status(1)});return null;
}
function zoneOf(d,utc){var o=utc?0:-d.getTimezoneOffset();return {off:o,name:utc?'UTC':P.tz()||'UTC'}}
function isoWeek(d){ /* [ISO year, ISO week] */
  var t=new Date(d.getFullYear(),d.getMonth(),d.getDate()),wd=(t.getDay()+6)%7;t.setDate(t.getDate()-wd+3);
  var y=t.getFullYear(),j=new Date(y,0,4),w=1+Math.round(((t-j)/864e5-3+(j.getDay()+6)%7)/7);return [y,w];
}
function yday(d){return Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(d.getFullYear(),0,1))/864e5)}
function strf(fmt,d,z,ns){ /* d: the wall-clock time to show (already moved to UTC for -u); z: its zone; ns: the nanoseconds */
  var out='';
  for(var i=0;i<fmt.length;i++){
    var c=fmt.charAt(i);
    if(c!=='%'||i===fmt.length-1){out+=c;continue}
    var j=i+1,flag='',width='',colons=0;
    while('-_0^#'.indexOf(fmt.charAt(j))>=0&&j<fmt.length)flag+=fmt.charAt(j++);
    while(/\d/.test(fmt.charAt(j)))width+=fmt.charAt(j++);
    while(fmt.charAt(j)===':'){colons++;j++}
    var k=fmt.charAt(j),v=null,num=false,pad='0',w=0,H=d.getHours(),yo=d.yoff||0,Y=d.getFullYear()+yo,I=H%12||12;
    function n(x,ww,p){num=true;v=String(x);w=ww;pad=p||'0'}
    switch(k){
      case 'a':v=P.days[d.getDay()];break;case 'A':v=WDAY[d.getDay()];break;
      case 'b':case 'h':v=P.months[d.getMonth()];break;case 'B':v=MON[d.getMonth()];break;
      case 'c':v=strf('%a %b %e %H:%M:%S %Y',d,z,ns);break;
      case 'C':n(Math.floor(Y/100),2);break;case 'd':n(d.getDate(),2);break;
      case 'D':case 'x':v=strf('%m/%d/%y',d,z,ns);break;case 'e':n(d.getDate(),2,' ');break;
      case 'F':v=strf('%Y-%m-%d',d,z,ns);break;
      case 'g':n((isoWeek(d)[0]+yo)%100,2);break;case 'G':n(isoWeek(d)[0]+yo,1);break;
      case 'H':n(H,2);break;case 'I':n(I,2);break;case 'j':n(yday(d)+1,3);break;
      case 'k':n(H,2,' ');break;case 'l':n(I,2,' ');break;case 'm':n(d.getMonth()+1,2);break;case 'M':n(d.getMinutes(),2);break;
      case 'n':v='\n';break;case 't':v='\t';break;
      case 'N':v=String(ns).padStart(9,'0');if(width)v=v.slice(0,+width);width='';break;
      case 'p':v=H<12?'AM':'PM';if(flag.indexOf('#')>=0){v=v.toLowerCase();flag=flag.replace('#','')}break;
      case 'P':v=H<12?'am':'pm';break;
      case 'q':n(Math.floor(d.getMonth()/3)+1,1);break;
      case 'r':v=strf('%I:%M:%S %p',d,z,ns);break;case 'R':v=strf('%H:%M',d,z,ns);break;
      case 's':if(d.secs!==undefined){n(d.secs,1);break}n(Math.floor((d.getTime()-(z.off+d.getTimezoneOffset())*6e4)/1000),1);break;
      case 'S':n(d.getSeconds(),2);break;case 'T':case 'X':v=strf('%H:%M:%S',d,z,ns);break;
      case 'u':n((d.getDay()+6)%7+1,1);break;case 'w':n(d.getDay(),1);break;
      case 'U':n(Math.floor((yday(d)+7-d.getDay())/7),2);break;case 'W':n(Math.floor((yday(d)+7-(d.getDay()+6)%7)/7),2);break;
      case 'V':n(isoWeek(d)[1],2);break;case 'y':n(Y%100,2);break;case 'Y':n(Y,1);break;
      case 'z':var o=Math.abs(z.off),sg=z.off<0?'-':'+',hh=p2(Math.floor(o/60)),mm=p2(o%60);v=sg+hh+(colons===0?mm:colons===1?':'+mm:colons===2?':'+mm+':00':(o%60?':'+mm:''));break;
      case 'Z':v=z.name;if(flag.indexOf('#')>=0){v=v.toLowerCase();flag=flag.replace('#','')}break;
      case '%':v='%';break;
      default:v=fmt.slice(i,j+1); /* not a conversion: as it is */
    }
    if(flag.indexOf('^')>=0||flag.indexOf('#')>=0)v=v.toUpperCase();
    if(num){
      var neg=v.charAt(0)==='-';if(neg)v=v.slice(1);
      if(flag.indexOf('-')>=0)w=0;else if(flag.indexOf('_')>=0)pad=' ';else if(flag.indexOf('0')>=0)pad='0';
      if(width)w=+width;
      v=(neg?'-':'')+(pad===' '?v.padStart(w-(neg?1:0),' '):v.padStart(w-(neg?1:0),'0'));
    }
    else if(width)v=v.padStart(+width,flag.indexOf('0')>=0?'0':' ');
    out+=v;i=j;
  }
  return out;
}
var DUNITS={year:'y',month:'m',fortnight:'f',week:'w',day:'d',hour:'h',minute:'n',min:'n',second:'s',sec:'s'};
function atSecs(x){ /* @N: N seconds from the epoch, in time_t's 64 bits. Past Date's range, whole 400-year cycles of the Gregorian calendar
     (146097 days, whole weeks) are taken off and the years kept in yoff; past what localtime's int year holds, {range} */
  var n=BigInt(x);if(n>9223372036854775807n||n< -9223372036854775808n)return null;
  if(n<=8000000000000n&&n>=-8000000000000n)return new Date(Number(n)*1000);
  var C=12622780800n,r=(n%C+C)%C,d=new Date(Number(r)*1000);d.yoff=Number((n-r)/C)*400;d.secs=x.replace(/^(-?)0+(?=\d)/,'$1');
  var y=d.getFullYear()+d.yoff;return y>2147485547||y< -2147481748?{range:d.secs}:d;
}
function parseDate(str,now){ /* parse_datetime, for the common forms: a Date, or null when it is not one */
  var s=' '+String(str).toLowerCase().replace(/(\d)t(\d)/,'$1 $2')+' ',m,d=new Date(now.getTime()),date=null,time=null,utc=false,rel={y:0,m:0,f:0,w:0,d:0,h:0,n:0,s:0},wday=null,wdn=0;
  function cut(re,f){var r;while((r=re.exec(s))){f(r);s=s.slice(0,r.index)+' '+s.slice(r.index+r[0].length)}}
  if((m=/^\s*@(-?\d+)\s*$/.exec(s)))return atSecs(m[1]);
  var MN='(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
  cut(/\s(\d{4})-(\d{1,2})-(\d{1,2})\s/,function(r){date=[+r[1],+r[2],+r[3]]});
  cut(/\s(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s/,function(r){var y=+r[3];if(r[3].length===2)y+=y<69?2000:1900;date=[y,+r[1],+r[2]]});
  cut(/\s(\d{1,2})\/(\d{1,2})\s/,function(r){date=[now.getFullYear(),+r[1],+r[2]]});
  cut(/\s(\d{4})(\d{2})(\d{2})\s/,function(r){date=[+r[1],+r[2],+r[3]]});
  cut(new RegExp('\\s'+MN+'\\s+(\\d{1,2})(?:,?\\s+(\\d{4}))?\\s'),function(r){date=[r[3]?+r[3]:now.getFullYear(),'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(r[1])/3+1,+r[2]]});
  cut(new RegExp('\\s(\\d{1,2})\\s+'+MN+'(?:\\s+(\\d{4}))?\\s'),function(r){date=[r[3]?+r[3]:now.getFullYear(),'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(r[2])/3+1,+r[1]]});
  cut(/\s(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,]\d+)?)?\s*(am|pm|a\.m\.|p\.m\.)?\s/,function(r){var h=+r[1];if(r[4]){if(h<1||h>12)h=99;h=h%12+(/^p/.test(r[4])?12:0)}time=[h,+r[2],+(r[3]||0)]});
  cut(/\s(\d{1,2})\s*(am|pm|a\.m\.|p\.m\.)\s/,function(r){var h=+r[1];if(h<1||h>12)h=99;time=[h%12+(/^p/.test(r[2])?12:0),0,0]});
  cut(/\s(utc|gmt|z|ut)\s/,function(){utc=true});
  var NUMW='(?:([+-]?\\s*\\d+)\\s*|(next|last|this)\\s+)?';
  cut(new RegExp('\\s'+NUMW+'(year|month|fortnight|week|day|hour|minute|min|second|sec)s?(\\s+ago)?\\s'),function(r){
    var k=DUNITS[r[3]],nn=r[1]!==undefined?+r[1].replace(/\s/g,''):r[2]==='last'?-1:r[2]==='this'?0:1;if(r[4])nn=-nn;rel[k]+=nn});
  cut(/\s(tomorrow)\s/,function(){rel.d+=1});cut(/\s(yesterday)\s/,function(){rel.d-=1});cut(/\s(now|today)\s/,function(){});
  cut(/\s(?:(next|last|this)\s+)?(sun|mon|tue|wed|thu|fri|sat)[a-z]*\.?\s/,function(r){wday='sunmontuewedthufrisat'.indexOf(r[2])/3;wdn=r[1]==='next'?1:r[1]==='last'?-1:0});
  if(s.trim())return null;
  if(date){
    var dd=new Date(date[0],date[1]-1,date[2]);
    if(dd.getMonth()!==date[1]-1||dd.getDate()!==date[2])return null;
    d=dd;
  }
  if(time){if(time[0]>23||time[1]>59||time[2]>60)return null;d.setHours(time[0],time[1],time[2],0)}
  else if(date||wday!==null)d.setHours(0,0,0,0);
  if(wday!==null){var diff=(wday-d.getDay()+7)%7;if(wdn>0&&!diff)diff=7;if(wdn<0)diff=diff?diff-7:-7;d.setDate(d.getDate()+diff)}
  if(utc&&(date||time))d=new Date(d.getTime()-d.getTimezoneOffset()*6e4);
  d.setFullYear(d.getFullYear()+rel.y);d.setMonth(d.getMonth()+rel.m);d.setDate(d.getDate()+rel.d+7*rel.w+14*rel.f);
  d=new Date(d.getTime()+(rel.h*3600+rel.n*60+rel.s)*1000);
  return isNaN(d.getTime())?null:d;
}
cmd('date','/usr/bin','print or set the system date and time','date [OPTION]... [+FORMAT]',['Display date and time in the given FORMAT. With -s, or with MMDDhhmm[[CC]YY][.ss], set the date and time.','',
  '-d, --date=STRING   display time described by STRING, not \'now\'',
  '-I[FMT], --iso-8601[=FMT]   output date/time in ISO 8601 format. FMT=\'date\' for date only (the default), \'hours\', \'minutes\', \'seconds\', or \'ns\'',
  '-R, --rfc-email   output date and time in RFC 5322 format',
  '--rfc-3339=FMT   output date/time in RFC 3339 format. FMT=\'date\', \'seconds\', or \'ns\'',
  '-r, --reference=FILE   display the last modification time of FILE',
  '-s, --set=STRING   set time described by STRING',
  '-u, --utc, --universal   print or set Coordinated Universal Time (UTC)'],function(a,raw,w){
  var W=w.slice(1),utc=false,dstr=null,ref=null,set=null,fmt=null,ops=[],bad=null,iso=null,end=false;
  function usage(t){P.tryHelp('date',t,1)}
  function multi(){err('date: multiple output formats specified');P.queue(function(){P.status(1)});return false}
  var ISO=['hours','minutes','date','seconds','ns'];
  function isoArg(v,opt){return argmatch('date',opt,v,ISO)}
  for(var i=0;i<W.length;i++){
    var x=W[i],m;
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(x))){
      var L=['date=','iso-8601','rfc-email','rfc-3339=','reference=','set=','utc','universal','debug','resolution','help','version'].filter(function(l){return l.replace(/=$/,'').indexOf(m[1])===0}),ex=L.filter(function(l){return l.replace(/=$/,'')===m[1]});
      if(ex.length)L=ex;
      if(L.length>1&&L.every(function(l){return /^(utc|universal)$/.test(l)}))L=['utc'];
      if(L.length!==1){usage(L.length?"option '"+x+"' is ambiguous":"unrecognized option '"+x+"'");return}
      var k=L[0].replace(/=$/,''),v=m[2];
      if(/=$/.test(L[0])&&v===undefined){v=W[++i];if(v===undefined){usage("option '--"+k+"' requires an argument");return}}
      if(!/=$/.test(L[0])&&k!=='iso-8601'&&v!==undefined){usage("option '--"+k+"' doesn't allow an argument");return}
      if(k==='date')dstr=v;else if(k==='reference')ref=v;else if(k==='set')set=v;else if(k==='utc'||k==='universal')utc=true;
      else if(k==='iso-8601'){if(iso!==null)return multi();iso=v===undefined?'date':isoArg(v,'--iso-8601');if(iso===null)return}
      else if(k==='rfc-3339'){if(iso!==null)return multi();var r3=['date','seconds','ns'].filter(function(y){return y.indexOf(v)===0});if(r3.length!==1){err('date: invalid argument '+lq(v)+' for '+lq('--rfc-3339'));err('Valid arguments are:');['date','seconds','ns'].forEach(function(y){err('  - '+lq(y))});err("Try 'date --help' for more information.");P.queue(function(){P.status(1)});return}iso='3339'+r3[0]}
      else if(k==='rfc-email'){if(iso!==null)return multi();iso='R'}
      continue;
    }
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j);
      if(c==='u'){utc=true;continue}
      if(c==='R'){if(iso!==null)return multi();iso='R';continue}
      if(c==='I'){if(iso!==null)return multi();if(j+1<x.length){iso=isoArg(x.slice(j+1),'--iso-8601');if(iso===null)return}else iso='date';break}
      if('drs'.indexOf(c)>=0){var val=j+1<x.length?x.slice(j+1):W[++i];if(val===undefined){usage("option requires an argument -- '"+c+"'");return}if(c==='d')dstr=val;else if(c==='r')ref=val;else set=val;break}
      usage("invalid option -- '"+c+"'");return;
    }
  }
  var plus=ops.filter(function(o){return o.charAt(0)==='+'});
  if(plus.length){fmt=plus[0].slice(1);ops.splice(ops.indexOf(plus[0]),1)}
  if(fmt!==null&&iso!==null)return multi();
  if(ops.length>1||ops.length&&(dstr!==null||set!==null||ref!==null)){usage('extra operand '+lq(ops[ops.length>1?1:0]));return}
  if(dstr!==null&&set!==null){P.tryHelp('date','the options to print and set the time may not be used together',1);return}
  var now=P.now(),t=now,ns=Math.floor(Math.random()*1e9),setting=false;
  if(ref!==null){var n=P.find(ref);if(!n){err('date: '+ref+': No such file or directory');P.queue(function(){P.status(1)});return}t=new Date(n.date);ns=0}
  else if(dstr!==null||set!==null){t=parseDate(dstr!==null?dstr:set,now);if(!t||isNaN(t)&&t.range===undefined){err('date: invalid date '+lq(dstr!==null?dstr:set));P.queue(function(){P.status(1)});return}
    if(t.range!==undefined){err('date: time '+lq(t.range)+' is out of range');P.queue(function(){P.status(1)});return}ns=0;setting=set!==null}
  else if(ops.length){ /* MMDDhhmm[[CC]YY][.ss] */
    var mm=/^(\d\d)(\d\d)(\d\d)(\d\d)((?:\d\d)?\d\d)?(?:\.(\d\d))?$/.exec(ops[0]);
    var y=mm&&mm[5]?(mm[5].length===2?(+mm[5]<69?2000:1900)+ +mm[5]:+mm[5]):now.getFullYear();
    t=mm&&new Date(y,+mm[1]-1,+mm[2],+mm[3],+mm[4],+(mm[6]||0));
    if(!t||t.getMonth()!==+mm[1]-1||t.getDate()!==+mm[2]||+mm[3]>23||+mm[4]>59){err('date: invalid date '+lq(ops[0]));P.queue(function(){P.status(1)});return}
    ns=0;setting=true;
  }
  if(setting&&P.st.user!=='root'){err('date: cannot set date: Operation not permitted');P.queue(function(){P.status(1)})}
  var z=zoneOf(t,utc),shown=utc?new Date(t.getTime()+t.getTimezoneOffset()*6e4):t;shown.yoff=t.yoff;shown.secs=t.secs;
  var F=fmt!==null?fmt:iso==='R'?'%a, %d %b %Y %H:%M:%S %z':iso==='date'?'%Y-%m-%d':iso==='hours'?'%Y-%m-%dT%H%:z':iso==='minutes'?'%Y-%m-%dT%H:%M%:z':iso==='seconds'?'%Y-%m-%dT%H:%M:%S%:z':
    iso==='ns'?'%Y-%m-%dT%H:%M:%S,%N%:z':iso==='3339date'?'%Y-%m-%d':iso==='3339seconds'?'%Y-%m-%d %H:%M:%S%:z':iso==='3339ns'?'%Y-%m-%d %H:%M:%S.%N%:z':'%a %b %e %H:%M:%S %Z %Y';
  var E=envAll(),TZV=!utc&&P.has(E,'TZ')&&(exported().TZ===true||P.prefixed().indexOf('TZ')>=0)&&t.yoff===undefined?E.TZ:null; /* a TZ that is set but not exported is the shell's own */
  if(TZV!==null){ /* TZ in its environment: the time as localtime shows it in that zone (glibc's tzset, over the machine's tzdata) */
    var TZD=null;
    P.queue(function(){if(!D.tzLocal||!D.tzdata)return P.load(['progargs.js','sysargs.js','tzdata.js'])});
    P.queue(function(){if(D.tzdata)return D.tzdata().then(function(T){TZD=T})});
    P.queue(function(){
      var secs=Math.floor(t.getTime()/1000),zi=D.tzLocal(TZD||new Map(),TZV)(BigInt(secs))||{off:0,abbr:'UTC'},u=new Date((secs+zi.off)*1000);
      var wall={getFullYear:function(){return u.getUTCFullYear()},getMonth:function(){return u.getUTCMonth()},getDate:function(){return u.getUTCDate()},getDay:function(){return u.getUTCDay()},
        getHours:function(){return u.getUTCHours()},getMinutes:function(){return u.getUTCMinutes()},getSeconds:function(){return u.getUTCSeconds()},secs:t.secs!==undefined?t.secs:String(secs)};
      lines(strf(F,wall,{off:Math.round(zi.off/60),name:zi.abbr},ns).split('\n'));
    });
    return;
  }
  var o=strf(F,shown,z,ns).split('\n');
  lines(o);
});

/* ---------- the system ---------- */
cmd('uname','/usr/bin','print system information','uname [OPTION]...',[
  'prints facts about the machine and the kernel it runs. with no option, the same as -s.','',
  '-a, --all   all of the below, in this order, except -p and -i, which are unknown','-s   the kernel name','-n   the network node hostname','-r   the kernel release','-v   the kernel version','-m   the machine hardware name',
  '-p   the processor type (non-portable)','-i   the hardware platform (non-portable)','-o   the operating system'],function(a){
  var g=gopts('uname',a,'asnrvmpio',['all/a','kernel-name/s','sysname/s','nodename/n','kernel-release/r','release/r','kernel-version/v','machine/m','processor/p',
    'hardware-platform/i','operating-system/o','help','version'],'');if(!g)return; /* coreutils 9.7 uname.c's options */
  if(g.ops.length){P.tryHelp('uname','extra operand '+lq(g.ops[0]),1);return}
  var f=Object.keys(g.o).filter(function(k){return k.length===1}).join(''),all=!!g.o.a,V={s:'Linux',n:P.st.hostname,r:D.krel,v:D.kbuild,m:'x86_64',p:'unknown',i:'unknown',o:'GNU/Linux'},R=[];
  ['s','n','r','v','m','p','i','o'].forEach(function(k){
    if(all?k!=='p'&&k!=='i':f.indexOf(k)>=0||k==='s'&&!f)R.push(V[k]);
  });
  P.typeLine(R.join(' '));
});
cmd('hostname','/usr/bin','show or set the system\'s host name','hostname [-A|-d|-f|-i|-I|-s] [name]',['prints the name of this machine. -f prints its full name, -d its domain, -I its addresses, -i the address its name resolves to. only root may change it.','',
  '-A, --all-fqdns   display all FQDNs of the machine',
  '-d, --domain   display the name of the DNS domain',
  '-f, --fqdn   display the FQDN (Fully Qualified Domain Name)',
  '-i, --ip-address   display the network address(es) of the host name',
  '-I, --all-ip-addresses   display all network addresses of the host',
  '-s, --short   display the short host name'],function(a){
  var U=['Usage: hostname [-b] {hostname|-F file}         set host name (from file)','       hostname [-a|-A|-d|-f|-i|-I|-s|-y]       display formatted name',
    '       hostname                                 display host name','','       {yp,nis,}domainname {nisdomain|-F file}  set NIS domain name (from file)',
    '       {yp,nis,}domainname                      display NIS domain name','','       dnsdomainname                            display dns domain name','',
    '       hostname -V|--version|-h|--help          print info and exit','','Program name:','       {yp,nis,}domainname=hostname -y','       dnsdomainname=hostname -d','',
    'Program options:','    -a, --alias            alias names','    -A, --all-fqdns        all long host names (FQDNs)','    -b, --boot             set default hostname if none available',
    '    -d, --domain           DNS domain name','    -f, --fqdn, --long     long host name (FQDN)','    -F, --file             read host name or NIS domain name from given file',
    '    -i, --ip-address       addresses for the host name','    -I, --all-ip-addresses all addresses for the host','    -s, --short            short host name',
    '    -y, --yp, --nis        NIS/YP domain name','','Description:','   This command can get or set the host name or the NIS domain name. You can',
    '   also get the DNS domain or the FQDN (fully qualified domain name).','   Unless you are using bind or NIS for host lookups you can change the',
    '   FQDN (Fully Qualified Domain Name) and the DNS domain name (which is','   part of the FQDN) in the /etc/hosts file.'];
  function usage(to){if(to)U.forEach(function(l){err(l)});else lines(U);P.queue(function(){P.status(255)});return null} /* Debian's hostname 3.25: usage() exits -1; getopt's
    complaint, -h, -? and --help print it to the output, other mistakes to the errors */
  var o=gopts('hostname',a,'aAdfbFh?iIsVy',['domain/d','boot/b','file=/F','fqdn/f','all-fqdns/A','help/h','long/f','short/s','version/V','alias/a','ip-address/i','all-ip-addresses/I','nis/y','yp/y'],'F',
    function(k){if(/^(h|\?|help)$/.test(k)){usage();return false}if(/^(V|version)$/.test(k)){P.typeLine('hostname 3.25');return false}return true},function(t){err('hostname: '+t);return usage()});
  if(!o)return;
  o.has=function(c,l){return !!this.o[c]};
  if(o.ops.length>1||o.ops.length&&o.o.F){usage(true);return}
  if(o.ops.length||o.o.F){err('hostname: you must be root to change the host name');return}
  if(o.has('I','all-ip-addresses'))P.typeLine(D.ip4+' '+D.ip6+' ');
  else if(o.has('i','ip-address'))P.typeLine('127.0.1.1');
  else if(o.has('f','fqdn')||o.has('A','all-fqdns'))P.typeLine(P.st.hostname+(P.st.domain?'.'+P.st.domain:'')); /* as /etc/hosts names it */
  else if(o.has('d','domain'))P.typeLine(P.st.domain);
  else P.typeLine(P.st.hostname);
},{noHelpFlag:true}); /* -h and --help are its own */
cmd('hostnamectl','/usr/bin','control the system hostname','hostnamectl [OPTIONS...] COMMAND ...',['with no command, describes the machine: its name, what it runs on, and the kernel.','',
  'status   show system hostname and related information. if no command is specified, this is the implied default. any other command would change something, and is refused'],function(a){
  /* systemd 257's verbs (hostnamectl.c): with no value they show it, with one they ask hostnamed, which the guest may not (no polkit):
     polkit's agent first; a name that is no valid host name is set as the pretty one. Real trixie, booted: g1-deb/real/vm1.txt s75-s78,
     vm2.txt t066-t078 */
  var bad=a.filter(function(x){return /^--./.test(x)&&!/^--(help|version|no-ask-password|host|machine|transient|static|pretty|json)(=|$)/.test(x)||/^-[^-]/.test(x)&&/[^hHMj]/.test(x.slice(1))})[0];
  if(bad){err(bad.charAt(1)==='-'?"hostnamectl: unrecognized option '"+bad.split('=')[0]+"'":"hostnamectl: invalid option -- '"+bad.slice(1).replace(/[hHMj]/g,'').charAt(0)+"'");P.status(1);return} /* getopt_long's (vm1.txt s76) */
  var o=opts(a),v=o.ops[0]||'status',ops=o.ops.slice(1),V=['status','hostname','icon-name','chassis','deployment','location','set-hostname','set-icon-name','set-chassis','set-deployment','set-location','help'];
  if(V.indexOf(v)<0){unknownVerb(v,V);return}
  var k=v.replace(/^set-/,''),set=/^set-/.test(v);
  if(v==='status'&&ops.length||ops.length>1){sdErr('Too many arguments.');P.status(1);return}
  if(set&&!ops.length){sdErr('Too few arguments.');P.status(1);return}
  if(!ops.length&&/^(hostname|icon-name|chassis)$/.test(k)){P.typeLine(k==='hostname'?P.st.hostname:k==='chassis'?'vm':'computer-vm');return}
  if(ops.length&&P.st.user!=='root'){
    if(!o.L['no-ask-password'])D.sdAgent();
    var x=ops[0],what=k==='hostname'?(/^[a-zA-Z0-9]([a-zA-Z0-9-]{0,62}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,62}[a-zA-Z0-9])?)*$/.test(x)||o.L.static||o.L.transient?(o.L.transient?'transient':'static')+' hostname':'pretty hostname'):k==='icon-name'?'icon':k;
    sdErr('Could not set '+what+': '+(k==='chassis'&&!/^(desktop|laptop|convertible|server|tablet|handset|watch|embedded|vm|container)$/.test(x)?"Invalid chassis '"+x+"'":'Access denied'));P.status(1);return;
  }
  if(a[0]&&a[0]!=='status'){err('Could not set property: Interactive authentication required.');return}
  lines([' Static hostname: '+P.st.hostname,'       Icon name: computer-vm','         Chassis: vm','      Machine ID: 3f9c2e4b7a1d48e6b5c0d9a2e7f1c843','         Boot ID: '+bootId(),
    '    Product UUID: 0d6e5c1a-9b2f-4e7d-8a3c-61f4b2d9e0a5','  Virtualization: kvm','Operating System: Debian GNU/Linux 13 (trixie)','          Kernel: Linux '+D.krel,'    Architecture: x86-64',
    ' Hardware Vendor: QEMU','  Hardware Model: Standard PC _i440FX + PIIX, 1996_','Firmware Version: 1.16.3-debian-1.16.3-2','   Firmware Date: Tue 2014-04-01']);
});
function bootId(){var s=String(BOOT.getTime()*7919),h='';for(var i=0;h.length<32;i++)h+='0123456789abcdef'.charAt((s.charCodeAt(i%s.length)*(i+3))%16);return h}
cmd('uptime','/usr/bin','tell how long the system has been running','uptime [options]',['prints the time now, how long the system has been running, how many users are logged on, and the system load averages for the past 1, 5 and 15 minutes. -p prints only how long, in words.','',
  '-p, --pretty   show uptime in pretty format','-s, --since   system up since, in yyyy-mm-dd HH:MM:SS format'],function(a){
  var U=['','Usage:',' uptime [options]','','Options:',' -p, --pretty   show uptime in pretty format',' -h, --help     display this help and exit',' -s, --since    system up since',
    ' -V, --version  output version information and exit','','For more details see uptime(1).'],done=false; /* procps-ng 4.0.4 uptime.c: -h, -s and -V act as they come */
  var o=gopts('uptime',a,'phsV',['pretty/p','help/h','since/s','version/V'],'',function(k){
    if(/^(h|help)$/.test(k)){lines(U);done=true;return false}
    if(/^(s|since)$/.test(k)){P.typeLine(ymd(BOOT)+' '+hms(BOOT));done=true;return false}
    if(/^(V|version)$/.test(k)){lines(VERSION.uptime);done=true;return false}
    return true},procpsSay('uptime',U));
  if(done||!o)return;
  if(o.ops.length){procpsSay('',U)();return}
  o.has=function(c){return !!this.o[c]};
  if(o.has('p','pretty')){
    var m=Math.floor(since()/6e4),d=Math.floor(m/1440),h=Math.floor(m%1440/60),W=[];
    if(d)W.push(d+' day'+(d>1?'s':''));if(d||h)W.push(h+' hour'+(h!==1?'s':''));W.push(m%60+' minute'+(m%60!==1?'s':'')); /* procps 4 always says the minutes */
    P.typeLine('up '+W.join(', '));return;
  }
  if(o.has('s','since')){P.typeLine(ymd(BOOT)+' '+hms(BOOT));return}
  P.typeLine(upLine());
},{noHelpFlag:true}); /* -h and --help are its own */
cmd('who','/usr/bin','show who is logged on','who [OPTION]... [ FILE | ARG1 ARG2 ]','prints who is logged on: name, terminal, and when they logged in. who am i prints only you.',function(a){
  if(!gopts('who',a,'abdlmpqrstuwHT',['all/a','boot/b','count/q','dead/d','heading/H','login/l','lookup','message/T','mesg/T','process/p','runlevel/r','short/s','time/t','users/u',
    'writable/T','help','version'],''))return; /* coreutils 9.7 who.c's options */
  P.typeLine(P.st.user.padEnd(8)+' ttyS0        '+ymd(P.st.login)+' '+hm(P.st.login));
});
cmd('w','/usr/bin','show who is logged on and what they are doing','w [options] [user]','prints the uptime line, then who is logged on and what each of them is running.',function(a){
  var U=['','Usage:',' w [options] [user]','','Options:',' -h, --no-header     do not print header',' -u, --no-current    ignore current process username',' -s, --short         short format',
    ' -t, --terminal      show terminals',' -f, --from          show remote hostname field',' -o, --old-style     old style output',
    ' -i, --ip-addr       display IP address instead of hostname (if possible)',' -p, --pids          show the PID(s) of processes in WHAT','','     --help     display this help and exit',
    ' -V, --version  output version information and exit','','For more details see w(1).'],done=false; /* procps-ng 4.0.4 w.c */
  if(!gopts('w',a,'hustfoVip',['no-header/h','no-current/u','short/s','terminal/t','from/f','old-style/o','ip-addr/i','pids/p','help','version/V'],'',function(k){
    if(k==='help'){lines(U);done=true;return false}
    if(/^(V|version)$/.test(k)){lines(VERSION.w);done=true;return false}
    return true},procpsSay('w',U))||done)return;
  out([upLine(),'USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU  WHAT',P.st.user.padEnd(8)+' ttyS0    -                '+hm(P.st.login)+'    0.00s  0.04s  0.00s w']);
},{noHelpFlag:true}); /* --help is its own */
cmd('dmesg','/usr/bin','print or control the kernel ring buffer','dmesg [options]','prints the kernel\'s messages since it started. on this system the kernel keeps them from ordinary users.',function(a){
  if(!gopts('dmesg',a,'CcDdEeFfHhJKkLlniPprSsTtuVWwx',['buffer-size=','clear','color?','console-level=','console-off','console-on','decode','file=','facility=','follow',
    'follow-new','human','help','json','kernel','kmsg-file=','level=','since=','syslog','raw','read-clear','reltime','show-delta','ctime','noescape','notime','nopager','until=',
    'userspace','version','time-format=','force-prefix'],'FfKlns'))return; /* util-linux 2.41 dmesg.c's options */
  err('dmesg: read kernel buffer failed: Operation not permitted');
});
cmd('nproc','/usr/bin','print the number of processing units available','nproc [OPTION]...','prints how many processors there are to run on.',function(){P.typeLine(String(D.ncpu))});
cmd('lsblk','/usr/bin','list block devices','lsblk [options] [device...]','lists the disks and their partitions, as a tree, with where each is mounted.',function(){
  lines(['NAME    MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS','vda     254:0    0   20G  0 disk ','├─vda1  254:1    0 19.9G  0 part /','├─vda14 254:14   0    3M  0 part ','└─vda15 254:15   0  124M  0 part /boot/efi']);
});

/* memory and disks: one set of numbers, also behind /proc/meminfo */
function memRows(){
  var M=D.mem,cache=M.Buffers+M.Cached+M.SReclaimable;
  return [['Mem:',M.MemTotal,M.MemTotal-M.MemFree-cache,M.MemFree,M.Shmem,cache,M.MemAvailable],['Swap:',0,0,0]];
}
cmd('free','/usr/bin','display amount of free and used memory in the system','free [options]',['prints how much memory there is, how much is in use, and how much is free, in kibibytes, or -m mebibytes, -g gibibytes, -h whatever reads best.','',
  '-k, --kibi   display the amount of memory in kibibytes. this is the default',
  '-m, --mebi   display the amount of memory in mebibytes',
  '-g, --gibi   display the amount of memory in gibibytes',
  '-h, --human   show all output fields automatically scaled to shortest three digit unit and display the units of print out'],function(a){
  if(!gopts('free',a,'bkmghlLtvcwsV',['bytes/b','kilo','mega','giga','tera','peta','kibi/k','mebi/m','gibi/g','tebi','pebi','human/h','si','lohi/l','line/L','total/t',
    'committed/v','seconds=/s','count=/c','wide/w','help','version/V'],'cs',null,procpsSay('free',['','Usage:',' free [options]','','Options:',
    ' -b, --bytes         show output in bytes','     --kilo          show output in kilobytes','     --mega          show output in megabytes',
    '     --giga          show output in gigabytes','     --tera          show output in terabytes','     --peta          show output in petabytes',
    ' -k, --kibi          show output in kibibytes',' -m, --mebi          show output in mebibytes',' -g, --gibi          show output in gibibytes',
    '     --tebi          show output in tebibytes','     --pebi          show output in pebibytes',' -h, --human         show human-readable output',
    '     --si            use powers of 1000 not 1024',' -l, --lohi          show detailed low and high memory statistics',' -L, --line          show output on a single line',
    ' -t, --total         show total for RAM + swap',' -v, --committed     show committed memory and commit limit',' -s N, --seconds N   repeat printing every N seconds',
    ' -c N, --count N     repeat printing N times, then exit',' -w, --wide          wide output','','     --help     display this help and exit',
    ' -V, --version  output version information and exit','','For more details see free(1).'])))return; /* procps-ng 4.0.4 free.c's options */
  var o=opts(a),k=o.has('h','human')?'h':o.has('g','gibi')?'g':o.has('m','mebi')?'m':'k';
  function v(x){return k==='h'?(x?humanI(x*1024):'0B'):String(k==='g'?Math.floor(x/1048576):k==='m'?Math.floor(x/1024):x)}
  lines(['               total        used        free      shared  buff/cache   available'].concat(memRows().map(function(r){
    return r[0].padEnd(8)+r.slice(1).map(function(x){return v(x).padStart(12)}).join('');
  })));
});
function humanI(b){ /* procps: 1.9Gi, 318Mi */
  var u=['B','Ki','Mi','Gi','Ti'],i=0;
  while(b>=1024&&i<4){b/=1024;i++}
  return (i&&b<10?(Math.round(b*10)/10).toFixed(1):String(Math.round(b)))+u[i];
}
var DISKS=[['udev',977320,0,'/dev'],['tmpfs',201496,612,'/run'],['/dev/vda1',20437588,1678344,'/'],['tmpfs',1007488,0,'/dev/shm'],['tmpfs',5120,0,'/run/lock'],
  ['tmpfs',1024,0,'/run/credentials/systemd-journald.service'],['tmpfs',1007488,8,'/tmp'],['/dev/vda15',126678,11872,'/boot/efi'],['tmpfs',201496,4,'/run/user/1001'],
  ['tmpfs',1024,0,'/run/credentials/serial-getty@ttyS0.service']];
function availK(d){return d[3]==='/'?d[1]-d[2]-1048576:d[1]-d[2]} /* what a file system has free in kB, less root's reserved blocks on / */
function rootAvail(){return aptSize(availK(DISKS.filter(function(d){return d[3]==='/'})[0])*1024)} /* apt's Space needed: ... available */
cmd('df','/usr/bin','report file system space usage','df [OPTION]... [FILE]...',['shows, for each mounted file system, its size, how much is used and how much is left, in 1K blocks, or with -h in sizes that read easily.','',
  '-h, --human-readable   print sizes in powers of 1024 (e.g., 1023M)',
  'FILE   show only the file system each FILE is on'],function(a){
  if(!gopts('df',a,'aBiFhHklmPTtvx',['all/a','block-size=/B','inodes/i','human-readable/h','si/H','local/l','output?','portability/P','print-type/T','sync','no-sync','total','type=/t',
    'exclude-type=/x','help','version'],'BFtx'))return; /* coreutils 9.7 df.c's options */
  var o=opts(a),h=o.has('h','human-readable'),D=DISKS,bad=false;
  if(o.ops.length){ /* the file system each is on: the mount point nearest above it, the kernel's own (proc, sysfs, devpts) included */
    var K=DISKS.concat([['proc',0,0,'/proc'],['sysfs',0,0,'/sys'],['devpts',0,0,'/dev/pts']]);
    D=[];
    o.ops.forEach(function(x){
      var n=P.find(x);
      if(!n){err('df: '+x+': '+P.why(x,true));bad=true;return}
      var p=P.pathOf(n);
      D.push(K.filter(function(d){return p===d[3]||p.indexOf(d[3]==='/'?'/':d[3]+'/')===0}).sort(function(x,y){return y[3].length-x[3].length})[0]);
    });
    if(!D.length){err('df: no file systems processed');return}
  }
  var R=D.map(function(d){
    var avail=availK(d),pct=!d[1]?'-':(d[2]?Math.ceil(100*d[2]/(d[2]+avail)):0)+'%';
    return [d[0],h&&d[1]?human(d[1]*1024):String(d[1]),h?(d[2]?human(d[2]*1024):'0'):String(d[2]),h&&d[1]?human(avail*1024):String(avail),pct,d[3]];
  });
  var hd=['Filesystem',h?'Size':'1K-blocks','Used',h?'Avail':'Available','Use%','Mounted on'],W=[0,0,0,0,0];
  [hd].concat(R).forEach(function(r){for(var i=0;i<5;i++)W[i]=Math.max(W[i],r[i].length)});
  W=W.map(function(x,i){return Math.max(x,[14,5,5,5,4][i])}); /* df's narrowest columns */
  lines([hd].concat(R).map(function(r,j){
    return r[0].padEnd(W[0])+' '+r[1].padStart(W[1])+' '+r[2].padStart(W[2])+' '+r[3].padStart(W[3])+' '+(j?r[4].padStart(W[4]):r[4])+' '+r[5];
  }));
});

/* the network: iproute2 */
function ipAddr(brief,only){
  if(brief)return ['lo               UNKNOWN        127.0.0.1/8 ::1/128 ','ens3             UP             '+D.ip4+'/24 '+D.ip6+'/64 fe80::5054:ff:fe3a:7c1e/64 '].filter(function(l,i){return !only||only===(i?'ens3':'lo')});
  var L=[['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000','    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00',
    '    inet 127.0.0.1/8 scope host lo','       valid_lft forever preferred_lft forever','    inet6 ::1/128 scope host noprefixroute ','       valid_lft forever preferred_lft forever'],
   ['2: ens3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000','    link/ether '+D.mac+' brd ff:ff:ff:ff:ff:ff','    altname enp0s3',
    '    inet '+D.ip4+'/24 brd 203.0.113.255 scope global ens3','       valid_lft forever preferred_lft forever','    inet6 '+D.ip6+'/64 scope global ','       valid_lft forever preferred_lft forever',
    '    inet6 fe80::5054:ff:fe3a:7c1e/64 scope link proto kernel_ll ','       valid_lft forever preferred_lft forever']];
  return L.filter(function(x,i){return !only||only===(i?'ens3':'lo')}).reduce(function(a,b){return a.concat(b)},[]);
}
var IPHELP={"top":["Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }","       ip [ -force ] -batch filename","where  OBJECT := { address | addrlabel | fou | help | ila | ioam | l2tp | link |","                   macsec | maddress | monitor | mptcp | mroute | mrule |","                   neighbor | neighbour | netconf | netns | nexthop | ntable |","                   ntbl | route | rule | sr | stats | tap | tcpmetrics |","                   token | tunnel | tuntap | vrf | xfrm }","       OPTIONS := { -V[ersion] | -s[tatistics] | -d[etails] | -r[esolve] |","                    -h[uman-readable] | -iec | -j[son] | -p[retty] |","                    -f[amily] { inet | inet6 | mpls | bridge | link } |","                    -4 | -6 | -M | -B | -0 |","                    -l[oops] { maximum-addr-flush-attempts } | -echo | -br[ief] |","                    -o[neline] | -t[imestamp] | -ts[hort] | -b[atch] [filename] |","                    -rc[vbuf] [size] | -n[etns] name | -N[umeric] | -a[ll] |","                    -c[olor]}"],"address":["Usage: ip address {add|change|replace} IFADDR dev IFNAME [ LIFETIME ]","                                                      [ CONFFLAG-LIST ]","       ip address del IFADDR dev IFNAME [mngtmpaddr]","       ip address {save|flush} [ dev IFNAME ] [ scope SCOPE-ID ] [ to PREFIX ]","                            [ FLAG-LIST ] [ label LABEL ] [ { up | down } ]","       ip address [ show [ dev IFNAME ] [ scope SCOPE-ID ] [ master DEVICE ]","                         [ nomaster ]","                         [ type TYPE ] [ to PREFIX ] [ FLAG-LIST ]","                         [ label LABEL ] [ { up | down } ] [ vrf NAME ]","                         [ proto ADDRPROTO ] ]","       ip address {showdump|restore}","IFADDR := PREFIX | ADDR peer PREFIX","          [ broadcast ADDR ] [ anycast ADDR ]","          [ label IFNAME ] [ scope SCOPE-ID ] [ metric METRIC ]","          [ proto ADDRPROTO ]","SCOPE-ID := [ host | link | global | NUMBER ]","FLAG-LIST := [ FLAG-LIST ] FLAG","FLAG  := [ permanent | dynamic | secondary | primary |","           [-]tentative | [-]deprecated | [-]dadfailed | temporary |","           CONFFLAG-LIST ]","CONFFLAG-LIST := [ CONFFLAG-LIST ] CONFFLAG","CONFFLAG  := [ home | nodad | mngtmpaddr | noprefixroute | autojoin ]","LIFETIME := [ valid_lft LFT ] [ preferred_lft LFT ]","LFT := forever | SECONDS","ADDRPROTO := [ NAME | NUMBER ]","TYPE := { amt | bareudp | bond | bond_slave | bridge | bridge_slave |","          dsa | dummy | erspan | geneve | gre | gretap | gtp | hsr |","          ifb | ip6erspan | ip6gre | ip6gretap | ip6tnl |","          ipip | ipoib | ipvlan | ipvtap |","          macsec | macvlan | macvtap | netdevsim |","          netkit | nlmon | pfcp | rmnet | sit | team | team_slave |","          vcan | veth | vlan | vrf | vti | vxcan | vxlan | wwan |","          xfrm | virt_wifi }"],"link":["Usage: ip link add [link DEV | parentdev NAME] [ name ] NAME","\t\t    [ txqueuelen PACKETS ]","\t\t    [ address LLADDR ]","\t\t    [ broadcast LLADDR ]","\t\t    [ mtu MTU ] [index IDX ]","\t\t    [ numtxqueues QUEUE_COUNT ]","\t\t    [ numrxqueues QUEUE_COUNT ]","\t\t    [ netns { PID | NETNSNAME | NETNSFILE } ]","\t\t    type TYPE [ ARGS ]","","\tip link delete { DEVICE | dev DEVICE | group DEVGROUP } type TYPE [ ARGS ]","","\tip link { set | change } { DEVICE | dev DEVICE | group DEVGROUP }","\t\t\t[ { up | down } ]","\t\t\t[ type TYPE ARGS ]","\t\t[ arp { on | off } ]","\t\t[ dynamic { on | off } ]","\t\t[ multicast { on | off } ]","\t\t[ allmulticast { on | off } ]","\t\t[ promisc { on | off } ]","\t\t[ trailers { on | off } ]","\t\t[ carrier { on | off } ]","\t\t[ txqueuelen PACKETS ]","\t\t[ name NEWNAME ]","\t\t[ address LLADDR ]","\t\t[ broadcast LLADDR ]","\t\t[ mtu MTU ]","\t\t[ netns { PID | NETNSNAME | NETNSFILE } ]","\t\t[ link-netns NAME | link-netnsid ID ]","\t\t[ alias NAME ]","\t\t[ vf NUM [ mac LLADDR ]","\t\t\t [ vlan VLANID [ qos VLAN-QOS ] [ proto VLAN-PROTO ] ]","\t\t\t [ rate TXRATE ]","\t\t\t [ max_tx_rate TXRATE ]","\t\t\t [ min_tx_rate TXRATE ]","\t\t\t [ spoofchk { on | off} ]","\t\t\t [ query_rss { on | off} ]","\t\t\t [ state { auto | enable | disable} ]","\t\t\t [ trust { on | off} ]","\t\t\t [ node_guid EUI64 ]","\t\t\t [ port_guid EUI64 ] ]","\t\t[ { xdp | xdpgeneric | xdpdrv | xdpoffload } { off |","\t\t\t  object FILE [ { section | program } NAME ] [ verbose ] |","\t\t\t  pinned FILE } ]","\t\t[ master DEVICE ][ vrf NAME ]","\t\t[ nomaster ]","\t\t[ addrgenmode { eui64 | none | stable_secret | random } ]","\t\t[ protodown { on | off } ]","\t\t[ protodown_reason PREASON { on | off } ]","\t\t[ gso_max_size BYTES ] [ gso_ipv4_max_size BYTES ] [ gso_max_segs PACKETS ]","\t\t[ gro_max_size BYTES ] [ gro_ipv4_max_size BYTES ]","","\tip link show [ DEVICE | group GROUP ] [ { up | down } ] [master DEV] [vrf NAME]","\t\t[type TYPE] [nomaster] [ novf ]","","\tip link xstats type TYPE [ ARGS ]","","\tip link afstats [ dev DEVICE ]","\tip link property add dev DEVICE [ altname NAME .. ]","\tip link property del dev DEVICE [ altname NAME .. ]","","\tip link help [ TYPE ]","","TYPE := { amt | bareudp | bond | bond_slave | bridge | bridge_slave |","          dsa | dummy | erspan | geneve | gre | gretap | gtp | hsr |","          ifb | ip6erspan | ip6gre | ip6gretap | ip6tnl |","          ipip | ipoib | ipvlan | ipvtap |","          macsec | macvlan | macvtap | netdevsim |","          netkit | nlmon | pfcp | rmnet | sit | team | team_slave |","          vcan | veth | vlan | vrf | vti | vxcan | vxlan | wwan |","          xfrm | virt_wifi }"],"route":["Usage: ip route { list | flush } SELECTOR","       ip route save SELECTOR","       ip route restore","       ip route showdump","       ip route get [ ROUTE_GET_FLAGS ] [ to ] ADDRESS","                            [ from ADDRESS iif STRING ]","                            [ oif STRING ] [ tos TOS ]","                            [ mark NUMBER ] [ vrf NAME ]","                            [ uid NUMBER ] [ ipproto PROTOCOL ]","                            [ sport NUMBER ] [ dport NUMBER ]","                            [ as ADDRESS ] [ flowlabel FLOWLABEL ]","       ip route { add | del | change | append | replace } ROUTE","SELECTOR := [ root PREFIX ] [ match PREFIX ] [ exact PREFIX ]","            [ table TABLE_ID ] [ vrf NAME ] [ proto RTPROTO ]","            [ type TYPE ] [ scope SCOPE ]","ROUTE := NODE_SPEC [ INFO_SPEC ]","NODE_SPEC := [ TYPE ] PREFIX [ tos TOS ]","             [ table TABLE_ID ] [ proto RTPROTO ]","             [ scope SCOPE ] [ metric METRIC ]","             [ ttl-propagate { enabled | disabled } ]","INFO_SPEC := { NH | nhid ID } OPTIONS FLAGS [ nexthop NH ]...","NH := [ encap ENCAPTYPE ENCAPHDR ] [ via [ FAMILY ] ADDRESS ]","      [ dev STRING ] [ weight NUMBER ] NHFLAGS","FAMILY := [ inet | inet6 | mpls | bridge | link ]","OPTIONS := FLAGS [ mtu NUMBER ] [ advmss NUMBER ] [ as [ to ] ADDRESS ]","           [ rtt TIME ] [ rttvar TIME ] [ reordering NUMBER ]","           [ window NUMBER ] [ cwnd NUMBER ] [ initcwnd NUMBER ]","           [ ssthresh NUMBER ] [ realms REALM ] [ src ADDRESS ]","           [ rto_min TIME ] [ hoplimit NUMBER ] [ initrwnd NUMBER ]","           [ features FEATURES ] [ quickack BOOL ] [ congctl NAME ]","           [ pref PREF ] [ expires TIME ] [ fastopen_no_cookie BOOL ]","TYPE := { unicast | local | broadcast | multicast | throw |","          unreachable | prohibit | blackhole | nat }","TABLE_ID := [ local | main | default | all | NUMBER ]","SCOPE := [ host | link | global | NUMBER ]","NHFLAGS := [ onlink | pervasive ]","RTPROTO := [ kernel | boot | static | NUMBER ]","PREF := [ low | medium | high ]","TIME := NUMBER[s|ms]","BOOL := [1|0]","FEATURES := ecn","ENCAPTYPE := [ mpls | ip | ip6 | seg6 | seg6local | rpl | ioam6 | xfrm ]","ENCAPHDR := [ MPLSLABEL | SEG6HDR | SEG6LOCAL | IOAM6HDR | XFRMINFO ]","SEG6HDR := [ mode SEGMODE ] segs ADDR1,ADDRi,ADDRn [hmac HMACKEYID] [cleanup]","SEGMODE := [ encap | encap.red | inline | l2encap | l2encap.red ]","SEG6LOCAL := action ACTION [ OPTIONS ] [ count ]","ACTION := { End | End.X | End.T | End.DX2 | End.DX6 | End.DX4 |","            End.DT6 | End.DT4 | End.DT46 | End.B6 | End.B6.Encaps |","            End.BM | End.S | End.AS | End.AM | End.BPF }","OPTIONS := OPTION [ OPTIONS ]","OPTION := { flavors FLAVORS | srh SEG6HDR | nh4 ADDR | nh6 ADDR | iif DEV | oif DEV |","            table TABLEID | vrftable TABLEID | endpoint PROGNAME }","FLAVORS := { FLAVOR[,FLAVOR] }","FLAVOR := { psp | usp | usd | next-csid }","IOAM6HDR := trace prealloc type IOAM6_TRACE_TYPE ns IOAM6_NAMESPACE size IOAM6_TRACE_SIZE","XFRMINFO := if_id IF_ID [ link_dev LINK ]","ROUTE_GET_FLAGS := ROUTE_GET_FLAG [ ROUTE_GET_FLAGS ]","ROUTE_GET_FLAG := [ connected | fibmatch | notify ]"],"neighbour":["Usage: ip neigh { add | del | change | replace }","                { ADDR [ lladdr LLADDR ] [ nud STATE ] proxy ADDR }","                [ dev DEV ] [ router ] [ use ] [ managed ] [ extern_learn ]","                [ protocol PROTO ]","","\tip neigh { show | flush } [ proxy ] [ to PREFIX ] [ dev DEV ] [ nud STATE ]","\t\t\t\t  [ vrf NAME ] [ nomaster ]","\tip neigh get { ADDR | proxy ADDR } dev DEV","","STATE := { delay | failed | incomplete | noarp | none |","           permanent | probe | reachable | stale }"]}; /* iproute2 6.15's usage(): ip help, and each object's help */
cmd('ip','/usr/bin','show / manipulate routing, network devices, interfaces and tunnels','ip [ OPTIONS ] OBJECT { COMMAND | help }',[
  'shows the network: ip addr its addresses, ip link its interfaces, ip route where packets go. -br makes it brief. changing any of it needs root.','',
  '-br, -brief   print only basic information in a tabular format for better readability',
  'address, link, neighbour, route   the objects it knows; each may be shortened, as ip a, ip l, ip n and ip r',
  'show [dev name]   the command, and the default. with ip address, dev name shows only that interface, lo or ens3. add, del, set, change, replace, flush and append are refused',
  'help   print the usage of ip, given as the object, or of the object it follows'],function(a){
  var br=a.indexOf('-br')>=0||a.indexOf('-brief')>=0,w=a.filter(function(x){return x.charAt(0)!=='-'}),ob=w[0]||'',verb=w[1]||'show',dev=w.indexOf('dev')>=0?w[w.indexOf('dev')+1]:null;
  var obj=!ob||ob==='help'?'top':'address'.indexOf(ob)===0||ob==='addr'?'address':'link'.indexOf(ob)===0?'link':'route'.indexOf(ob)===0?'route':'neighbour'.indexOf(ob)===0||'neighbor'.indexOf(ob)===0?'neighbour':null;
  if(obj==='top'||obj&&verb==='help'){IPHELP[obj].forEach(function(l){err(l)});P.queue(function(){P.status(255)});return} /* usage(): on stderr, and exit(-1) */
  if(dev&&dev!=='lo'&&dev!=='ens3'){err('Device "'+dev+'" does not exist.');P.status(1);return}
  if(/^(add|del|delete|set|change|replace|flush|append)$/.test(verb)){err('RTNETLINK answers: Operation not permitted');P.status(2);return}
  if('address'.indexOf(ob)===0||ob==='addr'){lines(ipAddr(br,dev));return}
  if('link'.indexOf(ob)===0){
    lines((br?['lo               UNKNOWN        00:00:00:00:00:00 <LOOPBACK,UP,LOWER_UP> ','ens3             UP             '+D.mac+' <BROADCAST,MULTICAST,UP,LOWER_UP> ']:
      ['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000','    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00',
       '2: ens3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP mode DEFAULT group default qlen 1000','    link/ether '+D.mac+' brd ff:ff:ff:ff:ff:ff','    altname enp0s3']));
    return;
  }
  if('neighbour'.indexOf(ob)===0||'neighbor'.indexOf(ob)===0){lines([D.gw+' dev ens3 lladdr 52:54:00:0d:3c:01 REACHABLE ']);return} /* the gateway: the only other host it has spoken to */
  if('route'.indexOf(ob)===0){lines(['default via '+D.gw+' dev ens3 onlink ','203.0.113.0/24 dev ens3 proto kernel scope link src '+D.ip4+' ']);return}
  err('Object "'+ob+'" is unknown, try "ip help".');P.status(1);
});

/* processes: procps */
function procs(){ /* user, pid, ppid, vsz, rss, tty, stat, start, time, command */
  var b=hm(BOOT),l=hm(P.st.login),R=[
    ['root',1,0,24412,13216,'?','Ss',b,'0:01','/sbin/init'],['root',2,0,0,0,'?','S',b,'0:00','[kthreadd]'],['root',3,2,0,0,'?','S',b,'0:00','[pool_workqueue_release]'],
    ['root',4,2,0,0,'?','I<',b,'0:00','[kworker/R-rcu_gp]'],['root',14,2,0,0,'?','I',b,'0:00','[rcu_preempt]'],['root',15,2,0,0,'?','S',b,'0:00','[migration/0]'],
    ['root',16,2,0,0,'?','S',b,'0:00','[ksoftirqd/0]'],['root',97,2,0,0,'?','I',b,'0:00','[kworker/1:2-events]'],['root',181,2,0,0,'?','S',b,'0:00','[jbd2/vda1-8]'],
    ['root',236,1,49536,15104,'?','Ss',b,'0:00','/usr/lib/systemd/systemd-journald'],['root',268,1,27740,7296,'?','Ss',b,'0:00','/usr/lib/systemd/systemd-udevd'],
    ['systemd+',418,1,90200,7040,'?','Ssl',b,'0:00','/usr/lib/systemd/systemd-timesyncd'],
    ['message+',497,1,8740,4992,'?','Ss',b,'0:00','/usr/bin/dbus-daemon --system --address=systemd: --nofork --nopidfile --systemd-activation --syslog-only'],
    ['root',498,1,6696,2816,'?','Ss',b,'0:00','/usr/sbin/cron -f'],['root',503,1,18292,8576,'?','Ss',b,'0:00','/usr/lib/systemd/systemd-logind'],
    ['root',541,1,11788,7552,'?','Ss',b,'0:00','sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups'],['root',552,1,5872,1920,'tty1','Ss+',b,'0:00','/sbin/agetty -o -- \\u --noreset --noclear - linux'],
    ['root',553,1,10480,6584,'?','Ss',b,'0:00','login -- '+P.profile.user] /* login, once the session is open: the title it gives itself, the terminal left to the shell (as a booted trixie shows it) */,['Debian-+',820,1,40380,24052,'?','Ss',b,'0:00','/usr/sbin/exim4 -bdf -q30m'],[P.st.user,844,1,19648,10752,'?','Ss',l,'0:00','/usr/lib/systemd/systemd --user'],
    [P.st.user,848,844,21308,3428,'?','S',l,'0:00','(sd-pam)'],[P.st.user,868,553,8084,4864,'ttyS0','Ss',l,'0:00','-bash']];
  R.forEach(function(r){var t=(PSX[r[1]]||{}).t||0;r[10]=new Date(t<0||r[1]===868?P.st.login.getTime()+t*1e3:BOOT.getTime()+t*1e3);r[7]=hm(r[10])}); /* when each started */
  return R;
}
/* what /proc/PID/stat and status give for each of them, from a booted trixie with the guest at its serial console (as the visitor is):
   f the flags ps shows (4: used root's rights, 5: and forked without exec, 1: a kernel thread), p the processor it last ran on,
   t when it started (seconds after the boot; less than 0: before the login), m its major page faults, r a real-time priority,
   l its threads, s its signals pending, blocked, ignored and caught (hex). Others' WCHAN is hidden from the guest: "-" */
var PSX={1:{f:4,m:112,s:'0 7fefc1fe28014a03 1000 4ec'},14:{p:1},15:{r:99},97:{p:1},181:{p:1,t:3},
  236:{f:4,p:1,t:14,m:4,s:'0 8000400004a02 1000 100000040'},268:{f:4,p:1,t:18,m:1,s:'10000 8000000014003 1000 0'},
  418:{f:4,t:17,m:2,l:2,s:'0 8000000004002 1000 100000000'},497:{f:4,p:1,t:34,m:4,s:'0 0 1000 4001'},498:{f:4,p:1,t:34,m:1,s:'0 0 0 10001'},
  503:{f:4,t:35,m:2,s:'0 8000200014003 400001000 0'},541:{f:4,t:37,s:'0 0 1000 14005'},552:{f:4,t:37,m:1,s:'0 0 6 0'},553:{f:4,p:1,t:37,m:11,s:'0 0 80006 4001'},
  820:{f:4,t:40,m:8,s:'0 0 1000 16603'},844:{f:4,p:1,t:-2,s:'0 7fefc1fe28014a03 1000 0'},848:{f:5,t:-1,s:'0 0 1000 0'},868:{f:4,p:1,s:'0 10000 384004 4b813efb'}};
var PSWIDE=true,PSSIG={bash:'0 10000 384004 4b813efb',sh:'0 0 284004 10002',ps:'0 0 0 7391fef9'},PSFG=0; /* the shells' and ps's own signals (dash: f14-deb/real/c1.out); the terminal's foreground: ps */
function psx(r){ /* a row's flags, processor, priority, scheduling, threads, faults, code size, signals, wait channel, process group and session */
  var X=PSX[r[1]]||{},k=r[1]===2||r[2]===2,c=comm(r[9]),me=r[0]===P.st.user&&r[5]==='ttyS0',sh=c==='bash'||c==='sh';
  var o={f:X.f!==undefined?X.f:k?1:0,p:X.p!==undefined?X.p:k||r[1]<868?0:r[1]%2,pri:X.r?-1-X.r:/</.test(r[6])?0:20,cls:X.r?1:0,rt:X.r||0,l:X.l||1,m:X.m||0,
    s:(X.s||(k?'0 0 ffffffffffffffff 0':PSSIG[c]||'0 0 0 0')).split(' '),trs:me?{bash:803,sh:79,sleep:19,ps:65}[c]||19:0};
  o.w=!me?'-':sh?'do_wait':/T/.test(r[6])?'do_signal_stop':/R/.test(r[6])?'-':c==='sleep'?'hrtimer_nanosleep':'-';
  o.pg=k?0:/s/.test(r[6])||me?r[1]:r[1]===848?844:r[1];o.sid=k?0:me?868:o.pg;o.tp=r[5]==='?'?-1:r[5]==='tty1'?552:PSFG;
  return o;
}
P.procs=function(){return procs().map(function(r){return {pid:r[1],mine:r[0]===P.st.user,cmd:r[9],rss:r[4]}})}; /* for kill and $$ (and choom: rss in kB) */
D.procRows=function(){ /* for lsof: [user, pid, command, its directory, its program] */
  return procs().concat(shRows(),bgRows(),[self('lsof')]).map(function(r){var c=comm(r[9]),mine=r[0]===P.st.user;
    return [r[0],r[1],c,mine&&r[5]==='ttyS0'?P.st.cwd:'/',c==='bash'||c==='sh'?'/usr/bin/'+(c==='sh'?'dash':c):r[9].charAt(0)==='/'?r[9].split(' ')[0]:'/usr/bin/'+c]});
};
function comm(c){return c==='/sbin/init'?'systemd':/^\[.*\]$/.test(c)?c.slice(1,-1):c.replace(/^-/,'').split(' ')[0].replace(/:$/,'').replace(/^.*\//,'').slice(0,15)} /* the command's name, as ps and top show it: a kernel thread's whole, else 15 letters at most (f13-deb/real/p3.out); init is systemd's link, and the name is the program's */
function self(c){var t=P.now();return [P.st.user,P.pidNow()||P.newPid(),868,11076,4224,'ttyS0','R+',hm(t),'0:00',c,t]}
function bgRows(me){return P.jobs().filter(function(j){return j.pid!==me}).map(function(j){return [P.st.user,j.pid,868,5476,1792,'ttyS0',j.stopped?'T':'S',hm(j.start),'0:00',j.cmd,j.start]})} /* what was started with &: sleeping, or stopped */
function shRows(){var up=868;return P.bourne.shells().map(function(t){var r=t.bash?[P.st.user,t.pid,up,8084,4864,'ttyS0','S',hm(t.start),'0:00','bash',t.start]:[P.st.user,t.pid,up,2580,1536,'ttyS0','S',hm(t.start),'0:00','sh',t.start];up=t.pid;return r})} /* the shells started at the terminal: dash (sh), bash */
var PSUSER={'systemd+':'systemd-timesync','message+':'messagebus','Debian-+':'Debian-exim'}; /* the table's names, as ps cuts them to 8 */
function psUid(r){var u=idOf(PSUSER[r[0]]||r[0]);return u?u.uid:0}
function psNi(r){var x=psx(r);return x.cls?'-':x.pri-20} /* the nice value; none for a real-time thread */
function psT(r){return Math.max(0,Math.floor((P.now()-r[10])/1e3))} /* seconds since it started */
function psSig(i){return function(r){var v=psx(r).s[i].padStart(16,'0'),n=v.replace(/^0+/,'').length;return PSWIDE?v:n>8?'<'+v.slice(-8):v.slice(-8)}} /* output.c help_pr_sig */
function psGrp(r){var u=idOf(PSUSER[r[0]]||r[0]);return u?u.G[0]:[0,'root']}
var PSSHORT={C:'pcpu',G:'tpgid',P:'ppid',T:'start_time',U:'uid',c:'cmd',f:'flags',g:'pgrp',o:'session',p:'pid',r:'rss',t:'tty',u:'user',v:'vsize',y:'priority'}; /* output.c shortsort_array: O's letters */
/* procps-ng 4.0.4 ps/output.c format_array, the columns this ps fills: header, width, R(ight), L(eft), U(ser: cut with a + when it is not
   the last column) or X (a command: as wide as it needs when last, else cut to its width), value */
var PSK={pid:['PID',7,'R',function(r){return r[1]}],ppid:['PPID',7,'R',function(r){return r[2]}],
  user:['USER',8,'U'],euser:['EUSER',8,'U'],ruser:['RUSER',8,'U'],uname:['USER',8,'U'],uid:['UID',5,'R',psUid],euid:['EUID',5,'R',psUid],ruid:['RUID',5,'R',psUid],
  tty:['TT',8,'L',5],tt:['TT',8,'L',5],tname:['TTY',8,'L',5],stat:['STAT',4,'L',6],s:['S',1,'L',function(r){return r[6].charAt(0)}],state:['S',1,'L',function(r){return r[6].charAt(0)}],
  time:['TIME',8,'R',function(r){return '00:00:0'+r[8].slice(-1)}],cputime:['TIME',8,'R',function(r){return '00:00:0'+r[8].slice(-1)}],bsdtime:['TIME',6,'R',8],
  '%cpu':['%CPU',4,'R',function(r){return r[1]===1?'0.4':'0.0'}],pcpu:['%CPU',4,'R',function(r){return r[1]===1?'0.4':'0.0'}],
  '%mem':['%MEM',4,'R',function(r){return (r[4]*100/D.mem.MemTotal).toFixed(1)}],pmem:['%MEM',4,'R',function(r){return (r[4]*100/D.mem.MemTotal).toFixed(1)}],
  vsz:['VSZ',6,'R',3],vsize:['VSZ',6,'R',3],rss:['RSS',5,'R',4],rsz:['RSZ',5,'R',4],
  comm:['COMMAND',15,'X',function(r){return r.tc||comm(r[9])}],ucomm:['COMMAND',15,'X',function(r){return r.tc||comm(r[9])}],ucmd:['CMD',15,'X',function(r){return r.tc||comm(r[9])}],
  args:['COMMAND',27,'X',9],command:['COMMAND',27,'X',9],cmd:['CMD',27,'X',9],stime:['STIME',5,'R',7],start_time:['START',5,'R',7],
  c:['C',2,'R',function(){return 0}],ni:['NI',3,'R',psNi],nice:['NI',3,'R',psNi],
  f:['F',1,'R',function(r){return psx(r).f}],sz:['SZ',5,'R',function(r){return Math.floor(r[3]/4)}],addr:['ADDR',4,'R',function(){return '-'}],addr_1:['ADDR',1,'L',function(){return '-'}],
  wchan:['WCHAN',6,'W',function(r){return psx(r).w}],psr:['PSR',3,'R',function(r){return psx(r).p}],sgi_p:['P',1,'R',function(r){var x=psx(r);return /^R/.test(r[6])?x.p:'*'}],
  pri:['PRI',3,'R',function(r){return 39-psx(r).pri}],opri:['PRI',3,'R',function(r){return 60+psx(r).pri}],priority:['PRI',3,'R',function(r){return psx(r).pri}],
  cls:['CLS',3,'R',function(r){return psx(r).cls?'FF':'TS'}],class:['CLS',3,'L',function(r){return psx(r).cls?'FF':'TS'}],sched:['SCH',3,'R',function(r){return psx(r).cls}],
  rtprio:['RTPRIO',6,'R',function(r){var x=psx(r);return x.cls?x.rt:'-'}],nlwp:['NLWP',4,'R',function(r){return psx(r).l}],
  pgid:['PGID',7,'R',function(r){return psx(r).pg}],sid:['SID',7,'R',function(r){return psx(r).sid}],tpgid:['TPGID',7,'R',function(r){return psx(r).tp}],
  lwp:['LWP',7,'R',function(r){return r.tid||r[1]}],spid:['SPID',7,'R',function(r){return r.tid||r[1]}],tid:['TID',7,'R',function(r){return r.tid||r[1]}],
  etime:['ELAPSED',11,'R',function(r){var t=psT(r),d=Math.floor(t/86400),h=Math.floor(t/3600)%24;return (d?d+'-':'')+(d||h?p2(h)+':':'')+p2(Math.floor(t/60)%60)+':'+p2(t%60)}],
  etimes:['ELAPSED',7,'R',psT],start:['STARTED',8,'R',function(r){var d=r[10];return P.now()-d<864e5?hm(d)+':'+p2(d.getSeconds()):'  '+MON[d.getMonth()].slice(0,3)+' '+p2(d.getDate())}],
  lstart:['STARTED',24,'R',function(r){var d=r[10];return WDAY[d.getDay()].slice(0,3)+' '+MON[d.getMonth()].slice(0,3)+' '+String(d.getDate()).padStart(2)+' '+hm(d)+':'+p2(d.getSeconds())+' '+d.getFullYear()}],
  group:['GROUP',8,'U',function(r){return psGrp(r)[1]}],gid:['GID',5,'R',function(r){return psGrp(r)[0]}],
  maj_flt:['MAJFL',6,'R',function(r){return psx(r).m}],majflt:['MAJFLT',6,'R',function(r){return psx(r).m}],
  m_trs:['TRS',5,'R',function(r){return psx(r).trs}],trs:['TRS',4,'R',function(r){return psx(r).trs}],m_drs:['DRS',5,'R',function(r){return r[3]-psx(r).trs}],
  pending:['PENDING',9,'S',psSig(0)],sig_block:['BLOCKED',9,'S',psSig(1)],sig_ignore:['IGNORED',9,'S',psSig(2)],caught:['CAUGHT',9,'S',psSig(3)]};
['flag','flags'].forEach(function(k){PSK[k]=PSK.f});PSK.pgrp=['PGRP',7,'R',PSK.pgid[3]];PSK.sess=PSK.session=['SESS',7,'R',PSK.sid[3]];PSK.intpri=PSK.opri;PSK.policy=['POL',3,'L',PSK.class[3]];
PSK.thcount=['THCNT',5,'R',PSK.nlwp[3]];PSK.egroup=['EGROUP',8,'U',PSK.group[3]];PSK.rgroup=['RGROUP',8,'U',PSK.group[3]];PSK.egid=['EGID',5,'R',PSK.gid[3]];PSK.rgid=['RGID',5,'R',PSK.gid[3]];
PSK.pagein=['PAGEIN',6,'R',PSK.maj_flt[3]];PSK.tsiz=['TSIZ',4,'R',PSK.trs[3]];PSK.drs=PSK.m_drs;PSK.sig=PSK.pending;PSK.blocked=PSK.sigmask=PSK.sig_block;PSK.ignored=PSK.sigignore=PSK.sig_ignore;
PSK.sigcatch=PSK.caught;PSK.cputimes=PSK.times=['TIME',8,'R',function(r){return +r[8].slice(-1)}];
PSK[' uid']=['UID',8,'U']; /* -f's (uid_hack): the user's name */
function psCol(k,h,w){var s=PSK[k];return {k:k,h:h===undefined?s[0]:h,w:w||Math.max(s[1],h===undefined?0:h.length),j:s[2],v:s[3]}}
function psFormat(x){ /* sortformat.c format_parse: "pid,user:12,comm=Name"; the last item's header is the rest of the list */
  if(!/[^ ,\t\n]/.test(x))return 'empty format list';
  if(/^[ ,\t\n]|[ ,\t\n][ ,\t\n]/.test(x))return 'improper format list';
  x=x.replace(/[ ,\t\n]$/,'');
  var L=[],n=x.split(/[ ,\t\n]/).length,w=x;
  for(var i=0;i<n;i++){
    var m=i<n-1?/^([^ ,\t\n]*)[ ,\t\n]([\s\S]*)$/.exec(w):[0,w,''],it=m[1],h,wd;w=m[2];
    var e=it.indexOf('=');if(e>=0){h=it.slice(e+1);it=it.slice(0,e)}
    var c=it.indexOf(':');if(c>=0){wd=it.slice(c+1);it=it.slice(0,c);if(!/^[1-9]\d*$/.test(wd))return 'column widths must be unsigned decimal numbers'}
    if(!PSK[it]||it===' uid')return 'unknown user-defined format specifier "'+it+'"';
    L.push(psCol(it,h,wd?+wd:0));
  }
  return L;
}
function psArgs(a,GNU){ /* procps-ng 4.0.4 ps/parser.c arg_parse: the words are read as System V (-ef), BSD (aux) and GNU (--sort) options; when that
  fails they are read again, each as BSD letters, and only when that fails too is the first reading's complaint said. A letter that takes a value
  takes the rest of its word, or the next word. Gives the complaint, or what was asked: which processes (select.c), in which columns (sortformat.c) */
  var GA=/^(Group|User|cols|columns|date-format|format|group|lines|pid|ppid|quick-pid|rows|sid|sort|tty|user|width)$/;
  var SVV={C:'list of command names must follow -C',D:'date format must follow -D',G:'list of real groups must follow -G',O:'format or sort specification must follow -O',
    U:'list of real users must follow -U',g:'list of session leaders OR effective group names must follow -g',o:'format specification must follow -o',p:'list of process IDs must follow -p',
    q:'List of process IDs must follow -q.',s:'list of session IDs must follow -s',t:'list of terminals (pty, tty...) must follow -t',u:'list of users must follow -u'};
  var BV={O:'format or sort specification must follow O',U:'list of users must follow U',k:"long sort specification must follow 'k'",o:'format specification must follow o',
    p:'list of process IDs must follow p',q:'List of process IDs must follow q.'};
  function pass(bsd){
    var S={pref:bsd,all:false,ss:{},pid:[],user:[],comm:[],ppid:[],o:[],ff:{},fm:{},forest:'',noh:false,sort:[],run:false,tf:{},env:false};
    function pids(v,to){var L=v.split(/[ ,]+/).filter(String);for(var i=0;i<L.length;i++){if(!/^\d+$/.test(L[i]))return 'process ID list syntax error';if(+L[i]<1)return 'process ID out of range';to.push(+L[i])}return null}
    function users(v){var L=v.split(/[ ,]+/).filter(String);for(var i=0;i<L.length;i++){if(/^\d+$/.test(L[i]))S.user.push(+L[i]);else{var u=idOf(L[i]);if(!u)return 'user name does not exist';S.user.push(u.uid)}}return null}
    function fmt(v){var f=psFormat(v);if(typeof f==='string')return f;S.o=S.o.concat(f);return null}
    function preO(v,U){ /* sortformat.c parse_O_option: -O is -o with the default columns round it; O is a sort order of short keys if it can be, else as -O */
      if(!U&&/^[CGJKMNPRSTUcfgjkmnoprstuvy+-]+$/.test(v)&&!/[+-]([+-]|$)/.test(v)&&!/([^+-]).*\1/.test(v)){
        v.replace(/([+-]?)(.)/g,function(_,d,k){k=PSSHORT[k];if(PSK[k])S.sort.push([k,d==='-'?-1:1])});return null}
      if(S.o.length)return U?'option -O can not follow other format options':'option O is neither first format nor sort order';
      var f=psFormat(v);if(typeof f==='string')return f;S.o=[psCol('pid')].concat(f,(U?'state,tname,time,command':'state,tname,cputime,comm').split(',').map(function(k){return psCol(k)}));return null}
    function sort(v){var L=v.split(',');for(var i=0;i<L.length;i++){var k=L[i].replace(/^[-+]/,'');if(!PSK[k]||k===' uid')return 'unknown sort specifier';S.sort.push([k,L[i].charAt(0)==='-'?-1:1])}return null}
    for(var i=0;i<a.length;i++){
      var x=a[i],m,e=null;
      if(/^--[A-Za-z]/.test(x)){var k=x.slice(2).split(/[:=]/)[0],v=null;if(!GNU.test(k))return 'unknown gnu long option';
        if(GA.test(k)){var q=/[:=]/.exec(x.slice(2));v=q?x.slice(3+q.index):a[++i];if(v===undefined)v=null}
        if(k==='forest')S.forest='b';else if(/^no-?head/.test(k))S.noh=true;else if(k==='format'&&v!==null)e=fmt(v);else if(k==='pid'&&v!==null)e=pids(v,S.pid);
        else if(k==='ppid'&&v!==null)e=pids(v,S.ppid);else if((k==='user'||k==='User')&&v!==null)e=users(v);else if(k==='sort'&&v!==null)e=sort(v);
        if(e)return e;continue}
      var sysv=/^-[A-Za-z]/.test(x);
      if(!sysv&&!/^[A-Za-z]/.test(x)){if(/^\d+$/.test(x)){S.pref=true;S.pid.push(+x)}continue} /* process numbers */
      if(bsd&&!sysv)return 'second chance parse failed, not BSD or SysV';
      if(!sysv)S.pref=true;
      var L=sysv?x.slice(1):x;
      for(var j=0;j<L.length;j++){var c=L.charAt(j);
        if(sysv&&!bsd){
          if(c==='x')return 'must set personality to get -x option';
          if(c==='-')return "embedded '-' among SysV options makes no sense";
          if('ACDFGHLMNOPTUVZacdefgjlmopqrstuwy'.indexOf(c)<0)return 'unsupported SysV option';
          m='CDGOUgopqstu'.indexOf(c)>=0;
          if(c==='A'||c==='e')S.all=true;else if(c==='a'||c==='d')S.ss['U'+c]=1;else if(c==='H')S.forest='u';else if(c==='f'||c==='l')S.ff['U'+c]=1;
          else if(c==='F'){S.ff.Uf=1;S.fm.F=1}else if('Pcjy'.indexOf(c)>=0)S.fm[c]=1; /* -F: -f and more columns; -j, -y, -c, -P change the list */
          else if('LTm'.indexOf(c)>=0)S.tf[c]=1; /* threads: -L and -T a row for each, -m each after its process */
        }else{
          if(c==='W')return 'obsolete W option not supported (you have a /dev/drum?)';
          if(c==='-')return "embedded '-' among BSD options makes no sense";
          if('0123456789HLMOSTUVXZacefghjklmnopqrstuvwx'.indexOf(c)<0)return 'unsupported option (BSD syntax)';
          m=/[0-9OUkopqt]/.test(c);
          if(c==='a'||c==='x'||c==='g')S.ss['B'+c]=1;else if(c==='f')S.forest='b';else if(c==='h')S.noh=true;else if(c==='r')S.run=true;else if('jlsuv'.indexOf(c)>=0)S.ff['B'+c]=1;
          else if(c==='m')S.tf.m=1;else if(c==='H')S.tf.H=1;else if(c==='e')S.env=true; /* m: threads after each process, H: threads as processes, e: the environment after the command */
        }
        if(m){ /* the value: the rest of the word, or the next word; a process number is the rest of its word */
          var v=j<L.length-1?L.slice(j+(/\d/.test(c)?0:1)):/\d/.test(c)?c:a[i+1];
          if(j===L.length-1&&!/\d/.test(c))i++;
          if(v===undefined){var msg=(sysv&&!bsd?SVV:BV)[c];if(msg)return msg;break}
          if(c==='o')e=fmt(v);else if(c==='O')e=preO(v,sysv&&!bsd);else if(c==='p'||c==='q'||/\d/.test(c))e=pids(v,S.pid);else if(c==='u'||c==='U')e=users(v);else if(c==='C'&&!bsd)S.comm=S.comm.concat(v.split(/[ ,]+/));
          else if(c==='k')e=sort(v);
          if(e)return e;
          break;
        }
      }
    }
    var F=Object.keys(S.ff).sort().join(' ');
    if(S.o.length&&F)return 'conflicting format options';
    if(S.o.length&&Object.keys(S.fm).length)return 'can not use output modifiers with user-defined output';
    if(F&&!/^(Uf|Uf Ul|Ul|Bj|Bl|Bs|Bu|Bv)$/.test(F))return 'conflicting format options';
    if(S.fm.y&&!S.ff.Ul&&!/B/.test(F))return 'modifier -y without format -l makes no sense';
    var ss=S.ss,U=ss.Ua||ss.Ud,sw=(ss.Ua?'a':'')+(ss.Ud?'d':'')+(ss.Bg||!U?'G':'')+(ss.Ba?'A':'')+(ss.Bx?'X':''); /* select.c select_bits_setup */
    if(!S.all){
      if(!U&&!ss.Ba&&!ss.Bx&&!ss.Bg&&!S.pref)S.bits=0xaa00; /* ps's own user on its own terminal */
      else if(sw==='GAX')S.all=true;
      else{S.bits={ad:0x3f3f,a:0x0303,d:0x3333,G:0x0a0a,GA:0x0f0f,GX:0xaaaa}[sw];if(!S.bits)return 'process selection options conflict'}
    }
    S.simple=U||ss.Ba||ss.Bx||ss.Bg;
    S.F=F;return S;
  }
  var e=pass(false);
  if(typeof e!=='string')return e;
  var e2=pass(true);
  return typeof e2==='string'?e:e2;
}
function psForest(R,type){ /* display.c show_forest/show_tree and output.c forest_helper: by parent, the children under each, init's children at its
  own level ("ps f" and --forest: " \_ "; -H: two spaces a level); the trees are taken last first */
  var S=R.slice().sort(function(x,y){return x[2]-y[2]||x[1]-y[1]}),L=[];
  function tree(r,anc,sib,top){
    var pre=top?'':anc+(sib?'+':'L');L.push([r,pre.replace(/./g,function(c){return type==='u'?'  ':{' ':'    ','|':' |  '}[c]||' \\_ '})]);
    var K=S.filter(function(k){return k[2]===r[1]}),a2=top?'':anc+(sib?'|':' ');
    K.forEach(function(k,i){if(r[1]===1&&type!=='u')tree(k,'',i<K.length-1,true);else tree(k,a2,i<K.length-1,false)});
  }
  for(var i=S.length-1;i>=0;i--)if(!S.some(function(p){return p[1]===S[i][2]}))tree(S[i],'',false,true);
  return L;
}
/* threads (display.c): -L, -T and H give a row to each thread of a process, m and -m the process's row and then one for each of its threads, with
   "-" where a column is the process's alone or the thread's alone (output.c format_array's PO and TO). The processes here have one thread
   each but systemd-timesyncd, whose resolver thread sd-resolve came 9 after it (booted trixie: f16-deb/vm/out/dec.txt, ps -eT, -eLf) */
var PSTHR={418:[[9,'sd-resolve']]};
var PSTO=new Set('blocked caught class cls ignored intpri lwp ni nice opri pri priority psr rtprio s policy sched sgi_p sig_block sig_ignore sigcatch sigignore sigmask spid stat state tid wchan'.split(' '));
var PSPO=new Set('args cmd comm command ucmd ucomm drs m_drs m_trs trs tsiz nlwp thcount pgid pgrp pid ppid pmem %mem rss rsz sess session sid sz tname tt tty tpgid vsize vsz'.split(' '));
function psThreads(r){var L=[r];(PSTHR[r[1]]||[]).forEach(function(x){var c=r.slice();c.tid=r[1]+x[0];c.tc=x[1];L.push(c)});return L}
/* ps e: the environment after the command, for the processes of one's own session (the others' /proc/PID/environ it may not read). The login
   shell's is what login gave it (serial-getty's TERM=vt220; booted trixie: f16-deb/vm/out/dec.txt, /proc/$$/environ), the others' the shell's exported variables as a
   program gets them */
function psEnv(r){
  if(r[0]!==P.st.user||r[5]!=='ttyS0')return '';
  var u=P.profile.user;
  if(r[1]===868&&r[9]==='-bash')return ['TERM=vt220','HOME=/home/'+u,'USER='+u,'SHELL=/bin/bash','PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games','MAIL=/var/mail/'+u,
    'LOGNAME='+u,'MOTD_SHOWN=pam','LANG=C.UTF-8','XDG_SESSION_ID=1','XDG_RUNTIME_DIR=/run/user/1001','DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1001/bus','XDG_SESSION_TYPE=tty',
    'XDG_SESSION_CLASS=user'].join(' ');
  var me=comm(r[9]),E=envAll();if(!P.bourne.dash()&&!envChild(me))E._='/usr/bin/'+(me==='sh'?'dash':me);P.fn.env().forEach(function(x){E[x[0]]=x[1]});
  return envKeys(E,me).map(function(k){return k+'='+E[k]}).join(' ');
}
function psList(o){ /* sortformat.c: the BSD formats j, l, s, u, v (output.c's OL_ lists), else generate_sysv_list: the default, -f, -l, and -F, -j, -y, -c, -P */
  var B={Bj:'ppid,pid,pgid,sid,tname,tpgid,stat,uid,bsdtime,args',Bl:'flags,uid,pid,ppid,priority,nice,vsz,rss,wchan,stat,tname,bsdtime,args',
    Bs:'uid,pid,pending,sig_block,sig_ignore,caught,stat,tname,bsdtime,args',Bu:'user,pid,pcpu,pmem,vsz,rss,tname,stat,start_time,bsdtime,args',
    Bv:'pid,tname,stat,bsdtime,maj_flt,m_trs,m_drs,rss,pmem,args'}[o.F];
  var t=o.tf||{};
  if(B){ /* process_sf_options: -T's SPID after PID; -L's LWP after SID, SESS, PGID, PGRP, PPID or PID, whichever comes first, and NLWP after %CPU */
    var K=B.split(',');if(t.T)K.splice(K.indexOf('pid')+1,0,'spid');
    if(t.L){K.splice(['sid','session','pgid','pgrp','ppid','pid'].map(function(k){return K.indexOf(k)}).filter(function(i){return i>=0})[0]+1,0,'lwp');if(K.indexOf('pcpu')>=0)K.splice(K.indexOf('pcpu')+1,0,'nlwp')}
    return K.join(',')}
  var f=o.ff.Uf,l=o.ff.Ul,m=o.fm,L=[];function p(k){L.unshift(k)} /* each one goes in front of those before it */
  if(o.pref){p(f||l?'cmd':'args');p('bsdtime');if(!l)p('stat')}else{p(f?'cmd':'ucmd');p('time')}
  p('tname');if(f)p('stime');
  if(m.F){if(!m.P)p('psr');if(!(l&&m.y))p('rss')}
  if(l)p('wchan');if(m.F||l)p('sz');if(l)p(m.y?'rss':'addr_1');
  if(m.c){p('pri');p('class')}else if(l){p('ni');p('opri')}
  if(t.L&&f)p('nlwp');if((f||l)&&!m.c)p('c');if(m.P)p('psr');if(t.L)p('lwp');if(m.j){p('sid');p('pgid')}
  if(f||l)p('ppid');if(t.T)p('spid');p('pid');if(f)p(' uid');else if(l)p('uid');if(l){p('s');if(!m.y)p('f')}
  return L.join(',');
}
cmd('ps','/usr/bin','report a snapshot of the current processes.','ps [options]',[
  'lists processes. with no options, those on your terminal. ps aux lists everyone\'s, with the user, cpu, memory and start time of each; ps -ef the same in the System V style.','',
  'a   with x, lift the BSD-style "only yourself" restriction too: every process',
  'u   display user-oriented format',
  'x   lift the BSD-style "must have a tty" restriction: all your own processes',
  '-A, -e   select all processes',
  '-f   do full-format listing'],function(a,raw,w){
  var GNU=/^(Group|User|cols|columns|context|cumulative|date-format|deselect|forest|format|group|header|headers|heading|headings|help|info|lines|no-headers?|no-headings?|noheaders?|noheadings?|pid|ppid|quick-pid|rows|sid|signames|sort|tty|user|version|width)$/;
  var o=psArgs(a,GNU);
  if(typeof o==='string'){ /* procps-ng 4.0.4 ps/parser.c: its long options are matched whole */
    ['error: '+o,'','Usage:',' ps [options]','',' Try \'ps --help <simple|list|output|threads|misc|all>\'','  or \'ps --help <s|l|o|t|m|a>\'',' for additional help text.','',
      'For more details see ps(1).'].forEach(function(l){err(l)});
    P.status(1);return;
  }
  if(a.indexOf('--help')>=0){helpsSay('ps','h');return} /* parser.c: --help after BSD words too (ps aux --help: f13-deb/real/p7.out) */
  var mine=self('ps '+a.join(' ')),sh=shRows(),R=procs().concat(sh,bgRows(mine[1]),[mine]),T=P.st.user;PSFG=mine[1];var lists=o.pid.length||o.user.length||o.comm.length||o.ppid.length;
  if(sh.length)mine[2]=sh[sh.length-1][1]; /* its parent: the shell it was typed at */
  R=R.filter(function(r){ /* select.c want_this_proc: everything (-e, ax), or by the table (own user, session leader, no terminal, this terminal), or by the lists */
    var ok=o.all;
    if(!ok&&(o.simple||!lists))ok=!!(o.bits&1<<((r[0]===T?1:0)|(/s/.test(r[6])?2:0)|(r[5]==='?'?4:0)|(r[5]==='ttyS0'?8:0)));
    if(!ok&&lists)ok=o.pid.indexOf(r[1])>=0||o.ppid.indexOf(r[2])>=0||o.user.indexOf(psUid(r))>=0||o.comm.some(function(n){var m=comm(r[9]);return m===n||m===n.slice(0,15)});
    return ok&&(!o.run||/^[RD]/.test(r[6]));
  });
  var F=o.o.length?o.o:psList(o).split(',').map(function(k){return psCol(k)});
  function val(c,r){var v=c.v;return typeof v==='function'?v(r):v===undefined?PSUSER[r[0]]||r[0]:r[v]}
  if(o.sort.length&&!o.forest)R.sort(function(x,y){for(var i=0;i<o.sort.length;i++){var c=psCol(o.sort[i][0]),p=val(c,x),q=val(c,y),d=c.j==='R'?parseFloat(String(p).replace(/:/g,''))-parseFloat(String(q).replace(/:/g,'')):p<q?-1:p>q?1:0;if(d)return d*o.sort[i][1]}return 0});
  var T2=o.forest?psForest(R,o.forest):R.map(function(r){return [r,'']});
  if(o.tf.L||o.tf.T||o.tf.H||o.tf.m){var X2=[];T2.forEach(function(t){psThreads(t[0]).forEach(function(x,i){if(o.tf.m&&!i)X2.push([x,t[1],'p']);X2.push([x,i&&!o.tf.m?'':o.tf.m?'':t[1],o.tf.m?'t':''])})});T2=X2}
  var tot=F.length-1,sigs=0,cols=P.piped()?Infinity:Math.max(80,P.columns());
  F.forEach(function(c,i){tot+=c.j==='X'&&i===F.length-1?3:c.w;if(c.j==='S')sigs++});
  PSWIDE=tot+sigs*7<=(cols===Infinity?cols:cols*Math.max(1,Math.ceil(tot/cols))); /* check_header_width: signals 16 wide when there is room, else 9 */
  function line(get){var cor=0,act=0,s=''; /* output.c show_one_proc: a value too wide pushes the rest along, and the next column's padding takes it back */
    F.forEach(function(c,i){var v=String(get(c)),w=c.j==='S'?(PSWIDE?16:9):c.w,lp=0;
      if(c.j==='R'||c.j==='S')lp=Math.max(0,w-v.length);else if(i<F.length-1&&v.length>w&&c.j!=='L')v=c.j==='U'?v.slice(0,w-1)+'+':v.slice(0,w);
      var sp=cor-act+lp;if(sp<1)sp=i?1:0;s+=' '.repeat(sp)+v;act+=sp+v.length;cor+=w+1});
    return s}
  var L=o.noh||!F.some(function(c){return c.h})?[]:[line(function(c){return c.h})];
  var cut=cols===Infinity?0:cols*Math.max(1,Math.ceil(tot/cols)); /* the rows are cut to the terminal's width, or to as many widths as the columns need */
  P.say(L.concat(T2.map(function(t){return line(function(c){if(t[2]==='p'&&PSTO.has(c.k)||t[2]==='t'&&PSPO.has(c.k))return '-';var e=o.env&&c.j==='X'?psEnv(t[0]):'';return (c.j==='X'?t[1]:'')+val(c,t[0])+(e?' '+e:'')})})).map(function(l){return cut&&l.length>cut?l.slice(0,cut):l}));
  if(!T2.length)P.queue(function(){P.status(1)});
});
cmd('top','/usr/bin','display Linux processes','top [options]',[
  'shows the machine at work: the uptime and load, the tasks, the processors and memory, and the busiest processes, redrawn every three seconds. q leaves. -b prints it once, as text, for a pipe or a file.'],function(a){
  if(!gopts('top',a,'bcdEeHhinOopSsUuVw1',['batch-mode/b','cmdline-toggle/c','delay=/d','scale-summary-mem=/E','scale-task-mem=/e','threads-show/H','help/h','idle-toggle/i',
    'iterations=/n','list-fields/O','sort-override=/o','pid=/p','accum-time-toggle/S','secure-mode/s','filter-any-user=/U','filter-only-euser=/u','version/V','width?/w',
    'single-cpu-toggle/1'],'dEenopUu',null,function(t){err('top: '+t);P.queue(function(){P.status(1)});return null}))return; /* procps-ng 4.0.4 top.c: getopt's complaint, then bye_bye("") */
  var batch=a.some(function(x){return /^-[^-]*b/.test(x)});
  if(P.piped()&&!batch){err('top: failed tty get');return}
  var me=self('top'),cpu=[0,0];
  if(batch){P.say(screen(999,999));return}
  function screen(rows,cols){ /* top's screen, rows by cols */
      var M=D.mem,mb=function(x){return (x/1024).toFixed(1).padStart(9)},cache=M.Buffers+M.Cached+M.SReclaimable,R=procs().concat([me]),us=(.3+cpu[0]%3*.1).toFixed(1);
      var L=['top - '+upLine().slice(1),'Tasks:  '+R.length+' total,   1 running,  '+(R.length-1)+' sleeping,   0 stopped,   0 zombie',
        '%Cpu(s):  '+us+' us,  0.2 sy,  0.0 ni, '+(99.5-us).toFixed(1)+' id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st',
        'MiB Mem : '+mb(M.MemTotal)+' total, '+mb(M.MemFree)+' free, '+mb(M.MemTotal-M.MemFree-cache)+' used, '+mb(cache)+' buff/cache',
        'MiB Swap:       0.0 total,       0.0 free,       0.0 used. '+mb(M.MemAvailable)+' avail Mem','',
        '    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND'];
      R.slice().sort(function(x,y){return (y===me)-(x===me)||x[1]-y[1]}).forEach(function(r){
        var c=r===me?'0.3':r[1]===1&&cpu[0]%4===0?'0.3':'0.0',k=comm(r[9]);
        L.push(String(r[1]).padStart(7)+' '+r[0].padEnd(9)+(r[6].indexOf('<')>=0?'  0 -20':' 20   0')+String(r[3]).padStart(8)+String(r[4]).padStart(7)+String(Math.floor(r[4]*.6)).padStart(7)+' '+r[6].charAt(0)+'  '+c.padStart(4)+'  '+(r[4]*100/M.MemTotal).toFixed(1).padStart(4)+'   0:00.'+p2(r===me?cpu[1]:r[1]===1?84:2)+' '+k);
      });
      return L.slice(0,rows).map(function(l){return l.slice(0,cols)});
  }
  P.program(function(S,done){
    function draw(){S.draw(screen(S.rows,S.cols),5,0)}
    S.every(3000,function(){cpu[0]++;cpu[1]=Math.min(99,cpu[1]+1);draw()});
    draw();
    return {feed:function(k){
      if(k==='q'||k==='Q'||k==='C-c'){S.close();done();return}
      if(k===' '||k==='Enter'){draw()}
    },draw:draw};
  });
});

/* systemd */
var UNITS=[ /* name, description, pid, command, memory, docs, [6] see below, its memory's peak */
  ['cron.service','Regular background program processing daemon',498,'/usr/sbin/cron -f','412K','man:cron(8)',null,'1.8M'],
  ['dbus.service','D-Bus System Message Bus',497,'/usr/bin/dbus-daemon --system --address=systemd: --nofork --nopidfile --systemd-activation --syslog-only','1.6M','man:dbus-daemon(1)',null,'1.8M'],
  ['exim4.service','exim Mail Transport Agent',820,'/usr/sbin/exim4 -bdf -q30m','20.3M','man:exim(8) https://exim.org/docs.html',null,'30.6M'], /* exim4-base's unit: EXIMSERVICE="-bdf -q30m" */
  ['getty@tty1.service','Getty on tty1',552,'/sbin/agetty -o "-- \\\\u" --noreset --noclear - linux','220K','man:agetty(8) man:systemd-getty-generator(8)',null,'2M'],
  /* ifupdown's: oneshot units whose programs have done their work and exited (the installer's network is ifupdown's, not systemd-networkd's):
     [6] = the processes that ran, and whether the unit file is static (no [Install]) */
  ['ifup@ens3.service','ifup for ens3',0,'','','',{run:[[389,'/usr/sbin/ifup --allow=hotplug ens3']],fixed:true}],
  ['networking.service','Raise network interfaces',0,'','','man:interfaces(5)',{run:[[391,'/usr/sbin/ifup -a --read-environment'],[402,"/bin/sh -c 'if [ -f /run/network/restart-hotplug ]; then /usr/sbin/ifup -a --read-environment --allow=hotplug; fi'"]]}],
  ['serial-getty@ttyS0.service','Serial Getty on ttyS0',553,'"login -- @U@"','2.5M','man:agetty(8) man:systemd-getty-generator(8) https://0pointer.de/blog/projects/serial-console.html',null,'2.9M'], /* its login has moved into the session's scope */
  ['ssh.service','OpenBSD Secure Shell server',541,'"sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups"','2.2M','man:sshd(8) man:sshd_config(5)',null,'3M'],
  ['systemd-journald.service','Journal Service',236,'/usr/lib/systemd/systemd-journald','9.8M','man:systemd-journald.service(8) man:journald.conf(5)',null,'11.7M'],
  ['systemd-logind.service','User Login Management',503,'/usr/lib/systemd/systemd-logind','1.9M','man:sd-login(3) man:systemd-logind.service(8) man:logind.conf(5)',null,'2.3M'],
  ['systemd-timesyncd.service','Network Time Synchronization',418,'/usr/lib/systemd/systemd-timesyncd','1.3M','man:systemd-timesyncd.service(8)',null,'2.5M'],
  ['systemd-udevd.service','Rule-based Manager for Device Events and Files',268,'/usr/lib/systemd/systemd-udevd','2.1M','man:systemd-udevd.service(8) man:udev(7)',null,'2.5M'],
  ['unattended-upgrades.service','Unattended Upgrades Shutdown',0,'','','man:unattended-upgrade(8)']];
/* systemd 257's status of a running unit (trixie, booted): its invocation's id (a random 128-bit one, the same for the boot here), each
   of its Docs on a line of its own, exim4's ExecStartPre (update-exim4.conf, which ran before the daemon's long-lived process, early in
   its start), and its memory with the peak it reached */
D.sdBoot=function(){return BOOT};D.sdUnit=function(n){return unit(n)};D.invocation=function(n){return invocation(n)};D.sdStamp=function(d){return stamp(d)};D.sdAgo=function(ms){return ago(ms)}; /* for systemd-cgls -x and loginctl's status (progs-mz2.js, progs-mz4s.js) */
function invocation(n){var h=2166136261,o='';for(var r=0;r<4;r++){for(var i=0;i<n.length;i++){h^=n.charCodeAt(i)+r;h=Math.imul(h,16777619)>>>0}o+=('0000000'+h.toString(16)).slice(-8)}return o}
function docs(d){return d?d.split(' ').map(function(x,i){return (i?'             ':'       Docs: ')+x}):[]}
function unit(x){
  var n=/\.\w+$/.test(x)?x:x+'.service';
  if(n==='sshd.service')n='ssh.service';
  return UNITS.filter(function(u){return u[0]===n})[0];
}
/* systemctl status PID: the unit the process is in. PID 1 is the manager's own scope; the console's login and what runs from it are
   the session's scope (real trixie, booted, as the guest: g2-deb/real/vm1.txt u064-u068, g1-deb/real/vm2.txt t049; its times scaled as
   systemd-analyze's are). True when it was one of those; a service's process is its service's status */
function pidStatus(x,i,say,n0){
  var n=n0||+x,lines=say||P.say,u=UNITS.filter(function(v){return v[2]===n&&v[2]!==553})[0],g=P.profile.user;
  if(u){P.cmds.systemctl(['status',u[0]]);return true}
  var sh=(P.bourne&&P.bourne.shells?P.bourne.shells():[]).map(function(t){return t.pid}),jb=(P.jobs?P.jobs():[]).map(function(j){return j.pid});
  if(n!==1&&[553,868].concat(sh,jb).indexOf(n)<0)return false;
  if(i)lines(['']);
  if(n===1){lines(['● init.scope - System and Service Manager','     Loaded: loaded','  Transient: yes','     Active: active (running) since '+stamp(BOOT)+'; '+ago(since()),'       Docs: man:systemd(1)',
    '      Tasks: 1 (limit: 2315)','     Memory: 2.3M (peak: 2.7M)','        CPU: 1.158s','     CGroup: /init.scope','             └─1 /sbin/init']);
    if(P.st.user!=='root')lines(['','Warning: some journal files were not opened due to insufficient permissions.']);return true}
  var me=P.newPid?P.newPid():9999,R=[[553,'"login -- '+g+'"'],[868,'-bash']].concat((P.bourne&&P.bourne.shells?P.bourne.shells():[]).map(function(t){return [t.pid,t.bash?'bash':'sh']}),
    (P.jobs?P.jobs():[]).map(function(j){return [j.pid,j.cmd]}),[[me,'systemctl status '+x]]),w=String(Math.max.apply(null,R.map(function(r){return r[0]}))).length;
  lines(['● session-1.scope - Session 1 of User '+g,'     Loaded: loaded (/run/systemd/transient/session-1.scope; transient)','  Transient: yes',
    '     Active: active (running) since '+stamp(P.st.login)+'; '+ago(P.now()-P.st.login),' Invocation: '+invocation('session-1.scope'),'      Tasks: '+R.length,'     Memory: 9M (peak: 16.5M)',
    '        CPU: 3.798s','     CGroup: /user.slice/user-1001.slice/session-1.scope'].concat(R.map(function(r,k){return '             '+(k===R.length-1?'└─':'├─')+String(r[0]).padStart(w)+' '+r[1]})));
  return true;
}
cmd(['systemctl'],'/usr/bin','Control the systemd system and service manager','systemctl [OPTIONS...] COMMAND [UNIT...]',[
  'asks systemd about the services it runs, and tells it what to do with them. status shows one, or the whole machine; list-units lists them. starting, stopping and enabling need root.','',
  'list-units, list   list units that systemd currently has in memory. the default command',
  'status [UNIT...]   show runtime status information about the whole system or about one or more units',
  'show UNIT...   here the same as status',
  'is-active UNIT...   check whether the units are active (i.e. running)',
  'start, stop, restart, try-restart, reload, reload-or-restart, kill, enable, disable, mask, unmask, edit UNIT...   need root. root\'s are obeyed and change nothing here',
  'daemon-reload   reload the systemd manager configuration; needs root',
  'reboot, poweroff, halt, suspend   shut down and reboot, power off or halt the system, or suspend it; they need root',
  'hibernate, hybrid-sleep   hibernate the system; they fail, as there is no swap space'],function(a,raw,w){
  if(!sdGetopt('systemctl',a))return;
  /* '.' is in its option string so that a unit beginning with a dash (-.mount, -.slice) given without "--" gets getopt's complaint and a
     hint, the optional argument after the dot as the unit's type (systemctl.c, case '.'; real trixie: g9-deb/vm/out/out.tsv s06, s11) */
  for(var di=0;di<a.length&&a[di]!=='--';di++){var dw=a[di];if(!/^-[^-]/.test(dw))continue;
    for(var dk=1;dk<dw.length;dk++){var dc=dw.charAt(dk);
      if(dc==='.'){sdErr("systemctl: invalid option -- '.'");sdErr('Hint: to specify units starting with a dash, use "--":');sdErr('      systemctl [OPTIONS...] COMMAND -- -.'+(dw.slice(dk+1)||'mount')+' ...');P.status(1);return}
      if('CtpPsHMno'.indexOf(dc)>=0){if(dk===dw.length-1)di++;break}}}
  /* getopt_long's options that take an argument (-t TYPE, -p NAME, -P NAME, -s SIGNAL, -o MODE, -n LINES, -H HOST, -M MACHINE): the next
     word is theirs. -n's must be a number, -t's a unit type or load state (real trixie, booted: g1-deb/real/vm1.txt s28, vm2.txt t047, t048) */
  var a2=[];
  for(var i=0;i<a.length;i++){var m=/^-([a-zA-Z]*?)([tpPsonHM])(.*)$/.exec(a[i]);
    if(a[i]==='--'){a2=a2.concat(a.slice(i));break}
    if(!m||a[i].charAt(1)==='-'){a2.push(a[i]);continue}
    if(m[1])a2.push('-'+m[1]);
    var arg=m[3]||a[++i];if(arg===undefined){a2.push(a[i-1]);break}
    a2.push('--'+{t:'type',p:'property',P:'value',s:'signal',o:'output',n:'lines',H:'host',M:'machine'}[m[2]]+'='+arg);
  }
  var o=opts(a2),verb=o.ops[0]||'list-units',names=o.ops.slice(1);
  if(typeof o.L.lines==='string'&&!/^\d+$/.test(o.L.lines)){sdErr("Failed to parse lines '"+o.L.lines+"'");P.status(1);return}
  if(typeof o.L.type==='string'&&o.L.type.split(',').some(function(t){return !/^(service|mount|swap|socket|target|device|automount|timer|path|slice|scope|stub|loaded|not-found|bad-setting|error|merged|masked|help)$/.test(t)})){
    sdErr("Unknown unit type or load state '"+o.L.type.split(',').filter(function(t){return !/^(service|mount|swap|socket|target|device|automount|timer|path|slice|scope|stub|loaded|not-found|bad-setting|error|merged|masked|help)$/.test(t)})[0]+"'.");
    err('Use -t help to see a list of allowed values.');P.status(1);return}
  /* -t help and --state=help list what they take, whatever else was asked (real trixie, booted: g2-deb/real/vm1.txt u056, u057) */
  if(typeof o.L.type==='string'&&o.L.type.split(',').indexOf('help')>=0){lines(['Available unit types:','service','mount','swap','socket','target','device','automount','timer','path','slice','scope']);return}
  if(o.L.state==='help'||/^(list-units|list|cat|show|help|list-unit-files|list-timers|list-dependencies|list-sockets|list-paths|list-automounts|list-machines)$/.test(verb)){ /* sdunits.js: the unit files, their states and dependencies */
    P.queue(function(){if(!D.sdVerb)return P.load(['sdunits.js'])});
    P.queue(function(){if(!D.sdVerb)return;if(o.L.state==='help')lines(D.sdStates());else D.sdVerb(verb,names,o)});return}
  /* the unit a word names (unit_name_mangle): a path is its mount's, a word without a unit type's suffix a service */
  function mangle(x){return x.charAt(0)==='/'?(x.replace(/^\/+|\/+$/g,'').replace(/\/+/g,'-')||'-')+'.mount':/\.(service|socket|target|device|mount|automount|swap|timer|path|slice|scope)$/.test(x)?x:x+'.service'}
  /* the states one word each, as systemd 257 answers them: 0 when one of the units is what was asked, else 4 when none of them is
     loaded (real trixie, booted, as the guest: vm1.txt s08-s10, vm2.txt t038-t044) */
  if(/^is-(active|failed|enabled)$/.test(verb)){
    if(!names.length){sdErr('Too few arguments.');P.status(1);return}
    if(verb!=='is-enabled'&&!D.sdActive&&names.some(function(x){return !unit(mangle(x))})){P.queue(function(){if(!D.sdActive)return P.load(['sdunits.js'])});P.queue(isState);return}
    isState();return;
  }
  function isState(){
    var hit=false,none=true;
    names.forEach(function(x){var u=unit(mangle(x)),st,la=!u&&verb!=='is-enabled'&&D.sdActive?D.sdActive(mangle(x)):null; /* la: a unit only list-units has (a device, a socket) */
      if(u||la)none=false;
      if(verb==='is-enabled')st=!u?'not-found':u[6]&&u[6].fixed?'static':'enabled'; /* as status shows them */
      else st=la||(u&&(u[2]||u[6])?'active':'inactive');
      if(verb==='is-enabled'?u:verb==='is-active'?st==='active':st==='failed')hit=true;
      P.typeLine(st);
    });
    P.status(hit?0:none?4:verb==='is-active'?3:1);
  }
  if(/^(is-system-running|get-default|show-environment|list-jobs)$/.test(verb)){
    if(names.length&&verb!=='list-jobs'){sdErr('Too many arguments.');P.status(1);return}
    if(verb==='is-system-running')P.typeLine('running');
    else if(verb==='get-default')P.typeLine('graphical.target');
    else if(verb==='show-environment')lines(['LANG=C.UTF-8','PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin']); /* the manager's own */
    else{var E=envAll();P.typeLine(E.TERM&&E.TERM!=='dumb'&&E.NO_COLOR===undefined?'\u00051No jobs running.\u0005z':'No jobs running.')} /* bold green on a terminal */
    return;
  }
  if(verb==='status'&&!names.length){
    var st=stamp(BOOT);
    lines(['● '+P.st.hostname,'    State: running','    Units: 241 loaded (incl. loaded aliases)','     Jobs: 0 queued','   Failed: 0 units','    Since: '+st+'; '+ago(since()),'  systemd: '+D.systemd,'   CGroup: /',
      '           ├─init.scope','           │ └─1 /sbin/init','           ├─system.slice'].concat(
      UNITS.filter(function(u){return u[2]&&u[0]!=='serial-getty@ttyS0.service'}).map(function(u,i,A){var last=i===A.length-1;return ['           │ '+(last?'└':'├')+'─'+u[0],'           │ '+(last?' ':'│')+' └─'+u[2]+' '+u[3].replace(/"/g,'')]}).reduce(function(x,y){return x.concat(y)},[]),
      ['           └─user.slice','             └─user-1001.slice','               ├─session-1.scope','               │ ├─553 "login -- '+P.profile.user+'"','               │ └─868 -bash','               └─user@1001.service','                 └─init.scope','                   ├─844 /usr/lib/systemd/systemd --user','                   └─848 "(sd-pam)"']));
    return;
  }
  if(verb==='status'||verb==='is-active'){
    /* the other units (devices, sockets, mounts, targets, timers, slices, the other services) are sdunits.js's (D.sdStatus); a pattern is
       mangled as a name (a .service suffix when it has none) and matched against the loaded units; a template is an error that ends it
       (real trixie, booted: g9-deb/vm/out/out.tsv s20, m01, m02, B1, R0; systemctl-show.c: the first unit's nonzero status is the command's) */
    if(verb==='status'&&names.some(function(x){return !/^\d+$/.test(x)&&!unit(mangle(x))})&&(!D.sdStatus||!D.sdCal)){
      P.queue(function(){var L=(D.sdStatus?[]:['sdunits.js']).concat(D.sdCal?[]:['progargs.js','sysargs.js']);return P.load(L)});P.queue(statusOf);return}
    statusOf();return;
  }
  function statusOf(){
    var rc=0,stop=false,lines=P.say,C={full:!!(o.L.full||o.has('l')),lines:typeof o.L.lines==='string'?parseInt(o.L.lines,10):10,root:P.st.user==='root',np:o.L['no-pager']},OUT=null;
    var N2=[];names.forEach(function(x){var m=mangle(x);if(D.sdStatusGlob&&/[*?[]/.test(m))N2=N2.concat(D.sdStatusGlob(m));else N2.push(x)});
    if(D.sdStatus&&D.sdPagerOn(C.np)&&N2.some(function(x){var m=mangle(x),al=D.sdStatusAlias(m);return !/^\d+$/.test(x)&&!unit(m)&&!unit(al||'')&&D.sdStatusHas(al||m)})){OUT=[];lines=function(L){OUT=OUT.concat(L)}} /* through the pager */
    var g=P.profile.user,SS=null;
    C.sess=function(){if(SS)return SS;var me=P.newPid?P.newPid():9999;return SS=[[553,'"login -- '+g+'"'],[868,'-bash']].concat((P.bourne&&P.bourne.shells?P.bourne.shells():[]).map(function(t){return [t.pid,t.bash?'bash':'sh']}),(P.jobs?P.jobs():[]).map(function(j){return [j.pid,j.cmd]}),
      [[me,'systemctl '+a.map(function(w){return /[\s"]/.test(w)?'"'+w+'"':w}).join(' ')]],OUT?[[me+1,'pager']]:[])}; /* the session's processes, for a slice's tree */
    N2.forEach(function(x,i){
      if(stop)return;
      if(verb==='status'&&/^\d+$/.test(x)&&pidStatus(x,i,lines))return;
      var u=unit(mangle(x)),n=mangle(x);
      if(!u&&/^(init|session-1)\.scope$/.test(n)&&pidStatus(x,i,lines,n==='init.scope'?1:868))return;
      if(!u&&D.sdStatusAlias&&D.sdStatusAlias(n)){n=D.sdStatusAlias(n);u=unit(n)}
      if(!u&&/@\.\w+$/.test(n)&&D.sdStatus){sdErr('Failed to get properties: Unit name '+n+' is neither a valid invocation ID nor unit name.');rc=1;stop=true;return}
      var S=!u&&D.sdStatus?D.sdStatus(n,C):null;
      if(S){if(i)lines(['']);lines(S);if(!rc)rc=S.rc;return}
      if(!u&&/^\d+$/.test(x)&&verb==='status'&&!P.procs().some(function(p){return String(p.pid)===x})){sdErr('PID '+x+" doesn't exist or is already gone.");if(!rc)rc=1;return}
      if(!u){if(verb==='is-active')P.typeLine('inactive');else sdErr('Unit '+n+' could not be found.');if(!rc)rc=verb==='is-active'?3:4;return}
      if(verb==='is-active'){P.typeLine(u[2]||u[6]?'active':'inactive');return}
      if(i)lines(['']);
      var on=!!u[2],t=stamp(BOOT),X=u[6];
      if(X){ /* a oneshot that has done its work: active (exited), and what it ran */
        var last=X.run[X.run.length-1];
        lines(['● '+u[0]+' - '+u[1],'     Loaded: loaded (/usr/lib/systemd/system/'+u[0].replace(/@\w+/,'@')+'; '+(X.fixed?'static':'enabled; preset: enabled')+')','     Active: active (exited) since '+t+'; '+ago(since())].concat(
          u[5]?['       Docs: '+u[5]]:[],X.run.map(function(r){return '    Process: '+r[0]+' ExecStart='+r[1].replace(/'/g,'')+' (code=exited, status=0/SUCCESS)'}),
          ['   Main PID: '+last[0]+' (code=exited, status=0/SUCCESS)','        CPU: '+(9+last[0]%20)+'ms']));
        journal();return;
      }
      lines([(on?'● ':'○ ')+u[0]+' - '+u[1],'     Loaded: loaded (/usr/lib/systemd/system/'+u[0].replace(/@\w+/,'@')+'; enabled; preset: enabled)',
        '     Active: '+(on?'active (running) since '+t+'; '+ago(since()):'inactive (dead)')].concat(on?[' Invocation: '+invocation(u[0])]:[],docs(u[5]),on?(u[0]==='exim4.service'?['    Process: 533 ExecStartPre=/usr/sbin/update-exim4.conf $UPEX4OPTS (code=exited, status=0/SUCCESS)']:[]).concat(['   Main PID: '+u[2]+' ('+u[3].replace(/^"?(sshd|login).*|^(\S+).*/,function(m,s,c){return s||c.replace(/^.*\//,'').slice(0,15)})+')','      Tasks: '+(u[2]===553?0:1)+' (limit: 2315)','     Memory: '+u[4]+(u[7]?' (peak: '+u[7]+')':''),'        CPU: '+(20+u[2]%70)+'ms'].concat(u[2]===553?['     CGroup: /system.slice/system-serial\\x2dgetty.slice/'+u[0],'             ‣ '+u[2]+' '+u[3].replace('@U@',P.profile.user)]:['     CGroup: /system.slice/'+u[0],'             └─'+u[2]+' '+u[3]])):[]));
      if(on)journal();
      function journal(){ /* its journal lines, after a blank line (logs-show.c show_journal): the guest reads only its own journal, which begins at its
                             login, after the unit started, and has none of the unit's lines (r7-deb7's capture as the guest) */
        if(P.st.user!=='root'&&verb==='status')lines(['','Warning: some journal files were not opened due to insufficient permissions.']);
      }
    });
    if(C.hint)lines(['Hint: Some lines were ellipsized, use -l to show in full.']);
    if(OUT&&OUT.length)D.sdPg(OUT,C.np);
    if(rc)P.queue(function(){P.status(rc)}); /* after the lines, which set 1 */
  }
  if(/^(start|stop|restart|reload|enable|disable|mask|unmask|kill|try-restart|reload-or-restart|daemon-reload|edit)$/.test(verb)){
    var x=names[0]?(/\.\w+$/.test(names[0])?names[0]:names[0]+'.service'):'';
    if(P.st.user==='root'){ /* root is obeyed, quietly; this terminal keeps its services as they were */
      if(verb!=='daemon-reload'&&!x){err('Too few arguments.');P.status(1);return}
      if(x&&!unit(x)){err(/able|mask/.test(verb)?'Failed to '+verb+' unit: Unit file '+x+' does not exist.':'Failed to '+verb+' '+x+': Unit '+x+' not found.');if(!/able|mask/.test(verb))P.queue(function(){P.status(5)})} /* after the line, which sets 1 */
      return;
    }
    guestVerb(verb,names,o);
    return;
  }
  if(P.st.user!=='root'&&GUEST.test(verb)){guestVerb(verb,names,o);return}
  if(P.has(CALL,verb)||verb==='kexec'){power(verb,o,names.length>0);return}
  unknownVerb(verb,VERBS.systemctl);
});
/* systemd 257 without polkit (this server has none), as the guest: whatever needs the manager's or logind's leave over D-Bus is
   refused with "Access denied" (the call is never even tried for a unit that is not loaded, where one has to be). On a terminal
   systemctl first tries to start polkit's text agent, which is not installed. A unit with an /etc/init.d script of its own name is
   first synchronized with it through systemd-sysv-install, which runs update-rc.d (trixie, booted, as the guest) */
var GUEST=/^(try-reload-or-restart|reload-or-try-restart|condrestart|condreload|condstop|force-reload|isolate|default|rescue|emergency|exit|reenable|preset|revert|link|set-default|reset-failed|daemon-reexec|set-property|freeze|thaw|clean|set-environment|unset-environment|import-environment|add-wants|add-requires)$/;
function guestVerb(verb,names,o){
  if(!D.bootUnit){P.queue(function(){return P.load(['progargs.js','sysargs.js'])});P.queue(function(){guestVerb(verb,names,o)});return} /* the boot's units are in sysargs.js */
  var tty=P.stdin()==null&&!o.L['no-ask-password'],asked=false;
  function pk(){if(!o.L['no-ask-password'])sdAgent()} /* each time systemctl asks, whatever its input is */
  function once(){if(!asked){asked=true;pk()}}
  function u(x){return /\.\w+$/.test(x)?x:x+'.service'}
  function known(x){return !!unit(x)||D.bootUnit(x)||!!sysv(x)}
  function sysv(x){var m=/^(.+)\.service$/.exec(x),f=m&&P.find('/etc/init.d/'+m[1],true);return f&&f.type!=='d'?m[1]:null}
  function fail(rc){P.queue(function(){P.status(rc)})} /* after the lines, which set 1 */
  var T={default:'default.target',rescue:'rescue.target',emergency:'emergency.target',exit:'exit.target'}[verb];
  if(T)names=[T];
  if(verb==='isolate')names=names.map(function(x){return /\.\w+$/.test(x)?x:x+'.target'}); /* a target unless it says otherwise (vm1.txt s38, vm2.txt t055) */
  if(verb==='daemon-reload'||verb==='daemon-reexec'){if(names.length){sdErr('Too many arguments.');fail(1);return}pk();sdErr((verb==='daemon-reload'?'Reload':'Reexecute')+' daemon failed: Access denied');fail(1);return}
  if(verb==='reset-failed'){pk(); /* real trixie, booted, as the guest: vm1.txt s41, vm2.txt t033, t034 */
    if(names.length){var r=u(names[0]);sdErr('Failed to reset failed state of unit '+r+': '+(unit(r)||D.bootUnit(r)?'Access denied':'Unit '+r+' not loaded.'));fail(1);return}
    sdErr('Failed to execute operation: Access denied');fail(1);return}
  if(/^(set|unset|import)-environment$/.test(verb)){
    if(verb==='import-environment'&&!names.length)err('Calling import-environment without a list of variable names is deprecated.');
    else if(!names.length){sdErr('Too few arguments.');fail(1);return}
    pk();sdErr('Failed to '+(verb==='import-environment'?'import':'set')+' environment: Access denied');fail(1);return;
  }
  if(!names.length){sdErr('Too few arguments.');fail(1);return}
  if(verb==='set-default'){pk();sdErr('Failed to set default target: Access denied');fail(1);return}
  if(/^add-(wants|requires)$/.test(verb)){if(names.length<2){sdErr('Too few arguments.');fail(1);return}pk();sdErr('Failed to add dependency: Access denied');fail(1);return}
  if(verb==='edit'){
    if(!tty&&P.stdin()!=null){sdErr('Cannot edit units interactively if not on a tty.');fail(1);return}
    var e=u(names[0]);
    if(!known(e)){sdErr('No files found for '+e+'.');err("Run 'systemctl edit --force --full "+e+"' to create a new unit.");fail(1);return}
    sdErr(o.L.full||o.has('f')?"Failed to create temporary file for '/etc/systemd/system/"+e+"': Permission denied":"Failed to create parent directories for '/etc/systemd/system/"+e+".d/override.conf': Permission denied");fail(1);return;
  }
  if(/^(enable|disable|reenable|preset|revert|link|mask|unmask)$/.test(verb)){
    var x=u(names[0]),S=/^(enable|disable|reenable)$/.test(verb)&&sysv(x);
    if(S){
      err('Synchronizing state of '+x+' with SysV service script with /usr/lib/systemd/systemd-sysv-install.');err('Executing: /usr/lib/systemd/systemd-sysv-install '+(verb==='disable'?'disable':'enable')+' '+S);
      pk();sdErr('Reload daemon failed: Access denied');
      if(verb==='disable'){err('update-rc.d: error: Permission denied');fail(1);return}
      pk();sdErr('Reload daemon failed: Access denied');
    }
    if(/mask/.test(verb)&&!known(x))sdErr('Unit '+x+' does not exist, proceeding anyway.'); /* a notice: bold too */
    pk();sdErr('Failed to '+verb+' unit: Access denied');fail(1);return;
  }
  if(verb==='kill'||verb==='set-property'||/^(freeze|thaw|clean)$/.test(verb)){
    var k=u(names[0]);
    pk();
    if(verb==='set-property'){sdErr('Failed to set unit properties on '+k+': Access denied');fail(1);return}
    if(verb!=='kill'){sdErr('Failed to add reference to unit '+k+': Access denied');fail(1);return}
    sdErr('Failed to kill unit '+k+': '+(unit(k)||D.bootUnit(k)&&k!=='sudo.service'?'Access denied':'Unit '+k+' not loaded.'));fail(1);return; /* sudo's unit is masked */
  }
  var V={isolate:'start',default:'start',rescue:'start',emergency:'start',exit:'start','force-reload':'reload-or-try-restart',condrestart:'try-restart',condreload:'reload-or-try-restart',condstop:'stop','reload-or-try-restart':'reload-or-try-restart','try-reload-or-restart':'try-reload-or-restart'}[verb]||verb;
  once();
  names.forEach(function(n){var x=u(n);sdErr('Failed to '+V+' '+x+': Access denied');sdErr("See system logs and 'systemctl status "+x+"' for details.")});
  fail(4);
}
/* systemctl's power verbs: logind's methods. Real trixie, booted, as the guest on the serial console: polkit's agent first (unless
   --no-ask-password), then the refusal; hibernation is refused for want of swap whoever asks; kexec has no kexec-tools to load with;
   soft-reboot is refused as logind's Reboot; --when= other than an empty one asks logind to schedule it, which it refuses
   (g1-deb/real/vm1.txt p65-p79, vm2.txt t027-t032, t059-t065) */
var CALL={poweroff:'PowerOff',reboot:'Reboot','soft-reboot':'Reboot',halt:'Halt',suspend:'Suspend',sleep:'Sleep',hibernate:'Hibernate','hybrid-sleep':'HybridSleep','suspend-then-hibernate':'SuspendThenHibernate'};
function power(v,o,extra){
  var root=P.st.user==='root',call='Call to '+CALL[v]+' failed: ',when=o&&typeof o.L.when==='string'?o.L.when:''; /* logind's D-Bus method */
  if(extra){sdErr('Too many arguments.');P.status(1);return}
  if(v==='kexec'){sdErr('/usr/sbin/kexec is not available: No such file or directory');P.status(1);return}
  if(when&&!/^(now|\+?\d+|\d{1,2}:\d\d)$/.test(when)){sdErr("Failed to parse --when= argument '"+when+"': Invalid argument");P.status(1);return}
  if(when&&!root){sdErr('Failed to schedule shutdown: Access denied');P.status(1);return} /* a warning (log_warning_errno), "now" too */
  if(!root&&!(o&&o.L['no-ask-password']))sdErr(PK);
  if(/hibernate|hybrid/.test(v)){sdErr(call+'Not enough suitable swap space for hibernation available on compatible block devices and file systems');P.status(1);return} /* it has no swap, and logind looks before it asks who you are */
  if(!root){sdErr(call+'Access denied');P.status(1);return} /* no polkit, as for systemctl's own verbs */
  if(v==='sleep')v='suspend';else if(v==='soft-reboot')v='reboot'; /* as root: unverified (sleep.conf's default is suspend) */
  var s=(since()/1000).toFixed(6).padStart(12); /* since() counts from the boot */
  if(v==='suspend'){P.powerOff(['[  OK  ] Reached target sleep.target - Sleep.','         Starting systemd-suspend.service - System Suspend...','['+s+'] PM: suspend entry (deep)']);return} /* a key wakes it, as a reload */
  var T={halt:['systemd-halt.service - System Halt','halt.target - System Halt','System halted'],poweroff:['systemd-poweroff.service - System Power Off','poweroff.target - System Power Off','Power down'],
    reboot:['systemd-reboot.service - System Reboot','reboot.target - System Reboot','Restarting system']}[v];
  P.powerOff(['         Stopping session-1.scope - Session 1 of User '+(STK.length&&STK[0].base?STK[0].from:'root')+'...','[  OK  ] Stopped target multi-user.target - Multi-User System.',
    '         Stopping cron.service - Regular background program processing daemon...','         Stopping ssh.service - OpenBSD Secure Shell server...','[  OK  ] Stopped cron.service - Regular background program processing daemon.',
    '[  OK  ] Stopped ssh.service - OpenBSD Secure Shell server.','[  OK  ] Reached target shutdown.target - System Shutdown.','[  OK  ] Reached target final.target - Final Step.',
    '[  OK  ] Finished '+T[0]+'.','[  OK  ] Reached target '+T[1]+'.','['+s+'] reboot: '+T[2]]);
}
/* halt, reboot, poweroff and shutdown: systemctl by those names (systemctl-compat-halt.c, -shutdown.c). getopt_long "pfwdnih" and
   "HPrhkKat:fFc"'s options anywhere among the words; halt's -i and -h, shutdown's -a, -t ARG, -f and -F do nothing. As the guest they go
   to logind without polkit's agent: "Need to be root." for -f, nothing at all for -w (or shutdown -k now) and for shutdown -c; a wall
   message other than the default (--no-wall, or shutdown's words after the time) is refused first, as a warning; shutdown with a time
   (+1 when none is given) asks logind to schedule it, which it refuses, as a warning, status 1; reboot's one argument is the reboot
   parameter, which only root may write. Real trixie, booted, as the guest on the serial console (g1-deb/real/vm1.txt p00-p64,
   vm2.txt t000-t022) */
function compat(v,a,w){
  var me=String(w&&w[0]||v),sd=v==='shutdown',act=sd?'poweroff':v,force=0,dry=false,nowall=false,cancel=false,pos=[],root=P.st.user==='root',i,j,x;
  var LONG=sd?{help:'',halt:'H',poweroff:'P',reboot:'r','no-wall':'W',show:'S'}:{help:'',halt:'1',poweroff:'p',reboot:'2',force:'f','wtmp-only':'w','no-wtmp':'d','no-sync':'n','no-wall':'W'};
  function bad(t){err(t);P.status(1)}
  for(i=0;i<a.length;i++){
    x=a[i];
    if(x==='--'){pos=pos.concat(a.slice(i+1));break}
    if(x.charAt(0)!=='-'||x==='-'){pos.push(x);continue}
    var cs;
    if(x.charAt(1)==='-'){
      var k=x.slice(2).split('=')[0],K=Object.keys(LONG).filter(function(n){return n.indexOf(k)===0});
      if(P.has(LONG,k))K=[k];
      if(K.length>1){bad(me+": option '"+x+"' is ambiguous; possibilities:"+K.map(function(n){return " '--"+n+"'"}).join(''));return}
      if(!K.length){bad(me+": unrecognized option '"+x+"'");return}
      if(x.indexOf('=')>=0){bad(me+": option '--"+K[0]+"' doesn't allow an argument");return}
      cs=[LONG[K[0]]];
    }
    else cs=x.slice(1).split('');
    for(j=0;j<cs.length;j++){
      var c=cs[j];
      if(c==='W')nowall=true;
      else if(sd){
        if(c==='H')act='halt';else if(c==='P')act='poweroff';else if(c==='r')act='reboot';else if(c==='h'){if(act!=='halt')act='poweroff'}
        else if(c==='k')dry=true;else if(c==='c')cancel=true;else if(c==='S'){}else if(/[aKfF]/.test(c)){}
        else if(c==='t'){if(j===cs.length-1){if(i+1>=a.length){bad(me+": option requires an argument -- 't'");return}i++}break} /* and its argument, ignored */
        else{bad(me+": invalid option -- '"+c+"'");return}
      }
      else if(c==='1')act='halt';else if(c==='p'){if(act!=='reboot')act='poweroff'}else if(c==='2')act='reboot';else if(c==='f')force++;else if(c==='w')dry=true;
      else if(/[dnih]/.test(c)){}
      else{bad(me+": invalid option -- '"+c+"'");return}
    }
  }
  var refuse=function(){sdErr('Call to '+CALL[act]+' failed: Access denied');P.status(1)};
  if(!sd){
    if(pos.length>(act==='reboot'?1:0)){sdErr('Too many arguments.');P.status(1);return}
    if(pos.length&&!root){sdErr('Failed to write reboot parameter file: Permission denied');P.status(1);return}
    if(force&&!root){sdErr('Need to be root.');P.status(1);return}
    if(dry)return; /* the wtmp record only */
    if(root){power(act);return}
    if(nowall)sdErr('Failed to set wall message, ignoring: Access denied');
    refuse();return;
  }
  if(cancel){if(!root&&(nowall||pos.length))sdErr('Failed to set wall message, ignoring: Access denied');P.queue(function(){P.status(0)});return} /* cancelled, quietly; status 0 after the warning */
  var when=6e4,m,now=P.now();
  if(pos.length){ /* the time: now, +minutes, or hh:mm (tomorrow if it has gone); the rest is a message for the others */
    x=pos[0];
    if(x==='now')when=0;
    else if((m=x.match(/^\+?(\d+)$/)))when=+m[1]*6e4;
    else if((m=x.match(/^(\d{1,2}):(\d\d)$/))&&+m[1]<24&&+m[2]<60){var t=new Date(now);t.setHours(+m[1],+m[2],0,0);if(t<=now)t.setDate(t.getDate()+1);when=t-now}
    else{sdErr('Failed to parse time specification: '+x);P.status(1);return}
  }
  if(isNaN(new Date(now.getTime()+when).getTime())){sdErr('Failed to parse time specification: '+pos[0]);P.status(1);return} /* past the end of time */
  if(!root){
    if(dry&&!when)return; /* -k now: the warnings only */
    if(nowall||pos.length>1)sdErr('Failed to set wall message, ignoring: Access denied');
    if(when){sdErr('Failed to schedule shutdown: Access denied');P.status(1);return}
    refuse();return;
  }
  if(!when){if(!dry)power(act);return}
  P.typeLine((act==='reboot'?'Reboot':'Shutdown')+' scheduled for '+stamp(new Date(now.getTime()+when))+', use \'shutdown -c\' to cancel.'); /* which this terminal does not wait out */
}
['reboot','poweroff','halt','shutdown'].forEach(function(v){
  cmd(v,'/usr/sbin',(v==='shutdown'?'Halt, power off or reboot the machine':v==='reboot'?'Reboot the machine':v==='halt'?'Halt the machine':'Power off the machine'),v+' [OPTIONS...]'+(v==='shutdown'?' [TIME] [WALL...]':''),['asks systemd to stop the machine. only an administrator may.'].concat(v!=='shutdown'?[]:['',
    'the first argument may be a time string: "hh:mm" in the 24h clock, "+m" (or m) minutes from now, or "now". with none, "+1" is implied. what follows it is a wall message for the other users.','',
    '-H, --halt   halt the machine',
    '-P, --poweroff   power the machine off (the default)',
    '-r, --reboot   reboot the machine',
    '-h   the same as --poweroff',
    '-c   cancel a pending shutdown']),function(a,raw,w){compat(v,a,w)});
});
function E0(){return ['Queued start job for default target default.target.','Created slice app.slice - User Application Slice.','Reached target paths.target - Paths.','Reached target timers.target - Timers.',
    'Starting dbus.socket - D-Bus User Message Bus Socket...','Starting ssh-agent.socket - OpenSSH Agent socket...','Listening on dbus.socket - D-Bus User Message Bus Socket.','Listening on ssh-agent.socket - OpenSSH Agent socket.','Reached target sockets.target - Sockets.','Reached target basic.target - Basic System.',
    'Reached target default.target - Main User Target.','Startup finished in 84ms.']} /* the guest's own journal: its user manager's start (real trixie, booted, a fresh login: g3-deb/real/vm.txt j00, j01) */
/* journalctl -o: the guest's entries as the journal keeps them, each with its fields in the journal's order and its JSON object's (real trixie,
   booted, as the guest: g4-deb/real/vm.txt o01-o38, the fields from g4-deb/vm/out/cap/guest-export.txt, by g4-deb/gen/mkjournal.py). In the
   fields \u0001P is the manager's process, \u0001H the host, \u0001S the time it was logged, \u0001M the message, \u0001E its start's length,
   \u0001B the boot. t: each entry's arrival (microseconds after the boot), how much later than it was logged, its number and the cursor's hash;
   the times are that boot's, with the manager's start shortened to this machine's 84ms */
var JG={"s":"43e8e60c4b53484d901adf94d0a42c3a","t":[[48528271,3074,796,"af5559a95987899f"],[48711183,141538,797,"c137a570a7095da7"],[48712809,142619,798,"709f3e60f0d5fe6c"],[48713559,142525,799,"b2ca5a8c91969f5"],[48714183,116845,800,"c68450f22988565e"],[48714983,89159,801,"51611e282c4baebd"],[48829639,2094,802,"6ad03aa2670c0725"],[48928630,4564,803,"8221c8c45f3cb2"],[48930200,334,804,"dc3309bb56977ead"],[48931026,271,805,"d121b3691d7e637a"],[48936664,4783,806,"3533db2c45299e54"],[48947713,9873,808,"37b1843f67eb3676"]],"d":["PRIORITY=6","SYSLOG_FACILITY=3","TID=\u0001P","CODE_FILE=src/core/main.c","CODE_LINE=2631","CODE_FUNC=do_queue_default_job","SYSLOG_IDENTIFIER=systemd","MESSAGE=\u0001M","_TRANSPORT=journal","_PID=\u0001P","_UID=1001","_GID=1001","_COMM=systemd","_EXE=/usr/lib/systemd/systemd","_CMDLINE=/usr/lib/systemd/systemd --user","_CAP_EFFECTIVE=800000000","_SELINUX_CONTEXT=unconfined\n","_AUDIT_SESSION=2","_AUDIT_LOGINUID=1001","_SYSTEMD_CGROUP=/user.slice/user-1001.slice/user@1001.service/init.scope","_SYSTEMD_OWNER_UID=1001","_SYSTEMD_UNIT=user@1001.service","_SYSTEMD_USER_UNIT=init.scope","_SYSTEMD_SLICE=user-1001.slice","_SYSTEMD_USER_SLICE=-.slice","_SOURCE_REALTIME_TIMESTAMP=\u0001S","_BOOT_ID=\u0001B","_MACHINE_ID=3f9c2e4b7a1d48e6b5c0d9a2e7f1c843","_HOSTNAME=\u0001H","_RUNTIME_SCOPE=system","_SYSTEMD_USER_UNIT","_RUNTIME_SCOPE","PRIORITY","_AUDIT_SESSION","__SEQNUM_ID","_COMM","_CMDLINE","__SEQNUM","_SYSTEMD_SLICE","_SOURCE_REALTIME_TIMESTAMP","_UID","CODE_LINE","TID","_MACHINE_ID","SYSLOG_IDENTIFIER","_PID","_BOOT_ID","_SYSTEMD_USER_SLICE","_TRANSPORT","SYSLOG_FACILITY","_CAP_EFFECTIVE","CODE_FUNC","_HOSTNAME","_AUDIT_LOGINUID","_SYSTEMD_OWNER_UID","__MONOTONIC_TIMESTAMP","CODE_FILE","_SYSTEMD_CGROUP","_SYSTEMD_UNIT","_GID","__REALTIME_TIMESTAMP","__CURSOR","MESSAGE","_SELINUX_CONTEXT","_EXE","CODE_FILE=src/core/job.c","CODE_LINE=818","CODE_FUNC=job_emit_done_message","JOB_ID=8","JOB_TYPE=start","JOB_RESULT=done","USER_INVOCATION_ID=674931af6778432b836d010a2d55a627","MESSAGE_ID=39f53479d3a045ac8e11786248231fbf","USER_UNIT=app.slice","MESSAGE_ID","USER_INVOCATION_ID","USER_UNIT","JOB_TYPE","JOB_ID","JOB_RESULT","JOB_ID=3","USER_INVOCATION_ID=b6878bd2ed604913a204a1b442f3b117","USER_UNIT=paths.target","JOB_ID=5","USER_INVOCATION_ID=ba6c9278fb4a40789c3bfd2795998dc0","USER_UNIT=timers.target","CODE_LINE=627","CODE_FUNC=job_emit_start_message","JOB_ID=10","USER_INVOCATION_ID=92952eedac074c3fbba0d823be44e5d0","MESSAGE_ID=7d4958e842da4a758f6c1cdc7b36dcc5","USER_UNIT=dbus.socket","JOB_ID=7","USER_INVOCATION_ID=33a26a1e584d4915919ec777e8d42f76","USER_UNIT=ssh-agent.socket","JOB_ID=6","USER_INVOCATION_ID=8af98e82330446e2a38869d4b95e6604","USER_UNIT=sockets.target","JOB_ID=2","USER_INVOCATION_ID=c3365f0393d34f0bb98867795bfd8654","USER_UNIT=basic.target","JOB_ID=1","USER_INVOCATION_ID=d187436c609f466faa5055c75ff4de16","USER_UNIT=default.target","CODE_FILE=src/core/manager.c","CODE_LINE=3972","CODE_FUNC=manager_notify_finished","MESSAGE_ID=eed00a68ffd84e31882105fd973abdd1","USERSPACE_USEC=\u0001E","USERSPACE_USEC"],"f":[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,7,68,69,70,71,72,73,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,69,70,72,7,80,81,82,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,69,70,72,7,83,84,85,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,69,86,87,7,88,89,90,91,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,69,86,87,90,7,92,93,94,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,69,70,72,88,89,91,7,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,69,70,72,92,93,94,7,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,69,70,72,7,95,96,97,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,69,70,72,7,98,99,100,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,65,66,67,69,70,72,7,101,102,103,25],[0,1,2,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,104,105,106,107,108,7,25]],"j":[[30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64],[63,74,42,46,32,62,40,37,45,30,36,54,39,43,75,33,64,76,49,60,35,58,31,61,56,77,52,44,78,57,34,41,79,59,53,51,47,50,38,48,55],[36,60,50,51,53,35,39,56,40,42,32,64,76,38,58,77,74,46,62,59,37,78,31,30,75,45,41,48,55,57,63,33,79,54,49,44,34,61,47,43,52],[57,32,52,34,56,64,35,42,36,46,62,74,77,59,45,30,76,38,63,43,53,54,79,47,48,40,49,58,51,75,37,39,31,55,33,41,78,44,60,61,50],[74,76,53,38,41,30,31,34,48,43,40,57,36,54,58,35,59,39,45,37,46,50,32,63,75,44,60,51,64,42,61,56,78,62,55,49,77,33,52,47],[45,61,56,78,75,59,42,50,76,41,77,44,58,46,60,37,64,57,49,52,39,33,62,32,36,53,31,74,51,43,30,38,54,35,55,34,40,48,63,47],[40,38,49,47,62,51,75,36,59,30,57,41,35,32,79,34,78,63,33,60,31,77,76,56,48,53,58,61,52,45,37,54,44,55,43,64,46,74,50,42,39],[33,61,46,59,30,62,31,45,79,32,44,50,39,54,55,52,51,47,40,74,34,37,49,58,36,78,77,76,63,60,41,53,48,57,35,42,38,43,64,75,56],[39,38,33,42,31,64,54,30,57,50,58,78,77,36,40,46,62,75,34,59,49,63,52,47,45,48,60,32,56,43,76,51,55,74,37,61,44,35,79,41,53],[76,63,50,36,64,79,32,49,61,48,55,74,30,58,43,37,44,45,47,41,56,51,57,78,60,52,77,35,31,46,62,38,75,33,53,40,39,42,54,59,34],[39,30,58,34,79,35,36,46,50,76,42,60,44,51,52,33,59,49,57,56,32,40,64,38,75,43,78,31,48,53,41,77,62,37,54,61,74,55,63,45,47],[60,48,47,54,38,57,44,41,35,61,46,45,32,63,62,58,39,36,50,37,59,55,64,40,56,31,109,34,49,42,43,30,52,74,33,53,51]]};
function jUser(s){var f=84317/1367706,m0=JG.t[0][0];return [Math.round(m0+(s[0]-m0)*f),Math.round(s[1]*f)]} /* an entry's arrival and delay, on this machine's scale */
function jGuest(){
  var B=BOOT.getTime()*1000,h=P.st.hostname,bid=bootId();
  return E0().map(function(msg,k){var s=JG.t[k],t=jUser(s),mono=t[0],dl=t[1],V={P:'844',H:h,S:String(B+mono-dl),M:msg,E:'84317',B:bid};
    return {rt:B+mono,mono:mono,src:B+mono-dl,smono:mono-dl,seq:s[2],x:s[3],host:h,id:'systemd',pid:'844',unit:'user@1001.service/init.scope',msg:msg,
      F:JG.f[k].map(function(i){var x=JG.d[i],e=x.indexOf('=');return [x.slice(0,e),x.slice(e+1).replace(/\u0001(.)/g,function(m,c){return V[c]})]}),J:JG.j[k].map(function(i){return JG.d[i]})}});
}
function jRoot(r){ /* one of sysJournal's lines, with the milliseconds after the boot it carries in front: its parts */
  var m=/^\u0000([\d.]+)\u0000(\S+ +\S+ \S+) (\S+) ([^:\[]+)(?:\[(\d+)\])?: ([\s\S]*)$/.exec(r),B=BOOT.getTime()*1000;
  if(!m){var l=r.replace(/^\u0000[\d.]+\u0000/,'');return {rt:B,mono:0,src:B,smono:0,host:'',id:'',pid:'',msg:l,line:l}}
  var us=Math.round(+m[1]*1000);
  return {rt:B+us,mono:us,src:B+us,smono:us,host:m[3],id:m[4],pid:m[5]||'',msg:m[6],line:r.slice(r.indexOf('\u0000',1)+1)};
}
/* root's entries with their fields, for -o verbose, export, JSON and with-unit (sdjournal.js: the real root journal's, by program, process and
   the message or its start; one this machine's journal has that the real one has not keeps the short line): each arrives as it did there,
   scaled to this boot; with-unit names the process's unit (and its user unit), else the program (journalctl's output_short:
   unverified (source) for root) */
function jFields(E){
  var R=D.sdJournal;if(!R)return E;
  var h=P.st.hostname,bid=bootId(),g=P.profile.user,G=jGuest(),E1=E0();
  E.forEach(function(e){
    var r=null;for(var i=0;i<R.e.length&&!r;i++){var x=R.e[i];if(x[0]===e.id&&x[1]===e.pid&&e.msg.indexOf(x[2])===0)r=x}
    if(!r)return;
    var F=r[7].map(function(k){var s=R.d[k],q=s.indexOf('=');return [s.slice(0,q),s.slice(q+1)]}),H={};F.forEach(function(f){H[f[0]]=f[1]});
    var V={M:e.msg,H:h,B:bid,S:String(e.src),T:String(e.smono),Y:jstamp(new Date(Math.floor(e.src/1000))).replace(/^(\S+) 0/,'$1  ')+' ',
      I:invocation(H.UNIT||''),J:invocation(H._SYSTEMD_UNIT||''),U:g}; /* syslog's time: glibc's "%h %e %T " */
    e.seq=r[3];e.x=r[4];e.mono=r[6]?Math.max(r[6],e.smono):e.smono+r[5];e.rt=e.src+e.mono-e.smono;
    var k=e.id==='systemd'&&e.pid==='844'?E1.indexOf(e.msg):-1;if(k>=0){e.seq=G[k].seq;e.x=G[k].x;e.mono=G[k].mono;e.rt=G[k].rt} /* the user manager's: as the guest's journal has them */
    e.F=F.map(function(f){return [f[0],f[1].replace(/\u0001(.)/g,function(m,c){return V[c]})]});e.J=r[8].map(function(k){return R.d[k]});
    if(H._SYSTEMD_UNIT)e.unit=H._SYSTEMD_UNIT+(H._SYSTEMD_USER_UNIT?'/'+H._SYSTEMD_USER_UNIT:'');
  });
  return E;
}
/* the formats: the short ones' time as each asks (the time it was logged; the monotonic one less the delay, -o short-delta's gaps never
   below 0, as with -r), the host left out with --no-hostname, the unit with -o with-unit; verbose, export and JSON with every field or those
   --output-fields names (the cursor, times, numbers and boot always in export and JSON), in the journal's order (JSON's its own), the
   message bold and the time underlined on the terminal (the rest is in colours the VT220 does not show); export gives a value with a
   newline as its length in 8 bytes and the bytes, which the terminal shows as a line feed; json-seq's record separator shows as nothing
   (g4-deb/real/vm.txt o01-o34, o38) */
function jFormat(J,of,o){
  var tty=sdTty(),raw=P.piped(),L=[],bid=bootId(),prev=null,want=typeof o.fields==='string'?o.fields.split(','):null;
  function u6(us){return String(us%1e6).padStart(6,'0')}
  function dt(us){var d=new Date(Math.floor(us/1000));return o.utc?new Date(d.getTime()+d.getTimezoneOffset()*6e4):d}
  function zone(d){return o.utc?'UTC':P.tz()}
  function iso(d){var z=o.utc?'+0000':P.zoneNum(d);return ymd(d)+'T'+hms(d)+z.slice(0,3)+':'+z.slice(3)}
  function mono(us){return String(Math.floor(us/1e6)).padStart(5,' ')+'.'+u6(us)}
  function cursor(e){return 's='+JG.s+';i='+e.seq.toString(16)+';b='+bid+';m='+e.mono.toString(16)+';t='+e.rt.toString(16)+';x='+e.x}
  function head(e){return [['__CURSOR',cursor(e)],['__REALTIME_TIMESTAMP',String(e.rt)],['__MONOTONIC_TIMESTAMP',String(e.mono)],['__SEQNUM',String(e.seq)],['__SEQNUM_ID',JG.s],['_BOOT_ID',bid]]}
  function pick(F){return want?F.filter(function(f){return want.indexOf(f[0])>=0}):F}
  J.forEach(function(e){
    var d=dt(e.src),who=(o.noHost?'':e.host+' ')+(of==='with-unit'&&e.unit?e.unit:e.id)+(e.pid?'['+e.pid+']':'')+': ';
    if(/^short|^with-unit$/.test(of)||!e.F&&of!=='cat'){
      var w=of==='short-precise'?jstamp(d)+'.'+u6(e.src):of==='short-iso'?iso(d):of==='short-iso-precise'?iso(d).replace(/([+-]\d\d:\d\d)$/,'.'+u6(e.src)+'$1'):
        of==='short-full'||of==='with-unit'?P.days[d.getDay()]+' '+ymd(d)+' '+hms(d)+(zone(d)?' '+zone(d):''):of==='short-unix'?Math.floor(e.src/1e6)+'.'+u6(e.src):
        of==='short-monotonic'?'['+mono(e.smono)+']':of==='short-delta'?'['+mono(e.smono)+(prev===null?' '.repeat(16):' <'+mono(Math.max(0,e.smono-prev))+' >')+']':jstamp(d);
      prev=e.smono;L.push(e.line!==undefined&&!o.noHost&&/^(short)?$/.test(of)?e.line:w+' '+who+e.msg);return}
    if(of==='cat'){if(!want||!e.F)L.push(e.msg);else pick(e.F).forEach(function(f){L.push(f[1])});return} /* other fields' values: unverified (journalctl.c's output_cat) */
    if(of==='verbose'){
      /* the time it was logged, or for the kernel's (no _SOURCE_REALTIME_TIMESTAMP) the time it arrived (g4-deb/vm/out/cap/root-verbose.txt) */
      var vs=e.F.some(function(f){return f[0]==='_SOURCE_REALTIME_TIMESTAMP'})?e.src:e.rt,vd=dt(vs);
      var hd=P.days[vd.getDay()]+' '+ymd(vd)+' '+hms(vd)+'.'+u6(vs)+(zone(vd)?' '+zone(vd):'');L.push((tty?'\u00054'+hd+'\u0005z':hd)+' ['+cursor(e)+']');
      pick(e.F).forEach(function(f){var l=f[0]+'='+f[1].replace(/\n$/,'');L.push('    '+(tty&&f[0]==='MESSAGE'?'\u00051'+l+'\u0005z':l))});return}
    if(of==='export'){
      head(e).concat(pick(e.F).filter(function(f){return f[0]!=='_BOOT_ID'})).forEach(function(f){
        if(f[1].indexOf('\n')<0){L.push(f[0]+'='+f[1]);return}
        var n=f[1].length,b='';for(var i=0;i<8;i++){b+=String.fromCharCode(n%256);n=Math.floor(n/256)}
        var v=f[1].split('\n');L.push(f[0]);if(raw)L.push(b+v[0]);else L.push('',v[0]);L=L.concat(v.slice(1))});
      L.push('');return}
    var H={};head(e).concat(e.F).forEach(function(f){H[f[0]]=f[1]});
    var K=e.J.filter(function(k){return k.slice(0,2)==='__'||k==='_BOOT_ID'||!want||want.indexOf(k)>=0});
    if(of==='json-pretty'){L.push('{');K.forEach(function(k,i){L.push('\t'+JSON.stringify(k)+' : '+JSON.stringify(H[k])+(i<K.length-1?',':''))});L.push('}');return}
    var js='{'+K.map(function(k){return JSON.stringify(k)+':'+JSON.stringify(H[k])}).join(',')+'}';
    if(of==='json-sse')L.push('data: '+js,'');else L.push((of==='json-seq'&&raw?'\u001e':'')+js);
  });
  return L;
}
function pcreErr(p){ /* PCRE2's complaint about a pattern it will not compile, for the mistakes likely here; null when it compiles */
  var depth=0,cls=false,prev=null;
  for(var i=0;i<p.length;i++){var c=p.charAt(i);
    if(c==='\\'){if(i===p.length-1)return '\\ at end of pattern';i++;prev='x';continue}
    if(cls){if(c===']'&&prev!=='['&&prev!=='^[')cls=false;prev=prev==='['&&c==='^'?'^[':'c';continue}
    if(c==='['){cls=true;prev='[';continue}
    if(c==='('){depth++;prev='(';continue}
    if(c===')'){if(!depth)return 'unmatched closing parenthesis';depth--;prev='x';continue}
    if(/[*+?]/.test(c)){if(prev===null||prev==='('||prev==='|')return 'quantifier does not follow a repeatable item';prev='q';continue}
    if(c==='{'){var m=/^\{(\d+),(\d+)\}/.exec(p.slice(i));if(m&&+m[1]>+m[2])return 'numbers out of order in {} quantifier'}
    prev=c==='|'?'|':'x';
  }
  return cls?'missing terminating ] for character class':depth?'missing closing parenthesis':null;
}
cmd('journalctl','/usr/bin','Print log entries from the systemd journal','journalctl [OPTIONS...] [MATCHES...]',[
  'prints the system journal, oldest first. ordinary users see only their own entries; the system\'s are for the groups adm and systemd-journal.','',
  '-k, --dmesg   show only kernel messages',
  '-n, --lines   show the most recent journal events and limit the number of events shown, 10 by default: -n 5',
  '-q, --quiet   suppresses all informational messages',
  '-u, --unit=UNIT   show messages for the specified systemd unit'],function(a){
  if(!sdGetopt('journalctl',a))return;
  /* getopt_long (journalctl 257): the options that take a word take the next one; -n and -b
     take it only when it is a count or a boot (else it is a match). Their values are checked before anything is read; the matches and the
     boot after the hint (real trixie, booted, as the guest: g1-deb/real/vm1.txt s52-s66, vm2.txt t107-t129) */
  var L={},fl='',ops=[],i,j,x,c,val;
  for(i=0;i<a.length;i++){x=a[i];
    if(x==='--'){ops=ops.concat(a.slice(i+1));break}
    if(/^--./.test(x)){var m=x.slice(2).split('='),k=m[0];val=m.length>1?m.slice(1).join('='):undefined;
      if(val===undefined&&/^(unit|user-unit|identifier|priority|since|until|output|directory|machine|grep|field|facility|cursor|after-cursor|vacuum-size|vacuum-time|vacuum-files)$/.test(k)){val=a[++i];if(val===undefined){err("journalctl: option '--"+k+"' requires an argument");P.status(1);return}}
      if(val===undefined&&(k==='lines'||k==='boot')&&a[i+1]!==undefined&&(k==='lines'?/^(\+?\d+|all)$/:/^([+-]?\d+|[0-9a-f]{32})$/).test(a[i+1]))val=a[++i]; /* --lines 5, --boot -1: the next word, as for -n and -b */
      L[k]=val===undefined?true:val;continue}
    if(x.charAt(0)==='-'&&x.length>1){
      for(j=1;j<x.length;j++){c=x.charAt(j);
        if('utpSUoDMgFc'.indexOf(c)>=0){val=x.slice(j+1)||a[++i];if(val===undefined){err("journalctl: option requires an argument -- '"+c+"'");P.status(1);return}L[c]=val;break}
        if(c==='n'||c==='b'){val=x.slice(j+1);if(!val&&a[i+1]!==undefined&&(c==='n'?/^(\+?\d+|all)$/:/^([+-]?\d+|[0-9a-f]{32})$/).test(a[i+1]))val=a[++i];L[c]=val||true;break}
        fl+=c}
      continue}
    ops.push(x)}
  function has(c,k){return fl.indexOf(c)>=0||!!(k&&L[k])||P.has(L,c)}
  var LN=P.has(L,'n')?L.n:L.lines,PR=L.p||L.priority,TS=[L.S||L.since,L.U||L.until],OF=L.o||L.output;
  if(typeof LN==='string'&&!/^(\+?\d+|all)$/.test(LN)){sdErr("Failed to parse --lines='"+LN+"'.");P.status(1);return}
  if(typeof PR==='string'&&!PR.split('..').every(function(p){return /^([0-7]|emerg|alert|crit|err|warning|notice|info|debug)$/.test(p)})){sdErr('Unknown log level '+PR);P.status(1);return}
  for(i=0;i<2;i++)if(typeof TS[i]==='string'&&!/^(now|today|yesterday|tomorrow|[+-]?\d+ ?[a-z]*( ago)?|\d{4}-\d\d-\d\d( \d\d:\d\d(:\d\d)?)?|\d\d:\d\d(:\d\d)?|@\d+)$/.test(TS[i])){sdErr('Failed to parse timestamp: '+TS[i]);P.status(1);return}
  if(typeof OF==='string'&&!/^(short|short-full|short-iso|short-iso-precise|short-precise|short-monotonic|short-delta|short-unix|verbose|export|json|json-pretty|json-sse|json-seq|cat|with-unit)$/.test(OF)){sdErr("Unknown output format '"+OF+"'.");P.status(1);return}
  if(typeof L['vacuum-time']==='string'&&!/^\d+ ?[a-z]*$/.test(L['vacuum-time'])){sdErr('Failed to parse vacuum time: '+L['vacuum-time']);P.status(1);return}
  if(typeof L['vacuum-size']==='string'&&!/^\d+(\.\d+)?[KMGTPE]?$/i.test(L['vacuum-size'])){sdErr('Failed to parse vacuum size: '+L['vacuum-size']);P.status(1);return}
  if(typeof L['vacuum-files']==='string'&&!/^\d+$/.test(L['vacuum-files'])){sdErr('Failed to parse vacuum files: '+L['vacuum-files']);P.status(1);return}
  /* -g: a PCRE2 pattern for the messages, caseless unless it has a capital letter or --case-sensitive says otherwise; one PCRE2 will not
     compile is refused with its words before anything else (real trixie, booted, as the guest: g2-deb/real/vm1.txt u087-u100) */
  var GP=typeof L.g==='string'?L.g:L.grep,re=null;
  if(typeof GP==='string'){var pe=pcreErr(GP),cs=L['case-sensitive'];if(pe){sdErr('Bad pattern "'+GP+'": '+pe);P.status(1);return}
    try{re=D.safeRe(GP,(cs===undefined?/[A-Z]/.test(GP):cs===true||/^(1|yes|y|true|t|on)$/i.test(cs))?'':'i')}catch(e){re=/(?!)/}} /* D.safeRe: (a+)+$ cannot freeze the page */
  /* what journald is asked to do over Varlink, which the guest may not reach; --flush (and --smart-relinquish-var) quietly done; no notice
     first (real trixie, booted, as the guest: g2-deb/real/vm1.txt u183, u184, u195-u198, u212-u215) */
  if(L.rotate||L.sync||L['relinquish-var']){sdErr('Failed to connect to Varlink socket: Permission denied');P.status(1);return}
  if(L.flush||L['smart-relinquish-var']||L['list-namespaces']){P.status(0);return}
  if(L['update-catalog']){['Failed to open database for writing: /var/lib/systemd/catalog/database: Permission denied','Failed to write /var/lib/systemd/catalog/database: Permission denied','Failed to update catalog: Permission denied'].forEach(sdErr);P.status(1);return}
  if(L['setup-keys']){sdErr('Failed to generate key pair: Operation not supported');P.status(1);return}
  var t=new Date(BOOT.getTime()+48e3),h=P.st.hostname,all=P.st.user==='root',quiet=has('q','quiet');
  if(!all&&!quiet&&!L.user&&!/^(cat|export|json.*)$/.test(OF||''))['Hint: You are currently not seeing messages from other users and the system.',"      Users in groups 'adm', 'systemd-journal' can see all messages.",'      Pass -q to turn off this notice.'].forEach(sdErr); /* a notice, on standard error; root sees everything, and is told nothing; --user, the guest's own journal, is not told either (g3-deb/real/vm.txt j01) */
  /* the journal's own upkeep and reports, after the notice: the guest's journal file is its own (user-1001.journal) and there are no
     archived files to vacuum; --vacuum-* and --verify tell it on standard error, which -q silences (g2-deb/real/vm1.txt u185-u194, u199-u211) */
  var MID='3f9c2e4b7a1d48e6b5c0d9a2e7f1c843';
  if(L['vacuum-size']!==undefined||L['vacuum-files']!==undefined||L['vacuum-time']!==undefined){
    if(!quiet)['/run/log/journal','/var/log/journal','/var/log/journal/'+MID].forEach(function(d){err('Vacuuming done, freed 0B of archived journals from '+d+'.')});P.queue(function(){P.status(0)});return}
  if(L.verify){if(!quiet)err('PASS: /var/log/journal/'+MID+'/user-1001.journal');P.queue(function(){P.status(0)});return}
  if(L['disk-usage']){P.typeLine('Archived and active journals take up 8M in the file system.');P.queue(function(){P.status(0)});return}
  if(L['list-boots']){var w0=stamp(t),R0=[(quiet?'0':'  0'),bootId(),w0,w0].join(' ');
    if(quiet)lines([R0]);else{var H0='IDX '+'BOOT ID'.padEnd(32)+' '+'FIRST ENTRY'.padEnd(w0.length)+' '+'LAST ENTRY'.padEnd(w0.length);lines([sdTty()?'\u00054'+H0+'\u0005z':H0.replace(/ +$/,''),R0])}
    P.queue(function(){P.status(0)});return}
  var FD=typeof L.F==='string'?L.F:L.field;
  if(typeof FD==='string'){
    if(!/^[A-Z_][A-Z0-9_]{0,63}$/.test(FD)){sdErr('Failed to query unique data objects: Invalid argument');P.status(1);return}
    var FV={_UID:['1001'],SYSLOG_IDENTIFIER:['systemd'],PRIORITY:['6'],_PID:['844'],_SYSTEMD_UNIT:['user@1001.service'],_HOSTNAME:[h],_COMM:['systemd'],_TRANSPORT:['journal'],_MACHINE_ID:[MID],_BOOT_ID:[bootId()]}[FD];
    if(FD==='MESSAGE')FV=E0().slice().reverse();
    if(FV)lines(FV);P.queue(function(){P.status(0)});return}
  if(fl.indexOf('N')>=0||L.fields){lines('_PID CODE_FILE PRIORITY MESSAGE _UID SYSLOG_FACILITY _SELINUX_CONTEXT _SYSTEMD_USER_UNIT JOB_TYPE _HOSTNAME USERSPACE_USEC _SYSTEMD_USER_SLICE CODE_LINE _CMDLINE _GID USER_INVOCATION_ID _BOOT_ID _SOURCE_REALTIME_TIMESTAMP USER_UNIT _SYSTEMD_CGROUP _SYSTEMD_SLICE SYSLOG_IDENTIFIER _EXE _AUDIT_SESSION MESSAGE_ID _SYSTEMD_OWNER_UID _SYSTEMD_UNIT JOB_ID _COMM _TRANSPORT CODE_FUNC JOB_RESULT _RUNTIME_SCOPE _MACHINE_ID _AUDIT_LOGINUID _CAP_EFFECTIVE TID'.split(' '));P.queue(function(){P.status(0)});return}
  var bad=ops.filter(function(m){return !/^([A-Z0-9_]+=|\+$|\/)/.test(m)})[0];
  if(bad!==undefined){sdErr("Failed to add match '"+bad+"': Invalid argument");P.status(1);return}
  var BT=P.has(L,'b')?L.b:L.boot;
  if(typeof BT==='string'&&/^[+-]?\d+$/.test(BT)&&+BT!==0){sdErr('No journal boot entry found for the specified boot ('+(+BT>0?'+':'')+(+BT)+').');P.status(1);return} /* the guest's journal has only this boot */
  function none(){if(!quiet)P.typeLine('-- No entries --');P.queue(function(){P.status(re?1:0)})} /* after the hint, which sets 1; nothing a pattern matched is status 1 */
  var E;
  var unitW=typeof L.unit==='string'?L.unit:typeof L.u==='string'?L.u:null;
  if(all)E=sysJournal(unitW,has('k','dmesg'),true).map(jRoot);
  else if(unitW!==null||has('k','dmesg')||ops.length){none();return}
  else E=jGuest();
  if(re)E=E.filter(function(e){return re.test(e.msg)});
  if(!E.length){none();return}
  if(LN!==undefined){ /* -n N, -nN or --lines=N: the last N; all, or none given: 10 */
    var N=typeof LN==='string'?LN:'10';
    E=N==='all'?E:E.slice(E.length-Math.min(E.length,parseInt(N,10)));
  }
  if(has('r','reverse'))E=E.slice().reverse(); /* -r: newest first (g3-deb/real/vm.txt j07; with -n the newest N, g4-deb/real/vm.txt o21) */
  var of=typeof OF==='string'?OF:'short';
  function out(){lines(jFormat(all?jFields(E):E,of,{utc:!!L.utc,noHost:!!L['no-hostname'],fields:L['output-fields']}));P.queue(function(){P.status(0)})}
  if(all&&!D.sdJournal&&(!/^short|^cat$/.test(of)||of==='cat'&&L['output-fields'])){P.queue(function(){return P.load(['sdjournal.js'])});P.queue(out);return} /* root's fields, loaded the first time */
  out();
});
/* what the console cuts to its 80 columns (systemd's ellipsizing) the journal keeps whole; and what systemd logged after the console's
   serial getty took the console over, which the console does not show (a real boot of the machine, debian:trixie under QEMU) */
var BOOTFULL={'Created slice system-serial\\x2dget\u2026slice - Slice /system/serial-getty.':'Created slice system-serial\\x2dgetty.slice - Slice /system/serial-getty.',
  'Finished systemd-remount-fs.servic\u2026mount Root and Kernel File Systems.':'Finished systemd-remount-fs.service - Remount Root and Kernel File Systems.',
  'Finished ifupdown-pre.service - He\u2026o synchronize boot up for ifupdown.':'Finished ifupdown-pre.service - Helper to synchronize boot up for ifupdown.',
  'Started systemd-udevd.service - Ru\u2026anager for Device Events and Files.':'Started systemd-udevd.service - Rule-based Manager for Device Events and Files.'};
var BOOTMORE=['Started exim4.service - exim Mail Transport Agent.','Reached target multi-user.target - Multi-User System.','Reached target graphical.target - Graphical Interface.',
  'Startup finished in 1.311s (kernel) + 3.208s (userspace) = 4.520s.'];
/* when systemd logged each of those (milliseconds after the boot), and ssh's lines the console does not show: a real boot's times
   (g4-deb/vm/out/cap/root-export.txt), between this boot's "Queued start job" and "Startup finished" as far apart as there; logind's start
   just after serial-getty's, as this console has it (a race: there it came first). Generated by .scratch/review/g6-deb/gen/mktimes.py */
var BOOTT={'Created slice system-getty.slice - Slice /system/getty.':1758.258,'Created slice system-serial\\x2dgetty.slice - Slice /system/serial-getty.':1761.12,'Reached target cryptsetup.target - Local Encrypted Volumes.':1765.815,'Mounted tmp.mount - Temporary Directory /tmp.':1960.009,'Finished systemd-fsck-root.service - File System Check on Root Device.':1982.692,'Started systemd-journald.service - Journal Service.':2066.212,'Finished systemd-remount-fs.service - Remount Root and Kernel File Systems.':2160.509,'Finished ifupdown-pre.service - Helper to synchronize boot up for ifupdown.':2209.739,'Started systemd-timesyncd.service - Network Time Synchronization.':2295.508,'Started systemd-udevd.service - Rule-based Manager for Device Events and Files.':2322.819,'Mounted boot-efi.mount - /boot/efi.':2549.839,'Reached target local-fs.target - Local File Systems.':2551.069,'Finished apparmor.service - Load AppArmor profiles.':3902.121,'Started ifup@ens3.service - ifup for ens3.':3937.63,'Started cron.service - Regular background program processing daemon.':3957.898,'Started dbus.service - D-Bus System Message Bus.':4121.36,'Finished networking.service - Raise network interfaces.':4132.073,'Reached target network.target - Network.':4135.224,'Reached target network-online.target - Network is Online.':4136.314,'Starting exim4.service - exim Mail Transport Agent...':4141.486,'Started getty@tty1.service - Getty on tty1.':4224.068,'Started serial-getty@ttyS0.service - Serial Getty on ttyS0.':4234.072,'Started systemd-logind.service - User Login Management.':4234.572,'Started ssh.service - OpenBSD Secure Shell server.':4290.515,'Started exim4.service - exim Mail Transport Agent.':4515.717,'Reached target multi-user.target - Multi-User System.':4517.878,'Reached target graphical.target - Graphical Interface.':4519.006,'Startup finished in 1.311s (kernel) + 3.208s (userspace) = 4.520s.':4520.071,'Starting ssh.service - OpenBSD Secure Shell server...':4147.384,'Server listening on 0.0.0.0 port 22.':4289.472,'Server listening on :: port 22.':4289.758};
var BOOTSSH={'Started getty@tty1.service - Getty on tty1.':['systemd[1]: Starting ssh.service - OpenBSD Secure Shell server...'],
  'Started ssh.service - OpenBSD Secure Shell server.':['sshd[541]: Server listening on 0.0.0.0 port 22.','sshd[541]: Server listening on :: port 22.']}; /* each before the line named */
D.sdUnitJournal=function(u,guest){return jFormat(guest?jGuest():sysJournal(u,false,true).map(jRoot),'short',{})};
function sysJournal(u,kern,ms){ /* the whole journal, as root sees it: the kernel's messages from the boot, systemd's as it started each unit, and the login
                                 on the console (pam_unix, logind, the user's own systemd); -k only the kernel's, -u one unit's */
  var h=P.st.hostname,K=[],S=[],L=[],at=function(t){return (ms?'\u0000'+t+'\u0000':'')+jstamp(new Date(BOOT.getTime()+t))+' '+h+' '},n=0; /* ms: each line with its time in milliseconds in front, for jRoot */
  (P.profile.raw.boot||[]).forEach(function(r){
    var l=String(r).replace(/\s*@\d+$/,''),m;
    if((m=/^\[\s*(\d+)\.(\d+)\] (.*)$/.exec(l))){var t=+m[1]*1e3+ +m[2]/1e3;if(!/^systemd\[1\]: /.test(m[3]))K.push(at(t)+'kernel: '+m[3]);else S.push(at(t)+m[3]);return} /* to the microsecond, as the kernel stamped it */
    if((m=/^(?:\[  OK  \] | {9})([A-Z].*)$/.exec(l))){n++;var e=BOOTFULL[m[1]]||m[1];(BOOTSSH[e]||[]).forEach(function(x){S.push(at(BOOTT[x.slice(x.indexOf(': ')+2)])+x)});S.push(at(BOOTT[e]||1400+n*130)+'systemd[1]: '+e)}
  });
  BOOTMORE.forEach(function(e){n++;S.push(at(BOOTT[e]||1400+n*130)+'systemd[1]: '+e)});
  if(kern)return K;
  /* the login, in the real journal's order and at its times, those after the login (48 s) as far apart as there up to the user manager's
     first entry, which with the manager's own are where the guest's journal has them (jGuest), and the rest on its scale (gen/mktimes.py) */
  var g=P.profile.user,lt=[48000,48076.675,48084.079,48151.519,48175.405,48186.742,48238.436,48553.405,48557.169],
    U=E0().map(function(e,k){var t=jUser(JG.t[k]);return at((t[0]-t[1])/1000)+'systemd[844]: '+e});
  L=[at(lt[0])+'login[553]: pam_unix(login:session): session opened for user '+g+'(uid=1001) by LOGIN(uid=0)',
    at(lt[1])+'systemd[1]: Created slice user-1001.slice - User Slice of UID 1001.',at(lt[2])+'systemd[1]: Starting user-runtime-dir@1001.service - User Runtime Directory /run/user/1001...',
    at(lt[3])+'systemd-logind[503]: New session 1 of user '+g+'.',
    at(lt[4])+'systemd[1]: Finished user-runtime-dir@1001.service - User Runtime Directory /run/user/1001.',at(lt[5])+'systemd[1]: Starting user@1001.service - User Manager for UID 1001...',
    at(lt[6])+'(systemd)[844]: pam_unix(systemd-user:session): session opened for user '+g+'(uid=1001) by '+g+'(uid=0)'].concat(U.slice(0,11),
    [at(lt[7])+'systemd[1]: Started user@1001.service - User Manager for UID 1001.'],U.slice(11),[at(lt[8])+'systemd[1]: Started session-1.scope - Session 1 of User '+g+'.']);
  if(u!=null){ /* one unit: what systemd said about it, and what it said itself (sshd's for ssh) */
    var x=unit(u),nm=x?x[0]:/\.\w+$/.test(u)?u:u+'.service';
    return S.filter(function(l){return l.indexOf(' '+nm+' ')>=0||nm==='ssh.service'&&l.indexOf(' sshd[541]: ')>=0});
  }
  return K.concat(S,L);
}

/* packages: apt as anyone but root. Each is [name, version, description, installed size in kB if known, 'auto' if installed as a dependency] */
/* every package of the server: a minimal trixie install (Debian's installer with the SSH server and the standard system utilities)
   and what the administrator added; from dpkg-query on trixie: name, version, description, installed size, auto (installed as a
   dependency), and dpkg's flags for it (see PD) */
var PKGS=[["adduser", "3.152", "add and remove users and groups", 428, 0, "mr"],
  ["apparmor", "4.1.0-1", "user-space parser utility for AppArmor", 3068, "auto", "mr"],
  ["apt", "3.0.4", "commandline package manager", 4481, 0, "msr"],
  ["apt-listchanges", "4.8", "package change history notification tool", 553, 0, "mr"],
  ["apt-utils", "3.0.4", "package management related utility programs", 1087, 0, "m"],
  ["base-files", "13.8+deb13u7", "Debian base system miscellaneous files", 500, 0, "r"],
  ["base-passwd", "3.6.7", "Debian base system master password and group files", 272, 0, "mr"],
  ["bash", "5.2.37-2+b10", "GNU Bourne Again SHell", 7196, 0, "mr"],
  ["bash-completion", "1:2.16.0-7", "programmable completion for the bash shell", 1952, 0, "mr"],
  ["bind9-dnsutils", "1:9.20.30-1~deb13u1", "Clients provided with BIND 9", 525, 0, "m"],
  ["bind9-host", "1:9.20.30-1~deb13u1", "DNS Lookup Utility", 141, 0, "m"],
  ["bind9-libs", "1:9.20.30-1~deb13u1", "Shared Libraries used by BIND 9", 3649, 0, "sa"],
  ["bsd-mailx", "8.1.2-0.20220412cvs-1.1", "simple mail user agent", 169, "auto", "mr"],
  ["bsdextrautils", "2.41.5-0+deb13u1", "extra utilities from 4.4BSD-Lite", 339, "auto", "m"],
  ["bsdutils", "1:2.41.5-0+deb13u1", "basic utilities from 4.4BSD-Lite", 401, 0, "m"],
  ["busybox", "1:1.37.0-6+b9", "Tiny utilities for small and embedded systems", 875, "auto", "m"],
  ["bzip2", "1.0.8-6", "high-quality block-sorting file compressor - utilities", 113, 0, "m"],
  ["ca-certificates", "20250419+deb13u1", "Common CA certificates", 387, 0, "mr"],
  ["cmatrix", "2.0-6", "simulates the display from \"The Matrix\"", 75, 0, "m"],
  ["console-setup", "1.242~deb13u1", "console font and keymap setup program", 411, 0, "mr"],
  ["console-setup-linux", "1.242~deb13u1", "Linux specific part of console-setup", 7283, "auto", "r"],
  ["coreutils", "9.7-3", "GNU core utilities", 18457, 0, "m"],
  ["cowsay", "3.03+dfsg2-8", "configurable talking cow", 92, 0, "m"],
  ["cpio", "2.15+dfsg-2", "GNU cpio -- a program to manage archives of files", 1197, 0, "m"],
  ["cron", "3.0pl1-197", "process scheduling daemon", 249, 0, "mr"],
  ["cron-daemon-common", "3.0pl1-197", "process scheduling daemon's configuration files", 56, 0, "r"],
  ["dash", "0.5.12-12", "POSIX-compliant shell", 207, 0, "mr"],
  ["dbus", "1.16.2-2", "simple interprocess messaging system (system message bus)", 154, 0, "r"],
  ["dbus-bin", "1.16.2-2", "simple interprocess messaging system (command line utilities)", 190, "auto", "m"],
  ["dbus-daemon", "1.16.2-2", "simple interprocess messaging system (reference message bus)", 352, "auto", "mr"],
  ["dbus-session-bus-common", "1.16.2-2", "simple interprocess messaging system (session bus configuration)", 80, "auto"],
  ["dbus-system-bus-common", "1.16.2-2", "simple interprocess messaging system (system bus configuration)", 91, "auto"],
  ["dbus-user-session", "1.16.2-2", "simple interprocess messaging system (systemd --user integration)", 84, "auto", "r"],
  ["debconf", "1.5.91", "Debian configuration management system", 497, 0, "mr"],
  ["debconf-i18n", "1.5.91", "full internationalization support for debconf", 842, 0, "m"],
  ["debian-archive-keyring", "2025.1", "OpenPGP archive certificates of the Debian archive", 302, 0, "r"],
  ["debian-faq", "12.2", "Debian Frequently Asked Questions", 798],
  ["debianutils", "5.23.2", "Miscellaneous utilities specific to Debian", 225, 0, "mr"],
  ["dhcpcd-base", "1:10.1.0-11+deb13u4", "DHCPv4 and DHCPv6 dual-stack client (binaries and exit hooks)", 495, 0, "msr"],
  ["diffutils", "1:3.10-4", "File comparison utilities", 1768, 0, "m"],
  ["discover", "2.1.2-10.1", "hardware identification system", 81, 0, "mr"],
  ["discover-data", "2.2013.01.13+nmu1", "Data lists for Discover hardware detection system", 4270, "auto"],
  ["distro-info-data", "0.66+deb13u2", "information about the distributions' releases (data files)", 19, "auto"],
  ["dmidecode", "3.6-2", "SMBIOS/DMI table decoder", 229, 0, "m"],
  ["dmsetup", "2:1.02.205-2", "Linux Kernel Device Mapper userspace library", 243, "auto", "m"],
  ["doc-debian", "11.3+nmu1", "Debian Project documentation and other documents", 187],
  ["dpkg", "1.22.22", "Debian package management system", 6587, 0, "mr"],
  ["dracut-install", "106-6", "dracut is an event driven initramfs infrastructure (dracut-install)", 100, "auto"],
  ["e2fsprogs", "1.47.2-3+b12", "ext2/ext3/ext4 file system utilities", 1537, 0, "mr"],
  ["e2fsprogs-l10n", "1.47.2-3", "ext2/ext3/ext4 file system utilities - translations", 3467, "auto"],
  ["efibootmgr", "18-2", "Interact with the EFI Boot Manager", 93, "auto", "m"],
  ["exim4-base", "4.98.2-1+deb13u5", "support files for all Exim MTA (v4) packages", 1731, "auto", "mr"],
  ["exim4-config", "4.98.2-1+deb13u5", "configuration for the Exim MTA (v4)", 908, "auto", "mr"],
  ["exim4-daemon-light", "4.98.2-1+deb13u5", "lightweight Exim MTA (v4) daemon", 1614, "auto", "mr"],
  ["fastfetch", "2.40.4+dfsg-1", "neofetch-like tool for fetching system information", 1805, 0, "m"],
  ["fdisk", "2.41.5-0+deb13u1", "collection of partitioning utilities", 529, 0, "m"],
  ["file", "1:5.46-5", "Recognize the type of data in a file using \"magic\" numbers", 79, 0, "m"],
  ["findutils", "4.10.0-3", "utilities for finding files--find, xargs", 2160, 0, "m"],
  ["fortune-mod", "1:1.99.1-9", "provides fortune cookies on demand", 113, 0, "m"],
  ["fortunes-min", "1:1.99.1-9", "Data files containing selected fortune cookies", 137, "auto"],
  ["frotz", "2.55+dfsg-2", "interpreter of Z-code story-files", 316, 0, "m"],
  ["gcc-14-base", "14.2.0-19", "GCC, the GNU Compiler Collection (base package)", 112, 0, "a"],
  ["gettext-base", "0.23.1-2", "GNU Internationalization utilities for the base system", 740, 0, "m"],
  ["gir1.2-girepository-2.0", "1.84.0-1", "Introspection data for GIRepository library", 106, "auto", "a"],
  ["gir1.2-glib-2.0", "2.84.4-3~deb13u5", "Introspection data for GLib, GObject, Gio and GModule", 779, "auto", "a"],
  ["grep", "3.11-4", "GNU grep, egrep and fgrep", 1266, 0, "m"],
  ["groff-base", "1.23.0-9", "GNU troff text-formatting system (base system components)", 4184, 0, "mr"],
  ["grub-common", "2.12-9+deb13u2", "GRand Unified Bootloader (common files)", 17639, "auto", "mr"],
  ["grub-efi-amd64", "2.12-9+deb13u2", "GRand Unified Bootloader, version 2 (EFI-AMD64 version)", 186, 0, "r"],
  ["grub-efi-amd64-bin", "2.12-9+deb13u2", "GRand Unified Bootloader, version 2 (EFI-AMD64 modules)", 3304, "auto", "r"],
  ["grub-efi-amd64-signed", "1+2.12+9+deb13u2", "GRand Unified Bootloader, version 2 (amd64 UEFI signed by Debian)", 9492],
  ["grub-efi-amd64-unsigned", "2.12-9+deb13u2", "GRand Unified Bootloader, version 2 (EFI-AMD64 images)", 9487, "auto"],
  ["grub2-common", "2.12-9+deb13u2", "GRand Unified Bootloader (common files for version 2)", 1404, "auto", "mr"],
  ["gzip", "1.13-1+deb13u1", "GNU compression utilities", 256, 0, "m"],
  ["hostname", "3.25", "utility to set/show the host name or domain name", 50, 0, "m"],
  ["ifupdown", "0.8.44+deb13u1", "high level tools to configure network interfaces", 200, 0, "mr"],
  ["inetutils-telnet", "2:2.6-3+deb13u3", "telnet client", 279, 0, "m"],
  ["init", "1.69~deb13u1", "metapackage ensuring an init system is installed", 17],
  ["init-system-helpers", "1.69~deb13u1", "helper tools for all init systems", 133, 0, "m"],
  ["initramfs-tools", "0.148.4", "generic modular initramfs generator (automation)", 52, 0, "mr"],
  ["initramfs-tools-bin", "0.148.4", "generic modular initramfs generator (binary tools)", 44, "auto", "m"],
  ["initramfs-tools-core", "0.148.4", "generic modular initramfs generator (core tools)", 166, "auto", "mr"],
  ["installation-report", "2.97", "system installation report", 34, 0, "mr"],
  ["iproute2", "6.15.0-1", "networking and traffic control tools", 3774, 0, "mr"],
  ["iputils-ping", "3:20240905-3", "Tools to test the reachability of network hosts", 187, 0, "m"],
  ["iso-codes", "4.18.0-1", "ISO language, territory, currency, script codes and their translations", 23094, "auto"],
  ["kbd", "2.7.1-2", "Linux console font and keytable utilities", 1874, "auto", "m"],
  ["keyboard-configuration", "1.242~deb13u1", "system-wide keyboard preferences", 2861, 0, "mr"],
  ["klibc-utils", "2.0.14-1", "small utilities built with klibc for early boot", 479, "auto"],
  ["kmod", "34.2-2", "tools for managing Linux kernel modules", 255, 0, "mr"],
  ["krb5-locales", "1.21.3-5+deb13u1", "internationalization support for MIT Kerberos", 584, "auto"],
  ["laptop-detect", "0.16+nmu1", "system chassis type checker", 18, "auto", "m"],
  ["less", "668-1", "pager program similar to more", 376, 0, "m"],
  ["libacl1", "2.3.2-2+b1", "access control list - shared library", 74, 0, "sa"],
  ["libao-common", "1.2.2+20180113-1.2", "Cross Platform Audio Output Library (Common files)", 23, "auto", "mr"],
  ["libao4", "1.2.2+20180113-1.2", "Cross Platform Audio Output Library", 150, "auto", "sa"],
  ["libapparmor1", "4.1.0-1", "changehat AppArmor library", 115, "auto", "sa"],
  ["libapt-pkg7.0", "3.0.4", "package management runtime library", 3856, 0, "sa"],
  ["libatomic1", "14.2.0-19", "support library providing __atomic built-in functions", 45, "auto", "sa"],
  ["libattr1", "1:2.5.2-3", "extended attribute handling - shared library", 60, 0, "sar"],
  ["libaudit-common", "1:4.0.2-2+deb13u1", "Dynamic library for security auditing - common files", 25, 0, "mr"],
  ["libaudit1", "1:4.0.2-2+deb13u1", "Dynamic library for security auditing", 198, 0, "sa"],
  ["libblkid1", "2.41.5-0+deb13u1", "block device ID library", 453, 0, "sa"],
  ["libbpf1", "1:1.5.0-3", "eBPF helper library (shared library)", 452, "auto", "sa"],
  ["libbrotli1", "1.1.0-2+deb13u1", "library implementing brotli encoder and decoder (shared libraries)", 865, "auto", "sa"],
  ["libbsd0", "0.12.2-2", "utility functions from BSD systems - shared library", 214, 0, "sa"],
  ["libbz2-1.0", "1.0.8-6", "high-quality block-sorting file compressor library - runtime", 96, 0, "sa"],
  ["libc-bin", "2.41-12+deb13u4", "GNU C Library: Binaries", 2122, 0, "mr"],
  ["libc-l10n", "2.41-12+deb13u4", "GNU C Library: localization files", 4739],
  ["libc6", "2.41-12+deb13u4", "GNU C Library: Shared libraries", 13226, 0, "sar"],
  ["libcap-ng0", "0.8.5-4+b1", "alternate POSIX capabilities library", 66, 0, "sa"],
  ["libcap2", "1:2.75-10+deb13u1+b3", "POSIX 1003.1e capabilities (library)", 92, 0, "sa"],
  ["libcap2-bin", "1:2.75-10+deb13u1+b3", "POSIX 1003.1e capabilities (utilities)", 132, 0, "m"],
  ["libcbor0.10", "0.10.2-2", "library for parsing and generating CBOR (RFC 7049)", 94, "auto", "sa"],
  ["libcom-err2", "1.47.2-3+b12", "common error description library", 64, "auto", "sa"],
  ["libcrypt1", "1:4.4.38-1", "libcrypt shared library", 234, 0, "sa"],
  ["libcryptsetup12", "2:2.7.5-2", "disk encryption support - shared library", 652, "auto", "sa"],
  ["libdb5.3t64", "5.3.28+dfsg2-9", "Berkeley v5.3 Database Libraries [runtime]", 1854, 0, "sa"],
  ["libdbus-1-3", "1.16.2-2", "simple interprocess messaging system (library)", 445, "auto", "sa"],
  ["libdebconfclient0", "0.280", "Debian Configuration Management System (C-implementation library)", 38, 0, "sa"],
  ["libdevmapper1.02.1", "2:1.02.205-2", "Linux Kernel Device Mapper userspace library", 481, "auto", "sa"],
  ["libdiscover2", "2.1.2-10.1", "hardware identification library", 246, "auto", "msr"],
  ["libedit2", "3.1-20250104-1", "BSD editline and history libraries", 262, "auto", "msa"],
  ["libefiboot1t64", "38-3.1+b1", "Library to manage UEFI variables", 138, "auto", "sa"],
  ["libefivar1t64", "38-3.1+b1", "Library to manage UEFI variables", 227, "auto", "sa"],
  ["libelf1t64", "0.192-4", "library to read and write ELF files", 1228, "auto", "sa"],
  ["libevent-2.1-7t64", "2.1.13-stable-1~deb13u1", "Asynchronous event notification library", 443, "auto", "sa"],
  ["libexpat1", "2.9.0-1~deb13u1", "XML parsing C library - runtime library", 427, "auto", "sa"],
  ["libext2fs2t64", "1.47.2-3+b12", "ext2/ext3/ext4 file system libraries", 557, "auto", "sar"],
  ["libfdisk1", "2.41.5-0+deb13u1", "fdisk partitioning library", 588, "auto", "sa"],
  ["libffi8", "3.4.8-2", "Foreign Function Interface library runtime", 72, "auto", "sa"],
  ["libfido2-1", "1.15.0-1+b1", "library for generating and verifying FIDO 2.0 objects", 250, "auto", "sa"],
  ["libfile-fcntllock-perl", "0.22-4+b4", "Perl module for file locking with fcntl(2)", 130, "auto", "ms"],
  ["libflac14", "1.5.0+ds-2", "Free Lossless Audio Codec - runtime C library", 479, "auto", "sa"],
  ["libfreetype6", "2.13.3+dfsg-1+deb13u1", "FreeType 2 font engine, shared library files", 963, "auto", "sa"],
  ["libfribidi0", "1.0.16-1", "Free Implementation of the Unicode BiDi algorithm", 146, "auto", "sa"],
  ["libfstrm0", "0.6.1-1+b3", "Frame Streams (fstrm) library", 71, "auto", "sa"],
  ["libfuse3-4", "3.17.2-3", "Filesystem in Userspace (library) (3.x version)", 325, "auto", "sa"],
  ["libgcc-s1", "14.2.0-19", "GCC support library", 197, 0, "sa"],
  ["libgdbm-compat4t64", "1.24-2", "GNU dbm database routines (legacy support runtime version) ", 75, "auto", "sa"],
  ["libgdbm6t64", "1.24-2", "GNU dbm database routines (runtime version) ", 138, "auto", "sa"],
  ["libgirepository-1.0-1", "1.84.0-1", "Library for handling GObject introspection data (runtime library)", 322, "auto", "sa"],
  ["libglib2.0-0t64", "2.84.4-3~deb13u5", "GLib library of C routines", 4449, "auto", "sar"],
  ["libglib2.0-data", "2.84.4-3~deb13u5", "Common files for GLib library", 9832, "auto"],
  ["libgmp10", "2:6.3.0+dfsg-3", "Multiprecision arithmetic library", 882, 0, "sa"],
  ["libgnutls-dane0t64", "3.8.9-3+deb13u4", "GNU TLS library - DANE security support", 546, "auto", "sa"],
  ["libgnutls30t64", "3.8.9-3+deb13u4", "GNU TLS library - main runtime library", 3504, "auto", "sa"],
  ["libgpm2", "1.20.7-11+b2", "General Purpose Mouse - shared library", 45, "auto", "sa"],
  ["libgssapi-krb5-2", "1.21.3-5+deb13u1", "MIT Kerberos runtime libraries - krb5 GSS-API Mechanism", 434, "auto", "sar"],
  ["libhogweed6t64", "3.10.1-1", "low level cryptographic library (public-key cryptos)", 483, 0, "sa"],
  ["libidn12", "1.43-1", "GNU Libidn library, implementation of IETF IDN specifications", 233, "auto", "sa"],
  ["libidn2-0", "2.3.8-2", "Internationalized domain names (IDNA2008/TR46) library", 446, "auto", "sa"],
  ["libjansson4", "2.14-2+b3", "C library for encoding, decoding and manipulating JSON data", 100, "auto", "sa"],
  ["libjemalloc2", "5.3.0-3", "general-purpose scalable concurrent malloc(3) implementation", 876, "auto", "sa"],
  ["libjson-c5", "0.18+ds-1", "JSON manipulation library - shared library", 112, "auto", "sa"],
  ["libk5crypto3", "1.21.3-5+deb13u1", "MIT Kerberos runtime libraries - Crypto Library", 266, "auto", "sa"],
  ["libkeyutils1", "1.6.3-6", "Linux Key Management Utilities (library)", 41, "auto", "sa"],
  ["libklibc", "2.0.14-1", "minimal libc subset for use with initramfs", 98, "auto", "sa"],
  ["libkmod2", "34.2-2", "libkmod shared library", 144, "auto", "sa"],
  ["libkrb5-3", "1.21.3-5+deb13u1", "MIT Kerberos runtime libraries", 1074, "auto", "sa"],
  ["libkrb5support0", "1.21.3-5+deb13u1", "MIT Kerberos runtime libraries - Support library", 137, "auto", "sa"],
  ["liblastlog2-2", "2.41.5-0+deb13u1", "lastlog2 database shared library", 75, 0, "sa"],
  ["liblmdb0", "0.9.31-1+b2", "Lightning Memory-Mapped Database shared library", 104, "auto", "sa"],
  ["liblocale-gettext-perl", "1.07-7+b1", "module using libc functions for internationalization in Perl", 53, 0, "ms"],
  ["liblockfile-bin", "1.17-2", "support binaries for and cli utilities based on liblockfile", 47, 0, "m"],
  ["liblockfile1", "1.17-2", "NFS-safe locking library", 39, 0, "sa"],
  ["liblsof0", "4.99.4+dfsg-2", "utility to list open files (shared library)", 229, "auto", "s"],
  ["liblz4-1", "1.10.0-4", "Fast LZ compression algorithm library - runtime", 173, 0, "sa"],
  ["liblzma5", "5.8.1-1+deb13u2", "XZ-format compression library", 435, 0, "sa"],
  ["libmagic-mgc", "1:5.46-5", "File type determination library using \"magic\" numbers (compiled magic file)", 10154, "auto"],
  ["libmagic1t64", "1:5.46-5", "Recognize the type of data in a file using \"magic\" numbers - library", 244, "auto", "msar"],
  ["libmaxminddb0", "1.12.2-1", "IP geolocation database library", 57, "auto", "sa"],
  ["libmd0", "1.1.0-2+b1", "message digest functions from BSD systems - shared library", 94, 0, "sa"],
  ["libmnl0", "1.0.5-3", "minimalistic Netlink communication library", 45, "auto", "sa"],
  ["libmodplug1", "1:0.8.9.0-3+b2", "shared libraries for mod music based on ModPlug", 373, "auto", "sa"],
  ["libmount1", "2.41.5-0+deb13u1", "device mounting library", 565, 0, "sa"],
  ["libmp3lame0", "3.100-6+b3", "MP3 encoding library", 548, "auto", "sa"],
  ["libmpg123-0t64", "1.32.10-1+deb13u1", "MPEG layer 1/2/3 audio decoder (shared library)", 397, "auto", "sa"],
  ["libncurses6", "6.5+20250216-2", "shared libraries for terminal handling", 342, "auto", "sa"],
  ["libncursesw6", "6.5+20250216-2", "shared libraries for terminal handling (wide character support)", 419, "auto", "sa"],
  ["libnettle8t64", "3.10.1-1", "low level cryptographic library (symmetric and one-way cryptos)", 560, 0, "sa"],
  ["libnewt0.52", "0.52.25-1", "Not Erik's Windowing Toolkit - text mode windowing with slang", 365, "auto", "sa"],
  ["libnftables1", "1.1.3-1", "Netfilter nftables high level userspace API library", 1054, "auto", "msa"],
  ["libnftnl11", "1.2.9-1", "Netfilter nftables userspace API library", 244, "auto", "sa"],
  ["libnghttp2-14", "1.64.0-1.1+deb13u1", "library implementing HTTP/2 protocol (shared library)", 229, "auto", "sa"],
  ["libnsl2", "1.3.0-3+b3", "Public client interface for NIS(YP) and NIS+", 132, "auto", "sa"],
  ["libnss-systemd", "257.13-1~deb13u1", "nss module providing dynamic user and group name resolution", 495, 0, "msar"],
  ["libogg0", "1.3.5-3+b2", "Ogg bitstream library", 62, "auto", "sa"],
  ["libopus0", "1.5.2-2", "Opus codec runtime library", 3494, "auto", "sa"],
  ["libp11-kit0", "0.25.5-3", "library for loading and coordinating access to PKCS#11 modules - runtime", 1882, "auto", "sa"],
  ["libpam-cap", "1:2.75-10+deb13u1+b3", "POSIX 1003.1e capabilities (PAM module)", 54, "auto", "msar"],
  ["libpam-modules", "1.7.0-5", "Pluggable Authentication Modules for PAM", 923, 0, "sar"],
  ["libpam-modules-bin", "1.7.0-5", "Pluggable Authentication Modules for PAM - helper binaries", 206, 0, "r"],
  ["libpam-runtime", "1.7.0-5", "Runtime support for the PAM library", 1028, 0, "mr"],
  ["libpam-systemd", "257.13-1~deb13u1", "system and service manager - PAM module", 700, 0, "msa"],
  ["libpam-wtmpdb", "0.73.0-3+deb13u1", "wtmp database PAM module", 40, "auto", "msa"],
  ["libpam0g", "1.7.0-5", "Pluggable Authentication Modules library", 194, 0, "sar"],
  ["libpci3", "1:3.13.0-2", "PCI utilities (shared library)", 143, "auto", "sa"],
  ["libpcre2-8-0", "10.46-1~deb13u3", "New Perl Compatible Regular Expression Library- 8 bit runtime files", 774, 0, "sa"],
  ["libperl5.40", "5.40.1-6+deb13u1", "shared Perl library", 29322, "auto", "msa"],
  ["libpipeline1", "1.5.8-1", "Unix process pipeline manipulation library", 101, "auto", "sa"],
  ["libpng16-16t64", "1.6.48-1+deb13u6", "PNG library - runtime (version 1.6)", 444, "auto", "sa"],
  ["libpopt0", "1.19+dfsg-2", "lib for parsing cmdline parameters", 245, "auto", "sa"],
  ["libproc2-0", "2:4.0.4-9", "library for accessing process information from /proc", 237, "auto", "sa"],
  ["libprotobuf-c1", "1.5.1-1", "Protocol Buffers C shared library (protobuf-c)", 62, "auto", "sa"],
  ["libpsl5t64", "0.21.2-1.1+b1", "Library for Public Suffix List (shared libraries)", 100, "auto", "sa"],
  ["libpython3-stdlib", "3.13.5-1", "interactive high-level object-oriented language (default python3 version)", 28, "auto", "a"],
  ["libpython3.13-minimal", "3.13.5-2+deb13u5", "Minimal subset of the Python language (version 3.13)", 5452, "auto", "sar"],
  ["libpython3.13-stdlib", "3.13.5-2+deb13u5", "Interactive high-level object-oriented language (standard library, version 3.13)", 8898, "auto", "sa"],
  ["libreadline8t64", "8.2-6", "GNU readline and history libraries, run-time libraries", 485, "auto", "sar"],
  ["librecode3", "3.7.15-1", "Shared library on which recode is based", 1359, "auto", "sa"],
  ["libsamplerate0", "0.2.2-4+b2", "Audio sample rate conversion library", 1494, "auto", "sa"],
  ["libseccomp2", "2.6.0-2", "high level interface to Linux seccomp filter", 201, 0, "sa"],
  ["libselinux1", "3.8.1-1", "SELinux runtime shared libraries", 229, 0, "sa"],
  ["libsemanage-common", "3.8.1-1", "Common files for SELinux policy management libraries", 21, 0, "mr"],
  ["libsemanage2", "3.8.1-1", "SELinux policy management library", 313, 0, "sa"],
  ["libsepol2", "3.8.1-1", "SELinux library for manipulating binary security policies", 835, 0, "sa"],
  ["libslang2", "2.3.3-5+b2", "S-Lang programming library - runtime version", 2395, "auto", "sa"],
  ["libsmartcols1", "2.41.5-0+deb13u1", "smart column output alignment library", 377, 0, "sa"],
  ["libsndfile1", "1.2.2-2+deb13u1", "Library for reading/writing audio files", 595, "auto", "sa"],
  ["libsqlite3-0", "3.46.1-7+deb13u2", "SQLite 3 shared library", 1834, 0, "sa"],
  ["libss2", "1.47.2-3+b12", "command-line interface parsing library", 80, "auto", "sa"],
  ["libssl3t64", "3.5.7-1~deb13u3", "Secure Sockets Layer toolkit - shared libraries", 8115, 0, "sa"],
  ["libstdc++6", "14.2.0-19", "GNU Standard C++ Library v3", 3019, 0, "sa"],
  ["libsystemd-shared", "257.13-1~deb13u1", "systemd shared private library", 6825, "auto", "sa"],
  ["libsystemd0", "257.13-1~deb13u1", "systemd utility library", 1223, 0, "sa"],
  ["libtasn1-6", "4.20.0-2+deb13u1", "Manage ASN.1 structures (runtime)", 122, "auto", "sa"],
  ["libtext-charwidth-perl", "0.04-11+b4", "get display widths of characters on the terminal", 42, 0, "msa"],
  ["libtext-iconv-perl", "1.7-8+b4", "module to convert between character sets in Perl", 50, 0, "msa"],
  ["libtext-wrapi18n-perl", "0.06-10", "internationalized substitute of Text::Wrap", 26, 0, "m"],
  ["libtinfo6", "6.5+20250216-2", "shared low-level terminfo library for terminal handling", 569, 0, "sa"],
  ["libtirpc-common", "1.3.6+ds-1", "transport-independent RPC library - common files", 32, "auto", "mr"],
  ["libtirpc3t64", "1.3.6+ds-1", "transport-independent RPC library", 236, "auto", "sar"],
  ["libuchardet0", "0.0.8-1+b2", "universal charset detection library - shared library", 216, "auto", "sa"],
  ["libudev1", "257.13-1~deb13u1", "libudev shared library", 357, 0, "sa"],
  ["libunbound8", "1.26.2-0+deb13u1", "library implementing DNS resolution and validation", 1420, "auto", "sa"],
  ["libunistring5", "1.3-2", "Unicode string library for C", 2092, "auto", "sa"],
  ["liburcu8t64", "0.15.2-2", "userspace RCU (read-copy-update) library", 363, "auto", "sa"],
  ["libusb-1.0-0", "2:1.0.28-1", "userspace USB programming library", 157, "auto", "sa"],
  ["libuuid1", "2.41.5-0+deb13u1", "Universally Unique ID library", 98, 0, "sa"],
  ["libuv1t64", "1.50.0-2", "asynchronous event notification library - runtime library", 321, "auto", "sa"],
  ["libvorbis0a", "1.3.7-3", "decoder library for Vorbis General Audio Compression Codec", 208, "auto", "sa"],
  ["libvorbisenc2", "1.3.7-3", "encoder library for Vorbis General Audio Compression Codec", 698, "auto", "sa"],
  ["libwrap0", "7.6.q-36", "Wietse Venema's TCP wrappers library", 110, "auto", "msar"],
  ["libwtmpdb0", "0.73.0-3+deb13u1", "wtmp database shared library", 50, "auto", "sar"],
  ["libx11-6", "2:1.8.12-1", "X11 client-side library", 1638, "auto", "sa"],
  ["libx11-data", "2:1.8.12-1", "X11 client-side library", 1576, "auto", "m"],
  ["libxau6", "1:1.0.11-1", "X11 authorisation library", 42, "auto", "sa"],
  ["libxcb1", "1.17.0-2+b1", "X C Binding", 301, "auto", "sa"],
  ["libxdmcp6", "1:1.1.5-1", "X11 Display Manager Control Protocol library", 59, "auto", "sa"],
  ["libxext6", "2:1.3.4-1+b3", "X11 miscellaneous extension library", 129, "auto", "sa"],
  ["libxml2", "2.12.7+dfsg+really2.9.14-2.1+deb13u3", "GNOME XML library", 1916, "auto", "sa"],
  ["libxmuu1", "2:1.1.3-3+b4", "X11 miscellaneous micro-utility library", 53, "auto", "sa"],
  ["libxtables12", "1.8.11-2", "netfilter xtables library", 101, "auto", "sa"],
  ["libxxhash0", "0.8.3-2", "shared library for xxhash", 92, 0, "sa"],
  ["libyyjson0", "0.10.0+ds-1+b1", "high performance JSON library written in ANSI C", 229, "auto", "sa"],
  ["libzstd1", "1.5.7+dfsg-1", "fast lossless compression algorithm", 847, 0, "sa"],
  ["linux-base", "4.12.1", "Linux image base package", 76, "auto", "mr"],
  ["linux-image-6.12.117+deb13-amd64", "6.12.117-1", "Linux 6.12 for 64-bit PCs (signed)", 108901, "auto", "r"],
  ["linux-image-amd64", "6.12.117-1", "Linux for 64-bit PCs (meta-package)", 13, 0, "r"],
  ["linux-sysctl-defaults", "4.12.1", "default sysctl configuration for Linux", 19],
  ["locales", "2.41-12+deb13u4", "GNU C Library: National Language (locale) data [support]", 15775, 0, "mr"],
  ["login", "1:4.16.0-2+really2.41.5-0+deb13u1", "system login tools", 287, 0, "mr"],
  ["login.defs", "1:4.17.4-2", "system user management configuration", 214, 0, "mr"],
  ["logrotate", "3.22.0-1", "Log rotation utility", 151, 0, "mr"],
  ["logsave", "1.47.2-3+b12", "save the output of a command in a log file", 59, "auto", "m"],
  ["lsb-release", "12.1-1", "Linux Standard Base version reporting utility (minimal implementation)", 17, "auto", "m"],
  ["lsof", "4.99.4+dfsg-2", "utility to list open files", 492, 0, "m"],
  ["man-db", "2.13.1-1", "tools for reading manual pages", 3153, 0, "msr"],
  ["manpages", "6.9.1-1", "Manual pages about using a GNU/Linux system", 1668, 0, "m"],
  ["mawk", "1.3.4.20250131-1", "Pattern scanning and text processing language", 292, 0, "m"],
  ["media-types", "13.0.0", "List of standard media types and their usual file extension", 98, 0, "r"],
  ["mokutil", "0.7.2-1", "tools for manipulating machine owner keys", 79, "auto", "m"],
  ["mount", "2.41.5-0+deb13u1", "tools for mounting and manipulating filesystems", 497, 0, "m"],
  ["nano", "8.4-1+deb13u1", "small, friendly text editor inspired by Pico", 2839, 0, "mr"],
  ["ncurses-base", "6.5+20250216-2", "basic terminal type definitions", 389, 0, "r"],
  ["ncurses-bin", "6.5+20250216-2", "terminal-related programs and man pages", 665, 0, "m"],
  ["ncurses-term", "6.5+20250216-2", "additional terminal type definitions", 4372],
  ["netbase", "6.5", "Basic TCP/IP networking system", 35, 0, "r"],
  ["netcat-traditional", "1.10-50", "TCP/IP swiss army knife", 139, "auto", "m"],
  ["nethack-common", "3.6.7-1+b2", "dungeon crawl game - common files", 2323, "auto", "mr"],
  ["nethack-console", "3.6.7-1+b2", "dungeon crawl game - text-based interface", 2821, 0, "mr"],
  ["nftables", "1.1.3-1", "Program to control packet filtering rules by Netfilter project", 185, 0, "mr"],
  ["openssh-client", "1:10.0p1-7+deb13u4", "secure shell (SSH) client, for secure access to remote machines", 5011, 0, "mr"],
  ["openssh-server", "1:10.0p1-7+deb13u4", "secure shell (SSH) server, for secure access from remote machines", 3429, 0, "mr"],
  ["openssh-sftp-server", "1:10.0p1-7+deb13u4", "secure shell (SSH) sftp server module, for SFTP access from remote machines", 173, "auto", "m"],
  ["openssl", "3.5.7-1~deb13u3", "Secure Sockets Layer toolkit - cryptographic utility", 2510, "auto", "mr"],
  ["openssl-provider-legacy", "3.5.7-1~deb13u3", "Secure Sockets Layer toolkit - cryptographic utility", 424, 0, "s"],
  ["os-prober", "1.83", "utility to detect other OSes on a set of drives", 98, "auto"],
  ["passwd", "1:4.17.4-2", "change and administer password and group data", 4758, 0, "mr"],
  ["pci.ids", "0.0~2025.06.09-1", "PCI ID Repository", 1509, "auto"],
  ["pciutils", "1:3.13.0-2", "PCI utilities", 266, 0, "mr"],
  ["perl", "5.40.1-6+deb13u1", "Larry Wall's Practical Extraction and Report Language", 841, 0, "mr"],
  ["perl-base", "5.40.1-6+deb13u1", "minimal Perl system", 7815, 0, "ms"],
  ["perl-modules-5.40", "5.40.1-6+deb13u1", "Core Perl modules", 19993, "auto"],
  ["procps", "2:4.0.4-9", "/proc file system utilities", 2395, 0, "mr"],
  ["psmisc", "23.7-2", "utilities that use the proc file system", 950, "auto", "m"],
  ["publicsuffix", "20250328.1952-0.1", "accurate, machine-readable list of domain name suffixes", 570, "auto"],
  ["python-apt-common", "3.0.0", "Python interface to libapt-pkg (locales)", 532, "auto"],
  ["python3", "3.13.5-1", "interactive high-level object-oriented language (default python3 version)", 83, "auto", "mr"],
  ["python3-apt", "3.0.0", "Python 3 interface to libapt-pkg", 698, "auto", "s"],
  ["python3-certifi", "2025.1.31+ds-1", "root certificates for validating SSL certs and verifying TLS hosts (python3)", 41, "auto"],
  ["python3-chardet", "5.2.0+dfsg-2", "Universal Character Encoding Detector (Python3)", 1141, "auto", "m"],
  ["python3-charset-normalizer", "3.4.2-1", "charset, encoding and language detection (Python 3)", 495, "auto", "s"],
  ["python3-dbus", "1.4.0-1", "simple interprocess messaging system (Python 3 interface)", 415, "auto", "s"],
  ["python3-debconf", "1.5.91", "interact with debconf from Python 3", 19, "auto"],
  ["python3-debian", "1.0.1", "Python 3 modules to work with Debian-related data formats", 608, "auto"],
  ["python3-debianbts", "4.1.1", "Python interface to Debian's Bug Tracking System", 54, "auto"],
  ["python3-distro-info", "1.13", "information about distributions' releases (Python 3 module)", 42, "auto"],
  ["python3-gi", "3.50.0-4+b1", "Python 3 bindings for gobject-introspection libraries", 780, "auto", "s"],
  ["python3-idna", "3.10-1+deb13u1", "Python IDNA2008 (RFC 5891) handling (Python 3)", 373, "auto"],
  ["python3-minimal", "3.13.5-1", "minimal subset of the Python language (default python3 version)", 112, "auto", "m"],
  ["python3-reportbug", "13.2.0", "Python modules for interacting with bug tracking systems", 374, "auto"],
  ["python3-requests", "2.32.3+dfsg-5+deb13u1", "elegant and simple HTTP library for Python3, built for human beings", 241, "auto"],
  ["python3-urllib3", "2.3.0-3+deb13u2", "HTTP library with thread-safe connection pooling for Python3", 471, "auto"],
  ["python3.13", "3.13.5-2+deb13u5", "Interactive high-level object-oriented language (version 3.13)", 830, "auto", "m"],
  ["python3.13-minimal", "3.13.5-2+deb13u5", "Minimal subset of the Python language (version 3.13)", 6768, "auto", "mr"],
  ["readline-common", "8.2-6", "GNU readline and history libraries, common files", 89, "auto", "mr"],
  ["reportbug", "13.2.0", "reports bugs in the Debian distribution", 191, 0, "mr"],
  ["runit-helper", "2.16.4", "dh-runit implementation detail", 21, "auto"],
  ["sed", "4.9-2+deb13u1", "GNU stream editor for filtering/transforming text", 991, 0, "m"],
  ["sensible-utils", "0.0.25", "Utilities for sensible alternative selection", 63, 0, "m"],
  ["shared-mime-info", "2.4-5+b2", "FreeDesktop.org shared MIME database and spec", 5143, "auto", "mr"],
  ["shim-helpers-amd64-signed", "1+16.1+2~deb13u1", "boot loader to chain-load signed boot loaders (signed by Debian)", 987, "auto", "r"],
  ["shim-signed", "1.51~1+deb13u1+16.1-2~deb13u1", "Secure Boot chain-loading bootloader (Microsoft-signed binary)", 1043, 0, "ar"],
  ["shim-signed-common", "1.51~1+deb13u1+16.1-2~deb13u1", "Secure Boot chain-loading bootloader (common helper scripts)", 56, "auto", "r"],
  ["shim-unsigned", "16.1-2~deb13u1", "boot loader to chain-load signed boot loaders under Secure Boot", 1993, "auto", "a"],
  ["sl", "5.02-1+b1", "Correct you if you type `sl' by mistake", 60, 0, "m"],
  ["sqv", "1.3.0-3+b2", "OpenPGP signature verification program from Sequoia", 1855, 0, "m"],
  ["sudo", "1.9.16p2-3+deb13u2", "Provide limited super user privileges to specific users", 6705, 0, "mr"],
  ["systemd", "257.13-1~deb13u1", "system and service manager", 9944, 0, "mr"],
  ["systemd-cryptsetup", "257.13-1~deb13u1", "Provides cryptsetup, integritysetup and veritysetup utilities", 498, "auto", "ms"],
  ["systemd-sysv", "257.13-1~deb13u1", "system and service manager - SysV compatibility symlinks", 97, 0, "m"],
  ["systemd-timesyncd", "257.13-1~deb13u1", "minimalistic service to synchronize local time with NTP servers", 203, 0, "mr"],
  ["sysvinit-utils", "3.14-4", "System-V-like utilities", 104, 0, "m"],
  ["tar", "1.35+dfsg-3.1", "GNU version of the tar archiving utility", 3085, 0, "m"],
  ["task-ssh-server", "3.81", "SSH server", 6],
  ["tasksel", "3.81", "tool for selecting tasks for installation on Debian systems", 348, 0, "mr"],
  ["tasksel-data", "3.81", "official tasks used for installation of Debian systems", 211, "auto"],
  ["traceroute", "1:2.1.6-1", "Traces the route taken by packets over an IPv4/IPv6 network", 160, 0, "m"],
  ["tzdata", "2026f-0+deb13u1", "time zone and daylight-saving time data", 1360, 0, "r"],
  ["ucf", "3.0052", "Update Configuration File(s): preserve user changes to config files", 148, "auto", "mr"],
  ["udev", "257.13-1~deb13u1", "/dev/ and hotplug management daemon", 10236, 0, "mr"],
  ["unattended-upgrades", "2.12", "automatic installation of security upgrades", 317, 0, "mr"],
  ["util-linux", "2.41.5-0+deb13u1", "miscellaneous system utilities", 4986, 0, "mr"],
  ["util-linux-extra", "2.41.5-0+deb13u1", "interactive login tools", 1402, 0, "mr"],
  ["vim-common", "2:9.1.1230-2+deb13u2", "Vi IMproved - Common files", 1864, 0, "mr"],
  ["vim-tiny", "2:9.1.1230-2+deb13u2", "Vi IMproved - enhanced vi editor - compact version", 1831, 0, "r"],
  ["wamerican", "2020.12.07-4", "American English dictionary words for /usr/share/dict", 998, 0, "mr"],
  ["wget", "1.25.0-2", "retrieves files from the web", 3784, 0, "mr"],
  ["whiptail", "0.52.25-1", "Displays user-friendly dialog boxes from shell scripts", 61, "auto", "m"],
  ["wtmpdb", "0.73.0-3+deb13u1", "utility to display login/logout/reboot information", 74, 0, "mr"],
  ["xauth", "1:1.1.2-1.1", "X authentication utility", 81, "auto", "m"],
  ["xdg-user-dirs", "0.18-2", "tool to manage well known user directories", 375, "auto", "mr"],
  ["xkb-data", "2.42-1", "X Keyboard Extension (XKB) configuration data", 6911, "auto", "m"],
  ["xxd", "2:9.1.1230-2+deb13u2", "tool to make (or reverse) a hex dump", 154, "auto", "m"],
  ["xz-utils", "5.8.1-1+deb13u2", "XZ-format compression utilities", 1424, 0, "m"],
  ["zlib1g", "1:1.3.dfsg+really1.3.1-1+b1", "compression library - runtime", 173, 0, "sa"],
  ["zstd", "1.5.7+dfsg-1", "fast lossless compression algorithm -- CLI tool", 2320, "auto", "m"]];
PKGS.sort(function(x,y){return x[0]<y[0]?-1:x[0]>y[0]?1:0}); /* dpkg and apt list by name */
D.pkgList=PKGS; /* for apt-mark (sysargs.js) */
var AVAIL=[['bsdgames','2.17-35','collection of classic textual unix games'],['cowsay-off','3.03+dfsg2-8','configurable talking cow (offensive cows)'],['curl','8.14.1-2+deb13u7','command line tool for transferring data with URL syntax'],
  ['fortunes','1:1.99.1-9','Data files containing fortune cookies'],['git','1:2.47.3-0+deb13u1','fast, scalable, distributed revision control system'],['htop','3.4.1-5','interactive processes viewer'],
  ['nginx','1.26.3-3+deb13u11','small, powerful, scalable web/proxy server'],['tmux','3.5a-3','terminal multiplexer'],['vim','2:9.1.1230-2+deb13u2','Vi IMproved - enhanced vi editor']];
function entry(p){var i=installed(p);return p[0]+'/stable'+(i?',now ':' ')+p[1]+' '+(ALL.test(p[0])?'all':'amd64')+(residual(p,i)?' [residual-config]':!i?'':p[4]?' [installed,automatic]':' [installed]')} /* a package's line in apt list and apt search */
var BYNAME=new Map(),KNOWN=new Set(PKGS); /* the lists do not change: each package by its name (the first of that name), and the ones this machine has */
PKGS.concat(AVAIL).forEach(function(p){if(!BYNAME.has(p[0]))BYNAME.set(p[0],p)});
function pkg(n){return BYNAME.get(n)}
var ESSENTIAL=/^(base-files|base-passwd|bash|bsdutils|coreutils|dash|debianutils|diffutils|dpkg|findutils|grep|gzip|hostname|init-system-helpers|libc-bin|ncurses-base|ncurses-bin|perl-base|sed|sysvinit-utils|tar|util-linux)$/; /* Essential: yes */
/* What is installed is kept in the file tree, as dpkg keeps it: /var/lib/dpkg/info/NAME.list while the package is there, and
   NAME.postrm while what it leaves behind after a remove is (dpkg -l's rc), so what root removes stays removed after a reload,
   as root's other changes to the files do. PD, from trixie's apt and dpkg (apt-get -s, dpkg -L, apt-cache show, and a real
   remove and purge of each): [flags: m it has manual pages, s shared libraries, a Multi-Arch: same, r it leaves its configuration;
   its files; what goes with it (what depends on it); what it leaves unneeded (installed as a dependency); its pool folder; its .deb's size] */
var PD={},DEPS={}; /* filled from dpkg.js, which apt and dpkg load before they start */

var INFO='/var/lib/dpkg/info/',DB0=29730; /* the files dpkg knows of, with everything here installed */
/* the program files each package brings that this terminal has, and the commands they are; vi, view, ex and nethack are alternatives */
var BINS={"adduser": ["/usr/sbin/adduser", "/usr/sbin/deluser", "/usr/sbin/addgroup", "/usr/sbin/delgroup"], "apparmor": ["/usr/bin/aa-enabled", "/usr/bin/aa-exec", "/usr/bin/aa-features-abi", "/usr/sbin/aa-load", "/usr/sbin/aa-remove-unknown", "/usr/sbin/aa-status", "/usr/sbin/aa-teardown", "/usr/sbin/apparmor_parser", "/usr/sbin/apparmor_status"], "apt": ["/usr/bin/apt", "/usr/bin/apt-cache", "/usr/bin/apt-cdrom", "/usr/bin/apt-config", "/usr/bin/apt-get", "/usr/bin/apt-mark"], "apt-listchanges": ["/usr/bin/apt-listchanges"], "apt-utils": ["/usr/bin/apt-ftparchive", "/usr/bin/apt-sortpkgs", "/usr/bin/apt-extracttemplates"], "base-passwd": ["/usr/sbin/update-passwd"], "bash": ["/usr/bin/bash", "/usr/bin/bashbug", "/usr/bin/clear_console", "/usr/bin/rbash"], "bash-completion": ["/usr/bin/dh_bash-completion"], "bind9-dnsutils": ["/usr/bin/delv", "/usr/bin/dig", "/usr/bin/dnstap-read", "/usr/bin/mdig", "/usr/bin/nslookup", "/usr/bin/nsupdate"], "bind9-host": ["/usr/bin/host"], "bsd-mailx": ["/usr/bin/bsd-mailx"], "bsdextrautils": ["/usr/bin/col", "/usr/bin/colcrt", "/usr/bin/colrm", "/usr/bin/column", "/usr/bin/hexdump", "/usr/bin/look", "/usr/bin/ul", "/usr/bin/hd"], "bsdutils": ["/usr/bin/logger", "/usr/bin/renice", "/usr/bin/script", "/usr/bin/scriptlive", "/usr/bin/scriptreplay", "/usr/bin/wall"], "busybox": ["/usr/bin/busybox"], "bzip2": ["/usr/bin/bzdiff", "/usr/bin/bzexe", "/usr/bin/bzgrep", "/usr/bin/bzip2", "/usr/bin/bzip2recover", "/usr/bin/bzmore", "/usr/bin/bunzip2", "/usr/bin/bzcat", "/usr/bin/bzcmp", "/usr/bin/bzegrep", "/usr/bin/bzfgrep", "/usr/bin/bzless"], "ca-certificates": ["/usr/sbin/update-ca-certificates"], "cmatrix": ["/usr/bin/cmatrix"], "console-setup": ["/usr/bin/ckbcomp", "/usr/bin/setupcon"], "coreutils": ["/usr/bin/[", "/usr/bin/arch", "/usr/bin/b2sum", "/usr/bin/base32", "/usr/bin/base64", "/usr/bin/basename", "/usr/bin/basenc", "/usr/bin/cat", "/usr/bin/chcon", "/usr/bin/chgrp", "/usr/bin/chmod", "/usr/bin/chown", "/usr/bin/cksum", "/usr/bin/comm", "/usr/bin/cp", "/usr/bin/csplit", "/usr/bin/cut", "/usr/bin/date", "/usr/bin/dd", "/usr/bin/df", "/usr/bin/dir", "/usr/bin/dircolors", "/usr/bin/dirname", "/usr/bin/du", "/usr/bin/echo", "/usr/bin/env", "/usr/bin/expand", "/usr/bin/expr", "/usr/bin/factor", "/usr/bin/false", "/usr/bin/fmt", "/usr/bin/fold", "/usr/bin/groups", "/usr/bin/head", "/usr/bin/hostid", "/usr/bin/id", "/usr/bin/install", "/usr/bin/join", "/usr/bin/link", "/usr/bin/ln", "/usr/bin/logname", "/usr/bin/ls", "/usr/bin/md5sum", "/usr/bin/mkdir", "/usr/bin/mkfifo", "/usr/bin/mknod", "/usr/bin/mktemp", "/usr/bin/mv", "/usr/bin/nice", "/usr/bin/nl", "/usr/bin/nohup", "/usr/bin/nproc", "/usr/bin/numfmt", "/usr/bin/od", "/usr/bin/paste", "/usr/bin/pathchk", "/usr/bin/pinky", "/usr/bin/pr", "/usr/bin/printenv", "/usr/bin/printf", "/usr/bin/ptx", "/usr/bin/pwd", "/usr/bin/readlink", "/usr/bin/realpath", "/usr/bin/rm", "/usr/bin/rmdir", "/usr/bin/runcon", "/usr/bin/seq", "/usr/bin/sha1sum", "/usr/bin/sha224sum", "/usr/bin/sha256sum", "/usr/bin/sha384sum", "/usr/bin/sha512sum", "/usr/bin/shred", "/usr/bin/shuf", "/usr/bin/sleep", "/usr/bin/sort", "/usr/bin/split", "/usr/bin/stat", "/usr/bin/stdbuf", "/usr/bin/stty", "/usr/bin/sum", "/usr/bin/sync", "/usr/bin/tac", "/usr/bin/tail", "/usr/bin/tee", "/usr/bin/test", "/usr/bin/timeout", "/usr/bin/touch", "/usr/bin/tr", "/usr/bin/true", "/usr/bin/truncate", "/usr/bin/tsort", "/usr/bin/tty", "/usr/bin/uname", "/usr/bin/unexpand", "/usr/bin/uniq", "/usr/bin/unlink", "/usr/bin/users", "/usr/bin/vdir", "/usr/bin/wc", "/usr/bin/who", "/usr/bin/whoami", "/usr/bin/yes", "/usr/sbin/chroot"], "cowsay": ["/usr/games/cowsay", "/usr/games/cowthink"], "cpio": ["/usr/bin/cpio", "/usr/bin/mt-gnu"], "cron": ["/usr/bin/crontab", "/usr/sbin/cron"], "dash": ["/usr/bin/dash", "/usr/bin/sh"], "dbus-bin": ["/usr/bin/dbus-cleanup-sockets", "/usr/bin/dbus-monitor", "/usr/bin/dbus-send", "/usr/bin/dbus-update-activation-environment", "/usr/bin/dbus-uuidgen"], "dbus-daemon": ["/usr/bin/dbus-daemon", "/usr/bin/dbus-run-session"], "debconf": ["/usr/bin/debconf", "/usr/bin/debconf-apt-progress", "/usr/bin/debconf-communicate", "/usr/bin/debconf-copydb", "/usr/bin/debconf-escape", "/usr/bin/debconf-set-selections", "/usr/bin/debconf-show", "/usr/sbin/dpkg-preconfigure", "/usr/sbin/dpkg-reconfigure"], "debianutils": ["/usr/bin/ischroot", "/usr/bin/run-parts", "/usr/bin/savelog", "/usr/bin/tempfile", "/usr/bin/which.debianutils", "/usr/sbin/add-shell", "/usr/sbin/installkernel", "/usr/sbin/remove-shell", "/usr/sbin/update-shells"], "dhcpcd-base": ["/usr/sbin/dhcpcd"], "diffutils": ["/usr/bin/cmp", "/usr/bin/diff", "/usr/bin/diff3", "/usr/bin/sdiff"], "discover": ["/usr/bin/discover-config", "/usr/sbin/discover", "/usr/sbin/discover-modprobe", "/usr/sbin/discover-pkginstall"], "dmidecode": ["/usr/sbin/biosdecode", "/usr/sbin/dmidecode", "/usr/sbin/ownership", "/usr/sbin/vpddecode"], "dmsetup": ["/usr/sbin/blkdeactivate", "/usr/sbin/dmsetup", "/usr/sbin/dmstats"], "dpkg": ["/usr/bin/dpkg", "/usr/bin/dpkg-deb", "/usr/bin/dpkg-divert", "/usr/bin/dpkg-maintscript-helper", "/usr/bin/dpkg-query", "/usr/bin/dpkg-realpath", "/usr/bin/dpkg-split", "/usr/bin/dpkg-statoverride", "/usr/bin/dpkg-trigger", "/usr/bin/update-alternatives", "/usr/sbin/start-stop-daemon"], "e2fsprogs": ["/usr/bin/chattr", "/usr/bin/lsattr", "/usr/sbin/badblocks", "/usr/sbin/debugfs", "/usr/sbin/dumpe2fs", "/usr/sbin/e2freefrag", "/usr/sbin/e2fsck", "/usr/sbin/e2image", "/usr/sbin/e2scrub", "/usr/sbin/e2scrub_all", "/usr/sbin/e2undo", "/usr/sbin/e4crypt", "/usr/sbin/e4defrag", "/usr/sbin/filefrag", "/usr/sbin/mke2fs", "/usr/sbin/mklost+found", "/usr/sbin/resize2fs", "/usr/sbin/tune2fs", "/usr/sbin/e2label", "/usr/sbin/e2mmpstatus", "/usr/sbin/fsck.ext2", "/usr/sbin/fsck.ext3", "/usr/sbin/fsck.ext4", "/usr/sbin/mkfs.ext2", "/usr/sbin/mkfs.ext3", "/usr/sbin/mkfs.ext4"], "efibootmgr": ["/usr/bin/efibootdump", "/usr/bin/efibootmgr"], "exim4-base": ["/usr/bin/mailtest", "/usr/sbin/exicyclog", "/usr/sbin/exigrep", "/usr/sbin/exim_checkaccess", "/usr/sbin/exim_convert4r4", "/usr/sbin/exim_dbmbuild", "/usr/sbin/exim_dumpdb", "/usr/sbin/exim_fixdb", "/usr/sbin/exim_id_update", "/usr/sbin/exim_lock", "/usr/sbin/exim_msgdate", "/usr/sbin/exim_tidydb", "/usr/sbin/eximstats", "/usr/sbin/exinext", "/usr/sbin/exipick", "/usr/sbin/exiqgrep", "/usr/sbin/exiqsumm", "/usr/sbin/exiwhat", "/usr/sbin/syslog2eximlog"], "exim4-config": ["/usr/sbin/update-exim4.conf", "/usr/sbin/update-exim4.conf.template"], "exim4-daemon-light": ["/usr/sbin/exim4", "/usr/bin/mailq", "/usr/bin/newaliases", "/usr/sbin/exim", "/usr/sbin/rmail", "/usr/sbin/rsmtp", "/usr/sbin/runq", "/usr/sbin/sendmail"], "fastfetch": ["/usr/bin/fastfetch"], "fdisk": ["/usr/sbin/cfdisk", "/usr/sbin/fdisk", "/usr/sbin/sfdisk"], "file": ["/usr/bin/file"], "findutils": ["/usr/bin/find", "/usr/bin/xargs"], "fortune-mod": ["/usr/bin/strfile", "/usr/bin/unstr", "/usr/games/fortune"], "frotz": ["/usr/games/dfrotz", "/usr/games/frotz", "/usr/games/frotz-launcher"], "gettext-base": ["/usr/bin/envsubst", "/usr/bin/gettext", "/usr/bin/gettext.sh", "/usr/bin/ngettext"], "grep": ["/usr/bin/egrep", "/usr/bin/fgrep", "/usr/bin/grep", "/usr/bin/rgrep"], "groff-base": ["/usr/bin/eqn", "/usr/bin/groff", "/usr/bin/grog", "/usr/bin/grops", "/usr/bin/grotty", "/usr/bin/neqn", "/usr/bin/nroff", "/usr/bin/pic", "/usr/bin/preconv", "/usr/bin/soelim", "/usr/bin/tbl", "/usr/bin/troff", "/usr/bin/geqn", "/usr/bin/gpic", "/usr/bin/gtbl"], "grub-common": ["/usr/bin/grub-editenv", "/usr/bin/grub-file", "/usr/bin/grub-fstest", "/usr/bin/grub-glue-efi", "/usr/bin/grub-kbdcomp", "/usr/bin/grub-menulst2cfg", "/usr/bin/grub-mkfont", "/usr/bin/grub-mkimage", "/usr/bin/grub-mklayout", "/usr/bin/grub-mknetdir", "/usr/bin/grub-mkpasswd-pbkdf2", "/usr/bin/grub-mkrelpath", "/usr/bin/grub-mkrescue", "/usr/bin/grub-mkstandalone", "/usr/bin/grub-mount", "/usr/bin/grub-render-label", "/usr/bin/grub-script-check", "/usr/bin/grub-syslinux2cfg", "/usr/sbin/grub-macbless", "/usr/sbin/grub-mkconfig", "/usr/sbin/grub-mkdevicemap", "/usr/sbin/grub-probe"], "grub2-common": ["/usr/sbin/grub-install", "/usr/sbin/grub-reboot", "/usr/sbin/grub-set-default", "/usr/sbin/update-grub", "/usr/sbin/update-grub2"], "gzip": ["/usr/bin/gunzip", "/usr/bin/gzexe", "/usr/bin/gzip", "/usr/bin/zcat", "/usr/bin/zcmp", "/usr/bin/zdiff", "/usr/bin/zegrep", "/usr/bin/zfgrep", "/usr/bin/zforce", "/usr/bin/zgrep", "/usr/bin/zless", "/usr/bin/zmore", "/usr/bin/znew", "/usr/bin/uncompress"], "hostname": ["/usr/bin/hostname", "/usr/bin/dnsdomainname", "/usr/bin/domainname", "/usr/bin/nisdomainname", "/usr/bin/ypdomainname"], "ifupdown": ["/usr/sbin/ifup", "/usr/sbin/ifdown", "/usr/sbin/ifquery"], "inetutils-telnet": ["/usr/bin/inetutils-telnet"], "init-system-helpers": ["/usr/bin/deb-systemd-helper", "/usr/bin/deb-systemd-invoke", "/usr/sbin/invoke-rc.d", "/usr/sbin/service", "/usr/sbin/update-rc.d"], "initramfs-tools": ["/usr/sbin/update-initramfs"], "initramfs-tools-bin": ["/usr/bin/unmkinitramfs"], "initramfs-tools-core": ["/usr/bin/lsinitramfs", "/usr/sbin/mkinitramfs"], "installation-report": ["/usr/bin/report-hw"], "iproute2": ["/usr/bin/ip", "/usr/bin/lnstat", "/usr/bin/nstat", "/usr/bin/rdma", "/usr/bin/routel", "/usr/bin/ss", "/usr/sbin/arpd", "/usr/sbin/bridge", "/usr/sbin/dcb", "/usr/sbin/devlink", "/usr/sbin/genl", "/usr/sbin/rtacct", "/usr/sbin/rtmon", "/usr/sbin/tc", "/usr/sbin/tipc", "/usr/sbin/vdpa", "/usr/bin/ctstat", "/usr/bin/rtstat", "/usr/sbin/ip"], "iputils-ping": ["/usr/bin/ping", "/usr/bin/ping4", "/usr/bin/ping6"], "kbd": ["/usr/bin/chvt", "/usr/bin/codepage", "/usr/bin/deallocvt", "/usr/bin/dumpkeys", "/usr/bin/fgconsole", "/usr/bin/getkeycodes", "/usr/bin/kbd_mode", "/usr/bin/kbdinfo", "/usr/bin/loadkeys", "/usr/bin/loadunimap", "/usr/bin/mapscrn", "/usr/bin/mk_modmap", "/usr/bin/openvt", "/usr/bin/psfxtable", "/usr/bin/resizecons", "/usr/bin/screendump", "/usr/bin/setfont", "/usr/bin/setkeycodes", "/usr/bin/setleds", "/usr/bin/setlogcons", "/usr/bin/setmetamode", "/usr/bin/setvtrgb", "/usr/bin/showconsolefont", "/usr/bin/showkey", "/usr/bin/splitfont", "/usr/bin/unicode_start", "/usr/bin/unicode_stop", "/usr/sbin/kbdrate", "/usr/sbin/setvesablank", "/usr/sbin/vcstime", "/usr/bin/psfaddtable", "/usr/bin/psfgettable", "/usr/bin/psfstriptable"], "kmod": ["/usr/bin/kmod", "/usr/bin/lsmod", "/usr/sbin/depmod", "/usr/sbin/insmod", "/usr/sbin/lsmod", "/usr/sbin/modinfo", "/usr/sbin/modprobe", "/usr/sbin/rmmod"], "laptop-detect": ["/usr/bin/laptop-detect"], "less": ["/usr/bin/less", "/usr/bin/lessecho", "/usr/bin/lesskey", "/usr/bin/lesspipe", "/usr/bin/lessfile"], "libc-bin": ["/usr/bin/getconf", "/usr/bin/getent", "/usr/bin/iconv", "/usr/bin/ldd", "/usr/bin/locale", "/usr/bin/localedef", "/usr/bin/pldd", "/usr/bin/tzselect", "/usr/bin/zdump", "/usr/sbin/iconvconfig", "/usr/sbin/ldconfig", "/usr/sbin/zic", "/usr/bin/ld.so"], "libcap2-bin": ["/usr/sbin/capsh", "/usr/sbin/getcap", "/usr/sbin/getpcaps", "/usr/sbin/setcap"], "liblockfile-bin": ["/usr/bin/dotlockfile"], "libpam-modules-bin": ["/usr/sbin/faillock", "/usr/sbin/mkhomedir_helper", "/usr/sbin/pam_namespace_helper", "/usr/sbin/pam_timestamp_check", "/usr/sbin/pwhistory_helper", "/usr/sbin/unix_chkpwd", "/usr/sbin/unix_update"], "libpam-runtime": ["/usr/sbin/pam-auth-update", "/usr/sbin/pam_getenv"], "libperl5.40": ["/usr/bin/cpan5.40-x86_64-linux-gnu", "/usr/bin/perl5.40-x86_64-linux-gnu"], "linux-base": ["/usr/bin/linux-check-removal", "/usr/bin/linux-run-hooks", "/usr/bin/linux-update-symlinks", "/usr/bin/linux-version"], "locales": ["/usr/sbin/locale-gen", "/usr/sbin/update-locale", "/usr/sbin/validlocale"], "login": ["/usr/bin/login", "/usr/bin/newgrp", "/usr/sbin/nologin", "/usr/bin/sg"], "logrotate": ["/usr/sbin/logrotate"], "logsave": ["/usr/sbin/logsave"], "lsb-release": ["/usr/bin/lsb_release"], "lsof": ["/usr/bin/lsof"], "man-db": ["/usr/bin/catman", "/usr/bin/lexgrog", "/usr/bin/man", "/usr/bin/man-recode", "/usr/bin/mandb", "/usr/bin/manpath", "/usr/bin/whatis", "/usr/sbin/accessdb", "/usr/bin/apropos"], "mawk": ["/usr/bin/mawk"], "mokutil": ["/usr/bin/mokutil"], "mount": ["/usr/bin/mount", "/usr/bin/umount", "/usr/sbin/losetup", "/usr/sbin/swapoff", "/usr/sbin/swapon"], "nano": ["/usr/bin/nano", "/usr/bin/rnano"], "ncurses-bin": ["/usr/bin/clear", "/usr/bin/infocmp", "/usr/bin/tabs", "/usr/bin/tic", "/usr/bin/toe", "/usr/bin/tput", "/usr/bin/tset", "/usr/bin/captoinfo", "/usr/bin/infotocap", "/usr/bin/reset"], "netcat-traditional": ["/usr/bin/nc.traditional"], "nethack-console": ["/usr/games/nethack-console"], "nftables": ["/usr/sbin/nft"], "openssh-client": ["/usr/bin/scp", "/usr/bin/sftp", "/usr/bin/ssh", "/usr/bin/ssh-add", "/usr/bin/ssh-agent", "/usr/bin/ssh-argv0", "/usr/bin/ssh-copy-id", "/usr/bin/ssh-keygen", "/usr/bin/ssh-keyscan"], "openssh-server": ["/usr/sbin/sshd"], "openssl": ["/usr/bin/c_rehash", "/usr/bin/openssl"], "os-prober": ["/usr/bin/linux-boot-prober", "/usr/bin/os-prober"], "passwd": ["/usr/bin/chage", "/usr/bin/chfn", "/usr/bin/chsh", "/usr/bin/expiry", "/usr/bin/gpasswd", "/usr/bin/passwd", "/usr/sbin/chgpasswd", "/usr/sbin/chpasswd", "/usr/sbin/groupadd", "/usr/sbin/groupdel", "/usr/sbin/groupmod", "/usr/sbin/grpck", "/usr/sbin/grpconv", "/usr/sbin/grpunconv", "/usr/sbin/newusers", "/usr/sbin/pwck", "/usr/sbin/pwconv", "/usr/sbin/pwunconv", "/usr/sbin/shadowconfig", "/usr/sbin/useradd", "/usr/sbin/userdel", "/usr/sbin/usermod", "/usr/sbin/vipw", "/usr/sbin/vigr"], "pciutils": ["/usr/bin/lspci", "/usr/bin/pcilmr", "/usr/bin/setpci", "/usr/sbin/update-pciids"], "perl": ["/usr/bin/corelist", "/usr/bin/cpan", "/usr/bin/enc2xs", "/usr/bin/encguess", "/usr/bin/h2ph", "/usr/bin/h2xs", "/usr/bin/instmodsh", "/usr/bin/json_pp", "/usr/bin/libnetcfg", "/usr/bin/perlbug", "/usr/bin/perldoc", "/usr/bin/perlivp", "/usr/bin/perlthanks", "/usr/bin/piconv", "/usr/bin/pl2pm", "/usr/bin/pod2html", "/usr/bin/pod2man", "/usr/bin/pod2text", "/usr/bin/pod2usage", "/usr/bin/podchecker", "/usr/bin/prove", "/usr/bin/ptar", "/usr/bin/ptardiff", "/usr/bin/ptargrep", "/usr/bin/shasum", "/usr/bin/splain", "/usr/bin/streamzip", "/usr/bin/xsubpp", "/usr/bin/zipdetails"], "perl-base": ["/usr/bin/perl", "/usr/bin/perl5.40.1"], "procps": ["/usr/bin/free", "/usr/bin/kill", "/usr/bin/pgrep", "/usr/bin/pidwait", "/usr/bin/pmap", "/usr/bin/ps", "/usr/bin/pwdx", "/usr/bin/skill", "/usr/bin/slabtop", "/usr/bin/tload", "/usr/bin/top", "/usr/bin/uptime", "/usr/bin/vmstat", "/usr/bin/w", "/usr/bin/watch", "/usr/sbin/sysctl", "/usr/bin/pkill", "/usr/bin/snice"], "psmisc": ["/usr/bin/fuser", "/usr/bin/killall", "/usr/bin/peekfd", "/usr/bin/prtstat", "/usr/bin/pslog", "/usr/bin/pstree", "/usr/bin/pstree.x11"], "python3": ["/usr/bin/pdb3", "/usr/bin/pydoc3", "/usr/bin/pygettext3"], "python3-chardet": ["/usr/bin/chardetect", "/usr/bin/chardet"], "python3-charset-normalizer": ["/usr/bin/normalizer"], "python3-debianbts": ["/usr/bin/debianbts"], "python3-minimal": ["/usr/bin/py3clean", "/usr/bin/py3compile", "/usr/bin/py3versions", "/usr/bin/python3"], "python3.13": ["/usr/bin/pydoc3.13", "/usr/bin/pygettext3.13", "/usr/bin/pdb3.13"], "python3.13-minimal": ["/usr/bin/python3.13"], "reportbug": ["/usr/bin/querybts", "/usr/bin/reportbug"], "sed": ["/usr/bin/sed"], "sensible-utils": ["/usr/bin/select-editor", "/usr/bin/sensible-browser", "/usr/bin/sensible-editor", "/usr/bin/sensible-pager", "/usr/bin/sensible-terminal"], "shared-mime-info": ["/usr/bin/update-mime-database"], "shim-signed-common": ["/usr/sbin/update-secureboot-policy"], "sl": ["/usr/games/sl"], "sqv": ["/usr/bin/sqv"], "sudo": ["/usr/bin/cvtsudoers", "/usr/bin/sudo", "/usr/bin/sudoreplay", "/usr/sbin/sudo_logsrvd", "/usr/sbin/sudo_sendlog", "/usr/sbin/visudo", "/usr/bin/sudoedit"], "systemd": ["/usr/bin/busctl", "/usr/bin/hostnamectl", "/usr/bin/journalctl", "/usr/bin/kernel-install", "/usr/bin/localectl", "/usr/bin/loginctl", "/usr/bin/networkctl", "/usr/bin/systemctl", "/usr/bin/systemd-ac-power", "/usr/bin/systemd-analyze", "/usr/bin/systemd-ask-password", "/usr/bin/systemd-cat", "/usr/bin/systemd-cgls", "/usr/bin/systemd-cgtop", "/usr/bin/systemd-creds", "/usr/bin/systemd-delta", "/usr/bin/systemd-detect-virt", "/usr/bin/systemd-escape", "/usr/bin/systemd-firstboot", "/usr/bin/systemd-id128", "/usr/bin/systemd-inhibit", "/usr/bin/systemd-machine-id-setup", "/usr/bin/systemd-mount", "/usr/bin/systemd-notify", "/usr/bin/systemd-path", "/usr/bin/systemd-run", "/usr/bin/systemd-socket-activate", "/usr/bin/systemd-stdio-bridge", "/usr/bin/systemd-sysext", "/usr/bin/systemd-sysusers", "/usr/bin/systemd-tmpfiles", "/usr/bin/systemd-tty-ask-password-agent", "/usr/bin/systemd-vpick", "/usr/bin/timedatectl", "/usr/bin/varlinkctl", "/usr/bin/run0", "/usr/bin/systemd-confext", "/usr/bin/systemd-umount"], "systemd-cryptsetup": ["/usr/bin/systemd-cryptenroll", "/usr/bin/systemd-cryptsetup"], "systemd-sysv": ["/usr/sbin/halt", "/usr/sbin/init", "/usr/sbin/poweroff", "/usr/sbin/reboot", "/usr/sbin/runlevel", "/usr/sbin/shutdown", "/usr/sbin/telinit"], "sysvinit-utils": ["/usr/sbin/fstab-decode", "/usr/sbin/killall5", "/usr/bin/pidof"], "tar": ["/usr/bin/tar", "/usr/sbin/rmt-tar", "/usr/sbin/tarcat"], "tasksel": ["/usr/bin/tasksel"], "traceroute": ["/usr/bin/lft.db", "/usr/bin/traceproto.db", "/usr/bin/traceroute-nanog", "/usr/bin/traceroute.db", "/usr/sbin/tcptraceroute.db", "/usr/bin/traceroute6.db"], "ucf": ["/usr/bin/ucf", "/usr/bin/ucfq", "/usr/bin/ucfr"], "udev": ["/usr/bin/systemd-hwdb", "/usr/bin/udevadm"], "unattended-upgrades": ["/usr/bin/unattended-upgrade", "/usr/bin/unattended-upgrades"], "util-linux": ["/usr/bin/choom", "/usr/bin/chrt", "/usr/bin/dmesg", "/usr/bin/fallocate", "/usr/bin/findmnt", "/usr/bin/flock", "/usr/bin/getopt", "/usr/bin/hardlink", "/usr/bin/ionice", "/usr/bin/ipcmk", "/usr/bin/ipcrm", "/usr/bin/ipcs", "/usr/bin/lsblk", "/usr/bin/lscpu", "/usr/bin/lsipc", "/usr/bin/lslocks", "/usr/bin/lslogins", "/usr/bin/lsmem", "/usr/bin/lsns", "/usr/bin/mcookie", "/usr/bin/more", "/usr/bin/mountpoint", "/usr/bin/namei", "/usr/bin/nsenter", "/usr/bin/partx", "/usr/bin/prlimit", "/usr/bin/rename.ul", "/usr/bin/rev", "/usr/bin/setarch", "/usr/bin/setpriv", "/usr/bin/setsid", "/usr/bin/setterm", "/usr/bin/su", "/usr/bin/taskset", "/usr/bin/uclampset", "/usr/bin/unshare", "/usr/bin/wdctl", "/usr/bin/whereis", "/usr/sbin/agetty", "/usr/sbin/blkdiscard", "/usr/sbin/blkid", "/usr/sbin/blkzone", "/usr/sbin/blockdev", "/usr/sbin/chcpu", "/usr/sbin/chmem", "/usr/sbin/findfs", "/usr/sbin/fsck", "/usr/sbin/fsfreeze", "/usr/sbin/fstrim", "/usr/sbin/isosize", "/usr/sbin/ldattach", "/usr/sbin/mkfs", "/usr/sbin/mkswap", "/usr/sbin/pivot_root", "/usr/sbin/readprofile", "/usr/sbin/rtcwake", "/usr/sbin/runuser", "/usr/sbin/sulogin", "/usr/sbin/swaplabel", "/usr/sbin/switch_root", "/usr/sbin/wipefs", "/usr/sbin/zramctl", "/usr/bin/i386", "/usr/bin/linux32", "/usr/bin/linux64", "/usr/bin/x86_64", "/usr/sbin/getty"], "util-linux-extra": ["/usr/bin/bits", "/usr/bin/coresched", "/usr/bin/enosys", "/usr/bin/exch", "/usr/bin/fadvise", "/usr/bin/fincore", "/usr/bin/lsfd", "/usr/bin/lsirq", "/usr/bin/pipesz", "/usr/bin/resizepart", "/usr/bin/waitpid", "/usr/sbin/blkpr", "/usr/sbin/ctrlaltdel", "/usr/sbin/fsck.cramfs", "/usr/sbin/fsck.minix", "/usr/sbin/hwclock", "/usr/sbin/mkfs.bfs", "/usr/sbin/mkfs.cramfs", "/usr/sbin/mkfs.minix"], "vim-common": ["/usr/bin/helpztags"], "vim-tiny": ["/usr/bin/vim.tiny"], "wget": ["/usr/bin/wget"], "whiptail": ["/usr/bin/whiptail"], "wtmpdb": ["/usr/bin/wtmpdb", "/usr/bin/last"], "xauth": ["/usr/bin/xauth"], "xdg-user-dirs": ["/usr/bin/xdg-user-dir", "/usr/bin/xdg-user-dirs-update"], "xxd": ["/usr/bin/xxd"], "xz-utils": ["/usr/bin/lzmainfo", "/usr/bin/xz", "/usr/bin/xzdiff", "/usr/bin/xzgrep", "/usr/bin/xzless", "/usr/bin/xzmore", "/usr/bin/unxz", "/usr/bin/xzcat", "/usr/bin/xzcmp", "/usr/bin/xzegrep", "/usr/bin/xzfgrep"], "zstd": ["/usr/bin/pzstd", "/usr/bin/zstd", "/usr/bin/zstdgrep", "/usr/bin/zstdless", "/usr/bin/unzstd", "/usr/bin/zstdcat", "/usr/bin/zstdmt"]};
function installed(p){var e=typeof p==='string'?pkg(p):p;return !!e&&KNOWN.has(e)&&!!P.find(INFO+e[0]+'.list',true)}
function residual(p,inst){var e=typeof p==='string'?pkg(p):p;return !!e&&KNOWN.has(e)&&!(inst!==undefined?inst:installed(e))&&!!P.find(INFO+e[0]+'.postrm',true)} /* inst: installed(p), when it is known */
var RECORDED=false;
P.setup(function(){ /* dpkg's own record of each package installed */
  RECORDED=true;
  PKGS.forEach(function(p){
    P.sys(INFO+p[0]+'.list','f',{body:['/.'].concat(BINS[p[0]]||[],['/usr/share/doc/'+p[0]])});
    if(/r/.test(p[5]||''))P.sys(INFO+p[0]+'.postrm','f',{mode:'-rwxr-xr-x',body:['#!/bin/sh','set -e','# Automatically added by dh_installdeb','dpkg-maintscript-helper rm_conffile -- "$@"','# End automatically added section']});
  });
});
var DROPPED={};
function pkgSync(){ /* the commands of what has been removed are gone, this time and after a reload */
  if(!RECORDED)return; /* a prompt before the records are made */
  PKGS.forEach(function(p){
    if(DROPPED[p[0]]||installed(p))return;
    DROPPED[p[0]]=true;
    (BINS[p[0]]||[]).forEach(function(f){
      var b=f.split('/').pop();
      if(P.find(f,true))P.unlink(f);
      if(P.has(P.paths,b)&&P.paths[b]+'/'+b===f){if(!P.builtin(b))delete P.cmds[b];delete P.paths[b];delete P.man[b]} /* bash's own echo, kill, printf ... stay */
    });
  });
}
function dbCount(){return PKGS.reduce(function(n,p){return n-(installed(p)?0:(PD[p[0]]||[0,0])[1])},DB0)}
function verCmp(a,b){ /* dpkg's version order: epoch, then upstream and revision, ~ before everything */
  function split(v){var m=/^(?:(\d+):)?(.*?)(?:-([^-]*))?$/.exec(v);return [+(m[1]||0),m[2],m[3]||'']}
  function ord(c){return c==='~'?-1:!c?0:/[a-z]/i.test(c)?c.charCodeAt(0):c.charCodeAt(0)+256}
  function part(x,y){
    var i=0,j=0;
    while(i<x.length||j<y.length){
      var d=0;
      while(i<x.length&&!/\d/.test(x[i])||j<y.length&&!/\d/.test(y[j])){
        var ac=i<x.length&&!/\d/.test(x[i])?x[i]:'',bc=j<y.length&&!/\d/.test(y[j])?y[j]:'';
        if(ord(ac)!==ord(bc))return ord(ac)-ord(bc);
        i++;j++;
      }
      var na='',nb='';
      while(i<x.length&&/\d/.test(x[i]))na+=x[i++];
      while(j<y.length&&/\d/.test(y[j]))nb+=y[j++];
      d=(+na||0)-(+nb||0);
      if(d)return d;
    }
    return 0;
  }
  var A=split(a),B=split(b);
  return A[0]-B[0]||part(A[1],B[1])||part(A[2],B[2]);
}
function fetchOf(n){ /* where apt would fetch a package's .deb from: [what Ign: and Err: name, its URL] */
  var p=pkg(n),d=PD[n],arch=ALL.test(n)?'all':'amd64',sec=/^pool\/updates\//.test(d[4]),v=p[1].replace(/^\d+:/,'');
  return [(sec?'http://security.debian.org/debian-security trixie-security':'http://deb.debian.org/debian trixie')+'/main amd64 '+n+' '+arch+' '+p[1],
    (sec?'http://security.debian.org/debian-security/':'http://deb.debian.org/debian/')+d[4]+n+'_'+v.replace(/\+/g,'%2b').replace(/~/g,'%7e')+'_'+arch+'.deb'];
}
function aptCols(L){ /* apt's lists: in columns, read down, as many as fit in 80, two spaces in and between */
  for(var c=L.length;c>1;c--){
    var r=Math.ceil(L.length/c),W=[];
    for(var k=0;k<c;k++)W.push(L.slice(k*r,k*r+r).reduce(function(m,x){return Math.max(m,x.length)},0));
    if(W.filter(Boolean).length<c)continue;
    if(2+W.reduce(function(s,w){return s+w},0)+2*(c-1)<80)break;
  }
  var rows=Math.ceil(L.length/Math.max(c,1)),R=[];
  for(var i=0;i<rows;i++){var l='  ';for(var k2=0;k2<Math.max(c,1);k2++){var x=L[k2*rows+i];if(x===undefined)continue;l+=k2*rows+i+rows<L.length&&k2<c-1?x.padEnd(W[k2]+2):x}R.push(l.replace(/\s+$/,''))}
  return R;
}
function orphans(){ /* what was installed as a dependency of something removed since, and is needed by nothing left */
  var O=[];
  PKGS.forEach(function(p){if(!installed(p)&&PD[p[0]])PD[p[0]][3].forEach(function(x){if(installed(x)&&pkg(x)[4]&&O.indexOf(x)<0)O.push(x)})});
  return O.sort();
}
function removal(verb,names,o,get,E,reading){ /* apt remove, purge and autoremove as root: what goes, the question, then dpkg's removal */
  var purge=verb==='purge'||!!o.L.purge,auto=verb==='autoremove',L=reading.slice(),gone=[];
  if(!auto)names.forEach(function(n){if(!installed(n)&&!(purge&&residual(n)))L.push("Package '"+n+"' is not installed, so not removed")});
  var want=auto?orphans():names.filter(function(n){return installed(n)||purge&&residual(n)});
  want.forEach(function(n){if(gone.indexOf(n)<0)gone.push(n);if(installed(n))PD[n][2].forEach(function(x){if(installed(x)&&gone.indexOf(x)<0)gone.splice(gone.indexOf(n),0,x)})});
  /* dpkg takes what depends on a package before the package */
  var left=auto?[]:orphans().concat(gone.reduce(function(a,n){return a.concat(PD[n][3])},[])).filter(function(x,i,A){return A.indexOf(x)===i&&installed(x)&&pkg(x)[4]&&gone.indexOf(x)<0}).sort();
  if(left.length){
    var one=left.length===1;
    L.push(one?'The following package was automatically installed and is no longer required:':'The following packages were automatically installed and are no longer required:');
    L=L.concat(get===true?wrap(left):aptCols(left),["Use 'apt autoremove' to remove "+(one?'it':'them')+'.']);
    if(get!==true)L.push('');
  }
  var none=get===true?['0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.']:['Summary:','  Upgrading: 0, Installing: 0, Removing: 0, Not Upgrading: 0'];
  if(!gone.length){lines(L.concat(none));return}
  var shown=gone.slice().sort().map(function(n){return n+(purge?'*':'')}),ess=gone.filter(function(n){return ESSENTIAL.test(n)||n==='apt'}).sort();
  var sd=gone.indexOf('systemd')>=0&&installed('systemd'); /* without systemd, what openssh-server and cron need of it comes from systemd-standalone-sysusers, which has to be fetched */
  var freed=aptSize(gone.reduce(function(s,n){return s+(installed(n)?(pkg(n)[3]||0)*1024:0)},sd?-340*1024:0));
  if(get===true){
    if(sd)L=L.concat(['The following additional packages will be installed:','  systemd-standalone-sysusers','Suggested packages:','  libcryptsetup12 libidn2-0 libtss2-rc0t64']);
    L=L.concat(['The following packages will be REMOVED:'],wrap(shown),sd?['The following NEW packages will be installed:','  systemd-standalone-sysusers']:[]);
  }
  else L=L.concat(sd?['Installing dependencies:','  systemd-standalone-sysusers','','Suggested packages:','  libcryptsetup12  libidn2-0  libtss2-rc0t64','']:[],['REMOVING:'],aptCols(shown),['']);
  if(ess.length)L=L.concat(['WARNING: The following essential packages will be removed.','This should NOT be done unless you know exactly what you are doing!'],get===true?wrap(ess):aptCols(ess),get===true?[]:['']);
  if(o.sim){ /* -s: the totals, then each package as dpkg would be given it; no question, and essential packages are no error */
    L=L.concat(get===true?['0 upgraded, '+(sd?1:0)+' newly installed, '+gone.length+' to remove and 0 not upgraded.']:['Summary:','  Upgrading: 0, Installing: '+(sd?1:0)+', Removing: '+gone.length+', Not Upgrading: 0']);
    lines(L.concat(gone.map(function(n){return (purge?'Purg ':'Remv ')+n+' ['+pkg(n)[1]+']'}),sd?['Inst systemd-standalone-sysusers ('+D.systemd+' Debian:'+D.debian+'/stable [amd64])','Conf systemd-standalone-sysusers ('+D.systemd+' Debian:'+D.debian+'/stable [amd64])']:[]));
    return;
  }
  if(get===true)L=L.concat(['0 upgraded, '+(sd?1:0)+' newly installed, '+gone.length+' to remove and 0 not upgraded.'],sd?['Need to get 171 kB of archives.']:[],['After this operation, '+freed+' disk space will be freed.']);
  else L=L.concat(['Summary:','  Upgrading: 0, Installing: '+(sd?1:0)+', Removing: '+gone.length+', Not Upgrading: 0'],sd?['  Download size: 171 kB']:[],['  Freed space: '+freed,'']);
  lines(L);
  if(ess.length){err(E+'Removing essential system-critical packages is not permitted. This might break the system.');P.queue(function(){P.status(100)});return}
  var go=sd?function(){fetchFailed([['http://deb.debian.org/debian trixie/main amd64 systemd-standalone-sysusers amd64 '+D.systemd,'http://deb.debian.org/debian/pool/main/s/systemd/systemd-standalone-sysusers_'+D.systemd.replace(/~/g,'%7e')+'_amd64.deb',0]],E)}:function(){dpkgRemove(gone,purge)};
  if(o.has('y','yes')||o.L['assume-yes']){go();return}
  confirm(get,go);
}
function simInst(N,again){ /* apt -s's Inst and Conf lines: the version, and where it comes from */
  function v(n){var p=pkg(n);return p?p[1]:''}
  function from(n){return '('+v(n)+' Debian:'+D.debian+'/stable [amd64])'}
  return N.map(function(n){return 'Inst '+n+(again?' ['+v(n)+']':'')+' '+from(n)}).concat(N.map(function(n){return 'Conf '+n+' '+from(n)}));
}
function confirm(get,go){P.ask(get===true?'Do you want to continue? [Y/n] ':'Continue? [Y/n] ',function(l){if(l===P.INT)return;if(l===null||l===''||/^y/i.test(l)){go();return}P.typeLine('Abort.');P.status(1)})} /* apt's question: yes, or Abort. */
function fetchFailed(F,E){offline(F,'Failed to fetch',E);err(E+'Unable to fetch some archives, maybe run apt-get update or try with --fix-missing?');P.queue(function(){P.status(100)})} /* this box has no network */
function dpkgRemove(gone,purge){ /* dpkg --remove (and --purge) of each in turn, then the triggers of what is left */
  var L=[],rm=gone.filter(function(n){return installed(n)}),T={man:false,so:false};
  if(rm.length){
    L.push('(Reading database ... '+dbCount()+' files and directories currently installed.)');
    rm.forEach(function(n){removeOne(n,L,T)});
    pkgSync();
    triggers(L,T);
  }
  var pg=purge?gone.filter(function(n){return P.find(INFO+n+'.postrm',true)}):[];
  if(pg.length){
    L.push('(Reading database ... '+dbCount()+' files and directories currently installed.)');
    pg.forEach(function(n){purgeOne(n,L)});
  }
  lines(L);
}
function arch(n){var d=PD[n];return d&&/a/.test(d[0])?':amd64':''} /* Multi-Arch: same: dpkg names it with its architecture */
function removeOne(n,L,T){ /* dpkg --remove of an installed package: what it says, and the triggers it sets off in T (man, so) */
  L.push('Removing '+n+arch(n)+' ('+pkg(n)[1]+') ...');
  T.man=T.man||/m/.test(PD[n][0]);T.so=T.so||!!arch(n)||n==='apt'; /* ldconfig's trigger: a library */
  P.unlink(INFO+n+'.list');
}
function purgeOne(n,L){L.push('Purging configuration files for '+n+arch(n)+' ('+pkg(n)[1]+') ...');P.unlink(INFO+n+'.postrm')}
function triggers(L,T){
  if(T.man&&installed('man-db'))L.push('Processing triggers for man-db ('+pkg('man-db')[1]+') ...');
  if(T.so)L.push('Processing triggers for libc-bin (2.41-12+deb13u4) ...');
}
function aptSize(b){ /* apt's SizeToStr: 1000s, one decimal under 100 */
  var x='kMGTP',i=-1;
  while(true){if(i>=0&&b<100)return b.toFixed(1)+' '+x.charAt(i)+'B';if(b<10000)return Math.round(b)+' '+(i<0?'':x.charAt(i))+'B';b/=1000;i++}
}
function offline(F,W,E,mid){ /* the fetch of each [name, URL]: Acquire::Retries tries each three times; then why, and apt's summary of what failed */
  var host=function(u){return u.replace(/^https?:\/\/([^\/]+).*$/,'$1')},why=function(u){return "Temporary failure resolving '"+host(u)+"'"},L=[];
  [1,-1,1].forEach(function(dir){F.forEach(function(f,i){var k=dir>0?i:F.length-1-i;L.push('Ign:'+(k+1)+' '+F[k][0])})});
  F.slice().reverse().forEach(function(f,i){L.push('Err:'+(F.length-i)+' '+f[0]);L.push('  '+why(f[1]))});
  lines(L.concat(mid||[]));
  F.slice().sort(function(x,y){return (x[2]||0)-(y[2]||0)}).forEach(function(f){err(E+W+' '+f[1]+'  '+why(f[1]))});
}
function wrap(words){ /* apt-get's lists: two spaces in, broken before 80 columns */
  var L=[],l='';words.forEach(function(w){if(l&&l.length+1+w.length>=80){L.push(l);l=''}l=(l?l+' ':'  ')+w});if(l)L.push(l);return L;
}
function readLists(get){ /* apt-get's Reading package lists... Done; apt 3.0's progress, which on a terminal it wipes as it goes; either, not on one: Reading package lists... */
  if(P.piped())P.typeLine('Reading package lists...');else if(get===true)P.typeLine('Reading package lists... Done');
}
function rootApt(verb,o,get,E){ /* true if done: root on a box with no network (apt 3.0.4 and dpkg 1.22 on trixie, run so) */
  var names=o.ops.slice(1),reading=get===true?['Reading package lists... Done','Building dependency tree... Done','Reading state information... Done']:[];
  var none=get===true?'0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.':null,sum0=['Summary:','  Upgrading: 0, Installing: 0, Removing: 0, Not Upgrading: 0'];
  if(verb==='update'){ /* the lists stay as they were: a warning, and status 0 */
    var W=get===true?'W: ':'Warning: ';
    offline([['http://deb.debian.org/debian trixie InRelease','http://deb.debian.org/debian/dists/trixie/InRelease'],['http://deb.debian.org/debian trixie-updates InRelease','http://deb.debian.org/debian/dists/trixie-updates/InRelease'],
      ['http://security.debian.org/debian-security trixie-security InRelease','http://security.debian.org/debian-security/dists/trixie-security/InRelease']],'Failed to fetch',W,[get===true?'Reading package lists... Done':'All packages are up to date.']);
    err(W+'Some index files failed to download. They have been ignored, or old ones used instead.');
    P.queue(function(){P.status(0)});return true;
  }
  if(/^(upgrade|full-upgrade|dist-upgrade)$/.test(verb)||verb==='autoremove'&&!orphans().length){lines(get===true?reading.concat(/upgrade/.test(verb)?['Calculating upgrade... Done']:[],[none]):sum0);return true}
  if(verb==='source'||verb==='build-dep'){ /* no deb-src lines in debian.sources */
    if(!names.length){err(E+'Must specify at least one package to '+(verb==='source'?'fetch source for':'check builddeps for'));P.queue(function(){P.status(100)});return true}
    readLists(get);err(E+"You must put some 'deb-src' URIs in your sources.list");P.queue(function(){P.status(100)});return true;
  }
  if(verb==='satisfy'){
    if(!names.length){err(E+'Must specify at least one package to check builddeps for');P.queue(function(){P.status(100)});return true}
    if(get===true)lines(reading);
    var need=[],why=null;
    o.ops.slice(1).join(', ').split(',').map(function(c){return c.trim()}).filter(Boolean).forEach(function(c){
      var alts=c.split('|').map(function(x){var m=/^\s*([a-z0-9][a-z0-9+.-]*)(?::any)?\s*(?:\(\s*(<<|<=|=|>=|>>|<|>)\s*([^)\s]+)\s*\))?\s*$/.exec(x);return m?{n:m[1],op:m[2],v:m[3]}:null});
      function ok(a,p){if(!a.op)return true;var d=verCmp(p[1],a.v);return {'<<':d<0,'<':d<=0,'<=':d<=0,'=':d===0,'>=':d>=0,'>':d>=0,'>>':d>0}[a.op]}
      if(alts.some(function(a){return a&&installed(a.n)&&ok(a,pkg(a.n))}))return;
      var can=alts.filter(function(a){return a&&pkg(a.n)&&!installed(a.n)&&ok(a,pkg(a.n))})[0];
      if(can){if(need.indexOf(can.n)<0)need.push(can.n);return}
      if(why)return;
      var a=alts[0]||{n:c},p=pkg(a.n),op=a.op==='<<'?'<':a.op==='>>'?'>':a.op;
      why=a.n+(a.op?' ('+op+' '+a.v+')':'')+' but '+(!p?'it is not installable':installed(p)?p[1]+' is to be installed':'it is not going to be installed');
    });
    if(why){
      lines(['Some packages could not be installed. This may mean that you have','requested an impossible situation or if you are using the unstable','distribution that some required packages have not yet been created','or been moved out of Incoming.','The following information may help to resolve the situation:','']);
      lines([get===true?'The following packages have unmet dependencies:':'Unsatisfied dependencies:',' satisfy:command-line : Depends: '+why]);
      err(E+'Unable to correct problems, you have held broken packages.');P.queue(function(){P.status(100)});return true;
    }
    if(!need.length){lines(get===true?[none]:sum0);return true}
    o.ops=['install'].concat(need);names=need;verb='install';reading=[];o.satisfy=true;
  }
  if(verb==='modernize-sources'&&get!==true){P.typeLine('All sources are modern.');return true} /* debian.sources is deb822 already, and there is no sources.list */
  if(verb==='edit-sources'&&get!==true){ /* sensible-editor on sources.list (or a file in sources.list.d): an empty new one is removed again */
    var sl=names.length?'/etc/apt/sources.list.d/'+names[0]:'/etc/apt/sources.list',ex=P.find(sl,true),before=ex?P.text(ex).join('\n'):null;
    if(!ex)P.sys(sl,'f',{body:[],date:P.now()});
    P.exec('vi '+sl);
    P.queue(function(){
      var n=P.find(sl,true);
      if(!n)return;
      var t=P.text(n).join('\n');
      if(before===null&&!t)P.unlink(sl);
      else if(before!==null&&t!==before)P.typeLine("Your '"+sl+"' file changed, please run 'apt-get update'.");
    });
    return true;
  }
  if(verb==='reinstall'&&names.every(function(n){return installed(n)})){ /* the same version again: it has to be fetched */
    if(get===true)lines(reading);
    if(!names.length){lines(get===true?[none]:sum0);return true}
    var R=names.filter(function(n,i){return names.indexOf(n)===i}),G=R.map(function(n,i){var x=fetchOf(n);return [x[0],x[1],i]}),dls=aptSize(R.reduce(function(s,n){return s+PD[n][5]},0));
    var av=rootAvail();
    if(o.sim){lines((get===true?['0 upgraded, 0 newly installed, '+R.length+' reinstalled, 0 to remove and 0 not upgraded.']:['Summary:','  Upgrading: 0, Installing: 0, Reinstalling: '+R.length+', Removing: 0, Not Upgrading: 0']).concat(simInst(R,true)));return true}
    lines(get===true?['0 upgraded, 0 newly installed, '+R.length+' reinstalled, 0 to remove and 0 not upgraded.','Need to get '+dls+' of archives.','After this operation, 0 B of additional disk space will be used.']:
      ['Summary:','  Upgrading: 0, Installing: 0, Reinstalling: '+R.length+', Removing: 0, Not Upgrading: 0','  Download size: '+dls,'  Space needed: 0 B / '+av+' available','']);
    fetchFailed(G,E);
    return true;
  }
  if(verb==='reinstall')verb='install'; /* what is not installed is installed */
  if(verb==='remove'||verb==='purge'||verb==='autoremove'){
    var unk=names.filter(function(n){return !pkg(n)})[0];
    if(get===true||verb==='autoremove')lines(reading);
    if(unk!==undefined){err(E+'Unable to locate package '+unk);P.queue(function(){P.status(100)});return true}
    removal(verb,names,o,get,E,[]);
    return true;
  }
  if(/^(clean|autoclean)$/.test(verb))return true;
  if(verb==='install'){
    var bad=names.filter(function(n){return !pkg(n)})[0];
    if(get===true)lines(reading);
    if(bad!==undefined){err(E+'Unable to locate package '+bad);P.queue(function(){P.status(100)});return true}
    var L=[],want=[];
    names.forEach(function(n){var p=pkg(n);if(installed(p)){L.push(n+' is already the newest version ('+p[1]+').');if(p[4]&&!o.satisfy)L.push(n+' set to manually installed.')}else if(want.indexOf(n)<0)want.push(n)});
    var X=want.map(function(n){ /* one removed here is fetched again, by itself */
      if(D.avx[n])return D.avx[n]; /* dpkg.js's, loaded before apt runs */
      var p=pkg(n),x=fetchOf(n);
      return {a:['Installing:','  '+n],n:1,dl:aptSize(PD[n][5]),sp:aptSize((p[3]||0)*1024),deps:[],sg:'',f:[[x[0],x[1],0]]};
    }).filter(Boolean);
    if(!X.length){lines(L.concat(none?[none]:sum0));return true}
    var deps=[],F=[],sg=[],seen={},n=0;
    X.forEach(function(x){x.deps.forEach(function(d){if(deps.indexOf(d)<0&&want.indexOf(d)<0)deps.push(d)});x.f.forEach(function(f){if(!seen[f[1]]){seen[f[1]]=1;F.push(f)}});if(x.sg)sg.push(x.sg)});
    deps.sort();n=want.length+deps.length;
    var one=X.length===1?X[0]:null,dl=one?one.dl:'',sp=one?one.sp:''; /* sizes are known for one package at a time */
    var avail=rootAvail();
    if(get===true){
      if(deps.length&&!o.satisfy)L=L.concat(['The following additional packages will be installed:'],wrap(deps));
      if(sg.length&&!o.satisfy)L=L.concat(['Suggested packages:'],wrap(sg.join(' ').replace(/ \| /g,'\u0001').split(' ').map(function(w){return w.replace(/\u0001/g,' | ')})));
      L=L.concat(['The following NEW packages will be installed:'],wrap(want.concat(deps).sort()),['0 upgraded, '+n+' newly installed, 0 to remove and 0 not upgraded.']);
      if(one)L.push('Need to get '+dl+' of archives.','After this operation, '+sp+' of additional disk space will be used.');
    }
    else{
      L=L.concat(one?one.a:['Installing:'].concat(wrap(want)),['','Summary:','  Upgrading: 0, Installing: '+n+', Removing: 0, Not Upgrading: 0']);
      if(one)L.push('  Download size: '+dl,'  Space needed: '+sp+' / '+avail+' available');
      if(!o.sim)L.push('');
    }
    if(o.sim){ /* -s: without the sizes, then what dpkg would be given: each unpacked, then each configured */
      lines(L.filter(function(l){return !/^(Need to get|After this operation|  Download size|  Space needed)/.test(l)}).concat(simInst(deps.concat(want),false)));
      return true;
    }
    lines(L);
    var go=function(){fetchFailed(F,E)};
    if(n===want.length||o.has('y','yes')||o.L['assume-yes']){go();return true} /* nothing more than was asked for: no question */
    confirm(get,go);
    return true;
  }
  return false;
}
var NEED_ROOT=/^(install|remove|purge|upgrade|full-upgrade|dist-upgrade|autoremove|autoclean|clean|reinstall|satisfy|build-dep)$/;
function withDb(fn){ /* what dpkg knows of each package (dpkg.js) is there first */
  if(D.pd){PD=D.pd;DEPS=D.deps;fn();return}
  P.queue(function(){return P.load(['dpkg.js'])});
  P.queue(function(){if(!D.pd)return;PD=D.pd;DEPS=D.deps;fn()});
}
function apt(a,get){withDb(function(){apt0(a,get)})}
function apt0(a,get){
  var o=opts(a),verb=o.ops[0]||'',E=get?'E: ':'Error: ',CONF=['Configuration options and syntax is detailed in apt.conf(5).','Information about how to configure sources can be found in sources.list(5).','Package and version choices can be expressed via apt_preferences(5).','Security details are available in apt-secure(8).'];
  if(o.has('v','version')){ /* ShowCommonHelp: the version, and for apt and apt-cache nothing more; apt-get adds the modules it was built with */
    P.typeLine('apt 3.0.4 (amd64)');
    if(get===true)P.say(['Supported modules:','*Ver: Standard .deb','*Pkg:  Debian dpkg interface (Priority 30)',' Pkg:  Debian APT solver interface (Priority -1000)',' Pkg:  Debian APT planner interface (Priority -1000)',
      " S.L: 'deb' Debian binary tree"," S.L: 'deb-src' Debian source tree",' Idx: Debian Source Index',' Idx: Debian Package Index',' Idx: Debian Translation Index',' Idx: Debian dpkg status file',
      ' Idx: Debian deb file',' Idx: Debian dsc file',' Idx: Debian control file',' Idx: EDSP scenario file',' Idx: EIPP scenario file']);
    return;
  }

  if(get===2&&!verb){ /* apt-cache's ShowHelp, and its commands that have a help line; then exit 1 */
    P.say(['apt 3.0.4 (amd64)','Usage: apt-cache [options] command','       apt-cache [options] show pkg1 [pkg2 ...]','','apt-cache queries and displays available information about installed','and installable packages. It works exclusively on the data acquired',
      "into the local cache via the 'update' command of e.g. apt-get. The",'displayed information may therefore be outdated if the last update was','too long ago, but in exchange apt-cache works independently of the','availability of the configured sources (e.g. offline).','',
      'Most used commands:','  showsrc - Show source records','  search - Search the package list for a regex pattern','  depends - Show raw dependency information for a package','  rdepends - Show reverse dependency information for a package',
      '  show - Show a readable record for the package','  pkgnames - List the names of all packages in the system','  policy - Show policy settings','','See apt-cache(8) for more information about the available commands.'].concat(CONF));
    P.status(1);return;
  }
  if(!verb){
    if(get){P.say(['apt 3.0.4 (amd64)','Usage: apt-get [options] command','       apt-get [options] install|remove pkg1 [pkg2 ...]','','Most used commands:','  update - Retrieve new lists of packages','  upgrade - Perform an upgrade','  install - Install new packages (pkg is libc6 not libc6.deb)','  remove - Remove packages','','See apt-get(8) for more information about the available commands.'].concat(CONF,['                                        This APT has Super Cow Powers.']));P.status(1);return}
    P.say(['apt 3.0.4 (amd64)','Usage: apt [options] command','','Most used commands:','  list - list packages based on package names','  search - search in package descriptions','  show - show package details','  install - install packages','  remove - remove packages','  update - update list of available packages','  upgrade - upgrade the system by installing/upgrading packages','','See apt(8) for more information about the available commands.'].concat(CONF,['                                        This APT has Super Cow Powers.']));
    P.status(1);return;
  }
  pkgSync();
  if(get===true&&/^(edit|modernize)-sources$/.test(verb)){err(E+'Invalid operation '+verb);P.queue(function(){P.status(100)});return} /* apt's alone */
  o.sim=get!==2&&(o.has('s','simulate')||['just-print','dry-run','recon','no-act'].some(function(k){return o.L[k]}))&&/^(install|reinstall|remove|purge|autoremove|upgrade|full-upgrade|dist-upgrade)$/.test(verb);
  if(o.sim&&P.st.user!=='root'){ /* -s: what would be done, worked out without the lock; not root, apt says so first */
    lines(['NOTE: This is only a simulation!','      '+(get?'apt-get':'apt')+' needs root privileges for real execution.','      Keep also in mind that locking is deactivated,',"      so don't depend on the relevance to the real current situation!"].concat(get?[]:['']));
    rootApt(verb,o,get,E);return;
  }
  if(P.st.user==='root'&&get!==2&&rootApt(verb,o,get,E))return;
  if(get!==2&&(verb==='source'||verb==='modernize-sources')&&rootApt(verb,o,get,E))return; /* neither needs root */
  if(!get&&verb==='edit-sources'){err(E+'Could not open file /etc/apt/sources.list - open (13: Permission denied)');P.queue(function(){P.status(100)});return}
  if(verb==='update'){
    readLists(get); /* the lists are read before the lock fails */
    err(E+'Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)');err(E+'Unable to lock directory /var/lib/apt/lists/');P.queue(function(){P.status(100)});return;
  }
  if(NEED_ROOT.test(verb)){
    err(E+'Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)');
    err(E+'Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?');
    P.queue(function(){P.status(100)});return;
  }
  if(!get&&verb==='list'){
    var inst=!!o.L.installed||!!o.L.upgradable,L=o.L.upgradable?[]:inst?PKGS.filter(installed):PKGS.concat(AVAIL).sort(),pat=o.ops[1]?P.globRe(o.ops[1]):null;
    P.typeLine('Listing... Done');
    lines(L.filter(function(p){return !pat||pat.test(p[0])}).map(entry));
    return;
  }
  if(verb==='search'&&get!==true){
    var q=(o.ops[1]||'').toLowerCase();
    if(!q){err(E+'You must give at least one search pattern');P.queue(function(){P.status(100)});return}
    if(get!==2)lines(['Sorting... Done','Full Text Search... Done']);
    PKGS.concat(AVAIL).sort().filter(function(p){return (p[0]+' '+p[2]).toLowerCase().indexOf(q)>=0}).forEach(function(p){
      if(get===2)P.typeLine(p[0]+' - '+p[2]);
      else{P.typeLine(entry(p));P.typeLine('  '+p[2]);P.typeLine('')}
    });
    return;
  }
  if((!get||get===2)&&(verb==='show'||verb==='policy')){
    o.ops.slice(1).forEach(function(n){
      var p=pkg(n),i=p&&installed(p);
      if(!p){err(E+'No packages found');P.queue(function(){P.status(100)});return}
      if(verb==='policy'){lines([n+':','  Installed: '+(i?p[1]:'(none)'),'  Candidate: '+p[1],'  Version table:',' '+(i?'***':'   ')+' '+p[1]+' 500','        500 http://deb.debian.org/debian trixie/main amd64 Packages'].concat(i?['        100 /var/lib/dpkg/status']:[]));return}
      lines(['Package: '+p[0],'Version: '+p[1],'Priority: optional','Section: '+(/game|cow|fortune|frotz|^sl$|nethack|matrix/.test(p[0])?'games':/^lib/.test(p[0])?'libs':'admin'),'Installed-Size: '+(p[3]||120+p[0].length*37).toLocaleString('en-US')+' kB',
        'APT-Sources: http://deb.debian.org/debian trixie/main amd64 Packages'].concat(i?['APT-Manual-Installed: '+(p[4]?'no':'yes')]:[]).concat(['Description: '+p[2],'']));
    });
    return;
  }
  err(E+'Invalid operation '+verb);P.queue(function(){P.status(100)});
}
cmd('apt','/usr/bin','command-line interface','apt [-h] [-o=config_string] [-c=config_file] [-t=target_release] [-a=architecture] {list | search | show | update | install pkg... | remove pkg... | upgrade | full-upgrade | edit-sources | {-v | --version} | {-h | --help}}',
  ['installs, removes and lists packages. listing and searching are for anyone; changing what is installed takes root.','',
  'list [--installed | --upgradable] [pattern]   list the packages whose names match the glob pattern: all of them, the ones installed, or the upgradable ones',
  'search word   search for the word in the names and descriptions of the packages',
  'show pkg...   show information about the given packages',
  'policy [pkg...]   show the installed and candidate versions of the packages, and where they come from',
  'update, upgrade, full-upgrade, dist-upgrade, install, reinstall, remove, purge, autoremove, satisfy, autoclean, clean, build-dep   change the system or its package lists, and need root. this machine has no network: update keeps the lists it has, and install and reinstall cannot fetch a package',
  'remove pkg..., purge pkg...   remove the packages, and what depends on them; purge their configuration files too. autoremove then removes what was installed only for them. what root removes stays removed',
  'source pkg..., build-dep pkg...   need deb-src lines in the sources, which this machine does not have',
  'satisfy dependency...   install what the dependency strings ask for, such as "cowsay (>= 3)"',
  'edit-sources [file]   edit /etc/apt/sources.list (or the file in /etc/apt/sources.list.d) in the editor, as root',
  'modernize-sources   rewrite .list sources in the deb822 .sources format; here they are already',
  '-v, --version   print the version'],function(a){apt(a,false)});
cmd('apt-get','/usr/bin','APT package handling utility -- command-line interface','apt-get [options] {update | upgrade | dist-upgrade | full-upgrade | install pkg... | reinstall pkg... | remove pkg... | purge pkg... | source pkg... | build-dep pkg... | satisfy dependencies... | clean | autoclean | autoremove | ...}',['the older, steadier apt, for scripts. as apt, it needs root to change anything; source needs none, but this machine has no deb-src lines for it. edit-sources and modernize-sources are apt\'s alone.','',
  '-v, --version   show the program version, and the modules it supports'],function(a){apt(a,true)});
cmd('apt-cache','/usr/bin','query the APT cache','apt-cache [options] {search regex | show pkg... | policy [pkg...] | ...}',['asks the package lists what there is, without changing anything.'],function(a){apt(a,2)});
function dpkgUsage(why){ /* dpkg's badusage(): the error, then where to find help; status 2 */
  [ 'dpkg: error: '+why,'',"Type dpkg --help for help about installing and deinstalling packages [*];","Use 'apt' or 'aptitude' for user-friendly package management;",'Type dpkg -Dhelp for a list of dpkg debug flag values;',
    'Type dpkg --force-help for a list of forcing options;','Type dpkg-deb --help for help about manipulating *.deb files;','',"Options marked [*] produce a lot of output - pipe it through 'less' or 'more' !"].forEach(err);
  P.queue(function(){P.status(2)});
}
function dpkgQuery(q,names){ /* dpkg -L, -s and -S (dpkg-query's listfiles, showpackages and searchfiles), from what dpkg.js knows of each package installed */
  var T=D.dpkg||{},long={L:'--listfiles',s:'--status',S:'--search'}[q],bad=false;
  pkgSync();
  function data(n){ /* what dpkg has of it, or, for one this machine has no record of beyond its list, that list */
    var p=pkg(n);if(!p||!(installed(p)||residual(p)))return null;
    if(T[n])return T[n];
    var l=P.find(INFO+n+'.list',true);
    return [['Package: '+n,'Status: install ok installed','Architecture: '+(ALL.test(n)?'all':'amd64'),'Version: '+p[1],'Description: '+p[2]],l?P.text(l):[]];
  }
  if(!names.length&&q!=='s'){[ 'dpkg-query: error: '+long+' needs at least one package name argument'+(q==='S'?'':''),'','Use --help for help about querying packages.'].forEach(err);P.queue(function(){P.status(2)});return}
  if(q==='S'){
    if(!names.length)return;
    var own=new Map();
    PKGS.forEach(function(p){var t=data(p[0]);if(!t||!installed(p))return;t[1].forEach(function(f){if(!own.has(f))own.set(f,[]);own.get(f).push(p[0])})});
    names.forEach(function(x){
      var re=/[*?[]/.test(x)?P.globRe(x):x.charAt(0)==='/'?null:P.globRe('*'+x+'*'),L=[];
      own.forEach(function(ps,f){if(re?re.test(f):f===x.replace(/\/+$/,''))L.push(ps.join(', ')+': '+f)});
      if(!L.length){err('dpkg-query: no path found matching pattern '+(re&&x.charAt(0)!=='/'&&!/[*?[]/.test(x)?'*'+x+'*':x));bad=true;return}
      lines(L);
    });
    if(bad)P.queue(function(){P.status(1)});
    return;
  }
  var list=names.length?names:PKGS.filter(function(p){return installed(p)||residual(p)}).map(function(p){return p[0]}),first=true;
  list.forEach(function(n){
    var t=data(n),p=pkg(n);
    if(!t){
      if(q==='L'){err("dpkg-query: package '"+n+"' is not installed");err('Use dpkg --contents (= dpkg-deb --contents) to list archive files contents.')}
      else{err("dpkg-query: package '"+n+"' is not installed and no information is available");err('Use dpkg --info (= dpkg-deb --info) to examine archive files.')}
      bad=true;return;
    }
    if(!first)P.typeLine('');first=false;
    var inst=installed(p);
    if(q==='L'){ /* what is left of a removed one: its configuration files */
      if(inst)lines(t[1]);else lines(t[0].filter(function(l){return /^ \/etc\//.test(l)}).map(function(l){return l.trim().split(' ')[0]}));
      return;
    }
    lines(t[0].map(function(l){return /^Status: /.test(l)?'Status: '+(inst?'install ok installed':'deinstall ok config-files'):/^Version: /.test(l)?'Version: '+p[1]:l}));
  });
  if(bad)P.queue(function(){P.status(1)});
}
function rootDpkg(o){ /* dpkg 1.22 as root: -i of a file that is no package, -r and -P of what is not installed or is essential. True if done */
  var inst=o.has('i','install'),act=inst?'--install':o.has('r','remove')?'--remove':o.has('P','purge')?'--purge':null,failed=[];
  if(!act)return false;
  if(!o.ops.length){dpkgUsage(inst?'--install needs at least one package archive file argument':act+' (without --pending) needs at least one package name argument');return true}
  if(inst){
    for(var i=0;i<o.ops.length;i++){var n=P.find(o.ops[i]);if(!n||n.type==='d'){err(!n?"dpkg: error: cannot access archive '"+o.ops[i]+"': "+P.why(o.ops[i],true):"dpkg: error: archive '"+o.ops[i]+"' is not a regular file");P.queue(function(){P.status(2)});return true}}
    o.ops.forEach(function(x){err("dpkg-deb: error: '"+x+"' is not a Debian format archive");err('dpkg: error processing archive '+x+' (--install):');err(' dpkg-deb --control subprocess returned error exit status 2');failed.push(x)}); /* nothing here is a .deb */
  }
  else{
    var L=[],first=true,purge=act==='--purge',T={man:false,so:false};
    o.ops.forEach(function(x){ /* each in turn: what others still depend on stays */
      var p=pkg(x),ma=arch(x);
      if(!p||!installed(p)&&!residual(p)){lines(L);L=[];err('dpkg: warning: ignoring request to remove '+x+" which isn't installed");return}
      if(!installed(p)&&!purge){lines(L);L=[];err('dpkg: warning: ignoring request to remove '+x+', only the config');err(' files of which are on the system; use --purge to remove them too');return}
      if(ESSENTIAL.test(x)){lines(L);L=[];err('dpkg: error processing package '+x+' ('+act+'):');err(' this is an essential package; it should not be removed');failed.push(x);return}
      var by=x==='systemd'?installed('openssh-server')||installed('cron')?DEPS.systemd:[]:(DEPS[x]||[]).filter(function(l){return installed(l.split(/[: ]/)[0])});
      if(by.length){lines(L);L=[];err('dpkg: dependency problems prevent removal of '+x+ma+':');by.forEach(function(l){err(' '+l)});err('');err('dpkg: error processing package '+x+ma+' ('+act+'):');err(' dependency problems - not removing');failed.push(x+ma);return}
      if(first){L.push('(Reading database ... '+dbCount()+' files and directories currently installed.)');first=false}
      if(installed(p)){removeOne(x,L,T);pkgSync()}
      if(purge&&P.find(INFO+x+'.postrm',true))purgeOne(x,L);
    });
    triggers(L,T);
    lines(L);
  }
  if(failed.length){err('Errors were encountered while processing:');failed.forEach(function(x){err(' '+x)});P.queue(function(){P.status(1)})}
  else P.queue(function(){P.status(0)}); /* a warning only */
  return true;
}
cmd('dpkg','/usr/bin','package manager for Debian','dpkg [option...] action',['installs and removes single packages, and with -l lists what is installed.','',
  '-i, --install package-file...   install the package',
  '-l, --list [package-name-pattern...]   list packages matching given pattern',
  '-P, --purge package...   purge an installed or already removed package',
  '-r, --remove package...   remove an installed package',
  '-L, --listfiles package...   list files installed to your system from package',
  '-s, --status package...   display package status details',
  '-S, --search filename-search-pattern...   search for a filename from installed packages',
  '--version   display dpkg version information'],function(a,raw,w){withDb(function(){dpkg0(a,raw,w)})});
/* dpkg-query 1.22.22: -l, -s, -L and -S are dpkg's own (above); -W (--show) prints each package installed whose name matches, by
   --showformat (-f), whose default is ${binary:Package}\t${Version}\n: a field of the status record by name, ${name;width} padded
   (left-aligned if width is negative), with binary:Package (the name, with :amd64 for a Multi-Arch: same package) and db:Status-Abbrev */
D.dpkgQuery=function(a,raw,w){withDb(function(){
  var W=w.slice(1),show=false,fmt='${binary:Package}\t${Version}\n',ops=[],act=null;
  for(var i=0;i<W.length;i++){var x=W[i];
    if(x==='-W'||x==='--show'){show=true;continue}
    if(x==='-f'||x==='--showformat'){fmt=W[++i];continue}
    if(/^--showformat=/.test(x)){fmt=x.slice(13);continue}
    if(/^-f./.test(x)){fmt=x.slice(/^-f=/.test(x)?3:2);continue}
    if(/^-[lsLS]$/.test(x)||/^--(list|status|listfiles|search)$/.test(x)){act=x;continue}
    ops.push(x);
  }
  if(act){dpkg0([act].concat(ops),raw,['dpkg',act].concat(ops));return}
  if(!show||fmt===undefined){['dpkg-query: error: '+(fmt===undefined?'--showformat takes one argument':'need an action option'),'','Use --help for help about querying packages.'].forEach(err);P.queue(function(){P.status(2)});return}
  P.queue(function(){return P.load(['dpkg.js'])});
  P.queue(function(){
    pkgSync();var T=D.dpkg||{},out=[],bad=false;
    var list=PKGS.filter(function(p){return installed(p)||residual(p)});
    function field(p,k){
      var rec=T[p[0]]?T[p[0]][0]:[],inst=installed(p);
      if(k==='binary:Package'||k==='binary:package')return p[0]+(rec.indexOf('Multi-Arch: same')>=0?':amd64':'');
      if(k==='db:Status-Abbrev')return inst?'ii ':'rc ';
      if(k==='Package')return p[0];if(k==='Version')return inst?p[1]:'';
      if(k==='Status')return inst?'install ok installed':'deinstall ok config-files';
      for(var j=0;j<rec.length;j++)if(rec[j].toLowerCase().indexOf(k.toLowerCase()+': ')===0)return rec[j].slice(k.length+2);
      if(k==='Architecture')return ALL.test(p[0])?'all':'amd64';
      return '';
    }
    function render(p){
      return fmt.replace(/\\([nt\\])/g,function(m,c){return c==='n'?'\n':c==='t'?'\t':'\\'}).replace(/\$\{([^};]+)(?:;(-?\d+))?\}/g,function(m,k,wd){
        var v=field(p,k);if(wd===undefined)return v;var n=+wd;return n<0?v.padEnd(-n):v.padStart(n)});
    }
    if(!ops.length)list.forEach(function(p){out.push(render(p))});
    else ops.forEach(function(x){
      var re=P.globRe(x),m=list.filter(function(p){return re.test(p[0])});
      if(!m.length){bad=true;out.push(null);err('dpkg-query: no packages found matching '+x);return}
      m.forEach(function(p){out.push(render(p))});
    });
    var t=out.filter(function(x){return x!==null}).join('');
    if(t){var L=P.lines(t);lines(L)}
    if(bad)P.queue(function(){P.status(1)});
  });
})};
function dpkg0(a,raw,w){
  var o=opts(a);
  if(o.has('l','list')){
    pkgSync();
    var pats=o.ops.map(function(x){return P.globRe(x)}),L=PKGS.filter(function(p){return (!pats.length||pats.some(function(r){return r.test(p[0])}))&&(installed(p)||residual(p))});
    var miss=o.ops.filter(function(x,i){return !L.some(function(p){return pats[i].test(p[0])})});
    if(miss.length)P.queue(function(){P.status(1)});
    if(!L.length){miss.forEach(function(x){err('dpkg-query: no packages found matching '+x)});return}
    var nw=Math.max(14,L.reduce(function(m,p){return Math.max(m,p[0].length)},0)),vw=Math.max(12,L.reduce(function(m,p){return Math.max(m,p[1].length)},0));
    out(['Desired=Unknown/Install/Remove/Purge/Hold','| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend','|/ Err?=(none)/Reinst-required (Status,Err: uppercase=bad)',
      '||/ '+'Name'.padEnd(nw)+' '+'Version'.padEnd(vw)+' Architecture Description','+++-'+'='.repeat(nw)+'-'+'='.repeat(vw)+'-============-'+'='.repeat(32)].concat(L.map(function(p){return (installed(p)?'ii  ':'rc  ')+p[0].padEnd(nw)+' '+p[1].padEnd(vw)+' '+(ALL.test(p[0])?'all  ':'amd64')+'        '+p[2]})));
    miss.forEach(function(x){err('dpkg-query: no packages found matching '+x)}); /* after the table */
    return;
  }
  var q=o.has('L','listfiles')?'L':o.has('s','status')?'s':o.has('S','search')?'S':null;
  if(q){P.queue(function(){return P.load(['dpkg.js'])});P.queue(function(){dpkgQuery(q,o.ops)});return}
  if(P.st.user==='root'&&rootDpkg(o))return;
  if(o.has('i','install')||o.has('r','remove')||o.has('P','purge')){err('dpkg: error: requested operation requires superuser privilege');P.queue(function(){P.status(2)});return}
  if(o.L.version){P.typeLine("Debian 'dpkg' package management program version 1.22.22 (amd64).");return}
  dpkgUsage('need an action option');
}

var ALL=/^(adduser|apt-listchanges|bash-completion|ca-certificates|console-setup|console-setup-linux|cowsay|cowsay-off|cron-daemon-common|dbus-session-bus-common|dbus-system-bus-common|debconf|debconf-i18n|debian-archive-keyring|debian-faq|discover-data|distro-info-data|doc-debian|e2fsprogs-l10n|exim4-config|fortunes|fortunes-min|init-system-helpers|initramfs-tools|initramfs-tools-core|installation-report|iso-codes|keyboard-configuration|krb5-locales|laptop-detect|libao-common|libaudit-common|libc-l10n|libglib2\.0-data|libpam-runtime|libsemanage-common|libtext-wrapi18n-perl|libtirpc-common|libx11-data|linux-base|linux-sysctl-defaults|locales|login\.defs|lsb-release|manpages|media-types|ncurses-base|ncurses-term|netbase|pci\.ids|perl-modules-5\.40|publicsuffix|python-apt-common|python3-certifi|python3-chardet|python3-debconf|python3-debian|python3-debianbts|python3-distro-info|python3-idna|python3-reportbug|python3-requests|python3-urllib3|readline-common|reportbug|runit-helper|sensible-utils|shim-signed-common|task-ssh-server|tasksel|tasksel-data|tzdata|ucf|unattended-upgrades|vim-common|wamerican|xkb-data)$/; /* packages that are the same on every architecture */
/* python3: Debian's 3.13, which unattended-upgrades runs on. This terminal runs no Python program, so it tells its version and,
   asked to run anything, says it cannot */
cmd(['python3.13','python3'],'/usr/bin','an interactive high-level object-oriented language (python3 version)','python3 [ -c command | script | - ] [ arguments ]',[
  'python is an interpreted, interactive, object-oriented programming language. this machine has it because unattended-upgrades is written in it; this terminal runs no python program.','',
  '-V, --version   prints the python version number of the executable and exits. given twice, prints more information about the build.'],function(a,raw,w){
  var W=w.slice(1);
  if(W[0]==='-VV'||W[0]==='-V'&&W[1]==='-V'){P.typeLine('Python 3.13.5 (main, Aug 10 2026, 12:06:59) [GCC 14.2.0]');return}
  if(W[0]==='-V'||W[0]==='--version'){P.typeLine('Python 3.13.5');return}
  err(w[0]+': this terminal runs no Python programs (try '+w[0]+' --version)');
  P.queue(function(){P.status(1)});
});
P.setup(function(){P.paths.python3='/usr/bin'}); /* a second name for python3.13 (fs.js makes it the same file) */
/* fastfetch: trixie's system summary (neofetch is no longer packaged). The logo is drawn for this terminal */
var SWIRL=['        .-""""""-.','      .\'  .--.   \'.','     /   /    \\    \\','    |   |   ()|    |','    |   |    .\'   /','     \\   \'--\'   .\'','      \'.      .\'','        \'-.  \'','           \'-.','              \'.'];
cmd('fastfetch','/usr/bin','A fast and feature-rich system information tool similar to neofetch','fastfetch [OPTIONS...]',['prints what this machine is, beside the logo of its distribution. -l none or --logo none leaves the logo out.'],function(a){
  var m=Math.floor(since()/6e4),M=D.mem,used=(M.MemTotal+M.Shmem-M.MemFree-M.Buffers-M.Cached-M.SReclaimable)/1048576,tot=M.MemTotal/1048576,id=P.st.user+'@'+P.st.hostname;
  var I=[id,'-'.repeat(id.length),'OS: Debian GNU/Linux 13 (trixie) x86_64','Host: KVM/QEMU Standard PC (i440FX + PIIX, 1996) (pc-i440fx-9.2)','Kernel: Linux '+D.krel,
    'Uptime: '+(m<60?m+' min'+(m!==1?'s':''):Math.floor(m/60)+' hour'+(m>=120?'s':'')+', '+m%60+' min'+(m%60!==1?'s':'')),'Packages: '+PKGS.filter(function(p){return installed(p)}).length+' (dpkg)','Shell: bash 5.2.37','Terminal: /dev/ttyS0',
    'CPU: AMD EPYC-Rome ('+D.ncpu+') @ 2.79 GHz','GPU: Device 1234:1111','Memory: '+used.toFixed(2)+' GiB / '+tot.toFixed(2)+' GiB ('+Math.round(used/tot*100)+'%)','Locale: C.UTF-8'];
  var nologo=a.some(function(x,i){return (x==='-l'||x==='--logo')&&a[i+1]==='none'});
  var wide=I.reduce(function(x,l){return Math.max(x,l.length)},0)+24;
  if(nologo){lines(I);return}
  if(!P.piped()&&P.columns()<wide){lines(SWIRL.concat([''],I));return} /* too narrow for the two side by side */
  var R=[];
  for(var i=0;i<Math.max(SWIRL.length,I.length);i++)R.push(((SWIRL[i]||'').padEnd(24)+(I[i]||'')).replace(/\s+$/,''));
  lines(R);
});
/* bash finds a program by PATH: the guest's has no sbin, so what is only there is not found by its name alone (it is by its path).
   And a link runs the program it points to, which is the link's name to itself (argv[0]) when that is one of the program's own names:
   /usr/sbin/reboot, a link to systemctl, reboots; a link of one's own named ls that points to kmod is kmod, by a name it has no tool of.
   A copy (cp /bin/date dd) is the program it was copied from */
P.setup(function(){
  function wrap(n,f){
    function w(a,raw,words){
      var w0=words&&words[0]||'',b=w0.replace(/^.*\//,'');
      if(w0.indexOf('/')>=0&&b!==n&&P.has(P.cmds,b)&&P.has(P.paths,b)){var x=P.find(w0);if(x&&!x.prog&&P.find(P.paths[b]+'/'+b)===x){P.cmds[b](a,raw,words);return}} /* the program's own link by that name (or one to the same file) */
      if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!inPath(n)){err(P.profile.notFound.replace('%s',w0));P.queue(function(){P.status(127)});return}
      f.apply(this,arguments);
      P.queue(rewrap); /* a program that loads when first run, and any other its file holds, is itself from then on: it is looked for the same way */
    }
    w.linkWrap=true;P.cmds[n]=w;
  }
  function rewrap(){Object.keys(P.paths).forEach(function(n){var g=P.has(P.cmds,n)&&P.cmds[n];if(typeof g==='function'&&!g.linkWrap)wrap(n,g)})}
  rewrap();
});
/* the packages' /etc/init.d scripts, run by their path or with sh: what lsb-base's 40-systemd hook makes of them under systemd (progargs.js) */
P.scriptFile=function(n,w){
  if(String(w[0]||'').indexOf('/')<0&&hashRun(w[0],w.slice(1)))return true; /* a script of one's own the shell found in PATH: in its table, as a program is */
  var b=String(w[0]||'').replace(/^.*\//,''),t=P.text(n),z=/^skip=(49|23)$/.exec(t[1]||'');
  if(t[0]==='#!/bin/sh'&&z&&(z[1]==='49'?t[8]==='umask=`umask`':t[2]==='set -C')){ /* a program gzexe or bzexe packed: its script unpacks it into /tmp and runs it there with the words
                                                                                   (dash reads such a script a line at a time and exits before the packed data) */
    var tmp='/tmp/'+(z[1]==='49'?'gztmp':'bzexe.')+String(Math.floor(Math.random()*1e6)).padStart(6,'0');
    P.exec('( tail -n +'+z[1]+' '+P.shQuote(w[0])+' | '+(z[1]==='49'?'gzip':'bzip2')+' -cd > '+tmp+' && chmod 700 '+tmp+' && '+tmp+' '+w.slice(1).map(P.shQuote).join(' ')+'; r=$?; rm -f '+tmp+'; exit $r )');
    return true;
  }
  if(!/^(apparmor|console-setup\.sh|cron|dbus|exim4|keyboard-setup\.sh|nethack-common|networking|procps|ssh|sudo|unattended-upgrades|wtmpdb-update-boot)$/.test(b)||P.find('/etc/init.d/'+b,true)!==n)return false;
  P.queue(function(){if(!D.progArgs||!D.initScript)return P.load(['progargs.js','sysargs.js'])});P.queue(function(){D.initScript(b,w.slice(1))});
  return true;
};
/* the programs that have no more here than their first answer (progs/*.js, loaded when first run): that answer, with no arguments,
   --help or --version, and those to -h, -V, -v, -Z, --bogus and a file that is not there (nosuchfile) where they differ; for anything
   else, the first, unless progargs.js has more of it. One that waited for its input then waits for it here, until ^D */
D.progs=function(R){Object.keys(R).forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||''; /* loaded with another program of its file, it is still not found by its name alone when it lives in sbin */
  if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!inPath(n)){err(P.profile.notFound.replace('%s',w0));P.queue(function(){P.status(127)});return}
  var V=R[n],X=V[3]||{},k=!a.length?0:a.length===1&&a[0]==='--help'?1:a.length===1&&a[0]==='--version'?2:0;
  /* the few that do more with their arguments (progargs.js), for any line but the captured ones */
  if(ROFF.test(n)||n==='tput'&&/^(reset|init|clear)$/.test(w0.replace(/^.*\//,''))||(a.length||NOARG.test(n))&&!(a.length===1&&(k||n!=='wall'&&P.has(X,a[0])&&!(a[0]==='nosuchfile'&&(P.find(a[0])||VIMS.test(n)))))&&ARGP.test(n)){ /* wall's words are its message, whatever they are */ /* those read their input, or say more, with none; tput run as reset, init or clear is that command, whatever it is given */
    var IN=P.stdin(); /* a pipe's lines, kept: by the time the files have loaded the pipe is no longer to be had */
    P.queue(function(){if(!D.progArgs||!D.sysArgs)return P.load(['progargs.js','sysargs.js'])});P.queue(function(){D.progIn=IN;D.progW={n:n,w:w};try{if(D.progArgs&&D.progArgs[n])D.progArgs[n](a,raw,w);else first(V,a,n,w0)}finally{D.progW=null}});return}
  first(V,a,n,w0);
}});FIRST[n]=R[n]})};
var FIRST={},ARGP=/^(lsmod|nft|chsh|chfn|service|vim\.tiny|ex|view|wall|ldconfig|pmap|fdisk|useradd|adduser|script|systemd-detect-virt|infocmp|lsb_release|ldd|getconf|shasum|envsubst|gettext|ngettext|mountpoint|tput|openssl|dpkg-query|passwd|chage|apt-mark|update-alternatives|systemd-analyze|ssh-keygen|iconv|zdump|sysctl|lspci|modinfo|egrep|fgrep|rgrep|flock|setsid|setarch|linux32|linux64|i386|x86_64|taskset|chrt|ionice|renice|rename\.ul|fallocate|json_pp|which\.debianutils|editor|sensible-editor|pico|col)$/,
  NOARG=/^(lsmod|vim\.tiny|ex|view|wall|ldconfig|adduser|script|chsh|chfn|systemd-detect-virt|shasum|envsubst|systemd-analyze|ssh-keygen|iconv|lspci|egrep|fgrep|rgrep|json_pp|editor|sensible-editor|pico|col)$/; /* those with more to say than their first answer even with no arguments */
var ROFF=/^(groff|troff|nroff|tbl|eqn|neqn|pic|soelim|preconv|grotty|grops|gtbl|geqn|gpic)$/; /* groff-base's programs: the real ones (groff.js), whatever they are given */
var VIMS=/^(vim\.tiny|ex|view)$/; /* vim on a terminal: a file that is not there is a new one to edit, not the answer captured with no terminal */
D.progFirst=function(n,a,w){if(!w&&D.progW&&D.progW.n===n)w=D.progW.w;first(FIRST[n],a,n,w&&w[0])}; /* D.progW: the program progargs.js is running, and its words */
D.usageOf=function(n){var V=FIRST[n],x=V&&(V[1]===0?V[0]:V[1]);return x?x[1].replace(/\n$/,'').split('\n'):[]}; /* a program's --help, as captured */
D.getoptName=function(l,n,w0){ /* glibc's getopt names the program by argv[0], as typed: a line of program n's, run as w0 (not the scripts:
                                   ldd's own words, lsb_release's Python name it by its short name) */
  if(!n||!w0||w0===n||/^(ldd|lsb_release)$/.test(n)||l.slice(0,n.length+2)!==n+': ')return l;
  return /^(invalid option|unrecognized option|option requires an argument|option '[^']*' (is ambiguous|requires an argument|doesn't allow an argument))/.test(l.slice(n.length+2))?w0+l.slice(n.length):l;
};
function first(V,a,n,w0){ /* the captured answer to these arguments; run by another name (its path, a link), getopt's complaints name it by that, argv[0] */
  var X=V[3]||{},k=!a.length?0:a.length===1&&a[0]==='--help'?1:a.length===1&&a[0]==='--version'?2:0,x=V[k]===0?V[0]:V[k];
  if(a.length===1&&P.has(X,a[0])&&!(a[0]==='nosuchfile'&&P.find(a[0]))){x=X[a[0]];if(typeof x==='number')x=V[x]===0?V[0]:V[x]}
  var rc=x[0];
  var L=x[1].replace(/\u0001H/g,P.st.home).split('\n');if(L[L.length-1]==='')L.pop();
  L=L.map(function(l){return D.getoptName(l,n,w0)});
  if(rc>0)L.forEach(function(l){if(D.sdLine(n,l))sdErr(l);else err(l)});else if(L.length)lines(L);
  if(rc<0){P.input([],function(){});return}
  P.queue(function(){P.status(Math.max(0,rc))});
}
})(window.Phosphor);
