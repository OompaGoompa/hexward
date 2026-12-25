/* The Range (terminal labs) and the night shift (alert triage): their screens and rewards.
   The labs live in labs/labs.js, the alerts in labs/alerts.js, and the pretend shell in js/shell.js.
   app.js calls RangeUI(A) once. A is the small set of helpers it shares. */
window.RangeUI = function (A) {
  'use strict';
  const { $, app, esc, mark, beep, spr, still, sheet, closeSheet } = A, touch = () => matchMedia('(pointer: coarse)').matches, dice = () => 1 + Math.floor(Math.random() * 99999);
  const rec = id => A.G.labs[id] || {}, solved = id => !!rec(id).a, stars = id => [rec(id).a, rec(id).b, rec(id).c], starHTML = id => stars(id).map(x => x ? '<i>\u2605</i>' : '\u2605').join('');
  const open = l => A.G.all || solved(l.id) || LABS.slice(0, LABS.indexOf(l)).every(x => solved(x.id)), next = () => LABS.find(l => !solved(l.id)) || null;
  const pay = l => Math.round(l.pay * (1 + A.own('staff') * 0.1)), today = () => new Date().toISOString().slice(0, 10);

  /* ---------- the list ---------- */
  function range() {
    const S = A.G.shift, nx = next();
    A.show('range', `${A.guide.panel('range')}<p>Practise on a simulated network. Choose <b>Night shift</b> to review alerts or scroll to <b>Hands-on labs</b> to type commands. Each lab lists what you have permission to do.</p>
      ${shiftBox(S)}
      <button class="hx-launch ug-launch" data-ug="base">${spr('chip')}<span><b class="px">Underground</b><small>Platform 09 · Defensive league</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch rm-launch" data-roam="play">${spr('user')}<span><b class="px">Free Roam</b><small>Walk the streets · Collect field equipment</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch cc-launch" data-cc="home">${spr('globe')}<span><b class="px">Crosscurrent</b><small>Open world · Port Meridian</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch hr-launch" data-hr="home">${spr('laptop')}<span><b class="px">Highrise</b><small>Career Mode · Recruit and lead</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch nf-launch" data-nf="home">${spr('router')}<span><b class="px">Nightfall</b><small>Cyber Crisis · Restore the city</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch ct-launch" data-ct="home">${spr('file')}<span><b class="px">Cold Trace</b><small>Digital forensics · Railway records</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch ts-launch" data-ts="home">${spr('laptop')}<span><b class="px">Turnstile</b><small>Web security · Code and tests</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch uc-launch" data-uc="home">${spr('log')}<span><b class="px">Undercurrent</b><small>Threat intelligence · Local evidence</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch cl-launch" data-cl="home">${spr('router')}<span><b class="px">Cloudline</b><small>Cloud security · Storage and roles</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch bs-launch" data-bs="home">${spr('server')}<span><b class="px">Beacon Station</b><small>Server room · Linux and Windows</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch ac-banner" data-academy>${spr('books')}<span><b class="px">Cyber Range Academy</b><small>Linux · Network defence · Evidence</small></span><span class="hx-arrow">→</span></button>
      <button class="hx-launch yd-launch" data-yd="home">${spr('router')}<span><b class="px">Switchyard</b><small>Configure a network · Investigate outages</small></span><span class="hx-arrow">→</span></button>
      <section class="box"><h2>Incident Files</h2><p class="cap">Follow connected alerts and verify recovery for Fernhill Dental.</p><button type="button" class="btn alt" data-go="incidents">Open Incident Files</button></section>
      <h2 class="tier">Hands-on labs</h2>
      <div style="display:grid;gap:8px">${LABS.map(l => { const o = open(l); return `<button type="button" class="lab${l === nx ? ' next' : ''}" ${o ? `data-lab="${l.id}"` : 'disabled'} aria-label="${esc(l.name)}, ${l.side}, ${o ? stars(l.id).filter(Boolean).length + ' of 3 stars' : 'locked'}">${spr(o ? l.sprite : 'lock')}<span class="grow"><b class="px">${esc(l.name)}</b><span class="sub">${l.side}. ${esc(l.client)}</span></span><span class="end"><span class="s stars">${starHTML(l.id)}</span><span class="coin">$${pay(l)}</span></span></button>`; }).join('')}</div>
      <p class="cap">Earn one star for finishing the lab, one for finishing without using Show me and one for a perfect report. You can use Hint without losing a star.</p>`, 'The Range');
    A.guide.paint();
  }
  function shiftBox(S) {
    return `<section class="box"><div class="row" style="gap:14px;align-items:flex-start">${spr('cafe')}<div class="grow"><h2>Night shift</h2><p class="cap">${S.n ? `Level ${S.lvl}. ${S.n} shift${S.n > 1 ? 's' : ''} worked, best ${S.best} of 10.` : 'Review 10 alerts. Calm has no timer. Rush gives you less time and pays more for each correct answer.'}</p></div></div><div class="row"><button type="button" class="btn" data-shift="calm">Calm · Untimed</button><button type="button" class="btn alt" data-shift="rush">Rush · Timed</button></div></section>`;
  }

  /* ---------- a lab ---------- */
  /* things in the output worth tapping: they drop into the command line */
  const TK = /(FLAG\{[^}\s]+\})|\b(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?)\b|(https?:\/\/[^\s"'<>)]+)|([\w.-]+@[\w.-]*\w)|((?:~|\.{1,2})?(?:\/[\w.-]*\w)+\/?)|(\.?[\w-]+(?:\.[\w-]+)*\.(?:txt|log|pcap|html|js|php|sql|bak|env|md|conf|key|pub|zip|py|sh|csv|json|old|lst|hash|test|example)\b)|\b([0-9a-f]{7,64})\b/g;
  const tk = s => `<span class="tk" data-tk="${esc(s)}">${esc(s)}</span>`;
  function dress(text, line) {
    const c = line.split(/\||;|&&/).pop().trim().replace(/^sudo\s+/, '').split(/\s+/)[0], auto = s => { let o = '', at = 0; s.replace(TK, (...m) => { const i = m[m.length - 2], skip = m[0][0] === '/' && /[\w<]/.test(s[i - 1] || '') || m[3] && !/^https?:\/\/([\d.]+|[\w.-]+\.(test|example))([:/]|$)/.test(m[3]); o += esc(s.slice(at, i)) + (skip ? esc(m[0]) : tk(m[0])); at = i + m[0].length; return ''; }); return o + esc(s.slice(at)); };
    return text.split('\n').map(l => {
      let m; if (c === 'ls') { if ((m = /^([-d][rwx-]{9}.*\s)(\S+)$/.exec(l))) return esc(m[1]) + tk(m[2]); if (!/^total |cannot|denied/.test(l)) return l.split(/(\s+)/).map(x => x.trim() ? tk(x) : x).join(''); }
      if (c === 'ps' && (m = /^(\S+\s+)(\d+)(\s.*)$/.exec(l))) return esc(m[1]) + tk(m[2]) + auto(m[3]); if (c === 'john' && (m = /^(\S+)(\s+\()(\w+)(\).*)$/.exec(l))) return tk(m[1]) + esc(m[2]) + tk(m[3]) + esc(m[4]); if (c === 'ss' && (m = /^(.*pid=)(\d+)(.*)$/.exec(l))) return auto(m[1]) + tk(m[2]) + auto(m[3]); return auto(l);
    }).join('\n');
  }
  /* phones like to "improve" typing: undo curly quotes and long dashes */
  const plain = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2014/g, '--').replace(/\u2013/g, '-').replace(/\u2026/g, '...').replace(/\u00A0/g, ' ');

  const same = (a, b) => a.ips.some(x => b.ips.some(y => x.split('.').slice(0, 3).join('.') === y.split('.').slice(0, 3).join('.')));
  /* the little map: only machines you have found are on it */
  function layout(run, home) {
    const seen = run.net.hosts.filter(h => h === home || h.ips.some(i => run.net.known.has(i))), ex = run.scene, ents = [], links = [], mid = ex.some(e => Math.hypot(e.x - 100, e.y - 62) < 30), chain = ex.length === 3 && ex.every(e => e.y === ex[0].y) && ex[0].y < 70, at = ex.length ? { x: 100, y: mid ? 28 : 62 } : { x: run.net.hosts.length > 1 ? 28 : 100, y: 62 };
    const put = (h, x, y) => { const user = run.sh.stack.filter(s => s.h === h).map(s => s.u).pop(), off = h.ips.some(i => run.net.off.includes(i)); ents.push({ id: h.ips[0] || h.name, x, y, sprite: h.sprite === 'hexbot' ? 'laptop' : h.sprite, label: h.label || h.name.toUpperCase(), badge: off ? 'no' : h === home ? null : user === 'root' ? 'star' : user ? 'ok' : null, info: Object.assign({ name: h.name, address: h.ips.join(', ') || 'none' }, off ? { scope: 'not allowed: leave it alone' } : {}, h !== home && h.ips.some(i => run.net.scanned.has(i)) ? { open_ports: h.ports.map(p => p.p).join(', ') || 'none' } : {}) }); };
    put(home, at.x, at.y); ex.forEach((e, i) => { ents.push(Object.assign({ info: null, badge: null }, e)); if (!chain || i === 1) links.push({ a: home.ips[0] || home.name, b: e.id }); if (chain && i) links.push({ a: ex[i - 1].id, b: e.id, h: 1 }); });
    const near = seen.filter(h => h !== home && same(h, home)), far = seen.filter(h => h !== home && !same(h, home)), col = (L, x) => L.forEach((h, i) => { put(h, x, Math.round(18 + (i + .5) * 96 / L.length)); const via = same(h, home) ? home : seen.find(q => q !== h && q !== home && same(q, h)); if (via) links.push({ a: via.ips[0] || via.name, b: h.ips[0], h: 1 }); });
    if (near.length > 3) { near.forEach((h, i) => { put(h, 82 + (i % 3) * 42, 24 + Math.floor(i / 3) * 40); links.push({ a: home.ips[0], b: h.ips[0], h: 1 }); }); } else col(near, far.length ? 96 : 130); col(far, 170); return { ents, links };
  }

  function lab(id) {
    const l = LABS.find(x => x.id === id); if (!l || !open(l)) return range(); A.begin();
    let run, home, tips = 0, shown = false, busy = 0, hist = -1, over = false; const tap = touch();
    app.innerHTML = `<header class="bar"><button type="button" class="back" data-go="range" aria-label="Back to the Range">\u2190</button><div class="grow"><h1 style="font-size:16px;line-height:20px">${esc(l.name)}</h1><div class="sub">${esc(l.client)}</div></div><button type="button" class="chip" id="scope">Scope</button></header>
      <div class="field-wrap lab-wrap"><div class="scene"><canvas class="pix" id="sc" role="img" aria-label="A map of the machines you have found. Tap one to inspect it."></canvas><button type="button" class="info" id="info" hidden></button></div>
      <div class="todo"><span class="num" id="n"></span><span class="t" id="t" role="status"></span><button type="button" class="chip" id="tip">Hint</button></div>
      <div class="term" id="term" role="log" aria-label="Terminal" tabindex="0"></div>
      <div class="keys" id="keys" aria-label="Command keys"></div>
      <form class="cmdline" id="cl"><label for="ci" id="ps"></label><input id="ci" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button type="submit" class="btn">Run</button></form></div>`;
    const term = $('#term'), ci = $('#ci'), scene = new Px.Scene($('#sc')); A.loop({ cv: $('#sc'), fn: dt => scene.draw(dt, still()) });
    const put = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; term.append(d); while (term.children.length > 160) term.firstChild.remove(); return d; }, down = () => { term.scrollTop = term.scrollHeight; };
    const hostNow = () => run.sh.s.h, key = h => h.ips[0] || h.name;
    const map = () => { const b = scene.v.bot, old = new Set(scene.v.ents.map(e => e.id)), v = layout(run, home); if (scene.v.ents.some(e => { const n = v.ents.find(q => q.id === e.id); return !n || n.x !== e.x || n.y !== e.y; })) { scene.floats = []; scene.rings = []; } scene.v = { ents: v.ents, links: v.links, bot: b }; const at = scene.get(key(hostNow())); if (at) { b.tx = at.x < 20 ? at.x + 16 : at.x - 15; b.ty = at.y - 5; } return v.ents.filter(e => !old.has(e.id)); };
    const goal = () => { const s = l.steps[run.step]; $('#n').textContent = `${Math.min(run.step + 1, l.steps.length)}/${l.steps.length}`; $('#t').textContent = s ? s.t : 'All done.'; $('#tip').hidden = !s; $('#tip').textContent = tips ? 'Show me' : 'Hint'; $('#ps').innerHTML = `<bdi dir="ltr">${esc(run.prompt)}</bdi>`; ci.setAttribute('aria-label', 'Command. ' + run.prompt); };
    const say = (cls, html) => { put('say ' + cls, html); };

    function start() {
      run = new LabRun(l, dice()); home = run.sh.s.h; tips = 0; shown = false; over = false; hist = -1; term.innerHTML = ''; ci.value = ''; scene.set(Object.assign(layout(run, home), { bot: { x: 14, y: 14 } }), 4); map(); goal(); keys();
      put('dim', 'Type help and tap Run to list commands.' + (tap ? ' Tap Done to hide the keyboard and see the map.' : '')); down();
    }
    const brief = first => { const s = sheet('', `<h2>${first ? esc(l.name) : 'Scope'}</h2>${first ? `<p>${mark(l.story)}</p>` : ''}<div class="hint"><b>Scope · What you can do</b><br>${esc(run.scope)}</div>${CodeGuide.shell()}<button type="button" class="btn" data-x>${first ? 'Start lab' : 'Return to lab'}</button>`); s.querySelector('[data-x]').addEventListener('click', () => { if (!tap) ci.focus(); }); };

    /* command line */
    const ins = s => { const p = ci.selectionStart === null ? ci.value.length : ci.selectionStart, before = ci.value.slice(0, p), gap = before && !/[\s/=:@"'|>$-]$/.test(before) && !/^[\s|/.,"'*=:-]/.test(s) ? ' ' : ''; ci.setRangeText(gap + s, p, ci.selectionEnd === null ? p : ci.selectionEnd, 'end'); if (!tap) ci.focus(); ci.scrollLeft = ci.scrollWidth; };
    const recall = d => { const H = run.sh.hist; if (!H.length) return; hist = Math.max(-1, Math.min(H.length - 1, hist + d)); ci.value = hist < 0 ? '' : H[H.length - 1 - hist]; ci.setSelectionRange(ci.value.length, ci.value.length); };
    const tab = () => { if (run.sh.ask) return; const [v, c] = run.sh.complete(ci.value); ci.value = v; ci.setSelectionRange(v.length, v.length); if (c.length) { put('out', c.slice(0, 40).map(tk).join('  ')); down(); } };
    function keys() {
      const K = [['tab', 'T', 'Finish the word'], ['\u2191', 'P', 'Last command']].map(k => [k[0], k[1], k[2], '']).concat(l.cmds.map(c => [c, 'c:' + c, '', 't']), ['|', '-', '/', '.', '"', "'", '*', '>', '~', '$', ':', '@', '&&'].map(c => [c, 'c:' + (c === '|' || c === '&&' || c === '>' ? ` ${c} ` : c), '', '']), [['\u2193', 'N', 'Next command', ''], ['clear', 'C', 'Clear the line', '']]); if (tap) K.unshift(['Done', 'H', 'Done typing', '']);
      $('#keys').innerHTML = K.map(k => `<button type="button" class="${k[3]}" data-k="${esc(k[1])}"${k[2] ? ` aria-label="${k[2]}"` : ''}>${esc(k[0])}</button>`).join('');
    }
    $('#keys').addEventListener('mousedown', e => e.preventDefault()); $('#keys').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; beep('tap'); if (k === 'H') ci.blur(); else if (k === 'T') tab(); else if (k === 'P') recall(1); else if (k === 'N') recall(-1); else if (k === 'C') { ci.value = ''; hist = -1; } else { const s = k.slice(2); ins(l.cmds.includes(s) ? s + ' ' : s); } });
    term.addEventListener('mousedown', e => { if (e.target.closest('.tk')) e.preventDefault(); });
    term.addEventListener('click', e => { const t = e.target.closest('.tk'); if (t) { beep('tap'); if (t.dataset.full !== undefined) { ci.value = t.dataset.tk; ci.setSelectionRange(ci.value.length, ci.value.length); if (!tap) ci.focus(); } else ins(t.dataset.tk); return; } if (!String(getSelection())) ci.focus({ preventScroll: true }); });
    ci.addEventListener('keydown', e => { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); tab(); } else if (e.key === 'ArrowUp') { e.preventDefault(); recall(1); } else if (e.key === 'ArrowDown') { e.preventDefault(); recall(-1); } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); term.innerHTML = ''; } });
    const typing = on => { app.classList.toggle('typing', on); $('.lab-wrap').classList.toggle('typing', on); setTimeout(down, 80); }; if (tap) { ci.addEventListener('focus', () => typing(true)); ci.addEventListener('blur', () => typing(false)); [$('#cl button'), $('#tip')].forEach(b => b.addEventListener('mousedown', e => e.preventDefault())); }

    $('#cl').addEventListener('submit', e => { e.preventDefault(); if (over) return; const line = plain(ci.value); ci.value = ''; hist = -1; enter(line); });
    function enter(line) {
      const secret = run.sh.ask && run.sh.ask.secret, was = run.step, before = hostNow(); put('in', `<span class="ps">${esc(run.prompt)}</span>${secret ? '\u2022'.repeat(Math.min(12, line.length)) : esc(line)}`);
      let r; try { r = run.type(line); } catch (x) { console.error(x); r = { out: 'The game itself tripped over that command. Please report it.', passed: [], note: '' }; }
      if (run.sh.cleared) term.innerHTML = ''; if (r.out) put('out', dress(r.out, line)); if (r.note) say('warn', esc(r.note));
      r.passed.forEach(s => { say('good', `<b>${esc(s.t)}</b> ${mark(s.say)}`); }); if (run.step !== was) { tips = 0; beep('coin'); } else beep('tool');
      const fresh = map(), seq = [...new Set(run.sh.fx)].slice(0, 6).map(ip => { const h = run.net.at(ip); return h ? key(h) : null; }).filter(x => x && scene.get(x)); animate(seq, fresh.map(f => f.id), before !== hostNow()); goal(); down();
      if (run.lost) { over = true; beep('bad'); ci.blur(); scene.play({ t: 'shake' }); const s = sheet('bad', `<h2>Stop there</h2><p>${esc(run.lost)}</p><button type="button" class="btn" id="redo">Start over</button>`); s.querySelector('#redo').onclick = () => { closeSheet(); start(); }; return; }
      if (run.done) { over = true; ci.blur(); win(); }
    }
    async function animate(ids, fresh, moved) { const me = ++busy, nap = ms => new Promise(r => setTimeout(r, still() ? 0 : ms)); for (const i of fresh) { if (me !== busy) return; scene.play({ t: 'zap', id: i, c: 'mint' }); scene.play({ t: 'say', id: i, text: 'FOUND', c: 'mint' }); await nap(90); } for (const i of ids) { if (me !== busy) return; scene.play({ t: 'zap', id: i, c: 'yellow' }); await nap(110); } const now = scene.get(key(hostNow())), who = run.sh.s.u.toUpperCase(); if (moved && me === busy && now && now.label !== who) scene.play({ t: 'say', id: key(hostNow()), text: who, c: 'yellow' }); }

    $('#tip').onclick = () => { const s = l.steps[run.step]; if (!s) return; beep('tap'); if (!tips) { tips = 1; say('tipp', `<b>Hint.</b> ${mark(s.tip)}`); } else { shown = true; const C = run.cmd(); say('tipp', `<b>Example command</b> Tap a command to copy it into the input field. Then tap Run.${C.map(c => `<br><span class="tk" data-full data-tk="${esc(c)}">${esc(c)}</span>`).join('')}`); } goal(); down(); };
    $('#scope').onclick = () => brief(false);
    $('#sc').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(), k = Math.min(r.width / Eng.W, r.height / Eng.H), h = scene.hit((e.clientX - r.left - (r.width - Eng.W * k) / 2) / k, (e.clientY - r.top - (r.height - Eng.H * k) / 2) / k), b = $('#info'); if (!h || !h.info) { b.hidden = true; scene.sel = null; return; } scene.sel = h.id; b.hidden = false; b.innerHTML = Object.keys(h.info).map(q => `<div><span>${esc(q.replace(/_/g, ' '))}:</span> ${esc(h.info[q])}</div>`).join(''); beep('tap'); });
    $('#info').onclick = () => { $('#info').hidden = true; scene.sel = null; };

    function win() {
      const d = A.G.labs[l.id] = Object.assign({ a: false, b: false, c: false, first: null, when: '' }, A.G.labs[l.id]); let earn = 0; if (!d.a) { earn += pay(l); d.when = today(); } if (!shown && !d.b) { d.b = true; earn += 40; } d.a = true; A.G.credits += earn; A.save(); beep('good');
      const s = sheet('good', `<h2>Lab complete</h2><div class="stars" aria-label="${stars(l.id).filter(Boolean).length} of 3 stars">${starHTML(l.id)}</div><p>${mark(l.win)}</p>${shown ? '<p class="cap">You used Show me. To earn the second star, replay the lab using only Hint.</p>' : ''}${earn ? `<div class="coin">+$${earn}</div>` : ''}<div class="row"><button type="button" class="btn" id="rep">Write the report</button><button type="button" class="btn alt" data-x>Look around</button></div>`); s.querySelector('#rep').onclick = () => report(l); s.querySelector('[data-x]').addEventListener('click', () => { over = false; $('#t').textContent = 'All done. Look around, or open the report.'; const b = $('#tip'); b.hidden = false; b.textContent = 'Report'; b.onclick = () => report(l); });
    }
    A.leave(() => { busy = -1; }); start(); brief(true);
  }

  /* the report: a few questions, like the write-up after a real job */
  function report(l) {
    A.begin(); const nx = next(); app.innerHTML = `<header class="bar"><button type="button" class="back" data-go="range" aria-label="Back to the Range">\u2190</button><div class="grow"><h1 style="font-size:16px;line-height:20px">Report: ${esc(l.name)}</h1><div class="sub">${esc(l.client)}</div></div></header><main class="scroll"><section class="box" id="quiz"></section><section class="box"><h2>In the real world</h2><p>${mark(l.real)}</p><p class="cap">Look up: ${esc(l.ref)}</p></section></main><div class="foot">${nx && nx !== l ? `<button type="button" class="btn" style="flex:1" data-lab="${nx.id}">Next: ${esc(nx.name)}</button>` : '<button type="button" class="btn" style="flex:1" data-go="range">Back to the Range</button>'}</div>`;
    A.quiz($('#quiz'), l.report, 'Question', ok => {
      const d = A.G.labs[l.id], all = ok === l.report.length; let e = 0; if (d.first === null) d.first = ok; if (all && !d.c) { d.c = true; e = 40; A.G.credits += e; beep('good'); } A.save(); return `<h2>${ok} of ${l.report.length} right</h2><div class="stars">${starHTML(l.id)}</div><p>${all ? 'A clear report. The client can act on it.' : 'Tap Try again. Answer every question correctly to earn the report star.'}</p>${e ? `<div class="coin">+$${e}</div>` : ''}`;
    });
    if (l.id === 'R2') $('main').insertAdjacentHTML('beforeend', '<section class="box"><h2>Fernhill Dental called back</h2><p>Two staff sign-ins were flagged before reception opens. They want you on the case.</p><button type="button" class="btn" data-go="incidents">Open Incident Files</button></section>');
  }

  /* ---------- night shift ---------- */
  function shift(mode) {
    A.begin(); const S = A.G.shift, lvl = S.lvl, rush = mode === 'rush', Q = makeShift(dice(), lvl, 10), secs = [30, 26, 23, 20][lvl - 1], res = []; let i = 0, streak = 0, earn = 0, left = secs, tick = null, locked = false;
    app.innerHTML = `<header class="bar"><button type="button" class="back" data-go="range" aria-label="Leave the shift">\u2190</button><div class="grow"><h1 style="font-size:16px;line-height:20px">Night shift, level ${lvl}</h1><div class="sub" id="cnt"></div></div><div class="coin" id="pot">+$0</div></header>${rush ? '<div class="meter fuse" role="img" aria-label="Time left"><i id="fuse"></i></div>' : ''}<main class="scroll" id="body"></main><div class="foot" id="foot"></div>`;
    const stop = () => { clearInterval(tick); tick = null; }; A.leave(stop);
    const NICE = { hit: 'Caught it', part: 'You spotted the attack. Check the highlighted clue.', miss: 'Missed attack', false: 'False alarm', clear: 'Correct. This alert is harmless.', late: 'Time ran out' };
    function ask() {
      const a = Q[i]; locked = false; left = secs; $('#cnt').textContent = `Alert ${i + 1} of ${Q.length}${streak > 1 ? `, ${streak} in a row` : ''}`;
      $('#body').innerHTML = `<section class="alert"><div class="row" style="gap:12px">${spr(a.sprite)}<h2>${esc(a.name)}</h2></div><div class="rows">${a.rows.map((r, k) => `<button type="button" class="arow" data-r="${k}"><span>${esc(r.k)}</span><b>${esc(r.v)}</b></button>`).join('')}</div></section><p class="cap" id="ask">Tap the row that shows evidence of an attack. If all rows look normal, tap Harmless.</p><div id="why" role="status"></div>`; A.sprites($('#body')); $('#body').scrollTop = 0;
      $('#foot').innerHTML = '<button type="button" class="btn alt" style="flex:1" id="ok">Harmless</button>'; $('#ok').onclick = () => judge(-1); $('#body').querySelectorAll('[data-r]').forEach(b => { b.onclick = () => judge(+b.dataset.r); });
      if (rush) { const f = $('#fuse'), t0 = performance.now(); f.style.width = '100%'; stop(); tick = setInterval(() => { left = secs - (performance.now() - t0) / 1000; f.style.width = Math.max(0, left / secs * 100) + '%'; f.style.background = left < 6 ? 'var(--coral)' : ''; if (left <= 0) judge(null); }, 100); }
    }
    function judge(k) {
      if (locked) return; locked = true; stop(); const a = Q[i], got = k === null ? 'late' : k < 0 ? a.bad ? 'miss' : 'clear' : !a.bad ? 'false' : a.rows[k].clue ? 'hit' : 'part', good = got === 'hit' || got === 'clear'; streak = good ? streak + 1 : 0; const e = good ? (rush ? 10 : 5) + Math.min(5, streak - 1) : got === 'part' ? 2 : 0; earn += e; res.push({ a, got }); beep(good ? 'coin' : 'bad');
      $('#pot').textContent = '+$' + earn; $('#ask').hidden = true; $('#body').querySelectorAll('[data-r]').forEach(b => { b.disabled = true; if (a.rows[+b.dataset.r].clue) b.classList.add('clue'); else if (+b.dataset.r === k) b.classList.add('nope'); });
      $('#why').innerHTML = `<div class="hint ${good ? 'yes' : 'no'}"><h3>${NICE[got]}${e ? ` <span class="coin">+$${e}</span>` : ''}</h3><p>${got === 'late' ? (a.bad ? 'It was a real attack. ' : 'It was harmless. ') : ''}${esc(a.why)}</p></div>`; $('#foot').innerHTML = `<button type="button" class="btn" style="flex:1" id="nx">${i + 1 < Q.length ? 'Next alert' : 'End the shift'}</button>`; $('#nx').onclick = () => { beep('tap'); i++; if (i < Q.length) ask(); else end(); }; $('#why').scrollIntoView({ block: 'nearest' });
    }
    function end() {
      const n = g => res.filter(r => g.includes(r.got)).length, right = n(['hit', 'clear']), bad = Q.filter(a => a.bad).length; if (right === Q.length) earn += 50; const up = right >= 8 && S.lvl < 4 && S.lvl === lvl; if (up) S.lvl++; S.n++; S.best = Math.max(S.best, right); S.seen += Q.length; S.right += right; S.miss += n(['miss']) + res.filter(r => r.got === 'late' && r.a.bad).length; S.false += n(['false']); A.G.credits += earn; A.save(); beep(right >= 8 ? 'good' : 'coin'); $('#cnt').textContent = 'Shift over'; const f = $('.fuse'); if (f) f.remove(); $('#pot').textContent = '+$' + earn;
      const wrong = res.filter(r => r.got !== 'hit' && r.got !== 'clear');
      $('#body').innerHTML = `<section class="box"><h2>${right} of ${Q.length} right</h2><table><tbody><tr><td>Attacks caught</td><td>${n(['hit', 'part'])} of ${bad}</td></tr><tr><td>Attacks you closed or missed</td><td>${bad - n(['hit', 'part'])}</td></tr><tr><td>False alarms raised</td><td>${n(['false'])}</td></tr></tbody></table>${right === Q.length ? '<p>A perfect shift: $50 bonus.</p>' : ''}${up ? `<div class="hint yes"><b>Level ${S.lvl}.</b> New kinds of alert start tomorrow.</div>` : right < 8 && S.lvl < 4 ? '<p class="cap">Get 8 right to move up a level.</p>' : ''}</section>${wrong.length ? `<h2 class="tier">Worth another look</h2>${wrong.map(r => `<section class="box"><div class="row" style="gap:12px">${spr(r.a.sprite)}<div class="grow"><h3>${esc(r.a.name)}</h3><p class="cap">${NICE[r.got]}</p></div></div>${r.a.rows.filter(x => x.clue).map(x => `<p><span class="cap">${esc(x.k)}:</span> ${esc(x.v)}</p>`).join('')}<p>${esc(r.a.why)}</p></section>`).join('')}` : ''}`; A.sprites($('#body')); $('#body').scrollTop = 0;
      $('#foot').innerHTML = `<button type="button" class="btn" style="flex:1" data-shift="${mode}">Another shift</button><button type="button" class="btn alt" data-go="range">Done</button>`;
    }
    ask();
  }

  return { range, lab, shift, next, solved, stars, pay, count: () => LABS.filter(l => solved(l.id)).length };
};
