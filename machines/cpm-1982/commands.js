/* PHOSPHOR-9 terminal: machine "cpm-1982", the commands of CP/M 2.2: DIR ERA REN TYPE USER SAVE
   from the console processor, and STAT PIP ED DUMP ASM LOAD DDT SUBMIT XSUB SYSGEN MOVCPM from disk.
   It has one answer to anything it does not know: the word again, and a question mark. The words
   are those of DRI's 2.2 sources and programs (OS2CCP.ASM, PIP.PLM, STAT.PLM, ED.PLM, SYSGEN.ASM,
   CPMOVE.ASM, LOAD.PLM, SUBMIT.PLM, XSUB1.ASM, ASM.COM, DDT.COM).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var cmd=P.fcb.cmd,fcb=P.fcb.name;
var user=0,SIZE=486; /* a double-sided eight-inch disk */
var xsub=false; /* XSUB's module, which stays below the CCP until the next cold boot */
var JOKE='(this one wants a real processor to run on.)';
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
P.setup(function(){P.setPrompt(function(){return 'A>'});P.env={}}); /* 2.2's CCP prints the drive and > only, in every user area (OS2CCP.ASM, ccp:) */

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
  if(n.bin){P.typeLine('\u00c3\u0000\u00cd\u0005\u0000\u00c9');return}
  P.say(P.text(n));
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
  if(!w[2]){P.typeLine((raw.trim()+'?').toUpperCase());return}
  write(arg(w,2),[],'NO SPACE');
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
cmd(['dump'],null,function(a,raw,w){ /* DUMP.ASM: every 128-byte record of the file, sixteen bytes to a line */
  if(!w[1]){P.typeLine('NO INPUT FILE PRESENT ON DISK');return}
  var n=get(arg(w,1));
  if(!n||n.type==='d'||n.prot){P.typeLine('NO INPUT FILE PRESENT ON DISK');return}
  var t=n.bin?image(n):P.text(n).join('\r\n')+'\r\n\u001a',L=[''];
  while(t.length%128)t+='\u001a'; /* the rest of the last record: ^Z, as ED and PIP leave it */
  for(var i=0;i<t.length;i+=16){
    var h=[];
    for(var j=0;j<16;j++)h.push((t.charCodeAt(j+i)&255).toString(16).toUpperCase().padStart(2,'0'));
    L.push(i.toString(16).toUpperCase().padStart(4,'0')+' '+h.join(' '));
  }
  L.push('');
  P.say(L);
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
/* The other programs on the disk say what they said when there was nothing for them to work on. With work to do,
   the assembler, LOAD and SUBMIT say only that they want a real processor */
cmd(['asm'],null,function(a,raw,w){
  P.typeLine('CP/M ASSEMBLER - VER 2.0');
  if(elsewhere(w[1]))return;
  if(!w[1]||!get(base(w[1])+'.asm')){lines(['NO SOURCE FILE PRESENT','']);return}
  P.typeLine(JOKE,'dim');
});
cmd(['load'],null,function(a,raw,w){ /* NAME.HEX into NAME.COM */
  if(elsewhere(w[1]))return;
  if(!w[1]||!get(base(w[1])+'.hex')){lines(['','ERROR: CANNOT OPEN SOURCE, LOAD ADDRESS 0100']);return}
  P.typeLine(JOKE,'dim');
});
cmd(['submit'],null,function(a,raw,w){
  if(elsewhere(w[1]))return;
  if(!w[1]||!get(base(w[1])+'.sub')){lines(['',"Error On Line 001 No 'SUB' File Present"]);return}
  P.typeLine(JOKE,'dim');
});
cmd(['xsub'],null,function(){ /* it goes in below the CCP and says nothing; a second one finds the first there */
  P.typeLine(xsub?'Xsub Already Present':'');xsub=true;
});
cmd(['ddt'],null,function(){ /* the debugger's sign-on and its - prompt; G0 or ^C goes back to CP/M */
  P.typeLine('DDT VERS 2.2');
  (function more(){
    P.ask('-',function(l){
      if(l===null)return;
      var c=l.trim().toUpperCase();
      if(/^G0+$/.test(c))return;
      if(c)P.typeLine('?');
      more();
    });
  })();
});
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
  user=0;xsub=false;
  lines(['',K+'k CP/M vers 2.2','']);
});
P.fallback=function(word){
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
  P.typeLine(word.toUpperCase()+'?');
  return true;
};
})(window.Phosphor);
