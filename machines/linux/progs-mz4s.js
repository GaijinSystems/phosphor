/* PHOSPHOR-9 terminal: machine "linux", systemd 257's loginctl session-status and user-status, as a booted trixie server shows them to
   the guest: the session on the serial console (login, which pam_systemd moved into the session's scope, and what runs from it) and the
   user's slice, with the user manager's last messages. Loaded when one of them is first asked for.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
P.setup(function(){});
function q(w){return /[\s()"]/.test(w)?'"'+w.replace(/"/g,'\\"')+'"':w} /* an argument as systemd quotes it */
function sess(self){ /* the session scope's processes: [pid, command] */
  var L=[],login=P.procs().filter(function(p){return /^(\/bin\/)?login\b/.test(p.cmd)})[0];
  if(login)L.push([login.pid,q(login.cmd)]);
  L.push([868,'-bash']);
  (P.bourne&&P.bourne.shells?P.bourne.shells():[]).forEach(function(t){L.push([t.pid,t.bash?'bash':'sh'])});
  (P.jobs?P.jobs():[]).forEach(function(j){L.push([j.pid,j.cmd])});
  L.push(self);
  return L;
}
function tree(L,pre){var w=0;L.forEach(function(p){w=Math.max(w,String(p[0]).length)});
  return L.map(function(p,i){return pre+(i===L.length-1?'└─':'├─')+String(p[0]).padStart(w)+' '+p[1]})}
function ellip(s,w){ /* systemd's ellipsize, keeping 90% of the room for the start */
  var c=[...s];if(c.length<=w)return s;var x=Math.floor((w-1)*90/100);return c.slice(0,x).join('')+'…'+c.slice(c.length-(w-1-x)).join('')}
D.loginStatus=function(v,a){
  var ops=a.filter(function(x){return x.charAt(0)!=='-'}).slice(1),g=P.profile.user,self=[P.pidNow&&P.pidNow()||(P.newPid?P.newPid():9999),['loginctl'].concat(a).map(q).join(' ')];
  var since=P.st.login||P.now(),when='Since: '+D.sdStamp(since)+'; '+D.sdAgo(P.now()-since);
  if(v==='session-status'){
    if(ops.length&&ops.some(function(x){return x!=='1'&&x!=='self'})){P.typeLine('Could not get properties: No session \''+ops.filter(function(x){return x!=='1'&&x!=='self'})[0]+'\' known','err');P.status(1);return} /* unverified wording */
    P.say(['1 - '+g+' (1001)','  '+when,'  State: active',' Leader: 553 (login)','    TTY: ttyS0',' Remote: no','Service: login','   Type: tty','  Class: user','   Idle: no','   Unit: session-1.scope'].concat(tree(sess(self),'         ')));
    P.status(0);return;
  }
  if(ops.length&&ops.some(function(x){return x!==g&&x!=='1001'})){P.typeLine('Failed to get user: User ID '+ops[0]+' is not logged in or lingering','err');P.status(1);return} /* unverified wording */
  var L=['guest (1001)'.replace('guest',g),'   '+when,'   State: active','Sessions: 2 *1','  Linger: no','    Unit: user-1001.slice','          ├─session-1.scope'].concat(tree(sess(self),'          │ '),
    ['          └─user@1001.service','            └─init.scope','              ├─844 /usr/lib/systemd/systemd --user','              └─848 "(sd-pam)"']);
  P.capture('journalctl --no-pager',null,function(J){ /* the user manager's last ten messages, each to the terminal's width */
    var M=(J||[]).filter(function(l){return / systemd\[844\]: /.test(l)}).slice(-10).map(function(l){var i=l.indexOf(': ')+2;return l.slice(0,i)+ellip(l.slice(i),80-i)});
    P.say(M.length?L.concat([''],M):L);P.status(0);
  });
};
})(window.Phosphor);
