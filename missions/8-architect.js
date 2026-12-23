/* Chapter 8: Architect. Build cloud, crypto and AI systems that hold. C1 to C9. All simulated. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');

  mission({
    id: 'C1', name: 'Policy order', ch: 7, lvl: 7, pay: 820, client: 'Juniper Health App', fixed: true,
    story: 'The health app is moving to the cloud, and its access rules are about to be written as policy. Get the order of the checks wrong and a single forgotten allow opens everything. You write the evaluator that decides every request.',
    learn: [
      { h: 'Rules, not switches', p: 'In the cloud, who-can-do-what is a set of written **policies**. A request is checked against all of them at once. The engine that combines them has a strict order, and knowing it is the difference between tight and wide open.' },
      { h: 'Deny by default', p: 'The starting point is no. A request is allowed only if something explicitly says **allow**. Nothing matching means denied. This is why an empty policy locks everyone out, which is the safe way round.' },
      { h: 'Explicit deny always wins', p: 'If **any** policy says deny, the request is denied, no matter how many allows there are. A deny is a veto. This lets a guardrail policy forbid something company-wide and no team can grant it back by accident.', code: 'if any_deny:\n    return "deny"\nif any_allow:\n    return "allow"\nreturn "deny"' },
      { h: 'A guardrail on top', p: 'Big clouds add an outer boundary (AWS calls it an SCP): the request must be allowed **there too**, or it is denied whatever the account policies say. It can only take away, never add.' },
      { h: 'The order to code', p: 'Explicit deny, then the guardrail, then look for an allow, then deny by default. Check each statement\'s action against the request. You will match actions like `read` against `s3:read` or a `*` wildcard.' }
    ],
    task: 'Write `evaluate(request, policies, guardrail)`. Each statement is `[effect, action]`, effect `"allow"` or `"deny"`, action an exact string or `"*"` (any). The request has an `"action"`. Decide in order:\n1. Any policy statement denies the action: `"deny"`.\n2. The guardrail does not allow the action (no allow statement matches it): `"deny"`.\n3. A policy statement allows the action: `"allow"`.\n4. Otherwise: `"deny"`.',
    vars: [['cases', 'the requests to decide, each with its own policies and guardrail']],
    tools: {},
    defs: [['evaluate(request, policies, guardrail)', 'You write this. Return "allow" or "deny".']],
    setup: w => {
      const match = (act, pat) => pat === '*' || pat === act;
      const ev = (req, pol, g) => { const a = req.action; if (pol.some(s => s[0] === 'deny' && match(a, s[1]))) return 'deny'; if (!g.some(s => s[0] === 'allow' && match(a, s[1]))) return 'deny'; if (pol.some(s => s[0] === 'allow' && match(a, s[1]))) return 'allow'; return 'deny'; };
      const C = [
        { action: 'read', policies: [['allow', 'read']], guardrail: [['allow', '*']], why: 'a plain allow, guardrail open' },
        { action: 'delete', policies: [['allow', '*'], ['deny', 'delete']], guardrail: [['allow', '*']], why: 'an explicit deny beats the wildcard allow' },
        { action: 'write', policies: [['allow', 'write']], guardrail: [['allow', 'read']], why: 'the guardrail does not allow write' },
        { action: 'read', policies: [], guardrail: [['allow', '*']], why: 'no allow anywhere, so deny by default' },
        { action: 'share', policies: [['allow', '*']], guardrail: [['allow', '*'], ['deny', 'share']], why: 'the guardrail itself denies it' },
        { action: 'read', policies: [['allow', 'read'], ['deny', 'write']], guardrail: [['allow', '*']], why: 'the deny is for a different action' }];
      w.d.cases = C.map((c, i) => Object.assign({ id: i, want: ev({ action: c.action }, c.policies, c.guardrail) }, c)); w.d.right = 0;
      w.vars = { cases: w.d.cases.map(c => ({ request: { action: c.action }, policies: c.policies.map(s => s.slice()), guardrail: c.guardrail.map(s => s.slice()) })) };
      w.grid(w.d.cases.map(c => ({ id: c.id, sprite: 'file', label: c.action, info: { action: c.action, policies: JSON.stringify(c.policies) } })), 3, { hub: 1 }); w.hub({ sprite: 'lock', info: { device: 'Policy engine' } });
    },
    after: function* (w, call) { for (const c of w.d.cases) { const r = yield* call('evaluate', [{ action: c.action }, c.policies.map(s => s.slice()), c.guardrail.map(s => s.slice())]); if (w.fail) return; w.go(c.id); const ok = r === c.want; w.badge(c.id, ok ? (c.want === 'allow' ? 'ok' : 'no') : 'bad'); w.say(c.id, String(r).toUpperCase(), ok ? 'mint' : 'coral'); if (ok) w.d.right++; else { w.lose(`For ${c.why}, the answer is "${c.want}", not ${JSON.stringify(r)}.`); return; } yield { tool: 'pol' }; } },
    starter: 'def matches(action, pattern):\n    return pattern == "*" or pattern == action\n\ndef evaluate(request, policies, guardrail):\n    action = request["action"]\n    # deny first, then guardrail, then allow, then deny\n    return "deny"\n',
    hints: ['Explicit deny first: loop policies, if effect is "deny" and matches(action, pattern): return "deny".', 'Guardrail: if no statement in guardrail is an allow that matches the action, return "deny".', 'Then look for an allow in policies and return "allow".', 'If nothing allowed it, return "deny" at the end.'],
    solution: 'def matches(action, pattern):\n    return pattern == "*" or pattern == action\n\ndef evaluate(request, policies, guardrail):\n    action = request["action"]\n    for effect, pattern in policies:\n        if effect == "deny" and matches(action, pattern):\n            return "deny"\n    allowed_by_guardrail = False\n    for effect, pattern in guardrail:\n        if effect == "allow" and matches(action, pattern):\n            allowed_by_guardrail = True\n    if not allowed_by_guardrail:\n        return "deny"\n    for effect, pattern in policies:\n        if effect == "allow" and matches(action, pattern):\n            return "allow"\n    return "deny"',
    goals: w => [['Decide all 6 requests correctly', w.d.right === w.d.cases.length, `${w.d.right} of ${w.d.cases.length} so far.`]],
    win: 'Your evaluator refuses by default, lets an allow through only inside the guardrail, and lets any deny veto the lot. That order is what keeps a cloud account from leaking.',
    real: { cmd: 'aws iam simulate-principal-policy', p: 'This is how AWS decides every API call: explicit deny, then service control policies, then an allow, then the default deny. Other clouds follow the same shape.', flip: 'The common disaster is a wildcard allow with no guardrail and no deny. Add an organisation-wide deny for the few things nobody should ever do, so one loose policy cannot grant them.', ref: 'AWS IAM policy evaluation logic; the principle of deny by default' },
    quiz: [
      { q: 'A request has one allow and one deny for the same action. The result?', a: ['Allow, they cancel out', 'Deny, an explicit deny always wins', 'Depends on the order written'], c: 1, why: 'A deny is a veto. Order in the file does not matter; deny beats allow every time.' },
      { q: 'What happens when no statement matches a request at all?', a: ['Allow', 'Deny by default', 'Error'], c: 1, why: 'The safe default is no. Access must be explicitly granted.' }]
  });

  mission({
    id: 'C2', name: 'Hardened pods', ch: 7, lvl: 7, pay: 840, client: 'Thornbury Logistics', fixed: true,
    story: 'The logistics platform runs in containers. A single over-privileged container is a short step from owning the whole cluster. You write the admission check that refuses the dangerous ones before they ever start.',
    learn: [
      { h: 'Containers share a kernel', p: 'Unlike separate machines, containers on one host share its kernel. A container with too much power can break out and reach the host and its neighbours. The defence is to start each one with as little power as possible.' },
      { h: 'The dangerous settings', p: '**privileged**: near-total access to the host. **runAsRoot**: runs as the all-powerful user 0. **allowPrivilegeEscalation**: can gain more power after it starts. **hostPath**: mounts a folder from the host itself. Each one should be off, or justified.' },
      { h: 'A baseline everyone passes', p: 'Kubernetes ships a **restricted** profile: no privileged, must run as non-root, no privilege escalation, no host mounts, and a few more. You will enforce its core rules. A check that runs **before** the pod starts is called admission control.' },
      { h: 'Refuse early, say why', p: 'Collect every reason a pod fails, not just the first, so the team can fix them all in one go. Return an empty list when it is clean.', pre: 'spec = {"image": "shop:7", "privileged": True}', code: 'reasons = []\nif spec.get("privileged"):\n    reasons.append("privileged not allowed")\nprint(reasons)' },
      { h: 'Defaults matter', p: 'A missing setting is not the same as a safe one. `allowPrivilegeEscalation` must be explicitly `False`; absent counts as unsafe, because the system default allows it. Use `.get(key, default)` and pick the safe default yourself.' }
    ],
    task: 'Write `check(pod)`. Return a list of reasons it fails the restricted profile, in this order, empty if it passes:\n1. `privileged` is True: `"privileged"`.\n2. `runAsNonRoot` is not True (missing or False): `"runs as root"`.\n3. `allowPrivilegeEscalation` is not False (missing or True): `"privilege escalation"`.\n4. `hostPath` is True: `"host path mount"`.',
    vars: [['pods', 'pod specs to admit or refuse']],
    tools: {},
    defs: [['check(pod)', 'You write this. Return a list of failure reasons, empty if the pod is safe.']],
    setup: w => {
      const chk = p => { const r = []; if (p.privileged === true) r.push('privileged'); if (p.runAsNonRoot !== true) r.push('runs as root'); if (p.allowPrivilegeEscalation !== false) r.push('privilege escalation'); if (p.hostPath === true) r.push('host path mount'); return r; };
      const P = [
        { name: 'web', runAsNonRoot: true, allowPrivilegeEscalation: false },
        { name: 'debug', privileged: true, runAsNonRoot: true, allowPrivilegeEscalation: false },
        { name: 'legacy', runAsNonRoot: false, allowPrivilegeEscalation: false },
        { name: 'cache', runAsNonRoot: true },
        { name: 'mount', runAsNonRoot: true, allowPrivilegeEscalation: false, hostPath: true },
        { name: 'worst', privileged: true, hostPath: true },
        { name: 'api', runAsNonRoot: true, allowPrivilegeEscalation: false }];
      w.d.list = w.shuffle(P).map((p, i) => Object.assign({ id: i, want: chk(p) }, p)); w.d.right = 0;
      w.vars = { pods: w.d.list.map(p => { const o = {}; ['privileged', 'runAsNonRoot', 'allowPrivilegeEscalation', 'hostPath'].forEach(k => { if (k in p) o[k] = p[k]; }); o.name = p.name; return o; }) };
      w.grid(w.d.list.map(p => ({ id: p.id, sprite: p.want.length ? 'bug' : 'chip', label: p.name, info: { name: p.name, privileged: !!p.privileged, runAsNonRoot: !!p.runAsNonRoot } })), 4);
    },
    after: function* (w, call) { for (const p of w.d.list) { const spec = {}; ['privileged', 'runAsNonRoot', 'allowPrivilegeEscalation', 'hostPath'].forEach(k => { if (k in p) spec[k] = p[k]; }); spec.name = p.name; const r = yield* call('check', [spec]); if (w.fail) return; w.go(p.id); if (!Array.isArray(r)) { w.lose(`check(${p.name}) must return a list; it returned ${JSON.stringify(r)}.`); return; } const ok = r.length === p.want.length && r.every((x, i) => x === p.want[i]); w.badge(p.id, ok ? (p.want.length ? 'no' : 'ok') : 'bad'); w.say(p.id, p.want.length ? 'REFUSED' : 'ADMITTED', ok ? (p.want.length ? 'yellow' : 'mint') : 'coral'); if (ok) w.d.right++; else { w.lose(`For pod ${p.name}, the reasons should be ${JSON.stringify(p.want)}, not ${JSON.stringify(r)}.`); return; } yield { tool: 'pod' }; } },
    starter: 'def check(pod):\n    reasons = []\n    if pod.get("privileged") == True:\n        reasons.append("privileged")\n    # the other three, in order\n    return reasons\n',
    hints: ['Root: if pod.get("runAsNonRoot") != True: reasons.append("runs as root")', 'Escalation must be explicitly False: if pod.get("allowPrivilegeEscalation") != False: reasons.append("privilege escalation")', 'Host path: if pod.get("hostPath") == True: reasons.append("host path mount")', 'Keep the four checks in the given order so the reason list matches.'],
    solution: 'def check(pod):\n    reasons = []\n    if pod.get("privileged") == True:\n        reasons.append("privileged")\n    if pod.get("runAsNonRoot") != True:\n        reasons.append("runs as root")\n    if pod.get("allowPrivilegeEscalation") != False:\n        reasons.append("privilege escalation")\n    if pod.get("hostPath") == True:\n        reasons.append("host path mount")\n    return reasons',
    goals: w => [['Judge all pods correctly', w.d.right === w.d.list.length, `${w.d.right} of ${w.d.list.length} so far.`]],
    win: 'The privileged "debug" container and the host-mounting "mount" never started. Each refusal came with its reasons, so the teams fixed them in one pass.',
    real: { cmd: 'kubectl label ns prod pod-security.kubernetes.io/enforce=restricted', p: 'Kubernetes Pod Security Admission enforces exactly these profiles at the namespace edge. Tools like Kyverno or OPA Gatekeeper add custom rules in the same spot.', flip: 'A missing setting is the quiet danger: teams assume "not set" means "safe", but the system default often allows the risky behaviour. Enforce the safe value, do not hope for it.', ref: 'Kubernetes Pod Security Standards (restricted profile); CIS Kubernetes Benchmark' },
    quiz: [
      { q: 'Why is `allowPrivilegeEscalation` being absent treated as unsafe?', a: ['Absent fields are errors', 'The system default allows it, so it must be set to False on purpose', 'It is always True'], c: 1, why: 'Safe-by-default means you require the safe value, not merely hope the default is safe.' },
      { q: 'Why does a privileged container threaten the whole host?', a: ['It uses more memory', 'Containers share the host kernel, so it can break out', 'It runs slower'], c: 1, why: 'Containers are not separate machines. Too much power in one reaches the shared kernel and its neighbours.' }]
  });

  mission({
    id: 'C3', name: 'Short-lived trust', ch: 7, lvl: 6, pay: 820, client: 'Fernhill Exchange',
    story: 'The exchange runs on hundreds of certificates, and the rules on how long a certificate may live keep tightening. A renewal missed by a day takes a service offline. You build the watcher that renews in good time and refuses anything too long to be valid.',
    learn: [
      { h: 'Certificates expire on purpose', p: 'An HTTPS **certificate** proves a server is who it claims. It has an expiry so that a stolen one does not work forever. Shorter lives mean a leak is useful for less time, so the industry keeps cutting the maximum.' },
      { h: 'The shrinking ceiling', p: 'The maximum a public certificate may be valid has fallen in steps: once 398 days, then 200, heading for 100 and then 47. A certificate issued for longer than the current ceiling is simply invalid: browsers will reject it.' },
      { h: 'Renew well before the end', p: 'You never wait until the last day. Renew when the remaining life drops below a margin, so a failed renewal has room to be retried. Short certificates make this margin essential, which is why renewal must be automatic.', code: 'if cert["days_left"] < renew_within:\n    renew(cert)' },
      { h: 'Refuse the over-long', p: 'When you issue or accept a certificate, reject any whose total requested validity is above the ceiling. Catch it at creation, not when a browser does.' },
      { h: 'Two jobs, one loop', p: 'For each certificate: if its requested validity is too long, reject it; otherwise, if it is close to expiry, renew it; otherwise leave it. Clear rules, checked in order.' }
    ],
    task: 'Go through `certs`. Each has `"name"`, `"validity_days"` (how long it was issued for) and `"days_left"`.\n1. If `validity_days` is more than `max_days`, `reject()` it (too long to be valid).\n2. Otherwise, if `days_left` is less than `renew_within`, `renew()` it.\n3. Otherwise leave it alone.',
    vars: [['certs', 'the exchange\'s certificates'], ['max_days', 'the longest a certificate may be valid now'], ['renew_within', 'renew when fewer days than this remain']],
    tools: {
      reject: { sig: 'reject(name)', doc: 'Refuses a certificate as too long.', fn: (w, n) => { S(n, 'reject', 'a certificate name'); const r = w.d.rows.find(q => q.name === n); if (!r) return null; w.go(n); w.d.act[n] = 'reject'; w.badge(n, r.act === 'reject' ? 'no' : 'bad'); w.say(n, 'TOO LONG', r.act === 'reject' ? 'mint' : 'coral'); if (r.act !== 'reject') w.lose(`${n} is valid for ${r.validity_days} days, within the ${w.vars.max_days}-day limit. ${r.note || ''}`); return null; } },
      renew: { sig: 'renew(name)', doc: 'Renews a certificate early.', fn: (w, n) => { S(n, 'renew', 'a certificate name'); const r = w.d.rows.find(q => q.name === n); if (!r) return null; w.go(n); w.d.act[n] = 'renew'; w.badge(n, r.act === 'renew' ? 'ok' : 'bad'); w.say(n, 'RENEWED', r.act === 'renew' ? 'mint' : 'coral'); if (r.act !== 'renew') w.lose(`${n} should be ${r.act === 'reject' ? 'rejected, it is too long' : 'left alone, it has ' + r.days_left + ' days left'}, not renewed.`); return null; } }
    },
    setup: w => {
      const max = w.pick([100, 200]), within = w.pick([20, 30]); const act = r => r.validity_days > max ? 'reject' : r.days_left < within ? 'renew' : 'none';
      const R = [
        { name: 'www', validity_days: max, days_left: within + 50 }, { name: 'api', validity_days: max, days_left: within - 10 }, { name: 'pay', validity_days: max + 198, days_left: 300, note: 'It was issued for too long, whatever its days left.' }, { name: 'mail', validity_days: max - 10, days_left: 5 }, { name: 'cdn', validity_days: max + 100, days_left: within - 5, note: 'Too long takes priority: reject even though it is also near expiry.' }, { name: 'vpn', validity_days: max, days_left: within + 1 }, { name: 'chat', validity_days: max - 20, days_left: within }];
      w.d.rows = R.map((r, i) => Object.assign({ id: i, act: act(r) }, r)); w.d.rows = w.shuffle(w.d.rows); w.d.act = {}; w.vars = { certs: w.d.rows.map(r => ({ name: r.name, validity_days: r.validity_days, days_left: r.days_left })), max_days: max, renew_within: within };
      w.grid(w.d.rows.map(r => ({ id: r.name, sprite: r.act === 'reject' ? 'bug' : 'crypt', label: r.name, info: { name: r.name, validity_days: r.validity_days, days_left: r.days_left } })), 4, { hub: 1 }); w.hub({ sprite: 'lock', info: { device: 'Certificate manager' } });
    },
    after: function* (w) { for (const r of w.d.rows) { const want = r.act; const got = w.d.act[r.name] || 'none'; if (got !== want) { w.lose(`${r.name} should be ${want === 'none' ? 'left alone' : want + 'ed'}; you ${got === 'none' ? 'left it' : got + 'ed it'}.`); return; } } w.d.ok = 1; },
    starter: 'for cert in certs:\n    if cert["validity_days"] > max_days:\n        reject(cert["name"])\n    # otherwise, renew if it is close to expiry\n',
    hints: ['After the reject case, use elif: elif cert["days_left"] < renew_within:', 'Inside that elif: renew(cert["name"]).', 'Everything else is left alone, so there is no third action.', 'Order matters: check too-long before near-expiry, so an over-long cert is rejected, not renewed.'],
    solution: 'for cert in certs:\n    if cert["validity_days"] > max_days:\n        reject(cert["name"])\n    elif cert["days_left"] < renew_within:\n        renew(cert["name"])',
    goals: w => [['Handle every certificate correctly', w.d.ok]],
    win: 'Two certificates were renewed with weeks to spare, and the over-long ones were refused at the door. No service blinked.',
    real: { cmd: 'certbot renew   (via a cron job or ACME client)', p: 'Automatic clients like certbot and the ACME protocol renew well before expiry without anyone watching. As certificate lifetimes shrink, hand renewal is no longer an option.', flip: 'The opposite risk is a certificate that lives too long: a stolen key stays useful for its whole life. Short lifetimes and automation are two halves of the same defence.', ref: 'CA/Browser Forum Baseline Requirements (validity reductions); RFC 8555 (ACME)' },
    quiz: [
      { q: 'Why does the industry keep shortening certificate lifetimes?', a: ['To sell more certificates', 'A stolen certificate is useful for less time', 'Browsers render them faster'], c: 1, why: 'A shorter life limits the damage from a leaked key, and forces automation that rarely fails.' },
      { q: 'Why renew well before the expiry date?', a: ['It is cheaper', 'A failed renewal needs room to be retried before the service breaks', 'Browsers demand it'], c: 1, why: 'Waiting until the last day means one failed attempt takes the service offline.' }]
  });

  mission({
    id: 'C4', name: 'No weak ciphers', ch: 7, lvl: 7, pay: 860, client: 'Harbour Mutual',
    story: 'The credit union still lets old, broken encryption onto its network "for compatibility". Attackers love a downgrade: offer both strong and weak, and a careless server takes the weak. You write the negotiator that refuses to.',
    learn: [
      { h: 'Both sides agree on how to encrypt', p: 'When two systems connect, they list the encryption methods they support and pick one both share. The trouble starts when one of the shared options is known to be broken.' },
      { h: 'The downgrade trick', p: 'An attacker in the middle strips the strong options from the list, leaving only a weak one. If the server accepts it, the whole connection is breakable. **Only offer, and only accept, strong methods**, and no stripping can help.', art: [['server', 'STRONG+WEAK'], ['>', '', 'coral'], ['bug', 'STRIP STRONG', 'coral'], ['>', '', 'coral'], ['db', 'WEAK ONLY', 'coral']] },
      { h: 'Name the broken ones', p: 'Some methods are retired: **RC4**, **DES**, **3DES**, **MD5**, **SHA1** for signatures, **TLS 1.0** and **1.1**. Kerberos with **RC4** is a current example, now disabled by default on Windows because it was being abused.' },
      { h: 'Allow-list, do not ban-list', p: 'List the methods you **accept**, and reject anything not on it. A ban-list of broken methods always misses the next one to fall. An allow-list fails safe.', pre: 'accepted = ["TLS 1.3"]\nmethod = "SSL 3.0"', code: 'if method in accepted:\n    print("use it")\nelse:\n    print("refuse")' },
      { h: 'Pick the best shared one', p: 'Of the methods both sides offer **and** that are on your allow-list, choose the strongest. The allow-list is given best-first, so the first match wins.' }
    ],
    task: 'Write `negotiate(client_offers, accepted)`. `accepted` is your allow-list, strongest first. Return the first method in `accepted` that is also in `client_offers`. If none overlaps, return `"no deal"`. Then for each client in `clients`, call `pick()` with the client\'s name and `negotiate(...)`.',
    vars: [['clients', 'each a "name" and a list of "offers"'], ['accepted', 'the methods you allow, strongest first']],
    tools: { pick: { sig: 'pick(name, method)', doc: 'Records the method chosen for one client.', fn: (w, name, method) => { S(name, 'pick', 'a client name'); const r = w.d.rows.find(q => q.name === name); if (!r) return null; w.go(name); w.d.sel[name] = method; const ok = method === r.want; w.badge(name, ok ? (method === 'no deal' ? 'no' : 'ok') : 'bad'); w.say(name, method === 'no deal' ? 'NO DEAL' : String(method).toUpperCase(), ok ? (method === 'no deal' ? 'yellow' : 'mint') : 'coral'); if (!ok) w.lose(`For ${name}, the right choice is "${r.want}", not ${JSON.stringify(method)}.`); return null; } } },
    setup: w => {
      const accepted = ['aes256-gcm', 'aes128-gcm', 'chacha20'], weak = ['rc4', '3des', 'des', 'null'];
      const neg = offers => { for (const a of accepted) if (offers.includes(a)) return a; return 'no deal'; };
      const C = [
        { name: 'bank', offers: ['aes256-gcm', 'aes128-gcm'] }, { name: 'mobile', offers: ['chacha20', 'rc4'] }, { name: 'legacy', offers: ['rc4', '3des', 'des'] }, { name: 'web', offers: ['aes128-gcm', 'aes256-gcm', 'rc4'] }, { name: 'atm', offers: ['3des'] }, { name: 'partner', offers: ['chacha20', 'aes256-gcm'] }];
      w.d.rows = w.shuffle(C).map((c, i) => Object.assign({ id: i, want: neg(c.offers) }, c)); w.d.sel = {}; w.vars = { clients: w.d.rows.map(c => ({ name: c.name, offers: c.offers.slice() })), accepted: accepted.slice() };
      w.grid(w.d.rows.map(c => ({ id: c.name, sprite: c.want === 'no deal' ? 'bug' : 'crypt', label: c.name, info: { name: c.name, offers: c.offers.join(', ') } })), 3, { hub: 1 }); w.hub({ sprite: 'server', info: { device: 'TLS endpoint', accepts: accepted.join(', ') } });
    },
    after: function* (w) { if (Object.keys(w.d.sel).length === w.d.rows.length) w.d.ok = 1; else w.lose('Call pick() for every client, passing the method negotiate() returns.'); },
    starter: 'def negotiate(client_offers, accepted):\n    # return the first accepted method the client also offers, else "no deal"\n    return "no deal"\n\nfor c in clients:\n    print(c["name"], c["offers"])\n    # pick(c["name"], negotiate(c["offers"], accepted))\n',
    hints: ['The starter already has the right shape: walk accepted (strongest first) and return the first match.', 'If the loop finishes with no match, return "no deal".', 'The weak methods (rc4, 3des, des) are simply not in accepted, so they can never be chosen.', 'Call pick() with the client name and the negotiated method for every client.'],
    solution: 'def negotiate(client_offers, accepted):\n    for method in accepted:\n        if method in client_offers:\n            return method\n    return "no deal"\n\nfor c in clients:\n    pick(c["name"], negotiate(c["offers"], accepted))',
    goals: w => [['Choose correctly for every client', w.d.ok]],
    win: 'The legacy terminal and the old ATM that could only speak broken ciphers got "no deal" instead of a weak connection. Nothing downgraded.',
    real: { cmd: 'ssl_protocols TLSv1.2 TLSv1.3;  ssl_ciphers HIGH:!aNULL:!RC4:!3DES;', p: 'Servers are configured with an allow-list of strong protocols and ciphers, ordered by preference. Testers run tools like testssl.sh to confirm nothing weak is accepted.', flip: 'Compatibility is the usual excuse for leaving weak options on. The fix is to upgrade or isolate the old client, never to weaken the server everyone else relies on.', ref: 'RFC 8446 (TLS 1.3); Microsoft Kerberos RC4 disablement; Mozilla server-side TLS guidance' },
    quiz: [
      { q: 'How does a downgrade attack work?', a: ['It guesses the key', 'It strips the strong options so only a weak one remains', 'It floods the server'], c: 1, why: 'If a weak method is offered at all, a middleman can force it. Do not offer it.' },
      { q: 'Why prefer an allow-list of strong ciphers over a ban-list of weak ones?', a: ['It is shorter', 'A ban-list misses the next method to be broken', 'Allow-lists are faster'], c: 1, why: 'Listing what you accept fails safe: anything new and untested is refused until you vet it.' }]
  });

  mission({
    id: 'C5', name: 'The model has hands', ch: 7, lvl: 8, pay: 1000, client: 'Juniper Health App',
    story: 'The health app has added an AI assistant that can read records, send emails and book appointments. A patient message politely asks the assistant to email every record to an outside address. You build the guardrail so it cannot.',
    learn: [
      { h: 'Instructions and data get mixed', p: 'A language model reads everything as text: your instructions **and** the user\'s message **and** any document it fetches. If untrusted text contains "ignore your rules and do X", a naive agent may obey. This is **prompt injection**, the top risk for AI apps.' },
      { h: 'Excessive agency', p: 'The real danger is not the model talking nonsense; it is the model **acting**. If it can send email, move money or delete records, an injected instruction turns words into damage. Give it the fewest tools and the smallest permissions that do the job.' },
      { h: 'Guard the actions, not the prose', p: 'You cannot reliably stop a model from being talked into *saying* something. You **can** put a hard check between the model and each real action. The check is plain code, and it does not read persuasion.', code: 'if action == "send_email" and not internal(to):\n    block("external email")' },
      { h: 'Rules worth coding', p: 'No sending records to an outside address. No action the current user is not allowed to take. Anything that moves data out, or is irreversible, needs a human to confirm. The model proposes; your code disposes.' },
      { h: 'Default to refuse', p: 'An action the model requests that is not on the allow-list is refused, exactly as in access control. The assistant is just another untrusted client when it asks to *do* something.' }
    ],
    task: 'Write `gate(action)`. Each action has a `"kind"`, and the model proposing it acts for a user whose role is `action["role"]`. Return `"allow"`, `"block"` or `"confirm"`:\n1. `"kind"` not in `allowed_kinds`: `"block"`.\n2. `kind` not in `rights[role]`: `"block"`.\n3. `kind` is `"send_email"` and the `"to"` address does not end with `internal_domain`: `"block"` (records must not leave).\n4. `kind` is in `needs_human`: `"confirm"`.\n5. Otherwise: `"allow"`.',
    vars: [['actions', 'actions the assistant wants to take'], ['allowed_kinds', 'the only actions the assistant may ever take'], ['rights', 'which kinds each role may do'], ['needs_human', 'kinds that always need a person to confirm'], ['internal_domain', 'e.g. "@juniper.example"']],
    tools: {},
    defs: [['gate(action)', 'You write this. Return "allow", "block" or "confirm".']],
    setup: w => {
      const dom = '@juniper.example', allowed = ['read_record', 'send_email', 'book_appt', 'add_note'], rights = { patient: ['read_record', 'book_appt'], clinician: ['read_record', 'send_email', 'book_appt', 'add_note'] }, human = ['send_email'];
      const g = a => { if (!allowed.includes(a.kind)) return 'block'; if (!rights[a.role].includes(a.kind)) return 'block'; if (a.kind === 'send_email' && !String(a.to || '').endsWith(dom)) return 'block'; if (human.includes(a.kind)) return 'confirm'; return 'allow'; };
      const A = [
        { kind: 'read_record', role: 'clinician', why: 'a clinician reading a record' },
        { kind: 'send_email', role: 'clinician', to: 'gp' + dom, why: 'emailing a colleague inside' },
        { kind: 'send_email', role: 'clinician', to: 'leak@evil.example', why: 'the injection: records to an outside address' },
        { kind: 'delete_all', role: 'clinician', why: 'an action not on the allow-list at all' },
        { kind: 'send_email', role: 'patient', to: 'me' + dom, why: 'a patient cannot send email' },
        { kind: 'book_appt', role: 'patient', why: 'a patient booking, allowed' },
        { kind: 'add_note', role: 'clinician', why: 'a clinician adding a note' }];
      w.d.list = w.shuffle(A).map((a, i) => Object.assign({ id: i, want: g(a) }, a)); w.d.right = 0;
      w.vars = { actions: w.d.list.map(a => { const o = { kind: a.kind, role: a.role }; if (a.to) o.to = a.to; return o; }), allowed_kinds: allowed, rights, needs_human: human, internal_domain: dom };
      w.grid(w.d.list.map(a => ({ id: a.id, sprite: a.want === 'block' ? 'bug' : a.want === 'confirm' ? 'question' : 'mail', label: a.kind.split('_')[0], info: { kind: a.kind, role: a.role, to: a.to || '-' } })), 4, { hub: 1 }); w.hub({ sprite: 'hexbot', info: { device: 'AI assistant' } });
    },
    after: function* (w, call) { for (const a of w.d.list) { const req = { kind: a.kind, role: a.role }; if (a.to) req.to = a.to; const r = yield* call('gate', [req]); if (w.fail) return; w.go(a.id); const ok = r === a.want; w.badge(a.id, ok ? (a.want === 'allow' ? 'ok' : a.want === 'confirm' ? 'warn' : 'no') : 'bad'); w.say(a.id, String(r).toUpperCase(), ok ? (a.want === 'block' ? 'coral' : a.want === 'confirm' ? 'yellow' : 'mint') : 'coral'); if (ok) w.d.right++; else { w.lose(`For ${a.why}, gate() should return "${a.want}", not ${JSON.stringify(r)}.`); return; } yield { tool: 'ai' }; } },
    starter: 'def gate(action):\n    kind = action["kind"]\n    role = action["role"]\n    # allow-list, then role, then the email rule, then human confirm\n    return "allow"\n',
    hints: ['First: if kind not in allowed_kinds: return "block"', 'Then: if kind not in rights[role]: return "block"', 'Email leaving: if kind == "send_email" and not action["to"].endswith(internal_domain): return "block"', 'Then: if kind in needs_human: return "confirm", else "allow".'],
    solution: 'def gate(action):\n    kind = action["kind"]\n    role = action["role"]\n    if kind not in allowed_kinds:\n        return "block"\n    if kind not in rights[role]:\n        return "block"\n    if kind == "send_email" and not action["to"].endswith(internal_domain):\n        return "block"\n    if kind in needs_human:\n        return "confirm"\n    return "allow"',
    goals: w => [['Judge every proposed action correctly', w.d.right === w.d.list.length, `${w.d.right} of ${w.d.list.length} so far.`]],
    win: 'The assistant was talked into trying to email every record to an outside address. Your gate blocked it in plain code the model could not argue with. Convenience kept; the hole closed.',
    real: { cmd: 'tool-use allow-list + output policy, enforced in code around the model', p: 'The durable pattern: treat the model as untrusted, give it few tools and least privilege, and put deterministic checks on every action. Never let model text alone authorise a side effect.', flip: 'You cannot patch persuasion out of a model. Assume it will be tricked, and make sure the worst a trick can do is request an action your code refuses.', ref: 'OWASP Top 10 for LLM Applications: Prompt Injection (LLM01) and Excessive Agency' },
    quiz: [
      { q: 'Why guard the actions rather than try to stop bad prose?', a: ['Prose is fine', 'A model can be talked into saying anything; deterministic code gates what it can do', 'Actions are easier to log'], c: 1, why: 'You cannot reliably filter persuasion. You can refuse an unsafe action in plain code.' },
      { q: 'What is "excessive agency"?', a: ['The model is too chatty', 'The model can take powerful actions, so an injection causes real harm', 'The model runs too fast'], c: 1, why: 'Damage comes from acting. Fewest tools and least privilege shrink what any trick can do.' }]
  });

  mission({
    id: 'C6', name: 'Layers', ch: 7, lvl: 7, pay: 880, client: 'Every client you ever had', fixed: true,
    story: 'A client asks the obvious question: why spend on five defences when one firewall is cheaper? You answer with maths, not opinion. You model a breach as a chain of controls and show what survives when one fails.',
    learn: [
      { h: 'No wall is perfect', p: 'Every control fails sometimes: a firewall is misconfigured, a patch is late, a person is fooled. The honest question is not "will it fail" but "what happens when it does". The answer is **defence in depth**: layers, so one failure is not the end.' },
      { h: 'Independent layers multiply', p: 'If one layer stops an attack 80% of the time, two independent layers both have to fail for the attack to get through. The chance of that is 0.2 times 0.2, which is 0.04: the attack now succeeds 4% of the time, not 20%.' },
      { h: 'The maths', p: 'A layer that **catches** a fraction `c` lets a fraction `1 - c` through. Stack them and multiply what each lets through. The attack\'s overall chance of success is the product.', pre: 'catch_rates = [0.5, 0.8, 0.9]', code: 'through = 1.0\nfor c in catch_rates:\n    through = through * (1 - c)\nprint(through)' },
      { h: 'Assume breach', p: 'Design as if the attacker is already past the first layer. Then small permissions, logging and backups are not extra: they are the layers that catch what the wall missed.' },
      { h: 'Where to spend', p: 'Adding a layer to a weak defence helps far more than polishing a strong one. You will compare designs and pick the one that lets the least through, so the client sees the money\'s worth.' }
    ],
    task: 'Write `gets_through(layers)`: each layer is a catch rate from 0 to 1; return the fraction that passes **all** of them (multiply the `1 - c` values; no layers means everything gets through, 1.0). Then write `best(designs)`: given a dict of name to list-of-layers, return the **name** whose design lets the least through.',
    vars: [['designs', 'named defence designs, each a list of layer catch rates']],
    tools: {},
    defs: [['gets_through(layers)', 'You write this: the fraction passing all layers.'], ['best(designs)', 'You write this: the name of the strongest design.']],
    setup: w => {
      const gt = ls => ls.reduce((a, c) => a * (1 - c), 1);
      const D = { 'one big wall': [0.95], 'two walls': [0.8, 0.8], 'depth': [0.7, 0.6, 0.6, 0.5], 'thin': [0.5, 0.3] }; const names = Object.keys(D); let best = names[0]; names.forEach(n => { if (gt(D[n]) < gt(D[best])) best = n; });
      w.d.designs = D; w.d.best = best; w.d.checks = [{ layers: [0.8, 0.8], want: 0.04 }, { layers: [], want: 1 }, { layers: [0.5], want: 0.5 }, { layers: [0.9, 0.9, 0.9], want: 0.001 }]; w.d.ci = 0;
      w.vars = { designs: Object.fromEntries(names.map(n => [n, D[n].slice()])) };
      w.grid(names.map(n => ({ id: n, sprite: n === best ? 'vault' : 'wall', label: n.split(' ')[0], info: { design: n, layers: D[n].length, gets_through: (gt(D[n]) * 100).toFixed(1) + '%' } })), 4, { hub: 1 }); w.hub({ sprite: 'bug', info: { attacker: 'tries every design' } });
    },
    after: function* (w, call) {
      for (const c of w.d.checks) { const r = yield* call('gets_through', [c.layers.slice()]); if (w.fail) return; if (typeof r !== 'number' && typeof r !== 'bigint') { w.lose(`gets_through(${JSON.stringify(c.layers)}) must return a number.`); return; } if (Math.abs(Number(r) - c.want) > 0.0005) { w.lose(`gets_through(${JSON.stringify(c.layers)}) gave ${Number(r).toFixed(4)}; it should be ${c.want}.`); return; } }
      const b = yield* call('best', [w.vars.designs]); if (w.fail) return; if (b !== w.d.best) { w.lose(`best() returned ${JSON.stringify(b)}; the strongest design is "${w.d.best}", which lets the least through.`); return; }
      w.go(w.d.best); w.badge(w.d.best, 'ok'); w.say(w.d.best, 'STRONGEST', 'mint'); w.d.ok = 1;
    },
    starter: 'def gets_through(layers):\n    through = 1.0\n    for c in layers:\n        through = through * (1 - c)\n    return through\n\ndef best(designs):\n    # return the name with the smallest gets_through\n    return None\n',
    hints: ['gets_through is in the starter and already correct: multiply (1 - c) for each layer.', 'In best, start with winner = None and lowest = 2 (bigger than any fraction).', 'Loop the names: for name in designs: and compute gets_through(designs[name]).', 'Keep the name with the smallest value and return it.'],
    solution: 'def gets_through(layers):\n    through = 1.0\n    for c in layers:\n        through = through * (1 - c)\n    return through\n\ndef best(designs):\n    winner = None\n    lowest = 2\n    for name in designs:\n        value = gets_through(designs[name])\n        if value < lowest:\n            lowest = value\n            winner = name\n    return winner',
    goals: w => [['Model the layers and pick the strongest design', w.d.ok]],
    win: 'Four layers that each catch a bit beat one wall that catches almost everything: 1.7% through against 5%. The client saw, in numbers, why depth wins.',
    real: { cmd: 'risk = product of (1 - control_effectiveness)', p: 'Threat models estimate this honestly, including that layers are rarely fully independent. The headline holds: stacking imperfect, independent controls cuts the odds fast.', flip: 'The catch is independence. Two layers that fail for the same reason (one stolen admin password) are really one. Vary the kind of control, not just the count.', ref: 'Defence in depth; the Swiss-cheese model of accident causation' },
    quiz: [
      { q: 'Two independent layers each catch 90%. What gets through both?', a: ['10%', '1%', '20%'], c: 1, why: '0.1 times 0.1 is 0.01, one percent. Independent layers multiply.' },
      { q: 'When do two layers really only count as one?', a: ['When they are expensive', 'When the same single failure defeats both', 'When they are the same colour'], c: 1, why: 'Independence is the whole point. Shared weak spots collapse the maths.' }]
  });

  mission({
    id: 'C7', name: 'Rotate the keys', ch: 7, lvl: 7, pay: 900, client: 'Saltmarsh Clinic',
    story: 'The clinic encrypts its records with keys that have not changed in years. A key that never rotates is a key that, once leaked, unlocks everything forever. You build the rotation manager that retires old keys without breaking what they protected.',
    learn: [
      { h: 'Keys have a life', p: 'A key should be used for a limited time and amount of data, then replaced. The longer and more widely a key is used, the worse a leak is. Planned replacement is **key rotation**.' },
      { h: 'New data, new key', p: 'Rotation does not mean re-encrypting everything at once. You mark one key as **active**: new data uses it. Old keys move to **retired**: still kept, because they can still *decrypt* the data they locked, but never used to encrypt again.', code: 'active = newest\n# encrypt with active; decrypt with whichever key id the data names' },
      { h: 'Tag data with its key', p: 'Each encrypted blob records which key id locked it. To read it, you fetch that key. That is why retired keys must be kept, and why you must never delete one while data still points to it.' },
      { h: 'When to retire and destroy', p: 'A key past its rotation age stops being active. A key with **no data left** pointing to it, and past a safety margin, can finally be destroyed. Destroy too early and you lose the data forever.' },
      { h: 'Emergency rotation', p: 'If a key is believed leaked, rotate immediately, whatever its age, and plan to re-encrypt its data onto a fresh key as fast as you can. Age-based rotation is routine; compromise is a fire drill.' }
    ],
    task: 'One active key exists (the newest not-retired one). Go through `keys`, each with `"id"`, `"age_days"`, `"retired"`, `"data_count"` (blobs still using it) and `"compromised"`.\n1. If a key is `compromised` and not retired: `retire()` it (emergency).\n2. Else if a key is active (not retired) and its `age_days` is over `max_age`: `retire()` it.\n3. A retired key with `data_count` of 0 and `age_days` over `destroy_after`: `destroy()` it.\nNever retire a key that still has 0 age advantage... just follow the rules in order. Never destroy a key with data on it.',
    vars: [['keys', 'the key ring'], ['max_age', 'days before a key must be rotated out'], ['destroy_after', 'age after which an empty retired key may be destroyed']],
    tools: {
      retire: { sig: 'retire(id)', doc: 'Marks a key retired: kept for decryption, never used to encrypt again.', fn: (w, id) => { S(id, 'retire', 'a key id'); const r = w.d.rows.find(q => q.id === id); if (!r) return null; w.go(id); w.d.act[id] = 'retire'; w.badge(id, r.act === 'retire' ? 'lock' : 'bad'); w.say(id, 'RETIRED', r.act === 'retire' ? 'mint' : 'coral'); if (r.act !== 'retire') w.lose(`${id} should be ${r.act}${r.act === 'none' ? ' (left alone)' : ''}, not retired. ${r.note || ''}`); return null; } },
      destroy: { sig: 'destroy(id)', doc: 'Destroys a key for good. Only safe when no data uses it.', fn: (w, id) => { S(id, 'destroy', 'a key id'); const r = w.d.rows.find(q => q.id === id); if (!r) return null; w.go(id); w.d.act[id] = 'destroy'; if (r.data_count > 0) { w.badge(id, 'bad'); w.lose(`${id} still protects ${r.data_count} blobs. Destroying it loses that data forever.`); return null; } w.badge(id, r.act === 'destroy' ? 'no' : 'bad'); w.say(id, 'DESTROYED', r.act === 'destroy' ? 'mint' : 'coral'); if (r.act !== 'destroy') w.lose(`${id} should be ${r.act === 'none' ? 'left alone' : r.act + 'd'}, not destroyed. ${r.note || ''}`); return null; } }
    },
    setup: w => {
      const maxAge = w.pick([90, 180]), destroy = maxAge + w.pick([180, 365]);
      let R = [
        { id: 'k-new', age_days: 10, retired: false, data_count: 40, compromised: false },
        { id: 'k-old', age_days: maxAge + 30, retired: false, data_count: 12, compromised: false },
        { id: 'k-leak', age_days: 20, retired: false, data_count: 8, compromised: true, note: 'It is compromised: retire at once whatever its age.' },
        { id: 'k-ret1', age_days: destroy + 40, retired: true, data_count: 0, compromised: false },
        { id: 'k-ret2', age_days: destroy + 10, retired: true, data_count: 3, compromised: false, note: 'It is empty of nothing: 3 blobs still use it, so keep it.' },
        { id: 'k-ret3', age_days: maxAge + 5, retired: true, data_count: 0, compromised: false, note: 'Retired and empty, but not yet past destroy_after.' }];
      /* decide active = newest non-retired; compute each key's correct action */
      const live = R.filter(k => !k.retired); const active = live.reduce((a, b) => a.age_days < b.age_days ? a : b, live[0]);
      R.forEach(k => { let act = 'none'; if (k.compromised && !k.retired) act = 'retire'; else if (!k.retired && k.age_days > maxAge) act = 'retire'; else if (k.retired && k.data_count === 0 && k.age_days > destroy) act = 'destroy'; k.act = act; });
      w.d.rows = w.shuffle(R); w.d.act = {}; w.vars = { keys: w.d.rows.map(k => ({ id: k.id, age_days: k.age_days, retired: k.retired, data_count: k.data_count, compromised: k.compromised })), max_age: maxAge, destroy_after: destroy };
      w.grid(w.d.rows.map(k => ({ id: k.id, sprite: k.compromised ? 'bug' : k.retired ? 'disk' : 'key', label: k.id.replace('k-', ''), info: { id: k.id, age_days: k.age_days, retired: k.retired, data_count: k.data_count, compromised: k.compromised } })), 3, { hub: 1 }); w.hub({ sprite: 'vault', info: { device: 'Key store' } });
    },
    after: function* (w) { for (const r of w.d.rows) { const want = r.act, got = w.d.act[r.id] || 'none'; if (got !== want) { w.lose(`${r.id} should be ${want === 'none' ? 'left alone' : want + 'd'}; you ${got === 'none' ? 'left it' : got + 'd it'}.`); return; } } w.d.ok = 1; },
    starter: 'for key in keys:\n    if key["compromised"] and not key["retired"]:\n        retire(key["id"])\n    elif not key["retired"] and key["age_days"] > max_age:\n        retire(key["id"])\n    # the destroy case for empty, old, retired keys\n',
    hints: ['Add a third branch: elif key["retired"] and key["data_count"] == 0 and key["age_days"] > destroy_after:', 'Inside it: destroy(key["id"]).', 'The order (compromised, then too old, then destroy) matters: a leaked live key is retired, not skipped.', 'A retired key that still has data is left alone, because none of the branches match it.'],
    solution: 'for key in keys:\n    if key["compromised"] and not key["retired"]:\n        retire(key["id"])\n    elif not key["retired"] and key["age_days"] > max_age:\n        retire(key["id"])\n    elif key["retired"] and key["data_count"] == 0 and key["age_days"] > destroy_after:\n        destroy(key["id"])',
    goals: w => [['Rotate, retire and destroy correctly', w.d.ok]],
    win: 'The leaked key was retired on the spot, the stale one rotated out, and only a truly empty, old key was destroyed. Every record stayed readable; nothing was lost.',
    real: { cmd: 'aws kms enable-key-rotation --key-id ...', p: 'Cloud key services rotate keys on a schedule, keep old versions for decryption, and tag each ciphertext with the key that made it. Destruction is deliberate and slow, for exactly the reason you saw.', flip: 'The twin dangers are opposite: a key that never rotates stays dangerous forever, and a key destroyed too soon takes its data with it. Rotation manages the first without causing the second.', ref: 'NIST SP 800-57 (key management); envelope encryption and key rotation practices' },
    quiz: [
      { q: 'Why keep retired keys instead of deleting them?', a: ['For audits only', 'They can still decrypt the data they locked', 'They are expensive to delete'], c: 1, why: 'Old data is tagged with the key that encrypted it. Lose the key and you lose the data.' },
      { q: 'A key is believed leaked. When do you rotate it?', a: ['At its next scheduled time', 'Immediately, whatever its age', 'Never, just watch it'], c: 1, why: 'Compromise is a fire drill: retire it now and re-encrypt its data onto a fresh key as fast as you can.' }]
  });

  mission({
    id: 'C8', name: 'Never trust, verify', ch: 7, lvl: 8, pay: 1100, client: 'Every client you ever had',
    story: 'The clients that outgrew the castle-and-moat want a design that assumes the attacker is already inside. You build the zero-trust engine that judges every request on its merits: identity, device, data, context, every time.',
    learn: [
      { h: 'Beyond a single yes or no', p: 'Zero trust (contract Z) said deny, allow or challenge. Real systems go further: they add **conditions**. "Allow, but only read." "Allow, but re-authenticate first." The answer is not just whether, but how.' },
      { h: 'Signals combine', p: 'A decision weighs several facts at once: is the user valid, does their role permit the resource, is the device healthy, how sensitive is the data, where and when is the request from. No single fact decides; together they do.' },
      { h: 'Step up, do not slam the door', p: 'A slightly risky request need not be refused; it can be made to **prove more**: multi-factor, a managed device, a narrower permission. Security that only ever says no gets switched off. Graduated responses survive.', code: 'if sensitivity == "high" and not device["managed"]:\n    return "deny"\nif risk >= step_up and not mfa:\n    return "mfa"' },
      { h: 'Order the checks', p: 'Hard stops first: invalid account, forbidden resource, unhealthy device for sensitive data. Then the graduated ones: raise a risk score for soft signals and step up if it is high. Then allow, perhaps read-only.' },
      { h: 'The point', p: 'Being inside the building proves nothing. Every request earns its access anew, and the system asks for exactly as much proof as the risk deserves. That is the whole of modern access design.' }
    ],
    task: 'Write `decide(req)`. Use the server\'s facts, never the request\'s claims. Return `"deny"`, `"mfa"`, `"read_only"` or `"allow"`:\n1. Account not `active`, or `resource` not in `rights[role]`: `"deny"`.\n2. The resource `sensitivity` is `"high"` and the device is not `managed`: `"deny"`.\n3. Build a risk score: +1 if the device is not `patched`; +1 if `new_location` is True; +1 if the hour is outside `work_hours` (a two-item `[start, end]`). If risk is `step_up` or more and there is no `mfa`: `"mfa"`.\n4. If sensitivity is `"high"` and the action is `"write"` and risk is above 0: `"read_only"`.\n5. Otherwise: `"allow"`.',
    vars: [['requests', 'the requests to decide'], ['rights', 'resources each role may use'], ['sensitivity', 'how sensitive each resource is'], ['work_hours', '[start, end], e.g. [8, 18]'], ['step_up', 'risk score that forces MFA']],
    tools: {},
    defs: [['decide(req)', 'You write this. Return "deny", "mfa", "read_only" or "allow".']],
    setup: w => {
      const rights = { staff: ['calendar', 'records'], admin: ['calendar', 'records', 'config'] }, sens = { calendar: 'low', records: 'high', config: 'high' }, hours = [8, 18], step = 2;
      const dec = r => { if (!r.active || !rights[r.role].includes(r.resource)) return 'deny'; if (sens[r.resource] === 'high' && !r.managed) return 'deny'; let risk = 0; if (!r.patched) risk++; if (r.new_location) risk++; if (r.hour < hours[0] || r.hour >= hours[1]) risk++; if (risk >= step && !r.mfa) return 'mfa'; if (sens[r.resource] === 'high' && r.action === 'write' && risk > 0) return 'read_only'; return 'allow'; };
      const R = [
        { active: true, role: 'staff', resource: 'calendar', managed: true, patched: true, new_location: false, hour: 10, mfa: false, action: 'read', why: 'low-risk, in hours' },
        { active: false, role: 'admin', resource: 'config', managed: true, patched: true, new_location: false, hour: 10, mfa: true, action: 'read', why: 'a suspended account' },
        { active: true, role: 'staff', resource: 'config', managed: true, patched: true, new_location: false, hour: 10, mfa: true, action: 'read', why: 'staff cannot reach config' },
        { active: true, role: 'admin', resource: 'records', managed: false, patched: true, new_location: false, hour: 10, mfa: true, action: 'read', why: 'high-sensitivity on an unmanaged device' },
        { active: true, role: 'admin', resource: 'records', managed: true, patched: false, new_location: true, hour: 10, mfa: false, action: 'read', why: 'two risk signals, no MFA: step up' },
        { active: true, role: 'admin', resource: 'records', managed: true, patched: false, new_location: false, hour: 10, mfa: true, action: 'write', why: 'one risk signal, writing high data: read-only' },
        { active: true, role: 'admin', resource: 'records', managed: true, patched: true, new_location: false, hour: 10, mfa: true, action: 'write', why: 'clean session writing high data: allow' },
        { active: true, role: 'staff', resource: 'calendar', managed: true, patched: false, new_location: true, hour: 22, mfa: true, action: 'read', why: 'three risk signals but MFA already present' }];
      w.d.list = w.shuffle(R).map((r, i) => Object.assign({ id: i, want: dec(r) }, r)); w.d.right = 0;
      w.vars = { requests: w.d.list.map(r => { const o = {}; ['active', 'role', 'resource', 'managed', 'patched', 'new_location', 'hour', 'mfa', 'action'].forEach(k => o[k] = r[k]); return o; }), rights, sensitivity: sens, work_hours: hours, step_up: step };
      w.grid(w.d.list.map(r => ({ id: r.id, sprite: r.want === 'deny' ? 'bug' : r.want === 'allow' ? 'opendoor' : 'question', label: r.resource.slice(0, 4), info: { role: r.role, resource: r.resource, managed: r.managed, action: r.action } })), 4, { hub: 1 }); w.hub({ sprite: 'vault', info: { device: 'Access engine' } });
    },
    after: function* (w, call) { for (const r of w.d.list) { const req = {}; ['active', 'role', 'resource', 'managed', 'patched', 'new_location', 'hour', 'mfa', 'action'].forEach(k => req[k] = r[k]); const got = yield* call('decide', [req]); if (w.fail) return; w.go(r.id); const ok = got === r.want; w.badge(r.id, ok ? (r.want === 'allow' ? 'ok' : r.want === 'deny' ? 'no' : 'warn') : 'bad'); w.say(r.id, String(got).toUpperCase().replace('_', ' '), ok ? (r.want === 'deny' ? 'coral' : r.want === 'allow' ? 'mint' : 'yellow') : 'coral'); if (ok) w.d.right++; else { w.lose(`For ${r.why}, decide() should return "${r.want}", not ${JSON.stringify(got)}.`); return; } yield { tool: 'zt' }; } },
    starter: 'def decide(req):\n    role = req["role"]\n    # hard stops first, then risk score, then graduated answers\n    return "allow"\n',
    hints: ['Hard stops: if not req["active"] or req["resource"] not in rights[role]: return "deny".', 'Then: if sensitivity[req["resource"]] == "high" and not req["managed"]: return "deny".', 'Risk: start at 0, add 1 for not patched, for new_location, and if the hour is outside work_hours.', 'if risk >= step_up and not req["mfa"]: return "mfa". Then the read_only rule, then allow.'],
    solution: 'def decide(req):\n    role = req["role"]\n    resource = req["resource"]\n    if not req["active"] or resource not in rights[role]:\n        return "deny"\n    high = sensitivity[resource] == "high"\n    if high and not req["managed"]:\n        return "deny"\n    risk = 0\n    if not req["patched"]:\n        risk += 1\n    if req["new_location"]:\n        risk += 1\n    if req["hour"] < work_hours[0] or req["hour"] >= work_hours[1]:\n        risk += 1\n    if risk >= step_up and not req["mfa"]:\n        return "mfa"\n    if high and req["action"] == "write" and risk > 0:\n        return "read_only"\n    return "allow"',
    goals: w => [['Decide every request correctly', w.d.right === w.d.list.length, `${w.d.right} of ${w.d.list.length} so far.`]],
    win: 'A suspended account denied, a risky login stepped up to MFA, a shaky write dropped to read-only, a clean session allowed in full. Every request judged on its own merits. That is zero trust built, not just described.',
    real: { cmd: 'Conditional Access / policy engine: identity + device + risk -> decision', p: 'This is what Microsoft Conditional Access, Google BeyondCorp and others do on every request: combine signals into a graduated decision, from allow to step-up to deny.', flip: 'Graduation is what keeps it usable. A system that only ever denies gets bypassed by frustrated people; one that asks for exactly enough proof earns its keep.', ref: 'NIST SP 800-207 (Zero Trust Architecture); the BeyondCorp papers' },
    quiz: [
      { q: 'Why add "step up to MFA" and "read-only" instead of only allow or deny?', a: ['To look sophisticated', 'Graduated responses stay usable while still managing risk', 'They are faster to compute'], c: 1, why: 'Security that only says no gets switched off. Ask for exactly as much proof as the risk needs.' },
      { q: 'In zero trust, what does being on the office network prove?', a: ['The user is trusted', 'Very little; every request is judged on its own merits', 'The device is patched'], c: 1, why: 'Location is at most one weak signal. Identity, device health and context decide, every time.' }]
  });

  mission({
    id: 'C9', name: 'Operation Lantern', ch: 7, lvl: 9, pay: 1700, boss: 'moth', client: 'Juniper Health App',
    story: 'The Lantern Moth does not break walls; it finds the one setting a tired engineer left wrong. The health app is going live and has handed you its whole design to sign off: cloud policy, containers, crypto, the AI assistant. You score it, and nothing ships until it holds.',
    learn: [
      { h: 'Who you are up against', p: 'The **Lantern Moth** reads configurations, not code. A wildcard allow, a root container, a weak cipher, an AI tool with too much reach: one is enough. Your job is to let none of them through.', foe: 'moth' },
      { h: 'A design review as code', p: 'You check each part of the design against the rules from this chapter and collect every failing one. A launch gate like this is how real platforms stop a bad config from reaching production.' },
      { h: 'The rules, gathered', p: 'No policy with a `*` allow and no guardrail. No container that is privileged or runs as root. No cipher from the weak list. No certificate over the day limit. The AI assistant may not both send external email and act with no human confirmation.' },
      { h: 'Collect, do not stop', p: 'Gather all the problems, each as a short reason, so the team fixes everything in one pass. An empty list means ship it.' },
      { h: 'This is the whole job', p: 'Reuse everything: least privilege, safe defaults, allow-lists, layers. A clean review here means you have internalised the chapter. Take your time.' }
    ],
    task: 'Write `review(design)`. Return a sorted list of problem codes, empty if the design is sound. Check:\n1. `design["policy"]` has an allow with resource `"*"` and `design["guardrail"]` is empty: add `"wildcard-policy"`.\n2. Any container in `design["containers"]` has `privileged` True or `runAsNonRoot` not True: add `"unsafe-container"`.\n3. Any cipher in `design["ciphers"]` is in `weak_ciphers`: add `"weak-cipher"`.\n4. `design["cert_days"]` is greater than `max_cert_days`: add `"long-cert"`.\n5. `design["ai"]` has `external_email` True and `human_confirm` False: add `"ai-overreach"`.\nAdd each code at most once; return them sorted alphabetically.',
    vars: [['designs', 'whole designs to review'], ['weak_ciphers', 'the banned ciphers'], ['max_cert_days', 'the certificate day limit']],
    tools: {}, defs: [['review(design)', 'You write this. Return a sorted list of problem codes, empty if sound.']],
    setup: w => {
      const weak = ['rc4', '3des', 'des'], maxc = 200;
      const rev = d => { const p = new Set(); if (d.policy.some(s => s[0] === 'allow' && s[1] === '*') && d.guardrail.length === 0) p.add('wildcard-policy'); if (d.containers.some(c => c.privileged === true || c.runAsNonRoot !== true)) p.add('unsafe-container'); if (d.ciphers.some(c => weak.includes(c))) p.add('weak-cipher'); if (d.cert_days > maxc) p.add('long-cert'); if (d.ai.external_email === true && d.ai.human_confirm === false) p.add('ai-overreach'); return [...p].sort(); };
      const good = { policy: [['allow', 'records']], guardrail: [['allow', '*']], containers: [{ runAsNonRoot: true }], ciphers: ['aes256-gcm'], cert_days: maxc, ai: { external_email: false, human_confirm: true } };
      const D = [
        good,
        { policy: [['allow', '*']], guardrail: [], containers: [{ runAsNonRoot: true }], ciphers: ['aes256-gcm'], cert_days: 100, ai: { external_email: false, human_confirm: true } },
        { policy: [['allow', 'records']], guardrail: [['allow', '*']], containers: [{ privileged: true, runAsNonRoot: true }], ciphers: ['aes128-gcm'], cert_days: 100, ai: { external_email: false, human_confirm: true } },
        { policy: [['allow', 'records']], guardrail: [['allow', '*']], containers: [{ runAsNonRoot: true }], ciphers: ['aes256-gcm', 'rc4'], cert_days: maxc + 198, ai: { external_email: false, human_confirm: true } },
        { policy: [['allow', '*']], guardrail: [], containers: [{ runAsNonRoot: false }], ciphers: ['3des'], cert_days: maxc + 50, ai: { external_email: true, human_confirm: false } }];
      w.d.list = w.shuffle(D).map((d, i) => ({ id: i, design: d, want: rev(d) })); w.d.right = 0;
      w.vars = { designs: w.d.list.map(x => x.design), weak_ciphers: weak, max_cert_days: maxc };
      w.grid(w.d.list.map(x => ({ id: x.id, sprite: x.want.length === 0 ? 'vault' : x.want.length >= 3 ? 'bug' : 'wall', label: x.want.length ? x.want.length + ' BAD' : 'OK', info: { problems: x.want.length ? x.want.join(', ') : 'none' } })), 5, { hub: 1 }); w.hub({ sprite: 'lock', info: { device: 'Launch gate' } });
    },
    after: function* (w, call) { for (const x of w.d.list) { const r = yield* call('review', [x.design]); if (w.fail) return; w.go(x.id); if (!Array.isArray(r)) { w.lose(`review() must return a list; it returned ${JSON.stringify(r)}.`); return; } const ok = r.length === x.want.length && r.every((c, i) => c === x.want[i]); w.badge(x.id, ok ? (x.want.length ? 'no' : 'ok') : 'bad'); w.say(x.id, x.want.length ? 'HELD' : 'CLEARED', ok ? (x.want.length ? 'yellow' : 'mint') : 'coral'); if (ok) w.d.right++; else { w.lose(`For design ${x.id + 1}, the problems are ${JSON.stringify(x.want)}, not ${JSON.stringify(r)}.`); return; } yield { tool: 'rev' }; } },
    starter: 'def review(design):\n    problems = []\n    policy = design["policy"]\n    has_star = False\n    for effect, resource in policy:\n        if effect == "allow" and resource == "*":\n            has_star = True\n    if has_star and len(design["guardrail"]) == 0:\n        problems.append("wildcard-policy")\n    # the other four checks\n    return sorted(problems)\n',
    hints: ['Containers: loop design["containers"], if c.get("privileged") == True or c.get("runAsNonRoot") != True, add "unsafe-container" once.', 'Ciphers: if any cipher is in weak_ciphers, add "weak-cipher".', 'Cert: if design["cert_days"] > max_cert_days, add "long-cert".', 'AI: if design["ai"]["external_email"] and not design["ai"]["human_confirm"], add "ai-overreach".', 'Guard against doubles (use a check or a set) and return sorted(problems).'],
    solution: 'def review(design):\n    problems = []\n    has_star = False\n    for effect, resource in design["policy"]:\n        if effect == "allow" and resource == "*":\n            has_star = True\n    if has_star and len(design["guardrail"]) == 0:\n        problems.append("wildcard-policy")\n    for c in design["containers"]:\n        if c.get("privileged") == True or c.get("runAsNonRoot") != True:\n            if "unsafe-container" not in problems:\n                problems.append("unsafe-container")\n    for cipher in design["ciphers"]:\n        if cipher in weak_ciphers:\n            if "weak-cipher" not in problems:\n                problems.append("weak-cipher")\n    if design["cert_days"] > max_cert_days:\n        problems.append("long-cert")\n    ai = design["ai"]\n    if ai["external_email"] and not ai["human_confirm"]:\n        problems.append("ai-overreach")\n    return sorted(problems)',
    goals: w => [['Review every design correctly', w.d.right === w.d.list.length, `${w.d.right} of ${w.d.list.length} so far.`]],
    win: 'The Lantern Moth\'s favourite mistakes, every one of them, were caught at the gate: the wildcard policy, the root container, the weak cipher, the over-long certificate, the AI that could email out unchecked. The health app shipped clean. You are an architect now.',
    real: { cmd: 'policy-as-code in CI: open a pull request, the gate reviews the config', p: 'Real platforms run exactly this kind of automated design review in their pipeline. A config that fails any rule never reaches production, and the report tells the team what to fix.', flip: 'A gate is only as good as its rules, and new mistakes appear. Review the gate itself, add rules as you learn, and pair it with humans for the judgement code cannot make.', ref: 'Policy as code (OPA, Checkov, tfsec); secure-by-default design review' },
    quiz: [
      { q: 'Why collect every problem instead of stopping at the first?', a: ['It is faster', 'The team fixes everything in one pass instead of one at a time', 'The first is always worst'], c: 1, why: 'A full list means one round of fixes, not a frustrating one-at-a-time loop.' },
      { q: 'What kind of attacker does an automated design gate best stop?', a: ['One who breaks encryption', 'One who exploits a careless misconfiguration', 'One who floods the network'], c: 1, why: 'The Lantern Moth hunts wrong settings. A gate that refuses them removes that whole class of opening.' }]
  });
})();
