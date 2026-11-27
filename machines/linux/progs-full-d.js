/* PHOSPHOR-9 terminal: machine "linux", more programs of trixie's packages that work here as they do on the server, run as the guest
   at its serial console: ncurses 6.5's captoinfo and infotocap (tic under other names; the compiler is progs-full-d2.js) and openssl
   3.5's c_rehash (Debian's: both subject hashes), perl 5.40's corelist (Module::CoreList's data is progs-full-d4.js) and util-linux 2.41's lsfd.
   Their messages are the programs' own, as each answers the guest on Debian 13.
   Loaded when one of them is first run. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
var F={};
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})}
function say(L){if(L.length)P.say(L)}
function st(n){P.queue(function(){P.status(n)})}

/* ---------- ncurses' captoinfo and infotocap: tic -I and tic -C, by the names they are run as ---------- */
['captoinfo','infotocap'].forEach(function(n){F[n]=function(a,raw,w){P.queue(function(){if(!D.ncProg)return P.load(['progs-full-d2.js'])});P.queue(function(){if(D.ncProg)D.ncProg(n,a,w&&w[0])})}});

/* ---------- X.509 for openssl's hashes: DER read, a name's canonical form (x509_name_canon, asn1_string_canon of OpenSSL 3.5's
   crypto/x509/x_name.c), SHA-1 and MD5 (as coreutils.js has them) ---------- */
function md5(b){
  var K=[],S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  for(var i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;
  var n=b.length,len=((n+8)>>6)+1<<6,m=new Uint8Array(len);m.set(b);m[n]=0x80;var bits=n*8;
  for(i=0;i<8;i++)m[len-8+i]=i<4?(bits>>>(8*i))&255:Math.floor(bits/4294967296/Math.pow(256,i-4))&255;
  var a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476,M=new Uint32Array(16);
  for(var o=0;o<len;o+=64){
    for(i=0;i<16;i++)M[i]=m[o+4*i]|m[o+4*i+1]<<8|m[o+4*i+2]<<16|m[o+4*i+3]<<24;
    var A=a0,B=b0,C=c0,Dd=d0;
    for(i=0;i<64;i++){var F,g;
      if(i<16){F=(B&C)|(~B&Dd);g=i}else if(i<32){F=(Dd&B)|(~Dd&C);g=(5*i+1)%16}else if(i<48){F=B^C^Dd;g=(3*i+5)%16}else{F=C^(B|~Dd);g=(7*i)%16}
      F=(F+A+K[i]+M[g])>>>0;A=Dd;Dd=C;C=B;B=(B+((F<<S[i])|(F>>>(32-S[i]))))>>>0}
    a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+Dd)>>>0}
  var r=[];[a0,b0,c0,d0].forEach(function(x){for(var j=0;j<4;j++)r.push((x>>>(8*j))&255)});return r}
function sha1(b){
  var n=b.length,len=Math.ceil((n+9)/64)*64,m=new Uint8Array(len);m.set(b);m[n]=0x80;var bits=n*8;
  for(var i=0;i<8;i++)m[len-1-i]=i<4?(bits>>>(8*i))&255:Math.floor(bits/4294967296/Math.pow(256,i-4))&255;
  var H=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],W=new Array(80);
  for(var o=0;o<len;o+=64){
    for(i=0;i<16;i++)W[i]=m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3];
    for(;i<80;i++){var x=W[i-3]^W[i-8]^W[i-14]^W[i-16];W[i]=x<<1|x>>>31}
    var a=H[0],bb=H[1],c=H[2],d=H[3],e=H[4];
    for(i=0;i<80;i++){var f,k;if(i<20){f=(bb&c)|(~bb&d);k=0x5a827999}else if(i<40){f=bb^c^d;k=0x6ed9eba1}else if(i<60){f=(bb&c)|(bb&d)|(c&d);k=0x8f1bbcdc}else{f=bb^c^d;k=0xca62c1d6}
      var t=((a<<5|a>>>27)+f+e+k+W[i])|0;e=d;d=c;c=bb<<30|bb>>>2;bb=a;a=t}
    H[0]=H[0]+a|0;H[1]=H[1]+bb|0;H[2]=H[2]+c|0;H[3]=H[3]+d|0;H[4]=H[4]+e|0}
  var r=[];H.forEach(function(x){for(var j=3;j>=0;j--)r.push((x>>>(8*j))&255)});return r}
function der(u,p){ /* one TLV at p: {tag, start, hdr, len, end} or null */
  if(p+2>u.length)return null;var tag=u[p],l=u[p+1],q=p+2;
  if(l&0x80){var nb=l&0x7f;if(!nb||nb>4||q+nb>u.length)return null;l=0;for(var i=0;i<nb;i++)l=l*256+u[q++]}
  if(q+l>u.length)return null;return {tag:tag,start:p,hdr:q-p,len:l,end:q+l}}
function kids(u,t){var r=[],p=t.start+t.hdr;while(p<t.end){var k=der(u,p);if(!k||k.end>t.end)return null;r.push(k);p=k.end}return r}
function derLen(n){if(n<128)return [n];var b=[];while(n){b.unshift(n&255);n=Math.floor(n/256)}return [0x80|b.length].concat(b)}
function tlv(tag,body){return [tag].concat(derLen(body.length),body)}
function utf8(cp){var o=[];cp.forEach(function(c){if(c<0x80)o.push(c);else if(c<0x800)o.push(0xc0|c>>6,0x80|c&63);else if(c<0x10000)o.push(0xe0|c>>12,0x80|c>>6&63,0x80|c&63);else o.push(0xf0|c>>18,0x80|c>>12&63,0x80|c>>6&63,0x80|c&63)});return o}
function canonValue(u,v){ /* asn1_string_canon: the printable kinds as lower-case UTF-8 with their spaces collapsed, anything else as it is */
  var b=Array.prototype.slice.call(u,v.start+v.hdr,v.end),t=v.tag,s;
  if(t===0x0c)s=b;else if(t===0x13||t===0x14||t===0x16||t===0x1a)s=utf8(b);
  else if(t===0x1e){var cp=[];for(var i=0;i+1<b.length;i+=2)cp.push(b[i]<<8|b[i+1]);s=utf8(cp)}
  else if(t===0x1c){var cq=[];for(var j=0;j+3<b.length;j+=4)cq.push((b[j]<<24|b[j+1]<<16|b[j+2]<<8|b[j+3])>>>0);s=utf8(cq)}
  else return Array.prototype.slice.call(u,v.start,v.end);
  function sp(c){return c===32||(c>=9&&c<=13)}
  var f=0,e=s.length;while(f<e&&sp(s[f]))f++;while(e>f&&sp(s[e-1]))e--;
  var o=[],i2=f;while(i2<e){var c=s[i2];if(c>=0x80){o.push(c);i2++}else if(sp(c)){o.push(32);do{i2++}while(i2<e&&sp(s[i2]))}else{o.push(c>=65&&c<=90?c+32:c);i2++}}
  return tlv(0x0c,o)}
function nameHashes(u,name){ /* X509_NAME_hash_ex (SHA-1 of the canonical form) and X509_NAME_hash_old (MD5 of the DER) */
  var rdns=kids(u,name);if(!rdns)return null;var canon=[];
  for(var i=0;i<rdns.length;i++){var avas=kids(u,rdns[i]);if(!avas)return null;
    var enc=avas.map(function(a){var x=kids(u,a);if(!x||x.length<2)return null;return tlv(0x30,Array.prototype.slice.call(u,x[0].start,x[0].end).concat(canonValue(u,x[1])))});
    if(enc.some(function(e){return !e}))return null;
    enc.sort(function(a,b){for(var k=0;k<Math.min(a.length,b.length);k++)if(a[k]!==b[k])return a[k]-b[k];return a.length-b.length});
    var set=[];enc.forEach(function(e){for(var z=0;z<e.length;z++)set.push(e[z])});set=tlv(0x31,set);for(var z=0;z<set.length;z++)canon.push(set[z])}
  function h(d){return ('0000000'+((d[0]|d[1]<<8|d[2]<<16|d[3]<<24)>>>0).toString(16)).slice(-8)}
  return {hash:h(sha1(canon)),old:h(md5(Array.prototype.slice.call(u,name.start,name.end)))}}
var PEMC={t:null,r:null};
function pemBlocks(text){ /* the blocks /-----BEGIN ([^\n]*?)-----\n?([\s\S]*?)-----END \1-----/g finds, in one pass over the text: a BEGIN's label ends at
     a "-----" on its line (the first 8 tried, shortest first), and its block at the first END after it with the same label */
  if(PEMC.t===text)return PEMC.r;
  var n=text.length,r=[],CAP=8,B=[],E=[],p;
  for(p=text.indexOf('-----BEGIN ');p>=0;p=text.indexOf('-----BEGIN ',p+11))B.push(p);
  if(B.length)for(p=text.indexOf('-----END ');p>=0;p=text.indexOf('-----END ',p+9))E.push(p);
  if(B.length&&E.length){
    var M=1<<25,PR=33554393,BS=256+Math.floor(Math.random()*(PR-512)),H=new Int32Array(n+1),PW=new Int32Array(n+1),i,k;PW[0]=1;
    for(i=0;i<n;i++){H[i+1]=(H[i]*BS+text.charCodeAt(i))%PR;PW[i+1]=PW[i]*BS%PR}
    var key=function(s,q){var h=(H[q]-H[s]*PW[q-s]%PR+PR)%PR;return h+((q-s)&31)*M};
    var cands=function(list,off,each){var nl=-1;list.forEach(function(m,x){var s=m+off,c=0;if(nl<s){nl=text.indexOf('\n',s);if(nl<0)nl=n}
      for(var q=text.indexOf('-----',s);q>=0&&q<nl&&c<CAP;q=text.indexOf('-----',q+1),c++)each(x,s,q)})};
    var CB=B.map(function(){return []}),want=new Set(),ends=new Map();
    cands(B,11,function(x,s,q){var kq=key(s,q);CB[x].push(q,kq);want.add(kq)});
    cands(E,9,function(x,s,q){var kq=key(s,q);if(!want.has(kq))return;var l=ends.get(kq);if(l)l.push(E[x]);else ends.set(kq,[E[x]])});
    var pos=0;
    for(i=0;i<B.length;i++){if(B[i]<pos)continue;var s=B[i]+11,cb=CB[i];
      for(k=0;k<cb.length;k+=2){var q=cb[k],l=ends.get(cb[k+1]);if(!l)continue;var len=q-s,b=q+5;if(text.charAt(b)==='\n')b++;
        var lo=0,hi=l.length;while(lo<hi){var mid=(lo+hi)>>1;if(l[mid]<b)lo=mid+1;else hi=mid}
        for(;lo<l.length;lo++){var e=l[lo];if(text.startsWith('-----',e+9+len)&&text.substr(e+9,len)===text.substr(s,len))break}
        if(lo<l.length){r.push({label:text.substr(s,len),body:text.slice(b,e)});pos=e+9+len+5;break}}}
  }
  PEMC.t=text;PEMC.r=r;return r}
function b64(s){s=s.replace(/[\s]/g,'');if(/[^A-Za-z0-9+\/=]/.test(s))return null;try{var t=atob(s),u=new Uint8Array(t.length);for(var i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u}catch(e){return null}}
function x509Of(text,crl){ /* openssl x509 (or crl) -in: the first certificate (CRL) of the file, as {der, name}, or the error it prints */
  var want=crl?/^X509 CRL$/:/^(X509 |TRUSTED |)CERTIFICATE$/,bl=pemBlocks(text),seen=bl.length>0;
  for(var i=0;i<bl.length;i++){if(!want.test(bl[i].label))continue;var u=b64(bl[i].body);if(!u)continue;
    var top=der(u,0);if(!top||top.tag!==0x30)continue;var k=kids(u,top);if(!k||k.length<3||k[0].tag!==0x30)continue;
    var tb=kids(u,k[0]);if(!tb)continue;var j=0;
    if(crl){if(tb[j]&&tb[j].tag===0x02)j++;j++;var nm=tb[j];if(!nm||nm.tag!==0x30)continue;return {der:u.subarray(0,top.end),name:nm,u:u}}
    if(tb[j]&&tb[j].tag===0xa0)j++;j+=2;var iss=tb[j],sub=tb[j+2];if(!iss||!sub||sub.tag!==0x30||iss.tag!==0x30||!tb[j+1]||tb[j+1].tag!==0x30)continue;
    return {der:u.subarray(0,top.end),name:sub,u:u}}
  var tid='40'+('0000000000'+Math.floor(Math.random()*0xffffffffff).toString(16).toUpperCase()).slice(-10)+'0000';
  return {err:'Could not find '+(crl?'CRL':'certificate')+' from %s'+(seen?'\n'+tid+':error:1608010C:STORE routines:ossl_store_handle_load_result:unsupported:../crypto/store/store_result.c:160:provider=default':'')}}

/* ---------- openssl 3.5's c_rehash, as Debian ships it: links by each certificate's subject hash and its old (MD5) hash, CRLs by
   their issuer's, in each folder named (or $SSL_CERT_DIR, or /usr/lib/ssl/certs) ---------- */
F.c_rehash=function(a){
  var verbose=0,removelinks=true,i=0;
  while(i<a.length&&/^-/.test(a[i])){var flag=a[i++];if(flag==='--')break;
    if(flag==='-h'||flag==='-help'){say(['Usage: c_rehash [-old] [-h] [-help] [-v] [dirs...]','   -old use old-style digest','   -h or -help print this help text','   -v print files removed and linked']);st(0);return}
    else if(flag==='-n')removelinks=false;else if(flag==='-v')verbose++;else{err('Usage error; try -h.');st(1);return}}
  var dirs=a.slice(i),E=D.envAll();if(!dirs.length)dirs=E.SSL_CERT_DIR?E.SSL_CERT_DIR.split(':'):['/usr/lib/ssl/certs'];
  var errors=0;
  P.queue(function(){ /* the texts of the system's certificates, if any are to be read */
    var need=[];dirs.forEach(function(d){var n=P.find(d);if(n&&n.type==='d')Object.keys(n.kids).forEach(function(k){var f=P.find(P.norm(d)+'/'+k);if(f&&f.later)need=need.concat(f.later)})});
    if(need.length)return P.load(need)});
  P.queue(function(){
    dirs.forEach(function(d){
      var n=P.find(d);if(!n||n.type!=='d')return;
      if(!P.mayPut(n)){P.typeLine('Skipping '+d+", can't write");errors++;return}
      hashDir(d,n)});
    st(errors&255)});
  function hashDir(d,n){
    P.typeLine('Doing '+d);
    var base=P.norm(d),list=['.','..'].concat(Object.keys(n.kids)).sort(function(x,y){return x<y?-1:x>y?1:0}),hl={};
    function at(k){return base+'/'+k}
    if(removelinks)list.filter(function(k){return /^[\da-f]+\.r?\d+$/.test(k)}).forEach(function(k){var l=P.find(at(k),true,false,true);
      if(l&&l.type==='s'){if(verbose)P.typeLine('unlink '+k);P.unlink(at(k))}});
    list.filter(function(k){return /\.(pem|crt|cer|crl)$/.test(k)}).forEach(function(k){
      var f=P.unread(P.find(at(k))),text=f&&f.type==='f'&&!f.prot?D.TD.decode(D.bytesOf(P.text(f))):'',cert=false,crl=false;
      text.split('\n').some(function(l){var m=/^-----BEGIN (.*)-----/.exec(l);if(m){if(/^(X509 |TRUSTED |)CERTIFICATE$/.test(m[1])){cert=true;if(crl)return true}else if(m[1]==='X509 CRL'){crl=true;if(cert)return true}}return false});
      if(!cert&&!crl){err('WARNING: '+k+' does not contain a certificate or CRL: skipping');return}
      if(cert){link(k,text,false,'hash');link(k,text,false,'old')}
      if(crl){link(k,text,true,'hash');link(k,text,true,'old')}});
    function link(k,text,isCrl,which){
      var x=x509Of(text,isCrl);if(x.err){err(x.err.replace('%s',k));return}
      var hs=nameHashes(x.u,x.name);if(!hs)return;
      var hash=hs[which],fp=sha1(x.der).join(','),suffix=0,mark=isCrl?'r':'';
      while(P.has(hl,hash+'.'+mark+suffix)){if(hl[hash+'.'+mark+suffix]===fp){err('WARNING: Skipping duplicate '+(isCrl?'CRL':'certificate')+' '+k);return}suffix++}
      hash+='.'+mark+suffix;
      if(verbose)P.typeLine('link '+k+' -> '+hash);
      if(!P.find(at(hash),true,false,true)&&P.canWrite(at(hash)))P.symlink(at(hash),k,'lrwxrwxrwx'); /* symlink(2) does not replace what is there */
      hl[hash]=fp}
  }
};

/* ---------- perl 5.40's corelist: what Module::CoreList 5.20250118_40 knows (progs-full-d4.js), the script's own logic ---------- */
var CL=null;
function clData(){ /* each perl's modules (and utilities) from the deltas, with the aliases Module::CoreList makes (5.000, 5.010000 ...) */
  if(CL)return CL;var d=D.coreList,N=d.names;
  function undelta(list,alias){var V={},prev={};list.forEach(function(e){var h=Object.assign(Object.create(null),prev);
      for(var i=0;i<e[1].length;i+=2)h[N[e[1][i]]]=e[1][i+1];e[2].forEach(function(k){delete h[N[k]]});V[e[0]]=h;prev=h});
    Object.keys(alias).forEach(function(a){V[a]=V[alias[a]]});return V}
  function byName(o){var r=Object.create(null);Object.keys(o).forEach(function(k){r[N[+k]]=o[k]});return r}
  var bug=Object.create(null);Object.keys(d.bug).forEach(function(k){bug[N[+k]]=d.bt[d.bug[k]]});
  CL={version:undelta(d.version,d.valias),utils:undelta(d.utils,d.ualias),released:d.released,deprecated:byName(d.deprecated),upstream:byName(d.upstream),bug:bug,fb:d.fb,feature:d.feature,help:d.help};
  return CL}
function pnum(v){ /* a perl version as $] has it, as perl prints the number */
  v=String(v);var m;
  if(/\..+\./.test(v)){var p=v.replace(/^v/,'').split('.');v=p[0]+'.'+p.slice(1).map(function(x){return ('000'+(parseInt(x,10)||0)).slice(-3)}).join('')}
  m=/^\s*[+-]?(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/.exec(v);var n=m?parseFloat(m[0]):0;
  return String(n)} /* JS writes these as perl's %.15g does */
function pfmt(v){ /* format_perl_version: v5.x.y from 5.006 on (version->normal) */
  if(+v<5.006)return String(v);var s=String(v),k=s.indexOf('.'),i=k<0?s:s.slice(0,k),f=k<0?'':s.slice(k+1);
  while(f.length%3)f+='0';var g=[];for(var j=0;j<f.length;j+=3)g.push(+f.substr(j,3));while(g.length<2)g.push(0);return 'v'+(+i)+'.'+g.join('.')}
function perlCmp(a,b){return a<b?-1:a>b?1:0}
function shuffled(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a} /* perl's hash order: a new one each run */
function byDate(R,list){return shuffled(list).map(function(x,i){return [x,i]}).sort(function(A,B){var a=R[A[0]],b=R[B[0]],qa=a.charAt(0)==='?',qb=b.charAt(0)==='?';
  var c=qa?(qb?0:1):qb?-1:perlCmp(a,b);return c||A[1]-B[1]}).map(function(x){return x[0]})}
F.corelist=function(a){
  P.queue(function(){if(!D.coreList)return P.load(['progs-full-d4.js'])});
  P.queue(function(){if(D.coreList)corelist(a)});
};
function corelist(argv){
  var C=clData(),O={},ARGV=[],i,out=[],when=Object.keys(C.released).map(function(k){return C.released[k]}).sort(perlCmp).pop();
  function pr(s){out.push(s)}
  function flush(){if(out.length){var t=out.join('');out=[];say(t.replace(/\n$/,'').split('\n'))}}
  function die(m){flush();err(m.replace(/\n$/,''));st(255);throw 0}
  function warn(m){flush();err(m.replace(/\n$/,''))}
  function exit(n){flush();st(n);throw 0}
  /* Getopt::Long: help|?! man! r|release:s v|version:s a! d diff|D utils feature|f u|upstream, no_ignore_case, options anywhere */
  var SPEC=[['help',['help','?'],'!'],['man',['man'],'!'],['r',['r','release'],':s'],['v',['v','version'],':s'],['a',['a'],'!'],['d',['d'],''],['diff',['diff','D'],''],['utils',['utils'],''],['feature',['feature','f'],''],['u',['u','upstream'],'']];
  function opt(name){var hit=[],neg=false;
    SPEC.forEach(function(s){s[1].forEach(function(n){if(n===name)hit=[[s,false]].concat(hit.filter(function(h){return h[0]!==s}))})});
    if(hit.length&&hit[0][0][1].indexOf(name)>=0)return hit[0];
    var c=[];SPEC.forEach(function(s){s[1].forEach(function(n){if(n.length>1&&n.indexOf(name)===0&&!c.some(function(x){return x[0]===s}))c.push([s,false])});
      if(s[2]==='!')s[1].forEach(function(n){if(('no'+n).indexOf(name)===0&&name.length>2||('no-'+n).indexOf(name)===0&&name.length>3)if(!c.some(function(x){return x[0]===s}))c.push([s,true])})});
    if(c.length===1)return c[0];if(c.length>1)return 'amb';return null}
  try{
    for(i=0;i<argv.length;i++){var x=argv[i];
      if(x==='--'){ARGV=ARGV.concat(argv.slice(i+1));break}
      var m=/^--?([^=]+)(?:=([\s\S]*))?$/.exec(x);
      if(!m||x==='-'){ARGV.push(x);continue}
      var o=opt(m[1]);
      if(o==='amb'){warn('Option '+m[1]+' is ambiguous ('+SPEC.filter(function(s){return s[1].some(function(n){return n.indexOf(m[1])===0})}).map(function(s){return s[1].filter(function(n){return n.indexOf(m[1])===0})[0]}).join(', ')+')');continue}
      if(!o){warn('Unknown option: '+m[1]);continue}
      var s0=o[0];
      if(s0[2]===':s'){var v=m[2]!==undefined?m[2]:(i+1<argv.length&&!/^-./.test(argv[i+1])?argv[++i]:'');O[s0[0]]=v}
      else if(m[2]!==undefined){warn('Option '+m[1]+' does not take an argument');continue}
      else O[s0[0]]=o[1]?0:1}
    if(O.help){say(C.help);st(1);return}
    if(O.man){err('You need to install the perl-doc package to use this program.');st(1);return}
    var V=C.version,R=C.released;
    function keysSorted(h){return Object.keys(h).sort(perlCmp)}
    function find_version(v){return v!=null&&P.has(V,v)?V[v]:null}
    function maxlen(h){var mx=0;Object.keys(h).forEach(function(k){if(k.length>mx)mx=k.length});return mx}
    function pad(s,n){s=String(s);while(s.length<n)s+=' ';return s}
    function lpad(s,n){s=String(s);while(s.length<n)s=' '+s;return s}
    if('r' in O){
      if(!O.r){pr('\nModule::CoreList has release info for the following perl versions:\n');var ml=maxlen(R);
        keysSorted(R).filter(function(k){return !/0[01]0$/.test(k)}).forEach(function(k){pr(pad(pfmt(k),ml)+'    '+R[k]+'\n')});pr('\n');exit(0)}
      var nr=pnum(O.r);if(!find_version(nr)){pr('\nModule::CoreList has no info on perl '+O.r+'\n\n');exit(1)}
      pr('Perl '+pfmt(nr)+' was released on '+R[nr]+'\n\n');exit(0)}
    if('v' in O){
      if(!O.v){pr('\nModule::CoreList has info on the following perl versions:\n');keysSorted(V).filter(function(k){return !/0[01]0$/.test(k)}).forEach(function(k){pr(pfmt(k)+'\n')});pr('\n');exit(0)}
      var nv=pnum(O.v);
      if(O.utils){var U=C.utils[nv],ul=U?Object.keys(U):[];
        if(!ul.length){pr('\nModule::CoreList::Utils has no info on perl '+nv+'\n\n');exit(1)}
        pr('\nThe following utilities were in perl '+pfmt(nv)+' CORE\n');ul.sort(function(a,b){return perlCmp(a.toLowerCase(),b.toLowerCase())}).forEach(function(u){pr(u+'\n')});pr('\n');exit(0)}
      var vh=find_version(nv);if(!vh){pr('\nModule::CoreList has no info on perl '+O.v+'\n\n');exit(1)}
      if(!ARGV.length){pr('\nThe following modules were in perl '+O.v+' CORE\n');var mm=maxlen(vh);keysSorted(vh).forEach(function(k){pr(pad(k,mm)+'  '+(vh[k]||'')+'\n')});pr('\n');exit(0)}}
    if(O.diff){
      if(ARGV.length!==2)die('\nprovide exactly two perl core versions to diff with --diff\n');
      var ov=pnum(ARGV[0]),nw=pnum(ARGV[1]);
      if(!find_version(ov)){pr('\nModule::CoreList has no info on perl '+ARGV[0]+'\n\n');exit(1)}
      if(!find_version(nw)){pr('\nModule::CoreList has no info on perl '+ARGV[1]+'\n\n');exit(1)}
      var L=V[ov],Rr=V[nw],U2=Object.create(null);Object.keys(L).concat(Object.keys(Rr)).forEach(function(k){U2[k]=1});
      Object.keys(U2).sort(perlCmp).forEach(function(lib){
        var lhs=lib in L?(L[lib]!=null?L[lib]:'(undef)'):'(absent)',rhs=lib in Rr?(Rr[lib]!=null?Rr[lib]:'(undef)'):'(absent)';if(lhs===rhs)return;
        var was=!(lib in L)?'(absent)':L[lib]==null?'(undef)':L[lib],now=!(lib in Rr)?'(absent)':Rr[lib]==null?'(undef)':Rr[lib];
        pr(pad(lib,35)+' '+lpad(was,10)+' '+lpad(now,10)+'\n')});
      exit(0)}
    if(O.utils){
      if(!ARGV.length)die('\nprovide at least one utility name to --utils\n');
      if(O.a)warn('\n-a has no effect when --utils is used\n');if(O.diff)warn('\n--diff has no effect when --utils is used\n');if(O.u)warn('\n--upstream, or -u, has no effect when --utils is used\n');
      pr('\nData for '+when+'\n');
      ARGV.forEach(function(ut){
        var raw=Object.keys(C.utils).filter(function(k){return ut in C.utils[k]&&P.has(R,k)});
        var rel=raw.length?(O.d?byDate(R,raw)[0]:raw.slice().sort(perlCmp)[0]):null,rem=null;
        if(raw.length){var ps=raw.slice().sort(perlCmp),last=ps.pop(),rm=Object.keys(C.utils).sort(perlCmp).filter(function(k){return +k>+last});rem=rm.length?(O.d?byDate(R,rm)[0]:rm[0]):null}
        if(rel)pr(ut+' was first released with perl '+pfmt(rel)+(rem?' and later removed in '+pfmt(rem):'')+'\n');else pr(ut+' was not in CORE (or so I think)\n')});
      exit(0)}
    if(O.feature){
      if(!ARGV.length)die('\nprovide at least one feature name to --feature\n');
      var f2v=Object.create(null);
      Object.keys(C.fb).filter(function(k){return !/[^0-9.]/.test(k)}).map(function(k){return [k,+pnum(k)]}).sort(function(a,b){return b[1]-a[1]}).forEach(function(b){
        C.fb[b[0]].forEach(function(f){f2v[f]=/^\d\.\d+$/.test(b[0])?b[0]+'.0':b[0]})});
      Object.keys(C.feature).forEach(function(n){var iname=C.feature[n].replace(/^feature_/,'');if(f2v[n])f2v[iname]=f2v[n]});
      pr('\nData for '+when+'\n');
      ARGV.forEach(function(f){pr('feature "'+f+'" '+(f in f2v?'was first released with the perl '+pfmt(pnum(f2v[f]))+' feature bundle\n':"doesn't exist (or so I think)\n"))});
      exit(0)}
    if(!ARGV.length){say(C.help);st(0);return}
    function first_raw(mod,ver){return Object.keys(V).filter(function(k){return ver?V[k][mod]!=null&&String(V[k][mod])>=ver:mod in V[k]})}
    function removed(mod,bydate){var ps=first_raw(mod).sort(perlCmp);if(!ps.length)return null;var last=ps.pop(),rm=Object.keys(V).sort(perlCmp).filter(function(k){return +k>+last});
      if(bydate)rm=byDate(R,rm);return rm.length?rm[0]:null}
    function module_version(mod,ver){
      if(O.v){var h=find_version(pnum(O.v));pr(mod+' '+(h[mod]||'undef')+'\n');return}
      var raw=first_raw(mod,ver),ret=raw.length?(O.d?byDate(R,raw)[0]:raw.sort(perlCmp)[0]):null,msg=mod+(ver?' '+ver:''),rem=removed(mod,!!O.d);
      pr('\nData for '+when+'\n');
      if(ret!=null){var dep=C.deprecated[mod];msg+=' was '+(ver?'':'first ')+'released with perl '+pfmt(ret);
        if(dep)msg+=(rem?',':' and')+' deprecated (will be CPAN-only) in '+pfmt(dep);if(rem)msg+=' and removed from '+pfmt(rem)}
      else msg+=' was not in CORE (or so I think)';
      pr(msg+'\n');
      if(ret!=null&&'u' in O){var up=C.upstream[mod]||'undef';pr('upstream: '+up+'\n');if(up!=='blead')pr('bug tracker: '+(C.bug[mod]||'unknown')+'\n')}
      if(ret!=null&&O.a){keysSorted(V).filter(function(k){return !/0[01]0$/.test(k)}).forEach(function(k){if(!(mod in V[k]))return;pr('  '+pad(pfmt(k),10)+' '+pad(V[k][mod]||'undef',10)+'\n')});pr('\n')}}
    while(ARGV.length){var mod,ver;
      if(/=/.test(ARGV[0])){var sp=ARGV.shift().split('=');mod=sp[0];ver=sp[1]}else{mod=ARGV.shift();ver=ARGV.length&&/^\d/.test(ARGV[0])?ARGV.shift():''}
      var rm2=/^\/(.*)\/([imosx]*)$/.exec(mod);
      if(!rm2){module_version(mod,ver);continue}
      var re;try{var src=rm2[1],fl=rm2[2];if(/x/.test(fl))src=src.replace(/\\#/g,'\0').replace(/#.*$/gm,'').replace(/\s+/g,'').replace(/\0/g,'\\#');re=D.safeRe(src,fl.replace(/[ox]/g,''))}
      catch(e){var em=/Unterminated group|Invalid regular expression: .*: Unterminated group/.test(e.message)?'Unmatched ( in regex':/Unmatched '\)'/.test(e.message)?'Unmatched ) in regex':/Nothing to repeat/.test(e.message)?'Quantifier follows nothing in regex':/Unterminated character class/.test(e.message)?'Unmatched [ in regex':e.message;
        warn('\n'+mod+'  is a bad regex: '+em+'\n');continue}
      var found=Object.create(null);Object.keys(V).forEach(function(k){Object.keys(V[k]).forEach(function(n){if(re.test(n))found[n]=1})});
      var ms=Object.keys(found).sort(perlCmp);
      if(ms.length)ms.forEach(function(n){module_version(n,ver)});else pr('\n'+mod+' '+(ver||'')+' has no match in CORE (or so I think)\n')}
    exit(0);
  }catch(e){if(e!==0)throw e}
}

/* ---------- util-linux 2.41's lsfd: the open files of this server's processes, as the guest sees them (its own in full, everyone
   else's as readlink's EACCES), the rows of each kind as a booted trixie shows them, with this machine's processes, files and
   inodes; libsmartcols' table, raw and JSON forms; the filter language of -Q and the counters of --summary ---------- */
/* ---------- libsmartcols 2.41 (util-linux): a table printed as lsfd prints it: the columns' widths (calculate.c's
   __scols_calculate, with its stages of reduction on a terminal), and the table, raw and JSON forms ---------- */
function scolsWidths(cols,rows,o){ /* cols: {name,right,trunc,noextremes,whint,hidden}; o: {termwidth (0: not a terminal), noheadings} */
  var term=o.termwidth||0,width=0,width_min=0,n=cols.length,last=n-1;
  function strw(s){return [...String(s)].length}
  cols.forEach(function(cl,k){
    var st=cl.st={min:0,max:0,avg:0,dev:0,sq:0};cl.width=0;cl.flagsTrunc=cl.trunc;
    if(cl.hidden)return;
    if(cl.whint<1&&o.maxout&&term){st.min=Math.floor(cl.whint*term);if(st.min&&k!==last)st.min--}
    var nohead=false;if(!o.noheadings){st.min=Math.max(st.min,strw(cl.name))}else nohead=true;
    if(!st.min)st.min=1;
    rows.forEach(function(r){var w=strw(r[k]==null?'':r[k]);r.w=r.w||[];r.w[k]=w;if(w>st.max)st.max=w});
    cl.width=st.max;
    if(cl.width<st.min)cl.width=st.min;
    else if(cl.whint>=1&&cl.width<Math.floor(cl.whint)&&st.min<Math.floor(cl.whint))cl.width=Math.floor(cl.whint);
    if(st.max===0&&nohead&&st.min===1&&cl.width<=1)cl.width=st.min=0;
    width+=cl.width+(k===last?0:1);width_min+=st.min+(k===last?0:1)});
  if(!term)return cols;
  cols.forEach(function(cl){var st=cl.st,nn=0,sum=0;rows.forEach(function(r){nn++;sum+=r.w[cols.indexOf(cl)]});if(nn)st.avg=sum/nn;
    if(nn>1){rows.forEach(function(r){var d=r.w[cols.indexOf(cl)]-st.avg;st.sq+=d*d});var v=st.sq/(nn-1),sq=v/2,tmp=0;if(v){while(sq!==tmp){tmp=sq;sq=(v/tmp+tmp)/2}}else sq=0;st.dev=sq}});
  var order=cols.slice(),sorted=false;
  function devKey(c){return c.st.avg+3*c.st.dev}
  function to68(cl,wanted){var st=cl.st;if(st.dev<1)return;var nw=Math.floor(st.avg+st.dev);if(nw<st.min)nw=st.min;else if(nw>st.max)nw=st.max;if(nw>=cl.width)return;if(cl.width-nw>wanted)cl.width-=wanted;else cl.width=nw}
  function reduce(cl,stage,nth){
    var st=cl.st,red=1,isTrunc=cl.flagsTrunc;if(stage>6)return -1;if(term>=width)return 1;if(cl.hidden)return 0;if(cl.width===st.min)return 0;if(cl.width===0)return 0;
    var org=cl.width,wanted=width-term;
    switch(stage){
    case 0:if(!isTrunc&&!cl.noextremes)break;if(nth!==0)break;to68(cl,wanted);break;
    case 1:if(st.dev<st.avg/2)break;/* fallthrough */
    case 2:if(!cl.noextremes)break;to68(cl,wanted);break;
    case 3:if(st.dev<st.avg/2)break;/* fallthrough */
    case 4:if(!isTrunc)break;if(cl.whint<=0||cl.whint>=1)break;if(cl.width<Math.floor(cl.whint*term))break;to68(cl,wanted);break;
    case 5:if(st.dev<st.avg/2.2)break;/* fallthrough */
    case 6:if(!isTrunc&&!cl.noextremes)break;if(nth===0)red=3;if(cl.width<red)red=cl.width;if(cl.width-red>st.min)cl.width-=red;else cl.width=st.min;break;
    default:return -1}
    if(cl.width===0)cl.hidden=true;
    width-=org-cl.width;return 0}
  var stage=0;
  while(width>term){var orgw=width,xrc=0,nth=0;
    if(!sorted){order=order.map(function(c,i){return [c,i]}).sort(function(a,b){var x=devKey(a[0]),y=devKey(b[0]);return x<y?-1:x>y?1:a[1]-b[1]}).map(function(x){return x[0]});sorted=true}
    for(var i=order.length-1;i>=0&&width>term&&xrc===0;i--)xrc=reduce(order[i],stage,nth++);
    if(xrc!==0)break;if(orgw===width)stage++}
  if(width<term){var lc=cols[last];if(!lc.right){lc.width+=term-width;width=term}}
  return cols}
function scolsTable(cols,rows,o){ /* the lines of the table form */
  scolsWidths(cols,rows,o);
  var L=[],vis=cols.filter(function(c){return !c.hidden});
  function cut(s,w){var a=[...s];return a.length>w?a.slice(0,w).join(''):s}
  function line(cells){var s='';vis.forEach(function(cl,i){var k=cols.indexOf(cl),d=String(cells[k]==null?'':cells[k]),w=cl.width,isLast=i===vis.length-1;
      if(cl.trunc&&[...d].length>w)d=cut(d,w);var pad=Math.max(0,w-[...d].length);
      s+=(i?' ':'')+(cl.right?' '.repeat(pad)+d:isLast?d:d+' '.repeat(pad))});return s}
  if(!o.noheadings)L.push(line(cols.map(function(c){return c.name})));
  rows.forEach(function(r){L.push(line(r))});
  return L}
function scolsRaw(cols,rows,o){
  function enc(s){return String(s==null?'':s).replace(/[\x00-\x20\\\x7f"]/g,function(c){return '\\x'+('0'+c.charCodeAt(0).toString(16)).slice(-2)})}
  var L=[];if(!o.noheadings)L.push(cols.map(function(c){return enc(c.name)}).join(' '));
  rows.forEach(function(r){L.push(cols.map(function(c,k){return enc(r[k])}).join(' '))});return L}
function scolsJson(cols,rows,o){
  function q(s){return '"'+String(s).replace(/[\\"]/g,'\\$&').replace(/[\x00-\x1f]/g,function(c){return '\\u'+('000'+c.charCodeAt(0).toString(16)).slice(-4)})+'"'}
  var L=['{','   "'+o.name+'": ['];
  rows.forEach(function(r,i){L.push('      {');
    cols.forEach(function(c,k){var v=r[k],t;
      if(c.json==='NUMBER')t=v==null||v===''?'null':String(v);else if(c.json==='BOOLEAN')t=v==null||v===''?'false':/^(1|y|yes|true)$/i.test(v)?'true':'false';else t=v==null||v===''?'null':q(v);
      L.push('         '+q(c.name.toLowerCase())+': '+t+(k<cols.length-1?',':''))});
    L.push('      }'+(i<rows.length-1?',':''))});
  L.push('   ]','}');return L}

var LSFD={"cols":[["AINODECLASS",0.0,["RIGHT"],"STRING","class of anonymous inode"],["ASSOC",0.0,["RIGHT"],"STRING","association between file and process"],["BLKDRV",0.0,["RIGHT"],"STRING","block device driver name resolved by /proc/devices"],["BPF-MAP.ID",0.0,["RIGHT"],"NUMBER","bpf map id associated with the fd"],["BPF-MAP.TYPE",0.0,["RIGHT"],"STRING","bpf map type (decoded)"],["BPF-MAP.TYPE.RAW",0.0,["RIGHT"],"NUMBER","bpf map type (raw)"],["BPF.NAME",0.0,["RIGHT"],"STRING","bpf object name"],["BPF-PROG.ID",0.0,["RIGHT"],"NUMBER","bpf program id associated with the fd"],["BPF-PROG.TAG",0.0,["RIGHT"],"STRING","bpf program tag"],["BPF-PROG.TYPE",0.0,["RIGHT"],"STRING","bpf program type (decoded)"],["BPF-PROG.TYPE.RAW",0.0,["RIGHT"],"NUMBER","bpf program type (raw)"],["CHRDRV",0.0,["RIGHT"],"STRING","character device driver name resolved by /proc/devices"],["COMMAND",0.3,["TRUNC"],"STRING","command of the process opening the file"],["DELETED",0.0,["RIGHT"],"BOOLEAN","reachability from the file system"],["DEV",0.0,["RIGHT"],"STRING","ID of device containing file"],["DEVTYPE",0.0,["RIGHT"],"STRING","device type (blk, char, or nodev)"],["ENDPOINTS",0.0,["WRAP"],"ARRAY_STRING","IPC endpoints information communicated with the fd"],["EVENTFD.ID",0.0,["RIGHT"],"NUMBER","eventfd ID"],["EVENTPOLL.TFDS",0.0,["WRAP"],"ARRAY_NUMBER","file descriptors targeted by the eventpoll file"],["FD",0.0,["RIGHT"],"NUMBER","file descriptor for the file"],["FLAGS",0.0,["RIGHT"],"STRING","flags specified when opening the file"],["FUID",0.0,["RIGHT"],"NUMBER","user ID number of the file's owner"],["INET.LADDR",0.0,["RIGHT"],"STRING","local IP address"],["INET.RADDR",0.0,["RIGHT"],"STRING","remote IP address"],["INET6.LADDR",0.0,["RIGHT"],"STRING","local IPv6 address"],["INET6.RADDR",0.0,["RIGHT"],"STRING","remote IPv6 address"],["INODE",0.0,["RIGHT"],"NUMBER","inode number"],["INOTIFY.INODES",0.0,["WRAP"],"ARRAY_STRING","list of monitoring inodes (cooked)"],["INOTIFY.INODES.RAW",0.0,["WRAP"],"ARRAY_STRING","list of monitoring inodes (raw, don't decode devices)"],["KNAME",0.4,["TRUNC"],"STRING","name of the file (raw)"],["KTHREAD",0.0,["RIGHT"],"BOOLEAN","opened by a kernel thread"],["MAJ:MIN",0.0,["RIGHT"],"STRING","device ID for special, or ID of device containing file"],["MAPLEN",0.0,["RIGHT"],"NUMBER","length of file mapping (in page)"],["MISCDEV",0.0,["RIGHT"],"STRING","misc character device name resolved by /proc/misc"],["MNTID",0.0,["RIGHT"],"NUMBER","mount id"],["MODE",0.0,["RIGHT"],"STRING","access mode (rwx)"],["NAME",0.4,["TRUNC"],"STRING","name of the file (cooked)"],["NETLINK.GROUPS",0.0,["RIGHT"],"NUMBER","netlink multicast groups"],["NETLINK.LPORT",0.0,["RIGHT"],"NUMBER","netlink local port id"],["NETLINK.PROTOCOL",0.0,["RIGHT"],"STRING","netlink protocol"],["NLINK",0.0,["RIGHT"],"NUMBER","link count"],["NS.NAME",0.0,["RIGHT"],"STRING","name of the namespace (NS.TYPE:[INODE])"],["NS.TYPE",0.0,["RIGHT"],"STRING","type of the namespace"],["OWNER",0.0,["RIGHT"],"STRING","owner of the file"],["PACKET.IFACE",0.0,["RIGHT"],"STRING","net interface associated with the packet socket"],["PACKET.PROTOCOL",0.0,["RIGHT"],"STRING","L2 protocol associated with the packet socket"],["PARTITION",0.0,["RIGHT"],"STRING","block device name resolved by /proc/partition"],["PID",5.0,["RIGHT"],"NUMBER","PID of the process opening the file"],["PIDFD.COMM",0.2,["TRUNC"],"STRING","command of the process targeted by the pidfd"],["PIDFD.NSPID",0.2,["TRUNC"],"STRING","NSpid field in fdinfo of the pidfd"],["PIDFD.PID",5.0,["RIGHT"],"NUMBER","PID of the process targeted by the pidfd"],["PING.ID",0.0,["RIGHT"],"NUMBER","ICMP echo request ID"],["POS",5.0,["RIGHT"],"NUMBER","file position"],["PTMX.TTY-INDEX",0.0,["RIGHT"],"NUMBER","tty index of the counterpart"],["RAW.PROTOCOL",0.0,["RIGHT"],"NUMBER","protocol number of the raw socket"],["RDEV",0.0,["RIGHT"],"STRING","device ID (if special file)"],["SIGNALFD.MASK",0.0,["RIGHT"],"STRING","masked signals"],["SOCK.LISTENING",0.0,["RIGHT"],"BOOLEAN","listening socket"],["SOCK.NETNS",0.0,["RIGHT"],"NUMBER","inode identifying network namespace where the socket belongs to"],["SOCK.PROTONAME",0.0,["RIGHT"],"STRING","protocol name"],["SOCK.SHUTDOWN",0.0,["RIGHT"],"STRING","shutdown state of socket ([-r?][-w?])"],["SOCK.STATE",0.0,["RIGHT"],"STRING","state of socket"],["SOCK.TYPE",0.0,["RIGHT"],"STRING","type of socket"],["SOURCE",0.0,["RIGHT"],"STRING","file system, partition, or device containing file"],["STTYPE",0.0,["RIGHT"],"STRING","file type (raw)"],["TCP.LADDR",0.0,["RIGHT"],"STRING","local TCP address (INET address:TCP port)"],["TCP.RADDR",0.0,["RIGHT"],"STRING","remote TCP address (INET address:TCP port)"],["TCP.LPORT",0.0,["RIGHT"],"NUMBER","local TCP port"],["TCP.RPORT",0.0,["RIGHT"],"NUMBER","remote TCP port"],["TID",5.0,["RIGHT"],"NUMBER","thread ID of the process opening the file"],["TIMERFD.CLOCKID",0.0,["RIGHT"],"STRING","clockid"],["TIMERFD.INTERVAL",0.0,["RIGHT"],"FLOAT","interval"],["TIMERFD.REMAINING",0.0,["RIGHT"],"FLOAT","remaining time"],["TUN.IFACE",0.0,["RIGHT"],"STRING","network interface behind the tun device"],["TYPE",0.0,["RIGHT"],"STRING","file type (cooked)"],["UDP.LADDR",0.0,["RIGHT"],"STRING","local UDP address (INET address:UDP port)"],["UDP.RADDR",0.0,["RIGHT"],"STRING","remote UDP address (INET address:UDP port)"],["UDP.LPORT",0.0,["RIGHT"],"NUMBER","local UDP port"],["UDP.RPORT",0.0,["RIGHT"],"NUMBER","remote UDP port"],["UDPLITE.LADDR",0.0,["RIGHT"],"STRING","local UDPLite address (INET address:UDPLite port)"],["UDPLITE.RADDR",0.0,["RIGHT"],"STRING","remote UDPLite address (INET address:UDPLite port)"],["UDPLITE.LPORT",0.0,["RIGHT"],"NUMBER","local UDPLite port"],["UDPLITE.RPORT",0.0,["RIGHT"],"NUMBER","remote UDPLite port"],["UID",0.0,["RIGHT"],"NUMBER","user ID number of the process"],["UNIX.PATH",0.4,["TRUNC"],"STRING","filesystem pathname for UNIX domain socket"],["USER",0.0,["RIGHT"],"STRING","user of the process"],["VSOCK.LCID",0.0,["RIGHT"],"NUMBER","local VSOCK context identifier"],["VSOCK.RCID",0.0,["RIGHT"],"NUMBER","remote VSOCK context identifier"],["VSOCK.LPORT",0.0,["RIGHT"],"NUMBER","local VSOCK port"],["VSOCK.RPORT",0.0,["RIGHT"],"NUMBER","remote VSOCK port"],["VSOCK.LADDR",0.0,["RIGHT"],"STRING","local VSOCK address (CID:PORT)"],["VSOCK.RADDR",0.0,["RIGHT"],"STRING","remote VSOCK address (CID:PORT)"],["XMODE",0.0,["RIGHT"],"STRING","extended version of MODE (rwxD[Ll]m)"]],"def":["COMMAND","PID","USER","ASSOC","XMODE","TYPE","SOURCE","MNT_ID","INODE","NAME"],"thr":["COMMAND","PID","TID","USER","ASSOC","XMODE","TYPE","SOURCE","MNT_ID","INODE","NAME"],"usage":["","Usage:"," lsfd [options]","","Options:"," -l, --threads                list in threads level"," -J, --json                   use JSON output format"," -n, --noheadings             don't print headings"," -o, --output <list>          output columns (see --list-columns)"," -r, --raw                    use raw output format"," -u, --notruncate             don't truncate text in columns"," -p, --pid  <pid(s)>          collect information only specified processes"," -i[4|6], --inet[=4|=6]       list only IPv4 and/or IPv6 sockets"," -Q, --filter <expr>          apply display filter","     --debug-filter           dump the internal data structure of filter and exit"," -C, --counter <name>:<expr>  define custom counter for --summary output","     --dump-counters          dump counter definitions","     --hyperlink[=mode]       print paths as terminal hyperlinks (always, never, or auto)","     --summary[=<when>]       print summary information (only, append, or never)","     --_drop-privilege        (testing purpose) do setuid(1) just after starting",""," -H, --list-columns           list the available columns"," -h, --help                   display this help"," -V, --version                display version","","Default columns:","        Default: COMMAND,PID,USER,ASSOC,XMODE,TYPE,SOURCE,MNTID,INODE,NAME"," With --threads: COMMAND,PID,TID,USER,ASSOC,XMODE,TYPE,SOURCE,MNTID,INODE,NAME","","For more details see lsfd(1)."]};
var NSI=[['cgroup',4026531835],['ipc',4026531839],['mnt',4026531841],['net',4026531840],['pid',4026531836],['pid4c',4026531836],['time',4026531834],['time4c',4026531834],['user',4026531837],['uts',4026531838]];
var LOCALE1=['LC_CTYPE',90,367708,'LC_NUMERIC',1,50,'LC_TIME',1,3360,'LC_COLLATE',1,1406,'LC_MONETARY',1,270,'LC_MESSAGES/SYS_LC_MESSAGES',1,48,'LC_PAPER',1,34,'LC_NAME',1,62,'LC_ADDRESS',1,127],
  LOCALE2=['LC_TELEPHONE',1,47,'LC_MEASUREMENT',1,23,'LC_IDENTIFICATION',1,258],
  LIBS={libc:['/usr/lib/x86_64-linux-gnu/libc.so.6',1995216,[40,355,86,4,2]],libtinfo:['/usr/lib/x86_64-linux-gnu/libtinfo.so.6.5',220464,[15,20,14,4,1]],
    libsmartcols:['/usr/lib/x86_64-linux-gnu/libsmartcols.so.1.1.0',236672,[11,40,14,1,1]],ld:['/usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2',225672,[1,40,11,2,1]]},
  EXES={bash:[[47,201,56,4,9],['libtinfo']],sleep:[[2,5,3,1,1],[]],lsfd:[[8,23,9,2,1],['libsmartcols']],dash:[[4,21,6,1,1],[]]}; /* the maps' lengths in pages (lsfd's and dash's unverified) */
function lsfdRows(){
  var rows=[],PW={};(P.colonRows('/etc/passwd')||[]).forEach(function(r){PW[r[0]]=r});
  function user(u){if(PW[u])return [u,+PW[u][2]];var full=Object.keys(PW).filter(function(k){return u.slice(-1)==='+'&&k.indexOf(u.slice(0,-1))===0})[0];return full?[full,+PW[full][2]]:[u,0]}
  var me=P.st.user,kern={};(P.procs?P.procs():[]).forEach(function(p){if(/^\[/.test(p.cmd))kern[p.pid]=1});
  var self=P.pidNow&&P.pidNow()||0,piped=P.piped&&P.piped();
  var list=D.procRows().map(function(r){return {user:r[0],pid:+r[1],comm:r[2],cwd:r[3],exe:r[4]}});
  list.forEach(function(p){if(p.pid===self||p.comm==='lsof'){p.comm='lsfd';p.exe='/usr/bin/lsfd';p.self=true}if(p.exe==='/sbin/init')p.comm='systemd';p.comm=p.comm.replace(/:$/,'')});
  list=list.filter(function(p){return !kern[p.pid]}).sort(function(a,b){return a.pid-b.pid});
  function ino(p){return p==='/'?2:P.ino(p)}
  function src(p){return /^\/(tmp|run|dev\/shm)(\/|$)/.test(p)?['tmpfs',42,'0:34']:/^\/proc(\/|$)/.test(p)?['proc',25,'0:23']:['vda1',29,'254:1']}
  function size(p,d){var n=P.find(p);return n?(n.type==='d'?4096:P.fsize(n)):d}
  list.forEach(function(p){
    var u=user(p.user),base={COMMAND:p.comm.slice(0,15),PID:p.pid,TID:p.pid,USER:u[0],UID:u[1],KTHREAD:'0'};
    function row(o){var r=Object.assign({},base,o);if(r.MODE===undefined&&r.XMODE)r.MODE=r.XMODE.slice(0,3);if(r.KNAME===undefined)r.KNAME=r.NAME;rows.push(r)}
    var mine=p.user===me&&p.comm!=='systemd'&&p.comm!=='(sd-pam)';
    var ASSOC=['exe','cwd','rtd'].concat(NSI.map(function(n){return n[0]}));
    if(!mine){ASSOC.forEach(function(a){row({ASSOC:a,XMODE:'????--',MODE:'???',TYPE:'ERROR',STTYPE:'ERROR',SOURCE:'readlink:EACCES'})});
      if(p.user===me&&p.comm==='systemd')[0,1,2,3,4,5,6,7,8,9,10,11,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,33,34].forEach(function(f){row({ASSOC:String(f),FD:f,XMODE:'????--',MODE:'???',TYPE:'ERROR',STTYPE:'ERROR',SOURCE:'readlink:EACCES'})});
      return}
    function file(a,path,o){var s=src(path),dir=P.find(path)&&P.find(path).type==='d';
      return Object.assign({ASSOC:a,XMODE:'------',MODE:'---',TYPE:dir?'DIR':'REG',STTYPE:dir?'DIR':'REG',SOURCE:s[0],PARTITION:s[0]==='vda1'?'vda1':s[2],MNTID:0,INODE:ino(path),NAME:path,DEV:s[2],'MAJ:MIN':s[2],RDEV:'0:0',
        DEVTYPE:'nodev',DELETED:'0',NLINK:dir?2:1,POS:0,SIZE:size(path,0),FUID:path.indexOf(P.st.home)===0?u[1]:0,'SOCK.LISTENING':'0'},o||{})}
    var exe=p.exe,kind=/\/(bash|sleep|lsfd|dash)$/.exec(exe),K=kind?EXES[kind[1]]:[[2,5,3,1,1],[]];
    row(file('exe',exe));row(file('cwd',p.cwd,{FUID:u[1]}));row(file('rtd','/',{FUID:0}));
    NSI.forEach(function(n){var nm=n[0].replace(/4c$/,'')+':['+n[1]+']';row({ASSOC:n[0],XMODE:'------',MODE:'---',TYPE:'REG',STTYPE:'REG',SOURCE:'nsfs',PARTITION:'0:4',MNTID:0,INODE:n[1],NAME:nm,DEV:'0:4','MAJ:MIN':'0:4',RDEV:'0:0',DEVTYPE:'nodev',
      DELETED:'0',NLINK:1,POS:0,SIZE:0,FUID:0,'NS.NAME':nm,'NS.TYPE':n[0].replace(/4c$/,''),'SOCK.LISTENING':'0'})});
    var X=['r-----','r-x---','r-----','r-----','rw----'];
    function maps(path,sz,lens){lens.forEach(function(l,i){row(file('mem',path,{XMODE:X[i],MAPLEN:l,SIZE:sz,FUID:0}))})}
    function loc(L){for(var i=0;i<L.length;i+=3)row(file('mem','/usr/lib/locale/C.utf8/'+L[i],{XMODE:'r-----',MAPLEN:L[i+1],SIZE:L[i+2],FUID:0}))}
    maps(exe,size(exe,0),K[0]);loc(LOCALE1);
    row(file('shm','/usr/lib/x86_64-linux-gnu/gconv/gconv-modules.cache',{XMODE:'r-----',MAPLEN:7,SIZE:27028,FUID:0}));
    ['libc'].concat(K[1]).forEach(function(l){maps(LIBS[l][0],LIBS[l][1],LIBS[l][2])});
    loc(LOCALE2);maps(LIBS.ld[0],LIBS.ld[1],LIBS.ld[2]);
    var tty={XMODE:'rw----',MODE:'rw-',TYPE:'CHR',STTYPE:'CHR',SOURCE:'ttyS:64',PARTITION:'0:6',CHRDRV:'ttyS',MNTID:26,INODE:ino('/dev/ttyS0'),NAME:'/dev/ttyS0',DEV:'0:6','MAJ:MIN':'4:64',RDEV:'4:64',DEVTYPE:'char',DELETED:'0',NLINK:1,POS:0,SIZE:0,FUID:u[1],FLAGS:'rdwr','SOCK.LISTENING':'0'};
    function fd(n,o){row(Object.assign({},tty,{ASSOC:String(n),FD:n},o||{}))}
    if(p.self){fd(0);
      if(piped){var pi=9000+(p.pid%997);fd(1,{XMODE:'-w----',MODE:'-w-',TYPE:'FIFO',STTYPE:'FIFO',SOURCE:'pipefs',PARTITION:'0:14',CHRDRV:undefined,MNTID:16,INODE:pi,NAME:'pipe:['+pi+']',DEV:'0:14','MAJ:MIN':'0:14',RDEV:'0:0',DEVTYPE:'nodev',FLAGS:'wronly'})}else fd(1);
      fd(2);
      fd(3,{XMODE:'r-----',MODE:'r--',TYPE:'REG',STTYPE:'REG',SOURCE:'nsfs',PARTITION:'0:4',CHRDRV:undefined,MNTID:3,INODE:4026531841,NAME:'mnt:[4026531841]',DEV:'0:4','MAJ:MIN':'0:4',RDEV:'0:0',DEVTYPE:'nodev',FLAGS:'cloexec',FUID:0,'NS.NAME':'mnt:[4026531841]','NS.TYPE':'mnt'});
      fd(4,{XMODE:'r-----',MODE:'r--',TYPE:'REG',STTYPE:'REG',SOURCE:'nsfs',PARTITION:'0:4',CHRDRV:undefined,MNTID:3,INODE:4026531840,NAME:'net:[4026531840]',DEV:'0:4','MAJ:MIN':'0:4',RDEV:'0:0',DEVTYPE:'nodev',FLAGS:'cloexec',FUID:0,'NS.NAME':'net:[4026531840]','NS.TYPE':'net'});
      [['/proc',1],['/proc/'+p.pid,6000+p.pid%1000],['/proc/'+p.pid+'/fd',7000+p.pid%1000]].forEach(function(d,i){
        fd(5+i,{XMODE:'r-----',MODE:'r--',TYPE:'DIR',STTYPE:'DIR',SOURCE:'proc',PARTITION:'0:23',CHRDRV:undefined,MNTID:25,INODE:d[1],NAME:d[0],DEV:'0:23','MAJ:MIN':'0:23',RDEV:'0:0',DEVTYPE:'nodev',FLAGS:'rdonly,directory,cloexec',FUID:i?u[1]:0,NLINK:i?9:200})});
      return}
    [0,1,2].forEach(function(n){fd(n)});
    if(/bash$/.test(exe))fd(255,{FLAGS:'rdwr,cloexec'});
  });
  return rows}
/* libsmartcols 2.41's filter: its flex scanner and its bison grammar (filter-scanner.l, filter-parser.y), parsed as the LALR parser does,
   on a stack, not by recursion: expr is a param, ( expr ), not expr, or expr op expr, with and/or below the comparisons and not, each
   level left-associative. The parser's stack holds 10000 states (YYMAXDEPTH): a filter nested deeper is "memory exhausted"; a long
   chain is not (it is reduced as it goes). Its messages are bison's verbose ones ("T_" taken off the first token name): where an expression
   must start, or after one inside ( ), only "unexpected X"; after the whole one, "expecting end of file". A character no rule takes is
   echoed to the standard output (flex's default), as are what follows. Columns are looked up once it parses, each unknown one told */
var LSFD_KW={and:'and',AND:'and',or:'or',OR:'or',not:'not',NOT:'not',eq:'eq',EQ:'eq',ne:'ne',NE:'ne',le:'le',LE:'le',lt:'lt',LT:'lt',ge:'ge',GE:'ge',gt:'gt',GT:'gt',
  false:'false',FALSE:'false',true:'true',TRUE:'true'};
var LSFD_TN={num:'NUMBER',float:'FLOAT',str:'STRING',col:'HOLDER',and:'AND',or:'OR',not:'NEG',eq:'EQ',ne:'NE',le:'LE',lt:'LT',ge:'GE',gt:'GT',reg:'REG',nreg:'NREG',
  true:'TRUE',false:'FALSE',badnum:'INVALID_NUMBER',"'":'invalid token','(':"'('",')':"')'",end:'end of file'};
function lsfdFilter(s,colnames){
  var i=0,junk='',pending=null,m,stack=[],unknown=[];
  function fail(msg){throw {filter:msg,junk:junk}}
  var RX={id:/[a-zA-Z][a-zA-Z_.%:\/\-0-9]*/y,fl:/\d+\.\d+/y,sz:/(\d+)([KMGTPEZY])(iB)?/y,int:/\d+/y,str:/"[^"\n]*"|'[^'\n]*'/y,op:/&&|\|\||!=|!~|==|<=|>=|=~|!|<|>|\(|\)|'/y};
  function at(k){var r=RX[k];r.lastIndex=i;m=r.exec(s);if(m)i+=m[0].length;return m}
  function lex(){ /* the next token, as flex matches them: the longest match, the first rule on a tie */
    for(;;){
      if(i>=s.length)return {t:'end'};
      var c=s.charAt(i);
      if(c===' '||c==='\t'||c==='\n'){i++;continue}
      if(at('id'))return P.has(LSFD_KW,m[0])?{t:LSFD_KW[m[0]]}:{t:'col',v:m[0]};
      if(at('fl'))return {t:'float',v:parseFloat(m[0])};
      if(at('sz')){var v=BigInt(m[1])*(1n<<BigInt(10*('KMGTPEZY'.indexOf(m[2])+1))); /* strtosize: K, M, G ... as powers of 1024 */
        if(v>18446744073709551615n){pending='"'+m[0]+'" number too large';return {t:'badnum'}}return {t:'num',v:Number(v)}}
      if(at('int'))return {t:'num',v:Number(m[0])};
      if(at('str'))return {t:'str',v:m[0].slice(1,-1)};
      if(at('op')){var map={'&&':'and','||':'or','!':'not','==':'eq','!=':'ne','<=':'le','<':'lt','>=':'ge','>':'gt','=~':'reg','!~':'nreg'};return {t:map[m[0]]||m[0]}}
      junk+=c;i++}}
  function unexpected(t,top){fail('syntax error, unexpected '+LSFD_TN[t.t]+(top?', expecting end of file':''))}
  function push(x){stack.push(x);if(stack.length+1>=10000)fail('memory exhausted')}
  var PREC={and:1,or:1,eq:2,ne:2,le:2,lt:2,ge:2,gt:2,reg:2,nreg:2},la=lex();
  for(;;){
    var n=stack.length,top=stack[n-1];
    if(!n||!top.e){ /* an expression must start here */
      if(la.t==='('||la.t==='not'){push(la);la=lex();continue}
      if(/^(num|float|str|col|true|false)$/.test(la.t)){push(la);var p;
        if(la.t==='col'){var up=la.v.toUpperCase();if(colnames.indexOf(up)<0)unknown.push(la.v);p={col:up}}
        else p={lit:la.t==='true'?true:la.t==='false'?false:la.v,kind:la.t==='float'?'num':la.t};
        stack[stack.length-1]={e:p};la=lex();continue}
      if(la.t==='badnum'){push(la);fail(pending)}
      unexpected(la,false)}
    var below=stack[n-2];
    if(below&&below.t==='not'){stack.splice(n-2,2,{e:{op:'not',a:top.e}});continue}
    if(below&&P.has(PREC,below.t)&&!(P.has(PREC,la.t)&&PREC[la.t]>PREC[below.t])){stack.splice(n-3,3,{e:{op:below.t,a:stack[n-3].e,b:top.e}});continue}
    if(P.has(PREC,la.t)){push(la);la=lex();continue}
    if(below&&below.t==='('){if(la.t!==')')unexpected(la,false);push(la);stack.splice(n-2,3,top);la=lex();continue}
    if(la.t==='end')break;
    unexpected(la,true)}
  if(unknown.length)throw {unknown:unknown,junk:junk};
  return {tree:stack[0].e,junk:junk}}
/* the filter for one row: and and or as far as they need, not; a comparison casts both sides to one type (an expression is a boolean),
   as filter-expr.c guesses it. Walked on a stack of its own */
function lsfdEval(root,row,types){
  function val(x){if(x.col){var v=row[x.col];return {v:v==null?'':v,t:types[x.col]}}return {v:x.lit,t:x.kind==='num'?'NUMBER':x.kind==='str'?'STRING':'BOOLEAN'}}
  function truth(x){var a=val(x);if(a.t==='BOOLEAN')return a.v===true||a.v==='1'||a.v===1;return a.v!==''&&a.v!=null}
  function cast(v,from,to){
    if(to==='BOOLEAN')return from==='BOOLEAN'?v===true||v==='1'||v===1:from==='STRING'?v!==''&&/^(1|true|y.*)$/i.test(String(v)):+v>0;
    if(to==='STRING')return from==='BOOLEAN'?(v===true||v==='1'||v===1?'true':'false'):String(v);
    return from==='BOOLEAN'?(v===true||v==='1'||v===1?1:0):v===''?null:+v}
  function cmp(n,va,vb){
    var A,B,x,y;
    if(!n.a.op&&!n.b.op){A=val(n.a);B=val(n.b);
      if(n.op==='reg'||n.op==='nreg'){var s=String(A.v),src=String(B.v),re; /* each pattern made once for the whole filter */
        if(!n.rx||n.rx.src!==src){n.rx={src:src,re:null};try{n.rx.re=D.safeRe(src)}catch(e){}}re=n.rx.re;if(!re)return false;return n.op==='reg'?re.test(s):!re.test(s)}
      var num=A.t==='NUMBER'||B.t==='NUMBER'||A.t==='FLOAT'||B.t==='FLOAT';x=A.v;y=B.v;
      if(num){if(x===''||y==='')return false;x=+x;y=+y}else{x=String(x);y=String(y)}}
    else{A=n.a.op?{v:va,t:'BOOLEAN'}:val(n.a);B=n.b.op?{v:vb,t:'BOOLEAN'}:val(n.b);
      var t=A.t===B.t?A.t:n.a.col&&!n.b.col?B.t:A.t;if(t==='NUMBER'&&(A.t==='FLOAT'||B.t==='FLOAT'))t='FLOAT';
      x=cast(A.v,A.t,t);y=cast(B.v,B.t,t);if(x===null||y===null)return false;
      if(t==='BOOLEAN'){x=x?1:0;y=y?1:0}
      if(n.op==='reg'||n.op==='nreg'){var r2=null;try{r2=D.safeRe(String(y))}catch(e){}if(!r2)return false;return n.op==='reg'?r2.test(String(x)):!r2.test(String(x))}}
    return n.op==='eq'?x===y:n.op==='ne'?x!==y:n.op==='lt'?x<y:n.op==='le'?x<=y:n.op==='gt'?x>y:x>=y}
  var S=[{n:root,k:0}],ret=false;
  while(S.length){var f=S[S.length-1],n=f.n;
    if(!n.op){ret=truth(n);S.pop();continue}
    if(n.op==='not'){if(!f.k){f.k=1;S.push({n:n.a,k:0});continue}ret=!ret;S.pop();continue}
    if(n.op==='and'||n.op==='or'){if(!f.k){f.k=1;S.push({n:n.a,k:0});continue}
      if(f.k===1&&(n.op==='and'?ret:!ret)){f.k=2;S.push({n:n.b,k:0});continue}S.pop();continue}
    if(!f.k){f.k=1;if(n.a.op){S.push({n:n.a,k:0});continue}}
    if(f.k===1){if(n.a.op)f.va=ret;f.k=2;if(n.b.op){S.push({n:n.b,k:0});continue}}
    if(n.b.op)f.vb=ret;
    ret=cmp(n,f.va,f.vb);S.pop()}
  return ret}
var LSFD_COUNTERS=[['processes',"ASSOC == 'cwd'"],['root owned processes',"(ASSOC == 'cwd') && (UID == 0)"],['kernel threads',"(ASSOC == 'cwd') && KTHREAD"],['open files','FD >= 0'],
  ['RO open files',"(FD >= 0) and (MODE == 'r--')"],['WO open files',"(FD >= 0) and (MODE == '-w-')"],['shared mappings',"ASSOC == 'shm'"],['RO shared mappings',"(ASSOC == 'shm') and (MODE == 'r--')"],
  ['WO shared mappings',"(ASSOC == 'shm') and (MODE == '-w-')"],['regular files',"(FD >= 0) && (STTYPE == 'REG')"],['directories',"(FD >= 0) && (STTYPE == 'DIR')"],['sockets',"(FD >= 0) && (STTYPE == 'SOCK')"],
  ['fifos/pipes',"(FD >= 0) && (STTYPE == 'FIFO')"],['character devices',"(FD >= 0) && (STTYPE == 'CHR')"],['block devices',"(FD >= 0) && (STTYPE == 'BLK')"],['unknown types',"(FD >= 0) && (STTYPE == 'UNKN')"]];
F.lsfd=function(a){
  var o={},outarg=null,pids=null,filters=[],counters=[],summary=null,dump=false,collist=false,ops=[],E=D.envAll();
  function bad(m){err('lsfd: '+m);st(1);throw 0}
  function tryHelp(m){if(m)err('lsfd: '+m);err("Try 'lsfd --help' for more information.");st(1);throw 0}
  var LONG={noheadings:'n',output:'o=',version:'V',help:'h',json:'J',raw:'r',threads:'l',notruncate:'u',pid:'p=',inet:'i?',filter:'Q=','debug-filter':'DF',summary:'S?',counter:'C=','dump-counters':'DC','list-columns':'H','_drop-privilege':'DP',hyperlink:'HL?'};
  try{
    for(var i=0;i<a.length;i++){var x=a[i];
      if(x==='--'){ops=ops.concat(a.slice(i+1));break}
      if(/^--/.test(x)){var m=/^--([^=]*)(?:=([\s\S]*))?$/.exec(x),nm=m[1],cand=Object.keys(LONG).filter(function(k){return k.indexOf(nm)===0}),ex=Object.keys(LONG).indexOf(nm)>=0?[nm]:cand;
        if(!ex.length)tryHelp("unrecognized option '"+x+"'");if(ex.length>1)tryHelp("option '"+x+"' is ambiguous; possibilities:"+ex.map(function(k){return " '--"+k+"'"}).join(''));
        var spec=LONG[ex[0]],key=spec.replace(/[=?]$/,''),v=m[2];
        if(/=$/.test(spec)&&v===undefined){v=a[++i];if(v===undefined)tryHelp("option '--"+ex[0]+"' requires an argument")}
        if(!/[=?]$/.test(spec)&&v!==undefined)tryHelp("option '--"+ex[0]+"' doesn't allow an argument");
        apply(key,v);continue}
      if(/^-./.test(x)){for(var j=1;j<x.length;j++){var c=x.charAt(j);
          if('nJrVhluH'.indexOf(c)>=0){apply(c);continue}
          if('oQpC'.indexOf(c)>=0){var w=x.slice(j+1);if(w===''){w=a[++i];if(w===undefined)tryHelp("option requires an argument -- '"+c+"'")}apply(c,w);break}
          if(c==='i'){apply('i',x.slice(j+1)||undefined);break}
          tryHelp("invalid option -- '"+c+"'")}continue}
      ops.push(x)}
    function apply(k,v){switch(k){
      case 'n':o.n=1;break;case 'o':outarg=v;break;case 'J':o.J=1;break;case 'r':o.r=1;break;case 'l':o.l=1;break;case 'u':o.u=1;break;
      case 'p':pids=(pids||[]).concat(v.split(/[ ,]+/).filter(function(s){return s!==''}).map(function(s){if(!/^\d+$/.test(s))bad('garbage at the end of pid specification: '+s);return +s}));break;
      case 'i':var sx=v&&v.charAt(0)==='='?v.slice(1):v;var re4='TCP|UDP|RAW|PING|UDP-Lite|SCTP|DCCP|L2TP/IP|SMC',re6='TCPv6|UDPv6|RAWv6|PINGv6|UDPLITEv6|SCTPv6|DCCPv6|L2TP/IPv6|SMC6';
        if(sx===undefined)filters.push('(SOCK.PROTONAME =~ "^('+re4+'|'+re6+')$")');else if(sx==='4')filters.push('(SOCK.PROTONAME =~ "^('+re4+')$")');else if(sx==='6')filters.push('(SOCK.PROTONAME =~ "^('+re6+')$")');else bad('unknown -i/--inet argument: '+sx);break;
      case 'Q':filters.push(v);break;
      case 'C':var ci=v.indexOf(':');if(v.length<3)bad('too short counter specification: -C/--counter '+v);if(ci<=0)bad('no name for counter: -C/--counter '+v);if(ci===v.length-1)bad('empty counter expression given: -C/--counter '+v);
        if(v.slice(0,ci).indexOf('{')>=0)bad("don't use `{' in the name of a counter: "+v.slice(0,ci));counters.push([v.slice(0,ci),v.slice(ci+1)]);break;
      case 'S':if(v===undefined)summary='only';else if(/^(never|only|append)$/.test(v))summary=v;else bad('unsupported --summary argument');break;
      case 'DC':dump=true;break;case 'H':collist=true;break;case 'DF':case 'DP':case 'HL':break;
      case 'V':P.typeLine('lsfd from util-linux 2.41.5');st(0);throw 0;
      case 'h':say(LSFD.usage);st(0);throw 0}}
    var COLS=LSFD.cols,byName={};COLS.forEach(function(c){byName[c[0]]=c});
    if(collist){var nw=Math.max.apply(null,COLS.map(function(c){return c[0].length})),T={STRING:'string',NUMBER:'integer',BOOLEAN:'boolean',FLOAT:'float'};
      say(COLS.map(function(c){var t='<'+T[c[3]]+'>';return c[0].padStart(nw)+' '+t.padEnd(9)+' '+c[4]}));st(0);throw 0}
    if(ops.length)tryHelp();
    var cn=(o.l?LSFD.thr:LSFD.def).map(function(n){return n==='MNT_ID'?'MNTID':n}),names=COLS.map(function(c){return c[0]});
    if(outarg!=null){var lst=outarg;if(lst.charAt(0)==='+')lst=lst.slice(1);else cn=[];lst.split(',').forEach(function(n){if(n==='')return;var up=n.toUpperCase();if(!byName[up])bad('unknown column: '+n);cn.push(up)})}
    var types={};COLS.forEach(function(c){types[c[0]]=c[3]});
    var junk=''; /* what the scanner echoed, on the standard output when lsfd ends */
    function compile(e){if(e==='')return null; /* an empty filter is none */
      try{var r=lsfdFilter(e,names);junk+=r.junk;return r.tree}
      catch(x){if(x.junk)junk+=x.junk;function end(){if(junk){var J=[junk];J.open=true;say(J)}st(1);throw 0}
        if(x.unknown){x.unknown.forEach(function(u){err('lsfd: unknown column: '+u)});end()}
        if(x.filter){err('lsfd: failed to parse "'+e+'": '+x.filter);end()}throw x}}
    var fe=null;filters.forEach(function(f){fe=fe===null?f:'('+fe+')and('+f+')'}); /* -Q and -i, joined as append_filter_expr does */
    var flt=fe===null?null:compile(fe);
    if(dump){var sp=counters.length?counters:LSFD_COUNTERS;say([counters.length?'custom counter specs:':'default counter specs:'].concat(sp.map(function(s){return '\t'+s[0]+':'+s[1]})));st(0);throw 0}
    var ctr=(summary&&summary!=='never')?(counters.length?counters:LSFD_COUNTERS).map(function(s){return [s[0],compile(s[1]),0]}):null;
    var rows=lsfdRows();
    if(pids)rows=rows.filter(function(r){return pids.indexOf(r.PID)>=0});
    if(flt)rows=rows.filter(function(r){return lsfdEval(flt,r,types)});
    if(ctr)rows.forEach(function(r){ctr.forEach(function(c){if(lsfdEval(c[1],r,types))c[2]++})});
    var tw=P.piped&&P.piped()?0:(+E.COLUMNS||(D.TT&&D.TT.cols)||80);
    function out(L){if(junk&&L.length){L[0]=junk+L[0];junk=''}say(L)}
    function emit(cols,R,name){if(o.J)return out(scolsJson(cols,R,{name:name}));if(o.r)return out(scolsRaw(cols,R,{noheadings:o.n}));if(R.length)out(scolsTable(cols,R,{termwidth:tw,noheadings:o.n}))}
    if(summary!=='only'||!ctr){
      var cols=cn.map(function(n){var c=byName[n];return {name:n,whint:c[1],right:c[2].indexOf('RIGHT')>=0,trunc:c[2].indexOf('TRUNC')>=0&&!o.u,json:c[3]}});
      emit(cols,rows.map(function(r){var a2=cn.map(function(n){var v=r[n];if(c0(n)==='BOOLEAN'&&!o.J)return v==null?'':v==='1'?'1':'0';return v});return a2}),'lsfd')}
    function c0(n){return types[n]}
    if(ctr){var sc=[{name:'VALUE',whint:0,right:true,json:'NUMBER'},{name:'COUNTER',whint:0,right:false,json:'STRING'}];emit(sc,ctr.map(function(c){return [c[2],c[0]]}),'lsfd-summary')}
    if(junk){var J=[junk];J.open=true;say(J)}
    st(0);
  }catch(e){if(e!==0)throw e}
};

/* each program, as the server runs it: one in sbin is not found by its name alone where sbin is not in PATH */
Object.keys(F).forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||'';
  if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!D.inPath(n)){P.typeLine(P.profile.notFound.replace('%s',w0),'err');P.queue(function(){P.status(127)});return}
  F[n](w?w.slice(1):a,raw,w);
}})});
})(window.Phosphor);
