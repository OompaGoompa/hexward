window.HexOS = function (A) {
  'use strict';
  const { app, $, show, esc, spr, save, beep } = A;
  const H = Harbour;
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
  const festivalReady = () => HARBOUR.every(c => stars(c, 0) && stars(c, 1));
  const district = client => ({
    open: available(client, H.current(state(), client)),
    lit: signed(client) || !!active(client),
    done: !!stars(client, 2)
  });
  const rank = () => {
    const trust = HARBOUR.reduce((sum, client) => sum + H.trust(state(), client), 0);
    return trust >= 25 ? 'Harbour guardian' : trust >= 14 ? 'City partner' : trust >= 5 ? 'Trusted responder' : 'Local operator';
  };
  const toolbar = title => `<div class="hx-toolbar">
    <button class="hx-home" data-hx="home">← HexOS</button><h2>${esc(title)}</h2></div>`;
  const action = (route, label, job, alt = false) =>
    `<button class="btn${alt ? ' alt' : ''}" data-hx="${route}" data-ticket="${job.id}">${esc(label)}</button>`;
  const map = () => `<div class="hx-map"><canvas class="pix" width="240" height="128" id="harbour-map" role="img" aria-label="Port Meridian waterfront at dusk"></canvas>
    <div class="hx-sites">${HARBOUR.map(client => `<button data-hx="client" data-ticket="${H.key(client, H.current(state(), client))}">
      <span>${client.short}</span><small>${district(client).done ? 'Cleared' : district(client).open ? 'On call' : signed(client) ? 'On watch' : 'Referral'}</small></button>`).join('')}</div></div>`;

  function animate() {
    const cv = $('#harbour-map');
    const districts = HARBOUR.map(district);
    A.loop({ cv, fn: HarbourSkyline(cv, districts, festivalReady()) });
  }

  function card() {
    const next = pending()[0];
    return `<button class="hx-launch" data-hx="home">${spr('pc')}
      <span><b class="px">Open HexOS</b><small>${next ? esc(next.client.name + ' · ' + next.shift.subject) : 'Port Meridian · ' + rank()}</small></span>
      <span class="hx-arrow">→</span></button>`;
  }

  function desktop() {
    const queue = pending(), next = queue[0];
    const festival = festivalReady();
    const apps = [
      ['city', 'City', 'globe'], ['mail', 'HexMail', 'mail'], ['chat', 'HexChat', 'phone'],
      ['code', 'HexCode', 'pc'], ['monitor', 'Monitor', 'router'], ['locker', 'Evidence', 'vault'],
      ['range', 'Terminal', 'laptop'], ['incidents', 'Cases', 'log'], ['news', 'News', 'tv']
    ];
    const launch = next || byId(state().news[0]) || jobs[0];
    show('hq', `<section class="hx-desktop">
      <div class="hx-bar"><h2>Port Meridian</h2><span>${rank()}</span></div>
      ${map()}
      <div class="hx-grid">${apps.map(([route, name, icon]) => {
        const attr = ['range', 'incidents'].includes(route) ? `data-go="${route}"` : `data-hx="${route}" data-ticket="${launch.id}"`;
        return `<button ${attr}>${spr(icon)}<span>${name}</span>${route === 'mail' && queue.length ? `<small>${queue.length}</small>` : ''}</button>`;
      }).join('')}</div></section>
      ${next ? `<section class="box hx-message"><div class="sub">${festival ? 'Festival shift' : 'New request'} · ${next.client.name}</div>
        <h2>${next.shift.subject}</h2><p>${next.shift.brief}</p>${action('ticket', 'Read dispatch', next)}</section>`
        : `<section class="box"><h2>The lights stayed on</h2><p>All three clients made it through the festival. Your best results and the rules that protected the waterfront are in Evidence and Monitor.</p>
        <button class="btn" data-hx="locker">Review the shift</button></section>`}`, 'HexOS');
    animate();
  }

  function reason(client, i) {
    if (i === 2) return 'Close the first two requests at each site to start the waterfront festival.';
    if (i === 1) return 'Close the first request from this client.';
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
      <p>${total()} of ${jobs.length} requests closed. Complete two jobs for each client to earn a referral. All three clients need you on festival night.</p>
      ${HARBOUR.map(c => `<section class="box"><h2>${c.name}</h2>
        <p class="cap">Trust ${H.trust(state(), c)}/9 · ${active(c) ? c.title + ' running' : 'No rule deployed'}</p>
        ${jobs.filter(job => job.client === c).map(job => jobRow(job)).join('')}</section>`).join('')}`, 'Port Meridian');
    animate();
  }

  function clientView({ client }) {
    const i = H.current(state(), client);
    show('hq', `${toolbar(client.short)}<section class="box"><h2>${client.name}</h2>
      <p>${client.contact} · ${client.role}</p><p class="cap">Trust ${H.trust(state(), client)}/9</p>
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
    return `<div class="seg hx-switch">${HARBOUR.map(c => {
      const index = c === job.client ? job.i : H.current(state(), c);
      const fallback = available(c, index) ? index : 1;
      return `<button data-hx="${route}" data-ticket="${H.key(c, fallback)}" aria-pressed="${job.client === c}" ${available(c, fallback) ? '' : 'disabled'}>${c.short}</button>`;
    }).join('')}</div>`;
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
    return `<div class="hx-log"><p>${count} flagged · ${report.rows.length} records</p>
      ${report.rows.map(row => `<div><b>${esc(row.record.id)}</b>
        <strong class="${row.flagged ? 'incident-warn' : 'incident-ok'}">${row.flagged ? 'Review' : 'Pass'}</strong>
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
    const referral = i < 2 && stars(client, 0) && stars(client, 1) && HARBOUR[HARBOUR.indexOf(client) + 1];
    show('hq', `${toolbar('Shift report')}<section class="box"><h2>${shift.subject}</h2>
      <p class="coin">${'★'.repeat(result.rating)}${'☆'.repeat(3 - result.rating)} ${result.pay ? '  +$' + result.pay : ''}</p>
      <p>${shift.outcome}</p><p>${shift.cause}</p>
      ${!result.verified ? '<p class="hint">For the verification star, check both sources and get the first recommendation right on a fresh attempt.</p>' : ''}
      <p class="cap">${client.name} · Trust ${H.trust(state(), client)}/9</p>
      ${referral ? `<p class="hint yes">Referral earned · ${referral.name}</p>` : ''}
      ${!report.pass ? `<p class="hint no">Your deployed rule missed ${report.missed} reviews and added ${report.extra} extra alerts. Test these rows in HexCode before replaying the shift.</p>${action('code', 'Tune this rule', job, true)}` : ''}
      ${next ? action('ticket', 'Next · ' + next.shift.subject, next) : '<button class="btn" data-hx="home">See the festival</button>'}
      <button class="btn alt" data-retry="${id}">Replay this shift</button></section>`, 'HexOS');
  }

  function monitor() {
    show('hq', `${toolbar('Deployed rules')}
      ${HARBOUR.map(client => {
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
      `${c.name} · ${H.trust(state(), c)}/9 stars · ${active(c) ? c.title + ' deployed' : 'No active rule'}`);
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
  return { card, training, fromLesson };
};
