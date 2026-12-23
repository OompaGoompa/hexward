window.ForensicsUI = function (A, helpers) {
  'use strict';
  const { app, $, esc, spr, show, save, beep } = A;
  const { toolbar, download } = helpers;
  const F = Forensics, chapters = DEAD_AIR;
  const state = () => A.G.air;
  const route = (id, label, alt = true) => `<button class="btn${alt ? ' alt' : ''}" data-air="${id}">${label}</button>`;
  const score = file => '★'.repeat(file.stars) + '☆'.repeat(3 - file.stars);
  const stages = ['Collect', 'Examine', 'Respond', 'Report'];
  const stage = f => f.closed ? 3 : f.linked ? 2 : f.collected ? 1 : 0;
  const chapterLink = (i, label) => `<button class="btn" data-episode="${i}">${label}</button>`;
  const source = `<details class="air-guide"><summary>Field notes and sources</summary>
    <p>Keep the original export. Work on a copy and note who collected it, when and where. Compare independent records. A shared reference or a short time gap is a lead. Neither proves who acted.</p>
    <p>UTC gives the records a common clock. Subtract a positive offset or add a negative one. For example, 17:01 at −07:00 is 00:01 UTC the next day. Converting offsets cannot correct an inaccurate clock.</p>
    <p>These fictional exercises assume synchronized clocks. Real investigations need authorization and documented evidence handling.</p>
    <a href="https://csrc.nist.gov/pubs/sp/800/86/final" target="_blank" rel="noopener noreferrer">NIST · Integrating forensics</a>
    <a href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener noreferrer">NIST · Incident response</a>
    <a href="https://www.rfc-editor.org/rfc/rfc3339#section-4.2" target="_blank" rel="noopener noreferrer">RFC 3339 · Clock offsets</a>
    </details>`;

  function banner() {
    const { count } = F.standings(state());
    return `<button class="hx-launch air-launch" data-air="board">${spr('tv')}<span><b class="px">Dead Air · ${count}/4</b>
      <small>${count === chapters.length ? 'Case archive and city contract' : chapters[count].title + ' · Story investigation'}</small></span>
      <span class="hx-arrow">→</span></button>`;
  }
  function standings() {
    const { player, other, lead, count } = F.standings(state());
    const firms = [A.G.company, ...F.rivals.map(r => r.name)];
    const points = [player, ...other];
    return `<section class="box air-table"><h2>City contract · $250</h2>
      ${firms.map((name, i) => `<div><span>${esc(name)}${!i ? ' · You' : ''}</span><b>${points[i]} pts</b>
        <progress value="${points[i]}" max="12" aria-label="${esc(name)}"></progress></div>`).join('')}
      <p>${lead ? 'Contract secured. The city chose your firm to lead the next response exercise. The bonus is in your account.'
        : count === chapters.length ? 'The city needs a clear winner. Replay a file to improve your best score and overtake both rivals.'
        : 'Finish all four files ahead of both rivals to earn the city contract. Each star is one point.'}</p>
      <details><summary>How the competition works</summary><p>Each rival submits an independent report for every closed file. You can commission one tip per file. It costs $30 from that fee and earns the rival one extra point. The partnership stays on replay.</p>
        ${F.rivals.map(r => `<p>${r.name} · ${r.scores.join(' / ')} base points in chapters 1–4.</p>`).join('')}
        <p>Earn one star for closing a file, one for linking the right evidence on your first submission and one for getting both decisions right first time. You earn $120 per new file plus $30 per new star.</p></details></section>`;
  }
  function board() {
    const { count } = F.standings(state());
    show('hq', `${toolbar('Investigation')}
      <section class="box air-hero"><span class="sub">PORT MERIDIAN · 01</span>
        <h2>Dead Air</h2><div class="air-wave" aria-hidden="true">${Array.from({length: 58}, (_, i) =>
          `<i style="height:${i > 38 && count < 4 ? 4 : 8 + Math.round(Math.abs(Math.sin(i * 3.9) * Math.cos(i / 7)) * 88)}%"></i>`).join('')}</div>
        <p>${count < 4 ? 'A false ferry announcement. A disputed payment. Find out what happened before the morning crossing.' : chapters[3].ending}</p>
        ${count < 4 ? chapterLink(count, (count || state().files[0].collected ? 'Continue · ' : 'Start · ') + chapters[count].title) : '<button class="btn" data-air="report">Download final report</button>'}
      </section>
      <section class="box"><h2>Evidence trail</h2>
      ${state().files.map((f, i) => {
        const locked = i > count, c = chapters[i];
        return `<button class="hx-entry" data-episode="${i}" ${locked ? 'disabled' : ''}>${spr(locked ? 'lock' : c.icon)}
          <span>${i + 1} · ${c.title}<small>${locked ? 'Close the previous file' : c.client + ' · ' + stages[stage(f)]}</small></span>
          ${f.stars ? `<b class="coin">${score(f)}</b>` : ''}</button>
          ${f.stars ? `<p class="cap">${c.clue}</p>` : ''}`;
      }).join('')}
      ${count && count < 4 ? route('report', 'Download progress report') : ''}
      ${route('lab', 'Digital forensics lab')}</section>${standings()}${source}`, 'Dead Air');
  }

  function downloads() {
    return `<section class="box hx-tools"><h2>Repeat in Python</h2>
      <p>Save both files together. In that folder, run this with Python 3.8 or newer. It prints one record per line, oldest first.</p>
      <pre class="cmd">python timeline.py events.jsonl</pre>
      <p class="cap">Add <code>--ref B17</code> to keep one exact reference. The script uses only the standard library.</p>
      <button class="btn alt" id="air-data">Download case log</button>
      <button class="btn alt" data-air="python">Download timeline.py</button></section>`;
  }
  function timeline() {
    return `<section class="box air-lab"><h2>Timeline · UTC</h2>
      <label>Filter by reference<select id="air-ref" class="hx-switch"></select></label>
      <p class="cap">Pin two events to compare them. Tap a pin again to remove it. Filtering keeps your pins.</p>
      <div id="air-events"></div><div id="air-pins" role="status"></div></section>`;
  }
  function summary(rows, pins) {
    const { pair, seconds } = F.selected(rows, pins);
    return `<p class="cap">${pair.length}/2 pinned · ${pair.map(r => esc(r.id)).join(' → ')}</p>
      ${seconds === null ? '' : `<p class="coin">${seconds} s apart · ${pair[0].ref === pair[1].ref ? 'Same reference' : 'Different references'}</p>`}`;
  }
  function mount(rows, getPins, change, practice = false) {
    const filter = $('#air-ref'), list = $('#air-events'), pinned = $('#air-pins');
    const refs = [...new Set(rows.map(r => r.ref))];
    filter.replaceChildren(new Option('All references', ''));
    refs.forEach((ref, i) => filter.add(new Option(ref, String(i))));
    function render() {
      const pins = getPins();
      const view = filter.value === '' ? rows : rows.filter(r => r.ref === refs[Number(filter.value)]);
      list.innerHTML = view.map((r, i) => `<button class="air-event" data-record="${i}" aria-pressed="${pins.includes(r.id)}"
          ${pins.length === 2 && !pins.includes(r.id) ? 'disabled' : ''}>
          <span>${esc(r.id)} · ${esc(r.source)} · ${esc(r.ref)}</span>
          <b>${esc(r.utc.replace('T',' '))}</b>${esc(r.event)}
          <small>Original · ${esc(r.time)}</small></button>`).join('');
      pinned.innerHTML = summary(rows, pins) + (pins.length ? '<button class="chip" id="air-clear">Clear pins</button>' : '');
      if (practice && pins.length === 2) {
        const correct = chapters[0].pair.every(id => pins.includes(id));
        const note = document.createElement('p');
        note.className = correct ? 'hint yes' : 'hint no';
        note.textContent = correct
          ? 'Correct. F3 is the production edit at 23:59:30 UTC. F1 is the first independent recording at 00:01:10 the next day. That is 100 seconds later.'
          : 'Try again. Match B17 across the Publisher and the Off-air recorder. Exclude rehearsals and later repeats.';
        pinned.append(note);
      }
      const link = $('#air-link');
      if (link) link.disabled = pins.length !== 2;
      list.querySelectorAll('[data-record]').forEach(b => b.onclick = () => {
        const index = b.dataset.record;
        change(view[index].id);
        render();
        list.querySelector(`[data-record="${index}"]`).focus({ preventScroll: true });
      });
      const clear = pinned.querySelector('#air-clear');
      if (clear) clear.onclick = () => { [...getPins()].forEach(change); render(); };
    }
    filter.onchange = render;
    render();
  }

  function lab() {
    const sample = F.evidence(0);
    show('hq', `${toolbar('Forensics lab')}<section class="box hx-tools"><h2>Build a timeline</h2>
      <p>Compare the original clocks with UTC. Try finding the first broadcast of B17 after the edit. This practice space is separate from your case score.</p>
      ${route('board','Open Dead Air')}
      <details open><summary>Load a local JSON Lines copy</summary>
        <p>Use one object per line with five text fields and unique IDs. Dates need whole seconds, years 2000–2099 and a known UTC offset. Use Z for UTC.</p>
        <pre class="cmd">${esc(sample.split('\n')[0])}</pre>
        <p class="cap">Up to 100 rows and 256 KB. Extra fields are ignored. Your file stays in this view and is excluded from saves and downloads.</p>
        <input type="file" id="air-upload" aria-label="Local timeline log" accept=".jsonl,.ndjson,.txt">
        <button class="chip" data-air="lab">Reset to sample</button>
      </details><p role="status" id="air-status">Practice log · 6 events</p></section>
      ${timeline()}${source}${downloads()}`, 'Forensics');
    function open(rows, practice) {
      let pins = [];
      mount(rows, () => pins, id => { pins = F.toggle(pins, id); }, practice);
    }
    open(F.parse(sample), true);
    const input = $('#air-upload'), status = $('#air-status');
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      status.textContent = 'Reading locally…';
      try {
        if (file.size > 256000) throw new Error('Choose a file up to 256 KB.');
        const text = await file.text();
        if (!input.isConnected || input.files[0] !== file) return;
        const rows = F.parse(text);
        open(rows);
        status.textContent = `Local copy · ${rows.length} events. Downloads below use the practice log.`;
      } catch (e) {
        if (!input.isConnected || input.files[0] !== file) return;
        open(F.parse(sample), true);
        status.textContent = e.message + ' Showing the practice log.';
      }
    };
    $('#air-data').onclick = () => download('events.jsonl', sample, 'application/x-ndjson');
  }

  function advisors(c, f) {
    if (f.advisor >= 0) return `<p class="hint">${F.rivals[f.advisor].name} · ${c.advice[f.advisor]}</p>`;
    if (f.stars) return '';
    return `<details class="air-guide"><summary>Consult a rival</summary>
      <p>Choose one tip. The firm takes $30 from this file and earns one extra point in the city competition. This choice stays on replay.</p>
      ${F.rivals.map((r, i) => `<button class="btn alt" data-advisor="${i}">${r.name} · ${r.specialty}</button>`).join('')}</details>`;
  }

  function episode(i, result) {
    const c = chapters[i], f = state().files[i];
    if (!c || (i && !state().files[i - 1].stars)) return;
    const rows = F.parse(F.evidence(i));
    const step = stage(f);
    const top = `${toolbar('File ' + (i + 1) + ' / 4')}
      <div class="air-steps">${stages.map((s, j) => `<span class="${j === step ? 'now' : j < step ? 'done' : ''}">${s}</span>`).join('')}</div>
      <section class="box hx-message"><p class="sub">${c.client}</p><h2>${c.title}</h2>
      ${step === 0 ? `${i ? `<p class="hint">Last lead · ${chapters[i-1].clue}</p>` : ''}<p>${c.brief}</p>` : ''}</section>`;
    const options = kind => new Eng.World(932 + i * 13 + step).shuffle([0, 1, 2]).map(n =>
      `<button class="btn alt hx-choice" data-verdict="${n}">${c[kind][n][0]}</button>`).join('');
    const feedback = '<p id="air-feedback" class="hint no" role="status" hidden></p>';
    let body;
    if (step === 0) {
      body = `<section class="box"><h2>Collect evidence</h2><p>${c.collect}</p>${feedback}${options('intake')}</section>`;
    } else if (step === 1) {
      body = `<section class="box"><p class="cap">${c.intake[0][1]}</p><h2>Find the link</h2><p>${c.objective}</p>
        ${advisors(c, f)}${source}</section>${timeline()}${feedback}
        <button class="btn" id="air-link" disabled>Submit evidence pair</button>${downloads()}`;
    } else if (step === 2) {
      body = `<section class="box">${summary(rows, f.pins)}
        ${F.selected(rows, f.pins).pair.map(r => `<p class="hint">${r.id} · ${r.source}<br>${r.utc}<br>${r.event}</p>`).join('')}
        <h2>${c.question}</h2>${feedback}${options('choices')}</section>`;
    } else {
      body = `<section class="box"><h2>File closed · ${score(f)}</h2>
        ${result ? `<p class="coin">${result.rating}/3 this run · +$${result.pay}</p>${result.bonus ? '<p class="hint yes">City contract secured · +$250</p>' : ''}` : ''}
        <p>${c.clue}</p><p class="hint yes">${c.choices[0][1]}</p><p>${c.ending}</p>
        ${i + 1 < chapters.length ? chapterLink(i + 1, 'Next · ' + chapters[i + 1].title) : route('report','Download final report',false)}
        <button class="btn alt" id="air-replay">Replay · keep best stars</button></section>${standings()}`;
    }
    show('hq', top + body + route('board', 'Case board'), 'Dead Air');
    function play(action, value) {
      const res = F.act(A.G, i, action, value);
      if (!res) return;
      save();
      if (action === 'pin') { $('#air-feedback').hidden = true; return; }
      beep(res.ok ? res.pay ? 'coin' : 'good' : 'bad');
      if (res.ok) return episode(i, res);
      const notice = $('#air-feedback');
      notice.textContent = res.message;
      notice.hidden = false;
      notice.scrollIntoView({ block: 'center' });
    }
    if (step === 1) {
      mount(rows, () => f.pins, id => play('pin', id));
      $('#air-link').onclick = () => play('link');
      $('#air-data').onclick = () => download('events.jsonl', F.evidence(i), 'application/x-ndjson');
      app.querySelectorAll('[data-advisor]').forEach(b => b.onclick = () => play('consult', Number(b.dataset.advisor)));
    }
    if (f.closed) $('#air-replay').onclick = () => play('replay');
    app.querySelectorAll('[data-verdict]').forEach(b => b.onclick = () => play(step === 0 ? 'intake' : 'choices', Number(b.dataset.verdict)));
  }

  app.addEventListener('click', event => {
    const b = event.target.closest('[data-air],[data-episode]');
    if (!b || b.disabled) return;
    beep('tap');
    if (b.dataset.episode !== undefined) return episode(Number(b.dataset.episode));
    if (b.dataset.air === 'board') board();
    if (b.dataset.air === 'lab') lab();
    if (b.dataset.air === 'python') download('timeline.py', F.python(), 'text/plain');
    if (b.dataset.air === 'report') download('dead-air.txt', F.report(state()), 'text/plain');
  });

  function training() {
    const { count, player, lead } = F.standings(state());
    return count ? [`Dead Air · ${count}/4 investigations · ${player}/12 stars${lead ? ' · City contract secured' : ''}`] : [];
  }
  return { banner, training };
};
