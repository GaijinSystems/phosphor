/* PHOSPHOR-9 terminal: machine "dos-1988", the processor DEBUG works on: the PC/AT's 80286 in real mode, as an 8086
   with a megabyte of memory. Its instructions taken apart as DEBUG's U shows them (MS-DOS 4.0's DEBUASM.ASM and
   DEBCONST.ASM: the mnemonics, which operands come first, BYTE PTR and WORD PTR only where the size is not otherwise
   known, a sign on a byte displacement, each prefix on a line of its own); run one at a time; and put together from
   their text, as DEBUG's A does. The 8087's instructions are shown as ESC, and run as nothing (there is no 8087).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
'use strict';
var R8=['AL','CL','DL','BL','AH','CH','DH','BH'],R16=['AX','CX','DX','BX','SP','BP','SI','DI'],SR=['ES','CS','SS','DS'];
var EA=['BX+SI','BX+DI','BP+SI','BP+DI','SI','DI','BP','BX'];
var ALU=['ADD','OR','ADC','SBB','AND','SUB','XOR','CMP'],SHF=['ROL','ROR','RCL','RCR','SHL','SHR','???','SAR'],
    G1=['TEST','???','NOT','NEG','MUL','IMUL','DIV','IDIV'],G2=['INC','DEC','CALL','CALL','JMP','JMP','PUSH','???'],
    JCC=['JO','JNO','JB','JNB','JZ','JNZ','JBE','JA','JS','JNS','JPE','JPO','JL','JGE','JLE','JG'];
var SIMPLE={0x27:'DAA',0x2F:'DAS',0x37:'AAA',0x3F:'AAS',0x90:'NOP',0x98:'CBW',0x99:'CWD',0x9B:'WAIT',0x9C:'PUSHF',0x9D:'POPF',0x9E:'SAHF',
  0x9F:'LAHF',0xA4:'MOVSB',0xA5:'MOVSW',0xA6:'CMPSB',0xA7:'CMPSW',0xAA:'STOSB',0xAB:'STOSW',0xAC:'LODSB',0xAD:'LODSW',0xAE:'SCASB',
  0xAF:'SCASW',0xC3:'RET',0xCB:'RETF',0xCE:'INTO',0xCF:'IRET',0xD7:'XLAT',0xF4:'HLT',0xF5:'CMC',0xF8:'CLC',0xF9:'STC',0xFA:'CLI',
  0xFB:'STI',0xFC:'CLD',0xFD:'STD'};
var PREFIX={0x26:'ES:',0x2E:'CS:',0x36:'SS:',0x3E:'DS:',0xF0:'LOCK',0xF2:'REPNZ',0xF3:'REPZ'};
var CF=1,PF=4,AF=0x10,ZF=0x40,SF=0x80,TF=0x100,IF=0x200,DF=0x400,OF=0x800;
function hx(n,d){return (n>>>0).toString(16).toUpperCase().padStart(d||4,'0').slice(-(d||4))}

/* ---------- taking an instruction apart: rd(i) is the byte i after where it starts, at offset ip ---------- */
function decode(rd,ip){
  var p=0,b=rd(p++),I={op:b,o:[],mn:'',w:b&1,size:false,far:false};
  function u8(){return rd(p++)}
  function s8(){var x=rd(p++);return x>127?x-256:x}
  function u16(){var l=rd(p++);return l|rd(p++)<<8}
  function rm(w){
    var x=u8(),mod=x>>6,r=x&7;I.reg=x>>3&7;
    if(mod===3)return {k:'r',w:w,n:r};
    var o={k:'m',w:w,rm:r,mod:mod,d:0,dir:false};
    if(mod===0&&r===6){o.d=u16();o.dir=true}else if(mod===1)o.d=s8();else if(mod===2)o.d=u16();
    return o;
  }
  function reg(w,n){return {k:'r',w:w,n:n}}
  function imm(w){return {k:'i',w:w,v:w?u16():u8()}}
  function rel(n){var d=n===1?s8():u16();return {k:'j',v:(ip+p+d)&0xFFFF}}
  var w=b&1,lo=b&7,o;
  function done(mn,ops){I.mn=mn;I.o=ops||[];I.n=p;return I}
  if(PREFIX[b]){I.prefix=true;return done(PREFIX[b])}
  if(SIMPLE[b])return done(SIMPLE[b]);
  if(b<0x40){
    if(lo<2){o=rm(w);return done(ALU[b>>3],[o,reg(w,I.reg)])}
    if(lo<4){o=rm(w);return done(ALU[b>>3],[reg(w,I.reg),o])}
    if(lo<6)return done(ALU[b>>3],[reg(w,0),imm(w)]);
    return done(lo===6?'PUSH':'POP',[{k:'s',n:b>>3&3}]);
  }
  if(b<0x50)return done(b<0x48?'INC':'DEC',[reg(1,lo)]);
  if(b<0x60)return done(b<0x58?'PUSH':'POP',[reg(1,lo)]);
  if(b<0x70)return done('DB',[{k:'i',w:0,v:b}]);
  if(b<0x80)return done(JCC[b&15],[rel(1)]);
  if(b<0x84){
    w=b===0x82?0:w;o=rm(w);I.size=o.k==='m';
    return done(ALU[I.reg],[o,b===0x83?{k:'i',w:0,v:s8(),sx:true}:imm(w)]);
  }
  if(b<0x88){o=rm(w);return done(b<0x86?'TEST':'XCHG',[reg(w,I.reg),o])}
  if(b<0x8A){o=rm(w);return done('MOV',[o,reg(w,I.reg)])}
  if(b<0x8C){o=rm(w);return done('MOV',[reg(w,I.reg),o])}
  if(b===0x8C){o=rm(1);return done('MOV',[o,{k:'s',n:I.reg&3}])}
  if(b===0x8D){o=rm(1);return done('LEA',[reg(1,I.reg),o])}
  if(b===0x8E){o=rm(1);return done('MOV',[{k:'s',n:I.reg&3},o])}
  if(b===0x8F){o=rm(1);return done('POP',[o])}
  if(b<0x98)return done('XCHG',[reg(1,lo),reg(1,0)]);
  if(b===0x9A){var off=u16();return done('CALL',[{k:'f',o:off,s:u16()}])}
  if(b<0xA4){var a=u16(),m={k:'m',w:w,dir:true,d:a,rm:6,mod:0};return done('MOV',b<0xA2?[reg(w,0),m]:[m,reg(w,0)])}
  if(b<0xAA)return done('TEST',[reg(w,0),imm(w)]);
  if(b<0xB0)return done('DB',[{k:'i',w:0,v:b}]);
  if(b<0xC0)return done('MOV',[reg(b>=0xB8?1:0,lo),imm(b>=0xB8?1:0)]);
  if(b===0xC2||b===0xCA)return done(b===0xC2?'RET':'RETF',[imm(1)]);
  if(b===0xC4||b===0xC5){o=rm(1);return done(b===0xC4?'LES':'LDS',[reg(1,I.reg),o])}
  if(b===0xC6||b===0xC7){o=rm(w);I.size=o.k==='m';return done('MOV',[o,imm(w)])}
  if(b===0xCC)return done('INT',[{k:'t',t:'3',v:3}]);
  if(b===0xCD)return done('INT',[imm(0)]);
  if(b>=0xD0&&b<=0xD3){o=rm(w);I.size=o.k==='m';return done(SHF[I.reg],[o,b<0xD2?{k:'t',t:'1'}:reg(0,1)])}
  if(b===0xD4||b===0xD5){var x=u8();return done(b===0xD4?'AAM':'AAD',x===10?[]:[{k:'i',w:0,v:x}])}
  if(b>=0xD8&&b<=0xDF){o=rm(1);return done('ESC',[{k:'i',w:0,v:(b&7)<<3|I.reg},o.k==='r'?reg(0,o.n):o])}
  if(b>=0xE0&&b<=0xE3)return done(['LOOPNZ','LOOPZ','LOOP','JCXZ'][b&3],[rel(1)]);
  if(b===0xE4||b===0xE5)return done('IN',[reg(w,0),imm(0)]);
  if(b===0xE6||b===0xE7){var pt=imm(0);return done('OUT',[pt,reg(w,0)])}
  if(b===0xE8)return done('CALL',[rel(2)]);
  if(b===0xE9)return done('JMP',[rel(2)]);
  if(b===0xEA){var of=u16();return done('JMP',[{k:'f',o:of,s:u16()}])}
  if(b===0xEB)return done('JMP',[rel(1)]);
  if(b===0xEC||b===0xED)return done('IN',[reg(w,0),reg(1,2)]);
  if(b===0xEE||b===0xEF)return done('OUT',[reg(1,2),reg(w,0)]);
  if(b===0xF6||b===0xF7){o=rm(w);I.size=o.k==='m';return done(G1[I.reg],I.reg===0?[o,imm(w)]:[o])}
  if(b===0xFE||b===0xFF){
    o=rm(w);var g=I.reg;
    if(g<2)I.size=o.k==='m';else o.w=1;
    I.far=(g===3||g===5)&&o.k==='m';
    return done(G2[g],[o]);
  }
  return done('DB',[{k:'i',w:0,v:b}]); /* 60-6F, C0, C1, C8, C9, D6, F1: no 8086 instruction */
}
function opText(o,I){
  if(o.k==='r')return (o.w?R16:R8)[o.n];
  if(o.k==='s')return SR[o.n];
  if(o.k==='t')return o.t;
  if(o.k==='j')return hx(o.v);
  if(o.k==='f')return hx(o.s)+':'+hx(o.o);
  if(o.k==='i')return o.sx?(o.v<0?'-':'+')+hx(Math.abs(o.v),2):hx(o.v,o.w?4:2);
  var t=o.dir?hx(o.d):EA[o.rm]+(o.mod===1?(o.d<0?'-':'+')+hx(Math.abs(o.d),2):o.mod===2?'+'+hx(o.d):'');
  return (I.size?(o.w?'WORD PTR ':'BYTE PTR '):'')+(I.far?'FAR ':'')+'['+t+']';
}
function text(I){ /* the mnemonic, and the operands after a tab */
  return {mn:I.mn,ops:I.o.map(function(o){return opText(o,I)}).join(',')};
}

/* ---------- the machine ---------- */
function Cpu(){
  this.m=new Uint8Array(0x100000);
  this.r=[0,0,0,0,0,0,0,0];this.s=[0,0,0,0];this.ip=0;this.f=0x0202;
  this.seg=-1;this.rep=0;this.hooks={};this.inPort=null;this.outPort=null;
  this.dc=new Map(); /* instructions already taken apart, by segment and offset, with the bytes they were made from */
}
var C=Cpu.prototype;
C.lin=function(s,o){return ((s<<4)+(o&0xFFFF))&0xFFFFF};
C.rb=function(s,o){return this.m[this.lin(s,o)]};
C.wb=function(s,o,v){this.m[this.lin(s,o)]=v&255};
C.rw=function(s,o){return this.rb(s,o)|this.rb(s,o+1)<<8};
C.ww=function(s,o,v){this.wb(s,o,v);this.wb(s,o+1,v>>8)};
C.g8=function(n){return n<4?this.r[n]&255:this.r[n-4]>>8};
C.s8=function(n,v){v&=255;if(n<4)this.r[n]=this.r[n]&0xFF00|v;else this.r[n-4]=this.r[n-4]&255|v<<8};
C.decodeAt=function(s,o){var c=this;return decode(function(i){return c.rb(s,o+i)},o&0xFFFF)};
C.decoded=function(s,o){ /* decodeAt for the instructions run: again only when the bytes there have changed */
  var k=s*65536+o,e=this.dc.get(k),i;
  if(e){for(i=0;i<e.b.length&&this.rb(s,o+i)===e.b[i];i++);if(i===e.b.length)return e.I}
  var I=this.decodeAt(s,o),b=new Uint8Array(I.n);
  for(i=0;i<I.n;i++)b[i]=this.rb(s,o+i);
  if(this.dc.size>=65536)this.dc.clear();
  this.dc.set(k,{I:I,b:b});
  return I;
};
C.ea=function(o){ /* a memory operand's segment and offset */
  var r=this.r,off,ss;
  if(o.dir)off=o.d;
  else{
    switch(o.rm){case 0:off=r[3]+r[6];break;case 1:off=r[3]+r[7];break;case 2:off=r[5]+r[6];break;case 3:off=r[5]+r[7];break;
      case 4:off=r[6];break;case 5:off=r[7];break;case 6:off=r[5];break;default:off=r[3]}
    off+=o.d;
  }
  ss=!o.dir&&(o.rm===2||o.rm===3||o.rm===6);
  return {s:this.seg>=0?this.s[this.seg]:this.s[ss?2:3],o:off&0xFFFF,sn:this.seg>=0?this.seg:ss?2:3};
};
C.get=function(o){
  if(o.k==='r')return o.w?this.r[o.n]:this.g8(o.n);
  if(o.k==='s')return this.s[o.n];
  if(o.k==='i')return o.v&(o.w?0xFFFF:0xFF);
  var a=this.ea(o);return o.w?this.rw(a.s,a.o):this.rb(a.s,a.o);
};
C.set=function(o,v){
  if(o.k==='r'){if(o.w)this.r[o.n]=v&0xFFFF;else this.s8(o.n,v);return}
  if(o.k==='s'){this.s[o.n]=v&0xFFFF;return}
  var a=this.ea(o);if(o.w)this.ww(a.s,a.o,v);else this.wb(a.s,a.o,v);
};
C.push=function(v){this.r[4]=(this.r[4]-2)&0xFFFF;this.ww(this.s[2],this.r[4],v)};
C.pop=function(){var v=this.rw(this.s[2],this.r[4]);this.r[4]=(this.r[4]+2)&0xFFFF;return v};
C.flag=function(b,on){if(on)this.f|=b;else this.f&=~b};
C.szp=function(v,w){
  v&=w?0xFFFF:0xFF;this.flag(ZF,v===0);this.flag(SF,v&(w?0x8000:0x80));
  var x=v&255;x^=x>>4;x^=x>>2;x^=x>>1;this.flag(PF,!(x&1));
  return v;
};
C.alu=function(op,a,b,w){ /* ADD OR ADC SBB AND SUB XOR CMP, with their flags */
  var m=w?0xFFFF:0xFF,sb=w?0x8000:0x80,c=this.f&CF?1:0,r;
  if(op===0||op===2){r=a+b+(op===2?c:0);this.flag(CF,r>m);this.flag(OF,(a^r)&(b^r)&sb);this.flag(AF,(a^b^r)&0x10)}
  else if(op===3||op===5||op===7){r=a-b-(op===3?c:0);this.flag(CF,r<0);this.flag(OF,(a^b)&(a^r)&sb);this.flag(AF,(a^b^r)&0x10)}
  else{r=op===1?a|b:op===4?a&b:a^b;this.flag(CF,0);this.flag(OF,0);this.flag(AF,0)}
  return this.szp(r,w);
};
C.shift=function(op,v,n,w){ /* ROL ROR RCL RCR SHL SHR (SAL) SAR, a bit at a time; the 80286 counts only to 31 */
  var m=w?0xFFFF:0xFF,top=w?0x8000:0x80;n&=31;
  if(!n)return v;
  for(var i=0;i<n;i++){
    var c=this.f&CF?1:0,out;
    if(op===0){out=v&top?1:0;v=(v<<1|out)&m}
    else if(op===1){out=v&1;v=v>>1|out*top}
    else if(op===2){out=v&top?1:0;v=(v<<1|c)&m}
    else if(op===3){out=v&1;v=v>>1|c*top}
    else if(op===4||op===6){out=v&top?1:0;v=(v<<1)&m}
    else if(op===5){out=v&1;v=v>>1}
    else{out=v&1;v=v>>1|(v&top)}
    this.flag(CF,out);
  }
  if(op>=4)this.szp(v,w);
  var hi=v&top?1:0,nx=v&(top>>1)?1:0;
  if(op===0||op===2||op>=4&&op!==5&&op!==7)this.flag(OF,hi^(this.f&CF?1:0));
  else if(op===1||op===3)this.flag(OF,hi^nx);
  else if(op===5)this.flag(OF,n===1&&(v&(top>>1)));
  else this.flag(OF,0);
  return v;
};
C.cond=function(c){
  var f=this.f,z=!!(f&ZF),cy=!!(f&CF),s=!!(f&SF),o=!!(f&OF),p=!!(f&PF),r;
  r=[o,cy,z,cy||z,s,p,s!==o,z||s!==o][c>>1];
  return c&1?!r:r;
};
C.int=function(n,next){ /* through the vector, flags and return address on the stack */
  this.push(this.f);this.push(this.s[1]);this.push(next);
  this.f&=~(IF|TF);
  this.ip=this.rw(0,n*4);this.s[1]=this.rw(0,n*4+2);
};
/* One instruction, with any prefixes before it. Returns null, or what stopped it: {int:n} for a service the machine
   gives (a hook at the address, see hooks), {halt:true}, {bad:true} */
C.step=function(){
  var start=this.ip,cs=this.s[1],I,pre=0;
  var h=this.hooks[this.lin(cs,start)];
  if(h)return {hook:h};
  this.seg=-1;this.rep=0;
  for(;;){
    I=this.decoded(cs,(start+pre)&0xFFFF);
    if(!I.prefix)break;
    if(I.op===0xF2)this.rep=2;else if(I.op===0xF3)this.rep=3;else if(I.op!==0xF0)this.seg={0x26:0,0x2E:1,0x36:2,0x3E:3}[I.op];
    if(++pre>15)break;
  }
  var next=(start+pre+I.n)&0xFFFF,b=I.op,o=I.o,w=I.w,v,a,r=this.r;
  this.ip=next;
  if(b<0x40&&(b&7)<6){
    var op=b>>3;v=this.alu(op,this.get(o[0]),this.get(o[1]),o[0].w);
    if(op!==7)this.set(o[0],v);
    return null;
  }
  switch(b){
  case 0x06:case 0x0E:case 0x16:case 0x1E:this.push(this.s[o[0].n]);return null;
  case 0x0F:return this.bad(start); /* POP CS to an 8086, the start of a two-byte opcode to the 80286 */
  case 0x07:case 0x17:case 0x1F:this.s[o[0].n]=this.pop();return null;
  case 0x27:case 0x2F:{ /* DAA DAS */
    var al=this.g8(0),old=al,c=this.f&CF?1:0,ax=0;
    if((al&15)>9||this.f&AF){al=b===0x27?al+6:al-6;ax=1}
    if(old>0x99||c){al=b===0x27?al+0x60:al-0x60;c=1}else c=0;
    this.s8(0,al);this.szp(al,0);this.flag(CF,c);this.flag(AF,ax);return null;
  }
  case 0x37:case 0x3F: /* AAA AAS */
    if((this.g8(0)&15)>9||this.f&AF){r[0]=b===0x37?(r[0]+0x106)&0xFFFF:(r[0]-0x106)&0xFFFF;this.f|=AF|CF}else this.f&=~(AF|CF);
    this.s8(0,this.g8(0)&15);return null;
  case 0x90:return null;
  case 0x98:r[0]=(this.g8(0)&0x80?0xFF00:0)|this.g8(0);return null;
  case 0x99:r[2]=r[0]&0x8000?0xFFFF:0;return null;
  case 0x9A:this.push(this.s[1]);this.push(next);this.s[1]=o[0].s;this.ip=o[0].o;return null;
  case 0x9B:return null;
  case 0x9C:this.push(this.f&0x0FD5|0x0002);return null;
  case 0x9D:this.f=this.pop()&0x0FD5|0x0002;return null;
  case 0x9E:this.f=this.f&0xFF00|this.g8(4)&0xD5|2;return null;
  case 0x9F:this.s8(4,this.f&0xFF);return null;
  case 0xC2:case 0xC3:this.ip=this.pop();if(b===0xC2)r[4]=(r[4]+o[0].v)&0xFFFF;return null;
  case 0xCA:case 0xCB:this.ip=this.pop();this.s[1]=this.pop();if(b===0xCA)r[4]=(r[4]+o[0].v)&0xFFFF;return null;
  case 0xCC:this.int(3,next);return null;
  case 0xCD:this.int(o[0].v,next);return null;
  case 0xCE:if(this.f&OF)this.int(4,next);return null;
  case 0xCF:this.ip=this.pop();this.s[1]=this.pop();this.f=this.pop()&0x0FD5|2;return null;
  case 0xD7:this.s8(0,this.rb(this.seg>=0?this.s[this.seg]:this.s[3],r[3]+this.g8(0)));return null;
  case 0xF4:return {halt:true};
  case 0xF5:this.f^=CF;return null;
  case 0xF8:this.f&=~CF;return null;case 0xF9:this.f|=CF;return null;
  case 0xFA:this.f&=~IF;return null;case 0xFB:this.f|=IF;return null;
  case 0xFC:this.f&=~DF;return null;case 0xFD:this.f|=DF;return null;
  case 0xD4:{v=o.length?o[0].v:10;if(!v){this.ip=start;this.int(0,next);return {div:true}}var x=this.g8(0);this.s8(4,Math.floor(x/v));this.s8(0,x%v);this.szp(x%v,0);return null}
  case 0xD5:{v=o.length?o[0].v:10;var y=(this.g8(4)*v+this.g8(0))&255;r[0]=y;this.szp(y,0);return null}
  case 0xE4:case 0xE5:case 0xEC:case 0xED:{var port=this.get(o[1]);v=this.inPort?this.inPort(port):0xFF;if(w)v|=(this.inPort?this.inPort(port+1):0xFF)<<8;this.set(o[0],v);return null}
  case 0xE6:case 0xE7:case 0xEE:case 0xEF:if(this.outPort)this.outPort(this.get(o[0]),this.get(o[1]));return null;
  case 0xE8:this.push(next);this.ip=o[0].v;return null;
  case 0xE9:case 0xEB:this.ip=o[0].v;return null;
  case 0xEA:this.s[1]=o[0].s;this.ip=o[0].o;return null;
  case 0xE0:case 0xE1:case 0xE2:r[1]=(r[1]-1)&0xFFFF;
    if(r[1]&&(b===0xE2||(b===0xE1)===!!(this.f&ZF)))this.ip=o[0].v;return null;
  case 0xE3:if(!r[1])this.ip=o[0].v;return null;
  case 0x8D:{if(o[1].k!=='m')return this.bad(start);var e=this.ea(o[1]);r[o[0].n]=e.o;return null}
  case 0xC4:case 0xC5:{if(o[1].k!=='m')return this.bad(start);var f=this.ea(o[1]);r[o[0].n]=this.rw(f.s,f.o);this.s[b===0xC4?0:3]=this.rw(f.s,f.o+2);return null}
  case 0x8F:this.set(o[0],this.pop());return null;
  case 0x60:{var sp=r[4];[0,1,2,3].forEach(function(i){this.push(r[i])},this);this.push(sp);this.push(r[5]);this.push(r[6]);this.push(r[7]);return null} /* the 80286's PUSHA and POPA, PUSH immediate, LEAVE */
  case 0x61:r[7]=this.pop();r[6]=this.pop();r[5]=this.pop();this.pop();r[3]=this.pop();r[2]=this.pop();r[1]=this.pop();r[0]=this.pop();return null;
  case 0x68:this.push(this.rw(cs,start+pre+1));this.ip=(start+pre+3)&0xFFFF;return null;
  case 0x6A:{var bb=this.rb(cs,start+pre+1);this.push(bb&0x80?0xFF00|bb:bb);this.ip=(start+pre+2)&0xFFFF;return null}
  case 0xC9:r[4]=r[5];r[5]=this.pop();return null;
  }
  if(b>=0x40&&b<0x50){ /* INC DEC: the carry stays */
    var c0=this.f&CF;v=this.alu(b<0x48?0:5,r[b&7],1,1);this.flag(CF,c0);r[b&7]=v;return null;
  }
  if(b>=0x50&&b<0x58){this.push(b===0x54?(r[4]-2)&0xFFFF:r[b&7]);return null} /* the 80286 pushes SP as it was */
  if(b>=0x58&&b<0x60){r[b&7]=this.pop();return null}
  if(b>=0x70&&b<0x80){if(this.cond(b&15))this.ip=o[0].v;return null}
  if(b>=0x80&&b<0x84){var g=I.reg,x0=this.get(o[0]),y0=b===0x83?o[1].v&(o[0].w?0xFFFF:0xFF):this.get(o[1]);v=this.alu(g,x0,y0,o[0].w);if(g!==7)this.set(o[0],v);return null}
  if(b===0x84||b===0x85||b===0xA8||b===0xA9){this.alu(4,this.get(o[0]),this.get(o[1]),w);return null}
  if(b===0x86||b===0x87||b>=0x91&&b<=0x97){v=this.get(o[0]);this.set(o[0],this.get(o[1]));this.set(o[1],v);return null}
  if(b>=0x88&&b<=0x8C||b===0x8E||b>=0xA0&&b<=0xA3||b>=0xB0&&b<=0xBF||b===0xC6||b===0xC7){this.set(o[0],this.get(o[1]));return null}
  if(b>=0xA4&&b<=0xAF)return this.string(b,w,start);
  if(b>=0xD0&&b<=0xD3){this.set(o[0],this.shift(I.reg,this.get(o[0]),b<0xD2?1:this.g8(1),w));return null}
  if(b===0xC0||b===0xC1){ /* the 80286's shift by an immediate count */
    var self=this,dec=decode(function(i){return i===0?(w?0xD1:0xD0):self.rb(cs,start+pre+i)},0);
    var cnt=this.rb(cs,start+pre+dec.n);this.ip=(start+pre+dec.n+1)&0xFFFF;
    this.set(dec.o[0],this.shift(dec.reg,this.get(dec.o[0]),cnt,w));return null;
  }
  if(b===0xF6||b===0xF7)return this.group1(I,start,next);
  if(b===0xFE||b===0xFF){
    var gg=I.reg,d0=o[0];
    if(gg<2){var c1=this.f&CF;v=this.alu(gg?5:0,this.get(d0),1,w);this.flag(CF,c1);this.set(d0,v);return null}
    if(gg===2){v=this.get(d0);this.push(next);this.ip=v;return null}
    if(gg===4){this.ip=this.get(d0);return null}
    if(gg===6){this.push(this.get(d0));return null}
    if((gg===3||gg===5)&&d0.k==='m'){var t=this.ea(d0),no=this.rw(t.s,t.o),ns=this.rw(t.s,t.o+2);if(gg===3){this.push(this.s[1]);this.push(next)}this.s[1]=ns;this.ip=no;return null}
    return this.bad(start);
  }
  if(b>=0xD8&&b<=0xDF)return null; /* no 8087: nothing happens */
  return this.bad(start);
};
C.bad=function(start){this.ip=start;this.int(6,start);return null}; /* an opcode the 80286 does not have: interrupt 6, which the BIOS answers with an IRET */
C.group1=function(I,start,next){ /* TEST NOT NEG MUL IMUL DIV IDIV */
  var o=I.o,w=I.w,g=I.reg,r=this.r,v=this.get(o[0]),m=w?0xFFFF:0xFF,sb=w?0x8000:0x80,res;
  if(g===0||g===1){this.alu(4,v,this.get(o[1]||{k:'i',w:w,v:0}),w);return null}
  if(g===2){this.set(o[0],~v);return null}
  if(g===3){res=this.alu(5,0,v,w);this.set(o[0],res);this.flag(CF,v!==0);return null}
  function sx(x){return x&sb?x-(m+1):x}
  if(g===4||g===5){
    var a=w?r[0]:this.g8(0),p=g===4?a*v:sx(a)*sx(v);
    if(w){r[0]=p&0xFFFF;r[2]=(p>>>16)&0xFFFF;var hi=g===4?r[2]!==0:p!==sx(p&0xFFFF);this.flag(CF,hi);this.flag(OF,hi)}
    else{r[0]=p&0xFFFF;var hb=g===4?(p>>8&255)!==0:p!==sx(p&255);this.flag(CF,hb);this.flag(OF,hb)}
    return null;
  }
  var num=w?(r[2]*65536+r[0]):r[0],q,rem;
  if(g===7){num=w?(r[2]<<16|r[0]):(r[0]&0x8000?r[0]-0x10000:r[0]);v=sx(v)}
  if(v===0){this.int(0,start);return {div:true}}
  q=Math.trunc(num/v);rem=num-q*v;
  if(g===6?q>m:(q>(m>>1)||q<-(m>>1)-1)){this.int(0,start);return {div:true}} /* the 80286 points interrupt 0 at the DIV itself */
  if(w){r[0]=q&0xFFFF;r[2]=rem&0xFFFF}else{r[0]=(rem&255)<<8|q&255}
  return null;
};
C.string=function(b,w,start){ /* one pass of a string instruction; a REP prefix goes round again from the start, so T sees each */
  var r=this.r,n=w?2:1,d=this.f&DF?-n:n,src=this.seg>=0?this.s[this.seg]:this.s[3],rep=this.rep,op=b&0xFE;
  if(rep&&!r[1])return null;
  if(op===0xA4){if(w)this.ww(this.s[0],r[7],this.rw(src,r[6]));else this.wb(this.s[0],r[7],this.rb(src,r[6]));r[6]=(r[6]+d)&0xFFFF;r[7]=(r[7]+d)&0xFFFF}
  else if(op===0xA6){var x=w?this.rw(src,r[6]):this.rb(src,r[6]),y=w?this.rw(this.s[0],r[7]):this.rb(this.s[0],r[7]);this.alu(7,x,y,w);r[6]=(r[6]+d)&0xFFFF;r[7]=(r[7]+d)&0xFFFF}
  else if(op===0xAA){if(w)this.ww(this.s[0],r[7],r[0]);else this.wb(this.s[0],r[7],r[0]);r[7]=(r[7]+d)&0xFFFF}
  else if(op===0xAC){if(w)r[0]=this.rw(src,r[6]);else this.s8(0,this.rb(src,r[6]));r[6]=(r[6]+d)&0xFFFF}
  else if(op===0xAE){var z=w?this.rw(this.s[0],r[7]):this.rb(this.s[0],r[7]);this.alu(7,w?r[0]:this.g8(0),z,w);r[7]=(r[7]+d)&0xFFFF}
  if(rep){
    r[1]=(r[1]-1)&0xFFFF;
    var cmp=op===0xA6||op===0xAE,go=r[1]&&(!cmp||(rep===3)===!!(this.f&ZF));
    if(go)this.ip=start;
  }
  return null;
};

/* ---------- A: an instruction from its text ---------- */
var JNAMES={JO:0,JNO:1,JB:2,JC:2,JNAE:2,JNB:3,JAE:3,JNC:3,JZ:4,JE:4,JNZ:5,JNE:5,JBE:6,JNA:6,JA:7,JNBE:7,JS:8,JNS:9,JPE:10,JP:10,
  JPO:11,JNP:11,JL:12,JNGE:12,JGE:13,JNL:13,JLE:14,JNG:14,JG:15,JNLE:15};
var NOOP={DAA:0x27,DAS:0x2F,AAA:0x37,AAS:0x3F,NOP:0x90,CBW:0x98,CWD:0x99,WAIT:0x9B,PUSHF:0x9C,POPF:0x9D,SAHF:0x9E,LAHF:0x9F,
  MOVSB:0xA4,MOVSW:0xA5,CMPSB:0xA6,CMPSW:0xA7,STOSB:0xAA,STOSW:0xAB,LODSB:0xAC,LODSW:0xAD,SCASB:0xAE,SCASW:0xAF,INTO:0xCE,IRET:0xCF,
  XLAT:0xD7,HLT:0xF4,CMC:0xF5,CLC:0xF8,STC:0xF9,CLI:0xFA,STI:0xFB,CLD:0xFC,STD:0xFD,LOCK:0xF0,REP:0xF3,REPE:0xF3,REPZ:0xF3,REPNE:0xF2,REPNZ:0xF2,
  'ES:':0x26,'CS:':0x2E,'SS:':0x36,'DS:':0x3E};
function Bad(at){this.at=at}
/* line: what was typed; ip: where it goes. Returns the bytes, or throws Bad with the column DEBUG's ^ points to */
function assemble(line,ip){
  var s=line.toUpperCase(),i=0,out=[];
  function sp(){while(i<s.length&&/[\s\t]/.test(s.charAt(i)))i++}
  function fail(at){throw new Bad(at===undefined?i:at)}
  sp();
  var m0=i,mn='';
  while(i<s.length&&/[A-Z0-9:]/.test(s.charAt(i)))mn+=s.charAt(i++);
  if(!mn)fail();
  if(/^(ES|CS|SS|DS):$/.test(mn)){out.push(NOOP[mn]);sp();if(i>=s.length)return out;m0=i;mn='';while(i<s.length&&/[A-Z0-9]/.test(s.charAt(i)))mn+=s.charAt(i++)}
  if(/^(REP|REPE|REPZ|REPNE|REPNZ|LOCK)$/.test(mn)){
    out.push(NOOP[mn]);sp();if(i>=s.length)return out;
    m0=i;mn='';while(i<s.length&&/[A-Z0-9]/.test(s.charAt(i)))mn+=s.charAt(i++);
  }
  sp();
  if(mn==='DB'||mn==='DW')return out.concat(data(mn==='DW'));
  var ops=[],starts=[];
  while(i<s.length){
    if(s.charAt(i)===';')break;
    starts.push(i);ops.push(operand());sp();
    if(i<s.length&&s.charAt(i)===','){i++;sp();if(i>=s.length)fail();continue}
    if(i<s.length&&s.charAt(i)!==';')fail();
    break;
  }
  function data(word){
    var B=[];
    for(;;){
      sp();if(i>=s.length)break;
      var q=line.charAt(i);
      if(q==="'"||q==='"'){
        var j=line.indexOf(q,i+1);if(j<0)fail(line.length);
        for(var k=i+1;k<j;k++)B.push(line.charCodeAt(k)&255);
        i=j+1;
      }else{
        var h=/^[0-9A-F]+/.exec(s.slice(i));if(!h)fail();
        var v=parseInt(h[0],16);if(h[0].length>(word?4:2)&&parseInt(h[0].slice(0,-(word?4:2)),16))fail(i+h[0].length-1);
        i+=h[0].length;B.push(v&255);if(word)B.push(v>>8&255);
      }
      sp();if(i<s.length){if(s.charAt(i)!==',')fail();i++}
    }
    return B;
  }
  function num(){var h=/^[0-9A-F]+/.exec(s.slice(i));if(!h)fail();i+=h[0].length;if(h[0].replace(/^0+/,'').length>4)fail(i-1);return parseInt(h[0],16)}
  function operand(){ /* a register, a number, a far address, or memory with its size */
    var size=null,far=false,seg=-1,t,st=i;
    for(;;){
      t=/^(BYTE PTR|BYTE|BY|WORD PTR|WORD|WO|DWORD PTR|FAR PTR|FAR|NEAR PTR|NEAR|SHORT)\b/.exec(s.slice(i));
      if(!t)break;
      if(/^B/.test(t[1]))size=0;else if(/^W/.test(t[1]))size=1;else if(/^(F|D)/.test(t[1]))far=true;else if(t[1]==='SHORT')far='short';else far='near';
      i+=t[1].length;sp();
    }
    t=/^(ES|CS|SS|DS):/.exec(s.slice(i));
    if(t){seg=['ES','CS','SS','DS'].indexOf(t[1]);i+=3;sp()}
    if(s.charAt(i)==='['){
      var base=[],d=0,dir=true,sign=1;i++;
      for(;;){
        sp();
        var c=s.charAt(i);
        if(c===']'){i++;sp();if(s.charAt(i)==='['){i++;continue}break}
        if(c==='+'){sign=1;i++;continue}
        if(c==='-'){sign=-1;i++;continue}
        var rg=/^(BX|BP|SI|DI)\b/.exec(s.slice(i));
        if(rg){if(sign<0)fail();base.push(rg[1]);i+=2;continue}
        if(/[0-9A-F]/.test(c)){d+=sign*num();continue}
        fail();
      }
      base.sort();
      var key=base.join('+'),rm={'BX+SI':0,'BX+DI':1,'BP+SI':2,'BP+DI':3,SI:4,DI:5,BP:6,BX:7}[key];
      if(key==='SI+BX'||key==='DI+BX'||key==='SI+BP'||key==='DI+BP')rm={'SI+BX':0,'DI+BX':1,'SI+BP':2,'DI+BP':3}[key];
      if(base.length&&rm===undefined)fail(st);
      if(base.length)dir=false;
      return {k:'m',w:size,rm:dir?6:rm,dir:dir,d:d&0xFFFF,ds:d,seg:seg,far:far===true,st:st};
    }
    if(seg>=0)fail();
    var r=/^(AL|CL|DL|BL|AH|CH|DH|BH|AX|CX|DX|BX|SP|BP|SI|DI|ES|CS|SS|DS)\b/.exec(s.slice(i));
    if(r){i+=2;var x=R8.indexOf(r[1]);if(x>=0)return {k:'r',w:0,n:x};x=R16.indexOf(r[1]);if(x>=0)return {k:'r',w:1,n:x};return {k:'s',n:SR.indexOf(r[1])}}
    if(/[0-9A-F]/.test(s.charAt(i))){
      var v=num();sp();
      if(s.charAt(i)===':'){i++;sp();return {k:'f',s:v,o:num()}}
      return {k:'i',v:v,jmp:far,st:st};
    }
    fail();
  }
  var A=ops[0],B=ops[1],n=ops.length;
  function bad(k){fail(k===undefined?m0:starts[k]!==undefined?starts[k]:i)}
  function pre(o){if(o&&o.k==='m'&&o.seg>=0)out.push([0x26,0x2E,0x36,0x3E][o.seg])}
  function modrm(o,reg){ /* the ModR/M byte for o, with reg in the middle */
    if(o.k==='r')return [0xC0|reg<<3|o.n];
    if(o.dir)return [reg<<3|6,o.d&255,o.d>>8&255];
    var ds=o.ds;
    if(ds===0&&o.rm!==6)return [reg<<3|o.rm];
    if(ds>=-128&&ds<=127)return [0x40|reg<<3|o.rm,ds&255];
    return [0x80|reg<<3|o.rm,o.d&255,o.d>>8&255];
  }
  function size(o,other){ /* a memory operand's size: given, or from the register beside it */
    if(o.k==='r')return o.w;
    if(o.w!==null&&o.w!==undefined)return o.w;
    if(other&&other.k==='r')return other.w;
    if(other&&other.k==='s')return 1;
    return null;
  }
  function emit(){pre(A&&A.k==='m'?A:B);out=out.concat([].slice.call(arguments).reduce(function(a,x){return a.concat(x)},[]));return out}
  function rel(target,len){return (target-((ip+out.length+len)&0xFFFF))}
  function imm(v,w){return w?[v&255,v>>8&255]:[v&255]}
  if(NOOP[mn]!==undefined&&!/^(ES|CS|SS|DS):$/.test(mn)){if(n)bad(0);return out.concat([NOOP[mn]])}
  var ai=ALU.indexOf(mn);
  if(ai>=0){
    if(n!==2)bad(n);
    if(B.k==='i'){
      var w=size(A,null);if(w===null)bad(0);
      if(!w&&B.v>0xFF)bad(1);
      if(A.k==='r'&&A.n===0)return emit([ai<<3|4|w],imm(B.v,w));
      if(w&&(B.v<=0x7F||B.v>=0xFF80))return emit([0x83],modrm(A,ai),[B.v&255]);
      return emit([0x80|w],modrm(A,ai),imm(B.v,w));
    }
    if(A.k==='r'&&B.k==='r'){if(B.w!==A.w)bad(1);return emit([ai<<3|A.w],modrm(A,B.n))} /* two registers: the first in r/m, no D bit, as DEBUG's DEBASM.ASM builds it (ADD DL,BL is 00 DA) */
    if(A.k==='r'&&B.k==='m'){var w2=A.w;if(B.w!=null&&B.w!==w2)bad(1);return emit([ai<<3|2|w2],modrm(B,A.n))}
    if(A.k==='m'&&B.k==='r'){if(A.w!=null&&A.w!==B.w)bad(0);return emit([ai<<3|B.w],modrm(A,B.n))}
    bad(0);
  }
  if(mn==='MOV'){
    if(n!==2)bad(n);
    if(A.k==='s'&&(B.k==='r'&&B.w||B.k==='m'))return emit([0x8E],modrm(B,A.n));
    if(B.k==='s'&&(A.k==='r'&&A.w||A.k==='m'))return emit([0x8C],modrm(A,B.n));
    if(A.k==='r'&&B.k==='i'){if(!A.w&&B.v>0xFF)bad(1);return emit([0xB0|A.w<<3|A.n],imm(B.v,A.w))}
    if(A.k==='m'&&B.k==='i'){var w3=size(A,null);if(w3===null)bad(0);if(!w3&&B.v>0xFF)bad(1);return emit([0xC6|w3],modrm(A,0),imm(B.v,w3))}
    if(A.k==='r'&&A.n===0&&B.k==='m'&&B.dir&&(B.w==null||B.w===A.w))return emit([0xA0|A.w],[B.d&255,B.d>>8]);
    if(B.k==='r'&&B.n===0&&A.k==='m'&&A.dir&&(A.w==null||A.w===B.w))return emit([0xA2|B.w],[A.d&255,A.d>>8]);
    if(A.k==='r'&&B.k==='r'){if(B.w!==A.w)bad(1);return emit([0x88|A.w],modrm(A,B.n))} /* MOV DL,BL is 88 DA, as MS-DOS 3.30's DEBUG assembles it */
    if(A.k==='r'&&B.k==='m'){if(B.w!=null&&B.w!==A.w)bad(1);return emit([0x8A|A.w],modrm(B,A.n))}
    if(A.k==='m'&&B.k==='r'){if(A.w!=null&&A.w!==B.w)bad(0);return emit([0x88|B.w],modrm(A,B.n))}
    bad(0);
  }
  if(mn==='TEST'){
    if(n!==2)bad(n);
    if(B.k==='i'){var w4=size(A,null);if(w4===null)bad(0);if(A.k==='r'&&A.n===0)return emit([0xA8|w4],imm(B.v,w4));return emit([0xF6|w4],modrm(A,0),imm(B.v,w4))}
    if(A.k==='r'&&(B.k==='r'||B.k==='m'))return emit([0x84|A.w],modrm(B,A.n));
    if(A.k==='m'&&B.k==='r')return emit([0x84|B.w],modrm(A,B.n));
    bad(0);
  }
  if(mn==='XCHG'){
    if(n!==2)bad(n);
    if(A.k==='r'&&B.k==='r'&&A.w&&B.w&&(A.n===0||B.n===0))return emit([0x90|(A.n||B.n)]);
    if(A.k==='r'&&(B.k==='r'||B.k==='m'))return emit([0x86|A.w],modrm(B,A.n));
    if(A.k==='m'&&B.k==='r')return emit([0x86|B.w],modrm(A,B.n));
    bad(0);
  }
  if(mn==='INC'||mn==='DEC'){
    if(n!==1)bad(n);var g=mn==='DEC'?1:0;
    if(A.k==='r'&&A.w)return emit([(g?0x48:0x40)|A.n]);
    var w5=size(A,null);if(w5===null||A.k!=='r'&&A.k!=='m')bad(0);return emit([0xFE|w5],modrm(A,g));
  }
  if(mn==='PUSH'||mn==='POP'){
    if(n!==1)bad(n);var po=mn==='POP';
    if(A.k==='r'&&A.w)return emit([(po?0x58:0x50)|A.n]);
    if(A.k==='s')return emit([A.n<<3|(po?7:6)]);
    if(A.k==='m')return emit(po?[0x8F]:[0xFF],modrm(A,po?0:6));
    bad(0);
  }
  var g1=['NOT','NEG','MUL','IMUL','DIV','IDIV'].indexOf(mn);
  if(g1>=0){if(n!==1)bad(n);var w6=size(A,null);if(w6===null||A.k!=='r'&&A.k!=='m')bad(0);return emit([0xF6|w6],modrm(A,g1+2))}
  var sh=SHF.indexOf(mn);if(mn==='SAL')sh=4;
  if(sh>=0&&mn!=='???'){
    if(n!==2)bad(n);var w7=size(A,null);if(w7===null)bad(0);
    if(B.k==='i'&&B.v===1)return emit([0xD0|w7],modrm(A,sh));
    if(B.k==='r'&&!B.w&&B.n===1)return emit([0xD2|w7],modrm(A,sh));
    bad(1);
  }
  if(JNAMES[mn]!==undefined||/^(LOOP|LOOPZ|LOOPE|LOOPNZ|LOOPNE|JCXZ)$/.test(mn)){
    if(n!==1||A.k!=='i')bad(0);
    var opc=JNAMES[mn]!==undefined?0x70|JNAMES[mn]:{LOOPNZ:0xE0,LOOPNE:0xE0,LOOPZ:0xE1,LOOPE:0xE1,LOOP:0xE2,JCXZ:0xE3}[mn],d8=rel(A.v,2);
    if(d8<-128||d8>127)bad(0);
    return emit([opc,d8&255]);
  }
  if(mn==='JMP'||mn==='CALL'){
    if(n!==1)bad(n);var cl=mn==='CALL';
    if(A.k==='f')return emit([cl?0x9A:0xEA],imm(A.o,1),imm(A.s,1));
    if(A.k==='i'){
      if(!cl&&A.jmp!=='near'){var d1=rel(A.v,2);if(d1>=-128&&d1<=127)return emit([0xEB,d1&255]);if(A.jmp==='short')bad(0)}
      return emit([cl?0xE8:0xE9],imm(rel(A.v,3)&0xFFFF,1));
    }
    if(A.k==='r'&&A.w)return emit([0xFF],modrm(A,cl?2:4));
    if(A.k==='m')return emit([0xFF],modrm(A,(cl?2:4)+(A.far?1:0)));
    bad(0);
  }
  if(mn==='RET'||mn==='RETF'){
    var f=mn==='RETF';if(!n)return emit([f?0xCB:0xC3]);
    if(n===1&&A.k==='i')return emit([f?0xCA:0xC2],imm(A.v,1));bad(0);
  }
  if(mn==='INT'){if(n!==1||A.k!=='i'||A.v>0xFF)bad(0);return emit(A.v===3?[0xCC]:[0xCD,A.v])}
  if(mn==='AAM'||mn==='AAD'){return emit([mn==='AAM'?0xD4:0xD5,n?A.v&255:10])}
  if(mn==='LEA'||mn==='LDS'||mn==='LES'){
    if(n!==2||A.k!=='r'||!A.w||B.k!=='m')bad(n!==2?n:A.k!=='r'?0:1);
    return emit([{LEA:0x8D,LDS:0xC5,LES:0xC4}[mn]],modrm(B,A.n));
  }
  if(mn==='IN'){
    if(n!==2||A.k!=='r'||A.n!==0)bad(0);
    if(B.k==='i')return emit([0xE4|A.w,B.v&255]);
    if(B.k==='r'&&B.w&&B.n===2)return emit([0xEC|A.w]);bad(1);
  }
  if(mn==='OUT'){
    if(n!==2||B.k!=='r'||B.n!==0)bad(1);
    if(A.k==='i')return emit([0xE6|B.w,A.v&255]);
    if(A.k==='r'&&A.w&&A.n===2)return emit([0xEE|B.w]);bad(0);
  }
  if(mn==='ESC'){if(n!==2||A.k!=='i')bad(0);return emit([0xD8|A.v>>3&7],modrm(B.k==='r'?{k:'r',n:B.n}:B,A.v&7))}
  fail(m0);
}
P.dos.cpu={Cpu:Cpu,text:text,assemble:assemble,Bad:Bad,hx:hx,flags:{CF:CF,PF:PF,AF:AF,ZF:ZF,SF:SF,TF:TF,IF:IF,DF:DF,OF:OF}};
});
