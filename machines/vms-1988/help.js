/* PHOSPHOR-9 terminal: machine "vms-1988", the HELP facility: VAX/VMS V4.6's help libraries (SYS$HELP:*.HLB), read and shown
   as the librarian's LBR$OUTPUT_HELP shows them on a VT100. Loaded the first time HELP runs, with the library it needs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   A library is kept as its .HLP source, as LIBRARY/EXTRACT=* /HELP gives it back: "n NAME" begins a topic at level n, a line
   beginning with a slash begins a qualifier one level below the last numbered topic (under its Command_Qualifiers), and
   every other line is the text of the topic above it. As V4.6 shows them (simh's VAX-11/780, terminal VT100, width 80, page 24):
   - a topic: its name at two columns a level, after the names of the topics above it, each name followed by a blank line;
     its text two columns a level further in than its name, trailing blanks dropped. A qualifier's name has no blank line
     after it, and its text is only as far in as its name's level. A topic's own qualifiers follow its text in full.
   - the subtopics, if any: two blank lines, "Additional information available:", a blank line, the names in columns of
     eleven (a longer name takes two), seven to a line at the first level; the qualifiers of a subtopic (DIRECTORY's
     Command_Qualifiers) are listed after it, from a new line, and what follows them starts a new line too. A blank line.
   - every request starts on a cleared screen. A screen holds 20 lines; then two blank lines and "Press RETURN to continue
     ... ", where RETURN clears the screen and goes on, CTRL/Z leaves HELP, and anything else is the next request.
   - the prompt is then "<topics> Subtopic? " for a topic with subtopics, else the one the request was typed at ("Topic? "
     at the top). An empty line goes up a level, and leaves HELP from "Topic? ". "?" shows the level's topic again.
   - a topic not there: the topics that did match, "Sorry, no documentation on  <the request>" under them, and the list of
     what there is at that level; at the top only "  Sorry, no documentation on  NAME" and the list.
   - HELP alone shows the HELP topic's text with the list of every topic. */
Phosphor.setup(function(P){
'use strict';
var H=P.vmsHelp=P.vmsHelp||{};
H.src=H.src||{};
var TREES={};
function up(s){return String(s).toUpperCase()}
function sp(n){return n>0?' '.repeat(n):''}

function parse(src,keep){ /* keep: the text's trailing blanks, which EDT's HELP types and DCL's drops */
  var root={name:'',lv:0,text:[],kids:[]},stack=[root],num=0,cur=root;
  src.split('\n').forEach(function(l){
    var m=/^([1-9]) +(\S+)(.*)$/.exec(l),n;
    if(m){
      var lv=Math.min(+m[1],num+1);
      n={name:m[2],full:(m[2]+m[3]).replace(/\s+$/,''),lv:lv,text:[],kids:[],w:m[2].length+m[3].length}; /* name: the word a request matches; full: the whole line, as
        the lists and headings show it (SDA.HLB's "SET LOG filespec", r7-vms/vax/g3a2.txt); w: that with the blanks after it, as the list spaces it */
      stack[lv-1].kids.push(n);stack[lv]=n;stack.length=lv+1;num=lv;cur=n;return;
    }
    if(l.charAt(0)==='/'&&num){
      n={name:l.trim().split(/\s+/)[0],full:l.trim(),lv:num+1,q:true,text:[],kids:[],w:l.replace(/^\s+/,'').length};
      stack[num].kids.push(n);cur=n;return;
    }
    cur.text.push(keep?l:l.replace(/\s+$/,''));
  });
  return root;
}
H.tree=function(lib,keep){ /* the library, parsed the first time it is asked for */
  var k=lib+(keep?'\n+':'');
  if(!TREES[k]&&H.src[lib]){
    var t=parse(H.src[lib],keep);
    t.kids.sort(function(x,y){x=up(x.name);y=up(y.name);return x<y?-1:x>y?1:0}); /* the library's index is in order of the names */
    TREES[k]=t;
  }
  return TREES[k]||null;
};

/* the subtopics of a topic, as listed and as looked up: its own, each followed by that one's qualifiers */
function kids(n){
  var L=[];
  n.kids.forEach(function(k){
    if(k.q)return;
    L.push({n:k,q:false});
    k.kids.forEach(function(x){if(x.q)L.push({n:x,q:true})});
  });
  return L;
}
function own(n){return n.kids.filter(function(k){return k.q})} /* the qualifiers shown in full with their topic */
function list(n,ind,o){ /* "Additional information available:" and the names */
  var L=['','',sp(ind)+'Additional information available:',''],row='',was=null,lim=o.w-3;
  kids(n).forEach(function(e){
    var w=Math.ceil(((e.n.w||e.n.name.length)+1)/11)*11; /* a name written with a blank after it takes a column more: ANLRMSHLP's "Bucket_vbn ", however many (VAX/VMS V4.6, r7-vms/vax/g3vd.txt; MONITOR's "Parameters" and its 57 blanks, g3ve.txt) */
    if(row&&(ind+row.length+(e.n.full||e.n.name).length>lim||(was!==null&&was!==e.q))){L.push(sp(ind)+row.replace(/\s+$/,''));row=''}
    row+=(e.n.full||e.n.name).padEnd(w);was=e.q;
  });
  if(row)L.push(sp(ind)+row.replace(/\s+$/,''));
  return L;
}
function matches(word,ents){ /* a name, a part of one, or one with * and % in it; all that match */
  var W=up(word);
  if(/[*%]/.test(W)){
    var re=P.vmsWild(W); /* DCL's own matcher (commands.js) */
    return ents.filter(function(e){return re.test(up(e.n.name))});
  }
  return ents.filter(function(e){return up(e.n.name).indexOf(W)===0});
}
function name(e,i){var t=e.n.full||e.n.name;return i?t:up(t)} /* a first-level topic by its module name, in capitals; the list shows it as written */
function words(s){return String(s).trim().split(/\s+|(?=\/)/).filter(Boolean)}

/* a topic, shown: the chain of topics down to it, then its text, its own qualifiers and its subtopics. o.w: the width;
   o.b: how far in a first-level topic's text is (DCL's HELP 2, EDT's and PHONE's 0), the rest two columns a level more */
function show(chain,all,o,root){
  var L=[''],last=chain[chain.length-1],n=last.n,lv=chain.length,b=o.b-2;
  chain.slice(0,-1).forEach(function(e,i){L.push(sp(2*i)+name(e,i),'')});
  L.push(sp(2*(lv-1))+(root?'HELP':name(last,lv-1)));
  if(!last.q)L.push('');
  var pad=b+(last.q?2*(lv-1):2*lv);
  (root?root.text:n.text).forEach(function(t){L.push(t&&sp(pad)+t)});
  var Q=own(n);
  if(Q.length){Q.forEach(function(x){L.push(sp(2*lv)+(x.full||x.name));x.text.forEach(function(t){L.push(t&&sp(b+2*lv)+t)})})}
  var K=kids(n);
  if(all&&K.length){L.push('');K.forEach(function(e){if(!e.q)L=L.concat(show(chain.concat([e]),true,o))});return L}
  if(K.length)L=L.concat(list(n,b+2*lv,o),['']);
  else L.push('');
  return L;
}
function sorry(chain,said,o,tree){
  var b=o.b-2;
  if(!chain.length)return [sp(o.b)+'Sorry, no documentation on  '+said].concat(list(tree,o.b,o),['']);
  var c=chain,n=c[c.length-1].n,lead=c.slice(0,-1);
  if(!kids(n).length&&c.length>1){lead=c.slice(0,-2);n=c[c.length-2].n} /* nothing below the last one found: the list is the one above it */
  var L=[''];
  lead.forEach(function(e,i){L.push(sp(2*i)+name(e,i),'')});
  var lv=lead.length+1;
  L.push(sp(2*(lv-1))+name(c[c.length-1],c.length-1),sp(b+2*lv)+'Sorry, no documentation on  '+said);
  return L.concat(list(n,b+2*lv,o),['']);
}
/* a request at a level: the lines to show, and the level to ask at next */
H.lookup=function(tree,at,req,o){
  o=o||{w:80,b:2};
  var W=words(req),all=false,said=up(at.map(function(e){return e.n.name}).concat(W).join(' '));
  if(W.length&&/\.\.\.$/.test(W[W.length-1])){all=true;W[W.length-1]=W[W.length-1].slice(0,-3);if(!W[W.length-1])W.pop()}
  if(!W.length){var c0=at.length?at:[];
    if(!c0.length&&o.noroot)return {lines:['',sp(o.b)+'Information available:',''].concat(list(tree,o.b,o).slice(4),['']),at:at}; /* ANALYZE>'s HELP alone: the list (VAX/VMS V4.6, r7-vms/vax/g3va.txt) */
    return {lines:show(c0.length?c0:[{n:tree}],all,o,c0.length?null:H.root(tree)),at:at}}
  var found=[],fail=null;
  (function go(chain,i){
    var n=chain.length?chain[chain.length-1].n:tree;
    if(i===W.length){found.push(chain);return}
    var M=matches(W[i],kids(n).concat(own(n).map(function(x){return {n:x,q:true}})));
    if(!M.length){if(!fail||chain.length>fail.length)fail=chain;return}
    M.forEach(function(e){go(chain.concat([e]),i+1)});
  })(at.slice(),0);
  if(!found.length)return {lines:sorry(fail||at,said,o,tree),at:at,failed:true};
  var L=[];found.forEach(function(c){L=L.concat(show(c,all,o))});
  var last=found[found.length-1];
  return {lines:L,at:!all&&found.length===1&&kids(last[last.length-1].n).length?last:at};
};
H.root=function(tree){var h=tree.kids.filter(function(k){return up(k.name)==='HELP'})[0];return {text:h?h.text:[]}};
H.prompt=function(at){return at.length?at.map(function(e,i){return i?e.n.name:up(e.n.name)}).join(' ')+' Subtopic? ':'Topic? '};

/* DCL's HELP [topic...]: the session, on the glass. done() when it is left. flat: no screens, all of it at once and then the
   prompt, as MAIL's HELP shows MAILHELP; plain: flat, and the screen not cleared, as ANALYZE/RMS_FILE/INTERACTIVE's HELP
   (VAX/VMS V4.6, r7-vms/vax/g3va.txt) */
H.session=function(tree,req,done,noprompt,flat,plain){
  if(plain)flat=true;
  var at=[],o={w:80,b:2,noroot:plain};
  function leave(){done&&done()}
  function out(L,extra,then){ /* a cleared screen, 20 lines to it, and RETURN for the next */
    var i=0;
    if(!plain)P.clear();
    if(extra)P.say(['']);
    (function next(){
      var chunk=L.slice(i,flat?L.length:i+20);i+=chunk.length;P.say(chunk);
      if(i>=L.length){then(null);return}
      P.say(['','']);
      P.ask('Press RETURN to continue ... ',function(l){
        if(l===null||l===P.INT){leave();return}
        if(l.trim()){then(l);return}
        if(!plain)P.clear();next();
      });
    })();
  }
  function request(r,extra){
    var x=H.lookup(tree,at,r,o);
    out(x.lines,extra,function(typed){at=x.at;if(typed!==null)request(typed);else if(noprompt)leave();else ask()});
  }
  function ask(){
    P.ask(H.prompt(at),function(l){
      if(l===null||l===P.INT){leave();return}
      var t=l.trim();
      if(!t){if(!at.length){leave();return}at=at.slice(0,-1);ask();return}
      if(t==='?'){var x=H.lookup(tree,at,'',o);out(x.lines,true,function(typed){if(typed!==null)request(typed);else ask()});return}
      request(t);
    });
  }
  request(req||'');
};
/* HELP inside a utility that asks for nothing more (EDT's line mode, PHONE): the lines LBR gives for the request, no screens */
H.text=function(tree,req,b){return H.lookup(tree,[],req||'',{w:80,b:b||0}).lines};
});
