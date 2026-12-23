/* Chapter 9: The last contract. Unlocks only after the four crew bosses fall. One capstone. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');

  mission({
    id: 'ZZ', name: 'Operation Lantern-Fall', ch: 9, lvl: 10, pay: 3000, boss: 'magpie', client: 'Every client you ever had',
    story: 'The Glass Eel, the Paper Wasp, the Grey Crow and the Lantern Moth were never four crews. They were one, the Magpie, testing you piece by piece. Tonight all of it comes at once, against every client at once. One war room, one shift, one function that has to be right.',
    learn: [
      { h: 'Everything, together', p: 'This is not a new idea. It is every idea. Packets off the wire, a forged login pass, a quiet beacon, a loose cloud policy: the Magpie throws them all, mixed, and you route each to the defence you already built.', foe: 'magpie' },
      { h: 'One door, many rooms', p: 'A single `triage(event)` reads each event\'s `"kind"` and returns the right call. You are the dispatcher: recognise what you are looking at, apply the matching rule, move on.' },
      { h: 'The four kinds', p: '`"packet"`: drop a private source from outside, else pass (the wire). `"token"`: reject unless the signature is real and the algorithm is HS256 (the breach). `"beacon"`: a tight, regular rhythm to an untrusted dest is a hit (the hunt). `"config"`: a wildcard allow with no guardrail is a finding (the architect).' },
      { h: 'Reuse your own tools', p: 'You have written every one of these before. Bring the helpers back: an ingress check, a signature compare, a regularity test, a policy scan. Small, tested pieces, assembled.' },
      { h: 'Take the night', p: 'A finale is allowed to take a while. Build each branch, test it with `print()`, then let the stream run. When the last event is judged, the Magpie is done.' }
    ],
    task: 'Write `triage(event)` for each event, returning the exact string below.\n- `"packet"` (`src` address, from the internet): if `src` is a private address (`10.`, `172.16`–`172.31`, `192.168.`) return `"drop"`, else `"pass"`.\n- `"token"` (`header`, `data`, `sig`): return `"accept"` only if `header` is `"HS256"` and `sig` equals `hmac(key, header + "." + data)`; else `"reject"`.\n- `"beacon"` (`gaps` list, `trusted` bool): return `"hit"` if the gaps are regular (`max - min <= jitter`) and not `trusted`; else `"ok"`.\n- `"config"` (`allow_star` bool, `has_guardrail` bool): return `"finding"` if `allow_star` and not `has_guardrail`; else `"sound"`.',
    vars: [['events', 'the mixed stream: each has a "kind" and its own fields'], ['key', 'the signing key, for token events'], ['jitter', 'the gap spread that still counts as a beacon']],
    tools: { hmac: { sig: 'hmac(key, text)', doc: 'The real signature, as hex.', fn: (w, k, t) => { S(k, 'hmac'); S(t, 'hmac'); return Eng.hex(Eng.hmac(Eng.utf8(k), Eng.utf8(t))); } } },
    defs: [['triage(event)', 'You write this. One function, four kinds of event, the exact strings above.']],
    setup: w => {
      const key = 'mag-' + w.int(100000, 999999), jitter = w.pick([4, 6]); const sig = (h, d) => Eng.hex(Eng.hmac(Eng.utf8(key), Eng.utf8(h + '.' + d)));
      const pub = () => '198.51.100.' + w.int(1, 254), priv = () => w.pick(['10.' + w.int(0, 255) + '.0.9', '172.' + w.int(16, 31) + '.4.4', '192.168.' + w.int(1, 254) + '.7']);
      const regular = () => { const b = w.int(55, 65), g = []; for (let i = 0; i < 6; i++) g.push(b + w.int(-2, 2)); return g; }, messy = () => Array.from({ length: 6 }, () => w.int(5, 400));
      const E = [];
      E.push({ kind: 'packet', src: pub(), want: 'pass', why: 'a public source' });
      E.push({ kind: 'packet', src: priv(), want: 'drop', why: 'a private source from the internet' });
      E.push({ kind: 'packet', src: pub(), want: 'pass' });
      E.push({ kind: 'token', header: 'HS256', data: 'role=admin', want: 'accept', why: 'a properly signed token' });
      E.push({ kind: 'token', header: 'none', data: 'role=admin', sig: '', want: 'reject', why: 'a "none" token' });
      E.push({ kind: 'token', header: 'HS256', data: 'role=admin', sig: '00bad00', want: 'reject', why: 'a wrong signature' });
      E.push({ kind: 'beacon', gaps: regular(), trusted: false, want: 'hit', why: 'a regular beacon to an untrusted dest' });
      E.push({ kind: 'beacon', gaps: messy(), trusted: false, want: 'ok', why: 'irregular human traffic' });
      E.push({ kind: 'beacon', gaps: regular(), trusted: true, want: 'ok', why: 'regular, but a trusted dest' });
      E.push({ kind: 'config', allow_star: true, has_guardrail: false, want: 'finding', why: 'a wildcard allow with no guardrail' });
      E.push({ kind: 'config', allow_star: true, has_guardrail: true, want: 'sound', why: 'a wildcard, but a guardrail contains it' });
      E.push({ kind: 'config', allow_star: false, has_guardrail: false, want: 'sound', why: 'no wildcard allow' });
      /* fill in the real signatures now that key is set */
      E.forEach(e => { if (e.kind === 'token' && e.want === 'accept') e.sig = sig(e.header, e.data); });
      w.d.list = w.shuffle(E).map((e, i) => Object.assign({ id: i }, e)); w.d.right = 0;
      w.vars = { events: w.d.list.map(e => { const o = { kind: e.kind }; ['src', 'header', 'data', 'sig', 'gaps', 'trusted', 'allow_star', 'has_guardrail'].forEach(k => { if (e[k] !== undefined) o[k] = Array.isArray(e[k]) ? e[k].slice() : e[k]; }); return o; }), key, jitter };
      const icon = { packet: 'packet', token: 'crypt', beacon: 'bug', config: 'file' };
      w.grid(w.d.list.map(e => ({ id: e.id, sprite: icon[e.kind] || 'question', label: e.kind.slice(0, 5), info: { kind: e.kind } })), 4, { hub: 1 }); w.hub({ sprite: 'magpie', info: { enemy: 'The Magpie', note: 'all four at once' } });
    },
    after: function* (w, call) {
      for (const e of w.d.list) {
        const ev = {}; ['kind', 'src', 'header', 'data', 'sig', 'gaps', 'trusted', 'allow_star', 'has_guardrail'].forEach(k => { if (e[k] !== undefined) ev[k] = Array.isArray(e[k]) ? e[k].slice() : e[k]; });
        const r = yield* call('triage', [ev]); if (w.fail) return; w.go(e.id); const ok = r === e.want; w.badge(e.id, ok ? (['pass', 'accept', 'ok', 'sound'].includes(e.want) ? 'ok' : e.want === 'hit' || e.want === 'finding' ? 'bad' : 'no') : 'bad'); w.say(e.id, String(r).toUpperCase(), ok ? (['drop', 'reject', 'hit', 'finding'].includes(e.want) ? 'coral' : 'mint') : 'coral');
        if (ok) w.d.right++; else { w.lose(`A "${e.kind}" event (${e.why || 'this one'}) should give "${e.want}", not ${JSON.stringify(r)}.`); return; } yield { tool: 'mag' };
      }
      w.d.ok = 1; w.go('hub'); w.zap('hub', 'mint'); w.say('hub', 'MAGPIE DOWN', 'mint'); w.badge('hub', 'ok');
    },
    starter: 'def is_private(src):\n    parts = src.split(".")\n    a = int(parts[0])\n    b = int(parts[1])\n    if a == 10:\n        return True\n    if a == 172 and 16 <= b <= 31:\n        return True\n    return a == 192 and b == 168\n\ndef triage(event):\n    kind = event["kind"]\n    if kind == "packet":\n        if is_private(event["src"]):\n            return "drop"\n        return "pass"\n    # token, beacon, config\n    return "pass"\n',
    hints: ['Token: want = hmac(key, event["header"] + "." + event["data"]); accept only if header == "HS256" and event["sig"] == want.', 'Beacon: spread = max(event["gaps"]) - min(event["gaps"]); hit if spread <= jitter and not event["trusted"].', 'Config: finding if event["allow_star"] and not event["has_guardrail"], else "sound".', 'Keep one if-branch per kind. The packet branch is written for you; add the other three.'],
    solution: 'def is_private(src):\n    parts = src.split(".")\n    a = int(parts[0])\n    b = int(parts[1])\n    if a == 10:\n        return True\n    if a == 172 and 16 <= b <= 31:\n        return True\n    return a == 192 and b == 168\n\ndef triage(event):\n    kind = event["kind"]\n    if kind == "packet":\n        if is_private(event["src"]):\n            return "drop"\n        return "pass"\n    if kind == "token":\n        want = hmac(key, event["header"] + "." + event["data"])\n        if event["header"] == "HS256" and event["sig"] == want:\n            return "accept"\n        return "reject"\n    if kind == "beacon":\n        spread = max(event["gaps"]) - min(event["gaps"])\n        if spread <= jitter and not event["trusted"]:\n            return "hit"\n        return "ok"\n    if kind == "config":\n        if event["allow_star"] and not event["has_guardrail"]:\n            return "finding"\n        return "sound"\n    return "pass"',
    goals: w => [['Triage every event correctly', w.d.ok, `${w.d.right} of ${w.d.list.length} so far.`]],
    win: 'Twelve events, four disciplines, one shift, and not one got past you. The Magpie, who was every crew you ever fought, is finished. You did not learn about security tonight. You did it. That is the whole game, and you have beaten it.',
    real: { cmd: 'a SOC runbook: classify the alert, apply the matching playbook, repeat', p: 'This is the shape of a real security operations shift: events of every kind arrive mixed, and the skill is recognising each and applying the right, practised response. You have now built the responses yourself, from bytes to policy.', flip: 'No defender knows everything. The best keep learning, keep writing down what worked, and keep their playbooks current. Hexward is open source for exactly that: add the next contract yourself.', ref: 'Everything in this game. See CONTRIBUTING.md to write the next one.' },
    quiz: [
      { q: 'What is the core skill this final contract tests?', a: ['Typing quickly', 'Recognising each kind of event and applying the right defence', 'Memorising addresses'], c: 1, why: 'A real shift is mixed. The job is to classify fast and respond correctly, every time.' },
      { q: 'You have beaten the game. What is the honest next step for real skill?', a: ['Stop, you know it all', 'Keep learning and practising on systems you are allowed to test', 'Attack whatever you like now'], c: 1, why: 'A game teaches the ideas. Real skill is kept current, and only ever used with permission.' }]
  });
})();
