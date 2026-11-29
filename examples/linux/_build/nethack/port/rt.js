/* ---- the C library the translation runs on: memory, strings, stdio on a small in-memory
   filesystem, the terminal, the clock. Everything lives in one ArrayBuffer laid out as
   [64 null bytes][data][stack][heap]. long is carried as a double (exact to 2^53), long long as BigInt. ---- */
var HEAP8,HEAPU8,HEAP16,HEAPU16,HEAP32,HEAPU32,HEAPF32,HEAPF64,HEAP64,HEAPU64,$BUF;
var $SP=0,$SPMAX=0,$STACK0=0,$brk=0,$HEAPMAX=0,$free=null,$env=null;
var $E={}; /* runtime state for one run: files, streams, input */
function $views(b){
  $BUF=b;HEAP8=new Int8Array(b);HEAPU8=new Uint8Array(b);HEAP16=new Int16Array(b);HEAPU16=new Uint16Array(b);
  HEAP32=new Int32Array(b);HEAPU32=new Uint32Array(b);HEAPF32=new Float32Array(b);HEAPF64=new Float64Array(b);
  HEAP64=new BigInt64Array(b);HEAPU64=new BigUint64Array(b);$HEAPMAX=b.byteLength;
}
function $grow(need){
  var n=$HEAPMAX;while(n<need)n*=2;
  if(n>1<<30)throw new Error('out of memory');
  var b=new ArrayBuffer(n);new Uint8Array(b).set(HEAPU8);$views(b);
}
function $stkovf(){throw new Error('stack overflow')}
function $ld64(a){return HEAPU32[a>>2]+HEAP32[a+4>>2]*4294967296}
function $st64(a,v){HEAP32[a>>2]=v;HEAP32[a+4>>2]=Math.floor(v/4294967296);return v}
function $mul64(a,b){var r=a*b;return Number.isSafeInteger(r)?r:Number(BigInt.asIntN(64,BigInt(a)*BigInt(b)))}
function $div64(a,b){return b?Math.trunc(a/b):0}
function $mod64(a,b){return b?a%b:0}
function $big(a){return BigInt(a)}
function $and64(a,b){return (a|0)===a&&(b|0)===b?a&b:Number(BigInt.asIntN(64,$big(a)&$big(b)))}
function $or64(a,b){return (a|0)===a&&(b|0)===b?a|b:Number(BigInt.asIntN(64,$big(a)|$big(b)))}
function $xor64(a,b){return (a|0)===a&&(b|0)===b?a^b:Number(BigInt.asIntN(64,$big(a)^$big(b)))}
function $shl64(a,b){b&=63;var r=a*Math.pow(2,b);return Number.isSafeInteger(r)?r:Number(BigInt.asIntN(64,$big(a)<<BigInt(b)))}
function $shr64(a,b){return Math.floor(a/Math.pow(2,b&63))}
function $shru64(a,b){return a>=0?Math.floor(a/Math.pow(2,b&63)):Number(BigInt.asUintN(64,BigInt(a))>>BigInt(b&63))}
function $ucmp(a,b){if((a<0)!==(b<0))return a<0?1:-1;return a<b?-1:a>b?1:0}
function $udiv64(a,b){if(!b)return 0;if(a>=0&&b>0)return Math.floor(a/b);return Number(BigInt.asIntN(64,BigInt.asUintN(64,BigInt(a))/BigInt.asUintN(64,BigInt(b))))}
function $umod64(a,b){if(!b)return 0;if(a>=0&&b>0)return a%b;return Number(BigInt.asIntN(64,BigInt.asUintN(64,BigInt(a))%BigInt.asUintN(64,BigInt(b))))}
function $u2f64(a){return a<0?a+18446744073709551616:a}
function $f2u64(f){f=Math.trunc(f);return f>=9223372036854775808?f-18446744073709551616:f}
function $memcpy(d,s,n){HEAPU8.copyWithin(d,s,s+n);return d}
function $memset(d,c,n){HEAPU8.fill(c&255,d,d+n);return d}
function $vw(a,k){ /* the variable arguments of a call, in 8-byte slots */
  for(var i=0;i<k.length;i++){
    var v=arguments[i+2],s=a+8*i;
    switch(k.charCodeAt(i)){
    case 105:HEAP32[s>>2]=v;HEAP32[s+4>>2]=v<0?-1:0;break; /* i */
    case 117:HEAPU32[s>>2]=v;HEAP32[s+4>>2]=0;break; /* u */
    case 108:$st64(s,v);break; /* l */
    case 112:HEAP32[s>>2]=v;HEAP32[s+4>>2]=0;break; /* p */
    case 100:HEAPF64[s>>3]=v;break; /* d */
    case 98:HEAP64[s>>3]=BigInt.asIntN(64,v);break; /* b */
    }
  }
  return a;
}
function $gw(f){return function*(){return f.apply(null,arguments)}}
function $callFT(i){ /* a C function pointer called from here: run it through */
  var r=$FT[i].apply(null,Array.prototype.slice.call(arguments,1));
  if(r&&typeof r.next==='function'){var x=r.next();if(!x.done)throw new Error('callback waited for input');return x.value}
  return r;
}
/* ---- strings in the heap (bytes; JS strings here are Latin-1) ---- */
function $strlen(p){return HEAPU8.indexOf(0,p)-p}
function $str(p){if(!p)return '';var e=HEAPU8.indexOf(0,p),s='';for(var i=p;i<e;i+=8192)s+=String.fromCharCode.apply(null,HEAPU8.subarray(i,Math.min(e,i+8192)));return s}
function $put(p,s){for(var i=0;i<s.length;i++)HEAPU8[p+i]=s.charCodeAt(i)&255;HEAPU8[p+s.length]=0;return p}
function $newstr(s){return $put(malloc$(s.length+1),s)}
/* ---- malloc: 16-byte header with the size; exact-size free lists ---- */
function malloc$(n){
  n=Number(n);if(n<=0)n=1;
  var sz=(n+15)&~15,l=$free.get(sz);
  if(l&&l.length)return l.pop();
  var p=$brk+16;
  if(p+sz>$HEAPMAX)$grow(p+sz);
  $brk=p+sz;HEAP32[p-16>>2]=sz;
  return p;
}
function free$(p){
  if(!p)return;
  var sz=HEAP32[p-16>>2],l=$free.get(sz);
  if(!l)$free.set(sz,l=[]);
  l.push(p);
}
/* ---- string.h ---- */
function strlen$(p){return $strlen(p)}
function strcpy$(d,s){HEAPU8.copyWithin(d,s,s+$strlen(s)+1);return d}
function strncpy$(d,s,n){n=Number(n);var l=Math.min($strlen(s),n);HEAPU8.copyWithin(d,s,s+l);if(l<n)HEAPU8.fill(0,d+l,d+n);return d}
function strcat$(d,s){strcpy$(d+$strlen(d),s);return d}
function strncat$(d,s,n){n=Number(n);var e=d+$strlen(d),l=Math.min($strlen(s),n);HEAPU8.copyWithin(e,s,s+l);HEAPU8[e+l]=0;return d}
function strcmp$(a,b){for(;;){var x=HEAPU8[a++],y=HEAPU8[b++];if(x!==y)return x-y;if(!x)return 0}}
function strncmp$(a,b,n){n=Number(n);while(n-->0){var x=HEAPU8[a++],y=HEAPU8[b++];if(x!==y)return x-y;if(!x)return 0}return 0}
function strchr$(s,c){c&=255;for(;;s++){var x=HEAPU8[s];if(x===c)return s;if(!x)return 0}}
function strrchr$(s,c){c&=255;var r=0;for(;;s++){var x=HEAPU8[s];if(x===c)r=s;if(!x)return r}}
function strstr$(h,n){var hs=$str(h),i=hs.indexOf($str(n));return i<0?0:h+i}
function memcpy$(d,s,n){return $memcpy(d,s,Number(n))}
function memset$(d,c,n){return $memset(d,c,Number(n))}
var $ERRS={1:'Operation not permitted',2:'No such file or directory',5:'Input/output error',9:'Bad file descriptor',12:'Cannot allocate memory',13:'Permission denied',17:'File exists',20:'Not a directory',21:'Is a directory',22:'Invalid argument',28:'No space left on device'};
function strerror$(e){var s=$ERRS[e]||('Unknown error '+e);if(!$E.errbuf)$E.errbuf=malloc$(64);return $put($E.errbuf,s)}
/* ---- ctype.h, C locale, glibc's mask values ---- */
function $ct(c,m){c|=0;if(c<0||c>127)return 0;var r=0;
  if(c>=65&&c<=90)r|=256|1024|8|16384|32768|(c<=70?4096:0);
  if(c>=97&&c<=122)r|=512|1024|8|16384|32768|(c<=102?4096:0);
  if(c>=48&&c<=57)r|=2048|8|4096|16384|32768;
  if(c===32||(c>=9&&c<=13))r|=8192;
  if(c===32||c===9)r|=1;
  if(c<32||c===127)r|=2;
  if(c===32)r|=16384;
  if(c>32&&c<127&&!(r&8))r|=4;
  return r&m}
function isspace$(c){return $ct(c,8192)}function isupper$(c){return $ct(c,256)}function islower$(c){return $ct(c,512)}
function isdigit$(c){return $ct(c,2048)}function isalnum$(c){return $ct(c,8)}
function ispunct$(c){return $ct(c,4)}function iscntrl$(c){return $ct(c,2)}
function isgraph$(c){return $ct(c,32768)}
function tolower$(c){return c>=65&&c<=90?c+32:c}
/* ---- stdlib ---- */
function abs$(x){return x<0?-x|0:x}
function $strtol(s){var i=0;while(/\s/.test(s[i]||''))i++;var m=/^[-+]?\d+/.exec(s.slice(i));return m?parseInt(m[0],10):0}
function atoi$(p){return $strtol($str(p))|0}
function atol$(p){return $strtol($str(p))}
function getenv$(n){var v=$E.envp[$str(n)];return v||0}
function abort$(){throw new Error('abort')}
function atexit$(f){$E.atexit.push(f);return 0}
function exit$(c){$flushAll();var a=$E.atexit;$E.atexit=[];while(a.length)$callFT(a.pop());$flushAll();throw {$exit:c}}
function qsort$(base,n,size,cmp){
  n=Number(n);size=Number(size);if(n<2)return;
  var els=[];for(var i=0;i<n;i++)els.push(HEAPU8.slice(base+i*size,base+(i+1)*size));
  var ta=malloc$(size),tb=malloc$(size);
  function c(x,y){HEAPU8.set(x,ta);HEAPU8.set(y,tb);return $callFT(cmp,ta,tb)}
  function ms(a){if(a.length<2)return a;var m=a.length>>1,l=ms(a.slice(0,m)),r=ms(a.slice(m)),o=[],i=0,j=0;
    while(i<l.length&&j<r.length)o.push(c(l[i],r[j])<=0?l[i++]:r[j++]);
    while(i<l.length)o.push(l[i++]);while(j<r.length)o.push(r[j++]);return o}
  els=ms(els);free$(ta);free$(tb);
  for(i=0;i<n;i++)HEAPU8.set(els[i],base+i*size);
}
/* ---- printf ---- */
function $fmt(f,ap){ /* returns the formatted bytes as a Latin-1 string */
  var o='',i=f,c;
  function arg8(){var a=ap;ap+=8;return a}
  for(;;){
    c=HEAPU8[i++];if(!c)break;
    if(c!==37){o+=String.fromCharCode(c);continue}
    var flags='',w=-1,pr=-1,len='';
    while((c=HEAPU8[i])&&'-+ #0'.indexOf(String.fromCharCode(c))>=0){flags+=String.fromCharCode(c);i++}
    if(HEAPU8[i]===42){i++;w=HEAP32[arg8()>>2];if(w<0){flags+='-';w=-w}}
    else{if(HEAPU8[i]>=48&&HEAPU8[i]<=57){w=0;while(HEAPU8[i]>=48&&HEAPU8[i]<=57)w=w*10+HEAPU8[i++]-48}}
    if(HEAPU8[i]===46){i++;pr=0;if(HEAPU8[i]===42){i++;pr=HEAP32[arg8()>>2];if(pr<0)pr=-1}else while(HEAPU8[i]>=48&&HEAPU8[i]<=57)pr=pr*10+HEAPU8[i++]-48}
    while((c=HEAPU8[i])===104||c===108||c===76||c===113||c===106||c===122||c===116){len+=String.fromCharCode(c);i++}
    c=String.fromCharCode(HEAPU8[i++]);
    var s,neg=false,a;
    switch(c){
    case '%':o+='%';continue;
    case 'd':case 'i':case 'u':case 'x':case 'X':case 'o':{
      a=arg8();var v;
      if(len==='ll'||len==='q'||len==='j')v=c==='d'||c==='i'?HEAP64[a>>3]:HEAPU64[a>>3];
      else if(len==='l'||len==='z'||len==='t')v=c==='d'||c==='i'?$ld64(a):BigInt.asUintN(64,(BigInt(HEAP32[a+4>>2])<<32n)|BigInt(HEAPU32[a>>2]));
      else v=c==='d'||c==='i'?HEAP32[a>>2]:HEAPU32[a>>2];
      if(len==='h')v=c==='d'||c==='i'?v<<16>>16:v&65535;if(len==='hh')v=c==='d'||c==='i'?v<<24>>24:v&255;
      if(typeof v==='bigint'){neg=v<0n;if(neg)v=-v}else{neg=v<0;if(neg)v=-v}
      s=c==='x'?v.toString(16):c==='X'?v.toString(16).toUpperCase():c==='o'?v.toString(8):v.toString();
      if(pr>=0){while(s.length<pr)s='0'+s;if(pr===0&&s==='0')s=''}
      if(flags.indexOf('#')>=0&&s!=='0'&&s){if(c==='x')s='0x'+s;else if(c==='X')s='0X'+s;else if(c==='o'&&s[0]!=='0')s='0'+s}
      var sign=neg?'-':flags.indexOf('+')>=0&&(c==='d'||c==='i')?'+':flags.indexOf(' ')>=0&&(c==='d'||c==='i')?' ':'';
      if(flags.indexOf('0')>=0&&flags.indexOf('-')<0&&pr<0)while(s.length+sign.length<w)s='0'+s;
      s=sign+s;break}
    case 'c':s=String.fromCharCode(HEAP32[arg8()>>2]&255);break;
    case 's':{var p=HEAP32[arg8()>>2];s=p?$str(p):'(null)';if(pr>=0)s=s.slice(0,pr);break}
    case 'p':{var q=HEAP32[arg8()>>2];s=q?'0x'+q.toString(16):'(nil)';break}
    case 'f':case 'F':case 'e':case 'E':case 'g':case 'G':{
      var d=HEAPF64[arg8()>>3];if(pr<0)pr=6;
      if(c==='f'||c==='F')s=Math.abs(d).toFixed(pr);
      else if(c==='e'||c==='E')s=Math.abs(d).toExponential(pr).replace(/e([+-])(\d)$/,'e$10$2');
      else{s=Math.abs(d).toPrecision(pr||1);if(s.indexOf('e')<0&&s.indexOf('.')>=0&&flags.indexOf('#')<0)s=s.replace(/\.?0+$/,'')}
      if(c==='E'||c==='G')s=s.toUpperCase();
      neg=d<0||Object.is(d,-0);var sg=neg?'-':flags.indexOf('+')>=0?'+':flags.indexOf(' ')>=0?' ':'';
      if(flags.indexOf('0')>=0&&flags.indexOf('-')<0)while(s.length+sg.length<w)s='0'+s;
      s=sg+s;break}
    case 'n':HEAP32[HEAP32[arg8()>>2]>>2]=o.length;continue;
    default:s='%'+c;
    }
    if(s.length<w)s=flags.indexOf('-')>=0?s+' '.repeat(w-s.length):' '.repeat(w-s.length)+s;
    o+=s;
  }
  return o;
}
function sprintf$(b,f,va){var s=$fmt(f,va);$put(b,s);return s.length}
function vsnprintf$(b,n,f,ap){n=Number(n);var s=$fmt(f,ap);if(n>0)$put(b,s.slice(0,n-1));return s.length}
function printf$(f,va){return $fputs(HEAP32[stdout>>2],$fmt(f,va))}
function vprintf$(f,ap){return $fputs(HEAP32[stdout>>2],$fmt(f,ap))}
function fprintf$(fp,f,va){return $fputs(fp,$fmt(f,va))}
/* ---- scanf ---- */
function $scan(src,f,ap){ /* src: {s,i} over a Latin-1 string; returns the count assigned, or -1 at end of input */
  var n=0,i=f,c,any=false,k;
  function ws(){while(src.i<src.s.length&&/\s/.test(src.s[src.i]))src.i++}
  for(;;){
    c=HEAPU8[i++];if(!c)break;
    if(c===32||(c>=9&&c<=13)){ws();continue}
    if(c!==37){if(src.s.charCodeAt(src.i)===c){src.i++;continue}break}
    var skip=false,w=0,len='';
    if(HEAPU8[i]===42){skip=true;i++}
    while(HEAPU8[i]>=48&&HEAPU8[i]<=57)w=w*10+HEAPU8[i++]-48;
    while((c=HEAPU8[i])===104||c===108||c===76){len+=String.fromCharCode(c);i++}
    c=String.fromCharCode(HEAPU8[i++]);
    if(c==='%'){ws();if(src.s[src.i]==='%'){src.i++;continue}break}
    if(c!=='c'&&c!=='[')ws();
    if(src.i>=src.s.length){if(!any)return -1;break}
    var m,t=src.s.slice(src.i,w?src.i+w:undefined);
    if(c==='d'||c==='i'||c==='u'){m=/^[-+]?\d+/.exec(t);if(!m)break;var v=parseInt(m[0],10)}
    else if(c==='x'||c==='X'){m=/^[-+]?(0[xX])?[0-9a-fA-F]+/.exec(t);if(!m)break;v=parseInt(m[0],16)}
    else if(c==='o'){m=/^[-+]?[0-7]+/.exec(t);if(!m)break;v=parseInt(m[0],8)}
    else if(c==='s'){m=/^\S+/.exec(t);if(!m)break}
    else if(c==='c'){m=[t.slice(0,w||1)];if(m[0].length<(w||1))break}
    else if(c==='['){
      var neg=HEAPU8[i]===94;if(neg)i++;var set='';if(HEAPU8[i]===93){set+=']';i++}
      while(HEAPU8[i]&&HEAPU8[i]!==93)set+=String.fromCharCode(HEAPU8[i++]);i++;
      m=new RegExp('^['+(neg?'^':'')+set.replace(/[\\\]\[^]/g,'\\$&')+']+').exec(t);if(!m)break;
    }
    else break;
    any=true;src.i+=m[0].length;
    if(skip)continue;
    var a=HEAP32[ap>>2];ap+=8;n++;
    if(c==='s'||c==='['){$put(a,m[0])}
    else if(c==='c'){for(k=0;k<m[0].length;k++)HEAPU8[a+k]=m[0].charCodeAt(k)}
    else if(len==='l')$st64(a,v);else if(len==='h')HEAP16[a>>1]=v;else HEAP32[a>>2]=v;
  }
  return n;
}
function sscanf$(s,f,va){return $scan({s:$str(s),i:0},f,va)}
function fscanf$(fp,f,va){
  var st=$E.files.get(fp);if(!st)return -1;
  var o=$E.fds[st.fd];if(!o||!o.node)return -1;
  var d=o.node.data,e=Math.min(o.node.size,o.pos+4096),rest=String.fromCharCode.apply(null,d.subarray(o.pos,e));
  var src={s:rest,i:0},r=$scan(src,f,va);o.pos+=src.i;return r;
}
/* ---- files: an in-memory tree; every change to it sets $E.dirty ---- */
function $norm(p){
  if(p[0]!=='/')p=$E.cwd+'/'+p;
  var o=[];p.split('/').forEach(function(x){if(!x||x==='.')return;if(x==='..')o.pop();else o.push(x)});
  return '/'+o.join('/');
}
function $mkfile(p){var n={data:new Uint8Array(256),size:0,mtime:$now()};$E.fs.files.set($norm(p),n);$E.dirty=true;return n}
function $ensure(n,sz){if(sz>n.data.length){var d=new Uint8Array(Math.max(sz,n.data.length*2));d.set(n.data.subarray(0,n.size));n.data=d}}
function $now(){return Math.floor($env.now())}
function $err(e){HEAP32[errno>>2]=e;return -1}
function open$(p,fl,va){
  var path=$str(p),ap=$norm(path);
  if(ap==='/dev/urandom'||ap==='/dev/random')return $newfd({rand:true,pos:0});
  if(ap==='/dev/null')return $newfd({nul:true,pos:0});
  var n=$E.fs.files.get(ap);
  if(n&&n.deny)return $err(13); /* a file its mode does not let the player open: EACCES */
  if($E.fs.dirs.has(ap)){if((fl&3)!==0)return $err(21);return $newfd({dir:ap,pos:0})}
  if(!n){
    if(!(fl&64))return $err(2);
    var d=ap.replace(/\/[^\/]*$/,'')||'/';if(!$E.fs.dirs.has(d))return $err(2);
    n=$mkfile(ap);
  }else{
    if((fl&64)&&(fl&128))return $err(17);
    if(fl&512){n.size=0;n.mtime=$now();$E.dirty=true}
  }
  return $newfd({node:n,pos:0,append:!!(fl&1024),fl:fl});
}
function $newfd(o){for(var i=3;;i++)if(!$E.fds[i]){$E.fds[i]=o;return i}}
function creat$(p,m){return open$(p,64|512|1,0)}
function close$(fd){if(!$E.fds[fd])return $err(9);if(fd>2)delete $E.fds[fd];return 0}
function $rd(fd,b,n){
  var o=$E.fds[fd];if(!o)return $err(9);
  if(o.rand){var r=$env.random(n);HEAPU8.set(r,b);return n}
  if(o.nul)return 0;
  if(!o.node)return $err(21);
  var k=Math.max(0,Math.min(n,o.node.size-o.pos));
  HEAPU8.set(o.node.data.subarray(o.pos,o.pos+k),b);o.pos+=k;return k;
}
function* read$(fd,b,n){
  n=Number(n);
  if(fd===0){if(n<1)return 0;var c=yield* $key();if(c<0)return 0;HEAPU8[b]=c;return 1}
  return $rd(fd,b,n);
}
function $wr(fd,b,n){
  var o=$E.fds[fd];if(!o)return $err(9);
  if(o.tty){$E.out.push(HEAPU8.slice(b,b+n));$E.outn+=n;if($E.outn>65536)$flushOut();return n}
  if(o.nul)return n;
  if(!o.node)return $err(9);
  if(o.append)o.pos=o.node.size;
  $ensure(o.node,o.pos+n);o.node.data.set(HEAPU8.subarray(b,b+n),o.pos);o.pos+=n;
  if(o.pos>o.node.size)o.node.size=o.pos;o.node.mtime=$now();$E.dirty=true;
  return n;
}
function write$(fd,b,n){return $wr(fd,b,Number(n))}
function lseek$(fd,off,wh){
  var o=$E.fds[fd];if(!o)return $err(9);if(o.tty)return $err(29);
  var base=wh===0?0:wh===1?o.pos:(o.node?o.node.size:0);
  var p=base+off;if(p<0)return $err(22);o.pos=p;return p;
}
function unlink$(p){var a=$norm($str(p));if(!$E.fs.files.delete(a))return $err(2);$E.dirty=true;return 0}
function rename$(a,b){var x=$norm($str(a)),y=$norm($str(b)),n=$E.fs.files.get(x);if(!n)return $err(2);$E.fs.files.delete(x);$E.fs.files.set(y,n);$E.dirty=true;return 0}
function access$(p,m){var a=$norm($str(p));return $E.fs.files.has(a)||$E.fs.dirs.has(a)||a==='/dev/urandom'?0:$err(2)}
function $stat(n,dir,b){
  $memset(b,0,144);
  $st64(b+16,1);HEAP32[b+24>>2]=dir?0o40755:0o100644;HEAP32[b+28>>2]=$env.uid;HEAP32[b+32>>2]=$env.uid;
  $st64(b+48,dir?4096:n.size);$st64(b+56,4096);var t=dir?$E.fs.t0:n.mtime;$st64(b+72,t);$st64(b+88,t);$st64(b+104,t);
  return 0;
}
function stat$(p,b){var a=$norm($str(p));if($E.fs.dirs.has(a))return $stat(null,true,b);var n=$E.fs.files.get(a);if(!n)return $err(2);return $stat(n,false,b)}
function fstat$(fd,b){var o=$E.fds[fd];if(!o)return $err(9);if(o.node)return $stat(o.node,false,b);return $stat({size:0,mtime:$E.fs.t0},!!o.dir,b)}
function chmod$(){return 0}
function umask$(){return 18}
function chdir$(p){var a=$norm($str(p));if(!$E.fs.dirs.has(a))return $err(2);$E.cwd=a;return 0}
function getcwd$(b,n){$put(b,$E.cwd);return b}
function fcntl$(){return 0}
/* ---- stdio streams ---- */
function $fopen(fd,mode){var fp=malloc$(16);HEAP32[fp>>2]=fd;$E.files.set(fp,{fd:fd,buf:[]});return fp}
function fopen$(p,m){
  var mode=$str(m),fl=mode[0]==='r'?(mode.indexOf('+')>=0?2:0):mode[0]==='w'?(64|512|(mode.indexOf('+')>=0?2:1)):(64|1024|(mode.indexOf('+')>=0?2:1));
  var fd=open$(p,fl,0);if(fd<0)return 0;return $fopen(fd,mode);
}
function fdopen$(fd,m){if(!$E.fds[fd])return 0;return $fopen(fd,$str(m))}
function fclose$(fp){var st=$E.files.get(fp);if(!st)return -1;$flushFile(st);$E.files.delete(fp);close$(st.fd);free$(fp);return 0}
function $flushFile(st){if(st.buf.length){var o=$E.fds[st.fd];var b=st.buf;st.buf=[];if(o&&o.tty){$E.out.push(Uint8Array.from(b));$E.outn+=b.length}else{var t=malloc$(b.length);HEAPU8.set(b,t);$wr(st.fd,t,b.length);free$(t)}}}
function fflush$(fp){if(!fp){$flushAllStreams();return 0}var st=$E.files.get(fp);if(st)$flushFile(st);return 0}
function $fputs(fp,s){
  var st=$E.files.get(fp);if(!st)return -1;
  var o=$E.fds[st.fd];
  if(o&&o.tty&&st.fd===2){$flushAllStreams();var b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);$E.out.push(b);$E.outn+=s.length;return s.length}
  for(var j=0;j<s.length;j++)st.buf.push(s.charCodeAt(j)&255);
  if(st.buf.length>8192)$flushFile(st);
  return s.length;
}
function $flushAllStreams(){$E.files.forEach($flushFile)}
function fputs$(s,fp){return $fputs(fp,$str(s))}
function puts$(s){return $fputs(HEAP32[stdout>>2],$str(s)+'\n')}
function fputc$(c,fp){$fputs(fp,String.fromCharCode(c&255));return c&255}
function putchar$(c){return fputc$(c,HEAP32[stdout>>2])}
function fwrite$(b,sz,n,fp){var k=Number(sz)*Number(n),st=$E.files.get(fp);if(!st)return 0;$flushFile(st);var r=$wr(st.fd,b,k);return r<0?0:Math.floor(r/Number(sz))}
function fread$(b,sz,n,fp){var k=Number(sz)*Number(n),st=$E.files.get(fp);if(!st||!k)return 0;var r=$rd(st.fd,b,k);return r<0?0:Math.floor(r/Number(sz))}
function fgetc$(fp){var st=$E.files.get(fp);if(!st)return -1;var t=$E.cbuf;if($rd(st.fd,t,1)<1)return -1;return HEAPU8[t]}
function fgets$(b,n,fp){
  var st=$E.files.get(fp);if(!st)return 0;var i=0,c;
  while(i<n-1){c=fgetc$(fp);if(c<0)break;HEAPU8[b+i++]=c;if(c===10)break}
  if(!i)return 0;HEAPU8[b+i]=0;return b;
}
function fseek$(fp,off,wh){var st=$E.files.get(fp);if(!st)return -1;$flushFile(st);return lseek$(st.fd,off,wh)<0?-1:0}
function ftell$(fp){var st=$E.files.get(fp);if(!st)return -1;$flushFile(st);var o=$E.fds[st.fd];return o?o.pos:-1}
function rewind$(fp){fseek$(fp,0,0)}
function clearerr$(fp){}
function fileno$(fp){var st=$E.files.get(fp);return st?st.fd:-1}
function setbuf$(){}
function perror$(s){var m=$str(s),e=HEAP32[errno>>2];$fputs(HEAP32[stderr>>2],(m?m+': ':'')+($ERRS[e]||'Unknown error '+e)+'\n');}
/* ---- the terminal and time ---- */
function $flushOut(){if($E.out.length){var o=$E.out;$E.out=[];$E.outn=0;$env.write(o)}}
function $flushAll(){$flushAllStreams();$flushOut()}
function* $key(){ /* one byte from the keyboard */
  $flushAll();$E.mark();
  for(;;){
    if($E.keys.length){
      var c=$E.keys.shift();
      if(c===3&&$E.isig){ /* ^C: SIGINT, as the terminal driver would send it */
        var h=$E.sig[2]||0;
        if(h===0)throw {$exit:130};
        if(h>1){yield* $FT[h](2);$flushAll();$E.mark()}
        continue;
      }
      return c;
    }
    if($E.inputEnd)throw {$exit:0,eof:true};
    yield 'key';
  }
}
function* getchar$(){var c=yield* $key();return c}
function* usleep$(us){$flushAll();if($env.sleeps)yield {sleep:Number(us)/1000};return 0}
function* sleep$(s){$flushAll();if($env.sleeps)yield {sleep:s*1000};return 0}
function time$(p){var t=$now();if(p)$st64(p,t);return t}
function $tm(t){
  var d=new Date(t*1000),b=$E.tmbuf||($E.tmbuf=malloc$(64));
  var g=$env.utc;
  var v=g?[d.getUTCSeconds(),d.getUTCMinutes(),d.getUTCHours(),d.getUTCDate(),d.getUTCMonth(),d.getUTCFullYear()-1900,d.getUTCDay()]
         :[d.getSeconds(),d.getMinutes(),d.getHours(),d.getDate(),d.getMonth(),d.getFullYear()-1900,d.getDay()];
  var y0=g?Date.UTC(v[5]+1900,0,1):new Date(v[5]+1900,0,1).getTime();
  var yd=Math.floor(((g?Date.UTC(v[5]+1900,v[4],v[3]):new Date(v[5]+1900,v[4],v[3]).getTime())-y0)/864e5+0.5);
  for(var i=0;i<7;i++)HEAP32[b+4*i>>2]=v[i];
  HEAP32[b+28>>2]=yd;HEAP32[b+32>>2]=0;$st64(b+40,g?0:-d.getTimezoneOffset()*60);HEAP32[b+48>>2]=0;
  return b;
}
function localtime$(tp){return $tm($ld64(tp))}
function mktime$(b){
  var v=[];for(var i=0;i<6;i++)v.push(HEAP32[b+4*i>>2]);
  var t=$env.utc?Date.UTC(v[5]+1900,v[4],v[3],v[2],v[1],v[0]):new Date(v[5]+1900,v[4],v[3],v[2],v[1],v[0]).getTime();
  return Math.floor(t/1000);
}
/* ---- the process ---- */
function getpid$(){return $env.pid}
function getuid$(){return $env.uid}function geteuid$(){return $env.uid}function getgid$(){return $env.uid}function getegid$(){return $env.uid}
function setuid$(){return 0}function setgid$(){return 0}
function getlogin$(){return $E.login||($E.login=$newstr($env.user))}
function $pw(){
  if($E.pw)return $E.pw;
  var b=$E.pw=malloc$(48),u=$env.user;
  HEAP32[b>>2]=$newstr(u);HEAP32[b+8>>2]=$newstr('x');HEAP32[b+16>>2]=$env.uid;HEAP32[b+20>>2]=$env.uid;
  HEAP32[b+24>>2]=$newstr(u);HEAP32[b+32>>2]=$newstr($env.home);HEAP32[b+40>>2]=$newstr('/bin/sh');
  return b;
}
function getpwuid$(){return $pw()}
function getpwnam$(){return $pw()}
function signal$(s,h){var o=$E.sig[s]||0;$E.sig[s]=h;return o}
function kill$(pid,s){return pid===$env.pid?0:$err(3)}
function fork$(){return $err(11)}
function execl$(){return $err(2)}
function wait$(){return $err(10)}
function isatty$(fd){return fd>=0&&fd<=2&&!(fd===0&&$env.stdinPipe)?1:0}
function ioctl$(){return $err(25)}
function tcgetattr$(fd,t){$memset(t,0,60);HEAP32[t+12>>2]=2|8;HEAPU8[t+17+2]=127;HEAPU8[t+17+3]=21;HEAPU8[t+17+0]=3;return 0}
function tcsetattr$(){return 0}
function cfgetospeed$(t){return 0}
function fpathconf$(){return 0}
/* ---- regex: POSIX extended through RegExp ---- */
var $RECLASS=Object.assign(Object.create(null),{alpha:'A-Za-z',digit:'0-9',alnum:'A-Za-z0-9',upper:'A-Z',lower:'a-z',
  space:'\\t-\\r ',blank:'\\t ',xdigit:'0-9A-Fa-f',punct:'!-\\/:-@\\[-`{-~',cntrl:'\\x00-\\x1f\\x7f',print:' -~',graph:'!-~'}); /* the C locale */
function regcomp$(re,p,fl){ /* a class name inside a bracket ([[:alpha:]], [[:punct:][:digit:]_]) becomes its ranges */
  var bad=false,s=$str(p).replace(/\[:(\w+):\]/g,function(m,c){if(!$RECLASS[c])bad=true;return $RECLASS[c]||''});
  if(bad)return 4; /* REG_ECTYPE */
  var r;try{r=P.debian.safeRe(s,fl&2?'i':'')}catch(e){return 2} /* safeRe: a .nethackrc pattern like (a+)+$ cannot freeze the page at every start */
  if(!$E.re)$E.re=[null];HEAP32[re>>2]=$E.re.length;$E.re.push(r);return 0;
}
function regexec$(re,s){var r=$E.re&&$E.re[HEAP32[re>>2]];if(!r)return 1;return r.test($str(s))?0:1}
function regerror$(e,re,b,n){var m=e===1?'No match':e===4?'Invalid character class name':'Invalid regular expression';if(Number(n)>0)$put(b,m.slice(0,Number(n)-1));return m.length+1}
function regfree$(re){if($E.re)$E.re[HEAP32[re>>2]]=null}
