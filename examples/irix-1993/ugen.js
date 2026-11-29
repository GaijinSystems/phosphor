/* PHOSPHOR-9 terminal: machine "irix-1993", what cc -S writes: the MIPS assembler of the C 3.10.1 compiler (accom, then ugen), for the
   programs cc.js compiles. From what accom made of the source (the declarations, each function's statements and expressions with
   their types) it writes name.s as ugen does: ".verstamp 2 40"; the data in the order it was declared (.lcomm for what has no
   initializer, .sdata for what fits in 8 bytes and so goes by $gp, .data for the rest, initializers as .word, .double and .float,
   strings as .ascii under labels $$n numbered as accom numbers its symbols); .extern for each external variable a header or the
   program declares; then each function: .ent, the frame (the argument area, the saved registers, the locals with the first declared
   on top, accom's temporaries under them), .mask, .fmask and .frame, the code with .loc and the source line it comes from, and .end.
   The code follows ugen: o32 calls (arguments in $4-$7 and $f12/$f14, the rest on the stack, the result in $2 or $f0); the scratch
   registers taken in turn ($14 $15 $24 $25 $8-$13, $f4-$f18); a value kept in its register while the block still uses it (with -O1
   across lines, with -O0 within a line); accom's temporaries in $16-$23 and $f20-$f30, saved by the function, or in a function that
   calls nothing in the argument registers its parameters leave free; loops tested at the bottom; switch by a table or a chain of
   tests; and at -O1 the branches tidied (none to the next line, none to a branch, no code that cannot be reached). With -g ugen keeps
   every branch and line and brackets the body with .bgnb and .endb. With -O2 (and -O) uopt runs first (uopt.js): the
   variables it keeps in registers are used where they are, its switch tables come at the end of the switch, its tests of a chain
   at the end with the default after them, and a function with no frame returns from where a branch to its end would go.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
'use strict';

var TQ0=[14,15,24,25,8,9,10,11,12,13],FQ=[4,6,8,10,16,18],INT={k:'i',sz:4},PTR={k:'p',sz:4};
function rn(r){return r===29?'$sp':'$'+r}
function fr(r){return '$f'+r}
function hex8(n){return '0x'+(n>>>0).toString(16).toUpperCase().padStart(8,'0')}
function dbl(v){var s=Number(v).toExponential(16),m=/^(-?[\d.]+)e([+-])(\d+)$/.exec(s);return m?m[1]+'e'+m[2]+(m[3].length<2?'0':'')+m[3]:s}
function al8(n){return Math.ceil(n/8)*8}
function localAlign(t){return t.k==='a'||t.k==='s'?Math.max(4,alignOf(t)):alignOf(t)}
function alignOf(t){return t.k==='a'?alignOf(t.of):t.k==='s'?(t.al||1):t.k==='fn'?4:Math.max(1,t.sz)}
function isF(t){return !!t&&t.k==='f'}
function isD(t){return !!t&&t.k==='f'&&t.sz===8}
function i32(v){return typeof v==='bigint'?Number(BigInt.asIntN(32,v)):(Number(v)|0)}
function esc(bytes){var s='';bytes.forEach(function(b){s+=b>=32&&b<127&&b!==34&&b!==92?String.fromCharCode(b):'\\X'+b.toString(16).toUpperCase().padStart(2,'0')});return s}
function isBr(c){return !!c&&!!c.op&&/^(b|beq|bne|blt|bgt|ble|bge|bltu|bgtu|bleu|bgeu|bc1t|bc1f)$/.test(c.op)}
function tgt(c){var x=c.a[c.a.length-1];return x&&x.l}
function setTgt(c,l){c.a[c.a.length-1]={l:l}}

function flat(v){ /* an address as base + constant + the rest */
  if(v.t==='op'&&(v.op==='add'||v.op==='sub'&&v.b.t==='c')&&v.ty.k!=='f'){
    var L=flat(v.a);
    if(v.b.t==='c'){L.off+=(v.op==='add'?1:-1)*i32(v.b.v);return L}
    var R2=flat(v.b);
    if(L.base&&R2.base)return {base:L.base,off:L.off,terms:L.terms.concat([v.b])};
    return {base:L.base||R2.base,off:L.off+R2.off,terms:L.terms.concat(R2.terms)};
  }
  if(v.t==='c')return {base:null,off:i32(v.v),terms:[]};
  if(v.t==='lda')return {base:v,off:v.off||0,terms:[]};
  if(v.t==='ldstr')return {base:v,off:v.off||0,terms:[]};
  return {base:null,off:0,terms:[v]};
}
/* -O3: uld makes every name but main's local to the program (no .globl), and what nothing names is left out: a variable no code
   or initializer uses, an external nothing uses. umerge puts each call of the program's own functions (but the recursive ones and
   those of a variable number of arguments, and one called from more than one line unless it is small) into its caller, and orders
   the functions as it walks the calls from main: the functions a function names, the one named last first, before it; then the
   others as they come. uopt then deletes each function nothing calls or takes the address of any
   more, and ugen gives it an empty body */
function o3Plan(U){
  var calls=Object.create(null),refs=Object.create(null),used=new Set(),dataFn=[],inlines=Object.create(null); /* by function name: constructor is only a name */
  function add(a,n){var i=a.indexOf(n);if(i>=0)a.splice(i,1);a.push(n)} /* in the order each is named last */
  var lines=Object.create(null),ln=0;
  function walk(x,fn){ /* the variables x uses; with fn, the functions it calls and the ones it names otherwise, in turn */
    if(!x||typeof x!=='object')return;
    if(Array.isArray(x)){x.forEach(function(y){walk(y,fn)});return}
    if(x.line!=null&&!x.ty)ln=x.line; /* a statement: the line the calls in it are on */
    if(x.o==='call'&&x.f&&x.f.o==='var'&&x.f.sym&&x.f.sym.kind==='fn'){var cn=x.f.sym.name;if(fn){add(calls[fn],cn);add(refs[fn],cn);inlines[fn].push(cn);(lines[cn]||(lines[cn]=new Set())).add(fn+':'+ln)}walk(x.args,fn);return}
    if(x.o==='var'&&x.sym){if(x.sym.kind==='fn'){if(fn)add(refs[fn],x.sym.name);else add(dataFn,x.sym.name)}else used.add(x.sym)}
    for(var k in x){if(k==='ty'||k==='sym'||k==='tk'||k==='fn'||k==='sw'||k==='type')continue;var v=x[k];if(v&&typeof v==='object')walk(v,fn)}
  }
  var names=Object.keys(U.funcs);
  names.forEach(function(n){calls[n]=[];refs[n]=[];inlines[n]=[];walk(U.funcs[n].body,n)});
  U.globals.forEach(function(g){if(g.init)g.init.items.forEach(function(it){if(it.e)walk(it.e,null)})});
  function rec(n){ /* n calls itself, directly or round others */
    var seen=new Set(),st=calls[n].slice();
    while(st.length){var m=st.pop();if(m===n)return true;if(seen.has(m)||!calls[m])continue;seen.add(m);calls[m].forEach(function(z){st.push(z)})}
    return false;
  }
  /* a function called from more than one line is put in its callers only when its ucode is small: 18 instructions at most */
  function inl(n){var F=U.funcs[n];return !!F&&!rec(n)&&!F.type.va&&!(F.type.knr&&F.params.some(function(p){return p.name==='va_alist'}))&&((lines[n]?lines[n].size:0)<=1||ucodeSize(F.body)<=18)}
  var keep=new Set(),todo=[];
  function want(n){if(U.funcs[n]&&!keep.has(n)){keep.add(n);todo.push(n)}}
  if(U.funcs.main)want('main');dataFn.forEach(want);
  while(todo.length)(function eff(n,seen){ /* what a function names, with what is put into it */
    if(seen.has(n))return;seen.add(n);
    refs[n].forEach(function(c){if(calls[n].indexOf(c)>=0&&inl(c)&&c!==n)eff(c,seen);else want(c)});
  })(todo.pop(),new Set());
  var order=[],placed=new Set();
  function visit(n){if(placed.has(n)||!U.funcs[n])return;placed.add(n);refs[n].slice().reverse().forEach(visit);order.push(n)}
  if(U.funcs.main)visit('main');
  names.forEach(visit);
  var id=3,seenG=new Set(),fid=Object.create(null); /* accom's symbol numbers, which umerge -v shows: as ugen counts them below */
  U.order.forEach(function(x){
    if(x.g){if(!seenG.has(x.g)){seenG.add(x.g);id++}}
    else if(x.s!=null){if(!U.inl[x.s])id++}
    else if(x.c){var cf=x.c.f;if(cf&&cf.o==='var'&&cf.sym.kind==='fn'&&fid[cf.sym.name]==null)fid[cf.sym.name]=id++}
    else if(x.fn){if(fid[x.fn.name]==null)fid[x.fn.name]=id++}
    else if(x.fe)id++;
  });
  return {used:used,fid:fid,callers:function cl(n,seen){seen=seen||new Set();names.forEach(function(m){if(calls[m].indexOf(n)>=0&&!seen.has(m)){seen.add(m);if(inl(m))cl(m,seen)}});return seen},taken:function(n){return dataFn.indexOf(n)>=0||names.some(function(m){return refs[m].indexOf(n)>=0&&calls[m].indexOf(n)<0})},gone:new Set(names.filter(function(n){return !keep.has(n)})),order:order,inl:inl,
    kept:function(n){return !!lines[n]&&!inl(n)&&!rec(n)}, /* called, but not put in its callers: uopt -v marks it */
    lines:function(n){return lines[n]?lines[n].size:0},
    inlined:function(n){return inlines[n].filter(function(c){return inl(c)&&c!==n})}};
}
function ucodeSize(x){ /* about how many ucode instructions accom makes of a statement or an expression (its lines not counted) */
  if(!x||typeof x!=='object')return 0;
  if(Array.isArray(x))return x.reduce(function(n,y){return n+ucodeSize(y)},0);
  function direct(a){return a.o==='var'||a.o==='mem'&&direct(a.a)||a.o==='deref'&&a.a.o==='bin'&&a.a.b.o==='num'&&a.a.a.o==='addr'&&direct(a.a.a.a)||a.o==='deref'&&a.a.o==='addr'&&direct(a.a.a)}
  function place(a){return direct(a)?0:a.o==='deref'?ucodeSize(a.a):a.o==='mem'?place(a.a):0}
  switch(x.o){
    case 'num':case 'str':case 'var':return 1;
    case 'addr':return x.a.o==='var'||x.a.o==='str'?1:place(x.a)||1;
    case 'deref':case 'mem':return direct(x)?1:place(x)+1;
    case 'bin':case 'cmp':case 'pdiff':return ucodeSize(x.a)+ucodeSize(x.b)+1;
    case 'neg':case 'not':return ucodeSize(x.a)+1;
    case 'cast':return ucodeSize(x.a)+((x.ty.k==='f')!==(x.a.ty.k==='f')||x.ty.k==='f'&&x.ty.sz!==x.a.ty.sz||x.ty.k==='i'&&x.ty.sz<x.a.ty.sz?1:0);
    case 'asg':return place(x.a)+ucodeSize(x.b)+1;
    case 'opasg':return 2*place(x.a)+ucodeSize(x.b)+3;
    case 'incdec':return 2*place(x.a)+3;
    case 'call':return 2+x.args.reduce(function(n,a){return n+ucodeSize(a)+1},0)+(x.f.o==='var'?0:ucodeSize(x.f));
    case 'cond':return ucodeSize(x.c)+ucodeSize(x.a)+ucodeSize(x.b)+2;
    case 'and':case 'or':return ucodeSize(x.a)+ucodeSize(x.b)+1;
    case 'comma':return ucodeSize(x.a)+ucodeSize(x.b);
    case 'block':return ucodeSize(x.L);
    case 'expr':return ucodeSize(x.e);
    case 'init':return x.ini.items.reduce(function(n,it){return n+(it.e?ucodeSize(it.e):1)+1},0);
    case 'if':return ucodeSize(x.c)+1+ucodeSize(x.a)+(x.b?1+ucodeSize(x.b):0);
    case 'while':case 'do':return ucodeSize(x.c)+2+ucodeSize(x.s);
    case 'for':return ucodeSize(x.i)+ucodeSize(x.c)+ucodeSize(x.st)+2+ucodeSize(x.s);
    case 'return':return x.e?ucodeSize(x.e)+2:1;
    case 'break':case 'continue':case 'goto':return 1;
    case 'label':case 'case':case 'default':return ucodeSize(x.s);
    case 'switch':{var cs=x.sw&&x.sw.cases||[],n=cs.length,lo=n?Math.min.apply(null,cs):0,hi=n?Math.max.apply(null,cs):0;
      return ucodeSize(x.e)+1+(n>=4&&hi-lo<3*n?hi-lo+2:2*n)+ucodeSize(x.s)}
  }
  return 0;
}
P.irixO3=o3Plan;
function mergeFn(U,plan,F){ /* -O3: umerge puts the body of each function it inlines where the call was: the callee's parameters, its locals
    and its result become the caller's locals, a copy for each call */
  var extra=[],uid=0,R2={};
  function copy(x,map,lp){
    if(!x||typeof x!=='object')return x;
    if(Array.isArray(x))return x.map(function(y){return copy(y,map,lp)});
    var y={};
    for(var k in x){var v=x[k];
      if(k==='ty'||k==='tk'||k==='fn'||k==='sw'||k==='type'){y[k]=v;continue}
      if(k==='sym'){y[k]=map&&map.has(v)?map.get(v):v;continue}
      y[k]=v&&typeof v==='object'?copy(v,map,lp):v;
    }
    if(lp&&(y.o==='label'||y.o==='goto'))y.name=lp+y.name;
    if(y.o==='call'&&y.f&&y.f.o==='var'&&y.f.sym&&y.f.sym.kind==='fn'&&U.funcs[y.f.sym.name]&&plan.inl(y.f.sym.name))inline(y);
    return y;
  }
  function clone(l,g){var c={kind:'var',type:l.type,name:l.name,local:true,grp:g};extra.push(c);return c}
  function inline(y){
    var C=U.funcs[y.f.sym.name],m=new Map(),g=uid+1;
    var ps=C.params.map(function(p){var c=clone(p,g);m.set(p,c);return c});
    C.locals.forEach(function(l,i){var c=clone(l,g);if(!i)c.al8=true;m.set(l,c)}); /* the callee's own locals from a double word on */
    var t=C.type.ret,k=t.k+t.sz+(t.u?'u':''); /* the result comes back in the result register, $2 or $f0, as from a call */
    var res=t.k==='v'?null:t.k==='s'?clone({type:t,name:'.'+C.name}):R2[k]||(R2[k]={kind:'var',type:t,name:'$2',local:true,rv:true});
    var body=copy(C.body,m,'.'+(uid++)+'.');body.inlBody=true;
    y.inl={C:C,params:ps,res:res,body:body,quiet:plan.lines(C.name)>1,g:g}; /* called from more than one line: the copies have no lines of their own */
  }
  var body=copy(F.body,null,'');return Object.assign({},F,{body:body,locals:F.locals.concat(extra)});
}
P.irixMerge=mergeFn;
var HSYM={'/usr/include/stdio.h':68}; /* how many symbols each header puts in accom's table */
function G(U,o){
  var dbg=!!o.gl&&o.gl!=='0',ol=Math.min(2,+(o.ol||1)),O1=ol>=1&&!dbg,out=['\t.verstamp\t2 40'],strLab={};
  /* ---------- the functions ---------- */
  var lastLine=0,labN=32,srcLast=0,src=o.src||[];
  var O3=+o.ol===3&&!dbg,plan=O3?o3Plan(U):null,used=plan?plan.used:new Set(),gone=plan?plan.gone:new Set();
  var ipa=Object.create(null),ipaS=Object.create(null),made=new Set(); /* -O3: the registers a function called only by the program's own code chose for its parameters */
  var gens=Object.create(null);Object.keys(U.funcs).forEach(function(n){gens[n]=genFunc(O3&&!gone.has(n)?merged(U.funcs[n]):U.funcs[n])}); /* made in the order accom wrote them, given in umerge's */
  function merged(F){return mergeFn(U,plan,F)}
  /* accom's symbol numbers: from 3, each external variable or one defined, each function as it starts and again as it ends, each string */
  var id=3,ids=new Map(),fids=new Map();
  if(dbg)(U.files||[]).forEach(function(n){id+=HSYM[n]||0}); /* with -g the symbol table holds the headers' declarations first */
  U.order.forEach(function(x){
    if(dbg){ /* and every function's parameters, its block and its locals */
      if(x.g){if(!ids.has(x.g)&&!(HSYM[x.g.file]!=null))ids.set(x.g,id++)}
      else if(x.s!=null){if(!U.inl[x.s])strLab[x.s]=id++}
      else if(x.pf){if(HSYM[x.pf.file]==null&&!fids.has(x.pf.name))fids.set(x.pf.name,id++)}
      else if(x.c){var cg=x.c.f;if(cg&&cg.o==='var'&&cg.sym.kind==='fn'&&HSYM[cg.sym.file]==null&&!fids.has(cg.sym.name))fids.set(cg.sym.name,id++)}
      else if(x.fn){var F=x.fn;if(!fids.has(F.name))fids.set(F.name,id++);F.gid=fids.get(F.name);id+=F.params.length;F.bgnb=id++;id+=F.locals.length}
      else if(x.fe){x.fe.endb=id++;id++}
      return;
    }
    if(x.g){if(!ids.has(x.g))ids.set(x.g,id++)}
    else if(x.s!=null){if(!U.inl[x.s])strLab[x.s]=id++}
    else if(x.c){var cf=x.c.f;if(cf&&cf.o==='var'&&cf.sym.kind==='fn'&&!fids.has(cf.sym.name))fids.set(cf.sym.name,id++)} /* a function, when it is first called */
    else if(x.fn){if(!fids.has(x.fn.name))fids.set(x.fn.name,id++)}
    else if(x.fe)id++;
  });
  var gbase=0;
  Object.keys(strLab).forEach(function(k){strLab[k]='$$'+(strLab[k]+gbase)});
  /* ---------- the data ---------- */
  var done=new Set();
  function sect(sz){return sz<=8?'\t.sdata\t':'\t.data\t'}
  U.order.forEach(function(x){
    if(x.g){
      var g=x.g;if(done.has(g))return;done.add(g);
      if(g.kind!=='var')return;
      if(O3&&!used.has(g))return;
      var t=g.type;
      if(g.ext&&!g.init){out.push('\t.extern\t'+g.name+' '+(t.k==='a'&&t.n==null||t.k==='p'&&t.to.k==='v'?0:t.sz));return}
      if(!g.stat&&!O3)out.push('\t.globl\t'+g.name);
      if(!g.init){out.push('\t.lcomm\t'+g.name+' '+t.sz);return}
      out.push(sect(t.sz),'\t.align\t'+(alignOf(t)>=8?3:2),'\t.align\t0',g.name+':');
      initData(g).forEach(function(l){out.push(l)});
    }else if(x.s!=null&&!U.inl[x.s]){
      var b=U.strs[x.s];
      out.push(sect(b.length),'\t.align\t2','\t.align\t0',strLab[x.s]+':');
      for(var i=0;i<b.length;i+=32)out.push('\t.ascii\t"'+esc(b.slice(i,i+32))+'"');
    }
  });
  function cval(e){ /* an initializer worked out: {v}, {f}, or {sym, off} */
    if(e.o==='num')return e.ty.k==='f'?{f:e.v}:{v:e.v};
    if(e.o==='cast'){var a=cval(e.a);if(a.f!=null&&e.ty.k==='i')return {v:Math.trunc(a.f)};if(a.v!=null&&e.ty.k==='f')return {f:Number(a.v)};return a}
    if(e.o==='str')return {sym:strLab[e.id],off:0};
    if(e.o==='addr')return addrC(e.a);
    if(e.o==='bin'&&(e.op==='+'||e.op==='-')){var l=cval(e.a),r=cval(e.b);if(l.sym&&r.v!=null)return {sym:l.sym,off:l.off+(e.op==='+'?1:-1)*i32(r.v)};if(r.sym&&l.v!=null&&e.op==='+')return {sym:r.sym,off:r.off+i32(l.v)}}
    if(e.o==='var'&&e.sym.kind==='fn')return {sym:e.sym.name,off:0};
    return {v:0};
  }
  function addrC(a){
    if(a.o==='var')return {sym:a.sym.name,off:0};
    if(a.o==='str')return {sym:strLab[a.id],off:0};
    if(a.o==='mem'){var b=addrC(a.a);return {sym:b.sym,off:(b.off||0)+a.off}}
    if(a.o==='deref')return cval(a.a);
    return {v:0};
  }
  function initData(g){
    var t=g.type,sz=t.sz,bytes=new Array(sz+8).fill(0),last=0,rel={},fl={};
    g.init.items.forEach(function(it){
      if(it.str!=null){var b=U.strs[it.str];for(var i=0;i<it.max&&i<b.length;i++)bytes[it.off+i]=b[i];last=Math.max(last,it.off+Math.min(it.max,b.length));return}
      var c=cval(it.e),n=it.ty.sz;
      if(c.sym){rel[it.off]=c.sym+(c.off?(c.off>0?'+':'')+c.off:'');last=Math.max(last,it.off+4);return}
      if(it.ty.k==='f'){fl[it.off]={v:c.f!=null?c.f:Number(c.v),d:it.ty.sz===8};last=Math.max(last,it.off+it.ty.sz);return}
      var v=c.v!=null?c.v:0;
      if(it.bits){ /* a bit-field: its bits within its unit */
        var w=0n,k;for(k=0;k<n;k++)w=w*256n+BigInt(bytes[it.off+k]);
        var m=((1n<<BigInt(it.bits.w))-1n)<<BigInt(it.bits.sh);w=(w&~m)|((BigInt(i32(v))<<BigInt(it.bits.sh))&m);
        for(k=n-1;k>=0;k--){bytes[it.off+k]=Number(w&255n);w>>=8n}last=Math.max(last,it.off+n);return;
      }
      var B=BigInt.asUintN(n*8,typeof v==='bigint'?v:BigInt(Math.trunc(Number(v))));
      for(var j=n-1;j>=0;j--){bytes[it.off+j]=Number(B&255n);B>>=8n}
      last=Math.max(last,it.off+n);
    });
    var L=[],nw=Math.ceil(last/4);
    for(var w=0;w<nw;w++){
      var a=w*4;
      if(rel[a]!=null){L.push('\t.word\t'+rel[a]);continue}
      if(fl[a]){L.push('\t.'+(fl[a].d?'double':'float')+'\t'+dbl(fl[a].v)+':1');if(fl[a].d)w++;continue}
      L.push('\t.word\t'+(((bytes[a]<<24)|(bytes[a+1]<<16)|(bytes[a+2]<<8)|bytes[a+3])|0)+' : 1');
    }
    if(sz>nw*4)L.push('\t.byte\t0 : '+(sz-nw*4));
    return L;
  }
  (plan?plan.order:Object.keys(U.funcs)).forEach(function(n){gens[n]()});
  return out;

  function listLoc(o2,line){ /* ugen's listing: after each .loc the source lines since the line of the one before it (from the first line
    when the new one is before it, none when it is the same line), but only the line itself when that would be more than six lines */
    o2.push('\t.loc\t2 '+line);
    var lo=line===srcLast?line+1:line>srcLast?srcLast+1:1;if(line-lo+1>6)lo=line;
    for(var i=lo;i<=line;i++)o2.push(' #'+String(i).padStart(4)+'\t'+(src[i-1]!=null?src[i-1]:''));srcLast=line;
  }

  function genFunc(F){
    var IR=[],cTmp={},temps={i:[],f:[]},tmpMax={i:0,f:0},symId=0,isMain=F.name==='main';
    function lab(){return {refs:0}}
    function emit(x){IR.push(x)}
    var leaf=!hasCall(F.body);
    /* the parameters: where o32 puts each */
    var PR=[],words=F.type.ret.k==='s'?4:0,allF=words===0; /* a function returning a structure has where to put it in $4 */
    F.type.params.forEach(function(t,i){
      var d=isD(t)||(isF(t)&&F.params[i]&&F.params[i].fromDouble),sz=d?8:t.k==='s'?Math.ceil(t.sz/4)*4:4;
      if(d)words=Math.ceil(words/8)*8;
      var r=null,fp=null;
      if(words<16){if(isF(t)&&allF&&i<2)fp=12+2*i;else r=4+words/4}
      if(!isF(t))allF=false;
      PR.push({t:t,off:words,r:r,fr:fp,d:d,w:sz/4});words+=sz;
    });
    /* -O3: a function that calls nothing, called only by the program's own code and not put in its callers, takes its integer
       parameters in the registers uopt chooses for them, its callers putting them there */
    var free=O3&&ol>=2&&!isMain&&leaf&&plan.kept(F.name)&&!plan.taken(F.name)&&!F.type.va&&PR.length>0&&
      PR.every(function(p){return p.r!=null&&p.t.k!=='f'&&p.t.k!=='s'&&!p.d})&&Array.from(plan.callers(F.name)).every(function(m){return !made.has(m)});
    made.add(F.name);
    if(free)PR.forEach(function(p){p.free=true;p.r=null});
    /* -O3: one of a variable number of arguments, called only by the program's own code, has them all put in memory by its callers */
    var isVa=!!(F.type.va||F.type.knr&&F.params.some(function(p){return p.name==='va_alist'})),memA=O3&&ol>=2&&!isMain&&isVa&&plan.kept(F.name)&&!plan.taken(F.name)&&
      PR.every(function(p){return p.t.k!=='s'})&&Array.from(plan.callers(F.name)).every(function(m){return F.name===m||!made.has(m)});
    if(memA){PR.forEach(function(p){p.r=null;p.fr=null});ipa[F.name]='mem'}
    var knownF=O3&&ol>=2&&!isMain&&plan.kept(F.name)&&!plan.taken(F.name)&&Array.from(plan.callers(F.name)).every(function(m){return F.name===m||!made.has(m)}); /* (its callers save the saved registers it uses) */
    var syms=new Map();
    function S(sym){ /* what the code knows of a variable */
      if(syms.has(sym))return syms.get(sym);
      var s={key:'v'+(symId++),sym:sym};
      if(sym.glob){s.where='g';s.name=sym.name}else if(sym.param)s.where='p';else s.where='l';
      syms.set(sym,s);return s;
    }
    var addrTaken=new Set(),usedP=new Set();scanAddr(F.body);
    F.params.forEach(function(p,i){var s=S(p),pr=PR[i];if(!pr){s.where='p';s.pr={off:0,t:p.type};return}s.pr=pr;
      if(leaf&&!addrTaken.has(p)&&usedP.has(p)&&p.type.k!=='s'&&(pr.r!=null&&!isF(p.type)||pr.fr!=null&&!pr.d)){s.where='r';s.reg=pr.r!=null?pr.r:null;s.freg=pr.fr}else s.where='p'});
    /* the locals: the first declared on top */
    var cur=0;
    F.locals.forEach(function(l){var s=S(l),a=localAlign(l.type);cur=Math.ceil((cur+l.type.sz)/a)*a;s.top=cur}); /* an array or a structure on a word at least */
    var tmpBase=cur;

    /* ---------- accom: the statements as jumps, labels and assignments ---------- */
    var exitL=lab(),brk=[],cnt=[],post=null,swS=[],noLoc=false,IN=null;
    function tmp(ty){ /* one of accom's temporaries, for this statement */
      var c=isF(ty)?'f':'i',L=temps[c],i=L.indexOf(false);
      if(i<0){i=L.length;L.push(true)}else L[i]=true;
      tmpMax[c]=Math.max(tmpMax[c],L.length);
      if(IN&&IN.g){var nu=0;temps.i.forEach(function(v,k){if(v&&!IN.keep.i[k])nu++});temps.f.forEach(function(v,k){if(v&&!IN.keep.f[k])nu+=2});cTmp[IN.g]=Math.max(cTmp[IN.g]||0,nu)} /* (those of a copy of a function put in its caller, counted for the copy) */
      return {t:'tmp',c:c,i:i,ty:c==='f'?ty:INT};
    }
    function tstr(t,v){emit({k:'str',d:{t:'tmp',tmp:t,ty:t.ty},e:v})}
    function freeTmps(){temps.i=temps.i.map(function(v,i){return !!(IN&&IN.keep.i[i])});temps.f=temps.f.map(function(v,i){return !!(IN&&IN.keep.f[i])})} /* in a body put in its caller, the caller's stay taken */
        function loc(line,force){if(line!=null&&!noLoc&&(force||line!==lastLine)){emit({k:'loc',line:line});lastLine=line}}
    function place(l){emit({k:'lab',l:l})}
    var gl=Object.create(null);function gotoL(n){return gl[n]||(gl[n]=lab())}
    function stmts(s){
      if(!s)return;
      switch(s.o){
        case 'block':s.L.forEach(stmts);if(s!==F.body&&!s.inlBody)loc(s.end,true);return;
        case 'nop':loc(s.line);return;
        case 'init':loc(s.line);s.ini.items.forEach(function(it){initLocal(s.sym,it)});freeTmps();return;
        case 'expr':loc(s.line);effect(s.e);freeTmps();return;
        case 'if':{
          loc(s.line);
          var L1=lab();cond(s.c,false,L1);freeTmps();
          stmts(s.a);
          if(s.b){var ends=IR.length&&IR[IR.length-1].k==='ujp';if(ends){place(L1);stmts(s.b)}else{var L2=lab();jump(L2);place(L1);stmts(s.b);place(L2)}}else place(L1);
          return;
        }
        case 'while':{
          var La=lab(),Lt=lab(),Lc=lab(),Lx=lab(),Lb=lab(),truth=s.c.o==='num'&&!!Number(s.c.v);
          if(!truth){loc(s.line);var g0=IR.length;cond(s.c,false,Lb);guard(g0);freeTmps()}
          place(La);place(Lt);brk.push(Lb);cnt.push(Lc);
          stmts(s.s);brk.pop();cnt.pop();
          if(Lc.refs)place(Lc);
          if(truth)jump(Lt);else{if(s.s&&s.s.o==='block')loc(s.s.end,s.s.end!==s.line);cond(s.c,true,Lt);freeTmps()}
          place(Lx);place(Lb);return;
        }
        case 'do':{
          var Dt=lab(),Dc=lab(),Db=lab();
          place(Dt);brk.push(Db);cnt.push(Dc);stmts(s.s);brk.pop();cnt.pop();
          place(Dc);if(s.s&&s.s.o==='block')loc(s.s.end,s.s.end!==s.line);cond(s.c,true,Dt);freeTmps();place(Db);return;
        }
        case 'for':{
          if(s.i||s.c)loc(s.line);
          if(s.i){effect(s.i);freeTmps()}
          var Fa=lab(),Ft=lab(),Fc=lab(),Fx=lab(),Fb=lab();
          if(s.c&&(dbg||!known(s.i,s.c))){if(dbg&&s.i)loc(s.line,true);var g1=IR.length;cond(s.c,false,Fb);guard(g1);freeTmps()}
          place(Fa);place(Ft);brk.push(Fb);cnt.push(Fc);
          stmts(s.s);brk.pop();cnt.pop();
          if(Fc.refs){place(Fc);var sl=s.s&&s.s.o==='block'?s.s.end:lastLine;loc(sl,sl!==s.line)}
          else if(s.s&&s.s.o==='block'&&(s.st||s.c))loc(s.s.end,s.s.end!==s.line);
          else if(s.s&&s.s.o==='if'&&!s.s.b&&IR.length&&IR[IR.length-1].k==='lab'&&s.next!=null)loc(s.next); /* after the label an if leaves, the line the parser has reached */
          if(s.st){if(dbg)loc(lastLine,true);effect(s.st);freeTmps()}
          if(s.c){if(dbg)loc(lastLine,true);cond(s.c,true,Ft);freeTmps()}else jump(Ft);
          place(Fx);place(Fb);return;
        }
        case 'switch':return doSwitch(s);
        case 'case':case 'default':{var sw=swS[swS.length-1],cl0=s.o==='case'?sw.cl[sw.ci++]:sw.dl;if(!(IR.length&&IR[IR.length-1].k==='lab'&&IR[IR.length-1].l===cl0))place(cl0);stmts(s.s);return}
        case 'break':loc(s.line,true);jump(brk[brk.length-1]);return;
        case 'continue':loc(s.line,true);jump(cnt[cnt.length-1]);return;
        case 'return':
          var lk=IR.length;while(IN&&lk>0&&IR[lk-1].k==='lab')lk--;
          if(lk<IR.length&&s.line!=null&&!noLoc&&s.line!==lastLine){IR.splice(lk,0,{k:'loc',line:s.line});lastLine=s.line} /* in a body put in its caller, the line comes before the labels the return is reached by */
          else loc(s.line);
          if(IN){ /* in a body put in its caller: the result into its variable, and on past the body */
            if(s.e){var rd={t:'var',s:S(IN.res),off:0,ty:IN.res.type};storeInto(rd,s.e);flushPost()}
            freeTmps();jump(IN.exit);return;
          }
          if(s.e&&F.type.ret.k==='s'){var rv0=val(s.e);flushPost();emit({k:'sret',src:rv0.agg?addrOfLv(rv0.x):rv0,sz:F.type.ret.sz})}
          else if(s.e){var tc=topCall(s.e),e=tc?castTo(callv(tc),s.e):val(s.e);flushPost();emit({k:'ret',e:e,ty:F.type.ret})}
          freeTmps();jump(exitL);return;
        case 'goto':loc(s.line,true);jump(gotoL(s.name));return;
        case 'label':place(gotoL(s.name));stmts(s.s);return;
      }
    }
    function jump(l){l.refs++;emit({k:'ujp',l:l})}
    function guard(from){for(var i=from;i<IR.length;i++)if(IR[i].k==='cjp')IR[i].guard=true} /* the test before a loop's first time round */
    function known(i,c){ /* for (v = constant; v op constant; ...): accom knows the first test holds */
      if(!i||i.o!=='asg'||i.a.o!=='var'||c.o!=='cmp')return false;
      var iv=i.b.o==='cast'?i.b.a:i.b,a=c.a.o==='cast'?c.a.a:c.a,b=c.b.o==='cast'?c.b.a:c.b;
      if(iv.o!=='num'||a.o!=='var'||a.sym!==i.a.sym||b.o!=='num')return false;
      var x=Number(iv.v),y=Number(b.v);
      return c.op==='<'?x<y:c.op==='<='?x<=y:c.op==='>'?x>y:c.op==='>='?x>=y:c.op==='=='?x===y:x!==y;
    }
    function doSwitch(s){
      loc(s.line);
      var cases=[],dl=false,cn=[],O2=ol>=2&&!dbg;
      (function walk(x){if(!x||typeof x!=='object')return;if(x.o==='switch')return;if(x.o==='case'){cases.push(i32(x.v));cn.push(x)}if(x.o==='default')dl=true;
        if(x.s)walk(x.s);if(x.a)walk(x.a);if(x.b&&x.b.o)walk(x.b);if(x.L)x.L.forEach(walk)})(s.s);
      var t=tmp(INT);tstr(t,val(s.e));flushPost();
      var Lb=lab(),cl=[],def=dl?lab():Lb;
      cn.forEach(function(x,i){cl.push(O2&&i&&cn[i-1].s===x?cl[i-1]:lab())}); /* after uopt, case labels written one after another are one label */
      var lo=cases.length?Math.min.apply(null,cases):0,hi=cases.length?Math.max.apply(null,cases):0,n=cases.length,table=n>=4&&hi-lo<3*n;
      if(table)cl.forEach(function(l){l.sw=true});
      var disp={k:'switch',brk:Lb,t:t,cases:cases,cl:cl,def:def,lo:lo,hi:hi,table:table,line:(s.s&&s.s.end)||s.line},Ld=null;
      cl.forEach(function(l){l.refs++});def.refs++;
      var top=O2?table:O1&&(table||def!==Lb);disp.top=top; /* -O1 brings the tests to the top when they end in a jump; after uopt a table's only */
      if(O2&&top)disp.tabLater=true; /* after uopt the table itself comes where the tests were */
      if(top)emit(disp);else{Ld=lab();jump(Ld)}
      swS.push({cl:cl,ci:0,dl:def});brk.push(Lb);
      var body=s.s,dsec=null;
      if(O2&&!top&&dl&&body&&body.o==='block'){ /* after uopt a chain of tests is followed by the default's statements, when they end in a break */
        var Lx=body.L,di=Lx.findIndex(function(x){return x.o==='default'});
        if(di>=0){var de=di+1;while(de<Lx.length&&Lx[de].o!=='case'&&Lx[de].o!=='default')de++;
          var lastS=Lx[de-1],end=lastS;while(end&&(end.o==='case'||end.o==='default'||end.o==='label'))end=end.s;
          if(de===Lx.length||end&&end.o==='break'){dsec=Lx.slice(di,de);body=Object.assign({},body,{L:Lx.slice(0,di).concat(Lx.slice(de))})}}
      }
      stmts(body);
      if(!top){var li=IR.length-1;while(li>=0&&IR[li].k==='loc')li--;if(!(li>=0&&IR[li].k==='ujp'))jump(Lb);place(Ld);emit(disp)}
      if(dsec){noLoc=true;dsec.forEach(stmts);noLoc=false} /* with no line of their own */
      if(disp.tabLater){var lj=IR.length-1;while(lj>=0&&IR[lj].k==='loc')lj--;if(!(lj>=0&&IR[lj].k==='ujp'))jump(Lb);emit({k:'swtab',disp:disp})}
      brk.pop();swS.pop();
      place(Lb);freeTmps();
    }
    function initLocal(sym,it){
      var s=S(sym);
      if(it.str!=null){var b=U.strs[it.str];for(var i=0;i<it.max;i++)emit({k:'str',d:{t:'var',s:s,off:it.off+i,ty:{k:'i',sz:1,u:true}},e:{t:'c',v:i<b.length?b[i]:0,ty:INT}});return}
      storeInto({t:'var',s:s,off:it.off,ty:it.ty,bits:it.bits},it.e);
      flushPost();
    }
    /* expressions: accom's trees, with the calls inside them, the ?: and the && || as values done first into temporaries,
       and i++ done after the statement */
    function effect(e){
      if(e.o==='cast'&&e.ty.k==='v')e=e.a;
      if(e.o==='asg'){ /* the right side first, then the place: its i++ in that order */
        if(e.b.o==='cond'||e.a.ty.k==='s'){storeInto(lv(e.a),e.b);flushPost();return}
        var tc0=topCall(e.b),v0=tc0?castTo(callv(tc0),e.b):val(e.b);emit({k:'str',d:lv(e.a),e:v0});flushPost();return}
      if(e.o==='opasg'){opAsg(e);flushPost();return}
      if(e.o==='incdec'){var a=lv(e.a);emit({k:'str',d:a,e:incv(a,e)});flushPost();return}
      if(e.o==='comma'){effect(e.a);effect(e.b);return}
      if(e.o==='call'){var c=callv(e);flushPost();if(!e.inl)emit({k:'eval',e:c});return}
      val(e);flushPost();
    }
    function incv(a,e){var ty=a.ty;return {t:'op',op:'add',a:{t:'lod',x:a,ty:ty},b:isF(ty)?{t:'fc',v:e.d,ty:ty}:{t:'c',v:e.d,ty:INT},ty:widen(ty),dec:e.d<0,post:e.post}}
    function widen(t){return t.k==='i'&&t.sz<4?INT:t}
    function flushPost(){if(!post)return;var L=post;post=null;L.forEach(function(x){emit({k:'str',d:x.a,e:incv(x.a,x.e)})})}
    function armV(tc,x){var keep=post;post=null;var v=val(x);if(v.t==='c'){flushPost();tstr(tc,v)}else{tstr(tc,v);flushPost()}post=keep} /* a constant is put in its temporary last */
    function arm(f){var keep=post;post=null;f();flushPost();post=keep} /* an arm of ?: has its own i++ */
    function storeInto(d,e){
      if(e.o==='cond'&&!d.bits&&d.ty.k!=='s'){ /* x = c ? a : b: the assignment in each arm (one level: an inner ?: is a value) */
        var L1=lab(),L2=lab();cond(e.c,false,L1);arm(function(){emit({k:'str',d:d,e:e.a.o==='call'?callv(e.a):val(e.a)})});jump(L2);place(L1);arm(function(){emit({k:'str',d:d,e:e.b.o==='call'?callv(e.b):val(e.b)})});place(L2);return}
      if(d.ty.k==='s'){var tcs=topCall(e);if(tcs&&!tcs.inl){emit({k:'scall',d:addrOfLv(d),e:callv(tcs)});return}var sv=val(e);emit({k:'scopy',d:addrOfLv(d),src:sv.agg?addrOfLv(sv.x):sv,sz:d.ty.sz,al:true});return}
      var tc=topCall(e);emit({k:'str',d:d,e:tc?castTo(callv(tc),e):val(e)});
    }
    function opAsg(e){
      var a=lv(e.a),ct=e.ct,l=held({t:'lod',x:a,ty:a.ty},e.b),r=val(e.b);
      if(!same(a.ty,ct))l={t:'cvt',a:l,ty:ct};
      var v={t:'op',op:OPN[e.op],a:l,b:r,ty:ct};
      if(!same(a.ty,ct))v={t:'cvt',a:v,ty:a.ty};
      emit({k:'str',d:a,e:v});
    }
    function same(a,b){return a.k===b.k&&a.sz===b.sz&&!!a.u===!!b.u||a.k==='p'&&b.k==='p'}
    var OPN={'+':'add','-':'sub','*':'mul','/':'div','%':'rem','&':'and','|':'or','^':'xor','<<':'shl','>>':'shr'};
    function lv(e){ /* an lvalue: a variable (and an offset into it) or a place through a pointer */
      if(e.o==='var')return {t:'var',s:S(e.sym),off:0,ty:e.ty};
      if(e.o==='mem'){var b=Object.assign({},lv(e.a));b.off+=e.off;b.ty=e.ty;b.bits=e.bits;return b}
      if(e.o==='deref'){var av=val(e.a),Fl=flat(av);if(Fl.base&&Fl.base.t==='lda'&&!Fl.terms.length&&Fl.base.s.where!=='r')return {t:'var',s:Fl.base.s,off:Fl.off,ty:e.ty};return {t:'ind',a:av,off:0,ty:e.ty}}
      if(e.o==='str')return {t:'str',id:e.id,off:0,ty:e.ty};
      if(e.o==='call'){e._tmp=true;var t=tmp(PTR);emit({k:'str',d:{t:'tmp',tmp:t,ty:PTR},e:callv(e)});return {t:'ind',a:t,off:0,ty:e.ty}}
      return {t:'ind',a:val(e),off:0,ty:e.ty};
    }
    function addrOfLv(d){
      if(d.t==='var')return {t:'lda',s:d.s,off:d.off,ty:PTR};
      if(d.t==='ind')return d.off?{t:'op',op:'add',a:d.a,b:{t:'c',v:d.off,ty:INT},ty:PTR}:d.a;
      if(d.t==='str')return {t:'ldstr',id:d.id,off:d.off,ty:PTR};
      return d;
    }
    function val(e){ /* an expression's value as a tree */
      switch(e.o){
        case 'num':return isF(e.ty)?{t:'fc',v:Number(e.v),ty:e.ty}:{t:'c',v:e.v,ty:e.ty};
        case 'var':
          if(e.sym.kind==='fn')return {t:'fnaddr',name:e.sym.name,ty:PTR};
          return {t:'lod',x:lv(e),ty:e.ty,agg:e.ty.k==='a'||e.ty.k==='s'};
        case 'str':return {t:'ldstr',id:e.id,off:0,ty:PTR};
        case 'addr':{
          var a=e.a;
          if(a.o==='var'&&a.sym.kind==='fn')return {t:'fnaddr',name:a.sym.name,ty:e.ty};
          if(a.o==='deref')return val(a.a);
          if(a.o==='str')return {t:'ldstr',id:a.id,off:0,ty:e.ty};
          return addrOfLv(lv(a));
        }
        case 'deref':case 'mem':return {t:'lod',x:lv(e),ty:e.ty,agg:e.ty.k==='a'||e.ty.k==='s'};
        case 'bin':{var ba=held(val(e.a),e.b);return reassoc({t:'op',op:OPN[e.op],a:ba,b:val(e.b),ty:e.ty})}
        case 'pdiff':return {t:'op',op:'div',a:{t:'op',op:'sub',a:val(e.a),b:val(e.b),ty:INT},b:{t:'c',v:e.sz,ty:INT},ty:INT,exact:true};
        case 'cmp':{var ca=held(val(e.a),e.b);return {t:'cmp',op:e.op,a:ca,b:val(e.b),ty:e.a.ty}}
        case 'neg':return {t:e.op==='-'?'neg':'bnot',a:val(e.a),ty:e.ty};
        case 'not':return {t:'lnot',a:val(e.a),ty:e.a.ty};
        case 'cast':{
          var v=val(e.a);if(e.ty.k==='v')return v;
          if(v.t==='c'&&e.ty.k==='i'){var cv=i32(v.v);if(e.ty.sz<4){var bits=8*e.ty.sz;cv=e.ty.u?cv&((1<<bits)-1):(cv<<(32-bits))>>(32-bits)}return {t:'c',v:e.ty.sz===8?v.v:cv,ty:e.ty}}
          if(e.ty.k==='p'&&(v.ty.k==='p'||v.ty.k==='i'&&v.ty.sz===4)||e.ty.k==='i'&&e.ty.sz===4&&v.ty.k==='p')return Object.assign({},v,{ty:e.ty});
          return {t:'cvt',a:v,ty:e.ty};
        }
        case 'asg':{
          var d3=lv(e.a);
          if(d3.t==='var'&&!d3.bits){storeInto(d3,e.b);return {t:'lod',x:d3,ty:d3.ty}}
          var vv=e.b.o==='call'?callv(e.b):val(e.b);
          if(vv.t==='c'){emit({k:'str',d:d3,e:vv});return vv}
          var t=vv.t==='tmp'?vv:tmp(d3.ty);if(vv!==t)tstr(t,vv);
          emit({k:'str',d:d3,e:t});return t;
        }
        case 'opasg':{opAsg(e);var d4=lv(e.a);return {t:'lod',x:d4,ty:d4.ty}}
        case 'incdec':{
          var d5=lv(e.a);
          if(!e.post){emit({k:'str',d:d5,e:incv(d5,e)});return {t:'lod',x:d5,ty:d5.ty}}
          (post||(post=[])).push({a:d5,e:e});return {t:'lod',x:d5,ty:d5.ty};
        }
        case 'comma':effect(e.a);return val(e.b);
        case 'call':{e._tmp=true;var c=callv(e),t2=tmp(c.ty.k==='v'?INT:c.ty);tstr(t2,c);return t2}
        case 'cond':{
          var tc=tmp(e.ty.k==='v'?INT:e.ty),L1=lab(),L2=lab();
          cond(e.c,false,L1);armV(tc,e.a);jump(L2);place(L1);armV(tc,e.b);place(L2);
          return tc;
        }
        case 'and':case 'or':{
          var ta=tmp(INT),L3=lab();
          tstr(ta,truth(val(e.a)));L3.refs++;emit({k:'cjp',e:ta,sense:e.o==='or',l:L3});
          tstr(ta,truth(val(e.b)));place(L3);
          return ta;
        }
      }
      return {t:'c',v:0,ty:INT};
    }
    function topCall(e){ /* a call that is the whole value, perhaps under a cast that changes nothing */
      if(e.o==='call')return e;
      if(e.o==='cast'&&(e.ty.k==='p'||e.ty.k==='i'&&e.ty.sz===4)&&(e.a.ty.k==='p'||e.a.ty.k==='i'&&e.a.ty.sz===4))return topCall(e.a);
      return null;
    }
    function castTo(c,e){return e.o==='call'?c:Object.assign({},c,{ty:e.ty})}
    function reassoc(v){ /* ugen's rearranging: the constant to the outside, and a constant factor through a sum */
      var a=v.a,b=v.b;
      if(v.ty.k==='f')return v;
      if((v.op==='add'||v.op==='sub')&&b.t!=='c'&&a.t==='op'&&(a.op==='add'||a.op==='sub')&&a.b.t==='c'&&a.ty.k===v.ty.k){
        var k=(a.op==='add'?1:-1)*i32(a.b.v);return reassoc({t:'op',op:'add',a:reassoc({t:'op',op:v.op,a:a.a,b:b,ty:v.ty}),b:{t:'c',v:k,ty:INT},ty:v.ty});
      }
      if((v.op==='add'||v.op==='sub')&&b.t==='c'&&a.t==='op'&&(a.op==='add'||a.op==='sub')&&a.b.t==='c'){var k2=(v.op==='add'?1:-1)*i32(b.v)+(a.op==='add'?1:-1)*i32(a.b.v);return k2?{t:'op',op:'add',a:a.a,b:{t:'c',v:k2,ty:INT},ty:v.ty}:a.a}
      if(v.op==='mul'&&b.t==='c'&&a.t==='op'&&(a.op==='add'||a.op==='sub')&&a.b.t==='c')return reassoc({t:'op',op:'add',a:reassoc({t:'op',op:'mul',a:a.a,b:b,ty:v.ty}),b:{t:'c',v:(a.op==='add'?1:-1)*i32(a.b.v)*i32(b.v),ty:INT},ty:v.ty});
      if(v.op==='add'&&a.t!=='c'&&b.t==='op'&&b.op==='add'&&b.b.t==='c'&&v.ty.k==='p')return {t:'op',op:'add',a:reassoc({t:'op',op:'add',a:a,b:b.a,ty:v.ty}),b:b.b,ty:v.ty};
      return v;
    }
    function truth(v){return v.t==='cmp'||v.t==='lnot'?v:{t:'cmp',op:'!=',a:v,b:isF(v.ty)?{t:'fc',v:0,ty:v.ty}:{t:'c',v:0,ty:INT},ty:v.ty}}
    function held(v,later){ /* a variable read before a body put in its caller is read where it is, its value not followed */
      if(inlIn(later))(function hw(n){if(!n||typeof n!=='object')return;if(n.t==='lod'&&n.x.t==='var')n.held=true;['a','b','x'].forEach(function(k){if(n[k])hw(n[k])})})(v);
      return v;
    }
    function inlIn(x){if(!x||typeof x!=='object')return false;if(x.o==='call'&&x.inl)return true;for(var k in x){if(k==='ty'||k==='sym'||k==='tk'||k==='fn'||k==='sw'||k==='inl')continue;var v=x[k];if(v&&typeof v==='object'&&inlIn(v))return true}return false}
    function callv(e){
      if(e.inl)return inlined(e);
      var args=e.args.map(function(a,i){return held(val(a),e.args.slice(i+1))});
      var f=e.f.o==='var'&&e.f.sym.kind==='fn'?{name:e.f.sym.name}:e.f.o==='addr'&&e.f.a.o==='var'&&e.f.a.sym.kind==='fn'?{name:e.f.a.sym.name}:e.f.o==='deref'?{ptr:val(e.f.a)}:{ptr:val(e.f)};
      return {t:'call',f:f,args:args,fn:e.fn,ty:e.ty};
    }
    function inlined(e){ /* -O3: the call's arguments into the callee's parameters, then its body; its result is a variable */
      var I=e.inl,C=I.C,args=e.args.map(function(a){return val(a)});
      I.params.forEach(function(p,i){
        var a=args[i];if(!a)return;var d={t:'var',s:S(p),off:0,ty:p.type};
        if(p.type.k==='s'){emit({k:'scopy',d:addrOfLv(d),src:a.agg?addrOfLv(a.x):a,sz:p.type.sz,al:true});return}
        if(isF(p.type)!==isF(a.ty)||isF(p.type)&&p.type.sz!==a.ty.sz)a={t:'cvt',a:a,ty:p.type};
        emit({k:'str',d:d,e:a});
      });
      flushPost();
      var outer=IN,nl=noLoc,ll=lastLine;
      IN={res:I.res,exit:lab(),keep:{i:temps.i.slice(),f:temps.f.slice()},g:I.g};if(I.quiet)noLoc=true;
      U.globals.forEach(function(g){if(g.fn===C&&g.init&&g.line)lastLine=g.line}); /* as accom left the callee: a static's initializer has taken its line */
      stmts(I.body);var lx=IR.length-1;while(lx>=0&&IR[lx].k==='loc')lx--;if(!(lx>=0&&IR[lx].k==='ujp'))loc(C.l1,true);place(IN.exit); /* the closing line, when the body can reach it */
      IN=outer;noLoc=nl;lastLine=ll; /* the caller's lines go on from its own */
      if(!I.res)return {t:'c',v:0,ty:INT};
      return {t:'lod',x:{t:'var',s:S(I.res),off:0,ty:I.res.type},ty:I.res.type,agg:I.res.type.k==='s'};
    }
    /* a condition: jump to l when it is (sense) true or false */
    function cond(e,sense,l){
      if(e.o==='and'||e.o==='or'){
        if((e.o==='and')!==sense){cond(e.a,sense,l);cond(e.b,sense,l)}
        else{var L=lab();cond(e.a,!sense,L);cond(e.b,sense,l);place(L)}
        return;
      }
      if(e.o==='not'){cond(e.a,!sense,l);return}
      if(e.o==='comma'){effect(e.a);cond(e.b,sense,l);return}
      if(e.o==='num'&&e.ty.k==='i'&&!post){if((Number(e.v)!==0)===sense)jump(l);return}
      var tc=topCall(e),v=tc?castTo(callv(tc),e):val(e);
      if(post){var t=v.t==='tmp'?v:tmp(isF(v.ty)?v.ty:INT);if(v!==t)tstr(t,v);flushPost();v=t}
      l.refs++;emit({k:'cjp',e:v,sense:sense,l:l});
    }
    function hasCall(x){if(!x||typeof x!=='object')return false;if(x.o==='call'&&!x.inl)return true;for(var k in x){if(k==='ty'||k==='sym'||k==='tk'||k==='fn'||k==='sw')continue;if(k==='inl'){if(hasCall(x.inl.body))return true;continue}var v=x[k];if(Array.isArray(v)){for(var i=0;i<v.length;i++)if(hasCall(v[i]))return true}else if(v&&typeof v==='object'&&hasCall(v))return true}return false}
    function scanAddr(x){if(!x||typeof x!=='object')return;if(x.o==='var'&&x.sym&&x.sym.param)usedP.add(x.sym);if(x.o==='addr'&&x.a&&x.a.o==='var')addrTaken.add(x.a.sym);if(x.o==='var'&&x.ty&&(x.ty.k==='a'||x.ty.k==='s')&&x.sym)addrTaken.add(x.sym);for(var k in x){if(k==='ty'||k==='sym'||k==='tk'||k==='fn'||k==='sw')continue;var v=x[k];if(k==='inl')scanAddr(v.body);else if(Array.isArray(v))v.forEach(scanAddr);else if(v&&typeof v==='object')scanAddr(v)}}

    F.params.forEach(function(p){ /* a char or short parameter comes as an int: accom makes it its type again */
      var t=p.type;if(t.k==='i'&&t.sz<4)emit({k:'narrow',s:S(p),ty:t});
    });
    U.globals.forEach(function(g){if(g.fn===F&&g.init&&g.line)lastLine=g.line}); /* a static's initializer, given with the data, has taken its line */
    stmts(F.body);
    loc(F.l1,true);if(dbg)emit({k:'endb'});
    if(isMain&&F.type.ret.k==='i')emit({k:'ret',e:{t:'c',v:0,ty:INT},ty:F.type.ret});
    jump(exitL);place(exitL);
    var UO=null;
    if(ol>=2&&!dbg&&P.irixUopt){ /* uopt: the function improved, its variables in registers */
      UO=P.irixUopt(IR,{va:!!(F.type.va||F.type.knr&&F.params.some(function(p){return p.name==='va_alist'})),params:F.params.map(function(p,i){return {s:S(p),pr:PR[i]}}),addrTaken:addrTaken,exitL:exitL,ret:F.type.ret,leaf:leaf,ipa:ipa,ipaS:ipaS});
      if(free)ipa[F.name]=UO.preg;
      if(knownF&&!UO.fsaved.size){var ks=new Set(UO.saved);IR.forEach(function(x){(function sc(v){if(!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(sc);return}if(v.t==='call'&&v.f&&v.f.name&&ipaS[v.f.name])ipaS[v.f.name].forEach(function(r){ks.add(r)});for(var k in v)if(k!=='ty'&&k!=='s'&&k!=='rel'&&k!=='l'&&k!=='sym'&&k!=='cl'&&k!=='def'&&k!=='brk'&&k!=='fn')sc(v[k])})(x)});ipaS[F.name]=Array.from(ks)}
      IR=UO.IR;var accT=tmpMax;tmpMax={i:0,f:0};
      var inMem=new Set();IR.forEach(function(x){(function sc(v){if(!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(sc);return}if(v.t==='var'||v.t==='lda')inMem.add(v.s);if(v.rel)inMem.add(v.rel);for(var k in v)if(k!=='ty'&&k!=='s'&&k!=='rel'&&k!=='l'&&k!=='sym'&&k!=='cl'&&k!=='def'&&k!=='brk'&&k!=='fn')sc(v[k])})(x)});
      cur=0;
      var keepG=new Set();F.locals.forEach(function(l){var s=S(l);if(inMem.has(s)||Array.from(inMem).some(function(h){return h.home&&h.sym===l}))keepG.add(l.grp||0)});if(Array.from(inMem).some(function(h){return h.home||h.spill}))keepG.add(0); /* (and when a temporary is) */
      if(O3&&F.locals.some(function(l){return !l.grp&&inMem.has(S(l))&&(l.type.k==="a"||l.type.k==="s"||addrTaken.has(l))}))F.locals.forEach(function(l){if(l.grp)keepG.add(l.grp)}); /* -O3: when an array, a structure or a variable whose address is taken of the function itself is in memory, each copy of a function put in it has places too */
      var gap=O3&&F.locals.some(function(l){return l.grp&&keepG.has(l.grp)}); /* (the copies start on a word that is not a double word) */
      var lastG={};F.locals.forEach(function(l,i){if(l.grp)lastG[l.grp]=i});
      F.locals.forEach(function(l,li){if(!keepG.has(l.grp||0))return;var s=S(l),a=localAlign(l.type);if(gap&&l.grp){if(cur%8===0)cur+=4;gap=false}if(l.al8)cur=al8(cur);cur=Math.ceil((cur+l.type.sz)/a)*a;s.top=cur;if(l.grp&&lastG[l.grp]===li&&cTmp[l.grp])cur=Math.ceil(cur/4)*4+4*cTmp[l.grp]}); /* (each copy's temporaries after its locals) */ /* the locals keep their places when any of them is in memory (with -O3, those of each function put in its caller by themselves) */
      if(O3&&F.locals.some(function(l){return l.grp&&keepG.has(l.grp)})&&accT.i>1)cur=Math.ceil(cur/4)*4+4*accT.i; /* (-O3: with copies in places, a word for each of accom's temporaries when there are two or more) */
      var c0=cur;inMem.forEach(function(s){if(s.spill&&!s.home){var a=Math.max(4,s.ty.sz);cur=Math.ceil((cur+s.ty.sz)/a)*a;s.top=cur}});
      inMem.forEach(function(s){if(s.home&&!s.spill)s.top=S(s.sym).top}); /* a variable kept in memory across a call is kept in its own place */
      var hs=Array.from(inMem).filter(function(s){return s.home&&s.spill}); /* a value worked out once and kept across a call: a place of its own under the locals and accom's temporaries */
      if(hs.length){var ce=c0+accT.i*4;if(accT.f)ce=al8(ce)+accT.f*8;cur=Math.max(cur,ce)}
      hs.forEach(function(s){var a=Math.max(4,s.ty.sz);cur=Math.ceil((cur+s.ty.sz)/a)*a;s.top=cur});
      if(UO.frameRel&&!F.locals.some(function(l){return l.grp}))cur=Math.ceil(cur/4)*4+4*UO.frameRel; /* a word for each value uopt keeps from the frame's top, under the locals and the temporaries (in a function with no other put in it) */
      tmpBase=cur;
    }
    var memR=UO?Math.ceil(UO.memVars/2)*8:0; /* uopt's frame: 4 bytes for each variable it leaves in memory, under the saved registers */

    return function(){
    if(gone.has(F.name)){ /* deleted by uopt: an empty body */
      out.push('\t.text\t','\t.align\t2','\t.file\t2 "'+o.name+'"');
      listLoc(out,F.l0);
      out.push('\t.ent\t'+F.name+' 2',F.name+':','\t.option\tO3','\t.frame\t$sp, 0, $31','\t.loc\t2 '+F.l0,'\t.livereg\t'+liveOf(F.type.ret),'\tj\t$31','\t.end\t'+F.name);
      return;
    }
    /* ---------- ugen: the code ---------- */
    var nTmpI=tmpMax.i,nTmpF=tmpMax.f,TQ=UO?TQ0.filter(function(r){return !UO.regs.has(r)}):TQ0;
    var argFree=[4,5,6,7].filter(function(r){return !PR.some(function(p){return p.r===r||p.d&&p.r===r-1})});
    var tmpReg={i:[],f:[]},usedS=new Set(UO?UO.saved:[]),usedF=new Set(UO?UO.fsaved:[]);
    for(var k=0,ka=0;k<nTmpI;k++){if(leaf&&ka<argFree.length)tmpReg.i.push(argFree[ka++]);else tmpReg.i.push(16+k-(leaf?ka:0))}
    for(var k2=0;k2<nTmpF;k2++)tmpReg.f.push(leaf&&k2<1&&!PR.some(function(p){return p.fr===14})?14:20+2*k2);
    var refd=new Set();IR.forEach(function(x){if(x.k==='ujp'||x.k==='cjp')refd.add(x.l);if(x.k==='switch'){x.cl.forEach(function(l){refd.add(l)});refd.add(x.def)}});
    var maxArgs=0,code=[],ev=[],evp=0,rec=true,Q,Qx,owners,cache,fq,fown,FS=0;
    function reset(){var kn=free||memA;Q=kn?TQ.filter(function(r){return r>=14}):TQ.slice();Qx=kn?TQ.filter(function(r){return r<14}):[]; /* (-O3: a function whose registers its callers know keeps to $14, $15, $24 and $25 while it can) */
      owners={};cache=new Map();fq=FQ.slice();fown={};maxArgs=0}
    function I(op,args){if(!rec)code.push({op:op,a:args})}
    function rawI(s){if(!rec)code.push({raw:s})}
    function allocR(){var r=Q.shift();if(r===undefined)r=Qx.shift();if(r===undefined)r=3;owners[r]=1;return r}
    function own(r){owners[r]=(owners[r]||0)+1}
    function rel(r){if(!(r in owners))return;if(--owners[r]<=0){delete owners[r];if(TQ.indexOf(r)>=0)Q.push(r)}}
    function allocF(){var r=fq.shift();if(r===undefined)r=2;fown[r]=1;return r}
    function relF(r){if(!(r in fown))return;if(--fown[r]<=0){delete fown[r];if(FQ.indexOf(r)>=0)fq.push(r)}}
    var cseOpen=[];
    function evt(e){if(rec)ev.push(e);else evp++}
    function exprKey(e){ /* an expression of variables in memory and constants: ugen keeps its value for the rest of the block */
      var deps=[];
      function k(x){
        if(x.t==='c')return String(i32(x.v));
        if(x.t==='lod'&&!x.agg&&x.x.t==='var'&&x.x.s.where!=='r'&&!x.x.bits&&!isF(x.ty)){var kk=keyOf(x.x);deps.push(kk);return '['+kk+']'}
        if(x.t==='op'&&!isF(x.ty)){var a=k(x.a),b=a&&k(x.b);return a&&b?'('+x.op+(x.ty.u?'u ':' ')+a+' '+b+')':null}
        return null;
      }
      var r=k(e);return r?{key:r,deps:deps}:null;
    }
    function cse(e,ek,dst){
      var at=rec?ev.length:evp;evt({t:"lod",key:ek.key,deps:ek.deps});
      if(!rec){var c=cache.get(ek.key);if(c){for(var q=at+1;q<at+e._nev;q++){var qe=ev[q],qc=qe.t==='lod'&&cache.get(qe.key);if(qc&&qc!==c){qc.cnt--;if(qc.cnt<=0)drop(qc,qe.key)}}evp=at+e._nev;return {r:c.r,own:'c',ent:c}}}
      var n=future(ek.key,true,ek.deps),o;
      if(rec){o=binop(e,dst);e._nev=ev.length-at;ev[at].span=e._nev;return o}
      evp=at+1;
      var n2=0;for(var i=at+e._nev;i<ev.length;i++){var x=ev[i];if(x.t==='lod'&&x.key===ek.key)n2++;else if(x.t==='str'&&ek.deps.indexOf(x.key)>=0||x.t==='lab'||x.t==='call'||x.t==='istr'||x.t==='loc'&&!O1)break}
      cseOpen.push(ek.key);o=binop(e,n2?null:dst);cseOpen.pop();
      if(n2&&o.r!=null&&o.own==='t'){cache.set(ek.key,{key:ek.key,r:o.r,cnt:n2,deps:ek.deps});return {r:o.r,own:'n'}}
      return o;
    }
    function future(key,glob,deps){ /* how many more times the block reads key before it changes, a call, or a label something jumps to */
      if(rec)return 0;
      var n=0,seen=new Set(cseOpen);
      for(var i=evp;i<ev.length;i++){var x=ev[i];
        if(x.span){if(seen.has(x.key)){if(x.key===key)n++;i+=x.span-1;continue}seen.add(x.key)} /* a sum worked out again is taken from its register: what is in it is not read again */
        if(x.t==='lod'&&x.key===key)n++;
        else if(x.t==='str'&&(x.key===key||deps&&deps.indexOf(x.key)>=0))break;
        else if(x.t==='lab'||x.t==='call')break;
        else if(x.t==='istr')break;
        else if(x.t==='loc'&&!O1)break;
      }
      return n;
    }
    function drop(c,k){cache.delete(k);if(c.r!=null){if(c.f)relF(c.r);else rel(c.r)}}
    function dropAll(onlyGlob){cache.forEach(function(c,k){if(!onlyGlob||c.glob)drop(c,k)})}
    function dropCall(){cache.forEach(function(c,k){if(c.r!=null||c.glob)drop(c,k)})}
    function keyOf(x){return x.t==='var'&&x.s.where!=='r'&&!x.bits?x.s.key+':'+x.off+':'+x.ty.sz:null}
    function globOf(x){return x.t==='var'&&(x.s.where==='g'||addrTaken.has(x.s.sym))}
    function memRef(s,off){
      if(s.where==='g')return s.name+(off?'+'+off:'');
      if(s.where==='l')return (FS-s.top+off)+'($sp)';
      return (FS+s.pr.off+off)+'($sp)';
    }
    function ldOp(ty){if(isF(ty))return ty.sz===8?'l.d':'l.s';if(ty.k==='i'&&ty.sz===1)return ty.u?'lbu':'lb';if(ty.k==='i'&&ty.sz===2)return ty.u?'lhu':'lh';return 'lw'}
    function stOp(ty){if(isF(ty))return ty.sz===8?'s.d':'s.s';if(ty.k==='i'&&ty.sz===1)return 'sb';if(ty.k==='i'&&ty.sz===2)return 'sh';return 'sw'}
    function need(e){
      if(!e)return 0;
      switch(e.t){
        case 'c':case 'fc':return 0;case 'tmp':case 'reg':return 0;
        case 'lod':if(e.x.t==='var')return e.x.s.where==='r'?0:1;if(e.x.t==='ind'){var Fl=flat(e.x.a);return Math.max(1,Fl.terms.reduce(function(m,t){return Math.max(m,need(t))},0))}return 1;
        case 'op':case 'cmp':{var l=need(e.a),r=e.b.t==='c'?0:need(e.b);return l===r?l+1:Math.max(l,r)}
        case 'call':return 9;
        default:return e.a?Math.max(1,need(e.a)):1;
      }
    }
    function dR(d){return typeof d==='number'?d:null}
    function dF(d){return d&&typeof d==='object'&&d.f!=null&&d.f>=0?d.f:null}
    /* ---- operands: {r}, {f} or {c}, and how each is held: t a scratch register, c the block's copy of a variable, n its first
       reading (kept for later ones), h a register that is the variable itself, d the destination asked for, z nothing to give back ---- */
    function use(o){
      if(!o)return;
      if(o.own==='t'){if(o.f!=null)relF(o.f);else rel(o.r)}
      else if(o.own==='c'){o.ent.cnt--;if(o.ent.cnt<=0&&cache.get(o.ent.key)===o.ent)drop(o.ent,o.ent.key)}
    }
    function R(o){return o.c!=null?'$0':rn(o.r)}
    function inReg(o,dst){
      if(o.r!=null||o.f!=null)return o;
      if(o.c!=null){if(i32(o.c)===0&&dst==null)return {r:0,own:'z'};var r=dst!=null?dst:allocR();if(i32(o.c)===0)I('move',[rn(r),'$0']);else I('li',[rn(r),String(i32(o.c))]);return {r:r,own:dst!=null?'d':'t'}}
      return o;
    }
    function fpv(o,dst){if(o.f!=null)return o;if(o.c!=null){var f=dst!=null?dst:allocF();I('li.d',[fr(f),dbl(Number(o.c))]);return {f:f,own:dst!=null?'d':'t',d:true}}return o}
    function gen(e,dst){ /* the value of e, in dst if asked; the operand */
      var r;
      switch(e.t){
        case 'c':return {c:e.v};
        case 'reg':return e.f!=null?{f:e.f,own:'h',d:isD(e.ty)}:{r:e.r,own:'h'};
        case 'fc':{var f=dF(dst)!=null?dF(dst):allocF();I(isD(e.ty)?'li.d':'li.s',[fr(f),dbl(e.v)]);return {f:f,own:dF(dst)!=null?'d':'t',d:isD(e.ty),fc:e.v}}
        case 'tmp':{if(e.c==='f'){var tf=tmpReg.f[e.i];if(tf>=20)usedF.add(tf);return {f:tf,own:'h',d:isD(e.ty)}}var tr=tmpReg.i[e.i];if(tr>=16)usedS.add(tr);return {r:tr,own:'h'}}
        case 'fnaddr':r=dR(dst)!=null?dR(dst):allocR();I('la',[rn(r),e.name]);return {r:r,own:dR(dst)!=null?'d':'t'};
        case 'ldstr':r=dR(dst)!=null?dR(dst):allocR();I('la',[rn(r),strLab[e.id]+(e.off?'+'+e.off:'')]);return {r:r,own:dR(dst)!=null?'d':'t'};
        case 'lda':{
          if(!UO||e.s.where!=='g')return addrOf(e.s,e.off,dR(dst));
          var ak='@'+e.s.name+':'+(e.off||0);evt({t:'lod',key:ak}); /* after uopt, a global's address put in a register is kept there for the rest of the block */
          var ac=cache.get(ak);if(ac&&!rec)return {r:ac.r,own:'c',ent:ac};
          var an=future(ak,false),ao=addrOf(e.s,e.off,an?null:dR(dst));
          if(an&&ao.r!=null&&ao.own==='t'){cache.set(ak,{key:ak,r:ao.r,cnt:an});return {r:ao.r,own:'n'}}
          return ao}
        case 'lod':return load(e,dst);
        case 'op':{var ek=!isF(e.ty)&&exprKey(e);return ek?cse(e,ek,dst):binop(e,dst)}
        case 'cmp':return cmpv(e,dR(dst));
        case 'neg':case 'bnot':{
          if(isF(e.ty)){var a=fpv(gen(e.a));use(a);var f2=dF(dst)!=null?dF(dst):allocF();I(isD(e.ty)?'neg.d':'neg.s',[fr(f2),fr(a.f)]);return {f:f2,own:dF(dst)!=null?'d':'t',d:isD(e.ty)}}
          var a2=inReg(gen(e.a));use(a2);r=dR(dst)!=null?dR(dst):allocR();I(e.t==='neg'?'negu':'not',[rn(r),R(a2)]);return {r:r,own:dR(dst)!=null?'d':'t'};
        }
        case 'lnot':{var a3=inReg(gen(e.a));use(a3);r=dR(dst)!=null?dR(dst):allocR();I('seq',[rn(r),R(a3),'0']);return {r:r,own:dR(dst)!=null?'d':'t'}}
        case 'cvt':return conv(e,dst);
        case 'call':callGen(e);return isF(e.ty)?{f:0,own:'z',d:isD(e.ty)}:{r:2,own:'z'};
      }
      return {c:0};
    }
    function addrOf(s,off,dst){
      var r=dst!=null?dst:allocR();
      if(s.where==='g')I('la',[rn(r),s.name+(off?'+'+off:'')]);
      else I('addu',[rn(r),'$sp',String(s.where==='l'?FS-s.top+off:FS+s.pr.off+off)]);
      return {r:r,own:dst!=null?'d':'t'};
    }
    /* an address for a load or store: "sym+off", "off($sp)", "off(reg)" or "sym+off(reg)" */
    function amode(x,h){ /* h: a register the address may be worked out in (the one the load is for) */
      if(x.t==='var')return {m:memRef(x.s,x.off)};
      if(x.t==='str')return {m:strLab[x.id]+(x.off?'+'+x.off:'')};
      var Fl=flat(x.a),off=x.off+Fl.off-(x.rel?x.rel.top:0),B=Fl.base; /* (after uopt, an address kept from the frame's top: the array's place below it) */
      if(!B&&!Fl.terms.length)return {m:off+'($0)'}; /* a constant address, as uopt may leave one */
      if(B&&!Fl.terms.length){if(B.t==='ldstr')return {m:strLab[B.id]+(off?'+'+off:'')};return {m:memRef(B.s,off)}}
      var gb=B&&(B.t==='ldstr'||B.s.where==='g'),ix=sumTerms(Fl.terms,B?(gb?h:null):h);
      if(gb){var nm=B.t==='ldstr'?strLab[B.id]:B.s.name;return {m:nm+(off?'+'+off:'')+'('+R(ix)+')',o:ix}}
      if(B){use(ix);var t=h!=null?h:allocR();I('addu',[rn(t),'$sp',R(ix)]);ix={r:t,own:h!=null?'d':'t'};off+=B.s.where==='l'?FS-B.s.top:FS+B.s.pr.off}
      return {m:off+'('+R(ix)+')',o:ix,na:x.na&&!B&&Fl.terms.length>1?R(ix)+','+x.na:null}; /* an address worked out from an array's address uopt keeps: ugen is told it does not reach the stack */
    }
    function sumTerms(T,h){ /* the parts of an address that are not constant, added up in order */
      var acc=inReg(gen(T[0]));
      for(var i=1;i<T.length;i++){var n=inReg(gen(T[i]));use(acc);use(n);var r=allocR();I('addu',[rn(r),R(acc),R(n)]);acc={r:r,own:'t'}}
      return acc;
    }
    function load(e,dst){
      var x=e.x,fl=isF(e.ty);
      if(e.agg){if(x.t==='var')return addrOf(x.s,x.off,dR(dst));if(x.t==='str')return gen({t:'ldstr',id:x.id,off:x.off},dst);return gen(addrOfLv(x),dst)}
      if(x.t==='var'&&x.s.where==='r'){if(x.s.freg!=null&&x.s.reg==null)return {f:x.s.freg,own:'h',d:false};return {r:x.s.reg,own:'h'}}
      if(x.t==='tmp')return gen(x.tmp,dst);
      if(x.bits)return bitLoad(e,dst);
      var key=keyOf(x);
      if(key){
        evt({t:'lod',key:key});
        var c=cache.get(key);
        if(c&&!rec){
          if(c.k!=null)return fl?gen({t:'fc',v:Number(c.k),ty:e.ty},dst):{c:c.k};
          if(c.narrow&&!fl){var nr=narrowReg(c.r,e.ty,dR(dst));use({own:'c',ent:c});return nr}
          return fl?{f:c.r,own:'c',ent:c,d:isD(e.ty)}:{r:c.r,own:'c',ent:c};
        }
      }
      var n=key?future(key,globOf(x)):0,g=globOf(x),am=amode(x,!fl&&!n&&dR(dst)>=4&&dR(dst)<=7?dR(dst):null);if(am.o)use(am.o);
      if(fl){var f=dF(dst)!=null&&!n?dF(dst):allocF();I(ldOp(e.ty),[fr(f),am.m]);
        if(n){cache.set(key,{key:key,r:f,f:true,cnt:n,glob:g});return {f:f,own:'n',d:isD(e.ty)}}
        return {f:f,own:dF(dst)===f?'d':'t',d:isD(e.ty)}}
      var r=dR(dst)!=null&&!n?dR(dst):allocR();
      if(am.na)rawI('\t.noalias\t'+am.na);I(ldOp(e.ty),[rn(r),am.m]);if(am.na)rawI('\t.alias\t'+am.na);
      if(n){cache.set(key,{key:key,r:r,cnt:n,glob:g});return {r:r,own:'n'}}
      return {r:r,own:dR(dst)===r?'d':'t'};
    }
    function bitLoad(e,dst){ /* a bit-field: its unit, shifted to the top, then down */
      var x=e.x,u={k:'i',sz:x.ty.sz,u:true},am=amode(Object.assign({},x,{ty:u}));if(am.o)use(am.o);
      var r=dR(dst)!=null?dR(dst):allocR(),w=x.ty.sz*8,b=x.bits;
      I(ldOp(Object.assign({},u,{sz:x.ty.sz})),[rn(r),am.m]);
      var up=32-b.sh-b.w;if(up)I('sll',[rn(r),rn(r),String(up)]);
      I(x.ty.u?'srl':'sra',[rn(r),rn(r),String(32-b.w)]);
      return {r:r,own:dR(dst)===r?'d':'t'};
    }
    function narrowReg(r,ty,dst){
      var d;
      if(ty.u){d=dst!=null?dst:allocR();I('and',[rn(d),rn(r),ty.sz===1?'255':'65535'])}
      else{var sh=ty.sz===1?'24':'16';if(dst!=null){d=dst;I('sll',[rn(d),rn(r),sh]);I('sra',[rn(d),rn(d),sh])}else{var t=allocR();I('sll',[rn(t),rn(r),sh]);d=allocR();I('sra',[rn(d),rn(t),sh]);rel(t)}}
      return {r:d,own:dst!=null?'d':'t'};
    }
    var IOP={add:'addu',sub:'subu',mul:'mul',and:'and',or:'or',xor:'xor',shl:'sll'};
    function binop(e,dst){
      var ty=e.ty;
      if(isF(ty)){
        var A,B,ea=e.a,eb=e.b;
        if(ea.t==='fc'&&eb.t!=='fc'&&(e.op==='add'||e.op==='mul')){ea=e.b;eb=e.a}
        if(need(eb)>need(ea)){B=fpv(gen(eb));A=fpv(gen(ea))}else{A=fpv(gen(ea));B=fpv(gen(eb))}
        use(A);use(B);var f=dF(dst)!=null?dF(dst):allocF();
        I(e.op+(isD(ty)?'.d':'.s'),[fr(f),fr(A.f),fr(B.f)]);
        return {f:f,own:dF(dst)===f?'d':'t',d:isD(ty)};
      }
      var a=e.a,b=e.b,op=e.op,d=dR(dst);
      if(ty.k==='p'&&op==='add'){var Fa=flat(e);if(Fa.base&&!Fa.terms.length){if(Fa.base.t==='ldstr'){var r9=d!=null?d:allocR();I('la',[rn(r9),strLab[Fa.base.id]+(Fa.off?'+'+Fa.off:'')]);return {r:r9,own:d!=null?'d':'t'}}return addrOf(Fa.base.s,Fa.off,d)}}
      if(a.t==='c'&&b.t!=='c'&&/^(add|mul|and|or|xor)$/.test(op)){var t=a;a=b;b=t}
      var name=op==='div'?(ty.u?'divu':'div'):op==='rem'?(ty.u?'remu':'rem'):op==='shr'?(ty.u?'srl':'sra'):IOP[op];
      var X,Y,comm=/^(add|mul|and|or|xor)$/.test(op);
      if(b.t==='c'){Y={c:b.v};X=gen(a,d)}
      else if(need(b)>need(a)){Y=gen(b);X=gen(a)}else{X=gen(a);Y=gen(b)}
      if(X.c!=null&&Y.c!=null){var fv=foldI(op,i32(X.c),i32(Y.c),ty.u);if(fv!=null)return {c:fv}} /* what the block knows to be constant is worked out */
      if(X.c!=null&&Y.c==null&&comm){var tt=X;X=Y;Y=tt}
      if(Y.c!=null){
        var imm=i32(Y.c);
        if(e.exact&&imm>0&&(imm&(imm-1))===0){name='sra';imm=Math.log2(imm)}
        if(op==='sub'&&(O1||dbg)){name='addu';imm=-imm}
        if(op==='add'&&e.dec&&!O1&&!dbg&&!e.post){name='subu';imm=-imm}
        if(imm===0&&name==='addu')return X;
        var A2=inReg(X,d);use(A2);
        var r=d!=null?d:allocR();
        I(name,[rn(r),R(A2),String(imm)]);return {r:r,own:d!=null?'d':'t'};
      }
      X=inReg(X);Y=inReg(Y);
      use(X);use(Y);var r2=d!=null?d:allocR();
      I(name,[rn(r2),R(X),R(Y)]);
      if(e.exact){var sz=i32(e.b.v);}
      return {r:r2,own:d!=null?'d':'t'};
    }
    function foldI(op,x,y,u){
      switch(op){case 'add':return (x+y)|0;case 'sub':return (x-y)|0;case 'mul':return Math.imul(x,y);case 'and':return x&y;case 'or':return x|y;case 'xor':return x^y;
        case 'shl':return x<<(y&31);case 'shr':return u?(x>>>(y&31))|0:x>>(y&31);
        case 'div':return y?(u?((x>>>0)/(y>>>0))|0:Math.trunc(x/y)|0):null;case 'rem':return y?(u?((x>>>0)%(y>>>0))|0:(x%y)|0):null}
      return null;
    }
    var SOP={'<':'slt','>':'sgt','<=':'sle','>=':'sge','==':'seq','!=':'sne'},MIR={'<':'>','>':'<','<=':'>=','>=':'<=','==':'==','!=':'!='};
    function cmpv(e,dst){
      if(isF(e.ty)){var L=lab(),r0=dst!=null?dst:allocR();I('li',[rn(r0),'1']);fpBranch(e,true,L);I('move',[rn(r0),'$0']);if(!rec)code.push({lab:L});return {r:r0,own:dst!=null?'d':'t'}}
      var a=e.a,b=e.b,op=e.op;
      if(a.t==='c'&&b.t!=='c'){var t=a;a=b;b=t;op=MIR[op]}
      var uns=!!e.ty&&(!!e.ty.u||e.ty.k==='p'),X,Y;
      if(b.t!=='c'&&need(b)>need(a)){Y=gen(b);X=gen(a)}else if(b.t==='c'){X=gen(a,dst);Y={c:b.v}}else{X=gen(a);Y=gen(b)}
      if(X.c!=null&&Y.c!=null){use(X);use(Y);return {c:cmpC(op,i32(X.c),i32(Y.c),uns)?1:0}} /* known: worked out */
      X=inReg(X,b.t==='c'?dst:null);if(Y.c==null)Y=inReg(Y);
      use(X);use(Y);var r=dst!=null?dst:allocR();
      I(SOP[op]+(uns&&op!=='=='&&op!=='!='?'u':''),[rn(r),R(X),Y.r==null?String(i32(Y.c)):R(Y)]);
      return {r:r,own:dst!=null?'d':'t'};
    }
    function conv(e,dst){
      var from=e.a.ty,to=e.ty;
      if(isF(to)&&isF(from)){var a=fpv(gen(e.a));if(from.sz===to.sz)return a;use(a);var f=dF(dst)!=null?dF(dst):allocF();I(to.sz===8?'cvt.d.s':'cvt.s.d',[fr(f),fr(a.f)]);return {f:f,own:dF(dst)===f?'d':'t',d:to.sz===8}}
      if(isF(to)){
        if(e.a.t==='c')return gen({t:'fc',v:Number(e.a.v),ty:to},dst);
        var b=inReg(gen(e.a));use(b);var f1=allocF();I('mtc1',[rn(b.r),fr(f1)]);relF(f1);var f2=dF(dst)!=null?dF(dst):allocF();I(to.sz===8?'cvt.d.w':'cvt.s.w',[fr(f2),fr(f1)]);return {f:f2,own:dF(dst)===f2?'d':'t',d:to.sz===8};
      }
      if(isF(from)){
        var c=fpv(gen(e.a));use(c);var f3=allocF(),g=allocR();I(from.sz===8?'trunc.w.d':'trunc.w.s',[fr(f3),fr(c.f),rn(g)]);rel(g);
        if(dst==='w')return {f:f3,own:'t',w:true};
        relF(f3);var r=dR(dst)!=null?dR(dst):allocR();I('mfc1',[rn(r),fr(f3)]);var o={r:r,own:dR(dst)===r?'d':'t'};
        if(to.k==='i'&&to.sz<4){use(o);return narrowReg(r,to,dR(dst))}
        return o;
      }
      var v=gen(e.a,dst);
      if(v.c!=null)return {c:v.c};
      if(to.k==='i'&&to.sz<4&&!(from.k==='i'&&(from.sz<to.sz||from.sz===to.sz&&!!from.u===!!to.u))){v=inReg(v);use(v);return narrowReg(v.r,to,dR(dst))}
      return v;
    }
    /* a call: the arguments where o32 wants them, then jal */
    function callGen(e,dsta){
      var w=e.ty.k==='s'?4:0,allFp=w===0,iregs=0,fregs=0,proto=e.fn&&e.fn.proto,c0=code.length;
      if(e.args.some(function(a){return a.t==='call'})){ /* uopt: a call among the arguments is made first, its result taken from $2 in its turn */
        e=Object.assign({},e,{args:e.args.map(function(a){if(a.t!=='call')return a;callGen(a);return isF(a.ty)?{t:'reg',f:0,ty:a.ty}:{t:'reg',r:2,ty:a.ty}})});
      }
      if(e.ty.k==='s'){var ho=inReg(gen(dsta||{t:'c',v:0},4),4);if(ho.r!==4)I('move',['$4',R(ho)]);use(ho);iregs|=1<<27} /* where the structure is to go */
      var kq=O3&&e.f&&e.f.name&&(ipaS[e.f.name]||ipa[e.f.name])?Q.filter(function(r){return r<14}):null;var kx=Qx;if(kq){Q=Q.filter(function(r){return r>=14});Qx=kq.concat(Qx)} /* (-O3: the arguments of a function whose registers are known worked out in $14 $15 $24 $25 while they last) */
      var plan=e.args.map(function(a,i){
        var t=a.ty,fp=isF(t),d=isD(t)||fp&&!(proto&&e.fn.params[i]&&e.fn.params[i].k==='f'&&e.fn.params[i].sz===4),sz=d?8:t.k==='s'?Math.ceil(t.sz/4)*4:4;
        if(fp&&d&&t.sz===4)a={t:'cvt',a:a,ty:{k:'f',sz:8}};
        if(d)w=Math.ceil(w/8)*8;
        var p={a:a,d:d,fp:fp,off:w,st:t.k==='s'?t.sz:0};
        if(w<16){if(fp&&allFp&&i<2)p.fr=12+2*i;else p.r=4+w/4}else p.stk=w;
        var cr=e.f&&e.f.name&&ipa[e.f.name];if(Array.isArray(cr)&&cr[i]!=null&&p.r!=null&&!fp)p.r=cr[i];if(cr==='mem'&&!p.st&&(p.r!=null||p.fr!=null)){p.r=null;p.fr=null;p.stk=p.off} /* (-O3: where the function chose to have it) */
        if(!fp)allFp=false;
        w+=sz;return p;
      });
      maxArgs=Math.max(maxArgs,w);
      plan.forEach(function(p){if(p.st)scopy({d:{t:'c',v:0,sp:p.off},src:p.a.agg?addrOfLv(p.a.x):p.a,sz:p.st})}); /* a structure goes to its place among the arguments, then its words to the registers */
      plan.forEach(function(p){
        if(p.st){for(var wo=0;wo<p.st&&p.off+wo<16;wo+=4){I('lw',['$'+(4+(p.off+wo)/4),(p.off+wo)+'($sp)']);iregs|=1<<(31-4-(p.off+wo)/4)}return}
        if(p.fr!=null){var o=fpv(gen(p.a,{f:p.fr}),p.fr);if(o.f!==p.fr)I(p.d?'mov.d':'mov.s',[fr(p.fr),fr(o.f)]);use(o);fregs|=(p.d?3:1)<<(31-p.fr-(p.d?1:0));return}
        if(p.r!=null&&p.fp){
          var cst=p.a.t==='fc'?p.a.v:p.a.t==='cvt'&&p.a.a.t==='c'?Number(p.a.a.v):null;
          if(cst!=null)I('li.d',[rn(p.r),dbl(cst)]);else{var fo=fpv(gen(p.a));use(fo);I('mfc1.d',[rn(p.r),fr(fo.f)])}
          iregs|=3<<(31-p.r-1);return;
        }
        if(p.r!=null){var o2=inReg(gen(p.a,p.r),p.r);if(o2.r!==p.r)I('move',[rn(p.r),R(o2)]);use(o2);iregs|=1<<(31-p.r);return}
        if(p.fp){var o3=fpv(gen(p.a));use(o3);I(p.d?'s.d':'s.s',[fr(o3.f),p.stk+'($sp)']);return}
        var o4=inReg(gen(p.a));use(o4);I('sw',[R(o4),p.stk+'($sp)']);
      });
      if(kq){Q=Q.concat(Qx.filter(function(r){return kx.indexOf(r)<0}));Qx=kx}
      (e.spill||[]).forEach(function(sp){if(sp.st)I(sp.r.f!=null?(isD(sp.r.ty)?'s.d':'s.s'):stOp(sp.m.ty),[sp.r.f!=null?fr(sp.r.f):rn(sp.r.r),memRef(sp.m.s,0)])}); /* uopt: what lives across the call in a caller-saved register */
      var lr={raw:'\t.livereg\t'+hex8((iregs|0xE)>>>0)+','+hex8(fregs>>>0)};
      if(UO&&!rec){ /* after uopt, a saved register set since the last call and read for this one is counted live into it too */
        var j0=c0;while(j0>0&&code[j0-1].op!=='jal')j0--;
        var wr=new Map();for(var j=j0;j<code.length;j++){var cj=code[j];if(cj.op&&cj.a&&!/^(s[bhwd]|s\.[sd]|swc1|b.*|j.*)$/.test(cj.op)&&/^\$(1[6-9]|2[0-3])$/.test(cj.a[0])){if(cj.a.slice(1).indexOf(cj.a[0])>=0)wr.delete(cj.a[0]);else wr.set(cj.a[0],cj)}}
        var rd=new Set();for(var j2=c0;j2<code.length;j2++){var ck=code[j2];if(ck.op&&ck.a)ck.a.slice(/^(s[bhwd]|s\.[sd]|swc1)$/.test(ck.op)?0:1).forEach(function(x){if(wr.has(x))rd.add(x)})}
        if(rd.size){lr.fresh=Array.from(rd).map(function(x){return {r:+x.slice(1),w:wr.get(x)}});lr.iregs=iregs|0xE;lr.fregs=fregs}
      }
      if(!rec)code.push(lr);
      if(e.f.ptr){var fpr=inReg(gen(e.f.ptr));use(fpr);I('jal',[R(fpr)])}else I('jal',[e.f.name]);
      (e.spill||[]).forEach(function(sp){if(sp.ld)I(sp.r.f!=null?(isD(sp.r.ty)?'l.d':'l.s'):ldOp(sp.m.ty),[sp.r.f!=null?fr(sp.r.f):rn(sp.r.r),memRef(sp.m.s,0)])});
      evt({t:'call'});if(!rec)dropCall();
    }
    /* a store */
    function store(d,v){
      if(d.t==='tmp'){
        var t=d.tmp;
        if(t.c==='f'){var tf=tmpReg.f[t.i];if(tf>=20)usedF.add(tf);var o=fpv(gen(v,{f:tf}),tf);if(o.f!==tf)I(isD(t.ty)?'mov.d':'mov.s',[fr(tf),fr(o.f)]);use(o);return}
        var tr=tmpReg.i[t.i];if(tr>=16)usedS.add(tr);
        var o1=inReg(gen(v,tr),tr);if(o1.r!==tr)I('move',[rn(tr),R(o1)]);use(o1);return;
      }
      if(d.t==='reg'){
        if(d.f!=null){var og=fpv(gen(v,{f:d.f}),d.f);if(og.f!==d.f)I(isD(d.ty)?'mov.d':'mov.s',[fr(d.f),fr(og.f)]);use(og);return}
        if(d.narrow){var vn=v.t==='cvt'?v.a:v,on=inReg(gen(vn));use(on);narrowReg(on.r,d.ty,d.r);return}
        var og2=inReg(gen(v,d.r),d.r);if(og2.r!==d.r)I('move',[rn(d.r),R(og2)]);use(og2);
        return;
      }
      if(d.t==='var'&&d.s.where==='r'){
        if(d.s.reg==null){var of=fpv(gen(v,{f:d.s.freg}),d.s.freg);if(of.f!==d.s.freg)I('mov.s',[fr(d.s.freg),fr(of.f)]);use(of);return}
        var o5=inReg(gen(v,d.s.reg),d.s.reg);if(o5.r!==d.s.reg)I('move',[rn(d.s.reg),R(o5)]);use(o5);
        if(d.ty.k==='i'&&d.ty.sz<4&&!(v.t==='lod'&&v.ty.sz<=d.ty.sz))narrowReg(d.s.reg,d.ty,d.s.reg);
        return;
      }
      if(d.bits)return bitStore(d,v);
      var fl=isF(d.ty),val,kc=null;
      while(!fl&&v.t==='cvt'&&d.ty.k==='i'&&v.ty.k==='i'&&v.ty.sz===d.ty.sz&&v.ty.sz<4&&!isF(v.a.ty))v=v.a; /* sb and sh store the low bytes: no need to narrow first */
      if(!fl&&v.t==='cvt'&&isF(v.a.ty)&&d.ty.k==='i'&&d.ty.sz===4)val=conv(v,'w');
      else{val=gen(v);if(fl)val=fpv(val)}
      if(!fl&&val.c!=null){kc=val.c;if(i32(val.c)!==0)val=inReg(val)} /* a constant goes into its register before the address is worked out */
      var am=amode(d),key=keyOf(d),g=globOf(d);if(am.na)rawI('\t.noalias\t'+am.na);
      if(val.w){I('swc1',[fr(val.f),am.m]);use(val)}
      else if(fl)I(stOp(d.ty),[fr(val.f),am.m]);
      else I(stOp(d.ty),[val.c!=null?'$0':R(val),am.m]);
      if(am.na)rawI('\t.alias\t'+am.na);
      if(am.o)use(am.o);
      if(!key){evt({t:'istr'});if(!rec)dropAll(false);use(val);return}
      evt({t:'str',key:key});
      if(rec){return}
      var old=cache.get(key);if(old)drop(old,key);
      cache.forEach(function(c,k){if(c.deps&&c.deps.indexOf(key)>=0)drop(c,k)});
      var n=future(key,g);
      if(n&&!val.w&&!regIn(v)){
        if(kc!=null){cache.set(key,{key:key,k:kc,cnt:n,glob:g});use(val);return}
        if(fl){if(val.own!=='t')fown[val.f]=(fown[val.f]||0)+1;cache.set(key,{key:key,r:val.f,f:true,cnt:n,glob:g});if(val.own!=='t')use(val);return}
        var narrow=d.ty.k==='i'&&d.ty.sz<4&&!(v.t==='lod'&&v.ty.sz<=d.ty.sz);
        if(val.own==='t'){cache.set(key,{key:key,r:val.r,cnt:n,glob:g,narrow:narrow});return}
        if(TQ.indexOf(val.r)>=0){own(val.r);cache.set(key,{key:key,r:val.r,cnt:n,glob:g,narrow:narrow})}
      }
      use(val);
    }
    function regIn(v){ /* a value worked out from a register variable is not kept for the stored variable */
      if(!v||typeof v!=='object')return false;if(v.t==='tmp'||v.t==='reg')return true;if(v.t==='lod'&&v.x.t==='var'&&v.x.s.where==='r')return true;
      return regIn(v.a)||regIn(v.b)||(v.x&&v.x.t==='ind'&&regIn(v.x.a));
    }
    function bitStore(d,v){ /* a bit-field: the unit read, the field's bits put in, the unit written */
      var u={k:'i',sz:d.ty.sz,u:true},x=Object.assign({},d,{ty:u,bits:null}),b=d.bits;
      var val=inReg(gen(v));use(val);
      var am=amode(x);
      var r=allocR(),m=((Math.pow(2,b.w)-1)*Math.pow(2,b.sh))>>>0;
      I(ldOp(u),[rn(r),am.m]);
      var t=allocR();I('sll',[rn(t),R(val),String(32-b.w)]);I('srl',[rn(t),rn(t),String(32-b.w-b.sh)]);
      I('and',[rn(r),rn(r),String((~m)>>>0&(d.ty.sz===4?0xFFFFFFFF:(1<<(8*d.ty.sz))-1))]);I('or',[rn(r),rn(r),rn(t)]);rel(t);
      I(stOp(u),[rn(r),am.m]);rel(r);if(am.o)use(am.o);
      evt({t:'istr'});if(!rec)dropAll(false);
    }
    var BR={'<':'blt','>':'bgt','<=':'ble','>=':'bge','==':'beq','!=':'bne'},NEG={'<':'>=','>':'<=','<=':'>','>=':'<','==':'!=','!=':'=='};
    function fpBranch(e,sense,l){
      var op=e.op,A,B;
      if(need(e.b)>need(e.a)){B=fpv(gen(e.b));A=fpv(gen(e.a))}else{A=fpv(gen(e.a));B=fpv(gen(e.b))}
      use(A);use(B);
      var x=fr(A.f),y=fr(B.f),c,t=true,z;
      if(op==='<')c='c.lt';else if(op==='<=')c='c.le';else if(op==='>'){c='c.lt';z=x;x=y;y=z}else if(op==='>='){c='c.le';z=x;x=y;y=z}else if(op==='==')c='c.eq';else{c='c.eq';t=false}
      I(c+(isD(e.ty)?'.d':'.s'),[x,y]);
      I((sense?t:!t)?'bc1t':'bc1f',[{l:l}]);
    }
    function branch(x){
      var e=x.e,sense=x.sense,l=x.l;
      if(e.t==='lnot'){branch({e:e.a,sense:!sense,l:l});return}
      if(e.t==='cmp'&&isF(e.ty)){fpBranch(e,sense,l);return}
      if(e.t==='cmp'){
        var a=e.a,b=e.b,op=e.op;
        if(a.t==='c'&&b.t!=='c'){var t=a;a=b;b=t;op=MIR[op]}
        var uns=!!e.ty&&(!!e.ty.u||e.ty.k==='p'),X,Y;
        if(b.t!=='c'&&need(b)>need(a)){Y=gen(b);X=gen(a)}else{X=gen(a);Y=b.t==='c'?{c:b.v}:gen(b)}
        if(O1&&X.c!=null&&Y.c!=null){use(X);use(Y);if(cmpC(op,i32(X.c),i32(Y.c),uns)===sense)I('b',[{l:l}]);return}
        if(X.c!=null&&Y.c==null){var t2=X;X=Y;Y=t2;op=MIR[op]}
        X=inReg(X);
        use(X);use(Y);
        var bop=sense?op:NEG[op];
        I(BR[bop]+(uns&&bop!=='=='&&bop!=='!='?'u':''),[R(X),Y.r==null?String(i32(Y.c)):R(Y),{l:l}]);
        return;
      }
      var v=gen(e);
      if(isF(e.ty)){v=fpv(v);use(v);var z=allocF();I('li.d',[fr(z),dbl(0)]);relF(z);I(isD(e.ty)?'c.eq.d':'c.eq.s',[fr(v.f),fr(z)]);I(sense?'bc1f':'bc1t',[{l:l}]);return}
      if(O1&&v.c!=null){if((i32(v.c)!==0)===sense)I('b',[{l:l}]);return}
      v=inReg(v);use(v);
      I(sense?'bne':'beq',[R(v),'$0',{l:l}]);
    }
    function cmpC(op,a,b,u){if(u){a=a>>>0;b=b>>>0}return op==='<'?a<b:op==='>'?a>b:op==='<='?a<=b:op==='>='?a>=b:op==='=='?a===b:a!==b}
    function scopy(x){ /* a structure copied word by word, through $1 and one other register; an assignment between two says they do not overlap */
      var d,s2,base=x.d.sp||0;
      if(x.al){d=inReg(gen(x.d));s2=inReg(gen(x.src))}
      else{s2=x.s2||inReg(gen(x.src));d=x.d.sp!=null?{r:29,own:'z'}:x.d.r!=null?x.d:inReg(gen(x.d))}
      rawI('\t.set\t noat');if(x.al)rawI('\t.noalias\t'+R(s2)+','+R(d));
      var alt=null;
      for(var o2=0,k=0;o2+4<=x.sz;o2+=4,k++){var r=k%2===0?1:(alt||(alt=allocR()));I('lw',[rn(r),o2+'('+R(s2)+')']);I('sw',[rn(r),(base+o2)+'('+R(d)+')'])}
      for(var o3=x.sz-x.sz%4;o3<x.sz;o3++){I('lbu',['$1',o3+'('+R(s2)+')']);I('sb',['$1',(base+o3)+'('+R(d)+')'])}
      if(alt)rel(alt);
      if(x.al)rawI('\t.alias\t'+R(s2)+','+R(d));rawI('\t.set\t at');
      use(d);use(s2);evt({t:'istr'});if(!rec)dropAll(false);
    }
    function sret(x){ /* return of a structure: copied to where the caller said, and that address in $2 */
      var src=inReg(gen(x.src,2),2),h=leaf?{r:4,own:'z'}:(function(){var t=allocR();I('lw',[rn(t),FS+'($sp)']);return {r:t,own:'t'}})();
      scopy({d:h,s2:src,sz:x.sz});I('move',['$2',R(h)]);use(h);
    }
    function swGen(x){
      if(!rec&&!x.tabLater)code.push({loc:x.line,disp:x.top?(x.table?'t':'c'):null});evt({t:'loc'}); /* after uopt the tests at the top have no line of their own */
      var tr;
      if(x.reg!=null)tr=x.reg;
      else if(x.mem){tr=allocR();I('lw',[rn(tr),memRef(x.mem.s,0)]);rel(tr)}
      else{tr=tmpReg.i[x.t.i];if(tr>=16)usedS.add(tr)}
      if(x.table){
        var w=allocR(),s0=rn(tr);
        if(x.lo){I('addu',[rn(w),s0,String(-x.lo)]);s0=rn(w)}
        I('bgeu',[s0,String(x.hi-x.lo+1),{l:x.def}]);I('sll',[rn(w),s0,'2']);
        var T={refs:1};I('lw',[rn(w),{tab:T,r:rn(w)}]);I('j',[rn(w)]);rel(w);
        var ents=Array.from({length:x.hi-x.lo+1},function(_,i){var j=x.cases.indexOf(x.lo+i);return j<0?x.def:x.cl[j]});
        if(x.tabLater){x._T=T;x._ents=ents}else if(!rec)code.push({tab:T,ents:ents});
      }else{
        x.cases.forEach(function(v,i){I('beq',[rn(tr),String(v),{l:x.cl[i]}])});
        if(x.top||x.def!==x.brk)I('b',[{l:x.def}]);
      }
    }
    function run(){
      reset();evp=0;
      IR.forEach(function(x){
        switch(x.k){
          case 'loc':if(!rec)code.push({loc:x.line});evt({t:'loc'});if(!O1&&!rec)dropAll(false);return;
          case 'lab':if(!rec)code.push({lab:x.l,sw:x.l.sw});evt({t:'lab'});if(!rec)dropAll(false);return;
          case 'ujp':I('b',[{l:x.l}]);return;
          case 'cjp':branch(x);return;
          case 'str':store(x.d,x.e);return;
          case 'eval':gen(x.e);return;
          case 'ret':{
            if(isF(x.ty)){var o=fpv(gen(x.e,{f:0}),0);if(o.f!==0)I(isD(x.ty)?'mov.d':'mov.s',['$f0',fr(o.f)]);use(o);return}
            var o2=gen(x.e,2);if(o2.c!=null&&i32(o2.c)===0){I('move',['$2','$0']);return}
            o2=inReg(o2,2);if(o2.r!==2)I('move',['$2',R(o2)]);use(o2);
            if(x.ty.k==='i'&&x.ty.sz<4&&!((x.e.t==='lod'||x.e.t==='reg'&&x.e.ty&&x.e.ty.k==='i'&&!!x.e.ty.u===!!x.ty.u)&&x.e.ty.sz<=x.ty.sz)&&!(x.e.t==='cvt'&&x.e.ty.sz===x.ty.sz))narrowReg(2,x.ty,2); /* (not a variable of the type, kept narrow in its register) */
            return;
          }
          case 'narrow':if(x.s.where==='r')narrowReg(x.s.reg,x.ty,x.s.reg);return;
          case 'scopy':scopy(x);return;
          case 'scall':callGen(x.e,x.d);return;
          case 'sret':sret(x);return;
          case 'endb':if(!rec)code.push({endb:true});return;
          case 'raw':rawI(x.s);return;
          case 'swtab':if(!rec)code.push({tab:x.disp._T,ents:x.disp._ents,late:true});return;
          case 'switch':swGen(x);return;
        }
      });
    }
    run();rec=false;
    /* the frame: its size must be known for the offsets, so the code is made again with it */
    function layout(){
      if(UO&&O3){if(knownF&&ipaS[F.name])usedS.clear();else IR.forEach(function(x){(function sc(v){if(!v||typeof v!=="object")return;if(Array.isArray(v)){v.forEach(sc);return}if(v.t==="call"&&v.f&&v.f.name&&ipaS[v.f.name])ipaS[v.f.name].forEach(function(r){usedS.add(r)});for(var k in v)if(k!=="ty"&&k!=="s"&&k!=="rel"&&k!=="l"&&k!=="sym"&&k!=="cl"&&k!=="def"&&k!=="brk"&&k!=="fn")sc(v[k])})(x)})} /* -O3: a function only the program calls leaves the saved registers it uses to its callers to save */
      var nS=Array.from(usedS).sort(function(a,b){return a-b}),nF=Array.from(usedF).sort(function(a,b){return a-b});
      var locBlock=al8(tmpBase+nTmpI*4+nTmpF*8);
      if(leaf&&!nS.length&&!nF.length)return {F:locBlock,S:nS,FR:nF,arg:0,save:0,nInt:0};
      var arg=(leaf?0:Math.max(16,al8(maxArgs)))+memR,nInt=nS.length+(leaf?0:1),save=al8(4*nInt+4+8*nF.length); /* the registers saved: the general ones from the top down, the floating ones under them on a double word, and a word to spare */
      return {F:arg+save+locBlock,S:nS,FR:nF,arg:arg,save:save,nInt:nInt};
    }
    var Lay=layout();
    for(var tries=0;tries<3;tries++){FS=Lay.F;code=[];run();Lay=layout();if(Lay.F===FS)break}
    if(O1)tidy(code);
    var atExit=new Set([exitL]);
    if(UO&&!Lay.F){for(var ei=code.length-1;ei>=0&&(code[ei].lab||code[ei].loc!=null||code[ei].tab&&code[ei].late);ei--)if(code[ei].lab)atExit.add(code[ei].lab)} /* after uopt, a label with nothing after it but the end */
    if(!Lay.F)for(var ci=0;ci<code.length;ci++){var c=code[ci];if(c.op==='b'&&atExit.has(tgt(c)))code.splice(ci,1,{raw:'\t.livereg\t'+liveOf(F.type.ret)},{op:'j',a:['$31']})}
    /* ---------- the listing ---------- */
    out.push('\t.text\t','\t.align\t2','\t.file\t2 "'+o.name+'"');
    if(!F.stat&&(!O3||isMain))out.push('\t.globl\t'+F.name);
    listLoc(out,F.l0);
    out.push('\t.ent\t'+F.name+' 2',F.name+':','\t.option\tO'+(dbg?1:O3?3:ol));
    var Fz=Lay.F;
    if(Fz)out.push('\tsubu\t$sp, '+Fz);
    var top=Lay.arg+Lay.save,ra=top-4;
    if(!leaf)out.push('\tsw\t$31, '+ra+'($sp)');
    var homes=[];
    if(F.type.ret.k==='s'&&!leaf)homes.push({r:4,off:Fz});
    F.params.forEach(function(p,i){var s=S(p),pr=PR[i];if(!pr||s.where!=='p')return;if(pr.r!=null&&p.type.k==='s'){for(var wi=0;wi<pr.w&&pr.off+wi*4<16;wi++)homes.push({r:pr.r+wi,off:Fz+pr.off+wi*4});return}if(pr.r!=null)homes.push({r:pr.r,d:pr.d,off:Fz+pr.off});else if(pr.fr!=null)homes.push({fr:pr.fr,d:pr.d,off:Fz+pr.off})});
    if(isVa&&!memA)for(var vr=4;vr<8;vr++)if(!homes.some(function(h){return h.r===vr||h.d&&h.r===vr-1}))homes.push({r:vr,off:Fz+(vr-4)*4}); /* a function of a variable number of arguments keeps them all in memory, where va_arg finds them */
    homes.sort(function(a,b){return (a.r==null?99:a.r)-(b.r==null?99:b.r)});
    var ih=homes.filter(function(h){return h.r!=null}),fh=homes.filter(function(h){return h.fr!=null});
    var hl=[]; /* after uopt the parameters left in memory are stored one by one, after the frame is described */
    for(var hi=0;hi<ih.length;hi++){var h=ih[hi];if(h.d||(!UO&&h.r%2===0&&ih[hi+1]&&ih[hi+1].r===h.r+1)){hl.push('\tsd\t$'+h.r+', '+h.off+'($sp)');if(!h.d)hi++}else hl.push('\tsw\t$'+h.r+', '+h.off+'($sp)')}
    fh.forEach(function(h){hl.push('\t'+(h.d?'s.d':'s.s')+'\t$f'+h.fr+', '+h.off+'($sp)')});
    if(!UO){hl.forEach(function(l){out.push(l)});hl=[]}
    var soff={},mask=leaf?0:0x80000000,fmask=0,itop=leaf?top:ra;
    Lay.S.forEach(function(r,i){soff[r]=itop-4*(Lay.S.length-i);mask|=1<<r});
    var SS=Lay.S.slice().reverse();
    for(var si=0;si<SS.length;si++){var r=SS[si];if(r%2===1&&SS[si+1]===r-1&&soff[r-1]%8===0){out.push('\tsd\t$'+(r-1)+', '+soff[r-1]+'($sp)');si++}else out.push('\tsw\t$'+r+', '+soff[r]+'($sp)')}
    var foff={},fl8=Math.floor((top-4*Lay.nInt)/8)*8;Lay.FR.forEach(function(f,i){foff[f]=fl8-8*(Lay.FR.length-i);fmask|=3<<f});
    Lay.FR.slice().reverse().forEach(function(f){out.push('\ts.d\t$f'+f+', '+foff[f]+'($sp)')});
    if(mask)out.push('\t.mask\t'+hex8(mask)+', '+((leaf?soff[Lay.S[Lay.S.length-1]]:ra)-Fz));
    if(fmask)out.push('\t.fmask\t'+hex8(fmask)+', '+(foff[Lay.FR[Lay.FR.length-1]]-Fz));
    out.push('\t.frame\t$sp, '+Fz+', $31');
    if(O3)out.push('\t.loc\t2 '+F.l0); /* umerge keeps the function's first line */
    hl.forEach(function(l){out.push(l)});
    if(dbg){F.params.forEach(function(p,i){var ps=S(p);if(ps.where==='r'&&ps.reg!=null)out.push('\t.vreg\t$'+ps.reg+', '+(PR[i].off+(p.type.k==='i'&&p.type.sz<4?4-p.type.sz:0))+', '+F.gid)});out.push('\t.bgnb\t'+F.bgnb)}
    /* the body, its labels numbered as they come */
    var num=new Map();
    function ln(l){if(!num.has(l)){num.set(l,labN++);if(l.tab)labN++}return '$'+num.get(l)}
    code.forEach(function(c){if(c.lab)ln(c.lab);if(c.tab){var t=c.tab;if(!num.has(t)){num.set(t,labN++);labN++}}});
    var live=liveOf(F.type.ret);
    code.forEach(function(c){
      if(c.loc!=null){listLoc(out,c.loc);return}
      if(c.lab){out.push(ln(c.lab)+':');return}
      if(c.endb){out.push('\t.endb\t'+F.endb);return}
      if(c.fresh){ /* (the saved register set since the last call: not when a loop's head comes between) */
        var ci=code.indexOf(c),ir=c.iregs;c.fresh.forEach(function(f){var wi=code.indexOf(f.w),loop=false;
          for(var k=wi+1;k<ci&&!loop;k++)if(code[k].lab&&code.some(function(b,bi){return bi>k&&b.op&&b.a&&tgt(b)===code[k].lab}))loop=true;
          if(wi>=0&&!loop)ir|=1<<(31-f.r)});
        out.push('\t.livereg\t'+hex8(ir>>>0)+','+hex8(c.fregs>>>0));return}
      if(c.raw){out.push(c.raw);return}
      if(c.tab){out.push('\t.rdata\t',ln(c.tab)+':');c.ents.forEach(function(l){out.push('\t.word\t'+ln(l))});out.push('\t.text\t');return}
      out.push('\t'+c.op+'\t'+c.a.map(function(x){return typeof x==='string'?x:x.l?ln(x.l):x.tab?ln(x.tab)+'('+x.r+')':''}).join(', '));
    });
    out.push('\t.livereg\t'+live);
    Lay.FR.forEach(function(f){out.push('\tl.d\t$f'+f+', '+foff[f]+'($sp)')});
    for(var ri=0;ri<Lay.S.length;ri++){var r2=Lay.S[ri];if(r2%2===0&&Lay.S[ri+1]===r2+1&&soff[r2]%8===0){out.push('\tld\t$'+r2+', '+soff[r2]+'($sp)');ri++}else out.push('\tlw\t$'+r2+', '+soff[r2]+'($sp)')}
    if(!leaf)out.push('\tlw\t$31, '+ra+'($sp)');
    if(Fz)out.push('\taddu\t$sp, '+Fz);
    out.push('\tj\t$31','\t.end\t'+F.name);
    };
  }
}
/* -O1: ugen's tidying of the branches */
function liveOf(ret){return isF(ret)?'0x0000FF0E,'+(isD(ret)?'0xF0000FFF':'0xA0000FFF'):ret.k==='v'?'0x0000FF0E,0x00000FFF':'0x2000FF0E,0x00000FFF'}
function tidy(code){
  function isB(c){return !!c&&c.op==='b'}
  var INV={beq:'bne',bne:'beq',blt:'bge',bge:'blt',bgt:'ble',ble:'bgt',bltu:'bgeu',bgeu:'bltu',bgtu:'bleu',bleu:'bgtu',bc1t:'bc1f',bc1f:'bc1t'};
  function refsOf(){var m=new Map();code.forEach(function(c){if(isBr(c))m.set(tgt(c),(m.get(tgt(c))||0)+1);if(c.tab)c.ents.forEach(function(l){m.set(l,(m.get(l)||0)+1)})});return m}
  for(var pass=0;pass<10;pass++){
    var changed=false,refs;
    /* a jump to a jump goes straight there */
    code.forEach(function(c){
      if(!isBr(c))return;
      for(var hop=0;hop<5;hop++){
        var l=tgt(c),i=code.findIndex(function(z){return z.lab===l});if(i<0)break;
        var j=i+1;while(j<code.length&&(code[j].lab||code[j].loc!=null))j++;
        if(isB(code[j])&&tgt(code[j])!==l){setTgt(c,tgt(code[j]));changed=true}else break;
      }
    });
    refs=refsOf();
    /* what follows an unconditional jump, up to a label something jumps to, is never reached */
    for(var i=0;i<code.length;i++){
      if(isB(code[i])||code[i].op==='j'){
        var j=i+1;while(j<code.length&&!(code[j].lab&&refs.get(code[j].lab))&&!code[j].tab)j++;
        if(j>i+1){code.splice(i+1,j-i-1);changed=true}
        if(code[i+1]&&code[i+1].tab&&code[i+1].late){var k2=i+2;while(k2<code.length&&!(code[k2].lab&&refs.get(code[k2].lab))&&!code[k2].tab)k2++;if(k2>i+2){code.splice(i+2,k2-i-2);changed=true}} /* nor what follows a table uopt left at the end */
      }
    }
    refs=refsOf();
    /* a branch over a jump is turned round; a jump to the next line goes */
    for(var k=0;k<code.length;k++){
      var c=code[k];
      if(isBr(c)&&!isB(c)){
        var m=k+1;while(m<code.length&&code[m].loc!=null)m++;
        if(isB(code[m])){var n=m+1;while(n<code.length&&(code[n].loc!=null||code[n].lab&&!refs.get(code[n].lab)))n++;
          if(code[n]&&code[n].lab===tgt(c)){c.op=INV[c.op];setTgt(c,tgt(code[m]));code.splice(m,1);changed=true;refs=refsOf();continue}}
      }
      if(isB(c)){var q=k+1;while(q<code.length&&(code[q].loc!=null||code[q].lab&&code[q].lab!==tgt(c)))q++;
        if(code[q]&&code[q].lab===tgt(c)){
          var nl=q;while(nl<code.length&&code[nl].lab)nl++; /* its line goes with it when the line after the label is the same */
          if(k>0&&code[k-1].loc!=null&&code[nl]&&code[nl].loc===code[k-1].loc){code.splice(k-1,2);k-=2}else{code.splice(k,1);k--}
          changed=true;refs=refsOf()}}
    }
    if(!changed)break;
  }
  /* labels nothing jumps to go; labels side by side become one */
  var refs2=refsOf();
  for(var i2=code.length-1;i2>=0;i2--)if(code[i2].lab&&!refs2.get(code[i2].lab))code.splice(i2,1);
  for(var i3=0;i3<code.length-1;i3++){
    if(code[i3].lab&&code[i3+1].lab&&!code[i3].sw&&!code[i3+1].sw){
      var keep=code[i3].lab,gone=code[i3+1].lab;
      code.forEach(function(c){if(isBr(c)&&tgt(c)===gone)setTgt(c,keep);if(c.tab)c.ents=c.ents.map(function(l){return l===gone?keep:l})});
      code.splice(i3+1,1);i3--;
    }
  }
}
P.irixUgen=G;
});
