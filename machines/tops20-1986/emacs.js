/* PHOSPHOR-9 terminal: machine "tops20-1986", EMACS, the display editor in SYS:, on the VT100 the LOGIN.CMD set: the
   window's twenty lines, the mode line under them and the three lines of the echo area. It inserts what is typed and has
   the common commands: ^F ^B ^N ^P ^A ^E ^H, M-F M-B, M-< M->, ^V M-V, ^L, ^D, rubout, ^K and ^Y with M-Y, ^@ and ^W, M-W,
   ^X^X, ^O, ^T, ^Q, M-D, M-rubout, M-U M-L M-C, ^S and ^R searches, M-% query replace (its arguments typed in the
   minibuffer, ended by two altmodes), ^U and M-digits, M-X with its commands, ^X^S ^X^W ^X^F ^X^V ^X^B ^XB ^XK, ^X2 ^X1
   ^XO, ^_ for help, ^G, and ^X^C, which goes back to the EXEC keeping the fork: CONTINUE comes back to it as it was.
   Loaded the first time EMACS runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The screens, prompts and messages are those of EMACS 165 under TOPS-20 7.1 under KLH10 on a VT100; the code is new. */
Phosphor.setup(function(P){
'use strict';
var T=P.tops20,up=T.up;
var ROWS=24,COLS=80,WIN=20,FILLCOL=70,BANNER='EMACS Editor, version 165 - type ^_ (the help character) for help.';
var KEPT=null; /* the editor ^X^C left, which CONTINUE goes back to */
var TEXTMODE=['txt','doc','mem','mss','hlp','rno','tex','man','let','msg']; /* file types read in Text mode, the rest Fundamental */

T.emacs=function(a){
  var spec=(a||[]).join(' ').trim().split(/\s+/)[0]||'';
  var ed=Editor();
  ed.start(spec);
};
T.emacsContinue=function(){if(KEPT){var k=KEPT;k.resume();return true}return false};

function Editor(){
  var B=[],cur=null,kill=[],lastKill=false,thisKill=false,lastYank=null,thisYank=false,arg=null,argSet=false,argDigits=false,
    pre=null,echo=['','',''],prompt=null,overlay=null,banner=true,scr=null,done=null,gone=false,goal=null,thisGoal=false,
    W=[],wi=0,search=null,qr=null,mini=null,lastSearch='',quote=false,ed;
  function Buf(name){return {name:name,L:[''],r:0,c:0,mark:null,file:null,mod:false,mode:'Fundamental',top:0}}
  function bufNamed(n){n=up(n);for(var i=0;i<B.length;i++)if(up(B[i].name)===n)return B[i];return null}
  function make(n){var b=Buf(n);B.push(b);return b}
  cur=make('Main');W=[{b:cur,top:0,r:0,c:0}];

  function E(m){this.m=m}
  function error(m){throw new E(m)}
  function bell(){P.click(1,420)}
  function msg(s){echo=[s,'','']}
  function clearEcho(){echo=['','','']}

  /* ---------- the text ---------- */
  function line(){return cur.L[cur.r]}
  function modify(){cur.mod=true}
  function insert(s){
    modify();
    var parts=s.split('\n'),l=line(),before=l.slice(0,cur.c),after=l.slice(cur.c);
    if(parts.length===1){cur.L[cur.r]=before+s+after;cur.c+=s.length;fixMark(cur.r,cur.c-s.length,s.length,0);return}
    var rows=[before+parts[0]].concat(parts.slice(1,-1),[parts[parts.length-1]+after]);
    cur.L.splice.apply(cur.L,[cur.r,1].concat(rows));
    cur.r+=parts.length-1;cur.c=parts[parts.length-1].length;
  }
  function fixMark(){} /* the mark stays where it was in the line */
  function pos(){return {r:cur.r,c:cur.c}}
  function cmp(a,b){return a.r-b.r||a.c-b.c}
  function between(a,b){
    if(cmp(a,b)>0){var t=a;a=b;b=t}
    if(a.r===b.r)return cur.L[a.r].slice(a.c,b.c);
    var o=[cur.L[a.r].slice(a.c)];
    for(var i=a.r+1;i<b.r;i++)o.push(cur.L[i]);
    o.push(cur.L[b.r].slice(0,b.c));
    return o.join('\n');
  }
  function del(a,b){ /* the text between two places goes, and point is where it began */
    if(cmp(a,b)>0){var t=a;a=b;b=t}
    if(!cmp(a,b))return '';
    var s=between(a,b);modify();
    cur.L.splice(a.r,b.r-a.r+1,cur.L[a.r].slice(0,a.c)+cur.L[b.r].slice(b.c));
    cur.r=a.r;cur.c=a.c;
    if(cur.mark&&cmp(cur.mark,a)>0)cur.mark=cmp(cur.mark,b)>=0?{r:cur.mark.r-(b.r-a.r),c:cur.mark.r===b.r?cur.mark.c-b.c+a.c:cur.mark.c}:{r:a.r,c:a.c};
    return s;
  }
  function killText(s,back){ /* consecutive kills go together, as one piece for ^Y */
    if(lastKill&&kill.length)kill[0]=back?s+kill[0]:kill[0]+s;
    else{kill.unshift(s);if(kill.length>8)kill.pop()}
    thisKill=true;
  }
  function atEnd(){return cur.r===cur.L.length-1&&cur.c===line().length}
  function atStart(){return cur.r===0&&cur.c===0}
  function fwd(){if(cur.c<line().length)cur.c++;else if(cur.r<cur.L.length-1){cur.r++;cur.c=0}else return false;return true}
  function back(){if(cur.c>0)cur.c--;else if(cur.r>0){cur.r--;cur.c=line().length}else return false;return true}
  function chAt(){return cur.c<line().length?line().charAt(cur.c):cur.r<cur.L.length-1?'\n':''}
  function chBefore(){return cur.c>0?line().charAt(cur.c-1):cur.r>0?'\n':''}
  function wordch(c){return /[A-Za-z0-9$%.]/.test(c)&&c!=='.'&&c!=='$'&&c!=='%'||/[A-Za-z0-9]/.test(c)}
  function fwdWord(){while(!atEnd()&&!wordch(chAt()))fwd();while(!atEnd()&&wordch(chAt()))fwd()}
  function backWord(){while(!atStart()&&!wordch(chBefore()))back();while(!atStart()&&wordch(chBefore()))back()}
  function n(){return arg===null?1:arg}
  function repeat(f){var k=n();if(k<0)return;for(var i=0;i<k;i++)if(f()===false)break}

  /* ---------- the screen: twenty lines of window (or two windows of nine, with a line of dashes between), the mode
     line, and the echo area. A line too long for the screen goes on in the next, with ! in the last column. ---------- */
  function shown(s){
    var o='';
    for(var i=0;i<s.length;i++){
      var ch=s.charAt(i),k=ch.charCodeAt(0);
      if(ch==='\t')o+=' '.repeat(8-o.length%8);
      else if(k===27)o+='$';
      else if(k<32||k===127)o+='^'+String.fromCharCode(k===127?63:k+64);
      else o+=ch;
    }
    return o;
  }
  function rowsOf(t){var R=[];while(t.length>COLS-1){R.push(t.slice(0,COLS-1)+'!');t=t.slice(COLS-1)}R.push(t);return R}
  function place(b,r,c){var x=shown(b.L[r].slice(0,c)).length;return {k:Math.floor(x/(COLS-1)),x:x%(COLS-1)}}
  function hgt(b,r){return rowsOf(shown(b.L[r])).length}
  function paint(w,h,out,mine){ /* a window's h lines into out; the cursor's place if it is the current one */
    var b=w.b,at=null;
    if(mine){w.r=b.r;w.c=b.c}
    var p=place(b,w.r,w.c),used=0,ok=false;
    if(w.top>b.L.length-1)w.top=Math.max(0,b.L.length-1);
    if(w.r>=w.top){for(var i=w.top;i<w.r&&used<h;i++)used+=hgt(b,i);ok=used+p.k<h}
    if(!ok){ /* point off the window: below it, its line goes seven tenths of the way down; above it, three tenths */
      var t=w.r,above=p.k,want=w.r>=w.top?h-1-Math.floor(h*3/10):Math.floor(h*3/10);
      while(t>0&&above+hgt(b,t-1)<=want){t--;above+=hgt(b,t)}
      w.top=t;
    }
    var o=[];
    for(var j=w.top;j<b.L.length&&o.length<h;j++){
      var R=rowsOf(shown(b.L[j]));
      if(j===w.r)at={r:o.length+p.k,c:p.x};
      for(var k=0;k<R.length&&o.length<h;k++)o.push(R[k]);
    }
    while(o.length<h)o.push('');
    Array.prototype.push.apply(out,o);
    return at;
  }
  function percent(w,h){ /* --TOP--, --BOT--, --nn%--: where the window is in the buffer, when it does not show it all */
    var b=w.b,rows=0,i;for(i=w.top;i<b.L.length;i++)rows+=hgt(b,i);
    if(w.top===0&&rows<=h)return '';
    if(w.top===0)return '--TOP--';
    if(rows<=h)return '--BOT--';
    var before=0,all=0;for(i=0;i<b.L.length;i++){var l=b.L[i].length+2;all+=l;if(i<w.top)before+=l} /* characters, each line ending in CR LF */
    return '--'+Math.floor(before*100/all)+'%--';
  }
  function modeLine(w,h){ /* EMACS  (Text Fill)  Main:  LONG.TXT (1) --TOP-- *  ; a buffer named as its file has no name of its own */
    var b=w.b,f=b.file,name=f?f.name:'',s=qr?'Query Replace.  ':'EMACS  ('+b.mode+(b.fill?' Fill':'')+')  ';
    if(!qr&&(!f||up(b.name)!==up(name)))s+=b.name+':  ';
    if(!qr&&f)s+=name+' ('+f.gen+') ';
    s+=percent(w,h);
    if(b.mod)s+=' *';
    return s;
  }
  function draw(){
    if(!scr||gone)return;
    var out=[],cr=0,cc=0,at;
    if(banner){out.push(BANNER);while(out.length<ROWS)out.push('');scr.draw(out,1,0);return}
    if(W.length===1){at=paint(W[0],WIN,out,true);if(at){cr=at.r;cc=at.c}}
    else{ /* two windows: ten lines, a line of dashes, nine */
      var a=paint(W[0],10,out,wi===0);out.push('-'.repeat(70));
      var b=paint(W[1],9,out,wi===1),m=wi===0?a:b;
      if(m){cr=m.r+(wi===1?11:0);cc=m.c}
    }
    if(overlay){for(var q=0;q<overlay.length&&q<WIN;q++)out[q]=overlay[q];cr=Math.min(WIN-1,overlay.length);cc=0}
    if(mini){ /* the minibuffer: its text on top, a line of dashes under it */
      var M=rowsOf(mini.t);
      for(var z=0;z<M.length&&z<3;z++)out[z]=M[z];
      out[3]='-'.repeat(30);
      cr=Math.min(2,M.length-1);cc=M[cr].length;
    }
    var w=W[wi];
    out.push(mini?'('+mini.mode+')':modeLine(w,W.length>1?(wi===0?10:9):WIN).slice(0,COLS-1));
    out.push(echo[0],echo[1],echo[2]);
    if(prompt){cr=21+prompt.at;cc=Math.min(COLS-1,(prompt.p+prompt.t).length)}
    scr.draw(out.map(function(l){return String(l).slice(0,COLS)}),cr,cc);
  }

  /* ---------- the echo area's questions: a line typed after the prompt, rubout taking back, ^G giving up ---------- */
  function ask(p,then,o){ /* the prompt on the echo area's first line (or the one o.at says); after it is answered it stays there */
    o=o||{};prompt={p:p,t:'',then:then,at:o.at||0,keep:o.keep,key:o.key};
    if(!prompt.at)echo=[p,'',''];else echo[prompt.at]=p;
  }
  function promptKey(k){
    var p=prompt;
    if(k==='C-g'){prompt=null;bell();echo[p.at]=p.p+p.t+'^G';return}
    if(p.key){p.key(k);return}
    if(k==='C-m'||k==='ESC'&&p.esc){if(p.keep&&!p.keep(p.t)){bell();return}prompt=null;p.then(p.t);return}
    if(k==='DEL'||k==='Backspace'){p.t=p.t.slice(0,-1)}
    else if(k==='C-u'){p.t=''}
    else if(k==='C-q'){quote=function(c){p.t+=c;echo[0]=p.p+p.t}}
    else if(k.length===1)p.t+=k;
    else if(k==='TAB')p.t+='\t';
    else{bell();return}
    echo[p.at]=p.p+p.t;
  }

  /* ---------- files ---------- */
  function fileName(e){return up(e.name+'.'+e.ext)}
  function modeFor(ext){return TEXTMODE.indexOf(String(ext||'').toLowerCase())>=0?'Text':'Fundamental'}
  function full(abs,e,g){return T.dirName(abs)+fileName(e)+'.'+g}
  function where(spec){ /* {abs, name, ext, dirSpec} for a spec, the newest generation's node if there is one */
    var S=T.parse(spec),r=T.find1(spec,{ext:''});
    if(!r.e&&S.ext===null){var any=T.find1(spec+'.*');if(any.e)r=any}
    return {S:S,r:r};
  }
  function readInto(b,spec){ /* the file's text into the buffer: false and a message if it can't be read */
    var w=where(spec),S=w.S,r=w.r;
    if(!S.name)error('Null filename is not allowed');
    if(r.e){
      if(r.e.node.type==='d'||r.e.node.prot){msg('?Read access required');return false}
      var tx=P.text(r.e.node);b.L=tx.slice();if(!tx.open)b.L.push(''); /* the last line's CR LF: an empty line after it */
      b.file={abs:r.abs,name:fileName(r.e),ext:r.e.ext,gen:r.e.gen,dir:spec.match(/^(.*?[:>\]])?/)[1]||''};
      b.mode=modeFor(r.e.ext);b.r=b.c=0;b.mod=false;b.mark=null;
      return true;
    }
    if(!T.folder(S.dirs[0]))error('?No such directory');
    b.L=[''];b.r=b.c=0;b.mod=false;b.mark=null;
    b.file={abs:S.dirs[0],name:up(S.name+'.'+(S.ext||'')),ext:S.ext||'',gen:0,dir:spec.match(/^(.*?[:>\]])?/)[1]||''};
    b.mode=modeFor(S.ext);
    if(echo[0])echo[1]='(New File)';else msg('(New File)'); /* under the Find File: line, or on the first line */
    return true;
  }
  function write(b,spec){
    var dir=spec?(spec.match(/^(.*?[:>\]])?/)[1]||''):b.file.dir,S=spec?T.parse(spec):null;
    var name=spec?up(S.name+'.'+(S.ext===null?'':S.ext)):b.file.name;
    if(spec&&!S.name)error('Null filename is not allowed');
    var L=b.L.slice();if(L.length&&L[L.length-1]==='')L.pop();
    var got=T.writeNew(dir+name,L);
    if(!got){clearEcho();return}
    var abs=spec?S.dirs[0]:b.file.abs;
    b.file={abs:abs,name:up(got.name+'.'+got.ext),ext:got.ext,gen:got.gen,dir:dir};
    if(spec&&b.mode==='Fundamental'&&!b.modeSet)b.mode=b.mode;
    b.mod=false;
    msg('Written: '+T.dirName(abs)+up(got.name+'.'+got.ext+'.'+got.gen));
  }
  function bufNameFor(spec){var S=T.parse(spec);return up(S.name+(S.ext?'.'+S.ext:''))}
  function findFile(spec){
    var name=bufNameFor(spec),w=where(spec);
    for(var i=0;i<B.length;i++){var f=B[i].file;if(f&&w.r.e&&f.abs===w.r.abs&&f.name===fileName(w.r.e)){select(B[i]);return}}
    var b=bufNamed(name)||make(name);
    if(readInto(b,spec))select(b);
  }
  function select(b){if(b===cur)return;B.prev=cur;cur=b;W[wi].b=b;W[wi].top=b.top||0}

  /* ---------- searches: ^S and ^R search as each character is typed; altmode ends, ^G goes back ---------- */
  function startSearch(rev){search={rev:rev,t:'',from:pos(),fail:false,stack:[]};showSearch()}
  function showSearch(){echo=[(search.fail?'Failing ':'')+(search.rev?'Reverse ':'')+'I-Search: '+shown(search.t),'','']}
  function findFrom(t,p,rev){
    var i,j;
    if(!rev){
      for(i=p.r;i<cur.L.length;i++){j=cur.L[i].indexOf(t,i===p.r?p.c:0);if(j>=0)return {r:i,c:j+t.length,s:j}}
      if(t.indexOf('\n')>=0){var all=cur.L.join('\n'),off=0;for(i=0;i<p.r;i++)off+=cur.L[i].length+1;off+=p.c;var k=all.indexOf(t,off);if(k>=0)return offTo(k+t.length)}
    }else{
      for(i=p.r;i>=0;i--){var l=cur.L[i],lim=i===p.r?p.c:l.length;j=l.lastIndexOf(t,lim-t.length);if(j>=0&&lim-t.length>=0)return {r:i,c:j,s:j}}
    }
    return null;
  }
  function offTo(o){for(var i=0;i<cur.L.length;i++){if(o<=cur.L[i].length)return {r:i,c:o};o-=cur.L[i].length+1}return {r:cur.L.length-1,c:line().length}}
  function searchKey(k){
    var s=search;
    if(k==='C-g'){ /* a failing search goes back to what was found; one that is not, gives up where it started */
      if(s.fail&&s.stack.length){while(s.fail&&s.stack.length){var top=s.stack.pop();s.t=top.t;cur.r=top.r;cur.c=top.c;s.fail=top.fail}showSearch();bell();return}
      cur.r=s.from.r;cur.c=s.from.c;search=null;echo[0]+='^G';bell();return;
    }
    if(k==='ESC'){search=null;lastSearch=s.t||lastSearch;clearEcho();return}
    if(k==='C-s'||k==='C-r'){
      s.rev=k==='C-r';
      if(!s.t){s.t=lastSearch;if(!s.t){showSearch();return}}
      s.stack.push({t:s.t,r:cur.r,c:cur.c,fail:s.fail});
      var p=s.rev?{r:cur.r,c:cur.c-(s.rev&&!s.fail?0:0)}:pos();
      if(s.rev){var h0=findFrom(s.t,{r:cur.r,c:Math.max(0,cur.c-(s.t.length>0?1:0)+s.t.length-1)},true);var h=findFrom(s.t,pos(),true);if(h&&h.c===cur.c-0&&false)h=h0}
      var hit=s.rev?findFrom(s.t,{r:cur.r,c:cur.c},true):findFrom(s.t,p,false);
      if(hit){cur.r=hit.r;cur.c=hit.c;s.fail=false}else{s.fail=true;bell()}
      showSearch();return;
    }
    var ch=k==='C-m'?'\n':k==='C-j'?'\n':k==='TAB'?'\t':k.length===1?k:null;
    if(k==='DEL'||k==='Backspace'){
      if(!s.stack.length){showSearch();return}
      var t0=s.stack.pop();s.t=t0.t;cur.r=t0.r;cur.c=t0.c;s.fail=t0.fail;showSearch();return;
    }
    if(ch===null){search=null;lastSearch=s.t||lastSearch;clearEcho();return feed(k)} /* any other command ends the search and is done (^@ after a search sets the mark) */
    s.stack.push({t:s.t,r:cur.r,c:cur.c,fail:s.fail});
    s.t+=ch;
    if(!s.fail){
      var start=s.rev?{r:cur.r,c:Math.min(line().length,cur.c+s.t.length)}:{r:cur.r,c:Math.max(0,cur.c-(s.t.length-1))};
      var hit2=findFrom(s.t,start,s.rev);
      if(hit2){cur.r=hit2.r;cur.c=hit2.c}else{s.fail=true;bell()}
    }
    showSearch();
  }

  /* ---------- the minibuffer: M-% and M-X take their arguments there, as TECO text; two altmodes end it ---------- */
  function startMini(text,mode,then){mini={t:text,mode:mode,then:then,esc:false}}
  function miniKey(k){
    var m=mini;
    if(k==='C-g'){mini=null;bell();return}
    if(k==='ESC'){
      if(m.esc){mini=null;m.t=m.t.slice(0,-1);m.then(m.t);return}
      m.esc=true;m.t+='$';return;
    }
    m.esc=false;
    if(k==='DEL'||k==='Backspace'){if(m.t.length>m.base)m.t=m.t.slice(0,-1);return}
    if(k==='C-m'){m.t+='\n';return}
    if(k.length===1){m.t+=k;return}
    bell();
  }

  /* query replace: at each one, space replaces, rubout goes on to the next, ! replaces the rest, . replaces and stops,
     altmode stops, ^G gives up; any other key stops and is done as a command (N is typed in). The mode line says Query
     Replace. while it goes on, and the echo area is left as it was. */
  function queryReplace(from,to){
    if(!from)error('Null search string');
    qr={from:from,to:to,count:0};
    nextQR();
  }
  function nextQR(){
    var h=findFrom(qr.from,pos(),false);
    if(!h){qr=null;return}
    cur.r=h.r;cur.c=h.c;
  }
  function replaceHere(){var a={r:cur.r,c:cur.c-qr.from.length};del(a,pos());insert(qr.to);qr.count++}
  function qrKey(k){
    if(k===' '){replaceHere();nextQR();return}
    if(k==='DEL'){nextQR();return}
    if(k==='!'){replaceHere();var h;while((h=findFrom(qr.from,pos(),false))){cur.r=h.r;cur.c=h.c;replaceHere()}qr=null;return}
    if(k==='.'){replaceHere();qr=null;return}
    if(k==='C-g'){qr=null;bell();return}
    qr=null;
    if(k!=='ESC')feed(k);
  }

  /* ---------- the commands ---------- */
  function setMark(){cur.mark=pos()}
  function region(){if(!cur.mark)error('No mark set');return [cur.mark,pos()]}
  function vline(d){ /* ^N ^P: down or up a line, keeping the column the first one started from */
    if(goal===null)goal=cur.c;thisGoal=true;
    var r=cur.r+d;
    if(r<0)return false;
    if(r>cur.L.length-1){if(d>0){cur.c=line().length}return false}
    cur.r=r;cur.c=Math.min(goal,line().length);return true;
  }
  function page(d){ /* ^V and M-V: the window moves by its height less two lines, and point goes to its top line */
    var w=W[wi],h=W.length>1?(wi===0?10:9):WIN,step=Math.max(1,h-2),r=w.top+d*step;
    if(r>cur.L.length-1)r=w.top;
    if(r<0)r=0;
    w.top=r;cur.r=r;cur.c=0;
  }
  var KEY={
    'C-f':function(){repeat(fwd)},'C-b':function(){repeat(back)},'C-h':function(){repeat(back)},
    'C-n':function(){repeat(function(){return vline(1)})},'C-p':function(){repeat(function(){return vline(-1)})},
    'C-a':function(){cur.c=0},'C-e':function(){cur.c=line().length},
    'C-d':function(){var a=pos();repeat(fwd);var s=del(a,pos());if(arg!==null)killText(s)},
    'DEL':function(){var a=pos();repeat(back);var s=del(pos(),a);if(arg!==null)killText(s,true)},
    'C-k':function(){
      var a=pos(),s;
      if(arg!==null){var k=arg;if(k>0){cur.r=Math.min(cur.L.length-1,cur.r+k);cur.c=0;if(cur.r===a.r)cur.c=line().length}else{cur.r=Math.max(0,cur.r+k);cur.c=0}s=del(a,pos());killText(s,k<=0);return}
      if(cur.c===line().length){if(cur.r===cur.L.length-1)return;cur.r++;cur.c=0}else cur.c=line().length;
      s=del(a,pos());killText(s);
    },
    'C-y':function(){if(!kill.length)return;setMark();var a=pos();insert(kill[arg!==null&&arg>1?Math.min(arg-1,kill.length-1):0]);lastYank={a:a,i:0};thisYank=true},
    'C-@':function(){setMark();msg('')},
    'C-w':function(){var R=region();killText(del(R[0],R[1]))},
    'C-x':function(){pre='C-x'},
    'C-o':function(){repeat(function(){var c=cur.c,r=cur.r;insert('\n');cur.r=r;cur.c=c})},
    'C-t':function(){
      var l=line(),c=cur.c;if(c===0)return;if(c===l.length)c--;if(c===0)return;
      modify();cur.L[cur.r]=l.slice(0,c-1)+l.charAt(c)+l.charAt(c-1)+l.slice(c+1);cur.c=c+1;
    },
    'C-q':function(){quote=function(ch){repeat(function(){insert(ch)})}},
    'C-l':function(){}, /* the screen drawn again as it is */
    'C-v':function(){page(arg===null?1:arg>0?1:-1)},
    'C-m':function(){repeat(function(){insert('\n')})},'C-j':function(){repeat(function(){insert('\n')})},
    'TAB':function(){repeat(function(){insert('\t')})},
    'C-s':function(){startSearch(false)},'C-r':function(){startSearch(true)},
    'C-u':function(){arg=(argSet?arg:1)*4;argSet=true;keep=true},
    'C-g':function(){bell()},
    'C-_':function(){help()},
    'C-z':function(){pre='C-z'}
  };
  var META={
    'f':function(){repeat(function(){fwdWord()})},'b':function(){repeat(function(){backWord()})},
    'd':function(){var a=pos();repeat(fwdWord);killText(del(a,pos()))},
    'DEL':function(){var a=pos();repeat(backWord);killText(del(pos(),a),true)},
    '<':function(){setMark();cur.r=0;cur.c=0},'>':function(){setMark();cur.r=cur.L.length-1;cur.c=line().length},
    'v':function(){page(-1)},
    'w':function(){region();kill.unshift(between(cur.mark,pos()));if(kill.length>8)kill.pop()},
    'y':function(){
      if(!lastYank)error('Previous command was not a yank');
      del(lastYank.a,pos());lastYank.i=(lastYank.i+1)%kill.length;insert(kill[lastYank.i]);thisYank=true;
    },
    'u':function(){caseWord(function(s){return s.toUpperCase()})},'l':function(){caseWord(function(s){return s.toLowerCase()})},
    'c':function(){caseWord(function(s){return s.charAt(0).toUpperCase()+s.slice(1).toLowerCase()})},
    '%':function(){startMini(' MM Query Replace$','Query Replace',function(t){var p=t.replace(/^ MM Query Replace\$/,'').split('$');queryReplace(p[0]||'',p[1]||'')});mini.base=mini.t.length},
    'x':function(){ask('M-X ',function(t){extended(t.trim())},{keep:function(t){return !t.trim()||match(t.split('$')[0].trim()).length===1}})},
    '?':function(){help()},
    'C-m':function(){}
  };
  function autoFill(){ /* Auto Fill: a space typed past the fill column breaks the line at the last space before it */
    var l=line();if(shown(l.slice(0,cur.c)).length<=FILLCOL+1)return;
    var j=l.lastIndexOf(' ',Math.min(cur.c-2,FILLCOL));if(j<=0)return;
    var k=j;while(k>0&&l.charAt(k-1)===' ')k--;
    cur.L.splice(cur.r,1,l.slice(0,k),l.slice(j+1));cur.r++;cur.c-=j+1;
  }
  function caseWord(f){repeat(function(){var a=pos();fwdWord();var b=pos();if(a.r!==b.r)return;modify();var l=line();cur.L[cur.r]=l.slice(0,a.c)+f(l.slice(a.c,b.c))+l.slice(b.c)})}
  var CX={
    'C-s':function(){
      if(!cur.file){ask('Write File: ',function(t){if(t.trim())write(cur,t.trim());})}
      else if(!cur.mod)echo=['','(No changes need to be written)','']; /* on the echo area's second line */
      else write(cur,null);
    },
    'C-w':function(){ask('Write File: ',function(t){if(t.trim())write(cur,t.trim())})},
    'C-f':function(){ask('Find File: ',function(t){if(t.trim())findFile(t.trim())})},
    'C-v':function(){ask('Visit File: ',function(t){if(t.trim()){readInto(cur,t.trim());W[wi].top=0}})},
    'C-b':function(){listBuffers()},
    'b':function(){var d=(B.prev&&B.indexOf(B.prev)>=0?B.prev:cur).name;ask('Select Buffer ('+d+'): ',function(t){var nm=t.trim()||d,b=bufNamed(nm);if(!b){b=make(up(nm));msg('(New Buffer)')}select(b)})},
    'k':function(){var d=cur.name;ask('Kill Buffer: ',function(t){
      var b=bufNamed(t.trim()||d);if(!b)error('No such buffer');
      B.splice(B.indexOf(b),1);if(!B.length)make('Main');
      W.forEach(function(w){if(w.b===b)w.b=B[0]});if(cur===b)cur=W[wi].b;
    })},
    'C-x':function(){if(!cur.mark)error('No mark set');var m=cur.mark;cur.mark=pos();cur.r=m.r;cur.c=m.c},
    '2':function(){ /* two windows: the new one, below, has a buffer of its own, W2 */
      if(W.length>1)return;
      var b=bufNamed('W2')||make('W2');b.fill=cur.fill;
      W=[{b:cur,top:W[0].top,r:cur.r,c:cur.c},{b:b,top:0,r:b.r,c:b.c}];wi=1;cur.top=W[0].top;cur=b;
    },
    '1':function(){if(W.length<2)return;W=[W[wi]];wi=0},
    'o':function(){if(W.length<2){bell();return}var w=W[wi];w.r=cur.r;w.c=cur.c;wi=1-wi;cur=W[wi].b;cur.r=W[wi].r;cur.c=W[wi].c},
    'h':function(){cur.mark={r:cur.L.length-1,c:cur.L[cur.L.length-1].length};cur.r=0;cur.c=0},
    'C-c':function(){exit()},
    'C-z':function(){exit()}
  };
  function listBuffers(){
    var o=['','  #  Buffer   (Mode)        Filenames','  (* means buffer needs saving)',''];
    B.forEach(function(b,i){
      o.push('  '+(i+1)+'  '+b.name+'  ('+b.mode+')  '+(b.mod?'*':' ')+' '+(b.file?T.dirName(b.file.abs)+b.file.name+'.0 ('+b.file.gen+')':''));
    });
    o.push('');
    overlay=o;
  }
  /* M-X: the commands it takes here, by their full names or any unique start */
  var EXT={
    'Auto Fill Mode':function(){cur.fill=!cur.fill},
    'Text Mode':function(){cur.mode='Text'},'Fundamental Mode':function(){cur.mode='Fundamental'},
    'Query Replace':function(){META['%']()},
    /* with no file named, Write File writes the one visited and Insert File inserts it, point before what comes in */
    'Write File':function(a){if(a)write(cur,a);else if(cur.file)write(cur,null);else error('No default file name')},
    'Find File':function(a){if(a)findFile(a)},'Visit File':function(a){if(a)readInto(cur,a)},
    'Save All Files':function(){B.forEach(function(b){if(b.mod&&b.file){var c=cur;cur=b;write(b,null);cur=c}})},
    'Kill Buffer':function(a){CX.k()},'List Buffers':function(){listBuffers()},
    'Insert File':function(a){
      var w=where(a||(cur.file?cur.file.dir+cur.file.name:''));if(!w.r.e)error('File not found');
      var at=pos();insert(P.text(w.r.e.node).join('\n')+'\n');cur.r=at.r;cur.c=at.c;
    },
    'Count Lines Region':function(){var R=region();msg(String(Math.abs(R[0].r-R[1].r)))},
    'Return to Superior':function(){exit()},'What Cursor Position':function(){whereAmI()},
    'Overwrite Mode':function(){cur.over=!cur.over}
  };
  function match(name){ /* a name not one of them, or not one only, is not taken: return does nothing until it is */
    var hit=Object.keys(EXT).filter(function(k){return k.toLowerCase().indexOf(name.toLowerCase())===0});
    var exact=hit.filter(function(k){return k.toLowerCase()===name.toLowerCase()});
    return exact.length?exact:hit;
  }
  function extended(t){ /* M-X name, or M-X name$argument */
    var name=t.split('$')[0].trim();
    if(!name)return;
    EXT[match(name)[0]](t.split('$').slice(1).join('$').trim());
  }
  function whereAmI(){
    var o=0,all=0,i;for(i=0;i<cur.L.length;i++){if(i<cur.r)o+=cur.L[i].length+2;all+=cur.L[i].length+2}o+=cur.c;
    var ch=chAt();
    msg('X='+shown(line().slice(0,cur.c)).length+' Y='+cur.r+' CH='+(ch?(ch==='\n'?13:ch.charCodeAt(0)):'EOB')+' .='+o+'('+(all?Math.floor(o*100/all):0)+'% of '+all+') H=<0,'+all+'>');
  }
  /* ^_ (and M-?): Doc (? for help): in the echo area; ? lists what it takes, a letter does it, Q or rubout gives up.
     The words of the list are this terminal's, in the form of EMACS's own. */
  var DOC=['You are at top level.','Type a letter to say which kind of help you want:',
    'C   says what a key does.  You type the key.','D   describes a command.  You type its name.',
    'A   lists the commands whose names have a word in them.  You type the word.','L   shows the last keys you typed.',
    'Q or Rubout  gives up: no help wanted.','',
    'The commonest keys: ^F ^B ^N ^P move, ^A ^E to the ends of the line, ^V M-V by','screens, M-< M-> to the ends of the buffer, ^D and Rubout delete, ^K kills a line,',
    '^Y brings it back, ^@ sets the mark, ^W kills to it, ^S ^R search, M-% replaces,','^X^F finds a file, ^X^S saves it, ^X^C goes back to the EXEC.'];
  var NAMES={'C-f':'^R Forward Character','C-b':'^R Backward Character','C-n':'^R Down Real Line','C-p':'^R Up Real Line','C-a':'^R Beginning of Line',
    'C-e':'^R End of Line','C-d':'^R Delete Character','DEL':'^R Backward Delete Character','C-k':'^R Kill Line','C-y':'^R Un-kill','C-w':'^R Kill Region',
    'C-@':'^R Set/Pop Mark','C-s':'^R Incremental Search','C-r':'^R Reverse Search','C-v':'^R Next Screen','C-l':'^R New Window','C-o':'^R Open Line',
    'C-t':'^R Transpose Characters','C-q':'^R Quoted Insert','C-g':'Quit','C-x':'Prefix Character','C-_':'Help'};
  function help(){
    var at=0;
    function q(){ask('Doc (? for help): ',function(){},{at:at,key:key})}
    function key(k){
      var p=prompt;
      if(k==='?'){echo[p.at]=p.p+'?';overlay=DOC.slice();at=Math.min(2,at+1);q();return}
      var u=k.length===1?k.toUpperCase():k;
      if(u==='Q'||k==='DEL'){prompt=null;overlay=null;return}
      if(u==='C'){ /* Character: the key, and what it runs, in the form EMACS gives it; the one-line descriptions are this terminal's */
        echo=['Character: ','',''];prompt={p:'Character: ',t:'',at:0,key:function(c){
          prompt=null;var kn=keyName(c),n=c.length===1?'^R Self Insert':NAMES[c];echo[0]='Character: '+kn;
          var o=overlay&&overlay[0]!=='You are at top level.'?overlay.filter(function(x){return x!==''}):[];
          if(!n)o.push('The command '+kn+' is not defined.');
          else o.push(c.length===1?'The command '+c+' is the built-in TECO command '+n+':':'The command '+keyName(c,1)+' runs the function '+n+':',DESC[n]||'');
          overlay=o.concat(['']);
        }};return;
      }
      if(u==='D'){echo=['','',''];ask('Describe: ',function(t){ /* a command by name: what it does */
        var hit=Object.keys(DESC).filter(function(k){return k.toLowerCase().replace(/^\^r /,'').indexOf(t.trim().toLowerCase())===0})[0];
        if(!hit)error('No such function');overlay=[hit+':',DESC[hit],''];
      });return}
      bell();
    }
    q();
  }
  function keyName(k,long){ /* C-K at the prompt, Control-K in the description */
    if(k==='DEL')return 'Rubout';if(k==='TAB')return 'Tab';if(k==='C-m')return 'Return';if(k==='ESC')return 'Altmode';
    if(/^C-.$/.test(k))return (long?'Control-':'C-')+k.charAt(2).toUpperCase();
    return k;
  }
  var DESC={'^R Forward Character':'Moves point forward a character, or as many as the argument says.','^R Backward Character':'Moves point back a character.',
    '^R Down Real Line':'Moves point down a line, to the same column.','^R Up Real Line':'Moves point up a line, to the same column.',
    '^R Beginning of Line':'Moves point to the start of the line.','^R End of Line':'Moves point to the end of the line.',
    '^R Delete Character':'Deletes the character after point.','^R Backward Delete Character':'Deletes the character before point.',
    '^R Kill Line':'Kills the rest of the line, or the end of the line when only that is left; the text goes on the kill ring.',
    '^R Un-kill':'Puts back the text last killed, before point.','^R Kill Region':'Kills the text between point and the mark.',
    '^R Set/Pop Mark':'Sets the mark where point is.','^R Incremental Search':'Searches forward as you type the string.',
    '^R Reverse Search':'Searches back as you type the string.','^R Next Screen':'Shows the next screenful of text.',
    '^R New Window':'Draws the screen again.','^R Open Line':'Puts a line break after point, staying where it was.',
    '^R Transpose Characters':'Swaps the characters on each side of point.','^R Quoted Insert':'Inserts the next character typed, whatever it is.',
    '^R Self Insert':'Inserts the character typed, as many times as the argument says.','Quit':'Stops what is going on.',
    'Prefix Character':'Reads another character and runs what the two together mean.','Help':'Asks what kind of help you want.'};
  function exit(){ /* ^X^C: back to the EXEC, the fork kept for CONTINUE */
    gone=true;KEPT=ed;
    var w=T.fork();
    T.fork({S:T.parse('sys:emacs.exe'),abs:'/subsys',e:{name:'emacs',ext:'exe',gen:1,key:'emacs.exe.1',node:(T.folder('/subsys').kids['emacs.exe.1']||{})},resume:function(){T.emacsContinue()}});
    var d=done;done=null;if(scr)scr.close();if(d)d();
  }

  /* ---------- the keys ---------- */
  function norm(k){
    if(k==='Enter')return 'C-m';if(k==='Backspace')return 'DEL';if(k==='Tab')return 'TAB';if(k==='Escape'||k==='C-['||k==='C-3')return 'ESC';
    if(k==='C- '||k==='C-2'||k==='C-@')return 'C-@';if(k==='C-/'||k==='C-7'||k==='C--')return 'C-_';
    if(k==='ArrowUp')return 'C-p';if(k==='ArrowDown')return 'C-n';if(k==='ArrowLeft')return 'C-b';if(k==='ArrowRight')return 'C-f';
    if(k==='PageDown')return 'C-v';if(k==='PageUp')return 'M-v';if(k==='C-i')return 'TAB';
    return k;
  }
  var keep=false;
  function feed(k0){
    if(gone)return;
    var k=norm(k0);
    try{
      if(banner){banner=false}
      if(quote){var q=quote;quote=null;q(k.length===1?k:k==='C-m'?'\r':k==='TAB'?'\t':k==='DEL'?'\x7f':k==='ESC'?'\x1b':/^C-.$/.test(k)?String.fromCharCode(k.charCodeAt(2)&31):'');finish();return}
      if(mini){miniKey(k);draw();return}
      if(prompt){promptKey(k);draw();return}
      if(overlay){overlay=null;if(k===' '){draw();return}}
      if(search){searchKey(k);draw();return}
      if(qr){qrKey(k);draw();return}
      if(k==='M-v'){run(META.v);return}
      if(pre==='ESC'){
        pre=null;
        if(/^[0-9]$/.test(k)||k==='-'){arg=(argDigits?arg*10:0)+(k==='-'?0:+k);argSet=argDigits=true;pre='ESCARG';draw();return}
        var e=k.length===1?k.toLowerCase():k;
        if(!P.has(META,e)){bell();echo=['','',''];finish();return}
        run(META[e]);return;
      }
      if(pre==='ESCARG'&&/^[0-9]$/.test(k)){arg=arg*10+ +k;draw();return}
      if(pre==='ESCARG')pre=null;
      if(pre==='C-u'&&/^[0-9-]$/.test(k)){arg=(argDigits?arg*10:0)+(k==='-'?0:+k);if(k==='-')argNeg=true;argDigits=true;draw();return}
      if(pre==='C-u')pre=null;
      if(pre==='C-x'){
        pre=null;
        var x=k.length===1?k.toLowerCase():k;
        if(!P.has(CX,x)){bell();finish();return}
        run(CX[x]);return;
      }
      if(pre==='C-z'){pre=null;var z=k.length===1?k.toLowerCase():'';if(P.has(META,z))run(META[z]);else{bell();finish()}return} /* ^Z: control-meta, here as meta */
      if(k==='ESC'){pre='ESC';draw();return}
      if(k==='C-u'){arg=(argSet?arg:1)*4;argSet=true;argDigits=false;pre='C-u';draw();return}
      if(k.length===1){run(function(){repeat(function(){if(cur.over&&cur.c<line().length){modify();cur.L[cur.r]=line().slice(0,cur.c)+k+line().slice(cur.c+1);cur.c++}else insert(k);if(k===' '&&cur.fill)autoFill()})});return}
      if(!P.has(KEY,k)){bell();finish();return}
      run(KEY[k]);
    }catch(e){
      if(!(e instanceof E))throw e;
      arg=null;argSet=false;argDigits=false;pre=null;argNeg=false;msg(e.m);bell();draw();
    }
  }
  var argNeg=false;
  function finish(){arg=null;argSet=false;argDigits=false;argNeg=false;draw()}
  function run(f){
    thisKill=false;thisGoal=false;thisYank=false;keep=false;
    if(argNeg&&arg!==null){arg=-(arg||1)}
    try{f()}
    finally{
      lastKill=thisKill;if(!thisGoal)goal=null;if(!thisYank)lastYank=null;
      if(!keep){arg=null;argSet=false;argDigits=false;argNeg=false}
    }
    if(!gone)draw();
  }
  function show(){
    P.program(function(S,res){scr=S;done=res;gone=false;draw();return {feed:feed,draw:draw}},{fit:[80,24]});
  }
  ed={
    start:function(spec){
      if(spec){
        try{
          readInto(cur,spec);banner=false; /* the file in the buffer Main */
        }catch(e){if(!(e instanceof E))throw e;msg(e.m);banner=false}
      }
      show();
    },
    resume:function(){KEPT=null;gone=false;show()}
  };
  return ed;
}
});
