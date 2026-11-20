/* PHOSPHOR-9 terminal: machine "bsd-1987", the rest of the programs of 4.3BSD's /bin, /usr/bin, /usr/ucb and /etc (later.js lists
   them). Each does what its 4.3BSD source (bin, usr.bin, ucb, etc) does, in its words, within what the file system here has: the
   small ones whole, the large ones (the compilers, Franz Lisp, window, systat, learn) as far as their first answers. The machine is
   on no network: hosts are looked up in /etc/hosts, and nothing answers there.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The data of units (/usr/lib/units), of spell (its american, british, local and stop lists) and of ptx (/usr/lib/eign) are
   UNIX/32V's, from the 4.3BSD distribution, under this notice:

Copyright(C) Caldera International Inc. 2001-2002. All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the
following conditions are met:

Redistributions of source code and documentation must retain the above copyright notice, this list of conditions and the
following disclaimer. Redistributions in binary form must reproduce the above copyright notice, this list of conditions
and the following disclaimer in the documentation and/or other materials provided with the distribution.

All advertising materials mentioning features or use of this software must display the following acknowledgement:

This product includes software developed or owned by Caldera International, Inc.

Neither the name of Caldera International, Inc. nor the names of other contributors may be used to endorse or promote
products derived from this software without specific prior written permission.

USE OF THE SOFTWARE PROVIDED FOR UNDER THIS LICENSE BY CALDERA INTERNATIONAL, INC.
AND CONTRIBUTORS ``AS IS'' AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL CALDERA INTERNATIONAL, INC. BE LIABLE FOR
ANY DIRECT, INDIRECT INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF
USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF
LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR
OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.
*/
(function(P){
'use strict';
function cmd(name,path,run){P.command({names:[name],path:path,noHelpFlag:true,run:run})}
function err(t){P.typeLine(t,'err')}
function open(t){return Object.assign([t],{open:true})} /* text with no newline after it: a prompt */
function lines(s){var R=s.split('\n');if(R[R.length-1]==='')R.pop();else R.open=true;return R} /* a stream as lines for P.say */
function readable(f){var n=P.named(f),r=n&&P.unread(n);return n&&r&&!r.prot?n:null} /* by its full name (P.find also takes photo01 for photo01.pic) */
function cannot(f){return P.named(f)?'Permission denied':P.why(f)}
function bytesOf(n){return n.type==='d'?'':P.bytes(n)}
function stdinStream(then){P.input([],function(L){then(P.joined(L))})}
function isRoot(){return P.isRoot()}
function denied(w){err((w&&w[0]||'')+': Permission denied.');P.status(1)} /* csh, for a program its mode does not let you run */
function chars(A){var r='';for(var i=0;i<A.length;i+=8192)r+=String.fromCharCode.apply(null,A.slice(i,i+8192));return r}
function writeBytes(f,s){ /* a file holding the bytes s as they are (n.raw, which od, cmp and the rest read) */
  if(!P.writeFile(f,lines(s),false))return false;
  var n=P.named(f);if(n){n.raw=s;n.size=s.length}
  return true;
}
function reader(){ /* a line at a time from the pipe or the file given with <, else from the keyboard; null at the end or an interrupt */
  var S=P.stdin();
  return function(prompt,then){
    if(!S){P.ask(prompt,function(l){then(l===P.INT?null:l)});return}
    if(prompt)P.say(open(prompt));
    var l=S.length?S.shift():null;P.queue(function(){then(l)});
  };
}
function known(h){ /* gethostbyname: /etc/hosts, or an address */
  var n=P.find('/etc/hosts');
  return /^\d+\.\d+\.\d+\.\d+$/.test(h)||!!n&&P.text(n).some(function(l){return l.replace(/#.*/,'').trim().split(/\s+/).slice(1).indexOf(h)>=0});
}

/* ---------- compress, uncompress and zcat: ucb/compress/compress.c (4.0, Berkeley 5.9), 16-bit codes. The LZW of the VAX: each code
   inserted (insv) at its bit offset into a buffer of n_bits bytes, written when it is full or when the code size changes (then all of
   it, with what was left in it before); the table cleared when the ratio falls, after it is full ---------- */
function lzw(s,maxbits){
  var o=[0x1f,0x9d,maxbits|0x80],buf=new Array(16).fill(0),off=0,nb=9,maxcode=511,free=257,maxmax=1<<maxbits,clear=0,ratio=0,inc=1,check=10000,out=3,D=new Map(),i;
  function put(code){
    if(code<0){var k=(off+7)>>3;for(i=0;i<k;i++)o.push(buf[i]);out+=k;off=0;return}
    for(var b=0;b<nb;b++){var p=off+b,m=1<<(p&7);if(code>>b&1)buf[p>>3]|=m;else buf[p>>3]&=~m}
    off+=nb;
    if(off===nb<<3){for(i=0;i<nb;i++)o.push(buf[i]);out+=nb;off=0}
    if(free>maxcode||clear>0){
      if(off>0){for(i=0;i<nb;i++)o.push(buf[i]);out+=nb}
      off=0;
      if(clear){nb=9;maxcode=511;clear=0}else{nb++;maxcode=nb===maxbits?maxmax:(1<<nb)-1}
    }
  }
  var ent=s.length?s.charCodeAt(0)&255:-1;
  for(var j=1;j<s.length;j++){
    var c=s.charCodeAt(j)&255,f=c*65536+ent,h=D.get(f);inc++;
    if(h!==undefined){ent=h;continue}
    put(ent);ent=c;
    if(free<maxmax)D.set(f,free++);
    else if(inc>=check){ /* cl_block */
      check=inc+10000;
      var rat=inc>0x7fffff?(out>>8?Math.floor(inc/(out>>8)):0x7fffffff):Math.floor(inc*256/out);
      if(rat>ratio)ratio=rat;else{ratio=0;D.clear();free=257;clear=1;put(256)}
    }
  }
  put(ent);put(-1);
  return {z:chars(o),inc:inc,out:out};
}
function unlzw(s,maxbits,block){ /* decompress() of what follows the three bytes of the header; null for corrupt input */
  var nb=9,maxcode=511,maxmax=1<<maxbits,free=block?257:256,clear=0,off=0,size=0,at=3,buf=[],pre=new Int32Array(65536),suf=new Uint8Array(65536),o=[];
  for(var c=0;c<256;c++)suf[c]=c;
  function get(){
    if(clear>0||off>=size||free>maxcode){
      if(free>maxcode){nb++;maxcode=nb===maxbits?maxmax:(1<<nb)-1}
      if(clear>0){nb=9;maxcode=511;clear=0}
      buf=[];for(var i=0;i<nb&&at<s.length;i++)buf.push(s.charCodeAt(at++)&255);
      if(!buf.length)return -1;
      off=0;size=(buf.length<<3)-(nb-1);
    }
    var v=0;for(var b=0;b<nb;b++){var p=off+b;if((buf[p>>3]||0)>>(p&7)&1)v|=1<<b}
    off+=nb;return v;
  }
  var old=get(),fin=old;if(old<0)return '';
  o.push(fin);
  for(var code;(code=get())>-1;){
    if(code===256&&block){clear=1;free=256;if((code=get())===-1)break}
    var inc=code,st=[];
    if(code>=free){if(code>free)return null;st.push(fin);code=old}
    while(code>=256){st.push(suf[code]);code=pre[code]}
    st.push(fin=suf[code]);
    while(st.length)o.push(st.pop());
    if(free<maxmax){pre[free]=old;suf[free]=fin;free++}
    old=inc;
  }
  return chars(o);
}
function prratio(num,den){var q=num>214748?Math.trunc(num/Math.trunc(den/10000)):Math.trunc(10000*num/den),m=q<0?'-':'';q=Math.abs(q);return m+Math.floor(q/100)+'.'+P.p2(q%100)+'%'}
function zprog(name){
  return function(a){
    var decomp=name!=='compress',zcat=name==='zcat',quiet=true,force=false,maxbits=16,F=[],perm=0;
    function usage(){err('Usage: compress [-fvc] [-b maxbits] [file ...]')}
    for(var i=0;i<a.length;i++){
      var x=a[i];
      if(x.charAt(0)!=='-'){F.push(x);continue}
      for(var j=1;j<x.length;j++){
        var c=x.charAt(j);
        if(c==='V'){err('$Header: compress.c,v 4.0 85/07/30 12:50:00 joe Release $, Berkeley 5.9 5/11/86');err('Options: vax, BSD4_2, BITS = 16')}
        else if(c==='v')quiet=false;else if(c==='d')decomp=true;else if(c==='f'||c==='F')force=true;else if(c==='c')zcat=true;else if(c==='q')quiet=true;
        else if(c==='b'){var v=x.slice(j+1)||a[++i];if(v===undefined){err('Missing maxbits');usage();P.status(1);return}maxbits=parseInt(v,10)||0;break}
        else if(c!=='n'&&c!=='C'){P.typeLine('Unknown flag: \''+c+'\'; Usage: compress [-fvc] [-b maxbits] [file ...]','err');P.status(1);return}
      }
    }
    maxbits=Math.min(16,Math.max(9,maxbits));
    function unz(s,what){ /* the magic number and the bits it was made with, then the codes */
      if(s.charCodeAt(0)!==0x1f||s.charCodeAt(1)!==0x9d){err(what+': not in compressed format');return null}
      var mb=s.charCodeAt(2)&0x1f;
      if(mb>16){err(what+': compressed with '+mb+' bits, can only handle 16 bits');return null}
      var r=unlzw(s,mb,s.charCodeAt(2)&0x80);
      if(r===null)err('uncompress: corrupt input');
      return r;
    }
    if(!F.length){ /* the standard input to the standard output */
      stdinStream(function(s){
        if(!decomp){var z=lzw(s,maxbits);P.say(lines(z.z));if(!quiet)err('Compression: '+prratio(z.inc-z.out,z.inc));P.status(z.out>z.inc?2:0);return}
        var r=unz(s,'stdin');if(r===null){P.status(1);return}
        P.say(lines(r));P.status(0);
      });
      return;
    }
    var st=0;
    (function next(k){
      if(k>=F.length){P.status(perm||st);return}
      var f=F[k];st=0;
      if(decomp&&f.slice(-2)!=='.Z')f+='.Z';
      if(!decomp&&f.slice(-2)==='.Z'){err(f+': already has .Z suffix -- no change');next(k+1);return}
      var n=readable(f);if(!n){err(f+': '+cannot(f));perm=1;next(k+1);return}
      var of=decomp?f.slice(0,-2):f+'.Z',s=bytesOf(n),res,z;
      function go(){
        if(decomp){res=unz(s,f);if(res===null){st=1;next(k+1);return}}
        else{z=lzw(s,maxbits);res=z.z;if(z.out>z.inc)st=2}
        if(zcat){P.say(lines(res));next(k+1);return}
        if(!writeBytes(of,res)){err(of+': Permission denied');perm=1;next(k+1);return}
        var line=quiet?'':f+': ',o=P.named(of);
        if(!decomp&&!quiet)line+='Compression: '+prratio(z.inc-z.out,z.inc);
        if(st===2&&!force){if(!quiet)line+=' -- file unchanged';P.unlink(P.norm(of))} /* copystat(): no savings, the .Z goes */
        else{st=0;if(o){o.mode=n.mode;o.date=n.date}P.unlink(P.norm(f));if(!quiet)line+=' -- replaced with '+of}
        if(!quiet)err(line);
        next(k+1);
      }
      if(!force&&!zcat&&P.named(of)){ /* it asks on the terminal (its error output) */
        P.ask(of+' already exists; do you wish to overwrite '+of+' (y or n)? ',function(l){if(!l||l===P.INT||l.charAt(0)!=='y'){err('\tnot overwritten');next(k+1);return}go()});
        return;
      }
      go();
    })(0);
  };
}
['compress','uncompress','zcat'].forEach(function(n){cmd(n,'/usr/ucb',zprog(n))});

/* ---------- crypt: usr.bin/crypt.c, the one-rotor machine. The key goes through makekey (crypt(3) of its first eight characters,
   salted with its first two; ed's x uses the same, P.makekey), whose thirteen characters seed the rotors. Without -s each byte is
   turned by its place; with -s by a deck shuffled every 256 bytes ---------- */
cmd('crypt','/usr/bin',function(a){
  var A=a.slice(),sec=false;
  if(A.length&&A[0].charAt(0)==='-'&&A[0].charAt(1)==='s'){A.shift();sec=true}
  function go(key){
    var buf=P.makekey&&P.makekey(key);
    if(!buf){err('crypt: cannot generate key');P.status(1);return}
    var t1=[],t2=[],t3=[],deck=[],seed=123,i,k,ic,t,r;
    function rnd(){seed=(Math.imul(5,seed)+buf.charCodeAt(i%13))|0;return (seed%65521)&0xFFFF}
    for(i=0;i<13;i++)seed=(Math.imul(seed,buf.charCodeAt(i))+i)|0;
    for(i=0;i<256;i++){t1[i]=deck[i]=i;t3[i]=0}
    for(i=0;i<256;i++){
      r=rnd();k=255-i;ic=(r&255)%(k+1);r>>=8;
      t=t1[k];t1[k]=t1[ic];t1[ic]=t;
      if(t3[k])continue;
      ic=(r&255)%k;while(t3[ic])ic=(ic+1)%k;
      t3[k]=ic;t3[ic]=k;
    }
    for(i=0;i<256;i++)t2[t1[i]]=i;
    seed=123; /* shuffle() has its own seed */
    function shuffle(){for(i=0;i<256;i++){r=rnd();k=255-i;ic=(r&255)%(k+1);t=deck[k];deck[k]=deck[ic];deck[ic]=t}}
    stdinStream(function(s){
      var o=[],n1=0,n2=0,nr1,nr2=0;
      for(var j=0;j<s.length;j++){
        if(sec){nr1=deck[n1];nr2=deck[nr1]}else nr1=n1;
        o.push((t2[(t3[(t1[(s.charCodeAt(j)+nr1)&255]+nr2)&255]-nr2)&255]-nr1)&255);
        if(++n1===256){n1=0;if(++n2===256)n2=0;if(sec)shuffle();else nr2=n2}
      }
      P.say(lines(chars(o)));
    });
  }
  if(A.length!==1){P.ask('Enter key:',function(k){if(k===P.INT){P.status(1);return}go(k||'')},true,true);return} /* getpass(): the terminal, no echo */
  go(A[0]);
});

/* ---------- units: usr.bin/units.c. Its table is /usr/lib/units (usr.bin/units.lib, below), or the file named; - first dumps it. Each
   unit is a factor and the powers of the ten basic dimensions; a name not in the table loses a prefix (milli, kilo ...) or a plural s.
   What you have and want are read a line at a time; the end of the input ends it, with a newline ---------- */
var UNITS=[
"/ dimensions\nm\t\t\t*a*\nkg\t\t\t*b*\nsec\t\t\t*c*\ncoul\t\t\t*d*\ncandela\t\t\t*e*\ndollar\t\t\t*f*\nradian\t\t\t*g*\n",
"bit\t\t\t*h*\nerlang\t\t\t*i*\ndegC\t\t\t*j*\n\n/ constants\n\nfuzz\t\t\t1\npi\t\t\t3.14159265358979323846\n",
"c\t\t\t2.997925+8 m/sec fuzz\ng\t\t\t9.80665 m/sec2\nau\t\t\t1.49597871+11 m fuzz\nmole\t\t\t6.022169+23 fuzz\n",
"e\t\t\t1.6021917-19 coul fuzz\nenergy\t\t\tc2\nforce\t\t\tg\nmercury\t\t\t1.33322+5 kg/m2-sec2\nhg\t\t\tmercury\n\n",
"/ dimensionless\n\ndegree\t\t\t1|180 pi-radian\ncircle\t\t\t2 pi-radian\nturn\t\t\t2 pi-radian\ngrade\t\t\t.9 degree\n",
"arcdeg\t\t\t1 degree\narcmin\t\t\t1|60 arcdeg\nccs\t\t\t1|36 erlang\narcsec\t\t\t1|60 arcmin\n\nsteradian\t\tradian2\n",
"sphere\t\t\t4 pi-steradian\nsr\t\t\tsteradian\n\n/ Time\n\nsecond\t\t\tsec\ns\t\t\tsec\nminute\t\t\t60 sec\nmin\t\t\tminute\n",
"hour\t\t\t60 min\nhr\t\t\thour\nday\t\t\t24 hr\nda\t\t\tday\nweek\t\t\t7 day\nyear\t\t\t365.24219879 day fuzz\nyr\t\t\tyear\n",
"month\t\t\t1|12 year\nms\t\t\tmillisec\nus\t\t\tmicrosec\n\n/ Mass\n\ngram\t\t\tmillikg\ngm\t\t\tgram\nmg\t\t\tmilligram\n",
"metricton\t\tkilokg\n\n/ Avoirdupois\n\nlb\t\t\t.45359237 kg\nlbf\t\t\tlb g\nounce\t\t\t1|16 lb\noz\t\t\tounce\n",
"dram\t\t\t1|16 oz\ndr\t\t\tdram\ngrain\t\t\t1|7000 lb\ngr\t\t\tgrain\nshortton\t\t2000 lb\nton\t\t\tshortton\n",
"longton\t\t\t2240 lb\n\n/ Apothecary\n\nscruple\t\t\t20 grain\napdram\t\t\t60 grain\napounce\t\t\t480 grain\n",
"appound\t\t\t5760 grain\n\n/ Length\n\nmeter\t\t\tm\ncm\t\t\tcentimeter\nmm\t\t\tmillimeter\nkm\t\t\tkilometer\n",
"nm\t\t\tnanometer\nmicron\t\t\tmicrometer\nangstrom\t\tdecinanometer\n\ninch\t\t\t2.54 cm\nin\t\t\tinch\nfoot\t\t\t12 in\n",
"feet\t\t\tfoot\nft\t\t\tfoot\nyard\t\t\t3 ft\nyd\t\t\tyard\nrod\t\t\t5.5 yd\nrd\t\t\trod\nmile\t\t\t5280 ft\nmi\t\t\tmile\n\n",
"british\t\t\t1200|3937 m/ft\nnmile\t\t\t1852m\n\nacre\t\t\t4840 yd2\n\ncc\t\t\tcm3\nliter\t\t\tkilocc\nml\t\t\tmilliliter\n\n",
"/ US Liquid\n\ngallon\t\t\t231 in3\nimperial\t\t1.20095\ngal\t\t\tgallon\nquart\t\t\t1|4 gal\nqt\t\t\tquart\npint\t\t\t1|2 qt\n",
"pt\t\t\tpint\n\nfloz\t\t\t1|16 pt\nfldr\t\t\t1|8 floz\n\n/ US Dry\n\ndry\t\t\t268.8025 in3/gallon fuzz\npeck\t\t\t8 dry-quart\n",
"pk\t\t\tpeck\nbushel\t\t\t4 peck\nbu\t\t\tbushel\n\n/ British\n\nbrgallon\t\t277.420 in3 fuzz\nbrquart\t\t\t1|4 brgallon\n",
"brpint\t\t\t1|2 brquart\nbrfloz\t\t\t1|20 brpint\nbrpeck\t\t\t554.84 in3 fuzz\nbrbushel\t\t4 brpeck\n\n/ Energy Work\n\n",
"newton\t\t\tkg-m/sec2\nnt\t\t\tnewton\njoule\t\t\tnt-m\ncal\t\t\t4.1868 joule\n\n/ Electrical\n\ncoulomb\t\t\tcoul\n",
"ampere\t\t\tcoul/sec\namp\t\t\tampere\nwatt\t\t\tjoule/sec\nvolt\t\t\twatt/amp\nohm\t\t\tvolt/amp\nmho\t\t\t/ohm\n",
"farad\t\t\tcoul/volt\nhenry\t\t\tsec2/farad\nweber\t\t\tvolt-sec\n\n/ Light\n\ncd\t\t\tcandela\nlumen\t\t\tcd sr\n",
"lux\t\t\tcd sr/m2\n\n/ Money\n/ epoch June 16, 1980 Linns Stamp News\n",
"/ (Wall Stree Journal; Manfra, Tordella and Brookes, Inc.)\n\n$\t\t\tdollar\nargentinapeso\t\t.0056 $\n",
"australiadollar\t\t1.1460 $\naustriaschilling\t.0793 $\nbahamsdollar\t\t1.0300 $\nbelgiumfranc\t\t.0352 $\n",
"belizedollar\t\t.5500 $\nbermudadollar\t\t1.0300 $\nbrazilcruzeiro\t\t.0201 $\ncanadadollar\t\t.8628 $\nchilepeso\t\t.0303 $\n",
"chinayuan\t\t.6780 $\nchinadollar\t\t.0278 $\ncolombiapeso\t\t.0218 $\ncypruspound\t\t2.8500 $\ndenmarkkrone\t\t.1814 $\n",
"dominicanrepublicpeso\t1.0000 $\neastcarribeandollar\t.3900 $\nequadorsucre\t\t.0375 $\negyptpound\t\t2.1910 $\n",
"fijidollar\t\t1.3000 $\nfinlandmarkka\t\t.2747 $\nfrancefranc\t\t.2422 $\ngermanymark\t\t.5647 $\ngermanmark\t\tgermanymark\n",
"greatbritainpound\t2.2970 $\nbritainpound\t\tgreatbritainpound\ngreecedrachma\t\t.0233 $\nhonduraslempira\t\t.5200 $\n",
"hongkongdollar\t\t.2040 $\nicelandpound\t\t.0034 $\nindiarupee\t\t.1285 $\nindonesiarupiah\t\t.0016 $\n/ iranrial\t\t??????\n",
"iraqdinar\t\t3.40000 $\nirelandpound\t\t2.0860 $\nisraelshekel\t\t.0219 $\nitalylira\t\t.0012 $\njamaicadollar\t\t.5950 $\n",
"japanyen\t\t.0045 $\nkoreawon\t\t.0017 $\nlebanonpound\t\t.2939 $\nmalaysiadollar\t\t.4635 $\nmexicopeso\t\t.0439 $\n",
"netherlandsguilder\t.5140 $\nnewzealanddollar\t.9870 $\nnigerianaira\t\t1.6000 $\nnorwaykrone\t\t.2057 $\n",
"pakistanrupee\t\t.1015 $\nparaguayguarani\t\t.0081 $\nperusol\t\t\t.0037 $\nphillippinespeso\t.1360 $\npolandzloty\t\t.0300 $\n",
"portugalescudo\t\t.0204 $\nsaudiarabiariyal\t.3003 $\nsingaporedollar\t\t.4684 $\nsouthafricarand\t\t1.2825 $\n",
"southkoreawon\t\tkoreawon\nspainpeseta\t\t.0143 $\nsudanpound\t\t2.1000 $\nswedenkrona\t\t.2391 $\nswitzerlandfranc\t.6064 $\n",
"tanzaniashilling\t.1400 $\nthailandbhat\t\t.0500 $\ntrinidaddollar\t\t.4300 $\nturkeylira\t\t.0204 $\n",
"uruguaynewpeso\t\t.1158 $\nussrruble\t\t1.5600 $\nrussiaruble\t\tussrruble\nvenezuelabolivar\t.2329 $\n",
"yugoslaviadinar\t\t.0600 $\nzairezaire\t\t1.2300 $\nzambiakwacha\t\t1.3600 $\n\nmark\t\t\tgermanymark\n",
"bolivar\t\t\tvenezuelabolivar\npeseta\t\t\tspainpeseta\nrand\t\t\tsouthafricarand\nescudo\t\t\tportugalescudo\n",
"sol\t\t\tperusol\nguilder\t\t\tnetherlandsguilder\npeso\t\t\tmexicopeso\nyen\t\t\tjapanyen\nlira\t\t\titalylira\n",
"dinar\t\t\tiraqdinar\nrupee\t\t\tindiarupee\ndrachma\t\t\tgreecedrachma\nfranc\t\t\tfrancefranc\nmarkka\t\t\tfinlandmarkka\n",
"sucre\t\t\tequadorsucre\npound\t\t\tbritainpound\npoundsterling\t\tbritainpound\ncruzeiro\t\tbrazilcruzeiro\n",
"ruble\t\t\tussrruble\n/ rial\t\t\tiranrial\n\n/ PDP-11\n\nbaud\t\t\tbit/sec\nbyte\t\t\t8 bit\nword\t\t\t2 byte\n",
"block\t\t\t512 byte\nK\t\t\t1024 word\ntc\t\t\t578 block\nrktrack\t\t\t12 block\nrkcylinder\t\t2 rktrack\n",
"rk\t\t\t203 rkcylinder\nrptrack\t\t\t10 block\nrpcylinder\t\t20 rptracks\nrp\t\t\t406 rpcylinder\nrftrack\t\t\t8 block\n",
"rfshoe\t\t\t8 rftrack\nrfdisk\t\t\t16 rfshoe\nrf\t\t\t2 rfdisk\n\n/ Trivia\n\n%\t\t\t1|100\nadmiraltyknot\t\t6080 ft/hr\n",
"apostilb\t\tcd/pi-m2\nare\t\t\t1+2 m2\narpentcan\t\t27.52 mi\narpentlin\t\t191.835 ft\nastronomicalunit\tau\n",
"atmosphere\t\t1.01325+5 nt/m2\natm\t\t\tatmosphere\natomicmassunit\t\t1.66044-27 kg fuzz\namu\t\t\tatomicmassunit\n",
"bag\t\t\t94 lb\nbakersdozen\t\t13\nbar\t\t\t1+5 nt/m2\nbarie\t\t\t1-1 nt/m2\nbarleycorn\t\t1|3 in\nbarn\t\t\t1-28 m2\n",
"barrel\t\t\t42 gal\nbarye\t\t\t1-1 nt/m2\nbev\t\t\t1+9 e-volt\nbiot\t\t\t10 amp\nblondel\t\t\tcd/pi-m2\nboardfoot\t\t144 in3\n",
"bolt\t\t\t40 yd\nbottommeasure\t\t1|40 in\nbritishthermalunit\t1.05506+3 joule fuzz\nbtu\t\t\tbritishthermalunit\n",
"refrigeration\t\t12000 btu/ton-hour\nbuck\t\t\tdollar\ncable\t\t\t720 ft\ncaliber\t\t\t1-2 in\ncalorie\t\t\tcal\n",
"carat\t\t\t205 mg\ncent\t\t\tcentidollar\ncental\t\t\t100 lb\ncentesimalminute\t1-2 grade\ncentesimalsecond\t1-4 grade\n",
"century\t\t\t100 year\ncfs\t\t\tft3/sec\nchain\t\t\t66 ft\ncircularinch\t\t1|4 pi-in2\ncircularmil\t\t1-6|4 pi-in2\n",
"clusec\t\t\t1-8 mm-hg m3/s\ncoomb\t\t\t4 bu\ncord\t\t\t128 ft3\ncordfoot\t\tcord\ncrith\t\t\t9.06-2 gm\ncubit\t\t\t18 in\n",
"cup\t\t\t1|2 pt\ncurie\t\t\t3.7+10 /sec\ndalton\t\t\tamu\ndecade\t\t\t10 yr\ndipotre\t\t\t/m\ndisplacementton\t\t35 ft3\n",
"doppelzentner\t\t100 kg\ndozen\t\t\t12\ndrop\t\t\t.03 cm3\ndyne\t\t\tcm-gm/sec2\nelectronvolt\t\te-volt\nell\t\t\t45 in\n",
"engineerschain\t\t100 ft\nengineerslink\t\t100|100 ft\nequivalentfootcandle\tlumen/pi-ft2\nequivalentlux\tlumen/pi-m2\n",
"equivalentphot\t\tcd/pi-cm2\nerg\t\t\tcm2-gm/sec2\nev\t\t\te-volt\nfaraday\t\t\t9.652+4 coul\nfathom\t\t\t6 ft\n",
"fermi\t\t\t1-15 m\nfifth\t\t\t4|5 qt\nfin\t\t\t5 dollar\nfinger\t\t\t7|8 in\nfirkin\t\t\t9 gal\nfootcandle\t\tlumen/ft2\n",
"footlambert\t\tcd/pi-ft2\nfortnight\t\t14 da\nfranklin\t\t3.33564-10 coul\nfrigorie\t\tkilocal\nfurlong\t\t\t220 yd\n",
"galileo\t\t\t1-2 m/sec2\ngamma\t\t\t1-9 weber/m2\ngauss\t\t\t1-4 weber/m2\ngeodeticfoot\t\tbritish-ft\n",
"geographicalmile\t1852 m\ngilbert\t\t\t7.95775-1 amp\ngill\t\t\t1|4 pt\ngross\t\t\t144\ngunterschain\t\t22 yd\nhand\t\t\t4 in\n",
"hectare\t\t\t1+4 m2\nhefnercandle\t\t.92 cd\nhertz\t\t\t/sec\nhogshead\t\t2 barrel\nhd\t\t\thogshead\nhomestead\t\t1|4 mi2\n",
"horsepower\t\t550 ft-lb-g/sec\nhp\t\t\thorsepower\nhyl\t\t\tgm force sec2/m\nhz\t\t\t/sec\nimaginarycubicfoot\t1.4 ft3\n",
"jeroboam\t\t4|5 gal\nkarat\t\t\t1|24\nkcal\t\t\tkilocal\nkcalorie\t\tkilocal\nkev\t\t\t1+3 e-volt\nkey\t\t\tkg\n",
"khz\t\t\t1+3 /sec\nkilderkin\t\t18 gal\nknot\t\t\tnmile/hr\nlambert\t\t\tcd/pi-cm2\nlangley\t\t\tcal/cm2\nlast\t\t\t80 bu\n",
"league\t\t\t3 mi\nlightyear\t\tc-yr\nline\t\t\t1|12 in\nlink\t\t\t66|100 ft\nlonghundredweight\t112 lb\nlongquarter\t\t28 lb\n",
"lusec\t\t\t1-6 mm-hg m3/s\nmach\t\t\t331.46 m/sec\nmagnum\t\t\t2 qt\nmarineleague\t\t3 nmile\nmaxwell\t\t\t1-8 weber\n",
"metriccarat\t\t200 mg\nmev\t\t\t1+6 e-volt\nmgd\t\t\tmegagal/day\nmh\t\t\tmillihenry\nmhz\t\t\t1+6 /sec\nmil\t\t\t1-2 in\n",
"millenium\t\t1000 year\nminersinch\t\t1.5 ft3/min\nminim\t\t\t1|60 fldr\nmo\t\t\tmonth\nmpg\t\t\tmile/gal\nmph\t\t\tmile/hr\n",
"nail\t\t\t1|16 yd\nnauticalmile\t\tnmile\nnit\t\t\tcd/m2\nnoggin\t\t\t1|8 qt\nnox\t\t\t1-3 lux\nns\t\t\tnanosec\n",
"oersted\t\t\t2.5+2 pi-amp/m\noe\t\t\toersted\npace\t\t\t36 in\npalm\t\t\t3 in\nparasang\t\t3.5 mi\n",
"parsec\t\t\tau-radian/arcsec\npascal\t\t\tnt/m2\npc\t\t\tparsec\npennyweight\t\t1|20 oz\npercent\t\t\t%\nperch\t\t\trd\n",
"pf\t\t\tpicofarad\nphot\t\t\tlumen/cm2\npica\t\t\t1|6 in\npieze\t\t\t1+3 nt/m2\npipe\t\t\t4 barrel\npoint\t\t\t1|72 in\n",
"poise\t\t\tgm/cm-sec\npole\t\t\trd\npoundal\t\t\tft-lb/sec2\npdl\t\t\tpoundal\nproof\t\t\t1|200\npsi\t\t\tlb-g/in2\n",
"quarter\t\t\t9 in\nquartersection\t\t1|4 mi2\nquintal\t\t\t100 kg\nquire\t\t\t25\nrad\t\t\t100 erg/gm\nream\t\t\t500\n",
"registerton\t\t100 ft3\nrehoboam\t\t156 floz\nrhe\t\t\t10 m2/nt-sec\nrontgen\t\t\t2.58-4 curie/kg\nrood\t\t\t1.21+3 yd\n",
"rope\t\t\t20 ft\nrutherford\t\t1+6 /sec\nrydberg\t\t\t1.36054+1 ev\nsabin\t\t\t1 ft2\nsack\t\t\t3 bu\nseam\t\t\t8 bu\n",
"section\t\t\tmi2\nshippington\t\t40 ft3\nshorthundredweight\t100 lb\nshortquarter\t\t25 lb\nsiemens\t\t\t/ohm\n",
"sigma\t\t\tmicrosec\nskein\t\t\t120 yd\nskot\t\t\t1-3 apostilb\nslug\t\t\tlb-g-sec2/ft\nspan\t\t\t9 in\nspat\t\t\t4 pi sr\n",
"spindle\t\t\t14400 yd\nsquare\t\t\t100 ft2\nstere\t\t\tm3\nsthene\t\t\t1+3 nt\nstilb\t\t\tcd/cm2\nstoke\t\t\t1-4 m2/sec\n",
"stone\t\t\t14 lb\nstrike\t\t\t2 bu\nsurveyfoot\t\tbritish-ft\nsurveyorschain\t\t66 ft\nsurveyorslink\t\t66|100 ft\n",
"tablespoon\t\t4 fldr\nteaspoon\t\t4|3 fldr\ntesla\t\t\tweber/m2\ntherm\t\t\t1+5 btu\nthermie\t\t\t1+6 cal\ntimberfoot\t\tft3\n",
"tnt\t\t\t4.6+6 m2/sec2\ntonne\t\t\t1+6 gm\ntorr\t\t\tmm hg\ntownship\t\t36 mi2\ntun\t\t\t8 barrel\n",
"water\t\t\t.22491|2.54 kg/m2-sec2\nwey\t\t\t40 bu\nweymass\t\t\t252 lb\nXunit\t\t\t1.00202-13m\nk\t\t\t1.38047-16 erg/degC\n"].join('');
function cE(x){var s=x.toExponential(6).replace(/e([+-])(\d)$/,'e$10$2');return s} /* printf's %e */
cmd('units','/usr/bin',function(a){
  var A=a.slice(),dump=false,file=null;
  if(A.length&&A[0].charAt(0)==='-'){A.shift();dump=true}
  var src;
  if(A.length){file=A[0];var n=readable(file);if(!n){P.typeLine('no table');P.status(1);return}src=bytesOf(n)}else src=UNITS;
  var NT=601,tab=[],unames=[],buf=src,at=0,peek=0,out=[],nbytes=0,count=10,i; /* the count goes on from the ten dimensions */
  for(i=0;i<NT;i++)tab.push({f:0,d:[0,0,0,0,0,0,0,0,0,0],name:null});
  function get(){if(peek){var c=peek;peek=0;return c}return at<buf.length?buf.charAt(at++):0}
  function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(Math.imul(h,57)+s.charCodeAt(i)-48)>>>0;if((h|0)<0)h=-(h|0);h%=NT;for(;;){var t=tab[h];if(t.name===null||t.name===s)return t;h=(h+1)%NT}}
  function say(t){out.push(t)}
  function getflt(){
    var c,d=0,dp=0;
    do c=get();while(c===' '||c==='\t');
    for(;;){if(c>='0'&&c<='9'){d=d*10+(+c);if(dp)dp++;c=get();continue}if(c==='.'){dp++;c=get();continue}break}
    if(dp)dp--;
    if(c==='+'||c==='-'){var neg=c==='-',e=0;c=get();while(c>='0'&&c<='9'){e=e*10+(+c);c=get()}dp-=neg?-e:e}
    var m=Math.pow(10,Math.abs(dp));d=dp<0?d*m:d/m;
    if(c==='|')return d/getflt();
    peek=c;return d;
  }
  function lookup(name,u,den,c){
    var e=1;
    for(;;){
      var q=hash(name);
      if(q.name!==null){
        for(;;){
          if(den){u.f/=q.f*e;for(var i=0;i<10;i++)u.d[i]-=q.d[i]}else{u.f*=q.f*e;for(i=0;i<10;i++)u.d[i]+=q.d[i]}
          if(c>='2'&&c<='9'){c=String.fromCharCode(c.charCodeAt(0)-1);continue}
          return 0;
        }
      }
      var pf=UPREF.filter(function(p){return name.slice(0,p[1].length)===p[1]})[0];
      if(pf){e*=pf[0];name=name.slice(pf[1].length);continue}
      if(name.length>1&&name.slice(-1)==='s'){name=name.slice(0,-1);continue}
      say('cannot recognize '+name);return 1;
    }
  }
  function convr(u){ /* a line: a number, then names, - and / and digits between them */
    for(var i=0;i<10;i++)u.d[i]=0;
    u.f=getflt();if(u.f===0)u.f=1;
    var e=0,den=0,name='';
    for(;;){
      var c=get();
      if(c===0)return e; /* the end of the table, with no newline */
      if(/[1-9\-\/ \t\n]/.test(c)){
        if(name){e|=lookup(name,u,den,c);name=''}
        if(c==='/')den++;
        if(c==='\n')return e;
        continue;
      }
      name+=c;
    }
  }
  function units(u){
    var s='\t'+cE(u.f)+' ',f=0;
    function pu(v,i){if(v>0){if(f&2)s+='-';s+=unames[i]||'*'+String.fromCharCode(97+i)+'*';if(v>1)s+=String.fromCharCode(48+v);return 2}return v<0?1:0}
    for(var i=0;i<10;i++)f|=pu(u.d[i],i);
    if(f&1){s+='/';f=0;for(i=0;i<10;i++)f|=pu(-u.d[i],i)}
    say(s);
  }
  /* init(): the ten dimensions *a* to *j*, the empty name, then the table */
  for(i=0;i<10;i++){var t=hash('*'+String.fromCharCode(97+i)+'*');t.name='*'+String.fromCharCode(97+i)+'*';t.f=1;t.d[i]=1;nbytes+=4}
  var lp=hash('');lp.name='';lp.f=1;
  for(;;){
    var c=get();
    if(c===0)break;
    if(c==='/'){while(c!=='\n'&&c!==0)c=get();continue}
    if(c==='\n')continue;
    var np='',done=false;
    while(c!==' '&&c!=='\t'){
      np+=c;c=get();
      if(c===0){done=true;break}
      if(c==='\n'){
        nbytes+=np.length+1;var tp=hash(np);
        if(tp.name!==null){say('redefinition '+np);done=true;break}
        tp.name=np;tp.f=lp.f;tp.d=lp.d.slice();count++;done=true;break;
      }
    }
    if(done)continue;
    nbytes+=np.length+1;lp=hash(np);
    if(lp.name!==null){say('redefinition '+np);continue} /* the rest of its line is read as more names */
    convr(lp);lp.name=np;count++;
    if(lp.f!==1)continue;
    var f=0,ok=true;
    for(var k=0;k<10&&ok;k++){var v=lp.d[k];if(v>1||f>0&&v!==0)ok=false;else if(f===0&&v===1){if(unames[k])ok=false;else f=k+1}}
    if(ok&&f>0)unames[f-1]=np;
  }
  say(count+' units; '+nbytes+' bytes');say('');
  if(dump)tab.forEach(function(t){if(t.name===null)return;var l0=out.length;units(t);out[l0]=t.name+out[l0]});
  P.say(out);out=[];
  var rd=reader();
  function line(prompt,then){rd(prompt,function(l){if(l===null){P.say(['']);P.status(0);return}buf=l+'\n';at=0;peek=0;then()})}
  function have(){
    var u1={f:0,d:[]};
    line('you have: ',function(){
      if(convr(u1)){P.say(out);out=[];have();return}
      P.say(out);out=[];want(u1);
    });
  }
  function want(u1){
    var u2={f:0,d:[]};
    line('you want: ',function(){
      if(convr(u2)){P.say(out);out=[];want(u1);return}
      if(u1.d.some(function(v,i){return v!==u2.d[i]})){say('conformability');units(u1);units(u2)}
      else{var f=u1.f/u2.f;if(!isFinite(f)||f===0)say('underflow or overflow');else{say('\t* '+cE(f));say('\t/ '+cE(1/f))}}
      P.say(out);out=[];have();
    });
  }
  have();
});
var UPREF=[[1e-18,'atto'],[1e-15,'femto'],[1e-12,'pico'],[1e-9,'nano'],[1e-6,'micro'],[1e-3,'milli'],[1e-2,'centi'],[1e-1,'deci'],[1e1,'deka'],[1e2,'hecta'],[1e2,'hecto'],[1e3,'kilo'],[1e6,'mega'],[1e6,'meg'],[1e9,'giga'],[1e12,'tera']];

/* ---------- unifdef: ucb/unifdef.c. -Dsym and -Usym say which #ifdef and #ifndef lines are settled, and those lines go with the
   part that is not wanted; -idsym and -iusym settle them but leave the lines; -c the other way round, -l a blank line for each
   line taken out, -t no comments or quotes looked at. Status 0 if nothing changed, 1 if it did, 2 for trouble ---------- */
cmd('unifdef','/usr/ucb',function(a){
  var S=[],text=false,lnblank=false,comp=false,i=0,usage='Usage: unifdef [-l] [-t] [-c] [[-Dsym] [-Usym] [-idsym] [-iusym]]... [file]';
  for(;i<a.length&&a[i].charAt(0)==='-';i++){
    var cp=a[i],c1=cp.slice(1),ig=c1.charAt(0)==='i';if(ig)c1=c1.slice(1);
    if((c1.charAt(0)==='D'||c1.charAt(0)==='U')&&c1.length>1)S.push({ig:ig,t:c1.charAt(0)==='D',n:c1.slice(1),in:0});
    else if(!ig&&cp==='-t')text=true;else if(!ig&&cp==='-l')lnblank=true;else if(!ig&&cp==='-c')comp=true;
    else{err('unifdef: unrecognized option: '+cp);S=null;break}
  }
  if(!S||!S.length){err(usage);err('    At least one arg from [-D -U -id -iu] is required');P.status(2);return}
  var F=a.slice(i);
  if(F.length>1){err('unifdef: can only do one file.');P.status(0);return}
  var fname=F.length?F[0]:'[stdin]';
  if(F.length&&!readable(F[0])){err('unifdef: '+F[0]+': '+cannot(F[0]));P.status(0);return}
  function go(src){
    var L=src.split('\n'),last=L.pop();if(last!==''){} /* a last line with no newline is lost, as getlin() loses it */
    var out=[],ln=0,reject=0,incom=false,inq=[false,false],stq=0,exit=0,tline='';
    var ERR=['','','Inappropriate else','Inappropriate endif','Premature EOF in ifdef','Premature EOF in comment','Premature EOF in quoted character','Premature EOF in quoted string'];
    function error(e,line,depth){if(e===1)return 1;err('unifdef: Error in '+fname+' line '+line+': '+ERR[e]+'.');exit=2;return depth>1?4:1}
    function flush(keep){if((keep&&reject<2)!==comp)out.push(tline);else if(lnblank)out.push('')}
    function skipcom(s,i){
      if(!incom){for(;;i++){while(s[i]===' '||s[i]==='\t')i++;if(text||s[i]!=='/'||s[i+1]!=='*')return i;i+=2;if(!incom){incom=true;stq=ln}if(inside())return i;incom=false}}
      if(inside())return i;incom=false;return skipcom(s,i);
      function inside(){for(;;){for(;s[i]!=='*';i++)if(i>=s.length)return true;if(s[++i]==='/')break}return false}
    }
    function skipq(s,i,t){
      var q=t?'"':'\'';
      if(!inq[t]){if(s[i]!==q)return i;i++;inq[t]=true;stq=ln}
      for(;;){for(;;i++){if(s[i]===q)break;if(i>=s.length||s[i]==='\\'&&++i>=s.length)return i}inq[t]=false;i++;if(s[i]!==q)return i;i++;inq[t]=true;stq=ln}
    }
    function endsym(c){return !/[A-Za-z0-9_]/.test(c||'')}
    function check(){ /* 0 plain, 1 true, 2 false, 3 other, 4 else, 5 endif, 6 eof; .sym the symbol */
      ln++;if(ln>L.length)return {v:6};
      tline=L[ln-1];var s=tline,cp=0,v=0,r={v:0};
      if(s.charAt(0)==='#'&&!incom&&!inq[0]&&!inq[1]){
        cp=skipcom(s,1);var kw='';while(!endsym(s[cp])&&kw.length<8)kw+=s[cp++];
        if(kw==='ifdef'||kw==='ifndef'){
          var yes=kw==='ifdef';cp=skipcom(s,cp+1);var scp=cp;
          if(!incom){
            r.v=3;
            for(var k=0;k<S.length;k++)if(S[k].in===0&&s.slice(scp,scp+S[k].n.length)===S[k].n&&endsym(s[scp+S[k].n.length])){r.sym=k;r.v=yes!==S[k].t?2:1;break}
          }
        }else if(kw==='if')r.v=3;else if(kw==='else')r.v=4;else if(kw==='endif')r.v=5;
      }
      if(!text&&!reject)for(;cp<s.length;){
        if(incom)cp=skipcom(s,cp);else if(inq[0])cp=skipq(s,cp,0);else if(inq[1])cp=skipq(s,cp,1);
        else if(s[cp]==='/'&&s[cp+1]==='*')cp=skipcom(s,cp);else if(s[cp]==='\'')cp=skipq(s,cp,0);else if(s[cp]==='"')cp=skipq(s,cp,1);else cp++;
      }
      return r;
    }
    function doif(sym,inif,prev,depth){
      var stline=ln;
      for(;;){
        var r=check(),k,e;
        switch(r.v){
        case 0:flush(true);break;
        case 1:case 2:
          k=r.sym;var thisrej=reject;
          if(r.v===1)S[k].in=1;else{if(reject<2)reject=S[k].ig?1:2;S[k].in=-1}
          if(S[k].ig)flush(true);else{exit=1;flush(false)}
          if((e=doif(k,1,thisrej,depth+1))!==0)return error(e,stline,depth);
          break;
        case 3:flush(true);if((e=doif(-1,1,reject,depth+1))!==0)return error(e,stline,depth);break;
        case 4:
          if(inif!==1)return error(2,ln,depth);
          inif=2;
          if(sym>=0){if((S[sym].in=-S[sym].in)<0)reject=S[sym].ig?1:2;else reject=prev;if(!S[sym].ig){flush(false);break}}
          flush(true);break;
        case 5:
          if(inif===0)return error(3,ln,depth);
          if(sym>=0){S[sym].in=0;reject=prev;if(!S[sym].ig){flush(false);return 0}}
          flush(true);return 0;
        case 6:
          e=incom?5:inq[0]?6:inq[1]?7:0;
          if(inif){if(e)error(e,stq,depth);return error(4,stline,depth)}
          return e?error(e,stq,depth):0;
        }
      }
    }
    doif(-1,0,0,0);
    P.say(out);P.status(exit);
  }
  if(F.length)go(bytesOf(readable(F[0])));else stdinStream(go);
});

/* ---------- xstr: ucb/xstr.c. The strings of a C program go to the file strings (shared: a string that ends another is found in it),
   and x.c gets the program with (&xstr[n]) for each; xs.c is made to hold them unless -c. x.c is opened for writing before the
   file is read, so xstr x.c leaves nothing of it to read. With -c the strings file is read first and added to ---------- */
cmd('xstr','/usr/ucb',function(a){
  var A=a.slice(),cflg=false,vflg=false,readstd=false;
  while(A.length&&A[0].charAt(0)==='-'){
    var cp=A.shift().slice(1);if(!cp){readstd=true;continue}
    for(var i=0;i<cp.length;i++){var c=cp.charAt(i);if(c==='c')cflg=true;else if(c==='v')vflg=true;else err('usage: xstr [ -v ] [ -c ] [ - ] [ name ... ]')}
  }
  var strings=cflg||!A.length&&!readstd?'strings':null,H=[],mesgpt=0;
  function hashit(str,isnew){
    for(var k=0;k<H.length;k++){var d=H[k].s.length-str.length;if(d>=0&&H[k].s.slice(d)===str)return H[k].pt+d}
    H.push({pt:mesgpt,s:str,nw:isnew});mesgpt+=str.length+1;return mesgpt-str.length-1;
  }
  if(strings){var sn=readable(strings);if(sn){var old=bytesOf(sn).split('\u0000');old.pop();old.forEach(function(x){hashit(x,false)})}}
  function process(src){
    var o='extern char\txstr[];\n',L=src.split(/(?<=\n)/),incomm=false;
    for(var li=0;li<L.length;li++){
      var lb=L[li];
      if(lb.charAt(0)==='#'){o+=lb.charAt(1)===' '&&/[0-9]/.test(lb.charAt(2))?'#line'+lb.slice(1):lb;continue}
      for(var j=0;j<lb.length;){
        var c=lb.charAt(j++);
        if(c==='"'&&!incomm){ /* yankstr() */
          var d='',ok=true;
          for(;;){
            if(j>=lb.length){break}
            c=lb.charAt(j++);
            if(c==='"'){j++;break}
            if(c==='\\'){
              c=lb.charAt(j++);
              if(!c)break;
              if(c==='\n'){li++;if(li>=L.length){ok=false;break}lb=L[li];j=0;continue}
              var e='b\bt\tr\rn\nf\f\\\\""'.indexOf(c);
              if(e>=0&&e%2===0){d+='b\bt\tr\rn\nf\f\\\\""'.charAt(e+1);continue}
              if(!/[0-7]/.test(c)){d+='\\';d+=c;continue}
              var v=+c;if(/[0-7]/.test(lb.charAt(j))){v=v*8+(+lb.charAt(j++));if(/[0-7]/.test(lb.charAt(j)))v=v*8+(+lb.charAt(j++))}
              d+=String.fromCharCode(v);continue;
            }
            d+=c;
          }
          if(!ok)return o;
          j--;o+='(&xstr['+hashit(d,true)+'])';continue;
        }
        if(c==='\''&&!incomm){o+=c;if(j<lb.length)o+=lb.charAt(j++);continue}
        if(c==='/'&&!incomm&&lb.charAt(j)==='*'){incomm=true;j++;o+='/*';continue}
        if(c==='*'&&incomm&&lb.charAt(j)==='/'){incomm=false;j++;o+='*/';continue}
        o+=c;
      }
    }
    return o;
  }
  function finish(){
    var nw=H.filter(function(h){return h.nw}).length;
    if(vflg)H.forEach(function(h){err((h.nw?'new at ':'found at ')+h.pt+':'+h.s.replace(/[\u0000-\u001f]/g,function(c){return '^'+String.fromCharCode(c.charCodeAt(0)+96)}).replace(/\u007f/g,'^?'))});
    var all=H.map(function(h){return h.s+'\u0000'}).join('');
    if(!(nw===0&&H.length)){if(strings&&!writeBytes(strings,all)){err(strings+': Permission denied');P.status(4);return}}
    if(!cflg){
      var x='char\txstr[] = {\n';
      for(var i=0;;i+=8){var r=all.slice(i,i+8);for(var k=0;k<r.length;k++)x+='0x'+('0'+r.charCodeAt(k).toString(16)).slice(-2)+',';x+='\n';if(r.length<8)break}
      if(!P.writeFile('xs.c',lines(x+'};\n'),false)){err('xs.c: Permission denied');P.status(6);return}
    }
    P.status(0);
  }
  (function next(){
    if(!readstd&&!A.length){finish();return}
    if(!P.writeFile('x.c',[],false)){err('x.c: Permission denied');P.status(1);return}
    if(readstd){readstd=false;stdinStream(function(s){P.writeFile('x.c',lines(process(s)),false);next()});return}
    var f=A.shift(),n=readable(f);
    if(!n){err(f+': '+cannot(f));P.status(2);return}
    P.writeFile('x.c',lines(process(bytesOf(n))),false);next();
  })();
});

/* ---------- fsplit: usr.bin/f77/src/fsplit/fsplit.c. Each Fortran subprogram (up to an end card) into a file of its own, named for it:
   name.f, main000.f for a program with no name, blkdta000.f for a block data, zzz000.f for what has none; -e name only those ---------- */
cmd('fsplit','/usr/ucb',function(a){
  var A=a.slice(),ex=[],found=[];
  function bad(){err('fsplit: usage:  fsplit [-e efile] ... [file] ');P.status(1)}
  while(A.length&&A[0].slice(0,2)==='-e'){var x=A.shift().slice(2);if(!x){if(!A.length){bad();return}x=A.shift()}ex.push(x);found.push(false)}
  if(A.length>1){bad();return}
  if(A.length&&!readable(A[0])){err('fsplit: cannot open '+A[0]);P.status(1);return}
  function trimi(s,i){while(s[i]===' '||s[i]==='\t')i++;return i}
  function skiplab(s){for(var i=0;i<6;i++){if(s[i]===' ')continue;if(s[i]==='\t')return i+1;return -1}return 6}
  function look(s,i,m){for(var k=0;k<m.length;k++){i=trimi(s,i);if(s[i++]!==m[k])return -1}return i}
  function lend(s){var i=skiplab(s);if(i<0)return false;for(var k=0;k<3;k++){i=trimi(s,i);if((s[i]||'').toLowerCase()!=='end'[k])return false;i++}i=trimi(s,i);return i>=72||s[i]==='\n'}
  function getName(base,n){ /* the first of base000.f, base001.f ... that is not there */
    for(var k=0;k<1000;k++){var nm=base+('00'+k).slice(-3)+'.f';if(!P.named(nm))return nm}
    err('fsplit: ran out of file names');P.status(1);return null;
  }
  function scan(s,i){var o='';i=trimi(s,i);while(s[i]!=='('&&s[i]!=='\n'&&i<s.length){if(s[i]!==' '&&s[i]!=='\t')o+=s[i];i++}return o?o+'.f':null}
  function functs(s){var i=-1;['character','logical','real','integer','doubleprecision','complex','doublecomplex'].some(function(w){return (i=look(s,0,w))>=0});if(i<0)return -1;while(/[ \t*0-9()]/.test(s[i]||''))i++;return look(s,i,'function')}
  function lname(buf,x){
    if(/^[cC*]/.test(buf))return null;
    if(/^[ \t]*\n/.test(buf))return null;
    var i=skiplab(buf);if(i<0)i=0; /* a labelled card: the pointer it gives back is null, and nothing matches */
    var line=buf.slice(i,72).toLowerCase().replace(/\n.*$/,'')+'\n',p;
    if((p=look(line,0,'subroutine'))>=0||(p=look(line,0,'function'))>=0||(p=functs(line))>=0)return scan(line,p)||x;
    if((p=look(line,0,'program'))>=0)return scan(line,p)||getName('main');
    if((p=look(line,0,'blockdata'))>=0)return scan(line,p)||getName('blkdta');
    return getName('main');
  }
  function go(src){
    var L=src.split(/(?<=\n)/),at=0,out=[];
    if(L.length&&!/\n$/.test(L[L.length-1]))L.pop();
    for(;;){
      var x=getName('zzz');if(!x)break;
      var body=[],name=null;
      while(at<L.length){var b=L[at++];body.push(b);if(lend(b))break;if(name===null)name=lname(b,x)}
      if(!body.length){var st=0;ex.forEach(function(e,i){if(!found[i]){st=1;err('fsplit: '+e+' not found')}});P.say(out);P.status(st);return}
      var keep=!ex.length;
      if(name&&ex.length){var k=ex.indexOf(name.slice(0,-2));if(k>=0){found[k]=keep=true}}
      if(!keep)continue;
      if(name){
        if(!P.named(name)){P.writeFile(name,lines(body.join('')),false);out.push(name)}
        else if(name===x){P.writeFile(x,lines(body.join('')),false);out.push(x)}
        else{P.writeFile(x,lines(body.join('')),false);out.push(name+' already exists, put in '+x)}
      }else if(!ex.length){P.writeFile(x,lines(body.join('')),false);out.push(x)}
    }
    P.say(out);
  }
  if(A.length)go(bytesOf(readable(A[0])));else stdinStream(go);
});

/* ---------- what: ucb/what.c. Each file's name, then what follows each @(#) in it, up to a NUL, ", >, or newline. The programs here
   have no bytes of their own: what the real ones print is below, for /bin and /usr/bin up to crypt (their libc and their own
   SCCS lines, a line each, as what printed them on the real system); for others nothing is found ---------- */
var WHATD=[
"strlen.s        5.3 (Berkeley) 3/9/86|strcmp.s        5.3 (Berkeley) 3/9/86|test.c  4.2 (Berkeley) 5/11/86|atoi.c  5.2 (",
"Berkeley) 3/9/86|exit.c  5.2 (Berkeley) 3/9/86|fakcu.c 5.2 (Berkeley) 3/9/86|isatty.c        5.2 (Berkeley) 3/9/86|messa",
"ge.c       4.3 8/11/83|optab.c 4.3 10/27/82|assizetab.c     5.1 (Berkeley) 4/30/85|reset.c 5.4 (Berkeley) 3/9/86|errlst.",
"c        5.2 (Berkeley) 3/9/86|strcat.s        5.3 (Berkeley) 3/9/86|strcpy.s        5.3 (Berkeley) 3/9/86|udiv.s  5.2 (",
"Berkeley) 3/9/86|urem.s  5.2 (Berkeley) 3/9/86|bzero.s 5.3 (Berkeley) 3/9/86|bcopy.s 5.3 (Berkeley) 3/9/86|access.c     ",
"   4.8 10/13/84|command.c       4.6 10/13/84|expr.c  4.8 8/11/83|format.c        4.3 2/27/86|input.c 4.2 8/11/83|main.c ",
"4.3 4/1/82|opset.c 4.5 5/27/85|output.c        4.4 4/26/85|pcs.c   4.2 8/11/83|print.c 4.11 5/2/85|runpcs.c        4.6 4",
"/25/85|setup.c 4.10 (Berkeley) 85/05/09|sym.c 4.2 3/24/85|perror.c        5.2 (Berkeley) 3/9/86|ctype_.c        5.4 (Ber",
"keley) 3/9/86|ctime.c 5.5 (Berkeley) 3/9/86|signal.c        5.2 (Berkeley) 3/9/86|getenv.c        5.2 (Berkeley) 3/9/86|",
"sprintf.c       5.2 (Berkeley) 3/9/86|doprnt.c        5.4 (Berkeley) 3/9/86|flsbuf.c        5.2 (Berkeley) 3/9/86|findio",
"p.c       5.6 (Berkeley) 3/9/86|calloc.c        5.2 (Berkeley) 3/9/86|malloc.c        5.6 (Berkeley) 3/9/86|atof.s  5.3 ",
"(Berkeley) 3/9/86|ldexp.s 5.2 (Berkeley) 3/9/86|strncpy.s       5.3 (Berkeley) 3/9/86|strncmp.s       5.3 (Berkeley) 3/9",
"/86|ar.c    5.2 (Berkeley) 4/23/85| Copyright (c) 1980 Regents of the University of California.|mktemp.c        5.2 (Ber",
"keley) 3/9/86|fprintf.c       5.2 (Berkeley) 3/9/86|printf.c        5.2 (Berkeley) 3/9/86|scanf.c 5.2 (Berkeley) 3/9/86|",
"doscan.c        5.2 (Berkeley) 3/9/86|filbuf.c        5.3 (Berkeley) 3/9/86|ungetc.c        5.3 (Berkeley) 3/26/86|aspse",
"udo.c      5.1 (Berkeley) 4/30/85|asscan1.c       5.1 (Berkeley) 4/30/85|asscan2.c       5.1 (Berkeley) 4/30/85|asscan3.",
"c       5.1 (Berkeley) 4/30/85|asscan4.c       5.1 (Berkeley) 4/30/85|bignum1.c       5.1 (Berkeley) 4/30/85|bignum2.c  ",
"     5.1 (Berkeley) 4/30/85|natof.c 5.1 (Berkeley) 4/30/85|floattab.c      5.1 (Berkeley) 4/30/85|asparse.c       5.2 (B",
"erkeley) 6/19/85|asexpr.c        5.2 (Berkeley) 6/19/85| Copyright (c) 1982 Regents of the University of California.|asm",
"ain.c        5.2 (Berkeley) 10/21/85|assyms.c        5.1 (Berkeley) 4/30/85|asjxxx.c        5.2 (Berkeley) 6/19/85|ascod",
"e.c        5.1 (Berkeley) 4/24/85|asio.c  5.1 (Berkeley) 4/30/85|abort.c 5.3 (Berkeley) 3/9/86|freopen.c       5.2 (Berk",
"eley) 3/9/86|fwrite.c        5.2 (Berkeley) 3/9/86|fputc.c 5.2 (Berkeley) 3/9/86|fseek.c 5.3 (Berkeley) 3/9/86|fread.c 5",
".2 (Berkeley) 3/9/86|qsort.c 5.2 (Berkeley) 3/9/86|fopen.c 5.2 (Berkeley) 3/9/86|yaccpar 4.1     (Berkeley)      2/11/83",
"|b.c     4.2 8/11/83|main.c  4.4 (Berkeley) 12/8/84|token.c 4.3 (Berkeley) 12/8/84|tran.c  4.4 12/9/83|lib.c   4.4 9/17/",
"84|run.c   4.5 12/4/84|parse.c 4.2 8/11/83|freeze.c        4.2 8/11/83|exp.c   4.3 (Berkeley) 8/21/85|exp__E.c        1.",
"2 (Berkeley) 8/21/85|log.c   4.5 (Berkeley) 8/21/85|log__L.c        1.2 (Berkeley) 8/21/85|popen.c 5.4 (Berkeley) 3/26/8",
"6|fdopen.c        5.2 (Berkeley) 3/9/86|cat.c   5.2 (Berkeley) 12/6/85|setbuf.c        5.2 (Berkeley) 3/9/86|cc.c 4.13 9",
"/18/85|bcmp.s  5.3 (Berkeley) 3/9/86|fgets.c 5.3 (Berkeley) 3/9/86|index.s 5.3 (Berkeley) 3/9/86|rindex.s        5.3 (Be",
"rkeley) 3/9/86| Copyright (c) 1983 Regents of the University of California.|passwd.c        4.24 (Berkeley) 5/28/86|cryp",
"t.c 5.2 (Berkeley) 3/9/86|getusershell.c  5.2 (Berkeley) 3/9/86|getpwnamuid.c   5.2 (Berkeley) 3/9/86|getpwent.c      5.",
"2 (Berkeley) 3/9/86|ndbm.c  5.3 (Berkeley) 3/9/86|getlogin.c      5.3 (Berkeley) 5/9/86|getpass.c       5.2 (Berkeley) 3",
"/9/86|time.c  5.3 (Berkeley) 3/9/86|ttyslot.c       5.2 (Berkeley) 3/9/86|getttyent.c     5.4 (Berkeley) 5/19/86|rew.c  ",
" 5.2 (Berkeley) 3/9/86|ttyname.c       5.2 (Berkeley) 3/9/86|closedir.c      5.2 (Berkeley) 3/9/86|opendir.c       5.2 (",
"Berkeley) 3/9/86|readdir.c       5.2 (Berkeley) 3/9/86|chgrp.c 5.7 (Berkeley) 6/4/86|getgrgid.c      5.2 (Berkeley) 3/9/",
"86|getgrnam.c      5.2 (Berkeley) 3/9/86|getwd.c 5.2 (Berkeley) 3/9/86|getgrent.c      5.2 (Berkeley) 3/9/86|chmod.c 5.5",
" (Berkeley) 5/22/86|cmp.c   4.2 (Berkeley) 4/29/83|cp.c    4.13 (Berkeley) 10/11/85|doprnt.c        5.2 (Berkeley) 6/6/8",
"5@\u000fB\u000f\u0000|alloc.c 5.3 (Berkeley) 3/29/86|printf.c        5.2 (Berkeley) 6/6/85|sh.c    5.3 (Berkeley) 3/29/86|sh.char.c    ",
"   5.3 (Berkeley) 3/29/86|sh.dir.c        5.3 (Berkeley) 6/11/85|sh.dol.c        5.3 (Berkeley) 3/29/86|sh.err.c        ",
"5.3 (Berkeley) 5/13/86|sh.exec.c       5.2 (Berkeley) 6/6/85|sh.exp.c        5.3 (Berkeley) 6/23/85|sh.file.c       5.6 ",
"(Berkeley) 5/18/86|sh.func.c       5.3 (Berkeley) 5/13/86|sh.glob.c       5.4 (Berkeley) 5/13/86|sh.hist.c       5.2 (Be",
"rkeley) 6/6/85|sh.init.c       5.2 (Berkeley) 6/6/85|sh.lex.c        5.4 (Berkeley) 3/29/86|sh.misc.c       5.3 (Berkele",
"y) 3/29/86|sh.parse.c      5.3 (Berkeley) 5/13/86|sh.print.c      5.2 (Berkeley) 6/6/85|sh.proc.c       5.5 (Berkeley) 5",
"/13/86|sh.sem.c        5.4 (Berkeley) 5/13/86|sh.set.c        5.2 (Berkeley) 6/6/85|sh.time.c       5.4 (Berkeley) 5/13/",
"86|setjmp.s        5.5 (Berkeley) 3/9/86|seekdir.c       5.2 (Berkeley) 3/9/86|setjmperr.c     5.2 (Berkeley) 3/9/86|sle",
"ep.c 5.2 (Berkeley) 3/9/86|telldir.c       5.2 (Berkeley) 3/9/86|ntohl.c 5.3 (Berkeley) 3/9/86|ntohs.c 5.3 (Berkeley) 3/",
"9/86|htons.c 5.3 (Berkeley) 3/9/86|htonl.c 5.3 (Berkeley) 3/9/86| Copyright (c) 1985 Regents of the University of Califo",
"rnia.|date.c  4.19 (Berkeley) 5/18/86|getservbyname.c 5.3 (Berkeley) 5/19/86|getservent.c    5.3 (Berkeley) 5/19/86|sysl",
"og.c        5.9 (Berkeley) 5/7/86|alarm.c 5.2 (Berkeley) 3/9/86|timezone.c      5.2 (Berkeley) 3/9/86|dd.c    4.4 (Berke",
"ley) 1/22/85|df.c    5.1 (Berkeley) 4/30/85|fstab.c 5.2 (Berkeley) 3/9/86|fputs.c 5.4 (Berkeley) 4/1/86|diff.c 4.6 4/3/8",
"6|diffdir.c       4.9 (Berkeley) 8/28/84|diffreg.c 4.16 3/29/86|ftell.c 5.2 (Berkeley) 3/9/86|du.c    4.11 (Berkeley) 7/",
"1/83|ed.c    4.4 (Berkeley) 4/26/86|gtty.c  5.2 (Berkeley) 3/9/86|stty.c  5.2 (Berkeley) 3/9/86|echo.c  4.2 (Berkeley) 5",
"/27/85|expr.y  4.4 (Berkeley) 5/21/84|atol.c  5.2 (Berkeley) 3/9/86|grep.c  4.6 (Berkeley) 5/14/84|hostid.c        5.4 (",
"Berkeley) 5/19/86|gethostnamadr.c 6.12 (Berkeley) 5/19/86|res_mkquery.c   6.3 (Berkeley) 3/17/86|res_comp.c      6.7 (Be",
"rkeley) 3/11/86|res_send.c      6.13 (Berkeley) 5/7/86|res_init.c      6.5 (Berkeley) 4/11/86|inet_addr.c     5.2 (Berke",
"ley) 3/9/86|hostname.c      5.1 (Berkeley) 4/30/85|kill.c  4.4 (Berkeley) 4/20/86|ld.c    5.4 (Berkeley) 11/26/85|ln.c 4",
".6 11/15/85|login.c 5.15 (Berkeley) 4/12/86|execvp.c        5.2 (Berkeley) 3/9/86|getttynam.c     5.2 (Berkeley) 3/9/86|",
"initgroups.c    5.3 (Berkeley) 4/27/86|rcmd.c  5.11 (Berkeley) 5/6/86|inet_ntoa.c     5.2 (Berkeley) 3/9/86|setgid.c    ",
"    5.2 (Berkeley) 3/9/86|setuid.c        5.2 (Berkeley) 3/9/86|ls.c    5.6 (Berkeley) 5/12/86|mail.c  4.25 (Berkeley) 5",
"/1/85|mkstemp.c       5.2 (Berkeley) 3/9/86|strcmpn.c       4.3 (Berkeley) 3/9/86|system.c        5.2 (Berkeley) 3/9/86|",
" MAKE.  VERSION 2.61     13 AUGUST 1980|ident.c 4.1 (Berkeley) 81/02/28|main.c  4.8 (Berkeley) 86/01/09|doname.c        ",
"4.8 (Berkeley) 85/09/18|misc.c  4.3 (Berkeley) 85/08/30|files.c 4.12 (Berkeley) 86/01/09|dosys.c 4.10 (Berkeley) 12/23/8",
"4|gram.y  4.1 (Berkeley) 81/02/28|siglist.c       5.2 (Berkeley) 3/9/86|mkdir.c 5.1 (Berkeley) 4/30/85|mt.c    5.1 (Berk",
"eley) 4/30/85|mv.c    5.3 (Berkeley) 5/15/86|nice.c  5.2 (Berkeley) 1/12/86|nm.c 4.7 5/19/86|puts.c  5.4 (Berkeley) 4/1/",
"86|od.c    5.12 (Berkeley) 5/14/84|pagesize.c      5.1 (Berkeley) 4/30/85|pr.c    4.5 (Berkeley) 12/12/84|abs.s   5.3 (B",
"erkeley) 3/9/86|strncat.s       5.3 (Berkeley) 3/9/86|ps.c    5.9 (Berkeley) 5/8/86|pwd.c   5.1 (Berkeley) 4/30/85|rcp.c",
"   5.4 (Berkeley) 9/12/85|rm.c    4.18 (Berkeley) 1/6/86|rmail.c 4.8 (Berkeley) 5/15/86|rmdir.c 5.1 (Berkeley) 4/30/85|a",
"rgs.c  4.4 7/31/85|blok.c  4.2 8/11/83|builtin.c       4.2 8/11/83|cmd.c   4.2 8/11/83|ctype.c 4.2 8/11/83|error.c 4.2 8",
"/11/83|expand.c        4.5 8/11/83|fault.c 4.3 8/11/83|io.c    4.3 3/19/85|macro.c 4.3 8/11/83|main.c  4.3 3/19/85|msg.c",
"   4.4 5/22/85|name.c  4.4 10/31/85|print.c 4.2 8/11/83|service.c       4.4 3/19/85|setbrk.c        4.2 8/11/83|stak.c  ",
"4.2 8/11/83|string.c        4.2 8/11/83|word.c  4.6 10/31/85|xec.c   4.3 8/11/83|pause.c 5.2 (Berkeley) 3/9/86|times.c 5",
".2 (Berkeley) 3/9/86|size.c  4.4 (Berkeley) 4/22/85|strip.c 5.1 (Berkeley) 4/30/85|stty.c  5.4 (Berkeley) 4/4/86|su.c   ",
" 5.4 (Berkeley) 1/13/86|sync.c  4.1 (Berkeley) 10/1/80|tar.c   5.7 (Berkeley) 4/26/86|setbuffer.c     5.2 (Berkeley) 3/9",
"/86|tee.c   5.4 (Berkeley) 12/14/85|time.c  4.5 (Berkeley) 7/1/83|tp0.c   4.1 12/18/82|tp1.c   4.2 6/28/84|tp2.c   4.1 1",
"2/18/82|tp3.c   4.1 12/18/82|swab.c  5.3 (Berkeley) 3/9/86|wall.c  5.3 (Berkeley) 4/20/86|who.c   5.1 (Berkeley) 5/2/85|",
"write.c 4.13 3/13/86|addbib.c        4.2 (Berkeley) 11/2/84|driver.c        4.4 (Berkeley) 9/21/85|arc.c   5.2 (Berkeley",
") 4/30/85|circle.c        5.2 (Berkeley) 4/30/85|close.c 5.2 (Berkeley) 4/30/85|cont.c  5.3 (Berkeley) 4/30/85|dot.c   5",
".3 (Berkeley) 4/30/85|erase.c 5.2 (Berkeley) 4/30/85|label.c 5.2 (Berkeley) 4/30/85|line.c  5.2 (Berkeley) 6/6/85|linemo",
"d.c       5.2 (Berkeley) 4/30/85|move.c  5.2 (Berkeley) 4/30/85|open.c  5.2 (Berkeley) 4/30/85|point.c 5.2 (Berkeley) 4/",
"30/85|space.c 5.2 (Berkeley) 4/30/85|subr.c  5.2 (Berkeley) 4/30/85|ar11.c  4.3 (Berkeley) 12/6/82|at.c    5.4 (Berkeley",
") 5/28/86|atoplot.c       4.2 (Berkeley) 1/9/85|arc.c   4.1 (Berkeley) 6/27/83|circle.c        4.1 (Berkeley) 6/27/83|cl",
"ose.c 4.1 (Berkeley) 6/27/83|cont.c  4.1 (Berkeley) 6/27/83|dot.c   4.1 (Berkeley) 6/27/83|erase.c 4.1 (Berkeley) 6/27/8",
"3|label.c 4.1 (Berkeley) 6/27/83|line.c  4.1 (Berkeley) 6/27/83|linmod.c        4.1 (Berkeley) 6/27/83|move.c  4.1 (Berk",
"eley) 6/27/83|open.c  4.1 (Berkeley) 6/27/83|point.c 4.1 (Berkeley) 6/27/83|putsi.c 4.1 (Berkeley) 6/27/83|space.c 4.1 (",
"Berkeley) 6/27/83|atq.c   5.2 (Berkeley) 5/28/86|scandir.c       5.2 (Berkeley) 3/9/86|atrm.c  5.2 (Berkeley) 5/28/86|ba",
"sename.c      4.2 (Berkeley) 10/20/82|bc.y    4.3 (Berkeley) 85/11/28|cont.c  5.2 (Berkeley) 4/30/85|dot.c   5.2 (Berkel",
"ey) 4/30/85|line.c  5.2 (Berkeley) 4/30/85|cal.c   4.3 (Berkeley) 83/08/11|cb.c    4.3 (Berkeley) 2/17/86|checkeq.c     ",
"  4.2 (Berkeley) 4/29/83|col.c   4.2 (Berkeley) 5/15/84|comm.c  4.2 (Berkeley) 4/29/83|modf.s  5.2 (Berkeley) 3/9/86|crt",
"driver.c     4.2 (Berkeley) 1/9/85|crtplot.c       4.1 (Berkeley) 11/11/83|cr_put.c        5.1 (Berkeley) 6/7/85|cr_tty.",
"c        5.2 (Berkeley) 11/8/85|curses.c        5.2 (Berkeley) 11/8/85|endwin.c        5.1 (Berkeley) 6/7/85|longname.c ",
"     5.1 (Berkeley) 6/7/85|putchar.c       5.1 (Berkeley) 6/7/85|refresh.c       5.1 (Berkeley) 6/7/85|scroll.c        5",
".1 (Berkeley) 6/7/85|touchwin.c      5.1 (Berkeley) 6/7/85|deleteln.c      5.1 (Berkeley) 6/7/85|erase.c 5.1 (Berkeley) ",
"6/7/85|id_subwins.c    5.1 (Berkeley) 6/7/85|move.c  5.2 (Berkeley) 10/8/85|termcap.c       5.1 (Berkeley) 6/5/85|tgoto.",
"c 5.1 (Berkeley) 6/5/85|tputs.c 5.1 (Berkeley) 6/5/85|crypt.c 4.3 (Berkeley) 1/25/85"].join('').split('|');
var WHATF={
"/bin/[":"00010203040506",
"/bin/adb":"0708090a0b00010c0d0e0f0g0h0i0j0k0l0m0n0o0p0q0r0s0t0u0v0w0x0y0z1011121304140615",
"/bin/ar":"16170b001801190e0f0g0h1a1b1c1d0v1e1f1g0w0x0y10111h1i121304140615",
"/bin/as":"1j1617000e0g0h1k1l1m1n1o1p1q1r1s1t1u1v1w1x1y091z202122232403251d1e260w0y10111h27121304140615",
"/bin/awk":"16170b0001190c0d0g0h28292a2b2c2d2e2f2g2h2i2j2k2l032m1d0v1e1f1g0w10111h271i121304140615",
"/bin/cat":"0b000g0h2n1d0v1e2o111h27121304140615",
"/bin/cc":"00180c0d0g0h2p1d1e0y1011121304140615",
"/bin/chfn":"2q0b00182r2s2t01190c0d0e0g0h2u2v2w2x2y2z033031322m1d0v1e2o0w0y331134351h27363738393a121304140615",
"/bin/chgrp":"2q0b002r010c0d0g0h3b3c3d3e3f2y2z03301d0v0w111h273638393a121304140615",
"/bin/chmod":"0b000d0g0h3g3e1d0v1138393a121304140615",
"/bin/chsh":"2q0b00182r2s2t01190c0d0e0g0h2u2v2w2x2y2z033031322m1d0v1e2o0w0y331134351h27363738393a121304140615",
"/bin/cmp":"0b000g0h3h0v1e0w111h27121304140615",
"/bin/cp":"0b002t010g0h2u3i1d0v10111h38393a121304140615",
"/bin/csh":"3j3k3l3m3n3o3p3q3r3s3t3u3v3w3x3y3z4041424344452q1617460b002r2s2t010c0d0e0g0h203e2y2z03301d0v264748490y4a330z1h273638393a121306",
"/bin/date":"4b4c4d4e0b00182r2s2t01190c0d0g0h4f4g4h4i03311d0v1e4j4k0x0y334l0z101134351h27363738393a121304140615",
"/bin/dd":"0b000g0h4m1d0v0y11121304140615",
"/bin/df":"0b002r01190d0g0h1b4n4o1d0v1e0w111h27121304140615",
"/bin/diff":"4p0b002t010c0d0e0f0g0h4q4r4s4t1c2403251d0v1e260w0x0y10111h2738393a121304140615",
"/bin/du":"0b002s2t010d0g0h4u1d0v1e474a101138393a121304140615",
"/bin/e":"46180e0f0h4v4w1c484x0y33040515",
"/bin/echo":"4p0g0h4y121304140615",
"/bin/ed":"46180e0f0h4v4w1c484x0y33040515",
"/bin/expr":"0018010d0g0h284z501d1e1011121304140615",
"/bin/false":"",
"/bin/grep":"0b000g0h5121241d0v1e0w111h121304140615",
"/bin/hostid":"2q16174c4d4e0b00182r2s01190d0g0h2u525354551d0v1e1f1g5657580w10111h27361i121304140615",
"/bin/hostname":"0b000g0h2u590v1e11121304140615",
"/bin/kill":"0b010g0h5a031e0w11121304140615",
"/bin/ld":"0b001801190f0g0h1b5b50031e0w0y11121304140615",
"/bin/ln":"0b002t010g0h5c1d0v1e1011121304140615",
"/bin/login":"2q4c4d4e0b00182r2s2t01190c0d0g0h1b5d2w5e3d5f5g3f5h2y2z035i30535455322m1d0v1e2o5j5657580w5k494j4k0x0y330z101134351h27363738393a121304140615",
"/bin/ls":"2q00182r010c0d0g0h1b5l4w3f2y2z03301d1e260x3310111h273638393a121304140615",
"/bin/mail":"4p2q4c4d4e460b00182r2s2t01190c0d0e0f0g0h5m4t4h4i5n242l2y2z0330535455312m1d0v1e5657580w485k5o0x5p0y330z101134351h27363738393a121304140615",
"/bin/make":"00182s2t01190c0d0e0g0h5q5r5s5t5u5v5w285x505e24251d1e470w5y490y4a330z10111h2738393a121304140615",
"/bin/mkdir":"0b000g0h2u5z1d0v11121304140615",
"/bin/mt":"0b0001190g0h1b60031d0v1e0z11121304140615",
"/bin/mv":"0b000g0h1b611d0v10111h121304140615",
"/bin/nice":"4p0b002s0g0h1b625e030v490z121304140615",
"/bin/nm":"01190e0g0h63504t24251d1e2610111h27121304140615",
"/bin/od":"4p642q0b000e0g0h652124251d0v1e10111h121304140615",
"/bin/pagesize":"0g0h2u661e11121304140615",
"/bin/passwd":"2q0b00182r2s2t01190c0d0e0g0h2u2v2w2x2y2z033031322m1d0v1e2o0w0y331134351h27363738393a121304140615",
"/bin/pr":"0b000c0d0e0g0h6703251d0v2o0x0y3310111h273738393a121304140615",
"/bin/ps":"682q690b00182r01190c0d0e0g0h1b6a2h2i2j2k22242y2z0330251d0v1e265j0w5k10111h27363738393a121304140615",
"/bin/pwd":"0d0g0h1b6b3e1d1e1138393a121304140615",
"/bin/rcp":"2q4c4d4e0b00182r2s2t01190c0d0g0h2u6c4h4i5h2y2z035i305354551d0v5657580w5k490y10111h273638393a121304140615",
"/bin/rm":"00010d0g0h6d1d1e111h38393a121304140615",
"/bin/rmail":"4p161769002r2s2t190c0d0g0h6e2l2m1d1f1g0w10111h1i121304140615",
"/bin/rmdir":"0b000g0h2u6f1d0v11121304140615",
"/bin/sed":"0g0h1d111h27121304140615",
"/bin/sh":"2q460e0f6g6h6i6j6k6l6m6n6o6p6q6r6s6t6u6v6w6x6y6z4w70484k0y7138393a040506",
"/bin/size":"0e0g0h72251e111h27121304140615",
"/bin/strip":"0b000g0h2u731d0v1e0y11121304140615",
"/bin/stty":"0b00010g0h1b74031d0v1e2o11121304140615",
"/bin/su":"2q0b00182r2s2t01190c0d0g0h1b752w3c5g3f2y2z033031322m1d0v2o5j5k4j4k0x0y33101134351h27363738393a121304140615",
"/bin/sync":"760405",
"/bin/tar":"16170b002t010d0e0f0g0h1b77213e1c2403251d0v1e1f1g47780w0x5p0y4a3310111h273638393a1i121304140615",
"/bin/tee":"790y0405",
"/bin/test":"00010203040506",
"/bin/time":"0b002s0g0h7a5e1d0v490y0z11121304140615",
"/bin/tp":"000d0g0h7b7c7d7e1e7f0x111h38393a121304140615",
"/bin/true":"",
"/bin/wall":"0b00182r2s2t01190c0d0g0h1b7g211d0v0x33101134351h27363738393a121304140615",
"/bin/who":"642q00182r2t010c0d0e0g0h1b7h2y2z0330251d1e2o0x33111h27363738393a121304140615",
"/bin/write":"0b002t01190c0d0e0g0h7i251d0v1e5j0w4k0x0y330z111h273738393a121304140615",
"/usr/bin/addbib":"4p640b002r2s0g0h7j5e1d0v1e0w490y0z111h27121304140615",
"/usr/bin/aedplot":"4p00010g0h7k7l7m7n7o7p7q7r7s7t7u7v7w7x7y4w031d2o4x111h27121304140615",
"/usr/bin/ar11":"0b00010e0f0g0h7z1c1d0v1e0x0y11121304140615",
"/usr/bin/at":"4p2q0b002r01190c0d0g0h2u80233e2y2z03301d0v1e0w5k0x0y0z10111h273638393a121304140615",
"/usr/bin/atoplot":"16170g0h8182838485868788898a8b8c8d8e8f031d1f1g0w111h271i121304140615",
"/usr/bin/atq":"2q16170b002r2t010c0d0g0h2u8g2y2z03301d0v1e8h261f1g0w0x10111h273638393a1i121304140615",
"/usr/bin/atrm":"4p2q16170b002r010c0d0g0h2u8i2y2z03301d0v1e8h261f1g0w111h273638393a1i121304140615",
"/usr/bin/basename":"640g0h8j121304140615",
"/usr/bin/bc":"0g0h288k1e0y111h27121304140615",
"/usr/bin/bgplot":"0g0h7k7m7l8l8m7q8n7t7w7r7u7v7n7x031d1e0y111h27121304140615",
"/usr/bin/cal":"0g0h8o1e11121304140615",
"/usr/bin/calendar":"",
"/usr/bin/cb":"0g0h8p1e111h121304140615",
"/usr/bin/checkeq":"0b002r0g0h8q0v1e111h27121304140615",
"/usr/bin/col":"000d0g0h8r1d111h121304140615",
"/usr/bin/comm":"0b000g0h8s1d0v1e111h27121304140615",
"/usr/bin/crtplot":"688t00180c0d0g0h8u8v8w8x8y8z909192939495969798999a9b4w031d0w4x0y0z111h27121304140615",
"/usr/bin/crypt":"180f0g0h9c322m1d2o0y111h121304140615"};
function whatOf(n,path){
  var k=WHATF[path];
  if(k&&n.bin)return k.match(/../g).map(function(x){return '\t'+WHATD[parseInt(x,36)]});
  var s=bytesOf(n),o=[],re=/@\(#\)([^\u0000">\n]*)/g,m;
  while((m=re.exec(s)))o.push('\t'+m[1]);
  return o;
}
cmd('what','/usr/ucb',function(a){
  if(!a.length){stdinStream(function(s){P.say(whatOf({bin:false,raw:s,body:[]},''))});return} /* the standard input: what the real tool finds in it */
  var out=[];
  for(var i=0;i<a.length;i++){
    var n=readable(a[i]);
    if(!n){P.say(out);err(a[i]+': '+cannot(a[i]));P.status(1);return}
    out.push(a[i]);out=out.concat(whatOf(n,P.pathOf(n)));
  }
  P.say(out);
});

/* ---------- ptx: usr.bin/ptx.c, the permuted index: each word of each line not in the ignore file (/usr/lib/eign, below, or -i
   file; -o file the only words) starts an entry; the entries sorted (sort -dt~ +0 -1 +1, -f to fold), then printed for troff as
   .xx "tail" "before" "keyword and after" "head", in 72 columns (100 with -t, -w n); -r a reference first on each line ---------- */
var EIGN="the of and to a in that is was he for it with as his on be at by i this had not are but from or have an they which one you were her all she there would their we him been has when who will more no if out so said what up its about into than them can only other new some could time these two may then do first any my now such like our over man me even most made after also did many before must through back years where much your way well down should because each just those people mr how too little state good very make world still own see men work long get here between both life being under never day same another know while last might us great old year off come since against go came right used take three".split(' ');
cmd('ptx','/usr/bin',function(a){
  var A=a.slice(),llen=72,wlen=false,gap=3,ign=null,only=null,rflag=false,fold=false,brk=' \t\n',diag=null;
  while(A.length&&A[0].charAt(0)==='-'&&!diag){
    var o=A.shift().charAt(1);
    if(o==='r')rflag=true;else if(o==='f')fold=true;
    else if(o==='w'&&A.length){wlen=true;llen=parseInt(A.shift(),10)||0;if(!llen)diag='Wrong width:';if(llen>200){llen=200;err('Lines truncated to 200 chars. ')}}
    else if(o==='t'||o==='w'){if(!wlen)llen=100}
    else if(o==='g'&&A.length)gap=parseInt(A.shift(),10)||0;
    else if(o==='i'){if(only){diag='Only file already given. ';break}if(A.length)ign=A.shift()}
    else if(o==='o'){if(ign){diag='Ignore file already given ';break}if(A.length)only=A.shift()}
    else if(o==='b'&&A.length){var bn=readable(A[0]);if(!bn){diag='Cannot open break char file '+A[0];break}brk+=bytesOf(bn);A.shift()}
    else err('Illegal argument: -'+o);
  }
  if(diag){err(diag);P.status(1);return}
  if(A.length>2){err('Too many filenames ');P.status(1);return}
  var xf=only||ign,words;
  if(xf){var xn=readable(xf);if(!xn){err('Cannot open  file '+xf);P.status(1);return}words=bytesOf(xn).toLowerCase().split(/[ \t\n]/)}else words=EIGN;
  var X=new Set(words),outf=A[1];
  if(A[0]!==undefined&&!readable(A[0])){err('Cannot open data:  '+A[0]);P.status(1);return}
  function isb(c){return brk.indexOf(c)>=0}
  function go(src){
    var E=[],halflen=Math.floor((llen-3)/2);
    src.split('\n').slice(0,-1).forEach(function(l){ /* getline(): leading blanks gone, tabs to blanks, trailing blanks gone */
      l=l.replace(/^\s+/,'').replace(/\t/g,' ').replace(/\s+$/,'');if(!l)return;
      var i=0;if(rflag)while(i<l.length&&!/\s/.test(l[i]))i++;
      while(i<l.length){
        if(isb(l[i])){i++;continue}
        var j=i;while(j<l.length&&!isb(l[j]))j++;
        var w=l.slice(i,j).toLowerCase(),inx=X.has(w);
        if(only?inx:!inx)E.push(l.slice(i)+' \u007f'+l.slice(0,i));
        i=j;
      }
    });
    function key(s){var k=s.split('\u007f')[0];k=k.replace(/[^A-Za-z0-9 \t]/g,'');return fold?k.toUpperCase():k} /* sort -d (and -f), the field before the ~ first, then the rest */
    E=E.map(function(e,i){return {e:e,k1:key(e),k2:e.split('\u007f').slice(1).join('\u007f').replace(/[^A-Za-z0-9 \t]/g,''),i:i}});
    E.sort(function(x,y){return x.k1<y.k1?-1:x.k1>y.k1?1:(fold?x.k2.toUpperCase():x.k2)<(fold?y.k2.toUpperCase():y.k2)?-1:(fold?x.k2.toUpperCase():x.k2)>(fold?y.k2.toUpperCase():y.k2)?1:x.e<y.e?-1:x.e>y.e?1:0});
    var out=[];
    function sp(c){return c===' '||c==='\t'||c==='\n'}
    function rtrim(L,a,c,d){var b=c;for(var x=a+1;x<=c&&x-a<=d;x++)if((x===c||sp(L[x]))&&!sp(L[x-1]))b=x;if(b<c&&!sp(L[b]))b++;return b}
    function ltrim(L,c,b,d){var a=c;for(var x=b-1;x>=c&&b-x<=d;x--)if(!sp(L[x])&&(x===c||sp(L[x-1])))a=x;if(a>c&&!sp(L[a-1]))a--;return a}
    E.forEach(function(e){
      var L=e.e.replace(/"/g,'""'),tilde=L.indexOf('\u007f'),end=L.length;L=L.slice(0,tilde)+L.slice(tilde+1);end--;
      while(end>0&&sp(L[end-1]))end--;
      var ref=tilde,tail='';
      if(rflag){while(ref<end&&!sp(L[ref]))ref++;tail=L.slice(tilde,ref);ref++}
      var p3a=0,p3b=rtrim(L,0,tilde,halflen-1);if(p3b-p3a>halflen-1)p3b=p3a+halflen-1;
      var p2b=end,p2a=ltrim(L,ref,p2b,halflen-1);if(p2b-p2a>halflen-1)p2a=p2b-halflen-1;
      var p1a=p3b+(sp(L[p3b])?1:0),w=halflen-(p2b-p2a)-gap,p1b=rtrim(L,p1a,tilde,w);if(p1b-p1a>w)p1b=p1a;
      var p4b=p2a-(sp(L[p2a-1])?1:0);w=halflen-(p3b-p3a)-gap;var p4a=ltrim(L,ref,p4b,w);if(p4b-p4a>w)p4a=p4b;
      var o='.xx "'+L.slice(p1a,p1b);
      if(p1b!==tilde-1&&p1a!==p1b)o+='/';
      o+='" "';if(p4a===p4b&&p2a!==ref&&p2a!==p2b)o+='/';
      o+=L.slice(p2a,p2b)+'" "'+L.slice(p3a,p3b);
      if(p1a===p1b&&++p3b!==tilde)o+='/';
      o+='" "';if(p1a===p1b&&p4a!==ref&&p4a!==p4b)o+='/';
      o+=L.slice(p4a,p4b)+(rflag?'" '+tail:'"');
      out.push(o);
    });
    if(outf!==undefined){if(!P.writeFile(outf,out,false)){err('Cannot open output file: '+outf);P.status(1)}return}
    P.say(out);
  }
  if(A[0]!==undefined)go(bytesOf(readable(A[0])));else stdinStream(go);
});

/* ---------- m4: usr.bin/m4 (m4.c, m4y.y), the macro processor. Quotes ` and ', # to the end of a line copied as it is (and lost
   inside a call); $1 to $9 in a definition the arguments, $0 the name. Its built-ins: changequote define divert divnum dnl dumpdef
   errprint eval ifdef ifelse include incr index len maketemp shift sinclude substr syscmd translit undefine undivert ---------- */
cmd('m4','/usr/bin',function(a){
  var H=[],lq='`',rq='\'',pb=[],lev=[],D=['','','','','','','','','',''],cur=0,curf=true,cp=[],args=a.slice(),dead=false,tmpn=0;
  var BI='maketemp ifdef len undefine shift changequote define eval include sinclude syscmd dumpdef errprint incr substr index translit ifelse divert divnum undivert dnl'.split(' ');
  function hv(s){var h=0;for(var i=0;i<s.length;i++)h+=s.charCodeAt(i);return h%199}
  function look(s){var c=H[hv(s)]||[];for(var i=0;i<c.length;i++)if(c[i].name===s)return c[i];return null}
  function install(n,v,b){var e=look(n);if(!e){e={name:n};(H[hv(n)]=H[hv(n)]||[]).unshift(e)}e.def=v;e.bi=b||null;return e}
  install('unix','');BI.forEach(function(b){install(b,'',b)});
  function getchr(){var L=lev[lev.length-1];if(pb.length>L.base)return pb.pop();return L.i<L.s.length?L.s.charAt(L.i++):-1}
  function putbak(c){pb.push(c)}
  function pbstr(s){for(var i=s.length-1;i>=0;i--)pb.push(s.charAt(i))}
  function put(s){if(cp.length){var f=cp[cp.length-1];f.args[f.args.length-1]+=s}else if(curf)D[cur]+=s}
  function num(s){var m=/^[ \t\n]*(-?)([0-9]*)/.exec(s);return (m[1]?-1:1)*(+m[2]||0)}
  function quit(){dead=true}
  function evalx(s){ /* m4y.y: | & ! == != < <= > >= + - * / % ** (^) and unary - + */
    var p=0;
    function sk(){while(/[ \t\n]/.test(s.charAt(p)))p++}
    function lt(){sk();var c=s.charAt(p),d=s.charAt(p+1);
      if(c==='*'&&d==='*'||c==='^'){p+=c==='^'?1:2;return '**'}
      if('<>=!'.indexOf(c)>=0&&d==='='){p+=2;return c+'='}
      if((c==='|'||c==='&')&&d===c){p+=2;return c}
      if(c==='='){p++;return '=='}
      if(c&&'+-*/%()|&!<>'.indexOf(c)>=0){p++;return c}
      if(c===''){return ''}
      var v=0;while(/[0-9]/.test(s.charAt(p)))v=v*10+(+s.charAt(p++));return {v:v};
    }
    var tk=lt();function nx(){tk=lt()}
    function prim(){if(tk==='('){nx();var v=or();if(tk!==')')throw 0;nx();return v}if(tk==='-'){nx();return -pw()}if(tk==='+'){nx();return pw()}if(tk==='!'){nx();return cmp()===0?1:0}if(tk&&tk.v!==undefined){var x=tk.v;nx();return x}throw 0}
    function pw(){var b=prim();if(tk==='**'){nx();var e=pw(),r=1;while(e-->0)r=Math.imul(r,b);return r}return b}
    function mul(){var v=pw();while(tk==='*'||tk==='/'||tk==='%'){var o=tk;nx();var r=pw();if(o!=='*'&&r===0)throw 0;v=o==='*'?Math.imul(v,r):o==='/'?Math.trunc(v/r):v%r}return v}
    function add(){var v=mul();while(tk==='+'||tk==='-'){var o=tk;nx();var r=mul();v=o==='+'?(v+r)|0:(v-r)|0}return v}
    function cmp(){var v=add();if(['==','!=','<','<=','>','>='].indexOf(tk)>=0){var o=tk;nx();var r=add();v=+(o==='=='?v===r:o==='!='?v!==r:o==='<'?v<r:o==='<='?v<=r:o==='>'?v>r:v>=r)}return v}
    function and(){var v=cmp();while(tk==='&'){nx();var r=cmp();v=+(v!==0&&r!==0)}return v}
    function or(){var v=and();while(tk==='|'){nx();var r=and();v=+(v!==0||r!==0)}return v}
    try{if(tk==='')return 0;var v=or();if(tk!=='')throw 0;return v}catch(e){return null}
  }
  function pnum(n){pbstr(String(n))}
  function expand(f){
    var e=f.e,A=f.args,c=A.length-1;
    if(!e.bi){pbstr(e.def.replace(/\$([0-9])/g,function(m,d){return +d<=c?A[+d]:''}));return}
    switch(e.bi){
    case 'define':if(c>=2){if(A[1]===A[2]){err('m4: '+A[1]+' defined as itself');quit();return}install(A[1],A[2])}else if(c===1)install(A[1],'');break;
    case 'undefine':if(c>=1){var k=H[hv(A[1])]||[],i=k.findIndex(function(x){return x.name===A[1]});if(i>=0)k.splice(i,1)}break;
    case 'ifdef':if(c>=2){if(look(A[1]))pbstr(A[2]);else if(c>=3)pbstr(A[3])}break;
    case 'len':pnum((A[1]||'').length);break;
    case 'changequote':if(c>1){lq=A[1].charAt(0);rq=A[2].charAt(0)}else if(c===1)lq=rq=A[1].charAt(0);else{lq='`';rq='\''}break;
    case 'shift':err('m4: shift not yet implemented');break;
    case 'dumpdef':(c>0?A.slice(1).map(look).filter(Boolean):[].concat.apply([],H.filter(Boolean))).forEach(function(x){err('`'+x.name+'\'\t`'+x.def+'\'')});break;
    case 'errprint':if(c>0)err(A[1]);break;
    case 'eval':if(c>0){var v=evalx(A[1]);if(v===null)err('m4: invalid expression in eval: '+A[1]);else pnum(v)}break;
    case 'include':case 'sinclude':if(c>0&&A[1]){var n=readable(A[1]);if(n){lev.push({s:bytesOf(n),i:0,base:pb.length})}else if(e.bi==='include'){err('m4: file not found: '+A[1]);quit()}}break;
    case 'syscmd':break; /* system(): a shell of its own, its output not m4's */
    case 'maketemp':if(c>0)pbstr(A[1].replace(/X+$/,function(x){return String(10000+Math.floor(Math.random()*20000)).slice(-x.length).padStart(x.length,'0')}));break;
    case 'incr':if(c>=1)pnum(num(A[1])+1);break;
    case 'substr':if(c>=2){var s=A[1],fc=Math.max(0,Math.min(num(A[2]),s.length)),nc=c<3?128:num(A[3]);pbstr(s.slice(fc,fc+Math.max(0,Math.min(nc,s.length-fc))))}break;
    case 'index':if(c>=2)pnum(A[1].indexOf(A[2])<0||A[2]===''&&!A[1]?-1:A[1].indexOf(A[2]));break;
    case 'translit':if(c>1){var s2=A[1];if(c===2)s2=s2.split('').filter(function(ch){return A[2].indexOf(ch)<0}).join('');else s2=s2.split('').map(function(ch){var r=ch;for(var j=0;j<A[2].length&&j<A[3].length;j++)if(r===A[2].charAt(j))r=A[3].charAt(j);return r}).join('');pbstr(s2)}break;
    case 'ifelse':if(c<3)break;var k2=1;while(c>=3){if(A[k2]===A[k2+1]){pbstr(A[k2+2]);return}c-=3;k2+=3}if(c>0)pbstr(A[k2]);break;
    case 'divert':var d=c<1?0:num(A[1]);if(d>=10||d<0){curf=false;break}cur=d;curf=true;break;
    case 'divnum':pnum(cur);break;
    case 'undivert':(c===0?[1,2,3,4,5,6,7,8,9]:A.slice(1).map(num)).forEach(function(i){if(i<1||i>9||i===cur||!D[i])return;if(curf)D[cur]+=D[i];D[i]=''});break;
    case 'dnl':for(var t;(t=getchr())!=='\n'&&t!==-1;);break;
    }
  }
  function run(stdin){
    lev=[{s:'',i:0,base:0}];
    var files=args.length?args:['-'],fi=0;
    function next(){if(fi>=files.length)return false;var f=files[fi++];if(f==='-'){lev[0]={s:stdin||'',i:0,base:0};return true}var n=readable(f);if(!n){err('m4: file not found: '+f);quit();return false}lev[0]={s:bytesOf(n),i:0,base:0};return true}
    next();
    while(!dead){
      var t=getchr();
      if(t===-1||t==='\u0000'){if(lev.length>1){lev.pop();continue}if(!next())break;continue}
      if(/[A-Za-z_]/.test(t)){
        var tok=t,u;while((u=getchr())!==-1&&/[A-Za-z_0-9]/.test(u))tok+=u;if(u!==-1)putbak(u);
        var e=look(tok);
        if(e){var fr={e:e,args:[tok],plev:0};cp.push(fr);u=getchr();if(u!==-1)putbak(u);if(u!=='('){putbak(')');putbak('(')}else fr.args.push('')} /* name(...) has at least one argument, name alone none */
        else put(tok);
        continue;
      }
      if(t===lq){var lvl=1,q='';for(;;){t=getchr();if(t===rq){if(--lvl===0)break}else if(t===lq)lvl++;else if(t===-1){P.say(lines(D[0]));D[0]='';err('m4: EOF in string');quit();break}q+=t===rq?rq:t}if(dead)break;put(q);continue}
      if(t==='#'){putbak(t);var cm='';while((t=getchr())!=='\n'&&t!==-1)cm+=t;if(!cp.length)put(cm);if(t!==-1)putbak(t);continue}
      if(!cp.length){put(t);continue}
      var f=cp[cp.length-1];
      if(t==='('){if(f.plev)f.args[f.args.length-1]+=t;f.plev++;while((t=getchr())===' '||t==='\t'||t==='\n');if(t!==-1)putbak(t)}
      else if(t===')'){f.plev--;if(f.plev===0){cp.pop();expand(f)}else f.args[f.args.length-1]+=t}
      else if(t===','&&f.plev<=1){f.args.push('');while((t=getchr())===' '||t==='\t'||t==='\n');if(t!==-1)putbak(t)}
      else f.args[f.args.length-1]+=t;
    }
    if(!dead&&cp.length){P.say(lines(D[0]));err('m4: unexpected EOF');P.status(1);return}
    if(!dead)for(var i=1;i<10;i++)D[0]+=D[i];
    P.say(lines(D[0]));P.status(dead?1:0);
  }
  if(!args.length||args.indexOf('-')>=0)stdinStream(run);else run('');
});

/* ---------- lastcomm: ucb/lastcomm.c, the accounting file (/usr/adm/acct) backwards: each program that ended, with its flags, user,
   terminal, time and start. Here: the programs of this session's command lines, then those /etc/rc ran at boot (accton turned
   accounting on). Names, users or terminals as arguments pick the lines ---------- */
var CSHB='alias alloc bg break breaksw case cd chdir continue default dirs echo else end endif endsw eval exec exit fg foreach glob goto hashstat history if jobs kill limit login logout newgrp nice nohup notify onintr popd pushd rehash repeat set setenv shift source stop suspend switch time umask unalias unhash unlimit unset unsetenv wait while @'.split(' ');
var BOOTACCT=[['lpd','F','__'],['sh','','__'],['date','','console'],['echo','','console'],['echo','','console'],['lpd','','__'],['rm','','__'],['[','','__'],['echo','','console'],['inetd','','__'],['[','','__'],['echo','','console'],['rwhod','','__'],['[','','__'],['echo','','console'],['echo','','console'],['echo','','console'],['accton','S','__']];
cmd('lastcomm','/usr/ucb',function(a){
  var H=P.hist?P.hist().slice(0,-1):[],R=[],now=P.now(),boot=new Date(P.st.login.getTime()-120000);
  H.forEach(function(l){l.split(/[|;&]+/).forEach(function(c){
    var w=c.trim().replace(/^[({]+/,'').split(/\s+/)[0]||'';w=w.slice(w.lastIndexOf('/')+1);
    if(w&&CSHB.indexOf(w)<0&&P.paths[w])R.push([w.slice(0,10),'',P.st.user,'tty02',now]);
  })});
  R.reverse();
  BOOTACCT.forEach(function(b){R.push([b[0],b[1],'root',b[2],boot])});
  P.say(R.filter(function(r){return !a.length||a.some(function(x){return x===r[0]||x===r[2]||x===r[3]||'tty'+x===r[3]})}).map(function(r){
    return (r[0]+'          ').slice(0,10)+' '+(r[1]+'    ').slice(0,4)+'  '+(r[2]+'        ').slice(0,8)+' '+(r[3]+'        ').slice(0,8)+'   0.00 secs '+P.ctime(r[4]).slice(0,16);
  }));
});

/* ---------- vmstat: ucb/vmstat.c. The averages since boot, then one line every interval (count of them); -s the sum structure,
   -i the interrupts, as the real machine printed them ---------- */
var VMH=[' procs     memory              page              faults                  cpu',' r b w   avm   fre  re at  pi  po  fr  de  sr r0 r1 r2 r3  in  sy  cs us sy id'];
cmd('vmstat','/usr/ucb',function(a){
  var A=a.slice();
  if(A[0]==='-s'){P.say(['        0 swap ins','        0 swap outs','       52 pages swapped in','      830 pages swapped out','     4720 total address trans. faults taken','      548 page ins','        0 page outs','     3772 pages paged in','        0 pages paged out','        0 sequential process pages freed','     1505 total reclaims (65% fast)','        0 reclaims from free list','        5 intransit blocking page faults','    11035 zero fill pages created','     2662 zero fill page faults','     1575 executable fill pages created','      386 executable fill page faults','      517 swap text pages found in free list','        0 inode text pages found in free list','        0 file fill pages created','        0 file fill page faults','        0 pages examined by the clock daemon','        0 revolutions of the clock hand','        0 pages freed by the clock daemon','     5433 cpu context switches','    40462 device interrupts','     1002 software interrupts','        0 pseudo-dma dz interrupts','     4897 traps','    18556 system calls','     2003 total name lookups (cache hits 71% system 5% per-process)','          badhits 20, falsehits 2, toolong 0','      181 total calls to xalloc (cache hits 56%)','          sticky 16 flushed 18 unused 16','      298 total calls to xfree (sticky 144 cached 154 swapped 54)']);return}
  if(A[0]==='-i'){P.say(['interrupt      total      rate','clock           25037      100','cnr              2085        8','cnx             11430       45','ud0              4754       19','Total           43306      173']);return}
  var iv=A.length?parseInt(A[0],10)||0:0,n=A.length>1?parseInt(A[1],10)||0:iv?Infinity:1,k=0;
  P.say(VMH.concat([' 0 0 0   111  6139   3  2   7   0   0   0   0  0  0  0  0  61  74  21  2  7 91']));
  (function more(){
    if(++k>=n)return;
    P.queue(function(){return P.sleep(iv*1000)});
    P.queue(function(){P.say([' 0 0 0   111  6139   0  0   0   0   0   0   0  0  0  0  0  12  10   8  0  2 98']);more()});
  })();
});

/* ---------- vacation: ucb/vacation.c. -I starts the database of those answered (.vacation.dir and .vacation.pag); given a user it
   reads a letter from its standard input (as sendmail hands it on) and answers its sender with ~/.vacation.msg ---------- */
cmd('vacation','/usr/ucb',function(a){
  if(a[0]==='-I'){['.vacation.dir','.vacation.pag'].forEach(function(f){P.writeFile(P.st.home+'/'+f,[],false)});return}
  if(a.length!==1||a[0].charAt(0)==='-'){err('vacation: Usage: vacation username (or) vacation -I');P.status(64);return}
  if(!P.passwd||!P.colonRows('/etc/passwd').some(function(r){return r[0]===a[0]})){err('vacation: no such user '+a[0]);P.status(67);return}
  P.input([],function(L){
    if(!L.length||!/^From /.test(L[0])){err('vacation: No initial From line');P.status(64);return}
    P.status(0);
  });
});

/* u: ucb/u is a link to users */
cmd('u','/usr/ucb',function(a,raw,w){P.cmds.users(a,raw,w)});

/* ---------- wall: bin/wall.c. The standard input, to every terminal logged in (this one with them), headed with who sent it ---------- */
cmd('wall','/bin',function(a){
  function send(L){
    var d=P.now(),me=P.st.user+'@'+P.st.hostname+(P.st.domain?'.'+P.st.domain:'');
    P.say(['','\u0007\u0007Broadcast Message from '+me+' (tty02) at '+d.getHours()+':'+P.p2(d.getMinutes())+' ...',''].concat(L));
  }
  if(a.length){var n=readable(a[0]);if(!n){err('Cannot open '+a[0]+'.');P.status(1);return}send(P.text(n));return}
  P.input([],send);
});

/* ---------- talk: ucb/talk. Its screen comes up, and with no network to reach the talk daemon through, it says why and ends ---------- */
cmd('talk','/usr/ucb',function(a){
  if(!a.length||a.length>2){err('Usage: talk user [ttyname]');P.status(1);return}
  var L=[];for(var i=0;i<12;i++)L.push('');
  L.push('-'.repeat(80)+'[Couldn\'t bind to control socket : Can\'t assign requested address (49)]');
  for(i=0;i<22;i++)L.push('');
  P.say(L);P.status(1);
});

/* whois: ucb/whois.c asks the NIC (sri-nic.arpa), which this machine cannot find */
cmd('whois','/usr/ucb',function(a){
  var A=a.slice(),host='sri-nic.arpa';
  if(A.length&&A[0]==='-h'){A.shift();host=A.shift()||host}
  if(!A.length){err('usage: whois [ -h host ] name');P.status(1);return}
  if(known(host)){err('whois: connect: Connection refused');P.status(1);return}
  err('whois: '+host+': host unknown');P.status(1);
});

/* sysline and mset: their terminal (TERM) is not in /etc/termcap and /etc/map3270 */
cmd('sysline','/usr/ucb',function(){err('sysline: No status capability for '+(P.env.TERM||'unknown'));P.status(1)});
cmd('mset','/usr/ucb',function(){
  var t=P.env.TERM||'unknown';
  P.say(['Unable to find entry for '+t+' in file /etc/map3270','Unable to find entry for '+t+' in file /etc/map3270','Using default key mappings.',
    t+"{CLEAR='^Z';FLINP='^X';ENTER='^M';DELETE='^D';DELETE='^?';SYNCH='^R';RESHOW='^V';EEOF='^E';TAB='^I';BTAB='^B';NL='^N';LEFT='^H';RIGHT='^L';UP='^K';DOWN='^J';EINP='^W';RESET='^T';XOFF='^S';XON='^Q';ESCAPE='^C';FERASE='^U';INSRT='^[ ';PFK1='^[1';PFK2='^[2';PFK3='^[3';PFK4='^[4';PFK5='^[5';PFK6='^[6';PFK7='^[7';PFK8='^[8';PFK9='^[9';PFK10='^[0';PFK11='^[-';PFK12='^[=';PFK13='^[!';PFK14='^[@';PFK15='^[#';PFK16='^[$';PFK17='^[%';PFK18='^[\\^';PFK19='^[&';PFK20='^[*';PFK21='^[(';PFK22='^[)';PFK23='^[_';PFK24='^[+';PA1='^P1';PA2='^P2';PA3='^P3';}"]);
});

/* ---------- the network programs' command interpreters (ftp, telnet, tftp, tn3270, timedc, lpc): a prompt, a line split into words,
   the command found by its name or a prefix of it (getcmd: ?Ambiguous command, ?Invalid command) ---------- */
function getcmd(T,name){
  var ex=T.filter(function(c){return c[0]===name})[0];if(ex)return ex;
  var pre=T.filter(function(c){return c[0].slice(0,name.length)===name});
  return pre.length===1?pre[0]:pre.length?-1:null;
}
function helpList(T,out,indent){ /* help with no arguments: each command and what it does */
  out.push('Commands may be abbreviated.  Commands are:','');
  T.forEach(function(c){if(c[1]!==null)out.push((c[0]+'        ').slice(0,Math.max(indent,c[0].length))+'\t'+c[1])});
}
function interp(o){ /* o.prompt, o.T, o.run(cmd,words,then); o.eof(); o.empty: what an empty line does (true: ends it) */
  var rd=reader(),tty=!P.stdin();
  (function loop(){
    rd(tty||o.always?o.prompt():'',function(l){
      if(l===null){o.eof();return}
      var w=l.trim().split(/\s+/).filter(Boolean);
      if(!w.length){if(o.empty)o.empty(loop);else loop();return}
      var c=getcmd(o.T,w[0]);
      if(c===-1){P.say(['?Ambiguous command']);loop();return}
      if(!c){P.say(['?Invalid command']);loop();return}
      o.run(c,w,loop,rd);
    });
  })();
}
function ask2(rd,prompt,pre,then){rd(prompt,function(l){then(l===null?null:(pre+' '+l).trim().split(/\s+/))})} /* "(to) " and the like: the rest of the command */
function refused(host){ /* gethostbyname, then the connection that nothing answers */
  if(!known(host))return host+': unknown host';
  return null;
}

/* ---------- ftp: ucb/ftp (main.c, cmds.c, cmdtab.c). Not connected: open asks (to), finds the host, and nothing answers it ---------- */
var FTPC=[['!','escape to the shell'],['$','execute macro'],['account','send account command to remote server',1],['append','append to a file',1],['ascii','set ascii transfer type',1],['bell','beep when command completed'],['binary','set binary transfer type',1],['bye','terminate ftp session and exit'],['case','toggle mget upper/lower case id mapping'],['cd','change remote working directory',1],['cdup','change remote working directory to parent directory',1],['close','terminate ftp session',1],['cr','toggle carriage return stripping on ascii gets'],['delete','delete remote file',1],['debug','toggle/set debugging mode'],['dir','list contents of remote directory',1],['disconnect','terminate ftp session',1],['form','set file transfer format',1],['get','receive file',1],['glob','toggle metacharacter expansion of local file names'],['hash','toggle printing `#\' for each buffer transferred'],['help','print local help information'],['lcd','change local working directory'],['ls','nlist contents of remote directory',1],['macdef','define a macro'],['mdelete','delete multiple files',1],['mdir','list contents of multiple remote directories',1],['mget','get multiple files',1],['mkdir','make directory on the remote machine',1],['mls','nlist contents of multiple remote directories',1],['mode','set file transfer mode',1],['mput','send multiple files',1],['nmap','set templates for default file name mapping'],['ntrans','set translation table for default file name mapping'],['open','connect to remote tftp'],['prompt','force interactive prompting on multiple commands'],['proxy','issue command on alternate connection'],['sendport','toggle use of PORT cmd for each data connection'],['put','send one file',1],['pwd','print working directory on remote machine',1],['quit','terminate ftp session and exit'],['quote','send arbitrary ftp command',1],['recv','receive file',1],['remotehelp','get help from remote server',1],['rename','rename file',1],['reset','clear queued command replies',1],['rmdir','remove directory on the remote machine',1],['runique','toggle store unique for local files'],['send','send one file',1],['status','show current status'],['struct','set file transfer structure',1],['sunique','toggle store unique on remote machine'],['tenex','set tenex file transfer type',1],['trace','toggle packet tracing'],['type','set file transfer type',1],['user','send new user information',1],['verbose','toggle verbose mode'],['?','print local help information']];
cmd('ftp','/usr/ucb',function(a){
  var A=a.slice(),S={verbose:0,bell:0,interactive:1,doglob:1,sunique:0,runique:0,mcase:0,crflag:1,hash:0,sendport:1,trace:0,debug:0};
  while(A.length&&A[0].charAt(0)==='-'){var f=A.shift();for(var i=1;i<f.length;i++){var c=f.charAt(i);if(c==='d')S.debug++;else if(c==='v')S.verbose++;else if(c==='t')S.trace++;else if(c==='i')S.interactive=0;else if(c==='g')S.doglob=0;else if(c!=='n'){P.say(['ftp: '+c+': unknown option']);P.status(1);return}}}
  if(!P.stdin())S.verbose++;
  function onoff(v){return v?'on':'off'}
  function open(w,then){
    if(w.length>3){P.say(['usage: '+w[0]+' host-name [port]']);then();return}
    if(w.length>2&&!(parseInt(w[2],10)>0)){P.say([w[1]+': bad port number-- '+w[2],'usage: '+w[0]+' host-name [port]']);then();return}
    var m=refused(w[1]);if(m){P.say([m]);then();return}
    err('ftp: connect: Connection refused');then();
  }
  var tog={bell:['bell','Bell mode %s.'],trace:['trace','Packet tracing %s.'],verbose:['verbose','Verbose mode %s.'],sendport:['sendport','Use of PORT cmds %s.'],prompt:['interactive','Interactive mode %s.'],glob:['doglob','Globbing %s.'],case:['mcase','Case mapping %s.'],cr:['crflag','Carriage Return stripping %s.'],sunique:['sunique','Store unique %s.'],runique:['runique','Receive unique %s.']};
  function run(c,w,then,rd){
    var n=c[0];
    if(c[2]){P.say(['Not connected.']);then();return}
    if(n==='?'||n==='help'){
      var out=[];
      if(w.length===1){out.push('Commands may be abbreviated.  Commands are:','');var rows=Math.ceil(FTPC.length/5);for(var r=0;r<rows;r++){var l='';for(var k=0;k<5;k++){var e=FTPC[k*rows+r];if(!e)break;l+=e[0];if(k*rows+r+rows>=FTPC.length)break;l+='\t'.repeat(Math.ceil((16-e[0].length)/8))}out.push(l)}}
      else w.slice(1).forEach(function(x){var h=getcmd(FTPC,x);out.push(h===-1?'?Ambiguous help command '+x:!h?'?Invalid help command '+x:(h[0]+'          ').slice(0,Math.max(10,h[0].length))+'\t'+h[1])});
      P.say(out);then();return;
    }
    if(n==='quit'||n==='bye'){P.status(0);return}
    if(n==='open'){if(w.length<2){ask2(rd,'(to) ',w[0],function(x){if(!x){P.status(0);return}open(x,then)});return}open(w,then);return}
    if(n==='status'){P.say(['Not connected.','No proxy connection.','Mode: stream; Type: ascii; Form: non-print; Structure: file','Verbose: '+onoff(S.verbose)+'; Bell: '+onoff(S.bell)+'; Prompting: '+onoff(S.interactive)+'; Globbing: '+onoff(S.doglob),'Store unique: '+onoff(S.sunique)+'; Receive unique: '+onoff(S.runique),'Case: '+onoff(S.mcase)+'; CR stripping: '+onoff(S.crflag),'Ntrans: off','Nmap: off','Hash mark printing: '+onoff(S.hash)+'; Use of PORT cmds: '+onoff(S.sendport)]);then();return}
    if(tog[n]){var t=tog[n];S[t[0]]=S[t[0]]?0:1;P.say([t[1].replace('%s',onoff(S[t[0]]))]);then();return}
    if(n==='hash'){S.hash=S.hash?0:1;P.say(['Hash mark printing '+onoff(S.hash)+(S.hash?' (1024 bytes/hash mark)':'')+'.']);then();return}
    if(n==='debug'){if(w[1]!==undefined){var v=parseInt(w[1],10);if(isNaN(v)){P.say([w[1]+': bad debugging value.']);then();return}S.debug=v}else S.debug=S.debug?0:1;P.say(['Debugging '+onoff(S.debug)+' (debug='+S.debug+').']);then();return}
    if(n==='lcd'){var d=w[1]||P.st.home,dn=P.named(d);if(!dn||dn.type!=='d'){err('local: '+d+': '+(dn?'Not a directory':'No such file or directory'));then();return}P.say(['Local directory now '+P.pathOf(dn)]);then();return} /* ftp's own directory, which goes with it */
    if(n==='!'){if(w.length>1){var back=P.keep();P.exec(w.slice(1).join(' '));P.queue(function(){back();then()},true);return}then();return} /* a shell of its own: here only the command given runs */
    if(n==='ntrans'){P.say(['Ntrans off.']);then();return}
    if(n==='nmap'){P.say(['Nmap off.']);then();return}
    if(n==='$'||n==='macdef'||n==='proxy'){if(n==='proxy'&&w.length<2){ask2(rd,'(command) ',w[0],function(){then()});return}if(n==='$'){P.say(['\''+(w[1]||'')+'\' macro not found.'])}then();return}
    then();
  }
  function go(){interp({prompt:function(){return 'ftp> '},T:FTPC,run:run,eof:function(){P.status(0)},empty:function(loop){loop()}})}
  if(A.length){open(['open'].concat(A),go);return}
  go();
});

/* ---------- telnet: ucb/telnet.c. Its own prompt (its name); open (to) a host, which here does not answer; status, display, toggle,
   set and the rest of its command mode ---------- */
var TELC=[['close','close current connection',1],['display','display operating parameters'],['mode','try to enter line-by-line or character-at-a-time mode',1],['open','connect to a site'],['quit','exit telnet'],['send','transmit special characters (\'send ?\' for more)',1],['set','set operating parameters (\'set ?\' for more)'],['status','print status information'],['toggle','toggle operating parameters (\'toggle ?\' for more)'],['z','suspend telnet'],['?','print help information'],['help',null],['escape',null],['crmod',null]];
cmd('telnet','/usr/ucb',function(a,raw,words){
  var A=a.slice(),me=(words&&words[0]||'telnet').replace(/.*\//,''),V={autoflush:1,autosynch:0,crmod:0,localchars:0,debug:0,netdata:0,options:0},esc='^]';
  var TOG=[['autoflush','toggle flushing of output when sending interrupt characters','flush output when sending interrupt characters'],['autosynch','toggle automatic sending of interrupt characters in urgent mode','send interrupt characters in urgent mode'],['crmod','toggle mapping of received carriage returns','map carriage return on output'],['localchars','toggle local recognition of certain control characters','recognize certain control characters'],[' ',''],['debug','(debugging) toggle debugging','turn on socket level debugging'],['netdata','(debugging) toggle printing of hexadecimal network data','print hexadecimal representation of network traffic'],['options','(debugging) toggle viewing of options processing','show option processing'],[' ',''],['?','display help information']];
  var SET=[['echo','character to toggle local echoing on/off','^E'],['escape','character to escape back to telnet command mode',esc],[' ',''],[' ','The following need \'localchars\' to be toggled true'],['erase','character to cause an Erase Character','^?'],['flushoutput','character to cause an Abort Oubput','^O'],['interrupt','character to cause an Interrupt Process','^C'],['kill','character to cause an Erase Line','^U'],['quit','character to cause a Break','^\\'],['eof','character to cause an EOF ','^D']];
  if(A[0]==='-d'){A.shift();V.debug=1}
  if(A[0]==='-n'){A.shift();A.shift()}
  function open(w,then){
    if(w.length>3){P.say(['usage: '+w[0]+' host-name [port]']);then();return}
    var m=refused(w[1]);if(m){P.say([m]);then();return}
    P.say(['Trying...']);err('telnet: connect: Connection refused');then();
  }
  function run(c,w,then,rd){
    var n=c[0];
    if(c[2]){P.say(['?Need to be connected first.']);then();return}
    if(n==='?'||n==='help'){
      var out=[];
      if(w.length===1){out.push('Commands may be abbreviated.  Commands are:','');TELC.forEach(function(x){if(x[1]!==null)out.push((x[0]+'        ').slice(0,8)+'\t'+x[1])})}
      else w.slice(1).forEach(function(x){var h=getcmd(TELC,x);out.push(h===-1?'?Ambiguous help command '+x:!h?'?Invalid help command '+x:(h[1]||(h[0]==='help'?'print help information':h[0]==='escape'?'deprecated command -- use \'set escape\' instead':'deprecated command -- use \'toggle crmod\' instead')))});
      P.say(out);then();return;
    }
    if(n==='quit'){P.status(0);return}
    if(n==='z'){then();return}
    if(n==='open'){if(w.length<2){ask2(rd,'(to) ','open',function(x){if(!x){P.status(0);return}open(x,then)});return}open(w,then);return}
    if(n==='status'){P.say(['No connection.','Escape character is \''+esc+'\'.']);then();return}
    if(n==='display'){var o=[];TOG.forEach(function(t){if(t[2])o.push((V[t[0]]?'will':'won\'t')+' '+t[2]+'.')});o.push('');SET.forEach(function(s){if(s[0]!==' ')o.push('['+s[2]+']\t'+s[0]+'.')});P.say(o);then();return}
    if(n==='toggle'){
      if(w.length<2){err('Need an argument to \'toggle\' command.  \'toggle ?\' for help.');then();return}
      for(var i=1;i<w.length;i++){
        var t=getcmd(TOG.filter(function(x){return x[0]!==' '}).concat([['help','']]),w[i]);
        if(t===-1){err('\''+w[i]+'\': ambiguous argument (\'toggle ?\' for help).');break}
        if(!t){err('\''+w[i]+'\': unknown argument (\'toggle ?\' for help).');break}
        if(t[0]==='?'||t[0]==='help'){P.say(TOG.filter(function(x){return x[1]!==undefined}).map(function(x){return x[0]+'\t'+x[1]}));continue}
        V[t[0]]=V[t[0]]?0:1;P.say([(V[t[0]]?'Will':'Won\'t')+' '+t[2]+'.']);
      }
      then();return;
    }
    if(n==='set'){
      if(w.length!==3){if(w.length===2&&(w[1]==='?'||w[1]==='help'))P.say(SET.map(function(s){return s[0]+'\t'+s[1]}).concat(['?\tdisplay help information']));else P.say(['Format is \'set Name Value\'','\'set ?\' for help.']);then();return}
      var s=getcmd(SET.filter(function(x){return x[0]!==' '}),w[1]);
      if(!s){err('\''+w[1]+'\': unknown argument (\'set ?\' for help).');then();return}
      if(s===-1){err('\''+w[1]+'\': ambiguous argument (\'set ?\' for help).');then();return}
      var ch=w[2]==='off'?'off':w[2].charAt(0)==='^'&&w[2].length>1?'^'+w[2].charAt(1).toUpperCase():w[2].charAt(0);s[2]=ch;if(s[0]==='escape')esc=ch;
      P.say([s[0]+' character is \''+ch+'\'.']);then();return;
    }
    if(n==='escape'){P.say(['Deprecated usage - please use \'set escape'+(w.length>2?' '+w[1]:'')+'\' in the future.']);if(w.length>2){esc=w[1].charAt(0);P.say(['Escape character is \''+esc+'\'.']);then();return}rd('new escape character: ',function(l){if(l)esc=l.charAt(0);P.say(['Escape character is \''+esc+'\'.']);then()});return}
    if(n==='crmod'){V.crmod=V.crmod?0:1;P.say(['Deprecated usage - please use \'toggle crmod\' in the future.',(V.crmod?'Will':'Won\'t')+' map carriage return on output.']);then();return}
    then();
  }
  function go(){interp({prompt:function(){return me+'> '},always:true,T:TELC,run:run,eof:function(){P.status(0)}})}
  if(A.length){open(['open'].concat(A),go);return}
  go();
});

/* ---------- tftp: ucb/tftp/main.c. connect sets the host (nothing is sent until a get or put, which here times out) ---------- */
var TFTPC=[['connect','connect to remote tftp'],['mode','set file transfer mode'],['put','send file'],['get','receive file'],['quit','exit tftp'],['verbose','toggle verbose mode'],['trace','toggle packet tracing'],['status','show current status'],['binary','set mode to octet'],['ascii','set mode to netascii'],['rexmt','set per-packet retransmission timeout'],['timeout','set total retransmission timeout'],['?','print help information']];
cmd('tftp','/usr/ucb',function(a){
  var host=null,mode='netascii',verbose=false,trace=false,rexmt=5,maxt=25;
  function setpeer(w){
    if(w.length>3){P.say(['usage: '+w[0]+' host-name [port]']);return}
    if(!known(w[1])){host=null;P.say([w[1]+': unknown host']);return}
    if(w.length===3&&parseInt(w[2],10)<0){P.say([w[2]+': bad port number']);host=null;return}
    host=w[1];
  }
  function xfer(then){P.queue(function(){return P.sleep(maxt*1000)});P.queue(function(){P.say(['Transfer timed out.','']);then()})} /* nothing answers: rexmt every 5 seconds, then the total timeout */
  function run(c,w,then,rd){
    var n=c[0];
    if(n==='?'){var o=[];if(w.length===1)helpList(TFTPC,o,8);else w.slice(1).forEach(function(x){var h=getcmd(TFTPC,x);o.push(h===-1?'?Ambiguous help command '+x:!h?'?Invalid help command '+x:h[1])});P.say(o);then();return}
    if(n==='quit'){P.status(0);return}
    if(n==='connect'){if(w.length<2){ask2(rd,'(to) ','Connect',function(x){if(x)setpeer(x);then()});return}setpeer(w);then();return}
    if(n==='status'){P.say([host?'Connected to '+host+'.':'Not connected.','Mode: '+mode+' Verbose: '+(verbose?'on':'off')+' Tracing: '+(trace?'on':'off'),'Rexmt-interval: '+rexmt+' seconds, Max-timeout: '+maxt+' seconds']);then();return}
    if(n==='verbose'){verbose=!verbose;P.say(['Verbose mode '+(verbose?'on':'off')+'.']);then();return}
    if(n==='trace'){trace=!trace;P.say(['Packet tracing '+(trace?'on':'off')+'.']);then();return}
    if(n==='binary'||n==='ascii'){mode=n==='binary'?'octet':'netascii';if(verbose)P.say(['mode set to '+mode]);then();return}
    if(n==='mode'){
      var M={ascii:'netascii',netascii:'netascii',binary:'octet',image:'octet',octet:'octet'};
      if(w.length<2){P.say(['Using '+mode+' mode to transfer files.']);then();return}
      if(w.length===2&&M[w[1]]){mode=M[w[1]];if(verbose)P.say(['mode set to '+mode]);then();return}
      if(w.length===2)P.say([w[1]+': unknown mode']);
      P.say(['usage: '+w[0]+' [ ascii | netascii | binary | image | octet ]']);then();return;
    }
    if(n==='rexmt'||n==='timeout'){
      function setv(x){if(!x||x.length!==2){P.say(['usage: '+(x?x[0]:w[0])+' value']);then();return}var t=parseInt(x[1],10)||0;if(n==='rexmt')rexmt=t;else maxt=t;then()}
      if(w.length<2){ask2(rd,'(value) ',n==='rexmt'?'Rexmt-timeout':'Maximum-timeout',setv);return}setv(w);return;
    }
    if(n==='get'||n==='put'){
      function doit(x){
        if(!x||x.length<2){if(n==='get')P.say(['usage: '+(x?x[0]:w[0])+' host:file host:file ... file, or','       '+(x?x[0]:w[0])+' file file ... file if connected']);else P.say(['usage: '+(x?x[0]:w[0])+' file ... host:target, or','       '+(x?x[0]:w[0])+' file ... target (when already connected)']);then();return}
        var hp=x.slice(1).filter(function(y){return y.indexOf(':')>=0});
        if(n==='get'&&!host&&hp.length<x.length-1){P.say(['usage: '+x[0]+' host:file host:file ... file, or','       '+x[0]+' file file ... file if connected']);then();return}
        var h=hp.length?hp[0].split(':')[0]:host;
        if(hp.length&&!known(h)){P.say([h+': Unknown host.']);then();return}
        if(!h){P.say(['No target machine specified.']);then();return}
        host=h;
        if(n==='put'){var f=x.length===2?x[1].replace(/.*:/,'').replace(/.*\//,''):x[1];if(!readable(f)){err('tftp: '+f+': '+cannot(f));then();return}}
        xfer(then);
      }
      if(w.length<2){ask2(rd,n==='get'?'(files) ':'(file) ',n==='get'?'get':'send',doit);return}
      doit(w);return;
    }
    then();
  }
  function go(){interp({prompt:function(){return 'tftp> '},always:true,T:TFTPC,run:run,eof:function(){P.status(0)}})}
  if(a.length)setpeer(['tftp'].concat(a));
  go();
});

/* ---------- rcp: bin/rcp.c. A copy here is cp's; one with a host: in it looks the host up, and it does not answer ---------- */
cmd('rcp','/bin',function(a,raw,words){
  var A=a.filter(function(x){return x.charAt(0)!=='-'});
  if(A.length<2){P.status(1);return} /* usage(): Usage: rcp f1 f2; or: rcp [-rp] f1 ... fn d2, which it prints only to a terminal it cannot find */
  var rem=A.filter(function(x){return /^[^\/]*:/.test(x)});
  if(rem.length){
    var h=rem[0].split(':')[0].replace(/^.*@/,'');
    if(!known(h)){err(h+': unknown host');P.status(1);return}
    err(h+': Connection refused');P.status(1);return;
  }
  var src=P.named(A[0]),C=src&&src.type==='d'?a:A; /* -r and -p matter to cp only for a folder */
  P.cmds.cp(C,raw,['cp'].concat(C));
});

/* ---------- spell: usr.bin/spell (spell.sh, spell.c). deroff -w's words, sorted; those its stop list (/usr/dict/hstop: stop) knows,
   and those not in its word list (/usr/dict/hlista: /usr/dict/words with american and local; -b hlistb, british for american),
   are printed. A word is found as it is, or less a suffix (with its e or y put back) or a prefix, as spell.c's tables say;
   -v prints the words found by derivation, with how; -x each stem it tries ---------- */
var SPA="acknowledgment aggrandize aluminize aluminum amor amorous amphitheater analog analyze anemia anemic anesthesia anesthetic "
  +"anesthetize anglicize antagonize apologize appareled appareling appetize arbor archeology Archeopteryx ardor arithmetize armor "
  +"armory axiomatize baptize barreled barreling behavior behoove belabor beveled beveler beveling canceled canceler canceling candor "
  +"catalog catalyze catechize categorize cauterize center channeled channeler channeling chiseled chiseler chiseling clamor clamorous "
  +"clangor color colorable colorful colorist corbeled corbeling counseled counseling crystallize cudgeled cudgeler cudgeling "
  +"decentralize decriminalize defense dehumanize deionize demagnetize demeanor demineralize demoralize demythologize depersonalize "
  +"depolarize desensitize destabilize desynchronize detribalize dialyze diarrhea discolor disemboweled disemboweling disfavor "
  +"disheveled disheveler disheveling dishonor dishonorable disorganize doweled doweler doweling dramatize dueled dueler dueling "
  +"duelist economize ecumenical edema emphasize enameled enameling enamor encyclopedia endeavor energize eon epicenter esophagus "
  +"eulogize favor favorable favorite fervor fiber flavor fraternize fueled fueler fueling funneled funneler funneling furor galvanize "
  +"gaveled gaveler gaveling glamorize gram graveled graveling groveled groveler groveling gynecology harbor harmonize hiccup "
  +"hiccupped hiccupping homeopathy homogenize honor honorable humor hydrolyze hypnotize hypostatize hypothesize jeweled jeweler "
  +"jeweling judgment kilogram kinesthetic labeled labeler labeling labor laborite legitimize leveled leveler leveling libeled libeler "
  +"libeling license liter logorrhea louver luster marveled marveler marveling mechanize medieval memorize mesmerize metallize "
  +"milligram milliliter millimeter modeled modeler modeling nanogram naught neighbor neighborhood notarize ocher odor offense "
  +"optimize orientation ostracize pajama pallor paneled paneling paralleled paralleling paralyze parametrize parceled parceler "
  +"parceling parenthesize parlor peptize photolyze photosynthesize picogram plagiarize platinize preprogram program proselytize "
  +"psychoanalyze psycoanalyze pulverize pummeled pummeler pummeling pyorrhea pyrolyze quantize quarreled quarreler quarreling "
  +"radiosterilize rancor raveled raveler raveling realize recognize reconnoiter reveled reveler reveling rigor rumor saber saltpeter "
  +"savior savor savory scepter schematize scrutinize sensitize sepulcher shoveled shoveler shoveling shriveled shriveling siphon "
  +"sniveled sniveler sniveling soliloquize specialty specter spirochete splendor squirreled squirreling stigmatize succor summarize "
  +"swiveled swiveling symmetrize sympathize synchronize synthesize systematize tantalize tasseled tasseling temporize theater "
  +"theatergoer theatergoing theorize tinseled tinseling titer toweled toweling trammeled traumatize traveled traveler traveling "
  +"tricolor tumor tunneled tunneler tunneling tyrannize valor vapor varicolored vigor vulcanize wagon watercolor watercolorist "
  +"weaseled weaseling whiskey woolen yodeled yodeling";
var SPB="aeon aerodrome aeroplane aggrandise alarum aluminium amour amourous amphitheatre anaemia anaemic anaesthesia anaesthetic "
  +"anaesthetise analyse anglicise antagonise apologise apparelled apparelling appetise arbour archaeology Archaeopteryx ardour "
  +"arithmetise armour armoury axiomatise baptise barrelled barrelling behaviour behavioural behove belabour bevelled beveller "
  +"bevelling cancelled canceller cancelling candour catalyse catechise categorise cauterise centimetre centre channelled channeller "
  +"channelling cheque chequer chiselled chiseller chiselling clamour clamourous clangour colour colourable colourist connexion "
  +"corbelled corbelling counselled counselling crystallise cudgelled cudgeller cudgelling decentralise decriminalise defence "
  +"dehumanise deionise demagnetise demeanour demineralise demoralise demythologise depersonalise depolarise desensitise destabilise "
  +"desynchronise detribalise dialyse diarrhoea discolour disembowelled disembowelling disfavour dishevelled disheveller dishevelling "
  +"dishonour dishonourable disorganise dowelled doweller dowelling dramatise draught duelled dueller duelling duellist economise "
  +"emphasise enamelled enamelling enamour encyclopaedia endeavour energise epicentre eulogise favour favourable favourite fervour "
  +"fibre flavour fraternise fuelled fueller fuelling funnelled funneller funnelling furore fuze galvanise gaol gavelled gaveller "
  +"gavelling glamourise gramme gravelled gravelling grovelled groveller grovelling gynaecology harbour harmonise homoeopathy "
  +"homogenise honour honourable humour hydrolyse hypnotise hypostatise hypothesise jewelled jeweller jewelling kilogramme kilometre "
  +"kinaesthetic labelled labeller labelling labour labourite legitimise levelled leveller levelling libelled libeller libelling "
  +"licence litre logorrhoea lustre marvelled marveller marvelling mechanise mediaeval memorise mesmerise metallise metre milligramme "
  +"millilitre millimetre modelled modeller modelling nanogramme nanometre neighbour neighbourhood notarise nought ochre odour "
  +"oecumenical oedema oesophagus offence optimise orientate ostracise pallour panelled panelling parallelled parallelling paralyse "
  +"parametrise parcelled parceller parcelling parenthesise parlour peptise photolyse photosynthesise picogramme plagiarise platinise "
  +"practise preprogramme programme proselytise psychoanalyse pulverise pummelled pummeller pummelling pyjama pyorrhoea pyrolyse "
  +"quantise quarrelled quarreller quarrelling rancour radiosterilise ravelled raveller ravelling realise recognise reconnoitre "
  +"revelled reveller revelling rigour rumour sabre saltpetre saviour savour savoury sceptre schematise scrutinise sensitise sepulchre "
  +"shovelled shoveller shovelling shrivelled shrivelling snivelled sniveller snivelling soliloquise speciality spectre splendour "
  +"squirrelled squirrelling stigmatise succour summarise millimetre swivelled swivelling symmetrise sympathise synchronise synthesise "
  +"syphon systematise tantalise tasselled tasselling temporise theatre theorise tinselled tinselling titre towelled towelling "
  +"trammelled traumatise travelled traveller travelling tricolour tumour tunnelled tunneller tunnelling tyrannise tyre valour vapour "
  +"varicoloured vigour vulcanise waggon watercolour watercolourist weaselled weaselling whilst whisky woollen yodelled yodelling";
var SPL="aardvark abort abs ac access acct accton adb adduser adventure alarm analyze apl apropos ar arcv arff arithmetic as ascii assert "
  +"at atof awk backgammon banner basename bc bcd binmail bk boggle bproc brk cal calendar call cat catman cb cc ccat cd changes char "
  +"chdir checklist checknr chess chfn chgrp ching chmod chown chsh clear close clri cmp col colcrt colrm comm compact cons core cp "
  +"crash creat cribbage cron crypt csh ctags ctime ctype cu curses cxref date dbm dc dcheck dd ddate delivermail deroff df dh diction "
  +"diff diff3 diffdir diffh dir dmesg drum du dump dumpdir dup dz echo ecvt ed edit efl egrep end enroll environ eqn eqnchar error ex "
  +"exec execl execle execlp execv execve execvp exit exp expand explain expr eyacc f77 false fclose ferror fgrep file filsys find "
  +"finger fish fl flcopy floor flushnote fmt fold fopen fork fread frexp from fsck fseek gamma getarg getc getenv getgrent getlogin "
  +"getpass getpgrp getpid getpw getpwent gets getuid graph greek grep group hangman head hier hp ht hypot icheck id indir int intro "
  +"ioctl iostat iul j0 jobs join kill killpg kl kmem l3tol last lastcomm ld learn leave lex link lint lisp liszt ln lock login look "
  +"lookbib lorder lp lpq lpr lprm ls lseek lxref m4 mail mailaliases make makekey malloc man me mem mesg mille mkdir mkfs mknod mkstr "
  +"mktemp mm monitor monop more mount mpu mpx mpxio ms msgs mtab mv ncheck neqn net netcp netlog netlogin netlpr netmail netq netrm "
  +"nettroff newcsh newgrp newtty nice nlist nm nroff null num number od old open page passwd pause pc perror pi pipe pix plot popen "
  +"pr print printenv printf prmail prof profil ps pstat pti ptrace ptx putc puts pwd px pxp pxref qsort quiz quot rand ranlib ratfor "
  +"read refer regex renice reset restor rev rewind rk rm rmdir sa scanf script sdb sed see setbuf setjmp setpgrp setuid sh signal "
  +"sigset sigsys sin sinh size sleep snake soelim sort spell spline split ssp stab stat stdio sticky stime string strings strip "
  +"struct stty style su sum swab swapon symorder sync sys sysgen system tabs tail tar tbl tc tee term termcap termlib test time times "
  +"tk tm touch tp tr tra trek trman troff true tset tsort tty ttyname ttys ttytype types ul umask uncompact ungetc uniq units unlink "
  +"up update uptime users usr utime utmp uuclean uucp uudiff uuencode uulog uuname uusend uustat uux va vadvise valloc vfont "
  +"vfontinfo vfork vgrind vhangup vi vlimit vmstat vp vpac vpq vpr vprint vprm vread vswapon vtimes vtroff vwrite w wait wait3 wall "
  +"wc whatis whereis which who whoami write wtmp wump xget xsend xstr yacc yes zork";
var SPS="abator abeted abeter abeting abuted abuter abuting accessable acquiter acquiting acter addendums adly admitable admited admiter "
  +"admiting ahly allotable alloted alloter alloting amly ams animadvertion anly annulable annuled annuler annuling ans arguement "
  +"arised asly ation ative atly ator ats audable auditer avered averer avering avertion awared axises axly baned baning beared beated "
  +"bedimed bedimer bediming befited befiter befiting befoged befoger befoging begeted begeter begeting begined beginer begining "
  +"beholded bely bes besetable beseted beseter beseting besoting bespeaked bestired bestirer bestiring betted bidded bies binded "
  +"bited blader bleeded blowed breaked breeded bringed bursted buyed byly Canadan Carolinan casted catched cheator checksumable "
  +"checksumed checksuming choosed clinged collapsable collectable collecter colourate colourful combustable comed commitable commited "
  +"commiter commiting compeled compeler compeling compositer compositon comprehensable compressable condensable conducter coner "
  +"conferable confered conferer confering coning constricter constructable constructer contemptable contracter controlable controled "
  +"controler controling controvertable convertable convertion corpuses correcter corrigendums corrodable corruptable credable "
  +"crediter creeped currance currancy curriculas cutted datas datums dealed debared debarer debaring debator debter debuged debuger "
  +"debuging decontroled decontroler decontroling deductable defecter defensable deferable defered deferer defering deflator deflecter "
  +"degased degaser degasing degumed degumer deguming demitable demited demiter demiting demured demuring depositer depressable "
  +"desolator destructer detecter deterable detered deterer detering detracter diffusable digestable dimed dimest directer discernable "
  +"discomfited discomfiter discomfiting disintered disinterer disintering dispelable dispeled dispeler dispeling dispence dispersable "
  +"distributory divertion doged doger doging doly doned doner doning drawed drinked drived duely dus eated eator eavesdroped "
  +"eavesdroper eavesdroping edable editer effluvias effluviums ehly ehs ejecter electer elly embedable embeded embeder embeding "
  +"emitable emited emiter emiting emly emphasises enaction enbalm enbank enbark enbattle enbay enbed enbit enblaze enblazon enbody "
  +"enbolden enboss enbow enbowel enbrace enbrittle enbroil encant encur endebted enend enflame enform enirate enit enly enpanel "
  +"enpathetic enplace enplane enploy enpower enpress enpurple enroad entend entone entrapable entraped entraper entraping envoice "
  +"equilibriums equipable equiped equiper equiping erodable erosable esophaguses estoped estoper estoping etly ets exasperator "
  +"exceled exceler exceling exegesises exhaustable expansable expection expelable expeled expeler expeling expositer expressable "
  +"extendable extensable extolable extoled extoler extoling extracter extremums extrovertion facter fadded fadding fallable falled "
  +"feasable feeded feeled fighted finded flexable flinged flirtion Floridan fluter foable forbeared forbided forebade forebear "
  +"forebid forebidden forebidding forebore forefend foregave foreget foregettable foregetting foregive foregiven foregot foremat "
  +"foremate foresake foreswear forety foreward forgetable forgeted forsaked freezed frustrator fusable gayly genesises genuses getted "
  +"giddaped giddaper giddaping gived glomed glumer glumest goly gos greator grimer grimest grinded growed gullable haly heared heator "
  +"hely hes hesitator hily holded horrable huggest huging hurted idly ifly iily iis impartion impelable impeled impeler impeling "
  +"imperceptable implausable importion impressable inaccessable inaudable incombustable incompatable incomprehensable "
  +"incontrovertable incorruptable incredable incured incurer incuring indefensable indelable indestructable indigestable "
  +"indiscernable inducter inexhaustable inexpressable infallable infeasable inferable infered inferer infering inflator inflexable "
  +"infusable ingestable inheriter inly insensable inspecter instructer intence interable intered interer intering interruptable "
  +"intimator inventer invertable invertion invester irresistable irresponsable irreversable isly itly ivly ivs ixes ixly juter keeped "
  +"kiloohm knowed lader laly lammest lapeled layed lended letted loaned loging loly losed mader madest mading maked maly maner maning "
  +"manumitable manumited manumiter manumiting mared meaned meeted mely mies mily moter myly nely nes neurosises noding noly notory "
  +"nuly objecter occured occurer occuring offsetable offseted offseter offseting ofly ofs ohly ons opuses ostensable outgaser ows "
  +"oxes oxly padable paly paner paralysises parenthesises paster payed perceptable perfectable permitable permited permiter permiting "
  +"pervertion phenomenas phenomenons photosynthesises pily pipper placator plausable plugable predicter preempter prefered preferer "
  +"prefering preseter preseting presuably programable programed programer programing projecter propeled propeler propeling prosecuter "
  +"prospecter protecter quitable quiter quiting ratter readed reah realter rean reas reat reax rebat rebe rebeled rebeler rebeling "
  +"rebutable rebuted rebuter rebuting reby recal recapable recaped recaper recaping recloth recommitable recommited recommiter "
  +"recommiting recured recurer recuring redacter redu reem reen reet referable refered referer refering refited refiter refiting "
  +"reflecter rego regretable regreted regreter regreting reha rehe rehi reho reif reii reis reit reiv reix reknited rekniter "
  +"rekniting rela relo rema remad remaned remaner remaning reme remi remitable remited remiter remiting remy rended renu reof reoh "
  +"reon reor reow reox repa repelable repeled repeler repeling repi reprehensable rere rerout rerunable reruned reruner reruning resa "
  +"reshiped reshiper reshiping resistable reso responsable reti reto reup reversable revertion revi rewe rewok rexi reye rided "
  +"risable rised rocketed rocketer rocketing ruber rubing runable runed runned saging saly saturator sayed sculpter secretory secter "
  +"seeked selecter selled senation senative sended sensable setable setted shaked shedded shipable shooted shrinked shutted siner "
  +"sining sinked siply sitted slayed sleeped slided slinged slinked smited soliciter soly speaked spended spinable spiner spining "
  +"spinned spiting splitted spotable spreaded stagged stagging standed stealed sticked stinked stopable stratas strided striked "
  +"subletable subleted subleter subleting submitable submited submiter submiting suggestable suntaned suntaning suppressable "
  +"susceptable sweared sweeped swimable swinged synopsises synthesises taked teached teching telled terrable thesises thier thinked "
  +"thrombosises throwed thrusted tiner tining toly tracter traiter tranquility transferable transfered transferer transfering "
  +"transmitable transmited transmiter transmiting transportion trivias triviums truely typeseter typeseting unactivate unadequacy "
  +"unattention unboard unbreed uncant uncapacity uncompletion uncorporate uncrease uncredulity unculpable uncur uncurred uncurrer "
  +"uncurring undebt undeed undefinite undelicate undent undenture undermind undices undignity undiscriminate undisposition undoor "
  +"unduct undwell unefficacy unequity unfamous unfelicity unfest unfield unfiltrate unfinity unflame unflammable unflow unfluence "
  +"unflux unformant unformation unfuse unfusion ungather ungrate ungratitude unhabitant unhabitation unhale unhere unholding unhumane "
  +"unhumanity unjure unjury unnumerable unoperable unput unquest unscribe unscription unsect unside unspire unstall unstance unstead "
  +"untact untake untemperance untend untestate untill untolerant untuition unvade unvalidate unvent unverse unversion unvertebrate "
  +"unviolate unvocate unward unwieldly uply upseter upseting usly usses vendable vily visable visiter warer weared weeped wely "
  +"wetable whitter whitting winable winned wringed writed xily yiper";
var SUF=[['ssen','ily',4,'-y+iness','+ness'],['ssel','ily',4,'-y+i+less','+less'],['se','s',1,'','+s','es',2,'-y+ies','+es'],['s\'','s',2,'','+\'s'],['s','s',1,'','+s'],['ecn','ncy',1,'','-t+ce'],['ycn','ncy',1,'','-cy+t'],['ytilb','nop',0,'',''],['ytilib','bility',5,'-le+ility',''],['elbaif','i_to_y',4,'-y+iable',''],['elba','CCe',4,'-e+able','+able'],['yti','CCe',3,'-e+ity','+ity'],['ylb','y_to_e',1,'-e+y',''],['yl','ily',2,'-y+ily','+ly'],['laci','strip',2,'','+al'],['latnem','strip',2,'','+al'],['lanoi','strip',2,'','+al'],['tnem','strip',4,'','+ment'],['gni','CCe',3,'-e+ing','+ing'],['reta','nop',0,'',''],['re','strip',1,'','+r','i_to_y',2,'-y+ier','+er'],['de','strip',1,'','+d','i_to_y',2,'-y+ied','+ed'],['citsi','strip',2,'','+ic'],['cihparg','i_to_y',1,'-y+ic',''],['tse','strip',2,'','+st','i_to_y',3,'-y+iest','+est'],['cirtem','i_to_y',1,'-y+ic',''],['yrtem','metry',0,'-ry+er',''],['cigol','i_to_y',1,'-y+ic',''],['tsigol','i_to_y',2,'-y+ist',''],['tsi','VCe',3,'-e+ist','+ist'],['msi','VCe',3,'-e+ism','+ist'],['noitacif','i_to_y',6,'-y+ication',''],['noitazi','ize',5,'-e+ation',''],['rota','tion',2,'-e+or',''],['noit','tion',3,'-e+ion','+ion'],['naino','an',3,'','+ian'],['na','an',1,'','+n'],['evit','tion',3,'-e+ive','+ive'],['ezi','CCe',3,'-e+ize','+ize'],['pihs','strip',4,'','+ship'],['dooh','ily',4,'-y+hood','+hood'],['ekil','strip',4,'','+like']];
var SPREF='anti bio dis electro en fore hyper intra inter iso kilo magneto meta micro milli mis mono multi non out over photo poly pre pseudo re semi stereo sub super thermo ultra under un'.split(' ');
function speller(dict,brit,vflag,xflag,xout){ /* spell.c: test(w) says whether w is found; affix holds how, for -v */
  var word,orig,deriv=[],affix='',suf=SUF;
  if(brit)suf=SUF.map(function(t){return t.map(function(x,i){return i===0||i===3||i===4?String(x).replace(/z/g,'s'):x})});
  function vowel(c){return !!c&&'aeiouy'.indexOf(c.toLowerCase())>=0}
  function lookup(b,e){var w=word.slice(b,e).join('');if(xflag)xout.push('='+w);return dict.has(w)}
  function monosyl(b,e){if(e<b+2)return false;e--;if(vowel(word[e]))return false;e--;if(!vowel(word[e])||word[e+1]==='x'||word[e+1]==='w')return false;while(--e>=b)if(vowel(word[e]))return false;return true}
  function putw(b,e,lev){
    if(e-b<=1)return false;
    if(vowel(word[e])&&monosyl(b,e))return false;
    var i=lookup(b,e);
    if(!i&&vowel(word[e])&&word[e-1]===word[e-2]&&monosyl(b,e-1)){e--;deriv[++lev]='+'+word[e];i=lookup(b,e)}
    if(!vflag||!i)return i;
    var j=lev;do{if(deriv[j])affix+=deriv[j]}while(--j>0);
    affix+='\t';return i;
  }
  function putsuf(e,a,lev){
    deriv[lev]=a;if(putw(0,e,lev))return true;
    var b=0,sp='',val=false;deriv[lev+1]=sp;
    for(;;){
      var p=null;
      for(var k=0;k<SPREF.length&&!p;k++){var pf=SPREF[k];if(word.slice(b,b+pf.length).join('').toLowerCase()!==pf)continue;for(var c=b+pf.length;c<e;c++)if(vowel(word[c])){p=pf;b+=pf.length;break}}
      if(!p)break;
      sp+='+'+p;deriv[lev+1]=sp;
      if(putw(b,e,lev+1)){val=true;break}
    }
    deriv[lev+1]=deriv[lev+2]=null;return val;
  }
  var F={
    nop:function(){return false},
    strip:function(e,d,a,lev){return putsuf(e,a,lev)||suffix(e,lev)},
    s:function(e,d,a,lev){if(lev>3)return false;if(word[e]==='s'&&word[e-1]==='s')return false;return F.strip(e,d,a,lev)},
    an:function(e,d,a,lev){if(!/[A-Z]/.test(word[0]))return false;return putsuf(e,a,lev)},
    ize:function(e,d,a,lev){word[e++]='e';return F.strip(e,'',d,lev)},
    y_to_e:function(e,d,a,lev){word[e++]='e';return F.strip(e,'',d,lev)},
    ily:function(e,d,a,lev){return word[e-1]==='i'?F.i_to_y(e,d,a,lev):F.strip(e,d,a,lev)},
    ncy:function(e,d,a,lev){if(skipv(skipv(e-1))<0)return false;word[e-1]='t';return F.strip(e,d,a,lev)},
    bility:function(e,d,a,lev){word[e++]='l';return F.y_to_e(e,d,a,lev)},
    i_to_y:function(e,d,a,lev){if(word[e-1]==='i'){word[e-1]='y';a=d}return F.strip(e,'',a,lev)},
    es:function(e,d,a,lev){if(lev>2)return false;var c=word[e-1];if(c==='i')return F.i_to_y(e,d,a,lev);if('shzx'.indexOf(c)>=0)return F.strip(e,d,a,lev);return false},
    metry:function(e,d,a,lev){word[e-2]='e';word[e-1]='r';return F.strip(e,d,a,lev)},
    tion:function(e,d,a,lev){var c=word[e-2];if(c==='c'||c==='r')return putsuf(e,a,lev);if(c==='a')return F.y_to_e(e,d,a,lev);return false},
    CCe:function(e,d,a,lev){
      var c=word[e-1],p=word[e-2];
      if(c==='l'){if(!vowel(p)&&'lrw'.indexOf(p)<0)return F.y_to_e(e,d,a,lev)}
      else if('scgvzu'.indexOf(c)>=0){
        var go=c==='u'?4:c==='v'||c==='z'?3:c==='s'?(p==='s'?0:1):2;
        if(go===1||go===2){if(word[e]==='a')return false;go=3}
        if(go===3){if(vowel(p))go=0;else go=4}
        if(go===4){if(F.y_to_e(e,d,a,lev))return true;if(!(word[e-2]==='n'&&word[e-1]==='g'))return false}
      }
      return F.VCe(e,d,a,lev);
    },
    VCe:function(e,d,a,lev){
      var c=word[e-1];if(c==='e')return false;
      if(!vowel(c)&&vowel(word[e-2])){var k=word[e];word[e++]='e';if(putsuf(e,d,lev)||suffix(e,lev))return true;e--;word[e]=k}
      return F.strip(e,d,a,lev);
    }
  };
  function skipv(i){if(i>=0&&vowel(word[i]))i--;while(i>=0&&!vowel(word[i]))i--;return i}
  function suffix(e,lev){
    lev+=2;deriv[lev]=deriv[lev-1]=null;
    for(var k=0;k<suf.length;k++){
      var t=suf[k],s=t[0],ok=true;
      for(var j=0;j<s.length;j++)if(word[e-1-j]!==s.charAt(j)){ok=false;break}
      if(!ok)continue;
      var sp=e-s.length;while(--sp>=0&&!vowel(word[sp]));
      if(sp<0)return false;
      if(F[t[1]](e-t[2],t[3],t[4],lev+1))return true;
      if(t[5]){deriv[lev]=deriv[lev+1]=null;return F[t[5]](e-t[6],t[7],t[8],lev)}
      return false;
    }
    return false;
  }
  return function(w){ /* main()'s loop for one word: found, as it is or with its case folded */
    affix='';orig=w;word=w.split('');var e=word.length,fold=false;
    var lower=word.some(function(c){return /[a-z]/.test(c)});
    if(!lower){if(putsuf(e,'.',0))return affix||true;fold=true;for(var i=1;i<e;i++)word[i]=orig.charAt(i).toLowerCase()}
    for(;;){
      if(putsuf(e,'.',0)||suffix(e,0))return affix||true;
      if(/[A-Z]/.test(word[0])){word=orig.split('');e=word.length;if(fold)word=word.map(function(c){return c.toLowerCase()});word[0]=word[0].toLowerCase();continue}
      return false;
    }
  };
}
function deroffw(s){ /* deroff -w: the words of the text, less its troff requests and escapes: two letters or more */
  var o=[];
  s.split('\n').forEach(function(l){
    if(/^[.']/.test(l))return;
    l=l.replace(/\\f.|\\s[-+]?\d|\\\*.|\\\(../g,' ');
    (l.match(/[A-Za-z][A-Za-z0-9'&]*[A-Za-z0-9]|[A-Za-z]/g)||[]).forEach(function(w){w=w.replace(/'+$/,'');if(w.replace(/[^A-Za-z]/g,'').length>=2&&/^[A-Za-z]/.test(w))o.push(w)});
  });
  return o;
}
var DICT=null;
cmd('spell','/usr/bin',function(a){
  var v=false,b=false,x=false,F=[],next=null; /* -d, -s and -h name the hashed lists and the history: taken, not used here */
  for(var i=0;i<a.length;i++){
    var A=a[i];
    if(A==='-v')v=true;else if(A==='-x')x=true;else if(A==='-b')b=true;
    else if(A==='-d'||A==='-s'||A==='-h'){next=A;continue}
    else if(A.charAt(0)==='-'){P.say(['Bad flag for spell: '+A,'Usage:  spell [ -v ] [ -b ] [ -d hlist ] [ -s hstop ] [ -h spellhist ]']);return}
    else if(next){next=null;continue}
    else F.push(A);
    next=null;
  }
  P.queue(function(){return P.load(['dict.js'])}); /* /usr/dict/words */
  P.queue(function(){
    var go=function(src){
      var W=Array.from(new Set(deroffw(src))).sort(),words=P.text(P.find('/usr/dict/words')||{body:[]});
      if(!DICT)DICT={};
      var key=b?'b':'a';
      if(!DICT[key])DICT[key]=new Set(words.concat((b?SPB:SPA).split(' '),SPL.split(' ')));
      if(!DICT.s)DICT.s=new Set(SPS.split(' '));
      var xo=[],stop=speller(DICT.s,false,false,false,xo),main=speller(DICT[key],b,v,x,xo),bad=[],V=[];
      W.forEach(function(w){
        if(stop(w)){bad.push(w);return}
        var f=main(w);if(!f){bad.push(w);return}
        if(v&&f!==true&&f.charAt(0)!=='.')V.push(f+w); /* -v: how it was found; spell.sh drops those found as they are (.) */
      });
      function byf(k){return function(p,q){var x=k(p),y=k(q),xl=x.toLowerCase(),yl=y.toLowerCase();return xl<yl?-1:xl>yl?1:x<y?-1:x>y?1:0}}
      P.say(xo.concat(Array.from(new Set(bad)).sort(byf(function(z){return z}))));
      if(v)P.say(V.sort(byf(function(z){return z.slice(z.indexOf('\t')+1)})));
    };
    if(F.length){var s='';for(var k=0;k<F.length;k++){var n=readable(F[k]);if(!n){err('deroff: cannot open '+F[k]);continue}s+=bytesOf(n)}go(s)}else stdinStream(go);
  });
});

/* ---------- the plot filters: usr.bin/plot (plot(1G) and its filters for each terminal) and graph. Each reads plot(5) data from
   its standard input and writes the codes its device wants; what each writes to start with (and for no data at all) is below, as
   the real ones wrote it: the drawing itself is not done here ---------- */
var PLOTS={aedplot:"\u001b\u001bG1HHHN[00LFFCFFMFFFFFFFFK0004C8C8C800007D7D00007D0000^15060ALQ00204\u0006",bgplot:"\u001b[H",crtplot:"",gigiplot:"\u001bPpS(I0 T0 [0,0])\u001b\\",graph:"s\u0000\u0000\u0000\u0000\u0000\u0010\u0000\u0010elH\u0000H\u0000 \u000fH\u0000n \u000f \u000fnH\u0000 \u000fnH\u0000H\u0000l~H\u0000~ \u000fl4\bH\u00004\b \u000flj\u000bH\u0000j\u000b \u000flH\u0000~ \u000f~lH\u00004\b \u000f4\blH\u0000j\u000b \u000fj\u000bmH\u0000\f\u0000t-1 -x- 1\nt  \nt-1 -y- 1\nfsolid\nfsolid\nm\u0001\u0000\u0001\u0000",hp7221plot:"~VR~W`2@_Pg[BV@~Sa0 \\HvA~*zv@}",hpplot:"\u001b*dc\u001b*piZ",implot:"M\u001dO\u0002]\u0002\u0001\u0000cour07\u0000P\u0000\u000fR\u0000\fh\u0002\u0007\u0000\u0000    \u0000\u0000[",t300:"\u001b\u0006",t300s:"\u001b\u0006\u001b\u0006",t4013:"\u001f",t450:"\u001b4",tc:"\u001d7l\u007f @\u001b;\u001f",tek:"\u001f",tk:"\u001b\f\u001b;\u001d7l\u007f!^\u001d ``^\u001f\u001b;\u001f",plot:"",dumbplot:(' '.repeat(79)+'\n').repeat(20)};
['aedplot','atoplot','bgplot','crtplot','dumbplot','gigiplot','graph','hp7221plot','hpplot','implot','plot','plottoa','t300','t300s','t4013','t450','tc','tek','tk'].forEach(function(n){
  cmd(n,'/usr/bin',function(){stdinStream(function(){var s=PLOTS[n]||'';if(s)P.say(lines(s))})});
});

/* ---------- programs whose first answer is all there is to them here, as the real ones answered with no arguments (their usage,
   or what they found missing). [folder, lines, to the error output, status, reads its standard input first] ---------- */
var SAYS={
  addbib:['/usr/bin',['You must specify a bibliography file (database).','Usage:  addbib [-p promptfile] [-a] database','\t-p: the promptfile defines alternate fields','\t-a: don\'t include prompting for the abstract'],1,1],
  ar11:['/usr/bin',['usage: ar11 [uvnbai][mrxtdp] archive files ...'],1,1],
  indxbib:['/usr/bin',['Usage:  indxbib database [ ... ]','\tfirst argument is the basename for indexes','\tindexes will be called database.{ia,ib,ic}'],1,1],
  ruusend:['/usr/bin',['Usage: uusend [-m ooo] [-r] -/file sys!sys!..!rfile'],1,1],
  sortbib:['/usr/bin',['Usage:  sortbib [-sKEYS] database [...]','\t-s: sort by fields in KEYS (default is AD)'],1,1],
  spellout:['/usr/bin',['spellout: arg count'],1,1],
  symorder:['/usr/ucb',['Usage: symorder orderlist file'],1,1],
  vgrind:['/usr/ucb',['vtroff: Command not found.'],1,1],
  diction:['/usr/bin',['','number of sentences 0 number of phrases found 0'],0,0,1],
  style:['/usr/bin',[' '],0,0,1],
  ratfor:['/usr/bin',[],0,0,1],spline:['/usr/bin',[],0,0,1],struct:['/usr/bin',[],0,0,1],pmerge:['/usr/ucb',[],0,0,1],roffbib:['/usr/bin',[],0,0,1],spellin:['/usr/bin',[],0,0,1],
  arff:['/etc',['usage: ar [vfbcm][rxtd] archive files ...'],1,1],
  bad144:['/etc',['usage: bad144 [ -f ] type disk [ snum [ bn ... ] ]','to read or overwrite bad-sector table, e.g.: bad144 rk07 hk0','or bad144 -a [ -f ] [ -c ] type disk  bn ...','where options are:','\t-a  add new bad sectors to the table','\t-f  reformat listed sectors as bad','\t-c  copy original sector to replacement'],1,1],
  badsect:['/etc',['usage: badsect bbdir blkno [ blkno ]'],1,1],
  clri:['/etc',['usage: clri filsys inumber ...'],1,1],
  comsat:['/etc',['/etc/comsat: getsockname: Socket operation on non-socket'],1,1],
  config:['/etc',['usage: config [ -p ] sysname'],1,1],
  dumpfs:['/etc',['usage: dumpfs fs ...'],1,1],
  edquota:['/etc',['Usage: /etc/edquota [-p username] username ...'],1,1],
  fingerd:['/etc',['/etc/fingerd: getpeername: Socket operation on non-socket'],1,1],
  flcopy:['/etc',['Floppy open failed'],1,1],
  gettable:['/etc',['usage: gettable [-v] host [ file ]'],1,1],
  implog:['/etc',['/usr/adm/implog: No such file or directory'],1,1],
  kgmon:['/etc',['_profiling: not defined in kernel'],1,1],
  mkfs:['/etc',['usage: mkfs -N special size [ nsect ntrak bsize fsize cpg minfree rps nbpi ]'],1,1],
  mkproto:['/etc',['usage: mkproto filsys proto'],1,1],
  pac:['/etc',['accounting not enabled for printer lp'],1,1],
  quotacheck:['/etc',['Usage:','\tquotacheck [-v] [-p] -a','\tquotacheck [-v] [-p] filesys ...'],1,1],
  quotaoff:['/etc',['Usage:','\tquotaoff [-v] -a','\tquotaoff [-v] filesys ...'],1,1],
  quotaon:['/etc',['Usage:','\tquotaon [-v] -a','\tquotaon [-v] filesys ...'],1,1],
  repquota:['/etc',['Usage:','\trepquota [-v] -a','\trepquota [-v] filesys ...'],1,1],
  rdump:['/etc',['  DUMP: need keyletter ``f\'\' and device ``host:tape\'\''],1,1],
  rexecd:['/etc',['/etc/rexecd: getpeername: Socket operation on non-socket'],1,1],
  rlogind:['/etc',['/etc/rlogind: getpeername: Socket operation on non-socket'],1,1],
  rshd:['/etc',['/etc/rshd: getpeername: Socket operation on non-socket'],1,1],
  telnetd:['/etc',['/etc/telnetd: getpeername: Socket operation on non-socket'],1,1],
  rxformat:['/etc',['usage: rxformat [-d] /dev/rx?'],1,1],
  swapon:['/etc',['usage: swapon name...'],1,1],
  diskpart:['/etc',['usage: disktab [ -p ] [ -d ] disk-type'],1,1],
  /* daemons, which go into the background (or, not run by root, say so to the console's log, which this terminal does not show) */
  XNSrouted:['/etc',[],0,0],cron:['/etc',[],0,0],update:['/etc',[],0,0],rmt:['/etc',[],0,0,1],trpt:['/etc',[],0,0],catman:['/etc',[],0,0],
  ftpd:['/etc',[],0,1],named:['/etc',[],0,1],tftpd:['/etc',[],0,1],inetd:['/etc',[],0,0],
  implogd:['/etc',['implogd: open: Permission denied'],1,1,0,1],
  routed:['/etc',['bind: Permission denied'],1,1,0,1],
  rwhod:['/etc',['rwhod: not super user'],1,1,0,1],
  talkd:['/etc',['Talkd : not super user'],1,1,0,1],
  timed:['/etc',['Timed: not superuser'],1,1,0,1],
  syslogd:['/etc',[],0,1]
};
Object.keys(SAYS).forEach(function(n){
  var s=SAYS[n];
  cmd(n,s[0],function(a){
    if(s[5]&&isRoot()){P.status(0);return} /* run by root: it starts, quietly */
    function out(){s[1].forEach(function(l){P.typeLine(l,s[2]?'err':undefined)});P.status(s[3])}
    if(!s[4])out();else if(!a.filter(function(x){return x.charAt(0)!=='-'}).length)stdinStream(out); /* a filter with nothing to read: its answer to empty input */
  });
});
/* ntalkd: no newline after it */
cmd('ntalkd','/etc',function(a,raw,w){if(isRoot()){P.status(0);return}P.say(open(w[0]+': getuid: not super-user'));P.status(1)});

/* ---------- the compilers and their kin: cc, f77, lint, as, ld, strip, ranlib, lex, ratfor, efl, struct, cb. What each says about
   the files it is given that are not there, as the real ones said it; a file that is there is not compiled here ---------- */
function exists(f){return !!P.named(f)}
cmd('cc','/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'&&/\.[csfo]$/.test(x)}),bad=false,o=a.indexOf('-o')>=0?a[a.indexOf('-o')+1]:'a.out',c=a.indexOf('-c')>=0;
  F.forEach(function(f){if(!exists(f)){err('0: No source file '+f);bad=true}});
  if(bad||!F.length){P.status(bad?1:0);return}
  if(c)F.forEach(function(f){if(/\.c$/.test(f))P.writeFile(f.replace(/^.*\//,'').replace(/\.c$/,'.o'),[],false)});
  else{P.writeFile(o,[],false);var n=P.named(o);if(n){delete n.body;n.bin=true;n.unstripped=true;n.size=4096;n.mode='-rwxr-xr-x'}}
});
cmd('f77','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  if(!F.length){P.say(['Undefined:','_MAIN_']);P.status(1);return} /* ld, with no main program */
  var bad=F.filter(function(f){return !exists(f)});
  bad.forEach(function(f){err('Error: Cannot read file '+f)});
  P.status(bad.length?1:0);
});
cmd('lint','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'}),o=[];
  F.forEach(function(f){o.push(f+':');if(!exists(f))o.push('0: No source file '+f)});
  P.say(o);
});
cmd('as','/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  for(var i=0;i<F.length;i++)if(!readable(F[i])){P.say(['Assembler:','"'+F[i]+'", line 1: Can\'t open source file '+F[i],'']);P.status(1);return}
  function done(){P.writeFile('a.out',[],false);var n=P.named('a.out');if(n){delete n.body;n.bin=true;n.size=36;n.mode='-rw-r--r--'}}
  if(F.length)done();else stdinStream(done);
});
cmd('ld','/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  for(var i=0;i<F.length;i++)if(!readable(F[i])){err('ld:'+F[i]+': cannot open');P.status(1);return}
});
cmd('strip','/bin',function(a){
  a.forEach(function(f){
    var n=readable(f);
    if(!n){err('strip: '+f+': '+cannot(f));P.status(1);return}
    if(!n.bin){err('strip: '+f+' not in a.out format');P.status(1);return}
    if(!n.unstripped){err('strip: '+f+' already stripped');return}
    delete n.unstripped;n.size=Math.max(1024,n.size-1024);
  });
});
cmd('ranlib','/usr/bin',function(a){a.forEach(function(f){if(!readable(f)){err('ranlib: cannot open '+f);P.status(1)}})});
cmd('lex','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  for(var i=0;i<F.length;i++)if(!readable(F[i])){err('"'+F[i]+'", line 0: (Error) Can\'t read input file '+F[i]);P.status(1);return}
  function crash(){P.typeLine('Segmentation fault (core dumped)');P.writeFile('core',[],false);var n=P.named('core');if(n){delete n.body;n.bin=true;n.size=37888}P.status(139)} /* this lex dies on what it is given */
  if(F.length)crash();else stdinStream(crash);
});
cmd('ratfor','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  for(var i=0;i<F.length;i++)if(!readable(F[i])){err('ratfor:error at line 0, file '+F[i]+': can\'t open');P.status(1);return}
  if(!F.length)stdinStream(function(){});
});
cmd('efl','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  for(var i=0;i<F.length;i++)if(!readable(F[i])){P.say(['Cannot open file '+F[i]+'.  Stop']);P.typeLine('Bus error (core dumped)');P.status(138);return}
  if(!F.length)stdinStream(function(){P.say(['File -:'])});
});
cmd('struct','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  if(F.length&&!readable(F[0])){err('error can\'t open input file: '+F[0]+' ');P.status(1);return}
  if(!F.length)stdinStream(function(){});
});
/* cb: usr.bin/cb.c, the C beautifier: a statement to a line, indented a tab for each brace it is in */
cmd('cb','/usr/bin',function(a){
  function go(s){
    var out=[],lv=0,cur='',par=0,q=null;
    function emit(){var t=cur.trim();if(t)out.push('\t'.repeat(lv)+t);cur=''}
    for(var i=0;i<s.length;i++){
      var c=s.charAt(i);
      if(q){cur+=c;if(c==='\\'){cur+=s.charAt(++i);continue}if(c===q)q=null;continue}
      if(c==='"'||c==='\''){q=c;cur+=c;continue}
      if(c==='\n'){emit();continue}
      if(c==='(')par++;if(c===')')par--;
      if(c==='{'){cur+=c;emit();lv++;continue}
      if(c==='}'){emit();lv=Math.max(0,lv-1);cur='}';emit();continue}
      if(c===';'&&!par){cur+=c;emit();continue}
      cur+=c;
    }
    emit();P.say(out);
  }
  if(a.length){var n=readable(a[0]);if(!n){err(a[0]+': '+cannot(a[0]));P.status(1);return}go(bytesOf(n))}else stdinStream(go);
});
/* refer: usr.bin/refer. Text with no .[ citations in it comes out as it went in */
cmd('refer','/usr/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  if(F.length){var o=[];for(var i=0;i<F.length;i++){var n=readable(F[i]);if(!n){err('Can\'t read '+F[i]);P.status(1);return}o=o.concat(P.text(n))}P.say(o);return}
  P.input([],function(L){P.say(L)});
});

/* ---------- adb: bin/adb, on a.out (or the file named) and core. Without them it says so and still reads its requests: $q or end
   of file leaves it; an interrupt does not ---------- */
cmd('adb','/bin',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'}),obj=F[0]||'a.out';
  if(F.length&&!exists(obj))P.say(['cannot open `'+obj+'\'']);
  var rd=reader();
  (function loop(){
    rd('',function(l){
      if(l===null||/^\s*\$q/.test(l)){P.status(0);return}
      l=l.trim();
      if(l&&/^[A-Za-z_][A-Za-z_]*$/.test(l))P.say(['symbol not found']);
      else if(l&&/^[A-Za-z_]/.test(l))P.say(['','bad modifier']);
      loop();
    });
  })();
});

/* ---------- Franz Lisp (lisp, liszt, lxref): ucb/lisp. Its banner and its -> prompt, and a reader and evaluator for the first
   things one types: numbers, quote, car, cdr, cons, list, atom, null, eq, + - * quotient, setq; an unbound variable is an
   error that takes it a break level down (<1>:); (exit) or end of file leaves it ---------- */
function franz(banner){
  return function(){
    var env={t:'t',nil:null},lev=0,buf='',rd=reader();
    P.say([banner]);
    function parse(s){
      var t=s.replace(/\(/g,' ( ').replace(/\)/g,' ) ').replace(/'/g,' \' ').trim().split(/\s+/).filter(Boolean),p=0;
      function rd1(){if(p>=t.length)throw 'eof';var x=t[p++];if(x==='\'')return ['quote',rd1()];if(x==='('){var L=[];while(t[p]!==')'){if(p>=t.length)throw 'eof';L.push(rd1())}p++;return L}if(x===')')throw 'paren';return /^-?\d+$/.test(x)?+x:x.toLowerCase()}
      var o=[];while(p<t.length)o.push(rd1());return o;
    }
    function pr(x){if(x===null)return 'nil';if(Array.isArray(x))return x.length?'('+x.map(pr).join(' ')+')':'nil';return String(x)}
    function ev(x){
      if(typeof x==='number')return x;
      if(typeof x==='string'){if(x in env)return env[x];throw 'Unbound Variable: '+x}
      if(!x.length)return null;
      var f=x[0],A=x.slice(1);
      if(f==='quote')return A[0];
      if(f==='setq'){var v=null;for(var i=0;i<A.length;i+=2)v=env[A[i]]=ev(A[i+1]);return v}
      if(f==='exit'||f==='quit')throw 'exit';
      var V=A.map(ev),L=function(y){return Array.isArray(y)?y:[]};
      switch(f){
      case '+':case 'plus':case 'add':return V.reduce(function(s,y){return s+y},0);
      case '*':case 'times':return V.reduce(function(s,y){return s*y},1);
      case '-':case 'difference':return V.length===1?-V[0]:V.slice(1).reduce(function(s,y){return s-y},V[0]);
      case '/':case 'quotient':return V.slice(1).reduce(function(s,y){return Math.trunc(s/y)},V[0]);
      case 'car':return L(V[0]).length?L(V[0])[0]:null;
      case 'cdr':var r=L(V[0]).slice(1);return r.length?r:null;
      case 'cons':return [V[0]].concat(L(V[1]));
      case 'list':return V.length?V:null;
      case 'atom':return Array.isArray(V[0])&&V[0].length?null:'t';
      case 'null':case 'not':return V[0]===null?'t':null;
      case 'eq':case 'equal':return pr(V[0])===pr(V[1])?'t':null;
      }
      throw 'Undefined function called from lisp: '+f;
    }
    (function loop(){
      rd(lev?'<'+lev+'>: ':buf?'':'-> ',function(l){
        if(l===null){P.status(0);return}
        buf+=l+'\n';var forms;
        try{forms=parse(buf)}catch(e){if(e==='eof'){loop();return}buf='';P.say(['Error: read: read a right paren when expecting an s-expression']);lev++;loop();return}
        buf='';
        for(var i=0;i<forms.length;i++){
          try{P.say([pr(ev(forms[i]))])}
          catch(e){if(e==='exit'){P.status(0);return}P.say(['Error: '+e]);lev++}
          if(i<forms.length-1)P.say(open(lev?'<'+lev+'>: ':'-> ')); /* it prompts before reading each */
        }
        loop();
      });
    })();
  };
}
cmd('lisp','/usr/ucb',franz('Franz Lisp, Opus 38.92'));
cmd('liszt','/usr/ucb',franz('Liszt vax version 8.39a [.92]'));
cmd('lxref','/usr/ucb',franz('Lxref - lisp cross reference program'));
/* fp: ucb/fp, the functional programming language, which runs in Franz Lisp: its banner, then its own blank prompt */
cmd('fp','/usr/ucb',function(){
  P.say(['','FP, v. 4.2, (4/28/83)']);var rd=reader();
  (function loop(){rd('      ',function(l){if(l===null){P.say(['']);P.status(0);return}loop()})})();
});

/* ---------- lock: ucb/lock.c. A key, twice (no echo); then the terminal is held until it is typed again (or root's password), 15
   minutes (or -n) at most. An interrupt at the first Key: leaves it; later it only says what to do ---------- */
cmd('lock','/usr/ucb',function(a){
  var mins=15;
  if(a.length){if(!/^-\d+/.test(a[0])){P.say(['Usage: lock [-timeout]']);P.status(1);return}mins=parseInt(a[0].slice(1),10)}
  P.ask('Key: ',function(k){
    if(k===null||k===P.INT){P.status(0);return}
    P.ask('Again: ',function(k2){ /* no echo: the newline that ends each is the program's */
      if(k2!==k){P.say(open('\u0007'));P.status(1);return}
      var d=P.now(),end=d.getTime()+mins*60000,ap=P.ctime(d)+' '+d.getFullYear();
      P.say(['lock: /dev/tty02 on '+P.st.hostname+(P.st.domain?'.'+P.st.domain:'')+'. timeout in '+mins+' minutes','time now is '+ap.slice(0,20)+(P.tz?P.tz(d)+' ':'')+ap.slice(20)]);
      (function wait(){
        if(P.now().getTime()>=end){P.say(['lock: timeout']);P.status(1);return}
        P.ask('Key: ',function(s){
          if(s===P.INT||s===null){P.say(['lock: type in the unlock key. timeout in '+Math.floor((end-P.now().getTime())/60000)+' minutes']);wait();return}
          if(s===k||s===P.profile.rootPassword){P.status(0);return}
          P.say(['\u0007']);wait();
        },true,true);
      })();
    },true,true);
  },true,true);
});

/* enroll: usr.bin/xsend's enroll asks a key for secret mail; /usr/spool/secretmail is not there */
cmd('enroll','/usr/bin',function(){
  function go(k){if(k===P.INT){P.status(1);return}err('/usr/spool/secretmail/'+P.st.user+'.key: No such file or directory');P.status(1)}
  if(P.stdin()){P.say(['Gimme key: ']);P.queue(function(){go('')});return} /* with its input redirected it does not wait */
  P.ask('Gimme key: ',go,true,true);
});
/* explain: usr.bin/diction/explain.sh asks for a phrase and looks it up in /usr/lib/explain.d, which is not kept here */
cmd('explain','/usr/bin',function(){
  var rd=reader();
  (function loop(){P.say(['phrase?']);rd('',function(l){if(l===null){P.status(0);return}loop()})})();
});

/* ---------- learn: usr.bin/learn (selsub.c). The courses (/usr/lib/learn/Linfo); RETURN for what each is (Xinfo); a course's name
   then asks where to start. The lessons themselves are not here ---------- */
var LEARN=['files','editor','vi','morefiles','macros','eqn','C'];
cmd('learn','/usr/bin',function(a){
  var rd=reader();
  function level(s){
    if(LEARN.indexOf(s)<0){P.say(['Sorry, there is no subject or lesson named '+s+'.','Bye.']);P.status(0);return}
    P.say(['If you were in the middle of this subject','and want to start where you left off, type','the last lesson number the computer printed.','If you don\'t know the number, type in a word','you think might appear in the lesson you want,','and I will look for the first lesson containing it.','To start at the beginning, just hit RETURN.']);
    rd('',function(){P.say(['Bye.']);P.status(0)});
  }
  if(a.length){level(a[0]);return}
  P.say(['These are the available courses -'].concat(LEARN.map(function(c){return '  '+c}),['If you want more information about the courses,','or if you have never used \'learn\' before,','press RETURN; otherwise type the name of','the course you want, followed by RETURN.']));
  rd('',function(l){
    if(l===null){P.status(0);return}
    if(l){level(l.trim());return}
    P.say(['files     - basic file handling commands','editor    - text editor; must know about files first','vi        - screen-oriented text editor; must know files first','morefiles - more on file manipulations and other useful stuff','macros    - "-ms" macros for BTL memos & papers;  must know editor','eqn       - typing mathematics;  must know editor','C         - writing programs in the C language;  must know editor','','This is probably the proper order, but after you have the "files" course','and know the basics of "editor", try anything you like.']);
    (function ask(){rd('\nWhich subject?  ',function(s){if(s===null){P.status(0);return}if(!s){ask();return}level(s.trim())})})();
  });
});

/* window: ucb/window needs a terminal termcap can drive, and this one (TERM) is not in it */
cmd('window','/usr/ucb',function(){err('Can\'t run window on this terminal.');P.status(1)});
/* systat: ucb/systat, its first display (the load average and the processes using the processor); q or an interrupt ends it */
cmd('systat','/usr/ucb',function(){
  var L=['','','','                    /0   /1   /2   /3   /4   /5   /6   /7   /8   /9   /10','     Load Average','','                    /0   /10  /20  /30  /40  /50  /60  /70  /80  /90  /100                    '];
  for(var i=0;i<19;i++)L.push('');
  L.push('                    ','','','             <idle> XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX');
  P.say(L);
  var rd=reader();(function loop(){rd('',function(l){if(l===null||/^:?q/.test(l||'')){P.status(0);return}loop()})})();
});
/* tn3270: ucb/tn3270, a telnet of its own with its own commands; here as on an unconnected machine */
var TN3C=[['open','connect to a site'],['close','close current connection'],['quit','exit telnet'],['z','suspend telnet'],['suspend',null],['escape',null],['status','print status information'],['options',null],['crmod',null],['?','print help information']];
cmd('tn3270','/usr/ucb',function(a){
  function open(w,then){var m=refused(w[1]);if(m){P.say([m]);then();return}P.say(['Trying...']);err('tn3270: connect: Connection refused');then()}
  function run(c,w,then,rd){
    var n=c[0];
    if(n==='?'){var o=['Commands may be abbreviated.  Commands are:',''];TN3C.forEach(function(x){if(x[1])o.push((x[0]+'        ').slice(0,8)+'\t'+x[1])});P.say(o);then();return}
    if(n==='quit'){P.status(0);return}
    if(n==='open'){if(w.length<2){ask2(rd,'(to) ','open',function(x){if(!x){P.status(0);return}open(x,then)});return}open(w,then);return}
    if(n==='close'||n==='status'){P.say(['No connection.']);then();return}
    then();
  }
  function go(){interp({prompt:function(){return 'tn3270> '},always:true,T:TN3C,run:run,eof:function(){P.status(0)}})}
  if(a.length){open(['open'].concat(a),go);return}
  go();
});

/* ---------- uudecode: usr.bin/uucp/uudecode.c. From the begin line, the file it names with its mode, decoded ---------- */
cmd('uudecode','/usr/bin',function(a){
  if(a.length>1){P.say(['Usage: uudecode [infile]']);P.status(2);return}
  function go(s){
    var L=s.split('\n'),i=0;
    while(i<L.length&&L[i].slice(0,6)!=='begin ')i++;
    if(i>=L.length){err('No begin line');P.status(3);return}
    var m=/^begin (\d+) (\S+)/.exec(L[i++])||[0,'644',''],dest=m[2],o=[];
    if(dest.charAt(0)==='~'){var sl=dest.indexOf('/');if(sl<0){err('Illegal ~user');P.status(3);return}var u=P.colonRows('/etc/passwd').filter(function(r){return r[0]===dest.slice(1,sl)})[0];if(!u){err('No such user as '+dest.slice(0,sl));P.status(4);return}dest=u[5]+'/'+dest.slice(sl+1)}
    function D(c){return ((c||' ').charCodeAt(0)-32)&63}
    for(;;i++){
      if(i>=L.length||i===L.length-1&&L[i]===''){P.say(['Short file']);P.status(10);return}
      var b=L[i],n=D(b.charAt(0));if(n<=0)break;
      for(var p=1;n>0;p+=4,n-=3){
        var c1=D(b[p])<<2|D(b[p+1])>>4,c2=(D(b[p+1])<<4|D(b[p+2])>>2)&255,c3=(D(b[p+2])<<6|D(b[p+3]))&255;
        o.push(c1&255);if(n>=2)o.push(c2);if(n>=3)o.push(c3);
      }
    }
    if(!writeBytes(dest,chars(o))){err(dest+': Permission denied');P.status(4);return}
    var dn=P.named(dest),md=parseInt(m[1],8);
    if(dn){var r='rwxrwxrwx',ms='-';for(var k=0;k<9;k++)ms+=md&(256>>k)?r.charAt(k):'-';dn.mode=ms}
    if(L[i+1]!=='end'){err('No end line');P.status(5);return}
  }
  if(a.length){var n=readable(a[0]);if(!n){err(a[0]+': '+cannot(a[0]));P.status(1);return}go(bytesOf(n))}else stdinStream(go);
});

/* ---------- fpr: ucb/fpr.c. Fortran carriage control: blank one line, 0 two, 1 a new page, + over the line before ---------- */
cmd('fpr','/usr/ucb',function(){
  P.input([],function(L){
    var o='',prev=null;
    L.forEach(function(l){
      var c=l.charAt(0),t=l.slice(1);
      if(c==='+'&&prev!==null){var k=Math.min(prev.length,t.length);o+='\b'.repeat(prev.length)+t;prev=t;return}
      if(prev!==null)o+='\n';
      if(c==='0')o+='\n';else if(c==='1')o+='\f';
      o+=t;prev=t;
    });
    if(prev!==null)o+='\n';
    P.say(lines(o));
  });
});

/* ---------- vlp: ucb/vlp, Lisp for troff's -ms: its header, then the text with .Lf before each function defined ---------- */
cmd('vlp','/usr/ucb',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'}),o=['.so /usr/lib/vlpmacs','.ps 8','.vs 10p'];
  function body(t,name,d){
    if(name){var ds=P.ctime(d)+' '+d.getFullYear();o.push('.Fi '+name+' "'+ds+'" "'+ds+'"')}
    o.push('.Ti ""','.wh -1.25i He','.nf');
    t.forEach(function(l){var m=/^\(def\w*\s+([^\s()]+)/.exec(l);if(m)o.push('.Lf '+m[1]);o.push(l)});
  }
  if(!F.length){P.input([],function(L){body(L,null);P.say(o)});return}
  for(var i=0;i<F.length;i++){var n=readable(F[i]);if(!n){err(F[i]+': '+cannot(F[i]));P.status(1);return}body(P.text(n),F[i],n.date||P.now())}
  P.say(o);
});

/* ---------- sendbug: ucb/sendbug. /usr/lib/bugformat, copied to /tmp/bug$$ for the editor (vi); unchanged, nothing is sent ---------- */
var BUGF=['Subject: Short summary of the problem','Index:\t<source directory>/<source file> 4.3BSD','','Description:','\tDetailed description of the problem, suggestion, or complaint.','Repeat-By:','\tProcedure to repeat the problem.','Fix:','\tDescription of how to fix the problem.','\tIf you don\'t know the fix, don\'t include this section or "Fix:".','','---------- Remove this line and what\'s below it. (only for reference) ------','<source directory> ::=  bin | etc | games | ideas | include | lib | local |','\t\t\tman | misc | new | sys | ucb | usr.bin | usr.lib'];
cmd('sendbug','/usr/ucb',function(){
  var t='/tmp/bug'+(1000+Math.floor(Math.random()*8000));
  if(!P.writeFile(t,BUGF.slice(),false)){P.status(1);return}
  var back=P.keep();P.exec('vi '+t);
  P.queue(function(){
    back();var n=P.named(t),same=n&&P.text(n).join('\n')===BUGF.join('\n');
    if(same)P.say(['File not changed, no bug report submitted.']); /* else it goes to 4bsd-bugs@BERKELEY.EDU through sendmail, which queues it */
    try{P.unlink(t)}catch(e){}
  },true);
});

/* ---------- /etc, for the super-user. The disk is hp0 here (a the root, g /usr), where the real machine's was ra0 ---------- */
function bootLine(dev){ /* what this machine's fsck said of a file system at boot */
  var B=(P.profile.raw.boot||[]).map(function(l){return P.lineOf(l)[0]}).filter(function(l){return l.indexOf(dev+':')>=0})[0];
  return B?B.replace(/^.*?: /,'').replace(/\s*@\d+$/,''):'';
}
function notroot(w,msg){if(isRoot())return false;err(msg||(w[0]+': Not owner'));P.status(1);return true}
var MNT=[['hp0g','/usr']];
cmd('mount','/etc',function(a,raw,w){
  if(!a.length){P.say(MNT.map(function(m){return m[0]+' on '+m[1]}));return}
  if(a[0]==='-a'){if(notroot(w))return;MNT.forEach(function(m){err('/dev/'+m[0]+' on '+m[1]+': Device busy')});return}
  var A=a.filter(function(x){return x.charAt(0)!=='-'});
  if(A.length!==2){err('usage: mount [ -a ] [ -r ] [ -f ] [ -v ] [ special dir ] [ dir ]');P.status(1);return}
  var dev=A[0].replace(/^\/dev\//,''),n=P.named(A[0]),d=P.named(A[1]);
  function no(m){err(A[0]+' on '+A[1]+': '+m);P.status(1)}
  if(!isRoot()){no('Not owner');return}
  if(!n){no('No such file or directory');return}
  if(n.type!=='b'){no('Block device required');return}
  if(!d||d.type!=='d'){no(d?'Not a directory':'No such file or directory');return}
  if(dev==='hp0a'||MNT.some(function(m){return m[0]===dev||m[1]===P.pathOf(d)})){no('Device busy');return}
  if(dev!=='hp0g'&&dev!=='hp0c'){no('No such device or address');return} /* the other partitions hold no file system */
  MNT.push([dev,P.pathOf(d)]);
});
cmd('umount','/etc',function(a,raw,w){
  var A=a.filter(function(x){return x.charAt(0)!=='-'});
  if(!A.length&&a.indexOf('-a')<0){err('Usage: umount [ -a ] [ -v ] [ dev ... ]');P.status(1);return}
  if(notroot(w))return;
  (a.indexOf('-a')>=0?MNT.map(function(m){return m[1]}):A).forEach(function(x){
    var i=-1;MNT.forEach(function(m,k){if('/dev/'+m[0]===x||m[1]===x||m[0]===x)i=k});
    if(i<0){err(x+': '+(P.named(x)?'Not mounted':'No such device'));return}
    if(MNT[i][1]==='/usr'||P.inUse&&P.inUse(MNT[i][1])){err('/dev/'+MNT[i][0]+': Device busy');return}
    MNT.splice(i,1);
  });
});
cmd('mknod','/etc',function(a){
  function usage(){P.say(['usage: mknod name b/c major minor'])}
  if(a.length!==4){P.say(['arg count']);usage();return}
  var t=a[1].charAt(0),M=parseInt(a[2],10),m=parseInt(a[3],10);
  if(t!=='b'&&t!=='c'||!(M>=0)||!(m>=0)){usage();return}
  if(!isRoot()){err('mknod: '+a[0]+': Not owner');return}
  if(P.named(a[0])){err('mknod: '+a[0]+': File exists');return}
  var dir=P.named(P.dirOf(P.norm(a[0])));if(!dir){err('mknod: '+a[0]+': No such file or directory');return}
  P.put(P.norm(a[0]),t,{owner:'root',date:P.now(),mode:t+'rw-rw-r--',dev:[M,m]}); /* 0666 less root's umask */
});
var NICE={};
cmd('renice','/etc',function(a){
  if(a.length<2){err('usage: renice priority [ [ -p ] pids ] [ [ -g ] pgrps ] [ [ -u ] users ]');P.status(1);return}
  var prio=Math.max(-20,Math.min(20,parseInt(a[0],10)||0)),which='p',errs=0,out=[];
  var procs=(P.profile.raw.ps||[]).map(function(l){return P.lineOf(l)[0].trim().split(/\s+/)}).filter(function(f){return /^\d+$/.test(f[1])}).map(function(f){return {pid:+f[1],mine:f[2]==='02'}});
  a.slice(1).forEach(function(x){
    if(x==='-g'||x==='-u'||x==='-p'){which=x.charAt(1);return}
    var who;
    if(which==='u'){var r=P.colonRows('/etc/passwd').filter(function(r){return r[0]===x})[0];if(!r){err('renice: '+x+': unknown user');return}who=+r[2]}
    else{who=parseInt(x,10)||0;if(who<0){err('renice: '+x+': bad value');return}}
    var me=+((P.colonRows('/etc/passwd').filter(function(r){return r[0]===P.st.user})[0]||[0,0,9])[2]); /* only whoever is logged in here has processes */
    var mine=which==='u'?who===me:procs.some(function(p){return p.pid===who&&(p.mine||isRoot())}),there=which==='u'?who===me||who===0:procs.some(function(p){return p.pid===who});
    if(!there){err('renice: '+who+': getpriority: No such process');errs++;return}
    var key=which+who,old=NICE[key]||0;
    if(!isRoot()&&(!mine||prio<old)){err('renice: '+who+': setpriority: Permission denied');errs++;return}
    NICE[key]=prio;out.push(who+': old priority '+old+', new priority '+prio);
  });
  P.say(out);P.status(errs?1:0);
});
cmd('chown','/etc',function(a){
  var A=a.slice(),f=false,R=false;
  while(A.length&&A[0].charAt(0)==='-'){var o=A.shift();for(var i=1;i<o.length;i++){if(o[i]==='f')f=true;else if(o[i]==='R')R=true;else{err('chown: unknown option: '+o[i]);P.status(255);return}}}
  if(A.length<2){err('usage: chown [-fR] owner[.group] file ...');P.status(255);return}
  var who=A[0].split('.'),grp=who[1],u=who[0],pw=P.colonRows('/etc/passwd').filter(function(r){return r[0]===u})[0];
  if(grp!==undefined&&!P.colonRows('/etc/group').some(function(r){return r[0]===grp})){err('chown: unknown group: '+grp);P.status(255);return}
  if(!pw&&!/^\d+$/.test(u)){err('chown: unknown user id: '+u);P.status(255);return}
  var st=0;
  A.slice(1).forEach(function(x){
    var n=P.named(x);
    if(!n){if(!f)err('chown: '+x+': '+P.why(x));st++;return}
    if(!isRoot()){if(!f)err('chown: '+x+': Not owner');st++;return}
    (function set(n){n.owner=pw?pw[0]:u;if(grp!==undefined)n.group=grp;if(R&&n.type==='d')Object.keys(n.kids).forEach(function(k){set(n.kids[k])})})(n);
  });
  P.status(st);
});
cmd('accton','/etc',function(a){
  if(!isRoot()){err('accton: Not owner');P.status(1);return}
  if(a.length&&!P.named(a[0])){err('accton: No such file or directory');P.status(1)}
});
cmd('mkpasswd','/etc',function(a){
  var A=a.filter(function(x){return x!=='-v'});
  if(A.length!==1){err('usage: mkpasswd [ -v ] file');P.status(1);return}
  var n=readable(A[0]);if(!n){err('mkpasswd: '+A[0]+': '+cannot(A[0]));P.status(1);return}
  if(!isRoot()){err('mkpasswd: '+A[0]+'.dir: Permission denied');P.status(1);return}
  var L=P.text(n).filter(function(l){return l.indexOf(':')>0}),max=0,o=[];
  L.forEach(function(l){var f=l.split(':');max=Math.max(max,l.length+1);if(a.indexOf('-v')>=0)o.push('store '+f[0]+', uid '+f[2])});
  P.say(o.concat([L.length+' password entries, maximum length '+max]));
});
cmd('mklost+found','/etc',function(){ /* etc/mklost+found.sh: mkdir lost+found, its slots made and taken away again, then ls -ld */
  var back=P.keep();P.exec('mkdir lost+found');
  P.queue(function(){back();var d=P.named('lost+found');if(d&&d.type==='d')d.size=8192; /* its slots made it 8192 bytes, as it stays */
    P.say(['creating slots...','removing dummy files...','done']);var b2=P.keep();P.exec('ls -ld '+P.st.cwd.replace(/\/$/,'')+'/lost+found');P.queue(function(){b2()},true)},true);
});
/* reboot, fastboot (/fastboot, then reboot), fasthalt (/fastboot, then halt) and shutdown: etc/reboot.c, fastboot.sh, shutdown.c */
function bootStop(how,a,w){
  for(var i=0;i<a.length;i++)if(!/^-[nqyl]+$/.test(a[i])){err(how==='halt'?'usage: halt [ -n ]':'usage: reboot [ -n ][ -q ]');P.status(1);return}
  if(!isRoot()){err('reboot: can\'t idle init');P.status(1);return} /* its kill(1, SIGTSTP) is refused */
  P.powerOff((a.join('').indexOf('n')<0?['syncing disks... done']:[]).concat([how==='halt'?'halting':'rebooting...']));
}
cmd('reboot','/etc',function(a,raw,w){bootStop('reboot',a,w)});
cmd('fastboot','/etc',function(a,raw,w){if(!isRoot())err('cp: /fastboot: Permission denied');else P.writeFile('/fastboot',[],false);bootStop('reboot',a,w)});
cmd('fasthalt','/etc',function(a,raw,w){if(!isRoot())err('cp: /fastboot: Permission denied');else P.writeFile('/fastboot',[],false);bootStop('halt',a,w)});
cmd('shutdown','/etc',function(a,raw,w){ /* etc/shutdown.c: now (or +0) is all that is done here, without waiting; its broadcast words are unverified */
  if(!isRoot()){denied(w);return} /* -rwsr-x---, group operator */
  var A=a.slice(),r=false,k=false;
  while(A.length&&A[0].charAt(0)==='-'){var o=A.shift();if(/r/.test(o))r=true;if(/k/.test(o))k=true}
  if(!A.length){P.say(['Usage: shutdown [ -krhfn ] shutdowntime [ message ]']);P.status(1);return}
  var me='root@'+P.st.hostname+(P.st.domain?'.'+P.st.domain:'');
  P.say(['','\u0007\u0007\u0007*** FINAL System shutdown message from '+me+' ***','System going down IMMEDIATELY'].concat(A.length>1?[A.slice(1).join(' ')]:[],['']));
  if(k){P.say(['System shutdown time has arrived','but you\'ll have to do it yourself']);return}
  P.powerOff(['System shutdown time has arrived','syncing disks... done',r?'rebooting...':'halting']);
});
cmd('init','/etc',function(a,raw,w){if(!isRoot()){denied(w);return}}); /* -rwx------; root running it again starts nothing new here */
cmd('uucpd','/etc',function(a,raw,w){if(!isRoot()){denied(w);return}err('recvfrom: Socket operation on non-socket');P.status(1)});
cmd('getty','/etc',function(){
  P.say(['','','4.3 BSD UNIX ('+P.st.hostname+(P.st.domain?'.'+P.st.domain:'')+') (tty02)','']);
  P.ask('login: ',function(l){if(l===null||l===P.INT||!l){P.status(0);return}P.exec('login '+P.shQuote(l.trim()))});
});
cmd('vipw','/etc',function(){
  if(!isRoot()){err('vipw: /etc/ptmp: Permission denied');P.status(1);return}
  var back=P.keep();P.exec('vi /etc/passwd');
  P.queue(function(){back();P.exec('/etc/mkpasswd /etc/passwd')},true);
});
cmd('edquota','/etc',function(a,raw,w){
  var A=a.filter(function(x){return x.charAt(0)!=='-'});
  if(!A.length){err('Usage: '+w[0]+' [-p username] username ...');P.status(1);return}
  if(!isRoot()){err('edquota: permission denied');P.status(1);return}
  var t='/tmp/EdP.a'+(10000+Math.floor(Math.random()*80000));P.writeFile(t,[],false);
  var back=P.keep();P.exec('vi '+t);P.queue(function(){back();try{P.unlink(t)}catch(e){}},true);
});
/* the daemons of inetd, run from a terminal: their standard input is not the socket they expect */
['comsat','fingerd','rexecd','rlogind','rshd','telnetd'].forEach(function(n){
  cmd(n,'/etc',function(a,raw,w){err(w[0]+': '+(n==='comsat'?'getsockname':'getpeername')+': Socket operation on non-socket');P.status(1)});
});
/* dump and dump.4.1 (etc/dump): the default, level 9 of /dev/rrp1g to /dev/rmt8, which is not this machine's disk */
['dump','dump.4.1'].forEach(function(n){
  cmd(n,'/etc',function(a){
    var key=a[0]||'9u',lev=(/\d/.exec(key)||['9'])[0],A=a.slice(1),tape='/dev/rmt8',dev='/dev/rrp1g';
    if(/f/.test(key))tape=A.shift()||tape;if(A.length)dev=A[A.length-1];
    var d=P.now();
    err('  DUMP: Date of this level '+lev+' dump: '+P.ctime(d)+' '+d.getFullYear());
    err('  DUMP: Date of last level '+(n==='dump'?'0':lev)+' dump: the epoch');
    err('  DUMP: Dumping '+dev+' to '+tape);
    err('  DUMP: Cannot open '+dev);P.status(1);
  });
});
cmd('fsck','/etc',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'}),n=a.indexOf('-n')>=0,FS=F.length?F:['/dev/hp0a','/dev/rhp0g'];
  if(!isRoot()){FS.forEach(function(f){err('Can\'t open '+f)});P.status(8);return}
  var o=[];
  FS.forEach(function(f){
    var root=/hp0a$/.test(f),known=/hp0[ag]$/.test(f);
    if(!known){o.push('Can\'t stat '+f);return}
    o.push('** '+f+(n?' (NO WRITE)':''),'** Last Mounted on '+(root?'/':'/usr'));
    if(root)o.push('** Root file system');
    o.push('** Phase 1 - Check Blocks and Sizes','** Phase 2 - Check Pathnames','** Phase 3 - Check Connectivity','** Phase 4 - Check Reference Counts','** Phase 5 - Check Cyl groups',bootLine(root?'/dev/hp0a':'/dev/rhp0g'));
  });
  P.say(o);
});
function rootOnly(f){return function(a,raw,w){
  if(!isRoot()){var F=a.filter(function(x){return x.charAt(0)!=='-'});(F.length?F:['/dev/rhp0a','/dev/rhp0g']).forEach(function(d){err(w[0].replace(/.*\//,'')+': '+d+': Permission denied')});P.status(1);return}
  f(a,w);
}}
cmd('quot','/etc',rootOnly(function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'}),o=[];
  (F.length?F:['/dev/rhp0a','/dev/rhp0g']).forEach(function(d){
    o.push(d+(F.length?':':(/hp0a/.test(d)?' (/):':' (/usr):')));
    o.push.apply(o,/0a$/.test(d)?[' 4208\troot    ','   26\tuucp    ','    1\t'+P.profile.user]:['28102\troot    ',' 1188\tdaemon  ','  427\tuucp    ','   95\tnobody  ','    1\t'+P.profile.user]);
  });
  P.say(o);
}));
cmd('icheck','/etc',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  if(!F.length||!isRoot()){F.forEach(function(d){err(d+': cannot open')});return}
  P.say([F[0]+':','files    336 (r=212,d=10,b=53,c=60,sl=1)','used    4235 (i=5,ii=0,b=446,f=627)','free    3194 (b=398,f=10)','missing    0']);
});
cmd('dcheck','/etc',function(a){var F=a.filter(function(x){return x.charAt(0)!=='-'});if(isRoot())P.say(F.map(function(d){return d+':'}))});
cmd('ncheck','/etc',function(a){var F=a.filter(function(x){return x.charAt(0)!=='-'});if(isRoot())F.forEach(function(d){P.say([d+':','3\t/lost+found/.','1856\t/usr/.','1857\t/lib/.','1858\t/a/.','1859\t/tmp/.','1860\t/etc/.','1861\t/mnt/.','1862\t/bin/.','1863\t/dev/.','1864\t/sys/.'])})});
cmd('dumpfs','/etc',function(a){
  if(!a.length){err('usage: dumpfs fs ...');P.status(1);return}
  if(!isRoot()){err(a[0]+': Permission denied');P.status(1);return}
  var d=P.now();
  P.say(['magic\t11954\ttime\t'+P.ctime(d)+' '+d.getFullYear(),'sblkno\t16\tcblkno\t24\tiblkno\t32\tdblkno\t264','sbsize\t2048\tcgsize\t2048\tcgoffset 32\tcgmask\t0xfffffff0','ncg\t2\tsize\t7942\tblocks\t7429','bsize\t8192\tshift\t13\tmask\t0xffffe000','fsize\t1024\tshift\t10\tmask\t0xfffffc00','frag\t8\tshift\t3\tfsbtodb\t1','minfree\t10%\tmaxbpg\t256\toptim\ttime','maxcontig 1\trotdelay 4ms\trps\t60','csaddr\t264\tcssize\t1024\tshift\t9\tmask\t0xfffffe00','ntrak\t14\tnsect\t51\tspc\t714\tncyl\t23','cpg\t16\tbpg\t714\tfpg\t5712\tipg\t1856']);
});
cmd('ac','/etc',function(a){
  var p=a.indexOf('-p')>=0,o=[];
  if(p)o.push('\troot\t375.52');
  P.say(o.concat(['\ttotal\t375.52']));
});
cmd('sa','/etc',function(a){
  if(a.some(function(x){return /^-.*[^abcdfijkmnrstuv]/.test(x)})){err('Invalid option '+a[0].replace(/^-[abcdfijkmnrstuv]*/,'').charAt(0));P.status(1);return}
  P.say(['     363      22.19re       0.02cp         2avio        52k','       7       0.01re       0.01cp         1avio        38k   pstat','       2       0.01re       0.01cp        11avio        87k   quot','      18       0.32re       0.00cp         6avio        28k   sh','       3       0.00re       0.00cp         1avio        55k   ac','       6       0.00re       0.00cp         4avio       102k   sed','      19       0.00re       0.00cp         1avio        45k   ls','      11       0.00re       0.00cp         2avio        61k   ***other','       8       0.00re       0.00cp         1avio        25k   chown','       5       0.00re       0.00cp         4avio        67k   ps','      11       0.00re       0.00cp         2avio         0k   date','       5       0.00re       0.00cp         8avio         0k   lpd*','       4       0.00re       0.00cp         9avio         0k   atrun','      13       0.00re       0.00cp         3avio         0k   rm','       5       0.00re       0.00cp         2avio         0k   inetd','       7       0.00re       0.00cp         0avio         0k   hostname','       9       0.00re       0.00cp         2avio         0k   mkdir','       7       0.00re       0.00cp         0avio         0k   chmod','       7       0.00re       0.00cp         0avio         0k   stty','       8       0.00re       0.00cp         1avio         0k   cat','       7       0.00re       0.00cp         1avio         0k   rmdir','       4       0.00re       0.00cp         0avio         0k   cp','       2      21.00re       0.00cp         5avio         0k   sendmail*','      16       0.00re       0.00cp         0avio         0k   csh*']);
});
cmd('pstat','/etc',function(a){
  var f=(a.join('')).replace(/-/g,'');
  if(!f||/[^aixptfsuTk]/.test(f)){err('pstat: one or more of -[aixptfsu] is required');P.status(1);return}
  var o=[];
  if(/s/.test(f))o.push('1910k used (822k text), 31274k free, 494k wasted, 0k missing','avail: 60*512k 1*256k 1*128k 1*64k 1*32k 2*16k 42*1k');
  if(/T/.test(f))o.push(' 54/204 files',' 70/140 inodes',' 21/ 84 processes',' 11/ 44 texts active,  44 used',' 19/331 00k swap');
  if(/i/.test(f))o.push('70/140 active inodes','   LOC      FLAGS    CNT DEVICE  RDC WRC  INO  MODE  NLK UID   SIZE/DEV','80072200             22   0,  0   0   0     2  41ed  11   0       512');
  if(/p/.test(f))o.push('22/84 processes','   LOC    S    F POIP PRI      SIG  UID SLP TIM  CPU  NI   PGRP    PID   PPID    ADDR   RSS SRSS SIZE    WCHAN    LINK   TEXTP','80079560  1    3    0   0        0    0   0  23    0   0      0      0      0      387    0    0     0   58efa       0       0');
  if(/f/.test(f))o.push('56/204 open files','   LOC   TYPE    FLG     CNT  MSG    DATA    OFFSET','80078240 socket   W        2    0  801cc90c  0');
  if(/t/.test(f))o.push('1 cons',' # RAW CAN OUT     MODE     ADDR DEL COL     STATE  PGRP DISC',' 0   0   0   0 14054cd8        0   0   0  O C    H   112 ntty');
  P.say(o);
});
cmd('htable','/etc',function(){
  stdinStream(function(s){P.say(['Warning, no localhosts file.','Warning, no localgateways file.','Warning, no localnetworks file.']);err('"(stdin)", line 1: syntax error');P.status(1)});
});
cmd('diskpart','/etc',function(a){
  var A=a.filter(function(x){return x.charAt(0)!=='-'});
  if(!A.length){err('usage: disktab [ -p ] [ -d ] disk-type');P.status(1);return}
  if(A[0]!=='ra81'&&A[0]!=='eagle'){err(A[0]+': unknown disk type');P.status(1);return}
  var e=A[0]==='eagle',T=e?[[15884,0,18],[66880,19,93],[822960,0,842],[15884,377,395],[307200,396,745],[109536,746,842],[432768,377,842],[291346,94,376]]:[[15884,0,22],[66880,23,116],[891072,0,1247],[15884,526,548],[307200,549,979],[191352,980,1247],[515508,526,1247],[291346,117,525]];
  var spc=e?960:714;
  if(a.indexOf('-p')>=0){P.say(['}, '+A[0]+'_sizes[8] = {'].concat(T.map(function(p,i){var st=p[1]*spc;return '\t'+p[0]+',\t'+st+','+(String(st).length<7?'\t\t':'\t')+'/* '+'ABCDEFGH'.charAt(i)+'=sectors '+st+' thru '+(st+p[0]-1)+' */'})));return} /* as C, for the driver's table */
  var o=[A[0]+': #sectors/track='+(e?48:51)+', #tracks/cylinder='+(e?20:14)+' #cylinders='+(e?842:1248),'','    Partition      Size    Range'];
  T.forEach(function(p,i){o.push('        '+'abcdefgh'.charAt(i)+'    '+String(p[0]).padStart(10)+String(p[1]).padStart(5)+' - '+p[2])});
  P.say(o);
});
cmd('config','/etc',function(a){
  var A=a.filter(function(x){return x.charAt(0)!=='-'});
  if(!A.length){err('usage: config [ -p ] sysname');P.status(1);return}
  if(!readable(A[0])){err(A[0]+': No such file or directory');P.status(1)}
});
cmd('repquota','/etc',function(a){
  if(!a.length){err('Usage:');err('\trepquota [-v] -a');err('\trepquota [-v] filesys ...');P.status(1);return}
  if(!isRoot()){err('repquota: permission denied');P.status(1);return}
  a.filter(function(x){return x.charAt(0)!=='-'}).forEach(function(f){err(f.replace(/\/$/,'')+'//quotas: No such file or directory')});
});
/* lpc: usr.lib/lpr (lpc.c, cmds.c, cmdtab.c); the one printer, lp, whose daemon has nothing to do */
var LPCC=[['abort','terminate a spooling daemon immediately and disable printing',1],['clean','remove cruft files from a queue',1],['enable','turn a spooling queue on',1],['exit','exit lpc'],['disable','turn a spooling queue off',1],['down','do a \'stop\' followed by \'disable\' and put a message in status',1],['help','get help on commands'],['quit','exit lpc'],['restart','kill (if possible) and restart a spooling daemon'],['start','enable printing and start a spooling daemon',1],['status','show status of daemon and queue'],['stop','stop a spooling daemon after current job completes and disable printing',1],['topq','put job at top of printer queue',1],['up','enable everything and restart spooling daemon',1],['?','get help on commands']];
cmd('lpc','/etc',function(a){
  function run(c,w,then){
    var n=c[0];
    if(n==='?'||n==='help'){
      var o=[];
      if(w.length===1){o.push('Commands may be abbreviated.  Commands are:','');var rows=Math.ceil(LPCC.length/10);for(var r=0;r<rows;r++){var l='';for(var k=0;k<10;k++){var e=LPCC[k*rows+r];if(!e)break;l+=e[0];if(k*rows+r+rows>=LPCC.length)break;l+='\t'}o.push(l)}}
      else w.slice(1).forEach(function(x){var h=getcmd(LPCC,x);o.push(h===-1?'?Ambiguous help command '+x:!h?'?Invalid help command '+x:(h[0]+'          ').slice(0,Math.max(10,h[0].length))+'\t'+h[1])});
      P.say(o);then();return;
    }
    if(n==='quit'||n==='exit'){P.status(0);return}
    if(c[2]&&!isRoot()){P.say(['?Privileged command']);then();return}
    if(n==='status'){P.say(['lp:','\tqueuing is enabled','\tprinting is enabled','\tno entries','\tno daemon present']);then();return}
    if(w.length<2){P.say(['Usage: '+n+' {all | printer ...}']);then();return}
    w.slice(1).forEach(function(p){if(p!=='all'&&p!=='lp'){P.say(['unknown printer '+p]);return}P.say(['lp:'])});
    then();
  }
  if(a.length){var c=getcmd(LPCC,a[0]);if(!c||c===-1){P.say([c?'?Ambiguous command':'?Invalid command']);P.status(1);return}run(c,a,function(){});return}
  interp({prompt:function(){return 'lpc> '},T:LPCC,run:run,eof:function(){P.status(0)}}); /* the prompt only to a terminal */
});
/* timedc: etc/timed (timedc.c, cmdtab.c); no time daemon answers on this machine */
var TIMC=[['clockdiff','measures clock differences between machines'],['election','causes election timers to expire',1],['help','gets help on commands'],['msite','finds location of master'],['quit','exits timedc'],['trace','turns tracing on or off',1],['?','gets help on commands']];
cmd('timedc','/etc',function(a){
  function run(c,w,then){
    var n=c[0];
    if(n==='?'||n==='help'){var o=[];if(w.length===1){o.push('Commands may be abbreviated.  Commands are:','');o.push('clockdiff\thelp\t\tquit\t\t?','election\tmsite\t\ttrace')}else w.slice(1).forEach(function(x){var h=getcmd(TIMC,x);o.push(h===-1?'?Ambiguous help command '+x:!h?'?Invalid help command '+x:(h[0]+'          ').slice(0,Math.max(10,h[0].length))+'\t'+h[1])});P.say(o);then();return}
    if(n==='quit'){P.status(0);return}
    if(c[2]&&!isRoot()){P.say(['?Privileged command']);then();return}
    if(n==='trace'){if(w.length!==2||w[1]!=='on'&&w[1]!=='off'){P.say(['Usage: tracing { on | off }']);then();return}P.say(['communication error']);then();return}
    if(n==='msite'||n==='election'||n==='clockdiff'){P.say(['communication error']);then();return}
    then();
  }
  interp({prompt:function(){return 'timedc> '},T:TIMC,run:run,eof:function(){P.status(0)}});
});

/* tcopy: ucb/tcopy.c copies a tape; the one here has none */
cmd('tcopy','/usr/ucb',function(a){if(!a.length||a.length>2){err('Usage: tcopy src [dest]');P.status(1);return}err('Can\'t open '+a[0]);P.status(1)});
/* error: ucb/error, which sorts compiler messages into the files they are about: here it finds none */
cmd('error','/usr/ucb',function(a){
  var F=a.filter(function(x){return x.charAt(0)!=='-'});
  function none(){P.say(['No errors.','You didn\'t touch any files.'])}
  if(F.length){if(!readable(F[0])){err('error: '+F[0]+': '+cannot(F[0])+' for reading errors.');P.status(1);return}none();return}
  stdinStream(none);
});

/* arp: etc/arp.c. -a lists the table, empty with no network up; a host is looked up, and has no entry */
cmd('arp','/etc',function(a){
  if(!a.length){['Usage: arp hostname','       arp -a [/vmunix] [/dev/kmem]','       arp -d hostname','       arp -s hostname ether_addr [temp] [pub]','       arp -f filename'].forEach(err);P.status(1);return}
  if(a[0]==='-a')return;
  var h=a[0].charAt(0)==='-'?a[1]:a[0];
  if(!h||!known(h)){err('arp: '+h+': unknown host');P.status(1);return}
  P.say([h+' (127.0.0.1) -- no entry']);
});
/* route: etc/route.c. add or delete net or host, through a gateway; this machine reaches no network */
cmd('route','/etc',function(a){
  var A=a.filter(function(x){return x!=='-n'&&x!=='-f'});
  if(!A.length){if(a.indexOf('-f')<0){err('usage: route [ -n ] [ -f ] [ cmd [ net | host ] args ]');P.status(1)}return}
  var c=A[0];if(c!=='add'&&c!=='delete'&&c!=='change'){err('usage: route [ -n ] [ -f ] [ cmd [ net | host ] args ]');P.status(1);return}
  var B=A.slice(1),kind=null;if(B[0]==='net'||B[0]==='host')kind=B.shift();
  if(B.length<3||!known(B[0])&&!/^\d/.test(B[0])){P.say(['usage: '+c+' destination gateway metric','(metric of 0 if gateway is this host)']);P.status(1);return}
  if(!isRoot()){P.say([c+' '+(kind||(/\.0$/.test(B[0])?'net':'host'))+' '+B[0]+': gateway '+B[1]+': Not owner']);P.status(1);return}
  P.say([c+' '+(kind||(/\.0$/.test(B[0])?'net':'host'))+' '+B[0]+': gateway '+B[1]+': Network is unreachable']);P.status(1);
});
/* savecore: etc/savecore.c, which finds no dump (as at boot) and says nothing */
cmd('savecore','/etc',function(a){if(!a.filter(function(x){return x.charAt(0)!=='-'}).length){err('usage: savecore [-v] dirname [ system ]');P.status(1)}});
/* restore and rrestore: etc/restore. The key letter, then the tape (/dev/rmt8), which is not on line */
['restore','rrestore'].forEach(function(n){
  cmd(n,'/etc',function(a){
    if(!a.length||!/[txirR]/.test(a[0])){['Usage:','\trestore tfhsvy [file file ...]','\trestore xfhmsvy [file file ...]','\trestore ifhmsvy','\trestore rfsvy','\trestore Rfsvy'].forEach(err);P.status(1);return}
    var f=/f/.test(a[0])&&a[1]?a[1]:'/dev/rmt8';
    if(n==='rrestore'&&f.indexOf(':')<0){err('need keyletter ``f\'\' and device ``host:tape\'\'');P.status(1);return}
    if(f.indexOf(':')>=0){var h=f.split(':')[0];err(known(h)?h+': Connection refused':h+': unknown host');P.status(1);return}
    err(P.named(f)?f+': I/O error':f+': No such file or directory');P.status(1);
  });
});

})(window.Phosphor);
