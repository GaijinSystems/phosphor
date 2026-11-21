/* PHOSPHOR-9 terminal: machine "bsd-1987", learn, the computer aided instruction program, loaded the first time it runs (later.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. The program logic and its messages follow 4.3BSD's
   usr.bin/learn (learn.c, selsub.c, selunit.c, dounit.c, whatnow.c, copy.c, getlesson.c, start.c, mem.c, mysys.c, makpipe.c,
   maktee.c, lrntee.c, lcount.c, list.c, wrapup.c), copyright the Regents of the University of California; learn came to 4.3BSD
   from AT&T's UNIX/32V, under Caldera's licence for Ancient UNIX (its text is in man.js and learndata.js).

   The lessons are the file system's (/usr/lib/learn, their text in learndata.js), read as learn reads them, each time: a lesson is
   a script whose lines learn copies or acts on (copy.c), with the visitor's lines in between. learn works in a play directory of
   its own, /tmp/pl<pid>a, and runs each command line there with csh -cf (mysys.c); with #pipe in effect the lines go to an
   interactive sh instead (makpipe.c), and with #copyout what goes to the terminal is kept in .ocopy as well, "% " prompts taken
   off (maktee.c, lrntee.c). It ends by removing the play directory and keeping where it stopped in $HOME/.learnrc (wrapup.c). */
(function(P){
'use strict';
var READY=0,PRINT=1,COPYIN=2,COPYOUT=3,UNCOPIN=4,UNCOPOUT=5,PIPE=6,UNPIPE=7,YES=8,NO=9,SUCCEED=10,FAIL=11,BYE=12,LOG=13,CHDIR=14,
  LEARN=15,MV=16,USER=17,NEXT=18,SKIP=19,WHERE=20,MATCH=21,NOP=22,BAD=23,CREATE=24,CMP=25,ONCE=26,AGAIN=27,HINT=28;
var KEYS={ready:READY,answer:READY,'#print':PRINT,'#copyin':COPYIN,'#uncopyin':UNCOPIN,'#copyout':COPYOUT,'#uncopyout':UNCOPOUT,
  '#pipe':PIPE,'#unpipe':UNPIPE,'#succeed':SUCCEED,'#fail':FAIL,bye:BYE,chdir:CHDIR,cd:CHDIR,learn:LEARN,'#log':LOG,yes:YES,no:NO,
  again:AGAIN,'#mv':MV,'#user':USER,'#next':NEXT,skip:SKIP,where:WHERE,'#match':MATCH,'#bad':BAD,'#create':CREATE,'#cmp':CMP,
  hint:HINT,'#once':ONCE,'#':NOP}; /* mem.c's keybuff */
function action(t){return Object.prototype.hasOwnProperty.call(KEYS,t)?KEYS[t]:null}

/* ---------- small helpers ---------- */
function say(s,cls){ /* text as printf writes it: a last line with no newline is left open */
  if(!s)return;
  var L=s.split('\n'),open=L[L.length-1]!=='';
  if(!open)L.pop();
  L.forEach(function(t,i){P.typeLine(t,cls,null,open&&i===L.length-1?{open:true}:undefined)});
}
function err(s){say(s,'err')}
function textOf(n){var L=P.text(n);return L.join('\n')+(L.length&&!L.open?'\n':'')}
function lines(s){var L=s?s.split('\n'):[''],open=L[L.length-1]!=='';if(!open)L.pop();L.open=open;return L}
/* a stdio stream on a file's text: fgets, getc, feof */
function stream(t){return {t:t,p:0,eof:false}}
function fgets(f,n){
  if(f.p>=f.t.length){f.eof=true;return null}
  var e=f.t.indexOf('\n',f.p),end=e<0?f.t.length:e+1;
  if(end-f.p>n-1)end=f.p+n-1;
  var s=f.t.slice(f.p,end);f.p=end;return s;
}
function getc(f){if(f.p>=f.t.length){f.eof=true;return null}return f.t.charAt(f.p++)}
function trim(s){return s.charAt(s.length-1)==='\n'?s.slice(0,-1):s}
function wordb(s){ /* copy.c's wordb: the first word, and the rest after the blanks (null when the line had no blank) */
  var m=/^([^ \t]*)([ \t]?)/.exec(s),t=m[1];
  if(!m[2])return [t,null];
  return [t,s.slice(t.length+1).replace(/^[ \t]*/,'')];
}
function strcmp(a,b){a=a||'';b=b||'';return a===b?0:a<b?-1:1}
function sub(line,then,shell){ /* a command line run as a child process, by csh -cf (mysys.c's system) or sh; then(its status) */
  var back=P.keep();
  (shell==='sh'?P.bourne.run:P.bourne.csh)(function(){P.exec(line)});
  P.queue(function(){var s=P.statusNow();back();then(s)},true);
}

P.command({names:['learn'],path:'/usr/bin',noHelpFlag:true,run:learn});
/* the programs of /usr/lib/learn/bin that the lessons run. lcount.c: the lines on its input */
P.command({names:['lcount'],path:'/usr/lib/learn/bin',noHelpFlag:true,run:function(){P.input([],function(I){P.say([String(I.length)]);P.status(0)})}});
/* lrntee.c: its input to its output, and to .ocopy with "% " taken off the front of each line */
P.command({names:['lrntee'],path:'/usr/lib/learn/bin',noHelpFlag:true,run:function(){
  P.input([],function(I){
    var K=I.map(function(l){while(l.slice(0,2)==='% ')l=l.slice(2);return l});K.open=I.open;
    P.writeFile('.ocopy',K,false);
    var O=I.slice();O.open=I.open;P.say(O);P.status(0);
  });
}});

function learn(args){
  var back=P.keep(),ASK=P.ask,me=P.st.user;
  var L={direct:'/usr/lib/learn',more:1,level:null,speed:0,sname:null,todo:null,didok:0,sequence:1,status:0,wrong:0,
    dir:null,scrin:null,incopy:false,last:'',ask:0,again:0,skip:0,review:0,noclobber:0,total:0,togo:'',subdir:'',
    which:[],nsave:0,saved:'',remind:2,garbage:0,pipe:null,tee:null,done:false,sig:false,learnrc:'',cwd:P.st.cwd,logging:1};
  var RESUME=null;

  function abs(p){return p.charAt(0)==='/'?p:(L.cwd==='/'?'':L.cwd)+'/'+p}
  function node(p){return P.named(abs(p))}
  function acc(p,bit){var n=node(p);return !!n&&P.access(n,bit)}
  function readable(p){var n=node(p);return n&&n.type==='f'&&P.access(n,'r')?n:null}
  function fileText(p){var n=readable(p);return n?textOf(n):null}
  function writeText(p,s,app){return P.writeFile(abs(p),lines(s),app)}
  function perror(p){var n=node(p);err(p+': '+(n?'Permission denied':'No such file or directory')+'\n')}
  function read(prompt,then,trap){ASK.call(P,prompt,then,trap)}
  function chdir(p){var n=node(p);if(!n||n.type!=='d'||!P.access(n,'x'))return false;L.cwd=P.pathOf(n);P.st.cwd=L.cwd;return true}

  /* the steps run guarded: an interrupt that kills one (learn printing, not reading) comes to learn.c's intrpt */
  function guard(fn){
    P.queue(fn);
    P.queue(function(){
      if(L.done)return;
      if(!L.sig){finish(130);return} /* before learn catches interrupts it just dies */
      intrpt(function(){guard(RESUME||mainLoop)});
    },true);
  }
  function finish(st){L.done=true;P.ask=ASK;back();P.status(st)} /* the process is gone, and its directory and variables with it */

  /* ---------- learn.c ---------- */
  guard(function(){selsub(args,function(){chgenv();L.sig=true;mainLoop()})});
  function mainLoop(){
    RESUME=mainLoop;
    if(!L.more){wrapup(0);return}
    selunit(function(){dounit(function(){RESUME=null;whatnow();mainLoop()})});
  }
  function intrpt(then,read1){ /* learn.c's intrpt: a second interrupt while it asks is a hangup. read1: it came at a read, whose line has ended */
    err((read1?'':'\n')+'Interrupt.\nWant to go on?  ');
    read('',function(l){
      if(l===P.INT){wrapup(1);return}
      if(l===null||l.charAt(0)!=='y'){wrapup(0);return}
      then();
    },true);
  }

  /* ---------- selsub.c ---------- */
  function selsub(a,then){
    a=a.slice();
    if(a.length&&a[0].charAt(0)==='-'){L.direct=a[0].slice(1);a.shift()}
    if(!chdir(L.direct)){perror(L.direct);err("Selsub:  couldn't cd to non-standard directory\n");finish(1);return}
    L.sname=a.length?a[0]:null;
    if(a.length>1){
      L.level=a[1];
      if(L.level==='-')L.ask=1;
      else if(L.level==='0')L.level=null;
      else L.again=1; /* treat as if "again" lesson */
    }else L.level=null;
    if(a.length>2)L.speed=parseInt(a[2],10)||0;
    var home=P.homeVar();
    if(home!==null&&home!==undefined){
      L.learnrc=home+'/.learnrc';
      var t=fileText(L.learnrc);
      if(t!==null){
        var w=t.split(/\s+/).filter(Boolean),xsp=w.length>2&&/^[-+]?\d/.test(w[2])?parseInt(w[2],10):-1;
        if(w[0]&&w[1]&&xsp>=0&&(a.length===1&&L.sname===w[0]||a.length<1)){
          L.sname=w[0];L.level=w[1];L.speed=xsp;L.again=1;
          say('[ Taking up where you left off last time:  learn '+L.sname+' '+L.level+'.\n');
          say('  To start this sequence over leave learn by typing "bye", then\n  "rm $HOME/.learnrc", and re-enter with "learn '+L.sname+'". ]\n');
        }
      }
    }
    if(!L.sname){
      say('These are the available courses -\n');
      list('Linfo');
      say("If you want more information about the courses,\nor if you have never used 'learn' before,\npress RETURN; otherwise type the name of\nthe course you want, followed by RETURN.\n");
      read('',function(l){
        L.sname=l||'';
        if(L.sname){named();return}
        list('Xinfo');
        (function which(){say('\n');read('Which subject?  ',function(l){if(!l){which();return}L.sname=l;named()})})();
      });
      return;
    }
    named();
    function named(){
      if(!chknam(L.sname))return;
      L.total=cntlessons(L.sname);
      if(L.level===null){
        say("If you were in the middle of this subject\nand want to start where you left off, type\nthe last lesson number the computer printed.\nIf you don't know the number, type in a word\nyou think might appear in the lesson you want,\nand I will look for the first lesson containing it.\nTo start at the beginning, just hit RETURN.\n");
        read('',function(l){
          l=l||'';
          if(!l)l='0';else L.again=1;
          L.level=l;getlesson();play();
        });
        return;
      }
      play();
    }
    function play(){ /* make new directory for user to play in */
      if(!chdir('/tmp')){perror('/tmp');err("Selsub:  couldn't cd to public directory\n");finish(1);return}
      L.dir='pl'+P.newPid()+'a';
      sub('mkdir '+L.dir,function(){
        if(!chdir(L.dir)){perror(L.dir);err("Selsub:  couldn't make play directory with mkdir "+L.dir+'.\nBye.\n');finish(1);return}
        /* after this point, we have a working directory; wrapup cleans up */
        L.subdir=L.direct+'/'+L.sname;
        var init=L.direct+'/'+L.sname+'/Init';
        if(!acc(init,'r')){then();return}
        var go=function(st){if(st!==0){say('Leaving learn.\n');wrapup(1);return}then()};
        if(!acc(init,'x')){err(init+': Permission denied.\n');go(1);return} /* csh -cf's word for a file it may not execute (files' Init is mode 444) */
        sub(init+' '+L.level,go);
      });
    }
  }
  function chknam(name){
    var n=node(name);
    if(!n||!P.access(n,'r')||!P.access(n,'x')){say('Sorry, there is no subject or lesson named '+name+'.\nBye.\n');finish(1);return false}
    return true;
  }
  function cntlessons(name){var n=node(name);return n&&n.kids?Object.keys(n.kids).length:0} /* the entries less . and .. */
  /* mysys.c's chgenv: learn's own bin first in PATH, and EXINIT to make the editor prompt */
  function chgenv(){
    var E=P.env;
    if(Object.prototype.hasOwnProperty.call(E,'PATH'))E.PATH=L.direct+'/bin:'+E.PATH;
    E.EXINIT=(E.EXINIT!==undefined?E.EXINIT+'|':'')+'set prompt noopt open window=23';
  }
  function list(r){var t=fileText(r);if(t)say(t)} /* list.c */

  /* ---------- getlesson.c: the lesson named, else a number made a lesson, else the first lesson with the word in it ---------- */
  function getlesson(){
    var dirp=L.direct+'/'+L.sname+'/',s=L.level,i;
    if(readable(dirp+'L'+s))return s;
    var isnum=true; /* accept:  (digit|dot)*anychar */
    for(i=0;i<s.length;i++){var c=s.charAt(i);if(c!=='.'&&!(c>='0'&&c<='9')&&i+1<s.length)isnum=false}
    if(isnum){
      for(i=0;i<s.length&&s.charAt(i)!=='.'&&s.charAt(i)>='0'&&s.charAt(i)<='9';i++);
      L.level=s.slice(0,i)+'.1a';
      if(readable(dirp+'L'+L.level)){say('There is no lesson '+s+'; trying lesson '+L.level+' instead.\n\n');return L.level}
      say('There is no lesson '+s+'.\n');
      return null;
    }
    /* fgrep through lessons for one containing the string in level: cd there; fgrep 'level' L?.* L??.* L???.* */
    var d=node(dirp),found=null;
    if(d&&d.kids&&P.access(d,'r')){
      var names=Object.keys(d.kids),order=[];
      [/^L.\./,/^L..\./,/^L...\./].forEach(function(re){order=order.concat(names.filter(function(x){return re.test(x)}).sort())});
      for(i=0;i<order.length&&!found;i++){
        var t=fileText(dirp+order[i]);if(t===null)continue;
        var T=t.split('\n');if(T[T.length-1]==='')T.pop();
        for(var k=0;k<T.length;k++)if(T[k].indexOf(s)>=0&&T[k].charAt(0)!=='#'){found=order[i];break}
      }
    }
    if(found){
      L.level=found.slice(1);
      if(readable(dirp+found)){say('Trying lesson '+L.level+'.\n\n');return L.level}
    }
    say('There is no lesson containing "'+L.level+'".\n');
    return null;
  }

  /* ---------- selunit.c: the next lesson, of those #next names, the one whose difficulty is nearest the speed ---------- */
  function selunit(then){
    if(L.again){
      L.again=0;
      L.todo=getlesson();
      if(L.todo){if(!L.review)unsetdid(L.todo);then();return}
      wrapup(1);return;
    }
    if(L.ask){
      (function what(){
        say('What lesson? ');
        read('',function(l){
          l=l===null?'':l;
          if(l==='bye'){wrapup(1);return}
          L.level=l;
          if((L.todo=getlesson())){then();return}
          what();
        });
      })();
      return;
    }
    var alts=0;
    for(;;){
      var f=L.scrin; /* use old lesson to find next */
      if(!f){
        var fnam=L.direct+'/'+L.sname+'/L'+L.level,t=fileText(fnam),z;
        if(t===null){perror(fnam);err('Selunit:  no script for lesson '+L.level+'.\n');wrapup(1);return}
        f=stream(t);
        while((z=fgets(f,200))!==null)if(trim(z)==='#next')break;
      }
      if(f.eof){
        say('Congratulations; you have finished this sequence.\n');
        L.todo=null;wrapup(-1);return;
      }
      var pos=[],s;
      while((s=fgets(f,80))!==null){
        var m=/^\s*(\S+)(?:\s+([-+]?\d+))?/.exec(s),prev=pos[pos.length-1]||{l:'',d:0};
        pos.push({l:m?m[1]:prev.l,d:m&&m[2]!==undefined?parseInt(m[2],10):prev.d});
      }
      if(!pos.length){err('Floating exception (core dumped)\n');P.writeFile(L.cwd+'/core',[],false);finish(136);return} /* grand()%0 */
      var best=-1,n=grand()%pos.length;
      /* cycle through lessons from random start */
      for(var k=0;k<pos.length;k++){
        var mm=(n+k)%pos.length;
        if(already(pos[mm].l))continue;
        if(best<0)best=mm;
        alts++; /* real alternatives */
        if(Math.abs(pos[mm].d-L.speed)<Math.abs(pos[best].d-L.speed))best=mm;
      }
      if(best<0&&L.nsave){L.nsave--;L.level=L.saved;continue}
      if(best<0){ /* lessons exhausted or missing */
        say('Sorry, there are no alternative lessons at this stage.\nSee someone for help.\n');
        L.todo=null;then();return;
      }
      if(alts>1){L.nsave=1;L.saved=L.level}
      L.todo=pos[best].l;
      then();return;
    }
  }
  function grand(){var b=(Math.floor(Date.now()/1000)&65535)+10*L.garbage++;return b&32767}

  /* ---------- mem.c: the lessons done, in order ---------- */
  function idx(l){for(var i=0;i<L.which.length;i++)if(L.which[i].l===l)return i;return -1}
  function already(l){return idx(l)>=0}
  function setdid(l,seq){var i=idx(l);if(i>=0){L.which[i].s=seq;return}L.which.push({l:l,s:seq})}
  function unsetdid(l){var i=idx(l);if(i>=0)L.which.length=i} /* pretend the rest have not been done */
  function tellwhich(){
    L.which.forEach(function(w,i){say(('  '+i).slice(-3)+' lesson '+('      '+w.l).slice(-7)+' sequence '+('  '+w.s).slice(-3)+'\n')});
  }

  /* ---------- start.c: the play directory cleared of the files lessons made (not .c files, nor names that start otherwise) ---------- */
  function start(lesson){
    var d=P.named(L.cwd);
    if(d&&d.kids)Object.keys(d.kids).forEach(function(x){
      var c=x.charAt(0);
      if(/\.c$/.test(x)||d.kids[x].type==='d')return;
      if(c>='a'&&c<='z')P.unlink(L.cwd+'/'+x);
    });
    if(L.ask)return true;
    var where=L.direct+'/'+L.sname+'/L'+lesson;
    if(readable(where))return true;
    perror(where);err('Start:  no lesson '+lesson+'\n');wrapup(1);return false;
  }

  /* ---------- dounit.c: one lesson: its script, the visitor, then the script's checks ---------- */
  function dounit(then){
    if(!L.todo){then();return}
    L.wrong=0;
    retry();
    function retry(){
      if(!L.noclobber&&!start(L.todo))return; /* clean up play directory */
      var tb=L.direct+'/'+L.sname+'/L'+L.todo,t=fileText(tb);
      if(t===null){perror(tb);err('Dounit:  no lesson '+tb+'.\n');wrapup(1);return}
      L.scrin=stream(t);
      copy(false,function(){ /* print lesson, usually */
        if(!L.more){then();return}
        copy(true,function(){ /* user takes over */
          if(L.skip)setdid(L.todo,L.sequence++);
          if(L.again||L.skip||!L.more){then();return}
          copy(false,function(){ /* evaluate user's response */
            closePipe(function(){
              L.didok=L.status===0?1:0;
              if(L.didok){setdid(L.todo,L.sequence++);then();return}
              L.wrong++;
              say("\nSorry, that's "+(L.wrong>1?'still ':'')+'not right.  Do you want to try again?  ');
              (function yn(){
                read('',function(l){
                  if(l===P.INT){intrpt(yn,true);return}
                  l=l===null?'':l;
                  if(l.charAt(0)==='y'){
                    say('Try the problem again.\n');
                    if(L.remind--)say('[ Whenever you want to re-read the lesson, type "again".\n  You can always leave learn by typing "bye". ]\n'); /* dounit.c's remind, 2: the first two times, and from the fourth on, as remind-- runs on below 0 */
                    retry();return;
                  }
                  if(l==='bye'){wrapup(0);return}
                  if(l.charAt(0)==='n'){
                    L.wrong=0;
                    say('\nOK.  That was lesson '+L.todo+'.\nSkipping to next lesson.\n\n');
                    setdid(L.todo,L.sequence++);then();return;
                  }
                  say('Please type yes, no or bye:  ');yn();
                },true);
              })();
            });
          });
        });
      });
    }
  }
  function closePipe(then){if(L.pipe)unpipe(then);else then()} /* dounit's close(comfile) */

  /* ---------- whatnow.c ---------- */
  function whatnow(){
    if(L.again){
      if(!L.review)say('\nOK.  That was lesson '+L.todo+'.\n\n');
      L.level=L.togo;return;
    }
    if(L.skip){
      say('\nOK.  That was lesson '+L.todo+'.\nSkipping to next lesson.\n\n');
      L.level=L.todo;L.skip=0;return;
    }
    if(!L.todo){L.more=0;return}
    if(L.didok){L.level=L.todo;if(L.speed<=9)L.speed++}
    else{L.speed-=4;if(L.speed<0)L.speed=0} /* 4 right, one wrong leave you with the same speed */
    if(L.wrong){L.speed-=2;if(L.speed<0)L.speed=0}
    if(L.didok&&L.more)say('\nGood.  That was lesson '+L.level+'.\n\n');
  }

  /* ---------- wrapup.c: the play directory removed, .learnrc kept (or removed at the end of the course), Bye. ---------- */
  function wrapup(n){
    if(L.done)return;
    L.done=true;P.ask=ASK;
    var dir=L.dir;
    chdir('..');
    if(dir)sub('/bin/rm -rf '+dir,rest);else rest();
    function rest(){
      if(n===-1){if(L.learnrc&&node(L.learnrc))P.unlink(L.learnrc)}
      else if(!n&&L.todo&&L.learnrc){
        if(!writeText(L.learnrc,L.sname+' '+L.todo+' '+L.speed+'\n')){err('ioctl: Bad file number\n');back();P.status(0);return}
      }
      /* the stty new its child starts (its output /dev/tty opened for writing only) fails as Bye. comes out: after it when learn
         has no .learnrc to write first, mostly before it when it has */
      var wrote=!n&&L.todo&&L.learnrc;
      if(wrote)err('ioctl: Bad file number\n');
      say('Bye.\n'); /* not only does this reassure user but it stalls for time while deleting directory */
      if(!wrote)err('ioctl: Bad file number\n');
      P.queue(function(){back();P.status(n&255)});
    }
  }

  /* ---------- copy.c: copy(user): the lines of the lesson's script, or the visitor's ---------- */
  function copy(user,then){
    var S=user?null:L.scrin,nmatch=0;
    loop();
    function ret(){RESUME=null;then()}
    function loop(){
      RESUME=loop;
      if(L.done)return;
      if(!user){var s=fgets(S,100);if(s===null){ret();return}line(s);return}
      if(L.pipe){pipeUser();return}
      ask('% ');
    }
    function ask(prompt){ /* after an interrupt the read goes on, with no new prompt */
      read(prompt,function(l){
        if(l===P.INT){intrpt(function(){ask('')},true);return}
        if(l===null){P.joinLast();err('Type "bye" if you want to leave learn.\n');loop();return}
        if(L.tee)L.tee.reads.push({p:prompt,t:l,o:true});
        line(l);
      },true);
    }
    function scp(fo){if(S)scopy(S,fo)}
    function line(s){
      s=trim(s);
      if(s.indexOf('%')>=0)s=s.replace(/%(s|%)/g,function(m,c){return c==='s'?L.subdir:'%'}); /* %s: the lesson directory */
      var w=wordb(s),t=w[0],r=w[1],p=action(t);
      if(p===ONCE){ /* some actions done only once per script */
        if(L.wrong&&!L.review){scp(null);next();return} /* we are on 2nd time */
        s=r===null?'':r;w=wordb(s);t=w[0];r=w[1];p=action(t);
      }
      if(p===null){
        var after=function(){if(L.incopy){copyLine(s);L.last=s}};
        if(L.pipe){
          if(user&&L.pipe.cur){var c=L.pipe.cur;L.pipe.cur=null;after();c(s);return} /* to what reads the pipe */
          L.pipe.buf.push(s);after();loop();return;
        }
        teeFlush();
        mysys(s,function(st){L.status=st;after();teeFlush();loop()}); /* else must be UNIX command */
        return;
      }
      switch(p){
      case READY:
        if(L.incopy&&r!==null){copyLine(r);L.last=r}
        done();return;
      case PRINT:
        if(L.wrong)scp(null); /* don't repeat message */
        else if(r!==null)list(r);
        else scp(say);
        break;
      case HINT:
        if(L.scrin)say(L.scrin.t.slice(r!==null?0:L.scrin.p));
        break;
      case NOP:break;
      case MATCH:
        if(nmatch>0)scp(null); /* we have already passed */
        else if((L.status=strcmp(r,L.last)?1:0)===0){nmatch++;scp(say)} /* did we pass this time? */
        else scp(null);
        break;
      case BAD:scp(strcmp(r,L.last)===0?say:null);break;
      case SUCCEED:scp(L.status===0?say:null);break;
      case FAIL:scp(L.status!==0?say:null);break;
      case CREATE:
        if(L.noclobber||r===null)scp(null);
        else{var b='';scp(function(x){b+=x});writeText(r,b,false)}
        break;
      case CMP:L.status=cmp(r||'');break; /* contains two file names */
      case MV:
        if(r!==null){var o=fileText(L.subdir+'/L'+L.todo+'.'+r);if(o!==null)writeText(r,o,false)}
        break;
      case USER:case NEXT:
        L.noclobber=0;L.more=1;done();return;
      case AGAIN: /* "again previous_lesson" has a hard-to-reproduce bug */
        L.review=0;
        if(r===null){r=L.todo;L.noclobber=1;L.review=1}
        L.again=1;L.togo=r;
        unhook(done);return;
      case SKIP:L.skip=1;unhook(done);return;
      case COPYIN:L.incopy=writeText('.copy','',false);break;
      case UNCOPIN:L.incopy=false;break;
      case COPYOUT:maktee();break;
      case UNCOPOUT:untee(next);return;
      case PIPE:makpipe(next);return;
      case UNPIPE:unpipe(next);return;
      case YES:case NO:
        if(L.incopy){copyLine(s);L.last=s}
        done();return;
      case WHERE:
        say('You are in lesson '+L.todo+' of "'+L.sname+'" with a speed rating of '+L.speed+'.\n');
        say('You have completed '+(L.sequence-1)+' out of a possible '+L.total+' lessons.\n');
        if(r!==null)tellwhich();
        break;
      case BYE:L.more=0;done();return;
      case CHDIR:say('cd not allowed\n');break;
      case LEARN:say('You are already in learn.\n');break;
      case LOG: /* logfiles should be created mode 666 */
        if(!L.logging)break;
        var d=P.now(),sp=String(L.speed);
        P.writeFile(abs(r!==null?r:L.direct+'/log/'+L.sname),[P.ctime(d)+' '+d.getFullYear()+' L'+(L.todo+'      ').slice(0,Math.max(6,L.todo.length))+' '+(L.status?'fail':'pass')+' '+(sp.length<2?' '+sp:sp)+' '+me],true);
        break;
      }
      next();
    }
    function next(){ /* on to the next line: with #pipe in effect, what was reading the pipe reads on */
      var pp=L.pipe;
      if(user&&pp&&pp.cur){var c=pp.cur;pp.cur=null;pipeRead(pp,'',c,pp.curSh);return}
      loop();
    }
    function done(){var pp=L.pipe;if(user&&pp&&pp.user){pp.user();return}ret()}
    /* the visitor's lines with #pipe in effect go to the sh -i reading the pipe (makpipe.c), and through it to whatever program it
       runs that reads them; learn still takes out its own words first */
    function pipeUser(){
      var pp=L.pipe;
      P.queue(function(){return new Promise(function(res){
        pp.user=function(){pp.user=null;pp.cur=null;res()};
        pp.line=line;
        if(!pp.running)shellLoop(pp);
      })});
      P.queue(function(){if(!L.done)ret()});
    }
  }
  function copyLine(s){P.writeFile(abs('.copy'),[s],true)}
  /* scopy: the script copied to fo (a function given the text, or null to skip it) up to a line that starts with #; "#\n" ends a line
     with no newline, and a carriage return ends one */
  function scopy(f,fo){
    var b='',c;
    while((c=getc(f))!=='#'&&c!==null){
      do{
        if(c==='#'){c=getc(f);if(c==='\n')break;if(c===null){if(fo)fo(b);return}b+='#'}
        if(c==='\r')break;
        b+=c;
        if(c==='\n')break;
      }while((c=getc(f))!==null);
    }
    if(c==='#')f.p--;
    if(fo)fo(b);
  }
  /* cmp: #cmp f1 f2 [ firstnlinesonly ]: 0 when the files are the same */
  function cmp(r){
    var m=/^(\S*) *(\S*)(?: +(.*))?$/.exec(r),h=m&&m[3]||'',n=h?parseInt(h,10)||0:32767;
    var a=m&&fileText(m[1]),b=m&&fileText(m[2]);
    if(a===null||b===null||!m)return 1; /* failure */
    for(var i=0;;i++){
      var c1=i<a.length?a.charAt(i):null,c2=i<b.length?b.charAt(i):null;
      if(c1!==c2)return 1;
      if(h&&c1==='\n'&&!--n)break;
      if(c1===null)break;
    }
    return 0;
  }
  /* mysys.c: a command line run by csh -cf, whose exit and logout end that csh */
  function mysys(s,then){
    if(!s.trim()||/^\s*(exit|logout)(\s|$)/.test(s)){then(0);return}
    sub(s,then);
  }

  /* ---------- makpipe.c: an interactive sh with its input from a pipe that learn writes; it sleeps 2 seconds "so shell won't eat up
     too much input". Its prompt, "% " (PS1), goes to its error output. While it runs, a program it starts that reads a line gets it
     from the pipe: what learn wrote there first, then what the visitor types (P.ask, which learn takes over meanwhile) ---------- */
  function makpipe(then){
    L.pipe={buf:[],closed:false,running:false,user:null,cur:null,curSh:false,line:null};
    P.ask=askHook;
    P.queue(function(){return P.sleep(2000)});
    P.queue(function(){if(!L.done)then()});
  }
  function askHook(p,then,trap,hidden,o){
    var pp=L.pipe;
    if(!L.done&&pp&&pp.running){P.queue(function(){pipeRead(pp,p||'',function(l){P.queue(function(){return then(l)})},false)});return}
    if(!L.done&&L.tee){ASK.call(P,p,function(l){if(typeof l==='string'&&l!==P.INT&&L.tee)L.tee.reads.push({p:p||'',t:l,o:true});return then(l)},trap,hidden,o);return}
    return ASK.apply(P,arguments);
  }
  function shellLoop(pp){
    pp.running=true;
    pipeRead(pp,'% ',function(c){
      var keep=P.keep();
      P.bourne.run(function(){P.exec(c)});
      P.queue(function(){keep();if(L.pipe===pp&&!L.done)shellLoop(pp)},true);
    },true);
  }
  /* a line from the pipe for the sh (sh true) or a program it runs: what learn wrote there, else (while the visitor has the terminal)
     a line typed, which learn looks at first. At the end of the pipe the reader is gone: nothing more is given it */
  function pipeRead(pp,prompt,deliver,sh){
    if(L.done||L.pipe!==pp){pp.running=false;return}
    if(pp.buf.length){
      if(prompt){say(prompt);if(L.tee)L.tee.reads.push({p:prompt,t:'',o:!sh,lead:true})}
      deliver(pp.buf.shift());return;
    }
    if(pp.closed||!pp.user){pp.running=false;return}
    read(prompt,function(l){
      if(L.done)return;
      if(l===P.INT){intrpt(function(){pipeRead(pp,'',deliver,sh)},true);return}
      if(l===null){P.joinLast();err('Type "bye" if you want to leave learn.\n');pipeRead(pp,'',deliver,sh);return}
      if(L.tee)L.tee.reads.push({p:prompt,t:l,o:!sh});
      if(!pp.user||!pp.line){pp.running=false;return}
      if(L.tee)teeWrite(false); /* what has come out so far is in .ocopy */
      pp.cur=deliver;pp.curSh=sh;
      pp.line(l);
    },true);
  }
  function unpipe(then){
    var pp=L.pipe;
    if(!pp){then();return}
    pp.closed=true;pp.user=null;pp.cur=null;
    if(pp.buf.length&&!pp.running)P.queue(function(){shellLoop(pp)}); /* what is left in the pipe, then its end */
    P.queue(function(){if(L.pipe===pp)L.pipe=null;if(!L.tee)P.ask=ASK;if(!L.done)then()});
  }

  /* ---------- maktee.c and lrntee.c: what learn and the programs it runs write to the terminal (not their error output, nor sh's
     prompt) goes to .ocopy as well, a line at a time as it comes, with "% " taken off the front of each line ---------- */
  function maktee(){
    L.tee={mark:null,o:null,reads:[]};
    P.ask=askHook;
    writeText('.ocopy','',false);
    P.queue(function(){var o=document.getElementById('out');if(L.tee){L.tee.o=o;L.tee.mark=o&&o.lastElementChild}});
  }
  function teeText(){
    var T=L.tee,o=T&&T.o;if(!o)return '';
    var e=T.mark&&T.mark.parentNode===o?T.mark.nextElementSibling:o.firstElementChild,s='',R=T.reads,i=0;
    for(;e;e=e.nextElementSibling){
      var x=e.textContent,r=R[i];
      if(r&&r.lead&&x.indexOf(r.p)===0){i++;x=x.slice(r.p.length);if(r.o)s+=r.p;r=R[i]}
      if(r&&!r.lead){
        var rt=r.p+r.t;
        if(x.slice(x.length-rt.length)===rt){i++;s+=x.slice(0,x.length-rt.length)+(r.o?r.p:'');continue}
      }
      if(e.classList.contains('err'))continue;
      s+=x+'\n';
    }
    return s;
  }
  function teeWrite(all){
    var t=teeText().split('\n'),last=t.pop(),K=t.map(strip);
    if(all&&last){K.push(strip(last));K.open=true}
    P.writeFile(abs('.ocopy'),K,false);
    function strip(l){while(l.slice(0,2)==='% ')l=l.slice(2);return l}
  }
  function teeFlush(){if(L.tee)P.queue(function(){if(L.tee)teeWrite(false)})}
  function untee(then){
    P.queue(function(){if(L.tee)teeWrite(true);L.tee=null;if(!L.pipe)P.ask=ASK;if(!L.done)then()});
  }
  function unhook(then){
    L.incopy=false;
    function go(){if(L.tee)untee(fin);else fin()}
    function fin(){L.scrin=null;then()}
    if(L.pipe)unpipe(go);else go();
  }
}

})(window.Phosphor);
