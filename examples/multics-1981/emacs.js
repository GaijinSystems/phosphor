/* PHOSPHOR-9 terminal: machine "multics-1981", Multics Emacs, the display editor: after the terminal-type question,
   buffers on the full screen with the mode line, the pathname line and the two-line minibuffer under them; ^F ^B ^N
   ^P ^A ^E, ESC-F ESC-B, ESC-< ESC->, ^V ESC-V, ^D, rubout, ^K and ^Y with a ring of ten kills, ESC-Y, ^@ and ^W,
   ESC-W, ^X^X, ^X^U and ^X^L on the region, ^X^I, ESC-H, ^XH, ^S and ^R searches, ESC-% (query-replace) and replace,
   ^O ^T ^Q ^L, ESC-D, ESC-rubout, ESC-U ESC-L ESC-C, ESC-T, ESC-S, ESC-\ ESC-^ ESC-M, ^X^O, ESC-[ ESC-] ESC-A ESC-E
   ESC-K, ESC-Q (filling the paragraph), ^XF, ESC-~, ESC-R, ESC-G, ^U and ESC-digits, ^X^F ^X^S ^X^W ^X^R ^XI, ^XB
   ^X^B ^XK, windows (^X2 ^X3 ^X4 ^XO ^X1 ^X0 ESC-^V), ESC-X with its completion (ESC-SPACE), ESC-^Y, ^X^M and ^X^E
   (Multics command lines, where emacs starts a new editor inside this one), the minibuffer's own editing, ^G, ^X^C,
   and ^Z^Z or the BREAK key (^C here) for QUIT,
   after which start comes back. Text mode, with filling, for a segment named .text or .runoff. The help: ESC-? and
   ^_ (with its H ? A C D L), ESC-X describe and apropos, with each command's documentation from emacsdoc.js. ESC-/
   and ESC-X reverse-regexp-search, regular expressions as qedx writes them; set-search-mode, for incremental,
   regexp, character and ITS-string searches on ^S and ^R. Keyboard macros (^X( ^X) ^XE ^X* ^XQ, save-macro and
   show-macro) and named marks (^Z^@ ^ZG, list-named-marks, delete-named-mark). Loaded the first time emacs runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The keys, prompts and messages are Multics Emacs's (e_binding_table_, e_basic_, e_macops_, e_window_mgr_,
   e_multics_files_, e_listen_interface_, e_redisplay_, e_self_documentor_, e_interact_ and emacs-extended-searches
   in the MR12.8 sources), and the screens those of Emacs under
   MR12.8 on the DPS8M simulator with a VT100; the code is new. MR12.8's mode line names Emacs 12.10; this one names
   no release. */
Phosphor.setup(function(P){
'use strict';
var M=P.multics,S=M.S;
/* the terminal controllers in >unb, as list_emacs_ctls names them */
var CTLS=['adds980','adm2','adm3a','ambassador','cdc713','concept100','delta4000','dg132b','dku7102','dm1521','dm2500','dm3000','fox1100',
  'hazeltine1510','heath19','hp2645','ibm3101','infoton100','iq120','iriscope200','ktm2','mmind','owl1200','pe550','regent200','smarterm',
  'tdv2220','tek4023','tek4025','teleray1061','tvi912','tvi920','versaterm','vip7200','vip7201','vip7800','vis200','vistar','vt100','vt132','vt52'];
var EQUIV={vt102:'vt100',h19:'heath19',adm3:'adm3a',concept:'concept100'};
/* the editors left by a QUIT, each waiting at its command level for start (release drops it); the editor in use; a command
   line it runs */
var PEND=[],ED=null,inCmd=false;
var R0=M.resume,D0=M.drop;
M.resume=function(){var p=PEND[PEND.length-1];if(p&&p.lvl===S.level+1){PEND.pop();p.go();return true}return R0()};
M.drop=function(){PEND=PEND.filter(function(p){return p.lvl<=S.level});D0()};
function known(t){t=String(t).toLowerCase();if(P.has(EQUIV,t))t=EQUIV[t];return CTLS.indexOf(t)>=0?t:null}

M.emacs=function(a){
  var paths=[],ttp=null;
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x==='-ttp'||x==='-terminal_type'){if(i+1>=a.length){M.err('emacs: Expected argument missing. '+x);return}ttp=a[++i];continue}
    if(x==='-query'||x==='-reset')continue; /* (the question is asked anyway) */
    if(x.charAt(0)==='-'){M.err('emacs: Specified control argument is not implemented by this command. '+x);return}
    paths.push(x);
  }
  /* every emacs is a new invocation (emacs.pl1 allocates its emacs_data each time), whose terminal-type question is
     asked again unless -ttp names the type, as MR12.8's emacs does at each command level.
     A command line run from the editor (^X^M, ^X^E): emacs.pl1 pushes a new invocation, a new editor inside this one, whose
     terminal-type question is its own (as at every new invocation) and is read on the lines under the minibuffer; its
     ^X^C goes back to the editor it was run from */
  var up=inCmd?ED:null,fin=null,rd=up?up.read:P.ask;
  if(up){P.queue(function(){return new Promise(function(res){fin=res;start()})});return}
  /* (an editor left by a QUIT stays there for start: this is a new one, as on MR12.8) */
  start();
  function start(){
    if(ttp!==null){
      if(!known(ttp)){M.out('Unknown terminal type.');ask(true);return}
      go();return;
    }
    ask(false);
  }
  function go(){if(up){ED=Editor(up);ED.nest(paths,fin)}else{ED=Editor();ED.enter(paths)}}
  function stop(l){if(up)fin();else M.quitHere(l)} /* (a BREAK at the inner editor's question: the outer one has QUIT) */
  function ask(bother){ /* e_listen_interface_'s eli:query */
    M.out('');
    if(bother){
      rd('Do you want a list of known types? ',function(l){
        if(l===P.INT){stop(l);return}
        if(/^[yY]/.test(String(l||'')))listCtls();
        M.out('Type "quit" to abort.');
        what('What type of terminal do you have? ');
      },true);
      return;
    }
    what('What type of terminal do you have? ');
  }
  function what(p){
    rd(p,function(l){
      if(l===null||l===P.INT){stop(l);return}
      var w=String(l).trim().split(/\s+/)[0]||'';
      if(!w||/^[?%*]$/.test(w)||/^[-+\d.]+$/.test(w)){M.out('');what('Do not understand.  Try again: ');return}
      if(w.toLowerCase()==='quit'){if(up)fin();return}
      var t=known(w);
      if(!t){M.out('Unknown terminal type.');ask(true);return}
      go();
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


function Editor(up){ /* up: the editor whose command line started this one */
  var B=[],cur=null,KR={R:[],c:0},lastKill=false,thisKill=false,arg=null,argNeg=false,pre=null,mb=['',''],mbLast=0,mbGone=-1,
    prompt=null,local=null,lastSearch='',scr=null,done=null,Sx=null,gone=false,goalCol=null,thisGoal=false,
    FILL=78,TAB=10,ROWS=24,COLS=80,MAIN=20,LDEND='-- * * * * * * * * * * * * --',prevName='main',yankMark=null,thisYank=false,
    lastYank=false,lastMinibuf='',qr=null,phys=null,model=null,hold=null,
    kp=null,help=null,more=null,isr=null,hist=[],searchMode='string',MAC={rec:null,last:null,run:null,later:null,ahead:[]},MACROS={},MACKEY={};
  function Buf(name){return {name:name,L:[''],r:0,c:0,mark:null,path:null,mod:false,mode:'Fundamental',fill:false,top:0,minor:[],nm:{},nml:[]}}
  function buf(name){for(var i=0;i<B.length;i++)if(B[i].name===name)return B[i];return null}
  function make(name){var b=Buf(name);B.push(b);return b}
  cur=make('main');
  /* the windows, top to bottom; each has its buffer, its height and, when it is not the one selected, its own place */
  var WIN=[{b:cur,h:MAIN,top:0,r:0,c:0}],sel=0,LRU=[WIN[0]];
  var wiped=false; /* an editor run from a command line here has cleared the screen */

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
  function ask(p,then,complete){ /* a line typed into the minibuffer, on its upper line; then(text) when it ends with a newline */
    var at=0;mbLast=0;
    prompt={at:at,p:'     '+p,t:'',c:0,then:then,complete:complete||null};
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
    cur.nml.forEach(function(n){ /* a named mark after the place moves on with the text */
      var m=cur.nm[n];
      if(m.r===cur.r&&m.c>cur.c){m.r+=parts.length-1;m.c=parts.length===1?m.c+s.length:m.c-cur.c+parts[parts.length-1].length}
      else if(m.r>cur.r)m.r+=parts.length-1;
    });
    if(parts.length===1){cur.L[cur.r]=before+s+after;cur.c+=s.length;return}
    var rows=[before+parts[0]].concat(parts.slice(1,-1),[parts[parts.length-1]+after]);
    cur.L.splice.apply(cur.L,[cur.r,1].concat(rows));
    cur.r+=parts.length-1;cur.c=parts[parts.length-1].length;
  }
  function pos(){return {r:cur.r,c:cur.c}}
  function go(p){cur.r=Math.min(p.r,cur.L.length-1);cur.c=Math.min(p.c,line().length)}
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
    [cur.mark].concat(cur.nml.map(function(n){return cur.nm[n]})).forEach(function(m){ /* a mark in what went stays where the text closed up */
      if(!m)return;
      if(cmp(m,b)>=0){if(m.r===b.r)m.c=a.c+(m.c-b.c);m.r-=b.r-a.r}
      else if(cmp(m,a)>0){m.r=a.r;m.c=a.c}
    });
    return s;
  }
  /* the kill ring: ten kills round a circle (killsave-string, kill-pop and rotate-kill-ring) */
  function kpush(s){var R=KR.R;if(R.length<10){R.splice(KR.c,0,s)}else{KR.c=(KR.c+R.length-1)%R.length;R[KR.c]=s}}
  function ktop(){if(!KR.R.length)error('Nothing in the kill ring.');return KR.R[KR.c]}
  function krot(){if(KR.R.length)KR.c=(KR.c+1)%KR.R.length}
  function kpop(){var s=ktop();krot();return s}
  function kill(s,back){ /* a kill: after another kill, the two are merged into one more (merge-kills-forward, -reverse) */
    kpush(s);
    if(lastKill&&KR.R.length>1){var top=kpop(),bot=kpop();kpush(back?top+bot:bot+top)}
    thisKill=true;
  }
  function atEnd(){return cur.r===cur.L.length-1&&cur.c===line().length}
  function atStart(){return cur.r===0&&cur.c===0}
  function fwd(){if(cur.c<line().length)cur.c++;else if(cur.r<cur.L.length-1){cur.r++;cur.c=0}else return false;return true}
  function back(){if(cur.c>0)cur.c--;else if(cur.r>0){cur.r--;cur.c=line().length}else return false;return true}
  function ch(){return cur.c<line().length?line().charAt(cur.c):cur.r<cur.L.length-1?'\n':''}
  function chBefore(){return cur.c>0?line().charAt(cur.c-1):cur.r>0?'\n':''}
  function wordc(c){return /[A-Za-z0-9_]/.test(c)}
  function white(c){return c===' '||c==='\t'}
  function fwdWord(){while(!atEnd()&&!wordc(ch()))fwd();while(!atEnd()&&wordc(ch()))fwd()}
  function backWord(){while(!atStart()&&!wordc(chBefore()))back();while(!atStart()&&wordc(chBefore()))back()}
  function hpos(r,c){var l=cur.L[r],x=0;for(var i=0;i<c;i++)x+=width(l.charAt(i),x);return x}
  function width(c,x){if(c==='\t')return TAB-x%TAB;var k=c.charCodeAt(0);return k<32||k===127?4:1}
  function toCol(r,col){var l=cur.L[r],x=0,i=0;for(;i<l.length;i++){var w=width(l.charAt(i),x);if(x+w>col)break;x+=w}return i}
  function blank(r){return !/\S/.test(cur.L[r])}
  function lastLine(){return cur.L.length-1}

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
  var W=COLS-1; /* the VT100's 24 lines of 80, the last column left alone */
  function place(b,r,c){
    var x=shown(b.L[r].slice(0,c)).length;
    if(x<W)return {k:0,x:x};
    return {k:1+Math.floor((x-W)/(W-2)),x:2+(x-W)%(W-2)};
  }
  function hgt(b,r){return rowsOf(shown(b.L[r]),W).length}
  function paint(b,top,H,out,mark){ /* a window's lines, from its top line */
    var start=out.length,at=null;
    for(var j=top;b&&j<b.L.length&&out.length-start<H;j++){
      var R=rowsOf(shown(b.L[j]),W);
      if(mark&&j===mark.r){var p=place(b,mark.r,mark.c);at={r:out.length+p.k,c:p.x}}
      for(var k=0;k<R.length&&out.length-start<H;k++)out.push(R[k]);
    }
    while(out.length-start<H)out.push('');
    return at;
  }
  function settle(){ /* keep point in its window: when it leaves it, its line goes to the middle */
    var H=WIN[sel].h,p=place(cur,cur.r,cur.c),used=0,inWin=false;
    if(cur.top>cur.L.length-1)cur.top=Math.max(0,cur.L.length-1);
    if(cur.r>=cur.top){for(var i=cur.top;i<cur.r&&used<H;i++)used+=hgt(cur,i);inWin=used+p.k<H}
    if(!inWin){
      var want=Math.floor(H/2),t=cur.r,above=p.k;
      while(t>0&&above+hgt(cur,t-1)<=want){t--;above+=hgt(cur,t)}
      cur.top=t;
    }
  }
  function draw(){
    if(!scr)return;
    var out=[],cr=0,cc=0;
    WIN[sel].b=cur;settle();
    WIN.forEach(function(w,i){
      if(i)out.push('-'.repeat(W));
      if(i===sel){var at=paint(cur,cur.top,w.h,out,pos());if(at){cr=at.r;cc=at.c}}
      else paint(w.b,w.top,w.h,out,null);
    });
    if(local){
      for(var q=0;q<local.length&&q<MAIN;q++)out[q]=shown(local[q]).slice(0,W);
      if(!prompt){cr=Math.min(MAIN-1,local.end!==undefined?local.end:local.length-1);cc=Math.min(W,local[cr].length)}
    }
    var minor=cur.minor.slice();if(cur.fill)minor.push('fill');
    out.push(('Emacs ('+cur.mode+(minor.length?' <'+minor.join(', ')+'>':'')+') - '+cur.name).slice(0,W));
    out.push(cur.mod||cur.path?(cur.mod?' *':'  ')+(cur.path?' '+cur.path:''):'');
    out.push(mb[0].slice(0,W+1));out.push(mb[1].slice(0,W+1));
    if(prompt){cr=MAIN+2+prompt.at;cc=Math.min(W,prompt.p.length+prompt.c)}
    else if(kp){cr=MAIN+2+kp.x;cc=Math.min(W,mb[kp.x].length)}
    else if(help){cr=MAIN+2+help.x;cc=Math.min(W,mb[help.x].length)}
    else if(isr&&isr.k==='its'&&!isr.atPt){cr=MAIN+2+isr.x;cc=Math.min(W,mb[isr.x].length)} /* typing the string: the cursor after it */
    if(hold&&hold.rows){out=hold.rows;cr=hold.r;cc=hold.c;hold=null} /* what a Multics command line typed is still there */
    else if(phys&&model){ /* after a command line's output the screen is not what Emacs thinks: only the lines it changes are
      put right, from their first changed column, as e_redisplay_ updates them */
      for(var k=0;k<out.length;k++){
        if(out[k]===model[k])continue;
        var a=model[k]||'',n=out[k],d=0;while(d<a.length&&d<n.length&&a.charAt(d)===n.charAt(d))d++;
        phys[k]=(phys[k]||'').padEnd(d).slice(0,d)+n.slice(d);
      }
      model=out;out=phys.slice();
    }else model=out;
    scr.draw(out,cr,cc);
  }
  function redisplayAll(){phys=null}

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
  function toBuf(b){if(b!==cur){prevName=cur.name;cur=b}}
  function findFile(name){
    name=name.trim();
    if(!name)error('You must supply a pathname.');
    var r=M.path(name);
    if(r.err)error(r.err+' '+(r.shown||name));
    var where=r.n?abs(r.n):(r.shown.charAt(0)==='>'?r.shown:M.mp(r.abs));
    for(var i=0;i<B.length;i++)if(B[i].path===where){if(B[i]!==cur){toBuf(B[i]);remark('Buffer '+cur.name+' contains '+where)}return}
    if(r.n&&r.n.type==='d')error('Entry is a directory. '+where);
    if(r.n&&r.n.bin)error(where+' is an object segment.');
    if(r.n&&!M.can(r.n,'r'))error('Incorrect access on entry. '+where);
    var bn=entry(where).replace(/\.[^.]*$/,'')||entry(where),k=1;
    while(buf(bn)&&!(buf(bn).L.length===1&&!buf(bn).L[0]&&!buf(bn).path)){k++;bn=entry(where).replace(/\.[^.]*$/,'')+k}
    var b=buf(bn)||make(bn);
    toBuf(b);b.path=where;b.mod=false;b.r=b.c=0;b.top=0;b.mark=null;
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

  /* ---------- searching and replacing ---------- */
  function times(f){var n=arg===null?1:arg;if(argNeg)n=-n;for(var i=0;i<Math.abs(n)&&i<100000;i++)f(n<0)}
  function at(all,k){var r=0;for(;;){var n=cur.L[r].length;if(k<=n)return {r:r,c:k};k-=n+1;r++}}
  function findFwd(s){ /* forward-search: point goes after the string; false when it is not there */
    var r=cur.r,c=cur.c;
    for(;r<cur.L.length;r++,c=0){var i=cur.L[r].indexOf(s,c);if(i>=0){cur.r=r;cur.c=i+s.length;return true}}
    if(s.indexOf('\n')>=0){var all=cur.L.join('\n'),off=0;for(var q=0;q<cur.r;q++)off+=cur.L[q].length+1;var k=all.indexOf(s,off+cur.c);if(k>=0){go(at(all,k+s.length));return true}}
    return false;
  }
  function findBack(s){
    for(var r=cur.r,c=cur.c;r>=0;r--,c=-1){var l=cur.L[r],j=c<0?l.lastIndexOf(s):l.lastIndexOf(s,c-s.length);if(j>=0&&(c<0||j+s.length<=c)){cur.r=r;cur.c=j;return true}}
    return false;
  }
  function searchPrompt(p){return p+(lastSearch?' ('+lastSearch+'): ':': ')}
  function searchString(s){if(!s){if(!lastSearch)error('There is no default search string.');s=lastSearch}lastSearch=s;return s}
  function search(backward){
    ask(searchPrompt(backward?'Reverse string search':'String search'),function(s){
      s=searchString(s);
      if(!(backward?findBack(s):findFwd(s)))error('Search fails.');
    });
  }
  function swap(old,neu){var e=pos();cur.c-=old.length;del(pos(),e);insert(neu)}
  function replace(a){ /* replace: every one from point on; point after the last */
    function run(old,neu){if(!findFwd(old))error('Search fails.');do swap(old,neu);while(findFwd(old))}
    if(a.length>=2){run(a[0],a[1]);return}
    function second(old){ask('Replace new string: ',function(neu){run(old,neu)})}
    if(a.length===1){second(a[0]);return}
    ask(searchPrompt('Replace old string'),function(s){second(searchString(s))});
  }
  function queryReplace(a){
    function start(old,neu){
      cur.minor.unshift('query replace');
      if(!findFwd(old)){qrEnd('No occurrences of old string found.');return}
      qr={old:old,neu:neu,doc:0};
    }
    function second(old){ask('Query replace new string: ',function(neu){start(old,neu)})}
    if(a.length>=2){start(a[0],a[1]);return}
    if(a.length===1){second(a[0]);return}
    ask(searchPrompt('Query replace old string'),function(s){second(searchString(s))});
  }
  function qrEnd(m){qr=null;cur.minor=cur.minor.filter(function(x){return x!=='query replace'});mbSay(m)}
  var QRDOC=['Query replace options:','','SPACE         Replace this occurrence and go on','CR, DEL       Skip this occurrence and go on',
    '. (period)    Replace this occurrence and stop','^G, ESC       Stop now',', (comma)     Replace this occurrence, redisplay, and go on',
    '!             Replace all following occurrences without querying','LF            Nothing','^L            Redisplay',
    '?, ^_         Print this description','','Type any character to remove this display.',LDEND];
  function qrKey(k){ /* query-replace-dispatch: the answer to each occurrence */
    if(qr.doc===1){qr.doc=2;return false} /* the character that takes the description away; the screen stays until the next */
    if(qr.doc===2){qr.doc=0;local=null}
    var old=qr.old,neu=qr.neu,next=true;
    if(k===','||k===' ')swap(old,neu);
    else if(k==='C-m'||k==='DEL'){}
    else if(k==='!'){swap(old,neu);while(findFwd(old))swap(old,neu);next=false}
    else if(k==='.'){swap(old,neu);next=false}
    else if(k==='C-g'||k==='ESC')next=false;
    else if(k==='C-j'||k==='C-l')return true;
    else if(k==='?'||k==='C-_'){local=QRDOC.slice();qr.doc=1;return true}
    else{mbSay('Unknown query replace response.');beep();return true}
    if(next&&findFwd(old))return true;
    qrEnd('Done.');
    return true;
  }

  /* ---------- quitting, buffers and windows ---------- */
  /* e_interact_'s local-display-buffer-info: > the current buffer, < the previous one, * modified, and the pathname after
     the name padded to 25 columns (at least one space); a row too long for the screen goes on in the next, after \c */
  function listRow(b){var t=(b===cur?'>':b.name===prevName?'<':' ')+(b.mod?'*':' ')+b.name;return b.path?t+' '.repeat(Math.max(25-b.name.length,1))+b.path:t}
  function listRows(L){return [].concat.apply([],L.map(function(b){return rowsOf(listRow(b),W)}))}
  function quit(){
    var mods=B.filter(function(b){return b.mod&&!(b.L.length===1&&!b.L[0])});
    if(!mods.length){leave(false);return}
    local=['Modified Buffers:',''].concat(listRows(mods),['-------------------------']);
    (function again(){
      ask('Modified buffers exist.  Quit?  ',function(s){
        s=s.trim();
        if(s==='yes'||s==='y'){leave(false);return}
        if(s==='no'||s==='n'){local=null;return}
        local=['Please answer "yes" or "no".'].concat(local.slice(1));again();
      });
    })();
  }
  function listBuffers(){ /* the newest buffer first; > the current one, < the one ^XB offers */
    local=['Listing of Current Buffers',''].concat(listRows(B.slice().reverse()),[LDEND]);
  }
  function selectBuffer(){
    var d=prevName;
    ask('Select buffer ('+d+'): ',function(s){
      s=s.trim()||d;
      toBuf(buf(s)||make(s));
    });
  }
  function killBuffer(){
    ask('Kill buffer: ',function(s){
      s=s.trim()||cur.name;
      var b=buf(s);if(!b)error('Buffer does not exist: '+s);
      B.splice(B.indexOf(b),1);
      if(!B.length)make('main');
      WIN.forEach(function(w){if(w.b===b)w.b=null});
      if(b===cur)cur=buf(prevName)||B[0];
    });
  }
  function even(){ /* rdis-reallocate-screen-evenly */
    var n=WIN.length,quo=Math.floor(MAIN/n),rem=MAIN%n;
    WIN.forEach(function(w,i){w.h=(i<rem?quo:quo-1)+(i===n-1?1:0)});
  }
  function leaveWin(){var w=WIN[sel];w.b=cur;w.r=cur.r;w.c=cur.c;w.top=cur.top;w.at=true}
  function selectWin(i){
    leaveWin();sel=i;
    var w=WIN[i];
    if(!w.b){w.b=buf(w.name)||make(w.name)}
    toBuf(w.b);
    if(w.at){cur.r=Math.min(w.r,cur.L.length-1);cur.c=Math.min(w.c,line().length);cur.top=w.top}
  }
  function lruTouch(){var w=WIN[sel];LRU=[w].concat(LRU.filter(function(x){return x!==w}))}
  function newWindow(go){
    if(Math.floor(MAIN/(WIN.length+1))<=2)error('Too many windows for this screen size.');
    var w={b:null,name:'Window '+(WIN.length+1)+' Default',h:0,top:0,r:0,c:0};
    WIN.push(w);LRU=LRU.filter(function(x){return x!==w}).concat([w]);
    even();
    if(go)selectWin(WIN.indexOf(LRU[LRU.length-1]));
  }
  function otherWindow(){if(WIN.length<2)error('Not in 2-window mode');if(LRU[1])selectWin(WIN.indexOf(LRU[1]))}
  function dropWindow(i){ /* its lines go to the window above or below, or half to each */
    var w=WIN[i],n=w.h+1;
    if(i===0)WIN[1].h+=n;
    else if(i===WIN.length-1)WIN[i-1].h+=n;
    else{var up=Math.floor(n/2);WIN[i-1].h+=up;WIN[i+1].h+=n-up}
    WIN.splice(i,1);LRU=LRU.filter(function(x){return x!==w});
    if(sel>i)sel--;
  }
  function removeWindow(){
    if(WIN.length<2)error('Not in multi-window mode');
    var u=arg!==null?arg:sel+1;
    if(u<1||u>WIN.length)error('Invalid window number: '+u);
    if(u-1===sel)otherWindow();
    dropWindow(u-1);
  }
  function onlyWindow(){leaveWin();var w=WIN[sel];WIN=[w];LRU=[w];sel=0;w.h=MAIN}
  function anotherWindow(){
    if(WIN.length<2)error('Not in two window mode.');
    if(arg!==null){if(arg<1||arg>WIN.length)error('Invalid window number: '+arg);selectWin(arg-1);return}
    selectWin(WIN.indexOf(LRU[LRU.length-1]));
  }
  function pageOther(){
    if(WIN.length<2)error('Not in 2 window mode');
    var w=LRU[1],b=w.b;if(!b)return;
    var step=Math.max(1,w.h-1)*(arg===null?1:arg),t=w.top,k=0; /* the window's lines on the screen, less one, as next-screen goes */
    if(argNeg){while(t>0&&k+hgt(b,t-1)<=step){t--;k+=hgt(b,t)}}
    else while(t<b.L.length-1&&k+hgt(b,t)<=step){k+=hgt(b,t);t++}
    w.top=t;w.r=t;w.c=0;w.at=true;
  }

  /* ---------- Multics command lines from the editor: ^X^M types the output on the terminal, ^X^E puts it in the
     buffer file_output. The output is what the commands type (P.typeLine and P.say, caught while they run) ---------- */
  function multics(line,then){
    var got=[],seen=[],T0=P.typeLine,S0=P.say,A0=P.ask,C0=inCmd,asked=0,over=false;
    function add(t){t=String(typeof t==='function'?t():t);got.push(t);seen.push(t)}
    function restore(){over=true;P.typeLine=T0;P.say=S0;P.ask=A0;inCmd=C0}
    hold={wait:true,restore:restore,seen:seen};wiped=false;
    P.aside(function(){
      P.typeLine=function(t,cls,cb){add(t);if(cb)cb();return Promise.resolve()};
      P.say=function(L){(L||[]).forEach(add);return Promise.resolve()};
      /* the keys are the editor's: a command that reads the terminal gets end of input (one that asks again and
         again is left waiting, for the BREAK key) */
      P.ask=function(p,cb){if(++asked<=20)P.queue(function(){return cb(null)})};
      inCmd=true;
      try{M.line(line,true)}catch(e){restore();throw e}
      P.queue(function(){if(over)return;restore();hold=null;if(!gone){then(got,wiped);draw()}wiped=false}); /* (over: a QUIT came first) */
    });
  }
  /* a question the command line asks (a new editor's terminal-type question): on the lines under the minibuffer, after
     what the command line has typed, from the end of the prompt's line; the keys are echoed there until the newline */
  function cmdRead(p,cb){
    if(!hold||!hold.wait){cb(null);return}
    if(!hold.base){draw();hold.base=(phys||model).slice()}
    hold.q={p:p,t:'',cb:cb};live();
    var A=hold.ahead||[];hold.ahead=null;
    while(A.length&&hold&&hold.q)lineKey(A.shift());
    if(A.length&&ED!==API)A.forEach(function(k){ED.key(k)}); /* what follows the answer goes to the editor it started */
  }
  function live(){
    var rows=hold.base.slice(),r=MAIN+2,c=(rows[r]||'').length;
    function put(x){var o=rows[r]||'';rows[r]=o.padEnd(c).slice(0,c)+x+o.slice(c+x.length);c+=x.length}
    hold.seen.forEach(function(x){put(x);if(r<ROWS-1)r++;else{rows.shift();rows.push('')}c=0});
    put(hold.q.p+hold.q.t);
    phys=rows;scr.draw(rows,r,Math.min(c,W));
  }
  function lineKey(k){
    var q=hold.q;
    if(k==='C-m'||k==='C-j'){hold.seen.push(q.p+q.t);hold.q=null;q.cb(q.t);return}
    if(k==='DEL'||k==='C-h')q.t=q.t.slice(0,-1);
    else if(k.length===1)q.t+=k;
    live();
  }
  function evalMultics(){
    ask('Multics: ',function(s){
      multics(s,function(L,wipedOut){
        if(wipedOut)return; /* an editor run from here cleared the screen as it left: this one puts back only what it changes */
        draw();
        var rows=(phys||model).slice(); /* the output after the prompt, the screen going up as it does */
        var r=MAIN+2;
        function lf(){if(r<ROWS-1)r++;else{rows.shift();rows.push('')}}
        lf();
        L.forEach(function(x){rows[r]=x+(rows[r]||'').slice(x.length);lf()});
        lf();
        phys=rows;hold={rows:rows.slice(),r:r,c:0};
      });
    });
  }
  function comout(){
    ask('Multics command: ',function(s){
      multics(s,function(L){
        var b=buf('file_output')||make('file_output');
        var w=WIN.indexOf(LRU[LRU.length-1]);
        if(!WIN.some(function(x){return x.b===b})&&w!==sel&&w>=0)selectWin(w);
        toBuf(b);b.L=L.length?L.concat(['']):[''];b.r=b.c=0;b.top=0;b.mark=null;b.mod=true;b.path=null;
        mb[remark('Reading...')]='';
      });
    });
  }


  /* ---------- the keys' names and the commands on them, as e_binding_table_ sets them ---------- */
  var BIND={};
  ('\\177=rubout-char ESC=escape ^@=set-or-pop-the-mark ^A=go-to-beginning-of-line ^B=backward-char-command ^C=re-execute-command '+
   '^D=delete-char ^E=go-to-end-of-line ^F=forward-char-command ^G=command-prompt-abort ^J=noop ^K=kill-lines ^L=redisplay-command '+
   'CR=new-line ^N=next-line-command ^O=open-space ^P=prev-line-command ^Q=quote-char ^R=reverse-string-search ^S=string-search '+
   '^T=twiddle-chars ^U=multiplier ^V=next-screen ^W=wipe-region ^Y=yank ^\\=undo-prefix ^_=help-on-tap '+
   'esc-CR=cret-and-indent-relative esc-SPACE=complete-command esc-%=query-replace esc-#=rubout-word esc-\\177=rubout-word '+
   'esc-<=go-to-beginning-of-buffer esc->=go-to-end-of-buffer esc-;=indent-for-comment esc-?=describe-key esc-/=regexp-search '+
   'esc-[=beginning-of-paragraph esc-\\=delete-white-sides esc-]=end-of-paragraph esc-_=underline-word esc-^=delete-line-indentation '+
   'esc-~=unmodify-buffer esc-+=read-meta-argument esc--=read-meta-argument esc-0=read-meta-argument esc-1=read-meta-argument '+
   'esc-2=read-meta-argument esc-3=read-meta-argument esc-4=read-meta-argument esc-5=read-meta-argument esc-6=read-meta-argument '+
   'esc-7=read-meta-argument esc-8=read-meta-argument esc-9=read-meta-argument esc-A=backward-sentence esc-B=backward-word '+
   'esc-C=capitalize-initial-word esc-D=delete-word esc-E=forward-sentence esc-F=forward-word esc-G=go-to-line-number '+
   'esc-H=mark-paragraph esc-I=tab-to-previous-columns esc-K=kill-to-end-of-sentence esc-L=lower-case-word '+
   'esc-M=skip-over-indentation esc-N=down-comment-line esc-P=prev-comment-line esc-Q=runoff-fill-paragraph '+
   'esc-R=move-to-screen-edge esc-S=center-line esc-T=twiddle-words esc-U=upper-case-word esc-V=prev-screen esc-W=copy-region '+
   'esc-X=extended-command esc-Y=wipe-this-and-yank-previous esc-ESC=eval-lisp-line esc-^B=balance-parens-backward '+
   'esc-^F=balance-parens-forward esc-^G=ignore-prefix esc-^I=indent-to-fill-prefix esc-^O=split-line esc-^V=page-other-window '+
   'esc-^W=merge-last-kills-with-next esc-^Y=yank-minibuf ^XESC=escape-dont-exit-minibuf ^X#=kill-backward-sentence '+
   '^X(=begin-macro-collection ^X)=end-macro-collection ^X*=show-last-or-current-macro ^X.=set-fill-prefix ^X;=set-comment-column '+
   '^X==linecounter ^X0=remove-window ^X1=expand-window-to-whole-screen ^X2=create-new-window-and-go-there '+
   '^X3=create-new-window-and-stay-here ^X4=select-another-window ^XB=select-buffer ^XD=edit-dir ^XE=execute-last-editor-macro '+
   '^XF=set-fill-column ^XG=get-variable ^XH=mark-whole-buffer ^XI=insert-file ^XK=kill-buffer ^XM=send-mail '+
   '^XO=select-other-window ^XQ=macro-query ^XR=rmail ^XS=global-print ^XV=view-lines ^XW=multi-word-search ^XX=put-variable '+
   '^X_=underline-region ^X^B=list-buffers ^X^C=quit-the-editor ^X^E=comout-command ^X^F=find-file ^X^I=indent-rigidly '+
   '^X^L=lower-case-region ^XCR=eval-multics-command-line ^X^O=delete-blank-lines ^X^R=read-file ^X^S=save-same-file '+
   '^X^T=toggle-redisplay ^X^U=upper-case-region ^X^W=write-file ^X^X=exchange-point-and-mark ^X\\177=kill-backward-sentence '+
   '^ZF=object-mode-find-file ^Z_=remove-underlining-from-word ^Z^@=set-named-mark ^Z^B=edit-buffers ^Z^F=get-filename '+
   '^Z^L=redisplay-this-line ^Z^W=edit-windows ^Z^V=scroll-current-window ^Z^Z=signalquit ^Z;=kill-comment ^ZG=go-to-named-mark')
    .split(' ').forEach(function(x){var i=x.indexOf('=',1);BIND[x.slice(0,i)]=x.slice(i+1)});
  function pname(prefix,k){ /* a key as get-key-name prints it: ^F, esc-F, ^X^S, CR, esc-SPACE */
    var c=k==='DEL'?'\\177':k==='TAB'?'^I':k==='C-m'?'CR':k===' '?'SPACE':k==='ESC'?'ESC':/^C-/.test(k)?'^'+k.slice(2).toUpperCase():
      prefix&&k.length===1?k.toUpperCase():k;
    return prefix==='ESC'?'esc-'+c:prefix==='C-x'?'^X'+c:prefix==='C-z'?'^Z'+c:c;
  }
  function bound(name){ /* the command on a key in this buffer */
    if(P.has(MACKEY,name))return MACKEY[name];
    if(cur.mode==='Text'&&name==='esc-^')return 'text-mode-delete-line-indentation';
    if(cur.fill&&(name==='CR'||/^([!(),.:;?]|SPACE|\^I)$/.test(name)))return name==='CR'?'autofill-new-line':'autofill-self-insert'; /* fill-mode's own */
    if(P.has(BIND,name))return BIND[name];
    if(name.length===1&&name>=' '&&name<='~')return 'self-insert';
    return 'undefined-command';
  }
  function keyOf(cmd){ /* the first key a command is on, for $$cmd$ in the documentation */
    for(var k in MACKEY)if(MACKEY[k]===cmd)return k;
    for(var b in BIND)if(BIND[b]===cmd)return b;
    return null;
  }
  function fillText(t,W0){ /* the documentation's paragraphs filled as region-fill-by-paragraphs fills them: a line that
    begins with a blank, or is blank, stays as it is; any other begins a paragraph that runs to the next blank line */
    var out=[],L=String(t).split('\n'),i=0,P0=[];
    while(i<L.length){
      if(!L[i].trim()||/^\s/.test(L[i])){out.push(L[i].replace(/\s+$/,''));i++;continue}
      P0=[];while(i<L.length&&L[i].trim())P0.push(L[i++]);
      fill(P0.join(' '));
    }
    return out;
    function fill(par){
      var l='';
      par.split(/\s+/).filter(Boolean).forEach(function(w){
        if(!l){l=w;return}
        var gap=/[.?!]$/.test(l)?2:1;
        if(l.length+gap+w.length>W0){out.push(l);l=w}else l+=' '.repeat(gap)+w;
      });
      if(l)out.push(l);
    }
  }
  function docOf(cmd,key){ /* insert-command-doc: the text, $$$ the key asked about, $$name$ the key a command is on */
    var D=M.EMACSDOC||{},t;
    if(P.has(MACROS,cmd)) /* get-doc's own words, put in as they are, unfilled (MR12.8 shows the line run on past the edge) */
      return [key+' is a keyboard macro.  Type '+(keyOf('extended-command')||'esc-X')+' show-macro '+cmd+' CR to display its definition.'];
    if(cmd==='undefined-command')t='$$$ is not a defined command in this environment.';
    else t=P.has(D,cmd)?D[cmd]:'No documentation for '+cmd+' found.';
    t=t.replace(/\$\$([^$]*)\$/g,function(m,n){return n?keyOf(n)||n:key});
    return fillText(t,78);
  }
  /* a local display over the top of the window, until the next key; a line longer than the screen goes on after \c,
     and one longer than the window comes a page at a time, asking --More?-- */
  function display(L){
    L=[].concat.apply([],L.map(function(l){return rowsOf(shown(l),W)}));
    if(L.length>MAIN){local=L.slice(0,MAIN-1).concat(['--More?-- (space = yes, CR = no) ']);more=L.slice(MAIN-1)}
    else{local=L;more=null}
  }
  function morePage(){ /* the next page over the top of the last one, the rest of that left where it was (MR12.8) */
    var L=more,prev=local;more=null;
    if(L.length>MAIN){display(L);return}
    local=L.concat(prev.slice(L.length,MAIN-1),['']);local.end=L.length-1;
  }
  function describeInternal(first,cmd,key){display([first,''].concat(docOf(cmd,key),[LDEND]))}
  function keyPrompt(label,then){ /* key-prompt: the key, or the prefix and the key after it, read and named */
    kp={x:mbSay(label),pre:null,then:then};
  }
  function kpKey(k){
    var p=kp;
    if(k==='C-g'){kp=null;quitCmd()}
    if(!p.pre&&(k==='ESC'||k==='C-x'||k==='C-z')){
      p.pre=k;
      mb[p.x]+=k==='ESC'?'esc-':(k==='C-x'?'^X':'^Z')+' (prefix char): ';
      return;
    }
    var name=pname(p.pre,k);
    mb[p.x]+=p.pre==='C-x'||p.pre==='C-z'?name.slice(2):p.pre==='ESC'?name.slice(4):name;
    kp=null;p.then(name);
  }
  function describeKey(fin){
    if(arg!==null){ /* show-command-name */
      keyPrompt('Show Key Function: ',function(n){
        var c=bound(n);
        if(c==='undefined-command')mbSay(n+' is not defined in this buffer.');
        else mbSay(n+' = '+c+(P.has(MACROS,c)?' (keyboard macro)':''));
        if(fin)fin();
      });
      return;
    }
    keyPrompt('Explain Key: ',function(n){var c=bound(n);describeInternal(n+'\t\t'+c,c,n);if(fin)fin()});
  }
  function describe(a,fin){
    function go(name){describeInternal('esc-X'+(name?' '+name:''),name,'esc-X '+name);if(fin)fin()}
    if(a&&a.length){go(a[0]);return}
    ask('Extended command to describe: ',function(s){go(s.trim())});
  }
  function apropos(a,fin){
    function go(s){
      var mode=cur.mode,K=[],X=[];
      Object.keys(BIND).concat(Object.keys(MACKEY),cur.fill?['!','(',')',',','.',':',';','?','SPACE','^I']:[]).forEach(function(k){
        var c=bound(k);
        if(c==='self-insert'||c==='read-meta-argument'||c.indexOf(s)<0||K.some(function(x){return x[0]===k}))return;
        K.push([k,c]);
      });
      COMPLETE.forEach(function(x){if(x.indexOf(s)>=0&&X.indexOf(x)<0)X.push(x)});
      if(!K.length&&!X.length)error('apropos:  No matches for '+s);
      K.sort(function(x,y){return x[0]<y[0]?-1:x[0]>y[0]?1:0});X.sort();
      var L=['Apropos "'+s+'" ('+mode+' mode)',''].concat(K.map(function(x){
        var l=x[0].padEnd(10)+x[1];return P.has(MACROS,x[1])?l.padEnd(30)+'(keyboard macro)':l}));
      if(X.length)L=L.concat(['','Extended Commands:',''],X.map(function(x){return 'esc-X '+x}));
      display(L.concat(['',LDEND]));
      if(fin)fin();
    }
    if(a&&a.length){go(a.join(' '));return}
    ask('String to match for apropos commands: ',go);
  }
  var TAPDOC=['^_ H gives general help info.','^_ ? gives this list of what ^_ can do.',
    '^_ A followed by a word and a CR looks for appropriate','     matching commands. Type ^_ D apropos CR for more on this.',
    '^_ C prompts for a character (or key sequence) and tells what it does.','^_ D followed by an extended command name and a CR tells',
    '     about the extended command.','^_ L Lists the last 50 characters or commands typed.',
    'Type two linefeeds to remove this display from your screen.',LDEND]; /* help-whats-on-tap */
  var HELPDOC=['Help segments on Emacs are found in >documentation>subsystem>emacs_dir.',
    'See emacs.gi.info there for full information on everything.','Type the escape key, the question mark key, and some key that',
    'you want to know about to find out about it.  Type a control underscore','at any time to get more help.  Type control underscore',
    'and a question mark for all help commands.','Type two linefeeds to remove this display,',
    'or any other display that ends with -- * * * * * * * --,','from your screen.',LDEND]; /* help */
  function typin(){ /* help-list-typin: the last 50 keys, a line broken once it is longer than the screen line less six */
    var L=[],l='';
    hist.forEach(function(x,i){if(i&&l.length>73){L.push(l.replace(/ +$/,''));l=''}l+=x+' '});
    if(l.trim())L.push(l.replace(/ +$/,''));
    display(L.concat(['Type two linefeeds to remove this display from the screen.',LDEND]));
  }
  function helpKey(k){ /* help-on-tap: the key after ^_ */
    if(k==='C-j')return;
    help=null;
    function fin(){mbSay('')}
    var c=k.length===1?k.toUpperCase():k;
    if(c==='H'){display(HELPDOC);fin()}
    else if(c==='C'){arg=null;describeKey(fin)}
    else if(c==='D')describe(null,fin);
    else if(c==='A')apropos(null,fin);
    else if(c==='L'){typin();fin()}
    else if(c==='C-g'){fin();quitCmd()}
    else{display(TAPDOC);fin()}
  }

  /* ---------- regular expressions, as emacs-extended-searches compiles and matches them: . any character, * any
     number of the one before (fewest first, as many as there are at the end), ^ and $ the ends of the line, \c the
     next character as it is ---------- */
  var rxSaved=null;
  function rxCompile(s){
    if(!s){if(!rxSaved)error('No saved regular expression.');return rxSaved}
    if(rxSaved&&rxSaved.src===s)return rxSaved;
    var T=[],i=0,cst=null,dots=0,esc=false,prevStar=true,last=null;
    function flushC(){if(cst!==null&&cst!==''){T.push({t:'c',v:cst})}cst=null}
    function flushD(){if(dots)T.push({t:'d',v:dots});dots=0}
    if(s.charAt(0)==='^'){T.push({t:'bol'});i=1}
    for(;i<s.length;i++){
      var c=s.charAt(i);
      if(esc){esc=false;flushD();cst=(cst||'')+c;last={lit:c};prevStar=false;continue}
      if(c==='\\'&&s.charAt(i+1)==='c'){esc=true;i++;continue}
      if(c==='.'){flushC();dots++;last={dot:true};prevStar=false;continue}
      if(c==='*'){
        if(prevStar)error('Invalid use of "*" in regular expression.');
        if(last.dot){dots--;flushC();flushD();T.push({t:'s',v:null})}
        else{cst=cst.slice(0,-1);flushC();flushD();T.push({t:'s',v:last.lit})}
        prevStar=true;continue;
      }
      if(c==='$'&&i===s.length-1){flushC();flushD();T.push({t:'eol'});continue}
      flushD();cst=(cst||'')+c;last={lit:c};prevStar=false;
    }
    if(esc)error('Invalid use of "\\c" at end of regular expression.');
    flushC();flushD();
    rxSaved={src:s,T:T};
    return rxSaved;
  }
  /* the matching, step for step as regexp:search and regexp:match do it: each returns a mark at the start of what it
     matched, leaving point at the end of the whole match */
  function RX(T,rev){
    function sm(){return {r:cur.r,c:cur.c}}
    function gm(m){cur.r=m.r;cur.c=m.c}
    function ex(m){var r=cur.r,c=cur.c;cur.r=m.r;cur.c=m.c;m.r=r;m.c=c}
    function left(){return line().length-cur.c}
    function lastl(){return cur.r===lastLine()}
    function firstl(){return cur.r===0}
    function nextL(){if(!lastl()){cur.r++;cur.c=0}}
    function prevL(){if(!firstl()){cur.r--;cur.c=0}}
    function eolp(){return cur.c===line().length}
    function curch(){return cur.c<line().length?line().charAt(cur.c):'\n'}
    function lhch(){return cur.c>0?line().charAt(cur.c-1):'\n'}
    function fsb(s,bound){ /* forward-search-bounded: the string starting within bound characters; the count to it */
      var r0=cur.r,c0=cur.c,count=0;
      for(;;){
        var i=line().indexOf(s,cur.c);
        if(i>=0){count+=i-cur.c;if(count<=bound){cur.c=i+s.length;return count}break}
        if(lastl())break;
        count+=line().length+1;if(count>bound)break;
        nextL();
      }
      cur.r=r0;cur.c=c0;return null;
    }
    function rsb(s,bound){
      var r0=cur.r,c0=cur.c,count=0;
      for(;;){
        var j=cur.c-s.length>=0?line().lastIndexOf(s,cur.c-s.length):-1;
        if(j>=0){count+=cur.c-(j+s.length);if(count<=bound){cur.c=j;return count}break}
        if(firstl())break;
        count+=cur.c+1;if(count>bound)break;
        prevL();cur.c=line().length;
      }
      cur.r=r0;cur.c=c0;return null;
    }
    var F=rev?{s:rsb,step:back,unstep:fwd,ch:lhch,first:firstl,next:function(){prevL();cur.c=line().length},bol:'eol',eol:'bol',
        lineEnd:function(){cur.c=0},atEdge:function(){return cur.c===0},room:function(){return cur.c},
        fwdN:function(n){cur.c-=n}}:
      {s:fsb,step:fwd,unstep:back,ch:curch,first:lastl,next:nextL,bol:'bol',eol:'eol',
        lineEnd:function(){cur.c=line().length},atEdge:function(){return cur.c===0},room:left,fwdN:function(n){cur.c+=n}};
    var lineStart=rev?function(){return eolp()}:function(){return cur.c===0};
    function search(k){
      var t=T[k];
      if(!t)return sm();
      if(t.t==='c'){
        var bk=t.v.length-1,m;
        for(;;){
          if(F.s(t.v,Infinity)===null)return null;
          m=match(k+1,0,null);
          if(m){ex(m);for(var i=0;i<=bk;i++)F.unstep();ex(m);return m}
          for(var j=0;j<bk;j++)F.unstep();
        }
      }
      if(t.t==='d'){
        for(;;){
          var res=null;
          if(!(t.v>F.room())){F.fwdN(t.v);res=match(k+1,F.room(),null)}
          if(res||F.first())return res;
          if(rev){prevL()}else nextL();
        }
      }
      if(t.t==='s'){
        var r0=cur.r,c0=cur.c,res2=search(k+1);
        if(res2){
          ex(res2);
          if(!T[k+1]){if(cur.r===r0)cur.c=c0;else cur.c=rev?line().length:0}
          ex(res2);
        }
        return res2;
      }
      if(t.t===F.eol){F.lineEnd();return sm()}
      /* the other end of the line first */
      if(F.first()&&!lineStart())return null;
      if(!lineStart()){if(rev){prevL();cur.c=line().length}else nextL()}
      for(;;){var r3=match(k+1,0,null);if(r3||F.first())return r3;if(rev){prevL();cur.c=line().length}else nextL()}
    }
    function match(k,bal,starMark){
      var t=T[k];
      if(!t){var m0=sm();if(starMark)gm(starMark);return m0}
      if(t.t==='c'){
        var bk=t.v.length-1,cl=cur.r,cp=cur.c,cnt,m;
        for(;;){
          cnt=F.s(t.v,bal);
          if(cnt===null){cur.r=cl;cur.c=cp;return null}
          m=match(k+1,0,null);
          if(m){ex(m);for(var i=0;i<=bk;i++)F.unstep();ex(m);return m}
          bal-=cnt+1;
          for(var j=0;j<bk;j++)F.unstep();
        }
      }
      if(t.t==='d'){
        if(t.v>F.room())return null;
        var cl2=cur.r,cp2=cur.c,res;
        if(t.v>bal){bal=0;starMark=null}else bal-=t.v;
        F.fwdN(t.v);
        res=match(k+1,bal,starMark);
        if(res){ex(res);cur.c=cp2;ex(res)}else{cur.r=cl2;cur.c=cp2}
        return res;
      }
      if(t.t==='s'){
        var cl3=cur.r,cp3=cur.c,my,res3;
        if(starMark){my=starMark;ex(my)}else my=sm();
        if(t.v!==null){while(t.v===F.ch()){F.step();bal++}}
        else{bal+=F.room();F.lineEnd()}
        ex(my);
        res3=match(k+1,bal,my);
        if(res3){ex(res3);cur.r=cl3;cur.c=cp3;ex(res3)}
        return res3;
      }
      if(t.t===F.eol){if(rev?bal>cur.c:bal<left())return null;var m4=sm();F.lineEnd();return m4}
      if(lineStart())return match(k+1,0,null);
      return null;
    }
    return search(0);
  }
  function regexpSearch(rev,a){ /* regexp-search and reverse-regexp-search, the numeric argument times */
    var n=arg===null?1:Math.max(1,arg);
    function find(s){
      var R=rxCompile(s);if(s)lastSearch=s;
      var T=rev?R.T.slice().reverse():R.T,done=0,last=null;
      for(;done<n;done++){
        var here=pos(),m=RX(T,rev);
        if(!m){go(here);break} /* a failing search leaves point where it was */
        last=m;
      }
      if(!done)error('Search fails.');
      cur.mark={r:last.r,c:last.c};
      if(done<n)error('Search failed after '+done+' successful search'+(done===1?'':'es')+'.  Mark set at start.');
    }
    if(a&&a.length){find(a.join(' '));return}
    var p=(rev?'Reverse regexp search':'Regexp search')+(n!==1?' ['+n+' times]':'');
    ask(searchPrompt(p),function(s){if(!s&&!lastSearch)error('There is no default search string.');find(s||lastSearch)});
  }

  /* ---------- set-search-mode: what ^S and ^R do; incremental, character and ITS-string searches ---------- */
  var MODES={'default':'string',string:'string',character:'character','ITS-string':'ITS','its-string':'ITS',incremental:'incremental',
    regexp:'regexp','regular-expression':'regexp'};
  function setSearchMode(a){
    function go(s){if(!P.has(MODES,s)){mbSay('Unknown search mode: '+s);beep();return}searchMode=MODES[s]}
    if(a&&a.length){go(a[0]);return}
    ask('Search mode:  ',function(s){go(s.trim())});
  }
  function searchKey(rev){
    if(searchMode==='incremental')isearch(rev);
    else if(searchMode==='regexp')regexpSearch(rev);
    else if(searchMode==='character')isr={k:'char',fwd:!rev};
    else if(searchMode==='ITS')itsStart(!rev);
    else search(rev);
  }
  function lookingAt(s){var a=pos(),n=0;while(n<s.length&&fwd())n++;var t=textBetween(a,pos());go(a);return t===s}
  function isearch(rev){
    isr={k:'inc',fwd:!rev,str:'',stack:[{ins:false,p:pos()}]};
    isAnnounce();
  }
  function isAnnounce(){isr.x=mbSay((isr.fwd?'Incremental Search: ':'Reverse Incremental Search: ')+isr.str)}
  function isOut(t){mb[isr.x]+=t}
  function isRubout(){
    var s=isr.stack;
    if(s.length<2){beep();return 'done'}
    var top=s.pop();go(top.p);
    if(top.ins){isr.str=isr.str.slice(0,-1);mb[isr.x]=mb[isr.x].slice(0,-1)}
    return 'continue';
  }
  function isSingle(c){
    isOut(c);isr.str+=c;isr.stack.push({ins:true,p:pos()});
    var s=isr.str;
    if(isr.fwd){
      if(ch()===c)fwd();
      else if(!findFwd(s)){beep();isRubout()}
      return;
    }
    if(lookingAt(s))return;
    for(var i=0;i<s.length-1;i++)fwd();
    if(findBack(s))return;
    for(var j=0;j<s.length-1;j++)back();
    beep();isRubout();
  }
  var ISDOC=['Incremental search options:','','DEL, #    Undo last character','ESC       Exit search',
    '^S        Search for next occurrence of search string or default','^R        Reverse search for next occurrence',
    'CR        Add newline to search string','^G        Abort search and return to starting point',
    '^Q\t      Reads a character, adds it to search string, and searches','LF        Nothing','^L        Redisplay',
    '^_        Print this description','printing characters, TAB, ^I','          Adds to the search string, and searches',
    'other control characters','          Ends search, executes as an Emacs command','','Type any character to remove this display.',LDEND];
  function isKey(k){ /* isearch-process-char */
    var I=isr,r='continue';
    if(I.doc){I.doc=false;local=null;return} /* the character that takes the description away */
    if(I.quote){I.quote=false;isSingle(k.length===1?k:k==='C-m'?'\n':k==='TAB'?'\t':'');return}
    if(k==='DEL'||k==='#')r=isRubout();
    else if(k==='C-g'){beep();I.str='';go(I.stack[0].p);r='done'}
    else if(k==='C-l'){redisplayAll();isAnnounce()}
    else if(k==='C-q')I.quote=true;
    else if(k==='C-s'||k==='C-r'){
      var fw=k==='C-s';
      if(fw!==I.fwd){I.fwd=fw;isAnnounce()}
      if(I.str){lastSearch=I.str;I.str=''}else isOut(lastSearch);
      I.stack.push({ins:false,p:pos()});
      var nss=I.str+lastSearch;
      if(I.fwd){
        if(lookingAt(lastSearch)){findFwd(lastSearch);I.str=nss}
        else if(findFwd(nss))I.str=nss;
        else{beep();isAnnounce()}
      }else{
        if(findBack(nss))I.str=nss;
        else{beep();isAnnounce()}
      }
    }
    else if(k==='ESC')r='done';
    else if(k==='C-j'){}
    else if(k==='C-m')isSingle('\n');
    else if(k==='C-_'){display(ISDOC);I.doc=true}
    else if(k!=='TAB'&&k.length>1){r='done';I.exit=k}
    else isSingle(k==='TAB'?'\t':k);
    if(r!=='done')return;
    isr=null;
    pushDefault(I.str);
    mb[I.x]+='   Done.';
    if(I.exit)dispatch(I.exit);
  }
  function pushDefault(s){lastSearch=s} /* search:maybe-push-default: the string becomes the default */
  function charKey(k){ /* character-search: the next character typed, looked for */
    var I=isr;isr=null;
    if(I.doc){isr={k:'char',fwd:I.fwd};local=null;return} /* the character that takes the description away */
    if(I.quoted){k=k.length===1?k:k==='C-m'?'\r':k;I.quoted=false}
    else if(k==='C-g')quitCmd();
    else if(k==='C-r'&&I.fwd){isr={k:'char',fwd:false};return}
    else if(k==='C-r'||k==='C-s'){
      if(!lastSearch)error('No default search string.');
      if(lastSearch.length>1)mbSay((I.fwd?'':'Reverse ')+'Search: '+lastSearch);
      if(!(I.fwd?findFwd(lastSearch):findBack(lastSearch)))error('Search fails.');
      return;
    }
    else if(k==='C-_'){display(['Character search options:','','^S        Search for default search string',
      '^R        If searching forward, reverse direction, otherwise','          Search back for default string','^A        ITS string search',
      'CR, LF    Search for next newline','^G        Abort search','^Q\t      Reads a character and searches for it','^_        Print this description',
      'anything else','          searches for the character','','Type any character to remove this display.',LDEND]);isr={k:'char',fwd:I.fwd,doc:true};return}
    else if(k==='C-a'){itsStart(I.fwd);return}
    else if(k==='C-q'){isr={k:'char',fwd:I.fwd,quoted:true};return}
    if(k==='C-m'||k==='C-j'){
      pushDefault('\n');
      if(I.fwd){if(cur.r===lastLine())error('Search fails.');cur.r++;cur.c=0}
      else{if(cur.r===0)error('Search fails.');cur.r--;cur.c=line().length}
      return;
    }
    var c=k==='TAB'?'\t':k==='DEL'?'\x7f':k==='\r'?'\r':k.length===1?k:/^C-.$/.test(k)?String.fromCharCode(k.charCodeAt(2)&31):'';
    var ok=I.fwd?findFwd(c):findBack(c);
    pushDefault(c);
    if(!ok)error('Search fails.');
  }
  function itsStart(fwd){isr={k:'its',fwd:fwd,str:'',fromEnd:false,lastS:false};itsAnnounce()}
  function itsAnnounce(){var I=isr;mb=['',''];mbGone=0;I.x=mbSay((I.fwd?(I.fromEnd?'BJ ':'')+'ITS String Search: ':(I.fromEnd?'ZJ ':'')+'Reverse ITS String Search: ')+I.str)}
  function itsKey(k){ /* ITS-string-search-process-char */
    var I=isr,lastS=I.lastS;I.lastS=k==='C-s';
    function quit(){isr=null;mb[I.x]+='   Done.';quitCmd()}
    function fail(m,inMb){if(inMb)mbSay(m);else local=[m];beep()}
    if(I.doc){I.doc=false;local=null}
    if(I.quote){I.quote=false;var q=k.length===1?k:k==='C-m'?'\n':k==='TAB'?'\t':'';I.str+=q;mb[I.x]+=q;return}
    if(k==='DEL'||k==='#'){if(!I.str)quit();I.str=I.str.slice(0,-1);mb[I.x]=mb[I.x].slice(0,-1);return}
    if(k==='C-j')return;
    if(k==='C-g')quit();
    if(k==='C-b'){if(I.fwd){I.fromEnd=!I.fromEnd;itsAnnounce()}else fail('Can not search from beginning in reverse search.');return}
    if(k==='C-e'){if(I.fwd)fail('Can not search from end in forward search.');else{I.fromEnd=!I.fromEnd;itsAnnounce()}return}
    if(k==='C-l'){redisplayAll();itsAnnounce();return}
    if(k==='C-y'){if(!lastSearch)fail('No default search string.');else{I.str+=lastSearch;mb[I.x]+=lastSearch}return}
    if(k==='C-d'){if(!lastSearch)fail('No default search string.');else{I.str=lastSearch;itsAnnounce()}return}
    if(k==='C-q'){I.quote=true;return}
    if(k==='C-r'){I.fwd=!I.fwd;itsAnnounce();return}
    if(k==='C-s'||k==='ESC'){
      if(k==='ESC'&&lastS){isr=null;mb[I.x]+='   Done.';return}
      if(!I.str){I.str=lastSearch;mb[I.x]+=I.str}
      if(!I.str)fail('No search string.',k==='ESC');
      else{
        var start=pos();
        if(I.fromEnd){if(I.fwd){cur.r=0;cur.c=0}else{cur.r=lastLine();cur.c=line().length}}
        if(!(I.fwd?findFwd(I.str):findBack(I.str))){fail('Search fails.',k==='ESC');go(start);I.atPt=false}else I.atPt=true;
      }
      pushDefault(I.str);
      if(k==='ESC'){isr=null;mb[I.x]+='   Done.'}
      return;
    }
    if(k==='C-_'){display(['ITS string search options:','','DEL, #    Remove last character from search string',
      'ESC       Exit search, possibly searching first if previous','          character was not ^S',
      '^S        Search for next occurrence of search string or default','^R        Reverse search direction',
      '^B        Toggle "search from beginning of buffer"','^E        Toggle "search from end of buffer"',
      '^Y        Add default search string to search string','^D        Rotate default search string ring, and makes it the',
      '          search string','CR        Add newline to search string','^G        Abort search and return to starting point',
      '^Q\t      Reads a character and adds it to search string','LF        Nothing','^L        Redisplay','^_        Print this description',
      'printing characters, TAB, ^I','          Adds to the search string, and searches','','Type any character to remove this display.',LDEND]);I.doc=true;return}
    if(k.length>1&&k!=='C-m'&&k!=='TAB'){beep();return}
    var c=k==='C-m'?'\n':k==='TAB'?'\t':k;
    I.str+=c;mb[I.x]+=c;I.atPt=false;
  }

  /* ---------- keyboard macros (e_interact_): the keys typed between ^X( and ^X), run again by ^XE ---------- */
  function beginMacro(){
    if(MAC.rec)error('Macro already in collection.');
    if(prompt)quitCmd();
    MAC.rec=[];cur.minor.unshift('Macro Learn');
  }
  function stopLearning(){MAC.rec=null;B.forEach(function(b){b.minor=b.minor.filter(function(x){return x!=='Macro Learn'})})}
  function wrapUp(){
    if(!MAC.rec)error('No macro in progress.');
    var R=MAC.rec.slice(0,-2);stopLearning(); /* the ^X) itself is not part of it */
    if(!R.length)error('Void macro.');
    MAC.last=R;
  }
  function runMacro(keys,n){ /* each key fed in turn; an error or a QUIT stops it */
    if(!keys)error('No macro to run.');
    if(n!==null&&argNeg)n=-n;
    var times=n===null?1:n===0?'query':n<0||n>9999?'forever':n;
    arg=null;argNeg=false;digits=null;keepArg=false;MAC.broke=false;
    for(var d=0,u=MAC.run;u;u=u.up)if(++d>20)error('Too much macro recursion.');
    var R={keys:keys,i:0,times:times,up:MAC.run};
    MAC.run=R;
    pumpMacro();
  }
  function pumpMacro(){ /* in slices: between them the keyboard is let in, so that BREAK stops a macro run for ever (keys typed
    meanwhile wait for it to end) */
    if(MAC.later)return;
    var R,n=0;
    while((R=MAC.run)&&!MAC.ask&&!gone&&!MAC.later){
      if(++n%256===0){MAC.later=setTimeout(function(){MAC.later=null;pumpMacro();if(!gone){draw();if(!MAC.later)typedAhead()}},10);return} /* (every 256 keys, 10 ms between: the browser draws and reads keys) */
      if(R.i>=R.keys.length){
        if(R.times==='query'){MAC.ask={end:true};mbSay('ok? :');draw();return}
        if(R.times==='forever'||R.times>1){if(R.times!=='forever')R.times--;R.i=0;continue}
        MAC.run=R.up;continue;
      }
      var k=R.keys[R.i++];
      feed(k,true);
      if(MAC.broke){MAC.broke=false;MAC.run=null;MAC.ask=null;break}
    }
  }
  function typedAhead(){var a=MAC.ahead;MAC.ahead=[];a.forEach(function(k){feed(k)})}
  function macroAnswer(k){ /* macro-query-get-answer: space or y goes on, ^G stops it all, anything else not */
    var a=MAC.ask,R=MAC.run;MAC.ask=null;
    if(k==='C-j'){MAC.ask=a;return}
    if(k==='C-g'||k==='q'){MAC.run=null;quitCmd()}
    var yes=k===' '||k==='Y';
    if(a.end){if(yes)R.i=0;else MAC.run=R.up}
    else if(!yes)R.i=0; /* no at ^XQ: this time round goes no further */
    pumpMacro();
  }
  function macroQuery(){
    if(MAC.rec){mbSay('Inserting query at this point.');return}
    if(!MAC.run)error('macro query: no macro running.');
    MAC.ask={end:false};mbSay('ok? :');
  }
  function interpret(keys){ /* kmacro-display-interpret: the keys as names, typed text in quotes */
    var out=[],str='',i=0;
    function flush(){if(str){out.push(['"'+str.replace(/"/g,'""')+'"','String']);str=''}}
    while(i<keys.length){
      var k=keys[i++];
      if(k.length===1&&k!==' '||k===' '){str+=k;continue}
      flush();
      if(k==='ESC'&&i<keys.length&&/^[0-9+-]$/.test(keys[i])){
        out.push(['ESC','escape']);var d='';while(i<keys.length&&/^[0-9+-]$/.test(keys[i]))d+=keys[i++];out.push([d,'Numeric argument']);continue;
      }
      if((k==='ESC'||k==='C-x'||k==='C-z')&&i<keys.length){var n=pname(k,keys[i++]);out.push([n,bound(n)]);continue}
      if(k==='TAB'){str+='\t';continue}
      var n2=pname(null,k);out.push([n2,bound(n2)]);
    }
    flush();
    return out;
  }
  function showMacro(keys,full){
    var X=interpret(keys||[]);
    if(full)display(X.map(function(x){return x[0]+'\t'+(P.has(MACROS,x[1])?x[1]+' (keyboard macro)':x[1])}).concat([LDEND]));
    else display([X.map(function(x){return ' '+x[0]}).join('')].concat([LDEND]));
  }
  function saveMacro(a){
    if(!MAC.last)error('No macro defintion to store.');
    function onKey(name,k){if(k!=='CR'&&k!=='^J')MACKEY[k]=name}
    function withName(name){
      if(P.has(EXT,name)||Object.keys(BIND).some(function(k){return BIND[k]===name})||(M.EMACSDOC&&P.has(M.EMACSDOC,name)))error(name+' is not an acceptable name.');
      MACROS[name]=MAC.last;
      if(a&&a.length>1){onKey(name,a[1]);return}
      keyPrompt('On what key? ',function(k){onKey(name,k)});
    }
    if(a&&a.length){withName(a[0]);return}
    ask('Macro name? ',function(s){withName(s.trim())});
  }

  /* ---------- named marks (e_macops_): a mark with a name, kept by its buffer ---------- */
  function markName(p,then,a){
    if(a&&a.length){then(a[0]);return}
    ask(p,function(s){s=s.trim();if(!s)error('You must supply a mark name.');then(s)});
  }
  function namedMark(n){if(!P.has(cur.nm,n))error('Named mark not found in buffer. '+n);return cur.nm[n]}
  function setNamedMark(a){markName('Set named mark: ',function(n){
    if(P.has(cur.nm,n)){cur.nm[n].r=cur.r;cur.nm[n].c=cur.c}else{cur.nm[n]=pos();cur.nml.unshift(n)}
    mbSay('Set '+n);
  },a)}
  function goNamedMark(a){markName('Go to named mark: ',function(n){var m=namedMark(n);cur.mark=pos();go(m)},a)}
  function deleteNamedMark(a){markName('Delete named mark: ',function(n){namedMark(n);delete cur.nm[n];cur.nml=cur.nml.filter(function(x){return x!==n})},a)}
  function listNamedMarks(){
    if(!cur.nml.length)error('No named marks in this buffer.');
    var L=['Line #\tMark name',''];
    for(var r=0;r<cur.L.length;r++)cur.nml.forEach(function(n){if(cur.nm[n].r===r)L.push((r+1)+'\t'+n)});
    display(L.concat([LDEND]));
  }

  /* ---------- the extended commands (ESC-X) and their completion ---------- */
  function save(){
    if(!cur.path)error('No default pathname for this buffer.');
    writeTo(cur,cur.path);
  }
  var EXT={'fundamental-mode':function(){cur.mode='Fundamental';cur.fill=false},'text-mode':function(){cur.mode='Text';cur.fill=true},
    'runoff-mode':function(){cur.mode='Text';cur.fill=true},'fill-mode':function(){cur.fill=true},'fill-mode-off':function(){cur.fill=false},
    'fillon':function(){cur.fill=true},'filloff':function(){cur.fill=false},
    'quit-the-editor':function(){quit()},'save-same-file':function(){save()},'list-buffers':listBuffers,'select-buffer':selectBuffer,'kill-buffer':killBuffer,
    'go-to-beginning-of-buffer':function(){cur.r=cur.c=0},'go-to-end-of-buffer':function(){cur.r=lastLine();cur.c=line().length},
    'string-search':function(){search(false)},'reverse-string-search':function(){search(true)},
    'replace':function(a){replace(a)},'query-replace':function(a){queryReplace(a)},
    'runoff-fill-paragraph':function(){fillParagraph()},'runoff-fill-region':function(){fillRegion()},
    'set-fill-column':function(a){if(a.length)arg=parseInt(a[0],10)||1;setFill()},
    'kill-contents-of-line':function(){var a=pos();cur.c=0;var b0=pos();cur.c=line().length;kill(del(b0,pos()),false);go({r:a.r,c:0})},
    'upper-case-region':function(){caseRegion(true)},'lower-case-region':function(){caseRegion(false)},
    'expand-window-to-whole-screen':onlyWindow,'create-new-window-and-go-there':function(){newWindow(true)},
    'create-new-window-and-stay-here':function(){newWindow(false)},'select-other-window':otherWindow,'remove-window':removeWindow,
    'signalquit':function(){breakKey()},'eval-multics-command-line':evalMultics,'comout-command':comout,
    'yank-minibuf':function(){cur.mark=pos();insert(lastMinibuf)},
    'describe':function(a){describe(a)},'apropos':function(a){apropos(a)},'help':function(){display(HELPDOC)},'?':function(){display(HELPDOC)},
    'describe-key':function(){describeKey()},'set-search-mode':setSearchMode,
    'regexp-search':function(a){regexpSearch(false,a)},'reverse-regexp-search':function(a){regexpSearch(true,a)},
    'incremental-search':function(){isearch(false)},'reverse-incremental-search':function(){isearch(true)},
    'character-search':function(){isr={k:'char',fwd:true}},'reverse-character-search':function(){isr={k:'char',fwd:false}},
    'ITS-string-search':function(){itsStart(true)},'reverse-ITS-string-search':function(){itsStart(false)},
    'begin-macro-collection':beginMacro,'end-macro-collection':function(){wrapUp()},
    'execute-last-editor-macro':function(){runMacro(MAC.last,arg)},'show-last-or-current-macro':function(){if(MAC.rec)wrapUp();showMacro(MAC.last,arg!==null)},
    'show-macro':function(a){function go(n){if(!P.has(MACROS,n))error(n+' is not a defined macro.');showMacro(MACROS[n],arg!==null)}
      if(a.length)go(a[0]);else ask('Macro name: ',function(s){go(s.trim())})},
    'save-macro':saveMacro,'macro-query':macroQuery,
    'set-named-mark':setNamedMark,'go-to-named-mark':goNamedMark,'delete-named-mark':deleteNamedMark,'list-named-marks':listNamedMarks};
  var COMPLETE=['replace','speedtype','speedtypeoff','setab','fillon','filloff','lvars','apropos','describe','make-wall-chart','pl1-mode',
    'electric-pl1-mode','set-screen-size','set-comment-prefix','accept-messages','opt','loadlib','loadfile','alm-mode','lisp-mode',
    'accept-messages-path','set-key','set-permanent-key','fundamental-mode','show-macro','save-macro','set-search-mode',
    'runoff-fill-region','fortran-mode','reset-screen-size','set-minibuffer-size','reset-minibuffer-size','ldebug','edit-macros',
    'set-compiler','set-compile-options','list-named-marks','fill-mode','signalquit','quit-the-editor','query-replace',
    'kill-contents-of-line','add-history-comment']; /* Fundamental/.ext-commands */
  function words(s){return s.trim().split(/[ \t]+/).filter(function(x){return x})}
  function extended(){
    ask('Command: ',function(s){
      var w=words(s);
      if(!w.length)return;
      if(P.has(MACROS,w[0])){runMacro(MACROS[w[0]],arg);return} /* a keyboard macro kept by save-macro */
      if(!P.has(EXT,w[0]))error('Unknown command: '+w[0]);
      EXT[w[0]](w.slice(1));
    },function(t){ /* ESC-SPACE: the command name finished from the list, and a blank after it */
      if(/\s/.test(t.trim()))return null;
      var h=t.trim(),C=COMPLETE.filter(function(x){return x.indexOf(h)===0});
      if(!C.length)return null;
      var c=C[0];C.forEach(function(x){while(x.indexOf(c)!==0)c=c.slice(0,-1)});
      return C.length===1?c+' ':c;
    });
  }

  /* ---------- the region, paragraphs and sentences ---------- */
  function region(){if(!cur.mark)error('The mark has not been set.');return [cur.mark,pos()]}
  function trueMark(){if(!cur.mark)error('There is no true mark.');return cur.mark} /* with-the-mark-last */
  function caseRegion(up){
    var m=trueMark(),a=cmp(m,pos())<0?m:pos(),b=cmp(m,pos())<0?pos():m,p=pos(),t=textBetween(a,b),u=up?t.toUpperCase():t.toLowerCase();
    if(u!==t){go(a);del(a,b);insert(u)}
    go(p);
  }
  function indentRigidly(){ /* each line of the region that is not blank moves over by the argument */
    var m=trueMark(),n=arg===null?0:(argNeg?-arg:arg),r0=Math.min(m.r,cur.r),r1=Math.max(m.r,cur.r),p=pos();
    for(var r=r0;r<=r1;r++){
      if(blank(r))continue;
      var l=cur.L[r],k=0;while(k<l.length&&white(l.charAt(k)))k++;
      var h=Math.max(0,hpos(r,k)+n),lead=indentTo(h);
      if(lead!==l.slice(0,k)){modify();cur.L[r]=lead+l.slice(k);if(r===p.r)p.c=Math.max(0,p.c-k+lead.length)}
    }
    go(p);
  }
  function indentTo(h){return ' '.repeat(h)}
  function atBop(r){ /* at-beginning-of-paragraph, for a line */
    if(blank(r))return false;
    if(cur.L[r].charAt(0)==='.'||r===0)return true;
    return cur.L[r-1].charAt(0)==='.'||blank(r-1);
  }
  function atEop(r){
    if(blank(r))return false;
    if(r===lastLine()||cur.L[r].charAt(0)==='.')return true;
    return cur.L[r+1].charAt(0)==='.'||blank(r+1);
  }
  function quitCmd(){throw new E(null)}
  function bop(){
    if(cur.c===0&&atBop(cur.r)){
      while(!atStart()&&/\s/.test(chBefore()))back();
      if(atStart())quitCmd();
    }
    cur.c=0;
    for(;;){if(atBop(cur.r))break;if(cur.r===0)quitCmd();cur.r--}
  }
  function eop(){
    if(cur.c===line().length&&atEop(cur.r)){
      while(!atEnd()&&/\s/.test(ch()))fwd();
      if(atEnd())quitCmd();
    }
    for(;;){cur.c=line().length;if(atEop(cur.r))break;if(cur.r===lastLine())quitCmd();cur.r++}
  }
  function markParagraph(){
    if(cur.c===0&&atBop(cur.r)){cur.mark=pos();eop()}
    else if(cur.c===line().length&&atEop(cur.r)){cur.mark=pos();bop();var m=cur.mark;cur.mark=pos();go(m)}
    else{bop();cur.mark=pos();eop()}
  }
  function fillRegion(){ /* runoff-fill-region: the words refilled to the fill column, two blanks after . ? and ! */
    var R=region(),a=cmp(R[0],R[1])<0?R[0]:R[1],b=cmp(R[0],R[1])<0?R[1]:R[0];
    kpush(textBetween(a,b));
    var t=textBetween(a,b),ind=hpos(a.r,a.c),W0=t.split(/\s+/).filter(function(x){return x}),L=[],l='',bad=0,col=ind;
    W0.forEach(function(w){
      if(!l){l=w;col=ind+w.length;if(col>FILL)bad++;return}
      var gap=/[.?!]$/.test(l)?2:1;
      if(col+gap+w.length>FILL){L.push(l);l=w;col=w.length;if(col>FILL)bad++}
      else{l+=' '.repeat(gap)+w;col+=gap+w.length}
    });
    if(l)L.push(l);
    go(a);del(a,b);insert(L.join('\n'));
    if(bad)remark('Found '+bad+' line'+(bad===1?'':'s')+' longer than fill column.');
  }
  function fillParagraph(){markParagraph();fillRegion()}
  function setFill(){var col=arg!==null?Math.max(arg,1):hpos(cur.r,cur.c)+1;FILL=col-1;remark('Fill column = '+col)}
  function sentenceEnd(){ /* after . ? or ! (and any closing quotes or parentheses), at the end of a line or before two blanks */
    var l=line(),c=cur.c;
    if(c===0)return false;
    var k=c;while(k>0&&/["')\]]/.test(l.charAt(k-1)))k--;
    if(k===0||!/[.?!]/.test(l.charAt(k-1)))return false;
    return c===l.length||l.slice(c,c+2)==='  ';
  }
  function fwdSentence(){
    if(atEnd())return;
    fwd();
    while(!atEnd()&&!sentenceEnd())fwd();
  }
  function backSentence(){
    while(!atStart()&&/\s/.test(chBefore()))back();
    while(!atStart()){back();if(sentenceEnd()){while(!atEnd()&&/\s/.test(ch()))fwd();return}if(cur.c===0&&(cur.r===0||blank(cur.r-1)))return}
  }
  function twiddleWords(){ /* the word before point and the one before it change places */
    var p=pos();
    if(wordc(ch()))fwdWord();
    while(!atStart()&&!wordc(chBefore()))back();
    var e2=pos();backWord();var s2=pos(),second=textBetween(s2,e2);
    while(!atStart()&&!wordc(chBefore()))back();
    if(atStart()){go(p);quitCmd()}
    var e1=pos();backWord();var s1=pos(),first=textBetween(s1,e1),between=textBetween(e1,s2);
    del(s1,e2);insert(second+between+first);
  }
  function centerLine(){
    var l=line().replace(/^[ \t]+|[ \t]+$/g,''),c=cur.c,old=line(),h=l.length,n=h<FILL?Math.floor((FILL-h)/2):0,nl=' '.repeat(n)+l;
    if(nl!==old){modify();cur.L[cur.r]=nl}
    cur.c=Math.min(c,nl.length);
  }
  function deleteWhiteSides(){
    var l=line(),a=cur.c,b=cur.c;
    while(b<l.length&&white(l.charAt(b)))b++;
    while(a>0&&white(l.charAt(a-1)))a--;
    if(a!==b)del({r:cur.r,c:a},{r:cur.r,c:b});else cur.c=a;
  }
  function deleteBlankLines(){ /* the blank lines round point go, all but one when point is on one */
    var wasBlank=blank(cur.r),eob;
    if(!wasBlank){cur.c=line().length;deleteWhiteSides();insert('\n')}
    else{while(!atStart()&&/\s/.test(chBefore()))back();cur.c=line().length;if(cur.c!==0||cur.r>0)fwd()}
    var m=pos();
    while(!atEnd()&&/\s/.test(ch()))fwd();
    eob=atEnd();if(!eob)cur.c=0;
    del(m,pos());
    if(eob&&!wasBlank){var a=pos();if(back())del(pos(),a)}
    if(!eob&&wasBlank)insert('\n');
  }

  /* ---------- the keys ---------- */
  function selfInsert(c){
    times(function(){insert(c)});
    if(cur.fill&&c===' ')autofill();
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
  function newline(){if(cur.fill)autofill();times(function(){insert('\n')})}
  function vert(n){
    if(goalCol===null)goalCol=hpos(cur.r,cur.c);
    thisGoal=true;
    cur.r=Math.max(0,Math.min(cur.L.length-1,cur.r+n));
    cur.c=toCol(cur.r,goalCol);
  }
  function page(dir){
    var H=WIN[sel].h,n=(arg||1)*(H-1);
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
  function yank(){
    var n=arg===null?1:arg;
    if(n>KR.R.length||!KR.R.length)error('Nothing in the kill ring.');
    cur.mark=pos();insert(KR.R[(KR.c+n-1)%KR.R.length]);thisYank=true;
  }
  function yankPrevious(){ /* ESC-Y: the text just yanked goes, and the kill before it comes in its place */
    if(!cur.mark)error('There was no previous yank.');
    if(textBetween(cur.mark,pos())!==ktop())error("Yank region doesn't match kill ring.");
    var m=cur.mark;del(m,pos());krot();cur.mark=pos();insert(ktop());thisYank=true;
  }
  var KEY={ /* the plain keys */
    'C-a':function(){cur.c=0},'C-e':function(){cur.c=line().length},
    'C-f':function(){times(function(n){if(!(n?back():fwd()))beep()})},'C-b':function(){times(function(n){if(!(n?fwd():back()))beep()})},
    'C-n':function(){ /* on the last line, a new empty line is made (next-line-command) */
      var n=arg||1;
      if(argNeg){vert(-n);return}
      if(cur.r===lastLine()){goalCol=goalCol===null?hpos(cur.r,cur.c):goalCol;thisGoal=true;cur.c=line().length;insert('\n');cur.c=toCol(cur.r,goalCol);return}
      vert(n);
    },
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
    'C-y':yank,
    'C-w':function(){var R=region();kill(del(R[0],R[1]),cmp(R[1],R[0])<0)},
    'C-@':function(){cur.mark=pos();remark('Set.')},
    'C-o':function(){times(function(){insert('\n');back()})},
    'C-t':function(){
      if(cur.c===0){beep();return}
      if(cur.c===line().length&&cur.c>=2)cur.c--;
      if(cur.c===0||cur.c>=line().length){beep();return}
      var l=line(),a=l.charAt(cur.c-1),b=l.charAt(cur.c);modify();
      cur.L[cur.r]=l.slice(0,cur.c-1)+b+a+l.slice(cur.c+1);cur.c++;
    },
    'C-l':function(){var H=WIN[sel].h,t=cur.r,above=0,want=arg!==null?Math.min(H-1,arg):Math.floor(H/2);while(t>0&&above<want){t--;above++}cur.top=t;redisplayAll()},
    'C-v':function(){page(1)},'C-s':function(){searchKey(false)},'C-r':function(){searchKey(true)},
    'C-_':function(){help={x:mbSay('HELP: (? for more info): ')}},
    'C-g':function(){beep()},'C-m':newline,'C-j':function(){},
    'C-u':function(){arg=(arg===null?1:arg)*4;keepArg=true}
  };
  var ESC={
    'f':function(){times(function(n){n?backWord():fwdWord()})},'b':function(){times(function(n){n?fwdWord():backWord()})},
    'd':function(){var a=pos();times(function(){fwdWord()});kill(del(a,pos()),false)},
    'DEL':function(){var a=pos();times(function(){backWord()});kill(del(pos(),a),true)},
    '<':function(){cur.r=0;cur.c=0},'>':function(){cur.r=lastLine();cur.c=line().length},
    'v':function(){page(-1)},'w':function(){var R=region();kpush(textBetween(R[0],R[1]))},
    'u':function(){times(function(){caseWord(function(s){return s.toUpperCase()})})},
    'l':function(){times(function(){caseWord(function(s){return s.toLowerCase()})})},
    'c':function(){times(function(){caseWord(function(s){var i=s.search(/[A-Za-z]/);return i<0?s:s.slice(0,i)+s.charAt(i).toUpperCase()+s.slice(i+1).toLowerCase()})})},
    'g':function(){
      if(arg!==null){cur.r=Math.max(0,Math.min(cur.L.length-1,arg-1));cur.c=0;return}
      ask('Line number: ',function(s){var n=parseInt(s,10);if(isNaN(n))error('Non-numeric answer: '+s+'.');cur.r=Math.max(0,Math.min(cur.L.length-1,n-1));cur.c=0});
    },
    'x':extended,'%':function(){queryReplace([])},'?':function(){describeKey()},'/':function(){regexpSearch(false)},
    'y':yankPrevious,'C-w':function(){},'C-y':function(){cur.mark=pos();insert(lastMinibuf)},'C-v':pageOther,
    'q':fillParagraph,'h':markParagraph,'[':function(){times(function(){bop()})},']':function(){times(function(){eop()})},
    'a':function(){times(function(){backSentence()})},'e':function(){times(function(){fwdSentence()})},
    'k':function(){var a=pos();fwdSentence();kill(del(a,pos()),false)},
    't':twiddleWords,'s':centerLine,'\\':deleteWhiteSides,'^':function(){if(arg!==null)vert(1);cur.c=0;deleteWhiteSides();var a=pos();if(!back()){beep();return}del(pos(),a)},
    'm':function(){cur.c=0;while(cur.c<line().length&&white(line().charAt(cur.c)))cur.c++},
    '~':function(){cur.mod=false;remark('Not modified.')},
    'r':function(){ /* move-to-screen-edge: the middle line of the window, or the line the argument counts */
      var H=WIN[sel].h,t=arg===null?Math.floor(H/2):argNeg?Math.max(0,H-arg):Math.min(Math.max(arg,1)-1,H-1),r=cur.top,k=0;
      while(r<cur.L.length&&k+hgt(cur,r)<=t){k+=hgt(cur,r);r++}
      if(r>lastLine()){cur.r=lastLine();cur.c=line().length}else{cur.r=r;cur.c=0}
    },
    'C-o':function(){var h=hpos(cur.r,cur.c),p=pos();insert('\n'+' '.repeat(h));go(p)},
    'ESC':function(){error('Unknown command: esc-esc')}
  };
  var CX={
    'C-c':function(){quit()},'C-s':function(){save()},
    'C-w':function(){ask('Write File: ',function(s){s=s.trim();if(!s){if(!cur.path)error('No default pathname for this buffer.');s=cur.path}writeTo(cur,s)})},
    'C-f':function(){ask('Find File: ',function(s){findFile(s)})},
    'C-r':function(){ask('Read File: ',function(s){
      s=s.trim();if(!s)error('You must supply a pathname.');
      var r=M.path(s);if(r.err||!r.n||r.n.type==='d')error((r.err||(!r.n?'Entry not found.':'Entry is a directory.'))+' '+(r.shown||s));
      var T=P.text(r.n);cur.L=T.length?T.slice():[''];if(T.length&&!T.open)cur.L.push('');cur.r=cur.c=0;cur.top=0;cur.mark=null;cur.path=abs(r.n);cur.mod=false;mb[remark('Reading...')]='';
    })},
    'i':function(){ask('Insert File: ',function(s){
      s=s.trim();if(!s)error('You must supply a pathname.');
      var r=M.path(s);if(r.err||!r.n||r.n.type==='d')error((r.err||(!r.n?'Entry not found.':'Entry is a directory.'))+' '+(r.shown||s));
      var m=pos();insert(P.text(r.n).map(function(x){return x+'\n'}).join(''));cur.mark=pos();cur.r=m.r;cur.c=m.c;
    })},
    'b':selectBuffer,'C-b':listBuffers,'k':killBuffer,
    'C-x':function(){if(!cur.mark)error('The mark has not been set.');var m=cur.mark;cur.mark=pos();cur.r=Math.min(m.r,cur.L.length-1);cur.c=Math.min(m.c,line().length)},
    'h':function(){cur.r=lastLine();cur.c=line().length;cur.mark=pos();cur.r=cur.c=0},
    '=':function(){ /* linecounter */
      var nnl=cur.L[lastLine()]!=='',n=nnl?cur.L.length:cur.L.length-1;
      remark(n+(n===1?' line':' lines')+(nnl?' (NO NEWLINE)':'')+', current = '+(cur.r+1)+', column = '+(hpos(cur.r,cur.c)+1));
    },
    'C-u':function(){caseRegion(true)},'C-l':function(){caseRegion(false)},'C-i':indentRigidly,'TAB':indentRigidly,
    'C-o':deleteBlankLines,'f':setFill,
    '2':function(){newWindow(true)},'3':function(){newWindow(false)},'4':anotherWindow,'o':otherWindow,'1':onlyWindow,'0':removeWindow,
    'C-m':evalMultics,'C-e':comout,
    '(':beginMacro,')':function(){wrapUp();if(arg!==null)runMacro(MAC.last,arg)},'e':function(){runMacro(MAC.last,arg)},
    '*':function(){EXT['show-last-or-current-macro']()},'q':macroQuery
  };
  var CZ={'C-@':function(){setNamedMark()},'g':function(){goNamedMark()}};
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
    if(k==='C--'||k==='C-7')return 'C-_';
    return k;
  }
  function keyName(prefix,k){ /* "esc-J", "^XA", "^K" */
    var c=k==='DEL'?'\\177':k==='TAB'?'TAB':/^C-/.test(k)?'^'+k.slice(2).toUpperCase():k.length===1?k.toUpperCase():k;
    return prefix==='ESC'?'esc-'+c:prefix==='C-x'?'^X'+c:prefix==='C-z'?'^Z'+c:c;
  }
  var mbCX=false,mbESC=false;
  function minibufKey(k){ /* the minibuffer is a buffer too: its line can be edited before the newline ends it */
    var p=prompt;
    function set(t,c){p.t=t;p.c=Math.max(0,Math.min(c,t.length))}
    if(mbCX){ /* ^X and a key that reads or writes a file: not while a line is being typed here */
      mbCX=false;
      if(/^(C-f|C-s|C-w|C-r|C-v|i|I)$/.test(k)){mbSay('No reading/writing, you are in the minibuffer.');return}
      beep();return;
    }
    if(mbESC){
      mbESC=false;
      if(k===' '&&p.complete){var t=p.complete(p.t);if(t===null){beep();return}set(t,t.length);if(t.slice(-1)!==' ')beep();mb[p.at]=p.p+p.t;return}
      if(k==='C-y'){set(p.t.slice(0,p.c)+lastMinibuf+p.t.slice(p.c),p.c+lastMinibuf.length);mb[p.at]=p.p+p.t;return}
      beep();return;
    }
    if(k==='C-x'){mbCX=true;return}
    if(k==='ESC'){mbESC=true;return}
    if(k==='C-g'){prompt=null;mb[p.at]='';local=null;beep();return}
    if(k==='C-m'){
      prompt=null;mb[p.at]=p.p+p.t+'<>';lastMinibuf=p.t;
      p.then(p.t);
      return;
    }
    if(k==='DEL'){if(p.c>0)set(p.t.slice(0,p.c-1)+p.t.slice(p.c),p.c-1);else beep()}
    else if(k==='C-d'){if(p.c<p.t.length)set(p.t.slice(0,p.c)+p.t.slice(p.c+1),p.c);else beep()}
    else if(k==='C-a')p.c=0;
    else if(k==='C-e')p.c=p.t.length;
    else if(k==='C-f'){if(p.c<p.t.length)p.c++;else beep()}
    else if(k==='C-b'){if(p.c>0)p.c--;else beep()}
    else if(k==='C-k'){var gone2=p.t.slice(p.c);if(gone2){kpush(gone2);set(p.t.slice(0,p.c),p.c)}}
    else if(k==='C-y'){if(!KR.R.length){mbSay('Nothing in the kill ring.');beep()}else{var y=ktop();set(p.t.slice(0,p.c)+y+p.t.slice(p.c),p.c+y.length)}}
    else if(k==='TAB')set(p.t.slice(0,p.c)+'\t'+p.t.slice(p.c),p.c+1);
    else if(k.length===1)set(p.t.slice(0,p.c)+k+p.t.slice(p.c),p.c+1);
    else if(k==='C-q'){quoteNext=function(c){set(p.t.slice(0,p.c)+c+p.t.slice(p.c),p.c+1);mb[p.at]=p.p+p.t}}
    else beep();
    mb[p.at]=p.p+p.t;
  }
  var quoteNext=null,digits=null;
  function hname(k){ /* a key as ^_ L lists it */
    return k==='ESC'?'ESC':k==='C-m'?'CR':k===' '?'SPACE':k==='DEL'?'\\177':k==='TAB'?'TAB':/^C-.$/.test(k)?'^'+k.slice(2).toUpperCase():k;
  }
  function feed(k0,fromMacro){
    if(gone)return;
    if(hold&&hold.wait){ /* a command line is running: only the BREAK key, a QUIT, and the line of a question it asks */
      if(fromMacro)return;
      if(norm(k0)==='C-c'){var q=hold.q;hold.restore();hold=null;breakKey();if(q)q.cb(P.INT);return}
      if(hold.q)lineKey(norm(k0));else(hold.ahead=hold.ahead||[]).push(norm(k0)); /* typed ahead, for a question to come */
      return;
    }
    if(MAC.later&&!fromMacro){ /* a macro is running: BREAK stops it, anything else waits */
      if(norm(k0)!=='C-c'){MAC.ahead.push(k0);return}
      clearTimeout(MAC.later);MAC.later=null;MAC.ahead=[];stopMacros();pre=null;
    }
    var k=fromMacro?k0:norm(k0);
    if(k==='C-c'&&pre!=='C-x'){breakKey();return} /* the BREAK key: QUIT */
    if(!fromMacro){ /* the last fifty keys, for ^_ L; and the keys of a macro being learned */
      (k==='M-v'?['ESC','v']:[k]).forEach(function(x){hist.push(hname(x));if(hist.length>50)hist.shift();if(MAC.rec)MAC.rec.push(x)});
    }
    dispatch(k);
  }
  function dispatch(k){
    try{
      if(MAC.ask){macroAnswer(k);if(!gone)draw();return}
      if(more){if(k===' ')morePage();else{local=null;more=null}draw();return}
      if(kp){kpKey(k);if(!gone)draw();return}
      if(help){helpKey(k);if(!gone)draw();return}
      if(isr){if(isr.k==='inc')isKey(k);else if(isr.k==='char')charKey(k);else itsKey(k);if(!gone)draw();return}
      if(quoteNext){var q=quoteNext;quoteNext=null;q(k.length===1?k:k==='C-m'?'\r':k==='TAB'?'\t':k==='DEL'?'\x7f':/^C-./.test(k)?String.fromCharCode(k.charCodeAt(2)&31):'');draw();return}
      if(prompt&&!pre){minibufKey(k);draw();return}
      if(qr){if(qrKey(k))draw();return}
      if(local&&!prompt)local=null;
      if(k==='M-v'){pre=null;run(function(){ESC.v()});return}
      if(pre==='ESC'){
        pre=null;
        if(/^[0-9]$/.test(k)||k==='-'){ /* ESC-digits: the numeric argument */
          if(k==='-'){argNeg=true;arg=arg||1}else arg=(digits===null?0:arg*10)+ +k;
          digits=true;keepArg=true;draw();return; /* read-meta-argument: more digits, plain or after ESC, go on with it */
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
        if(P.has(MACKEY,pname('C-x',k))){var mk=MACKEY[pname('C-x',k)];run(function(){runMacro(MACROS[mk],arg)});return}
        if(!P.has(CX,x))error('Unknown command: '+keyName('C-x',k));
        run(CX[x]);return;
      }
      if(pre==='C-z'){
        pre=null;
        if(k==='C-z'){breakKey();return}
        var z=k.length===1?k.toLowerCase():k;
        if(P.has(MACKEY,pname('C-z',k))){var mz=MACKEY[pname('C-z',k)];run(function(){runMacro(MACROS[mz],arg)});return}
        if(!P.has(CZ,z))error('Unknown command: '+keyName('C-z',k));
        run(CZ[z]);return;
      }
      if(k==='ESC'){pre='ESC';draw();return}
      if(k==='C-x'){pre='C-x';draw();return}
      if(k==='C-z'){pre='C-z';draw();return}
      if(P.has(MACKEY,pname(null,k))){var m0=MACKEY[pname(null,k)];run(function(){runMacro(MACROS[m0],arg)});return}
      if(k==='C-q'){quoteNext=function(c){selfInsert(c)};return}
      if(k==='TAB'){run(function(){selfInsert('\t')});return}
      if(k.length===1){run(function(){selfInsert(k)});return}
      if(!P.has(KEY,k))error('Unknown command: '+keyName(null,k));
      run(KEY[k]);
    }catch(e){
      if(!(e instanceof E))throw e;
      pre=null;arg=null;argNeg=false;digits=null;kp=null;help=null;isr=null;stopMacros();
      if(e.m!==null)mbSay(e.m);beep();if(!gone)draw();
    }
  }
  function stopMacros(){ /* an error or a command-quit ends a macro being learned or run */
    if(MAC.rec)stopLearning();
    if(MAC.run||MAC.ask){MAC.run=null;MAC.ask=null;MAC.broke=true}
  }
  function run(f){
    thisKill=false;thisGoal=false;keepArg=false;thisYank=false;
    try{f()}
    catch(e){if(!(e instanceof E)||e.m!==null)throw e;stopMacros();beep()} /* command-quit: it stops, with only the bell */
    finally{
      lastKill=thisKill;if(!thisGoal)goalCol=null;
      if(!keepArg){arg=null;argNeg=false;digits=null}
      WIN[sel].b=cur;lruTouch();
    }
    if(!gone)draw();
  }
  function breakKey(){ /* QUIT: the editor waits at a new command level; start comes back to it */
    S.level++;S.quit=true;pre=null;prompt=null;qr=null;
    PEND.push({lvl:S.level,go:function(){ED=API;mb=['',''];mbGone=-1;phys=null;model=null;remark('Restarting from QUIT...');show()}}); /* the screen was cleared at the QUIT */
    if(up&&!Sx){gone=true;var d=done;done=null;up.quitUnder();if(d)d();return} /* on the screen of the editor it was run from: that one stops too */
    leave(true);
  }
  function leave(suspend){
    gone=true;
    var d=done;done=null;
    if(up&&!suspend){ /* back to the editor it was run from, which finds the screen cleared */
      ED=up;
      if(Sx)up.adopt(Sx,d);else{up.back();if(d)d()}
      return;
    }
    if(Sx)Sx.close();
    if(!suspend)ED=null;
    if(d)d();
  }
  function show(){
    P.program(function(Scr,res){
      scr=Scr;Sx=Scr;done=res;gone=false;
      draw();
      return {feed:function(k){if(ED&&ED!==API)ED.key(k);else feed(k)},draw:function(){if(ED&&ED!==API)ED.redraw();else redraw()}}; /* the keys go to the editor in use */
    },{fit:[80,24]});
  }
  function openPaths(paths){
    if(paths.length){ /* a pathname on the command line: its buffer is the first, and there is no main */
      var m0=cur;
      try{findFile(paths[0]);if(cur!==m0&&!m0.mod&&!m0.path){B.splice(B.indexOf(m0),1);WIN[0].b=cur}}catch(e){if(!(e instanceof E))throw e;mbSay(e.m)}
    }
  }
  function redraw(){if(hold&&hold.q)live();else draw()} /* (a resize while a question is on the terminal) */
  function cleared(){phys=[];for(var i=0;i<ROWS;i++)phys.push('');if(!model)model=phys.slice()}
  var API={
    enter:function(paths){openPaths(paths);show()},
    nest:function(paths,fin){scr=up.screen();done=fin;gone=false;openPaths(paths);draw()}, /* on the screen of the editor it was run from */
    key:function(k){feed(k)},redraw:redraw,read:cmdRead,screen:function(){return scr},
    back:function(){cleared();wiped=true},
    adopt:function(X,d){scr=X;Sx=X;done=d;gone=false;hold=null;cleared();draw()}, /* the screen of the editor it ran, started again after a QUIT */
    quitUnder:function(){if(hold&&hold.restore)hold.restore();hold=null;gone=true;var d=done;done=null;if(Sx)Sx.close();if(d)d()}
  };
  return API;
}
});
