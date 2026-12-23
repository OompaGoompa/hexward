/* Hands-on toys inside the lessons. Each one gets an empty element and fills it. */
(function () {
  'use strict';
  const el = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (k === 'class') e.className = v; else if (k.startsWith('on')) { if (v) e.addEventListener(k.slice(2), v); } else if (v !== false && v !== null && v !== undefined) e.setAttribute(k, v); }); kids.flat().forEach(k => { if (k !== null && k !== undefined) e.append(k); }); return e; };
  const PLACES = [128, 64, 32, 16, 8, 4, 2, 1];
  const bits = (n, cb, label) => el('div', { class: 'bits', role: 'group', 'aria-label': label }, PLACES.map(v => el('button', { type: 'button', class: 'bit' + (n & v ? ' on' : ''), 'aria-pressed': n & v ? 'true' : 'false', 'aria-label': `bit worth ${v}`, onclick: cb ? () => cb(n ^ v) : null, disabled: cb ? false : '' }, n & v ? '1' : '0')));
  const input = (id, label, value, on) => { const i = el('input', { id, value, class: 'field', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false' }); i.addEventListener('input', () => on(i.value)); return el('div', {}, el('label', { for: id, class: 'cap' }, label), i); };
  const slider = (id, label, min, max, value, on) => { const i = el('input', { id, type: 'range', min, max, value, class: 'range' }); i.addEventListener('input', () => on(+i.value)); return el('div', {}, el('label', { for: id, class: 'cap' }, label), i); };
  /* iPhones turn typed quotes and dashes into curly ones; undo that */
  const straight = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '--');
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const W = {
    octet(box) {
      let n = 20;
      const draw = () => {
        const on = PLACES.filter(v => n & v);
        box.replaceChildren(el('div', { class: 'cols8', 'aria-hidden': 'true' }, PLACES.map(v => el('span', {}, String(v)))), bits(n, v => { n = v; draw(); }, 'eight bits'),
          el('p', { class: 'big' }, '10.0.0.', el('b', {}, String(n))), el('p', { class: 'cap', 'aria-live': 'polite' }, on.length ? on.join(' + ') + ' = ' + n : 'All off is 0. All on is 255.'));
      };
      draw();
    },

    handshake(box) {
      const M = {
        open: [['>', 'SYN', 'yellow', 'You: "Can we talk?"'], ['<', 'SYN-ACK', 'mint', 'Server: "Yes. Can you hear me?"'], ['>', 'ACK', 'yellow', 'You: "Loud and clear." The connection is open.']],
        closed: [['>', 'SYN', 'yellow', 'You: "Can we talk?"'], ['<', 'RST', 'coral', 'Server: "Nobody works at this door." Closed, but the machine is alive.']],
        filtered: [['>', 'SYN', 'yellow', 'You: "Can we talk?"'], ['x', '', 'coral', 'Silence. A firewall probably dropped it, so you wait until you give up.']]
      };
      let kind = 'open', i = 0;
      const cv = el('canvas', { width: 200, height: 72, class: 'pix', role: 'img', 'aria-label': 'You and a server exchanging packets' }), msg = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      const next = el('button', { type: 'button', class: 'btn', onclick: () => { i = (i + 1) % M[kind].length; show(); } });
      const tabs = el('div', { class: 'seg' }, Object.keys(M).map(k => el('button', { type: 'button', 'data-k': k, onclick: () => { kind = k; i = 0; show(); } }, k)));
      const show = () => { tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); msg.textContent = `${i + 1} of ${M[kind].length}. ${M[kind][i][3]}`; next.textContent = i === M[kind].length - 1 ? 'Start again' : 'Next step'; };
      const loop = t => { if (!cv.isConnected) return; const s = M[kind][i]; Px.strip(cv, [['laptop', 'YOU'], [s[0], s[1], s[2]], [kind === 'filtered' ? 'wall' : kind === 'open' ? 'opendoor' : 'door', 'PORT 80']], reduce() ? 1200 : t); requestAnimationFrame(loop); };
      box.append(tabs, cv, msg, next); show(); requestAnimationFrame(loop);
    },

    cidr(box) {
      const grid = el('div', { class: 'cidr', 'aria-hidden': 'true' }), out = el('p', { class: 'big' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      const base = 10 * 2 ** 24 + 20 * 2 ** 16 + 4 * 256, ip = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.'), nice = n => n.toLocaleString('en-US');
      const draw = p => {
        const size = 2 ** (32 - p), net = Math.floor(base / size) * size;
        grid.replaceChildren(...Array.from({ length: 32 }, (_, i) => el('i', { class: i < p ? 'n' : 'd' })));
        out.textContent = `${ip(net)}/${p}`; cap.textContent = `${nice(size)} addresses (${nice(size - 2)} usable): ${ip(net)} to ${ip(net + size - 1)}`;
      };
      box.append(grid, el('p', { class: 'cap' }, el('i', { class: 'key n' }), ' network part  ', el('i', { class: 'key d' }), ' device part'), slider('w-cidr', 'Slide the edge', 16, 30, 24, draw), out, cap); draw(24);
    },

    hash(box) {
      let pw = 'coffee', salt = '', last = ''; const out = el('p', { class: 'hash' }), cap = el('p', { class: 'cap', 'aria-live': 'polite' });
      const draw = () => {
        const h = Eng.sha256(salt + pw); let diff = 0;
        out.replaceChildren(...[...h].map((c, i) => { const ch = last && last[i] !== c; if (ch) diff++; return el('span', { class: ch ? 'chg' : '' }, c); }));
        cap.textContent = last && diff ? `${diff} of 64 characters changed.` : 'Always 64 characters, however long the text is.'; last = h;
      };
      box.append(input('w-text', 'Text (use a made-up one)', pw, v => { pw = v; draw(); }), input('w-salt', 'Salt (optional)', '', v => { salt = v; draw(); }), out, cap); draw();
    },

    phish(box) {
      const parts = [
        ['From: Kestrel Accounts', 0, 'The display name can say anything. On its own it proves nothing, good or bad.'],
        ['<billing@kestre1.example>', 1, 'The domain has the number 1 in place of the letter L. It is a lookalike.'],
        ['Subject: Your invoice', 0, 'An ordinary subject. Nothing wrong here.'],
        ['Dear customer,', 1, 'A real colleague would use your name. Generic greetings suggest a mass mailing.'],
        ['Please find your invoice below.', 0, 'Harmless on its own.'],
        ['Pay within 30 minutes or your account will be closed.', 1, 'Pressure and threats are there to stop you thinking.'],
        ['kestrel.example/pay  (opens pay-now.test)', 1, 'The link shows one site and opens another.']
      ];
      const found = new Set(), why = el('p', { class: 'cap tall', 'aria-live': 'polite' }, 'Found 0 of 4.');
      box.append(el('div', { class: 'mail' }, parts.map(([t, bad, w], i) => el('button', { type: 'button', onclick: e => { if (bad) found.add(i); e.currentTarget.className = bad ? 'hit' : 'fine'; why.textContent = `${w} Found ${found.size} of 4.`; } }, t))), why);
    },

    dh(box) {
      const p = 23, g = 5; let a = 6, b = 15;
      const pow = (x, e) => { let r = 1; for (let i = 0; i < e; i++) r = r * x % p; return r; }, out = el('div', { class: 'dh', 'aria-live': 'polite' });
      const row = (c, k, v) => el('div', { class: c }, el('span', {}, k), el('b', {}, String(v)));
      const draw = () => { const A = pow(g, a), B = pow(g, b); out.replaceChildren(row('me', `You send 5 ** ${a} % 23`, A), row('them', `They send 5 ** ${b} % 23`, B), row('me', `Your key ${B} ** ${a} % 23`, pow(B, a)), row('them', `Their key ${A} ** ${b} % 23`, pow(A, b))); };
      box.append(el('p', { class: 'cap' }, 'Public: p = 23, g = 5'), slider('w-a', 'Your private number', 2, 21, a, v => { a = v; draw(); }), slider('w-b', 'Their private number', 2, 21, b, v => { b = v; draw(); }), out); draw();
    },

    sqli(box) {
      const rows = [{ name: 'mira', pin: '4821' }, { name: 'admin', pin: '9034' }]; let v = 'mira';
      const q = el('p', { class: 'sql' }), res = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      const draw = () => {
        q.replaceChildren("... WHERE name = '", el('b', {}, v), "' AND pin = '0000'"); let t;
        try { const r = sqlWhere(`SELECT * FROM staff WHERE name = '${v}' AND pin = '0000'`, rows, []); t = r.length ? `Logged in as ${r[0].name}, with the wrong PIN.` : 'No match. Login refused.'; }
        catch (e) { t = 'SQL error. Your quote broke the command, so your input is part of it.'; }
        res.textContent = t;
      };
      const field = input('w-sql', 'Name typed into the form', v, x => { v = straight(x); draw(); }), set = x => { v = x; field.querySelector('input').value = x; draw(); };
      box.append(field, el('div', { class: 'chips' }, ['mira', "o'brien", "admin' --"].map(x => el('button', { type: 'button', class: 'chip', onclick: () => set(x) }, x))), q, res); draw();
    },

    xss(box) {
      let v = 'Nice <b>roses</b>!'; const a = el('p', { class: 'seen bad' }), b = el('p', { class: 'seen good' });
      const draw = () => { a.replaceChildren(...(v.match(/<[^>]*>?|[^<]+/g) || ['(empty)']).map(t => t[0] === '<' && /^<\/?[a-z]/i.test(t) ? el('mark', {}, (t[1] === '/' ? '' : 'RUNS ') + t) : t)); b.textContent = v || '(empty)'; };
      const field = input('w-xss', 'Comment', v, x => { v = straight(x); draw(); });
      box.append(field, el('div', { class: 'chips' }, ['5 < 7 & 7 > 5', '<script>steal()</' + 'script>'].map(x => el('button', { type: 'button', class: 'chip', onclick: () => { v = x; field.querySelector('input').value = x; draw(); } }, x))),
        el('p', { class: 'cap' }, 'Not escaped: the browser obeys the tags'), a, el('p', { class: 'cap' }, 'Escaped: people see exactly what was typed'), b); draw();
    },

    xor(box) {
      let k = 42; const m = 104, row = (t, n, cb, note) => el('div', {}, el('p', { class: 'cap' }, `${t}: ${n}${note || ''}`), bits(n, cb, t));
      const draw = () => box.replaceChildren(row('Letter "h"', m), row('Key (tap to change)', k, v => { k = v; draw(); }), row('Scrambled = letter ^ key', m ^ k), row('Scrambled ^ key again', m ^ k ^ k, null, ', which is "h" again')); draw();
    },

    bfs(box) {
      const N = { A: [20, 44, 0], B: [64, 20, 1], C: [64, 66, 1], D: [108, 20, 2], E: [108, 66, 2], F: [152, 20, 3], G: [178, 58, 3] }, L = ['AB', 'AC', 'BD', 'CE', 'DF', 'EG', 'DE'];
      const T = ['Start here. Distance 0.', 'Everything one hop away.', 'Then everything two hops away.', 'Three hops, and we reach the vault. A shorter route would already have turned up.']; let s = 0;
      const cv = el('canvas', { width: 200, height: 92, class: 'pix', role: 'img', 'aria-label': 'A small network explored one hop at a time' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' }), btn = el('button', { type: 'button', class: 'btn', onclick: () => { s = (s + 1) % 4; draw(); } });
      const draw = () => {
        const x = cv.getContext('2d'); x.fillStyle = '#4a2740'; x.fillRect(0, 0, 200, 92);
        L.forEach(l => { const a = N[l[0]], b = N[l[1]]; x.fillStyle = Math.max(a[2], b[2]) <= s ? '#ffd166' : '#2b1526'; for (let i = 0; i <= 50; i++) x.fillRect(Math.round(a[0] + (b[0] - a[0]) * i / 50), Math.round(a[1] + (b[1] - a[1]) * i / 50), 2, 2); });
        Object.values(N).forEach((n, i) => { Px.sprite(x, i === 6 ? 'vault' : i ? 'server' : 'laptop', n[0] - 8, n[1] - 8, { dim: n[2] > s }); if (n[2] <= s) Px.plate(x, String(n[2]), n[0], n[1] + 10, '#ffd166'); });
        cap.textContent = T[s]; btn.textContent = s === 3 ? 'Start again' : 'One hop further';
      };
      box.append(cv, cap, btn); draw();
    },

    header(box) {
      const P = [69, 0, 0, 40, 26, 85, 64, 0, 64, 6, 185, 23, 198, 51, 100, 7, 203, 0, 113, 9];
      const F = [
        [0, 0, 'Version and header length', 'The low half is 5, so the IP header is 5 x 4 = 20 bytes long.'],
        [1, 1, 'Type of service', 'Priority bits. Rarely used today.'],
        [2, 3, 'Total length', 'The whole packet in bytes: here 40.'],
        [4, 5, 'Identification', 'An id for reassembling a packet that was split up.'],
        [6, 7, 'Flags and fragment offset', 'Controls fragmenting.'],
        [8, 8, 'Time to live', 'Each router subtracts one. At zero the packet dies.'],
        [9, 9, 'Protocol', '6 is TCP, 17 is UDP. This one is TCP.'],
        [10, 11, 'Header checksum', 'Catches corruption of the header.'],
        [12, 15, 'Source address', 'One number per byte: 198.51.100.7.'],
        [16, 19, 'Destination address', 'Where it is going: 203.0.113.9.']
      ];
      const fieldAt = i => F.find(f => i >= f[0] && i <= f[1]);
      const grid = el('div', { class: 'pbytes', role: 'group', 'aria-label': 'packet bytes' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      let sel = -1;
      const draw = () => {
        const f = sel >= 0 ? fieldAt(sel) : null;
        grid.replaceChildren(...P.map((b, i) => el('button', { type: 'button', class: 'pbyte' + (f && i >= f[0] && i <= f[1] ? ' on' : ''), 'aria-label': `byte ${i}, value ${b}`, onclick: () => { sel = i; draw(); } }, el('b', {}, String(b)), el('span', {}, String(i)))));
        cap.textContent = f ? `Byte ${f[0] === f[1] ? f[0] : f[0] + '-' + f[1]}: ${f[2]}. ${f[3]}` : 'Tap a byte to read its job.';
      };
      box.append(grid, cap); draw();
    },

    flags(box) {
      const FL = [['URG', 32], ['ACK', 16], ['PSH', 8], ['RST', 4], ['SYN', 2], ['FIN', 1]];
      let v = 2;
      const row = el('div', { class: 'flags', role: 'group', 'aria-label': 'TCP flags, tap to toggle' }), out = el('p', { class: 'big' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      const verdict = () => {
        if (v === 0) return ['No flags at all. A NULL packet: impossible in normal use, and a scanner probe.', 'coral'];
        if ((v & 2) && (v & 1)) return ['SYN and FIN together: start and finish at once. Impossible, so a probe.', 'coral'];
        if ((v & 2) && (v & 4)) return ['SYN and RST together: open and reject at once. Impossible.', 'coral'];
        if (v & 2) return ['SYN is set: a request to open a connection.', 'mint'];
        if (v & 1) return ['FIN is set: a polite request to close.', 'mint'];
        return ['A normal flag combination.', 'mint'];
      };
      const draw = () => {
        row.replaceChildren(...FL.map(([n, bit]) => el('button', { type: 'button', class: v & bit ? 'on' : '', 'aria-pressed': v & bit ? 'true' : 'false', 'aria-label': `${n}, worth ${bit}`, onclick: () => { v ^= bit; draw(); } }, n)));
        out.replaceChildren('flags byte = ', el('b', {}, String(v)));
        const r = verdict(); cap.style.color = `var(--${r[1]})`; cap.textContent = r[0];
      };
      box.append(row, out, cap); draw();
    },

    strength(box) {
      let v = 'Summer1!'; const out = el('p', { class: 'big' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' }), bar = el('i'), COMMON = ['password', 'summer', 'qwerty', 'letmein', 'dragon', 'welcome', 'monkey', 'iloveyou', 'football', 'admin'];
      const nice = s => s < 1 ? 'less than a second' : s < 60 ? Math.round(s) + ' seconds' : s < 3600 ? Math.round(s / 60) + ' minutes' : s < 86400 ? Math.round(s / 3600) + ' hours' : s < 31536000 ? Math.round(s / 86400) + ' days' : s < 3.15e10 ? Math.round(s / 31536000).toLocaleString('en-US') + ' years' : s < 3.15e16 ? 'thousands of years or more' : 'longer than anyone will wait';
      const draw = () => {
        const n = [...v].length, pool = (/[a-z]/.test(v) ? 26 : 0) + (/[A-Z]/.test(v) ? 26 : 0) + (/\d/.test(v) ? 10 : 0) + (/[^A-Za-z0-9]/.test(v) ? 33 : 0), bitsN = n ? n * Math.log2(pool || 1) : 0, s = Math.pow(2, bitsN) / 1e10, known = COMMON.find(c => v.toLowerCase().replace(/[^a-z]/g, '') === c);
        out.replaceChildren(el('b', {}, String(n)), ' characters'); bar.style.width = Math.min(100, known ? 6 : bitsN) + '%'; bar.style.background = known || n < 15 ? 'var(--coral)' : 'var(--mint)';
        cap.textContent = !n ? 'Type something made up.' : known ? `Seconds. "${known}" plus an extra or two is among the first things tried.` : `Trying every mix like this: ${nice(s)}, at 10 billion guesses a second.${n < 15 ? ' Under 15, so not enough on its own.' : ' Long enough, if it is not a famous phrase.'}`;
      };
      const f = input('w-pw', 'Type a made-up password, never a real one', v, x => { v = x; draw(); }); box.append(f, el('div', { class: 'chips' }, ['Summer1!', 'xK9#q', 'seven quiet lamps glow'].map(x => el('button', { type: 'button', class: 'chip', onclick: () => { v = x; f.querySelector('input').value = x; draw(); } }, x))), el('div', { class: 'meter' }, bar), out, cap); draw();
    },

    passkey(box) {
      const S = [['bank.example', 1], ['bannk.example', 0]]; let i = 1, how = 'password'; const url = el('p', { class: 'sql' }), res = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      const seg = (vals, get, set) => { const r = el('div', { class: 'seg' }, vals.map(([k, t]) => el('button', { type: 'button', onclick: () => { set(k); draw(); } }, t))); r.sync = () => [...r.children].forEach((b, n) => b.setAttribute('aria-pressed', vals[n][0] === get())); return r; };
      const a = seg([[0, 'Real page'], [1, 'Fake page']], () => i, x => { i = x; }), b = seg([['password', 'Password'], ['passkey', 'Passkey']], () => how, x => { how = x; });
      const draw = () => { a.sync(); b.sync(); url.replaceChildren('https://', el(i ? 'b' : 'span', {}, S[i][0]), '/login'); const [t, ok] = how === 'password' ? i ? ['You typed your password into the fake page. The thief has it now, and the page looked perfect.', 0] : ['It works. You also sent your secret across the internet, again.', 1] : i ? ['"No passkey for bannk.example." Your phone has nothing to offer here, so there is nothing to steal.', 1] : ['Your phone signed the challenge. You are in, and your private key never left it.', 1]; res.textContent = t; res.style.color = ok ? 'var(--mint)' : 'var(--coral)'; };
      box.append(a, b, url, res); draw();
    },

    tracker(box) {
      const S = [['News', 'read about knees'], ['Shoes', 'looked at running shoes'], ['Recipes', 'searched "low salt"'], ['Clinic', 'opened the booking page']]; let seen = [], block = false; const log = el('div', { class: 'dh', 'aria-live': 'polite' }), cap = el('p', { class: 'cap tall' }), sw = el('button', { type: 'button', class: 'chip', onclick: () => { block = !block; seen = []; draw(); } });
      const chips = el('div', { class: 'chips' }, S.map(([n], i) => el('button', { type: 'button', class: 'chip', onclick: () => { if (!seen.includes(i)) seen.push(i); draw(); } }, 'Visit ' + n)));
      const draw = () => { sw.textContent = 'Third-party cookies: ' + (block ? 'blocked' : 'allowed'); log.replaceChildren(...seen.map((i, k) => el('div', { class: block ? 'me' : 'them' }, el('span', {}, block ? 'visitor ' + (4811 + k * 377) : 'visitor 4811'), el('b', {}, S[i][1])))); cap.textContent = !seen.length ? 'Visit some sites. This box is what the advert company writes down.' : block ? `${seen.length} visit${seen.length > 1 ? 's' : ''}, but each looks like a different stranger.` : seen.length < 3 ? 'The same stamp each time, so the visits join up.' : 'One person: a bad knee, new shoes, a low-salt diet and maybe a clinic. Nobody asked them.'; };
      box.append(chips, sw, el('p', { class: 'cap' }, 'The advert company\'s notebook'), log, cap); draw();
    },

    csrf(box) {
      const D = [['token', 'Secret token in the form'], ['same', 'SameSite cookie'], ['fetch', 'Refuse cross-site requests']], on = {}; const res = el('p', { class: 'cap tall', 'aria-live': 'polite' }, 'You are logged in to the radio site. Now open the cat page.');
      const sw = D.map(([k, t]) => el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: e => { on[k] = !on[k]; e.currentTarget.setAttribute('aria-pressed', !!on[k]); e.currentTarget.textContent = `${on[k] ? 'ON' : 'OFF'}  ${t}`; res.textContent = 'Open the cat page again.'; res.style.color = ''; } }, 'OFF  ' + t));
      box.append(el('div', { class: 'chips' }, sw), el('button', { type: 'button', class: 'btn', onclick: () => { const why = on.same ? 'The browser did not attach your cookie, so the site saw a stranger.' : on.token ? 'The request arrived without the secret token, so the site refused it.' : on.fetch ? 'The browser said "cross-site", so the site refused it.' : ''; res.textContent = why ? 'Nice cats. ' + why : 'Nice cats. Behind them, the page sent "change my email", your browser added your cookie, and the site obeyed.'; res.style.color = why ? 'var(--mint)' : 'var(--coral)'; } }, 'Open the cat page'), res);
    },

    sign(box) {
      const orig = 'lift update 7'; let v = orig; const n = 10007 * 10037, h = t => parseInt(Eng.sha256(t).slice(0, 7), 16), a = el('p', { class: 'hash' }), b = el('p', { class: 'hash' }), res = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      const draw = () => { const x = h(v), y = h(orig), ok = x === y; a.textContent = 'file\'s hash:      ' + x; b.textContent = 'signature opens to: ' + y; res.textContent = ok ? 'They match. This is exactly the file that the maker signed.' : 'They do not match. The file changed after it was signed, so do not install it.'; res.style.color = ok ? 'var(--mint)' : 'var(--coral)'; };
      const f = input('w-sign', 'The file (change one letter)', v, x => { v = x; draw(); }); box.append(f, el('div', { class: 'chips' }, [orig, 'lift update 8', 'lift update 7 '].map((x, i) => el('button', { type: 'button', class: 'chip', onclick: () => { v = x; f.querySelector('input').value = x; draw(); } }, ['Original', 'Change the number', 'Add one space'][i]))), a, b, res); draw();
    },

    deps(box) {
      const T = { 'your-app': ['web-kit', 'charts'], 'web-kit': ['router', 'log-lib'], charts: ['colours'], router: [], 'log-lib': [], colours: ['log-lib'] }, open = new Set(); const tree = el('div', { class: 'tree' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' });
      const row = (n, d, path) => { const k = path + '/' + n, kids = T[n], bad = n === 'log-lib'; const b = el('button', { type: 'button', class: bad ? 'bad' : '', style: `padding-left:${10 + d * 20}px`, onclick: () => { if (open.has(k)) open.delete(k); else open.add(k); draw(); } }, `${kids.length ? open.has(k) ? '- ' : '+ ' : '  '}${n}${bad ? '  (flawed)' : ''}`); return [b].concat(open.has(k) ? kids.flatMap(x => row(x, d + 1, k)) : []); };
      const draw = () => { tree.replaceChildren(...row('your-app', 0, '')); const f = tree.querySelectorAll('.bad').length; cap.textContent = f === 2 ? 'There it is, twice. You never chose it, and both of your packages brought it along.' : f ? 'Found it once. Is it anywhere else?' : 'You only picked two packages. Tap them open and look for the flawed one.'; }; box.append(tree, cap); draw();
    },

    failsafe(box) {
      let up = true, closed = false; const cv = el('canvas', { width: 200, height: 72, class: 'pix', role: 'img', 'aria-label': 'A badge reader, a server and a door' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' }), a = el('button', { type: 'button', class: 'chip', onclick: () => { up = !up; draw(); } }), b = el('button', { type: 'button', class: 'chip', onclick: () => { closed = !closed; draw(); } });
      const isOpen = () => !up && !closed, draw = () => { a.textContent = up ? 'Unplug the server' : 'Plug the server in'; b.textContent = 'If it breaks: ' + (closed ? 'stay shut' : 'open'); cap.textContent = up ? 'A stranger with no badge is at the door. The server says deny, and the door stays shut.' : closed ? 'No answer, so the door stays shut. Annoying for staff, useless to the stranger.' : 'No answer, so the door opens. The stranger only had to break the server.'; cap.style.color = isOpen() ? 'var(--coral)' : 'var(--mint)'; };
      const loop = t => { if (!cv.isConnected) return; Px.strip(cv, [['user', 'STRANGER'], ['>', '', isOpen() ? 'coral' : 'yellow'], [isOpen() ? 'opendoor' : 'door', isOpen() ? 'OPEN' : 'SHUT'], [up ? '<' : 'x', up ? 'DENY' : ''], ['server', up ? 'WORKING' : 'DOWN']], reduce() ? 1200 : t); requestAnimationFrame(loop); }; box.append(cv, el('div', { class: 'chips' }, a, b), cap); draw(); requestAnimationFrame(loop);
    },

    dns(box) {
      const T = [['router', 'YOUR DNS', 'You ask your DNS server: where is shop.example? It does not know yet, so it asks around for you.'], ['globe', 'ROOT', 'The root says: I do not know, but the .example servers will. Go and ask them.'], ['server', '.EXAMPLE', 'They say: shop.example has its own name server. Here is its address.'], ['till', 'SHOP DNS', 'The shop\'s own server answers: 192.0.2.80. That is the real source.'], ['laptop', 'YOU', 'Your DNS server passes on the answer, and remembers it for next time.']]; let i = 0;
      const cv = el('canvas', { width: 200, height: 72, class: 'pix', role: 'img', 'aria-label': 'A DNS question passed from server to server' }), cap = el('p', { class: 'cap tall', 'aria-live': 'polite' }), btn = el('button', { type: 'button', class: 'btn', onclick: () => { i = (i + 1) % 5; draw(); } });
      const draw = () => { cap.textContent = `${i + 1} of 5. ${T[i][2]}`; btn.textContent = i === 4 ? 'Ask again' : 'Follow the question'; }, loop = t => { if (!cv.isConnected) return; const from = i === 0 ? ['laptop', 'YOU'] : ['router', 'YOUR DNS']; Px.strip(cv, [from, ['>', i === 4 ? '192.0.2.80' : 'SHOP?', i === 4 ? 'mint' : 'yellow'], [T[i][0], T[i][1]]], reduce() ? 1200 : t); requestAnimationFrame(loop); }; box.append(cv, cap, btn); draw(); requestAnimationFrame(loop);
    },

    rules(box) {
      let R = [['allow', 'web, from anyone'], ['block', '203.0.113.9'], ['allow', 'remote login, from the office']], sel = -1; const P = [['Attacker 203.0.113.9 wants web', r => r[0] === 'block' || /^web/.test(r[1]), false], ['Customer wants web', r => /^web/.test(r[1]), true], ['Stranger wants remote login', () => false, false], ['Office wants remote login', r => /office/.test(r[1]), true]]; const list = el('div', { class: 'tree' }), out = el('div', { class: 'dh', 'aria-live': 'polite' }), cap = el('p', { class: 'cap tall' });
      const draw = () => { list.replaceChildren(...R.map((r, i) => el('button', { type: 'button', class: sel === i ? 'on' : '', 'aria-pressed': sel === i, onclick: () => { if (sel < 0) sel = i; else { [R[sel], R[i]] = [R[i], R[sel]]; sel = -1; } draw(); } }, `${i + 1}. ${r[0]} ${r[1]}`)), el('p', { class: 'cap', style: 'padding:8px 10px' }, 'Last: drop everything else')); let good = 0; out.replaceChildren(...P.map(([t, m, want]) => { const hit = R.find(m), ok = !!hit && hit[0] === 'allow', right = ok === want; good += right; return el('div', { class: right ? 'me' : 'them' }, el('span', {}, t), el('b', {}, (ok ? 'IN' : 'dropped') + (right ? '' : ' !'))); })); cap.textContent = sel >= 0 ? 'Now tap the rule to swap it with.' : good === 4 ? 'All four are right. The block had to come before the open web rule.' : 'The attacker got in. Tap two rules to swap them.'; }; box.append(list, out, cap); draw();
    }
  };
  window.Widgets = W; window.el = el; window.reduceMotion = reduce;
})();
