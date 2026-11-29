/* PHOSPHOR-9 terminal: machine "bsd-1987", two things worth finding: wargames and tunefs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. Their words are from the
   4.3BSD sources, copyright the Regents of the University of California. */
(function(P){
'use strict';
P.diskFull=function(by,nm,path){ /* a write that did not fit: the kernel's own line on the terminal first (ufs_alloc.c: uprintf("\n%s: write failed,
                                     file system is full\n")), then cp's perror of the file and cat's write error; the other programs (sort, tee,
                                     the shells' echo) leave it at that (under simh) */
  var E='No space left on device',k='\n'+(path&&/^\/usr\//.test(path)?'/usr':'/')+': write failed, file system is full';
  if(by==='cp'&&nm)return k+'\ncp: '+nm+': '+E;
  if(by==='cat')return k+'\ncat: write error: '+E;
  return k;
};
var GAMES=['adventure','backgammon','boggle','canfield','chess','cribbage','fish','fortune','hangman','mille','monop','rogue','snake','trek','wump','zork'];
P.command({names:['wargames'],path:'/usr/games',noHelpFlag:true,run:function(){
  P.ask('Would you like to play a game? ',function(l){
    var x=(l||'').trim();
    if(GAMES.indexOf(x)<0){P.typeLine('Funny, the only way to win is not to play at all');return}
    if(P.cmds[x])P.cmds[x]([],x,[x]);
    else P.typeLine('/usr/games/'+x+': not found','err');
  });
}});
P.command({names:['tunefs'],path:'/etc',
  man:{what:'tune up an existing file system',sec:8,syn:'tunefs tuneup-options special | filesys',desc:[
    'changes the dynamic parameters of a file system, which affect how it lays out blocks. the parameters which are to be changed are indicated by the flags given below:',
    '-a maxcontig   the maximum number of contiguous blocks that will be laid out before forcing a rotational delay (see -d below). the default value is one.',
    '-d rotdelay   the expected time (in milliseconds) to service a transfer completion interrupt and initiate a new transfer on the same disk.',
    '-e maxbpg   the maximum number of blocks any single file can allocate out of a cylinder group before it is forced to begin allocating blocks from another cylinder group.',
    '-m minfree   the percentage of space held back from normal users; the minimum free space threshold. the default value used is 10%.',
    '-o optimization   whether the file system tries to minimize the time spent allocating blocks (time), or the space fragmentation on the disk (space).'],bugs:[
    'this program should work on mounted and active file systems. because the super-block is not kept in the buffer cache, the changes will only take effect if the program is run on dismounted file systems. to change the root file system, the system must be rebooted after the file system is tuned.',
    '',
    "you can tune a file system, but you can't tune a fish."]},
  run:function(a){
    if(!a.length){P.typeLine('Usage: tunefs tuneup-options special-device','err');return}
    P.typeLine('tunefs: '+a[a.length-1]+': cannot open','err');
  }});
/* csh's login builtin (sh.func.c dologin): the shell becomes /bin/login on this terminal; login.c lets root in on tty02, which /etc/ttys
   marks secure, given root's password. Only the login shell may (islogin()): a csh started since, by csh or su, says "Not login shell.",
   for logout too. sh's login is its own, which execs /bin/login */
function notLogin(){
  if(P.bourne.sh())return false;
  if(P.cshKids()>0||P.suNow())return true;
  var S=P.bourne.shells();return S.length>0&&S[S.length-1].bash;
}
function notLoginSays(){P.typeLine('Not login shell.','err');P.status(1)}
P.command({names:['login'],path:'/bin',noHelpFlag:true,run:function(a){if(notLogin()){notLoginSays();return}P.relogin(a[0]||'')}});
P.setup(function(){var lo=P.cmds.logout;if(lo)P.cmds.logout=function(a,raw,w){if(notLogin()){notLoginSays();return}lo(a,raw,w)}});

/* /bin/csh (sh.c main): csh at the terminal starts another, which reads ~/.cshrc (not .login: it is no login shell; -f not that either) and
   which exit or ^D ends; ps shows it as -sh (csh). The options come first, in as many words as given: -c command runs the command, with any
   words after it as $argv and no $0 ("No file for $0."); -s, or no terminal, reads the standard input; else the first word left is a file
   of commands, run with the rest as $argv; -n reads them and runs nothing; -v and -x show a one-line command first. A csh of its own: what it
   sets and where it goes stay with it */
P.command({names:['csh'],path:'/bin',noHelpFlag:true,
  run:function(a,raw,words){
    var w=words.slice(1),o={},cmd=null;
    while(w.length&&w[0].charAt(0)==='-'&&w[0].length>1&&!o.b){
      var f=w.shift().slice(1);
      for(var i=0;i<f.length;i++){
        var c=f.charAt(i);o[c]=true;
        if(c==='c'){if(!w.length){P.status(0);return}cmd=w.shift()}
      }
    }
    function run(T,args){P.cshKid(function(){
      if(o.n)return;
      if((o.v||o.x||o.V||o.X)&&T.length===1)P.typeLine(T[0].trim().replace(/\s+/g,' '),'err'); /* verbose, echo: the command shown first */
      P.runScript(T,args);
    })}
    if(cmd!==null){run([cmd],[undefined].concat(w));return}
    if(!o.s&&!o.i&&w.length){
      var n=P.unread(P.find(w[0]));
      if(!n||n.prot){P.typeLine(w[0]+': '+(n?'Permission denied':'No such file or directory'),'err');P.status(1);return}
      run(n.type==='d'?[]:P.text(n),w.slice());return;
    }
    if(P.stdin()||P.subshell()||P.inScript()||o.s){P.input([],function(L){run(L,[undefined].concat(w))});return}
    P.bourne.start(true,words.slice(1).filter(function(x){return x.charAt(0)==='-'}).join(' '));
    if(o.f)return;
    var rc=P.find(P.st.home.replace(/\/$/,'')+'/.cshrc');
    if(rc&&rc.type==='f'&&!P.unread(rc).prot)P.runScript(P.text(rc),null,{name:'.cshrc'});
  }});
/* ---------- a.out: what cc, f77 and ld make. The file is a binary (bin, mode -rwxr-xr-x, no text) whose program is kept under its
   store key in this browser (P.save), as an object {lang:'c'|'f77'|..., ...} that the compiler's file (cc.js, f77.js) runs. csh runs it
   when its name is typed: a name with a / in it is that file, any other is looked for in each folder of PATH in turn (sh.exec.c), the
   first file of that name deciding. The engine runs a binary only by a command of its name, so each such name gets one here (sync),
   which runs the program, or what the name ran before when the file found first is not one of these. The programs themselves run in
   the 'a.out' command (cc.js), which loads with cc.js and f77.js the first time one runs ---------- */
var AOUT={},AKEY='bsd-aout/',ASKEY='bsd-asm/',WRAPPED={};
function hashOf(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return (h>>>0).toString(36)+s.length.toString(36)} /* a stored thing's name: by what it holds (cc.js's too) */
function isAout(n){return !!n&&n.type==='f'&&!!n.bin&&typeof n.store==='string'&&n.store.indexOf(AKEY)===0} /* a file holding one of ours */
function aoutObj(n){
  if(!isAout(n))return null;
  if(Object.prototype.hasOwnProperty.call(AOUT,n.store))return AOUT[n.store];
  var o=P.saved(n.store);return o&&typeof o==='object'?(AOUT[n.store]=o):null;
}
function aoutFind(word){ /* the file the word names, as csh finds it: null when there is none */
  if(word.indexOf('/')>=0){var n=P.find(word,true);return n&&n.type==='f'?n:null}
  var r=P.pathFind(word,P.execOk);return r?r.n:null;
}
function aoutKeep(n,obj){ /* n becomes the a.out holding obj */
  var k=AKEY+hashOf(JSON.stringify(obj));
  AOUT[k]=obj;P.save(k,obj);
  n.body=null;n.bin=true;n.store=k;delete n.raw;delete n.unstripped;
  tidy(true);
}
function tidy(wrap){ /* a.outs and objects no file holds any more are not kept, nor what cc -S noted of assembly language no file holds
                        (ASKEY and the text's hash, as cc.js's rememberAsm keeps it: the text starts as cc's does, LL0: or cc -g's .stabs).
                        wrap: sync() as well, in the same walk */
  var used=Object.create(null),list=P.saved(AKEY+'list'),done=Object.create(null),keep=[];
  if(!Array.isArray(list))list=[];
  list=list.filter(function(k){return typeof k==='string'&&(k.indexOf(AKEY)===0||k.indexOf(ASKEY)===0)&&k!==AKEY+'list'}); /* only our own keys: a list changed in storage deletes nothing else */
  walk(function(n,k){
    if(n.bin){if(isAout(n)){used[n.store]=1;if(wrap&&k!=='a.out')aoutWrap(k)}return}
    var L=n.body;
    if(Array.isArray(L)&&L.length&&(L[0]==='LL0:'||/^\t\.stabs\t/.test(L[0])))used[ASKEY+hashOf(P.bytes(n))]=1;
  });
  list.concat(Object.keys(used)).forEach(function(k){if(done[k])return;done[k]=1;if(used[k])keep.push(k);else{P.save(k,null);delete AOUT[k]}});
  P.save(AKEY+'list',keep);
}
function walk(f){ /* f(n, its name) for every file, however deep its directory (a list, not recursion: no depth is too deep); seen stops a loop */
  var seen=new Set(),todo=[P.root];
  while(todo.length){
    var d=todo.pop();if(seen.has(d))continue;seen.add(d);
    Object.keys(d.kids).forEach(function(k){var n=d.kids[k];if(n.type==='d'&&n.kids&&n!==d)todo.push(n);else if(n.type==='f')f(n,k)});
  }
}
function aoutWrap(name){
  if(WRAPPED[name]&&P.cmds[name]===WRAPPED[name])return;
  var before=P.cmds[name];
  var w=WRAPPED[name]=function(a,raw,words){
    var n=aoutFind(words&&words[0]||name);
    if(aoutObj(n)||!before){P.cmds['a.out'](a,raw,words);return}
    before(a,raw,words);
  };
  P.cmds[name]=w;
}
function sync(){walk(function(n,k){if(isAout(n)&&k!=='a.out')aoutWrap(k)})} /* a command for the name of each a.out in the file system */
/* csh's doexec and texec (sh.exec.c): each directory of path in turn is tried with execv; the first that fails for a reason other than
   ENOENT, as a file without x or a directory does with EACCES, is remembered, by the path it was tried as (the bare name for . or an
   empty entry), and when nothing ran pexerr prints that path and the error in place of "Command not found." */
function denied(word){
  if(!word||word.indexOf('/')>=0)return null;
  var r=P.pathFind(word,function(n){return n.type==='d'||n.type==='f'&&!P.execOk(n)});
  return !r?null:r.dir==='.'?word:r.path;
}
P.bsdAout={obj:aoutObj,find:aoutFind,keep:aoutKeep,sync:sync,tidy:function(){tidy(false)},hash:hashOf,ASKEY:ASKEY};
P.bsdBytes=function(n){return n.type==='d'?'':P.bytes(n)}; /* a file's bytes as read(2) gives them (a folder's: none), for the programs of progs.js, roff.js and ucb.js */
/* what the programs of progs.js, ucb.js and tools.js open and read with */
P.bsdIo={
  readable:function(f){var n=P.named(f),r=n&&P.unread(n);return n&&r&&!r.prot?n:null}, /* open(f, 0): the file by its full name, if it may be read (unread() gives a locked stand-in for one its mode does not let you read) */
  cannot:function(f){return P.named(f)?'Permission denied':P.why(f)}, /* perror() after readable() said no */
  open:function(t){return Object.assign([t],{open:true})}, /* text with no newline after it: a prompt */
  stdin:function(then){P.input([],function(L){then(P.joined(L))})}, /* the standard input, all of it */
  reader:function(){ /* a line at a time from the pipe or the file given with <, else from the keyboard; null at the end or an interrupt */
    var S=P.stdin();
    return function(prompt,then){
      if(!S){P.ask(prompt,function(l){then(l===P.INT?null:l)});return}
      if(prompt)P.say(P.bsdIo.open(prompt));
      var l=S.length?S.shift():null;P.queue(function(){then(l)});
    };
  }
};
P.setup(function(){
  setTimeout(sync,0); /* once the visitor's own files are back */
  ['mv','cp','ln'].forEach(function(c){var f=P.cmds[c];if(f)P.cmds[c]=function(a){ /* sync when what it copies, moves or links is an a.out or a directory */
    var go=Array.isArray(a)&&a.slice(0,-1).some(function(x){var n=P.find(x,true);return !!n&&(n.type==='d'||isAout(n))}),r=f.apply(this,arguments);
    if(go)P.queue(sync);return r}});
  var fb=P.fallback;
  P.fallback=function(word,raw,args,typed){ /* a name no command has: an a.out found in PATH */
    if(aoutObj(aoutFind(word))){P.cmds['a.out'](args,raw,[word].concat(args),typed);return true}
    if(fb&&fb.apply(this,arguments))return true;
    var den=denied(word);
    if(den){P.typeLine(den+': Permission denied.','err');P.status(1);return true}
    return false;
  };
});
/* A program that may compute for a long time (nroff and troff, awk, m4) runs in slices, with the page and the keyboard getting their
   turn between them, so that ^C reaches it as it reached the real one. slice() runs a part and says true once the program is done;
   on ^C, intr() ends it as the program's own SIGINT handler does (nroff's catch, m4's catchsig: caught) or as SIGINT kills it (awk), and
   gives the text of a line it had written part of, which shows before the echoed ^C. csh then says nothing more, and leaves 1 in
   $status, as after ^C stops any program; sh follows a child that died of it with a newline (service.c await()), and leaves 3 in $?.
   Into a file or a pipe its output goes in blocks (P.bsdBlocks) */
var SLICED=[];
P.bsdSliced=function(slice,intr,caught){
  var me={intr:intr,over:false,bg:!!(P.asideNow&&P.asideNow()),piped:P.piped(),caught:!!caught};
  function end(){me.over=true;var i=SLICED.indexOf(me);if(i>=0)SLICED.splice(i,1)}
  function step(){
    if(me.over)return;
    if(me.piped&&P.statusNow()===141){end();return} /* a write met a reader that has gone: SIGPIPE ends it (nroff's catch too) */
    var t0=Date.now(),k=0,done;
    try{do done=slice();while(!done&&Date.now()-t0<30&&++k<64)}
    catch(e){end();throw e}
    if(done){end();return}
    var ran=false;
    P.queue(function(){return P.sleep(4)});
    P.queue(function(){ran=true;return step()}).then(function(){if(!ran)end()}); /* not run: the pipeline it was in has ended */
  }
  if(me.piped&&P.statusNow()===141)P.status(0); /* a SIGPIPE before it is not its own */
  SLICED.push(me);step();
};
/* ^Z stops the program running in the foreground: from then on it is a job, stopped or (after bg) running in the background, and a
   ^C typed later is not its (after fg, csh gives the ^C to the job itself). Where ^Z stops nothing (sh has no job control) it stays */
window.addEventListener('keydown',function(e){
  if(!e.ctrlKey||(e.key||'').toLowerCase()!=='z'||!SLICED.length)return;
  var fg=SLICED.filter(function(s){return !s.bg}),stopped=function(){return P.jobs().filter(function(r){return r.stopped}).map(function(r){return r.pid}).join()},was=stopped();
  setTimeout(function(){if(stopped()!==was)fg.forEach(function(s){s.bg=true})},0); /* once the shell has made it a stopped job */
},true);
/* stdio's full buffering into a file or a pipe (st_blksize, 8192 on 4.3BSD's file system; nroff's own OBUFSZ is 8192 too): of the text a
   program has written and not yet sent, what fills whole blocks, to go now; the rest waits for more, or for the end. On ^C a program
   that dies of it (awk), or throws its buffer away (nroff's done3), loses that rest: real 4.3BSD's files end at a multiple of 8192 then */
P.bsdBlocks=function(t){return t.length-t.length%8192};
/* csh after any program the ^C ends (one it ran, or a job fg brought back): the tty's ^C at the start of the line after the program's
   last whole line, or after what was typed to it, and the prompt straight after it in that line, with 1 in $status (the real one:
   "sleep 30" / "^Cmyname# ", "cat" / "ab^Cmyname# ", and after fg the same under the job's name) */
function cshInt(){P.queue(function(){P.status(1)},true);return {says:'^C',fresh:true,same:true}}
var I0=P.onInterrupt;
P.onInterrupt=function(t){
  var fg=SLICED.filter(function(s){return !s.bg});
  if(t||!fg.length||P.atPrompt()){ /* at the prompt no program is running: nothing to end */
    var r=I0?I0.apply(this,arguments):null;
    return r==null&&!t&&!P.atPrompt()&&!P.bourne.v7sh()&&!document.getElementById('full')?cshInt():r;
  }
  var says='',k=0;
  fg.forEach(function(s){s.over=true;SLICED.splice(SLICED.indexOf(s),1);var x=s.intr();if(x&&!s.piped)says+=x;if(s.caught)k++});
  P.queue(function(){P.status(1)},true);
  return {says:says+'^C',fresh:true,caught:k};
};
/* /bin/sh is the Bourne shell (4.3BSD's sh is V7's): sh at the terminal starts one, which exit or ^D ends; sh file and sh -c run theirs with it */
P.setup(function(){P.bourne.wrapSh()});
})(window.Phosphor);
