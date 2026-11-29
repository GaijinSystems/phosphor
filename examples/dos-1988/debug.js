/* PHOSPHOR-9 terminal: machine "dos-1988", DEBUG, MS-DOS 3.30's debugger, on the processor in x86.js.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   Its commands, their forms and messages are those of MS-DOS 4.0's DEBUG (DEBUG.ASM, DEBCOM1-3.ASM, DEBMES.ASM), the
   nearest published: A C D E F G H I L M N O P Q R S T U W. Errors point at where the line went wrong with ^ Error, and
   R's own are br, bf and df Error; bp Error is more than ten breakpoints. A program run with G, T or P has MS-DOS's
   console calls and the PC's BIOS behind it: what it writes comes up here, and what it reads is typed here. ^C at
   DEBUG's prompt gives a new prompt; while a program runs, DOS sees a ^C only when the program next calls it for the
   console, and DEBUG then stops the program there and shows its registers (CONTC). A program that never calls DOS
   cannot be stopped: the PC has to be started again, as it did. When a program ends, Program terminated normally, and
   the registers are as they were before it ran.
   The same machinery runs a program typed at COMMAND's prompt (P.dos.exec): MS-DOS's EXEC loads it as MS-DOS 2.0's
   EXEC.ASM does (an MZ header makes it an .EXE whatever its name; a .COM is read in up to 64K-1 bytes, and one that
   fills all of that does not fit), no DEBUG between it and DOS. When it ends COMMAND comes back; ^C at a console call
   shows ^C and goes to INT 23, which ends the program unless it has taken INT 23 itself; INT 3 is an IRET; a divide
   overflow says so and ends it. */
Phosphor.setup(function(P){
'use strict';
var X=P.dos.cpu,hx=X.hx,FL=X.flags;
var DOSSEG=0x0273,BIOS=0xF000;
/* Where things go in memory, with this PC's CONFIG.SYS (FILES=20, BUFFERS=20, COMMAND /P) and AUTOEXEC.BAT: MS-DOS 3.30
   so set up puts a program typed at the prompt at 0E11, and DEBUG's own program at 11F8, or at 120F when DEBUG is given
   a file to load (all three seen on a real MS-DOS 3.30 under qemu) */
var EXSEG=0x0E11,EXENV=0x0E03,DBG=0x0D31; /* a program run from the prompt: its PSP and environment; COMMAND's resident part, whose handlers DEBUG's stand in for (where, unverified) */
/* where the interrupts go: the BIOS's own entry points (the IBM PC's, which every compatible kept), and DOS's */
var VEC={0x00:[DOSSEG,0x1400,'div'],0x03:[DBG,0x0400,'brk'],0x05:[BIOS,0xFF54],0x10:[BIOS,0xF065,'video'],0x11:[BIOS,0xF84D,'equip'],
  0x12:[BIOS,0xF841,'mem'],0x13:[BIOS,0xEC59,'disk'],0x14:[BIOS,0xE739,'serial'],0x15:[BIOS,0xF859,'misc'],0x16:[BIOS,0xE82E,'kbd'],
  0x17:[BIOS,0xEFD2,'lpt'],0x1A:[BIOS,0xFE6E,'clock'],0x20:[DOSSEG,0x1420,'end'],0x21:[DOSSEG,0x1460,'dos'],0x22:[DBG,0x0300,'end'],
  0x23:[DBG,0x0310,'brk23'],0x24:[DOSSEG,0x1480,'crit'],0x27:[DOSSEG,0x14A0,'end'],0x28:[DOSSEG,0x14C0],0x2F:[DOSSEG,0x14E0,'mux']};
var REGS=['AX','BX','CX','DX','SP','BP','SI','DI','DS','ES','SS','CS','IP'],RI={AX:0,BX:3,CX:1,DX:2,SP:4,BP:5,SI:6,DI:7};
var FLAGS=[[FL.OF,'OV','NV'],[FL.DF,'DN','UP'],[FL.IF,'EI','DI'],[FL.SF,'NG','PL'],[FL.ZF,'ZR','NZ'],[FL.AF,'AC','NA'],[FL.PF,'PE','PO'],[FL.CF,'CY','NC']];
var running=null; /* the session whose program is running, for ^C */
P.onInterrupt=(function(was){return function(trap){
  if(running&&running.busy){running.brk=true;return ''} /* the line is DOS's to read: nothing shows until it does */
  return was?was(trap):null;
}})(P.onInterrupt);

P.dos.debug=function(N,raw,EX){
  var SEG=EX?EXSEG:N.length?0x120F:0x11F8; /* where the program goes: after DEBUG (further on when it was named to DEBUG), or where COMMAND puts it (EX: run from the prompt) */
  var c=new X.Cpu(),m=c.m,R=c.r,S=c.s,name=null,bps=[];
  var dump={s:SEG,o:0x100},un={s:SEG,o:0x100},asm={s:SEG,o:0x100},cmos=0;
  var me={busy:false,brk:false},cur='',quit=false;
  function setup(){
    for(var i=0;i<256;i++){c.ww(0,i*4,0xFF53);c.ww(0,i*4+2,BIOS)}
    m[c.lin(BIOS,0xFF53)]=0xCF; /* the BIOS's IRET for interrupts nobody takes */
    c.hooks={};
    Object.keys(VEC).forEach(function(n){var v=VEC[n];c.ww(0,n*4,v[1]);c.ww(0,n*4+2,v[0]);m[c.lin(v[0],v[1])]=0xCF;if(v[2])c.hooks[c.lin(v[0],v[1])]=v[2]});
    c.ww(0,0x413,640); /* the BIOS data area: 640K, a CGA's 80 columns, COM1 and COM2 */
    c.ww(0,0x400,0x3F8);c.ww(0,0x402,0x2F8);c.ww(0,0x408,0x378);c.ww(0,0x410,0x4463);c.ww(0,0x44A,80);
    var date='06/10/85';for(var j=0;j<8;j++)m[0xFFFF5+j]=date.charCodeAt(j); /* the AT's BIOS date */
    m[0xFFFFE]=0xFC;
    psp(SEG);
    S[0]=S[1]=S[2]=S[3]=SEG;c.ip=0x100;R[4]=0xFFEE;c.f=0x0202;
    c.inPort=inPort;c.outPort=function(p,v){if(p===0x70)cmos=v&0x7F};
  }
  function psp(seg){ /* the program segment prefix DEBUG makes */
    var b=[0xCD,0x20,0x00,0xA0,0x00,0x9A,0xF0,0xFE,0x1D,0xF0];
    b.forEach(function(x,i){c.wb(seg,i,x)});
    c.ww(seg,0x0A,0x0300);c.ww(seg,0x0C,DBG);c.ww(seg,0x0E,0x0310);c.ww(seg,0x10,DBG);c.ww(seg,0x12,0x1480);c.ww(seg,0x14,DOSSEG);
    c.ww(seg,0x16,DBG);[1,1,1,0,2,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,0xFF].forEach(function(x,i){c.wb(seg,0x18+i,x)});
    c.ww(seg,0x2C,EXENV);c.ww(seg,0x2E,0xFFEE);c.ww(seg,0x30,seg);c.ww(seg,0x32,20);c.ww(seg,0x34,0x18);c.ww(seg,0x36,seg);
    c.ww(seg,0x38,0xFFFF);c.ww(seg,0x3A,0xFFFF);
    c.wb(seg,0x50,0xCD);c.wb(seg,0x51,0x21);c.wb(seg,0x52,0xCB);
    fcb(seg,0x5C,'');fcb(seg,0x6C,'');c.wb(seg,0x80,0);c.wb(seg,0x81,0x0D);
  }
  function fcb(seg,at,nm){ /* a drive and a name in eight and three, as DOS's parse puts it in an FCB */
    var d=0,x=nm.toUpperCase();if(/^[A-Z]:/.test(x)){d=x.charCodeAt(0)-64;x=x.slice(2)}
    x=x.replace(/^.*\\/,'');var n=P.fcb.name11(x.toLowerCase());
    c.wb(seg,at,d);for(var i=0;i<11;i++)c.wb(seg,at+1+i,n.charCodeAt(i));
  }
  function inPort(p){
    if(p===0x71){var n=new Date(),v=[n.getSeconds(),0,n.getMinutes(),0,n.getHours(),0,n.getDay()+1,n.getDate(),n.getMonth()+1,P.now().getFullYear()%100][cmos];
      return v===undefined?0:((v/10|0)<<4|v%10)} /* the AT's clock chip counts in BCD */
    if(p===0x21)return 0xB8;if(p===0xA1)return 0x8D;if(p===0x61)return 0x30;if(p===0x60)return 0x1C;
    if(p>=0x40&&p<=0x42)return Math.floor(Math.random()*256);
    if(p===0x3FD||p===0x2FD)return 0x60;if(p===0x3DA)return Math.random()<.5?9:0;
    return 0xFF;
  }

  /* ---------- the glass ---------- */
  function say(t){P.typeLine(t)}
  function err(at){say(' '.repeat(at)+'^ Error')}
  function flags(){return FLAGS.map(function(f){return c.f&f[0]?f[1]:f[2]}).join(' ')}
  function rget(k){return k==='IP'?c.ip:k.length===2&&RI[k]!==undefined?R[RI[k]]:S[['ES','CS','SS','DS'].indexOf(k)]}
  function rset(k,v){if(k==='IP')c.ip=v;else if(RI[k]!==undefined)R[RI[k]]=v;else S[['ES','CS','SS','DS'].indexOf(k)]=v}
  function regs(){
    var a=REGS.slice(0,8).map(function(k){return k+'='+hx(rget(k))}).join('  '),b=REGS.slice(8).map(function(k){return k+'='+hx(rget(k))}).join('  ');
    say(a);say(b+'   '+flags());
    var I=c.decodeAt(S[1],c.ip),t=X.text(I),L=line(S[1],c.ip,I,t),mo=I.o.filter(function(o){return o.k==='m'})[0];
    if(mo){ /* the memory operand, and what is there now: DS:0000=CD */
      c.seg=-1; /* the instruction just run's segment override is not the next one's */
      var e=c.ea(mo),wd=mo.w;
      L=L.padEnd(32+35)+['ES','CS','SS','DS'][e.sn]+':'+hx(e.o)+'='+(wd?hx(c.rw(e.s,e.o)):hx(c.rb(e.s,e.o),2));
    }
    say(L.trimEnd());
    un={s:S[1],o:c.ip};
  }
  function line(s,o,I,t){ /* 11F8:0100 B80100        MOV     AX,0001 */
    var b='';for(var i=0;i<I.n;i++)b+=hx(c.rb(s,o+i),2);
    var l=hx(s)+':'+hx(o)+' '+b.padEnd(14)+t.mn;
    return t.ops?l.padEnd(l.length+8-(t.mn.length%8))+t.ops:l;
  }

  /* ---------- what a command line holds ---------- */
  function Bad(at){this.at=at}
  function Line(l){this.s=l.toUpperCase();this.i=0;this.raw=l}
  Line.prototype={
    sp:function(){while(this.i<this.s.length&&/[ \t,]/.test(this.s.charAt(this.i)))this.i++},
    end:function(){this.sp();return this.i>=this.s.length},
    fail:function(at){throw new Bad(at===undefined?this.i:at)},
    hex:function(max){
      this.sp();var t=/^[0-9A-F]+/.exec(this.s.slice(this.i));
      if(!t)this.fail();
      var v=t[0].replace(/^0+(?=.)/,'');
      if(v.length>(max||4))this.fail(this.i+t[0].length-1);
      this.i+=t[0].length;return parseInt(v,16);
    },
    addr:function(seg){ /* [segment:]offset; a segment by its register too */
      this.sp();var t=/^(CS|DS|ES|SS):/.exec(this.s.slice(this.i));
      if(t){this.i+=3;return {s:S[['ES','CS','SS','DS'].indexOf(t[1])],o:this.hex()}}
      var v=this.hex();
      if(this.s.charAt(this.i)===':'){this.i++;return {s:v,o:this.hex()}}
      return {s:seg,o:v};
    },
    range:function(seg,deflen,need){ /* an address, then another (in its segment) or L and a length */
      if(this.end()){if(need)this.fail();return null}
      var a=this.addr(seg);this.sp();
      if(this.end())return {s:a.s,o:a.o,n:deflen,only:true};
      if(this.s.charAt(this.i)==='L'){this.i++;var n=this.hex();return {s:a.s,o:a.o,n:n||0x10000}}
      var at=this.i,e=this.hex();
      if(this.s.charAt(this.i)===':')this.fail();
      if(e<a.o)this.fail(at);
      return {s:a.s,o:a.o,n:e-a.o+1};
    },
    list:function(){ /* bytes and quoted strings */
      var B=[];
      for(;;){
        this.sp();if(this.i>=this.s.length)break;
        var q=this.raw.charAt(this.i);
        if(q==="'"||q==='"'){
          var j=this.i+1,str='';
          for(;;){
            if(j>=this.raw.length)this.fail(j);
            var ch=this.raw.charAt(j);
            if(ch===q){if(this.raw.charAt(j+1)===q){str+=q;j+=2;continue}break}
            str+=ch;j++;
          }
          for(var k=0;k<str.length;k++)B.push(str.charCodeAt(k)&255);
          this.i=j+1;
        }else B.push(this.hex(2));
      }
      return B;
    }
  };

  /* ---------- the prompt and its commands ---------- */
  function prompt(){
    var l;
    P.queue(function(){return P.readLine('-',true).then(function(x){l=x})},true);
    P.queue(function(){
      if(l===null||l===P.INT){if(l===null)say('');prompt();return}
      var s=l.replace(/^\s+/,''),i=l.length-s.length,k=s.charAt(0).toUpperCase(),L=new Line(l);
      L.i=i+1;
      if(!s){prompt();return}
      try{
        var f=CMD[k];
        if(!f)throw new Bad(i);
        f(L);
      }catch(e){if(!(e instanceof Bad))throw e;err(e.at+1)}
      if(!quit&&!me.held)prompt();
    },true);
  }
  function eol(L){if(!L.end())L.fail()}
  var CMD={};
  CMD.Q=function(L){eol(L);quit=true;if(running===me)running=null};
  CMD.H=function(L){var a=L.hex(),b=L.hex();eol(L);say(hx((a+b)&0xFFFF)+'  '+hx((a-b)&0xFFFF))};
  CMD.R=function(L){
    if(L.end()){regs();return}
    L.sp();var k=L.s.slice(L.i).trim();
    if(k==='F'){
      var l2;
      P.typeLine(flags()+'  -','',null,{open:true});
      P.queue(function(){return P.readLine('',true).then(function(x){l2=x})},true);
      P.queue(function(){
        if(l2&&l2!==P.INT){
          var seen=0,t=l2.toUpperCase().split(/[\s,]+/).filter(Boolean),f=c.f;
          for(var i=0;i<t.length;i++){
            var hit=null;FLAGS.forEach(function(x){if(t[i]===x[1])hit=[x[0],1];else if(t[i]===x[2])hit=[x[0],0]});
            if(!hit){c.f=f;say('bf Error');break}
            if(seen&hit[0]){c.f=f;say('df Error');break}
            seen|=hit[0];f=hit[1]?f|hit[0]:f&~hit[0];
          }
          c.f=f;
        }
      },true);
      return;
    }
    if(k==='PC')k='IP';
    if(REGS.indexOf(k)<0){say('br Error');return}
    var l3;
    say(k+' '+hx(rget(k)));
    P.queue(function(){return P.readLine(':',true).then(function(x){l3=x})},true);
    P.queue(function(){
      if(!l3||l3===P.INT||!l3.trim())return;
      var Q=new Line(l3);
      try{var v=Q.hex();eol(Q);rset(k,v)}catch(e){if(!(e instanceof Bad))throw e;err(e.at+1)}
    },true);
  };
  CMD.D=function(L){
    var r=L.range(S[3],128);eol(L);
    if(r){dump={s:r.s,o:r.o}}
    var n=r?r.n:128,s=dump.s,from=dump.o,end=from+n-1,o=[];
    for(var b=from&0xFFF0;b<=end;b+=16){
      var h='',t='';
      for(var j=0;j<16;j++){
        var x=b+j,on=x>=from&&x<=end,v=c.rb(s,x);
        h+=(on?hx(v,2):'  ')+(j===7&&on&&x<end?'-':' ');
        t+=on?(v>=32&&v<127?String.fromCharCode(v):'.'):' ';
      }
      o.push(hx(s)+':'+hx(b&0xFFFF)+'  '+h+'  '+t.trimEnd());
    }
    o.forEach(say);
    dump={s:s,o:(end+1)&0xFFFF};
  };
  CMD.U=function(L){
    var r=L.range(S[1],32);eol(L);
    if(r)un={s:r.s,o:r.o};
    var n=r?r.n:32,s=un.s,o=un.o,used=0;
    while(used<n){
      var I=c.decodeAt(s,o);
      say(line(s,o,I,X.text(I)).trimEnd());
      o=(o+I.n)&0xFFFF;used+=I.n;
    }
    un={s:s,o:o};
  };
  CMD.E=function(L){
    var a=L.addr(S[3]);
    if(!L.end()){var B=L.list();B.forEach(function(x,i){c.wb(a.s,a.o+i,x)});return}
    enter(a);
  };
  function enter(a){ /* E with no list: each byte shown, a new value typed over it; space goes on, - goes back, Enter ends */
    var o=a.o,typed='',first=true;
    me.held=true;
    function show(newline){
      if(newline||first){P.typeLine(hx(a.s)+':'+hx(o)+'  '+hx(c.rb(a.s,o),2)+'.','',null,{open:true});first=false}
      else P.typeLine(hx(c.rb(a.s,o),2)+'.','',null,{open:true});
    }
    function key(){
      var k;
      P.queue(function(){return P.readKey('',true).then(function(x){k=x})},true);
      P.queue(function(){
        if(k==='C-c'){P.typeLine('^C');me.held=false;prompt();return}
        if(k==='Enter'){if(typed)c.wb(a.s,o,parseInt(typed,16));P.typeLine('');me.held=false;prompt();return}
        if(k===' '||k==='-'){
          if(typed)c.wb(a.s,o,parseInt(typed,16));
          var pad=' '.repeat(Math.max(0,2-typed.length))+'   ';
          if(k==='-'){o=(o-1)&0xFFFF;typed='';P.typeLine('');show(true);key();return}
          o=(o+1)&0xFFFF;typed='';
          if(!(o&7)){P.typeLine(pad.replace(/ +$/,''));show(true)}else{P.typeLine(pad,'',null,{open:true});show(false)}
          key();return;
        }
        if(/^[0-9a-f]$/i.test(k)&&typed.length<2){typed+=k.toUpperCase();key();return}
        key();
      },true);
    }
    show(true);key();
  }
  CMD.F=function(L){
    var r=L.range(S[3],0,true);if(r.only)L.fail();
    var B=L.list();if(!B.length)L.fail();
    for(var i=0;i<r.n;i++)c.wb(r.s,r.o+i,B[i%B.length]);
  };
  CMD.M=function(L){
    var r=L.range(S[3],0,true);if(r.only)L.fail();
    var d=L.addr(S[3]);eol(L);
    var t=[];for(var i=0;i<r.n;i++)t.push(c.rb(r.s,r.o+i));
    t.forEach(function(x,i){c.wb(d.s,d.o+i,x)});
  };
  CMD.C=function(L){
    var r=L.range(S[3],0,true);if(r.only)L.fail();
    var d=L.addr(S[3]);eol(L);
    for(var i=0;i<r.n;i++){
      var x=c.rb(r.s,r.o+i),y=c.rb(d.s,d.o+i);
      if(x!==y)say(hx(r.s)+':'+hx((r.o+i)&0xFFFF)+'  '+hx(x,2)+'  '+hx(y,2)+'  '+hx(d.s)+':'+hx((d.o+i)&0xFFFF));
    }
  };
  CMD.S=function(L){
    var r=L.range(S[3],0,true);if(r.only)L.fail();
    var B=L.list();if(!B.length)L.fail();
    for(var i=0;i+B.length<=r.n;i++){
      var ok=true;for(var j=0;j<B.length;j++)if(c.rb(r.s,r.o+i+j)!==B[j]){ok=false;break}
      if(ok)say(hx(r.s)+':'+hx((r.o+i)&0xFFFF));
    }
  };
  CMD.I=function(L){var p=L.hex();eol(L);say(hx(inPort(p),2))};
  CMD.O=function(L){var p=L.hex(),v=L.hex(2);eol(L);c.outPort(p,v)};
  CMD.A=function(L){
    if(!L.end())asm=L.addr(S[1]);else if(!asm)asm={s:S[1],o:c.ip};
    eol(L);
    me.held=true;
    (function next(){
      var l,pre=hx(asm.s)+':'+hx(asm.o)+' ';
      P.queue(function(){return P.readLine(pre,true).then(function(x){l=x})},true);
      P.queue(function(){
        if(l===null||l===P.INT||!l.trim()){if(l===null)say('');me.held=false;prompt();return}
        try{
          var B=X.assemble(l,asm.o);
          B.forEach(function(x,i){c.wb(asm.s,asm.o+i,x)});
          asm.o=(asm.o+B.length)&0xFFFF;
        }catch(e){if(!(e instanceof X.Bad))throw e;err(pre.length+e.at)}
        next();
      },true);
    })();
  };
  CMD.N=function(L){
    var rest=L.raw.slice(L.i).replace(/^\s+/,''),w=rest.split(/\s+/).filter(Boolean);
    name=w[0]||null;
    var tail=rest?' '+rest:'';
    c.wb(S[3],0x80,Math.min(127,tail.length));for(var i=0;i<tail.length&&i<126;i++)c.wb(S[3],0x81+i,tail.charCodeAt(i));c.wb(S[3],0x81+Math.min(126,tail.length),13);
    fcb(S[3],0x5C,w[0]||'');fcb(S[3],0x6C,w[1]||'');
  };
  CMD.L=function(L){
    if(!L.end()){
      var a=L.addr(S[1]);
      if(L.end()){load(a);return}
      var d=L.hex(2),sec=L.hex(),n=L.hex(3);eol(L);
      sectors(a,d,sec,n,false);return;
    }
    load({s:S[1],o:0x100});
  };
  CMD.W=function(L){
    if(!L.end()){
      var a=L.addr(S[1]);
      if(!L.end()){var d=L.hex(2),sec=L.hex(),n=L.hex(3);eol(L);sectors(a,d,sec,n,true);return}
      write(a);return;
    }
    write({s:S[1],o:0x100});
  };
  CMD.G=function(L){
    var go=start(L),B=[];
    while(!L.end()){B.push(L.addr(S[1]));if(B.length>10){say('bp Error');return}}
    run({bps:B.map(function(b){return c.lin(b.s,b.o)}),from:go});
  };
  CMD.T=function(L){var go=start(L),n=L.end()?1:L.hex();eol(L);run({count:n||1,from:go,trace:true})};
  CMD.P=function(L){var go=start(L),n=L.end()?1:L.hex();eol(L);run({count:n||1,from:go,trace:true,over:true})};
  function start(L){ /* =address: where to start */
    L.sp();if(L.s.charAt(L.i)!=='=')return null;
    L.i++;var a=L.addr(S[1]);return a;
  }

  /* ---------- running the program ---------- */
  function run(o){
    var snap={r:R.slice(),s:S.slice(),ip:c.ip,f:c.f},left=o.count||0;
    me.quiet=0;
    if(o.from){S[1]=o.from.s;c.ip=o.from.o}
    me.held=true;me.busy=true;me.brk=false;running=me;
    function stopShow(){crlf();regs()}
    function ended(){ /* Program terminated normally, and the registers as they were */
      if(EX){closeAll();flush(true);return} /* back to COMMAND, whose prompt starts on a line of its own */
      crlf();say('Program terminated normally');
      R.splice(0,8,...snap.r);S.splice(0,4,...snap.s);c.ip=snap.ip;c.f=snap.f;
    }
    function finish(){stopped()}
    me.ended=ended; /* for a ^C at a console read (cbreak) */
    function over(){ /* P: an instruction that comes back (CALL, INT, LOOP, a REP string): run until it has */
      var I=c.decodeAt(S[1],c.ip),k=0,b;
      while(I.prefix&&k<15){b=I.op;I=c.decodeAt(S[1],(c.ip+(++k))&0xFFFF);if(b===0xF2||b===0xF3)return c.lin(S[1],c.ip+k+I.n)}
      b=I.op;
      if(b===0xE8||b===0x9A||b===0xCC||b===0xCD||b===0xCE||b>=0xE0&&b<=0xE2||(b===0xFF&&(I.reg===2||I.reg===3)))return c.lin(S[1],c.ip+k+I.n);
      return null;
    }
    var target=o.over?over():null;
    function broke(){ /* ^C between the steps a T or P count shows: DOS sees it as the registers go out, and DEBUG's CONTC takes it back to its prompt */
      if(!me.brk)return false;
      me.brk=false;cur+='^C';flush(true);return true;
    }
    function tick(){
      var budget=o.trace&&!target?1:20000;
      for(var i=0;i<budget;i++){
        if(!o.trace||target){
          var here=c.lin(S[1],c.ip);
          if(target!==null&&here===target){target=null;left--;stopShow();if(left>0&&broke())return finish();if(left>0){target=o.over?over():null;return P.queue(tick,true)}return finish()}
          if(o.bps&&o.bps.indexOf(here)>=0){stopShow();return finish()}
        }
        var r=c.step();me.quiet++;
        if(r&&r.hook){var x=service(r.hook);if(x==='end'){ended();return finish()}if(x==='stop'){return finish()}if(x&&x.wait){return x.wait(tick)}}
        else if(r&&r.halt){if(!(c.f&FL.IF))return hang(); /* HLT with interrupts off: nothing ever wakes it */}
        if(o.trace&&!target){left--;stopShow();if(left>0&&broke())return finish();if(left>0){target=o.over?over():null;return P.queue(function(){tick()},true)}return finish()}
        if(me.out||cur.length>=64){me.out=false;flush(false);P.queue(tick,true);return} /* the serial line is slow: DOS waits for it */
        if(me.quiet>1e8)return hang(); /* no call to DOS in all that time: the PC is lost in a loop, and only starting it again helps */
      }
      P.queue(tick,true); /* the browser breathes between each twenty thousand */
      return new Promise(function(res){setTimeout(res,0)});
    }
    P.queue(tick,true);
  }
  function stopped(){me.busy=false;me.held=false;if(EX){if(running===me)running=null;return}prompt()}
  function cbreak(go){ /* ^C typed while DOS waited at the console: as breakIn, then on (the program's own INT 23 took it) or back */
    me.brk=true;var s=breakIn();
    if(s===null){go();return}
    if(s==='end')me.ended();
    stopped();
  }
  function closeAll(){ /* the program's files, closed as DOS closes them when it ends */
    Object.keys(files).forEach(function(h){keep(files[h]);delete files[h]});
  }
  function keep(f){if(f.dirty)P.dos.keepBytes(P.pathOf(f.n),f.b.subarray(0,f.len))} /* a file written to, as it is now */
  function hang(){flush(false);return new Promise(function(){})} /* the PC stops answering */
  function iret(fl){ /* back from a service: the return address, and the flags with what it sets */
    c.ip=c.pop();S[1]=c.pop();var f=c.pop();
    c.f=fl?(f&~fl.mask|fl.set):f;
  }
  function putc(x){ /* a character to the console */
    if(x===10){P.typeLine(cur);cur='';cr=false;me.out=true;return}
    if(x===13){cr=true;return}
    if(x===7)return;
    if(x===8){cur=cur.slice(0,-1);return}
    if(cr){cur='';cr=false}
    if(x===9){do cur+=' ';while(cur.length%8);return}
    cur+=P.dos.chr(x);
  }
  var cr=false;
  function crlf(){if(cur){P.typeLine(cur);cur=''}else say('')} /* CR LF: ends what the program left open, or a blank line */
  function flush(close){if(close){if(cur){P.typeLine(cur);cur=''}}else if(cur){P.typeLine(cur,'',null,{open:true});cur=''}}
  function breakIn(){ /* ^C seen by DOS: it shows ^C, and DEBUG's CONTC takes the program back */
    me.brk=false;cur+='^C';flush(true);
    if(EX){ /* INT 23: COMMAND's ends the program; one the program set is called, and its IRET makes the call again */
      var v=VEC[0x23],off=c.rw(0,0x8C),sg=c.rw(0,0x8E);
      if(off===v[1]&&sg===v[0])return 'end';
      var ip=c.pop(),cs=c.pop(),fl=c.pop();
      c.push(fl);c.push(cs);c.push((ip-2)&0xFFFF);
      S[1]=sg;c.ip=off;return null;
    }
    iret();say('');regs();
    return 'stop';
  }
  function key(then,echo,check){ /* a key from the terminal; ^C as DOS sees it. The terminal does not echo it: function 01h echoes it itself, 07h and 08h not at all */
    return {wait:function(go){
      flush(false);
      var k;
      P.queue(function(){return P.readKey('',true,true).then(function(x){k=x})},true);
      P.queue(function(){
        if(k==='C-c'&&check){cbreak(go);return}
        var v=k==='Enter'?13:k==='C-c'?3:k.charCodeAt(0)&255;
        then(v);go();
      },true);
    }};
  }
  function service(h){
    var ah=R[0]>>8,al=R[0]&255;
    if(h==='end')return 'end';
    if(EX&&(h==='brk'||h==='brk23')){if(h==='brk23')return 'end';iret();return null} /* DOS's INT 3 is an IRET; INT 23 is COMMAND's, which ends it */
    if(h==='brk'){c.ip=c.pop();S[1]=c.pop();c.f=c.pop();c.ip=(c.ip-1)&0xFFFF;crlf();regs();return 'stop'} /* INT 3: BREAKFIX, back to the CC */
    if(h==='brk23'){return breakIn()}
    if(h==='div'){crlf();say('Divide overflow');if(EX)return 'end';iret();crlf();regs();return 'stop'}
    if(h==='mem'){R[0]=640;iret();return null}
    if(h==='equip'){R[0]=0x4463;iret();return null}
    if(h==='clock'){if(ah===0){var t=Math.floor((Date.now()%864e5)*1193180/65536/1000);R[1]=t>>>16&0xFFFF;R[2]=t&0xFFFF;R[0]&=0xFF00}iret();return null}
    if(h==='kbd'){ /* the PC's own keyboard: nobody is at it */
      if(ah===1||ah===0x11){iret({mask:FL.ZF,set:FL.ZF});return null}
      if(ah===0||ah===0x10)return {wait:function(){flush(false);return hang()}}; /* waits for ever */
      R[0]&=0xFF00;iret();return null;
    }
    if(h!=='dos'){iret();return null} /* the BIOS's video goes to the PC's own screen, which is not this one */
    me.quiet=0;
    var CY={mask:FL.CF,set:FL.CF},NC={mask:FL.CF,set:0};
    function back(v){iret(v);return null}
    if(ah>0x0C&&me.brk&&P.dos.breakOn())return breakIn(); /* BREAK ON: any call past the console's sees the ^C */
    switch(ah){
    case 0x00:return 'end';
    case 0x4C:return 'end';
    case 0x31:return 'end';
    case 0x01:if(me.brk)return breakIn();return key(function(v){putc(v===13?13:v);R[0]=R[0]&0xFF00|v;iret()},true,true);
    case 0x02:putc(R[2]&255);if(me.brk)return breakIn();return back();
    case 0x03:case 0x04:case 0x05:return back();
    case 0x06:
      if((R[2]&255)===0xFF){R[0]&=0xFF00;return back({mask:FL.ZF,set:FL.ZF})} /* nothing typed yet */
      putc(R[2]&255);return back();
    case 0x07:return key(function(v){R[0]=R[0]&0xFF00|v;iret()},false,false);
    case 0x08:if(me.brk)return breakIn();return key(function(v){R[0]=R[0]&0xFF00|v;iret()},false,true);
    case 0x09:{
      var o=R[2],n=0;
      while(c.rb(S[3],o)!==0x24&&n<65535){putc(c.rb(S[3],o));o=(o+1)&0xFFFF;n++}
      if(me.brk)return breakIn();
      R[0]=R[0]&0xFF00|0x24;return back();
    }
    case 0x0A:{
      if(me.brk)return breakIn();
      var buf=R[2],max=c.rb(S[3],buf);
      return {wait:function(go){
        flush(false);var l;
        P.queue(function(){return P.readLine('',true).then(function(x){l=x})},true);
        P.queue(function(){
          if(l===P.INT){cbreak(go);return}
          l=(l||'').slice(0,Math.max(0,max-1));
          for(var i=0;i<l.length;i++)c.wb(S[3],buf+2+i,l.charCodeAt(i));
          c.wb(S[3],buf+2+l.length,13);c.wb(S[3],buf+1,l.length);
          iret();go();
        },true);
      }};
    }
    case 0x0B:if(me.brk)return breakIn();R[0]&=0xFF00;return back();
    case 0x0C:if([1,6,7,8,10].indexOf(al)<0){R[0]&=0xFF00;return back()}R[0]=al<<8|al;return service('dos'); /* $STD_CON_INPUT_FLUSH goes on only to 01h, 06h, 07h, 08h or 0Ah; else AL=0 */
    case 0x0D:return back();
    case 0x0E:R[0]=R[0]&0xFF00|5;return back();
    case 0x19:R[0]=R[0]&0xFF00|P.dos.drive();return back(); /* A: 0, C: 2 */
    case 0x1A:dta={s:S[3],o:R[2]};return back();
    case 0x25:c.ww(0,al*4,R[2]);c.ww(0,al*4+2,S[3]);return back();
    case 0x35:R[3]=c.rw(0,al*4);S[0]=c.rw(0,al*4+2);return back();
    case 0x2A:{var d=P.now();R[1]=d.getFullYear();R[2]=(d.getMonth()+1)<<8|d.getDate();R[0]=R[0]&0xFF00|d.getDay();return back()}
    case 0x2C:{var t=P.now();R[1]=t.getHours()<<8|t.getMinutes();R[2]=t.getSeconds()<<8|Math.floor(new Date().getMilliseconds()/10);return back()}
    case 0x2B:case 0x2D:R[0]&=0xFF00;return back();
    case 0x2F:R[3]=dta.o;S[0]=dta.s;return back();
    case 0x30:R[0]=0x1E03;R[3]=0;R[1]=0;return back(); /* 3.30 */
    case 0x33:if(al===0)R[2]&=0xFF00;return back();
    case 0x3C:case 0x3D:{
      var nm=asciiz(S[3],R[2]),n2=P.dos.lookup(nm);
      if(ah===0x3D&&(!n2||n2.type==='d')){R[0]=2;return back(CY)}
      if(ah===0x3C){var at3=P.norm(P.dos.dp(nm).replace(/\\/g,'/'));if(n2&&n2.type==='d'||!n2&&P.dos.full(at3)){R[0]=5;return back(CY)}if(!P.writeFile(at3,[],false)){R[0]=5;return back(CY)}n2=P.find(at3,true);n2.bin=true;n2.size=0;n2.body=[''];} /* no free entry in the directory: access denied */
      if(n2.prot){R[0]=5;return back(CY)}
      var h2=5;while(files[h2])h2++;
      if(h2>19){R[0]=4;return back(CY)}
      var bytes=n2.bin&&!n2.body&&/\.dat$/.test(n2.name)?null:P.dos.bytesNow(n2);
      if(!bytes){R[0]=5;return back(CY)}
      files[h2]={n:n2,b:bytes.slice(),len:bytes.length,max:Math.max(bytes.length,P.dos.room(n2)),pos:0,w:ah===0x3C||(al&3)!==0,dirty:ah===0x3C};
      R[0]=h2;return back(NC);
    }
    case 0x3E:{var f=files[R[3]];if(!f){R[0]=6;return back(CY)}keep(f);delete files[R[3]];return back(NC)}
    case 0x3F:{
      var hd=R[3],cnt=R[1],at=R[2];
      if(hd===0){ /* the console: a line, as DOS reads one */
        if(me.brk)return breakIn();
        return {wait:function(go){
          flush(false);var l;
          P.queue(function(){return P.readLine('',true).then(function(x){l=x})},true);
          P.queue(function(){
            if(l===P.INT){cbreak(go);return}
            var s=(l===null?'\u001a':(l+'\r\n')).slice(0,cnt);
            for(var i=0;i<s.length;i++)c.wb(S[3],at+i,s.charCodeAt(i));
            R[0]=s.length;iret(NC);go();
          },true);
        }};
      }
      var g=files[hd];if(!g){R[0]=6;return back(CY)}
      var k=0;while(k<cnt&&g.pos<g.len){c.wb(S[3],at+k,g.b[g.pos++]);k++}
      R[0]=k;return back(NC);
    }
    case 0x40:{
      var hw=R[3],cw=R[1],aw=R[2];
      if(hw===1||hw===2){for(var j=0;j<cw;j++)putc(c.rb(S[3],aw+j));if(me.brk)return breakIn();R[0]=cw;return back(NC)}
      var fw=files[hw];if(!fw||!fw.w){R[0]=hw<5?cw:6;return hw<5?back(NC):back(CY)}
      /* no further than the disk has room for, nor past the most a file holds here (the engine's 4 MB): what does not
         fit is not written, and DOS says so only by the count in AX, with the carry clear, as on a full disk */
      var nw=Math.max(0,Math.min(cw,fw.max-fw.pos));
      if(nw){
        if(fw.pos+nw>fw.b.length){var nb=new Uint8Array(Math.min(fw.max,Math.max(fw.pos+nw,fw.b.length*2)));nb.set(fw.b.subarray(0,fw.len));fw.b=nb}
        for(var q=0;q<nw;q++)fw.b[fw.pos++]=c.rb(S[3],aw+q);
        if(fw.pos>fw.len)fw.len=fw.pos;
      }
      fw.dirty=true;
      R[0]=nw;return back(NC);
    }
    case 0x41:{var dn=P.dos.lookup(asciiz(S[3],R[2]));if(!dn||dn.type==='d'){R[0]=2;return back(CY)}if(dn.bin&&!dn.body||dn.prot||!P.mayAlter(dn)){R[0]=5;return back(CY)}delete dn.parent.kids[dn.name];return back(NC)}
    case 0x42:{var fs=files[R[3]];if(!fs){R[0]=6;return back(CY)}var off=R[1]<<16|R[2],base=al===0?0:al===1?fs.pos:fs.len;fs.pos=Math.max(0,base+off);R[2]=fs.pos>>>16;R[0]=fs.pos&0xFFFF;return back(NC)}
    case 0x47:{c.wb(S[3],R[6],0);var cwd=P.dos.cwd().replace(/^\//,'').replace(/\//g,'\\').toUpperCase();for(var z=0;z<cwd.length;z++)c.wb(S[3],R[6]+z,cwd.charCodeAt(z));c.wb(S[3],R[6]+cwd.length,0);return back(NC)}
    case 0x48:R[0]=8;R[3]=0x9000-SEG;return back(CY);
    case 0x49:case 0x4A:return back(NC);
    case 0x4D:R[0]=0;return back();
    case 0x62:R[3]=SEG;return back();
    }
    R[0]&=0xFF00;return back(); /* a call 3.30 does not have: AL is 0 */
  }
  var dta={s:SEG,o:0x80},files={};
  function asciiz(s,o){var t='';for(var i=0;i<128;i++){var x=c.rb(s,o+i);if(!x)break;t+=String.fromCharCode(x)}return t}

  /* ---------- files and sectors ---------- */
  function load(a){ /* L: the named file at CS:0100 (an .EXE as DOS would load it), its size in BX:CX */
    if(!name){say('File not found');return}
    var n=P.dos.lookup(name);
    if(!n||n.type==='d'){say('File not found');return}
    if(n.prot){say('Access denied');return}
    me.held=true;
    P.dos.bytesOf(n,function(b){place(b,a.s,a.o)});
    P.queue(function(){me.held=false;prompt()},true);
  }
  function place(b,s,o){ /* the file's bytes at s:o, their count in BX:CX; an .EXE as DOS would load it instead (true) */
    if(/\.exe$/i.test(name)&&b[0]===0x4D&&b[1]===0x5A){exe(b);return true}
    for(var i=0;i<b.length;i++)m[(s*16+o+i)&0xFFFFF]=b[i];
    R[3]=b.length>>>16;R[1]=b.length&0xFFFF;
    return false;
  }
  function exe(b){
    var hp=b[8]|b[9]<<8,rel=b[6]|b[7]<<8,ro=b[24]|b[25]<<8,len=((b[4]|b[5]<<8)-1)*512+((b[2]|b[3]<<8)||512),base=SEG+0x10,mod=Math.max(0,Math.min(b.length,len)-hp*16);
    for(var i=0;i<mod;i++)m[(base*16+i)&0xFFFFF]=b[hp*16+i];
    for(var j=0;j<rel&&ro+4*j+3<b.length;j++){
      var off=b[ro+4*j]|b[ro+4*j+1]<<8,seg=b[ro+4*j+2]|b[ro+4*j+3]<<8,at=((base+seg)*16+off)&0xFFFFF;
      var v=(m[at]|m[(at+1)&0xFFFFF]<<8)+base;m[at]=v&255;m[(at+1)&0xFFFFF]=v>>8&255;
    }
    S[2]=(base+(b[14]|b[15]<<8))&0xFFFF;R[4]=b[16]|b[17]<<8;S[1]=(base+(b[22]|b[23]<<8))&0xFFFF;c.ip=b[20]|b[21]<<8;
    S[3]=S[0]=SEG;R[3]=mod>>>16;R[1]=mod&0xFFFF;
  }
  function write(a){ /* W: BX:CX bytes from CS:0100 into the named file, made first (DEBCOM2's CREATE_A_FILE, then "Writing") */
    if(!name){say('(W)rite error, no destination defined');return}
    if(/\.(exe|hex)$/i.test(name)){say('EXE and HEX files cannot be written');return}
    var x=P.dos.lookup(name),at=x?P.pathOf(x):P.norm(P.dos.dp(name).replace(/\\/g,'/'));
    if(!x&&P.dos.full(at)){say('File creation error');return} /* NOROOM */
    var bx=R[3]>0xF?0:R[3],n=bx*65536+R[1],b=new Uint8Array(n);
    for(var i=0;i<n;i++)b[i]=m[(a.s*16+a.o+i)&0xFFFFF];
    say('Writing '+(bx?bx.toString(16).toUpperCase():'')+hx(R[1])+' bytes');
    if(x&&(x.type==='d'||x.prot||!P.mayAlter(x))){say('Access denied');return}
    if(!P.dos.keepBytes(at,b))say('Insufficient space on disk');
  }
  function sectors(a,d,sec,n,wr){ /* absolute sectors: no diskette in A: or B:, and C: as its boot sector, FATs and root show it */
    if(d>2){say('Invalid drive specification');return}
    if(d<2){say('Disk error '+(wr?'writing':'reading')+' drive '+String.fromCharCode(65+d));return}
    if(wr&&P.dos.locked()){say('Write protect error writing drive C');return} /* destroy: no (commands.js, locked): DEBUG's own message for it */
    if(wr){ /* written to the disk: over its boot record, FATs or root directory with anything but what is there, and C:'s
      file system is gone, as after FDISK (commands.js, cState); the data sectors are left as they were */
      for(var k=0;k<n&&sec+k<115;k++){var B=sector(sec+k);for(var i=0;i<512;i++)if(c.rb(a.s,a.o+k*512+i)!==B[i]){P.dos.ruin();return}}
      return;
    }
    for(var k=0;k<n;k++){var B=sector(sec+k);for(var i=0;i<512;i++)c.wb(a.s,a.o+k*512+i,B[i])}
  }
  function sector(s){ /* drive C:: 41735 sectors, four to a cluster, two FATs of 41, 512 root entries */
    var B=new Uint8Array(512);
    if(s===0){
      [0xEB,0x3C,0x90].concat('MSDOS3.3'.split('').map(function(x){return x.charCodeAt(0)})).forEach(function(x,i){B[i]=x});
      var bpb=[0,2,4,1,0,2,0,2,0x07,0xA3,0xF8,41,0,17,0,4,0,17,0,0,0];bpb.forEach(function(x,i){B[11+i]=x});
      B[36]=0x80;B[38]=0x29;
      var msg='\r\nNon-System disk or disk error\r\nReplace and strike any key when ready\r\n\0\r\nDisk Boot failure\r\n\0IO      SYSMSDOS   SYS';
      [0xFA,0x33,0xC0,0x8E,0xD0,0xBC,0x00,0x7C,0x16,0x07,0xBB,0x78,0x00,0x36,0xC5,0x37,0x1E,0x56,0x16,0x53,0xBF,0x2B,0x7C,0xB9,0x0B,0x00,0xFC,0xAC,0x26,0x80,0x3D,0x00,0x74,0x03].forEach(function(x,i){B[62+i]=x});
      for(var i=0;i<msg.length;i++)B[0x180+i]=msg.charCodeAt(i);
      B[510]=0x55;B[511]=0xAA;return B;
    }
    if(s===1||s===42){B[0]=0xF8;B[1]=B[2]=B[3]=0xFF;return B}
    if(s>=83&&s<115){ /* the root directory */
      var E=Object.keys(P.root.kids).filter(function(k){return !P.root.kids[k].dev&&(k==='.label'||k.charAt(0)!=='.')}),e0=(s-83)*16;
      for(var j=0;j<16&&e0+j<E.length;j++){
        var k=E[e0+j],nd=P.root.kids[k],nm=k==='.label'?(String(P.text(nd)[0]||'')+'           ').slice(0,11):P.fcb.name11(k);
        for(var q=0;q<11;q++)B[j*32+q]=nm.charCodeAt(q);
        B[j*32+11]=k==='.label'?8:nd.type==='d'?0x10:(nd.hidden?6:0)|(nd.ro?1:0)|0x20;
        var dt=nd.date||new Date(),tm=dt.getHours()<<11|dt.getMinutes()<<5|dt.getSeconds()>>1,dd=(dt.getFullYear()-1980)<<9|(dt.getMonth()+1)<<5|dt.getDate();
        B[j*32+22]=tm&255;B[j*32+23]=tm>>8;B[j*32+24]=dd&255;B[j*32+25]=dd>>8;
        var cl=k==='.label'?0:2+j*7+e0;B[j*32+26]=cl&255;B[j*32+27]=cl>>8;
        var sz=nd.type==='f'&&k!=='.label'?P.fsize(nd):0;for(var y=0;y<4;y++)B[j*32+28+y]=sz>>>(8*y)&255;
      }
    }
    return B;
  }

  /* ---------- off it goes ---------- */
  setup();
  if(EX){go();return}
  if(N[0]){
    CMD.N(new Line(' '+raw.trim()));
    var n0=P.dos.lookup(name);
    if(!n0||n0.type==='d'){say('File not found');prompt();return}
    me.held=true;
    P.dos.bytesOf(n0,function(b){
      if(!place(b,SEG,0x100)){R[4]=0xFFFE;c.ww(SEG,0xFFFE,0)}
      asm={s:S[1],o:c.ip};un={s:S[1],o:c.ip};
    });
    P.queue(function(){me.held=false;prompt()},true);
    return;
  }
  prompt();
  function go(){ /* EXEC: the environment, the command tail and FCBs in the PSP, the file read in, and the program started */
    var env=Object.keys(P.env).map(function(k){return k+'='+P.env[k]}),at=0,full=EX.path;
    env.forEach(function(e){for(var i=0;i<e.length&&at<0xD0;i++)c.wb(EXENV,at++,e.charCodeAt(i));c.wb(EXENV,at++,0)});
    c.wb(EXENV,at++,0);c.ww(EXENV,at,1);at+=2;for(var j=0;j<full.length&&at<0xDF;j++)c.wb(EXENV,at++,full.charCodeAt(j));c.wb(EXENV,at,0);
    c.ww(SEG,0x2C,EXENV);c.ww(SEG,0x16,DBG); /* the parent: COMMAND's PSP */
    var t=EX.tail.slice(0,126),w=t.trim().split(/\s+/).filter(function(x){return x&&x.charAt(0)!=='/'});
    c.wb(SEG,0x80,t.length);for(var k=0;k<t.length;k++)c.wb(SEG,0x81+k,t.charCodeAt(k)&255);c.wb(SEG,0x81+t.length,13);
    fcb(SEG,0x5C,w[0]||'');fcb(SEG,0x6C,w[1]||'');
    P.dos.bytesOf(EX.n,function(b){
      var mz=b.length>1&&(b[0]===0x4D&&b[1]===0x5A||b[0]===0x5A&&b[1]===0x4D),free=0xA000-SEG;
      if(mz){
        var hp=b[8]|b[9]<<8,len=((b[4]|b[5]<<8)-1)*512+((b[2]|b[3]<<8)||512),paras=Math.ceil(Math.max(0,Math.min(b.length,len)-hp*16)/16);
        if(0x10+paras+(b[10]|b[11]<<8)>free){say('Program too big to fit in memory');return}
        exe(b);
      }else{
        if(b.length>=0xFFFF){say('Program too big to fit in memory');return} /* read 64K-1 and got all of it: EXEC's no-memory */
        for(var i=0;i<b.length;i++)m[(SEG*16+0x100+i)&0xFFFFF]=b[i];
        R[4]=0xFFFE;c.ww(SEG,0xFFFE,0);
      }
      /* the registers as DOS 3.x's EXEC left them: AX says whether the FCBs' drives are valid; the rest are not
         documented, and programs came to find CX=00FF, DX the PSP, SI the IP, DI the SP and BP 091C */
      R[0]=0;R[3]=0;R[1]=0x00FF;R[2]=SEG;R[6]=c.ip;R[7]=R[4];R[5]=0x091C;
      run({});
    });
  }
};
P.dos.exec=function(n,path,tail){P.dos.debug([],'',{n:n,path:path,tail:tail})};
});
