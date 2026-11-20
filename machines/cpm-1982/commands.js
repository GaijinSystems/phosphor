/* PHOSPHOR-9 terminal: machine "cpm-1982", the commands of CP/M 2.2: DIR ERA REN TYPE USER SAVE
   from the console processor, and STAT PIP ED SYSGEN MOVCPM from disk. ASM LOAD DDT DUMP SUBMIT XSUB,
   and any program the visitor makes, are DRI's own 8080 code (dri.js), run on the 8080 (i8080.js) with
   the BDOS and BIOS of cpm80.js, all three loaded the first time one runs. The CCP here runs SUBMIT's
   $$$.SUB a line at a time, as OS2CCP.ASM does.
   It has one answer to anything it does not know: the word again, and a question mark. The words
   are those of DRI's 2.2 sources and programs (OS2CCP.ASM, PIP.PLM, STAT.PLM, ED.PLM, SYSGEN.ASM,
   CPMOVE.ASM).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var cmd=P.fcb.cmd,fcb=P.fcb.name;
var user=0,SIZE=486; /* a double-sided eight-inch disk */
var submit=false,fromSub=false; /* submit: the CCP's flag, set at a warm boot when a $ file is there; fromSub: this command is a line of it */
var EMU=['i8080.js','dri.js','cpm80.js'];
var CPM={mem:new Uint8Array(65536),cold:true,user:function(){return user},bytes:bytes,store:store,hasBytes:hasBytes,
  warm:function(){submit=files().some(function(k){return k.charAt(0)==='$'})}}; /* ccpstart: initialize says whether a $ file is in this user area */
function files(sorted){ /* this user area's files in directory order, as the BDOS search finds them (DIR); STAT sorts them */
  var F=Object.keys(P.root.kids).filter(function(k){var n=P.root.kids[k];return n.type!=='d'&&k.charAt(0)!=='.'&&(n.user||0)===user});
  return sorted?F.sort():F;
}
function get(k){ /* a long name means its first eight and three, and so does a file kept under a longer name */
  var K=P.root.kids,c=P.fcb.cut(k),n=K[k]||K[c];
  if(!n){var j=Object.keys(K).filter(function(x){return K[x].type!=='d'&&P.fcb.cut(x)===c&&(K[x].user||0)===user})[0];n=j&&K[j]}
  return n&&(n.user||0)===user?n:undefined;
}
function write(k,L,full){ /* full: what to say when the name is another user area's (one name, one file here) */
  var g=get(k);k=g?g.name:P.fcb.cut(k); /* the file its eight and three find, or a new one cut to them, as the FCB holds it */
  var o=P.root.kids[k];
  if(o&&!o.prot&&(o.user||0)!==user){P.typeLine(full||'NO DIRECTORY SPACE');return}
  if(!P.writeFile(k,L,false)){bdos('A','File R/O');return}
  var n=P.root.kids[k];
  if(n)n.user=user;
}
function writeBin(k,s,full){ /* a program file, its bytes kept as they are */
  var g=get(k),o=P.root.kids[g?g.name:P.fcb.cut(k)];
  if(o&&!o.prot&&(o.user||0)!==user){P.typeLine(full||'NO DIRECTORY SPACE');return}
  if(!store(g?g.name:P.fcb.cut(k),s,user))bdos('A','File R/O');
}
function withBytes(n,then){if(n.dri&&!P.cpmDri)emu(then);else then()} /* DRI's programs come with the 8080 */
function matcher(pat){return P.fcb.matcher(pat.toLowerCase().replace(/^a:/,''))}
function lines(L){L.forEach(function(l){P.typeLine(l)})}
function key(p,then){var k;P.queue(function(){return P.readKey(p,true).then(function(x){k=x})});P.queue(function(){return then(k)})} /* one key, as BDOS function 1 reads it: ^C is a key like any other */
function comerr(x){lines([(x||'').toUpperCase()+'?',''])} /* the CCP's comerr: the name as typed, a question mark, and a new line of its own before the prompt's */
function bdos(d,why){ /* the classic: a drive that is not there, or a file set R/O, and a key, ctrl-c or any other, gets you
  out. The words are 2.2's BDOS (dskmsg, selmsg, rofmsg), in its own case. Drive B is there, with the disk the readme
  talks about in it, which cannot be read; the BIOS has no C to P */
  P.typeLine('Bdos Err On '+d+': '+(why||(d==='B'?'Bad Sector':'Select')));
  P.queue(function(){return P.readKey('')});
}
function elsewhere(x){ /* a name on a drive that is not there: the error, and true */
  var m=/^([b-p]):/i.exec(x||'');
  if(m)bdos(m[1].toUpperCase());
  return !!m;
}
function arg(w,i){return (w[i]||'').toLowerCase()}
function base(w){return (w||'').toLowerCase().replace(/^a:/,'').split('.')[0]} /* the name a program adds its own type to */
function free(){ /* K left on the disk */
  var used=Object.keys(P.root.kids).filter(function(k){return P.root.kids[k].type!=='d'}).reduce(function(a,k){return a+Math.ceil((P.fsize(P.root.kids[k])||1)/1024)},0);
  return Math.max(0,SIZE-used);
}
function assign(raw){return raw.replace(/^\s*\S+\s*/,'').toLowerCase().match(/^(\S+)=(\S+)$/)} /* REN: NEW=OLD */
function image(n){ /* a program's bytes, whole 128-byte records of them. The disk keeps only its size, so they are made from
  its name, and begin as TYPE shows them */
  var s='\u00c3\u0000\u00cd\u0005\u0000\u00c9',h=0,i,len=Math.ceil((P.fsize(n)||0)/128)*128;
  for(i=0;i<n.name.length;i++)h=(h*31+n.name.charCodeAt(i))>>>0;
  while(s.length<len){h=(h*1103515245+12345)>>>0;s+=String.fromCharCode((h>>>16)&255)}
  return s.slice(0,len);
}
function own(n){return Array.isArray(n.body)&&typeof n.body[0]==='string'} /* a program file kept with its bytes: they are its one line */
function hasBytes(n){return !n.bin||own(n)||!!(n.dri&&P.cpmDri)}
function bytes(n){ /* a file as the disk holds it, in whole records: text with CR LF and a CTRL-Z after it (as ED and PIP leave it), a
  program's bytes as they are; DRI's programs once dri.js is in, any other made up from its size */
  if(n.bin)return own(n)?n.body[0]:n.dri&&P.cpmDri?P.cpmDri[n.dri]:image(n);
  var L=P.text(n);if(!L.length)return '';
  var s=L.join('\r\n')+(L.open?'':'\r\n');
  while(s.length%128)s+='\u001a';
  return s;
}
function store(k,s,u){ /* a file a program has written and closed: text, up to a CTRL-Z in its last record, as lines; anything else as its bytes */
  var z=s.indexOf('\u001a'),t=z<0?s:s.slice(0,z),L=null;
  if((z<0||z>=s.length-128)&&/^([\t\f\x20-\x7e]*\r\n)*[\t\f\x20-\x7e]*$/.test(t)){L=t.split('\r\n');if(L[L.length-1]==='')L.pop();else L.open=true}
  if(!P.writeFile(k,L||[s],false))return false;
  var n=P.root.kids[k];
  n.user=u;delete n.dri;
  if(L)delete n.bin;else n.bin=true;
  n.size=s.length;
  return true;
}
function typed(s){ /* bytes as the console shows them up to a CTRL-Z: tabs to every eighth column, the rest of the controls unseen */
  var L=[],l='',z=s.indexOf('\u001a');
  if(z>=0)s=s.slice(0,z);
  for(var i=0;i<s.length;i++){
    var c=s.charCodeAt(i);
    if(c===10){L.push(l);l='';continue}
    if(c===9){do l+=' ';while(l.length&7);continue}
    if(c<32||c===127||(c>127&&c<160))continue;
    l+=s.charAt(i);
  }
  L.push(l); /* ended by a line feed, or empty: a blank line before the prompt, as with text */
  return L;
}
function emu(then){ /* the 8080 and DRI's programs, loaded once */
  var ok;
  P.queue(function(){return P.load(EMU).then(function(x){ok=x})});
  P.queue(function(){if(!ok){P.typeLine('BAD LOAD');return}then()});
}
function run80(n,raw){ /* the CCP's userfunc: the program from its file, the rest of the line as its tail */
  emu(function(){P.cpm80.run({bytes:bytes(n),tail:raw.replace(/^\s*\S+/,'')},CPM)});
}
function program(name,raw){ /* a command that is a .COM file of DRI's or the visitor's: run it, or NAME? when it is not on the disk */
  var n=get(name+'.com');
  if(!n||n.prot||!hasBytes(n)&&!n.dri){comerr(raw.trim().split(/\s+/)[0]);return}
  run80(n,raw);
}
function warmBoot(){ /* a transient program that is not 8080 code here has ended: its jump to 0 */
  if(P.cpm80&&!CPM.cold)P.cpm80.warm(CPM);else CPM.warm();
}
P.setup(function(){
  P.setPrompt(function(){return 'A>'});P.env={}; /* 2.2's CCP prints the drive and > only, in every user area (OS2CCP.ASM, ccp:) */
  Object.keys(P.cmds).forEach(function(k){ /* after each command, the next line of a SUBMIT file, if the CCP has one */
    var f=P.cmds[k];
    P.cmds[k]=function(a,raw){
      var mine=fromSub;fromSub=false;
      if(submit&&!mine)delSub(); /* a line typed while one ran: CTRL-C stopped it, as the break key at its echo does */
      var n=INTRINSIC.indexOf(k)<0&&get(k+'.com'),r; /* the CCP knows six commands; any other name is a .COM file's */
      if(n&&!n.prot&&!n.dri&&hasBytes(n))run80(n,raw);
      else r=f.apply(this,arguments);
      if(TRANSIENT.indexOf(k)>=0)P.queue(warmBoot);
      P.queue(subNext);
      return r;
    };
  });
  var fb=P.fallback;
  P.fallback=function(){var mine=fromSub;fromSub=false;if(submit&&!mine)delSub();var r=fb.apply(this,arguments);P.queue(subNext);return r};
});
var INTRINSIC=['dir','era','type','save','ren','user'],TRANSIENT=['stat','pip','ed','sysgen','term'];
function delSub(){ /* del$sub: the file goes, and the flag */
  submit=false;
  var n=P.root.kids['$$$.sub'];
  if(n&&(n.user||0)===user&&P.mayAlter(n))delete P.root.kids['$$$.sub'];
}
function subNext(){ /* readcom with the submit flag set: the last record of $$$.SUB, one fewer each time, echoed after the prompt */
  if(!submit)return;
  var n=get('$$$.sub'),s=n?bytes(n):'',r=s.length>>7;
  if(!n||!r){delSub();return}
  var c=s.slice(r*128-128,r*128),line=c.substr(1,c.charCodeAt(0)).replace(/\u0000[\s\S]*$/,'');
  P.writeFile(n.name,[s.slice(0,r*128-128)],false);n.bin=true;n.size=r*128-128;
  P.typeLine('A>'+line);
  if(!line.trim()){P.queue(subNext);return}
  fromSub=true;
  P.exec(line.toUpperCase());
}

cmd(['dir'],'list files',function(a,raw,w){
  if(elsewhere(w[1]))return;
  var m=matcher(arg(w,1)||'*.*'),F=files().filter(m);
  if(!F.length){P.typeLine('NO FILE');return}
  P.say(P.chunk(F.map(function(k){return fcb(k)}),4).map(function(r){return 'A: '+r.join(' : ')}));
});
cmd(['type'],'print a file',function(a,raw,w){ /* a name it cannot open, or none, goes to comerr (OS2CCP.ASM, typerr) */
  if(!w[1]||/[*?]/.test(w[1])){comerr(w[1]);return}
  if(elsewhere(w[1]))return;
  var n=get(arg(w,1).replace(/^a:/,''));
  if(!n||n.type==='d'||n.prot){comerr(w[1]);return}
  if(n.bin){withBytes(n,function(){P.say(typed(bytes(n)))});return} /* a program: its bytes, up to the first CTRL-Z */
  var L=P.text(n).map(P.detab); /* tabs to every eighth column, as the BDOS sends them */
  P.say(L.open?L:L.concat([''])); /* after the last CR LF, the CCP's own for its prompt: a blank line */
});
function eraseAll(m){ /* the BDOS stops at the first read-only file: STAT NAME $R/W first */
  var F=files().filter(m),N=F.map(function(k){return P.root.kids[k]});
  if(N.some(function(n){return !n.prot&&!P.mayAlter(n)})){bdos('A','File R/O');return}
  F.forEach(function(k,i){if(!N[i].prot)delete P.root.kids[k]});
}
cmd(['era'],null,function(a,raw,w){
  if(!w[1]){P.typeLine('NO FILE');return} /* a blank name: the delete finds nothing */
  var pat=arg(w,1),m=matcher(pat);
  if(pat==='*.*'){
    P.ask('ALL (Y/N)?',function(l){if(l&&/^y/i.test(l.trim()))eraseAll(m)});
    return;
  }
  if(!files().filter(m).length){P.typeLine('NO FILE');return}
  eraseAll(m);
});
cmd(['ren'],null,function(a,raw,w){ /* backwards, as it should be: REN NEW=OLD. The new name is looked for first (OS2CCP.ASM, rename:) */
  var q=assign(raw);
  if(!q||/[*?]/.test(q[1]+q[2])){P.typeLine((raw.trim()+'?').toUpperCase());return} /* no wildcards in either name */
  if(elsewhere(q[1])||elsewhere(q[2]))return;
  q=q.map(function(x){return x.replace(/^a:/i,'')});
  var to=P.fcb.cut(q[1]);
  if(P.root.kids[to]||get(q[1])){P.typeLine('FILE EXISTS');return} /* in any user area: one name, one file here */
  var n=get(q[2]);
  if(!n){P.typeLine('NO FILE');return}
  if(n.prot||!P.mayAlter(n)){bdos('A','File R/O');return}
  var K=P.root.kids,o={}; /* the directory entry keeps its place */
  Object.keys(K).forEach(function(k){o[k===n.name?to:k]=K[k];delete K[k]});
  n.name=to;Object.assign(K,o);
});
cmd(['user'],null,function(a,raw,w){
  var n=parseInt(w[1],10);
  if(isNaN(n)||n<0||n>15){P.typeLine((raw.trim()+'?').toUpperCase());return}
  user=n;
});
cmd(['save'],null,function(a,raw,w){
  var k=parseInt(w[1],10); /* the pages of memory from 0100H, as the last program left them (OS2CCP.ASM, save) */
  if(!w[2]||!/^\d+$/.test(w[1])||k>255){P.typeLine((raw.trim()+'?').toUpperCase());return}
  var s='';for(var i=0;i<k*256;i++)s+=String.fromCharCode(CPM.mem[(256+i)&65535]);
  writeBin(arg(w,2),s,'NO SPACE');
});
cmd(['stat'],null,function(a,raw,w){
  if(elsewhere(w[1]))return;
  if(w[1]){
    var m=matcher(arg(w,1)),F=files(true).filter(m),to=arg(w,2);
    if(!F.length){P.typeLine('File Not Found');return}
    function nm(k){return 'A:'+fcb(k).replace(/ +/,'.').replace(/\.$/,'')}
    if(to){ /* STAT NAME $R/O or $R/W: the file's read-only indicator, anyone's to set */
      if(!/^\$r\/[ow]$/.test(to)){P.typeLine((raw.trim()+'?').toUpperCase());return}
      P.say(F.map(function(k){var n=P.root.kids[k];if(to==='$r/o')n.ro=true;else delete n.ro;return nm(k)+' set to '+to.slice(1).toUpperCase()}));
      return;
    }
    /* records five wide, a blank, the K five wide and k, a blank, the extents four wide (STAT.PLM: pdecimal 10000, 10000,
       1000). An extent is a directory entry of 16K, 128 records, on this disk */
    P.say([' Recs  Bytes  Ext Acc'].concat(F.map(function(k){var n=P.root.kids[k],sz=P.fsize(n),r=Math.ceil(sz/128);
      return String(r).padStart(5)+' '+String(Math.ceil(sz/1024)).padStart(5)+'k '+String(Math.max(1,Math.ceil(r/128))).padStart(4)+' '+(n.ro?'R/O':'R/W')+' '+nm(k)}),['Bytes Remaining On A: '+free()+'k']));
    return;
  }
  P.typeLine('A: R/W, Space: '+free()+'k');
});
function pip(line){ /* one PIP command, DEST=SOURCE. Its ERROR (PIP.PLM) starts a new line, and echoes the line as it was
  typed from where the scan was: an error, true */
  function err(m,t){lines(['',m+': '+t]);return true}
  var s=line.trim(),i=s.indexOf('=');
  if(i<0)return err('INVALID FORMAT',s.replace(/^\S+\s*/,'').split(/\s/)[0]);
  var d=s.slice(0,i).trim(),f=s.slice(i+1).trim(),dl=d.toLowerCase(),fl=f.toLowerCase();
  if(!d||/[*?]/.test(d))return err('INVALID FORMAT',d);
  if(!f)return err('CANNOT READ','');
  if(elsewhere(dl)||elsewhere(fl))return false;
  dl=dl.replace(/^a:/,'');fl=fl.replace(/^a:/,'');
  if(fl==='con:'){P.input([],function(L){write(dl,L)});return false}
  var n=get(fl);
  if(!n||n.type==='d'||n.prot)return err('NO FILE',s.slice(i));
  if(n.bin){withBytes(n,function(){var b=bytes(n);if(dl==='con:')P.say(typed(b));else writeBin(dl,b)});return false} /* a .COM goes over whole, as its bytes */
  if(dl==='con:'){P.say(P.text(n));return false}
  write(dl,P.text(n));
  return false;
}
cmd(['pip'],null,function(a,raw){ /* the one that moves everything: PIP DEST=SOURCE, or PIP alone and a * for each line */
  var tail=raw.replace(/^\s*\S+\s*/,'');
  if(tail){if(pip(tail.toUpperCase()))P.typeLine('');return} /* the CCP gave it the line in upper case */
  (function more(){
    P.ask('*',function(l){
      if(l===null)return; /* ^C: a warm boot */
      if(!l.trim()){P.typeLine('');return} /* an empty line: done */
      pip(l);more();
    });
  })();
});
cmd(['ed'],null,function(a,raw,w){ /* a small ED: nA to bring lines in (#A all), I to type (ctrl-z ends), nT, nL, B, #D, E, Q.
  Line numbers are on, as ED starts (LINESET): the prompt has the line the cursor is on, blank at the end of the buffer */
  var name=arg(w,1);
  if(!name){P.typeLine('FILE NAME ERROR');return}
  var n=get(name);
  if(n&&n.prot){P.typeLine('NO FILE');return}
  var src=n?P.text(n):[],B=[],at=0; /* src: what is left of the old file to bring in; at: the line the cursor is on */
  if(!n)lines(['','NEW FILE']);
  function num(i){return String(i).padStart(5)+': '}
  (function loop(){
    P.ask(at<B.length?num(at+1)+'*':'     : *',function(line){
      if(line===null)return loop();
      var c=line.trim().toUpperCase(),m=/^(#|-|-?\d+)?([ALT])$/.exec(c);
      if(c==='E'){write(name,B.concat(src));return}
      if(c==='Q'){
        P.ask('Q-(Y/N)?',function(y){if(!y||!/^y/i.test(y))loop()});
        return;
      }
      if(c==='I'){
        (function more(){
          P.ask(num(at+1)+' ',function(l){if(l===null){loop();return}B.splice(at,0,l);at++;more()});
        })();
        return;
      }
      if(m){
        var k=m[1]==='#'?65535:!m[1]?1:m[1]==='-'?-1:parseInt(m[1],10);
        if(m[2]==='A')B=B.concat(src.splice(0,Math.max(0,k)));
        else if(m[2]==='L')at=Math.max(0,Math.min(B.length,at+k));
        else{var from=k<0?Math.max(0,at+k):at,to=k<0?at:Math.min(B.length,at+k);P.say(B.slice(from,to).map(function(l,i){return num(from+i+1)+' '+l}))}
        loop();return;
      }
      if(c==='B'){at=0;loop();return}
      if(c==='#D'){B.splice(at);loop();return}
      P.typeLine('BREAK "#" AT '+c.charAt(0));
      loop();
    });
  })();
});
/* TERM.COM: a terminal program for the modem on the second serial port, which can call the board (../shared/modem.js, bbs.js) */
cmd(['term'],null,term);
function term(){
  if(!get('term.com')){P.typeLine('TERM?');return}
  var ok=false;
  P.queue(function(){return P.load(['../shared/modem.js','../shared/bbs.js']).then(function(x){ok=x})});
  P.queue(function(){
    if(!ok){P.typeLine('BAD LOAD');return}
    P.modem.terminal({speed:1200,banner:['TERM V1.1  MODEM ON PORT 2, 1200 BAUD','TYPE AT COMMANDS FOR THE MODEM. ^C RETURNS TO CP/M.','',
      'NUMBERS:'].concat(P.bbs.directory().map(function(d){return ('  '+d[0].padEnd(18)+' '+d[1]).toUpperCase()})).concat(['']),bye:['']});
  });
}
/* DRI's own programs, on the 8080: the assembler (NAME.ASM to NAME.PRN and NAME.HEX), LOAD (NAME.HEX to NAME.COM), DDT, DUMP,
   SUBMIT (NAME.SUB, its $1 ... filled in, to $$$.SUB for the CCP) and XSUB (which stays below the CCP and gives a SUBMIT
   file's lines to the programs that read lines) */
['asm','load','ddt','dump','submit','xsub'].forEach(function(p){cmd([p],null,function(a,raw){program(p,raw)})});
cmd(['sysgen'],null,function(a,raw,w){ /* SYSGEN.ASM 2.0: the system tracks from a drive (or a file) to a drive, one key at a time.
  A reads and writes; B's disk and the drives that are not there fail at every sector */
  P.typeLine('SYSGEN VER 2.0');
  function reboot(){P.typeLine('')}
  function drive(k,then,again){
    var d=k&&k.length===1?k.toUpperCase():'?';
    if(/^[A-D]$/.test(d))return then(d);
    P.typeLine('INVALID DRIVE NAME (USE A, B, C, OR D)');again();
  }
  function rw(d,done){ /* two tracks of 26 sectors */
    if(d==='A')return done();
    var left=52;
    (function bad(){key('PERMANENT ERROR, TYPE RETURN TO IGNORE',function(k){if(k!=='Enter')return reboot();if(--left)bad();else done()})})();
  }
  function source(){key('SOURCE DRIVE NAME (OR RETURN TO SKIP)',function(k){
    if(k==='Enter')return dest();
    drive(k,function(d){key('SOURCE ON '+d+', THEN TYPE RETURN',function(k){
      if(k!=='Enter')return reboot();
      rw(d,function(){P.typeLine('FUNCTION COMPLETE');dest()});
    })},source);
  })}
  function dest(){key('DESTINATION DRIVE NAME (OR RETURN TO REBOOT)',function(k){
    if(k==='Enter')return reboot();
    drive(k,function(d){key('DESTINATION ON '+d+', THEN TYPE RETURN',function(k){
      if(k!=='Enter')return reboot();
      rw(d,function(){P.typeLine('FUNCTION COMPLETE');dest()});
    })},dest);
  })}
  if(!w[1])return source();
  if(elsewhere(w[1]))return;
  if(!get(arg(w,1).replace(/^a:/,''))){lines(['NO SOURCE FILE ON DISK','']);return}
  dest();
});
cmd(['movcpm'],null,function(a,raw,w){ /* CPMOVE.ASM: a system for the memory size given (* or none: all there is, 64K), kept for
  SYSGEN or SAVE when a second name follows, else started at once, its BIOS signing on */
  var s=w[1]||'*',k;
  if(/^[*?]/.test(s))k=64;
  else if(/^\d+$/.test(s)&&+s>=16&&+s<=255)k=+s%64||64; /* kilobytes as the page count's low six bits */
  else{lines(['','INVALID MEMORY SIZE']);return}
  var K=String(k).padStart(2,'0');
  lines(['','CONSTRUCTING '+K+'k CP/M vers 2.2']);
  if(w[2]){lines(['READY FOR "SYSGEN" OR','"SAVE 34 CPM'+K+'.COM"']);return}
  user=0;CPM.cold=true;CPM.warm(); /* a cold start: memory as the loader leaves it, no XSUB */
  lines(['',K+'k CP/M vers 2.2','']);
});
P.fallback=function(word,s){
  var w=word.toLowerCase();
  if(w==='a:')return true;
  if(/^[b-p]:$/.test(w)){bdos(w.charAt(0).toUpperCase());return true}
  var z=/^(?:a:)?(zork[12])$/.exec(w);
  if(z&&get(z[1]+'.com')){
    if(get(z[1]+'.dat'))P.zork.play(z[1]);
    else P.typeLine('NO FILE');
    return true;
  }
  if(w==='a:term'&&P.has(P.cmds,'term')&&get('term.com')){term();return true} /* the drive named: the CCP still looks only in this user area */
  var c=/^(?:a:)?([^.:*?]{1,8})$/.exec(w),n=c&&get(c[1]+'.com'); /* a program of the visitor's, or DRI's called by its drive too */
  if(n&&!n.prot&&(hasBytes(n)||n.dri)){run80(n,s);return true}
  P.typeLine(word.toUpperCase()+'?');
  return true;
};
})(window.Phosphor);
