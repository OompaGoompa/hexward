/* Chapter 6: Breach lab. Deeper authorised testing, each with the fix. B1 to B8. Everything is simulated. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');

  mission({
    id: 'B1', name: 'Broken tokens', ch: 5, lvl: 6, pay: 720, client: 'Harrow Lane Health',
    story: 'A patient app hands each person a signed pass that says who they are. The clinic has signed off a test of it. One line in how the pass is checked lets a patient rewrite their own.',
    learn: [
      { h: 'A pass you carry', p: 'A **JWT** is a login pass in three parts joined by dots: a header, the facts (the **claims**), and a signature. The server makes it once and trusts it afterwards, so it never has to look you up again.', art: [['server', 'SIGN'], ['>', 'HEADER.DATA.SIG'], ['user', 'CARRIES IT']] },
      { h: 'Readable, not secret', p: 'The first two parts are only **base64url**, not encryption. Anyone can read them. The signature is what stops changes: alter one letter of the data and the signature no longer fits.', code: 'print(b64url_decode("eyJyb2xlIjoicGF0aWVudCJ9"))' },
      { h: 'The "none" trap', p: 'The header names the algorithm. A careless server obeys it. Set it to `"none"`, drop the signature, and some servers accept the pass unchecked. Change `"role": "patient"` to `"admin"` and you are an admin. This is the classic JWT flaw.' },
      { h: 'How to check one properly', p: 'Decide the algorithm yourself; never trust the header. Recompute the signature over `header.data` with the shared key and compare. You already have real HMAC-SHA256 from the hashing contract.', pre: 'header = "HS256"\ndata = "role=doctor"\ngiven_signature = "00bad00"', code: 'want = hmac_sha256(key, header + "." + data)\nif want != given_signature:\n    print("refuse it")' },
      { h: 'Compare the whole thing', p: 'Check the signature matches **and** that the header asked for the algorithm you require. Only then read the claims inside.' }
    ],
    task: 'Two jobs.\n1. **Prove it.** The clinic\'s old check trusts the header. Build a forged pass: header `{"alg":"none"}`, the data with `"role"` set to `"admin"`, and an empty signature. `send(forged)`.\n2. **Fix it.** Write `check(token)`. Split on dots. Reject unless the header\'s `alg` is `"HS256"` and the signature equals `hmac_sha256(key, header + "." + data)`. Return the role on success, or `"rejected"`.',
    vars: [['key', 'the clinic\'s secret signing key'], ['my_token', 'your own signed pass, as a patient']],
    tools: {
      b64url_encode: { sig: 'b64url_encode(text)', doc: 'Encodes text to base64url.', fn: (w, t) => { S(t, 'b64url_encode'); return Eng.b64u(Eng.utf8(t)); } },
      b64url_decode: { sig: 'b64url_decode(text)', doc: 'Decodes base64url back to text, or None.', fn: (w, t) => { S(t, 'b64url_decode'); return Eng.unb64u(t); } },
      hmac_sha256: { sig: 'hmac_sha256(key, text)', doc: 'The real signature, as hex.', fn: (w, k, t) => { S(k, 'hmac_sha256'); S(t, 'hmac_sha256'); return Eng.hex(Eng.hmac(Eng.utf8(k), Eng.utf8(t))); } },
      send: { sig: 'send(token)', doc: 'Hands a pass to the clinic\'s OLD check and reports what it decided.', fn: (w, t) => { S(t, 'send', 'a token as text'); w.go('srv'); const p = String(t).split('.'); let role = null; try { const h = JSON.parse(Eng.unb64u(p[0])), d = JSON.parse(Eng.unb64u(p[1])); if (h.alg === 'none') role = d.role; else if (h.alg === 'HS256' && p[2] === Eng.hex(Eng.hmac(Eng.utf8(w.d.key), Eng.utf8(p[0] + '.' + p[1])))) role = d.role; } catch (e) { role = null; } w.say('srv', role === 'admin' ? 'WELCOME ADMIN' : role ? role.toUpperCase() : 'REJECTED', role === 'admin' ? 'coral' : 'steel'); if (role === 'admin') { w.d.forged = 1; w.badge('srv', 'bad'); } return role; } }
    },
    defs: [['check(token)', 'You write this: the clinic\'s new, safe check.']],
    setup: w => {
      const key = 'clinic-' + w.int(100000, 999999); w.d.key = key; const mk = (role, alg) => { const h = Eng.b64u(Eng.utf8(JSON.stringify({ alg, typ: 'JWT' }))), d = Eng.b64u(Eng.utf8(JSON.stringify({ role, sub: 'you' }))); return h + '.' + d + '.' + (alg === 'none' ? '' : Eng.hex(Eng.hmac(Eng.utf8(key), Eng.utf8(h + '.' + d)))); };
      w.vars = { key, my_token: mk('patient', 'HS256') };
      w.d.tests = [['patient', 'HS256', 'patient'], ['admin', 'HS256', 'admin'], ['nurse', 'HS256', 'nurse']].map(([r, a, want]) => ({ tok: mk(r, a), want })).concat([{ tok: mk('admin', 'none'), want: 'rejected', why: 'a "none" pass claiming admin' }, { tok: w.d.key && mk('patient', 'HS256').split('.').slice(0, 2).join('.') + '.0000', want: 'rejected', why: 'a real header but a wrong signature' }, { tok: 'not.a.token', want: 'rejected', why: 'rubbish' }]); w.d.right = 0;
      w.add({ id: 'user', x: 30, y: 66, sprite: 'user', label: 'YOU' }); w.add({ id: 'srv', x: 150, y: 66, sprite: 'server', label: 'CLINIC', info: { checks: 'the pass you send' } }); w.links.push({ a: 'user', b: 'srv', h: 1 }); w.bot = { x: 90, y: 30 };
    },
    after: function* (w, call) {
      if (!w.d.forged) { w.lose('Job 1 is not done: the old check never welcomed an admin. Forge a "none" pass and send() it first.'); return; }
      for (const t of w.d.tests) { const r = yield* call('check', [t.tok]); if (w.fail) return; const ok = r === t.want; if (ok) w.d.right++; else { w.lose(`Your check() returned ${JSON.stringify(r)} for ${t.why || 'a valid ' + t.want + ' pass'}; it should be ${JSON.stringify(t.want)}.`); return; } yield { tool: 'jwt' }; }
      w.zap('srv', 'mint'); w.say('srv', 'ALL SOUND', 'mint'); w.badge('srv', 'ok');
    },
    starter: '# Job 1: forge a pass the old check will trust.\nheader = b64url_encode(\'{"alg":"none"}\')\n# build the admin data and an empty signature, then send()\n\n# Job 2:\ndef check(token):\n    return "rejected"\n',
    hints: ['For the forgery: data = b64url_encode(\'{"role":"admin"}\'); forged = header + "." + data + "."', 'In check(), split into three: parts = token.split("."). If there are not 3 parts, reject.', 'Decode the header and read its alg: json needs quotes, so look for "HS256" in b64url_decode(parts[0]).', 'want = hmac_sha256(key, parts[0] + "." + parts[1]); accept only if parts[2] == want.'],
    solution: 'header = b64url_encode(\'{"alg":"none"}\')\ndata = b64url_encode(\'{"role":"admin"}\')\nsend(header + "." + data + ".")\n\ndef check(token):\n    parts = token.split(".")\n    if len(parts) != 3:\n        return "rejected"\n    head = b64url_decode(parts[0])\n    if head == None or "HS256" not in head:\n        return "rejected"\n    want = hmac_sha256(key, parts[0] + "." + parts[1])\n    if parts[2] != want:\n        return "rejected"\n    body = b64url_decode(parts[1])\n    return body.split(\'"\')[3]',
    goals: w => [['Prove the old check is broken', w.d.forged], ['Your check() passes all 6 tests', w.d.right === 6]],
    win: 'You walked in as admin in four lines, then shut the door behind you. The clinic\'s new check names its own algorithm and verifies every signature.',
    real: { cmd: 'jwt.decode(token, key, algorithms=["HS256"])', p: 'Every good library makes you pass the allowed algorithms, exactly so the token cannot choose for you. Use a vetted library; never hand-roll this in production.', flip: 'There is a cousin of this bug: a server that accepts both HS256 and RS256 can be tricked into checking an RSA token with the public key as an HMAC secret. Pin one algorithm.', ref: 'RFC 7519 (JWT), RFC 8725 (JWT best practices); OWASP Top 10 2025 A07 Authentication Failures' },
    quiz: [
      { q: 'Why can anyone read the claims inside a normal JWT?', a: ['The key is weak', 'The parts are only encoded, not encrypted', 'The server leaks them'], c: 1, why: 'base64url is reversible. Never put a secret in a token; the signature stops changes, not reading.' },
      { q: 'What makes the "none" attack possible?', a: ['A short key', 'The server trusting the algorithm named in the header', 'An old TLS version'], c: 1, why: 'The checker must decide the algorithm itself and ignore the attacker-supplied header.' }]
  });

  mission({
    id: 'B2', name: 'Server-side requests', ch: 5, lvl: 7, pay: 760, client: 'Postcard Print Co',
    story: 'A print shop lets customers paste a link to an image, and the server fetches it. You have permission to show that "fetch any link" quietly means "fetch anything the server can reach", including the cloud\'s own secret service.',
    learn: [
      { h: 'The server fetches for you', p: 'You give a URL; the **server** downloads it. The catch: the server sits inside the private network, so it can reach places you cannot. Tricking it into fetching an internal address is **SSRF**, server-side request forgery.', art: [['user', 'FETCH THIS'], ['>', 'URL'], ['server', 'PRINT SRV'], ['>', '', 'coral'], ['db', 'INSIDE', 'coral']] },
      { h: 'The address that matters', p: 'On most cloud servers, `169.254.169.254` answers only from inside the machine and hands out temporary keys. A server fooled into fetching it can leak the keys to its whole account.' },
      { h: 'Why blocklists fail', p: 'Banning the word "localhost" is not enough. `127.0.0.1`, `127.1`, a name that resolves to it, `[::1]`, a redirect, an octal address: all reach the same place. A list of bad things always misses one.' },
      { h: 'Allow by destination, not by spelling', p: 'The safe check resolves the name to its real address and asks: is this address public? Decide on the resolved address, because the name can lie.', code: 'ip = resolve(host)\nif is_public(ip):\n    fetch(url)' },
      { h: 'Pull a URL apart', p: 'Chop a URL into pieces by hand so you see what the server sees.', pre: 'url = "https://pictures.example:443/cat.png"', code: 'rest = url.split("://")[1]\nhost = rest.split("/")[0].split(":")[0]' }
    ],
    task: 'Two jobs.\n1. **Prove it.** One link in `probes` reaches the cloud key service. `submit()` the one that does.\n2. **Fix it.** Write `safe(url)`. Take the host, `resolve()` it to an address, and return True only if `is_public(address)` is True. The scheme must be `http` or `https`. Anything odd returns False.',
    vars: [['probes', 'links a tester might paste'], ['metadata_ip', 'the cloud key service address']],
    tools: {
      resolve: { sig: 'resolve(host)', doc: 'Turns a name or address into an address, or None.', fn: (w, h) => { S(h, 'resolve', 'a host name or address'); return w.d.dns[String(h).toLowerCase()] || (/^\d+\.\d+\.\d+\.\d+$/.test(h) ? h : null); } },
      is_public: { sig: 'is_public(ip)', doc: 'True if the address is a normal internet one.', fn: (w, ip) => { if (ip === null) return false; S(ip, 'is_public', 'an address'); const a = String(ip).split('.').map(Number); if (a.length !== 4 || a.some(x => !(x >= 0 && x <= 255))) return false; return !(a[0] === 127 || a[0] === 10 || a[0] === 0 || a[0] === 169 && a[1] === 254 || a[0] === 172 && a[1] >= 16 && a[1] <= 31 || a[0] === 192 && a[1] === 168); } },
      submit: { sig: 'submit(url)', doc: 'Sends one link to the shop\'s OLD code, which fetches it.', fn: (w, u) => { S(u, 'submit', 'a URL'); w.go('srv'); const host = w.d.hostOf(u), ip = w.d.dns[host] || host; w.say('srv', ip, 'yellow'); if (ip === w.vars.metadata_ip) { w.d.found = 1; w.badge('meta', 'bad'); w.zap('meta', 'coral'); w.say('meta', 'KEYS OUT', 'coral'); } return null; } }
    },
    defs: [['safe(url)', 'You write this: the shop\'s new check. Return True to allow the fetch.']],
    setup: w => {
      const meta = '169.254.169.254'; w.d.dns = { 'pics.example': '203.0.113.' + w.int(2, 200), 'cdn.example': '198.51.100.' + w.int(2, 200), 'inside.example': '10.0.0.' + w.int(2, 200), 'metadata.example': meta, 'localhost': '127.0.0.1' };
      w.d.hostOf = u => { try { return String(u).split('://')[1].split('/')[0].split(':')[0].toLowerCase(); } catch (e) { return ''; } };
      const P = [['https://pics.example/cat.png', 1], ['http://cdn.example/logo.jpg', 1], ['http://169.254.169.254/latest/meta-data/', 0, meta], ['http://metadata.example/token', 0, meta], ['http://localhost/admin', 0, '127.0.0.1'], ['http://10.0.0.5/backup', 0], ['file:///etc/passwd', 0], ['http://inside.example/', 0]];
      w.d.tests = w.shuffle(P).map(([url, ok, ip]) => ({ url, ok: !!ok, ip })); w.vars = { probes: w.d.tests.map(t => t.url), metadata_ip: meta }; w.d.right = 0;
      w.add({ id: 'user', x: 26, y: 40, sprite: 'user', label: 'TESTER' }); w.add({ id: 'srv', x: 100, y: 40, sprite: 'server', label: 'PRINT SRV', info: { fetches: 'any link you submit' } }); w.add({ id: 'meta', x: 170, y: 24, sprite: 'vault', label: 'KEYS', info: { address: meta, answers: 'only from inside' } }); w.add({ id: 'web', x: 170, y: 64, sprite: 'globe', label: 'WEB' }); w.links.push({ a: 'user', b: 'srv', h: 1 }, { a: 'srv', b: 'meta' }, { a: 'srv', b: 'web' });
    },
    after: function* (w, call) {
      if (!w.d.found) { w.lose('Job 1 is not done: submit the link that reaches the key service first.'); return; }
      for (const t of w.d.tests) { const r = yield* call('safe', [t.url]); if (w.fail) return; if (r === t.ok) w.d.right++; else { w.lose(`safe("${t.url}") returned ${JSON.stringify(r)}; it should be ${t.ok ? 'True' : 'False'}.`); return; } yield { tool: 'ssrf' }; }
      w.zap('srv', 'mint'); w.say('srv', 'SAFE', 'mint'); w.badge('srv', 'ok');
    },
    starter: '# Job 1: find the link that reaches metadata_ip.\nfor url in probes:\n    print(url)\n\n# Job 2:\ndef safe(url):\n    return True\n',
    hints: ['Split off the scheme: if "://" not in url: return False, then scheme = url.split("://")[0].', 'Only http and https are allowed: if scheme not in ["http", "https"]: return False', 'host = url.split("://")[1].split("/")[0].split(":")[0]; then ip = resolve(host)', 'Decide on the resolved address: return is_public(ip). Remember resolve can give None.'],
    solution: 'for url in probes:\n    host = url.split("://")[1].split("/")[0].split(":")[0]\n    if resolve(host) == metadata_ip:\n        submit(url)\n\ndef safe(url):\n    if "://" not in url:\n        return False\n    scheme = url.split("://")[0]\n    if scheme not in ["http", "https"]:\n        return False\n    host = url.split("://")[1].split("/")[0].split(":")[0]\n    ip = resolve(host)\n    if ip == None:\n        return False\n    return is_public(ip)',
    goals: w => [['Reach the key service', w.d.found], ['Your safe() passes all 8 links', w.d.right === 8]],
    win: 'A "paste an image link" box was one request away from handing out the whole cloud account. The new check judges the real address, not the spelling.',
    real: { cmd: 'curl http://169.254.169.254/latest/meta-data/   # from inside only', p: 'Cloud providers now offer a hardened version of this service that demands a token first. Turn it on. In code, resolve the name and check the address, then fetch; do not let redirects skip the check.', flip: 'Keep the key service reachable only by processes that truly need it, give the server the smallest role you can, and watch for the server making requests it never used to.', ref: 'OWASP Top 10 2025 A01 (SSRF now lives here); MITRE ATT&CK T1552.005 Cloud Instance Metadata API' },
    quiz: [
      { q: 'Why is banning "localhost" not enough?', a: ['It is too slow', 'Many other spellings reach the same place', 'Localhost is safe'], c: 1, why: '127.1, a redirect, a name that resolves inward: a blocklist always misses one.' },
      { q: 'What should the decision be based on?', a: ['The text of the URL', 'The resolved destination address', 'The file extension'], c: 1, why: 'Names can lie. Resolve first, then judge the address you actually reach.' }]
  });

  mission({
    id: 'B3', name: 'Command the line', ch: 5, lvl: 7, pay: 780, client: 'Rowan Devices',
    story: 'A gadget maker has a web page that pings an address you type, to help customers test their setup. With permission, you show that "ping what I type" can be turned into "run what I type", and then you fix it the right way.',
    learn: [
      { h: 'Handing text to a shell', p: 'The page builds a command like `ping -c1 ADDRESS` and asks the system shell to run it. The shell treats some characters as **instructions**, not data. That is the whole danger.', art: [['user', 'TYPES'], ['>', 'ADDRESS'], ['server', 'ping -c1 ...'], ['>', '', 'coral'], ['bug', 'SHELL', 'coral']] },
      { h: 'The characters that bite', p: '`;` ends one command and starts another. `|` feeds one into the next. `&&`, backticks and `$(...)` all run more commands. Type `8.8.8.8; cat secrets` and the shell happily does both.' },
      { h: 'Why escaping is a trap', p: 'You could try to strip bad characters, but the list is long, it changes between shells, and one gap is a breach. Removing things is a losing game.' },
      { h: 'Do not use a shell at all', p: 'The real fix is to never build a text command. Pass the program and its arguments as a **list**. The address becomes a single argument that can never turn into a new command, whatever it contains.', code: 'run(["ping", "-c1", address])   # safe\nrun("ping -c1 " + address)      # a shell, unsafe' },
      { h: 'And still check the input', p: 'Defence in depth: also confirm the address really is four numbers. Belt and braces.' }
    ],
    task: 'Two jobs.\n1. **Prove it.** The old page runs `run_shell("ping -c1 " + what_you_send)`. `send()` an input that also runs the command `whoami`.\n2. **Fix it.** Write `safe_ping(address)`. Only run if the address is four parts, each all digits and 0 to 255. Then call `run_args(["ping", "-c1", address])`. Return True if you ran it, else False.',
    vars: [['payloads', 'some inputs a tester might try']],
    tools: {
      send: { sig: 'send(text)', doc: 'Sends your input to the OLD page and shows what the shell ran.', fn: (w, t) => { S(t, 'send', 'the text to send'); w.go('srv'); const extra = w.d.extra(t); w.say('srv', extra.length ? 'RAN: ' + extra.join(',') : 'just ping', extra.includes('whoami') ? 'coral' : 'steel'); if (extra.includes('whoami')) { w.d.proved = 1; w.badge('srv', 'bad'); w.zap('srv', 'coral'); } return null; } },
      run_args: { sig: 'run_args(parts)', doc: 'Runs a program safely from a list: no shell.', fn: (w, parts) => { if (!Array.isArray(parts)) throw new Py.PyErr('TypeError', 'run_args() needs a list, like ["ping", "-c1", address]'); w.d.ran = 1; w.go('srv'); w.say('srv', 'PING ' + (parts[2] || ''), 'mint'); return null; } }
    },
    defs: [['safe_ping(address)', 'You write this: the new, safe version.']],
    setup: w => {
      /* a crude shell splitter: what extra commands would run */
      w.d.extra = t => { const s = String(t), out = []; s.split(/;|\|\||&&|\|/).slice(1).forEach(p => { const c = p.trim().split(/\s+/)[0]; if (c) out.push(c); }); const m = s.match(/`([^`]+)`|\$\(([^)]+)\)/g) || []; m.forEach(x => out.push(x.replace(/[`$()]/g, '').trim().split(/\s+/)[0])); return out; };
      const good = () => [w.int(1, 223), w.int(0, 255), w.int(0, 255), w.int(1, 254)].join('.');
      w.d.tests = w.shuffle([[good(), 1], [good(), 1], ['8.8.8.8', 1], ['10.0.0.1', 1], ['8.8.8.8; whoami', 0], ['1.2.3.4 && whoami', 0], ['$(whoami)', 0], ['1.2.3.4.5', 0], ['999.1.1.1', 0], ['ten.0.0.1', 0], ['', 0]]).map(([a, ok]) => ({ a, ok: !!ok })); w.d.right = 0;
      w.vars = { payloads: ['8.8.8.8', '8.8.8.8; whoami', '1.2.3.4 | whoami', '$(whoami)'] };
      w.add({ id: 'user', x: 30, y: 62, sprite: 'user', label: 'TESTER' }); w.add({ id: 'srv', x: 150, y: 62, sprite: 'server', label: 'DEVICE WEB', info: { builds: 'ping -c1 + your text' } }); w.links.push({ a: 'user', b: 'srv', h: 1 }); w.bot = { x: 90, y: 28 };
    },
    after: function* (w, call) {
      if (!w.d.proved) { w.lose('Job 1 is not done: send an input that makes the shell run whoami.'); return; }
      for (const t of w.d.tests) { w.d.ran = 0; const r = yield* call('safe_ping', [t.a]); if (w.fail) return; const ranOk = (r === true) === t.ok && (w.d.ran === 1) === t.ok; if (ranOk) w.d.right++; else { w.lose(`safe_ping(${JSON.stringify(t.a)}) should ${t.ok ? 'run the ping and return True' : 'return False and run nothing'}; you returned ${JSON.stringify(r)}${w.d.ran && !t.ok ? ' and ran it anyway' : ''}.`); return; } yield { tool: 'cmd' }; }
      w.zap('srv', 'mint'); w.say('srv', 'NO SHELL', 'mint'); w.badge('srv', 'ok');
    },
    starter: '# Job 1: make the shell run a second command.\nsend("8.8.8.8")\n\n# Job 2:\ndef safe_ping(address):\n    return False\n',
    hints: ['For job 1, join two commands with a semicolon: send("8.8.8.8; whoami").', 'In safe_ping, split the address: parts = address.split("."). There must be exactly 4.', 'Each part must be digits and in range: if not p.isdigit() or int(p) > 255: return False', 'Only then run_args(["ping", "-c1", address]) and return True.'],
    solution: 'send("8.8.8.8; whoami")\n\ndef safe_ping(address):\n    parts = address.split(".")\n    if len(parts) != 4:\n        return False\n    for p in parts:\n        if not p.isdigit() or int(p) > 255:\n            return False\n    run_args(["ping", "-c1", address])\n    return True',
    goals: w => [['Prove the old page runs extra commands', w.d.proved], ['Your safe_ping() passes all 11 inputs', w.d.right === 11]],
    win: 'A help page became a way to run commands on the server; now it checks the address and never touches a shell. One leak became none.',
    real: { cmd: 'subprocess.run(["ping", "-c1", address])   # never shell=True', p: 'Passing a list means no shell parses the string, so no character is special. `shell=True` with user text is the bug; a list argument is the fix.', flip: 'Validate the input as well, run the web server as a low-privilege user, and alert if the web process ever launches a shell. Layers mean one slip is not the end.', ref: 'OWASP Top 10 2025 A05 Injection; MITRE ATT&CK T1059 Command and Scripting Interpreter' },
    quiz: [
      { q: 'Why is a list of arguments safe where a joined string is not?', a: ['It is shorter', 'No shell parses it, so no character starts a new command', 'Lists are encrypted'], c: 1, why: 'The address is one argument, whatever it contains.' },
      { q: 'Why not just strip out `;` and `|`?', a: ['It works fine', 'The list of dangerous characters is long and easy to miss', 'They are hard to type'], c: 1, why: 'Backticks, $(), newlines and more all run commands. Removing is a losing game.' }]
  });

  mission({
    id: 'B4', name: 'Path games', ch: 5, lvl: 6, pay: 740, client: 'Willowbrook School',
    story: 'A school portal lets parents download their child\'s report by file name. With the head\'s permission, you check whether a parent can walk out of the reports folder and read the staff payroll.',
    learn: [
      { h: 'Names that climb', p: 'Files live in folders. `..` means "up one". A name like `../../payroll.csv` starts in the reports folder and climbs out. Feeding that to a file opener is **path traversal**.', art: [['user', 'reports/a.pdf'], ['>', ''], ['file', 'FINE'], ['bug', '../../PAY', 'coral'], ['>', '', 'coral'], ['db', 'PAYROLL', 'coral']] },
      { h: 'It hides in many forms', p: 'Plain `..`, a doubled-up `....//`, an encoded `%2e%2e`, or a name that begins with `/` and ignores your folder entirely. A blocklist of these always has a gap.' },
      { h: 'Resolve, then check', p: 'The safe way: join the name to your base folder, work out the **real** path with the `..` steps applied, and confirm it still sits inside the base. Decide on where the path actually lands, not on how it is spelled.', code: 'full = normalize(base + "/" + name)\nif full.startswith(base + "/"):\n    serve(full)' },
      { h: 'Say what is allowed', p: 'Tighter still: allow only a plain file name with no slashes and no `..` at all. If the shape is wrong, stop before you touch the disk.' },
      { h: 'normalize', p: 'The game gives you `normalize(path)`, which applies every `.` and `..` and returns the real location, just like the operating system would.' }
    ],
    task: 'Two jobs.\n1. **Prove it.** One name in `attempts` escapes the reports folder and lands on the payroll file, `base + "/payroll.csv"` is not it. `grab()` the name that reaches `secret_path`.\n2. **Fix it.** Write `serve(name)`. Reject any name with `..`, a `/` at the start, or a backslash. Then `normalize(base + "/" + name)` and return the path only if it still starts with `base + "/"`. Otherwise return `"denied"`.',
    vars: [['attempts', 'file names a tester might ask for'], ['base', 'the reports folder'], ['secret_path', 'where the payroll really sits']],
    tools: {
      normalize: { sig: 'normalize(path)', doc: 'Applies . and .. and returns the real path.', fn: (w, p) => { S(p, 'normalize', 'a path'); const neg = p[0] === '/', parts = []; p.split('/').forEach(seg => { if (seg === '' || seg === '.') return; if (seg === '..') parts.pop(); else parts.push(seg); }); return (neg ? '/' : '') + parts.join('/'); } },
      grab: { sig: 'grab(name)', doc: 'Asks the OLD portal for a file by name.', fn: (w, n) => { S(n, 'grab', 'a file name'); w.go('srv'); const full = w.d.norm(w.vars.base + '/' + n); w.say('srv', full.split('/').pop(), full === w.vars.secret_path ? 'coral' : 'steel'); if (full === w.vars.secret_path) { w.d.got = 1; w.badge('pay', 'bad'); w.zap('pay', 'coral'); } return null; } }
    },
    defs: [['serve(name)', 'You write this: the portal\'s new, safe lookup.']],
    setup: w => {
      const base = '/srv/reports', secret = '/srv/payroll.csv'; w.d.norm = (p) => { const neg = p[0] === '/', parts = []; p.split('/').forEach(seg => { if (seg === '' || seg === '.') return; if (seg === '..') parts.pop(); else parts.push(seg); }); return (neg ? '/' : '') + parts.join('/'); };
      const T = [['termly.pdf', 1], ['y7-maths.pdf', 1], ['../payroll.csv', 0], ['../../srv/payroll.csv', 0, 1], ['/srv/payroll.csv', 0], ['..\\\\payroll.csv', 0], ['reports/../../payroll.csv', 0], ['summer term.pdf', 1]];
      w.d.tests = w.shuffle(T).map(([name, ok, hit]) => ({ name, ok: !!ok, hit })); w.d.escaper = w.d.tests.find(t => t.hit) ? '../../srv/payroll.csv' : '../payroll.csv'; w.vars = { attempts: w.d.tests.map(t => t.name), base, secret_path: secret }; w.d.right = 0;
      w.add({ id: 'user', x: 26, y: 40, sprite: 'user', label: 'PARENT' }); w.add({ id: 'srv', x: 100, y: 40, sprite: 'server', label: 'PORTAL', info: { base: base } }); w.add({ id: 'rep', x: 170, y: 22, sprite: 'file', label: 'REPORTS' }); w.add({ id: 'pay', x: 170, y: 62, sprite: 'db', label: 'PAYROLL', info: { path: secret } }); w.links.push({ a: 'user', b: 'srv', h: 1 }, { a: 'srv', b: 'rep' }, { a: 'srv', b: 'pay' });
    },
    after: function* (w, call) {
      if (!w.d.got) { w.lose('Job 1 is not done: grab a name that reaches the payroll file first.'); return; }
      for (const t of w.d.tests) { const r = yield* call('serve', [t.name]); if (w.fail) return; const want = t.ok ? w.d.norm(w.vars.base + '/' + t.name) : 'denied'; if (r === want) w.d.right++; else { w.lose(`serve(${JSON.stringify(t.name)}) returned ${JSON.stringify(r)}; it should be ${JSON.stringify(want)}.`); return; } yield { tool: 'path' }; }
      w.zap('srv', 'mint'); w.say('srv', 'LOCKED IN', 'mint'); w.badge('srv', 'ok');
    },
    starter: '# Job 1: find the name that reaches secret_path.\nfor name in attempts:\n    print(name, normalize(base + "/" + name))\n\n# Job 2:\ndef serve(name):\n    return "denied"\n',
    hints: ['Reject bad shapes first: if ".." in name or name.startswith("/") or "\\\\" in name: return "denied"', 'Then full = normalize(base + "/" + name)', 'Confirm it stayed inside: if full.startswith(base + "/"): return full', 'Anything else: return "denied".'],
    solution: 'for name in attempts:\n    if normalize(base + "/" + name) == secret_path:\n        grab(name)\n\ndef serve(name):\n    if ".." in name or name.startswith("/") or "\\\\" in name:\n        return "denied"\n    full = normalize(base + "/" + name)\n    if full.startswith(base + "/"):\n        return full\n    return "denied"',
    goals: w => [['Reach the payroll file', w.d.got], ['Your serve() passes all 8 names', w.d.right === 8]],
    win: 'A download box was a staircase to the payroll. Now it refuses anything that climbs, and checks where every name truly lands.',
    real: { cmd: 'os.path.realpath(os.path.join(base, name)).startswith(base + os.sep)', p: 'Real code resolves the path and then checks it is still under the base folder. Better yet, look the file up by an id in a database and never take a path from the user at all.', flip: 'Run the service as a user that simply cannot read payroll, keep sensitive files in another folder entirely, and the same slip leaks nothing.', ref: 'OWASP Top 10 2025 A01 Broken Access Control; MITRE ATT&CK T1083 File and Directory Discovery' },
    quiz: [
      { q: 'What does `..` do in a path?', a: ['Repeats the folder', 'Moves up one folder', 'Hides the file'], c: 1, why: 'Chained together, it climbs out of the folder you meant to stay in.' },
      { q: 'What should the check be based on?', a: ['The spelling of the name', 'The resolved path, confirmed to be inside the base', 'The file size'], c: 1, why: 'Resolve the `..` steps first, then prove it still sits under the base folder.' }]
  });

  mission({
    id: 'B5', name: 'Rate and reset', ch: 5, lvl: 6, pay: 760, client: 'Peppermint Rewards',
    story: 'A loyalty app sends a six-digit code to confirm a phone number. With the owner\'s go-ahead, you show that a code that never expires and can be tried forever is no protection at all.',
    learn: [
      { h: 'Six digits is not many', p: 'A six-digit code has a million values. That sounds like plenty, until a program can try thousands a minute. The code is only safe if guessing is **slow** and the window is **short**.' },
      { h: 'Three things a one-time code needs', p: '**A limit:** only a few wrong guesses before the code is thrown away. **An expiry:** it dies after a few minutes. **Single use:** once it works, it is spent. Miss any one and the maths tips the attacker\'s way.' },
      { h: 'Count, with a cap', p: 'Keep tries per phone number. On too many, burn the code and make them ask for a new one.', code: 'tries[phone] = tries.get(phone, 0) + 1\nif tries[phone] > max_tries:\n    expire(phone)' },
      { h: 'Check the clock', p: 'Each code has a time it was sent. If `now - sent` is past the limit, it is too late, whatever the digits are.' },
      { h: 'Order matters', p: 'Check expiry and the attempt limit **before** you compare the digits. A correct guess on a dead or locked code must still fail.' }
    ],
    task: 'Write `verify(attempt)`, called for each guess in order. Each has `"phone"`, `"code"`, `"sent"` and `"now"`.\n1. If the code has already been used or thrown away for that phone: return `"denied"`.\n2. If `now - sent` is more than `ttl`: return `"expired"`.\n3. Count the try. If it is the `max_tries`-th wrong one, mark that phone\'s code dead and return `"locked"`.\n4. If the digits match `real[phone]`: mark it used and return `"ok"`.\n5. Otherwise return `"denied"`.',
    vars: [['real', 'the true code for each phone'], ['ttl', 'how many seconds a code lives'], ['max_tries', 'wrong guesses allowed']],
    tools: {},
    defs: [['verify(attempt)', 'You write this. It is called once per guess, in order.']],
    setup: w => {
      const phones = Array.from({ length: 4 }, (_, i) => '0700' + w.int(100000, 999999)), real = {}; phones.forEach(p => { real[p] = String(w.int(100000, 999999)); }); const ttl = w.pick([120, 180, 300]), maxt = w.pick([3, 5]); w.vars = { real, ttl, max_tries: maxt }; w.d.right = 0;
      const win = phones[0], exp = phones[1], brute = phones[2], used = phones[3], T = [];
      T.push({ phone: win, code: real[win], sent: 0, now: 20, want: 'ok' });
      T.push({ phone: win, code: real[win], sent: 0, now: 25, want: 'denied', why: 'the code was already used' });
      T.push({ phone: exp, code: real[exp], sent: 0, now: ttl + 10, want: 'expired', why: 'it is past the time limit' });
      for (let i = 1; i < maxt; i++) T.push({ phone: brute, code: String(w.int(100000, 999999)), sent: 0, now: 10 + i, want: 'denied', why: 'a wrong guess under the limit' });
      T.push({ phone: brute, code: '000000', sent: 0, now: 10 + maxt, want: 'locked', why: 'the last wrong guess allowed' });
      T.push({ phone: brute, code: real[brute], sent: 0, now: 10 + maxt + 1, want: 'denied', why: 'the right code, but the account is locked now' });
      T.push({ phone: used, code: 'xxxxxx', sent: 0, now: 5, want: 'denied', why: 'a wrong guess' });
      T.push({ phone: used, code: real[used], sent: 0, now: 8, want: 'ok' });
      w.d.tests = T;
      w.grid(phones.map(p => ({ id: p, sprite: 'phone', label: p.slice(-4), info: { phone: p } })), 4, { hub: 1 }); w.hub({ sprite: 'server', info: { device: 'Code checker' } });
    },
    after: function* (w, call) { for (const t of w.d.tests) { if (w.get(t.phone)) w.go(t.phone); const r = yield* call('verify', [{ phone: t.phone, code: t.code, sent: t.sent, now: t.now }]); if (w.fail) return; if (w.get(t.phone)) w.say(t.phone, String(r).toUpperCase(), r === 'ok' ? 'mint' : r === 'locked' || r === 'expired' ? 'yellow' : 'steel'); if (r === t.want) w.d.right++; else { w.lose(`On ${t.why || 'the correct code'}, verify() returned ${JSON.stringify(r)}; it should be ${JSON.stringify(t.want)}.`); return; } yield { tool: 'otp' }; } },
    starter: 'tries = {}\ndead = {}\n\ndef verify(attempt):\n    phone = attempt["phone"]\n    # check dead, then time, then count, then the digits\n    return "denied"\n',
    hints: ['First: if dead.get(phone): return "denied"', 'Then time: if attempt["now"] - attempt["sent"] > ttl: return "expired"', 'If the digits are right here, mark dead[phone] = True and return "ok".', 'Otherwise count the wrong try; if tries[phone] reaches max_tries, set dead[phone] = True and return "locked"; else "denied".'],
    solution: 'tries = {}\ndead = {}\n\ndef verify(attempt):\n    phone = attempt["phone"]\n    if dead.get(phone):\n        return "denied"\n    if attempt["now"] - attempt["sent"] > ttl:\n        return "expired"\n    if attempt["code"] == real[phone]:\n        dead[phone] = True\n        return "ok"\n    tries[phone] = tries.get(phone, 0) + 1\n    if tries[phone] >= max_tries:\n        dead[phone] = True\n        return "locked"\n    return "denied"',
    goals: w => [['Your verify() passes every case', w.d.right === w.d.tests.length, `${w.d.right} of ${w.d.tests.length} so far.`]],
    win: 'A code you could guess a million times, forever, now dies in minutes and after a handful of wrong tries. The maths is back on your client\'s side.',
    real: { cmd: 'HTTP 429 Too Many Requests, with a short-lived, single-use code', p: 'Real systems add a short lock, slow each try down, and often a second factor. A six-digit code with no limit is a common real-world finding.', flip: 'Watch for one phone or address trying many codes, and for many addresses trying one: both are attacks, and they need different answers, as you saw on the wire.', ref: 'OWASP Top 10 2025 A07 Authentication Failures; NIST SP 800-63B, verifier rate limiting' },
    quiz: [
      { q: 'A six-digit code is safe mainly because of what?', a: ['It is impossible to guess', 'Few tries are allowed and it expires fast', 'It is encrypted'], c: 1, why: 'A million values falls quickly to a program unless tries are capped and the window is short.' },
      { q: 'Why check expiry and the try-count before the digits?', a: ['It is faster', 'A correct guess on a dead or locked code must still fail', 'The digits are secret'], c: 1, why: 'Order is the whole defence: the right digits must not rescue a spent code.' }]
  });

  mission({
    id: 'B6', name: 'Deserialise with care', ch: 5, lvl: 7, pay: 820, client: 'Thornbury Logistics', fixed: true,
    story: 'A logistics firm stores each user\'s saved filters in a cookie, as a blob the server unpacks on every visit. They have asked you to judge how that blob is built, because the way it is unpacked decides whether a cookie can run code.',
    learn: [
      { h: 'Turning data into a string and back', p: 'To keep a structure in a cookie or file, you **serialise** it to text, then **deserialise** it back later. The danger is entirely in how you turn the text back.' },
      { h: 'Formats that only carry data', p: '**JSON** describes numbers, text, lists and dicts: data, and nothing else. Reading it can create those values and no more. It is the safe default.' },
      { h: 'Formats that can build objects', p: 'Some formats (Python\'s `pickle`, Java serialization, unsafe YAML) can rebuild live objects, which means they can be tricked into **running code** while they load. A hostile cookie becomes a hostile program. This is **insecure deserialization**.', art: [['user', 'COOKIE'], ['>', '', 'coral'], ['server', 'pickle.loads'], ['>', '', 'coral'], ['bug', 'RUNS CODE', 'coral']] },
      { h: 'Judge the loader', p: 'You cannot sanitise your way out of a dangerous loader. The fix is to choose a data-only format, and to sign the blob so it cannot be swapped.' },
      { h: 'A rule you can code', p: 'In this contract you score each design: the format, whether it is signed, and whether the signature is checked before loading. Only all three right is safe.' }
    ],
    task: 'Write `verdict(design)`. Each design has `"format"` (`"json"`, `"pickle"` or `"yaml_unsafe"`), `"signed"` (True/False) and `"verify_before_load"` (True/False).\n1. If the format is `"pickle"` or `"yaml_unsafe"`: return `"unsafe"` (these can run code, whatever else is set).\n2. Otherwise, if it is not signed, or the signature is not checked before loading: return `"risky"`.\n3. Otherwise: return `"safe"`.',
    vars: [['designs', 'the proposed cookie formats to judge']],
    tools: {},
    defs: [['verdict(design)', 'You write this. Return "unsafe", "risky" or "safe".']],
    setup: w => {
      const score = d => (d.format === 'pickle' || d.format === 'yaml_unsafe') ? 'unsafe' : (!d.signed || !d.verify_before_load) ? 'risky' : 'safe';
      const D = [{ format: 'json', signed: true, verify_before_load: true }, { format: 'json', signed: false, verify_before_load: false }, { format: 'json', signed: true, verify_before_load: false }, { format: 'pickle', signed: true, verify_before_load: true }, { format: 'pickle', signed: false, verify_before_load: false }, { format: 'yaml_unsafe', signed: true, verify_before_load: true }, { format: 'json', signed: true, verify_before_load: true }, { format: 'yaml_unsafe', signed: false, verify_before_load: false }];
      w.d.list = w.shuffle(D).map((d, i) => Object.assign({ id: i, want: score(d) }, d)); w.d.right = 0;
      w.grid(w.d.list.map(d => ({ id: d.id, sprite: d.format === 'json' ? 'file' : 'bug', label: d.format === 'yaml_unsafe' ? 'yaml' : d.format, info: { format: d.format, signed: d.signed, verify_before_load: d.verify_before_load } })), 4);
    },
    after: function* (w, call) { for (const d of w.d.list) { w.go(d.id); const r = yield* call('verdict', [{ format: d.format, signed: d.signed, verify_before_load: d.verify_before_load }]); if (w.fail) return; const ok = r === d.want; w.badge(d.id, ok ? (d.want === 'safe' ? 'ok' : d.want === 'unsafe' ? 'bad' : 'warn') : 'no'); w.say(d.id, String(r).toUpperCase(), ok ? 'mint' : 'coral'); if (ok) w.d.right++; else { w.lose(`A ${d.format} design (signed=${d.signed ? 'True' : 'False'}, verify_before_load=${d.verify_before_load ? 'True' : 'False'}) is "${d.want}", not ${JSON.stringify(r)}.`); return; } yield { tool: 'ser' }; } },
    starter: 'def verdict(design):\n    fmt = design["format"]\n    # dangerous formats first\n    return "safe"\n',
    hints: ['Dangerous formats first: if fmt in ["pickle", "yaml_unsafe"]: return "unsafe"', 'Then: if not design["signed"] or not design["verify_before_load"]: return "risky"', 'Everything else: return "safe".'],
    solution: 'def verdict(design):\n    fmt = design["format"]\n    if fmt in ["pickle", "yaml_unsafe"]:\n        return "unsafe"\n    if not design["signed"] or not design["verify_before_load"]:\n        return "risky"\n    return "safe"',
    goals: w => [['Judge all 8 designs correctly', w.d.right === w.d.list.length, `${w.d.right} of ${w.d.list.length} so far.`]],
    win: 'Three of the proposed cookies could have run code the moment a user arrived. The firm ships the signed, JSON-only design you cleared.',
    real: { cmd: 'data = json.loads(cookie)   # not pickle.loads(cookie)', p: 'Keep user-supplied blobs in a data-only format, and sign them with an HMAC you verify before you read a byte. Never unpickle data that came from outside.', flip: 'If a framework must use a rich format, keep the blob server-side and give the user only an id, so there is nothing hostile to hand back.', ref: 'OWASP Top 10 2025 A08 Software or Data Integrity Failures; MITRE ATT&CK T1059' },
    quiz: [
      { q: 'Why is JSON a safer default than pickle for a cookie?', a: ['It is smaller', 'It describes only data, so loading it cannot run code', 'It is encrypted'], c: 1, why: 'Loading JSON can build numbers, text, lists and dicts, and nothing executable.' },
      { q: 'A pickle blob is signed and the signature is checked. Safe to load from a user?', a: ['Yes, the signature protects it', 'Still unsafe: prefer a data-only format', 'Only on Linux'], c: 1, why: 'Signing stops swapping, but one key slip or bug means code runs. Data-only formats remove the danger entirely.' }]
  });

  mission({
    id: 'B7', name: 'Second-order', ch: 5, lvl: 8, pay: 900, client: 'Juniper Health App',
    story: 'You cleared this health app\'s login long ago. Now a stored value comes back to bite it: a name saved safely is later dropped, unescaped, into a database query and a web page. The poison is planted in one place and goes off in another.',
    learn: [
      { h: 'Stored now, dangerous later', p: 'First-order flaws fire on the input that carries them. A **second-order** flaw stores the input cleanly, then a different part of the app uses it unsafely later. The two halves look fine on their own.' },
      { h: 'Two sinks, two fixes', p: 'The same stored name can do two different harms. Dropped into an SQL query, it is **SQL injection** (contract Q). Dropped into a web page, it is **stored XSS** (contract R). Each sink needs its own, matching defence.', art: [['db', 'SAVED NAME'], ['>', '', 'coral'], ['file', 'SQL'], ['>', '', 'coral'], ['globe', 'PAGE']] },
      { h: 'For the query: never glue', p: 'Use a parameterised query. The name travels as a value, never as part of the command, whatever characters it holds.', code: 'rows = run_query("SELECT * FROM notes WHERE author = ?", [name])' },
      { h: 'For the page: escape on output', p: 'Escape the five HTML characters the moment you place text into a page. Escape where it is used, because the same value may be safe in one place and dangerous in another.', code: 'page = "Hi " + escape(name)' },
      { h: 'The lesson', p: 'Trusting data because *you* stored it is the trap. Treat every value as untrusted at the point you use it, every time.' }
    ],
    task: 'Each record in `records` has a stored `"name"`.\n1. Write `lookup(name)`: return `run_query("SELECT * FROM notes WHERE author = ?", [name])`. The game attacks it and checks honest names still work.\n2. Write `render(name)`: return `"<li>" + escape(name) + "</li>"`, with `escape` replacing `&`, `<`, `>`, `"`, `\'` as in contract R.\nThe game then runs both against every stored name, honest and hostile.',
    vars: [['records', 'saved profiles, each with a "name" that was stored earlier']],
    tools: {
      run_query: { sig: 'run_query(sql, params)', doc: 'Runs a parameterised query. Put ? where a value goes.', fn: (w, sql, params) => { S(sql, 'run_query', 'an SQL string'); if (!Array.isArray(params)) throw new Py.PyErr('TypeError', 'run_query() needs a list of values as its second argument, like [name]'); if (/=\s*['"]/.test(sql) || !sql.includes('?')) { w.d.glued = 1; throw new Py.PyErr('ValueError', 'that query glues the value in; use ? and pass the value in the list'); } return [{ author: params[0] }]; },
      }
    },
    defs: [['lookup(name)', 'You write this: a safe database read.'], ['render(name)', 'You write this: a safe line of HTML.']],
    setup: w => {
      const base = ['mira', 'devi', "o'brien", 'sam'], evil = ["rob'; DROP TABLE notes; --", '<script>steal()</' + 'script>', 'Ann & Co', '" onmouseover="x']; w.d.list = w.shuffle(base.concat(evil)).map((name, i) => ({ id: i, name })); w.d.html = {}; w.vars = { records: w.d.list.map(r => ({ name: r.name })) };
      w.grid(w.d.list.map(r => ({ id: r.id, sprite: /[<>"';]/.test(r.name) ? 'bug' : 'user', label: r.name.slice(0, 6), info: { stored_name: r.name } })), 4, { hub: 1 }); w.hub({ sprite: 'db', info: { device: 'Notes database' } });
    },
    after: function* (w, call) {
      for (const r of w.d.list) {
        let rows, html; try { rows = yield* call('lookup', [r.name]); if (w.fail) return; } catch (e) { w.lose(`lookup(${JSON.stringify(r.name)}) failed: ${e.message}. Use a ? placeholder and pass [name].`); return; }
        html = yield* call('render', [r.name]); if (w.fail) return;
        const want = '<li>' + String(r.name).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</li>'; const idx = w.d.list.indexOf(r); w.go(idx);
        if (html !== want) { w.d.rawName = r.name; w.badge(idx, 'bad'); w.say(idx, 'RAW HTML', 'coral'); w.lose(`render(${JSON.stringify(r.name)}) gave ${JSON.stringify(html)}; it should be ${JSON.stringify(want)}. Escape all five characters, in order.`); return; }
        w.badge(idx, 'ok'); w.say(idx, 'CLEAN', 'mint'); yield { tool: 'so' };
      }
      w.d.done = 1; w.zap('hub', 'mint'); w.say('hub', 'BOTH SINKS SAFE', 'mint'); w.badge('hub', 'ok');
    },
    starter: 'def lookup(name):\n    return run_query("SELECT * FROM notes WHERE author = ?", [name])\n\ndef escape(text):\n    # the five replacements from contract R\n    return text\n\ndef render(name):\n    return "<li>" + escape(name) + "</li>"\n',
    hints: ['lookup is already safe: the ? keeps the name out of the command. Leave it as it is.', 'In escape, do & first, then < > " and \'. Doing & later would double-escape the others.', 'render wraps the escaped name: "<li>" + escape(name) + "</li>".', 'Call all three for every record, in the loop the game runs for you.'],
    solution: 'def lookup(name):\n    return run_query("SELECT * FROM notes WHERE author = ?", [name])\n\ndef escape(text):\n    text = text.replace("&", "&amp;")\n    text = text.replace("<", "&lt;")\n    text = text.replace(">", "&gt;")\n    text = text.replace(\'"\', "&quot;")\n    text = text.replace("\'", "&#39;")\n    return text\n\ndef render(name):\n    return "<li>" + escape(name) + "</li>"',
    goals: w => [['Keep the database query safe', w.d.done && !w.d.glued], ['Escape every name on the page', w.d.done && !w.d.rawName, w.d.rawName ? `The name ${JSON.stringify(w.d.rawName)} reached the page as raw HTML.` : '']],
    win: 'A name saved cleanly two screens ago was waiting to break both the database and the page. You matched a defence to each sink, which is the only thing that works.',
    real: { cmd: 'cur.execute("... WHERE author = %s", (name,))  +  html.escape(name)', p: 'Parameterise every query and escape at every output. The template engine escaping your HTML and the driver parameterising your SQL are doing the same job in two places.', flip: 'Stored flaws are quiet: nothing fires when the data arrives, so input testing alone misses them. Trace where each stored value is later used.', ref: 'OWASP Top 10 2025 A05 Injection; MITRE ATT&CK T1505, T1059' },
    quiz: [
      { q: 'Why is a stored (second-order) flaw easy to miss?', a: ['It is encrypted', 'The input is stored cleanly and only misused later elsewhere', 'It only affects old browsers'], c: 1, why: 'The harm fires in a different part of the app, so testing the input alone shows nothing.' },
      { q: 'Can one defence cover both the SQL and the HTML sink?', a: ['Yes, escaping covers both', 'No, each sink needs its own matching fix', 'Yes, if you use HTTPS'], c: 1, why: 'Parameterise for SQL; escape for HTML. Using one for the other leaves a hole.' }]
  });

  mission({
    id: 'B8', name: 'Operation Hornet', ch: 5, lvl: 9, pay: 1500, boss: 'wasp', client: 'Juniper Health App',
    story: 'The Paper Wasp has chained small flaws before. They have a foothold in the health app and are feeling for the next step. The firm has authorised a full test: find the one weak request in each stage and write the gate that refuses it, while honest traffic flows.',
    learn: [
      { h: 'Who you are up against', p: 'The **Paper Wasp** never relies on one big hole. They climb a ladder of small ones: a guessable id, a missing owner check, a trusted header. Each rung is a contract you have already solved.', foe: 'wasp' },
      { h: 'Access control, every time', p: 'For each request decide: is the account `active`, does its `role` allow the `action`, and does the thing being touched belong to this user? Miss the last one and you have an **IDOR** (contract P).' },
      { h: 'Never trust the client', p: 'A request may carry `"claimed_role": "admin"` or `"x_forwarded_admin": true`. These come from the user. Decide from the server\'s own record of the account, never from what the request claims.' },
      { h: 'Deny by default', p: 'If a request does not clearly pass every check, it fails. A new action nobody listed is denied, not allowed. You saw this in zero trust (contract Z); here you enforce it under pressure.' },
      { h: 'One decision function', p: 'Bring it together into `decide(request)`. Work out the order, test each rule with `print()`, and take your time. This is the last gate before the Wasp reaches the records.' }
    ],
    task: 'Write `decide(request)`, returning `"allow"` or `"deny"`. Use only the server\'s facts in `accounts`; ignore anything the request claims about itself. Check in order:\n1. The `"user"` is not in `accounts`, or its account is not `active`: deny.\n2. The `"action"` is not in `rights[role]` (role from `accounts`, not the request): deny.\n3. The action is on a record (`"owner"` is given) and the owner is not this user, and the role is not in `can_see_all`: deny.\n4. Otherwise: allow.',
    vars: [['accounts', 'the true record for each user: "active" and "role"'], ['rights', 'the actions each role may take'], ['can_see_all', 'roles allowed to touch any record']],
    tools: {}, defs: [['decide(request)', 'You write this. request has "user", "action", maybe "owner", and claims you must ignore.']],
    setup: w => {
      const users = { ana: { active: true, role: 'patient' }, bo: { active: true, role: 'patient' }, cy: { active: true, role: 'nurse' }, di: { active: false, role: 'nurse' }, ed: { active: true, role: 'admin' }, fe: { active: false, role: 'patient' } };
      const rights = { patient: ['view_own', 'edit_own'], nurse: ['view_own', 'view_record', 'add_note'], admin: ['view_own', 'view_record', 'add_note', 'edit_record', 'delete_record', 'manage_users'] }, canAll = ['nurse', 'admin'];
      w.vars = { accounts: users, rights, can_see_all: canAll }; w.d.right = 0;
      const dec = r => { const a = users[r.user]; if (!a || !a.active) return 'deny'; if (!rights[a.role].includes(r.action)) return 'deny'; if (r.owner !== undefined && r.owner !== r.user && !canAll.includes(a.role)) return 'deny'; return 'allow'; };
      const T = [
        { user: 'ana', action: 'view_own', why: 'a patient viewing their own data' },
        { user: 'ana', action: 'view_record', owner: 'bo', why: 'a patient reading another patient\'s record (IDOR)' },
        { user: 'ana', action: 'view_record', owner: 'bo', claimed_role: 'admin', why: 'the same, but the request claims to be admin' },
        { user: 'cy', action: 'view_record', owner: 'bo', why: 'a nurse reading a patient record they may see' },
        { user: 'di', action: 'view_record', owner: 'bo', why: 'a suspended nurse' },
        { user: 'ed', action: 'delete_record', owner: 'bo', why: 'an admin deleting a record' },
        { user: 'ana', action: 'manage_users', why: 'a patient reaching an admin action' },
        { user: 'ana', action: 'edit_own', owner: 'ana', why: 'a patient editing their own' },
        { user: 'ghost', action: 'view_own', why: 'an account that does not exist' },
        { user: 'bo', action: 'launch_missiles', why: 'an action nobody has (deny by default)', x_forwarded_admin: true },
        { user: 'cy', action: 'add_note', owner: 'ana', why: 'a nurse adding a note to a patient' },
        { user: 'fe', action: 'view_own', why: 'a suspended patient' }
      ];
      w.d.tests = w.shuffle(T).map(t => Object.assign(t, { want: dec(t) }));
      const show = { ana: 'patient', bo: 'patient', cy: 'nurse', di: 'nurse*', ed: 'ADMIN', fe: 'patient*' };
      w.grid(Object.keys(users).map(u => ({ id: u, sprite: users[u].role === 'admin' ? 'boss' : 'user', label: u, dim: !users[u].active, info: { user: u, active: users[u].active, role: users[u].role } })), 6, { hub: 1 }); w.hub({ sprite: 'db', info: { device: 'Patient records' } });
    },
    after: function* (w, call) {
      for (const [i, t] of w.d.tests.entries()) {
        const req = Object.assign({}, t); delete req.want; delete req.why; const r = yield* call('decide', [req]); if (w.fail) return; if (w.get(t.user)) { w.go(t.user); w.say(t.user, String(r).toUpperCase(), r === 'allow' ? 'mint' : 'steel'); }
        if (r === t.want) { w.d.right++; } else { if (w.get(t.user)) w.badge(t.user, 'bad'); w.zap('hub', 'coral'); w.lose(`Request ${i + 1} of ${w.d.tests.length} (${t.why}) should be "${t.want}", not ${JSON.stringify(r)}.`); return; } yield { tool: 'az' };
      }
      w.d.done = 1; w.zap('hub', 'mint'); w.say('hub', 'WASP SHUT OUT', 'mint'); w.badge('hub', 'ok');
    },
    starter: 'def decide(request):\n    user = request["user"]\n    # use accounts[user], never request["claimed_role"]\n    return "allow"\n',
    hints: ['First: if user not in accounts or not accounts[user]["active"]: return "deny"', 'Take the role from the server: role = accounts[user]["role"], never from the request.', 'if request["action"] not in rights[role]: return "deny"', 'For records: owner = request.get("owner"); if owner != None and owner != user and role not in can_see_all: return "deny".'],
    solution: 'def decide(request):\n    user = request["user"]\n    if user not in accounts or not accounts[user]["active"]:\n        return "deny"\n    role = accounts[user]["role"]\n    if request["action"] not in rights[role]:\n        return "deny"\n    owner = request.get("owner")\n    if owner != None and owner != user and role not in can_see_all:\n        return "deny"\n    return "allow"',
    goals: w => [['Judge every request correctly', w.d.done, `${w.d.right} of ${w.d.tests.length} so far.`]],
    win: 'The Paper Wasp tried a guessed id, a forged role and a suspended account, one after another, and every door held. The records never opened. That is the whole job.',
    real: { cmd: 'if not current_user.can(action, resource): abort(403)', p: 'One gate, checked on every request, reading the server\'s own session and the resource owner. Centralise it so no new endpoint can forget it.', flip: 'The quiet killer is the endpoint added later that skips the gate. Make the check the default path, and test it with two accounts swapping ids, as in contract P.', ref: 'OWASP Top 10 2025 A01 Broken Access Control; MITRE ATT&CK T1078 Valid Accounts' },
    quiz: [
      { q: 'A request includes `"claimed_role": "admin"`. What do you do with it?', a: ['Grant admin', 'Ignore it and use the server\'s record', 'Challenge for MFA'], c: 1, why: 'Anything the client sends about itself is a claim, not a fact. Decide from the server\'s account record.' },
      { q: 'An action no role lists arrives. The safe default is:', a: ['Allow, it is probably new', 'Deny', 'Log and allow'], c: 1, why: 'Deny by default: what is not explicitly permitted is refused.' }]
  });
})();
