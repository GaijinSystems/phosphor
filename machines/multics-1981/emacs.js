/* PHOSPHOR-9 terminal: machine "multics-1981", Multics Emacs, the display editor: after the terminal-type question,
   buffers on the full screen with the mode line, the pathname line and the two-line minibuffer under them; ^F ^B ^N
   ^P ^A ^E, ESC-F ESC-B, ESC-< ESC->, ^V ESC-V, ^D, rubout, ^K and ^Y with a ring of ten kills, ^@ and ^W, ESC-W, ^X^X,
   ^S and ^R searches, ^O ^T ^Q ^L, ESC-D, ESC-rubout, ESC-U ESC-L ESC-C, ESC-G, ^U and ESC-digits, ^X^F ^X^S ^X^W ^X^R
   ^XI, ^XB ^X^B ^XK, ESC-X, ^G, ^X^C, and ^Z^Z or the BREAK key (^C here) for QUIT, after which start comes back.
   Text mode, with filling, for a segment named .text or .runoff. Loaded the first time emacs runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The keys, prompts and messages are Multics Emacs's (e_binding_table_, e_macops_, e_basic_, e_multics_files_,
   e_listen_interface_ and e_redisplay_ in the MR12.8 sources), and the screens those of Emacs under MR12.8 on the
   DPS8M simulator with a VT100; the code is new. MR12.8's mode line names Emacs 12.10; this one names no release. */
Phosphor.setup(function(P){
'use strict';
var M=P.multics,S=M.S;
/* the terminal controllers in >unb, as list_emacs_ctls names them */
var CTLS=['adds980','adm2','adm3a','ambassador','cdc713','concept100','delta4000','dg132b','dku7102','dm1521','dm2500','dm3000','fox1100',
  'hazeltine1510','heath19','hp2645','ibm3101','infoton100','iq120','iriscope200','ktm2','mmind','owl1200','pe550','regent200','smarterm',
  'tdv2220','tek4023','tek4025','teleray1061','tvi912','tvi920','versaterm','vip7200','vip7201','vip7800','vis200','vistar','vt100','vt132','vt52'];
var EQUIV={vt102:'vt100',h19:'heath19',adm3:'adm3a',concept:'concept100'};
var pending=null,ED=null; /* a QUIT editor, waiting for start; the editor of this process */
var R0=M.resume,D0=M.drop;
M.resume=function(){if(pending){var p=pending;pending=null;p();return true}return R0()};
M.drop=function(){pending=null;D0()};
function known(t){t=String(t).toLowerCase();if(P.has(EQUIV,t))t=EQUIV[t];return CTLS.indexOf(t)>=0?t:null}

M.emacs=function(a){
  var paths=[],ttp=null,query=false;
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x==='-ttp'||x==='-terminal_type'){if(i+1>=a.length){M.err('emacs: Expected argument missing. '+x);return}ttp=a[++i];continue}
    if(x==='-query'){query=true;continue}
    if(x==='-reset'){S.emacsTtp=null;continue}
    if(x.charAt(0)==='-'){M.err('emacs: Specified control argument is not implemented by this command. '+x);return}
    paths.push(x);
  }
  if(ED&&pending){pending=null;ED.enter(paths);return} /* the editor left by a QUIT: emacs goes back into it */
  if(ttp!==null){
    if(!known(ttp)){M.out('Unknown terminal type.');ask(true);return}
    S.emacsTtp=known(ttp);go();return;
  }
  if(S.emacsTtp&&!query){go();return}
  ask(false);
  function go(){ED=Editor();ED.enter(paths)}
  function ask(bother){ /* e_listen_interface_'s eli:query */
    M.out('');
    if(bother){
      P.ask('Do you want a list of known types? ',function(l){
        if(l===P.INT){M.quitHere(l);return}
        if(/^[yY]/.test(String(l||'')))listCtls();
        M.out('Type "quit" to abort.');
        what('What type of terminal do you have? ');
      },true);
      return;
    }
    what('What type of terminal do you have? ');
  }
  function what(p){
    P.ask(p,function(l){
      if(l===null||l===P.INT){M.quitHere(l);return}
      var w=String(l).trim().split(/\s+/)[0]||'';
      if(!w||/^[?%*]$/.test(w)||/^[-+\d.]+$/.test(w)){M.out('');what('Do not understand.  Try again: ');return}
      if(w.toLowerCase()==='quit')return;
      var t=known(w);
      if(!t){M.out('Unknown terminal type.');ask(true);return}
      S.emacsTtp=t;go();
    },true);
  }
};
function listCtls(){ /* list_emacs_ctls: where the controllers are, and three to a line (as MR12.8's lists them) */
  M.out('Listing of Emacs terminal controllers:');
  M.out('');
  M.out('   in >system_library_unbundled');
  for(var i=0;i<CTLS.length;i+=3)M.out('        '+CTLS.slice(i,i+3).map(function(x){return x.padEnd(25)}).join('').replace(/ +$/,''));
  M.out('');
}

function Editor(){
  var B=[],cur=null,KR=[],lastKill=false,thisKill=false,arg=null,argNeg=false,pre=null,mb=['',''],mbLast=0,mbGone=-1,
    prompt=null,local=null,lastSearch='',scr=null,done=null,Sx=null,gone=false,goalCol=null,thisGoal=false,
    FILL=78,TAB=10,ROWS=24,COLS=80,LDEND='-- * * * * * * * * * * * * --';
  function Buf(name){return {name:name,L:[''],r:0,c:0,mark:null,path:null,mod:false,mode:'Fundamental',fill:false,top:0}}
  function buf(name){for(var i=0;i<B.length;i++)if(B[i].name===name)return B[i];return null}
  function make(name){var b=Buf(name);B.push(b);return b}
  cur=make('main');

  /* ---------- the minibuffer: two lines, each new message or prompt in the other ---------- */
  /* a message goes on the line e_redisplay_'s rdis-choose-echo-linex favours: the line a passing remark left, else a
     blank one (the lower before the upper), else the one below the last message, else the upper */
  function mbLine(){
    var best=0,favor=99;
    for(var x=0;x<2;x++){
      var f=x===mbGone?10:!mb[x].trim()?(x===0?30:20):x>mbLast?40:x===0?60:x===mbLast?70:80;
      if(f<favor){favor=f;best=x}
    }
    mbGone=-1;return best;
  }
  function mbSay(s,passing){var x=mbLine();mb[x]='     '+s;mbLast=x;if(passing)mbGone=x;return x}
  function remark(s){return mbSay(s,true)}
  function E(m){this.m=m}
  function error(m){throw new E(m)}
  function beep(){P.click(1,420)}
  function ask(p,then){ /* a line typed into the minibuffer, on its upper line; then(text) when it ends with a newline */
    var at=0;mbLast=0;
    prompt={at:at,p:'     '+p,t:'',then:then};
    mb[at]=prompt.p;
  }

  /* ---------- the buffer's text ---------- */
  function line(){return cur.L[cur.r]}
  function modify(){
    if(!cur.mod){
      var empty=cur.L.length===1&&cur.L[0]==='';
      if(!empty)remark('Modified.');
      cur.mod=true;
    }
  }
  function insert(s){
    modify();
    var parts=s.split('\n'),l=line(),before=l.slice(0,cur.c),after=l.slice(cur.c);
    if(parts.length===1){cur.L[cur.r]=before+s+after;cur.c+=s.length;return}
    var rows=[before+parts[0]].concat(parts.slice(1,-1),[parts[parts.length-1]+after]);
    cur.L.splice.apply(cur.L,[cur.r,1].concat(rows));
    cur.r+=parts.length-1;cur.c=parts[parts.length-1].length;
  }
  function pos(){return {r:cur.r,c:cur.c}}
  function cmp(a,b){return a.r-b.r||a.c-b.c}
  function textBetween(a,b){
    if(cmp(a,b)>0){var t=a;a=b;b=t}
    if(a.r===b.r)return cur.L[a.r].slice(a.c,b.c);
    var o=[cur.L[a.r].slice(a.c)];
    for(var i=a.r+1;i<b.r;i++)o.push(cur.L[i]);
    o.push(cur.L[b.r].slice(0,b.c));
    return o.join('\n');
  }
  function del(a,b){ /* the text between two places goes; point to the first */
    if(cmp(a,b)>0){var t=a;a=b;b=t}
    if(!cmp(a,b))return '';
    var s=textBetween(a,b);
    modify();
    var head=cur.L[a.r].slice(0,a.c),tail=cur.L[b.r].slice(b.c);
    cur.L.splice(a.r,b.r-a.r+1,head+tail);
    cur.r=a.r;cur.c=a.c;
    if(cur.mark){ /* a mark in what went stays where the text closed up */
      var m=cur.mark;
      if(cmp(m,b)>=0){if(m.r===b.r)m.c=a.c+(m.c-b.c);m.r-=b.r-a.r}
      else if(cmp(m,a)>0){m.r=a.r;m.c=a.c}
    }
    return s;
  }
  function kill(s,back){ /* a kill: after another kill, it goes with it */
    if(lastKill&&KR.length){KR[0]=back?s+KR[0]:KR[0]+s}
    else{KR.unshift(s);if(KR.length>10)KR.pop()}
    thisKill=true;
  }
  function atEnd(){return cur.r===cur.L.length-1&&cur.c===line().length}
  function atStart(){return cur.r===0&&cur.c===0}
  function fwd(){if(cur.c<line().length)cur.c++;else if(cur.r<cur.L.length-1){cur.r++;cur.c=0}else return false;return true}
  function back(){if(cur.c>0)cur.c--;else if(cur.r>0){cur.r--;cur.c=line().length}else return false;return true}
  function ch(){return cur.c<line().length?line().charAt(cur.c):cur.r<cur.L.length-1?'\n':''}
  function chBefore(){return cur.c>0?line().charAt(cur.c-1):cur.r>0?'\n':''}
  function wordc(c){return /[A-Za-z0-9_]/.test(c)}
  function fwdWord(){while(!atEnd()&&!wordc(ch()))fwd();while(!atEnd()&&wordc(ch()))fwd()}
  function backWord(){while(!atStart()&&!wordc(chBefore()))back();while(!atStart()&&wordc(chBefore()))back()}
  function hpos(r,c){var l=cur.L[r],x=0;for(var i=0;i<c;i++)x+=width(l.charAt(i),x);return x}
  function width(c,x){if(c==='\t')return TAB-x%TAB;var k=c.charCodeAt(0);return k<32||k===127?4:1}
  function toCol(r,col){var l=cur.L[r],x=0,i=0;for(;i<l.length;i++){var w=width(l.charAt(i),x);if(x+w>col)break;x+=w}return i}

  /* ---------- the screen ---------- */
  function shown(l){ /* tabs to every tenth column, other control characters as \ooo */
    var o='';
    for(var i=0;i<l.length;i++){
      var c=l.charAt(i),k=c.charCodeAt(0);
      if(c==='\t')o+=' '.repeat(TAB-o.length%TAB);
      else if(k<32||k===127)o+='\\'+('00'+k.toString(8)).slice(-3);
      else o+=c;
    }
    return o;
  }
  function rowsOf(t,W){ /* a long line goes on in the next, after \c */
    if(t.length<=W)return [t];
    var R=[t.slice(0,W)];
    for(var i=W;i<t.length;i+=W-2)R.push('\\c'+t.slice(i,i+W-2));
    return R;
  }
  function draw(){
    if(!scr)return;
    var rows=ROWS,W=COLS-1,H=rows-4,out=[],cr=0,cc=0; /* the VT100's 24 lines of 80, the last column left alone */
    /* where point is: its row within its line, and column */
    function place(r,c){
      var x=shown(cur.L[r].slice(0,c)).length;
      if(x<W||(x===W&&shown(cur.L[r]).length===W&&false))return {k:0,x:x};
      return {k:1+Math.floor((x-W)/(W-2)),x:2+(x-W)%(W-2)};
    }
    function hgt(r){return rowsOf(shown(cur.L[r]),W).length}
    var p=place(cur.r,cur.c);
    /* keep point in the window: when it leaves it, its line goes to the middle */
    var used=0,inWin=false;
    if(cur.top>cur.L.length-1)cur.top=Math.max(0,cur.L.length-1);
    if(cur.r>=cur.top){for(var i=cur.top;i<cur.r&&used<H;i++)used+=hgt(i);inWin=used+p.k<H}
    if(!inWin){
      var want=Math.floor(H/2),t=cur.r,above=p.k;
      while(t>0&&above+hgt(t-1)<=want){t--;above+=hgt(t)}
      cur.top=t;
    }
    for(var j=cur.top;j<cur.L.length&&out.length<H;j++){
      var R=rowsOf(shown(cur.L[j]),W);
      if(j===cur.r){cr=out.length+p.k;cc=p.x}
      for(var k=0;k<R.length&&out.length<H;k++)out.push(R[k]);
    }
    while(out.length<H)out.push('');
    if(local){
      for(var q=0;q<local.length&&q<H;q++)out[q]=local[q].slice(0,W);
      if(!prompt){cr=Math.min(H-1,local.length-1);cc=Math.min(W,local[cr].length)}
    }
    var minor=cur.fill?' <fill>':'';
    out.push(('Emacs ('+cur.mode+minor+') - '+cur.name).slice(0,W));
    out.push(cur.mod||cur.path?(cur.mod?' *':'  ')+(cur.path?' '+cur.path:''):'');
    out.push(mb[0].slice(0,W+1));out.push(mb[1].slice(0,W+1));
    if(prompt){cr=H+2+prompt.at;cc=Math.min(W,(prompt.p+prompt.t).length)}
    scr.draw(out,cr,cc);
  }

  /* ---------- files ---------- */
  function abs(n){return M.mp(P.pathOf(n))}
  function entry(p){return p.replace(/^.*>/,'')}
  function setMode(b,name){
    var sfx=(name.match(/\.([^.]+)$/)||[])[1]||'';
    b.mode='Fundamental';b.fill=false;
    if(sfx==='text'||sfx==='runoff'||sfx==='compin'){b.mode='Text';b.fill=true}
    else if(sfx==='pl1'||sfx==='cds'||sfx==='rd')b.mode='PL/I';
    else if(sfx==='fortran')b.mode='Fortran';
    else if(sfx==='lisp'||sfx==='lap')b.mode='Lisp';
    else if(sfx==='alm')b.mode='ALM';
  }
  function findFile(name){
    name=name.trim();
    if(!name)error('You must supply a pathname.');
    var r=M.path(name);
    if(r.err)error(r.err+' '+(r.shown||name));
    var where=r.n?abs(r.n):(r.shown.charAt(0)==='>'?r.shown:M.mp(r.abs));
    for(var i=0;i<B.length;i++)if(B[i].path===where){if(B[i]!==cur){cur=B[i];remark('Buffer '+cur.name+' contains '+where)}return}
    if(r.n&&r.n.type==='d')error('Entry is a directory. '+where);
    if(r.n&&r.n.bin)error(where+' is an object segment.');
    if(r.n&&!M.can(r.n,'r'))error('Incorrect access on entry. '+where);
    var bn=entry(where).replace(/\.[^.]*$/,'')||entry(where),k=1;
    while(buf(bn)&&!(buf(bn).L.length===1&&!buf(bn).L[0]&&!buf(bn).path)){k++;bn=entry(where).replace(/\.[^.]*$/,'')+k}
    var b=buf(bn)||make(bn);
    cur=b;b.path=where;b.mod=false;b.r=b.c=0;b.top=0;b.mark=null;
    if(r.n){var T=P.text(r.n);b.L=T.length?T.slice():[''];if(T.length&&!T.open)b.L.push('')}
    else{b.L=[''];remark('Entry not found. '+where)}
    setMode(b,entry(where));
  }
  function body(b){ /* the lines a segment holds: a newline ends each, and Emacs adds one to a last line without */
    var L=b.L.slice();if(L.length>1&&L[L.length-1]==='')L.pop();else if(L.length===1&&L[0]==='')L=[];
    return L;
  }
  function writeTo(b,name){
    var r=M.path(name);
    if(r.err)error(r.err+' '+(r.shown||name));
    if(r.n&&r.n.type==='d')error('Entry is a directory. '+abs(r.n));
    var where=r.n?abs(r.n):M.mp(r.abs);
    var ok=M.write(r.n?P.pathOf(r.n):r.abs,body(b));
    if(ok!==true)error(ok+' '+where);
    mb[remark('Writing...')]=''; /* and gone when it is written */
    b.path=where;b.mod=false;
  }

  /* ---------- commands ---------- */
  function times(f){var n=arg===null?1:arg;if(argNeg)n=-n;for(var i=0;i<Math.abs(n)&&i<100000;i++)f(n<0)}
  function search(back){
    ask((back?'Reverse string search':'String search')+(lastSearch?' ('+lastSearch+'): ':': '),function(s){
      if(!s){if(!lastSearch)error('There is no default search string.');s=lastSearch}
      lastSearch=s;
      var r=cur.r,c=cur.c,hit=null;
      if(!back){
        for(;r<cur.L.length;r++,c=0){var i=cur.L[r].indexOf(s,c);if(i>=0){hit={r:r,c:i+s.length};break}}
        if(!hit&&s.indexOf('\n')>=0){var all=cur.L.join('\n'),off=0;for(var q=0;q<cur.r;q++)off+=cur.L[q].length+1;var k=all.indexOf(s,off+cur.c);if(k>=0)hit=at(all,k+s.length)}
      }else{
        for(;r>=0;r--,c=-1){var l=cur.L[r],j=c<0?l.lastIndexOf(s):l.lastIndexOf(s,c-s.length);if(j>=0&&(c<0||j+s.length<=c)){hit={r:r,c:j};break}}
      }
      if(!hit)error('Search fails.');
      cur.mark={r:cur.r,c:cur.c};cur.r=hit.r;cur.c=hit.c;
    });
  }
  function at(all,k){var r=0;for(;;){var n=cur.L[r].length;if(k<=n)return {r:r,c:k};k-=n+1;r++}}
  function quit(){
    var mods=B.filter(function(b){return b.mod&&!(b.L.length===1&&!b.L[0])});
    if(!mods.length){leave(false);return}
    local=['Modified Buffers:',''].concat(mods.map(function(b){return (b===cur?'>':' ')+'*'+b.name}),['-------------------------']);
    (function again(){
      ask('Modified buffers exist.  Quit?  ',function(s){
        s=s.trim();
        if(s==='yes'||s==='y'){leave(false);return}
        if(s==='no'||s==='n'){local=null;return}
        local=['Please answer "yes" or "no".'].concat(local.slice(1));again();
      });
    })();
  }
  function listBuffers(){
    local=['Listing of Current Buffers',''].concat(B.map(function(b){return ((b===cur?'>':' ')+(b.mod?'*':' ')+b.name).padEnd(27)+(b.path||'')}),[LDEND]);
  }
  function selectBuffer(){
    var other=B.filter(function(b){return b!==cur})[0],d=other?other.name:'main';
    ask('Select buffer ('+d+'): ',function(s){
      s=s.trim()||d;
      cur=buf(s)||make(s);
    });
  }
  function killBuffer(){
    ask('Kill buffer: ',function(s){
      s=s.trim()||cur.name;
      var b=buf(s);if(!b)error('Buffer does not exist: '+s);
      B.splice(B.indexOf(b),1);
      if(!B.length)make('main');
      if(b===cur)cur=B[0];
    });
  }
  var EXT={'fundamental-mode':function(){cur.mode='Fundamental';cur.fill=false},'text-mode':function(){cur.mode='Text';cur.fill=true},
    'runoff-mode':function(){cur.mode='Text';cur.fill=true},'fill-mode':function(){cur.fill=true},'fill-mode-off':function(){cur.fill=false},
    'quit-the-editor':function(){quit()},'save-same-file':function(){save()},'list-buffers':listBuffers,'select-buffer':selectBuffer,'kill-buffer':killBuffer,
    'go-to-beginning-of-buffer':function(){cur.r=cur.c=0},'go-to-end-of-buffer':function(){cur.r=cur.L.length-1;cur.c=line().length},
    'string-search':function(){search(false)},'reverse-string-search':function(){search(true)}};
  function save(){
    if(!cur.path)error('No default pathname for this buffer.');
    writeTo(cur,cur.path);
  }
  function autofill(){ /* fill mode: a line gone past the fill column is broken at the last blank before it */
    var l=line();
    if(hpos(cur.r,cur.c)<=FILL)return;
    var k=l.lastIndexOf(' ',toCol(cur.r,FILL));
    if(k<=0)return;
    var j=k;while(j>0&&l.charAt(j-1)===' ')j--;
    if(j===0)return;
    var rest=l.slice(k+1),off=cur.c-(k+1);
    cur.L.splice(cur.r,1,l.slice(0,j),rest);
    cur.r++;cur.c=Math.max(0,off);
  }
  function selfInsert(c){
    times(function(){insert(c)});
    if(cur.fill&&c===' ')autofill();
  }
  function newline(){if(cur.fill)autofill();times(function(){insert('\n')})}
  function vert(n){
    if(goalCol===null)goalCol=hpos(cur.r,cur.c);
    thisGoal=true;
    cur.r=Math.max(0,Math.min(cur.L.length-1,cur.r+n));
    cur.c=toCol(cur.r,goalCol);
  }
  function page(dir){
    var H=ROWS-4,n=(arg||1)*(H-1);
    if(dir>0){
      var t=Math.min(cur.L.length-1,cur.top+n);
      if(cur.top+H>=cur.L.length&&t===cur.top){beep();return}
      cur.top=t;cur.r=t;cur.c=0;
    }else{
      if(cur.top===0){cur.r=0;cur.c=0;return}
      cur.top=Math.max(0,cur.top-n);cur.r=Math.min(cur.L.length-1,cur.top+H-1);cur.c=0;
    }
  }
  function caseWord(f){
    var a=pos();fwdWord();var b=pos(),s=textBetween(a,b);
    if(!s)return;
    var t=f(s);
    if(t!==s){cur.r=a.r;cur.c=a.c;del(a,b);insert(t)}
  }
  function region(){if(!cur.mark)error('The mark has not been set.');return [cur.mark,pos()]}
  var KEY={ /* the plain keys */
    'C-a':function(){cur.c=0},'C-e':function(){cur.c=line().length},
    'C-f':function(){times(function(n){if(!(n?back():fwd()))beep()})},'C-b':function(){times(function(n){if(!(n?fwd():back()))beep()})},
    'C-n':function(){var n=arg||1;if(cur.r+n>cur.L.length-1&&cur.r===cur.L.length-1){beep();return}vert(argNeg?-n:n)},
    'C-p':function(){var n=arg||1;if(cur.r===0){beep();return}vert(argNeg?n:-n)},
    'C-d':function(){times(function(){var a=pos();if(!fwd()){beep();return}del(a,pos())})},
    'DEL':function(){times(function(){var a=pos();if(!back()){beep();return}del(pos(),a)})},
    'C-k':function(){
      var a=pos(),n=arg;
      if(n===null){
        if(cur.c<line().length&&/\S/.test(line().slice(cur.c)))cur.c=line().length;
        else if(cur.c<line().length){cur.c=line().length;if(cur.r<cur.L.length-1){cur.r++;cur.c=0}}
        else if(cur.r<cur.L.length-1){cur.r++;cur.c=0}
        else{beep();return}
      }else{cur.r=Math.min(cur.L.length-1,cur.r+n);cur.c=cur.r===a.r+n?0:line().length;if(n===0)cur.c=0}
      kill(del(a,pos()),false);
    },
    'C-y':function(){if(!KR.length)error('The kill ring is empty.');cur.mark=pos();insert(KR[0])},
    'C-w':function(){var R=region();kill(del(R[0],R[1]),cmp(R[1],R[0])<0)},
    'C-@':function(){cur.mark=pos();remark('Mark set.')},
    'C-o':function(){times(function(){insert('\n');back()})},
    'C-t':function(){
      if(cur.c===0){beep();return}
      if(cur.c===line().length&&cur.c>=2)cur.c--;
      if(cur.c===0||cur.c>=line().length){beep();return}
      var l=line(),a=l.charAt(cur.c-1),b=l.charAt(cur.c);modify();
      cur.L[cur.r]=l.slice(0,cur.c-1)+b+a+l.slice(cur.c+1);cur.c++;
    },
    'C-l':function(){var H=ROWS-4,t=cur.r,above=0,want=arg!==null?Math.min(H-1,arg):Math.floor(H/2);while(t>0&&above<want){t--;above++}cur.top=t},
    'C-v':function(){page(1)},'C-s':function(){search(false)},'C-r':function(){search(true)},
    'C-g':function(){beep()},'C-m':newline,'C-j':function(){},
    'C-u':function(){arg=(arg===null?1:arg)*4;keepArg=true}
  };
  var ESC={
    'f':function(){times(function(n){n?backWord():fwdWord()})},'b':function(){times(function(n){n?fwdWord():backWord()})},
    'd':function(){var a=pos();times(function(){fwdWord()});kill(del(a,pos()),false)},
    'DEL':function(){var a=pos();times(function(){backWord()});kill(del(pos(),a),true)},
    '<':function(){cur.mark=pos();cur.r=0;cur.c=0},'>':function(){cur.mark=pos();cur.r=cur.L.length-1;cur.c=line().length},
    'v':function(){page(-1)},'w':function(){var R=region();var s=textBetween(R[0],R[1]);KR.unshift(s);if(KR.length>10)KR.pop()},
    'u':function(){times(function(){caseWord(function(s){return s.toUpperCase()})})},
    'l':function(){times(function(){caseWord(function(s){return s.toLowerCase()})})},
    'c':function(){times(function(){caseWord(function(s){var i=s.search(/[A-Za-z]/);return i<0?s:s.slice(0,i)+s.charAt(i).toUpperCase()+s.slice(i+1).toLowerCase()})})},
    'g':function(){
      if(arg!==null){cur.r=Math.max(0,Math.min(cur.L.length-1,arg-1));cur.c=0;return}
      ask('Line number: ',function(s){var n=parseInt(s,10);if(isNaN(n))error('Non-numeric answer: '+s+'.');cur.r=Math.max(0,Math.min(cur.L.length-1,n-1));cur.c=0});
    },
    'x':function(){
      ask('Command: ',function(s){
        var w=s.trim().split(/\s+/)[0];
        if(!w)return;
        if(!P.has(EXT,w))error('Unknown command: '+w);
        EXT[w]();
      });
    },
    'ESC':function(){error('Unknown command: esc-esc')}
  };
  var CX={
    'C-c':function(){quit()},'C-s':function(){save()},
    'C-w':function(){ask('Write File: ',function(s){s=s.trim();if(!s){if(!cur.path)error('No default pathname for this buffer.');s=cur.path}writeTo(cur,s)})},
    'C-f':function(){ask('Find File: ',function(s){findFile(s)})},
    'C-r':function(){ask('Read File: ',function(s){
      s=s.trim();if(!s)error('You must supply a pathname.');
      var r=M.path(s);if(r.err||!r.n||r.n.type==='d')error((r.err||(!r.n?'Entry not found.':'Entry is a directory.'))+' '+(r.shown||s));
      var T=P.text(r.n);cur.L=T.length?T.slice():[''];if(T.length&&!T.open)cur.L.push('');cur.r=cur.c=0;cur.top=0;cur.path=abs(r.n);cur.mod=false;mb[remark('Reading...')]='';
    })},
    'i':function(){ask('Insert File: ',function(s){
      s=s.trim();if(!s)error('You must supply a pathname.');
      var r=M.path(s);if(r.err||!r.n||r.n.type==='d')error((r.err||(!r.n?'Entry not found.':'Entry is a directory.'))+' '+(r.shown||s));
      var m=pos();insert(P.text(r.n).map(function(x){return x+'\n'}).join(''));cur.mark=pos();cur.r=m.r;cur.c=m.c;
    })},
    'b':selectBuffer,'C-b':listBuffers,'k':killBuffer,
    'C-x':function(){if(!cur.mark)error('The mark has not been set.');var m=cur.mark;cur.mark=pos();cur.r=Math.min(m.r,cur.L.length-1);cur.c=Math.min(m.c,line().length)},
    'h':function(){cur.mark={r:cur.L.length-1,c:cur.L[cur.L.length-1].length};cur.r=cur.c=0},
    '=':function(){remark((cur.L.length-(cur.L.length>1&&cur.L[cur.L.length-1]===''?1:0))+' lines, current line is '+(cur.r+1)+'.')}
  };
  var keepArg=false;

  /* ---------- keys ---------- */
  function norm(k){ /* the browser's names for keys, as the terminal sends them */
    if(k==='Enter')return 'C-m';
    if(k==='Backspace')return 'DEL';
    if(k==='Tab')return 'TAB';
    if(k==='Escape')return 'ESC';
    if(k==='C- '||k==='C-2'||k==='C-@')return 'C-@';
    if(k==='ArrowUp')return 'C-p';if(k==='ArrowDown')return 'C-n';if(k==='ArrowLeft')return 'C-b';if(k==='ArrowRight')return 'C-f';
    if(k==='PageDown')return 'C-v';if(k==='PageUp')return 'M-v';
    if(k==='C-['||k==='C-3')return 'ESC';
    if(k==='C-h')return 'C-h';
    return k;
  }
  function keyName(prefix,k){ /* "esc-J", "^XA", "^K" */
    var c=k==='DEL'?'\\177':k==='TAB'?'TAB':/^C-/.test(k)?'^'+k.slice(2).toUpperCase():k.length===1?k.toUpperCase():k;
    return prefix==='ESC'?'esc-'+c:prefix==='C-x'?'^X'+c:prefix==='C-z'?'^Z'+c:c;
  }
  var mbCX=false;
  function minibufKey(k){
    var p=prompt;
    if(mbCX){ /* ^X and a key that reads or writes a file: not while a line is being typed here */
      mbCX=false;
      if(/^(C-f|C-s|C-w|C-r|C-v|i|I)$/.test(k)){mbSay('No reading/writing, you are in the minibuffer.');return}
      beep();return;
    }
    if(k==='C-x'){mbCX=true;return}
    if(k==='C-g'){prompt=null;mb[p.at]='';local=null;beep();return}
    if(k==='C-m'){
      prompt=null;mb[p.at]=p.p+p.t+'<>';
      p.then(p.t);
      return;
    }
    if(k==='DEL'){p.t=p.t.slice(0,-1)}
    else if(k==='TAB')p.t+='\t';
    else if(k.length===1)p.t+=k;
    else if(k==='C-q'){quoteNext=function(c){p.t+=c;mb[p.at]=p.p+p.t}}
    else beep();
    mb[p.at]=p.p+p.t;
  }
  var quoteNext=null,digits=null;
  function feed(k0){
    if(gone)return;
    var k=norm(k0);
    if(k==='C-c'&&pre!=='C-x'){breakKey();return} /* the BREAK key: QUIT */
    try{
      if(quoteNext){var q=quoteNext;quoteNext=null;q(k.length===1?k:k==='C-m'?'\r':k==='TAB'?'\t':k==='DEL'?'\x7f':/^C-./.test(k)?String.fromCharCode(k.charCodeAt(2)&31):'');draw();return}
      if(prompt&&!pre){minibufKey(k);draw();return}
      if(local&&!prompt)local=null;
      if(k==='M-v'){pre=null;run(function(){ESC.v()});return}
      if(pre==='ESC'){
        pre=null;
        if(/^[0-9]$/.test(k)||k==='-'){ /* ESC-digits: the numeric argument */
          if(k==='-'){argNeg=true;arg=arg||1}else arg=(digits===null?0:arg*10)+ +k;
          digits=true;pre='ESC';keepArg=true;draw();return;
        }
        if(digits&&/^[0-9]$/.test(k)){arg=arg*10+ +k;pre='ESC';draw();return}
        var e=k.length===1?k.toLowerCase():k;
        if(!P.has(ESC,e))error('Unknown command: '+keyName('ESC',k));
        run(ESC[e]);return;
      }
      if(digits&&/^[0-9]$/.test(k)){arg=arg*10+ +k;draw();return}
      if(pre==='C-x'){
        pre=null;
        var x=k.length===1?k.toLowerCase():k;
        if(!P.has(CX,x))error('Unknown command: '+keyName('C-x',k));
        run(CX[x]);return;
      }
      if(pre==='C-z'){
        pre=null;
        if(k==='C-z'){breakKey();return}
        error('Unknown command: '+keyName('C-z',k));
      }
      if(k==='ESC'){pre='ESC';draw();return}
      if(k==='C-x'){pre='C-x';draw();return}
      if(k==='C-z'){pre='C-z';draw();return}
      if(k==='C-q'){quoteNext=function(c){selfInsert(c)};return}
      if(k==='TAB'){run(function(){selfInsert('\t')});return}
      if(k.length===1){run(function(){selfInsert(k)});return}
      if(!P.has(KEY,k))error('Unknown command: '+keyName(null,k));
      run(KEY[k]);
    }catch(e){
      if(!(e instanceof E))throw e;
      pre=null;arg=null;argNeg=false;digits=null;mbSay(e.m);beep();draw();
    }
  }
  function run(f){
    thisKill=false;thisGoal=false;keepArg=false;
    try{f()}
    finally{
      lastKill=thisKill;if(!thisGoal)goalCol=null;
      if(!keepArg){arg=null;argNeg=false;digits=null}
    }
    if(!gone)draw();
  }
  function breakKey(){ /* QUIT: the editor waits at a new command level; start (or emacs) comes back to it */
    S.level++;S.quit=true;pre=null;prompt=null;
    pending=function(){mb=['',''];mbGone=-1;remark('Restarting from QUIT...');show()}; /* the screen was cleared at the QUIT */
    leave(true);
  }
  function leave(suspend){
    gone=true;
    var d=done;done=null;
    if(Sx)Sx.close();
    if(!suspend){ED=null;pending=null}
    if(d)d();
  }
  function show(){
    P.program(function(Scr,res){
      scr=Scr;Sx=Scr;done=res;gone=false;
      draw();
      return {feed:feed,draw:draw};
    },{fit:[80,24]});
  }
  return {
    enter:function(paths){
      if(paths.length){ /* a pathname on the command line: its buffer is the first, and there is no main */
        var m0=cur;
        try{findFile(paths[0]);if(cur!==m0&&!m0.mod&&!m0.path)B.splice(B.indexOf(m0),1)}catch(e){if(!(e instanceof E))throw e;mbSay(e.m)}
      }
      show();
    }
  };
}
});
