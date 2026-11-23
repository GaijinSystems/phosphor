/* PHOSPHOR-9 terminal: machine "multics-1981", the hierarchy damaged and put right again (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   Multics guards its storage system with access control lists, so what a user can harm is what his ACLs let him modify:
   - the guest has sma on his home directory and nothing more: he can delete what is in it (kept in this browser by
     commands.js), but not the home itself, which needs modify on >udd>Guest.
   - Repair.SysAdmin has what *.SysAdmin.* is given: sma on >system_library_standard, >system_control_1,
     >user_dir_dir, >system_library_tools and >daemon_dir_dir, and only s on >system_library_1 and on the root, so the
     hardcore's library and the top directories themselves are out of his reach (list_acl, and delete_dir >sc1 and >udd
     refused with "Incorrect access to directory containing entry.", seen on MR12.8 under the DPS8M simulator). What he
     deletes, renames or names otherwise outside the guest's home is kept here too, and stays so after a reload; a
     login whose home directory he has deleted has no working directory ("initialize_process_: ... Could not set
     working directory to home directory", MR12.8).
   - a command is found in the libraries by name: once its bound segment, or the name, has been deleted, "Segment x not
     found." (commands.js).
   - the answering service initiates the segments in >sc1 it runs on when the system comes up. With the installation
     parameters, the SAT or the channel definition table deleted it cannot (MR12.8: "as_init_: Entry not found. Could not
     initiate >system_control_1>sat.", then "as_init_: Answering Service initialization failed."), so no line is
     answered and nobody can log in. The first two have their safety switch on, and delete asks before it deletes them.
     With the terminal type table deleted the answering service starts, but a line that dials up is never greeted.
   - the way back is the era's: the operator shuts down to BOS (the Bootload Operating System, before BCE replaced it),
     whose RESTOR puts the disks back as its last SAVE tapes have them, and BOOT starts Multics again from them. The
     hierarchy is then as it came: the site's files there, the visitor's gone. BOS's ready message is the one in its
     source (setup.alm, "bos ^a^a at ^d:^d:^d ^a ^a ^d/^d/^d"); the rest of its dialogue here is shortened. */
(function(P){
'use strict';
var M=P.multics,W=null,SYS0=null,VITAL=['installation_parms','sat','cdt','ttt']; /* what as_init_ needs first, in that order (MR12.8) */
var SC1='/system_control_1',BOSV='10.2'; /* BOS's version in its ready message: unverified for 1980 */
function dim(t){P.typeLine(t,'dim')}
function node(p){return P.find(p,true)}
function names(n){return M.namesOf(n).slice()}
function inGuest(p){var h=P.profile.home||'';return !!h&&(p===h||p.indexOf(h+'/')===0)}

P.setup(function(){W=P.wreck;W.boot=start});

/* ---------- the hierarchy at the start, and what Repair has changed in it since ---------- */
function snap(){ /* every entry outside the guest's home, by its first name */
  var L=[],seen=new Set();
  (function walk(d,at){Object.keys(d.kids).forEach(function(k){
    var n=d.kids[k];if(seen.has(n))return;seen.add(n);
    var p=(at==='/'?'':at)+'/'+M.namesOf(n)[0];
    if(inGuest(p))return;
    L.push({p:p,n:n,nm:names(n).join(' ')});
    if(n.type==='d')walk(n,p);
  })})(P.root,'/');
  return L;
}
function where(n){ /* its path now, or null once it is no longer in the hierarchy */
  var p=P.pathOf(n);
  return node(p)===n?p:null;
}
M.sysChanged=function(){
  if(!SYS0||!W.on)return;
  var gone=[],moved=[],lost=new Set();
  SYS0.forEach(function(e){
    var now=where(e.n),up=e.p.slice(0,e.p.lastIndexOf('/'));
    if(!now){lost.add(e.p);if(!lost.has(up))gone.push(e.p);return}
    var nm=names(e.n).join(' ');
    if(now!==e.p||nm!==e.nm)moved.push([e.p,now.slice(0,now.lastIndexOf('/'))||'/',nm]);
  });
  var h=P.profile.home,hu=h.slice(0,h.lastIndexOf('/'));
  if(!node(h)&&!lost.has(hu)&&gone.indexOf(hu)<0)gone.push(h); /* the guest's home itself */
  var s=W.state()||{};
  if(!gone.length&&!moved.length&&!s.gone&&!s.moved)return;
  W.mark({gone:gone,moved:moved});
};
function apply(s){ /* what was kept: deleted again, renamed again */
  (Array.isArray(s.gone)?s.gone:[]).forEach(function(p){
    var n=typeof p==='string'&&node(p);
    if(n&&n!==P.root&&n.parent)names(n).forEach(function(x){delete n.parent.kids[x]});
  });
  (Array.isArray(s.moved)?s.moved:[]).forEach(function(m){
    if(!Array.isArray(m)||typeof m[0]!=='string'||typeof m[1]!=='string'||typeof m[2]!=='string')return;
    var n=node(m[0]),to=node(m[1]),nm=m[2].split(' ').filter(function(x){return /^[\w.$-]{1,32}$/.test(x)});
    if(!n||n===P.root||!to||to.type!=='d'||!nm.length)return;
    names(n).forEach(function(x){if(n.parent.kids[x]===n)delete n.parent.kids[x]});
    n.parent=to;n.name=nm[0];n.names=nm;
    nm.forEach(function(x){to.kids[x]=n});
  });
  if(!node(P.profile.home))M.homeGone=true; /* the guest logs in with no working directory (commands.js) */
}

/* ---------- the start ---------- */
function missing(){ /* the first of the answering service's segments it cannot initiate, or null */
  for(var i=0;i<VITAL.length;i++){var n=node(SC1+'/'+VITAL[i]);if(!n||n.type!=='f')return VITAL[i]}
  return null;
}
function start(){
  M.libs0();
  SYS0=snap();
  var s=W.state();
  if(s&&s.restored){reload();return true} /* the disks restored, and the machine started again before BOOT: as new */
  if(s)apply(s);
  var m=missing();
  if(!m)return false;
  P.queue(function(){
    if(m==='ttt')dim('(the line does not answer. the system has come up, and the answering service with it, but without the terminal type table no terminal is answered.)');
    else{dim('(the line does not answer: the answering service has not started. at the operator\'s console:)');up(m)}
    dim('(the operator shuts the system down to BOS. the way back is the last save of the disks: restor, then boot.)');
    bos();
  });
  return true;
}
function stamp(){var n=P.now();return ' '+P.p2(n.getHours())+P.p2(n.getMinutes())+'   as   '} /* the answering service's lines in the log, as the console shows them */
var WHY={ /* what as_init_ says of each, on MR12.8 */
  installation_parms:['as_init_: Entry not found. Could not initiate >system_control_1>installation_parms.'],
  sat:['as_init_: Entry not found. Could not initiate >system_control_1>sat.'],
  cdt:['multiplexer_mgr_$init: Entry not found. cdt_mgr_$init failed.','as_init_: Entry not found. Calling multiplexer_mgr_$init.']};
function up(m){ /* Multics comes up as far as the answering service, which cannot start */
  P.typeLine('Multics MR8.0 - '+M.dt(P.now()));
  WHY[m].forEach(function(t){P.typeLine(stamp()+t)});
  P.typeLine('');
  P.typeLine('********************');
  P.typeLine(stamp()+'as_init_: Answering Service initialization failed.');
  P.typeLine('');
}
function ready(){ /* setup.alm's ready message */
  var n=P.now(),D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  P.typeLine('bos '+BOSV+' at '+n.getHours()+':'+P.p2(n.getMinutes())+':'+P.p2(n.getSeconds())+' '+M.zone()+' '+D[n.getDay()]+' '+(n.getMonth()+1)+'/'+n.getDate()+'/'+P.p2(n.getFullYear()%100));
}
function bos(){ready();ask()}
function ask(){P.ask('',function(l){if(l===null||l===P.INT){ask();return}command(String(l).trim().toLowerCase())},true)}
function command(l){
  var w=l.split(/\s+/)[0];
  if(!w){ask();return}
  if(w==='restor'){
    dim('(the operator mounts the save tapes.)');
    P.pause(5000); /* the tapes move */
    P.queue(function(){W.mark({restored:true});bos()});
    return;
  }
  if(w==='boot'){
    if((W.state()||{}).restored){reload();return}
    P.pause(2500);
    P.queue(function(){var m=missing()||VITAL[1];if(m==='ttt')dim('(the system comes up; the line still does not answer. the operator shuts down to BOS again.)');else{up(m);dim('(the operator shuts down to BOS again.)')}bos()});
    return;
  }
  if(w==='go'||w==='contin'){ask();return}
  P.typeLine('!!?'); /* setup.alm, comerr: a command BOS does not have */
  ask();
}
function reload(){ /* the hierarchy as the save tapes have it: the site's, and none of the visitor's */
  P.save('multics/home',null);
  W.reinstall();
}
})(window.Phosphor);
