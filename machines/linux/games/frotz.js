/* PHOSPHOR-9 terminal: frotz, the command that starts a story file on the Z-machine in machines/shared/zmachine.js.
   Written for this terminal; its usage, version and error texts are Frotz 2.55's (Stefan Jokisch, David Griffith and others,
   GNU GPL v2 or later). Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. The stories have their own notices, in machines/shared/zork*-story.js. */
(function(P){
'use strict';
function usage(){ /* Frotz 2.55's usage (ux_init.c), as Debian's curses build prints it */
  P.say(["FROTZ V2.55 - Curses interface.  Audio output enabled.",
    "An interpreter for all Infocom and other Z-Machine games.",
    "",
    "Syntax: frotz [options] story-file [blorb file]",
    "  -a   watch attribute setting    \t -o   watch object movement",
    "  -A   watch attribute testing    \t -O   watch object locating",
    "  -b <colorname> background color \t -p   plain ASCII output only",
    "  -c # context lines              \t -P   alter piracy opcode",
    "  -d   disable color              \t -q   quiet (disable sound effects)",
    "  -e   enable sound               \t -r # right margin",
    "  -E <style> emphasis style       \t -R <path> restricted read/write",
    "  -f <colorname> foreground color \t -s # random number seed value",
    "  -F   Force color mode           \t -S # transcript width",
    "  -h # text height                \t -t   set Tandy bit",
    "  -i   ignore fatal errors        \t -u # slots for multiple undo",
    "  -I # interpreter number         \t -v   show version information",
    "  -l # left margin                \t -w # text width",
    "  -L <file> load this save file   \t -x   expand abbreviations g/x/z",
    "  -m   enable mouse support       \t -Z # error checking (see below)",
    "",
    "Error checking: 0 none, 1 first only (default), 2 all, 3 exit after any error.",
    "For more options and explanations, please read the manual page.",
    ""]);
}
function locate(x){ /* as given, then along INFOCOM_PATH when it has no / */
  var n=P.find(x);
  if(n||x.indexOf('/')>=0)return n;
  var dirs=(P.env.INFOCOM_PATH||'').split(':').filter(Boolean);
  for(var i=0;i<dirs.length;i++){n=P.find(dirs[i]+'/'+x);if(n)return n}
  return null;
}
P.command({names:['frotz'],run:function(a,raw,w){
  var args=w.slice(1),file=null;
  for(var i=0;i<args.length;i++){
    var x=args[i],m;
    if(x==='-v'){P.say(['FROTZ V2.55     Curses interface.  Audio output enabled.','Commit date:    2025-02-01 14:36:37 -0800','Git commit:     acf205585a9472d27c07c0fe62da4b8bc89d1ec7','Notes:          Official release.',
      '  Frotz was originally written by Stefan Jokisch.','  It complies with standard 1.1 of the Z-Machine Standard.','  It was ported to Unix by Galen Hazelwood.',
      '  It is distributed under the GNU General Public License version 2 or','    (at your option) any later version.','  This software is offered as-is with no warranty or liability.',
      '  The core and Unix port are maintained by David Griffith.',"  Frotz's homepage is https://661.org/proj/if/frotz/",'']);return}
    if((m=/^-([bcEfhIlLrRsSuwZ])$/.exec(x))){i++;continue} /* an option that takes the next word */
    if(/^-./.test(x)){if(/^-[aAdeFimoOpPqtx]+$/.test(x))continue;usage();return} /* zgetopt: anything else is the usage */
    if(!file)file=x;
  }
  if(!file){usage();return}
  var n=locate(file);
  function fatal(m){['','Fatal error: '+m,''].forEach(function(l){P.typeLine(l,'err')});P.status(1)} /* os_fatal: on the curses screen's way out */
  if(!n||n.type==='d'||n.prot){fatal('Cannot open story file');return}
  if(!n.story){fatal('Story file read error');return}
  var story=n.story,ok=false;
  P.queue(function(){return P.load(['../shared/'+story+'-story.js']).then(function(x){ok=x})});
  P.queue(function(){
    if(ok&&P.zmachine)P.zmachine.play(story);
    else P.typeLine('frotz: cannot execute','err');
  });
}});
})(window.Phosphor);
