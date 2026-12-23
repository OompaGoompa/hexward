/* Easier ways into a contract: run and change the lesson examples, or build a program from blocks.
   app.js calls Practice(A) once. A is the small set of helpers it shares. */
window.Practice = function (A) {
  'use strict';
  const { esc, beep, paint } = A, short = (s, n) => s.length > n ? s.slice(0, n) + ' ...' : s;

  /* an example in a lesson: guess, run it, then change it */
  function example(card, m, c) {
    const first = Eng.example(m, c); if (!first.show || first.error) return; const pre = card.querySelector('pre.code:not(.given)'); let ta = null;
    const out = el('div', { class: 'exout', 'aria-live': 'polite' }), run = el('button', { type: 'button', class: 'btn', onclick: () => { beep('tap'); go(); } }, 'Run it'), edit = el('button', { type: 'button', class: 'btn alt', onclick: () => { beep('tap'); change(); } }, 'Change it');
    function change() { if (ta) { pre.hidden = false; ta.remove(); ta = null; edit.textContent = 'Change it'; out.replaceChildren(); return; } ta = el('textarea', { class: 'field exed', 'aria-label': 'Edit the example', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', wrap: 'off', rows: String(c.code.split('\n').length + 1) }); ta.value = c.code; pre.hidden = true; pre.after(ta); edit.textContent = 'Put it back'; ta.focus(); }
    function go() {
      const r = Eng.example(m, c, ta ? Py.clean(ta.value) : undefined), bits = [];
      if (r.out.length) bits.push(el('pre', { class: 'cmd' }, short(r.out.join('\n'), 700))); r.says.slice(0, 4).forEach(s => bits.push(el('p', { class: 'cap' }, `${s.who ? s.who + ' says: ' : ''}${s.text}`)));
      if (r.vars.length && (!r.out.length || ta)) bits.push(el('div', { class: 'vars' }, r.vars.slice(0, 5).map(v => el('span', {}, el('b', {}, v.n), ' = ' + short(v.v, 60)))));
      if (r.error) bits.push(el('p', { style: 'color:var(--coral)' }, `${r.error.line ? 'Line ' + r.error.line + ': ' : ''}${r.error.message}.${r.error.tip ? ' ' + r.error.tip : ''}`)); if (!bits.length) bits.push(el('p', { class: 'cap' }, 'It ran, and printed nothing.')); out.replaceChildren(...bits); out.scrollIntoView({ block: 'nearest' });
    }
    pre.after(el('p', { class: 'cap' }, 'Guess what happens, then run it.'), el('div', { class: 'row' }, run, edit), out);
  }

  /* cut a solution into at most `max` blocks, keeping short neighbours together */
  function cut(src, max) {
    let B = []; src.split('\n').forEach(l => { if (l.trim()) B.push([l]); }); const ind = l => /^ */.exec(l)[0].length;
    while (B.length > max) { let at = 0, best = 1e9; for (let i = 0; i + 1 < B.length; i++) { const a = B[i], b = B[i + 1], cost = (a.length + b.length) * 4 + (ind(b[0]) < ind(a[a.length - 1]) ? 3 : 0); if (cost < best) { best = cost; at = i; } } B.splice(at, 2, B[at].concat(B[at + 1])); }
    return B.map(b => b.join('\n'));
  }
  const SEEDS = [3, 71, 555];
  /* run a block order. Returns { ok, at } where at is the first block out of place */
  function check(m, order) { const want = cut(m.solution, 9), src = order.join('\n'); if (order.length === want.length && SEEDS.every(s => Eng.headless(m, s, src).pass)) return { ok: true, at: -1, src }; const at = order.findIndex((b, i) => b !== want[i]); return { ok: false, at, src }; }

  function blocks(box, m, use) {
    const want = cut(m.solution, 9), pool = new Eng.World(m.id.charCodeAt(0) * 31 + m.solution.length).shuffle(want.map((t, k) => ({ t, k }))); let prog = [], sel = -1, bad = -1, note = 'Tap the pieces in the order they should run.', won = null;
    const code = t => { const p = el('pre', {}); p.innerHTML = paint(t, m); return p; };
    function draw() {
      const left = pool.filter(p => !prog.includes(p)); box.replaceChildren(...[
        el('div', { class: 'row' }, el('h3', { style: 'flex:1' }, 'Build it from blocks'), el('span', { class: 'cap' }, `${prog.length} of ${want.length}`)), el('p', { class: 'cap', role: 'status' }, note),
        el('div', { class: 'blocks prog', 'aria-label': 'Your program' }, prog.length ? prog.map((p, i) => el('div', { class: 'blk' + (i === bad ? ' bad' : '') + (i === sel ? ' on' : '') }, el('button', { type: 'button', class: 'blkb', 'aria-label': `Block ${i + 1}: ${p.t}`, onclick: () => { beep('tap'); sel = sel === i ? -1 : i; draw(); } }, code(p.t)), i === sel ? el('div', { class: 'row blkt' }, el('button', { type: 'button', class: 'chip', disabled: i ? undefined : 'disabled', onclick: () => move(i, -1) }, 'Up'), el('button', { type: 'button', class: 'chip', disabled: i < prog.length - 1 ? undefined : 'disabled', onclick: () => move(i, 1) }, 'Down'), el('button', { type: 'button', class: 'chip', onclick: () => { prog.splice(i, 1); sel = bad = -1; won = null; draw(); } }, 'Take out')) : null)) : [el('p', { class: 'cap', style: 'padding:12px' }, 'Your program is empty.')]),
        won ? el('button', { type: 'button', class: 'btn', onclick: () => use(won) }, 'Put it in my editor') : el('button', { type: 'button', class: 'btn', disabled: prog.length ? undefined : 'disabled', onclick: test }, 'Check it'),
        left.length ? el('h3', {}, 'Pieces') : null, el('div', { class: 'blocks' }, left.map(p => el('button', { type: 'button', class: 'blk blkb', onclick: () => { beep('tap'); prog.push(p); sel = bad = -1; won = null; if (prog.length === want.length) note = 'That is all of them. Check it.'; draw(); } }, code(p.t))))].filter(Boolean));
    }
    const move = (i, d) => { beep('tap'); const p = prog.splice(i, 1)[0]; prog.splice(i + d, 0, p); sel = i + d; bad = -1; won = null; draw(); };
    function test() {
      sel = -1; if (prog.length < want.length) { const r = prog.findIndex((p, i) => p.t !== want[i]); bad = r; note = r < 0 ? `Right so far. ${want.length - prog.length} to go.` : r ? `The first ${r} ${r === 1 ? 'is' : 'are'} right. The red one belongs somewhere else.` : 'The red one is not where the program starts.'; beep(r < 0 ? 'tool' : 'bad'); return draw(); }
      const r = check(m, prog.map(p => p.t)); if (r.ok) { won = r.src; bad = -1; note = 'It works. Put it in your editor and run it, then change something and see what happens.'; beep('good'); } else { bad = r.at; note = r.at > 0 ? `The first ${r.at} ${r.at === 1 ? 'is' : 'are'} right. Tap the red one to move it.` : 'The red one is not where the program starts.'; beep('bad'); } draw();
    }
    draw();
  }
  return { example, blocks, cut, check };
};
