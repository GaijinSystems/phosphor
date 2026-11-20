/* PHOSPHOR-9 terminal: machine "bsd-1987", two things worth finding: wargames and tunefs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. Their words are from the
   4.3BSD sources, copyright the Regents of the University of California. */
(function(P){
'use strict';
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
/* /bin/sh is the Bourne shell (4.3BSD's sh is V7's): sh at the terminal starts one, which exit or ^D ends; sh file and sh -c run theirs with it */
P.setup(function(){P.bourne.wrapSh()});
})(window.Phosphor);
