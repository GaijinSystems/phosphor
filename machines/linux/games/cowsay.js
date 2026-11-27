/* PHOSPHOR-9 terminal: cowsay and cowthink. The program is written for this terminal; the cows are the .cow
   files in /usr/share/cowsay/cows, read as the real cowsay reads them (see fs.js for the default cow's notice).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var COWS='/usr/share/cowsay/cows';
var MODES={b:['==','  '],d:['xx','U '],g:['$$','  '],p:['@@','  '],s:['**','U '],t:['--','  '],w:['OO','  '],y:['..','  ']};
function untab(s){var o='';for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='\t')o+=' '.repeat(8-o.length%8);else o+=c}return o}
function fill(L,w){ /* as Perl's Text::Wrap fill: a paragraph starts at a line that begins with white space; each is reflowed */
  var paras=L.map(untab).join('\n').split(/\n\s+/),R=[];
  paras.forEach(function(p,i){
    if(i)R.push('');
    var line='';
    p.replace(/\s+/g,' ').trim().split(' ').forEach(function(word){
      while(word.length>=w){if(line){R.push(line);line=''}R.push(word.slice(0,w-1));word=word.slice(w-1)}
      if(!word)return;
      if(line&&line.length+1+word.length>=w){R.push(line);line=word}
      else line=line?line+' '+word:word;
    });
    R.push(line);
  });
  return R;
}
function cow(name){ /* the picture, from the cowfile, or null when there is none to find. Perl's do of a file it cannot read (or, named with a /,
  one that is not there) fails without a word, and the cow is empty: only the balloon */
  var path=name.indexOf('/')>=0,n=P.find(path?name:COWS+'/'+name.replace(/\.cow$/,'')+'.cow');
  if(!path&&(!n||n.type==='d'))return null;
  if(!n||n.type==='d'||n.prot||!P.may(n,'r'))return [];
  var T=P.text(n),a=-1,b=-1,tag=null,m;
  T.forEach(function(l,i){if(a<0&&(m=/\$the_cow\s*=\s*<<\s*"?(\w+)"?/.exec(l))){a=i;tag=m[1]}else if(a>=0&&b<0&&l===tag)b=i}); /* the here-document, whatever it ends with */
  if(a<0||b<0)return null;
  var pic=T.slice(a+1,b);
  pic.chop=T.slice(0,a).some(function(l){return /^\$extra\s*=\s*chop\(\$eyes\);/.test(l)}); /* three-eyes.cow: $eyes .= ($extra x 2), its last eye twice more */
  return pic;
}
function err(s){s.split('\n').forEach(function(l){P.typeLine(l,'err')})}
P.command({names:['cowsay','cowthink'],noHelpFlag:true,run:function(a,raw,w){ /* --help is getopts' own */
  var z=w[0].indexOf('/')>=0?w[0]:'/usr/games/'+w[0],me=z.replace(/^.*\//,''),think=/think/i.test(z),args=w.slice(1); /* $0: the path the shell ran it by; $progname its last part */
  var OPTS='bde:f:ghlLnNpstT:wW:y',O={e:'oo',f:'default.cow',n:0,T:'  ',W:40},m,pos;
  /* Getopt::Std 1.14's getopts(): an option it does not know is warned of and left behind; --help and --version are answered
     on standard error, and it goes on (no $STANDARD_HELP_VERSION); an option's missing argument is undef */
  while(args.length&&(m=/^-([\s\S])([\s\S]*)$/.exec(args[0]))){
    var f=m[1],rest=m[2];
    if(args[0]==='--'){args.shift();break}
    if((pos=OPTS.indexOf(f))>=0){
      if(OPTS.charAt(pos+1)===':'){args.shift();if(rest==='')rest=args.shift();O[f]=rest}
      else{O[f]=1;if(rest==='')args.shift();else args[0]='-'+rest}
      continue;
    }
    if(f==='-'&&(rest==='help'||rest==='version')){
      err(z+' version [unknown] calling Getopt::Std::getopts (version 1.14 [paranoid]),\nrunning under Perl version 5.40.1.');
      if(rest==='help')err('\nUsage: '+me+' [-OPTIONS [-MORE_OPTIONS]] [--] [PROGRAM_ARG1 ...]\n\nThe following single-character options are accepted:\n\tWith arguments: -e -f -T -W\n\tBoolean (without arguments): -b -d -g -h -l -L -n -N -p -s -t -w -y\n\nOptions may be merged together.  -- stops processing of options.\nSpace is not required between options and their arguments.');
      err("  [Now continuing due to backward compatibility and excessive paranoia.\n   See 'perldoc Getopt::Std' about $Getopt::Std::STANDARD_HELP_VERSION.]");
      args.shift();continue;
    }
    err('Unknown option: '+f);
    if(rest!=='')args[0]='-'+rest;else args.shift();
  }
  function usage(){err('cow{say,think} version 3.03, (c) 1999 Tony Monroe\nUsage: '+me+' [-bdgpstwy] [-h] [-e eyes] [-f cowfile] \n          [-l] [-n] [-T tongue] [-W wrapcolumn] [message]');P.queue(function(){P.status(255)})} /* display_usage(): die */
  if(O.h){usage();return}
  if(O.l){
    var d=P.find(COWS,true);
    var R=['Cow files in '+COWS+':'],cur=''; /* Text::Wrap's wrap(), its 76 columns: lines of 75 at most */
    (d?Object.keys(d.kids).filter(function(k){return /\.cow$/.test(k)}).map(function(k){return k.replace(/\.cow$/,'')}).sort():[]).forEach(function(k){if(cur&&cur.length+1+k.length>75){R.push(cur);cur=k}else cur=cur?cur+' '+k:k});
    P.say(R.concat([cur]));P.queue(function(){P.status(0)});
    return;
  }
  var eyes=String(O.e===undefined?'':O.e).slice(0,2),tongue=String(O.T===undefined?'':O.T).slice(0,2),file=O.f===undefined?'':O.f,W=Math.max(2,parseInt(O.W,10)||40),keep=!!O.n;
  'bdgpstwy'.split('').forEach(function(k){if(O[k]){eyes=MODES[k][0];if(k==='d'||k==='s')tongue=MODES[k][1]}}); /* construct_face(): in this order, whatever order they were given in */
  function draw(L){
    var pic=cow(file); /* get_cow(), once the words are read */
    if(!pic){err(me+': Could not find '+file+' cowfile!');P.queue(function(){P.status(2)});return} /* die(): $! is ENOENT, 2 */
    if(pic.chop)eyes=eyes.slice(0,-1)+eyes.slice(-1).repeat(3);
    L=keep?L.map(untab):fill(L,W);
    if(!L.length)L=[''];
    var n=L.reduce(function(m,l){return Math.max(m,l.length)},0),R=[' '+'_'.repeat(n+2)];
    L.forEach(function(l,k){
      var e=think?['(',')']:L.length===1?['<','>']:!k?['/','\\']:k===L.length-1?['\\','/']:['|','|'];
      R.push(e[0]+' '+l.padEnd(n)+' '+e[1]);
    });
    R.push(' '+'-'.repeat(n+2));
    var V={thoughts:think?'o':'\\',eyes:eyes,tongue:tongue}; /* Perl's escapes first, then the variables; a function, so $$ eyes stay $$ */
    pic.forEach(function(l){R.push(l.replace(/\\(.)/g,'$1').replace(/\$(?:\{(thoughts|eyes|tongue)\}|(thoughts|eyes|tongue))/g,function(m,k,j){return V[k||j]}))});
    P.say(R);P.queue(function(){P.status(0)});
  }
  if(args.length&&args[0]!==''&&args[0]!=='0'){if(keep){usage();return}draw([args.join(' ')])} /* slurp_input(): unless ($ARGV[0]) it reads standard input; -n with words is a usage error */
  else P.input([],draw);
}});
})(window.Phosphor);
