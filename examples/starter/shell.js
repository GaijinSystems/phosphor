/* PHOSPHOR-9 terminal: machine "starter", its shell: what a line typed at its prompt does.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   A machine brings its own shell, as this one does: Phosphor.shell(factory). The terminal calls factory(K) once, as
   the machine starts, and the object it returns is the machine's shell. Leave this file out and the machine has no
   shell: the glass says "no system installed." The other examples each have a copy of a Unix-like one, with pipes,
   variables and scripts, in their shell.js.

   K is what the terminal lends a shell. This one uses:
     K.CMDS          the commands, by name: what commands.js defines (each run(args, raw, words))
     K.PROFILE       the settings: K.PROFILE.notFound is the "not found:" line of machine.js
     K.SS            what the terminal and the shell share: K.SS.STATUS is the last command's exit status
     K.PH            Phosphor itself, for the commands' P
     K.queue(fn)     fn as the next step, after what is already printing
     K.typeLine(t, class)   print a line
     K.prompt()      the prompt again, once what is queued has run
   K, and what the terminal asks of a shell, are internal to the terminal and may change from one version to the next:
   "the shell" in engine/phosphor.js lists them. The one thing a shell must give back is run(line). */
(function(P){
'use strict';

P.shell(function(K){

  /* P.status(n), which the commands call: the exit status of the command running */
  K.PH.status=function(n){K.SS.STATUS=n};

  /* a line typed at the prompt: its first word is the command, the rest its arguments */
  function run(line){
    var words=line.trim().split(/\s+/).filter(Boolean);
    if(words.length){
      var name=words[0],cmd=Object.prototype.hasOwnProperty.call(K.CMDS,name)?K.CMDS[name]:null;
      K.queue(function(){
        K.SS.STATUS=0;K.SS.CURRENT=name; /* CURRENT: the command running, which names its errors */
        if(!cmd){K.typeLine(K.PROFILE.notFound.replace('%s',name),'err');K.SS.STATUS=127;return}
        try{cmd(words.slice(1),line,words)}
        catch(e){console.error(e);K.typeLine(name+': something went wrong.','err');K.SS.STATUS=1}
      });
    }
    K.prompt();
  }

  return {run:run};
});

})(window.Phosphor);
