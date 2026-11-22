'use strict';
// C (preprocessed, C89 with a little C99) -> typed AST. LP64 layout: char 1, short 2, int 4,
// long 8, long long 8, pointers 8 (the translation only ever uses the low 32 bits), double 8.

// ---------- types ----------
function I(size, uns, big) { return { k: 'int', size: size, uns: !!uns, big: !!big }; }
const T = {
  void: { k: 'void' }, schar: I(1, false), uchar: I(1, true), short: I(2, false), ushort: I(2, true),
  int: I(4, false), uint: I(4, true), long: I(8, false), ulong: I(8, true), llong: I(8, false, true),
  ullong: I(8, true, true), float: { k: 'float', size: 4 }, double: { k: 'float', size: 8 },
};
T.char = T.schar;
function ptr(t) { return { k: 'ptr', to: t }; }
function arr(t, n) { return { k: 'arr', of: t, n: n }; }
function isInt(t) { return t.k === 'int'; }
function isFloat(t) { return t.k === 'float'; }
function isArith(t) { return t.k === 'int' || t.k === 'float'; }
function isPtr(t) { return t.k === 'ptr'; }
function isScalar(t) { return isArith(t) || isPtr(t); }
function isSU(t) { return t.k === 'struct'; }
function sizeOf(t) {
  switch (t.k) {
    case 'int': case 'float': return t.size;
    case 'ptr': return 8;
    case 'arr': if (t.n == null) return 0; return t.n * sizeOf(t.of);
    case 'struct': if (!t.complete) throw new Error('sizeof incomplete struct ' + t.tag); return t.size;
    case 'void': return 1;
    case 'fn': return 1;
  }
  throw new Error('sizeof ' + t.k);
}
function alignOf(t) {
  switch (t.k) {
    case 'int': case 'float': return t.size;
    case 'ptr': return 8;
    case 'arr': return alignOf(t.of);
    case 'struct': return t.align;
  }
  return 1;
}
function tstr(t) {
  switch (t.k) {
    case 'int': return (t.uns ? 'u' : 's') + t.size * 8 + (t.big ? 'b' : '');
    case 'float': return 'f' + t.size * 8;
    case 'ptr': return 'p(' + tstr(t.to) + ')';
    case 'arr': return 'a' + t.n + '(' + tstr(t.of) + ')';
    case 'struct': return (t.union ? 'union ' : 'struct ') + t.tag;
    case 'fn': return 'fn(' + (t.params ? t.params.map(tstr).join(',') : '?') + (t.va ? ',...' : '') + ')' + tstr(t.ret);
  }
  return t.k;
}
function layout(st) { // GCC/SysV x86-64 layout, including unsigned bitfields
  let align = 1, bit = 0, end = 0; // bit: next free bit; end: union size in bytes
  for (const f of st.fields) {
    const a = alignOf(f.type), s = sizeOf(f.type);
    if (f.bits != null) {
      let pos = st.union ? 0 : bit;
      if (f.bits === 0) { bit = Math.ceil(pos / (a * 8)) * a * 8; continue; }
      const unit = Math.floor(pos / (a * 8)) * a * 8;
      if (pos + f.bits > unit + a * 8) pos = unit + a * 8;
      f.off = Math.floor(pos / (a * 8)) * a; f.bitoff = pos - f.off * 8; f.unit = a;
      if (st.union) end = Math.max(end, Math.ceil((pos + f.bits) / 8)); else bit = pos + f.bits;
      if (a > align) align = a;
      continue;
    }
    if (st.union) { f.off = 0; end = Math.max(end, s); }
    else { const off = Math.ceil(Math.ceil(bit / 8) / a) * a; f.off = off; bit = (off + s) * 8; }
    if (a > align) align = a;
  }
  const size = st.union ? end : Math.ceil(bit / 8);
  st.align = align; st.size = Math.ceil(size / align) * align; st.complete = true;
}

// ---------- lexer ----------
const PUNCT = ['...', '<<=', '>>=', '->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '*=', '/=', '%=', '+=', '-=',
  '&=', '^=', '|=', '##', '[', ']', '(', ')', '{', '}', '.', '&', '*', '+', '-', '~', '!', '/', '%', '<', '>', '^', '|', '?', ':', ';', '=', ',', '#'];
function unesc(s, i) { // returns [code, nexti]
  const c = s[i];
  if (c !== '\\') return [s.charCodeAt(i), i + 1];
  const d = s[i + 1];
  const m = { n: 10, t: 9, r: 13, b: 8, f: 12, v: 11, a: 7, '\\': 92, "'": 39, '"': 34, '?': 63, e: 27 };
  if (d in m) return [m[d], i + 2];
  if (d === 'x') { let j = i + 2, v = 0; while (/[0-9a-fA-F]/.test(s[j])) v = v * 16 + parseInt(s[j++], 16); return [v & 255, j]; }
  if (/[0-7]/.test(d)) { let j = i + 1, v = 0, n = 0; while (n < 3 && /[0-7]/.test(s[j])) { v = v * 8 + (+s[j++]); n++; } return [v & 255, j]; }
  return [s.charCodeAt(i + 1), i + 2];
}
function lex(src) {
  const toks = []; let i = 0, line = 1, file = '';
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
    if (c === '#' && (i === 0 || src[i - 1] === '\n')) { // line marker
      const e = src.indexOf('\n', i); const l = src.slice(i, e < 0 ? n : e);
      const m = /^#\s*(\d+)\s+"([^"]*)"/.exec(l);
      if (m) { line = +m[1] - 1; file = m[2]; }
      i = e < 0 ? n : e; continue;
    }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); for (let k = i; k < e; k++) if (src[k] === '\n') line++; i = e + 2; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (/[A-Za-z_]/.test(c)) { let j = i + 1; while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++; toks.push({ t: 'id', v: src.slice(i, j), line, file }); i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1]))) {
      let j = i; while (j < n && /[0-9A-Za-z_.]/.test(src[j]) || ((src[j] === '+' || src[j] === '-') && /[eE]/.test(src[j - 1]) && !/^0[xX]/.test(src.slice(i, j)))) j++;
      toks.push({ t: 'num', v: src.slice(i, j), line, file }); i = j; continue;
    }
    if (c === '"') {
      let j = i + 1, bytes = [];
      while (src[j] !== '"') { const r = unesc(src, j); bytes.push(r[0]); j = r[1]; }
      const prev = toks[toks.length - 1];
      if (prev && prev.t === 'str') prev.v = prev.v.concat(bytes); else toks.push({ t: 'str', v: bytes, line, file });
      i = j + 1; continue;
    }
    if (c === "'") {
      let j = i + 1; const r = unesc(src, j); j = r[1];
      if (src[j] !== "'") throw new Error('char literal at ' + file + ':' + line);
      toks.push({ t: 'num', v: String((r[0] << 24) >> 24), chr: true, line, file }); i = j + 1; continue;
    }
    let p = null;
    for (const q of PUNCT) if (src.startsWith(q, i)) { p = q; break; }
    if (!p) throw new Error('bad char ' + JSON.stringify(c) + ' at ' + file + ':' + line);
    toks.push({ t: 'p', v: p, line, file }); i += p.length;
  }
  toks.push({ t: 'eof', v: '', line, file });
  return toks;
}

// ---------- parser ----------
const KW_TYPE = new Set(['void', 'char', 'short', 'int', 'long', 'float', 'double', 'signed', 'unsigned', 'struct', 'union', 'enum',
  'const', 'volatile', 'typedef', 'extern', 'static', 'auto', 'register', 'inline', '__inline', '__inline__', '_Bool']);

class Parser {
  constructor(prog, tuName) {
    this.prog = prog; this.tu = tuName;
    this.scope = { parent: null, vars: new Map(), tags: new Map() };
    this.fileScope = this.scope;
    this.fn = null;
  }
  err(m) { const t = this.tk[this.p]; throw new Error(m + ' at ' + t.file + ':' + t.line + ' near ' + JSON.stringify(t.v)); }
  peek(o) { return this.tk[this.p + (o || 0)]; }
  next() { return this.tk[this.p++]; }
  is(v) { const t = this.tk[this.p]; return (t.t === 'p' || t.t === 'id') && t.v === v; }
  accept(v) { if (this.is(v)) { this.p++; return true; } return false; }
  expect(v) { if (!this.accept(v)) this.err('expected ' + v); }
  lookup(name) { for (let s = this.scope; s; s = s.parent) { const v = s.vars.get(name); if (v) return v; } return null; }
  lookupTag(name) { for (let s = this.scope; s; s = s.parent) { const v = s.tags.get(name); if (v) return v; } return null; }
  isTypeStart(t) {
    t = t || this.peek();
    if (t.t !== 'id') return false;
    if (KW_TYPE.has(t.v)) return true;
    const s = this.lookup(t.v); return !!(s && s.kind === 'typedef');
  }
  push() { this.scope = { parent: this.scope, vars: new Map(), tags: new Map() }; }
  pop() { this.scope = this.scope.parent; }

  parseTU(src) {
    this.tk = lex(src); this.p = 0;
    while (this.peek().t !== 'eof') this.extDecl();
  }
  // declaration specifiers: returns {type, storage}
  specs() {
    let storage = null, base = null, sign = null, size = null, nlong = 0, seen = false;
    for (;;) {
      const t = this.peek();
      if (t.t !== 'id') break;
      const v = t.v;
      if (v === 'typedef' || v === 'extern' || v === 'static' || v === 'auto' || v === 'register') { storage = v === 'register' || v === 'auto' ? storage : v; this.p++; seen = true; continue; }
      if (v === 'const' || v === 'volatile' || v === 'inline' || v === '__inline' || v === '__inline__') { this.p++; seen = true; continue; }
      if (v === 'signed' || v === 'unsigned') { sign = v; this.p++; seen = true; continue; }
      if (v === 'short') { size = 'short'; this.p++; seen = true; continue; }
      if (v === 'long') { nlong++; this.p++; seen = true; continue; }
      if (v === 'void' || v === 'char' || v === 'int' || v === 'float' || v === 'double' || v === '_Bool') { base = v; this.p++; seen = true; continue; }
      if (v === 'struct' || v === 'union') { this.p++; base = this.structSpec(v === 'union'); seen = true; continue; }
      if (v === 'enum') { this.p++; this.enumSpec(); base = 'int'; seen = true; continue; }
      if (!base && !sign && !size && !nlong) { const s = this.lookup(v); if (s && s.kind === 'typedef') { base = s.type; this.p++; seen = true; continue; } }
      break;
    }
    if (!seen) return null;
    let type;
    if (typeof base === 'object' && base) type = base;
    else if (base === 'void') type = T.void;
    else if (base === 'float') type = T.float;
    else if (base === 'double') type = T.double;
    else if (base === 'char') type = sign === 'unsigned' ? T.uchar : T.schar;
    else if (base === '_Bool') type = T.uchar;
    else if (size === 'short') type = sign === 'unsigned' ? T.ushort : T.short;
    else if (nlong >= 2) type = sign === 'unsigned' ? T.ullong : T.llong;
    else if (nlong === 1) type = sign === 'unsigned' ? T.ulong : T.long;
    else type = sign === 'unsigned' ? T.uint : T.int;
    return { type, storage };
  }
  structSpec(union) {
    let tag = null;
    if (this.peek().t === 'id') tag = this.next().v;
    let st;
    if (this.is('{')) {
      if (tag) { st = this.scope.tags.get(tag); if (!st || st.complete) { st = { k: 'struct', union, tag, fields: [], complete: false }; this.scope.tags.set(tag, st); } }
      else st = { k: 'struct', union, tag: '<anon' + (this.prog.anon++) + '>', fields: [], complete: false };
      this.next();
      while (!this.accept('}')) {
        const sp = this.specs(); if (!sp) this.err('field type');
        if (this.accept(';')) { // anonymous struct/union member
          if (isSU(sp.type)) st.fields.push({ name: null, type: sp.type });
          continue;
        }
        do {
          let d = { name: null, type: sp.type };
          if (!this.is(':')) d = this.declarator(sp.type);
          let bits = null;
          if (this.accept(':')) bits = Number(this.constExpr());
          st.fields.push({ name: d.name, type: d.type, bits });
        } while (this.accept(','));
        this.expect(';');
      }
      // flatten anonymous members
      const fl = [];
      for (const f of st.fields) fl.push(f);
      st.fields = fl;
      layout(st);
      for (const f of st.fields) if (!f.name && isSU(f.type)) f.anon = true;
      return st;
    }
    st = this.lookupTag(tag);
    if (!st) { st = { k: 'struct', union, tag, fields: [], complete: false }; this.fileScope.tags.set(tag, st); if (this.scope !== this.fileScope) { this.scope.tags.set(tag, st); } }
    return st;
  }
  enumSpec() {
    if (this.peek().t === 'id') this.next();
    if (!this.accept('{')) return;
    let v = 0;
    while (!this.accept('}')) {
      const name = this.next().v;
      if (this.accept('=')) v = Number(this.constExpr());
      this.scope.vars.set(name, { kind: 'econst', value: v, type: T.int });
      v++;
      if (!this.accept(',')) { this.expect('}'); break; }
    }
  }
  // declarator: returns {name, type, params(names for fn)}
  declarator(base, abstract) {
    // collect pointer prefix
    let nptr = 0;
    while (this.accept('*')) { nptr++; while (this.is('const') || this.is('volatile')) this.p++; }
    let inner = null, name = null, pnames = null;
    if (this.is('(') && !abstract && this.peek(1).t === 'id' && !this.isTypeStart(this.peek(1)) || this.is('(') && (this.peek(1).v === '*' || this.peek(1).v === '(' || (abstract && this.peek(1).v === '['))) {
      this.next(); inner = this.declarator(null, abstract); this.expect(')');
    } else if (this.peek().t === 'id' && !abstract) { name = this.next().v; }
    else if (this.peek().t === 'id' && abstract && !this.isTypeStart()) { name = this.next().v; }
    // suffixes
    const suf = [];
    for (;;) {
      if (this.accept('[')) {
        let n = null; if (!this.is(']')) n = Number(this.constExpr()); this.expect(']'); suf.push({ k: 'arr', n });
      } else if (this.is('(')) {
        this.next(); const f = this.paramList(); suf.push(f);
      } else break;
    }
    // build type: base -> pointers -> suffixes (applied right to left) -> inner
    const build = (t) => {
      for (let i = 0; i < nptr; i++) t = ptr(t);
      for (let i = suf.length - 1; i >= 0; i--) {
        const s = suf[i];
        if (s.k === 'arr') t = arr(t, s.n);
        else t = { k: 'fn', ret: t, params: s.params, va: s.va, pnames: s.names };
      }
      return t;
    };
    if (inner) {
      const r = { name: inner.name, build: (t) => inner.build(build(t)), fnsuf: inner.fnsuf || (suf.length && suf[0].k === 'fn' && !inner.hasSuf ? null : null) };
      r.hasSuf = true;
      r.type = base ? r.build(base) : null;
      r.pnames = inner.pnames;
      return r;
    }
    const r = { name, build, type: base ? build(base) : null };
    if (suf.length && suf[0].k === 'fn') r.pnames = suf[0].names;
    return r;
  }
  paramList() { // after '('
    const res = { k: 'fn', params: [], names: [], va: false };
    if (this.accept(')')) { res.params = null; return res; }
    if (this.is('void') && this.peek(1).v === ')') { this.p += 2; return res; }
    if (!this.isTypeStart()) { // K&R identifier list
      res.params = null; res.knr = true;
      do { res.names.push(this.next().v); } while (this.accept(','));
      this.expect(')'); return res;
    }
    do {
      if (this.accept('...')) { res.va = true; break; }
      const sp = this.specs();
      const d = this.declarator(sp.type, true);
      let t = d.type;
      if (t.k === 'arr') t = ptr(t.of); else if (t.k === 'fn') t = ptr(t);
      res.params.push(t); res.names.push(d.name);
    } while (this.accept(','));
    this.expect(')');
    return res;
  }
  typeName() { const sp = this.specs(); if (!sp) this.err('type name'); const d = this.declarator(sp.type, true); return d.type; }

  extDecl() {
    if (this.accept(';')) return;
    const sp = this.specs() || { type: T.int, storage: null };
    if (this.accept(';')) return; // struct/enum declaration only
    for (;;) {
      const d = this.declarator(sp.type);
      if (d.type.k === 'fn' && (this.is('{') || (d.pnames && d.type.params === null && d.pnames.length && this.isTypeStart()))) {
        this.funcDef(d, sp); return;
      }
      this.declare(d, sp, true);
      if (this.accept(',')) continue;
      this.expect(';'); return;
    }
  }
  declare(d, sp, fileLevel) {
    const prog = this.prog;
    if (sp.storage === 'typedef') { this.scope.vars.set(d.name, { kind: 'typedef', type: d.type }); return null; }
    if (d.type.k === 'fn') {
      const sym = this.funcSym(d.name, d.type, sp.storage === 'static');
      this.scope.vars.set(d.name, sym);
      return sym;
    }
    if (fileLevel || sp.storage === 'extern') {
      const isStatic = sp.storage === 'static';
      let sym = this.fileScope.vars.get(d.name);
      if (!sym || sym.kind !== 'gvar') {
        const base = isStatic ? prog.newGlobal(d.name, d.type, true, this.tu) : prog.global(d.name, d.type);
        sym = { kind: 'gvar', name: d.name, type: d.type, base };
      }
      const base = sym.base;
      if (sym.type.k === 'arr' && sym.type.n == null && d.type.k === 'arr' && d.type.n != null) sym.type = d.type;
      if (sp.storage !== 'extern' || this.is('=')) { base.defined = true; base.type = sym.type; }
      this.scope.vars.set(d.name, sym);
      if (fileLevel) this.fileScope.vars.set(d.name, sym);
      if (this.accept('=')) { base.init = this.initializer(); base.defined = true; fixArrayLen(base); sym.type = base.type; }
      else if (base.type.k === 'arr' && base.type.n == null && sym.type.n != null) base.type = sym.type;
      return sym;
    }
    if (sp.storage === 'static') { // static local -> global
      const sym = prog.newGlobal(this.fn.name + '$' + d.name, d.type, true, this.tu);
      sym.defined = true;
      this.scope.vars.set(d.name, sym);
      if (this.accept('=')) { sym.init = this.initializer(); fixArrayLen(sym); }
      return sym;
    }
    const sym = { kind: 'lvar', name: d.name, type: d.type, fn: this.fn };
    this.fn.locals.push(sym);
    this.scope.vars.set(d.name, sym);
    if (this.accept('=')) { sym.init = this.initializer(); fixArrayLen(sym); return { local: sym }; }
    return { local: sym };
  }
  funcSym(name, type, isStatic) {
    let sym = this.fileScope.vars.get(name);
    if (sym && sym.kind === 'func') { if (type.params && !sym.type.params) sym.type = type; return sym; }
    const base = isStatic ? this.prog.newFunc(name, type, true, this.tu) : this.prog.func(name, type);
    sym = { kind: 'func', name, type, base }; // this file's view: its own types
    this.fileScope.vars.set(name, sym);
    return sym;
  }
  funcDef(d, sp) {
    let type = d.type;
    const names = d.pnames || [];
    const pdecl = new Map();
    if (type.params === null && names.length) { // K&R
      while (!this.is('{')) {
        const s2 = this.specs();
        do { const dd = this.declarator(s2.type); pdecl.set(dd.name, dd.type); } while (this.accept(','));
        this.expect(';');
      }
    }
    const fview = this.funcSym(d.name, type, sp.storage === 'static');
    const fsym = fview.base;
    if (fsym.body) this.err('redefinition of ' + d.name);
    const ptypes = names.map((n, i) => {
      let t = type.params ? type.params[i] : (pdecl.get(n) || T.int);
      if (t.k === 'arr') t = ptr(t.of); else if (t.k === 'fn') t = ptr(t);
      return t;
    });
    // the definition's own types; calls convert to the prototype if there is one
    fsym.def = { ret: type.ret, ptypes, va: type.va, knr: type.params === null };
    if (!fview.type.params) fview.type = { k: 'fn', ret: type.ret, params: type.params === null ? null : ptypes, va: type.va };
    const fn = { name: fsym.jsname || d.name, sym: fsym, locals: [], params: [], labels: new Map(), gotos: false, irregular: false, calls: new Set(), indirect: false, va: type.va, nsw: 0 };
    this.fn = fn;
    this.push();
    names.forEach((n, i) => {
      const s = { kind: 'lvar', name: n, type: ptypes[i], fn, param: true, declType: ptypes[i] };
      // K&R: promoted argument narrowed at entry
      fn.params.push(s); fn.locals.push(s); this.scope.vars.set(n, s);
    });
    fn.body = this.compound(true);
    this.pop();
    fsym.body = fn;
    this.prog.funcs.push(fn);
    this.fn = null;
  }

  // ---------- statements ----------
  compound(noScope) {
    this.expect('{');
    if (!noScope) this.push();
    const items = [];
    while (!this.accept('}')) {
      if (this.isTypeStart() && !(this.peek(1).v === ':' && this.peek().t === 'id' && !KW_TYPE.has(this.peek().v))) items.push(...this.localDecl());
      else items.push(this.stmt());
    }
    if (!noScope) this.pop();
    return { s: 'block', items };
  }
  localDecl() {
    const sp = this.specs();
    const out = [];
    if (this.accept(';')) return out;
    do {
      const d = this.declarator(sp.type);
      const r = this.declare(d, sp, false);
      if (r && r.local && r.local.init) out.push({ s: 'init', sym: r.local });
      else if (r && r.local) out.push({ s: 'decl', sym: r.local });
    } while (this.accept(','));
    this.expect(';');
    return out;
  }
  stmt() {
    const t = this.peek();
    if (t.t === 'id') {
      switch (t.v) {
        case 'if': { this.next(); this.expect('('); const c = this.expr(); this.expect(')'); const a = this.stmt(); let b = null; if (this.accept('else')) b = this.stmt(); return { s: 'if', c, a, b }; }
        case 'while': { this.next(); this.expect('('); const c = this.expr(); this.expect(')'); return { s: 'while', c, body: this.stmt() }; }
        case 'do': { this.next(); const body = this.stmt(); this.expect('while'); this.expect('('); const c = this.expr(); this.expect(')'); this.expect(';'); return { s: 'do', c, body }; }
        case 'for': {
          this.next(); this.expect('('); this.push();
          let init = null; const pre = [];
          if (this.isTypeStart()) pre.push(...this.localDecl()); else { if (!this.is(';')) init = this.expr(); this.expect(';'); }
          const c = this.is(';') ? null : this.expr(); this.expect(';');
          const step = this.is(')') ? null : this.expr(); this.expect(')');
          const body = this.stmt(); this.pop();
          const f = { s: 'for', init, c, step, body };
          return pre.length ? { s: 'block', items: pre.concat([f]) } : f;
        }
        case 'switch': {
          this.next(); this.expect('('); let c = this.expr(); this.expect(')');
          c = this.promote(this.rvalue(c));
          const sw = { s: 'switch', c, cases: [], hasDefault: false, id: this.fn.nsw++ };
          const outer = this.curSwitch; this.curSwitch = sw;
          sw.body = this.stmt();
          this.curSwitch = outer;
          // regular: every case label is a direct item of the body block
          if (sw.body.s !== 'block' || sw.cases.some((cs) => !sw.body.items.includes(cs.stmt))) this.fn.irregular = true;
          return sw;
        }
        case 'case': {
          this.next(); const v = this.constExpr(); this.expect(':');
          const st = { s: 'case', v: v, body: null };
          if (!this.curSwitch) this.err('case outside switch');
          this.curSwitch.cases.push({ v, stmt: st });
          st.body = this.is('}') ? { s: 'empty' } : this.stmt(); return st;
        }
        case 'default': {
          if (this.peek(1).v !== ':') break;
          this.next(); this.expect(':');
          const st = { s: 'default', body: null };
          this.curSwitch.hasDefault = true; this.curSwitch.cases.push({ def: true, stmt: st });
          st.body = this.is('}') ? { s: 'empty' } : this.stmt(); return st;
        }
        case 'break': this.next(); this.expect(';'); return { s: 'break' };
        case 'continue': this.next(); this.expect(';'); return { s: 'continue' };
        case 'return': {
          this.next(); let e = null;
          if (!this.is(';')) { e = this.expr(); const rt = this.fn.sym.def.ret; if (rt.k !== 'void') e = this.convert(this.rvalue(e), rt); }
          this.expect(';'); return { s: 'return', e };
        }
        case 'goto': { this.next(); const l = this.next().v; this.expect(';'); this.fn.gotos = true; return { s: 'goto', l }; }
      }
      if (this.peek(1).v === ':' && !KW_TYPE.has(t.v)) {
        this.next(); this.next();
        const st = { s: 'label', l: t.v, body: null };
        this.fn.labels.set(t.v, st);
        st.body = this.is('}') ? { s: 'empty' } : this.stmt(); return st;
      }
    }
    if (this.is('{')) return this.compound();
    if (this.accept(';')) return { s: 'empty' };
    const e = this.expr(); this.expect(';');
    return { s: 'expr', e };
  }

  // ---------- expressions ----------
  constExpr() { const e = this.condExpr(); const v = constEval(this.rvalue(e)); if (v == null || typeof v === 'object') this.err('not a constant'); return typeof v === 'bigint' ? Number(v) : v; }
  expr() {
    let e = this.assign();
    while (this.accept(',')) { const b = this.assign(); const r = this.rvalue(b); e = { op: 'comma', a: e, b: r, type: r.type }; }
    return e;
  }
  assign() {
    const l = this.condExpr();
    const t = this.peek();
    if (t.t === 'p' && ['=', '+=', '-=', '*=', '/=', '%=', '<<=', '>>=', '&=', '^=', '|='].includes(t.v)) {
      this.next(); const r = this.assign(); return this.mkAssign(t.v, l, r);
    }
    return l;
  }
  mkAssign(o, l, r) {
    this.lvalue(l);
    const lt = l.type;
    r = this.rvalue(r);
    if (o === '=') {
      if (isSU(lt)) return { op: 'assign', o: '=', l, r, type: lt };
      return { op: 'assign', o: '=', l, r: this.convert(r, lt), type: lt };
    }
    const bo = o.slice(0, -1);
    if (isPtr(lt)) { // p += n
      return { op: 'assign', o, l, r: this.convert(r, T.long), type: lt, ptrStep: sizeOf(lt.to) };
    }
    // compute type of (l op r)
    let ct;
    if (bo === '<<' || bo === '>>') ct = this.promoteT(lt);
    else ct = this.arithT(lt, r.type);
    return { op: 'assign', o, l, r: this.convert(r, bo === '<<' || bo === '>>' ? T.int : ct), type: lt, ct };
  }
  condExpr() {
    const c = this.binary(0);
    if (this.accept('?')) {
      const a = this.rvalue(this.expr()); this.expect(':'); const b = this.rvalue(this.condExpr());
      let t;
      if (isArith(a.type) && isArith(b.type)) t = this.arithT(a.type, b.type);
      else if (isPtr(a.type) && isPtr(b.type)) t = a.type.to.k === 'void' ? b.type : a.type;
      else if (isPtr(a.type)) t = a.type; else if (isPtr(b.type)) t = b.type;
      else t = a.type;
      return { op: 'cond', c: this.rvalue(c), a: t.k === 'void' || isSU(t) ? a : this.convert(a, t), b: t.k === 'void' || isSU(t) ? b : this.convert(b, t), type: t };
    }
    return c;
  }
  binary(minPrec) {
    const PREC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
    let l = this.cast();
    for (;;) {
      const t = this.peek();
      const p = t.t === 'p' ? PREC[t.v] : undefined;
      if (p === undefined || p <= minPrec) return l;
      this.next();
      const r = this.binary(p);
      l = this.mkBin(t.v, l, r);
    }
  }
  mkBin(o, l, r) {
    l = this.rvalue(l); r = this.rvalue(r);
    if (o === '&&' || o === '||') return { op: 'log', o, a: l, b: r, type: T.int };
    if (o === '==' || o === '!=' || o === '<' || o === '>' || o === '<=' || o === '>=') {
      if (isArith(l.type) && isArith(r.type)) { const ct = this.arithT(l.type, r.type); return { op: 'cmp', o, a: this.convert(l, ct), b: this.convert(r, ct), ct, type: T.int }; }
      // pointers (or pointer vs 0)
      return { op: 'cmp', o, a: this.toPtrish(l), b: this.toPtrish(r), ct: T.ulong, ptr: true, type: T.int };
    }
    if (o === '+' || o === '-') {
      if (isPtr(l.type) && isInt(r.type)) return { op: 'padd', o, p: l, i: this.convert(r, T.long), size: sizeOf(l.type.to), type: l.type };
      if (o === '+' && isInt(l.type) && isPtr(r.type)) return { op: 'padd', o, p: r, i: this.convert(l, T.long), size: sizeOf(r.type.to), type: r.type };
      if (o === '-' && isPtr(l.type) && isPtr(r.type)) return { op: 'pdiff', a: l, b: r, size: sizeOf(l.type.to), type: T.long };
    }
    if (o === '<<' || o === '>>') { const lt = this.promoteT(l.type); return { op: 'bin', o, a: this.convert(l, lt), b: this.convert(r, T.int), type: lt }; }
    if (!isArith(l.type) || !isArith(r.type)) this.err('bad operands to ' + o + ': ' + tstr(l.type) + ', ' + tstr(r.type));
    const ct = this.arithT(l.type, r.type);
    return { op: 'bin', o, a: this.convert(l, ct), b: this.convert(r, ct), type: ct };
  }
  toPtrish(e) { if (isInt(e.type)) return this.convert(e, T.ulong); return e; }
  promoteT(t) { if (isInt(t) && t.size < 4) return T.int; return t; }
  promote(e) { return this.convert(e, this.promoteT(e.type)); }
  arithT(a, b) {
    if (isFloat(a) || isFloat(b)) { if ((isFloat(a) && a.size === 8) || (isFloat(b) && b.size === 8)) return T.double; return T.float; }
    a = this.promoteT(a); b = this.promoteT(b);
    if (a === b) return a;
    const rank = (t) => (t.big ? 3 : t.size === 8 ? 2 : 1);
    const ra = rank(a), rb = rank(b);
    if (ra === rb) return a.uns ? a : b;
    const hi = ra > rb ? a : b, lo = ra > rb ? b : a;
    if (hi.uns || !lo.uns) return hi;
    // signed higher rank, unsigned lower: signed holds all values when bigger
    if (hi.size > lo.size) return hi;
    return hi.big ? T.ullong : T.ulong;
  }
  convert(e, t) {
    if (t.k === 'void') return { op: 'cast', e, type: t };
    if (sameType(e.type, t)) return e;
    if (e.op === 'num' && isInt(t) && isInt(e.type)) { return { op: 'num', v: wrapConst(e.v, t), type: t }; }
    return { op: 'cast', e, type: t };
  }
  rvalue(e) { // array/function decay
    if (!e.type) return e;
    if (e.type.k === 'arr') { this.markAddr(e); return { op: 'addr', e, type: ptr(e.type.of) }; }
    if (e.type.k === 'fn') { this.markAddr(e); return { op: 'addr', e, type: ptr(e.type) }; }
    return e;
  }
  lvalue(e) { if (!(e.op === 'var' || e.op === 'deref' || e.op === 'bf')) this.err('not an lvalue'); }
  markAddr(e) {
    if (e.op === 'var' && e.sym.kind === 'lvar') e.sym.addr = true;
    if (e.op === 'func') { e.sym.base.addrTaken = true; }
  }
  unary() {
    const t = this.peek();
    if (t.t === 'p') {
      switch (t.v) {
        case '++': case '--': { this.next(); const e = this.unary(); this.lvalue(e); return { op: 'inc', pre: true, d: t.v === '++' ? 1 : -1, l: e, type: e.type }; }
        case '&': {
          this.next(); const e = this.cast();
          if (e.op === 'deref') return { op: 'addr', e, type: ptr(e.type) };
          this.markAddr(e);
          if (e.op === 'func') return { op: 'addr', e, type: ptr(e.type) };
          if (e.op === 'bf') this.err('& of bitfield');
          return { op: 'addr', e, type: ptr(e.type) };
        }
        case '*': {
          this.next(); const e = this.rvalue(this.cast());
          if (!isPtr(e.type)) this.err('deref of non-pointer ' + tstr(e.type));
          if (e.type.to.k === 'fn') return e; // *fp == fp
          return { op: 'deref', e, type: e.type.to };
        }
        case '+': { this.next(); return this.promote(this.rvalue(this.cast())); }
        case '-': { this.next(); const e = this.promote(this.rvalue(this.cast())); if (e.op === 'num') return { op: 'num', v: isFloat(e.type) ? -e.v : wrapConst(-BigInt(e.v), e.type), type: e.type }; return { op: 'neg', e, type: e.type }; }
        case '~': { this.next(); const e = this.promote(this.rvalue(this.cast())); return { op: 'bnot', e, type: e.type }; }
        case '!': { this.next(); const e = this.rvalue(this.cast()); return { op: 'not', e, type: T.int }; }
      }
    }
    if (t.t === 'id' && t.v === 'sizeof') {
      this.next();
      if (this.is('(') && this.isTypeStart(this.peek(1))) { this.next(); const ty = this.typeName(); this.expect(')'); return { op: 'num', v: sizeOf(ty), type: T.ulong }; }
      const e = this.unary();
      return { op: 'num', v: sizeOf(e.type), type: T.ulong };
    }
    return this.postfix();
  }
  cast() {
    if (this.is('(') && this.isTypeStart(this.peek(1))) {
      this.next(); const t = this.typeName(); this.expect(')');
      if (this.is('{')) this.err('compound literal');
      const e = this.rvalue(this.cast());
      if (t.k === 'void') return { op: 'cast', e, type: T.void };
      if (sameType(e.type, t)) return { op: 'cast', e, type: t, nop: true };
      return this.convert(e, t);
    }
    return this.unary();
  }
  postfix() {
    let e = this.primary();
    for (;;) {
      if (this.accept('[')) {
        const i = this.expr(); this.expect(']');
        let a = this.rvalue(e), b = this.rvalue(i);
        if (isInt(a.type)) { const x = a; a = b; b = x; }
        const p = this.mkBin('+', a, b);
        e = { op: 'deref', e: p, type: p.type.to };
      } else if (this.is('(')) {
        this.next(); const args = [];
        if (!this.accept(')')) { do { args.push(this.assign()); } while (this.accept(',')); this.expect(')'); }
        e = this.mkCall(e, args);
      } else if (this.is('.') || this.is('->')) {
        const arrow = this.next().v === '->';
        const name = this.next().v;
        let base;
        if (arrow) { base = this.rvalue(e); if (!isPtr(base.type)) this.err('-> on non-pointer'); base = { op: 'deref', e: base, type: base.type.to }; }
        else base = e;
        e = this.member(base, name);
      } else if (this.is('++') || this.is('--')) {
        const d = this.next().v === '++' ? 1 : -1; this.lvalue(e);
        e = { op: 'inc', pre: false, d, l: e, type: e.type };
      } else return e;
    }
  }
  member(base, name) {
    const st = base.type;
    if (!isSU(st)) this.err('member of non-struct');
    const path = findField(st, name);
    if (!path) this.err('no field ' + name + ' in ' + st.tag);
    let off = 0, f;
    for (const p of path) { off += p.off; f = p; }
    // address of base
    let addr;
    if (base.op === 'deref') addr = base.e;
    else { this.markAddr(base); addr = { op: 'addr', e: base, type: ptr(st) }; }
    const fa = off ? { op: 'padd', o: '+', p: { op: 'cast', e: addr, type: ptr(T.char), nop: true }, i: { op: 'num', v: off, type: T.long }, size: 1, type: ptr(T.char) } : addr;
    if (f.bits != null) return { op: 'bf', addr: fa, f, type: f.type };
    return { op: 'deref', e: { op: 'cast', e: fa, type: ptr(f.type), nop: true }, type: f.type };
  }
  mkCall(fe, args) {
    let fsym = null, ft;
    if (fe.op === 'func') { fsym = fe.sym; ft = fsym.type; }
    else { fe = this.rvalue(fe); if (isPtr(fe.type) && fe.type.to.k === 'fn') ft = fe.type.to; else this.err('call of non-function'); }
    const out = [];
    const params = ft.params;
    args.forEach((a, i) => {
      a = this.rvalue(a);
      if (params && i < params.length) out.push(isSU(params[i]) ? a : this.convert(a, params[i]));
      else { // default promotions
        if (isFloat(a.type)) a = this.convert(a, T.double); else if (isInt(a.type)) a = this.promote(a);
        out.push(a);
      }
    });
    const nfixed = params ? params.length : out.length;
    if (fsym) this.fn.calls.add(fsym.base); else this.fn.indirect = true;
    const c = { op: 'call', fsym, f: fsym ? null : fe, args: out.slice(0, nfixed), va: ft.va ? out.slice(nfixed) : null, type: ft.ret };
    if (!ft.va && out.length > nfixed) c.args = out; // unprototyped extra args
    if (isSU(ft.ret)) { c.sret = true; }
    return c;
  }
  primary() {
    const t = this.next();
    if (t.t === 'num') return parseNum(t.v, t.chr);
    if (t.t === 'str') return { op: 'str', id: this.prog.str(t.v), type: arr(T.char, t.v.length + 1), len: t.v.length + 1 };
    if (t.t === 'p' && t.v === '(') { const e = this.expr(); this.expect(')'); return e; }
    if (t.t === 'id') {
      if (t.v === '__builtin_va_start') { this.expect('('); this.expect(')'); return { op: 'vastart', type: ptr(T.char) }; }
      if (t.v === '__builtin_va_arg') {
        this.expect('('); const ap = this.assign(); this.expect(','); const ty = this.typeName(); this.expect(')');
        this.lvalue(ap); return { op: 'vaarg', ap, type: ty };
      }
      const s = this.lookup(t.v);
      if (!s) {
        if (this.is('(')) { // implicit declaration
          const sym = this.funcSym(t.v, { k: 'fn', ret: T.int, params: null, va: false }, false);
          return { op: 'func', sym, type: sym.type };
        }
        this.p--; this.err('undeclared ' + t.v);
      }
      if (s.kind === 'econst') return { op: 'num', v: s.value, type: T.int };
      if (s.kind === 'func') return { op: 'func', sym: s, type: s.type };
      if (s.kind === 'typedef') { this.p--; this.err('typedef in expression'); }
      if (s.kind === 'gvar') (s.base || s).ref = true;
      return { op: 'var', sym: s, type: s.type };
    }
    this.p--; this.err('expression expected');
  }
  initializer() {
    if (this.accept('{')) {
      const list = [];
      while (!this.accept('}')) {
        if (this.is('.') || this.is('[')) this.err('designated initializer');
        list.push(this.initializer());
        if (!this.accept(',')) { this.expect('}'); break; }
      }
      return { list };
    }
    return { e: this.rvalue(this.assign()) };
  }
}
function fixArrayLen(sym) {
  const t = sym.type, ini = sym.init;
  if (t.k === 'arr' && t.n == null) {
    if (ini.list) sym.type = arr(t.of, countTop(t.of, ini.list));
    else if (ini.e && ini.e.op === 'addr' && ini.e.e.op === 'str') sym.type = arr(t.of, ini.e.e.len);
  }
}
function countTop(elt, list) { // number of elements with brace elision
  const w = flatCount(elt); let n = 0, i = 0;
  while (i < list.length) {
    if (list[i].list || w === 1 || (list[i].e && list[i].e.op === 'addr' && list[i].e.e.op === 'str' && elt.k === 'arr')) i++;
    else i += w;
    n++;
  }
  return n;
}
function flatCount(t) { if (t.k === 'arr') return t.n * flatCount(t.of); if (isSU(t)) return t.union ? flatCount(t.fields[0].type) : t.fields.filter((f) => f.name || f.anon).reduce((a, f) => a + flatCount(f.type), 0); return 1; }
function findField(st, name) {
  for (const f of st.fields) {
    if (f.name === name) return [f];
    if (f.anon) { const r = findField(f.type, name); if (r) return [f].concat(r); }
  }
  return null;
}
function sameType(a, b) {
  if (a === b) return true;
  if (a.k !== b.k) return false;
  switch (a.k) {
    case 'int': return a.size === b.size && a.uns === b.uns && a.big === b.big;
    case 'float': return a.size === b.size;
    case 'ptr': return true; // representation is what matters here
    case 'void': return true;
    case 'struct': return a === b;
    case 'arr': return sameType(a.of, b.of) && a.n === b.n;
    case 'fn': return true;
  }
  return false;
}
function parseNum(s, chr) {
  if (chr) return { op: 'num', v: +s, type: T.int };
  let m = /^(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9][0-9]*)([uUlL]*)$/.exec(s);
  if (m) {
    const v = BigInt(m[1].length > 1 && m[1][0] === '0' && !/[xX]/.test(m[1]) ? '0o' + m[1].slice(1) : m[1]);
    const suf = m[2].toLowerCase(); const uns = suf.includes('u'); const nl = (suf.match(/l/g) || []).length;
    const dec = !/^0/.test(m[1]) || m[1] === '0';
    let cands;
    if (nl >= 2) cands = uns ? [T.ullong] : [T.llong, T.ullong];
    else if (nl === 1) cands = uns ? [T.ulong] : (dec ? [T.long, T.ulong] : [T.long, T.ulong]);
    else cands = uns ? [T.uint, T.ulong] : (dec ? [T.int, T.long, T.ulong] : [T.int, T.uint, T.long, T.ulong]);
    for (const c of cands) {
      const max = c.uns ? (1n << BigInt(c.size * 8)) : (1n << BigInt(c.size * 8 - 1));
      if (v < max) return { op: 'num', v: c.big ? v : Number(v), type: c };
    }
    return { op: 'num', v: Number(v), type: T.ulong };
  }
  m = /^([0-9.]+(?:[eE][-+]?[0-9]+)?)([fFlL]?)$/.exec(s);
  if (m) return { op: 'num', v: parseFloat(m[1]), type: /[fF]/.test(m[2]) ? T.float : T.double };
  throw new Error('bad number ' + s);
}
function wrapConst(v, t) { // v number|bigint -> value of int type t (number, or bigint for big types)
  if (isFloat(t)) return Number(v);
  if (typeof v === 'number') { if (!Number.isInteger(v)) v = Math.trunc(v); v = BigInt(v); }
  const bits = BigInt(t.size * 8);
  const w = t.uns ? BigInt.asUintN(Number(bits), v) : BigInt.asIntN(Number(bits), v);
  return t.big ? w : Number(w);
}
// constant evaluation: number|bigint, or {sym|str, off} address constant; null if not constant
function constEval(e) {
  switch (e.op) {
    case 'num': return e.v;
    case 'cast': {
      const v = constEval(e.e); if (v == null) return null;
      if (typeof v === 'object') return isPtr(e.type) || (isInt(e.type) && e.type.size === 8) ? v : null;
      if (isInt(e.type)) return wrapConst(isFloat(e.e.type) ? Math.trunc(Number(v)) : v, e.type);
      if (isFloat(e.type)) return Number(v);
      if (isPtr(e.type)) return Number(v);
      return null;
    }
    case 'addr': return addrConst(e.e);
    case 'padd': {
      const p = constEval(e.p), i = constEval(e.i); if (p == null || i == null) return null;
      const d = Number(i) * e.size * (e.o === '-' ? -1 : 1);
      if (typeof p === 'object') return Object.assign({}, p, { off: p.off + d });
      return p + d;
    }
    case 'neg': { const v = constEval(e.e); if (v == null || typeof v === 'object') return null; return isFloat(e.type) ? -v : wrapConst(-BigInt(v), e.type); }
    case 'bnot': { const v = constEval(e.e); if (v == null || typeof v === 'object') return null; return wrapConst(~BigInt(v), e.type); }
    case 'not': { const v = constEval(e.e); if (v == null || typeof v === 'object') return null; return Number(v) === 0 ? 1 : 0; }
    case 'bin': case 'cmp': case 'log': {
      const a = constEval(e.a), b = constEval(e.b); if (a == null || b == null || typeof a === 'object' || typeof b === 'object') return null;
      const ct = e.op === 'cmp' ? e.ct : e.type;
      if (e.op === 'log') return e.o === '&&' ? (Number(a) && Number(b) ? 1 : 0) : (Number(a) || Number(b) ? 1 : 0);
      if (isFloat(ct)) {
        const x = Number(a), y = Number(b);
        const r = { '+': x + y, '-': x - y, '*': x * y, '/': x / y, '<': +(x < y), '>': +(x > y), '<=': +(x <= y), '>=': +(x >= y), '==': +(x === y), '!=': +(x !== y) }[e.o];
        return r;
      }
      const x = BigInt(a), y = BigInt(b);
      let r;
      switch (e.o) {
        case '+': r = x + y; break; case '-': r = x - y; break; case '*': r = x * y; break;
        case '/': if (y === 0n) return null; r = x / y; break; case '%': if (y === 0n) return null; r = x % y; break;
        case '<<': r = x << y; break; case '>>': r = x >> y; break;
        case '&': r = x & y; break; case '|': r = x | y; break; case '^': r = x ^ y; break;
        case '<': return x < y ? 1 : 0; case '>': return x > y ? 1 : 0; case '<=': return x <= y ? 1 : 0; case '>=': return x >= y ? 1 : 0;
        case '==': return x === y ? 1 : 0; case '!=': return x !== y ? 1 : 0;
      }
      return wrapConst(r, e.type);
    }
    case 'cond': { const c = constEval(e.c); if (c == null || typeof c === 'object') return null; return constEval(Number(c) ? e.a : e.b); }
    case 'comma': return null;
  }
  return null;
}
function addrConst(l) {
  if (l.op === 'var' && l.sym.kind === 'gvar') return { sym: l.sym.base || l.sym, off: 0 };
  if (l.op === 'str') return { str: l.id, off: 0 };
  if (l.op === 'func') return { fn: l.sym.base, off: 0 };
  if (l.op === 'deref') { const v = constEval(l.e); return v; }
  return null;
}

module.exports = { T, I, ptr, arr, sizeOf, alignOf, tstr, isInt, isFloat, isPtr, isArith, isScalar, isSU, sameType, Parser, constEval, wrapConst, layout, flatCount, findField };
