/* PHOSPHOR-9 terminal: machine "cpm-1982", the processor. An Intel 8080, all 256 operation codes, flags as the 8080
   sets them (Intel's 8080 Microcomputer Systems User's Manual, 1975): the auxiliary carry of a subtraction is the
   carry out of bit 3 of the sum with the complement, ANA sets it from bit 3 of the two operands, and the codes the
   8080 leaves undefined do what the chip does with them (NOP, JMP, RET, CALL). The S-100 box's Z80 runs 8080 code
   the same way, and CP/M 2.2 and its programs are 8080 code.
   P.i8080(mem, traps) gives a processor on a 64K Uint8Array; traps: a Uint8Array of 65536 flags, the addresses where
   run() stops before an instruction, for the BDOS and BIOS, which are not 8080 code here.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var PAR=new Uint8Array(256); /* even parity: P set */
for(var i=0;i<256;i++){var b=i,n=0;while(b){n+=b&1;b>>=1}PAR[i]=n&1?0:1}
P.i8080=function(M,T){
  var R=new Uint8Array(8); /* B C D E H L (M) A, as the operation codes number them */
  var c={pc:0,sp:0,s:0,z:0,ac:0,p:0,cy:0,halted:false,R:R};
  function hl(){return R[4]<<8|R[5]}
  function get(r){return r===6?M[R[4]<<8|R[5]]:R[r]}
  function set(r,v){if(r===6)M[R[4]<<8|R[5]]=v;else R[r]=v}
  function szp(v){c.s=v>>7;c.z=v?0:1;c.p=PAR[v]}
  function imm(){var v=M[c.pc];c.pc=(c.pc+1)&65535;return v}
  function imm16(){var v=M[c.pc]|M[(c.pc+1)&65535]<<8;c.pc=(c.pc+2)&65535;return v}
  function rd16(a){return M[a]|M[(a+1)&65535]<<8}
  function wr16(a,v){M[a]=v&255;M[(a+1)&65535]=v>>8}
  function push(v){c.sp=(c.sp-2)&65535;wr16(c.sp,v)}
  function pop(){var v=rd16(c.sp);c.sp=(c.sp+2)&65535;return v}
  function flags(){return c.s<<7|c.z<<6|c.ac<<4|c.p<<2|2|c.cy}
  function setFlags(f){c.s=f>>7&1;c.z=f>>6&1;c.ac=f>>4&1;c.p=f>>2&1;c.cy=f&1}
  function rp(i){return i===3?c.sp:R[i*2]<<8|R[i*2+1]} /* BC DE HL SP */
  function setRp(i,v){v&=65535;if(i===3)c.sp=v;else{R[i*2]=v>>8;R[i*2+1]=v&255}}
  function alu(op,v){
    var a=R[7],r,k;
    switch(op){
      case 0:case 1: /* ADD ADC */
        k=op===1?c.cy:0;r=a+v+k;c.ac=((a&15)+(v&15)+k)>15?1:0;c.cy=r>255?1:0;R[7]=r&255;szp(R[7]);return;
      case 2:case 3:case 7: /* SUB SBB CMP: A plus the complement plus the inverted borrow */
        k=op===3?c.cy:0;r=a-v-k;c.ac=((a&15)+(~v&15)+(1-k))>15?1:0;c.cy=r<0?1:0;r&=255;szp(r);if(op!==7)R[7]=r;return;
      case 4:r=a&v;c.ac=((a|v)&8)?1:0;c.cy=0;R[7]=r;szp(r);return; /* ANA */
      case 5:r=a^v;c.ac=0;c.cy=0;R[7]=r;szp(r);return; /* XRA */
      case 6:r=a|v;c.ac=0;c.cy=0;R[7]=r;szp(r);return; /* ORA */
    }
  }
  function cond(k){
    switch(k){case 0:return !c.z;case 1:return !!c.z;case 2:return !c.cy;case 3:return !!c.cy;
      case 4:return !c.p;case 5:return !!c.p;case 6:return !c.s;default:return !!c.s}
  }
  function step(){
    var op=M[c.pc],v,r,a;
    c.pc=(c.pc+1)&65535;
    if(op>=64&&op<128){if(op===118){c.halted=true;c.pc=(c.pc-1)&65535;return}set(op>>3&7,get(op&7));return} /* MOV; HLT waits for an interrupt that never comes */
    if(op>=128&&op<192){alu(op>>3&7,get(op&7));return}
    switch(op){
      case 0:case 8:case 16:case 24:case 32:case 40:case 48:case 56:return; /* NOP */
      case 1:case 17:case 33:case 49:setRp(op>>4,imm16());return; /* LXI */
      case 2:M[rp(0)]=R[7];return;case 18:M[rp(1)]=R[7];return; /* STAX */
      case 34:wr16(imm16(),hl());return; /* SHLD */
      case 50:M[imm16()]=R[7];return; /* STA */
      case 3:case 19:case 35:case 51:setRp(op>>4,rp(op>>4)+1);return; /* INX */
      case 11:case 27:case 43:case 59:setRp(op>>4,rp(op>>4)-1);return; /* DCX */
      case 4:case 12:case 20:case 28:case 36:case 44:case 52:case 60: /* INR */
        r=(get(op>>3&7)+1)&255;set(op>>3&7,r);c.ac=(r&15)===0?1:0;szp(r);return;
      case 5:case 13:case 21:case 29:case 37:case 45:case 53:case 61: /* DCR */
        r=(get(op>>3&7)-1)&255;set(op>>3&7,r);c.ac=(r&15)===15?0:1;szp(r);return;
      case 6:case 14:case 22:case 30:case 38:case 46:case 54:case 62:set(op>>3&7,imm());return; /* MVI */
      case 7:a=R[7];c.cy=a>>7;R[7]=(a<<1|c.cy)&255;return; /* RLC */
      case 15:a=R[7];c.cy=a&1;R[7]=a>>1|c.cy<<7;return; /* RRC */
      case 23:a=R[7];r=c.cy;c.cy=a>>7;R[7]=(a<<1|r)&255;return; /* RAL */
      case 31:a=R[7];r=c.cy;c.cy=a&1;R[7]=a>>1|r<<7;return; /* RAR */
      case 39: /* DAA */
        a=R[7];v=0;r=c.cy;
        if((a&15)>9||c.ac)v|=6;
        if(a>>4>9||c.cy||(a>>4>=9&&(a&15)>9)){v|=0x60;r=1}
        c.ac=((a&15)+(v&15))>15?1:0;a=(a+v)&255;R[7]=a;c.cy=r;szp(a);return;
      case 47:R[7]^=255;return; /* CMA */
      case 55:c.cy=1;return; /* STC */
      case 63:c.cy^=1;return; /* CMC */
      case 9:case 25:case 41:case 57:r=hl()+rp(op>>4);c.cy=r>65535?1:0;setRp(2,r);return; /* DAD */
      case 10:R[7]=M[rp(0)];return;case 26:R[7]=M[rp(1)];return; /* LDAX */
      case 42:setRp(2,rd16(imm16()));return; /* LHLD */
      case 58:R[7]=M[imm16()];return; /* LDA */
      case 192:case 200:case 208:case 216:case 224:case 232:case 240:case 248:if(cond(op>>3&7))c.pc=pop();return; /* Rcc */
      case 201:case 217:c.pc=pop();return; /* RET */
      case 193:case 209:case 225:setRp(op>>4&3,pop());return; /* POP */
      case 241:v=pop();setFlags(v&255);R[7]=v>>8;return; /* POP PSW */
      case 197:case 213:case 229:push(rp(op>>4&3));return; /* PUSH */
      case 245:push(R[7]<<8|flags());return; /* PUSH PSW */
      case 194:case 202:case 210:case 218:case 226:case 234:case 242:case 250:v=imm16();if(cond(op>>3&7))c.pc=v;return; /* Jcc */
      case 195:case 203:c.pc=imm16();return; /* JMP */
      case 196:case 204:case 212:case 220:case 228:case 236:case 244:case 252:v=imm16();if(cond(op>>3&7)){push(c.pc);c.pc=v}return; /* Ccc */
      case 205:case 221:case 237:case 253:v=imm16();push(c.pc);c.pc=v;return; /* CALL */
      case 198:case 206:case 214:case 222:case 230:case 238:case 246:case 254:alu(op>>3&7,imm());return; /* ADI ... CPI */
      case 199:case 207:case 215:case 223:case 231:case 239:case 247:case 255:push(c.pc);c.pc=op&56;return; /* RST */
      case 211:imm();return; /* OUT: nothing is listening */
      case 219:imm();R[7]=255;return; /* IN: an empty bus reads all ones */
      case 227:v=rd16(c.sp);wr16(c.sp,hl());setRp(2,v);return; /* XTHL */
      case 233:c.pc=hl();return; /* PCHL */
      case 235:v=hl();setRp(2,rp(1));setRp(1,v);return; /* XCHG */
      case 243:case 251:return; /* DI EI */
      case 249:c.sp=hl();return; /* SPHL */
    }
  }
  c.run=function(n){ /* up to n instructions; stops at a trap (true) or a halt */
    for(var i=0;i<n;i++){
      if(T[c.pc])return true;
      if(c.halted)return false;
      step();
    }
    return false;
  };
  c.push=push;c.pop=pop;c.flags=flags;c.setFlags=setFlags;c.rp=rp;c.setRp=setRp;c.rd16=rd16;c.wr16=wr16;
  return c;
};
P.setup(function(){}); /* notes the file as loaded */
})(window.Phosphor);
