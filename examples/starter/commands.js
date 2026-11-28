/* PHOSPHOR-9 terminal: machine "starter", its commands.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   Each command is one Phosphor.command({...}) call:
     names   what can be typed; the first is the one help lists
     help    one line for help (and for SET-UP's HELP page); leave it out to keep a command hidden
     run     what it does: run(args, raw, words). args are the words after the name, raw the whole line as typed.

   What a command can use, from the terminal (P below):
     P.say(lines)         print lines: each a string, or [text, class] (class 'dim', 'err', ...)
     P.typeLine(text)     print one line
     P.status(n)          the command's exit status (0: it worked); shell.js gives it
     P.find(path)         a file or folder, or null: {type:'f' or 'd', kids (a folder's), body (a file's lines),
                          prot (true: a file the site locks with protected:, which no one may read)}
     P.st                 the session: P.st.cwd (the current folder), P.st.user
     P.now()              the machine's clock, a Date in the machine's year
     P.p2(n)              a number as two digits
     P.help()             the commands that have help lines, as [name, help]
   The machines in examples/ use many more; look at their commands.js files for what they do. */
(function(P){
'use strict';

/* help: every command that has a help line, in two columns */
P.command({names:['help','?'],help:'list the commands',run:function(){
  var L=P.help().sort(function(a,b){return a[0]<b[0]?-1:1});
  P.say(['commands:'].concat(L.map(function(h){return '  '+h[0].padEnd(8)+' '+h[1]})));
}});

/* hello: a command that takes an argument */
P.command({names:['hello'],help:'say hello (hello name)',run:function(a){
  P.typeLine('hello, '+(a[0]||P.st.user)+'.');
}});

/* date: the machine's clock, which runs in the year the catalog gives it */
P.command({names:['date'],help:'show the date and time',run:function(){
  var d=P.now();
  P.typeLine(d.toDateString().toLowerCase()+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes()));
}});

/* ls: the names in the current folder; files come from == file: == sections in machine.js and site/ */
P.command({names:['ls','dir'],help:'list the files here',run:function(){
  var here=P.find(P.st.cwd),names=here&&here.kids?Object.keys(here.kids).filter(function(n){return n.charAt(0)!=='.'}).sort():[];
  P.say(names.length?names:[['(no files.)','dim']]);
}});

/* cat: a file's lines; an error, and a non-zero status, when there is no such file or it is locked */
P.command({names:['cat','type'],help:'show a file (cat name)',run:function(a){
  if(!a[0]){P.typeLine('cat what?','err');P.status(1);return}
  var f=P.find(a[0]);
  if(!f||f.type!=='f'){P.typeLine(a[0]+': no such file.','err');P.status(1);return}
  if(f.prot){P.typeLine(a[0]+': permission denied.','err');P.status(1);return}
  var body=typeof f.body==='function'?f.body():f.body;
  P.say(Array.isArray(body)?body:[]);
}});

})(window.Phosphor);
