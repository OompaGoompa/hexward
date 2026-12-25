/* Easier ways into a contract: run and change the lesson examples, or build a program from blocks.
   app.js calls Practice(A) once. A is the small set of helpers it shares. */
window.Practice = function (A) {
  'use strict';
  const { esc, beep, paint } = A, short = (s, n) => s.length > n ? s.slice(0, n) + ' ...' : s;

  /* an example in a lesson: guess, run it, then change it */
  function example(card, m, c) {
    const first = Eng.example(m, c); if (!first.show || first.error) return; const pre = card.querySelector('pre.code:not(.given)'); let ta = null;
    const out = el('div', { class: 'exout', 'aria-live': 'polite' }), run = el('button', { type: 'button', class: 'btn', onclick: () => { beep('tap'); go(); } }, 'Run'), edit = el('button', { type: 'button', class: 'btn alt', onclick: () => { beep('tap'); change(); } }, 'Edit');
    function change() { if (ta) { pre.hidden = false; ta.remove(); ta = null; edit.textContent = 'Edit'; out.replaceChildren(); return; } ta = el('textarea', { class: 'field exed', 'aria-label': 'Edit the example', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', wrap: 'off', rows: String(c.code.split('\n').length + 1) }); ta.value = c.code; pre.hidden = true; pre.after(ta); edit.textContent = 'Reset'; ta.focus(); }
    function go() {
      const r = Eng.example(m, c, ta ? Py.clean(ta.value) : undefined), bits = [];
      if (r.out.length) bits.push(el('pre', { class: 'cmd' }, short(r.out.join('\n'), 700))); r.says.slice(0, 4).forEach(s => bits.push(el('p', { class: 'cap' }, `${s.who ? s.who + ' says: ' : ''}${s.text}`)));
      if (r.vars.length && (!r.out.length || ta)) bits.push(el('div', { class: 'vars' }, r.vars.slice(0, 5).map(v => el('span', {}, el('b', {}, v.n), ' = ' + short(v.v, 60)))));
      if (r.error) {
        bits.push(el('p', { style: 'color:var(--coral)' }, `${r.error.line ? 'Line ' + r.error.line + ': ' : ''}${r.error.message}.${r.error.tip ? ' ' + r.error.tip : ''}`));
        if(ta)bits.push(el('button',{type:'button',class:'cg-link',onclick:()=>A.coach.open(ta.value,m,(r.error.line||1)-1,{card:c})},'Help with this line'));
      } else if (ta && Py.clean(ta.value).trim()!==c.code.trim() && first.out.length && r.out.length) {
        const same=first.out.join('\n')===r.out.join('\n');
        if(!same)bits.unshift(el('p',{class:'cap'},'Original output'),el('pre',{class:'cmd'},short(first.out.join('\n'),700)),el('p',{class:'cap'},'Your output'));
        bits.push(el('p',{class:'cap'},same?'The output stayed the same. What could you change to get a different result?':'Compare the two results. Which edit made the difference?'));
      } else if (c.afterRun && (!ta||Py.clean(ta.value).trim()===c.code.trim())) {
        const note=el('p',{class:'lp-why'});
        note.innerHTML=A.mark(c.afterRun);
        bits.push(note);
      }
      if (!bits.length) bits.push(el('p', { class: 'cap' }, 'The code ran without displaying a message. Use print() to show a value.'));
      out.replaceChildren(...bits); out.scrollIntoView({ block: 'nearest' });
    }
    pre.after(el('p', { class: 'cap' }, 'Try the code with Run. You can edit this example without changing your mission.'), el('div', { class: 'row' }, run, edit), out);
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
    const want = cut(m.solution, 9), pool = new Eng.World(m.id.charCodeAt(0) * 31 + m.solution.length).shuffle(want.map((t, k) => ({ t, k }))); let prog = [], sel = -1, bad = -1, note = 'Tap the lines below in the order you want them to run. Tap a line you added to move or remove it. When you’re ready, tap Check order.', won = null;
    const code = t => { const p = el('pre', {}); p.innerHTML = paint(t, m); return p; };
    function draw() {
      const left = pool.filter(p => !prog.includes(p)); box.replaceChildren(...[
        el('div', { class: 'row' }, el('h3', { style: 'flex:1' }, 'Arrange the code'), el('span', { class: 'cap' }, `${prog.length} of ${want.length}`)), el('p', { class: 'cap', role: 'status' }, note),
        el('div', { class: 'blocks prog', 'aria-label': 'Your program' }, prog.length ? prog.map((p, i) => el('div', { class: 'blk' + (i === bad ? ' bad' : '') + (i === sel ? ' on' : '') }, el('button', { type: 'button', class: 'blkb', 'aria-label': `Block ${i + 1}: ${p.t}`, onclick: () => { beep('tap'); sel = sel === i ? -1 : i; draw(); } }, code(p.t)), i === sel ? el('div', { class: 'row blkt' }, el('button', { type: 'button', class: 'chip', disabled: i ? undefined : 'disabled', onclick: () => move(i, -1) }, 'Up'), el('button', { type: 'button', class: 'chip', disabled: i < prog.length - 1 ? undefined : 'disabled', onclick: () => move(i, 1) }, 'Down'), el('button', { type: 'button', class: 'chip', onclick: () => { prog.splice(i, 1); sel = bad = -1; won = null; draw(); } }, 'Take out')) : null)) : [el('p', { class: 'cap', style: 'padding:12px' }, 'Your program will appear here.')]),
        prog.length ? el('button', {type:'button',class:'cg-link',onclick:()=>A.coach.open(prog.map(p=>p.t).join('\n'),m,
          sel<1?0:prog.slice(0,sel).map(p=>p.t).join('\n').split('\n').length)},'Explain my blocks') : null,
        won ? el('button', { type: 'button', class: 'btn', onclick: () => use(won) }, 'Use this code') : el('button', { type: 'button', class: 'btn', disabled: prog.length ? undefined : 'disabled', onclick: test }, 'Check order'),
        left.length ? el('h3', {}, 'Available blocks') : null, el('div', { class: 'blocks' }, left.map(p => el('button', { type: 'button', class: 'blk blkb', onclick: () => { beep('tap'); prog.push(p); sel = bad = -1; won = null; if (prog.length === want.length) note = 'All blocks added. Tap Check order.'; draw(); } }, code(p.t))))].filter(Boolean));
    }
    const move = (i, d) => { beep('tap'); const p = prog.splice(i, 1)[0]; prog.splice(i + d, 0, p); sel = i + d; bad = -1; won = null; draw(); };
    function test() {
      sel = -1; if (prog.length < want.length) { const r = prog.findIndex((p, i) => p.t !== want[i]); bad = r; note = r < 0 ? `This matches one solution so far. Blocks left to add: ${want.length - prog.length}.` : r ? `Block ${r+1} differs from the example solution. You can move it or finish your own order and test it.` : 'Check block 1. Tap it to move it down or remove it.'; beep(r < 0 ? 'tool' : 'bad'); return draw(); }
      const r = check(m, prog.map(p => p.t)); if (r.ok) { won = r.src; bad = -1; note = 'The steps are in the right order. Tap Use this code to replace your draft, then tap Run.'; beep('good'); } else { bad = r.at; note = r.at > 0 ? `Check block ${r.at+1}. Tap it to move it up or down.` : 'Check block 1. Tap it to move it down or remove it.'; beep('bad'); } draw();
    }
    draw();
  }
  return { example, blocks, cut, check };
};
