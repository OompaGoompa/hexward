/* Hexward code engine: a small, safe interpreter for a subset of Python 3.
   Player code never reaches eval(). It runs as a generator, so the game can
   pause on every line, highlight it and animate what happened.
   ints are BigInt, floats are Number, lists are arrays. */
(function () {
  'use strict';

  class PyErr extends Error {
    constructor(type, msg, line, tip) { super(msg); this.type = type; this.line = line; this.tip = tip; }
  }
  class Tuple { constructor(a) { this.a = a; } }
  class Dict {
    constructor() { this.m = new Map(); }
    get(k) { const e = this.m.get(hk(k)); return e ? e[1] : undefined; }
    set(k, v) { const h = hk(k), e = this.m.get(h); if (e) e[1] = v; else this.m.set(h, [k, v]); }
    has(k) { return this.m.has(hk(k)); }
    del(k) { return this.m.delete(hk(k)); }
    keys() { return [...this.m.values()].map(e => e[0]); }
    values() { return [...this.m.values()].map(e => e[1]); }
    items() { return [...this.m.values()].map(e => new Tuple([e[0], e[1]])); }
  }
  class PSet {
    constructor(a) { this.m = new Map(); (a || []).forEach(v => this.add(v)); }
    add(v) { const h = hk(v); if (!this.m.has(h)) this.m.set(h, v); }
    has(v) { return this.m.has(hk(v)); }
    del(v) { return this.m.delete(hk(v)); }
    list() { return [...this.m.values()]; }
  }
  class Fn { constructor(o) { Object.assign(this, o); } }
  class Builtin { constructor(name, fn, gen) { this.name = name; this.fn = fn; this.gen = !!gen; } }

  function hk(k) {
    switch (typeof k) {
      case 'string': return 's' + k;
      case 'bigint': return 'n' + k;
      case 'number': return Number.isInteger(k) ? 'n' + BigInt(k) : 'f' + k;
      case 'boolean': return 'n' + (k ? 1 : 0);
    }
    if (k === null) return 'N';
    if (k instanceof Tuple) return 't' + JSON.stringify(k.a.map(hk));
    throw new PyErr('TypeError', `unhashable type: '${tname(k)}'`);
  }
  function tname(v) {
    switch (typeof v) {
      case 'string': return 'str'; case 'bigint': return 'int';
      case 'number': return 'float'; case 'boolean': return 'bool';
    }
    if (v === null) return 'NoneType';
    if (Array.isArray(v)) return 'list';
    if (v instanceof Tuple) return 'tuple';
    if (v instanceof Dict) return 'dict';
    if (v instanceof PSet) return 'set';
    return 'function';
  }

  /* ---------- tokenizer ---------- */
  const KW = new Set('and or not in is if elif else while for def return break continue pass True False None lambda global import from class try except with del assert raise yield'.split(' '));
  const NOPE = new Set('class try except with del assert raise yield'.split(' '));
  const OPS = ['**=', '//=', '<<=', '>>=', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '->', '**', '//', '<<', '>>', '+', '-', '*', '/', '%', '&', '|', '^', '~', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '@'];

  function clean(src) {
    return src.replace(/[\u2018\u2019\u201B]/g, "'").replace(/[\u201C\u201D\u201F]/g, '"')
      .replace(/\u2014/g, '--').replace(/\u2013/g, '-').replace(/\u2026/g, '...').replace(/\u00A0/g, ' ').replace(/\r\n?/g, '\n');
  }

  function tokenize(src, startLine) {
    const out = []; let i = 0, line = startLine || 1; const n = src.length;
    const stack = [0]; const br = []; let bol = !startLine;
    const push = (t, v, extra) => out.push(Object.assign({ t, v, line }, extra));
    while (i < n) {
      if (bol && !br.length) {
        let w = 0;
        while (i < n && (src[i] === ' ' || src[i] === '\t')) { w += src[i] === '\t' ? 4 - w % 4 : 1; i++; }
        if (i >= n) break;
        if (src[i] === '\n') { i++; line++; continue; }
        if (src[i] === '#') { while (i < n && src[i] !== '\n') i++; continue; }
        if (w > stack[stack.length - 1]) { stack.push(w); push('in'); }
        while (w < stack[stack.length - 1]) { stack.pop(); push('de'); }
        if (w !== stack[stack.length - 1]) throw new PyErr('IndentationError', 'the spaces at the start of this line don’t match the steps above', line, 'Line up steps that belong together. For a step inside a loop or a test, use four more spaces.');
        bol = false;
      }
      const c = src[i];
      if (c === '\n') { if (!br.length) { push('nl'); bol = true; } i++; line++; continue; }
      if (c === ' ' || c === '\t') { i++; continue; }
      if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
      let m;
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        m = /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(\d[\d_]*)?\.?\d*([eE][+-]?\d+)?)/.exec(src.slice(i));
        let s = m[0].replace(/_/g, ''); i += m[0].length;
        if (/[A-Za-z_]/.test(src[i] || '')) throw new PyErr('SyntaxError', 'a name cannot start with a number', line);
        push('num', /^0[xXbBoO]/.test(s) || /^\d+$/.test(s) ? BigInt(s) : parseFloat(s));
        continue;
      }
      if ((m = /^([fFrRbB]?)("""|'''|"|')/.exec(src.slice(i, i + 5)))) {
        const pre = m[1].toLowerCase(), q = m[2], l0 = line; let j = i + m[0].length, s = '';
        for (;;) {
          if (j >= n || (q.length === 1 && src[j] === '\n')) throw new PyErr('SyntaxError', 'this text is missing its closing quote', l0, `Add ${q} at the end of the text to match the opening quote.`);
          if (src.startsWith(q, j)) { j += q.length; break; }
          if (src[j] === '\\' && pre !== 'r') {
            const e = src[j + 1]; const map = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"', '0': '\0', r: '\r' };
            if (e === 'x') { s += String.fromCharCode(parseInt(src.substr(j + 2, 2), 16)); j += 4; continue; }
            if (e === '\n') { line++; j += 2; continue; }
            s += e in map ? map[e] : '\\' + e; j += 2; continue;
          }
          if (src[j] === '\n') line++;
          s += src[j++];
        }
        i = j; out.push({ t: pre === 'f' ? 'fstr' : 'str', v: s, line: l0 }); continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i)); i += m[0].length;
        push(KW.has(m[0]) ? 'kw' : 'name', m[0]); continue;
      }
      const op = OPS.find(o => src.startsWith(o, i));
      if (!op) throw new PyErr('SyntaxError', `Python does not know the character ${c}`, line);
      if ('([{'.includes(op)) br.push({ op, line });
      if (')]}'.includes(op)) {
        const o = br.pop();
        if (!o || '([{'.indexOf(o.op) !== ')]}'.indexOf(op)) throw new PyErr('SyntaxError', `this ${op} has no matching opening bracket`, line);
      }
      push('op', op); i += op.length;
    }
    if (br.length) throw new PyErr('SyntaxError', `this line has an opening ${br[0].op} without a matching closing bracket`, br[0].line, `Add ${({'(':')','[':']','{':'}'})[br[0].op]} after the last item that belongs inside the brackets.`);
    push('nl'); while (stack.length > 1) { stack.pop(); push('de'); }
    push('end'); return out;
  }

  /* ---------- parser ---------- */
  class Parser {
    constructor(toks) { this.k = toks; this.p = 0; }
    get c() { return this.k[this.p]; }
    is(v) { const c = this.c; return (c.t === 'op' || c.t === 'kw') && c.v === v; }
    eat(v) { if (this.is(v)) { this.p++; return true; } return false; }
    err(msg, tip, line) { throw new PyErr('SyntaxError', msg, line || this.c.line, tip); }
    need(v, msg, tip) { if (!this.eat(v)) this.err(msg || `expected ${v} here`, tip); }
    program() { const b = []; while (this.c.t !== 'end') { if (this.c.t === 'nl') { this.p++; continue; } if (this.c.t === 'in') throw new PyErr('IndentationError', 'this line starts too far to the right', this.c.line, 'Remove the spaces at the start of the line.'); this.stmt(b); } return b; }
    block(what) {
      const line = this.k[this.p - 1] ? this.k[this.p - 1].line : this.c.line;
      if (!this.eat(':')) {
        if (this.is('=')) this.err('a single = saves a value', 'Use two equals signs (==) to check whether the values match.');
        this.err(`the ${what} line needs a colon at the end`, 'Add : to the end of the line.', line);
      }
      const b = [];
      if (this.c.t !== 'nl') { this.simpleLine(b); return b; }
      this.p++;
      if (this.c.t !== 'in') throw new PyErr('IndentationError', `Python needs a step below this ${what} line`, line, 'Start the next step four spaces farther to the right. That tells Python which steps belong together.');
      this.p++;
      while (this.c.t !== 'de' && this.c.t !== 'end') { if (this.c.t === 'nl') { this.p++; continue; } if (this.c.t === 'in') throw new PyErr('IndentationError', 'this line has too many spaces in front of it', this.c.line); this.stmt(b); }
      if (this.c.t === 'de') this.p++;
      return b;
    }
    simpleLine(b) {
      do { if (this.c.t === 'nl') break; b.push(this.simple()); } while (this.eat(';'));
      if (this.c.t === 'end') return;
      if (this.c.t !== 'nl') {
        if (this.is(':')) this.err('Python didn’t expect a colon here');
        this.err(`Python did not expect "${this.c.v}" here`, 'Look just before this part of the line. Is a comma, quote or bracket missing?');
      }
      this.p++;
    }
    stmt(b) {
      const c = this.c, line = c.line;
      if (c.t === 'kw') {
        if (NOPE.has(c.v)) this.err(`"${c.v}" is real Python, but this training console does not support it`);
        if (c.v === 'if') { this.p++; b.push(this.ifRest(line)); return; }
        if (c.v === 'elif' || c.v === 'else') this.err(`Python can’t find a matching if for this ${c.v}`, 'Start this line directly under the matching if.');
        if (c.v === 'while') { this.p++; const t = this.expr(); b.push({ k: 'While', line, t, b: this.block('while') }); return; }
        if (c.v === 'for') {
          this.p++; const tg = this.target(); this.need('in', 'a for loop needs the word in', 'for item in items:');
          const it = this.exprList(); b.push({ k: 'For', line, tg, it, b: this.block('for') }); return;
        }
        if (c.v === 'def') {
          this.p++; if (this.c.t !== 'name') this.err('a function needs a name after def'); const name = this.c.v; this.p++;
          this.need('(', 'a function needs brackets after its name', 'def allow(packet):'); const [ps, ds] = this.params(')'); this.need(')');
          if (this.eat('->')) this.expr();
          const body = this.block('def'); b.push({ k: 'Def', line, name, ps, ds, b: body, locals: locals(body, ps) }); return;
        }
      }
      this.simpleLine(b);
    }
    ifRest(line) {
      const t = this.expr(), b = this.block('if'); let e = null;
      if (this.is('elif')) { const l = this.c.line; this.p++; e = [this.ifRest(l)]; }
      else if (this.eat('else')) e = this.block('else');
      return { k: 'If', line, t, b, e };
    }
    params(end) {
      const ps = [], ds = [];
      while (!this.is(end)) {
        if (this.c.t !== 'name') this.err('give this input a name'); ps.push(this.c.v); this.p++;
        if (end === ')' && this.eat(':')) this.expr();
        ds.push(this.eat('=') ? this.expr() : null); if (!this.eat(',')) break;
      } return [ps, ds];
    }
    target() {
      const a = [this.postfix()]; let tup = false;
      while (this.eat(',')) { tup = true; if (this.is('in') || this.is('=')) break; a.push(this.postfix()); }
      a.forEach(x => { if (!['Name', 'Index', 'Tuple'].includes(x.k)) this.err('you can only store values in a name'); });
      return tup ? { k: 'Tuple', a, line: a[0].line } : a[0];
    }
    simple() {
      const c = this.c, line = c.line;
      if (c.t === 'kw') {
        switch (c.v) {
          case 'pass': this.p++; return { k: 'Pass', line };
          case 'break': this.p++; return { k: 'Break', line };
          case 'continue': this.p++; return { k: 'Continue', line };
          case 'return': this.p++; return { k: 'Return', line, v: this.c.t === 'nl' || this.c.t === 'end' ? null : this.exprList() };
          case 'global': { this.p++; const a = []; do { a.push(this.c.v); this.p++; } while (this.eat(',')); return { k: 'Global', line, a }; }
          case 'import': case 'from': this.err('no imports needed: every tool is already loaded', 'Open the Task tab to see your tools.');
        }
      }
      const e = this.exprList();
      if (this.is('=')) {
        const tg = [e]; let v; while (this.eat('=')) { v = this.exprList(); tg.push(v); } tg.pop();
        tg.forEach(t => this.okTarget(t)); return { k: 'Assign', line, tg, v };
      }
      if (this.c.t === 'op' && /^(\*\*|\/\/|<<|>>|[-+*/%&|^])=$/.test(this.c.v)) {
        const op = this.c.v.slice(0, -1); this.p++; this.okTarget(e); return { k: 'Aug', line, op, t: e, v: this.exprList() };
      }
      if (e.k === 'Name' && (this.c.t === 'name' || this.c.t === 'str' || this.c.t === 'num')) this.err(`Python did not expect "${this.c.v}" after "${e.n}"`, 'To call a tool, put brackets after its name: ping("10.0.0.1")');
      return { k: 'Expr', line, v: e };
    }
    okTarget(t) {
      if (t.k === 'Tuple' || t.k === 'List') return t.a.forEach(x => this.okTarget(x));
      if (t.k !== 'Name' && t.k !== 'Index') this.err('only a name can go on the left of =', 'Use == if you meant to compare two values.', t.line);
    }
    exprList() {
      const line = this.c.line, a = [this.expr()]; if (!this.is(',')) return a[0];
      while (this.eat(',')) { if (this.c.t === 'nl' || this.c.t === 'end' || this.is('=') || this.is(')') || this.is(':')) break; a.push(this.expr()); }
      return { k: 'Tuple', a, line };
    }
    expr() {
      const line = this.c.line;
      if (this.eat('lambda')) { const [ps, ds] = this.params(':'); this.need(':'); return { k: 'Lambda', line, ps, ds, v: this.expr() }; }
      const v = this.or();
      if (this.is('if')) { this.p++; const t = this.or(); this.need('else', 'this one-line if needs an else'); return { k: 'Tern', line, t, a: v, b: this.expr() }; }
      return v;
    }
    or() { let l = this.and(); while (this.is('or')) { const line = this.c.line; this.p++; l = { k: 'Or', l, r: this.and(), line }; } return l; }
    and() { let l = this.not(); while (this.is('and')) { const line = this.c.line; this.p++; l = { k: 'And', l, r: this.not(), line }; } return l; }
    not() { const line = this.c.line; if (this.eat('not')) return { k: 'Not', v: this.not(), line }; return this.cmp(); }
    cmp() {
      const l = this.bin(0), ops = [], line = this.c.line;
      for (;;) {
        let op = null;
        if (this.c.t === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(this.c.v)) { op = this.c.v; this.p++; }
        else if (this.is('in')) { op = 'in'; this.p++; }
        else if (this.is('not') && this.k[this.p + 1].v === 'in') { op = 'not in'; this.p += 2; }
        else if (this.is('is')) { this.p++; op = this.eat('not') ? 'is not' : 'is'; }
        if (!op) break; ops.push([op, this.bin(0)]);
      }
      return ops.length ? { k: 'Cmp', l, ops, line } : l;
    }
    bin(lv) {
      const L = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '//', '%']];
      if (lv === L.length) return this.unary();
      let l = this.bin(lv + 1);
      while (this.c.t === 'op' && L[lv].includes(this.c.v)) { const { v: op, line } = this.c; this.p++; l = { k: 'Bin', op, l, r: this.bin(lv + 1), line }; }
      return l;
    }
    unary() {
      const { v, line, t } = this.c;
      if (t === 'op' && (v === '-' || v === '+' || v === '~')) { this.p++; return { k: 'Un', op: v, v: this.unary(), line }; }
      const l = this.postfix();
      if (this.is('**')) { this.p++; return { k: 'Bin', op: '**', l, r: this.unary(), line }; }
      return l;
    }
    postfix() {
      let e = this.atom();
      for (;;) {
        const line = this.c.line;
        if (this.eat('(')) {
          const a = [], kw = [];
          while (!this.is(')')) {
            if (this.c.t === 'name' && this.k[this.p + 1].t === 'op' && this.k[this.p + 1].v === '=') { const n = this.c.v; this.p += 2; kw.push([n, this.expr()]); }
            else { let v = this.expr(); if (this.is('for')) v = this.comp('List', v, null, line); a.push(v); }
            if (!this.eat(',')) break;
          }
          this.need(')', 'expected a comma or ) here', 'Use a comma between values. After the last value, close the brackets with ).');
          e = { k: 'Call', f: e, a, kw, line };
        } else if (this.eat('[')) {
          let a = null, b = null, s = null, slice = false;
          if (!this.is(':')) a = this.exprList();
          if (this.eat(':')) { slice = true; if (!this.is(']') && !this.is(':')) b = this.expr(); if (this.eat(':') && !this.is(']')) s = this.expr(); }
          this.need(']'); e = slice ? { k: 'Slice', o: e, a, b, s, line } : { k: 'Index', o: e, i: a, line };
        } else if (this.eat('.')) {
          if (this.c.t !== 'name') this.err('expected a name after the dot'); e = { k: 'Attr', o: e, n: this.c.v, line }; this.p++;
        } else return e;
      }
    }
    comp(kind, v, key, line) {
      const gens = [];
      while (this.eat('for')) { const tg = this.target(); this.need('in'); const it = this.or(); const ifs = []; while (this.eat('if')) ifs.push(this.or()); gens.push({ tg, it, ifs }); }
      return { k: 'Comp', kind, v, key, gens, line };
    }
    atom() {
      const c = this.c, line = c.line;
      if (c.t === 'num') { this.p++; return { k: 'Lit', v: c.v, line }; }
      if (c.t === 'str' || c.t === 'fstr') {
        const parts = []; while (this.c.t === 'str' || this.c.t === 'fstr') { parts.push(this.c.t === 'str' ? { k: 'Lit', v: this.c.v, line } : fstring(this.c.v, line)); this.p++; }
        return parts.length === 1 ? parts[0] : { k: 'FStr', a: parts, line };
      }
      if (c.t === 'name') { this.p++; return { k: 'Name', n: c.v, line }; }
      if (c.t === 'kw') {
        if (c.v === 'True' || c.v === 'False') { this.p++; return { k: 'Lit', v: c.v === 'True', line }; }
        if (c.v === 'None') { this.p++; return { k: 'Lit', v: null, line }; }
        this.err(`Python did not expect "${c.v}" here`);
      }
      if (this.eat('(')) {
        if (this.eat(')')) return { k: 'Tuple', a: [], line };
        const v = this.expr(); if (this.is('for')) { const r = this.comp('List', v, null, line); this.need(')'); return r; }
        if (this.is(',')) { const a = [v]; while (this.eat(',')) { if (this.is(')')) break; a.push(this.expr()); } this.need(')'); return { k: 'Tuple', a, line }; }
        this.need(')', 'expected ) here'); return v;
      }
      if (this.eat('[')) {
        const a = []; if (this.eat(']')) return { k: 'List', a, line };
        a.push(this.expr()); if (this.is('for')) { const r = this.comp('List', a[0], null, line); this.need(']'); return r; }
        while (this.eat(',')) { if (this.is(']')) break; a.push(this.expr()); } this.need(']', 'expected a comma or ] here'); return { k: 'List', a, line };
      }
      if (this.eat('{')) {
        if (this.eat('}')) return { k: 'Dict', a: [], line };
        const f = this.expr();
        if (this.eat(':')) {
          const v = this.expr(); if (this.is('for')) { const r = this.comp('Dict', v, f, line); this.need('}'); return r; }
          const a = [[f, v]]; while (this.eat(',')) { if (this.is('}')) break; const k = this.expr(); this.need(':'); a.push([k, this.expr()]); } this.need('}', 'expected a comma or } here'); return { k: 'Dict', a, line };
        }
        const a = [f]; while (this.eat(',')) { if (this.is('}')) break; a.push(this.expr()); } this.need('}'); return { k: 'Set', a, line };
      }
      if (c.t === 'nl' || c.t === 'end') this.err('this line stops too early', 'Something is missing at the end.');
      if (c.v === '=') this.err('a single = saves a value', 'Use two equals signs (==) to check whether the values match.');
      this.err(`Python did not expect "${c.v}" here`);
    }
  }
  function fstring(s, line) {
    const a = []; let i = 0, lit = '';
    while (i < s.length) {
      if (s[i] === '{' && s[i + 1] === '{') { lit += '{'; i += 2; continue; }
      if (s[i] === '}' && s[i + 1] === '}') { lit += '}'; i += 2; continue; }
      if (s[i] === '{') {
        let d = 0, j = i + 1, q = null, col = -1;
        for (; j < s.length; j++) {
          const c = s[j]; if (q) { if (c === q) q = null; continue; }
          if (c === '"' || c === "'") q = c; else if ('([{'.includes(c)) d++; else if (c === '}' && d === 0) break; else if (')]}'.includes(c)) d--; else if (c === ':' && d === 0 && col < 0) col = j;
        }
        if (j >= s.length) throw new PyErr('SyntaxError', 'a { in this f-string is never closed', line);
        if (lit) { a.push({ k: 'Lit', v: lit, line }); lit = ''; }
        const p = new Parser(tokenize(s.slice(i + 1, col < 0 ? j : col), line)); const e = p.exprList();
        a.push({ k: 'Fmt', v: e, spec: col < 0 ? '' : s.slice(col + 1, j), line }); i = j + 1; continue;
      }
      lit += s[i++];
    }
    if (lit) a.push({ k: 'Lit', v: lit, line });
    return { k: 'FStr', a, line };
  }
  function locals(body, ps) {
    const s = new Set(ps), g = new Set();
    const tg = t => { if (t.k === 'Name') s.add(t.n); else if (t.k === 'Tuple' || t.k === 'List') t.a.forEach(tg); };
    (function walk(b) { (b || []).forEach(n => { if (n.k === 'Assign') n.tg.forEach(tg); else if (n.k === 'Aug') tg(n.t); else if (n.k === 'For') { tg(n.tg); walk(n.b); } else if (n.k === 'While') walk(n.b); else if (n.k === 'If') { walk(n.b); walk(n.e); } else if (n.k === 'Def') s.add(n.name); else if (n.k === 'Global') n.a.forEach(x => g.add(x)); }); })(body);
    g.forEach(x => s.delete(x)); s.globals = g; return s;
  }

  /* ---------- values ---------- */
  const isNum = v => typeof v === 'bigint' || typeof v === 'number' || typeof v === 'boolean';
  const num = v => typeof v === 'boolean' ? (v ? 1n : 0n) : v;
  function truth(v) {
    if (v === null || v === false || v === 0n || v === 0 || v === '') return false;
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof Tuple) return v.a.length > 0;
    if (v instanceof Dict || v instanceof PSet) return v.m.size > 0;
    return true;
  }
  function eq(a, b) {
    if (isNum(a) && isNum(b)) return num(a) == num(b); // eslint-disable-line eqeqeq
    if (a instanceof Tuple && b instanceof Tuple) return eq(a.a, b.a);
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => eq(x, b[i]));
    if (a instanceof Dict && b instanceof Dict) return a.m.size === b.m.size && a.keys().every(k => b.has(k) && eq(a.get(k), b.get(k)));
    if (a instanceof PSet && b instanceof PSet) return a.m.size === b.m.size && a.list().every(k => b.has(k));
    return a === b;
  }
  function lt(a, b, op) {
    if (isNum(a) && isNum(b)) return num(a) < num(b);
    if (typeof a === 'string' && typeof b === 'string') return a < b;
    if (a instanceof Tuple && b instanceof Tuple) { a = a.a; b = b.a; }
    if (Array.isArray(a) && Array.isArray(b)) {
      for (let i = 0; i < Math.min(a.length, b.length); i++) if (!eq(a[i], b[i])) return lt(a[i], b[i], op);
      return a.length < b.length;
    }
    throw new PyErr('TypeError', `'${op || '<'}' cannot compare ${tname(a)} with ${tname(b)}`, undefined, 'Both sides must be the same kind of value. int("22") turns text into a number.');
  }
  function fstr(v) { if (Number.isInteger(v) && Math.abs(v) < 1e16) return v.toFixed(1); return v === Infinity ? 'inf' : v === -Infinity ? '-inf' : String(v); }
  function str(v) { return typeof v === 'string' ? v : repr(v); }
  function repr(v, d) {
    d = d || 0; if (d > 6) return '...';
    switch (typeof v) {
      case 'string': { const q = v.includes("'") && !v.includes('"') ? '"' : "'"; return q + v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').split(q).join('\\' + q).replace(/[\x00-\x1f\x7f]/g, c => '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0')) + q; }
      case 'bigint': return v.toString(); case 'number': return fstr(v); case 'boolean': return v ? 'True' : 'False';
    }
    if (v === null) return 'None';
    if (Array.isArray(v)) return '[' + v.map(x => repr(x, d + 1)).join(', ') + ']';
    if (v instanceof Tuple) return '(' + v.a.map(x => repr(x, d + 1)).join(', ') + (v.a.length === 1 ? ',)' : ')');
    if (v instanceof Dict) return '{' + [...v.m.values()].map(e => repr(e[0], d + 1) + ': ' + repr(e[1], d + 1)).join(', ') + '}';
    if (v instanceof PSet) return v.m.size ? '{' + v.list().map(x => repr(x, d + 1)).join(', ') + '}' : 'set()';
    return `<function ${v.name || 'lambda'}>`;
  }
  function iter(v) {
    if (Array.isArray(v)) return v; if (typeof v === 'string') return [...v]; if (v instanceof Tuple) return v.a;
    if (v instanceof Dict) return v.keys(); if (v instanceof PSet) return v.list();
    throw new PyErr('TypeError', `'${tname(v)}' object is not iterable`, undefined, typeof v === 'bigint' ? 'To count, loop over range(n).' : 'You can loop over lists, text, dicts and ranges.');
  }
  function toJS(v) {
    if (typeof v === 'bigint') return v <= BigInt(Number.MAX_SAFE_INTEGER) && v >= -BigInt(Number.MAX_SAFE_INTEGER) ? Number(v) : v;
    if (Array.isArray(v)) return v.map(toJS); if (v instanceof Tuple) return v.a.map(toJS); if (v instanceof PSet) return v.list().map(toJS);
    if (v instanceof Dict) { const o = Object.create(null); v.m.forEach(e => { o[str(e[0])] = toJS(e[1]); }); return o; }
    return v;
  }
  function fromJS(v) {
    if (v === undefined || v === null) return null;
    if (typeof v === 'number') return Number.isInteger(v) ? BigInt(v) : v;
    if (Array.isArray(v)) return v.map(fromJS); if (v instanceof Float) return v.v;
    if (typeof v === 'object' && !(v instanceof Dict) && !(v instanceof Tuple) && !(v instanceof PSet) && !(v instanceof Builtin)) { const d = new Dict(); Object.keys(v).forEach(k => d.set(k, fromJS(v[k]))); return d; }
    return v;
  }
  class Float { constructor(v) { this.v = v; } }

  function arith(op, a, b) {
    if (isNum(a) && isNum(b)) {
      a = num(a); b = num(b); const I = typeof a === 'bigint' && typeof b === 'bigint';
      if (['/', '//', '%'].includes(op) && b == 0) throw new PyErr('ZeroDivisionError', 'you cannot divide by zero'); // eslint-disable-line eqeqeq
      if (I) switch (op) {
        case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return Number(a) / Number(b);
        case '//': { const q = a / b; return a % b !== 0n && (a < 0n) !== (b < 0n) ? q - 1n : q; }
        case '%': { const r = a % b; return r !== 0n && (r < 0n) !== (b < 0n) ? r + b : r; }
        case '**': if (b < 0n) return Number(a) ** Number(b); if (b > 4096n) throw new PyErr('OverflowError', 'that power is too big for this console', undefined, 'pow(base, exponent, modulus) keeps the number small.'); return a ** b;
        case '&': return a & b; case '|': return a | b; case '^': return a ^ b;
        case '<<': if (b < 0n || b > 4096n) throw new PyErr('ValueError', 'cannot shift by that many places'); return a << b;
        case '>>': if (b < 0n) throw new PyErr('ValueError', 'negative shift count'); return a >> b;
      }
      const x = Number(a), y = Number(b);
      switch (op) {
        case '+': return x + y; case '-': return x - y; case '*': return x * y; case '/': return x / y; case '//': return Math.floor(x / y);
        case '%': return x - y * Math.floor(x / y); case '**': return x ** y;
      }
    }
    if (op === '+') {
      if (typeof a === 'string' && typeof b === 'string') return a + b;
      if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
      if (a instanceof Tuple && b instanceof Tuple) return new Tuple(a.a.concat(b.a));
      if (typeof a === 'string' || typeof b === 'string') throw new PyErr('TypeError', `cannot join ${tname(a)} and ${tname(b)} with +`, undefined, 'Turn the number into text first: "10.0.0." + str(5)');
    }
    if (op === '*') {
      if (isNum(a)) [a, b] = [b, a];
      if (typeof b === 'bigint') { const n = Math.max(0, Math.min(10000, Number(b))); if (typeof a === 'string') return a.repeat(n); if (Array.isArray(a)) { let r = []; for (let i = 0; i < n; i++) r = r.concat(a); return r; } }
    }
    if ((op === '-' || op === '&' || op === '|') && a instanceof PSet && b instanceof PSet) return op === '-' ? new PSet(a.list().filter(x => !b.has(x))) : op === '&' ? new PSet(a.list().filter(x => b.has(x))) : new PSet(a.list().concat(b.list()));
    throw new PyErr('TypeError', `cannot use ${op} on ${tname(a)} and ${tname(b)}`);
  }
  function fmt(v, spec) {
    if (!spec) return str(v);
    const m = /^(?:(.)?([<>^=]))?([+ ])?(#)?(0)?(\d+)?(,)?(?:\.(\d+))?([bcdeEfFgGosxX%])?$/.exec(spec);
    if (!m) throw new PyErr('ValueError', `bad format "${spec}"`);
    let [, fill, al, sign, alt, zero, width, comma, prec, ty] = m, s;
    if (isNum(v) && ty !== 's') {
      v = num(v); const neg = v < 0; const abs = neg ? -v : v;
      if (ty && 'boxX'.includes(ty)) { if (typeof v !== 'bigint') throw new PyErr('ValueError', `format ${ty} needs a whole number`); s = abs.toString({ b: 2, o: 8, x: 16, X: 16 }[ty]); if (ty === 'X') s = s.toUpperCase(); if (alt) s = '0' + ty + s; }
      else if (ty === '%') s = (Number(abs) * 100).toFixed(prec === undefined ? 6 : +prec) + '%';
      else if (ty === 'f' || ty === 'F' || (prec !== undefined && ty !== 'd')) s = Number(abs).toFixed(prec === undefined ? 6 : +prec);
      else s = str(abs);
      if (comma) s = s.replace(/^\d+/, x => x.replace(/\B(?=(\d{3})+$)/g, ','));
      const sg = neg ? '-' : sign === '+' ? '+' : sign === ' ' ? ' ' : '';
      if (zero && !al) return sg + s.padStart(+width - sg.length, '0'); s = sg + s; al = al || '>';
    } else { s = str(v); if (prec !== undefined) s = s.slice(0, +prec); al = al || '<'; }
    const w = +(width || 0); fill = fill || ' '; if (s.length >= w) return s;
    if (al === '<') return s.padEnd(w, fill); if (al === '^') { const l = Math.floor((w - s.length) / 2); return s.padStart(s.length + l, fill).padEnd(w, fill); } return s.padStart(w, fill);
  }

  /* ---------- interpreter ---------- */
  class Env {
    constructor(parent, locals, root) { this.v = new Map(); this.parent = parent; this.locals = locals || null; this.root = root || this; }
    get(n) { for (let e = this; e; e = e.parent) { if (e.v.has(n)) return e.v.get(n); if (e.locals && e.locals.has(n)) return UNB; } return undefined; }
    set(n, v) { if (this.locals && this.locals.globals && this.locals.globals.has(n)) this.root.v.set(n, v); else this.v.set(n, v); }
  }
  const UNB = Symbol('unbound');

  class Interp {
    constructor(src, opt) {
      opt = opt || {}; this.max = opt.max || 400000; this.steps = 0; this.depth = 0; this.print = opt.print || (() => { });
      this.g = new Env(null, null); this.base = new Set();
      const B = builtins(this); Object.keys(B).forEach(k => { this.g.v.set(k, B[k]); this.base.add(k); });
      const vars = opt.vars || {}; Object.keys(vars).forEach(k => this.g.v.set(k, fromJS(vars[k])));
      const tools = opt.tools || {}; Object.keys(tools).forEach(k => this.g.v.set(k, new Builtin(k, tools[k], true)));
      this.start = new Map(this.g.v); this.env = this.g;
      this.ast = new Parser(tokenize(clean(src))).program();
    }
    tick(line) { if (++this.steps > this.max) throw new PyErr('TimeoutError', 'this code has been running for a very long time', line, 'A while loop probably never ends. Make sure something inside it changes the condition.'); }
    *run() { const r = yield* this.block(this.ast, this.g); if (r && r.ret !== undefined) throw new PyErr('SyntaxError', 'return only works inside a function', r.line); if (r) throw new PyErr('SyntaxError', 'break and continue only work inside a loop', r.line); }
    *block(b, env) { for (const s of b) { const r = yield* this.stmt(s, env); if (r) return r; } return null; }
    *stmt(n, env) {
      try {
        this.tick(n.line); this.env = env; yield { line: n.line };
        switch (n.k) {
          case 'Expr': yield* this.ev(n.v, env); return null;
          case 'Assign': { const v = yield* this.ev(n.v, env); for (const t of n.tg) yield* this.store(t, v, env); return null; }
          case 'Aug': {
            const cur = yield* this.ev(n.t, env), v = yield* this.ev(n.v, env);
            if (n.op === '+' && Array.isArray(cur)) { iter(v).forEach(x => cur.push(x)); return null; }
            yield* this.store(n.t, arith(n.op, cur, v), env); return null;
          }
          case 'If': if (truth(yield* this.ev(n.t, env))) return yield* this.block(n.b, env); return n.e ? yield* this.block(n.e, env) : null;
          case 'While': while (truth(yield* this.ev(n.t, env))) { const r = yield* this.block(n.b, env); if (r) { if (r.brk) break; if (!r.cont) return r; } this.tick(n.line); yield { line: n.line }; } return null;
          case 'For': {
            const it = yield* this.ev(n.it, env), seq = iter(it); let first = true;
            for (let i = 0; i < seq.length; i++) { if (!first) { this.tick(n.line); yield { line: n.line }; } first = false; yield* this.store(n.tg, seq[i], env); const r = yield* this.block(n.b, env); if (r) { if (r.brk) break; if (!r.cont) return r; } }
            return null;
          }
          case 'Def': { const ds = []; for (const d of n.ds) ds.push(d ? yield* this.ev(d, env) : undefined); env.set(n.name, new Fn({ name: n.name, ps: n.ps, ds, b: n.b, env, locals: n.locals })); return null; }
          case 'Return': return { ret: n.v ? yield* this.ev(n.v, env) : null, line: n.line };
          case 'Break': return { brk: true, line: n.line };
          case 'Continue': return { cont: true, line: n.line };
        }
        return null;
      } catch (e) {
        if (e instanceof PyErr && !e.line) e.line = n.line;
        if (e instanceof RangeError) throw new PyErr('RecursionError', 'this function keeps calling itself without stopping', n.line);
        throw e;
      }
    }
    *store(t, v, env) {
      if (t.k === 'Name') { env.set(t.n, v); return; }
      if (t.k === 'Index') {
        const o = yield* this.ev(t.o, env), i = yield* this.ev(t.i, env);
        if (o instanceof Dict) { o.set(i, v); return; }
        if (Array.isArray(o)) { o[this.idx(i, o.length)] = v; return; }
        throw new PyErr('TypeError', `cannot change items of a ${tname(o)}`);
      }
      const a = iter(v); if (a.length !== t.a.length) throw new PyErr('ValueError', `expected ${t.a.length} values to unpack but got ${a.length}`, t.line, 'print() the value first to see how many parts it has.');
      for (let i = 0; i < a.length; i++) yield* this.store(t.a[i], a[i], env);
    }
    idx(i, len) {
      if (typeof i === 'boolean') i = num(i); if (typeof i !== 'bigint') throw new PyErr('TypeError', `list positions must be whole numbers, not ${tname(i)}`);
      let k = Number(i); if (k < 0) k += len; if (k < 0 || k >= len) throw new PyErr('IndexError', `position ${i} does not exist: there are ${len} items`, undefined, 'Counting starts at 0, so the last item is at len - 1.'); return k;
    }
    *args(n, env) { const a = [], kw = {}; for (const x of n.a) a.push(yield* this.ev(x, env)); for (const [k, x] of n.kw) kw[k] = yield* this.ev(x, env); return [a, kw]; }
    *call(f, a, kw, line) {
      if (f instanceof Builtin) return f.gen ? yield* f.fn(a, kw || {}, this) : f.fn(a, kw || {}, this);
      if (!(f instanceof Fn)) throw new PyErr('TypeError', `'${tname(f)}' object is not callable`, line, 'Only functions can have brackets after them.');
      if (++this.depth > 120) throw new PyErr('RecursionError', 'this function keeps calling itself without stopping', line);
      const env = new Env(f.env, f.locals, this.g);
      if (a.length > f.ps.length) throw new PyErr('TypeError', `${f.name}() takes ${f.ps.length} value${f.ps.length === 1 ? '' : 's'} but got ${a.length}`, line);
      f.ps.forEach((p, i) => { let v = i < a.length ? a[i] : undefined; if (kw && p in kw) v = kw[p]; if (v === undefined) v = f.ds[i]; if (v === undefined) throw new PyErr('TypeError', `${f.name}() is missing a value for "${p}"`, line); env.v.set(p, v); });
      let r; if (f.v) r = yield* this.ev(f.v, env); else { const s = yield* this.block(f.b, env); r = s && s.ret !== undefined ? s.ret : null; }
      this.depth--; return r;
    }
    fn(name) { const f = this.g.v.get(name); return f instanceof Fn ? f : null; }
    lookup(n, env) {
      const v = env.get(n.n);
      if (v === UNB) throw new PyErr('UnboundLocalError', `"${n.n}" is used before it gets a value inside this function`, n.line);
      if (v === undefined) {
        const near = suggest(n.n, this.names(env));
        const py = { 'true': 'True', 'false': 'False', 'none': 'None', 'null': 'None' }[n.n];
        throw new PyErr('NameError', `Python does not know the name "${n.n}"`, n.line, py ? `Python spells it ${py}.` : near ? `Did you mean ${near}?` : 'If it is text, put it in quotes. If it is a variable, set it first.');
      } return v;
    }
    names(env) { const s = []; for (let e = env; e; e = e.parent) s.push(...e.v.keys()); return s.filter(n => !this.base.has(n)).concat([...this.base]); }
    *ev(n, env) {
      switch (n.k) {
        case 'Lit': return n.v;
        case 'Name': return this.lookup(n, env);
        case 'FStr': { let s = ''; for (const p of n.a) s += p.k === 'Lit' ? p.v : p.k === 'Fmt' ? fmt(yield* this.ev(p.v, env), p.spec) : yield* this.ev(p, env); return s; }
        case 'List': { const a = []; for (const x of n.a) a.push(yield* this.ev(x, env)); return a; }
        case 'Tuple': { const a = []; for (const x of n.a) a.push(yield* this.ev(x, env)); return new Tuple(a); }
        case 'Set': { const a = new PSet(); for (const x of n.a) a.add(yield* this.ev(x, env)); return a; }
        case 'Dict': { const d = new Dict(); for (const [k, v] of n.a) d.set(yield* this.ev(k, env), yield* this.ev(v, env)); return d; }
        case 'Lambda': { const ds = []; for (const d of n.ds) ds.push(d ? yield* this.ev(d, env) : undefined); return new Fn({ name: 'lambda', ps: n.ps, ds, v: n.v, env, locals: new Set(n.ps) }); }
        case 'Tern': return truth(yield* this.ev(n.t, env)) ? yield* this.ev(n.a, env) : yield* this.ev(n.b, env);
        case 'Or': { const l = yield* this.ev(n.l, env); return truth(l) ? l : yield* this.ev(n.r, env); }
        case 'And': { const l = yield* this.ev(n.l, env); return truth(l) ? yield* this.ev(n.r, env) : l; }
        case 'Not': return !truth(yield* this.ev(n.v, env));
        case 'Un': { const v = num(yield* this.ev(n.v, env)); if (typeof v !== 'bigint' && typeof v !== 'number') throw new PyErr('TypeError', `cannot use ${n.op} on ${tname(v)}`, n.line); return n.op === '-' ? -v : n.op === '~' ? ~v : v; }
        case 'Bin': return arith(n.op, yield* this.ev(n.l, env), yield* this.ev(n.r, env));
        case 'Cmp': { let l = yield* this.ev(n.l, env); for (const [op, rn] of n.ops) { const r = yield* this.ev(rn, env); if (!this.cmp(op, l, r)) return false; l = r; } return true; }
        case 'Call': {
          if (n.f.k === 'Attr') { const o = yield* this.ev(n.f.o, env), [a, kw] = yield* this.args(n, env); return yield* this.method(o, n.f.n, a, kw, n.line); }
          const f = yield* this.ev(n.f, env), [a, kw] = yield* this.args(n, env); return yield* this.call(f, a, kw, n.line);
        }
        case 'Attr': { const o = yield* this.ev(n.o, env); if (o instanceof Dict && o.has(n.n)) throw new PyErr('AttributeError', `use square brackets to read from a dict`, n.line, `Write ["${n.n}"] instead of .${n.n}`); throw new PyErr('AttributeError', `.${n.n} needs brackets after it to run`, n.line, `Write .${n.n}()`); }
        case 'Index': {
          const o = yield* this.ev(n.o, env), i = yield* this.ev(n.i, env);
          if (o instanceof Dict) { const v = o.get(i); if (v === undefined) throw new PyErr('KeyError', `${repr(i)} is not a key in this dict`, n.line, 'The keys are: ' + o.keys().slice(0, 8).map(k => repr(k)).join(', ')); return v; }
          if (Array.isArray(o)) return o[this.idx(i, o.length)]; if (o instanceof Tuple) return o.a[this.idx(i, o.a.length)];
          if (typeof o === 'string') return o[this.idx(i, o.length)];
          throw new PyErr('TypeError', `a ${tname(o)} cannot be read with [ ]`, n.line, o === null ? 'This value is None. Check for None before you use it.' : undefined);
        }
        case 'Slice': {
          const o = yield* this.ev(n.o, env), g = function* (x) { return x ? Number(num(yield* this.ev(x, env))) : null; }.bind(this);
          const a = yield* g(n.a), b = yield* g(n.b), s = (yield* g(n.s)) || 1; const src = typeof o === 'string' ? o : o instanceof Tuple ? o.a : o;
          if (typeof src !== 'string' && !Array.isArray(src)) throw new PyErr('TypeError', `a ${tname(o)} cannot be sliced`, n.line);
          const L = src.length, nz = (x, d) => x === null ? d : x < 0 ? Math.max(s < 0 ? -1 : 0, x + L) : Math.min(s < 0 ? L - 1 : L, x), out = [];
          if (s > 0) for (let i = nz(a, 0); i < nz(b, L); i += s) out.push(src[i]); else for (let i = nz(a, L - 1); i > nz(b, -1); i += s) out.push(src[i]);
          return typeof o === 'string' ? out.join('') : o instanceof Tuple ? new Tuple(out) : out;
        }
        case 'Comp': {
          const e2 = new Env(env, null, this.g), out = n.kind === 'Dict' ? new Dict() : []; const self = this;
          yield* (function* go(d) {
            if (d === n.gens.length) { if (n.kind === 'Dict') out.set(yield* self.ev(n.key, e2), yield* self.ev(n.v, e2)); else out.push(yield* self.ev(n.v, e2)); return; }
            const G = n.gens[d]; for (const x of iter(yield* self.ev(G.it, e2))) { self.tick(n.line); yield* self.store(G.tg, x, e2); let ok = true; for (const c of G.ifs) if (!truth(yield* self.ev(c, e2))) { ok = false; break; } if (ok) yield* go(d + 1); }
          })(0); return out;
        }
      }
      throw new PyErr('SyntaxError', 'this is not supported here', n.line);
    }
    cmp(op, l, r) {
      switch (op) {
        case '==': return eq(l, r); case '!=': return !eq(l, r); case 'is': return l === r || (l !== null && r !== null && isNum(l) && isNum(r) && eq(l, r)); case 'is not': return !this.cmp('is', l, r);
        case '<': return lt(l, r, op); case '>': return lt(r, l, op); case '<=': return !lt(r, l, op); case '>=': return !lt(l, r, op);
        case 'in': case 'not in': {
          let v; if (typeof r === 'string') { if (typeof l !== 'string') throw new PyErr('TypeError', `can only look for text inside text, not ${tname(l)}`); v = r.includes(l); }
          else if (r instanceof Dict || r instanceof PSet) v = r.has(l); else v = iter(r).some(x => eq(x, l)); return op === 'in' ? v : !v;
        }
      }
    }
    *sorted(a, kw) {
      const ks = []; for (const x of a) ks.push(kw.key ? yield* this.call(kw.key, [x]) : x);
      const ix = a.map((_, i) => i), rev = kw.reverse !== undefined && truth(kw.reverse);
      ix.sort((i, j) => { const c = lt(ks[i], ks[j]) ? -1 : lt(ks[j], ks[i]) ? 1 : 0; return rev ? -c : c; }); return ix.map(i => a[i]);
    }
    *method(o, m, a, kw, line) {
      const no = () => { const names = METHODS[tname(o)] || []; const s = suggest(m, names); throw new PyErr('AttributeError', `a ${tname(o)} has no .${m}()`, line, s ? `Did you mean .${s}()?` : names.length ? 'It has: ' + names.join(', ') : undefined); };
      const S = (i, d) => { const v = a[i]; if (v === undefined) { if (d !== undefined) return d; throw new PyErr('TypeError', `.${m}() needs a value in its brackets`, line); } if (typeof v !== 'string') throw new PyErr('TypeError', `.${m}() needs text, not ${tname(v)}`, line); return v; };
      if (typeof o === 'string') switch (m) {
        case 'split': { if (a[0] === undefined || a[0] === null) return o.trim() === '' ? [] : o.trim().split(/\s+/); const sep = S(0); if (!sep) throw new PyErr('ValueError', 'empty separator', line); const p = o.split(sep); if (a[1] !== undefined) { const k = Number(a[1]); if (k >= 0 && p.length > k + 1) return p.slice(0, k).concat(p.slice(k).join(sep)); } return p; }
        case 'splitlines': return o.split('\n'); case 'strip': { const c = a.length ? S(0) : null; return trim(o, c, 3); } case 'lstrip': return trim(o, a.length ? S(0) : null, 1); case 'rstrip': return trim(o, a.length ? S(0) : null, 2);
        case 'lower': return o.toLowerCase(); case 'upper': return o.toUpperCase(); case 'title': return o.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()); case 'capitalize': return o.charAt(0).toUpperCase() + o.slice(1).toLowerCase();
        case 'startswith': case 'endswith': { const t = a[0] instanceof Tuple ? a[0].a : [S(0)]; return t.some(x => m === 'startswith' ? o.startsWith(x) : o.endsWith(x)); }
        case 'replace': return o.split(S(0)).join(S(1)); case 'join': return iter(a[0]).map(x => { if (typeof x !== 'string') throw new PyErr('TypeError', `join() needs a list of text, but found ${tname(x)}`, line); return x; }).join(o);
        case 'find': return BigInt(o.indexOf(S(0))); case 'index': { const i = o.indexOf(S(0)); if (i < 0) throw new PyErr('ValueError', 'text not found', line); return BigInt(i); } case 'count': return BigInt(o.split(S(0)).length - 1);
        case 'isdigit': return /^\d+$/.test(o); case 'isalpha': return /^[A-Za-z]+$/.test(o); case 'isalnum': return /^[A-Za-z0-9]+$/.test(o); case 'isupper': return /[A-Z]/.test(o) && !/[a-z]/.test(o); case 'islower': return /[a-z]/.test(o) && !/[A-Z]/.test(o);
        case 'zfill': return o.padStart(Number(a[0]), '0'); case 'ljust': return o.padEnd(Number(a[0]), a[1] || ' '); case 'rjust': return o.padStart(Number(a[0]), a[1] || ' ');
        default: no();
      }
      if (Array.isArray(o)) switch (m) {
        case 'append': if (a.length !== 1) throw new PyErr('TypeError', '.append() takes exactly one value', line); o.push(a[0]); return null; case 'extend': iter(a[0]).slice().forEach(x => o.push(x)); return null;
        case 'pop': { if (!o.length) throw new PyErr('IndexError', 'the list is empty, there is nothing to pop', line); return o.splice(a.length ? this.idx(a[0], o.length) : o.length - 1, 1)[0]; }
        case 'insert': o.splice(Number(a[0]), 0, a[1]); return null; case 'remove': { const i = o.findIndex(x => eq(x, a[0])); if (i < 0) throw new PyErr('ValueError', `${repr(a[0])} is not in the list`, line); o.splice(i, 1); return null; }
        case 'index': { const i = o.findIndex(x => eq(x, a[0])); if (i < 0) throw new PyErr('ValueError', `${repr(a[0])} is not in the list`, line); return BigInt(i); } case 'count': return BigInt(o.filter(x => eq(x, a[0])).length);
        case 'reverse': o.reverse(); return null; case 'copy': return o.slice(); case 'clear': o.length = 0; return null; case 'sort': { const s = yield* this.sorted(o, kw); s.forEach((x, i) => { o[i] = x; }); return null; } default: no();
      }
      if (o instanceof Dict) switch (m) {
        case 'get': { const v = o.get(a[0]); return v === undefined ? (a.length > 1 ? a[1] : null) : v; } case 'keys': return o.keys(); case 'values': return o.values(); case 'items': return o.items(); case 'copy': { const d = new Dict(); o.m.forEach(e => d.set(e[0], e[1])); return d; }
        case 'pop': { const v = o.get(a[0]); if (v === undefined) { if (a.length > 1) return a[1]; throw new PyErr('KeyError', `${repr(a[0])} is not a key in this dict`, line); } o.del(a[0]); return v; }
        case 'setdefault': { if (!o.has(a[0])) o.set(a[0], a.length > 1 ? a[1] : null); return o.get(a[0]); } case 'update': a[0].m.forEach(e => o.set(e[0], e[1])); return null; default: no();
      }
      if (o instanceof PSet) switch (m) {
        case 'add': o.add(a[0]); return null; case 'discard': o.del(a[0]); return null; case 'remove': if (!o.del(a[0])) throw new PyErr('KeyError', repr(a[0]), line); return null;
        case 'union': return new PSet(o.list().concat(iter(a[0]))); case 'intersection': { const b = new PSet(iter(a[0])); return new PSet(o.list().filter(x => b.has(x))); } case 'difference': { const b = new PSet(iter(a[0])); return new PSet(o.list().filter(x => !b.has(x))); } default: no();
      }
      if (o instanceof Tuple) switch (m) { case 'index': return BigInt(o.a.findIndex(x => eq(x, a[0]))); case 'count': return BigInt(o.a.filter(x => eq(x, a[0])).length); default: no(); }
      if (o === null) throw new PyErr('AttributeError', `this value is None, so .${m}() cannot run on it`, line, 'The tool before it probably found nothing.');
      no();
    }
  }
  function trim(s, c, side) { const h = x => c === null ? /\s/.test(x) : c.includes(x); let a = 0, b = s.length; if (side & 1) while (a < b && h(s[a])) a++; if (side & 2) while (b > a && h(s[b - 1])) b--; return s.slice(a, b); }
  const METHODS = {
    str: 'split strip lower upper startswith endswith replace join find count isdigit'.split(' '), list: 'append pop remove insert extend sort reverse index count copy'.split(' '),
    dict: 'get keys values items pop setdefault update'.split(' '), set: 'add remove discard union intersection difference'.split(' ')
  };
  function suggest(n, names) {
    let best = null, bd = 3; const a = n.toLowerCase();
    names.forEach(x => { const d = lev(a, x.toLowerCase()); if (d < bd && d < Math.max(2, n.length * 0.5 + 0.5)) { bd = d; best = x; } }); return best;
  }
  function lev(a, b) { if (Math.abs(a.length - b.length) > 3) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }

  function builtins(I) {
    const B = {}, def = (n, f, g) => { B[n] = new Builtin(n, f, g); }; const E = (t, m, tip) => { throw new PyErr(t, m, undefined, tip); };
    const one = (a, n) => { if (a.length !== 1) E('TypeError', `${n}() takes one value, but got ${a.length}`); return a[0]; };
    def('print', (a, kw) => { I.print(a.map(str).join(kw.sep !== undefined ? kw.sep : ' ')); return null; });
    def('len', a => { const v = one(a, 'len'); if (typeof v === 'string' || Array.isArray(v)) return BigInt(v.length); if (v instanceof Tuple) return BigInt(v.a.length); if (v instanceof Dict || v instanceof PSet) return BigInt(v.m.size); E('TypeError', `a ${tname(v)} has no length`); });
    def('range', a => {
      a = a.map(num); if (!a.length || a.length > 3 || a.some(x => typeof x !== 'bigint')) E('TypeError', 'range() needs whole numbers', 'range(5) counts 0 to 4. range(1, 6) counts 1 to 5.');
      const [s, e, t] = a.length === 1 ? [0n, a[0], 1n] : [a[0], a[1], a[2] === undefined ? 1n : a[2]]; if (t === 0n) E('ValueError', 'range() step cannot be 0'); const o = [];
      for (let i = s; t > 0n ? i < e : i > e; i += t) { o.push(i); if (o.length > 200000) E('ValueError', 'that range is too long for this console'); } return o;
    });
    def('str', a => a.length ? str(a[0]) : ''); def('repr', a => repr(a[0])); def('bool', a => a.length ? truth(a[0]) : false);
    def('int', a => {
      const v = a.length ? a[0] : 0n; if (isNum(v)) return typeof v === 'number' ? BigInt(Math.trunc(v)) : num(v);
      if (typeof v === 'string') { const b = a[1] === undefined ? 10 : Number(a[1]); const s = v.trim().toLowerCase().replace(/^0x/, b === 16 ? '' : '0x').replace(/^0b/, b === 2 ? '' : '0b'); const n = parseInt(s, b); if (!s || Number.isNaN(n) || !new RegExp('^-?[0-9a-z]+$').test(s) || [...s.replace('-', '')].some(c => Number.isNaN(parseInt(c, b)))) E('ValueError', `cannot turn ${repr(v)} into a whole number`); if (b === 10) return BigInt(s); const g = [...s.replace('-', '')].reduce((t, c) => t * BigInt(b) + BigInt(parseInt(c, b)), 0n); return s[0] === '-' ? -g : g; }
      E('TypeError', `int() cannot use a ${tname(v)}`);
    });
    def('float', a => { const v = a[0]; if (isNum(v)) return Number(num(v)); const n = parseFloat(v); if (typeof v !== 'string' || Number.isNaN(n)) E('ValueError', `cannot turn ${repr(v)} into a number`); return n; });
    def('abs', a => { const v = num(one(a, 'abs')); return v < 0 ? -v : v; }); def('ord', a => { if (typeof a[0] !== 'string' || a[0].length !== 1) E('TypeError', 'ord() needs exactly one character'); return BigInt(a[0].charCodeAt(0)); });
    def('chr', a => { if (typeof a[0] !== 'bigint' || a[0] < 0n || a[0] > 65535n) E('ValueError', 'chr() needs a whole number from 0 up'); return String.fromCharCode(Number(a[0])); });
    def('hex', a => { const v = num(a[0]); return (v < 0n ? '-' : '') + '0x' + (v < 0n ? -v : v).toString(16); }); def('bin', a => { const v = num(a[0]); return (v < 0n ? '-' : '') + '0b' + (v < 0n ? -v : v).toString(2); });
    def('sum', a => iter(a[0]).reduce((x, y) => arith('+', x, y), a[1] === undefined ? 0n : a[1])); def('round', a => { const v = num(a[0]); if (a[1] === undefined) { if (typeof v === 'bigint') return v; const f = Math.floor(v), d = v - f; return BigInt(d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f); } const p = 10 ** Number(a[1]); return Math.round(Number(v) * p) / p; });
    def('any', a => iter(a[0]).some(truth)); def('all', a => iter(a[0]).every(truth)); def('type', a => `<class '${tname(a[0])}'>`);
    def('list', a => a.length ? iter(a[0]).slice() : []); def('tuple', a => new Tuple(a.length ? iter(a[0]).slice() : [])); def('set', a => new PSet(a.length ? iter(a[0]) : []));
    def('dict', a => { const d = new Dict(); if (a[0] instanceof Dict) a[0].m.forEach(e => d.set(e[0], e[1])); else if (a.length) iter(a[0]).forEach(p => { const [k, v] = iter(p); d.set(k, v); }); return d; });
    def('enumerate', a => iter(a[0]).map((x, i) => new Tuple([BigInt(i) + (a[1] === undefined ? 0n : a[1]), x]))); def('reversed', a => iter(a[0]).slice().reverse());
    def('zip', a => { const L = a.map(iter), n = Math.min(...L.map(x => x.length)); return Array.from({ length: n }, (_, i) => new Tuple(L.map(x => x[i]))); });
    def('pow', a => { if (a.length === 2) return arith('**', a[0], a[1]); let [b, e, m] = a.map(num); if ([b, e, m].some(x => typeof x !== 'bigint')) E('TypeError', 'pow() with three values needs whole numbers'); if (m === 0n) E('ValueError', 'pow() modulus cannot be 0'); if (e < 0n) E('ValueError', 'pow() exponent cannot be negative here'); let r = 1n; b = ((b % m) + m) % m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r % m; });
    def('sorted', function* (a, kw) { return yield* I.sorted(iter(a[0]).slice(), kw); }, true);
    const mm = (n, better) => def(n, function* (a, kw) { const s = a.length === 1 ? iter(a[0]) : a; if (!s.length) { if ('default' in kw) return kw.default; E('ValueError', `${n}() was given an empty list`); } let b, bk; for (const x of s) { const k = kw.key ? yield* I.call(kw.key, [x]) : x; if (b === undefined || better(k, bk)) { b = x; bk = k; } } return b; }, true);
    mm('min', (x, y) => lt(x, y)); mm('max', (x, y) => lt(y, x));
    def('input', () => E('RuntimeError', 'input() is not available here', 'Your data is already loaded in variables. See the Task tab.'));
    return B;
  }

  const isValue = v => !(v instanceof Fn) && !(v instanceof Builtin);
  window.Py = { isValue, Interp, PyErr, Tuple, Dict, PSet, Float, tokenize, clean, toJS, fromJS, str, repr, KW };
})();
