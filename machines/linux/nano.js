/* PHOSPHOR-9 terminal: machine "linux", GNU nano 8.4, Debian's small editor, as it looks on an 80-column VT220: its title bar,
   the text, the status line and the two lines of shortcuts. It types, moves (by character, word, line, page, to the first and last
   line, to a line and column), cuts, copies and pastes lines and marked regions, searches forward and back (case, regular
   expressions), replaces, justifies a paragraph or the file, undoes and redoes, inserts a file, writes out (append, prepend,
   DOS and Mac formats), counts, comments, and has its toggles (line numbers, constant position, help lines, hidden interface,
   auto indent, cut to end, tabs to spaces). Meta keys are Esc and then the key, as on a VT220, which has no Alt; Esc Esc and
   a key is the control key. trixie installs no spell program, so the spell checker fails to start, as there. Several files are
   several buffers (M-< and M-> go between them, ^R with M-F reads a file into a new one, ^X closes one); ^T runs a command with
   $SHELL -c and puts what it writes, errors too, in the buffer (| in front: the buffer or the marked text goes to it as its
   input, and its output takes their place): the screen is put away while the command runs, and comes back with the result.
   Written for this terminal; its screen texts and help are nano's (GNU GPL v3 or later).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var R='\u00052',B='\u0005z'; /* reverse video on, and off (the machine's .k2) */
var MAIN=[['^G','Help'],['^O','Write Out'],['^F','Where Is'],['^K','Cut'],['^T','Execute'],['^C','Location'],['^X','Exit'],['^R','Read File'],['^\\','Replace'],['^U','Paste'],['^J','Justify'],['^/','Go To Line']];
var WRITE=[['^G','Help'],['M-D','DOS Format'],['M-A','Append'],['M-B','Backup File'],['^C','Cancel'],['M-M','Mac Format'],['M-P','Prepend'],['^T','Browse']];
var FIND=[['^G','Help'],['M-C','Case Sens'],['M-B','Backwards'],['^P','Older'],['^T','Go To Line'],['^C','Cancel'],['M-R','Reg.exp.'],['^R','Replace'],['^N','Newer']];
var FINDR=[['^G','Help'],['M-C','Case Sens'],['M-B','Backwards'],['^P','Older'],['^C','Cancel'],['M-R','Reg.exp.'],['^R','No Replace'],['^N','Newer']];
var WITH=[['^G','Help'],['^P','Older'],['^C','Cancel'],['^N','Newer']];
var GOTO=[['^G','Help'],['^W','Begin of Paragr.'],['^Y','First Line'],['^T','Go To Text'],['^C','Cancel'],['^O','End of Paragraph'],['^V','Last Line']];
var INSERT=[['^G','Help'],['M-F','New Buffer'],['^X','Execute Command'],['^C','Cancel'],['M-N','No Conversion'],['^T','Browse']];
var EXEC=[['^G','Help'],['^P','Older'],['M-F','New Buffer'],['^S','Spell Check'],['^J','Full Justify'],['^V','Cut Till End'],['^C','Cancel'],['^N','Newer'],['M-\\','Pipe Text'],['^Y','Linter'],['^O','Formatter'],['^Z','Suspend']];
var HELPKEYS=[['^L','Refresh'],['^F','Where Is'],['M-B','Previous'],['^P','Prev Line'],['^Y','Prev Page'],['M-\\','First Line'],['^X','Close'],['^B','Where Was'],['M-F','Next'],['^N','Next Line'],['^V','Next Page'],['M-/','Last Line']];
var HELP=[" The nano editor is designed to emulate the functionality and ease-of-use"," of the UW Pico text editor.  There are four main sections of the editor."," The top line shows the program version, the current filename being"," edited, and whether or not the file has been modified.  Next is the main"," editor window showing the file being edited.  The status line is the"," third line from the bottom and shows important messages.  The bottom two"," lines show the most commonly used shortcuts in the editor.",""," Shortcuts are written as follows: Control-key sequences are notated with"," a '^' and can be entered either by using the Ctrl key or pressing the Esc"," key twice.  Meta-key sequences are notated with 'M-' and can be entered"," using either the Alt, Cmd, or Esc key, depending on your keyboard setup."," Also, pressing Esc twice and then typing a three-digit decimal number"," from 000 to 255 will enter the character with the corresponding value."," The following keystrokes are available in the main editor window."," Alternative keys are shown in parentheses:","","^G     (F1)      Display this help text","^X     (F2)      Close the current buffer / Exit from nano","^O     (F3)      Write the current buffer (or the marked region) to disk","^R     (Ins)     Insert another file into current buffer (or into new buffer)","","^F     (^W)      Search forward for a string or a regular expression","^\\     (M-R)     Replace a string or a regular expression","^K     (F9)      Cut current line (or marked region) and store it in cutbuffer","^U     (F10)     Paste the contents of cutbuffer at current cursor position","","^T               Execute a function or an external command","^J     (F4)      Justify the current paragraph","","^C     (F11)     Display the position of the cursor","^/     (M-G)     Go to line and column number","","M-U              Undo the last operation","M-E              Redo the last undone operation","","M-A    (^6)      Mark text starting from the cursor position","M-6    (M-^)     Copy current line (or marked region) and store it in cutbuffer","","M-]              Go to the matching bracket","","^B     (^Q)      Search backward for a string or a regular expression","M-B    (M-Q)     Search next occurrence backward","M-F    (M-W)     Search next occurrence forward","","Left             Go back one character","Right            Go forward one character","^Left  (M-Space) Go back one word","^Right (^Space)  Go forward one word","^A     (Home)    Go to beginning of current line","^E     (End)     Go to end of current line","","^P     (Up)      Go to previous line","^N     (Down)    Go to next line","M-Up   (M--)     Scroll up one line without moving the cursor textually","M-Down (M-+)     Scroll down one line without moving the cursor textually","","^Up    (M-7)     Go to previous block of text","^Down  (M-8)     Go to next block of text","M-(    (M-9)     Go to beginning of paragraph; then of previous paragraph","M-)    (M-0)     Go just beyond end of paragraph; then of next paragraph","","M-Home           Go to first row in the viewport","M-End            Go to last row in the viewport","","^Y     (PgUp)    Go one screenful up","^V     (PgDn)    Go one screenful down","M-\\    (^Home)   Go to the first line of the file","M-/    (^End)    Go to the last line of the file","","M-Left (M-,)     Switch to the previous file buffer","M-Right(M-.)     Switch to the next file buffer","","^I     (Tab)     Insert a tab at the cursor position (or indent marked lines)","^M     (Enter)   Insert a newline at the cursor position","","^H     (Bsp)     Delete the character to the left of the cursor","^D     (Del)     Delete the character under the cursor","","M-Bsp  (Sh-^Del) Delete backward from cursor to word start","^Del             Delete forward from cursor to next word start","M-T              Cut from the cursor position to the end of the file","","M-J              Justify the entire file","M-D              Count the number of lines, words, and characters","M-V              Insert the next keystroke verbatim","","M-}              Indent the current line (or marked lines)","M-{    (Sh-Tab)  Unindent the current line (or marked lines)","","M-3              Comment/uncomment the current line (or marked lines)","^]               Try and complete the current word","","M-:              Start/stop recording a macro","M-;              Run the last recorded macro","","M-Del            Throw away the current line (or marked region)","","M-Ins  (M-\")     Place or remove an anchor at the current line","M-PgUp           Jump backward to the nearest anchor","M-PgDn (M-')     Jump forward to the nearest anchor","","F12              Invoke the spell checker, if available","                 Invoke the linter, if available","                 Invoke a program to format/arrange/manipulate the buffer","","                 Suspend the editor (return to the shell)","^L               Refresh (redraw) the current screen","","                 Center the line where the cursor is","^L               Push the cursor line to the center, then top, then bottom","","^S               Save file without prompting","","M-Z              Hidden interface enable/disable","M-X              Help mode enable/disable","M-C              Constant cursor position display enable/disable","M-S              Soft wrapping of overlong lines enable/disable","M-N              Line numbering enable/disable","M-P              Whitespace display enable/disable","M-Y              Color syntax highlighting enable/disable","","M-H              Smart home key enable/disable","M-I              Auto indent enable/disable","M-K              Cut to end enable/disable","M-L              Hard wrapping of overlong lines enable/disable","M-O              Conversion of typed tabs to spaces enable/disable","M-M              Mouse support enable/disable"];
/* the toggles: Meta key, nano's name for it, on at the start (Debian's /etc/nanorc sets none of them) */
var TOGGLES={x:['Help mode',true],c:['Constant cursor position display',false],s:['Soft wrapping of overlong lines',false],n:['Line numbering',false],
  p:['Whitespace display',false],y:['Color syntax highlighting',true],h:['Smart home key',false],i:['Auto indent',false],k:['Cut to end',false],
  l:['Hard wrapping of overlong lines',false],o:['Conversion of typed tabs to spaces',false],m:['Mouse support',false],z:['Hidden interface',false]};
var FILL=72,TAB=8; /* fill: the terminal's width less eight, where justify breaks lines; tabsize */
function keys(K,cols){ /* the two shortcut lines: each key in reverse video, the items spread across the width, a label cut to fit (nano's bottombars) */
  var per=Math.ceil(K.length/2),w=Math.floor(cols/per),L=['',''];
  K.forEach(function(k,i){var row=i<per?0:1,j=row?i-per:i,last=j===per-1;L[row]+=R+k[0]+B+(last?' '+k[1]:(' '+k[1]).slice(0,w-k[0].length).padEnd(w-k[0].length))});
  return L;
}
function yesno(all){return [R+' Y'+B+' Yes'.padEnd(14)+(all?R+' A'+B+' All':''),R+' N'+B+' No'.padEnd(14)+R+'^C'+B+' Cancel']}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
P.command({names:['nano','rnano'],run:function(a,raw,w){
  var args=w.slice(1),file='',start=null,FILES=[];
  args.forEach(function(x){var m=/^\+(-?\d*)(?:,(-?\d+))?$/.exec(x);if(m){start=[m[1]?+m[1]:1,m[2]?+m[2]:1];return}if(x.charAt(0)!=='-'){FILES.push(x);if(!file)file=x}});
  var SES={keep:null,pend:null,got:null}; /* what lasts while the screen is put away for a command, and the command */
  function session(){
    P.program(make,{tty:'nano',fit:[80,24]}); /* the VT220 on the serial console: 80 columns by 24 lines */
    P.queue(function(){
      var q=SES.pend;if(!q)return;SES.pend=null;
      var tag='/tmp/.nano'+Math.floor(Math.random()*1e9),line=(P.env.SHELL||'/bin/sh').replace(/^.*\//,'')+' -c '+P.shQuote(q.cmd)+' > '+tag+' 2>&1',back=P.keep(),st0=P.statusNow(),st=0;
      if(q.input!==undefined){var I=q.input.split('\n');if(I[I.length-1]==='')I.pop();else I.open=true;P.writeFile(tag+'i',I,false);line+=' < '+tag+'i'}
      P.exec(line);
      P.queue(function(){st=P.statusNow()});
      P.queue(function(){
        back();P.status(st0);
        var n=P.find(tag),T=n?P.text(n):[];try{if(n)P.unlink(tag);if(q.input!==undefined)P.unlink(tag+'i')}catch(e){}
        SES.got={q:q,st:st,text:T.length?T.join('\n')+(T.open?'':'\n'):'',n:T.length};
        session();
      },true);
    });
  }
  session();
  function make(S0,done){
    var S=Object.create(S0,{cols:{get:function(){return Math.min(80,S0.cols)}},rows:{get:function(){return Math.min(24,S0.rows)}}}); /* the VT220's 80 by 24, whatever the glass fits around it */
    var over=false,L=[''],r=0,c=0,top=0,msg='',msgLeft=0,cut='',keepCut=false,mode='edit',ans='',ro=false,name=file,helpTop=0,fmt='';
    var mark=null,prompt=null,metaNext=0,verbatim=false,quitAfter=false;
    var T={};Object.keys(TOGGLES).forEach(function(k){T[k]=TOGGLES[k][1]});
    var opt={cs:false,back:false,re:false},hist={find:[],rep:[],exec:[]},lastFind='',lastRep='';
    var U=[],ui=0,savedAt=0,grp=null;
    var BUFS=[],BI=0,MORE=false; /* the buffers, the one shown, and whether there have been several */
    function snap(){return {L:L,r:r,c:c,top:top,name:name,file:file,fmt:fmt,ro:ro,U:U,ui:ui,savedAt:savedAt,grp:grp,mark:mark}}
    function put(b){L=b.L;r=b.r;c=b.c;top=b.top;name=b.name;file=b.file;fmt=b.fmt;ro=b.ro;U=b.U;ui=b.ui;savedAt=b.savedAt;grp=b.grp;mark=b.mark}
    function fresh(f){file=f||'';name=file;L=[''];r=0;c=0;top=0;fmt='';ro=false;U=[];ui=0;savedAt=0;grp=null;mark=null}
    function mention(){var n=L.length-(L[L.length-1]===''?1:0);say((name?name.replace(/^.*\//,''):'New Buffer')+' -- '+plural(n,'line')+(fmt?' ('+fmt+')':''))} /* mention_name_and_linecount */
    function switchBuf(d){
      if(BUFS.length<2){say('No more open file buffers');return}
      BUFS[BI]=snap();BI=(BI+d+BUFS.length)%BUFS.length;put(BUFS[BI]);mention();
    }
    function leave(){ /* ^X: the buffer closes; the next one is shown, or nano ends with the last */
      if(BUFS.length<2){quit();return}
      BUFS.splice(BI,1);BI=BI%BUFS.length;put(BUFS[BI]);mention();
    }
    function keepAll(){BUFS[BI]=snap();return {BUFS:BUFS,BI:BI,MORE:MORE,cut:cut,T:T,opt:opt,hist:hist,lastFind:lastFind,lastRep:lastRep}}
    function say(s){msg=s;msgLeft=20} /* a message stays for twenty keystrokes */
    function load(){
      if(!file){say('Welcome to nano.  For basic help, type Ctrl+G.');return}
      var n=P.unread(P.named(file));
      if(!n&&P.find(file,true))n={prot:true};
      if(n&&n.type==='d'){say('"'+file+'" is a directory');name='';return}
      if(n&&n.prot){say('Error reading '+file+': Permission denied');name='';return}
      if(!n){say('New File');return}
      L=P.text(n).slice();
      var cnt=L.length,open=L.open;
      if(cnt&&L.every(function(l,i){return /\r$/.test(l)||i===cnt-1&&open&&l===''})){L=L.map(function(l){return l.replace(/\r$/,'')});fmt='DOS'} /* a DOS file is converted as it is read */
      if(!open||!L.length)L.push(''); /* the last line ends with a newline: an empty one after it, where the cursor may go */
      delete L.open;
      ro=!P.mayWrite(n);
      say(ro?"File '"+file+"' is unwritable":'Read '+plural(cnt,'line')+(fmt?' (converted from DOS format)':''));
      if(start){gotoLine(start[0],start[1])}
    }
    /* ---- the screen ---- */
    function tTop(){return T.z?0:1}
    function H(){return S.rows-tTop()-(T.x?3:1)} /* rows for the text: less the title, the status line and the two of shortcuts */
    function margin(){if(!T.n)return 0;return Math.max(2,String(L.length).length)+1}
    function dw(s,upto){var x=0;for(var i=0;i<(upto===undefined?s.length:upto);i++)x+=s.charAt(i)==='\t'?TAB-x%TAB:1;return x} /* display width, tabs expanded */
    function expand(s){var o='';for(var i=0;i<s.length;i++){var ch=s.charAt(i);if(ch==='\t'){do o+=' ';while(o.length%TAB)}else o+=ch}return o}
    function pageStart(col,W){if(col+2<W||col===0)return 0;return W>8?col-6-(col-6)%(W-8):col-(W-2)} /* where a long line's shown part starts, the cursor being in it */
    function title(){
      var cap=name||'New Buffer',ul=MORE?'['+(BI+1)+'/'+BUFS.length+']':'GNU nano 8.4',off=ul.length+3+Math.floor((S.cols-ul.length-13-cap.length)/2),t='  '+ul; /* several buffers: which of how many, where the version was */
      t=t.padEnd(Math.max(t.length+1,off))+cap+(isMod()?' *':'');
      if(mark)t=t.padEnd(S.cols-6)+'M';
      return R+t.padEnd(S.cols)+B;
    }
    function where(){
      var all=L.reduce(function(n,t){return n+t.length+1},0)-1,ch=L.slice(0,r).reduce(function(n,t){return n+t.length+1},0)+c,lc=L.length,ll=L[r].length+1;
      return 'line '+String(r+1).padStart(String(lc).length)+'/'+lc+' ('+Math.round(100*(r+1)/lc)+'%), col '+String(c+1).padStart(String(ll).length)+'/'+ll+' ('+String(Math.round(100*(c+1)/ll)).padStart(3)+'%), char '+String(ch).padStart(String(all).length)+'/'+all+' ('+String(Math.round(100*ch/Math.max(1,all))).padStart(2)+'%)';
    }
    function status(){
      if(prompt)return R+(prompt.text()+ans).padEnd(S.cols)+B;
      if(T.z)return null;
      var m=msg||(T.c&&mode==='edit'?where():'');
      if(!m)return '';
      m='[ '+m+' ]';return ' '.repeat(Math.max(0,Math.floor((S.cols-m.length)/2)))+R+m+B;
    }
    function row(i,hl){ /* line i as it shows: tabs expanded, cut to the width with > (and < when scrolled), a match in reverse video */
      var mg=margin(),W=S.cols-mg,t=L[i];
      if(t===undefined)return '';
      var num=mg?String(i+1).padStart(mg-1)+' ':'',s=expand(t),st=i===r?pageStart(dw(t,c),W):0;
      var vis=s.slice(st),cutR=vis.length>W;
      if(cutR)vis=vis.slice(0,W-1);
      if(hl&&hl.r===i){var a=dw(t,hl.c)-st,b=dw(t,hl.c+hl.len)-st;a=Math.max(0,a);b=Math.min(vis.length,b);if(b>a)vis=vis.slice(0,a)+R+vis.slice(a,b)+B+vis.slice(b)}
      if(st>0)vis='<'+vis.slice(1);
      return num+vis+(cutR?'>':'');
    }
    function draw(hl){
      if(mode==='help'){
        var V=['  '.padEnd(Math.floor((S.cols-19)/2))+'Main nano help text'].concat(['',''].concat(HELP).slice(helpTop+1,helpTop+1+S.rows-4));
        while(V.length<S.rows-3)V.push('');
        V.push('');V=V.concat(keys(HELPKEYS,S.cols));
        V[0]=R+V[0].padEnd(S.cols)+B;
        S.draw(V,-1,0);return;
      }
      var h=H();
      if(r<top)top=r;if(r>=top+h)top=r-h+1;
      var V2=T.z?[]:[title()];
      for(var i=0;i<h;i++)V2.push(row(top+i,hl));
      var st=status();
      if(st!==null&&!(T.z&&!prompt))V2.push(st);else if(T.z)V2.push('');
      var bar=prompt?prompt.bar:MAIN;
      if(prompt&&prompt.yes)V2=V2.concat(yesno(prompt.all));
      else if(T.x||prompt)V2=V2.concat(keys(bar,S.cols));
      var cr,cc;
      if(prompt){cr=V2.length-3;cc=Math.min(S.cols-1,prompt.text().length+ans.length)}
      else{var W=S.cols-margin(),d=dw(L[r],c);cr=r-top+tTop();cc=margin()+d-pageStart(d,W);cc=Math.min(cc,S.cols-1)}
      S.draw(V2,cr,cc);
    }
    function quit(){over=true;S.close();done()}
    /* ---- undo: each change keeps the text and the cursor as they were before it and after it ---- */
    function isMod(){return ui!==savedAt}
    function begin(kind,merge){
      if(merge&&grp===kind&&ui===U.length&&ui>0&&U[ui-1].kind===kind)return;
      if(savedAt>ui)savedAt=-1; /* the saved state can no longer be come back to */
      U.length=ui;U.push({kind:kind,L:L.slice(),r:r,c:c,after:null});ui++;grp=merge?kind:null;
    }
    function end(){U[ui-1].after={L:L.slice(),r:r,c:c}}
    function change(kind,merge,fn){begin(kind,merge);fn();end();keepCut=false;if(!merge)grp=null}
    function undo(){
      if(!ui){say('Nothing to undo');return}
      var e=U[--ui];L=e.L.slice();r=e.r;c=e.c;mark=null;grp=null;say('Undid '+e.kind);
    }
    function redo(){
      if(ui>=U.length){say('Nothing to redo');return}
      var e=U[ui++];L=e.after.L.slice();r=e.after.r;c=e.after.c;mark=null;grp=null;say('Redid '+e.kind);
    }
    /* ---- text ---- */
    function textOf(a,b){ /* from a to b, [row, col] each, as one string */
      if(a[0]===b[0])return L[a[0]].slice(a[1],b[1]);
      var s=L[a[0]].slice(a[1]);for(var i=a[0]+1;i<b[0];i++)s+='\n'+L[i];return s+'\n'+L[b[0]].slice(0,b[1]);
    }
    function remove(a,b){L.splice(a[0],b[0]-a[0]+1,L[a[0]].slice(0,a[1])+L[b[0]].slice(b[1]));r=a[0];c=a[1]}
    function insert(s){var p=s.split('\n'),line=L[r],head=line.slice(0,c),tail=line.slice(c);p[0]=head+p[0];var last=p.length-1;c=p[last].length;p[last]+=tail;L.splice.apply(L,[r,1].concat(p));r+=last}
    function region(){var a=[mark.r,mark.c],b=[r,c];if(a[0]>b[0]||a[0]===b[0]&&a[1]>b[1]){var t=a;a=b;b=t}return [a,b]}
    function cutLine(copy){
      if(mark){var g=region(),s=textOf(g[0],g[1]);cut=keepCut?cut+s:s;if(copy){mark=null;return}remove(g[0],g[1]);mark=null;return}
      if(!keepCut)cut='';
      if(T.k){var t=L[r].slice(c);if(!t&&r<L.length-1){cut+='\n';if(!copy){L[r]+=L[r+1];L.splice(r+1,1)}}else{cut+=t;if(!copy)L[r]=L[r].slice(0,c)}return}
      if(r===L.length-1){cut+=L[r];if(!copy){L[r]='';c=0}return} /* the last line, without a newline after it */
      cut+=L[r]+'\n';
      if(copy){r++;c=Math.min(c,L[r].length);return}
      L.splice(r,1);c=0;
    }
    /* ---- search ---- */
    function matcher(s){
      var re;try{re=new RegExp(opt.re?s.replace(/\\</g,'\\b').replace(/\\>/g,'\\b'):esc(s),'g'+(opt.cs?'':'i'))}catch(e){return null}
      return re;
    }
    function allMatches(re,from,to){ /* every match in rows from..to: [row, col, length] */
      var M=[];for(var i=from;i<=to;i++){re.lastIndex=0;var m;while((m=re.exec(L[i]))){M.push([i,m.index,m[0].length,m]);if(!m[0].length){if(re.lastIndex>=L[i].length)break;re.lastIndex++}}}
      return M;
    }
    function findNext(s,back,quiet){ /* the next match from the cursor (back: before it), going round the end; null if none */
      var re=matcher(s);
      if(!re){say('Bad regex "'+s+'": Unmatched ( or \\(');return null}
      var M=allMatches(re,0,L.length-1),f=null,wrapped=false,k;
      if(!back){for(k=0;k<M.length;k++)if(M[k][0]>r||M[k][0]===r&&M[k][1]>c){f=M[k];break}if(!f&&M.length){f=M[0];wrapped=true}}
      else{for(k=M.length-1;k>=0;k--)if(M[k][0]<r||M[k][0]===r&&M[k][1]<c){f=M[k];break}if(!f&&M.length){f=M[M.length-1];wrapped=true}}
      if(!f){if(!quiet)say('"'+s+'" not found');return null}
      if(!quiet){if(wrapped&&f[0]===r&&f[1]===c)say('This is the only occurrence');else if(wrapped)say('Search Wrapped')}
      return f;
    }
    function search(s,back){var f=findNext(s,back);if(f){r=f[0];c=f[1]}}
    function flags(){return (opt.cs?' [Case Sensitive]':'')+(opt.re?' [Regexp]':'')+(opt.back?' [Backwards]':'')}
    function short(s){return s.length>S.cols/3?s.slice(0,Math.floor(S.cols/3))+'...':s} /* a long last search shows cut */
    /* ---- replace: each match from the cursor on asks, until the cursor's place comes round again ---- */
    var RP=null;
    function replaceStart(s,w2){
      var re=matcher(s),M=re?allMatches(re,0,L.length-1):[];
      if(!re){say('Bad regex "'+s+'": Unmatched ( or \\(');return}
      var lim=mark?region():null;
      if(lim)M=M.filter(function(m){return (m[0]>lim[0][0]||m[0]===lim[0][0]&&m[1]>=lim[0][1])&&(m[0]<lim[1][0]||m[0]===lim[1][0]&&m[1]+m[2]<=lim[1][1])});
      var after=M.filter(function(m){return m[0]>r||m[0]===r&&m[1]>=c}),before=M.filter(function(m){return m[0]<r||m[0]===r&&m[1]<c});
      if(!M.length){say('"'+s+'" not found');return}
      RP={s:s,w:w2,re:re,n:0,r0:r,c0:c,queue:after.concat(before).map(function(m){return [m[0],m[1]]}),all:false,lim:lim,wasMark:mark};
      mark=null;replaceNext();
    }
    function repText(m){return opt.re?w2re(RP.w,m):RP.w}
    function w2re(w2,m){return w2.replace(/\\(\d)|\\(.)|&/g,function(x,d,o){return d!==undefined?(m[+d]||''):o!==undefined?o:m[0]})}
    function replaceNext(){
      while(RP.queue.length){
        var q=RP.queue[0];
        var re=new RegExp(RP.re.source,RP.re.flags.replace('g','')+'y');re.lastIndex=q[1];var m=re.exec(L[q[0]]);
        if(!m){RP.queue.shift();continue}
        r=q[0];c=q[1];RP.cur=m;
        if(RP.all){doReplace();continue}
        prompt={text:function(){return 'Replace this instance?'},yes:true,all:true,bar:[]};ans='';
        return;
      }
      prompt=null;mode='edit';
      r=Math.min(RP.r0,L.length-1);c=Math.min(RP.c0,L[r].length);
      say('Replaced '+plural(RP.n,'occurrence'));
      RP=null;
    }
    function doReplace(){
      var m=RP.cur,q=RP.queue.shift(),rep=repText(m),d=rep.length-m[0].length;
      change('replacement',false,function(){L[q[0]]=L[q[0]].slice(0,q[1])+rep+L[q[0]].slice(q[1]+m[0].length)});
      RP.queue.forEach(function(x){if(x[0]===q[0]&&x[1]>q[1])x[1]+=d});
      if(q[0]===RP.r0&&RP.c0>q[1])RP.c0+=d;
      RP.n++;
    }
    /* ---- justify ---- */
    function paraAt(i){ /* the paragraph at row i, or the next one after it: [first, last], or null */
      while(i<L.length&&!L[i].trim())i++;
      if(i>=L.length)return null;
      var a=i;while(a>0&&L[a-1].trim())a--;
      var b=i;while(b<L.length-1&&L[b+1].trim())b++;
      return [a,b];
    }
    function fill(a,b){ /* the lines a..b refilled: words joined with one space (two after a sentence's end where there were two), broken at FILL */
      var ind=(/^\s*/.exec(L[a])[0]),ind2=a<b?(/^\s*/.exec(L[a+1])[0]):ind,text=L.slice(a,b+1).map(function(l){return l.trim()}).join(' ');
      var words=[],re=/(\S+)(\s*)/g,m;
      while((m=re.exec(text)))words.push([m[1],/[.!?]$/.test(m[1])&&m[2].length>=2?'  ':' ']);
      var out=[],cur=ind,first=true;
      words.forEach(function(wd,k){
        var sep=first?'':words[k-1][1];
        if(!first&&dw(cur+sep+wd[0])>FILL){out.push(cur);cur=ind2+wd[0];return}
        cur+=sep+wd[0];first=false;
      });
      out.push(cur);
      L.splice.apply(L,[a,b-a+1].concat(out));
      return a+out.length;
    }
    function justify(){
      var p=paraAt(r);
      if(!p){r=L.length-1;c=L[r].length;return}
      change('justification',false,function(){var n=fill(p[0],p[1]);r=Math.min(n,L.length-1);c=0});
      say('Justified paragraph');
    }
    function justifyAll(){
      var r0=r;
      change('justification',false,function(){var i=0,p;while((p=paraAt(i)))i=fill(p[0],p[1]);r=Math.min(r0,L.length-1);c=0});
      say('Justified file');
    }
    /* ---- moving ---- */
    function isW(ch){return /[A-Za-z0-9_À-￿]/.test(ch)}
    function nextWord(){
      var seen=false;
      for(;;){
        var line=L[r];
        if(c<line.length&&isW(line.charAt(c))){if(seen)return;c++;continue}
        seen=true;
        if(c<line.length){c++;continue}
        if(r>=L.length-1)return;
        r++;c=0;if(L[r].length&&isW(L[r].charAt(0)))return;
      }
    }
    function prevWord(){
      for(;;){if(c===0){if(r===0)return;r--;c=L[r].length;continue}if(isW(L[r].charAt(c-1)))break;c--}
      while(c>0&&isW(L[r].charAt(c-1)))c--;
    }
    function gotoLine(n,col){
      if(n<0)n=L.length+n+1;if(n<1)n=1;
      r=Math.min(n,L.length)-1;
      if(col<0)col=L[r].length+col+2;
      c=Math.max(0,Math.min((col||1)-1,L[r].length));
      top=Math.max(0,r-Math.floor(H()/2)); /* the line goes to the middle of the screen */
    }
    function bracket(){
      var P1='(<[{)>]}',ch=L[r].charAt(c),k=P1.indexOf(ch);
      if(k<0){say('Not a bracket');return}
      var open=k<4,mate=P1.charAt(open?k+4:k-4),depth=0,i=r,j=c;
      for(;;){
        if(open){j++;while(j>=L[i].length){i++;j=0;if(i>=L.length){say('No matching bracket');return}if(L[i].length)break}}
        else{j--;while(j<0){i--;if(i<0){say('No matching bracket');return}j=L[i].length-1}}
        var x=L[i].charAt(j);
        if(x===ch)depth++;else if(x===mate){if(!depth){r=i;c=j;return}depth--}
      }
    }
    function count(){
      var t=L.join('\n'),n=L.length-(L[L.length-1]===''?1:0),wds=(t.match(/\S+/g)||[]).length,ch=t.length+(L[L.length-1]===''?0:0);
      say(plural(n,'line')+',  '+plural(wds,'word')+',  '+plural(ch,'character'));
    }
    /* ---- writing ---- */
    var W={app:'',dos:false,mac:false,backup:false};
    function writeText(){var t=W.app||'Write',sel=mark?' Selection':'';return (W.app?t+sel+' to File':'Write'+sel+' to File')+(W.dos?' [DOS Format]':W.mac?' [Mac Format]':'')+(W.backup?' [Backup]':'')+': '}
    function askWrite(exiting){W={app:'',dos:fmt==='DOS',mac:false,backup:false};quitAfter=!!exiting;ans=mark?'':name;prompt={text:writeText,bar:WRITE,kind:'write'}}
    function write(to){
      if(!to){say('Cancelled');return false}
      var out=mark?textOf(region()[0],region()[1]).split('\n'):L.slice();
      if(!mark&&out.length>1&&out[out.length-1]==='')out.pop();
      else if(mark){if(out[out.length-1]==='')out.pop();else out.open=true}
      if(W.dos)out=out.map(function(l){return l+'\r'});
      if(W.mac)out=[out.join('\r')+(out.open?'':'\r')],out.open=true;
      var n=out.length;
      if(W.app==='Prepend'){var ex=P.find(to);if(ex&&ex.type==='f'){var old=P.text(ex);out=out.concat(old);out.open=old.open}}
      if(!P.writeFile(to,out,W.app==='Append')){say('Error writing '+to+': Permission denied');return false}
      if(!mark){name=file=to;savedAt=ui;ro=false}else mark=null;
      say('Wrote '+plural(n,'line'));
      return true;
    }
    function readIn(f){
      if(!f){say('Cancelled');return}
      var n=P.unread(P.named(f));
      if(!n&&P.find(f,true))n={prot:true};
      if(!n){say('File "'+f+'" not found');return}
      if(n.type==='d'){say('"'+f+'" is a directory');return}
      if(n.prot){say('Error reading '+f+': Permission denied');return}
      var T2=P.text(n),cnt=T2.length,s=T2.join('\n')+(T2.open||!cnt?'':'\n');
      change('insertion',false,function(){insert(s)});
      say('Read '+plural(cnt,'line'));
    }
    /* ---- the prompts ---- */
    function ask(kind){
      ans='';
      if(kind==='find')prompt={kind:kind,bar:FIND,text:function(){return 'Search'+flags()+(lastFind?' ['+short(lastFind)+']':'')+': '}};
      else if(kind==='rfind')prompt={kind:kind,bar:FINDR,text:function(){return 'Search (to replace)'+(mark?' in selection':'')+flags()+(lastFind?' ['+short(lastFind)+']':'')+': '}};
      else if(kind==='with')prompt={kind:kind,bar:WITH,text:function(){return 'Replace with: '}};
      else if(kind==='goto')prompt={kind:kind,bar:GOTO,text:function(){return 'Enter line number, column number: '}};
      else if(kind==='insert')prompt={kind:kind,bar:INSERT,text:function(){return (this.mb?'File to read into new buffer':'File to insert')+' [from ./]: '}};
      else if(kind==='exec')prompt={kind:kind,bar:EXEC,text:function(){return this.mb?'Command to execute in new buffer: ':'Command to execute: '}};
      prompt.h=kind==='find'||kind==='rfind'?hist.find:kind==='with'?hist.rep:kind==='exec'?hist.exec:null;prompt.hi=prompt.h?prompt.h.length:0;
    }
    function remember(h,s){if(!h||!s)return;var i=h.indexOf(s);if(i>=0)h.splice(i,1);h.push(s)}
    function promptKey(k){
      var p=prompt;
      if(p.yes&&p.kind!=='save'){ /* Replace this instance? */
        if(/^[yY]$/.test(k)){doReplace();replaceNext()}
        else if(/^[nN]$/.test(k)){RP.queue.shift();replaceNext()}
        else if(/^[aA]$/.test(k)){RP.all=true;doReplace();replaceNext()}
        else if(k==='C-c'){RP.queue=[];replaceNext()}
        return;
      }
      if(p.kind==='save'){
        if(/^[yY]$/.test(k)){askWrite(true);return}
        if(/^[nN]$/.test(k)){prompt=null;leave();return}
        if(k==='C-c'){prompt=null;say('Cancelled')}
        return;
      }
      if(k==='C-c'){prompt=null;RP=null;say('Cancelled');return}
      if(k==='C-p'||k==='ArrowUp'){if(p.h&&p.hi>0)ans=p.h[--p.hi];return}
      if(k==='C-n'||k==='ArrowDown'){if(p.h&&p.hi<p.h.length){p.hi++;ans=p.hi<p.h.length?p.h[p.hi]:''}return}
      if(k==='Backspace'||k==='C-h'){ans=ans.slice(0,-1);return}
      if(k==='C-u'&&p.kind!=='write'){return}
      if(p.kind==='find'||p.kind==='rfind'){
        if(k==='M-c'){opt.cs=!opt.cs;return}if(k==='M-b'){opt.back=!opt.back;return}if(k==='M-r'){opt.re=!opt.re;return}
        if(k==='C-r'&&p.kind==='find'){var a0=ans;ask('rfind');ans=a0;return}
        if(k==='C-r'&&p.kind==='rfind'){var a1=ans;ask('find');ans=a1;return}
        if(k==='C-t'&&p.kind==='find'){ask('goto');return}
      }
      if(p.kind==='goto'){
        if(k==='C-y'){prompt=null;r=0;c=0;return}
        if(k==='C-v'){prompt=null;r=L.length-1;c=0;return}
        if(k==='C-t'){ask('find');return}
        if(k==='C-w'){prompt=null;var q=paraAt(Math.max(0,r-1));if(q){r=q[0];c=0}return}
        if(k==='C-o'){prompt=null;var q2=paraAt(r);if(q2){r=Math.min(q2[1]+1,L.length-1);c=0}return}
      }
      if(p.kind==='write'){
        if(k==='M-d'){W.dos=!W.dos;W.mac=false;return}if(k==='M-m'){W.mac=!W.mac;W.dos=false;return}
        if(k==='M-a'){W.app=W.app==='Append'?'':'Append';return}if(k==='M-p'){W.app=W.app==='Prepend'?'':'Prepend';return}
        if(k==='M-b'){W.backup=!W.backup;return}
      }
      if((p.kind==='insert'||p.kind==='exec')&&k==='M-f'){p.mb=!p.mb;return} /* New Buffer */
      if(p.kind==='insert'&&k==='C-x'){var mb0=p.mb,a2=ans;ask('exec');prompt.mb=mb0;ans=a2;return}
      if(p.kind==='exec'&&k==='M-\\'){ans=ans.charAt(0)==='|'?ans.slice(1):'|'+ans;return} /* Pipe Text */
      if(p.kind==='exec'){
        if(k==='C-s'){prompt=null;say('Error invoking "spell"');return} /* no spell program on this machine */
        if(k==='C-y'){prompt=null;say('No linter is defined for this type of file');return}
        if(k==='C-o'){prompt=null;say('No formatter is defined for this type of file');return}
        if(k==='C-j'){prompt=null;justifyAll();return}
        if(k==='C-v'){prompt=null;if(r===L.length-1&&c===L[r].length)return;change('cut',false,function(){var s=textOf([r,c],[L.length-1,L[L.length-1].length]);cut=s;remove([r,c],[L.length-1,L[L.length-1].length])});return}
        if(k==='C-z'){prompt=null;return}
      }
      if(k==='Enter'||k==='C-m'){
        var s=ans;prompt=null;
        if(p.kind==='find'){s=s||lastFind;if(!s){say('Cancelled');return}lastFind=s;remember(hist.find,s);search(s,opt.back);return}
        if(p.kind==='rfind'){s=s||lastFind;if(!s){say('Cancelled');return}lastFind=s;remember(hist.find,s);ask('with');return}
        if(p.kind==='with'){remember(hist.rep,s);lastRep=s;replaceStart(lastFind,s);return}
        if(p.kind==='goto'){
          var m=/^\s*(-?\d*)\s*(?:,\s*(-?\d+))?\s*$/.exec(s);
          if(!s.trim()){say('Cancelled');return}
          if(!m||m[1]===''&&m[2]===undefined){say('Invalid line or column number');return}
          gotoLine(m[1]===''?r+1:+m[1],m[2]===undefined?1:+m[2]);return;
        }
        if(p.kind==='write'){var ok=write(s);if(ok&&quitAfter)leave();return}
        if(p.kind==='insert'){
          if(p.mb){BUFS[BI]=snap();BUFS.splice(BI+1,0,null);BI++;MORE=true;fresh(s);if(s){var keepStart=start;start=null;load();start=keepStart}else mention();BUFS[BI]=snap();return}
          readIn(s);return;
        }
        if(p.kind==='exec'){
          if(!s){if(p.mb){BUFS[BI]=snap();BUFS.splice(BI+1,0,null);BI++;MORE=true;fresh('');BUFS[BI]=snap();mention();return}say('Cancelled');return}
          remember(hist.exec,s);
          var pipe=s.charAt(0)==='|',q={cmd:pipe?s.slice(1):s,mb:!!p.mb,pipe:pipe};
          if(pipe)q.input=mark?textOf(region()[0],region()[1]):L.join('\n');
          SES.pend=q;SES.keep=keepAll();over=true;S.close();done(); /* the screen goes while the command runs (see the head of this file) */
          return;
        }
        return;
      }
      if(k==='Tab'){ans+='\t';return}
      if(k.length===1)ans+=k;
    }
    /* ---- the keys of the editing window ---- */
    function key(k){
      if(mode==='help'){
        var mx=Math.max(0,HELP.length-2);
        if(k==='C-x'||k==='C-c'||k==='C-g'){mode='edit';return}
        if(k==='ArrowDown'||k==='C-n')helpTop=Math.min(mx,helpTop+1);
        else if(k==='ArrowUp'||k==='C-p')helpTop=Math.max(0,helpTop-1);
        else if(k==='C-v'||k==='PageDown'||k===' ')helpTop=Math.min(mx,helpTop+S.rows-6);
        else if(k==='C-y'||k==='PageUp'||k==='-')helpTop=Math.max(0,helpTop-(S.rows-6));
        else if(k==='M-\\')helpTop=0;else if(k==='M-/')helpTop=mx;
        return;
      }
      if(msgLeft>0&&--msgLeft===0)msg=''; /* the message goes after twenty keys */
      if(prompt){promptKey(k);return}
      if(verbatim){verbatim=false;if(k.length===1||k==='Tab'||/^C-[a-z]$/.test(k)){var ch=k==='Tab'?'\t':k.length===1?k:String.fromCharCode(k.charCodeAt(2)-96);typed(ch)}return}
      if(k.length===1&&k>=' '){typed(k);return}
      var g0=grp;grp=null;
      var line=L[r],wasCut=keepCut;keepCut=false;
      switch(k){
        case 'ArrowLeft':case 'C-b':if(c>0)c--;else if(r>0){r--;c=L[r].length}return;
        case 'ArrowRight':case 'C-f':if(c<line.length)c++;else if(r<L.length-1){r++;c=0}return;
        case 'ArrowUp':case 'C-p':if(r>0){r--;c=Math.min(c,L[r].length)}return;
        case 'ArrowDown':case 'C-n':if(r<L.length-1){r++;c=Math.min(c,L[r].length)}return;
        case 'Home':case 'C-a':c=0;return;
        case 'End':case 'C-e':c=line.length;return;
        case 'PageUp':case 'C-y':r=Math.max(0,r-H()+2);top=Math.max(0,top-H()+2);c=Math.min(c,L[r].length);return;
        case 'PageDown':case 'C-v':r=Math.min(L.length-1,r+H()-2);top=Math.min(Math.max(0,L.length-1),top+H()-2);c=Math.min(c,L[r].length);return;
        case 'C- ':nextWord();return;
        case 'M- ':prevWord();return;
        case 'M-\\':r=0;c=0;return;
        case 'M-/':r=L.length-1;c=L[r].length;return;
        case 'M-]':bracket();return;
        case 'Enter':case 'C-m':
          change('line break',false,function(){var ind=T.i?/^[ \t]*/.exec(line.slice(0,c))[0]:'';L.splice(r,1,line.slice(0,c),ind+line.slice(c));r++;c=ind.length});return;
        case 'Backspace':case 'C-h':
          grp=g0;
          if(c>0)change('deletion',true,function(){L[r]=line.slice(0,c-1)+line.slice(c);c--});
          else if(r>0)change('line join',false,function(){c=L[r-1].length;L[r-1]+=line;L.splice(r,1);r--});
          return;
        case 'Delete':case 'C-d':
          grp=g0;
          if(c<line.length)change('deletion',true,function(){L[r]=line.slice(0,c)+line.slice(c+1)});
          else if(r<L.length-1)change('line join',false,function(){L[r]+=L[r+1];L.splice(r+1,1)});
          return;
        case 'Tab':case 'C-i':
          if(mark){indent(1);return}
          typed(T.o?' '.repeat(TAB-dw(line,c)%TAB):'\t');return;
        case 'C-k':
          if(!mark&&!T.k&&r===L.length-1&&!line){keepCut=wasCut;return} /* nothing to cut at the end */
          keepCut=wasCut;begin('cut',false);cutLine(false);end();keepCut=true;grp=null;return;
        case 'M-6':case 'M-^':
          keepCut=wasCut;cutLine(true);keepCut=true;return;
        case 'M-t':
          if(r===L.length-1&&c===line.length)return;
          change('cut',false,function(){var e=[L.length-1,L[L.length-1].length];cut=textOf([r,c],e);remove([r,c],e)});mark=null;return;
        case 'C-u':
          if(!cut){say('Cutbuffer is empty');return}
          change('paste',false,function(){insert(cut)});return;
        case 'M-a':case 'C-6':
          if(mark){mark=null;say('Mark Unset')}else{mark={r:r,c:c};say('Mark Set')}return;
        case 'M-<':case 'M-,':switchBuf(-1);return;
        case 'M->':case 'M-.':switchBuf(1);return;
        case 'M-u':undo();return;
        case 'M-e':redo();return;
        case 'C-o':askWrite(false);return;
        case 'C-s':if(name){W={app:'',dos:fmt==='DOS',mac:false,backup:false};write(name)}else askWrite(false);return;
        case 'C-r':ask('insert');return;
        case 'C-w':case 'C-f':case 'F6':ask('find');opt.back=false;return;
        case 'C-q':ask('find');opt.back=true;return;
        case 'M-w':case 'M-f':if(!lastFind){say('No current search pattern');return}search(lastFind,false);return;
        case 'M-q':case 'M-b':if(!lastFind){say('No current search pattern');return}search(lastFind,true);return;
        case 'C-\\':case 'M-r':ask('rfind');return;
        case 'C-/':case 'C-_':case 'M-g':ask('goto');return;
        case 'C-t':ask('exec');return;
        case 'C-j':justify();return;
        case 'M-j':justifyAll();return;
        case 'M-d':count();return;
        case 'M-v':verbatim=true;return;
        case 'M-3':comment();return;
        case 'M-}':indent(1);return;
        case 'M-{':indent(-1);return;
        case 'C-g':mode='help';helpTop=0;return;
        case 'C-c':say(where());return;
        case 'C-x':
          if(!isMod()){leave();return}
          prompt={kind:'save',yes:true,all:false,text:function(){return 'Save modified buffer? '}};ans='';return;
        case 'C-l':return;
      }
      var tg=/^M-([a-z])$/.exec(k);
      if(tg&&TOGGLES[tg[1]]){T[tg[1]]=!T[tg[1]];say(TOGGLES[tg[1]][0]+' '+(T[tg[1]]?'enabled':'disabled'));if(tg[1]==='c'&&T.c)msg='';return}
      if(/^(C-|M-)/.test(k))say('Unknown sequence');
    }
    function typed(ch){
      keepCut=false;
      change('addition',true,function(){var line=L[r];L[r]=line.slice(0,c)+ch+line.slice(c);c+=ch.length});
    }
    function linesOf(){if(!mark)return [r,r];var g=region();return [g[0][0],g[1][1]===0&&g[1][0]>g[0][0]?g[1][0]-1:g[1][0]]}
    function comment(){ /* no syntax for this file: # is the comment */
      var g=linesOf(),all=true;for(var i=g[0];i<=g[1];i++)if(L[i].trim()&&!/^#/.test(L[i]))all=false;
      change('comment',false,function(){for(var i=g[0];i<=g[1];i++){if(all)L[i]=L[i].replace(/^#/,'');else if(L[i].trim()||g[0]===g[1])L[i]='#'+L[i]}c=Math.max(0,Math.min(L[r].length,c+(r>=g[0]&&r<=g[1]?(all?-1:1):0)))});
    }
    function indent(d){
      var g=linesOf();
      change(d>0?'indent':'unindent',false,function(){for(var i=g[0];i<=g[1];i++){if(d>0){if(L[i])L[i]='\t'+L[i]}else L[i]=L[i].replace(/^(\t| {1,8})/,'')}c=Math.min(c,L[r].length)});
    }
    /* the VT220 has no Alt key: Esc and then a key is that key with Meta, Esc Esc and a key the control key */
    function feed(k){
      if(metaNext){
        var n=metaNext;metaNext=0;
        if(k==='Escape'){if(n===1){metaNext=2;return}return}
        if(n===2){if(/^[a-zA-Z]$/.test(k))k='C-'+k.toLowerCase();else if(k===' ')k='C- ';else if(k==='/')k='C-/';else if(k==='\\')k='C-\\';}
        else if(k.length===1)k='M-'+(/[A-Z]/.test(k)?k.toLowerCase():k);
        else if(k==='ArrowUp'||k==='ArrowDown'||k==='ArrowLeft'||k==='ArrowRight')k='M-'+k;
      }
      else if(k==='Escape'&&!verbatim){metaNext=1;return}
      key(k);
    }
    if(SES.keep){ /* back from a command: everything as it was, and what the command wrote */
      var K=SES.keep;SES.keep=null;BUFS=K.BUFS;BI=K.BI;MORE=K.MORE;cut=K.cut;T=K.T;opt=K.opt;hist=K.hist;lastFind=K.lastFind;lastRep=K.lastRep;put(BUFS[BI]);
      var g=SES.got;SES.got=null;
      if(g)ran(g);
    }else{
      if(FILES.length>1){FILES.forEach(function(f,i){fresh(f);load();if(i===0)start=null;BUFS.push(snap())});BI=0;put(BUFS[0]);MORE=true;mention()}
      else{load();BUFS=[snap()]}
    }
    function ran(g){ /* execute_command's end: the output read in (into a new buffer, in place of what was piped, or at the cursor); a failure undone, with what the shell said */
      var q=g.q,uiWas;
      if(q.mb){BUFS[BI]=snap();BUFS.splice(BI+1,0,null);BI++;MORE=true;fresh('');}
      uiWas=ui;
      if(q.pipe&&!q.mb){change('filtering',false,function(){if(mark){var gr=region();remove(gr[0],gr[1]);mark=null}else{L=[''];r=0;c=0}insert(g.text)})}
      else change('insertion',false,function(){insert(g.text)});
      if(q.mb){r=0;c=0;top=0;savedAt=-1;BUFS[BI]=snap()}
      if(g.st){
        var prev=r>0?L[r-1]:'',at=prev.indexOf(': ');
        if(ui>uiWas){undo();U.length=ui}
        say('Error: '+(r>=0&&at>=0?prev.slice(at+2):'---'));return;
      }
      say('Read '+plural(g.n,'line'));
    }
    draw();
    return {feed:function(k){feed(k);if(over)return;var hl=prompt&&prompt.yes&&RP&&RP.cur?{r:r,c:c,len:RP.cur[0].length}:null;draw(hl)},draw:function(){draw()},resize:function(){draw()}};
  }
}});
})(window.Phosphor);
