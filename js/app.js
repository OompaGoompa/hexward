/* Hexward app: screens, editor, running code, progress. No frameworks, no network calls. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), app = $('#app'), KEY = 'hexward-save-1';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* tiny markup for lesson text: `code`, **bold**, *emphasis*, new lines */
  const mark = s => esc(s).split(/(`[^`]+`)/).map(p => p[0] === '`' && p.length > 1 ? `<code>${p.slice(1, -1)}</code>` : p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*?)\*/g, '<em>$1</em>')).join('').replace(/\n/g, '<br>');

  /* ---------- progress ---------- */
  const fresh = () => ({ v: 1, name: '', company: '', credits: 0, done: {}, code: {}, tries: {}, hints: {}, shop: {}, labs: {}, blocks: {}, shift: { n: 0, lvl: 1, best: 0, seen: 0, right: 0, miss: 0, false: 0 }, incidents: Incident.fresh(), harbour: Harbour.fresh(), air: Forensics.fresh(), soc: SOC.fresh(), academy: Academy.fresh(), works: Works.fresh(), yard: Yard.fresh(), identity: Identity.fresh(), station: Station.fresh(), cloud: Cloud.fresh(), intel: Intel.fresh(), turnstile: Turnstile.fresh(), cold: Cold.fresh(), night: Night.fresh(), highrise: Highrise.fresh(), cross: Crosscurrent.fresh(), roam: Roam.fresh(), under: Underground.fresh(), operator: Operator.fresh(), induction: Operator.induction(), syntax: CodeGuide.normalize(), memory: {}, sound: true, all: false });
  let G = fresh();
  function valid(d) {
    const g = fresh(); if (!d || typeof d !== 'object' || d.v !== 1) return null; const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', num = x => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;
    g.name = str(d.name, 40); g.company = str(d.company, 40); g.credits = num(d.credits); g.sound = d.sound !== false; g.all = d.all === true;
    MISSIONS.forEach(m => { const k = m.id, x = (d.done || {})[k]; if (x) g.done[k] = { a: !!x.a, b: !!x.b, c: !!x.c, first: Number.isFinite(x.first) ? num(x.first) : null, when: str(x.when, 10) }; if (d.code && typeof d.code[k] === 'string') g.code[k] = d.code[k].slice(0, 20000); g.tries[k] = num((d.tries || {})[k]); g.hints[k] = num((d.hints || {})[k]); });
    MISSIONS.forEach(m => { if ((d.blocks || {})[m.id]) g.blocks[m.id] = 1; }); LABS.forEach(l => { const x = (d.labs || {})[l.id]; if (x) g.labs[l.id] = { a: !!x.a, b: !!x.b, c: !!x.c, first: Number.isFinite(x.first) ? num(x.first) : null, when: str(x.when, 10) }; }); Object.keys(g.shift).forEach(k => { g.shift[k] = num((d.shift || {})[k]); }); g.shift.lvl = Math.min(4, Math.max(1, g.shift.lvl));
    g.incidents = Incident.normalize(d.incidents);
    g.harbour = Harbour.normalize(d.harbour);
    g.air = Forensics.normalize(d.air);
    g.soc = SOC.normalize(d.soc);
    g.academy = Academy.normalize(d.academy);
    g.works = Works.normalize(d.works);
    g.yard = Yard.normalize(d.yard);
    g.identity = Identity.normalize(d.identity);
    g.station = Station.normalize(d.station);
    g.cloud = Cloud.normalize(d.cloud);
    g.intel = Intel.normalize(d.intel);
    g.turnstile = Turnstile.normalize(d.turnstile);
    g.cold = Cold.normalize(d.cold);
    g.night = Night.normalize(d.night);
    g.highrise = Highrise.normalize(d.highrise);
    g.cross = Crosscurrent.normalize(d.cross);
    g.roam = Roam.normalize(d.roam);
    g.under = Underground.normalize(d.under);
    g.induction = Operator.induction(d.induction);
    g.syntax = CodeGuide.normalize(d.syntax);
    g.memory = Learning.normalize(d.memory,g.done);
    g.basics = Object.fromEntries(Object.keys(Basics.steps).map(id => [id, Basics.resume(d.basics, id)]));
    g.operator = Operator.normalize(d.operator,g);
    SHOP.forEach(s => { const n = num((d.shop || {})[s.id]); if (n) g.shop[s.id] = Math.min(n, s.price.length); }); return g;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { /* private mode: progress lasts until the page closes */ } };
  const SHOP = [
    { id: 'fast', n: 'Overclocked rig', d: 'Run your code at 4x speed.', s: 'chip', kind: 'up', price: [250] },
    { id: 'rack', n: 'Server rack', d: 'Run at 8x speed, and line the office with servers.', s: 'server', kind: 'up', price: [900], need: 'fast' },
    { id: 'cluster', n: 'Compute cluster', d: 'Run at 16x speed, for the long boss contracts.', s: 'db', kind: 'up', price: [2500], need: 'rack' },
    { id: 'staff', n: 'Hire an analyst', d: 'Each hire adds 10% to contract fees. Assign one analyst to gather evidence while you work an incident.', s: 'user', kind: 'up', price: [350, 700, 1200] },
    { id: 'training', n: 'Training budget', d: 'The first hint on any contract becomes free: it stops counting against your record.', s: 'log', kind: 'up', price: [400] },
    { id: 'plant', n: 'Office plant', d: 'Green and calm.', s: 'plant', price: [60] },
    { id: 'coffee', n: 'Coffee machine', d: 'For night shifts.', s: 'cafe', price: [120] },
    { id: 'rug', n: 'Floor rug', d: 'Ties the room together.', s: 'rug', price: [140] },
    { id: 'cat', n: 'Office cat', d: 'Sits on warm things. Guards nothing.', s: 'cat', price: [150] },
    { id: 'books', n: 'Bookshelf', d: 'RFCs, mostly unread.', s: 'books', price: [180] },
    { id: 'neon', n: 'Neon sign', d: 'So clients can find you in the dark.', s: 'sign', price: [200] },
    { id: 'arcade', n: 'Arcade cabinet', d: 'Morale is a security control.', s: 'tv', price: [400] },
    { id: 'wall', n: 'Wall screen', d: 'Live charts, like a real SOC.', s: 'pc', price: [500] }
  ];
  const own = id => G.shop[id] || 0, solved = k => !!(G.done[k] && G.done[k].a), stars = k => { const d = G.done[k] || {}; return [d.a, d.b, d.c]; };
  const starHTML = k => stars(k).map(x => x ? '<i>\u2605</i>' : '\u2605').join(''), count = () => MISSIONS.filter(m => solved(m.id)).length, total = () => MISSIONS.length;
  /* chapter unlocking: a chapter opens once its `needs` contracts are solved; inside it, each contract opens when the earlier ones are done */
  const chMiss = ci => MISSIONS.filter(m => m.ch === ci), needsMet = ci => (CHAPTERS[ci].needs || []).every(solved), chDone = ci => { const l = chMiss(ci); return l.length > 0 && l.every(m => solved(m.id)); };
  const open = m => { if (G.all || solved(m.id)) return true; if (!needsMet(m.ch)) return false; const l = chMiss(m.ch); return l.slice(0, l.indexOf(m)).every(x => solved(x.id)); };
  // Keep new players in Boot Camp. Players who start the campaign can skip it.
  const nextM = (training = !solved('A')) => {
    const drill = chMiss(8).find(m => !solved(m.id) && open(m));
    if (training && drill) return drill;
    for (const ci of CHAPTER_ORDER) { if (CHAPTERS[ci].name === 'Boot camp') continue; const m = chMiss(ci).find(x => !solved(x.id)); if (m && open(m)) return m; } return MISSIONS.find(m => !solved(m.id) && open(m)) || null; };
  const SKILLS = ['Coding', 'Networks', 'Defence', 'Attack', 'Response', 'Engineering'];
  const skillPct = s => { const ms = MISSIONS.filter(m => CHAPTERS[m.ch].skill === s); return ms.length ? Math.round(ms.filter(m => solved(m.id)).length / ms.length * 100) : 0; };
  const RANKS = ['Trainee', 'Junior analyst', 'Security analyst', 'Penetration tester', 'Incident responder', 'Threat hunter', 'Security architect', 'Head of security'];
  const rank = () => { const n = count() + LABS.filter(l => (G.labs[l.id] || {}).a).length, T = total() + LABS.length; return RANKS[n >= T ? 7 : n >= 72 ? 6 : n >= 58 ? 5 : n >= 42 ? 4 : n >= 26 ? 3 : n >= 10 ? 2 : n >= 1 ? 1 : 0]; };

  /* ---------- sound ---------- */
  let ac; function beep(kind) {
    if (!G.sound) return; try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const N = { tap: [[520, 0, .03]], tool: [[660, 0, .04]], good: [[523, 0, .08], [659, .09, .08], [784, .18, .16]], bad: [[196, 0, .12], [147, .13, .2]], coin: [[988, 0, .06], [1319, .07, .14]] }[kind] || [];
      N.forEach(([f, at, len]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.035, ac.currentTime + at); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + at + len); o.connect(g).connect(ac.destination); o.start(ac.currentTime + at); o.stop(ac.currentTime + at + len); });
    } catch (e) { /* sound is optional */ }
  }

  /* ---------- drawing loop shared by whatever canvases are on screen ---------- */
  let loops = [], lastT = 0; const still = () => reduceMotion();
  (function frame(t) { const dt = Math.min(60, t - lastT || 16); lastT = t; loops = loops.filter(l => l.cv.isConnected); loops.forEach(l => { if (l.cv.offsetParent !== null) l.fn(dt, still() ? 1200 : t); }); requestAnimationFrame(frame); })(0);
  function sprites(root) { root.querySelectorAll('canvas[data-s]').forEach(c => { c.width = 16; c.height = 16; Px.sprite(c.getContext('2d'), c.dataset.s, 0, 0); }); }
  const spr = s => `<canvas class="spr" data-s="${s}" aria-hidden="true"></canvas>`;

  /* ---------- screens ---------- */
  let screen = 'hq', leave = null;
  const TABS = [['hq', 'HQ', 'pc'], ['jobs', 'Jobs', 'file'], ['range', 'Range', 'router'], ['manual', 'Manual', 'log'], ['shop', 'Shop', 'till'], ['record', 'Record', 'key']];
  function show(name, body, title, subtitle) {
    if (leave) { leave(); leave = null; } screen = name; app.className = '';
    app.innerHTML = `<header class="bar"><div class="grow"><h1 class="px" style="font-size:16px;line-height:20px">${esc(title || G.company)}</h1><div class="sub">${esc(subtitle || rank())}</div></div><div class="coin" aria-label="${G.credits} credits">$${G.credits.toLocaleString('en-US')}</div></header><main class="scroll">${body}</main><nav class="tabs" aria-label="Main">${TABS.map(([id, n, s]) => `<button type="button" data-go="${id}"${id === name ? ' aria-current="page"' : ''}>${spr(s)}${n}</button>`).join('')}</nav>`; sprites(app);
  }
  function closeSheet() { const s = $('.sheet'); if (s) s.remove(); }
  function sheet(cls, html) { closeSheet(); const s = el('section', { class: 'sheet ' + cls, role: 'dialog', 'aria-label': 'Message' }); s.innerHTML = html; app.append(s); s.addEventListener('click', e => { if (e.target.closest('[data-x]')) closeSheet(); }); const f = s.querySelector('.btn'); if (f) f.focus({ preventScroll: true }); return s; }
  const GO = { hq, jobs, range: () => R.range(), incidents: () => I.board(), detection: () => I.workshop(), manual, shop, record };

  function title() { guide.create(); }

  function hq() {
    const n = nextM(), d = count(), T = total(), az = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(solved), azd = az.filter(Boolean).length;
    const office=Operations.offices[G.harbour.ops.office].name,area=Crosscurrent.sites[G.cross.area].area;
    show('hq', `${guide.panel('hq')}<div class="cc-hq"><canvas class="pix" id="oc" width="240" height="144" role="img" aria-label="${office}. ${azd} of 26 lights on the A to Z wall are lit."></canvas>
      <button data-cc="home"><span>${office} · ${area}</span><b>${G.cross.active?'Resume SOC':'City'} →</b></button><button class="rm-start" data-roam="play">Free Roam →</button></div>
      ${Underground.rep(G.under)?OS.under.banner():''}
      ${profile.card()}
      ${tutor.banner()}
      ${G.induction.step ? '' : guide.replay()}
      ${OS.card()}
      ${n ? `<section class="box"><div class="row" style="gap:14px"><div class="big-l">${n.id}</div><div><div class="sub">${d ? 'Next contract' : 'First contract'}: ${esc(n.client)}</div><h2 style="font-size:24px;line-height:28px">${esc(n.name)}</h2><div class="coin">$${pay(n)}</div></div></div><p>${mark(n.story)}</p><button type="button" class="btn" data-job="${n.id}">${n.ch===8?'Open drill '+n.id:'Open contract '+n.id}</button>${n.ch === 8 && !solved('A') ? '<button type="button" class="btn alt" data-job="A">Skip to contract A</button>' : ''}</section>`
        : `<section class="box"><h2 style="font-size:24px;line-height:28px">Every contract cleared</h2><p>All ${T} contracts are complete, from the boot camp to the Magpie. Go back for missing stars, or open your record for your certificate.</p><button type="button" class="btn" data-go="record">See certificate</button></section>`}
      <section class="box"><div class="row" style="gap:14px;align-items:flex-start">${spr('router')}<div class="grow"><h2>${R.next() ? 'Range: ' + esc(R.next().name) : 'The Range'}</h2><p class="cap">${R.next() ? 'Practise typing commands on a simulated computer for ' + esc(R.next().client) + '.' : 'Every lab is done. The night shift never ends, though.'}</p></div></div><div class="row">${R.next() ? `<button type="button" class="btn alt" data-lab="${R.next().id}">Open the terminal</button>` : ''}<button type="button" class="btn alt" data-shift="calm">Night shift</button></div></section>
      ${I.card()}
      <section class="box"><h2>${d} of ${T} contracts</h2><div class="meter" role="img" aria-label="${d} of ${T} done"><i style="width:${d / T * 100}%"></i></div><p class="cap">Earn stars for solving the task, passing the extra checks and getting every quiz answer right. Open Debrief after a solve to take the quiz.</p><button type="button" class="btn alt" data-go="jobs">See all contracts</button></section>`);
    guide.paint();profile.paintCard();
    const cv = $('#oc');
    loops.push({cv,fn:MeridianArt.office(cv,G,az)});
  }

  function jobs() {
    const nx = nextM(), tiers = []; let body = '';
    CHAPTER_ORDER.forEach(ci => {
      const c = CHAPTERS[ci], ms = chMiss(ci), openCh = G.all || needsMet(ci), done = ms.filter(m => solved(m.id)).length;
      if (!tiers.includes(c.tier)) { tiers.push(c.tier); body += `<h2 class="tier">${esc(c.tier)}</h2>`; }
      body += `<section style="display:grid;gap:10px"><div class="row" style="gap:10px;align-items:center">${c.foe ? spr(c.foe) : ''}<div class="grow"><h3>${esc(c.name)} <span class="cap">${done}/${ms.length}</span></h3><p class="cap">${esc(openCh ? c.blurb : 'To unlock, first solve ' + (c.needs || []).join(', '))}</p></div></div>
        <div class="letters">${ms.map(m => { const o = open(m), cl = solved(m.id) ? 'done' : m === nx ? 'next' : o ? '' : 'locked'; return `<button type="button" class="tile ${cl}" ${o ? `data-job="${m.id}"` : 'disabled'} aria-label="${m.id}, ${esc(m.name)}, ${o ? stars(m.id).filter(Boolean).length + ' of 3 stars' : 'locked'}"><span class="l">${m.id}</span><span class="s">${starHTML(m.id)}</span></button>`; }).join('')}</div></section>`;
    });
    const help = '<p class="cap">Tap a tile to open a lesson. Gold marks the suggested job. Finish a job to unlock the next one in its chapter.</p>';
    show('jobs', (G.induction.step==='jobs' ? guide.panel('jobs') : help)+body, 'Contracts');
    guide.paint();
  }

  function manual() {
    show('manual', `${guide.replay()}${tutor.banner(true)}<button class="cg-open" data-cg="practice"><b>Code practice</b><span>Pixel visor · ${CodeGuide.count(G)}/6 →</span></button><div><label class="cap" for="find">Search ${TERMS.length} terms</label><input class="field" id="find" type="search" autocomplete="off" autocapitalize="off" spellcheck="false"></div><div class="seg" role="tablist"><button type="button" role="tab" data-mt="t" aria-selected="true">Terms</button><button type="button" role="tab" data-mt="p" aria-selected="false">Python</button><button type="button" role="tab" data-mt="s" aria-selected="false">Sources</button></div><div id="mbody"></div>`, 'Field manual'); let tab = 't';
    const draw = () => { const q = $('#find').value.trim().toLowerCase(), hit = a => a.some(x => x.toLowerCase().includes(q)); const b = $('#mbody'); if (tab === 't') { const L = TERMS.filter(t => hit([t[0], t[1]])); b.innerHTML = L.length ? `<dl>${L.map(t => { const m = MISSIONS.find(x => x.id === t[2]); return `<div><dt>${esc(t[0])}${open(m) ? `<button type="button" data-job="${t[2]}" aria-label="Open contract ${t[2]}">${t[2]}</button>` : ''}</dt><dd>${esc(t[1])}</dd></div>`; }).join('')}</dl>` : `<p>Nothing matches "${esc(q)}". Try a shorter word.</p>`; } else if (tab === 's') { const L = SOURCES.filter(x => hit([x[0], x[1]])); b.innerHTML = `<p class="cap" style="margin:14px 0">The lessons are checked against these. They are free, and worth reading. Hexward is not connected with, or approved by, any of them.</p>` + (L.length ? `<dl>${L.map(x => `<div><dt><a href="${esc(x[2])}" target="_blank" rel="noopener noreferrer">${esc(x[0])}</a></dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>` : `<p>Nothing matches "${esc(q)}".</p>`); } else { const L = PYTHON.filter(hit); b.innerHTML = L.length ? L.map(p => `<h3 style="margin:14px 0 6px">${esc(p[0])}</h3><pre class="code">${paint(p[1])}</pre>`).join('') : `<p>Nothing matches "${esc(q)}".</p>`; b.querySelectorAll('pre.code').forEach(pre=>pre.after(el('button',{type:'button',class:'cg-link',onclick:()=>coach.open(pre.textContent)},'Explain code'))); } };
    $('#find').addEventListener('input', draw); app.querySelectorAll('[data-mt]').forEach(x => x.addEventListener('click', () => { tab = x.dataset.mt; app.querySelectorAll('[data-mt]').forEach(y => y.setAttribute('aria-selected', y === x)); draw(); })); draw();
  }

  function shop() {
    const card = s => { const n = own(s.id), full = n >= s.price.length, cost = s.price[n], pre = s.need && !own(s.need) ? SHOP.find(x => x.id === s.need) : null; return `<div class="box"><div class="shop">${spr(s.s)}<div class="grow"><h3>${esc(s.n)}${s.price.length > 1 ? ` ${n}/${s.price.length}` : ''}</h3><p class="cap">${esc(pre ? 'Needs the ' + pre.n.toLowerCase() + ' first.' : s.d)}</p></div>${full ? '<span class="coin" style="color:var(--mint)">Owned</span>' : `<button type="button" class="btn" data-buy="${s.id}" ${pre || G.credits < cost ? 'disabled' : ''}>$${cost}</button>`}</div></div>`; };
    const group = (title, items) => `<h2 class="tier">${title}</h2>` + items.map(card).join('');
    show('shop', profile.card() + group('Upgrades', SHOP.filter(s => s.kind === 'up')) + group('Your office', SHOP.filter(s => s.kind !== 'up')), 'Shop');
    profile.paintCard();
  }

  function recordText() {
    const starsTot = MISSIONS.reduce((a, m) => a + stars(m.id).filter(Boolean).length, 0);
    const L = [`Hexward training record`, `Name: ${G.name}`, `Company: ${G.company}`, `Level: ${rank()}`, `Contracts: ${count()} of ${total()}`, `Stars: ${starsTot} of ${total() * 3}`, ''];
    L.push(`Range labs: ${R.count()} of ${LABS.length}`, `Night shift: ${G.shift.seen ? `${G.shift.right} of ${G.shift.seen} alerts judged right, ${G.shift.miss} attacks missed, ${G.shift.false} false alarms, level ${G.shift.lvl}` : 'not worked yet'}`, '');
    const incidents = I.trainingLines();
    if (incidents.length) L.push('Incident Files and Detection Workshop', ...incidents, '');
    const city = OS.training();
    if (city.length) L.push('Port Meridian', ...city, '');
    L.push('Skills:'); SKILLS.forEach(s => L.push(`  ${s}: ${skillPct(s)}%`)); L.push('');
    MISSIONS.forEach(m => { const d = G.done[m.id]; if (d) L.push(`${m.id} ${m.name}: ${stars(m.id).filter(Boolean).length}/3 stars, ${G.tries[m.id] || 0} runs, ${G.hints[m.id] || 0} hints, first quiz ${d.first === null ? 'not taken' : d.first + '/' + m.quiz.length}${G.blocks[m.id] ? ', used blocks' : ''}${d.when ? ', ' + d.when : ''}`); });
    L.push(''); LABS.forEach(l => { const d = G.labs[l.id]; if (d) L.push(`Lab ${l.id.slice(1)} ${l.name}: ${R.stars(l.id).filter(Boolean).length}/3 stars, first report ${d.first === null ? 'not written' : d.first + '/' + l.report.length}${d.when ? ', ' + d.when : ''}`); }); return L.join('\n');
  }
  function record() {
    const d = count(), taken = MISSIONS.filter(m => G.done[m.id] && G.done[m.id].first !== null), right = taken.reduce((a, m) => a + G.done[m.id].first, 0), tot = taken.reduce((a, m) => a + m.quiz.length, 0);
    const T = total(), starsTot = MISSIONS.reduce((a, m) => a + stars(m.id).filter(Boolean).length, 0), incidents = I.trainingLines();
    const city = OS.training();
    show('record', `${d >= T ? `<section class="cert"><h2>Certificate of completion</h2><p>This is to record that</p><h1>${esc(G.name)}</h1><p>of ${esc(G.company)} completed all ${T} Hexward contracts, from the boot camp through A to Z and on to the Master tier.</p><p>${starsTot} of ${T * 3} stars${R.count() ? `, and ${R.count()} of ${LABS.length} labs` : ''}</p></section>` : ''}
      <section class="box"><h2>${esc(G.name)}</h2><table><tbody><tr><td>Contracts completed</td><td>${d} of ${T}</td></tr><tr><td>Stars earned</td><td>${starsTot} of ${T * 3}</td></tr><tr><td>Quiz score on your first attempt</td><td>${tot ? Math.round(right / tot * 100) + '%' : 'none yet'}</td></tr><tr><td>Hints opened</td><td>${Object.values(G.hints).reduce((a, b) => a + b, 0)}</td></tr></tbody></table></section>
      <section class="box"><h2>Skills</h2><div style="display:grid;gap:10px">${SKILLS.map(s => { const p = skillPct(s); return `<div><div class="row" style="justify-content:space-between"><span class="cap">${s}</span><span class="cap">${p}%</span></div><div class="meter" role="img" aria-label="${s} ${p} percent"><i style="width:${p}%"></i></div></div>`; }).join('')}</div><p class="cap">Each bar fills as you solve the contracts in that part of the game.</p></section>
      <section class="box"><h2>Contracts</h2><table><thead><tr><th>Contract</th><th>Runs</th><th>Stars</th></tr></thead><tbody>${MISSIONS.filter(m => G.done[m.id] || G.tries[m.id]).map(m => `<tr><td>${m.id} ${esc(m.name)}</td><td>${G.tries[m.id] || 0}</td><td>${stars(m.id).filter(Boolean).length}/3</td></tr>`).join('') || '<tr><td colspan="3">Solve your first contract and it will show here.</td></tr>'}</tbody></table><button type="button" class="btn" id="copyrec">Copy record for my trainer</button></section>
      <section class="box"><h2>The Range</h2><table><tbody><tr><td>Labs finished</td><td>${R.count()} of ${LABS.length}</td></tr><tr><td>Correct alert decisions</td><td>${G.shift.seen ? Math.round(G.shift.right / G.shift.seen * 100) + '%' : 'none yet'}</td></tr><tr><td>Attacks missed</td><td>${G.shift.miss}</td></tr><tr><td>False alarms</td><td>${G.shift.false}</td></tr></tbody></table></section>
      ${incidents.length ? `<section class="box"><h2>Incident Files and Detection Workshop</h2><ul class="incident-summary">${incidents.map(line => `<li>${esc(line)}</li>`).join('')}</ul></section>` : ''}
      ${city.length ? `<section class="box"><h2>Port Meridian</h2><ul class="incident-summary">${city.map(line => `<li>${esc(line)}</li>`).join('')}</ul></section>` : ''}
      <button class="btn alt" data-works="career">Assessments and skills portfolio</button>
      <section class="box"><h2>Move to another device</h2><p class="cap">Your progress stays on this device. To move it, copy your backup code here. On the other device, open Record and paste the code.</p><button type="button" class="btn alt" id="copyback">Copy backup code</button><label class="cap" for="paste">Paste a backup code</label><input class="field" id="paste" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="btn alt" id="restore">Load backup</button></section>
      <section class="box"><h2>Settings</h2><p class="cap">Hexward 4.2.10</p><button type="button" class="btn alt" id="snd" aria-pressed="${G.sound}">Sound: ${G.sound ? 'on' : 'off'}</button><button type="button" class="btn alt" id="all" aria-pressed="${G.all}">Trainer mode: ${G.all ? 'on' : 'off'}</button><p class="cap">Trainer mode unlocks every contract, lab, case and HexOS dispatch in any order.</p><button type="button" class="btn alt" id="wipe">Start over</button></section>
      <p class="cap" id="say" role="status"></p><textarea id="dump" class="field" readonly hidden style="min-height:140px" aria-label="Text to copy by hand"></textarea>`, 'Training record');
    const say = t => { $('#say').textContent = t; $('#say').scrollIntoView({ block: 'nearest' }); };
    const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); say(ok); } catch (e) { const d2 = $('#dump'); d2.hidden = false; d2.value = t; d2.focus(); d2.select(); say('This browser blocked copying. The text is selected below, so copy it from there.'); } };
    $('#copyrec').onclick = () => copy(recordText(), 'Record copied. Paste it into a message to your trainer.');
    $('#copyback').onclick = () => {
      const bytes = new TextEncoder().encode(JSON.stringify(G));
      let binary = '';
      for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      copy('HEX1.' + btoa(binary), 'Backup code copied.');
    };
    $('#restore').onclick = () => { let g = null; try { const s = $('#paste').value.trim(); if (s.startsWith('HEX1.')) g = valid(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.slice(5)), c => c.charCodeAt(0))))); } catch (e) { g = null; } if (!g) return say('That is not a complete backup code. It starts with HEX1. and is quite long.'); G = g; save(); record(); $('#say').textContent = 'Backup loaded.'; };
    $('#snd').onclick = () => { G.sound = !G.sound; save(); record(); beep('coin'); }; $('#all').onclick = () => { G.all = !G.all; save(); record(); };
    let sure = false; $('#wipe').onclick = e => { if (!sure) { sure = true; e.currentTarget.textContent = 'Tap again to erase everything'; e.currentTarget.classList.add('stop'); return; } G = fresh(); save(); title(); };
  }

  /* ---------- a contract ---------- */
  const pay = m => Math.round(m.pay * (1 + own('staff') * 0.1));
  const byId = id => MISSIONS.find(m => m.id === id);
  function head(m, stage) { return `<header class="bar"><button type="button" class="back" data-go="jobs" aria-label="Back to contracts">\u2190</button><div class="grow"><h1 style="font-size:16px;line-height:20px">${m.id}: ${esc(m.name)}</h1><div class="sub">${esc(m.client)}</div></div></header><div class="seg fseg">${['Learn', 'Do', 'Debrief'].map((s, i) => `<button type="button" data-stage="${i}" data-m="${m.id}" aria-pressed="${i === stage}" ${i === 2 && !solved(m.id) ? 'disabled style="opacity:.5"' : ''}>${s}</button>`).join('')}</div>`; }
  function job(id) { const m = byId(id); if (!m || !open(m)) return jobs(); if (solved(id) || G.code[id]) return field(m); learn(m); }

  function learn(m, restart=false) {
    if (m.ch!==8) return examples(m);
    shared.begin();
    app.innerHTML = head(m, 0) + `<main class="scroll bc-main"></main>
      <div class="foot bc-foot"><button type="button" class="btn alt" data-bc-back>Back</button><button type="button" class="btn" data-bc-run>Run</button></div>`;
    Basics.show(shared,m,()=>examples(m),restart);
  }

  function examples(m) {
    if (leave) { leave(); leave = null; } app.className = '';
    const cards = [{ h: m.ch===8 ? 'Drill '+m.id+' of 6' : 'Your assignment', p: m.story, client: 1 }].concat(m.learn);
    app.innerHTML = head(m, 0) + `<div class="pager" id="pager" tabindex="0" aria-label="Lesson cards">${cards.map((c, i) => `<section class="card" aria-label="Card ${i + 1} of ${cards.length}">${c.client ? `<canvas class="pix" data-pre width="200" height="132" role="img" aria-label="The client's network"></canvas>` : ''}<h2>${esc(c.h)}</h2>${c.art ? `<canvas class="pix" data-art="${i}" width="200" height="72" role="img" aria-label="${esc(c.art.map(a => a[1]).filter(Boolean).join(', '))}"></canvas>` : ''}<p>${mark(c.p)}</p>${c.client?tutor.intro(m)+'<p class="cap">Tap <b>Next</b> to try an example. When you’re ready to solve the task, tap <b>Do</b>.</p>':''}${c.w ? `<div class="toy" data-w="${c.w}"></div>` : ''}${c.code ? `${c.pre ? `<p class="cap">The game gives you these starting values</p><pre class="code given">${paint(c.pre, m)}</pre>` : ''}<pre class="code">${paint(c.code, m)}</pre>` : ''}</section>`).join('')}</div>
      <div class="foot"><button type="button" class="btn alt" id="prev">Back</button><span class="pips" aria-live="polite"></span><button type="button" class="btn" id="next">Next</button></div>`;
    app.querySelectorAll('.card').forEach((s, i) => { const card=cards[i];
      if(!i && m.ch===8){
        const replay=el('button',{type:'button',class:'bc-link',onclick:()=>learn(m,true)},'First steps · Practise from the beginning');
        s.querySelector('p').after(replay);
      }
      if(card.code){ P.example(s,m,card); coach.lesson(s,m,card); }
      if(card.prediction) s.append(coach.trial(Number(m.id)-1)); }); app.querySelectorAll('[data-w]').forEach(b => Widgets[b.dataset.w](b)); app.querySelectorAll('[data-art]').forEach(cv => { const a = cards[+cv.dataset.art].art; loops.push({ cv, fn: (dt, t) => Px.strip(cv, a, t) }); });
    const pre = $('[data-pre]'), sc = new Px.Scene(pre), w = new Eng.World(1); m.setup(w); sc.set(w.fork(), m.ch); loops.push({ cv: pre, fn: dt => sc.draw(dt, still()) });
    const pg = $('#pager'), counter = $('.pips'), at = () => Math.round(pg.scrollLeft / pg.clientWidth), to = i => pg.scrollTo({ left: i * pg.clientWidth, behavior: still() ? 'auto' : 'smooth' });
    const mk = () => { const i = at(); counter.textContent = (i + 1) + ' / ' + cards.length; $('#prev').disabled = i === 0; $('#next').textContent = i === cards.length - 1 ? 'Start' : 'Next'; };
    pg.addEventListener('scroll', mk, { passive: true }); $('#prev').onclick = () => to(at() - 1); $('#next').onclick = () => { beep('tap'); at() >= cards.length - 1 ? field(m) : to(at() + 1); }; pg.addEventListener('keydown', e => { if (e.target !== pg) return; if (e.key === 'ArrowRight') { e.preventDefault(); to(at() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); to(at() - 1); } }); mk();
  }

  /* colour code for the editor and lesson examples */
  function paint(src, m, dead) {
    const tools = m ? Object.keys(m.tools).concat((m.defs || []).map(d => d[0].split('(')[0])) : [], vars = m ? (m.vars || []).map(v => v[0]) : [];
    return src.replace(/(#[^\n]*)|([fFrR]?(?:"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|\b(0[xX][0-9a-fA-F]+|\d[\d_.]*)\b|([A-Za-z_]\w*)|([&<>])/g, (a, com, s, num, id, ch) => com ? `<span class="k-com">${esc(com)}</span>` : s ? `<span class="k-str">${esc(s)}</span>` : num ? `<span class="k-num">${num}</span>` : id ? (Py.KW.has(id) ? `<span class="k-kw">${id}</span>` : tools.includes(id) ? `<span class="k-tool">${id}</span>` : vars.includes(id) ? `<span class="k-var">${id}</span>` : id) : esc(ch));
  }

  function field(m) {
    if (leave) { leave(); leave = null; } app.className = ''; let seed = 1 + Math.floor(Math.random() * 9999), tab = 'task', running = false, stop = false, spd = field.spd || 1, out = [], lines = null, shown = 0; const touch = matchMedia('(pointer: coarse)').matches;
    app.innerHTML = head(m, 1) + `<div class="field-wrap"><div class="scene"><canvas class="pix" id="sc" role="img" aria-label="The client's network. Tap a device to inspect it."></canvas><button type="button" class="info" id="info" hidden></button></div>
      <div class="tick"><span class="msg" id="msg" role="status">Tap a device to inspect it.</span><span class="gp" id="gp"></span></div><div class="vb" id="vb" aria-hidden="true" hidden></div>
      <div class="seg fseg" role="tablist">${[['task', 'Task'], ['code', 'Code'], ['out', 'Output']].map(([k, n]) => `<button type="button" role="tab" data-t="${k}">${n}</button>`).join('')}</div>
      <div class="panel" id="p-task"></div><div class="panel" id="p-blocks"></div>
      <div class="ed" id="p-code"><div class="ed-in"><div class="gut"><div id="gut"></div></div><div class="lay"><div class="hl" id="hl" hidden></div><pre id="pre" aria-hidden="true"></pre></div><textarea id="ta" aria-label="Your code" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" wrap="off"></textarea></div></div>
      <div class="panel" id="p-out"><div class="con" id="con"><span class="cap">Tap Run to test your code. Anything you print will appear here.</span></div></div><div class="keys" id="keys" aria-label="Code keys"></div>
      <div class="runbar"><button type="button" class="btn alt" id="more" aria-label="Code options">...</button><button type="button" class="btn alt" id="spd" aria-label="Speed">${spd}x</button><button type="button" class="btn alt" id="explain">Explain</button><button type="button" class="btn go" id="run">Run</button></div></div>`;
    const ta = $('#ta'), pre = $('#pre'), gut = $('#gut'), hl = $('#hl'), wrap = $('.field-wrap'), msg = $('#msg'), scene = new Px.Scene($('#sc')); ta.value = G.code[m.id] !== undefined ? G.code[m.id] : m.starter;
    let world; const load = () => { world = new Eng.World(seed); m.setup(world); scene.set(world.fork(), m.ch); world.fx = []; pips(world); }; loops.push({ cv: $('#sc'), fn: dt => scene.draw(dt, still()) });
    const pips = w => { let g; try { g = Eng.goals(m, w); } catch (e) { g = []; } $('#gp').innerHTML = g.map(x => `<i class="${x.done ? 'on' : ''}"></i>`).join(''); $('#gp').setAttribute('aria-label', `${g.filter(x => x.done).length} of ${g.length} goals`); app.querySelectorAll('.goal').forEach((el2, i) => { if (g[i]) { el2.classList.toggle('on', g[i].done); el2.firstElementChild.textContent = g[i].done ? '\u2713' : ''; } }); return g; };

    /* Preserve deliberate line breaks and group numbered steps for screen readers. */
    function instructions(text) {
      const lines = text.split('\n');
      let list = false, html = '';
      for (const line of lines) {
        const step = line.match(/^(\d+)\.\s+(.+)$/);
        if (step && !list) { html += '<ol>'; list = true; }
        if (!step && list) { html += '</ol>'; list = false; }
        if (line.trim()) html += step ? `<li value="${step[1]}">${mark(step[2])}</li>` : `<p>${mark(line)}</p>`;
      }
      return html + (list ? '</ol>' : '');
    }
    function task() {
      const g = Eng.goals(m, world), val = v => { const s = Py.repr(Py.fromJS(v)); return s.length > 90 ? s.slice(0, 90) + ' ...' : s; };
      $('#p-task').innerHTML = `<div class="task-steps">${instructions(m.task)}</div>${tutor.intro(m,true)}${coach.task(m)}${m.ch===8?'<p class="cap">Choose <b>Edit code</b> to type, or <b>Use blocks</b> to put the lines in order. Then tap <b>Run</b>.</p>':''}<h3>Goals</h3><div style="display:grid;gap:6px">${g.map(x => `<div class="goal"><i></i><span>${esc(x.text)}</span></div>`).join('')}</div>
        <div class="row"><button type="button" class="btn" id="wr">Edit code</button><button type="button" class="btn alt" id="bl">Use blocks</button></div>
        ${Object.keys(m.tools).length || m.defs ? `<h3>${m.defs?.length && !Object.keys(m.tools).length ? 'Function to write' : 'Available tools'}</h3>` : ''}${Object.values(m.tools).map(t => `<div class="tool"><code>${esc(t.sig)}</code><p class="cap">${esc(t.doc)}</p></div>`).join('')}${(m.defs || []).map(d => `<div class="tool d"><code>${esc(d[0])}</code><p class="cap">${esc(d[1])}</p></div>`).join('')}
        ${m.vars ? `<h3>Starting values</h3>${m.vars.map(([n, d]) => `<div class="tool v"><code>${esc(n)}</code><p class="cap">${esc(d)}</p><p class="cap" style="overflow-wrap:anywhere">${esc(val(world.vars[n]))}</p></div>`).join('')}` : ''}<h3>Need help?</h3><div id="hints" style="display:grid;gap:10px"></div>`; hints(); pips(world);
      $('[data-starter]').onclick=()=>coach.open(m.starter,m,undefined,{vars:world.vars});
      $('#wr').onclick = () => { beep('tap'); pick('code'); ta.focus(); }; $('#bl').onclick = () => { beep('tap'); pick('blocks'); };
    }
    function hints() { const n = m.hints.length; $('#hints').innerHTML = m.hints.slice(0, shown).map((h, i) => `<div class="hint"><b>${i + 1}.</b> ${mark(h)}</div>`).join('') + (shown > n ? `<pre class="code">${paint(m.solution, m)}</pre>` : '') + (shown <= n ? `<button type="button" class="btn alt" id="hint">${shown < n ? `Show hint ${shown + 1} of ${n}` : 'Show a complete solution'}</button>` : '<p class="cap">Compare the lines above with your version. Open Code to make changes, then tap Run.</p>'); if(shown>n) $('#hints').append(el('button',{type:'button',class:'cg-link',onclick:()=>coach.open(m.solution,m,undefined,{vars:world.vars})},'Explain this solution'));
      const b = $('#hint'); if (b) b.onclick = () => { shown++; if (!solved(m.id)) { const counted = own('training') ? Math.max(0, shown - 1) : shown; G.hints[m.id] = Math.max(G.hints[m.id] || 0, counted); } save(); hints(); const items = $('#hints'); items.children[shown-1]?.scrollIntoView({block:'nearest'}); }; }
    function pick(t) {
      tab = t;
      // Give the instructions room on phones. Code and Run always bring the scene back.
      wrap.classList.toggle('reading-drill', !running && m.ch === 8 && t === 'task');
      wrap.classList.toggle('building', !running && t === 'blocks');
      if (t === 'blocks' && !$('#p-blocks').children.length) P.blocks($('#p-blocks'), m, src => { ta.value = src; changed(); if (!solved(m.id)) G.blocks[m.id] = 1; save(); pick('code'); msg.textContent = 'Tap Run to test your code.'; }); ['task', 'code', 'out', 'blocks'].forEach(k => { $('#p-' + k).hidden = k !== t; }); $('#keys').hidden = t !== 'code'; app.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === (t === 'blocks' ? 'task' : t))); if (t === 'code') { draw(); sync(); } if (t !== 'code') ta.blur(); }
    app.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => pick(b.dataset.t); });

    /* Use the cursor line, including in an unfinished draft. */
    function explainEditor(line) {
      if (running) return;
      const n=line??ta.value.slice(0,ta.selectionStart).split('\n').length-1;
      ta.blur(); coach.open(ta.value,m,n,{vars:world.vars});
    }
    $('#explain').onclick=()=>explainEditor();

    /* editor */
    let mk = null; const draw = () => { pre.innerHTML = paint(ta.value, m) + '\n'; const n = ta.value.split('\n').length; gut.innerHTML = Array.from({ length: n }, (_, i) => mk && mk.line === i + 1 ? `<span class="${mk.err ? 'err' : 'now'}">${i + 1}</span>` : i + 1).join('\n'); hl.hidden = !mk; if (mk) { hl.className = 'hl' + (mk.err ? ' err' : ''); hl.style.top = 8 + (mk.line - 1) * 24 - ta.scrollTop + 'px'; } };
    const sync = () => { pre.style.transform = `translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`; gut.style.transform = `translateY(${-ta.scrollTop}px)`; if (mk) hl.style.top = 8 + (mk.line - 1) * 24 - ta.scrollTop + 'px'; };
    const at = (line, err) => { mk = line ? { line, err } : null; if (line) { const y = (line - 1) * 24, h = ta.clientHeight; if (y < ta.scrollTop || y > ta.scrollTop + h - 60) ta.scrollTop = Math.max(0, y - h / 3); } draw(); sync(); };
    const changed = () => { const c = Py.clean(ta.value); if (c !== ta.value) { const p = ta.selectionStart + (c.length - ta.value.length); ta.value = c; ta.setSelectionRange(p, p); } G.code[m.id] = ta.value; save(); mk = null; draw(); sync(); keys(); };
    const type = (s, back) => { ta.focus(); const a = ta.selectionStart; if (!(document.execCommand && document.execCommand('insertText', false, s))) { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); changed(); } if (back) ta.setSelectionRange(a + s.length - back, a + s.length - back); };
    ta.addEventListener('input', changed); ta.addEventListener('scroll', sync, { passive: true }); ta.addEventListener('click', () => keys()); ta.addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) keys(); });
    ta.addEventListener('keydown', e => {
      if (e.isComposing) return; const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value, ls = v.lastIndexOf('\n', a - 1) + 1, before = v.slice(ls, a);
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); return; }
      if (e.key === 'Enter') { e.preventDefault(); let ind = /^ */.exec(before)[0]; if (/:\s*(#.*)?$/.test(before)) ind += '    '; else if (/^\s*(return|break|continue|pass)\b/.test(before)) ind = ind.slice(4); type('\n' + ind); }
      else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); indent(1); } else if (e.key === 'Tab' && /^ /.test(before)) { e.preventDefault(); indent(-1); } else if (e.key === 'Escape') ta.blur();
      else if (e.key === 'Backspace' && a === b && before.length && /^ +$/.test(before)) { e.preventDefault(); ta.setSelectionRange(a - ((before.length - 1) % 4 + 1), a); if (!document.execCommand('delete')) { ta.setRangeText('', ta.selectionStart, ta.selectionEnd, 'end'); changed(); } }
    });
    function indent(d) { const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd; if (a === b && d > 0) return type('    '); const s = v.lastIndexOf('\n', a - 1) + 1; let e2 = v.indexOf('\n', b); if (e2 < 0) e2 = v.length; const t = v.slice(s, e2).split('\n').map(l => d > 0 ? '    ' + l : l.replace(/^ {1,4}/, '')).join('\n'); ta.focus(); ta.setSelectionRange(s, e2); type(t); if (a === b) { const p = Math.max(s, a - 4); ta.setSelectionRange(p, p); } else ta.setSelectionRange(s, s + t.length); }
    const toolNames = Object.keys(m.tools), defN = (m.defs || []).map(d => d[0].split('(')[0]), varN = (m.vars || []).map(v => v[0]);
    function keys() {
      const w = /[A-Za-z_]\w*$/.exec(ta.value.slice(0, ta.selectionStart)); let sug = []; if (w && document.activeElement === ta) { const p = w[0], mine = [...new Set(ta.value.match(/[A-Za-z_]\w{2,}/g) || [])]; sug = [...new Set([...toolNames, ...varN, ...defN, ...mine, 'range', 'print', 'return', 'continue', 'startswith', 'append', 'sorted', 'split', 'replace', 'len', 'str', 'True', 'False', 'not in'])].filter(x => x !== p && x.startsWith(p)).slice(0, 4); }
      const K = (touch ? [['Done', 'H', '', 'Done typing']] : []).concat([['\u21E5', 'in', '', 'Indent'], ['\u21E4', 'de', '', 'Remove indent']]); toolNames.forEach(t => K.push([t, 't:' + t, 't'])); varN.forEach(t => K.push([t, t, 'v'])); [['for', 'for ', 'w'], ['in', ' in ', 'w'], ['if', 'if ', 'w'], ['else', 'else:', 'w'], ['print', 't:print', ''], [':', ':'], ['=', ' = '], ['==', ' == '], ['!=', ' != '], ['"', 'p:""'], ['( )', 'p:()'], ['[ ]', 'p:[]'], ['.', '.'], [',', ', '], ['+', ' + '], ['_', '_'], ['<', ' < '], ['>', ' > '], ['not', 'not ', 'w'], ['and', ' and ', 'w'], ['def', 'def ', 'w'], ['return', 'return ', 'w'], ['#', '# '], ['\u2190', 'L', '', 'Cursor left'], ['\u2192', 'R', '', 'Cursor right'], ['undo', 'U', '']].forEach(k => K.push(k));
      const box = $('#keys'), x = sug.length ? 0 : box.scrollLeft; box.innerHTML = sug.map(s => `<button type="button" class="sug" data-k="s:${esc(s)}">${esc(s)}</button>`).join('') + K.map(k => `<button type="button" class="${k[2] || ''}" data-k="${esc(k[1])}"${k[3] ? ` aria-label="${k[3]}"` : ''}>${esc(k[0])}</button>`).join(''); box.scrollLeft = x;
    }
    $('#keys').addEventListener('mousedown', e => e.preventDefault()); $('#keys').addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; beep('tap');
      if (k === 'H') return ta.blur(); if (k === 'in') return indent(1); if (k === 'de') return indent(-1); if (k === 'U') { ta.focus(); document.execCommand('undo'); return; } if (k === 'L' || k === 'R') { ta.focus(); const p = Math.max(0, ta.selectionStart + (k === 'L' ? -1 : 1)); ta.setSelectionRange(p, p); return; }
      if (k.startsWith('s:')) { const w = /[A-Za-z_]\w*$/.exec(ta.value.slice(0, ta.selectionStart)); ta.focus(); if (w) ta.setSelectionRange(ta.selectionStart - w[0].length, ta.selectionStart); return type(k.slice(2)); }
      if (k.startsWith('t:')) { const n = k.slice(2), zero = m.tools[n] && m.tools[n].fn.length === 1; return type(n + '()', zero ? 0 : 1); } if (k.startsWith('p:')) return type(k.slice(2), 1);
      type(/^ /.test(k) && /(^|\s)$/.test(ta.value.slice(0, ta.selectionStart)) ? k.slice(1) : k);
    });
    /* while the phone keyboard is up, give the editor all the room */
    let ft; const typing = on => { wrap.classList.toggle('typing', on); app.classList.toggle('typing', on); if (on) { clearTimeout(ft); ft = setTimeout(() => { const v = window.visualViewport; wrap.classList.toggle('nokb', !v || v.height > screenH * .85); }, 500); } else wrap.classList.remove('nokb'); setTimeout(() => { draw(); sync(); }, 60); }; const screenH = window.innerHeight;
    if (touch) { ta.addEventListener('focus', () => typing(true)); ta.addEventListener('blur', () => typing(false)); $('.runbar').addEventListener('mousedown', e => { if (e.target.id !== 'run') e.preventDefault(); }); }

    /* inspect */
    $('#sc').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(), k = Math.min(r.width / Eng.W, r.height / Eng.H), ox = (r.width - Eng.W * k) / 2, oy = (r.height - Eng.H * k) / 2, h = scene.hit((e.clientX - r.left - ox) / k, (e.clientY - r.top - oy) / k), b = $('#info'); if (!h || !h.info) { b.hidden = true; scene.sel = null; return; } scene.sel = h.id; b.hidden = false; b.innerHTML = Object.keys(h.info).map(q => `<div><span>${esc(q.replace(/_/g, ' '))}:</span> ${esc(typeof h.info[q] === 'string' ? h.info[q] : Py.repr(Py.fromJS(h.info[q])))}</div>`).join(''); beep('tap'); });
    $('#info').onclick = () => { $('#info').hidden = true; scene.sel = null; };

    /* menu */
    $('#more').onclick = () => { ta.blur(); const s = sheet('', `<h2>Code options</h2><button type="button" class="btn" data-new>Try new data</button><p class="cap">Try your code with different starting values. Your edits will stay in place.</p><button type="button" class="btn alt" data-reset>Restore starter code</button><button type="button" class="btn alt" data-x>Close</button>`); s.querySelector('[data-new]').onclick = () => { if (running) return; seed = 1 + Math.floor(Math.random() * 9999); load(); task(); closeSheet(); msg.textContent = 'New data ready. Tap Task.'; }; s.querySelector('[data-reset]').onclick = () => { ta.value = m.starter; changed(); closeSheet(); pick('code'); }; };
    $('#spd').onclick = e => { const L = [1, 2].concat(own('fast') ? [4] : [], own('rack') ? [8] : [], own('cluster') ? [16] : []); spd = L[(L.indexOf(spd) + 1) % L.length]; field.spd = spd; e.currentTarget.textContent = spd + 'x'; if (L.length === 2) msg.textContent = 'The shop sells faster rigs.'; };

    /* run */
    const nap = ms => new Promise(r => setTimeout(r, ms)), print = t => { if (out.length < 400) out.push(t); else if (out.length === 400) out.push('... (more lines hidden)'); msg.textContent = t.split('\n').pop() || ' '; };
    /* the player's variables, live: whatever changed last comes first */
    let vals = new Map(); const watch = s => { const now = s.peek(), fresh = now.filter(v => vals.get(v.n) !== v.v), rest = now.filter(v => !fresh.includes(v)); now.forEach(v => vals.set(v.n, v.v)); const b = $('#vb'); b.hidden = !now.length; if (fresh.length) b.innerHTML = fresh.concat(rest).slice(0, 5).map((v, i) => `<span class="${i < fresh.length ? 'new' : ''}"><b>${esc(v.n)}</b> = ${esc(v.v.length > 34 ? v.v.slice(0, 34) + ' ...' : v.v)}</span>`).join(''); };
    async function play(w) { while (w.fx.length && !stop) { const f = w.fx.shift(), d = scene.play(f); if (f.t === 'say') beep('tool'); if (d) await nap(d / spd); } }
    $('#run').onclick = () => { if (running) { stop = true; return; } go(); };
    async function go() {
      if (running) return; running = true; stop = false; out = []; ta.blur(); closeSheet(); $('#info').hidden = true; scene.sel = null; pick('code'); $('#explain').disabled = true; $('#run').textContent = 'Stop'; $('#run').classList.add('stop'); ta.readOnly = true; G.tries[m.id] = (G.tries[m.id] || 0) + (solved(m.id) ? 0 : 1); save(); msg.textContent = 'Running...';
      let err = null, s; vals = new Map(); const src = ta.value; try {
        s = Eng.open(m, seed, src, print); world = s.w; scene.set(s.view, m.ch); let quiet = 0;
        for (; ;) {
          if (stop) break; const r = s.gen.next(); if (r.done) break;
          if (r.value.line) { quiet++; if (quiet <= 28) { at(r.value.line); watch(s); await nap((quiet < 12 ? 120 : 45) / spd); } else if (quiet % 600 === 0) { at(r.value.line); watch(s); await nap(0); } }
          if (s.w.fx.length) { quiet = Math.min(quiet, 8); await play(s.w); if (stop) break; pips(s.w); } if (s.w.fail) break;
        } if (!stop) await play(s.w);
      } catch (e) { err = e; if (!(e instanceof Py.PyErr)) { console.error(e); err = new Py.PyErr('GameError', 'the game itself tripped over this code', null, 'Please report it to whoever looks after this game.'); } }
      if (!app.contains(ta)) return; running = false; ta.readOnly = false; $('#explain').disabled = false; $('#run').textContent = 'Run'; $('#run').classList.remove('stop'); at(null); $('#vb').hidden = true; const ends = s ? s.peek() : [];
      const con = $('#con'); con.innerHTML = (out.length ? esc(out.join('\n')) : '<span class="cap">Your code printed nothing. Use print() to see what is inside a variable.</span>') + (err ? `\n\n<span style="color:var(--coral)">${esc(err.type)}: ${esc(err.message)}${err.line ? ` (line ${err.line})` : ''}</span>` : '') + (ends.length ? `\n\n<span class="cap">What your variables held at the end:</span>\n${ends.slice(0, 12).map(v => `<span class="k-var">${esc(v.n)}</span> = ${esc(v.v.length > 200 ? v.v.slice(0, 200) + ' ...' : v.v)}`).join('\n')}` : '');
      if (stop) { msg.textContent = 'Stopped.'; load(); return; }
      if (err) { if (err.line) at(err.line, true); beep('bad'); msg.textContent = 'Check your code.'; const dialog=sheet('bad', `<h2>${err.line ? `Line ${err.line} needs a fix` : 'Check your code'}</h2><p>${esc(err.message[0].toUpperCase() + err.message.slice(1))}.</p>${err.tip ? `<p>${esc(err.tip)}</p>` : ''}<p class="cap">${esc(err.type)} · Tap Task for instructions and hints.</p><div class="row"><button type="button" class="btn" data-x>Edit code</button><button type="button" class="btn alt" data-why>Explain line</button></div>`); dialog.querySelector('[data-why]').onclick=()=>explainEditor(err.line?err.line-1:undefined); return; }
      const g = pips(s.w); if (s.w.fail || g.some(x => !x.done)) { beep('bad'); const miss = g.filter(x => !x.done); msg.textContent = s.w.fail ? 'Check the task and try again.' : 'Check the remaining goals.'; const b = sheet('bad', `<h2>${s.w.fail ? 'Check this step' : 'Still to do'}</h2>${m.ch===8 && !s.w.fail ? '<p>'+mark(Learning.nextStep(m.id,s.w))+'</p>' : ''}${s.w.fail ? `<p>${esc(s.w.fail)}</p>` : `<div style="display:grid;gap:8px">${miss.map(x => `<div class="goal"><i></i><span>${esc(x.text)}${x.note ? `<br><span class="cap">${esc(x.note)}</span>` : ''}</span></div>`).join('')}</div>`}<div class="row"><button type="button" class="btn" data-x>Back to code</button><button type="button" class="btn alt" data-h>Hints</button></div>${out.length ? '<button type="button" class="btn alt" data-o>View output</button>' : ''}`); const o = b.querySelector('[data-o]'), h = b.querySelector('[data-h]'); if (o) o.onclick = () => { closeSheet(); pick('out'); }; if (h) h.onclick = () => { closeSheet(); pick('task'); $('#hints').scrollIntoView({block:'nearest'}); }; return; }
      win(src);
    }
    function win(src) {
      let bad = null; if (!m.fixed) for (let i = 1; i <= 6 && !bad; i++) { const r = Eng.headless(m, seed + i * 7919, src); if (!r.pass) bad = r.error ? `Python stopped with: ${r.error.message}.` : r.fail || r.goals.filter(x => !x.done).map(x => x.text + (x.note ? '. ' + x.note : '')).join('. '); }
      const d = G.done[m.id] = G.done[m.id] || { a: false, b: false, c: false, first: null, when: '' }, first = !d.a, bonus = !bad && !d.b; let earn = 0; if (first) { G.memory[m.id]={due:Date.now()+86400000,level:0,turn:0,retry:false}; earn += pay(m); d.when = new Date().toISOString().slice(0, 10); } if (bonus) earn += 40; d.a = true; if (!bad) d.b = true; G.credits += earn; save(); beep('good'); msg.textContent = 'Contract complete.';
      const unlock=first && count()===1?'Pulse jacket':first && count()===3?'Afterglow colour':'';
      const chapWon = chDone(m.ch), chp = CHAPTERS[m.ch], fin = m.id === 'ZZ';
      const banner = fin ? `<div class="hint" style="border-color:var(--yolk)"><b>Campaign complete.</b> You stopped the Magpie. Head back to HQ for HexOS and the Range.</div>` : chapWon ? `<div class="hint"><b>${esc(chp.name)} cleared.</b> ${m.ch===8?'You’ve finished all six drills. Choose a client contract in Jobs.':'Open Jobs to choose your next contract.'}</div>` : '';
      const s = sheet('good', `<h2>${fin ? 'The last contract' : m.ch===8?'Drill complete':'Contract complete'}</h2><div class="stars" aria-label="${stars(m.id).filter(Boolean).length} of 3 stars">${starHTML(m.id)}</div><p>${mark(m.win)}</p>${banner}${unlock?`<p class="hint yes">${unlock} unlocked! Tap your portrait at HQ to equip it.</p>`:''}${bad ? `<div class="hint"><b>Try for a second star.</b> Your code worked here. It missed a goal when the starting values changed. ${esc(bad)}</div>` : m.fixed ? '' : '<p class="cap">Your code also worked with six other sets of starting values.</p>'}${earn ? `<div class="coin">+$${earn}</div>` : ''}<div class="row"><button type="button" class="btn" data-d>Debrief</button><button type="button" class="btn alt" data-x>Stay here</button></div>`); s.querySelector('[data-d]').onclick = () => debrief(m); const b = app.querySelector('[data-stage="2"]'); if (b) { b.disabled = false; b.style.opacity = 1; }
    }
    leave = () => { stop = true; clearTimeout(ft); }; load(); task(); keys(); pick(G.code[m.id] !== undefined && !solved(m.id) ? 'code' : 'task');
  }

  function debrief(m) {
    if (leave) { leave(); leave = null; } app.className = ''; if (!solved(m.id)) return field(m); const nx = nextM(m.ch===8);
    app.innerHTML = head(m, 2) + `<main class="scroll"><button class="btn alt" id="jump-quiz">${G.done[m.id].c?'Retake quiz':'Take quiz for a star'} ↓</button><section class="box"><h2>${m.ch===8?'Try this in Python 3':'In the real world'}</h2><pre class="cmd" tabindex="0">${esc(m.real.cmd)}</pre><p>${mark(m.real.p)}</p></section><section class="box"><h2>Why it matters</h2><p>${mark(m.real.flip)}</p><p class="cap">Look up: ${esc(m.real.ref)}</p></section><section class="box" id="quiz"></section><p class="cap">Open <b>Manual → Memory practice</b> to revisit a skill. When a review is due, you’ll also see it at HQ.</p></main><div class="foot">${nx ? `<button type="button" class="btn" style="flex:1" data-job="${nx.id}">Next: ${nx.id}, ${esc(nx.name)}</button>` : '<button type="button" class="btn" style="flex:1" data-go="record">See certificate</button>'}</div>`;
    if(m.ch===8) $('main .cmd').after(el('button',{type:'button',class:'cg-link',onclick:()=>coach.open(m.real.cmd)},'Explain Python'));
    $('#jump-quiz').onclick = () => { $('#quiz').scrollIntoView({block:'start'}); $('#quiz .ans')?.focus({preventScroll:true}); };
    $('#quiz').insertAdjacentHTML('afterend', OS.fromLesson(m.id));
    quiz($('#quiz'), m.quiz, 'Quiz', ok => {
      const d = G.done[m.id]; if (d.first === null) d.first = ok; const all = ok === m.quiz.length; let e = 0; if (all && !d.c) { d.c = true; e = 40; G.credits += e; beep('good'); } save();
      return `<h2>${ok} of ${m.quiz.length} right</h2><div class="stars">${starHTML(m.id)}</div><p>${all ? 'Quiz star earned.' : 'Tap Try again. Get every answer right in one round to earn the quiz star.'}</p>${e ? `<div class="coin">+$${e}</div>` : ''}<button type="button" class="btn alt" data-stage="0" data-m="${m.id}">Reread cards</button>`;
    });
  }
  /* ask a list of questions, one at a time, answers shuffled. done(n right) returns the closing HTML. */
  function quiz(Q, L, label, done) {
    let i = 0, ok = 0; const mix = a => { a = a.map((t, k) => ({ t, k })); for (let j = a.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1));[a[j], a[r]] = [a[r], a[j]]; } return a; };
    const ask = () => { const q = L[i], A = mix(q.a); Q.innerHTML = `<h2>${label} ${i + 1} of ${L.length}</h2><p>${mark(q.q)}</p>${A.map(x => `<button type="button" class="ans" data-a="${x.k}">${esc(x.t)}</button>`).join('')}<div class="why" role="status"></div>`; Q.querySelectorAll('.ans').forEach(b => { b.onclick = () => { const r = +b.dataset.a === q.c; if (r) ok++; beep(r ? 'coin' : 'bad'); Q.querySelectorAll('.ans').forEach(z => { z.disabled = true; if (+z.dataset.a === q.c) z.classList.add('yes'); }); if (!r) b.classList.add('nope'); const w = Q.querySelector('.why'); w.innerHTML = `<p style="margin-bottom:12px"><b>${r ? 'Right.' : 'Not quite.'}</b> ${mark(q.why)}</p><button type="button" class="btn" style="width:100%">${i + 1 < L.length ? 'Next question' : 'Finish'}</button>`; const n = w.querySelector('.btn'); n.onclick = () => { i++; i < L.length ? ask() : end(); }; n.scrollIntoView({ block: 'nearest' }); }; }); };
    const end = () => { Q.innerHTML = done(ok); if (ok < L.length) { const b = el('button', { type: 'button', class: 'btn', onclick: () => { i = 0; ok = 0; ask(); } }, 'Try again'); Q.append(b); } }; ask();
  }

  /* ---------- taps that lead somewhere ---------- */
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-go],[data-job],[data-stage],[data-buy],[data-lab],[data-shift]'); if (!b || b.disabled) return; const d = b.dataset; beep('tap');
    if (d.go) GO[d.go](); else if (d.job) job(d.job); else if (d.lab) R.lab(d.lab); else if (d.shift) R.shift(d.shift); else if (d.stage) { const m = byId(d.m); [learn, field, debrief][+d.stage](m); }
    else if (d.buy) { const s = SHOP.find(x => x.id === d.buy), n = own(s.id), c = s.price[n]; if (c !== undefined && G.credits >= c) { G.credits -= c; G.shop[s.id] = n + 1; save(); beep('coin'); const y = $('main').scrollTop; shop(); $('main').scrollTop = y; } }
  });

  /* the parts that live in their own files */
  const shared = { $, app, esc, mark, beep, spr, sprites, still, paint, save, show, sheet, closeSheet, quiz, own, get G() { return G; }, loop: l => loops.push(l), leave: f => { leave = f; }, begin: () => { if (leave) { leave(); leave = null; } app.className = ''; } }, P = Practice(shared), R = RangeUI(shared), I = IncidentUI(shared);
  const OS = HexOS(shared), profile = OperatorUI(shared);
  const guide = shared.guide = FirstShiftUI(shared, GO, job);
  const coach = shared.coach = CodeGuide.ui(shared);
  const tutor = Learning.ui(shared);

  /* keep the layout above the phone keyboard */
  const vv = window.visualViewport, fit = () => { document.documentElement.style.setProperty('--h', (vv ? Math.round(vv.height) : window.innerHeight) + 'px'); if (vv) app.style.transform = vv.offsetTop > 1 ? `translateY(${vv.offsetTop}px)` : ''; }; if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } window.addEventListener('resize', fit); fit();

  function boot(kept) { let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; } G = valid(d) || valid(kept && kept.save) || fresh(); G.name ? hq() : title(); }
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ save: G })); if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
  /* offline support when installed from a normal website */
  if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
