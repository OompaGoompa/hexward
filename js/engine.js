/* Hexward engine: the simulated world a contract runs in, plus the runner.
   Everything here is pretend. No tool ever touches a real network. */
(function () {
  'use strict';

  /* Real SHA-256 (FIPS 180-4), so hashes in the game match the ones in real life. */
  const K = [], H0 = [];
  (function () {
    const fr = x => ((x - Math.floor(x)) * 4294967296) | 0; let n = 2, i = 0;
    while (i < 64) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { if (i < 8) H0[i] = fr(Math.pow(n, 1 / 2)); K[i++] = fr(Math.pow(n, 1 / 3)); } n++; }
  })();
  const utf8 = s => Array.from(new TextEncoder().encode(String(s)));
  function shaBytes(bytes) {
    const b = bytes.slice(), bits = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    const hi = Math.floor(bits / 4294967296); [hi, bits >>> 0].forEach(w => b.push(w >>> 24 & 255, w >>> 16 & 255, w >>> 8 & 255, w & 255));
    const h = H0.slice(), w = new Int32Array(64), r = (x, n) => x >>> n | x << 32 - n;
    for (let o = 0; o < b.length; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = b[o + i * 4] << 24 | b[o + i * 4 + 1] << 16 | b[o + i * 4 + 2] << 8 | b[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + (r(a, 7) ^ r(a, 18) ^ a >>> 3) + w[i - 7] + (r(c, 17) ^ r(c, 19) ^ c >>> 10) | 0; }
      let [A, B, C, D, E, F, G, H] = h;
      for (let i = 0; i < 64; i++) { const t1 = H + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + (E & F ^ ~E & G) + K[i] + w[i] | 0, t2 = (r(A, 2) ^ r(A, 13) ^ r(A, 22)) + (A & B ^ A & C ^ B & C) | 0; H = G; G = F; F = E; E = D + t1 | 0; D = C; C = B; B = A; A = t1 + t2 | 0; }
      [A, B, C, D, E, F, G, H].forEach((x, i) => { h[i] = h[i] + x | 0; });
    }
    return h.flatMap(x => [x >>> 24 & 255, x >>> 16 & 255, x >>> 8 & 255, x & 255]);
  }
  const hex = b => b.map(x => x.toString(16).padStart(2, '0')).join(''), sha256 = text => hex(shaBytes(utf8(text)));
  /* Real HMAC-SHA256 (RFC 2104). Key and message are lists of bytes. */
  function hmac(key, msg) {
    if (key.length > 64) key = shaBytes(key); const k = key.concat(Array(64 - key.length).fill(0));
    return shaBytes(k.map(x => x ^ 0x5c).concat(shaBytes(k.map(x => x ^ 0x36).concat(msg))));
  }
  /* base64url without padding, as used inside web tokens (RFC 4648 section 5) */
  const b64u = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => { try { return new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); } catch (e) { return null; } };

  const W = 200, HGT = 132;

  class World {
    constructor(seed) { this.seed = seed; this.s = (seed * 2654435761) >>> 0; this.ents = []; this.links = []; this.vars = {}; this.fx = []; this.d = {}; this.fail = null; this.bot = { x: 22, y: 14 }; this.src = ''; this.calls = 0; }
    rnd() { this.s = (this.s + 0x6D2B79F5) >>> 0; let t = this.s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    int(a, b) { return a + Math.floor(this.rnd() * (b - a + 1)); }
    pick(a) { return a[this.int(0, a.length - 1)]; }
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = this.int(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; }
    sample(a, n) { return this.shuffle(a).slice(0, n); }
    /* entities */
    add(e) { e = Object.assign({ x: 100, y: 60, sprite: 'pc', label: '', info: null, badge: null, dim: false }, e); this.ents.push(e); return e; }
    get(id) { return this.ents.find(e => e.id === id); }
    /* lay a list out in rows; top = leave room for a hub at the top */
    grid(list, cols, opt) {
      opt = opt || {}; const rows = Math.ceil(list.length / cols), y0 = opt.hub ? 46 : 26, y1 = 112; const dy = rows > 1 ? Math.min(opt.dy || 36, (y1 - y0) / (rows - 1)) : 0, off = rows > 1 ? (y1 - y0 - dy * (rows - 1)) / 2 : (y1 - y0) / 2;
      return list.map((e, i) => { const r = Math.floor(i / cols), n = Math.min(cols, list.length - r * cols), c = i % cols; return this.add(Object.assign({ x: Math.round(W * (c + 0.5) / n), y: Math.round(y0 + off + r * dy) }, e)); });
    }
    hub(e, to) { const h = this.add(Object.assign({ id: 'hub', x: 100, y: 14, sprite: 'router', label: '' }, e)); (to || this.ents.filter(x => x !== h)).forEach(t => this.link(h.id, t.id)); return h; }
    link(a, b) { this.links.push({ a, b, cut: false }); }
    /* effects, played by the scene when a person is watching */
    go(id) { this.fx.push({ t: 'go', id }); }
    say(id, text, c) { this.fx.push({ t: 'say', id, text: String(text), c: c || 'cream' }); }
    badge(id, b) { const e = this.get(id); if (e) e.badge = b; this.fx.push({ t: 'badge', id, b }); }
    set(id, p) { const e = this.get(id); if (e) Object.assign(e, p); this.fx.push({ t: 'set', id, p }); }
    zap(id, c) { this.fx.push({ t: 'zap', id, c: c || 'sky' }); }
    shake() { this.fx.push({ t: 'shake' }); }
    cut(a, b) { const l = this.links.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); if (l) l.cut = true; this.fx.push({ t: 'cut', a, b }); }
    lose(msg) { if (!this.fail) this.fail = msg; this.shake(); }
    fork() { return { ents: this.ents.map(e => Object.assign({}, e)), links: this.links.map(l => Object.assign({}, l)), bot: Object.assign({}, this.bot) }; }
  }

  const need = (v, type, name, what) => { if (typeof v !== type) throw new Py.PyErr('TypeError', `${name}() needs ${what}`, undefined, type === 'string' ? 'Text goes in quotes, or pass a variable that holds text.' : undefined); return v; };

  function open(m, seed, src, print) {
    const w = new World(seed); w.src = src; m.setup(w); const view = w.fork(); w.fx = [];
    const tools = {};
    Object.keys(m.tools).forEach(name => {
      const T = m.tools[name], arity = T.fn.length - 1;
      tools[name] = function* (a, kw) {
        if (Object.keys(kw).length) throw new Py.PyErr('TypeError', `${name}() does not take named values`);
        if (a.length !== arity) throw new Py.PyErr('TypeError', `${name}() needs ${arity} value${arity === 1 ? '' : 's'}, but got ${a.length}`, undefined, 'Use it like this: ' + T.sig);
        w.calls++; const r = T.fn(w, ...a.map(Py.toJS)); yield { tool: name };
        return Py.fromJS(r);
      };
    });
    let interp = null;
    function* call(name, args) {
      const f = interp.fn(name);
      if (!f) { w.fail = `The system tried to call your function ${name}() but could not find it. Define it with: def ${name}(...):`; return undefined; }
      return Py.toJS(yield* interp.call(f, args.map(Py.fromJS), {}));
    }
    function* gen() {
      interp = new Py.Interp(src, { vars: w.vars, tools, print });
      yield* interp.run(); if (w.fail) return;
      if (m.after) { yield { phase: 'after' }; yield* m.after(w, call); }
    }
    /* what the player's own variables hold right now, for the step-by-step view */
    function peek() {
      if (!interp) return []; const seen = new Map(), skip = n => interp.base.has(n) || n in tools;
      for (let e = interp.env || interp.g; e; e = e.parent) e.v.forEach((v, n) => { if (!seen.has(n) && !skip(n) && Py.isValue(v) && !(e === interp.g && n in w.vars && interp.start.get(n) === v)) seen.set(n, Py.repr(v)); });
      return [...seen].map(([n, v]) => ({ n, v }));
    }
    return { w, view, gen: gen(), peek, steps: () => interp ? interp.steps : 0 };
  }

  function goals(m, w) { return m.goals(w).map(g => ({ text: g[0], done: !!g[1], note: g[2] || '' })); }

  /* Run without animation. Used by the "other clients" check and the test page. */
  function headless(m, seed, src) {
    const out = [];
    try {
      const s = open(m, seed, src, t => { if (out.length < 500) out.push(t); });
      for (; ;) { const r = s.gen.next(); if (r.done || s.w.fail) break; }
      const g = goals(m, s.w); return { pass: !s.w.fail && g.every(x => x.done), fail: s.w.fail, goals: g, out, w: s.w, steps: s.steps() };
    } catch (e) { return { pass: false, error: e, out, goals: [] }; }
  }

  /* Run a lesson example inside its contract's world, up to the point where the game would call the player's functions.
     c is the lesson card; c.pre is optional example data that comes first. */
  function example(m, c, src) {
    const skip = c.pre ? c.pre.split('\n').length : 0, given = c.pre ? c.pre.split('\n').map(l => l.split(' =')[0]) : []; let best = null;
    for (let seed = 1; seed <= 6; seed++) {
      const r = { out: [], says: [], vars: [], error: null, show: false }; let s = null;
      try { s = open(m, seed, (c.pre ? c.pre + '\n' : '') + (src === undefined ? c.code : src), t => { if (r.out.length < 60) r.out.push(t); }); for (; ;) { const q = s.gen.next(); if (q.done || q.value.phase) break; } } catch (e) { if (!(e instanceof Py.PyErr)) throw e; r.error = { message: e.message, tip: e.tip, line: e.line && e.line > skip ? e.line - skip : null }; }
      if (s) { r.says = s.w.fx.filter(f => f.t === 'say').map(f => ({ who: (s.w.get(f.id) || {}).label || '', text: f.text })); r.vars = s.peek().filter(v => !given.includes(v.n)); }
      r.show = !!(r.out.length || r.says.length || r.vars.length); best = best || r; if (r.out.length || r.says.length || r.error) return r;
    } return best;
  }

  /* lines that do something: blank lines and notes do not count */
  const lines = src => src.split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length;

  window.Eng = { World, open, headless, example, goals, sha256, shaBytes, hmac, utf8, hex, b64u, unb64u, lines, need, W, H: HGT };
  window.MISSIONS = [];
  window.mission = m => { MISSIONS.push(m); };
})();
