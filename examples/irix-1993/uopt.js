/* PHOSPHOR-9 terminal: machine "irix-1993", uopt, the global optimizer of the C 3.10.1 compiler, that cc runs between accom and ugen
   with -O2 (and -O, which is the same). It takes each function as accom left it (its statements as assignments, jumps and labels,
   one basic block ending at each label, jump and call) and gives ugen the same function improved, as uopt does:
   - a variable assigned an expression is replaced by it where it is used, while what it reads is unchanged (never what is loaded
     through a pointer, which stays in its variable; for a global, only a
     constant or another variable; past the end of its block, not an expression that reads memory or a global, other than a
     variable's load, nor a copy of a call's result); an assignment nothing reads goes, and a store to a global that is stored again first
     (a global's only in the first round, what it read still counted); a pointer that holds a known address is that address, what is
     reached through it that place itself, and a scalar whose address is then only compared or subtracted may have a register; a test
     whose arms are left empty goes once the registers are given out;
   - sums are taken apart and their constants put last; comparisons become less-than and greater-or-equal with the constant on the
     right (x <= 5 is x < 6; in a loop's first test the constant is only brought to the right); a test of a variable is a test
     against 0;
   - loops (a jump back to a block that comes before it on every path): the test at the bottom of a counting loop becomes a test
     for the end value (i != n); a multiple of the counter, and the address of an element it indexes, becomes a counter of its own,
     the counter left only for the test then replaced in it; a small loop of straight code with no call is made four times as long,
     after a loop for the times left over (or copies of its code, when the count is known); what does not change in a loop is
     worked out before it, in the outermost loop where it does not (constants beq and bne or an instruction cannot hold too);
   - with -O3, the result of a function umerge put in its caller is in the result register: what is copied from it there is taken
     from it only in the same block, and the register is kept until a call;
   - an expression worked out twice is kept from the first time (a constant, or a variable in memory, from where its block starts);
     a load through a pointer that a loop's first test and the test at its foot both make is kept from them for the loop;
   - a local array or structure whose address is never taken is, at each place it is reached at, a variable of its own; an
     address in a local array kept in a register is kept from the frame's top, the array's place going into the loads and stores;
   - the variables, the parameters and the kept expressions are given registers by what each saves, counted in the blocks where it is
     live (eight times as much a loop deeper): $2 and $3, the argument registers the parameters leave free, then the rest of the
     caller-saved ones, never $2 for a parameter nor in a block that sets the value returned (unless the value is a call's result),
     each the lowest one free in all its blocks (by what they save per block: those given callee-saved registers, and in a
     function that calls, those whose ranges meet four or more others', before the rest); one live across
     calls (or set at a loop's foot and passed to the loop's call) gets a callee-saved register, or a register in each piece
     between the calls with a store before and a load after, or stays in memory, whichever saves more. Floating-point ones: the
     register of a call's argument they are passed in, $f0, $f2, $f16, $f18, then the rest; a parameter (never in $f0) and one
     passed to a call try $f12 and $f14 before the others. A global's range runs from where it is first met (as the function
     starts, or after a call, which may read and set it) to its last use; it is loaded where the range starts, at the start of
     the block (or at the end of each block before a join that has not got it), and stored where the range ends when it is set
     somewhere in the function and memory is read before it is set again (before a call, as the call is made).
   ugen then works out what is left in the registers uopt leaves it. (From the real compiler's output, uopt -O2 of IRIX 4.0.5F under
   a MIPS emulator, for small functions written to show each of these.)
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
'use strict';

var INT={k:'i',sz:4};
function i32(v){return typeof v==='bigint'?Number(BigInt.asIntN(32,v)):(Number(v)|0)}
function isF(t){return !!t&&t.k==='f'}
function tsig(t){return t?t.k+t.sz+(t.u?'u':''):'?'}
function scalar(t){return !!t&&(t.k==='p'||t.k==='i'&&t.sz<=4||t.k==='f')}

/* ---------- expressions: walking, copying, comparing ---------- */
function kids(e){ /* the expressions directly under e */
  switch(e.t){
    case 'lod':return e.x.t==='ind'?[e.x.a]:[];
    case 'op':case 'cmp':return [e.a,e.b];
    case 'neg':case 'bnot':case 'lnot':case 'cvt':return [e.a];
    case 'call':return (e.f.ptr?[e.f.ptr]:[]).concat(e.args);
  }
  return [];
}
function walk(e,f){if(!e)return;f(e);kids(e).forEach(function(k){walk(k,f)})}
function map(e,f){ /* a copy of e, with f(node) put in place of each node for which it gives something */
  if(!e)return e;var r=f(e);if(r)return r;
  switch(e.t){
    case 'lod':return e.x.t==='ind'?Object.assign({},e,{x:Object.assign({},e.x,{a:map(e.x.a,f)})}):e;
    case 'op':case 'cmp':return Object.assign({},e,{a:map(e.a,f),b:map(e.b,f)});
    case 'neg':case 'bnot':case 'lnot':case 'cvt':return Object.assign({},e,{a:map(e.a,f)});
    case 'call':return Object.assign({},e,{f:e.f.ptr?{ptr:map(e.f.ptr,f)}:e.f,args:e.args.map(function(a){return map(a,f)})});
  }
  return e;
}
function key(e){ /* the same key for the same computation */
  switch(e.t){
    case 'c':return 'c'+i32(e.v);
    case 'fc':return 'f'+e.v+':'+e.ty.sz;
    case 'reg':return 'R'+(e.f!=null?'f'+e.f:e.r);
    case 'lda':return 'A'+e.s.key+':'+(e.off||0);
    case 'ldstr':return 'S'+e.id+':'+(e.off||0);
    case 'fnaddr':return 'N'+e.name;
    case 'lod':{var x=e.x;if(x.t==='var')return 'V'+x.s.key+':'+x.off+':'+tsig(e.ty);if(x.t==='str')return 'L'+x.id+':'+x.off+':'+tsig(e.ty);return '['+key(x.a)+']'+x.off+':'+tsig(e.ty)+(x.bits?'b'+x.bits.sh+'.'+x.bits.w:'')+(x.rel?'@'+x.rel.key:'')+(x.bwT?'T':'')}
    case 'op':return '('+e.op+tsig(e.ty)+(e.exact?'x':'')+' '+key(e.a)+' '+key(e.b)+')';
    case 'cmp':return '(cmp'+e.op+tsig(e.ty)+' '+key(e.a)+' '+key(e.b)+')';
    case 'neg':case 'bnot':case 'lnot':return '('+e.t+tsig(e.ty)+' '+key(e.a)+')';
    case 'cvt':return '(cvt'+tsig(e.ty)+' '+key(e.a)+')';
    case 'call':case 'cres':return 'call'+Math.random();
  }
  return '?'+e.t;
}
function size(e){var n=0;walk(e,function(){n++});return n}
function hasCall(e){var c=false;walk(e,function(x){if(x.t==='call')c=true});return c}
function hasRes(e){var c=false;walk(e,function(x){if(x.t==='call'||x.t==='cres')c=true});return c}
function hasInd(e){var c=false;walk(e,function(x){if(x.t==='lod'&&x.x.t==='ind')c=true});return c}

function U(IR,X){
  var cand=new Map(),tsyms=new Map(),ord=0,VFP={key:'VFP',where:'l',top:0,vfp:true,ty:{k:'p',sz:4}}; /* the frame's top */
  /* ---------- accom's temporaries are variables like the others ---------- */
  function tsym(t,ty){var k=t.c+t.i;if(!tsyms.has(k))tsyms.set(k,{key:'T'+k,where:'t',ty:t.c==='f'?ty:INT,tmp:true});return tsyms.get(k)}
  function tvar(t,ty){var s=tsym(t,ty);return {t:'var',s:s,off:0,ty:s.ty}}
  function untmp(e){return map(e,function(x){
    if(x.t==='tmp'){var s=tsym(x,x.ty);return {t:'lod',x:{t:'var',s:s,off:0,ty:s.ty},ty:s.ty}}
    if(x.t==='lod'&&x.x.t==='tmp'){var s2=tsym(x.x.tmp,x.x.tmp.ty);return {t:'lod',x:{t:'var',s:s2,off:0,ty:s2.ty},ty:s2.ty}}
  })}
  function unlv(d){if(d.t==='tmp')return tvar(d.tmp,d.tmp.ty);if(d.t==='ind')return Object.assign({},d,{a:untmp(d.a)});return d}
  var L=[],swc=new Map();
  function tag(e,n){walk(e,function(x){if(x.pos==null)x.pos=n});return e}
  IR.forEach(function(x){
    var y=Object.assign({},x);
    switch(x.k){
      case 'str':y.d=unlv(x.d);y.e=untmp(x.e);break;
      case 'cjp':case 'eval':case 'ret':y.e=untmp(x.e);break;
      case 'scopy':y.d=untmp(x.d);y.src=untmp(x.src);break;
      case 'scall':y.d=untmp(x.d);y.e=untmp(x.e);break;
      case 'sret':y.src=untmp(x.src);break;
      case 'switch':y.tv=tvar(x.t,INT);swc.set(x,y);break;
      case 'swtab':y.disp=swc.get(x.disp)||x.disp;break;
      case 'narrow':y={k:'str',d:{t:'var',s:x.s,off:0,ty:x.ty},e:{t:'cvt',a:{t:'lod',x:{t:'var',s:x.s,off:0,ty:INT,whole:true},ty:INT},ty:x.ty},narrow:true};break;
    }
    stExprs(y).forEach(function(e){tag(e,L.length)});y.ix=L.length;
    L.push(y);
  });

  /* ---------- a case's label with another just after it, as accom left them: one label (the case's) ---------- */
  var caseL=new Set();L.forEach(function(x){if(x.k==='switch')(x.cl||[]).concat([x.def]).forEach(function(c){if(c)caseL.add(c)})});
  for(var li=0;li+1<L.length;li++){
    var la=L[li],lb=L[li+1];if(la.k!=='lab'||lb.k!=='lab'||!caseL.has(la.l)||la.l===X.exitL||lb.l===X.exitL)continue;
    var A0=la.l,B0=lb.l;
    L.forEach(function(x){if(x.l===B0&&x.k!=='lab')x.l=A0;if(x.def===B0)x.def=A0;if(x.brk===B0)x.brk=A0;if(x.cl)x.cl=x.cl.map(function(c){return c===B0?A0:c})});
    A0.refs=(A0.refs||0)+(B0.refs||0);L.splice(li+1,1);li--;
  }

  /* ---------- a bit-field is worked on in the word that holds it: read, it is the word shifted up and then down; set to a
     constant, the word with the field's bits cleared and the constant's set; set to anything else, the word with the bits that
     differ flipped (((v ^ (w >> at)) << (32 - width)) >> (32 - width - at)) ^ w, the word read once when it is reached through
     a pointer ---------- */
  (function(){
    var UI={k:'i',sz:4,u:true},nB=0;
    function C(v){return {t:'c',v:v|0,ty:INT}}
    function op(o,a,b,ty){return {t:'op',op:o,a:a,b:b,ty:ty||UI}}
    function word(x){return Object.assign({},x,{bits:null,ty:UI,bw:true},x.t==='ind'?{a:low(x.a)}:{})}
    function wl(x){return {t:'lod',x:x,ty:UI}}
    function is(x){return !!x&&!!x.bits&&x.ty.sz===4&&x.ty.k==='i'}
    function low(e){return map(e,function(n){
      if(n.t!=='lod'||!is(n.x))return;
      var b=n.x.bits,up=32-b.sh-b.w,e=wl(word(n.x));if(up)e=op('shl',e,C(up));
      return op('shr',e,C(32-b.w),{k:'i',sz:4,u:!!n.x.ty.u});
    })}
    for(var i=0;i<L.length;i++){
      var x=L[i];
      if(x.k==='str'&&is(x.d)){
        var b=x.d.bits,m=((Math.pow(2,b.w)-1)*Math.pow(2,b.sh))>>>0,v=low(x.e),d=word(x.d),e;
        if(v.t==='c'){var c2=(i32(v.v)*Math.pow(2,b.sh))&m;e=op('and',wl(d),C(~m));if(c2)e=op('or',e,C(c2))}
        else{
          var W=wl(d);
          if(d.t==='ind'){var T={key:'B'+(nB++),where:'t',ty:INT,tmp:true},tv={t:'var',s:T,off:0,ty:INT};
            L.splice(i,0,{k:'str',d:tv,e:tag(wl(Object.assign({},d,{bwT:true})),x.ix),ix:x.ix});i++;W={t:'lod',x:tv,ty:INT}}
          var r=32-b.w-b.sh;e=op('shl',op('xor',v,b.sh?op('shr',W,C(b.sh)):W),C(32-b.w));if(r)e=op('shr',e,C(r));e=op('xor',e,W);
        }
        x.d=d;x.e=tag(e,x.ix);continue;
      }
      stMap(x,function(e){return tag(low(e),x.ix)});
    }
  })();

  /* ---------- g = f(); ... g ...: the reads that follow take the value stored, from where the call left it ---------- */
  (function(){
    var nT=0;
    for(var i=0;i<L.length;i++){
      var x=L[i];if(x.k!=='str'||x.d.t!=='var'||x.d.s.where!=='g'||x.d.off||x.e.t!=='call')continue;
      var gs=x.d.s,T=null;
      for(var k=i+1;k<L.length;k++){var z=L[k];if(z.k==='loc')continue;if(!/^(str|eval|ret|cjp)$/.test(z.k))break;
        var rd=false;stExprs(z).forEach(function(e){walk(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&n.x.s===gs&&n.x.off===0)rd=true})});
        if(rd){if(!T){T={key:'G'+(nT++),where:'t',ty:x.d.ty,tmp:true};L.splice(i,1,{k:'str',d:{t:'var',s:T,off:0,ty:T.ty},e:x.e,ix:x.ix},{k:'str',d:x.d,e:{t:'lod',x:{t:'var',s:T,off:0,ty:T.ty},ty:T.ty},ix:x.ix});k++}
          stMap(z,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&n.x.s===gs&&n.x.off===0)return {t:'lod',x:{t:'var',s:T,off:0,ty:T.ty},ty:n.ty}})})}
        if(z.k!=='str'||stExprs(z).some(hasCall)||z.d.t!=='var'||z.d.s===gs)break;
      }
    }
  })();

  /* ---------- a call's result used once in what follows is used where it comes, in $2 ---------- */
  (function(){
    function refs(e,s){var n=0;walk(e,function(x){if(x.t==='lod'&&x.x.t==='var'&&x.x.s===s)n++});return n}
    function stRefs(x,s){var n=0;stExprs(x).forEach(function(e){n+=refs(e,s)});if(x.k==='switch'&&x.tv.s===s)n++;return n}
    for(var i=0;i<L.length;i++){
      var x=L[i];if(x.k!=='str'||x.d.t!=='var'||!x.d.s.tmp||x.e.t!=='call')continue;
      var T=x.d.s,j=i+1;while(j<L.length&&L[j].k==='loc')j++;
      var y=L[j];if(!y||!/^(str|ret|cjp)$/.test(y.k)||stRefs(y,T)!==1||stExprs(y).some(hasCall))continue;
      if(y.k==='str'&&y.d.t==='var'&&y.d.s.where==='g'&&y.e.t==='lod'&&y.e.x.s===T){ /* g = f(); ... g ...: what follows takes the value stored */
        var gs=y.d.s,fw=false;
        for(var k2=j+1;k2<L.length;k2++){var z2=L[k2];if(z2.k==='loc')continue;if(z2.k!=='str'&&z2.k!=='eval'&&z2.k!=='ret'&&z2.k!=='cjp')break;
          var rd=false;stExprs(z2).forEach(function(e){walk(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&n.x.s===gs&&n.x.off===0)rd=true})});
          if(rd){stMap(z2,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&n.x.s===gs&&n.x.off===0)return {t:'lod',x:{t:'var',s:T,off:0,ty:T.ty},ty:n.ty}})});fw=true}
          if(stExprs(z2).some(hasCall)||z2.k==='str'&&(z2.d.t!=='var'||z2.d.s===gs)||z2.k!=='str')break;
        }
        if(fw)continue;
      }
      var more=false;for(var k=j+1;k<L.length;k++){var z=L[k];if(z.k==='lab'||z.k==='ujp'&&false)break;if(stRefs(z,T)){more=true;break}if(z.k==='str'&&z.d.t==='var'&&z.d.s===T)break}
      if(more)continue;
      var call=x.e,cr={t:'cres',call:call,ty:call.ty};stMap(y,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&n.x.s===T)return cr})});
      L[i]={k:'callpart',e:call,cr:cr}; /* the call ends its block; what follows takes its result */
    }
  })();

  /* ---------- a local array or structure whose address is never taken, reached only at places known when compiling: each
     place it is reached at is a variable of its own (in its place in the array when it is not given a register) ---------- */
  (function(){
    var A=new Map();
    function agg(s){return !!s&&s.where==='l'&&!s.tmp&&!!s.sym&&!!s.sym.type&&!scalar(s.sym.type)}
    function no(s){A.set(s,null)}
    function note(v,ty){if(v.t!=='var'||!agg(v.s)||A.get(v.s)===null)return;if(v.bits||v.whole||!ty||!scalar(ty)||v.off==null){no(v.s);return}
      if(!A.has(v.s))A.set(v.s,new Map());var k=v.off+":"+sg(ty),o=A.get(v.s).get(k);A.get(v.s).set(k,{off:v.off,ty:o?o.ty:ty,bw:!!(v.bw||o&&o.bw)})}
    function scan(e){walk(e,function(n){if(n.t==='lda')no(n.s);else if(n.t==='lod'&&n.x.t==='var')note(n.x,n.ty)})}
    L.forEach(function(x){stExprs(x).forEach(scan);if(x.k==='str'&&x.d.t==='var')note(x.d,x.d.ty);
      if(x.k==='narrow'||x.k==='switch')[x.s,x.t&&x.t.s].forEach(function(s){if(s&&A.has(s))no(s)})});
    var E=new Map();
    A.forEach(function(m,s){if(!m)return;var r=Array.from(m.values()).sort(function(a,b){return a.off-b.off});
      for(var i=1;i<r.length;i++)if(r[i].off<r[i-1].off+r[i-1].ty.sz){s.ovl=true;return} /* places that overlap (a union): the whole stays in memory */
      r.forEach(function(p){E.set(s.key+':'+p.off+':'+sg(p.ty),{key:s.key+'@'+p.off+':'+sg(p.ty),where:'l',sym:{type:p.ty,name:(s.sym.name||'')+'@'+p.off},elem:{s:s,off:p.off,ty:p.ty,bw:p.bw}})});
    });
    if(!E.size)return;
    function el(v,ty){return v.t==='var'&&ty?E.get(v.s.key+':'+v.off+':'+sg(ty)):null}
    function sg(ty){return ty.k==='i'&&ty.sz===4?'i4':tsig(ty)} /* (a word read as int or as unsigned is one place) */
    function sub(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='var'){var q=el(n.x,n.ty);if(q)return Object.assign({},n,{x:Object.assign({},n.x,{s:q,off:0})})}})}
    L.forEach(function(x){stMap(x,sub);if(x.k==='str'&&x.d.t==='var'){var q=el(x.d,x.d.ty);if(q)x.d=Object.assign({},x.d,{s:q,off:0})}});
  })();

  /* ---------- a pointer that holds a known address (p = &i; p += 2): it is that address where it is read, and what is loaded or
     stored through it is that place itself; a store to it that is stored again before anything may read it goes; a scalar whose
     address is then only compared or subtracted may live in a register, a place past its end being a place of its own ---------- */
  var freed=new Set();
  (function(){
    function pv(d){return !!d&&d.t==='var'&&!d.off&&!d.bits&&!d.s.tmp&&!!d.s.sym&&!!d.s.sym.type&&d.s.sym.type.k==='p'&&/^[gl]$/.test(d.s.where)&&!X.addrTaken.has(d.s.sym)}
    function ev(e,st){
      if(e.t==='lda')return e.s.where==='g'?{s:e.s,off:e.off||0}:null;
      if(e.t==='op'&&(e.op==='add'||e.op==='sub')&&e.b.t==='c'){var a=ev(e.a,st);return a?{s:a.s,off:a.off+(e.op==='add'?1:-1)*i32(e.b.v)}:null}
      if(e.t==='op'&&e.op==='add'&&e.a.t==='c'){var b=ev(e.b,st);return b?{s:b.s,off:b.off+i32(e.a.v)}:null}
      if(e.t==='lod'&&pv(e.x)&&st&&st.has(e.x.s))return st.get(e.x.s);
      return null;
    }
    function mk(v,n){var a={t:'lda',s:v.s,off:0,ty:n.ty,pos:n.pos};return v.off?{t:'op',op:'add',a:a,b:{t:'c',v:v.off,ty:INT,pos:n.pos},ty:n.ty,pos:n.pos}:a}
    function place(v,ty,n){var st=v.s.sym&&v.s.sym.type;var whole=!v.off&&st&&scalar(st)&&st.k===ty.k&&st.sz===ty.sz;
      return Object.assign({t:'var',s:v.s,off:v.off,ty:ty},whole?{}:{sep:true})}
    function sub(e,st){return map(e,function(n){
      if(n.t==='lod'&&pv(n.x)&&st.has(n.x.s))return mk(st.get(n.x.s),n);
      if(n.t==='lod'&&n.x.t==='ind'&&!n.x.bits){var a=sub(n.x.a,st),v=ev(a,null);if(v){v={s:v.s,off:v.off+(n.x.off||0)};var s0=v.s.sym&&v.s.sym.type;
        if(s0&&scalar(s0))return {t:'lod',x:place(v,n.ty,n),ty:n.ty,pos:n.pos,ptd:true}}
        return Object.assign({},n,{x:Object.assign({},n.x,{a:a})})}
    })}
    var src=new Map(),any=false;
    L.forEach(function(x,i){var ls=x.k==='ujp'||x.k==='cjp'?[x.l]:x.k==='switch'?(x.cl||[]).concat([x.def]):[];ls.forEach(function(l){if(!l)return;if(!src.has(l))src.set(l,[]);src.get(l).push(i)});
      if(x.k==='str'&&pv(x.d))any=true});
    if(!any)return;
    function dropG(st){st.forEach(function(v,s){if(s.where==='g')st.delete(s)})}
    var st=new Map(),live=true,at=new Map(),hit=false;
    for(var i=0;i<L.length;i++){
      var x=L[i];
      if(x.k==='lab'){var S=src.get(x.l)||[],ins=live?[st]:[],back=S.some(function(j){return j>=i});
        S.forEach(function(j){if(at.has(j))ins.push(at.get(j))});
        if(back||(x.l.refs||0)>S.length||!ins.length)st=new Map();
        else{st=new Map(ins[0]);ins.slice(1).forEach(function(o){st.forEach(function(v,s){var w=o.get(s);if(!w||w.s!==v.s||w.off!==v.off)st.delete(s)})})}
        live=true;continue}
      if(!live)st=new Map();
      var before=st;
      stMap(x,function(e){var r=sub(e,before);if(r!==e)hit=true;return r});
      if(x.k==='str'&&x.d.t==='ind'&&!x.d.bits){var v=ev(x.d.a,null),s0=v&&v.s.sym&&v.s.sym.type;if(v&&s0&&scalar(s0)){x.d=place({s:v.s,off:v.off+(x.d.off||0)},x.d.ty);x.ptd=true;hit=true}}
      var call=stExprs(x).some(hasCall)||/^(scall|sret|callpart)$/.test(x.k);
      if(call||x.k==='scopy'&&!(based(x.d)&&based(x.src))||x.k==='str'&&x.d.t==='ind'&&!based(x.d.a))dropG(st);
      if(x.k==='str'&&x.d.t==='var'){if(pv(x.d)){var nv=ev(x.e,null);if(nv)st.set(x.d.s,nv);else st.delete(x.d.s)}else st.forEach(function(v,s){if(s===x.d.s)st.delete(s)})}
      if(x.k==='ujp'||x.k==='cjp'||x.k==='switch')at.set(i,new Map(st));
      if(x.k==='ujp'||x.k==='switch'||x.k==='ret')live=false;
    }
    if(!hit)return;
    /* a store to a pointer that every path stores again before anything may read it */
    function readsP(y,s){var r=false;stExprs(y).forEach(function(e){walk(e,function(n){if(n.t==='call')r=true;if(n.t==='lod'&&(n.x.t==='var'&&n.x.s===s||n.x.t==='ind'&&!based(n.x.a)))r=true})});
      if(/^(scall|sret|callpart|switch|ret)$/.test(y.k)||y.k==='scopy'&&!based(y.src))r=true;return r}
    for(var i2=0;i2<L.length;i2++){var x2=L[i2];if(x2.k!=='str'||!pv(x2.d)||x2.d.s.where!=='g'||!ev(x2.e,null))continue;
      var s2=x2.d.s,k=-1;
      for(var j=i2+1;j<L.length;j++){var y=L[j];if(y.k==='str'&&y.d.t==='var'&&y.d.s===s2&&!y.d.off&&!readsP(y,s2)){k=j;break}if(readsP(y,s2)||y.k==='lab'&&y.l===X.exitL)break}
      if(k<0)continue;
      var ok=true;for(var j2=i2+1;j2<k&&ok;j2++){var z=L[j2];var ls=z.k==='ujp'||z.k==='cjp'?[z.l]:[];ls.forEach(function(l){var t=L.findIndex(function(q){return q.k==='lab'&&q.l===l});if(t<=i2||t>k)ok=false})}
      if(ok){L.splice(i2,1);i2--}
    }
    /* the scalars whose address is now only compared, subtracted or tested */
    var esc=new Set(),seenA=new Set();
    function scan(e,top){(function w(n,par,anc){if(!n)return;
        if(n.t==='lda'){seenA.add(n.s);var c=n,a=anc.slice();var p=par;while(p&&p.t==='op'&&(p.op==='add'||p.op==='sub')&&p.b.t==='c'&&p.a===c){c=p;a.pop();p=a[a.length-1]}
          var ok2=!p&&top||p&&p.t==='cmp'||p&&p.t==='op'&&p.op==='sub'&&p.a===c&&p.b.t!=='c';if(!ok2)esc.add(n.s)}
        var na=anc.concat([n]);kids(n).forEach(function(k2){w(k2,n,na)})})(e,null,[])}
    L.forEach(function(y){if(y.k==='cjp')scan(y.e,true);else{stExprs(y).forEach(function(e){scan(e,false)});if(y.k==='str'&&y.d.t==='ind')scan(y.d.a,false)}});
    seenA.forEach(function(s){if(!esc.has(s)&&s.where==='g'&&s.sym&&s.sym.type&&scalar(s.sym.type))freed.add(s)});
  })();
  /* ---------- which variables may live in registers: scalars whose address is not taken, always used whole ---------- */
  var bad=new Set(),seen=new Set();
  function lvSeen(d,ty){if(d.t!=='var'||d.sep)return;var s=d.s;seen.add(s);
    var st=s.tmp?s.ty:s.sym.type;if(d.off||d.bits||!scalar(st)||(ty&&!d.whole&&(ty.sz!==st.sz||isF(ty)!==isF(st))))bad.add(s)}
  function eSeen(e){walk(e,function(x){if(x.t==='lod'){if(x.x.t==='var')lvSeen(x.x,x.ty)}if(x.t==='lda'&&!freed.has(x.s))bad.add(x.s)})}
  L.forEach(function(x){stExprs(x).forEach(eSeen);if(x.k==='str'){if(x.d.t==='var'&&!x.narrow)lvSeen(x.d,x.d.ty)}if(x.k==='switch')lvSeen(x.tv,INT)});
  seen.forEach(function(s){
    if(bad.has(s))return;
    if(!s.tmp&&(X.addrTaken.has(s.sym)&&!freed.has(s)||!/^[lprg]$/.test(s.where)))return;
    if(!s.tmp&&s.where==='p'&&!s.pr)return;
    if(!s.tmp&&(s.where==='p'||s.where==='r')&&(X.va||s.pr&&s.pr.r==null&&s.pr.fr==null&&!s.pr.free))return; /* va_arg finds the arguments in memory; one passed on the stack stays there */
    cand.set(s,{s:s,ty:s.tmp?s.ty:s.sym.type,glob:s.where==='g',param:s.where==='p'||s.where==='r',n:ord++,rv:!s.tmp&&!!s.sym.rv});
  });
  function cv(x){return x&&x.t==='var'&&!x.sep?cand.get(x.s):null} /* the candidate an lvalue names */
  function stExprs(x){ /* the expressions a statement reads */
    switch(x.k){
      case 'str':return x.d.t==='ind'?[x.e,x.d.a]:[x.e];
      case 'cjp':case 'eval':case 'ret':case 'callpart':return [x.e];
      case 'scopy':return [x.d,x.src];case 'scall':return [x.d,x.e];case 'sret':return [x.src];
    }
    return [];
  }
  function stMap(x,f){ /* the statement with f applied to each expression it reads */
    switch(x.k){
      case 'str':x.e=f(x.e);if(x.d.t==='ind')x.d=Object.assign({},x.d,{a:f(x.d.a)});return;
      case 'cjp':case 'eval':case 'ret':case 'callpart':x.e=f(x.e);return;
      case 'scopy':x.d=f(x.d);x.src=f(x.src);return;case 'scall':x.d=f(x.d);x.e=f(x.e);return;case 'sret':x.src=f(x.src);return;
    }
  }
  /* what an expression reads: candidates, memory */
  function based(a){ /* an address made from a named variable's (&a[i], &s.f): what it reaches is in that variable, no other */
    if(a.t==='lda')return !a.s.vfp&&/^[gl]$/.test(a.s.where);
    if(a.t==='op'&&a.op==='add')return based(a.a)&&!hasLda(a.b)||based(a.b)&&!hasLda(a.a);
    if(a.t==='op'&&a.op==='sub')return based(a.a)&&!hasLda(a.b);
    return false;
  }
  function hasLda(e){var f=false;walk(e,function(n){if(n.t==='lda'||n.t==='lod'&&n.ty&&n.ty.k==='p')f=true});return f} /* (an address, or a pointer, in it) */
  function reads(e){
    var r={v:new Set(),mem:false,glob:false,call:false,um:false};
    walk(e,function(x){
      if(x.t==='call')r.call=true;
      if(x.t==='lod'){var c=cv(x.x);if(c){r.v.add(c);if(c.glob)r.glob=true}else{r.mem=true;if(!(x.x.t==='ind'&&based(x.x.a)||x.x.sep))r.um=true}}
    });
    return r;
  }
  function stReads(x){
    var r={v:new Set(),mem:false,glob:false,call:false,um:false};
    stExprs(x).forEach(function(e){var q=reads(e);q.v.forEach(function(c){r.v.add(c);if(c.glob)r.glob=true});r.mem=r.mem||q.mem;r.um=r.um||q.um;r.call=r.call||q.call});
    if(x.k==='switch'){var c=cv(x.tv);if(c)r.v.add(c)}
    if(x.k==='scopy'||x.k==='sret'){r.mem=true;if(!(x.k==='scopy'&&based(x.src)))r.um=true}
    return r;
  }
  function stWrites(x){ /* {def: the candidate set, all: memory and every global may change, some: memory may change} */
    var w={def:null,all:false,some:false};
    if(x.k==='str'){var c=cv(x.d);if(c){w.def=c;if(c.glob)w.some=true}else w.some=true;if(x.d.t==='ind'&&!based(x.d.a)||x.d.t==='str')w.all=true}
    if(x.k==='scopy'&&based(x.d)&&based(x.src))w.some=true;else if(x.k==='scopy'||x.k==='scall'||x.k==='sret')w.all=true;
    if(stReads(x).call)w.all=true;
    return w;
  }

  /* ---------- basic blocks: one starts at each label, and after each jump and call ---------- */
  var B,labB,exitB;
  function build(list){
    var cur=null;B=[];
    function nb(){cur={id:B.length,S:[],succ:[],pred:[],labs:[]};B.push(cur)}
    nb();
    list.forEach(function(x){
      if(x.k==='lab'){if(cur.S.some(function(y){return y.k!=='loc'}))nb();cur.labs.push(x.l);cur.S.push(x);return}
      cur.S.push(x);
      if(x.k==='ujp'||x.k==='cjp'||x.k==='switch'||stReads(x).call)nb();
    });
    labB=new Map();B.forEach(function(b){b.labs.forEach(function(l){labB.set(l,b)})});
    B.forEach(function(b,i){
      var last=null;for(var j=b.S.length-1;j>=0;j--)if(b.S[j].k!=='loc'&&b.S[j].k!=='lab'){last=b.S[j];break}
      function to(l){var t=labB.get(l);if(t&&b.succ.indexOf(t)<0)b.succ.push(t)}
      if(last&&last.k==='ujp')to(last.l);
      else if(last&&last.k==='switch'){last.cl.forEach(to);to(last.def)}
      else{if(last&&last.k==='cjp')to(last.l);if(B[i+1]&&b.succ.indexOf(B[i+1])<0)b.succ.push(B[i+1])}
    });
    B.forEach(function(b){b.succ.forEach(function(s){s.pred.push(b)})});
    exitB=labB.get(X.exitL);
  }
  build(L);
  function flatList(){var l=[];B.forEach(function(b){b.S.forEach(function(x){l.push(x)})});return l}

  /* ---------- copy propagation ---------- */
  function leaf(e){return e.t==='c'||e.t==='fc'||e.t==='lod'&&e.x.t==='var'&&!!cv(e.x)}
  var copyPhase=1; /* a variable copied into another (n = k) is the other only in its own block until the loops are done (1); then everywhere but the tests at the loops' feet (2) */
  function isCopy(f){var e=f.st.e;if(f.c.glob||f.c.cse||!(e.t==='lod'&&e.x.t==='var'&&cv(e.x)))return false;var sw=false;B.forEach(function(b){b.S.forEach(function(x){if(x.k==='switch'&&cv(x.tv)===f.c)sw=true})});return !sw} /* (a switch's own copy of its value is not one) */
  function copies(){ /* the second time: the copies, then a copy no longer read goes (nothing else that is not read) */
    copyPhase=2;var did=propagate();copyPhase=1;if(!did)return;
    var rd=new Set();B.forEach(function(b){b.S.forEach(function(x){stReads(x).v.forEach(function(c){rd.add(c)})})});
    B.forEach(function(b){for(var j=b.S.length-1;j>=0;j--){var x=b.S[j],c=x.k==='str'&&cv(x.d);if(c&&!c.glob&&!c.cse&&!rd.has(c)&&x.e.t==='lod'&&x.e.x.t==='var'&&cv(x.e.x))b.S.splice(j,1)}});
  }
  function propagate(){
    var facts=[],byS=new Map();
    B.forEach(function(b,i){var fromCall=new Set(),pb=B[i-1],pl=pb&&pb.S.filter(function(y){return y.k!=='loc'&&y.k!=='lab'}).pop();
      if(pl&&pl.k==='str'&&cv(pl.d)&&hasCall(pl.e)&&b.pred.length===1&&b.pred[0]===pb)fromCall.add(cv(pl.d)); /* the call that ends the block before */
      b.S.forEach(function(x){
      var w=x.k==='str'&&cv(x.d);if(w)fromCall.delete(w);
      if(x.k!=='str')return;var c=cv(x.d);if(!c||x.narrow)return;
      var r=reads(x.e);if(r.call||hasRes(x.e)){if(hasCall(x.e))fromCall.add(c);return}
      if(c.glob&&!leaf(x.e))return;
      if(hasInd(x.e))return; /* what is loaded through a pointer stays in its variable */
      /* what still holds the result register as a call or a body put in its caller left it is taken from it only in the block */
      var loc=Array.from(r.v).some(function(y){return y.rv||fromCall.has(y)});
      var f={id:facts.length,st:x,c:c,r:r,b:b,loc:loc};if(copyPhase===2&&!isCopy(f))return; /* the second time, only the copies */
      facts.push(f);byS.set(x,f);
    })});
    if(!facts.length)return false;
    function blockOnly(f){ /* an expression (not a variable's load) that reads memory or a global is used for its variable only in its own block */
      var e=f.st.e;if(f.loc||f.c.rv&&f.r.glob)return true;if(copyPhase===1&&isCopy(f))return true;if(leaf(e)||e.t==='lod'&&e.x.t==='var')return false;var r=reads(e);return r.glob||r.mem}
    function kills(f,w){
      if(w.def&&(w.def===f.c||f.r.v.has(w.def)))return true;
      if(w.all&&(f.c.glob||f.r.mem||f.r.glob))return true;
      if(w.some&&f.r.mem)return true;
      return false;
    }
    function step(set,x){
      var w=stWrites(x);
      if(w.def||w.all||w.some)set.forEach(function(id){if(kills(facts[id],w))set.delete(id)});
      var f=byS.get(x);if(f&&!f.r.v.has(f.c)&&!(w.some&&f.r.mem))set.add(f.id);
    }
    var IN=B.map(function(b,i){return i===0?new Set():null}),OUT=B.map(function(){return null});
    var changed=true;
    while(changed){changed=false;
      B.forEach(function(b,i){
        var s;
        if(i===0)s=new Set();else{var ps=b.pred.filter(function(p){return OUT[p.id]});if(!ps.length)s=null;else{s=new Set(OUT[ps[0].id]);ps.slice(1).forEach(function(p){s.forEach(function(id){if(!OUT[p.id].has(id))s.delete(id)})})}}
        if(!s)return;
        IN[i]=s;var o=new Set(s);b.S.forEach(function(x){step(o,x)});
        o.forEach(function(id){if(blockOnly(facts[id]))o.delete(id)});
        if(!OUT[i]||OUT[i].size!==o.size||Array.from(o).some(function(id){return !OUT[i].has(id)})){OUT[i]=o;changed=true}
      });
    }
    var did=false;
    B.forEach(function(b,i){
      var s=new Set(IN[i]||[]);
      b.S.forEach(function(x){
        var valid=new Map(),wx=stWrites(x);s.forEach(function(id){var f=facts[id];if(f.r.mem&&(wx.all||wx.some)&&x.k==='str'&&x.d.t!=='var')return;valid.set(f.c,f)}); /* not what reads memory into a store through a pointer */
        function sub(e){return map(e,function(n){
          if(n.t==='lod'&&n.x.t==='var'&&!n.held){var c=cv(n.x),f=c&&valid.get(c);if(f&&f.b!==b&&blockOnly(f))f=null;
            if(f&&copyPhase===2&&x.k==='cjp'&&labB.get(x.l)&&labB.get(x.l).id<=b.id)f=null; /* not into the test at a loop's foot */
            if(f&&deferLatch&&f.st.e.t==='c'&&x.k==='cjp'&&labB.get(x.l)&&labB.get(x.l).id<=b.id){n.defer=asType(f.st.e,c.ty);return} /* a constant reaches the test at a loop's foot only after the loops are done */
            if(f){did=true;var pr=asType(f.st.e,c.ty);return pr.t==='c'&&!c.s.tmp&&!c.rv?Object.assign({},pr,{pv:true}):pr}} /* (a declared variable's constant is marked) */
        })}
        stMap(x,function(e){return simp(sub(e))});
        if(x.k==='switch'&&!x.table){var c=cv(x.tv),f=c&&valid.get(c);if(f&&f.st.e.t==='lod'&&cv(f.st.e.x)){x.tv=f.st.e.x;did=true}} /* a table is reached from the switch's own copy */
        step(s,x);
      });
    });
    return did;
  }
  function asType(e,ty){ /* a value as the variable holds it */
    if(e.t==='c'&&ty.k==='i'&&ty.sz<4){var v=i32(e.v),b=8*ty.sz;v=ty.u?v&((1<<b)-1):(v<<(32-b))>>(32-b);return {t:'c',v:v,ty:ty}}
    if(ty.k==='i'&&ty.sz<4&&!(e.ty&&e.ty.k==='i'&&e.ty.sz<=ty.sz&&!!e.ty.u===!!ty.u))return {t:'cvt',a:e,ty:ty};
    if(isF(ty)&&e.ty&&(!isF(e.ty)||e.ty.sz!==ty.sz))return {t:'cvt',a:e,ty:ty};
    return e;
  }

  /* ---------- sums taken apart, their constants put last; constants worked out ---------- */
  function simp(e){
    if(!e||typeof e!=='object')return e;
    switch(e.t){
      case 'op':case 'cmp':e=Object.assign({},e,{a:simp(e.a),b:simp(e.b)});break;
      case 'neg':case 'bnot':case 'lnot':case 'cvt':e=Object.assign({},e,{a:simp(e.a)});break;
      case 'lod':if(e.x.t==='ind')e=Object.assign({},e,{x:Object.assign({},e.x,{a:simp(e.x.a)})});break;
      case 'call':e=Object.assign({},e,{f:e.f.ptr?{ptr:simp(e.f.ptr)}:e.f,args:e.args.map(simp)});break;
    }
    if(e.t==='op'&&!isF(e.ty)){
      if(e.a.t==='c'&&e.b.t==='c'){var v=fold(e.op,i32(e.a.v),i32(e.b.v),e.ty.u);if(v!=null)return {t:'c',v:v,ty:e.ty}}
      if(e.op==='add'||e.op==='sub')return sum(e);
      if(e.op==='mul'&&(e.b.t==='c'||e.a.t==='c')){var mc=e.b.t==='c'?e.b:e.a,mo=mc===e.b?e.a:e.b;if(i32(mc.v)===1)return mo;if(i32(mc.v)===0&&!hasRes(mo))return {t:'c',v:0,ty:e.ty}}
      if(e.op==='mul'&&e.b.t==='c'&&e.a.t==='op'&&(e.a.op==='add'||e.a.op==='sub')&&e.a.b.t==='c')return simp({t:'op',op:'add',a:{t:'op',op:'mul',a:e.a.a,b:e.b,ty:e.ty},b:{t:'c',v:Math.imul((e.a.op==='add'?1:-1)*i32(e.a.b.v),i32(e.b.v)),ty:INT},ty:e.ty});
    }
    if(e.t==='cmp'&&e.op==='!='&&e.b.t==='c'&&i32(e.b.v)===0&&(e.a.t==='cmp'||e.a.t==='lnot'))return e.a;
    if(e.t==='cmp'&&!isF(e.ty))return cmpNorm(e,!simpFull);
    return e;
  }
  function sum(e){ /* (x + c1) + (y + c2) is (x + y) + (c1 + c2): the constants of a sum come out to its end */
    function split(x){
      if(x.t==='c')return {x:null,k:i32(x.v)};
      if(x.t==='op'&&(x.op==='add'||x.op==='sub')&&x.b.t==='c'&&!isF(x.ty))return {x:x.a,k:(x.op==='add'?1:-1)*i32(x.b.v)};
      return {x:x,k:0};
    }
    if(e.b.t==='c'&&i32(e.b.v)===0)return e.a;
    var A=split(e.a),Bq=split(e.b),sg=e.op==='add'?1:-1,k=(A.k+sg*Bq.k)|0,core;
    if(A.k===0&&Bq.k===0||e.op==='add'&&e.b.t==='c'&&A.k===0)return e;
    if(A.x&&Bq.x)core={t:'op',op:e.op,a:A.x,b:Bq.x,ty:e.ty,pos:e.pos};
    else if(A.x)core=A.x;
    else if(Bq.x)core=sg>0?Bq.x:{t:'neg',a:Bq.x,ty:e.ty};
    else return {t:'c',v:k,ty:e.ty};
    return k?{t:'op',op:'add',a:core,b:{t:'c',v:k,ty:INT},ty:e.ty,pos:e.pos}:core;
  }
  var MIR={'<':'>','>':'<','<=':'>=','>=':'<=','==':'==','!=':'!='};
  function cmpNorm(e,late){ /* comparisons as uopt keeps them: less than, or greater or equal, the constant on the right; in the test
       before a loop's first time round (late) a constant is only brought to the right */
    var a=e.a,b=e.b,op=e.op,u=!!e.ty&&(!!e.ty.u||e.ty.k==='p');
    if(a.t==='c'&&b.t!=='c'){var t=a;a=b;b=t;op=MIR[op]}
    if(b.t==='c'&&(op==='<='||op==='>')){if(late&&!b.pv)return a===e.a?e:Object.assign({},e,{a:a,b:b,op:op}); /* (a constant a declared variable held, as the counter set before the loop, is brought to less-than too) */
      var v=i32(b.v),lim=u?-1:0x7FFFFFFF;
      if(v!==lim){b={t:'c',v:(v+1)|0,ty:b.ty,was:op};op=op==='<='?'<':'>='}
    }else if(b.t!=='c'&&(op==='<='||op==='>')){var t2=a;a=b;b=t2;op=MIR[op]}
    if(a===e.a&&b===e.b&&op===e.op)return e;
    return Object.assign({},e,{a:a,b:b,op:op});
  }
  function fold(op,x,y,u){
    switch(op){case 'add':return (x+y)|0;case 'sub':return (x-y)|0;case 'mul':return Math.imul(x,y);case 'and':return x&y;case 'or':return x|y;case 'xor':return x^y;
      case 'shl':return x<<(y&31);case 'shr':return u?(x>>>(y&31))|0:x>>(y&31);
      case 'div':return y?(u?((x>>>0)/(y>>>0))|0:Math.trunc(x/y)|0):null;case 'rem':return y?(u?((x>>>0)%(y>>>0))|0:(x%y)|0):null}
    return null;
  }


  /* ---------- liveness of the candidates, and what memory is read later ---------- */
  function liveness(mem,kill){ /* mem: a global is read wherever memory may be read, and where the function returns; kill: a call sets every global (its register must be loaded again after it) */
    var LIn=B.map(function(){return new Set()}),LOut=B.map(function(){return new Set()});
    var changed=true;
    function stUse(x){var r=stReads(x),u=new Set(r.v);if(mem&&(r.call||r.um||x.k==='scall'||x.k==='sret'))cand.forEach(function(c){if(c.glob)u.add(c)});
      if(mem&&r.call)cand.forEach(function(c){if(c.rv)u.add(c)}); /* the result register of a body put in its caller is kept until a call */
      stExprs(x).forEach(function(e){walk(e,function(n){if(n.ptd&&n.x.sep&&cand.has(n.x.s))u.add(cand.get(n.x.s))})}); /* (a place reached through a pointer, past a variable's end: the variable counts as read) */
      return u}
    while(changed){changed=false;
      for(var i=B.length-1;i>=0;i--){
        var b=B[i],o=new Set();
        b.succ.forEach(function(s){LIn[s.id].forEach(function(c){o.add(c)})});
        if(mem&&(b===exitB||!b.succ.length))cand.forEach(function(c){if(c.glob)o.add(c)});
        var s=new Set(o);
        for(var j=b.S.length-1;j>=0;j--){var x=b.S[j],w=stWrites(x);if(w.def&&!(x.k==="str"&&x.d.t!=="var"))s.delete(w.def);if(kill&&stReads(x).call)cand.forEach(function(c){if(c.glob)s.delete(c)});stUse(x).forEach(function(c){s.add(c)})}
        if(s.size!==LIn[i].size||Array.from(s).some(function(c){return !LIn[i].has(c)})){LIn[i]=s;changed=true}
        var cd=null;b.S.forEach(function(x){if(x.k==="str"&&stReads(x).call)cd=cv(x.d)});
        LOut[i]=kill&&b.S.some(function(x){return stReads(x).call})?new Set(Array.from(o).filter(function(c){return !c.glob||c===cd})):o; /* (but the one the call's result is put in) */
      }
    }
    return {In:LIn,Out:LOut,use:stUse};
  }
  /* ---------- assignments nothing reads ---------- */
  var dsN=0;
  function deadStores(){
    var lv=liveness(true),did=false,gOnce=dsN++===0;
    B.forEach(function(b,i){
      var s=new Set(lv.Out[i]);
      for(var j=b.S.length-1;j>=0;j--){
        var x=b.S[j],w=stWrites(x);
        if(x.k==='str'&&w.def&&!s.has(w.def)&&!x.ptd&&w.def.glob){ /* a global's store goes only the first time, what it read still counted (real c3: i %= 5 goes before *p = 3, the i /= 7 it read stays) */
          if(gOnce){b.S.splice(j,1);did=true;s.delete(w.def);lv.use(x).forEach(function(c){s.add(c)});continue}}
        else if(x.k==='str'&&w.def&&!s.has(w.def)&&!x.ptd){ /* (one stored through a pointer known to reach it stays) */
          if(hasCall(x.e)){x.k='eval';delete x.d}else if(hasRes(x.e)){x.k='eval';delete x.d;walk(x.e,function(n){if(n.t==='cres')x.e=n});did=true} /* (a call's result put in it: the call is still made) */else{b.S.splice(j,1);did=true;continue}
        }
        if(w.def)s.delete(w.def);
        lv.use(x).forEach(function(c){s.add(c)});
      }
    });
    /* a variable read only to work out its own next value (and not outside the function) is not needed */
    var other=new Set(),defd=new Set();
    B.forEach(function(b){b.S.forEach(function(x){var w=stWrites(x);if(w.def)defd.add(w.def);lv.use(x).forEach(function(c){if(c!==w.def||x.k!=='str')other.add(c)})})});
    defd.forEach(function(c){
      if(other.has(c)||c.glob)return;
      B.forEach(function(b){for(var j=b.S.length-1;j>=0;j--){var x=b.S[j];if(x.k==='str'&&cv(x.d)===c){if(hasCall(x.e)){x.k='eval';x.e=x.e;delete x.d}else if(hasRes(x.e)){x.k='eval';delete x.d;walk(x.e,function(n){if(n.t==='cres')x.e=n})}else b.S.splice(j,1);did=true}}});
    });
    return did;
  }

  var simpFull=true;B.forEach(function(b){b.S.forEach(function(x){stMap(x,simp)})});simpFull=false; /* later, a constant is only brought to the right (but see cmpNorm) */
  var deferLatch=true;
  for(var round=0;round<8;round++){var a1=propagate(),a2=deadStores();if(!a1&&!a2)break}
  deferLatch=false;
  /* a test of a constant: the jump always made, or never */
  for(var fr=0;fr<4;fr++){var fd=false;
    B.forEach(function(b){for(var j=b.S.length-1;j>=0;j--){var x=b.S[j];if(x.k==='loc'||x.k==='lab')continue;
      if(x.k==='cjp'&&x.e.t==='c'){fd=true;if((i32(x.e.v)!==0)===!!x.sense)b.S[j]={k:'ujp',l:x.l,ix:x.ix};else{x.l.refs--;b.S.splice(j,1)}}break}});
    if(!fd)break;build(flatList());
    for(var round2=0;round2<8;round2++){var c1=propagate(),c2=deadStores();if(!c1&&!c2)break}
  }

  /* ---------- an expression worked out twice: kept from the first time ---------- */
  var temps=[];
  function cseable(e){
    if(e.t==='op'||e.t==='cmp'||e.t==='neg'||e.t==='bnot'||e.t==='lnot'||e.t==='cvt')return !hasRes(e)&&(!isF(e.ty)||e.t!=='cmp');
    if(e.t==='lod'&&e.x.t==='ind'&&!e.x.bits)return !hasRes(e);
    if(e.t==='lod'&&e.x.t==='var'&&!e.agg&&!e.x.bits&&!cv(e.x))return !((isF(e.ty)||X.va)&&e.x.s.where==='p'); /* a variable that stays in memory, read twice (not a floating-point parameter passed on the stack, nor any parameter where va_arg reads them) */
    return false;
  }
  var idom=dominators();
  function dominators(){ /* each block's immediate dominator */
    var D=B.map(function(b,i){return i===0?new Set([b]):new Set(B)}),ch=true;
    while(ch){ch=false;for(var i=1;i<B.length;i++){var b=B[i],s=null;b.pred.forEach(function(p){if(!s)s=new Set(D[p.id]);else s.forEach(function(x){if(!D[p.id].has(x))s.delete(x)})});s=s||new Set();s.add(b);if(s.size!==D[i].size){D[i]=s;ch=true}}}
    return D;
  }
  function cse(){
    /* the occurrences of each expression, in order; one that a earlier one dominates with nothing changed between is redundant */
    var occ=[],adr=new Set(); /* a pointer plus a constant, as an address, is left to the load's offset */
    B.forEach(function(b){b.S.forEach(function(x){if(x.k==='str'&&x.d.t==='ind')adr.add(x.d.a);stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='lod'&&n.x.t==='ind')adr.add(n.x.a)})})})});
    function offAddr(n){return adr.has(n)&&n.t==='op'&&(n.op==='add'||n.op==='sub')&&n.b.t==='c'&&leaf(n.a)}
    B.forEach(function(b){b.S.forEach(function(x,j){stExprs(x).forEach(function(e,k){walk(e,function(n){if(offAddr(n))return;if(x.sr&&!(x.srInit&&n.t==='op'&&n.op==='mul'))return; /* (of the reduced counters' settings, the counter's products in their first values only) */
      if(cseable(n))occ.push({b:b,j:j,x:x,n:n,k:key(n),r:reads(n),br:x.k==='cjp'&&n===x.e&&n.t==='cmp'});
      if(n.t==='cmp'&&(n.op==='=='||n.op==='!=')&&!isF(n.ty))[n.a,n.b].forEach(function(c){if(c.t==='c'&&i32(c.v)!==0)occ.push({b:b,j:j,x:x,n:c,k:'K'+i32(c.v),r:reads(c)})}); /* beq and bne take no constant: one used twice is kept */
      if(n.t==='op'&&n.op==='add'&&adr.has(n))[n.a,n.b].forEach(function(c,i){var o2=i?n.a:n.b;if(c.t==='lda'&&c.s.where==='g'&&o2.t!=='c')occ.push({b:b,j:j,x:x,n:c,k:key(c),r:reads(c),ladr:true})}); /* a global array indexed twice in a block: its address is kept */
    })})})});
    var groups=new Map();
    occ.forEach(function(o){if(!groups.has(o.k))groups.set(o.k,[]);groups.get(o.k).push(o)});
    var best=null;
    groups.forEach(function(g,k){
      if(g.length<2)return;
      /* an occurrence that an earlier one reaches unchanged takes that one's value */
      var cl=[];
      g.forEach(function(o){for(var i=0;i<cl.length;i++)if(reaches(cl[i][0],o)){cl[i].push(o);return}cl.push([o])});
      cl.forEach(function(m){
        if(m.length<2||m.every(function(o){return o.br}))return; /* tests alone are not kept */
        if(m[0].ladr&&m.some(function(o){return o.b!==m[0].b}))return;
        var sz=size(m[0].n);if(!best||sz>best.sz)best={k:k,g:m,sz:sz};
      });
    });
    if(!best)return false;
    var g=best.g,f=g[0];
    /* the first time is what a variable is set to, in the same block as the others, and it loads through a pointer: if it is worked out again before the variable is
       read, the variable is what is kept (s = p[0]; return p[0] + s); read first, the value is kept apart and copied to the variable */
    var sv=f.x.k==='str'&&f.n===f.x.e&&!f.x.cse&&cv(f.x.d);
    if(sv&&hasInd(f.n)&&!sv.glob&&!sv.s.tmp&&sv.ty.k===f.n.ty.k&&sv.ty.sz===f.n.ty.sz&&g.every(function(o,i){return !i||o.b===f.b&&o.j>f.j})){
      var Sb=f.b.S,mem=new Set(g.slice(1).map(function(o){return o.n})),last=g[g.length-1].j,first=null,ok=true;
      for(var j=f.j+1;j<=last;j++){var y=Sb[j];
        stExprs(y).forEach(function(e){walk(e,function(n){if(first)return;if(mem.has(n))first='e';else if(n.t==='lod'&&n.x.t==='var'&&cv(n.x)===sv)first='s'})});
        if(j<last&&stWrites(y).def===sv)ok=false}
      if(ok&&first==='e'){
        var whole=new Set(g.filter(function(o){return o.x.k==='str'&&o.n===o.x.e}).map(function(o){return o.x}));
        g.slice(1).forEach(function(o){stMap(o.x,function(e){return map(e,function(n){if(n===o.n)return {t:'lod',x:{t:'var',s:sv.s,off:0,ty:sv.ty},ty:sv.ty}})})});
        /* another variable set to it once, while the first is set only once, is the first (s = p[0]; t = p[0]) */
        var nd=new Map();B.forEach(function(b){b.S.forEach(function(y){var d=stWrites(y).def;if(d)nd.set(d,(nd.get(d)||0)+1)})});
        g.slice(1).forEach(function(o){var tv=whole.has(o.x)&&cv(o.x.d);
          if(!tv||tv===sv||tv.glob||tv.param||tv.s.tmp||nd.get(tv)!==1||nd.get(sv)!==1||tv.ty.k!==sv.ty.k||tv.ty.sz!==sv.ty.sz)return;
          B.forEach(function(b){b.S.forEach(function(y){stMap(y,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&cv(n.x)===tv)return {t:'lod',x:{t:'var',s:sv.s,off:0,ty:sv.ty},ty:n.ty}})})})});
          Sb.splice(Sb.indexOf(o.x),1)});
        return true;
      }
    }
    var c=newTemp(f.n.ty);c.first=Math.min.apply(null,g.map(function(o){return o.n.pos==null?1e9:o.n.pos*4+1}));
    var members=g;
    var byX=new Map();members.forEach(function(o){if(!byX.has(o.x))byX.set(o.x,new Set());byX.get(o.x).add(o.n)});
    byX.forEach(function(ns,x){stMap(x,function(e){return map(e,function(n){if(ns.has(n))return {t:'lod',x:{t:'var',s:c.s,off:0,ty:c.ty},ty:c.ty}})})});
    var at=f.b.S.indexOf(f.x);
    if(f.n.t==='c'||f.n.t==='lda'||f.n.t==='lod'&&f.n.x.t==='var'){ /* a constant, an address, or a variable in memory: loaded where its block starts, if nothing in the block before changes it */
      var at0=0;while(at0<f.b.S.length&&f.b.S[at0].k==='lab')at0++;
      var clean=true;for(var q=at0;q<at;q++)if(killsE(f,f.b.S[q]))clean=false;
      if(clean)at=at0;
    }
    f.b.S.splice(at,0,{k:'str',d:{t:'var',s:c.s,off:0,ty:c.ty},e:f.n,cse:true,ix:f.x.ix});
    if(f.ladr){ /* ugen is told the array's address does not reach the stack, after the line's .loc */
      c.ladr='$sp';var ai=at+1;while(ai<f.b.S.length&&f.b.S[ai].k==='str'&&f.b.S[ai].cse)ai++;if(ai<f.b.S.length&&f.b.S[ai].k==='loc')ai++;
      f.b.S.splice(ai,0,{k:'alias',c:c,on:true,base:'$sp'});
    }
    return true;
  }
  function addr(a,off){ /* an address as what is not constant in it and a constant */
    var k=off||0;
    while(a.t==='op'&&(a.op==='add'||a.op==='sub')&&a.b.t==='c'){k+=(a.op==='add'?1:-1)*i32(a.b.v);a=a.a}
    return {k:key(a),off:k};
  }
  function reaches(f,o){ /* f's value still holds at o: f's block dominates o's, and nothing between changes what it reads */
    if(!idom[o.b.id].has(f.b))return false;
    if(f.b===o.b){if(o.j<f.j)return false;for(var j=f.j;j<o.j;j++)if(killsE(f,f.b.S[j]))return false;return true}
    for(var j2=f.j;j2<f.b.S.length;j2++)if(killsE(f,f.b.S[j2]))return false;
    for(var j3=0;j3<o.j;j3++)if(killsE(f,o.b.S[j3]))return false;
    /* every block on a path from f's block to o's */
    var seen=new Set([f.b]),stack=o.b.pred.slice(),ok=true;
    while(stack.length&&ok){var b=stack.pop();if(seen.has(b))continue;seen.add(b);if(b===o.b){}
      b.S.forEach(function(x){if(killsE(f,x))ok=false});b.pred.forEach(function(p){stack.push(p)})}
    return ok;
  }
  function killsE(f,x){
    var w=stWrites(x);
    if(w.def&&f.r.v.has(w.def))return true;
    if(x.k==='str'&&x.d.t==='ind'&&!f.r.glob&&!stReads(x).call&&f.n.t==='lod'&&f.n.x.t==='ind'){ /* a store through the same pointer, to another place */
      var q1=addr(x.d.a,x.d.off),q2=addr(f.n.x.a,f.n.x.off);
      if(q1.k===q2.k&&(q1.off+x.d.ty.sz<=q2.off||q2.off+f.n.ty.sz<=q1.off))return false;
    }
    if(w.all&&(f.r.mem||f.r.glob))return true;
    if(w.some&&f.r.mem)return true;
    return false;
  }
  function newTemp(ty){var s={key:'C'+temps.length,where:'t',ty:ty.k==='i'&&ty.sz<4?INT:ty,tmp:true,cse:true},c={s:s,ty:s.ty,glob:false,param:false,n:1000+temps.length,cse:true};temps.push(c);cand.set(s,c);return c}
  /* ---------- loops: the test at the bottom made a test for the end value, and what does not change in a loop worked out
     before it ---------- */
  (function(){
    var D,loops;
    function findLoops(){
      D=dominators();loops=[];
      B.forEach(function(b){b.succ.forEach(function(h){
        if(!D[b.id].has(h))return;
        var lp=loops.filter(function(l){return l.h===h})[0];if(!lp){lp={h:h,latch:b,body:new Set([h])};loops.push(lp)}
        var st=[b];lp.body.add(b);while(st.length){var x=st.pop();if(x===h)continue;x.pred.forEach(function(p){if(!lp.body.has(p)){lp.body.add(p);st.push(p)}})}
      })});
      loops.forEach(function(l){
        l.inner=!loops.some(function(m){return m!==l&&l.body.has(m.h)});
        l.outer=loops.filter(function(m){return m!==l&&m.body.has(l.h)});
        l.ok=l.h.pred.filter(function(p){return !l.body.has(p)}).every(function(p){return p.id===l.h.id-1}); /* entered only from the block before it */
      });
    }
    findLoops();
    if(!loops.length){copies();return}
    function before(h){ /* the block a loop is entered from, past blocks with only labels in them */
      var p=B[h.id-1];while(p&&p.id>0&&p.S.every(function(x){return x.k==='lab'||x.k==='loc'})&&p.pred.length===1)p=p.pred[0];return p}
    function defsIn(l){var d=new Set(),mem=false,call=false;l.body.forEach(function(b){b.S.forEach(function(x){var w=stWrites(x);if(w.def)d.add(w.def);if(w.all||w.some)mem=true;if(stReads(x).call)call=true})});return {d:d,mem:mem,call:call}}
    function invariant(e,dl){
      var r=reads(e);if(r.call||hasRes(e))return false;
      for(var c of r.v)if(dl.d.has(c))return false;
      if((r.mem||r.glob)&&(dl.mem||dl.call))return false;
      var stays=false;walk(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&!cv(n.x)&&n.x.s.where!=='g')stays=true});
      return !stays; /* a variable whose address is taken is read again each time */
    }
    function wide(n,c){ /* a constant the instruction cannot hold */
      var v=i32(c.v);if(n.t==='op'&&/^(and|or|xor)$/.test(n.op))return v<0||v>65535;
      if(n.t==='op'&&(n.op==='add'||n.op==='sub')||n.t==='cmp'&&(n.op==='<'||n.op==='>='))return v<-32768||v>32767;
      return false;
    }
    function lodv(c){return {t:'lod',x:{t:'var',s:c.s,off:0,ty:c.ty},ty:c.ty}}
    /* the test for the end value: i < n, i counting up by one, becomes i != n (i <= n: n+1 != i; i >= k counting down: i != k-1) */
    loops.forEach(function(l){
      if(!l.ok)return;
      var S=l.latch.S,t=null;for(var j=S.length-1;j>=0;j--)if(S[j].k!=='loc'&&S[j].k!=='lab'){t=S[j];break}
      if(!t||t.k!=='cjp'||labB.get(t.l)!==l.h||!t.sense||t.e.t!=='cmp'||isF(t.e.ty))return;
      var dl=defsIn(l),e=t.e;
      function iv(x){ /* x a variable set once in the loop, by itself plus or minus one, every time round */
        if(x.t!=='lod'||x.x.t!=='var')return null;var c=cv(x.x);if(!c||c.glob)return null;
        var defs=[];l.body.forEach(function(b){b.S.forEach(function(y){if(y.k==='str'&&cv(y.d)===c)defs.push({b:b,y:y})})});
        if(defs.length!==1||!D[l.latch.id].has(defs[0].b))return null;
        var v=defs[0].y.e;if(v.t!=='op'||v.op!=='add'&&v.op!=='sub'||v.b.t!=='c'||v.a.t!=='lod'||cv(v.a.x)!==c)return null;
        var st=(v.op==='add'?1:-1)*i32(v.b.v);return st===1||st===-1?{c:c,st:st}:null;
      }
      var A=iv(e.a),Bv=iv(e.b),ne=null;
      if([e.a,e.b].some(function(x){return x.t==='lod'&&x.x.t==='var'&&cv(x.x)&&cv(x.x).glob}))return; /* not against a global */
      if(e.op==='<'&&A&&A.st===1&&invariant(e.b,dl))ne={a:e.a,b:e.b};
      else if(e.op==='>='&&Bv&&Bv.st===1&&invariant(e.a,dl))ne={a:e.a.t==='c'?{t:'c',v:i32(e.a.v)+1,ty:e.a.ty}:{t:'op',op:'add',a:e.a,b:{t:'c',v:1,ty:INT},ty:e.a.ty,pos:e.pos},b:e.b};
      else if(e.op==='>='&&A&&A.st===-1&&invariant(e.b,dl))ne={a:e.a,b:e.b.t==='c'?{t:'c',v:i32(e.b.v)-1,ty:e.b.ty}:{t:'op',op:'add',a:e.b,b:{t:'c',v:-1,ty:INT},ty:e.b.ty}};
      else if(e.op==='<'&&Bv&&Bv.st===-1&&invariant(e.a,dl))ne={a:e.a,b:e.b};
      if(!ne)return;
      var cnt=(A||Bv).c,pb=before(l.h),pl=null;if(pb)for(var k=pb.S.length-1;k>=0;k--)if(pb.S[k].k!=='loc'&&pb.S[k].k!=='lab'){pl=pb.S[k];break}
      var bv=(A?e.b:e.a).t==='lod'&&cv((A?e.b:e.a).x);
      var entered=pl&&pl.k==='cjp'&&pl.guard&&pl.e.t!=='c'&&!(pl.e.t==='cmp'&&pl.e.a.t==='c'&&pl.e.b.t==='c')&&(!bv||reads(pl.e).v.has(bv))||(A?e.b:e.a).t==='c'&&pb&&pb.S.some(function(y){return y.k==='str'&&cv(y.d)===cnt&&y.e.t==='c'}); /* with no test first, both ends known */
      if(!entered){if(e.b.t==='c'&&e.b.was)t.e=Object.assign({},e,{op:e.b.was,b:{t:'c',v:(i32(e.b.v)-1)|0,ty:e.b.ty}});return} /* a loop gone into with no test first, from a value not known (do ... while): its test stays as it was written */
      t.e=Object.assign({},e,{op:'!=',a:ne.a,b:ne.b,lftr:true});
    });
    /* unrolling: a loop of straight code with no call, counting up by one to its end value, is made four times as long; before it,
       a loop goes round the times left over (or, when the count is known, that many copies of its code come first) */
    (function(){
      var did=false,un=0;
      loops.forEach(function(l){
        if(!l.inner||!l.ok)return;
        var dl=defsIn(l);if(dl.call)return;
        var ids=Array.from(l.body).map(function(b){return b.id}).sort(function(a,b){return a-b});
        if(ids[0]!==l.h.id||ids[ids.length-1]!==l.latch.id||ids.length!==l.latch.id-l.h.id+1)return;
        var st=[];for(var k=l.h.id;k<=l.latch.id;k++)B[k].S.forEach(function(x){st.push(x)});
        var code=st.filter(function(x){return x.k!=='loc'&&x.k!=='lab'});
        var t=code[code.length-1],y=code[code.length-2];
        if(!t||t.k!=='cjp'||!t.e.lftr||labB.get(t.l)!==l.h||!y||y.k!=='str')return;
        var c=cv(y.d);if(!c||c.glob||y.e.t!=='op'||y.e.op!=='add'||y.e.b.t!=='c'||i32(y.e.b.v)!==1||y.e.a.t!=='lod'||cv(y.e.a.x)!==c)return;
        var body=code.slice(0,-2);
        if(!body.length||body.length>4||body.some(function(x){return x.k!=='str'&&x.k!=='eval'||stWrites(x).def===c}))return;
        if(code.some(function(x){return /^(ujp|switch|callpart|ret)$/.test(x.k)})||code.filter(function(x){return x.k==='cjp'}).length!==1)return;
        var isI=function(x){return x.t==='lod'&&x.x.t==='var'&&cv(x.x)===c};
        var N=isI(t.e.a)?t.e.b:isI(t.e.b)?t.e.a:null;if(!N||!invariant(N,dl))return;
        var i0=null,i0st=null,pb=before(l.h);if(pb)for(var j=pb.S.length-1;j>=0;j--){var z=pb.S[j];if(z.k==='str'&&cv(z.d)===c){if(z.e.t==='c'){i0=i32(z.e.v);i0st=z}break}}
        function lodc(){return {t:'lod',x:{t:'var',s:c.s,off:0,ty:c.ty},ty:c.ty}}
        function copyAt(x,k,cst){ /* a copy of a statement with the counter plus k (or the constant cst) */
          function f(e){return simp(map(e,function(n){if(isI(n))return cst!=null?{t:'c',v:cst,ty:INT}:k?{t:'op',op:'add',a:lodc(),b:{t:'c',v:k,ty:INT},ty:c.ty}:lodc()}))}
          var y2=Object.assign({},x);stMap(y2,f);return y2;
        }
        var head=l.h.S[0],flat=flatList(),at=flat.indexOf(head),pre=[];
        var exitB=B[l.latch.id+1];if(!exitB)return;
        function labOf(b){var lb=b.labs[0];if(!lb){lb={refs:0};b.labs.push(lb);b.S.unshift({k:'lab',l:lb})}return lb}
        if(N.t==='c'&&i0!=null){
          var trip=i32(N.v)-i0;if(trip<4)return;
          var rem=trip%4;
          /* in the first copy, a variable still holding the constant set before the loop is that constant (what a copy sets is
             not a constant for the copies after it, as uopt folds it only later); the counter's own setting is made its value after the copies */
          var known=new Map(),gone=new Set();
          for(var j2=pb.S.length-1;j2>=0;j2--){var z2=pb.S[j2],w2=stWrites(z2);if(w2.all)break;var dc=w2.def;if(!dc||gone.has(dc))continue;gone.add(dc);if(dc!==c&&z2.k==='str'&&z2.e.t==='c')known.set(dc,z2.e)}
          /* an element a pointer variable's counter indexes is reached in these copies through a copy of the pointer, set before them */
          var bases=new Map(),hasI=function(e){var h=false;walk(e,function(n){if(isI(n))h=true});return h};
          function mark(x){var x2=Object.assign({},x);stMap(x2,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='ind'&&hasI(n.x.a))return Object.assign({},n,{x:Object.assign({},n.x,{ivb:true})})})});
            if(x2.k==='str'&&x2.d.t==='ind'&&hasI(x2.d.a))x2.d=Object.assign({},x2.d,{ivb:true});return x2}
          function rebase(a){
            var b=a.t==='op'&&a.op==='add'&&a.b.t==='c'?a.a:a,bc=b.t==='lod'&&b.x.t==='var'&&cv(b.x);
            if(!bc||bc.glob||bc.cse||b.ty&&b.ty.k!=='p')return a;
            if(!bases.has(bc)){var q=newTemp({k:'p',sz:4});q.first=2.5e6+bases.size;bases.set(bc,q);pre.unshift({k:'str',d:{t:'var',s:q.s,off:0,ty:q.ty},e:b})}
            var lq=lodv(bases.get(bc));return b===a?lq:Object.assign({},a,{a:lq});
          }
          for(var r=0;r<rem;r++)body.forEach(function(x){var y2=copyAt(mark(x),0,i0+r);
            stMap(y2,function(e){return simp(map(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&known.has(cv(n.x)))return known.get(cv(n.x))}))});
            stMap(y2,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='ind'&&n.x.ivb)return Object.assign({},n,{x:Object.assign({},n.x,{a:rebase(n.x.a)})})})});
            if(y2.k==='str'&&y2.d.ivb)y2.d=Object.assign({},y2.d,{a:rebase(y2.d.a)});
            var wd=stWrites(y2).def;if(wd)known.delete(wd);pre.push(y2)});
          if(rem){pre.push({k:'str',d:y.d,e:{t:'c',v:i0+rem,ty:INT}});pb.S.splice(pb.S.indexOf(i0st),1)}
        }else{
          var lx=labOf(exitB);
          var Rt=newTemp(INT),Bt=newTemp(INT);Bt.unr=++un;Rt.unr=++un;Bt.first=2e6+Bt.unr;Rt.first=2e6+Rt.unr;
          function lv(q){return {t:'var',s:q.s,off:0,ty:INT}}
          function ld(q){return {t:'lod',x:lv(q),ty:INT}}
          var from=i0!=null?{t:'c',v:i0,ty:INT}:lodc();
          pre.push({k:'str',d:lv(Rt),e:simp({t:'op',op:'and',a:simp({t:'op',op:'sub',a:N,b:from,ty:INT}),b:{t:'c',v:3,ty:INT},ty:INT}),cse:true});
          function bnd(){return {k:'str',d:lv(Bt),e:simp({t:'op',op:'add',a:ld(Rt),b:from,ty:INT}),cse:true}}
          var L33={refs:1},Lr={refs:1};
          pre.push(bnd());
          pre.push({k:'cjp',e:{t:'cmp',op:'==',a:ld(Bt),b:from,ty:INT},sense:true,l:L33});
          pre.push(bnd());
          pre.push({k:'lab',l:Lr});
          body.forEach(function(x){pre.push(copyAt(x,0))});
          pre.push({k:'str',d:y.d,e:y.e});
          pre.push({k:'cjp',e:{t:'cmp',op:'!=',a:ld(Bt),b:lodc(),ty:INT,lftr:true},sense:true,l:Lr});
          lx.refs++;pre.push({k:'cjp',e:{t:'cmp',op:'==',a:lodc(),b:N,ty:INT},sense:true,l:lx});
          pre.push({k:'lab',l:L33});
        }
        /* the loop itself: its code four times, the counter stepped by four */
        var last=body[body.length-1],li=0,lb=null;
        for(var k2=l.h.id;k2<=l.latch.id;k2++){var Sx=B[k2].S,q2=Sx.indexOf(last);if(q2>=0){lb=Sx;li=q2}}
        var more=[];for(var u=1;u<4;u++)body.forEach(function(x){more.push(copyAt(x,u))});
        lb.splice.apply(lb,[li+1,0].concat(more));
        y.e=Object.assign({},y.e,{b:{t:'c',v:4,ty:INT}});
        flat=flatList();at=flat.indexOf(head);
        flat.splice.apply(flat,[at,0].concat(pre));
        build(flat);did=true;
      });
      if(did)findLoops();
    })();
    /* in a loop's blocks, a variable set again further on in the same block, unread between, loses the first setting (the copies
       of a loop made longer that only the last one counts for) */
    loops.forEach(function(l){l.body.forEach(function(b){
      var later=new Set();
      for(var j=b.S.length-1;j>=0;j--){var x=b.S[j],w=stWrites(x),c=x.k==='str'&&cv(x.d);
        if(c&&!c.glob&&later.has(c)&&!hasCall(x.e)){b.S.splice(j,1);continue}
        if(w.all||stReads(x).call)later.clear();
        if(c&&!c.glob)later.add(c);
        stReads(x).v.forEach(function(y){later.delete(y)});
      }
    })});
    /* the copies now reach every block but the tests at the loops' feet; one no longer read goes */
    copies();
    /* strength reduction: in a loop, a multiple of a counter (and the address of an element it indexes) is a counter of its own,
       set before the loop and stepped where the counter is; a counter left only for the test is then replaced in it */
    var srn=0,srIns=new Map(),srAt=new Map();
    loops.slice().sort(function(a,b){return b.outer.length-a.outer.length}).forEach(function(l){
      if(!l.ok)return;
      var dl=defsIn(l),pre=[],ivs=[];
      l.body.forEach(function(b){b.S.forEach(function(y){
        if(y.k!=='str')return;var c=cv(y.d);if(!c||c.glob)return;
        var v=y.e;if(v.t!=='op'||v.op!=='add'&&v.op!=='sub'||v.b.t!=='c'||v.a.t!=='lod'||cv(v.a.x)!==c)return;
        var n=0;l.body.forEach(function(b2){b2.S.forEach(function(z){if(z.k==='str'&&cv(z.d)===c)n++})});
        if(n===1&&D[l.latch.id].has(b))ivs.push({c:c,st:(v.op==='add'?1:-1)*i32(v.b.v),y:y,b:b});
      })});
      ivs.forEach(function(IV){
        var c=IV.c;
        function lin(e){ /* e as k*c + the rest: {k, rest:[{e,sg}], k0}, or null */
          if(e.t==='lod'&&e.x.t==='var'&&cv(e.x)===c)return {k:1,rest:[],k0:0,mul:false};
          if(e.t==='c')return {k:0,rest:[],k0:i32(e.v),mul:false};
          var r=reads(e);if(!r.v.has(c)){if(invariant(e,dl))return {k:0,rest:[{e:e,sg:1}],k0:0,mul:false};return null}
          if(e.t==='op'&&(e.op==='add'||e.op==='sub')&&!isF(e.ty)){var A=lin(e.a),Bq=lin(e.b);if(!A||!Bq)return null;var sg=e.op==='add'?1:-1;
            return {k:A.k+sg*Bq.k,rest:A.rest.concat(Bq.rest.map(function(q){return {e:q.e,sg:sg*q.sg}})),k0:A.k0+sg*Bq.k0,mul:A.mul||Bq.mul}}
          if(e.t==='op'&&(e.op==='mul'||e.op==='shl')&&e.b.t==='c'){var M=lin(e.a);if(!M||M.rest.length)return null;var f=e.op==='mul'?i32(e.b.v):1<<i32(e.b.v);return {k:M.k*f,rest:[],k0:M.k0*f,mul:true}}
          return null;
        }
        var found=new Map();
        B.forEach(function(b){if(!l.body.has(b))return;b.S.forEach(function(x){
          if(x===IV.y)return;
          var tops=[];
          function down(n,adr){ /* the largest expressions of the counter with a product in them, and the addresses it indexes */
            if(!n)return;
            if(!adr&&n.t==='op'&&n.op==='mul'&&!isF(n.ty)){ /* a counter times what does not change in the loop */
              var pr=[[n.a,n.b],[n.b,n.a]].filter(function(q){return q[1].t!=='c'&&invariant(q[1],dl)&&(function(L2){return L2&&L2.k&&!L2.rest.length&&!L2.mul})(lin(q[0]))})[0];
              if(pr){tops.push({n:n,sym:{inv:pr[1],L:lin(pr[0])}});return}
            }
            if(adr||n.t==='op'&&/^(add|sub|mul|shl)$/.test(n.op)){var L0=lin(n);if(L0&&L0.k&&(adr?L0.k!==1||L0.rest.length:L0.k!==1)){tops.push({n:n,adr:adr});return}}
            if(n.t==='lod'&&n.x.t==='ind'){down(n.x.a,true);return}
            kids(n).forEach(function(k){down(k,false)});
          }
          stExprs(x).forEach(function(e){if(x.k==='str'&&x.d.t==='ind'&&e===x.d.a)down(e,true);else down(e,false)});
          tops.forEach(function(T){
            if(T.sym){var ks=key(T.n);if(!found.has(ks))found.set(ks,{n:T.n,sym:T.sym,occ:new Map(),all:[]});found.get(ks).occ.set(T.n,0);return}
            var L1=lin(T.n);if(!L1)return;
            if(T.adr)L1.rest.forEach(function(q,qi){var a=q.e;if(!L1.vf&&q.sg>0&&a.t==='lda'&&a.s.where==='l'&&!a.s.tmp&&!a.s.vfp){ /* a local array: from the frame's top, its place in each load and store */
              var r2=L1.rest.slice();r2[qi]={e:{t:'lda',s:VFP,off:0,ty:a.ty},sg:1};L1={k:L1.k,rest:r2,k0:L1.k0,mul:L1.mul,vf:{s:a.s,off:a.off||0}}}});
            var k=T.adr?'A'+L1.k+'|'+L1.rest.map(function(q){return q.sg+key(q.e)}).join(','):key(T.n); /* addresses on the same base share one counter, their difference an offset */
            if(!found.has(k))found.set(k,{n:T.n,L:L1,occ:new Map(),adr:T.adr,all:[],vf:!!L1.vf});var F0=found.get(k);F0.all.push({n:T.n,L:L1});if(L1.k0<F0.L.k0){F0.n=T.n;F0.L=L1}});
        })});
        /* only the largest: a product inside an address that is reduced goes with it */
        found.forEach(function(F,k){found.forEach(function(G){if(G!==F&&G.adr&&!F.adr){var inside=false;walk(G.n,function(n){if(n===F.n||key(n)===k)inside=true});if(inside)found.delete(k)}})});
        if(!found.size)return;
        found.forEach(function(F){if(F.vf){F.L={k:F.L.k,rest:F.L.rest,k0:0,mul:F.L.mul};F.rel=new Map();F.all.forEach(function(o){F.occ.set(o.n,o.L.k0+o.L.vf.off);F.rel.set(o.n,o.L.vf.s)});return} /* from the frame's top: every constant goes into the loads and stores */
          F.all.forEach(function(o){F.occ.set(o.n,o.L.k0-F.L.k0)})}); /* the one with the smallest constant is the counter */
        found.forEach(function(F){if(!F.sym)return;F.L={k:0,rest:[],k0:0};}); 
        var v0=null;
        (function(){ /* the counter's value as the loop is entered, if a constant set just before it */
          var p=before(l.h);
          if(p)for(var j=p.S.length-1;j>=0;j--){var y=p.S[j];if(y.k==='str'&&cv(y.d)===c){if(y.e.t==='c'){v0=i32(y.e.v);if(!l.ivSet)l.ivSet=y}return}}
        })();
        var after=IV.b.S.indexOf(IV.y)+1,steps=[],repl=new Map();
        found.forEach(function(F){
          var t=newTemp(F.adr?{k:'p',sz:4}:F.n.ty);t.sr=++srn;if(dl.call||F.vf)t.first=-1e6+srn; /* in a loop that calls, a reduced counter is given its register first (and one from the frame's top) */
          function rest(){var e=null;F.L.rest.forEach(function(q){e=!e?(q.sg>0?q.e:{t:'neg',a:q.e,ty:INT}):{t:'op',op:q.sg>0?'add':'sub',a:e,b:q.e,ty:F.n.ty}});return e}
          var cv0=v0!=null?F.L.k*v0+F.L.k0:null,init;
          if(F.sym){ /* times a value: set to it times the counter, stepped by it times the step, worked out before the loop */
            var SL=F.sym.L,iv0=v0!=null?SL.k*v0+SL.k0:null;
            init=iv0!=null?simp({t:'op',op:'mul',a:F.sym.inv,b:{t:'c',v:iv0,ty:INT},ty:F.n.ty}):F.n;
            var stT=newTemp(F.n.ty);stT.sr=++srn;if(dl.call)stT.first=-1e6+srn;
            pre.push({k:'str',d:{t:'var',s:t.s,off:0,ty:t.ty},e:init,sr:true});
            pre.push({k:'str',d:{t:'var',s:stT.s,off:0,ty:stT.ty},e:simp({t:'op',op:'mul',a:F.sym.inv,b:{t:'c',v:SL.k*IV.st,ty:INT},ty:F.n.ty}),sr:true});
            steps.push({k:'str',d:{t:'var',s:t.s,off:0,ty:t.ty},e:{t:'op',op:'add',a:lodv(t),b:lodv(stT),ty:t.ty},sr:true});
          }else{
          if(cv0!=null){var r=rest();init=r?simp(cv0?{t:'op',op:'add',a:r,b:{t:'c',v:cv0,ty:INT},ty:F.n.ty}:r):{t:'c',v:cv0,ty:INT}}
          else if(F.vf)init={t:'op',op:'add',a:F.L.k===1?lodv(c):{t:'op',op:'mul',a:lodv(c),b:{t:'c',v:F.L.k,ty:INT},ty:INT},b:F.L.rest[0].e,ty:F.L.rest[0].e.ty};
          else init=F.n.t==='op'&&F.n.op==='add'&&F.n.a.t==='lda'&&F.n.b.t!=='c'?Object.assign({},F.n,{a:F.n.b,b:F.n.a}):F.n; /* an array's address after what is added to it */
          pre.push({k:'str',d:{t:'var',s:t.s,off:0,ty:t.ty},e:init,sr:true,srInit:true});
          steps.push({k:'str',d:{t:'var',s:t.s,off:0,ty:t.ty},e:{t:'op',op:'add',a:lodv(t),b:{t:'c',v:F.L.k*IV.st,ty:INT},ty:t.ty},sr:true});
          }
          F.occ.forEach(function(d,n){repl.set(n,{t:t,d:d,rel:F.rel&&F.rel.get(n)})});
          F.t=t;
          var base=null;F.L.rest.forEach(function(q){if(q.e.t==='lda'&&q.sg>0)base=q.e.s.where==='g'?'$sp':'$gp'});
          if(base){l.alias=l.alias||[];l.alias.push({c:t,base:base})}
        });
        /* every place at once: each reduced expression by its counter (an address by the counter and an offset) */
        function rp(n){var R0=repl.get(n);return R0.d?{t:'op',op:'add',a:lodv(R0.t),b:{t:'c',v:R0.d,ty:INT},ty:R0.t.ty}:lodv(R0.t)}
        l.body.forEach(function(b){b.S.forEach(function(x){
          if(x.k==='str'&&x.d.t==='ind'&&repl.has(x.d.a)){var R2=repl.get(x.d.a);x.d=Object.assign({},x.d,{a:lodv(R2.t),off:x.d.off+R2.d,rel:R2.rel})}
          stMap(x,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='ind'&&repl.has(n.x.a)){var R1=repl.get(n.x.a);return Object.assign({},n,{x:Object.assign({},n.x,{a:lodv(R1.t),off:n.x.off+R1.d,rel:R1.rel})})}if(repl.has(n))return rp(n)})});})});
        IV.b.S.splice.apply(IV.b.S,[after,0].concat(steps));
        /* the counter kept only for the test against a constant: the test is made on a reduced counter */
        var S=l.latch.S,tt=null;for(var j=S.length-1;j>=0;j--)if(S[j].k!=='loc'&&S[j].k!=='lab'){tt=S[j];break}
        var other=0;l.body.forEach(function(b){b.S.forEach(function(x){if(x===IV.y||x===tt)return;if(stReads(x).v.has(c))other++})});
        var cl=null;try{cl=liveness(false)}catch(e){}
        var liveAfter=cl&&l.body.size&&B.some(function(b){return !l.body.has(b)&&b.pred.some(function(p){return l.body.has(p)})&&cl.In[b.id].has(c)});
        if(tt&&tt.k==='cjp'&&tt.e.lftr&&!other&&!liveAfter){
          var bnd=tt.e.a.t==='lod'&&cv(tt.e.a.x)===c?tt.e.b:tt.e.b.t==='lod'&&cv(tt.e.b.x)===c?tt.e.a:null,F1=null;
          found.forEach(function(F){if(!F.adr&&!F.sym&&(!F1||F.L.k0>=F1.L.k0))F1=F}); /* a multiple of the counter (the last made, when the loop was made longer), else an address */
          if(!F1)found.forEach(function(F){if(!F1&&F.adr)F1=F});if(!F1)found.forEach(function(F){if(!F1)F1=F});
          if(bnd&&F1&&F1.L.rest.every(function(q){return q.e.t==='lda'})&&(bnd.t==='c'||F1.L.rest.length&&!dl.call&&invariant(bnd,dl))){ /* not when the end would be worked out from a pointer in a variable, nor from a variable in a loop that calls */
            var r2=null;F1.L.rest.forEach(function(q){r2=!r2?q.e:{t:'op',op:q.sg>0?'add':'sub',a:r2,b:q.e,ty:F1.n.ty}});
            var kv=bnd.t==='c'?F1.L.k*i32(bnd.v)+F1.L.k0:0,be=r2?simp(kv?{t:'op',op:'add',a:r2,b:{t:'c',v:kv,ty:INT},ty:F1.n.ty}:r2):{t:'c',v:kv,ty:INT};
            if(bnd.t!=='c'){ /* an end in a variable: the end times the step, then the array's address */
              var kn2=F1.L.k===1?bnd:{t:'op',op:'mul',a:bnd,b:{t:'c',v:F1.L.k,ty:INT},ty:INT};if(F1.L.k0)kn2={t:'op',op:'add',a:kn2,b:{t:'c',v:F1.L.k0,ty:INT},ty:INT};
              be={t:'op',op:'add',a:kn2,b:r2,ty:F1.n.ty};
              var Et=newTemp({k:'p',sz:4});Et.sr=++srn;Et.first=3e6+srn;pre.push({k:'str',d:{t:'var',s:Et.s,off:0,ty:Et.ty},e:be,sr:true});be=lodv(Et)} /* set with the reduced counters, given its register after them */
            tt.e=Object.assign({},tt.e,{a:lodv(F1.t),b:be});
            IV.b.S.splice(IV.b.S.indexOf(IV.y),1);
          }
        }
        /* a test left as less-than (no test before the loop, its end not a constant then): made on the reduced address, unsigned */
        else if(tt&&tt.k==='cjp'&&!tt.e.lftr&&tt.e.t==='cmp'&&tt.e.op==='<'&&tt.sense&&IV.st===1&&!other&&!liveAfter&&tt.e.a.t==='lod'&&cv(tt.e.a.x)===c&&invariant(tt.e.b,dl)){
          var F2=null;found.forEach(function(F){if(!F2&&F.adr&&F.L.k>0)F2=F});
          if(F2&&F2.L.rest.every(function(q){return q.e.t==='lda'})){
            var r3=null;F2.L.rest.forEach(function(q){r3=!r3?q.e:{t:'op',op:q.sg>0?'add':'sub',a:r3,b:q.e,ty:F2.n.ty}});
            var kn=F2.L.k===1?tt.e.b:{t:'op',op:'mul',a:tt.e.b,b:{t:'c',v:F2.L.k,ty:INT},ty:INT};if(F2.L.k0)kn={t:'op',op:'add',a:kn,b:{t:'c',v:F2.L.k0,ty:INT},ty:INT};
            var be3=r3?{t:'op',op:'add',a:r3,b:kn,ty:F2.t.ty}:kn;
            if(r3&&tt.e.b.t!=='c'&&!tt.e.b.defer){ /* an end in a variable: the end times the step, then the array's address, set before the loop */
              var Et3=newTemp({k:'p',sz:4});Et3.sr=++srn;Et3.first=3e6+srn;pre.push({k:'str',d:{t:'var',s:Et3.s,off:0,ty:Et3.ty},e:{t:'op',op:'add',a:kn,b:r3,ty:F2.t.ty},sr:true});be3=lodv(Et3)}
            tt.e=Object.assign({},tt.e,{a:lodv(F2.t),b:be3,ty:F2.t.ty});
            IV.b.S.splice(IV.b.S.indexOf(IV.y),1);
          }
        }
      });
      if(pre.length){var first=l.h.S[0];if(!srIns.has(first))srIns.set(first,[]);if(l.ivSet)srAt.set(first,l.ivSet);pre.forEach(function(y){srIns.get(first).push(y)})}
    });
    /* the constants held back from the tests at the loops' feet now reach them (a product of two constants worked out; nothing else folded) */
    B.forEach(function(b){b.S.forEach(function(x){stMap(x,function(e){return map(e,function(n){
      if(n.t==='op'&&n.op==='mul'&&n.a.t==='lod'&&n.a.defer&&n.b.t==='c')return {t:'c',v:i32(n.a.defer.v)*i32(n.b.v),ty:n.ty};
      if(n.t==='lod'&&n.defer)return n.defer})})})});
    /* what does not change in a loop is worked out before it, in the outermost loop where it does not */
    var nh=0,ins=new Map(),adrs=new Set(),setAnywhere=new Set();
    B.forEach(function(b){b.S.forEach(function(x){var w=stWrites(x);if(w.def)setAnywhere.add(w.def)})});
    function readOut(c,l){var r=false;B.forEach(function(b){if(l.body.has(b))return;b.S.forEach(function(x){if(stReads(x).v.has(c))r=true})});return r}
    B.forEach(function(b){b.S.forEach(function(x){if(x.k==='str'&&x.d.t==='ind')adrs.add(x.d.a);stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='lod'&&n.x.t==='ind')adrs.add(n.x.a)})})})});
    function adrOf(n){return adrs.has(n)}
    loops.slice().sort(function(a,b){return a.outer.length-b.outer.length}).forEach(function(l){
      if(!l.ok)return;
      var dl=defsIn(l),found=new Map();
      var safe=new Set();l.body.forEach(function(b){if(D[l.latch.id].has(b))safe.add(b)});
      B.forEach(function(b){if(!l.body.has(b))return;b.S.forEach(function(x){stExprs(x).forEach(function(e){walk(e,function(n){
        var k=null;
        if(n.t==='cmp'&&(n.op==='=='||n.op==='!=')&&!isF(n.ty)||(n.t==='op'||n.t==='cmp')&&!isF(n.ty))[n.a,n.b].forEach(function(c){if(c.t==='c'&&i32(c.v)!==0&&(n.t==='cmp'&&(n.op==='=='||n.op==='!=')||wide(n,c))){var kk='K'+i32(c.v);if(!found.has(kk))found.set(kk,{n:c,occ:[]});found.get(kk).occ.push(c)}});
        if(n.t==='ldstr'||n.t==='fnaddr'||n.t==='lda')k=key(n);
        else if(n.t==='lod'&&n.x.t==='var'&&cv(n.x)&&cv(n.x).glob&&!dl.mem&&!dl.call&&!setAnywhere.has(cv(n.x))&&!readOut(cv(n.x),l)&&safe.has(b))k=key(n); /* a global the function never sets, read only in the loop */
        else if(cseable(n)&&!(x.k==='cjp'&&n===x.e)&&safe.has(b)&&invariant(n,dl)&&!(n.t==='op'&&(n.op==='add'||n.op==='sub')&&n.b.t==='c'&&leaf(n.a)&&adrOf(n)))k=key(n);
        if(k){if(!found.has(k))found.set(k,{n:n,occ:[]});found.get(k).occ.push(n)}
      })})})});
      found.forEach(function(F,k){ /* not an address that is only ever part of another that is worked out before the loop */
        var inOther=F.occ.every(function(o){var r=false;found.forEach(function(G){if(G!==F&&!r)G.occ.forEach(function(g){if(g!==o)walk(g,function(z){if(z===o)r=true})})});return r});
        if(inOther&&/^(lda|ldstr|fnaddr)$/.test(F.n.t))found.delete(k);
      });
      if(!found.size)return;
      var first=l.h.S[0];if(!ins.has(first))ins.set(first,[]);
      var G=before(l.h),gl=null;if(G)for(var gi=G.S.length-1;gi>=0;gi--)if(G.S[gi].k!=='loc'&&G.S[gi].k!=='lab'){gl=G.S[gi];break}
      if(!gl||gl.k!=='cjp'||!gl.guard)G=null; /* the block that makes the loop's first test */
      function kOcc(x,v){var r=[];stExprs(x).forEach(function(e){walk(e,function(n){
        if(n.t==='cmp'&&(n.op==='=='||n.op==='!=')&&!isF(n.ty)||(n.t==='op'||n.t==='cmp')&&!isF(n.ty))[n.a,n.b].forEach(function(k){if(k.t==='c'&&i32(k.v)===v&&v!==0&&(n.t==='cmp'&&(n.op==='=='||n.op==='!=')||wide(n,k)))r.push(k)})})});return r}
      found.forEach(function(F){
        var c=newTemp(F.n.ty);c.hoist=++nh;c.first=1e6+nh;
        if(F.n.t==='c'&&G){ /* a constant the first test needs too is set where that block starts, and used there */
          var gs=new Set();G.S.forEach(function(x){kOcc(x,i32(F.n.v)).forEach(function(k){gs.add(k)})});
          if(gs.size){G.S.forEach(function(x){stMap(x,function(e){return map(e,function(n){if(gs.has(n))return lodv(c)})})});
            var occ0=new Set(F.occ);l.body.forEach(function(b){b.S.forEach(function(x){stMap(x,function(e){return map(e,function(n){if(occ0.has(n))return lodv(c)})})})});
            var gi2=0;while(gi2<G.S.length&&G.S[gi2].k==='lab')gi2++;
            G.S.splice(gi2,0,{k:'str',d:{t:'var',s:c.s,off:0,ty:c.ty},e:F.n,cse:true,hoist:true,ix:G.S[gi2]?G.S[gi2].ix:first.ix});return}
        }
        if(F.n.t==='lda'&&F.n.s.where==='g'&&F.occ.every(function(o){return Array.from(adrs).some(function(a){var f=false;walk(a,function(z){if(z===o)f=true});return f})})){c.ladr='$sp';l.alias=l.alias||[];l.alias.push({c:c,base:'$sp'})} /* a global array's address, kept for the loop: ugen is told it does not reach the stack */
        var occ=new Set(F.occ);
        l.body.forEach(function(b){b.S.forEach(function(x){stMap(x,function(e){return map(e,function(n){if(occ.has(n))return lodv(c)})})})});
        ins.get(first).push({k:'str',d:{t:'var',s:c.s,off:0,ty:c.ty},e:F.n,cse:true,hoist:true,ix:first.ix});
      });
    });
    loops.forEach(function(l){ /* ugen is told the reduced pointer into an array does not reach the stack (or the globals) */
      if(!l.alias)return;
      var hi=l.h.S.findIndex(function(x){return x.k!=='lab'&&x.k!=='loc'});if(hi<0)hi=l.h.S.length; /* after the line's .loc */
      l.alias.slice().reverse().forEach(function(a){l.h.S.splice(hi,0,{k:'alias',c:a.c,on:true,base:a.base})});
      var S=l.latch.S;l.alias.slice().reverse().forEach(function(a){S.push({k:'alias',c:a.c,on:false,base:a.base})});
    });
    if(!ins.size&&!srIns.size&&!loops.some(function(l){return l.alias}))return;
    var flat=flatList();
    /* what is worked out before a loop goes in a block of its own just before it (each one made before those made before it); the
       reduced counters are set where the counter is set before the loop when nothing between changes what they are set from, else
       just before that block */
    ins.forEach(function(L2,first){var at=flat.indexOf(first);L2.forEach(function(y){flat.splice(at,0,y)});flat.splice(at,0,{k:'lab',l:{refs:0,pre:true}})});
    srIns.forEach(function(L2,first){var at=flat.indexOf(first);while(at>0&&(flat[at-1].hoist||flat[at-1].k==='lab'&&flat[at-1].l.pre))at--;
      var a0=srAt.get(first),ai=a0?flat.indexOf(a0):-1;
      if(ai>=0&&ai<at){var rd=new Set(),ok=true;L2.forEach(function(y){reads(y.e).v.forEach(function(v){rd.add(v)})});
        for(var q=ai+1;q<at&&ok;q++){var w=stWrites(flat[q]);if(w.all||w.def&&rd.has(w.def)||/^(cjp|ujp|switch)$/.test(flat[q].k)||flat[q].k==='lab'&&flat[q].l.refs||stReads(flat[q]).call)ok=false}
        if(ok)at=ai+1}
      L2.forEach(function(y){flat.splice(at++,0,y)})});
    build(flat);
  })();
  /* ---------- a load through a pointer that both a loop's first test and the test at its foot make, and the loop then makes
     again before anything changes it, is kept from the test ---------- */
  (function(){
    var Dm=dominators();
    function last(b){for(var j=b.S.length-1;j>=0;j--)if(b.S[j].k!=='loc'&&b.S[j].k!=='lab')return b.S[j];return null}
    function loads(e){var L2=[];walk(e,function(n){if(n.t==='lod'&&n.x.t==='ind'&&!n.x.bits&&!hasRes(n)){var r=reads(n.x.a);if(!r.mem&&!r.glob&&!r.call)L2.push(n)}});return L2}
    B.forEach(function(lt){
      var t=last(lt);if(!t||t.k!=='cjp'||!t.sense||hasCall(t.e))return;var h=labB.get(t.l);if(!h||h.id>lt.id||!Dm[lt.id].has(h))return;
      var outs=h.pred.filter(function(p){return p!==lt&&!Dm[p.id].has(h)});if(outs.length!==1)return;
      var g=outs[0],gt=last(g);
      while(g&&(!gt||gt.k!=='cjp')&&g.pred.length===1&&g.S.every(function(x){return x.k==='lab'||x.k==='loc'||x.k==='str'&&cv(x.d)&&cv(x.d).s.tmp&&!hasCall(x.e)})){g=g.pred[0];gt=last(g)}
      if(!g||!gt||gt.k!=='cjp'||!gt.guard||hasCall(gt.e))return;
      var mid=[];for(var k=g.id+1;k<h.id;k++)B[k].S.forEach(function(x){mid.push(x)}); /* between the first test and the loop */
      var lk=new Map();loads(t.e).forEach(function(n){lk.set(key(n),n)});
      loads(gt.e).forEach(function(n){
        var k=key(n);if(!lk.has(k))return;var rv=reads(n.x.a).v;
        function kills(x){var w=stWrites(x);return w.all||w.some||w.def&&rv.has(w.def)||stReads(x).call}
        if(mid.some(kills))return;
        var uses=[],stop=false;h.S.forEach(function(x){if(stop)return;stExprs(x).forEach(function(e){walk(e,function(m){if(m.t==='lod'&&m.x.t==='ind'&&key(m)===k)uses.push({x:x,m:m})})});if(kills(x))stop=true});
        if(!uses.length)return;
        var T=newTemp(n.ty);T.first=n.pos!=null?n.pos*4+1:null;
        function put(b,x){var i=b.S.indexOf(x);b.S.splice(i,0,{k:'str',d:{t:'var',s:T.s,off:0,ty:T.ty},e:n,cse:true,ix:x.ix})}
        function sub(x){stMap(x,function(e){return map(e,function(m){if(m.t==='lod'&&m.x.t==='ind'&&key(m)===k)return lodv(T)})})}
        put(g,gt);put(lt,t);sub(gt);sub(t);var done=new Set();uses.forEach(function(u){if(!done.has(u.x)){done.add(u.x);sub(u.x)}});
      });
    });
    function lodv(c){return {t:'lod',x:{t:'var',s:c.s,off:0,ty:c.ty},ty:c.ty}}
  })();
  idom=dominators();
  for(var cn=0;cn<50&&cse();cn++);
  (function(){ /* a kept value copied into another set once: the copy is the same register */
    var defs=new Map();B.forEach(function(b){b.S.forEach(function(x){var w=stWrites(x);if(w.def)defs.set(w.def,(defs.get(w.def)||0)+1)})});
    B.forEach(function(b){for(var j=0;j<b.S.length;j++){var x=b.S[j];
      if(x.k!=='str'||!x.cse||x.e.t!=='lod'||x.e.x.t!=='var')continue;var t=cv(x.d),u=cv(x.e.x);
      if(!t||!u||!t.cse||!u.cse||defs.get(t)!==1||defs.get(u)!==1)continue;
      B.forEach(function(b2){b2.S.forEach(function(y){stMap(y,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&n.x.s===t.s)return {t:'lod',x:{t:'var',s:u.s,off:0,ty:u.ty},ty:n.ty}})})})});
      b.S.splice(j,1);j--;
    }});
  })();

  var frameRel=0;
  /* ---------- an address in a local array kept in a register: it is kept as the frame's top plus what is added to the
     array's address, the array's place below the top going into each load and store made through it ---------- */
  (function(){
    var Rel=new Map(),defs=new Map();
    function isLoc(n){return n.t==='lda'&&n.s.where==='l'&&!n.s.vfp&&!n.s.tmp}
    function relOf(e){ /* the local array an address is worked out from, through what is added to it */
      if(isLoc(e))return e.s;
      if(e.t==='lod'&&e.x.t==='var'){var c=cv(e.x);return c&&Rel.get(c)||null}
      if(e.t==='op'&&e.op==='add'&&!isF(e.ty)){var a=relOf(e.a),b=relOf(e.b);return a&&b?'x':a||b}
      if(e.t==='op'&&e.op==='sub'&&!isF(e.ty)){var a2=relOf(e.a);return relOf(e.b)?'x':a2}
      return null;
    }
    function path(e,f){ /* the nodes along which the array's address is added in */
      f(e);if(e.t==='op'&&(e.op==='add'||e.op==='sub')){if(relOf(e.a))path(e.a,f);else if(e.op==='add'&&relOf(e.b))path(e.b,f)}
    }
    B.forEach(function(b){b.S.forEach(function(x){var c=x.k==='str'&&cv(x.d);if(c&&c.s.tmp&&!c.glob){if(!defs.has(c))defs.set(c,[]);defs.get(c).push(x)}})});
    defs.forEach(function(L2,c){var s=null;L2.forEach(function(x){walk(x.e,function(n){if(isLoc(n))s=n.s})});if(s)Rel.set(c,s)});
    if(!Rel.size)return;
    for(var round=0;round<20;round++){
      var bad=new Set();
      Rel.forEach(function(s,c){defs.get(c).forEach(function(x){if(relOf(x.e)!==s)bad.add(c)})});
      if(!bad.size){ /* each read of such a register: in an address, in the setting of another, or compared with the same array's */
        var ok=new Set(),all=[];
        function mark(e){path(e,function(n){if(n.t==='lod'&&n.x.t==='var')ok.add(n)})}
        B.forEach(function(b){b.S.forEach(function(x){
          var c=x.k==='str'&&cv(x.d);if(c&&Rel.has(c))mark(x.e);
          if(x.k==='str'&&x.d.t==='ind'&&typeof relOf(x.d.a)==='object'&&relOf(x.d.a))mark(x.d.a);
          stExprs(x).forEach(function(e){walk(e,function(n){
            if(n.t==='lod'&&n.x.t==='ind'){var r=relOf(n.x.a);if(r&&r!=='x')mark(n.x.a)}
            if(n.t==='cmp'){var ra=relOf(n.a),rb=relOf(n.b);if(ra&&ra!=='x'&&ra===rb){mark(n.a);mark(n.b)}}
            if(n.t==='lod'&&n.x.t==='var'&&Rel.has(cv(n.x)))all.push(n);
          })});
        })});
        all.forEach(function(n){if(!ok.has(n))bad.add(cv(n.x))});
      }
      if(!bad.size)break;
      bad.forEach(function(c){Rel.delete(c)});if(!Rel.size)return;
    }
    if(!Rel.size)return;
    function toV(e){return map(e,function(n){if(isLoc(n))return {t:'lda',s:VFP,off:n.off||0,ty:n.ty}})}
    function viaT(e){var t=false,d=false;path(e,function(n){if(isLoc(n))d=true;if(n.t==='lod'&&n.x.t==='var'&&Rel.has(cv(n.x)))t=true});return t&&!d} /* through a register, not the array's own address */
    B.forEach(function(b){b.S.forEach(function(x){
      var c=x.k==='str'&&cv(x.d);if(c&&Rel.has(c))x.e=toV(x.e);
      function fix(n){
        if(n.t==='lod'&&n.x.t==='ind'){var r=relOf(n.x.a);if(r&&r!=='x'&&viaT(n.x.a))return Object.assign({},n,{x:Object.assign({},n.x,{a:map(n.x.a,fix),rel:r})})}
        if(n.t==='cmp'){var ra=relOf(n.a),rb=relOf(n.b);if(ra&&ra!=='x'&&ra===rb)return Object.assign({},n,{a:toV(n.a),b:toV(n.b)})}
      }
      if(x.k==='str'&&x.d.t==='ind'){var r=relOf(x.d.a);if(r&&r!=='x'&&viaT(x.d.a))x.d=Object.assign({},x.d,{rel:r})}
      stMap(x,function(e){return map(e,fix)});
    })});
  })();

  (function(){ /* each value kept from the frame's top has a word of the frame (values set alike, one word) */
    var first=new Map();B.forEach(function(b){b.S.forEach(function(x){var c=x.k==='str'&&cv(x.d);if(c&&c.s.tmp&&!first.has(c))first.set(c,x.e)})});
    var ks=new Set();first.forEach(function(e,c){var v=false;B.forEach(function(b){b.S.forEach(function(x){if(x.k==='str'&&cv(x.d)===c)walk(x.e,function(n){if(n.t==='lda'&&n.s===VFP)v=true})})});if(v)ks.add(key(e))});
    frameRel=ks.size;
  })();

  /* ---------- a test of a variable is a test of it against 0 ---------- */
  B.forEach(function(b){b.S.forEach(function(x){
    if(x.k==='cjp'&&x.e.t==='lod'&&x.e.x.t==='var'&&!isF(x.e.ty)&&!x.e.x.s.cse)x.e={t:'cmp',op:'!=',a:x.e,b:{t:'c',v:0,ty:INT},ty:x.e.ty&&x.e.ty.k==='p'?x.e.ty:INT};
  })});
  /* ---------- registers ---------- */
  var lv=liveness(false,true),lvM=liveness(true);
  /* how deep in loops each block is: a loop is what a jump back to a block that comes before it on every path encloses */
  var depth=new Map(),DOM=dominators();B.forEach(function(b){depth.set(b,0)});
  B.forEach(function(b){b.succ.forEach(function(h){if(!DOM[b.id].has(h))return;
    var body=new Set([h,b]),st=[b];while(st.length){var x=st.pop();if(x===h)continue;x.pred.forEach(function(p){if(!body.has(p)){body.add(p);st.push(p)}})}
    body.forEach(function(x){depth.set(x,depth.get(x)+1)});
  })});
  function W(b){return Math.pow(8,depth.get(b)||0)} /* what a reference there counts for */
  var R=new Map(); /* candidate -> its information for the allocation */
  function info(c){if(!R.has(c))R.set(c,{c:c,blocks:new Set(),first:Infinity,uses:0,defs:0,cross:[],pref:[],ref:new Map(),def:new Set()});return R.get(c)}
  function bump(I,b){I.ref.set(b,(I.ref.get(b)||0)+1)}
  var pos=0,retB=new Set(),callEnd=new Map(),memB=new Set(),memX=new Set();
  function callOf(x){var c=null;stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='call')c=n})});return c}
  function argRegs(call){ /* the integer argument registers a call sets, and which candidate goes in each */
    var w=call.ty.k==='s'?4:0,allFp=w===0,L=[];
    call.args.forEach(function(a,i){
      var t=a.ty,fp=isF(t),d=fp&&(t.sz===8||!(call.fn&&call.fn.proto&&call.fn.params[i]&&call.fn.params[i].sz===4)),sz=d?8:t.k==='s'?Math.ceil(t.sz/4)*4:4;
      if(d)w=Math.ceil(w/8)*8;
      var cr=X.ipa&&call.f&&call.f.name&&X.ipa[call.f.name];if(cr==='mem')return; /* (-O3: where the function chose to have it) */
      if(w<16&&!(fp&&allFp&&i<2)){for(var k=0;k<sz/4&&w+4*k<16;k++)L.push({r:cr&&cr[i]!=null&&sz===4?cr[i]:4+w/4+k,c:k===0&&a.t==='lod'&&a.x.t==='var'?cv(a.x):null})}
      else if(fp&&allFp&&i<2)L.push({f:12+2*i,c:a.t==='lod'&&a.x.t==='var'?cv(a.x):null}); /* (the first two floating-point ones in $f12 and $f14) */
      if(!fp)allFp=false;w+=sz;
    });
    return L;
  }
  B.forEach(function(b,i){
    lv.In[i].forEach(function(c){info(c).blocks.add(b)});lv.Out[i].forEach(function(c){info(c).blocks.add(b)});
    var last=null;
    b.S.forEach(function(x){
      if(x.k!=='loc'&&x.k!=='lab')last=x;
      pos=x.ix!=null?x.ix*4:pos; /* in a statement: a declared variable it sets, the kept expressions, a temporary it sets, what it reads */
      if(x.k==='ret')retB.add(b);
      var r=stReads(x),ind=false;stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='lod'&&n.x.t==='ind'&&!based(n.x.a))ind=true})});var bsd=x.k==='scopy'&&based(x.d)&&based(x.src)||x.k==='str'&&x.d.t==='ind'&&based(x.d.a); /* reads or writes through a pointer, or a call */
      if(ind||r.call||x.k==='scopy'||x.k==='scall'||x.k==='sret'||x.k==='str'&&x.d.t!=='var'){memB.add(b);if(ind||!bsd&&(x.k==="scopy"||x.k==="scall"||x.k==="sret"||x.k==="str"&&x.d.t!=="var"))memX.add(b)}
      var w=stWrites(x);if(w.def){var I=info(w.def);I.blocks.add(b);if(!x.narrow){I.defs++;bump(I,b);I.def.add(b)}I.first=Math.min(I.first,pos+(w.def.s.tmp?2:0))}
      stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='lod'){var c=cv(n.x);if(c&&!n.x.whole){var J=info(c);J.blocks.add(b);J.uses++;bump(J,b);J.first=Math.min(J.first,pos+3)}}})});
      if(x.k==='switch'){var c=cv(x.tv);if(c){var K=info(c);K.uses++;bump(K,b);K.blocks.add(b);K.first=Math.min(K.first,pos+3)}}
    });
    var call=last&&callOf(last);
    if(call){
      var res=last.k==='str'?cv(last.d):null,ce={b:b,x:last,call:call,res:res,args:argRegs(call)};callEnd.set(b,ce);
      lv.Out[i].forEach(function(c){if(c!==res)info(c).cross.push(ce)});
      ce.args.forEach(function(a){if(a.c)info(a.c).pref.push({b:b,r:a.r,f:a.f})});
      if(res){var Ir=info(res);Ir.res=true;if(!lv.In[i].has(res)&&(Ir.ref.get(b)||0)<=1){Ir.blocks.delete(b);b.succ.forEach(function(s2){Ir.def.add(s2)})}} /* the result is set as the block ends (so it is set where the block after begins) */
    }
  });
  callEnd.forEach(function(ce,b){if(!(depth.get(b)||0))return; /* one set at a loop's foot and read where the loop's call is made spans that call */
    lv.In[b.id].forEach(function(c){var I=R.get(c);if(c!==ce.res&&!lv.Out[b.id].has(c)&&!c.glob&&!c.param&&!c.s.tmp&&I&&!I.def.has(b)&&b.pred.some(function(p){return p.id>b.id&&I.def.has(p)}))I.cross.push(ce)})});
  var promoted=[];
  var reach=new Set([B[0]]);(function(){var st=[B[0]];while(st.length){var b=st.pop();b.succ.forEach(function(s){if(!reach.has(s)){reach.add(s);st.push(s)}})}})(); /* (a block no path reaches does not count) */
  R.forEach(function(I,c){
    if(c.rv){promoted.push(I);return}
    if(c.s.elem&&!c.s.elem.bw&&lv.In[0].has(c))return; /* a place in an array read before it is set stays in memory (not the word of a bit-field) */
    var save=0,N=I.blocks.size||1;I.ref.forEach(function(n,b){save+=c.glob?n:n*W(b)});
    if(c.s.elem&&c.s.elem.bw&&lv.In[0].has(c))save--; /* (loaded as the function starts) */
    I.ends=Array.from(I.blocks).filter(function(b){return !lv.Out[b.id].has(c)});
    I.edges=[];I.blocks.forEach(function(b){if(lv.Out[b.id].has(c))b.succ.forEach(function(t){if(!I.blocks.has(t))I.edges.push({b:b,s:t})})}); /* where the range is left along a jump */
    if(c.glob){
      /* its range: where it is live and has been met on some path since the function started or since the last call (a call may
         read and set it: it is stored before the call, its range ending there, and loaded again where it is next needed); it is
         loaded where its range starts, at the start of the block */
      var refB=function(b){return b.S.some(function(x){return stReads(x).v.has(c)||x.k==='str'&&cv(x.d)===c})},avO=new Map(),avI=new Map(),chg=true;
      while(chg){chg=false;B.forEach(function(b){var a=b!==B[0]&&b.pred.some(function(p){return avO.get(p)});avI.set(b,a);
        b.S.forEach(function(x){if(stReads(x).v.has(c))a=true;if(stReads(x).call)a=false;if(x.k==="str"&&cv(x.d)===c)a=true});
        if(a!==!!avO.get(b)){avO.set(b,a);chg=true}})}
      I.blocks=new Set(Array.from(I.blocks).filter(function(b){return avI.get(b)||refB(b)}));
      if(B.some(function(b){var ce=callEnd.get(b);return ce&&ce.res===c&&I.blocks.has(b)}))return; /* (a call's result put in it is in the register from the block after the call) */
      I.def.forEach(function(b){I.blocks.add(b)}); /* where it is set and not read again in the register: stored there */
      I.ends=Array.from(I.blocks).filter(function(b){return !lv.Out[b.id].has(c)});
      I.edges=[];I.blocks.forEach(function(b){if(lv.Out[b.id].has(c))b.succ.forEach(function(t){if(!I.blocks.has(t))I.edges.push({b:b,s:t})})});
      if(I.cross.length||Array.from(I.blocks).some(function(b){return memX.has(b)}))return; /* a global stays in memory where memory is read or written through a pointer (and where a call sets it) */
      I.gload=[];var part=false;I.blocks.forEach(function(b){if(!lv.In[b.id].has(c))return;if(b===B[0]){I.gload.push({b:b});return}
        var np=b.pred.filter(function(p){return !avO.get(p)&&reach.has(p)});if(!np.length)return;
        if(np.length===b.pred.length)I.gload.push({b:b});else np.forEach(function(p){if(callEnd.has(p))I.gload.push({p:p});else if(p.succ.length===1)I.gload.push({e:p});else I.gload.push({j:{b:p,s:b}})})}); /* (where some paths have it already: at the end of each block that has not) */
      if(part)return;
      save-=I.gload.length;
      /* stored where its range ends when the register may hold what memory has not: it is set in the range, or the range began
         as the function started (the load there counts as setting it, as for a parameter); after a call it is loaded afresh */
      var dI=new Map(),dO=new Map(),dT=new Map(),dch=true,cE=function(b){return b.S.some(function(x){return stReads(x).call})};
      while(dch){dch=false;B.forEach(function(b){var d=b===B[0]?lv.In[0].has(c):b.pred.some(function(p){return dO.get(p)});dI.set(b,d);
        var kc=cE(b)&&!(callEnd.get(b)&&callEnd.get(b).res===c),o=(d||I.def.has(b))&&!kc,t=b!==B[0]&&b.pred.some(function(p){return dT.get(p)});t=(t||I.def.has(b))&&!kc;
        if(o!==!!dO.get(b)||t!==!!dT.get(b)){dO.set(b,o);dT.set(b,t);dch=true}})}
      I.dirtyB=function(b){return cE(b)?dI.get(b)||I.def.has(b):dO.get(b)};
      I.stEnds=I.ends.filter(function(b){return I.defs&&I.dirtyB(b)&&(cE(b)||lvM.Out[b.id].has(c))});
      I.stEdges=I.edges.filter(function(e){return I.defs&&dT.get(e.b)&&lvM.In[e.s.id].has(c)}); /* (along a jump out of the range, only when it was set) */
      save-=I.stEnds.length+1.5*I.stEdges.length; /* a store put along a jump costs more than one at the end of a block */
    }
    if(!I.cross.length){I.save=save;if(save<=0&&!(c.param&&c.s.pr.free))return;promoted.push(I);return} /* (a parameter whose register the function chooses always has one) */
    /* across calls: the whole range in a callee-saved register, or each piece between the calls in a register of its own,
       stored before a call and loaded after it where it must be */
    var net=save-3,pieces=split(I),pn=0; /* a callee-saved register: saved, restored, and the moves */
    pieces.forEach(function(P){if(P.save>0)pn+=P.save});
    I.save=net;
    var inLoop=I.cross.some(function(ce){return (depth.get(ce.b)||0)>0});
    if(net>0&&(net>pn||inLoop&&!c.s.tmp)){I.callee=true;promoted.push(I);return}
    var whole=0;pieces.forEach(function(P){whole+=P.save});
    if(whole>0){I.pieces=pieces;I.memB=new Set();promoted.push(I);return} /* the whole range in the register, stored and loaded round the calls, when that saves anything */
    if(pn<=0)return;
    I.pieces=pieces;I.memB=new Set();
    pieces.forEach(function(P){if(P.save<0)P.blocks.forEach(function(b){I.memB.add(b);I.blocks.delete(b)})});
    promoted.push(I);
  });
  function split(I){ /* the pieces of a range between the calls it lives across, and what a register saves in each */
    var c=I.c,cut=new Set(I.cross.map(function(ce){return ce.b})),left=new Set(I.blocks),L=[];
    while(left.size){
      var b0=left.values().next().value,P={blocks:new Set(),save:0},st=[b0];
      while(st.length){var b=st.pop();if(!left.has(b))continue;left.delete(b);P.blocks.add(b);
        if(!cut.has(b))b.succ.forEach(function(s){if(left.has(s))st.push(s)});
        b.pred.forEach(function(p){if(left.has(p)&&!cut.has(p))st.push(p)})}
      var n=0,dirty=false,load=0,store=0;
      P.blocks.forEach(function(b){n+=(I.ref.get(b)||0)*W(b);if(I.def.has(b))dirty=true;if(b===B[0]&&c.param)dirty=true;
        if(b===B[0]&&c.s.elem&&c.s.elem.bw&&lv.In[0].has(c))load++;
        b.pred.forEach(function(p){if(cut.has(p)&&lv.In[b.id].has(c))load+=W(p)})});
      I.cross.forEach(function(ce){if(P.blocks.has(ce.b)&&dirty)store+=W(ce.b)});
      P.save=n-load-store;L.push(P);
    }
    return L;
  }
  /* the order they are given registers in: as each is first met, and within a statement a declared variable it sets first, then
     the expressions kept in registers, then a temporary of accom's it sets, then what it reads; the parameters last */
  function ordk(I){return I.c.cse&&I.c.first!=null?I.c.first:I.first}
  promoted.sort(function(a,b){return (a.c.rv?0:1)-(b.c.rv?0:1)||(a.c.param&&!isF(a.c.ty)&&!a.c.s.pr.free?1:0)-(b.c.param&&!isF(b.c.ty)&&!b.c.s.pr.free?1:0)||ordk(a)-ordk(b)});
  (function(){function prio(I){return (I.save||0)/Math.max(1,I.blocks.size)}
    var at=[],cs=[];promoted.forEach(function(I,i){if(I.callee&&!I.c.param){at.push(i);cs.push(I)}});
    cs.sort(function(a,b){return prio(b)-prio(a)||ordk(a)-ordk(b)});at.forEach(function(i,k){promoted[i]=cs[k]});})();
  /* in a function that calls, the caller-saved candidates whose ranges meet four or more of the others' are given registers before
     the rest, by what each saves per block it lives in (Chow's priority); the rest still as first met */
  if(!X.leaf)(function(){function sv(I){var s=0;I.ref.forEach(function(n,b){s+=n*W(b)});return s/Math.max(1,I.blocks.size)}
    var at=[],cs=[];promoted.forEach(function(I,i){if(!I.callee&&!I.c.param&&!I.c.rv&&!isF(I.c.ty)){at.push(i);cs.push(I)}});
    function deg(I){var d=0;cs.forEach(function(J){if(J===I)return;for(var b of I.blocks)if(J.blocks.has(b)){d++;return}});return d}
    var con=cs.filter(function(I){return deg(I)>=4}),unc=cs.filter(function(I){return deg(I)<4});
    con.sort(function(a,b){return sv(b)-sv(a)||ordk(a)-ordk(b)});con.concat(unc).forEach(function(I,k){promoted[at[k]]=I});})();
  var POOL=[2,3,4,5,6,7,8,9,10,11,12,13,14,15,24,25],SAVED=[16,17,18,19,20,21,22,23],FPOOL=[0,2,16,18,4,6,8,10],FSAVED=[20,22,24,26,28,30],taken=new Map(); /* register -> blocks it is busy in */
  function busy(r,bs){var t=taken.get(r);if(!t)return false;for(var b of bs)if(t.has(b))return true;return false}
  function take(r,bs){if(!taken.has(r))taken.set(r,new Set());bs.forEach(function(b){taken.get(r).add(b)})}
  var used=new Set(),usedF=new Set(),usedS=new Set(),usedFS=new Set();
  /* a block that ends in a call: the call's result comes in $2, its arguments go in $4-$7 */
  function excluded(I,r){
    for(var b of I.blocks){
      var ce=callEnd.get(b);if(!ce)continue;
      if(ce.args.some(function(a){return a.r===r&&a.c!==I.c}))return true;
    }
    if(r===2&&!(I.res&&I.blocks.size<=1)&&!isF(X.ret)&&X.ret.k!=='v'){for(var b2 of I.blocks)if(retB.has(b2))return true} /* a call's result may stay there when it is used only in the block after the call */
    return false;
  }
  var resv=new Map(),resvF=new Map(); /* the registers the parameters come in, kept for them */
  promoted.forEach(function(I){var c=I.c;if(!c.param||isF(c.ty))return;var p=X.params.filter(function(q){return q.s===c.s})[0];if(p&&p.pr.r!=null&&!I.callee)resv.set(p.pr.r,I)});
  promoted.forEach(function(I){var c=I.c;if(!c.param||!isF(c.ty))return;var p=X.params.filter(function(q){return q.s===c.s})[0];if(p&&p.pr.fr!=null&&!I.callee)resvF.set(p.pr.fr,I)});
  function reserved(I,r){var J=resv.get(r);if(!J||J===I||J.reg!=null)return false;for(var b of I.blocks)if(J.blocks.has(b))return true;return false}
  var kg=new Set();B.forEach(function(b){b.S.forEach(function(x){var c=x.k==='str'&&cv(x.d);if(c&&c.cse){var r=reads(x.e);if(r.glob||r.mem)kg.add(c)}})}); /* (kept expressions that read a global or memory) */
  var rvCopy=new Set();B.forEach(function(b){b.S.forEach(function(x){var c=x.k==='str'&&cv(x.d);if(c&&c.rv&&x.e.t==='lod'){var y=cv(x.e.x);if(y&&!y.glob&&!(kg.has(y)&&!isF(y.ty)))rvCopy.add(y)}})}); /* what is copied into the result register may be that register */
  function tryR(I,r,pref){if(r===2&&I.c.param)return false; /* a parameter is never put in $2 */
    if(X.ipaS&&SAVED.indexOf(r)>=0&&I.cross.some(function(ce){var s=ce.call.f&&ce.call.f.name&&X.ipaS[ce.call.f.name];return s&&s.indexOf(r)>=0}))return false; /* (-O3: nor a saved register a function it lives across uses and leaves to it to save) */
    if(r===2&&!rvCopy.has(I.c)&&busy('rv',I.blocks))return false;
    if(busy(r,I.blocks)||excluded(I,r)||!pref&&reserved(I,r))return false;I.reg=r;take(r,I.blocks);if(SAVED.indexOf(r)>=0)usedS.add(r);else used.add(r);return true}
  function tryF(I,f,pref){if(f===0&&(I.c.param||I.cross.length))return false; /* (a parameter is never put in $f0, the result register) */
    for(var bx of I.blocks){var cx=callEnd.get(bx);if(cx&&cx.args.some(function(a){return a.f===f&&a.c!==I.c}))return false}
    if(!pref){var J=resvF.get(f);if(J&&J!==I&&J.freg==null)for(var by of I.blocks)if(J.blocks.has(by))return false}
    if(busy('f'+f,I.blocks)||f===0&&!rvCopy.has(I.c)&&busy('rvf',I.blocks))return false;if(f===0&&isF(X.ret)){for(var b of I.blocks)if(retB.has(b))return false}I.freg=f;take('f'+f,I.blocks);if(FSAVED.indexOf(f)>=0)usedFS.add(f);else usedF.add(f);return true}
  /* the register of a parameter never used is free from the start */
  X.params.forEach(function(p){if(p.pr&&p.pr.r!=null&&seen.has(p.s)){var c=cand.get(p.s),I=c&&R.get(c);if(!I||promoted.indexOf(I)<0)take(p.pr.r,new Set([B[0]]))}});
  promoted.forEach(function(I){
    var c=I.c,i;
    if(c.rv){if(isF(c.ty)){I.freg=0;take('rvf',I.blocks)}else{I.reg=2;take('rv',I.blocks);used.add(2)}return}
    if(isF(c.ty)){
      var pf=c.param&&X.params.filter(function(p){return p.s===c.s})[0];
      if(pf&&pf.pr.fr!=null&&!I.callee&&tryF(I,pf.pr.fr))return;
      if(!I.callee){for(i=0;i<I.pref.length;i++)if(I.pref[i].f!=null&&tryF(I,I.pref[i].f,true))return;
        if((pf||I.pref.some(function(q){return q.f!=null}))&&(tryF(I,12)||tryF(I,14)))return} /* (a parameter, or one passed to a call in one: the argument registers next) */
      var FL=I.callee?FSAVED:FPOOL;for(i=0;i<FL.length;i++)if(tryF(I,FL[i]))return;
      return;
    }
    var pp=c.param&&X.params.filter(function(p){return p.s===c.s})[0];
    if(I.callee){for(i=0;i<SAVED.length;i++)if(tryR(I,SAVED[i]))return;return}
    if(pp&&pp.pr.r!=null&&!(I.memB&&I.memB.has(B[0]))&&tryR(I,pp.pr.r))return; /* one that goes to memory as the function starts is loaded where it is free */
    if(I.res&&!I.cross.some(function(ce){return ce.res||ce.x.k!=='eval'})&&tryR(I,2))return; /* (not when it is loaded again after a call whose result comes in $2) */
    for(i=0;i<I.pref.length;i++)if(I.pref[i].r!=null&&tryR(I,I.pref[i].r,true))return;
    for(i=0;i<POOL.length;i++){if(I.cross.length&&POOL[i]===2)continue;if(tryR(I,POOL[i]))return}
  });

  /* a constant worked out before a loop that is given no register is used where it was, as it was */
  (function(){var K=new Map();B.forEach(function(b){b.S.forEach(function(x){if(x.k==='str'&&x.hoist&&x.e.t==='c'){var c=cv(x.d);if(c&&!regOf(c)){c.remat=true;K.set(c.s,{x:x,b:b})}}})});
    if(!K.size)return;
    K.forEach(function(v){v.b.S.splice(v.b.S.indexOf(v.x),1)});
    B.forEach(function(b){b.S.forEach(function(x){stMap(x,function(e){return map(e,function(n){if(n.t==='lod'&&n.x.t==='var'&&K.has(n.x.s))return Object.assign({},K.get(n.x.s).x.e)})})})});
  })();
  /* a test whose jump goes to the next thing done goes (after the registers are given out: what it tested still counted) */
  (function(){
    var seq=[];B.forEach(function(b){b.S.forEach(function(x){seq.push({b:b,x:x})})});
    var again=true;
    while(again){again=false;
      for(var i=0;i<seq.length;i++){
        var x=seq[i].x,cl=x.k==='cjp'&&hasCall(x.e)&&(x.e.t==='call'?x.e:x.e.t==='cmp'&&x.e.a.t==='call'&&x.e.b.t==='c'?x.e.a:null); /* a test of a call's result: the call stays */
        if(x.k!=='cjp'&&x.k!=='ujp'||x.k==='cjp'&&hasCall(x.e)&&!cl||x.l===X.exitL)continue;
        var j=i+1;while(j<seq.length&&(seq[j].x.k==='loc'||seq[j].x.k==='lab'&&seq[j].x.l!==x.l))j++;
        if(seq[j]&&seq[j].x.k==='lab'&&seq[j].x.l===x.l){var bS=seq[i].b.S;x.l.refs--;
          if(cl){var ev={k:'eval',e:cl,ix:x.ix};bS.splice(bS.indexOf(x),1,ev);seq[i]={b:seq[i].b,x:ev};continue}
          bS.splice(bS.indexOf(x),1);seq.splice(i,1);i--;again=true}
      }
    }
  })();
  /* ---------- the function as ugen is to have it ---------- */
  function regOf(c){var I=R.get(c);return I&&(I.reg!=null||I.freg!=null)?I:null}
  function rnode(I,ty){return I.freg!=null?{t:'reg',f:I.freg,ty:ty}:{t:'reg',r:I.reg,ty:ty}}
  function put(e,b){return map(e,function(n){
    if(n.t==='lod'&&n.x.t==='var'){var c=cv(n.x),I=c&&regOf(c);if(I){if(I.memB&&I.memB.has(b))return {t:'lod',x:home(c),ty:n.ty};return rnode(I,n.ty)}}
  })}
  /* what is not given a register stays in memory: accom's temporaries and the kept expressions then get a place on the stack */
  var memVars=0;
  cand.forEach(function(c,s){if(regOf(c)||c.remat)return;var I=R.get(c);if(I&&I.uses&&!c.glob)memVars++;if(s.tmp){s.where='l';s.spill=true}});
  (function(){ /* a local array or structure read in place (its address never taken, no bit-field in it, not a union read as another type) counts as one too */
    var direct=new Set(),adr=new Set();
    B.forEach(function(b){b.S.forEach(function(x){
      stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='lda'||n.t==='lod'&&n.x.t==='var'&&n.x.bits)adr.add(n.t==='lda'?n.s:n.x.s);else if(n.t==='lod'&&n.x.t==='var'&&n.x.s.where==='l'&&!cand.has(n.x.s))direct.add(n.x.s)})});
      if(x.k==='str'&&x.d.t==='var'&&x.d.bits)adr.add(x.d.s);if(x.k==='str'&&x.d.rel)adr.add(x.d.rel);
      stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='lod'&&n.x.rel)adr.add(n.x.rel)})}); /* (reached through a register kept from the frame's top) */
    })});
    direct.forEach(function(s){if(!adr.has(s)&&!s.tmp&&!s.home&&!s.ovl)memVars++});
    X.params.forEach(function(p){if(p.pr&&p.pr.r==null&&p.pr.fr==null&&isF(p.pr.t)&&seen.has(p.s)&&!regOf(cand.get(p.s)||{}))memVars++}); /* (and a floating-point parameter passed on the stack, read there) */
  })();
  function home(c){ /* where a variable in a register is kept across a call */
    var s=c.s;
    if(s.elem)return {t:'var',s:s.elem.s,off:s.elem.off,ty:c.ty}; /* a place in an array or structure: that place */
    if(c.param){var p=X.params.filter(function(q){return q.s===s})[0];return {t:'var',s:{key:s.key+'h',where:'p',pr:p.pr},off:0,ty:c.ty}}
    if(!s.hs)s.hs={key:s.key+'h',where:'l',sym:s.sym,ty:c.ty,spill:!!s.tmp,home:true};
    return {t:'var',s:s.hs,off:0,ty:c.ty};
  }
  var entry=[];
  X.params.forEach(function(p){
    var c=cand.get(p.s),I=c&&regOf(c);
    if(I){
      var own=p.pr.free||(I.reg!=null?p.pr.r===I.reg:p.pr.fr===I.freg);
      if(I.memB&&I.memB.has(B[0])){if(p.pr.r!=null||p.pr.fr!=null)entry.push({k:'str',d:home(c),e:p.pr.r!=null?{t:'reg',r:p.pr.r,ty:c.ty}:{t:'reg',f:p.pr.fr,ty:c.ty}})} /* its first piece is in memory: stored as the function starts */
      else if(!own&&I.freg!=null&&p.pr.r!=null){if(p.pr.d)entry.push({k:'raw',s:'\tmtc1\t$'+(p.pr.r+1)+', $f'+I.freg},{k:'raw',s:'\tmtc1\t$'+p.pr.r+', $f'+(I.freg+1)});else entry.push({k:'raw',s:'\tmtc1\t$'+p.pr.r+', $f'+I.freg})} /* a floating-point one that came in integer registers */
      else if(!own)entry.push({k:'str',d:rnode(I,c.ty),e:p.pr.r!=null&&I.reg!=null?{t:'reg',r:p.pr.r,ty:c.ty}:{t:'reg',f:p.pr.fr,ty:c.ty}});
      p.s.where='r';p.s.reg=null;p.s.freg=null;p.s.uopt=true;
    }else if(p.s.where==='r')p.s.where='p';
  });
  /* a global in a register is loaded where it is first needed in the block where its range starts (as the function starts, or
     after a call), or after the call along a jump that joins the range */
  var gLazy=new Map(),gEnd=[];
  promoted.forEach(function(I){if(!I.c.glob||!regOf(I.c))return;var m={t:'var',s:I.c.s,off:0,ty:I.c.ty};
    function at(b){if(!gLazy.has(b))gLazy.set(b,[]);gLazy.get(b).push({k:'str',d:rnode(I,I.c.ty),e:{t:'lod',x:m,ty:I.c.ty},c:I.c})}

    (I.gload||[]).forEach(function(g){if(g.b)at(g.b);else if(g.j)gEnd.push({j:g.j,s:{k:"str",d:rnode(I,I.c.ty),e:{t:"lod",x:m,ty:I.c.ty},back:true}});else if(g.e)gEnd.push({b:g.e,s:{k:"str",d:rnode(I,I.c.ty),e:{t:"lod",x:m,ty:I.c.ty}}});else{var ce=callEnd.get(g.p);(ce.call.spill||(ce.call.spill=[])).push({r:rnode(I,I.c.ty),m:m,st:false,ld:true})}});
  });
  /* the word of a bit-field read before it is set is loaded from its place as the function starts (in the order of the registers) */
  promoted.filter(function(I){return I.c.s.elem&&I.c.s.elem.bw&&I.reg!=null&&lv.In[0].has(I.c)&&!(I.memB&&I.memB.has(B[0]))}).sort(function(a,b){return a.reg-b.reg}).forEach(function(I){entry.push({k:'str',d:rnode(I,I.c.ty),e:{t:'lod',x:home(I.c),ty:I.c.ty}})});
  /* a global in a register goes back to memory at the end of each block where its range ends, when it is set somewhere in the
     function and memory is read before it is set again (by a call, as the call is made; through a pointer; after the return) */
  var endSt=new Map(),headSt=new Map(),edgeSt=new Map();
  promoted.filter(function(I){return I.c.glob&&I.defs&&regOf(I.c)}).sort(function(a,b){return (a.reg!=null?a.reg:100+a.freg)-(b.reg!=null?b.reg:100+b.freg)}).forEach(function(I){
    function st(){return {k:'str',d:{t:'var',s:I.c.s,off:0,ty:I.c.ty},e:rnode(I,I.c.ty),back:true}}
    var cE=function(b){return b.S.some(function(x){return stReads(x).call})};
    I.stEnds.forEach(function(b){var ce=callEnd.get(b);if(ce&&cE(b)&&ce.res!==I.c){(ce.call.spill||(ce.call.spill=[])).push({r:rnode(I,I.c.ty),m:{t:"var",s:I.c.s,off:0,ty:I.c.ty},st:true,ld:false});return} /* (its range ending at a call: stored as the call is made) */
      if(!endSt.has(b))endSt.set(b,[]);endSt.get(b).push(st())});
    I.stEdges.forEach(function(e){
      if(e.s.pred.length===1){if(!headSt.has(e.s))headSt.set(e.s,[]);headSt.get(e.s).push(st());return}
      var k=e.b.id+'>'+e.s.id;if(!edgeSt.has(k))edgeSt.set(k,{b:e.b,s:e.s,L:[]});edgeSt.get(k).L.push(st())});
  });
  gEnd.forEach(function(g){if(g.j){var k=g.j.b.id+">"+g.j.s.id;if(!edgeSt.has(k))edgeSt.set(k,{b:g.j.b,s:g.j.s,L:[]});edgeSt.get(k).L.push(g.s);return}if(!endSt.has(g.b))endSt.set(g.b,[]);endSt.get(g.b).push(g.s)});
  /* a variable in a caller-saved register is stored before each call it lives across and loaded after */
  promoted.forEach(function(I){if(!regOf(I.c)||I.callee)return;I.cross.forEach(function(ce){
    var before=!I.memB||!I.memB.has(ce.b),after=ce.b.succ.some(function(s){return I.blocks.has(s)&&lv.In[s.id].has(I.c)});
    var P=I.pieces&&I.pieces.filter(function(q){return q.blocks.has(ce.b)})[0],dirty=!P||Array.from(P.blocks).some(function(b){return I.def.has(b)||b===B[0]&&I.c.param});
    (ce.call.spill||(ce.call.spill=[])).push({r:rnode(I,I.c.ty),m:home(I.c),st:before&&dirty,ld:after});
  })});
  /* a store along a jump: after a test that falls that way, or after the test turned round, with a jump on */
  edgeSt.forEach(function(E){
    var b=E.b,S=b.S,ti=-1;for(var j=S.length-1;j>=0;j--)if(S[j].k!=='loc'&&S[j].k!=='lab'){ti=j;break}
    var t=ti>=0?S[ti]:null,next=B[b.id+1];
    function labOf(blk){var l=blk.labs[0];if(!l){l={refs:0};blk.labs.push(l);blk.S.unshift({k:'lab',l:l})}return l}
    if(t&&t.k==='ujp'){S.splice.apply(S,[ti,0].concat(E.L));return}
    if(t&&t.k==='cjp'&&labB.get(t.l)===E.s&&next&&next!==E.s){var lf=labOf(next);t.l.refs--;t.sense=!t.sense;t.l=lf;lf.refs++;var ls=labOf(E.s);ls.refs++;S.splice.apply(S,[ti+1,0].concat(E.L,[{k:'ujp',l:ls}]));return}
    if(t&&(t.k==='cjp'||t.k==='switch')){S.splice.apply(S,[ti+1,0].concat(E.L));return}
    S.splice.apply(S,[S.length,0].concat(E.L));
  });
  var out=entry.slice();
  B.forEach(function(b){
    var es=endSt.get(b),at=-1;
    if(es){for(var j=b.S.length-1;j>=0;j--){var y=b.S[j];if(y.k==='loc'||y.k==='lab')continue;at=/^(ujp|cjp|switch)$/.test(y.k)||stReads(y).call?j:j+1;break}if(at<0)at=b.S.length}
    var hs=headSt.get(b),hat=0;if(hs)while(hat<b.S.length&&b.S[hat].k==='lab')hat++;
    if(hs&&hat===0)hs.forEach(function(s){out.push(s)});
    var gl=new Map(),gq=gLazy.get(b)||[];gq.forEach(function(L){var jl=-1,j0=-1,jf=-1;b.S.forEach(function(x,j){if(x.k==='lab')return;if(jl<0)jl=j;if(x.k==='loc')return;if(j0<0)j0=j;if(jf<0&&stReads(x).v.has(L.c))jf=j});
      var at2=jl>=0?jl:b.S.length;if(!gl.has(at2))gl.set(at2,[]);gl.get(at2).push(L)}); /* (before the lines of the block's first statement when that needs it) */
    b.S.forEach(function(x,j){
      if(hs&&hat&&j===hat)hs.forEach(function(s){out.push(s)});
      if(gl.has(j))gl.get(j).forEach(function(s){out.push(s)});
      if(es&&j===at)es.forEach(function(s){out.push(s)});
      var pb=function(e){return map(put(e,b),function(n){if(n.t==='cres')return n.mapped})};
      var naOf=function(a){var r=null;walk(a,function(n){if(n.t==='lod'&&n.x.t==='var'){var c3=cv(n.x);if(c3&&c3.ladr&&regOf(c3))r=c3.ladr}});return r}; /* an address worked out from an array's kept address */
      stExprs(x).forEach(function(e){walk(e,function(n){if(n.t==='lod'&&n.x.t==='ind'){var na=naOf(n.x.a);if(na)n.x=Object.assign({},n.x,{na:na})}})});
      if(x.k==='str'&&x.d.t==='ind'){var na2=naOf(x.d.a);if(na2)x.d=Object.assign({},x.d,{na:na2})}
      if(x.k==='callpart'){x.cr.mapped=pb(x.e);return}
      if(x.back){out.push(x);return}
      if(x.k==='lab'&&x.l.pre)return; /* the start of a block made only for the loop's own values */
      if(x.k==='alias'){var Ia=regOf(x.c);if(Ia&&Ia.reg!=null)out.push({k:'raw',s:'\t.'+(x.on?'noalias':'alias')+'\t$'+Ia.reg+','+x.base});return}
      if(x.k==='str'){var c=cv(x.d),I=c&&regOf(c);x.e=pb(x.e);if(x.d.t==='ind')x.d=Object.assign({},x.d,{a:pb(x.d.a)});if(I){if(I.memB&&(I.memB.has(b)||!I.blocks.has(b)&&b.succ.length===1&&I.memB.has(b.succ[0])))x.d=home(c);else x.d=Object.assign(rnode(I,c.ty),{narrow:x.narrow})}} /* (a call's result set as its block ends goes where the block after keeps it) */
      else stMap(x,pb);
      if(x.k==='switch'){var c2=cv(x.tv),I2=c2&&regOf(c2);if(I2)x.reg=I2.reg;else x.mem=x.tv}
      out.push(x);
    });
    if(hs&&hat&&hat>=b.S.length)hs.forEach(function(s){out.push(s)}); /* a block of labels only: after them */
    if(gl.has(b.S.length))gl.get(b.S.length).forEach(function(s){out.push(s)});
    if(es&&at>=b.S.length)es.forEach(function(s){out.push(s)});
  });
  /* a place in an array or structure not given a register is that place */
  function unel(n){if(n.t==='lod'&&n.x.t==='var'&&n.x.s.elem)return Object.assign({},n,{x:Object.assign({},n.x,{s:n.x.s.elem.s,off:n.x.s.elem.off})})}
  out.forEach(function(x){if(x.k==='callpart'){if(x.cr&&x.cr.mapped)x.cr.mapped=map(x.cr.mapped,unel);return}stMap(x,function(e){return map(e,unel)});if(x.k==='str'&&x.d.t==='var'&&x.d.s.elem)x.d=Object.assign({},x.d,{s:x.d.s.elem.s,off:x.d.s.elem.off})});
  /* two cases of a switch made with tests (not a table) left together (what was between them gone): one label */
  (function(){var cl2=new Set();out.forEach(function(x){if(x.k==='switch'&&!x.table)(x.cl||[]).forEach(function(c){if(c)cl2.add(c)})});
    for(var li=0;li+1<out.length;li++){var j=li+1;while(j<out.length&&out[j].k==='loc')j++;
      var la=out[li],lb=out[j];if(!lb||la.k!=='lab'||lb.k!=='lab'||!cl2.has(la.l)||!cl2.has(lb.l))continue;
      var A0=la.l,B0=lb.l;out.forEach(function(x){if(x.l===B0&&x.k!=='lab')x.l=A0;if(x.def===B0)x.def=A0;if(x.brk===B0)x.brk=A0;if(x.cl)x.cl=x.cl.map(function(c){return c===B0?A0:c})});
      A0.refs=(A0.refs||0)+(B0.refs||0);out.splice(li+1,j-li);li--;}})(); /* (with the lines of what went) */
  /* a signed comparison with 1 is one with 0 (x < 1 is x <= 0, x >= 1 is x > 0), which the machine tests without a constant */
  function one(n){
    if(n.t!=='cmp'||n.b.t!=='c'||i32(n.b.v)!==1||isF(n.ty)||n.ty&&(n.ty.u||n.ty.k==='p')||(n.op!=='<'&&n.op!=='>='))return;
    return Object.assign({},n,{a:map(n.a,one),op:n.op==='<'?'<=':'>',b:{t:'c',v:0,ty:n.b.ty}});
  }
  out.forEach(function(x){if(x.k!=='callpart')stMap(x,function(e){return map(e,one)})});
  return {IR:out,regs:used,fregs:usedF,saved:usedS,fsaved:usedFS,memVars:memVars,frameRel:frameRel,
    preg:X.params.map(function(p){var c=cand.get(p.s),I=c&&regOf(c);return I&&I.reg!=null?I.reg:null})};
}
P.irixUopt=U;
});
