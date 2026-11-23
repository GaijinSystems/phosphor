/* PHOSPHOR-9 terminal: machine "apple2-1984", an Applesoft-compatible BASIC: a new interpreter, written for
   this terminal to behave as Applesoft II does (its tokens, its LIST, its numbers and its messages), checked
   against an Apple IIe running DOS 3.3 in an emulator. No Microsoft or Apple code is in it.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   Numbers are kept as JavaScript numbers rounded to Applesoft's 32-bit mantissa after every operation,
   so that sums like .1 added ten times come out as they did. RND(-n) gives the real machine's first
   number for a seed; the sequence after it is this interpreter's own, from the same multiply and add. */
(function(P){
'use strict';
var KW=['END','FOR','NEXT','DATA','INPUT','DEL','DIM','READ','GR','TEXT','PR#','IN#','CALL','PLOT','HLIN','VLIN',
'HGR2','HGR','HCOLOR=','HPLOT','DRAW','XDRAW','HTAB','HOME','ROT=','SCALE=','SHLOAD','TRACE','NOTRACE','NORMAL',
'INVERSE','FLASH','COLOR=','POP','VTAB','HIMEM:','LOMEM:','ONERR','RESUME','RECALL','STORE','SPEED=','LET','GOTO',
'RUN','IF','RESTORE','&','GOSUB','RETURN','REM','STOP','ON','WAIT','LOAD','SAVE','DEF','POKE','PRINT','CONT','LIST',
'CLEAR','GET','NEW','TAB(','TO','FN','SPC(','THEN','AT','NOT','STEP','+','-','*','/','^','AND','OR','>','=','<',
'SGN','INT','ABS','USR','FRE','SCRN(','PDL','POS','SQR','RND','LOG','EXP','COS','SIN','TAN','ATN','PEEK','LEN',
'STR$','VAL','ASC','CHR$','LEFT$','RIGHT$','MID$'];
var T={};KW.forEach(function(k,i){T[k]=0x80+i});
var ERR={NF:[0,'NEXT WITHOUT FOR'],SN:[16,'SYNTAX'],RG:[22,'RETURN WITHOUT GOSUB'],OD:[42,'OUT OF DATA'],
  FC:[53,'ILLEGAL QUANTITY'],OV:[69,'OVERFLOW'],OM:[77,'OUT OF MEMORY'],US:[90,"UNDEF'D STATEMENT"],BS:[107,'BAD SUBSCRIPT'],
  DD:[120,"REDIM'D ARRAY"],DZ:[133,'DIVISION BY ZERO'],ID:[149,'ILLEGAL DIRECT'],TM:[163,'TYPE MISMATCH'],
  LS:[176,'STRING TOO LONG'],ST:[191,'FORMULA TOO COMPLEX'],CN:[214,"CAN'T CONTINUE"],UF:[224,"UNDEF'D FUNCTION"]};
function E(k){throw {basic:k}}
var MAXF=1.7014118346046923e38;

/* ---------- numbers ---------- */
function fr(x){ /* round to a 32-bit mantissa, as a stored Applesoft number is */
  if(x===0||x!==x)return 0;
  var a=Math.abs(x);
  if(a>=MAXF)E('OV');
  var e=Math.floor(Math.log2(a)),s=Math.pow(2,e-31),m=a/s;
  while(m>=4294967296){e++;s*=2;m=a/s}
  while(m<2147483648){e--;s/=2;m=a/s}
  if(e<-129)return 0;
  m=Math.floor(m+.5);
  var r=m*s;
  if(r>=MAXF)E('OV');
  return x<0?-r:r;
}
function fout(x){ /* Applesoft's way of printing a number: nine digits, no padding */
  if(x===0)return '0';
  var sg=x<0?'-':'';x=Math.abs(x);
  var t=x.toExponential(8).split('e'),d=t[0].replace('.',''),e=+t[1];
  d=d.replace(/0+$/,'');
  if(e>=9||e<-2){
    var ex=Math.abs(e);
    return sg+d.charAt(0)+(d.length>1?'.'+d.slice(1):'')+'E'+(e<0?'-':'+')+(ex<10?'0':'')+ex;
  }
  if(e<0)return sg+'.'+'0'.repeat(-e-1)+d;
  var ip=d.slice(0,e+1),fp=d.slice(e+1);
  while(ip.length<e+1)ip+='0';
  return sg+ip+(fp?'.'+fp:'');
}
/* RND: the 6502 BASIC's own steps on a five-byte float, kept as [exponent, 32-bit mantissa, extension] */
function mbf(x){
  if(x===0)return [0,0,0];
  var a=Math.abs(x),e=Math.floor(Math.log2(a))+1,m=a/Math.pow(2,e);
  while(m>=1){m/=2;e++}
  while(m<.5){m*=2;e--}
  return [e+128,Math.floor(m*4294967296+.5)>>>0,0];
}
function mval(f){return f[0]?(f[1]+f[2]/256)/4294967296*Math.pow(2,f[0]-128):0}
function norm(f){ /* shift the 40-bit mantissa left until its top bit is set */
  var v=f[1]*256+f[2],e=f[0];
  if(!v)return [0,0,0];
  while(v<549755813888){v*=2;e--}
  while(v>=1099511627776){v=Math.floor(v/2);e++}
  return [e,Math.floor(v/256),v%256];
}
function round4(f){ /* stored: rounded on the extension */
  if(!f[0])return [0,0,0];
  var m=f[1],e=f[0];
  if(f[2]>=128){m++;if(m>=4294967296){m=2147483648;e++}}
  return [e,m,0];
}
var C1=[0x98,0xB5447A00,0],C2=[0x68,0xA8B14600,0];
function fmul(a,b){ /* shift and add, the extension byte first, as the ROM does; bits past the extension are lost */
  if(!a[0]||!b[0])return [0,0,0];
  var acc=0,bytes=[a[2],a[1]&255,a[1]>>>8&255,a[1]>>>16&255,a[1]>>>24];
  for(var i=0;i<5;i++)for(var j=0;j<8;j++){
    if(bytes[i]>>j&1)acc+=b[1]*256;
    acc=Math.floor(acc/2);
  }
  return norm([a[0]+b[0]-128,Math.floor(acc/256),acc%256]);
}
function fadd(a,b){ /* both positive here: line them up, shifting the smaller one right through the extension */
  if(!a[0])return b;if(!b[0])return a;
  if(a[0]<b[0]){var t=a;a=b;b=t}
  var d=a[0]-b[0],bv=b[1]*256+b[2],av=a[1]*256+a[2];
  bv=d>=40?0:Math.floor(bv/Math.pow(2,d));
  return norm([a[0],Math.floor((av+bv)/256),(av+bv)%256]);
}
var seed=[0x80,0xCFC75258,0]; /* power-on seed; checked against the first RND(1) after a boot */
var lastR=null;
function rnd(x){
  var f;
  if(x===0&&lastR!==null)return lastR;
  if(x===0)f=seed;
  else if(x<0){f=mbf(x);f[2]=0}
  else f=fadd(fmul(seed,C1),C2);
  var m=f[1],b1=m>>>24,b2=m>>>16&255,b3=m>>>8&255,b4=m&255;
  var r=norm([0x80,(b4*16777216+b3*65536+b2*256+b1)>>>0,f[0]]);
  seed=round4(r);
  return lastR=fr(mval(seed));
}

/* ---------- the tokenizer, as Applesoft's line parser does it ---------- */
function parse(s){ /* s: the typed text after any line number; returns an array of bytes */
  var o=[],i=0,data=false,n=s.length;
  while(i<n){
    var c=s.charAt(i),cc=s.charCodeAt(i);
    if(c==='"'){o.push(34);i++;while(i<n&&s.charAt(i)!=='"'){o.push(s.charCodeAt(i)&255);i++}if(i<n){o.push(34);i++}continue}
    if(data){o.push(cc&255);if(c===':')data=false;i++;continue}
    if(c===' '){i++;continue}
    if(c==='?'){o.push(T.PRINT);i++;continue}
    if(c>='0'&&c<=';'){o.push(cc);i++;continue}
    var hit=-1,end=i;
    for(var k=0;k<KW.length&&hit<0;k++){
      var w=KW[k],j=i,m=0;
      while(m<w.length){
        while(j<n&&s.charAt(j)===' ')j++;
        if(j>=n||s.charAt(j)!==w.charAt(m))break;
        j++;m++;
      }
      if(m<w.length)continue;
      if(k+0x80===T.AT&&(s.charAt(j)==='N'||s.charAt(j)==='O'))continue; /* ATN, and A TO */
      hit=k+0x80;end=j;
    }
    if(hit<0){o.push(cc&255);i++;continue}
    o.push(hit);i=end;
    if(hit===T.DATA)data=true;
    if(hit===T.REM){for(;i<n;i++)o.push(s.charCodeAt(i)&255);}
  }
  return o;
}
function lineBytes(L){return 5+L.t.length}

P.applesoft=function(M){ /* M: the machine around it (screen, keyboard, memory, DOS) */
var prog=[],byNum={},vars={},arrays={},fns={},stack=[],data=null,dataLine=0,dataPos=0;
var cur=null,line=-1,pos=0,running=false,cont=null,trace=false,onerr=null,errLine=0,errCode=0,errAt=null;
var want=null,listing=null,speed=255,spent=0;
function reindex(){byNum={};prog.forEach(function(L,i){byNum[L.n]=i})}
function find(n){if(byNum[n]===undefined)E('US');return byNum[n]}
function progSize(){return prog.reduce(function(a,L){return a+lineBytes(L)},2)}
function varSize(){
  var n=Object.keys(vars).length*7,s=0;
  Object.keys(arrays).forEach(function(k){var A=arrays[k];n+=5+2*A.dims.length+A.v.length*(/\$$/.test(k)?3:/%$/.test(k)?2:5)});
  Object.keys(vars).forEach(function(k){if(/\$$/.test(k))s+=vars[k].length});
  return n+s;
}

/* ---------- reading the line ---------- */
function at(){while(cur&&pos<cur.length&&cur[pos]===32)pos++;return cur&&pos<cur.length?cur[pos]:0}
function next(){pos++;return at()}
function eat(t){if(at()!==t)E('SN');next()}
function endStmt(){var c=at();return c===0||c===58}
function isDigit(c){return c>=48&&c<=57}
function isAlpha(c){return c>=65&&c<=90}
function number(){ /* FIN: digits, a point, an exponent; blanks were taken out */
  var s='',c=at();
  while(isDigit(c)||c===46){s+=String.fromCharCode(c);c=next()}
  if(c===69){
    var e='E';c=next();
    if(c===T['-']||c===45){e+='-';c=next()}else if(c===T['+']||c===43)c=next();
    var dg='';while(isDigit(c)){dg+=String.fromCharCode(c);c=next()}
    if(dg)s+=e+dg;
  }
  if(s==='.')return 0;
  return fr(parseFloat(s.charAt(0)==='.'?'0'+s:s));
}
function lineNum(){ /* LINGET: digits only, up to 63999 */
  var c=at(),v=0,any=false;
  while(isDigit(c)){v=v*10+c-48;any=true;if(v>63999)E('SN');c=next()}
  return any?v:0;
}
function name(){ /* PTRGET: two letters count, the rest are skipped; $ or %; ( makes it an array */
  var c=at();
  if(!isAlpha(c))E('SN');
  var n=String.fromCharCode(c);c=next();
  if(isAlpha(c)||isDigit(c)){n+=String.fromCharCode(c);c=next()}
  while(isAlpha(c)||isDigit(c))c=next();
  if(c===36||c===37){n+=String.fromCharCode(c);c=next()}
  return n;
}
function isStr(n){return n.charAt(n.length-1)==='$'}
function isInt(n){return n.charAt(n.length-1)==='%'}
function toInt(v){v=Math.floor(v);if(v<-32767||v>32767)E('FC');return v}
function ref(forDim){ /* a variable or an array element: {get,set,name} */
  var n=name();
  if(at()===40){
    next();
    var ix=[];
    do{ix.push(toInt(num()))}while(at()===44&&next()!==null);
    eat(41);
    var A=arrays[n];
    if(!A){
      var d=ix.map(function(){return 10});
      A=arrays[n]=mkArray(n,d);
    }
    if(A.dims.length!==ix.length)E('BS');
    var off=0;
    for(var i=0;i<ix.length;i++){if(ix[i]<0||ix[i]>A.dims[i])E('BS');off=off*(A.dims[i]+1)+ix[i]}
    return {name:n,get:function(){return A.v[off]},set:function(v){A.v[off]=v}};
  }
  return {name:n,get:function(){return has(vars,n)?vars[n]:isStr(n)?'':0},set:function(v){vars[n]=v}};
}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function mkArray(n,d){
  var size=d.reduce(function(a,x){return a*(x+1)},1);
  if(38400-2049-progSize()-varSize()-(5+2*d.length+size*(isStr(n)?3:isInt(n)?2:5))<0)E('OM'); /* as FRE counts it */
  var v=new Array(size).fill(isStr(n)?'':0);
  return {dims:d,v:v};
}
function assign(r,v){
  if(isStr(r.name)){if(typeof v!=='string')E('TM');r.set(v);return}
  if(typeof v==='string')E('TM');
  r.set(isInt(r.name)?toInt(v):v);
}

/* ---------- expressions ---------- */
function num(){var v=expr();if(typeof v==='string')E('TM');return v}
function str(){var v=expr();if(typeof v!=='string')E('TM');return v}
var depth=0;
function expr(){ /* OR, AND, NOT, relations, + -, * /, ^, then the signs and the values */
  depth++;
  try{if(depth>36)E('ST');return orx()}finally{depth--}
}
function orx(){var a=andx();while(at()===T.OR){next();var b=andx();a=(truth(a)||truth(b))?1:0}return a}
function andx(){var a=rel();while(at()===T.AND){next();var b=rel();a=(truth(a)&&truth(b))?1:0}return a}
function truth(v){if(typeof v==='string')E('TM');return v!==0}
function rel(){
  var a=add();
  for(;;){
    var c=at(),op=0;
    while(c===T['>']||c===T['=']||c===T['<']){op|=c===T['>']?1:c===T['=']?2:4;c=next()}
    if(!op)return a;
    var b=add();
    if(typeof a!==typeof b)E('TM');
    var cmp=a<b?4:a>b?1:2;
    a=(op&cmp)?1:0;
  }
}
function add(){
  var a=mul();
  for(;;){
    var c=at();
    if(c===T['+']){next();var b=mul();if(typeof a!==typeof b)E('TM');a=typeof a==='string'?cat(a,b):fr(a+b)}
    else if(c===T['-']){next();var d=mul();if(typeof a==='string'||typeof d==='string')E('TM');a=fr(a-d)}
    else return a;
  }
}
function cat(a,b){if(a.length+b.length>255)E('LS');return a+b}
function mul(){
  var a=pow();
  for(;;){
    var c=at();
    if(c===T['*']){next();a=fr(n2(a)*n2(pow()))}
    else if(c===T['/']){next();var b=n2(pow());n2(a);if(b===0)E('DZ');a=fr(a/b)}
    else return a;
  }
}
function n2(v){if(typeof v==='string')E('TM');return v}
function pow(){
  var a=unary();
  while(at()===T['^']){next();a=power(n2(a),n2(unary()))}
  return a;
}
function power(a,b){
  if(b===0)return 1;
  if(a===0){if(b<0)E('DZ');return 0}
  if(a<0&&b!==Math.floor(b))E('FC');
  return fr(Math.pow(a,b));
}
function unary(){
  var c=at();
  if(c===T['-']){next();return fr(-n2(unary()))}
  if(c===T['+']){next();return unary()}
  if(c===T.NOT){next();return truth(unary())?0:1}
  return prim();
}
function arg1(){eat(40);var v=expr();eat(41);return v}
function prim(){
  var c=at();
  if(isDigit(c)||c===46)return number();
  if(c===34){ /* a string, to the closing quote or the end of the line */
    var s='';pos++;
    while(pos<cur.length&&cur[pos]!==34){s+=String.fromCharCode(cur[pos]);pos++}
    if(pos<cur.length)pos++;
    return s;
  }
  if(c===40){next();var v=expr();eat(41);return v}
  if(isAlpha(c))return ref().get();
  if(c===T.FN){
    next();var n=name();
    var f=fns[n];
    if(!f)E('UF');
    return callFn(f,num());
  }
  if(c===T['SCRN(']){next();var gx=byte(num());eat(44);var gy=byte(num());eat(41);if(gx>39||gy>47)E('FC');return M.scrn(gx,gy)} /* the colour of a block of the low-resolution picture */
  if(c>=T.SGN&&c<=T['MID$']){next();return func(c)}
  E('SN');
}
function callFn(f,x){
  var keep=has(vars,f.arg)?vars[f.arg]:undefined,sc=cur,sp=pos;
  vars[f.arg]=x;
  cur=f.toks;pos=f.at;
  try{return n2(expr())}
  finally{cur=sc;pos=sp;if(keep===undefined)delete vars[f.arg];else vars[f.arg]=keep}
}
function func(t){
  var v,s,n,m;
  switch(t){
  case T.SGN:v=n2(arg1());return v>0?1:v<0?-1:0;
  case T.INT:return fr(Math.floor(n2(arg1())));
  case T.ABS:return Math.abs(n2(arg1()));
  case T.USR:n2(arg1());return 0;
  case T.FRE:arg1();n=38400-2049-progSize()-varSize();return n>32767?n-65536:n;
  case T.PDL:v=n2(arg1());if(v<0||v>3)E('FC');return 0;
  case T.POS:arg1();return M.ch();
  case T.SQR:v=n2(arg1());if(v<0)E('FC');return fr(Math.sqrt(v));
  case T.RND:return rnd(n2(arg1()));
  case T.LOG:v=n2(arg1());if(v<=0)E('FC');return fr(Math.log(v));
  case T.EXP:v=n2(arg1());if(v>88.0296919)E('OV');return fr(Math.exp(v));
  case T.COS:return fr(Math.cos(n2(arg1())));
  case T.SIN:return fr(Math.sin(n2(arg1())));
  case T.TAN:v=n2(arg1());if(Math.cos(v)===0)E('OV');return fr(Math.tan(v));
  case T.ATN:return fr(Math.atan(n2(arg1())));
  case T.PEEK:return M.peek(addr(n2(arg1())));
  case T.LEN:return sx(arg1()).length;
  case T['STR$']:return fout(n2(arg1()));
  case T.VAL:return val(sx(arg1()));
  case T.ASC:s=sx(arg1());if(!s.length)E('FC');return s.charCodeAt(0);
  case T['CHR$']:v=byte(n2(arg1()));return String.fromCharCode(v);
  case T['LEFT$']:case T['RIGHT$']:
    eat(40);s=sx(expr());eat(44);n=byte(num());eat(41);
    if(n===0)E('FC');
    return t===T['LEFT$']?s.slice(0,n):s.slice(Math.max(0,s.length-n));
  case T['MID$']:
    eat(40);s=sx(expr());eat(44);n=byte(num());m=255;
    if(at()===44){next();m=byte(num())}
    eat(41);
    if(n===0)E('FC');
    return s.substr(n-1,m);
  }
  E('SN');
}
function sx(v){if(typeof v!=='string')E('TM');return v}
function byte(v){v=Math.floor(v);if(v<0||v>255)E('FC');return v}
function addr(v){v=Math.floor(v);if(v<-65535||v>65535)E('FC');return v<0?v+65536:v}
function val(s){ /* VAL and INPUT: blanks do not count, and the number ends where the digits do */
  var t=s.replace(/ /g,''),m=t.match(/^[+-]?(\d*\.?\d*)(E[+-]?\d*)?/);
  if(!m||!m[1]||m[1]==='.')return 0;
  var x=m[0];if(/E[+-]?$/.test(x))x=x.replace(/E[+-]?$/,'');
  return fr(parseFloat(x.replace(/^([+-]?)\./,'$10.'))||0);
}

/* ---------- output ---------- */
function out(s){for(var i=0;i<s.length;i++)M.out(s.charCodeAt(i));spent+=s.length}
function cr(){M.out(13);spent++}

/* ---------- statements ---------- */
var S={};
S[T.END]=function(){stop(false)};
S[T.STOP]=function(){stop(true)};
function stop(brk){
  if(running)cont={line:line,pos:pos,cur:cur};
  if(brk){cr();out('BREAK');if(running)out(' IN '+prog[line].n)}
  finish();
}
function finish(){running=false;cur=null;throw {done:true}}
S[T.FOR]=function(){
  var r=ref();if(isStr(r.name)||isInt(r.name)||/\(/.test(r.name))E('SN');
  eat(T['=']);var from=num();assign(r,from);eat(T.TO);var to=num(),step=1;
  if(at()===T.STEP){next();step=num()}
  for(var i=stack.length-1;i>=0;i--){if(stack[i].g)break;if(stack[i].v===r.name){stack.length=i;break}}
  push({v:r.name,to:to,step:step,line:line,pos:pos,cur:cur,size:18});
};
function push(x){
  var used=stack.reduce(function(a,y){return a+y.size},0);
  if(used+x.size>230)E('OM');
  stack.push(x);
}
S[T.NEXT]=function(){
  for(;;){
    var n=null;
    if(isAlpha(at()))n=name();
    var i=stack.length-1;
    for(;i>=0;i--){if(stack[i].g){i=-1;break}if(!n||stack[i].v===n)break}
    if(i<0)E('NF');
    var F=stack[i];stack.length=i+1;
    var v=fr(vars[F.v]+F.step);vars[F.v]=v;
    if(F.step>=0?v<=F.to:v>=F.to){line=F.line;pos=F.pos;cur=F.cur;jumped=true;return}
    stack.length=i;
    if(at()!==44)return;
    next();
  }
};
S[T.REM]=function(){pos=cur.length};
S[T.DATA]=function(){skipStmt()};
function skipStmt(){var q=false;while(pos<cur.length){var c=cur[pos];if(c===34)q=!q;else if(c===58&&!q)return;pos++}}
S[T.LET]=function(){let_()};
function let_(){var r=ref();eat(T['=']);assign(r,expr())}
S[T.GOTO]=function(){go(lineNum())};
function go(n){var i=find(n);if(!running){running=true;stack=[];cont=null}line=i;cur=prog[i].t;pos=0;jumped=true}
S[T.GOSUB]=function(){gosub(lineNum())};
function gosub(n){push({g:true,line:line,pos:pos,cur:cur,size:5});go(n)}
S[T.RETURN]=function(){
  for(var i=stack.length-1;i>=0;i--)if(stack[i].g){var G=stack[i];stack.length=i;line=G.line;pos=G.pos;cur=G.cur;skipStmt();jumped=true;return}
  E('RG');
};
S[T.POP]=function(){
  for(var i=stack.length-1;i>=0;i--)if(stack[i].g){stack.length=i;return}
  E('RG');
};
S[T.IF]=function(){
  var v=expr(),t=typeof v==='string'?v.length>0:v!==0;
  if(at()===T.THEN)next();else if(at()!==T.GOTO)E('SN');
  if(!t){pos=cur.length;return}
  if(isDigit(at()))go(lineNum());
  else if(at()===T.GOTO){next();go(lineNum())}
  else return stmt();
};
S[T.ON]=function(){
  var v=byte(num()),t=at();
  if(t!==T.GOTO&&t!==T.GOSUB)E('SN');
  next();
  var k=1,n=-1;
  for(;;){var x=lineNum();if(k===v)n=x;if(at()!==44)break;next();k++}
  if(n<0)return;
  if(t===T.GOSUB)gosub(n);else go(n);
};
S[T.RESTORE]=function(){data=null};
S[T.READ]=function(){
  do{
    var r=ref(),v=readData();
    if(isStr(r.name))assign(r,v);
    else{if(badNum(v)){errLineOverride=dataLineNum;E('SN')}assign(r,val(v))}
  }while(at()===44&&next()!==null);
};
var errLineOverride=null,dataLineNum=0;
function readData(){ /* the next item from the DATA statements, in program order */
  if(!data)data={i:0,p:0,inData:false};
  for(;;){
    if(data.i>=prog.length)E('OD');
    var t=prog[data.i].t;
    if(data.inData){
      var p=data.p;
      while(p<t.length&&t[p]===32)p++;
      var s='';
      if(t[p]===34){p++;while(p<t.length&&t[p]!==34){s+=String.fromCharCode(t[p]);p++}if(p<t.length)p++;while(p<t.length&&t[p]!==44&&t[p]!==58)p++}
      else{while(p<t.length&&t[p]!==44&&t[p]!==58){s+=String.fromCharCode(t[p]);p++}}
      dataLineNum=prog[data.i].n;
      if(t[p]===44){data.p=p+1}else{data.inData=false;data.p=p}
      return s;
    }
    var q=false,p2=data.p;
    for(;p2<t.length;p2++){
      if(t[p2]===34)q=!q;
      else if(!q&&t[p2]===T.DATA){break}
      else if(!q&&t[p2]===T.REM){p2=t.length;break}
    }
    if(p2<t.length){data.inData=true;data.p=p2+1;continue}
    data.i++;data.p=0;
  }
}
S[T.DIM]=function(){
  do{
    var n=name();eat(40);var d=[];
    do{d.push(toInt(num()))}while(at()===44&&next()!==null);
    eat(41);
    if(arrays[n])E('DD');
    d.forEach(function(x){if(x<0)E('FC')});
    arrays[n]=mkArray(n,d);
  }while(at()===44&&next()!==null);
};
S[T.DEF]=function(){
  if(!running)E('ID');
  eat(T.FN);var n=name();eat(40);var a=name();eat(41);eat(T['=']);
  fns[n]={arg:a,toks:cur,at:pos};
  skipStmt();
};
S[T.PRINT]=function(){
  var nl=true;
  for(;;){
    var c=at();
    if(c===0||c===58)break;
    nl=true;
    if(c===59){next();nl=false;continue}
    if(c===44){next();nl=false;var h=M.ch();if(h>=24)cr();else M.tab((h+16)&0xF0);continue}
    if(c===T['TAB(']){next();var n=byte(num());eat(41);nl=false;tabTo(n);continue}
    if(c===T['SPC(']){next();var m=byte(num());eat(41);nl=false;out(' '.repeat(m));continue}
    var v=expr();
    out(typeof v==='string'?v:fout(v));
    nl=true;
    if(at()===59||at()===44)continue;
  }
  if(nl)cr();
};
function tabTo(n){var h=M.ch();if(n-1>h)out(' '.repeat(n-1-h))}
S[T.HOME]=function(){M.home()};
S[T.HTAB]=function(){var n=byte(num());if(n<1)E('FC');M.htab(n)};
S[T.VTAB]=function(){var n=byte(num());if(n<1||n>24)E('FC');M.vtab(n)};
S[T.INVERSE]=function(){M.mode(63)};S[T.NORMAL]=function(){M.mode(255)};S[T.FLASH]=function(){M.mode(127)};
S[T.TEXT]=function(){M.text()};
/* the low-resolution picture: 40 blocks across and 40 down, with four lines of text under it (48 down counting the
   blocks those four lines' bytes make: PLOT and the lines may reach them, as on the real machine); GR clears it and
   sets the colour to black. HLIN and VLIN draw from either end. Out of range: ILLEGAL QUANTITY */
S[T.GR]=function(){M.lores()};
S[T.HGR]=S[T.HGR2]=function(){M.graphics(true)};
S[T['COLOR=']]=function(){M.color(byte(num()))};
S[T['HCOLOR=']]=S[T['ROT=']]=S[T['SCALE=']]=function(){byte(num())};
S[T.PLOT]=function(){var x=byte(num());eat(44);var y=byte(num());if(x>39||y>47)E('FC');M.plot(x,y)};
S[T.HLIN]=function(){var a=byte(num());eat(44);var b=byte(num());eat(T.AT);var y=byte(num());if(a>39||b>39||y>47)E('FC');M.hlin(Math.min(a,b),Math.max(a,b),y)};
S[T.VLIN]=function(){var a=byte(num());eat(44);var b=byte(num());eat(T.AT);var x=byte(num());if(a>47||b>47||x>39)E('FC');M.vlin(Math.min(a,b),Math.max(a,b),x)};
S[T.HPLOT]=function(){
  if(at()!==T.TO){num();eat(44);num()}
  while(at()===T.TO){next();num();eat(44);num()}
};
S[T.DRAW]=S[T.XDRAW]=function(){num();if(at()===T.AT){next();num();eat(44);num()}};
S[T.SHLOAD]=S[T.RECALL]=S[T.STORE]=function(){skipStmt();M.tape()};
S[T.TRACE]=function(){trace=true};S[T.NOTRACE]=function(){trace=false};
S[T['SPEED=']]=function(){speed=byte(num())};
S[T['HIMEM:']]=S[T['LOMEM:']]=function(){num()};
S[T.POKE]=function(){var a=addr(num());eat(44);M.poke(a,byte(num()))};
S[T.CALL]=function(){var a=addr(num());return M.call(a)};
S[T.WAIT]=function(){
  var a=addr(num());eat(44);var m=byte(num()),x=0;
  if(at()===44){next();x=byte(num())}
  return {wait:'mem',a:a,m:m,x:x};
};
S[T['PR#']]=function(){var n=byte(num());if(n>7)E('FC');return M.slot('pr',n)};
S[T['IN#']]=function(){var n=byte(num());if(n>7)E('FC');return M.slot('in',n)};
S[T.ONERR]=function(){eat(T.GOTO);onerr=lineNum();skipStmt()};
S[T.RESUME]=function(){
  if(!errAt)E('SN'); /* nothing to go back to */
  line=errAt.line;cur=errAt.cur;pos=errAt.pos;errAt=null;jumped=true;
};
S[T.CLEAR]=function(){clear()};
function clear(){vars={};arrays={};fns={};stack=[];data=null;onerr=null;cont=null}
S[T.NEW]=function(){prog=[];reindex();clear();finish()};
S[T.CONT]=function(){
  if(running)return;
  if(!cont)E('CN');
  running=true;line=cont.line;cur=cont.cur;pos=cont.pos;cont=null;jumped=true;
};
S[T.RUN]=function(){
  if(isDigit(at())){var n=lineNum();clear();restart(find(n));return}
  if(!endStmt())E('SN');
  clear();restart(0);
};
function restart(i){
  running=true;stack=[];
  if(i>=prog.length){finish()}
  line=i;cur=prog[i].t;pos=0;jumped=true;
}
S[T.LIST]=function(){
  var a=0,b=63999;
  if(isDigit(at())){a=lineNum();b=a}
  if(at()===T['-']||at()===44){next();b=isDigit(at())?lineNum():63999}
  listing={i:0,a:a,b:b};cr();
  skipStmt();
};
S[T.DEL]=function(){
  var a=lineNum();if(at()!==44)E('SN');next();var b=lineNum();
  if(b<a)return;
  prog=prog.filter(function(L){return L.n<a||L.n>b});reindex();
  if(running)finish();
};
S[T.GET]=function(){
  if(!running)E('ID');
  var r=ref();
  return {wait:'key',then:function(k){
    var s=String.fromCharCode(k);
    if(isStr(r.name))assign(r,s);
    else{if(!/[0-9]/.test(s)&&s!==' ')E('SN');assign(r,val(s))}
  }};
};
S[T.INPUT]=function(){
  var prompt='?';
  if(at()===34){prompt=prim();eat(59)}
  if(!running){out(prompt);E('ID')}
  return inputFrom(prompt,pos);
};
function inputFrom(prompt,save){
  return {wait:'line',prompt:prompt,then:function(text){return takeInput(text,save,prompt)}};
}
function takeInput(text,save,prompt){ /* the line typed for an INPUT: as many values as it has, then ?? for the rest */
  pos=save;
  var items=splitInput(text),k=0;
  return fill();
  function fill(){
    for(;;){
      var p0=pos,r=ref();
      if(k>=items.length)return {wait:'line',prompt:'??',then:function(t){items=splitInput(t);k=0;pos=p0;return fill()}};
      var v=items[k++];
      if(!isStr(r.name)){
        if(badNum(v)){out('?REENTER');cr();pos=save;return inputFrom(prompt,save)}
        assign(r,val(v));
      }else assign(r,v);
      if(at()!==44)break;
      next();
    }
    if(k<items.length||items.extra){out('?EXTRA IGNORED');cr()}
    return null;
  }
}
function badNum(v){var x=v.replace(/ /g,'');return x!==''&&!/^[+-]?(\d+\.?\d*|\.\d+)(E[+-]?\d+)?$/.test(x)}
function splitInput(t){ /* items split at commas; quotes keep commas; leading blanks go */
  var o=[],i=0;
  for(;;){
    while(t.charAt(i)===' ')i++;
    var s='';
    if(t.charAt(i)==='"'){i++;while(i<t.length&&t.charAt(i)!=='"')s+=t.charAt(i++);if(i<t.length)i++;while(i<t.length&&t.charAt(i)!==',')i++}
    else while(i<t.length&&t.charAt(i)!==','&&t.charAt(i)!==':')s+=t.charAt(i++);
    o.push(s);
    if(t.charAt(i)===','){i++;continue}
    if(t.charAt(i)===':')o.extra=true;
    break;
  }
  return o;
}
S[T['&']]=function(){var p0=pos,r=M.amper(rest());if(r===false){pos=p0;return}return r};
S[T.LOAD]=S[T.SAVE]=function(){return M.tape()};
function rest(){ /* the rest of the statement, as text, for &: tokens spelled out */
  var s='',q=false;
  while(pos<cur.length){
    var c=cur[pos];
    if(c===58&&!q)break;
    if(c===34)q=!q;
    s+=c>=0x80?KW[c-0x80]:String.fromCharCode(c);
    pos++;
  }
  return s;
}

function stmt(){
  var c=at();
  if(c===0)return;
  if(c>=0x80){
    var f=S[c];
    if(!f)E('SN');
    next();
    return f();
  }
  if(isAlpha(c)){let_();return}
  E('SN');
}

/* ---------- LIST ---------- */
function listLine(L){ /* the way LIST prints it: tokens with a blank on each side, wrapped at column 33 */
  out(String(L.n));out(' ');
  var t=L.t;
  for(var i=0;i<t.length;i++){
    if(M.ch()>=33){cr();M.tab(5)}
    var c=t[i];
    if(c>=0x80)out(' '+KW[c-0x80]+' ');
    else M.out(c),spent++;
  }
  cr();
}

/* ---------- the loop ---------- */
function error(k){ /* the message, or ONERR's line */
  var e=ERR[k];
  var where=running?(errLineOverride!==null?errLineOverride:prog[line].n):null;
  errLineOverride=null;
  if(running&&onerr!==null){
    errCode=e[0];errLine=where;errAt={line:line,cur:cur,pos:stmtStart};
    var i=byNum[onerr];
    if(i!==undefined){line=i;cur=prog[i].t;pos=0;return true}
  }
  cr();M.bell();out('?'+e[1]+' ERROR');
  if(where!==null){out(' IN '+where);cont=null}
  running=false;cur=null;
  return false;
}
var stmtStart=0,jumped=false;
function trap(code,where){ /* ONERR GOTO: the error goes to the program's own line */
  if(!running||onerr===null||byNum[onerr]===undefined)return false;
  errCode=code;errLine=where;errAt={line:line,cur:cur,pos:stmtStart};
  var i=byNum[onerr];line=i;cur=prog[i].t;pos=0;
  return true;
}
function caught(x){ /* true: carry on running */
  if(x&&x.done)return false;
  if(x&&x.basic)return error(x.basic);
  if(x&&x.dos!==undefined){
    var where=running?prog[line].n:null;
    if(trap(x.dos,where))return true;
    M.dosMessage(x.dos,running);
    if(running)brk();
    running=false;cur=null;
    return false;
  }
  throw x;
}
function step(budget){ /* run until the budget is spent, input is wanted, or it is over: 'more', 'wait', 'done' */
  spent=0;
  var stmts=0; /* a loop that prints nothing still gives the page its turn */
  for(;;){
    if(want)return 'wait';
    try{
      if(M.pending()){var dw=M.runDos();if(dw&&dw.wait){want=dw;return 'wait'}continue}
      if(listing){
        while(listing.i<prog.length&&prog[listing.i].n<listing.a)listing.i++;
        if(listing.i>=prog.length||prog[listing.i].n>listing.b){listing=null;continue}
        if(M.broken()){listing=null;brk();return 'done'}
        listLine(prog[listing.i++]);
        if(spent>=budget)return 'more';
        continue;
      }
      if(!cur)return 'done';
      if(spent>=budget||(speed<255&&spent>0)||stmts>=3000)return 'more';
      var c=at();
      if(c===58){next();continue}
      if(c===0){
        if(!running){cur=null;return 'done'}
        line++;
        if(line>=prog.length){running=false;cur=null;cont=null;return 'done'}
        cur=prog[line].t;pos=0;
        continue;
      }
      var b=running&&M.broken();
      if(b){
        stmtStart=pos;
        if(b!=='hard'&&trap(255,prog[line].n))continue;
        brk();return 'done';
      }
      stmtStart=pos;
      if(trace&&running)out('#'+prog[line].n+' ');
      jumped=false;stmts++;
      var r=stmt();
      if(r&&r.wait){want=r;return 'wait'}
      if(cur&&!jumped&&!endStmt())E('SN');
    }catch(x){
      if(caught(x))continue;
      return 'done';
    }
  }
}
function brk(){
  want=null;listing=null;
  cr();out('BREAK');
  if(running){out(' IN '+prog[line].n);cont={line:line,pos:stmtStart,cur:cur}}
  running=false;cur=null;
}
function answer(v){ /* what an INPUT, GET or WAIT was waiting for */
  var w=want;want=null;jumped=false;
  try{
    var r=w.then?w.then(v):null;
    if(r&&r.wait)want=r;
    else if(cur&&!jumped&&!endStmt())E('SN');
  }catch(x){
    if(!caught(x)){want=null}
  }
}
function enter(text){ /* a line typed at the ] prompt: a program line, or something to do now */
  var i=0;while(text.charAt(i)===' ')i++;
  if(/[0-9]/.test(text.charAt(i))){
    var n=0,j=i;
    while(j<text.length&&/[0-9 ]/.test(text.charAt(j))){if(text.charAt(j)!==' ')n=n*10+(+text.charAt(j));if(n>63999)break;j++}
    if(n>63999){cr();M.bell();out('?SYNTAX ERROR');return 'error'}
    var t=parse(text.slice(j));
    store(n,t);
    return 'stored';
  }
  cur=parse(text.slice(i));pos=0;running=false;line=-1;
  return 'run';
}
function chain(){ /* RUN, and CHAIN: from the first line, keeping the variables */
  want=null;running=true;stack=[];line=0;
  if(!prog.length){running=false;cur=null;return}
  cur=prog[0].t;pos=0;
}
function store(n,t){
  var at0=byNum[n];
  if(at0!==undefined)prog.splice(at0,1);
  if(t.length){
    var k=0;while(k<prog.length&&prog[k].n<n)k++;
    prog.splice(k,0,{n:n,t:t});
  }
  reindex();
  vars={};arrays={};fns={};stack=[];data=null;cont=null;
}
return {
  step:step,enter:enter,answer:answer,want:function(){return want},
  running:function(){return running},
  speed:function(){return speed},spent:function(){return spent},
  load:function(lines,keep){prog=lines.map(function(L){return {n:L[0],t:L[1].slice()}});reindex();want=null;listing=null;if(!keep)clear();else{stack=[];data=null;cont=null}},
  program:function(){return prog.map(function(L){return [L.n,L.t.slice()]})},
  run:function(){clear();chain()},
  chain:chain,
  stop:function(){running=false;cur=null;want=null;listing=null},
  fail:function(code){want=null;try{caught({dos:code})}catch(e){running=false;cur=null}},
  newProg:function(){prog=[];reindex();clear()},
  errInfo:function(){return {code:errCode,line:errLine||0,on:onerr!==null}},brk:brk,
  clearOnerr:function(){onerr=null}
};
};
P.applesoft.parse=parse;
P.setup(function(){});
})(window.Phosphor);

/* ---------- Integer BASIC, as the DOS 3.3 System Master loads it into the language card ----------
   A new interpreter, written for this terminal to behave as Apple's Integer BASIC does when the master's HELLO has
   put it in the IIe's language card and INT is typed (checked against the January 1983 System Master on an emulated
   IIe): the > prompt; a line checked when it is typed (*** SYNTAX ERR, and the line is not kept); whole numbers from
   -32767 to 32767 (*** >32767 ERR past them, and for a division by zero); strings DIMmed to their greatest length,
   with A$(I,J) for a part of one; the messages *** RANGE ERR, *** STR OVFL ERR, *** BAD BRANCH ERR, *** BAD RETURN ERR,
   *** BAD NEXT ERR, *** 16 GOSUBS ERR, *** NO END ERR (a program that runs off its last line), each followed in a program by
   STOPPED AT and the line; the bell after the message and its CR; Ctrl-C gives STOPPED AT; a number INPUT that is
   not one gives *** SYNTAX ERR and RETYPE LINE. A line typed at the > prompt holds one statement (a colon in it is a
   SYNTAX ERR), and when it ends without an error a CR follows, so a blank line comes after PRINT 1+2, LIST or a RUN
   that reaches END; RND(-n) gives 0 to -(n-1). LIST prints the line number in five columns and the keywords with their blanks, carrying a line on at
   column 6 once the cursor has passed column 32, but before an operator (inside a string or remark, column 37).
   The commands AUTO, MAN, HIMEM:, LOMEM: and CLR are taken at the > prompt only (in a numbered line, SYNTAX ERR).
   AUTO n,s puts each new line's number in the line as it is begun (Ctrl-X takes it away for that line, so a MAN can be
   typed; the number moves on only when a line is kept); HIMEM: moves the program, which sits just below it, and keeps
   the variables; LOMEM: clears them; either gives *** MEM FULL ERR when the program and the variables would overlap
   (the sizes reckoned from the tokens, about as the real interpreter stores them). TRACE gives #n and a blank for
   each line a running program comes to (again when NEXT goes back); DSP V shows V's line and new value whenever a
   running program changes it (#n V=x and a CR; no #n while TRACE gives it; a blank, not a CR, when NEXT goes back),
   until NODSP V, CLR or RUN. The low-resolution picture is the machine's (apple.js): COLOR=, PLOT, HLIN, VLIN
   and SCRN( take 0 to 255 (else *** >255 ERR); PLOT 40 across or 48 down, a line drawn backwards, HLIN below 47 or
   VLIN right of 39 are a RANGE ERR. No Apple code is in it. */
(function(P){
'use strict';
var STMT=['LET','PRINT','INPUT','IF','GOTO','GOSUB','RETURN','FOR','NEXT','DIM','END','REM','POKE','CALL','VTAB','TAB',
  'GR','TEXT','POP','CLR','NEW','RUN','LIST','DEL','COLOR=','PLOT','HLIN','VLIN','IN#','PR#','HIMEM:','LOMEM:','DSP',
  'NODSP','TRACE','NOTRACE','AUTO','MAN'];
var NOW={'HIMEM:':1,'LOMEM:':1,CLR:1,AUTO:1,MAN:1}; /* commands: at the > prompt, never in a numbered line */
var SHOW={THEN:' THEN ',TO:' TO ',STEP:' STEP ',AT:' AT ',AND:' AND ',OR:' OR ',MOD:' MOD ',NOT:' NOT ','^':' ^ ',
  ABS:' ABS ',SGN:' SGN ',PEEK:' PEEK ',RND:' RND ',PDL:' PDL ','SCRN(':' SCRN(','LEN(':' LEN(','ASC(':' ASC('};
STMT.forEach(function(w){SHOW[w]=' '+w+(/[=#]$/.test(w)?'':' ')}); /* a statement's keyword: a blank before it (none after a blank) and after it */
var BINARY={'+':1,'-':1,'*':1,'/':1,'^':1,MOD:1,AND:1,OR:1,'=':1,'#':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1}; /* LIST carries a line on before anything but these */
var FUNCS=['SCRN(','LEN(','ASC(','ABS','SGN','PEEK','RND','PDL'];
var MSG={SN:'SYNTAX',OV:'>32767',RG:'RANGE',SO:'STR OVFL',BB:'BAD BRANCH',BR:'BAD RETURN',BN:'BAD NEXT',NE:'NO END',
  GS:'16 GOSUBS',FS:'16 FORS',DM:'DIM',MF:'MEM FULL',BY:'>255'};
function E(k){throw {ib:k}}

/* ---------- the line as typed, into tokens: keywords where the line has room for them ---------- */
function lex(text){
  var s=text,i=0,n=s.length,o=[],ctx='stmt',stops=[];
  function sp(){while(i<n&&s.charAt(i)===' ')i++}
  function word(w){ /* w at i, blanks between its letters allowed; the end, or -1 */
    var j=i;
    for(var m=0;m<w.length;m++){while(j<n&&s.charAt(j)===' ')j++;if(s.charAt(j)!==w.charAt(m))return -1;j++}
    return j;
  }
  function kw(list){for(var k=0;k<list.length;k++){var j=word(list[k]);if(j>=0)return {w:list[k],end:j}}return null}
  while(true){
    sp();if(i>=n)break;
    var c=s.charAt(i),m;
    if(ctx==='stmt'){
      m=kw(STMT);
      if(m){
        o.push({t:'k',w:m.w});i=m.end;
        if(m.w==='REM'){o.push({t:'r',v:s.slice(i)});break}
        stops=m.w==='IF'?['THEN']:m.w==='FOR'?['TO','STEP']:m.w==='HLIN'||m.w==='VLIN'?['AT']:[];
      }else stops=[];
      ctx='expr';continue;
    }
    if(c===':'){o.push({t:'o',w:':'});i++;ctx='stmt';continue}
    if(c==='"'){var q=s.indexOf('"',i+1);if(q<0)E('SN');o.push({t:'s',v:s.slice(i+1,q)});i=q+1;continue}
    if(c>='0'&&c<='9'){
      var v=0;while(i<n&&(s.charAt(i)>='0'&&s.charAt(i)<='9'||s.charAt(i)===' ')){if(s.charAt(i)!==' '){v=v*10+(+s.charAt(i));if(v>32767)E('OV')}i++}
      o.push({t:'n',v:v});continue;
    }
    if(c>='A'&&c<='Z'){
      m=kw(stops.concat(['AND','OR','MOD','NOT']).concat(FUNCS));
      if(m){
        o.push({t:FUNCS.indexOf(m.w)>=0?'f':'o',w:m.w});i=m.end;
        if(m.w==='THEN'){sp();if(!(s.charAt(i)>='0'&&s.charAt(i)<='9'))ctx='stmt'}
        continue;
      }
      var name='';
      while(i<n){
        sp();var d=s.charAt(i);
        if(!(d>='A'&&d<='Z'||d>='0'&&d<='9'))break;
        if(name&&kw(stops.concat(['AND','OR','MOD'])))break;
        name+=d;i++;
      }
      sp();if(s.charAt(i)==='$'){name+='$';i++}
      o.push({t:'v',w:name});continue;
    }
    var two=s.substr(i,2);
    if(two==='<='||two==='>='||two==='<>'){o.push({t:'o',w:two});i+=2;continue}
    if('=#<>+-*/^(),;'.indexOf(c)>=0){o.push({t:'o',w:c});i++;continue}
    E('SN');
  }
  return o;
}

P.intbasic=function(M){
var prog=[],byNum={},vars={},strs={},arrs={},gos=[],fors=[];
var toks=null,pos=0,line=-1,running=false,want=null,listing=null,spent=0,X=true,jumped=false,last=' ';
var auto=null,tracing=false,fresh=false,dsp={},lomem=2048,himem=38400; /* HIMEM: under DOS 3.3's three buffers */
function reindex(){byNum={};prog.forEach(function(L,i){byNum[L.n]=i})}
function ptrs(){M.poke(0x4A,lomem&255);M.poke(0x4B,lomem>>8);M.poke(0x4C,himem&255);M.poke(0x4D,himem>>8)} /* LOMEM and HIMEM, where PEEK finds them */
ptrs();
function lineSize(t){ /* its length, its number and its end, and the tokens: a number three bytes, a name its letters */
  return t.reduce(function(a,k){return a+(k.t==='n'?3:k.t==='v'?k.w.length:k.t==='s'?k.v.length+2:k.t==='r'?k.v.length+1:1)},4);
}
function progBytes(){return prog.reduce(function(a,L){return a+lineSize(L.toks)},0)}
function varBytes(){
  var n=0;
  Object.keys(vars).forEach(function(k){n+=k.length+5});
  Object.keys(arrs).forEach(function(k){n+=k.length+3+2*arrs[k].length});
  Object.keys(strs).forEach(function(k){n+=k.length+4+strs[k].max});
  return n;
}
function room(more){if(lomem+varBytes()+more>himem-progBytes())E('MF')}
function byteI(v){if(v<0||v>255)E('BY');return v}
function dspOut(name,v,again){ /* DSP: the line (unless TRACE has given it), the name and the new value */
  if(!running||!dsp[name])return;
  if(!tracing)out('#'+prog[line].n+' ');
  out(name+'='+v);
  if(again)out(' ');else cr();
}
function out(s){for(var i=0;i<s.length;i++){M.out(s.charCodeAt(i));last=s.charAt(i)}spent+=s.length}
function cr(){M.out(13);spent++;last=' '}

/* ---------- reading the tokens ---------- */
function tk(){return toks&&pos<toks.length?toks[pos]:null}
function is(w){var t=tk();return !!t&&(t.t==='o'||t.t==='k'||t.t==='f')&&t.w===w}
function eat(w){if(!is(w))E('SN');pos++}
function endStmt(){var t=tk();return !t||t.t==='o'&&t.w===':'}
function num(v){if(v>32767||v<-32767)E('OV');return v}
function isStrStart(){var t=tk();return !!t&&(t.t==='s'||t.t==='v'&&/\$$/.test(t.w))}

/* ---------- numbers ---------- */
function expr(){var v=andE();while(is('OR')){pos++;var w=andE();v=(v||w)?1:0}return v}
function andE(){var v=rel();while(is('AND')){pos++;var w=rel();v=(v&&w)?1:0}return v}
function rel(){
  if(isStrStart()){
    var a=strE(),t=tk();
    if(!t||t.t!=='o'||['=','#','<>'].indexOf(t.w)<0)E('SN');
    pos++;var b=strE();return X?((a===b)===(t.w==='=')?1:0):0;
  }
  var v=add(),u=tk();
  if(u&&u.t==='o'&&['=','#','<>','<','>','<=','>='].indexOf(u.w)>=0){
    pos++;var w=add();
    switch(u.w){case '=':return v===w?1:0;case '#':case '<>':return v!==w?1:0;case '<':return v<w?1:0;case '>':return v>w?1:0;case '<=':return v<=w?1:0;default:return v>=w?1:0}
  }
  return v;
}
function add(){
  var v=mul();
  for(;;){if(is('+')){pos++;v=num(v+mul())}else if(is('-')){pos++;v=num(v-mul())}else return v}
}
function mul(){
  var v=pow();
  for(;;){
    if(is('*')){pos++;v=num(v*pow())}
    else if(is('/')){pos++;var d=pow();if(X){if(!d)E('OV');v=num(Math.trunc(v/d))}}
    else if(is('MOD')){pos++;var e=pow();if(X){if(!e)E('OV');v=v%e}}
    else return v;
  }
}
function pow(){
  var v=unary();
  while(is('^')){pos++;var e=unary();if(X){if(e<0)E('RG');var r=1;for(var k=0;k<e;k++){r=num(r*v);if(r===0||r===1&&v===1)break}v=r}}
  return v;
}
function unary(){
  if(is('-')){pos++;return -unary()}
  if(is('+')){pos++;return unary()}
  if(is('NOT')){pos++;return unary()?0:1}
  return prim();
}
function prim(){
  var t=tk();
  if(!t)E('SN');
  if(t.t==='n'){pos++;return t.v}
  if(t.t==='o'&&t.w==='('){pos++;var v=expr();eat(')');return v}
  if(t.t==='f'){
    pos++;var w=t.w,a;
    if(w==='LEN('){a=strE();eat(')');return X?a.length:0}
    if(w==='ASC('){a=strE();eat(')');if(X&&!a.length)E('RG');return X?a.charCodeAt(0)|128:0} /* the characters are kept with their high bit set */
    if(w==='SCRN('){var sx=expr();eat(',');var sy=expr();eat(')');return X?M.scrn(byteI(sx),byteI(sy)):0}
    eat('(');a=expr();eat(')');
    if(!X)return 0;
    if(w==='ABS')return Math.abs(a);
    if(w==='SGN')return a>0?1:a<0?-1:0;
    if(w==='PEEK')return M.peek(a<0?a+65536:a);
    if(w==='PDL'){if(a<0||a>3)E('RG');return 255} /* no paddles on the game port */
    if(w==='RND'){if(a===0)E('OV');var r=Math.floor(Math.random()*Math.abs(a));return a<0?-r:r}
  }
  if(t.t==='v'&&!/\$$/.test(t.w)){
    pos++;
    if(is('(')){pos++;var ix=expr();eat(')');if(!X)return 0;var A=arr(t.w);if(ix<0||ix>=A.length)E('RG');return A[ix]}
    return X?(vars[t.w]||0):0;
  }
  E('SN');
}
/* ---------- strings ---------- */
function strE(){
  var t=tk();
  if(t&&t.t==='s'){pos++;return t.v}
  if(t&&t.t==='v'&&/\$$/.test(t.w)){
    pos++;var s=X?((strs[t.w]||{v:''}).v):'';
    if(is('(')){
      pos++;var a=expr(),b=null;if(is(',')){pos++;b=expr()}eat(')');
      if(!X)return '';
      if(b===null)b=s.length;
      if(a<1||b>s.length||a>b+1)E('RG');
      return s.slice(a-1,b);
    }
    return s;
  }
  E('SN');
}
function sref(){ /* a string variable to be given a value: A$ or A$(I) */
  var t=tk();if(!t||t.t!=='v'||!/\$$/.test(t.w))E('SN');pos++;
  var from=null;if(is('(')){pos++;from=expr();eat(')')}
  return {set:function(v){
    if(!X)return;
    var S=strs[t.w]||(strs[t.w]={max:0,v:''});
    var base=S.v;
    if(from!==null){if(from<1||from>base.length+1)E('RG');base=base.slice(0,from-1)}else base='';
    if(base.length+v.length>S.max)E('SO');
    S.v=base+v;dspOut(t.w,S.v);
  }};
}
function nref(){
  var t=tk();if(!t||t.t!=='v'||/\$$/.test(t.w))E('SN');pos++;
  var ix=null;if(is('(')){pos++;ix=expr();eat(')')}
  return {name:t.w,set:function(v,quiet){
      if(!X)return;
      if(ix===null)vars[t.w]=v;else{var A=arr(t.w);if(ix<0||ix>=A.length)E('RG');A[ix]=v}
      if(!quiet)dspOut(t.w,v);
    },
    get:function(){return ix===null?(vars[t.w]||0):arrs[t.w][ix]}};
}

/* ---------- statements ---------- */
function lineNo(v){var i=byNum[v];if(i===undefined)E('BB');return i}
function go(i){line=i;toks=prog[i].toks;pos=0;jumped=true;fresh=true;running=true} /* a GOTO typed at the > prompt runs the program on from there */
function stmt(){
  var t=tk();
  if(t&&t.t==='o'&&t.w===':'){pos++;return}
  if(!t||t.t!=='k')return assign();
  pos++;
  switch(t.w){
  case 'LET':return assign();
  case 'REM':pos=toks.length;return;
  case 'PRINT':return print();
  case 'INPUT':return input();
  case 'IF':
    var c=expr();eat('THEN');
    if(tk()&&tk().t==='n'&&(pos+1>=toks.length||toks[pos+1].t==='o'&&toks[pos+1].w===':')){var n=tk().v;pos++;if(X&&c)go(lineNo(n));return}
    if(!X)return stmt();
    if(c)return stmt();
    var was=X;X=false;try{stmt()}finally{X=was} /* the statement after THEN is passed over; the rest of the line still runs */
    return;
  case 'GOTO':var g=expr();if(X)go(lineNo(g));return;
  case 'GOSUB':var h=expr();if(!X)return;if(gos.length>=16)E('GS');var at=lineNo(h);gos.push({line:line,pos:pos});go(at);return;
  case 'RETURN':if(!X)return;if(!running)E('SN');if(!gos.length)E('BR');var r=gos.pop();jumped=true;
    if(r.line<0){running=false;toks=null;return} /* back to a GOSUB typed at the > prompt */
    line=r.line;toks=prog[line].toks;pos=r.pos;fresh=true;return;
  case 'POP':if(X){if(!gos.length)E('BR');gos.pop()}return;
  case 'FOR':
    var vr=nref();eat('=');var a=expr();eat('TO');var b=expr(),st=1;if(is('STEP')){pos++;st=expr()}
    if(!X)return;
    vr.set(a);fors=fors.filter(function(f){return f.v!==vr.name});
    if(fors.length>=16)E('FS');
    fors.push({v:vr.name,ref:vr,to:b,st:st,line:line,pos:pos});return;
  case 'NEXT':
    for(;;){
      var nv=tk();if(!nv||nv.t!=='v'||/\$$/.test(nv.w))E('SN');pos++;
      if(X){
        if(!running)E('SN');
        var k=fors.length-1;while(k>=0&&fors[k].v!==nv.w)k--;
        if(k<0)E('BN');
        fors.length=k+1;var F=fors[k],nx=num(F.ref.get()+F.st),again=F.st>=0?nx<=F.to:nx>=F.to;F.ref.set(nx,true);dspOut(F.v,nx,again);
        if(again){line=F.line;toks=prog[line].toks;pos=F.pos;jumped=true;fresh=true;return}
        fors.pop();
      }
      if(!is(','))return;pos++;
    }
  case 'DIM':
    for(;;){
      var d=tk();if(!d||d.t!=='v')E('SN');pos++;eat('(');var sz=expr();eat(')');
      if(X){if(sz<0)E('RG');if(/\$$/.test(d.w)){if(strs[d.w]&&strs[d.w].max)E('DM');room(d.w.length+4+sz);strs[d.w]={max:sz,v:''}}else{if(arrs[d.w])E('DM');room(d.w.length+3+2*(sz+1));arrs[d.w]=new Array(sz+1).fill(0)}}
      if(!is(','))return;pos++;
    }
  case 'END':if(X){if(!running)E('SN');running=false;toks=null;cr()}return; /* the CR that ends an immediate line */
  case 'POKE':var pa=expr();eat(',');var pv=expr();if(X){if(pv<0||pv>255)E('RG');M.poke(pa<0?pa+65536:pa,pv)}return;
  case 'CALL':var ca=expr();if(X)return M.call(ca<0?ca+65536:ca);return;
  case 'TAB':var tb=expr();if(X){if(tb<1||tb>255)E('RG');M.htab(tb)}return;
  case 'VTAB':var vt=expr();if(X){if(vt<1||vt>24)E('RG');M.vtab(vt)}return;
  case 'GR':if(X)M.lores();return;
  case 'TEXT':if(X)M.text();return;
  case 'COLOR=':var co=expr();if(X)M.color(byteI(co));return;
  case 'PLOT':var px=expr();eat(',');var py=expr();if(X){byteI(px);byteI(py);if(px>39||py>47)E('RG');M.plot(px,py)}return;
  case 'HLIN':case 'VLIN':
    var la1=expr();eat(',');var la2=expr();eat('AT');var lat=expr();
    if(!X)return;byteI(la1);byteI(la2);byteI(lat);
    if(la1>la2||(t.w==='HLIN'?lat>47:lat>39))E('RG');
    if(t.w==='HLIN')M.hlin(la1,la2,lat);else M.vlin(la1,la2,lat);
    return;
  case 'TRACE':if(X)tracing=true;return;
  case 'NOTRACE':if(X)tracing=false;return;
  case 'DSP':case 'NODSP':
    var dv=tk();if(!dv||dv.t!=='v')E('SN');pos++;
    if(X){if(t.w==='DSP')dsp[dv.w]=true;else delete dsp[dv.w]}
    return;
  case 'AUTO': /* AUTO n or AUTO n,s: the numbers as typed */
    var an=tk();if(!an||an.t!=='n')E('SN');pos++;var as=10;
    if(is(',')){pos++;var av=tk();if(!av||av.t!=='n')E('SN');pos++;as=av.v}
    if(X)auto={n:an.v,step:as};
    return;
  case 'MAN':if(X)auto=null;return;
  case 'HIMEM:':
    var hv=expr();if(!X)return;hv=hv<0?hv+65536:hv;
    if(hv-progBytes()<lomem+varBytes())E('MF');
    himem=hv;ptrs();return;
  case 'LOMEM:':
    var lv=expr();if(!X)return;lv=lv<0?lv+65536:lv;
    if(lv>=himem-progBytes())E('MF');
    lomem=lv;clear();ptrs();return;
  case 'IN#':case 'PR#':var sl=expr();if(!X)return;if(sl<0||sl>7)E('RG');return M.slot(t.w==='PR#'?'pr':'in',sl);
  case 'CLR':if(X)clear();return;
  case 'NEW':if(X){prog=[];reindex();clear();running=false;toks=null;cr()}return;
  case 'RUN':
    var rn=null;if(!endStmt())rn=expr();
    if(!X)return;clear();
    if(rn!==null){go(lineNo(rn))}else{if(!prog.length){running=false;toks=null;return}go(0)}
    running=true;return;
  case 'LIST':
    var la=0,lb=32767;if(!endStmt()){la=lb=expr();if(is(',')){pos++;lb=expr()}}
    if(X)listing={i:0,a:la,b:lb};return;
  case 'DEL':
    var da=expr(),db=da;if(is(',')){pos++;db=expr()}
    if(X){prog=prog.filter(function(L){return L.n<da||L.n>db});reindex()}return;
  }
  E('SN');
}
function assign(){
  if(isStrStart()){var r=sref();eat('=');r.set(strE());return}
  var n=nref();eat('=');n.set(expr());
}
function print(){
  var nl=true;
  while(!endStmt()){
    if(is(';')){pos++;nl=false;continue}
    if(is(',')){pos++;nl=false;if(X){var h=M.ch();if(h>=32)cr();else M.tab((h+8)&~7)}continue}
    if(isStrStart()){var s=strE();if(X)out(s)}else{var v=expr();if(X)out(String(v))}
    nl=true;
  }
  if(nl&&X)cr();
}
function input(){
  var prompt='?';
  if(tk()&&tk().t==='s'){prompt=tk().v;pos++;eat(',')}
  var refs=[];
  for(;;){refs.push(isStrStart()?{s:sref()}:{n:nref()});if(!is(','))break;pos++}
  if(!X)return;
  if(!running)E('SN'); /* not at the > prompt */
  var k=0;
  function ask(p){return {wait:'line',prompt:p,then:take}}
  function take(text){
    if(refs[k].s){refs[k].s.set(text);k++;return k<refs.length?ask('?'):null}
    var items=text.split(',');
    while(items.length&&k<refs.length&&refs[k].n){
      var it=items.shift().trim();
      if(!/^[-+]?\d+$/.test(it)){out('*** ');out(MSG.SN+' ERR');cr();M.bell();out('RETYPE LINE');cr();return ask('?')}
      var v=+it;if(v>32767||v<-32767){out('*** ');out(MSG.OV+' ERR');cr();M.bell();out('RETYPE LINE');cr();return ask('?')}
      refs[k].n.set(v);k++;
    }
    return k<refs.length?ask('?'):null;
  }
  return ask(prompt);
}
function clear(){vars={};strs={};arrs={};gos=[];fors=[];dsp={}}
function arr(n){return arrs[n]||(arrs[n]=[0])} /* an array never DIMmed has the one element, (0) */

/* ---------- LIST ---------- */
function shown(t){
  if(t.t==='k'||t.t==='f'||t.t==='o')return SHOW[t.w]||t.w;
  if(t.t==='n')return String(t.v);
  if(t.t==='v')return t.w;
  return null;
}
function put(s,lim,soft){ /* a token's text, carried to the next line at column 6 once the cursor is past lim; a soft blank before it is left out after a blank, or at the start of a line carried on */
  for(var i=0;i<s.length;i++){
    if(lim&&M.ch()>=lim){cr();M.tab(6);last=' '}
    if(i===0&&soft&&last===' ')continue;
    out(s.charAt(i));
  }
}
function listLine(L){
  out(String(L.n).padStart(5));out(' ');
  L.toks.forEach(function(t){
    if(M.ch()>=33&&!(t.t==='o'&&BINARY[t.w])){cr();M.tab(6);last=' '}
    if(t.t==='s'){put('"'+t.v+'"',38);return}
    if(t.t==='r'){put(t.v,38);return}
    put(shown(t),0,t.t==='k'||t.t==='f'||t.w==='NOT');
  });
  cr();
}

/* ---------- the loop ---------- */
function error(k){ /* the message, its CR, then the bell (before STOPPED AT) */
  out('*** '+MSG[k]+' ERR');cr();M.bell();
  if(running&&k!=='NE'){out('STOPPED AT '+prog[line].n);cr()}
  running=false;toks=null;listing=null;want=null;
}
function step(budget){
  spent=0;var n=0;
  for(;;){
    if(want)return 'wait';
    try{
      if(M.pending()){var dw=M.runDos();if(dw&&dw.wait){want=dw;return 'wait'}continue}
      if(listing){
        while(listing.i<prog.length&&prog[listing.i].n<listing.a)listing.i++;
        if(listing.i>=prog.length||prog[listing.i].n>listing.b){listing=null;continue}
        if(M.broken()){listing=null;return 'done'}
        listLine(prog[listing.i++]);
        if(spent>=budget)return 'more';
        continue;
      }
      if(!toks)return 'done';
      if(spent>=budget||n>=3000)return 'more';
      if(pos>=toks.length){
        if(!running){toks=null;cr();return 'done'} /* an immediate line that ends without an error: a CR, even at the start of a line */
        if(line+1>=prog.length)E('NE');
        go(line+1);continue;
      }
      if(running&&M.broken()){out('STOPPED AT '+prog[line].n);cr();running=false;toks=null;return 'done'}
      if(is(':')){pos++;continue}
      if(fresh&&running&&tracing)out('#'+prog[line].n+' ');
      fresh=false;
      jumped=false;n++;X=true;
      var r=stmt();
      if(r&&r.wait){want=r;return 'wait'}
      if(toks&&!jumped&&!endStmt())E('SN');
    }catch(x){
      X=true;
      if(x&&x.ib){error(x.ib);return 'done'}
      if(x&&x.dos!==undefined){M.dosMessage(x.dos,running);running=false;toks=null;return 'done'}
      throw x;
    }
  }
}
function check(t){ /* the line's statements read through without doing them: a syntax error now, not when it runs */
  var s0=toks,p0=pos;toks=t;pos=0;X=false;
  try{while(pos<toks.length){var b=pos;stmt();if(pos===b||!endStmt())E('SN');if(is(':'))pos++}}
  finally{X=true;toks=s0;pos=p0}
}
function enter(text){
  var i=0;while(text.charAt(i)===' ')i++;
  try{
    if(/[0-9]/.test(text.charAt(i))){
      var n=0,j=i;
      while(j<text.length&&/[0-9 ]/.test(text.charAt(j))){if(text.charAt(j)!==' '){n=n*10+(+text.charAt(j));if(n>32767)E('OV')}j++}
      var src=text.slice(j),t=lex(src);
      if(t.some(function(k){return k.t==='k'&&NOW[k.w]}))E('SN');
      if(t.length)check(t);
      store(n,src,t);
      if(auto&&t.length)auto.n+=auto.step; /* AUTO's next number, once a line is kept */
      return 'stored';
    }
    var u=lex(text.slice(i));check(u);
    if(u.some(function(t){return t.t==='o'&&t.w===':'}))E('SN'); /* at the > prompt a line holds one statement: a colon is a SYNTAX ERR */
    toks=u;pos=0;running=false;line=-1;
    return 'run';
  }catch(x){if(x&&x.ib){error(x.ib);return 'error'}throw x}
}
function store(n,src,t){
  var k=byNum[n];
  if(t.length)room(lineSize(t)-(k===undefined?0:lineSize(prog[k].toks))); /* no room between the variables and HIMEM: the line is not kept */
  if(k!==undefined)prog.splice(k,1);
  if(t.length){var j=0;while(j<prog.length&&prog[j].n<n)j++;prog.splice(j,0,{n:n,src:src,toks:t})}
  reindex();gos=[];fors=[]; /* the variables stay: a line entered or deleted leaves them as they were, only RUN, CLR,
    NEW and LOMEM: clear them (DOS 3.3 System Master's Integer BASIC on an Apple IIe in MAME: X=5, 10 PRINT X, PRINT X
    gives 5) */
}
function brk(){ /* Ctrl-C: at an INPUT, back to > with nothing said */
  var w=want;want=null;listing=null;
  if(running&&!(w&&w.wait==='line')){out('STOPPED AT '+prog[line].n);cr()}
  running=false;toks=null;
}
function answer(v){
  var w=want;want=null;jumped=false;
  try{var r=w&&w.then?w.then(v):null;if(r&&r.wait)want=r}
  catch(x){if(x&&x.ib)error(x.ib);else if(x&&x.dos!==undefined){M.dosMessage(x.dos,running);running=false;toks=null}else throw x}
}
return {
  lang:'I',step:step,enter:enter,answer:answer,want:function(){return want},
  auto:function(){return auto?auto.n+' ':''}, /* AUTO's number, put in the line as it is begun */
  running:function(){return running},speed:function(){return 255},spent:function(){return spent},
  load:function(lines){prog=[];lines.forEach(function(L){try{var t=lex(L[1]);if(t.length)prog.push({n:L[0],src:L[1],toks:t})}catch(e){}});prog.sort(function(a,b){return a.n-b.n});reindex();clear();want=null;listing=null},
  program:function(){return prog.map(function(L){return [L.n,L.src]})},
  run:function(){clear();running=true;if(!prog.length){running=false;toks=null;return}go(0)},
  chain:function(){running=true;gos=[];fors=[];if(!prog.length){running=false;toks=null;return}go(0)},
  stop:function(){running=false;toks=null;want=null;listing=null},
  fail:function(code){want=null;M.dosMessage(code,running);running=false;toks=null},
  newProg:function(){prog=[];reindex();clear()},
  errInfo:function(){return {code:0,line:0,on:false}},brk:brk,clearOnerr:function(){}
};
};
})(window.Phosphor);
