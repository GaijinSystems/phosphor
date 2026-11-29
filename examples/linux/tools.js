/* PHOSPHOR-9 terminal: machine "linux", the programs a trixie server has for files and the network that load when first run:
   less 668, file 5.46, gzip 1.13, bzip2 1.0.8, xz 5.8.1, zstd 1.5.7, GNU tar 1.35, GNU Wget 1.25.0 and lsof 4.99.
   Their messages are the real programs' (GNU GPL, BSD-style and public-domain licences; see /usr/share/doc/<package>/copyright).
   Written for this terminal: a compressed file holds real bytes in the program's format, kept as one character a byte
   (bytes 1 to 5, which the terminal keeps for itself, as U+E001 to U+E005). gzip's data is real deflate, through the
   browser's own compressor; bzip2's a real Burrows-Wheeler block; xz's is liblzma's own LZMA2 encoder, ported, so it matches the
   real xz byte for byte; zstd's is libzstd 1.5.7's compressor, ported (zstd.js), so it matches the real zstd byte for byte too.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian,TE=D.TE,TD=D.TD,toBin=D.toBin,isText=D.isText,concat=D.concat;
var err=D.errLines; /* commands.js */
function say(L){P.say(L)}
var st=D.st; /* commands.js */

/* ---------- bytes and the file system ---------- */
function fromBin(s){var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);u[i]=c>=0xE001&&c<=0xE005?c-0xE000:c&255}return u}
function looksBin(s){return /[\u0000-]/.test(s)||/^(BZh[1-9]|\x1f\x8b|\xfd7zXZ|\x28\xb5\x2f\xfd)/.test(s)} /* the bytes a program here wrote, and not text */
function bytesOfLines(L){var s=P.joined(L);return looksBin(s)?fromBin(s):TE.encode(s)}
function nodeBytes(n){var L=P.text(n),s=P.joined(L);return n.bin&&L.length||looksBin(s)?fromBin(s):TE.encode(s)}
function rawBytes(n){return fromBin(P.joined(P.text(n)))} /* what a decompressor reads: always the bytes as kept */
function asLines(u){return P.lines(isText(u)?TD.decode(u):toBin(u))} /* what is written out: text as text, anything else as kept bytes */
function putFile(path,u,o){ /* write the bytes to path; o: date, mode of the file they came from. false if it may not be written */
  var L=asLines(u);if(!isText(u))L.raw=true; /* not text: the file keeps its bytes */
  if(!P.writeFile(path,L,false))return false;
  var n=P.find(path,true);
  if(n){n.bin=!isText(u)&&u[0]===127&&u[1]===69&&u[2]===76&&u[3]===70;if(o&&o.date)n.date=o.date;if(o&&o.mode&&n.owner===P.st.user)n.mode=o.mode}
  return true;
}
function emit(u){var L=asLines(u);if(!isText(u))L.raw=true;say(L)} /* bytes to the standard output: what is not text goes down a pipe as its bytes, whatever they are (lzma's header has no magic) */
function stdinBytes(){var L=P.stdin();return L?bytesOfLines(L):null}
function canMake(path){var abs=P.norm(path),ex=P.find(abs,true);return ex?P.mayWrite(ex):P.canWrite(abs)}
function ctime(d){return P.dateLine(d)}
function shq(x){return "'"+String(x).replace(/'/g,"'\\''")+"'"}

/* ---------- checksums ---------- */
var CRCT=(function(){var t=new Int32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c}return t})();
function crc32(u){var c=-1;for(var i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return (c^-1)>>>0}
var BCRC=(function(){var t=new Uint32Array(256);for(var n=0;n<256;n++){var c=n<<24;for(var k=0;k<8;k++)c=c&0x80000000?(c<<1)^0x04C11DB7:c<<1;t[n]=c>>>0}return t})();
var C64=null;
function crc64(u){ /* xz's CRC64 (ECMA-182, reflected) */
  if(!C64){C64=[];var P64=0xC96C5795D7870F42n;for(var n=0;n<256;n++){var c=BigInt(n);for(var k=0;k<8;k++)c=c&1n?P64^(c>>1n):c>>1n;C64.push(c)}}
  var c=0xFFFFFFFFFFFFFFFFn;for(var i=0;i<u.length;i++)c=C64[Number((c^BigInt(u[i]))&255n)]^(c>>8n);
  return c^0xFFFFFFFFFFFFFFFFn;
}

/* ---------- gzip: RFC 1952 around the browser's deflate (zlib's level 6, gzip's own default) ---------- */
var GZCAP=64*1048576; /* the most gunzip makes of one file: a few kilobytes that would unpack to gigabytes fill the disk instead of the page */
function stream(kind,u,de){ /* de: unpacking, which gives false past GZCAP */
  var cs=de?new DecompressionStream(kind):new CompressionStream(kind),w=cs.writable.getWriter();
  w.write(u).catch(function(){});w.close().catch(function(){});
  if(!de)return new Response(cs.readable).arrayBuffer().then(function(b){return new Uint8Array(b)});
  var rd=cs.readable.getReader(),parts=[],n=0;
  return (function more(){return rd.read().then(function(r){
    if(r.done)return concat(parts);
    n+=r.value.length;if(n>GZCAP){rd.cancel().catch(function(){});return false}
    parts.push(r.value);return more();
  })})();
}
function le32(x){return [x&255,x>>>8&255,x>>>16&255,x>>>24&255]}
function gzipOf(u,name,mtime,level){
  return stream('deflate-raw',u).then(function(d){
    var h=[0x1f,0x8b,8,name?8:0].concat(le32(Math.floor(mtime/1000)>>>0),[level===9?2:level===1?4:0,3]);
    if(name)h=h.concat(Array.from(TE.encode(name)),[0]);
    return concat([new Uint8Array(h),d,new Uint8Array(le32(crc32(u)).concat(le32(u.length)))]);
  });
}
function gzHead(u){ /* the header's fields, or null when it is no gzip data */
  if(u.length<18||u[0]!==0x1f||u[1]!==0x8b||u[2]!==8)return null;
  var f=u[3],i=10,name='';
  if(f&4)i+=2+(u[i]|u[i+1]<<8);
  if(f&8){var j=i;while(j<u.length&&u[j])j++;name=TD.decode(u.subarray(i,j));i=j+1}
  if(f&16){while(i<u.length&&u[i])i++;i++}
  if(f&2)i+=2;
  return {at:i,name:name,mtime:(u[4]|u[5]<<8|u[6]<<16|u[7]<<24)>>>0,xfl:u[8],size:(u[u.length-4]|u[u.length-3]<<8|u[u.length-2]<<16|u[u.length-1]<<24)>>>0};
}
function gunzipOf(u){ /* the data, or a promise of null when it is not gzip's or is damaged, false when it is more than GZCAP */
  var h=gzHead(u);if(!h)return Promise.resolve(null);
  return stream('deflate-raw',u.subarray(h.at,u.length-8),true).then(function(d){return d===false?false:crc32(d)===((u[u.length-8]|u[u.length-7]<<8|u[u.length-6]<<16|u[u.length-5]<<24)>>>0)?d:null},function(){return null});
}

/* ---------- bzip2: one Burrows-Wheeler block after another, two Huffman tables ---------- */
function BitW(){this.b=[];this.cur=0;this.n=0}
BitW.prototype.put=function(bits,v){for(var i=bits-1;i>=0;i--){this.cur=this.cur<<1|(v>>>i&1);if(++this.n===8){this.b.push(this.cur);this.cur=0;this.n=0}}};
BitW.prototype.bytes=function(){if(this.n)this.b.push(this.cur<<(8-this.n));return new Uint8Array(this.b)};
function bcrc(u,a,z){var c=0xFFFFFFFF;for(var i=a;i<z;i++)c=(c<<8^BCRC[(c>>>24^u[i])&255])>>>0;return ~c>>>0}
function huffLens(freq,max){ /* code lengths, none longer than max, as bzip2 makes them */
  var n=freq.length,F=freq.map(function(f){return f||1});
  for(;;){
    var nodes=F.map(function(f,i){return {w:f,i:i}}),len=new Array(n).fill(0);
    while(nodes.length>1){nodes.sort(function(a,b){return a.w-b.w});var a=nodes.shift(),b=nodes.shift();nodes.push({w:a.w+b.w,k:[a,b]})}
    (function walk(x,d){if(x.k){walk(x.k[0],d+1);walk(x.k[1],d+1)}else len[x.i]=Math.max(1,d)})(nodes[0],0);
    if(Math.max.apply(null,len)<=max)return len;
    F=F.map(function(f){return 1+(f>>1)});
  }
}
function codesOf(len){var c=new Array(len.length),v=0,mn=Math.min.apply(null,len),mx=Math.max.apply(null,len);for(var l=mn;l<=mx;l++){for(var i=0;i<len.length;i++)if(len[i]===l)c[i]=v++;v<<=1}return c}
function bwt(s){ /* the rotations of s sorted by prefix doubling: [last column, where s itself is] */
  var n=s.length,sa=new Int32Array(n),rk=new Int32Array(n),tmp=new Int32Array(n),i;
  for(i=0;i<n;i++){sa[i]=i;rk[i]=s[i]}
  for(var k=1;;k<<=1){
    var key=function(a,b){if(rk[a]!==rk[b])return rk[a]-rk[b];var x=rk[(a+k)%n],y=rk[(b+k)%n];return x-y};
    Array.prototype.sort.call(sa,key);
    tmp[sa[0]]=0;for(i=1;i<n;i++)tmp[sa[i]]=tmp[sa[i-1]]+(key(sa[i-1],sa[i])<0?1:0);
    for(i=0;i<n;i++)rk[i]=tmp[i];
    if(rk[sa[n-1]]===n-1||k>=n)break;
  }
  var L=new Uint8Array(n),o=0;for(i=0;i<n;i++){L[i]=s[(sa[i]+n-1)%n];if(sa[i]===0)o=i}
  return [L,o];
}
function bzip2Of(u,level){
  level=level||9;
  var W=new BitW();W.put(8,0x42);W.put(8,0x5A);W.put(8,0x68);W.put(8,0x30+level);
  var comb=0,max=level*100000-19,pos=0;
  while(pos<u.length){
    var blk=[],start=pos;
    while(pos<u.length&&blk.length<max-5){ /* the first run-length step: four alike, then how many more */
      var b=u[pos],r=1;while(r<255+4&&pos+r<u.length&&u[pos+r]===b&&r<259)r++;
      if(r>=4){blk.push(b,b,b,b,r-4);pos+=r}else{blk.push(b);pos++}
    }
    var crc=bcrc(u,start,pos);comb=((comb<<1|comb>>>31)^crc)>>>0;
    var bw=bwt(blk),last=bw[0],used=[],inUse=new Array(256).fill(false);
    for(var i=0;i<last.length;i++)inUse[last[i]]=true;
    for(i=0;i<256;i++)if(inUse[i])used.push(i);
    var mtf=used.slice(),syms=[],z=0,EOB=used.length+1;
    function flush(){if(!z)return;z--;for(;;){syms.push(z&1);if(z<2)break;z=(z-2)>>1}z=0}
    for(i=0;i<last.length;i++){var j=mtf.indexOf(last[i]);if(!j){z++;continue}flush();mtf.splice(j,1);mtf.unshift(last[i]);syms.push(j+1)}
    flush();syms.push(EOB);
    var alpha=used.length+2,freq=new Array(alpha).fill(0);syms.forEach(function(x){freq[x]++});
    var len=huffLens(freq,17),code=codesOf(len),nsel=Math.ceil(syms.length/50);
    W.put(24,0x314159);W.put(24,0x265359);W.put(32,crc);W.put(1,0);W.put(24,bw[1]);
    var big=0;for(i=0;i<16;i++)if(used.some(function(x){return x>>4===i}))big|=0x8000>>i;
    W.put(16,big);for(i=0;i<16;i++)if(big&(0x8000>>i)){var sm=0;for(j=0;j<16;j++)if(inUse[i*16+j])sm|=0x8000>>j;W.put(16,sm)}
    W.put(3,2);W.put(15,nsel);for(i=0;i<nsel;i++)W.put(1,0);
    for(var t=0;t<2;t++){var cur=len[0];W.put(5,cur);for(i=0;i<alpha;i++){while(cur<len[i]){W.put(2,2);cur++}while(cur>len[i]){W.put(2,3);cur--}W.put(1,0)}}
    syms.forEach(function(x){W.put(len[x],code[x])});
  }
  W.put(24,0x177245);W.put(24,0x385090);W.put(32,comb);
  return W.bytes();
}
function bunzip2Of(u){ /* the data, or null: bad tells why ('magic' or 'data') */
  var p=0;function bit(){if(p>>3>=u.length)throw 'data';var v=u[p>>3]>>(7-(p&7))&1;p++;return v}
  function bits(n){var v=0;while(n--)v=v*2+bit();return v}
  if(u.length<4||u[0]!==0x42||u[1]!==0x5A||u[2]!==0x68||u[3]<0x31||u[3]>0x39)return {bad:'magic'};
  var out=[],BLK=(u[3]-48)*100000,tot=0; /* BLK: the block size the header gives (blockSize100k): a longer block is bad data (BZ_DATA_ERROR) */
  try{
    for(;;){
      p=p+(p===0?32:0);
      var m1=bits(24),m2=bits(24);
      if(m1===0x177245&&m2===0x385090){bits(32);p=(p+7)&~7;if((p>>3)+4<=u.length&&u[p>>3]===0x42&&u[(p>>3)+1]===0x5A){p=p;continue}break}
      if(m1!==0x314159||m2!==0x265359)throw 'data';
      var crc=bits(32);if(bit())throw 'data';var orig=bits(24),big=bits(16),used=[];
      for(var i=0;i<16;i++)if(big&(0x8000>>i)){var sm=bits(16);for(var j=0;j<16;j++)if(sm&(0x8000>>j))used.push(i*16+j)}
      var ng=bits(3),ns=bits(15),sel=[],mt=[];for(i=0;i<ng;i++)mt.push(i);
      for(i=0;i<ns;i++){var k=0;while(bit())k++;var v=mt.splice(k,1)[0];mt.unshift(v);sel.push(v)}
      var alpha=used.length+2,T=[];
      for(var t=0;t<ng;t++){var L=[],c=bits(5);for(i=0;i<alpha;i++){while(bit())c+=bit()?-1:1;L.push(c)}
        var cd=codesOf(L),map={};for(i=0;i<alpha;i++)map[L[i]+':'+cd[i]]=i;T.push({map:map,min:Math.min.apply(null,L)})}
      var mtf=used.slice(),blk=[],run=0,rb=1,EOB=alpha-1,g=0,left=0,tab=null;
      for(;;){
        if(!left){tab=T[sel[g++]];left=50}left--;
        var l=0,cv=0,s;for(;;){cv=cv*2+bit();l++;if(l>=tab.min&&(s=tab.map[l+':'+cv])!==undefined)break;if(l>20)throw 'data'}
        if(s<=1){run+=rb<<s;rb*=2;if(run>BLK||rb>BLK*2)throw 'data';continue}
        if(run){if(blk.length+run>BLK)throw 'data';for(i=0;i<run;i++)blk.push(mtf[0]);run=0;rb=1}
        if(s===EOB)break;
        if(blk.length>=BLK)throw 'data';
        var x=mtf.splice(s-1,1)[0];mtf.unshift(x);blk.push(x);
      }
      var n=blk.length,cnt=new Array(256).fill(0),tt=new Int32Array(n);
      for(i=0;i<n;i++)cnt[blk[i]]++;
      var sum=0,base=[];for(i=0;i<256;i++){base[i]=sum;sum+=cnt[i]}
      for(i=0;i<n;i++)tt[base[blk[i]]++]=i;
      var idx=tt[orig],dec=[];for(i=0;i<n;i++){dec.push(blk[idx]);idx=tt[idx]}
      var room=LZMAX-tot,buf=new Uint8Array(Math.min(Math.max(dec.length*2,16),room+1)),on=0; /* the run-length step into bytes, checked as it goes:
                                                         a block of short runs can spell out far more than the cap (as xz's and zstd's LZMAX) */
      function put(b){if(on>=buf.length){if(buf.length>room)throw 'data';var nb=new Uint8Array(Math.min(buf.length*2,room+1));nb.set(buf);buf=nb}buf[on++]=b}
      for(i=0;i<dec.length;){var b=dec[i];put(b);if(i+3<dec.length&&dec[i+1]===b&&dec[i+2]===b&&dec[i+3]===b){put(b);put(b);put(b);for(var r=0;r<dec[i+4];r++)put(b);i+=5}else i++}
      if(on>room)throw 'data';
      var ou=buf.subarray(0,on);if(bcrc(ou,0,ou.length)!==crc)throw 'data';
      tot+=ou.length;
      out.push(ou);
    }
  }catch(e){return {bad:'data'}}
  return {data:concat(out)};
}

/* ---------- xz: the stream, its blocks of LZMA2 and their CRC64 ---------- */
function vli(x){var o=[];while(x>=0x80){o.push(x&0x7f|0x80);x=Math.floor(x/128)}o.push(x);return o}
function RcDec(u,i){this.u=u;this.i=i+1;this.range=0xFFFFFFFF;this.code=0;for(var k=0;k<4;k++)this.code=((this.code<<8)|u[this.i++])>>>0}
RcDec.prototype.bit=function(p,i){var v=p[i],bound=(this.range>>>11)*v,b;if(this.code<bound){this.range=bound;p[i]=v+((2048-v)>>5);b=0}else{this.code=(this.code-bound)>>>0;this.range=(this.range-bound)>>>0;p[i]=v-(v>>5);b=1}
  if(this.range<0x1000000){this.range=(this.range<<8)>>>0;this.code=((this.code<<8)|(this.u[this.i++]||0))>>>0}return b};
RcDec.prototype.direct=function(n){var r=0;for(var k=0;k<n;k++){this.range>>>=1;var b=this.code>=this.range?1:0;if(b)this.code=(this.code-this.range)>>>0;r=(r<<1)|b;if(this.range<0x1000000){this.range=(this.range<<8)>>>0;this.code=((this.code<<8)|(this.u[this.i++]||0))>>>0}}return r>>>0};
function lzProbs(){ /* every probability at its start, 1024 of 2048 */
  function a(n){return new Uint16Array(n).fill(1024)}
  function len(){return {c1:a(1),c2:a(1),lo:[a(8),a(8),a(8),a(8)],mid:[a(8),a(8),a(8),a(8)],hi:a(256)}}
  return {isMatch:a(192),isRep:a(12),g0:a(12),g1:a(12),g2:a(12),rep0Long:a(192),lit:a(0x300*8),slot:[a(64),a(64),a(64),a(64)],spec:a(115),align:a(16),len:len(),rep:len()};
}
function unlzma2(u,i,part,lim){ /* {data, end} from the LZMA2 chunks at i, or throws ('eof': the input ends first; 'mem': more than lim,
  by default LZMAX, bytes come out); part.data(): what came out so far */
  lim=lim===undefined?LZMAX:lim;var D=new Uint8Array(Math.min(65536,lim)),nD=0,p=null,S=null,lc=3,lp=0,pb=2;
  if(part)part.data=function(){return D.slice(0,nD)};
  function grow(b){if(nD===D.length){if(nD>=lim)throw 'mem';var N=new Uint8Array(Math.min(nD*2,lim));N.set(D);D=N}D[nD++]=b} /* the output, doubled as it fills */
  for(;;){
    var c=u[i++];if(c===undefined)throw 'eof';
    if(c===0)break;
    if(c===1||c===2){if(i+2>u.length)throw 'eof';var n=(u[i]<<8|u[i+1])+1;i+=2;for(var k=0;k<n&&i+k<u.length;k++)grow(u[i+k]);if(i+n>u.length)throw 'eof';i+=n;if(S)S.state=0;continue}
    if(c<0x80)throw 'lzma';
    if(i+(c>=0xC0?5:4)>u.length)throw 'eof';
    var un=((c&0x1F)<<16)+(u[i]<<8|u[i+1])+1,pk=(u[i+2]<<8|u[i+3])+1;i+=4;
    if(c>=0xC0){var pr=u[i++];lc=pr%9;pr=Math.floor(pr/9);lp=pr%5;pb=Math.floor(pr/5);if(lc+lp>4)throw 'lzma'}
    if(c>=0xA0||!S){p=lzProbs();if(lc!==3||lp!==0){p.lit=new Uint16Array(0x300<<(lc+lp)).fill(1024)}S={state:0,rep:[0,0,0,0]}}
    if(i+pk>u.length)throw 'eof';
    var rc=new RcDec(u,i),end=nD+un,pm=(1<<pb)-1;
    function tree(pr,n){var m=1;for(var k=0;k<n;k++)m=m<<1|rc.bit(pr,m);return m-(1<<n)}
    function rtree(pr,base,n){var m=1,r=0;for(var k=0;k<n;k++){var b=rc.bit(pr,base+m);m=m<<1|b;r|=b<<k}return r}
    function lend(L,ps){if(!rc.bit(L.c1,0))return 2+tree(L.lo[ps],3);if(!rc.bit(L.c2,0))return 10+tree(L.mid[ps],3);return 18+tree(L.hi,8)}
    while(nD<end){
      var pos=nD,ps=pos&pm,st=S.state;
      if(!rc.bit(p.isMatch,st*4+ps)){
        var prev=pos?D[pos-1]:0,base=0x300*(((pos&((1<<lp)-1))<<lc)+(prev>>(8-lc))),sym=1;
        if(st<7){while(sym<0x100)sym=sym<<1|rc.bit(p.lit,base+sym)}
        else{var mb=(D[pos-S.rep[0]-1]||0)<<1,off=0x100;while(sym<0x100){var mbit=mb&off;mb<<=1;var b=rc.bit(p.lit,base+off+mbit+sym);sym=sym<<1|b;off=b?mbit:off&~mbit}}
        grow(sym&255);S.state=st<4?0:st<10?st-3:st-6;continue;
      }
      var len;
      if(rc.bit(p.isRep,st)){
        if(!rc.bit(p.g0,st)){if(!rc.bit(p.rep0Long,st*4+ps)){S.state=st<7?9:11;grow(D[pos-S.rep[0]-1]);continue}}
        else{var dd;if(!rc.bit(p.g1,st)){dd=S.rep[1]}else{if(!rc.bit(p.g2,st)){dd=S.rep[2]}else{dd=S.rep[3];S.rep[3]=S.rep[2]}S.rep[2]=S.rep[1]}S.rep[1]=S.rep[0];S.rep[0]=dd}
        len=lend(p.rep,ps);S.state=st<7?8:11;
      }else{
        S.rep=[0,S.rep[0],S.rep[1],S.rep[2]];len=lend(p.len,ps);S.state=st<7?7:10;
        var sl=tree(p.slot[Math.min(len-2,3)],6),d=sl;
        if(sl>=4){var fb=(sl>>>1)-1;d=(2|(sl&1))<<fb;if(sl<14)d+=rtree(p.spec,d-sl-1,fb);else{d+=rc.direct(fb-4)<<4;d+=rtree(p.align,0,4)}}
        S.rep[0]=d;
      }
      if(S.rep[0]>=pos)throw 'data';
      for(var q=0;q<len;q++)grow(D[nD-S.rep[0]-1]);
    }
    if(nD!==end)throw 'data';
    i+=pk;
  }
  return {data:D.slice(0,nD),end:i};
}
/* ---------- zstd: libzstd 1.5.7's own compressor and a decoder for any frame, in zstd.js, loaded when first needed ---------- */
function zstdJs(fn){return P.load(['zstd.js']).then(function(ok){if(!ok||!D.zstdFrame)throw new Error('zstd.js did not load');return fn()})}
function zstdOf(u,lv,piped){return zstdJs(function(){return D.zstdFrame(u,lv,piped)})}
function unzstdOf(u){return zstdJs(function(){return D.unzstd(u)})}

/* ---------- xz's own LZMA2 encoder: liblzma 5.8.1's lz_encoder_mf.c (hc3, hc4 and bt4 match finders), lzma_encoder.c,
   lzma_encoder_optimum_normal.c and _fast.c and lzma2_encoder.c (BSD Zero Clause License), so that a file comes out as the real xz
   writes it, byte for byte (its hash is the CRC32 table, as liblzma's). The whole input is in the window at once, as when liblzma
   is given it all and told to finish ---------- */
var XZ_PRICE=(function(){var t=new Uint32Array(128);for(var i=8;i<2048;i+=16){var w=i,bc=0;for(var j=0;j<4;j++){w*=w;bc<<=1;while(w>=65536){w>>>=1;bc++}}t[i>>4]=176-15-bc}return t})();
function xzP(p,b){return XZ_PRICE[(p^((-b)&2047))>>4]}
function xzP0(p){return XZ_PRICE[p>>4]}
function xzP1(p){return XZ_PRICE[(p^2047)>>4]}
function xzTreeP(pr,o,bits,s){var r=0;s+=1<<bits;do{var b=s&1;s>>>=1;r+=xzP(pr[o+s],b)}while(s!==1);return r}
function xzRevP(pr,o,bits,s){var r=0,m=1;do{var b=s&1;s>>>=1;r+=xzP(pr[o+m],b);m=(m<<1)+b}while(--bits!==0);return r}
function xzSlot(d){if(d<4)return d;var i=31-Math.clz32(d);return i+i+((d>>>(i-1))&1)}
var XZ_PRESET=[[18,1,3,128,4],[20,1,4,128,8],[21,1,4,273,24],[22,1,4,273,48],[22,0,4,16,0],[23,0,4,32,0],[23,0,4,64,0],[24,0,4,64,0],[25,0,4,64,0],[26,0,4,64,0]]; /* dict 2^n, fast mode, hash bytes (hc3/hc4, else bt4), nice_len, depth */
function xzOptions(level,extreme){
  var p=XZ_PRESET[level],o={dictPow:p[0],fast:!!p[1],hb:p[2],bt:!p[1],nice:p[3],depth:p[4]};
  if(extreme){o.fast=false;o.bt=true;o.hb=4;if(level===3||level===5){o.nice=192;o.depth=0}else{o.nice=273;o.depth=512}}
  return o;
}
function XzRc(){this.low=0;this.cacheSize=1;this.range=0xFFFFFFFF;this.cache=0;this.out=[];this.q=[]}
/* rc_bit and rc_direct only queue a symbol; rc_encode codes the queue after each symbol of the stream, so a price table worked out
   meanwhile (length_update_prices) sees the probabilities as they were before it */
XzRc.prototype.bit=function(pr,i,b){this.q.push(pr,i,b)};
XzRc.prototype.run=function(){var q=this.q;for(var k=0;k<q.length;k+=3){if(q[k]===null)this.dbit(q[k+2]);else this.ebit(q[k],q[k+1],q[k+2])}this.q=[]};
XzRc.prototype.shift=function(){
  var lo=this.low%4294967296,hi=Math.floor(this.low/4294967296);
  if(lo<0xFF000000||hi!==0){do{this.out.push((this.cache+hi)&255);this.cache=255}while(--this.cacheSize!==0);this.cache=Math.floor(this.low/16777216)&255}
  this.cacheSize++;this.low=(this.low%16777216)*256;
};
XzRc.prototype.norm=function(){if(this.range<16777216){this.shift();this.range=this.range*256}};
XzRc.prototype.ebit=function(pr,i,b){this.norm();var p=pr[i];if(!b){this.range=(this.range>>>11)*p;pr[i]=p+((2048-p)>>5)}else{var bound=p*(this.range>>>11);this.low+=bound;this.range-=bound;pr[i]=p-(p>>5)}};
XzRc.prototype.tree=function(pr,o,bits,s){var m=1;do{var b=(s>>>--bits)&1;this.bit(pr,o+m,b);m=(m<<1)+b}while(bits!==0)};
XzRc.prototype.rev=function(pr,o,bits,s){var m=1;do{var b=s&1;s>>>=1;this.bit(pr,o+m,b);m=(m<<1)+b}while(--bits!==0)};
XzRc.prototype.direct=function(v,bits){do{this.q.push(null,0,(v>>>--bits)&1)}while(bits!==0)};
XzRc.prototype.dbit=function(b){this.norm();this.range=this.range>>>1;if(b)this.low+=this.range};
XzRc.prototype.flush=function(){this.run();this.norm();this.range=0xFFFFFFFF;for(var i=0;i<5;i++)this.shift();var o=this.out;this.low=0;this.cacheSize=1;this.range=0xFFFFFFFF;this.cache=0;this.out=[];return o};
XzRc.prototype.pending=function(){return this.cacheSize+4};

function xzMf(u,o){ /* the match finder over u: lz_encoder_prepare and lz_encoder_init */
  var n=u.length,cyc=Math.pow(2,o.dictPow)+1,hs=Math.pow(2,o.dictPow)-1;
  hs|=hs>>>1;hs|=hs>>>2;hs|=hs>>>4;hs|=hs>>>8;hs>>>=1;hs|=0xFFFF;if(hs>16777216)hs=o.hb===3?16777215:hs>>>1;
  var nice=Math.max(o.hb,o.nice),cnt=hs+1+1024+(o.hb>3?65536:0),sons=Math.min(cyc,n+1)*(o.bt?2:1);
  var buf=new Uint8Array(n+16);buf.set(u);
  return {buf:buf,readPos:0,readAhead:0,writePos:n,pending:0,offset:cyc,cyc:cyc,cpos:0,mask:hs,hb:o.hb,bt:o.bt,
    depth:o.depth||(o.bt?16+(nice>>>1):4+(nice>>>2)),nice:nice,hash:new Uint32Array(cnt),son:new Uint32Array(sons),
    mLen:new Uint32Array(275),mDist:new Uint32Array(275)};
}
function xzCmp(b,a1,a2,len,lim){while(len<lim&&b[a1+len]===b[a2+len])len++;return len}
function xzMovePos(mf){if(++mf.cpos===mf.cyc)mf.cpos=0;mf.readPos++}
function xzHcFind(mf,lim,pos,cur,cm,mc,best){
  var son=mf.son,b=mf.buf,depth=mf.depth,cp=mf.cpos;son[cp]=cm;
  for(;;){
    var delta=pos-cm;if(depth--===0||delta>=mf.cyc)return mc;
    var pb=cur-delta;cm=son[cp-delta+(delta>cp?mf.cyc:0)];
    if(b[pb+best]===b[cur+best]&&b[pb]===b[cur]){var len=xzCmp(b,pb,cur,1,lim);if(best<len){best=len;mf.mLen[mc]=len;mf.mDist[mc]=delta-1;mc++;if(len===lim)return mc}}
  }
}
function xzBtFind(mf,lim,pos,cur,cm,mc,best,find){
  var son=mf.son,b=mf.buf,depth=mf.depth,cp=mf.cpos,p0=(cp<<1)+1,p1=cp<<1,len0=0,len1=0;
  for(;;){
    var delta=pos-cm;
    if(depth--===0||delta>=mf.cyc){son[p0]=0;son[p1]=0;return mc}
    var pair=(cp-delta+(delta>cp?mf.cyc:0))<<1,pb=cur-delta,len=Math.min(len0,len1);
    if(b[pb+len]===b[cur+len]){
      len=xzCmp(b,pb,cur,len+1,lim);
      if(!find){if(len===lim){son[p1]=son[pair];son[p0]=son[pair+1];return mc}}
      else if(best<len){best=len;mf.mLen[mc]=len;mf.mDist[mc]=delta-1;mc++;if(len===lim){son[p1]=son[pair];son[p0]=son[pair+1];return mc}}
    }
    if(b[pb+len]<b[cur+len]){son[p1]=cm;p1=pair+1;cm=son[p1];len1=len}
    else{son[p0]=cm;p0=pair;cm=son[p0];len0=len}
  }
}
function xzHash(mf,cur){ /* hash_3_calc / hash_4_calc: [h2, h3, h] */
  var b=mf.buf,t=CRCT[b[cur]]^b[cur+1],h2=t&1023,t3=t^(b[cur+2]<<8);
  if(mf.hb===3)return [h2,0,(t3&mf.mask)>>>0];
  return [h2,t3&0xFFFF,((t3^(CRCT[b[cur+3]]<<5))&mf.mask)>>>0];
}
function xzFind(mf){ /* lzma_mf_hc3_find, _hc4_find, _bt4_find: the number of matches in mLen and mDist */
  var lim=mf.writePos-mf.readPos,lmin=mf.hb;
  if(mf.nice<=lim)lim=mf.nice;else if(lim<lmin){mf.readPos++;mf.pending++;return 0}
  var cur=mf.readPos,pos=mf.readPos+mf.offset,h=xzHash(mf,cur),H=mf.hash,b=mf.buf,mc=0,best,F3=1024,F4=1024+65536;
  if(mf.hb===3){
    var d2=pos-H[h[0]],cm=H[F3+h[2]];H[h[0]]=pos;H[F3+h[2]]=pos;best=2;
    if(d2<mf.cyc&&b[cur-d2]===b[cur]){best=xzCmp(b,cur-d2,cur,best,lim);mf.mLen[0]=best;mf.mDist[0]=d2-1;mc=1;if(best===lim){mf.son[mf.cpos]=cm;xzMovePos(mf);return 1}}
    mc=xzHcFind(mf,lim,pos,cur,cm,mc,best);xzMovePos(mf);return mc;
  }
  var e2=pos-H[h[0]],d3=pos-H[F3+h[1]],cm4=H[F4+h[2]];H[h[0]]=pos;H[F3+h[1]]=pos;H[F4+h[2]]=pos;best=1;
  if(e2<mf.cyc&&b[cur-e2]===b[cur]){best=2;mf.mLen[0]=2;mf.mDist[0]=e2-1;mc=1}
  if(e2!==d3&&d3<mf.cyc&&b[cur-d3]===b[cur]){best=3;mf.mDist[mc++]=d3-1;e2=d3}
  if(mc){best=xzCmp(b,cur-e2,cur,best,lim);mf.mLen[mc-1]=best;
    if(best===lim){if(mf.bt)xzBtFind(mf,lim,pos,cur,cm4,0,0,false);else mf.son[mf.cpos]=cm4;xzMovePos(mf);return mc}}
  if(best<3)best=3;
  mc=mf.bt?xzBtFind(mf,lim,pos,cur,cm4,mc,best,true):xzHcFind(mf,lim,pos,cur,cm4,mc,best);
  xzMovePos(mf);return mc;
}
function xzSkip(mf,amount){
  var H=mf.hash,F3=1024,F4=1024+65536;
  do{
    var lim=mf.writePos-mf.readPos;
    if(mf.bt){if(mf.nice<=lim)lim=mf.nice;else if(lim<4){mf.readPos++;mf.pending++;continue}}
    else if(lim<mf.hb){mf.readPos++;mf.pending++;continue}
    var cur=mf.readPos,pos=mf.readPos+mf.offset,h=xzHash(mf,cur),cm;
    if(mf.hb===3){cm=H[F3+h[2]];H[h[0]]=pos;H[F3+h[2]]=pos}
    else{cm=H[F4+h[2]];H[h[0]]=pos;H[F3+h[1]]=pos;H[F4+h[2]]=pos}
    if(mf.bt)xzBtFind(mf,lim,pos,cur,cm,0,0,false);else mf.son[mf.cpos]=cm;
    xzMovePos(mf);
  }while(--amount!==0);
}
function xzMfFind(mf,E){ /* lzma_mf_find: the longest, followed past nice_len */
  var count=xzFind(mf),best=0;
  if(count>0){best=mf.mLen[count-1];if(best===mf.nice){var lim=Math.min(mf.writePos-mf.readPos+1,273),p1=mf.readPos-1;best=xzCmp(mf.buf,p1,p1-mf.mDist[count-1]-1,best,lim)}}
  E.mc=count;mf.readAhead++;return best;
}
function xzMfSkip(mf,n){if(n){xzSkip(mf,n);mf.readAhead+=n}}

function xzLenEnc(){return {c:new Uint16Array(2),low:new Uint16Array(128),mid:new Uint16Array(128),high:new Uint16Array(256),prices:new Uint32Array(16*272),size:0,counters:new Uint32Array(16)}}
function xzLenPrices(L,ps){
  var ts=L.size;L.counters[ps]=ts;
  var a0=xzP0(L.c[0]),a1=xzP1(L.c[0]),b0=a1+xzP0(L.c[1]),b1=a1+xzP1(L.c[1]),o=ps*272,i;
  for(i=0;i<ts&&i<8;i++)L.prices[o+i]=a0+xzTreeP(L.low,ps*8,3,i);
  for(;i<ts&&i<16;i++)L.prices[o+i]=b0+xzTreeP(L.mid,ps*8,3,i-8);
  for(;i<ts;i++)L.prices[o+i]=b1+xzTreeP(L.high,0,8,i-16);
}
function xzLenReset(L,fast){L.c.fill(1024);L.low.fill(1024);L.mid.fill(1024);L.high.fill(1024);if(!fast)for(var ps=0;ps<4;ps++)xzLenPrices(L,ps)}
function xzEncoder(o){
  var E={fast:o.fast,rc:new XzRc(),uncomp:0,init:false,state:0,reps:[0,0,0,0],mc:0,longest:0,
    lit:new Uint16Array(0x300*8),isMatch:new Uint16Array(192),isRep:new Uint16Array(12),isRep0:new Uint16Array(12),isRep1:new Uint16Array(12),isRep2:new Uint16Array(12),
    isRep0Long:new Uint16Array(192),slot:new Uint16Array(256),special:new Uint16Array(114),align:new Uint16Array(16),mlen:xzLenEnc(),rlen:xzLenEnc(),
    slotPrices:new Uint32Array(256),distPrices:new Uint32Array(512),alignPrices:new Uint32Array(16),distTable:o.dictPow*2,optsEnd:0,optsCur:0,opts:[]};
  var nice=Math.max(o.hb,o.nice);E.mlen.size=E.rlen.size=nice+1-2;
  for(var i=0;i<4096;i++)E.opts.push({state:0,p1lit:false,prev2:false,posPrev2:0,backPrev2:0,price:0,posPrev:0,backPrev:0,backs:[0,0,0,0]});
  xzReset(E);return E;
}
function xzReset(E){ /* lzma_lzma_encoder_reset: lc 3, lp 0, pb 2 */
  E.rc=new XzRc();E.state=0;E.reps=[0,0,0,0];
  [E.lit,E.isMatch,E.isRep,E.isRep0,E.isRep1,E.isRep2,E.isRep0Long,E.slot,E.special,E.align].forEach(function(a){a.fill(1024)});
  xzLenReset(E.mlen,E.fast);xzLenReset(E.rlen,E.fast);
  E.matchPriceCount=0x7FFFFFFF;E.alignPriceCount=0x7FFFFFFF;E.optsEnd=0;E.optsCur=0;
}
function xzLitOff(pos,prev){return 0x300*(prev>>5)} /* literal_subcoder with lc 3, lp 0 */
function xzLength(E,L,ps,len){
  var rc=E.rc;len-=2;
  if(len<8){rc.bit(L.c,0,0);rc.tree(L.low,ps*8,3,len)}
  else{rc.bit(L.c,0,1);len-=8;if(len<8){rc.bit(L.c,1,0);rc.tree(L.mid,ps*8,3,len)}else{rc.bit(L.c,1,1);rc.tree(L.high,0,8,len-8)}}
  if(!E.fast&&--L.counters[ps]===0)xzLenPrices(L,ps);
}
function xzEncodeSymbol(E,mf,back,len,position){
  var rc=E.rc,ps=position&3,st=E.state;
  if(back===0xFFFFFFFF){
    rc.bit(E.isMatch,st*16+ps,0);
    var at=mf.readPos-mf.readAhead,cb=mf.buf[at],so=xzLitOff(position,mf.buf[at-1]);
    if(st<7){E.state=st<=3?0:st-3;rc.tree(E.lit,so,8,cb)}
    else{E.state=st<=9?st-3:st-6;var mb=mf.buf[at-E.reps[0]-1],off=0x100,sym=cb+0x100;
      do{mb<<=1;var mbit=mb&off,idx=off+mbit+(sym>>>8),bit=(sym>>>7)&1;rc.bit(E.lit,so+idx,bit);sym<<=1;off&=~(mb^sym)}while(sym<0x10000)}
  }else{
    rc.bit(E.isMatch,st*16+ps,1);
    if(back<4){
      rc.bit(E.isRep,st,1);
      if(back===0){rc.bit(E.isRep0,st,0);rc.bit(E.isRep0Long,st*16+ps,len!==1?1:0)}
      else{var dist=E.reps[back];rc.bit(E.isRep0,st,1);
        if(back===1)rc.bit(E.isRep1,st,0);else{rc.bit(E.isRep1,st,1);rc.bit(E.isRep2,st,back-2);if(back===3)E.reps[3]=E.reps[2];E.reps[2]=E.reps[1]}
        E.reps[1]=E.reps[0];E.reps[0]=dist}
      if(len===1)E.state=st<7?9:11;else{xzLength(E,E.rlen,ps,len);E.state=st<7?8:11}
    }else{
      rc.bit(E.isRep,st,0);
      var d=back-4;E.state=st<7?7:10;xzLength(E,E.mlen,ps,len);
      var sl=xzSlot(d),ds=len<6?len-2:3;rc.tree(E.slot,ds*64,6,sl);
      if(sl>=4){var fb=(sl>>>1)-1,base=(2|(sl&1))<<fb,red=d-base;
        if(sl<14)rc.rev(E.special,base-sl-1,fb,red);else{rc.direct(red>>>4,fb-4);rc.rev(E.align,0,4,red&15);E.alignPriceCount++}}
      E.reps[3]=E.reps[2];E.reps[2]=E.reps[1];E.reps[1]=E.reps[0];E.reps[0]=d;E.matchPriceCount++;
    }
  }
  mf.readAhead-=len;
}

/* lzma_encoder_optimum_normal.c */
function xzLitPrice(E,pos,prev,matchMode,mb,sym){
  var so=xzLitOff(pos,prev),pr=E.lit;
  if(!matchMode)return xzTreeP(pr,so,8,sym);
  var r=0,off=0x100;sym+=0x100;
  do{mb<<=1;var mbit=mb&off,idx=off+mbit+(sym>>>8),bit=(sym>>>7)&1;r+=xzP(pr[so+idx],bit);sym<<=1;off&=~(mb^sym)}while(sym<0x10000);
  return r;
}
function xzLenPrice(L,len,ps){return L.prices[ps*272+len-2]}
function xzShortRepPrice(E,st,ps){return xzP0(E.isRep0[st])+xzP0(E.isRep0Long[st*16+ps])}
function xzPureRepPrice(E,ri,st,ps){
  if(ri===0)return xzP0(E.isRep0[st])+xzP1(E.isRep0Long[st*16+ps]);
  var p=xzP1(E.isRep0[st]);
  if(ri===1)return p+xzP0(E.isRep1[st]);
  return p+xzP1(E.isRep1[st])+xzP(E.isRep2[st],ri-2);
}
function xzRepPrice(E,ri,len,st,ps){return xzLenPrice(E.rlen,len,ps)+xzPureRepPrice(E,ri,st,ps)}
function xzDistLenPrice(E,dist,len,ps){
  var ds=len<6?len-2:3,p;
  if(dist<128)p=E.distPrices[ds*128+dist];
  else p=E.slotPrices[ds*64+xzSlot(dist)]+E.alignPrices[dist&15];
  return p+xzLenPrice(E.mlen,len,ps);
}
function xzFillDist(E){
  for(var ds=0;ds<4;ds++){
    for(var sl=0;sl<E.distTable;sl++)E.slotPrices[ds*64+sl]=xzTreeP(E.slot,ds*64,6,sl);
    for(sl=14;sl<E.distTable;sl++)E.slotPrices[ds*64+sl]+=(((sl>>>1)-1)-4)<<4;
    for(var i=0;i<4;i++)E.distPrices[ds*128+i]=E.slotPrices[ds*64+i];
  }
  for(i=4;i<128;i++){
    var s=xzSlot(i),fb=(s>>>1)-1,base=(2|(s&1))<<fb,pr=xzRevP(E.special,base-s-1,fb,i-base);
    for(ds=0;ds<4;ds++)E.distPrices[ds*128+i]=pr+E.slotPrices[ds*64+s];
  }
  E.matchPriceCount=0;
}
function xzFillAlign(E){for(var i=0;i<16;i++)E.alignPrices[i]=xzRevP(E.align,0,4,i);E.alignPriceCount=0}
var XZ_INF=1073741824;
function xzMakeLit(o){o.backPrev=0xFFFFFFFF;o.p1lit=false}
function xzBackward(E,cur){
  var O=E.opts;E.optsEnd=cur;var posMem=O[cur].posPrev,backMem=O[cur].backPrev;
  do{
    if(O[cur].p1lit){xzMakeLit(O[posMem]);O[posMem].posPrev=posMem-1;
      if(O[cur].prev2){O[posMem-1].p1lit=false;O[posMem-1].posPrev=O[cur].posPrev2;O[posMem-1].backPrev=O[cur].backPrev2}}
    var pp=posMem,bc=backMem;backMem=O[pp].backPrev;posMem=O[pp].posPrev;O[pp].backPrev=bc;O[pp].posPrev=cur;cur=pp;
  }while(cur!==0);
  E.optsCur=O[0].posPrev;return [O[0].posPrev,O[0].backPrev];
}
function xzUpdLit(s){return s<=3?0:s<=9?s-3:s-6}
function xzHelper1(E,mf,res,position){
  var nice=mf.nice,lenMain,mc,O=E.opts,b=mf.buf;
  if(mf.readAhead===0)lenMain=xzMfFind(mf,E);else{lenMain=E.longest}
  mc=E.mc;
  var avail=Math.min(mf.writePos-mf.readPos+1,273);
  if(avail<2){res[0]=0xFFFFFFFF;res[1]=1;return -1}
  var buf=mf.readPos-1,repLens=[0,0,0,0],rmax=0;
  for(var i=0;i<4;i++){var bb=buf-E.reps[i]-1;if(b[buf]!==b[bb]||b[buf+1]!==b[bb+1]){repLens[i]=0;continue}repLens[i]=xzCmp(b,buf,bb,2,avail);if(repLens[i]>repLens[rmax])rmax=i}
  if(repLens[rmax]>=nice){res[0]=rmax;res[1]=repLens[rmax];xzMfSkip(mf,res[1]-1);return -1}
  if(lenMain>=nice){res[0]=mf.mDist[mc-1]+4;res[1]=lenMain;xzMfSkip(mf,lenMain-1);return -1}
  var cb=b[buf],mb=b[buf-E.reps[0]-1];
  if(lenMain<2&&cb!==mb&&repLens[rmax]<2){res[0]=0xFFFFFFFF;res[1]=1;return -1}
  O[0].state=E.state;var st=E.state,ps=position&3;
  O[1].price=xzP0(E.isMatch[st*16+ps])+xzLitPrice(E,position,b[buf-1],st>=7,mb,cb);xzMakeLit(O[1]);
  var matchPrice=xzP1(E.isMatch[st*16+ps]),repMatchPrice=matchPrice+xzP1(E.isRep[st]);
  if(mb===cb){var srp=repMatchPrice+xzShortRepPrice(E,st,ps);if(srp<O[1].price){O[1].price=srp;O[1].backPrev=0;O[1].p1lit=false}}
  var lenEnd=Math.max(lenMain,repLens[rmax]);
  if(lenEnd<2){res[0]=O[1].backPrev;res[1]=1;return -1}
  O[1].posPrev=0;for(i=0;i<4;i++)O[0].backs[i]=E.reps[i];
  var len=lenEnd;do{O[len].price=XZ_INF}while(--len>=2);
  for(i=0;i<4;i++){
    var rl=repLens[i];if(rl<2)continue;
    var price=repMatchPrice+xzPureRepPrice(E,i,st,ps);
    do{var cl=price+xzLenPrice(E.rlen,rl,ps);if(cl<O[rl].price){O[rl].price=cl;O[rl].posPrev=0;O[rl].backPrev=i;O[rl].p1lit=false}}while(--rl>=2);
  }
  var nmp=matchPrice+xzP0(E.isRep[st]);
  len=repLens[0]>=2?repLens[0]+1:2;
  if(len<=lenMain){
    i=0;while(len>mf.mLen[i])i++;
    for(;;len++){
      var dist=mf.mDist[i],c2=nmp+xzDistLenPrice(E,dist,len,ps);
      if(c2<O[len].price){O[len].price=c2;O[len].posPrev=0;O[len].backPrev=dist+4;O[len].p1lit=false}
      if(len===mf.mLen[i])if(++i===mc)break;
    }
  }
  return lenEnd;
}
function xzHelper2(E,mf,reps,buf,lenEnd,position,cur,nice,availFull){
  var O=E.opts,b=mf.buf,mc=E.mc,newLen=E.longest,posPrev=O[cur].posPrev,st,i;
  if(O[cur].p1lit){
    posPrev--;
    if(O[cur].prev2){st=O[O[cur].posPrev2].state;if(O[cur].backPrev2<4)st=st<7?8:11;else st=st<7?7:10}
    else st=O[posPrev].state;
    st=xzUpdLit(st);
  }else st=O[posPrev].state;
  if(posPrev===cur-1){if(O[cur].backPrev===0)st=st<7?9:11;else st=xzUpdLit(st)}
  else{
    var pos;
    if(O[cur].p1lit&&O[cur].prev2){posPrev=O[cur].posPrev2;pos=O[cur].backPrev2;st=st<7?8:11}
    else{pos=O[cur].backPrev;if(pos<4)st=st<7?8:11;else st=st<7?7:10}
    if(pos<4){reps[0]=O[posPrev].backs[pos];for(i=1;i<=pos;i++)reps[i]=O[posPrev].backs[i-1];for(;i<4;i++)reps[i]=O[posPrev].backs[i]}
    else{reps[0]=pos-4;for(i=1;i<4;i++)reps[i]=O[posPrev].backs[i-1]}
  }
  O[cur].state=st;for(i=0;i<4;i++)O[cur].backs[i]=reps[i];
  var curPrice=O[cur].price,cb=b[buf],mb=b[buf-reps[0]-1],ps=position&3;
  var c1=curPrice+xzP0(E.isMatch[st*16+ps])+xzLitPrice(E,position,b[buf-1],st>=7,mb,cb),nextLit=false;
  if(c1<O[cur+1].price){O[cur+1].price=c1;O[cur+1].posPrev=cur;xzMakeLit(O[cur+1]);nextLit=true}
  var matchPrice=curPrice+xzP1(E.isMatch[st*16+ps]),repMatchPrice=matchPrice+xzP1(E.isRep[st]);
  if(mb===cb&&!(O[cur+1].posPrev<cur&&O[cur+1].backPrev===0)){
    var srp=repMatchPrice+xzShortRepPrice(E,st,ps);
    if(srp<=O[cur+1].price){O[cur+1].price=srp;O[cur+1].posPrev=cur;O[cur+1].backPrev=0;O[cur+1].p1lit=false;nextLit=true}
  }
  if(availFull<2)return lenEnd;
  var avail=Math.min(availFull,nice),st2,psn,off,cl;
  if(!nextLit&&mb!==cb){
    var bb=buf-reps[0]-1,lim=Math.min(availFull,nice+1),lt=xzCmp(b,buf,bb,1,lim)-1;
    if(lt>=2){
      st2=xzUpdLit(st);psn=(position+1)&3;
      var nrmp=c1+xzP1(E.isMatch[st2*16+psn])+xzP1(E.isRep[st2]);
      off=cur+1+lt;while(lenEnd<off)O[++lenEnd].price=XZ_INF;
      cl=nrmp+xzRepPrice(E,0,lt,st2,psn);
      if(cl<O[off].price){O[off].price=cl;O[off].posPrev=cur+1;O[off].backPrev=0;O[off].p1lit=true;O[off].prev2=false}
    }
  }
  var startLen=2;
  for(var ri=0;ri<4;ri++){
    var bk=buf-reps[ri]-1;
    if(b[buf]!==b[bk]||b[buf+1]!==b[bk+1])continue;
    var lt2=xzCmp(b,buf,bk,2,avail);
    while(lenEnd<cur+lt2)O[++lenEnd].price=XZ_INF;
    var ltt=lt2,price=repMatchPrice+xzPureRepPrice(E,ri,st,ps);
    do{cl=price+xzLenPrice(E.rlen,lt2,ps);if(cl<O[cur+lt2].price){O[cur+lt2].price=cl;O[cur+lt2].posPrev=cur;O[cur+lt2].backPrev=ri;O[cur+lt2].p1lit=false}}while(--lt2>=2);
    lt2=ltt;
    if(ri===0)startLen=lt2+1;
    var l2=lt2+1,lim2=Math.min(availFull,l2+nice);
    if(l2<lim2)l2=xzCmp(b,buf,bk,l2,lim2);
    l2-=lt2+1;
    if(l2>=2){
      st2=st<7?8:11;psn=(position+lt2)&3;
      var clp=price+xzLenPrice(E.rlen,lt2,ps)+xzP0(E.isMatch[st2*16+psn])+xzLitPrice(E,position+lt2,b[buf+lt2-1],true,b[bk+lt2],b[buf+lt2]);
      st2=xzUpdLit(st2);psn=(position+lt2+1)&3;
      var nrmp2=clp+xzP1(E.isMatch[st2*16+psn])+xzP1(E.isRep[st2]);
      off=cur+lt2+1+l2;while(lenEnd<off)O[++lenEnd].price=XZ_INF;
      cl=nrmp2+xzRepPrice(E,0,l2,st2,psn);
      if(cl<O[off].price){O[off].price=cl;O[off].posPrev=cur+lt2+1;O[off].backPrev=0;O[off].p1lit=true;O[off].prev2=true;O[off].posPrev2=cur;O[off].backPrev2=ri}
    }
  }
  if(newLen>avail){newLen=avail;mc=0;while(newLen>mf.mLen[mc])mc++;mf.mLen[mc++]=newLen}
  if(newLen>=startLen){
    var nmp=matchPrice+xzP0(E.isRep[st]);
    while(lenEnd<cur+newLen)O[++lenEnd].price=XZ_INF;
    i=0;while(startLen>mf.mLen[i])i++;
    for(var lt3=startLen;;lt3++){
      var cbk=mf.mDist[i],c3=nmp+xzDistLenPrice(E,cbk,lt3,ps);
      if(c3<O[cur+lt3].price){O[cur+lt3].price=c3;O[cur+lt3].posPrev=cur;O[cur+lt3].backPrev=cbk+4;O[cur+lt3].p1lit=false}
      if(lt3===mf.mLen[i]){
        var bk3=buf-cbk-1,l3=lt3+1,lim3=Math.min(availFull,l3+nice);
        if(l3<lim3)l3=xzCmp(b,buf,bk3,l3,lim3);
        l3-=lt3+1;
        if(l3>=2){
          st2=st<7?7:10;psn=(position+lt3)&3;
          var clp3=c3+xzP0(E.isMatch[st2*16+psn])+xzLitPrice(E,position+lt3,b[buf+lt3-1],true,b[bk3+lt3],b[buf+lt3]);
          st2=xzUpdLit(st2);psn=(psn+1)&3;
          var nrmp3=clp3+xzP1(E.isMatch[st2*16+psn])+xzP1(E.isRep[st2]);
          off=cur+lt3+1+l3;while(lenEnd<off)O[++lenEnd].price=XZ_INF;
          c3=nrmp3+xzRepPrice(E,0,l3,st2,psn);
          if(c3<O[off].price){O[off].price=c3;O[off].posPrev=cur+lt3+1;O[off].backPrev=0;O[off].p1lit=true;O[off].prev2=true;O[off].posPrev2=cur;O[off].backPrev2=cbk+4}
        }
        if(++i===mc)break;
      }
    }
  }
  return lenEnd;
}
function xzOptimumNormal(E,mf,res,position){
  var O=E.opts;
  if(E.optsEnd!==E.optsCur){res[1]=O[E.optsCur].posPrev-E.optsCur;res[0]=O[E.optsCur].backPrev;E.optsCur=O[E.optsCur].posPrev;return}
  if(mf.readAhead===0){if(E.matchPriceCount>=128)xzFillDist(E);if(E.alignPriceCount>=16)xzFillAlign(E)}
  var lenEnd=xzHelper1(E,mf,res,position);
  if(lenEnd===-1)return;
  var reps=E.reps.slice(),cur;
  for(cur=1;cur<lenEnd;cur++){
    E.longest=xzMfFind(mf,E);
    if(E.longest>=mf.nice)break;
    lenEnd=xzHelper2(E,mf,reps,mf.readPos-1,lenEnd,position+cur,cur,mf.nice,Math.min(mf.writePos-mf.readPos+1,4096-1-cur));
  }
  var r=xzBackward(E,cur);res[1]=r[0];res[0]=r[1];
}
/* lzma_encoder_optimum_fast.c */
function xzChangePair(small,big){return (big>>>7)>small}
function xzOptimumFast(E,mf,res){
  var nice=mf.nice,lenMain,mc,b=mf.buf;
  if(mf.readAhead===0){lenMain=xzMfFind(mf,E);mc=E.mc}else{lenMain=E.longest;mc=E.mc}
  var buf=mf.readPos-1,avail=Math.min(mf.writePos-mf.readPos+1,273);
  if(avail<2){res[0]=0xFFFFFFFF;res[1]=1;return}
  var repLen=0,repIndex=0;
  for(var i=0;i<4;i++){var bb=buf-E.reps[i]-1;if(b[buf]!==b[bb]||b[buf+1]!==b[bb+1])continue;var len=xzCmp(b,buf,bb,2,avail);
    if(len>=nice){res[0]=i;res[1]=len;xzMfSkip(mf,len-1);return}if(len>repLen){repIndex=i;repLen=len}}
  if(lenMain>=nice){res[0]=mf.mDist[mc-1]+4;res[1]=lenMain;xzMfSkip(mf,lenMain-1);return}
  var backMain=0;
  if(lenMain>=2){backMain=mf.mDist[mc-1];
    while(mc>1&&lenMain===mf.mLen[mc-2]+1){if(!xzChangePair(mf.mDist[mc-2],backMain))break;mc--;lenMain=mf.mLen[mc-1];backMain=mf.mDist[mc-1]}
    if(lenMain===2&&backMain>=0x80)lenMain=1}
  if(repLen>=2){if(repLen+1>=lenMain||(repLen+2>=lenMain&&backMain>512)||(repLen+3>=lenMain&&backMain>32768)){res[0]=repIndex;res[1]=repLen;xzMfSkip(mf,repLen-1);return}}
  if(lenMain<2||avail<=2){res[0]=0xFFFFFFFF;res[1]=1;return}
  E.longest=xzMfFind(mf,E);
  if(E.longest>=2){var nd=mf.mDist[E.mc-1];
    if((E.longest>=lenMain&&nd<backMain)||(E.longest===lenMain+1&&!xzChangePair(backMain,nd))||(E.longest>lenMain+1)||(E.longest+1>=lenMain&&lenMain>=3&&xzChangePair(nd,backMain))){res[0]=0xFFFFFFFF;res[1]=1;return}}
  buf++;var limit=Math.max(2,lenMain-1);
  for(i=0;i<4;i++){var bk=buf-E.reps[i]-1,k=0;while(k<limit&&b[buf+k]===b[bk+k])k++;if(k===limit){res[0]=0xFFFFFFFF;res[1]=1;return}}
  res[0]=backMain+4;res[1]=lenMain;xzMfSkip(mf,lenMain-2);
}
/* lzma_lzma_encode, for one LZMA2 chunk: until limit, or the output nears 64 KiB, or the input ends */
function xzEncodeChunk(E,mf,limit){
  if(!E.init){xzMfSkip(mf,1);mf.readAhead=0;E.rc.bit(E.isMatch,0,0);E.rc.tree(E.lit,0,8,mf.buf[0]);E.uncomp++;E.init=true;E.rc.run()}
  var res=[0,0];
  for(;;){
    if(mf.readPos-mf.readAhead>=limit||E.rc.out.length+E.rc.pending()>=65536-4097)break;
    if(mf.readPos>=mf.writePos&&mf.readAhead===0)break;
    if(E.fast)xzOptimumFast(E,mf,res);else xzOptimumNormal(E,mf,res,E.uncomp%4294967296);
    xzEncodeSymbol(E,mf,res[0],res[1],E.uncomp%4294967296);
    E.uncomp+=res[1];E.rc.run();
  }
  return E.rc.flush();
}
function xzLzma2(u,o){ /* lzma2_encode: the chunks, then the end marker */
  var mf=xzMf(u,o),E=xzEncoder(o),out=[],props=true,dictReset=true,stateReset=false,total=0;
  for(;;){
    if(mf.writePos-mf.readPos+mf.readAhead===0){out.push(new Uint8Array([0]));break}
    if(stateReset)xzReset(E);
    var start=mf.readPos-mf.readAhead,limit=start+2097152-273,c=xzEncodeChunk(E,mf,limit),un=mf.readPos-mf.readAhead-start;
    if(c.length>=un){
      un+=mf.readAhead;mf.readAhead=0;
      out.push(new Uint8Array([dictReset?1:2,(un-1)>>8,(un-1)&255]),u.subarray(mf.readPos-un,mf.readPos));
      dictReset=false;stateReset=true;continue;
    }
    var h=props?(dictReset?0xE0:0xC0):(stateReset?0xA0:0x80),hd=[h+((un-1)>>>16),(un-1)>>8&255,(un-1)&255,(c.length-1)>>8,(c.length-1)&255];
    if(props)hd.push(0x5D);
    out.push(new Uint8Array(hd),new Uint8Array(c));props=false;stateReset=false;dictReset=false;
  }
  var n=0;out.forEach(function(a){n+=a.length});var r=new Uint8Array(n),k=0;out.forEach(function(a){r.set(a,k);k+=a.length});return r;
}
function xzOf(u,lv,extreme,mt){ /* lv 0 to 9 (-e extreme); mt: the threaded mode xz 5.8.1 uses unless told -T1, whose block headers give both
  sizes, in room kept for a full block's (lzma_block_header_size of block_size and its bound), and which starts a block every 3 dictionaries */
  var o=xzOptions(lv===undefined?6:lv,!!extreme),head=[0xFD,0x37,0x7A,0x58,0x5A,0,0,4].concat(le32(crc32(new Uint8Array([0,4])))),parts=[new Uint8Array(head)],recs=[];
  var bs=Math.max(3*Math.pow(2,o.dictPow),1048576),hroom=(2+vli(bs+Math.ceil(bs/65536)*3+1+92).length+vli(bs).length+3+3)&~3;
  for(var a=0;a<u.length;a+=mt===false?u.length:bs){
    var blk=u.subarray(a,mt===false?u.length:Math.min(u.length,a+bs)),data=xzLzma2(blk,o),h=[mt===false?0:0xC0];
    if(mt!==false)h=h.concat(vli(data.length),vli(blk.length));
    h.push(0x21,1,2*(o.dictPow-12));
    var hs=mt===false?(h.length+1+3)&~3:hroom;while(h.length+1<hs)h.push(0);
    h=[hs/4].concat(h);h=h.concat(le32(crc32(new Uint8Array(h))));
    var pad=(4-data.length%4)%4,c=crc64(blk),ck=[];for(var k=0;k<8;k++)ck.push(Number((c>>BigInt(8*k))&255n));
    parts.push(new Uint8Array(h),data,new Uint8Array(pad),new Uint8Array(ck));
    recs.push([h.length+data.length+8,blk.length]);
  }
  var idx=[0].concat(vli(recs.length));recs.forEach(function(r){idx=idx.concat(vli(r[0]),vli(r[1]))});
  while(idx.length%4)idx.push(0);idx=idx.concat(le32(crc32(new Uint8Array(idx))));
  var bk=idx.length/4-1,ft=le32(bk).concat([0,4]);
  parts.push(new Uint8Array(idx),new Uint8Array(le32(crc32(new Uint8Array(ft))).concat(ft,[0x59,0x5A])));
  return concat(parts);
}
function unxzOf(u){
  if(u.length<12||u[0]!==0xFD||u[1]!==0x37||u[2]!==0x7A||u[3]!==0x58||u[4]!==0x5A||u[5])return {bad:'magic'};
  var i=12,out=[],tot=0,blocks=0,chk=u[7]&15,csz={0:0,1:4,4:8,10:32}[chk];
  try{
    while(u[i]){ /* a block; 0 starts the index */
      blocks++;var hs=(u[i]+1)*4,st=i,fl=u[i+1];i+=2;
      if(fl&0x40)while(u[i++]&0x80);if(fl&0x80)while(u[i++]&0x80); /* the sizes it may give */
      if((fl&3)!==0||u[i]!==0x21)throw 'lzma'; /* LZMA2 alone, no other filter */
      i=st+hs;
      var part={},r=unlzma2(u,i,part,LZMAX-tot);i=r.end;out.push(r.data);tot+=r.data.length;part=null;
      while(i%4)i++;i+=csz||0;
    }
    if(i>=u.length)throw 'eof';
    var n=0,sh=0,k=i+1;do{if(k>=u.length)throw 'eof';n+=(u[k]&0x7F)*Math.pow(2,sh);sh+=7}while(u[k++]&0x80); /* the index: its records, padding and CRC32, then the 12-byte footer, all there */
    for(var q=0;q<2*n;q++)do{if(k>=u.length)throw 'eof'}while(u[k++]&0x80);
    while((k-i)%4)k++;if(k+4+12>u.length)throw 'eof';
  }catch(e){if(e==='mem')return {bad:'mem',data:new Uint8Array(0)};if(part&&part.data)out.push(part.data());return {bad:e==='lzma'?'lzma':e==='eof'?'eof':'data',data:concat(out)}} /* the data so far comes out first */
  return {data:concat(out),blocks:blocks};
}
/* ---------- lzma (xz --format=lzma): the old .lzma file, liblzma's alone_encoder.c and alone_decoder.c: a 13-byte header (lc, lp
   and pb; the dictionary size; the size, which the encoder leaves unknown) and one LZMA1 stream ended by its end-of-payload marker ---------- */
function xzLzma1(u,o){ /* lzma_lzma_encode with no limit (LZMA1): encode_init's first literal, every symbol, then encode_eopm and rc_flush */
  var mf=xzMf(u,o),E=xzEncoder(o),rc=E.rc,res=[0,0];
  if(u.length){xzMfSkip(mf,1);mf.readAhead=0;rc.bit(E.isMatch,0,0);rc.tree(E.lit,0,8,mf.buf[0]);E.uncomp++;rc.run()}
  while(mf.readPos<mf.writePos||mf.readAhead!==0){
    if(E.fast)xzOptimumFast(E,mf,res);else xzOptimumNormal(E,mf,res,E.uncomp%4294967296);
    xzEncodeSymbol(E,mf,res[0],res[1],E.uncomp%4294967296);
    E.uncomp+=res[1];rc.run();
  }
  var st=E.state,ps=E.uncomp&3; /* the marker: a match of length 2 at distance 0xFFFFFFFF (slot 63) */
  rc.bit(E.isMatch,st*16+ps,1);rc.bit(E.isRep,st,0);E.state=st<7?7:10;xzLength(E,E.mlen,ps,2);
  rc.tree(E.slot,0,6,63);rc.direct(0x3FFFFFFF>>>4,26);rc.rev(E.align,0,4,15);
  return new Uint8Array(rc.flush());
}
function lzmaOf(u,lv,extreme){
  var o=xzOptions(lv===undefined?6:lv,!!extreme);
  return concat([new Uint8Array([0x5D].concat(le32(Math.pow(2,o.dictPow)),[255,255,255,255,255,255,255,255])),xzLzma1(u,o)]);
}
var LZMAX=128<<20; /* the most unlzmaOf gives out, as zstd's OUTMAX */
function isLzma(u){ /* xz's is_format_lzma: lc/lp/pb that can be, a dictionary of 2^n or 2^n+2^(n-1) bytes, a size unknown or under 256 GiB */
  if(u.length<13||u[0]>224)return false;
  var lc=u[0]%9,lp=Math.floor(u[0]/9)%5;if(lc+lp>4)return false;
  var d=(u[1]|u[2]<<8|u[3]<<16|u[4]<<24)>>>0;
  if(d!==0xFFFFFFFF){var e=d-1;e|=e>>>2;e|=e>>>3;e|=e>>>4;e|=e>>>8;e|=e>>>16;e=(e>>>0)+1;if(e!==d)return false} /* as xz rounds it */
  var unk=true;for(var k=5;k<13;k++)if(u[k]!==255)unk=false;
  return unk||(u[12]===0&&u[11]===0&&u[10]===0&&u[9]<64);
}
function unlzmaOf(u,lim,at){ /* {data, end}, or {bad} (and the data so far): 'magic' not a .lzma file, 'eof' it ends too soon, 'data' corrupt, 'mem'
  past lim (by default LZMAX) bytes of output (and none of it), where the real program would go on: what the page cannot hold.
  at: an lzip member's stream starts there, with lzip's lc 3, lp 0, pb 2 and no size (end is then where it ends in u) */
  if(at===undefined&&!isLzma(u))return {bad:'magic'};
  var pr=at===undefined?u[0]:0x5D,lc=pr%9,lp=Math.floor(pr/9)%5,pb=Math.floor(pr/45),unk=true,size=0;
  if(at===undefined)for(var k=5;k<13;k++)if(u[k]!==255)unk=false;
  if(!unk)for(k=12;k>=5;k--)size=size*256+u[k];
  lim=lim===undefined?LZMAX:lim;var i=at===undefined?13:at,over=0,range=0xFFFFFFFF,code=0,D=new Uint8Array(Math.min(65536,lim)),nD=0;
  function put(b){if(nD===D.length){if(nD>=lim)throw 'mem';var N=new Uint8Array(Math.min(nD*2,lim));N.set(D);D=N}D[nD++]=b} /* the output, doubled as it fills */
  function data(){return D.subarray(0,nD)}
  function byte(){if(i>=u.length){over++;i++;return 0}return u[i++]}
  function bit(p,x){
    if(range<16777216){range=range*256;code=code*256+byte()}
    var v=p[x],bound=(range>>>11)*v;
    if(code<bound){range=bound;p[x]=v+((2048-v)>>5);return 0}
    code-=bound;range-=bound;p[x]=v-(v>>5);return 1;
  }
  function direct(n){var r=0;while(n--){if(range<16777216){range=range*256;code=code*256+byte()}range=Math.floor(range/2);var b=code>=range?1:0;if(b)code-=range;r=r*2+b}return r}
  function tree(p,o,n){var m=1;for(var q=0;q<n;q++)m=m<<1|bit(p,o+m);return m-(1<<n)}
  function rtree(p,o,n){var m=1,r=0;for(var q=0;q<n;q++){var b=bit(p,o+m);m=m<<1|b;r|=b<<q}return r}
  function a(n){return new Uint16Array(n).fill(1024)}
  function lenc(){return {c:a(2),lo:a(128),mid:a(128),hi:a(256)}}
  function lend(L,ps){if(!bit(L.c,0))return 2+tree(L.lo,ps*8,3);if(!bit(L.c,1))return 10+tree(L.mid,ps*8,3);return 18+tree(L.hi,0,8)}
  var isMatch=a(192),isRep=a(12),g0=a(12),g1=a(12),g2=a(12),rep0Long=a(192),lit=a(0x300<<(lc+lp)),slot=a(256),spec=a(114),align=a(16),ML=lenc(),RL=lenc();
  var state=0,rep=[0,0,0,0],pm=(1<<pb)-1,lm=(1<<lp)-1;
  if(byte()!==0)return {bad:'data',data:data()};
  for(k=0;k<4;k++)code=code*256+byte();
  try{
  for(;;){
    if(over)return {bad:'eof',data:data()};
    if(!unk&&nD>=size)break;
    var pos=nD,ps=pos&pm,st=state;
    if(!bit(isMatch,st*16+ps)){
      var prev=pos?D[pos-1]:0,base=0x300*(((pos&lm)<<lc)+(prev>>(8-lc))),sym=1;
      if(st<7){while(sym<0x100)sym=sym<<1|bit(lit,base+sym)}
      else{var mb=(D[pos-rep[0]-1]||0)<<1,off=0x100;while(sym<0x100){var mbit=mb&off;mb<<=1;var b=bit(lit,base+off+mbit+sym);sym=sym<<1|b;off=b?mbit:off&~mbit}}
      put(sym&255);state=st<4?0:st<10?st-3:st-6;continue;
    }
    var len;
    if(bit(isRep,st)){
      if(pos===0)return {bad:'data',data:data()};
      if(!bit(g0,st)){if(!bit(rep0Long,st*16+ps)){state=st<7?9:11;put(D[pos-rep[0]-1]);continue}}
      else{var dd;if(!bit(g1,st))dd=rep[1];else{if(!bit(g2,st))dd=rep[2];else{dd=rep[3];rep[3]=rep[2]}rep[2]=rep[1]}rep[1]=rep[0];rep[0]=dd}
      len=lend(RL,ps);state=st<7?8:11;
    }else{
      rep=[0,rep[0],rep[1],rep[2]];len=lend(ML,ps);state=st<7?7:10;
      var sl=tree(slot,Math.min(len-2,3)*64,6),d=sl;
      if(sl>=4){var fb=(sl>>>1)-1;d=(2|(sl&1))*Math.pow(2,fb);if(sl<14)d+=rtree(spec,d-sl-1,fb);else d+=direct(fb-4)*16+rtree(align,0,4)}
      if(d===0xFFFFFFFF){if(over)return {bad:'eof',data:data()};if(!unk&&nD!==size)return {bad:'data',data:data()};break} /* the end-of-payload marker */
      rep[0]=d;
    }
    if(rep[0]>=pos)return {bad:'data',data:data()};
    for(var q=0;q<len&&(unk||nD<size);q++)put(D[nD-rep[0]-1]);
  }
  }catch(e){if(e!=='mem')throw e;return {bad:'mem',data:new Uint8Array(0)}}
  if(over)return {bad:'eof',data:data()};
  if(range<16777216){range=range*256;code=code*256+byte()} /* the range coder's last normalization: where the stream ends (end), and code 0 if it ended right */
  return over?{bad:'eof',data:data()}:{data:data(),end:i,code:code};
}

/* ---------- xz --format=raw: one LZMA2 stream and nothing around it; what follows its end marker is corrupt data ---------- */
function unrawOf(u){ /* {data}, or {bad} and the data so far */
  var part={};
  try{var r=unlzma2(u,0,part);return r.end<u.length?{bad:'data',data:r.data}:{data:r.data}}
  catch(e){return e==='mem'?{bad:'mem',data:new Uint8Array(0)}:{bad:e==='eof'?'eof':'data',data:part.data?part.data():new Uint8Array(0)}} /* a control byte LZMA2 has not is corrupt data here (lzma2_decoder.c) */
}
/* ---------- lzip (xz --format=lzip, and auto): liblzma 5.8.1's lzip_decoder.c, which only decodes. A member: "LZIP", version 0 or 1,
   the dictionary size in a byte (2^n less n/16ths of it, 4 KiB to 512 MiB), an LZMA stream (lc 3, lp 0, pb 2) ended by its marker,
   then the data's CRC32 and size and (version 1) the member's own size. Members may follow one another; after the first, what is not
   one is ignored ---------- */
function isLzip(u){return u.length>=4&&u[0]===0x4C&&u[1]===0x5A&&u[2]===0x49&&u[3]===0x50}
function unlzipOf(u){ /* {data}, or {bad} and the data so far */
  var out=[],tot=0,i=0,first=true;
  function le(k,n){var v=0;for(var q=n-1;q>=0;q--)v=v*256+u[k+q];return v}
  function done(bad){var d=concat(out);return bad?{bad:bad,data:d}:{data:d}}
  for(;;){
    for(var m=0;m<4;m++){if(i+m>=u.length)return first?done('eof'):done();if(u[i+m]!==[0x4C,0x5A,0x49,0x50][m])return first?{bad:'magic'}:done()}
    var at=i;i+=4;
    if(i>=u.length)return done('eof');
    var ver=u[i++];if(ver>1)return done('lzma');
    if(i>=u.length)return done('eof');
    var ds=u[i++],b2=ds&31,fr=ds>>5;if(b2<12||b2>29||b2===12&&fr>0)return done('data');
    var r=unlzmaOf(u,LZMAX-tot,i); /* the stream, as a .lzma one of unknown size; the members together give out at most LZMAX bytes */
    if(r.bad==='mem')return {bad:'mem',data:new Uint8Array(0)};
    if(r.bad){out.push(r.data||new Uint8Array(0));return done(r.bad==='magic'?'data':r.bad)}
    out.push(r.data);tot+=r.data.length;
    if(r.code!==0)return done('data');
    i=r.end;var fs=ver?20:12;
    if(i+fs>u.length)return done('eof');
    if(le(i,4)!==crc32(r.data)>>>0||le(i+4,8)!==r.data.length||ver&&le(i+12,8)!==i+fs-at)return done('data');
    i+=fs;first=false;
  }
}

/* ---------- the compressors' front ends ---------- */
var KIND={
  gzip:{suf:/\.(gz|tgz|taz|z|Z)$/,ext:'.gz',pack:function(u,name,mt,lv){return gzipOf(u,name,mt,lv)},unpack:function(u){return gunzipOf(u).then(function(d){return d?{data:d}:{bad:d===false?'space':gzHead(u)?'data':'magic'}})}},
  bzip2:{suf:/\.(bz2|bz|tbz2|tbz)$/,ext:'.bz2',pack:function(u,n,m,lv){return Promise.resolve(bzip2Of(u,lv))},unpack:function(u){return Promise.resolve(bunzip2Of(u))}},
  xz:{suf:/\.(xz|txz|lzma|tlz)$/,ext:'.xz',pack:function(u,n,m,lv,o){return Promise.resolve(xzOf(u,lv,o&&o.extreme,!(o&&o.t1)))},unpack:function(u){return Promise.resolve(unxzOf(u))}},
  zstd:{suf:/\.(zst|tzst)$/,ext:'.zst',pack:function(u,n,m,lv,o){return zstdOf(u,lv,!!(o&&o.piped))},unpack:function(u){return unzstdOf(u)}}
};
function unSuffix(k,x){var m=KIND[k].suf.exec(x);if(!m)return null;var b=x.slice(0,-m[0].length);return /^\.t/.test(m[0])?b+'.tar':b}
function pct(a,b){return b?(100*(b-a)/b):0}

/* gzip 1.13 */
function gzipMain(me,a,raw,w){
  var W=w.slice(1),dec=me==='gunzip'||me==='zcat'||me==='uncompress',out=me==='zcat',keep=false,force=false,verbose=false,quiet=false,list=false,test=false,rec=false,lv=6,suffix='.gz',nameOpt=null,ops=[],end=false,bad=false,rc=0;
  for(var i=0;i<W.length;i++){
    var x=W[i];
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    var L={'--stdout':'c','--to-stdout':'c','--decompress':'d','--uncompress':'d','--force':'f','--keep':'k','--list':'l','--name':'N','--no-name':'n','--quiet':'q','--recursive':'r','--test':'t','--verbose':'v','--fast':'1','--best':'9'};
    if(x==='--help'){gzHelp();return}
    if(x==='--version'||x==='-V'){say(['gzip 1.13','Copyright (C) 2023 Free Software Foundation, Inc.','Copyright (C) 1993 Jean-loup Gailly.','This is free software.  You may redistribute copies of it under the terms of','the GNU General Public License <https://www.gnu.org/licenses/gpl.html>.','There is NO WARRANTY, to the extent permitted by law.','','Written by Jean-loup Gailly.']);return}
    var m=/^--suffix(?:=(.*))?$/.exec(x);if(m){suffix='.'+(m[1]!==undefined?m[1]:W[++i]).replace(/^\./,'');continue}
    if(P.has(L,x))x='-'+L[x];
    else if(/^--/.test(x)){err("gzip: unrecognized option '"+x+"'");err('Try `gzip --help\' for more information.');st(1);return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='c')out=true;else if(c==='d')dec=true;else if(c==='f')force=true;else if(c==='k')keep=true;else if(c==='l')list=true;else if(c==='t')test=true;
      else if(c==='v'){verbose=true;quiet=false}else if(c==='q'){quiet=true;verbose=false}else if(c==='r')rec=true;else if(/[1-9]/.test(c))lv=+c;else if(c==='n'||c==='N')nameOpt=c;
      else if(c==='S'){suffix='.'+(j+1<x.length?x.slice(j+1):W[++i]).replace(/^\./,'');break}
      else if(c==='h'){gzHelp();return}
      else{err("gzip: invalid option -- '"+c+"'");err('Try `gzip --help\' for more information.');st(1);return}}
  }
  if(list){gzList(ops);return}
  if(!ops.length)ops=['-'];
  if(ops.indexOf('-')>=0&&!dec&&!test&&!P.piped()&&!force&&ops.length===1&&!out){out=true}
  var files=[];
  function walk(x){
    var n=P.find(x);
    if(n&&n.type==='d'){
      if(!rec){err('gzip: '+x+' is a directory -- ignored');rc=Math.max(rc,2);return}
      Object.keys(n.kids).sort().forEach(function(k){walk(x.replace(/\/+$/,'')+'/'+k)});return;
    }
    files.push(x);
  }
  ops.forEach(function(x){if(x==='-')files.push(x);else walk(x)});
  files.forEach(function(x){
    var res=null,src=null,u=null,dest=null;
    P.queue(function(){
      if(x==='-'){
        if(!P.stdin()&&!P.piped()&&!dec&&!test&&!force){err('gzip: compressed data not written to a terminal. Use -f to force compression.');err('For help, type: gzip -h');rc=1;return}
        u=dec||test?(function(){var L=P.stdin();return L?fromBin(P.joined(L)):new Uint8Array(0)})():stdinBytes()||new Uint8Array(0);
      }else{
        src=P.find(x,false,false,true);var n=P.unread(P.find(x));
        if(src&&src.type==='s'&&!force&&!out){err('gzip: '+x+' is not a directory or a regular file - ignored');rc=Math.max(rc,2);return}
        if(!n){err('gzip: '+x+': '+(P.shut(x)?'Permission denied':'No such file or directory'));rc=1;return}
        if(n.prot){err('gzip: '+x+': Permission denied');rc=1;return}
        src=n;
        if(dec||test){
          var bn=unSuffix('gzip',x)||(x.slice(-suffix.length)===suffix?x.slice(0,-suffix.length):null);
          if(bn===null&&!out&&!test){err('gzip: '+x+': unknown suffix -- ignored');rc=Math.max(rc,2);return}
          dest=bn;u=rawBytes(n);
        }else{
          if(x.slice(-suffix.length)===suffix&&!out){if(!quiet)err('gzip: '+x+' already has '+suffix+' suffix -- unchanged');rc=Math.max(rc,2);return}
          dest=x+suffix;u=nodeBytes(n);
        }
      }
      return (dec||test?KIND.gzip.unpack(u):gzipOf(u,x==='-'||nameOpt==='n'?'':P.nameOf(x),x==='-'||nameOpt==='n'?0:src.date.getTime(),lv).then(function(d){return {data:d}})).then(function(r){res=r});
    });
    P.queue(function(){
      if(!res)return;
      if(res.bad==='magic'&&dec&&!test&&force&&(out||x==='-')){emit(u);return} /* -f to standard output: what is not gzip's is copied as it is (gzip.c get_method) */
      if(res.bad==='space'){err('');err('gzip: '+(out||x==='-'?'stdout':dest)+': No space left on device');rc=1;return} /* write_error(): perror(ofname) */
      if(res.bad){err('');err('gzip: '+(x==='-'?'stdin':x)+': ' /* gzip.c's messages about the data start with a newline */+(res.bad==='magic'?'not in gzip format':'invalid compressed data--crc error'));rc=1;return}
      if(test){if(verbose)err(x+':\t OK');return}
      if(out||x==='-'){
        if(!dec&&!P.piped()&&!force&&x!=='-'){err('gzip: compressed data not written to a terminal. Use -f to force compression.');err('For help, type: gzip -h');rc=1;return}
        emit(res.data);return;
      }
      var e=P.find(dest,true);
      if(e&&!force){
        if(P.stdin()||!P.isTerminal||true){ /* at the terminal it asks; the answer comes below */ }
        askOver(dest,function(yes){if(yes)finish();else{err('\tnot overwritten');rc=Math.max(rc,2)}});return;
      }
      finish();
      function finish(){
        if(!canMake(dest)){err('gzip: '+dest+': Permission denied');rc=1;return}
        var orig=dec?res.data.length:u.length,comp=dec?u.length:res.data.length,hl=dec?(gzHead(u)?gzHead(u).at+8:18):18+(P.nameOf(x).length+1);
        putFile(dest,res.data,{date:src.date,mode:P.modeOf(src)});
        if(!keep&&P.find(x,true))P.unlink(P.norm(x));
        if(verbose)err(x+':\t'+(pct(comp-hl,orig).toFixed(1)+'%').padStart(6)+' -- '+(keep?'created ':'replaced with ')+dest);
      }
    });
  });
  P.queue(function(){P.status(rc)});
  function askOver(dest,then){
    if(P.stdin()){err('gzip: '+dest+' already exists;\tnot overwritten');rc=Math.max(rc,2);return}
    P.ask('gzip: '+dest+' already exists; do you wish to overwrite (y or n)? ',function(l){then(/^\s*y/i.test(l))});
  }
}
function gzList(ops){
  var rows=[],T=[0,0];
  ops.forEach(function(x){
    P.queue(function(){
      var n=P.unread(P.find(x));
      if(!n||n.type==='d'||n.prot){err('gzip: '+x+': '+(!n?'No such file or directory':n.type==='d'?'Is a directory':'Permission denied'));return}
      var u=rawBytes(n),h=gzHead(u);
      if(!h){err('');err('gzip: '+x+': not in gzip format');return} /* gzip.c: "\n%s: %s: not in gzip format\n" */
      rows.push([u.length,h.size,pct(u.length-h.at-8,h.size),unSuffix('gzip',x)||x]);T[0]+=u.length;T[1]+=h.size;T.last=h.at+8;
    });
  });
  P.queue(function(){
    if(!rows.length)return;
    var L=['         compressed        uncompressed  ratio uncompressed_name'];
    function row(r){return String(r[0]).padStart(19)+String(r[1]).padStart(20)+(r[2].toFixed(1)+'%').padStart(7)+' '+r[3]}
    rows.forEach(function(r){L.push(row(r))});
    if(rows.length>1)L.push(row([T[0],T[1],pct(T[0]-T.last,T[1]),'(totals)']));
    say(L);
  });
}
function gzHelp(){say(['Usage: gzip [OPTION]... [FILE]...','Compress or uncompress FILEs (by default, compress FILES in-place).','','Mandatory arguments to long options are mandatory for short options too.','',
  '  -c, --stdout      write on standard output, keep original files unchanged','  -d, --decompress  decompress','  -f, --force       force overwrite of output file and compress links',
  '  -h, --help        give this help','  -k, --keep        keep (don\'t delete) input files','  -l, --list        list compressed file contents','  -L, --license     display software license',
  '  -n, --no-name     do not save or restore the original name and timestamp','  -N, --name        save or restore the original name and timestamp','  -q, --quiet       suppress all warnings',
  '  -r, --recursive   operate recursively on directories','      --rsyncable   make rsync-friendly archive','  -S, --suffix=SUF  use suffix SUF on compressed files','      --synchronous synchronous output (safer if system crashes, but slower)',
  '  -t, --test        test compressed file integrity','  -v, --verbose     verbose mode','  -V, --version     display version number','  -1, --fast        compress faster','  -9, --best        compress better','',
  'With no FILE, or when FILE is -, read standard input.','','Report bugs to <bug-gzip@gnu.org>.'])}

/* bzip2 1.0.8, xz 5.8.1 and zstd 1.5.7: the same work, each in its own words */
function packMain(kind,me,a,raw,w){
  var W=w.slice(1),dec=/^(bunzip2|bzcat|unxz|xzcat|unlzma|lzcat|unzstd|zstdcat)$/.test(me),out=/cat$/.test(me),keep=kind==='zstd',force=false,verbose=false,test=false,list=false,lv=kind==='bzip2'?9:kind==='zstd'?3:6,ops=[],end=false,rc=0,quiet=false,extreme=false,t1=false,ultra=false;
  function p0(){return w[0]||me} /* xz names itself by argv[0], as typed (tuklib_progname) */
  var fmt=/^(lzma|unlzma|lzcat)$/.test(me)?'lzma':'auto',suf=null; /* --format: lzma (alone) for the lzma names, else auto, which compresses to .xz and reads .xz, .lzma and .lz;
                                                                   suf: --suffix */
  for(var i=0;i<W.length;i++){
    var x=W[i];
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    var LO={'--stdout':'c','--to-stdout':'c','--decompress':'d','--uncompress':'d','--compress':'z','--force':'f','--keep':'k','--test':'t','--verbose':'v','--quiet':'q','--list':'l','--fast':'1','--best':'9','--rm':'R'};
    if(x==='--help'){packHelp(kind,me,false,w[0]);return}
    if(x==='--version'){packVersion(kind,me);return}
    if(kind==='xz'&&x==='--extreme')x='-e';
    var xl=kind==='xz'&&/^--(format|suffix|threads)(=|$)/.exec(x);if(xl){var c0={format:'F',suffix:'S',threads:'T'}[xl[1]],xv=xl[2]?x.slice(xl[1].length+3):W[++i];if(xv===undefined){needArg("option '--"+xl[1]+"' requires an argument");return}if(!xzSet(c0,xv))return;continue}
    if(kind==='zstd'){ /* zstd 1.5.7's own: --ultra opens levels 20 to 22, --fast[=#] the negative ones; it has no --best */
      if(x==='--ultra'){ultra=true;continue}
      var fm=/^--fast(?:=(\d+))?$/.exec(x);if(fm){lv=-(fm[1]===undefined?1:Math.max(1,+fm[1]));continue}
      if(x==='--fast'||x==='--best'){badOpt(kind,me,x,w[0]);return}
    }
    if(P.has(LO,x)&&!(kind==='zstd'&&/^--(fast|best)$/.test(x)))x='-'+LO[x];else if(/^--/.test(x)){badOpt(kind,me,x,w[0]);return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(kind==='xz'&&c==='e'){extreme=true;continue}
      if(kind==='xz'&&/[FST]/.test(c)){var ov=x.slice(j+1)||W[++i];if(ov===undefined){needArg("option requires an argument -- '"+c+"'");return}if(!xzSet(c,ov))return;break} /* -T1: the single-threaded encoder */
      if(c==='c')out=true;else if(c==='d')dec=true;else if(c==='z')dec=false;else if(c==='f')force=true;else if(c==='k')keep=true;else if(c==='t')test=true;else if(c==='R')keep=false;
      else if(c==='v')verbose=true;else if(c==='q')quiet=true;else if(c==='l'&&kind!=='bzip2')list=true;
      else if(/[0-9]/.test(c)&&kind==='zstd'){var dg=/^\d+/.exec(x.slice(j))[0];lv=+dg||3;j+=dg.length-1} /* -19: one number; -0 is the default */
      else if(/[0-9]/.test(c))lv=kind==='xz'?+c:Math.max(1,+c);
      else if(c==='V'){packVersion(kind,me);return}else if(c==='h'){packHelp(kind,me,false,w[0]);return}
      else{badOpt(kind,me,'-'+c,w[0]);return}}
  }
  function setFmt(v){var F={auto:'auto',xz:'xz',lzma:'lzma',alone:'lzma',lzip:'lzip',raw:'raw'},f=P.has(F,v)?F[v]:'';if(!f){err(p0()+': '+v+': Unknown file format type');st(1);return false}fmt=f;return true}
  function xzSet(c,v){if(c==='F')return setFmt(v);if(c==='S')suf=v;else t1=+v===1;return true}
  function needArg(m){err(p0()+': '+m);err(p0()+": Try '"+p0()+" --help' for more information.");st(1)}
  var p=kind==='xz'?p0():me;
  if(kind==='xz'){ /* args.c, then coder_set_compression_settings, before any file */
    if(fmt==='raw'&&suf===null&&!out&&!test&&ops.some(function(x){return x!=='-'})){err(p+': With --format=raw, --suffix=.SUF is required unless writing to stdout');st(1);return}
    if(fmt==='lzip'&&!dec&&!test){err(p+': Compression of lzip files (.lz) is not supported');st(1);return}
    if(fmt==='raw'&&!quiet){err(p+': Using a preset in raw mode is discouraged.');err(p+': The exact options of the presets may vary between software versions.')}
  }
  function unpack(u){ /* xz's auto: .xz's magic, lzip's, else a .lzma header (coder.c) */
    if(kind!=='xz')return KIND[kind].unpack(u);
    if(fmt==='raw')return Promise.resolve(unrawOf(u));
    if(fmt==='lzip'||fmt==='auto'&&isLzip(u))return Promise.resolve(unlzipOf(u));
    return fmt==='lzma'||fmt==='auto'&&!(u[0]===0xFD)&&isLzma(u)?Promise.resolve(unlzmaOf(u)):KIND[kind].unpack(u);
  }
  var XSUF={xz:[['.xz',''],['.txz','.tar']],lzma:[['.lzma',''],['.tlz','.tar']],lzip:[['.lz',''],['.tlz','.tar']],raw:[]}; /* suffix.c: each format's own */
  XSUF.auto=XSUF.xz.concat(XSUF.lzma,[['.lz','']]);
  function xzSufs(z){return (suf!==null&&suf!==''?[[suf,'']]:[]).concat(XSUF[z&&fmt==='auto'?'xz':fmt])} /* z: compressing, which auto does to .xz */
  function xzUnSuffix(x){var L=(fmt==='raw'?[]:XSUF.auto).concat(suf!==null&&suf!==''?[[suf,'']]:[]);for(var k=0;k<L.length;k++){ /* uncompressed_name: every format's suffixes (not raw's), then --suffix */var b=x.replace(/^.*\//,'');if(b.length>L[k][0].length&&b.slice(-L[k][0].length)===L[k][0])return x.slice(0,-L[k][0].length)+L[k][1]}return null}
  var sfx=kind==='xz'?{test:function(x){return xzSufs(true).some(function(q){return x.length>q[0].length&&x.slice(-q[0].length)===q[0]})},exec:function(x){var q=xzSufs(true).filter(function(q){return x.slice(-q[0].length)===q[0]})[0];return [q[0]]}}:KIND[kind].suf; /* xz refuses only its format's own suffixes */
  var ext=kind==='xz'?(suf!==null?suf:fmt==='lzma'?'.lzma':'.xz'):KIND[kind].ext;
  var errTty=P.errTty?P.errTty():true,nth=0; /* xz -v: on a terminal each file's name and its progress line; else one line each (message.c) */
  function xzSizes(comp,orig){return xsz(comp)+' / '+xsz(orig)+(orig&&comp/orig<=9.999?' = '+(comp/orig).toFixed(3):' > 9.999')}
  function xzProg(pc,comp,orig){err(' '+pc.padStart(6)+' '+xzSizes(comp,orig).padStart(35)+' '.repeat(36))} /* the progress line, its last columns (speed, times) empty */
  function xzHead(x){ /* -v on a terminal: as a file is opened, its name and number (none for the standard input alone); a blank line between files */
    if(!verbose||kind!=='xz'||!errTty)return;var L=[];if(nth++)L.push('');if(!(x==='-'&&ops.length===1))L.push((x==='-'?'(stdin)':x)+' ('+nth+'/'+ops.length+')');if(L.length)err(L.join('\n'));
  }
  function xzVerbose(x,comp,orig){if(errTty)xzProg('100 %',comp,orig);else err((x==='-'?'(stdin)':x)+': '+xzSizes(comp,orig))} /* done: the last progress line, or the one line */

  if(kind==='zstd'&&lv>(ultra?22:19)){lv=ultra?22:19;if(!quiet)err('Warning : compression level higher than max, reduced to '+lv+' ')}
  function bzName(){return me}
  if(!ops.length)ops=['-'];
  ops.forEach(function(x){
    var res=null,u=null,src=null,dest=null,skip=false;
    P.queue(function(){
      xzHead(x);
      if(x==='-'){
        if(!dec&&!test&&!P.piped()&&!force){
          if(kind==='bzip2'){err(me+': I won\'t write compressed data to a terminal.');err(me+': For help, type: `'+me+' --help\'.')}
          else if(kind==='xz'){err(p+': Compressed data cannot be written to a terminal');err(p+": Try '"+p+" --help' for more information.")}
          else{err('zstd: stdout is a console, aborting')}
          rc=1;skip=true;return;
        }
        var L=P.stdin()||[];u=dec||test?fromBin(P.joined(L)):bytesOfLines(L);
      }else{
        var n=P.unread(P.find(x));
        if(!n||n.prot||n.type==='d'){
          var why=!n?'No such file or directory':n.prot?'Permission denied':'Is a directory';
          if(kind==='bzip2')err(n&&n.type==='d'?me+': Input file '+x+' is a directory.':me+': Can\'t open input file '+x+': '+why+'.');
          else if(kind==='xz')err(p+': '+x+': '+(n&&n.type==='d'?'Is a directory, skipping':why));
          else err('zstd: '+x+(n&&n.type==='d'?' is a directory -- ignored':': '+why));
          rc=1;skip=true;return;
        }
        src=n;
        if(dec||test){
          dest=kind==='xz'?xzUnSuffix(x):unSuffix(kind,x);
          if(dest===null&&!out&&!test){
            if(kind==='bzip2'){dest=x+'.out';err(me+': Can\'t guess original name for '+x+' -- using '+dest)}
            else if(kind==='xz'){var u0=rawBytes(n);if(fmt!=='raw'&&(fmt==='lzip'||fmt==='auto'&&isLzip(u0)?unlzipOf(u0):fmt==='lzma'||fmt==='auto'&&u0[0]!==0xFD&&isLzma(u0)?unlzmaOf(u0):unxzOf(u0)).bad==='magic'){err(p+': '+x+': File format not recognized');rc=1;skip=true;return}err(p+': '+x+': Filename has an unknown suffix, skipping');rc=Math.max(rc,2);skip=true;return}
            else{err('zstd: '+x+': unknown suffix ('+'.zst/.tzst/.gz/.tgz/.lzma/.xz/.txz/.lz4/.tlz4 expected). Can\'t derive the output file name. Specify it with -o dstFileName. Ignoring.');rc=1;skip=true;return}
          }
          u=rawBytes(n);
        }else{
          if(sfx.test(x)&&!out){
            if(kind==='bzip2'){err(me+': Input file '+x+' already has .bz2 suffix.');rc=1}
            else if(kind==='xz'){err(p+': '+x+": File already has '"+sfx.exec(x)[0]+"' suffix, skipping");rc=Math.max(rc,2)}
            else{err('zstd: '+x+' is already a .zst file -- ignored');rc=1}
            skip=true;return;
          }
          dest=x+ext;u=nodeBytes(n);
        }
      }
      return (dec||test?unpack(u):(kind==='xz'&&fmt==='raw'?Promise.resolve(xzLzma2(u,xzOptions(lv,extreme))):kind==='xz'&&fmt==='lzma'?Promise.resolve(lzmaOf(u,lv,extreme)):KIND[kind].pack(u,'',0,lv,{extreme:extreme,t1:t1,piped:x==='-'})).then(function(d){return {data:d}})).then(function(r){res=r});
    });
    P.queue(function(){
      if(skip||!res)return;
      if(res.bad==='magic'&&dec&&!test&&force&&(kind==='bzip2'||(kind==='xz'&&(out||x==='-'))))res={data:u}; /* -f: what is not theirs is copied as it is
        (bzip2.c uncompressStream with forceOverwrite, to a file too; xz only to standard output, xz(1) --force) */
      if(res.bad){
        var nm=x==='-'?'(stdin)':x;
        if(kind==='bzip2')err(res.bad==='magic'?me+': '+nm+' is not a bzip2 file.':me+': Data integrity error when decompressing.');
        else if(kind==='xz'){if(res.data&&res.data.length&&!test&&(out||x==='-'))emit(res.data); /* what it decoded before it found the fault is written first */
          var part=res.data&&verbose&&errTty;if(part)xzProg('99.9 %',u.length,res.data.length); /* -v: where it had got to, before and after the message */
          err(p+': '+(x==='-'?'(stdin)':x)+': '+(res.bad==='magic'?'File format not recognized':res.bad==='lzma'?'Unsupported options':res.bad==='eof'?'Unexpected end of input':res.bad==='mem'?'Cannot allocate memory':'Compressed data is corrupt')); /* mem: liblzma's LZMA_MEM_ERROR (xz 5.8.1 under ulimit -v) */
          if(part)xzProg('99.9 %',u.length,res.data.length)}
        else if(res.bad==='magic')err('zstd: '+nm+': unsupported format');
        else err(nm+' : Decoding error (36) : '+(res.bad==='checksum'?"Restored data doesn't match checksum":res.bad==='dst'?'Destination buffer is too small':res.bad==='mem'?'Allocation error : not enough memory':'Data corruption detected')+' ');
        rc=Math.max(rc,kind==='bzip2'&&res.bad==='magic'?2:1);return;
      }
      if(test){if(verbose)kind==='xz'?xzVerbose(x,u.length,res.data.length):err(kind==='bzip2'?'  '+x+': ok':x+': OK');return}
      if(out||x==='-'){emit(res.data);if(verbose&&kind==='xz')xzVerbose(x,dec?u.length:res.data.length,dec?res.data.length:u.length);return}
      if(P.find(dest,true)&&!force){
        if(kind==='bzip2')err(me+': Output file '+dest+' already exists.');
        else if(kind==='xz')err(p+': '+dest+': File exists');
        else{err('zstd: '+dest+' already exists; not overwritten  ')}
        rc=1;return;
      }
      if(!canMake(dest)){err((kind==='zstd'?'zstd':p)+': '+dest+': Permission denied');rc=1;return}
      putFile(dest,res.data,{date:src.date,mode:P.modeOf(src)});
      if(!keep)P.unlink(P.norm(x));
      var orig=dec?res.data.length:u.length,comp=dec?u.length:res.data.length;
      if(kind==='zstd'&&!quiet&&!dec)err((x.padEnd(20)+' :'+(orig?(100*comp/orig).toFixed(2):'0.00').padStart(6)+'%   ('+zsz(orig)+' => '+zsz(comp)+', '+dest+') ').replace(/\s+$/,' '));
      else if(kind==='zstd'&&!quiet&&dec)err(x.padEnd(20)+': '+orig+' bytes ');
      if(verbose&&kind==='bzip2')err(dec?'  '+x+': done':'  '+x+': '+' '.repeat(Math.max(0,7-x.length))+(orig/comp).toFixed(3).padStart(6)+':1, '+(8*comp/orig).toFixed(3).padStart(6)+' bits/byte, '+(100*(1-comp/orig)).toFixed(2).padStart(5)+'% saved, '+orig+' in, '+comp+' out.');
      if(verbose&&kind==='xz')xzVerbose(x,comp,orig);
    });
  });
  P.queue(function(){P.status(rc)});
}
function zsz(n){return n<1024?String(n).padStart(6)+' B':n<1048576?(n/1024<10?(n/1024).toFixed(2):(n/1024).toFixed(1)).padStart(6)+' KiB':(n/1048576).toFixed(2).padStart(6)+' MiB'}
function xsz(n){return n<10000?n+' B':n<10240000?(n/1024).toFixed(1)+' KiB':(n/1048576).toFixed(1)+' MiB'} /* uint64_to_nicestr: the unit that keeps the number under five digits */
function badOpt(kind,me,x,w0){
  if(kind==='bzip2'){err(me+': Bad flag `'+x+'\'');packHelp(kind,me,true);st(1);return}
  if(kind==='xz'){var n=w0||me;err(n+(/^--/.test(x)?": unrecognized option '"+x+"'":": invalid option -- '"+x.slice(1)+"'"));err(n+": Try '"+n+" --help' for more information.");st(1);return}
  err('Incorrect parameter: '+x);st(1);
}
function packVersion(kind,me){
  if(kind==='bzip2'){err(['bzip2, a block-sorting file compressor.  Version 1.0.8, 13-Jul-2019.','   ','   Copyright (C) 1996-2019 by Julian Seward.','   ','   This program is free software; you can redistribute it and/or modify','   it under the terms set out in the LICENSE file, which is included','   in the bzip2 source distribution.','   ','   This program is distributed in the hope that it will be useful,','   but WITHOUT ANY WARRANTY; without even the implied warranty of','   MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the','   LICENSE file for more details.','   '].join('\n'));return}
  if(kind==='xz'){say(['xz (XZ Utils) 5.8.1','liblzma 5.8.1']);return}
  say(['*** Zstandard CLI (64-bit) v1.5.7, by Yann Collet ***']);
}
function packHelp(kind,me,bad,w0){
  if(kind==='bzip2'){err(['bzip2, a block-sorting file compressor.  Version 1.0.8, 13-Jul-2019.','','   usage: '+me+' [flags and input files in any order]','',
    '   -h --help           print this message','   -d --decompress     force decompression','   -z --compress       force compression','   -k --keep           keep (don\'t delete) input files',
    '   -f --force          overwrite existing output files','   -t --test           test compressed file integrity','   -c --stdout         output to standard out','   -q --quiet          suppress noncritical error messages',
    '   -v --verbose        be verbose (a 2nd -v gives more)','   -L --license        display software version & license','   -V --version        display software version & license','   -s --small          use less memory (at most 2500k)',
    '   -1 .. -9            set block size to 100k .. 900k','   --fast              alias for -1','   --best              alias for -9','','   If invoked as `bzip2\', default action is to compress.','              as `bunzip2\',  default action is to decompress.',
    '              as `bzcat\', default action is to decompress to stdout.','','   If no file names are given, bzip2 compresses or decompresses','   from standard input to standard output.  You can combine','   short flags, so `-v -4\' means the same as -v4 or -4v, &c.',''].join('\n'));if(!bad)st(0);return}
  if(kind==='xz'){var n=w0||me;say(['Usage: '+n+' [OPTION]... [FILE]...','Compress or decompress FILEs in the .xz format.','','  -z, --compress      force compression','  -d, --decompress    force decompression',
    '  -t, --test          test compressed file integrity','  -l, --list          list information about .xz files','  -k, --keep          keep (don\'t delete) input files','  -f, --force         force overwrite of output file and (de)compress links',
    '  -c, --stdout        write to standard output and don\'t delete input files','  -0 ... -9           compression preset; default is 6; take compressor *and*','                      decompressor memory usage into account before using 7-9!',
    '  -e, --extreme       try to improve compression ratio by using more CPU time;','                      does not affect decompressor memory requirements','  -T, --threads=NUM   use at most NUM threads; the default is 0 which uses','                      as many threads as there are processor cores',
    '  -q, --quiet         suppress warnings; specify twice to suppress errors too','  -v, --verbose       be verbose; specify twice for even more verbose','  -h, --help          display this short help and exit','  -H, --long-help     display the long help (lists also the advanced options)',
    '  -V, --version       display the version number and exit','','With no FILE, or when FILE is -, read standard input.','','Report bugs to <xz@tukaani.org> (in English or Finnish).','XZ Utils home page: <https://tukaani.org/xz/>']);return}
  say(['Compress or decompress the INPUT file(s); reads from STDIN if INPUT is `-` or not provided.','','Usage: zstd [OPTIONS...] [INPUT... | -] [-o OUTPUT]','','Options:','  -o OUTPUT                     Write output to a single file, OUTPUT.',
    '  -k, --keep                    Preserve INPUT file(s). [Default]','  --rm                          Remove INPUT file(s) after successful (de)compression.','','  -#                            Desired compression level, where `#` is a number between 1 and 19;',
    '                                lower numbers provide faster compression, higher numbers yield','                                better compression ratios. [Default: 3]','','  -d, --decompress              Perform decompression.','  -D DICT                       Use DICT as the dictionary for compression or decompression.','',
    '  -f, --force                   Disable input and output checks. Allows overwriting existing files,','                                receiving input from the console, printing output to STDOUT, and','                                operating on links, block devices, etc. Unrecognized formats will be','                                passed-through through as-is.','',
    '  -h                            Display short usage and exit.','  -H, --help                    Display full help and exit.','  -V, --version                 Display the program version and exit.','']);
}
function xzIndex(u){ /* {blocks, size} from a .xz file's index, found from its footer's backward size; null if there is none */
  var f=u.length-12;if(f<12||u[f+10]!==0x59||u[f+11]!==0x5A)return null;
  var k=f-((u[f+4]|u[f+5]<<8|u[f+6]<<16|u[f+7]<<24)>>>0)*4-4;if(k<12||u[k]!==0)return null;k++;
  function vli(){var v=0,m=1,b;do{if(k>=f)throw 0;b=u[k++];v+=(b&0x7F)*m;m*=128}while(b&0x80);return v}
  try{var n=vli(),size=0;for(var q=0;q<n;q++){vli();size+=vli()}return {blocks:n,size:size}}catch(e){return null}
}
function xzList(me,ops){
  var R=[];
  ops.forEach(function(x){P.queue(function(){
    var n=P.unread(P.find(x));
    if(!n||n.prot||n.type==='d'){err(me+': '+x+': '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory, skipping'));return}
    var u=rawBytes(n),r=unxzOf(u),ix;
    if(r.bad==='mem'&&(ix=xzIndex(u)))r={blocks:ix.blocks,data:{length:ix.size}}; /* too big to decode here: the sizes as the index gives them, as xz -l reads them */
    if(r.bad){err(me+': '+x+': File format not recognized');return}
    R.push([r.blocks,u.length,r.data.length,x]);
  })});
  P.queue(function(){
    if(!R.length){P.status(1);return}
    var L=['Strms  Blocks   Compressed Uncompressed  Ratio  Check   Filename'];
    R.forEach(function(r){L.push('    1'+String(r[0]).padStart(8)+xsz(r[1]).padStart(13)+xsz(r[2]).padStart(13)+(r[2]?(r[1]/r[2]).toFixed(3):'---').padStart(7)+'  CRC64   '+r[3])});
    say(L);
  });
}
function cmd(names,run){P.command({names:[].concat(names),noHelpFlag:true,run:run})}
cmd(['gzip','gunzip','zcat','uncompress'],function(a,raw,w){gzipMain(w[0].replace(/^.*\//,''),a,raw,w)});
cmd(['bzip2','bunzip2','bzcat'],function(a,raw,w){packMain('bzip2',w[0].replace(/^.*\//,''),a,raw,w)});
cmd(['xz','unxz','xzcat','lzma','unlzma','lzcat'],function(a,raw,w){var me=w[0].replace(/^.*\//,'');if(w.slice(1).some(function(x){return x==='-l'||x==='--list'})){
  var f=/^(lzma|unlzma|lzcat)$/.test(me)?'lzma':'auto',W=w.slice(1); /* --list: .xz only; the last --format given decides (args.c) */
  for(var i=0;i<W.length;i++){var m=/^(?:--format(?:=(.*))?|-F(.*))$/.exec(W[i]);if(m){var v=m[1]!==undefined?m[1]:m[2]?m[2]:W[++i];f={alone:'lzma'}[v]||v}}
  if(!/^(xz|auto|lzma|lzip|raw)$/.test(f)){err(w[0]+': '+f+': Unknown file format type');P.queue(function(){P.status(1)});return}
  if(f!=='xz'&&f!=='auto'){err(w[0]+': --list works only on .xz files (--format=xz or --format=auto)');if(f==='lzma')err(w[0]+": Try 'lzmainfo' with .lzma files.");P.queue(function(){P.status(1)});return}
  xzList(w[0],W.filter(function(x,k){return x.charAt(0)!=='-'&&!/^(-F|--format)$/.test(W[k-1]||'')}));return}packMain('xz',me,a,raw,w)});
cmd(['zstd','unzstd','zstdcat','zstdmt'],function(a,raw,w){packMain('zstd',w[0].replace(/^.*\//,'').replace('zstdmt','zstd'),a,raw,w)});
/* the scripts that run the programs above with another */
function viaPipe(dec,tool){return function(a,raw,w){
  var o=[],f=[];w.slice(1).forEach(function(x){(x.charAt(0)==='-'&&x.length>1&&!f.length?o:f).push(x)});
  if(tool==='grep'){var k=/egrep$/.test(w[0])?'-E':/fgrep$/.test(w[0])?'-F':'';if(k)o.unshift(k)} /* the egrep and fgrep names are grep -E and grep -F (xzgrep, zgrep) */
  if(!f.length){P.exec(dec+' | '+tool+' '+o.map(shq).join(' '));return}
  if(tool==='grep'&&!o.some(function(x){return /^-[a-zA-Z]*e$/.test(x)})){o.push(shq(f.shift()))}
  function has(c,long){return o.some(function(x){return x==='--'+long||/^-[a-zA-Z]+$/.test(x)&&x.indexOf(c)>0})}
  var l=tool==='grep'&&(has('l','files-with-matches')||has('L','files-without-match'));
  if(tool!=='grep'||f.length<2&&!l||has('h','no-filename')&&!l){P.exec((f.length>1?'(':'')+f.map(function(x){return dec+' -- '+shq(x)}).join('; ')+(f.length>1?')':'')+' | '+tool+' '+o.join(' '));return}
  f.forEach(function(x){ /* each file's lines with its name before them; -l and -L: its name, by grep's answer */
    if(l)P.exec(dec+' -- '+shq(x)+' | '+tool+' -q '+o.filter(function(y){return !/^(-[lL]|--files-with(out)?-match(es)?)$/.test(y)}).join(' ')+(has('L','files-without-match')?' || ':' && ')+'echo '+shq(x));
    else P.exec(dec+' -- '+shq(x)+' | '+tool+' '+o.join(' ')+' | sed '+shq('s|^|'+x.replace(/[|&\\]/g,'\\$&')+':|'));
  });
}}
cmd(['zgrep','zegrep','zfgrep'],viaPipe('gzip -cdfq','grep'));
cmd(['zless','zmore'],viaPipe('gzip -cdfq','less'));
cmd(['bzgrep','bzegrep','bzfgrep'],viaPipe('bzip2 -cdfq','grep'));
cmd(['bzless','bzmore'],viaPipe('bzip2 -cdfq','less'));
cmd(['xzgrep','xzegrep','xzfgrep'],viaPipe('xz -cdfq','grep'));
cmd(['xzless','xzmore'],viaPipe('xz -cdfq','less'));

/* ---------- GNU tar 1.35: the GNU format, and gzip, bzip2, xz or zstd around it ---------- */
function oct(n,w){return n.toString(8).padStart(w-1,'0')+'\0'}
function tarHead(name,o){
  var h=new Uint8Array(512);
  function put(at,s,max){var b=TE.encode(s);h.set(b.subarray(0,max),at)}
  put(0,name,100);put(100,oct(o.mode,8),8);put(108,oct(o.uid,8),8);put(116,oct(o.gid,8),8);put(124,oct(o.size,12),12);put(136,oct(Math.floor(o.mtime/1000),12),12);
  put(148,'        ',8);h[156]=o.type.charCodeAt(0);if(o.link)put(157,o.link,100);put(257,'ustar  \0',8);put(265,o.uname,32);put(297,o.gname,32);
  var s=0;for(var i=0;i<512;i++)s+=h[i];put(148,s.toString(8).padStart(6,'0')+'\0 ',8);
  return h;
}
function modeStr(t,b){return P.modeText(b,t==='5'?'d':t==='2'?'l':'-')} /* a tar member's type and mode as tar tv shows them */
function ids(u){var r=P.colonRows('/etc/passwd').filter(function(x){return x[0]===u})[0];return r?[+r[2],+r[3]]:[0,0]}
function grpName(gid){var r=P.colonRows('/etc/group').filter(function(x){return +x[2]===gid})[0];return r?r[0]:String(gid)}
function tarParse(u){ /* the members, or null when it is no tar archive */
  var M=[],i=0,longName=null,longLink=null;
  while(i+512<=u.length){
    var h=u.subarray(i,i+512);
    if(h.every(function(b){return !b}))break;
    var s=0;for(var k=0;k<512;k++)s+=k>=148&&k<156?32:h[k];
    var str=function(a,n){var e=a;while(e<a+n&&h[e])e++;return TD.decode(h.subarray(a,e))};
    if(parseInt(str(148,8).trim(),8)!==s)return M.length?M:null;
    var size=parseInt(str(124,12),8)||0,type=String.fromCharCode(h[156]||48),data=u.subarray(i+512,i+512+size);
    i+=512+Math.ceil(size/512)*512;
    if(type==='L'){longName=TD.decode(data).replace(/\0+$/,'');continue}
    if(type==='K'){longLink=TD.decode(data).replace(/\0+$/,'');continue}
    var pre=str(345,155);
    M.push({name:longName||(pre&&str(257,6)==='ustar\0'?pre+'/':'')+str(0,100),mode:parseInt(str(100,8),8),uname:str(265,32)||String(parseInt(str(108,8),8)),gname:str(297,32)||String(parseInt(str(116,8),8)),
      size:size,mtime:parseInt(str(136,12),8)*1000,type:type==='\0'?'0':type,link:longLink||str(157,100),data:data});
    longName=longLink=null;
  }
  return M;
}
function tarDate(ms){var d=new Date(ms);return d.getFullYear()+'-'+P.p2(d.getMonth()+1)+'-'+P.p2(d.getDate())+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())}
var UGW=19;
function tarRow(m){var ug=m.uname+'/'+m.gname,sz=String(m.type==='5'||m.type==='2'?0:m.size);UGW=Math.max(UGW,ug.length+1+sz.length);
  return modeStr(m.type,m.mode)+' '+ug+' '+sz.padStart(UGW-ug.length-1)+' '+tarDate(m.mtime)+' '+m.name+(m.type==='2'?' -> '+m.link:'')+(m.type==='1'?' link to '+m.link:'')}
function tarMain(a,raw,w){
  var W=w.slice(1),mode=null,file=null,verb=0,comp=null,dir=null,ops=[],toOut=false,keepOld=false,excl=[],absNames=false,auto=false,bad=false,i;
  function usage(t){err('tar: '+t);err("Try 'tar --help' or 'tar --usage' for more information.");P.status(2);bad=true}
  function setMode(m){if(mode&&mode!==m){usage("You may not specify more than one '-Acdtrux', '--delete' or  '--test-label' option");return false}mode=m;return true}
  if(W.length&&W[0].charAt(0)!=='-'&&/^[A-Za-z]+$/.test(W[0])){ /* the old way: the letters first, their arguments after them in order */
    var L=W.shift().split(''),take=[];
    L.forEach(function(c){if('fCX'.indexOf(c)>=0)take.push(c)});
    var rest=W.slice(take.length);W=L.map(function(c){return '-'+c}).reduce(function(acc,f){acc.push(f);if('-f-C-X'.indexOf(f)>=0&&f.length===2)acc.push(W.shift());return acc},[]).concat(W.slice(0));
    W=W.filter(function(x){return x!==undefined});
  }
  for(i=0;i<W.length&&!bad;i++){
    var x=W[i];
    if(x==='--'){ops=ops.concat(W.slice(i+1));break}
    if(x.charAt(0)!=='-'||x==='-'){ops.push(x);continue}
    var m=/^--([^=]+)(?:=(.*))?$/.exec(x);
    if(m){var k=m[1],v=m[2];
      var arg=function(){return v!==undefined?v:W[++i]};
      if(/^(create|extract|get|list|append|update|diff|compare)$/.test(k)){if(!setMode({create:'c',extract:'x',get:'x',list:'t',append:'r',update:'u',diff:'d',compare:'d'}[k]))return}
      else if(k==='file')file=arg();else if(k==='directory')dir=arg();else if(k==='verbose')verb++;else if(k==='gzip'||k==='gunzip'||k==='ungzip')comp='gzip';
      else if(k==='bzip2')comp='bzip2';else if(k==='xz')comp='xz';else if(k==='zstd')comp='zstd';else if(k==='auto-compress')auto=true;else if(k==='to-stdout')toOut=true;
      else if(k==='keep-old-files')keepOld=true;else if(k==='exclude')excl.push(arg());else if(k==='absolute-names')absNames=true;
      else if(k==='help'){tarHelp();return}else if(k==='version'){P.versionOf('tar',['--version'],true);return}
      else if(k==='usage'){say(['Usage: tar [-AcdrtuxGnSkUWOmpsMBiajJzZhPlRvwo?] [-g FILE] [-C DIR] [-T FILE] [-V WORD] [-X FILE] [-f ARCHIVE]','            [--create] [--extract] [--list] [--file=ARCHIVE] [--verbose] [--gzip] [--bzip2] [--xz]','            [--zstd] [--directory=DIR] [--exclude=PATTERN] [--to-stdout] [--help] [--usage] [--version] [FILE...]']);return}
      else if(/^(preserve-permissions|same-permissions|same-owner|no-same-owner|numeric-owner|overwrite|totals|no-recursion|recursion|wildcards|show-transformed-names)$/.test(k)){}
      else{usage("unrecognized option '"+x+"'");return}
      continue;
    }
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if('ctxrudA'.indexOf(c)>=0){if(!setMode(c==='A'?'r':c))return}
      else if(c==='f'||c==='C'||c==='X'){var val=j+1<x.length?x.slice(j+1):W[++i];if(val===undefined){usage("option requires an argument -- '"+c+"'");return}if(c==='f')file=val;else if(c==='C')dir=val;break}
      else if(c==='v')verb++;else if(c==='z')comp='gzip';else if(c==='j')comp='bzip2';else if(c==='J')comp='xz';else if(c==='a')auto=true;else if(c==='O')toOut=true;else if(c==='k')keepOld=true;else if(c==='P')absNames=true;
      else if('pmhosS'.indexOf(c)>=0){}
      else{usage("invalid option -- '"+c+"'");return}
    }
  }
  if(bad)return;
  if(!mode){usage("You must specify one of the '-Acdtrux', '--delete' or '--test-label' options");return}
  if(mode==='r'||mode==='u'||mode==='d'){err('tar: Cannot update compressed archives');err('tar: Error is not recoverable: exiting now');P.status(2);return}
  if(file===null)file='-';
  if(auto&&mode==='c')Object.keys(KIND).forEach(function(k){if(KIND[k].suf.test(file))comp=k});
  var rc=0,base=dir?P.norm(dir):null;
  function fail(t){err('tar: '+t);err('tar: Error is not recoverable: exiting now');P.status(2)}
  if(dir&&!(P.find(base)&&P.find(base).type==='d')){fail(dir+': Cannot open: '+(P.find(base)?'Not a directory':'No such file or directory'));return}
  function at(x){return x.charAt(0)==='/'||!base?x:base+'/'+x}
  if(mode==='c'){
    if(!ops.length){usage('Cowardly refusing to create an empty archive');return}
    if(file==='-'&&!P.piped()){fail('Refusing to write archive contents to terminal (missing -f option?)');return}
    var me=ids(P.st.user),blocks=[],said=false,listed=[];
    function excluded(n){return excl.some(function(p){return P.globRe(p).test(n)||P.globRe(p).test(n.split('/').pop())})}
    function add(name,path){
      if(excluded(name))return;
      var n=P.find(path,false,false,true);
      if(!n){err('tar: '+name+': Cannot stat: '+(P.shut(path)?'Permission denied':'No such file or directory'));rc=2;return}
      var arc=name;
      if(!absNames&&arc.charAt(0)==='/'){arc=arc.replace(/^\/+/,'');if(!said){err("tar: Removing leading `/' from member names");said=true}if(!arc)arc='./'}
      var own=n.owner||'root',id=ids(own),gname=n.group||(own==='root'?'root':own),gid=id[1];
      if(n.group){var g=P.colonRows('/etc/group').filter(function(r){return r[0]===n.group})[0];if(g)gid=+g[2]}
      var o={mode:P.modeBits(P.modeOf(n))&4095,uid:id[0],gid:gid,size:0,mtime:(n.date||P.now()).getTime(),uname:own,gname:gname,type:'0'};
      if(n.type==='s'){o.type='2';o.link=n.sym}
      else if(n.type==='d'){o.type='5';if(!/\/$/.test(arc))arc+='/'}
      else if(n.dev){err('tar: '+name+': socket ignored');return}
      var real=n.type==='s'?null:P.unread(P.find(path));
      if(n.type==='d'&&(!real||real.prot)){err('tar: '+name+': Cannot open: Permission denied');rc=2;return}
      if(n.type==='f'&&(!real||real.prot)){err('tar: '+name+': Cannot open: Permission denied');rc=2;return}
      var data=n.type==='f'?(n.bin&&!P.text(n).length?new Uint8Array(P.fsize(n)):nodeBytes(n)):null;
      if(data)o.size=data.length;
      var nb=TE.encode(arc);
      if(nb.length>100){var ln=concat([nb,new Uint8Array(1)]);blocks.push(tarHead('././@LongLink',{mode:0,uid:0,gid:0,size:ln.length,mtime:0,uname:'root',gname:'root',type:'L'}),ln,new Uint8Array((512-ln.length%512)%512))}
      blocks.push(tarHead(arc,o));
      if(data){blocks.push(data,new Uint8Array((512-data.length%512)%512))}
      listed.push(verb>1?tarRow({mode:o.mode,uname:o.uname,gname:o.gname,size:o.size,mtime:o.mtime,name:arc,type:o.type,link:o.link}):arc);
      if(n.type==='d')Object.keys(n.kids).sort().forEach(function(k){add(name.replace(/\/+$/,'')+'/'+k,path.replace(/\/+$/,'')+'/'+k)});
    }
    var outBytes=null;
    P.queue(function(){
      ops.forEach(function(x){add(x,at(x))});
      blocks.push(new Uint8Array(1024));
      var t=concat(blocks),pad=(10240-t.length%10240)%10240;t=concat([t,new Uint8Array(pad)]);
      if(verb)(file==='-'?err:function(l){say([l])})(listed.join('\n'));
      if(!comp){outBytes=t;return}
      return KIND[comp].pack(t,'',0,comp==='bzip2'?9:comp==='zstd'?3:6,{piped:true}).then(function(d){outBytes=d}); /* tar pipes the archive to zstd at its own level, 3 */
    });
    P.queue(function(){
      if(file==='-'){emit(outBytes)}
      else if(!canMake(file)){fail(file+': Cannot open: '+(P.find(P.dirOf(P.norm(file)),true)?'Permission denied':'No such file or directory'));rc=-1;return}
      else putFile(file,outBytes,{});
      if(rc){err('tar: Exiting with failure status due to previous errors')}
      P.queue(function(){P.status(rc)});
    });
    return;
  }
  /* t and x */
  var u=null,M=null;
  P.queue(function(){
    if(file==='-'){var L=P.stdin();if(!L){fail('Refusing to read archive contents from terminal (missing -f option?)');u=false;return}u=fromBin(P.joined(L))}
    else{var n=P.unread(P.find(file));if(!n||n.prot||n.type==='d'){fail(file+': Cannot open: '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));u=false;return}u=rawBytes(n)}
    var k=u[0]===0x1f&&u[1]===0x8b?'gzip':u[0]===0x42&&u[1]===0x5A&&u[2]===0x68?'bzip2':u[0]===0xFD&&u[1]===0x37?'xz':u[0]===0x28&&u[1]===0xB5?'zstd':null;
    if(!k)return;
    return KIND[k].unpack(u).then(function(r){u=r.bad?new Uint8Array(0):r.data});
  });
  P.queue(function(){
    if(u===false)return;
    M=tarParse(u);
    if(!M||!M.length&&u.length){err('tar: This does not look like a tar archive');if(u.length>=512)err('tar: Skipping to next header');err('tar: Exiting with failure status due to previous errors');P.queue(function(){P.status(2)});return} /* after the messages, which are queued */
    var want=ops.map(function(x){return x.replace(/\/+$/,'')}),seen={};
    function picked(m){var nm=m.name.replace(/\/+$/,'');if(!want.length)return true;return want.some(function(x){if(nm===x||nm.indexOf(x+'/')===0){seen[x]=true;return true}return false})}
    var out=[];
    M.forEach(function(m){
      if(!picked(m))return;
      if(mode==='t'){out.push(verb?tarRow(m):m.name);return}
      if(toOut){if(m.type==='0')emit(m.data);return}
      if(verb)out.push(verb>1?tarRow(m):m.name);
      var name=m.name.replace(/^\/+/,''),path=at(name).replace(/\/+$/,'')||'.';
      if(m.type==='5'){var d=P.find(path,true);if(!d){if(!mkdirs(path))return}else if(d.type!=='d'){err('tar: '+name+': Cannot mkdir: File exists');rc=2}return}
      if(!P.find(P.dirOf(P.norm(path)),true))mkdirs(P.dirOf(P.norm(path)));
      if(keepOld&&P.find(path,true)){err('tar: '+name+': Cannot open: File exists');rc=2;return}
      if(m.type==='2'){if(P.find(path,true))P.unlink(P.norm(path));if(!P.canWrite(P.norm(path))){err('tar: '+name+': Cannot create symlink to '+shq(m.link)+': Permission denied');rc=2;return}P.symlink(P.norm(path),m.link);return}
      if(!canMake(path)){err('tar: '+name+': Cannot open: Permission denied');rc=2;return}
      var mm=P.isRoot()?m.mode:m.mode&~P.umask();
      putFile(path,m.data,{date:new Date(m.mtime),mode:modeStr('0',mm)});
    });
    function mkdirs(p){var abs=P.norm(p),todo=[];while(!P.find(abs,true)){todo.unshift(abs);abs=P.dirOf(abs)}
      for(var q=0;q<todo.length;q++){if(!P.canWrite(todo[q])){err('tar: '+todo[q].replace(base?base+'/':'','')+': Cannot mkdir: Permission denied');rc=2;return false}P.put(todo[q],'d',{owner:P.st.user,date:P.now(),mode:P.newMode('d')})}return true}
    if(out.length)say(out);
    want.forEach(function(x){if(!seen[x]){err('tar: '+x+': Not found in archive');rc=2}});
    if(rc)err('tar: Exiting with failure status due to previous errors');
    P.queue(function(){P.status(rc)});
  });
}
function tarHelp(){say(['Usage: tar [OPTION...] [FILE]...',"GNU 'tar' saves many files together into a single tape or disk archive, and can",'restore individual files from the archive.','','Examples:',
  '  tar -cf archive.tar foo bar  # Create archive.tar from files foo and bar.','  tar -tvf archive.tar         # List all files in archive.tar verbosely.','  tar -xf archive.tar          # Extract all files from archive.tar.','',
  ' Main operation mode:','','  -A, --catenate, --concatenate   append tar files to an archive','  -c, --create               create a new archive','  -d, --diff, --compare      find differences between archive and file system',
  '      --delete               delete from the archive (not on mag tapes!)','  -r, --append               append files to the end of an archive','  -t, --list                 list the contents of an archive','  -u, --update               only append files newer than copy in archive',
  '  -x, --extract, --get       extract files from an archive','',' Compression options:','','  -a, --auto-compress        use archive suffix to determine the compression program','  -j, --bzip2                filter the archive through bzip2',
  '  -J, --xz                   filter the archive through xz','  -z, --gzip, --gunzip, --ungzip   filter the archive through gzip','      --zstd                 filter the archive through zstd','',' Device selection and switching:','',
  '  -f, --file=ARCHIVE         use archive file or device ARCHIVE','',' Local file name selection:','','  -C, --directory=DIR        change to directory DIR','      --exclude=PATTERN      exclude files, given as a PATTERN','',
  ' Informative output:','','  -v, --verbose              verbosely list files processed','','  -?, --help                 give this help list','      --usage                give a short usage message','      --version              print program version','',
  'Mandatory or optional arguments to long options are also mandatory or optional','for any corresponding short options.','','Report bugs to <bug-tar@gnu.org>.'])}
cmd('tar',tarMain);

/* ---------- file 5.46 ---------- */
var BUILD={};
function buildId(p){if(BUILD[p])return BUILD[p];var h='',s=p;for(var i=0;h.length<40;i++){s=String(P.hash(s+i,1e9));h+=(+s).toString(16)}return BUILD[p]=h.slice(0,40)}
function textKind(s,u){
  var crlf=/\r\n/.test(s),cr=!crlf&&/\r/.test(s),nl=/\n/.test(s),ascii=!/[^\x00-\x7f]/.test(s),long=0;
  s.split(/\r?\n/).forEach(function(l){if(l.length>300)long=Math.max(long,l.length)});
  var enc=ascii?'ASCII text':'Unicode text, UTF-8 text',what='';
  if(/^#!\s*(\/usr)?\/bin\/(env\s+)?(sh|dash)\b/.test(s))what='POSIX shell script, ';
  else if(/^#!\s*(\/usr)?\/bin\/(env\s+)?bash\b/.test(s))what='Bourne-Again shell script, ';
  else if(/^#!\s*(\/usr)?\/bin\/(env\s+)?perl\b/.test(s))return 'Perl script text executable';
  else if(/^#!\s*(\/usr)?\/bin\/(env\s+)?python3?(\.\d+)?\b/.test(s))what='Python script, ';
  else if(/^#!\s*(\/usr)?\/bin\/(env\s+)?(m|g|n)?awk\b/.test(s))what='awk or perl script, ';
  else if(/^\s*<(!DOCTYPE html|html)/i.test(s))what='HTML document, ';
  else if(/^\s*[{\[]/.test(s)&&(function(){try{JSON.parse(s);return true}catch(e){return false}})())return 'JSON text data';
  else if(/^#include\s*[<"]/m.test(s))what='C source, ';
  var t=what+enc+(/^#!/.test(s)&&what?' executable':'');
  var w=[];if(long)w.push('with very long lines ('+long+')');if(crlf)w.push('with CRLF line terminators');else if(cr)w.push('with CR line terminators');if(!nl&&!cr&&!crlf)w.push('with no line terminators');
  return t+(w.length?', '+w.join(', '):'');
}
function fileOf(path,n,link,brief,mime,z){
  if(link)return mime?'inode/symlink; charset=binary':'symbolic link to '+(link.sym||link);
  if(n.type==='d')return mime?'inode/directory; charset=binary':'directory';
  if(n.dev)return mime?'inode/chardevice; charset=binary':(/^b/.test(P.modeOf(n))?'block':'character')+' special ('+n.dev[0]+'/'+n.dev[1]+')';
  var abs=P.norm(path);
  if(/^\/(proc|sys)\//.test(abs))return mime?'inode/x-empty; charset=binary':'empty';
  if(n.bin&&!P.text(n).length){ /* a program or library of the system's own */
    var so=/\.so(\.|$)/.test(abs),stat=/\/(ldconfig|sln)$/.test(abs),suid=/s/.test(P.modeOf(n).slice(0,7))?'setuid ':/s/.test(P.modeOf(n).charAt(6))?'setgid ':'';
    if(mime)return so?'application/x-sharedlib; charset=binary':'application/x-pie-executable; charset=binary';
    return suid+'ELF 64-bit LSB '+(so?'shared object':'pie executable')+', x86-64, version 1 ('+(so||stat?'GNU/Linux':'SYSV')+'), '+(stat?'static-pie linked':'dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2')+', BuildID[sha1]='+buildId(abs)+', for GNU/Linux 3.2.0, stripped';
  }
  var L=P.text(n),s=P.joined(L);
  if(!s.length)return mime?'inode/x-empty; charset=binary':'empty';
  var u=looksBin(s)||n.bin?fromBin(s):null;
  if(u){
    var g=gzHead(u);
    if(g){if(mime)return 'application/gzip; charset=binary';return 'gzip compressed data, '+(g.name?'was "'+g.name+'", ':'')+(g.mtime?'last modified: '+ctime(new Date(g.mtime*1000))+', ':'')+(g.xfl===2?'max compression, ':g.xfl===4?'max speed, ':'')+'from Unix, original size modulo 2^32 '+g.size}
    if(u[0]===0x42&&u[1]===0x5A&&u[2]===0x68)return mime?'application/x-bzip2; charset=binary':'bzip2 compressed data, block size = '+String.fromCharCode(u[3])+'00k';
    if(u[0]===0xFD&&u[1]===0x37&&u[2]===0x7A)return mime?'application/x-xz; charset=binary':'XZ compressed data, checksum CRC64';
    if(u[0]===0x28&&u[1]===0xB5)return mime?'application/zstd; charset=binary':'Zstandard compressed data (v0.8+), Dictionary ID: None';
    if(u.length>=512&&TD.decode(u.subarray(257,263))==='ustar ')return mime?'application/x-tar; charset=binary':'POSIX tar archive (GNU)';
    if(isText(u))return textKind(TD.decode(u));
    return mime?'application/octet-stream; charset=binary':'data';
  }
  if(mime){var ascii=!/[^\x00-\x7f]/.test(s);return (/^#!.*\b(sh|bash|dash)\b/.test(s)?'text/x-shellscript':/^#!.*perl/.test(s)?'text/x-perl':/^#!.*python/.test(s)?'text/x-script.python':/^\s*<(!DOCTYPE html|html)/i.test(s)?'text/html':/^#include/m.test(s)?'text/x-c':'text/plain')+'; charset='+(ascii?'us-ascii':'utf-8')}
  return textKind(s);
}
cmd('file',function(a,raw,w){
  var W=w.slice(1),brief=false,mime=0,ops=[],deref=false,sep=':',z=false,end=false;
  for(var i=0;i<W.length;i++){var x=W[i];
    if(end||x.charAt(0)!=='-'||x==='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if(/^--./.test(x)){ /* file 5.46's long options (file_opts.h), as getopt_long takes them; those not shown here change nothing */
      var gl=D.gopts('file',[x],'',['help','version/v','magic-file?/m','uncompress/z','uncompress-noreport/Z','brief/b','checking-printout/c','exclude?/e','exclude-quiet?',
        'files-from?/f','separator?/F','mime/i','apple','extension','mime-type','mime-encoding','keep-going/k','list/l','dereference/L','no-dereference/h','no-buffer/n','no-pad/N',
        'print0/0','preserve-date/p','parameter?/P','raw/r','special-files/s','no-sandbox/S','compile/C','debug/d'],'',null,function(t){err('file: '+t);fileUsage();st(1);return null});
      if(!gl)return;
      var k=Object.keys(gl.o).filter(function(n){return n.length>1})[0];
      if(/^(magic-file|exclude|exclude-quiet|files-from|separator|parameter)$/.test(k)&&gl.v[k]===undefined){gl.v[k]=W[++i];if(gl.v[k]===undefined){err("file: option '--"+k+"' requires an argument");fileUsage();st(1);return}}
      if(k==='separator'){sep=gl.v[k];continue}
      if(k==='uncompress'){z=true;continue}
      if(k==='no-dereference'){deref=false;continue}
      if(!/^(brief|mime|mime-type|dereference|version|help)$/.test(k))continue;
      x='--'+k;
    }
    if(x==='--brief'){brief=true;continue}if(x==='--mime'){mime=1;continue}if(x==='--mime-type'){mime=2;continue}if(x==='--dereference'){deref=true;continue}
    if(x==='--version'){say(['file-5.46','magic file from /usr/share/misc/magic']);return}
    if(x==='--help'){say(['Usage: file [OPTION...] [FILE...]','Determine type of FILEs.','','      --help                 display this help and exit','  -v, --version              output version information and exit','  -m, --magic-file LIST      use LIST as a colon-separated list of magic','                               number files','  -z, --uncompress           try to look inside compressed files','  -b, --brief                do not prepend filenames to output lines','  -i, --mime                 output MIME type strings (--mime-type and','                               --mime-encoding)','      --mime-type            output the MIME type','  -L, --dereference          follow symlinks','  -h, --no-dereference       don\'t follow symlinks (default)','','Report bugs to https://bugs.astron.com/']);return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);if(c==='b')brief=true;else if(c==='i')mime=1;else if(c==='L')deref=true;else if(c==='h')deref=false;else if(c==='z')z=true;else if(c==='v'){say(['file-5.46','magic file from /usr/share/misc/magic']);return}
      else if(c==='F'){sep=j+1<x.length?x.slice(j+1):W[++i];break}
      else{err("file: invalid option -- '"+c+"'");fileUsage();st(1);return}}
  }
  if(!ops.length){fileUsage();st(1);return}
  var wd=ops.reduce(function(m,x){return Math.max(m,x.length)},0)+sep.length;
  var out=[];
  ops.forEach(function(x){
    var r;
    if(x==='-'){var L=P.stdin()||[];var s=P.joined(L);r=!s?'empty':looksBin(s)?fileOf('-',{type:'f',body:L},null,brief,mime):textKind(s)}
    else{
      var l=P.find(x,false,false,true),n=P.find(x),ml=D.links[P.norm(x).replace(/\/+$/,'')];
      if(ml&&!deref)l={type:'s',sym:ml};
      if(!l&&!n)r="cannot open `"+x+"' (No such file or directory)";
      else if(l&&l.type==='s'&&!deref)r=fileOf(x,l,l,brief,mime);
      else if(!n)r='broken symbolic link to '+l.sym;
      else{var rn=P.unread(n);r=rn.prot&&n.type!=='d'?"regular file, no read permission":fileOf(x,n,null,brief,mime)}
      if(mime===2)r=r.replace(/;.*$/,'');
      if(z&&n&&n.type==='f'){var u0=rawBytes(n),g=gzHead(u0);if(g){var inner=x;P.queue(function(){return gunzipOf(u0).then(function(d){if(d)out[out.indexOf('@@'+inner)]=(brief?'':(inner+':').padEnd(wd+1))+(isText(d)?textKind(TD.decode(d)):'data')+' ('+fileOf(x,n,null,brief,0).replace(/, original size modulo 2\^32 \d+$/,'')+')'})});out.push('@@'+x);return}}
    }
    out.push(brief?r:(x+sep).padEnd(wd+1)+r);
  });
  P.queue(function(){say(out)});
});
function fileUsage(){err(['Usage: file [-bcCdEhikLlNnprsSvzZ0] [--apple] [--extension] [--mime-encoding]','            [--mime-type] [-e <testname>] [-F <separator>]  [-f <namefile>]','            [-m <magicfiles>] [-P <parameter=value>] [--exclude-quiet]','            <file> ...','       file -C [-m <magicfiles>]','       file [--help]'].join('\n'))}

/* ---------- less 668, on the whole screen ---------- */
var LESSHELP=null;
function lessMain(a,raw,w){lessRun(w,null)}
/* less 668's long option names (opttbl.c), and those whose name may also be given in capitals (its TRIPLE options) */
var LESSLONG='search-skip-screen buffers auto-buffers clear-screen dumb color quit-at-eof force quit-if-one-screen hilite-search max-back-scroll ignore-case jump-target status-column lesskey-file lesskey-src lesskey-content quit-on-intr no-lessopen long-prompt line-numbers log-file LOG-FILE pattern prompt quiet silent raw-control-chars squeeze-blank-lines chop-long-lines tag tag-file underline-special version hilite-unread tabs no-init max-forw-scroll window quotes tilde help shift no-keypad old-bot follow-name use-backslash rscroll no-histdups mouse wheel-lines save-marks line-num-width status-col-width incsearch use-color file-size status-line header no-number-headers no-search-headers no-search-header-lines no-search-header-columns redraw-on-quit search-options exit-follow-on-close modelines no-vbell intr wordwrap show-preproc-errors proc-backspace proc-tab proc-return match-shift tty'.split(' '),
  LESSUP=/^(search-skip-screen|clear-screen|quit-at-eof|hilite-search|ignore-case|long-prompt|line-numbers|quiet|silent|raw-control-chars|underline-special|hilite-unread|mouse|proc-backspace|proc-tab|proc-return)$/;
function lessLong(t){ /* option.c scan_option and opttbl.c findopt_name: a name, or the start of one, up to a character that is not a letter or -. [complaint, full name] */
  function pre(ps,s,up){var n=0;for(var k=0;k<s.length;k++){var c=ps.charAt(k),sc=s.charAt(k);if(up){if(!n&&/[a-z]/.test(c))return 0;c=c.toLowerCase()}if(n&&/[A-Z]/.test(sc))sc=sc.toLowerCase();if(c!==sc)break;n++}return n} /* main.c sprefix */
  var best=null,max=0,amb=false,exact=false;
  LESSLONG.forEach(function(nm){for(var up=0;up<=1;up++){
    var n=pre(t,nm,up);
    if(n&&!/[A-Za-z-]/.test(t.charAt(n))){if(!exact&&n===max)amb=true;else if(n>max){best=nm;max=n;amb=false;exact=n===nm.length}}
    if(!LESSUP.test(nm))break;
  }});
  if(amb)return [t+' is an ambiguous abbreviation ("less --help" for help)'];
  if(!best||t.charAt(max)&&t.charAt(max)!=='=')return ['There is no '+t+' option ("less --help" for help)'];
  return [null,best];
}
function lessRun(w,given){ /* given: a document another program pipes to it, as man does (D.lessView) */
  var W=w.slice(1),files=[],num=false,chop=false,quitEnd=false,i;
  for(i=0;i<W.length;i++){var x=W[i];
    if(/^--./.test(x)){var ln=lessLong(x.slice(2));if(ln[0]){err(ln[0]);P.queue(function(){P.status(0)});continue} /* said, and less goes on */if(ln[1]==='help'||ln[1]==='version')x='--'+ln[1]}
    if(x==='--version'||x==='-V'){say(['less 668 (GNU regular expressions)','Copyright (C) 1984-2024  Mark Nudelman','','less comes with NO WARRANTY, to the extent permitted by law.','For information about the terms of redistribution,','see the file named README in the less distribution.','Home page: https://greenwoodsoftware.com/less']);return}
    if(x==='--help'){files=null;break}
    if(x.charAt(0)==='-'&&x.length>1){if(/N/.test(x))num=true;if(/S/.test(x))chop=true;if(/[eE]/.test(x))quitEnd=true;continue}
    files.push(x);
  }
  if(given){show(given);return}
  var pipe=P.stdin();
  if(files&&!files.length&&!pipe){err('Missing filename ("less --help" for help)');return}
  if(P.piped()){ /* not to a terminal: it is cat */
    if(files===null){say(helpText());return}
    if(!files.length){say(pipe);return}
    files.forEach(function(x){var n=P.unread(P.find(x));if(!n)err(x+': No such file or directory');else if(n.type==='d')err(x+' is a directory');else if(n.prot)err(x+': Permission denied');else say(P.text(n))});
    return;
  }
  var docs=[];
  if(files===null)docs.push({name:'HELP',L:helpText(),help:true});
  else if(!files.length)docs.push({name:'',L:pipe.slice(),pipe:true});
  else files.forEach(function(x){
    var n=P.unread(P.find(x));
    if(!n){err(x+': No such file or directory');return}
    if(n.type==='d'){err(x+' is a directory');return}
    if(n.prot){err(x+': Permission denied');return}
    docs.push({name:x,L:P.text(n).slice(),bin:n.bin||looksBin(P.joined(P.text(n))),node:n});
  });
  if(!docs.length)return;
  function first(){ /* the first file it can show; :n would go on to the next, and q leaves them all */
    var d=docs[0];
    if(d.bin){P.ask('"'+d.name+'" may be a binary file.  See it anyway? ',function(l){if(/^\s*y/i.test(l)){d.L=d.L.map(function(t){return t.replace(/[\x00-\x08\x0b-\x1f\x7f-]/g,function(c){var k=c.charCodeAt(0);k=k>=0xE001?k-0xE000:k;return '^'+String.fromCharCode(k===127?63:k+64)})});show(d)}});return}
    show(d);
  }
  function show(d){
    P.program(function(S0,done){
      var S=Object.create(S0,{cols:{get:function(){return Math.min(80,S0.cols)}},rows:{get:function(){return Math.min(24,S0.rows)}}}); /* the VT220's 80 by 24 */
      var top=0,first=true,msg=null,pat=null,cnt='',mode='',ans='',HL=null,over=false,info=false;
      var R='\u00052',B='\u0005z';
      function H(){return S.rows-1}
      function rows(){var L=d.L;return num?L.map(function(l,k){return String(k+1).padStart(7)+' '+l}):L}
      function draw(){
        var L=rows(),V=[],h=H(),end=top+h>=L.length;
        for(var k=0;k<h;k++){var t=L[top+k];if(t===undefined){if(d.L.length>=h||!first&&!end)V.push('~');continue}
          t=t.replace(/\t/g,function(){return '        '});
          if(HL&&pat){t=t.replace(/\u0005[\s\S]|[^\u0005]+/g,function(x){return x.charAt(0)==='\u0005'?x:x.replace(HL,function(m){return R+m+B})})} /* not inside the bold and underline marks */
          V.push(d.chop?lessChop(t,S.cols):chop?t.slice(0,S.cols):t)}
        if(end&&d.L.length<h){V=V.filter(function(x){return x!=='~'})}
        var p;
        if(mode)p=mode+ans;
        else if(msg)p=R+msg+B;
        else if(d.prompt){if(end)d.seen=true;p=R+d.prompt(top,Math.min(top+h,L.length),L.length,end,!!d.seen)+B} /* -P: its own prompt (top line, bottom line, lines, at the end, the end read) */
        else if(end)p=R+(first&&!d.pipe?d.name+' ':'')+'(END)'+B;
        else if(first&&!d.pipe&&!d.help)p=R+d.name+B;
        else if(d.help)p=R+'HELP -- Press RETURN for more, or q when done'+B;
        else p=':';
        V.push(p);
        S.draw(V,V.length-1,mode?mode.length+ans.length:p==='\u0005'?0:(p===':'?1:0));
      }
      function maxTop(){return Math.max(0,rows().length-H())}
      function go(t){top=Math.max(0,Math.min(t,Math.max(0,rows().length-1)));if(top>maxTop()&&rows().length>H())top=maxTop()}
      function search(back,again){
        if(!pat)return;
        var re;try{re=D.safeRe(pat,d.icase&&!/[A-Z]/.test(pat)?'gi':'g')}catch(e){msg='Invalid pattern  (press RETURN)';return} /* -i: a pattern with no capitals ignores case */
        HL=re;var L=d.L.map(function(l){return l.indexOf('\u0005')<0?l:l.replace(/\u0005[\s\S]/g,'')}),from=again?(back?top-1:top+1):back?top+H()-1:top+(first?0:1);
        if(!again&&!back)from=top+(first?0:1);
        for(var k=from;back?k>=0:k<L.length;k+=back?-1:1){re.lastIndex=0;if(re.test(L[k])){go(k);return}}
        msg='Pattern not found  (press RETURN)';
      }
      function key(k){
        if(mode){
          if(k==='Enter'){var m=mode;mode='';if(ans)pat=ans;if(m==='/')search(false,false);else if(m==='?')search(true,false);else if(m===':'){if(/^q/.test(ans)){quit();return}}ans='';return}
          if(k==='Backspace'){if(!ans){mode='';return}ans=ans.slice(0,-1);return}
          if(k==='C-c'||k==='Escape'){mode='';ans='';return}
          if(k.length===1)ans+=k;return;
        }
        if(msg){var was=msg;msg=null;if(k==='Enter'||k===' ')return;if(/press RETURN/.test(was)){}}
        var n=cnt?parseInt(cnt,10):0;
        if(/^[0-9]$/.test(k)){cnt+=k;return}
        cnt='';first=false;
        var h=H();
        switch(k){
          case 'q':case 'Q':case 'C-c':quit();return;
          case ' ':case 'f':case 'C-f':case 'C-v':case 'PageDown':case 'z':
            if(top>=maxTop()&&d.help){quit();return}
            go(top+(n||h));if(top>maxTop())top=maxTop();return;
          case 'b':case 'C-b':case 'PageUp':case 'w':go(top-(n||h));return;
          case 'Enter':case 'j':case 'e':case 'C-n':case 'C-e':case 'ArrowDown':case 'C-j':go(Math.min(top+(n||1),maxTop()));return;
          case 'k':case 'y':case 'C-p':case 'C-y':case 'C-k':case 'ArrowUp':go(top-(n||1));return;
          case 'd':case 'C-d':go(Math.min(top+(n||Math.floor(h/2)),maxTop()));return;
          case 'u':case 'C-u':go(top-(n||Math.floor(h/2)));return;
          case 'g':case '<':case 'Home':go(n?n-1:0);return;
          case 'G':case '>':case 'End':go(n?n-1:maxTop());return;
          case '/':case '?':case ':':mode=k;ans='';return;
          case 'n':search(false,true);return;
          case 'N':search(true,true);return;
          case '=':case 'C-g':{var L=d.L,bytes=P.joined(L).length,last=Math.min(top+h,L.length),at=P.joined(L.slice(0,last)).length;
            msg=(d.pipe?'':d.name+' ')+'lines '+(top+1)+'-'+last+'/'+L.length+' byte '+at+'/'+bytes+' '+Math.round(100*at/Math.max(1,bytes))+'%  (press RETURN)';return}
          case 'h':case 'H':if(!d.help){back=[d,top,first];d={name:'HELP',L:helpText(),help:true};top=0;return}return;
          case 'r':case 'C-r':case 'C-l':return;
          case 'v':msg=d.pipe?'Cannot edit standard input  (press RETURN)':'Cannot edit file  (press RETURN)';return;
        }
      }
      var back=null;
      function quit(){
        if(back){d=back[0];top=back[1];first=back[2];back=null;return} /* q in the help: back to the file */
        S.close();done();
      }
      if(quitEnd&&d.L.length<H()){}
      draw();
      return {feed:function(k){key(k);if(!S.closed)draw()},draw:draw,resize:draw};
    },{fit:[80,24]});
  }
  first();
}
function helpText(){
  if(!LESSHELP)LESSHELP=['','                   SUMMARY OF LESS COMMANDS','','      Commands marked with * may be preceded by a number, N.','      Notes in parentheses indicate the behavior if N is given.','      A key preceded by a caret indicates the Ctrl key; thus ^K is ctrl-K.','',
    '  h  H                 Display this help.','  q  :q  Q  :Q  ZZ     Exit.',' ---------------------------------------------------------------------------','','                           MOVING','',
    '  e  ^E  j  ^N  CR  *  Forward  one line   (or N lines).','  y  ^Y  k  ^K  ^P  *  Backward one line   (or N lines).','  f  ^F  ^V  SPACE  *  Forward  one window (or N lines).','  b  ^B  ESC-v      *  Backward one window (or N lines).',
    '  z                 *  Forward  one window (and set window to N).','  w                 *  Backward one window (and set window to N).','  ESC-SPACE         *  Forward  one window, but don\'t stop at end-of-file.',
    '  d  ^D             *  Forward  one half-window (and set half-window to N).','  u  ^U             *  Backward one half-window (and set half-window to N).','  ESC-)  RightArrow *  Right one half screen width (or N positions).',
    '  ESC-(  LeftArrow  *  Left  one half screen width (or N positions).','  ESC-}  ^RightArrow   Right to last column displayed.','  ESC-{  ^LeftArrow    Left  to first column.','  F                    Forward forever; like "tail -f".',
    '  ESC-F                Like F but stop when search pattern is found.','  r  ^R  ^L            Repaint screen.','  R                    Repaint screen, discarding buffered input.','        ---------------------------------------------------',
    '        Default "window" is the screen height.','        Default "half-window" is half of the screen height.',' ---------------------------------------------------------------------------','','                          SEARCHING','',
    '  /pattern          *  Search forward for (N-th) matching line.','  ?pattern          *  Search backward for (N-th) matching line.','  n                 *  Repeat previous search (for N-th occurrence).','  N                 *  Repeat previous search in reverse direction.',
    '  ESC-n             *  Repeat previous search, spanning files.','  ESC-N             *  Repeat previous search, reverse dir. & spanning files.','  ^O^N  ^On         *  Search forward for (N-th) OSC8 hyperlink.','  ^O^P  ^Op         *  Search backward for (N-th) OSC8 hyperlink.',
    '  ^O^L  ^Ol            Jump to the currently selected OSC8 hyperlink.','  ESC-u                Undo (toggle) search highlighting.','  ESC-U                Clear search highlighting.','  &pattern          *  Display only matching lines.',
    '        ---------------------------------------------------','        A search pattern may begin with one or more of:','        ^N or !  Search for NON-matching lines.','        ^E or *  Search multiple files (pass thru END OF FILE).',
    '        ^F or @  Start search at FIRST file (for /) or last file (for ?).','        ^K       Highlight matches, but don\'t move (KEEP position).','        ^R       Don\'t use REGULAR EXPRESSIONS.','        ^S n     Search for match in n-th parenthesized subpattern.',
    '        ^W       WRAP search if no match found.','        ^L       Enter next character literally into pattern.',' ---------------------------------------------------------------------------','','                           JUMPING','',
    '  g  <  ESC-<       *  Go to first line in file (or line N).','  G  >  ESC->       *  Go to last line in file (or line N).','  p  %              *  Go to beginning of file (or N percent into file).','  t                 *  Go to the (N-th) next tag.',
    '  T                 *  Go to the (N-th) previous tag.','  {  (  [           *  Find close bracket } ) ].','  }  )  ]           *  Find open bracket { ( [.','  ESC-^F <c1> <c2>  *  Find close bracket <c2>.','  ESC-^B <c1> <c2>  *  Find open bracket <c1>.',
    '        ---------------------------------------------------','        Each "find close bracket" command goes forward to the close bracket ','          matching the (N-th) open bracket in the top line.','        Each "find open bracket" command goes backward to the open bracket ',
    '          matching the (N-th) close bracket in the bottom line.','','  m<letter>            Mark the current top line with <letter>.','  M<letter>            Mark the current bottom line with <letter>.','  \'<letter>            Go to a previously marked position.',
    '  \'\'                   Go to the previous position.','  ^X^X                Same as \'.','  ESC-m<letter>        Clear a mark.','        ---------------------------------------------------','        A mark is any upper-case or lower-case letter.',
    '        Certain marks are predefined:','             ^  means  beginning of the file','             $  means  end of the file',' ---------------------------------------------------------------------------','','                        CHANGING FILES','',
    '  :e [file]            Examine a new file.','  ^X^V                 Same as :e.','  :n                *  Examine the (N-th) next file from the command line.','  :p                *  Examine the (N-th) previous file from the command line.',
    '  :x                *  Examine the first (or N-th) file from the command line.','  ^O^O                 Open the currently selected OSC8 hyperlink.','  :d                   Delete the current file from the command line list.','  =  ^G  :f            Print current file name.',
    ' ---------------------------------------------------------------------------','','                    MISCELLANEOUS COMMANDS','','  -<flag>              Toggle a command line option [see OPTIONS below].','  --<name>             Toggle a command line option, by name.',
    '  _<flag>              Display the setting of a command line option.','  __<name>             Display the setting of an option, by name.','  +cmd                 Execute the less cmd each time a new file is examined.','',
    '  !command             Execute the shell command with $SHELL.','  #command             Execute the shell command, expanded like a prompt.','  |Xcommand            Pipe file between current pos & mark X to shell command.',
    '  s file               Save input to a file.','  v                    Edit the current file with $VISUAL or $EDITOR.','  V                    Print version number of "less".',' ---------------------------------------------------------------------------'];
  return LESSHELP;
}
cmd(['less','pager'],lessMain);
/* -S (LESS=FRSXMK, as systemd's programs set it): a line wider than the screen shows what fits but its last column, which has a ">" in
   reverse video (less 668's --rscroll default; real trixie, booted: g3-deb/real/vm.txt l01). t may have bold and underline marks */
function lessChop(t,w){
  var n=0,i,o='',k='';
  if(t.replace(/\u0005[\s\S]?/g,'').length<=w)return t;
  for(i=0;i<t.length&&n<w-1;i++){var c=t.charAt(i);if(c==='\u0005'){k=t.charAt(i+1);o+=c+k;i++;continue}o+=c;n++}
  return o+(k&&k!=='z'?'\u0005z':'')+'\u00052>\u0005z';
}
D.lessChop=lessChop;
D.lessView=function(d){lessRun(['less'],d)}; /* d: {name, L: its lines (bold and underline marked as the terminal marks them), pipe, prompt(top, bottom, lines, end, endRead), icase} */

/* ---------- more: util-linux 2.41's (text-utils/more.c), on the serial console: TERM=vt220 and no window size, so 24 lines of 80.
   23 lines a screen, then --More--(n%) by the bytes shown so far (no % for a pipe), which a key wipes again. space or z: the next
   screen; return: a line; d or ^D: 11 more; s, f: skip lines, screens; b or ^B: a screen back; /re and n: search; =, :f: where;
   :n, :p: the next and previous file; h or ?: the help; q, Q or ^C: quit. Several files: each after a :::::::::::::: heading, and
   --More--(Next file: x) between them. A file that fits ends without asking. Not to a terminal it copies, with the headings */
var MOREHELP=['Most commands optionally preceded by integer argument k.  Defaults in brackets.','Star (*) indicates argument becomes new default.',
  '-------------------------------------------------------------------------------','<space>                 Display next k lines of text [current screen size]',
  'z                       Display next k lines of text [current screen size]*','<return>                Display next k lines of text [1]*',
  'd or ctrl-D             Scroll k lines [current scroll size, initially 11]*','q or Q or <interrupt>   Exit from more','s                       Skip forward k lines of text [1]',
  'f                       Skip forward k screenfuls of text [1]','b or ctrl-B             Skip backwards k screenfuls of text [1]',"'                       Go to place where previous search started",
  '=                       Display current line number','/<regular expression>   Search for kth occurrence of regular expression [1]','n                       Search for kth occurrence of last r.e [1]',
  '!<cmd> or :!<cmd>       Execute <cmd> in a subshell',"v                       Start up '/usr/bin/vi' at current line",'ctrl-L                  Redraw screen',
  ':n                      Go to kth next file [1]',':p                      Go to kth previous file [1]',':f                      Display current file name and line number',
  '.                       Repeat previous command','-------------------------------------------------------------------------------'];
var MOREUSE=['','Usage:',' more [options] <file>...','','Display the contents of a file in a terminal.','','Options:',' -d, --silent          display help instead of ringing bell',
  ' -f, --logical         count logical rather than screen lines',' -l, --no-pause        suppress pause after form feed',' -c, --print-over      do not scroll, display text and clean line ends',
  ' -p, --clean-print     do not scroll, clean screen and display text',' -e, --exit-on-eof     exit on end-of-file',' -s, --squeeze         squeeze multiple blank lines into one',
  ' -u, --plain           suppress underlining and bold',' -n, --lines <number>  the number of lines per screenful',' -<number>             same as --lines',
  ' +<number>             display file beginning from line number',' +/<pattern>           display file beginning from pattern match','',' -h, --help            display this help',
  ' -V, --version         display version','','For more details see more(1).'];
function moreMain(a,raw,w){
  var W=w.slice(1),F=[],o={},i,x,m,page=0,start=0,find=null;
  function bad(t){err('more: '+t);err("Try 'more --help' for more information.");P.status(1)}
  for(i=0;i<W.length;i++){x=W[i];
    if(x==='--'){F=F.concat(W.slice(i+1));break}
    if((m=/^\+(\d+)$/.exec(x))){start=Math.max(0,+m[1]-1);continue}
    if(x.slice(0,2)==='+/'){find=x.slice(2);continue}
    if(x==='--help'||x==='-h'){say(MOREUSE);return}
    if(x==='--version'||x==='-V'){P.typeLine('more from util-linux 2.41.5');return}
    if((m=/^--lines(?:=(.*))?$/.exec(x))||x==='-n'){var v=m&&m[1]!==undefined?m[1]:W[++i];if(v===undefined){bad("option '"+x+"' requires an argument");return}if(!/^\d+$/.test(v)){err("more: failed to parse number of lines: '"+v+"'");P.status(1);return}page=+v;continue}
    if(/^--(silent|logical|no-pause|print-over|clean-print|exit-on-eof|squeeze|plain)$/.test(x)){o[{silent:'d',logical:'f','no-pause':'l','print-over':'c','clean-print':'p','exit-on-eof':'e',squeeze:'s',plain:'u'}[x.slice(2)]]=true;continue}
    if(/^--/.test(x)){bad("unrecognized option '"+x+"'");return}
    if(/^-\d+$/.test(x)){page=+x.slice(1);continue}
    if(x.charAt(0)==='-'&&x.length>1){
      for(var k=1;k<x.length;k++){var c=x.charAt(k);if('dflcpesu'.indexOf(c)>=0)o[c]=true;else if(/\d/.test(c)){page=+x.slice(k);break}else if(c==='n'){var v2=x.slice(k+1)||W[++i];if(!/^\d+$/.test(v2||'')){err("more: failed to parse number of lines: '"+v2+"'");P.status(1);return}page=+v2;break}else{bad("invalid option -- '"+c+"'");return}}
      continue;
    }
    F.push(x);
  }
  var I=P.stdin(),tty=!P.piped();
  if(!F.length&&!I){bad('bad usage');return}
  function sq(L){if(!o.s)return L;var r=[];L.forEach(function(l){if(l!==''||r[r.length-1]!=='')r.push(l)});return r}
  var J=[]; /* {name, L: its lines, msg: a message in its place, pipe} */
  if(!F.length||I&&tty)J.push({name:'',L:sq(I.splice(0)),pipe:true}); /* a standard input that is not the terminal comes first, before the files (util-linux more: more file </dev/null, as bsd-mailx runs the pager, says --More--(Next file: file) at once) */
  F.forEach(function(f){
    var n=P.find(f);
    if(!n){J.push({name:f,err:'more: cannot open '+f+': No such file or directory'});return}
    if(n.type==='d'){J.push({name:f,msg:['','*** '+f+': directory ***','']});return}
    if(!P.unread(n)||n.prot){J.push({name:f,err:'more: cannot open '+f+': Permission denied'});return}
    var T=P.text(n);
    if(n.bin||looksBin(P.joined(T))){J.push({name:f,msg:['','******** '+f+': Not a text file ********','']});return}
    J.push({name:f,L:tty?sq(T.slice()):T.slice()});
  });
  var head=J.length>1||!tty; /* the headings: on a terminal only for several inputs; into a pipe for every file */
  if(J.some(function(j){return j.err}))P.queue(function(){P.status(0)}); /* a file it cannot open is no failure */
  if(!tty){J.forEach(function(j){if(j.err)err(j.err);else if(j.msg)say(j.msg);else say((F.length?['::::::::::::::',j.name,'::::::::::::::']:[]).concat(j.L))});return}
  var ROWS=24,COLS=80,LPS=page||ROWS-1,DS=page?Math.max(1,Math.floor(page/2)):11,quit=false,lastRe=null;
  function rowsOf(l){if(o.f)return 1;var t=l.replace(/\t/g,'        ');return Math.max(1,Math.ceil(t.length/COLS))}
  function bytes(l){return TE.encode(l).length+1}
  function wipe(to){var ob=document.getElementById('out'),l=ob&&ob.lastElementChild;if(!l)return;if(to==null)ob.removeChild(l);else l.textContent=to} /* more's \r and erase to the end of the line, over its prompt */
  function key(p){var k;P.queue(function(){return P.readKey(p,true).then(function(v){k=v})});return function(){return k}}
  (function file(j,from){
    if(quit||j>=J.length)return;
    var d=J[j],last=j===J.length-1,next=J[j+1];
    function between(){ /* at the end of a file with more to come: --More--(Next file: x) */
      if(last)return;
      var got=key('--More--(Next file: '+next.name+')'+(o.d?"[Press space to continue, 'q' to quit.]":''));
      P.queue(function(){var k=got();wipe();if(k==='q'||k==='Q'||k==='C-c'){quit=true;return}file(j+1)});
    }
    if(d.err){err(d.err);P.queue(function(){P.status(0)});between();return}
    if(d.msg){say(d.msg);file(j+1);return}
    var L=d.L,total=L.reduce(function(t,l){return t+bytes(l)},0),at=0,pos=0,heading=head&&!d.pipe?['::::::::::::::',d.name,'::::::::::::::']:[];
    if(j===0&&start)at=Math.min(start,L.length);
    function show(n,pre){ /* n screen lines from at, after pre (a heading takes its lines too) */
      var S=(pre||[]).slice(),used=S.length;
      while(at<L.length&&used<n){var r=rowsOf(L[at]);if(used&&used+r>n)break;S.push(L[at]);used+=r;at++}
      pos=L.slice(0,at).reduce(function(t,l){return t+bytes(l)},0);
      say(S);
    }
    function search(re,cnt,then){ /* the cnt-th line from here that matches: shown from two lines before it, after ...skipping */
      var hit=-1,c=0;for(var q=at;q<L.length;q++)if(re.test(L[q])&&++c>=cnt){hit=q;break}
      if(hit<0){then(false);return}
      say(['','...skipping']);at=Math.max(0,hit-2);show(LPS-1);then(true);
    }
    var first=(from===undefined?heading:[]);
    if(j===0&&find!==null){
      var re0=regex(find);
      if(re0&&L.some(function(l){return re0.test(l)})){lastRe=re0;say(heading);search(re0,1,function(){});}else show(LPS,first);
    }
    else show(LPS,first);
    (function prompt(msg){
      if(quit)return;
      if(at>=L.length){between();return}
      var pct=d.pipe?'':'('+Math.floor(pos*100/Math.max(1,total))+'%)',got=key(msg!=null?msg:'--More--'+pct+(o.d?"[Press space to continue, 'q' to quit.]":''));
      P.queue(function(){
        var k=got(),cnt='';
        (function cmd(k){
          if(/^[0-9]$/.test(k)){cnt+=k;var g2=key('');P.queue(function(){wipe();cmd(g2())});return}
          var n=cnt?+cnt:0;
          if(k==='q'||k==='Q'||k==='C-c'){wipe();quit=true;return}
          if(k===' '||k==='z'){wipe();if(k==='z'&&n)LPS=n;show(n||LPS);prompt();return}
          if(k==='Enter'||k==='\n'){wipe();show(n||1);prompt();return}
          if(k==='d'||k==='C-d'){wipe();if(n)DS=n;show(DS);prompt();return}
          if(k==='s'||k==='f'){var sk=k==='s'?(n||1):(n||1)*LPS;sk=Math.min(sk,L.length-at);wipe('');say(['...skipping '+sk+' line'+(sk===1?'':'s')]);at+=sk;show(LPS);prompt();return}
          if(k==='b'||k==='C-b'){
            if(d.pipe){wipe();prompt();return}
            var back=n||1;wipe('...back '+back+' page'+(back===1?'':'s'));at=Math.max(0,at-LPS*(back+1));show(LPS);prompt();return;
          }
          if(k==='='){wipe();prompt(String(at));return}
          if(k==='h'||k==='?'){wipe();say(MOREHELP);prompt();return}
          if(k===':'){var g3=key('');P.queue(function(){var c2=g3();wipe();
            if(c2==='f'){prompt('"'+d.name+'" line '+at);return}
            if(c2==='n'){if(last){prompt();return}quit=false;file(j+1);return}
            if(c2==='p'){if(j>0){file(j-1);return}prompt();return}
            if(c2==='q'){quit=true;return}
            prompt();
          });return}
          if(k==='/'||k==='n'){
            wipe();
            var go=function(re){if(!re){prompt('No previous regular expression');return}lastRe=re;search(re,n||1,function(ok){if(!ok){prompt('Pattern not found');return}prompt()})};
            if(k==='n'){go(lastRe);return}
            var got4=null;P.queue(function(){return P.readLine('/',true).then(function(v){got4=v})});
            P.queue(function(){wipe();if(got4===null||got4===P.INT){prompt();return}var re=regex(got4);if(!re){prompt();return}say(['/'+got4]);go(re)});
            return;
          }
          wipe();prompt(o.d?"[Press 'h' for instructions.]":undefined); /* anything else rings the bell */
        })(k);
      });
    })();
  })(0);
  function regex(s){try{return D.safeRe(s.replace(/\\([(){}|+?])/g,'$1'))}catch(e){return null}}
}
cmd('more',moreMain);

/* ---------- GNU Wget 1.25.0, on a server whose resolver and routes out answer nothing ---------- */
function stamp(){var d=P.now();return d.getFullYear()+'-'+P.p2(d.getMonth()+1)+'-'+P.p2(d.getDate())+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds())}
function hostsOf(h){
  if(h==='localhost'||h==='ip6-localhost'||h==='ip6-loopback')return h==='localhost'?['::1','127.0.0.1']:['::1'];
  if(h===P.st.hostname)return ['127.0.1.1'];
  return null;
}
cmd('wget',function(a,raw,w){
  var W=w.slice(1),urls=[],quiet=false,outDoc=null,i,rc=0,verbose=true,tries=20;
  for(i=0;i<W.length;i++){var x=W[i];
    if(x==='--version'||x==='-V'){say(['GNU Wget 1.25.0 built on linux-gnu.','','-cares +digest -gpgme +https +ipv6 +iri +large-file -metalink +nls ','+ntlm +opie +psl +ssl/gnutls ','','Wgetrc: ','    /etc/wgetrc (system)','Locale: ','    /usr/share/locale ','Compile: ','    gcc -DHAVE_CONFIG_H -DSYSTEM_WGETRC="/etc/wgetrc" ','    -DLOCALEDIR="/usr/share/locale" -I. -I../../src -I../lib ','','Copyright (C) 2024 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later','<https://www.gnu.org/licenses/gpl.html>.','This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.','','Originally written by Hrvoje Niksic <hniksic@xemacs.org>.','Please send bug reports and questions to <bug-wget@gnu.org>.']);return}
    if(x==='--help'||x==='-h'){say(['GNU Wget 1.25.0, a non-interactive network retriever.','Usage: wget [OPTION]... [URL]...','','Mandatory arguments to long options are mandatory for short options too.','','Startup:','  -V,  --version                   display the version of Wget and exit','  -h,  --help                      print this help','  -b,  --background                go to background after startup','  -e,  --execute=COMMAND           execute a `.wgetrc\'-style command','',
      'Logging and input file:','  -o,  --output-file=FILE          log messages to FILE','  -a,  --append-output=FILE        append messages to FILE','  -q,  --quiet                     quiet (no output)','  -v,  --verbose                   be verbose (this is the default)','  -nv, --no-verbose                turn off verboseness, without being quiet',
      '  -i,  --input-file=FILE           download URLs found in local or external FILE','','Download:','  -t,  --tries=NUMBER              set number of retries to NUMBER (0 unlimits)','  -O,  --output-document=FILE      write documents to FILE','  -c,  --continue                  resume getting a partially-downloaded file',
      '  -T,  --timeout=SECONDS           set all timeout values to SECONDS','  -N,  --timestamping              don\'t re-retrieve files unless newer than','                                     local','  -S,  --server-response           print server response','       --spider                    don\'t download anything','',
      'Directories:','  -P,  --directory-prefix=PREFIX   save files to PREFIX/..','','HTTP options:','       --user=USER                 set both ftp and http user to USER','       --password=PASS             set both ftp and http password to PASS','  -U,  --user-agent=AGENT          identify as AGENT instead of Wget/VERSION','',
      'Recursive download:','  -r,  --recursive                 specify recursive download','  -l,  --level=NUMBER              maximum recursion depth (inf or 0 for infinite)','','Email bug reports, questions, discussions to <bug-wget@gnu.org>','and/or open issues at https://savannah.gnu.org/bugs/?func=additem&group=wget.']);return}
    if(x==='-q'||x==='--quiet'){quiet=true;continue}
    if(x==='-nv'||x==='--no-verbose'){verbose=false;continue}
    var m=/^(?:-O|--output-document=?)(.*)$/.exec(x);if(m){outDoc=m[1]||W[++i];continue}
    if(/^(-[tTPUoaeil]|--(tries|timeout|directory-prefix|user-agent|output-file|append-output|execute|input-file|level|user|password))$/.test(x)){i++;continue}
    if(x.charAt(0)==='-'&&x.length>1&&/^-[bcNSrvkmp]+$|^--/.test(x))continue;
    if(x.charAt(0)==='-'&&x.length>1){err("wget: invalid option -- '"+x.charAt(1)+"'");err('Usage: wget [OPTION]... [URL]...');err('');err("Try `wget --help' for more options.");st(2);return}
    urls.push(x);
  }
  if(!urls.length){err('wget: missing URL');err('Usage: wget [OPTION]... [URL]...');err('');err("Try `wget --help' for more options.");st(1);return}
  if(outDoc&&outDoc!=='-'){if(!P.writeFile(outDoc,[],false)){err(outDoc+': Permission denied');st(3);return}}
  var L=[];function log(s){if(!quiet&&verbose)L.push(s)}
  urls.forEach(function(u0){
    var u=u0,m=/^([a-zA-Z][a-zA-Z0-9+.-]*):\/\//.exec(u);
    if(!m){log('Prepended http:// to \''+u+'\'');u='http://'+u}
    else if(!/^(https?|ftps?)$/i.test(m[1])){L.push(u+': Unsupported scheme.');rc=Math.max(rc,1);return}
    var p=/^([a-z]+):\/\/(\[[^\]]+\]|[^\/:?#]*)(?::(\d+))?([^#]*)/i.exec(u),sch=p[1].toLowerCase(),host=p[2],port=p[3]||{http:'80',https:'443',ftp:'21',ftps:'990'}[sch],path=p[4]||'/';
    if(!host){L.push(u+': Invalid host name.');rc=Math.max(rc,1);return}
    var shown=sch+'://'+host+(p[3]?':'+p[3]:'')+(path||'/');
    log('--'+stamp()+'--  '+shown);
    if(sch==='ftp'&&!outDoc)log("           => '"+(path.split('/').pop()||'index.html')+"'");
    var ip=/^\[(.*)\]$/.exec(host);
    if(ip||/^\d+\.\d+\.\d+\.\d+$/.test(host)){var a0=ip?ip[1]:host;
      var local=/^(127\.|::1$)/.test(a0)||a0===P.debian.ip4;
      log('Connecting to '+(ip?'['+a0+']':a0)+':'+port+'... failed: '+(local?'Connection refused.':'Network is unreachable.'));rc=4;return}
    var H=hostsOf(host);
    if(H){log('Resolving '+host+' ('+host+')... '+H.join(', '));H.forEach(function(x){log('Connecting to '+host+' ('+host+')|'+x+'|:'+port+'... failed: Connection refused.')});rc=4;return}
    log('Resolving '+host+' ('+host+')... failed: Temporary failure in name resolution.');
    if(!quiet)L.push("wget: unable to resolve host address '"+host+"'");rc=4;
  });
  if(L.length)err(L.join('\n'));
  st(rc);
});

/* ---------- lsof 4.99.4, as an unprivileged user runs it ---------- */
cmd('lsof',function(a,raw,w){
  var W=w.slice(1),pids=null,users=null,net=false,names=[],i,neg=false;
  for(i=0;i<W.length;i++){var x=W[i];
    if(x==='-v'||x==='-V'&&false){err(['lsof version information:','    revision: 4.99.4','    latest revision: https://github.com/lsof-org/lsof','    latest FAQ: https://github.com/lsof-org/lsof/blob/master/00FAQ','    latest (non-formatted) man page: https://github.com/lsof-org/lsof/blob/master/Lsof.8','    configuration info: libc-based socket type detection','    Anyone can list all files.','    /dev warnings are disabled.','    Kernel ID check is disabled.'].join('\n'));return}
    if(x==='-h'||x==='-?'){err(['lsof 4.99.4',' usage: [-?abhKlnNoOPRtUvVX] [+|-c c] [+|-d s] [+D D] [+|-E] [+|-e s] [+|-f[gG]]',' [-F [f]] [-g [s]] [-i [i]] [+|-L [l]] [+m [m]] [+|-M] [-o [o]] [-p s]',' [+|-r [t]] [-s [p:s]] [-S [t]] [-T [t]] [-u s] [+|-w] [-x [fl]] [--] [names]','Use the ``-h\'\' option to get more help information.'].join('\n'));st(1);return}
    var m=/^-p(.*)$/.exec(x);if(m){pids=(m[1]||W[++i]||'').split(',');continue}
    m=/^-u(.*)$/.exec(x);if(m){users=(m[1]||W[++i]||'').split(',');continue}
    if(/^-i/.test(x)){net=true;continue}
    if(/^[-+][a-zA-Z]/.test(x))continue;
    names.push(x);
  }
  var me=P.st.user,PR=P.debian.procRows?P.debian.procRows():[],R=[];
  function rowsOf(r){ /* r: [user, pid, command, cwd] */
    var cmd=r[2].slice(0,9),pid=r[1],u=r[0],own=u===me||P.isRoot();
    if(!own)return [[cmd,pid,u,'cwd','unknown','','','','/proc/'+pid+'/cwd (readlink: Permission denied)'],[cmd,pid,u,'rtd','unknown','','','','/proc/'+pid+'/root (readlink: Permission denied)'],
      [cmd,pid,u,'txt','unknown','','','','/proc/'+pid+'/exe (readlink: Permission denied)'],[cmd,pid,u,'NOFD','','','','','/proc/'+pid+'/fd (opendir: Permission denied)']];
    var cwd=r[3]||'/',exe=r[4]||'/usr/bin/'+r[2],en=P.find(exe),sz=en?P.fsize(en):0;
    return [[cmd,pid,u,'cwd','DIR','254,1','4096',String(P.ino(cwd)),cwd],[cmd,pid,u,'rtd','DIR','254,1','4096','2','/'],[cmd,pid,u,'txt','REG','254,1',String(sz),String(P.ino(exe)),exe],
      [cmd,pid,u,'mem','REG','254,1','2003408',String(P.ino('libc')),'/usr/lib/x86_64-linux-gnu/libc.so.6'],[cmd,pid,u,'mem','REG','254,1','236616',String(P.ino('ld')),'/usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2'],
      [cmd,pid,u,'0u','CHR','4,64','0t0','30','/dev/ttyS0'],[cmd,pid,u,'1u','CHR','4,64','0t0','30','/dev/ttyS0'],[cmd,pid,u,'2u','CHR','4,64','0t0','30','/dev/ttyS0']];
  }
  PR.forEach(function(r){
    if(pids&&pids.indexOf(String(r[1]))<0)return;
    if(users&&users.indexOf(r[0])<0)return;
    rowsOf(r).forEach(function(x){R.push(x)});
  });
  if(net){ /* the sockets of the guest's own processes: none */
    if(P.isRoot()){R=[['sshd',String(PR.filter(function(r){return /sshd/.test(r[2])}).map(function(r){return r[1]})[0]||598),'root','6u','IPv4','12345','0t0','TCP','*:ssh (LISTEN)'],['sshd',String(PR.filter(function(r){return /sshd/.test(r[2])}).map(function(r){return r[1]})[0]||598),'root','7u','IPv6','12347','0t0','TCP','*:ssh (LISTEN)']]}
    else R=[];
  }
  if(names.length){
    var abs=names.map(function(x){return P.norm(x)}),bad=false;
    names.forEach(function(x,k){if(!P.find(x)){err('lsof: status error on '+x+': No such file or directory');bad=true}});
    R=R.filter(function(r){return abs.some(function(p){return r[8]===p||(r[3]==='cwd'&&r[8]===p)})});
    if(bad&&!R.length){err(['lsof 4.99.4',' latest revision: https://github.com/lsof-org/lsof',' latest FAQ: https://github.com/lsof-org/lsof/blob/master/00FAQ',' latest (non-formatted) man page: https://github.com/lsof-org/lsof/blob/master/Lsof.8',' usage: [-?abhKlnNoOPRtUvVX] [+|-c c] [+|-d s] [+D D] [+|-E] [+|-e s] [+|-f[gG]]',' [-F [f]] [-g [s]] [-i [i]] [+|-L [l]] [+m [m]] [+|-M] [-o [o]] [-p s]',' [+|-r [t]] [-s [p:s]] [-S [t]] [-T [t]] [-u s] [+|-w] [-x [fl]] [--] [names]','Use the ``-h\'\' option to get more help information.'].join('\n'));st(1);return}
  }
  if(!R.length){st(1);return}
  var Hd=net?['COMMAND','PID','USER','FD','TYPE','DEVICE','SIZE/OFF','NODE','NAME']:['COMMAND','PID','USER','FD','TYPE','DEVICE','SIZE/OFF','NODE','NAME'];
  var wd=Hd.map(function(h,k){return R.reduce(function(m,r){return Math.max(m,String(r[k]).length)},h.length)});
  function fmt(r){return r.map(function(c,k){c=String(c);return k===8?c:k===0||k===3&&false?c.padEnd(wd[k]):k===2||k===4?c.padStart(wd[k]):k===3?c.padStart(Math.max(3,wd[k]-1)).padEnd(wd[k]):c.padStart(wd[k])}).join(' ').replace(/\s+$/,'')}
  say([fmt(Hd)].concat(R.map(fmt)));
});

/* ---------- the other ways out: OpenSSH 10.0p2, inetutils telnet 2.6, netcat-traditional 1.10, bind9 9.20 (dig, host, nslookup) and traceroute 2.1.6.
   The resolver's servers (/etc/resolv.conf) never answer, and every route out is refused, as wget finds */
function nsList(){return (P.text(P.find('/etc/resolv.conf'))||[]).map(function(l){var m=/^nameserver\s+(\S+)/.exec(l);return m&&m[1]}).filter(Boolean)}
function local(h){return /^(localhost|ip6-localhost|ip6-loopback)$/.test(h)||h===P.st.hostname||/^(127\.|::1$)/.test(h)||h===P.debian.ip4}
function isIp(h){return /^\d+\.\d+\.\d+\.\d+$/.test(h)||/:/.test(h)}
cmd('ssh',function(a,raw,w){
  var W=w.slice(1),host=null,port='22',i;
  for(i=0;i<W.length;i++){var x=W[i];
    if(x==='-V'){err('OpenSSH_10.0p2 Debian-7+deb13u4, OpenSSL 3.5.7 9 Jun 2026');return}
    if(x==='-p'){port=W[++i];continue}
    if(/^-[bcDEeFIiJLlmOoQRSWw]$/.test(x)){i++;continue}
    if(x.charAt(0)==='-')continue;
    host=x;break;
  }
  if(!host){err(['usage: ssh [-46AaCfGgKkMNnqsTtVvXxYy] [-B bind_interface] [-b bind_address]','           [-c cipher_spec] [-D [bind_address:]port] [-E log_file]','           [-e escape_char] [-F configfile] [-I pkcs11] [-i identity_file]','           [-J destination] [-L address] [-l login_name] [-m mac_spec]','           [-O ctl_cmd] [-o option] [-P tag] [-p port] [-R address]','           [-S ctl_path] [-W host:port] [-w local_tun[:remote_tun]]','           destination [command [argument ...]]','       ssh [-Q query_option]'].join('\n'));st(255);return}
  var h=host.replace(/^.*@/,'').replace(/^ssh:\/\//,'');
  if(local(h))err('ssh: connect to host '+h+' port '+port+': '+(port==='22'?'Connection refused':'Connection refused'));
  else if(isIp(h))err('ssh: connect to host '+h+' port '+port+': Network is unreachable');
  else err('ssh: Could not resolve hostname '+h+': Temporary failure in name resolution');
  st(255);
});
cmd('scp',function(a,raw,w){
  var f=w.slice(1).filter(function(x){return x.charAt(0)!=='-'});
  if(f.length<2){err('usage: scp [-346ABCOpqRrsTv] [-c cipher] [-D sftp_server_path] [-F ssh_config]\n           [-i identity_file] [-J destination] [-l limit] [-o ssh_option]\n           [-P port] [-S program] [-X sftp_option] source ... target');st(1);return}
  var rem=f.filter(function(x){return /^[^\/]*:/.test(x)});
  var loc=f.slice(0,-1).filter(function(x){return !/^[^\/]*:/.test(x)});
  for(var i=0;i<loc.length;i++)if(!P.find(loc[i])){err('scp: stat local "'+loc[i]+'": No such file or directory');st(255);return}
  if(!rem.length){P.exec('cp '+f.map(shq).join(' '));return}
  var h=rem[0].replace(/:.*$/,'').replace(/^.*@/,'');
  err(local(h)?'ssh: connect to host '+h+' port 22: Connection refused':isIp(h)?'ssh: connect to host '+h+' port 22: Network is unreachable':'ssh: Could not resolve hostname '+h+': Temporary failure in name resolution');
  err('scp: Connection closed');st(255);
});
cmd('telnet',function(a,raw,w){
  var f=w.slice(1).filter(function(x){return x.charAt(0)!=='-'});
  if(!f.length){P.ask('telnet> ',function(l){});return}
  var h=f[0],port=f[1]||'telnet';
  if(isIp(h)){err('Trying '+h+'...');err('telnet: Unable to connect to remote host: '+(local(h)?'Connection refused':'Network is unreachable'));st(1);return}
  if(local(h)){err('Trying ::1...');err('Trying 127.0.0.1...');err('telnet: Unable to connect to remote host: Connection refused');st(1);return}
  err('Server lookup failure:  '+h+':'+port+', Temporary failure in name resolution');st(1);
});
cmd(['nc','netcat'],function(a,raw,w){
  var W=w.slice(1),v=W.some(function(x){return /^-[a-z]*v/.test(x)}),f=W.filter(function(x,i){return x.charAt(0)!=='-'&&!/^-[pswiq]$/.test(W[i-1]||'')});
  if(W.indexOf('-h')>=0||!f.length&&!W.some(function(x){return /l/.test(x)&&x.charAt(0)==='-'})){err('[v1.10-50]\nconnect to somewhere:\tnc [-options] hostname port[s] [ports] ... \nlisten for inbound:\tnc -l -p port [-options] [hostname] [port]\noptions:\n\t-c shell commands\tas `-e\'; use /bin/sh to exec [dangerous!!]\n\t-e filename\t\tprogram to exec after connect [dangerous!!]\n\t-b\t\t\tallow broadcasts\n\t-g gateway\t\tsource-routing hop point[s], up to 8\n\t-G num\t\t\tsource-routing pointer: 4, 8, 12, ...\n\t-h\t\t\tthis cruft\n\t-i secs\t\t\tdelay interval for lines sent, ports scanned\n\t-k                      set keepalive option on socket\n\t-l\t\t\tlisten mode, for inbound connects\n\t-n\t\t\tnumeric-only IP addresses, no DNS\n\t-o file\t\t\thex dump of traffic\n\t-p port\t\t\tlocal port number\n\t-r\t\t\trandomize local and remote ports\n\t-q secs\t\t\tquit after EOF on stdin and delay of secs\n\t-s addr\t\t\tlocal source address\n\t-T type\t\t\tset TOS flag\n\t-t\t\t\tanswer TELNET negotiation\n\t-u\t\t\tUDP mode\n\t-v\t\t\tverbose [use twice to be more verbose]\n\t-w secs\t\t\ttimeout for connects and final net reads\n\t-C\t\t\tSend CRLF as line-ending\n\t-z\t\t\tzero-I/O mode [used for scanning]\nport numbers can be individual or ranges: lo-hi [inclusive];\nhyphens in port names must be backslash escaped (e.g. \'ftp\\-data\').');st(1);return}
  if(W.some(function(x){return x.charAt(0)==='-'&&/l/.test(x)})){P.input([],function(){});return} /* listening: nobody comes */
  /* netcat-traditional 1.10-50's connect: the host by /etc/hosts (no name server answers), each port in turn, high to low in a range;
     what each attempt says, as the guest sees it: the name it was given or looked up (-v), or (UNKNOWN), the address, the port and its
     /etc/services name. One port: status 1; several: 0, and only -v says why each failed (none for a refused one) */
  var opt=W.filter(function(x){return /^-[a-z]+$/i.test(x)}).join(''),u=/u/.test(opt),nn=/n/.test(opt),z=/z/.test(opt);
  var h=f[0],ports=f.slice(1);
  if(!ports.length){err('no port[s] to connect to');st(1);return}
  var sv=P.find('/etc/services');
  if(sv&&sv.later){P.queue(function(){return P.load(sv.later).then(function(ok){if(ok)delete sv.later})});P.queue(go);return} /* its text, first */
  go();
  function go(){
  var hosts=(P.text(P.find('/etc/hosts'))||[]).map(function(l){return l.replace(/#.*/,'').trim().split(/\s+/)}).filter(function(r){return r.length>1});
  var svc=(P.text(P.find('/etc/services'))||[]).map(function(l){return l.replace(/#.*/,'').trim().split(/\s+/)}).filter(function(r){return r.length>1}).map(function(r){var m=/^(\d+)\/(\w+)$/.exec(r[1]);return m&&{name:r[0],alias:r.slice(2),port:+m[1],proto:m[2]}}).filter(Boolean);
  var proto=u?'udp':'tcp';
  function portOf(x){
    if(/^\d+$/.test(x)){var pv=(+x)&65535;return pv||null}
    var r=svc.filter(function(e){return e.proto===proto&&(e.name===x||e.alias.indexOf(x)>=0)})[0];return r?r.port:null;
  }
  function nameOf(pn){var r=svc.filter(function(e){return e.proto===proto&&e.port===pn})[0];return r?r.name:'?'}
  var ip=null,label=null;
  if(isIp(h)){
    ip=h;
    if(v&&!nn){var r0=hosts.filter(function(r){return r[0]===h})[0];if(r0)label=r0[1];else err(h+': inverse host lookup failed: Host name lookup failure')}
  }else{
    if(nn){err("Can't parse "+h+' as an IP address');st(1);return}
    var r1=hosts.filter(function(r){return r.slice(1).indexOf(h)>=0&&/^\d+\.\d+\.\d+\.\d+$/.test(r[0])})[0];
    if(!r1&&h!==P.st.hostname){err(h+': forward host lookup failed: Host name lookup failure : Resource temporarily unavailable');st(1);return}
    ip=r1?r1[0]:'127.0.1.1';label=h;
  }
  var list=[];
  for(var k=0;k<ports.length;k++){
    var pr=ports[k],m=/^([^-]+)-(.+)$/.exec(pr);
    if(m){var lo=portOf(m[1]),hi=portOf(m[2]);if(!lo){err('invalid port '+m[1]);st(1);return}if(!hi){err('invalid port '+m[2]);st(1);return}
      if(hi<lo)list.push(lo);else for(var q=hi;q>=lo;q--)list.push(q);continue}
    var pn=portOf(pr);if(!pn){err('invalid port '+pr);st(1);return}
    list.push(pn);
  }
  var one=list.length===1,refused=local(ip)||ip===P.debian.ip4;
  list.forEach(function(pn){
    if(one?(v||!z):v&&!refused)err((label||'(UNKNOWN)')+' ['+ip+'] '+pn+' ('+nameOf(pn)+') : '+(refused?'Connection refused':'Network is unreachable'));
  });
  st(one?1:0);
  }
});
function timedOut(){var L=[],N=nsList();N.concat(N.slice(0,1)).slice(0,3).forEach(function(n){L.push(';; communications error to '+n+'#53: timed out')});return L}
cmd('dig',function(a,raw,w){
  var W=w.slice(1);if(W.indexOf('-v')>=0){err('DiG 9.20.30-1~deb13u1-Debian');return}
  var q=W.filter(function(x){return x.charAt(0)!=='-'&&x.charAt(0)!=='+'&&x.charAt(0)!=='@'});
  var L=timedOut();L.push('','; <<>> DiG 9.20.30-1~deb13u1-Debian <<>> '+W.join(' '),';; global options: +cmd',';; no servers could be reached');
  if(!q.length&&!W.length){}
  say(L);st(9);
});
cmd('host',function(a,raw,w){
  var q=w.slice(1).filter(function(x){return x.charAt(0)!=='-'});
  if(!q.length){err('Usage: host [-aCdilrTvVw] [-c class] [-N ndots] [-t type] [-W time]\n            [-R number] [-m flag] [-p port] hostname [server]');st(1);return}
  if(local(q[0])&&!isIp(q[0])&&q[0]!==P.st.hostname){say([q[0]+' has address 127.0.0.1',q[0]+' has IPv6 address ::1']);return}
  say(timedOut().concat([';; no servers could be reached']));st(1);
});
cmd('nslookup',function(a,raw,w){
  var q=w.slice(1).filter(function(x){return x.charAt(0)!=='-'});
  if(!q.length){P.ask('> ',function(){});return}
  say(timedOut().concat([';; no servers could be reached','']));st(1);
});
cmd('traceroute',function(a,raw,w){
  var q=w.slice(1).filter(function(x){return x.charAt(0)!=='-'});
  if(w.indexOf('--version')>=0||w.indexOf('-V')>=0){say(['Modern traceroute for Linux, version 2.1.6','Copyright (c) 2016  Dmitry Butskoy,   License: GPL v2 or any later']);return}
  if(!q.length){say(['Usage:','  traceroute [ -46dFITnreAUDV ] [ -f first_ttl ] [ -g gate,... ] [ -i device ] [ -m max_ttl ] [ -N squeries ] [ -p port ] [ -t tos ] [ -l flow_label ] [ -w MAX,HERE,NEAR ] [ -q nqueries ] [ -s src_addr ] [ -z sendwait ] [ --fwmark=num ] host [ packetlen ]']);st(2);return}
  var h=q[0];
  if(!isIp(h)&&!local(h)){err(h+': Temporary failure in name resolution');err('Cannot handle "host" cmdline arg `'+h+"' on position 1 (argc "+(w.length-1)+')');st(2);return}
  var ip=isIp(h)?h:'127.0.0.1';
  say(['traceroute to '+h+' ('+ip+'), 30 hops max, 60 byte packets']);
  if(local(ip)){say([' 1  localhost (127.0.0.1)  0.031 ms  0.008 ms  0.007 ms']);return}
  err('connect: Network is unreachable');st(1);
});
cmd('crontab',function(a,raw,w){
  var W=w.slice(1),me=P.st.user,u=me;
  var i=W.indexOf('-u');if(i>=0){u=W[i+1];if(u!==me&&!P.isRoot()){err('must be privileged to use -u');st(1);return}}
  var f='/var/spool/cron/crontabs/'+u;
  if(W.indexOf('-l')>=0){var n=P.find(f,true);if(!n){err('no crontab for '+u);st(1);return}say(P.text(n));return}
  if(W.indexOf('-r')>=0){if(!P.find(f,true)){err('no crontab for '+u);st(1);return}P.unlink(f);return}
  if(W.indexOf('-e')>=0){var tmp='/tmp/crontab.'+Math.random().toString(36).slice(2,8)+'/crontab';
    var n0=P.find(f,true),body=n0?P.text(n0):['# Edit this file to introduce tasks to be run by cron.','# ','# Each task to run has to be defined through a single line','# indicating with different fields when the task will be run','# and what command to run for the task','# ','# To define the time you can provide concrete values for','# minute (m), hour (h), day of month (dom), month (mon),','# and day of week (dow) or use \'*\' in these fields (for \'any\').','# ','# Notice that tasks will be started based on the cron\'s system','# daemon\'s notion of time and timezones.','# ','# Output of the crontab jobs (including errors) is sent through','# email to the user the crontab file belongs to (unless redirected).','# ','# For example, you can run a backup of all your user accounts','# at 5 a.m every week with:','# 0 5 * * 1 tar -zcf /var/backups/home.tgz /home/','# ','# For more information see the manual pages of crontab(5) and cron(8)','# ','# m h  dom mon dow   command'];
    if(!n0)say(['no crontab for '+u+' - using an empty one']);
    P.put(P.dirOf(tmp),'d',{owner:me,date:P.now(),mode:'drwx------'});P.put(tmp,'f',{owner:me,date:P.now(),body:body.slice(),mode:'-rw-------'});
    P.exec('nano '+tmp);
    P.queue(function(){var t=P.find(tmp,true);if(!t)return;var B=P.text(t);P.unlink(tmp);P.unlink(P.dirOf(tmp));
      if(n0&&P.joined(B)===P.joined(body)){say(['crontab: no changes made to crontab']);return}
      P.put('/var/spool/cron/crontabs','d',{owner:'root',group:'crontab',mode:'drwx-wx--T'});P.put(f,'f',{owner:u,group:'crontab',date:P.now(),body:B,mode:'-rw-------'});say(['crontab: installing new crontab'])});
    return;}
  var file=W.filter(function(x){return x.charAt(0)!=='-'})[0];
  if(file){var n=P.unread(P.find(file));if(!n){err(file+': No such file or directory');st(1);return}P.put('/var/spool/cron/crontabs','d',{owner:'root',group:'crontab',mode:'drwx-wx--T'});P.put(f,'f',{owner:u,group:'crontab',date:P.now(),body:P.text(n).slice(),mode:'-rw-------'});return}
  err('usage:\tcrontab [-u user] [ -i ] { -e | -l | -r }\n\t\t(default operation is replace, per 1003.2)\n\t-e\t(edit user\'s crontab)\n\t-l\t(list user\'s crontab)\n\t-r\t(delete user\'s crontab)\n\t-i\t(prompt before deleting user\'s crontab)');st(1);
});
cmd('getent',function(a,raw,w){
  var W=w.slice(1).filter(function(x){return x.charAt(0)!=='-'});
  var DB={passwd:'/etc/passwd',group:'/etc/group',shadow:'/etc/shadow',services:'/etc/services',protocols:'/etc/protocols',hosts:'/etc/hosts',networks:'/etc/networks',ethers:'/etc/ethers',gshadow:'/etc/gshadow'};
  if(!W.length){err('Usage: getent [OPTION...] database [key ...]\nTry `getent --help\' or `getent --usage\' for more information.');st(1);return}
  if(!DB[W[0]]&&W[0]!=='ahosts'){err('Unknown database: '+W[0]+'\nTry `getent --help\' or `getent --usage\' for more information.');st(1);return}
  var n=P.unread(P.find(DB[W[0]]||'/etc/hosts'));
  if(!n||n.prot){st(W.length>1?2:0);return}
  var L=P.text(n).filter(function(l){return l&&!/^\s*#/.test(l)});
  if(W.length===1){say(L);return}
  var got=[];W.slice(1).forEach(function(k){L.forEach(function(l){var f=/^(passwd|group|shadow|gshadow)$/.test(W[0])?l.split(':'):l.split(/\s+/);if(f[0]===k||(/^(passwd|group)$/.test(W[0])&&f[2]===k)||(W[0]==='hosts'&&f.slice(1).indexOf(k)>=0)||(W[0]==='services'&&(f[1]||'').split('/')[0]===k))got.push(l)})});
  if(!got.length){st(2);return}say(got);
});
})(window.Phosphor);
