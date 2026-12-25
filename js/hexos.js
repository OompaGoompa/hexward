window.HexOS = function (A) {
  'use strict';
  const { app, $, show, esc, spr, save, beep } = A;
  const H = Harbour, O = Operations;
  let area = A.G.cross.area, lastArea = -1, lastCase = null;
  const state = () => A.G.harbour;
  const available = (client, i) => H.available(state(), client, i, A.G.all);
  const stars = (client, i) => H.stars(state(), client, i);
  const active = client => state().deployed[client.id];
  const total = () => state().news.length;
  const jobs = HARBOUR.flatMap(client => client.shifts.map((shift, i) => ({
    client, shift, i, id: H.key(client, i)
  })));
  const byId = id => jobs.find(job => job.id === id);
  const pending = () => jobs.filter(job => available(job.client, job.i) && !stars(job.client, job.i));
  const signed = client => H.trust(state(), client) > 0;
  const festivalReady = () => O.clients(0).every(c => stars(c, 0) && stars(c, 1));
  const district = client => ({
    open: available(client, H.current(state(), client)),
    lit: signed(client) || !!active(client),
    done: client.shifts.every((_, i) => stars(client, i))
  });
  const rank = () => {
    const trust = HARBOUR.reduce((sum, client) => sum + H.trust(state(), client), 0);
    return trust === 81 ? 'Meridian legend' : trust >= 54 ? 'City guardian' : trust >= 25 ? 'Harbour guardian' : trust >= 14 ? 'City partner' : trust >= 5 ? 'Trusted responder' : 'Local operator';
  };
  const toolbar = title => `<div class="hx-toolbar">
    <button class="hx-home" data-hx="home">← HexOS</button><h2>${esc(title)}</h2></div>`;
  const action = (route, label, job, alt = false) =>
    `<button class="btn${alt ? ' alt' : ''}" data-hx="${route}" data-ticket="${job.id}">${esc(label)}</button>`;
  OperationsUI(A, { toolbar, table, download });
  const air = ForensicsUI(A, { toolbar, download });
  const soc = SocUI(A, { toolbar, download });
  const academy = AcademyUI(A, { toolbar, download });
  const works = WorksUI(A, { toolbar, download });
  const yard = YardUI(A, { toolbar, download });
  const identity = IdentityUI(A, { toolbar, download });
  const station = StationUI(A, { toolbar, download });
  const cloud = CloudUI(A, { toolbar, download });
  const intel = IntelUI(A, { toolbar, download });
  const turnstile = TurnstileUI(A, { toolbar, download });
  const cold = ColdUI(A, { toolbar, download });
  const night = NightUI(A, { toolbar, download });
  const highrise = HighriseUI(A, { toolbar, download });
  const under = UnderUI(A, { toolbar, download });
  const roam = RoamUI(A, { toolbar, download });
  const cross = CrossUI(A, { toolbar, download });
  const map = () => `<div class="seg hx-areas">${O.districts.map((name, i) =>
    `<button data-area="${i}" aria-pressed="${area === i}">${name}</button>`).join('')}</div>
    <div class="hx-map"><canvas class="pix" width="240" height="128" id="harbour-map" role="img" aria-label="Port Meridian · ${O.districts[area]}"></canvas>
    <div class="hx-sites">${O.clients(area).map((client,n) => `<button data-hx="client" data-ticket="${H.key(client, H.current(state(), client))}">
      <span>${client.short}</span><small>${mapStatus(client,n)}</small></button>`).join('')}</div></div>`;
  function mapStatus(client,n){
    if(n===Crosscurrent.sites[area].index){
      const v=MeridianArt.view(A.G,area);
      if(v.storm)return v.held?'Feed stale':'On site';
      if(v.done)return 'Restored';
    }
    return district(client).done?'Cleared':district(client).open?'Request':signed(client)?'On watch':'Referral';
  }

  function animate(refresh) {
    const cv = $('#harbour-map');
    const districts = O.clients(area).map(district);
    const ops = state().ops;
    const v=MeridianArt.view(A.G,area);
    const sky = ops.theme === 'auto' ? ['day','dusk','night','storm'][v.weather] : ops.theme;
    if(v.done)districts[Crosscurrent.sites[area].index].lit=true;
    A.loop({ cv, fn: HarbourSkyline(cv, districts, area === 0 && festivalReady(), area, sky,v) });
    app.querySelectorAll('[data-area]').forEach(b => b.onclick = () => { area = Number(b.dataset.area); refresh(); });
  }

  function card() {
    const next = pending()[0];
    return `<button class="hx-launch" data-hx="home">${spr('pc')}
      <span><b class="px">Open HexOS</b><small>${next ? esc(next.client.name + ' · ' + next.shift.subject) : 'Port Meridian · ' + rank()}</small></span>
      <span class="hx-arrow">→</span></button>`;
  }

  function customize() {
    const prefs = A.G.works;
    const choices = (key, labels, current) => labels.map((name,i) =>
      `<button class="btn alt" data-${key}="${i}" aria-pressed="${current===i}">${name}</button>`).join('');
    show('hq', `${toolbar('Edit desk')}
      <section class="box cw-settings"><h2>Desktop colours</h2>
        <div class="cw-colors">${choices('color',Works.palettes,prefs.palette)}</div>
        <h2>Pinned app</h2><p class="cap">Show this shortcut directly below the city.</p>
        <div class="cw-pins">${choices('favorite',Works.pins,prefs.pin)}</div>
        <h2>Icon layout</h2><div class="cw-pins">${choices('density',['3 across','4 across'],Number(prefs.compact))}</div>
        <button class="btn" data-hx="home">Back to desktop</button>
      </section>`, 'HexOS');
    app.querySelectorAll('.cw-settings [aria-pressed]').forEach(b=>b.onclick=()=>{
      const d = b.dataset;
      if (d.color!==undefined) prefs.palette = Number(d.color);
      if (d.favorite!==undefined) prefs.pin = Number(d.favorite);
      if (d.density!==undefined) prefs.compact = d.density==='1';
      const y = $('main').scrollTop;
      save(); beep('tap'); customize();
      $('main').scrollTop = y;
    });
  }

  function desktop() {
    const tour=A.G.cross;
    if(lastArea!==tour.area||lastCase!==tour.active){
      lastArea=area=tour.area;
      lastCase=tour.active;
    }
    const queue = pending(), next = queue[0];
    const ops = state().ops;
    if (!ops.call && total()) { O.dispatch(state()); save(); }
    const apps = [
      ['city', 'City', 'globe'], ['mail', 'HexMail', 'mail'], ['chat', 'HexChat', 'phone'],
      ['code', 'HexCode', 'pc'], ['monitor', 'Monitor', 'router'], ['locker', 'Evidence', 'vault'],
      ['terminal', 'Terminal', 'laptop'], ['incidents', 'Cases', 'log'], ['news', 'News', 'tv'],
      ['shift', 'On call', 'user'], ['company', 'Company', 'till'], ['files', 'Files', 'file']
    ];
    const launch = next || byId(state().news[0]) || jobs[0];
    const prefs = A.G.works;
    // Keep the original saved pin indices while featuring the newest apps first.
    const shortcuts = [works.banner(),academy.banner(),soc.banner(),air.banner(),yard.banner(),identity.banner(),station.banner(),cloud.banner(),intel.banner(),turnstile.banner(),cold.banner(),night.banner(),highrise.banner(),cross.banner(),roam.banner(),under.banner()];
    const pinned = shortcuts[prefs.pin];
    const launches = [15,14,13,12,11,10,9,8,7,6,5,4,0,1,2,3].filter(n=>n!==prefs.pin).map(n=>shortcuts[n]);
    show('hq', `<section class="hx-desktop cw-color-${prefs.palette}${prefs.compact?' cw-compact':''}">
      <div class="hx-bar"><div><h2>Port Meridian</h2><span>${rank()}</span></div><button id="cw-custom">Edit desk</button></div>
      ${map()}
      <button data-desk="shift" class="hx-page"><span>${O.clock(ops.turn)}</span><b>${ops.call ? 'Call · ' + O.clientById(ops.call.id).short : 'On call'} →</b></button>
      ${pinned}
      <div class="hx-grid">${apps.map(([route, name, icon]) => {
        const attr = route === 'incidents' ? `data-go="${route}"` : ['terminal','shift','company','files'].includes(route)
          ? `data-desk="${route}"` : `data-hx="${route}" data-ticket="${launch.id}"`;
        return `<button ${attr}>${spr(icon)}<span>${name}</span>${route === 'mail' && queue.length ? `<small>${queue.length}</small>` : ''}</button>`;
      }).join('')}</div></section>
      ${launches.join('')}
      <button class="hx-entry" data-air="lab">${spr('log')}<span>Digital forensics lab<small>Compare timestamps · Export Python</small></span><b>→</b></button>
      ${next ? `<section class="box hx-message"><div class="sub">${next.i === 2 ? 'Festival shift' : O.districts[O.districtOf(next.client)]} · ${next.client.name}</div>
        <h2>${next.shift.subject}</h2><p>${next.shift.brief}</p>${action('ticket', 'Read dispatch', next)}</section>`
        : `<section class="box"><h2>The lights stayed on</h2><p>All ${jobs.length} dispatches are closed. Take calls from across the city or replay jobs to improve your stars.</p>
        <button class="btn" data-desk="shift">Take the next call</button></section>`}`, 'HexOS');
    animate(desktop);
    $('#cw-custom').onclick = customize;
  }

  function reason(client, i) {
    if (i === 2) return 'Close the first two requests at each site to start the waterfront festival.';
    if (i === 1) return 'Close the first request from this client.';
    if (HARBOUR.indexOf(client) % 3 === 0) return `Close the first request from ${HARBOUR[O.districtOf(client) - 1].name}.`;
    return `Earn a referral by closing both requests from ${HARBOUR[HARBOUR.indexOf(client) - 1].name}.`;
  }

  function jobRow(job) {
    const { client, i, shift, id } = job;
    const score = stars(client, i);
    if (!available(client, i)) return `<div class="hx-entry">${spr('lock')}<span>${shift.subject}<small>${reason(client, i)}</small></span></div>`;
    return `<button class="hx-entry" data-hx="ticket" data-ticket="${id}">${spr(client.icon)}
      <span>${shift.subject}<small>${client.name} · ${score ? score + '/3 stars' : i === 2 ? 'Festival shift' : 'Open request'}</small></span>
      <b>→</b></button>`;
  }

  function city() {
    show('hq', `${toolbar('City map')}${map()}
      <button class="btn" data-roam="play">Free Roam · Explore on foot</button>
      <button class="btn alt" data-city-tour>${A.G.cross.active?'Resume Crosscurrent':'Visit '+O.districts[area]} →</button>
      <p>${total()} of ${jobs.length} requests closed. The first job at each waterfront site opens a district. Two jobs earn a local referral.</p>
      <div class="seg" aria-label="Skyline lighting">${['auto','dusk','night'].map(t =>
        `<button data-theme="${t}" aria-pressed="${state().ops.theme === t}">${t}</button>`).join('')}</div>
      ${O.clients(area).map(c => `<section class="box"><h2>${c.name}</h2>
        <p class="cap">Trust ${H.trust(state(), c)}/${c.shifts.length * 3} · ${active(c) ? c.title + ' running' : 'No rule deployed'}</p>
        ${jobs.filter(job => job.client === c).map(job => jobRow(job)).join('')}</section>`).join('')}`, 'Port Meridian');
    animate(city);
    $('[data-city-tour]').onclick=()=>{Crosscurrent.visit(A.G.cross,area);save();cross.home();};
    app.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { state().ops.theme = b.dataset.theme; save(); city(); });
  }

  function clientView({ client }) {
    const i = H.current(state(), client);
    show('hq', `${toolbar(client.short)}<section class="box"><h2>${client.name}</h2>
      <p>${client.contact} · ${client.role}</p><p class="cap">Trust ${H.trust(state(), client)}/${client.shifts.length * 3}</p>
      <p>${client.policy}</p>
      ${available(client, i) ? action('code', 'Open ' + client.title, byId(H.key(client, i)), true) : ''}
      ${jobs.filter(job => job.client === client).map(job => jobRow(job)).join('')}</section>
      <button class="btn alt" data-hx="city">All districts</button>`, 'Client file');
  }

  function mail() {
    show('hq', `${toolbar('Inbox')}${pending().map(job => jobRow(job)).join('') || '<p>All requests closed.</p>'}
      ${total() ? `<h2>Closed requests</h2>${state().news.map(id => jobRow(byId(id))).join('')}` : ''}`, 'HexMail');
  }

  function selector(job, route) {
    return `<select class="hx-switch" aria-label="Switch client" data-route="${route}">${HARBOUR.map(c => {
      const index = c === job.client ? job.i : H.current(state(), c);
      const fallback = available(c, index) ? index : 1;
      return `<option value="${H.key(c, fallback)}" ${job.client === c ? 'selected' : ''} ${available(c, fallback) ? '' : 'disabled'}>${c.name}</option>`;
    }).join('')}</select>`;
  }

  function details(record, client) {
    return H.fields(client).map(key => {
      const value = record[key];
      const display = typeof value === 'boolean' ? value ? 'True' : 'False' : String(value);
      return `<span>${key} = ${esc(display)}</span>`;
    }).join('');
  }

  function table(client, report, showLabels) {
    if (report.error) return `<p class="hint no">${esc(report.error)}</p>`;
    const count = report.rows.filter(row => row.flagged).length;
    return `<div class="hx-log"><p>${report.unscored ? 'Raw data' : count + ' flagged'} · ${report.rows.length} records</p>
      ${report.rows.map(row => `<div><b>${esc(row.record.id)}</b>
        ${report.unscored ? '' : `<strong class="${row.flagged ? 'incident-warn' : 'incident-ok'}">${row.flagged ? 'Review' : 'Pass'}</strong>`}
        ${showLabels && row.expected !== row.flagged ? `<span class="hx-error">${row.expected ? 'Missed by this rule' : 'Extra alert'}</span>` : ''}
        <code>${details(row.record, client)}</code></div>`).join('')}</div>`;
  }

  function ticket(job) {
    const { client, i, shift, id } = job;
    const entry = state().cases[id];
    const prior = stars(client, i);
    const report = active(client) && H.check(client, active(client), shift.records);
    const ready = report && !report.error;
    const checked = entry?.asked.some(Boolean);
    const options = new Eng.World(31 + jobs.indexOf(job)).shuffle([0, 1, 2]);
    show('hq', `${toolbar('Dispatch')}
      <section class="box hx-message"><span class="sub">${client.contact} · ${client.name}</span><h2>${shift.subject}</h2>
      <p>${shift.brief}</p><p class="cap">${prior ? 'Best result · ' + prior + '/3 stars' : 'Fee $' + (80 + i * 60) + ' + $20 per star'}</p>
      ${prior && checked ? `<button class="chip" data-retry="${id}">Restart investigation</button>` : ''}</section>
      <section class="box"><h2>${client.title}</h2>
        ${ready ? `<p class="cap">Running your deployed Python rule on this shift</p><code>${esc(active(client))}</code>
          ${table(client, report, false)}` : `<p>${client.policy}</p><p>${report ? esc(report.error) : 'Finish and deploy the check in HexCode to review this client’s records.'}</p>`}
        ${action('code', ready ? 'Edit rule' : 'Write the Python rule', job, ready)}
      </section>
      <section class="box"><h2>Verify with ${client.contact}</h2>
      <p>${checked ? 'You checked ' + entry.asked.filter(Boolean).length + ' of 2 sources.' : 'Check at least one independent source before you respond.'}</p>
      ${action('chat', 'Open HexChat', job)}
      ${checked ? shift.questions.filter((q, n) => entry.asked[n]).map(q => `<p class="hint">${q[1]}</p>`).join('') : ''}</section>
      ${ready && checked ? `<section class="box"><h2 id="hx-decision" tabindex="-1">Your recommendation</h2>
        <p class="cap">Earn a star for resolving the issue, one for accurate alerts and one for checking both sources and getting your first recommendation right.</p>
        ${entry.wrong ? `<p class="hint no" role="status">${shift.choices[entry.wrong]} — ${shift.cause} Try again.</p>` : ''}
        ${options.map(n => `<button class="btn alt hx-choice" data-choice="${n}" data-ticket="${id}">${shift.choices[n]}</button>`).join('')}</section>` : ''}
      <button class="btn alt" data-hx="mail">Back to HexMail</button>`, 'HexMail');
  }

  function chat(job) {
    const { client, shift, id } = job;
    const entry = state().cases[id];
    show('hq', `${toolbar('Client calls')}${selector(job, 'chat')}
      <section class="box"><div class="row">${spr('user')}<div><h2>${client.contact}</h2><p class="cap">${client.role} · ${client.name}</p></div></div>
      <p class="hx-bubble">${shift.brief}</p>
      ${shift.questions.map(([question, reply], n) => entry?.asked[n]
        ? `<p class="hx-bubble hx-sent">${question}</p><p class="hx-bubble">${reply}</p>`
        : `<button class="btn alt" data-ask="${n}" data-ticket="${id}">${question}</button>`).join('')}
      ${action('ticket', 'Return to dispatch', job)}</section>`, 'HexChat');
  }

  function debrief(job, result) {
    const { shift, client, i, id } = job;
    const report = H.check(client, active(client), shift.records);
    const next = pending()[0];
    const index = HARBOUR.indexOf(client);
    const referral = i === 1 && index % 3 !== 2 && HARBOUR[index + 1];
    show('hq', `${toolbar('Shift report')}<section class="box"><h2>${shift.subject}</h2>
      <p class="coin">${'★'.repeat(result.rating)}${'☆'.repeat(3 - result.rating)} ${result.pay ? '  +$' + result.pay : ''}</p>
      <p>${shift.outcome}</p><p>${shift.cause}</p>
      ${!result.verified ? '<p class="hint">For the verification star, check both sources and get the first recommendation right on a fresh attempt.</p>' : ''}
      <p class="cap">${client.name} · Trust ${H.trust(state(), client)}/${client.shifts.length * 3}</p>
      ${i === 0 && index < 3 ? `<p class="hint yes">District unlocked · ${O.districts[index + 1]}. You can now take repeat calls from ${client.name}.</p>` : ''}
      ${referral ? `<p class="hint yes">Referral earned · ${referral.name}</p>` : ''}
      ${!report.pass ? `<p class="hint no">Your deployed rule missed ${report.missed} reviews and added ${report.extra} extra alerts. Test these rows in HexCode before replaying the shift.</p>${action('code', 'Tune this rule', job, true)}` : ''}
      ${next ? action('ticket', 'Next · ' + next.shift.subject, next) : '<button class="btn" data-hx="home">Return to HexOS</button>'}
      <button class="btn alt" data-desk="shift">Take a call</button>
      <button class="btn alt" data-retry="${id}">Replay this shift</button></section>`, 'HexOS');
  }

  function monitor() {
    show('hq', `${toolbar('Deployed rules')}
      ${HARBOUR.filter(c => active(c) || available(c, 0)).map(client => {
        const i = H.current(state(), client);
        const job = byId(H.key(client, available(client, i) ? i : 1));
        const scan = active(client) && H.check(client, active(client), job.shift.records);
        return `<section class="box"><h2>${client.name}</h2>
          ${scan ? `<code>${esc(active(client))}</code><p>${job.shift.subject}</p>${table(client, scan, false)}` : '<p>Awaiting deployment</p>'}
          ${available(client, job.i) ? action('code', 'Open HexCode', job) : `<p class="cap">${reason(client, 0)}</p>`}</section>`;
      }).join('')}`, 'Monitor');
  }

  function history(news) {
    const records = jobs.filter(job => state().cases[job.id]?.asked.some(Boolean));
    const items = news ? state().news.map(byId) : records;
    show('hq', `${toolbar(news ? 'City news' : 'Evidence locker')}
      ${air.banner()}
      ${items.length ? items.map(job => {
        const { shift, id } = job;
        const body = news ? `<p>${shift.outcome}</p>` : shift.questions.map(([label, reply], i) =>
          state().cases[id].asked[i] ? `<details><summary>${label}</summary><p>${reply}</p></details>` : '').join('');
        return `<section class="box">${jobRow(job)}${body}</section>`;
      }).join('') : `<p>${news ? 'Complete your first dispatch for the waterfront report.' : 'Check a source in HexChat to file its response here.'}</p>`}
      <button class="btn alt" data-hx="mail">Open HexMail</button>`, news ? 'City wire' : 'Evidence');
  }

  function download(name, content, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  async function digest(file) {
    const data = await file.arrayBuffer();
    if (window.crypto?.subtle) {
      const hash = await crypto.subtle.digest('SHA-256', data);
      return Eng.hex(Array.from(new Uint8Array(hash)));
    }
    return Eng.hex(Eng.shaBytes(Array.from(new Uint8Array(data))));
  }

  function compareFiles(client, input) {
    const original = $('#hx-original'), current = $('#hx-current');
    const result = $('#hx-comparison'), button = $('#hx-compare');
    let revision = 0;
    const clear = () => {
      revision++;
      result.replaceChildren();
      button.disabled = !original.files.length || !current.files.length;
    };
    original.onchange = current.onchange = clear;
    button.onclick = async () => {
      const pair = [original.files[0], current.files[0]];
      if (pair.some(file => file.size > 1024 * 1024)) {
        result.textContent = 'Choose two files up to 1 MiB each or try the Python script below for larger files.';
        return;
      }
      const version = ++revision;
      button.disabled = true;
      result.textContent = 'Computing file digests…';
      try {
        const [expected, observed] = await Promise.all(pair.map(digest));
        if (revision !== version) return;
        const report = H.check(client, input.value, [{ id: pair[1].name, expected, observed }]);
        result.innerHTML = `<p>${expected === observed ? 'The SHA-256 digests match.' : 'The files differ. Check the change history.'}</p>
          <p class="cap">Your current draft returned</p>${table(client, report, true)}`;
      } catch {
        if (revision === version) result.textContent = 'Could not read the files. Select them again.';
      } finally {
        if (revision === version) button.disabled = false;
      }
    };
    clear();
    return clear;
  }

  function editor(job) {
    const { client } = job;
    const name = H.fileName(client);
    const source = state().drafts[client.id] ?? active(client) ?? client.starter;
    const tokens = [...H.fields(client), 'and', 'or', 'not', '>=', '>', '!=', '(', ')'];
    show('hq', `${toolbar('Python bench')}${selector(job, 'code')}
      <section class="box hx-editor"><p class="sub">${client.name} · ${client.title}</p>
        <p>${client.policy}</p><p class="cap">${client.terms}</p>
        <details><summary>How to write this check</summary>
          <p>Python calls <code>review</code> once per row. Write a condition after <code>return</code>. True sends the row for review. False passes it.</p>
          <p>Use <code>and</code> when both conditions must hold, <code>or</code> when either is enough, and <code>not</code> to reverse a check.</p>
          <p>${client.example}</p>
          <p>Related contract · ${client.lesson} · ${esc(MISSIONS.find(m => m.id === client.lesson).name)}</p>
          <a href="${client.source[1]}" target="_blank" rel="noopener noreferrer">${client.source[0]}</a>
        </details>
        <div class="hx-python"><label for="hx-line">${H.signature(client)}<br>    return</label>
          <textarea id="hx-line" maxlength="${H.maxLength}" rows="3" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">${esc(source)}</textarea>
        </div>
        <button class="cg-link" data-cg="hx-line">Explain my condition</button>
        <p class="cap">The game supplies <code>return</code>. Enter only the test that follows it. Group tests with parentheses when you need to control which parts go together.</p>
        <div class="hx-tokens">${tokens.map(t => `<button data-token="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <p id="hx-state" class="cap"></p>
        <div class="row"><button class="btn" id="hx-test">Run checks</button>
          <button class="btn alt" id="hx-deploy" disabled>Deploy</button></div>
        <details><summary>Hint and worked example</summary><p>${client.hint}</p>
          <pre class="cmd">${esc(client.solution)}</pre>
          <button class="chip" id="hx-example">Load example</button>
          <button class="chip" id="hx-reset">Reset starter</button>
        </details>
        <div id="hx-check" role="status" tabindex="-1"></div>
        ${action('ticket', 'Back to dispatch', job, true)}
      </section>
      ${client.id === 'integrity' ? `<section class="box hx-tools"><h2>Compare your own files</h2>
        <p>Choose a trusted original and a copy, up to 1 MiB each. HexCode computes both SHA-256 digests on this device and runs your draft against them.</p>
        <label for="hx-original">Trusted original</label><input type="file" id="hx-original">
        <label for="hx-current">File to check</label><input type="file" id="hx-current">
        <button class="btn" id="hx-compare" disabled>Compare files</button>
        <div id="hx-comparison" role="status"></div></section>` : ''}
      <section class="box hx-tools"><h2>Run with Python 3</h2>
        <p>Pass the checks to download the script with your condition and built-in examples. Run the first command in the download folder. The second reads a file with one JSON object per line.</p>
        <pre class="cmd">python ${name}.py
python ${name}.py ${name}.jsonl</pre>
        ${client.id === 'integrity' ? `<p>Compare two local files by substituting their paths below. Use a trusted original as the first file.</p>
          <pre class="cmd">python ${name}.py --compare original.txt current.txt</pre>` : ''}
        <button class="btn" id="hx-script" disabled>Download Python script</button>
        <button class="btn alt" id="hx-sample">Download sample log</button>
        <details><summary>Try your own JSON Lines file</summary>
          <p>Match this record format. Choose up to 100 rows, 256 KB total. Records stay in this view on your device.</p>
          <pre class="cmd">${esc(JSON.stringify(client.practice[0]))}</pre>
          <input type="file" id="hx-file" aria-label="Local JSON Lines file" accept=".jsonl,.ndjson,.txt">
          <div id="hx-local" role="status"></div>
        </details>
      </section>`, 'HexCode');

    const input = $('#hx-line'), deploy = $('#hx-deploy'), script = $('#hx-script'), output = $('#hx-check');
    const file = $('#hx-file'), local = $('#hx-local');
    const clearComparison = client.id === 'integrity' ? compareFiles(client, input) : null;
    const changed = () => {
      const draft = Py.clean(input.value);
      state().drafts[client.id] = draft;
      save();
      deploy.disabled = script.disabled = true;
      output.replaceChildren();
      if (clearComparison) clearComparison();
      file.value = '';
      local.replaceChildren();
      $('#hx-state').textContent = !active(client) ? 'Draft saved · Run the practice records first.'
        : active(client) === draft.trim() ? 'This rule is deployed.' : 'Draft saved · Your previous rule is still running.';
    };
    input.oninput = changed;
    $('#hx-example').onclick = () => { input.value = client.solution; changed(); input.focus(); };
    $('#hx-reset').onclick = () => { input.value = client.starter; changed(); input.focus(); };
    app.querySelectorAll('[data-token]').forEach(button => {
      button.onclick = () => {
        const text = ' ' + button.dataset.token + ' ';
        if (input.value.length - (input.selectionEnd - input.selectionStart) + text.length > H.maxLength) return;
        input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end');
        changed();
        input.focus();
      };
    });
    $('#hx-test').onclick = () => {
      const result = H.check(client, input.value);
      deploy.disabled = script.disabled = !result.pass;
      beep(result.pass ? 'good' : 'bad');
      output.innerHTML = `<p class="hint ${result.pass ? 'yes' : 'no'}">${result.pass ? 'Practice passed. Deploy this rule or download it below.' : 'Adjust the condition and run again.'}</p>${table(client, result, true)}`;
      if (stars(client, job.i)) {
        output.insertAdjacentHTML('beforeend', `<h3>Replay · ${job.shift.subject}</h3>${table(client, H.check(client, input.value, job.shift.records), true)}`);
      }
      $('#hx-test').scrollIntoView({ block: 'start' });
    };
    deploy.onclick = () => {
      const result = H.check(client, input.value);
      if (!result.pass) return;
      state().deployed[client.id] = result.line;
      save();
      beep('good');
      ticket(job);
    };
    script.onclick = () => download(name + '.py', H.script(client, input.value), 'text/plain');
    $('#hx-sample').onclick = () => download(name + '.jsonl', H.jsonl(client.practice), 'application/x-ndjson');
    file.onchange = async () => {
      const selected = file.files[0];
      local.replaceChildren();
      if (!selected) return;
      try {
        if (selected.size > 256000) throw new Error('Choose a file no larger than 256 KB.');
        const text = await selected.text();
        if (file.files[0] !== selected) return;
        const rows = H.parseLog(client, text);
        local.innerHTML = table(client, H.check(client, input.value, rows), false);
      } catch (error) { local.textContent = error.message; }
    };
    changed();
  }

  const pages = { home: desktop, city, client: clientView, mail, ticket, chat, code: editor, monitor,
    locker: () => history(false), news: () => history(true) };
  app.addEventListener('change', event => {
    if (!event.target.matches('.hx-switch[data-route]')) return;
    const job = byId(event.target.value);
    if (job && available(job.client, job.i)) pages[event.target.dataset.route](job);
  });
  app.addEventListener('click', event => {
    const button = event.target.closest('[data-hx],[data-ask],[data-choice],[data-retry]');
    if (!button || button.disabled) return;
    const data = button.dataset;
    const job = byId(data.ticket || data.retry);
    beep('tap');
    if (data.hx && ['home', 'city', 'mail', 'monitor', 'locker', 'news', 'client'].includes(data.hx)) return pages[data.hx](job);
    if (!job || !available(job.client, job.i)) return;
    if (data.hx) return pages[data.hx](job);
    const entry = state().cases[job.id] ||= { stars: 0, asked: [false, false], wrong: 0 };
    if (data.ask !== undefined) {
      entry.asked[Number(data.ask)] = true;
      save();
      chat(job);
    } else if (data.retry) {
      entry.wrong = 0;
      entry.asked.fill(false);
      save();
      ticket(job);
    } else if (data.choice !== undefined) {
      const result = H.resolve(state(), job.client, job.i, Number(data.choice));
      if (!result) return;
      if (result.wrong) {
        save();
        beep('bad');
        ticket(job);
        $('#hx-decision').focus();
      } else {
        A.G.credits += result.pay;
        save();
        beep('coin');
        debrief(job, result);
      }
    }
  });

  function training() {
    return HARBOUR.filter(c => active(c) || signed(c)).map(c =>
      `${c.name} · ${H.trust(state(), c)}/${c.shifts.length * 3} stars · ${active(c) ? c.title + ' deployed' : 'No active rule'}`)
      .concat(state().ops.turn ? [`${state().ops.turn} on-call handoffs · ${O.offices[state().ops.office].name}`] : [], air.training(), soc.training(), academy.training(), Works.training(A.G.works), Yard.training(A.G.yard), Identity.training(A.G.identity), Station.training(A.G.station), Cloud.training(A.G.cloud), Intel.training(A.G.intel), Turnstile.training(A.G.turnstile), Cold.training(A.G.cold), Night.training(A.G.night), Highrise.training(A.G.highrise), Crosscurrent.training(A.G.cross), Roam.training(A.G.roam), Underground.training(A.G.under));
  }
  function fromLesson(lesson) {
    const client = HARBOUR.find(c => c.lesson === lesson);
    if (!client) return '';
    const task = jobs.find(job => job.client === client && available(client, job.i) && !stars(client, job.i))
      || jobs.find(job => job.client === client && available(client, job.i));
    if (!task) return '';
    return `<section class="box"><h2>Apply this in HexOS</h2><p>${client.name} · ${client.policy}</p>
      ${action('code', 'Build a Python check', task, true)}</section>`;
  }
  return { card, training, fromLesson, cross, under };
};
