'use strict';
// node c2js.js out.js data.bin a.i b.i ...   (BLOCKING=name,name)
const fs = require('fs');
const path = require('path');
const { sizeOf, alignOf, tstr, isInt, isFloat, isPtr, isSU, Parser, constEval, wrapConst } = require('./parse.js');
const { FnGen, RESERVED } = require('./gen.js');

const [outFile, dataFile, ...inputs] = process.argv.slice(2);
const BLOCKING = new Set((process.env.BLOCKING || 'getchar,read,usleep,sleep').split(','));

const prog = {
  anon: 0, funcs: [], gvars: [], fsyms: [], gmap: new Map(), fmap: new Map(), strs: [], strMap: new Map(), jsnames: new Set(),
  uniq(name) { let n = RESERVED.has(name) || /^HEAP|^\$/.test(name) ? name + '$' : name; const b = n; let i = 1; while (this.jsnames.has(n)) n = b + '$' + (i++); this.jsnames.add(n); return n; },
  str(bytes) { const k = bytes.join(','); let id = this.strMap.get(k); if (id == null) { id = this.strs.length; this.strs.push(bytes); this.strMap.set(k, id); } return id; },
  global(name, type) {
    let s = this.gmap.get(name);
    if (!s) { s = { kind: 'gvar', name, type, ext: true }; this.gmap.set(name, s); this.gvars.push(s); }
    return s;
  },
  newGlobal(name, type, isStatic, tu) { const s = { kind: 'gvar', name, type, static: true, tu }; this.gvars.push(s); return s; },
  func(name, type) {
    let s = this.fmap.get(name);
    if (!s) { s = { kind: 'func', name, type }; this.fmap.set(name, s); this.fsyms.push(s); }
    return s;
  },
  newFunc(name, type, isStatic, tu) { const s = { kind: 'func', name, type, static: true, tu }; this.fsyms.push(s); return s; },
};

const t0 = Date.now();
for (const f of inputs) {
  const p = new Parser(prog, path.basename(f, '.i'));
  try { p.parseTU(fs.readFileSync(f, 'latin1')); }
  catch (e) { console.error(f + ': ' + e.message); if (process.env.DEBUG) console.error(e.stack); process.exit(1); }
}
console.error('parsed ' + inputs.length + ' files in ' + (Date.now() - t0) + 'ms; functions ' + prog.funcs.length);

prog.gvars = prog.gvars.filter((s) => s.defined || s.ref);
// ---- names: externs first so they keep their C names, then statics ----
for (const s of prog.fsyms) if (!s.static) s.js = s.body ? prog.uniq(s.name) : null;
for (const s of prog.gvars) if (!s.static) s.js = prog.uniq(s.name);
for (const s of prog.fsyms) if (s.static) s.js = prog.uniq(s.name);
for (const s of prog.gvars) if (s.static) s.js = prog.uniq(s.name);
const runtimeFns = prog.fsyms.filter((s) => !s.body);
for (const s of runtimeFns) s.js = s.name + '$';

// ---- generators ----
const addrTaken = prog.fsyms.filter((s) => s.addrTaken);
const isGen = new Map();
for (const s of runtimeFns) isGen.set(s, BLOCKING.has(s.name));
for (const f of prog.funcs) isGen.set(f.sym, false);
let indirectGen = false;
for (let changed = true; changed;) {
  changed = false;
  if (!indirectGen && addrTaken.some((s) => isGen.get(s))) { indirectGen = true; changed = true; }
  for (const f of prog.funcs) {
    if (isGen.get(f.sym)) continue;
    let g = f.indirect && indirectGen;
    if (!g) for (const c of f.calls) if (isGen.get(c)) { g = true; break; }
    if (g) { isGen.set(f.sym, true); changed = true; }
  }
}
console.error('generators: ' + [...isGen.values()].filter(Boolean).length + ' of ' + prog.funcs.length + '; indirect calls yield: ' + indirectGen);

// ---- function table ----
const ftab = [null];
const fidx = new Map();
for (const s of addrTaken) { fidx.set(s, ftab.length); ftab.push(s); }

// ---- data layout ----
const DATA0 = 64;
let cur = DATA0;
const gaddr = new Map();
for (const s of prog.gvars) {
  let t = s.type;
  if (t.k === 'arr' && t.n == null) { console.error('warning: unsized array ' + s.name); t = s.type = { k: 'arr', of: t.of, n: 1 }; }
  const a = Math.max(alignOf(t), 1);
  cur = Math.ceil(cur / a) * a; gaddr.set(s, cur); cur += Math.max(sizeOf(t), 1);
}
const strAddr = [];
for (let i = 0; i < prog.strs.length; i++) { strAddr.push(cur); cur += prog.strs[i].length + 1; }
cur = Math.ceil(cur / 16) * 16;
const DATAEND = cur;
const img = new Uint8Array(DATAEND);
const dv = new DataView(img.buffer);
prog.strs.forEach((b, i) => img.set(b, strAddr[i]));

const g = {
  globalNames: new Set([...prog.jsnames, ...runtimeFns.map((s) => s.js)]),
  strs: prog.strs, used: new Set(), indirectGen,
  strAddr: (id) => strAddr[id],
  gname: (s) => (s.base || s).js,
  fname: (s) => (s.base || s).js,
  fidx: (s) => { s = s.base || s; const i = fidx.get(s); if (i == null) throw new Error('no table index for ' + s.name); return i; },
  isGen: (s) => isGen.get(s.base || s),
  castTo(e, t) {
    if (isSU(t) || t.k === 'arr') return e;
    if (e.op === 'num' && isInt(t) && isInt(e.type)) return { op: 'num', v: wrapConst(e.v, t), type: t };
    if (e.type.k === t.k && (t.k !== 'int' || (e.type.size === t.size && e.type.uns === t.uns && e.type.big === t.big)) && (t.k !== 'float' || e.type.size === t.size)) return e;
    return { op: 'cast', e, type: t };
  },
};
function resolve(v) {
  if (typeof v !== 'object') return v;
  if (v.sym) return gaddr.get(v.sym) + v.off;
  if (v.str != null) return strAddr[v.str] + v.off;
  if (v.fn) return g.fidx(v.fn) + v.off;
  throw new Error('resolve');
}
function writeVal(off, t, v) {
  v = resolve(v);
  if (isFloat(t)) { if (t.size === 4) dv.setFloat32(off, Number(v), true); else dv.setFloat64(off, Number(v), true); return; }
  if (isPtr(t)) { dv.setUint32(off, Number(v) >>> 0, true); return; }
  if (isInt(t)) {
    const b = BigInt.asUintN(t.size * 8, BigInt(typeof v === 'number' ? Math.trunc(v) : v));
    for (let i = 0; i < t.size; i++) img[off + i] = Number((b >> BigInt(8 * i)) & 255n);
    return;
  }
  throw new Error('writeVal ' + tstr(t));
}
const dummy = new FnGen(g, { labels: new Map(), sym: { def: {} } });
let nonconst = 0;
for (const s of prog.gvars) {
  if (!s.init) continue;
  const base = gaddr.get(s), out = [];
  dummy.flatInit(s.type, s.init, 0, out);
  for (const x of out) {
    const a = base + x.off;
    if (x.str != null) { const b = prog.strs[x.str]; const n = x.n == null ? b.length + 1 : Math.min(b.length + 1, x.n); img.set(b.slice(0, n), a); continue; }
    if (x.copy) { console.error('non-constant struct init ' + s.name); nonconst++; continue; }
    const v = constEval(g.castTo(x.e, x.bf ? x.bf.type : x.type));
    if (v == null) { console.error('non-constant init ' + s.name + ' at +' + x.off); nonconst++; continue; }
    if (x.bf) {
      const f = x.bf, ua = a, bits = BigInt.asUintN(f.bits, BigInt(resolve(v)));
      let w = 0n; for (let i = 0; i < f.unit; i++) w |= BigInt(img[ua + i]) << BigInt(8 * i);
      w |= bits << BigInt(f.bitoff);
      for (let i = 0; i < f.unit; i++) img[ua + i] = Number((w >> BigInt(8 * i)) & 255n);
      continue;
    }
    writeVal(a, x.type, v);
  }
}
if (nonconst) process.exit(1);

// ---- code ----
let code = '';
let errs = 0;
for (const f of prog.funcs) {
  try { code += new FnGen(g, f).gen(); }
  catch (e) { console.error('in ' + f.sym.name + ': ' + e.message); if (process.env.DEBUG) console.error(e.stack); errs++; }
}
if (errs) process.exit(1);
// globals: address constants
let decl = 'var ' + prog.gvars.map((s) => s.js + '=' + gaddr.get(s)).join(',\n') + ';\n';
// function table: generators all round when indirect calls yield
const ft = ftab.map((s) => {
  if (!s) return 'null';
  if (indirectGen && !isGen.get(s)) return `$gw(${s.js})`;
  return s.js;
});
decl += 'var $FT=[' + ft.join(',') + '];\n';
decl += `var $DATAEND=${DATAEND};\n`;
decl += '/* runtime functions: ' + runtimeFns.filter((s) => g.used.has(s) || s.addrTaken).map((s) => s.name + (isGen.get(s) ? '*' : '')).sort().join(' ') + ' */\n';
// runtime-provided data: undefined externs
const rtData = prog.gvars.filter((s) => !s.defined && !s.static);
fs.writeFileSync(outFile, decl + code);
fs.writeFileSync(dataFile, img);
console.error('wrote ' + outFile + ' ' + (decl.length + code.length) + ' bytes; data ' + DATAEND + ' bytes; ' + ftab.length + ' table entries');
console.error('runtime data: ' + rtData.map((s) => s.name + ':' + tstr(s.type)).join(' '));
