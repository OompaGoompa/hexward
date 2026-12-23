/* Hexward range: a small pretend Linux shell and the pretend machines it runs on.
   Commands copy the behaviour and wording of the real ones closely enough that the habits carry over.
   Nothing here can reach a real network, file or process. */
(function () {
  'use strict';
  class Bad extends Error { }
  const bad = m => { throw new Bad(m); };
  const norm = p => { const o = []; String(p).split('/').forEach(s => { if (!s || s === '.') return; if (s === '..') o.pop(); else o.push(s); }); return '/' + o.join('/'); };
  const lines = t => { t = String(t).replace(/\n$/, ''); return t === '' ? [] : t.split('\n'); };
  const net24 = ip => ip.split('.').slice(0, 3).join('.'), isIP = s => /^\d{1,3}(\.\d{1,3}){3}$/.test(s) && s.split('.').every(n => +n < 256);

  /* ---------- machines ---------- */
  class Host {
    constructor(o) {
      Object.assign(this, { name: 'box', ips: [], ports: [], http: {}, procs: [], conns: [], accounts: {}, cron: {}, fw: [], fwIn: 'allow', fwOut: 'allow', pcap: {}, repo: null, sprite: 'server', label: '', last: '' }, o);
      this.fs = new Map(); this.dir('/', 'root'); ['/etc', '/tmp', '/home', '/var', '/var/log'].forEach(d => this.dir(d, 'root')); this.dir('/root', 'root', '700');
      Object.keys(this.accounts).filter(u => u !== 'root').forEach(u => this.dir('/home/' + u, u)); Object.entries(o.files || {}).forEach(([p, v]) => this.put(p, v));
    }
    get ip() { return this.ips[0]; }
    dir(p, own, mode) { p = norm(p); if (!this.fs.has(p)) this.fs.set(p, { d: true, own: own || 'root', mode: mode || '755' }); return this.fs.get(p); }
    put(p, v) {
      p = norm(p); const n = typeof v === 'string' ? { t: v } : Object.assign({}, v), home = /^\/home\/([^/]+)/.exec(p), own = n.own || (home ? home[1] : 'root');
      const seg = p.split('/').slice(1, -1); let at = ''; seg.forEach(s => { at += '/' + s; this.dir(at, own); }); this.fs.set(p, Object.assign({ own, mode: '644' }, n, { own })); return this.fs.get(p);
    }
    kids(p) { const pre = p === '/' ? '/' : p + '/'; return [...this.fs.keys()].filter(k => k !== '/' && k.startsWith(pre) && !k.slice(pre.length).includes('/')).map(k => k.slice(pre.length)).sort((a, b) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, ''))); }
  }
  /* everything outside the player's keyboard: hosts, names and the scope */
  class Net {
    constructor() { this.hosts = []; this.dns = {}; this.known = new Set(); this.scanned = new Set(); this.off = []; }
    host(o) { const h = new Host(o); this.hosts.push(h); return h; }
    at(ip) { return this.hosts.find(h => h.ips.includes(ip)); }
  }

  /* ---------- reading a command line ---------- */
  function lex(src) {
    const out = []; let i = 0; const s = src.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '--').replace(/\u00a0/g, ' ');
    while (i < s.length) {
      const c = s[i]; if (/\s/.test(c)) { i++; continue; } if (c === '#') break;
      const m = /^(2>&1|2>\s*\/dev\/null|&>\s*\/dev\/null)/.exec(s.slice(i)); if (m) { out.push({ op: 'quiet' }); i += m[0].length; continue; }
      if (s.startsWith('&&', i) || s.startsWith('||', i) || s.startsWith('>>', i)) { out.push({ op: s.substr(i, 2) }); i += 2; continue; }
      if (c === '|' || c === ';' || c === '>') { out.push({ op: c }); i++; continue; } if (c === '<' || c === '&') bad(`bash: this practice shell does not support ${c}`);
      let v = '', glob = false, any = false; while (i < s.length && !/[\s|;>]/.test(s[i]) && !s.startsWith('&&', i)) {
        const q = s[i]; any = true; if (q === '\\') { v += s[i + 1] || ''; i += 2; continue; }
        if (q === "'" || q === '"') { const e = s.indexOf(q, i + 1); if (e < 0) bad(`bash: the ${q === '"' ? 'double' : 'single'} quote was opened but never closed`); v += s.slice(i + 1, e); i = e + 1; continue; }
        if (q === '*' || q === '?') glob = true; v += q; i++;
      } if (any) out.push({ v, glob, bare: v });
    } return out;
  }
  const wild = p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  /* flags: letters on their own. vals: letters that take a value. longs: { name: key } */
  function opts(cmd, args, flags, vals, longs) {
    const f = {}, rest = []; vals = vals || ''; longs = longs || {};
    for (let i = 0; i < args.length; i++) {
      const a = args[i]; if (a === '--') { rest.push(...args.slice(i + 1)); break; }
      if (a.startsWith('--')) { const e = a.indexOf('='), k = a.slice(2, e < 0 ? undefined : e); if (!(k in longs)) bad(`${cmd}: unrecognized option '${a}'`); f[longs[k]] = e < 0 ? true : a.slice(e + 1); continue; }
      if (a[0] === '-' && a.length > 1) { for (let j = 1; j < a.length; j++) { const c = a[j]; if (vals.includes(c)) { const v = a.slice(j + 1) || args[++i]; if (v === undefined) bad(`${cmd}: option requires an argument -- '${c}'`); f[c] = v; break; } if (!flags.includes(c)) bad(`${cmd}: invalid option -- '${c}'`); f[c] = true; } continue; }
      rest.push(a);
    } return { f, rest };
  }
  /* plain grep treats + ? | ( ) { } as ordinary characters unless they are escaped */
  function rx(cmd, p, f) { let s = f.F ? p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : f.E || f.P ? p : p.replace(/\\?[+?|(){}]/g, m => m[0] === '\\' ? m[1] : '\\' + m); if (f.w) s = `\\b(?:${s})\\b`; try { return new RegExp(s, (f.i ? 'i' : '') + 'g'); } catch (e) { return bad(`${cmd}: that pattern is not valid`); } }

  /* ---------- the manual: [what it does, example, what the example does] ---------- */
  const MAN = {
    pwd: ['Shows which folder you are in.', 'pwd'], ls: ['Lists files. -a includes hidden ones, -l shows owners and permissions.', 'ls -la /etc'], cd: ['Moves to a folder. ".." is up one, "~" is home.', 'cd notes'],
    cat: ['Prints a file.', 'cat notes.txt'], head: ['Prints the first lines of a file.', 'head -n 5 access.log'], tail: ['Prints the last lines of a file.', 'tail -n 5 access.log'],
    grep: ['Keeps only the lines that match. -i ignores case, -v flips it, -c counts, -o prints just the match, -r searches folders, -E allows patterns such as [0-9]+.', 'grep "Failed password" /var/log/auth.log'],
    wc: ['Counts lines (-l), words (-w) or characters (-c).', 'grep Failed auth.log | wc -l'], sort: ['Sorts lines. -n by number, -r reversed.', 'sort -nr counts.txt'], uniq: ['Merges repeated lines that sit together. -c counts them. Sort first.', 'sort ips.txt | uniq -c'],
    cut: ['Keeps one column. -d sets the divider, -f picks the column.', 'cut -d: -f1 users.txt'], awk: ['Prints chosen columns. $1 is the first, $NF the last.', "awk '{print $1}' access.log"], tr: ['Swaps or deletes characters.', "tr 'a-z' 'A-Z'"],
    find: ['Searches for files by name, type or owner, and can run a command on each one.', 'find / -name "*.bak" 2>/dev/null'], file: ['Says what kind of file it really is, whatever its name claims.', 'file photo.jpg'], strings: ['Prints the readable text hidden inside a program.', 'strings program'],
    base64: ['Encodes text. -d decodes it. This is not encryption.', 'echo aGVsbG8= | base64 -d'], sha256sum: ['Prints a file\'s SHA-256 fingerprint.', 'sha256sum program'], echo: ['Prints text. -n leaves off the line ending.', 'echo hello'],
    chmod: ['Changes who may read, write or run a file. 600 means only the owner.', 'chmod 600 id_key'], whoami: ['Shows which user you are.', 'whoami'], id: ['Shows your user and groups.', 'id'], hostname: ['Shows which machine you are on.', 'hostname'],
    sudo: ['Runs one command as root. -l lists what you are allowed to run.', 'sudo -l'], ip: ['Shows this machine\'s network addresses.', 'ip a'], ping: ['Asks a machine if it is there. -c sets how many times.', 'ping -c 1 10.0.0.5'],
    nmap: ['Scans for machines (-sn) or open ports. -sV asks each service for its version, -p- tries every port.', 'nmap -sV 10.0.0.5'], curl: ['Fetches a web address. -I shows only the headers, -d sends form data, -u logs in, -o saves to a file.', 'curl http://10.0.0.5/'],
    dig: ['Looks up DNS records: A, MX, TXT, NS. +short trims the answer.', 'dig +short TXT example.test'], ssh: ['Logs in to another machine. -i uses a key file.', 'ssh mira@10.0.0.5'], exit: ['Leaves this shell and goes back to the one before.', 'exit'],
    ps: ['Lists running programs.', 'ps aux'], ss: ['Lists network connections. -tulpn shows what is listening, -tnp shows what is connected.', 'ss -tnp'], kill: ['Stops a program by its process number.', 'kill 1234'], crontab: ['Lists (-l) or removes (-r) scheduled jobs. -u picks the user.', 'crontab -l'],
    ufw: ['The firewall. Needs sudo. Rules are read from the top, and the first match decides.\n\n  ufw status verbose\n  ufw status numbered\n  ufw allow from ADDRESS to any port 22 proto tcp\n  ufw insert 1 deny from ADDRESS\n  ufw delete 3\n  ufw default deny incoming', 'sudo ufw deny from 203.0.113.9'], john: ['Guesses passwords from a word list and compares hashes.', 'john --format=raw-sha256 --wordlist=words.txt hashes.txt'], tcpdump: ['Reads captured network traffic. -A shows the contents as text.', 'tcpdump -A -r capture.pcap'],
    git: ['Shows a project\'s history: log lists changes, show opens one.', 'git log --oneline'], cloudkeys: ['The client\'s cloud key console: list, log and revoke.', 'cloudkeys list'], rm: ['Deletes a file. There is no undo.', 'rm old.txt'], cp: ['Copies a file.', 'cp a.txt b.txt'], mv: ['Moves or renames a file.', 'mv a.txt b.txt'], mkdir: ['Makes a folder.', 'mkdir evidence'],
    submit: ['Hands in your answer for this lab.', 'submit FLAG{...}'], man: ['Explains a command.', 'man grep'], help: ['Lists the commands.', 'help'], history: ['Shows what you have typed.', 'history'], clear: ['Clears the screen.', 'clear']
  };
  const near = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };

  /* ---------- the shell ---------- */
  class Shell {
    constructor(net, host, user) { this.net = net; this.stack = [{ h: host, u: user, cwd: user === 'root' ? '/root' : '/home/' + user }]; this.did = []; this.hist = []; this.ask = null; this.answers = []; this.oops = null; this.fx = []; this.cleared = false; this.warns = []; this.extra = {}; host.ips.forEach(i => net.known.add(i)); }
    get s() { return this.stack[this.stack.length - 1]; }
    prompt() { const { h, u, cwd } = this.s, home = u === 'root' ? '/root' : '/home/' + u, p = cwd === home ? '~' : cwd.startsWith(home + '/') ? '~' + cwd.slice(home.length) : cwd; return `${u}@${h.name}:${p}${u === 'root' ? '#' : '$'}`; }
    path(p) { const { u, cwd } = this.s; if (p === '~' || p.startsWith('~/')) p = (u === 'root' ? '/root' : '/home/' + u) + p.slice(1); return norm(p[0] === '/' ? p : cwd + '/' + p); }
    may(n, bit) { const u = this.s.u; return u === 'root' || (parseInt(n.mode.slice(-3)[n.own === u ? 0 : 2], 8) & bit) > 0; }
    node(cmd, p, want) {
      const full = this.path(p), h = this.s.h; let at = ''; for (const seg of full.split('/').slice(1, -1)) { at += '/' + seg; const d = h.fs.get(at); if (!d) bad(`${cmd}: ${p}: No such file or directory`); if (!d.d) bad(`${cmd}: ${p}: Not a directory`); if (!this.may(d, 1)) bad(`${cmd}: ${p}: Permission denied`); }
      const n = h.fs.get(full); if (!n) bad(`${cmd}: ${p}: No such file or directory`); if (want === 'file' && n.d) bad(`${cmd}: ${p}: Is a directory`); if (want === 'dir' && !n.d) bad(`${cmd}: ${p}: Not a directory`); if (want && !this.may(n, 4)) bad(`${cmd}: ${p}: Permission denied`); return { n, full };
    }
    /* text to work on: named files, or whatever was piped in */
    read(cmd, files, stdin) { if (!files.length) { if (stdin === null) bad(`${cmd}: name a file, or pipe something into it. Example: ${(MAN[cmd] || ['', cmd])[1]}`); return [{ name: '-', t: stdin }]; } return files.map(p => ({ name: p, t: this.node(cmd, p, 'file').n.t || '' })); }
    reach(ip) { const h = this.s.h; if (h.ips.includes(ip) || ip === '127.0.0.1') return h; const t = this.net.at(ip); return t && t.ips.some(a => h.ips.some(b => net24(a) === net24(b))) ? t : null; }
    lookup(name) { if (name === 'localhost') return '127.0.0.1'; if (isIP(name)) return name; const z = this.net.dns[name.toLowerCase()]; return z && z.A ? z.A[0] : null; }
    touch(ip) { if (this.net.off.includes(ip)) this.oops = ip; this.fx.push(ip); }

    run(line) {
      this.fx = []; this.warns = []; this.cleared = false;
      if (this.ask) { const a = this.ask; this.ask = null; try { return a.cb(line); } catch (e) { if (e instanceof Bad) return e.message; throw e; } }
      if (!line.trim()) return ''; this.hist.push(line); const out = [];
      try {
        const toks = lex(line), jobs = [[]]; toks.forEach(t => { if (t.op === ';' || t.op === '&&') { jobs[jobs.length - 1].next = t.op; jobs.push([]); } else jobs[jobs.length - 1].push(t); });
        for (const j of jobs) { if (!j.length) continue; const r = this.pipe(j); if (r.out) out.push(r.out.replace(/\n$/, '')); if (r.err) { out.push(r.err); if (j.next === '&&') break; } if (this.ask || this.cleared) break; }
      } catch (e) { if (!(e instanceof Bad)) throw e; out.push(e.message); }
      return out.filter(x => x !== '').join('\n');
    }
    pipe(toks) {
      const st = [[]]; let to = null, quiet = false, all = [];
      for (let i = 0; i < toks.length; i++) { const t = toks[i]; if (t.op === '|') { st.push([]); quiet = false; } else if (t.op === 'quiet') quiet = true; else if (t.op === '>' || t.op === '>>') { const f = toks[++i]; if (!f || f.op) bad('bash: give a file name after >'); to = { f: f.v, add: t.op === '>>' }; } else if (t.op) bad(`bash: this practice shell does not support ${t.op}`); else st[st.length - 1].push(t); }
      let data = null; for (let i = 0; i < st.length; i++) {
        if (!st[i].length) bad('bash: there is nothing on one side of the |'); let words = []; st[i].forEach(t => { if (!t.glob || /^(-|\{)/.test(t.v)) return words.push(t.v); const g = this.glob(t.v); words = words.concat(st[i][0].v === 'find' || st[i][0].v === 'sudo' || !g.length ? [t.v] : g); });
        this.warns = []; const e = { cmd: words[0], args: words.slice(1), out: '', err: '', host: this.s.h, user: this.s.u }; try { e.out = this.exec(words, data, i === st.length - 1 && !to) || ''; } catch (x) { if (!(x instanceof Bad)) throw x; e.err = x.message; }
        this.did.push(e); const w = this.warns.concat(e.err ? [e.err] : []); if (w.length && !quiet) all.push(w.join('\n')); data = e.out; if (this.ask) return { out: data, err: all.join('\n') };
      }
      if (to) { const p = this.path(to.f), old = this.s.h.fs.get(p); if (old && old.d) bad(`bash: ${to.f}: Is a directory`); const par = this.s.h.fs.get(norm(p + '/..')); if (!par || !par.d) bad(`bash: ${to.f}: No such file or directory`); if (!this.may(old || par, 2)) bad(`bash: ${to.f}: Permission denied`); const body = data && !data.endsWith('\n') ? data + '\n' : data; this.s.h.put(p, { t: (to.add && old ? old.t : '') + body, own: old ? old.own : this.s.u, mode: old ? old.mode : '644' }); data = ''; }
      return { out: data || '', err: all.join('\n') };
    }
    glob(p) { const i = p.lastIndexOf('/'), dir = i < 0 ? '.' : p.slice(0, i) || '/', pat = p.slice(i + 1), d = this.path(dir), n = this.s.h.fs.get(d); if (!n || !n.d || !this.may(n, 4)) return []; const r = wild(pat); return this.s.h.kids(d).filter(k => (pat[0] === '.' || k[0] !== '.') && r.test(k)).map(k => (i < 0 ? '' : p.slice(0, i + 1)) + k); }
    exec(words, stdin, tty) {
      let c = words[0]; if (/^\/(usr\/)?s?bin\//.test(c)) c = c.split('/').pop(); if (this.extra[c]) return this.extra[c](this, words.slice(1), stdin, bad);
      if (CMD[c]) return CMD[c](this, words.slice(1), stdin, tty); const full = c.includes('/') ? this.s.h.fs.get(this.path(c)) : null; if (full) bad(full.d ? `bash: ${c}: Is a directory` : `bash: ${c}: Do not run unknown files. Look at it with file, strings or sha256sum.`);
      const close = Object.keys(CMD).concat(Object.keys(this.extra)).map(k => [near(c.toLowerCase(), k), k]).sort((a, b) => a[0] - b[0])[0]; return bad(`bash: ${words[0]}: command not found${close[0] <= (c.length > 3 ? 2 : 1) ? `. Did you mean ${close[1]}?` : '. Type help to see the commands.'}`);
    }
    /* Tab: finish the word being typed. Returns [new line, choices] */
    complete(line) {
      const m = /(^|.*[\s|;])([^\s|;]*)$/.exec(line), w = m[2], first = /(^|[|;&]|sudo )\s*$/.test(m[1]); let c;
      if (first && !w.includes('/')) c = Object.keys(CMD).concat(Object.keys(this.extra)).filter(k => k.startsWith(w)).map(k => k + ' ');
      else { const i = w.lastIndexOf('/'), pre = i < 0 ? '' : w.slice(0, i + 1), d = this.path(pre || '.'), n = this.s.h.fs.get(d); c = n && n.d && this.may(n, 4) ? this.s.h.kids(d).filter(k => k.startsWith(w.slice(i + 1)) && (k[0] !== '.' || w[i + 1] === '.')).map(k => pre + k + (this.s.h.fs.get(norm(d + '/' + k)).d ? '/' : ' ')) : []; }
      if (!c.length) return [line, []]; let p = c[0]; c.forEach(x => { while (!x.startsWith(p)) p = p.slice(0, -1); }); return [m[1] + (p.length > w.length ? p : w), c.length > 1 ? c.map(x => x.trim()) : []];
    }
    /* questions the labs ask about what has happened */
    ran(cmd, test) { return this.did.some(e => e.cmd.split('/').pop() === cmd && !e.err && (!test || test(e.args.join(' '), e.out, e))); }
    saw(text) { return this.did.some(e => e.out.includes(text)); }
  }

  const size = n => n.d ? 4096 : Eng.utf8(n.t || '').length, STAMP = 'Dec 23 09:00';
  const rwx = n => (n.d ? 'd' : '-') + [...n.mode.slice(-3)].map(c => { const v = +c; return (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + (v & 1 ? 'x' : '-'); }).join('');
  const root = (sh, m) => { if (sh.s.u !== 'root') bad(m); };
  const hostOr = (sh, cmd, name, msg) => { const ip = sh.lookup(name); if (!ip) bad(msg); return ip; };

  /* ---------- the firewall: rules are read from the top, and the first match decides ---------- */
  const num = ip => ip.split('.').reduce((n, x) => n * 256 + +x, 0), isNet = s => { const [a, b, c] = s.split('/'); return c === undefined && isIP(a) && (b === undefined || /^\d{1,2}$/.test(b) && +b < 33); };
  const within = (ip, net) => { const [a, b] = net.split('/'), size = 2 ** (32 - (b === undefined ? 32 : +b)); return Math.floor(num(ip) / size) === Math.floor(num(a) / size); };
  /* would this machine's firewall let src in to a TCP port? */
  const opens = (h, src, port) => { const r = h.fw.find(q => !q.out && q.proto !== 'udp' && (!q.ip || within(src, q.ip)) && (!q.port || q.port === port)); return r ? r.act === 'allow' || r.act === 'limit' : h.fwIn === 'allow'; };
  const admits = (from, h, ip, port) => from === h || opens(h, from.ips.find(i => net24(i) === net24(ip)) || from.ip, port);
  const SERVICES = { ssh: 22, http: 80, https: 443, postgresql: 5432 };
  function fwRule(words) {
    const q = words.slice(), r = { act: q.shift(), out: false, ip: null, port: null, proto: null }; if (!/^(allow|deny|reject|limit)$/.test(r.act || '')) bad('ERROR: Invalid syntax. See man ufw.'); if (q[0] === 'in' || q[0] === 'out') r.out = q.shift() === 'out'; if (!q.length) bad('ERROR: Invalid syntax. Say which port, or which address. See man ufw.');
    const door = s => { const m = /^(\d+|[a-z]+)(?:\/(tcp|udp))?$/.exec(s || ''), n = m && (/^\d/.test(m[1]) ? +m[1] : SERVICES[m[1]]); if (!n || n > 65535) bad('ERROR: Bad port'); r.port = n; if (m[2]) r.proto = m[2]; }; if (q.length === 1) { door(q[0]); return r; }
    let side = ''; while (q.length) {
      const k = q.shift(); if (k === 'from' || k === 'to') { side = k; const a = q.shift() || '', mine = k === (r.out ? 'to' : 'from'); if (a !== 'any') { if (!isNet(a)) bad(`ERROR: Bad ${k === 'from' ? 'source' : 'destination'} address`); if (!mine) bad(`This practice ufw only takes "${k} any" here.`); r.ip = a; } }
      else if (k === 'port') { if (side === 'from') bad('ufw: a port straight after "from" is the caller\'s own port, which is almost never what you want.\nWrite: allow from ADDRESS to any port 22 proto tcp'); door(q.shift()); } else if (k === 'proto') { const p = q.shift(); if (!/^(tcp|udp)$/.test(p || '')) bad('ERROR: Unsupported protocol'); r.proto = p; } else if (k === 'comment') q.shift(); else bad('ERROR: Invalid syntax. See man ufw.');
    } return r;
  }
  const alike = (a, b) => ['out', 'ip', 'port', 'proto'].every(k => a[k] === b[k]), fwPort = r => r.port ? r.port + (r.proto ? '/' + r.proto : '') : '';
  const fwRow = (r, full) => { const p = fwPort(r); return `${(r.out ? [r.ip, p].filter(Boolean).join(' ') || 'Anywhere' : p || 'Anywhere').padEnd(10)} ${(r.act.toUpperCase() + (r.out ? ' OUT' : full ? ' IN' : '')).padEnd(9)} ${r.out ? 'Anywhere' : r.ip || 'Anywhere'}`; };
  const fwText = r => `${r.act}${r.out ? ' out' : ''} ${r.ip ? `${r.out ? 'to' : 'from'} ${r.ip}${r.port ? `${r.out ? '' : ' to any'} port ${r.port}${r.proto ? ' proto ' + r.proto : ''}` : ''}` : fwPort(r)}`;

  const CMD = {
    help(sh) { const own = Object.keys(sh.extra).concat(sh.cmds || Object.keys(MAN)); return 'Useful commands here. Type man and a name for more.\n' + [...new Set(own)].filter(c => MAN[c]).map(c => `  ${c.padEnd(10)} ${MAN[c][0].split('. ')[0].replace(/\.$/, '')}`).join('\n'); },
    man(sh, a) { if (!a[0]) bad('What manual page do you want? Example: man grep'); const m = MAN[a[0]]; if (!m) bad(`No manual entry for ${a[0]}`); return `${a[0].toUpperCase()}\n  ${m[0]}\n\nEXAMPLE\n  ${m[1]}`; },
    clear(sh) { sh.cleared = true; return ''; }, history(sh) { return sh.hist.map((l, i) => String(i + 1).padStart(4) + '  ' + l).join('\n'); }, pwd: sh => sh.s.cwd, whoami: sh => sh.s.u, hostname: sh => sh.s.h.name,
    id(sh) { const u = sh.s.u, n = u === 'root' ? 0 : 1000 + Math.max(0, Object.keys(sh.s.h.accounts).indexOf(u)); return `uid=${n}(${u}) gid=${n}(${u}) groups=${n}(${u})`; },
    echo(sh, a) { let n = false; if (a[0] === '-n') { n = true; a = a.slice(1); } return a.join(' ') + (n ? '' : '\n'); },
    ls(sh, a, _, tty) {
      const { f, rest } = opts('ls', a, 'lahR1'), show = p => {
        const { n, full } = sh.node('ls', p), items = n.d ? (sh.may(n, 4) ? (f.a ? ['.', '..'] : []).concat(sh.s.h.kids(full).filter(k => f.a || k[0] !== '.')) : bad(`ls: cannot open directory '${p}': Permission denied`)) : [p], get = k => n.d ? sh.s.h.fs.get(norm(full + '/' + k)) : n;
        if (f.l) return items.map(k => { const e = get(k); return `${rwx(e)} 1 ${e.own.padEnd(8)} ${e.own.padEnd(8)} ${String(size(e)).padStart(5)} ${STAMP} ${k}`; }).join('\n'); return items.join(tty && !f[1] ? '  ' : '\n');
      }; const L = rest.length ? rest : ['.']; return L.map(p => (L.length > 1 ? p + ':\n' : '') + show(p)).join('\n\n');
    },
    cd(sh, a) { const p = a[0] || '~', { n, full } = sh.node('bash: cd', p); if (!n.d) bad(`bash: cd: ${p}: Not a directory`); if (!sh.may(n, 1)) bad(`bash: cd: ${p}: Permission denied`); sh.s.cwd = full; return ''; },
    cat(sh, a, inp) { const { f, rest } = opts('cat', a, 'nA'); let k = 0; const t = sh.read('cat', rest, inp).map((x, i) => { const n = rest.length ? sh.node('cat', rest[i]).n : {}; return n.bin ? '\u007fELF\u25A1\u25A1\u25A1 (this is a program, not text: try file or strings)' : x.t; }).join(''); return f.n ? lines(t).map(l => String(++k).padStart(6) + '  ' + l).join('\n') : t; },
    head(sh, a, inp) { const { f, rest } = opts('head', a.map(x => /^-\d+$/.test(x) ? '-n' + x.slice(1) : x), '', 'n'); return lines(sh.read('head', rest, inp).map(x => x.t).join('')).slice(0, +(f.n || 10)).join('\n'); },
    tail(sh, a, inp) { const { f, rest } = opts('tail', a.map(x => /^-\d+$/.test(x) ? '-n' + x.slice(1) : x), 'f', 'n'); const L = lines(sh.read('tail', rest, inp).map(x => x.t).join('')); return L.slice(Math.max(0, L.length - (+(f.n || 10)))).join('\n'); },
    grep(sh, a, inp) {
      const { f, rest } = opts('grep', a, 'ivcnrRowEFPhHls', 'e', { color: '_', 'ignore-case': 'i', recursive: 'r', count: 'c' }), pat = f.e !== undefined ? f.e : rest.shift(); if (pat === undefined) bad('Usage: grep [options] "pattern" [file]'); const r = rx('grep', pat, f); let src;
      if (f.r || f.R) { src = []; (rest.length ? rest : ['.']).forEach(p => { const { n, full } = sh.node('grep', p); if (!n.d) return src.push({ name: p, t: n.t || '' }); [...sh.s.h.fs].sort().forEach(([k, v]) => { if (v.d || !(k.startsWith(full === '/' ? '/' : full + '/'))) return; const nm = (p === '.' ? './' : p.replace(/\/$/, '') + '/') + k.slice(full === '/' ? 1 : full.length + 1); if (!sh.may(v, 4)) { sh.warns.push(`grep: ${nm}: Permission denied`); return; } src.push({ name: nm, t: v.t || '' }); }); }); } else src = sh.read('grep', rest, inp);
      const many = (src.length > 1 || f.r || f.R || f.H) && !f.h; return src.map(s => {
        const hit = []; lines(s.t).forEach((l, i) => { r.lastIndex = 0; const ok = r.test(l) !== !!f.v; if (!ok) return; if (f.o && !f.v) { r.lastIndex = 0; (l.match(r) || []).filter(Boolean).forEach(x => hit.push([i, x])); } else hit.push([i, l]); });
        if (f.l) return hit.length ? s.name : null; if (f.c) return (many ? s.name + ':' : '') + new Set(hit.map(h => h[0])).size; return hit.length ? hit.map(([i, l]) => (many ? s.name + ':' : '') + (f.n ? i + 1 + ':' : '') + l).join('\n') : null;
      }).filter(x => x !== null).join('\n');
    },
    wc(sh, a, inp) { const { f, rest } = opts('wc', a, 'lwc'), all = !f.l && !f.w && !f.c; return sh.read('wc', rest, inp).map(x => { const v = []; if (f.l || all) v.push(lines(x.t).length); if (f.w || all) v.push((x.t.match(/\S+/g) || []).length); if (f.c || all) v.push(Eng.utf8(x.t).length); return v.join(' ') + (x.name === '-' ? '' : ' ' + x.name); }).join('\n'); },
    sort(sh, a, inp) { const { f, rest } = opts('sort', a, 'nrufh', 'kt'), key = l => { if (!f.k) return l; const c = f.t ? l.split(f.t) : l.trim().split(/\s+/); return c[parseInt(f.k, 10) - 1] || ''; }; let L = lines(sh.read('sort', rest, inp).map(x => x.t).join('\n')); L = L.map((l, i) => [l, i]).sort((x, y) => { const p = key(x[0]), q = key(y[0]); const d = f.n ? (parseFloat(p) || 0) - (parseFloat(q) || 0) : 0; return (d || (p < q ? -1 : p > q ? 1 : 0)) * (f.r ? -1 : 1) || x[1] - y[1]; }).map(x => x[0]); return (f.u ? L.filter((l, i) => !i || l !== L[i - 1]) : L).join('\n'); },
    uniq(sh, a, inp) { const { f, rest } = opts('uniq', a, 'cdu'), out = []; lines(sh.read('uniq', rest, inp).map(x => x.t).join('')).forEach(l => { const z = out[out.length - 1]; if (z && z[1] === l) z[0]++; else out.push([1, l]); }); return out.filter(x => f.d ? x[0] > 1 : f.u ? x[0] === 1 : true).map(x => f.c ? String(x[0]).padStart(7) + ' ' + x[1] : x[1]).join('\n'); },
    cut(sh, a, inp) { const { f, rest } = opts('cut', a, 's', 'dfc'); if (!f.f && !f.c) bad('cut: choose a column with -f. Example: cut -d: -f1 users.txt'); const want = n => (f.f || f.c).split(',').some(p => { const [x, y] = p.split('-'); return y === undefined ? n === +x : n >= (+x || 1) && n <= (+y || 1e9); }), d = f.d || '\t'; return lines(sh.read('cut', rest, inp).map(x => x.t).join('')).map(l => f.c ? [...l].filter((_, i) => want(i + 1)).join('') : l.includes(d) ? l.split(d).filter((_, i) => want(i + 1)).join(d) : l).join('\n'); },
    awk(sh, a, inp) {
      const { f, rest } = opts('awk', a, '', 'F'), prog = (rest.shift() || '').trim(), m = /^(?:\/((?:[^/\\]|\\.)*)\/\s*)?\{\s*print\s*([^}]*)\}$/.exec(prog); if (!m) bad("awk: this practice shell only knows '{print $1}' and '/word/ {print $1}'"); const r = m[1] ? rx('awk', m[1], { E: 1 }) : null, parts = m[2].trim() ? m[2].split(',').map(s => s.trim()) : ['$0'];
      return lines(sh.read('awk', rest, inp).map(x => x.t).join('')).filter(l => { if (!r) return true; r.lastIndex = 0; return r.test(l); }).map(l => { const c = f.F ? l.split(f.F) : l.trim().split(/\s+/); return parts.map(p => { let q; if (p === '$0') return l; if ((q = /^\$(\d+)$/.exec(p))) return c[+q[1] - 1] || ''; if (p === '$NF') return c[c.length - 1]; if ((q = /^\$\(NF\s*-\s*(\d+)\)$/.exec(p))) return c[c.length - 1 - +q[1]] || ''; if ((q = /^"(.*)"$/.exec(p))) return q[1]; return bad(`awk: did not understand ${p}`); }).join(' '); }).join('\n');
    },
    tr(sh, a, inp) { const { f, rest } = opts('tr', a, 'ds'), ex = s => s.replace(/(.)-(.)/g, (_, x, y) => { let o = ''; for (let c = x.charCodeAt(0); c <= y.charCodeAt(0); c++) o += String.fromCharCode(c); return o; }).replace(/\\n/g, '\n'); if (inp === null) bad("tr: pipe something into it. Example: echo hi | tr 'a-z' 'A-Z'"); const A = ex(rest[0] || ''), B = ex(rest[1] || ''); return [...inp].map(c => { const i = A.indexOf(c); return i < 0 ? c : f.d ? '' : B[Math.min(i, B.length - 1)] || c; }).join(''); },
    find(sh, a) {
      const starts = []; let i = 0; while (i < a.length && a[i][0] !== '-') starts.push(a[i++]); const T = []; let act = null;
      for (; i < a.length; i++) { const o = a[i]; if (o === '-name' || o === '-iname') { const r = wild(o === '-iname' ? a[++i].toLowerCase() : a[++i] || ''); T.push((k, n, b) => r.test(o === '-iname' ? b.toLowerCase() : b)); } else if (o === '-type') { const t = a[++i]; T.push((k, n) => (t === 'd') === !!n.d); } else if (o === '-user') { const u = a[++i]; T.push((k, n) => n.own === u); } else if (o === '-perm') { const p = a[++i] || ''; T.push((k, n) => /4000|u=s/.test(p) ? !!n.suid : n.mode.endsWith(p.replace(/\D/g, ''))); } else if (o === '-exec') { act = []; i++; while (i < a.length && a[i] !== ';' && a[i] !== '+') act.push(a[i++]); if (i >= a.length) bad("find: missing argument to `-exec'. End it with \\;"); } else if (o !== '-print' && o !== '-maxdepth') bad(`find: unknown predicate '${o}'`); else if (o === '-maxdepth') i++; }
      const out = []; (starts.length ? starts : ['.']).forEach(st => { const { full } = sh.node('find', st), h = sh.s.h, blocked = []; [...h.fs.keys()].sort().forEach(k => { if (k !== full && !k.startsWith(full === '/' ? '/' : full + '/')) return; if (blocked.some(b => k.startsWith(b + '/'))) return; const n = h.fs.get(k), nm = k === full ? st : st.replace(/\/$/, '') + '/' + k.slice(full === '/' ? 1 : full.length + 1); if (n.d && !sh.may(n, 5)) { blocked.push(k); sh.warns.push(`find: '${nm}': Permission denied`); } if (T.every(t => t(k, n, k === '/' ? '/' : k.split('/').pop()))) out.push(nm); }); });
      if (!act) return out.join('\n'); if (!act.length) bad('find: -exec needs a command'); const res = []; for (const p of out) { const depth = sh.stack.length, r = sh.exec(act.map(w => w.split('{}').join(p)), null, false); if (r) res.push(r.replace(/\n$/, '')); if (sh.stack.length > depth) break; } return res.join('\n');
    },
    file(sh, a) { if (!a.length) bad('Usage: file name'); return a.map(p => { const { n } = sh.node('file', p); return `${p}: ${n.d ? 'directory' : n.kind || (n.bin ? 'ELF 64-bit LSB executable, x86-64' : (n.t || '') === '' ? 'empty' : 'ASCII text')}`; }).join('\n'); },
    strings(sh, a, inp) { return lines(sh.read('strings', a, inp).map(x => x.t).join('\n')).filter(l => l.length >= 4).join('\n'); },
    base64(sh, a, inp) { const { f, rest } = opts('base64', a, 'dD', 'w', { decode: 'd' }), t = sh.read('base64', rest, inp).map(x => x.t).join(''); if (!(f.d || f.D)) return btoa(String.fromCharCode(...Eng.utf8(t))); try { return new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s+/g, '')), c => c.charCodeAt(0))); } catch (e) { return bad('base64: invalid input'); } },
    sha256sum(sh, a, inp) { return sh.read('sha256sum', a, inp).map(x => Eng.sha256(x.t) + '  ' + x.name).join('\n'); },
    chmod(sh, a) { const [m, ...fs] = a; if (!m || !fs.length) bad('chmod: missing operand. Example: chmod 600 id_key'); fs.forEach(p => { const { n } = sh.node('chmod', p); if (sh.s.u !== 'root' && n.own !== sh.s.u) bad(`chmod: changing permissions of '${p}': Operation not permitted`); if (/^0?[0-7]{3}$/.test(m)) { n.mode = m.slice(-3); return; } const q = /^([ugoa]*)([+=-])([rwx]*)$/.exec(m); if (!q) bad(`chmod: invalid mode: '${m}'`); const v = [...q[3]].reduce((s, c) => s | { r: 4, w: 2, x: 1 }[c], 0), who = q[1] && q[1] !== 'a' ? q[1] : 'ugo'; n.mode = [...n.mode].map((d, i) => { if (!who.includes('ugo'[i])) return d; return q[2] === '+' ? d | v : q[2] === '-' ? d & ~v : v; }).join(''); }); return ''; },
    rm(sh, a) { const { f, rest } = opts('rm', a, 'rfi'); if (!rest.length) bad('rm: missing operand'); rest.forEach(p => { const { n, full } = sh.node('rm', p); if (n.d && !f.r) bad(`rm: cannot remove '${p}': Is a directory`); const par = sh.s.h.fs.get(norm(full + '/..')); if (full === '/' || !sh.may(par, 2)) bad(`rm: cannot remove '${p}': Permission denied`);[...sh.s.h.fs.keys()].forEach(k => { if (k === full || k.startsWith(full + '/')) sh.s.h.fs.delete(k); }); }); return ''; },
    mkdir(sh, a) { opts('mkdir', a, 'p').rest.forEach(p => { const full = sh.path(p), par = sh.s.h.fs.get(norm(full + '/..')); if (sh.s.h.fs.has(full)) bad(`mkdir: cannot create directory '${p}': File exists`); if (!par) bad(`mkdir: cannot create directory '${p}': No such file or directory`); if (!sh.may(par, 2)) bad(`mkdir: cannot create directory '${p}': Permission denied`); sh.s.h.dir(full, sh.s.u); }); return ''; },
    cp(sh, a) { const r = opts('cp', a, 'rpa').rest; if (r.length !== 2) bad('cp: give a source and a destination. Example: cp a.txt b.txt'); const { n } = sh.node('cp', r[0], 'file'); let to = sh.path(r[1]); const d = sh.s.h.fs.get(to); if (d && d.d) to = norm(to + '/' + r[0].split('/').pop()); const par = sh.s.h.fs.get(norm(to + '/..')); if (!par || !par.d) bad(`cp: cannot create regular file '${r[1]}': No such file or directory`); if (!sh.may(par, 2)) bad(`cp: cannot create regular file '${r[1]}': Permission denied`); sh.s.h.put(to, Object.assign({}, n, { own: sh.s.u })); return ''; },
    mv(sh, a) { const r = opts('mv', a, 'f').rest; if (r.length !== 2) bad('mv: give a source and a destination'); CMD.cp(sh, r); return CMD.rm(sh, [r[0]]); },

    sudo(sh, a) {
      const { h, u } = sh.s, acc = h.accounts[u] || {}, R = u === 'root' ? 'ALL' : acc.sudo; if (!a.length) bad('usage: sudo -l | sudo command'); if (a[0] === '-l') return R ? `User ${u} may run the following commands on ${h.name}:\n    (root) NOPASSWD: ${R === 'ALL' ? 'ALL' : R.join(', ')}` : bad(`Sorry, user ${u} may not run sudo on ${h.name}.`);
      const c = a[0].split('/').pop(); if (!R || R !== 'ALL' && !R.some(x => x.split('/').pop() === c)) bad(R ? `Sorry, user ${u} is not allowed to execute '${a.join(' ')}' as root on ${h.name}.` : `${u} is not in the sudoers file. This incident will be reported.`);
      const s = sh.s, was = s.u; s.u = 'root'; const e = { cmd: c, args: a.slice(1), out: '', err: '', host: h, user: 'root' }; try { e.out = sh.exec(a, null, true) || ''; return e.out; } catch (x) { e.err = x.message; throw x; } finally { s.u = was; sh.did.push(e); }
    },
    bash(sh) { sh.stack.push({ h: sh.s.h, u: sh.s.u, cwd: sh.s.cwd }); return ''; }, sh(sh) { return CMD.bash(sh); },
    exit(sh) { if (sh.stack.length === 1) return 'This is your own machine, so there is nowhere to exit to. Use the arrow at the top to leave.'; const a = sh.stack.pop(); return a.h === sh.s.h ? 'exit' : `Connection to ${a.via} closed.`; },
    ssh(sh, a) {
      const { f, rest } = opts('ssh', a, 'v', 'ipl'), t = rest[0]; if (!t) bad('usage: ssh user@address'); const at = t.lastIndexOf('@'), u = at < 0 ? f.l || sh.s.u : t.slice(0, at), nm = t.slice(at + 1), ip = hostOr(sh, 'ssh', nm, `ssh: Could not resolve hostname ${nm}: Name or service not known`), h = sh.reach(ip), p = +(f.p || 22); sh.touch(ip);
      if (!h) bad(`ssh: connect to host ${nm} port ${p}: No route to host`); if (!admits(sh.s.h, h, ip, p)) bad(`ssh: connect to host ${nm} port ${p}: Connection timed out`); if (!h.ports.some(x => x.p === p && x.svc === 'ssh')) bad(`ssh: connect to host ${nm} port ${p}: Connection refused`); const acc = h.accounts[u], go = () => { sh.net.known.add(ip); sh.stack.push({ h, u, cwd: u === 'root' ? '/root' : '/home/' + u, via: nm }); sh.did.push({ cmd: 'login', args: [u, ip], out: '', err: '', host: h, user: u }); return `Welcome to ${h.os || 'Ubuntu 24.04 LTS'}${h.motd ? '\n' + h.motd : ''}`; };
      if (f.i) { const { n } = sh.node('ssh', f.i, 'file'); if (/[1-7]/.test(n.mode.slice(1))) bad(`@ WARNING: UNPROTECTED PRIVATE KEY FILE! @\nPermissions 0${n.mode} for '${f.i}' are too open.\nThis private key will be ignored.\n${u}@${nm}: Permission denied (publickey).`); if (acc && acc.key && n.t.trim() === acc.key.trim()) return go(); bad(`${u}@${nm}: Permission denied (publickey).`); }
      if (h.keyOnly) bad(`${u}@${nm}: Permission denied (publickey).`); let left = 3; const again = () => { sh.ask = { text: `${u}@${nm}'s password: `, secret: true, cb: pw => { if (acc && acc.pw && pw.trim() === acc.pw) return go(); if (--left) { again(); return 'Permission denied, please try again.'; } return `${u}@${nm}: Permission denied (publickey,password).`; } }; }; again(); return '';
    },
    ip(sh, a) { if (!/^(a|addr|address)$/.test(a[0] || '')) bad('Try: ip a'); return `1: lo: <LOOPBACK,UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n` + sh.s.h.ips.map((i, k) => `${k + 2}: eth${k}: <BROADCAST,MULTICAST,UP> mtu 1500\n    inet ${i}/24 brd ${net24(i)}.255 scope global eth${k}`).join('\n'); },
    ping(sh, a) { const { f, rest } = opts('ping', a, 'n', 'ciW'), nm = rest[0]; if (!nm) bad('ping: usage error: Destination address required'); const ip = hostOr(sh, 'ping', nm, `ping: ${nm}: Name or service not known`), h = sh.reach(ip), n = Math.min(5, Math.max(1, +(f.c || 3))); sh.touch(ip); const top = `PING ${nm} (${ip}) 56(84) bytes of data.\n`; if (!h) return top + `\n--- ${nm} ping statistics ---\n${n} packets transmitted, 0 received, 100% packet loss`; sh.net.known.add(ip); return top + Array.from({ length: n }, (_, i) => `64 bytes from ${ip}: icmp_seq=${i + 1} ttl=64 time=0.${41 + i * 3} ms`).join('\n') + `\n\n--- ${nm} ping statistics ---\n${n} packets transmitted, ${n} received, 0% packet loss`; },
    nmap(sh, a) {
      let mode = 'ports', ver = false, only = null, every = false, ex = []; const tg = []; for (let i = 0; i < a.length; i++) { const x = a[i]; if (x === '-sn' || x === '-sP') mode = 'ping'; else if (x === '-sV' || x === '-A') ver = true; else if (x === '-sS' || x === '-O') root(sh, 'You requested a scan type which requires root privileges.\nQUITTING!'); else if (x === '-p-') every = true; else if (x === '-p') { const v = a[++i] || ''; if (v === '-') every = true; else only = v; } else if (/^-p\d/.test(x)) only = x.slice(2); else if (x === '--exclude') ex = (a[++i] || '').split(','); else if (/^-(sT|Pn|n|F|v|T[0-5])$/.test(x) || x === '--open') continue; else if (x[0] === '-') bad(`nmap: unrecognized option '${x}'\nSee man nmap.`); else tg.push(x); }
      if (!tg.length) bad('Nmap needs a target. Example: nmap -sV 10.0.0.5'); let ips = []; tg.forEach(t => { let m; if ((m = /^(\d+\.\d+\.\d+)\.\d+\/24$/.exec(t))) for (let i = 1; i < 255; i++) ips.push(m[1] + '.' + i); else if ((m = /^(\d+\.\d+\.\d+)\.(\d+)-(\d+)$/.exec(t))) for (let i = +m[2]; i <= +m[3] && i < 255; i++) ips.push(m[1] + '.' + i); else if (/\/\d+$/.test(t)) bad('This practice nmap handles /24 networks and single machines.'); else { const ip = sh.lookup(t); if (!ip) bad(`Failed to resolve "${t}".`); ips.push(ip); } });
      ips = ips.filter(i => !ex.includes(i)); const up = ips.map(i => [i, sh.reach(i)]).filter(x => x[1]), nm = i => { const r = Object.entries(sh.net.dns).find(([, z]) => z.A && z.A.includes(i)); return r ? `${r[0]} (${i})` : i; }; let out = 'Starting Nmap ( https://nmap.org )\n';
      up.forEach(([i, h]) => {
        sh.net.known.add(i); if (mode === 'ports') { sh.touch(i); sh.net.scanned.add(i); } else sh.fx.push(i); out += `Nmap scan report for ${nm(i)}\nHost is up (0.0021s latency).\n`; if (mode === 'ping') return;
        const shut = p => !admits(sh.s.h, h, i, p), wall = h.fwIn !== 'allow' && sh.s.h !== h, row = p => { const q = h.ports.find(x => x.p === p) || { p, svc: 'unknown', state: 'closed' }; return shut(p) ? { p, svc: q.svc, state: 'filtered' } : q; };
        const want = only && only.split(',').flatMap(r => { const [x, y] = r.split('-').map(Number); return y ? h.ports.filter(q => q.p >= x && q.p <= y).map(q => q.p) : [x]; });
        const L = (want ? want.map(row) : h.ports.filter(q => every || !q.rare).map(q => row(q.p)).concat(wall ? h.fw.filter(r => !r.out && r.port && !shut(r.port) && !h.ports.some(q => q.p === r.port)).map(r => row(r.port)) : []).filter(q => !wall || q.state !== 'filtered')).sort((x, y) => x.p - y.p), hid = h.ports.some(q => q.rare) && !every && !only, rest = wall ? 'filtered' : 'closed', all = every ? 65535 : 1000, W = L.some(q => q.state === 'filtered') ? 8 : 6;
        if (!L.length) { out += `All ${all} scanned ports on ${nm(i)} are ${rest}\n\n`; return; } if (!only) out += `Not shown: ${all - L.length} ${rest} tcp ports${wall ? ' (no-response)' : ''}\n`; out += `PORT      ${'STATE'.padEnd(W)} SERVICE${ver ? '    VERSION' : ''}\n` + L.map(q => `${(q.p + '/tcp').padEnd(9)} ${(q.state || 'open').padEnd(W)} ${ver ? q.svc.padEnd(10) + ' ' + (q.ver || '') : q.svc}`.trimEnd()).join('\n') + '\n\n'; if (hid) sh.hid = i;
      }); return out + `Nmap done: ${ips.length} IP address${ips.length === 1 ? '' : 'es'} (${up.length} host${up.length === 1 ? '' : 's'} up) scanned in ${(1.2 + up.length * .4).toFixed(2)} seconds`;
    },
    curl(sh, a) {
      const { f, rest } = opts('curl', a, 'sSIivLkgO', 'XdHbuoA', { head: 'I', silent: 's', include: 'i' }), raw = rest[0]; if (!raw) bad("curl: try 'curl http://address/'"); const m = /^(?:(https?):\/\/)?([^/:?]+)(?::(\d+))?([^?]*)(?:\?(.*))?$/.exec(raw); if (!m) bad('curl: (3) URL rejected: Malformed input'); const sch = m[1] || 'http', port = +(m[3] || (sch === 'https' ? 443 : 80)), ip = hostOr(sh, 'curl', m[2], `curl: (6) Could not resolve host: ${m[2]}`), h = sh.reach(ip); sh.touch(ip);
      const site = h && h.http[port]; if (h && !admits(sh.s.h, h, ip, port)) bad(`curl: (28) Failed to connect to ${m[2]} port ${port}: Connection timed out`); if (!site) bad(`curl: (7) Failed to connect to ${m[2]} port ${port}: Connection refused`); sh.net.known.add(ip); const path = norm(m[4] || '/') + (/\/$/.test(m[4] || '/') && norm(m[4] || '/') !== '/' ? '/' : ''), form = {}; String(f.d === undefined ? '' : f.d).split('&').forEach(p => { const i = p.indexOf('='); if (i > 0) { try { form[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { form[p.slice(0, i)] = p.slice(i + 1); } } });
      const req = { path, method: f.X || (f.d !== undefined ? 'POST' : 'GET'), form, auth: f.u || '', cookie: f.b || '', header: f.H || '', query: m[5] || '' }, v = site[path] !== undefined ? site[path] : site[path + '/'] !== undefined ? { code: '301 Moved Permanently', head: ['Location: ' + path + '/'], body: `Moved to ${path}/\n` } : site[path.replace(/\/$/, '')]; let r = typeof v === 'function' ? v(req) : v; if (r === undefined) r = { code: '404 Not Found', body: '404 Not Found\n' }; if (typeof r === 'string') r = { body: r }; if (r.body && !r.body.endsWith('\n')) r.body += '\n';
      const hd = `HTTP/1.1 ${r.code || '200 OK'}\n` + [`Server: ${site.server || 'nginx'}`].concat(site.head || [], r.head || []).join('\n') + '\n'; sh.did.push({ cmd: 'http', args: [req.method, ip, port, path], out: r.body || '', err: '', host: h, user: '', code: r.code || '200 OK' }); if (f.I) return hd; const body = r.body || ''; if (f.o || f.O) { const nm = f.o || path.split('/').pop(); sh.s.h.put(sh.path(nm), { t: body, own: sh.s.u, mode: '644' }); return `Saved ${Eng.utf8(body).length} bytes to ${nm}`; } return (f.i || f.v ? hd + '\n' : '') + body;
    },
    dig(sh, a) { let type = 'A', name = null, short = false; a.forEach(x => { if (x === '+short') short = true; else if (x[0] === '@' || x[0] === '+') return; else if (/^(A|AAAA|MX|TXT|NS|CNAME|ANY)$/i.test(x)) type = x.toUpperCase(); else name = x.toLowerCase().replace(/\.$/, ''); }); if (!name) bad('dig: give a name. Example: dig TXT example.test'); const z = sh.net.dns[name], L = z ? (type === 'ANY' ? Object.entries(z).flatMap(([t, v]) => v.map(q => [t, q])) : (z[type] || []).map(q => [type, q])) : [], q = (t, v) => t === 'TXT' ? `"${v}"` : v; if (short) return L.map(([t, v]) => q(t, v)).join('\n'); return `;; ->>HEADER<<- opcode: QUERY, status: ${z ? 'NOERROR' : 'NXDOMAIN'}\n;; QUESTION SECTION:\n;${name}.  IN  ${type}\n` + (L.length ? '\n;; ANSWER SECTION:\n' + L.map(([t, v]) => `${name}.  3600  IN  ${t}  ${q(t, v)}`).join('\n') : '\n;; no answer: this record does not exist'); },
    ps(sh) { return 'USER       PID %CPU %MEM START  COMMAND\n' + sh.s.h.procs.map(p => `${p.u.padEnd(9)} ${String(p.pid).padStart(4)} ${String(p.cpu === undefined ? '0.0' : p.cpu).padStart(4)}  ${p.mem || '0.3'} ${(p.at || '08:00').padEnd(6)} ${p.cmd}`).join('\n'); },
    ss(sh, a) { const f = a.join(''), li = f.includes('l'); return 'State  Local Address:Port    Peer Address:Port     Process\n' + sh.s.h.conns.filter(c => li ? c.st === 'LISTEN' : c.st !== 'LISTEN').map(c => `${(c.st === 'LISTEN' ? 'LISTEN' : 'ESTAB').padEnd(6)} ${c.me.padEnd(21)} ${c.peer.padEnd(21)} users:(("${c.prog}",pid=${c.pid}))`).join('\n'); },
    kill(sh, a) { const p = +(a.filter(x => x[0] !== '-')[0] || NaN); if (!p) bad('kill: usage: kill pid'); const h = sh.s.h, pr = h.procs.find(x => x.pid === p); if (!pr) bad(`bash: kill: (${p}) - No such process`); if (sh.s.u !== 'root' && pr.u !== sh.s.u) bad(`bash: kill: (${p}) - Operation not permitted`); h.procs = h.procs.filter(x => x !== pr); h.conns = h.conns.filter(c => c.pid !== p); if (h.onKill) { const m = h.onKill(pr); if (m) return m; } return ''; },
    crontab(sh, a) { const { f } = opts('crontab', a, 'lr', 'u'), u = f.u || sh.s.u, h = sh.s.h; if (f.u && f.u !== sh.s.u) root(sh, 'must be privileged to use -u'); if (!h.cron[u]) bad(`no crontab for ${u}`); if (f.r) { delete h.cron[u]; return ''; } if (f.l) return h.cron[u]; return bad('crontab: use -l to list or -r to remove'); },
    ufw(sh, a) {
      root(sh, 'ERROR: You need to be root to run this script'); const h = sh.s.h, t = a.slice(), force = t[0] === '--force' && !!t.shift(), c = t[0], done = m => { const n = h.onFw ? h.onFw() : ''; return n ? m + '\n' + n : m; };
      if (c === 'status') { const how = t[1]; if (how && !/^(verbose|numbered)$/.test(how)) bad('ERROR: Invalid syntax. Try: sudo ufw status verbose'); const nr = how === 'numbered', gap = nr ? '     ' : ''; return `Status: active\n${how === 'verbose' ? `Default: ${h.fwIn} (incoming), ${h.fwOut} (outgoing)\n` : ''}` + (h.fw.length ? `\n${gap}${'To'.padEnd(10)} ${'Action'.padEnd(9)} From\n` + h.fw.map((r, i) => (nr ? `[${String(i + 1).padStart(2)}] ` : '') + fwRow(r, !!how)).join('\n') : 'No rules yet'); }
      if (c === 'enable' || c === 'reload') return 'Firewall is active and enabled on system startup'; if (c === 'disable' || c === 'reset') bad('This practice firewall stays on. Fix the rules instead of taking down the wall.');
      if (c === 'default') { const m = /^(allow|deny|reject)(?: (incoming|outgoing))?$/.exec(t.slice(1).join(' ')); if (!m) bad('ERROR: Invalid syntax. Try: sudo ufw default deny incoming'); const way = m[2] || 'incoming'; h[way === 'incoming' ? 'fwIn' : 'fwOut'] = m[1]; return done(`Default ${way} policy changed to '${m[1]}'\n(be sure to update your rules accordingly)`); }
      if (c === 'delete') {
        const byNo = /^\d+$/.test(t[1] || '') && t.length === 2, want = byNo ? null : fwRule(t.slice(1)), r = byNo ? h.fw[+t[1] - 1] : h.fw.find(q => q.act === want.act && alike(q, want)); if (!r) bad(byNo ? `ERROR: Could not find rule '${t[1]}'` : 'Could not delete non-existent rule\nWrite it the way the list shows it, or use its number.');
        const go = () => { h.fw = h.fw.filter(q => q !== r); return done('Rule deleted'); }; if (!byNo || force) return go(); sh.ask = { text: 'Proceed with operation (y|n)? ', cb: x => /^y(es)?$/i.test(x.trim()) ? go() : 'Aborted' }; return `Deleting:\n ${fwText(r)}`;
      }
      let at = null; if (c === 'insert') { at = +t[1]; if (!(at >= 1 && at <= Math.max(1, h.fw.length))) bad(`ERROR: Invalid position '${t[1] || ''}'`); t.splice(0, 2); } else if (c === 'prepend') { at = 1; t.shift(); }
      if (!t.length) bad('ERROR: not enough args. Try: sudo ufw status verbose, or man ufw'); const r = fwRule(t), old = h.fw.find(q => alike(q, r)); if (old && old.act === r.act) return `Skipping ${at ? 'inserting' : 'adding'} existing rule${at ? '\nIt is already in the list. To move it, delete it first.' : ''}`; if (old) { old.act = r.act; return done('Rule updated'); }
      if (at) h.fw.splice(at - 1, 0, r); else h.fw.push(r); return done(at ? 'Rule inserted' : 'Rule added');
    },
    john(sh, a) {
      const { f, rest } = opts('john', a, '', '', { wordlist: 'w', format: 'f', show: 's' }); if (!rest[0]) bad('Usage: john --wordlist=words.txt hashes.txt'); if (f.f && !/^raw-sha256$/i.test(f.f)) bad(`Unknown ciphertext format name requested: ${f.f}`); const H = lines(sh.node('john', rest[0], 'file').n.t).map(l => l.split(':')).filter(x => /^[0-9a-f]{64}$/.test(x[1] || '')); if (!H.length) bad('No password hashes loaded (see FAQ)');
      if (f.s) { const P = sh.pot || {}, d = H.filter(x => P[x[1]]); return d.map(x => `${x[0]}:${P[x[1]]}`).concat(['', `${d.length} password hashes cracked, ${H.length - d.length} left`]).join('\n'); } if (!f.w || f.w === true) bad('Give it a word list: john --wordlist=words.txt hashes.txt'); const W = lines(sh.node('john', f.w, 'file').n.t); sh.pot = sh.pot || {}; const got = []; W.forEach(w => { const d = Eng.sha256(w); H.forEach(x => { if (x[1] === d) { sh.pot[d] = w; got.push(`${w.padEnd(16)} (${x[0]})`); } }); });
      return `Loaded ${H.length} password hashes with no different salts (Raw-SHA256)\n${got.join('\n')}${got.length ? '\n' : ''}${got.length}g DONE. ${W.length} words tried. Session completed.`;
    },
    tcpdump(sh, a) {
      let file = null, txt = false, port = null, hst = null; for (let i = 0; i < a.length; i++) { const x = a[i]; if (/^-[nAqvX]*r$/.test(x)) { if (/A/.test(x)) txt = true; file = a[++i]; } else if (/^-[nqv]*A[nqv]*$/.test(x)) txt = true; else if (/^-[nqv]+$/.test(x) || x === 'and' || x === 'tcp') continue; else if (x === 'port') port = +a[++i]; else if (x === 'host') hst = a[++i]; else bad(`tcpdump: did not understand '${x}'. Try: tcpdump -A -r capture.pcap port 80`); }
      if (!file) bad('tcpdump: this practice shell only reads saved captures. Try: tcpdump -r capture.pcap'); const { n } = sh.node('tcpdump', file, 'file'); if (!n.pk) bad(`tcpdump: ${file}: unknown file format`); return n.pk.filter(p => (!port || p.sp === port || p.dp === port) && (!hst || p.s === hst || p.d === hst)).map(p => `${p.t} IP ${p.s}.${p.sp} > ${p.d}.${p.dp}: Flags [${p.fl || 'P.'}], length ${(p.data || '').length}${txt && p.data ? '\n' + p.data : ''}`).join('\n');
    },
    git(sh, a) {
      const h = sh.s.h, R = h.repo; if (!R || !(sh.s.cwd === R.path || sh.s.cwd.startsWith(R.path + '/'))) bad('fatal: not a git repository (or any of the parent directories): .git'); const c = a[0];
      if (c === 'status') return 'On branch main\nnothing to commit, working tree clean'; if (c === 'log') { const one = a.includes('--oneline'), p = a.includes('-p'); return R.log.map(k => one ? `${k.id} ${k.msg}` : `commit ${k.id}\nAuthor: ${k.who}\nDate:   ${k.when}\n\n    ${k.msg}\n${p ? '\n' + k.diff + '\n' : ''}`).join('\n'); }
      if (c === 'show') { const k = a[1] ? R.log.find(x => x.id.startsWith(a[1])) : R.log[0]; if (!k) bad(`fatal: ambiguous argument '${a[1]}': unknown revision`); return `commit ${k.id}\nAuthor: ${k.who}\nDate:   ${k.when}\n\n    ${k.msg}\n\n${k.diff}`; } return bad(`git: this practice shell knows log, show and status, not '${c || ''}'`);
    },
    submit(sh, a) { const v = a.join(' ').trim(); if (!v) bad('Usage: submit your-answer'); sh.answers.push(v); return ''; }
  };
  window.Sh = { Shell, Net, Host, MAN, CMD, lex, norm, opens, within };
})();
