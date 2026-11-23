/* ---------- on the glass: NetHack's tty on a vt100 of 80x24, smaller type where that stays readable (the program's fit),
   else the part around the cursor. The game's files (saves, bones, scores) are kept in this browser. ---------- */
var $DIR='/usr/lib/games/nethack',$KEEP=/^\/usr\/lib\/games\/nethack\/(save\/[0-9]+[^\/]+|bon[^\/]+|record|logfile|xlogfile)$/;
var $HAD=new Set(); /* the kept files this page has had: one of them gone from its files was deleted here, not made by another tab */
function $b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function $unb64(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function $unpack(){ /* the data image and the files, gzipped */
  if($unpack.p)return $unpack.p;
  var ds=new DecompressionStream('gzip'),w=ds.writable.getWriter();
  w.write($b64($Z));w.close();
  return $unpack.p=new Response(ds.readable).arrayBuffer().then(function(b){
    var u=new Uint8Array(b),o={},at=0;
    $PARTS.forEach(function(p){o[p[0]]=u.subarray(at,at+p[1]);at+=p[1]});
    return o;
  });
}
function $loadFiles(parts,t0){
  var files={};
  ['nhdat','license','symbols'].forEach(function(f){files[$DIR+'/'+f]=parts[f]});
  files['/etc/nethack/sysconf']=parts.sysconf;
  ['record','logfile','xlogfile','perm'].forEach(function(f){files[$DIR+'/'+f]=new Uint8Array(0)});
  var st=$stored()||{};
  Object.keys(st).forEach(function(k){files[k]=st[k];$HAD.add(k)});
  return $nhFiles(files,$DIR,t0);
}
function $stored(){ /* the kept files in storage, decoded; null when there are none or the browser refuses */
  var kept=P.saved('nethack/files'),n=0,o={};
  if(!kept||typeof kept!=='object'||Array.isArray(kept))return null;
  Object.keys(kept).forEach(function(k){
    var v=kept[k];
    if(!$KEEP.test(k)||typeof v!=='string'||v.length>4e6||!/^[A-Za-z0-9+\/]*={0,2}$/.test(v)||++n>200)return;
    try{o[k]=$b64(v)}catch(e){}
  });
  return o;
}
function $syncFiles(fs,t0){ /* another tab may have saved, restored or ended a game since: storage has the last word */
  var st=$stored();if(!st)return;
  fs.files.forEach(function(v,k){if($HAD.has(k)&&!(k in st))fs.files.delete(k)});
  Object.keys(st).forEach(function(k){
    var f=fs.files.get(k),d=st[k],i;
    if(f&&f.size===d.length){for(i=0;i<d.length&&f.data[i]===d[i];i++);if(i===d.length){$HAD.add(k);return}}
    fs.files.set(k,{data:d,size:d.length,mtime:t0});$HAD.add(k);
  });
}
function $keptSig(fs){var s='';fs.files.forEach(function(v,k){if($KEEP.test(k))s+=k+':'+v.size+':'+v.mtime+';'});return s}
function $keepFiles(fs){ /* false when the browser would not keep them */
  var o={},had=P.saved('nethack/files'),k;
  fs.files.forEach(function(v,k){if($KEEP.test(k)){o[k]=$unb64(v.data.subarray(0,v.size));$HAD.add(k)}});
  if(!had||typeof had!=='object'||Array.isArray(had))had={};
  for(k in had)if(!(k in o)&&!$HAD.has(k)&&$KEEP.test(k)&&typeof had[k]==='string')o[k]=had[k]; /* another tab's saves and bones */
  if(P.save('nethack/files',o))return true;
  for(k in o)if(/\/bon[^\/]+$/.test(k))delete o[k]; /* full: bones are the first to go */
  if(P.save('nethack/files',o))return true;
  for(k in had)if($HAD.has(k)&&!fs.files.has(k))delete had[k]; /* at least no restored save comes back */
  P.save('nethack/files',had);
  return false;
}
var $running=false,$KEYS={Enter:10,Backspace:127,Escape:27,Tab:9},
  $ARROWS={ArrowLeft:[8,104],ArrowUp:[10,107],ArrowRight:[12,108],ArrowDown:[14,106]}; /* the arrows: the game's own west, north, east, south keys (Cmd.move_W..), hjkl before it has them */
P.command({names:['nethack'],run:function(a,raw,words){
  var last=null,fault=null,lost=false;
  if($running){P.typeLine('nethack: already running','err');return}
  if(typeof DecompressionStream==='undefined'){P.typeLine('nethack: cannot execute','err');return}
  P.program(function(S,done){
    var T=$vt(80,24),C=null,over=false,oy=0;
    var st=P.st,user=st.user,root=user==='root'||user===P.profile.rootName;
    $running=true;
    var sig=null;
    function show(){
      if(over)return;
      if(C&&$E.dirty){$E.dirty=false;var g=$keptSig($FS);if(g!==sig&&!$keepFiles($FS))lost=true;sig=g} /* a save restored is gone at once, as on disk */
      var r=Math.min(S.rows,24),c=Math.min(S.cols,80);
      if(T.y<oy)oy=T.y<r?0:T.y;else if(T.y>=oy+r)oy=T.y-r+1;
      oy=Math.max(0,Math.min(oy,24-r));
      var x=S.pan(Math.max(0,Math.min(T.x-c+5,80-c)),80-c,T.x); /* as far left as keeps the cursor in view: a prompt or --More-- shows from its start when it fits */
      S.drawGrid(T.scr.slice(oy,oy+r).map(function(R){return R.slice(x,x+c)}),T.y-oy,T.x-x);
    }
    function hup(){if(C&&!over)C.hangup()}
    function broke(){over=true;$running=false;window.removeEventListener('pagehide',hup)} /* a crash: the engine closes the screen */
    var thrown=S.onThrow;S.onThrow=function(e){broke();if(thrown)thrown(e);else throw e};
    function quit(){
      if(over)return;
      over=true;$running=false;
      window.removeEventListener('pagehide',hup);
      var L=T.lines().slice(0,T.y+1);
      while(L.length&&L[L.length-1]==='')L.pop();
      last=L;
      S.close();
      done();
    }
    function start(parts){
      if(over)return;
      var t0=Math.floor(Date.now()/1000);
      if(!$FS)$FS=$loadFiles(parts,t0);else $syncFiles($FS,t0);
      /* nothing else runs this game here: a lock left by an earlier run that broke is stale */
      $FS.files.forEach(function(v,k){if(/^\/usr\/lib\/games\/nethack\/([0-9]+[^\/]*\.[0-9]+|[a-z]lock\.[0-9]+|perm_lock|record_lock|[0-9]+[^\/]*lock)$/.test(k))$FS.files.delete(k)});
      var home=st.home||'/';
      function bring(path){ /* a configuration file of the machine's, as the game finds it there */
        var f=P.unread(P.find(path)),dir=path.replace(/\/[^\/]*$/,'')||'/';
        $FS.files.delete(path);
        if(f&&f.type!=='d'&&!f.prot){var tx=P.text(f).join('\n')+'\n',u=new Uint8Array(tx.length);for(var i=0;i<tx.length;i++)u[i]=tx.charCodeAt(i)&255;$FS.dirs.add(dir);$FS.files.set(path,{data:u,size:u.length,mtime:t0})}
        else if(f&&f.type!=='d'){$FS.dirs.add(dir);$FS.files.set(path,{data:new Uint8Array(0),size:0,mtime:t0,deny:true})} /* there, and not to be read: files.c says it couldn't open it, and goes on without it */
      }
      bring(home.replace(/\/$/,'')+'/.nethackrc');
      if(P.env&&typeof P.env.NETHACKOPTIONS==='string'&&P.env.NETHACKOPTIONS.charAt(0)==='/')bring(P.env.NETHACKOPTIONS); /* Debian's script names /etc/nethack/nethackrc.console */
      var vars={USER:user,LOGNAME:user,HOME:home,TERM:'vt100',SHELL:'/bin/sh'};
      if(P.env&&typeof P.env.NETHACKOPTIONS==='string')vars.NETHACKOPTIONS=P.env.NETHACKOPTIONS;
      sig=$keptSig($FS);
      C=$nhStart({fs:$FS,vars:vars,stdinPipe:P.stdin()!==null,user:user,home:home,uid:root?0:1000,pid:1000+Math.floor(Math.random()*30000),isig:true,sleeps:true,utc:false,
        now:function(){return Date.now()/1000},random:function(k){return window.crypto.getRandomValues(new Uint8Array(k))},
        write:function(o){o.forEach(function(b){T.write(b)})},
        later:function(ms,f){return S.after(ms,function(){f();show()})},
        exit:function(code){if(!$keepFiles($FS))lost=true;P.status(code);quit()}},parts.image,(words||['nethack']).slice(0,20).map(function(w,i){return i?String(w):'/usr/lib/games/nethack/nethack-console'})); /* Debian's nethack is a script that runs the real program by its full name */
      window.addEventListener('pagehide',hup); /* closing the page hangs up the terminal: NetHack saves the game */
      C.step();show();
    }
    S.after(0,function(){
      $unpack().then(function(p){try{start(p)}catch(e){S.onThrow(e)}},function(e){fault='nethack: cannot execute';quit()});
    });
    return {
      feed:function(k){
        if(over||!C)return;
        var m=/^C-([a-z])$/.exec(k),a=$ARROWS.hasOwnProperty(k)&&$ARROWS[k],
          c=k.length===1?k.charCodeAt(0):m?m[1].charCodeAt(0)-96:a?HEAPU8[Cmd+a[0]]||a[1]:$KEYS.hasOwnProperty(k)?$KEYS[k]:-1;
        if(c<0||c>127)return; /* not ASCII (ä, €): no byte for it in this tty's character set */
        try{C.feed([c])}catch(e){broke();throw e}
        show();
      },
      draw:function(){try{show()}catch(e){broke();throw e}} /* the engine's resize and redraw */
    };
  },{tty:'nethack',fit:[80,24]});
  P.queue(function(){
    $running=false;
    if(last&&last.length)P.say(last);
    if(fault)P.typeLine(fault,'err');
    if(lost)P.typeLine('nethack: the browser\'s storage is full: the game\'s files were not all kept','err');
  });
}});
