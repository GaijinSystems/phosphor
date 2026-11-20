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
cmd('versions','list installed software','versions','lists the software installed on this machine.',function(){
  P.say(['I = Installed, R = Removed','','   Name                 Date      Description','I  eoe1                 11/20/92  Execution Only Environment 1, 4.0.5','I  eoe2                 11/20/92  Execution Only Environment 2, 4.0.5','I  dev                  11/20/92  Development System, 4.0.5','I  demos                11/20/92  Graphics Demonstrations, 4.0.5','I  4Dwm                 11/20/92  4Dwm Window Manager, 4.0.5']);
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
 ['netstat','/usr/etc','show network status','netstat [ -a ] [ -i ] [ -r ]',['shows the active connections; -a the servers too, -i the network interfaces, -r the routing tables.']],
 ['cc','/usr/bin','MIPS C compiler','cc [ option ] ... file ...',['compiles and links the C files named, into a.out unless -o names it; -c stops at the object file. programs that use the Graphics Library link with -lgl_s.']]
].forEach(function(c){P.later('progs.js',{names:[c[0]],path:c[1],noHelpFlag:true,man:{what:c[2],syn:c[3],desc:c[4]}})});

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
/* /bin/sh is System V's Bourne shell, not csh: sh at the terminal starts one, which exit or ^D ends; sh file and sh -c run theirs with it */
P.setup(function(){P.bourne.wrapSh()});
})(window.Phosphor);
