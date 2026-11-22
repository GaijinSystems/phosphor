/* PHOSPHOR-9 terminal: machine "irix-1993", the commands of IRIX: uname, hinv, versions, System V
   ps and df, env, and fsn, the File System Navigator, redrawn for a text terminal.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
function cmd(name,what,syn,desc,run,where){
  P.command({names:[name],path:where||'/usr/bin',man:{what:what,syn:syn,desc:[].concat(desc)},run:run});
}
var count=0,seen=null;
P.setup(function(){P.setPrompt(function(){ /* csh's \!: the next history event, so an empty line keeps the number */
  var h=P.hist();
  if(!seen||h.length!==seen.length||h.some(function(x,i){return x!==seen[i]}))count++;
  seen=h;
  var pv=P.shvars.prompt;
  if(typeof pv==='string')return pv.replace(/\\!|!/g,function(m){return m==='!'?String(count):'!'}); /* $prompt as .cshrc set it: each ! the event number (sh.c printprompt) */
  return P.st.hostname+' '+count+'% ';
})});

cmd('uname','print the name of the system','uname [ -snrvma ]',['prints what this machine calls itself. -a prints all of it.','',
  '-s   print the system name (the default).','-n   print the nodename, the name the system is known by on the network.','-r   print the operating system release.',
  '-v   print the operating system version.','-m   print the machine hardware name.','-a   print all the above information.'],function(a){
  var f=a.join(''),all={s:'IRIX',n:P.st.hostname,r:'4.0.5',v:'06151813',m:'IP17'},o=[];
  ['s','n','r','v','m'].forEach(function(k){if(/a/.test(f)||f.indexOf(k)>=0)o.push(all[k])});
  P.typeLine((o.length?o:['IRIX']).join(' '));
},'/bin');
cmd('hinv','hardware inventory','hinv','lists the hardware in this machine.',function(){
  /* as the Crimson Field Service Handbook's sample has it: hinv gives the 50 MHz the R4000 is fed (it runs at twice that), the four serial
     ports, and the IO3B board in slot F with its Ethernet (et0) and its two WD33C93A SCSI channels */
  P.say(['1 50 MHZ IP17 Processor','FPU: MIPS R4010 Floating Point Chip Revision: 0.0','CPU: MIPS R4000 Processor Chip Revision: 2.2',
    'On-board serial ports: 4','Data cache size: 8 Kbytes','Instruction cache size: 8 Kbytes','Secondary unified instruction/data cache size: 1 Mbyte','Main memory size: 256 Mbytes',
    'I/O board, slot F: IO3B','Integral Ethernet: et0, IO3','Integral SCSI controller 0: Version WD33C93A, revision 9','Integral SCSI controller 1: Version WD33C93A, revision 9',
    'Disk drive: unit 1 on SCSI controller 0','Graphics board: VGX']);
},'/bin');
/* the C compiler is the separate product "c", Ansi C 3.10.1 (May 1993), installed after the system */
cmd('versions','list installed software','versions','lists the software installed on this machine.',function(){
  P.say(['I = Installed, R = Removed','','   Name                 Date      Description','I  eoe1                 11/20/92  Execution Only Environment 1, 4.0.5','I  eoe2                 11/20/92  Execution Only Environment 2, 4.0.5','I  dev                  11/20/92  Development System, 4.0.5','I  c                    06/02/93  Ansi C, 3.10.1','I  demos                11/20/92  Graphics Demonstrations, 4.0.5','I  4Dwm                 11/20/92  4Dwm Window Manager, 4.0.5']);
});
cmd('env','print the environment','env','prints the environment.',function(){
  P.cmds.printenv([]); /* the environment in its order, as printenv shows it */
},'/bin');
function procs(){return [['root',0,0,'sched'],['root',1,0,'/etc/init'],['root',112,1,'/usr/etc/routed'],['root',131,1,'/usr/etc/inetd'],['root',144,1,'/usr/lib/lpsched'],['root',188,1,'/usr/bin/X11/Xsgi -bs'],[P.st.owner,201,188,'4Dwm'],[P.st.owner,233,201,'fsn'],[P.st.user,244,1,'-csh']]} /* user, pid, ppid, command */
P.procs=function(){return procs().map(function(r){return {pid:r[1],mine:r[0]===P.st.user,cmd:r[3]}})}; /* for kill and $$ */
cmd('ps','process status','ps [ -ef ]','lists your processes. -e lists everyone\'s, and -f shows them in full.',function(a){
  var f=a.join(''),T=procs(),me=P.pidNow()||P.newPid();
  var n=T.length-1;
  P.jobs().forEach(function(j){if(j.pid!==me)T.push([P.st.user,j.pid,244,j.cmd])}); /* the jobs started with & */
  T.push([P.st.user,me,244,'ps '+a.join(' ')]);
  var R=/e/.test(f)?T:T.slice(n);
  /* SVR3's ps.c headers: COMMAND for plain ps and -f (COMD only with -l) */
  function tty(r){return (r[0]===P.st.user?'ttyd2':'?').padEnd(6)+'   0:01 '}
  if(/f/.test(f))P.say(['     UID   PID  PPID  C    STIME TTY      TIME COMMAND'].concat(R.map(function(r){return r[0].padStart(8)+String(r[1]).padStart(6)+String(r[2]).padStart(6)+'  0 '+P.short(P.st.login).slice(7).padStart(8)+' '+tty(r)+r[3]})));
  else P.say(['   PID TTY      TIME COMMAND'].concat(R.map(function(r){return String(r[1]).padStart(6)+' '+tty(r)+r[3].split(' ')[0].replace(/^.*\//,'')})));
},'/bin');
cmd('df','disk free','df [ -k ]',['shows how full each disk is, in blocks of 512 bytes.','','-k   give the sizes in kilobytes instead.'],function(a){
  var k=a.some(function(x){return /^-\w*k/.test(x)}),D=[['/dev/root',1900168,1247112,653056,'66%','/'],['/dev/usr',3808272,3056120,752152,'80%','/usr']];
  P.say(['Filesystem          Type  '+(k?'kbytes':'blocks')+'     use   avail  %use  Mounted on'].concat(D.map(function(d){
    function n(x,w){return String(k?x/2:x).padStart(w)}
    return d[0].padEnd(21)+'efs'+n(d[1],9)+n(d[2],8)+n(d[3],8)+d[4].padStart(6)+'  '+d[5];
  })));
},'/bin');
/* the GL programs: with no DISPLAY set, the GL draws on the machine's own screen, the console's, where the owner's 4Dwm lets anyone's window
   in. So the program runs there, in the other room, and says nothing here; it runs until ctrl-c */
function onConsole(){P.queue(function(){return P.sleep(600e3)})}
cmd('gr_osview','graphical system monitor','gr_osview','shows what the machine is doing, in pictures, in a window on the screen.',onConsole);
P.stubs(['flight','buttonfly','dog','ideas','arena','newave','insect'],onConsole,{hidden:true});

/* a brief nod to the film; ctrl-c gets you out */
P.command({names:['access'],noHelpFlag:true,hidden:true,run:function(a){
  P.typeLine('access: PERMISSION DENIED.');
  if(!a.length)return;
  P.pause(500);
  for(var i=0;i<24;i++)P.typeLine("YOU DIDN'T SAY THE MAGIC WORD!");
}});

/* fsn: the file system as a city. Folders and files stand on a floor; the bigger the file, the
   taller the block. Arrows move, return goes in, backspace comes out, q leaves. */
function Fsn(S,done){
  var at=P.st.cwd,sel=0,msg='',first=true,items=[],CW=14,CH=9; /* a block's cell, in characters */
  function across(){return Math.max(1,Math.floor((S.cols-2)/CW))}
  function load(){
    var n=P.find(at,true),L=[];
    if(at!=='/')L.push({name:'..',node:n.parent,up:true});
    Object.keys(n.kids).sort().forEach(function(k){if(k.charAt(0)!=='.')L.push({name:k,node:n.kids[k]})});
    items=L;
    if(sel>=items.length)sel=Math.max(0,items.length-1);
  }
  function go(p){at=p;sel=0;load()}
  function hgt(it){
    var n=it.node;
    if(it.up)return 1;
    if(n.type==='d')return Math.min(4,1+Math.floor(Object.keys(n.kids).length/3));
    return Math.max(1,Math.min(5,Math.round(Math.log(1+P.fsize(n))/Math.LN10)));
  }
  function draw(){
    var W=S.cols,R=S.rows,cols=across(),rows=Math.max(1,Math.floor((R-4)/CH));
    var page=Math.floor(sel/(cols*rows)),C=S.grid(),i,y;
    function put(x,y0,s){for(var j=0;j<s.length;j++)if(y0>=0&&y0<R&&x+j>=0&&x+j<W)C[y0][x+j]=s.charAt(j)}
    put(0,0,'File System Navigator');put(Math.max(0,W-at.length-1),0,at);
    put(0,1,'-'.repeat(W-1));
    var curR=2,curC=0,startI=page*cols*rows,endI=Math.min(items.length,startI+cols*rows);
    for(i=startI;i<endI;i++){
      var pos=i-startI,x=1+(pos%cols)*CW,base=2+Math.floor(pos/cols)*CH+CH-3,it=items[i],h=hgt(it),dir=it.node.type==='d',tag=dir?'#':it.node.prot?'x':'=';
      put(x+1,base-h-1,' ____');
      put(x,base-h,'/____/|');
      for(y=base-h+1;y<=base-1;y++)put(x,y,'|'+tag.repeat(4)+'||');
      put(x,base,'|____|/');
      var label=it.name.length>12?it.name.slice(0,11)+'~':it.name;
      put(x,base+1,(i===sel?'>':' ')+label+(i===sel?'<':''));
      if(i===sel){curR=base+1;curC=x}
    }
    put(0,R-2,'-'.repeat(W-1));
    var it2=items[sel],info=it2?(it2.up?'parent folder':it2.node.type==='d'?'folder, '+Object.keys(it2.node.kids).length+' items':P.fsize(it2.node)+' bytes'+(it2.node.prot?', locked':'')):'empty';
    put(0,R-1,(msg||(first?"this is a unix system. you know this.":(it2?it2.name+': '+info:info))+'   arrows, return, backspace, q').slice(0,W-1));
    S.drawGrid(C,curR,curC);
    S.say(msg||(it2?it2.name+': '+info:'empty folder'));
  }
  function open(){
    var it=items[sel];
    if(!it)return;
    if(it.up){go(P.dirOf(at));return}
    if(P.unread(it.node).prot){msg=it.name+': permission denied';return} /* locked, or its mode does not let you read it */
    if(it.node.type==='d'){go((at==='/'?'':at)+'/'+it.name);return}
    if(it.node.bin){msg=it.name+': a program. this is not the moment.';return}
    var t=P.text(it.node);
    msg=it.name+': '+(t[0]||'(empty)');
  }
  load();draw();
  return {feed:function(k){
    var cols=across();
    msg='';first=false;
    if(k==='q'||k==='Q'||k==='Escape'||k==='C-c'){S.close();done();return}
    if(k==='ArrowRight'||k==='l')sel=Math.min(items.length-1,sel+1);
    else if(k==='ArrowLeft'||k==='h')sel=Math.max(0,sel-1);
    else if(k==='ArrowDown'||k==='j')sel=Math.min(items.length-1,sel+cols);
    else if(k==='ArrowUp'||k==='k')sel=Math.max(0,sel-cols);
    else if(k==='Enter')open();
    else if(k==='Backspace'){if(at!=='/')go(P.dirOf(at))}
    draw();
  },draw:draw};
}
P.command({names:['fsn'],help:'browse the files in pictures',path:'/usr/sbin',
  man:{what:'file system navigator',syn:'fsn',desc:['shows the file system as a landscape: folders and files stand as blocks, taller for bigger. the arrow keys move, return goes in, backspace comes out, and q leaves.'],bugs:['the real thing flies, in 3d. this is a serial line.']},
  run:function(){
    if(P.piped()){P.typeLine("fsn: can't open display",'err');return}
    P.program(Fsn);
  }});
/* the programs in progs.js, which load when first run, and their manual pages */
[['find','/bin','find files','find path-list predicate-list',['goes down each folder in the path-list, testing each file against the predicates. -print prints its name; -name pattern, -type c (d, f, c or b), -user name, -group name, -size n, -links n, -perm octal, -mtime n, -atime n, -ctime n, -newer file and -inum n test it; -exec command ; and -ok command ; run a command, {} standing for the name; -depth tests a folder after what is in it. ! negates, -o is or, and ( ) groups.']],
 ['diff','/bin','differential file comparator','diff [ -efbh ] file1 file2',['tells what lines must be changed in two files to bring them into agreement. lines of the form n1 a n3,n4, n1,n2 d n3 and n1,n2 c n3,n4 say what to add, delete or change, followed by the lines affected: < for the first file, > for the second.','','-e   an ed script that makes file2 from file1.','-f   the same, in the opposite order (not for ed).','-b   trailing blanks are ignored, and other strings of blanks compare equal.']],
 ['od','/bin','octal dump','od [ -bcdosx ] [ file ] [ [ + ]offset[ . ][ b ] ]',['dumps the file, a 16-bit word at a time, in the formats given: -b bytes in octal, -c bytes as characters, -d words in unsigned decimal, -o in octal (the default), -s in signed decimal, -x in hexadecimal. the offset says where to start: octal, or decimal with a ., times 512 with b.']],
 ['pg','/usr/bin','file perusal filter for soft-copy terminals','pg [ file ... ]',['shows the files a screenful at a time. after each, at its : prompt, return or space shows the next page and q quits. at the end of a file the prompt is (EOF):.']],
 ['more','/usr/bsd','file perusal filter for crt viewing','more [ -s ] [ name ... ]',['shows the text a screenful at a time, with --More-- at the bottom. space shows the next screen, return one more line, d half a screen, q quits.']],
 ['id','/usr/bin','print user and group ids and names','id',['prints your user id and group id, with their names.']],
 ['logname','/usr/bin','get login name','logname',['prints the name you logged in with, as LOGNAME has it.']],
 ['news','/usr/bin','print news items','news [ -a ] [ -n ] [ -s ] [ items ]',['prints the items in /usr/news that are newer than your last look, newest first. -a all of them, -n their names only, -s how many.']],
 ['lp','/usr/bin','send requests to a line printer','lp [ -d dest ] [ file ... ]',['sends the files to be printed.']],
 ['lpstat','/usr/bin','print line printer status information','lpstat [ -t ] [ -r ] [ -d ]',['tells the state of the print service: -r whether the scheduler is running, -d the default destination, -t all of it.']],
 ['tset','/bin','terminal dependent initialization','tset [ - ] [ -hrsuIQS ] [ -e[c] ] [ -k[c] ] [ -m [ident][test speed]:type ] [ type ]',['works out what terminal this is and sets the line up for it. the type is the one given, or what TERM says, or what /etc/ttytype gives for this line (a ? in front of it asks: return takes it); -m ident test speed:type maps a kind of line, at a speed (> = < @ !, 9600 and the like), to a type. a type /usr/lib/terminfo does not know is unknown.','',
  '-     print the type on the standard output.','-r    tell the type on the diagnostic output.','-s    print the commands that put TERM in the environment, for csh if SHELL ends in csh, otherwise for sh: eval `tset -s` uses them.','-S    print just the type.',
  '-e[c] set the erase character to c (default backspace); -k[c] the line kill character (default control-x). ^x is a control character, ^? delete.','-Q    do not say "Erase set to" and "Kill set to".','-I    send no initialization to the terminal.','-h    do not take the type from TERM.']],
 ['netstat','/usr/etc','show network status','netstat [ -a ] [ -i ] [ -r ]',['shows the active connections; -a the servers too, -i the network interfaces, -r the routing tables.']]
].forEach(function(c){P.later('progs.js',{names:[c[0]],path:c[1],noHelpFlag:true,man:{what:c[2],syn:c[3],desc:c[4]}})});
/* man, and the manual entries it prints (man.js), paged by more (progs.js); whatis and apropos are links to it */
P.later(['progs.js','man.js'],{names:['man'],path:'/usr/bin',help:'the manual',noHelpFlag:true,man:{what:'print entries from the on-line reference manuals; find manual entries by keyword',syn:'man [-cdwtpr] [-M path] [-T macropackage] [section] title ...'}});
['whatis','apropos'].forEach(function(n){P.later(['progs.js','man.js'],{names:[n],path:'/usr/bin',hidden:true,noHelpFlag:true})});
/* cc and what it makes (cc.js): the C compiler of the Development Option, C 3.10.1 */
P.later('cc.js',{names:['cc'],path:'/usr/bin',noHelpFlag:true,man:{what:'C compiler',syn:'cc [ option ] ... file ...',desc:[
  'compiles the C programs named (.c), through acpp, accom, ugen and as1, and links them with ld into a.out, which runs when its name is typed. by default the compiler takes ANSI C with the extensions (-xansi).','',
  '-c   suppress the loading phase: each .c leaves its .o.','-S   compile the programs named and leave their assembler, in files ending .s (with -O3 one file, u.out.s).','-o output   name the final output file output instead of a.out.','-g   produce the symbol table information for full symbolic debugging.','-O   invoke the global optimizer, uopt.',
  '-w   suppress warning messages.','-E   run only the preprocessor on the C files, and send the result to the standard output.','-Dname=def   define name to the preprocessor; -Uname removes it, -Idir looks for #include files in dir as well.',
  '-cckr, -ansi, -xansi   traditional K&R C, pure ANSI C (__STDC__ defined), ANSI C with the extensions (the default).','-lx   search the library libx.a: -lm the math library, -lgl_s the Graphics Library.']}});
var CCMAGIC='\u0001`\u0000\u0003'; /* what cc writes at the front of an a.out or .o: 0x0160, the MIPS big-endian magic number */
function ccMade(n){var L=n&&n.type==='f'&&n.bin&&P.body(n);return !!(L&&L.length&&L[0].slice(0,4)===CCMAGIC)}
P.runBin=function(n,words){ /* a program cc made: the kernel runs it, if it may */
  if(!ccMade(n))return false;
  if(!P.may(n,'x')){P.typeLine(words[0]+(P.bourne.sh()?': cannot execute':': Permission denied.'),'err');P.status(1);return true}
  var ok=false;
  P.queue(function(){return P.load(['cc.js']).then(function(x){ok=x})});
  P.queue(function(){if(!ok||!P.ccRun){P.typeLine(words[0]+': cannot execute','err');P.status(1);return}P.ccRun(n,words)});
  return true;
};
/* file: as /etc/magic has it. A MIPS a.out: "mipseb", its kind by the optional header's magic (0413 demand paged, 0407 executable), stripped
   or not, and its version stamp, the two bytes printed apart (- version 2. 10): IRIX 4.0.5's own programs are stripped, stamped 2.10 by
   the ld that built them; what the C 3.10.1 ld makes is stamped 3.12 (its stamp.h) and keeps its symbols. A core: "IRIX core dump" */
P.fileType=function(n){
  if(n.type!=='f'||n.dev)return null;
  if(ccMade(n))return P.body(n)[0].charCodeAt(7)===7?'mipseb executable not stripped - version 3. 12':'mipseb demand paged not stripped - version 3. 12';
  if(n.name==='core'&&n.bin)return 'IRIX core dump';
  if(n.bin)return 'mipseb demand paged stripped - version 2. 10';
  if(!P.fsize(n))return 'empty';
  return null;
};
/* login: the accounts IRIX shipped with nothing in the password field (/etc/passwd) come in without a password, each at its own home. lp's
   shell is sh; nuucp's is uucico, which as the called machine (HDB uucp's cico.c) sends its "Shere=" name, takes no notice of what is
   typed (no echo: the line is raw), and after 2 * MAXMSGTIME (66 seconds) with no uucp at the other end gives up, and the line hangs up */
P.openLogin=function(name){
  var r=P.colonRows('/etc/passwd').filter(function(x){return x[0]===name})[0];
  if(!r||r[1]!==''||r[0]==='root'||!r[5])return null;
  var home=r[5],shell=r[6]||'/bin/sh',o={name:name,home:P.find(home,true)&&P.find(home,true).type==='d'?home:'/'};
  if(/uucico$/.test(shell))o.run=function(){
    P.typeLine('Shere='+P.st.hostname);
    P.queue(function(){return new Promise(function(res){
      var over=false,t=setTimeout(function(){over=true;P.endRead(null)},66e3);
      (function again(){P.readLine('',true,true).then(function(){if(over){clearTimeout(t);res();return}again()})})();
    })});
    P.queue(function(){P.logout()});
  };
  else if(/\/sh$/.test(shell))o.after=function(){var d=P.bourne.depth();P.bourne.start();P.bourne.later(d,null,function(){P.logout()})};
  return o;
};

/* /bin/csh, everyone's login shell: csh at the terminal starts another, which reads ~/.cshrc (not .login: it is no login shell) and which
   exit or ^D ends; csh -c command and csh file [ arg ... ] run theirs with it, as a process of their own */
P.command({names:['csh'],path:'/bin',noHelpFlag:true,
  man:{what:'a shell (command interpreter) with C-like syntax',syn:'csh [ -c command ] [ file [ argument ... ] ]',desc:['the shell everyone here logs in to. with no arguments, a new one starts at the terminal; exit or ctrl-d ends it.','',
    '-c command   runs the command, then ends.','file   runs the commands in the file, with the arguments as $argv.']},
  run:function(a,raw,words){
    var w=words.slice(1);
    function own(fn){var back=P.keep();P.bourne.csh(fn);P.queue(back,true)}
    if(w[0]==='-c'){if(w.length>1)own(function(){P.runScript([w[1]],['csh'].concat(w.slice(2)))});return}
    if(w.length){
      var n=P.unread(P.find(w[0]));
      if(!n||n.type==='d'||n.prot){P.typeLine(w[0]+': '+(!n?'No such file or directory':n.type==='d'?'Is a directory':'Permission denied'),'err');P.status(1);return}
      own(function(){P.runScript(P.text(n),w.slice())});return;
    }
    if(P.stdin()||P.subshell()||P.inScript())return;
    P.bourne.start(true);
    var rc=P.find(P.st.home.replace(/\/$/,'')+'/.cshrc');
    if(rc&&rc.type==='f'&&!P.unread(rc).prot)P.runScript(P.text(rc),null,{name:'.cshrc'});
  }});
/* stty as SVR3's stty.c (IRIX's): -g prints the line's modes for a later stty to set again, in hexadecimal: the input, output, control and
   local modes, the 31 control characters (SVR3's 8, room for 7, SGI's 16) and the line discipline, as port 2 has them after the guest's
   .login (co_9600, intr ^C, echoe). The modes and characters its words name are taken; a speed runs the glass at it, as before */
P.setup(function(){
  var stty=P.cmds.stty;if(!stty)return;
  var MODES=/^-?(parenb|parodd|cs[5-8]|cstopb|hupcl|hup|cread|clocal|loblk|ignbrk|brkint|ignpar|parmrk|inpck|istrip|inlcr|igncr|icrnl|iuclc|ixon|ixany|ixoff|isig|icanon|xcase|echo|echoe|echok|echonl|noflsh|opost|olcuc|onlcr|ocrnl|onocr|onlret|ofill|ofdel|evenp|parity|oddp|raw|cooked|nl|lcase|LCASE|tabs|ek|sane|cr[0-3]|nl[01]|tab[0-3]|bs[01]|vt[01]|ff[01])$/;
  P.cmds.stty=function(a,raw,words){
    if(!a.length||P.teletype&&P.teletype())return stty.apply(this,arguments);
    if(a.length===1&&a[0]==='-g'){P.typeLine('506:1805:cbd:3b:3:1c:8:15:4:0:0:0:0:0:0:0:0:0:0:16:17:12:f:13:11:0:0:0:0:0:0:0:0:0:0:1');return}
    var speed=null;
    for(var i=0;i<a.length;i++){
      var m=a[i];
      if(/^(intr|quit|erase|kill|eof|eol|swtch|lnext|werase|rprnt|flush|stop|start)$/.test(m)){if(i+1<a.length)i++;continue}
      if(/^(0|50|75|110|134|150|200|300|600|1200|1800|2400|4800|9600|19200|38400|exta|extb)$/.test(m)){speed=m;continue}
      if(!MODES.test(m)){P.typeLine('unknown mode: '+m,'err');P.status(1);return}
    }
    if(speed!==null)stty.call(this,[speed],'stty '+speed,['stty',speed]);
  };
  /* hostname -s: the name without its domain (/usr/bsd/hostname, hostname.c 5.3 as SGI has it) */
  var hn=P.cmds.hostname;
  if(hn)P.cmds.hostname=function(a,raw,words){
    if(a[0]==='-s'){if(a.length>1)return hn.call(this,a.slice(1),raw,[words[0]].concat(words.slice(2)));P.typeLine(P.st.hostname.split('.')[0]);return}
    return hn.apply(this,arguments);
  };
  /* csh's eval: the words, read again as a command line (the guest's .login does eval `tset -s -Q`) */
  if(!P.cmds.eval)P.cmds.eval=function(a,raw,words){if(words.length>1)P.exec(words.slice(1).join(' '))};
});
/* /bin/sh is System V's Bourne shell, not csh: sh at the terminal starts one, which exit or ^D ends; sh file and sh -c run theirs with it */
P.setup(function(){P.bourne.wrapSh()});
})(window.Phosphor);
