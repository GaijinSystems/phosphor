'use strict';
const { T, ptr, sizeOf, alignOf, tstr, isInt, isFloat, isPtr, isSU, constEval } = require('./parse.js');

const RESERVED = new Set(('break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static implements interface package private protected public await arguments eval undefined NaN Infinity Math Object Array String Number Boolean Symbol BigInt Date JSON Error Promise Map Set window document P S self globalThis console parseInt parseFloat isNaN isFinite').split(' '));

function rk(t) { // representation kind
  if (t.k === 'int') { if (t.big) return t.uns ? 'ub' : 'b'; if (t.size === 8) return t.uns ? 'ul' : 'l'; return t.uns ? 'u' : 'i'; }
  if (t.k === 'float') return t.size === 4 ? 'f32' : 'f';
  if (t.k === 'ptr') return 'p';
  if (t.k === 'struct' || t.k === 'arr') return 's';
  if (t.k === 'void') return 'v';
  if (t.k === 'fn') return 'p';
  throw new Error('rk ' + t.k);
}
function range(t) { // [min, max] as BigInt for ints (not big)
  const b = BigInt(t.size * 8);
  return t.uns ? [0n, (1n << b) - 1n] : [-(1n << (b - 1n)), (1n << (b - 1n)) - 1n];
}
function fits(f, t) { const a = range(f), b = range(t); return a[0] >= b[0] && a[1] <= b[1]; }
const P = (s) => '(' + s + ')';
function balanced(s) { // s starts with ( and its matching ) is the last char
  let d = 0;
  for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (d === 0 && i < s.length - 1) return false; } }
  return d === 0;
}
const strip = (s) => (s[0] === '(' && balanced(s) ? s.slice(1, -1) : s);
const PP = (s) => (s[0] === '(' && balanced(s) ? s : '(' + s + ')');
const A = (s) => (/^-?[\w$.]+$/.test(s) && s[0] !== '-' ? s : (s[0] === '(' && balanced(s) ? s : P(s)));

function simpleSum(a) { return /^\([\w$]+[+-]\d+\)$/.test(a) ? a.slice(1, -1) : a; }
function load(t, a) {
  a = A(a);
  const b = simpleSum(a);
  switch (rk(t)) {
    case 'i': return t.size === 1 ? `HEAP8[${b}]` : t.size === 2 ? `HEAP16[${b}>>1]` : `HEAP32[${b}>>2]`;
    case 'u': return t.size === 1 ? `HEAPU8[${b}]` : t.size === 2 ? `HEAPU16[${b}>>1]` : `HEAPU32[${b}>>2]`;
    case 'l': return `$ld64(${b})`;
    case 'ul': return `$ld64(${b})`; // unsigned long: carried as its signed 64-bit twin
    case 'b': return `HEAP64[${b}>>3]`;
    case 'ub': return `HEAPU64[${b}>>3]`;
    case 'f32': return `HEAPF32[${b}>>2]`;
    case 'f': return `HEAPF64[${b}>>3]`;
    case 'p': return `HEAP32[${b}>>2]`;
    case 's': return a;
  }
  throw new Error('load ' + tstr(t));
}
function store(t, a, v) { // returns expression whose value is v
  a = simpleSum(A(a));
  switch (rk(t)) {
    case 'i': return t.size === 1 ? `HEAP8[${a}]=${v}` : t.size === 2 ? `HEAP16[${a}>>1]=${v}` : `HEAP32[${a}>>2]=${v}`;
    case 'u': return t.size === 1 ? `HEAPU8[${a}]=${v}` : t.size === 2 ? `HEAPU16[${a}>>1]=${v}` : `HEAPU32[${a}>>2]=${v}`;
    case 'l': case 'ul': return `$st64(${a},${v})`;
    case 'b': return `HEAP64[${a}>>3]=${v}`;
    case 'ub': return `HEAPU64[${a}>>3]=${v}`;
    case 'f32': return `HEAPF32[${a}>>2]=${v}`;
    case 'f': return `HEAPF64[${a}>>3]=${v}`;
    case 'p': return `HEAP32[${a}>>2]=${v}`;
  }
  throw new Error('store ' + tstr(t));
}
function narrow(x, t) { // number -> int type of size<=4
  x = A(x);
  if (t.uns) return t.size === 1 ? `(${x}&255)` : t.size === 2 ? `(${x}&65535)` : `(${x}>>>0)`;
  return t.size === 1 ? `(${x}<<24>>24)` : t.size === 2 ? `(${x}<<16>>16)` : `(${x}|0)`;
}
function conv(x, f, t) {
  const fk = rk(f), tk = rk(t);
  if (tk === 'v') return x;
  if (tk === 's') return x;
  if (fk === 's') return x;
  if (fk === tk && (fk !== 'i' && fk !== 'u' || f.size <= t.size)) return x;
  const fint = fk === 'i' || fk === 'u' || fk === 'l' || fk === 'ul' || fk === 'p';
  switch (tk) {
    case 'i': case 'u':
      if ((fk === 'i' || fk === 'u') && fits(f, t)) return x;
      if (fk === 'p' && t.size === 4) return x;
      if (fk === 'b' || fk === 'ub') return narrow(`Number(BigInt.asIntN(32,${x}))`, t);
      return narrow(x, t);
    case 'l': case 'ul':
      if (fk === 'i' || fk === 'u' || fk === 'p' || fk === 'l' || fk === 'ul') return x;
      if (fk === 'b' || fk === 'ub') return `Number(BigInt.asIntN(64,${x}))`;
      return tk === 'ul' ? `$f2u64(${x})` : `Math.trunc(${x})`;
    case 'b': case 'ub': {
      const fn = tk === 'b' ? 'asIntN' : 'asUintN';
      if (fk === 'b' || fk === 'ub') return `BigInt.${fn}(64,${x})`;
      if (fint) return tk === 'ub' && (fk === 'i' || fk === 'l' || fk === 'ul') ? `BigInt.asUintN(64,BigInt(${x}))` : `BigInt(${x})`;
      return `BigInt.${fn}(64,BigInt(Math.trunc(${x})))`;
    }
    case 'f': if (fk === 'b' || fk === 'ub') return `Number(${x})`; if (fk === 'ul') return `$u2f64(${x})`; return x;
    case 'f32': if (fk === 'b' || fk === 'ub') return `Math.fround(Number(${x}))`; if (fk === 'ul') return `Math.fround($u2f64(${x}))`; return `Math.fround(${x})`;
    case 'p':
      if (fk === 'b' || fk === 'ub') return `Number(BigInt.asUintN(32,${x}))`;
      if (fk === 'l' || fk === 'ul') return `(${x}>>>0)`;
      if (fk === 'i' && x !== '0') return `(${x}>>>0)`;
      return x;
  }
  throw new Error('conv ' + tstr(f) + ' -> ' + tstr(t));
}
function binop(o, a, b, t) {
  a = A(a); b = A(b);
  const k = rk(t);
  switch (k) {
    case 'i': switch (o) {
      case '+': return `(${a}+${b}|0)`; case '-': return `(${a}-${b}|0)`; case '*': return `Math.imul(${a},${b})`;
      case '/': return `(${a}/${b}|0)`; case '%': return `(${a}%${b}|0)`; case '&': return `(${a}&${b})`; case '|': return `(${a}|${b})`;
      case '^': return `(${a}^${b})`; case '<<': return `(${a}<<${b})`; case '>>': return `(${a}>>${b})`;
    } break;
    case 'u': switch (o) {
      case '+': return `(${a}+${b}>>>0)`; case '-': return `(${a}-${b}>>>0)`; case '*': return `(Math.imul(${a},${b})>>>0)`;
      case '/': return `(${a}/${b}>>>0)`; case '%': return `(${a}%${b}>>>0)`; case '&': return `((${a}&${b})>>>0)`; case '|': return `((${a}|${b})>>>0)`;
      case '^': return `((${a}^${b})>>>0)`; case '<<': return `(${a}<<${b}>>>0)`; case '>>': return `(${a}>>>${b})`;
    } break;
    case 'l': case 'ul': {
      const u = k === 'ul';
      switch (o) {
        case '+': return `(${a}+${b})`; case '-': return `(${a}-${b})`; case '*': return `$mul64(${a},${b})`;
        case '/': return u ? `$udiv64(${a},${b})` : `$div64(${a},${b})`; case '%': return u ? `$umod64(${a},${b})` : `$mod64(${a},${b})`;
        case '&': return `$and64(${a},${b})`; case '|': return `$or64(${a},${b})`; case '^': return `$xor64(${a},${b})`;
        case '<<': return `$shl64(${a},${b})`; case '>>': return u ? `$shru64(${a},${b})` : `$shr64(${a},${b})`;
      }
    } break;
    case 'b': case 'ub': {
      const fn = k === 'b' ? 'BigInt.asIntN(64,' : 'BigInt.asUintN(64,';
      switch (o) {
        case '+': case '-': case '*': case '&': case '|': case '^': return `${fn}${a}${o}${b})`;
        case '/': case '%': return `(${a}${o}${b})`;
        case '<<': return `${fn}${a}<<BigInt(${b}))`; case '>>': return `(${a}>>BigInt(${b}))`;
      }
    } break;
    case 'f': return `(${a}${o}${b})`;
    case 'f32': return `Math.fround(${a}${o}${b})`;
  }
  throw new Error('binop ' + o + ' ' + tstr(t));
}
function one(t) { const k = rk(t); return k === 'b' || k === 'ub' ? '1n' : '1'; }

class FnGen {
  constructor(g, fn) {
    this.g = g; this.fn = fn; this.temps = 0; this.frame = 0; this.names = new Map(); this.usedNames = new Set();
    this.lowered = fn.gotos || fn.irregular;
    this.labels = 0;
  }
  temp() { return '$t' + (++this.temps); }
  slot(size, align) { align = Math.max(align || 1, 1); this.frame = Math.ceil(this.frame / align) * align; const o = this.frame; this.frame += size; return o; }
  lname(sym) {
    if (sym.js) return sym.js;
    let n = sym.name, base = n;
    if (RESERVED.has(n) || this.g.globalNames.has(n) || n.startsWith('$') || /^HEAP/.test(n)) base = n + '$';
    n = base; let i = 1;
    while (this.usedNames.has(n)) n = base + '$' + (i++);
    this.usedNames.add(n); sym.js = n;
    return n;
  }
  inMem(sym) { return sym.addr || sym.type.k === 'arr' || (isSU(sym.type) && !sym.param); }
  // ---- expressions ----
  addrOf(e) { // address expression of an lvalue / designator
    switch (e.op) {
      case 'var': {
        const s = e.sym;
        if (s.kind === 'gvar') return this.g.gname(s);
        if (isSU(s.type) && s.param) return this.lname(s);
        if (s.frameOff == null) s.frameOff = this.slot(sizeOf(s.type), alignOf(s.type));
        return s.frameOff ? `($fp+${s.frameOff})` : '$fp';
      }
      case 'deref': return this.rv(e.e);
      case 'func': return String(this.g.fidx(e.sym));
      case 'str': return String(this.g.strAddr(e.id));
      case 'call': return this.rv(e); // struct-returning call
      case 'assign': return this.rv(e);
      case 'cond': return this.rv(e);
      case 'comma': return this.rv(e);
    }
    throw new Error('addrOf ' + e.op);
  }
  isReg(e) { return e.op === 'var' && e.sym.kind === 'lvar' && !this.inMem(e.sym) && !(isSU(e.sym.type)); }
  rv(e) {
    switch (e.op) {
      case 'num': {
        if (rk(e.type) === 'b' || rk(e.type) === 'ub') return BigInt(e.v) + 'n';
        if (rk(e.type) === 'ul' && e.v >= 9223372036854775808) return P(String(Number(BigInt.asIntN(64, BigInt(Math.round(e.v)) ))));
        let v = e.type.k === 'float' && e.type.size === 4 ? Math.fround(e.v) : e.v;
        const s = Object.is(v, -0) ? '-0' : String(v);
        return v < 0 || s[0] === '-' ? P(s) : s;
      }
      case 'str': return String(this.g.strAddr(e.id));
      case 'var': {
        const s = e.sym;
        if (s.kind === 'gvar') return load(s.type, this.g.gname(s));
        if (isSU(s.type) && s.param) return this.lname(s);
        if (this.inMem(s)) return load(s.type, this.addrOf(e));
        return this.lname(s);
      }
      case 'func': return String(this.g.fidx(e.sym));
      case 'addr': return this.addrOf(e.e);
      case 'deref': return load(e.type, this.rv(e.e));
      case 'bf': return this.bfLoad(e, this.rv(e.addr));
      case 'cast': {
        if (e.type.k === 'void') return this.effect(e.e) || 'void 0';
        return conv(this.rv(e.e), e.e.type, e.type);
      }
      case 'padd': {
        const p = this.rv(e.p);
        const iv = constEval(e.i);
        if (typeof iv === 'number') { const d = iv * e.size * (e.o === '-' ? -1 : 1); return d === 0 ? p : d > 0 ? P(`${p}+${d}`) : P(`${p}-${-d}`); }
        const i = this.rv(e.i);
        const m = e.size === 1 ? i : `${A(i)}*${e.size}`;
        return P(`${p}${e.o}${m}`);
      }
      case 'pdiff': return e.size === 1 ? P(`${this.rv(e.a)}-${this.rv(e.b)}`) : P(`(${this.rv(e.a)}-${this.rv(e.b)})/${e.size}|0`);
      case 'bin': return binop(e.o, this.rv(e.a), this.rv(e.b), e.type);
      case 'cmp': return P(`${this.cond(e)}?1:0`);
      case 'log': return P(`${this.cond(e)}?1:0`);
      case 'not': return P(`${this.cond(e)}?1:0`);
      case 'neg': {
        const a = A(this.rv(e.e));
        switch (rk(e.type)) { case 'i': return `(-${a}|0)`; case 'u': return `(-${a}>>>0)`; case 'l': case 'ul': return `(-${a})`;
          case 'b': return `BigInt.asIntN(64,-${a})`; case 'ub': return `BigInt.asUintN(64,-${a})`; default: return `(-${a})`; }
      }
      case 'bnot': {
        const a = A(this.rv(e.e));
        switch (rk(e.type)) { case 'i': return `(~${a})`; case 'u': return `(~${a}>>>0)`; case 'l': case 'ul': return `(-${a}-1)`;
          case 'b': return `BigInt.asIntN(64,~${a})`; case 'ub': return `BigInt.asUintN(64,~${a})`; }
        throw new Error('bnot');
      }
      case 'cond': {
        if (e.type.k === 'void') return P(`${this.cond(e.c)}?${A(this.rv(e.a))}:${A(this.rv(e.b))}`);
        return P(`${this.cond(e.c)}?${A(this.rv(e.a))}:${A(this.rv(e.b))}`);
      }
      case 'comma': { const a = this.effect(e.a); return a ? P(`${a},${this.rv(e.b)}`) : this.rv(e.b); }
      case 'assign': return this.assign(e, true);
      case 'inc': return this.inc(e, true);
      case 'call': return this.call(e);
      case 'vastart': return '$va';
      case 'raw': return e.code;
      case 'vaarg': {
        const t = this.temp();
        if (!this.isReg(e.ap)) throw new Error('va_arg on memory');
        const ap = this.lname(e.ap.sym);
        let ty = e.type;
        return P(`${t}=${ap},${ap}=${t}+8,${load(ty, t)}`);
      }
    }
    throw new Error('rv ' + e.op);
  }
  cond(e) {
    switch (e.op) {
      case 'cmp': {
        const o = e.o === '==' ? '===' : e.o === '!=' ? '!==' : e.o;
        if (!e.ptr && rk(e.ct) === 'ul' && o !== '===' && o !== '!==') return P(`$ucmp(${this.rv(e.a)},${this.rv(e.b)})${o}0`);
        return P(`${A(this.rv(e.a))}${o}${A(this.rv(e.b))}`);
      }
      case 'log': return P(`${this.cond(e.a)}${e.o}${this.cond(e.b)}`);
      case 'not': return P('!' + this.cond(e.e));
    }
    const r = this.rv(e);
    if (rk(e.type) === 'f' || rk(e.type) === 'f32') return P(`${A(r)}!==0`);
    return r;
  }
  effect(e) { // expression evaluated for side effects ('' if none)
    switch (e.op) {
      case 'assign': return this.assign(e, false);
      case 'inc': return this.inc(e, false);
      case 'call': return this.call(e);
      case 'cast': return this.effect(e.e);
      case 'comma': { const a = this.effect(e.a), b = this.effect(e.b); return a && b ? a + ',' + b : a || b; }
      case 'cond': {
        const a = this.effect(e.a) || '0', b = this.effect(e.b) || '0';
        return P(`${this.cond(e.c)}?${A(a)}:${A(b)}`);
      }
      case 'log': {
        const b = this.effect(e.b);
        if (!b) return this.effect(e.a);
        return P(`${this.cond(e.a)}${e.o}${A(b)}`);
      }
      case 'num': case 'str': case 'var': case 'func': return '';
    }
    return this.rv(e);
  }
  simpleAddr(a) { return /^[\w$]+$/.test(a) || /^\([\w$]+[+-]\d+\)$/.test(a); }
  assign(e, used) {
    const l = e.l, lt = l.type;
    if (e.o === '=' && isSU(lt)) {
      return `$memcpy(${this.addrOf(l)},${this.rv(e.r)},${sizeOf(lt)})`;
    }
    if (l.op === 'bf') return this.bfAssign(e, used);
    const reg = this.isReg(l);
    let a = null, pre = '';
    if (!reg) {
      a = l.op === 'deref' ? this.rv(l.e) : this.addrOf(l);
      if (e.o !== '=' && !this.simpleAddr(a)) { const t = this.temp(); pre = `${t}=${a},`; a = t; }
    }
    let v;
    if (e.o === '=') v = this.rv(e.r);
    else {
      const cur = reg ? this.lname(l.sym) : load(lt, a);
      const bo = e.o.slice(0, -1);
      if (e.ptrStep) {
        const r = this.rv(e.r);
        v = P(`${cur}${bo}${e.ptrStep === 1 ? A(r) : A(r) + '*' + e.ptrStep}`);
      } else if (bo === '<<' || bo === '>>') {
        const ct = isInt(lt) && lt.size < 4 ? T.int : lt;
        v = conv(binop(bo, conv(cur, lt, ct), this.rv(e.r), ct), ct, lt);
      } else {
        v = conv(binop(bo, conv(cur, lt, e.ct), this.rv(e.r), e.ct), e.ct, lt);
      }
    }
    if (reg) return P(`${this.lname(l.sym)}=${v}`);
    return P(pre + store(lt, a, v));
  }
  inc(e, used) {
    const l = e.l, lt = l.type;
    const step = (cur) => {
      if (isPtr(lt)) { const d = sizeOf(lt.to) * e.d; return P(`${cur}${d < 0 ? '-' + (-d) : '+' + d}`); }
      const ct = isInt(lt) && lt.size < 4 ? T.int : lt;
      return conv(binop(e.d > 0 ? '+' : '-', conv(cur, lt, ct), one(ct), ct), ct, lt);
    };
    if (l.op === 'bf') {
      return this.bfAssign({ o: e.d > 0 ? '+=' : '-=', l, r: { op: 'num', v: 1, type: T.int }, ct: T.int, type: lt, post: !e.pre && used }, used);
    }
    if (this.isReg(l)) {
      const n = this.lname(l.sym);
      if (e.pre || !used) return P(`${n}=${step(n)}`);
      const t = this.temp();
      return P(`${t}=${n},${n}=${step(t)},${t}`);
    }
    let a = l.op === 'deref' ? this.rv(l.e) : this.addrOf(l), pre = '';
    if (!this.simpleAddr(a)) { const t = this.temp(); pre = `${t}=${a},`; a = t; }
    if (e.pre || !used) return P(pre + store(lt, a, step(load(lt, a))));
    const t = this.temp();
    return P(`${pre}${t}=${load(lt, a)},${store(lt, a, step(t))},${t}`);
  }
  bfLoad(e, a) {
    const f = e.f, w = f.bits, bo = f.bitoff, ut = f.unit;
    const word = ut === 4 ? `HEAP32[${A(a)}>>2]` : ut === 2 ? `HEAP16[${A(a)}>>1]` : ut === 1 ? `HEAP8[${A(a)}]` : null;
    if (!word) throw new Error('bitfield unit ' + ut);
    if (f.type.uns) return P(`${word}>>>${bo}&${w >= 32 ? -1 : (2 ** w - 1)}`) + (w >= 32 ? '>>>0' : '');
    return P(`${word}<<${32 - bo - w}>>${32 - w}`);
  }
  bfAssign(e, used) {
    const l = e.l, f = l.f, w = f.bits, bo = f.bitoff, ut = f.unit;
    let a = this.rv(l.addr), pre = '';
    if (!this.simpleAddr(a)) { const t = this.temp(); pre = `${t}=${a},`; a = t; }
    const arr = ut === 4 ? 'HEAP32' : ut === 2 ? 'HEAP16' : 'HEAP8', sh = ut === 4 ? '>>2' : ut === 2 ? '>>1' : '';
    const word = `${arr}[${A(a)}${sh}]`;
    const mask = w >= 32 ? 0xffffffff : 2 ** w - 1;
    let v;
    const cur = this.bfLoad(l, a);
    if (e.o === '=') v = this.rv(e.r);
    else v = binop(e.o.slice(0, -1), conv(cur, l.type, e.ct || T.int), this.rv(e.r), e.ct || T.int);
    const t = this.temp();
    const old = e.post ? this.temp() : null;
    let s = `${pre}${old ? old + '=' + cur + ',' : ''}${t}=${A(v)}&${mask},${word}=${word}&${~(mask * 2 ** bo) | 0}|${t}<<${bo}`;
    if (used) s += ',' + (old || (f.type.uns ? t : `(${t}<<${32 - w}>>${32 - w})`));
    return P(s);
  }
  call(e) {
    // GCC on x86-64 evaluates the arguments that have side effects last-to-first, before the plain ones
    const all = e.args.concat(e.va || []);
    const impure = all.map((a) => hasSide(a));
    const hoist = all.length > 1 && impure.some(Boolean);
    const val = new Array(all.length);
    let pre = [];
    if (hoist) for (let i = all.length - 1; i >= 0; i--) if (impure[i]) {
      const a = all[i];
      if (isSU(a.type)) { const o = this.slot(sizeOf(a.type), alignOf(a.type)); const t = this.temp(); pre.push(`${t}=$memcpy($fp+${o},${this.rv(a)},${sizeOf(a.type)})`); val[i] = { code: t, copied: true }; }
      else { const t = this.temp(); pre.push(`${t}=${this.rv(a)}`); val[i] = { code: t }; }
    }
    const code = (i) => (val[i] ? val[i].code : null);
    const args = [];
    if (e.sret) { const o = this.slot(sizeOf(e.type), alignOf(e.type)); args.push(`$fp+${o}`); }
    e.args.forEach((a, i) => {
      if (isSU(a.type)) {
        if (val[i] && val[i].copied) { args.push(val[i].code); return; }
        const o = this.slot(sizeOf(a.type), alignOf(a.type)); args.push(`$memcpy($fp+${o},${this.rv(a)},${sizeOf(a.type)})`);
      } else args.push(code(i) || this.rv(a));
    });
    if (e.va) {
      let kinds = '', vs = [];
      e.va.forEach((a, j) => {
        const k = rk(a.type);
        kinds += { i: 'i', u: 'u', l: 'l', ul: 'l', p: 'p', f: 'd', f32: 'd', b: 'b', ub: 'b' }[k] || (() => { throw new Error('va kind ' + k); })();
        vs.push(code(e.args.length + j) || this.rv(a));
      });
      const o = this.slot(Math.max(8, 8 * e.va.length), 8);
      args.push(`$vw($fp+${o},'${kinds}'${vs.map((v) => ',' + v).join('')})`);
    }
    let callee, gen;
    if (e.fsym) { callee = this.g.fname(e.fsym); gen = this.g.isGen(e.fsym); this.g.used.add(e.fsym.base || e.fsym); }
    else {
      callee = `$FT[${this.rv(e.f)}]`; gen = this.g.indirectGen;
      if (hoist && hasSide(e.f)) { const t = this.temp(); pre.unshift(`${t}=${this.rv(e.f)}`); callee = `$FT[${t}]`; }
    }
    let c = `${callee}(${args.join(',')})`;
    if (gen) c = P('yield* ' + c);
    return pre.length ? P(pre.join(',') + ',' + c) : c;
  }
  // ---- initializers ----
  flatInit(type, init, off, out) { // -> out: {off, type, e} | {off, bytes} | {off, copy:e, size} | {off, bf, e}
    const items = init.list ? init.list.slice() : null;
    if (!items) {
      if (type.k === 'arr' && isCharStr(init.e)) { out.push({ off, str: init.e.e.id, n: type.n }); return; }
      if (isSU(type)) { out.push({ off, copy: init.e, size: sizeOf(type) }); return; }
      out.push({ off, type, e: init.e }); return;
    }
    const cur = { items, i: 0 };
    this.initAgg(type, off, cur, out, true);
  }
  initAgg(type, off, cur, out, braced) {
    if (type.k === 'arr') {
      const es = sizeOf(type.of);
      for (let i = 0; (type.n == null || i < type.n) && cur.i < cur.items.length; i++) this.initOne(type.of, off + i * es, cur, out);
    } else if (isSU(type)) {
      const fs = type.union ? [type.fields[0]] : type.fields.filter((f) => f.name != null || f.anon);
      for (const f of fs) { if (cur.i >= cur.items.length) break; this.initOne(f.type, off + f.off, cur, out, f); }
    } else this.initOne(type, off, cur, out);
  }
  initOne(type, off, cur, out, field) {
    const it = cur.items[cur.i];
    if (field && field.bits != null) {
      cur.i++;
      const e = it.list ? firstScalar(it) : it.e;
      out.push({ off, bf: field, e }); return;
    }
    if (type.k === 'arr' || isSU(type)) {
      if (it.list) { cur.i++; this.initAgg(type, off, { items: it.list, i: 0 }, out, true); return; }
      if (type.k === 'arr' && isCharStr(it.e)) { cur.i++; out.push({ off, str: it.e.e.id, n: type.n }); return; }
      if (isSU(type) && it.e && isSU(it.e.type)) { cur.i++; out.push({ off, copy: it.e, size: sizeOf(type) }); return; }
      this.initAgg(type, off, cur, out, false); return;
    }
    cur.i++;
    out.push({ off, type, e: it.list ? firstScalar(it) : it.e });
  }
  // ---- statements ----
  localInit(sym) {
    const t = sym.type, ini = sym.init;
    if (!this.inMem(sym)) {
      const e = ini.list ? firstScalar(ini) : ini.e;
      return `${this.lname(sym)}=${this.rv(this.g.castTo(e, t))};`;
    }
    const base = this.addrOf({ op: 'var', sym });
    const out = []; this.flatInit(t, ini, 0, out);
    let s = '';
    const total = sizeOf(t);
    const whole = !(out.length === 1 && out[0].off === 0 && (out[0].type && sizeOf(out[0].type) === total || out[0].copy));
    if (whole) s += `$memset(${base},0,${total});`;
    for (const x of out) {
      const a = x.off ? `(${base}+${x.off})` : base;
      if (x.str != null) { const len = Math.min(this.g.strs[x.str].length + 1, x.n == null ? 1e9 : x.n); s += `$memcpy(${a},${this.g.strAddr(x.str)},${len});`; }
      else if (x.copy) s += `$memcpy(${a},${this.rv(x.copy)},${x.size});`;
      else if (x.bf) s += this.bfAssign({ o: '=', l: { op: 'bf', addr: { op: 'raw', code: a, type: T.long }, f: x.bf, type: x.bf.type }, r: this.g.castTo(x.e, x.bf.type) }, false) + ';';
      else s += store(x.type, a, this.rv(this.g.castTo(x.e, x.type))) + ';';
    }
    return s;
  }
  stmt(s, ctx) {
    switch (s.s) {
      case 'block': return s.items.map((x) => this.stmt(x, ctx)).join('');
      case 'decl': return '';
      case 'init': return this.localInit(s.sym);
      case 'expr': { const x = this.effect(s.e); return x ? strip(x) + ';' : ''; }
      case 'empty': return '';
      case 'if': return `if${PP(this.cond(s.c))}{${this.stmt(s.a, ctx)}}` + (s.b ? `else{${this.stmt(s.b, ctx)}}` : '');
      case 'while': return `while${PP(this.cond(s.c))}{${this.stmt(s.body, { brk: null, cont: null, up: ctx })}}`;
      case 'do': return `do{${this.stmt(s.body, { brk: null, cont: null, up: ctx })}}while${PP(this.cond(s.c))};`;
      case 'for': {
        const i = s.init ? strip(this.effect(s.init)) : '', c = s.c ? strip(this.cond(s.c)) : '', st = s.step ? strip(this.effect(s.step)) : '';
        return `for(${i};${c};${st}){${this.stmt(s.body, { brk: null, cont: null, up: ctx })}}`;
      }
      case 'switch': {
        let out = `switch(${this.rv(s.c)}){`;
        out += this.stmt(s.body, { brk: null, cont: ctx && ctx.cont !== undefined ? ctx.cont : null, contUp: ctx, sw: s });
        return out + '}';
      }
      case 'case': return `case ${this.caseVal(s.v, ctx)}:` + this.stmt(s.body, ctx);
      case 'default': return 'default:' + this.stmt(s.body, ctx);
      case 'label': return this.stmt(s.body, ctx);
      case 'break': return 'break;';
      case 'continue': return 'continue;';
      case 'return': return this.ret(s);
      case 'goto': throw new Error('goto outside lowered function');
    }
    throw new Error('stmt ' + s.s);
  }
  caseVal(v, ctx) { return typeof v === 'bigint' ? String(v) + 'n' : String(v); }
  ret(s) {
    if (!s.e) return 'return;';
    const rt = this.fn.sym.def.ret;
    if (isSU(rt)) return `return $memcpy($sret,${this.rv(s.e)},${sizeOf(rt)});`;
    if (rt.k === 'void') { const x = this.effect(s.e); return (x ? x + ';' : '') + 'return;'; }
    return `return ${strip(this.rv(s.e))};`;
  }
  // ---- lowered (goto) functions: a dispatch loop over numbered states ----
  lowerFn(body) {
    this.out = [];
    this.labelNo = new Map();
    for (const [name] of this.fn.labels) this.labelNo.set(name, ++this.labels);
    this.lower(body, { brk: null, cont: null });
    return `var $L=0;$m:for(;;)switch($L){case 0:${this.out.join('')}return;}`;
  }
  newL() { return ++this.labels; }
  jump(n) { return `{$L=${n};continue $m}`; }
  place(n) { this.out.push(`case ${n}:`); }
  emit(s) { if (s) this.out.push(s); }
  hasTargets(s) { // does s contain labels, or cases of a lowered switch? (then it must be lowered)
    if (!s || typeof s !== 'object') return false;
    if (s.s === 'label') return true;
    if (s.s === 'switch') return this.hasTargets(s.body) || this.irregularSw(s);
    if (s.s === 'case' || s.s === 'default') return this.hasTargets(s.body);
    for (const k of ['a', 'b', 'body']) if (s[k] && this.hasTargets(s[k])) return true;
    if (s.items) return s.items.some((x) => this.hasTargets(x));
    return false;
  }
  irregularSw(sw) {
    if (sw.body.s !== 'block') return true;
    const direct = new Set();
    for (let it of sw.body.items) while (it && (it.s === 'case' || it.s === 'default' || it.s === 'label')) { direct.add(it); it = it.body; }
    return sw.cases.some((c) => !direct.has(c.stmt));
  }
  // structured emission inside a lowered function: break/continue to lowered targets become jumps
  sstmt(s, ctx) {
    const self = this;
    const g = (x, c) => self.sstmt(x, c);
    switch (s.s) {
      case 'block': return s.items.map((x) => g(x, ctx)).join('');
      case 'if': return `if${PP(this.cond(s.c))}{${g(s.a, ctx)}}` + (s.b ? `else{${g(s.b, ctx)}}` : '');
      case 'while': return `while${PP(this.cond(s.c))}{${g(s.body, { brk: 'js', cont: 'js' })}}`;
      case 'do': return `do{${g(s.body, { brk: 'js', cont: 'js' })}}while${PP(this.cond(s.c))};`;
      case 'for': {
        const i = s.init ? this.effect(s.init) : '', c = s.c ? this.cond(s.c) : '', st = s.step ? this.effect(s.step) : '';
        return `for(${i};${c};${st}){${g(s.body, { brk: 'js', cont: 'js' })}}`;
      }
      case 'switch': return `switch(${this.rv(s.c)}){${g(s.body, { brk: 'js', cont: ctx.cont })}}`;
      case 'case': return `case ${this.caseVal(s.v)}:` + g(s.body, ctx);
      case 'default': return 'default:' + g(s.body, ctx);
      case 'break': return ctx.brk === 'js' ? 'break;' : this.jump(ctx.brk);
      case 'continue': return ctx.cont === 'js' ? 'continue;' : this.jump(ctx.cont);
      case 'goto': return this.jump(this.labelNo.get(s.l));
      case 'label': throw new Error('label in structured part');
    }
    return this.stmt(s, ctx);
  }
  lower(s, ctx) {
    const top = this.curCases && this.curCases[this.curCases.length - 1];
    const own = (s.s === 'case' || s.s === 'default') && top && top.cases.some((x) => x.stmt === s);
    if (!own && !this.hasTargets(s)) { this.emit(this.sstmt(s, ctx)); return; }
    switch (s.s) {
      case 'block': for (const x of s.items) this.lower(x, ctx); return;
      case 'label': this.place(this.labelNo.get(s.l)); this.lower(s.body, ctx); return;
      case 'if': {
        const le = this.newL(), lend = this.newL();
        this.emit(`if(!${this.cond(s.c)})${this.jump(le)}`);
        this.lower(s.a, ctx);
        if (s.b) { this.emit(this.jump(lend)); this.place(le); this.lower(s.b, ctx); this.place(lend); }
        else this.place(le);
        return;
      }
      case 'while': {
        const lt = this.newL(), le = this.newL();
        this.place(lt); this.emit(`if(!${this.cond(s.c)})${this.jump(le)}`);
        this.lower(s.body, { brk: le, cont: lt }); this.emit(this.jump(lt)); this.place(le); return;
      }
      case 'do': {
        const lt = this.newL(), lc = this.newL(), le = this.newL();
        this.place(lt); this.lower(s.body, { brk: le, cont: lc }); this.place(lc);
        this.emit(`if${P(this.cond(s.c))}${this.jump(lt)}`); this.place(le); return;
      }
      case 'for': {
        const lt = this.newL(), lc = this.newL(), le = this.newL();
        if (s.init) this.emit(this.effect(s.init) + ';');
        this.place(lt); if (s.c) this.emit(`if(!${this.cond(s.c)})${this.jump(le)}`);
        this.lower(s.body, { brk: le, cont: lc }); this.place(lc);
        if (s.step) this.emit(this.effect(s.step) + ';');
        this.emit(this.jump(lt)); this.place(le); return;
      }
      case 'switch': {
        const v = '$sw' + s.id, le = this.newL();
        this.fn.swvars = this.fn.swvars || new Set(); this.fn.swvars.add(v);
        this.emit(`${v}=${this.rv(s.c)};`);
        let def = le;
        for (const c of s.cases) { c.L = this.newL(); if (c.def) def = c.L; else this.emit(`if(${v}===${this.caseVal(c.v)})${this.jump(c.L)}`); }
        this.emit(this.jump(def));
        this.curCases = this.curCases || [];
        this.curCases.push(s);
        this.lower(s.body, { brk: le, cont: ctx.cont });
        this.curCases.pop();
        this.place(le); return;
      }
      case 'case': case 'default': {
        const sw = this.curCases[this.curCases.length - 1];
        const c = sw.cases.find((x) => x.stmt === s);
        this.place(c.L); this.lower(s.body, ctx); return;
      }
    }
    throw new Error('lower ' + s.s);
  }
  gen() {
    const fn = this.fn, def = fn.sym.def;
    // names: params first
    for (const p of fn.params) this.lname(p);
    let body;
    const top = { brk: null, cont: null };
    if (this.lowered) body = this.lowerFn(fn.body);
    else body = this.stmt(fn.body, top);
    let pro = '';
    // params: narrow (K&R promotion), copy address-taken ones into the frame
    fn.params.forEach((p, i) => {
      const n = this.lname(p);
      if (isSU(p.type)) return;
      if (isInt(p.type) && p.type.size < 4) pro += `${n}=${narrow(n, p.type)};`;
      else if (isFloat(p.type) && p.type.size === 4) pro += `${n}=Math.fround(${n});`;
      if (this.inMem(p)) {
        const a = this.addrOf({ op: 'var', sym: p });
        pro += store(p.type, a, n) + ';';
      }
    });
    const vars = [];
    for (const l of fn.locals) if (!l.param && !this.inMem(l) && l.js) vars.push(l.js + '=' + (rk(l.type) === 'b' || rk(l.type) === 'ub' ? '0n' : '0'));
    for (let i = 1; i <= this.temps; i++) vars.push('$t' + i);
    if (fn.swvars) for (const v of fn.swvars) vars.push(v);
    const params = fn.params.map((p) => this.lname(p));
    if (isSU(def.ret)) params.unshift('$sret');
    if (def.va) params.push('$va');
    const gen = this.g.isGen(fn.sym);
    let s = `function${gen ? '*' : ''} ${this.g.fname(fn.sym)}(${params.join(',')}){`;
    if (vars.length) s += 'var ' + vars.join(',') + ';';
    if (this.frame) {
      const fsz = Math.ceil(this.frame / 8) * 8;
      s += `var $fp=$SP;if(($SP=$fp+${fsz})>$SPMAX)$stkovf();try{${pro}${body}}finally{$SP=$fp}`;
    } else s += pro + body;
    return s + '}\n';
  }
}
function hasSide(e) {
  if (!e || typeof e !== 'object') return false;
  if (e.op === 'call' || e.op === 'assign' || e.op === 'inc' || e.op === 'vaarg') return true;
  for (const k of ['e', 'a', 'b', 'c', 'p', 'i', 'l', 'r', 'addr', 'f']) if (e[k] && e[k].op && hasSide(e[k])) return true;
  return false;
}
function isCharStr(e) { return e && e.op === 'addr' && e.e.op === 'str'; }
function firstScalar(it) { while (it.list) it = it.list[0]; return it.e; }

module.exports = { FnGen, rk, load, store, conv, RESERVED, isCharStr, firstScalar };
