/* ---- one run of the program: fresh memory from the data image, the files, and a driver that
   steps the translated main() (a generator: it yields when it waits for a key or sleeps) ---- */
var $FS=null; /* the machine's files for this game; kept between runs while the page is open */
function $nhFiles(files,dir,t0){
  var fs={files:new Map(),dirs:new Set(['/','/etc','/etc/nethack','/usr','/usr/lib','/usr/lib/games',dir,dir+'/save','/home','/dev','/tmp']),t0:t0};
  Object.keys(files).forEach(function(k){var d=files[k];fs.files.set(k,{data:d,size:d.length,mtime:t0})});
  return fs;
}
function $nhStart(env,image,argv){
  $env=env;
  $views(new ArrayBuffer(64<<20));
  HEAPU8.set(image,0);
  $STACK0=($DATAEND+15)&~15;$SP=$STACK0;$SPMAX=$STACK0+(4<<20);$brk=$SPMAX+64;$free=new Map();
  env.fs.dirs.add(env.home);
  $E={fs:env.fs,cwd:env.home,fds:{0:{tty:true},1:{tty:true},2:{tty:true}},files:new Map(),out:[],outn:0,keys:[],inputEnd:false,
      sig:{},atexit:[],isig:!!env.isig,mark:env.mark||function(){},dirty:false};
  $E.cbuf=malloc$(16);
  HEAP32[stdin>>2]=$fopen(0,'r');HEAP32[stdout>>2]=$fopen(1,'w');HEAP32[stderr>>2]=$fopen(2,'w');
  $E.envp=Object.create(null); /* getenv("constructor") finds nothing */
  Object.keys(env.vars).forEach(function(k){$E.envp[k]=$newstr(env.vars[k])});
  var av=malloc$(8*(argv.length+1));
  argv.forEach(function(a,i){HEAP32[av+8*i>>2]=$newstr(a)});HEAP32[av+8*argv.length>>2]=0;
  var it=main(argv.length,av),over=false,timer=null;
  var C={
    feed:function(bytes){for(var i=0;i<bytes.length;i++)$E.keys.push(bytes[i]);if(!timer)C.step()},
    end:function(){$E.inputEnd=true;if(!timer)C.step()},
    step:function(){
      timer=null;
      while(!over){
        var r;
        try{r=it.next()}
        catch(e){if(e&&e.$exit!==undefined){over=true;$flushAll();env.exit(e.$exit,e.eof);return}throw e}
        if(r.done){over=true;$flushAll();env.exit(r.value|0);return}
        if(r.value==='key'){if($E.keys.length||$E.inputEnd)continue;return}
        if(r.value&&r.value.sleep!=null){if($E.hup)continue;timer=env.later(r.value.sleep,C.step);return}
      }
    },
    hangup:function(){ /* the terminal went away: SIGHUP, and from then on every read sees ESC, as NetHack's hangup expects */
      if(over)return;
      $E.hup=true;$E.isig=false;
      var h=$E.sig[1]||0;
      try{
        if(h>1){var g=$FT[h](1),n=0;if(g&&typeof g.next==='function')while(!g.next().done&&++n<100000){}}
      }catch(e){if(e&&e.$exit!==undefined){over=true;$flushAll();env.exit(e.$exit);return}throw e}
      for(var k=0;k<100000&&!over;k++){$E.keys.push(27);timer=null;C.step()}
    },
    over:function(){return over}
  };
  return C;
}
