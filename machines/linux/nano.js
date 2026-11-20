/* PHOSPHOR-9 terminal: machine "linux", GNU nano 8.4, Debian's small editor, as it looks on an 80-column terminal: its title bar,
   the text, the status line and the two lines of shortcuts, with the commands most used (typing, moving, ^K cut and ^U paste,
   ^O write out, ^W where is, ^C location, ^G help, ^X exit). Written for this terminal; its screen texts and help are nano's
   (GNU GPL v3 or later). Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var R='\u00052',B='\u0005z'; /* reverse video on, and off (the machine's .k2) */
var MAIN=[['^G','Help'],['^O','Write Out'],['^F','Where Is'],['^K','Cut'],['^T','Execute'],['^C','Location'],['^X','Exit'],['^R','Read File'],['^\\','Replace'],['^U','Paste'],['^J','Justify'],['^/','Go To Line']];
var WRITE=[['^G','Help'],['M-D','DOS Format'],['M-A','Append'],['M-B','Backup File'],['^C','Cancel'],['M-M','Mac Format'],['M-P','Prepend'],['^T','Browse']];
var FIND=[['^G','Help'],['M-C','Case Sens'],['M-B','Backwards'],['^P','Older'],['^T','Go To Line'],['^C','Cancel'],['M-R','Reg.exp.'],['^R','Replace'],['^N','Newer']];
var HELPKEYS=[['^L','Refresh'],['^F','Where Is'],['M-B','Previous'],['^P','Prev Line'],['^Y','Prev Page'],['M-\\','First Line'],['^X','Close'],['^B','Where Was'],['M-F','Next'],['^N','Next Line'],['^V','Next Page'],['M-/','Last Line']];
var HELP=[' The nano editor is designed to emulate the functionality and ease-of-use',' of the UW Pico text editor.  There are four main sections of the editor.',
  ' The top line shows the program version, the current filename being',' edited, and whether or not the file has been modified.  Next is the main',
  ' editor window showing the file being edited.  The status line is the',' third line from the bottom and shows important messages.  The bottom two',
  ' lines show the most commonly used shortcuts in the editor.','',' Shortcuts are written as follows: Control-key sequences are notated with',
  " a '^' and can be entered either by using the Ctrl key or pressing the Esc"," key twice.  Meta-key sequences are notated with 'M-' and can be entered",
  ' using either the Alt, Cmd, or Esc key, depending on your keyboard setup.',' Also, pressing Esc twice and then typing a three-digit decimal number',
  ' from 000 to 255 will enter the character with the corresponding value.',' The following keystrokes are available in the main editor window.',
  ' Alternative keys are shown in parentheses:','','^G     (F1)      Display this help text','^X     (F2)      Close the current buffer / Exit from nano',
  '^O     (F3)      Write the current buffer (or the marked region) to disk','^R     (Ins)     Insert another file into current buffer (or into new buffer)','',
  '^F     (^W)      Search forward for a string or a regular expression','^\\     (M-R)     Replace a string or a regular expression',
  '^K     (F9)      Cut current line (or marked region) and store it in cutbuffer','^U     (F10)     Paste the contents of cutbuffer at current cursor position','',
  '^T               Execute a function or an external command','^J     (F4)      Justify the current paragraph','','^C     (F11)     Display the position of the cursor',
  '^/     (M-G)     Go to line and column number','','M-U              Undo the last operation','M-E              Redo the last undone operation','',
  'M-A    (^6)      Mark text starting from the cursor position'];
function keys(K,cols){ /* the two shortcut lines: each key in reverse video, the items spread across the width (nano's bottombars) */
  var per=Math.ceil(K.length/2),w=Math.floor(cols/per),L=['',''];
  K.forEach(function(k,i){var row=i<per?0:1,j=row?i-per:i,last=j===per-1;L[row]+=R+k[0]+B+(last?' '+k[1]:(' '+k[1]).padEnd(w-k[0].length))});
  return L;
}
P.command({names:['nano','rnano'],run:function(a,raw,w){
  var args=w.slice(1).filter(function(x){return x.charAt(0)!=='-'&&x.charAt(0)!=='+'}),file=args[0]||'';
  P.program(function(S,done){
    var over=false,L=[''],r=0,c=0,top=0,mod=false,msg='',cut=[],cutting=false,mode='edit',ans='',ro=false,name=file,helpTop=0,lastFind='';
    function load(){
      if(!file){msg='Welcome to nano.  For basic help, type Ctrl+G.';return}
      var n=P.unread(P.named(file));
      if(!n&&P.find(file,true))n={prot:true};
      if(n&&n.type==='d'){msg='"'+file+'" is a directory';name='';return}
      if(n&&n.prot){msg='Error reading '+file+': Permission denied';name='';return}
      if(!n){msg='New File';return}
      L=P.text(n).slice();
      var cnt=L.length;
      if(!L.open||!L.length)L.push(''); /* the last line ends with a newline: an empty one after it, where the cursor may go */
      delete L.open;
      ro=!P.mayWrite(n);
      msg=ro?"File '"+file+"' is unwritable":'Read '+cnt+' line'+(cnt===1?'':'s');
    }
    function H(){return S.rows-4}
    function title(){
      var cap=name||'New Buffer',off=15+Math.floor((S.cols-25-cap.length)/2),t='  GNU nano 8.4';
      t=t.padEnd(Math.max(t.length+1,off))+cap+(mod?' *':'');
      return R+t.padEnd(S.cols)+B;
    }
    function status(){
      if(mode==='write'||mode==='find'||mode==='save'){var p=mode==='write'?'Write to File: ':mode==='find'?'Search'+(lastFind?' ['+lastFind+']':'')+': ':'Save modified buffer? ';return R+(p+ans).padEnd(S.cols)+B}
      if(!msg)return '';
      var m='[ '+msg+' ]';return ' '.repeat(Math.max(0,Math.floor((S.cols-m.length)/2)))+R+m+B;
    }
    function draw(){
      if(mode==='help'){
        var V=['  '.padEnd(Math.floor((S.cols-19)/2))+'Main nano help text',''].concat(HELP.slice(helpTop)).slice(0,S.rows-3);
        while(V.length<S.rows-3)V.push('');
        V.push('');V=V.concat(keys(HELPKEYS,S.cols));
        V[0]=R+V[0].padEnd(S.cols)+B;
        S.draw(V,-1,0);return;
      }
      if(r<top)top=r;if(r>=top+H())top=r-H()+1;
      var V2=[title()];
      for(var i=0;i<H();i++){var t=L[top+i];V2.push(t===undefined?'':t.length>S.cols?t.slice(0,S.cols-1)+'>':t)}
      V2.push(status());
      if(mode==='save')V2=V2.concat([R+' Y'+B+' Yes',R+' N'+B+' No           '+R+'^C'+B+' Cancel']);
      else V2=V2.concat(keys(mode==='write'?WRITE:mode==='find'?FIND:MAIN,S.cols));
      var cr=r-top+1,cc=Math.min(c,S.cols-1);
      if(mode==='write'||mode==='find'||mode==='save'){cr=H()+1;cc=Math.min(S.cols-1,(mode==='write'?15:mode==='find'?8+(lastFind?lastFind.length+3:0):22)+ans.length)}
      S.draw(V2,cr,cc);
    }
    function quit(){over=true;S.close();done()}
    function write(){
      var to=ans||name;
      if(!to){msg='Cancelled';mode='edit';return false}
      var out=L.slice();if(out.length>1&&out[out.length-1]==='')out.pop();
      if(!P.writeFile(to,out,false)){msg='Error writing '+to+': Permission denied';mode='edit';return false}
      name=file=to;mod=false;mode='edit';ro=false;
      msg='Wrote '+out.length+' line'+(out.length===1?'':'s');
      return true;
    }
    function edit(){mod=true;msg='';cutting=false}
    function find(s){
      var at=-1,row=r,col=c+1;
      for(var k=0;k<=L.length&&at<0;k++){var i=(r+k)%L.length,x=L[i].indexOf(s,k?0:col);if(x>=0){at=x;row=i}}
      if(at<0){msg='"'+s+'" not found';return}
      if(row===r&&at<=c&&L.length)msg='This is the only occurrence';
      r=row;c=at;
    }
    function key(k){
      if(mode==='help'){if(k==='C-x'||k==='C-c'||k==='q'||k==='Escape')mode='edit';else if(k==='ArrowDown'||k==='C-n')helpTop=Math.min(HELP.length-1,helpTop+1);else if(k==='ArrowUp'||k==='C-p')helpTop=Math.max(0,helpTop-1);return}
      if(mode==='save'){
        if(/^[yY]$/.test(k)){if(name){ans=name;if(write())quit()}else{mode='write';ans=''}return}
        if(/^[nN]$/.test(k)){quit();return}
        if(k==='C-c'){mode='edit';msg='Cancelled'}
        return;
      }
      if(mode==='write'||mode==='find'){
        if(k==='C-c'){mode='edit';msg='Cancelled';return}
        if(k==='Enter'||k==='C-m'){
          if(mode==='write'){var exiting=mode==='write'&&quitAfter;if(write()&&exiting)quit();return}
          var s=ans||lastFind;mode='edit';if(!s){msg='Cancelled';return}lastFind=s;find(s);return;
        }
        if(k==='Backspace'||k==='C-h'){ans=ans.slice(0,-1);return}
        if(k.length===1)ans+=k;
        return;
      }
      msg=msg&&/^(Read|Wrote|New File|Welcome|File ')/.test(msg)&&k.length===1?msg:''; /* a message about the file stays while the typing starts */
      var line=L[r];
      switch(k){
        case 'ArrowLeft':if(c>0)c--;else if(r>0){r--;c=L[r].length}cutting=false;return;
        case 'ArrowRight':if(c<line.length)c++;else if(r<L.length-1){r++;c=0}cutting=false;return;
        case 'ArrowUp':case 'C-p':if(r>0){r--;c=Math.min(c,L[r].length)}cutting=false;return;
        case 'ArrowDown':case 'C-n':if(r<L.length-1){r++;c=Math.min(c,L[r].length)}cutting=false;return;
        case 'Home':case 'C-a':c=0;return;
        case 'End':case 'C-e':c=line.length;return;
        case 'PageUp':case 'C-y':r=Math.max(0,r-H()+2);c=Math.min(c,L[r].length);return;
        case 'PageDown':case 'C-v':r=Math.min(L.length-1,r+H()-2);c=Math.min(c,L[r].length);return;
        case 'Enter':case 'C-m':L.splice(r,1,line.slice(0,c),line.slice(c));r++;c=0;edit();return;
        case 'Backspace':case 'C-h':
          if(c>0){L[r]=line.slice(0,c-1)+line.slice(c);c--;edit()}
          else if(r>0){c=L[r-1].length;L[r-1]+=line;L.splice(r,1);r--;edit()}
          return;
        case 'Delete':case 'C-d':
          if(c<line.length){L[r]=line.slice(0,c)+line.slice(c+1);edit()}
          else if(r<L.length-1){L[r]+=L[r+1];L.splice(r+1,1);edit()}
          return;
        case 'Tab':L[r]=line.slice(0,c)+'\t'+line.slice(c);c++;edit();return;
        case 'C-k':
          if(!cutting)cut=[];
          if(r===L.length-1&&!line){cutting=true;return} /* the empty line at the end stays */
          cut.push(L.splice(r,1)[0]);if(!L.length)L=[''];if(r>=L.length)r=L.length-1;c=0;mod=true;msg='';cutting=true;return;
        case 'C-u':
          if(!cut.length)return;
          L.splice.apply(L,[r,0].concat(cut));r+=cut.length;c=0;edit();return;
        case 'C-o':mode='write';ans=name;quitAfter=false;return;
        case 'C-w':case 'C-f':mode='find';ans='';return;
        case 'C-g':mode='help';helpTop=0;return;
        case 'C-c':{
          var all=L.reduce(function(n,t){return n+t.length+1},0)-1,ch=L.slice(0,r).reduce(function(n,t){return n+t.length+1},0)+c,lc=L.length,ll=line.length+1;
          msg='line '+String(r+1).padStart(String(lc).length)+'/'+lc+' ('+Math.round(100*(r+1)/lc)+'%), col '+String(c+1).padStart(String(ll).length)+'/'+ll+' ('+String(Math.round(100*(c+1)/ll)).padStart(3)+'%), char '+String(ch).padStart(String(all).length)+'/'+all+' ('+String(Math.round(100*ch/Math.max(1,all))).padStart(2)+'%)';
          return;
        }
        case 'C-x':
          if(!mod){quit();return}
          mode='save';quitAfter=true;return;
        case 'C-l':return;
      }
      if(k.length===1&&k>=' '){L[r]=line.slice(0,c)+k+line.slice(c);c++;edit();return}
      if(/^C-/.test(k))msg='Unknown sequence';
    }
    var quitAfter=false;
    load();
    draw();
    return {feed:function(k){key(k);if(!over)draw()},draw:draw,resize:draw};
  },{tty:'nano'});
}});
})(window.Phosphor);
