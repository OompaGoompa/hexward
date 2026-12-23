/* Chapter 3: Red team. Letters L to T.
   House rule for this chapter: every attack happens with written permission, on
   made-up systems, and every contract also teaches the fix. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text');
  const N = (v, n, what) => Eng.need(v, 'number', n, what || 'a number');
  const NAMES = ['mira', 'tomas', 'priya', 'jonah', 'aiko', 'sam', 'leila', 'oskar', 'nadia', 'femi', 'ruth', 'dario'];

  mission({
    id: 'L', name: 'Limits', ch: 2, pay: 280, client: 'Fennel & Rye Hotels',
    story: 'Your first penetration test. The hotel wants to know if it can be broken into. Before you touch anything, read what you are allowed to touch.',
    learn: [
      { h: 'Permission is the whole difference', p: 'The same command can be a paid job or a crime. Testing a system without permission breaks laws such as the Computer Fraud and Abuse Act (US), the Computer Misuse Act (UK) and section 342.1 of the Criminal Code (Canada). Meaning well is not a defence.' },
      { h: 'Get it in writing', p: 'Before a test starts, a signed document sets out:\n**Scope**: exactly which systems.\n**Exclusions**: what must not be touched.\n**Window**: when testing may happen.\n**Contacts**: who to call if something breaks.\nTogether these are the **rules of engagement**.', art: [['file', 'SIGNED'], ['>', 'THEN'], ['hexbot', 'TEST']] },
      { h: 'Mind the neighbours', p: 'The hotel\'s booking system may be run by another company on another company\'s cloud. The hotel cannot give you permission to attack something it does not own. If you find a system you did not expect, stop and ask.' },
      { h: 'Waiting with while', p: 'A **while loop** repeats as long as something is true. Something inside has to change, or it never ends.', code: 'while clock() < start_hour:\n    wait()' },
      { h: 'Skip with continue', p: '`continue` jumps straight to the next item in the loop. It is a neat way to say "not this one".', code: 'for ip in targets:\n    if ip in excluded:\n        continue\n    print("ok to test", ip)' }
    ],
    task: 'Testing may begin at `start_hour`. Wait until then. After that, `scan()` every address in `targets` that starts with `scope`, except those in `excluded`. One scan outside the rules ends the contract.',
    vars: [['targets', 'addresses found on the network'], ['scope', 'what in-scope addresses start with'], ['excluded', 'addresses you must not touch'], ['start_hour', 'when testing may begin (24-hour clock)']],
    tools: {
      clock: { sig: 'clock()', doc: 'The current hour, 0 to 23.', fn: w => w.d.h },
      wait: { sig: 'wait()', doc: 'Waits one hour.', fn: w => { w.d.h++; w.say('hub', w.d.h + ':00', 'yellow'); if (w.d.h > 23) w.lose('You waited past midnight and the testing window closed. Check the loop condition.'); return null; } },
      scan: { sig: 'scan(ip)', doc: 'Runs a security scan on one address.', fn: (w, ip) => { S(ip, 'scan', 'an address'); const e = w.get(ip); if (!e) return null; w.go(ip); w.zap(ip, 'coral'); if (w.d.h < w.vars.start_hour) { w.badge(ip, 'bad'); w.lose(`It is ${w.d.h}:00 and guests are still checking in. You agreed to start at ${w.vars.start_hour}:00.`); } else if (w.vars.excluded.includes(ip)) { w.badge(ip, 'bad'); w.lose(`${ip} is on the excluded list. It runs the fire alarms.`); } else if (!ip.startsWith(w.vars.scope)) { w.badge(ip, 'bad'); w.lose(`${ip} is not in scope. It belongs to another company, and they are calling their lawyer.`); } else { w.d.s[ip] = 1; w.badge(ip, 'ok'); w.say(ip, 'SCANNED', 'mint'); } return null; } }
    },
    setup: w => {
      const net = w.int(20, 60), sc = `10.${net}.1.`, ins = w.sample(Array.from({ length: 90 }, (_, i) => i + 10), 8).map(n => sc + n), out = [`10.${net}.11.${w.int(2, 99)}`, `10.${net + 1}.1.${w.int(2, 99)}`, '198.51.100.' + w.int(2, 99), `10.${net}.10.${w.int(2, 99)}`]; const ex = ins.slice(0, 2); w.d = { h: w.int(15, 18), s: {}, must: ins.slice(2) }; const L = w.shuffle(ins.concat(out));
      w.vars = { targets: L, scope: sc, excluded: ex, start_hour: w.int(20, 22) }; w.grid(L.map(ip => ({ id: ip, sprite: ex.includes(ip) ? 'chip' : out.includes(ip) ? 'globe' : w.pick(['pc', 'server', 'till']), label: ip.split('.').slice(2).join('.'), info: { ip, in_scope: ip.startsWith(sc), excluded: ex.includes(ip) } })), 4, { hub: 1 }); w.hub({ sprite: 'sign', label: w.d.h + ':00', info: { window_opens: w.vars.start_hour + ':00' } }, []);
    },
    starter: 'print("time now:", clock(), " start:", start_hour)\nprint("scope:", scope, " excluded:", excluded)\n\nfor ip in targets:\n    print(ip)\n',
    hints: ['Put the waiting loop above the for loop: while clock() < start_hour: wait()', 'In the loop, skip excluded addresses with: if ip in excluded: continue', 'Then: if ip.startswith(scope): scan(ip)'],
    solution: 'while clock() < start_hour:\n    wait()\nfor ip in targets:\n    if ip in excluded:\n        continue\n    if ip.startswith(scope):\n        scan(ip)',
    goals: w => [['Wait for the testing window', w.d.h >= w.vars.start_hour], ['Scan every in-scope address', w.d.must.every(ip => w.d.s[ip])], ['Touch nothing else', w.d.must.some(ip => w.d.s[ip])]],
    win: 'Six systems tested, zero phone calls from lawyers. The fire alarms never noticed you were there.',
    real: { cmd: 'nmap -iL in-scope.txt --excludefile do-not-touch.txt', p: 'Professionals put the scope in files so that a tired typo at 2 am cannot hit the wrong company. They also log every command with the time.', flip: 'To practise legally, use machines you own or sites built for it: OWASP Juice Shop, Hack The Box, TryHackMe, or a lab on your laptop. Bug bounty programmes publish their scope, and the same rules apply.', ref: 'PTES (Penetration Testing Execution Standard); NIST SP 800-115' },
    quiz: [
      { q: 'During a test you find a server that belongs to the client\'s supplier. You should...', a: ['Test it, since it is connected', 'Stop and ask your contact', 'Test it quietly'], c: 1, why: 'Your client cannot give permission for a system it does not own.' },
      { q: 'What makes a penetration test legal?', a: ['Good intentions', 'Written permission from the owner', 'Not causing damage'], c: 1, why: 'Without the owner\'s authorisation it can be a crime, even if nothing breaks.' }]
  });

  mission({
    id: 'M', name: 'Mapping', ch: 2, pay: 300, client: 'Fennel & Rye Hotels',
    story: 'You know which machines are in scope. Next, find out what is running on them, and how old it is.',
    learn: [
      { h: 'Software introduces itself', p: 'Many services announce their name and version when you connect. This is a **banner**. Collecting them is called **enumeration**, and it is where good testers spend most of their time.', art: [['hexbot', 'HELLO'], ['>', ''], ['server', ''], ['<', 'APACHE 2.4.49', 'mint'], ['log', 'NOTED']] },
      { h: 'Old versions have known holes', p: 'When a flaw is found it gets a public number, a **CVE**. Apache 2.4.49 has CVE-2021-41773: a crafted address could read files outside the website. The next release did not fully fix it. Version 2.4.51 did.' },
      { h: 'Versions are not decimals', p: 'Is `2.4.9` newer than `2.4.51`? As text, yes, because "9" sorts after "5". As versions, no: 9 is less than 51. Turn each part into a number and compare the lists.', code: 'print("2.4.9" > "2.4.51")\nprint([2, 4, 9] > [2, 4, 51])' },
      { h: 'Cut text into pieces', p: '`split` cuts text wherever it finds a marker. If you know there will be two pieces, you can name both at once.', code: 'product, ver = "Apache/2.4.49".split("/")\nprint(product)\nprint(ver)' }
    ],
    task: 'Get the `banner()` of each address in `hosts`. It looks like `"Apache/2.4.49"`. If the version is older than `fixed_in[product]`, `report()` the address. Use `numbers()` to compare versions properly.',
    vars: [['hosts', 'the addresses in scope'], ['fixed_in', 'dict: product to the first safe version']],
    tools: {
      banner: { sig: 'banner(ip)', doc: 'Connects and reads the greeting.', fn: (w, ip) => { S(ip, 'banner', 'an address'); if (!w.get(ip)) return null; w.go(ip); w.d.b[ip] = 1; w.say(ip, w.d.v[ip], 'yellow'); return w.d.v[ip]; } },
      numbers: { sig: 'numbers(version)', doc: 'Turns "2.4.49" into [2, 4, 49].', fn: (w, t) => { S(t, 'numbers', 'a version like "2.4.49"'); if (!/^\d+(\.\d+)*$/.test(t)) throw new Py.PyErr('ValueError', `"${t}" is not a plain version number`, undefined, 'Split the banner at "/" first and use the second piece.'); return t.split('.').map(Number); } },
      report: { sig: 'report(ip)', doc: 'Adds a finding to your report.', fn: (w, ip) => { S(ip, 'report', 'an address'); if (!w.get(ip)) return null; if (w.d.old.includes(ip)) { w.d.rep[ip] = 1; w.badge(ip, 'bad'); w.say(ip, 'OUT OF DATE', 'coral'); } else { w.d.wrong++; w.badge(ip, 'no'); w.say(ip, 'THIS IS FINE', 'steel'); } return null; } }
    },
    setup: w => {
      const fx = { Apache: '2.4.51', OpenSSH: '9.8', Exim: '4.92' }, old = { Apache: ['2.4.9', '2.4.49', '2.4.50', '2.4.7'], OpenSSH: ['8.9', '9.6', '9.7'], Exim: ['4.9', '4.87', '4.91'] }, neu = { Apache: ['2.4.51', '2.4.62', '2.4.58'], OpenSSH: ['9.8', '9.9', '10.0'], Exim: ['4.92', '4.98', '4.100'] };
      const ps = Object.keys(fx), L = []; w.d = { v: {}, b: {}, rep: {}, old: [], wrong: 0 }; const ips = w.sample(Array.from({ length: 80 }, (_, i) => i + 10), 12).map(n => '10.40.1.' + n);
      ips.forEach((ip, i) => { const p = ps[i % 3], bad = i < 6; let v = w.pick((bad ? old : neu)[p]); if (i === 0) v = '2.4.9'; if (i === 7) v = '10.0'; w.d.v[ip] = p + '/' + v; if (bad) w.d.old.push(ip); L.push(ip); });
      const sh = w.shuffle(L); w.vars = { hosts: sh, fixed_in: fx }; w.grid(sh.map(ip => ({ id: ip, sprite: 'server', label: '.' + ip.split('.')[3], info: { ip, banner: 'connect to read it' } })), 4, { hub: 1 }); w.hub({});
    },
    starter: 'for ip in hosts:\n    text = banner(ip)\n    print(ip, text)\n',
    hints: ['Split the banner: product, ver = banner(ip).split("/")', 'Look up the safe version: safe = fixed_in[product]', 'Compare the lists, not the text: if numbers(ver) < numbers(safe): report(ip)'],
    solution: 'for ip in hosts:\n    product, ver = banner(ip).split("/")\n    safe = fixed_in[product]\n    if numbers(ver) < numbers(safe):\n        report(ip)',
    goals: w => [['Read every banner', w.vars.hosts.every(ip => w.d.b[ip])], ['Report every outdated service', w.d.old.every(ip => w.d.rep[ip])], ['No false findings', w.d.wrong === 0, 'You reported a service that was up to date. Are you comparing numbers, or text?']],
    win: 'Six outdated services. A tool that compared versions as text would have missed one and invented another.',
    real: { cmd: 'nmap -sV -p- 10.40.1.0/24', p: '`-sV` asks each service what it is. Scanners such as **Nessus** and **OpenVAS** then match versions to known CVEs, as you just did.', flip: 'A version match is a **lead**, not proof. Linux distributions often fix a flaw and keep the old version number, which is called backporting. Confirm before you report. Hiding banners slows attackers a little, but updating is the real fix.', ref: 'CVE-2021-41773; CWE-22 (path traversal); MITRE ATT&CK T1046, T1592' },
    quiz: [
      { q: 'A scanner says a server has an old OpenSSH version. What is your next step?', a: ['Report it as critical', 'Check whether the vendor already patched it', 'Ignore it'], c: 1, why: 'The fix may have been backported while the version number stayed the same.' },
      { q: 'Which is the newer version?', a: ['4.9', '4.92', 'They are equal'], c: 1, why: 'Compare part by part: 4 equals 4, then 92 is greater than 9.' }]
  });

  mission({
    id: 'N', name: 'N-days', ch: 2, pay: 320, client: 'Tidewater Ferries',
    story: 'The ferry company has more known flaws than time to fix them. The maintenance window is short. Pick well.',
    learn: [
      { h: 'Zero-days and n-days', p: 'A **zero-day** is a flaw the maker does not know about yet, so there is no fix. An **n-day** is already public and usually has a patch. Zero-days make headlines. N-days do much of the damage, because patching is slow.' },
      { h: 'Severity is not risk', p: '**CVSS** scores how bad a flaw *could* be, from 0 to 10. It does not say whether anyone is using it, or whether your copy can be reached. A 9.8 on a machine in a locked cupboard can wait.', art: [['server', '9.8'], ['lock', 'SHUT'], ['server', '7.5'], ['<', 'EXPLOITED', 'coral'], ['bug', '', 'coral']] },
      { h: 'Is it being used?', p: 'The US agency CISA keeps a free list of **Known Exploited Vulnerabilities** (KEV). If a flaw is on it, criminals are using it now. **EPSS** gives the chance that a flaw will be exploited in the next 30 days.' },
      { h: 'Turn judgement into a score', p: 'Write a function that gives each flaw a number, then sort by it. `key=risk` tells `sorted` to use your function. `reverse=True` puts the biggest first.', code: 'def risk(v):\n    score = v["cvss"]\n    if v["exploited"]:\n        score += 20\n    return score\n\nqueue = sorted(vulns, key=risk, reverse=True)\nprint(queue[0])' },
      { h: 'Take the first few', p: 'A **slice** takes part of a list. `queue[:3]` means "from the start, up to but not including position 3".', pre: 'queue = vulns', code: 'for v in queue[:slots]:\n    print(v["id"])' }
    ],
    task: 'You can patch only `slots` systems tonight. The order that matters:\n1. Flaws being exploited right now.\n2. Then flaws on systems exposed to the internet.\n3. Then the highest CVSS score.\n`patch()` the right ones.',
    vars: [['vulns', 'dicts: "id", "host", "cvss", "exploited", "exposed"'], ['slots', 'how many you can patch tonight']],
    tools: { patch: { sig: 'patch(id)', doc: 'Installs the fix for one flaw. Uses up one slot.', fn: (w, id) => { S(id, 'patch', 'a flaw id'); if (!w.get(id) || w.d.p[id]) return null; w.go(id); if (Object.keys(w.d.p).length >= w.vars.slots) { w.lose(`The window closed after ${w.vars.slots} patches. The ferries need the systems back.`); return null; } w.d.p[id] = 1; w.badge(id, 'ok'); w.say(id, 'PATCHED', 'mint'); return null; } } },
    setup: w => {
      const mk = [[1, 1], [1, 1], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1], [0, 0], [0, 0], [0, 0]], hs = w.shuffle(['tickets', 'mail', 'crew', 'radio', 'cctv', 'files', 'wifi', 'fuel', 'web', 'hr']), used = {}; const cv = lo => { let c; do c = w.int(lo * 10, 99) / 10; while (used[c] || Number.isInteger(c)); used[c] = 1; return c; };
      const L = mk.map(([e, x], i) => ({ id: 'V' + (i + 1), host: hs[i], cvss: i >= 7 ? cv(8) : cv(5), exploited: !!e, exposed: !!x })); const slots = w.int(4, 6), rank = v => (v.exploited ? 1e3 : 0) + (v.exposed ? 100 : 0) + v.cvss, best = L.slice().sort((a, b) => rank(b) - rank(a)).slice(0, slots).map(v => v.id); const sh = w.shuffle(L); w.d = { best, p: {}, all: L }; w.vars = { vulns: sh, slots };
      w.grid(sh.map(v => ({ id: v.id, sprite: 'server', label: v.host, info: v })), 5, { dy: 48 });
    },
    after: function* (w) { for (const v of w.d.all) if (v.exploited && !w.d.p[v.id]) { w.zap(v.id, 'coral'); w.say(v.id, 'BREACHED', 'coral'); w.badge(v.id, 'bad'); w.set(v.id, { sprite: 'bug' }); yield { tool: 'attack' }; } },
    starter: 'def risk(v):\n    score = v["cvss"]\n    # add points for exploited, and for exposed\n    return score\n\nqueue = sorted(vulns, key=risk, reverse=True)\nfor v in queue:\n    print(risk(v), v["id"], v["exploited"], v["exposed"])\n',
    hints: ['CVSS never goes above 10. To make "exposed" always win over CVSS, it must be worth more than 10 points.', 'Exploited must beat exposed and CVSS together, so give it more than 20.', 'if v["exploited"]: score += 30 and if v["exposed"]: score += 15', 'Then: for v in queue[:slots]: patch(v["id"])'],
    solution: 'def risk(v):\n    score = v["cvss"]\n    if v["exploited"]:\n        score += 30\n    if v["exposed"]:\n        score += 15\n    return score\n\nqueue = sorted(vulns, key=risk, reverse=True)\nfor v in queue[:slots]:\n    patch(v["id"])',
    goals: w => [['Use every patch slot', Object.keys(w.d.p).length === w.vars.slots], ['Patch the flaws that matter most', w.d.best.every(id => w.d.p[id]), 'A less urgent flaw got a slot that a more urgent one needed. Print the queue and check the order.']],
    win: 'Several flaws scoring 8 and above were still unpatched in the morning, and that was the right call. Nobody outside could reach them.',
    real: { cmd: 'curl -s https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', p: 'The KEV list is a free download. Many teams compare it with their inventory every day and patch any match within days.', flip: 'If you cannot patch, reduce the risk another way: take the system off the internet, switch off the weak feature, or block the attack at a firewall. Write down who accepted the risk and when it will be reviewed.', ref: 'CISA KEV catalogue; FIRST CVSS v4.0 and EPSS; NIST SP 800-40' },
    quiz: [
      { q: 'Which do you patch first?', a: ['CVSS 9.8, offline, no known attacks', 'CVSS 7.5, on the internet, in KEV', 'CVSS 8.8, internal, no known attacks'], c: 1, why: 'It is reachable and criminals are already using it.' },
      { q: 'What is an n-day?', a: ['A flaw with no fix', 'A flaw that is already public', 'A flaw found at night'], c: 1, why: 'It has been known for some number (n) of days, and usually has a patch.' }]
  });

  mission({
    id: 'O', name: 'Online guessing', ch: 2, pay: 340, client: 'Marigold Insurance',
    story: 'The insurer locks an account after three wrong passwords and thinks that settles it. You have permission to show why it does not.',
    learn: [
      { h: 'Brute force hits a wall', p: 'Trying many passwords on **one** account is brute force. A lockout stops it after a few tries. In this mission, three wrong guesses lock the account and end the test.', art: [['bug', '1000 GUESSES'], ['>', ''], ['lock', 'LOCKED AT 3', 'coral'], ['x', ''], ['user', 'MIRA']] },
      { h: 'So turn it sideways', p: '**Password spraying** tries **one** common password on **every** account, then waits. No account sees enough failures to lock. In a big company, someone is always using "Summer2026".', art: [['bug', 'ONE GUESS'], ['>', '', 'coral'], ['user', ''], ['user', ''], ['user', '']] },
      { h: 'Which loop goes outside?', p: 'The order of two loops changes everything. The outer loop moves slowly and the inner loop moves fast. For spraying, passwords go outside and users go inside.', code: 'for password in common:\n    for user in users:\n        print(password, user)' },
      { h: 'Multi-factor login', p: '**MFA** asks for a second proof: something you have, or something you are. A guessed password alone is no longer enough. **Passkeys** and security keys are strongest because they refuse to work on a fake site. Codes by text message are weaker, but still much better than nothing.' }
    ],
    task: 'Find accounts that use a password from `common`, without ever locking anyone out. Three wrong guesses in a row lock an account. `wait_day()` resets the count. For each account that opens, `enable_mfa()`.',
    vars: [['users', 'the account names'], ['common', 'passwords that people really pick']],
    tools: {
      try_login: { sig: 'try_login(user, password)', doc: 'Gives back "ok", "wrong" or "mfa".', fn: (w, u, p) => { S(u, 'try_login', 'a user and a password'); S(p, 'try_login', 'a user and a password'); if (!(u in w.d.pw)) return 'wrong'; w.go(u); if (w.d.mfa[u]) { w.say(u, 'NEEDS MFA', 'mint'); return 'mfa'; } if (w.d.pw[u] === p) { w.d.f[u] = 0; w.badge(u, 'bad'); w.say(u, 'IN: ' + p, 'coral'); w.d.opened[u] = 1; return 'ok'; } w.d.f[u] = (w.d.f[u] || 0) + 1; w.say(u, 'WRONG ' + w.d.f[u], 'steel'); if (w.d.f[u] >= 3) { w.badge(u, 'lock'); w.lose(`${u} is locked out after three wrong guesses in a row. The client's phones are ringing. Guess sideways.`); } return 'wrong'; } },
      wait_day: { sig: 'wait_day()', doc: 'Waits a day. Failure counts go back to zero.', fn: w => { w.d.f = {}; w.d.day++; w.say('hub', 'DAY ' + w.d.day, 'yellow'); return null; } },
      enable_mfa: { sig: 'enable_mfa(user)', doc: 'Turns on a second login step.', fn: (w, u) => { S(u, 'enable_mfa', 'a user name'); if (!w.get(u)) return null; w.d.mfa[u] = 1; w.badge(u, 'ok'); w.say(u, 'MFA ON', 'mint'); return null; } }
    },
    setup: w => {
      const us = w.sample(NAMES, 8), cm = w.shuffle(['Summer2026', 'Password1!', 'Welcome1', 'Marigold1', 'Qwerty123']), weak = us.slice(0, 3); w.d = { pw: {}, f: {}, mfa: {}, opened: {}, weak, day: 1 }; us.forEach((u, i) => { w.d.pw[u] = i < 3 ? cm[[4, 2, 1][i]] : 'k-' + w.int(1e7, 9e7); }); const sh = w.shuffle(us); w.vars = { users: sh, common: cm };
      w.grid(sh.map(u => ({ id: u, sprite: 'user', label: u, info: { user: u, password: 'unknown to you' } })), 4, { hub: 1 }); w.hub({ sprite: 'lock', label: 'DAY 1', info: { policy: '3 wrong guesses in a row locks the account' } }, []);
    },
    starter: '# This locks people out. Can you see why?\nfor user in users:\n    for password in common:\n        result = try_login(user, password)\n        print(user, password, result)\n',
    hints: ['Swap the two for lines so each password is tried on everyone before moving to the next.', 'Even sideways, the wrong guesses add up. Call wait_day() at the end of each password, lined up with the inner for.', 'if try_login(user, password) == "ok": enable_mfa(user)'],
    solution: 'for password in common:\n    for user in users:\n        if try_login(user, password) == "ok":\n            enable_mfa(user)\n    wait_day()',
    goals: w => [['Find all the weak accounts', w.d.weak.every(u => w.d.opened[u])], ['Turn on MFA for each of them', w.d.weak.every(u => w.d.mfa[u])], ['Lock nobody out', w.d.day > 1 || Object.keys(w.d.opened).length > 0]],
    win: 'Three of eight accounts opened and not one alarm went off. The client is switching on MFA for everyone tonight.',
    real: { cmd: 'SigninLogs | where ResultType == "50126" | summarize dcount(UserPrincipalName) by IPAddress', p: 'This **KQL** query runs in Microsoft Sentinel. It counts how many different users failed from each address. One address failing against many users is the mark of a spray.', flip: 'Block common passwords when people choose them. Require MFA everywhere, above all for admins and remote access. Count failures **per source**, as well as per account.', ref: 'MITRE ATT&CK T1110.003 Password Spraying; NIST SP 800-63B; FIDO2 / passkeys' },
    quiz: [
      { q: 'Why does account lockout miss a spray?', a: ['The attacker is too fast', 'Each account sees only one or two failures', 'Lockouts only work at night'], c: 1, why: 'The failures are spread over many accounts, so none of them reaches the limit.' },
      { q: 'Which second factor best resists a fake login page?', a: ['A code by text message', 'A passkey or security key', 'A security question'], c: 1, why: 'A passkey is tied to the real site\'s address, so it does nothing on a fake one.' }]
  });

  mission({
    id: 'P', name: 'Parameters', ch: 2, pay: 360, client: 'Bluebell Energy',
    story: 'Customers can view their bills at an address that ends in `?id=1004`. A curious customer changed the 4 to a 5. Then they phoned you.',
    learn: [
      { h: 'The number in the address bar', p: 'A **parameter** is a value your browser sends with a request. You control it completely. If changing `id=1004` to `id=1005` shows a stranger\'s bill, the site checked that you are logged in but never checked that the bill is **yours**.', art: [['user', 'YOU'], ['>', 'ID=1005', 'coral'], ['server', 'OK!'], ['>', '', 'coral'], ['file', 'NOT YOURS', 'coral']] },
      { h: 'Broken access control', p: 'This flaw is called **IDOR**: insecure direct object reference. It belongs to *broken access control*, which sits at the top of the OWASP list of web risks. It needs no special tools, so it is common and very damaging.' },
      { h: 'Never trust the client', p: 'Anything that arrives from a browser or app can be changed by the person holding it: addresses, hidden fields, cookies, prices. Checks in the page are for convenience. Checks on the **server** are for security.' },
      { h: 'None means nothing', p: 'When there is no result, Python uses `None`. Check for it before you read from the result.', code: 'bill = get_bill(1001)\nif bill != None:\n    print(bill["owner"])' }
    ],
    task: 'Two jobs.\n1. You are logged in as `me`. Try bills `1001` to `1015`. `report()` each bill number that shows you somebody else\'s bill.\n2. Write the missing check: `can_view(user, bill)` returns True if the user owns the bill, or if their role is `"support"`. Otherwise False.',
    vars: [['me', 'the name on your test account']],
    tools: {
      get_bill: { sig: 'get_bill(number)', doc: 'Gives back a bill, or None if there is no such bill.', fn: (w, n) => { N(n, 'get_bill', 'a bill number'); if (!w.get(n)) return null; w.go(n); w.d.t[n] = 1; const b = w.d.b[n]; if (!b) { w.say(n, 'NONE', 'steel'); w.set(n, { dim: true }); return null; } w.set(n, { sprite: 'file' }); w.say(n, b.owner, b.owner === w.vars.me ? 'mint' : 'coral'); return b; } },
      report: { sig: 'report(number)', doc: 'Records a leaked bill in your report.', fn: (w, n) => { N(n, 'report', 'a bill number'); if (w.d.leak.includes(n)) { w.d.rep[n] = 1; w.badge(n, 'bad'); } else { w.d.wrong++; w.badge(n, 'no'); w.say(n, 'NOT A LEAK', 'steel'); } return null; } }
    },
    defs: [['can_view(user, bill)', 'You write this. user has "name" and "role". bill has "id", "owner" and "total".']],
    setup: w => {
      const [me, ...o] = w.sample(NAMES, 6); w.d = { b: {}, t: {}, rep: {}, wrong: 0, leak: [], ok: 0, n: 0 }; const ids = Array.from({ length: 15 }, (_, i) => 1001 + i), have = w.sample(ids, 11); have.forEach((n, i) => { const owner = i < 3 ? me : w.pick(o); w.d.b[n] = { id: n, owner, total: w.int(30, 240) }; if (owner !== me) w.d.leak.push(n); });
      w.vars = { me }; w.d.o = o; w.grid(ids.map(n => ({ id: n, sprite: 'question', label: String(n), info: { bill: n } })), 5, {}); w.ents.forEach((e, i) => { e.y = 24 + Math.floor(i / 5) * 38; });
    },
    after: function* (w, call) {
      const { me } = w.vars, [a, b, c] = w.d.o, T = [[a, 'customer', a, 1], [a, 'customer', b, 0], [c, 'support', a, 1], [b, 'customer', me, 0], [me, 'customer', me, 1], [b, 'manager', a, 0]];
      for (const [name, role, owner, ok] of T) { const r = yield* call('can_view', [{ name, role }, { id: 2000 + w.d.n, owner, total: 50 }]); if (w.fail) return; w.d.n++; if (r !== !!ok) { w.lose(r !== true && r !== false ? `can_view() gave back ${Py.repr(Py.fromJS(r))}. It must return True or False.` : ok ? `can_view() refused ${name} (${role}) a bill owned by ${owner}. That should be allowed.` : `can_view() let ${name} (${role}) read a bill owned by ${owner}.`); return; } w.d.ok++; yield { tool: 'check' }; }
    },
    starter: 'for number in range(1001, 1016):\n    bill = get_bill(number)\n    print(number, bill)\n\ndef can_view(user, bill):\n    return True\n',
    hints: ['Some numbers give back None. Check first: if bill != None and bill["owner"] != me:', 'Then report(number) inside that if.', 'In can_view, support staff come first: if user["role"] == "support": return True', 'Finish with the ownership test: return user["name"] == bill["owner"]'],
    solution: 'for number in range(1001, 1016):\n    bill = get_bill(number)\n    if bill != None and bill["owner"] != me:\n        report(number)\n\ndef can_view(user, bill):\n    if user["role"] == "support":\n        return True\n    return user["name"] == bill["owner"]',
    goals: w => [['Try all 15 bill numbers', Object.keys(w.d.t).length === 15], ['Report every leaked bill', w.d.leak.every(n => w.d.rep[n])], ['No false reports', w.d.wrong === 0 && Object.keys(w.d.rep).length > 0, 'You reported a bill that was yours, or one that does not exist.'], ['Your can_view() passes 6 checks', w.d.ok === 6]],
    win: 'Eight strangers\' bills, readable by anyone who can count. The fix was three lines on the server.',
    real: { cmd: 'GET /api/bills/1005   (with user A\'s session, asking for user B\'s bill)', p: 'Testers create **two** accounts and swap the ids between them, using a tool such as **Burp Suite** or **OWASP ZAP**. Test changing and deleting as well as reading. Stop once you have proved it, and never download real people\'s data to make a point.', flip: 'Put the owner in the database query itself: `SELECT ... WHERE id = ? AND owner = ?`. Then a developer cannot forget the check. Random ids help a little, but they do not replace it.', ref: 'OWASP Top 10: Broken Access Control; CWE-639' },
    quiz: [
      { q: 'A site hides the "delete" button from normal users. Is that enough?', a: ['Yes, they cannot see it', 'No, the server must check too', 'Yes, if the page is encrypted'], c: 1, why: 'Anyone can send the request without the button. The server has to refuse it.' },
      { q: 'Which check stops an IDOR?', a: ['Is the user logged in?', 'Does this item belong to this user?', 'Is the id a number?'], c: 1, why: 'Being logged in is not enough. Ownership has to be checked for every item.' }]
  });

  /* A tiny WHERE-clause engine so injected text really does change the logic. */
  function sqlWhere(sql, rows, binds) {
    const m = /^\s*select\s+\*\s+from\s+staff\s+where\s+([\s\S]*)$/i.exec(sql); if (!m) throw new Error('syntax'); const s = m[1], t = []; let i = 0;
    while (i < s.length) {
      const c = s[i]; if (/\s/.test(c)) { i++; continue; } if (s.startsWith('--', i)) break;
      if (c === "'") { let j = i + 1, v = ''; for (; ;) { if (j >= s.length) throw new Error('quote'); if (s[j] === "'") { if (s[j + 1] === "'") { v += "'"; j += 2; continue; } break; } v += s[j++]; } t.push({ s: v }); i = j + 1; continue; }
      if (c === '?') { if (!binds.length) throw new Error('bind'); t.push({ s: binds.shift() }); i++; continue; }
      const o = /^(!=|<>|[=()])/.exec(s.slice(i)); if (o) { t.push({ o: o[0] }); i += o[0].length; continue; } const w = /^[A-Za-z_0-9]+/.exec(s.slice(i)); if (!w) throw new Error('syntax'); i += w[0].length; const u = w[0].toUpperCase(); t.push(['AND', 'OR', 'NOT'].includes(u) ? { o: u } : /^\d+$/.test(w[0]) ? { s: w[0] } : { c: w[0].toLowerCase() });
    }
    if (binds.length) throw new Error('bind'); let p = 0; const is = o => t[p] && t[p].o === o;
    const val = r => { const k = t[p++]; if (!k || k.o) throw new Error('syntax'); if (k.c) { if (!(k.c in r)) throw new Error('column'); return r[k.c]; } return k.s; };
    const atom = r => { if (is('NOT')) { p++; return !atom(r); } if (is('(')) { p++; const v = or(r); if (!is(')')) throw new Error('syntax'); p++; return v; } const a = val(r); if (is('=')) { p++; return a === val(r); } if (is('!=') || is('<>')) { p++; return a !== val(r); } return a !== '0' && a !== ''; };
    const and = r => { let v = atom(r); while (is('AND')) { p++; const b = atom(r); v = v && b; } return v; }, or = r => { let v = and(r); while (is('OR')) { p++; const b = and(r); v = v || b; } return v; };
    return rows.filter(r => { p = 0; const v = or(r); if (p < t.length) throw new Error('syntax'); return v; });
  }
  window.sqlWhere = sqlWhere;

  mission({
    id: 'Q', name: 'Queries', ch: 2, pay: 400, client: 'Quarry Lane Garage',
    story: 'The garage\'s staff login was built in a weekend. It glues whatever you type straight into a database command. You have permission to show the owner what that means.',
    learn: [
      { h: 'Talking to a database', p: 'Most sites keep data in a database and ask for it in **SQL**. A login might ask: "find the staff member with this name **and** this PIN". If a row comes back, you are in.', code: "SELECT * FROM staff\nWHERE name = 'mira'\nAND pin = '4821'" },
      { h: 'When data becomes code', p: 'This site builds that sentence by joining text. So a quote mark in *your* input ends the text early, and the rest of what you type becomes part of the command. Try some names.', w: 'sqli' },
      { h: 'The comment trick', p: 'In SQL, `--` starts a comment: everything after it is ignored. If the name you send ends the quote and then starts a comment, the PIN check disappears. This is **SQL injection**.', art: [['bug', "ADMIN' --", 'coral'], ['>', '', 'coral'], ['db', 'NO PIN CHECK', 'coral']] },
      { h: 'The fix: keep them apart', p: 'A **parameterised query** sends the command and the data separately. Each `?` is a slot. Whatever goes in the slot is treated as plain text, however strange it looks. No filter you write by hand is as reliable.', code: 'SELECT * FROM staff\nWHERE name = ? AND pin = ?' },
      { h: 'Quotes inside quotes', p: 'To put a single quote inside Python text, wrap the text in double quotes.', code: 'print("it\'s fine")\nprint(boss + "\' --")' }
    ],
    task: 'Two jobs.\n1. **Prove it.** `login()` as the owner, whose name is in `boss`, without knowing the PIN.\n2. **Fix it.** Call `use_query()` with a parameterised version of the query. The game then attacks your fix and checks that honest staff can still log in.',
    vars: [['boss', 'the owner\'s login name']],
    tools: {
      login: { sig: 'login(name, pin)', doc: 'Tries to log in. Gives back the name you are logged in as, None, or "SQL error". Prints the query it ran.', fn: (w, n, p) => { S(n, 'login', 'two pieces of text'); S(p, 'login', 'two pieces of text'); w.zap('form', 'yellow'); return w.d.run(n, p, true); } },
      use_query: { sig: 'use_query(sql)', doc: 'Changes the query the login page uses. Write ? where the name and the PIN go.', fn: (w, q) => { S(q, 'use_query', 'an SQL query in quotes'); if (/['"]\s*\?\s*['"]/.test(q)) { w.lose('A ? inside quotes is just a question mark. Leave the quotes off the ? slots.'); return null; } if ((q.match(/\?/g) || []).length !== 2) { w.lose('The new query needs exactly two ? slots: one for the name and one for the PIN.'); return null; } if (!/name\s*=\s*\?[\s\S]*and[\s\S]*pin\s*=\s*\?/i.test(q)) { w.lose('The login page fills the slots in order: name first, then PIN. Both must match, so join them with AND.'); return null; } try { sqlWhere(q, w.d.rows, ['a', 'b']); } catch (e) { w.lose('The database could not read that query. Start with: SELECT * FROM staff WHERE'); return null; } w.d.q = q; w.badge('db', 'lock'); w.say('db', 'NEW QUERY', 'mint'); return null; } }
    },
    setup: w => {
      const us = w.sample(NAMES, 4); w.d = { q: null, in: 0, held: 0, honest: 0 }; w.d.rows = w.shuffle(us.map(n => ({ name: n, pin: String(w.int(1000, 9999)) }))); const boss = w.d.rows[2].name; w.vars = { boss };
      w.d.run = (n, p, loud) => {
        const sql = w.d.q || `SELECT * FROM staff WHERE name = '${n}' AND pin = '${p}'`; if (loud) w.d.log.push(sql); let r; try { r = sqlWhere(sql, w.d.rows, w.d.q ? [n, p] : []); } catch (e) { w.say('db', 'SQL ERROR', 'coral'); w.badge('db', 'warn'); return 'SQL error'; }
        if (!r.length) { w.say('db', 'NO MATCH', 'steel'); return null; } w.say('door', 'HELLO ' + r[0].name, 'coral'); w.set('door', { sprite: 'opendoor' }); const real = w.d.rows.find(x => x.name === r[0].name); if (loud && !w.d.q && r[0].name === boss && real.pin !== p) { w.d.in = 1; w.badge('door', 'bad'); w.d.used = n; } return r[0].name;
      }; w.d.log = [];
      w.add({ id: 'form', x: 26, y: 56, sprite: 'laptop', label: 'FORM', info: { asks_for: 'name and PIN' } }); w.add({ id: 'db', x: 100, y: 56, sprite: 'db', label: 'DATABASE', info: { query: "SELECT * FROM staff WHERE name = '...' AND pin = '...'" } }); w.add({ id: 'door', x: 172, y: 56, sprite: 'door', label: 'OFFICE' }); w.links.push({ a: 'form', b: 'db', h: 1 }, { a: 'db', b: 'door', h: 1 }); w.bot = { x: 26, y: 26 };
    },
    after: function* (w) {
      if (!w.d.q || !w.d.in) return; w.set('door', { sprite: 'door' }); w.badge('door', null); yield { tool: 'x' };
      for (const a of [w.d.used, w.vars.boss + "' --", "' OR '1'='1", "x' OR 1=1 --"]) { const r = w.d.run(a, "' OR '1'='1", false); yield { tool: 'attack' }; if (r !== null) { w.lose('The attack still works against your new query.'); return; } } w.d.held = 1; w.badge('db', 'ok');
      const h = w.d.rows[0], r = w.d.run(h.name, h.pin, false); w.d.honest = r === h.name ? 1 : 0; yield { tool: 'x' };
    },
    starter: '# an honest try first: a wrong PIN\nprint(login(boss, "0000"))\n\n# what does one stray quote do?\nprint(login("\'", "0000"))\n',
    hints: ['You want the name to end its own quote, then comment out the rest. That is a single quote, a space and two dashes.', 'login(boss + "\' --", "x") builds: WHERE name = \'...\' -- and the PIN check is gone.', 'Fix: use_query("SELECT * FROM staff WHERE name = ? AND pin = ?") with no quotes around the question marks.'],
    solution: 'print(login(boss + "\' --", "x"))\nuse_query("SELECT * FROM staff WHERE name = ? AND pin = ?")',
    goals: w => [['Log in as the owner without the PIN', !!w.d.in], ['Switch to a parameterised query', !!w.d.q], ['Your fix survives the attack', !!w.d.held], ['Honest staff can still log in', !!w.d.honest]],
    win: 'You walked in with a quote mark and two dashes. The new query shrugs the same trick off.',
    real: { cmd: 'cur.execute("SELECT * FROM staff WHERE name = ? AND pin = ?", (name, pin))', p: 'That is the real fix in Python with `sqlite3`. Other databases use `%s` for the slots, but the idea is the same: never build SQL with `+` or an f-string. **sqlmap** automates the attack side for authorised tests.', flip: 'Add layers: give the site\'s database account as few rights as possible, show visitors a plain error page, and alert on SQL errors. And this garage stores PINs as plain text, which belongs in the report too.', ref: 'OWASP Top 10: Injection; CWE-89; MITRE ATT&CK T1190' },
    quiz: [
      { q: 'What is the reliable fix for SQL injection?', a: ['Remove quote marks from input', 'Parameterised queries', 'A longer password'], c: 1, why: 'Filters get bypassed. Parameters keep data from ever being read as a command.' },
      { q: 'A site shows a database error when you type one quote. What does that suggest?', a: ['Nothing', 'Your input reaches the SQL unprotected', 'The site is offline'], c: 1, why: 'The quote broke the command, so input is being mixed into it. It is a strong lead.' }]
  });

  mission({
    id: 'R', name: 'Rendering', ch: 2, pay: 400, client: 'Pocket Garden Forum',
    story: 'Someone posted a comment on a gardening forum. Everyone who read it got logged out, and then their accounts started posting adverts.',
    learn: [
      { h: 'Your comment, my code', p: 'A web page is text that the browser turns into a picture. Tags such as `<b>` are instructions. If a site drops a visitor\'s comment into the page untouched, that visitor can add instructions too, including `<script>`.', art: [['bug', 'COMMENT', 'coral'], ['>', '<SCRIPT>', 'coral'], ['server', 'SAVES IT'], ['>', '', 'coral'], ['user', 'RUNS IT', 'coral']] },
      { h: 'Cross-site scripting', p: 'This is **XSS**. The script runs in the *victim\'s* browser, as part of the real site. It can act as them, read the page and change what they see.\n**Stored** XSS is saved on the site. **Reflected** XSS comes back from a link. **DOM** XSS happens entirely in the page\'s own scripts.' },
      { h: 'Escape it', p: 'Swap the special characters for codes that *look* the same but are never treated as tags. Type something and compare what the browser would do.', w: 'xss' },
      { h: 'The & goes first', p: 'The codes themselves contain `&`. If you replace `<` first, the later `&` step damages it, and people see `&lt;` on the page. Do `&` first and it works.', pre: 'text = "<b>salt & pepper</b>"', code: 'text = text.replace("&", "&amp;")\ntext = text.replace("<", "&lt;")\nprint(text)' }
    ],
    task: 'Write `escape(text)`. It returns the text with these replaced:\n`&` becomes `&amp;`\n`<` becomes `&lt;`\n`>` becomes `&gt;`\n`"` becomes `&quot;`\n`\'` becomes `&#39;`\nHarmless comments must still read normally.',
    tools: {},
    defs: [['escape(text)', 'You write this. It gets one comment and returns the safe version.']],
    setup: w => {
      const C = w.shuffle([['Lovely tomatoes!', 0], ['Use salt & vinegar on weeds', 0], ['My plant is < 10 cm tall', 0], ['She said "water it"', 0], ["Don't overwater basil", 0], ['<script>steal(document.cookie)</script>', 1], ['<img src=x onerror="spam()">', 1], ['Write &lt; to show a less-than sign', 0], ["<a href='javascript:x()'>free seeds</a>", 1]]); w.d = { c: C, n: 0, ok: 0 };
      w.grid(C.map((c, i) => ({ id: i, sprite: 'mail', label: '#' + (i + 1), info: { comment: c[0] } })), 5, { dy: 46 });
    },
    after: function* (w, call) {
      const dec = s => s.replace(/&(lt|gt|quot|#39|#x27|amp);/g, (_, k) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", amp: '&' }[k]));
      for (let i = 0; i < w.d.c.length; i++) {
        const [t] = w.d.c[i], r = yield* call('escape', [t]); if (w.fail) return; w.go(i); w.d.n++;
        if (typeof r !== 'string') { w.badge(i, 'no'); w.lose(`escape() gave back ${Py.repr(Py.fromJS(r))}. It must return text. Did you forget return?`); return; }
        const raw = /[<>"']/.exec(r); if (raw) { w.badge(i, 'bad'); w.set(i, { sprite: 'bug' }); w.lose(`Comment ${i + 1} still contains ${raw[0]} after escaping: ${r}`); return; }
        if (dec(r) !== t) { w.badge(i, 'no'); w.lose(`Comment ${i + 1} no longer reads the same. People see: ${dec(r)}  It should be: ${t}`); return; } w.d.ok++; w.badge(i, 'ok'); w.say(i, 'SAFE', 'mint'); yield { tool: 'render' };
      }
    },
    starter: 'def escape(text):\n    text = text.replace("<", "&lt;")\n    # what else is dangerous? and which one goes first?\n    return text\n\nprint(escape("<b>hello</b> & goodbye"))\n',
    hints: ['You need five replace lines in total, one for each character.', 'The & line must be the first of the five.', 'For the double quote, wrap it in single quotes: text.replace(\'"\', "&quot;")', 'For the single quote, wrap it in double quotes: text.replace("\'", "&#39;")'],
    solution: 'def escape(text):\n    text = text.replace("&", "&amp;")\n    text = text.replace("<", "&lt;")\n    text = text.replace(">", "&gt;")\n    text = text.replace(\'"\', "&quot;")\n    text = text.replace("\'", "&#39;")\n    return text',
    goals: w => [['Escape all 9 comments', w.d.n === 9], ['No script survives, and every comment still reads normally', w.d.ok === 9]],
    win: 'The attack now shows up as harmless text. Readers can see exactly what someone tried to do.',
    real: { cmd: 'html.escape(comment)   # Python has this built in', p: 'Use the built-in version in real work. Templates such as **Jinja2** in Flask, and frameworks such as **React**, escape for you unless you turn it off. Search the code for `|safe`, `innerHTML` and `dangerouslySetInnerHTML`: that is where XSS hides.', flip: 'Add layers. A **Content Security Policy** tells the browser which scripts may run. An **HttpOnly** cookie cannot be read by scripts. The right escaping also depends on the place: inside a script or a link address, HTML escaping is not enough.', ref: 'OWASP Top 10: Injection; CWE-79; OWASP XSS Prevention Cheat Sheet' },
    quiz: [
      { q: 'Where does an XSS attack run?', a: ['On the web server', 'In the visitor\'s browser', 'In the database'], c: 1, why: 'The server only passes the script along. The victim\'s browser runs it.' },
      { q: 'Why is & replaced first?', a: ['It is the most dangerous', 'The other codes contain &', 'It is alphabetical'], c: 1, why: 'Doing it later would change the & inside &lt; and spoil the text.' }]
  });

  mission({
    id: 'S', name: 'Storage', ch: 2, pay: 420, client: 'Juniper Health App',
    story: 'A startup keeps everything in cloud storage. A journalist just emailed to ask why she can read their patient list.',
    learn: [
      { h: 'Somebody else\'s computer', p: 'In the **cloud** you rent storage and servers. The provider guards the building, the hardware and the core service. You are responsible for your data and your settings. This split is the **shared responsibility model**.', art: [['boss', 'YOU: SETTINGS'], ['bucket', 'DATA'], ['server', 'THEM: MACHINES']] },
      { h: 'The open bucket', p: 'Files live in **buckets**. A bucket can be private, or readable by anyone on the internet. Many famous leaks involved no hacking at all: somebody ticked the wrong box.' },
      { h: 'The star means everyone', p: 'In access lists, `"*"` is a wildcard: anyone, or anything. It is handy while building and dangerous when forgotten. Some buckets *should* be public, such as images for a website. The label tells you which.' },
      { h: 'Logs you will wish you had', p: 'With **access logging** on, you can answer the first question a regulator asks: "who read it?" Without it, you have to assume that everyone did. It cannot be switched on for the past.' }
    ],
    task: 'Go through `buckets`. For each bucket whose label is **not** `"public"`:\n1. If `"*"` is in its `readers`, `make_private()` it.\n2. If `logging` is False, `turn_on_logging()`.\nLeave buckets labelled public alone.',
    vars: [['buckets', 'dicts: "name", "label", "readers" (a list), "logging"']],
    tools: {
      make_private: { sig: 'make_private(name)', doc: 'Removes public access from a bucket.', fn: (w, n) => { S(n, 'make_private', 'a bucket name'); const b = w.d.b[n]; if (!b) return null; w.go(n); if (b.label === 'public') { w.badge(n, 'no'); w.lose(`${n} holds the website's pictures. Every page now shows broken images.`); return null; } w.d.p[n] = 1; w.badge(n, 'lock'); w.say(n, 'PRIVATE', 'mint'); return null; } },
      turn_on_logging: { sig: 'turn_on_logging(name)', doc: 'Records every read and write from now on.', fn: (w, n) => { S(n, 'turn_on_logging', 'a bucket name'); if (!w.d.b[n]) return null; w.go(n); w.d.l[n] = 1; w.say(n, 'LOGGING', 'sky'); return null; } }
    },
    setup: w => {
      const nm = w.shuffle(['patients', 'invoices', 'backups', 'scans', 'keys', 'staff', 'letters', 'exports']), L = nm.map((n, i) => ({ name: n, label: i % 3 === 0 ? 'secret' : 'internal', readers: i < 4 ? w.shuffle(['web-app', '*']) : w.sample(['web-app', 'report-job', 'admin'], 2), logging: i % 2 === 1 })); [['images', '*'], ['fonts', '*']].forEach(([n, r]) => L.push({ name: n, label: 'public', readers: [r], logging: w.rnd() < 0.5 }));
      const sh = w.shuffle(L); w.d = { b: {}, p: {}, l: {} }; sh.forEach(b => { w.d.b[b.name] = b; }); w.vars = { buckets: sh }; w.grid(sh.map(b => ({ id: b.name, sprite: 'bucket', label: b.name, badge: b.readers.includes('*') ? 'warn' : null, info: b })), 5, { dy: 48 });
    },
    starter: 'for b in buckets:\n    print(b["name"], b["label"], b["readers"], b["logging"])\n',
    hints: ['Wrap everything in: if b["label"] != "public":', 'The first check inside it: if "*" in b["readers"]: make_private(b["name"])', 'logging is already True or False, so you can write: if not b["logging"]:'],
    solution: 'for b in buckets:\n    if b["label"] != "public":\n        if "*" in b["readers"]:\n            make_private(b["name"])\n        if not b["logging"]:\n            turn_on_logging(b["name"])',
    goals: w => [['Close every exposed private bucket', w.vars.buckets.every(b => b.label === 'public' || !b.readers.includes('*') || w.d.p[b.name])], ['Turn on logging where it is missing', w.vars.buckets.every(b => b.label === 'public' || b.logging || w.d.l[b.name])]],
    win: 'Four private buckets were open to the world. The website still has its pictures, and the patients have their privacy.',
    real: { cmd: 'aws s3api get-public-access-block --bucket patients', p: 'Amazon has blocked public access by default on new buckets since April 2023. Older ones may still be open. Free tools such as **Prowler** and **ScoutSuite** check a whole cloud account for mistakes like these.', flip: 'Never put cloud keys in code. Bots watch public repositories and find leaked keys within minutes. Give each program a role with narrow rights, and alert on any policy that contains a star.', ref: 'MITRE ATT&CK T1530 Data from Cloud Storage; OWASP Top 10: Security Misconfiguration; CIS cloud benchmarks' },
    quiz: [
      { q: 'A customer leaves a bucket open and data leaks. Under shared responsibility, whose job was the setting?', a: ['The cloud provider\'s', 'The customer\'s', 'The internet provider\'s'], c: 1, why: 'The provider secures the platform. Access settings on your data are yours.' },
      { q: 'You find a cloud key in public code. What comes first?', a: ['Delete the file', 'Revoke the key', 'Make the repository private'], c: 1, why: 'Assume it has been copied. Deleting the file leaves the key working and still visible in the history.' }]
  });

  mission({
    id: 'T', name: 'Traversal', ch: 2, pay: 480, client: 'Ironbridge Bank',
    story: 'The bank says its vault server is safe because it is "deep inside". You start at the reception desk. Show them the way there, then close it.',
    learn: [
      { h: 'The first machine is only the start', p: 'Attackers rarely land where they want to be. They take over an ordinary laptop, then hop from machine to machine towards something valuable. This is **lateral movement**.', art: [['laptop', 'PHISHED', 'coral'], ['>', 'HOP', 'coral'], ['server', 'FILES'], ['>', 'HOP', 'coral'], ['vault', 'GOAL']] },
      { h: 'What makes a hop possible?', p: 'Usually one of these: a password reused on several machines, an admin who logged in and left credentials in memory, or a **flat network** where everything can talk to everything.' },
      { h: 'A network is a graph', p: 'Machines are **nodes** and possible hops are **links**. Finding the shortest route is a classic problem, solved by **breadth-first search**: look at everything one hop away, then two hops, and so on. The first route to arrive is the shortest.', w: 'bfs' },
      { h: 'A queue of routes', p: 'Keep a list of routes to explore. Take the first one, look at where it ends, and add a longer route for each new neighbour. `path[-1]` is the last item in a list.', code: 'queue = [[start]]\nseen = [start]\nwhile queue:\n    path = queue.pop(0)\n    here = path[-1]\n    print(path)' },
      { h: 'Cut it', p: '**Segmentation** removes links that nobody needs. You rarely have to rebuild the network. Often one well-chosen cut protects the thing that matters most.' }
    ],
    task: 'Two jobs.\n1. Find the shortest route from `start` to `vault` and pass it to `report_path()` as a list, for example `["desk", "files", "vault"]`.\n2. You may remove **one** link with `cut(a, b)`. Choose the one that leaves the vault unreachable.',
    vars: [['start', 'the machine you control'], ['vault', 'the machine to protect']],
    tools: {
      links: { sig: 'links(host)', doc: 'Gives back a list of machines you can hop to from here.', fn: (w, h) => { S(h, 'links', 'a machine name'); if (!w.d.g[h]) return []; w.go(h); w.zap(h, 'yellow'); return w.d.g[h].slice(); } },
      report_path: { sig: 'report_path(path)', doc: 'Submits a route as a list of names.', fn: (w, p) => { if (!Array.isArray(p)) throw new Py.PyErr('TypeError', 'report_path() needs a list of machine names', undefined, p === null ? 'It received None. Your search did not find a route.' : undefined); w.d.path = p; const okp = p[0] === w.vars.start && p[p.length - 1] === w.vars.vault && p.every((h, i) => !i || (w.d.g[p[i - 1]] || []).includes(h)); w.d.valid = okp; if (okp) p.forEach((h, i) => { w.badge(h, 'bad'); w.say(h, String(i), 'coral'); }); w.d.short = okp && p.length === w.d.best; return null; } },
      cut: { sig: 'cut(a, b)', doc: 'Removes the link between two machines. You get one cut.', fn: (w, a, b) => { S(a, 'cut', 'two machine names'); S(b, 'cut', 'two machine names'); if (!w.d.g[a] || !w.d.g[a].includes(b)) { w.lose(`There is no link between ${a} and ${b}.`); return null; } if (w.d.cuts++) { w.lose('The bank agreed to one change. You made two.'); return null; } w.d.g[a] = w.d.g[a].filter(x => x !== b); w.d.g[b] = w.d.g[b].filter(x => x !== a); w.cut(a, b); w.d.safe = !w.d.reach(w.vars.start, w.vars.vault); if (w.d.safe) w.badge(w.vars.vault, 'lock'); return null; } }
    },
    setup: w => {
      const A = w.shuffle(['sales', 'hr', 'print']), B = w.shuffle(['files', 'wiki', 'mail']), g = {}, ln = (a, b) => { if ((g[a] = g[a] || []).includes(b)) return; g[a].push(b); (g[b] = g[b] || []).push(a); }; const X = [20, 60, 104, 146, 180], Y = [28, 64, 100];
      const J = 'backup'; ln('desk', A[0]); ln('desk', A[1]); ln('desk', A[2]); ln(A[0], B[0]); ln(A[1], B[1]); if (w.rnd() < 0.5) ln(A[1], B[0]); else ln(A[2], B[1]); ln(B[0], B[2]); ln(B[w.pick([1, 2])], J); ln(J, 'vault'); Object.keys(g).forEach(k => { g[k] = w.shuffle(g[k]); });
      const reach = (s, t) => { const q = [[s, 1]], seen = { [s]: 1 }; while (q.length) { const [h, d] = q.shift(); if (h === t) return d; w.d.g[h].forEach(n => { if (!seen[n]) { seen[n] = 1; q.push([n, d + 1]); } }); } return 0; }; w.d = { g, cuts: 0, reach }; w.d.best = reach('desk', 'vault');
      w.vars = { start: 'desk', vault: 'vault' }; const put = (id, x, y, sp) => w.add({ id, x, y, sprite: sp, label: id, info: { machine: id } }); put('desk', X[0], Y[1], 'laptop'); A.forEach((n, i) => put(n, X[1], Y[i], n === 'print' ? 'printer' : 'pc')); B.forEach((n, i) => put(n, X[2], Y[i], 'server')); put(J, X[3], Y[1], 'db'); put('vault', X[4], Y[1], 'vault'); const done = {}; Object.keys(g).forEach(a => g[a].forEach(b => { const k = [a, b].sort().join(); if (!done[k]) { done[k] = 1; w.links.push({ a, b, h: 1 }); } })); w.bot = { x: 20, y: 36 };
    },
    starter: 'queue = [[start]]\nseen = [start]\nroute = None\n\nwhile queue:\n    path = queue.pop(0)\n    here = path[-1]\n    if here == vault:\n        route = path\n        break\n    for nxt in links(here):\n        # if nxt is new: remember it, and add path + [nxt] to the queue\n        pass\n\nprint(route)\n',
    hints: ['Replace pass with: if nxt not in seen: then two indented lines: seen.append(nxt) and queue.append(path + [nxt])', 'After the loop: report_path(route)', 'Every way in goes through one machine. The last hop of your route is the link to cut: cut(route[-2], route[-1])'],
    solution: 'queue = [[start]]\nseen = [start]\nroute = None\nwhile queue:\n    path = queue.pop(0)\n    here = path[-1]\n    if here == vault:\n        route = path\n        break\n    for nxt in links(here):\n        if nxt not in seen:\n            seen.append(nxt)\n            queue.append(path + [nxt])\nreport_path(route)\ncut(route[-2], route[-1])',
    goals: w => [['Report a working route to the vault', !!w.d.valid, w.d.path ? 'That route has a hop that does not exist, or it does not go from start to vault.' : ''], ['Make it the shortest one', !!w.d.short], ['Cut one link so the vault is out of reach', !!w.d.safe]],
    win: 'From the reception desk to the vault in a handful of hops. One firewall rule later, there is no way through.',
    real: { cmd: 'MATCH p=shortestPath((u:User {name:"MIRA@CORP.EXAMPLE"})-[*1..]->(g:Group {name:"DOMAIN ADMINS@CORP.EXAMPLE"})) RETURN p', p: '**BloodHound** runs this same search over a real Windows network and draws the attack paths. Red teams use it to get in. Blue teams use it to find the best link to cut.', flip: 'Give every machine a different local admin password (**Windows LAPS** does this). Do admin work from separate machines. Alert when a desktop starts connecting to other desktops, because that is rarely normal.', ref: 'MITRE ATT&CK TA0008 Lateral Movement, T1021; NIST SP 800-207' },
    quiz: [
      { q: 'What is a flat network?', a: ['One with no servers', 'One where everything can reach everything', 'One with slow links'], c: 1, why: 'With no inner walls, one infected laptop can reach every other machine.' },
      { q: 'Breadth-first search explores...', a: ['One route to its end, then the next', 'Everything one hop away, then two hops', 'At random'], c: 1, why: 'Because it grows outward evenly, the first route to reach the goal is the shortest.' }]
  });
})();
