/* PHOSPHOR-9 terminal: machine "linux", perl 5.40.1 as Debian 13 has it: the language as far as a visitor's programs go.
   The program is read into a tree, the tree is turned into JavaScript generators that run in slices (so that a loop
   that never ends can still be stopped with ^C, as SIGINT stops the real one), and the slices run in turn with the
   terminal's other work. Scalars, arrays, hashes and references, regular expressions (m//, s///, tr///, split),
   sprintf with C's rounding, file handles on this machine's files and the terminal, subroutines, packages and
   objects, eval and die, and the messages perl gives, compared with the real perl on trixie.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';

/* ================= values ================= */
function Box(v){this.v=v}
function ABox(a,i){this.a=a;this.i=i}
Object.defineProperty(ABox.prototype,'v',{get:function(){return this.a[this.i]},set:function(x){var a=this.a;while(a.length<this.i)a.push(undefined);a[this.i]=x}});
function HBox(h,k){this.h=h;this.k=k}
Object.defineProperty(HBox.prototype,'v',{get:function(){return this.h.get(this.k)},set:function(x){this.h.set(this.k,x)}});
function Ref(t,v){this.t=t;this.v=v}
function Dual(n,s){this.n=n;this.s=s}
function Die(v){this.v=v}
function Exit(c){this.c=c}
function Glob(name,full){this.name=name;this.full=full}
function FH(name){this.name=name;this.data='';this.pos=0;this.ln=0;this.isOpen=false;this.mode='';this.path=null;this.buf='';this.kb=false;this.eof=false;this.std=null}
var IDS=0x55d4c7a1e2a0;
function addr(o){if(!o.__id)Object.defineProperty(o,'__id',{value:(IDS+=24),writable:true});return o.__id}
function refType(r){return r.t==='SCALAR'&&r.v.v instanceof Ref?'REF':r.t}
function refStr(r){var p=r.v.__pkg;if(p==='Regexp'&&r.v.qr)return r.v.v;return (p?p+'=':'')+refType(r)+'(0x'+addr(r.v).toString(16)+')'}

var B53=9007199254740992,LIM=1e15;
function norm(b){if(b>-1000000000000000n&&b<1000000000000000n)return Number(b);if(b>=-9223372036854775808n&&b<=18446744073709551615n)return b;return Number(b)}
function isIV(x){return typeof x==='bigint'||Number.isInteger(x)&&Math.abs(x)<LIM}
function gfmt(n,p){ /* C's %.<p>g */
  if(n===0)return '0';
  var m=/^(-?)(\d)(?:\.(\d*))?e([+-]\d+)$/.exec(n.toExponential(p-1)),d=m[2]+(m[3]||''),e=+m[4],r;
  if(e<-4||e>=p){r=d.charAt(0)+(d.length>1?'.'+d.slice(1):'');if(r.indexOf('.')>=0)r=r.replace(/0+$/,'').replace(/\.$/,'');return m[1]+r+'e'+(e<0?'-':'+')+(Math.abs(e)<10?'0':'')+Math.abs(e)}
  r=e>=0?d.slice(0,e+1)+'.'+d.slice(e+1):'0.'+'0'.repeat(-e-1)+d;
  return m[1]+r.replace(/0+$/,'').replace(/\.$/,'');
}
function fmtNum(n){
  if(typeof n==='bigint')return n.toString();
  if(n!==n)return 'NaN';if(n===Infinity)return 'Inf';if(n===-Infinity)return '-Inf';
  if(n===0)return '0';
  if(Number.isInteger(n)&&Math.abs(n)<LIM)return String(n);
  return gfmt(n,15);
}
var NUMRE=/^\s*([+-]?)(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|inf(?:inity)?|nan)/i;
function strNum(s){ /* [the number, whether all of s was one] */
  var m=NUMRE.exec(s);
  if(!m)return [0,false];
  var t=m[2],v,ok=/^\s*$/.test(s.slice(m[0].length));
  if(/^inf/i.test(t))v=Infinity;else if(/^nan/i.test(t))v=NaN;
  else if(/^\d+$/.test(t)&&t.length>15){v=BigInt(t);if(m[1]==='-')v=-v;return [norm(v),ok]}
  else v=parseFloat(t);
  if(m[1]==='-')v=-v;
  return [v,ok];
}
function str(v){
  switch(typeof v){case 'string':return v;case 'number':return fmtNum(v);case 'undefined':return '';case 'bigint':return v.toString();case 'boolean':return v?'1':''}
  if(v instanceof Ref)return refStr(v);
  if(v instanceof Dual)return v.s;
  if(v instanceof FH)return 'GLOB(0x'+addr(v).toString(16)+')';
  if(v instanceof Glob)return '*'+v.full;
  return String(v);
}
function num(v){
  switch(typeof v){case 'number':return v;case 'string':return strNum(v)[0];case 'undefined':return 0;case 'bigint':return v;case 'boolean':return v?1:0}
  if(v instanceof Ref)return addr(v.v);
  if(v instanceof Dual)return v.n;
  if(v instanceof FH)return addr(v);
  return 0;
}
function nv(v){var n=num(v);return typeof n==='bigint'?Number(n):n} /* as a double */
function bool(v){
  switch(typeof v){case 'string':return v!==''&&v!=='0';case 'number':return v!==0;case 'undefined':return false;case 'bigint':return v!==0n;case 'boolean':return v}
  if(v instanceof Dual)return v.n!==0||v.s!==''&&v.s!=='0';
  return true;
}
function toInt(v){var n=num(v);if(typeof n==='bigint')return Number(n);return n<0?Math.ceil(n):Math.floor(n)}

/* arithmetic: integers stay exact as perl's 64-bit IV does, beyond 2**53 as BigInt; anything else is a double (NV) */
function add(a,b){
  if(typeof a==='number'&&typeof b==='number'){var r=a+b;if(Math.abs(r)<LIM||!(isIV(a)&&isIV(b)))return r;return norm(BigInt(a)+BigInt(b))}
  if(isIV(a)&&isIV(b))return norm(BigInt(a)+BigInt(b));return Number(a)+Number(b);
}
function sub(a,b){
  if(typeof a==='number'&&typeof b==='number'){var r=a-b;if(Math.abs(r)<LIM||!(isIV(a)&&isIV(b)))return r;return norm(BigInt(a)-BigInt(b))}
  if(isIV(a)&&isIV(b))return norm(BigInt(a)-BigInt(b));return Number(a)-Number(b);
}
function mul(a,b){
  if(typeof a==='number'&&typeof b==='number'){var r=a*b;if(Math.abs(r)<LIM||!(isIV(a)&&isIV(b)))return r;return norm(BigInt(a)*BigInt(b))}
  if(isIV(a)&&isIV(b))return norm(BigInt(a)*BigInt(b));return Number(a)*Number(b);
}
function div(a,b){
  if(Number(b)===0)die('Illegal division by zero');
  if(isIV(a)&&isIV(b)){var x=BigInt(a),y=BigInt(b);if(x%y===0n)return norm(x/y)}
  return Number(a)/Number(b);
}
function bigInt(x){if(typeof x==='bigint')return x;if(!isFinite(x))return 0n;return BigInt(Math.trunc(x))}
function mod(a,b){
  if(typeof a==='number'&&typeof b==='number'&&Math.abs(a)<B53&&Math.abs(b)<B53){
    var x=Math.trunc(a),y=Math.trunc(b);if(y===0)die('Illegal modulus zero');var r=x%y;if(r!==0&&(r<0)!==(y<0))r+=y;return r===0?0:r;
  }
  var X=bigInt(a),Y=bigInt(b);if(Y===0n)die('Illegal modulus zero');var R2=X%Y;if(R2!==0n&&(R2<0n)!==(Y<0n))R2+=Y;return norm(R2);
}
function pow(a,b){
  if(isIV(a)&&isIV(b)&&b>=0&&b<=64){var r=BigInt(a)**BigInt(b);if(r>-9007199254740992n&&r<9007199254740992n)return norm(r)}
  return Math.pow(Number(a),Number(b));
}
var M64=(1n<<64n)-1n;
function u64(v){var n=num(v);var b=typeof n==='bigint'?n:bigInt(n);return b<0n?(b&M64):b>M64?M64:b}
function bitop(op,a,b){var x=u64(a),y=op==='~'?0n:u64(b),r;
  switch(op){case '&':r=x&y;break;case '|':r=x|y;break;case '^':r=x^y;break;case '~':r=(~x)&M64;break;case '<<':r=y>=64n?0n:(x<<y)&M64;break;case '>>':r=y>=64n?0n:x>>y;break}
  return norm(r);
}
function strInc(s){
  var c=s.split(''),i=c.length-1;
  for(;i>=0;i--){var ch=c[i];
    if(ch==='z'){c[i]='a';continue}if(ch==='Z'){c[i]='A';continue}if(ch==='9'){c[i]='0';continue}
    c[i]=String.fromCharCode(ch.charCodeAt(0)+1);return c.join('');
  }
  var f=s.charAt(0);return (f>='0'&&f<='9'?'1':f>='a'&&f<='z'?'a':'A')+c.join('');
}
function looksNum(s){return typeof s!=='string'||/^\s*[+-]?(\d+\.?\d*([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?|inf(inity)?|nan)\s*$/i.test(s)}

/* ================= exact decimal output, as C's printf rounds ================= */
function exactDec(x){ /* x >= 0, finite: [integer digits, fraction digits] exactly */
  var dv=new DataView(new ArrayBuffer(8));dv.setFloat64(0,x);
  var hi=dv.getUint32(0),lo=dv.getUint32(4),e=(hi>>>20)&0x7ff,m=(BigInt(hi&0xfffff)<<32n)|BigInt(lo);
  if(e===0)e=1;else m|=1n<<52n;e-=1075;
  if(e>=0)return [(m<<BigInt(e)).toString(),''];
  var k=-e,d=(m*5n**BigInt(k)).toString();
  if(d.length<=k)d='0'.repeat(k-d.length+1)+d;
  return [d.slice(0,d.length-k),d.slice(d.length-k).replace(/0+$/,'')];
}
function incDigits(s){var a=s.split(''),i=a.length-1;while(i>=0){if(a[i]==='9'){a[i]='0';i--}else{a[i]=String.fromCharCode(a[i].charCodeAt(0)+1);return a.join('')}}return '1'+a.join('')}
function roundAt(digits,keep){ /* the first keep digits, rounded half to even on the exact rest */
  if(digits.length<=keep)return digits.padEnd(keep,'0');
  var k=digits.slice(0,keep),r=digits.slice(keep),c=r.charAt(0);
  var up=c>'5'||c==='5'&&(/[1-9]/.test(r.slice(1))||keep>0&&(+k.charAt(keep-1))%2===1);
  return up?incDigits(k||'0'):k;
}
function fixed(x,prec){ /* %.<prec>f of x >= 0 */
  var d=exactDec(x),I=d[0],F=d[1],all=roundAt(I+F,I.length+prec);
  var ip=all.slice(0,all.length-prec),fr=all.slice(all.length-prec);
  ip=ip.replace(/^0+(?=\d)/,'')||'0';
  return prec?ip+'.'+fr:ip;
}
function expo(x,prec){ /* [mantissa digits (prec+1 of them), exponent] of x > 0 */
  var d=exactDec(x),I=d[0].replace(/^0+/,''),F=d[1],digs,e;
  if(I.length){digs=I+F;e=I.length-1}else{var z=F.match(/^0*/)[0].length;digs=F.slice(z);e=-z-1}
  var r=roundAt(digs,prec+1);
  if(r.length>prec+1){r=r.slice(0,prec+1);e++}
  return [r,e];
}
function fmtE(x,prec,upper,alt){var q=expo(x,prec),m=q[0].charAt(0)+(prec||alt?'.':'')+q[0].slice(1),e=q[1];return m+(upper?'E':'e')+(e<0?'-':'+')+(Math.abs(e)<10?'0':'')+Math.abs(e)}
function fmtG(x,prec,upper,alt){
  if(prec===0)prec=1;
  if(x===0){var z='0';if(alt)z+='.'+'0'.repeat(prec-1);return z}
  var e=expo(x,prec-1)[1],s;
  if(e<-4||e>=prec){s=fmtE(x,prec-1,upper,alt);if(!alt)s=s.replace(/\.?0+(?=[eE])/,'')}
  else{s=fixed(x,prec-1-e);if(!alt&&s.indexOf('.')>=0)s=s.replace(/0+$/,'').replace(/\.$/,'')}
  return s;
}
function sprintf(R,fmt,args){
  var ai=0,out='',i=0;
  function next(){return args[ai++]}
  while(i<fmt.length){
    var p=fmt.indexOf('%',i);
    if(p<0){out+=fmt.slice(i);break}
    out+=fmt.slice(i,p);
    var m=/^%(?:(\d+)\$)?([-+ 0#]*)(v)?(\*(?:\d+\$)?|\d+)?(?:\.(\*(?:\d+\$)?|\d*))?(hh|h|ll|l|q|L|V|z|t|j)?([%csduoxXbBeEfFgGi])/.exec(fmt.slice(p));
    if(!m){var bad=/^%[-+ 0#]*\d*(?:\.\d*)?[\s\S]?/.exec(fmt.slice(p))[0];if(R.W)R.warn('Invalid conversion in '+(R.pfn||'sprintf')+': "'+bad+'"');out+=bad;i=p+bad.length;continue}
    i=p+m[0].length;
    var flags=m[2],c=m[7],w=m[4],pr=m[5],arg;
    if(c==='%'){out+='%';continue}
    if(w&&w.charAt(0)==='*'){w=toInt(next());if(w<0){flags+='-';w=-w}}else w=w?+w:0;
    if(pr!==undefined){if(pr.charAt(0)==='*'){pr=toInt(next());if(pr<0)pr=undefined}else pr=+pr||0}
    var missing=false;
    if(m[1])arg=args[+m[1]-1];else{missing=ai>=args.length;arg=next()}
    if(missing){if(R.W)R.warn('Missing argument in '+(R.pfn||'sprintf'))}
    else if(arg===undefined)R.uninit('',R.pfn||'sprintf');
    var s,sign='',left=flags.indexOf('-')>=0,zero=flags.indexOf('0')>=0&&!left,alt=flags.indexOf('#')>=0;
    if(m[3]){s=str(arg).split('').map(function(ch){return String(ch.charCodeAt(0))}).join('.');zero=false}
    else if(c==='c'){s=String.fromCodePoint(Math.max(0,toInt(arg)));zero=false}
    else if(c==='s'){s=str(arg);if(pr!==undefined)s=s.slice(0,pr);zero=false}
    else if(c==='d'||c==='i'||c==='u'){
      var n=num(arg);if(typeof n!=='bigint'){if(n!==n||!isFinite(n)){s=n!==n?'NaN':n>0?'Inf':'-Inf';if(n===Infinity&&flags.indexOf('+')>=0)s='+Inf';zero=false;n=null}else n=bigInt(n)}
      if(n!==null){if(c==='u'&&n<0n)n=n&M64;if(n<0n){sign='-';n=-n}else if(flags.indexOf('+')>=0&&c!=='u')sign='+';else if(flags.indexOf(' ')>=0&&c!=='u')sign=' ';
        s=n.toString();if(pr!==undefined){zero=false;if(pr===0&&n===0n)s='';else s=s.padStart(pr,'0')}}
    }
    else if('oxXbB'.indexOf(c)>=0){
      var u=u64(arg),base=c==='o'?8:c==='b'||c==='B'?2:16;s=u.toString(base);if(c==='X')s=s.toUpperCase();
      if(pr!==undefined){zero=false;if(pr===0&&u===0n)s='';else s=s.padStart(pr,'0')}
      if(alt&&u!==0n){if(c==='o'){if(s.charAt(0)!=='0')s='0'+s}else sign=c==='x'?'0x':c==='X'?'0X':c==='b'?'0b':'0B'}
    }
    else{ /* e f g */
      var x=nv(arg);if(pr===undefined)pr=6;
      if(x<0||x===0&&1/x<0){sign='-';x=-x}else if(flags.indexOf('+')>=0)sign='+';else if(flags.indexOf(' ')>=0)sign=' ';
      if(x!==x||x===Infinity){s=x!==x?'NaN':'Inf';zero=false}
      else if(c==='f'||c==='F'){s=fixed(x,pr);if(alt&&pr===0)s+='.'}
      else if(c==='e'||c==='E')s=x===0?'0'+(pr||alt?'.'+'0'.repeat(pr):'')+(c==='E'?'E+00':'e+00'):fmtE(x,pr,c==='E',alt);
      else s=fmtG(x,pr,c==='G',alt);
    }
    var body=sign+s;
    if(body.length<w){if(left)body=body.padEnd(w);else if(zero)body=sign+s.padStart(w-sign.length,'0');else body=body.padStart(w)}
    out+=body;
  }
  return out;
}

/* ================= regular expressions: perl's syntax as JavaScript's ================= */
var POSIXCLS={alpha:'a-zA-Z',digit:'0-9',alnum:'a-zA-Z0-9',upper:'A-Z',lower:'a-z',space:'\\s',blank:' \\t',punct:'!-\\/:-@\\[-`{-~',xdigit:'0-9A-Fa-f',word:'\\w',cntrl:'\\x00-\\x1f\\x7f',print:'\\x20-\\x7e',graph:'\\x21-\\x7e'};
var RECACHE=new Map();
var UPROP=new Map(),UALIAS={alpha:'\\p{Alphabetic}',alphabetic:'\\p{Alphabetic}',upper:'\\p{Uppercase}',uppercase:'\\p{Uppercase}',lower:'\\p{Lowercase}',lowercase:'\\p{Lowercase}',
  digit:'\\p{Nd}',space:'\\p{White_Space}',spaceperl:'\\p{White_Space}',whitespace:'\\p{White_Space}',blank:'[\\p{Zs}\\t]',horizspace:'[\\p{Zs}\\t]',vertspace:'[\\n\\v\\f\\r\\x85\\u2028\\u2029]',
  word:'[\\p{Alphabetic}\\p{M}\\p{Nd}\\p{Pc}\\p{Join_Control}]',alnum:'[\\p{Alphabetic}\\p{Nd}]',punct:'[\\p{P}$+<=>^`|~]',cntrl:'\\p{Cc}',xdigit:'\\p{Hex_Digit}',hexdigit:'\\p{Hex_Digit}',
  graph:'[^\\p{White_Space}\\p{C}]',print:'[^\\p{C}\\p{Zl}\\p{Zp}]',ascii:'[\\0-\\x7f]',any:'[\\s\\S]',all:'[\\s\\S]',assigned:'\\P{Cn}','l&':'\\p{LC}','l_':'\\p{LC}',
  posixalpha:'[A-Za-z]',posixupper:'[A-Z]',posixlower:'[a-z]',posixdigit:'[0-9]',posixalnum:'[A-Za-z0-9]',posixword:'[A-Za-z0-9_]',posixspace:'[\\t\\n\\v\\f\\r ]',posixblank:'[\\t ]',
  posixpunct:'[!-\\/:-@\\[-`{-~]',posixcntrl:'[\\0-\\x1f\\x7f]',posixxdigit:'[0-9A-Fa-f]',posixgraph:'[!-~]',posixprint:'[ -~]'};
function uprop(name,neg){ /* \p{name}: the characters it stands for, as a class's ranges (perl's loose names: case, spaces, - and _ do not count; Is is optional), or null */
  var key=(neg?'^':'')+name;if(UPROP.has(key))return UPROP.get(key);
  function js(e){try{return new RegExp('^'+e+'$','u')}catch(x){return null}}
  function title(w){return w.split(/[\s_-]+/).filter(Boolean).map(function(x){return x.charAt(0).toUpperCase()+x.slice(1).toLowerCase()}).join('_')}
  function find(nm){
    var l=nm.toLowerCase().replace(/[\s_-]/g,''),q;
    if(/^xposix/.test(l))l=l.slice(6);
    if(P.has(UALIAS,l))return js(UALIAS[l]);
    var kv=/^\s*([^=:]+?)\s*[=:]\s*(.+?)\s*$/.exec(nm);
    if(kv){var k=kv[1].toLowerCase().replace(/[\s_-]/g,''),v=kv[2];
      if(/^(script|sc|scx|scriptextensions)$/.test(k))return js('\\p{Script='+v+'}')||js('\\p{Script='+title(v)+'}');
      if(/^(gc|generalcategory|category)$/.test(k))return js('\\p{'+v+'}')||js('\\p{'+(v.length<=2?v.charAt(0).toUpperCase()+v.slice(1).toLowerCase():title(v))+'}');
      return null}
    var C=[nm.trim(),nm.length<=2?nm.charAt(0).toUpperCase()+nm.slice(1).toLowerCase():null,title(nm)];
    for(var c=0;c<C.length;c++)if(C[c]&&/^\w+$/.test(C[c])&&((q=js('\\p{'+C[c]+'}'))||(q=js('\\p{Script='+C[c]+'}'))))return q;
    return null;
  }
  var re=find(name)||(/^\s*(is|in)/i.test(name)?find(name.replace(/^\s*(is|in)/i,'')):null),o=null;
  if(re){o='';for(var c=0,a=-1;c<=0x10000;c++){var hit=c<0x10000&&re.test(String.fromCharCode(c))!==!!neg;if(hit&&a<0)a=c;if(!hit&&a>=0){o+='\\u'+a.toString(16).padStart(4,'0')+(c-1>a?'-\\u'+(c-1).toString(16).padStart(4,'0'):'');a=-1}}}
  UPROP.set(key,o);return o;
}
function xlateRe(src,fl,safe){ /* safe: $ and \Z as "before a newline or at the end", the same on a string with no newline before its last character; 'end': as the end alone */
  var o='',i=0,n=src.length,x=fl.indexOf('x')>=0,ms=fl.indexOf('m')>=0,ss=fl.indexOf('s')>=0,extra='';
  while(i<n){
    var c=src.charAt(i);
    if(c==='\\'){
      var d=src.charAt(i+1);i+=2;
      if(d==='A')o+='(?<![\\s\\S])';else if(d==='z')o+='(?![\\s\\S])';else if(d==='Z')o+=safe==='end'?'(?![\\s\\S])':safe?'(?![^\\n])':'(?=\\n?(?![\\s\\S]))';
      else if(d==='p'||d==='P'){var pn=src.charAt(i)==='{'?src.slice(i+1,src.indexOf('}',i)>=0?src.indexOf('}',i):n):src.charAt(i),pe=src.charAt(i)==='{'?i+pn.length+2:i+1,pb=uprop(pn,d==='P');
        if(pb===null)die("Can't find Unicode property definition \""+pn+'" in regex; marked by <-- HERE in m/'+src.slice(0,pe)+' <-- HERE '+src.slice(pe)+'/');
        o+='['+pb+']';i=pe}
      else if(d==='h')o+='[ \\t]';else if(d==='H')o+='[^ \\t]';else if(d==='N')o+='[^\\n]';else if(d==='e')o+='\\x1b';
      else if(d==='R')o+='(?:\\r\\n|[\\n\\v\\f\\r\\x85])';else if(d==='K'||d==='G'){}
      else if(d==='g'){var g=/^\{?-?(\d+)\}?/.exec(src.slice(i));if(g){o+='\\'+g[1];i+=g[0].length}else o+='g'}
      else if(d==='x'&&src.charAt(i)==='{'){var e=src.indexOf('}',i);var cp=parseInt(src.slice(i+1,e),16)||0;o+=cp<256?'\\x'+cp.toString(16).padStart(2,'0'):'\\u'+cp.toString(16).padStart(4,'0');i=e+1}
      else if(d==='0'){var oc=/^[0-7]{0,2}/.exec(src.slice(i))[0];o+='\\x'+(parseInt('0'+oc,8)&255).toString(16).padStart(2,'0');i+=oc.length}
      else o+='\\'+d;
      continue;
    }
    if(c==='['){ /* a class: copied, with POSIX classes made plain */
      var j=i+1,cls='[';
      if(src.charAt(j)==='^'){cls+='^';j++}
      if(src.charAt(j)===']'){cls+='\\]';j++}
      while(j<n&&src.charAt(j)!==']'){
        var ch=src.charAt(j);
        if(ch==='['&&src.charAt(j+1)===':'){var pe=src.indexOf(':]',j);var nm=src.slice(j+2,pe);cls+=POSIXCLS[nm.replace(/^\^/,'')]||'';j=pe+2;continue}
        if(ch==='\\'&&/[pP]/.test(src.charAt(j+1))){var d3=src.charAt(j+1),qn=src.charAt(j+2)==='{'?src.slice(j+3,src.indexOf('}',j)>=0?src.indexOf('}',j):n):src.charAt(j+2),qe=src.charAt(j+2)==='{'?j+qn.length+4:j+3,qb=uprop(qn,d3==='P');
          if(qb===null)die("Can't find Unicode property definition \""+qn+'" in regex; marked by <-- HERE in m/'+src.slice(0,qe)+' <-- HERE '+src.slice(qe)+'/');
          cls+=qb;j=qe;continue}
        if(ch==='\\'){var d2=src.charAt(j+1);if(d2==='h')cls+=' \\t';else if(d2==='e')cls+='\\x1b';else if(d2==='x'&&src.charAt(j+2)==='{'){var e3=src.indexOf('}',j);cls+='\\u'+(parseInt(src.slice(j+3,e3),16)||0).toString(16).padStart(4,'0');j=e3+1;continue}else cls+='\\'+d2;j+=2;continue}
        if(ch==='['){cls+='\\[';j++;continue}
        if(ch==='/'){cls+='\\/';j++;continue}
        cls+=ch;j++;
      }
      o+=cls+']';i=j+1;continue;
    }
    if(x&&/\s/.test(c)){i++;continue}
    if(x&&c==='#'){while(i<n&&src.charAt(i)!=='\n')i++;continue}
    if(c==='.'){o+=ss?'[\\s\\S]':'[^\\n]';i++;continue}
    if(c==='$'){o+=ms?'(?![^\\n])':safe==='end'?'(?![\\s\\S])':safe?'(?![^\\n])':'(?=\\n?(?![\\s\\S]))';i++;continue}
    if(c==='^'){o+=ms?'(?<![^\\n])':'(?<![\\s\\S])';i++;continue}
    if(c==='('&&src.charAt(i+1)==='?'){
      if(src.charAt(i+2)==='#'){i=src.indexOf(')',i)+1;continue}
      if(src.charAt(i+2)==='>'){o+='(?:';i+=3;continue}
      if(src.charAt(i+2)==='P'&&src.charAt(i+3)==='<'){o+='(?<';i+=4;continue}
      if(src.charAt(i+2)==="'"){var q=src.indexOf("'",i+3);o+='(?<'+src.slice(i+3,q)+'>';i=q+1;continue}
      var im=/^\(\?\^?([imsx]*)(?:-[imsx]*)?(:|\))/.exec(src.slice(i));
      if(im){ /* (?i) or (?s:...): JavaScript's flags are the whole pattern's */
        if(im[1].indexOf('i')>=0)extra+='i';if(im[1].indexOf('s')>=0)ss=true;if(im[1].indexOf('x')>=0)x=true;if(im[1].indexOf('m')>=0)ms=true;
        o+=im[2]===':'?'(?:':'';i+=im[0].length;continue;
      }
    }
    if(c==='+'&&i>0&&(/[*+?]/.test(src.charAt(i-1))||/\{\d+(,\d*)?\}$/.test(src.slice(0,i)))&&src.charAt(i-2)!=='\\'){i++;continue} /* possessive: greedy here */
    if(c==='{'&&!/^\{\d+(,\d*)?\}/.test(src.slice(i))){o+='\\{';i++;continue}
    if(c==='}'&&!/\{\d+(,\d*)?$/.test(src.slice(0,i))){o+='\\}';i++;continue}
    if(c==='/'){o+='\\/';i++;continue}
    o+=c;i++;
  }
  return {src:o,flags:extra};
}
class PerlRe extends RegExp{ /* alt: the engine's matcher that cannot freeze the page, where it knows the pattern (its $ is right only on a string with no newline
                                before its last character: on one with, it is used all the same, never the RegExp's own, which a risky pattern could keep busy for ever) */
  exec(s){
    var a=this.alt;if(!a)return super.exec(s);s=String(s);var L=this.lastIndex,k=s.indexOf('\n'),e=this.altE;
    if(e&&k>=0&&k<s.length-1){ /* Perl's $ (no /m): the end, or before a newline that ends the string: tried at both, the leftmost kept */
      /* known edges, for risky patterns on strings with an inner newline only: a $ followed by matched text (/a$\n/), \z beside a $ in the
         same pattern, and a lazy \n??$ (the longer match wins here); accepted, as the alternative is the RegExp's own, which could freeze the page */
      e.lastIndex=L;var m1=e.exec(s),i1=e.lastIndex,m2=null,i2=0;
      if(/\n$/.test(s)&&L<s.length){e.lastIndex=L;m2=e.exec(s.slice(0,-1));i2=e.lastIndex;if(m2)m2.input=s}
      var m=m1&&(!m2||m1.index<=m2.index)?m1:m2;this.lastIndex=m===m1?i1:i2;if(!m)this.lastIndex=0;return m;
    }
    a.lastIndex=L;var mm=a.exec(s);this.lastIndex=a.lastIndex;return mm}
}
function mkRe(R,src,fl){
  var key=fl+(R.needIdx?'d':'')+'\u0000'+src,r=RECACHE.get(key);
  if(r)return r;
  var t=xlateRe(src,fl),f='g'+(fl.indexOf('i')>=0||t.flags.indexOf('i')>=0?'i':'')+(R.needIdx?'d':'');
  try{r=new PerlRe(t.src,f)}catch(e){
    var msg=String(e.message);
    var why=/Unterminated group/i.test(msg)?'Unmatched (':/Unmatched '\)'/i.test(msg)?'Unmatched )':/Nothing to repeat/i.test(msg)?'Quantifier follows nothing':/Unterminated character class/i.test(msg)?'Unmatched [':'Sequence not recognized';
    die(why+' in regex; marked by <-- HERE in m/'+src+' <-- HERE /');
  }
  if(P.debian.reRisky(t.src)){ /* @- and @+ (needIdx) want the RegExp's own indices, which the safe matcher does not give: such a pattern matches nothing (as overflow) */
    var t2=xlateRe(src,fl,true),a=null,ae=null;if(!R.needIdx)try{a=P.safeRe(t2.src,f);if(t2.src!==t.src)ae=P.safeRe(xlateRe(src,fl,'end').src,f)}catch(e){}
    r.alt=a&&a.safe?a:{lastIndex:0,exec:function(){return null}};if(ae&&ae.safe)r.altE=ae;} /* one too big for the matcher matches nothing (as overflow), never the RegExp's own */
  if(RECACHE.size>500)RECACHE.clear();
  RECACHE.set(key,r);return r;
}
function quotemeta(s){return s.replace(/[^A-Za-z0-9_]/g,'\\$&')}

/* ================= the running program's state ================= */
var CUR=null; /* the program now running, for die() in the helpers above */
function die(msg){throw new Die(CUR?CUR.at(msg):msg+'.\n')}
var ERRS={1:'Operation not permitted',2:'No such file or directory',3:'No such process',9:'Bad file descriptor',10:'No child processes',11:'Resource temporarily unavailable',13:'Permission denied',17:'File exists',20:'Not a directory',21:'Is a directory',22:'Invalid argument',25:'Inappropriate ioctl for device',39:'Directory not empty'};

function Runtime(o){
  this.formats={};
  var R=this;CUR=R;
  R.fn=o.file;R.ln=1;R.W=!!o.warn;R.subs=Object.create(null);R.pkgs=Object.create(null);R.pkgs.main=true;
  R.S=Object.create(null);R.A=Object.create(null);R.H=Object.create(null);R.G=Object.create(null);
  R.LS=[];R.errno=0;R.M=null;R.depth=0;R.tk=4000;R.out='';R.errBuf='';R.cwd=P.st.cwd;R.lastFH=null;R.ff=Object.create(null);R.end=[];
  R.needIdx=!!o.needIdx;R.files=[];R.dirs=Object.create(null);R.pfn=null;
  R.sv('main::,');R.sv('main::\\');R.sv('main::/').v='\n';R.sv('main::"').v=' ';R.sv('main::;').v='\x1c';R.sv('main::0').v=o.file;R.sv('main::@').v='';R.sv('main::_');
  R.sv('main::$').v=o.pid;R.sv('main::]').v='5.040001';R.sv('main::^O').v='linux';R.sv('main::^T').v=Math.floor(P.now().getTime()/1000);R.sv('main::^W').v=R.W?1:0;R.sv('main::^X').v='/usr/bin/perl';
  R.sv('main::^V').v='v5.40.1';R.sv('main::|').v=0;R.sv('main::<').v=o.uid;R.sv('main::>').v=o.uid;R.sv('main::(').v=o.uid+' '+o.uid;R.sv('main::)').v=o.uid+' '+o.uid;R.sv('main::.');R.sv('main::?').v=0;
  var env=R.hv('main::ENV');Object.keys(o.env).forEach(function(k){env.set(k,toB(o.env[k]))});
  R.av('main::INC').push('/etc/perl','/usr/local/lib/x86_64-linux-gnu/perl/5.40.1','/usr/local/share/perl/5.40.1','/usr/lib/x86_64-linux-gnu/perl5/5.40','/usr/share/perl5','/usr/lib/x86_64-linux-gnu/perl-base','/usr/lib/x86_64-linux-gnu/perl/5.40','/usr/share/perl/5.40','/usr/local/lib/site_perl');
  R.hv('main::INC');R.hv('main::SIG');
  var I=new FH('STDIN'),O=new FH('STDOUT'),E=new FH('STDERR');
  I.isOpen=O.isOpen=E.isOpen=true;I.mode='<';O.mode=E.mode='>';O.std='out';E.std='err';
  if(o.stdin){I.data=toB(o.stdin.length?o.stdin.join('\n')+(o.stdin.open?'':'\n'):'');I.eof=true}else I.kb=true;
  R.G['main::STDIN']=I;R.G['main::STDOUT']=O;R.G['main::STDERR']=E;R.sel=O;
  var A=new FH('ARGV');A.argv=true;A.isOpen=true;R.G['main::ARGV']=A;
}
var RP=Runtime.prototype;
RP.sv=function(n){return this.S[n]||(this.S[n]=new Box(undefined))};
RP.av=function(n){return this.A[n]||(this.A[n]=[])};
RP.hv=function(n){return this.H[n]||(this.H[n]=new Map())};
RP.at=function(msg){ /* die's and warn's text: as given when it ends in a newline, else where it happened */
  if(typeof msg!=='string')return msg;
  if(/\n$/.test(msg))return msg;
  var f=this.lastFH,t=msg+' at '+this.fn+' line '+this.ln;
  if(f&&f.ln)t+=', <'+(f.lex?'$'+f.lex:f.name)+'> '+(this.sv('main::/').v==='\n'?'line':'chunk')+' '+f.ln;
  return t+'.\n';
};
RP.die=function(v){if(v instanceof Ref)throw new Die(v);throw new Die(this.at(v))};
RP.dieList=function(L){
  if(L.length===1&&L[0] instanceof Ref)throw new Die(L[0]);
  var s=L.map(str).join('');
  if(s===''){var e=this.sv('main::@').v;if(e instanceof Ref)throw new Die(e);s=e!==''&&e!==undefined?str(e)+'\t...propagated':'Died'}
  throw new Die(this.at(s));
};
RP.warnList=function(L){
  var s=L.map(str).join('');
  if(s===''){var e=this.sv('main::@').v;s=e!==''&&e!==undefined?str(e)+'\t...caught':"Warning: something's wrong"}
  var h=this.hv('main::SIG').get('__WARN__');
  if(h instanceof Ref&&h.t==='CODE'){this.pendWarn={f:h.v,m:this.at(s)};return 1}
  this.errOut(this.at(s));
  return 1;
};
RP.warnG=function*(L){ /* warn, through $SIG{__WARN__} if one is set */
  var h=this.hv('main::SIG').get('__WARN__');
  if(h instanceof Ref&&h.t==='CODE'){var s=L.map(str).join('');if(s==='')s="Warning: something's wrong";yield* this.call(h.v,[this.at(s)],0);return 1}
  return this.warnList(L);
};
RP.dieG=function*(L){ /* die, through $SIG{__DIE__} if one is set */
  var h=this.hv('main::SIG').get('__DIE__');
  if(h instanceof Ref&&h.t==='CODE'&&!this.inDieH){
    var v;try{this.dieList(L)}catch(e){if(!(e instanceof Die))throw e;v=e.v}
    this.inDieH=true;try{yield* this.call(h.v,[v],0)}finally{this.inDieH=false}
    throw new Die(v);
  }
  return this.dieList(L);
};
RP.warn=function(m){this.errOut(this.at(m))};
RP.uninit=function(name,op){if(this.W)this.warn('Use of uninitialized value'+(name?' '+name:'')+(op?' in '+op:''))};
RP.nw=function(v,name,op){ /* a number, with -w's warnings */
  if(v===undefined){this.uninit(name,op);return 0}
  if(typeof v==='string'){var r=strNum(v);if(!r[1]&&this.W&&v!=='0 but true')this.warn('Argument "'+v.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\t/g,'\\t').replace(/"/g,'\\"')+'" isn\'t numeric in '+op);return r[0]}
  return num(v);
};
RP.sw=function(v,name,op){if(v===undefined){this.uninit(name,op);return ''}return str(v)};

/* output: on the terminal each line goes as it ends (perl's STDOUT is line buffered there); a pipe or a file takes it at the end of each slice */
RP.outW=function(s){
  if(this.rp)return;
  this.out+=s;
  if(bool(this.sv('main::|').v)&&!P.piped()){this.emit(this.out);this.out='';return}
  if(!P.piped()&&this.out.indexOf('\n')>=0||this.out.length>65536){var k=this.out.lastIndexOf('\n');if(k>=0){this.emit(this.out.slice(0,k+1));this.out=this.out.slice(k+1)}}
};
var SYSCALL=null; /* a write(2) of the process now running: the scheduler counts them (drive) */
var LATEW=null; /* what processes write once the command has ended (the first perl has, the shell's prompt is out): kept for after the prompt */
RP.emit=function(s){
  if(!s)return;
  s=fromB(s);
  if(LATEW){LATEW.s+=s;return}
  P.say(P.lines(s));
};
RP.flush=function(){if(this.out){this.emit(this.out);this.out=''}this.errFlush();this.flushFiles()};
RP.errFlush=function(){if(this.errBuf){var e=this.errBuf;this.errBuf='';if(LATEW)LATEW.s+=fromB(e)+'\n';else P.typeLine(fromB(e),'err')}};
RP.errOut=function(s){ /* STDERR is unbuffered: it can come before a line STDOUT has not finished */
  if(this.rp)return;
  var L=(this.errBuf+s).split('\n');this.errBuf=L.pop();
  L.forEach(function(l){if(SYSCALL)SYSCALL();if(LATEW)LATEW.s+=fromB(l)+'\n';else P.typeLine(fromB(l),'err')});
};
RP.flushFiles=function(){var R=this;R.files.forEach(function(f){if(f.buf&&f.path)R.fileFlush(f)})};
RP.fileFlush=function(f){
  if(this.rp){f.buf='';return}
  var L=P.lines(fromB(f.buf));
  f.buf='';
  if(L.length)P.writeFile(f.path,L,true);
};
function linesOf(n){return toB(P.joined(P.text(n)))}
/* perl's strings are bytes unless the program says use utf8: text coming in is made its UTF-8 bytes, and going out made text again */
var TDEC=new TextDecoder();
function toB(s){if(!BYTES||!/[^\x00-\x7f]/.test(s))return s;return unescape(encodeURIComponent(s))}
function fromB(s){
  if(!BYTES||!/[^\x00-\x7f]/.test(s))return s;
  var o='',run=[];
  for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c<256)run.push(c);else{if(run.length){o+=TDEC.decode(new Uint8Array(run));run=[]}o+=s.charAt(i)}}
  if(run.length)o+=TDEC.decode(new Uint8Array(run));
  return o;
}
var BYTES=true;
RP.err=function(n){this.errno=n;return 0};
RP.errv=function(){return new Dual(this.errno,this.errno?ERRS[this.errno]||'Unknown error '+this.errno:'')};
RP.abs=function(p){p=fromB(str(p));var a=p.charAt(0)==='/'?p:(this.cwd==='/'?'':this.cwd)+'/'+p;return P.norm(a)};

/* ================= containers ================= */
RP.ai=function(a,i){i=toInt(i);if(i<0)i+=a.length;return a[i]};
RP.ae=function(a,i){i=toInt(i);if(i<0){i+=a.length;if(i<0)this.die('Modification of non-creatable array value attempted, subscript '+(i-a.length))}
  if(a.alias&&a.alias[i]&&a.length===a.orig.length){var w=a.alias[i];return {get v(){return a[i]},set v(x){a[i]=x;a.orig[i]=x;w.v=x}}} /* an element of @_ that is the caller's own */
  return new ABox(a,i)};
RP.alias=function(S){var A=[],W=[];S.forEach(function(x){if(x.p){A.push(x.p.v);W.push(x.p)}else if(x.a){for(var i=0;i<x.a.length;i++){A.push(x.a[i]);W.push(new ABox(x.a,i))}}else x.l.forEach(function(v){A.push(v);W.push(null)})});A.alias=W;A.orig=A.slice();return A};
RP.he=function(h,k){return new HBox(h,str(k))};
RP.qual=function(n,pkg){return n.indexOf('::')>=0?n.replace(/^::/,'main::'):(pkg||'main')+'::'+n};
RP.symMsg=function(v,what){var s=str(v);return 'Can\'t use string ("'+(s.length>32?s.slice(0,32)+'"...':s+'"')+') as '+what+' ref while "strict refs" in use'};
RP.da=function(v,strict){
  if(v instanceof Ref){if(v.t==='ARRAY')return v.v;this.die('Not an ARRAY reference')}
  if(v===undefined){if(strict)this.die("Can't use an undefined value as an ARRAY reference");return []}
  if(strict)this.die(this.symMsg(v,'an ARRAY'));
  return this.av(this.qual(str(v)));
};
RP.dav=function(pl,strict){var v=pl.v;if(v===undefined){var a=[];pl.v=new Ref('ARRAY',a);return a}return this.da(v,strict)};
RP.dh=function(v,strict){
  if(v instanceof Ref){if(v.t==='HASH')return v.v;this.die('Not a HASH reference')}
  if(v===undefined){if(strict)this.die("Can't use an undefined value as a HASH reference");return new Map()}
  if(strict)this.die(this.symMsg(v,'a HASH'));
  return this.hv(this.qual(str(v)));
};
RP.dhv=function(pl,strict){var v=pl.v;if(v===undefined){var h=new Map();pl.v=new Ref('HASH',h);return h}return this.dh(v,strict)};
RP.ds=function(v,strict){
  if(v instanceof Ref){if(v.t==='SCALAR')return v.v;if(v.t==='GLOB')return new Box(v.v);this.die('Not a SCALAR reference')}
  if(v===undefined){if(strict)this.die("Can't use an undefined value as a SCALAR reference");return new Box(undefined)}
  if(strict)this.die(this.symMsg(v,'a SCALAR'));
  return this.sv(this.qual(str(v)));
};
RP.dsv=function(pl,strict){var v=pl.v;if(v===undefined){var b=new Box(undefined);pl.v=new Ref('SCALAR',b);return b}return this.ds(v,strict)};
RP.dc=function(v,strict){
  if(v instanceof Ref){if(v.t==='CODE')return v.v;this.die('Not a CODE reference')}
  if(v===undefined)this.die("Can't use an undefined value as a subroutine reference");
  if(strict)this.die(this.symMsg(v,'a subroutine'));
  return this.sub(this.qual(str(v)));
};
RP.hlist=function(h){var o=[];h.forEach(function(v,k){o.push(k,v)});return o};
RP.aassign=function(a,L){if(L===a)return a;L=L.slice();a.length=0;for(var i=0;i<L.length;i++)a.push(L[i]);return a};
RP.hassign=function(h,L){
  L=L.slice();h.clear();
  if(L.length%2){if(L.length===1&&L[0] instanceof Ref){if(this.W)this.warn('Reference found where even-sized list expected')}else if(this.W)this.warn('Odd number of elements in hash assignment');L.push(undefined)}
  for(var i=0;i<L.length;i+=2)h.set(str(L[i]),L[i+1]);
  return h;
};
RP.lassign=function(places,L){ /* (a, $b, @c) = list: each place takes its own; worth the count on the right as a scalar */
  L=L.slice();var i=0;
  for(var p=0;p<places.length;p++){
    var pl=places[p];
    if(pl===null){i++;continue}
    if(pl.A){this.aassign(pl.A,L.slice(i));i=L.length;continue}
    if(pl.H){this.hassign(pl.H,L.slice(i));i=L.length;continue}
    pl.v=L[i++];
  }
  return L.length;
};
RP.lslice=function(L,I){var o=[];if(!L.length)return o;for(var j=0;j<I.length;j++){var k=toInt(I[j]);if(k<0)k+=L.length;o.push(L[k])}return o};
RP.aslice=function(a,I){var R=this;return I.map(function(i){return R.ai(a,i)})};
RP.hslice=function(h,K){return K.map(function(k){return h.get(str(k))})};
RP.aplaces=function(a,I){var R=this;return I.map(function(i){return R.ae(a,i)})};
RP.hplaces=function(h,K){return K.map(function(k){return new HBox(h,str(k))})};
RP.lastIdx=function(a){return {get v(){return a.length-1},set v(x){var n=toInt(x)+1;if(n<a.length)a.length=Math.max(0,n);else while(a.length<n)a.push(undefined)}}};
RP.del=function(h,k){k=str(k);var v=h.get(k);h.delete(k);return v};
RP.adel=function(a,i){i=toInt(i);if(i<0)i+=a.length;var v=a[i];if(i===a.length-1)a.pop();else if(i<a.length)a[i]=undefined;return v};
RP.range=function(a,b){
  var o=[];
  if(typeof a==='string'&&a!==''&&(!looksNum(a)||/^0\d/.test(a))){ /* the magic string range: 'a'..'e', 'aa'..'zz', '01'..'10' */
    var e=str(b),s=a;if(s.length>e.length)return o;
    for(var n=0;n<1e6;n++){o.push(s);if(s===e)break;s=strInc(s);if(s.length>e.length)break}
    return o;
  }
  var x=toInt(a),y=toInt(b);if(y-x>2e7)this.die('Out of memory in perl:util:safesysmalloc');
  for(var i=x;i<=y;i++)o.push(i);return o;
};
RP.flip=function(id,lv,rf,three,ln,rn){ /* the flip-flop .. in scalar context; a number written there is compared with $. */
  var s=this.ff[id]||(this.ff[id]={on:false,n:0}),R=this;
  function test(v,isn){if(isn)return toInt(v)===toInt(R.sv('main::.').v);return bool(v)}
  if(!s.on){if(!test(lv(),ln))return '';s.on=true;s.n=1;if(!three&&test(rf(),rn)){s.on=false;return '1E0'}return 1}
  s.n++;if(test(rf(),rn)){s.on=false;return s.n+'E0'}return s.n;
};
RP.joinL=function(sep,L){var R=this;sep=str(sep);return L.map(function(v){return v===undefined?R.sw(v,'','join or string'):str(v)}).join(sep)};
RP.interp=function(a){var R=this;return a.map(function(v){return v===undefined?R.sw(v,'','join or string'):str(v)}).join(str(this.sv('main::"').v))};
RP.repeat=function(s,n){n=toInt(n);if(n<=0)return '';s=str(s);if(s.length*n>1e8)this.die('Out of memory in perl:util:safesysrealloc');return s.repeat(n)};
RP.lrepeat=function(L,n){n=toInt(n);var o=[];for(var i=0;i<n;i++)for(var j=0;j<L.length;j++)o.push(L[j]);return o};
function magic(v){return typeof v==='string'&&v!==''&&/^[a-zA-Z]*[0-9]*$/.test(v)}
RP.inc=function(b){var v=b.v;if(magic(v)){b.v=strInc(v);return b.v}b.v=add(num(v),1);return b.v};
RP.postinc=function(b){var v=b.v;this.inc(b);return v===undefined?0:magic(v)?v:num(v)};
RP.dec=function(b){b.v=sub(num(b.v),1);return b.v};
RP.postdec=function(b){var v=b.v;this.dec(b);return v===undefined?undefined:num(v)};
RP.neg=function(v){if(typeof v==='string'&&v!==''&&!looksNum(v)){if(v.charAt(0)==='-')return '+'+v.slice(1);if(v.charAt(0)==='+')return '-'+v.slice(1);if(/^[A-Za-z_]/.test(v))return '-'+v}var n=num(v);return typeof n==='bigint'?norm(-n):-n};
RP.ref=function(v){if(!(v instanceof Ref))return '';return v.v.__pkg||refType(v)};
RP.bless=function(r,c){if(!(r instanceof Ref))this.die("Can't bless non-reference value");if(c instanceof Ref)c=c.v.__pkg||'main';c=c===undefined?'main':str(c);if(c==='')c='main';r.v.__pkg=c;this.pkgs[c]=true;return r};

/* ================= subroutines, methods ================= */
RP.defsub=function(n,f){f.__name=n;this.subs[n]=f;this.pkgs[n.replace(/::[^:]*$/,'')]=true;return f};
RP.sub=function(n){var f=this.subs[n];if(!f)this.die('Undefined subroutine &'+n+' called');return f};
RP.call=function*(f,args,want){ /* a call: the driver below runs the sub on a stack of its own, so that deep recursion needs no JavaScript stack */
  return yield {k:'call',f:f,args:args,want:want};
};
RP.enter=function(f,args,want){
  var C=this.callers;
  if(C.length>200000)this.die('Out of memory!');
  C.push({ln:this.ln,sub:f.__name||'main::__ANON__',pkg:'main',f:f,want:want,tk:this.tk,A:args});
  f.__depth=(f.__depth||0)+1;
  if(f.__depth===100&&this.W)this.warn('Deep recursion on '+(f.__name&&f.__name!=='__ANON__'?'subroutine "'+f.__name+'"':'anonymous subroutine'));
  return f(args,want);
};
RP.leave=function(r){
  var c=this.callers.pop();this.ln=c.ln;c.f.__depth--;
  var A=c.A;if(A&&A.alias&&A.length===A.orig.length)for(var i=0;i<A.length;i++)if(A.alias[i]&&A[i]!==A.orig[i])A.alias[i].v=A[i]; /* what foreach (@_) changed */
  if(c.want===1)return Array.isArray(r)?r:r===undefined?[]:[r];
  return Array.isArray(r)?r[r.length-1]:r;
};
RP.mro=function(c){var R=this,o=[],seen=Object.create(null);(function walk(k){if(seen[k])return;seen[k]=true;o.push(k);(R.A[k+'::ISA']||[]).forEach(function(p){walk(str(p))})})(c);return o};
RP.findMethod=function(c,m){var L=this.mro(c);for(var i=0;i<L.length;i++){var f=this.subs[L[i]+'::'+m];if(f)return f}return this.subs['UNIVERSAL::'+m]||null};
RP.method=function*(inv,m,args,want,cpkg){
  var c,R=this;
  if(typeof m!=='string'){if(m instanceof Ref&&m.t==='CODE')return yield* this.call(m.v,[inv].concat(args),want);m=str(m)}
  if(inv instanceof Ref){c=inv.v.__pkg;if(!c){if(inv.t==='GLOB')c='IO::File';else this.die('Can\'t call method "'+m+'" on unblessed reference')}}
  else if(inv===undefined)this.die('Can\'t call method "'+m+'" on an undefined value');
  else{c=str(inv);if(c==='')this.die('Can\'t call method "'+m+'" without a package or object reference');
    if(!/^[A-Za-z_][\w:]*$/.test(c))this.die('Can\'t call method "'+m+'" without a package or object reference');
    if(/^(STDOUT|STDERR|STDIN)$/.test(c)){inv=this.G['main::'+c];c='IO::File'}}
  if(m.indexOf('::')>=0){
    var sm=/^(.*)::([^:]+)$/.exec(m);
    if(sm[1]==='SUPER'){var ps=this.A[cpkg+'::ISA']||[],f0=null;for(var i=0;i<ps.length&&!f0;i++)f0=this.findMethod(str(ps[i]),sm[2]);if(!f0)this.die('Can\'t locate object method "'+sm[2]+'" via package "'+cpkg+'"');return yield* this.call(f0,[inv].concat(args),want)}
    return yield* this.call(this.sub(m),[inv].concat(args),want);
  }
  var f=this.findMethod(c,m);
  if(!f&&c==='IO::File'){
    var h=this.fh(inv);
    if(m==='autoflush'||m==='binmode'||m==='flush')return 1;
    if(m==='print'||m==='say')return this.print(h,args,m==='say');
    if(m==='printf')return this.printf(h,args);
    if(m==='close')return this.close(h);
    if(m==='getline')return yield* this.readline(h,0);
    if(m==='getlines')return yield* this.readline(h,1);
    if(m==='eof')return this.eof(h);
    if(m==='opened')return h&&h.isOpen?1:'';
  }
  if(!f){
    if(m==='new'&&!this.pkgs[c]||!this.pkgs[c])this.die('Can\'t locate object method "'+m+'" via package "'+c+'" (perhaps you forgot to load "'+c+'"?)');
    this.die('Can\'t locate object method "'+m+'" via package "'+c+'"');
  }
  return yield* this.call(f,[inv].concat(args),want);
};
RP.can=function(inv,m){var c=inv instanceof Ref?inv.v.__pkg:str(inv);if(!c)return '';var f=this.findMethod(c,str(m));return f?new Ref('CODE',f):''};
RP.isaF=function(inv,k){var c=inv instanceof Ref?inv.v.__pkg||refType(inv):str(inv);if(!c)return '';k=str(k);if(inv instanceof Ref&&!inv.v.__pkg)return c===k?1:'';return this.mro(c).indexOf(k)>=0?1:''};

/* ================= local ================= */
RP.local=function(pl){var old=pl.v;this.LS.push(function(){pl.v=old});pl.v=undefined;return pl};
RP.localA=function(a){var old=a.slice();this.LS.push(function(){a.length=0;old.forEach(function(x){a.push(x)})});a.length=0;return a};
RP.localH=function(h){var old=new Map(h);this.LS.push(function(){h.clear();old.forEach(function(v,k){h.set(k,v)})});h.clear();return h};
RP.localHE=function(h,k){k=str(k);var had=h.has(k),old=h.get(k);this.LS.push(function(){if(had)h.set(k,old);else h.delete(k)});h.delete(k);return new HBox(h,k)};
RP.localAE=function(a,i){var b=this.ae(a,i),old=b.v;this.LS.push(function(){b.v=old});b.v=undefined;return b};
RP.unwind=function(m){while(this.LS.length>m)this.LS.pop()()};

/* ================= matching ================= */
RP.cap=function(n){var m=this.M;if(!m)return undefined;return m.r[n]};
RP.pre=function(){var m=this.M;return m?m.s.slice(0,m.r.index):undefined};
RP.post=function(){var m=this.M;return m?m.s.slice(m.r.index+m.r[0].length):undefined};
RP.lastParen=function(){var m=this.M;if(!m)return undefined;for(var i=m.r.length-1;i>0;i--)if(m.r[i]!==undefined)return m.r[i];return undefined};
RP.mStart=function(){var m=this.M;if(!m)return [];var o=[m.r.index];if(m.r.indices)for(var i=1;i<m.r.length;i++)o.push(m.r.indices[i]?m.r.indices[i][0]:undefined);return o};
RP.mEnd=function(){var m=this.M;if(!m)return [];var o=[m.r.index+m.r[0].length];if(m.r.indices)for(var i=1;i<m.r.length;i++)o.push(m.r.indices[i]?m.r.indices[i][1]:undefined);return o};
RP.named=function(){var m=this.M,h=new Map();if(m&&m.r.groups)Object.keys(m.r.groups).forEach(function(k){if(m.r.groups[k]!==undefined)h.set(k,m.r.groups[k])});return h};
RP.qr=function(src,fl){var f=fl.replace(/[gcoe]/g,''),b=new Box('(?^'+f+':'+src+')');b.__pkg='Regexp';b.qr={src:src,fl:f};return new Ref('SCALAR',b)};
RP.reSrc=function(v){ /* a value put into a pattern: a qr// brings its own flags */
  if(v instanceof Ref&&v.v.qr){var q=v.v.qr;return q.fl?'(?'+q.fl+':'+q.src+')':'(?:'+q.src+')'}
  return str(v);
};
RP.match=function(tg,src,fl,want,box){ /* m// on tg; box: the variable, which keeps pos() */
  var s=this.sw(tg,'','pattern match (m//)'),re=mkRe(this,src,fl),g=fl.indexOf('g')>=0,m;
  if(!g){re.lastIndex=0;m=re.exec(s);if(!m)return want===1?[]:'';this.M={s:s,r:m};
    if(want===1)return m.length>1?m.slice(1):[1];return 1}
  if(want===1){
    var o=[],last=null;re.lastIndex=box&&box.ps===s&&box.p!=null?box.p:0;
    while((m=re.exec(s))){last=m;if(m.length>1)for(var i=1;i<m.length;i++)o.push(m[i]);else o.push(m[0]);if(m[0]==='')re.lastIndex++}
    if(last)this.M={s:s,r:last};if(box)box.p=null;return o;
  }
  var st=box&&box.ps===s&&box.p!=null?box.p:0;
  if(st>s.length){if(box&&fl.indexOf('c')<0)box.p=null;return ''}
  re.lastIndex=st;m=re.exec(s);
  if(m&&m[0]===''&&box&&box.pz===m.index&&box.ps===s){re.lastIndex=m.index+1;m=m.index+1<=s.length?re.exec(s):null}
  if(!m){if(box&&fl.indexOf('c')<0)box.p=null;return ''}
  this.M={s:s,r:m};
  if(box){box.p=m.index+m[0].length;box.ps=s;box.pz=m[0]===''?m.index:-1}
  return 1;
};
RP.pos=function(box){return {get v(){return box.ps===str(box.v)&&box.p!=null?box.p:undefined},set v(x){box.p=x===undefined?null:toInt(x);box.ps=str(box.v);box.pz=-1}}};
RP.subst=function*(pl,src,fl,repl){ /* s///: repl() makes each replacement, the captures set for it */
  var s=this.sw(pl.v,'','substitution (s///)'),re=mkRe(this,src,fl),g=fl.indexOf('g')>=0,ms=[],m;
  re.lastIndex=0;
  while((m=re.exec(s))){ms.push(m);if(!g)break;if(m[0]==='')re.lastIndex++}
  if(!ms.length)return fl.indexOf('r')>=0?s:'';
  var o='',at=0;
  for(var i=0;i<ms.length;i++){m=ms[i];this.M={s:s,r:m};var r=yield* repl();o+=s.slice(at,m.index)+str(r);at=m.index+m[0].length}
  o+=s.slice(at);
  this.M={s:s,r:ms[ms.length-1]};
  if(fl.indexOf('r')>=0)return o;
  pl.v=o;return ms.length;
};
function trList(s){ /* tr's lists, with their ranges made out */
  var o=[],i=0;
  function one(){var c=s.charAt(i++);if(c==='\\'){var d=s.charAt(i++);var e={n:'\n',t:'\t',r:'\r','\\':'\\','-':'-',f:'\f',e:'\x1b',a:'\x07','0':'\0','/':'/'}[d];return e!==undefined?e:d}return c}
  while(i<s.length){var a=one();if(s.charAt(i)==='-'&&i+1<s.length){i++;var b=one();for(var k=a.charCodeAt(0);k<=b.charCodeAt(0);k++)o.push(String.fromCharCode(k))}else o.push(a)}
  return o;
}
RP.tr=function(pl,from,to,fl){
  var F=trList(from),T=trList(to),c=fl.indexOf('c')>=0,d=fl.indexOf('d')>=0,sq=fl.indexOf('s')>=0,r=fl.indexOf('r')>=0;
  var s=this.sw(pl.v,'','transliteration (tr///)'),o='',n=0,lastT=null;
  if(!T.length&&!d)T=F.slice();
  if(!d&&T.length<F.length&&T.length)while(T.length<F.length)T.push(T[T.length-1]);
  var map=new Map();if(!c)F.forEach(function(ch,i){if(!map.has(ch))map.set(ch,i<T.length?T[i]:null)});
  var fs=new Set(F);
  for(var i=0;i<s.length;i++){
    var ch=s.charAt(i),hit=c?!fs.has(ch):map.has(ch);
    if(!hit){o+=ch;lastT=null;continue}
    n++;
    var to2=c?(d?null:T.length?T[T.length-1]:ch):map.get(ch);
    if(to2===null)continue;
    if(sq&&lastT===to2)continue;
    o+=to2;lastT=to2;
  }
  if(r)return o;
  if(o!==s)pl.v=o;
  return n;
};
RP.split=function(pat,s,lim,want){
  s=this.sw(s,'','split');lim=lim===undefined?0:toInt(lim);
  var o=[];
  if(pat===' '){s=s.replace(/^\s+/,'');pat='\\s+'}
  else if(pat==='^')pat='(?m)^';
  if(s==='')return want===1?[]:0;
  var re=mkRe(this,pat,''),pos=0,from=0,m;
  while(lim<=0||o.length<lim-1){
    re.lastIndex=from;m=re.exec(s);
    if(!m)break;
    if(m[0]===''){if(m.index>=s.length)break;if(m.index===pos){from=m.index+1;continue}}
    o.push(s.slice(pos,m.index));
    for(var i=1;i<m.length;i++)o.push(m[i]);
    pos=m.index+m[0].length;from=m[0]===''?pos+1:pos;
  }
  o.push(s.slice(pos));
  if(lim===0)while(o.length&&(o[o.length-1]===''||o[o.length-1]===undefined))o.pop();
  return want===1?o:o.length;
};

/* ================= files ================= */
RP.fh=function(v,pkg,create){ /* a file handle from a bareword name, a glob, or a reference to one */
  if(v instanceof FH)return v;
  if(v instanceof Ref&&v.t==='GLOB'&&v.v instanceof FH)return v.v;
  if(v instanceof Glob)return this.G[v.full]||(this.G[v.full]=new FH(v.name));
  if(typeof v==='string'&&v){var n=/^(STDIN|STDOUT|STDERR|ARGV|ARGVOUT)$/.test(v)?'main::'+v:this.qual(v,pkg);if(this.G[n])return this.G[n];if(create){var f=new FH(v.replace(/^.*::/,''));this.G[n]=f;return f}return null}
  return null;
};
RP.open=function(target,args,pkg){ /* open(FH, MODE, PATH) or open(FH, EXPR): 1, or 0 with $! */
  var fh,mode,path;
  if(target instanceof Box||target instanceof ABox||target instanceof HBox){ /* open(my $fh, ...): a new handle in the variable */
    if(target.v instanceof Ref&&target.v.t==='GLOB'&&target.v.v instanceof FH)fh=target.v.v;
    else{fh=new FH('$fh');fh.lex=target.lexName||'fh';target.v=new Ref('GLOB',fh)}
  }else fh=this.fh(target,pkg,true);
  if(fh.isOpen&&!fh.std)this.close(fh);
  if(args.length>=2){mode=str(args[0]).replace(/:.*$/,'').trim();path=args[1]}
  else{var e=str(args[0]).trim(),m=/^(\+?[<>]{1,2}|\|)?\s*([\s\S]*?)\s*(\|)?$/.exec(e);mode=m[1]||(m[3]?'-|':'<');path=m[2]}
  if(/\|/.test(mode)||mode==='-|'||mode==='|-')return this.err(2);
  fh.ln=0;fh.mem=null;
  if(path instanceof Ref&&path.t==='SCALAR'){ /* a file in a scalar: open($fh, '<', \$text) */
    var box=path.v;fh.isOpen=true;fh.eof=true;fh.pos=0;fh.data='';fh.buf='';fh.kb=false;fh.std=null;fh.src=null;fh.isDir=false;fh.slurped=false;fh.wpath=null;fh.path=null;
    if(/^\+?</.test(mode)){fh.mode='<';fh.data=str(box.v)}else{fh.mode='>';fh.mem=box;if(mode.indexOf('>>')<0||box.v===undefined)box.v=''}
    return 1;
  }
  path=str(path);fh.pos=0;fh.data='';fh.buf='';fh.kb=false;fh.eof=false;fh.std=null;fh.src=null;fh.isDir=false;fh.slurped=false;fh.wpath=null;fh.path=null;
  if(path==='-'&&mode==='<'){var I=this.G['main::STDIN'];Object.assign(fh,{data:I.data,pos:I.pos,kb:I.kb,eof:I.eof,isOpen:true,mode:'<',src:I});return 1}
  if(path==='-'&&mode==='>'){fh.isOpen=true;fh.mode='>';fh.std='out';return 1}
  if(path==='')return this.err(2);
  var abs=this.abs(path),n=P.find(abs);
  if(mode==='<'||mode==='+<'){
    if(!n)return this.err(P.shut(abs)?13:2);
    n=P.unread(n);
    if(n.prot)return this.err(13);
    if(n.type==='d'){fh.isOpen=true;fh.mode='<';fh.isDir=true;return 1}
    this.flushFiles();
    fh.data=linesOf(n);fh.isOpen=true;fh.mode='<';fh.eof=true;
    if(mode==='+<')fh.wpath=abs;
    return 1;
  }
  if(/^\+?>>?$/.test(mode)){
    if(n&&n.type==='d')return this.err(21);
    var dir=P.find(P.dirOf(abs));
    if(!dir)return this.err(2);
    if(dir.type!=='d')return this.err(20);
    this.flushFiles();
    if(!this.rp&&!P.writeFile(abs,[],mode.indexOf('>>')>=0))return this.err(13);
    fh.isOpen=true;fh.mode='>';fh.path=abs;fh.eof=true;
    if(this.files.indexOf(fh)<0)this.files.push(fh);
    return 1;
  }
  return this.err(22);
};
RP.openG=function*(target,args,pkg){ /* open, and the piped forms: "cmd |" and -| read what the command writes; "| cmd" and |- give it what is printed, when closed */
  var mode,cmd;
  var listed=false;
  if(args.length>=2){mode=str(args[0]).replace(/:.*$/,'').trim();if(mode==='-|'||mode==='|-'){if(args.length>2){cmd=this.runLine(args.slice(1));listed=true}else cmd=str(args[1])}}
  else{var e=str(args[0]).trim(),m=/^(\+?[<>]{1,2}|\|)?\s*([\s\S]*?)\s*(\|)?$/.exec(e);mode=m[1]==='|'?'|-':m[3]?'-|':'';if(mode)cmd=m[2]}
  if(!mode||mode!=='-|'&&mode!=='|-')return this.open(target,args,pkg);
  if(cmd===null||cmd===undefined||!String(cmd).trim()){this.errno=2;return 0}
  if(!listed&&String(cmd).trim()==='-')return yield* this.forkOpen(target,mode,pkg);
  var line=listed?cmd:this.runLine([cmd]);if(line===null){line='sh -c '+shWord(str(cmd))}
  var fh;
  if(target instanceof Box||target instanceof ABox||target instanceof HBox){if(target.v instanceof Ref&&target.v.t==='GLOB'&&target.v.v instanceof FH)fh=target.v.v;else{fh=new FH('$fh');fh.lex=target.lexName||'fh';target.v=new Ref('GLOB',fh)}}
  else fh=this.fh(target,pkg,true);
  if(fh.isOpen&&!fh.std)yield* this.closeG(fh);
  Object.assign(fh,{pos:0,data:'',buf:'',kb:false,eof:true,std:null,src:null,isDir:false,slurped:false,wpath:null,path:null,mem:null,ln:0,isOpen:true});
  this.pid=(this.pid||(P.newPid?P.newPid():30000))+1;
  if(mode==='-|'){this.flush();var out=yield {k:'qx',line:line};fh.mode='<';fh.data=out.text;fh.pipeSt=out.st;return this.pid}
  fh.mode='>';fh.pipeCmd=line;fh.pipeBuf='';fh.mem={get v(){return fh.pipeBuf},set v(x){fh.pipeBuf=x}};
  this.pipes=(this.pipes||[]).concat([fh]);
  return this.pid;
};
RP.closeG=function*(v){ /* close, and a pipe's: its command's status in $?, and false if it failed */
  var fh=this.fh(v);
  if(fh&&fh.pipeCmd&&fh.isOpen){
    var t='/tmp/.perl-pipe-'+this.sv('main::$').v+'-'+(++this.qxn),L=P.lines(fh.pipeBuf);
    var cmd=fh.pipeCmd;fh.pipeCmd=null;fh.mem=null;fh.isOpen=false;this.pipes=(this.pipes||[]).filter(function(x){return x!==fh});
    this.flush();if(!this.rp)P.writeFile(t,L,false);
    var st=yield {k:'exec',line:cmd+' < '+t};try{if(!this.rp)P.unlink(t)}catch(e){}
    this.sv('main::?').v=st*256;if(st){this.errno=0;return 0}return 1;
  }
  if(fh&&fh.pipeKid&&fh.isOpen){
    var kid=fh.pipeKid,pp=fh.pipe;if(fh.mem&&fh.mem.flush)fh.mem.flush();fh.pipeKid=null;fh.pipe=null;fh.mem=null;fh.isOpen=false;fh.data='';fh.pos=0;
    if(fh.mode==='>')yield {k:'pclose',pipe:pp};
    var w=yield {k:'wait',pid:kid,fl:0};this.sv('main::?').v=w.st;
    if(w.st){this.errno=0;return 0}return 1;
  }
  if(fh&&fh.pipeSt!==undefined&&fh.isOpen){var ps=fh.pipeSt;fh.pipeSt=undefined;this.close(fh);this.sv('main::?').v=ps*256;if(ps){this.errno=0;return 0}return 1}
  return this.close(v);
};
RP.closePipesG=function*(){var L=(this.pipes||[]).slice();for(var i=0;i<L.length;i++)yield* this.closeG(L[i])}; /* perl's exit closes the pipes it left open, and waits for them */
RP.close=function(v){
  var fh=this.fh(v);
  if(fh&&fh.argv){if(fh.cur)fh.curDone=true;fh.ln=0;return 1} /* close ARGV: the file now being read, and $. starts again */
  if(!fh||!fh.isOpen)return this.err(9);
  if(fh.path&&fh.buf)this.fileFlush(fh);
  fh.isOpen=false;fh.data='';fh.pos=0;fh.path=null;fh.ln=0;fh.wpath=null;
  if(this.lastFH===fh)this.lastFH=null;
  var i=this.files.indexOf(fh);if(i>=0)this.files.splice(i,1);
  return 1;
};
RP.write=function(fh,s){
  if(!fh||!fh.isOpen||fh.mode==='<'&&!fh.wpath){
    if(this.W){if(fh&&fh.isOpen)this.warn('Filehandle '+(fh.lex?'$'+fh.lex:fh.name)+' opened only for input');else this.warn('print() on closed filehandle '+(fh?(fh.lex?'$'+fh.lex:fh.name):''))}
    this.errno=9;return '';
  }
  if(fh.std==='out'){this.outW(s);return 1}
  if(fh.std==='err'){this.errOut(s);return 1}
  if(fh.mem){fh.mem.v=str(fh.mem.v)+s;return 1}
  if(fh.wpath&&!fh.path){fh.path=fh.wpath;if(this.files.indexOf(fh)<0)this.files.push(fh)}
  fh.buf+=s;if(fh.buf.length>65536)this.fileFlush(fh);
  return 1;
};
RP.wide=function(fh,s,op){if(BYTES&&fh&&!fh.utf8&&/[^\x00-\xff]/.test(s))this.warn('Wide character in '+op)}; /* a character no byte can hold, on a handle with no :utf8 layer */
RP.print=function(fh,L,say,names){
  fh=fh===null?this.sel:this.fh(fh);
  var R=this,ofs=this.sv('main::,').v,ors=say?'\n':this.sv('main::\\').v,op=say?'say':'print';
  var s=L.map(function(v,i){return v===undefined?R.sw(v,names?names[i]:'',op):str(v)}).join(ofs===undefined?'':str(ofs))+(ors===undefined?'':str(ors));
  this.wide(fh,s,op);
  return this.write(fh,s);
};
RP.printf=function(fh,L){fh=fh===null?this.sel:this.fh(fh);this.pfn='printf';var s=sprintf(this,str(L[0]),L.slice(1));this.pfn=null;this.wide(fh,s,'printf');return this.write(fh,s)};
RP.binmode=function(f,layer){var h=this.fh(f);if(!h)return NO;if(layer!==undefined){var l=str(layer);if(/utf8|UTF-8/i.test(l))h.utf8=true;else if(/raw|bytes/.test(l))h.utf8=false}return 1};
RP.takeRec=function(fh){ /* the next record by $/, or null when there is none (yet) */
  var sep=this.sv('main::/').v,d=fh.data,p=fh.pos,fin=fh.eof;
  if(sep instanceof Ref){var k=toInt(sep.v.v);if(p>=d.length)return null;if(d.length-p<k&&!fin)return null;fh.pos=Math.min(d.length,p+k);return d.slice(p,fh.pos)}
  if(sep===undefined){if(!fin)return null;if(p>=d.length){if(fh.slurped)return null;fh.slurped=true;return ''}fh.pos=d.length;fh.slurped=true;return d.slice(p)}
  sep=str(sep);
  if(sep===''){
    while(p<d.length&&d.charAt(p)==='\n')p++;
    if(p>=d.length){fh.pos=p;return null}
    var e=d.indexOf('\n\n',p);if(e<0){if(!fin)return null;fh.pos=d.length;return d.slice(p)}
    var q=e+2;while(q<d.length&&d.charAt(q)==='\n')q++;
    if(q>=d.length&&!fin)return null;
    fh.pos=q;return d.slice(p,e)+'\n\n';
  }
  if(p>=d.length)return null;
  var i=d.indexOf(sep,p);
  if(i<0){if(!fin)return null;fh.pos=d.length;return d.slice(p)}
  fh.pos=i+sep.length;return d.slice(p,fh.pos);
};
RP.nextArgv=function(fh){ /* <>: the next file named in @ARGV, or the standard input if none was ever named */
  var A=this.av('main::ARGV');
  for(;;){
    if(!fh.started){fh.started=true;if(!A.length){fh.cur=this.G['main::STDIN'];this.sv('main::ARGV').v='-';return fh.cur}}
    if(!A.length)return null;
    var name=str(A.shift());this.sv('main::ARGV').v=name;
    if(name==='-'){fh.cur=this.G['main::STDIN'];return fh.cur}
    var f=new FH('ARGV');
    if(!this.open(f,['<',name])){this.warn("Can't open "+name+': '+ERRS[this.errno]);continue}
    if(f.isDir){this.warn("Can't do inplace edit: "+name+' is not a regular file');continue}
    fh.cur=f;
    if(this.inplace!==undefined)this.startInplace(name,f);
    return f;
  }
};
RP.startInplace=function(name,f){
  var abs=this.abs(name);
  if(this.inplace&&!this.rp)P.writeFile(abs+this.inplace,f.data.length?f.data.replace(/\n$/,'').split('\n'):[],false);
  var o=new FH('ARGVOUT');if(!this.rp)P.writeFile(abs,[],false);o.isOpen=true;o.mode='>';o.path=abs;this.files.push(o);this.G['main::ARGVOUT']=o;this.sel=o;
};
RP.endInplace=function(){var o=this.G['main::ARGVOUT'];if(o&&o.isOpen){this.close(o);this.sel=this.G['main::STDOUT']}};
RP.readline=function*(v,want){
  var fh=this.fh(v);
  if(!fh||!fh.isOpen){if(this.W)this.warn('readline() on '+(fh?'closed filehandle '+(fh.lex?'$'+fh.lex:fh.name):'unopened filehandle'));return want===1?[]:undefined}
  if(want===1){var o=[],l;while((l=yield* this.readline(fh,0))!==undefined)o.push(l);return o}
  for(;;){
    var src=fh;
    if(fh.argv){if(!fh.cur||fh.curDone){fh.curDone=false;this.endInplace();src=this.nextArgv(fh)}else src=fh.cur}
    if(!src)return undefined;
    if(src.isDir){if(fh.argv){fh.curDone=true;continue}this.errno=21;return undefined}
    var r=this.takeRec(src);
    if(r!==null){
      fh.ln++;this.lastFH=fh;
      this.sv('main::.').v=fh.ln;
      if(src.src)src.src.pos=src.pos;
      return r;
    }
    if(src.pipe&&!src.eof&&src.mode==='<'){var got=yield {k:'pipe',pipe:src.pipe};src.data+=got.d;if(got.eof)src.eof=true;continue} /* what the other end has written (flushed) so far; end of file once it has closed it */
    if(src.kb&&!src.eof){
      this.flush();
      var line=yield {k:'read'};
      if(line===null||line===undefined){src.eof=true;if(src.src)src.src.eof=true}else{src.data+=toB(line)+'\n';if(src.src)src.src.data=src.data}
      continue;
    }
    if(fh.argv){fh.curDone=true;if(this.av('main::ARGV').length)continue;this.endInplace();return undefined}
    return undefined;
  }
};
RP.eof=function(v,args){
  var fh=v===undefined?this.lastFH:this.fh(v);
  if(!fh||!fh.isOpen)return 1;
  var src=fh.argv?fh.cur:fh;
  if(!src)return 1;
  if(src.pos<src.data.length)return '';
  if(src.kb&&!src.eof||src.pipe&&!src.eof&&src.mode==='<')return '';
  if(fh.argv&&args&&this.av('main::ARGV').length)return '';
  return 1;
};
RP.ftest=function(op,v){
  if(v instanceof Ref||v instanceof Glob){var fh=this.fh(v);if(op==='t')return fh&&fh.kb?1:'';return fh&&fh.isOpen?(op==='e'||op==='f'||op==='r'||op==='w'?1:''):undefined}
  var p=str(v),abs=this.abs(p);
  if(op==='t')return /^(STDIN)$/.test(p)&&this.G['main::STDIN'].kb?1:'';
  var n=P.find(abs,op==='l');
  if(!n){this.errno=P.shut(abs)?13:2;return op==='e'||op==='l'?'':undefined}
  switch(op){
    case 'e':return 1;case 'f':return n.type==='f'&&!n.dev?1:'';case 'd':return n.type==='d'?1:'';case 'l':return n.type==='s'?1:'';
    case 's':var sz=P.fsize(n);return sz>0?sz:'';case 'z':return P.fsize(n)===0?1:'';
    case 'r':case 'R':return P.may(n,'r')?1:'';case 'w':case 'W':return P.may(n,'w')?1:'';case 'x':case 'X':return P.may(n,'x')?1:'';
    case 'o':case 'O':return n.owner===P.st.user?1:'';
    case 'c':return n.dev&&!/^b/.test(P.modeOf(n))?1:'';case 'b':return n.dev&&/^b/.test(P.modeOf(n))?1:'';
    case 'T':return n.type==='f'&&!n.bin?1:'';case 'B':return n.bin?1:'';
    case 'M':case 'A':case 'C':return ((this.sv('main::^T').v*1000)-(n.date?n.date.getTime():0))/864e5;
  }
  return '';
};
RP.stat=function(v){
  var n=P.find(this.abs(str(v)));if(!n){this.errno=2;return []}
  var m=P.modeOf(n),bits=P.modeBits(m),t=m.charAt(0);
  bits|=t==='d'?0o40000:t==='l'?0o120000:t==='c'?0o20000:t==='b'?0o60000:0o100000;
  var sz=P.fsize(n),mt=Math.floor((n.date?n.date.getTime():0)/1000),uid=n.owner==='root'?0:n.owner===P.st.user?1001:1000;
  return [2049,P.ino(n.name||''),bits,n.type==='d'?2:1,uid,uid,0,sz,mt,mt,mt,4096,Math.ceil(sz/4096)*8];
};
RP.opendir=function(pl,p){
  var n=P.find(this.abs(p));
  if(!n)return this.err(2);if(n.type!=='d')return this.err(20);if(n.prot||!P.may(n,'r'))return this.err(13);
  var d={dir:['.','..'].concat(Object.keys(n.kids)).map(toB),i:0};
  if(pl instanceof Box||pl instanceof ABox||pl instanceof HBox)pl.v=new Ref('GLOB',d);else this.dirs[str(pl)]=d;
  return 1;
};
RP.dirh=function(v){if(v instanceof Ref)return v.v;return this.dirs[str(v)]};
RP.readdir=function(v,want){var d=this.dirh(v);if(!d||!d.dir){if(this.W)this.warn('readdir() attempted on invalid dirhandle '+str(v).replace(/^main::/,''));return want===1?[]:undefined}if(want===1){var r=d.dir.slice(d.i);d.i=d.dir.length;return r}return d.i<d.dir.length?d.dir[d.i++]:undefined};
RP.unlinkF=function(L){
  var R=this,n=0;
  L.forEach(function(x){var abs=R.abs(x),nd=P.find(abs,true);if(!nd){R.errno=2;return}if(nd.type==='d'){R.errno=21;return}
    var dir=P.find(P.dirOf(abs));if(!dir||!P.mayPut(dir)||nd.ro){R.errno=nd.ro?1:13;return}R.flushFiles();P.unlink(abs);n++});
  return n;
};
RP.mkdirF=function(p){
  var abs=this.abs(p);if(P.find(abs,true))return this.err(17);
  var dir=P.find(P.dirOf(abs));if(!dir)return this.err(2);if(dir.type!=='d')return this.err(20);if(!P.mayPut(dir))return this.err(13);
  P.put(abs,'d',{owner:P.st.user,date:P.now(),mode:P.newMode('d'),kids:{}});return 1;
};
RP.rmdirF=function(p){
  var abs=this.abs(p),n=P.find(abs,true);if(!n)return this.err(2);if(n.type!=='d')return this.err(20);if(Object.keys(n.kids).length)return this.err(39);
  var dir=P.find(P.dirOf(abs));if(!dir||!P.mayPut(dir))return this.err(13);P.unlink(abs);return 1;
};
RP.renameF=function(a,b){
  var A=this.abs(a),B=this.abs(b),n=P.find(A,true);if(!n)return this.err(2);
  var da=P.find(P.dirOf(A)),db=P.find(P.dirOf(B));if(!db)return this.err(2);if(!P.mayPut(da)||!P.mayPut(db)||n.ro)return this.err(13);
  var t=P.find(B,true);if(t&&t.type==='d'&&n.type!=='d')return this.err(21);
  this.flushFiles();
  delete da.kids[P.nameOf(A)];var nm=P.nameOf(B);db.kids[nm]=n;n.name=nm;n.parent=db;return 1;
};
RP.chdir=function(p){var abs=p===undefined?P.st.home:this.abs(p),n=P.find(abs);if(!n)return this.err(2);if(n.type!=='d')return this.err(20);if(!P.may(n,'x'))return this.err(13);this.cwd=abs;return 1};

/* ================= time ================= */
RP.time=function(){return Math.floor(P.now().getTime()/1000)};
RP.ltime=function(t,want,utc){
  var x=t===undefined?this.time():nv(t),cyc=0;
  if(!(x>=-67768100567755200&&x<=67767976233316800)){ /* pp_gmtime: past TIME_LOWER_BOUND or TIME_UPPER_BOUND (a year an int holds), or NaN, it warns and gives nothing */
    if(this.W){var w=(utc?'gmtime':'localtime')+'('+(isNaN(x)?'NaN':!isFinite(x)?(x<0?'-Inf':'Inf'):BigInt(x).toString())+')';this.warn(w+' too '+(x<0?'small':'large'));this.warn(w+' failed')}
    return want===1?[]:undefined;
  }
  if(Math.abs(x)>8e12){var r=x%12622780800;if(r<0)r+=12622780800;cyc=Math.round((x-r)/12622780800);x=r} /* beyond Date's range: whole 400-year cycles of the Gregorian calendar (146097 days, whole weeks) taken off, and the years put back */
  var d=new Date(x*1000);
  var g=utc?{s:d.getUTCSeconds(),mi:d.getUTCMinutes(),h:d.getUTCHours(),md:d.getUTCDate(),mo:d.getUTCMonth(),y:d.getUTCFullYear(),wd:d.getUTCDay()}:
    {s:d.getSeconds(),mi:d.getMinutes(),h:d.getHours(),md:d.getDate(),mo:d.getMonth(),y:d.getFullYear(),wd:d.getDay()};
  var yd=Math.round((Date.UTC(g.y,g.mo,g.md)-Date.UTC(g.y,0,1))/864e5);
  g.y+=400*cyc;
  if(want===1)return [g.s,g.mi,g.h,g.md,g.mo,g.y-1900,g.wd,yd,0];
  function p(n){return n<10?'0'+n:''+n}
  return P.days[g.wd]+' '+P.months[g.mo]+' '+(g.md<10?' ':'')+g.md+' '+p(g.h)+':'+p(g.mi)+':'+p(g.s)+' '+g.y;
};
RP.strftime=function(f,L){
  var s=toInt(L[0]),mi=toInt(L[1]),h=toInt(L[2]),md=toInt(L[3]),mo=toInt(L[4]),y=toInt(L[5])+1900,d=new Date(y,mo,md,h,mi,s);
  function p(n,w){return String(n).padStart(w||2,'0')}
  var FN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],FM=['January','February','March','April','May','June','July','August','September','October','November','December'];
  return str(f).replace(/%([a-zA-Z%])/g,function(a,c){
    switch(c){case 'Y':return d.getFullYear();case 'm':return p(d.getMonth()+1);case 'd':return p(d.getDate());case 'e':return String(d.getDate()).padStart(2);case 'H':return p(d.getHours());
      case 'M':return p(d.getMinutes());case 'S':return p(d.getSeconds());case 'y':return p(d.getFullYear()%100);case 'a':return P.days[d.getDay()];case 'A':return FN[d.getDay()];
      case 'b':case 'h':return P.months[d.getMonth()];case 'B':return FM[d.getMonth()];case 'j':return p(Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,1))/864e5)+1,3);case 'I':return p(d.getHours()%12||12);
      case 'p':return d.getHours()<12?'AM':'PM';case 'Z':return P.tz()||'UTC';case 'z':return P.zoneNum(d);
      case 'F':return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());case 'T':return p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
      case 'D':return p(d.getMonth()+1)+'/'+p(d.getDate())+'/'+p(d.getFullYear()%100);case 'R':return p(d.getHours())+':'+p(d.getMinutes());
      case 'u':return d.getDay()||7;case 'w':return d.getDay();case 's':return Math.floor(d.getTime()/1000);case 'n':return '\n';case 't':return '\t';case '%':return '%';
      case 'c':return P.dateLine(d);
    }
    return a;
  });
};

/* ================= sort, map, grep, and the modules' functions ================= */
RP.sortL=function*(L,cmp,pkg){ /* perl's sort is a merge sort: stable */
  var R=this,A=L.slice();
  if(!cmp){var S=A.map(function(v){return v===undefined?R.sw(v,'','sort'):str(v)});var idx=S.map(function(s,i){return i});idx.sort(function(x,y){return S[x]<S[y]?-1:S[x]>S[y]?1:x-y});return idx.map(function(i){return A[i]})}
  if(cmp.fast){var fs=cmp.fast;return A.map(function(v,i){return [v,i]}).sort(function(x,y){var r=fs(x[0],y[0]);return r||x[1]-y[1]}).map(function(x){return x[0]})}
  var ba=this.sv(pkg+'::a'),bb=this.sv(pkg+'::b'),oa=ba.v,ob=bb.v;
  function* c(x,y){ba.v=x;bb.v=y;var r=yield* cmp(x,y);return nv(r)}
  function* ms(a){if(a.length<2)return a;var m=a.length>>1,l=yield* ms(a.slice(0,m)),r=yield* ms(a.slice(m)),o=[],i=0,j=0;
    while(i<l.length&&j<r.length){if((yield* c(l[i],r[j]))<=0)o.push(l[i++]);else o.push(r[j++])}
    while(i<l.length)o.push(l[i++]);while(j<r.length)o.push(r[j++]);return o}
  try{return yield* ms(A)}finally{ba.v=oa;bb.v=ob}
};
RP.mapL=function*(L,f,grep){
  var u=this.sv('main::_'),old=u.v,o=[],R=this;
  try{
    for(var i=0;i<L.length;i++){
      u.v=L[i];
      var r=yield* f(i);
      if(grep){if(bool(r))o.push(L[i])}else if(Array.isArray(r)){for(var j=0;j<r.length;j++)o.push(r[j])}else o.push(r);
      if(L.src&&L.src[i]!==u.v)L.src[i]=u.v;
      if(--R.tk<0)yield R.TICK;
    }
  }finally{u.v=old}
  return o;
};
RP.TICK={k:'tick'};
RP.dumper=function(L){ /* Data::Dumper with its default Indent of 2 */
  var R=this,o='',ind=toInt(this.sv('Data::Dumper::Indent').v===undefined?2:this.sv('Data::Dumper::Indent').v),sk=bool(this.sv('Data::Dumper::Sortkeys').v),terse=bool(this.sv('Data::Dumper::Terse').v);
  function q(s){return "'"+s.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'"}
  function sc(v){if(v===undefined)return 'undef';if(typeof v==='number'&&Number.isInteger(v)&&Math.abs(v)<1e9||/^(?:0|-?[1-9]\d{0,8})$/.test(str(v)))return str(v);return q(str(v))}
  function d(v,pad,seen){
    if(!(v instanceof Ref))return sc(v);
    var bl=v.v.__pkg&&!(v.v.qr),pre=bl?'bless( ':'',post=bl?", '"+v.v.__pkg+"' )":'',np=pad+(bl?'       ':''),s;
    if(seen.indexOf(v.v)>=0)return '$VAR1';
    seen=seen.concat([v.v]);
    var nl=ind?'\n':'',sp=ind===0?'':ind===1?'  ':'';
    function inner(p0){return ind===2?p0+'  ':p0+'  '}
    if(v.t==='ARRAY'){
      if(!v.v.length)s='[]';
      else{var ip=ind===2?np+'  ':np+'  ';s='['+nl+v.v.map(function(x){return (ind?ip:'')+d(x,ip,seen)}).join(','+(ind?nl:''))+nl+(ind?np:'')+']'}
    }else if(v.t==='HASH'){
      var K=Array.from(v.v.keys());if(sk)K.sort();
      if(!K.length)s='{}';
      else{var hp=ind===2?np+'  ':np+'  ';s='{'+nl+K.map(function(k){var kk=q(k)+' => ';return (ind?hp:'')+kk+d(v.v.get(k),ind===2?hp+' '.repeat(kk.length):hp,seen)}).join(','+(ind?nl:''))+nl+(ind?np:'')+'}'}
    }else if(v.t==='CODE')s='sub { "DUMMY" }';
    else if(v.v.qr)s='qr/'+v.v.qr.src+'/'+v.v.qr.fl;
    else s='\\'+d(v.v.v,pad+' ',seen);
    return pre+s+post;
  }
  L.forEach(function(v,i){var name='$VAR'+(i+1);if(terse)o+=d(v,'',[])+'\n';else{var p0=ind===2?' '.repeat(name.length+3):ind===1?'':'';o+=name+' = '+d(v,ind===2?p0:'',[])+';'+(ind?'\n':'')}});
  return o;
};

/* ================= reading the program into a tree ================= */
function PErr(msg){this.msg=msg}
var NAMED_UNARY=new Set(['defined','ref','scalar','lc','uc','lcfirst','ucfirst','length','chr','ord','int','abs','sqrt','log','exp','sin','cos','hex','oct','rand','srand','exists','delete','each','keys','values','shift','pop','chdir','rmdir','readline','close','umask','undef','study','pos','quotemeta','fc','sleep','localtime','gmtime','alarm','caller','chroot','readlink','lock','exit','chomp','chop','closedir','readdir','rewinddir','fileno','eof','lstat','stat','uc','evalbytes','getc','require','dbmclose','lcfirst','local']);
var LIST_OPS=new Set(['print','printf','say','push','unshift','splice','join','split','sprintf','die','warn','reverse','unlink','open','binmode','seek','read','pack','unpack','system','exec','kill','mkdir','utime','chmod','chown','select','bless','return','wait','waitpid','substr','index','rindex','atan2','sort','map','grep','opendir','rename','sprintf','link','symlink','printf','syswrite','sysread','truncate','glob','time','times','wantarray','local','my','our','not','formline','vec','crypt','sprintf','lc','keys','tell','flock','pipe','socket','sysopen','exists','delete','defined','undef']);
var NOARG=new Set(['time','times','wait','wantarray','fork','getppid','getlogin','__SUB__','break']);
var FTESTS='erwxoRWXOezsfdlpSbcugktTBAMC';
var KEYWORDS=new Set(['if','unless','while','until','for','foreach','else','elsif','continue','sub','package','use','no','my','our','local','state','return','last','next','redo','goto','do','eval','and','or','not','xor','x','lt','gt','le','ge','eq','ne','cmp','q','qq','qw','qr','qx','m','s','tr','y','print','printf','say','sort','map','grep','BEGIN','END','__END__','__DATA__','__PACKAGE__','__FILE__','__LINE__','__SUB__','wantarray','format','require','undef','defined','exists','delete','scalar','split','open','close']);
var BLOCKFNS=new Set(['first','any','all','none','notall','reduce','reductions','sum_by','max_by','min_by','sort_by','uniq_by','pairmap','pairgrep','first_index','firstidx','lastval','lastidx']);

function Parser(src,file,known,line0){
  this.s=src;this.i=0;this.file=file;this.known=known||new Set();this.rm=[];this.lastTok=0;this.data=null;this.l0=line0!==undefined?line0:1;this.lc={p:0,l:0};
}
var PP=Parser.prototype;
PP.lineAt=function(p){
  var c=this.lc;if(p<c.p){c.p=0;c.l=0}
  var s=this.s,n=c.l;for(var j=c.p;j<p&&j<s.length;j++)if(s.charCodeAt(j)===10)n++;
  c.p=p;c.l=n;var extra=0;this.rm.forEach(function(r){if(r.at<=p)extra+=r.n});
  return n+this.l0+extra;
};
PP.line=function(){return this.lineAt(this.i)};
PP.ws=function(){
  var s=this.s;
  for(;;){
    var c=s.charAt(this.i);
    if(c===' '||c==='\t'||c==='\n'||c==='\r'||c==='\f'){this.i++;continue}
    if(c==='#'){while(this.i<s.length&&s.charAt(this.i)!=='\n')this.i++;continue}
    if(c==='='&&(this.i===0||s.charAt(this.i-1)==='\n')&&/[A-Za-z]/.test(s.charAt(this.i+1))){ /* POD, to =cut */
      var m=/\n=cut\b[^\n]*(\n|$)/g;m.lastIndex=this.i;var r=m.exec(s);this.i=r?r.index+r[0].length:s.length;continue;
    }
    return;
  }
};
PP.peek=function(){this.ws();return this.s.charAt(this.i)};
PP.at=function(t){this.ws();return this.s.startsWith(t,this.i)};
PP.eat=function(t){if(this.at(t)){this.lastTok=this.i;this.i+=t.length;return true}return false};
PP.atOp=function(t,not){ /* t here, and none of the longer operators in not */
  if(!this.at(t))return false;
  for(var k=0;k<(not||[]).length;k++)if(this.s.startsWith(not[k],this.i))return false;
  return true;
};
PP.wordAt=function(){this.ws();var m=/^(?:::)?[A-Za-z_]\w*(?:(?:::|')[A-Za-z_]\w*)*(?:::)?/.exec(this.s.slice(this.i,this.i+256));return m?m[0]:null};
PP.isWord=function(w){this.ws();if(!this.s.startsWith(w,this.i))return false;var c=this.s.charAt(this.i+w.length);return !/[\w:]/.test(c)||c===':'&&this.s.charAt(this.i+w.length+1)!==':'};
PP.eatWord=function(w){if(this.isWord(w)){this.lastTok=this.i;this.i+=w.length;return true}return false};
PP.err=function(msg){
  if(msg)throw new PErr(msg+' at '+this.file+' line '+this.line()+'.');
  this.ws();
  if(this.i>=this.s.length)throw new PErr('syntax error at '+this.file+' line '+this.lineAt(this.i)+', at EOF');
  var m=/^(\w+|\$\w+|\S)/.exec(this.s.slice(this.i)),end=this.i+(m?m[0].length:1);
  var st=this.lastTok<this.i&&this.s.slice(this.lastTok,this.i).indexOf('\n')<0?this.lastTok:this.i;
  var near=this.s.slice(st,end);
  throw new PErr('syntax error at '+this.file+' line '+this.lineAt(this.i)+', near "'+near+'"');
};
PP.expect=function(t){if(!this.eat(t)){if(this.i>=this.s.length&&/[}\])]/.test(t)){this.ws();if(this.i>=this.s.length){if(t===')')this.err();var le=this.lineAt(this.s.replace(/\s+$/,'').length);throw new PErr('Missing right curly or square bracket at '+this.file+' line '+le+', at end of line\nsyntax error at '+this.file+' line '+le+', at EOF')}}this.err()}};
function node(k,o,ln){o=o||{};o.k=k;if(ln!==undefined)o.ln=ln;return o}

/* ---- statements ---- */
PP.program=function(){
  var L=this.stmts(true);
  this.ws();if(this.i<this.s.length){if(this.s.charAt(this.i)==='}'){var st=this.lastTok<this.i&&this.s.slice(this.lastTok,this.i).indexOf('\n')<0?this.lastTok:this.i;throw new PErr('Unmatched right curly bracket at '+this.file+' line '+this.line()+', at end of line\nsyntax error at '+this.file+' line '+this.line()+', near "'+this.s.slice(st,this.i+1)+'"')}this.err()}
  return L;
};
PP.stmts=function(top){
  var L=[];
  for(;;){
    this.ws();
    if(this.i>=this.s.length||this.s.charAt(this.i)==='}')break;
    var st=this.statement();
    if(st===null)break;
    if(st)L.push(st);
  }
  return L;
};
PP.block=function(){this.expect('{');var b=this.stmts();this.expect('}');return b};
PP.statement=function(){ /* a statement, with the label before it (glabel) for goto */
  var ls=this.labs||(this.labs=[]);ls.push(null);
  var r;try{r=this.statement0()}finally{var lab=ls.pop()}
  if(r&&lab)r.glabel=lab;
  return r;
};
PP.statement0=function(){
  this.ws();var ln=this.line(),c=this.s.charAt(this.i);
  if(c===';'){this.i++;return false}
  if(c==='{'&&!/^\{\s*(\w+|'[^']*'|"[^"]*"|\$\w+)\s*(=>|,)/.test(this.s.slice(this.i,this.i+200))&&!/^\{\s*\}/.test(this.s.slice(this.i,this.i+10))){var b=this.block();return node('bare',{body:b},ln)}
  var w=this.wordAt(),label=null;
  if(w&&!KEYWORDS.has(w)&&/^[A-Za-z_]\w*$/.test(w)){
    var rest=this.s.slice(this.i+w.length,this.i+w.length+3);
    if(/^\s*:(?!:)/.test(rest)&&!/^\s*:\s*$/.test(rest)&&w!=='default'){this.i+=w.length;this.ws();this.i++;label=w;this.labs[this.labs.length-1]=w;this.ws();w=this.wordAt();ln=this.line();
      if(this.peek()==='{'){var bb=this.block();return node('bare',{body:bb,label:label},ln)}}
  }
  if(w==='__END__'||w==='__DATA__'){var nl=this.s.indexOf('\n',this.i);this.data=nl<0?'':this.s.slice(nl+1);this.i=this.s.length;return null}
  if(w==='if'||w==='unless'){this.i+=w.length;return this.ifStmt(w,ln)}
  if(w==='while'||w==='until'){this.i+=w.length;this.expect('(');var cond=this.peek()===')'?null:this.expr();this.expect(')');var body=this.block(),cont=null;if(this.eatWord('continue'))cont=this.block();return node('while',{until:w==='until',cond:cond,body:body,cont:cont,label:label},ln)}
  if(w==='for'||w==='foreach'){this.i+=w.length;return this.forStmt(label,ln)}
  if(w==='sub'){var save=this.i;this.i+=3;var nm=this.wordAt();if(nm){this.i+=nm.length;return this.subDef(nm,ln)}this.i=save}
  if(w==='package'){this.i+=7;var pn=this.wordAt();if(!pn)this.err();this.i+=pn.length;this.ws();var ver=/^v?\d[\d._]*/.exec(this.s.slice(this.i));if(ver)this.i+=ver[0].length;if(this.peek()==='{'){var pb=this.block();return node('package',{name:pn,body:pb},ln)}this.expect(';');return node('package',{name:pn},ln)}
  if(w==='use'||w==='no'){this.i+=w.length;return this.useStmt(w==='no',ln)}
  if(w==='BEGIN'||w==='END'||w==='INIT'||w==='CHECK'||w==='UNITCHECK'){var save2=this.i;this.i+=w.length;if(this.peek()==='{'){var b2=this.block();return node(w==='END'?'endblock':'bare',{body:b2},ln)}this.i=save2}
  if(w==='format')return this.formatDef(ln);
  var e=this.expr(),st;
  st=this.modifiers(node('expr',{e:e},ln),ln);
  this.ws();
  if(!this.eat(';')){var ch=this.s.charAt(this.i);if(ch!=='}'&&this.i<this.s.length)this.err()}
  return st;
};
PP.formatDef=function(ln){ /* format NAME =, its lines, and a . alone: each picture line with fields is followed by the line of what fills them */
  this.i+=6;this.ws();var name=this.wordAt()||'STDOUT';if(this.wordAt())this.i+=name.length;
  this.ws();if(this.s.charAt(this.i)!=='=')this.err();
  var nl=this.s.indexOf('\n',this.i);if(nl<0)nl=this.s.length;this.i=nl+1;
  var lines=[],L0=this.lineAt(this.i);
  for(;;){
    if(this.i>=this.s.length)this.err('Format not terminated');
    var e=this.s.indexOf('\n',this.i);if(e<0)e=this.s.length;var l=this.s.slice(this.i,e),at=this.lineAt(this.i);this.i=Math.min(this.s.length,e+1);
    if(/^\.\s*$/.test(l))break;
    if(/^#/.test(l))continue;
    if(/[@^]/.test(l)){
      var e2=this.s.indexOf('\n',this.i);if(e2<0)e2=this.s.length;var argl=this.s.slice(this.i,e2),aln=this.lineAt(this.i);this.i=Math.min(this.s.length,e2+1);
      var sub=new Parser(argl.replace(/^\s*\{([\s\S]*)\}\s*$/,'$1'),this.file,this.known,aln),args=[];
      sub.ws();if(sub.i<sub.s.length){var ex=sub.expr();args=ex.k==='list'&&!ex.paren?ex.items:[ex]}
      lines.push({pic:l,args:args});
    }else lines.push({pic:l,args:null});
  }
  return node('format',{name:name,lines:lines},ln);
};
PP.modifiers=function(st,ln){
  var w=this.wordAt();
  if(w==='if'||w==='unless'){this.i+=w.length;var c=this.expr();return node('if',{conds:[{neg:w==='unless',c:c,body:[st]}],els:null,mod:true},ln)}
  if(w==='while'||w==='until'){this.i+=w.length;var c2=this.expr();if(st.e&&st.e.k==='doblock')return node('dowhile',{body:st.e.body,cond:c2,until:w==='until'},ln);return node('while',{until:w==='until',cond:c2,body:[st],mod:true},ln)}
  if(w==='for'||w==='foreach'){this.i+=w.length;var l=this.expr();return node('foreach',{v:null,list:l,body:[st],mod:true},ln)}
  return st;
};
PP.ifStmt=function(w,ln){
  var conds=[],els=null;
  this.expect('(');var c=this.expr();this.expect(')');conds.push({neg:w==='unless',c:c,body:this.block()});
  for(;;){
    if(this.eatWord('elsif')){this.expect('(');var c2=this.expr();this.expect(')');conds.push({neg:false,c:c2,body:this.block()});continue}
    if(this.eatWord('else')){els=this.block()}
    break;
  }
  return node('if',{conds:conds,els:els},ln);
};
PP.forStmt=function(label,ln){
  var v=null;
  var w=this.wordAt();
  if(w==='my'||w==='our'||w==='state'){this.i+=w.length;this.ws();if(this.s.charAt(this.i)!=='$')this.err();this.i++;var nm=this.wordAt();if(!nm)this.err();this.i+=nm.length;v={decl:w,name:nm}}
  else if(this.peek()==='$'){this.i++;var nm2=this.wordAt();if(!nm2)this.err();this.i+=nm2.length;v={decl:null,name:nm2}}
  this.expect('(');
  if(!v){
    if(this.peek()===';'){this.i++;return this.cfor(null,label,ln)}
    var e=this.expr();
    if(this.peek()===';'){this.i++;return this.cfor(e,label,ln)}
    this.expect(')');var body=this.block(),cont=null;if(this.eatWord('continue'))cont=this.block();
    return node('foreach',{v:null,list:e,body:body,label:label,cont:cont},ln);
  }
  var l=this.peek()===')'?node('list',{items:[]}):this.expr();this.expect(')');
  var b=this.block(),ct=null;if(this.eatWord('continue'))ct=this.block();
  return node('foreach',{v:v,list:l,body:b,label:label,cont:ct},ln);
};
PP.cfor=function(init,label,ln){
  var cond=this.peek()===';'?null:this.expr();this.expect(';');
  var step=this.peek()===')'?null:this.expr();this.expect(')');
  return node('cfor',{init:init,cond:cond,step:step,body:this.block(),label:label},ln);
};
PP.subDef=function(name,ln){
  var sig=this.sigOrProto();
  this.ws();while(this.s.charAt(this.i)===':'&&this.s.charAt(this.i+1)!==':'){this.i++;this.wordAt();var a=this.wordAt();if(a)this.i+=a.length;this.ws()}
  if(this.peek()===';'){this.i++;return false} /* a forward declaration */
  var b=this.block();
  return node('subdef',{name:name,body:b,sig:sig},ln);
};
PP.sigOrProto=function(){
  if(this.peek()!=='(')return null;
  var e=this.s.indexOf(')',this.i),t=this.s.slice(this.i+1,e);
  if(!/[A-Za-z_]/.test(t)){this.i=e+1;return null} /* a prototype: taken, and not used */
  this.i++;var sig=[];
  while(this.peek()!==')'){
    var c=this.s.charAt(this.i);if(!/[$@%]/.test(c))this.err();this.i++;
    var nm=this.wordAt()||'';this.i+=nm.length;var def=null;
    if(this.eat('=')||this.eat('//=')||this.eat('||=')){def=this.assign()}
    sig.push({sig:c,name:nm,def:def});
    if(!this.eat(','))break;
  }
  this.expect(')');
  return sig;
};
PP.useStmt=function(no,ln){
  this.ws();
  var ver=/^v?\d[\d._]*/.exec(this.s.slice(this.i));
  if(ver){this.i+=ver[0].length;this.expect(';');var vv=ver[0].replace(/^v/,'').split('.');var vn=vv.length>1&&ver[0].charAt(0)==='v'||vv.length>2?+vv[0]+(+(vv[1]||0))/1000:parseFloat(ver[0]);if(vn>=5.010&&!no)this.sayOn=true;return node('use',{mod:'VERSION',ver:ver[0],no:no},ln)}
  var m=this.wordAt();if(!m)this.err();this.i+=m.length;
  if(m==='feature'&&/^[^;]*(say|:5\.|:all)/.test(this.s.slice(this.i)))this.sayOn=!no;
  this.ws();var v2=/^v?\d[\d._]*\s/.exec(this.s.slice(this.i));if(v2)this.i+=v2[0].length;
  var args=null;
  if(this.peek()!==';'){args=this.expr()}
  this.ws();if(!this.eat(';')&&this.s.charAt(this.i)!=='}'&&this.i<this.s.length)this.err();
  return node('use',{mod:m,args:args,no:no},ln);
};

/* ---- expressions, from the loosest ---- */
PP.expr=function(){return this.lowOr()};
PP.lowOr=function(){
  var l=this.lowAnd();
  for(;;){
    if(this.isWord('or')){this.i+=2;l=node('logop',{op:'||',l:l,r:this.lowAnd()});continue}
    if(this.isWord('xor')){this.i+=3;l=node('xor',{l:l,r:this.lowAnd()});continue}
    return l;
  }
};
PP.lowAnd=function(){var l=this.lowNot();while(this.isWord('and')){this.i+=3;l=node('logop',{op:'&&',l:l,r:this.lowNot()})}return l};
PP.lowNot=function(){if(this.isWord('not')){this.i+=3;if(this.termEnd())return node('not',{e:node('list',{items:[]})});return node('not',{e:this.lowNot()})}return this.comma()};
PP.termEnd=function(){ /* nothing that could start an argument comes next */
  this.ws();var c=this.s.charAt(this.i),c2=this.s.charAt(this.i+1);
  if(this.i>=this.s.length||/[;)}\]:,]/.test(c))return true;
  if(c==='='&&c2!=='~')return true;
  if(c==='?'||c==='|'||c==='^'||c==='>')return true;
  if(c==='&'&&c2==='&')return true;
  if(c==='/'&&c2==='/')return true;
  if(c==='.'&&!/\d/.test(c2))return true;
  if(c==='!'&&c2==='=')return true;
  if(c==='-'&&c2==='>')return true;
  if(c==='*'&&c2==='*')return true;
  if(c==='<'&&!/^<(\$?\w*|<"?\w+"?|<'\w+'|<~\s*["']?\w+["']?)>?/.test(this.s.slice(this.i,this.i+30)))return true;
  var w=this.wordAt();
  if(w&&/^(if|unless|while|until|for|foreach|and|or|xor|x|lt|gt|le|ge|eq|ne|cmp)$/.test(w))return true;
  return false;
};
PP.comma=function(){
  var first=this.assign();
  if(!(this.at(',')||this.at('=>')))return first;
  var items=[first];
  while(this.eat(',')||this.eat('=>')){
    if(this.termEnd()&&!this.at('-'))break;
    items.push(this.assign());
  }
  return node('list',{items:items});
};
var ASSIGN_OPS=['**=','||=','&&=','//=','<<=','>>=','+=','-=','*=','/=','.=','%=','x=','|=','&=','^='];
PP.assign=function(){
  var l=this.ternary();
  this.ws();
  for(var k=0;k<ASSIGN_OPS.length;k++){var op=ASSIGN_OPS[k];if(this.s.startsWith(op,this.i)){if(op==='x='&&/\w/.test(this.s.charAt(this.i-1)))continue;this.lastTok=this.i;this.i+=op.length;return node('assign',{op:op.slice(0,-1),l:l,r:this.assign(),ln:this.line()})}}
  if(this.s.charAt(this.i)==='='&&!/[=~>]/.test(this.s.charAt(this.i+1))){this.lastTok=this.i;this.i++;return node('assign',{op:'=',l:l,r:this.assign(),ln:this.line()})}
  return l;
};
PP.ternary=function(){
  var c=this.range();
  if(this.atOp('?')){this.i++;var a=this.assign();this.expect(':');var b=this.assign();return node('cond',{c:c,a:a,b:b})}
  return c;
};
PP.range=function(){
  var l=this.orOr();
  if(this.atOp('...')){this.i+=3;return node('range',{l:l,r:this.orOr(),three:true,id:this.i})}
  if(this.atOp('..',['...'])){this.i+=2;return node('range',{l:l,r:this.orOr(),id:this.i})}
  return l;
};
PP.orOr=function(){
  var l=this.andAnd();
  for(;;){
    if(this.atOp('||',['||='])){this.i+=2;l=node('logop',{op:'||',l:l,r:this.andAnd()});continue}
    if(this.atOp('//',['//='])){this.i+=2;l=node('logop',{op:'//',l:l,r:this.andAnd()});continue}
    return l;
  }
};
PP.andAnd=function(){var l=this.bitOr();while(this.atOp('&&',['&&='])){this.i+=2;l=node('logop',{op:'&&',l:l,r:this.bitOr()})}return l};
PP.bitOr=function(){
  var l=this.bitAnd();
  for(;;){
    if(this.atOp('|',['||','|='])){this.i++;l=node('bin',{op:'|',l:l,r:this.bitAnd()});continue}
    if(this.atOp('^',['^='])){this.i++;l=node('bin',{op:'^',l:l,r:this.bitAnd()});continue}
    return l;
  }
};
PP.bitAnd=function(){var l=this.equality();while(this.atOp('&',['&&','&='])){this.i++;l=node('bin',{op:'&',l:l,r:this.equality()})}return l};
PP.equality=function(){
  var l=this.relational();
  for(;;){
    this.ws();var s=this.s,i=this.i,op=null;
    if(s.startsWith('<=>',i))op='<=>';else if(s.startsWith('==',i))op='==';else if(s.startsWith('!=',i)&&s.charAt(i+2)!=='~')op='!=';
    else{var w=this.wordAt();if(w==='eq'||w==='ne'||w==='cmp')op=w}
    if(!op)return l;
    this.lastTok=i;this.i+=op.length;l=node('bin',{op:op,l:l,r:this.relational(),ln:this.line()});
  }
};
PP.relational=function(){
  var l=this.uniop();
  for(;;){
    this.ws();var s=this.s,i=this.i,op=null;
    if(s.startsWith('<=',i)&&s.charAt(i+2)!=='>')op='<=';else if(s.startsWith('>=',i))op='>=';
    else if(s.charAt(i)==='<'&&s.charAt(i+1)!=='<'&&s.charAt(i+1)!=='=')op='<';else if(s.charAt(i)==='>'&&s.charAt(i+1)!=='>'&&s.charAt(i+1)!=='=')op='>';
    else{var w=this.wordAt();if(w==='lt'||w==='gt'||w==='le'||w==='ge')op=w}
    if(!op)return l;
    this.lastTok=i;this.i+=op.length;l=node('bin',{op:op,l:l,r:this.uniop(),ln:this.line()});
  }
};
PP.uniop=function(){return this.shift()};
PP.shift=function(){
  var l=this.additive();
  for(;;){
    if(this.atOp('<<',['<<='])&&!/^<<(["'~]|[A-Za-z_])/.test(this.s.slice(this.i,this.i+3))){this.i+=2;l=node('bin',{op:'<<',l:l,r:this.additive()});continue}
    if(this.atOp('>>',['>>='])){this.i+=2;l=node('bin',{op:'>>',l:l,r:this.additive()});continue}
    return l;
  }
};
PP.additive=function(){
  var l=this.mult();
  for(;;){
    this.ws();var s=this.s,i=this.i,c=s.charAt(i),c2=s.charAt(i+1);
    if(c==='+'&&c2!=='='&&c2!=='+'){this.lastTok=i;this.i++;l=node('bin',{op:'+',l:l,r:this.mult(),ln:this.line()});continue}
    if(c==='-'&&c2!=='='&&c2!=='-'&&c2!=='>'){this.lastTok=i;this.i++;l=node('bin',{op:'-',l:l,r:this.mult(),ln:this.line()});continue}
    if(c==='.'&&c2!=='='&&c2!=='.'){this.lastTok=i;this.i++;l=node('bin',{op:'.',l:l,r:this.mult(),ln:this.line()});continue}
    return l;
  }
};
PP.mult=function(){
  var l=this.bind();
  for(;;){
    this.ws();var s=this.s,i=this.i,c=s.charAt(i),c2=s.charAt(i+1);
    if(c==='*'&&c2!=='*'&&c2!=='='){this.lastTok=i;this.i++;l=node('bin',{op:'*',l:l,r:this.bind(),ln:this.line()});continue}
    if(c==='/'&&c2!=='/'&&c2!=='='){this.lastTok=i;this.i++;l=node('bin',{op:'/',l:l,r:this.bind(),ln:this.line()});continue}
    if(c==='%'&&c2!=='='){this.lastTok=i;this.i++;l=node('bin',{op:'%',l:l,r:this.bind(),ln:this.line()});continue}
    if(c==='x'&&(c2!=='='||s.charAt(i+2)==='=')&&!/[A-Za-z_]/.test(c2)){this.lastTok=i;this.i++;l=node('repeat',{l:l,r:this.bind()});continue}
    if(c==='x'&&/\d/.test(c2)){this.lastTok=i;this.i++;l=node('repeat',{l:l,r:this.bind()});continue}
    return l;
  }
};
PP.bind=function(){
  var l=this.unary();
  for(;;){
    this.ws();var neg=false;
    if(this.s.startsWith('=~',this.i))neg=false;else if(this.s.startsWith('!~',this.i))neg=true;else return l;
    this.lastTok=this.i;this.i+=2;var r=this.unary();
    if(r.k==='match'||r.k==='subst'||r.k==='trans'){r=Object.assign({},r,{t:l});}
    else r=node('match',{t:l,dyn:r,fl:''});
    l=neg?node('not',{e:r}):r;
  }
};
PP.unary=function(){
  this.ws();var s=this.s,i=this.i,c=s.charAt(i),c2=s.charAt(i+1);
  if(c==='!'&&c2!=='~'){this.lastTok=i;this.i++;return node('not',{e:this.unary()})}
  if(c==='~'&&c2!=='~'){this.i++;return node('bitnot',{e:this.unary()})}
  if(c==='\\'){this.i++;return node('mkref',{e:this.unary()})}
  if(c==='-'&&c2!=='-'&&c2!=='='&&c2!=='>'){
    if(FTESTS.indexOf(c2)>=0&&!/[\w]/.test(s.charAt(i+2))){this.i+=2;var w=this.wordAt();if(this.termEnd()&&!this.at('$'))return node('ftest',{op:c2,e:null});return node('ftest',{op:c2,e:this.unary()})}
    this.lastTok=i;this.i++;
    var w2=this.wordAt();if(w2&&/^[A-Za-z_]\w*$/.test(w2)&&!this.known.has(w2)&&!/^(shift|pop|length|scalar|int|abs|sqrt|ord|time|rand|hex|oct|log|exp|sin|cos|defined|keys|values)$/.test(w2)&&!/[\w(]/.test(s.charAt(this.i+w2.length))&&!/^\s*\(/.test(s.slice(this.i+w2.length))){this.i+=w2.length;return node('str',{v:'-'+w2})}
    return node('neg',{e:this.unary()});
  }
  if(c==='+'&&c2!=='+'&&c2!=='='){this.i++;return this.unary()}
  return this.pow();
};
PP.pow=function(){var l=this.incdec();if(this.atOp('**',['**='])){this.i+=2;return node('bin',{op:'**',l:l,r:this.unary(),ln:this.line()})}return l};
PP.incdec=function(){
  if(this.at('++')){this.i+=2;return node('preinc',{op:'++',e:this.incdec()})}
  if(this.at('--')){this.i+=2;return node('preinc',{op:'--',e:this.incdec()})}
  var e=this.postfix();
  if(this.s.startsWith('++',this.i)){this.i+=2;return node('postinc',{op:'++',e:e})}
  if(this.s.startsWith('--',this.i)){this.i+=2;return node('postinc',{op:'--',e:e})}
  return e;
};
PP.subscripts=function(e,arrowOnly){ /* [..] {..} -> after a term */
  for(;;){
    var s=this.s,i=this.i;
    if(s.startsWith('->',i)||(this.ws(),s.startsWith('->',this.i))){
      var save=this.i;this.i+=2;this.ws();var c=s.charAt(this.i);
      if(c==='['){this.i++;var ix=this.expr();this.expect(']');e=node('elem',{a:node('deref',{sig:'@',e:e}),i:ix});continue}
      if(c==='{'){this.i++;var key=this.hashKey();e=node('helem',{h:node('deref',{sig:'%',e:e}),key:key});continue}
      if(c==='('){if(arrowOnly){this.i=save;return e}this.i++;var args=this.peek()===')'?[]:[this.expr()];this.expect(')');e=node('callref',{code:e,args:args});continue}
      if(s.startsWith('@*',this.i)){this.i+=2;e=node('deref',{sig:'@',e:e});continue}
      if(s.startsWith('%*',this.i)){this.i+=2;e=node('deref',{sig:'%',e:e});continue}
      if(s.startsWith('$*',this.i)){this.i+=2;e=node('deref',{sig:'$',e:e});continue}
      if(s.startsWith('$#*',this.i)){this.i+=3;e=node('lastidx',{a:node('deref',{sig:'@',e:e})});continue}
      if(arrowOnly){this.i=save;return e}
      var m=null,ln=this.line();
      if(c==='$'){this.i++;var vn=this.wordAt();if(!vn)this.err();this.i+=vn.length;m=node('var',{sig:'$',name:vn})}
      else{m=this.wordAt();if(!m)this.err();this.i+=m.length}
      var margs=[];if(this.s.charAt(this.i)==='('||this.peek()==='('&&true){if(this.peek()==='('){this.i++;if(this.peek()!==')')margs=[this.expr()];this.expect(')')}}
      e=node('method',{inv:e,m:m,args:margs,ln:ln});
      continue;
    }
    this.i=i;
    var c3=s.charAt(this.i);
    if((c3==='['||c3==='{')&&(e.k==='elem'||e.k==='helem'||e.k==='callref'&&!arrowOnly)){
      if(c3==='['){this.i++;var ix2=this.expr();this.expect(']');e=node('elem',{a:node('deref',{sig:'@',e:e}),i:ix2});continue}
      this.i++;var k2=this.hashKey();e=node('helem',{h:node('deref',{sig:'%',e:e}),key:k2});continue;
    }
    if(c3==='('&&e.k==='callref'&&!arrowOnly){this.i++;var a2=this.peek()===')'?[]:[this.expr()];this.expect(')');e=node('callref',{code:e,args:a2});continue}
    return e;
  }
};
PP.postfix=function(){
  var e=this.primary();
  return this.subscripts(e);
};
PP.hashKey=function(){ /* {word} is a string; else an expression */
  this.ws();var m=/^(-?[A-Za-z_]\w*)\s*\}/.exec(this.s.slice(this.i,this.i+300));
  if(m){this.i+=m[0].length;this.lastTok=this.i-1;return node('str',{v:m[1]})}
  var e=this.expr();this.expect('}');return e;
};

/* ---- terms ---- */
PP.varName=function(){ /* after a sigil: a name, a special variable, or null */
  var s=this.s,i=this.i,c=s.charAt(i);
  if(c==='^'&&/[A-Z\[\]^_?\\]/.test(s.charAt(i+1))){this.i+=2;return '^'+s.charAt(i+1)}
  if(c==='{'&&s.charAt(i+1)==='^'){var e=s.indexOf('}',i);this.i=e+1;return s.slice(i+1,e)}
  if(/\d/.test(c)){var m=/^\d+/.exec(s.slice(i));this.i+=m[0].length;return m[0]}
  var w=/^(?:::)?[A-Za-z_]\w*(?:(?:::|')\w+)*(?:::)?/.exec(s.slice(i,i+256));
  if(w){this.i+=w[0].length;return w[0].replace(/'/g,'::')}
  if(c==='{'){var m2=/^\{\s*(\^?\w+)\s*\}/.exec(s.slice(i));if(m2&&!/^\d/.test(m2[1])||m2&&/^\d+$/.test(m2[1])){this.i+=m2[0].length;return m2[1]}return null}
  return null;
};
PP.scalarTerm=function(){ /* after $: a variable, element, or $#... */
  var s=this.s,i=this.i,ln=this.line();
  if(s.charAt(i)==='#'){
    var c=s.charAt(i+1);
    if(c==='{'){this.i+=2;var e=this.expr();this.expect('}');return node('lastidx',{a:node('deref',{sig:'@',e:e})})}
    if(c==='$'){this.i+=2;var inner=this.scalarTerm();return node('lastidx',{a:node('deref',{sig:'@',e:inner})})}
    if(/[A-Za-z_:]/.test(c)){this.i++;var nm=this.varName();return node('lastidx',{a:node('var',{sig:'@',name:nm})})}
  }
  if(s.charAt(i)==='$'&&/[A-Za-z_{$:]/.test(s.charAt(i+1))){ /* $$name: a reference's scalar, or $$name[0], $$name{k} */
    this.i++;var r=this.derefTarget();
    var c2=this.s.charAt(this.i);
    if(c2==='['){this.i++;var ix=this.expr();this.expect(']');return node('elem',{a:node('deref',{sig:'@',e:r}),i:ix})}
    if(c2==='{'){this.i++;var key=this.hashKey();return node('helem',{h:node('deref',{sig:'%',e:r}),key:key})}
    return node('deref',{sig:'$',e:r});
  }
  if(s.charAt(i)==='{'&&!/^\{\s*\^?\w+\s*\}/.test(s.slice(i))){ /* ${ expr } */
    this.i++;var ex=this.expr();this.expect('}');
    var c3=this.s.charAt(this.i);
    if(c3==='['){this.i++;var ix3=this.expr();this.expect(']');return node('elem',{a:node('deref',{sig:'@',e:ex}),i:ix3})}
    if(c3==='{'){this.i++;var k3=this.hashKey();return node('helem',{h:node('deref',{sig:'%',e:ex}),key:k3})}
    return node('deref',{sig:'$',e:ex});
  }
  var name=this.varName();
  if(name===null){
    var c4=s.charAt(i);
    if(/[&`'+!@\/\\,;.0_<>()\[\]?|~=\-:*"$]/.test(c4)&&c4!==''){this.i++;name=c4}
    else this.err();
  }
  var c5=this.s.charAt(this.i);
  if(c5==='['&&name!==']'){this.i++;var ix5=this.expr();this.expect(']');return node('elem',{a:node('var',{sig:'@',name:name}),i:ix5,ln:ln})}
  if(c5==='{'&&!/^(\$|[0-9])$/.test(name)||c5==='{'&&name==='$'&&false){this.i++;var k5=this.hashKey();return node('helem',{h:node('var',{sig:'%',name:name}),key:k5,ln:ln})}
  return node('var',{sig:'$',name:name,ln:ln});
};
PP.derefTarget=function(){ /* what comes after a sigil to be dereferenced: $name, $$name, or { expr } */
  var c=this.s.charAt(this.i);
  if(c==='{'){this.i++;var e=this.expr();this.expect('}');return e}
  if(c==='$'){this.i++;
    if(this.s.charAt(this.i)==='$'&&/[A-Za-z_{$:]/.test(this.s.charAt(this.i+1))){return node('deref',{sig:'$',e:this.derefTarget()})}
    var nm=this.varName();if(nm===null)this.err();return node('var',{sig:'$',name:nm})}
  var n=this.varName();if(n===null)this.err();return node('var',{sig:'$',name:n,sym:true});
};
PP.primary=function(){
  this.ws();
  var s=this.s,i=this.i,c=s.charAt(i),c2=s.charAt(i+1),ln=this.line();
  this.lastTok=i;
  if(i>=s.length)this.err();
  if(c==='$'){this.i++;return this.scalarTerm()}
  if(c==='@'){
    this.i++;var base;
    if(s.charAt(this.i)==='$'||s.charAt(this.i)==='{'){base=node('deref',{sig:'@',e:this.derefTarget()})}
    else{var nm=this.varName();if(nm===null){if(/[-+_]/.test(s.charAt(this.i))){nm=s.charAt(this.i);this.i++}else this.err()}base=node('var',{sig:'@',name:nm})}
    var c3=this.s.charAt(this.i);
    if(c3==='['){this.i++;var L=this.peek()===']'?node('list',{items:[]}):this.expr();this.expect(']');return node('aslice',{a:base,l:L})}
    if(c3==='{'){this.i++;var L2=this.expr();this.expect('}');var h=base.k==='var'?node('var',{sig:'%',name:base.name}):node('deref',{sig:'%',e:base.e});return node('hslice',{h:h,l:L2})}
    return base;
  }
  if(c==='%'){
    this.i++;
    if(s.charAt(this.i)==='$'||s.charAt(this.i)==='{')return node('deref',{sig:'%',e:this.derefTarget()});
    var hn=this.varName();if(hn===null){if(/[+\-!]/.test(s.charAt(this.i))){hn=s.charAt(this.i);this.i++}else this.err()}
    return node('var',{sig:'%',name:hn});
  }
  if(c==='&'){
    this.i++;this.ws();
    if(this.s.charAt(this.i)==='$'||this.s.charAt(this.i)==='{'){var code=this.derefTarget();var args=null;if(this.peek()==='('){this.i++;args=this.peek()===')'?[]:[this.expr()];this.expect(')')}return node('callref',{code:code,args:args,amp:true})}
    var fn=this.wordAt();if(!fn)this.err();this.i+=fn.length;
    var a2=null;if(this.s.charAt(this.i)==='('||this.peek()==='('){this.i++;a2=this.peek()===')'?[]:[this.expr()];this.expect(')')}
    return node('call',{name:fn,args:a2,amp:true,ln:ln});
  }
  if(c==='*'&&/[A-Za-z_{]/.test(c2)){this.i++;if(this.s.charAt(this.i)==='{'){this.i++;var ge=this.expr();this.expect('}');return node('globref',{e:ge})}var gn=this.wordAt();this.i+=gn.length;return node('glob',{name:gn})}
  if(c==='('){
    this.i++;
    if(this.peek()===')'){this.i++;var empty=node('list',{items:[],paren:true});return this.listSlice(empty)}
    var e=this.expr();this.expect(')');
    var p=e.k==='list'?Object.assign({},e,{paren:true}):node('list',{items:[e],paren:true});
    return this.listSlice(p);
  }
  if(c==='['){this.i++;var L3=this.peek()===']'?[]:[this.expr()];this.expect(']');return node('anonarray',{items:L3})}
  if(c==='{'){this.i++;var L4=this.peek()==='}'?[]:[this.expr()];this.expect('}');return node('anonhash',{items:L4})}
  if(c==='"'){this.i++;var t=this.delimited('"');return this.interpNode(t,'"')}
  if(c==="'"){this.i++;var t2=this.delimited("'");return node('str',{v:sq(t2,"'")})}
  if(c==='`'){this.i++;var t3=this.delimited('`');return node('qx',{e:this.interpNode(t3,'`')})}
  if(/\d/.test(c)||c==='.'&&/\d/.test(c2))return this.number();
  if(c==='<'){
    if(c2==='<'&&/["'~A-Za-z_]/.test(s.charAt(i+2)))return this.heredoc();
    var m=/^<(\$?[A-Za-z_]\w*|STDIN|<>|)>/.exec(s.slice(i));
    if(m){this.i+=m[0].length;var t4=m[1];if(t4==='<>'||t4==='')return node('readline',{fh:node('str',{v:'ARGV'})});if(t4.charAt(0)==='$')return node('readline',{fh:node('var',{sig:'$',name:t4.slice(1)})});return node('readline',{fh:node('str',{v:t4})})}
    var g=/^<([^<>;\n]+)>/.exec(s.slice(i));if(g){this.i+=g[0].length;return node('globf',{e:this.interpNode(g[1],'<')})}
    this.err();
  }
  if(c==='/'){this.i++;var re=this.delimited('/');return node('match',{re:this.interpNode(re,'/',true),fl:this.flags('msixpodualngc')})}
  if(c==='?'&&false){}
  if(c==='-'){return this.unary()}
  if(/[A-Za-z_:]/.test(c))return this.wordTerm(ln);
  this.err();
};
PP.listSlice=function(p){
  if(this.s.charAt(this.i)==='['||this.peek()==='['&&false){this.i++;var ix=this.expr();this.expect(']');return node('lslice',{l:p,i:ix})}
  return p;
};
PP.number=function(){
  var s=this.s.slice(this.i),m;
  if((m=/^0[xX]([0-9a-fA-F_]+)/.exec(s))){this.i+=m[0].length;return node('num',{v:norm(BigInt('0x'+m[1].replace(/_/g,'')))})}
  if((m=/^0[bB]([01_]+)/.exec(s))){this.i+=m[0].length;return node('num',{v:norm(BigInt('0b'+m[1].replace(/_/g,'')))})}
  if((m=/^0[oO]?([0-7_]+)(?![.\deE])/.exec(s))&&m[0].length>1){this.i+=m[0].length;return node('num',{v:norm(BigInt('0o'+m[1].replace(/_/g,'')))})}
  m=/^(\d[\d_]*)?(\.(?!\.)[\d_]*)?([eE][+-]?\d+)?/.exec(s);
  this.i+=m[0].length;
  var t=m[0].replace(/_/g,'');
  if(!m[2]&&!m[3]&&t.length>15)return node('num',{v:norm(BigInt(t))});
  return node('num',{v:parseFloat(t)});
};
PP.flags=function(set){var m=new RegExp('^['+set+']*').exec(this.s.slice(this.i));this.i+=m[0].length;return m[0]};
PP.delimited=function(open){ /* the text up to the closing delimiter (nested for brackets), backslashes kept */
  var close={'(':')','[':']','{':'}','<':'>'}[open]||open,depth=1,s=this.s,j=this.i,st=j;
  while(j<s.length){
    var c=s.charAt(j);
    if(c==='\\'&&j+1<s.length){j+=2;continue}
    if(c===close&&open!==close){if(--depth===0)break}
    else if(c===open&&open!==close)depth++;
    else if(c===close){break}
    j++;
  }
  if(j>=s.length){var e0=new PErr("Can't find string terminator "+(close==='"'?"'\"'":'"'+close+'"')+" anywhere before EOF at "+this.file+' line '+this.lineAt(st)+'.');e0.noexec=true;throw e0}
  this.i=j+1;
  return s.slice(st,j);
};
PP.quoteDelim=function(){ /* after q, qq, m, s...: the opening delimiter */
  var s=this.s;
  while(/[ \t\n]/.test(s.charAt(this.i)))this.i++;
  if(s.charAt(this.i)==='#'&&/\s/.test(s.charAt(this.i-1)))this.ws();
  var d=s.charAt(this.i);this.i++;return d;
};
function sq(t,d){ /* single-quoted text: only \\ and the delimiter are escapes */
  var close={'(':')','[':']','{':'}','<':'>'}[d]||d,o='';
  for(var i=0;i<t.length;i++){var c=t.charAt(i);if(c==='\\'&&i+1<t.length&&(t.charAt(i+1)==='\\'||t.charAt(i+1)===d||t.charAt(i+1)===close)){o+=t.charAt(i+1);i++}else o+=c}
  return o;
}
PP.heredoc=function(){
  var s=this.s;this.i+=2;var ind=false;if(s.charAt(this.i)==='~'){ind=true;this.i++}
  var q='"',tag;
  if(s.charAt(this.i)==='"'||s.charAt(this.i)==="'"){q=s.charAt(this.i);var e=s.indexOf(q,this.i+1);tag=s.slice(this.i+1,e);this.i=e+1}
  else{var m=/^[A-Za-z_]\w*/.exec(s.slice(this.i));tag=m[0];this.i+=tag.length}
  var nl=s.indexOf('\n',this.i);
  if(nl<0)throw new PErr("Can't find string terminator \""+tag+"\" anywhere before EOF at "+this.file+' line '+this.line()+'.');
  var lines=s.slice(nl+1).split('\n'),body=[],found=-1;
  for(var k=0;k<lines.length;k++){if((ind?lines[k].replace(/^[ \t]+/,''):lines[k])===tag){found=k;break}body.push(lines[k])}
  if(found<0)throw new PErr("Can't find string terminator \""+tag+"\" anywhere before EOF at "+this.file+' line '+this.line()+'.');
  if(ind){var pre=/^[ \t]*/.exec(lines[found])[0];body=body.map(function(l){return l.startsWith(pre)?l.slice(pre.length):l.replace(/^[ \t]+/,'')})}
  var text=body.length?body.join('\n')+'\n':'';
  var removed=lines.slice(0,found+1).join('\n').length+1;
  this.s=s.slice(0,nl+1)+s.slice(Math.min(s.length,nl+1+removed));
  this.rm.push({at:nl+1,n:found+1});this.lc={p:0,l:0};
  if(q==="'")return node('str',{v:text});
  return this.interpNode(text,'\n');
};
PP.interpNode=function(t,delim,re){
  var parts=interpParts(t,delim,re,this);
  if(parts.every(function(p){return typeof p==='string'}))return node('str',{v:parts.join('')});
  return node('interp',{parts:parts,re:!!re});
};
var ESC={n:'\n',t:'\t',r:'\r',f:'\f',b:'\b',a:'\x07',e:'\x1b'};
function interpParts(t,delim,re,par){ /* a string's literal pieces, variables, and \U \L \Q \E \u \l marks */
  var parts=[],buf='',i=0,n=t.length,close={'(':')','[':']','{':'}','<':'>'}[delim]||delim;
  function flush(){if(buf){parts.push(buf);buf=''}}
  while(i<n){
    var c=t.charAt(i);
    if(c==='\\'&&i+1<n){
      var d=t.charAt(i+1);
      if('ULQEul'.indexOf(d)>=0&&d!==''){flush();parts.push({cm:d});i+=2;continue}
      if(re){buf+='\\'+d;i+=2;continue}
      i+=2;
      if(ESC[d]!==undefined){buf+=ESC[d];continue}
      if(d==='0'||/[1-7]/.test(d)){var om=/^[0-7]{0,2}/.exec(t.slice(i))[0];buf+=String.fromCharCode(parseInt(d+om,8));i+=om.length;continue}
      if(d==='x'){if(t.charAt(i)==='{'){var e=t.indexOf('}',i);buf+=String.fromCodePoint(parseInt(t.slice(i+1,e),16)||0);i=e+1}else{var hm=/^[0-9a-fA-F]{0,2}/.exec(t.slice(i))[0];buf+=String.fromCharCode(parseInt(hm||'0',16));i+=hm.length}continue}
      if(d==='c'){buf+=String.fromCharCode(t.charCodeAt(i)&31^(t.charAt(i)==='?'?127:0));i++;continue}
      if(d==='N'&&t.charAt(i)==='{'){var e2=t.indexOf('}',i),nm=t.slice(i+1,e2);buf+=/^U\+/.test(nm)?String.fromCodePoint(parseInt(nm.slice(2),16)):'';i=e2+1;continue}
      buf+=d;continue;
    }
    if(c==='$'&&i+1<=n){
      var nx=t.charAt(i+1);
      var isVar=false;
      if(re&&(nx===''||nx===')'||nx==='|'))isVar=false;
      else if(/[A-Za-z_{]/.test(nx)||/\d/.test(nx)||nx==='$')isVar=true;
      else if(nx===':')isVar=t.charAt(i+2)===':';
      else if(!re&&/[&`'+!\/,;.0@?]/.test(nx))isVar=true;
      else if(!re&&nx==='-'&&t.charAt(i+2)==='[')isVar=true;
      else if(!re&&nx==='#'&&/[A-Za-z_{$]/.test(t.charAt(i+2)))isVar=true;
      if(isVar){var r=interpVar(t,i,re,par);if(r){flush();parts.push(r[0]);i=r[1];continue}}
      buf+=c;i++;continue;
    }
    if(c==='@'&&i+1<n&&(/[A-Za-z_{$:\d]/.test(t.charAt(i+1))||t.charAt(i+1)==='_')){ /* @5 too: the array of that name, empty, as perl interpolates it */
      var r2=interpVar(t,i,re,par);if(r2){flush();parts.push({join:r2[0]});i=r2[1];continue}
    }
    buf+=c;i++;
  }
  flush();
  return parts;
}
function arrOf(e){return e.k==='var'?node('var',{sig:'@',name:e.name}):node('deref',{sig:'@',e:e.e})}
function hashOf(e){return e.k==='var'?node('var',{sig:'%',name:e.name}):node('deref',{sig:'%',e:e.e})}
function interpVar(t,i,re,par){ /* the variable at t[i] in a string, and where it ends */
  var sub=new Parser(t,par.file,par.known,par.lineAt(par.i));
  sub.i=i+1;var sig=t.charAt(i),e;
  try{
    if(sig==='$'){
      if(t.charAt(sub.i)==='{'&&!/^\{\s*\^?\w+\s*\}/.test(t.slice(sub.i))){sub.i++;var ex=sub.expr();sub.expect('}');e=node('deref',{sig:'$',e:ex})}
      else if(t.charAt(sub.i)==='$'&&!/[A-Za-z_{$:]/.test(t.charAt(sub.i+1))){sub.i++;e=node('var',{sig:'$',name:'$'})}
      else if(t.charAt(sub.i)==='$'){e=node('deref',{sig:'$',e:sub.derefTarget()})}
      else if(t.charAt(sub.i)==='#'){var lx=sub.scalarTerm();return [lx,sub.i]}
      else{var nm=sub.varName();if(nm===null){var ch=t.charAt(sub.i);if(!/[&`'+!\/\\,;.0<>\[\]\-@?]/.test(ch))return null;sub.i++;nm=ch}e=node('var',{sig:'$',name:nm})}
    }else{
      if(t.charAt(sub.i)==='{'||t.charAt(sub.i)==='$'){e=node('deref',{sig:'@',e:sub.derefTarget()})}
      else{var an=sub.varName();if(an===null)return null;e=node('var',{sig:'@',name:an})}
    }
    /* subscripts: [..] and {..}, and -> before them */
    var first=true;
    for(;;){
      var c=t.charAt(sub.i);
      if(c==='['){
        if(re&&!/^\[(-?\d+|\$\w+|\$#?\w+(\s*[-+]\s*\d+)?)\]/.test(t.slice(sub.i)))break;
        if(/^\[\s*\]/.test(t.slice(sub.i)))break;
        sub.i++;var ix=sub.expr();sub.expect(']');
        if(first&&sig==='@'){e=node('aslice',{a:e,l:ix});first=false;break}
        e=node('elem',{a:first?arrOf(e):node('deref',{sig:'@',e:e}),i:ix});first=false;continue;
      }
      if(c==='{'){
        if(re&&/^\{\d*,?\d*\}/.test(t.slice(sub.i)))break;
        sub.i++;var k=sub.hashKey();
        if(first&&sig==='@'){e=node('hslice',{h:hashOf(e),l:k});first=false;break}
        e=node('helem',{h:first?hashOf(e):node('deref',{sig:'%',e:e}),key:k});first=false;continue;
      }
      if(!first&&(t.startsWith('->[',sub.i)||t.startsWith('->{',sub.i))||first&&sig==='$'&&(t.startsWith('->[',sub.i)||t.startsWith('->{',sub.i))){
        sub.i+=2;var c2=t.charAt(sub.i);sub.i++;
        if(c2==='['){var ix2=sub.expr();sub.expect(']');e=node('elem',{a:node('deref',{sig:'@',e:e}),i:ix2})}
        else{var k2=sub.hashKey();e=node('helem',{h:node('deref',{sig:'%',e:e}),key:k2})}
        first=false;continue;
      }
      break;
    }
  }catch(x){if(x instanceof PErr)return null;throw x}
  return [e,sub.i];
}
PP.quoteLike=function(w,ln){
  var d=this.quoteDelim(),t,close={'(':')','[':']','{':'}','<':'>'}[d]||d;
  if(w==='q'){t=this.delimited(d);return node('str',{v:sq(t,d)})}
  if(w==='qq'){t=this.delimited(d);return d==="'"?node('str',{v:t}):this.interpNode(t,d)}
  if(w==='qw'){t=this.delimited(d);var W=sq(t,d).split(/\s+/).filter(Boolean);return node('list',{items:W.map(function(x){return node('str',{v:x})}),paren:true,qw:true})}
  if(w==='qx'){t=this.delimited(d);return node('qx',{e:d==="'"?node('str',{v:t}):this.interpNode(t,d)})}
  if(w==='m'||w==='qr'){t=this.delimited(d);var fl=this.flags('msixpodualngc');var r=d==="'"?node('str',{v:t}):this.interpNode(t,d,true);return node(w==='qr'?'qr':'match',{re:r,fl:fl})}
  if(w==='s'){
    t=this.delimited(d);var rp;
    if(close!==d){this.ws();var d2=this.s.charAt(this.i);this.i++;rp=this.delimited(d2)}else rp=this.delimited(d);
    var fl2=this.flags('msixpodualngcer');
    var re2=d==="'"?node('str',{v:t}):this.interpNode(t,d,true),repl;
    if(fl2.indexOf('e')>=0){var sp=new Parser(rp,this.file,this.known,ln);var body=sp.stmts();repl=node('doblock',{body:body})}
    else repl=d==="'"?node('str',{v:rp}):this.interpNode(rp,d==='{'?'}':d);
    return node('subst',{re:re2,repl:repl,fl:fl2});
  }
  if(w==='tr'||w==='y'){
    t=this.delimited(d);var to;
    if(close!==d){this.ws();var d3=this.s.charAt(this.i);this.i++;to=this.delimited(d3)}else to=this.delimited(d);
    return node('trans',{from:t,to:to,fl:this.flags('cdsr')});
  }
};
PP.fhArg=function(){ /* a bareword file handle, if one is here */
  this.ws();var w=this.wordAt();
  if(w&&/^[A-Za-z_][\w:]*$/.test(w)&&!this.known.has(w)&&!/^(my|our|local|undef|shift|pop|scalar|sort|reverse|map|grep|join|split|sprintf|lc|uc|keys|values)$/.test(w)){
    var after=this.s.slice(this.i+w.length).replace(/^\s+/,'');
    if(!/^(\(|=>|->|::)/.test(after)){this.i+=w.length;return node('fhname',{name:w})}
  }
  return null;
};
PP.callArgs=function(){ /* (list) or a list to the end of the statement */
  this.ws();
  if(this.s.charAt(this.i)==='('){this.i++;var a=this.peek()===')'?[]:[this.expr()];this.expect(')');return {args:a,paren:true}}
  if(this.termEnd())return {args:[],paren:false};
  return {args:[this.comma()],paren:false};
};
PP.wordTerm=function(ln){
  var w=this.wordAt(),s=this.s;
  this.i+=w.length;
  var after=s.slice(this.i,this.i+3);
  if(/^\s*=>/.test(s.slice(this.i,this.i+40))&&!/::$/.test(w))return node('str',{v:w});
  if(w.slice(-2)==='::'){return node('str',{v:w.slice(0,-2)})}
  switch(w){
    case 'my':case 'our':case 'local':case 'state':return this.decl(w);
    case 'sub':{var sig=this.sigOrProto();var b=this.block();return node('anonsub',{body:b,sig:sig})}
    case 'do':{if(this.peek()==='{'){var db=this.block();return node('doblock',{body:db})}var fe=this.unaryArg();return node('func',{name:'dofile',args:[fe]})}
    case 'eval':{if(this.peek()==='{'){var eb=this.block();return node('evalblock',{body:eb})}var ea=this.unaryArg();return node('evalstr',{e:ea,ln:ln})}
    case 'q':case 'qq':case 'qw':case 'qx':case 'm':case 'qr':case 's':case 'tr':case 'y':
      if(!/^\s*(,|;|\)|=[^=~])/.test(s.slice(this.i,this.i+3))||/^\s*=[=~]/.test(s.slice(this.i,this.i+3)))return this.quoteLike(w,ln);
      break;
    case '__PACKAGE__':return node('curpkg',{});
    case '__FILE__':return node('str',{v:this.file});
    case '__LINE__':return node('num',{v:ln});
    case '__SUB__':return node('cursub',{});
    case 'wantarray':if(this.peek()==='('){this.i++;this.expect(')')}return node('wantarray',{});
    case 'print':case 'printf':case 'say':return this.printTerm(w,ln);
    case 'sort':return this.sortTerm(ln);
    case 'map':case 'grep':return this.mapTerm(w,ln);
    case 'return':{if(this.termEnd())return node('return',{e:null,ln:ln});return node('return',{e:this.comma(),ln:ln})}
    case 'last':case 'next':case 'redo':{var lb=this.wordAt();if(lb&&/^[A-Z_][A-Z0-9_]*$/.test(lb)&&!this.known.has(lb)){this.i+=lb.length}else lb=null;return node('loopctl',{op:w,label:lb,ln:ln})}
    case 'goto':{ /* goto &sub: the sub is called in place of this one, with this @_; goto LABEL is not made here */
      this.ws();
      if(this.s.charAt(this.i)==='&'){
        this.i++;var gw=this.wordAt();
        if(gw){this.i+=gw.length;return node('return',{e:node('call',{name:gw,args:null,amp:true,ln:ln}),ln:ln})}
        if(this.s.charAt(this.i)==='$'){this.i++;var gv=this.wordAt();if(gv){this.i+=gv.length;return node('return',{e:node('callref',{code:node('var',{sig:'$',name:gv}),args:null}),ln:ln})}}
      }
      var gl=this.wordAt();if(!gl)this.err();this.i+=gl.length;
      return node('goto',{label:gl,ln:ln}); /* goto LABEL: to a labelled statement of this block or one around it, in the same sub */
    }
    case 'new':{ /* new Class(args): the indirect object syntax */
      var cw=this.wordAt();
      if(cw&&/^[A-Z]/.test(cw)&&!this.known.has('new')){this.i+=cw.length;var ca=[];if(this.peek()==='('){this.i++;if(this.peek()!==')')ca=[this.expr()];this.expect(')')}return node('method',{inv:node('str',{v:cw}),m:'new',args:ca,ln:ln})}
      break;
    }
  }
  /* a class name before -> */
  if(/^\s*->/.test(s.slice(this.i,this.i+10))&&!this.known.has(w)&&!NAMED_UNARY.has(w)&&!LIST_OPS.has(w)&&!isBuiltin(w))return node('str',{v:w,cls:true});
  if(isBuiltin(w))return this.builtinTerm(w,ln);
  /* a call: to a sub defined somewhere in the program, or with parentheses */
  this.ws();
  if((BLOCKFNS.has(w)||this.known.block&&this.known.block.has(w))&&this.s.charAt(this.i)==='{'){var fb=this.block();this.eat(',');var rest=this.termEnd()?[]:[this.comma()];return node('call',{name:w,args:[node('anonsub',{body:fb})].concat(rest),ln:ln})}
  if(BLOCKFNS.has(w)&&this.s.charAt(this.i)==='('&&/^\(\s*\{/.test(this.s.slice(this.i))){this.i++;var fb2=this.block();this.eat(',');var rest2=this.peek()===')'?[]:[this.expr()];this.expect(')');return node('call',{name:w,args:[node('anonsub',{body:fb2})].concat(rest2),ln:ln})}
  if(this.s.charAt(this.i)==='('){this.i++;var a=this.peek()===')'?[]:[this.expr()];this.expect(')');return node('call',{name:w,args:a,ln:ln})}
  if(this.known.has(w)){if(this.termEnd())return node('call',{name:w,args:[],ln:ln});return node('call',{name:w,args:[this.comma()],ln:ln})}
  return node('bareword',{v:w,ln:ln});
};
var BUILTINS=new Set(['write','abs','atan2','bless','binmode','chdir','chmod','chomp','chop','chr','close','closedir','cos','crypt','defined','delete','die','each','eof','exists','exit','exp','fileno','glob','gmtime','hex','index','int','join','keys','kill','lc','lcfirst','length','local','localtime','log','lstat','mkdir','oct','open','opendir','ord','pop','pos','push','quotemeta','rand','read','readdir','readline','ref','rename','require','reverse','rindex','rmdir','scalar','select','shift','sin','sleep','splice','split','sprintf','sqrt','srand','stat','substr','system','exec','time','times','uc','ucfirst','undef','unlink','unshift','utime','values','wait','waitpid','warn','fc','lock','study','umask','getc','caller','sysread','syswrite','seek','tell','truncate','pack','unpack','vec','alarm','fork','getppid','getlogin','readlink','symlink','link','chown','rewinddir','sprintf','exists','select','dump','not','x']);
function isBuiltin(w){return BUILTINS.has(w)&&w!=='not'&&w!=='x'}
PP.unaryArg=function(){ /* a named unary operator's one argument, if any */
  this.ws();
  if(this.s.charAt(this.i)==='('){this.i++;if(this.peek()===')'){this.i++;return null}var e=this.expr();this.expect(')');return e}
  if(this.termEnd())return null;
  return this.additive();
};
PP.builtinTerm=function(w,ln){
  var args,fh=null;
  if(NOARG.has(w)){if(this.peek()==='('){this.i++;this.expect(')')}return node('func',{name:w,args:[],ln:ln})}
  if(/^(write|open|close|eof|binmode|opendir|readdir|closedir|rewinddir|fileno|select|seek|tell|flock|truncate|stat|lstat|getc|read|sysread|syswrite|chdir|readline)$/.test(w)){
    this.ws();var paren=this.s.charAt(this.i)==='(';if(paren)this.i++;
    fh=this.fhArg();
    if(fh){var rest=[];if(this.eat(','))rest=[this.comma()];if(paren)this.expect(')');return node('func',{name:w,args:[fh].concat(rest),ln:ln,paren:paren})}
    if(paren){var a0=this.peek()===')'?[]:[this.expr()];this.expect(')');return node('func',{name:w,args:a0,ln:ln,paren:true})}
    if(NAMED_UNARY.has(w)){var u0=this.unaryArg();return node('func',{name:w,args:u0?[u0]:[],ln:ln})}
    var c0=this.callArgs();return node('func',{name:w,args:c0.args,ln:ln});
  }
  if(w==='require'){var rw=this.wordAt();if(rw&&/^[A-Za-z_]/.test(rw)){this.i+=rw.length;return node('use',{mod:rw,args:null,req:true,ln:ln})}var ra=this.unaryArg();return node('func',{name:'require',args:ra?[ra]:[],ln:ln})}
  if(w==='split'){
    this.ws();var par=this.s.charAt(this.i)==='(';if(par)this.i++;
    var A=[];if(!(par&&this.peek()===')')&&(!this.termEnd()||this.s.charAt(this.i)==='/')){var cm=this.comma();A=cm.k==='list'&&!cm.paren?cm.items:[cm]}
    if(par)this.expect(')');
    return node('func',{name:'split',args:A,ln:ln});
  }
  if(NAMED_UNARY.has(w)){var u=this.unaryArg();return node('func',{name:w,args:u?[u]:[],ln:ln})}
  var c=this.callArgs();
  var L=c.args.length===1&&c.args[0].k==='list'&&!c.args[0].paren?c.args[0].items:c.args.length===1&&c.args[0].k==='list'&&c.paren?c.args[0].items:c.args;
  return node('func',{name:w,args:L,ln:ln,paren:c.paren});
};
PP.printTerm=function(w,ln){
  this.ws();var paren=false,fh=null,save=this.i;
  if(w==='say'&&!this.sayOn){ /* say without the feature is a bareword, and what follows it an operand out of place */
    var nx=this.s.charAt(this.i),kind=nx==='"'||nx==="'"?'String':/\d/.test(nx)?'Number':nx==='$'?'Scalar':nx==='@'?'Array':null;
    var tk=/^("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[\w.]+|[$@]\w+|\S)/.exec(this.s.slice(this.i)),near='say '+(tk?tk[0]:'');
    throw new PErr((kind?kind+' found where operator expected (Do you need to predeclare "say"?) at '+this.file+' line '+ln+', near "'+near+'"\n':'')+'syntax error at '+this.file+' line '+ln+', near "'+near+'"');
  }
  if(this.s.charAt(this.i)==='('){paren=true;this.i++;this.ws()}
  if(this.s.charAt(this.i)==='{'){ /* print {$fh} LIST */
    this.i++;var fe=this.expr();this.expect('}');fh=fe;
  }else{
    var bw=this.wordAt();
    if(bw&&/^[A-Z_][A-Z0-9_:]*$/.test(bw)&&!this.known.has(bw)&&!isBuiltin(bw)&&!KEYWORDS.has(bw)){
      var after=this.s.slice(this.i+bw.length,this.i+bw.length+3);
      if(!/^\s*(\(|,|=>|->|::|;)/.test(after)&&!/^\s*$/.test(after)||/^(STDOUT|STDERR|STDIN)$/.test(bw)&&!/^\s*(\(|,|=>|->)/.test(after)){this.i+=bw.length;fh=node('fhname',{name:bw})}
    }else if(this.s.charAt(this.i)==='$'){
      var m=/^\$([A-Za-z_]\w*)\s+(?=[^\s,;=.+*\/x<>?|&)\]}-]|-[^\s=>]|x\S)/.exec(this.s.slice(this.i));
      var m2=/^\$([A-Za-z_]\w*)\s+/.exec(this.s.slice(this.i));
      if(m&&!/^\$\w+\s+(x\s|eq\b|ne\b|lt\b|gt\b|le\b|ge\b|cmp\b|and\b|or\b|if\b|unless\b|for\b|foreach\b|while\b|until\b|x=)/.test(this.s.slice(this.i))){this.i+=m[0].length;fh=node('var',{sig:'$',name:m[1]})}
      else if(m2&&/^\$\w+\s+\$/.test(this.s.slice(this.i))){this.i+=m2[0].length;fh=node('var',{sig:'$',name:m2[1]})}
    }
  }
  var args=[];
  if(paren){if(this.peek()!==')')args=[this.expr()];this.expect(')')}
  else if(!this.termEnd())args=[this.comma()];
  var n=node('print',{op:w,fh:fh,args:args,ln:ln});
  if(paren&&!fh)return this.subscripts(n,true);
  return n;
};
PP.sortTerm=function(ln){
  this.ws();var paren=false;if(this.s.charAt(this.i)==='('){paren=true;this.i++;this.ws()}
  var cmp=null,cmpName=null;
  if(this.s.charAt(this.i)==='{'){cmp=this.block();this.eat(',')}
  else if(this.s.charAt(this.i)==='$'&&/^\$\w+\s+(?:[@$(]|qw\b|[A-Za-z_])/.test(this.s.slice(this.i))&&!/^\$\w+\s+(?:x|eq|ne|lt|gt|le|ge|cmp|and|or)\b/.test(this.s.slice(this.i))){this.i++;var vn=this.wordAt();this.i+=vn.length;cmpName=node('var',{sig:'$',name:vn})}
  else{var w=this.wordAt();if(w&&this.known.has(w)&&!/^\s*,/.test(this.s.slice(this.i+w.length))){this.i+=w.length;cmpName=node('str',{v:w})}}
  var args=[];
  if(paren){if(this.peek()!==')')args=[this.expr()];this.expect(')')}
  else if(!this.termEnd())args=[this.comma()];
  return node('sort',{cmp:cmp,cmpName:cmpName,args:args,ln:ln});
};
PP.mapTerm=function(w,ln){
  this.ws();var paren=false;if(this.s.charAt(this.i)==='('){paren=true;this.i++;this.ws()}
  var blk=null,ex=null,args=[];
  if(this.s.charAt(this.i)==='{'){
    /* a block, unless it is plainly an anonymous hash followed by a comma */
    var save=this.i;
    try{blk=this.block()}catch(e){if(!(e instanceof PErr))throw e;this.i=save;blk=null}
    if(blk&&this.peek()===','){this.i=save;blk=null}
    if(!blk){ex=this.assign();this.expect(',')}
    else this.eat(',');
  }else{ex=this.assign();if(!this.eat(','))this.err()}
  if(paren){if(this.peek()!==')')args=[this.expr()];this.expect(')')}
  else if(!this.termEnd())args=[this.comma()];
  return node(w,{blk:blk,ex:ex,args:args,ln:ln});
};
PP.decl=function(w){
  this.ws();var c=this.s.charAt(this.i),vars=[],paren=false;
  if(w==='local'){var e=this.postfix();if(this.at('=')&&false){}return node('local',{e:e})}
  if(c==='('){paren=true;this.i++;
    while(this.peek()!==')'){
      var sg=this.s.charAt(this.i);
      if(this.isWord('undef')){this.i+=5;vars.push(null)}
      else{if(!/[$@%]/.test(sg))this.err();this.i++;var nm=this.wordAt();if(!nm)this.err();this.i+=nm.length;vars.push({sig:sg,name:nm})}
      if(!this.eat(','))break;
    }
    this.expect(')');
  }else{
    if(!/[$@%]/.test(c)){var cls=this.wordAt();if(cls){this.i+=cls.length;this.ws();c=this.s.charAt(this.i)}if(!/[$@%]/.test(c))this.err()}
    this.i++;var n=this.wordAt();if(!n)this.err();this.i+=n.length;vars.push({sig:c,name:n});
  }
  return node('my',{decl:w,vars:vars,paren:paren,ln:this.line()});
};

/* ================= the tree as JavaScript ================= */
var UID=0;
var SPECIAL=/^(ENV|INC|ARGV|ARGVOUT|SIG|STDIN|STDOUT|STDERR|_|\d+|[^A-Za-z].*|\^.*)$/;
var J=JSON.stringify;
function Comp(o){
  this.file=o.file;this.W=!!o.warn;this.sV=!!o.strict;this.sR=!!o.strict;this.sS=!!o.strict;this.say=!!o.say;
  this.pkg=o.pkg||'main';this.scopes=[{vars:new Map(o.scope?Object.entries(o.scope):[]),fn:0}];
  this.fns=[{temps:[],loops:[],level:0,outer:false}];
  this.gnames=new Map();this.gdecl=[];this.prologue=[];this.hoisted=[];this.errs=[];this.decls=[];this.uses=new Map();this.known=o.known||new Set();this.ln=1;
  this.locals=0;
}
var CP=Comp.prototype;
CP.error=function(m){this.errs.push(m+' at '+this.file+' line '+this.ln+'.')};
CP.fn=function(){return this.fns[this.fns.length-1]};
CP.tmp=function(){var t='t'+(++UID);this.fn().temps.push(t);return t};
CP.push=function(){this.scopes.push({vars:new Map(),fn:this.fns.length-1,pkg:this.pkg})};
CP.pop=function(){var s=this.scopes.pop();this.pkg=s.pkg};
CP.lookup=function(key){
  for(var i=this.scopes.length-1;i>=0;i--){var v=this.scopes[i].vars.get(key);if(v!==undefined){
    if(i>0&&this.scopes[i].fn<this.fns.length-1)for(var f=this.scopes[i].fn+1;f<this.fns.length;f++)this.fns[f].outer=true;
    return v}}
  return null;
};
CP.declare=function(sig,name,kind){
  var js;
  if(kind==='our'){js=this.global(sig,name,true);this.scopes[this.scopes.length-1].vars.set(sig+name,js);return js}
  js='L'+(++UID);
  this.scopes[this.scopes.length-1].vars.set(sig+name,js);
  var init=sig==='$'?'new Box(undefined)':sig==='@'?'[]':'new Map()';
  if(kind==='state'){this.gdecl.push(js+'='+init);return js}
  var hz=this.hoist&&this.hoist[this.hoist.length-1];
  if(hz&&hz.fn===this.fns.length-1){hz.names.push(js);this.decls[this.decls.length-1].push(js+'='+init+';');} /* in a block goto may go round: declared before it */
  else this.decls[this.decls.length-1].push('let '+js+'='+init+';');
  return js;
};
CP.full=function(name){
  if(name.indexOf('::')>=0)return name.replace(/^::/,'main::').replace(/^main::main::/,'main::');
  if(SPECIAL.test(name))return 'main::'+name;
  return this.pkg+'::'+name;
};
CP.global=function(sig,name,ours){
  var f=this.full(name),k=sig+f,g=this.gnames.get(k);
  if(!ours&&!this.sV&&!SPECIAL.test(name)&&name!=='a'&&name!=='b'){var u=this.uses.get(f);if(!u)this.uses.set(f,{n:1,ln:this.ln,sig:sig});else u.n++}
  if(ours){var u2=this.uses.get(f);if(u2)u2.n+=2;else this.uses.set(f,{n:2})}
  if(g)return g;
  g='G'+(++UID);this.gnames.set(k,g);
  this.gdecl.push(g+'=R.'+(sig==='$'?'sv':sig==='@'?'av':'hv')+'('+J(f)+')');
  return g;
};
CP.strictCheck=function(sig,name){
  if(this.sV&&name.indexOf('::')<0&&!SPECIAL.test(name)&&!(sig==='$'&&(name==='a'||name==='b')))
    this.error('Global symbol "'+sig+name+'" requires explicit package name (did you forget to declare "my '+sig+name+'"?)');
};
CP.container=function(sig,name){ /* the JS for @name or %name (sig @ or %) */
  if(sig==='@'){if(name==='_'&&this.fns.length>1&&this.inSub())return 'A';if(name==='-')return 'R.mStart()';if(name==='+')return 'R.mEnd()'}
  if(sig==='%'&&name==='+')return 'R.named()';
  var v=this.lookup(sig+name);if(v)return v;
  this.strictCheck(sig,name);
  return this.global(sig,name);
};
CP.inSub=function(){for(var i=this.fns.length-1;i>0;i--)if(this.fns[i].sub)return true;return false};
CP.scalarVar=function(name){ /* [JS for its value, JS for its box or null] */
  if(/^[1-9]\d*$/.test(name))return ['R.cap('+name+')',null];
  switch(name){case '&':return ['R.cap(0)',null];case '`':return ['R.pre()',null];case "'":return ['R.post()',null];case '+':return ['R.lastParen()',null];case '!':return ['R.errv()',null]}
  var v=this.lookup('$'+name);
  if(!v){this.strictCheck('$',name);v=this.global('$',name)}
  return [v+'.v',v];
};
function vname(n){ /* how perl names a variable in its warnings */
  if(!n)return '';
  if(n.k==='var'&&n.sig==='$'&&!/^\d+$/.test(n.name))return '$'+n.name.replace(/^main::/,'');
  if(n.k==='elem'&&n.a.k==='var')return n.i.k==='num'?'$'+n.a.name+'['+str(n.i.v)+']':'within @'+n.a.name;
  if(n.k==='helem'&&n.h.k==='var')return n.key.k==='str'?'$'+n.h.name+'{"'+n.key.v+'"}':n.key.k==='var'&&n.key.sig==='$'?{dyn:'"$'+n.h.name+'{\\""+str(KEY)+"\\"}"',key:n.key}:'within %'+n.h.name;
  return '';
}
CP.vn=function(n){var v=vname(n);if(v&&typeof v==='object')return v.dyn.replace('KEY',this.S(v.key));return J(v)};
CP.N=function(n,op){ /* a number */
  if(n.k==='num')return lit(n.v);
  if(n.k==='neg'&&n.e.k==='num')return lit(-n.e.v);
  var c=this.S(n);
  return this.W?'R.nw('+c+','+this.vn(n)+','+J(op)+')':'num('+c+')';
};
CP.Str=function(n,op){
  if(n.k==='str')return J(n.v);
  var c=this.S(n);
  return this.W?'R.sw('+c+','+this.vn(n)+','+J(op)+')':'str('+c+')';
};
function lit(v){if(typeof v==='bigint')return v+'n';if(v!==v)return 'NaN';if(v===Infinity)return 'Infinity';if(v===-Infinity)return '-Infinity';if(Object.is(v,-0))return '-0';return String(v)}
CP.S=function(n){return this.ex(n,'S')};
CP.L=function(n){return this.ex(n,'L')};
CP.want=function(ctx){return ctx==='L'?'1':ctx==='S'?'0':'void 0'};
CP.listOf=function(items){ /* the items in list context as one array */
  var self=this,parts=items.map(function(x){return self.L(x)});
  if(!parts.length)return '[]';
  if(parts.length===1)return parts[0];
  var allS=parts.every(function(p){return /^\[[\s\S]*\]$/.test(p)&&balanced(p.slice(1,-1))});
  if(allS)return '['+parts.map(function(p){return p.slice(1,-1)}).join(',')+']';
  return '[].concat('+parts.join(',')+')';
};
function balanced(s){var d=0,q=null;for(var i=0;i<s.length;i++){var c=s.charAt(i);if(q){if(c==='\\'){i++;continue}if(c===q)q=null;continue}if(c==='"'||c==="'"){q=c;continue}if(c==='['||c==='('||c==='{')d++;else if(c===']'||c===')'||c==='}'){d--;if(d<0)return false}}return d===0}
CP.fresh=function(n){var c=this.L(n);if(/^(L|G)\d+$|^A$/.test(c)||/^R\.(da|dav)\(/.test(c))return c+'.slice()';return c};
function argList(args){if(!args)return [];if(args.length===1&&args[0].k==='list'&&!args[0].qw)return args[0].items;return args}
CP.argsCode=function(args){return this.listOf(argList(args))};

/* containers: @ and % as JS arrays and Maps; lv: make what is not there (autovivification) */
CP.arr=function(n,lv){
  if(n.k==='var')return this.container('@',n.name);
  if(n.k==='deref'){var e=n.e;if(e.k==='var'&&e.sym)return this.container('@',e.name);if(lv&&this.placeable(e))return 'R.dav('+this.place(e)+','+this.sR+')';return 'R.da('+this.S(e)+','+this.sR+')'}
  if(n.k==='my'){this.ex(n,'V');return this.lookup('@'+n.vars[0].name)}
  return 'R.da('+this.S(n)+','+this.sR+')';
};
CP.hash=function(n,lv){
  if(n.k==='var')return this.container('%',n.name);
  if(n.k==='deref'){var e=n.e;if(e.k==='var'&&e.sym)return this.container('%',e.name);if(lv&&this.placeable(e))return 'R.dhv('+this.place(e)+','+this.sR+')';return 'R.dh('+this.S(e)+','+this.sR+')'}
  if(n.k==='my'){this.ex(n,'V');return this.lookup('%'+n.vars[0].name)}
  return 'R.dh('+this.S(n)+','+this.sR+')';
};
CP.key=function(k){if(k.k==='str')return J(k.v);if(k.k==='num')return J(str(k.v));if(k.k==='list'&&!k.paren&&k.items.length>1){var s=this;return '['+k.items.map(function(x){return s.Str(x,'hash element')}).join(',')+'].join(str(R.sv("main::;").v))'}return this.Str(k,'hash element')};
CP.placeable=function(n){return n.k==='var'&&n.sig==='$'||n.k==='elem'||n.k==='helem'||n.k==='deref'&&n.sig==='$'||n.k==='my'&&n.vars.length===1&&n.vars[0]&&n.vars[0].sig==='$'};
CP.place=function(n){ /* JS for a box-like thing with .v */
  switch(n.k){
    case 'var':if(n.sig==='$'){var sv=this.scalarVar(n.name);return sv[1]||'new Box('+sv[0]+')'}break;
    case 'elem':return 'R.ae('+this.arr(n.a,true)+','+this.S(n.i)+')';
    case 'helem':return 'R.he('+this.hash(n.h,true)+','+this.key(n.key)+')';
    case 'deref':if(n.sig==='$'){if(n.e.k==='var'&&n.e.sym)return this.scalarVar(n.e.name)[1];return this.placeable(n.e)?'R.dsv('+this.place(n.e)+','+this.sR+')':'R.ds('+this.S(n.e)+','+this.sR+')'}break;
    case 'my':if(n.vars.length===1&&n.vars[0].sig==='$'){var c=this.ex(n,'V');return n.decl==='our'?this.lookup('$'+n.vars[0].name):this.lookup('$'+n.vars[0].name)}break;
    case 'assign':{var t=this.tmp();if(n.op==='='&&!this.isListLhs(n.l)){var p=this.place(n.l),r=this.S(n.r);return '('+t+'='+p+','+t+'.v='+r+','+t+')'}return '('+this.ex(n,'V')+','+this.place(n.l)+')'}
    case 'local':return this.localPlace(n.e);
    case 'list':if(n.items.length===1)return this.place(n.items[0]);break;
    case 'func':
      if(n.name==='substr'){var A=argList(n.args);return 'R.substrBox('+this.place(A[0])+','+this.N(A[1],'substr')+','+(A[2]?this.N(A[2],'substr'):'undefined')+')'}
      if(n.name==='pos'){var A2=argList(n.args);return 'R.pos('+(A2[0]?this.place(A2[0]):this.scalarVar('_')[1])+')'}
      if(n.name==='local'){return this.localPlace(argList(n.args)[0])}
      break;
    case 'lastidx':return 'R.lastIdx('+this.arr(n.a,true)+')';
    case 'cond':return '(bool('+this.S(n.c)+')?'+this.place(n.a)+':'+this.place(n.b)+')';
  }
  return 'new Box('+this.S(n)+')';
};
CP.localPlace=function(e){
  this.locals++;
  if(e.k==='var'&&e.sig==='$')return 'R.local('+this.place(e)+')';
  if(e.k==='helem')return 'R.localHE('+this.hash(e.h,true)+','+this.key(e.key)+')';
  if(e.k==='elem')return 'R.localAE('+this.arr(e.a,true)+','+this.S(e.i)+')';
  return 'R.local('+this.place(e)+')';
};
CP.isListLhs=function(l){
  if(l.k==='my')return l.paren||l.vars[0]&&l.vars[0].sig!=='$';
  if(l.k==='local')return this.isListLhs(l.e);
  if(l.k==='list')return true;
  if(l.k==='var')return l.sig!=='$';
  if(l.k==='deref')return l.sig!=='$';
  return l.k==='aslice'||l.k==='hslice';
};
CP.lvItems=function(l){ /* the places of a list on the left of = */
  var self=this,out=[];
  function one(x){
    if(x===null){out.push('null');return}
    if(x.k==='my'){self.ex(x,'V');x.vars.forEach(function(v){if(!v){out.push('null');return}var js=self.lookup(v.sig+v.name);out.push(v.sig==='$'?js:v.sig==='@'?'{A:'+js+'}':'{H:'+js+'}')});return}
    if(x.k==='local'){var e=x.e;if(e.k==='list'){e.items.forEach(function(i){one({k:'local',e:i})});return}self.locals++;if(e.k==='var'&&e.sig==='@'){out.push('{A:R.localA('+self.arr(e)+')}');return}if(e.k==='var'&&e.sig==='%'){out.push('{H:R.localH('+self.hash(e)+')}');return}out.push(self.localPlace(e));return}
    if(x.k==='list'){x.items.forEach(one);return}
    if(x.k==='var'&&x.sig==='@'||x.k==='deref'&&x.sig==='@'){out.push('{A:'+self.arr(x,true)+'}');return}
    if(x.k==='var'&&x.sig==='%'||x.k==='deref'&&x.sig==='%'){out.push('{H:'+self.hash(x,true)+'}');return}
    if(x.k==='aslice'){out.push('...R.aplaces('+self.arr(x.a,true)+','+self.L(x.l)+')');return}
    if(x.k==='hslice'){out.push('...R.hplaces('+self.hash(x.h,true)+','+self.L(x.l)+')');return}
    if(x.k==='func'&&x.name==='undef'&&!argList(x.args).length){out.push('null');return}
    out.push(self.place(x));
  }
  one(l);
  return out;
};
CP.assign=function(n,ctx){
  var l=n.l,op=n.op,self=this;
  if(op==='='){
    if(l.k==='my'&&l.decl==='state'&&!l.paren&&l.vars[0].sig==='$'){var r0=this.S(n.r);var js0=this.declare('$',l.vars[0].name,'state');return '('+js0+'.init?'+js0+'.v:('+js0+'.init=true,'+js0+'.v='+r0+'))'}
    if(this.isListLhs(l)){
      var r=this.L(n.r),t=this.tmp();
      var single=l.k==='my'&&!l.paren?l:l.k==='var'||l.k==='deref'?l:null;
      if(single&&(single.k==='my'?single.vars[0].sig:single.sig)==='@'){var a=single.k==='my'?(this.ex(single,'V'),this.lookup('@'+single.vars[0].name)):this.arr(single,true);return ctx==='S'?'('+t+'='+r+',R.aassign('+a+','+t+'),'+t+'.length)':'R.aassign('+a+','+r+')'}
      if(single&&(single.k==='my'?single.vars[0].sig:single.sig)==='%'){var h=single.k==='my'?(this.ex(single,'V'),this.lookup('%'+single.vars[0].name)):this.hash(single,true);return ctx==='S'?'('+t+'='+r+',R.hassign('+h+','+t+'),'+t+'.length)':ctx==='L'?'R.hlist(R.hassign('+h+','+r+'))':'R.hassign('+h+','+r+')'}
      if(l.k==='local'&&l.e.k==='var'&&l.e.sig==='@'){this.locals++;return 'R.aassign(R.localA('+this.arr(l.e)+'),'+r+')'}
      if(l.k==='local'&&l.e.k==='var'&&l.e.sig==='%'){this.locals++;return 'R.hassign(R.localH('+this.hash(l.e)+'),'+r+')'}
      var P2=this.lvItems(l);
      var code='R.lassign(['+P2.join(',')+'],'+r+')';
      return ctx==='L'?'('+t+'='+r+',R.lassign(['+P2.join(',')+'],'+t+'),'+t+')':code;
    }
    var rv=this.S(n.r);
    if(l.k==='my'&&l.vars[0].sig==='$'){this.ex(l,'V');var js=this.lookup('$'+l.vars[0].name);if(n.r.k==='func'&&n.r.name==='open'){}return wrapL('('+js+'.v='+rv+')',ctx)}
    if(l.k==='var'&&l.sig==='$'){var sv=this.scalarVar(l.name);if(sv[1])return wrapL('('+sv[1]+'.v='+rv+')',ctx)}
    if(l.k==='func'&&l.name==='substr'){var A=argList(l.args);return wrapL('R.substrSet('+this.place(A[0])+','+this.N(A[1],'substr')+','+(A[2]?this.N(A[2],'substr'):'undefined')+','+rv+')',ctx)}
    var t2=this.tmp();
    return wrapL('('+t2+'='+rv+','+this.place(l)+'.v='+t2+')',ctx);
  }
  if(this.isListLhs(l)&&(l.k==='var'||l.k==='deref')&&(op==='x'||op==='.')){var a2=this.arr(l,true);if(op==='x')return 'R.aassign('+a2+',R.lrepeat('+a2+','+this.N(n.r,'repeat (x)')+'))'}
  var p=this.tmp(),pc=this.place(l),r2;
  switch(op){
    case '||':return wrapL('(bool(('+p+'='+pc+').v)?'+p+'.v:('+p+'.v='+this.S(n.r)+'))',ctx);
    case '&&':return wrapL('(!bool(('+p+'='+pc+').v)?'+p+'.v:('+p+'.v='+this.S(n.r)+'))',ctx);
    case '//':return wrapL('((('+p+'='+pc+').v)!==undefined?'+p+'.v:('+p+'.v='+this.S(n.r)+'))',ctx);
    case '.':return wrapL('(('+p+'='+pc+').v=str('+p+'.v)+'+this.Str(n.r,'concatenation (.) or string')+')',ctx);
    case 'x':return wrapL('(('+p+'='+pc+').v=R.repeat('+p+'.v,'+this.N(n.r,'repeat (x)')+'))',ctx);
  }
  var fn={'+':'add','-':'sub','*':'mul','/':'div','%':'mod','**':'pow'}[op];
  var opn={'+':'addition (+)','-':'subtraction (-)','*':'multiplication (*)','/':'division (/)','%':'modulus (%)','**':'exponentiation (**)'}[op];
  r2=this.N(n.r,opn);
  if(fn)return wrapL('(('+p+'='+pc+').v='+fn+'(num('+p+'.v),'+r2+'))',ctx);
  return wrapL('(('+p+'='+pc+').v=bitop('+J(op)+','+p+'.v,'+r2+'))',ctx);
};
function wrapL(c,ctx){return ctx==='L'?'['+c+']':c}

/* the match operators: the pattern as a JS string expression */
CP.reSrc=function(re){
  if(!re)return '""';
  if(re.k==='str')return J(re.v);
  if(re.k==='interp')return this.interp(re,true);
  return 'R.reSrc('+this.S(re)+')';
};
CP.interp=function(n,re){
  var self=this,frames=[{m:null,segs:[]}],pend=null;
  function push(code){var f=frames[frames.length-1];if(pend){code=(pend==='u'?'R.ucfirst(':'R.lcfirst(')+code+')';pend=null}f.segs.push(code)}
  function close(){var f=frames.pop(),c=f.segs.length?f.segs.join('+'):'""';c=f.m==='U'?'R.uc('+c+')':f.m==='L'?'R.lc('+c+')':'quotemeta('+c+')';if(f.pend){c=(f.pend==='u'?'R.ucfirst(':'R.lcfirst(')+c+')'}frames[frames.length-1].segs.push(c)}
  n.parts.forEach(function(p){
    if(typeof p==='string'){push(J(p));return}
    if(p.cm){
      if(p.cm==='E'){if(frames.length>1)close();return}
      if(p.cm==='u'||p.cm==='l'){pend=p.cm;return}
      if(frames.length>1&&frames[frames.length-1].m!=='Q'&&p.cm!=='Q')close();
      frames.push({m:p.cm,segs:[],pend:pend});pend=null;return;
    }
    if(p.join){var lst=self.L(p.join);push('R.interp('+lst+')');return}
    var inQ=frames.some(function(f){return f.m==='Q'});
    if(re&&!inQ)push('R.reSrc('+self.S(p)+')');
    else push(self.W?'R.sw('+self.S(p)+','+self.vn(p)+',"concatenation (.) or string")':'str('+self.S(p)+')');
  });
  while(frames.length>1)close();
  var s=frames[0].segs;
  return s.length?'('+s.join('+')+')':'""';
};
CP.matchCode=function(n,ctx){
  var tg=n.t||{k:'var',sig:'$',name:'_'},fl=n.fl||'',src=n.dyn?this.reSrc(n.dyn):this.reSrc(n.re);
  var box='null';
  if(fl.indexOf('g')>=0&&ctx!=='L'&&this.placeable(tg)&&tg.k!=='my')box=this.place(tg);
  var c='R.match('+this.S(tg)+','+src+','+J(fl)+','+(ctx==='L'?1:0)+','+box+')';
  return c;
};

/* ---- expressions ---- */
CP.ex=function(n,ctx){
  var self=this,c;
  if(n.ln)this.ln=n.ln;
  switch(n.k){
    case 'num':return wrapL(lit(n.v),ctx);
    case 'str':return wrapL(J(n.v),ctx);
    case 'interp':return wrapL(this.interp(n,false),ctx);
    case 'var':
      if(n.sig==='$'){var sv=this.scalarVar(n.name);return wrapL(sv[0],ctx)}
      if(n.sig==='@'){c=this.container('@',n.name);return ctx==='L'?c:c+'.length'}
      c=this.container('%',n.name);return ctx==='L'?'R.hlist('+c+')':c+'.size';
    case 'elem':{
      var ai=n.i.k==='num'?lit(n.i.v):this.S(n.i);
      if(n.i.k==='list'&&!n.i.paren&&n.i.items.length>1){}
      return wrapL('R.ai('+this.arr(n.a,true)+','+ai+')',ctx);
    }
    case 'helem':return wrapL(this.hash(n.h,true)+'.get('+this.key(n.key)+')',ctx);
    case 'aslice':c='R.aslice('+this.arr(n.a,false)+','+this.L(n.l)+')';return ctx==='L'?c:'R.last('+c+')';
    case 'hslice':c='R.hslice('+this.hash(n.h,false)+','+this.L(n.l)+')';return ctx==='L'?c:'R.last('+c+')';
    case 'lslice':c='R.lslice('+this.L(n.l)+','+this.L(n.i)+')';return ctx==='L'?c:'R.last('+c+')';
    case 'lastidx':return wrapL('('+this.arr(n.a,false)+'.length-1)',ctx);
    case 'deref':
      if(n.sig==='$'){if(n.e.k==='var'&&n.e.sym)return wrapL(this.scalarVar(n.e.name)[0],ctx);return wrapL('R.ds('+this.S(n.e)+','+this.sR+').v',ctx)}
      if(n.sig==='@'){c=this.arr(n,ctx==='L'&&false);return ctx==='L'?c:c+'.length'}
      c=this.hash(n,false);return ctx==='L'?'R.hlist('+c+')':c+'.size';
    case 'my':{
      n.vars.forEach(function(v){if(v&&!self.lookup('\u0000'+v.sig+v.name+n.ln)){}});
      var js=n.vars.map(function(v){if(!v)return null;var j=self.declare(v.sig,v.name,n.decl);return {v:v,j:j}});
      if(ctx==='V')return '';
      if(ctx==='L')return '[].concat('+js.map(function(x){return !x?'[undefined]':x.v.sig==='$'?'['+x.j+'.v]':x.v.sig==='@'?x.j:'R.hlist('+x.j+')'}).join(',')+')';
      var lst=js[js.length-1];return !lst?'undefined':lst.v.sig==='$'?lst.j+'.v':lst.v.sig==='@'?lst.j+'.length':lst.j+'.size';
    }
    case 'local':{
      var e=n.e;
      if(e.k==='var'&&e.sig==='@'){this.locals++;return ctx==='L'?'R.localA('+this.arr(e)+')':'(R.localA('+this.arr(e)+'),0)'}
      if(e.k==='var'&&e.sig==='%'){this.locals++;return '(R.localH('+this.hash(e)+'),'+(ctx==='L'?'[])':'0)')}
      if(e.k==='list'){var ps=this.lvItems(n);return ctx==='L'?'(['+ps.join(',')+'],[])':'(['+ps.join(',')+'],undefined)'}
      return wrapL(this.localPlace(e)+'.v',ctx);
    }
    case 'assign':return this.assign(n,ctx);
    case 'list':
      if(ctx==='L')return this.listOf(n.items);
      if(!n.items.length)return 'undefined';
      if(n.items.length===1)return this.ex(n.items[0],ctx);
      return '('+n.items.map(function(x,i){return self.ex(x,i<n.items.length-1?'V':ctx)||'0'}).join(',')+')';
    case 'anonarray':return wrapL('new Ref("ARRAY",'+this.freshList(n.items)+')',ctx);
    case 'anonhash':return wrapL('new Ref("HASH",R.hassign(new Map(),'+this.listOf(argList(n.items))+'))',ctx);
    case 'anonsub':return wrapL('new Ref("CODE",'+this.subFn(n,'__ANON__')+')',ctx);
    case 'mkref':return this.mkref(n.e,ctx);
    case 'glob':return wrapL('new Glob('+J(n.name)+','+J(this.full(n.name))+')',ctx);
    case 'globref':return wrapL('R.fh('+this.S(n.e)+','+J(this.pkg)+',true)',ctx);
    case 'bareword':
      if(this.known.has(n.v))return this.ex(node('call',{name:n.v,args:[],ln:n.ln}),ctx); /* a sub a module imported before this line (use POSIX; ... WNOHANG) */
      if(this.sS)this.error('Bareword "'+n.v+'" not allowed while "strict subs" in use');
      return wrapL(J(n.v),ctx);
    case 'fhname':return wrapL(J(n.name),ctx);
    case 'curpkg':return wrapL(J(this.pkg),ctx);
    case 'cursub':return wrapL('new Ref("CODE",R.curSub)',ctx);
    case 'wantarray':return wrapL('(W===1?1:W===0?0:undefined)',ctx);
    case 'logop':{
      var t=this.tmp();
      if(n.op==='&&')return ctx==='L'?'(bool('+t+'='+this.S(n.l)+')?'+this.L(n.r)+':['+t+'])':'(bool('+t+'='+this.S(n.l)+')?'+this.ex(n.r,ctx==='V'?'V':'S')+':'+t+')';
      if(n.op==='||')return ctx==='L'?'(bool('+t+'='+this.S(n.l)+')?['+t+']:'+this.L(n.r)+')':'(bool('+t+'='+this.S(n.l)+')?'+t+':'+this.ex(n.r,ctx==='V'?'V':'S')+')';
      return ctx==='L'?'(('+t+'='+this.S(n.l)+')!==undefined?['+t+']:'+this.L(n.r)+')':'(('+t+'='+this.S(n.l)+')!==undefined?'+t+':'+this.S(n.r)+')';
    }
    case 'xor':return wrapL('(bool('+this.S(n.l)+')!==bool('+this.S(n.r)+')?1:NO)',ctx);
    case 'not':return wrapL('(bool('+this.S(n.e)+')?NO:1)',ctx);
    case 'neg':if(n.e.k==='num')return wrapL(lit(typeof n.e.v==='bigint'?norm(-n.e.v):-n.e.v),ctx);return wrapL('R.neg('+this.S(n.e)+')',ctx);
    case 'bitnot':return wrapL('bitop("~",'+this.S(n.e)+')',ctx);
    case 'preinc':return wrapL((n.op==='++'?'R.inc(':'R.dec(')+this.place(n.e)+')',ctx);
    case 'postinc':return wrapL((n.op==='++'?'R.postinc(':'R.postdec(')+this.place(n.e)+')',ctx);
    case 'cond':{var cc='bool('+this.S(n.c)+')';return '('+cc+'?'+(this.ex(n.a,ctx)||'0')+':'+(this.ex(n.b,ctx)||'0')+')'}
    case 'range':
      if(ctx==='L')return 'R.range('+this.S(n.l)+','+this.S(n.r)+')';
      return 'R.flip('+n.id+',function(){return '+this.S(n.l)+'},function(){return '+this.S(n.r)+'},'+!!n.three+','+(n.l.k==='num')+','+(n.r.k==='num')+')';
    case 'repeat':
      if(ctx==='L'&&n.l.k==='list'&&n.l.paren)return 'R.lrepeat('+this.L(n.l)+','+this.N(n.r,'repeat (x)')+')';
      return wrapL('R.repeat('+this.Str(n.l,'repeat (x)')+','+this.N(n.r,'repeat (x)')+')',ctx);
    case 'bin':return wrapL(this.bin(n),ctx);
    case 'match':{
      if(n.k==='match'&&ctx!=='L')return this.matchCode(n,'S');
      return this.matchCode(n,ctx);
    }
    case 'qr':return wrapL('R.qr('+this.reSrc(n.re)+','+J(n.fl)+')',ctx);
    case 'subst':{
      var tg=n.t||{k:'var',sig:'$',name:'_'},rp;
      if(n.repl.k==='doblock')rp=this.genBody(n.repl.body,'S');
      else rp='function*(){return '+this.S(n.repl)+'}';
      var pl=n.fl.indexOf('r')>=0?'new Box('+this.S(tg)+')':this.place(tg);
      return wrapL('(yield* R.subst('+pl+','+this.reSrc(n.re)+','+J(n.fl)+','+rp+'))',ctx);
    }
    case 'trans':{
      var tg2=n.t||{k:'var',sig:'$',name:'_'};
      var pl2=n.fl.indexOf('r')>=0?'new Box('+this.S(tg2)+')':this.place(tg2);
      return wrapL('R.tr('+pl2+','+J(n.from)+','+J(n.to)+','+J(n.fl)+')',ctx);
    }
    case 'readline':{var fh=n.fh.k==='str'?'R.fh('+J(n.fh.v)+','+J(this.pkg)+',true)':this.S(n.fh);return '(yield* R.readline('+fh+','+(ctx==='L'?1:0)+'))'}
    case 'globf':c='R.globF('+this.S(n.e)+')';return ctx==='L'?c:'R.globNext('+c+','+n.e.ln+')';
    case 'ftest':return wrapL('R.ftest('+J(n.op)+','+(n.e?(n.e.k==='bareword'?J(n.e.v):this.S(n.e)):this.scalarVar('_')[0])+')',ctx);
    case 'doblock':return '(yield* ('+this.genBody(n.body,null,true)+')('+this.want(ctx)+'))';
    case 'evalblock':return '(yield* R.evalB('+this.genBody(n.body,null,true)+','+this.want(ctx)+'))';
    case 'evalstr':{
      var snap={};this.scopes.forEach(function(s){s.vars.forEach(function(v,k){snap[k]=v})});
      return '(yield* eval(R.evalSrc('+(n.e?this.S(n.e):this.scalarVar('_')[0])+','+J(snap)+','+J(this.pkg)+','+J({sV:this.sV,sR:this.sR,sS:this.sS,W:this.W,say:this.say})+','+this.ln+'))('+this.want(ctx)+'))';
    }
    case 'qx':return '(yield* R.qx('+this.S(n.e)+','+(ctx==='L'?1:0)+'))';
    case 'call':return this.call(n,ctx);
    case 'callref':{
      var code='R.dc('+this.S(n.code)+','+this.sR+')';
      var args=n.args===null?'A':this.argsCode(n.args);
      return '(yield* R.call('+code+','+args+','+this.want(ctx)+'))';
    }
    case 'method':{
      var inv=n.inv.k==='str'?J(n.inv.v):this.S(n.inv);
      var m=typeof n.m==='string'?J(n.m):this.S(n.m);
      return '(yield* R.method('+inv+','+m+','+this.argsCode(n.args)+','+this.want(ctx)+','+J(this.pkg)+'))';
    }
    case 'print':return wrapL(this.print(n),ctx);
    case 'sort':return this.sort(n,ctx);
    case 'map':case 'grep':return this.mapgrep(n,ctx);
    case 'func':return this.func(n,ctx);
    case 'return':return 'R.die("Can\'t return outside a subroutine")';
    case 'loopctl':return 'R.die("Can\'t \\"'+n.op+'\\" outside a loop block")';
    case 'use':return this.use(n)||'0';
  }
  throw new Error('cannot compile '+n.k);
};
CP.freshList=function(items){var c=this.listOf(argList(items));if(/^(L|G)\d+$|^A$/.test(c)||/^R\.(da|dav)\(/.test(c))return c+'.slice()';if(/^R\.hlist|^\[|^\[\]\.concat|^R\.range|^R\.aslice|^R\.hslice|^R\.lslice|^\(yield\*/.test(c))return c;return '('+c+').slice()'};
CP.mkref=function(e,ctx){
  var self=this;
  switch(e.k){
    case 'var':if(e.sig==='$')return wrapL('new Ref("SCALAR",'+this.place(e)+')',ctx);if(e.sig==='@')return wrapL('new Ref("ARRAY",'+this.arr(e)+')',ctx);return wrapL('new Ref("HASH",'+this.hash(e)+')',ctx);
    case 'deref':if(e.sig==='@')return wrapL('new Ref("ARRAY",'+this.arr(e,true)+')',ctx);if(e.sig==='%')return wrapL('new Ref("HASH",'+this.hash(e,true)+')',ctx);return wrapL('new Ref("SCALAR",'+this.place(e)+')',ctx);
    case 'call':if(e.amp&&e.args===null)return wrapL('new Ref("CODE",R.sub('+J(this.full(e.name))+'))',ctx);break;
    case 'elem':case 'helem':return wrapL('new Ref("SCALAR",'+this.place(e)+')',ctx);
    case 'my':{this.ex(e,'V');if(e.vars.length===1){var v=e.vars[0],j=this.lookup(v.sig+v.name);return wrapL('new Ref('+J(v.sig==='$'?'SCALAR':v.sig==='@'?'ARRAY':'HASH')+','+j+')',ctx)}
      var R2=e.vars.map(function(v){var j=self.lookup(v.sig+v.name);return 'new Ref('+J(v.sig==='$'?'SCALAR':v.sig==='@'?'ARRAY':'HASH')+','+j+')'});return ctx==='L'?'['+R2.join(',')+']':R2[R2.length-1]}
    case 'list':if(e.paren){
      var parts=e.items.map(function(x){if(x.k==='var'&&x.sig==='@')return self.arr(x)+'.map(function(v,i,a){return new Ref("SCALAR",new ABox(a,i))})';return '['+self.mkref(x,'S')+']'});
      var lc=parts.length?'[].concat('+parts.join(',')+')':'[]';return ctx==='L'?lc:'R.last('+lc+')'}
      break;
    case 'glob':return wrapL('new Ref("GLOB",R.fh('+J(e.name)+','+J(this.pkg)+',true))',ctx);
    case 'anonsub':return wrapL('new Ref("REF",new Box('+this.S(e)+'))',ctx);
  }
  return wrapL('new Ref("SCALAR",new Box('+this.S(e)+'))',ctx);
};
var CMPOPS={'==':'==','!=':'!=','<':'<','>':'>','<=':'<=','>=':'>='},SCMP={eq:'===',ne:'!==',lt:'<',gt:'>',le:'<=',ge:'>='};
var OPNAME={'+':'addition (+)','-':'subtraction (-)','*':'multiplication (*)','/':'division (/)','%':'modulus (%)','**':'exponentiation (**)','==':'numeric eq (==)','!=':'numeric ne (!=)','<':'numeric lt (<)','>':'numeric gt (>)','<=':'numeric le (<=)','>=':'numeric ge (>=)','<=>':'numeric comparison (<=>)',
  eq:'string eq',ne:'string ne',lt:'string lt',gt:'string gt',le:'string le',ge:'string ge',cmp:'string comparison (cmp)','.':'concatenation (.) or string','&':'bitwise and (&)','|':'bitwise or (|)','^':'bitwise xor (^)','<<':'left bitshift (<<)','>>':'right bitshift (>>)'};
CP.bin=function(n){
  var op=n.op,on=OPNAME[op];
  switch(op){
    case '+':return 'add('+this.N(n.l,on)+','+this.N(n.r,on)+')';
    case '-':return 'sub('+this.N(n.l,on)+','+this.N(n.r,on)+')';
    case '*':return 'mul('+this.N(n.l,on)+','+this.N(n.r,on)+')';
    case '/':return 'div('+this.N(n.l,on)+','+this.N(n.r,on)+')';
    case '%':return 'mod('+this.N(n.l,on)+','+this.N(n.r,on)+')';
    case '**':return 'pow('+this.N(n.l,on)+','+this.N(n.r,on)+')';
    case '.':return '('+this.Str(n.l,on)+'+'+this.Str(n.r,on)+')';
    case '<=>':return 'R.ncmp('+this.N(n.l,on)+','+this.N(n.r,on)+')';
    case 'cmp':return 'R.scmp('+this.Str(n.l,on)+','+this.Str(n.r,on)+')';
    case '&':case '|':case '^':case '<<':case '>>':return 'bitop('+J(op)+','+this.N(n.l,on)+','+this.N(n.r,on)+')';
  }
  if(CMPOPS[op])return '('+this.N(n.l,on)+CMPOPS[op]+this.N(n.r,on)+'?1:NO)';
  if(SCMP[op])return '('+this.Str(n.l,on)+SCMP[op]+this.Str(n.r,on)+'?1:NO)';
  throw new Error('op '+op);
};
CP.aliasArgs=function(args){ /* a sub's @_ is its arguments themselves: what can be assigned to goes with the value, so that $_[0] = ... and for (@_) change them */
  var self=this,L=argList(args);
  function one(x){if(x.k==='var'&&x.sig==='$')return !!self.scalarVar(x.name)[1];return x.k==='elem'||x.k==='helem'||x.k==='var'&&x.sig==='@'}
  if(!L.some(one))return this.listOf(L);
  return 'R.alias(['+L.map(function(x){if(!one(x))return '{l:'+self.listOf([x])+'}';if(x.k==='var'&&x.sig==='@')return '{a:'+self.arr(x,true)+'}';return '{p:'+self.place(x)+'}'}).join(',')+'])';
};
CP.call=function(n,ctx){
  var name=this.full(n.name);
  var args=n.args===null?'A':this.aliasArgs(n.args);
  return '(yield* R.call(R.sub('+J(name)+'),'+args+','+this.want(ctx)+'))';
};
CP.fhCode=function(f){
  if(!f)return 'null';
  if(f.k==='fhname'||f.k==='bareword')return J(this.fhName(f.name||f.v));
  if(f.k==='str')return J(this.fhName(f.v));
  return this.S(f);
};
CP.fhName=function(nm){return /^(STDIN|STDOUT|STDERR|ARGV|ARGVOUT|DATA)$/.test(nm)&&nm!=='DATA'?nm:nm.indexOf('::')>=0?nm:(nm==='DATA'?this.pkg+'::DATA':this.pkg+'::'+nm)};
CP.print=function(n){
  var self=this,args=argList(n.args);
  if(n.op==='say'&&!this.say){this.errs.push('String found where operator expected (Do you need to predeclare "say"?) at '+this.file+' line '+(n.ln||this.ln)+', near "say "');}
  var L=args.length?this.listOf(args):'['+this.scalarVar('_')[0]+']';
  var fh=this.fhCode(n.fh);
  if(n.op==='printf')return 'R.printf('+fh+','+L+')';
  var nm='';
  if(this.W&&args.length&&args.every(function(a){return a.k==='var'&&a.sig==='$'||a.k==='elem'||a.k==='helem'||a.k==='str'||a.k==='interp'}))nm=',['+args.map(function(a){return self.vn(a)}).join(',')+']';
  return 'R.print('+fh+','+L+','+(n.op==='say')+nm+')';
};
CP.sort=function(n,ctx){
  var L=this.listOf(argList(n.args)),cmp='null';
  if(n.cmp){
    var fast=null;
    if(n.cmp.length===1&&n.cmp[0].k==='expr'){
      var save=this.scopes;this.push();var top=this.scopes[this.scopes.length-1];top.vars.set('$a','xa');top.vars.set('$b','xb');
      var w=this.W;var code=this.S(n.cmp[0].e);this.pop();
      if(code.indexOf('yield')<0)fast='{fast:function(x,y){var xa={v:x},xb={v:y};return nv('+code+')}}';
    }
    cmp=fast||this.genBody(n.cmp,'S');
  }else if(n.cmpName){
    cmp=n.cmpName.k==='str'?'function*(){return yield* R.call(R.sub('+J(this.full(n.cmpName.v))+'),[],0)}':'function*(){return yield* R.call(R.dc('+this.S(n.cmpName)+'),[],0)}';
  }
  var c='(yield* R.sortL('+L+','+cmp+','+J(this.pkg)+'))';
  return ctx==='L'?c:c+'.length';
};
CP.mapgrep=function(n,ctx){
  var args=argList(n.args),L=this.listOf(args),body;
  if(args.length===1&&(args[0].k==='var'&&args[0].sig==='@'||args[0].k==='deref'&&args[0].sig==='@')){var t=this.tmp();L='('+t+'='+this.arr(args[0],true)+'.slice(),'+t+'.src='+this.arr(args[0],true)+','+t+')'}
  if(n.blk)body=this.genBody(n.blk,n.k==='map'?'L':'S');
  else body='function*(){return '+this.ex(n.ex,n.k==='map'?'L':'S')+'}';
  var c='(yield* R.mapL('+L+','+body+','+(n.k==='grep')+'))';
  return ctx==='L'?c:c+'.length';
};

/* a block as a generator: its last statement's value is what it gives (fixed: L or S; else the W it is called with) */
CP.genBody=function(stmts,fixed,ownW){
  this.fns.push({temps:[],loops:[],level:this.fns.length,outer:false,closure:true});
  this.push();
  var body=this.stmts(stmts,true);
  this.pop();
  var f=this.fns.pop();
  if(f.outer&&this.fns.length>1)this.fn().outer=true;
  var head=f.temps.length?'var '+f.temps.join(',')+';':'';
  if(fixed)return 'function*(){var W='+(fixed==='L'?1:0)+';'+head+body+'}';
  return 'function*(W){'+head+body+'}';
};
CP.subFn=function(n,name){
  this.fns.push({temps:[],loops:[],level:this.fns.length,outer:false,sub:true});
  this.push();
  var pre='';
  if(n.sig){
    var self=this,min=n.sig.filter(function(p){return p.sig==='$'&&!p.def}).length,max=n.sig.some(function(p){return p.sig!=='$'})?-1:n.sig.length;
    this.decls.push([]);
    var as=n.sig.map(function(p,i){
      if(p.sig==='$'){var d=p.def?self.S(p.def):'undefined';var j=p.name?self.declare('$',p.name,'my'):null;return j?j+'.v=A.length>'+i+'?A['+i+']:'+d+';':''}
      var j2=p.name?self.declare(p.sig,p.name,'my'):null;if(!j2)return '';return p.sig==='@'?'R.aassign('+j2+',A.slice('+i+'));':'R.hassign('+j2+',A.slice('+i+'));';
    });
    var dl=this.decls.pop();
    pre=dl.join('')+'if(A.length<'+min+')R.die("Too few arguments for subroutine \''+name+'\' (got "+A.length+"; expected '+(max<0?'at least ':max===min?'':'at least ')+min+')");'+(max>=0?'if(A.length>'+max+')R.die("Too many arguments for subroutine \''+name+'\' (got "+A.length+"; expected '+(max===min?'':'at most ')+max+')");':'')+as.join('');
  }
  var body=this.stmts(n.body,true);
  this.pop();
  var f=this.fns.pop();
  if(f.outer&&this.fns.length>1)this.fn().outer=true;
  n.outer=f.outer;
  var head=f.temps.length?'var '+f.temps.join(',')+';':'';
  return 'R.nm(function*(A,W){'+head+pre+body+'},'+J(name)+')';
};

/* ---- statements ---- */
CP.stmts=function(L,tail){
  var self=this,out=[],savePkg=this.pkg;
  var hasLocal=hasLocalIn(L);
  var lastReal=-1;for(var i=L.length-1;i>=0;i--){if(L[i].k!=='subdef'&&L[i].k!=='endblock'&&L[i].k!=='use'&&L[i].k!=='nop'){lastReal=i;break}}
  var at=null;L.forEach(function(st,i){if(st&&st.glabel){at=at||{};if(!Object.prototype.hasOwnProperty.call(at,st.glabel))at[st.glabel]=i}});
  var gf=null;if(at){var F=this.fn();F.gotos=F.gotos||[];gf={at:at,pc:this.tmp(),g:'g'+(++UID),names:[],fn:this.fns.length-1};F.gotos.push(gf);(this.hoist=this.hoist||[]).push(gf)}
  L.forEach(function(st,i){out.push(self.stmt(st,tail&&i===lastReal))});
  if(gf){this.fn().gotos.pop();this.hoist.pop()}
  this.pkg=savePkg;
  var code=gf?(gf.names.length?'let '+gf.names.join(',')+';':'')+gf.pc+'=0;'+gf.g+':for(;;){'+this.tick()+'switch('+gf.pc+'){'+out.map(function(c,i){return 'case '+i+':'+c}).join('\n')+'}break}':out.join('\n'); /* labels to go to: the statements as cases, goto sets which and goes round */
  if(hasLocal){var m=this.tmp();code=m+'=R.LS.length;try{'+code+'}finally{R.unwind('+m+')}'}
  return code;
};
function hasLocalIn(x){ /* a local in these statements (not inside a sub of theirs): they put things back as they end */
  if(!x||typeof x!=='object')return false;
  if(Array.isArray(x))return x.some(hasLocalIn);
  if(x.k==='local'||x.k==='func'&&x.name==='local')return true;
  if(x.k==='subdef'||x.k==='anonsub'||x.k==='doblock'||x.k==='evalblock'||x.k==='endblock')return false;
  for(var k in x)if(k!=='k'&&x[k]&&typeof x[k]==='object'&&hasLocalIn(x[k]))return true;
  return false;
}
CP.block=function(L,tail){this.push();var c=this.stmts(L,tail);this.pop();return c};
function isCtl(n){return n&&(n.k==='loopctl'||n.k==='return'||n.k==='goto'||n.k==='logop'&&isCtl(n.r)||n.k==='cond'&&(isCtl(n.a)||isCtl(n.b)))}
CP.ctl=function(n){ /* last, next, redo, return, and those behind or/and/?: */
  if(n.k==='return'){
    if(!this.inSub()&&!this.fn().closure)return 'R.die("Can\'t return outside a subroutine");';
    if(!n.e)return 'return W===1?[]:undefined;';
    return 'return W===1?'+this.L(n.e)+':'+this.S(n.e)+';';
  }
  if(n.k==='goto'){
    var G=this.fn().gotos||[];
    for(var gi=G.length-1;gi>=0;gi--)if(Object.prototype.hasOwnProperty.call(G[gi].at,n.label))return G[gi].pc+'='+G[gi].at[n.label]+';continue '+G[gi].g+';';
    return 'R.die("Can\'t find label '+n.label+'");';
  }
  if(n.k==='loopctl'){
    var loops=this.fn().loops,lp=null;
    for(var i=loops.length-1;i>=0;i--){if(!n.label||loops[i].label===n.label){lp=loops[i];break}}
    if(!lp)return n.label?'R.die("Label not found for \\"'+n.op+' '+n.label+'\\"");':'R.die("Can\'t \\"'+n.op+'\\" outside a loop block");';
    if(n.op==='last')return 'break '+lp.o+';';
    if(n.op==='next')return 'break '+lp.i+';';
    return 'continue '+lp.i+';';
  }
  if(n.k==='logop'){
    var t=this.tmp(),c=n.op==='||'?'!bool('+this.S(n.l)+')':n.op==='&&'?'bool('+this.S(n.l)+')':'('+this.S(n.l)+')===undefined';
    return 'if('+c+'){'+(isCtl(n.r)?this.ctl(n.r):this.ex(n.r,'V')+';')+'}';
  }
  if(n.k==='cond')return 'if(bool('+this.S(n.c)+')){'+(isCtl(n.a)?this.ctl(n.a):this.ex(n.a,'V')+';')+'}else{'+(isCtl(n.b)?this.ctl(n.b):this.ex(n.b,'V')+';')+'}';
};
CP.loop=function(label){var l={label:label||null,o:'o'+(++UID),i:'i'+(UID)};this.fn().loops.push(l);return l};
CP.tick=function(){return 'if(--R.tk<0)yield R.TICK;'};
CP.defCond=function(c){ /* while (<FH>) and while ($x = <FH>): defined() is added */
  if(c.k==='readline'||c.k==='globf'||c.k==='func'&&c.name==='readdir')return {k:'assign',op:'=',l:{k:'var',sig:'$',name:'_'},r:c,def:true};
  if(c.k==='assign'&&c.op==='='&&(c.r.k==='readline'||c.r.k==='globf'||c.r.k==='func'&&(c.r.name==='readdir'||c.r.name==='shift'&&false))&&!this.isListLhs(c.l))return Object.assign({},c,{def:true});
  return c;
};
CP.condCode=function(c){var d=this.defCond(c);if(d.def)return '('+this.S(d)+')!==undefined';return 'bool('+this.S(c)+')'};
CP.stmt=function(st,tail){
  var self=this;
  if(st.ln)this.ln=st.ln;
  this.decls.push([]);
  var code=this.stmt1(st,tail),d=this.decls.pop();
  var pre=st.ln?'R.ln='+st.ln+';':'';
  return pre+d.join('')+code;
};
CP.stmt1=function(st,tail){
  var self=this;
  switch(st.k){
    case 'nop':return '';
    case 'expr':{
      var e=st.e;
      if(isCtl(e))return this.ctl(e);
      if(tail&&e.k!=='print'&&!(e.k==='func'&&/^(die|exit)$/.test(e.name))){
        if(e.k==='assign'||e.k==='my'||e.k==='call'||e.k==='method'||e.k==='callref'||1){var t=this.tmp();return 'return W===1?'+this.L(e)+':'+this.S(e)+';'}
      }
      if(tail&&e.k==='print')return 'return '+this.S(e)+';';
      var c=this.ex(e,'V');return c?c+';':'';
    }
    case 'if':{
      var o='';
      st.conds.forEach(function(k,i){
        var cnd=self.condCode(k.c);if(k.neg)cnd='!('+cnd+')';
        var b=st.mod?self.stmts(k.body,tail):self.block(k.body,tail);
        o+=(i?'else if(':'if(')+cnd+'){'+b+'}';
      });
      if(st.els)o+='else{'+this.block(st.els,tail)+'}';
      return o;
    }
    case 'while':{
      var lp=this.loop(st.label);
      var cnd=st.cond?this.condCode(st.cond):'true';if(st.until)cnd='!('+cnd+')';
      var body=st.mod?this.stmts(st.body):this.block(st.body);
      var cont=st.cont?this.block(st.cont):'';
      this.fn().loops.pop();
      return lp.o+':for(;;){if(!('+cnd+'))break;'+lp.i+':for(;;){'+body+'\nbreak}'+cont+this.tick()+'}';
    }
    case 'dowhile':{
      this.push();var b=this.stmts(st.body);this.pop();
      var cn=this.condCode(st.cond);if(st.until)cn='!('+cn+')';
      return 'for(;;){{'+b+'}if(!('+cn+'))break;'+this.tick()+'}';
    }
    case 'cfor':{
      this.push();
      this.decls.push([]);
      var init=st.init?this.ex(st.init,'V')+';':'';
      var dd=this.decls.pop().join('');
      var lp2=this.loop(st.label);
      var cn2=st.cond?this.condCode(st.cond):'true';
      var stp=st.step?this.ex(st.step,'V')+';':'';
      var bd=this.block(st.body);
      this.fn().loops.pop();
      this.pop();
      return '{'+dd+init+lp2.o+':for(;;){if(!('+cn2+'))break;'+lp2.i+':for(;;){'+bd+'\nbreak}'+stp+this.tick()+'}}';
    }
    case 'foreach':return this.foreach(st);
    case 'bare':{
      if(st.body.length&&!st.label&&false){}
      var lp3=this.loop(st.label);
      var b3=this.block(st.body,tail);
      this.fn().loops.pop();
      return lp3.o+':for(;;){'+lp3.i+':for(;;){'+b3+'\nbreak}break}';
    }
    case 'format':{ /* made when the program is compiled, as perl does: write finds it wherever it stands */
      var self=this,nm=st.name.indexOf('::')>=0?st.name:this.pkg+'::'+st.name;
      var lines=st.lines.map(function(l){
        if(!l.args)return '{pic:'+J(l.pic)+'}';
        return '{pic:'+J(l.pic)+',args:function*(){return ['+l.args.map(function(a){return self.placeable(a)&&a.k!=='my'?self.place(a):'{v:'+self.S(a)+'}'}).join(',')+']}}';
      });
      this.hoisted.push('R.formats['+J(nm)+']=['+lines.join(',')+'];');
      return '';
    }
    case 'subdef':{
      var save=this.pkg,name=st.name.indexOf('::')>=0?st.name.replace(/^::/,'main::'):this.pkg+'::'+st.name;
      var fn=this.subFn(st,name);
      var code='R.defsub('+J(name)+','+fn+');';
      if(!st.outer){this.hoisted.push(code);return ''}
      return code;
    }
    case 'package':{
      this.prologue.push('R.pkgs['+J(st.name)+']=true;');
      if(st.body){var sp=this.pkg;this.pkg=st.name;this.push();this.scopes[this.scopes.length-1].pkg=sp;var c2=this.stmts(st.body);this.pop();this.pkg=sp;return '{'+c2+'}'}
      this.pkg=st.name;return '';
    }
    case 'use':return this.use(st);
    case 'endblock':{this.prologue.push('R.end.unshift('+this.genBody(st.body,'S')+');');return ''}
  }
  throw new Error('statement '+st.k);
};
CP.foreach=function(st){
  var self=this,lp,lst=st.list,items=lst.k==='list'&&!lst.paren?lst.items:[lst];
  var src=null;
  if(items.length===1&&(items[0].k==='var'&&items[0].sig==='@'||items[0].k==='deref'&&items[0].sig==='@'))src=this.arr(items[0],true);
  var t=this.tmp(),ix=this.tmp(),lo=this.tmp();
  var listCode,lazy=false;
  if(items.length===1&&items[0].k==='range'){lazy=true;listCode='R.rng('+this.S(items[0].l)+','+this.S(items[0].r)+')'}
  else listCode=src||this.listOf(items);
  this.push();
  var box,decl='',globalVar=false;
  if(st.v&&st.v.decl==='my'||st.v&&st.v.decl==='state'){box='L'+(++UID);this.scopes[this.scopes.length-1].vars.set('$'+st.v.name,box);decl='let '+box+'=new Box('+(lazy?'('+t+'.lazy?'+t+'.lo+'+ix+':'+t+'['+ix+'])':t+'['+ix+']')+');'}
  else if(st.v&&!st.v.decl&&this.lookup('$'+st.v.name)&&this.lookup('$'+st.v.name).charAt(0)==='L'){box=this.lookup('$'+st.v.name);globalVar=true}
  else{var nm=st.v?st.v.name:'_';if(st.v&&st.v.decl==='our')this.declare('$',nm,'our');box=this.scalarVar(nm)[1];if(!box){this.strictCheck('$',nm);box=this.global('$',nm)}globalVar=true}
  lp=this.loop(st.label);
  var body=st.mod?this.stmts(st.body):this.stmts(st.body);
  var cont=st.cont?this.block(st.cont):'';
  this.fn().loops.pop();
  this.pop();
  var val=lazy?'('+t+'.lazy?'+t+'.lo+'+ix+':'+t+'['+ix+'])':t+'['+ix+']';
  var set=globalVar?box+'.v='+val+';':decl;
  var wb=src?'finally{'+t+'['+ix+']='+box+'.v}':'';
  var inner=lp.i+':for(;;){'+body+'\nbreak}';
  var core=lp.o+':for('+ix+'=0;'+ix+'<'+t+'.length;'+ix+'++){'+set+(src?'try{'+inner+'}'+wb:inner)+cont+this.tick()+'}';
  if(globalVar)return t+'='+listCode+';'+lo+'='+box+'.v;try{'+core+'}finally{'+box+'.v='+lo+'}';
  return t+'='+listCode+';'+core;
};

/* ---- the built-in functions ---- */
CP.dflt=function(a){return a?this.S(a):this.scalarVar('_')[0]};
CP.func=function(n,ctx){
  var self=this,A=argList(n.args),nm=n.name,w=this.want(ctx),a0=A[0],c;
  function S1(op){return a0?self.Str(a0,op||nm):self.W?'R.sw('+self.scalarVar('_')[0]+',"$_",'+J(op||nm)+')':'str('+self.scalarVar('_')[0]+')'}
  function N1(op){return a0?self.N(a0,op||nm):'num('+self.scalarVar('_')[0]+')'}
  function W(x){return wrapL(x,ctx)}
  function arrArg(x){if(x&&(x.k==='var'&&x.sig==='@'||x.k==='deref'&&x.sig==='@'||x.k==='my'))return self.arr(x,true);if(x&&x.k==='var'&&x.sig==='$'){return 'R.da('+self.S(x)+','+self.sR+')'}self.error('Type of arg 1 to '+nm+' must be array (not '+(x?x.k:'none')+')');return '[]'}
  function hashArg(x){if(x.k==='var'&&x.sig==='%'||x.k==='deref'&&x.sig==='%')return self.hash(x,true);return null}
  switch(nm){
    case 'length':return W('R.len('+(a0?this.S(a0):this.scalarVar('_')[0])+')');
    case 'defined':
      if(!a0)return W('('+this.scalarVar('_')[0]+'!==undefined?1:NO)');
      if(a0.k==='call'&&a0.amp)return W('(R.subs['+J(this.full(a0.name))+']?1:NO)');
      if(a0.k==='var'&&a0.sig==='@')return W('('+this.arr(a0)+'.length?1:NO)');
      if(a0.k==='var'&&a0.sig==='%')return W('('+this.hash(a0)+'.size?1:NO)');
      if(a0.k==='call'&&!a0.amp&&!a0.args)return W('(R.subs['+J(this.full(a0.name))+']?1:NO)');
      return W('('+this.S(a0)+'!==undefined?1:NO)');
    case 'exists':
      if(a0.k==='helem')return W('('+this.hash(a0.h,true)+'.has('+this.key(a0.key)+')?1:NO)');
      if(a0.k==='elem')return W('R.aexists('+this.arr(a0.a,true)+','+this.S(a0.i)+')');
      if(a0.k==='call')return W('(R.subs['+J(this.full(a0.name))+']?1:NO)');
      this.error('exists argument is not a HASH or ARRAY element or a subroutine');return 'NO';
    case 'delete':
      if(a0.k==='helem')return W('R.del('+this.hash(a0.h,true)+','+this.key(a0.key)+')');
      if(a0.k==='hslice'){c='R.hdel('+this.hash(a0.h,true)+','+this.L(a0.l)+')';return ctx==='L'?c:'R.last('+c+')'}
      if(a0.k==='elem')return W('R.adel('+this.arr(a0.a,true)+','+this.S(a0.i)+')');
      if(a0.k==='local')return W('R.del('+this.hash(a0.e.h,true)+','+this.key(a0.e.key)+')');
      this.error('delete argument is not a HASH or ARRAY element or slice');return 'NO';
    case 'scalar':return W(this.S(a0));
    case 'undef':
      if(!a0)return W('undefined');
      if(a0.k==='var'&&a0.sig==='@'||a0.k==='deref'&&a0.sig==='@')return W('('+this.arr(a0,true)+'.length=0,undefined)');
      if(a0.k==='var'&&a0.sig==='%'||a0.k==='deref'&&a0.sig==='%')return W('('+this.hash(a0,true)+'.clear(),undefined)');
      if(a0.k==='call')return W('(delete R.subs['+J(this.full(a0.name))+'],undefined)');
      return W('('+this.place(a0)+'.v=undefined)');
    case 'ref':return W('R.ref('+this.dflt(a0)+')');
    case 'bless':return W('R.bless('+this.S(a0)+','+(A[1]?this.S(A[1]):J(this.pkg))+')');
    case 'push':case 'unshift':return W('R.'+nm+'('+arrArg(a0)+','+this.listOf(A.slice(1))+')');
    case 'pop':case 'shift':{
      var ar=a0?arrArg(a0):this.inSub()?'A':this.container('@','ARGV');
      return W(ar+'.'+nm+'()');
    }
    case 'splice':c='R.splice('+arrArg(a0)+','+(A[1]?this.N(A[1],'splice'):'undefined')+','+(A[2]?this.N(A[2],'splice'):'undefined')+','+this.listOf(A.slice(3))+')';return ctx==='L'?c:'R.last('+c+')';
    case 'reverse':if(ctx==='L')return this.listOf(A)+'.slice().reverse()';return 'R.revS('+(A.length?this.listOf(A):'['+this.scalarVar('_')[0]+']')+')';
    case 'join':return W('R.joinL('+this.S(a0)+','+this.listOf(A.slice(1))+')');
    case 'split':{
      var pat,fl='""';
      if(!a0)pat='" "';
      else if(a0.k==='match'&&!a0.t){pat=a0.re&&a0.re.k==='str'&&a0.re.v===' '?'"\\\\ "':this.reSrc(a0.dyn||a0.re);fl=J(a0.fl||'')}
      else if(a0.k==='str'&&a0.v===' ')pat='" "';
      else if(a0.k==='qr')pat=this.reSrc(a0.re),fl=J(a0.fl||'');
      else pat='R.splitPat('+this.S(a0)+')';
      return 'R.split('+pat+','+(A[1]?this.S(A[1]):this.scalarVar('_')[0])+','+(A[2]?this.N(A[2],'split'):'undefined')+','+(ctx==='L'?1:0)+','+fl+')';
    }
    case 'keys':case 'values':case 'each':{
      var h=a0&&hashArg(a0);
      if(h){if(nm==='keys')return ctx==='L'?'R.keys('+h+')':'R.nkeys('+h+')';if(nm==='values')return ctx==='L'?'Array.from('+h+'.values())':h+'.size';c='R.each('+h+')';return ctx==='L'?c:'R.first('+c+')'}
      var ar2=arrArg(a0);if(nm==='keys')return ctx==='L'?ar2+'.map(function(x,i){return i})':ar2+'.length';if(nm==='values')return ctx==='L'?ar2+'.slice()':ar2+'.length';c='R.aeach('+ar2+')';return ctx==='L'?c:'R.first('+c+')';
    }
    case 'wantarray':return W('(W===1?1:W===0?0:undefined)');
    case 'sprintf':return W('sprintf(R,'+this.Str(a0,'sprintf')+','+this.listOf(A.slice(1))+')');
    case 'lc':return W('R.lc('+S1('lc')+')');case 'uc':return W('R.uc('+S1('uc')+')');case 'fc':return W('R.lc('+S1('fc')+')');
    case 'lcfirst':return W('R.lcfirst('+S1()+')');case 'ucfirst':return W('R.ucfirst('+S1()+')');
    case 'quotemeta':return W('quotemeta('+S1()+')');
    case 'chr':return W('R.chr('+N1()+')');case 'ord':return W('R.ord('+S1()+')');
    case 'abs':return W('R.absN('+N1()+')');case 'int':return W('R.int('+N1()+')');
    case 'sqrt':return W('R.sqrt('+N1()+')');case 'log':return W('R.log('+N1()+')');case 'exp':return W('Math.exp(nv('+N1()+'))');
    case 'sin':return W('Math.sin(nv('+N1()+'))');case 'cos':return W('Math.cos(nv('+N1()+'))');
    case 'atan2':return W('Math.atan2(nv('+this.S(a0)+'),nv('+this.S(A[1])+'))');
    case 'hex':return W('R.hex('+S1()+')');case 'oct':return W('R.oct('+S1()+')');
    case 'rand':return W('(R.rand()*(nv('+(a0?this.S(a0):'1')+')||1))');case 'srand':return W('R.srand('+(a0?this.S(a0):'undefined')+')');
    case 'index':case 'rindex':return W('R.'+nm+'('+this.Str(a0,nm)+','+this.Str(A[1],nm)+','+(A[2]?this.N(A[2],nm):'undefined')+')');
    case 'substr':
      if(A.length>=4)return W('R.substr4('+this.place(a0)+','+this.N(A[1],'substr')+','+this.N(A[2],'substr')+','+this.Str(A[3],'substr')+')');
      return W('R.substr('+this.Str(a0,'substr')+','+this.N(A[1],'substr')+','+(A[2]?this.N(A[2],'substr'):'undefined')+')');
    case 'chomp':case 'chop':{
      var pls=A.length?A.map(function(x){if(x.k==='var'&&x.sig==='@'||x.k==='deref'&&x.sig==='@')return '...'+self.arr(x,true)+'.map(function(v,i,a){return new ABox(a,i)})';if(x.k==='my'&&(x.paren||x.vars[0].sig!=='$')){return '...'+self.lvItems(x).join(',')}return self.place(x)}):[this.scalarVar('_')[1]];
      return W('R.'+nm+'(['+pls.join(',')+'])');
    }
    case 'die':return W('(yield* R.dieG('+this.listOf(A)+'))');
    case 'warn':return W('(yield* R.warnG('+this.listOf(A)+'))');
    case 'exit':return W('R.exit('+(a0?this.S(a0):'0')+')');
    case 'open':{
      var tg=a0.k==='fhname'||a0.k==='bareword'?J(this.fhName(a0.name||a0.v)):a0.k==='str'?J(this.fhName(a0.v)):this.placeable(a0)?'R.lexName('+this.place(a0)+','+J(a0.k==='my'?a0.vars[0].name:a0.k==='var'?a0.name:'fh')+')':this.S(a0);
      return W('(yield* R.openG('+tg+','+this.listOf(A.slice(1))+','+J(this.pkg)+'))');
    }
    case 'close':return W('(yield* R.closeG('+(a0?this.fhCode(a0):'R.sel')+'))');
    case 'write':return W('(yield* R.writeF('+(a0?this.fhCode(a0):'null')+'))');
    case 'binmode':return W('R.binmode('+this.fhCode(a0)+','+(A[1]?this.S(A[1]):'undefined')+')');
    case 'fileno':return W('R.fileno('+this.fhCode(a0)+')');
    case 'eof':return W('R.eof('+(a0?this.fhCode(a0):n.paren?'"ARGV"':'undefined')+','+!!n.paren+')');
    case 'readline':return '(yield* R.readline('+(a0?this.fhCode(a0):'"STDIN"')+','+(ctx==='L'?1:0)+'))';
    case 'opendir':return W('R.opendir('+(a0.k==='fhname'||a0.k==='bareword'||a0.k==='str'?this.fhCode(a0):this.place(a0))+','+this.S(A[1])+')');
    case 'readdir':c='R.readdir('+this.fhCode(a0)+','+(ctx==='L'?1:0)+')';return c;
    case 'closedir':case 'rewinddir':return W('R.'+nm+'('+this.fhCode(a0)+')');
    case 'unlink':return W('R.unlinkF('+(A.length?this.listOf(A):'['+this.scalarVar('_')[0]+']')+')');
    case 'mkdir':return W('R.mkdirF('+this.dflt(a0)+')');
    case 'rmdir':return W('R.rmdirF('+this.dflt(a0)+')');
    case 'rename':return W('R.renameF('+this.S(a0)+','+this.S(A[1])+')');
    case 'chdir':return W('R.chdir('+(a0?this.S(a0):'undefined')+')');
    case 'chmod':return W('R.chmodF('+this.listOf(A)+')');
    case 'utime':case 'chown':return W('R.lenOf('+this.listOf(A)+',2)');
    case 'stat':case 'lstat':c='R.stat('+this.dflt(a0)+')';return ctx==='L'?c:'('+c+'.length?1:NO)';
    case 'time':return W('R.time()');
    case 'times':return ctx==='L'?'[0.01,0,0,0]':'0.01';
    case 'localtime':case 'gmtime':return 'R.ltime('+(a0?this.S(a0):'undefined')+','+(ctx==='L'?1:0)+','+(nm==='gmtime')+')'+(ctx==='L'?'':'');
    case 'sleep':return W('(yield* R.sleep('+(a0?this.S(a0):'undefined')+'))');
    case 'select':
      if(A.length===4)return W('(yield* R.sleepF('+this.S(A[3])+'))');
      return W('R.select('+(a0?this.fhCode(a0):'undefined')+')');
    case 'system':return W('(yield* R.system('+this.listOf(A)+'))');
    case 'exec':return W('(yield* R.execF('+this.listOf(A)+'))');
    case 'caller':c='R.caller('+(a0?this.S(a0):'undefined')+')';return ctx==='L'?c:'R.first('+c+')';
    case 'pos':return W(this.place(n)+'.v');
    case 'local':return this.ex({k:'local',e:a0},ctx);
    case 'lock':case 'study':return W('1');
    case 'glob':c='R.globF('+this.dflt(a0)+')';return ctx==='L'?c:'R.first('+c+')';
    case 'require':return W(a0&&a0.k==='num'?'1':'R.requireF('+this.dflt(a0)+')');
    case 'dofile':return W('R.dofile('+this.S(a0)+')');
    case 'kill':return W('(yield* R.killG('+this.listOf(A)+'))');
    case 'wait':return W('(yield* R.waitG(-1,0))');
    case 'waitpid':return W('(yield* R.waitG('+(a0?this.S(a0):'-1')+','+(A[1]?this.S(A[1]):'0')+'))');
    case 'fork':return W('(yield* R.forkG())');
    case 'getppid':return W('R.ppid');
    case 'getlogin':return W(J(P.st.user));
    case 'umask':return W('R.umask('+(a0?this.S(a0):'undefined')+')');
    case 'alarm':return W('0');
    case 'getc':return W('(yield* R.getc('+(a0?this.fhCode(a0):'"STDIN"')+'))');
    case 'read':case 'sysread':return W('(yield* R.readF('+this.fhCode(a0)+','+this.place(A[1])+','+this.N(A[2],'read')+'))');
    case 'seek':case 'sysseek':return W('R.seek('+this.fhCode(a0)+','+this.S(A[1])+','+this.S(A[2])+')');
    case 'tell':return W('R.tell('+(a0?this.fhCode(a0):'undefined')+')');
    case 'truncate':return W('1');
    case 'syswrite':return W('R.write(R.fh('+this.fhCode(a0)+'),'+this.Str(A[1],'syswrite')+')');
    case 'pack':return W('R.pack('+this.listOf(A)+')');
    case 'unpack':c='R.unpack('+this.Str(a0,'unpack')+','+(A[1]?this.Str(A[1],'unpack'):this.scalarVar('_')[0])+')';return ctx==='L'?c:'R.first('+c+')';
    case 'vec':return W('R.vec('+this.Str(a0,'vec')+','+this.N(A[1],'vec')+','+this.N(A[2],'vec')+')');
    case 'crypt':return W('R.crypt('+this.Str(a0,'crypt')+','+this.Str(A[1],'crypt')+')');
    case 'readlink':return W('R.readlinkF('+this.dflt(a0)+')');
    case 'symlink':case 'link':return W('R.err(1)');
    case 'dump':return W('R.die("dump is not supported")');
  }
  throw new Error('function '+nm);
};

/* use and no: pragmas, and the modules this perl has */
var CORE_TOP=/^(AnyDBM_File|App|Archive|Attribute|AutoLoader|AutoSplit|B|Benchmark|CPAN|Carp|Class|Compress|Config|Cwd|DB|DBM_Filter|DB_File|Data|Devel|Digest|DirHandle|Dumpvalue|DynaLoader|Encode|English|Env|Errno|Exporter|ExtUtils|Fatal|Fcntl|File|FileCache|FileHandle|Filter|FindBin|GDBM_File|Getopt|Hash|I18N|IO|IPC|JSON|List|Locale|MIME|Math|Memoize|Module|NDBM_File|NEXT|Net|ODBM_File|Opcode|POSIX|Params|Parse|Perl|PerlIO|Pod|SDBM_File|Safe|Scalar|Search|SelectSaver|SelfLoader|Socket|Storable|Sub|Symbol|Sys|TAP|Term|Test|Test2|Text|Thread|Tie|Time|UNIVERSAL|Unicode|User|XSLoader|attributes|autodie|autouse|base|bigfloat|bigint|bignum|bigrat|blib|builtin|bytes|charnames|constant|deprecate|diagnostics|encoding|experimental|feature|fields|filetest|if|integer|less|lib|locale|mro|ok|open|ops|overload|overloading|parent|re|sigtrap|sort|stable|strict|subs|threads|utf8|vars|version|vmsish|warnings)(::|$)/;
CP.use=function(n){
  var self=this,m=n.mod,args=n.args?this.useArgs(n.args):null,ln=n.ln!==undefined?n.ln:this.ln;
  if(m==='VERSION'){var v=n.ver.replace(/^v/,''),pp=v.split('.'),num=pp.length>1&&n.ver.charAt(0)==='v'||pp.length>2?+pp[0]+(+(pp[1]||0))/1000:parseFloat(v);
    if(num>5.040001){this.errs.push('Perl '+n.ver+' required--this is only v5.40.1, stopped at '+this.file+' line '+ln+'.\nBEGIN failed--compilation aborted at '+this.file+' line '+ln+'.');this.beginFail=true;return ''}
    if(num>=5.010)this.say=true;if(num>=5.012)this.sV=this.sR=this.sS=true;if(num>=5.035)this.W=this.usedW=true;return ''}
  switch(m){
    case 'strict':{var on=!n.no,which=args&&args.length?args:['vars','refs','subs'];which.forEach(function(w){if(w==='vars')self.sV=on;if(w==='refs')self.sR=on;if(w==='subs')self.sS=on});return ''}
    case 'warnings':this.W=!n.no;if(this.W)this.usedW=true;return '';
    case 'feature':if(!args||args.some(function(a){return /say|:5\.|:all/.test(a)}))this.say=!n.no;return '';
    case 'utf8':this.utf8=!n.no;return '';case 'lib':case 'integer':case 'diagnostics':case 'open':case 'bytes':case 'locale':case 'less':case 'sort':case 'subs':case 'filetest':case 'vmsish':case 'sigtrap':case 'autouse':case 'experimental':case 'builtin':case 're':case 'overload':case 'mro':case 'if':case 'English':case 'autodie':case 'bigint':case 'bignum':case 'Exporter':case 'threads':return '';
    case 'vars':(args||[]).forEach(function(a){var mm=/^([$@%])(.*)$/.exec(a);if(mm)self.declare(mm[1],mm[2],'our')});return '';
    case 'constant':{
      if(!n.args)return '';
      var a=n.args,items=a.k==='list'?a.items:[a];
      if(items.length===1&&items[0].k==='anonhash'){var hi=argList(items[0].items);for(var i=0;i<hi.length;i+=2){var k=hi[i].k==='str'?hi[i].v:hi[i].v;this.known.add(k);this.hoisted.push('R.constant('+J(this.pkg+'::'+k)+','+this.L(hi[i+1])+');')}return ''}
      var name=items[0].k==='str'?items[0].v:items[0].k==='bareword'?items[0].v:null;if(!name)return '';
      this.known.add(name);this.hoisted.push('R.constant('+J(this.pkg+'::'+name)+','+this.listOf(items.slice(1))+');');return '';
    }
    case 'parent':case 'base':{
      var L=(args||[]).filter(function(x){return x!=='-norequire'}),norq=(args||[]).indexOf('-norequire')>=0||m==='base';
      this.prologue.push('R.inherit('+J(this.pkg)+','+J(L)+','+norq+','+J(this.file)+','+ln+');');return '';
    }
  }
  if(n.no)return '';
  if(!CORE_TOP.test(m)){
    this.errs.push("Can't locate "+m.replace(/::/g,'/')+'.pm in @INC (you may need to install the '+m+' module) (@INC entries checked: /etc/perl /usr/local/lib/x86_64-linux-gnu/perl/5.40.1 /usr/local/share/perl/5.40.1 /usr/lib/x86_64-linux-gnu/perl5/5.40 /usr/share/perl5 /usr/lib/x86_64-linux-gnu/perl-base /usr/lib/x86_64-linux-gnu/perl/5.40 /usr/share/perl/5.40 /usr/local/lib/site_perl)'+(ln?' at '+this.file+' line '+ln:'')+'.\n'+(n.req?'':'BEGIN failed--compilation aborted'+(ln?' at '+this.file+' line '+ln:'')+'.'));
    this.beginFail=true;return '';
  }
  var ex=MODS[m];
  if(ex){var imp=args===null?ex.def:args;imp.forEach(function(f){var nm=f.replace(/^&/,'');if(/^:/.test(nm)){(ex.tags&&ex.tags[nm]||ex.all).forEach(function(g){self.known.add(g);self.prologue.push('R.importSub('+J(self.pkg)+','+J(m)+','+J(g)+');')});return}if(/^[$@%]/.test(nm)){self.prologue.push('R.importVar('+J(self.pkg)+','+J(m)+','+J(nm)+');');self.declare(nm.charAt(0),nm.slice(1),'our');return}self.known.add(nm);self.prologue.push('R.importSub('+J(self.pkg)+','+J(m)+','+J(nm)+','+J(self.file)+','+ln+');')})}
  return '';
};
CP.useArgs=function(a){ /* the import list: words and strings, as compile time sees them */
  var o=[];
  (function walk(x){if(!x)return;if(x.k==='list'){x.items.forEach(walk);return}if(x.k==='str')o.push(x.v);else if(x.k==='bareword')o.push(x.v);else if(x.k==='num')o.push(str(x.v));else if(x.k==='neg'&&x.e.k==='bareword')o.push('-'+x.e.v)})(a);
  return o;
};
var MODS={
  'List::Util':{def:[],all:['sum','sum0','max','min','maxstr','minstr','first','any','all','none','notall','reduce','shuffle','uniq','uniqnum','uniqstr','product','pairs','pairkeys','pairvalues','head','tail']},
  'Scalar::Util':{def:[],all:['blessed','reftype','looks_like_number','refaddr','weaken','dualvar','readonly']},
  'POSIX':{def:['floor','ceil','fmod','strftime','INT_MAX','INT_MIN','DBL_MAX','UINT_MAX','EXIT_SUCCESS','EXIT_FAILURE','isatty','pow','strtol','LONG_MAX','LONG_MIN','WNOHANG','WUNTRACED','WIFEXITED','WEXITSTATUS','WIFSIGNALED','WTERMSIG','WIFSTOPPED','WSTOPSIG'],tags:{':sys_wait_h':['WNOHANG','WUNTRACED','WIFEXITED','WEXITSTATUS','WIFSIGNALED','WTERMSIG','WIFSTOPPED','WSTOPSIG']},all:['floor','ceil','fmod','strftime','INT_MAX','INT_MIN','DBL_MAX','UINT_MAX','EXIT_SUCCESS','EXIT_FAILURE','isatty','pow','strtol','LONG_MAX','LONG_MIN','round','trunc','lround']},
  'Data::Dumper':{def:['Dumper'],all:['Dumper']},
  'File::Basename':{def:['basename','dirname','fileparse'],all:['basename','dirname','fileparse']},
  'Cwd':{def:['getcwd','cwd'],all:['getcwd','cwd','abs_path','realpath']},
  'Time::HiRes':{def:[],all:['time','sleep','usleep']},
  'Term::ANSIColor':{def:['color','colored'],all:['color','colored','colorstrip']},
  'Carp':{def:['carp','croak','confess'],all:['carp','croak','confess','cluck']},
  'Time::Local':{def:['timelocal','timegm'],all:['timelocal','timegm']},
  'Text::Wrap':{def:['wrap','fill'],all:['wrap','fill','$columns']},
  'Getopt::Std':{def:['getopts','getopt'],all:['getopts','getopt']},
  'FindBin':{def:[],all:['$Bin','$Script']},
  'Storable':{def:[],all:['dclone']}
};

/* ================= what the compiled program calls ================= */
var NO=new Dual(0,'');
RP.last=function(L){return L.length?L[L.length-1]:undefined};
RP.first=function(L){return L.length?L[0]:undefined};
RP.ncmp=function(a,b){if(a!==a||b!==b)return undefined;return a<b?-1:a>b?1:0};
RP.scmp=function(a,b){return a<b?-1:a>b?1:0};
/* without use utf8 a string is bytes: only ASCII letters change case */
RP.uc=function(s){return /[^\x00-\x7f]/.test(s)&&!this.utf8?s.replace(/[a-z]+/g,function(x){return x.toUpperCase()}):s.toUpperCase()};
RP.lc=function(s){return /[^\x00-\x7f]/.test(s)&&!this.utf8?s.replace(/[A-Z]+/g,function(x){return x.toLowerCase()}):s.toLowerCase()};
RP.ucfirst=function(s){s=str(s);return this.uc(s.charAt(0))+s.slice(1)};
RP.lcfirst=function(s){s=str(s);return this.lc(s.charAt(0))+s.slice(1)};
RP.nm=function(f,n){f.__name=n;return f};
RP.rng=function(a,b){if(typeof a==='string'&&a!==''&&(!looksNum(a)||/^0\d/.test(a)))return this.range(a,b);var lo=toInt(a),hi=toInt(b);return {lazy:true,lo:lo,length:Math.max(0,hi-lo+1)}};
RP.len=function(v){if(v===undefined)return undefined;return str(v).length};
RP.chr=function(n){n=Number(n);if(n<0||n!==n)return '�';return String.fromCodePoint(Math.min(Math.trunc(n),0x10ffff))};
RP.ord=function(s){return s.length?s.codePointAt(0):0};
RP.absN=function(n){return typeof n==='bigint'?(n<0n?norm(-n):n):Math.abs(n)};
RP.int=function(n){if(typeof n==='bigint')return n;if(!isFinite(n))return n;var t=Math.trunc(n);return t===0?0:t};
RP.sqrt=function(n){n=Number(n);if(n<0)this.die("Can't take sqrt of "+fmtNum(n));return Math.sqrt(n)};
RP.log=function(n){n=Number(n);if(n<=0)this.die("Can't take log of "+fmtNum(n));return Math.log(n)};
RP.hex=function(s){s=s.replace(/^0?[xX]/,'').replace(/_/g,'');var m=/^[0-9a-fA-F]*/.exec(s)[0];if(m.length<s.length&&this.W)this.warn('Illegal hexadecimal digit \''+s.charAt(m.length)+'\' ignored');return m?norm(BigInt('0x'+m)):0};
RP.oct=function(s){s=s.trim().replace(/_/g,'');if(/^0?[xX]/.test(s))return this.hex(s);if(/^0?[bB]/.test(s)){var b=/^[01]*/.exec(s.replace(/^0?[bB]/,''))[0];return b?norm(BigInt('0b'+b)):0}s=s.replace(/^0?[oO]/,'');var o=/^[0-7]*/.exec(s)[0];if(o.length<s.length&&/^[89]/.test(s.charAt(o.length))&&this.W)this.warn('Illegal octal digit \''+s.charAt(o.length)+'\' ignored');return o?norm(BigInt('0o'+o)):0};
RP.srand=function(n){ /* the seed as a 32-bit number (drand48_init_r); none given: one of perl's own choosing, which a forked child is given again */
  var s;if(n!==undefined)s=toInt(n)>>>0;else if(this.rp)s=this.jnext().r;else s=this.jput({r:Math.floor(Math.random()*4294967296)}).r;
  this.rs=(BigInt(s)<<16n)|0x330En;return n===undefined||s?s:'0 but true';
};
RP.index=function(s,t,p){p=p===undefined?0:Math.max(0,toInt(p));return s.indexOf(t,Math.min(p,s.length))};
RP.rindex=function(s,t,p){p=p===undefined?s.length:toInt(p);if(p<0)return t===''?0:-1;return s.lastIndexOf(t,p)};
RP.substr=function(s,o,l){
  var n=s.length;o=toInt(o);if(o<0)o+=n;if(o<0||o>n){if(this.W)this.warn('substr outside of string');return undefined}
  var e=l===undefined?n:toInt(l)<0?n+toInt(l):o+toInt(l);if(e<o)e=o;return s.slice(o,e);
};
RP.substrBox=function(pl,o,l){var R=this;return {get v(){return R.substr(str(pl.v),o,l)},set v(x){R.substrSet(pl,o,l,x)}}};
RP.substrSet=function(pl,o,l,x){
  var s=str(pl.v),n=s.length;o=toInt(o);if(o<0)o+=n;if(o<0||o>n)this.die('substr outside of string');
  var e=l===undefined?n:toInt(l)<0?n+toInt(l):o+toInt(l);if(e<o)e=o;pl.v=s.slice(0,o)+str(x)+s.slice(e);return x;
};
RP.substr4=function(pl,o,l,x){var old=this.substr(str(pl.v),o,l);if(old===undefined)this.die('substr outside of string');this.substrSet(pl,o,l,x);return old};
RP.push=function(a,L){for(var i=0;i<L.length;i++)a.push(L[i]);return a.length};
RP.unshift=function(a,L){a.unshift.apply(a,L);return a.length};
RP.splice=function(a,o,l,L){
  var n=a.length;o=o===undefined?0:toInt(o);if(o<0)o+=n;if(o>n){if(this.W)this.warn('splice() offset past end of array');o=n}
  l=l===undefined?n-o:toInt(l);if(l<0)l=Math.max(0,n-o+l);
  return a.splice.apply(a,[o,l].concat(L));
};
RP.revS=function(L){return L.map(str).join('').split('').reverse().join('')};
RP.keys=function(h){h.__it=null;return Array.from(h.keys())};
RP.nkeys=function(h){h.__it=null;return h.size};
RP.each=function(h){if(!h.__it)h.__it=h.entries();var r=h.__it.next();if(r.done){h.__it=null;return []}return [r.value[0],r.value[1]]};
RP.aeach=function(a){a.__i=a.__i||0;if(a.__i>=a.length){a.__i=0;return []}var i=a.__i++;return [i,a[i]]};
RP.aexists=function(a,i){i=toInt(i);if(i<0)i+=a.length;return i>=0&&i<a.length&&a[i]!==undefined?1:NO};
RP.hdel=function(h,K){var R=this;return K.map(function(k){return R.del(h,k)})};
RP.splitPat=function(v){if(v instanceof Ref&&v.v.qr)return this.reSrc(v);var s=str(v);return s===' '?' ':s};
RP.chomp=function(PL){var n=0,sep=this.sv('main::/').v;if(sep===undefined)return 0;sep=str(sep);for(var i=0;i<PL.length;i++){var p=PL[i],v=p.v;if(v===undefined){if(this.W)this.uninit('','scalar chomp');continue}v=str(v);if(sep===''){var m=/\n+$/.exec(v);if(m){p.v=v.slice(0,m.index);n+=m[0].length}}else if(v.endsWith(sep)){p.v=v.slice(0,v.length-sep.length);n+=sep.length}}return n};
RP.chop=function(PL){var c='';for(var i=0;i<PL.length;i++){var v=str(PL[i].v);if(v.length){c=v.slice(-1);PL[i].v=v.slice(0,-1)}}return c};
RP.exit=function(c){throw new Exit(c===undefined?0:toInt(c)&255)};
RP.lexName=function(pl,n){pl.lexName=n;return pl};
RP.fileno=function(f){var h=this.fh(f);if(!h||!h.isOpen)return undefined;return h===this.G['main::STDIN']?0:h===this.G['main::STDOUT']?1:h===this.G['main::STDERR']?2:3+this.files.indexOf(h)};
RP.closedir=function(v){var d=this.dirh(v);if(!d)return this.err(9);d.dir=null;return 1};
RP.rewinddir=function(v){var d=this.dirh(v);if(d)d.i=0;return 1};
RP.lenOf=function(L,skip){return Math.max(0,L.length-skip)};
RP.chmodF=function(L){
  var m=toInt(L[0]),n=0,R=this;
  L.slice(1).forEach(function(f){var nd=P.find(R.abs(f));if(!nd){R.errno=2;return}if(!P.mayChmod(nd,R.abs(f))){R.errno=1;return}nd.mode=P.modeText(m&511,nd.type==='d'?'d':'-');n++});
  return n;
};
/* sleep flushes nothing: what STDOUT holds (a line not yet ended on the terminal, or anything when it is a pipe or a file) waits for
   the next flush, as perl's buffered output does */
RP.sleep=function*(n){if(n===undefined){this.errFlush();yield {k:'sleep',ms:1e9};return 0}var s=Math.max(0,toInt(n));this.errFlush();yield {k:'sleep',ms:s*1000};return s};
RP.sleepF=function*(n){var s=Math.max(0,nv(n));this.errFlush();yield {k:'sleep',ms:s*1000};return 0};
RP.select=function(f){var old=this.sel;if(f!==undefined){var h=this.fh(f,null,true);if(h)this.sel=h}return old===this.G['main::STDOUT']?'main::STDOUT':old===this.G['main::STDERR']?'main::STDERR':old};
function shWord(w){return /^[\w.\/=:,+@%-]+$/.test(w)?w:"'"+w.replace(/'/g,"'\\''")+"'"}
/* system and ``: a line with no shell characters is run directly (and a program that is not there gives -1 and $!);
   any other line goes to /bin/sh -c, which is dash */
var SHMETA=/[$&*(){}\[\]'";\\|?<>~`\n]/;
RP.runLine=function(L){
  var one=L.length===1,line=one?str(L[0]):L.map(function(x){return shWord(str(x))}).join(' ');
  if(one&&SHMETA.test(line))return 'sh -c '+shWord(line);
  var w=(one?line.trim().split(/\s+/)[0]:str(L[0]))||'';
  var there=w.indexOf('/')>=0?!!P.find(this.abs(w)):P.has(P.cmds,w);
  return there?line:null;
};
RP.system=function*(L){
  if(!L.length)return -1;
  var line=this.runLine(L);
  if(line===null){this.errno=2;this.sv('main::?').v=-1;return -1}
  this.flush();
  var st=yield {k:'exec',line:line};
  this.sv('main::?').v=st*256;
  return st*256;
};
RP.execF=function*(L){var r=yield* this.system(L);throw new Exit(r>>8)};
RP.qx=function*(cmd,want){
  var line=this.runLine([cmd]);
  if(line===null){this.errno=2;this.sv('main::?').v=-1;return want===1?[]:undefined}
  this.flush();
  var out=yield {k:'qx',line:line};
  this.sv('main::?').v=out.st*256;
  var s=out.text;
  if(want===1){var o=[],i=0;while(i<s.length){var j=s.indexOf('\n',i);if(j<0){o.push(s.slice(i));break}o.push(s.slice(i,j+1));i=j+1}return o}
  return s;
};
RP.caller=function(n){var c=this.callers&&this.callers.length?this.callers[this.callers.length-1]:null;if(!c)return [];return [c.pkg,this.fn,c.ln,c.sub]};
RP.requireF=function(v){var s=str(v);if(/^v?\d/.test(s))return 1;this.die("Can't locate "+s+' in @INC (@INC entries checked: '+this.av('main::INC').join(' ')+')')};
RP.dofile=function(v){this.errno=2;return undefined};
RP.umask=function(m){var o=P.umask?P.umask():18;if(m!==undefined&&P.umask)P.umask(toInt(m));return o};
RP.getc=function*(f){var h=this.fh(f);if(!h)return undefined;for(;;){if(h.pos<h.data.length)return h.data.charAt(h.pos++);if(h.kb&&!h.eof){this.flush();var l=yield {k:'read'};if(l===null||l===undefined)h.eof=true;else h.data+=toB(l)+'\n';continue}return undefined}};
RP.readF=function*(f,pl,n){var h=this.fh(f);if(!h||!h.isOpen)return undefined;var o='';for(;;){if(h.pos<h.data.length||!h.kb||h.eof){o=h.data.slice(h.pos,h.pos+n);h.pos+=o.length;break}this.flush();var l=yield {k:'read'};if(l===null||l===undefined)h.eof=true;else h.data+=toB(l)+'\n'}pl.v=o;return o.length};
RP.seek=function(f,p,w){var h=this.fh(f);if(!h)return 0;p=toInt(p);w=toInt(w);h.pos=w===0?p:w===1?h.pos+p:h.data.length+p;h.slurped=false;if(h.pos<0)h.pos=0;return 1};
RP.tell=function(f){var h=f===undefined?this.lastFH:this.fh(f);return h?h.pos:-1};
/* pack and unpack: perlfunc's templates, on amd64 (little-endian; s 2, i and l 4, l! q j p P 8 bytes; D the x87's 80-bit long double in
   16): a A Z b B h H c C W U s S l L q Q j J i I n N v V w f d F D p P u x X @ . with < > ! and counts (N, *, [N]), groups ( ), /
   and unpack's %bits checksums */
var UUMAP='`!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_';
function uuenc(s,n){ /* pp_pack.c's doencodes: lines of n bytes (45 unless 3 or more, then a multiple of 3, at most 63), each its length and 4 characters a 3 bytes */
  n=n===null||n<=2?45:Math.min(63,Math.floor(n/3)*3);var o='';
  for(var i=0;i<s.length;i+=n){
    var l=s.slice(i,i+n);o+=UUMAP.charAt(l.length);
    for(var j=0;j<l.length;j+=3){var a=l.charCodeAt(j)&255,b=(l.charCodeAt(j+1)||0)&255,c=(l.charCodeAt(j+2)||0)&255;
      o+=UUMAP.charAt(a>>2)+UUMAP.charAt((a&3)<<4|b>>4)+UUMAP.charAt((b&15)<<2|c>>6)+UUMAP.charAt(c&63)}
    o+='\n';
  }
  return o;
}
function uudec(s,p){ /* the lines from p on, each from its length; [bytes, where it stopped] */
  var o='';
  function v(c){return (c.charCodeAt(0)-32)&63}
  while(p<s.length&&s.charCodeAt(p)>32&&s.charCodeAt(p)<=96){
    var len=v(s.charAt(p++)),got='';
    while(got.length<len&&p<s.length&&s.charAt(p)!=='\n'){
      var q=[0,0,0,0];for(var k=0;k<4;k++)q[k]=p<s.length&&s.charAt(p)!=='\n'?v(s.charAt(p++)):0;
      got+=String.fromCharCode(q[0]<<2|q[1]>>4,(q[1]&15)<<4|q[2]>>2,(q[2]&3)<<6|q[3]);
    }
    o+=got.slice(0,len);
    while(p<s.length&&s.charAt(p)!=='\n')p++;
    if(p<s.length)p++;
  }
  return [o,p];
}
function ldBytes(x){ /* a double as the 10 bytes of the x87's extended format, and 6 of padding */
  var o=new Array(16).fill(0),dv=new DataView(new ArrayBuffer(8));dv.setFloat64(0,x);
  var hi=dv.getUint32(0),lo=dv.getUint32(4),sign=hi>>>31,e=hi>>>20&0x7ff,m=(BigInt(hi&0xfffff)<<32n)|BigInt(lo),E,M;
  if(e===0&&m===0n){E=0;M=0n}
  else if(e===0x7ff){E=0x7fff;M=(1n<<63n)|(m<<11n)}
  else if(e===0){var sh=0;while(!(m&(1n<<52n))){m<<=1n;sh++}E=16383-1022-sh;M=m<<11n}
  else{E=e-1023+16383;M=(1n<<63n)|(m<<11n)}
  for(var k=0;k<8;k++){o[k]=Number(M&255n);M>>=8n}
  E|=sign<<15;o[8]=E&255;o[9]=E>>8;
  return String.fromCharCode.apply(null,o);
}
function ldValue(s,p){
  var M=0n;for(var k=7;k>=0;k--)M=(M<<8n)|BigInt(s.charCodeAt(p+k)&255);
  var E=(s.charCodeAt(p+8)&255)|(s.charCodeAt(p+9)&255)<<8,sign=E>>15?-1:1;E&=0x7fff;
  if(E===0x7fff)return M<<1n?NaN:sign*Infinity;
  if(!M)return sign*0;
  return sign*Number(M)*Math.pow(2,E-16383-63);
}
function packTokens(t){
  var T=[],i=0;
  function count(){
    var m=/^\s*(\*|\d+|\[(\d+|[^\]]*)\])/.exec(t.slice(i));if(!m)return null;i+=m[0].length;
    if(m[1]==='*')return -1;if(m[2]!==undefined){if(/^\d+$/.test(m[2]))return +m[2];return packSize(packTokens(m[2]))}return +m[1];
  }
  while(i<t.length){
    var c=t.charAt(i);
    if(/\s/.test(c)){i++;continue}
    if(c==='#'){while(i<t.length&&t.charAt(i)!=='\n')i++;continue}
    if(c==='('){var d=1,j=i+1;while(j<t.length&&d){if(t.charAt(j)==='(')d++;else if(t.charAt(j)===')')d--;j++}var inner=t.slice(i+1,j-1);i=j;var mods='';while(/[<>!]/.test(t.charAt(i)))mods+=t.charAt(i++);T.push({c:'(',g:packTokens(inner),n:count(),mods:mods});continue}
    if(c==='%'){i++;var bits=/^\d*/.exec(t.slice(i))[0];i+=bits.length;T.push({c:'%',bits:bits?+bits:16});continue}
    i++;var mo='';while(/[<>!]/.test(t.charAt(i)))mo+=t.charAt(i++);
    var tok={c:c,mods:mo,n:null};
    if(t.charAt(i)==='/'){tok.slash=true;i++}else tok.n=count();
    T.push(tok);
  }
  return T;
}
var PSIZE={c:1,C:1,W:1,U:1,s:2,S:2,n:2,v:2,i:4,I:4,l:4,L:4,N:4,V:4,q:8,Q:8,j:8,J:8,f:4,d:8,F:8,D:16,p:8,P:8,x:1,a:1,A:1,Z:1};
function psz(k){var s=PSIZE[k.c];if(/[lL]/.test(k.c)&&k.mods.indexOf('!')>=0)s=8;return s}
function packSize(T){return T.reduce(function(s,k){var n=k.n===null?1:k.n<0?0:k.n;if(k.c==='(')return s+packSize(k.g)*n;return s+(psz(k)||0)*n},0)}
function intBytes(v,size,big){ /* v (a number or BigInt) as size bytes */
  var b=typeof v==='bigint'?v:BigInt(Math.trunc(isFinite(v)?v:0)),o=[],m=(1n<<BigInt(size*8))-1n;b&=m;
  for(var k=0;k<size;k++){o.push(Number(b&255n));b>>=8n}
  if(big)o.reverse();return String.fromCharCode.apply(null,o);
}
function bytesInt(s,p,size,big,signed){var b=0n;for(var k=0;k<size;k++){var x=BigInt(s.charCodeAt(p+(big?k:size-1-k))&255);b=(b<<8n)|x}if(signed&&b>=(1n<<BigInt(size*8-1)))b-=1n<<BigInt(size*8);return norm(b)}
RP.pack=function(L){var R=this,i=1,TT=packTokens(str(L[0])),umode=!!TT.length&&TT[0].c==='U',o=packT(TT);return o;
  /* a template that starts with U makes characters (U0 mode); otherwise, or after C0, U packs its character's UTF-8 bytes */
  function arg(){return i<L.length?L[i++]:undefined}
  function ptrOf(v){ /* p and P: the address of the string's buffer (in the heap, where a 64-bit perl's are), 0 for undef */
    if(v===undefined||v===null)return '\0'.repeat(8);
    var P0=R.ptrs||(R.ptrs={next:0x5564a713c6c0,at:{}}),a=P0.next;P0.next+=Math.ceil((str(v).length+1)/16)*16+16;P0.at[a]=str(v);return intBytes(a,8,false);
  }
  function packT(T){
    var o='';
    for(var q=0;q<T.length;q++){var k=T[q],c=k.c,n=k.n,big=k.mods.indexOf('>')>=0;
      if(k.slash){ /* n/a*: the length, packed as k says, then the string after it */
        var nx=T[++q],v0=arg(),sv=str(v0===undefined?'':v0),len=nx.n===null||nx.n<0?sv.length+(nx.c==='Z'?1:0):Math.min(nx.n,sv.length);
        o+=packOne(c,k.mods,len);i--;o+=packT([{c:nx.c,mods:nx.mods,n:len}]);continue}
      if(c==='('){var rep=n===null?1:n;for(var r=0;r!==rep&&(rep>=0||i<L.length);r++)o+=packT(k.g);continue}
      if(c==='a'||c==='A'||c==='Z'){var s=(function(v){return v===undefined?'':str(v)})(arg());if(n===null)n=1;if(n<0)n=s.length+(c==='Z'?1:0);var pad=c==='A'?' ':'\0';var x=s.slice(0,c==='Z'?Math.max(0,n-1):n);o+=x+pad.repeat(n-x.length);continue}
      if(c==='b'||c==='B'){var bs=(function(v){return v===undefined?'':str(v)})(arg());if(n===null)n=1;if(n<0)n=bs.length;var by=0,nb=0;for(var e=0;e<n;e++){var bit=(bs.charCodeAt(e)||0)&1;if(c==='B')by|=bit<<(7-nb);else by|=bit<<nb;if(++nb===8){o+=String.fromCharCode(by);by=0;nb=0}}if(nb)o+=String.fromCharCode(by);continue}
      if(c==='h'||c==='H'){var hs=(function(v){return v===undefined?'':str(v)})(arg());if(n===null)n=1;if(n<0)n=hs.length;for(var e2=0;e2<n;e2+=2){var d1=parseInt(hs.charAt(e2)||'0',16)||0,d2=e2+1<n?parseInt(hs.charAt(e2+1)||'0',16)||0:0;o+=String.fromCharCode(c==='H'?d1<<4|d2:d2<<4|d1)}continue}
      if(c==='x'){if(k.mods.indexOf('!')>=0){var al=n||1;while(o.length%al)o+='\0'}else o+='\0'.repeat(n===null?1:n<0?0:n);continue}
      if(c==='X'){var bk=n===null?1:n<0?0:n;if(k.mods.indexOf('!')>=0)bk=o.length%(n||1);if(bk>o.length)R.die("'X' outside of string in pack");o=o.slice(0,o.length-bk);continue}
      if(c==='@'){var at=n===null?0:n;o=o.length>at?o.slice(0,at):o+'\0'.repeat(at-o.length);continue}
      if(c==='.'){var pos=toInt(arg());o=o.length>pos?o.slice(0,pos):o+'\0'.repeat(pos-o.length);continue}
      if(c==='u'){var us=arg();o+=uuenc(us===undefined?'':str(us),n);continue}
      if(c==='P'){o+=ptrOf(i<L.length?arg():'');continue} /* one pointer whatever the count, to a structure that long */
      if(c==='w'){var cnt=n===null?1:n;for(var w=0;w!==cnt&&(cnt>=0||i<L.length);w++){var wv=num(arg());if(wv<0)R.die('Cannot compress negative numbers in pack');var wb=typeof wv==='bigint'?wv:BigInt(Math.floor(wv)),ws=[Number(wb&127n)];wb>>=7n;while(wb>0n){ws.unshift(Number(wb&127n)|128);wb>>=7n}o+=String.fromCharCode.apply(null,ws)}continue}
      if(!PSIZE[c]&&c!=='U'&&c!=='W')R.die("Invalid type '"+c+"' in pack");
      if((c==='C'||c==='U')&&n===0){umode=c==='U';continue}
      var cn=n===null?1:n;
      for(var j=0;j!==cn&&(cn>=0||i<L.length);j++)o+=packOne(c,k.mods,c==='p'&&i>=L.length?'':arg());
    }
    return o;
  }
  function packOne(c,mods,v){
    var big=mods.indexOf('>')>=0,nat=mods.indexOf('!')>=0;
    switch(c){
      case 'c':case 'C':return String.fromCharCode(toInt(v)&255);
      case 'W':return String.fromCodePoint(Math.max(0,toInt(v)));
      case 's':case 'S':return intBytes(num(v),2,big);
      case 'n':return intBytes(num(v),2,true);case 'v':return intBytes(num(v),2,false);
      case 'N':return intBytes(num(v),4,true);case 'V':return intBytes(num(v),4,false);
      case 'i':case 'I':return intBytes(num(v),4,big);
      case 'l':case 'L':return intBytes(num(v),nat?8:4,big);
      case 'q':case 'Q':case 'j':case 'J':return intBytes(num(v),8,big);
      case 'p':return ptrOf(v);
      case 'U':if(!umode)return unescape(encodeURIComponent(String.fromCodePoint(Math.max(0,toInt(v)))));return String.fromCodePoint(Math.max(0,toInt(v)));
      case 'D':{var ld=ldBytes(nv(v));return big?ld.split('').reverse().join(''):ld}
      case 'f':case 'd':case 'F':{var dv=new DataView(new ArrayBuffer(8)),sz=c==='f'?4:8;if(sz===4)dv.setFloat32(0,nv(v),!big);else dv.setFloat64(0,nv(v),!big);var r='';for(var k=0;k<sz;k++)r+=String.fromCharCode(dv.getUint8(k));return r}
    }
    return '';
  }
};
RP.unpack=function(t,s){var R=this,p=0,o=[];unpackT(packTokens(t),o);return o;
  function unpackT(T,out){
    for(var q=0;q<T.length;q++){var k=T[q],c=k.c,n=k.n;
      if(c==='%'){var nxt=T[++q],tmp=[];unpackT([nxt],tmp);var bits=k.bits,sum=0n;tmp.forEach(function(v){sum+=typeof v==='bigint'?v:BigInt(Math.trunc(Number(v)))});
        if(nxt.c==='b'||nxt.c==='B'){sum=0n;tmp.forEach(function(v){sum+=BigInt((str(v).match(/1/g)||[]).length)})}
        out.push(norm(bits>=64?sum:sum&((1n<<BigInt(bits))-1n)));continue}
      if(k.slash){var cntv=[];unpackT([{c:c,mods:k.mods,n:1}],cntv);var nx=T[++q];unpackT([{c:nx.c,mods:nx.mods,n:toInt(cntv[0])}],out);continue}
      if(c==='('){var rep=n===null?1:n;for(var r=0;r!==rep&&(rep>=0||p<s.length);r++)unpackT(k.g,out);continue}
      if(c==='a'||c==='A'||c==='Z'){if(n===null)n=1;var x=n<0?s.slice(p):s.slice(p,p+n);
        if(c==='Z'){var z=x.indexOf('\0');if(z>=0){if(n<0){p+=z+1;out.push(x.slice(0,z));continue}x=x.slice(0,z)}else if(n<0){p+=x.length;out.push(x);continue}p+=n<0?x.length:Math.min(n,s.length-p);out.push(x);continue}
        p+=x.length;if(c==='A')x=x.replace(/[\0 \t\n\r\f]+$/,'');out.push(x);continue}
      if(c==='b'||c==='B'){if(n===null)n=1;if(n<0)n=(s.length-p)*8;var bs='';for(var e=0;e<n;e++){var by=s.charCodeAt(p+(e>>3))&255;bs+=c==='B'?by>>(7-(e&7))&1:by>>(e&7)&1}p+=Math.ceil(n/8);out.push(bs);continue}
      if(c==='h'||c==='H'){if(n===null)n=1;if(n<0)n=(s.length-p)*2;var hs='';for(var e2=0;e2<n;e2++){var b2=s.charCodeAt(p+(e2>>1))&255,d=c==='H'?(e2&1?b2&15:b2>>4):(e2&1?b2>>4:b2&15);hs+=d.toString(16)}p+=Math.ceil(n/2);out.push(hs);continue}
      if(c==='x'){if(k.mods.indexOf('!')>=0){var al=n||1;while(p%al)p++}else p+=n===null?1:n<0?0:n;if(p>s.length)R.die("'x' outside of string in unpack");continue}
      if(c==='X'){var bk=n===null?1:n<0?0:n;if(k.mods.indexOf('!')>=0)bk=p%(n||1);if(bk>p)R.die("'X' outside of string in unpack");p-=bk;continue}
      if(c==='@'){p=n===null?0:n;if(p>s.length)R.die("'@' outside of string in unpack");continue}
      if(c==='.'){out.push(p);continue}
      if(c==='w'){var cw=n===null?1:n;for(var w=0;w!==cw&&p<s.length;w++){var wb=0n,ch;do{ch=s.charCodeAt(p++);wb=(wb<<7n)|BigInt(ch&127)}while(ch&128&&p<s.length);out.push(norm(wb))}continue}
      if(c==='u'){var ud=uudec(s,p);out.push(ud[0]);p=ud[1];continue}
      if(c==='p'||c==='P'){var pc=c==='P'?1:n===null?1:n;for(var pi=0;pi!==pc&&p+8<=s.length;pi++){var ad=Number(bytesInt(s,p,8,false,false));p+=8;
        var ps=ad&&R.ptrs?R.ptrs.at[ad]:undefined;out.push(ad?(ps===undefined?'':c==='P'?ps.slice(0,n===null?1:n):ps):undefined)}continue}
      if(c==='U'||c==='W'){var cu=n===null?1:n;for(var u=0;u!==cu&&p<s.length;u++){var cp=s.codePointAt(p);p+=cp>0xFFFF?2:1;out.push(cp)}continue}
      if(!PSIZE[c])R.die("Invalid type '"+c+"' in unpack");
      var sz=psz(k),cn=n===null?1:n,big=k.mods.indexOf('>')>=0,sg=k.mods.indexOf('!')>=0;
      for(var j=0;j!==cn&&p+sz<=s.length;j++){
        var v;
        switch(c){
          case 'c':v=bytesInt(s,p,1,false,true);break;case 'C':v=s.charCodeAt(p)&255;break;
          case 's':v=bytesInt(s,p,2,big,true);break;case 'S':v=bytesInt(s,p,2,big,false);break;
          case 'n':v=bytesInt(s,p,2,true,sg);break;case 'v':v=bytesInt(s,p,2,false,sg);break;
          case 'N':v=bytesInt(s,p,4,true,sg);break;case 'V':v=bytesInt(s,p,4,false,sg);break;
          case 'i':case 'l':case 'q':case 'j':v=bytesInt(s,p,sz,big,true);break;
          case 'I':case 'L':case 'Q':case 'J':v=bytesInt(s,p,sz,big,false);break;
          case 'D':v=ldValue(big?s.slice(p,p+16).split('').reverse().join(''):s,big?0:p);break;
          case 'f':case 'd':case 'F':{var dv=new DataView(new ArrayBuffer(8));for(var b3=0;b3<sz;b3++)dv.setUint8(b3,s.charCodeAt(p+b3)&255);v=sz===4?dv.getFloat32(0,!big):dv.getFloat64(0,!big);break}
        }
        out.push(v);p+=sz;
      }
    }
  }
};
/* formats and write: the fields of a picture line (@<<< left, @>>> right, @||| centred, @##.## numbers, @* all of it; ^ the same but
   taking from the variable what fits, a word at a time; ~ leaves out a line with nothing in it, ~~ repeats it while there is); the
   format named by $~ (the handle's name), and at the top of each page of $= lines the one named by $^ (NAME_TOP) */
RP.fmtLine=function*(f,out){
  var pic=f.pic,boxes=f.args?yield* f.args():[],bi=0,suppress=/~/.test(pic),rep=/~~/.test(pic),R=this;
  pic=pic.replace(/~/g,' ');
  var re=/([@^])(\*|<+|>+|\|+|#*(?:\.#+)?|0#*(?:\.#+)?)?/g;
  for(var guard=0;guard<500;guard++){
    var line='',last=0,m,any=false;re.lastIndex=0;bi=0;
    while((m=re.exec(pic))){
      line+=pic.slice(last,m.index);last=re.lastIndex;
      var b=boxes[bi++]||{v:undefined},kind=m[2]||'',w=1+kind.length,v=b.v,t;
      if(kind==='*'){t=v===undefined?'':str(v);if(m[1]==='^'){b.v='';}if(t.slice(-1)==='\n')t=t.slice(0,-1);if(t!=='')any=true;line+=t;continue}
      if(/^0?#/.test(kind)){
        if(v===undefined||m[1]==='^'&&v===undefined){line+=' '.repeat(w);continue}
        var dec=kind.indexOf('.')>=0?kind.length-kind.indexOf('.')-1:0,ns=sprintf(R,'%'+(kind.charAt(0)==='0'?'0':'')+w+'.'+dec+'f',[v]);any=true;
        line+=ns.length>w?'#'.repeat(w):ns;continue;
      }
      var full=v===undefined?'':str(v);
      if(m[1]==='^'){ /* as many words as fit, taken off the variable */
        full=full.replace(/^\s+/,'');var take;
        if(full.length<=w&&full.indexOf('\n')<0)take=full;
        else{var cut=full.slice(0,w+1),nlp=cut.indexOf('\n');if(nlp>=0&&nlp<=w)take=full.slice(0,nlp);else{var sp=Math.max(cut.lastIndexOf(' '),cut.lastIndexOf('-')+1,cut.lastIndexOf('\t'));take=sp>0?full.slice(0,sp).replace(/\s+$/,''):full.slice(0,w)}}
        b.v=full.slice(take.length).replace(/^[ \t]*\n?/,'');t=take;
      }else{var nl=full.indexOf('\n');t=nl>=0?full.slice(0,nl):full;t=t.slice(0,w)}
      if(t!=='')any=true;
      var pad=w-t.length;
      line+=kind.charAt(0)==='>'?' '.repeat(pad)+t:kind.charAt(0)==='|'?' '.repeat(Math.floor(pad/2))+t+' '.repeat(pad-Math.floor(pad/2)):t+' '.repeat(pad);
    }
    line+=pic.slice(last);
    if(suppress&&!any&&f.args)break;
    out.push(line.replace(/ +$/,''));
    if(!rep||!any)break;
  }
};
RP.writeF=function*(f){
  var fh=f===null?this.sel:this.fh(f);
  if(!fh)this.die('Undefined format "STDOUT" called');
  var nm=fh.name&&fh.name.indexOf('::')>=0?fh.name:'main::'+(fh.lex?'STDOUT':fh.name),selName=this.sel&&this.sel.name;
  var fmtN=fh===this.sel&&this.sv('main::~').v!==undefined?str(this.sv('main::~').v):nm.replace(/^main::/,''),topN=fh===this.sel&&this.sv('main::^').v!==undefined?str(this.sv('main::^').v):fmtN+'_TOP';
  var F=this.formats[fmtN.indexOf('::')>=0?fmtN:'main::'+fmtN];
  if(!F)this.die('Undefined format "'+fmtN+'" called');
  var body=[];for(var i=0;i<F.length;i++)yield* this.fmtLine(F[i],body);
  var T=this.formats[topN.indexOf('::')>=0?topN:'main::'+topN],page=toInt(this.sv('main::=').v===undefined?60:this.sv('main::=').v);
  if(fh.left===undefined)fh.left=0;
  var pre='';
  if(T&&fh.left<body.length){var top=[];for(var j=0;j<T.length;j++)yield* this.fmtLine(T[j],top);pre=(fh.pages?'\f':'')+(top.length?top.join('\n')+'\n':'');fh.pages=(fh.pages||0)+1;fh.left=page-top.length}
  fh.left=Math.max(0,fh.left-body.length);
  return this.write(fh,pre+(body.length?body.join('\n')+'\n':''));
};
/* fork, wait and waitpid. The child is the same program run again from its start: it goes through what the parent did up to the
   fork in silence, given what the parent was given each time it asked the world something (a line typed, the time, a test of a
   file, a command's status and output, what fork and wait returned: the journal below), so that it reaches the fork with the same
   variables, and there fork returns 0 to it. Its output, and changes to files, start from there. Perl flushes its output before
   forking (PERL_FLUSHALL_FOR_CHILD), so nothing written before the fork comes out twice. Then the processes take turns as Linux
   runs them: the parent goes on first and the child runs when the parent waits, sleeps or ends; each has its own output buffer,
   flushed as perl flushes it. wait and waitpid give -1 with $! "No child processes" when there is no child to wait for, and set
   $? to the child's status (exit's value times 256, 65280 when it died), or to -1. */
RP.jnext=function(){var e=this.rp[this.rpi++];this.jr.push(e);if(this.rpi>=this.rp.length)this.live();return e};
RP.jput=function(e){if(this.jr.length<JMAX)this.jr.push(e);else this.jfull=true;return e};
RP.live=function(){ /* the replay has reached the fork that made this process: from here on it is itself */
  this.rp=null;this.out='';this.errBuf='';this.files.forEach(function(f){f.buf=''});
};
/* a writing end of a pipe, as perl's buffering gives it to the reader: a handle to a pipe is block-buffered (PerlIO's 8192 bytes, then
   at close or exit), except STDOUT when it was a terminal as perl started, which stays line-buffered when the child's STDOUT is made the
   pipe, and with $| everything at once (trixie's perl 5.40.1). lb() says how: true by line, false by block, null to drop it */
function pipeOut(pp,lb,af){
  var st='';
  function move(n){if(n>0){pp.buf+=st.slice(0,n);st=st.slice(n);if(SYSCALL)SYSCALL();if(pp.wake)pp.wake(pp)}}
  return {get v(){return st},set v(x){st=x;var m=lb();if(m===null){st='';return}move(af&&af()?st.length:m?st.lastIndexOf('\n')+1:Math.floor(st.length/8192)*8192)},flush:function(){move(st.length)}};
}
RP.forkOpen=function*(target,mode,pkg){ /* open(FH, "-|") and open(FH, "|-"): a fork, with a pipe from the child's STDOUT to FH, or from FH to its STDIN */
  var fh;
  if(target instanceof Box||target instanceof ABox||target instanceof HBox){if(target.v instanceof Ref&&target.v.t==='GLOB'&&target.v.v instanceof FH)fh=target.v.v;else{fh=new FH('$fh');fh.lex=target.lexName||'fh';target.v=new Ref('GLOB',fh)}}
  else fh=this.fh(target,pkg,true);
  if(fh.isOpen&&!fh.std)yield* this.closeG(fh);
  this.flush();
  var e=yield {k:'fork',pipe:mode};
  if(e.r===undefined){this.errno=e.e;return undefined}
  if(e.r===0)return 0;
  var R=this,pp=e.pobj||{buf:'',closed:true};
  Object.assign(fh,{pos:0,data:'',buf:'',kb:false,eof:false,std:null,src:null,isDir:false,slurped:false,wpath:null,path:null,mem:null,ln:0,isOpen:true,pipeKid:e.r,pipe:pp});
  if(mode==='-|')fh.mode='<';
  else{fh.mode='>';fh.mem=pipeOut(pp,function(){return R.rp?null:false})}
  return e.r;
};
var SIGS={HUP:1,INT:2,QUIT:3,ILL:4,TRAP:5,ABRT:6,BUS:7,FPE:8,KILL:9,USR1:10,SEGV:11,USR2:12,PIPE:13,ALRM:14,TERM:15,STKFLT:16,CHLD:17,CONT:18,STOP:19,TSTP:20,TTIN:21,TTOU:22};
RP.killG=function*(L){ /* kill SIGNAL, PIDS: to this program's own processes as Linux delivers it (the handler in %SIG, or the end of the process);
                          any other process is counted as signalled, as before */
  if(!L.length)return 0;
  var s=str(L[0]).replace(/^-/,'').replace(/^SIG/,''),n=/^\d+$/.test(s)?+s:SIGS[s];
  if(n===undefined)this.die('Unrecognized signal name "'+s+'"');
  var name=Object.keys(SIGS).filter(function(k){return SIGS[k]===n})[0]||'NUM'+n;
  var e=yield {k:'kill',sig:n,name:name,pids:L.slice(1).map(toInt)};if(e.e)this.errno=e.e;return e.r;
};
RP.forkG=function*(){this.flush();var e=yield {k:'fork'};if(e.e)this.errno=e.e;return e.r};
RP.waitG=function*(pid,fl){var e=yield {k:'wait',pid:toInt(pid),fl:toInt(fl)};this.sv('main::?').v=e.st;if(e.e)this.errno=e.e;return e.r};
RP.rand=function(){ /* perl's own drand48 (util.c, Perl_drand48_r), seeded by srand, or on the first rand as perl seeds itself */
  if(this.rs===undefined)this.srand();
  this.rs=(this.rs*0x5DEECE66Dn+0xBn)&0xFFFFFFFFFFFFn;
  return Number(this.rs)/281474976710656;
};
var JMAX=1000000;
["ftest","stat","unlinkF","mkdirF","rmdirF","renameF","chmodF","time","globF","readlinkF"].forEach(function(n){ /* what the child is given again, not asked again, in its replay */
  var f=RP[n];RP[n]=function(){if(this.rp){var e=this.jnext();this.errno=e.e;return e.r}var r=f.apply(this,arguments);this.jput({r:r,e:this.errno});return r};
});
RP.vec=function(s,o,b){var bits=toInt(b),off=toInt(o)*bits,byte=s.charCodeAt(off>>3)||0;if(bits>=8)return byte;return (byte>>(off&7))&((1<<bits)-1)};
RP.crypt=function(p,s){return s.slice(0,2)+'xxxxxxxxxxx'};
RP.readlinkF=function(p){var n=P.find(this.abs(p),true);if(!n||n.type!=='s'){this.errno=n?22:2;return undefined}return n.sym};
RP.globF=function(pat){
  var R=this,out=[];
  str(pat).trim().split(/\s+/).filter(Boolean).forEach(function(p){
    if(!/[*?[]/.test(p)){out.push(p);return}
    var abs=p.charAt(0)==='/',parts=p.split('/').filter(function(x,i){return x!==''||i===0&&false}),bases=[abs?'/':''];
    parts.forEach(function(seg,si){
      var next=[];
      bases.forEach(function(b){
        if(!/[*?[]/.test(seg)){next.push(b+(b&&!/\/$/.test(b)?'/':'')+seg);return}
        var dir=P.find(R.abs(b||'.'));if(!dir||dir.type!=='d')return;
        var re=P.globRe(seg);
        Object.keys(dir.kids).sort().forEach(function(k){if(k.charAt(0)==='.'&&seg.charAt(0)!=='.')return;if(re.test(k))next.push(b+(b&&!/\/$/.test(b)?'/':'')+k)});
      });
      bases=next;
    });
    bases.forEach(function(b){out.push(toB(b))});
  });
  return out;
};
RP.globNext=function(L,id){var s=this.gl||(this.gl={});if(!s[id])s[id]=L.slice();var v=s[id].shift();if(v===undefined)delete s[id];return v};
RP.constant=function(name,L){var v=L.slice();this.defsub(name,function*(A,W){return W===1?v.slice():v[v.length-1]})};
RP.inherit=function(pkg,L,norq,file,ln){
  var R=this,isa=this.av(pkg+'::ISA');
  L.forEach(function(p){
    if(!norq&&!MODS[p]&&!/^(Exporter|IO::Handle|IO::File|Tie::Hash|Tie::Array|Tie::Scalar)$/.test(p)){
      throw new Die("Can't locate "+p.replace(/::/g,'/')+'.pm in @INC (you may need to install the '+p+' module) (@INC entries checked: '+R.av('main::INC').join(' ')+') at /usr/share/perl/5.40/parent.pm line 16.\nBEGIN failed--compilation aborted at '+file+' line '+ln+'.\n');
    }
    if(isa.indexOf(p)<0)isa.push(p);R.pkgs[p]=true;
  });
};
RP.importSub=function(pkg,mod,name,file,ln){var f=this.subs[mod+'::'+name];if(!f)throw new Die('"'+name+'" is not exported by the '+mod+' module\nCan\'t continue after import errors at '+file+' line '+ln+'.\nBEGIN failed--compilation aborted'+(ln?' at '+file+' line '+ln:'')+'.\n');this.subs[pkg+'::'+name]=f};
RP.importVar=function(pkg,mod,name){var s=name.charAt(0),n=name.slice(1);if(s==='$')this.S[pkg+'::'+n]=this.sv(mod+'::'+n);else if(s==='@')this.A[pkg+'::'+n]=this.av(mod+'::'+n);else this.H[pkg+'::'+n]=this.hv(mod+'::'+n)};

/* eval */
RP.evalB=function*(f,W){
  var m=this.LS.length,d=this.depth,ln=this.ln;
  try{var r=yield* f(W);this.sv('main::@').v='';return r}
  catch(e){
    this.unwind(m);
    if(e instanceof Exit)throw e;
    if(e instanceof Die){this.sv('main::@').v=e.v}
    else if(e&&e.k==='stop')throw e;
    else{this.sv('main::@').v=this.at(jsErr(e))}
    this.ln=ln;
    return W===1?[]:undefined;
  }
};
function jsErr(e){var m=String(e&&e.message||e);if(/Maximum call stack/.test(m))return 'Deep recursion limit exceeded';if(/Invalid array length|out of memory/i.test(m))return 'Out of memory!';return m}
RP.evalSrc=function(code,snap,pkg,flags,ln){
  var c=compile(str(code),{file:'(eval '+(++this.evals)+')',scope:snap,pkg:pkg,strict:false,known:this.known,warn:flags.W,say:flags.say,flags:flags,needIdx:this.needIdx});
  if(c.errs){var msg=c.errs.join('\n')+'\n';return '(function*(W){R.sv("main::@").v='+J(msg)+';return W===1?[]:undefined})'}
  return '(function*(W){var fn0=R.fn;R.fn='+J(c.file)+';try{var r=yield* R.evalB(function*(W){'+c.body+'},W);return r}finally{R.fn=fn0}})';
};

/* ================= the modules ================= */
function setupModules(R){
  function def(n,f){R.subs[n]=f;f.__name=n;R.pkgs[n.replace(/::[^:]*$/,'')]=true}
  function ret(W,L){return W===1?L:L[L.length-1]}
  function nums(A){return A.map(function(x){return num(x)})}
  def('List::Util::sum',function*(A){if(!A.length)return undefined;var s=0;for(var i=0;i<A.length;i++)s=add(s,num(A[i]));return s});
  def('List::Util::sum0',function*(A){var s=0;for(var i=0;i<A.length;i++)s=add(s,num(A[i]));return s});
  def('List::Util::product',function*(A){var s=1;for(var i=0;i<A.length;i++)s=mul(s,num(A[i]));return s});
  def('List::Util::max',function*(A){if(!A.length)return undefined;var m=A[0];for(var i=1;i<A.length;i++)if(num(A[i])>num(m))m=A[i];return m});
  def('List::Util::min',function*(A){if(!A.length)return undefined;var m=A[0];for(var i=1;i<A.length;i++)if(num(A[i])<num(m))m=A[i];return m});
  def('List::Util::maxstr',function*(A){if(!A.length)return undefined;var m=str(A[0]);for(var i=1;i<A.length;i++)if(str(A[i])>m)m=str(A[i]);return m});
  def('List::Util::minstr',function*(A){if(!A.length)return undefined;var m=str(A[0]);for(var i=1;i<A.length;i++)if(str(A[i])<m)m=str(A[i]);return m});
  function blk(kind){return function*(A,W){var f=R.dc(A[0]),L=A.slice(1),u=R.sv('main::_'),old=u.v;try{for(var i=0;i<L.length;i++){u.v=L[i];var r=bool(yield* R.call(f,[],0));
    if(kind==='first'&&r)return L[i];if(kind==='any'&&r)return 1;if(kind==='all'&&!r)return NO;if(kind==='none'&&r)return NO;if(kind==='notall'&&!r)return 1}}finally{u.v=old}
    return kind==='first'?undefined:kind==='any'||kind==='notall'?NO:1}}
  ['first','any','all','none','notall'].forEach(function(k){def('List::Util::'+k,blk(k))});
  def('List::Util::reduce',function*(A){var f=R.dc(A[0]),L=A.slice(1);if(!L.length)return undefined;var cp=R.callerPkg||'main',ba=R.sv(cp+'::a'),bb=R.sv(cp+'::b'),oa=ba.v,ob=bb.v,acc=L[0];
    try{for(var i=1;i<L.length;i++){ba.v=acc;bb.v=L[i];acc=yield* R.call(f,[],0)}}finally{ba.v=oa;bb.v=ob}return acc});
  def('List::Util::shuffle',function*(A,W){var L=A.slice();for(var i=L.length-1;i>0;i--){var j=Math.floor(R.rand()*(i+1)),t=L[i];L[i]=L[j];L[j]=t}return ret(W,L)});
  def('List::Util::uniq',function*(A,W){var s=new Set(),o=[];A.forEach(function(x){var k=x===undefined?'\u0000undef':str(x);if(!s.has(k)){s.add(k);o.push(x)}});return W===1?o:o.length});
  R.subs['List::Util::uniqstr']=R.subs['List::Util::uniq'];
  def('List::Util::uniqnum',function*(A,W){var s=new Set(),o=[];A.forEach(function(x){var k=String(num(x));if(!s.has(k)){s.add(k);o.push(x)}});return W===1?o:o.length});
  def('List::Util::head',function*(A,W){var n=toInt(A[0]),L=A.slice(1);return ret(W,n<0?L.slice(0,n):L.slice(0,n))});
  def('List::Util::tail',function*(A,W){var n=toInt(A[0]),L=A.slice(1);return ret(W,n<0?L.slice(-n):L.slice(Math.max(0,L.length-n)))});
  def('List::Util::pairs',function*(A,W){var o=[];for(var i=0;i<A.length;i+=2)o.push(new Ref('ARRAY',[A[i],A[i+1]]));return ret(W,o)});
  def('List::Util::pairkeys',function*(A,W){var o=[];for(var i=0;i<A.length;i+=2)o.push(A[i]);return ret(W,o)});
  def('List::Util::pairvalues',function*(A,W){var o=[];for(var i=0;i<A.length;i+=2)o.push(A[i+1]);return ret(W,o)});
  def('Scalar::Util::blessed',function*(A){var v=A[0];return v instanceof Ref&&v.v.__pkg?v.v.__pkg:undefined});
  def('Scalar::Util::reftype',function*(A){var v=A[0];return v instanceof Ref?refType(v):undefined});
  def('Scalar::Util::refaddr',function*(A){var v=A[0];return v instanceof Ref?addr(v.v):undefined});
  def('Scalar::Util::looks_like_number',function*(A){var v=A[0];if(v===undefined)return NO;if(typeof v!=='string')return 1;return /^\s*[+-]?(\d+\.?\d*([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?|0[xX][0-9a-fA-F]+|inf(inity)?|nan)\s*$/i.test(v)&&!/^\s*[+-]?0[xX]/.test(v)?1:NO});
  def('Scalar::Util::weaken',function*(){return undefined});
  def('Scalar::Util::readonly',function*(){return NO});
  def('Scalar::Util::dualvar',function*(A){return new Dual(num(A[0]),str(A[1]))});
  def('POSIX::floor',function*(A){return Math.floor(nv(A[0]))});
  def('POSIX::ceil',function*(A){return Math.ceil(nv(A[0]))});
  def('POSIX::round',function*(A){var x=nv(A[0]);return x<0?-Math.round(-x):Math.round(x)});
  def('POSIX::trunc',function*(A){return Math.trunc(nv(A[0]))});
  R.subs['POSIX::lround']=R.subs['POSIX::round'];
  [['WNOHANG',1],['WUNTRACED',2]].forEach(function(c){def('POSIX::'+c[0],function*(){return c[1]})});
  def('POSIX::WIFEXITED',function*(A){return (toInt(A[0])&127)===0?1:NO});def('POSIX::WEXITSTATUS',function*(A){return (toInt(A[0])>>8)&255});
  def('POSIX::WIFSIGNALED',function*(A){var s=toInt(A[0])&127;return s&&s!==127?1:NO});def('POSIX::WTERMSIG',function*(A){return toInt(A[0])&127});
  def('POSIX::WIFSTOPPED',function*(A){return (toInt(A[0])&255)===127?1:NO});def('POSIX::WSTOPSIG',function*(A){return (toInt(A[0])>>8)&255});
  def('POSIX::fmod',function*(A){return nv(A[0])%nv(A[1])});
  def('POSIX::pow',function*(A){return Math.pow(nv(A[0]),nv(A[1]))});
  def('POSIX::strftime',function*(A){return R.strftime(A[0],A.slice(1))});
  def('POSIX::strtol',function*(A,W){var v=parseInt(str(A[0]),A[1]===undefined?10:toInt(A[1]));v=isNaN(v)?0:v;return W===1?[v,0]:v});
  def('POSIX::isatty',function*(A){return A[0]===undefined?NO:1});
  [['INT_MAX',2147483647],['INT_MIN',-2147483648],['UINT_MAX',4294967295],['LONG_MAX',9223372036854775807n],['LONG_MIN',-9223372036854775808n],['DBL_MAX',1.7976931348623157e308],['EXIT_SUCCESS',0],['EXIT_FAILURE',1]].forEach(function(c){def('POSIX::'+c[0],function*(){return c[1]})});
  def('Data::Dumper::Dumper',function*(A){return R.dumper(A)});
  def('File::Basename::basename',function*(A){var s=str(A[0]).replace(/\/+$/,'');var b=s===''&&str(A[0])!==''?'/':s.slice(s.lastIndexOf('/')+1);for(var i=1;i<A.length;i++){var x=str(A[i]);if(b.endsWith(x)&&b!==x){b=b.slice(0,-x.length);break}}return b});
  def('File::Basename::dirname',function*(A){var s=str(A[0]).replace(/\/+$/,'');if(s==='')return str(A[0])?'/':'.';var i=s.lastIndexOf('/');if(i<0)return '.';var d=s.slice(0,i).replace(/\/+$/,'');return d||'/'});
  def('File::Basename::fileparse',function*(A,W){var s=str(A[0]),i=s.lastIndexOf('/'),dir=i<0?'./':s.slice(0,i+1),b=s.slice(i+1),suf='';for(var k=1;k<A.length;k++){var p=A[k],re=p instanceof Ref&&p.v.qr?new RegExp('(?:'+xlateRe(p.v.qr.src,'').src+')$'):new RegExp('(?:'+xlateRe(str(p),'').src+')$'),m=re.exec(b);if(m&&m.index>0){suf=b.slice(m.index);b=b.slice(0,m.index);break}}return ret(W,[b,dir,suf])});
  def('Cwd::getcwd',function*(){return R.cwd});R.subs['Cwd::cwd']=R.subs['Cwd::getcwd'];
  def('Cwd::abs_path',function*(A){return R.abs(A[0]===undefined?'.':A[0])});R.subs['Cwd::realpath']=R.subs['Cwd::abs_path'];
  def('Time::HiRes::time',function*(){return P.now().getTime()/1000});
  def('Time::HiRes::sleep',function*(A){return yield* R.sleepF(A[0])});
  def('Time::HiRes::usleep',function*(A){yield* R.sleepF(nv(A[0])/1e6);return A[0]});
  var COL={clear:0,reset:0,bold:1,dark:2,faint:2,italic:3,underline:4,underscore:4,blink:5,reverse:7,concealed:8,black:30,red:31,green:32,yellow:33,blue:34,magenta:35,cyan:36,white:37,on_black:40,on_red:41,on_green:42,on_yellow:43,on_blue:44,on_magenta:45,on_cyan:46,on_white:47};
  function col(s){var c=str(s).split(/[\s,]+/).filter(Boolean).map(function(w){if(!(w.toLowerCase() in COL))R.die('Invalid attribute name '+w);return COL[w.toLowerCase()]});return c.length?'\x1b['+c.join(';')+'m':''}
  def('Term::ANSIColor::color',function*(A){return col(A[0])});
  def('Term::ANSIColor::colored',function*(A){if(A[0] instanceof Ref)return col(A[0].v.map(str).join(' '))+A.slice(1).map(str).join('')+'\x1b[0m';return col(A.slice(1).map(str).join(' '))+str(A[0])+'\x1b[0m'});
  def('Term::ANSIColor::colorstrip',function*(A){return A.map(str).join('').replace(/\x1b\[[\d;]*m/g,'')});
  def('Carp::croak',function*(A){R.ln=R.callLn();R.dieList(A)});R.subs['Carp::confess']=R.subs['Carp::croak'];
  def('Carp::carp',function*(A){var l=R.ln;R.ln=R.callLn();R.warnList(A);R.ln=l;return 1});R.subs['Carp::cluck']=R.subs['Carp::carp'];
  def('Time::Local::timelocal',function*(A){return Math.floor(new Date(toInt(A[5])<1000?toInt(A[5])+1900:toInt(A[5]),toInt(A[4]),toInt(A[3]),toInt(A[2]),toInt(A[1]),toInt(A[0])).getTime()/1000)});
  def('Time::Local::timegm',function*(A){return Math.floor(Date.UTC(toInt(A[5])<1000?toInt(A[5])+1900:toInt(A[5]),toInt(A[4]),toInt(A[3]),toInt(A[2]),toInt(A[1]),toInt(A[0]))/1000)});
  R.sv('Text::Wrap::columns').v=76;
  def('Text::Wrap::wrap',function*(A){var w=toInt(R.sv('Text::Wrap::columns').v)-1,ini=str(A[0]),sub2=str(A[1]),words=A.slice(2).map(str).join(' ').split(/\s+/).filter(Boolean),o=[],line=ini;
    words.forEach(function(x){if(line.length>(o.length?sub2:ini).length&&(line+' '+x).length>w){o.push(line);line=sub2+x}else line+=(line.length>(o.length?sub2:ini).length?' ':'')+x});o.push(line);return o.join('\n')});
  R.subs['Text::Wrap::fill']=R.subs['Text::Wrap::wrap'];
  def('Getopt::Std::getopts',function*(A){var spec=str(A[0]),h=A[1]instanceof Ref?A[1].v:null,args=R.av('main::ARGV'),ok=1;
    while(args.length&&/^-./.test(str(args[0]))){var a=str(args.shift());if(a==='--')break;for(var i=1;i<a.length;i++){var c=a.charAt(i),p=spec.indexOf(c);if(p<0){R.errOut('Unknown option: '+c+'\n');ok=NO;continue}if(spec.charAt(p+1)===':'){var v=a.slice(i+1)||args.shift();if(h)h.set(c,v);else R.sv('main::opt_'+c).v=v;break}if(h)h.set(c,1);else R.sv('main::opt_'+c).v=1}}return ok});
  R.subs['Getopt::Std::getopt']=R.subs['Getopt::Std::getopts'];
  def('Storable::dclone',function*(A){function cl(v){if(!(v instanceof Ref))return v;var c;if(v.t==='ARRAY')c=new Ref('ARRAY',v.v.map(cl));else if(v.t==='HASH'){var m=new Map();v.v.forEach(function(x,k){m.set(k,cl(x))});c=new Ref('HASH',m)}else if(v.t==='SCALAR')c=new Ref('SCALAR',new Box(cl(v.v.v)));else return v;if(v.v.__pkg)c.v.__pkg=v.v.__pkg;return c}return cl(A[0])});
  def('UNIVERSAL::can',function*(A){return R.can(A[0],A[1])});
  def('UNIVERSAL::isa',function*(A){return R.isaF(A[0],A[1])});
  def('UNIVERSAL::DOES',function*(A){return R.isaF(A[0],A[1])});
  def('UNIVERSAL::VERSION',function*(A){var c=A[0] instanceof Ref?A[0].v.__pkg:str(A[0]);return R.S[c+'::VERSION']?R.S[c+'::VERSION'].v:undefined});
  delete R.pkgs.UNIVERSAL;
}
RP.callLn=function(){var c=this.callers&&this.callers.length>1?this.callers[this.callers.length-2]:null;return c?c.ln:this.ln};

/* ================= compiling ================= */
var HELP={str:str,num:num,nv:nv,bool:bool,add:add,sub:sub,mul:mul,div:div,mod:mod,pow:pow,bitop:bitop,toInt:toInt,sprintf:sprintf,quotemeta:quotemeta,Ref:Ref,Box:Box,ABox:ABox,HBox:HBox,Glob:Glob,NO:NO,Die:Die,Exit:Exit};
var HDR='var '+Object.keys(HELP).map(function(k){return k+'=H.'+k}).join(',')+';';
function prescan(src){ /* the subs the program defines, so that a call before the definition needs no parentheses */
  var k=new Set(),re=/\bsub\s+([A-Za-z_][\w:]*)(\s*\(\s*&)?/g,m;k.block=new Set();while((m=re.exec(src))){k.add(m[1].replace(/^.*::/,''));if(m[2])k.block.add(m[1].replace(/^.*::/,''))}return k;
}
function compile(src,o){
  var known=o.known||prescan(src);if(o.known)prescan(src).forEach(function(x){known.add(x)});
  var p=new Parser(src,o.file,known,o.line!==undefined?o.line:1),ast;p.sayOn=!!(o.say||o.flags&&o.flags.say);
  try{ast=p.program()}
  catch(e){if(e instanceof PErr)return {errs:[e.msg+(e.noexec?'':'\nExecution of '+o.file+' aborted due to compilation errors.')]};throw e}
  if(o.wrap)ast=o.wrap(ast);
  var fl=o.flags||{};
  var c=new Comp({file:o.file,warn:o.warn,strict:o.strict,say:o.say,known:known,scope:o.scope,pkg:o.pkg});
  if(fl.sV)c.sV=true;if(fl.sR)c.sR=true;if(fl.sS)c.sS=true;
  var body;
  try{
    c.fns[0].closure=!!o.scope;
    body=c.stmts(ast,!!o.scope);
  }catch(e){if(e instanceof PErr)return {errs:[e.msg+'\nExecution of '+o.file+' aborted due to compilation errors.']};throw e}
  if(c.errs.length){
    if(c.beginFail&&c.errs.length===1)return {errs:c.errs,status:2};
    return {errs:[c.errs.join('\n')+(c.beginFail?'':'\nExecution of '+o.file+' aborted due to compilation errors.')]};
  }
  var once=[];
  if(c.W)c.uses.forEach(function(u,f){if(u.n===1&&u.ln)once.push({f:f,ln:u.ln})});
  var head=(c.gdecl.length?'var '+c.gdecl.join(',')+';':'')+(c.fns[0].temps.length?'var '+c.fns[0].temps.join(',')+';':'');
  return {body:head+c.prologue.join('')+c.hoisted.join('')+body,once:once,data:p.data,file:o.file,say:c.say,usedW:c.usedW||c.W,utf8:c.utf8};
}

/* ================= running it ================= */
var VERSION_TEXT=['','This is perl 5, version 40, subversion 1 (v5.40.1) built for x86_64-linux-gnu-thread-multi','(with 70 registered patches, see perl -V for more detail)','','Copyright 1987-2025, Larry Wall','',
  'Perl may be copied only under the terms of either the Artistic License or the','GNU General Public License, which may be found in the Perl 5 source kit.','',
  'Complete documentation for Perl, including FAQ lists, should be found on','this system using "man perl" or "perldoc perl".  If you have access to the','Internet, point your browser at https://www.perl.org/, the Perl Home Page.',''];
var HELP_TEXT=['Usage: perl [switches] [--] [programfile] [arguments]','  -0[octal/hexadecimal] specify record separator (\\0, if no argument)','  -a                    autosplit mode with -n or -p (splits $_ into @F)',
  '  -C[number/list]       enables the listed Unicode features','  -c                    check syntax only (runs BEGIN and CHECK blocks)','  -d[t][:MOD]           run program under debugger or module Devel::MOD',
  '  -D[number/letters]    set debugging flags (argument is a bit mask or alphabets)','  -e commandline        one line of program (several -e\'s allowed, omit programfile)','  -E commandline        like -e, but enables all optional features',
  '  -f                    don\'t do $sitelib/sitecustomize.pl at startup','  -F/pattern/           split() pattern for -a switch (//\'s are optional)','  -g                    read all input in one go (slurp), rather than line-by-line (alias for -0777)',
  '  -i[extension]         edit <> files in place (makes backup if extension supplied)','  -Idirectory           specify @INC/#include directory (several -I\'s allowed)','  -l[octnum]            enable line ending processing, specifies line terminator',
  '  -[mM][-]module        execute "use/no module..." before executing program','  -n                    assume "while (<>) { ... }" loop around program','  -p                    assume loop like -n but print line also, like sed',
  '  -s                    enable rudimentary parsing for switches after programfile','  -S                    look for programfile using PATH environment variable','  -t                    enable tainting warnings','  -T                    enable tainting checks',
  '  -u                    dump core after parsing program','  -U                    allow unsafe operations','  -v                    print version, patchlevel and license','  -V[:configvar]        print configuration summary (or a single Config.pm variable)',
  '  -w                    enable many useful warnings','  -W                    enable all warnings','  -x[directory]         ignore text before #!perl line (optionally cd to directory)','  -X                    disable all warnings','  ','Run \'perldoc perl\' for more help with Perl.',''];
var CONFIG_TEXT=['Summary of my perl5 (revision 5 version 40 subversion 1) configuration:','   ','  Platform:','    osname=linux','    osvers=6.1.0','    archname=x86_64-linux-gnu-thread-multi',
  "    uname='linux localhost 6.1.0 #1 smp debian 6.1.0 x86_64 gnulinux '",'    hint=recommended','    useposix=true','    d_sigaction=define','    useithreads=define','    usemultiplicity=define','    use64bitint=define','    use64bitall=define',
  '    uselongdouble=undef','    usemymalloc=n','    default_inc_excludes_dot=define','  Compiler:',"    cc='x86_64-linux-gnu-gcc'","    optimize='-O2 -g'","    gccversion='14.2.0'",'    intsize=4','    longsize=8','    ptrsize=8','    doublesize=8',
  '  Built under linux','  Compiled at Aug 30 2026 08:53:55','  @INC:','    /etc/perl','    /usr/local/lib/x86_64-linux-gnu/perl/5.40.1','    /usr/local/share/perl/5.40.1','    /usr/lib/x86_64-linux-gnu/perl5/5.40','    /usr/share/perl5',
  '    /usr/lib/x86_64-linux-gnu/perl-base','    /usr/lib/x86_64-linux-gnu/perl/5.40','    /usr/share/perl/5.40','    /usr/local/lib/site_perl'];

function stmtOf(src,file){var p=new Parser(src,file,new Set(['print']),0);return p.program()}
function run(a,raw,w){
  var W=w.slice(1),code=null,file=null,o={warn:false,n:false,p:false,l:null,a:false,F:null,i:undefined,c:false,say:false,mods:[],rs:undefined},i=0;
  function bad(m,st){P.typeLine(m,'err');P.queue(function(){P.status(st)})}
  for(;i<W.length;i++){
    var x=W[i];
    if(x==='--'){i++;break}
    if(x.charAt(0)!=='-'||x==='-')break;
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j),rest=x.slice(j+1);
      if(c==='e'||c==='E'){var t=rest!==''?rest:W[++i];if(t===undefined){bad('No code specified for -'+c+'.',29);return}code=(code===null?'':code+'\n')+t;if(c==='E')o.say=true;break}
      if(c==='n'){o.n=true;continue}if(c==='p'){o.p=true;continue}if(c==='a'){o.a=true;o.n=true;continue}if(c==='c'){o.c=true;continue}
      if(c==='w'||c==='W'){o.warn=true;continue}if(c==='X'){o.warn=false;continue}
      if(c==='l'){var ol=/^[0-7]*/.exec(rest)[0];o.l=ol?String.fromCharCode(parseInt(ol,8)):'\n';j+=ol.length;continue}
      if(c==='0'){var oz=/^(x[0-9a-fA-F]+|[0-7]*)/.exec(rest)[0];j+=oz.length;o.rs=oz===''?'\0':oz==='0'?'':oz==='777'?null:oz.charAt(0)==='x'?String.fromCodePoint(parseInt(oz.slice(1),16)):String.fromCharCode(parseInt(oz,8));continue}
      if(c==='g'){o.rs=null;continue}
      if(c==='F'){var fp=rest!==''?rest:W[++i]||'';o.F=fp;o.a=true;o.n=true;break}
      if(c==='i'){o.i=rest;break}
      if(c==='I'){if(rest==='')i++;break}
      if(c==='M'||c==='m'){var md=rest!==''?rest:W[++i];if(!md){bad('Missing argument to -'+c+'.',29);return}o.mods.push(c==='m'&&md.indexOf('=')<0?md+' ()':md);break}
      if(c==='v'){P.say(VERSION_TEXT);return}
      if(c==='V'){if(rest.charAt(0)===':'){var cv={osname:'linux',archname:'x86_64-linux-gnu-thread-multi',version:'5.40.1',cc:'x86_64-linux-gnu-gcc',intsize:'4',ptrsize:'8'}[rest.slice(1)];P.say([rest.slice(1)+'='+(cv!==undefined?"'"+cv+"'":'UNKNOWN')+';']);return}P.say(CONFIG_TEXT);return}
      if(c==='h'){P.say(HELP_TEXT);return}
      if(/[sStTuUfxdDC]/.test(c)){if(c==='d'||c==='D'||c==='C'||c==='x')break;continue}
      bad('Unrecognized switch: -'+x.slice(j)+'  (-h will show valid options).',29);return;
    }
  }
  var args=W.slice(i),name='-e';
  var IN=P.stdin(),inLines=null;
  if(IN){inLines=IN.splice(0);inLines.open=!!IN.open;IN.open=false} /* a pipe or a file: all of it, as the engine's input() takes it */
  if(code===null){
    if(args.length){
      file=args.shift();name=file;
      var abs=P.norm(file.charAt(0)==='/'?file:(P.st.cwd==='/'?'':P.st.cwd)+'/'+file),n=P.find(abs);
      if(!n){bad('Can\'t open perl script "'+file+'": '+(P.shut(abs)?'Permission denied':'No such file or directory'),2);return}
      if(n.type==='d'){bad('Can\'t open perl script "'+file+'": Is a directory',25);return}
      n=P.unread(n);if(n.prot){bad('Can\'t open perl script "'+file+'": Permission denied',13);return}
      var T=P.text(n);code=T.join('\n')+(T.length&&!T.open?'\n':'');
      start();
      return;
    }
    name='-';
    if(inLines){code=inLines.join('\n')+'\n';inLines=[];start();return}
    P.input([],function(L){code=L.join('\n')+'\n';start()}); /* the program from the terminal, to ^D */
    return;
  }
  start();
  function start(){
    var m=/^#!.*\bperl\b(.*)/.exec(code.split('\n')[0]||'');
    if(m&&file){m[1].trim().split(/\s+/).forEach(function(sw){if(/^-[a-zA-Z]+$/.test(sw)){if(sw.indexOf('w')>=0)o.warn=true;if(sw.indexOf('n')>=0)o.n=true;if(sw.indexOf('p')>=0)o.p=true;if(sw.indexOf('l')>=0)o.l='\n';if(sw.indexOf('a')>=0)o.a=true}})}
    var pre=o.mods.map(function(md){var neg=md.charAt(0)==='-';if(neg)md=md.slice(1);var eq=md.indexOf('=');return (neg?'no ':'use ')+(eq<0?md:md.slice(0,eq)+' qw\x00'+md.slice(eq+1).split(',').join(' ')+'\x00')+';'}).join('');
    BYTES=!/^\s*use\s+utf8\b/m.test(code);
    var src=toB(code);
    var wrap=null;
    if(o.n||o.p){
      wrap=function(ast){
        var body=[];
        if(o.l!==null)body.push(stmtOf('chomp;',name)[0]);
        if(o.a){var F=o.F,pat=F===null?"' '":/^\/.*\/$/.test(F)||/^".*"$/.test(F)||/^'.*'$/.test(F)?F:'/'+F.replace(/\//g,'\\/')+'/';body.push(stmtOf('our @F = split('+pat+', $_, 0);',name)[0])}
        var loop={k:'while',cond:{k:'readline',fh:{k:'str',v:'ARGV'}},body:body.concat(ast.filter(function(s){return s.k!=='subdef'})),label:'LINE',ln:1,cont:o.p?stmtOf('print $_ or die "-p destination: $!\\n";',name):null};
        return ast.filter(function(s){return s.k==='subdef'}).concat([loop]);
      };
    }
    var pid=P.newPid?P.newPid():4242;
    var opts={file:name,warn:o.warn,say:o.say,wrap:wrap,needIdx:/@[-+]|\$[-+]\[/.test(src)};
    var c=compile(pre?pre+'\n'+src:src,Object.assign({},opts,{line:pre?0:1}));
    if(c.errs){c.errs.forEach(function(e){e.split('\n').forEach(function(l){P.typeLine(fromB(l),'err')})});P.queue(function(){P.status(c.status||255)});return}
    if(o.c){P.typeLine(name+' syntax OK','err');P.queue(function(){P.status(0)});return}
    var env=envOf(),uid=uidOf(),T0=null,body=null;
    function proc(rp,ppid){ /* the program as a process from its start: the first one, or a child of fork going through it again (rp) */
      var R=new Runtime({file:name,warn:o.warn,stdin:inLines,pid:pid,env:env,uid:uid,needIdx:opts.needIdx});
      R.rp=rp||null;R.rpi=0;R.jr=[];R.ppid=ppid;
      if(T0===null)T0=R.sv('main::^T').v;else R.sv('main::^T').v=T0; /* $^T: when the first one started, as a child keeps it */
      R.evals=0;R.known=prescan(src);R.callers=[];if(c.usedW)R.W=true;R.utf8=!!c.utf8;
      setupModules(R);
      if(o.l!==null)R.sv('main::\\').v=o.l;
      if(o.rs!==undefined)R.sv('main::/').v=o.rs===null?undefined:o.rs;
      if(o.i!==undefined)R.inplace=o.i;
      R.av('main::ARGV').push.apply(R.av('main::ARGV'),args.map(toB));
      if(c.data!==null&&c.data!==undefined){var df=new FH('DATA');df.isOpen=true;df.mode='<';df.data=c.data;df.eof=true;R.G['main::DATA']=df}
      c.once.forEach(function(u){R.errOut('Name "'+u.f+'" used only once: possible typo at '+name+' line '+u.ln+'.\n')});
      return {R:R,mk:new Function('R','H',HDR+'return function*(A,W){'+body+'}')(R,HELP)};
    }
    var first;
    try{body=c.body;first=proc(null,ppidOf())}
    catch(e){console.error(e,c.body);P.typeLine('perl: '+e.message,'err');P.queue(function(){P.status(255)});return}
    drive(first,proc);
  }
}
function envOf(){var e={HOME:P.st.home,LOGNAME:P.st.user,USER:P.st.user};if(P.debian&&P.debian.envAll)return P.debian.envAll();Object.keys(P.env).forEach(function(k){if(typeof P.env[k]==='string')e[k]=P.env[k]});return e}
function uidOf(){var r=P.pwnam(P.st.user);return r?+r[2]:1001}

RP.flushOut=function(){if(P.piped()){if(this.out){this.emit(this.out);this.out=''}}this.flushFiles()};
function ppidOf(){var S=P.bourne&&P.bourne.shells?P.bourne.shells():[];return S.length?S[S.length-1].pid:+(P.vars?P.vars('$$'):0)||undefined} /* perl's parent: the shell that runs it */

/* The processes of one perl command: the first, and those fork made. Each runs in slices of its own; they take turns as Linux's
   scheduler gives them the processor (the one running goes on until it waits, sleeps or ends, or has run a while), and the
   command ends when all of them have. */
function drive(first,proc){
  var procs=[],runq=[],clock=0,top=null,orphaned=false,pre=false,preK=0;LATEW=null;
  SYSCALL=function(){if(preK>0&&!--preK){pre=true;if(CUR)CUR.tk=1}};
  function mkProc(x,pid,ppid,parent){
    var p={R:x.R,stack:[x.mk([],undefined)],sent:undefined,err:null,thrown:false,status:0,phase:'main',ended:false,pid:pid,ppid:ppid,
      parent:parent,kids:[],state:'run',wake:0,waitFor:null,reaped:false};
    x.R.qxn=0;procs.push(p);runq.push(p);if(parent)parent.kids.push(p);return p;
  }
  top=mkProc(first,first.R.sv('main::$').v,first.R.ppid,null);
  function finish(p){
    if(p.ended)return;p.ended=true;p.state='done';
    p.R.flush();(p.wflush||[]).forEach(function(f){f()});(p.wpipes||[]).forEach(pclose);
    var par=p.parent;
    if(par&&!par.ended&&par.state==='wait'&&waits(par,p)){par.sent=par.R.jput(reap(par,par.waitFor));par.waitFor=null;par.state='run';runq.push(par)}
  }
  function waits(par,k){return par.waitFor===-1||par.waitFor===k.pid}
  function failed(p,e){
    var R=p.R;
    if(e instanceof Exit){p.status=e.c;return true}
    if(e instanceof Die){
      var v=e.v,msg=v instanceof Ref?str(v):str(v);
      R.errOut(msg);if(!/\n$/.test(msg))R.errOut('\n');
      p.status=R.errno||(R.sv('main::?').v>>8)||255;if(p.status>255||p.status<0)p.status=255;
      return true;
    }
    console.error(e);
    R.errOut(R.at(jsErr(e)));p.status=255;return true;
  }
  function nextPhase(p){
    var R=p.R;
    if(p.phase==='main'){p.phase='end';R.ends=R.end.slice()}
    if(R.ends.length){var f=R.ends.shift();p.stack=[f(0)];return true}
    if(p.phase==='end'&&R.pipes&&R.pipes.length){p.phase='pipes';p.stack=[R.closePipesG()];return true}
    return false;
  }
  function reap(p,pid,fl){ /* wait and waitpid: the child's pid and $? (-1 and ECHILD when there is no child), or null while it runs */
    var L=p.kids.filter(function(k){return !k.reaped&&(pid===-1||k.pid===pid)});
    if(!L.length)return {r:-1,st:-1,e:10};
    var d=L.filter(function(k){return k.ended})[0];
    if(d){d.reaped=true;return {r:d.pid,st:d.sig?d.sig:(d.status&255)*256}}
    var t=fl&2?L.filter(function(k){return k.stopped&&!k.told})[0]:null; /* WUNTRACED: a stopped one; perl's $? keeps only an exit or a signal (STATUS_NATIVE_CHILD_SET), so 0 */
    if(t){t.told=true;return {r:t.pid,st:0}}
    return null;
  }
  function forkOf(p,pipe){ /* a child: the parent's journal, and fork's 0 at its end */
    var R=p.R;
    if(R.jfull||procs.filter(function(q){return !q.ended}).length>=64)return {r:undefined,e:11}; /* no process can be made: EAGAIN */
    var pid=P.newPid?P.newPid():p.pid+1,pobj=pipe?{buf:'',closed:false,readers:[],writers:pipe==='|-'?1:0,lb:!P.piped(),wake:feed}:null;
    var k=mkProc(proc(R.jr.concat([{r:0,pid:pid,ppid:p.pid,pipe:pipe,pobj:pobj}]),p.pid),pid,p.pid,p);
    k.R.sv('main::$').v=top.pid;k.R.ppid=top.ppid;
    if(pobj&&pipe==='|-')(p.wpipes=p.wpipes||[]).push(pobj);
    return {r:pid,pobj:pobj};
  }
  function pipeEnd(p,mode,pp){ /* the child's end of an open(FH, "-|") or "|-": its STDOUT into the pipe, or its STDIN from it */
    var R=p.R;
    if(mode==='-|'){var O=R.G['main::STDOUT'];O.std=null;O.mem=pipeOut(pp,function(){return !!pp.lb},function(){return bool(R.sv('main::|').v)});pp.writers++;(p.wpipes=p.wpipes||[]).push(pp);(p.wflush=p.wflush||[]).push(O.mem.flush)}
    else{var I=R.G['main::STDIN'];I.kb=false;I.data='';I.pos=0;I.eof=false;I.pipe=pp;I.mode='<'}
  }
  function feed(pp){ /* what a writer has flushed goes to a reader that waits for it */
    if(!pp.buf||!pp.readers.length)return;
    var q=pp.readers.shift();q.sent=q.R.jput({r:{d:pp.buf,eof:false}}).r;pp.buf='';q.state='run';runq.push(q);preK=2; /* the reader wakes on the other processor while the writer goes on: it is seen to run after the writer's next two writes */
  }
  function pclose(pp){ /* a writer closes its end: when none is left, the readers get what was written, and then end of file */
    if(pp.closed)return;if(--pp.writers>0)return;pp.closed=true;
    pp.readers.splice(0).forEach(function(q){q.sent=q.R.jput({r:{d:pp.buf,eof:true}}).r;pp.buf='';q.state='run';runq.push(q)});
  }
  function signal(y){ /* kill: a process of this run gets the signal (0: only whether it is there); one long reaped is not */
    var n=0,e=0;
    y.pids.forEach(function(pid){
      var q=procs.filter(function(x){return x.pid===pid&&!x.reaped})[0];
      if(!q){if(procs.some(function(x){return x.pid===pid})){e=3;return}n++;return} /* not one of these: as before, it is taken to be there */
      n++;if(!y.sig||q.ended)return;
      var h=q.R.hv('main::SIG').get(y.name);
      if(y.sig===18&&q.stopped)cont(q); /* CONT goes on, whatever it does besides */
      if(q.stopped&&y.sig!==9&&y.sig!==18){(q.pend=q.pend||[]).push(y);return} /* a stopped process: the signal waits until it goes on */
      if(h instanceof Ref&&h.t==='CODE'&&y.sig!==9&&y.sig!==19){(q.sigq=q.sigq||[]).push([h.v,y.name]);if(q.state==='sleep'){q.state='run';runq.push(q)}return}
      if(h==='IGNORE'&&y.sig!==9&&y.sig!==19||y.sig===17||y.sig===18||y.sig===28)return; /* ignored, or by default nothing (CHLD, CONT, WINCH) */
      if(y.sig===19||y.sig===20||y.sig===21||y.sig===22){stop(q,y.sig);return} /* STOP, and TSTP, TTIN, TTOU by default, stop it */
      q.R.out='';q.R.files.forEach(function(f){f.buf=''}); /* what it had not flushed is lost with it */
      q.sig=y.sig;q.stack.length=0;finish(q);
    });
    return n||!e?{r:n}:{r:0,e:e};
  }
  function stop(q,sig){ /* a stopped process runs no more until CONT; a parent's waitpid with WUNTRACED hears of it once */
    q.stopped=true;q.stopSig=sig;q.told=false;
    var par=q.parent;
    if(par&&!par.ended&&par.state==='wait'&&waits(par,q)&&par.waitFl&2){var g=reap(par,par.waitFor,par.waitFl);if(g){par.sent=par.R.jput(g);par.waitFor=null;par.state='run';runq.push(par)}}
  }
  function cont(q){
    q.stopped=false;
    if(q.state==='run'||q.state==='sleep'&&q.wake<=clock){q.state='run';runq.push(q)}
    var L=q.pend||[];q.pend=[];L.forEach(function(y){signal({pids:[q.pid],sig:y.sig,name:y.name})}); /* what came while it was stopped */
  }
  function deliver(p){ /* a signal caught: its handler runs before the process goes on from where it was */
    if(!p.sigq||!p.sigq.length||p.R.rp)return;
    var sq=p.sigq.shift();p.saved=p.sent;p.sent=undefined;
    try{p.stack.push(p.R.enter(sq[0],[sq[1]],0));p.stack[p.stack.length-1].sigFrame=true}catch(e){p.err=e;p.thrown=true}
  }
  function pick(){
    while(runq.length&&(runq[0].state!=='run'||runq[0].stopped))runq.shift();
    return runq[0]||null;
  }
  function step(){
    var p=pick();
    if(!p){
      if(top.ended&&!orphaned){ /* the first perl has gone: its stopped children's process group is orphaned, and the kernel sends them HUP and CONT */
        orphaned=true;var st=procs.filter(function(q){return q.stopped&&!q.ended});
        if(st.length){st.forEach(function(q){signal({pids:[q.pid],sig:1,name:'HUP'});signal({pids:[q.pid],sig:18,name:'CONT'})});return step()}
      }
      var sl=procs.filter(function(q){return q.state==='sleep'&&!q.stopped});
      if(!sl.length){
        if(!top.ended&&procs.some(function(q){return q.stopped&&!q.ended})){P.queue(function(){return P.sleep(2147483647)});P.queue(step);return} /* waiting for a stopped child: it waits for good */
        if(LATEW){var ls=LATEW.s,LL=ls.split('\n');LATEW=null;if(LL[LL.length-1]==='')LL.pop();else LL.open=true;if(LL.length)P.afterPrompt(LL)}
        P.queue(function(){P.status(top.sig?128+top.sig:top.status)});return;
      }
      var w=Math.min.apply(null,sl.map(function(q){return q.wake}));
      if(top.ended&&!P.piped()&&P.afterPrompt){ /* children that outlive the first perl write after the shell's prompt: their time is not waited for here */
        if(!LATEW)LATEW={s:''};
        clock=w;sl.forEach(function(q){if(q.wake<=clock&&q.state==='sleep'){q.state='run';runq.push(q)}});P.queue(step);return;
      }
      P.queue(function(){return P.sleep(Math.min(w-clock,2147483647))});
      P.queue(function(){clock=w;sl.forEach(function(q){if(q.wake<=clock&&q.state==='sleep'){q.state='run';if(!q.stopped)runq.push(q)}});return step()});
      return;
    }
    slice(p);
  }
  function slice(p){
    var R=p.R,t0=Date.now(),n=0;CUR=R;R.tk=2000;
    function off(st){p.state=st;runq.shift();step()} /* it waits: the next one runs */
    deliver(p);
    for(;;){
      var r,g=p.stack[p.stack.length-1];
      try{if(p.thrown){p.thrown=false;var e0=p.err;p.err=null;r=g.throw(e0)}else r=g.next(p.sent);p.sent=undefined}
      catch(e){
        if(p.stack.length>1){p.stack.pop();R.leave();p.err=e;p.thrown=true;continue} /* into the caller, as perl unwinds */
        failed(p,e);p.stack.length=0;if(nextPhase(p))continue;finish(p);runq.shift();step();return;
      }
      if(r.done){
        if(p.stack.length>1){var sf=p.stack.pop().sigFrame;p.sent=R.leave(r.value);if(sf){p.sent=p.saved;p.saved=undefined}continue} /* a signal's handler done: back where it was */
        p.stack.length=0;if(nextPhase(p))continue;finish(p);runq.shift();step();return;
      }
      var y=r.value;
      if(y.k==='call'){try{p.stack.push(R.enter(y.f,y.args,y.want))}catch(e){p.err=e;p.thrown=true}continue}
      if(y===R.TICK){R.tk=2000;if(!pre&&Date.now()-t0<30&&++n<100)continue;pre=false;if(!R.rp)R.flushOut();if(runq.length>1){runq.shift();runq.push(p)}P.queue(function(){return P.sleep(0)});P.queue(step);return}
      if(R.rp){ /* a child going through the parent's run again: given what the parent was given */
        if(y.k==='sleep'||y.k==='pclose')continue;
        var je=R.jnext();
        if(y.k==='fork'&&je.r===0){R.sv('main::$').v=je.pid;R.ppid=je.ppid;if(je.pobj)pipeEnd(p,je.pipe,je.pobj)}
        p.sent=y.k==='fork'||y.k==='wait'?je:je.r;continue;
      }
      if(y.k==='fork'){p.sent=R.jput(forkOf(p,y.pipe));continue}
      if(y.k==='kill'){p.sent=R.jput(signal(y));if(p.ended||p.stopped){runq.shift();step();return}deliver(p);continue}
      if(y.k==='pipe'){var yp=y.pipe;if(yp.closed||yp.buf){p.sent=R.jput({r:{d:yp.buf,eof:!!yp.closed}}).r;yp.buf='';continue}yp.readers.push(p);off('pipe');return}
      if(y.k==='pclose'){pclose(y.pipe);continue}
      if(y.k==='wait'){
        var got=reap(p,y.pid<-1||y.pid===0?-1:y.pid,y.fl);
        if(!got&&y.fl&1)got={r:0,st:-1}; /* WNOHANG */
        if(got){p.sent=R.jput(got);continue}
        p.waitFor=y.pid<-1||y.pid===0?-1:y.pid;p.waitFl=y.fl;off('wait');return; /* the child's end wakes it (finish), or its stop with WUNTRACED */
      }
      if(y.k==='read'){R.flush();var got2;P.queue(function(){return P.readLine().then(function(l){got2=l})});P.queue(function(){p.sent=R.jput({r:got2}).r;return slice(p)});return}
      if(y.k==='sleep'){p.wake=clock+y.ms;off('sleep');return}
      if(y.k==='exec'){R.flush();P.queue(function(){P.exec(y.line)});P.queue(function(){p.sent=R.jput({r:P.statusNow()}).r;return slice(p)});return}
      if(y.k==='qx'){
        R.flush();var tmpf='/tmp/.perl-qx-'+R.sv('main::$').v+'-'+(++R.qxn);
        P.queue(function(){P.exec(y.line+' > '+tmpf)});
        P.queue(function(){var st=P.statusNow(),nd=P.find(tmpf),text=nd?P.text(nd):[];var s=P.joined(text);if(nd)P.unlink(tmpf);p.sent=R.jput({r:{st:st,text:s}}).r;return slice(p)});
        return;
      }
    }
  }
  P.queue(step);
}

P.command({names:['perl','perl5.40.1'],noHelpFlag:true,run:run});
})(window.Phosphor);
