/* PHOSPHOR-9 terminal: machine "vms-1988", the Personal Mail Utility, SYS$SYSTEM:MAIL.EXE, as VAX/VMS V4.6 has it (seen
   under SIMH on a V4.6 system installed from the VAXVMS046A kit, on a VT100 line, width 80, page 24).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   Loaded the first time MAIL runs (commands.js, which keeps the mail files: each user's SYS$LOGIN:MAIL.MAI, every folder
   in the one file). What V4.6's MAIL does, and this one:
   - MAIL with new messages says "You have n new messages." and selects NEWMAIL, else MAIL. A blank line comes before each
     MAIL> prompt. CTRL/Z there is EXIT; CTRL/C leaves MAIL at once.
   - READ (or RETURN), NEXT, BACK, CURRENT, FIRST, LAST, READ n show a message on a cleared screen: its number, the date and
     the folder's name at the right, then From:, To:, Subj:, a blank line and the text. Twenty lines to a screen: more is
     "Press RETURN for more...", and RETURN at MAIL> goes on. Past the last is %MAIL-E-NOMOREMSG, and RETURN then starts
     at the first again. A message read in NEWMAIL goes into MAIL at once, though the list selected still has it.
   - DIRECTORY lists the folder on a cleared screen, the folder at the right, and leaves no message being read;
     DIRECTORY/FOLDER lists the folders (not NEWMAIL), two to a line. SELECT and SET FOLDER choose a folder.
   - DELETE puts the message in the wastebasket (the list shows "(Deleted)") and clears the screen; EXIT empties the
     wastebasket (SET NOAUTO_PURGE: not), QUIT keeps it, PURGE empties it.
   - FILE and MOVE put the message in another folder, COPY a copy there; a folder not there is asked about.
   - SEND (and MAIL) asks To: and Subj:, then the text to CTRL/Z; CTRL/Z at To: or Subj: sends nothing, CTRL/C is
     %MAIL-E-SENDABORT. REPLY and ANSWER give To: the sender and Subj: "RE: " and the subject. FORWARD asks To: and Subj:
     and sends the message with its heading. Someone logged in is told: "New mail from GUEST".
   - EXTRACT writes the message, with its heading, to a file (type TXT); PRINT has it printed on SYS$PRINT when MAIL is
     left. EDIT runs EDT on a file, SPAWN a DCL subprocess.
   - SET and SHOW: FORWARD, PERSONAL_NAME, WASTEBASKET_NAME, COPY_SELF, AUTO_PURGE; SHOW FOLDER, NEW_MAIL_COUNT,
     MAIL_DIRECTORY, FILE, DELETED, ALL. They are kept for each user between visits, as VMSMAIL.DAT keeps them.
   - HELP is MAIL's own library, SYS$HELP:MAILHELP.HLB (mailhelp.js), as DCL's HELP shows HELPLIB but in one go, with no
     screens. */
Phosphor.setup(function(P){
'use strict';
var MB=P.vmsMailbox,X=null;
var MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
function up(s){return String(s).toUpperCase()}
function day(d){return String(d.getDate()).padStart(2)+'-'+MON[d.getMonth()]+'-'+d.getFullYear()} /* the date in DIRECTORY, the day padded with a blank:  4-NOV-1988 */
function stamp(d){return day(d)+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds())} /* and in a message's heading, to the second */
function tab(k,v){return (k+':').padEnd(8)+v} /* "From:" and a tab, as the glass shows it */
function err(){X.err.apply(null,arguments)}
function cli(kind,word){err(kind==='verb'?'%CLI-W-IVVERB, unrecognized command verb - check validity and spelling':'%CLI-W-IVKEYW, unrecognized keyword - check validity and spelling',' \\'+up(word)+'\\')}
function blank(){P.typeLine('')}

/* what each user has SET, kept in this browser */
var KEY='vms/mail';
function settings(u){var all=P.saved(KEY)||{},s=all[u]||{};return {fwd:s.fwd||'',pname:s.pname||'',wb:s.wb||'WASTEBASKET',send:!!s.send,reply:!!s.reply,purge:s.purge!==false}}
function keep(u,s){var all=P.saved(KEY)||{};all[u]=s;P.save(KEY,all)}

/* who a message may go to: a user of this system, as SYS$SYSTEM:SYSUAF.DAT has them */
function known(u){return MB.user(u)}
function where(u){var f=settings(String(u).toLowerCase()).fwd;return f||u} /* SET FORWARD: the mail goes on to that address instead */
function unknown(to){return to.map(where).filter(function(u){return /::/.test(u)||!known(u)})[0]} /* the first name mail cannot go to, if any */
function refuse(u){err(/::/.test(u)?P.profile.offline:'%MAIL-E-NOSUCHUSR, no such user '+u)}

/* a message, sent: into each one's NEWMAIL (forwarded on where they asked), and their terminal told if it is this one */
function deliver(me,pname,to,subj,body,copyMe){
  var sent=[];subj=String(subj).slice(0,255); /* no longer than DCL lets MAIL/SUBJECT be (VAX/VMS V4.6, r7-vms/vax/bsv6.txt; the Subj: prompt's own limit unverified) */
  to.forEach(function(u){sent.push(where(u))});
  if(copyMe)sent.push(me);
  sent.forEach(function(who){
    var m={f:'NEWMAIL',d:P.now().getTime(),from:me,pname:pname||'',to:to.join(','),subj:subj,isNew:true,body:body.slice()};
    if(who.toLowerCase()===me.toLowerCase()&&S){S.all.push(m);if(S.sel&&S.sel.name==='NEWMAIL')S.sel.list.push(m);save()} /* NEWMAIL, if it is the folder being read, has it at once */
    else if(MB.path(who)){var L=MB.read(who)||[];L.push(m);MB.write(who,L)}
    if(who.toLowerCase()===String(P.st.user).toLowerCase())P.typeLine(function(){if(P.bell)P.bell();return 'New mail from '+fromLine({from:me,pname:pname})}); /* the broadcast to a recipient logged in here, after a BEL, which rings as it comes */
  });
}

/* ---------- the session ---------- */
var S=null; /* {me, all: every message in the file, sel: {name, list, gone}, at: where in the list, cur: the message being read, more: the rest of it, set, printed, searched} */
function save(){if(!S.none||S.all.length){MB.write(S.me,S.all,S);S.none=false}} /* the file is made with the first message in it */
function folders(){var F=[];S.all.forEach(function(m){if(F.indexOf(m.f)<0)F.push(m.f)});return F.sort()}
function inFolder(name){return S.all.filter(function(m){return m.f===name}).sort(function(a,b){return a.d-b.d})}
function select(name,quiet){ /* the folder's messages, as a list to read; none: the folder is not there */
  name=up(name);
  var L=inFolder(name);
  S.sel={name:name,list:L,gone:[]};S.at=-1;S.cur=null;S.more=null;
  if(!L.length){if(!quiet)err('%MAIL-E-NOTEXIST, folder '+name+' does not exist');return false}
  if(!quiet){P.typeLine('%MAIL-I-SELECTED, '+L.length+' message'+(L.length===1?'':'s')+' selected');}
  return true;
}
function current(){return S.cur}
function noFolder(){ /* the list is empty: the folder selected has nothing in it, or there is no mail file at all */
  if(S.none&&!S.all.length){err('%MAIL-E-OPENIN, error opening '+home()+'MAIL.MAI; as input','-RMS-E-FNF, file not found','%MAIL-E-NOMSGS, no messages');return true}
  if(!S.sel||!S.sel.list.length){err('%MAIL-E-NOTEXIST, folder '+(S.sel?S.sel.name:'MAIL')+' does not exist');return true}
  return false;
}
function heading(m,i){ /* a message's first line: its number, the date to the second, the folder at the right */
  var l=('    #'+(i+1)).padEnd(16)+stamp(new Date(m.d));
  return l+S.sel.name.padStart(80-l.length);
}
function text(m){return m.body[0]==='\u0002'?P.profile.mail:m.body}
function head(m){return ['From:\t'+String(m.from).padEnd(12)+(m.pname?' "'+m.pname+'"':'')+' '+day(new Date(m.d))+' '+stamp(new Date(m.d)).slice(12,17),'To:\t'+m.to,'Subj:\t'+m.subj,'']} /* a message's heading as EXTRACT and FORWARD write it, with tabs: From:	SYSTEM       21-NOV-1988 23:02 */
function fromLine(m){return String(m.from).padEnd(12)+(m.pname?' "'+m.pname+'"':'')} /* GUEST        "Gus Guest" */
function show(i,then){ /* message i of the list, on a cleared screen: twenty lines to a screen, its heading at the top of each */
  var m=S.sel.list[i];S.at=i;S.cur=m;
  if(m.f==='NEWMAIL'){m.f='MAIL';m.isNew=false;save()} /* read: it goes into MAIL */
  S.more={m:m,i:i,L:[tab('From',fromLine(m)),tab('To',m.to),tab('Subj',m.subj),''].concat(text(m)),k:0};
  page(then);
}
function page(then){ /* the next screen of the message being read; more after it: "Press RETURN for more...", and RETURN at MAIL> goes on */
  var o=S.more,chunk=[],rows=0;
  while(o.k<o.L.length){ /* nineteen rows under the heading, a line longer than the screen taking as many as it wraps to */
    var r=Math.max(1,Math.ceil(P.lineOf(o.L[o.k])[0].replace(/[\u0000-\u0004]/g,'').length/80));
    if(rows+r>19&&chunk.length)break;
    chunk.push(o.L[o.k++]);rows+=r;
  }
  P.clear();P.say([heading(o.m,o.i)].concat(chunk));
  if(o.k<o.L.length)P.say(['','Press RETURN for more...']);else S.more=null;
  then();
}
function readNext(then){
  if(noFolder()){then();return}
  if(S.at+1>=S.sel.list.length){err('%MAIL-E-NOMOREMSG, no more messages');S.at=-1;then();return} /* and RETURN starts again at the first */
  show(S.at+1,then);
}
function directory(then){ /* and no message is being read after it */
  if(noFolder()){then();return}
  S.cur=null;S.at=-1;
  var L=[S.sel.name.padStart(80),'    # From                 Date         Subject',' '];
  S.sel.list.forEach(function(m,i){
    var n=String(i+1).padStart(5)+' ';
    L.push(S.sel.gone.indexOf(m)>=0?n+'(Deleted)':n+String(m.from).slice(0,20).padEnd(21)+day(new Date(m.d))+'  '+m.subj);
  });
  P.clear();P.say(L);then();
}
/* SEND, REPLY, ANSWER, FORWARD: To:, Subj:, then the text to CTRL/Z. CTRL/Z at To: or Subj: goes back to MAIL> sending
   nothing; CTRL/C is %MAIL-E-SENDABORT. A message typed while one was being read: "Press RETURN to return to reading
   your mail" */
function ask(p,then){P.vmsCtrlcAst=true;P.ask(p,function(l){P.vmsCtrlcAst=false;then(l===P.INT?null:l,l===P.INT)},true)} /* MAIL takes CTRL/C itself as a message is put together (a CTRL/C AST): the driver echoes " Cancel " (commands.js) */
function names(line){return line.split(',').map(function(x){return up(x.trim()).replace(/^[A-Z0-9$_]+::/,function(n){return n===X.node()+'::'?'':n})}).filter(Boolean)}
function compose(o,then){
  function abort(){blank();err('%MAIL-E-SENDABORT, no message sent');then()}
  function getTo(){
    if(o.to){P.say([tab('To',o.to.join(',')),tab('Subj',o.subj)]);body(o.to,o.subj);return} /* REPLY: To: and Subj: are the sender and "RE: " the subject */
    ask(tab('To',''),function(l,cut){
      if(cut){abort();return}
      if(l===null||!l.trim()){then();return}
      var to=names(l),bad=unknown(to);
      if(bad){refuse(bad);then();return}
      getSubj(to);
    });
  }
  function getSubj(to){
    if(o.given){if(o.body)send(to,o.subj,o.body,false);else body(to,o.subj);return}
    ask(tab('Subj',''),function(l,cut){
      if(cut){abort();return}
      if(l===null){then();return}
      var subj=l.trim()||o.subj||'';
      if(o.body){send(to,subj,o.body,false);return}
      body(to,subj);
    });
  }
  function body(to,subj){
    if(o.edit){ /* /EDIT: the text in EDT, from an empty buffer; EXIT sends it, QUIT sends nothing */
      X.edit([],[],'',{lines:[],done:function(L){if(L===null)then();else send(to,subj,L,true)}});
      return;
    }
    P.typeLine('Enter your message below. Press CTRL/Z when complete, or CTRL/C to quit:');
    var B=[];
    (function more(){
      ask('',function(t,cut){
        if(cut){abort();return}
        if(t===null){send(to,subj,B,true);return}
        B.push(t);more();
      });
    })();
  }
  function send(to,subj,body,typed){
    deliver(up(S.me),S.set.pname,to,subj,body,o.self);
    if(typed&&S.cur){P.say(['','Press RETURN to return to reading your mail']);S.back=true}
    then();
  }
  getTo();
}

/* the commands. A word may be cut short while it is still only one of them (C, CO and F are ambiguous); some short ones are
   taken first: A ANSWER, D and DE DELETE, E and EX EXIT, M MAIL, P PRINT, R and RE REPLY, S SEND (VAX/VMS V4.6). Each
   command's qualifiers are MAILHELP's, but READ/NEW, which V4.6's MAIL does not take */
var CMDS=['answer','attach','back','compress','copy','current','define','delete','directory','edit','erase','exit','extract','file',
  'first','forward','help','last','mail','move','next','print','purge','quit','read','reply','search','select','send','set','show','spawn'];
var SHORT={a:'answer',d:'delete',de:'delete',e:'exit',ex:'exit',m:'mail',p:'print',r:'reply',re:'reply',s:'send'};
var QUALS={answer:'edit extract last self',attach:'parent',back:'edit',compress:'output',copy:'all confirm',current:'edit',
  define:'echo if_state lock_state log set_state terminate key',delete:'all',directory:'before folder full new since start',
  edit:'command create journal output read recover',extract:'all append mail noheader header',file:'all confirm',first:'edit',
  forward:'edit noheader header',last:'edit',mail:'edit last self subject',move:'all confirm',next:'edit',print:'all copies notify print queue',
  purge:'reclaim statistics',read:'before edit since',reply:'edit extract last self',select:'before new since',send:'edit last self subject',
  set:'all brief directory log state',show:'all brief directory log state',spawn:'input logical_names output process wait'};
function verb(w){
  w=w.toLowerCase();
  if(P.has(SHORT,w))return SHORT[w];
  var L=CMDS.filter(function(c){return c.indexOf(w)===0});
  return !L.length?null:L.length===1||L.indexOf(w)>=0?(L.indexOf(w)>=0?w:L[0]):'?';
}
function words(s){return (s.match(/"(?:[^"]|"")*"|[^\s,]+/g)||[])}
var QRE=/\/([a-z_]+)(=("(?:[^"]|"")*"|[^\s\/]+))?/gi; /* a qualifier, and its value, which may be quoted */
function quals(s){var q=[];s.replace(QRE,function(m,k,v,x){q.push([k.toLowerCase(),x||''])});return q}

/* a folder name is 1 to 39 characters (MAILHELP); a longer one is refused as a value MAIL's commands do not take, before
   anything else is looked at (VAX/VMS V4.6: SELECT, READ, DIRECTORY, FILE, COPY and MOVE). Quotes round a name go: SELECT
   "A B" is folder A B */
function unquote(a){return /^".*"$/.test(a)?a.slice(1,-1).replace(/""/g,'"'):a}
function badValue(name){if(unquote(name).length<=39)return false;err('%MAIL-E-BADVALUE, \''+up(unquote(name))+'\' is an invalid keyword value');return true}
function folderTo(name,copy,then){ /* FILE, MOVE, COPY: the message into folder name, made if asked */
  var m=current();
  if(!m){err('%MAIL-E-NOTREADIN, you aren\'t reading a message');then();return}
  if(!name){P.ask('_Folder: ',function(l){if(l===null||l===P.INT||!l.trim()){then();return}folderTo(l.trim(),copy,then)},true);return}
  if(badValue(name)){then();return}
  name=up(unquote(name));
  function go(){
    if(copy)S.all.push(Object.assign({},m,{f:name,body:m.body.slice(),isNew:false}));
    else{m.f=name;m.isNew=false;S.sel.gone.push(m)}
    save();then();
  }
  if(folders().indexOf(name)>=0){go();return}
  P.say(['Folder '+name+' does not exist.']);
  P.ask('Do you want to create it (Y/N, default is N)? ',function(l){
    if(l&&/^y/i.test(l.trim())){P.typeLine('%MAIL-I-NEWFOLDER, folder '+name+' created');go();return}
    then();
  },true);
}
function extract(spec,q,then){ /* EXTRACT [/ALL /APPEND /NOHEADER] file: the message (or the list) written to a file, type TXT */
  function has(name){return q.some(function(x){return x[0].length>=2&&name.indexOf(x[0])===0})}
  function edits(c){var e=q.filter(function(x){return x[0].length>=2&&/^(no)?edit/.test(x[0])})[0];return e?!/^no/.test(e[0]):S.edit.indexOf(c)>=0} /* /EDIT, or MAIL/EDIT's default */
  var all=has('all'),M=all?S.sel.list.filter(function(x){return S.sel.gone.indexOf(x)<0}):[current()];
  if(!all&&!M[0]){err('%MAIL-E-NOTREADIN, you aren\'t reading a message');then();return}
  if(all&&!M.length){err('%MAIL-E-NOTEXIST, folder '+S.sel.name+' does not exist');then();return}
  if(!spec){P.ask('_File: ',function(l){if(l===null||l===P.INT){then();return}extract(l.trim(),q,then)},true);return} /* asked again till it is given */
  var S0=X.parse(spec);if(!S0.dot){S0.typ='txt';S0.dot=true}
  /* a file it may not make or write: OPENOUT with the spec as RMS has it, its version left off (VAX/VMS V4.6: EXTRACT,
     /APPEND and /ALL into a directory the guest may not write, a directory not there, a file there with /APPEND) */
  function openout(){err.apply(null,['%MAIL-E-OPENOUT, error opening '+X.fullSpec(S0)+' as output'].concat([].slice.call(arguments)));then()}
  if(S0.nl){if(all)S.cur=null;P.typeLine('%MAIL-I-CREATED, '+S0.dev+'[]'+(S0.name+'.'+S0.typ).toUpperCase()+'; created');then();return} /* the null device takes it all (VAX/VMS V4.6: NL:[].TXT;) */
  if(S0.bad){openout(S0.bad);return} /* -RMS-F-DEV for a device not there: NOSUCHDEV:[GUEST]E.TXT; (VAX/VMS V4.6) */
  var D=X.pick(X.fullSpec(S0)).dir;
  if(!D){openout('-RMS-E-DNF, directory not found','-SYSTEM-W-NOSUCHFILE, no such file');return}
  var L=[];
  M.forEach(function(m,i){
    if(i)L.push('','','');
    L=L.concat(has('noheader')?[]:head(m),text(m).map(function(l){return P.lineOf(l)[0]}));
  });
  if(all)S.cur=null;
  var a=has('append')&&X.append(S0,['','',''].concat(L));
  if(a===true){then();return} /* /APPEND: after what the file has, and nothing said */
  if(a||!P.mayPut(D)){openout('-RMS-E-PRV, insufficient privilege or file protection violation');return}
  var v=X.writeNew(S0,L);
  if(v)P.typeLine('%MAIL-I-CREATED, '+X.fullSpec(Object.assign({},S0,{ver:String(v)}))+' created');
  then();
}

function setShow(isSet,rest,then){
  var w=words(rest),k=(w[0]||'').toLowerCase(),v=w.slice(1).join(' ').replace(/^"|"$/g,'').replace(/""/g,'"'),s=S.set,u=S.me;
  function is(name,min){return k.length>=min&&name.indexOf(k)===0}
  function done(){keep(u,s);then()}
  if(!k&&isSet){then();return} /* SET alone does nothing */
  if(!k){P.ask('_What: ',function(l){if(l===null||l===P.INT||!l.trim()){then();return}setShow(isSet,l,then)},true);return}
  var no=isSet&&/^no/.test(k)&&k.length>2;if(no)k=k.slice(2);
  if(is('forward',3)){
    if(!isSet){P.typeLine(s.fwd?'Your mail is being forwarded to '+s.fwd+'.':'You have not set a forwarding address.');then();return}
    if(no){s.fwd='';done();return}
    if(!v){P.ask('_Address: ',function(l){if(l===null||l===P.INT||!l.trim()){then();return}setShow(true,'FORWARD '+l,then)},true);return}
    s.fwd=names(v)[0]||'';done();return; /* not checked: SET FORWARD NOSUCH says nothing */
  }
  if(is('personal_name',3)){
    if(!isSet){P.typeLine(s.pname?'Your personal name is "'+s.pname+'".':'You have not set a personal name.');then();return}
    s.pname=no?'':v;done();return;
  }
  if(is('wastebasket_name',3)){
    if(!isSet){P.typeLine('The wastebasket folder name is '+s.wb+'.');then();return}
    /* VAX/VMS V4.6: asked for until given (RETURN asks again); one name, quoted if it has a blank ("A B"), any characters
       (A.B, *), up to 39 of them; a second word is CLI-W-MAXPARM, a longer name BADVALUE, and the name stays as it was */
    if(!v){(function again(){P.ask('_Folder: ',function(l){if(l===null||l===P.INT){then();return}if(!l.trim()){again();return}setShow(true,'WASTEBASKET_NAME '+l,then)},true)})();return}
    if(w.length>2){err('%CLI-W-MAXPARM, too many parameters - reenter command with fewer parameters',' \\'+up(unquote(w[2]))+'\\');then();return}
    if(badValue(v)){then();return}
    var old=s.wb;s.wb=up(v);S.all.forEach(function(m){if(m.f===old)m.f=s.wb});save();done();return;
  }
  if(is('copy_self',3)){
    if(!isSet){P.typeLine(copySelf(s));then();return}
    w.slice(1).join(',').split(',').map(function(x){return x.trim().toLowerCase()}).filter(Boolean).forEach(function(c){
      if('send'.indexOf(c)===0)s.send=true;else if('nosend'.indexOf(c)===0)s.send=false;else if('reply'.indexOf(c)===0)s.reply=true;else if('noreply'.indexOf(c)===0)s.reply=false;
    });
    done();return;
  }
  if(is('auto_purge',3)){
    if(!isSet){P.typeLine('Automatic deleted message purge is '+(s.purge?'enabled':'disabled')+'.');then();return}
    s.purge=!no;done();return;
  }
  if(isSet&&is('folder',3)){select(v||'MAIL');then();return} /* SET FOLDER: as SELECT */
  if(isSet&&is('file',3)){then();return} /* SET FILE MAIL: the one mail file there is */
  if(isSet&&is('mail_directory',3)){if(!v){P.ask('_Directory: ',function(l){then()},true);return}then();return}
  if(!isSet&&is('deleted',3)){P.say(['Mail file '+home()+'MAIL.MAI;1','        contains 0 deleted message bytes.']);then();return}
  if(!isSet&&is('folder',3)){P.typeLine('Your current mail folder is '+(S.sel?S.sel.name:'MAIL')+'.');then();return}
  if(!isSet&&is('new_mail_count',3)){var n=S.all.filter(function(m){return m.isNew}).length;P.typeLine('You have '+n+' new message'+(n===1?'':'s')+'.');then();return}
  if(!isSet&&is('mail_directory',3)){P.typeLine('Your mail file directory is '+home()+'.');then();return}
  if(!isSet&&is('file',3)){P.typeLine('Your current mail file is '+home()+'MAIL.MAI;1.');then();return}
  if(!isSet&&is('all',3)){
    var nn=S.all.filter(function(m){return m.isNew}).length;
    P.say(['Your mail file directory is '+home()+'.','Your current mail file is '+home()+'MAIL.MAI;1.','Your current mail folder is '+(S.sel?S.sel.name:'MAIL')+'.',
      'The wastebasket folder name is '+s.wb+'.','Mail file '+home()+'MAIL.MAI;1','        contains 0 deleted message bytes.','','You have '+nn+' new message'+(nn===1?'':'s')+'.','',
      s.fwd?'Your mail is being forwarded to '+s.fwd+'.':'You have not set a forwarding address.',s.pname?'Your personal name is "'+s.pname+'".':'You have not set a personal name.',
      copySelf(s),
      'Automatic deleted message purge is '+(s.purge?'enabled':'disabled')+'.']);
    then();return;
  }
  cli('key',w[0]);then();
}
function home(){return X.dirOf()}
function copySelf(s){return s.send||s.reply?'Automatic copy to yourself on '+[s.send?'SEND':'',s.reply?'REPLY':''].filter(Boolean).join(',')+'.':'Automatic copies to yourself are disabled.'}

/* SPAWN [command]: a subprocess, GUEST_1, with DCL at the terminal until it logs out (or the one command run); then MAIL
   says how many new messages there are, and MAIL> again */
function spawn(cmd,then){
  var name=up(S.me).slice(0,13)+'_1';
  function back(){
    var n=S.all.filter(function(m){return m.f==='NEWMAIL'&&m.isNew}).length;
    P.typeLine('You have '+n+' new message'+(n===1?'':'s')+'.');
    then();
  }
  if(cmd){P.exec(cmd);P.queue(back);return}
  (function sub(){
    P.ask('$ ',function(l){
      if(l===null||l===P.INT){sub();return}
      if(/^\s*\$?\s*lo(g(o(u(t)?)?)?)?\b/i.test(l)){P.typeLine('  Process '+name+' logged out at '+P.vmsAbsTime(P.now()));back();return}
      P.exec(l);P.queue(sub);
    },true);
  })();
}
function leave(purge){
  if(purge&&S.set.purge){S.all=S.all.filter(function(m){return m.f!==S.set.wb})}
  save();
  if(S.printed)X.print('MAIL',S.printed,S.plines);
  S=null;
}
function command(line,then){
  var t=line.trim();
  if(!t){if(S.back&&S.cur&&S.sel.list.indexOf(S.cur)>=0){S.back=false;show(S.sel.list.indexOf(S.cur),then);return}if(S.more)page(then);else readNext(then);return}
  S.more=null;S.back=false;
  if(/^\d+$/.test(t))t='READ '+t; /* a number alone reads that message, as READ n */
  var m=t.match(/^([a-z_]+)([\s\S]*)$/i);
  if(!m){cli('verb',t.split(/[\s\/]/)[0]);then();return}
  var v=verb(m[1]),rest=m[2],q=quals(rest),arg=rest.replace(QRE,'').trim();
  if(!v){cli('verb',m[1]);then();return}
  if(v==='?'){err('%CLI-W-ABVERB, ambiguous command verb - supply more characters',' \\'+up(m[1])+'\\');then();return}
  var okq=(QUALS[v]||'').split(' '),badq=q.filter(function(x){var k=x[0].replace(/^no(?=.)/,'');return !okq.some(function(n){return n.indexOf(x[0])===0||n.indexOf(k)===0})})[0];
  if(badq){err('%CLI-W-IVQUAL, unrecognized qualifier - check validity, spelling, and placement',' \\'+up(badq[0])+'\\');then();return}
  function has(name){return q.some(function(x){return x[0].length>=2&&name.indexOf(x[0])===0})}
  function edits(c){var e=q.filter(function(x){return x[0].length>=2&&/^(no)?edit/.test(x[0])})[0];return e?!/^no/.test(e[0]):S.edit.indexOf(c)>=0} /* /EDIT, or MAIL/EDIT's default */
  if(/^(read|directory|select|file|move|copy)$/.test(v)&&!/^-?\d+$/.test(arg)&&badValue(arg)){then();return}
  if(/^(read|directory|select)$/.test(v))arg=unquote(arg);
  switch(v){
    case 'read':
      if(/^-?\d+$/.test(arg)){ /* READ n (VAX/VMS V4.6): a number past the last, or below 0, reads the last; 0 is no number, the next */
        if(noFolder()){then();return}
        if(+arg===0){readNext(then);return}
        show(+arg<0?S.sel.list.length-1:Math.min(+arg,S.sel.list.length)-1,then);return;
      }
      if(arg){if(!select(arg,true)){err('%MAIL-E-NOTEXIST, folder '+up(arg)+' does not exist');then();return}}
      readNext(then);return;
    case 'next':readNext(then);return;
    case 'back':
      if(noFolder()){then();return}
      if(S.at<=0){err('%MAIL-E-NOMOREMSG, no more messages');S.at=S.sel.list.length;then();return}
      show(S.at-1,then);return;
    case 'current':
      if(noFolder()){then();return}
      show(S.sel.list.indexOf(S.cur)<0?Math.max(0,Math.min(S.at,S.sel.list.length-1)):S.sel.list.indexOf(S.cur),then);return;
    case 'first':if(noFolder()){then();return}show(0,then);return;
    case 'last':if(noFolder()){then();return}show(S.sel.list.length-1,then);return;
    case 'directory':
      if(q.some(function(x){return 'folder'.indexOf(x[0])===0})){
        var F=folders().filter(function(f){return f!=='NEWMAIL'}),L=['Listing of folders in '+home()+'MAIL.MAI;1','     Press CTRL/C to cancel listing']; /* NEWMAIL is not listed */
        for(var i=0;i<F.length;i+=2)L.push(F[i].padEnd(40)+(F[i+1]||'')); /* two to a line, forty columns each */
        P.say(L);then();return;
      }
      if(has('new')){
        if(!S.all.some(function(x){return x.f==='NEWMAIL'&&x.isNew})){err('%MAIL-W-NONEWMAIL, no new messages');then();return}
        arg='NEWMAIL';
      }
      if(arg&&!select(arg,true)){err('%MAIL-E-NOTEXIST, folder '+up(arg)+' does not exist');then();return}
      directory(then);return;
    case 'select':
      select(arg||(S.sel?S.sel.name:'MAIL'));then();return;
    case 'search':
      if(noFolder()){then();return}
      var want=arg.replace(/^"|"$/g,'')||S.searched||'';S.searched=want;
      for(var j=arg?0:S.at+1;j<S.sel.list.length;j++){
        var mm=S.sel.list[j],hay=[mm.from,mm.to,mm.subj].concat(text(mm).map(function(l){return P.lineOf(l)[0]})).join('\n').toUpperCase();
        if(hay.indexOf(up(want))>=0){show(j,then);return}
      }
      err('%MAIL-E-NOTFOUND, no messages containing \''+up(want)+'\' found');then();return;
    case 'delete':
      if(has('all')){ /* every message in the list, into the wastebasket, and nothing said */
        if(noFolder()){then();return}
        S.sel.list.forEach(function(x){if(S.sel.gone.indexOf(x)<0){x.f=S.set.wb;x.isNew=false;S.sel.gone.push(x)}});S.cur=null;save();then();return;
      }
      var d=current();
      if(!d){err('%MAIL-E-NOTREADIN, you aren\'t reading a message');then();return}
      d.f=S.set.wb;d.isNew=false;S.sel.gone.push(d);S.cur=null;save();P.clear();then();return;
    case 'file':case 'move':folderTo(arg,false,then);return;
    case 'copy':folderTo(arg,true,then);return;
    case 'extract':extract(arg,q,then);return;
    case 'print':
      var pm=current();
      if(!pm){err('%MAIL-E-NOTREADIN, you aren\'t reading a message');then();return}
      S.printed=(S.printed||0)+1;S.plines=(S.plines||[]).concat([head(pm).concat(text(pm))]);then();return;
    case 'send':case 'mail': /* SEND [file]: a file's text is the message; /SUBJECT gives Subj: without asking */
      var sq=q.filter(function(x){return x[0].length>=2&&'subject'.indexOf(x[0])===0})[0],sf=null;
      if(arg){
        var fr=X.pick(/\./.test(arg.replace(/^.*[\]:]/,''))?arg:arg+'.txt');
        if(!fr.e||fr.e.node.type==='d'){err('%MAIL-E-OPENIN, error opening '+X.fullSpec(fr.S)+' as input',fr.S.bad||'-RMS-E-FNF, file not found');then();return} /* NOSUCHDEV:: -RMS-F-DEV (VAX/VMS V4.6) */
        sf=P.text(fr.e.node);
      }
      compose({self:S.set.send||has('self'),subj:sq?sq[1].replace(/^"|"$/g,''):'',given:!!sq,body:sf,edit:edits('send')},then);return;
    case 'reply':case 'answer':
      var r=current();
      if(!r){err('%MAIL-E-NOTREADIN, you aren\'t reading a message');then();return}
      compose({to:[up(r.from)],subj:'RE: '+r.subj,self:S.set.reply||has('self'),edit:edits('reply')},then);return;
    case 'forward':
      var fw=current();
      if(!fw){err('%MAIL-E-NOTREADIN, you aren\'t reading a message');then();return}
      compose({subj:'',body:(has('noheader')?[]:head(fw)).concat(text(fw).map(function(l){return P.lineOf(l)[0]})),self:S.set.send},then);return; /* the message as it came, its heading too; Subj: is empty unless one is typed */
    case 'set':setShow(true,rest,then);return;
    case 'show':setShow(false,rest,then);return;
    case 'help':
      X.helpLib('MAILHELP',['help.js','mailhelp.js'],function(tree){P.vmsHelp.session(tree,rest.trim(),then,false,true)},false,then);return;
    case 'exit':leave(true);return;
    case 'define':then();return; /* DEFINE/KEY: the keypad's keys are not this terminal's */
    case 'spawn':spawn(arg,then);return;
    case 'quit':leave(false);return;
    case 'purge':
      var nd=S.all.filter(function(x){return x.f===S.set.wb}).length;
      S.all=S.all.filter(function(x){return x.f!==S.set.wb});save();
      if(nd)P.typeLine('%MAIL-I-DELMSGS, '+nd+' message'+(nd===1?'':'s')+' deleted');
      then();return;
    case 'compress': /* a new copy of the file, without the space deleted messages left; the old one kept as MAIL.OLD */
      var tmp=home()+'MAIL_'+X.pid()+'_COMPRESS.TMP;1',mf=home()+'MAIL.MAI;1';
      X.keepOld();
      P.say(['%MAIL-S-CREATED, '+tmp+' created','%MAIL-S-COPIED, '+mf+' copied to '+tmp+' ('+(2+3*S.all.length)+' records)',
        '%MAIL-S-RENAMED, '+mf+' renamed to '+home()+'MAIL.OLD;1','%MAIL-S-RENAMED, '+tmp+' renamed to '+mf]);
      then();return;
    case 'erase':P.clear();then();return;
    case 'attach':
      (function again(){P.ask('_Process: ',function(l){if(l===null||l===P.INT){then();return}if(!l.trim()){again();return}err('%SYSTEM-W-NONEXPR, nonexistent process');then()},true)})();return;
    case 'edit': /* EDT on a file, and back to MAIL> */
      X.edit(arg?[arg]:[],[],'EDIT '+arg);then();return;
    default:cli('verb',m[1]);then();return;
  }
}
function session(edit){
  var me=String(P.st.user).toLowerCase(),L=MB.read(me);
  S={me:me,all:L||[],none:!L,sel:null,at:-1,set:settings(me),printed:0,searched:'',edit:edit||[]}; /* none: no MAIL.MAI yet; edit: the commands MAIL/EDIT gives /EDIT */
  var n=S.all.filter(function(m){return m.f==='NEWMAIL'&&m.isNew}).length;
  if(n){P.say(['You have '+n+' new message'+(n===1?'':'s')+'.']);select('NEWMAIL',true)}
  else select('MAIL',true);
  (function loop(){
    if(!S)return;
    blank(); /* a blank line before each MAIL> */
    P.ask('MAIL> ',function(l){
      if(!S)return;
      if(l===null){leave(true);return} /* CTRL/Z: EXIT */
      if(l===P.INT){leave(false);return} /* CTRL/C at MAIL>: out of MAIL, as CTRL/Y */
      command(l,function(){P.queue(loop)});
    },true);
  })();
}
/* MAIL [file-spec [recipient...]]: with a file, it is sent (To: asked for when no one is named) and DCL comes back; else the
   MAIL> prompt. /SUBJECT="..." gives its Subj:, /SELF sends a copy back */
function scan(raw){ /* the command line's parameters and qualifiers, a quoted string kept whole */
  var s=String(raw||'').replace(/^\s*\$?\s*[a-z_]+/i,''),A=[],Q={},m,re=/\s*(\/([a-z_]+)(?:=("(?:[^"]|"")*"|[^\s\/,]*))?|"(?:[^"]|"")*"|[^\s\/,]+|,)/gi;
  while((m=re.exec(s))&&m[0].trim()){
    if(m[2])Q[m[2].toLowerCase()]=(m[3]||'').replace(/^"|"$/g,'').replace(/""/g,'"');
    else if(m[1]!==',')A.push(m[1].replace(/^"|"$/g,''));
  }
  return {a:A,q:Q};
}
function qual(Q,name,min){var k=Object.keys(Q).filter(function(x){return x.length>=min&&name.indexOf(x)===0})[0];return k===undefined?null:Q[k]}
P.vmsMail=function(a,q,raw,helpers){
  X=helpers;
  var C=scan(raw);
  if(!C.a.length){var e=qual(C.q,'edit',2);session(e===null?[]:e?e.replace(/[()]/g,'').toLowerCase().split(',').map(function(x){return x.split('=')[0].trim()}):['send','reply']);return} /* MAIL/EDIT: SEND and REPLY edit, or those named */
  var r=X.pick(/\./.test(C.a[0].replace(/^.*[\]:]/,''))?C.a[0]:C.a[0]+'.txt');
  if(!r.e||r.e.node.type==='d'){X.err('%MAIL-E-OPENIN, error opening '+X.fullSpec(r.S)+' as input',r.S.bad||'-RMS-E-FNF, file not found');return} /* NOSUCHDEV:: -RMS-F-DEV (VAX/VMS V4.6) */
  var me=String(P.st.user).toLowerCase(),subj=qual(C.q,'subject',2)||'',self=qual(C.q,'self',2)!==null,body=P.text(r.e.node);
  function go(line){
    var to=names(line),bad=unknown(to);
    if(bad){refuse(bad);return}
    deliver(up(me),settings(me).pname,to,subj,body,self);
  }
  if(C.a.length>1){go(C.a.slice(1).join(','));return}
  P.ask(tab('To',''),function(l){if(l===null||l===P.INT||!l.trim())return;go(l)},true);
};
});
