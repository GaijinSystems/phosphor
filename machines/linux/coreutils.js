/* PHOSPHOR-9 terminal: machine "linux", the small programs every trixie server has beside those in commands.js: the rest of GNU
   coreutils 9.7 (nl, od, fold, paste, join, comm, split, csplit, the checksums, base64, tac, yes, expand, fmt, pr, shuf, tsort, numfmt,
   factor, truncate, realpath, mktemp, install, nice, nohup, timeout, chown, chgrp, link, unlink, users, pinky, mkfifo, shred, dd ...),
   util-linux's rev, getopt, whereis, findmnt, namei and mcookie, bsdextrautils' column, colrm, hexdump and look, procps' pgrep, pkill,
   pidof, pwdx, watch and vmstat, psmisc's pstree, killall and fuser, debianutils' run-parts, tempfile and ischroot, bsdutils' logger,
   and vim's xxd. They load the first time one is run. Their messages are the programs' own.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian,TE=D.TE,TD=D.TD,gopts=D.gopts,concat=D.concat;
function err(s){P.typeLine(s,'err')}
function st(n){P.queue(function(){P.status(n)})}
function say(L){if(L.length)P.say(L)}
function q(x){return D.lq(x)} /* quote(): in the C.UTF-8 locale, curly quotes */
function qa(x){return "'"+x.replace(/'/g,"'\\''")+"'"} /* quoteaf(): a file name in the shell's quotes, always */
function qf(x){return "'"+x+"'"} /* a name some programs always put in straight quotes */
function cmd(names,run,o){P.command(Object.assign({names:[].concat(names),run:run},o||{}))}
function bytesTo(u8){var s='';for(var i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return s} /* latin-1 */
function asBytes(u8){return D.isText(u8)?TD.decode(u8):D.toBin(u8)} /* bytes written out: text as text, anything else kept a character a byte (bytes 1 to 5 as U+E001 to U+E005) */
function utf(u8){return TD.decode(u8)}
var AUTH={nl:'Scott Bartram and David MacKenzie',od:'Jim Meyering',fold:'David MacKenzie',paste:'David M. Ihnat and David MacKenzie',join:'Mike Haertel',
  comm:'Richard M. Stallman and David MacKenzie',split:'Torbjörn Granlund and Richard M. Stallman',csplit:'Stuart Kemp and David MacKenzie',
  md5sum:'Ulrich Drepper, Scott Miller, and David Madore',sha1sum:'Ulrich Drepper, Scott Miller, and David Madore',sha224sum:'Ulrich Drepper, Scott Miller, and David Madore',
  sha256sum:'Ulrich Drepper, Scott Miller, and David Madore',sha384sum:'Ulrich Drepper, Scott Miller, and David Madore',sha512sum:'Ulrich Drepper, Scott Miller, and David Madore',
  b2sum:'Padraig Brady and Samuel Neves',cksum:'Padraig Brady and Q. Frank Xia',sum:'Kayvan Aghaiepour and David MacKenzie',base64:'Simon Josefsson',base32:'Simon Josefsson',
  basenc:'Simon Josefsson and Assaf Gordon',tac:'Jay Lepreau and David MacKenzie',yes:'David MacKenzie',expand:'David MacKenzie',unexpand:'David MacKenzie',fmt:'Ross Paterson',
  pr:'Pete TerMaat and Roland Huebner',shuf:'Paul Eggert',tsort:'Mark Kettenis',numfmt:'Assaf Gordon',factor:'Paul Rubin, Torbjörn Granlund, and Niels Möller',
  truncate:'Padraig Brady',realpath:'Padraig Brady',mktemp:'Jim Meyering and Eric Blake',install:'David MacKenzie',nice:'David MacKenzie',nohup:'Jim Meyering',
  timeout:'Padraig Brady',chown:'David MacKenzie and Jim Meyering',chgrp:'David MacKenzie and Jim Meyering',link:'Michael Stone',unlink:'Michael Stone',logname:'FIXME: unknown',
  users:'Joseph Arceneaux and David MacKenzie',pinky:'Joseph Arceneaux, David MacKenzie, and Kaveh Ghazi',arch:'David MacKenzie',hostid:'Jim Meyering',mkfifo:'David MacKenzie',
  shred:'Colin Plumb',dircolors:'H. Peter Anvin',dir:'Richard M. Stallman and David MacKenzie',vdir:'Richard M. Stallman and David MacKenzie',pathchk:'Paul Eggert, David MacKenzie, and Jim Meyering',
  sync:'Jim Meyering and Giuseppe Scrivano',chroot:'Roland McGrath',dd:'Paul Rubin, David MacKenzie, and Stuart Kemp',pwdx:'',mknod:'David MacKenzie',stdbuf:'Padraig Brady'};
function coreVersion(me,a){ /* --version, before any --, as each of coreutils' programs prints it */
  var i=a.indexOf('--version'),d=a.indexOf('--');
  if(i<0||d>=0&&d<i||!P.has(AUTH,me))return false;
  var by='Written by '+AUTH[me]+'.';
  if(by.length>72){var k=by.lastIndexOf(', ',70);by=by.slice(0,k+1)+'\n'+by.slice(k+2)}
  say([me+' (GNU coreutils) 9.7','Packaged by Debian (9.7-3)','Copyright (C) 2025 Free Software Foundation, Inc.','License GPLv3+: GNU GPL version 3 or later <https://gnu.org/licenses/gpl.html>.',
    'This is free software: you are free to change and redistribute it.','There is NO WARRANTY, to the extent permitted by law.',''].concat(by.split('\n')));
  return true;
}
function core(names,run,o){[].concat(names).forEach(function(n){cmd(n,function(a,raw,w){var W=w.slice(1);if(coreVersion(n,W))return;run(W,n,a,raw,w)},o)})}
function utilVersion(me,pkg,a){if(a.indexOf('--version')<0&&a.indexOf('-V')<0)return false;say([me+' from '+pkg]);return true}
/* each named file's bytes in turn (- or none: the standard input): each(bytes, name); a file that cannot be read: me: name: why, and status 1 at the end */
function readBytes(me,ops,each,done){
  var bad=false;
  (ops.length?ops:['-']).forEach(function(x){
    if(x==='-'){P.input([],function(L){each(D.bytesOf(L),'-')});return}
    P.queue(function(){
      if(me==='tac'){var t=P.unread(P.find(x));if(!t||t.prot||t.type==='d'){err('tac: '+(t&&t.type==='d'?x+': read error: Is a directory':'failed to open '+qa(x)+' for reading: '+D.why(t)));bad=true;return}each(D.bytesOf(P.text(t)),x);return} /* tac says it its own way */
      var n=D.openOr(me,x);if(n)each(D.bytesOf(P.text(n)),x);else bad=true});
  });
  P.queue(function(){if(done)done(bad);if(bad)P.status(1)});
}
function readText(me,ops,each,done){readBytes(me,ops,function(b,x){each(P.lines(utf(b)),x)},done)}
function writeBytes(path,u8){return P.writeFile(path,P.lines(utf(u8)))}

/* ---------- checksums: MD5, SHA-1, SHA-2, BLAKE2b, the CRC of cksum and the sums of sum ---------- */
function md5(b){
  var K=[],S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  for(var i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;
  var n=b.length,len=((n+8)>>6)+1<<6,m=new Uint8Array(len);m.set(b);m[n]=0x80;var bits=n*8;
  for(i=0;i<8;i++)m[len-8+i]=i<4?(bits>>>(8*i))&255:Math.floor(bits/4294967296/Math.pow(256,i-4))&255;
  var a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476,M=new Uint32Array(16);
  for(var o=0;o<len;o+=64){
    for(i=0;i<16;i++)M[i]=m[o+4*i]|m[o+4*i+1]<<8|m[o+4*i+2]<<16|m[o+4*i+3]<<24;
    var A=a0,B=b0,C=c0,Dd=d0;
    for(i=0;i<64;i++){
      var F,g;
      if(i<16){F=(B&C)|(~B&Dd);g=i}else if(i<32){F=(Dd&B)|(~Dd&C);g=(5*i+1)%16}else if(i<48){F=B^C^Dd;g=(3*i+5)%16}else{F=C^(B|~Dd);g=(7*i)%16}
      F=(F+A+K[i]+M[g])>>>0;A=Dd;Dd=C;C=B;B=(B+((F<<S[i])|(F>>>(32-S[i]))))>>>0;
    }
    a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+Dd)>>>0;
  }
  return [a0,b0,c0,d0].map(function(x){var s='';for(var j=0;j<4;j++)s+=((x>>>(8*j))&255).toString(16).padStart(2,'0');return s}).join('');
}
function pad64(b,lenBytes){ /* big-endian Merkle-Damgard padding to a multiple of 64 (or 128) bytes */
  var n=b.length,blk=lenBytes===16?128:64,len=Math.ceil((n+1+lenBytes)/blk)*blk,m=new Uint8Array(len);m.set(b);m[n]=0x80;
  var bits=n*8;for(var i=0;i<8;i++)m[len-1-i]=i<4?(bits>>>(8*i))&255:Math.floor(bits/4294967296/Math.pow(256,i-4))&255;
  return m;
}
function hex32(W){return W.map(function(x){return (x>>>0).toString(16).padStart(8,'0')}).join('')}
function sha1(b){
  var m=pad64(b,8),H=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],W=new Array(80);
  for(var o=0;o<m.length;o+=64){
    for(var i=0;i<16;i++)W[i]=m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3];
    for(;i<80;i++){var x=W[i-3]^W[i-8]^W[i-14]^W[i-16];W[i]=x<<1|x>>>31}
    var a=H[0],bb=H[1],c=H[2],d=H[3],e=H[4];
    for(i=0;i<80;i++){
      var f,k;if(i<20){f=(bb&c)|(~bb&d);k=0x5a827999}else if(i<40){f=bb^c^d;k=0x6ed9eba1}else if(i<60){f=(bb&c)|(bb&d)|(c&d);k=0x8f1bbcdc}else{f=bb^c^d;k=0xca62c1d6}
      var t=((a<<5|a>>>27)+f+e+k+W[i])|0;e=d;d=c;c=bb<<30|bb>>>2;bb=a;a=t;
    }
    H[0]=H[0]+a|0;H[1]=H[1]+bb|0;H[2]=H[2]+c|0;H[3]=H[3]+d|0;H[4]=H[4]+e|0;
  }
  return hex32(H);
}
var K256=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function sha256(b,is224){
  var m=pad64(b,8),H=is224?[0xc1059ed8,0x367cd507,0x3070dd17,0xf70e5939,0xffc00b31,0x68581511,0x64f98fa7,0xbefa4fa4]:[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],W=new Array(64);
  function r(x,n){return x>>>n|x<<(32-n)}
  for(var o=0;o<m.length;o+=64){
    for(var i=0;i<16;i++)W[i]=m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3];
    for(;i<64;i++){var s0=r(W[i-15],7)^r(W[i-15],18)^W[i-15]>>>3,s1=r(W[i-2],17)^r(W[i-2],19)^W[i-2]>>>10;W[i]=W[i-16]+s0+W[i-7]+s1|0}
    var a=H[0],bb=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<64;i++){
      var t1=h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K256[i]+W[i]|0,t2=(r(a,2)^r(a,13)^r(a,22))+((a&bb)^(a&c)^(bb&c))|0;
      h=g;g=f;f=e;e=d+t1|0;d=c;c=bb;bb=a;a=t1+t2|0;
    }
    H[0]=H[0]+a|0;H[1]=H[1]+bb|0;H[2]=H[2]+c|0;H[3]=H[3]+d|0;H[4]=H[4]+e|0;H[5]=H[5]+f|0;H[6]=H[6]+g|0;H[7]=H[7]+h|0;
  }
  return hex32(is224?H.slice(0,7):H);
}
var M64=(1n<<64n)-1n;
function rotr64(x,n){return ((x>>BigInt(n))|(x<<BigInt(64-n)))&M64}
var K512=null;
function sha512(b,is384){
  if(!K512)K512=['428a2f98d728ae22','7137449123ef65cd','b5c0fbcfec4d3b2f','e9b5dba58189dbbc','3956c25bf348b538','59f111f1b605d019','923f82a4af194f9b','ab1c5ed5da6d8118','d807aa98a3030242','12835b0145706fbe',
    '243185be4ee4b28c','550c7dc3d5ffb4e2','72be5d74f27b896f','80deb1fe3b1696b1','9bdc06a725c71235','c19bf174cf692694','e49b69c19ef14ad2','efbe4786384f25e3','0fc19dc68b8cd5b5','240ca1cc77ac9c65',
    '2de92c6f592b0275','4a7484aa6ea6e483','5cb0a9dcbd41fbd4','76f988da831153b5','983e5152ee66dfab','a831c66d2db43210','b00327c898fb213f','bf597fc7beef0ee4','c6e00bf33da88fc2','d5a79147930aa725',
    '06ca6351e003826f','142929670a0e6e70','27b70a8546d22ffc','2e1b21385c26c926','4d2c6dfc5ac42aed','53380d139d95b3df','650a73548baf63de','766a0abb3c77b2a8','81c2c92e47edaee6','92722c851482353b',
    'a2bfe8a14cf10364','a81a664bbc423001','c24b8b70d0f89791','c76c51a30654be30','d192e819d6ef5218','d69906245565a910','f40e35855771202a','106aa07032bbd1b8','19a4c116b8d2d0c8','1e376c085141ab53',
    '2748774cdf8eeb99','34b0bcb5e19b48a8','391c0cb3c5c95a63','4ed8aa4ae3418acb','5b9cca4f7763e373','682e6ff3d6b2b8a3','748f82ee5defb2fc','78a5636f43172f60','84c87814a1f0ab72','8cc702081a6439ec',
    '90befffa23631e28','a4506cebde82bde9','bef9a3f7b2c67915','c67178f2e372532b','ca273eceea26619c','d186b8c721c0c207','eada7dd6cde0eb1e','f57d4f7fee6ed178','06f067aa72176fba','0a637dc5a2c898a6',
    '113f9804bef90dae','1b710b35131c471b','28db77f523047d84','32caab7b40c72493','3c9ebe0a15c9bebc','431d67c49c100d4c','4cc5d4becb3e42b6','597f299cfc657e2a','5fcb6fab3ad6faec','6c44198c4a475817'].map(function(h){return BigInt('0x'+h)});
  var H=(is384?['cbbb9d5dc1059ed8','629a292a367cd507','9159015a3070dd17','152fecd8f70e5939','67332667ffc00b31','8eb44a8768581511','db0c2e0d64f98fa7','47b5481dbefa4fa4']:
    ['6a09e667f3bcc908','bb67ae8584caa73b','3c6ef372fe94f82b','a54ff53a5f1d36f1','510e527fade682d1','9b05688c2b3e6c1f','1f83d9abfb41bd6b','5be0cd19137e2179']).map(function(h){return BigInt('0x'+h)});
  var m=pad64(b,16),W=new Array(80);
  for(var o=0;o<m.length;o+=128){
    for(var i=0;i<16;i++){var v=0n;for(var j=0;j<8;j++)v=v<<8n|BigInt(m[o+8*i+j]);W[i]=v}
    for(;i<80;i++){var s0=rotr64(W[i-15],1)^rotr64(W[i-15],8)^(W[i-15]>>7n),s1=rotr64(W[i-2],19)^rotr64(W[i-2],61)^(W[i-2]>>6n);W[i]=(W[i-16]+s0+W[i-7]+s1)&M64}
    var a=H[0],bb=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<80;i++){
      var t1=(h+(rotr64(e,14)^rotr64(e,18)^rotr64(e,41))+((e&f)^(~e&M64&g))+K512[i]+W[i])&M64,t2=((rotr64(a,28)^rotr64(a,34)^rotr64(a,39))+((a&bb)^(a&c)^(bb&c)))&M64;
      h=g;g=f;f=e;e=(d+t1)&M64;d=c;c=bb;bb=a;a=(t1+t2)&M64;
    }
    H=[H[0]+a,H[1]+bb,H[2]+c,H[3]+d,H[4]+e,H[5]+f,H[6]+g,H[7]+h].map(function(x){return x&M64});
  }
  return H.slice(0,is384?6:8).map(function(x){return x.toString(16).padStart(16,'0')}).join('');
}
function blake2b(b,outlen){ /* RFC 7693 */
  var IV=['6a09e667f3bcc908','bb67ae8584caa73b','3c6ef372fe94f82b','a54ff53a5f1d36f1','510e527fade682d1','9b05688c2b3e6c1f','1f83d9abfb41bd6b','5be0cd19137e2179'].map(function(h){return BigInt('0x'+h)});
  var SIG=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],[14,10,4,8,9,15,13,6,1,12,0,2,11,7,5,3],[11,8,12,0,5,2,15,13,10,14,3,6,7,1,9,4],[7,9,3,1,13,12,11,14,2,6,5,10,4,0,15,8],
    [9,0,5,7,2,4,10,15,14,1,11,12,6,8,3,13],[2,12,6,10,0,11,8,3,4,13,7,5,15,14,1,9],[12,5,1,15,14,13,4,10,0,7,6,3,9,2,8,11],[13,11,7,14,12,1,3,9,5,0,15,4,8,6,2,10],
    [6,15,14,9,11,3,0,8,12,2,13,7,1,4,10,5],[10,2,8,4,7,6,1,5,15,11,9,14,3,12,13,0]];
  var h=IV.slice();h[0]^=BigInt(0x01010000^outlen);
  var t=0,n=b.length,V=new Array(16),m=new Array(16);
  function G(a,bb,c,d,x,y){V[a]=(V[a]+V[bb]+x)&M64;V[d]=rotr64(V[d]^V[a],32);V[c]=(V[c]+V[d])&M64;V[bb]=rotr64(V[bb]^V[c],24);
    V[a]=(V[a]+V[bb]+y)&M64;V[d]=rotr64(V[d]^V[a],16);V[c]=(V[c]+V[d])&M64;V[bb]=rotr64(V[bb]^V[c],63)}
  function comp(o,last){
    for(var i=0;i<16;i++){var v=0n;for(var j=7;j>=0;j--)v=v<<8n|BigInt(o+8*i+j<n?b[o+8*i+j]:0);m[i]=v}
    for(i=0;i<8;i++){V[i]=h[i];V[i+8]=IV[i]}
    V[12]^=BigInt(t);if(last)V[14]^=M64;
    for(i=0;i<12;i++){var s=SIG[i%10];G(0,4,8,12,m[s[0]],m[s[1]]);G(1,5,9,13,m[s[2]],m[s[3]]);G(2,6,10,14,m[s[4]],m[s[5]]);G(3,7,11,15,m[s[6]],m[s[7]]);
      G(0,5,10,15,m[s[8]],m[s[9]]);G(1,6,11,12,m[s[10]],m[s[11]]);G(2,7,8,13,m[s[12]],m[s[13]]);G(3,4,9,14,m[s[14]],m[s[15]])}
    for(i=0;i<8;i++)h[i]^=V[i]^V[i+8];
  }
  var o=0;
  while(n-o>128){t+=128;comp(o,false);o+=128}
  t=n;comp(o,true);
  var out='';for(var i=0;i<outlen;i++)out+=Number((h[i>>3]>>BigInt(8*(i&7)))&255n).toString(16).padStart(2,'0');
  return out;
}
var CRCT=null;
function cksumCrc(b){ /* POSIX cksum: CRC-32 (polynomial 0x04c11db7, MSB first) over the bytes and then the length */
  if(!CRCT){CRCT=new Uint32Array(256);for(var i=0;i<256;i++){var c=i<<24;for(var k=0;k<8;k++)c=c&0x80000000?(c<<1)^0x04c11db7:c<<1;CRCT[i]=c>>>0}}
  var crc=0,n=b.length;
  for(var j=0;j<n;j++)crc=(crc<<8^CRCT[(crc>>>24^b[j])&255])>>>0;
  for(var l=n;l>0;l=Math.floor(l/256))crc=(crc<<8^CRCT[(crc>>>24^(l&255))&255])>>>0;
  return (~crc)>>>0;
}
function bsdSum(b){var s=0;for(var i=0;i<b.length;i++){s=(s>>1)+((s&1)<<15);s=(s+b[i])&0xffff}return s}
function sysvSum(b){var s=0;for(var i=0;i<b.length;i++)s+=b[i];var r=(s&0xffff)+Math.floor(s/65536)%65536;return (r&0xffff)+(r>>16)}
var HASH={md5sum:['MD5',function(b){return md5(b)},32],sha1sum:['SHA1',sha1,40],sha224sum:['SHA224',function(b){return sha256(b,true)},56],sha256sum:['SHA256',function(b){return sha256(b,false)},64],
  sha384sum:['SHA384',function(b){return sha512(b,true)},96],sha512sum:['SHA512',function(b){return sha512(b,false)},128],b2sum:['BLAKE2b',function(b,l){return blake2b(b,(l||512)/8)},128]};
D.HASH=HASH; /* for the other programs that sum (shasum, openssl dgst) */
D.procList=function(){return procList()}; /* for the programs that look a process up (taskset, chrt, ionice, renice) */
function escName(x){return /[\\\n\r]/.test(x)?['\\',x.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\r/g,'\\r')]:['',x]} /* a name with a backslash or newline: the line starts with one */
function digester(me){
  var H=HASH[me],isB2=me==='b2sum';
  core(me,function(W){
    var len=null,g=gopts(me,W,isB2?'bctwzl:':'bctwz',['binary','check','tag','text','zero','quiet','status','strict','warn','ignore-missing'].concat(isB2?['length=']:[]),'l');
    if(!g)return;
    if(g.v.l!==undefined||g.v.length!==undefined){var lv=g.v.length!==undefined?g.v.length:g.v.l;len=+lv;
      if(!/^\d+$/.test(lv)){err(me+': invalid length: '+q(lv));st(1);return}
      if(len%8){err(me+': invalid length: '+q(lv));err(me+': length is not a multiple of 8');st(1);return}
      if(len>512){err(me+': invalid length: '+q(lv));err(me+': maximum digest length for '+q('BLAKE2b')+' is 512 bits');st(1);return}
      if(len===0)len=null}
    var label=isB2&&len?'BLAKE2b-'+len:H[0];
    var f=function(b){return H[1](b,len)};
    if(g.o.c||g.o.check){checkSums(me,g,f,label,(len||(isB2?512:0))?(len||512)/4:H[2]);return}
    var tag=g.o.tag,bin=g.o.b||g.o.binary;
    readBytes(me,g.ops,function(b,x){var e=escName(x),h=f(b);P.typeLine(tag?e[0]+label+' ('+e[1]+') = '+h:e[0]+h+(bin?' *':'  ')+e[1])});
  });
}
function checkSums(me,g,f,label,hexLen,algoOf){
  var quiet=g.o.quiet,status=g.o.status,warn=g.o.w||g.o.warn,strict=g.o.strict,ign=g.o['ignore-missing'];
  var lists=g.ops.length?g.ops:['-'];
  lists.forEach(function(list){
    readText(me,[list],function(L){
      var bad=0,miss=0,fmt=0,okc=0,seen=0,matched=0;
      L.forEach(function(l,i){
        var m,name,hash,lb=label,ff=f,hl=hexLen;
        if((m=/^\\?([A-Za-z0-9-]+) \((.*)\) = ([0-9a-fA-F]+)$/.exec(l))){
          if(algoOf){var al=algoOf(m[1]);if(!al){fmt++;if(warn)err(me+': '+(list==='-'?'standard input':list)+': '+(i+1)+': improperly formatted '+label+' checksum line');return}ff=al.f;hl=m[3].length}
          else if(m[1]!==lb){fmt++;if(warn)err(me+': '+(list==='-'?'standard input':list)+': '+(i+1)+': improperly formatted '+label+' checksum line');return}
          name=m[2];hash=m[3];
        }
        else if((m=/^\\?([0-9a-fA-F]+) [ *](.+)$/.exec(l))&&(!hl||m[1].length===hl)){name=m[2];hash=m[1]}
        else{fmt++;if(warn)err(me+': '+(list==='-'?'standard input':list)+': '+(i+1)+': improperly formatted '+label+' checksum line');return}
        if(l.charAt(0)==='\\')name=name.replace(/\\(.)/g,function(z,c){return c==='n'?'\n':c==='r'?'\r':c});
        seen++;
        var n=P.unread(P.find(name));
        if(!n||n.type==='d'||n.prot){
          if(ign&&!n)return;
          miss++;
          if(!status){err(me+': '+name+': '+(n&&n.type==='d'?'Is a directory':D.why(n)));P.typeLine(name+': FAILED open or read')}
          return;
        }
        matched++;
        var ok=ff(D.bytesOf(P.text(n))).toLowerCase()===hash.toLowerCase();
        if(ok)okc++;else bad++;
        if(!status&&(!ok||!quiet))P.typeLine(name+': '+(ok?'OK':'FAILED'));
      });
      var fail=false,src=list==='-'?'standard input':list;
      if(!seen){err(me+': '+src+': no properly formatted checksum lines found');fail=true}
      else{
        if(ign&&!matched){err(me+': '+src+': no file was verified');fail=true}
        if(!status){
          if(fmt)err(me+': WARNING: '+fmt+' line'+(fmt>1?'s are':' is')+' improperly formatted');
          if(miss)err(me+': WARNING: '+miss+' listed file'+(miss>1?'s':'')+' could not be read');
          if(bad)err(me+': WARNING: '+bad+' computed checksum'+(bad>1?'s':'')+' did NOT match');
        }
        if(bad||miss||strict&&fmt)fail=true;
      }
      P.queue(function(){P.status(fail?1:0)});
    });
  });
}
['md5sum','sha1sum','sha224sum','sha256sum','sha384sum','sha512sum','b2sum'].forEach(digester);
var CKALG={sysv:1,bsd:1,crc:1,crc32b:1,md5:'md5sum',sha1:'sha1sum',sha224:'sha224sum',sha256:'sha256sum',sha384:'sha384sum',sha512:'sha512sum',blake2b:'b2sum'};
var CRC32B=null;
function crc32b(b){if(!CRC32B){CRC32B=new Uint32Array(256);for(var i=0;i<256;i++){var c=i;for(var k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;CRC32B[i]=c>>>0}}
  var c=0xffffffff;for(var j=0;j<b.length;j++)c=CRC32B[(c^b[j])&255]^(c>>>8);return (c^0xffffffff)>>>0}
core('cksum',function(W){
  var g=gopts('cksum',W,'a:l:wcz',['algorithm=','base64','check','length=','raw','tag','untagged','zero','ignore-missing','quiet','status','strict','warn','debug'],'al');
  if(!g)return;
  var al=g.v.algorithm!==undefined?g.v.algorithm:g.v.a!==undefined?g.v.a:'crc';
  var all=['bsd','sysv','crc','crc32b','md5','sha1','sha224','sha256','sha384','sha512','blake2b','sm3'];
  al=D.argmatch('cksum','--algorithm',al,all);if(al===null)return;
  if(al==='sm3'){err('cksum: sm3: unsupported here');st(1);return}
  var len=g.v.length!==undefined?+g.v.length:g.v.l!==undefined?+g.v.l:0;
  if(len&&al!=='blake2b'){err('cksum: --length is only supported with --algorithm=blake2b');st(1);return}
  var d=CKALG[al];
  if(g.o.c||g.o.check){
    if(d===1){err('cksum: --check is not supported with --algorithm={bsd,sysv,crc,crc32b}');st(1);return}
    checkSums('cksum',g,null,'',0,function(lb){var m=/^BLAKE2b(?:-(\d+))?$/.exec(lb);if(m)return {f:function(b){return blake2b(b,(+m[1]||512)/8)}};
      var k=Object.keys(HASH).filter(function(h){return HASH[h][0]===lb})[0];return k?{f:HASH[k][1]}:null});
    return;
  }
  var untag=g.o.untagged,files=g.ops.length>0;
  readBytes('cksum',g.ops,function(b,x){
    var nm=x==='-'&&!files?'':x;
    if(al==='crc'){P.typeLine(cksumCrc(b)+' '+b.length+(nm?' '+nm:''));return}
    if(al==='crc32b'){P.typeLine(crc32b(b)+' '+b.length+(nm?' '+nm:''));return}
    if(al==='bsd'){P.typeLine(String(bsdSum(b)).padStart(5,'0')+' '+String(Math.ceil(b.length/1024)).padStart(5)+(nm?' '+nm:''));return}
    if(al==='sysv'){P.typeLine(sysvSum(b)+' '+Math.ceil(b.length/512)+(nm?' '+nm:''));return}
    var H=HASH[d],h=al==='blake2b'?blake2b(b,(len||512)/8):H[1](b),lb=al==='blake2b'&&len&&len!==512?'BLAKE2b-'+len:H[0],e=escName(x);
    P.typeLine(untag?e[0]+h+'  '+e[1]:e[0]+lb+' ('+e[1]+') = '+h);
  });
});
core('sum',function(W){
  var g=gopts('sum',W,'rs',['sysv'],'');if(!g)return;
  var sysv=g.o.s||g.o.sysv,files=g.ops.length>0;
  readBytes('sum',g.ops,function(b,x){var nm=files?' '+x:'';
    if(sysv)P.typeLine(sysvSum(b)+' '+Math.ceil(b.length/512)+nm);
    else P.typeLine(String(bsdSum(b)).padStart(5,'0')+' '+String(Math.ceil(b.length/1024)).padStart(5)+(g.ops.length>1?nm:files?nm:''));
  });
});

/* ---------- base64, base32, basenc ---------- */
var B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',B64U='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',
  B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',B32H='0123456789ABCDEFGHIJKLMNOPQRSTUV',Z85='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&<>()[]{}@%$#';
function encN(b,al,bits){ /* base64 (6 bits) or base32 (5), padded with = */
  var out='',acc=0,n=0,grp=bits===6?3:5,chars=bits===6?4:8;
  for(var i=0;i<b.length;i++){acc=acc*256+b[i];n+=8;while(n>=bits){n-=bits;out+=al.charAt(Math.floor(acc/Math.pow(2,n))%(1<<bits));acc%=Math.pow(2,n)}}
  if(n)out+=al.charAt(acc*Math.pow(2,bits-n)%(1<<bits));
  while(out.length%chars)out+='=';
  return out;
}
function decN(s,al,bits){ /* the bytes of each whole group before anything that is not the alphabet; bad: there was something, or the end was cut short */
  var gc=bits===6?4:8,o=[],acc=0,n=0,k=0,i,end=s.length,bad=false;
  var t=s.replace(/=+$/,'');
  for(i=0;i<t.length;i++)if(al.indexOf(t.charAt(i))<0){bad=true;end=i;break}
  var whole=bad?end-end%gc:t.length;
  for(i=0;i<whole;i++){var v=al.indexOf(t.charAt(i));acc=(acc<<bits|v)&0xffff;n+=bits;if(n>=8){n-=8;o.push(acc>>n&255)}}
  if(!bad){var r=t.length%gc;if(bits===6&&r===1||bits===5&&[1,3,6].indexOf(r)>=0)bad=true}
  o.bad=bad;return o;
}
function encode(kind,b){
  var i,s='';
  switch(kind){
    case 'base64':return encN(b,B64,6);
    case 'base64url':return encN(b,B64U,6);
    case 'base32':return encN(b,B32,5);
    case 'base32hex':return encN(b,B32H,5);
    case 'base16':for(i=0;i<b.length;i++)s+=b[i].toString(16).toUpperCase().padStart(2,'0');return s;
    case 'base2msbf':for(i=0;i<b.length;i++)s+=b[i].toString(2).padStart(8,'0');return s;
    case 'base2lsbf':for(i=0;i<b.length;i++)s+=b[i].toString(2).padStart(8,'0').split('').reverse().join('');return s;
    case 'z85':
      if(b.length%4)return null;
      for(i=0;i<b.length;i+=4){var v=((b[i]<<24)>>>0)+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3],c='';for(var k=0;k<5;k++){c=Z85.charAt(v%85)+c;v=Math.floor(v/85)}s+=c}
      return s;
  }
}
function decode(kind,s){
  var o=[],i;
  switch(kind){
    case 'base64':return decN(s,B64,6);
    case 'base64url':return decN(s,B64U,6);
    case 'base32':return decN(s,B32,5);
    case 'base32hex':return decN(s,B32H,5);
    case 'base16':if(s.length%2||/[^0-9A-Fa-f]/.test(s))return null;for(i=0;i<s.length;i+=2)o.push(parseInt(s.substr(i,2),16));return o;
    case 'base2msbf':case 'base2lsbf':if(s.length%8||/[^01]/.test(s))return null;for(i=0;i<s.length;i+=8){var x=s.substr(i,8);if(kind==='base2lsbf')x=x.split('').reverse().join('');o.push(parseInt(x,2))}return o;
    case 'z85':if(s.length%5)return null;for(i=0;i<s.length;i+=5){var v=0;for(var k=0;k<5;k++){var c=Z85.indexOf(s.charAt(i+k));if(c<0)return null;v=v*85+c}o.push(v>>>24&255,v>>>16&255,v>>>8&255,v&255)}return o;
  }
}
function baseProg(me,fixed){
  core(me,function(W){
    var kind=fixed,longs=['decode','ignore-garbage','wrap='];
    if(!fixed)longs=longs.concat(['base64','base64url','base32','base32hex','base16','base2msbf','base2lsbf','z85']);
    var g=gopts(me,W,'diw:',longs,'w',function(k){if(!fixed&&/^(base|z85)/.test(k))kind=k;return true});
    if(!g)return;
    if(!kind){P.tryHelp(me,'missing encoding type',1);return}
    if(g.ops.length>1){P.tryHelp(me,'extra operand '+q(g.ops[1]),1);return}
    var wrap=76,wv=g.v.wrap!==undefined?g.v.wrap:g.v.w;
    if(wv!==undefined){if(!/^\d+$/.test(wv)){err(me+': invalid wrap size: '+q(wv));st(1);return}wrap=+wv}
    readBytes(me,g.ops,function(b){
      if(g.o.d||g.o.decode){
        var s=bytesTo(b).replace(/\n/g,'');
        if(g.o.i||g.o['ignore-garbage']){var al=kind==='base64'?B64:kind==='base64url'?B64U:kind==='base32'?B32:kind==='base32hex'?B32H:kind==='base16'?'0123456789ABCDEFabcdef':kind==='z85'?Z85:'01';s=s.split('').filter(function(c){return al.indexOf(c)>=0||c==='='}).join('')}
        var o=decode(kind,s);
        if(o===null){err(me+': invalid input');st(1);return}
        var L=P.lines(asBytes(new Uint8Array(o)));if(L.length)P.say(L);
        if(o.bad){err(me+': invalid input');st(1)}
        return;
      }
      var e=encode(kind,b);
      if(e===null){err(me+': invalid input (length must be multiple of 4 characters)');st(1);return}
      if(!e.length)return;
      var R=[];if(!wrap){R=[e];R.open=true}else for(var i=0;i<e.length;i+=wrap)R.push(e.slice(i,i+wrap));
      P.say(R);
    });
  });
}
baseProg('base64','base64');baseProg('base32','base32');baseProg('basenc',null);

/* ---------- text: nl, fold, paste, join, comm, tac, rev, yes, expand, unexpand ---------- */
core('nl',function(W){
  var g=gopts('nl',W,'b:d:f:h:i:l:n:ps:v:w:',['body-numbering=','section-delimiter=','footer-numbering=','header-numbering=','line-increment=','join-blank-lines=','number-format=','no-renumber','number-separator=','starting-line-number=','number-width='],'bdfhilnsvw');
  if(!g)return;
  function v(s,l,d){return g.v[l]!==undefined?g.v[l]:g.v[s]!==undefined?g.v[s]:d}
  var styles={b:v('b','body-numbering','t'),h:v('h','header-numbering','n'),f:v('f','footer-numbering','n')},bad=null;
  Object.keys(styles).forEach(function(k){var x=styles[k];if(!/^([atn]|p[\s\S]*)$/.test(x))bad=bad||x});
  if(bad!==null){P.tryHelp('nl','invalid '+(bad===styles.b?'body':bad===styles.h?'header':'footer')+' numbering style: '+q(bad),1);return}
  var fmt=v('n','number-format','rn');if(!/^(ln|rn|rz)$/.test(fmt)){err('nl: invalid line number format: '+q(fmt));st(1);return}
  var wid=v('w','number-width','6');if(!/^\d+$/.test(wid)||+wid<1){err('nl: invalid line number field width: '+q(wid)+': '+(/^\d+$/.test(wid)?'Numerical result out of range':'Invalid argument'));st(1);return}
  wid=+wid;
  var inc=+v('i','line-increment','1'),start=+v('v','starting-line-number','1'),join=+v('l','join-blank-lines','1'),sep=v('s','number-separator','\t'),delim=v('d','section-delimiter','\\:');
  if(delim.length===1)delim+=':';
  var no=g.o.p||g.o['no-renumber'],n=start,sec='b',blanks=0,RX=new Map(); /* each -b p's expression, made once */
  function test(style,l){
    if(style==='a'){if(l===''){blanks++;if(blanks<join)return false;blanks=0;return true}blanks=0;return true}
    if(style==='t')return /\S/.test(l);
    if(style==='n')return false;
    var p=style.slice(1);
    if(!RX.has(p))try{RX.set(p,new RegExp(P.bre?P.bre(p):p))}catch(e){RX.set(p,null)}
    return RX.get(p)?RX.get(p).test(l):false;
  }
  readText('nl',g.ops,D.oom('nl',function(L){
    var R=[];
    L.forEach(function(l){
      if(l===delim+delim+delim){sec='h';if(!no)n=start;R.push('');return}
      if(l===delim+delim){sec='b';if(!no)n=start;R.push('');return}
      if(l===delim){sec='f';if(!no)n=start;R.push('');return}
      var style=styles[sec];
      if(style==='t'?l!=='':test(style,l)){
        var s=String(n);s=fmt==='ln'?s.padEnd(wid):fmt==='rz'?(n<0?'-'+String(-n).padStart(wid-1,'0'):s.padStart(wid,'0')):s.padStart(wid);
        R.push(s+sep+l);n+=inc;
      }else R.push(l===''&&style==='t'?' '.repeat(wid+sep.length):' '.repeat(wid+sep.length)+l);
    });
    R.open=L.open;P.say(R);
  }));
});
function foldLine(l,width,bytes,spaces){ /* fold.c: the pieces of one line */
  var out=[],buf='',col=0;
  function adj(c,cl){if(bytes)return cl+1;if(c==='\b')return cl>0?cl-1:0;if(c==='\r')return 0;if(c==='\t')return cl+8-cl%8;return cl+1}
  var chars=bytes?Array.from(TE.encode(l)).map(function(b){return String.fromCharCode(b)}):Array.from(l);
  for(var i=0;i<chars.length;i++){
    var c=chars[i];
    for(;;){
      var nc=adj(c,col);
      if(nc>width){
        if(spaces){
          var k=buf.length-1,arr=Array.from(buf);k=arr.length-1;
          while(k>=0&&arr[k]!==' '&&arr[k]!=='\t')k--;
          if(k>=0){out.push(arr.slice(0,k+1).join(''));buf=arr.slice(k+1).join('');col=0;Array.from(buf).forEach(function(x){col=adj(x,col)});continue}
        }
        if(!buf.length){buf+=c;col=nc;break}
        out.push(buf);buf='';col=0;continue;
      }
      buf+=c;col=nc;break;
    }
  }
  if(bytes)return {lines:out.map(function(x){return utf(Uint8Array.from(x,function(ch){return ch.charCodeAt(0)}))}),rest:utf(Uint8Array.from(buf,function(ch){return ch.charCodeAt(0)}))};
  return {lines:out,rest:buf};
}
core('fold',function(W){
  W=W.map(function(x){return /^-\d+$/.test(x)?'-w'+x.slice(1):x});
  var g=gopts('fold',W,'bsw:',['bytes','characters','spaces','width='],'w');if(!g)return;
  var wv=g.v.width!==undefined?g.v.width:g.v.w,width=80;
  if(wv!==undefined){if(!/^\d+$/.test(wv)||+wv<1){err('fold: invalid number of columns: '+q(wv)+(/^\d+$/.test(wv)?': Numerical result out of range':''));st(1);return}width=+wv}
  readText('fold',g.ops,function(L){
    var R=[];
    L.forEach(function(l,i){var f=foldLine(l,width,g.o.b||g.o.bytes,g.o.s||g.o.spaces);f.lines.forEach(function(x){R.push(x)});R.push(f.rest)});
    R.open=L.open;P.say(R);
  });
});
function unesc(s){ /* paste -d's list: \n \t \\ and \0 (nothing) */
  var o=[];for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='\\'&&i+1<s.length){var d=s.charAt(++i);o.push(d==='n'?'\n':d==='t'?'\t':d==='0'?'':d==='b'?'\b':d==='f'?'\f':d==='r'?'\r':d==='v'?'\v':d)}else o.push(c)}
  return o;
}
core('paste',function(W){
  var g=gopts('paste',W,'d:sz',['delimiters=','serial','zero-terminated'],'d');if(!g)return;
  var dl=g.v.delimiters!==undefined?g.v.delimiters:g.v.d!==undefined?g.v.d:'\t';
  if(/\\$/.test(dl.replace(/\\\\/g,''))){err('paste: delimiter list ends with an unescaped backslash: '+dl);st(1);return}
  var del=unesc(dl);if(!del.length)del=[''];
  var ops=g.ops.length?g.ops:['-'],F=[],bad=false,stdinUsed=null;
  ops.forEach(function(x,i){
    if(x==='-'){if(stdinUsed===null){P.input([],function(L){stdinUsed=L;F[i]={L:L,std:true}})}else P.queue(function(){F[i]={L:stdinUsed,std:true}});return}
    P.queue(function(){var n=D.openOr('paste',x);if(n)F[i]={L:P.text(n)};else bad=true});
  });
  P.queue(function(){
    if(bad){P.status(1);return}
    var R=[];
    if(g.o.s||g.o.serial){
      F.forEach(function(f){var s='';f.L.forEach(function(l,j){s+=(j?del[(j-1)%del.length]:'')+l});R.push(s)});
    }else{
      var pos=F.map(function(){return 0}),sp=0;
      var shared=F.filter(function(f){return f.std}).length>1;
      for(;;){
        var any=false,s='';
        F.forEach(function(f,k){
          var l;
          if(f.std&&shared){l=sp<f.L.length?f.L[sp++]:null}else{l=pos[k]<f.L.length?f.L[pos[k]++]:null}
          if(l!==null)any=true;
          s+=(l||'')+(k<F.length-1?del[k%del.length]:'');
        });
        if(!any)break;
        R.push(s);
      }
    }
    if(R.length)P.say(R);
  });
});
function fieldsOf(l,t){return t===null?l.split(/[ \t]+/).filter(function(x,i,A){return !(x===''&&(i===0||i===A.length-1))}):l.split(t)}
function cmpStr(a,b,ic){if(ic){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
core('join',function(W){
  var g=gopts('join',W,'a:e:ij:o:t:v:z1:2:',['ignore-case','check-order','nocheck-order','header','zero-terminated'],'aejotv12',function(){return true});
  if(!g)return;
  var un={},only={},j1=1,j2=1,e=null,t=null,o=null,ic=g.o.i||g.o['ignore-case'];
  /* -a and -v may come more than once: read them again in order */
  for(var i=0;i<W.length;i++){var m=/^-([av12jteo])(.*)$/.exec(W[i]);if(!m)continue;var val=m[2]!==''?m[2]:W[++i];
    if(m[1]==='a'||m[1]==='v'){if(val!=='1'&&val!=='2'){err('join: invalid field number: '+q(val));st(1);return}(m[1]==='a'?un:only)[val]=true}
    else if(m[1]==='1')j1=+val;else if(m[1]==='2')j2=+val;else if(m[1]==='j'){j1=j2=+val}else if(m[1]==='t')t=val;else if(m[1]==='e')e=val;else if(m[1]==='o')o=val}
  if(g.ops.length<2){P.tryHelp('join',g.ops.length?'missing operand after '+q(g.ops[0]):'missing operand',1);return}
  if(g.ops.length>2){P.tryHelp('join','extra operand '+q(g.ops[2]),1);return}
  if(t!==null&&t.length>1&&t!=='\\0'){err('join: multi-character tab '+q(t));st(1);return}
  var A=null,B=null;
  readText('join',[g.ops[0]],function(L){A=L},function(bad){if(bad)return;
  readText('join',[g.ops[1]],function(L){B=L},function(bad){
    if(bad||!A||!B)return;
    var sep=t===null?' ':t,R=[],warned={},dis=false,check=g.o['check-order']?2:g.o['nocheck-order']?0:1,unp=false;
    function key(f,j){return f[j-1]===undefined?'':f[j-1]}
    var FA=A.map(function(l){return fieldsOf(l,t)}),FB=B.map(function(l){return fieldsOf(l,t)});
    function out(fa,fb){
      if(o!==null&&o!=='auto'){
        R.push(o.split(/[ ,]+/).map(function(s){if(s==='0')return fa?key(fa,j1):key(fb,j2);var m=/^([12])\.(\d+)$/.exec(s);if(!m)return '';var f=m[1]==='1'?fa:fb;return f&&f[+m[2]-1]!==undefined?f[+m[2]-1]:e!==null?e:''}).join(sep));return;
      }
      var k=fa?key(fa,j1):key(fb,j2),parts=[k];
      if(fa)fa.forEach(function(x,i){if(i!==j1-1)parts.push(x)});
      if(fb)fb.forEach(function(x,i){if(i!==j2-1)parts.push(x)});
      R.push(parts.join(sep));
    }
    function order(F,idx,which,name){
      if(!check||warned[which]||idx===0)return true;
      if(check===1&&!unp)return true;
      if(cmpStr(key(F[idx-1],which===1?j1:j2),key(F[idx],which===1?j1:j2),ic)>0){
        R.forEach(function(l){P.typeLine(l)});R=[];
        err('join: '+name+':'+(idx+1)+': is not sorted: '+(which===1?A:B)[idx]);warned[which]=true;dis=true;
        if(check===2){fatal=true;return false}
      }
      return true;
    }
    var ia=0,ib=0,fatal=false;
    if(g.o.header&&FA.length&&FB.length){out(FA[0],FB[0]);ia=ib=1}
    while(ia<FA.length&&ib<FB.length){
      var c=cmpStr(key(FA[ia],j1),key(FB[ib],j2),ic);
      if(c<0){unp=true;if(un[1]||only[1])out(FA[ia],null);ia++;if(ia<FA.length&&!order(FA,ia,1,g.ops[0]))break;continue}
      if(c>0){unp=true;if(un[2]||only[2])out(null,FB[ib]);ib++;if(ib<FB.length&&!order(FB,ib,2,g.ops[1]))break;continue}
      var ea=ia,eb=ib;
      while(ea+1<FA.length&&cmpStr(key(FA[ea+1],j1),key(FA[ia],j1),ic)===0)ea++;
      if(ea+1<FA.length&&!order(FA,ea+1,1,g.ops[0]))break; /* the line after the group is read before the group is joined */
      while(eb+1<FB.length&&cmpStr(key(FB[eb+1],j2),key(FB[ib],j2),ic)===0)eb++;
      if(eb+1<FB.length&&!order(FB,eb+1,2,g.ops[1]))break;
      if(!only[1]&&!only[2])for(var x=ia;x<=ea;x++)for(var y=ib;y<=eb;y++)out(FA[x],FB[y]);
      ia=ea+1;ib=eb+1;
    }
    if(fatal){if(R.length)P.say(R);P.status(1);return}
    for(;ia<FA.length;ia++){unp=true;if(un[1]||only[1])out(FA[ia],null)}
    for(;ib<FB.length;ib++){unp=true;if(un[2]||only[2])out(null,FB[ib])}
    if(R.length)P.say(R);
    if(dis){if(check!==2)err('join: input is not in sorted order');P.status(1)}
  });});
});
core('comm',function(W){
  var g=gopts('comm',W,'123z',['check-order','nocheck-order','output-delimiter=','total','zero-terminated'],'');if(!g)return;
  if(g.ops.length<2){P.tryHelp('comm',g.ops.length?'missing operand after '+q(g.ops[0]):'missing operand',1);return}
  if(g.ops.length>2){P.tryHelp('comm','extra operand '+q(g.ops[2]),1);return}
  var od=g.v['output-delimiter']!==undefined?g.v['output-delimiter']:'\t';if(od==='')od='\0';
  var A=null,B=null;
  readText('comm',[g.ops[0]],function(L){A=L},function(bad){if(bad)return;
  readText('comm',[g.ops[1]],function(L){B=L},function(bad){
    if(bad||!A||!B)return;
    var pend=[false,false],s1=!g.o['1'],s2=!g.o['2'],s3=!g.o['3'],check=g.o['check-order']?2:g.o['nocheck-order']?0:1,unp=false,warned=[false,false],dis=false,R=[],T=[0,0,0];
    var p2=s1?od:'',p3=(s1?od:'')+(s2?od:'');
    function flush(){if(R.length){P.say(R);R=[]}}
    function late(){[0,1].forEach(function(k){if(pend[k]&&!warned[k]){flush();err('comm: file '+(k+1)+' is not in sorted order');warned[k]=true;dis=true}})}
    function chk(F,i,k){
      if(!check||warned[k]||i===0||i>=F.length)return true;
      if(F[i]<F[i-1]){if(check===1&&!unp){pend[k]=true;return true}flush();err('comm: file '+(k+1)+' is not in sorted order');warned[k]=true;dis=true;if(check===2)return false}
      return true;
    }
    var i=0,j=0;
    while(i<A.length||j<B.length){
      var c=i>=A.length?1:j>=B.length?-1:A[i]<B[j]?-1:A[i]>B[j]?1:0;
      if(c<0){unp=true;T[0]++;if(s1)R.push(A[i]);late();i++;if(!chk(A,i,0)){flush();P.status(1);return}}
      else if(c>0){unp=true;T[1]++;if(s2)R.push(p2+B[j]);late();j++;if(!chk(B,j,1)){flush();P.status(1);return}}
      else{T[2]++;if(s3)R.push(p3+A[i]);i++;j++;if(!chk(A,i,0)||!chk(B,j,1)){flush();P.status(1);return}}
    }
    if(g.o.total)R.push(T[0]+od+T[1]+od+T[2]+od+'total');
    flush();
    if(dis){err('comm: input is not in sorted order');P.status(1)}
  });});
});
core('tac',function(W){
  var g=gopts('tac',W,'brs:',['before','regex','separator='],'s');if(!g)return;
  var sep=g.v.separator!==undefined?g.v.separator:g.v.s!==undefined?g.v.s:'\n';
  if(sep===''){err('tac: separator cannot be empty');st(1);return}
  var before=g.o.b||g.o.before;
  readBytes('tac',g.ops,function(b){
    var s=utf(b),parts=[],re=g.o.r||g.o.regex?new RegExp(sep,'g'):null,last=0,m;
    if(re){while((m=re.exec(s))){if(!m[0].length){re.lastIndex++;continue}parts.push([s.slice(last,m.index),m[0]]);last=m.index+m[0].length}}
    else{var k;while((k=s.indexOf(sep,last))>=0){parts.push([s.slice(last,k),sep]);last=k+sep.length}}
    var tail=s.slice(last),o='';
    if(before){ /* the separator goes before each record */
      var recs=[];var pre='';parts.forEach(function(p){recs.push(pre+p[0]);pre=p[1]});recs.push(pre+tail);
      o=recs.reverse().join('');
    }else{
      if(tail!=='')o+=tail;
      for(var i=parts.length-1;i>=0;i--)o+=parts[i][0]+parts[i][1];
    }
    if(o!=='')P.say(P.lines(o));
  });
});
cmd('rev',function(a,raw,w){
  var W=w.slice(1);
  if(utilVersion('rev','util-linux 2.41.5',W))return;
  var g=gopts('rev',W,'0hV',['zero','help','version'],'',null,function(t){P.tryHelp('rev',t,1);return null});if(!g)return;
  var bad=false;
  (g.ops.length?g.ops:['-']).forEach(function(x){
    if(x==='-'){P.input([],function(L){var R=L.map(function(l){return Array.from(l).reverse().join('')});R.open=L.open;if(R.length)P.say(R)});return}
    P.queue(function(){var n=P.unread(P.find(x));if(!n||n.prot||n.type==='d'){err('rev: cannot open '+x+': '+(n&&n.type==='d'?'Is a directory':D.why(n)));bad=true;return}
      var L=P.text(n),R=L.map(function(l){return Array.from(l).reverse().join('')});R.open=L.open;if(R.length)P.say(R)});
  });
  P.queue(function(){if(bad)P.status(1)});
});
core('yes',function(W){
  var g=gopts('yes',W,'',[],'');if(!g)return;
  var s=g.ops.length?g.ops.join(' '):'y',per=Math.max(1,Math.floor(4096/(s.length+1))),sent=0;
  var chunk=[];for(var i=0;i<per;i++)chunk.push(s);
  (function more(){ /* a pipe's reader that has gone ends it (SIGPIPE), and ^C does */
    P.say(chunk);sent+=per;
    P.queue(function(){return P.sleep(1)});
    P.queue(function(){
      if(P.statusNow()===141)return;
      if(P.piped()&&sent>=65536){P.status(141);return} /* the most a pipe takes from a writer that goes on for ever: its reader has what it needs, and yes is ended */
      more();
    });
  })();
});
function tabStops(spec,me){ /* -t: one number (every n columns) or a list; null after saying what is wrong */
  if(spec===undefined)return {every:8,list:[]};
  var parts=spec.split(/[ ,]+/).filter(Boolean),L=[],every=0,ext=null;
  for(var i=0;i<parts.length;i++){var m=/^([\/+]?)(\d+)$/.exec(parts[i]);if(!m){err(me+': tab size contains invalid character(s): '+q(parts[i].replace(/^[\/+]?\d*/,'')));st(1);return null}
    if(m[1]){ext=[m[1],+m[2]];continue}
    var v=+m[2];if(v===0){err(me+': tab size cannot be 0');st(1);return null}
    if(L.length&&v<=L[L.length-1]){err(me+': tab sizes must be ascending');st(1);return null}L.push(v)}
  if(L.length===1&&!ext)return {every:L[0],list:[]};
  return {every:0,list:L,ext:ext};
}
function nextStop(T,col){
  if(T.every)return col+T.every-col%T.every;
  for(var i=0;i<T.list.length;i++)if(T.list[i]>col)return T.list[i];
  if(T.ext){var last=T.list.length?T.list[T.list.length-1]:0;if(T.ext[0]==='/')return col+T.ext[1]-col%T.ext[1];return last+T.ext[1]*(Math.floor((col-last)/T.ext[1])+1)}
  return -1;
}
core('expand',function(W){
  W=W.map(function(x){return /^-\d/.test(x)?'-t'+x.slice(1):x});
  var g=gopts('expand',W,'it:',['initial','tabs='],'t');if(!g)return;
  var T=tabStops(g.v.tabs!==undefined?g.v.tabs:g.v.t,'expand');if(!T)return;
  readText('expand',g.ops,function(L){
    var R=L.map(function(l){var o='',col=0,lead=true;Array.from(l).forEach(function(c){
      if(c==='\t'&&(lead||!(g.o.i||g.o.initial))){var n=nextStop(T,col);if(n<0)n=col+1;o+=' '.repeat(n-col);col=n}
      else{if(c!==' '&&c!=='\t')lead=false;o+=c;col=c==='\b'?Math.max(0,col-1):col+1}});return o});
    R.open=L.open;P.say(R);
  });
});
core('unexpand',function(W){
  W=W.map(function(x){return /^-\d/.test(x)?'-t'+x.slice(1):x});
  var g=gopts('unexpand',W,'at:',['all','first-only','tabs='],'t');if(!g)return;
  var tv=g.v.tabs!==undefined?g.v.tabs:g.v.t,T=tabStops(tv,'unexpand');if(!T)return;
  var all=(g.o.a||g.o.all||tv!==undefined)&&!g.o['first-only'];
  readText('unexpand',g.ops,function(L){
    var R=L.map(function(l){
      var o='',col=0,pend='',pcol=0,lead=true,ch=Array.from(l);
      for(var i=0;i<ch.length;i++){
        var c=ch[i];
        if((c===' '||c==='\t')&&(lead||all)){
          if(!pend)pcol=col;
          var n=c==='\t'?nextStop(T,col):col+1;if(n<0){o+=pend+c;pend='';col++;continue}
          pend+=c;col=n;
          var stop=nextStop(T,pcol);
          if(stop>0&&col>=stop&&!(T.every?false:false)){ /* the blanks reach a tab stop: a tab, unless it is one space */
            while(stop>0&&col>=stop){o+=(pend===' '&&stop-pcol===1&&!(ch[i+1]===' '||ch[i+1]==='\t'))?' ':'\t';pcol=stop;pend=pend.slice(0,0);stop=nextStop(T,pcol)}
            pend=' '.repeat(col-pcol);if(!pend)pend='';
          }
          continue;
        }
        if(pend){o+=pend;pend=''}
        if(c!==' '&&c!=='\t')lead=false;
        o+=c;col=c==='\b'?Math.max(0,col-1):col+1;
      }
      return o+pend;
    });
    R.open=L.open;P.say(R);
  });
});

/* ---------- od, xxd, hexdump ---------- */
var CNAME={0:'\\0',7:'\\a',8:'\\b',9:'\\t',10:'\\n',11:'\\v',12:'\\f',13:'\\r'};
var ANAME=['nul','soh','stx','etx','eot','enq','ack','bel','bs','ht','nl','vt','ff','cr','so','si','dle','dc1','dc2','dc3','dc4','nak','syn','etb','can','em','sub','esc','fs','gs','rs','us','sp'];
function fShort(v,f32){ /* the shortest text that reads back as the same float, in printf's %g form */
  if(isNaN(v))return v<0?'-nan':'nan';if(!isFinite(v))return v<0?'-inf':'inf';
  if(v===0)return Object.is(v,-0)?'-0':'0';
  for(var p=1;p<=17;p++){var s=v.toPrecision(p);if(f32?Math.fround(+s)===v:+s===v)break}
  var m=/^(-?)(\d)(?:\.(\d+))?e([+-])(\d+)$/.exec((+s).toExponential(p-1)),e=+(m[4]+m[5]);
  var dig=m[2]+(m[3]||'');
  if(e<-4||e>=p){return m[1]+m[2]+(dig.length>1?'.'+dig.slice(1):'')+'e'+(e<0?'-':'+')+String(Math.abs(e)).padStart(2,'0')}
  var t=Math.abs(+s).toFixed(Math.max(0,p-1-e));if(/\./.test(t))t=t.replace(/0+$/,'').replace(/\.$/,'');return m[1]+t;
}
function odSpec(t,me){ /* a -t type: {k, size, w, z} or null */
  var R=[],m,re=/([acdfoux])(C|S|I|L|F|D|\d+)?(z)?/gy,i=0;
  re.lastIndex=0;
  while(re.lastIndex<t.length){
    m=re.exec(t);if(!m)return null;
    var k=m[1],sz=m[2],size;
    if(k==='a'||k==='c'){size=1;if(sz)return null}
    else if(k==='f'){size=sz===undefined||sz==='D'?8:sz==='F'?4:+sz;if(size!==4&&size!==8)return null}
    else{size=sz===undefined?4:sz==='C'?1:sz==='S'?2:sz==='I'?4:sz==='L'?8:+sz;if([1,2,4,8].indexOf(size)<0)return null}
    var w={a:3,c:3,d:{1:4,2:6,4:11,8:20},u:{1:3,2:5,4:10,8:20},o:{1:3,2:6,4:11,8:22},x:{1:2,2:4,4:8,8:16},f:{4:15,8:24}}[k];
    R.push({k:k,size:size,w:typeof w==='number'?w:w[size],z:!!m[3]});
  }
  return R;
}
function intAt(b,o,size,signed){var v=0n;for(var i=size-1;i>=0;i--)v=v<<8n|BigInt(b[o+i]||0);if(signed&&v>=1n<<BigInt(8*size-1))v-=1n<<BigInt(8*size);return v}
function odField(s,b,o){
  var c=b[o];
  switch(s.k){
    case 'c':return CNAME[c]!==undefined?CNAME[c]:c>=32&&c<127?String.fromCharCode(c):c.toString(8).padStart(3,'0');
    case 'a':c&=127;return c<=32?ANAME[c]:c===127?'del':String.fromCharCode(c);
    case 'd':return intAt(b,o,s.size,true).toString();
    case 'u':return intAt(b,o,s.size,false).toString();
    case 'o':return intAt(b,o,s.size,false).toString(8).padStart(s.w,'0');
    case 'x':return intAt(b,o,s.size,false).toString(16).padStart(s.w,'0');
    case 'f':var dv=new DataView(new Uint8Array(b.slice(o,o+s.size).concat(new Array(Math.max(0,o+s.size-b.length)).fill(0))).buffer);return fShort(s.size===4?dv.getFloat32(0,true):dv.getFloat64(0,true),s.size===4);
  }
}
core('od',function(W){
  var specs=[],addr='o',skip=0,count=null,width=16,verbose=false,bad=false;
  var g=gopts('od',W,'A:j:N:t:vw:abcdfhilosxBDeFHILOSX',['address-radix=','skip-bytes=','read-bytes=','format=','output-duplicates','width=','strings=','traditional','endian='],'AjNtw',function(k,v){
    var add=function(t){var s=odSpec(t);if(!s){var bc=(/[^acdfoux0-9CSILFDz]/.exec(t)||[''])[0];err(bc?'od: invalid character '+qf(bc)+' in type string '+q(t):'od: invalid type string '+q(t));st(1);bad=true;return false}specs=specs.concat(s);return true};
    if(k==='A'||k==='address-radix'){if(!/^[doxn]$/.test(v)){err('od: invalid output address radix '+q(v)+'; it must be one character from [doxn]');st(1);bad=true;return false}addr=v;return true}
    if(k==='j'||k==='skip-bytes'){skip=num(v);return !isNaN(skip)||(err('od: invalid skip-bytes argument '+q(v)),st(1),bad=true,false)}
    if(k==='N'||k==='read-bytes'){count=num(v);return !isNaN(count)||(err('od: invalid read-bytes argument '+q(v)),st(1),bad=true,false)}
    if(k==='t'||k==='format')return add(v);
    if(k==='v'||k==='output-duplicates'){verbose=true;return true}
    if(k==='w'||k==='width'){width=v===undefined||v===''?32:+v;return true}
    var short={a:'a',b:'o1',c:'c',d:'u2',f:'fF',i:'dI',l:'dL',o:'o2',s:'d2',x:'x2',h:'x2',B:'o2',D:'u4',e:'fD',F:'fD',H:'x4',I:'dL',L:'dL',O:'o4',S:'d2',X:'x4'}[k];
    return short?add(short):true;
  });
  if(!g||bad)return;
  function num(v){var m=/^(0x[0-9a-f]+|0[0-7]*|[1-9]\d*)([bkKmMgG]|kB|MB|KiB|MiB)?$/i.exec(v);if(!m)return NaN;var n=parseInt(m[1],/^0x/i.test(m[1])?16:/^0./.test(m[1])?8:10);var mul={b:512,k:1024,K:1024,m:1048576,M:1048576,g:1073741824,G:1073741824,kB:1000,MB:1e6,KiB:1024,MiB:1048576}[m[2]]||1;return n*mul}
  if(!specs.length)specs=odSpec('o2');
  var lcm=specs.reduce(function(m,s){return Math.max(m,s.size)},1);
  if(width%lcm){err('od: warning: invalid width '+width+'; using '+lcm+' instead');width=lcm}
  var all=[],total=0;
  readBytes('od',g.ops,function(b){for(var i=0;i<b.length;i++)all.push(b[i])},function(bad2){
    if(bad2&&!all.length)return;
    if(skip>all.length){err('od: cannot skip past end of combined input');P.status(1);return}
    var data=all.slice(skip,count===null?undefined:skip+count);
    var wpb=0;specs.forEach(function(s){var f=width/s.size;wpb=Math.max(wpb,(s.w+1)*f)});
    specs.forEach(function(s){s.pad=wpb-s.w*(width/s.size)});
    var aw=addr==='x'?6:7;
    function A(n){return addr==='n'?'':addr==='o'?n.toString(8).padStart(aw,'0'):addr==='d'?String(n).padStart(aw,'0'):n.toString(16).padStart(aw,'0')}
    var R=[],prev=null,starred=false;
    for(var off=0;off<data.length;off+=width){
      var blk=data.slice(off,off+width),key=blk.join(',');
      if(!verbose&&blk.length===width&&key===prev){if(!starred){R.push('*');starred=true}continue}
      prev=blk.length===width?key:null;starred=false;
      specs.forEach(function(s,si){
        var fields=width/s.size,have=Math.ceil(blk.length/s.size),line=si===0?A(skip+off):' '.repeat(addr==='n'?0:aw),pr=s.pad;
        for(var i=fields;i>fields-have;i--){var np=Math.floor(s.pad*(i-1)/fields),aw2=pr-np+s.w;line+=odField(s,blk,(fields-i)*s.size).padStart(aw2);pr=np}
        if(s.z){line+=' '.repeat((fields-have)*s.w+pr)+'  >'+blk.map(function(c){return c>=32&&c<127?String.fromCharCode(c):'.'}).join('')+'<'}
        R.push(line);
      });
    }
    if(addr!=='n')R.push(A(skip+data.length));
    P.say(R);
  });
});
function hexName(x){return x.replace(/[^A-Za-z0-9]/g,'_').replace(/^(\d)/,'__$1')}
cmd('xxd',function(a,raw,w){
  var W=w.slice(1),cols=null,grp=null,len=null,seek=0,up=false,mode='',rev=false,little=false,cap=false,name=null,ops=[],off=0;
  for(var i=0;i<W.length;i++){
    var x=W[i],m=/^-([a-zA-Z]+)(.*)$/.exec(x);
    if(x==='-v'||x==='-version'||x==='--version'){P.typeLine('xxd 2025-02-26 by Juergen Weigert et al.');return}
    if(!m||x==='-'){ops.push(x);continue}
    var o=m[1],rest=m[2],val=function(){return rest!==''?rest:W[++i]};
    if(/^c(ols)?$/.test(o)){var cm=/^\s*([+-]?)(0x[0-9a-f]+|0[0-7]*|[1-9]\d*)?/i.exec(val()||'');cols=cm[2]?(cm[1]==='-'?-1:1)*parseInt(cm[2],/^0x/i.test(cm[2])?16:/^0./.test(cm[2])?8:10):0}else if(/^g(roupsize)?$/.test(o)){grp=+val()}else if(/^l(en)?$/.test(o)){len=+val()}
    else if(/^s(eek)?$/.test(o)){var sv=val();seek=parseInt(sv.replace(/^\+/,''),/^\+?0x/i.test(sv)?16:10)}
    else if(o==='o'){off=parseInt(val(),10)||0}
    else if(o==='u')up=true;else if(o==='p'||o==='ps'||o==='postscript'||o==='plain')mode='p';else if(o==='i'||o==='include')mode='i';
    else if(o==='b'||o==='bits')mode='b';else if(o==='e')little=true;else if(o==='r'||o==='revert')rev=true;else if(o==='C'||o==='capitalize')cap=true;
    else if(o==='n'||o==='name')name=val();else if(o==='a'||o==='autoskip'||o==='d'||o==='E'||o==='R')continue;
    else if(o==='h'||o==='help'){['Usage:','       xxd [options] [infile [outfile]]','    or','       xxd -r [-s [-]offset] [-c cols] [-ps] [infile [outfile]]'].forEach(function(l){err(l)});st(1);return}
    else{err('xxd: unknown option: '+x);st(1);return}
  }
  if(cols!==null&&(cols<0||cols>256&&mode!=='p'&&mode!=='i')){err('xxd: invalid number of columns (max. 256).');st(1);return} /* xxd.c: -c is strtol's, base 0; a dump's rows are at most COLS, 256 */
  var inp=ops[0]&&ops[0]!=='-'?ops[0]:null,outf=ops[1]||null;
  if(inp){var n=P.unread(P.find(inp));if(!n||n.prot||n.type==='d'){err('xxd: '+inp+': '+(n&&n.type==='d'?'Is a directory':D.why(n)));st(2);return}}
  readBytes('xxd',inp?[inp]:[],function(b){
    var R=[],H=function(v){var s=v.toString(16).padStart(2,'0');return up?s.toUpperCase():s};
    if(rev){ /* hex back to bytes: -p takes any hex digits; the dump form, what follows each address */
      var t=bytesTo(b),out=[];
      if(mode==='p'){(t.match(/[0-9a-fA-F]{2}/g)||[]).forEach(function(h){out.push(parseInt(h,16))})}
      else t.split('\n').forEach(function(l){var m=/^([0-9a-fA-F]+):\s*(.*)$/.exec(l);if(!m)return;var at=parseInt(m[1],16)+seek;var hx=m[2].split(/  /)[0].replace(/\s/g,'');while(out.length<at)out.push(0);for(var k=0;k+1<hx.length;k+=2)out[at+k/2]=parseInt(hx.substr(k,2),16)});
      var u=new Uint8Array(out);
      if(outf){P.writeFile(outf,P.lines(utf(u)));return}
      var L=P.lines(utf(u));if(L.length)P.say(L);return;
    }
    var data=Array.from(b.slice(seek,len===null?undefined:seek+len));
    if(mode==='p'){var c=cols===0?Infinity:cols||30,s='';for(var k=0;k<data.length;k++){s+=H(data[k]);if((k+1)%c===0){R.push(s);s=''}}if(s)R.push(s);}
    else if(mode==='i'){
      var c2=cols||12,nm=name!==null?name:inp?hexName(inp):null;if(nm&&cap)nm=nm.toUpperCase();
      if(nm)R.push('unsigned char '+nm+'[] = {');
      for(var k2=0;k2<data.length;k2+=c2)R.push('  '+data.slice(k2,k2+c2).map(function(v){return '0x'+H(v)}).join(', ')+(k2+c2<data.length?',':''));
      if(nm){R.push('};');R.push('unsigned int '+nm+(cap?'_LEN':'_len')+' = '+data.length+';')}
    }else{
      var bits=mode==='b',c3=cols||(bits?6:16),g3=grp===null?(bits?1:little?4:2):grp;if(g3===0)g3=c3;
      var per=bits?8:2,hw=c3*per+(g3?Math.ceil(c3/g3):0);
      for(var o3=0;o3<data.length;o3+=c3){
        var row=data.slice(o3,o3+c3),hx='';
        for(var j=0;j<row.length;j+=g3){
          var grpB=row.slice(j,j+g3);if(little)grpB=grpB.slice().reverse();
          var s3=grpB.map(function(v){return bits?v.toString(2).padStart(8,'0'):H(v)}).join('');
          if(little&&grpB.length<g3)s3=' '.repeat((g3-grpB.length)*per)+s3;
          hx+=s3+' ';
        }
        R.push((o3+seek+off).toString(16).padStart(8,'0')+': '+hx.padEnd(hw)+' '+row.map(function(v){return v>=32&&v<127?String.fromCharCode(v):'.'}).join(''));
      }
    }
    if(outf){P.writeFile(outf,R);return}
    if(R.length)P.say(R);
  });
});
function hexdumpRun(me,W,canon){
  var g=gopts(me,W,'bcCdoxe:f:n:s:vL',['one-byte-octal','one-byte-char','canonical','two-bytes-decimal','two-bytes-octal','two-bytes-hex','format=','format-file=','length=','skip=','no-squeezing','color=','help','version'],'efns');
  if(!g)return;
  if(g.o.version||g.o.V){P.typeLine('hexdump from util-linux 2.41.5');return}
  var modes=[];['b','c','C','d','o','x'].forEach(function(k){if(g.o[k])modes.push(k)});
  ['one-byte-octal','one-byte-char','canonical','two-bytes-decimal','two-bytes-octal','two-bytes-hex'].forEach(function(k,i){if(g.o[k])modes.push('bcCdox'.charAt(i))});
  if(canon)modes.unshift('C');
  var plain=!modes.length;if(plain)modes=['default'];
  var len=g.v.n!==undefined?+g.v.n:g.v.length!==undefined?+g.v.length:null,skip=g.v.s!==undefined?+g.v.s:g.v.skip!==undefined?+g.v.skip:0,verbose=g.o.v||g.o['no-squeezing'];
  var all=[];
  readBytes(me,g.ops,function(b){for(var i=0;i<b.length;i++)all.push(b[i])},function(bad){
    if(bad&&!all.length)return;
    var data=all.slice(skip,len===null?undefined:skip+len),R=[],prev=null,starred=false,cw=modes.indexOf('C')>=0?8:7;
    function hc(c){return c===0?' \\0':c===7?' \\a':c===8?' \\b':c===12?' \\f':c===10?' \\n':c===13?' \\r':c===9?' \\t':c===11?' \\v':c>=32&&c<127?'   '+String.fromCharCode(c):' '+c.toString(8).padStart(3,'0')}
    for(var off=0;off<data.length;off+=16){
      var blk=data.slice(off,off+16),key=blk.join(',');
      if(!verbose&&blk.length===16&&key===prev){if(!starred){R.push('*');starred=true}continue}
      prev=key;starred=false;
      var at=skip+off;
      modes.forEach(function(m){
        var l,i;
        if(m==='C'){l=at.toString(16).padStart(8,'0')+' ';for(i=0;i<16;i++){if(i===8)l+=' ';l+=i<blk.length?' '+blk[i].toString(16).padStart(2,'0'):'   '}
          l+='  |'+blk.map(function(c){return c>=32&&c<127?String.fromCharCode(c):'.'}).join('')+'|';R.push(l);return}
        l=at.toString(16).padStart(7,'0');
        if(m==='b'||m==='c'){for(i=0;i<16;i++)l+=i<blk.length?(m==='b'?' '+blk[i].toString(8).padStart(3,'0'):hc(blk[i])):'    ';R.push(l);return}
        for(i=0;i<16;i+=2){
          if(i>=blk.length){l+=m==='default'?'     ':'        ';continue}
          var v=blk[i]|(blk[i+1]||0)<<8;
          l+=m==='default'?' '+v.toString(16).padStart(4,'0'):m==='x'?'    '+v.toString(16).padStart(4,'0'):m==='d'?'   '+String(v).padStart(5,'0'):'  '+v.toString(8).padStart(6,'0');
        }
        R.push(l);
      });
    }
    if(data.length||skip)R.push((skip+data.length).toString(16).padStart(cw,'0'));
    if(R.length)P.say(R);
  });
}
cmd('hexdump',function(a,raw,w){hexdumpRun('hexdump',w.slice(1),false)});
cmd('hd',function(a,raw,w){hexdumpRun('hd',w.slice(1),true)});

/* ---------- column, colrm, look ---------- */
function vw(s){return Array.from(s).length}
cmd('column',function(a,raw,w){
  var W=w.slice(1);
  if(utilVersion('column','util-linux 2.41.5',W))return;
  var g=gopts('column',W,'c:d:e:H:i:JlLN:o:O:p:r:R:s:S:tT:W:xn',['columns=','table','separator=','output-separator=','table-columns=','table-right=','fillrows','table-noheadings','keep-empty-lines','table-hide=','json','table-name=','tree=','tree-id=','tree-parent=','table-wrap=','table-truncate=','table-order=','table-noextreme=','table-header-repeat','table-columns-limit=','table-empty-lines','use-spaces=','help','version'],'cdeHiNoOprRsSTW',
    null,function(t){P.tryHelp('column',t,1);return null});
  if(!g)return;
  function v(s,l){return g.v[l]!==undefined?g.v[l]:g.v[s]}
  var width=v('c','columns')!==undefined?+v('c','columns'):P.piped()?80:Math.max(80,P.columns());
  var table=g.o.t||g.o.table,seps=v('s','separator'),osep=v('o','output-separator'),names=v('N','table-columns'),right=v('R','table-right');
  readText('column',g.ops,function(L){
    var lines=L.filter(function(l){return l!==''});
    if(table){
      var sre=seps===undefined?null:new RegExp('['+seps.replace(/[\\\]^-]/g,'\\$&')+']'),rows=lines.map(function(l){return sre?l.split(sre):l.trim().split(/\s+/)});
      if(names!==undefined)rows.unshift(names.split(','));
      var nc=rows.reduce(function(m,r){return Math.max(m,r.length)},0),wd=[],sep=osep===undefined?'  ':osep;
      var rset=(right||'').split(',').map(function(x){return names!==undefined&&isNaN(+x)?names.split(',').indexOf(x)+1:+x});
      for(var c=0;c<nc;c++)wd[c]=rows.reduce(function(m,r){return Math.max(m,vw(r[c]||''))},0);
      var R=rows.map(function(r){var s='';for(var c=0;c<nc;c++){var x=r[c]||'',pad=' '.repeat(wd[c]-vw(x));s+=rset.indexOf(c+1)>=0?pad+x:c===nc-1?x:x+pad;if(c<nc-1)s+=sep}return s});
      if(R.length)P.say(R);return;
    }
    if(!lines.length)return;
    var max=lines.reduce(function(m,l){return Math.max(m,vw(l))},0);
    max=(max+8)&~7;
    if(max>width){P.say(lines);return}
    var ncol=Math.floor(width/max)||1,nrow=Math.ceil(lines.length/ncol),R2=[];
    if(g.o.x||g.o.fillrows){
      var s='',chc=0,endc=max,col=0;
      for(var i=0;i<lines.length;i++){s+=lines[i];chc+=vw(lines[i]);
        if(++col===ncol||i===lines.length-1){R2.push(s);s='';chc=0;endc=max;col=0;continue}
        var cnt;while((cnt=(chc+8)&~7)<=endc){s+='\t';chc=cnt}endc+=max}
    }else for(var r=0;r<nrow;r++){
      var s2='',ch=0,end=max;
      for(var b=r,cc=0;cc<ncol;cc++){s2+=lines[b];ch+=vw(lines[b]);if((b+=nrow)>=lines.length)break;var cn;while((cn=(ch+8)&~7)<=end){s2+='\t';ch=cn}end+=max}
      R2.push(s2);
    }
    P.say(R2);
  });
});
cmd('colrm',function(a,raw,w){
  var W=w.slice(1);
  if(utilVersion('colrm','util-linux 2.41.5',W))return;
  var s=W[0]!==undefined?parseInt(W[0],10):0,e=W[1]!==undefined?parseInt(W[1],10):Infinity;
  if(W[0]!==undefined&&!(s>0)||W[1]!==undefined&&!(e>0)){err('colrm: failed to parse column: '+qf(W[!(s>0)?0:1]));st(1);return}
  P.input([],function(L){
    if(W[0]===undefined){if(L.length)P.say(L);return}
    var R=L.map(function(l){var o='',col=0;Array.from(l).forEach(function(c){var nc=c==='\t'?(col+8)&~7:c==='\b'?Math.max(0,col-1):col+1;if(c==='\t'){
        for(var k=col+1;k<=nc;k++)if(k<s||k>e)o+=' ';col=nc;return}
      if(nc<s||nc>e)o+=c;col=nc});return o});
    R.open=L.open;P.say(R);
  });
});
cmd('look',function(a,raw,w){
  var W=w.slice(1);
  if(utilVersion('look','util-linux 2.41.5',W))return;
  var g=gopts('look',W,'adft:hV',['alternative','alphanum','ignore-case','terminate=','help','version'],'t',null,function(t){P.tryHelp('look',t,2);return null});
  if(!g)return;
  if(!g.ops.length){P.tryHelp('look','bad usage',2);return}
  var str=g.ops[0],file=g.ops[1],dict=g.o.d||g.o.alphanum,fold=g.o.f||g.o['ignore-case'];
  if(!file){file=g.o.a||g.o.alternative?'/usr/share/dict/web2':'/usr/share/dict/words';dict=fold=true}
  var term=g.v.t!==undefined?g.v.t:g.v.terminate;if(term!==undefined){var k=str.indexOf(term.charAt(0));if(k>=0)str=str.slice(0,k+1)}
  var n=P.unread(P.find(file));if(!n||n.prot||n.type==='d'){err('look: '+file+': '+(n&&n.type==='d'?'Is a directory':D.why(n)));st(2);return}
  if(n.later){P.queue(function(){return P.load(n.later).then(function(ok){if(ok)delete n.later})});P.queue(go);return} /* the word list's text, not yet loaded when the file was not named */
  go();
  function go(){
  function norm(s){if(dict)s=s.replace(/[^A-Za-z0-9 \t]/g,'');return fold?s.toLowerCase():s}
  var L=P.text(n),key=norm(str),lo=0,hi=L.length;
  function cmp(l){var x=norm(l).slice(0,key.length);return x<key?-1:x>key?1:0}
  while(lo<hi){var mid=(lo+hi)>>1;if(cmp(L[mid])<0)lo=mid+1;else hi=mid}
  var R=[];while(lo<L.length&&cmp(L[lo])===0)R.push(L[lo++]);
  if(R.length)P.say(R);else st(1);
  }
});

/* ---------- split, csplit ---------- */
function sizeArg(v){var m=/^(\d+)(b|KB|K|KiB|k|MB|M|MiB|m|GB|G|GiB|g|kB)?$/.exec(v);if(!m)return NaN;return +m[1]*({b:512,K:1024,k:1024,KiB:1024,KB:1000,kB:1000,M:1048576,m:1048576,MiB:1048576,MB:1e6,G:1073741824,g:1073741824,GiB:1073741824,GB:1e9}[m[2]]||1)}
core('split',function(W){
  var g=gopts('split',W,'a:b:C:del:n:t:uxe',['suffix-length=','additional-suffix=','bytes=','line-bytes=','numeric-suffixes::','hex-suffixes::','elide-empty-files','filter=','lines=','number=','separator=','unbuffered','verbose'],'abClnt');
  if(!g)return;
  function v(s,l){return g.v[l]!==undefined?g.v[l]:g.v[s]}
  var by='l',size=1000,parts=null,sl=v('a','suffix-length'),add=g.v['additional-suffix']||'',hex=g.o.x||g.o['hex-suffixes'],dig=g.o.d||g.o['numeric-suffixes']||hex;
  if(v('l','lines')!==undefined){size=+v('l','lines');if(!(size>0)){err('split: invalid number of lines: '+q(v('l','lines')));st(1);return}}
  if(v('b','bytes')!==undefined){by='b';size=sizeArg(v('b','bytes'));if(!(size>0)){err('split: invalid number of bytes: '+q(v('b','bytes')));st(1);return}}
  if(v('C','line-bytes')!==undefined){by='C';size=sizeArg(v('C','line-bytes'));if(!(size>0)){err('split: invalid number of bytes: '+q(v('C','line-bytes')));st(1);return}}
  if(v('n','number')!==undefined){var nv=v('n','number'),m=/^(?:(l|r)\/)?(?:(\d+)\/)?(\d+)$/.exec(nv);if(!m||!(+m[3]>0)){err('split: invalid number of chunks: '+q(nv));st(1);return}by=m[1]==='l'?'nl':m[1]==='r'?'nr':'n';parts=+m[3]}
  if(g.ops.length>2){P.tryHelp('split','extra operand '+q(g.ops[2]),1);return}
  var prefix=g.ops[1]!==undefined?g.ops[1]:'x',src=g.ops[0]!==undefined?g.ops[0]:'-';
  var fixed=sl!==undefined,width=fixed?+sl:2,base=hex?16:dig?10:26,al=hex?'0123456789abcdef':dig?'0123456789':'abcdefghijklmnopqrstuvwxyz';
  function name(i){
    var w=width,pre='';
    if(!fixed&&by!=='n'&&by!=='nl'&&by!=='nr'){var k=0;for(;;){var cap=(base-1)*Math.pow(base,w-1);if(i<cap)break;i-=cap;pre+=al.charAt(base-1);w++;k++}
      var s='';for(var j=0;j<w;j++){s=al.charAt(i%base)+s;i=Math.floor(i/base)}if(pre){s=al.charAt(base-1).repeat(0)+s}return prefix+pre+s+add}
    if(i>=Math.pow(base,w))return null;
    var t='';for(var j2=0;j2<w;j2++){t=al.charAt(i%base)+t;i=Math.floor(i/base)}return prefix+t+add;
  }
  if(!fixed&&parts&&Math.pow(base,width)<parts){while(Math.pow(base,width)<parts)width++}
  readBytes('split',[src],function(b){
    var chunks=[],i,s;
    if(by==='l'||by==='C'||by==='nl'){
      var L=[],st0=0;for(i=0;i<b.length;i++)if(b[i]===10){L.push(b.subarray(st0,i+1));st0=i+1}if(st0<b.length)L.push(b.subarray(st0));
      if(by==='l')for(i=0;i<L.length;i+=size)chunks.push(concat(L.slice(i,i+size)));
      else if(by==='C'){var cur=[],n=0;L.forEach(function(x){if(n+x.length>size&&n){chunks.push(concat(cur));cur=[];n=0}while(x.length>size){chunks.push(x.subarray(0,size));x=x.subarray(size)}cur.push(x);n+=x.length});if(cur.length)chunks.push(concat(cur))}
      else{var per=Math.floor(b.length/parts),k=0,acc=[],pos=0;for(var c=0;c<parts;c++){var end=c===parts-1?b.length:(c+1)*per;acc=[];while(k<L.length&&pos<end){acc.push(L[k]);pos+=L[k].length;k++}chunks.push(concat(acc))}}
    }else if(by==='b'){for(i=0;i<b.length;i+=size)chunks.push(b.subarray(i,i+size))}
    else{var per2=Math.floor(b.length/parts),rem=b.length%parts,at2=0;for(i=0;i<parts;i++){var sz2=per2+(i<rem?1:0);chunks.push(b.subarray(at2,at2+sz2));at2+=sz2}}
    for(i=0;i<chunks.length;i++){
      if((g.o.e||g.o['elide-empty-files'])&&!chunks[i].length)continue;
      var nm=name(i);if(nm===null){err('split: output file suffixes exhausted');P.status(1);return}
      if(g.o.verbose)P.typeLine('creating file '+qa(nm));
      if(!writeBytes(nm,chunks[i])){err('split: '+nm+': '+D.gwhy(nm));P.status(1);return}
    }
  });
});
core('csplit',function(W){
  var g=gopts('csplit',W,'b:f:kn:szq',['suffix-format=','prefix=','keep-files','suppress-matched','digits=','quiet','silent','elide-empty-files'],'bfn');
  if(!g)return;
  if(g.ops.length<2){P.tryHelp('csplit',g.ops.length?'missing operand after '+q(g.ops[0]):'missing operand',1);return}
  var prefix=g.v.prefix!==undefined?g.v.prefix:g.v.f!==undefined?g.v.f:'xx',digits=+(g.v.digits!==undefined?g.v.digits:g.v.n!==undefined?g.v.n:2),quiet=g.o.s||g.o.q||g.o.quiet||g.o.silent,keep=g.o.k||g.o['keep-files'],elide=g.o.z||g.o['elide-empty-files'];
  var sfmt=g.v['suffix-format']!==undefined?g.v['suffix-format']:g.v.b;
  function fname(i){if(sfmt!==undefined){return prefix+sfmt.replace(/%(0?)(\d*)[du]/,function(z,zero,wd){return String(i).padStart(+wd||0,zero?'0':' ')})}return prefix+String(i).padStart(digits,'0')}
  readText('csplit',[g.ops[0]],function(L){
    var pats=g.ops.slice(1),cur=0,n=0,made=[],moved=false;
    function emit(end){var part=L.slice(cur,end);if(end>=L.length)part.open=L.open;var bytes=D.bytesOf(part).length;
      if(elide&&!bytes){cur=end;return}var nm=fname(n++);P.writeFile(nm,part);made.push(nm);if(!quiet)P.typeLine(String(bytes));cur=end}
    function fail(msg){err('csplit: '+msg);if(!keep)made.forEach(function(f){P.unlink(P.norm(f))});P.status(1)}
    for(var i=0;i<pats.length;i++){
      var p=pats[i],m,rep=1;
      var nx=pats[i+1],rm=nx&&/^\{(\*|\d+)\}$/.exec(nx);if(rm){rep=rm[1]==='*'?Infinity:+rm[1]+1;i++}
      var pm=/^([\/%])(.*)\1([+-]\d+)?$/.exec(p),re=null;
      if(pm)try{re=new RegExp(P.bre?P.bre(pm[2]):pm[2])}catch(e){fail(q(p)+': invalid regular expression');return}
      for(var r=0;r<rep;r++){
        if((m=pm)){
          var off=+(m[3]||0),found=-1,from=moved?cur+1:cur;
          for(var k=from;k<L.length;k++)if(re.test(L[k])){found=k;break}
          if(found<0){if(rep===Infinity&&r>0)break;err('csplit: '+q(p)+': match not found');emit(L.length);if(!keep)made.forEach(function(f){P.unlink(P.norm(f))});P.status(1);return}
          var at=found+off;if(at<cur||at>L.length){fail(q(p)+': line number out of range');return}
          if(m[1]==='/')emit(at);else cur=at;moved=true;
        }else if(/^\d+$/.test(p)){
          var ln=+p*(r+1)-1+(r?0:0);if(+p===0){fail('0: line number must be greater than zero');return}
          if(ln>L.length||ln<cur){fail(q(p)+': line number out of range'+(rep>1?' on repetition '+r:''));return}
          emit(ln);moved=true;
        }else{fail(q(p)+': invalid pattern');return}
      }
    }
    emit(L.length);
  });
});

/* ---------- fmt: GNU's paragraph filler, which chooses the line breaks that cost least ---------- */
function fmtRun(L,opt){
  var maxW=opt.width,goal=opt.goal,R=[],tabs=false,lastLen=0,i=0;
  function EQ(n){return n*n}
  function SHORT(n){return EQ(n*10)}
  function RAG(n){return SHORT(n)/2}
  function indentOf(l){var c=0;for(var k=0;k<l.length;k++){var ch=l.charAt(k);if(ch===' ')c++;else if(ch==='\t'){tabs=true;c=(Math.floor(c/8)+1)*8}else break}return c}
  function blank(l){return !/\S/.test(l)}
  function wordsOf(l,out,atEnd){ /* the words of one line, with the space after each; atEnd: the input's last line */
    var k=0,col=0;
    while(k<l.length&&(l.charAt(k)===' '||l.charAt(k)==='\t')){col=l.charAt(k)==='\t'?(Math.floor(col/8)+1)*8:col+1;k++}
    while(k<l.length){
      var st=k;while(k<l.length&&!/\s/.test(l.charAt(k)))k++;
      var t=l.slice(st,k),w={t:t,len:vw(t)};col+=w.len;
      var f=t.charAt(0),last=t.length-1,e=last;
      w.paren=/[(\['`"]/.test(f);w.punct=/[!-\/:-@\[-`{-~]/.test(t.charAt(last));
      while(e>0&&/[)\]'"]/.test(t.charAt(e)))e--;
      w.period=/[.?!]/.test(t.charAt(e));
      var sc=col;while(k<l.length&&/\s/.test(l.charAt(k))){if(l.charAt(k)==='\t'){tabs=true;col=(Math.floor(col/8)+1)*8}else col++;k++}
      w.space=col-sc;
      var eol=k>=l.length;
      w.fin=eol&&atEnd||w.period&&(eol||w.space>1);
      if(eol||opt.uniform)w.space=w.fin?2:1;
      out.push(w);
    }
  }
  function para(words,first,other){
    var n=words.length,lim={len:maxW,best:0};lastLen=0;
    words.push(lim);
    function cost(nx,len){if(nx===n)return 0;var c=SHORT(goal-len);if(words[nx].next!==n)c+=RAG(len-words[nx].lineLen);return c}
    function base(t){var c=EQ(70);if(t>0){var p=words[t-1];if(p.period){if(p.fin)c-=EQ(50);else c+=EQ(600)}else if(p.punct)c-=EQ(40);else if(t>1&&words[t-2].fin)c+=EQ(200)/(words[t-2].len+2)}
      if(words[t].paren)c-=EQ(40);else if(words[t].fin)c+=EQ(150)/(words[t].len+2);return c}
    for(var s=n-1;s>=0;s--){
      var best=Infinity,len=(s===0?first:other)+words[s].len,w=s;
      do{
        w++;
        var wc=cost(w,len)+words[w].best;
        if(s===0&&lastLen>0)wc+=RAG(len-lastLen);
        if(wc<best){best=wc;words[s].next=w;words[s].lineLen=len}
        if(w===n)break;
        len+=words[w-1].space+words[w].len;
      }while(len<maxW);
      words[s].best=best+base(s);
    }
    var at=0,ind=first;
    while(at<n){
      var o='',oc=0,end=words[at].next;
      var sp=function(k){var tgt=oc+k;if(tabs){var tt=Math.floor(tgt/8)*8;if(oc+1<tt)while(oc<tt){o+='\t';oc=(Math.floor(oc/8)+1)*8}}while(oc<tgt){o+=' ';oc++}};
      sp(ind);
      for(var k=at;k<end;k++){o+=words[k].t;oc+=words[k].len;if(k<end-1)sp(words[k].space)}
      lastLen=oc;R.push(o);at=end;ind=other;
    }
  }
  while(i<L.length){
    var l=L[i];
    if(blank(l)){R.push(l.replace(/\s+$/,''));i++;continue}
    var first=indentOf(l),words=[];wordsOf(l,words,i===L.length-1);i++;
    var other=first;
    if(opt.split){para(words,first,first);continue}
    if(i<L.length&&!blank(L[i])){
      var ni=indentOf(L[i]);
      if(opt.crown)other=ni;else if(opt.tagged){if(ni===first){para(words,first,first);continue}other=ni}
    }
    while(i<L.length&&!blank(L[i])&&indentOf(L[i])===other&&!(opt.split)){wordsOf(L[i],words,i===L.length-1);i++}
    para(words,first,other);
  }
  return R;
}
core('fmt',function(W){
  W=W.map(function(x){return /^-\d+$/.test(x)?'-w'+x.slice(1):x});
  var g=gopts('fmt',W,'cp:stuw:g:',['crown-margin','prefix=','split-only','tagged-paragraph','uniform-spacing','width=','goal='],'pwg');if(!g)return;
  var wv=g.v.width!==undefined?g.v.width:g.v.w,gv=g.v.goal!==undefined?g.v.goal:g.v.g,width=75,goal;
  if(wv!==undefined){if(!/^\d+$/.test(wv)){err('fmt: invalid width: '+q(wv));st(1);return}width=+wv}
  if(gv!==undefined){if(!/^\d+$/.test(gv)){err('fmt: invalid width: '+q(gv));st(1);return}goal=+gv;if(wv===undefined)width=goal+10}
  else goal=Math.floor(width*(2*(100-7)+1)/200);
  if(goal>width){err('fmt: invalid width: '+q(String(goal)));st(1);return}
  readText('fmt',g.ops,function(L){var R=fmtRun(L,{width:width,goal:goal,crown:g.o.c||g.o['crown-margin'],tagged:g.o.t||g.o['tagged-paragraph'],split:g.o.s||g.o['split-only'],uniform:g.o.u||g.o['uniform-spacing']});if(R.length)P.say(R)});
});

/* ---------- pr ---------- */
core('pr',function(W){
  var cols=1,nOpt=null,sOpt=null,ws=W.filter(function(x){var m=/^-(\d+)$/.exec(x);if(m){cols=+m[1];return false}if((m=/^-n(.*)$/.exec(x))){nOpt=m[1];return false}if((m=/^-s(.*)$/.exec(x))){sOpt=m[1]||'\t';return false}return true}); /* -n and -s take what follows them in the same word, if anything */
  var g=gopts('pr',ws,'adFfh:l:mo:rtTw:W:N:J',['across','double-space','form-feed','header=','length=','merge','indent=','no-file-warnings','separator=','omit-header','omit-pagination','width=','page-width=','number-lines=','first-line-number=','join-lines','columns='],'hlosWwN');
  if(!g)return;
  if(g.v.columns!==undefined)cols=+g.v.columns;
  var len=+(g.v.l!==undefined?g.v.l:g.v.length!==undefined?g.v.length:66),width=+(g.v.w!==undefined?g.v.w:g.v.width!==undefined?g.v.width:72),off=+(g.v.o!==undefined?g.v.o:g.v.indent||0);
  var omit=g.o.t||g.o['omit-header']||g.o.T||g.o['omit-pagination'],dbl=g.o.d||g.o['double-space'],across=g.o.a||g.o.across,hdr=g.v.h!==undefined?g.v.h:g.v.header;
  var sep=sOpt!==null?sOpt:g.v.separator,num=nOpt!==null||g.v['number-lines']!==undefined,nsep='\t',ndig=5,first=+(g.v.N||g.v['first-line-number']||1);
  var nv=nOpt!==null?nOpt:g.v['number-lines'];if(nv!==undefined&&nv!==''){var nm=/^(\D?)(\d*)$/.exec(nv);if(nm){if(nm[1])nsep=nm[1];if(nm[2])ndig=+nm[2]}}
  if(len<=10)omit=true;
  var body=omit?len:len-10;
  var ops=g.ops.length?g.ops:['-'];
  ops.forEach(function(x){
    var when=P.now(),label=x==='-'?'':x;
    if(x!=='-'){var n=P.find(x);if(n&&n.date)when=n.date}
    readText('pr',[x],D.oom('pr',function(L){
      if(num)L=L.map(function(l,k){return String(first+k).padStart(ndig).slice(-ndig)+nsep+l});
      if(dbl){var Dl=[];L.forEach(function(l){Dl.push(l,'')});L=Dl}
      var R=[],per=cols>1?body*cols:body,page=1;
      var cw=cols>1?Math.floor((width-(cols-1)*(sep!==undefined?sep.length:1))/cols):width;
      var stamp=when.getFullYear()+'-'+P.p2(when.getMonth()+1)+'-'+P.p2(when.getDate())+' '+P.p2(when.getHours())+':'+P.p2(when.getMinutes());
      for(var at=0;at<Math.max(L.length,1);at+=per){
        var chunk=L.slice(at,at+per),rows=[];
        if(cols===1)rows=chunk.map(function(l){return ' '.repeat(off)+l});
        else{
          var nr=across?Math.ceil(chunk.length/cols):Math.min(body,Math.ceil(chunk.length/cols));
          for(var r=0;r<nr;r++){
            var s='',pos=0,pend=0;
            for(var c=0;c<cols;c++){
              var idx=across?r*cols+c:c*nr+r,t=chunk[idx];
              if(t===undefined)continue;
              t=t.slice(0,sep!==undefined?cw:cw-1);
              if(c>0){if(sep!==undefined)s+=sep;else{var goal2=c*(cw+1);var h=pos;while(goal2-h>1&&(Math.floor(h/8)+1)*8<=goal2){s+='\t';h=(Math.floor(h/8)+1)*8}while(h<goal2){s+=' ';h++}pos=goal2}}
              s+=t;pos+=vw(t);
            }
            rows.push(' '.repeat(off)+s);
          }
        }
        if(!omit){
          var title=hdr!==undefined?hdr:label,av=width-(stamp.length+title.length+('Page '+page).length),lh=av>>1,rh=av-lh;
          R.push('','',' '.repeat(off)+stamp+' '.repeat(Math.max(1,lh))+title+' '.repeat(Math.max(1,rh))+'Page '+page,'','');
          R=R.concat(rows);
          for(var k=rows.length;k<body;k++)R.push('');
          R.push('','','','','');
        }else R=R.concat(rows);
        page++;
        if(!L.length)break;
      }
      if(R.length)P.say(R);
    }));
  });
});

/* ---------- shuf, tsort, numfmt, factor ---------- */
core('shuf',function(W){
  var g=gopts('shuf',W,'ei:n:o:rz',['echo','input-range=','head-count=','output=','random-source=','repeat','zero-terminated'],'ino');if(!g)return;
  var range=g.v['input-range']!==undefined?g.v['input-range']:g.v.i,cnt=g.v['head-count']!==undefined?g.v['head-count']:g.v.n,outf=g.v.output!==undefined?g.v.output:g.v.o,rep=g.o.r||g.o.repeat;
  if(cnt!==undefined&&!/^\d+$/.test(cnt)){err('shuf: invalid line count: '+q(cnt));st(1);return}
  function go(items){
    var n=cnt===undefined?(rep?Infinity:items.length):+cnt,R=[];
    if(rep){if(!items.length){if(n){err('shuf: no lines to repeat');P.status(1)}return}for(var k=0;k<Math.min(n,100000);k++)R.push(items[Math.floor(Math.random()*items.length)])}
    else{var a=items.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}R=a.slice(0,n)}
    if(outf!==undefined){P.writeFile(outf,R);return}
    if(R.length)P.say(R);
  }
  if(range!==undefined){
    var m=/^(\d+)-(\d+)$/.exec(range);if(!m||+m[1]>+m[2]+1){err('shuf: invalid input range: '+q(range));st(1);return}
    if(g.ops.length){P.tryHelp('shuf','extra operand '+q(g.ops[0]),1);return}
    var it=[];for(var v=+m[1];v<=+m[2];v++)it.push(String(v));go(it);return;
  }
  if(g.o.e||g.o.echo){go(g.ops);return}
  if(g.ops.length>1){P.tryHelp('shuf','extra operand '+q(g.ops[1]),1);return}
  readText('shuf',g.ops,function(L){go(L)});
});
core('tsort',function(W){
  var g=gopts('tsort',W,'w',[],'');if(!g)return;
  if(g.ops.length>1){P.tryHelp('tsort','extra operand '+q(g.ops[1]),1);return}
  var name=g.ops[0]||'-';
  readText('tsort',g.ops,function(L){
    var tok=L.join(' ').split(/\s+/).filter(Boolean);
    if(tok.length%2){err('tsort: '+name+': input contains an odd number of tokens');P.status(1);return}
    var N=new Map();function node(s){if(!N.has(s))N.set(s,{s:s,cnt:0,succ:[]});return N.get(s)}
    for(var i=0;i<tok.length;i+=2){var a=node(tok[i]),b=node(tok[i+1]);if(tok[i]!==tok[i+1]){a.succ.unshift(b);b.cnt++}}
    var R=[],left=N.size,bad=false;
    function zeros(){return Array.from(N.values()).filter(function(x){return !x.done&&x.cnt===0}).sort(function(x,y){return x.s<y.s?-1:x.s>y.s?1:0})}
    while(left>0){
      var Q=zeros();
      while(Q.length){var x=Q.shift();if(x.done)continue;R.push(x.s);x.done=true;left--;x.succ.forEach(function(y){if(--y.cnt===0)Q.push(y)})}
      if(left>0){ /* a loop: say which, and break it */
        bad=true;
        var start=Array.from(N.values()).filter(function(x){return !x.done}).sort(function(x,y){return x.s<y.s?-1:1})[0],path=[],seen=new Map(),cur=start;
        while(!seen.has(cur)){seen.set(cur,path.length);path.push(cur);cur=cur.succ.filter(function(y){return !y.done})[0]}
        var loop=path.slice(seen.get(cur));
        if(R.length){P.say(R);R=[]}
        err('tsort: '+name+': input contains a loop:');loop.forEach(function(x){err('tsort: '+x.s)});
        var from=loop[loop.length-1];from.succ=from.succ.filter(function(y){if(y===loop[0]){y.cnt--;return false}return true});
      }
    }
    if(R.length)P.say(R);
    if(bad)P.status(1);
  });
});
var SI=['','K','M','G','T','P','E','Z','Y','R','Q'];
core('numfmt',function(W){
  var g=gopts('numfmt',W,'d:z',['debug','delimiter=','field=','format=','from=','from-unit=','grouping','header::','invalid=','padding=','round=','suffix=','to=','to-unit=','unit-separator=','zero-terminated'],'d');if(!g)return;
  var from=g.v.from||'none',to=g.v.to||'none',round=g.v.round||'from-zero',suffix=g.v.suffix||'',pad=g.v.padding!==undefined?+g.v.padding:0,fmt=g.v.format,inv=g.v.invalid||'abort';
  var fu=+(g.v['from-unit']||1),tu=+(g.v['to-unit']||1),field=g.v.field||'1',delim=g.v.delimiter!==undefined?g.v.delimiter:g.v.d;
  var scales=['none','auto','si','iec','iec-i'];
  if(scales.indexOf(from)<0){err('numfmt: invalid argument '+q(from)+' for '+q('--from'));err('Valid arguments are:');scales.forEach(function(s){err('  - '+q(s))});err("Try 'numfmt --help' for more information.");st(1);return}
  if(scales.indexOf(to)<0||to==='auto'){err('numfmt: invalid argument '+q(to)+' for '+q('--to'));err('Valid arguments are:');scales.filter(function(s){return s!=='auto'}).forEach(function(s){err('  - '+q(s))});err("Try 'numfmt --help' for more information.");st(1);return}
  function rnd(x){return round==='up'?Math.ceil(x):round==='down'?Math.floor(x):round==='towards-zero'?Math.trunc(x):round==='nearest'?Math.round(x):x<0?Math.floor(x):Math.ceil(x)}
  function parse(s){
    var m=/^(-?\d+(?:\.\d+)?)([KMGTPEZYRQk]?)(i?)(.*)$/.exec(s);
    if(!m)return {bad:'invalid number: '+q(s)};
    var v=+m[1],u=m[2].toUpperCase();
    if(m[4]&&m[4]!==suffix)return {bad:'invalid suffix in input: '+q(s)};
    if(u){
      if(from==='none')return {bad:'rejecting suffix in input: '+q(s)+' (consider using --from)'};
      var p=SI.indexOf(u),b=from==='si'?1000:from==='iec'||from==='iec-i'?1024:m[3]?1024:1000;
      if(from==='iec-i'&&!m[3])return {bad:'missing \'i\' suffix in input: '+q(s)+' (e.g. Ki/Mi/Gi)'};
      v*=Math.pow(b,p);
    }
    return {v:v*fu};
  }
  function show(v){
    v=v/tu;var s;
    if(to==='none'){s=String(rnd(v));if(s==='-0')s='0'}
    else{
      var b=to==='si'?1000:1024,p=0,x=v;
      while(Math.abs(x)>=b&&p<SI.length-1){x/=b;p++}
      if(p===0)s=String(rnd(x));
      else{
        if(Math.abs(x)<10){x=rnd(x*10)/10;if(Math.abs(x)>=10)s=null;else s=x.toFixed(1)}
        if(s===undefined||s===null){x=rnd(x);if(Math.abs(x)>=b){x/=b;p++;s=Math.abs(x)<10?(rnd(x*10)/10).toFixed(1):String(rnd(x))}else s=String(x)}
        s+=(to==='si'&&p===1?'k':SI[p])+(to==='iec-i'?'i':'');
      }
    }
    s+=suffix;
    if(fmt){var fm=/^(.*?)%(-?)(0?)(\d*)(?:\.\d+)?f(.*)$/.exec(fmt);if(fm){var w2=+fm[4]||0;s=fm[1]+(fm[2]?s.padEnd(w2):fm[3]&&to==='none'?s.padStart(w2,'0'):s.padStart(w2))+fm[5]}}
    if(pad)s=pad>0?s.padStart(pad):s.padEnd(-pad);
    return s;
  }
  var bad=false;
  function line(l){
    var parts=delim!==undefined?l.split(delim):l.match(/\s*\S+/g)||[l],fi=+field-1;
    if(fi>=parts.length)return l;
    var t=parts[fi],lead=delim===undefined?t.match(/^\s*/)[0]:'',r=parse(t.slice(lead.length));
    if(r.bad){if(inv==='ignore')return l;err('numfmt: '+r.bad);bad=true;if(inv==='abort')throw 'abort';return l}
    var o=show(r.v);parts[fi]=lead?(o.length>=t.length?' '+o:o.padStart(t.length)):o; /* a field after blanks keeps its width */
    return parts.join(delim!==undefined?delim:'');
  }
  var all=D.oom('numfmt',function(L){var R=[];try{L.forEach(function(l){R.push(line(l))})}catch(e){if(e!=='abort')throw e;if(R.length)P.say(R);st(2);return}if(R.length)P.say(R);if(bad)st(2)});
  if(g.ops.length)all(g.ops);else P.input([],all);
});
function factorize(n){ /* the prime factors of a BigInt, smallest first: trial division, then Pollard's rho with Miller-Rabin */
  var F=[];
  function mulmod(a,b,m){return a*b%m}
  function powmod(b,e,m){var r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return r}
  function prime(x){if(x<2n)return false;for(var p of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]){if(x===p)return true;if(x%p===0n)return false}
    var d=x-1n,s=0;while(!(d&1n)){d>>=1n;s++}
    for(var a of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]){var y=powmod(a,d,x);if(y===1n||y===x-1n)continue;var ok=false;for(var r=1;r<s;r++){y=y*y%x;if(y===x-1n){ok=true;break}}if(!ok)return false}
    return true}
  function gcd(a,b){while(b){var t=a%b;a=b;b=t}return a}
  function rho(x){if(x%2n===0n)return 2n;for(var c=1n;;c++){var a=2n,b=2n,d=1n;while(d===1n){a=(mulmod(a,a,x)+c)%x;b=(mulmod(b,b,x)+c)%x;b=(mulmod(b,b,x)+c)%x;d=gcd(a>b?a-b:b-a,x)}if(d!==x)return d}}
  function split(x){if(x===1n)return;if(prime(x)){F.push(x);return}var d=rho(x);split(d);split(x/d)}
  for(var p=2n;p<1000n&&p*p<=n;p+=p===2n?1n:2n)while(n%p===0n){F.push(p);n/=p}
  if(n>1n)split(n);
  return F.sort(function(a,b){return a<b?-1:a>b?1:0});
}
core('factor',function(W){
  var g=gopts('factor',W,'h',['exponents'],'');if(!g)return;
  var bad=false;
  function one(s){
    var t=s.trim().replace(/^\+/,'');
    if(!/^\d+$/.test(t)){err('factor: '+q(s)+' is not a valid positive integer');bad=true;return}
    var n=BigInt(t),F=n>1n?factorize(n):[];
    if(g.o.h||g.o.exponents){var o=[],k=0;while(k<F.length){var j=k;while(j<F.length&&F[j]===F[k])j++;o.push(F[k]+(j-k>1?'^'+(j-k):''));k=j}P.typeLine(n+':'+(o.length?' '+o.join(' '):''));return}
    P.typeLine(n+':'+(F.length?' '+F.join(' '):''));
  }
  if(g.ops.length){g.ops.forEach(one);if(bad)st(1);return}
  P.input([],function(L){L.join(' ').split(/\s+/).filter(Boolean).forEach(one);if(bad)P.status(1)});
});

/* ---------- files: truncate, realpath, mktemp, install, link, unlink, mkfifo, mknod, shred, chown, chgrp, pathchk, dd ---------- */
function modeStr(t,b){return P.modeText(b&511,t)} /* the type letter and the permission bits, without set-id ones */
function parseMode(spec,base,isDir){ /* chmod's octal or symbolic modes: the new permission bits, or null */
  if(/^[0-7]{1,4}$/.test(spec))return parseInt(spec,8)&511;
  var m=base,ok=true;
  spec.split(',').forEach(function(c){
    var x=/^([ugoa]*)([-+=])([rwxXst]*|[ugo])$/.exec(c);if(!x){ok=false;return}
    var who=x[1]||'a',mask=0;if(/[ua]/.test(who))mask|=448;if(/[ga]/.test(who))mask|=56;if(/[oa]/.test(who))mask|=7;
    var perm=0;x[3].split('').forEach(function(p){if(p==='r')perm|=292;if(p==='w')perm|=146;if(p==='x'||p==='X'&&(isDir||m&73))perm|=73});
    perm&=mask;if(!x[1]&&x[2]!=='=')perm&=~P.umask();
    if(x[2]==='+')m|=perm;else if(x[2]==='-')m&=~perm;else m=(m&~mask)|perm;
  });
  return ok?m:null;
}
function bytesOfNode(n){return D.bytesOf(P.text(n))}
core('truncate',function(W){
  var g=gopts('truncate',W,'cor:s:',['no-create','io-blocks','reference=','size='],'rs');if(!g)return;
  var sz=g.v.size!==undefined?g.v.size:g.v.s,ref=g.v.reference!==undefined?g.v.reference:g.v.r,nc=g.o.c||g.o['no-create'];
  if(sz===undefined&&ref===undefined){P.tryHelp('truncate','you must specify either '+q('--size')+' or '+q('--reference'),1);return}
  if(!g.ops.length){P.tryHelp('truncate','missing file operand',1);return}
  var op='',n=0;
  if(sz!==undefined){var m=/^([-+<>\/%]?)\s*(\d+)(.*)$/.exec(sz);n=m?sizeArg(m[2]+m[3]):NaN;if(!m||isNaN(n)){err('truncate: Invalid number: '+q(sz));st(1);return}op=m[1]}
  var refSize=null;if(ref!==undefined){var rn=P.find(ref);if(!rn){err('truncate: cannot stat '+qa(ref)+': No such file or directory');st(1);return}refSize=bytesOfNode(rn).length;if(sz===undefined)n=refSize}
  var bad=false;
  g.ops.forEach(function(x){
    var node=P.find(x,true);
    if(!node){if(nc)return;if(!P.writeFile(x,[])){err('truncate: cannot open '+qa(x)+' for writing: '+D.gwhy(x));bad=true;return}node=P.find(x,true)}
    if(node.type==='d'){err('truncate: cannot open '+qa(x)+' for writing: Is a directory');bad=true;return}
    if(!P.mayWrite(node)||node.prot){err('truncate: cannot open '+qa(x)+' for writing: Permission denied');bad=true;return}
    var b=bytesOfNode(node),cur=b.length,base=refSize!==null&&sz!==undefined?refSize:cur,want;
    want=op==='+'?base+n:op==='-'?base-n:op==='<'?Math.min(cur,n):op==='>'?Math.max(cur,n):op==='/'?Math.floor(cur/n)*n:op==='%'?Math.ceil(cur/n)*n:n;
    if(want<0)want=0;
    var o=new Uint8Array(want);o.set(b.subarray(0,Math.min(want,cur)));
    if(want!==cur)writeBytes(x,o);
  });
  if(bad)st(1);
});
function linkTarget(abs,n){ /* where a name that is a link points: a symbolic link's text, or the merged /usr's */
  if(n&&n.type==='s')return n.sym;
  if(P.has(D.links,abs))return D.links[abs];
  return null;
}
function resolve(path,mode,nosym){ /* realpath(3) over the simulated tree: {p} or {e: why}; mode: e all must exist, m none need */
  if(path==='')return {e:'No such file or directory'}; /* an empty name is no file at all, -m or not */
  var abs=P.norm(path),parts=abs.split('/').filter(Boolean),cur=[],hops=0;
  for(var i=0;i<parts.length;i++){
    var p=parts[i];
    if(p==='.')continue;
    if(p==='..'){cur.pop();continue}
    var at='/'+cur.concat([p]).join('/'),n=P.find(at,true,false,true),last=i===parts.length-1;
    if(!n&&!P.has(D.links,at)){
      if(mode==='m'||(!mode&&last)){cur.push(p);continue}
      return {e:'No such file or directory'};
    }
    var t=nosym?null:linkTarget(at,n);
    if(t!==null){if(++hops>40)return {e:'Too many levels of symbolic links'};var rest=parts.slice(i+1);parts=(t.charAt(0)==='/'?t.split('/'):cur.concat(t.split('/'))).filter(Boolean).concat(rest);if(t.charAt(0)==='/')cur=[];i=-1;
      if(t.charAt(0)!=='/'){parts=t.split('/').filter(Boolean).concat(rest);i=-1}continue}
    if(!last&&n&&n.type!=='d'&&mode!=='m')return {e:'Not a directory'};
    cur.push(p);
  }
  return {p:'/'+cur.join('/')};
}
function relTo(p,base){var A=p.split('/').filter(Boolean),B=base.split('/').filter(Boolean),i=0;while(i<A.length&&i<B.length&&A[i]===B[i])i++;var r=B.slice(i).map(function(){return '..'}).concat(A.slice(i)).join('/');return r||'.'}
core('realpath',function(W){
  var g=gopts('realpath',W,'emLPqsz',['canonicalize-existing','canonicalize-missing','logical','physical','quiet','relative-to=','relative-base=','strip','no-symlinks','zero'],'');if(!g)return;
  if(!g.ops.length){P.tryHelp('realpath','missing operand',1);return}
  var mode=g.o.e||g.o['canonicalize-existing']?'e':g.o.m||g.o['canonicalize-missing']?'m':'',nos=g.o.s||g.o.strip||g.o['no-symlinks'],bad=false,rt=g.v['relative-to'];
  if(rt!==undefined){var r0=resolve(rt,mode,nos);if(r0.e){err('realpath: '+rt+': '+r0.e);st(1);return}rt=r0.p}
  g.ops.forEach(function(x){var r=resolve(x,mode,nos);if(r.e){if(!(g.o.q||g.o.quiet))err('realpath: '+(x===''?"''":x)+': '+r.e);bad=true;return}P.typeLine(rt!==undefined?relTo(r.p,rt):r.p)});
  if(bad)st(1);
});
var RCH='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
function rnd(n){var s='';for(var i=0;i<n;i++)s+=RCH.charAt(Math.floor(Math.random()*62));return s}
core('mktemp',function(W){
  var g=gopts('mktemp',W,'dp:qtu',['directory','dry-run','quiet','suffix=','tmpdir::','tmpdir='],'p');if(!g)return;
  if(g.ops.length>1){P.tryHelp('mktemp','too many templates',1);return}
  var tpl=g.ops[0],dir=g.v.tmpdir!==undefined?g.v.tmpdir:g.v.p,suf=g.v.suffix||'',quiet=g.o.q||g.o.quiet;
  var useTmp=dir!==undefined||g.o.t||tpl===undefined||g.o.tmpdir;
  if(tpl===undefined)tpl='tmp.XXXXXXXXXX';
  if(suf&&/X$/.test(tpl)){}
  var m=/(X*)([^X]*)$/.exec(tpl);
  if(!suf&&m[2]&&g.v.suffix===undefined&&/X/.test(tpl)){var lx=tpl.lastIndexOf('X');suf=tpl.slice(lx+1);tpl=tpl.slice(0,lx+1)}
  var xs=/X*$/.exec(tpl)[0].length;
  if(xs<3){if(!quiet)err('mktemp: too few X\'s in template '+q(tpl+suf));st(1);return}
  if(useTmp){var td=dir||P.env.TMPDIR||'/tmp';if(tpl.indexOf('/')>=0&&dir===undefined&&!g.o.t){}else tpl=td.replace(/\/+$/,'')+'/'+tpl}
  var path=tpl.slice(0,tpl.length-xs)+rnd(xs)+suf,dn=P.find(P.dirOf(P.norm(path)));
  if(!g.o.u&&!g.o['dry-run']){
    if(!dn||dn.type!=='d'||!P.mayPut(dn)){if(!quiet)err('mktemp: failed to create '+(g.o.d||g.o.directory?'directory':'file')+' via template '+q(tpl+suf)+': '+(dn?'Permission denied':'No such file or directory'));st(1);return}
    if(g.o.d||g.o.directory)P.put(P.norm(path),'d',{owner:P.st.user,date:P.now(),mode:'drwx------',kids:{}});
    else{P.writeFile(path,[]);var nn=P.find(path,true);if(nn)nn.mode='-rw-------'}
  }
  P.typeLine(path);
});
core('install',function(W){
  var g=gopts('install',W,'bcCdDg:m:o:pS:st:Tv',['backup::','compare','directory','group=','mode=','owner=','preserve-timestamps','strip','strip-program=','suffix=','target-directory=','no-target-directory','verbose','preserve-context','context::'],'gmoSt');if(!g)return;
  var mode=g.v.mode!==undefined?g.v.mode:g.v.m,own=g.v.owner!==undefined?g.v.owner:g.v.o,grp=g.v.group!==undefined?g.v.group:g.v.g,v=g.o.v||g.o.verbose,td=g.v['target-directory']!==undefined?g.v['target-directory']:g.v.t;
  var bits=mode===undefined?493:parseMode(mode,493,false);if(bits===null){err('install: invalid mode '+q(mode));st(1);return}
  if(own!==undefined&&!P.colonRows('/etc/passwd').some(function(r){return r[0]===own})){err('install: invalid user '+q(own));st(1);return}
  if(grp!==undefined&&!P.colonRows('/etc/group').some(function(r){return r[0]===grp})){err('install: invalid group '+q(grp));st(1);return}
  var bad=false;
  function chown(path){if((own!==undefined&&own!==P.st.user||grp!==undefined&&!inGroup(grp))&&!P.isRoot()){err('install: cannot change ownership of '+qa(path)+': Operation not permitted');bad=true;return false}var n=P.find(path,true);if(n){if(own)n.owner=own;if(grp)n.group=grp}return true}
  if(g.o.d||g.o.directory){
    if(!g.ops.length){P.tryHelp('install','missing file operand',1);return}
    g.ops.forEach(function(d){var parts=P.norm(d).split('/').filter(Boolean),at='',rel=d.split('/').filter(Boolean),skip=parts.length-rel.length;parts.forEach(function(p,pi){at+='/'+p;var shown=d.charAt(0)==='/'?at:rel.slice(0,pi-skip+1).join('/');var n=P.find(at,true);if(n)return;var up=P.find(P.dirOf(at),true);
      if(!up||!P.mayPut(up)){if(!bad)err('install: cannot create directory '+qa(d)+': Permission denied');bad=true;return}
      P.put(at,'d',{owner:P.st.user,date:P.now(),mode:modeStr('d',bits),kids:{}});if(v)P.typeLine("install: creating directory "+qa(shown))})});
    if(bad)st(1);return;
  }
  var ops=g.ops.slice(),dest=td!==undefined?td:ops.pop();
  if(!ops.length){P.tryHelp('install',dest===undefined?'missing file operand':'missing destination file operand after '+qa(dest),1);return}
  var dn=P.find(dest);
  if(ops.length>1&&(!dn||dn.type!=='d')){err('install: target '+qa(dest)+': '+(dn?'Not a directory':'No such file or directory'));st(1);return}
  ops.forEach(function(src){
    var n=P.unread(P.find(src));
    if(!n){err('install: cannot stat '+qa(src)+': No such file or directory');bad=true;return}
    if(n.type==='d'){err('install: omitting directory '+qa(src));bad=true;return}
    if(n.prot){err('install: cannot open '+qa(src)+' for reading: Permission denied');bad=true;return}
    var to=dn&&dn.type==='d'?dest.replace(/\/+$/,'')+'/'+P.nameOf(src):dest;
    if(g.o.D){var parts=P.dirOf(P.norm(to)).split('/').filter(Boolean),at='';parts.forEach(function(p){at+='/'+p;if(!P.find(at,true))P.put(at,'d',{owner:P.st.user,date:P.now(),kids:{}})})}
    var ex=P.find(to,true);if(ex)P.unlink(P.norm(to));
    if(!P.writeFile(to,P.text(n))){err('install: cannot create regular file '+qa(to)+': '+D.gwhy(to));bad=true;return}
    var nn=P.find(to,true);nn.mode=modeStr('-',bits);if(g.o.p||g.o['preserve-timestamps'])nn.date=n.date;
    if(v)P.typeLine(qa(src)+' -> '+qa(to));
    chown(to);
  });
  if(bad)st(1);
});
function inGroup(gname){if(P.isRoot())return true;return P.colonRows('/etc/group').some(function(r){return r[0]===gname&&(r[2]===String(uidRow(P.st.user)[3])||(r[3]||'').split(',').indexOf(P.st.user)>=0)})}
function uidRow(u){return P.colonRows('/etc/passwd').filter(function(r){return r[0]===u})[0]||[u,'x','0','0']}
core('link',function(W){
  var g=gopts('link',W,'',[],'');if(!g)return;
  if(g.ops.length<2){P.tryHelp('link',g.ops.length?'missing operand after '+q(g.ops[0]):'missing operand',1);return}
  if(g.ops.length>2){P.tryHelp('link','extra operand '+q(g.ops[2]),1);return}
  var a=g.ops[0],b=g.ops[1],n=P.find(a),why=null;
  if(!n)why='No such file or directory';else if(n.type==='d')why='Operation not permitted';else if(P.find(b,true,false,true))why='File exists';
  else{var dn=P.find(P.dirOf(P.norm(b)));if(!dn)why='No such file or directory';else if(!P.mayPut(dn))why='Permission denied'}
  if(why){err('link: cannot create link '+qa(b)+' to '+qa(a)+': '+why);st(1);return}
  P.find(P.dirOf(P.norm(b))).kids[P.nameOf(P.norm(b))]=n;
});
core('unlink',function(W){
  var g=gopts('unlink',W,'',[],'');if(!g)return;
  if(!g.ops.length){P.tryHelp('unlink','missing operand',1);return}
  if(g.ops.length>1){P.tryHelp('unlink','extra operand '+q(g.ops[1]),1);return}
  var x=g.ops[0],abs=P.norm(x),n=P.find(abs,true,false,true),dn=P.find(P.dirOf(abs)),why=null;
  if(!n)why=P.shut(x)?'Permission denied':'No such file or directory';else if(n.type==='d')why='Is a directory';else if(P.isImmutable&&P.isImmutable(n))why='Operation not permitted';else if(!dn||!P.mayPut(dn))why='Permission denied';
  if(why){err('unlink: cannot unlink '+qa(x)+': '+why);st(1);return}
  P.unlink(abs);
});
function mkSpecial(me,W,fifoOnly){
  var g=gopts(me,W,'m:Z',['mode=','context::'],'m');if(!g)return;
  var mode=g.v.mode!==undefined?g.v.mode:g.v.m,bits=mode===undefined?(438&~P.umask()):parseMode(mode,438,false);
  if(bits===null){err(me+': invalid mode');st(1);return}
  if(!g.ops.length){P.tryHelp(me,'missing operand',1);return}
  var ops=g.ops,bad=false;
  if(!fifoOnly){
    var t=ops[1];
    if(t===undefined){P.tryHelp(me,'missing operand after '+q(ops[0]),1);return}
    if(t==='p'){if(ops.length>2){P.tryHelp(me,'extra operand '+q(ops[2]),1);return}ops=[ops[0]]}
    else if(/^[bcu]$/.test(t)){if(ops.length<4){P.tryHelp(me,'missing operand after '+q(ops[ops.length-1]),1);return}
      if(!P.isRoot()){err(me+': '+qa(ops[0])+': Operation not permitted');st(1);return}
      P.put(P.norm(ops[0]),'f',{owner:'root',date:P.now(),dev:true,mode:modeStr(t==='b'?'b':'c',bits),major:+ops[2],minor:+ops[3]});return}
    else{P.tryHelp(me,'invalid device type '+q(t),1);return}
  }
  ops.forEach(function(x){
    var abs=P.norm(x),dn=P.find(P.dirOf(abs));
    if(P.find(abs,true,false,true)){err(me+': '+(fifoOnly?'cannot create fifo ':'')+qa(x)+': File exists');bad=true;return}
    if(!dn){err(me+': '+(fifoOnly?'cannot create fifo ':'')+qa(x)+': No such file or directory');bad=true;return}
    if(!P.mayPut(dn)){err(me+': '+(fifoOnly?'cannot create fifo ':'')+qa(x)+': Permission denied');bad=true;return}
    P.put(abs,'f',{owner:P.st.user,date:P.now(),body:[],mode:modeStr('p',bits),fifo:true});
  });
  if(bad)st(1);
}
core('mkfifo',function(W){mkSpecial('mkfifo',W,true)});
core('mknod',function(W){mkSpecial('mknod',W,false)});
core('shred',function(W){
  var g=gopts('shred',W,'fn:s:uvxz',['force','iterations=','random-source=','size=','remove::','verbose','exact','zero'],'ns');if(!g)return;
  if(!g.ops.length){P.tryHelp('shred','missing file operand',1);return}
  var it=+(g.v.iterations!==undefined?g.v.iterations:g.v.n!==undefined?g.v.n:3),v=g.o.v||g.o.verbose,rm=g.o.u||g.o.remove!==undefined&&g.o.remove,z=g.o.z||g.o.zero,bad=false;
  g.ops.forEach(function(x){
    var n=P.find(x);
    if(!n){err('shred: '+x+': failed to open for writing: No such file or directory');bad=true;return}
    if(n.type==='d'){err('shred: '+x+': failed to open for writing: Is a directory');bad=true;return}
    if(!P.mayWrite(n)||n.prot){if(!(g.o.f||g.o.force)){err('shred: '+x+': failed to open for writing: Permission denied');bad=true;return}}
    var len=bytesOfNode(n).length,blk=len?Math.ceil(len/4096)*4096:0,total=it+(z?1:0);
    for(var i=1;i<=total;i++){if(v)err('shred: '+x+': pass '+i+'/'+total+' ('+(z&&i===total?'000000':i===Math.ceil(total/2)&&total>=3?'random':'random')+')...')}
    var o=new Uint8Array(g.o.x||g.o.exact?len:blk);if(!z)for(var k=0;k<o.length;k++)o[k]=Math.floor(Math.random()*256);
    writeBytes(x,o);
    if(rm){
      var abs=P.norm(x),nm=P.nameOf(abs);
      if(v)err('shred: '+x+': removing');
      for(var l=nm.length;l>=1;l--){var nn='0'.repeat(l);if(v)err('shred: '+x+': renamed to '+(P.dirOf(abs)==='/'?'':P.dirOf(x)==='.'&&x.indexOf('/')<0?'':P.dirOf(x)+'/')+nn)}
      P.unlink(abs);if(v)err('shred: '+x+': removed');
    }
  });
  if(bad)st(1);
});
function chOwn(me,W){
  var g=gopts(me,W,'cfhvRHLP',['changes','silent','quiet','verbose','no-dereference','dereference','from=','reference=','recursive','preserve-root','no-preserve-root'],'');if(!g)return;
  var ops=g.ops.slice(),spec=g.v.reference!==undefined?null:ops.shift();
  if(spec===undefined||!ops.length){P.tryHelp(me,spec===undefined?'missing operand':'missing operand after '+q(spec),1);return}
  var user=null,grp=null;
  if(g.v.reference!==undefined){var rn=P.find(g.v.reference);if(!rn){err(me+': failed to get attributes of '+qa(g.v.reference)+': No such file or directory');st(1);return}user=me==='chown'?rn.owner:null;grp=rn.group||rn.owner}
  else if(me==='chgrp')grp=spec;
  else{var m=/^([^:.]*)(?:[:.](.*))?$/.exec(spec);user=m[1]||null;grp=m[2]!==undefined?m[2]||(m[1]?String(uidRow(m[1])[3]):null):null;
    if(m[2]===''&&m[1]){var gr=P.colonRows('/etc/group').filter(function(r){return r[2]===uidRow(m[1])[3]})[0];grp=gr?gr[0]:null}}
  if(user!==null&&!/^\d+$/.test(user)&&!P.colonRows('/etc/passwd').some(function(r){return r[0]===user})){err(me+': invalid user: '+q(spec));st(1);return}
  if(grp!==null&&!/^\d+$/.test(grp)&&!P.colonRows('/etc/group').some(function(r){return r[0]===grp})){err(me+': invalid group: '+q(me==='chgrp'?grp:spec));st(1);return}
  if(D.ns&&g.v.reference===undefined&&(user!==null||grp!==null)){var tr=D.ns.chown(user,grp); /* in a user namespace (unshare): an owner its maps have no place for is EINVAL */
    if(tr.bad){ops.forEach(function(x){if(!P.find(x))err(me+': cannot access '+qa(x)+': No such file or directory');else err(me+': changing '+(me==='chown'?'ownership':'group')+' of '+qa(x)+': Invalid argument')});st(1);return}
    user=tr.user;grp=tr.grp}
  var bad=false,v=g.o.v||g.o.verbose,quiet=g.o.f||g.o.silent||g.o.quiet;
  function one(x,n){
    var cg=n.group||(n.owner==='root'?'root':n.owner),nu=user===null?n.owner:user,ng=grp===null?cg:grp;
    var ok=P.isRoot()||n.owner===P.st.user&&nu===n.owner&&(ng===cg||inGroup(ng));
    if(!ok){if(!quiet)err(me+': changing '+(me==='chown'&&user!==null&&user!==n.owner?'ownership':'group')+' of '+qa(x)+': Operation not permitted');bad=true;return}
    if(P.isImmutable&&P.isImmutable(n)&&(nu!==n.owner||ng!==cg)){if(!quiet)err(me+': changing '+(me==='chown'?'ownership':'group')+' of '+qa(x)+': Operation not permitted');bad=true;return}
    var was=me==='chown'?n.owner+(grp!==null?':'+cg:''):cg,now=me==='chown'?nu+(grp!==null?':'+ng:''):ng,changed=nu!==n.owner||ng!==cg,what=me==='chown'?'ownership':'group';
    n.owner=nu;n.group=ng;
    if(v||(g.o.c||g.o.changes)&&changed)P.typeLine(changed?'changed '+what+' of '+qa(x)+' from '+was+' to '+now:what+' of '+qa(x)+' retained as '+now);
    if((g.o.R||g.o.recursive)&&n.type==='d')Object.keys(n.kids).sort().forEach(function(k){one(x.replace(/\/$/,'')+'/'+k,n.kids[k])});
  }
  ops.forEach(function(x){var n=P.find(x);if(!n){if(!quiet)err(me+': cannot access '+qa(x)+': '+(P.shut(x)?'Permission denied':'No such file or directory'));bad=true;return}one(x,n)});
  if(bad)st(1);
}
core('chown',function(W){chOwn('chown',W)});
core('chgrp',function(W){chOwn('chgrp',W)});
core('pathchk',function(W){
  var g=gopts('pathchk',W,'pP',['portability'],'');if(!g)return;
  if(!g.ops.length){P.tryHelp('pathchk','missing operand',1);return}
  var px=g.o.p||g.o.portability,PP=g.o.P||g.o.portability,bad=false;
  g.ops.forEach(function(x){
    if(PP){if(x===''){err('pathchk: empty file name');bad=true;return}var lead=x.split('/').filter(function(c){return c.charAt(0)==='-'})[0];if(lead!==undefined){err('pathchk: leading '+qf('-')+' in a component of file name '+qa(x));bad=true;return}}
    if(px){var c=/[^\/A-Za-z0-9._-]/.exec(x);if(c){err('pathchk: non-portable character '+q(c[0])+' in file name '+qa(x));bad=true;return}}
    else if(x===''){err('pathchk: '+qa('')+': No such file or directory');bad=true;return}
    var maxP=px?256:4096,maxN=px?14:255;
    if(x.length>=maxP){err('pathchk: limit '+(maxP-1)+' exceeded by length '+x.length+' of file name '+qa(x));bad=true;return}
    var long=x.split('/').filter(function(c){return c.length>maxN})[0];
    if(long!==undefined){err('pathchk: limit '+maxN+' exceeded by length '+long.length+' of file name component '+q(long));bad=true;return}
  });
  if(bad)st(1);
});
function ddNum(v){var m=/^(\d+)(c|w|b|kB|K|k|KiB|MB|M|MiB|GB|G|GiB)?$/.exec(v);if(!m)return NaN;return +m[1]*({c:1,w:2,b:512,kB:1000,K:1024,k:1024,KiB:1024,MB:1e6,M:1048576,MiB:1048576,GB:1e9,G:1073741824,GiB:1073741824}[m[2]]||1)}
function siRate(x){var u=['B','kB','MB','GB','TB'],i=0;while(x>=1000&&i<u.length-1){x/=1000;i++}return (x>=100||i===0?String(Math.round(x)):x.toPrecision(x>=10?3:2))+' '+u[i]}
core('dd',function(W){
  var g=gopts('dd',W,'',['help','version'],'');if(!g)return;W=g.ops; /* getopt first: a word starting with - is an option, and only --help and --version are */
  var o={bs:null,ibs:512,obs:512,count:null,skip:0,seek:0,conv:'',status:'',iflag:'',oflag:''},iff=null,of=null;
  for(var i=0;i<W.length;i++){
    var m=/^([a-z]+)=([\s\S]*)$/.exec(W[i]);
    if(!m){P.tryHelp('dd','unrecognized operand '+qa(W[i]),1);return}
    var k=m[1],v=m[2];
    if(k==='if')iff=v;else if(k==='of')of=v;
    else if(/^(bs|ibs|obs|count|skip|seek|iseek|oseek|cbs)$/.test(k)){var n=ddNum(v);if(isNaN(n)){err('dd: invalid number: '+q(v));st(1);return}o[k==='iseek'?'skip':k==='oseek'?'seek':k]=n}
    else if(/^(conv|status|iflag|oflag)$/.test(k))o[k]=v;
    else{P.tryHelp('dd','unrecognized operand '+qa(W[i]),1);return}
  }
  var ibs=o.bs||o.ibs,obs=o.bs||o.obs,src=null;
  function finish(b){
    var data=b.subarray(Math.min(b.length,o.skip*ibs));
    if(o.count!==null)data=data.subarray(0,Math.min(data.length,o.count*ibs));
    var full=Math.floor(data.length/ibs),part=data.length%ibs?1:0;
    if(/ucase/.test(o.conv))data=TE.encode(utf(data).toUpperCase());else if(/lcase/.test(o.conv))data=TE.encode(utf(data).toLowerCase());
    var ofull=Math.floor(data.length/obs),opart=data.length%obs?1:0;
    if(of===null){var L=P.lines(utf(data));if(L.length)P.say(L)}
    else if(of!=='/dev/null'){
      var on=P.find(of,true),old=on&&/notrunc/.test(o.conv)||o.seek?bytesOfNode(on||{}):new Uint8Array(0);if(!on)old=new Uint8Array(0);
      var at=o.seek*obs,len=/notrunc/.test(o.conv)?Math.max(old.length,at+data.length):at+data.length,out=new Uint8Array(len);
      out.set(old.subarray(0,Math.min(old.length,len)));out.set(data,at);
      if(!writeBytes(of,out)){err('dd: failed to open '+qa(of)+': '+(on?'Permission denied':D.gwhy(of)));P.status(1);return}
    }
    if(o.status!=='none'){
      err(full+'+'+part+' records in');err(ofull+'+'+opart+' records out');
      if(o.status!=='noxfer'){var t=1.5e-5+data.length*2.5e-10+Math.random()*2e-5,ts=t.toPrecision(5).replace(/e-(\d)$/,'e-0$1');if(t<1e-4)ts=t.toExponential(4).replace(/e-(\d)$/,'e-0$1');
        var sz=data.length>=1000?data.length+' bytes ('+(data.length>=1e6?(data.length/1e6).toFixed(1)+' MB':(data.length/1e3).toFixed(1)+' kB')+', '+(data.length>=1048576?(data.length/1048576).toFixed(1)+' MiB':(data.length/1024).toFixed(1)+' KiB')+') copied':data.length+' byte'+(data.length===1?'':'s')+' copied';
        err(sz+', '+ts+' s, '+siRate(data.length/t)+'/s')}
    }
  }
  var dn=of!==null&&P.find(of,true);
  if(dn&&dn.disk&&(iff==='/dev/zero'||iff==='/dev/urandom'||iff==='/dev/random')){ /* onto a disk: as much as was asked for, or to its end, at the speed of a virtual disk (unverified) */
    var want=o.count===null?Infinity:o.count*ibs,size=Math.max(0,(dn.blocks||0)*512-o.seek*obs),len=Math.min(want,size);
    if(!P.writeFile(of,len?['\u0000']:[])){err('dd: failed to open '+qa(of)+': Permission denied');P.status(1);return}
    if(want>size)err('dd: error writing '+qa(of)+': No space left on device');
    if(o.status!=='none'){
      err(Math.floor(len/ibs)+(want>size?1:0)+'+'+(len%ibs?1:0)+' records in');err(Math.floor(len/obs)+'+'+(len%obs?1:0)+' records out');
      var tt=len/2.26e8+1e-3;
      if(o.status!=='noxfer')err(len+' bytes ('+(len>=1e9?(len/1e9).toFixed(len>=1e10?0:1)+' GB':(len/1e6).toFixed(len>=1e7?0:1)+' MB')+', '+(len>=1073741824?(len/1073741824).toFixed(len>=10737418240?0:1)+' GiB':(len/1048576).toFixed(len>=10485760?0:1)+' MiB')+') copied, '+tt.toPrecision(3)+' s, '+siRate(len/tt)+'/s');
    }
    if(want>size)P.status(1);
    return;
  }
  if(iff==='/dev/zero'||iff==='/dev/urandom'||iff==='/dev/random'){
    var n=Math.min(o.count===null?4194304:(o.skip+o.count)*ibs,4194304),b=new Uint8Array(n);if(iff!=='/dev/zero')for(var j=0;j<n;j++)b[j]=Math.floor(Math.random()*256);finish(b);return;
  }
  if(iff===null){P.input([],function(L){finish(D.bytesOf(L))});return}
  var nn=P.unread(P.find(iff));
  if(!nn||nn.prot||nn.type==='d'&&false){err('dd: failed to open '+qa(iff)+': '+D.why(nn));st(1);return}
  if(nn.type==='d'){err('dd: error reading '+qa(iff)+': Is a directory');err('0+0 records in');err('0+0 records out');err('0 bytes copied, 2.1e-05 s, 0 B/s');st(1);return}
  finish(nn.dev?new Uint8Array(0):bytesOfNode(nn));
});

/* ---------- who is here, and the machine: logname, whoami, users, pinky, arch, hostid ---------- */
function loginName(){return P.profile.user} /* the name the console session logged in with, whatever su made of it since */
core('logname',function(W){var g=gopts('logname',W,'',[],'');if(!g)return;if(g.ops.length){P.tryHelp('logname','extra operand '+q(g.ops[0]),1);return}if(D.ns&&!D.ns.login){err('logname: no login name');st(1);return}P.typeLine(loginName())});
core('whoami',function(W){var g=gopts('whoami',W,'',[],'');if(!g)return;if(g.ops.length){P.tryHelp('whoami','extra operand '+q(g.ops[0]),1);return}P.typeLine(D.ns?D.ns.who:P.st.user)}); /* D.ns: in a user namespace (unshare) */
core('users',function(W){var g=gopts('users',W,'',[],'');if(!g)return;if(g.ops.length>1){P.tryHelp('users','extra operand '+q(g.ops[1]),1);return}P.typeLine(loginName())});
function gecos(u){var r=uidRow(u);return (r[4]||'').split(',')[0]}
core('pinky',function(W){
  var g=gopts('pinky',W,'bfhilpqsw',['lookup'],'');if(!g)return;
  var u=loginName(),L=P.st.login,when=L.getFullYear()+'-'+P.p2(L.getMonth()+1)+'-'+P.p2(L.getDate())+' '+P.p2(L.getHours())+':'+P.p2(L.getMinutes());
  if(g.o.l){
    if(!g.ops.length){P.tryHelp('pinky','no username specified; at least one must be specified when using -l',1);return}
    var R=[];
    g.ops.forEach(function(x){var r=P.colonRows('/etc/passwd').filter(function(e){return e[0]===x})[0];
      if(!r){R.push('Login name: '+x.padEnd(28)+'In real life:  ???');return}
      R.push('Login name: '+x.padEnd(28)+'In real life:  '+gecos(x));
      if(!g.o.b)R.push('Directory: '+r[5].padEnd(29)+'Shell:  '+r[6]);
      if(!g.o.h){var pj=P.find(r[5]+'/.project');if(pj&&pj.type==='f'&&!pj.prot){R.push('Project: '+P.text(pj)[0])}}
      if(!g.o.p){var pl=P.find(r[5]+'/.plan');if(pl&&pl.type==='f'&&!pl.prot){R.push('Plan:');R=R.concat(P.text(pl))}}
      R.push('');
    });
    P.say(R);return;
  }
  if(g.ops.length&&g.ops.indexOf(u)<0){if(!g.o.f)P.typeLine('Login    Name                 TTY      Idle   When             Where');return}
  var full=!g.o.w&&!g.o.i&&!g.o.q,idle=!g.o.i&&!g.o.q,whereOn=!g.o.q;
  var tty=P.find('/dev/ttyS0'),mesg=tty&&/^.{5}w/.test(P.modeOf(tty))?' ':'*';
  var H='Login   ',l=u.padEnd(8);
  if(full){H+=' '+'Name'.padEnd(19);l+=' '+gecos(u).slice(0,19).padEnd(19)}
  H+=' '+' TTY'.padEnd(9);l+=' '+mesg+'ttyS0'.padEnd(8);
  if(idle){H+=' '+'Idle'.padEnd(6);l+=' '+'     '.padEnd(6)}
  H+=' '+'When'.padEnd(16);l+=' '+when;
  if(whereOn)H+=' Where';
  if(!g.o.f)P.typeLine(H);
  P.typeLine(l);
});
core('arch',function(W){var g=gopts('arch',W,'',[],'');if(!g)return;if(g.ops.length){P.tryHelp('arch','extra operand '+q(g.ops[0]),1);return}P.typeLine('x86_64')});
core('hostid',function(W){var g=gopts('hostid',W,'',[],'');if(!g)return;if(g.ops.length){P.tryHelp('hostid','extra operand '+q(g.ops[0]),1);return}
  var h=(P.colonRows('/etc/hosts')[0]&&0)||null,ip=null;
  ((P.text(P.find('/etc/hosts'))||[])).forEach(function(l){var f=l.trim().split(/\s+/);if(ip===null&&f.slice(1).indexOf(P.st.hostname)>=0)ip=f[0]});
  var b=(ip||'127.0.1.1').split('.').map(Number),v=((b[1]<<24)|(b[0]<<16)|(b[3]<<8)|b[2])>>>0;
  P.typeLine(v.toString(16).padStart(8,'0'));
});

/* ---------- programs that run another: nice, nohup, timeout, stdbuf, chroot ---------- */
var NICE=0;
function runCmd(me,W,then){ /* run W as a program (not a builtin): 127 and the message when there is none */
  var c=W[0],at=c.indexOf('/')>=0?P.find(c):null;
  if(c.indexOf('/')>=0?!at||at.type==='d':!P.has(P.paths,c)&&!(P.has(P.cmds,c)&&!P.builtin(c))){err(me+': failed to run command '+qa(c)+': No such file or directory');st(127);return false}
  P.exec(W.map(P.shQuote).join(' '));
  if(then)P.queue(then,true);
  return true;
}
core('nice',function(W){
  var adj=10,i=0;
  if(W[0]&&/^-\d+$/.test(W[0])){adj=+W[0].slice(1);i=1}
  else if(W[0]&&/^--?\d+$/.test(W[0])){adj=-W[0].slice(2);i=1}
  var rest=W.slice(i),j=0,given=i>0;
  while(j<rest.length&&rest[j].charAt(0)==='-'&&rest[j]!=='-'){
    var m=/^(?:-n|--adjustment=?)(.*)$/.exec(rest[j]);
    if(rest[j]==='--'){j++;break}
    if(!m){P.tryHelp('nice',/^--/.test(rest[j])?'unrecognized option '+qf(rest[j]):"invalid option -- '"+rest[j].charAt(1)+"'",125);return}
    var v=m[1]!==''?m[1]:rest[++j];if(v===undefined){P.tryHelp('nice',"option requires an argument -- 'n'",125);return}
    if(!/^[-+]?\d+$/.test(v)){err('nice: invalid adjustment '+q(v));st(125);return}
    adj=+v;given=true;j++;
  }
  var cmdW=rest.slice(j);
  if(!cmdW.length){if(given){P.tryHelp('nice','a command must be given with an adjustment',125);return}P.typeLine(String(NICE));return}
  var nv=Math.max(-20,Math.min(19,NICE+adj)),was=NICE;
  if(nv<NICE&&!P.isRoot()){err('nice: cannot set niceness: Permission denied');nv=NICE}
  NICE=nv;
  if(!runCmd('nice',cmdW,function(){NICE=was}))NICE=was;
});
core('nohup',function(W){
  var g=gopts('nohup',W.slice(0,1).filter(function(x){return /^-./.test(x)&&x!=='--'}),'',['help','version'],'',null,function(t){return P.tryHelp('nohup',t,125)});if(!g)return; /* options before the command only; a usage error is status 125 */
  if(W[0]==='--')W=W.slice(1);
  if(!W.length){P.tryHelp('nohup','missing operand',125);return}
  var tin=!P.stdin(),tout=!P.piped();
  if(tout){
    var dn=P.find('.'),ok=P.writeFile('nohup.out',[],true);
    if(!ok){err('nohup: ignoring input and appending output to '+qa(P.st.home+'/nohup.out'));P.writeFile(P.st.home+'/nohup.out',[],true)}
    else err(tin?'nohup: ignoring input and appending output to '+qa('nohup.out'):'nohup: appending output to '+qa('nohup.out'));
    var c=W[0];
    if(c.indexOf('/')>=0?!P.find(c):!P.has(P.paths,c)&&!(P.has(P.cmds,c)&&!P.builtin(c))){err('nohup: failed to run command '+qa(c)+': No such file or directory');st(127);return}
    P.exec(W.map(P.shQuote).join(' ')+' >> '+(ok?'nohup.out':P.st.home+'/nohup.out')+' 2>&1'+(tin?' < /dev/null':''));
    return;
  }
  if(tin)err('nohup: ignoring input');
  runCmd('nohup',W);
});
function secs(v){var m=/^(\d+(?:\.\d*)?|\.\d+)([smhd]?)$/.exec(v);return m?+m[1]*({'':1,s:1,m:60,h:3600,d:86400}[m[2]]):NaN}
core('timeout',function(W){
  var i=0,sig='TERM',kill=null,keep=false;
  while(i<W.length&&W[i].charAt(0)==='-'&&W[i]!=='-'){
    var x=W[i],m;
    if(x==='--'){i++;break}
    if((m=/^(?:-s|--signal=?)(.*)$/.exec(x))){sig=m[1]||W[++i];i++;continue}
    if((m=/^(?:-k|--kill-after=?)(.*)$/.exec(x))){kill=m[1]||W[++i];i++;continue}
    if(x==='--preserve-status'||x==='--foreground'||x==='-f'||x==='-p'||x==='-v'||x==='--verbose'){if(x==='--preserve-status'||x==='-p')keep=true;i++;continue}
    P.tryHelp('timeout',/^--/.test(x)?'unrecognized option '+qf(x):"invalid option -- '"+x.charAt(1)+"'",125);return;
  }
  var d=W[i],cmdW=W.slice(i+1);
  if(d===undefined){P.tryHelp('timeout','missing operand',125);return}
  var t=secs(d);if(isNaN(t)){P.tryHelp('timeout','invalid time interval '+q(d),125);return}
  if(!cmdW.length){P.tryHelp('timeout','missing operand',125);return}
  var sn=String(sig).replace(/^SIG/i,'').toUpperCase(),num=/^\d+$/.test(sn)?+sn:{HUP:1,INT:2,QUIT:3,KILL:9,USR1:10,USR2:12,ALRM:14,TERM:15,CONT:18,STOP:19}[sn];
  if(num===undefined||num>64){err('timeout: '+q(sig)+': invalid signal');err("Try 'timeout --help' for more information.");st(125);return}
  if(t<=0){runCmd('timeout',cmdW);return}
  var c=cmdW[0],at=c.indexOf('/')>=0?P.find(c):null;
  if(c.indexOf('/')>=0?!at||at.type==='d':!P.has(P.paths,c)&&!(P.has(P.cmds,c)&&!P.builtin(c))){err('timeout: failed to run command '+qa(c)+': No such file or directory');st(127);return}
  var verb=W.slice(0,i).some(function(x){return x==='-v'||x==='--verbose'}),name=P.nameOf(c)||c,sigName={1:'HUP',2:'INT',3:'QUIT',9:'KILL',10:'USR1',12:'USR2',14:'ALRM',15:'TERM',18:'CONT',19:'STOP'}[num]||String(num);
  if(num===0){ /* signal 0 kills nothing: the command runs to its end, and timeout then says the time was up (124) */
    var up=false,tm=t*1000<=2147483647?setTimeout(function(){up=true},t*1000):null;
    P.exec(cmdW.map(P.shQuote).join(' '));
    P.queue(function(){clearTimeout(tm);if(!up)return;if(verb)err('timeout: sending signal EXIT to command '+q(name));if(!keep)P.queue(function(){P.status(124)})});
    return;
  }
  var done=P.deadline?P.deadline(t*1000,function(){ /* the time is up: the signal goes to the command (timeout.c), which dies of it */
    if(verb)err('timeout: sending signal '+sigName+' to command '+q(name));
    P.queue(function(){
      if(num===9){P.typeLine('Killed');P.queue(function(){P.status(137,true)});return} /* KILL goes to timeout's own process group: it dies too, and the shell says so */
      P.status(keep?128+num:124,keep);
    });
  }):null;
  P.exec(cmdW.map(P.shQuote).join(' '));
  if(done)done();
});
core('stdbuf',function(W){
  var i=0;while(i<W.length&&/^-([ioe].*|-(input|output|error)=.*)$/.test(W[i])){if(/^-[ioe]$/.test(W[i]))i++;i++}
  if(i>=W.length){P.tryHelp('stdbuf','missing operand',125);return}
  if(i===0){P.tryHelp('stdbuf','you must specify a buffering mode option',125);return}
  runCmd('stdbuf',W.slice(i));
});
core('sync',function(W){var g=gopts('sync',W,'df',['data','file-system'],'');if(!g)return;g.ops.forEach(function(x){if(!P.find(x)){err('sync: error opening '+qa(x)+': No such file or directory');st(1)}})});
core('chroot',function(W){
  var g=gopts('chroot',W,'',['groups=','userspec=','skip-chdir'],'');if(!g)return;
  if(!g.ops.length){P.tryHelp('chroot','missing operand',125);return}
  var n=P.find(g.ops[0]);
  if(!P.isRoot()){err('chroot: cannot change root directory to '+qa(g.ops[0])+': Operation not permitted');st(125);return}
  if(!n||n.type!=='d'){err('chroot: cannot change root directory to '+qa(g.ops[0])+': '+(n?'Not a directory':'No such file or directory'));st(125);return}
  if(P.norm(g.ops[0])!=='/'){var sh=P.find(P.norm(g.ops[0])+'/bin/bash')||P.find(P.norm(g.ops[0])+'/usr/bin/bash');if(!sh){err("chroot: failed to run command '/bin/bash': No such file or directory");st(127);return}}
  if(g.ops.length>1)runCmd('chroot',g.ops.slice(1));
});

/* ---------- dircolors, dir, vdir ---------- */
/* dircolors 9.7's database (-p), and what -b makes of it for TERM=vt220. The database: Copyright (C) 1996-2025 Free Software Foundation, Inc.; copying and distribution, with or without modification, are permitted provided the copyright notice and this notice are preserved. */
var DCB="rs=0:di=01;34:ln=01;36:mh=00:pi=40;33:so=01;35:do=01;35:bd=40;33;01:cd=40;33;01:or=40;31;01:mi=00:su=37;41:sg=30;43:ca=00:tw=30;42:ow=34;42:st=37;44:ex=01;32:*.7z=01;31:*.ace=01;31:*.alz=01;31:*.apk=01;31:*.arc=01;31:*.arj=01;31:*.bz=01;31:*.bz2=01;31:*.cab=01;31:*.cpio=01;31:*.crate=01;31:*.deb=01;31:*.drpm=01;31:*.dwm=01;31:*.dz=01;31:*.ear=01;31:*.egg=01;31:*.esd=01;31:*.gz=01;31:*.jar=01;31:*.lha=01;31:*.lrz=01;31:*.lz=01;31:*.lz4=01;31:*.lzh=01;31:*.lzma=01;31:*.lzo=01;31:*.pyz=01;31:*.rar=01;31:*.rpm=01;31:*.rz=01;31:*.sar=01;31:*.swm=01;31:*.t7z=01;31:*.tar=01;31:*.taz=01;31:*.tbz=01;31:*.tbz2=01;31:*.tgz=01;31:*.tlz=01;31:*.txz=01;31:*.tz=01;31:*.tzo=01;31:*.tzst=01;31:*.udeb=01;31:*.war=01;31:*.whl=01;31:*.wim=01;31:*.xz=01;31:*.z=01;31:*.zip=01;31:*.zoo=01;31:*.zst=01;31:*.avif=01;35:*.jpg=01;35:*.jpeg=01;35:*.jxl=01;35:*.mjpg=01;35:*.mjpeg=01;35:*.gif=01;35:*.bmp=01;35:*.pbm=01;35:*.pgm=01;35:*.ppm=01;35:*.tga=01;35:*.xbm=01;35:*.xpm=01;35:*.tif=01;35:*.tiff=01;35:*.png=01;35:*.svg=01;35:*.svgz=01;35:*.mng=01;35:*.pcx=01;35:*.mov=01;35:*.mpg=01;35:*.mpeg=01;35:*.m2v=01;35:*.mkv=01;35:*.webm=01;35:*.webp=01;35:*.ogm=01;35:*.mp4=01;35:*.m4v=01;35:*.mp4v=01;35:*.vob=01;35:*.qt=01;35:*.nuv=01;35:*.wmv=01;35:*.asf=01;35:*.rm=01;35:*.rmvb=01;35:*.flc=01;35:*.avi=01;35:*.fli=01;35:*.flv=01;35:*.gl=01;35:*.dl=01;35:*.xcf=01;35:*.xwd=01;35:*.yuv=01;35:*.cgm=01;35:*.emf=01;35:*.ogv=01;35:*.ogx=01;35:*.aac=00;36:*.au=00;36:*.flac=00;36:*.m4a=00;36:*.mid=00;36:*.midi=00;36:*.mka=00;36:*.mp3=00;36:*.mpc=00;36:*.ogg=00;36:*.ra=00;36:*.wav=00;36:*.oga=00;36:*.opus=00;36:*.spx=00;36:*.xspf=00;36:*~=00;90:*#=00;90:*.bak=00;90:*.crdownload=00;90:*.dpkg-dist=00;90:*.dpkg-new=00;90:*.dpkg-old=00;90:*.dpkg-tmp=00;90:*.old=00;90:*.orig=00;90:*.part=00;90:*.rej=00;90:*.rpmnew=00;90:*.rpmorig=00;90:*.rpmsave=00;90:*.swp=00;90:*.tmp=00;90:*.ucf-dist=00;90:*.ucf-new=00;90:*.ucf-old=00;90:";
var DCP=["# Configuration file for dircolors, a utility to help you set the", "# LS_COLORS environment variable used by GNU ls with the --color option.", "# Copyright (C) 1996-2025 Free Software Foundation, Inc.", "# Copying and distribution of this file, with or without modification,", "# are permitted provided the copyright notice and this notice are preserved.", "#", "# The keywords COLOR, OPTIONS, and EIGHTBIT (honored by the", "# slackware version of dircolors) are recognized but ignored.", "# Global config options can be specified before TERM or COLORTERM entries", "# ===================================================================", "# Terminal filters", "# ===================================================================", "# Below are TERM or COLORTERM entries, which can be glob patterns, which", "# restrict following config to systems with matching environment variables.", "COLORTERM ?*", "TERM Eterm", "TERM ansi", "TERM *color*", "TERM con[0-9]*x[0-9]*", "TERM cons25", "TERM console", "TERM cygwin", "TERM *direct*", "TERM dtterm", "TERM gnome", "TERM hurd", "TERM jfbterm", "TERM konsole", "TERM kterm", "TERM linux", "TERM linux-c", "TERM mlterm", "TERM putty", "TERM rxvt*", "TERM screen*", "TERM st", "TERM terminator", "TERM tmux*", "TERM vt100", "TERM vt220", "TERM xterm*", "# ===================================================================", "# Basic file attributes", "# ===================================================================", "# Below are the color init strings for the basic file types.", "# One can use codes for 256 or more colors supported by modern terminals.", "# The default color codes use the capabilities of an 8 color terminal", "# with some additional attributes as per the following codes:", "# Attribute codes:", "# 00=none 01=bold 04=underscore 05=blink 07=reverse 08=concealed", "# Text color codes:", "# 30=black 31=red 32=green 33=yellow 34=blue 35=magenta 36=cyan 37=white", "# Background color codes:", "# 40=black 41=red 42=green 43=yellow 44=blue 45=magenta 46=cyan 47=white", "#NORMAL 00 # no color code at all", "#FILE 00 # regular file: use no color at all", "RESET 0 # reset to \"normal\" color", "DIR 01;34 # directory", "LINK 01;36 # symbolic link. (If you set this to 'target' instead of a", " # numerical value, the color is as for the file pointed to.)", "MULTIHARDLINK 00 # regular file with more than one link", "FIFO 40;33 # pipe", "SOCK 01;35 # socket", "DOOR 01;35 # door", "BLK 40;33;01 # block device driver", "CHR 40;33;01 # character device driver", "ORPHAN 40;31;01 # symlink to nonexistent file, or non-stat'able file ...", "MISSING 00 # ... and the files they point to", "SETUID 37;41 # regular file that is setuid (u+s)", "SETGID 30;43 # regular file that is setgid (g+s)", "CAPABILITY 00 # regular file with capability (very expensive to lookup)", "STICKY_OTHER_WRITABLE 30;42 # dir that is sticky and other-writable (+t,o+w)", "OTHER_WRITABLE 34;42 # dir that is other-writable (o+w) and not sticky", "STICKY 37;44 # dir with the sticky bit set (+t) and not other-writable", "# This is for regular files with execute permission:", "EXEC 01;32", "# ===================================================================", "# File extension attributes", "# ===================================================================", "# List any file extensions like '.gz' or '.tar' that you would like ls", "# to color below. Put the suffix, a space, and the color init string.", "# (and any comments you want to add after a '#').", "# Suffixes are matched case insensitively, but if you define different", "# init strings for separate cases, those will be honored.", "#", "# If you use DOS-style suffixes, you may want to uncomment the following:", "#.cmd 01;32 # executables (bright green)", "#.exe 01;32", "#.com 01;32", "#.btm 01;32", "#.bat 01;32", "# Or if you want to color scripts even if they do not have the", "# executable bit actually set.", "#.sh 01;32", "#.csh 01;32", "# archives or compressed (bright red)", ".7z 01;31", ".ace 01;31", ".alz 01;31", ".apk 01;31", ".arc 01;31", ".arj 01;31", ".bz 01;31", ".bz2 01;31", ".cab 01;31", ".cpio 01;31", ".crate 01;31", ".deb 01;31", ".drpm 01;31", ".dwm 01;31", ".dz 01;31", ".ear 01;31", ".egg 01;31", ".esd 01;31", ".gz 01;31", ".jar 01;31", ".lha 01;31", ".lrz 01;31", ".lz 01;31", ".lz4 01;31", ".lzh 01;31", ".lzma 01;31", ".lzo 01;31", ".pyz 01;31", ".rar 01;31", ".rpm 01;31", ".rz 01;31", ".sar 01;31", ".swm 01;31", ".t7z 01;31", ".tar 01;31", ".taz 01;31", ".tbz 01;31", ".tbz2 01;31", ".tgz 01;31", ".tlz 01;31", ".txz 01;31", ".tz 01;31", ".tzo 01;31", ".tzst 01;31", ".udeb 01;31", ".war 01;31", ".whl 01;31", ".wim 01;31", ".xz 01;31", ".z 01;31", ".zip 01;31", ".zoo 01;31", ".zst 01;31", "# image formats", ".avif 01;35", ".jpg 01;35", ".jpeg 01;35", ".jxl 01;35", ".mjpg 01;35", ".mjpeg 01;35", ".gif 01;35", ".bmp 01;35", ".pbm 01;35", ".pgm 01;35", ".ppm 01;35", ".tga 01;35", ".xbm 01;35", ".xpm 01;35", ".tif 01;35", ".tiff 01;35", ".png 01;35", ".svg 01;35", ".svgz 01;35", ".mng 01;35", ".pcx 01;35", ".mov 01;35", ".mpg 01;35", ".mpeg 01;35", ".m2v 01;35", ".mkv 01;35", ".webm 01;35", ".webp 01;35", ".ogm 01;35", ".mp4 01;35", ".m4v 01;35", ".mp4v 01;35", ".vob 01;35", ".qt 01;35", ".nuv 01;35", ".wmv 01;35", ".asf 01;35", ".rm 01;35", ".rmvb 01;35", ".flc 01;35", ".avi 01;35", ".fli 01;35", ".flv 01;35", ".gl 01;35", ".dl 01;35", ".xcf 01;35", ".xwd 01;35", ".yuv 01;35", ".cgm 01;35", ".emf 01;35", "# https://wiki.xiph.org/MIME_Types_and_File_Extensions", ".ogv 01;35", ".ogx 01;35", "# audio formats", ".aac 00;36", ".au 00;36", ".flac 00;36", ".m4a 00;36", ".mid 00;36", ".midi 00;36", ".mka 00;36", ".mp3 00;36", ".mpc 00;36", ".ogg 00;36", ".ra 00;36", ".wav 00;36", "# https://wiki.xiph.org/MIME_Types_and_File_Extensions", ".oga 00;36", ".opus 00;36", ".spx 00;36", ".xspf 00;36", "# backup files", "*~ 00;90", "*# 00;90", ".bak 00;90", ".crdownload 00;90", ".dpkg-dist 00;90", ".dpkg-new 00;90", ".dpkg-old 00;90", ".dpkg-tmp 00;90", ".old 00;90", ".orig 00;90", ".part 00;90", ".rej 00;90", ".rpmnew 00;90", ".rpmorig 00;90", ".rpmsave 00;90", ".swp 00;90", ".tmp 00;90", ".ucf-dist 00;90", ".ucf-new 00;90", ".ucf-old 00;90", "#", "# Subsequent TERM or COLORTERM entries, can be used to add / override", "# config specific to those matching environment variables."];
core('dircolors',function(W){
  var g=gopts('dircolors',W,'bcp',['sh','bourne-shell','csh','c-shell','print-database','print-ls-colors'],'');if(!g)return;
  if(g.o.p||g.o['print-database']){if(g.ops.length){err('dircolors: extra operand '+q(g.ops[0]));err('file operands cannot be combined with --print-database (-p)');err("Try 'dircolors --help' for more information.");st(1);return}P.say(DCP);return}
  if(g.ops.length>1){P.tryHelp('dircolors','extra operand '+q(g.ops[1]),1);return}
  var csh=g.o.c||g.o.csh||g.o['c-shell'],sh=g.o.b||g.o.sh||g.o['bourne-shell'];
  if(!csh&&!sh){var s=P.env.SHELL;if(!s){err('dircolors: no SHELL environment variable, and no shell type option given');st(1);return}csh=/csh$/.test(s)}
  var val=DCB;
  if(g.ops.length){var n=D.openOr('dircolors',g.ops[0]);if(!n){st(1);return}val=dcParse(P.text(n));if(val===null)return}
  if(g.o['print-ls-colors']){P.say(val.split(':').filter(Boolean).map(function(e){var k=e.split('=');return '\u001b['+k[1]+'m'+k[0]+'\u001b[0m'}));return}
  P.say(csh?["setenv LS_COLORS '"+val+"'"]:["LS_COLORS='"+val+"';",'export LS_COLORS']);
});
function dcParse(L){ /* a database file: the entries for this TERM */
  var term=P.env.TERM||'',on=true,seenTerm=false,out=[],KEY={NORMAL:'no',NORM:'no',FILE:'fi',RESET:'rs',DIR:'di',LNK:'ln',LINK:'ln',SYMLINK:'ln',ORPHAN:'or',MISSING:'mi',FIFO:'pi',PIPE:'pi',SOCK:'so',BLK:'bd',BLOCK:'bd',CHR:'cd',CHAR:'cd',DOOR:'do',EXEC:'ex',LEFT:'lc',LEFTCODE:'lc',RIGHT:'rc',RIGHTCODE:'rc',END:'ec',ENDCODE:'ec',SUID:'su',SETUID:'su',SGID:'sg',SETGID:'sg',STICKY:'st',OTHER_WRITABLE:'ow',OWR:'ow',STICKY_OTHER_WRITABLE:'tw',OWT:'tw',CAPABILITY:'ca',MULTIHARDLINK:'mh',CLRTOEOL:'cl'};
  L.forEach(function(l){l=l.replace(/#.*/,'').trim();if(!l)return;var m=/^(\S+)\s+(\S+)/.exec(l);if(!m)return;
    if(m[1]==='TERM'||m[1]==='COLORTERM'){if(!seenTerm){on=false;seenTerm=true}if(m[1]==='TERM'&&P.globRe(m[2]).test(term))on=true;return}
    seenTerm=false;if(!on)return;
    if(m[1].charAt(0)==='.')out.push('*'+m[1]+'='+m[2]);else if(m[1].charAt(0)==='*')out.push(m[1]+'='+m[2]);else if(KEY[m[1]])out.push(KEY[m[1]]+'='+m[2]);else if(m[1]!=='OPTIONS'&&m[1]!=='COLOR'&&m[1]!=='EIGHTBIT')out.push(m[1]+'='+m[2])});
  return out.join(':')+(out.length?':':'');
}
function lsAs(me,extra,W){ /* dir and vdir: ls -C -b and ls -l -b, under their own names */
  var ls=P.cmds.ls;if(!ls){err(me+': cannot run');return}
  var A=extra.concat(W);ls(A,[me].concat(A).join(' '),[me].concat(A));
}
core('dir',function(W){lsAs('dir',['-C','-b'],W)});
core('vdir',function(W){lsAs('vdir',['-l','-b'],W)});

/* ---------- debianutils: tempfile, run-parts, ischroot ---------- */
cmd('tempfile',function(a,raw,w){
  var W=w.slice(1),dir=null,pre='file',suf='',mode=null;
  err('WARNING: tempfile is deprecated; consider using mktemp instead.');
  for(var i=0;i<W.length;i++){var m=/^(?:-d|--directory=?)(.*)$/.exec(W[i]),k;
    if(m&&/^-d|^--directory/.test(W[i])){dir=m[1]||W[++i];continue}
    if((k=/^(?:-p|--prefix=?)(.*)$/.exec(W[i]))){pre=(k[1]||W[++i]).slice(0,5);continue}
    if((k=/^(?:-s|--suffix=?)(.*)$/.exec(W[i]))){suf=k[1]||W[++i];continue}
    if((k=/^(?:-m|--mode=?)(.*)$/.exec(W[i]))){mode=parseInt(k[1]||W[++i],8);continue}
    if(W[i]==='--version'){P.typeLine('tempfile 5.23.1');return}
    err('Usage: tempfile [OPTION]');st(1);return}
  var d=dir||P.env.TMPDIR||'/tmp',path=d.replace(/\/+$/,'')+'/'+pre+rnd(6)+suf;
  if(!P.writeFile(path,[])){err('tempfile: Cannot create temp file: Permission denied');st(1);return}
  var n=P.find(path,true);if(n)n.mode=modeStr('-',mode===null?384:mode);
  P.typeLine(path);
});
cmd('run-parts',function(a,raw,w){
  var W=w.slice(1),test=false,list=false,dir=null,bad=false,verbose=false,rev=false,report=false;
  for(var i=0;i<W.length;i++){var x=W[i];
    if(x==='--test')test=true;else if(x==='--list')list=true;else if(x==='-v'||x==='--verbose')verbose=true;else if(x==='--reverse')rev=true;else if(x==='--report')report=true;
    else if(x==='--version'||x==='-V'){P.say(['Debian run-parts program, version 5.23.1','Copyright (C) 1994 Ian Jackson, Copyright (C) 1996 Jeff Noxon.','Copyright (C) 1996, 1997, 1998 Guy Maor','Copyright (C) 2002-2012 Clint Adams','This is free software; see the GNU General Public License version 2','or later for copying conditions.  There is NO warranty.']);return}
    else if(/^--(umask|arg|regex|lsbsysinit|new-session|exit-on-error|ignore-suffixes)/.test(x)||/^-[ua]$/.test(x)){if(!/=/.test(x)&&/^(-[ua]|--(umask|arg|regex))$/.test(x))i++}
    else if(x.charAt(0)==='-'&&x!=='-'){err("run-parts: unrecognized option '"+x+"'");err('Usage: run-parts [OPTION]... DIRECTORY');st(1);return}
    else if(dir===null)dir=x;else{err('run-parts: More than one directory given');st(1);return}}
  if(dir===null){err('run-parts: missing operand');err('Usage: run-parts [OPTION]... DIRECTORY');st(1);return}
  var n=P.find(dir);
  if(!n||n.type!=='d'||n.prot){err('run-parts: failed to open directory '+dir+': '+(n?n.type==='d'?'Permission denied':'Not a directory':'No such file or directory'));st(1);return}
  var names=Object.keys(n.kids).filter(function(k){return /^[A-Za-z0-9_-]+$/.test(k)}).sort();if(rev)names.reverse();
  names.forEach(function(k){
    var f=n.kids[k],p=dir.replace(/\/+$/,'')+'/'+k,x=/x/.test(P.modeOf(f))||f.bin;
    if(f.type==='d')return;
    if(list){P.typeLine(p);return}
    if(!x)return;
    if(test){P.typeLine(p);return}
    if(verbose)err('run-parts: executing '+p);
    if(report)P.queue(function(){});
    P.exec(P.shQuote(p));
    P.queue(function(){var s=P.statusNow();if(s){err('run-parts: '+p+' exited with return code '+s);bad=true}},true);
  });
  P.queue(function(){P.status(bad?1:0)},true);
});
cmd('ischroot',function(a,raw,w){var W=w.slice(1);if(W[0]==='-V'||W[0]==='--version'){P.say(['Debian ischroot, version 1.0.0','Copyright (C) 2011 Aurelien Jarno','This is free software; see the GNU General Public License version 2','or later for copying conditions. There is NO warranty.']);return}st(1)});

/* ---------- util-linux: getopt, whereis, findmnt, namei, mcookie, logger ---------- */
cmd('getopt',function(a,raw,w){
  var W=w.slice(1),shorts=null,longs=[],name='getopt',quiet=false,quietOut=false,alt=false,unq=false,params,compat=false;
  if(W.length&&W[0].charAt(0)!=='-'){compat=true;shorts=W[0];params=W.slice(1)}
  else{
    var i=0;
    for(;i<W.length;i++){
      var x=W[i],m;
      if(x==='--'){i++;break}
      if((m=/^(?:-o|--options=?)(.*)$/.exec(x))&&/^(-o|--options)/.test(x)){shorts=m[1]!==''?m[1]:W[++i];continue}
      if((m=/^(?:-l|--longoptions=?)(.*)$/.exec(x))&&/^(-l|--longoptions)/.test(x)){longs=longs.concat((m[1]!==''?m[1]:W[++i]).split(','));continue}
      if((m=/^(?:-n|--name=?)(.*)$/.exec(x))&&/^(-n|--name)/.test(x)){name=m[1]!==''?m[1]:W[++i];continue}
      if(x==='-q'||x==='--quiet'){quiet=true;continue}if(x==='-Q'||x==='--quiet-output'){quietOut=true;continue}
      if(x==='-a'||x==='--alternative'){alt=true;continue}if(x==='-u'||x==='--unquoted'){unq=true;continue}
      if(x==='-T'||x==='--test'){st(4);return}if(x==='-s'||x==='--shell'){i++;continue}
      if(x==='-V'||x==='--version'){P.typeLine('getopt from util-linux 2.41.5');return}
      if(x.charAt(0)==='-'){P.tryHelp('getopt',(x.charAt(1)==='-'?"unrecognized option '"+x+"'":"invalid option -- '"+x.charAt(1)+"'"),2);return}
      break;
    }
    params=W.slice(i);
    if(shorts===null){if(!params.length){P.tryHelp('getopt','missing optstring argument',2);return}shorts=params[0];params=params.slice(1)}
  }
  var Q=compat||unq?function(s){return s}:function(s){return "'"+s.replace(/'/g,"'\\''")+"'"};
  var perm=shorts.charAt(0)!=='+'&&shorts.charAt(0)!=='-'&&!P.env.POSIXLY_CORRECT;shorts=shorts.replace(/^[+-]/,'');
  var out=[],rest=[],bad=false;
  function e(msg){bad=true;if(!quiet)err(name+': '+msg)}
  function longMatch(n){var ex=longs.filter(function(l){return l.replace(/:+$/,'')===n});if(ex.length)return ex[0];var pf=longs.filter(function(l){return l.replace(/:+$/,'').indexOf(n)===0});return pf.length===1?pf[0]:pf.length?{amb:true}:null}
  for(var k=0;k<params.length;k++){
    var p=params[k];
    if(p==='--'){rest=rest.concat(params.slice(k+1));break}
    if(/^--./.test(p)||alt&&/^-[^-]/.test(p)&&p.length>2){
      var body=p.replace(/^--?/,''),eq=body.indexOf('='),n2=eq>=0?body.slice(0,eq):body,L=longMatch(n2);
      if(!L&&alt&&p.charAt(1)!=='-'){}
      else if(!L){e("unrecognized option '"+p+"'");continue}
      else if(L.amb){e("option '"+p+"' is ambiguous");continue}
      else{var nm=L.replace(/:+$/,''),req=/[^:]:$/.test(L),opt=/::$/.test(L);
        if(eq>=0&&!req&&!opt){e("option '--"+nm+"' doesn't allow an argument");continue}
        out.push('--'+nm);
        if(req){var v=eq>=0?body.slice(eq+1):params[++k];if(v===undefined){e("option '--"+nm+"' requires an argument");continue}out.push(Q(v))}
        else if(opt)out.push(Q(eq>=0?body.slice(eq+1):''));
        continue}
    }
    if(/^-[^-]/.test(p)){
      for(var j=1;j<p.length;j++){var c=p.charAt(j),at=shorts.indexOf(c);
        if(at<0||c===':'){e("invalid option -- '"+c+"'");continue}
        out.push('-'+c);
        if(shorts.charAt(at+1)===':'){
          if(shorts.charAt(at+2)===':'){out.push(Q(p.slice(j+1)));break}
          var v2=j+1<p.length?p.slice(j+1):params[++k];if(v2===undefined){e("option requires an argument -- '"+c+"'");break}out.push(Q(v2));break}
      }
      continue;
    }
    if(!perm){rest=rest.concat(params.slice(k));break}
    rest.push(p);
  }
  if(!quietOut)P.typeLine(' '+out.concat(['--']).concat(rest.map(Q)).join(' '));
  if(bad)st(1);
});
var BINDIRS=['/usr/bin','/usr/sbin','/usr/lib','/etc','/usr/games','/usr/local/bin','/usr/local/sbin','/usr/local/games','/usr/share/man'];
cmd('whereis',function(a,raw,w){
  var W=w.slice(1),want='bms',names=[];
  for(var i=0;i<W.length;i++){var x=W[i];
    if(x==='-V'||x==='--version'){P.typeLine('whereis from util-linux 2.41.5');return}
    if(/^-[bmsul]+$/.test(x)){var o=x.slice(1).replace(/[ul]/g,'');if(o)want=(want==='bms'?'':want)+o;continue}
    if(/^-[BMSf]$/.test(x)){while(i+1<W.length&&W[i+1].charAt(0)!=='-')i++;continue}
    if(x.charAt(0)==='-'){P.tryHelp('whereis','bad usage',1);return}
    names.push(x.replace(/^.*\//,'').replace(/\.(gz|Z|z|bz2|xz|zst|[0-9][a-z]*)$/,''));
  }
  if(!names.length){P.tryHelp('whereis','not enough arguments',1);return}
  names.forEach(function(nm){
    var R=[];
    if(/b/.test(want))['/usr/bin','/usr/sbin','/usr/lib','/etc','/usr/games','/usr/local/bin','/usr/local/sbin','/usr/local/games','/usr/lib/systemd','/usr/share'].forEach(function(d){
      var n=P.find(d+'/'+nm,true,false,true);if(n&&(d==='/usr/bin'||d==='/usr/sbin'||d==='/usr/games'||/local/.test(d)||n.type==='d'||d==='/etc'))R.push(d+'/'+nm)});
    if(/m/.test(want)&&P.has(P.man,nm)&&P.has(P.paths,nm)){var sec=P.man[nm].sec||(P.paths[nm]==='/usr/games'?6:/sbin$/.test(P.paths[nm])?8:1);R.push('/usr/share/man/man'+sec+'/'+nm+'.'+sec+'.gz')}
    P.typeLine(nm+':'+(R.length?' '+R.join(' '):''));
  });
});
var MOUNTS=[['/','/dev/vda1','ext4','rw,relatime,errors=remount-ro',''],['/sys','sysfs','sysfs','rw,nosuid,nodev,noexec,relatime','/'],['/sys/kernel/security','securityfs','securityfs','rw,nosuid,nodev,noexec,relatime','/sys'],
  ['/sys/fs/cgroup','cgroup2','cgroup2','rw,nosuid,nodev,noexec,relatime,nsdelegate,memory_recursiveprot','/sys'],['/sys/fs/pstore','pstore','pstore','rw,nosuid,nodev,noexec,relatime','/sys'],
  ['/sys/fs/bpf','bpf','bpf','rw,nosuid,nodev,noexec,relatime,mode=700','/sys'],['/sys/kernel/debug','debugfs','debugfs','rw,nosuid,nodev,noexec,relatime','/sys'],['/sys/kernel/tracing','tracefs','tracefs','rw,nosuid,nodev,noexec,relatime','/sys'],
  ['/proc','proc','proc','rw,nosuid,nodev,noexec,relatime','/'],['/proc/sys/fs/binfmt_misc','systemd-1','autofs','rw,relatime,fd=32,pgrp=1,timeout=0,minproto=5,maxproto=5,direct,pipe_ino=1873','/proc'],
  ['/dev','udev','devtmpfs','rw,nosuid,relatime,size=977320k,nr_inodes=244330,mode=755,inode64','/'],['/dev/pts','devpts','devpts','rw,nosuid,noexec,relatime,gid=5,mode=600,ptmxmode=000','/dev'],
  ['/dev/shm','tmpfs','tmpfs','rw,nosuid,nodev,inode64','/dev'],['/dev/hugepages','hugetlbfs','hugetlbfs','rw,nosuid,nodev,relatime,pagesize=2M','/dev'],['/dev/mqueue','mqueue','mqueue','rw,nosuid,nodev,noexec,relatime','/dev'],
  ['/run','tmpfs','tmpfs','rw,nosuid,nodev,noexec,relatime,size=201496k,mode=755,inode64','/'],['/run/lock','tmpfs','tmpfs','rw,nosuid,nodev,noexec,relatime,size=5120k,inode64','/run'],
  ['/run/user/1001','tmpfs','tmpfs','rw,nosuid,nodev,relatime,size=201492k,nr_inodes=50373,mode=700,uid=1001,gid=1001,inode64','/run'],
  ['/tmp','tmpfs','tmpfs','rw,nosuid,nodev,size=1007488k,nr_inodes=1048576,inode64','/'],['/boot/efi','/dev/vda15','vfat','rw,relatime,fmask=0077,dmask=0077,codepage=437,iocharset=ascii,shortname=mixed,utf8,errors=remount-ro','/']];
cmd('findmnt',function(a,raw,w){
  var W=w.slice(1),cols=['TARGET','SOURCE','FSTYPE','OPTIONS'],noh=false,list=false,want=[],raw2=false,typ=null;
  for(var i=0;i<W.length;i++){var x=W[i],m;
    if(x==='-V'||x==='--version'){P.typeLine('findmnt from util-linux 2.41.5');return}
    if(x==='-n'||x==='--noheadings'){noh=true;continue}if(x==='-l'||x==='--list'){list=true;continue}if(x==='-r'||x==='--raw'){raw2=list=true;continue}
    if((m=/^(?:-o|--output=?)(.*)$/.exec(x))&&/^(-o|--output)/.test(x)){cols=(m[1]||W[++i]).toUpperCase().split(',');continue}
    if((m=/^(?:-t|--types=?)(.*)$/.exec(x))&&/^(-t|--types)/.test(x)){typ=(m[1]||W[++i]).split(',');continue}
    if(/^-[a-zA-Z]$/.test(x)||/^--/.test(x))continue;
    want.push(x);
  }
  var bad=cols.filter(function(c){return ['TARGET','SOURCE','FSTYPE','OPTIONS'].indexOf(c)<0})[0];
  if(bad){err('findmnt: unknown column: '+bad);st(1);return}
  var rows=MOUNTS.slice();
  if(typ)rows=rows.filter(function(r){return typ.indexOf(r[2])>=0});
  if(want.length){rows=rows.filter(function(r){return want.some(function(x){return x===r[0]||x===r[1]||P.norm(x)===r[0]})});list=true;if(!rows.length){st(1);return}}
  else if(typ)list=true;
  function kids(t){return rows.filter(function(r){return r[4]===t}).sort(function(x,y){return MOUNTS.indexOf(x)-MOUNTS.indexOf(y)})}
  var out=[];
  if(list)rows.forEach(function(r){out.push({t:r[0],r:r})});
  else (function walk(t,pre,top){var K=top?rows.filter(function(r){return r[0]==='/'}):kids(t);K.forEach(function(r,k){var last=k===K.length-1;out.push({t:top?r[0]:pre+(last?'└─':'├─')+r[0],r:r});walk(r[0],top?'':pre+(last?'  ':'│ '),false)})})('',null,true);
  var vals=out.map(function(o){return cols.map(function(c){return c==='TARGET'?o.t:c==='SOURCE'?o.r[1]:c==='FSTYPE'?o.r[2]:o.r[3]})});
  if(raw2){if(!noh)P.typeLine(cols.join(' '));P.say(vals.map(function(v){return v.join(' ')}));return}
  var wd=cols.map(function(c,k){return vals.reduce(function(m,v){return Math.max(m,vw(v[k]))},noh?0:c.length)});
  var R=[];if(!noh)R.push(cols.map(function(c,k){return k===cols.length-1?c:c.padEnd(wd[k])}).join(' '));
  vals.forEach(function(v){R.push(v.map(function(x,k){return k===cols.length-1?x:x+' '.repeat(wd[k]-vw(x))}).join(' '))});
  P.say(R);
});
cmd('namei',function(a,raw,w){
  var W=w.slice(1),lng=false,modes=false,owners=false,names=[],noSym=false;
  for(var i=0;i<W.length;i++){var x=W[i];
    if(x==='-V'||x==='--version'){P.typeLine('namei from util-linux 2.41.5');return}
    if(/^-[lmonvx]+$/.test(x)){if(/l/.test(x))lng=modes=owners=true;if(/m/.test(x))modes=true;if(/o/.test(x))owners=true;if(/n/.test(x))noSym=true;continue}
    if(x.charAt(0)==='-'&&x!=='-'){P.tryHelp('namei',"invalid option -- '"+x.charAt(1)+"'",1);return}
    names.push(x);
  }
  if(!names.length){P.tryHelp('namei','pathname argument is missing',1);return}
  var bad=false,R=[];
  function own(n){return String(n.owner||'root')}
  function grp(n){return String(n.group||(n.owner==='root'||!n.owner?'root':n.owner))}
  names.forEach(function(x){
    var rows=[];
    (function go(path,depth,hops,base){
      var abs=path.charAt(0)==='/',parts=path.split('/').filter(Boolean),at=abs?'/':base||P.st.cwd;
      if(abs)rows.push({n:P.find('/'),l:'/',d:depth,k:null});
      for(var k=0;k<parts.length;k++){
        var p=parts[k],full=P.norm((at==='/'?'':at)+'/'+p);
        var n=P.find(full,true,false,true),lk=n?linkTarget(full,n):(P.has(D.links,full)?D.links[full]:null);
        if(p==='..'){rows.push({n:P.find(full),l:'..',d:depth,k:null});at=full;continue}
        if(!n&&lk===null){rows.push({miss:true,l:p,d:depth});bad=true;return false}
        if(lk!==null&&!noSym){rows.push({n:n||{owner:'root'},l:p,d:depth,k:lk});if(hops>20)return false;if(!go(lk,depth+1,hops+1,P.dirOf(full)))return false;at=resolve(full,'m').p;continue}
        rows.push({n:n,l:p,d:depth,k:lk});at=full;
      }
      return true;
    })(x,0,0,null);
    var ow=rows.reduce(function(m,r){return r.miss?m:Math.max(m,own(r.n).length)},0),gw=rows.reduce(function(m,r){return r.miss?m:Math.max(m,grp(r.n).length)},0);
    R.push('f: '+x);
    rows.forEach(function(r){
      var ind=' '.repeat(2*r.d);
      if(r.miss){R.push((modes?' '.repeat(10+(owners?ow+gw+2:0))+' '+ind:' '+ind+'  ')+r.l+' - No such file or directory');return}
      var n=r.n,t=r.k!==null?'l':n.type==='d'?'d':n.dev?P.modeOf(n).charAt(0):'-';
      var m=modes?(r.k!==null?'lrwxrwxrwx':P.modeOf(n)):t,o=owners?' '+own(n).padEnd(ow)+' '+grp(n).padEnd(gw):'';
      R.push((modes?m+o+' '+ind:' '+ind+m+' ')+r.l+(r.k!==null?' -> '+r.k:''));
    });
  });
  P.say(R);if(bad)st(1);
});
cmd('mcookie',function(a,raw,w){var W=w.slice(1);if(W[0]==='-V'||W[0]==='--version'){P.typeLine('mcookie from util-linux 2.41.5');return}var s='';for(var i=0;i<32;i++)s+='0123456789abcdef'.charAt(Math.floor(Math.random()*16));P.typeLine(s)});
cmd('logger',function(a,raw,w){
  var W=w.slice(1);
  if(W[0]==='-V'||W[0]==='--version'){P.typeLine('logger from util-linux 2.41.5');return}
  for(var i=0;i<W.length;i++){if(/^-[pt]$|^--(priority|tag|id|server|port|socket|file)$/.test(W[i]))i++;else if(W[i].charAt(0)!=='-')break}
  if(i>=W.length&&!P.stdin())P.input([],function(){}); /* each line read from the terminal goes to the journal, until ^D */
  else if(i>=W.length)P.input([],function(){});
});

/* ---------- procps and psmisc: pgrep, pkill, pidof, pwdx, killall, pstree, fuser, vmstat, watch ---------- */
function procList(){ /* every process: pid, ppid, user, comm, full command; the shells and jobs of this terminal too */
  var R=P.procs().map(function(p){return {pid:p.pid,mine:p.mine,cmd:p.cmd}});
  var ppid={1:0,2:0,553:1,844:1,848:844,868:553},user={};
  R.forEach(function(p){p.ppid=ppid[p.pid]!==undefined?ppid[p.pid]:p.pid<200?2:1;p.comm=comm(p.cmd)});
  var up=868;
  (P.bourne&&P.bourne.shells?P.bourne.shells():[]).forEach(function(t){R.push({pid:t.pid,ppid:up,mine:true,cmd:t.bash?'bash':'sh',comm:t.bash?'bash':'sh'});up=t.pid});
  (P.jobs?P.jobs():[]).forEach(function(j){R.push({pid:j.pid,ppid:up,mine:true,cmd:j.cmd,comm:comm(j.cmd)})});
  return R;
}
function comm(c){var x=c.replace(/^-/,'').split(' ')[0].replace(/^.*\//,'').replace(/^\[(.*)\]$/,'$1');if(x==='init')x='systemd';if(/^sshd:/.test(c))x='sshd';return x.slice(0,15)}
function sigNum(s){var S={HUP:1,INT:2,QUIT:3,KILL:9,USR1:10,SEGV:11,USR2:12,PIPE:13,ALRM:14,TERM:15,CHLD:17,CONT:18,STOP:19,TSTP:20};s=String(s).toUpperCase().replace(/^SIG/,'');return /^\d+$/.test(s)?+s:S[s]}
function pgrepRun(me,W){
  var kill=me==='pkill',sig=15,i=0,o={};
  W=W.filter(function(x){var m;if(kill&&(m=/^-([A-Za-z]+|\d+)$/.exec(x))&&sigNum(m[1])!==undefined&&!/^-[lafxcnovu]+$/.test(x)){sig=sigNum(m[1]);return false}return true});
  var g=gopts(me,W,'lafxcnovu:U:t:d:e',['list-name','list-full','full','exact','count','newest','oldest','inverse','euid=','uid=','terminal=','delimiter=','echo','signal=','version'],'uUtd',null,function(t){P.tryHelp(me,t,2);return null});
  if(!g)return;
  if(g.o.version||g.o.V){P.typeLine(me+' from procps-ng 4.0.4');return}
  if(g.v.signal){var sv=sigNum(g.v.signal);if(sv===undefined){err(me+': Unknown signal "'+g.v.signal+'".');st(2);return}sig=sv}
  if(g.ops.length>1){P.tryHelp(me,'only one pattern can be provided',2);return}
  var users=g.v.u||g.v.U||g.v.euid||g.v.uid;
  if(!g.ops.length&&!users&&!g.v.t){P.tryHelp(me,'no matching criteria specified',2);return}
  var re;try{re=g.ops.length?new RegExp(g.o.x||g.o.exact?'^(?:'+g.ops[0]+')$':g.ops[0]):null}catch(e){err(me+': Invalid preceding regular expression');st(2);return}
  var me0=P.pidNow&&null,R=procList().filter(function(p){
    if(/^\[/.test(p.cmd)&&(g.o.f||g.o.full))return false;
    var hit=!re||re.test(g.o.f||g.o.full?p.cmd.replace(/^\[(.*)\]$/,'$1'):p.comm);
    if(users){var us=users.split(',');hit=hit&&us.indexOf(p.mine?P.st.user:(p.cmd.indexOf('systemd-timesyncd')>=0?'systemd-timesync':p.cmd.indexOf('dbus')>=0?'messagebus':p.cmd.indexOf('exim4')>=0?'Debian-exim':'root'))>=0}
    return (g.o.v||g.o.inverse)?!hit:hit;
  });
  if(g.o.n||g.o.newest)R=R.length?[R.reduce(function(m,p){return p.pid>m.pid?p:m})]:[];
  if(g.o.o||g.o.oldest)R=R.length?[R.reduce(function(m,p){return p.pid<m.pid?p:m})]:[];
  if(g.o.c||g.o.count){P.typeLine(String(R.length));if(!R.length)st(1);return}
  if(!R.length){st(1);return}
  if(!kill){
    var dl=g.v.d!==undefined?g.v.d:g.v.delimiter!==undefined?g.v.delimiter:'\n';
    var L=R.map(function(p){return p.pid+(g.o.a||g.o['list-full']?' '+p.cmd:g.o.l||g.o['list-name']?' '+p.comm:'')});
    if(dl==='\n')P.say(L);else P.typeLine(L.join(dl));
    return;
  }
  var any=false,failed=false;
  R.forEach(function(p){
    if(!p.mine&&!P.isRoot()){err('pkill: killing pid '+p.pid+' failed: Operation not permitted');failed=true;return}
    any=true;if(g.o.e||g.o.echo)P.typeLine(p.comm+' killed (pid '+p.pid+')');
    P.exec('kill -'+sig+' '+p.pid);
  });
  P.queue(function(){P.status(any?0:1)},true);
}
cmd('pgrep',function(a,raw,w){pgrepRun('pgrep',w.slice(1))});
cmd('pkill',function(a,raw,w){pgrepRun('pkill',w.slice(1))});
cmd('pidof',function(a,raw,w){
  var W=w.slice(1),single=false,omit=[],names=[];
  for(var i=0;i<W.length;i++){var x=W[i];if(x==='-s'){single=true;continue}if(/^-[cnxqwz]+$/.test(x))continue;if(x==='-o'){omit=omit.concat(W[++i].split(','));continue}if(/^-o/.test(x)){omit=omit.concat(x.slice(2).split(','));continue}
    if(x==='-V'){P.typeLine('pidof version 3.14');return}names.push(x)}
  var L=procList().filter(function(p){return names.some(function(n){return n===p.comm||n===p.cmd.split(' ')[0].replace(/^-/,'')||n.replace(/^.*\//,'')===p.comm&&n.indexOf('/')>=0})&&omit.indexOf(String(p.pid))<0}).map(function(p){return p.pid}).sort(function(x,y){return y-x});
  if(single)L=L.slice(0,1);
  if(!L.length){st(1);return}
  P.typeLine(L.join(' '));
});
cmd('pwdx',function(a,raw,w){
  var W=w.slice(1);if(W[0]==='-V'||W[0]==='--version'){P.typeLine('pwdx from procps-ng 4.0.4');return}
  if(!W.length){err('Usage:');err(' pwdx [options] pid...');st(1);return}
  var bad=false,L=procList();
  W.forEach(function(x){var pid=+x;if(!/^\d+$/.test(x)){err('pwdx: invalid process id: '+x);bad=true;return}
    var p=L.filter(function(e){return e.pid===pid})[0];
    if(!p){P.typeLine(x+': No such process');bad=true;return}
    if(!p.mine&&!P.isRoot()){P.typeLine(x+': Permission denied');bad=true;return}
    P.typeLine(x+': '+(p.pid===868||p.cmd==='bash'||p.cmd==='sh'||p.ppid>=868?P.st.cwd:p.pid===844||p.pid===848?'/':P.st.cwd));
  });
  if(bad)st(1);
});
var KU=['Usage: killall [OPTION]... [--] NAME...','       killall -l, --list','       killall -V, --version','','  -e,--exact          require exact match for very long names','  -I,--ignore-case    case insensitive process name match','  -g,--process-group  kill process group instead of process','  -y,--younger-than   kill processes younger than TIME','  -o,--older-than     kill processes older than TIME','  -i,--interactive    ask for confirmation before killing','  -l,--list           list all known signal names','  -q,--quiet          don\'t print complaints','  -r,--regexp         interpret NAME as an extended regular expression','  -s,--signal SIGNAL  send this signal instead of SIGTERM','  -u,--user USER      kill only process(es) running as USER','  -v,--verbose        report if the signal was successfully sent','  -V,--version        display version information','  -w,--wait           wait for processes to die','  -n,--ns PID         match processes that belong to the same namespaces','                      as PID','  -Z,--context REGEXP kill only process(es) having context','                      (must precede other arguments)','']; /* psmisc 23.7 killall's usage */
cmd('killall',function(a,raw,w){
  var W=w.slice(1),sig=15,names=[],quiet=false,verbose=false,exact=false,inter=false;
  for(var i=0;i<W.length;i++){var x=W[i],m;
    if(x==='-V'||x==='--version'){P.say(['killall (PSmisc) 23.7','Copyright (C) 1993-2024 Werner Almesberger and Craig Small','','PSmisc comes with ABSOLUTELY NO WARRANTY.','This is free software, and you are welcome to redistribute it under','the terms of the GNU General Public License.','For more information about these matters, see the files named COPYING.']);return}
    if(x==='-s'||x==='--signal'){sig=sigNum(W[++i]);continue}
    if(x==='-q'||x==='--quiet'){quiet=true;continue}if(x==='-v'||x==='--verbose'){verbose=true;continue}if(x==='-e'||x==='--exact'){exact=true;continue}if(x==='-i'||x==='--interactive'){inter=true;continue}
    if(x==='-l'||x==='--list'){P.say(['HUP INT QUIT ILL TRAP ABRT BUS FPE KILL USR1 SEGV USR2 PIPE ALRM TERM STKFLT','CHLD CONT STOP TSTP TTIN TTOU URG XCPU XFSZ VTALRM PROF WINCH POLL PWR SYS']);return}
    if((m=/^-([A-Z]+|\d+)$/.exec(x))&&sigNum(m[1])!==undefined){sig=sigNum(m[1]);continue}
    if(/^--./.test(x)&&!['exact','ignore-case','process-group','younger-than','older-than','interactive','list','quiet','regexp','signal','user','verbose','version','wait','ns','context'].some(function(l){return l.indexOf(x.slice(2).split('=')[0])===0})){
      KU.forEach(function(l){err(l)});st(1);return} /* psmisc 23.7: an unknown long option is its usage on the errors, nothing else (trixie) */
    if(/^-[^-]/.test(x)&&'eIgyoilqrsuvVwnZ'.indexOf(x.charAt(1))<0){err(x.slice(1)+': unknown signal; killall -l lists signals.');st(1);return} /* any other letter is taken for a signal's name */
    if(x==='--'){names=names.concat(W.slice(i+1));break}
    if(x.charAt(0)==='-')continue; /* its other options change nothing here */
    names.push(x);
  }
  if(!names.length){P.say(KU);st(1);return}
  var L=procList(),fail=false;
  names.forEach(function(nm){
    var hit=L.filter(function(p){return p.comm===nm.slice(0,15)||p.cmd.split(' ')[0]===nm});
    if(!hit.length){if(!quiet)err(nm+': no process found');fail=true;return}
    var done=0;
    hit.forEach(function(p){
      if(!p.mine&&!P.isRoot()){if(!quiet)err(nm+'('+p.pid+'): Operation not permitted');fail=true;return}
      done++;
      if(verbose)P.typeLine('Killed '+p.comm+'('+p.pid+') with signal '+sig);
      P.exec('kill -'+sig+' '+p.pid);
    });
    if(!done&&!quiet)err(nm+': no process found'); /* none it could signal: it says so too */
  });
  P.queue(function(){P.status(fail?1:0)},true);
});
/* psmisc 23.7's pstree, as its pstree.c draws this machine's processes: getopt_long's complaints by the name it was run by, then the
   usage (on the standard error, status 1); -V on the standard error wherever it comes; one PID or USER operand ("No such user name: x",
   "No processes found.", a second operand or a pid with more after it: the usage; a pid with no process: nothing); identical subtrees
   compacted as n*[...] unless -c, -p or -a; -n sorts by pid, -u shows where the user changes, -g process groups, -s a pid's parents,
   -T hides the threads, -a the arguments; lines cut at the width (COLUMNS, the terminal's, else 132) with + unless -l. UTF-8 lines only
   at a terminal in a UTF-8 locale (or -U), ASCII otherwise. -h, -H and -C age highlight nothing here, -N, -S and -Z add nothing, and
   -G draws as -U. pstree.x11 is the same program (trixie: psmisc 23.7's pstree.c; real runs in a trixie container) */
var PST={1:'systemd',236:'systemd-journal',268:'systemd-udevd',418:'systemd-timesyn',497:'dbus-daemon',498:'cron',503:'systemd-logind',541:'sshd',552:'agetty',553:'login',844:'systemd',848:'(sd-pam)'};
var PST_OWN={418:'systemd-timesync',497:'messagebus',820:'Debian-exim'}; /* the system users ps shows; the guest's own; root's the rest */
var PST_TID=443; /* systemd-timesyncd's one other thread */
var PST_LONG=[['arguments',0,'a'],['ascii',0,'A'],['compact-not',0,'c'],['color',1,'C'],['vt100',0,'G'],['highlight-all',0,'h'],['highlight-pid',1,'H'],
  ['long',0,'l'],['numeric-sort',0,'n'],['ns-sort',1,'N'],['show-pids',0,'p'],['show-pgids',0,'g'],['show-parents',0,'s'],['ns-changes',0,'S'],
  ['thread-names',0,'t'],['hide-threads',0,'T'],['uid-changes',0,'u'],['unicode',0,'U'],['version',0,'V'],['security-context',0,'Z']];
var PST_USAGE=["Usage: pstree [-acglpsStTuZ] [ -h | -H PID ] [ -n | -N type ]", "              [ -A | -G | -U ] [ PID | USER ]", "   or: pstree -V", "", "Display a tree of processes.", "", "  -a, --arguments     show command line arguments", "  -A, --ascii         use ASCII line drawing characters", "  -c, --compact-not   don't compact identical subtrees", "  -C, --color=TYPE    color process by attribute", "                      (age)", "  -g, --show-pgids    show process group ids; implies -c", "  -G, --vt100         use VT100 line drawing characters", "  -h, --highlight-all highlight current process and its ancestors", "  -H PID, --highlight-pid=PID", "                      highlight this process and its ancestors", "  -l, --long          don't truncate long lines", "  -n, --numeric-sort  sort output by PID", "  -N TYPE, --ns-sort=TYPE", "                      sort output by this namespace type", "                              (cgroup, ipc, mnt, net, pid, time, user, uts)", "  -p, --show-pids     show PIDs; implies -c", "  -s, --show-parents  show parents of the selected process", "  -S, --ns-changes    show namespace transitions", "  -t, --thread-names  show full thread names", "  -T, --hide-threads  hide threads, show only processes", "  -u, --uid-changes   show uid transitions", "  -U, --unicode       use UTF-8 (Unicode) line drawing characters", "  -V, --version       display version information", "  -Z, --security-context", "                      show security attributes", "", "  PID    start at this PID; default is 1 (init)", "  USER   show only trees rooted at processes of this user", ""];
var PST_VER=['pstree (PSmisc) 23.7','Copyright (C) 1993-2024 Werner Almesberger and Craig Small','','PSmisc comes with ABSOLUTELY NO WARRANTY.','This is free software, and you are welcome to redistribute it under','the terms of the GNU General Public License.','For more information about these matters, see the files named COPYING.'];
/* D.pstree(argv0, words, its own name): the tree's lines to write, or null when it has ended (its complaint said, its status set) */
D.pstree=function(z,W,self){
  var o={},ops=[],hl=0,i,x,E=D.envAll();
  function usage(t){if(t)err(z+': '+t);PST_USAGE.forEach(function(l){err(l)});st(1);return true}
  function opt(c,v){ /* one option, as main()'s switch takes it */
    if(c==='V'){PST_VER.forEach(function(l){err(l)});st(0);return true}
    if(c==='C'&&String(v).toLowerCase()!=='age')return usage();
    if(c==='N'&&!/^(cgroup|ipc|mnt|net|pid|time|user|uts)$/.test(v))return usage();
    if(c==='h'){if(hl)return usage();if(E.TERM)hl=-1}
    if(c==='H'){if(hl)return usage();if(!E.TERM){err('TERM is not set');st(1);return true}if(!(hl=parseInt(v,10)||0))return usage()}
    if(/[AGU]/.test(c))o.sym=c; /* the last of -A, -G and -U decides */
    o[c]=v===undefined?true:v;return false}
  for(i=0;i<W.length;i++){x=W[i];
    if(x==='--'){ops=ops.concat(W.slice(i+1));break}
    if(x.charAt(0)!=='-'||x==='-'){ops.push(x);continue}
    if(x.slice(0,2)==='--'){
      var eq=x.indexOf('='),nm=x.slice(2,eq<0?x.length:eq),val=eq<0?undefined:x.slice(eq+1),L=null,hits=[];
      PST_LONG.forEach(function(l){if(l[0]===nm)L=l;else if(l[0].indexOf(nm)===0)hits.push(l)});
      if(!L&&hits.length===1)L=hits[0];
      if(!L&&hits.length>1)return usage("option '"+x+"' is ambiguous; possibilities:"+hits.map(function(l){return " '--"+l[0]+"'"}).join('')),null;
      if(!L)return usage("unrecognized option '"+x+"'"),null;
      if(!L[1]&&val!==undefined)return usage("option '--"+L[0]+"' doesn't allow an argument"),null;
      if(L[1]&&val===undefined){if(i+1>=W.length)return usage("option '--"+L[0]+"' requires an argument"),null;val=W[++i]}
      if(opt(L[2],val))return null;continue}
    for(var j=1;j<x.length;j++){var c=x.charAt(j),k='aAcC:GhH:nN:pglsStTuUVZ'.indexOf(c),v;
      if(k<0||c===':')return usage("invalid option -- '"+c+"'"),null;
      if('aAcC:GhH:nN:pglsStTuUVZ'.charAt(k+1)===':'){v=x.slice(j+1);if(v===''){if(i+1>=W.length)return usage("option requires an argument -- '"+c+"'"),null;v=W[++i]}
        if(opt(c,v))return null;break}
      if(opt(c))return null}
  }
  var root=1,pidSet=false,user=null;
  if(ops.length===1){
    if(/^\d/.test(ops[0])){if(!/^\d+$/.test(ops[0]))return usage(),null;root=parseInt(ops[0],10);pidSet=true}
    else{user=ops[0];if(!P.colonRows('/etc/passwd').some(function(r){return r[0]===user})){err('No such user name: '+user);st(1);return null}}
  }else if(ops.length)return usage(),null;
  /* the process table, as read_proc() reads /proc: each process's name, parent, group, owner and command line, and the threads */
  var utf=o.sym?o.sym!=='A':!P.piped()&&/UTF-?8/i.test(E.LC_ALL||E.LC_CTYPE||E.LANG||''),pids=!!o.p,pgids=!!o.g,args=!!o.a,uc=!!o.u,byPid=!!o.n,trunc=!o.l,compact=!o.c&&!o.p;
  var Wd=/^(0x[0-9a-f]+|0[0-7]*|[1-9]\d*)$/i.test(E.COLUMNS||'')&&+E.COLUMNS>0?+E.COLUMNS:!P.piped()&&P.columns()||132;
  var S=utf?{e2:'  ',b2:'├─',v2:'│ ',l2:'└─',s3:'───',f3:'─┬─'}:{e2:'  ',b2:'|-',v2:'| ',l2:'`-',s3:'---',f3:'-+-'};
  var T={},list=[];
  function proc(pid){if(!T[pid]){T[pid]={pid:pid,comm:'?',kids:[],argv:[],user:'root',pgid:0};list.push(T[pid])}return T[pid]}
  function cmdline(s){ /* set_args(): the words after the first, as the kernel gives them (at most the width's worth) */
    var n=s.length;if(n>=Wd+1){s=s.slice(0,Wd);n=Wd}s=s.slice(0,n)+'\0';n++;
    var c=0;for(var q=0;q<n-1;q++)if(s.charAt(q)==='\0'){c++;while(s.charAt(q)==='\0'&&q<n-1)q++}
    if(!c)return [];return s.slice(s.indexOf('\0')+1).split('\0').slice(0,c)}
  var Lp=procList(),sh=Lp.filter(function(p){return p.mine&&(p.comm==='bash'||p.comm==='sh')}).reduce(function(m,p){return Math.max(m,p.pid)},868);
  Lp.push({pid:P.newPid?P.newPid():99999,ppid:sh,mine:true,comm:self.slice(0,15),cmd:[self].concat(W).join(' '),argv:[z].concat(W)});
  Lp.sort(function(a,b){return a.pid-b.pid});
  Lp.forEach(function(p){
    var me=proc(p.pid),kt=/^\[(.*)\]$/.exec(p.cmd);me.comm=PST[p.pid]||(kt?kt[1].slice(0,/^kworker\//.test(kt[1])?64:15):p.comm);me.user=p.mine?P.st.user:PST_OWN[p.pid]||'root';me.pgid=p.pid===848?844:p.pid;
    me.argv=/^\[/.test(p.cmd)?null:/^sshd:|^\(|^login -- /.test(p.cmd)?['']:cmdline((p.argv||p.cmd.split(' ')).join('\0')+'\0');me.ppid=p.pid===p.ppid?0:p.ppid;
    if(p.pid===418&&!o.T)[PST_TID].forEach(function(t){var th=proc(t);th.comm='{systemd-timesyn}';th.user=me.user;th.pgid=418;th.argv=[];th.thread=true;th.ppid=418});
  });
  function add(par,ch){ /* add_child(): by name (then as read), or by pid */
    var K=par.kids,at=0;while(at<K.length&&(byPid?K[at].pid<ch.pid:K[at].comm<=ch.comm))at++;K.splice(at,0,ch);ch.parent=par}
  list.slice().sort(function(a,b){return a.pid-b.pid}).forEach(function(p){if(p.ppid!==undefined&&p.pid!==0)add(proc(p.ppid),p)});
  function equal(a,b){if(a.comm!==b.comm||uc&&a.user!==b.user||a.kids.length!==b.kids.length)return false;for(var q=0;q<a.kids.length;q++)if(!equal(a.kids[q],b.kids[q]))return false;return true}
  /* dump_tree(), a character at a time: cur_x counts them, and past the width one + ends the line */
  var out=[],line='',cx=1,width=[],more=[],dumped=false;
  function ch(c){cx++;if(!trunc||cx<=Wd)line+=c;else if(cx===Wd+1)line+='+'}
  function str(s){for(var q=0;q<s.length;q++)ch(s.charAt(q))}
  function nl(){out.push(line);line='';cx=1}
  function oargs(s){var n=0,B=TE.encode(s);for(var q=0;q<B.length;q++){var b=B[q];if(b===92){str('\\\\');n+=2}else if(b>=32&&b<=126){ch(String.fromCharCode(b));n++}else{str('\\'+('00'+b.toString(8)).slice(-3));n+=4}}return n}
  function dump(cur,level,rep,leaf,last,prevUser,closing){
    if(!cur)return;
    var lvl,add=0,info=args?1:0,swapped=info,cl,off,K,q,next,cnt;
    if(!leaf)for(lvl=0;lvl<level;lvl++){str(' '.repeat(width[lvl]+1));str(lvl===level-1?(last?S.l2:S.b2):more[lvl+1]?S.v2:S.e2)}
    if(rep>=2){add=String(rep).length+2;str(rep+'*[')}
    if(swapped&&cur.argv===null)ch('(');
    cl=oargs(cur.comm);off=cx;
    if(pids){ch(info++?',':'(');str(String(cur.pid))}
    if(pgids){ch(info++?',':'(');str(String(cur.pgid))}
    if(uc&&prevUser!==cur.user){ch(info++?',':'(');str(cur.user)}
    if(swapped&&cur.argv===null||!swapped&&info)ch(')');
    if(args&&cur.argv)for(q=0;q<cur.argv.length;q++){
      if(q<cur.argv.length-1)ch(' ');
      var len=Array.from(TE.encode(cur.argv[q])).reduce(function(m,b){return m+(b>=32&&b<=126?1:4)},0);
      if(cx+len<=Wd-(q===cur.argv.length-1?0:4)||!trunc)oargs(cur.argv[q]);else{str('...');break}}
    if(args||!cur.kids.length){while(closing-->0)ch(']');nl()}
    more[level]=!last;
    K=cur.kids.slice();
    if(args){
      width[level]=swapped+(cl>1?0:-1);
      for(q=0;q<K.length;q++){var kid=K[q];cnt=0;
        if(compact&&kid.thread){for(var r=q+1;r<K.length;)if(equal(kid,K[r])){K.splice(r,1);cnt++}else r++;
          dump(kid,level+1,cnt+1,false,q===K.length-1,cur.user,closing+(cnt?2:1))}
        else dump(kid,level+1,1,false,q===K.length-1,cur.user,0)}
      return}
    width[level]=cl+cx-off+add;
    if(cx>=Wd&&trunc){str(S.f3);str('+');nl();return}
    for(q=0;q<K.length;q++){cnt=0;
      if(compact)for(var r2=q+1;r2<K.length;)if(equal(K[q],K[r2])){K.splice(r2,1);cnt++}else r2++;
      if(q===0)str(K.length>1?S.f3:S.s3);
      dump(K[q],level+1,cnt+1,q===0,q===K.length-1,cur.user,closing+(cnt?1:0))}
  }
  if(o.s&&pidSet){var cp=T[root];if(!cp){err('Process '+root+' not found.');st(1);return null}
    (function trim(c){var par=c.parent;if(!par)return;par.kids=[c];trim(par)})(cp);root=1}
  if(user!==null){(function byUser(c){if(c.user===user){if(dumped)out.push('');dump(c,0,1,true,true,user,0);dumped=true;return}c.kids.slice().forEach(byUser)})(T[1]);
    if(!dumped){err('No processes found.');st(1);return null}}
  else dump(T[root],0,1,true,true,'root',0);
  st(0);return out;
};
cmd('pstree',function(a,raw,w){var L=D.pstree(w&&w[0]||'pstree',w.slice(1),'pstree');if(L)P.say(L)});
cmd('fuser',function(a,raw,w){
  var W=w.slice(1),names=[],verbose=false,kill=false,mount=false;
  for(var i=0;i<W.length;i++){var x=W[i];
    if(x==='-V'||x==='--version'){P.say(['fuser (PSmisc) 23.7','Copyright (C) 1993-2024 Werner Almesberger and Craig Small','','PSmisc comes with ABSOLUTELY NO WARRANTY.','This is free software, and you are welcome to redistribute it under','the terms of the GNU General Public License.','For more information about these matters, see the files named COPYING.']);return}
    if(/^-[vkmiuawsMn]+$/.test(x)){if(/v/.test(x))verbose=true;if(/k/.test(x))kill=true;if(/m/.test(x))mount=true;if(/n$/.test(x))i++;continue}
    if(x.charAt(0)==='-'&&x!=='-'){continue}
    names.push(x);
  }
  if(!names.length){err('No process specification given');P.say(['Usage: fuser [-fIMuvw] [-a|-s] [-4|-6] [-c|-m|-n SPACE]','             [-k [-i] [-SIGNAL]] NAME...','       fuser -l','       fuser -V','Show which processes use the named files, sockets, or filesystems.']);st(1);return}
  var any=false,L=procList();
  names.forEach(function(x){
    var n=P.find(x);if(!n){err(x+': No such file or directory');return}
    var abs=P.norm(x),use=[];
    L.filter(function(p){return p.mine}).forEach(function(p){ /* what fuser may see: the processes of the one running it, their root and working directory */
      var sh=p.comm==='bash'||p.comm==='sh',cwd=sh?P.st.cwd:'/',a='';
      if(abs==='/'||mount)a+='r';
      if(abs===cwd||mount&&cwd)a+='c';
      if(a)use.push([p.pid,a,p.comm]);
    });
    if(verbose){
      P.typeLine('                     USER        PID ACCESS COMMAND');
      var first=true;
      if(abs==='/'){P.typeLine((x+':').padEnd(21)+'root     kernel mount /');first=false}
      use.forEach(function(u){P.typeLine((first?(x+':'):'').padEnd(21)+P.st.user.padEnd(9)+String(u[0]).padStart(6)+' '+('.'+(/r/.test(u[1])?'r':'.')+(/c/.test(u[1])?'c':'.')+'..')+' '+u[2]);first=false});
      if(use.length)any=true;return;
    }
    if(!use.length)return;
    any=true;
    var line=(abs+':').padEnd(20)+use.map(function(u){return String(u[0]).padStart(6)+u[1]}).join('');
    if(P.piped()){err((abs+':').padEnd(20)+use.map(function(u){return u[1]}).join(''));P.typeLine(use.map(function(u){return String(u[0]).padStart(6)}).join(''))} /* the pids go to the output, the rest to errors */
    else P.typeLine(line);
  });
  if(!any)st(1);
});
cmd('vmstat',function(a,raw,w){
  var W=w.slice(1);if(W[0]==='-V'||W[0]==='--version'){P.typeLine('vmstat from procps-ng 4.0.4');return}
  var M=D.mem,num=W.filter(function(x){return /^\d+$/.test(x)}).map(Number),delay=num[0],count=num[1]!==undefined?num[1]:delay?Infinity:1,wide=W.indexOf('-w')>=0||W.indexOf('--wide')>=0;
  function row(first){var bi=first?14:0,bo=first?23:Math.floor(Math.random()*8),us=first?1:0,sy=first?1:0,ws=first?0:0;
    return [2-(first?1:1),0].map(function(v){return String(v).padStart(2)}).join(' ')+' '+[0,M.MemFree,M.Buffers,M.Cached+M.SReclaimable].map(function(v){return String(v).padStart(6)}).join(' ')+' '+[0,0].map(function(v){return String(v).padStart(4)}).join(' ')+' '+[bi,bo].map(function(v){return String(v).padStart(5)}).join(' ')+' '+[first?38:31,first?71:52].map(function(v){return String(v).padStart(4)}).join(' ')+' '+[us,sy,100-us-sy,ws,0,0].map(function(v){return String(v).padStart(2)}).join(' ')}
  var H=['procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------',' r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu'];
  P.say(H.concat([row(true)]));
  var n=1;
  (function more(){if(n>=count)return;P.queue(function(){return P.sleep(delay*1000)});P.queue(function(){if(P.statusNow()===141)return;n++;P.typeLine(row(false));more()})})();
});
cmd('watch',function(a,raw,w){
  var W=w.slice(1),n=2,title=true,i=0;
  for(;i<W.length;i++){var x=W[i],m;
    if(x==='-v'||x==='--version'){P.typeLine('watch from procps-ng 4.0.4');return}
    if((m=/^(?:-n|--interval=?)(.*)$/.exec(x))&&/^(-n|--interval)/.test(x)){var v=m[1]!==''?m[1]:W[++i];n=parseFloat(v);if(isNaN(n)){err('watch: failed to parse argument: '+qf(v));st(1);return}if(n<0.1)n=0.1;continue}
    if(x==='-t'||x==='--no-title'){title=false;continue}
    if(/^-[bdepgcwxrq]+$/.test(x)||/^--(beep|differences|errexit|precise|chgexit|color|no-wrap|exec|no-rerun)/.test(x))continue;
    if(x==='--')continue;
    break;
  }
  var line=W.slice(i).join(' ');
  if(!line){P.say(['','Usage:',' watch [options] command','','Options:','  -b, --beep             beep if command has a non-zero exit','  -c, --color            interpret ANSI color and style sequences','  -C, --no-color         do not interpret ANSI color and style sequences','  -d, --differences[=<permanent>]','                         highlight changes between updates','  -e, --errexit          exit if command has a non-zero exit','  -g, --chgexit          exit when output from command changes','  -q, --equexit <cycles>','                         exit when output from command does not change','  -n, --interval <secs>  seconds to wait between updates','  -p, --precise          attempt run command in precise intervals','  -r, --no-rerun         do not rerun program on window resize','  -t, --no-title         turn off header','  -w, --no-wrap          turn off line wrapping','  -x, --exec             pass command to exec instead of "sh -c"','','  -h, --help     display this help and exit','  -v, --version  output version information and exit','','For more details see watch(1).']);st(1);return}
  if(P.piped()){} /* it draws on the terminal all the same */
  var tmp='/tmp/.watch.'+rnd(6),stop=false;
  function round(){
    P.exec(line+' > '+tmp+' 2>&1');
    P.queue(function(){
      var tn=P.find(tmp,true),L=tn?P.text(tn):[];if(tn)P.unlink(tmp);
      var now=P.now(),hdr='Every '+n.toFixed(1)+'s: '+line,right=P.st.hostname+': '+P.dateLine(now);
      P.program(function(S,done){
        var timer=null;
        function draw(){var c=S.cols,top=title?[(hdr.length+right.length+1>c?hdr.slice(0,Math.max(0,c-right.length-1)):hdr).padEnd(c-right.length)+right,'']:[];
          var body=[];L.forEach(function(l){l=P.detab?P.detab(l):l;while(l.length>c){body.push(l.slice(0,c));l=l.slice(c)}body.push(l)});
          S.draw(top.concat(body).slice(0,S.rows))}
        function end(){S.close();done()}
        timer=S.after(n*1000,end);
        draw();
        return {draw:draw,feed:function(k){if(k==='C-c'){stop=true;S.cancel(timer);end()}}};
      });
      P.queue(function(){if(!stop)round()});
    });
  }
  round();
});
})(window.Phosphor);
