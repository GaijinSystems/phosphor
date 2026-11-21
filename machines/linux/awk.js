/* PHOSPHOR-9 terminal: machine "linux", mawk 1.3.4 20250131, trixie's awk (awk and nawk are it, by way of /etc/alternatives).
   Written for this terminal after mawk's own source (GNU GPL v2): its grammar, its messages, its number and string rules,
   its hash tables (so for (k in a) goes in the order mawk's does), its printf, and glibc's random() behind srand and rand.
   Strings are bytes, as mawk's are: length("é") is 2. A command run by system(), print | "cmd" or "cmd" | getline goes to
   sh -c, as mawk's does; one that reads from awk is run when its pipe is closed, with all that was written to it.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';

/* ---------- bytes: the terminal's text is UTF-16; mawk's is bytes ---------- */
function toB(s){if(!/[^\x00-\x7f]/.test(s))return s;try{return unescape(encodeURIComponent(s))}catch(e){return unescape(encodeURIComponent(s.replace(/[\ud800-\udfff]/g,'\ufffd')))}}
function fromB(s){
  if(!/[\x80-\xff]/.test(s))return s;
  try{return decodeURIComponent(escape(s))}catch(e){
    return s.replace(/[\xc0-\xf7][\x80-\xbf]*|[\x80-\xbf]/g,function(m){try{return decodeURIComponent(escape(m))}catch(e2){return '\ufffd'}});
  }
}

/* ---------- values: a number, a string, a strnum (a string from outside that looks like a number), or undefined ---------- */
function SN(s,n){this.s=s;this.n=n}
function strtod(s){ /* mawk's string_to_double: leading blanks, then a decimal number; hexadecimal, inf and nan are 0 */
  var m=/^[ \t\r\f\v\n]*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/.exec(s);
  if(!m)return 0;
  if(/^[ \t\r\f\v\n]*[+-]?0[xX][0-9a-fA-F]/.test(s))return 0;
  return parseFloat(m[1]);
}
function mkSN(s){ /* check_strnum: fields, getline's input, ARGV, ENVIRON and -v values compare as numbers when they look like one */
  var c=s.charCodeAt(s.length-1);if(!(c>=48&&c<=57||c===46||c===32||c===9||c===13||c===12||c===11))return s; /* it must end in a digit or a point */
  var m=/^[ \t\r\f\v]*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)[ \t\r\f\v]*$/.exec(s);
  if(!m||/^[ \t\r\f\v]*[+-]?0[xX]/.test(s))return s;
  var n=parseFloat(m[1]);if(!isFinite(n))return s;
  return new SN(s,n);
}
var CONVFMT=function(){return '%.6g'},OFMT=CONVFMT; /* set per run */
function num(v){return typeof v==='number'?v:v===undefined?0:v instanceof SN?v.n:typeof v==='string'?strtod(v):0}
function str(v){return typeof v==='string'?v:v===undefined?'':v instanceof SN?v.s:typeof v==='number'?n2s(v,CONVFMT()):''}
function ostr(v){return typeof v==='number'?outNum(v):str(v)} /* print's: a number by OFMT */
function isNumish(v){return typeof v==='number'||v===undefined||v instanceof SN}
function truth(v){return typeof v==='number'?v!==0:v===undefined?false:v instanceof SN?v.n!==0:v.length>0}
function cmp(a,b){
  if(typeof a==='number'&&typeof b==='number')return a>b?1:a<b?-1:0;
  if(isNumish(a)&&isNumish(b)){var x=num(a),y=num(b);return x>y?1:x<y?-1:0}
  var s=str(a),t=str(b);return s<t?-1:s>t?1:0;
}
var L63=9223372036854775808,L64=18446744073709551616;
function bigDigits(d){return Math.abs(d)<9007199254740992?String(d):BigInt(d).toString()}
function n2s(d,fmt){ /* DoubleToString: a whole number as %ld, anything else by CONVFMT */
  if(d===Math.trunc(d)&&Math.abs(d)<L63)return Object.is(d,-0)?'0':bigDigits(d);
  if(d===-L63)return '-9223372036854775808';
  if(Math.abs(d)===L64||Math.abs(d)===L63)return cfmt('%.20g',[d]);
  return cfmt(fmt,[d]);
}
function outNum(d){ /* print_cell */
  if(!isFinite(d))return isNaN(d)?'-nan':d>0?'+inf':'-inf';
  if(Math.abs(d)===L64||Math.abs(d)===L63)return cfmt('%.20g',[d]);
  if(d===Math.trunc(d)&&Math.abs(d)<L63)return Object.is(d,-0)?'0':bigDigits(d);
  return cfmt(OFMT(),[d]);
}

/* ---------- C's printf, digit for digit: the exact decimal value of the double, rounded half to even ---------- */
var P5=[1n];
function pow5(k){while(P5.length<=k)P5.push(P5[P5.length-1]*5n);return P5[k]}
var DV=new DataView(new ArrayBuffer(8));
function exact(x){ /* x > 0, finite: its digits and how many of them are after the point */
  DV.setFloat64(0,x);var hi=DV.getUint32(0),lo=DV.getUint32(4),ex=(hi>>>20)&0x7ff,m=(BigInt(hi&0xfffff)<<32n)|BigInt(lo);
  if(ex===0)ex=1;else m|=1n<<52n;
  var e=ex-1075;
  if(e>=0)return {d:(m<<BigInt(e)).toString(),p:0};
  var d=(m*pow5(-e)).toString(),p=-e;
  while(p>0&&d.charAt(d.length-1)==='0'){d=d.slice(0,-1);p--}
  return {d:d,p:p};
}
function roundTo(d,keep){ /* the first keep digits of d, rounded half to even: [digits, carried] */
  if(keep>=d.length)return [d+'0'.repeat(keep-d.length),false];
  if(keep<0)return ['',false];
  var k=d.slice(0,keep),r=d.charAt(keep),rest=d.slice(keep+1);
  var up=r>'5'||r==='5'&&(/[1-9]/.test(rest)||keep>0&&(+k.charAt(keep-1))%2===1);
  if(!up)return [k,false];
  var a=k.split(''),i=a.length-1;
  while(i>=0){if(a[i]==='9'){a[i]='0';i--}else{a[i]=String(+a[i]+1);break}}
  if(i<0)return ['1'+a.join(''),true];
  return [a.join(''),false];
}
function fmtF(x,prec){ /* |x| as %.precf */
  if(x===0)return prec>0?'0.'+'0'.repeat(prec):'0';
  var e=exact(x),d=e.d;if(d.length<=e.p)d='0'.repeat(e.p-d.length+1)+d;
  var ip=d.length-e.p,r=roundTo(d,ip+prec),s=r[0];
  if(r[1])ip++;
  var I=s.slice(0,ip).replace(/^0+(?=\d)/,''),F=s.slice(ip);
  return prec>0?I+'.'+F:I;
}
function fmtE(x,prec){ /* |x| as %.prece: [mantissa, exponent] */
  if(x===0)return [prec>0?'0.'+'0'.repeat(prec):'0',0];
  var e=exact(x),d=e.d.replace(/^0+/,''),X=d.length-e.p-1,r=roundTo(d,prec+1),s=r[0];
  if(r[1]){X++;s=s.slice(0,prec+1)}
  return [prec>0?s.charAt(0)+'.'+s.slice(1):s,X];
}
function expS(X,E){return (E?'E':'e')+(X<0?'-':'+')+(Math.abs(X)<10?'0':'')+Math.abs(X)}
function fmtFloat(x,conv,prec,alt){
  var E=conv==='E'||conv==='G',c=conv.toLowerCase(),neg=x<0||Object.is(x,-0);x=Math.abs(x);
  var body;
  if(c==='f'){body=fmtF(x,prec);if(alt&&prec===0)body+='.'}
  else if(c==='e'){var m=fmtE(x,prec);body=m[0]+(alt&&prec===0?'.':'')+expS(m[1],E)}
  else{
    var Pg=prec===0?1:prec,me=fmtE(x,Pg-1),X=me[1];
    if(Pg>X&&X>=-4){body=fmtF(x,Pg-1-X);if(!alt){if(body.indexOf('.')>=0)body=body.replace(/0+$/,'').replace(/\.$/,'')}else if(body.indexOf('.')<0)body+='.'}
    else{var mm=me[0];if(!alt){if(mm.indexOf('.')>=0)mm=mm.replace(/0+$/,'').replace(/\.$/,'')}else if(mm.indexOf('.')<0)mm+='.';body=mm+expS(X,E)}
  }
  return [neg?'-':'',body];
}
function padNum(sign,body,flags,width,zeroOK){
  if(!sign){if(flags.indexOf('+')>=0)sign='+';else if(flags.indexOf(' ')>=0)sign=' '}
  var len=sign.length+body.length;
  if(width>len){
    if(flags.indexOf('-')>=0)return sign+body+' '.repeat(width-len);
    if(flags.indexOf('0')>=0&&zeroOK)return sign+'0'.repeat(width-len)+body;
    return ' '.repeat(width-len)+sign+body;
  }
  return sign+body;
}
function padStr(s,flags,width){return width>s.length?(flags.indexOf('-')>=0?s+' '.repeat(width-s.length):' '.repeat(width-s.length)+s):s}
function dToL(d){if(isNaN(d))return -L63;if(d>=L63)return L63-1;if(d<=-L63)return -L63;return Math.trunc(d)} /* d_to_L */
function dToI(d){if(isNaN(d))return 0;if(d>=2147483647)return 2147483647;if(d<=-2147483647)return -2147483647;return Math.trunc(d)}
function intDigits(v){ /* a whole number (a number or a BigInt): its sign and digits */
  if(typeof v==='bigint')return v<0n?['-',(-v).toString()]:['',v.toString()];
  if(v>=L63)return ['','9223372036854775807'];if(v<=-L63)return ['-','9223372036854775808'];
  return v<0?['-',bigDigits(-v)]:['',bigDigits(v)];
}
function toUL(d){ /* d_to_UL, as the unsigned 64 bits printf sees */
  if(isNaN(d))return 0n;
  if(d>=L64)return 18446744073709551615n;
  if(d>=0)return BigInt(Math.trunc(d));
  if(d<=-L63)return 9223372036854775808n;
  return BigInt.asUintN(64,BigInt(Math.trunc(d)));
}
function PFErr(msg,done){this.msg=msg;this.done=done}
function cfmt(fmt,args,who){ /* do_printf: the format filled in from args (awk values); throws PFErr when they run out */
  var o='',ai=0,i=0;who=who||'sprintf';
  function need(){if(ai>=args.length)throw new PFErr('not enough arguments passed to '+who+'("'+fmt+'")',o)}
  function bad(){throw new PFErr('improper conversion(number '+nconv+') in '+who+'("'+fmt+'")',o)}
  var nconv=0;
  while(i<fmt.length){
    var c=fmt.charAt(i);
    if(c!=='%'){o+=c;i++;continue}
    nconv++;
    if(fmt.charAt(i+1)==='%'){o+='%';i+=2;continue}
    var j=i+1,flags='';
    while(j<fmt.length&&'-+ #0\''.indexOf(fmt.charAt(j))>=0){flags+=fmt.charAt(j);j++}
    var width=0,prec=-1;
    if(fmt.charAt(j)==='*'){need();width=dToI(num(args[ai++]));if(width<0){flags+='-';width=-width}j++}
    else{var ws=j;while(/\d/.test(fmt.charAt(j)))j++;width=+fmt.slice(ws,j)||0}
    if(fmt.charAt(j)==='.'){j++;if(fmt.charAt(j)==='*'){need();prec=dToI(num(args[ai++]));if(prec<0)prec=-1;j++}else{var ps=j;while(/\d/.test(fmt.charAt(j)))j++;prec=+fmt.slice(ps,j)||0}}
    need();
    var lh='';while(fmt.charAt(j)==='l'||fmt.charAt(j)==='h'){lh+=fmt.charAt(j);j++}
    var conv=fmt.charAt(j);j++;
    var a=args[ai++];
    if(typeof a==='number'&&!isFinite(a)&&conv&&'scdiouxXeEfgG'.indexOf(conv)>=0){ /* validate_number: inf and nan print as %g, signed, whatever the conversion */
      o+=isNaN(a)?'-nan':a>0?'+inf':'-inf';i=j;continue;
    }
    switch(conv){
    case 's':{if(lh)bad();var s=str(a);if(prec>=0)s=s.slice(0,prec);o+=padStr(s,flags,width);break}
    case 'c':{if(lh)bad();
      var ch=typeof a==='number'||a instanceof SN?String.fromCharCode(Number(BigInt.asUintN(8,BigInt(dToL(num(a)))))):a===undefined?'\0':(a.charAt(0)||'\0');
      o+=padStr(ch,flags,width);break}
    case 'd':case 'i':{
      var d=num(a),ad=Math.abs(d);
      if(ad===L64||ad===L63){o+=cfmt('%.20g',[d]);break}
      if(ad>L64){var of=OFMT();o+=cfmt(/%[-+ #0]*\d*(\.\d*)?[cdiu]/.test(of)?'%.6g':of,[d]);break}
      var v=d>=L63?BigInt(Math.trunc(d)):dToL(d);
      if(lh==='h')v=Number(BigInt.asIntN(16,BigInt(v)));else if(lh==='hh')v=Number(BigInt.asIntN(8,BigInt(v)));
      var sd=intDigits(v),body=sd[1];
      if(prec>=0){if(prec===0&&body==='0')body='';body=body.padStart(prec,'0')}
      o+=padNum(sd[0],body,flags,width,prec<0);break}
    case 'o':case 'x':case 'X':case 'u':{
      var u=toUL(num(a));if(lh==='h')u=BigInt.asUintN(16,u);if(lh==='hh')u=BigInt.asUintN(8,u);
      var b=conv==='o'?u.toString(8):conv==='u'?u.toString():u.toString(16);if(conv==='X')b=b.toUpperCase();
      if(prec>=0){if(prec===0&&u===0n)b='';b=b.padStart(prec,'0')}
      var pre='';if(flags.indexOf('#')>=0){if(conv==='o'&&b.charAt(0)!=='0')b='0'+b;else if((conv==='x'||conv==='X')&&u!==0n)pre=conv==='X'?'0X':'0x'}
      if(width>pre.length+b.length&&flags.indexOf('-')<0&&flags.indexOf('0')>=0&&prec<0)b='0'.repeat(width-pre.length-b.length)+b;
      o+=padStr(pre+b,flags,width);break}
    case 'e':case 'E':case 'f':case 'g':case 'G':{
      if(lh)bad();
      var fv=fmtFloat(num(a),conv,prec<0?6:prec,flags.indexOf('#')>=0);
      o+=padNum(fv[0],fv[1],flags,width,true);break}
    default:bad();
    }
    i=j;
  }
  return o;
}

/* ---------- glibc's random() (TYPE_3), which mawk's srand and rand use ---------- */
var RS3=new Int32Array(31),RF=3,RR=0;
function srandom(seed){
  seed=seed>>>0;if(seed===0)seed=1;
  var r=new Int32Array(31);r[0]=seed|0;
  var word=seed|0;
  for(var i=1;i<31;i++){var hi=Math.trunc(word/127773),lo=word%127773;word=16807*lo-2836*hi;if(word<0)word+=2147483647;r[i]=word}
  RS3=r;RF=3;RR=0;
  for(var k=0;k<310;k++)random();
}
function random(){
  var v=(RS3[RF]+RS3[RR])|0;RS3[RF]=v;var res=(v>>>1)&0x7fffffff;
  if(++RF>=31){RF=0;++RR}else if(++RR>=31)RR=0;
  return res;
}
function seed32(d){return isFinite(d)?Number(BigInt.asUintN(32,BigInt(Math.trunc(d%4294967295)))):0}

/* ---------- arrays: mawk's array.c, its split arrays and dual hash tables, so that the loop order is mawk's ---------- */
var AY_NULL=0,AY_INT=1,AY_STR=2,AY_SPLIT=4,HM0=63,MAXLIST=12,NOT_IVAL=-L63;
function fnv(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h}
function ilow(iv,mask){var m=mask+1;return ((iv%m)+m)%m}
function newTable(n){var T=new Array(n);for(var i=0;i<n;i++)T[i]={s:null,i:null};return T}
function MArr(){this.clear()}
MArr.prototype.clear=function(){this.type=AY_NULL;this.size=0;this.limit=0;this.hmask=0;this.T=null;this.cells=null};
MArr.prototype.table=function(type){this.type=type;this.hmask=HM0;this.limit=(HM0+1)*MAXLIST;this.T=newTable(HM0+1)};
MArr.prototype.load=function(vals){this.clear();this.type=AY_SPLIT;this.cells=vals.map(function(v){return {v:v}});this.size=vals.length};
MArr.prototype.splitToTable=function(){
  var cells=this.cells;this.hmask=HM0;this.limit=(HM0+1)*MAXLIST;
  while(this.size>this.limit){this.hmask=this.hmask*2+1;this.limit=(this.hmask+1)*MAXLIST}
  this.T=newTable(this.hmask+1);
  for(var i=0,j=1;i<this.size;i++){var p={sl:null,il:null,sv:null,hv:0,iv:i+1,v:cells[i].v};p.il=this.T[j].i;this.T[j].i=p;j=(j+1)&this.hmask}
  this.type=AY_INT;this.cells=null;
};
MArr.prototype.dbl=function(){
  var om=this.hmask,nm=om*2+1,T=this.T,i,j,p,q,tail,d0,d1;
  for(i=0;i<=om;i++)T.push({s:null,i:null});
  if(this.type&AY_STR)for(i=0,j=om+1;i<=om;i++,j++){
    d0={sl:T[i].s};q=d0;p=T[i].s;d1={sl:null};tail=d1;
    while(p){if((p.hv&nm)!==i){q.sl=p.sl;tail=tail.sl=p}else q=p;p=q.sl}
    T[i].s=d0.sl;tail.sl=null;T[j].s=d1.sl;
  }
  if(this.type&AY_INT)for(i=0,j=om+1;i<=om;i++,j++){
    d0={il:T[i].i};q=d0;p=T[i].i;d1={il:null};tail=d1;
    while(p){if(ilow(p.iv,nm)!==i){q.il=p.il;tail=tail.il=p}else q=p;p=q.il}
    T[i].i=d0.il;tail.il=null;T[j].i=d1.il;
  }
  this.hmask=nm;this.limit=(nm+1)*MAXLIST;
};
MArr.prototype.addStr=function(){
  if(this.type===AY_NULL){this.table(AY_STR);return}
  if(this.type===AY_SPLIT)this.splitToTable();
  var T=this.T;
  for(var i=0;i<=this.hmask;i++){var p=T[i].i;while(p){p.sv=String(p.iv);p.hv=fnv(p.sv);var k=p.hv&this.hmask;p.sl=T[k].s;T[k].s=p;p=p.il}}
  this.type|=AY_STR;
};
MArr.prototype.bySval=function(s,create){
  var hv=fnv(s);if(!(this.type&AY_STR))this.addStr();
  var T=this.T,k=hv&this.hmask,p=T[k].s,q=null;
  for(;;){
    if(!p){
      if(!create)return null;
      p={sl:null,il:null,sv:s,hv:hv,iv:NOT_IVAL,v:undefined};
      if(++this.size>this.limit){this.dbl();T=this.T;k=hv&this.hmask}
      break;
    }
    if(p.hv===hv&&p.sv===s){if(!q)return p;q.sl=p.sl;break}
    q=p;p=q.sl;
  }
  p.sl=T[k].s;T[k].s=p;return p;
};
MArr.prototype.byIval=function(iv,create){
  var T=this.T,k=ilow(iv,this.hmask),p=T[k].i,q=null;
  for(;;){
    if(!p){
      if(this.type&AY_STR){p=this.bySval(String(iv),create);if(!p)return null;T=this.T;k=ilow(iv,this.hmask)}
      else if(create){p={sl:null,il:null,sv:null,hv:0,iv:iv,v:undefined};if(++this.size>this.limit){this.dbl();T=this.T;k=ilow(iv,this.hmask)}}
      else return null;
      p.iv=iv;this.type|=AY_INT;break;
    }
    if(p.iv===iv){if(!q)return p;q.il=p.il;break}
    q=p;p=q.il;
  }
  p.il=T[k].i;T[k].i=p;return p;
};
function ivalOf(d){return d===Math.trunc(d)&&Math.abs(d)<L63?(d===0?0:d):null}
MArr.prototype.find=function(key,create){ /* array_find: key is an awk value; a node {v}, or null */
  if(this.size===0&&!create)return null;
  if(typeof key==='number'){
    var iv=ivalOf(key);
    if(iv!==null){
      if(this.type===AY_SPLIT){if(iv>=1&&iv<=this.size)return this.cells[iv-1];if(!create)return null;this.splitToTable()}
      else if(this.type===AY_NULL)this.table(AY_INT);
      return this.byIval(iv,create);
    }
    key=n2s(key,CONVFMT());
  }
  return this.bySval(str(key),create);
};
MArr.prototype.get=function(k){return this.find(k,true).v};
MArr.prototype.set=function(k,v){this.find(k,true).v=v};
MArr.prototype.has=function(k){return !!this.find(k,false)};
MArr.prototype.del=function(key){
  if(this.size===0)return;
  var T,p,q,r,k;
  if(typeof key==='number'){
    var iv=ivalOf(key);
    if(iv!==null){
      if(this.type===AY_SPLIT){if(iv>=1&&iv<=this.size)this.splitToTable();else return}
      p=this.byIval(iv,false);
      if(p){T=this.T;T[ilow(iv,this.hmask)].i=p.il;
        if(p.sv!==null){k=p.hv&this.hmask;q=null;r=T[k].s;while(r!==p){q=r;r=r.sl}if(q)q.sl=r.sl;else T[k].s=r.sl}
        if(--this.size===0)this.clear();}
      return;
    }
    key=n2s(key,CONVFMT());
  }
  p=this.bySval(str(key),false);
  if(p){T=this.T;T[p.hv&this.hmask].s=p.sl;
    if(p.iv!==NOT_IVAL){k=ilow(p.iv,this.hmask);q=null;r=T[k].i;while(r!==p){q=r;r=r.il}if(q)q.il=r.il;else T[k].i=r.il}
    if(--this.size===0)this.clear();}
};
MArr.prototype.keys=function(){ /* array_loop_vector */
  if(this.size===0)return [];
  if(!(this.type&AY_STR))this.addStr();
  var R=[];for(var i=0;i<=this.hmask;i++)for(var p=this.T[i].s;p;p=p.sl)R.push(p.sv);
  return R;
};

/* ---------- regular expressions: mawk's (POSIX extended, with intervals) made into JavaScript's ---------- */
var CLS={alpha:'A-Za-z',digit:'0-9',alnum:'0-9A-Za-z',upper:'A-Z',lower:'a-z',space:' \\t\\n\\r\\f\\v',blank:' \\t',punct:'!-\\/:-@\\[-`{-~',print:' -~',graph:'!-~',cntrl:'\\x00-\\x1f\\x7f',xdigit:'0-9A-Fa-f'};
function RxErr(m){this.msg=m}
function hexc(c){var h=c.charCodeAt(0).toString(16);return '\\x'+(h.length<2?'0':'')+h}
var ESC={n:'\n',t:'\t',f:'\f',b:'\b',r:'\r',a:'\x07',v:'\x0b'};
function escOne(src,i){ /* the character after a backslash at src[i]: [char, next index] */
  var c=src.charAt(i+1),m;
  if(c==='')return ['\\',i+1];
  if(ESC[c])return [ESC[c],i+2];
  if((m=/^[0-7]{1,3}/.exec(src.slice(i+1))))return [String.fromCharCode(parseInt(m[0],8)&255),i+1+m[0].length];
  if(c==='x'&&(m=/^[0-9a-fA-F]{1,2}/.exec(src.slice(i+2))))return [String.fromCharCode(parseInt(m[0],16)),i+2+m[0].length];
  return [c,i+2];
}
function lit(c){return /[\\^$.*+?()[\]{}|\/-]/.test(c)?'\\'+c:c.charCodeAt(0)<32||c.charCodeAt(0)>126?hexc(c):c}
var RXC=new Map();
function rx(src){ /* {re: a global RegExp, alt: it has alternation (so the longest match is looked for)} */
  var r=RXC.get(src);if(r)return r;
  if(RXC.size>300)RXC.clear();
  var o='',alt=false,i=0,atStart=true,depth=0,quant=false;
  while(i<src.length){
    var c=src.charAt(i);
    if(c==='\\'){var e=escOne(src,i);o+=lit(e[0]);i=e[1];atStart=false;quant=false;continue}
    if(c==='['){
      var j=i+1,neg=false,items='',first=true;
      if(src.charAt(j)==='^'){neg=true;j++}
      for(;;){
        if(j>=src.length)throw new RxErr('bad class -- [], [^] or [');
        var d=src.charAt(j);
        if(d===']'&&!first){j++;break}
        first=false;
        var m=/^\[:([a-z]+):\]/.exec(src.slice(j));
        if(m){if(!CLS[m[1]])throw new RxErr('bad class -- [], [^] or [');items+=CLS[m[1]];j+=m[0].length;continue}
        var ch;if(d==='\\'&&j+1<src.length){var e2=escOne(src,j);ch=e2[0];j=e2[1]}else{ch=d;j++}
        if(src.charAt(j)==='-'&&j+1<src.length&&src.charAt(j+1)!==']'){
          var hi=src.charAt(j+1),nj=j+2;if(hi==='\\'){var e3=escOne(src,j+1);hi=e3[0];nj=e3[1]}
          items+=hexc(ch)+'-'+hexc(hi);j=nj;continue;
        }
        items+=hexc(ch);
      }
      o+=neg?'[^'+items+']':'['+items+']';i=j;atStart=false;quant=false;continue;
    }
    if(c==='.'){o+='[\\s\\S]';i++;atStart=false;quant=false;continue}
    if(c==='^'){o+=atStart?'^':'\\^';i++;quant=false;continue}
    if(c==='$'){var nx=src.charAt(i+1);o+=(i+1===src.length||nx==='|'||nx===')')?'$':'\\$';i++;atStart=false;quant=false;continue}
    if(c==='|'){alt=true;o+='|';i++;atStart=true;quant=false;continue}
    if(c==='('){depth++;o+='(?:';i++;atStart=true;quant=false;continue}
    if(c===')'){if(depth===0){o+='\\)';i++;atStart=false;continue}depth--;o+=')';i++;atStart=false;quant=false;continue}
    if(c==='*'||c==='+'||c==='?'){
      if(atStart){o+='\\'+c;atStart=false;i++;continue}
      if(!quant)o+=c;quant=true;i++;continue; /* a** is a* */
    }
    if(c==='{'){
      var mm=/^\{(\d+)(,(\d*))?\}/.exec(src.slice(i));
      if(mm&&!atStart){if(!quant)o+=mm[0];quant=true;i+=mm[0].length;continue}
      o+='\\{';i++;atStart=false;quant=false;continue;
    }
    o+=lit(c);i++;atStart=false;quant=false;
  }
  if(depth>0)throw new RxErr("missing ')'");
  try{r={re:new RegExp(o,'g'),alt:alt,src:o}}catch(e){throw new RxErr('missing operand')}
  RXC.set(src,r);return r;
}
function rmatch(R,s,from){ /* the leftmost-longest match at or after from: [start, end], or null */
  R.re.lastIndex=from||0;var m=R.re.exec(s);if(!m)return null;
  var st=m.index,en=st+m[0].length;
  if(R.alt){
    var full=R.full||(R.full=new RegExp('^(?:'+R.src+')$'));
    for(var j=s.length;j>en;j--)if(full.test(s.slice(st,j))){en=j;break}
  }
  return [st,en];
}
function rtest(R,s){R.re.lastIndex=0;return R.re.test(s)}
function ereLit(c){return '^$.*+?|[](){}\\'.indexOf(c)>=0?'\\'+c:c}

/* ---------- the program text: mawk's scanner ---------- */
var KW={BEGIN:1,END:1,'function':1,'if':1,'else':1,'while':1,'for':1,'do':1,'break':1,'continue':1,'next':1,'nextfile':1,'exit':1,'return':1,'delete':1,'in':1,getline:1,print:1,printf:1};
var BI={length:[0,1],substr:[2,3],index:[2,2],split:[2,3],sub:[2,3],gsub:[2,3],match:[2,2],sprintf:[1,255],sin:[1,1],cos:[1,1],atan2:[2,2],exp:[1,1],log:[1,1],int:[1,1],sqrt:[1,1],rand:[0,0],srand:[0,1],close:[1,1],system:[1,1],toupper:[1,1],tolower:[1,1],fflush:[0,1],systime:[0,0],mktime:[1,1],strftime:[0,3]};
function CErr(msgs,raw){this.msgs=msgs;this.raw=raw} /* msgs: [line, text] each */
function cerr(line,m){return new CErr([[line,m]])}
function strEsc(s){ /* rm_escape */
  var o='',m,E={n:'\n',t:'\t',f:'\f',b:'\b',r:'\r',a:'\x07',v:'\x0b','\\':'\\','"':'"'};
  for(var i=0;i<s.length;i++){
    var c=s.charAt(i);
    if(c!=='\\'){o+=c;continue}
    var n=s.charAt(i+1);
    if(n==='')o+='\\';
    else if(E[n]!==undefined){o+=E[n];i++}
    else if((m=/^[0-7]{1,3}/.exec(s.slice(i+1)))){o+=String.fromCharCode(parseInt(m[0],8)&255);i+=m[0].length}
    else if(n==='x'&&(m=/^[0-9a-fA-F]{1,2}/.exec(s.slice(i+2)))){o+=String.fromCharCode(parseInt(m[0],16));i+=1+m[0].length}
    else{o+='\\'+n;i++}
  }
  return o;
}
function lex(src){
  var T=[],i=0,line=1,funcs={},m;
  var re=/\bfunction[ \t]+([A-Za-z_]\w*)/g;while((m=re.exec(src)))funcs[m[1]]=true;
  function push(t,v,text){T.push({t:t,v:v,line:line,text:text===undefined?String(v):text})}
  function canRegex(){var p=T[T.length-1];return !p||!/^(NUM|STR|ERE|NAME|BUILTIN|\)|\]|\$|INCR|DECR)$/.test(p.t)}
  while(i<src.length){
    var c=src.charAt(i);
    if(c===' '||c==='\t'||c==='\r'||c==='\f'||c==='\v'){i++;continue}
    if(c==='\\'&&src.charAt(i+1)==='\n'){i+=2;line++;continue}
    if(c==='\\'&&src.charAt(i+1)==='\r'&&src.charAt(i+2)==='\n'){i+=3;line++;continue}
    if(c==='#'){while(i<src.length&&src.charAt(i)!=='\n')i++;continue}
    if(c==='\n'){push('NL','\n','end of line');i++;line++;continue}
    if(c==='"'){
      var j=i+1,raw='';
      for(;;){
        if(j>=src.length||src.charAt(j)==='\n')throw cerr(line,'runaway string constant "'+raw.slice(0,10)+' ...');
        var d=src.charAt(j);
        if(d==='"')break;
        if(d==='\\'){if(src.charAt(j+1)==='\n'){j+=2;line++;continue}raw+=src.substr(j,2);j+=2;continue}
        raw+=d;j++;
      }
      var sv=strEsc(raw);push('STR',sv,sv);i=j+1;continue;
    }
    if(c==='/'&&canRegex()){
      var k=i+1,body='',box=0,first=-1;
      for(;;){
        if(k>=src.length||src.charAt(k)==='\n')throw cerr(line,'runaway regular expression /'+body.slice(0,10)+' ...');
        var e=src.charAt(k);
        if(e==='\\'){if(src.charAt(k+1)==='/'){body+='/';k+=2;continue}if(src.charAt(k+1)==='\n'){k+=2;line++;continue}body+=src.substr(k,2);k+=2;continue}
        if(e==='['){if(!box){box=1;first=body.length+1}else if(src.charAt(k+1)===':')box++}
        else if(e==='^'&&box&&body.length===first){first++}
        else if(e===']'&&box&&body.length!==first)box--;
        else if(e==='/'&&!box)break;
        body+=e;k++;
      }
      push('ERE',body,'/'+body+'/');i=k+1;continue;
    }
    if((m=/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i)))){
      var nv=parseFloat(m[0]);if(!isFinite(nv))throw cerr(line,m[0]+' : decimal overflow');
      push('NUM',nv,m[0]);i+=m[0].length;continue;
    }
    if((m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i)))){
      var w=m[0];i+=w.length;
      if(KW[w]){push(w,w,w);continue}
      if(BI[w]){push('BUILTIN',w,w);continue}
      if(src.charAt(i)==='('){push('FUNC_NAME',w,w);continue}
      if(funcs[w]){var q=i;while(src.charAt(q)===' '||src.charAt(q)==='\t')q++;if(src.charAt(q)==='('){push('FUNC_NAME',w,w);continue}}
      push('NAME',w,w);continue;
    }
    var three=src.substr(i,3),two=src.substr(i,2);
    if(/^(\+=|-=|\*=|\/=|%=|\^=|==|<=|>=|!=|&&|\|\||>>|!~|\+\+|--)$/.test(two)){
      var tt=two==='++'?'INCR':two==='--'?'DECR':two;push(tt,two,two);i+=2;continue;
    }
    if('{}()[];,+-*/%^!><|?:~$='.indexOf(c)>=0){push(c,c,c);i++;continue}
    throw new CErr([],[line,c]); /* an unexpected character */
  }
  push('EOF','','end of file');
  return T;
}

/* ---------- the grammar ---------- */
function parse(T){
  var p=0,brace=0,paren=0,FN=null,inLoop=0,ctx='main',prog={begin:[],end:[],rules:[],funcs:{},items:[]},calls=[];
  /* yacc's error recovery, as mawk's grammar has it: a statement that goes wrong is reported; at a } the block ends there, else the
     tokens up to the next ; or newline are thrown away and parsing goes on. In the three tokens after that, a token that does not fit
     is thrown away without a word. Five reported errors end it (compile_error's MAX_COMPILE_ERRORS), and so does the end of the
     program while recovering */
  var ERRS=[],quiet=-1;
  function Abort(){}
  function recover(e){ /* true: the block ends at the } here */
    if(is('EOF'))throw new Abort();
    if(p<quiet){var t0=next().t;if(t0==='{')brace++;else if(t0==='}')brace--;else if(t0==='(')paren++;else if(t0===')')paren--;quiet=Math.max(quiet,p);return false}
    e.msgs.forEach(function(m){if(ERRS.length<5)ERRS.push(m)});
    if(ERRS.length>=5)throw new Abort();
    if(is('}')){quiet=p+3;return true}
    while(!is(';')&&!is('NL')){
      if(is('EOF'))throw new Abort();
      var t=next().t;if(t==='{')brace++;else if(t==='}')brace--;else if(t==='(')paren++;else if(t===')')paren--;
    }
    p++;quiet=p+2;return false;
  }
  function tk(){return T[p]}
  function la(n){return T[Math.min(p+(n||0),T.length-1)]}
  function next(){return T[p++]}
  function is(t){return T[p].t===t}
  function err(t){
    t=t||T[p];var s=t.text;
    if(paren&&/^(EOF|NL|;|})$/.test(t.t))throw cerr(t.line,'missing ) near '+s);
    if(brace&&/^(EOF|BEGIN|END)$/.test(t.t))throw cerr(t.line,'missing } near '+s);
    if(t.t==='}'&&brace<=0){var n2=T[p+1]||t;throw new CErr([[t.line,"extra '}'"],[n2.line,'syntax error at or near '+n2.text]])}
    if(t.t===')'&&paren<=0){var n3=T[p+1]||t;throw new CErr([[t.line,"extra ')'"],[n3.line,'syntax error at or near '+n3.text]])}
    throw cerr(t.line,'syntax error at or near '+s);
  }
  function expect(t){if(!is(t))err();var x=next();if(t==='{')brace++;if(t==='}')brace--;if(t==='(')paren++;if(t===')')paren--;return x}
  function nls(){while(is('NL'))p++}
  function opt_nls(){while(is('NL')||is(';'))p++}
  function program(){
    opt_nls();
    while(!is('EOF')){
      item();
      if(is(';')||is('NL'))opt_nls();
      else if(!is('EOF')&&T[p-1].t!=='}')err();
    }
  }
  function item(){
    var t=tk();
    if(t.t==='BEGIN'){next();if(!is('{'))err();ctx='begin';var bb=block();prog.begin.push(bb);prog.items.push({k:'begin',b:bb});ctx='main';return}
    if(t.t==='END'){next();if(!is('{'))err();ctx='end';var eb=block();prog.end.push(eb);prog.items.push({k:'end',b:eb});ctx='main';return}
    if(t.t==='function'){func();return}
    var r={pat:null,pat2:null,act:null};
    if(!is('{')){
      r.pat=expr();
      if(is(',')){next();nls();r.pat2=expr()}
    }
    if(is('{'))r.act=block();
    prog.rules.push(r);prog.items.push({k:'rule',r:r});
  }
  function func(){
    next();var n=tk();
    if(n.t!=='NAME'&&n.t!=='FUNC_NAME')err();
    next();
    if(prog.funcs[n.v])throw cerr(n.line,'redefinition of '+n.v);
    expect('(');var params=[];
    while(!is(')')){
      var q=tk();if(q.t!=='NAME')err();next();
      if(params.indexOf(q.v)>=0)throw cerr(q.line,q.v+' is duplicated in argument list');
      if(q.v===n.v)throw cerr(q.line,'function parameter cannot be the function');
      params.push(q.v);
      if(is(',')){next();nls();continue}
      if(!is(')'))err();
    }
    expect(')');nls();
    var f={name:n.v,params:params,body:null,isArr:params.map(function(){return false})};
    prog.funcs[n.v]=f;FN=f;ctx='func';
    if(!is('{'))err();
    f.body=block();prog.items.push({k:'func',f:f});
    FN=null;ctx='main';
  }
  function block(){
    expect('{');var L=[];opt_nls();
    while(!is('}')){
      if(is('EOF'))err();
      try{L.push(stmt())}catch(e){if(!(e instanceof CErr)||e.raw)throw e;if(recover(e))break;continue}
      opt_nls();
    }
    expect('}');
    return {k:'block',L:L};
  }
  function endSimple(){
    if(is(';')||is('NL')){next();return}
    if(is('}')||is('EOF'))return;
    err();
  }
  function empty(){return {k:'block',L:[]}}
  function body(){if(is(';')){next();return empty()}nls();if(is(';')){next();return empty()}return stmt()}
  function stmt(){
    var t=tk();
    switch(t.t){
    case '{':return block();
    case ';':next();return empty();
    case 'if':{
      next();expect('(');var c=expr();expect(')');
      var a=body(),b=null,sv=p;
      opt_nls();
      if(is('else')){next();b=body()}else p=sv;
      return {k:'if',c:c,a:a,b:b};
    }
    case 'while':{next();expect('(');var wc=expr();expect(')');inLoop++;var ws=body();inLoop--;return {k:'while',c:wc,s:ws}}
    case 'do':{
      next();nls();inLoop++;var ds=stmt();inLoop--;opt_nls();
      if(!is('while'))err();next();expect('(');var dc=expr();expect(')');endSimple();
      return {k:'do',c:dc,s:ds};
    }
    case 'for':{
      next();expect('(');
      if(la().t==='NAME'&&la(1).t==='in'&&la(2).t==='NAME'&&la(3).t===')'){
        var v=lvalOf(next());next();var an=next();expect(')');
        inLoop++;var fs=body();inLoop--;
        return {k:'forin',v:v,arr:arrRef(an),s:fs};
      }
      var init=is(';')?null:expr();expect(';');nls();
      var fc=is(';')?null:expr();expect(';');nls();
      var st=is(')')?null:expr();expect(')');
      inLoop++;var fb=body();inLoop--;
      return {k:'for',init:init,c:fc,step:st,s:fb};
    }
    case 'break':case 'continue':
      next();if(!inLoop)throw cerr(t.line,t.t+' statement outside of loop');endSimple();return {k:t.t};
    case 'next':case 'nextfile':
      next();if(ctx!=='main')throw cerr(t.line,'improper use of '+t.t);endSimple();return {k:t.t};
    case 'exit':{next();var ee=null;if(!/^(;|NL|}|EOF)$/.test(tk().t))ee=expr();endSimple();return {k:'exit',e:ee}}
    case 'return':{next();if(ctx!=='func')throw cerr(t.line,'return outside function body');var re=null;if(!/^(;|NL|}|EOF)$/.test(tk().t))re=expr();endSimple();return {k:'return',e:re}}
    case 'delete':{
      next();var dn=tk();if(dn.t!=='NAME')err();next();
      var subs=null;if(is('[')){next();subs=exprList();expect(']')}
      endSimple();return {k:'delete',arr:arrRef(dn),subs:subs};
    }
    case 'print':case 'printf':{
      next();var args=[],dest=null;
      if(!/^(;|NL|}|EOF|>|>>|\|)$/.test(tk().t)){
        var e0=expr(true);
        if(e0.k==='glist'&&/^(;|NL|}|EOF|>|>>|\|)$/.test(tk().t))args=e0.L;
        else{args=[e0];while(is(',')){next();nls();args.push(expr(true))}}
      }
      if(is('>')||is('>>')||is('|')){var dt=next().t;dest={mode:dt,e:ternary(true)}}
      if(t.t==='printf'&&!args.length)throw cerr(t.line,'no arguments in call to printf');
      endSimple();
      return {k:t.t,args:args,dest:dest};
    }
    default:{var e=expr();endSimple();return {k:'expr',e:e}}
    }
  }
  function exprList(){var L=[expr()];while(is(',')){next();nls();L.push(expr())}return L}
  function lvalOf(t){var li=FN?FN.params.indexOf(t.v):-1;return li>=0?{k:'var',local:li,name:t.v,line:t.line}:{k:'var',name:t.v,line:t.line}}
  function arrRef(t){var li=FN?FN.params.indexOf(t.v):-1;if(li>=0)FN.isArr[li]=true;return li>=0?{local:li,name:t.v,line:t.line}:{name:t.v,line:t.line}}
  function isLval(n){return n.k==='var'||n.k==='idx'||n.k==='fld'}
  /* expr(noGT): in print's arguments a > is the redirection, unless in ( ) */
  function expr(noGT){return ternary(noGT)}
  function ternary(noGT){
    var c=orE(noGT);
    if(is('?')){next();nls();var a=ternary(noGT);nls();if(!is(':'))err();next();nls();var b=ternary(noGT);return {k:'cond',c:c,a:a,b:b}}
    if(/^(=|\+=|-=|\*=|\/=|%=|\^=)$/.test(tk().t)&&isLval(c)){var op=next().t;nls();var r=ternary(noGT);return {k:'asg',op:op,lv:c,e:r}}
    return c;
  }
  function orE(noGT){var a=andE(noGT);while(is('||')){next();nls();a={k:'or',a:a,b:andE(noGT)}}return a}
  function andE(noGT){var a=inE(noGT);while(is('&&')){next();nls();a={k:'and',a:a,b:inE(noGT)}}return a}
  function inE(noGT){var a=matchE(noGT);while(is('in')){next();var n=tk();if(n.t!=='NAME')err();next();a={k:'in',subs:[a],arr:arrRef(n)}}return a}
  function matchE(noGT){
    var a=cmpE(noGT);
    while(is('~')||is('!~')){var neg=next().t==='!~';var r=cmpE(noGT);a={k:'match',neg:neg,e:a,re:r}}
    return a;
  }
  function cmpE(noGT){
    var a=pipeE(noGT),t=tk().t;
    if(t==='>='&&noGT){var g=tk();throw cerr(g.line,'syntax error at or near =')} /* mawk's scanner: in print's list > is the redirection, so >= is > and then = */
    if(t==='<'||t==='<='||t==='!='||t==='=='||t==='>='||(t==='>'&&!noGT)){next();var b=pipeE(noGT);a={k:'cmp',op:t,a:a,b:b}}
    return a;
  }
  function pipeE(noGT){
    var a=concatE(noGT);
    while(is('|')&&la(1).t==='getline'){next();next();var lv=getlineVar();a={k:'getline',mode:'cmd',src:a,lv:lv}}
    return a;
  }
  function concatE(noGT){
    var a=additive(noGT);
    while(/^(NUM|STR|ERE|NAME|FUNC_NAME|BUILTIN|\$|\(|INCR|DECR|!)$/.test(tk().t)){
      if(is('!')&&!/^(NUM|STR|ERE|NAME|FUNC_NAME|BUILTIN|\$|\()$/.test(la(1).t))break;
      a={k:'cat',a:a,b:additive(noGT)};
    }
    return a;
  }
  function additive(noGT){var a=mult(noGT);while(is('+')||is('-')){var op=next().t;a={k:'bin',op:op,a:a,b:mult(noGT)}}return a}
  function mult(noGT){var a=unary(noGT);while(is('*')||is('/')||is('%')){var op=next().t;a={k:'bin',op:op,a:a,b:unary(noGT)}}return a}
  function unary(noGT){
    if(is('!')){next();return {k:'not',e:unary(noGT)}}
    if(is('-')){next();return {k:'neg',e:unary(noGT)}}
    if(is('+')){next();return {k:'pos',e:unary(noGT)}}
    return power(noGT);
  }
  function power(noGT){
    var a=postfix(noGT);
    if(is('^')){next();a={k:'bin',op:'^',a:a,b:powRHS(noGT)}}
    return a;
  }
  function powRHS(noGT){ /* right to left, and a - + or ! may come first: 2^-1 */
    if(is('-')){next();return {k:'neg',e:powRHS(noGT)}}
    if(is('+')){next();return {k:'pos',e:powRHS(noGT)}}
    if(is('!')){next();return {k:'not',e:powRHS(noGT)}}
    return power(noGT);
  }
  function postfix(noGT){
    if(is('INCR')||is('DECR')){var op=next().t;var lv=postfix(noGT);if(!isLval(lv))err();return {k:'pre',op:op==='INCR'?1:-1,lv:lv}}
    var a=primary(noGT);
    if(isLval(a)&&(is('INCR')||is('DECR'))){var o=next().t;return {k:'post',op:o==='INCR'?1:-1,lv:a}}
    return a;
  }
  function getlineVar(){
    var t=tk();
    if(t.t==='NAME'){next();if(is('[')){next();var s=exprList();expect(']');return {k:'idx',arr:arrRef(t),subs:s}}return lvalOf(t)}
    if(t.t==='$'){next();return {k:'fld',e:fieldOperand()}}
    return null;
  }
  function fieldOperand(){
    if(is('INCR')||is('DECR')){var op=next().t;var lv=primary(false);if(!isLval(lv))err();return {k:'pre',op:op==='INCR'?1:-1,lv:lv}}
    if(is('-')){next();return {k:'neg',e:fieldOperand()}}
    if(is('+')){next();return {k:'pos',e:fieldOperand()}}
    if(is('!')){next();return {k:'not',e:fieldOperand()}}
    return primary(false);
  }
  function primary(noGT){
    var t=tk();
    switch(t.t){
    case 'NUM':next();return {k:'num',v:t.v};
    case 'STR':next();return {k:'str',v:t.v};
    case 'ERE':next();return {k:'re',src:t.v,line:t.line};
    case '$':next();return {k:'fld',e:fieldOperand()};
    case '(':{
      expect('(');nls();var e=expr(false);
      if(is(',')){var L=[e];while(is(',')){next();nls();L.push(expr(false))}nls();expect(')');
        if(is('in')){next();var an=tk();if(an.t!=='NAME')err();next();return {k:'in',subs:L,arr:arrRef(an)}}
        return {k:'glist',L:L};}
      nls();expect(')');
      return {k:'grp',e:e};
    }
    case 'NAME':{
      next();
      if(is('[')){next();var s=exprList();expect(']');return {k:'idx',arr:arrRef(t),subs:s}}
      return lvalOf(t);
    }
    case 'FUNC_NAME':{
      next();expect('(');var args=[];nls();
      while(!is(')')){args.push(expr(false));nls();if(is(',')){next();nls();continue}if(!is(')'))err()}
      expect(')');
      var cn={k:'call',name:t.v,args:args,line:t.line,FN:FN};calls.push(cn);return cn;
    }
    case 'BUILTIN':return builtin();
    case 'getline':{
      next();var lv=getlineVar();
      if(is('<')){next();var src=primary(true);if(isLval(src)&&(is('INCR')||is('DECR'))){var o=next().t;src={k:'post',op:o==='INCR'?1:-1,lv:src}}return {k:'getline',mode:'file',lv:lv,src:src}}
      return {k:'getline',mode:'simple',lv:lv};
    }
    case '-':next();return {k:'neg',e:unary(noGT)};
    case '+':next();return {k:'pos',e:unary(noGT)};
    case '!':next();return {k:'not',e:unary(noGT)};
    case 'INCR':case 'DECR':return postfix(noGT);
    }
    err();
  }
  function builtin(){
    var t=next(),name=t.v,args=[];
    if(name==='length'&&!is('('))return {k:'bi',name:name,args:[],line:t.line};
    expect('(');nls();
    while(!is(')')){
      if(name==='split'&&args.length===1&&tk().t==='NAME'&&/^(,|\))$/.test(la(1).t))args.push({k:'aref',arr:arrRef(next())});
      else if(name==='length'&&args.length===0&&tk().t==='NAME'&&la(1).t===')'){var lt=next();args.push({k:'lenarg',v:lvalOf(lt)})}
      else args.push(expr(false));
      nls();if(is(',')){next();nls();continue}if(!is(')'))err();
    }
    expect(')');
    var lim=BI[name];
    if(args.length<lim[0]||args.length>lim[1])throw cerr(t.line,'wrong number of arguments in call to '+name);
    if(name==='split'&&args[1].k!=='aref')throw cerr(t.line,'type error in arg(2) in call to split');
    if((name==='sub'||name==='gsub')&&args.length===2)args.push({k:'fld',e:{k:'num',v:0}});
    return {k:'bi',name:name,args:args,line:t.line};
  }
  try{program()}
  catch(e){
    if(e instanceof Abort)throw new CErr(ERRS);
    if(!(e instanceof CErr)||!ERRS.length)throw e;
    if(p>=quiet&&!e.raw)e.msgs.forEach(function(m){if(ERRS.length<5)ERRS.push(m)});
    throw new CErr(ERRS);
  }
  if(ERRS.length)throw new CErr(ERRS);
  /* every function called is defined; array arguments as the functions use them */
  calls.forEach(function(c){
    var f=prog.funcs[c.name];
    if(!f)throw cerr(T[T.length-1].line,'function '+c.name+' never defined');
    if(c.args.length>f.params.length)throw cerr(c.line,'too many arguments in call to '+c.name);
  });
  var changed=true;
  while(changed){changed=false;
    calls.forEach(function(c){var f=prog.funcs[c.name];
      c.args.forEach(function(a,i){
        if(f.isArr[i]&&a.k==='var'&&a.local!==undefined&&c.FN&&!c.FN.isArr[a.local]){c.FN.isArr[a.local]=true;changed=true}
      });
    });
  }
  calls.forEach(function(c){var f=prog.funcs[c.name];
    c.args=c.args.map(function(a,i){
      if(!f.isArr[i])return a;
      if(a.k!=='var')throw cerr(c.line,'type error in arg('+(i+1)+') in call to '+c.name);
      return {k:'aref',arr:a.local!==undefined?{local:a.local,name:a.name,line:a.line}:{name:a.name,line:a.line}};
    });
  });
  return prog;
}

/* ---------- running it ---------- */
function RtErr(msg){this.msg=msg}
function RtFatal(msg){this.msg=msg}
function ExitX(){}
var B=0,BR=1,CO=2,NX=3,NF_=4,RET=5; /* how a statement ends: on, break, continue, next, nextfile, return */
var TK={t:'tick'};

function compile(prog,me,argv){
  var G=Object.create(null); /* the global variables: name -> {v} or an MArr */
  var FR=null,RETV,EXITC=0,inEnd=false,TICK=0,CUR_T=null,DEPTH=0;
  var REC='',FLD=null,NFv=0,DIRTY=false;
  var OUT='',ERRB='',FILES=new Map(),INS=new Map(),order=[];
  var MAIN={argi:1,rd:null,done:false,used:false},STDIN=null;
  function cell(n){var c=G[n];if(!c)c=G[n]={v:undefined};if(c instanceof MArr)throw new RtErr("can't use array "+n+' in scalar context');return c}
  function arr(n){var c=G[n];if(!c||!(c instanceof MArr)&&c.v===undefined&&!c.used)c=G[n]=new MArr();if(!(c instanceof MArr))throw new RtErr("can't use scalar "+n+' as array');return c}
  G.NR={v:0};G.FNR={v:0};G.RSTART={v:0};G.RLENGTH={v:-1};
  G.FS={v:' '};G.OFS={v:' '};G.ORS={v:'\n'};G.RS={v:'\n'};G.SUBSEP={v:'\x1c'};G.CONVFMT={v:'%.6g'};G.OFMT={v:'%.6g'};G.FILENAME={v:''};
  CONVFMT=function(){return str(G.CONVFMT.v)};OFMT=function(){return str(G.OFMT.v)};
  var ENV=G.ENVIRON=new MArr();
  (P.envRows?P.envRows():[]).forEach(function(r){var i=r.indexOf('=');ENV.set(toB(r.slice(0,i)),mkSN(toB(r.slice(i+1))))});
  var ARGV=G.ARGV=new MArr();ARGV.set(0,me);
  for(var ri=0;ri<argv.length;ri++)ARGV.set(ri+1,mkSN(toB(argv[ri])));
  G.ARGC={v:argv.length+1};

  /* ---- output ---- */
  function flushOut(all){
    if(!OUT)return;
    var i=all?OUT.length:OUT.lastIndexOf('\n')+1;if(!i)return;
    var t=OUT.slice(0,i);OUT=OUT.slice(i);
    var L=fromB(t).split('\n');if(L[L.length-1]==='')L.pop();else L.open=true;
    P.say(L);
  }
  function flushErr(all){
    if(!ERRB)return;
    var i=all?ERRB.length:ERRB.lastIndexOf('\n')+1;if(!i)return;
    flushOut(true);
    var t=ERRB.slice(0,i);ERRB=ERRB.slice(i);
    var L=fromB(t).split('\n');if(L[L.length-1]==='')L.pop();
    L.forEach(function(l){P.typeLine(l,'err')});
  }
  function stream(mode,name){ /* print's destination: null for the standard output */
    if(mode!=='|'&&(name==='/dev/stdout'||name==='-'))return null;
    if(mode!=='|'&&name==='/dev/stderr')return 'err';
    var key=(mode==='|'?'|':'>')+name,f=FILES.get(key);
    if(f)return f;
    if(mode==='|')f={pipe:true,name:name,buf:''};
    else{
      if(!P.writeFile(fromB(name),[],mode==='>>')){var nd=P.find(fromB(name));throw new RtFatal('cannot open "'+name+'" for output ('+(nd&&nd.type==='d'?'Is a directory':!P.find(P.dirOf?P.dirOf(P.norm?P.norm(fromB(name)):fromB(name)):'/')?'No such file or directory':'Permission denied')+')')}
      f={pipe:false,name:name,buf:''};
    }
    FILES.set(key,f);order.push(key);return f;
  }
  function write(f,s){if(f===null){OUT+=s;if(OUT.length>65536)flushOut()}else if(f==='err'){ERRB+=s;flushErr()}else{f.buf+=s;if(!f.pipe&&f.buf.length>262144)flushFile(f)}}
  function flushFile(f){
    if(!f.buf)return;
    var L=fromB(f.buf).split('\n');if(L[L.length-1]==='')L.pop();else L.open=true;f.buf='';
    P.writeFile(fromB(f.name),L,true);
  }
  function flushFiles(){FILES.forEach(function(f){if(!f.pipe)flushFile(f)})}
  function* closeOut(key){ /* its status */
    var f=FILES.get(key);FILES.delete(key);order.splice(order.indexOf(key),1);
    if(!f.pipe){flushFile(f);return 0}
    flushOut(true);flushErr(true);flushFiles();
    var r=yield {t:'sh',cmd:f.name,input:f.buf};
    return r.status;
  }

  /* ---- fields ---- */
  function splitter(fs){ /* how FS splits: ' ' blanks, '' each character, one character itself, else a regular expression */
    if(fs===' ')return {sp:true};
    if(fs==='')return {each:true};
    if(fs.length===1&&fs!=='\\')return {ch:fs};
    return {R:rx(fs)};
  }
  var SPL=null,SPLFS=null,SPLP=false,PARA=false,RSPL=null;
  function curSplit(){
    var fs=str(G.FS.v);
    if(fs!==SPLFS||SPLP!==PARA){
      SPLFS=fs;SPLP=PARA;SPL=splitter(fs);
    }
    return SPL;
  }
  function splitWith(s,sp){
    if(sp.sp){var t=s.replace(/^[ \t\n]+|[ \t\n]+$/g,'');return t?t.split(/[ \t\n]+/):[]}
    if(s==='')return [];
    if(sp.each)return s.split('');
    if(sp.ch!==undefined)return s.split(sp.ch);
    var R=[],at=0,from=0,m;
    while(from<=s.length&&(m=rmatch(sp.R,s,from))){
      if(m[1]===m[0]){from=m[0]+1;continue}
      R.push(s.slice(at,m[0]));at=m[1];from=m[1];
    }
    R.push(s.slice(at));return R;
  }
  function fsplit(){if(FLD)return;var L=splitWith(REC,RSPL||curSplit());FLD=[undefined];for(var i=0;i<L.length;i++)FLD.push(mkSN(L[i]));NFv=L.length}
  function rebuild(){if(!DIRTY)return;var o=[];for(var i=1;i<=NFv;i++)o.push(str(FLD[i]));REC=o.join(str(G.OFS.v));DIRTY=false}
  function setRec(s){REC=s;FLD=null;DIRTY=false;RSPL=curSplit()} /* a record is split by the FS there was when it came */
  function getRec(){rebuild();return REC}
  function getF(i){
    if(i===0){rebuild();return mkSN(REC)}
    fsplit();return i<=NFv?FLD[i]:undefined;
  }
  function fidx(v){var d=num(v);if(d<0)throw new RtErr('negative field index $'+Math.trunc(d));if(d>32767)throw new RtErr('$'+Math.trunc(d)+' exceeds maximum field(32767)');return Math.trunc(d)}
  function setF(i,v){
    if(i===0){setRec(str(v));return v}
    fsplit();
    while(NFv<i){FLD.push(undefined);NFv++}
    FLD[i]=v;DIRTY=true;return v;
  }
  function getNF(){fsplit();return NFv}
  function setNF(v){fsplit();var n=Math.trunc(num(v));if(n<0)throw new RtErr('negative value assigned to NF');while(NFv<n){FLD.push(undefined);NFv++}if(NFv>n){FLD.length=n+1;NFv=n}DIRTY=true;return v}

  /* ---- input ---- */
  function Rd(buf,eof,term){this.buf=buf;this.pos=0;this.eof=eof;this.term=term}
  var NEED={};
  function tryRec(rd){
    var b=rd.buf,p=rd.pos,rs=str(G.RS.v),i,m;
    if(p>65536){rd.buf=b=b.slice(p);rd.pos=p=0}
    PARA=rs==='';
    if(rs===''){
      while(p<b.length&&b.charAt(p)==='\n')p++;
      if(p>=b.length){if(rd.eof){rd.pos=p;return null}return NEED}
      var re=/\n\n+/g;re.lastIndex=p;m=re.exec(b);
      if(m&&(m.index+m[0].length<b.length||rd.eof)){rd.pos=m.index+m[0].length;return b.slice(p,m.index)}
      if(!rd.eof)return NEED;
      rd.pos=b.length;return b.slice(p).replace(/\n+$/,'');
    }
    if(p>=b.length)return rd.eof?null:NEED;
    if(rs.length===1){
      i=b.indexOf(rs,p);
      if(i<0){if(!rd.eof)return NEED;rd.pos=b.length;return b.slice(p)}
      rd.pos=i+1;return b.slice(p,i);
    }
    var R=rx(rs);m=rmatch(R,b,p);
    while(m&&m[1]===m[0])m=m[0]+1<=b.length?rmatch(R,b,m[0]+1):null;
    if(m&&(m[1]<b.length||rd.eof)){rd.pos=m[1];return b.slice(p,m[0])}
    if(!rd.eof)return NEED;
    rd.pos=b.length;return b.slice(p);
  }
  function* readRec(rd){
    for(;;){
      var r=tryRec(rd);if(r!==NEED)return r;
      flushOut(true);flushErr(true);
      var l=yield {t:'line'};
      if(l===null)rd.eof=true;else rd.buf+=toB(l)+'\n';
    }
  }
  function stdinRd(){ /* the standard input: a pipe or a file, all of it now; the keyboard, a line at a time */
    if(STDIN)return STDIN;
    var S=P.stdin&&P.stdin();
    if(S){var L=S.splice(0),t=L.join('\n')+(L.length&&!S.open?'\n':'');S.open=false;STDIN=new Rd(toB(t),true,false)}
    else STDIN=new Rd('',false,true);
    return STDIN;
  }
  function fileRd(name){
    if(name==='-'||name==='/dev/stdin')return stdinRd();
    var nm=fromB(name),n=P.find(nm);if(n&&P.unread)n=P.unread(n);
    if(!n||n.prot||n.type==='d')return {err:!n?(P.shut&&P.shut(nm)?'Permission denied':'No such file or directory'):n.type==='d'?'Is a directory':'Permission denied',dir:!!n&&n.type==='d'};
    flushFiles();
    return new Rd(toB(P.bytes(n)),true,false);
  }
  function* mainRec(){ /* the next record of the main input, ARGV's files in turn: a string, or null at the end */
    for(;;){
      if(MAIN.done)return null;
      if(!MAIN.rd){
        var argc=Math.trunc(num(cell('ARGC').v)),A=arr('ARGV'),got=null;
        while(MAIN.argi<argc){
          var nd=A.find(MAIN.argi++,false),a=nd?str(nd.v):'';
          if(a==='')continue;
          var m=/^([A-Za-z_][A-Za-z0-9_]*)=([\s\S]*)$/.exec(a);
          if(m&&!KW[m[1]]&&!BI[m[1]]){cell(m[1]).v=mkSN(strEsc(m[2]));continue}
          got=a;break;
        }
        if(got===null){if(MAIN.used){MAIN.done=true;return null}got='-'}
        MAIN.used=true;
        var rd=fileRd(got);
        if(rd.err)throw new RtFatal('cannot open "'+got+'" ('+rd.err+')');
        MAIN.rd=rd;G.FILENAME.v=got;G.FNR.v=0;
      }
      var r=yield* readRec(MAIN.rd);
      if(r!==null)return r;
      MAIN.rd=null;
    }
  }

  /* ---- the compiler: each piece becomes a function; one that may wait (a loop, getline, system, close, or a call of
     a function that does) becomes a generator, and what uses it waits for it with yield* ---- */
  var funcs=prog.funcs;
  function markGen(n){
    if(!n||typeof n!=='object')return false;
    if(n.g!==undefined)return n.g;
    var g=false;
    if(n.k==='getline'){g=true;markGen(n.src);markGen(n.lv)}
    else if(n.k==='bi'){n.args.forEach(markGen);g=n.name==='system'||n.name==='close'||n.args.some(function(a){return a.g})}
    else if(n.k==='call'){n.args.forEach(markGen);g=funcs[n.name].gen||n.args.some(function(a){return a.g})}
    else for(var k in n){if(k==='FN')continue;var v=n[k];
      if(Array.isArray(v)){for(var i=0;i<v.length;i++)if(markGen(v[i]))g=true}
      else if(v&&typeof v==='object'&&v.k&&markGen(v))g=true;}
    n.g=g;return g;
  }
  function arrGetter(r){if(r.local!==undefined){var i=r.local;return function(){return FR[i]||(FR[i]=new MArr())}}var a=arr(r.name);return function(){return a}}
  function keyOf(subs){ /* the subscript: one value, or several joined by SUBSEP */
    var F=subs.map(S);
    if(F.length===1)return F[0];
    return function(){var o=[];for(var i=0;i<F.length;i++)o.push(str(F[i]()));return o.join(str(G.SUBSEP.v))};
  }
  function lval(n){ /* [get, set] for a variable, an element or a field */
    if(n.k==='var'){
      if(n.local!==undefined){var li=n.local;return [function(){var v=FR[li];if(v instanceof MArr)throw new RtErr("can't use array "+n.name+' in scalar context');return v},function(v){FR[li]=v;return v}]}
      if(n.name==='NF')return [getNF,setNF];
      var c=cell(n.name);c.used=true;
      return [function(){return c.v},function(v){c.v=v;return v}];
    }
    if(n.k==='idx'){var A=arrGetter(n.arr),K=keyOf(n.subs);return [function(){return A().get(K())},function(v){A().set(K(),v);return v}]}
    if(n.k==='fld'){
      if(n.e.k==='num'){var fi=fidx(n.e.v);return [function(){return getF(fi)},function(v){return setF(fi,v)}]}
      var E=S(n.e);return [function(){return getF(fidx(E()))},function(v){return setF(fidx(E()),v)}];
    }
    throw new RtErr('bozo: lvalue');
  }
  function lref(n){ /* for x op= y and ++: the place, found once */
    if(n.k==='idx'){var A=arrGetter(n.arr),K=keyOf(n.subs);return function(){return A().find(K(),true)}}
    if(n.k==='fld'){
      if(n.e.k==='num'){var fi=fidx(n.e.v),fp={get v(){return getF(fi)},set v(x){setF(fi,x)}};return function(){return fp}}
      var E=S(n.e);return function(){var i=fidx(E());return {get v(){return getF(i)},set v(x){setF(i,x)}}};
    }
    if(n.k==='var'&&n.local===undefined&&n.name!=='NF'){var c=cell(n.name);c.used=true;return function(){return c}}
    var L=lval(n),place={get v(){return L[0]()},set v(x){L[1](x)}};return function(){return place};
  }
  function arith(op,x,y){
    switch(op){case '+':return x+y;case '-':return x-y;case '*':return x*y;case '/':return x/y;case '%':return x%y;case '^':return Math.pow(x,y)}
  }
  function compRe(src){try{return rx(src)}catch(e){if(e instanceof RxErr)throw new RtErr('regular expression compile failed ('+e.msg+')\n'+src);throw e}}
  function dynRe(v){
    if(v&&v.k==='rex')return v.R;
    var s=str(v);try{return rx(s)}catch(e){if(e instanceof RxErr)throw new RtErr('regular expression compile failed ('+e.msg+')\n'+s);throw e}
  }
  function reArg(n){ /* an argument that is a regular expression: /re/ itself, or a value made into one */
    if(n.k==='re'){var o={k:'rex',R:compRe(n.src)};return function(){return o}}
    return S(n);
  }
  function argGetter(a){ /* a function's argument: an array by reference, anything else by value */
    if(a.k==='aref')return arrGetter(a.arr);
    if(a.k==='var'){
      if(a.local!==undefined){var li=a.local;return function(){return FR[li]}}
      var nm=a.name;return function(){var c=G[nm];return c instanceof MArr?c:c?c.v:undefined};
    }
    return S(a);
  }
  function S(n){ /* a synchronous function for an expression with nothing in it that waits */
    switch(n.k){
    case 'num':{var v=n.v;return function(){return v}}
    case 'str':{var s=n.v;return function(){return s}}
    case 're':{var R=compRe(n.src);return function(){return rtest(R,getRec())?1:0}}
    case 'grp':return S(n.e);
    case 'glist':{var LF=n.L.map(S);return function(){var o=[];for(var i=0;i<LF.length;i++)o.push(str(LF[i]()));return o.join(str(G.SUBSEP.v))}}
    case 'tmp':{var sl=n.slot;return function(){return CUR_T[sl]}}
    case 'var':case 'idx':case 'fld':return lval(n)[0];
    case 'asg':{
      if(n.op==='='){
        if(n.lv.k==='var'){var set=lval(n.lv)[1],E=S(n.e);return function(){return set(E())}}
        var PL=lref(n.lv),E1=S(n.e);return function(){var r=PL(),v=E1();r.v=v;return v}; /* the place first, then the value */
      }
      var op=n.op.charAt(0),R2=lref(n.lv),E2=S(n.e);
      return function(){var r=R2(),y=num(E2());var v=arith(op,num(r.v),y);r.v=v;return v};
    }
    case 'cond':{var C1=S(n.c),A=S(n.a),Bf=S(n.b);return function(){return truth(C1())?A():Bf()}}
    case 'or':{var A1=S(n.a),B1=S(n.b);return function(){return truth(A1())||truth(B1())?1:0}}
    case 'and':{var A2=S(n.a),B2=S(n.b);return function(){return truth(A2())&&truth(B2())?1:0}}
    case 'not':{var NE=S(n.e);return function(){return truth(NE())?0:1}}
    case 'neg':{var NG=S(n.e);return function(){return -num(NG())}}
    case 'pos':{var PS=S(n.e);return function(){return num(PS())}}
    case 'in':{var IA=arrGetter(n.arr),IK=keyOf(n.subs);return function(){return IA().has(IK())?1:0}}
    case 'match':{
      var ME=S(n.e),neg=n.neg;
      if(n.re.k==='re'){var MR=compRe(n.re.src);return function(){return rtest(MR,str(ME()))!==neg?1:0}}
      var MD=S(n.re);return function(){var x=str(ME());return rtest(dynRe(MD()),x)!==neg?1:0};
    }
    case 'cmp':{
      var CA=S(n.a),CB=S(n.b),o=n.op;
      return function(){var c=cmp(CA(),CB());return (o==='<'?c<0:o==='<='?c<=0:o==='>'?c>0:o==='>='?c>=0:o==='=='?c===0:c!==0)?1:0};
    }
    case 'cat':{var XA=S(n.a),XB=S(n.b);return function(){var a=str(XA());return a+str(XB())}}
    case 'bin':{var BA=S(n.a),BB=S(n.b),bo=n.op;
      if(bo==='+')return function(){return num(BA())+num(BB())};
      if(bo==='-')return function(){return num(BA())-num(BB())};
      if(bo==='*')return function(){return num(BA())*num(BB())};
      return function(){var x=num(BA());return arith(bo,x,num(BB()))};}
    case 'pre':{var d=n.op;
      if(n.lv.k==='var'&&n.lv.local===undefined&&n.lv.name!=='NF'){var pc=cell(n.lv.name);pc.used=true;return function(){return pc.v=num(pc.v)+d}}
      var PR=lref(n.lv);return function(){var r=PR();var v=num(r.v)+d;r.v=v;return v}}
    case 'post':{var d2=n.op;
      if(n.lv.k==='var'&&n.lv.local===undefined&&n.lv.name!=='NF'){var qc=cell(n.lv.name);qc.used=true;return function(){var x=num(qc.v);qc.v=x+d2;return x}}
      var PO=lref(n.lv);return function(){var r=PO();var x=num(r.v);r.v=x+d2;return x}}
    case 'call':return callSync(n);
    case 'bi':return builtinS(n);
    case 'aref':return arrGetter(n.arr);
    case 'getline':throw new RtErr('bozo: getline');
    }
    throw new RtErr('bozo: '+n.k);
  }
  function GX(n){ /* a generator for any expression */
    if(!n.g){var f=S(n);return function*(){return f()}}
    switch(n.k){
    case 'grp':return GX(n.e);
    case 'and':{var A=GX(n.a),Bg=GX(n.b);return function*(){return truth(yield* A())&&truth(yield* Bg())?1:0}}
    case 'or':{var O1=GX(n.a),O2=GX(n.b);return function*(){return truth(yield* O1())||truth(yield* O2())?1:0}}
    case 'cond':{var C1=GX(n.c),CA=GX(n.a),CB=GX(n.b);return function*(){return truth(yield* C1())?(yield* CA()):(yield* CB())}}
    case 'getline':return getlineG(n);
    case 'call':return callGen(n);
    case 'bi':if(n.name==='system'||n.name==='close')return builtinG(n);break;
    }
    /* any other: the parts that wait first, in order, into slots; then the node itself with the slots in their places */
    var slots=[],clone=cloneHoist(n,slots),run=S(clone);
    return function*(){
      var T=new Array(slots.length);
      for(var i=0;i<slots.length;i++)T[i]=yield* slots[i]();
      var was=CUR_T;CUR_T=T;try{return run()}finally{CUR_T=was}
    };
  }
  function cloneHoist(n,slots){
    var c={};
    for(var k in n){
      var v=n[k];
      if(k==='g')continue;
      if(Array.isArray(v))c[k]=v.map(function(x){return x&&x.k?sub(x):x});
      else if(v&&typeof v==='object'&&v.k)c[k]=sub(v);
      else c[k]=v;
    }
    c.g=false;return c;
    function sub(x){
      if(!x.g||x.k==='aref'||x.k==='lenarg')return x;
      if(x.k==='var'||x.k==='idx'||x.k==='fld')return cloneHoist(x,slots); /* a place: its subscript waits, not the place */
      var i=slots.length;slots.push(GX(x));return {k:'tmp',slot:i,g:false};
    }
  }
  function frameOf(f,vals){
    var fr=new Array(f.params.length);
    for(var i=0;i<f.params.length;i++)fr[i]=i<vals.length?vals[i]:(f.isArr[i]?new MArr():undefined);
    return fr;
  }
  function callSync(n){
    var f=funcs[n.name],A=n.args.map(argGetter);
    return function(){
      var vals=new Array(A.length);for(var i=0;i<A.length;i++)vals[i]=A[i]();
      var fr=frameOf(f,vals),was=FR;
      if(++DEPTH>3000){DEPTH=0;throw new RangeError('deep')}
      FR=fr;RETV=undefined;
      try{var c=f.run()}finally{FR=was;DEPTH--}
      var r=c===RET?RETV:undefined;RETV=undefined;return r;
    };
  }
  function callGen(n){
    var f=funcs[n.name],A=n.args.map(function(a){if(a.k==='aref'||a.k==='var'||!a.g){var g=argGetter(a);return function*(){return g()}}return GX(a)});
    return function*(){
      var vals=new Array(A.length);for(var i=0;i<A.length;i++)vals[i]=yield* A[i]();
      var fr=frameOf(f,vals),was=FR;
      if(++DEPTH>3000){DEPTH=0;throw new RangeError('deep')}
      FR=fr;RETV=undefined;
      try{var c=f.gen?(yield* f.run()):f.run()}finally{FR=was;DEPTH--}
      var r=c===RET?RETV:undefined;RETV=undefined;return r;
    };
  }
  /* ---- built-in functions ---- */
  function subst(n,global){ /* sub and gsub */
    var RE=reArg(n.args[0]),REP=S(n.args[1]),T=n.args[2],place=T.k==='var'||T.k==='idx'||T.k==='fld'?lref(T):null,TV=place?null:S(T);
    return function(){
      var R=dynRe(RE()),rep=str(REP()),r=place?place():null,s=str(r?r.v:TV()),o='',at=0,cnt=0,from=0,m,last=-1;
      while(from<=s.length&&(m=rmatch(R,s,from))){
        if(m[1]===m[0]&&m[0]===last){ /* an empty match right after the last one is no match */
          if(m[0]>=s.length)break;o+=s.slice(at,m[0]+1);at=m[0]+1;from=at;continue;
        }
        o+=s.slice(at,m[0]);
        var t=s.slice(m[0],m[1]);
        for(var k=0;k<rep.length;k++){var c=rep.charAt(k);if(c==='\\'&&(rep.charAt(k+1)==='&'||rep.charAt(k+1)==='\\')){o+=rep.charAt(k+1);k++}else if(c==='&')o+=t;else o+=c}
        cnt++;last=m[1];
        if(m[1]===m[0]){if(m[0]<s.length)o+=s.charAt(m[0]);at=m[0]+1;from=at}else{at=m[1];from=m[1]}
        if(!global)break;
      }
      if(cnt&&r){o+=s.slice(Math.min(at,s.length));r.v=o}
      return cnt;
    };
  }
  function nowS(){return Math.floor((P.now?P.now():new Date()).getTime()/1000)}
  function builtinS(n){
    var a=n.args,F;
    switch(n.name){
    case 'length':
      if(!a.length)return function(){return getRec().length};
      if(a[0].k==='lenarg'){var lv=a[0].v;
        if(lv.local!==undefined){var li=lv.local;return function(){var x=FR[li];return x instanceof MArr?x.size:str(x).length}}
        var nm=lv.name;return function(){if(nm==='NF')return String(getNF()).length;var x=G[nm];return x instanceof MArr?x.size:str(x?x.v:undefined).length}}
      F=S(a[0]);return function(){return str(F()).length};
    case 'substr':{var SS=S(a[0]),SI=S(a[1]),SL=a[2]?S(a[2]):null;
      return function(){
        var s=str(SS()),len=s.length,di=num(SI()),nl=SL?num(SL()):0;
        if(!len)return '';
        var nn=SL?dToI(nl):len,i=dToI(di)-1;
        if(i>len)nn=0;
        if(i<0){nn-=i+1;i=0}
        if(nn>len-i)nn=len-i;
        return nn<=0?'':s.substr(i,nn);
      }}
    case 'index':{var IA=S(a[0]),IB=S(a[1]);return function(){var x=str(IA());return x.indexOf(str(IB()))+1}}
    case 'split':{var SA=S(a[0]),ST=arrGetter(a[1].arr),SF=a[2]?(a[2].k==='re'?(function(R){var o={R:R};return function(){return o}})(compRe(a[2].src)):S(a[2])):null;
      return function(){
        var s=str(SA()),A=ST(),sp;
        if(SF){var f=SF();sp=f&&f.R?f:splitter(str(f))}else sp=curSplit();
        var L=s===''?[]:splitWith(s,sp);A.load(L.map(mkSN));return L.length;
      }}
    case 'sub':return subst(n,false);
    case 'gsub':return subst(n,true);
    case 'match':{var MS=S(a[0]),MR=reArg(a[1]);return function(){var s=str(MS()),m=rmatch(dynRe(MR()),s,0);
      if(!m){G.RSTART.v=0;G.RLENGTH.v=-1;return 0}G.RSTART.v=m[0]+1;G.RLENGTH.v=m[1]-m[0];return m[0]+1}}
    case 'sprintf':{var PF=a.map(S);return function(){var v=PF.map(function(f){return f()});try{return cfmt(str(v[0]),v.slice(1),'sprintf')}catch(e){if(e instanceof PFErr)throw new RtErr(e.msg);throw e}}}
    case 'sin':F=S(a[0]);return function(){return Math.sin(num(F()))};
    case 'cos':F=S(a[0]);return function(){return Math.cos(num(F()))};
    case 'atan2':{var Y=S(a[0]),X=S(a[1]);return function(){var y=num(Y());return Math.atan2(y,num(X()))}}
    case 'exp':F=S(a[0]);return function(){return Math.exp(num(F()))};
    case 'log':F=S(a[0]);return function(){return Math.log(num(F()))};
    case 'int':F=S(a[0]);return function(){return Math.trunc(num(F()))};
    case 'sqrt':F=S(a[0]);return function(){return Math.sqrt(num(F()))};
    case 'rand':return function(){return random()/2147483647};
    case 'srand':{var SR=a[0]?S(a[0]):null;return function(){var old=RAND.seed;RAND.seed=SR?num(SR()):initialSeed();srandom(seed32(RAND.seed));return old}}
    case 'toupper':F=S(a[0]);return function(){return str(F()).replace(/[a-z]+/g,function(x){return x.toUpperCase()})};
    case 'tolower':F=S(a[0]);return function(){return str(F()).replace(/[A-Z]+/g,function(x){return x.toLowerCase()})};
    case 'fflush':{var FF=a[0]?S(a[0]):null;return function(){
      if(!FF){flushOut();return 0}
      var nm=str(FF());if(nm==='/dev/stdout'||nm==='-'){flushOut();return 0}if(nm==='/dev/stderr')return 0;
      var f=FILES.get('>'+nm)||FILES.get('|'+nm);if(!f)return -1;if(!f.pipe)flushFile(f);return 0}}
    case 'systime':return nowS;
    case 'mktime':F=S(a[0]);return function(){
      var m=/^\s*([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)\s+([+-]?\d+)/.exec(str(F()));if(!m)return -1;
      return Math.floor(new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]).getTime()/1000)};
    case 'strftime':{var TF=a.map(S);return function(){
      var v=TF.map(function(f){return f()}),fmt=v.length&&str(v[0])!==''?str(v[0]):'%c',t=v.length>1?dToL(num(v[1])):nowS();
      return strftime(fmt,new Date(t*1000),v.length>2&&dToI(num(v[2]))!==0)}}
    }
    throw new RtErr('bozo: '+n.name);
  }
  function builtinG(n){
    var A=GX(n.args[0]);
    if(n.name==='system')return function*(){
      var c=str(yield* A());flushOut(true);flushErr(true);flushFiles();
      var r=yield {t:'sh',cmd:c};return r.status;
    };
    return function*(){ /* close */
      var nm=str(yield* A());
      if(FILES.has('>'+nm))return yield* closeOut('>'+nm);
      if(FILES.has('|'+nm))return yield* closeOut('|'+nm);
      if(INS.has('<'+nm)){INS.delete('<'+nm);return 0}
      if(INS.has('|'+nm)){var x=INS.get('|'+nm);INS.delete('|'+nm);return x.status}
      return -1;
    };
  }
  function getlineG(n){
    var SRC=n.src?GX(n.src):null,set=n.lv?(n.lv.g?null:lval(n.lv)[1]):null;
    function put(r,count,simple){
      if(n.lv)set(mkSN(r));else setRec(r);
      if(count){G.NR.v=num(G.NR.v)+1;if(simple)G.FNR.v=num(G.FNR.v)+1}
    }
    if(n.mode==='simple')return function*(){
      if(inEnd)return 0;
      var r=yield* mainRec();if(r===null)return 0;
      put(r,true,true);return 1;
    };
    if(n.mode==='file')return function*(){
      var nm=str(yield* SRC()),rd=INS.get('<'+nm);
      if(!rd){rd=fileRd(nm);if(rd.err)return -1;INS.set('<'+nm,rd)}
      var r=yield* readRec(rd);if(r===null)return 0;
      put(r,false);return 1;
    };
    return function*(){ /* cmd | getline */
      var cmd=str(yield* SRC()),rd=INS.get('|'+cmd);
      if(!rd){flushOut(true);flushErr(true);flushFiles();var res=yield {t:'sh',cmd:cmd,capture:true};rd=new Rd(toB(res.out),true,false);rd.status=res.status;INS.set('|'+cmd,rd)}
      var r=yield* readRec(rd);if(r===null)return 0;
      put(r,false,false);return 1;
    };
  }

  /* ---- statements: a code (on, break, continue, next, nextfile, return); exit throws ---- */
  function tick(){return ++TICK>=1024&&(TICK=0,true)}
  function C(s){return markStmt(s)?{g:true,f:SG(s)}:{g:false,f:SS(s)}}
  function markStmt(s){
    if(s.sg!==undefined)return s.sg;
    var g=false;
    switch(s.k){
    case 'block':s.L.forEach(function(t){if(markStmt(t))g=true});break;
    case 'while':case 'do':case 'for':case 'forin':markGen(s.c);markGen(s.init);markGen(s.step);markStmt(s.s);g=true;break;
    case 'if':g=markGen(s.c);if(markStmt(s.a))g=true;if(s.b&&markStmt(s.b))g=true;break;
    case 'expr':g=markGen(s.e);break;
    case 'exit':case 'return':g=s.e?markGen(s.e):false;break;
    case 'delete':if(s.subs)s.subs.forEach(function(x){if(markGen(x))g=true});break;
    case 'print':case 'printf':s.args.forEach(function(x){if(markGen(x))g=true});if(s.dest&&markGen(s.dest.e))g=true;break;
    }
    s.sg=g;return g;
  }
  function printer(s){ /* the text print or printf makes, from the values */
    if(s.k==='print')return function(v){
      if(!v.length)return getRec()+str(G.ORS.v);
      var o='';for(var i=0;i<v.length;i++){if(i)o+=str(G.OFS.v);o+=ostr(v[i])}return o+str(G.ORS.v);
    };
    return function(v,f){try{return cfmt(str(v[0]),v.slice(1),'printf')}catch(e){if(e instanceof PFErr){write(f,e.done);throw new RtErr(e.msg)}throw e}};
  }
  function SS(s){
    switch(s.k){
    case 'block':{var L=s.L.map(SS),n=L.length;
      if(n===0)return function(){return B};if(n===1)return L[0];
      return function(){for(var i=0;i<n;i++){var c=L[i]();if(c)return c}return B}}
    case 'expr':{var E=S(s.e);return function(){E();return B}}
    case 'if':{var Cc=S(s.c),A=SS(s.a),Bb=s.b?SS(s.b):null;return function(){return truth(Cc())?A():Bb?Bb():B}}
    case 'break':return function(){return BR};
    case 'continue':return function(){return CO};
    case 'next':return function(){return NX};
    case 'nextfile':return function(){return NF_};
    case 'exit':{var XE=s.e?S(s.e):null;return function(){if(XE)EXITC=dToI(num(XE()));throw new ExitX()}}
    case 'return':{var RE=s.e?S(s.e):null;return function(){RETV=RE?RE():undefined;return RET}}
    case 'delete':{var DA=arrGetter(s.arr),DK=s.subs?keyOf(s.subs):null;return function(){if(DK)DA().del(DK());else DA().clear();return B}}
    case 'print':case 'printf':{
      var V=s.args.map(S),mk=printer(s),DE=s.dest?S(s.dest.e):null,mode=s.dest?s.dest.mode:null;
      return function(){var v=new Array(V.length);for(var i=0;i<V.length;i++)v[i]=V[i]();var f=DE?stream(mode,str(DE())):null;write(f,mk(v,f));return B};
    }
    }
    throw new RtErr('bozo: '+s.k);
  }
  function SG(s){ /* a generator for a statement */
    if(!markStmt(s)){var f=SS(s);return function*(){return f()}}
    switch(s.k){
    case 'block':{var L=s.L.map(C),n=L.length;
      return function*(){for(var i=0;i<n;i++){var x=L[i],c=x.g?(yield* x.f()):x.f();if(c)return c}return B}}
    case 'expr':{var E=GX(s.e);return function*(){yield* E();return B}}
    case 'if':{var Cc=GX(s.c),A=C(s.a),Bb=s.b?C(s.b):null;
      return function*(){var t=truth(yield* Cc()),x=t?A:Bb;if(!x)return B;return x.g?(yield* x.f()):x.f()}}
    case 'exit':{var XE=GX(s.e);return function*(){EXITC=dToI(num(yield* XE()));throw new ExitX()}}
    case 'return':{var RE=GX(s.e);return function*(){RETV=yield* RE();return RET}}
    case 'delete':{var DA=arrGetter(s.arr),DK=s.subs.map(GX);return function*(){var o=[];for(var i=0;i<DK.length;i++)o.push(yield* DK[i]());DA().del(o.length===1?o[0]:o.map(str).join(str(G.SUBSEP.v)));return B}}
    case 'print':case 'printf':{
      var V=s.args.map(GX),mk=printer(s),DE=s.dest?GX(s.dest.e):null,mode=s.dest?s.dest.mode:null;
      return function*(){var v=[];for(var i=0;i<V.length;i++)v.push(yield* V[i]());var f=DE?stream(mode,str(yield* DE())):null;write(f,mk(v,f));return B};
    }
    case 'while':{var WC=s.c.g?GX(s.c):null,WS=WC?null:S(s.c),WB=C(s.s);
      return function*(){
        for(;;){
          if(!truth(WC?(yield* WC()):WS()))return B;
          var c=WB.g?(yield* WB.f()):WB.f();
          if(c===BR)return B;if(c&&c!==CO)return c;
          if(tick())yield TK;
        }
      }}
    case 'do':{var DC=s.c.g?GX(s.c):null,DS=DC?null:S(s.c),DB=C(s.s);
      return function*(){
        for(;;){
          var c=DB.g?(yield* DB.f()):DB.f();
          if(c===BR)return B;if(c&&c!==CO)return c;
          if(!truth(DC?(yield* DC()):DS()))return B;
          if(tick())yield TK;
        }
      }}
    case 'for':{
      var I=s.init?GX(s.init):null,FC=s.c&&s.c.g?GX(s.c):null,FS=s.c&&!s.c.g?S(s.c):null,ST=s.step&&s.step.g?GX(s.step):null,SS2=s.step&&!s.step.g?S(s.step):null,FB=C(s.s);
      return function*(){
        if(I)yield* I();
        for(;;){
          if(FC){if(!truth(yield* FC()))return B}else if(FS&&!truth(FS()))return B;
          var c=FB.g?(yield* FB.f()):FB.f();
          if(c===BR)return B;if(c&&c!==CO)return c;
          if(ST)yield* ST();else if(SS2)SS2();
          if(tick())yield TK;
        }
      }}
    case 'forin':{var A2=arrGetter(s.arr),set=lval(s.v)[1],FB2=C(s.s);
      return function*(){
        var K=A2().keys();
        for(var i=0;i<K.length;i++){
          set(K[i]);
          var c=FB2.g?(yield* FB2.f()):FB2.f();
          if(c===BR)return B;if(c&&c!==CO)return c;
          if(tick())yield TK;
        }
        return B;
      }}
    }
    throw new RtErr('bozo: '+s.k);
  }

  /* ---- the whole program ---- */
  function* main(){
    /* which functions wait: the ones with a loop, getline, system or close in them, or a call of one that does */
    var ch=true;
    function waits(n){var g=false;(function walk(x){if(g||!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(walk);return}
      if(/^(while|do|for|forin|getline)$/.test(x.k)||x.k==='bi'&&(x.name==='system'||x.name==='close')||x.k==='call'&&funcs[x.name].gen)g=true;
      for(var k in x)if(k!=='FN'&&x[k]&&typeof x[k]==='object')walk(x[k])})(n);return g}
    Object.keys(funcs).forEach(function(k){funcs[k].gen=false});
    while(ch){ch=false;Object.keys(funcs).forEach(function(k){var f=funcs[k];if(!f.gen&&waits(f.body)){f.gen=true;ch=true}})}
    Object.keys(funcs).forEach(function(k){var f=funcs[k];markStmt(f.body)});
    Object.keys(funcs).forEach(function(k){var f=funcs[k];f.run=f.gen?SG(f.body):SS(f.body)});
    var BEG=prog.begin.map(C),END=prog.end.map(C);
    var R=prog.rules.map(function(r){
      var o={on:false};
      if(r.pat){markGen(r.pat);o.pg=r.pat.g;o.p=o.pg?GX(r.pat):S(r.pat)}
      if(r.pat2){markGen(r.pat2);o.p2g=r.pat2.g;o.p2=o.p2g?GX(r.pat2):S(r.pat2)}
      o.a=r.act?C(r.act):null;
      return o;
    });
    var allSync=R.every(function(o){return !o.pg&&!o.p2g&&(!o.a||!o.a.g)});
    try{
      for(var i=0;i<BEG.length;i++)if(BEG[i].g)yield* BEG[i].f();else BEG[i].f();
      if(R.length||END.length){
        for(;;){
          var rec=yield* mainRec();if(rec===null)break;
          G.NR.v=num(G.NR.v)+1;G.FNR.v=num(G.FNR.v)+1;setRec(rec);
          var code=B;
          for(var j=0;j<R.length;j++){
            var o=R[j];
            if(o.p2){
              if(!o.on){if(!truth(o.pg?(yield* o.p()):o.p()))continue;o.on=true}
              if(truth(o.p2g?(yield* o.p2()):o.p2()))o.on=false;
            }
            else if(o.p&&!truth(o.pg?(yield* o.p()):o.p()))continue;
            if(!o.a){write(null,getRec()+str(G.ORS.v));code=B}
            else code=o.a.g?(yield* o.a.f()):o.a.f();
            if(code===NX||code===NF_)break;
          }
          if(code===NF_)MAIN.rd=null;
          if(tick())yield TK;
        }
      }
    }catch(e){if(!(e instanceof ExitX))throw e}
    try{
      inEnd=true;MAIN.done=true;
      for(var e2=0;e2<END.length;e2++)if(END[e2].g)yield* END[e2].f();else END[e2].f();
    }catch(e){if(!(e instanceof ExitX))throw e}
    flushOut(true);flushErr(true);
    var keys=order.slice();
    for(var q=0;q<keys.length;q++)if(FILES.has(keys[q]))yield* closeOut(keys[q]);
    return EXITC;
  }
  return {
    gen:main(),
    where:function(){return '\tFILENAME="'+fromB(str(G.FILENAME.v))+'" FNR='+num(G.FNR.v)+' NR='+num(G.NR.v)},
    flush:function(all){flushOut(all);flushErr(all)},
    files:flushFiles,
    assign:function(n,v){cell(n).v=v},
    FS:function(v){G.FS.v=v}
  };
}

/* srand with no seed takes the clock, as mawk does at its start: nanoseconds since 1970 */
var RAND={seed:0};
function initialSeed(){return Math.floor(Date.now())*1e6+Math.floor(Math.random()*1e6)}

/* strftime, for the formats people use (C.UTF-8's names) */
var WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MO=['January','February','March','April','May','June','July','August','September','October','November','December'];
function strftime(f,d,utc){
  function g(k){return utc?d['getUTC'+k]():d['get'+k]()}
  function z(n,w,c){return String(n).padStart(w||2,c===undefined?'0':c)}
  var Y=g('FullYear'),M=g('Month'),Dd=g('Date'),h=g('Hours'),mi=g('Minutes'),s=g('Seconds'),w=g('Day');
  var yd=Math.round((Date.UTC(Y,M,Dd)-Date.UTC(Y,0,1))/864e5)+1;
  var off=utc?0:-d.getTimezoneOffset(),zn=utc?'GMT':(P.tz&&P.tz())||'UTC';
  return f.replace(/%([a-zA-Z%])/g,function(m,c){
    switch(c){
    case 'a':return WD[w].slice(0,3);case 'A':return WD[w];case 'b':case 'h':return MO[M].slice(0,3);case 'B':return MO[M];
    case 'c':return WD[w].slice(0,3)+' '+MO[M].slice(0,3)+' '+z(Dd,2,' ')+' '+z(h)+':'+z(mi)+':'+z(s)+' '+Y;
    case 'C':return z(Math.floor(Y/100));case 'd':return z(Dd);case 'D':return z(M+1)+'/'+z(Dd)+'/'+z(Y%100);case 'e':return z(Dd,2,' ');
    case 'F':return Y+'-'+z(M+1)+'-'+z(Dd);case 'H':return z(h);case 'I':return z(h%12||12);case 'j':return z(yd,3);
    case 'k':return z(h,2,' ');case 'l':return z(h%12||12,2,' ');case 'm':return z(M+1);case 'M':return z(mi);case 'n':return '\n';
    case 'p':return h<12?'AM':'PM';case 'P':return h<12?'am':'pm';case 'r':return z(h%12||12)+':'+z(mi)+':'+z(s)+' '+(h<12?'AM':'PM');
    case 'R':return z(h)+':'+z(mi);case 's':return String(Math.floor(d.getTime()/1000));case 'S':return z(s);case 't':return '\t';
    case 'T':return z(h)+':'+z(mi)+':'+z(s);case 'u':return String(w||7);case 'w':return String(w);
    case 'x':return z(M+1)+'/'+z(Dd)+'/'+z(Y%100);case 'X':return z(h)+':'+z(mi)+':'+z(s);case 'y':return z(Y%100);case 'Y':return String(Y);
    case 'z':return (off<0?'-':'+')+z(Math.floor(Math.abs(off)/60))+z(Math.abs(off)%60);case 'Z':return zn;case '%':return '%';
    }
    return m;
  });
}

var VERSION=['mawk 1.3.4 20250131','Copyright 2008-2024,2025, Thomas E. Dickey','Copyright 1991-1996,2014, Michael D. Brennan','',
  'random-funcs:       srandom/random','regex-funcs:        internal','','compiled limits:','sprintf buffer      8192','maximum-integer     9223372036854775808'];
var USAGE=['Usage: mawk [Options] [Program] [file ...]','','Program:','    The -f option value is the name of a file containing program text.',
  '    If no -f option is given, a "--" ends option processing; the following','    parameters are the program text.','','Options:',
  '    -f program-file  Program  text is read from file instead of from the','                     command-line.  Multiple -f options are accepted.',
  '    -F value         sets the field separator, FS, to value.','    -v var=value     assigns value to program variable var.','    --               unambiguous end of options.','',
  '    Implementation-specific options are prefixed with "-W".  They can be','    abbreviated:','',
  '    -W version       show version information and exit.','    -W dump          show assembler-like listing of program and exit.','    -W help          show this message and exit.',
  '    -W interactive   set unbuffered output, line-buffered input.','    -W exec file     use file as program as well as last option.','    -W posix         stricter POSIX checking.',
  '    -W random=number set initial random seed.','    -W sprintf=number adjust size of sprintf buffer.','    -W traditional   pre-POSIX 2001.','    -W usage         show this message and exit.'];
var WOPTS=['version','dump','exec','help','interactive','posix','random','re-interval','sprintf','traditional','usage','lint','lint-old','non-decimal-data'],WARG={exec:1,random:1,sprintf:1};
function wOpt(nm){if(!nm)return null;for(var k=0;k<WOPTS.length;k++)if(WOPTS[k].indexOf(nm)===0)return WOPTS[k];return null}

/* the command line, as mawk's process_cmdline: a status to end with, or what to run */
function cmdline(A,me){
  function say(m){P.typeLine(me+': '+m,'err')}
  var i=0,progs=[],assigns=[],fsv=null,stop=false;
  if(!A.length){USAGE.forEach(function(l){P.typeLine(l,'err')});return 0}
  while(i<A.length&&!stop){
    var x=A[i];
    if(x.charAt(0)!=='-')break;
    if(x==='-'){if(!progs.length)return 0;break}
    if(x==='--'){i++;break}
    if(/^--./.test(x)){
      var eq=x.indexOf('='),ln=x.slice(2,eq<0?undefined:eq),wo=wOpt(ln);
      if(!wo){say('not an option: '+x);return 2}
      i++;var lv=eq>=0?x.slice(eq+1):WARG[wo]?A[i++]:undefined;
      if(wo==='exec'){if(lv===undefined)return 0;progs.push(lv);stop=true;break}
      var r1=wDo(wo,lv);if(r1!==undefined)return r1;
      continue;
    }
    var o=x.charAt(1),val;
    if(x.length===2){
      if(i===A.length-1){if('WFvf'.indexOf(o)>=0){say('option '+x+' lacks argument');return 2}say('not an option: '+x);return 2}
      val=A[i+1];i+=2;
    }else{val=x.slice(2);i++}
    switch(o){
    case 'W':{
      var parts=val.split(',');
      for(var q=0;q<parts.length;q++){
        if(!parts[q])continue;
        var e2=parts[q].indexOf('='),nm=e2<0?parts[q]:parts[q].slice(0,e2),wv=e2<0?undefined:parts[q].slice(e2+1),w2=wOpt(nm);
        if(!w2){say('vacuous option: -W "'+parts[q]+'"');continue}
        if(WARG[w2]&&wv===undefined){if(q===parts.length-1&&i<A.length)wv=A[i++];else{say('missing value for -W "'+nm+'"');return 2}}
        if(w2==='exec'){progs.push(wv);stop=true;break}
        var r2=wDo(w2,wv);if(r2!==undefined)return r2;
      }
      break;
    }
    case 'v':{var m=/^([A-Za-z_][A-Za-z0-9_]*)=([\s\S]*)$/.exec(val);if(!m||KW[m[1]]||BI[m[1]]){say('improper assignment: -v '+val);return 2}assigns.push([m[1],toB(m[2])]);break}
    case 'F':fsv=strEsc(toB(val));break;
    case 'f':progs.push(val);break;
    case 'r':break;
    default:say('not an option: '+x);return 2;
    }
  }
  function wDo(w,v){
    if(w==='version'){P.say(VERSION.slice());return 0}
    if(w==='help'||w==='usage'){P.say(USAGE.slice());return 0}
    if(w==='random'){RAND.seed=0;srandom(0);RAND.fixed=true} /* mawk 20250131 swaps in an empty seed here: random() starts from 0, whatever the number */
    if(w==='dump')RAND.dump=true;
    return undefined;
  }
  var src='',fname=null;
  if(!progs.length){
    if(i>=A.length)return 0;
    src=toB(A[i])+'\n';i++;
  }else{
    for(var k=0;k<progs.length;k++){
      var pn=progs[k];
      if(pn==='-'||pn==='/dev/stdin'){var S0=P.stdin&&P.stdin();if(S0){var L0=S0.splice(0);src+=toB(L0.join('\n')+'\n')}continue}
      var node=P.find(pn);if(node&&P.unread)node=P.unread(node);
      if(!node||node.prot||node.type==='d'){say('cannot open "'+pn+'" ('+(!node?'No such file or directory':node.type==='d'?'Is a directory':'Permission denied')+')');return 2}
      src+=toB(P.bytes(node));
    }
    fname=progs.length===1?progs[0]:null;
  }
  return {src:src,fname:fname,args:A.slice(i),assigns:assigns,fs:fsv};
}

/* ---------- -W dump: mawk's listing of the code it compiled (parse.y's code generation, jmp.c, fcall.c and da.c), with its own
   regular expression machines (rexp.c, rexp0.c, rexp1.c) as rexpdb.c prints them. The grammar above gives the tree; the code is
   laid out from it the way mawk's parser actions lay it out, moves and jumps included. mawk prints its regular expressions' heap
   addresses; these come from a heap at a random address (as ASLR puts it), with mawk's zmalloc pieces counted out of it ---------- */
var M_STR=0,M_CLASS=1,M_ANY=2,M_START=3,M_END=4,M_U=5,M_1J=6,M_2JA=7,M_2JB=8,M_SAVE_POS=9,M_2JC=10,M_ENTER=11,M_LOOP=12,M_ACCEPT=13,U_ON=14,END_ON=28;
var T_NONE=0,T_OR=1,T_CAT=2,T_STAR=3,T_PLUS=4,T_Q=5,T_LP=6,T_RP=7,T_LB=8,T_RB=9,T_START=10,T_END=11,T_ANY=12,T_CLASS=13,T_SLASH=14,T_CHAR=15,T_STR=16,T_U=17;
var MAXI=0x7fffffff,OP_L=0,OP_EQ=1,OP_G=2;
var RE_ERRS=[null,"missing '('","missing ')'",'bad class -- [], [^] or [','missing operand','resource exhaustion -- regular expression too large','syntax error ^* or ^+','bad interval expression'];
var RE_TABLE=[ /* the operator precedence parser's table, with intervals */
  [0,OP_L,OP_L,OP_L,OP_L,OP_L,OP_L,-1,-7,OP_L],
  [OP_G,OP_G,OP_L,OP_L,OP_L,OP_L,OP_L,OP_G,OP_G,OP_G],
  [OP_G,OP_G,OP_G,OP_L,OP_L,OP_L,OP_L,OP_G,OP_L,OP_G],
  [OP_G,OP_G,OP_G,OP_G,OP_G,OP_G,-7,OP_G,OP_G,OP_G],
  [OP_G,OP_G,OP_G,OP_G,OP_G,OP_G,-7,OP_G,OP_G,OP_G],
  [OP_G,OP_G,OP_G,OP_G,OP_G,OP_G,-7,OP_G,OP_G,OP_G],
  [-2,OP_L,OP_L,OP_L,OP_L,OP_L,OP_L,OP_EQ,OP_G,OP_G],
  [OP_G,OP_G,OP_G,OP_G,OP_G,OP_G,-7,OP_G,-7,OP_G],
  [OP_G,OP_G,OP_G,OP_G,OP_G,OP_G,-7,OP_G,OP_G,OP_EQ],
  [OP_G,OP_G,OP_G,OP_G,OP_G,OP_G,-7,OP_G,-7,OP_G]];
function ReErr(n,panic){this.n=n;this.panic=panic}
function DumpCrash(msg,st){this.msg=msg;this.st=st} /* mawk stopping short: a panic (100), or a null or stray machine read (139) */
var plusIsStar=0,reErrno=0; /* rexp0.c keeps the first between expressions; REerrno stays from the last error */
function reCompile(re){ /* REcompile: the machine (an array of states, up to its M_ACCEPT) for the bytes re */
  var len=re.length,pos=0,prev=-1,nest=0,imin=0,imax=0,usedLoop=0;
  function code(i){return i<len?re.charCodeAt(i):0}
  function isdig(c){return c>=48&&c<=57}
  function c2t(c){switch(c){case 36:return T_END;case 40:return T_LP;case 41:return T_RP;case 42:return T_STAR;case 43:return T_PLUS;case 46:return T_ANY;
    case 63:return T_Q;case 91:return T_CLASS;case 92:return T_SLASH;case 94:return T_START;case 123:return T_LB;case 124:return T_OR;case 125:return T_RB}return T_CHAR}
  function trap(n){reErrno=n;throw new ReErr(n)}
  function St(t){return {t:t,s:'',j:0,bv:null,en:0,mn:1,mx:MAXI,cnt:0}}
  function cl(s){return s&&Object.assign({},s)}
  function two(t){return {a:[St(t),St(M_ACCEPT)],stop:1}}
  var ZERO={zero:true}; /* a machine slot memset to 0: RE_cat takes it as empty; anything else reads through its null pointer */
  function ok(m){if(!m||m.zero)throw new DumpCrash('Segmentation fault',139);return m}
  function cat(m,n){if(!m)ok(m);ok(n);var a=m.zero?[]:m.a.slice(0,m.stop);for(var i=0;i<=n.stop;i++)a.push(n.a[i]);return {a:a,stop:a.length-1}}
  function or(m,n){ok(m);ok(n);var szm=m.stop+1,szn=n.stop+1,j=St(M_2JA);j.j=szm+1;var a=[j];for(var i=0;i<szm;i++)a.push(m.a[i]);for(i=0;i<szn;i++)a.push(n.a[i]);
    a[szm].t=M_1J;a[szm].j=szn;a[szm+szn].t=M_ACCEPT;return {a:a,stop:szm+szn}}
  function starStar(m,sz){ /* ignore_star_star: true leaves m as it is */
    if(sz!==5)return false;var ps=m.a;
    if(ps[0].t%U_ON!==M_2JA||ps[0].j!==4||ps[1].t%U_ON!==M_SAVE_POS)return false;
    var t2=ps[2].t%U_ON;if(t2!==M_CLASS&&t2!==M_STR&&t2!==M_U)return false;
    return !(ps[3].t===M_2JC||ps[3].t===M_LOOP);
  }
  function close(m){ok(m);var sz=m.stop+1;if(starStar(m,sz))return m;var j=St(M_2JA);j.j=sz+2;var a=[j,St(M_SAVE_POS)];for(var i=0;i<sz;i++)a.push(m.a[i]);
    var e=a[sz+1];e.t=M_2JC;e.mn=1;e.mx=MAXI;e.j=-sz;a.push(St(M_ACCEPT));return {a:a,stop:sz+2}}
  function poscl(m){ok(m);var sz=m.stop+1;if(starStar(m,sz))return m;var a=[St(M_SAVE_POS)];for(var i=0;i<sz;i++)a.push(m.a[i]);
    var e=a[sz];e.t=M_2JC;e.mn=1;e.mx=MAXI;e.j=-sz;a.push(St(M_ACCEPT));return {a:a,stop:sz+1}}
  function q01(m){ok(m);var sz=m.stop+1,j=St(M_2JB);j.j=sz;var a=[j];for(var i=0;i<sz;i++)a.push(m.a[i]);return {a:a,stop:sz}}
  function setLimit(m,mn,mx){ /* RE_set_limit: the last loop made becomes a counted one */
    ok(m);var p=m.a,i=0,last1=-1,lastEnd=-1,nests=0;
    if(p[i].t===M_2JA)++i;
    if(p[i].t===M_SAVE_POS){var depth=0,t=i;do{switch(p[t].t){case M_SAVE_POS:if(depth++===0)last1=t;break;case M_2JC:if(depth>1)++nests;/* falls through */
      case M_LOOP:if(--depth===0)lastEnd=t;break;case M_ACCEPT:depth=-1;break}++t}while(depth>0)}
    if(lastEnd<0)return;
    var ln=m.stop+2,base=last1,offset=lastEnd;
    p[lastEnd].t=M_LOOP;p[lastEnd].mn=mn;p[lastEnd].mx=mx;p[lastEnd].en=-(offset+1)+base;
    m.stop=ln-1;ln-=base;while(--ln!==0)p[base+ln]=cl(p[base+ln-1]);
    p[base].t=M_ENTER;p[base].j=offset+1-base;usedLoop=1;
    if(base)for(var n=0;n<base;++n)if((p[n].t===M_1J||p[n].t===M_2JA||p[n].t===M_2JB)&&n+p[n].j>base)p[n].j++;
    while(nests>0){
      var oldlen=m.stop+1;
      for(var probe=oldlen;probe!==0;--probe){
        if(p[probe-1].t!==M_2JC)continue;
        --probe;var inner=probe+p[probe].j,outer,ender;
        if(inner!==0&&p[inner].t===M_SAVE_POS&&p[inner-1].t===M_2JA){nests--;continue}
        for(outer=0;outer<oldlen&&outer<probe;++outer)if(p[outer].t===M_ENTER){ender=outer+p[outer].j;if(ender>probe&&ender+p[ender].en===outer){p[outer].j++;p[ender].en--}}
        for(outer=probe+1;outer<oldlen;++outer)if(p[outer].t===M_LOOP){ender=outer+p[outer].j;if(ender<probe)p[outer].j--}
        p[probe].t=M_LOOP;p[probe].mn=1;p[probe].mx=MAXI;p[probe].en=inner-probe-1;
        for(outer=oldlen+1;outer!==inner;--outer)p[outer]=cl(p[outer-1]);
        p[inner].t=M_ENTER;p[inner].j=probe-inner+1;m.stop++;
        while(inner!==0){var ti=p[inner].t;if((ti===M_1J||ti===M_2JA||ti===M_2JB||ti===M_2JC)&&inner+p[inner].j>=probe)p[inner].j++;--inner}
        break;
      }
      --nests;
    }
    for(i=0,nests=0;i!==m.stop;++i){if(p[i].t===M_ENTER)p[i].cnt=++nests;else if(p[i].t===M_LOOP)--nests}
  }
  function markup(m){
    if(usedLoop){var level=0;for(var q=0;q!==m.stop&&m.a[q].t!==M_ACCEPT;++q){if(m.a[q].t===M_ENTER)m.a[q].cnt=++level;else if(m.a[q].t===M_LOOP)level--}}
    return m.a;
  }
  function esc(p){ /* escape(): [the character, where the next one is]; p is just after the backslash */
    var c=code(p);
    switch(c){case 110:return [10,p+1];case 116:return [9,p+1];case 102:return [12,p+1];case 98:return [8,p+1];case 114:return [13,p+1];case 97:return [7,p+1];case 118:return [11,p+1];case 0:return [92,p]}
    if(c>=48&&c<=55){var x=c-48;p++;if(code(p)>=48&&code(p)<=55){x=(x<<3)+code(p++)-48;if(code(p)>=48&&code(p)<=55)x=(x<<3)+code(p++)-48}return [x&255,p]}
    if(c===120){
      var hx=function(d){return isdig(d)?d-48:d>=65&&d<=70?d-55:d>=97&&d<=102?d-87:16};
      ++p;var v=hx(code(p));if(v===16)return [120,p];var w=hx(code(++p));if(w!==16){v=(v<<4)+w;p++}return [v,p];
    }
    return [c,p+1];
  }
  function doStr(c,mi){
    var p=pos,pt=-1,s=[c],n=1;
    while(p<len){var t=c2t(code(p));if(t===T_CHAR){pt=p;s.push(code(p++))}else if(t===T_SLASH){pt=p;var e=esc(p+1);s.push(e[0]);p=e[1]}else break;n++}
    var d=code(p);if(n>1&&(d===42||d===43||d===63||d===123)){n--;p=pt;s.pop()}
    pos=p;var m=two(M_STR);m.a[0].s=String.fromCharCode.apply(null,s);M[mi]=m;return T_STR;
  }
  var CC={alnum:function(c){return isdig(c)||CC.alpha(c)},alpha:function(c){return c>=65&&c<=90||c>=97&&c<=122},blank:function(c){return c===32||c===9},
    cntrl:function(c){return c<32||c===127},digit:isdig,graph:function(c){return c>32&&c<127},lower:function(c){return c>=97&&c<=122},print:function(c){return c>=32&&c<127},
    punct:function(c){return c>32&&c<127&&!CC.alnum(c)},space:function(c){return c===32||c>=9&&c<=13},upper:function(c){return c>=65&&c<=90},xdigit:function(c){return isdig(c)||c>=65&&c<=70||c>=97&&c<=102}};
  function cclass(p){ /* get_cclass at p: null, or [the test, where the class goes on] */
    if(code(p)!==91||code(p+1)!==58)return null;
    var name=p+2,colon=re.indexOf(':',name);if(colon<0||code(colon+1)!==93)trap(3);
    var size=colon-name;if(size<5||size>6)trap(3);
    var nm=re.slice(name,colon);if(!CC.hasOwnProperty(nm))trap(3);
    return [CC[nm],colon+2];
  }
  function doClass(mi){
    var start=pos,p=start+1,q,level;
    function lit(i){return code(i)===91&&!cclass(i)}
    if(lit(p)||code(p)===93)p++;else if(code(p)===94&&(lit(p+1)||code(p+1)===93))p+=2;
    for(level=0,q=p;;++q){
      if(code(q)===91&&code(q+1)===58){if(++level>1)trap(3)}
      else if(code(q)===93){if(level===0)break;if(code(q-1)!==58)trap(3);--level}
      else if(code(q)===92)++q;
      if(q>=len)trap(3);
    }
    p=start+1;pos=q+1;
    var bv=new Uint8Array(32),comp=0,prevc=-1,cc;
    function on(c){bv[c>>3]|=1<<(c&7)}
    function block(x,y){for(var c=x;c<=y;c++)on(c)}
    if(code(p)===94){comp=1;p++}
    while(p<q){
      var c=code(p),e;
      if(c===92){e=esc(p+1);prevc=e[0];p=e[1];on(prevc)}
      else if(c===91){if((cc=cclass(p))){for(var k=0;k<256;k++)if(cc[0](k))on(k);p=cc[1]}else{prevc=code(p++);on(prevc)}}
      else if(c===45){
        if(prevc===-1||p+1===q){prevc=45;on(45);p++}
        else{var mark=++p,d;if(code(p)!==92)d=code(p++);else{e=esc(p+1);d=e[0];p=e[1]}
          if(prevc<=d){block(prevc,d);prevc=-1}else{p=mark;prevc=45;on(45)}}
      }
      else{prevc=code(p++);on(prevc)}
    }
    if(comp)for(var b=0;b<32;b++)bv[b]=~bv[b]&255;
    var m=two(M_CLASS);m.a[0].bv=bv;M[mi]=m;return T_CLASS;
  }
  function okIntervals(p){var comma=0,c;while((c=code(++p))!==0){if(c===125)return 1;if(isdig(c))continue;if(c===44){if(++comma>1)break}else break}return 0}
  function doIntervals(){
    var p=pos;imin=0;imax=0;
    if(!isdig(code(p))&&code(p)!==44)trap(7);
    if(code(p)!==44){
      imin=code(p++)-48;
      while(p<len){var c=code(p);
        if(isdig(c))imin=imin*10+code(p++)-48;
        else if(c===125){p++;pos=p;imax=imin;return T_RB}
        else if(c===44){if(code(++p)===125){p++;pos=p;imax=MAXI;return T_RB}break}
        else{p++;pos=p;trap(7)}}
    }else p++;
    while(p<len){var d=code(p);if(isdig(d))imax=imax*10+code(p++)-48;else if(d===125){if(imax<imin)trap(7);p++;break}else{p++;pos=p;trap(7)}}
    pos=p;return T_RB;
  }
  function lexOne(mi){ /* RE_lex: the next token; an operand's machine goes in M[mi] */
    if(pos>=len)return 0;
    var c=c2t(code(pos));
    if(c===T_LB&&!okIntervals(pos))c=T_CHAR;
    switch(c){
    case T_PLUS:case T_STAR:if(prev===T_START)trap(6);/* falls through */
    case T_OR:case T_Q:pos++;return prev=c;
    case T_LB:pos++;prev=T_LB;break;
    case T_RP:if(!nest){c=T_CHAR;break}nest--;pos++;return prev=c;
    case T_LP:
      if([T_RB,T_CHAR,T_STR,T_ANY,T_CLASS,T_START,T_RP,T_PLUS,T_STAR,T_Q,T_U].indexOf(prev)>=0)return prev=T_CAT;
      nest++;pos++;return prev=T_LP;
    }
    switch(prev){
    case -1:case T_OR:case T_LP:case T_CAT:
      switch(c){
      case T_ANY:
        if(code(++pos)===42){pos++;M[mi]=two(M_U);return prev=T_U}
        else if(code(pos)===43){if(plusIsStar){pos++;M[mi]=two(M_U);plusIsStar=0;return prev=T_U}plusIsStar=1;pos--;M[mi]=two(M_ANY);return prev=T_ANY}
        M[mi]=two(M_ANY);prev=T_ANY;break;
      case T_SLASH:var e=esc(pos+1);pos=e[1];prev=doStr(e[0],mi);break;
      case T_LB:case T_RB:case T_CHAR:prev=doStr(code(pos++),mi);break;
      case T_CLASS:prev=doClass(mi);break;
      case T_START:M[mi]=two(M_START);pos++;prev=T_START;break;
      case T_END:pos++;M[mi]=two(M_END);return prev=T_END;
      default:throw new DumpCrash('REcompile() - panic:  bad switch in RE_lex: '+c,100);
      }
      break;
    case T_LB:prev=doIntervals();return prev=T_RB;
    default:return prev=T_CAT;
    }
    if(code(pos)===36){M[mi].a[0].t+=END_ON;pos++}
    return prev;
  }
  if(len===0)return [{t:M_ACCEPT}];
  var M=[],mi=0,ops=[{token:0,prec:0}],oi=0,t;
  t=lexOne(1);M[0]=ZERO;
  for(;;){
    var sw=true;
    switch(t){
    case T_STR:case T_ANY:case T_U:case T_START:case T_END:case T_CLASS:mi++;sw=false;break;
    case T_RB:
      if(mi<64)M[mi+1]=ZERO;
      if(imin===0){
        if(imax===0){
          if(mi===0){t=lexOne(++mi);if(t!==T_NONE)continue;M[1]=two(M_ANY);mi=1}
          else if(oi!==0){mi--;
            if(ops[oi].token===T_RP){while(oi!==0){--oi;if(ops[oi].token===T_LP){if(oi===0)ops[oi].token=T_NONE;break}}oi=1}
            else if(ops[oi].token!==T_LP)oi--;}
          else if(pos>=len)ok(M[mi]).a[0].t=M_ACCEPT;
          else mi--;
        }else if(imax===1)M[mi]=q01(M[mi]);
        else{M[mi]=close(M[mi]);setLimit(M[mi],imin,imax)}
      }else if(!M[mi].zero&&ok(M[mi]).stop>1||imin===1){M[mi]=poscl(M[mi]);setLimit(M[mi],imin,imax)}
      else if(!M[mi].zero){
        if(imin===imax){var res=M[mi],dup=function(x){return {a:[cl(x.a[0]),cl(x.a[1])],stop:1}},cm=dup(res),nm=dup(res);
          for(var r=2;r<=imin;r++){res=cat(res,cm);cm=dup(nm)}M[mi]=res}
        else{M[mi]=poscl(M[mi]);setLimit(M[mi],imin,imax)}
      }
      sw=false;break;
    case T_NONE:
      if(ops[oi].token===0){if(mi===1)return M[1].zero?null:markup(ok(M[1])); /* an empty machine: REcompile gives NULL with no error of its own */
throw new DumpCrash('REcompile() - panic:  values still on machine stack for '+re,100)}
    }
    if(sw){ /* an operator */
      if((ops[oi].prec=RE_TABLE[ops[oi].token][t])===OP_G){
        do{
          var tok=ops[oi].token;
          if(tok<=T_CAT){if(mi===1&&tok===T_CAT){oi--;continue}mi--}
          if(mi===0)trap(4);
          switch(tok){case T_CAT:M[mi]=cat(M[mi],M[mi+1]);break;case T_OR:M[mi]=or(M[mi],M[mi+1]);break;
            case T_STAR:M[mi]=close(M[mi]);break;case T_PLUS:M[mi]=poscl(M[mi]);break;case T_Q:M[mi]=q01(M[mi]);break}
          oi--;
        }while(ops[oi].prec!==OP_L);
        continue;
      }
      if(ops[oi].prec<0){if(ops[oi].prec===-7)throw new DumpCrash('REcompile() - panic:  parser returns ERR_7',100);trap(-ops[oi].prec)}
      if(++oi===64)trap(5);
      ops[oi]={token:t,prec:0};
    }
    if(mi>=64)trap(5);
    t=lexOne(mi+1);
  }
}
function daStr(s,delim){ /* da_string2 */
  var o=delim;
  for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);
    switch(c){case 92:o+='\\';break;case 7:o+='\\\\';break;case 8:o+='\\b';break;case 9:o+='\\t';break;case 10:o+='\\n';break;case 11:o+='\\v';break;case 12:o+='\\f';break;case 13:o+='\\r';break;
    default:o+=c===delim.charCodeAt(0)?'\\'+delim:c>=32&&c<127?s.charAt(i):'\\'+('00'+c.toString(8)).slice(-3)}}
  return o+delim;
}
function p3(n){var s=String(n);return n<0?s:('00'+s).slice(-3)}
function reLines(a){ /* REmprint */
  var NM=['M_STR','M_CLASS','M_ANY','M_START','M_END','M_U','M_1J','M_2JA','M_2JB','M_SAVE_POS','M_2JC','M_ENTER','M_LOOP','M_ACCEPT'],L=[];
  for(var i=0;;i++){
    var s=a[i],t=s.t,end=false,o=p3(i)+' .\t';
    if(t>=END_ON){t-=END_ON;end=true}
    if(t<0||t>=END_ON){L.push(o+'unknown STATE type '+t);return L}
    o+=NM[t%U_ON];
    switch(t){
    case M_STR:o+='\t'+daStr(s.s,'"');break;
    case M_1J:case M_2JA:case M_2JB:case M_2JC:o+='\t'+p3(i+s.j);break;
    case M_ENTER:o+='\t'+p3(i+s.j)+'\t# level '+s.cnt;break;
    case M_LOOP:o+='\t'+p3(i+s.j)+' {'+(s.mn!==0?s.mn:'')+(s.mx!==s.mn?','+(s.mx!==MAXI?s.mx:''):'')+'}\t# level '+a[i+s.en].cnt;break;
    case M_CLASS:
      o+='\t[';
      for(var c=0;c<256;c++)if(s.bv[c>>3]&(1<<(c&7)))o+=c<32||c>=128?'\\'+('00'+c.toString(8)).slice(-3):('\\[]'.indexOf(String.fromCharCode(c))>=0?'\\':'')+String.fromCharCode(c);
      o+=']';break;
    }
    if(end)o+='\t$';
    L.push(o);
    if(t===M_ACCEPT)return L;
  }
}
var PFIELDS={NF:1,RS:1,FS:1,CONVFMT:1,OFMT:1};
var TYPE_STR={none:'untyped variable','var':'variable',array:'array',lvar:'local variable',lnone:'local untyped variable',larray:'local array'};
function mawkDump(prog,toks,src){ /* the lines mawk -W dump prints for this program; throws CErr for a regular expression that does not compile */
  /* ---- a heap for the addresses: zmalloc's pieces of 8 bytes, cut from chunks of 2048 that malloc gives ---- */
  reErrno=0;
  var heap=0x550000000000+Math.floor(Math.random()*0x110000000)*0x1000;
  var Z={pool:[],avail:heap+0xc00+8*(src.length%13),amt:180,end:heap+0x1800};
  function mal(n){var a=Z.end+16;Z.end=a+((n+15)&~15);return a}
  function zal(n){
    var b=Math.max(1,(n+7)>>3);if(b>16)return mal(b*8);
    if(Z.pool[b]&&Z.pool[b].length)return Z.pool[b].pop();
    if(b>Z.amt){if(Z.amt)(Z.pool[Z.amt]=Z.pool[Z.amt]||[]).push(Z.avail);Z.avail=mal(2048);Z.amt=256}
    var p=Z.avail;Z.avail+=b*8;Z.amt-=b;return p;
  }
  function zfr(a,n){var b=Math.max(1,(n+7)>>3);if(b<=16)(Z.pool[b]=Z.pool[b]||[]).push(a)}
  function strSize(s){return 16+Math.max(s.length,1)-1}
  /* ---- the symbol table ---- */
  var SYM=Object.create(null),FB=Object.create(null),RE_LIST=[],NRflag=false;
  function sym(n){var s=SYM[n];if(!s){s=SYM[n]={name:n,type:'none'};zal(32);zal(n.length+1)}return s}
  ['NR','FNR','FILENAME','SUBSEP','OFS','ORS','RSTART','RLENGTH','ARGC'].forEach(function(n){SYM[n]={name:n,type:'var'}});
  SYM.ARGV={name:'ARGV',type:'array'};SYM.ENVIRON={name:'ENVIRON',type:'array'};
  toks.forEach(function(t){if((t.t==='NAME'||t.t==='FUNC_NAME')&&t.v==='NR')NRflag=true});
  var DUMMY={dummy:true},FS_SHADOW={shadow:true};
  function reNode(s,lit){ /* re_compile, with its list of the expressions compiled so far */
    var sa=lit?zal(strSize(s)):0;
    for(var i=0;i<RE_LIST.length;i++)if(RE_LIST[i].src===s){if(lit)zfr(sa,strSize(s));return RE_LIST[i]}
    var m;
    try{m=reCompile(s)}catch(e){if(e instanceof ReErr)throw new CErr([[curLine,'regular expression compile failed ('+RE_ERRS[e.n]+')\n'+s]]);if(e instanceof TypeError)throw new DumpCrash('Segmentation fault',139);throw e}
    if(!m)throw new CErr([[curLine,'regular expression compile failed ('+(RE_ERRS[reErrno]||'(null)')+')\n'+s]]);
    var nd={src:s,m:m,addr:zal(32)};mal(48*m.length);RE_LIST.push(nd);return nd;
  }
  var curLine=1;
  /* ---- the code being laid out ---- */
  var A=null,scope='main',FN=null,FSYMS=null,JS=[],BCS=[],MCS=[],RESOLVE=[];
  var MAINC=[{o:'omain'}],BEGINC=null,ENDC=null,FDUMP=[];
  function off(){return A.length}
  function c1(o){A.push({o:o})}
  function c2(o,v){A.push({o:o},{o:v})}
  function cjmp(t,target){if(target!==undefined)c2(t,target-(A.length+1));else{c2(t,0);JS.push([A.length-1,zal(16)])}}
  function pjmp(target){var j=JS.pop();A[j[0]].o=target-j[0];zfr(j[1],16)}
  function bcIns(t,addr){BCS.push({t:t,s:addr,z:zal(16)})}
  function bcClear(B,C){var p;while((p=BCS.pop()).t){A[p.s].o=(p.t==='B'?B:C)-p.s;zfr(p.z,16)}zfr(p.z,16)}
  function cpush(from){var c=from===null?[]:A.slice(from);var z=zal(48),zc=c.length?zal(8*c.length):0;MCS.push({c:c,z:z,zc:zc})}
  function cpop(){var m=MCS.pop();m.c.forEach(function(s){A.push(s)});if(m.c.length)zfr(m.zc,8*m.c.length);zfr(m.z,48);return m.c.length}
  function cut(n){A.length=n}
  /* ---- symbols as the grammar meets them ---- */
  var ERRS=[];
  function cerror(m,line){if(ERRS.length<5)ERRS.push([line||curLine,m])}
  function typeError(s){cerror('illegal reference to '+TYPE_STR[s.type]+' '+s.name)}
  function symOf(r){if(r.line)curLine=r.line;return r.local!==undefined&&FSYMS?FSYMS[r.local]:sym(r.name)}
  function isLocal(s){return s.type==='lnone'||s.type==='lvar'||s.type==='larray'}
  function isPF(r){return r.local===undefined&&PFIELDS[r.name]}
  function checkVar(s){if(s.type==='none'){s.type='var';zal(24)}else if(s.type==='lnone'){s.type='lvar';FN.typev[s.off]='lvar'}else if(s.type!=='var'&&s.type!=='lvar')typeError(s)}
  function checkArr(s){if(s.type==='none'){s.type='array';zal(48)}else if(s.type==='lnone'){s.type='larray';FN.typev[s.off]='larray'}else if(s.type!=='array'&&s.type!=='larray')typeError(s)}
  function codeArray(s){if(isLocal(s))c2('la_pusha',s.off);else c2('a_pusha',{arr:s})}
  function codeAddress(s){if(isLocal(s))c2('l_pusha',s.off);else c2('pusha',{cell:s})}
  function fb(n){return FB[n]||(FB[n]={name:n,code:null,typev:[],nargs:0})}
  /* ---- expressions: each returns where its code starts ---- */
  function num(v){if(v!==0&&v!==1)zal(8);c2('pushd',v)}
  function pushs(s){zal(strSize(s));c2('pushs',{str:s})}
  function E(n){
    var st=off();
    switch(n.k){
    case 'num':num(n.v);break;
    case 'str':pushs(n.v);break;
    case 're':curLine=n.line||curLine;c2('match0',reNode(n.src,true));break;
    case 'grp':E(n.e);break;
    case 'var':
      if(isPF(n)){field(n);fieldA2I();break}
      var s=symOf(n);checkVar(s);if(isLocal(s))c2('l_pushi',s.off);else c2('pushi',{cell:s});break;
    case 'idx':{subs(n.subs);var as=symOf(n.arr);checkArr(as);if(isLocal(as))c2('lae_pushi',as.off);else c2('ae_pushi',{arr:as});break}
    case 'fld':field(n);fieldA2I();break;
    case 'asg':{var f=lval(n.lv);E(n.e);c1((f?'f_':'')+{'=':'assign','+=':'add_asg','-=':'sub_asg','*=':'mul_asg','/=':'div_asg','%=':'mod_asg','^=':'pow_asg'}[n.op]);break}
    case 'cond':{E(n.c);cjmp('jz');E(n.a);cjmp('jmp');var p7=E(n.b);pjmp(off());pjmp(p7);break}
    case 'or':case 'and':E(n.a);c1('test');cjmp(n.k==='or'?'ljnz':'ljz');E(n.b);c1('test');pjmp(off());break;
    case 'in':{subs(n.subs);var ia=symOf(n.arr);checkArr(ia);codeArray(ia);c1('a_test');break}
    case 'match':{
      E(n.e);var q=E(n.re);
      if(q===off()-2&&A[q].o==='match0')A[q].o='match1';
      else if(q===off()-2&&A[q].o==='pushs'){var rs=A[q+1].o.str,cz=zal(24);cut(q);c2('match1',reNode(rs,false));zfr(cz,24)}
      else c1('match2');
      if(n.neg)c1('not');
      break;
    }
    case 'cmp':E(n.a);E(n.b);c1({'==':'eq','!=':'neq','<':'lt','<=':'lte','>':'gt','>=':'gte'}[n.op]);break;
    case 'cat':E(n.a);E(n.b);c1('cat');break;
    case 'bin':E(n.a);E(n.b);c1({'+':'add','-':'sub','*':'mul','/':'div','%':'mod','^':'pow'}[n.op]);break;
    case 'not':E(n.e);c1('not');break;
    case 'neg':E(n.e);c1('uminus');break;
    case 'pos':E(n.e);c1('uplus');break;
    case 'pre':{var pf=lval(n.lv);c1((pf?'f_':'')+(n.op>0?'pre_inc':'pre_dec'));break}
    case 'post':{var qf=lval(n.lv);c1((qf?'f_':'')+(n.op>0?'post_inc':'post_dec'));break}
    case 'getline':
      if(n.mode==='simple'){if(n.lv)lval(n.lv);else c2('f_pusha',{fld:0});c2('pushint',0)}
      else if(n.mode==='file'){if(n.lv)lval(n.lv);else c2('f_pusha',{fld:0});E(n.src);c2('pushint',-5)}
      else{E(n.src);if(n.lv)lval(n.lv);else c2('f_pusha',{fld:0});c2('pushint',-4)}
      c2('builtin','getline');break;
    case 'call':if(n.line)curLine=n.line;call(n);break;
    case 'bi':if(n.line)curLine=n.line;builtin(n);break;
    case 'glist':n.L.forEach(E);break;
    case 'aref':{var ar=symOf(n.arr);codeArray(ar);break}
    case 'lenarg':E(n.v);break;
    default:throw new Error('mawk -W dump: '+n.k);
    }
    return st;
  }
  function subs(L){L.forEach(E);if(L.length>1)c2('a_cat',L.length)}
  function field(n){ /* the field itself, as an address (F_PUSHA, or FE_PUSHA after its index) */
    if(n.k==='var'){c2('f_pusha',{pf:n.name});return}
    if(n.e.k==='num'){var i=Math.trunc(n.e.v);c2('f_pusha',{fld:i});return}
    E(n.e);c1('fe_pusha');
  }
  function fieldA2I(){ /* field_A2I */
    var last=A[off()-1];
    if(last.o==='fe_pusha'){last.o='fe_pushi';return}
    var cp=last.o;
    if(cp.fld===0||cp.pf&&cp.pf!=='NF')A[off()-2].o='pushi';
    else if(cp.pf==='NF'){A[off()-2].o='nf_pushi';cut(off()-1)}
    else{A[off()-2].o='f_pushi';c1(cp.fld)}
  }
  function lval(n){ /* an lvalue or a field as an address: true for a field */
    if(n.k==='grp')return lval(n.e);
    if(n.k==='fld'||n.k==='var'&&isPF(n)){field(n);return true}
    if(n.k==='var'){var s=symOf(n);checkVar(s);codeAddress(s);return false}
    if(n.k==='idx'){subs(n.subs);var as=symOf(n.arr);checkArr(as);if(isLocal(as))c2('lae_pusha',as.off);else c2('ae_pusha',{arr:as});return false}
    E(n);return false;
  }
  function reArg(n){ /* re_arg */
    var p=E(n);
    if(p===off()-2){
      if(A[p].o==='match0'){var re=A[p+1].o;cut(p);c2('pushc',{re:re,z:zal(24)})}
      else if(A[p].o==='pushs'){var s=A[p+1].o.str,z=zal(24);A[p].o='pushc';A[p+1].o={re:reNode(s,false),z:z}}
    }
  }
  function builtin(n){
    var name=n.name,a=n.args;
    switch(name){
    case 'length':
      if(!a.length){c2('pushi',{fld:0});c2('builtin','length');return}
      if(a[0].k==='lenarg'&&!isPF(a[0].v)){
        var s=symOf(a[0].v);
        switch(s.type){
        case 'var':c2('pushi',{cell:s});c2('builtin','length');break;
        case 'array':c2('a_pusha',{arr:s});c2('builtin','alength');break;
        case 'lvar':c2('l_pushi',s.off);c2('builtin','length');break;
        case 'larray':c2('la_pusha',s.off);c2('builtin','alength');break;
        case 'none':c2('defer_alen',s);c2('builtin','length');break;
        case 'lnone':zal(16);c2('defer_len',{fb:FN,off:s.off});c2('builtin','length');break;
        }
        return;
      }
      E(a[0].k==='lenarg'?a[0].v:a[0]);c2('builtin','length');return;
    case 'split':{
      E(a[0]);var sa=symOf(a[1].arr);checkArr(sa);codeArray(sa);
      if(a.length<3)c2('pushi',FS_SHADOW);
      else{
        var p=E(a[2]);
        if(p===off()-2&&A[p].o==='match0'){var re=A[p+1].o;cut(p);c2('pushc',{re:re,z:zal(24)})}
        else if(p===off()-2&&A[p].o==='pushs'){
          var t=A[p+1].o.str,cz=zal(24),cell;
          if(t===' ')cell={space:true,z:cz};else if(t==='')cell={snull:true,z:cz};
          else{if(t.length===1&&'^$.*+?|[](){}'.indexOf(t)>=0)t='\\'+t;cell={re:reNode(t,false),z:cz}}
          A[p].o='pushc';A[p+1].o=cell;
        }
      }
      c2('builtin','split');return;
    }
    case 'match':E(a[0]);reArg(a[1]);c2('builtin','match');return;
    case 'sub':case 'gsub':{
      reArg(a[0]);var p5=E(a[1]),p6=off();lval(a[2]);
      if(p6-p5===2&&A[p5].o==='pushs'){var rs=A[p5+1].o.str;A[p5].o='pushc';A[p5+1].o={repl:rs,v:replV(rs),z:zal(24)}}
      c2('builtin',name);return;
    }
    }
    a.forEach(E);
    var lim=BI[name];if(lim[0]!==lim[1])c2('pushint',a.length);
    c2('builtin',name);
  }
  function replV(s){ /* REPL_compile: does the replacement have a & in it (C_REPLV), or is it one string (C_REPL) */
    var count=0,piece=false,amp=false;
    for(var i=0;i<s.length;){
      var c=s.charAt(i);
      if(c==='\\'&&s.charAt(i+1)==='\\'){var merge=false;for(var r=i+2;r<s.length;r++){if(s.charAt(r)==='&'){merge=true}else if(s.charAt(r)!=='\\')break}
        piece=true;i+=merge?2:2;continue}
      if(c==='\\'&&s.charAt(i+1)==='&'){piece=true;i+=2;continue}
      if(c==='&'){if(piece)count++;count++;amp=true;piece=false;i++;continue}
      piece=true;i++;
    }
    if(piece||count===0)count++;
    return amp||count!==1;
  }
  function call(n){
    var f=fb(n.name),L=[];
    n.args.forEach(function(a,i){
      var r={num:i};
      var bare=a.k==='aref'?a.arr:a.k==='var'&&!isPF(a)?a:null;
      if(bare){
        var s=symOf(bare),opi=off();r.op=opi;
        switch(s.type){
        case 'var':r.type='lvar';c2('pushi',{cell:s});break;
        case 'lvar':r.type='lvar';c2('l_pushi',s.off);break;
        case 'array':r.type='larray';c2('a_pusha',{arr:s});break;
        case 'larray':r.type='larray';c2('la_pusha',s.off);break;
        case 'none':r.type='none';r.sym=s;c2('pushi',DUMMY);break;
        case 'lnone':r.type='lnone';r.tv=FN.typev;r.toff=s.off;c2('l_pushi',s.off);break;
        }
        r.opS=A[opi];r.valS=A[opi+1];
      }else{E(a);r.type='lvar'}
      r.z=zal(48);r.line=n.line;L.unshift(r);
    });
    c2('call',f);c1(n.args.length);
    if(!f.code)RESOLVE.unshift({callee:f,args:L});
    else if(L.length){L=argCheck(f,L);if(L.length)RESOLVE.unshift({callee:f,args:L})}
  }
  var progress=0;
  function argCheck(callee,list){ /* call_arg_check */
    var exit=[];progress=0;
    list.forEach(function(q){
      if(q.type==='none'){
        if(q.sym.type==='var'){q.type='lvar';q.valS.o={cell:q.sym}}
        else if(q.sym.type==='array'){q.type='larray';q.opS.o='a_pusha';q.valS.o={arr:q.sym}}
        else if(callee.typev[q.num]==='lvar'){q.type='lvar';q.sym.type='var';q.valS.o={cell:q.sym}}
        else if(callee.typev[q.num]==='larray'){q.type='larray';q.sym.type='array';q.opS.o='a_pusha';q.valS.o={arr:q.sym}}
      }else if(q.type==='lnone'){
        if(q.tv[q.toff]==='lvar')q.type='lvar';
        else if(q.tv[q.toff]==='larray'){q.type='larray';q.opS.o='la_pusha'}
        else if(callee.typev[q.num]==='lvar'){q.type='lvar';q.tv[q.toff]='lvar'}
        else if(callee.typev[q.num]==='larray'){q.type='larray';q.tv[q.toff]='larray';q.opS.o='la_pusha'}
      }
      if(q.type==='none'||q.type==='lnone')exit.unshift(q);
      else{if(callee.typev[q.num]==='lnone')callee.typev[q.num]=q.type;
        else if(q.type!==callee.typev[q.num])cerror('type error in arg('+(q.num+1)+') in call to '+callee.name+' (actual '+TYPE_STR[q.type]+' vs '+TYPE_STR[callee.typev[q.num]]+')',q.line);
        zfr(q.z,48);progress=1}
    });
    return exit;
  }
  function resolveAll(){ /* resolve_fcalls */
    var old=RESOLVE.filter(function(p){return p.callee.code&&p.args.length&&p.args[0].num<p.callee.nargs}),nw=[],prog=0;
    for(;;){
      if(!old.length){old=nw;if(!old.length||!prog)return;nw=[];prog=0}
      var p=old.shift();p.args=argCheck(p.callee,p.args);
      if(p.args.length){prog|=progress;nw.unshift(p)}else prog=1;
    }
  }
  /* ---- statements: each returns where its code starts ---- */
  function S(n){
    var st=off();
    switch(n.k){
    case 'block':n.L.forEach(S);break;
    case 'expr':E(n.e);c1('pop');break;
    case 'print':case 'printf':
      n.args.forEach(E);c2('pushint',n.args.length);
      if(n.dest){E(n.dest.e);c2('pushint',n.dest.mode==='>'?-1:n.dest.mode==='>>'?-2:-3)}
      c2('print',n.k);break;
    case 'if':
      E(n.c);cjmp('jz');S(n.a);
      if(n.b){cjmp('jmp');var p4=S(n.b);pjmp(off());pjmp(p4)}else pjmp(off());
      break;
    case 'while':{
      var p1=E(n.c);BCS.push({t:0,z:zal(16)});
      if(off()-2===p1&&A[p1].o==='pushd'&&A[p1+1].o!==0)cut(p1);
      else{cpush(p1);cut(p1);c2('jmp',0)}
      var p2=S(n.s);
      if(p1!==p2){A[p1+1].o=off()-(p1+1);var saved=off();cpop();cjmp('jnz',p2);bcClear(off(),saved)}
      else{cjmp('jmp',p1);bcClear(off(),p2)}
      break;
    }
    case 'do':{BCS.push({t:0,z:zal(16)});var d2=S(n.s),d5=E(n.c);cjmp('jnz',d2);bcClear(off(),d5);break}
    case 'for':{
      if(n.init){E(n.init);c1('pop')}
      var f2=off();
      if(n.c){E(n.c);if(off()-2===f2&&A[f2].o==='pushd'&&A[f2+1].o!==0)cut(f2);else{cpush(f2);cut(f2);c2('jmp',0)}}
      if(n.step){var s1=E(n.step);BCS.push({t:0,z:zal(16)});c1('pop');cpush(s1);cut(s1)}
      else{BCS.push({t:0,z:zal(16)});cpush(null)}
      var f4=S(n.s),cont=off();cpop();
      if(f2!==f4){A[f4-1].o=off()-(f4-1);cpop();cjmp('jnz',f4)}else cjmp('jmp',f4);
      bcClear(off(),cont);
      break;
    }
    case 'forin':{
      BCS.push({t:0,z:zal(16)});
      var vs=symOf(n.v);checkVar(vs);codeAddress(vs);var as=symOf(n.arr);checkArr(as);codeArray(as);c2('set_al',0);
      var b2=S(n.s);A[b2-1].o=off()-(b2-1);bcClear(off()+2,off());cjmp('aloop',b2);c1('pop_al');
      break;
    }
    case 'break':case 'continue':bcIns(n.k==='break'?'B':'C',off()+1);c2('jmp',0);break;
    case 'next':c1('next');break;
    case 'nextfile':c1('nextfile');break;
    case 'exit':if(n.e){E(n.e);c1('exit')}else c1('exit0');break;
    case 'return':if(n.e){E(n.e);c1('ret')}else c1('ret0');break;
    case 'delete':{if(n.subs)subs(n.subs);var ds=symOf(n.arr);checkArr(ds);codeArray(ds);c1(n.subs?'a_del':'del_a');break}
    default:throw new Error('mawk -W dump: '+n.k);
    }
    return st;
  }
  /* ---- the program, item by item ---- */
  A=MAINC;
  prog.items.forEach(function(it){
    if(it.k==='begin'||it.k==='end'){
      if(it.k==='begin'){if(!BEGINC){BEGINC=[];mal(4096)}A=BEGINC}else{if(!ENDC){ENDC=[];mal(4096)}A=ENDC}
      scope=it.k;S(it.b);A=MAINC;scope='main';return;
    }
    if(it.k==='func'){
      var f=fb(it.f.name),ps=it.f.params;
      f.nargs=ps.length;f.typev=ps.map(function(){return 'lnone'});
      FSYMS=ps.map(function(nm,i){return {name:nm,type:'lnone',off:i}});
      for(var i=0;i<ps.length;i++){ /* improve_arglist */
        var got=null;
        for(var r=0;r<RESOLVE.length&&!got;r++){var q=RESOLVE[r];if(q.callee.name!==f.name)continue;
          q.args.forEach(function(c){if(c.num===i&&c.type!=='none'&&c.type!=='lnone')got=c.type})}
        if(got){FSYMS[i].type=got;break}
      }
      FN=f;scope='func';A=[];mal(4096);
      S(it.f.body);c1('ret0');
      f.code=A;FDUMP.unshift(f);
      A=MAINC;FN=null;FSYMS=null;scope='main';return;
    }
    var rl=it.r;
    if(!rl.pat){S(rl.act);return}
    if(!rl.pat2){
      E(rl.pat);cjmp('jz');
      if(rl.act)S(rl.act);else{c2('pushint',0);c2('print','print')}
      pjmp(off());return;
    }
    var r1=E(rl.pat);cpush(r1);cut(r1);c2('range',1);c1(0);c1(0);c1(0);cpop();c1('stop');A[r1+2].o=off()-(r1+1);
    E(rl.pat2);c1('stop');
    var r6=off();if(rl.act)S(rl.act);else{c2('pushint',0);c2('print','print')}
    A[r1+3].o=r6-(r1+1);A[r1+4].o=off()-(r1+1);
  });
  if(ERRS.length)throw new CErr(ERRS);
  /* set_code */
  var hasMain=ENDC||MAINC.length>1;
  if(hasMain)c1(NRflag?'ol_gl_nr':'ol_gl');
  if(ENDC)ENDC.push({o:'exit0'});
  if(BEGINC)BEGINC.push({o:hasMain?'jmain':'exit0'});
  if(!BEGINC&&!hasMain&&!ENDC)BEGINC=[{o:'exit0'}];
  resolveAll();
  if(ERRS.length)throw new CErr(ERRS);
  /* ---- da.c ---- */
  var OUT=[],DUMPED=[];
  function nm(v){
    if(v.fld===0)return '$0';
    if(v.shadow)return '@fs_shadow';
    if(v.pf)return v.pf;
    if(v.cell)return v.cell.type==='var'?v.cell.name:'unknown';
    if(v.arr)return v.arr.type==='array'?v.arr.name:'unknown';
    return 'unknown';
  }
  function hex(a){return '0x'+a.toString(16)}
  function da(C){
    var BN={};
    for(var i=0;i<C.length;){
      var s=C[i],o=p3(i)+' .\t',op=s.o,v=i+1<C.length?C[i+1].o:null;
      switch(op){
      case 'pushc':
        if(v.re){DUMPED.unshift(v.re);o+='pushc\t'+hex(v.re.addr)+'\t'+daStr(v.re.src,'/')}
        else if(v.space)o+='pushc\tspace split';else if(v.snull)o+='pushc\tnull split';
        else o+='pushc\t'+(v.v?'replv':'repl')+'\t'+daStr(v.repl,'"');
        i+=2;break;
      case 'pushd':o+='pushd\t'+cfmt('%.6g',[v]);i+=2;break;
      case 'pushs':o+='pushs\t'+daStr(v.str,'"');i+=2;break;
      case 'match0':case 'match1':DUMPED.unshift(v);o+=op+'\t'+hex(v.addr)+'\t'+daStr(v.src,'/');i+=2;break;
      case 'pusha':case 'pushi':case 'ae_pusha':case 'ae_pushi':case 'a_pusha':o+=op+'\t'+nm(v);i+=2;break;
      case 'l_pusha':case 'l_pushi':case 'lae_pushi':case 'lae_pusha':case 'la_pusha':case 'pushint':case 'a_cat':o+=op+'\t'+v;i+=2;break;
      case 'f_pusha':o+='f_pusha\t'+(v.pf?v.pf:'$'+v.fld);i+=2;break;
      case 'f_pushi':o+='f_pushi\t$'+C[i+2].o;i+=3;break;
      case 'defer_alen':
        o+='# patching '+TYPE_STR[v.type]+'\n    .\t';
        if(v.type==='var')o+='pushi\t'+v.name+'\t# defer_alen';
        else if(v.type==='array'){o+='a_pusha\t'+v.name+'\t# defer_alen';BN[i+3]='alength'}
        else o+='pushi\t@missing\t# defer_alen';
        i+=2;break;
      case 'defer_len':{
        var ty=v.fb.typev[v.off];
        o+='# patching '+TYPE_STR[ty]+'\n    .\t';
        if(ty==='lvar')o+='l_pushi\t@'+v.off+'\t# defer_len';
        else if(ty==='larray'){o+='la_pusha\t@'+v.off+'\t# defer_len';BN[i+3]='alength'}
        else o+='pushi\t@missing\t# defer_len';
        i+=2;break;
      }
      case 'builtin':o+=BN[i+1]||v;i+=2;break;
      case 'print':o+='print';i+=2;break;
      case 'jmp':case 'jnz':case 'jz':case 'ljz':case 'ljnz':case 'set_al':case 'aloop':o+=op+'\t'+p3(i+1+v);i+=2;break;
      case 'call':o+='call\t'+v.name+'\t'+C[i+2].o;i+=3;break;
      case 'range':o+='range\t'+p3(i+1+C[i+2].o)+' '+p3(i+1+C[i+3].o)+' '+p3(i+1+C[i+4].o);i+=5;break;
      default:o+=op;i++;
      }
      o.split('\n').forEach(function(l){OUT.push(l)});
    }
  }
  FDUMP.forEach(function(f){OUT.push('function '+f.name);da(f.code)});
  if(BEGINC){OUT.push('BEGIN');da(BEGINC)}
  if(ENDC){OUT.push('END');da(ENDC)}
  if(hasMain){OUT.push('MAIN');da(MAINC)}
  DUMPED.forEach(function(r){OUT.push('# regex '+hex(r.addr));reLines(r.m).forEach(function(l){OUT.push(l)})});
  return OUT;
}

/* the driver: runs the program in slices, so that the page goes on and ^C stops it, and does what it asks of the shell */
function awk(a,raw,w){
  function ST(n){P.queue(function(){P.status(n)})} /* after its messages, which set their own */
  var me=String(w[0]||'mawk').replace(/^.*\//,'');
  RAND.fixed=false;RAND.dump=false;
  var cl=cmdline(w.slice(1),me);
  if(typeof cl==='number'){ST(cl);return}
  if(!RAND.fixed){RAND.seed=initialSeed();srandom(seed32(RAND.seed))}
  var prog,toks;
  try{toks=lex(cl.src);prog=parse(toks);if(RAND.dump)prog.dump=mawkDump(prog,toks,cl.src)}
  catch(e){
    if(e instanceof DumpCrash){P.typeLine(e.msg,'err');ST(e.st);return}
    if(e instanceof CErr){
      var pre=cl.fname?cl.fname+': ':'';
      if(e.raw){var cc=e.raw[1].charCodeAt(0);P.typeLine(me+': '+e.raw[0]+': unexpected character '+(cc>32&&cc<127?"'"+e.raw[1]+"'":'0x'+cc.toString(16).padStart(2,'0')),'err')}
      e.msgs.forEach(function(m){(me+': '+pre+'line '+m[0]+': '+m[1]).split('\n').forEach(function(l){P.typeLine(l,'err')})}); /* a regular expression's message has the expression on a line of its own */
      ST(2);return;
    }
    throw e;
  }
  if(RAND.dump){P.say(prog.dump);ST(0);return} /* -W dump: the listing, and nothing is run */
  var r;
  try{
    r=compile(prog,me,cl.args);
    if(cl.fs!==null)r.FS(cl.fs);
    cl.assigns.forEach(function(v){r.assign(v[0],mkSN(strEsc(v[1])))});
  }catch(e){if(e instanceof RtErr){P.typeLine(me+': run time error: '+e.msg,'err');ST(2);return}throw e}
  var it=r.gen;
  function fatal(e){
    try{r.flush(false);r.files()}catch(x){} /* the whole lines written so far show; a line not finished shows after the message */
    if(e instanceof RtErr){e.msg.split('\n').forEach(function(l,k){P.typeLine(k?l:me+': run time error: '+l,'err')});P.typeLine(r.where(),'err');r.flush(true);ST(2);return}
    if(e instanceof RtFatal){P.typeLine(me+': '+e.msg,'err');r.flush(true);ST(2);return}
    if(e instanceof RangeError){P.typeLine('Segmentation fault','err');ST(139);return} /* the C stack runs out */
    console.error(e);P.typeLine(me+': '+String(e&&e.message||e),'err');ST(2);
  }
  function seg(get){ /* one slice: on until the program waits for something or 40 ms have gone */
    P.queue(function(){
      var res,val=get?get():undefined;
      try{
        var t0=Date.now(),n=0;
        for(;;){
          res=it.next(val);val=undefined;
          if(res.done){r.flush(true);ST(res.value);return}
          if(res.value.t==='tick'&&Date.now()-t0<40&&++n<256)continue; /* a slice: 40 ms, or so many steps where the clock stands still */
          break;
        }
      }catch(e){fatal(e);return}
      var q=res.value;
      if(q.t==='tick'){r.flush(false);P.queue(function(){return P.sleep(1)});seg();return}
      if(q.t==='line'){var got=null;P.queue(function(){return P.readLine().then(function(l){got=l})});seg(function(){return got});return}
      if(q.t==='sh'){ /* sh -c, its input from a file in /tmp and its output to one, both gone again after */
        var tag='/tmp/.mawk'+Math.floor(Math.random()*1e9),tin=null,tout=null,line='sh -c '+P.shQuote(fromB(q.cmd)),alive=false,out={status:0,out:''};
        if(q.input!==undefined){tin=tag+'i';var L=fromB(q.input).split('\n');if(L[L.length-1]==='')L.pop();else L.open=true;P.writeFile(tin,L,false);line+=' < '+tin}
        if(q.capture){tout=tag+'o';line+=' > '+tout}
        var back=P.keep(),st0=P.statusNow();
        P.exec(line);
        P.queue(function(){alive=true;out.status=P.statusNow()});
        P.queue(function(){
          back();ST(st0);
          if(tout){var n=P.find(tout);if(n){out.out=P.bytes(n);try{P.unlink(tout)}catch(e){}}}
          if(tin){try{P.unlink(tin)}catch(e){}}
          if(alive)seg(function(){return out});
        },true);
      }
    });
  }
  seg();
}
P.command({names:['mawk','awk','nawk'],run:awk});
})(window.Phosphor);
