/* PHOSPHOR-9 terminal: machine "linux", the programs a trixie server has for files and the network that load when first run:
   less 668, file 5.46, gzip 1.13, bzip2 1.0.8, xz 5.8.1, zstd 1.5.7, GNU tar 1.35, GNU Wget 1.25.0 and lsof 4.99.
   Their messages are the real programs' (GNU GPL, BSD-style and public-domain licences; see /usr/share/doc/<package>/copyright).
   Written for this terminal: a compressed file holds real bytes in the program's format, kept as one character a byte
   (bytes 1 to 5, which the terminal keeps for itself, as U+E001 to U+E005). gzip's data is real deflate, through the
   browser's own compressor; bzip2's a real Burrows-Wheeler block; xz keeps its data in LZMA2's uncompressed chunks and
   zstd in raw blocks, which both programs write and read, so those two save no room here.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian,TE=D.TE,TD=D.TD;
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})}
function say(L){P.say(L)}
function st(n){P.queue(function(){P.status(n)})}

/* ---------- bytes and the file system ---------- */
function toBin(u){ /* bytes as the characters a binary file keeps */
  var s='',CH=4096;
  for(var i=0;i<u.length;i+=CH){
    var a=u.subarray(i,i+CH),t=[];
    for(var j=0;j<a.length;j++){var b=a[j];t.push(b>=1&&b<=5?0xE000+b:b)}
    s+=String.fromCharCode.apply(null,t);
  }
  return s;
}
function fromBin(s){var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);u[i]=c>=0xE001&&c<=0xE005?c-0xE000:c&255}return u}
function looksBin(s){return /[\u0000-]/.test(s)||/^(BZh[1-9]|\x1f\x8b|\xfd7zXZ|\x28\xb5\x2f\xfd)/.test(s)} /* the bytes a program here wrote, and not text */
function joined(L){return L.length?L.join('\n')+(L.open?'':'\n'):''}
function linesOf(s){var L=s.split('\n');if(L[L.length-1]==='')L.pop();else L.open=true;return L}
function bytesOfLines(L){var s=joined(L);return looksBin(s)?fromBin(s):TE.encode(s)}
function nodeBytes(n){var L=P.text(n),s=joined(L);return n.bin&&L.length||looksBin(s)?fromBin(s):TE.encode(s)}
function rawBytes(n){return fromBin(joined(P.text(n)))} /* what a decompressor reads: always the bytes as kept */
function isText(u){if(u.indexOf(0)>=0)return false;try{new TextDecoder('utf-8',{fatal:true}).decode(u);return true}catch(e){return false}}
function asLines(u){return linesOf(isText(u)?TD.decode(u):toBin(u))} /* what is written out: text as text, anything else as kept bytes */
function putFile(path,u,o){ /* write the bytes to path; o: date, mode of the file they came from. false if it may not be written */
  var L=asLines(u);
  if(!P.writeFile(path,L,false))return false;
  var n=P.find(path,true);
  if(n){n.bin=!isText(u);if(o&&o.date)n.date=o.date;if(o&&o.mode&&n.owner===P.st.user)n.mode=o.mode}
  return true;
}
function emit(u){say(asLines(u))} /* bytes to the standard output */
function stdinBytes(){var L=P.stdin();return L?bytesOfLines(L):null}
function canMake(path){var abs=P.norm(path),ex=P.find(abs,true);return ex?P.mayWrite(ex):P.canWrite(abs)}
function concat(A){var n=A.reduce(function(s,a){return s+a.length},0),u=new Uint8Array(n),o=0;A.forEach(function(a){u.set(a,o);o+=a.length});return u}
function ctime(d){return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+String(d.getDate()).padStart(2)+' '+P.p2(d.getHours())+':'+P.p2(d.getMinutes())+':'+P.p2(d.getSeconds())+' '+d.getFullYear()}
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
function xxh64(u){ /* zstd's content checksum */
  var M=(1n<<64n)-1n,P1=11400714785074694791n,P2=14029467366897019727n,P3=1609587929392839161n,P4=9650029242287828579n,P5=2870177450012600261n;
  function rl(x,r){return ((x<<BigInt(r))|(x>>BigInt(64-r)))&M}
  function r64(i){var v=0n;for(var k=7;k>=0;k--)v=(v<<8n)|BigInt(u[i+k]);return v}
  function r32(i){return BigInt((u[i]|u[i+1]<<8|u[i+2]<<16|u[i+3]<<24)>>>0)}
  function round(a,x){a=(a+x*P2)&M;a=rl(a,31);return (a*P1)&M}
  function merge(a,v){v=round(0n,v);a^=v;return (a*P1+P4)&M}
  var n=u.length,i=0,h;
  if(n>=32){var v1=(P1+P2)&M,v2=P2,v3=0n,v4=(0n-P1)&M;
    for(;i+32<=n;i+=32){v1=round(v1,r64(i));v2=round(v2,r64(i+8));v3=round(v3,r64(i+16));v4=round(v4,r64(i+24))}
    h=(rl(v1,1)+rl(v2,7)+rl(v3,12)+rl(v4,18))&M;h=merge(h,v1);h=merge(h,v2);h=merge(h,v3);h=merge(h,v4);
  }else h=P5;
  h=(h+BigInt(n))&M;
  for(;i+8<=n;i+=8){h^=round(0n,r64(i));h=(rl(h,27)*P1+P4)&M}
  if(i+4<=n){h^=(r32(i)*P1)&M;h=(rl(h,23)*P2+P3)&M;i+=4}
  for(;i<n;i++){h^=(BigInt(u[i])*P5)&M;h=(rl(h,11)*P1)&M}
  h^=h>>33n;h=(h*P2)&M;h^=h>>29n;h=(h*P3)&M;h^=h>>32n;
  return h;
}

/* ---------- gzip: RFC 1952 around the browser's deflate (zlib's level 6, gzip's own default) ---------- */
function stream(kind,u,de){
  var cs=de?new DecompressionStream(kind):new CompressionStream(kind),w=cs.writable.getWriter();
  w.write(u).catch(function(){});w.close().catch(function(){});
  return new Response(cs.readable).arrayBuffer().then(function(b){return new Uint8Array(b)});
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
function gunzipOf(u){ /* the data, or a promise of null when it is not gzip's or is damaged */
  var h=gzHead(u);if(!h)return Promise.resolve(null);
  return stream('deflate-raw',u.subarray(h.at,u.length-8),true).then(function(d){return crc32(d)===((u[u.length-8]|u[u.length-7]<<8|u[u.length-6]<<16|u[u.length-5]<<24)>>>0)?d:null},function(){return null});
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
  var out=[];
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
        if(s<=1){run+=rb<<s;rb<<=1;continue}
        if(run){for(i=0;i<run;i++)blk.push(mtf[0]);run=0;rb=1}
        if(s===EOB)break;
        var x=mtf.splice(s-1,1)[0];mtf.unshift(x);blk.push(x);
      }
      var n=blk.length,cnt=new Array(256).fill(0),tt=new Int32Array(n);
      for(i=0;i<n;i++)cnt[blk[i]]++;
      var sum=0,base=[];for(i=0;i<256;i++){base[i]=sum;sum+=cnt[i]}
      for(i=0;i<n;i++)tt[base[blk[i]]++]=i;
      var idx=tt[orig],dec=[];for(i=0;i<n;i++){dec.push(blk[idx]);idx=tt[idx]}
      var o=[];for(i=0;i<dec.length;){var b=dec[i];o.push(b);if(i+3<dec.length&&dec[i+1]===b&&dec[i+2]===b&&dec[i+3]===b){o.push(b,b,b);for(var r=0;r<dec[i+4];r++)o.push(b);i+=5}else i++}
      var ou=new Uint8Array(o);if(bcrc(ou,0,ou.length)!==crc)throw 'data';
      out.push(ou);
    }
  }catch(e){return {bad:'data'}}
  return {data:concat(out)};
}

/* ---------- xz: one block of LZMA2 chunks kept uncompressed, CRC64 ---------- */
function vli(x){var o=[];while(x>=0x80){o.push(x&0x7f|0x80);x=Math.floor(x/128)}o.push(x);return o}
function xzOf(u){
  var head=[0xFD,0x37,0x7A,0x58,0x5A,0,0,4].concat(le32(crc32(new Uint8Array([0,4])))),parts=[new Uint8Array(head)],recs=[];
  if(u.length){
    var bh=[2,0,0x21,1,0x16,0,0,0];bh=bh.concat(le32(crc32(new Uint8Array(bh))));
    var ch=[];for(var i=0;i<u.length;i+=65536){var n=Math.min(65536,u.length-i);ch.push(new Uint8Array([i?2:1,(n-1)>>8,(n-1)&255]),u.subarray(i,i+n))}
    ch.push(new Uint8Array([0]));
    var data=concat(ch),pad=(4-data.length%4)%4,c=crc64(u),ck=[];for(var k=0;k<8;k++)ck.push(Number((c>>BigInt(8*k))&255n));
    parts.push(new Uint8Array(bh),data,new Uint8Array(pad),new Uint8Array(ck));
    recs.push([bh.length+data.length+8,u.length]);
  }
  var idx=[0].concat(vli(recs.length));recs.forEach(function(r){idx=idx.concat(vli(r[0]),vli(r[1]))});
  while(idx.length%4)idx.push(0);idx=idx.concat(le32(crc32(new Uint8Array(idx))));
  var bk=idx.length/4-1,ft=le32(bk).concat([0,4]);
  parts.push(new Uint8Array(idx),new Uint8Array(le32(crc32(new Uint8Array(ft))).concat(ft,[0x59,0x5A])));
  return concat(parts);
}
function unxzOf(u){
  if(u.length<12||u[0]!==0xFD||u[1]!==0x37||u[2]!==0x7A||u[3]!==0x58||u[4]!==0x5A||u[5])return {bad:'magic'};
  var i=12,out=[],blocks=0;
  try{
    while(u[i]){ /* a block; 0 starts the index */
      blocks++;var hs=(u[i]+1)*4;i+=hs;
      var mine=[];
      for(;;){var c=u[i];if(c===0){i++;break}if(c!==1&&c!==2)throw 'lzma';var n=(u[i+1]<<8|u[i+2])+1;mine.push(u.subarray(i+3,i+3+n));i+=3+n}
      var d=concat(mine),ui=i;while((i-(ui-0))%4&&false);
      while(i%4)i++;i+=8;out.push(d);
    }
  }catch(e){return {bad:e==='lzma'?'lzma':'data'}}
  return {data:concat(out),blocks:blocks};
}

/* ---------- zstd: one frame of raw blocks and the content checksum ---------- */
function zstdOf(u){
  var n=u.length,h=[0x28,0xB5,0x2F,0xFD],fcs;
  if(n<256){h.push(0x24,n)}else if(n<65792){h.push(0x64,(n-256)&255,(n-256)>>8)}else{h.push(0xA4);h=h.concat(le32(n))}
  var parts=[new Uint8Array(h)],i=0;
  do{var m=Math.min(131072,n-i),last=i+m>=n?1:0,hd=last|(m<<3);parts.push(new Uint8Array([hd&255,hd>>8&255,hd>>16&255]),u.subarray(i,i+m));i+=m}while(i<n);
  var x=xxh64(u);parts.push(new Uint8Array(le32(Number(x&0xFFFFFFFFn))));
  return concat(parts);
}
function unzstdOf(u){
  if(u.length<5||u[0]!==0x28||u[1]!==0xB5||u[2]!==0x2F||u[3]!==0xFD)return {bad:'magic'};
  var fd=u[4],i=5,single=fd&0x20,fcsf=fd>>6,did=fd&3,ck=fd&4,out=[];
  if(!single)i++;i+=[0,1,2,4][did];i+=[single?1:0,2,4,8][fcsf];
  for(;;){if(i+3>u.length)return {bad:'data'};var hd=u[i]|u[i+1]<<8|u[i+2]<<16,last=hd&1,type=hd>>1&3,sz=hd>>3;i+=3;
    if(type===0){out.push(u.subarray(i,i+sz));i+=sz}else if(type===1){var r=new Uint8Array(sz).fill(u[i]);out.push(r);i+=1}else return {bad:'data'};
    if(last)break}
  return {data:concat(out)};
}

/* ---------- the compressors' front ends ---------- */
var KIND={
  gzip:{suf:/\.(gz|tgz|taz|z|Z)$/,ext:'.gz',pack:function(u,name,mt,lv){return gzipOf(u,name,mt,lv)},unpack:function(u){return gunzipOf(u).then(function(d){return d?{data:d}:{bad:gzHead(u)?'data':'magic'}})}},
  bzip2:{suf:/\.(bz2|bz|tbz2|tbz)$/,ext:'.bz2',pack:function(u,n,m,lv){return Promise.resolve(bzip2Of(u,lv))},unpack:function(u){return Promise.resolve(bunzip2Of(u))}},
  xz:{suf:/\.(xz|txz|lzma|tlz)$/,ext:'.xz',pack:function(u){return Promise.resolve(xzOf(u))},unpack:function(u){return Promise.resolve(unxzOf(u))}},
  zstd:{suf:/\.(zst|tzst)$/,ext:'.zst',pack:function(u){return Promise.resolve(zstdOf(u))},unpack:function(u){return Promise.resolve(unzstdOf(u))}}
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
    if(L[x])x='-'+L[x];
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
        u=dec||test?(function(){var L=P.stdin();return L?fromBin(joined(L)):new Uint8Array(0)})():stdinBytes()||new Uint8Array(0);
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
      return (dec||test?KIND.gzip.unpack(u):gzipOf(u,x==='-'||nameOpt==='n'?'':P.nameOf(x),x==='-'?0:src.date.getTime(),lv).then(function(d){return {data:d}})).then(function(r){res=r});
    });
    P.queue(function(){
      if(!res)return;
      if(res.bad){err('gzip: '+(x==='-'?'stdin':x)+': '+(res.bad==='magic'?'not in gzip format':'invalid compressed data--crc error'));rc=1;return}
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
        putFile(dest,res.data,{date:src.date,mode:P.debian.modeOf(src)});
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
      if(!h){err('gzip: '+x+': not in gzip format');return}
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
  var W=w.slice(1),dec=/^(bunzip2|bzcat|unxz|xzcat|unlzma|lzcat|unzstd|zstdcat)$/.test(me),out=/cat$/.test(me),keep=kind==='zstd',force=false,verbose=false,test=false,list=false,lv=kind==='bzip2'?9:6,ops=[],end=false,rc=0,quiet=false;
  for(var i=0;i<W.length;i++){
    var x=W[i];
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    var LO={'--stdout':'c','--to-stdout':'c','--decompress':'d','--uncompress':'d','--compress':'z','--force':'f','--keep':'k','--test':'t','--verbose':'v','--quiet':'q','--list':'l','--fast':'1','--best':'9','--rm':'R'};
    if(x==='--help'){packHelp(kind,me);return}
    if(x==='--version'){packVersion(kind,me);return}
    if(LO[x])x='-'+LO[x];else if(/^--/.test(x)){badOpt(kind,me,x);return}
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='c')out=true;else if(c==='d')dec=true;else if(c==='z')dec=false;else if(c==='f')force=true;else if(c==='k')keep=true;else if(c==='t')test=true;else if(c==='R')keep=false;
      else if(c==='v')verbose=true;else if(c==='q')quiet=true;else if(c==='l'&&kind!=='bzip2')list=true;else if(/[0-9]/.test(c))lv=Math.max(1,+c);
      else if(c==='V'){packVersion(kind,me);return}else if(c==='h'){packHelp(kind,me);return}
      else{badOpt(kind,me,'-'+c);return}}
  }
  var p=kind==='xz'?(me==='xz'||me==='xzcat'||me==='unxz'?me:'xz'):me;
  function bzName(){return me}
  if(!ops.length)ops=['-'];
  ops.forEach(function(x){
    var res=null,u=null,src=null,dest=null,skip=false;
    P.queue(function(){
      if(x==='-'){
        if(!dec&&!test&&!P.piped()&&!force){
          if(kind==='bzip2'){err(me+': I won\'t write compressed data to a terminal.');err(me+': For help, type: `'+me+' --help\'.')}
          else if(kind==='xz'){err(p+': Compressed data cannot be written to a terminal');err(p+": Try '"+p+" --help' for more information.")}
          else{err('zstd: stdout is a console, aborting')}
          rc=1;skip=true;return;
        }
        var L=P.stdin()||[];u=dec||test?fromBin(joined(L)):bytesOfLines(L);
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
          dest=unSuffix(kind,x);
          if(dest===null&&!out&&!test){
            if(kind==='bzip2'){dest=x+'.out';err(me+': Can\'t guess original name for '+x+' -- using '+dest)}
            else if(kind==='xz'){var u0=rawBytes(n);if(unxzOf(u0).bad==='magic'){err(p+': '+x+': File format not recognized');rc=1;skip=true;return}err(p+': '+x+': Filename has an unknown suffix, skipping');rc=Math.max(rc,2);skip=true;return}
            else{err('zstd: '+x+': unknown suffix ('+'.zst/.tzst/.gz/.tgz/.xz/.txz/.lzma/.tlz/.lz4/.tlz4 expected). Can\'t derive the output file name. Specify it with -o dstFileName. Ignoring.');rc=1;skip=true;return}
          }
          u=rawBytes(n);
        }else{
          if(KIND[kind].suf.test(x)&&!out){
            if(kind==='bzip2'){err(me+': Input file '+x+' already has .bz2 suffix.');rc=1}
            else if(kind==='xz'){err(p+': '+x+': File already has `'+KIND.xz.ext+'\' suffix, skipping');rc=Math.max(rc,2)}
            else{err('zstd: '+x+' is already a .zst file -- ignored');rc=1}
            skip=true;return;
          }
          dest=x+KIND[kind].ext;u=nodeBytes(n);
        }
      }
      return (dec||test?KIND[kind].unpack(u):KIND[kind].pack(u,'',0,lv).then(function(d){return {data:d}})).then(function(r){res=r});
    });
    P.queue(function(){
      if(skip||!res)return;
      if(res.bad){
        var nm=x==='-'?'(stdin)':x;
        if(kind==='bzip2')err(res.bad==='magic'?me+': '+nm+' is not a bzip2 file.':me+': Data integrity error when decompressing.');
        else if(kind==='xz')err(p+': '+(x==='-'?'(stdin)':x)+': '+(res.bad==='magic'?'File format not recognized':res.bad==='lzma'?'Unsupported options':'Compressed data is corrupt'));
        else err('zstd: '+nm+': '+(res.bad==='magic'?'unsupported format':'Data corruption detected'));
        rc=Math.max(rc,kind==='bzip2'&&res.bad==='magic'?2:1);return;
      }
      if(test){if(verbose)err(kind==='bzip2'?'  '+x+': ok':x+': OK');return}
      if(out||x==='-'){emit(res.data);return}
      if(P.find(dest,true)&&!force){
        if(kind==='bzip2')err(me+': Output file '+dest+' already exists.');
        else if(kind==='xz')err(p+': '+dest+': File exists');
        else{err('zstd: '+dest+' already exists; not overwritten  ')}
        rc=1;return;
      }
      if(!canMake(dest)){err((kind==='zstd'?'zstd':p)+': '+dest+': Permission denied');rc=1;return}
      putFile(dest,res.data,{date:src.date,mode:P.debian.modeOf(src)});
      if(!keep)P.unlink(P.norm(x));
      var orig=dec?res.data.length:u.length,comp=dec?u.length:res.data.length;
      if(kind==='zstd'&&!quiet&&!dec)err((x.padEnd(20)+' :'+(orig?(100*comp/orig).toFixed(2):'0.00').padStart(6)+'%   ('+zsz(orig)+' => '+zsz(comp)+', '+dest+') ').replace(/\s+$/,' '));
      else if(kind==='zstd'&&!quiet&&dec)err(x.padEnd(20)+': '+orig+' bytes ');
      if(verbose&&kind==='bzip2')err(dec?'  '+x+': done':'  '+x+': '+' '.repeat(Math.max(0,7-x.length))+(orig/comp).toFixed(3).padStart(6)+':1, '+(8*comp/orig).toFixed(3).padStart(6)+' bits/byte, '+(100*(1-comp/orig)).toFixed(2).padStart(5)+'% saved, '+orig+' in, '+comp+' out.');
      if(verbose&&kind==='xz')err([x+' (1/1)','  100 %'+(xsz(comp)+' / '+xsz(orig)+' = '+(orig?(comp/orig).toFixed(3):'---')).padStart(36)].join('\n'));
    });
  });
  P.queue(function(){P.status(rc)});
}
function zsz(n){return n<1024?String(n).padStart(6)+' B':n<1048576?(n/1024<10?(n/1024).toFixed(2):(n/1024).toFixed(1)).padStart(6)+' KiB':(n/1048576).toFixed(2).padStart(6)+' MiB'}
function xsz(n){return n<10000?n+' B':n<10240000?(n/1024).toFixed(1)+' KiB':(n/1048576).toFixed(1)+' MiB'} /* uint64_to_nicestr: the unit that keeps the number under five digits */
function badOpt(kind,me,x){
  if(kind==='bzip2'){err(me+': Bad flag `'+x+'\'');packHelp(kind,me,true);st(1);return}
  if(kind==='xz'){err((me==='unxz'||me==='xzcat'?me:'xz')+(/^--/.test(x)?": unrecognized option '"+x+"'":": invalid option -- '"+x.slice(1)+"'"));err((me==='unxz'||me==='xzcat'?me:'xz')+": Try '"+(me==='unxz'||me==='xzcat'?me:'xz')+" --help' for more information.");st(1);return}
  err('Incorrect parameter: '+x);st(1);
}
function packVersion(kind,me){
  if(kind==='bzip2'){err(['bzip2, a block-sorting file compressor.  Version 1.0.8, 13-Jul-2019.','   ','   Copyright (C) 1996-2019 by Julian Seward.','   ','   This program is free software; you can redistribute it and/or modify','   it under the terms set out in the LICENSE file, which is included','   in the bzip2 source distribution.','   ','   This program is distributed in the hope that it will be useful,','   but WITHOUT ANY WARRANTY; without even the implied warranty of','   MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the','   LICENSE file for more details.','   '].join('\n'));return}
  if(kind==='xz'){say(['xz (XZ Utils) 5.8.1','liblzma 5.8.1']);return}
  say(['*** Zstandard CLI (64-bit) v1.5.7, by Yann Collet ***']);
}
function packHelp(kind,me,bad){
  if(kind==='bzip2'){err(['bzip2, a block-sorting file compressor.  Version 1.0.8, 13-Jul-2019.','','   usage: '+me+' [flags and input files in any order]','',
    '   -h --help           print this message','   -d --decompress     force decompression','   -z --compress       force compression','   -k --keep           keep (don\'t delete) input files',
    '   -f --force          overwrite existing output files','   -t --test           test compressed file integrity','   -c --stdout         output to standard out','   -q --quiet          suppress noncritical error messages',
    '   -v --verbose        be verbose (a 2nd -v gives more)','   -L --license        display software version & license','   -V --version        display software version & license','   -s --small          use less memory (at most 2500k)',
    '   -1 .. -9            set block size to 100k .. 900k','   --fast              alias for -1','   --best              alias for -9','','   If invoked as `bzip2\', default action is to compress.','              as `bunzip2\',  default action is to decompress.',
    '              as `bzcat\', default action is to decompress to stdout.','','   If no file names are given, bzip2 compresses or decompresses','   from standard input to standard output.  You can combine','   short flags, so `-v -4\' means the same as -v4 or -4v, &c.',''].join('\n'));if(!bad)st(0);return}
  if(kind==='xz'){var n=me==='unxz'||me==='xzcat'?me:'xz';say(['Usage: '+n+' [OPTION]... [FILE]...','Compress or decompress FILEs in the .xz format.','','  -z, --compress      force compression','  -d, --decompress    force decompression',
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
function xzList(me,ops){
  var R=[];
  ops.forEach(function(x){P.queue(function(){
    var n=P.unread(P.find(x));
    if(!n||n.prot||n.type==='d'){err('xz: '+x+': '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory, skipping'));return}
    var u=rawBytes(n),r=unxzOf(u);
    if(r.bad){err('xz: '+x+': File format not recognized');return}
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
cmd(['xz','unxz','xzcat','lzma','unlzma','lzcat'],function(a,raw,w){var me=w[0].replace(/^.*\//,'');if(w.slice(1).some(function(x){return x==='-l'||x==='--list'})){xzList(me,w.slice(1).filter(function(x){return x.charAt(0)!=='-'}));return}packMain('xz',me,a,raw,w)});
cmd(['zstd','unzstd','zstdcat','zstdmt'],function(a,raw,w){packMain('zstd',w[0].replace(/^.*\//,'').replace('zstdmt','zstd'),a,raw,w)});
/* the scripts that run the programs above with another */
function viaPipe(dec,tool){return function(a,raw,w){
  var o=[],f=[];w.slice(1).forEach(function(x){(x.charAt(0)==='-'&&x.length>1&&!f.length?o:f).push(x)});
  if(!f.length){P.exec(dec+' | '+tool+' '+o.map(shq).join(' '));return}
  if(tool==='grep'&&!o.some(function(x){return /^-[a-zA-Z]*e$/.test(x)})){o.push(shq(f.shift()))}
  if(tool!=='grep'||f.length<2){P.exec(f.map(function(x){return dec+' -- '+shq(x)}).join('; ')+' | '+tool+' '+o.join(' '));return}
  f.forEach(function(x){P.exec(dec+' -- '+shq(x)+' | '+tool+' '+o.join(' ')+' | sed '+shq('s|^|'+x.replace(/[|&\\]/g,'\\$&')+':|'))});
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
function modeBits(m){var b=0;for(var i=1;i<10;i++){var c=m.charAt(i);if(c!=='-'&&c!=='S'&&c!=='T')b|=1<<(9-i)}if(/[sS]/.test(m.charAt(3)))b|=2048;if(/[sS]/.test(m.charAt(6)))b|=1024;if(/[tT]/.test(m.charAt(9)))b|=512;return b}
function modeStr(t,b){var r='rwxrwxrwx',s=t==='5'?'d':t==='2'?'l':'-';for(var i=0;i<9;i++)s+=b&(256>>i)?r.charAt(i):'-';if(b&2048)s=s.slice(0,3)+(b&64?'s':'S')+s.slice(4);if(b&1024)s=s.slice(0,6)+(b&8?'s':'S')+s.slice(7);if(b&512)s=s.slice(0,9)+(b&1?'t':'T');return s}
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
      else if(k==='help'){tarHelp();return}else if(k==='version'){say(['tar (GNU tar) 1.35','Copyright (C) 2023 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.','This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.','','Written by John Gilmore and Jay Fenlason.']);return}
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
      var o={mode:modeBits(P.debian.modeOf(n))&4095,uid:id[0],gid:gid,size:0,mtime:(n.date||P.now()).getTime(),uname:own,gname:gname,type:'0'};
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
      return KIND[comp].pack(t,'',0,comp==='bzip2'?9:6).then(function(d){outBytes=d});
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
    if(file==='-'){var L=P.stdin();if(!L){fail('Refusing to read archive contents from terminal (missing -f option?)');u=false;return}u=fromBin(joined(L))}
    else{var n=P.unread(P.find(file));if(!n||n.prot||n.type==='d'){fail(file+': Cannot open: '+(!n?'No such file or directory':n.prot?'Permission denied':'Is a directory'));u=false;return}u=rawBytes(n)}
    var k=u[0]===0x1f&&u[1]===0x8b?'gzip':u[0]===0x42&&u[1]===0x5A&&u[2]===0x68?'bzip2':u[0]===0xFD&&u[1]===0x37?'xz':u[0]===0x28&&u[1]===0xB5?'zstd':null;
    if(!k)return;
    return KIND[k].unpack(u).then(function(r){u=r.bad?new Uint8Array(0):r.data});
  });
  P.queue(function(){
    if(u===false)return;
    M=tarParse(u);
    if(!M||!M.length&&u.length){err('tar: This does not look like a tar archive');if(u.length>=512)err('tar: Skipping to next header');err('tar: Exiting with failure status due to previous errors');P.status(2);return}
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
  if(n.dev)return mime?'inode/chardevice; charset=binary':(/^b/.test(P.debian.modeOf(n))?'block':'character')+' special ('+n.dev[0]+'/'+n.dev[1]+')';
  var abs=P.norm(path);
  if(/^\/(proc|sys)\//.test(abs))return mime?'inode/x-empty; charset=binary':'empty';
  if(n.bin&&!P.text(n).length){ /* a program or library of the system's own */
    var so=/\.so(\.|$)/.test(abs),stat=/\/(ldconfig|sln)$/.test(abs),suid=/s/.test(P.debian.modeOf(n).slice(0,7))?'setuid ':/s/.test(P.debian.modeOf(n).charAt(6))?'setgid ':'';
    if(mime)return so?'application/x-sharedlib; charset=binary':'application/x-pie-executable; charset=binary';
    return suid+'ELF 64-bit LSB '+(so?'shared object':'pie executable')+', x86-64, version 1 ('+(so||stat?'GNU/Linux':'SYSV')+'), '+(stat?'static-pie linked':'dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2')+', BuildID[sha1]='+buildId(abs)+', for GNU/Linux 3.2.0, stripped';
  }
  var L=P.text(n),s=joined(L);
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
    if(x==='-'){var L=P.stdin()||[];var s=joined(L);r=!s?'empty':looksBin(s)?fileOf('-',{type:'f',body:L},null,brief,mime):textKind(s)}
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
function lessMain(a,raw,w){
  var W=w.slice(1),files=[],num=false,chop=false,quitEnd=false,i;
  for(i=0;i<W.length;i++){var x=W[i];
    if(x==='--version'||x==='-V'){say(['less 668 (GNU regular expressions)','Copyright (C) 1984-2024  Mark Nudelman','','less comes with NO WARRANTY, to the extent permitted by law.','For information about the terms of redistribution,','see the file named README in the less distribution.','Home page: https://greenwoodsoftware.com/less']);return}
    if(x==='--help'){files=null;break}
    if(x.charAt(0)==='-'&&x.length>1){if(/N/.test(x))num=true;if(/S/.test(x))chop=true;if(/[eE]/.test(x))quitEnd=true;continue}
    files.push(x);
  }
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
    docs.push({name:x,L:P.text(n).slice(),bin:n.bin||looksBin(joined(P.text(n))),node:n});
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
          if(HL&&pat){t=t.replace(HL,function(m){return R+m+B})}
          V.push(chop?t.slice(0,S.cols):t)}
        if(end&&d.L.length<h){V=V.filter(function(x){return x!=='~'})}
        var p;
        if(mode)p=mode+ans;
        else if(msg)p=R+msg+B;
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
        var re;try{re=new RegExp(pat,'g')}catch(e){msg='Invalid pattern  (press RETURN)';return}
        HL=re;var L=d.L,from=again?(back?top-1:top+1):back?top+H()-1:top+(first?0:1);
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
          case '=':case 'C-g':{var L=d.L,bytes=joined(L).length,last=Math.min(top+h,L.length),at=joined(L.slice(0,last)).length;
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
cmd(['less','more','pager'],lessMain);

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
  var h=f[0],port=f[1]||'';
  if(!port){err('no port[s] to connect to');st(1);return}
  if(isIp(h)){if(v)err(h+': inverse host lookup failed: Host name lookup failure');if(v)err('(UNKNOWN) ['+h+'] '+port+' ('+({'80':'http','22':'ssh','443':'https','25':'smtp'}[port]||'?')+') : '+(local(h)?'Connection refused':'Network is unreachable'));st(1);return}
  if(local(h)){if(v)err('localhost [127.0.0.1] '+port+' ('+({'80':'http','22':'ssh','443':'https','25':'smtp'}[port]||'?')+') : Connection refused');st(1);return}
  err(h+': forward host lookup failed: Host name lookup failure : Resource temporarily unavailable');st(1);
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
      if(n0&&joined(B)===joined(body)){say(['crontab: no changes made to crontab']);return}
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
