/* Boot camp: six short coding drills for people who have never written a line. Optional. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');
  const RANGE = 'Your own training range';

  mission({
    id: '1', name: 'Names', ch: 8, lvl: 1, pay: 30, client: RANGE, fixed: true,
    story: 'Welcome to the training range: a row of locked doors and nobody to annoy. Everything a security program does starts with remembering a value and using it.',
    learn: [
      { h: 'Code runs top to bottom', p: 'A program is a list of instructions. Python does the first line, then the second, and so on. Nothing happens until you press **Run**, and you cannot break anything here.' },
      { h: 'A variable is a labelled box', p: '`door = "office"` puts the text `office` in a box named `door`. From then on, the word `door` means whatever is in the box. The `=` sign means "put this in", not "is equal to".', code: 'door = "office"\nprint(door)' },
      { h: 'You can change what is inside', p: 'Give the box a new value and the old one is gone. The same line of code now does something different.', code: 'door = "office"\nunlock(door)   # opens the office\ndoor = "lab"\nunlock(door)   # opens the lab' },
      { h: 'Quotes matter', p: '`"lab"` in quotes is text. `lab` without quotes is the name of a box. If you forget the quotes, Python looks for a box called lab and tells you it cannot find one.' }
    ],
    task: 'Unlock three doors: `office`, `lab` and `vault`. The office is done for you. Change what is in `door`, then unlock again.',
    tools: { unlock: { sig: 'unlock(door)', doc: 'Unlocks the door with that name.', fn: (w, d) => { S(d, 'unlock', 'the name of a door'); if (!w.get(d)) { w.say('office', 'NO SUCH DOOR', 'coral'); return null; } w.go(d); w.set(d, { sprite: 'opendoor' }); w.say(d, 'CLICK', 'mint'); w.d.open[d] = 1; return null; } } },
    setup: w => { w.d.open = {}; w.grid(['office', 'lab', 'vault'].map(n => ({ id: n, sprite: 'door', label: n, info: { door: n, state: 'locked' } })), 3); w.bot = { x: 20, y: 24 }; },
    starter: 'door = "office"\nunlock(door)\n\n# Put "lab" in door, then unlock it.\n# Then do the same with "vault".\n',
    hints: ['You need four more lines: change door, unlock, change door, unlock.', 'The first two are: door = "lab" and then unlock(door)'],
    solution: 'door = "office"\nunlock(door)\ndoor = "lab"\nunlock(door)\ndoor = "vault"\nunlock(door)',
    goals: w => [['Unlock the office', w.d.open.office], ['Unlock the lab', w.d.open.lab], ['Unlock the vault', w.d.open.vault]],
    win: 'Three doors, one variable. That is the first idea in every program ever written.',
    real: { cmd: 'python3 -c "door = \'lab\'; print(door)"', p: 'This is real Python. The same lines run on any computer with Python installed, which includes most Linux servers you will ever look after.', flip: 'Attackers write scripts for the same reason defenders do: a task done by hand is slow, and slow gets noticed.', ref: 'docs.python.org, "The Python Tutorial", section 3' },
    quiz: [
      { q: 'What does `door = "lab"` do?', a: ['Checks whether door equals lab', 'Puts the text lab in a box called door', 'Opens the lab'], c: 1, why: 'One equals sign stores a value. Checking uses two: `==`.' },
      { q: 'What goes wrong with `unlock(lab)` if you never made a variable called lab?', a: ['It unlocks the lab anyway', 'Python says it does not know the name lab', 'Nothing happens at all'], c: 1, why: 'Without quotes, lab is a name. Python looks for a box with that name and stops with a NameError.' }]
  });

  mission({
    id: '2', name: 'Text and numbers', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: 'The range has two servers, and their names follow a pattern: a city, a dash and a number. Real companies do this too, because nobody can remember random names.',
    learn: [
      { h: 'Two kinds of value', p: '`"7"` is text. `7` is a number. They look alike to you and completely different to Python. Text can be joined. Numbers can be counted.', code: 'print(7 + 1)       # 8\nprint("7" + "1")   # 71' },
      { h: 'Joining text', p: 'The `+` sign glues two pieces of text together. It adds nothing in between, so if you want a dash you have to put one in.', code: 'print("york" + "-" + "web")' },
      { h: 'Turning a number into text', p: 'You cannot glue text to a number directly. `str()` makes text out of a number first. `int()` goes the other way.', code: 'number = 7\nprint("york-" + str(number))\nprint(int("7") + 1)' },
      { h: 'Read your error messages', p: 'If you forget `str()`, Python stops and says it cannot join text and a number. An error is not a telling-off. It names the line and the problem, so read it before you change anything.' }
    ],
    task: 'The data holds a `city` and a `number`, for example `york` and `7`.\n1. `connect()` to the server called `york-7`, using your own data.\n2. `connect()` to the next one along, `york-8`.',
    vars: [['city', 'the first half of the name'], ['number', 'the second half, as a number']],
    tools: { connect: { sig: 'connect(host)', doc: 'Connects to the server with that name.', fn: (w, h) => { S(h, 'connect', 'a server name'); if (!w.get(h)) { w.d.miss = h; w.say('hub', 'NO ' + h, 'coral'); return null; } w.go(h); w.zap(h, 'mint'); w.badge(h, 'ok'); w.say(h, 'HELLO', 'mint'); w.d.ok[h] = 1; return null; } } },
    setup: w => { const c = w.pick(['york', 'leeds', 'derby', 'truro', 'perth']), n = w.int(2, 60); w.vars = { city: c, number: n }; w.d.ok = {}; w.d.want = [c + '-' + n, c + '-' + (n + 1)]; w.grid(w.d.want.map(h => ({ id: h, sprite: 'server', label: h, info: { name: h } })), 2, { hub: 1 }); w.hub({ info: { device: 'Range switch' } }); },
    starter: 'print(city, number)\n\n# host = ...\n# connect(host)\n',
    hints: ['Build the first name like this: host = city + "-" + str(number)', 'For the second one, add 1 before you turn it into text: str(number + 1)'],
    solution: 'host = city + "-" + str(number)\nconnect(host)\nnext_host = city + "-" + str(number + 1)\nconnect(next_host)',
    goals: w => [['Connect to the first server', w.d.ok[w.d.want[0]], w.d.miss ? `You tried "${w.d.miss}", which does not exist.` : ''], ['Connect to the next one', w.d.ok[w.d.want[1]]]],
    win: 'Two servers found from a pattern. Notice what you never did: type their names.',
    real: { cmd: 'for i in 7 8; do ssh york-$i uptime; done', p: 'Administrators build names from patterns all day long. This line does it in a Linux shell instead of Python.', flip: 'Patterns help attackers as well. If they learn that `york-7` exists, `york-8` is an easy guess. That is fine, as long as knowing the name is not what keeps it safe.', ref: 'docs.python.org, "Text Sequence Type: str"' },
    quiz: [
      { q: 'What does `"10" + "5"` give?', a: ['15', '"105"', 'An error'], c: 1, why: 'Both are text, so they are glued together.' },
      { q: 'Why does `"port " + 22` fail?', a: ['22 is a bad port', 'You cannot join text and a number', 'The space is not allowed'], c: 1, why: 'Write `"port " + str(22)`, or use an f-string: `f"port {22}"`.' }]
  });

  mission({
    id: '3', name: 'Decisions', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: 'The range computer counts wrong passwords. You decide what happens next, and the right answer depends on the number.',
    learn: [
      { h: 'If', p: '`if` asks a question with a yes or no answer. The indented lines below it run only when the answer is yes.', pre: 'fails = 7', code: 'if fails >= 5:\n    print("too many")' },
      { h: 'Ways to compare', p: '`==` equal, `!=` not equal, `<` less than, `>` more than, `<=` up to and including, `>=` at least. The answer is always `True` or `False`.', code: 'print(3 >= 5)\nprint("root" == "root")' },
      { h: 'Otherwise', p: '`elif` means "otherwise, if". `else` means "in every other case". Python goes down the list and takes the **first** one that is true, so order matters.', code: 'if fails >= 5:\n    print("lock")\nelif fails >= 3:\n    print("warn")\nelse:\n    print("fine")' },
      { h: 'The edges are where bugs live', p: 'If the rule says "5 or more", test it with exactly 5. Writing `>` where you meant `>=` is one of the most common mistakes in security code.' }
    ],
    task: '`fails` holds the number of wrong passwords.\n5 or more: `lock()`.\n3 or 4: `warn()`.\nFewer than 3: `welcome()`.\nCall exactly one of them.',
    vars: [['fails', 'how many wrong passwords']],
    tools: ['lock', 'warn', 'welcome'].reduce((T, n) => { T[n] = { sig: n + '()', doc: { lock: 'Locks the account.', warn: 'Shows a warning.', welcome: 'Lets the person in.' }[n], fn: w => { w.d.did.push(n); w.go('pc'); w.say('pc', { lock: 'LOCKED', warn: 'CAREFUL', welcome: 'WELCOME' }[n], { lock: 'coral', warn: 'yellow', welcome: 'mint' }[n]); w.badge('pc', { lock: 'lock', warn: 'warn', welcome: 'ok' }[n]); return null; } }; return T; }, {}),
    setup: w => { const f = w.pick([0, 1, 2, 3, 4, 5, 6, 9]); w.vars = { fails: f }; w.d.did = []; w.d.want = f >= 5 ? 'lock' : f >= 3 ? 'warn' : 'welcome'; w.add({ id: 'user', x: 60, y: 62, sprite: 'user', label: f + ' WRONG', info: { wrong_passwords: f } }); w.add({ id: 'pc', x: 140, y: 62, sprite: 'pc', label: 'LOGIN' }); w.links.push({ a: 'user', b: 'pc', h: 1 }); },
    starter: 'print(fails)\n\n# fails 5 or more: lock()\n# fails 3 or 4: warn()\n# fewer than 3: welcome()\n',
    hints: ['After the if block, add: elif fails >= 3:', 'Finish with else: and welcome() under it. Remember the 4 spaces.'],
    solution: 'if fails >= 5:\n    lock()\nelif fails >= 3:\n    warn()\nelse:\n    welcome()',
    goals: w => [['Do the right thing for this number', w.d.did.includes(w.d.want), w.d.did.length ? `With ${w.vars.fails} wrong passwords the answer is ${w.d.want}().` : 'Nothing was called.'], ['Do only one thing', w.d.did.length === 1]],
    win: 'One question, three answers. Firewalls, spam filters and door locks are long lists of exactly this.',
    real: { cmd: 'if int(fails) >= 5: lock_account(user)', p: 'Nearly every login system contains a line like this. The interesting decisions are how high the number is and how long the lock lasts.', flip: 'A lock can be abused. Someone who types wrong passwords on purpose can lock *you* out. Later on you will see gentler defences, such as slowing down instead of locking.', ref: 'docs.python.org, "if Statements"; OWASP Authentication Cheat Sheet' },
    quiz: [
      { q: 'fails is 5. Which test is True?', a: ['fails > 5', 'fails >= 5', 'fails < 5'], c: 1, why: '5 is not more than 5, but it is "more than or equal to" 5.' },
      { q: 'In an if / elif / else chain, how many branches run?', a: ['All that are true', 'Only the first one that is true', 'Always the last one'], c: 1, why: 'Python takes the first match and skips the rest. That is why the strictest rule usually goes first.' }]
  });

  mission({
    id: '4', name: 'Again and again', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: 'End of the day. Every door on the range has to be locked, and tomorrow there will be more doors.',
    learn: [
      { h: 'A list', p: 'A **list** keeps many values in order, in square brackets. This one holds three door names.', code: 'doors = ["office", "lab", "vault"]\nprint(len(doors))   # 3' },
      { h: 'For each one', p: 'A **for loop** takes the values one at a time. Each time round, the name after `for` holds the next value.', code: 'for door in doors:\n    print(door)' },
      { h: 'The indent shows what repeats', p: 'Lines that are pushed in by 4 spaces belong to the loop and run every time. The first line that is not pushed in runs once, when the loop has finished.', code: 'for door in doors:\n    print("locking", door)\nprint("done")' },
      { h: 'Why this is the big one', p: 'Three doors or three thousand, the code stays the same. That is the whole reason security people learn to program: networks are too big to check by hand.' }
    ],
    task: 'Lock every door in `doors`. When all of them are locked, call `lights_off()` **once**.',
    vars: [['doors', 'the names of all the doors']],
    tools: {
      lock: { sig: 'lock(door)', doc: 'Locks one door.', fn: (w, d) => { S(d, 'lock', 'the name of a door'); if (!w.get(d)) return null; w.go(d); w.set(d, { sprite: 'door' }); w.badge(d, 'lock'); w.d.shut[d] = 1; return null; } },
      lights_off: { sig: 'lights_off()', doc: 'Switches off the lights. Do this last.', fn: w => { w.d.off++; if (Object.keys(w.d.shut).length < w.vars.doors.length) w.lose('The lights went out while a door was still open. Is lights_off() inside the loop? It should sit under it, with no spaces in front.'); else w.ents.forEach(e => w.set(e.id, { dim: true })); return null; } }
    },
    setup: w => { const d = w.sample(['office', 'lab', 'vault', 'attic', 'store', 'dock', 'cellar', 'plant', 'garage'], w.int(5, 8)); w.vars = { doors: d }; w.d.shut = {}; w.d.off = 0; w.grid(d.map(n => ({ id: n, sprite: 'opendoor', label: n, info: { door: n } })), 4); w.bot = { x: 100, y: 12 }; },
    starter: 'for door in doors:\n    print(door)\n',
    hints: ['Swap print for lock. Keep the 4 spaces in front.', 'lights_off() goes on a new line with no spaces in front, so it runs after the loop.'],
    solution: 'for door in doors:\n    lock(door)\nlights_off()',
    goals: w => [['Lock every door', w.vars.doors.every(d => w.d.shut[d])], ['Lights off once, at the end', w.d.off === 1]],
    win: 'You wrote one lock line and it ran for every door. You are automating now.',
    real: { cmd: 'for host in hosts: run(host, "apt upgrade")', p: 'Swap the doors for servers and this is how updates reach a thousand machines on a Tuesday night.', flip: 'Loops cut both ways. An attacker with a loop can try your login page ten thousand times before lunch, so defences have to assume a program is on the other side.', ref: 'docs.python.org, "for Statements"' },
    quiz: [
      { q: 'A list holds 6 names. How many times does the indented line in the loop run?', a: ['Once', '6 times', '7 times'], c: 1, why: 'Once for each value in the list.' },
      { q: 'How do you make a line run after the loop instead of inside it?', a: ['Put it above the loop', 'Remove the spaces in front of it', 'Add a # in front'], c: 1, why: 'The indent decides what belongs to the loop.' }]
  });

  mission({
    id: '5', name: 'Who gets in', ch: 8, lvl: 2, pay: 40, client: RANGE,
    story: 'There is a queue at the range door. You have the staff list. Put a loop and an if together and you have built an access control system.',
    learn: [
      { h: 'Is it in the list?', p: '`in` checks whether a list contains a value. The answer is True or False, so it fits straight into an `if`.', code: 'staff = ["ana", "bo"]\nprint("ana" in staff)\nprint("zed" in staff)' },
      { h: 'An if inside a loop', p: 'The loop goes through the queue. The if decides about each person. Each step inwards adds 4 more spaces.', code: 'for badge in queue:\n    if badge in staff:\n        print("in:", badge)' },
      { h: 'Count as you go', p: 'Start a number at 0 before the loop and add to it inside. `total += 1` is short for `total = total + 1`.', code: 'total = 0\nfor badge in queue:\n    total += 1\nprint(total)' },
      { h: 'Lists of who may, not who may not', p: 'You check whether someone is **on** the staff list. Everyone else is refused. This is an **allow list**, and it is safer than a list of banned people, because it also stops strangers you have never heard of.' }
    ],
    task: 'Go through `queue`. If a badge is in `staff`, `let_in()` that badge. If not, `turn_away()`. At the end, call `write_log()` with the number of people you turned away.',
    vars: [['queue', 'the badges waiting at the door, in order'], ['staff', 'the badges that may enter']],
    tools: {
      let_in: { sig: 'let_in(badge)', doc: 'Opens the door for one badge.', fn: (w, b) => { S(b, 'let_in', 'a badge'); if (!w.get(b)) return null; w.go(b); w.d.a[b] = 'in'; const ok = w.vars.staff.includes(b); w.badge(b, ok ? 'ok' : 'bad'); if (!ok) w.lose(`${b} is not on the staff list, and you let them in.`); return null; } },
      turn_away: { sig: 'turn_away(badge)', doc: 'Keeps the door shut.', fn: (w, b) => { S(b, 'turn_away', 'a badge'); if (!w.get(b)) return null; w.go(b); w.d.a[b] = 'out'; const ok = !w.vars.staff.includes(b); w.badge(b, ok ? 'no' : 'bad'); if (!ok) w.lose(`${b} works here. You left them out in the rain.`); return null; } },
      write_log: { sig: 'write_log(count)', doc: 'Writes the number of refusals in the log book.', fn: (w, n) => { Eng.need(n, 'number', 'write_log', 'a number'); w.d.log.push(n); w.say('hub', 'LOGGED ' + n, 'yellow'); return null; } }
    },
    setup: w => { const n = w.shuffle(['ana', 'bo', 'cyd', 'dev', 'eli', 'fay', 'gus', 'hal', 'ivy', 'jo']), k = w.int(4, 6); w.vars = { queue: w.shuffle(n.slice(0, k).concat(n.slice(7))), staff: n.slice(0, 7) }; w.d.a = {}; w.d.log = []; w.grid(w.vars.queue.map(q => ({ id: q, sprite: 'user', label: q, info: { badge: q } })), 5, { hub: 1 }); w.hub({ sprite: 'door', info: { door: 'Range entrance' } }, []); },
    starter: 'away = 0\n\nfor badge in queue:\n    print(badge)\n    # let them in, or turn them away\n\n# write the log here\n',
    hints: ['Inside the loop: if badge in staff: then let_in(badge). Then else: and turn_away(badge).', 'Under turn_away(badge), at the same indent, add: away += 1', 'After the loop, with no spaces in front: write_log(away)'],
    solution: 'away = 0\nfor badge in queue:\n    if badge in staff:\n        let_in(badge)\n    else:\n        turn_away(badge)\n        away += 1\nwrite_log(away)',
    goals: w => [['Decide about everyone', w.vars.queue.every(b => w.d.a[b])], ['Log the right number', w.d.log.length === 1 && w.d.log[0] === w.vars.queue.filter(b => !w.vars.staff.includes(b)).length, w.d.log.length > 1 ? 'You wrote the log more than once. Is write_log() inside the loop?' : w.d.log.length ? `You logged ${w.d.log[0]}.` : 'Nothing was logged.']],
    win: 'Staff are in, strangers are out, and there is a record of it. That is access control and logging in eight lines.',
    real: { cmd: 'if user not in allowed_users: return 403', p: 'Web servers answer with code **403** when they know who you are and still will not let you in. Real systems log the refusal too.', flip: 'Those refusals are worth reading. One is a typo. Forty from the same badge in a minute is somebody trying doors.', ref: 'CIS Control 6 (Access Control Management); RFC 9110, status 403' },
    quiz: [
      { q: 'Why is an allow list safer than a ban list?', a: ['It is shorter', 'It also stops people you have never heard of', 'It runs faster'], c: 1, why: 'A ban list only stops the ones you already know are bad.' },
      { q: 'What does `away += 1` do?', a: ['Checks if away is 1', 'Adds one to away', 'Sets away to 1'], c: 1, why: 'It takes the old value, adds one and stores the result.' }]
  });

  mission({
    id: '6', name: 'Your own tools', ch: 8, lvl: 2, pay: 50, client: RANGE,
    story: 'So far you have used tools that other people made. For the last drill you write one, and the range alarm system will call it for every door.',
    learn: [
      { h: 'Records with named parts', p: 'A **dict** stores values under names. You read one with square brackets and the name in quotes. Real log entries, packets and users nearly always look like this.', code: 'door = {"name": "lab", "locked": True, "camera": False}\nprint(door["name"])\nprint(door["locked"])' },
      { h: 'Make a function', p: '`def` creates a tool of your own. The name in the brackets is what it will be given. `return` hands back the answer.', code: 'def double(n):\n    return n * 2\n\nprint(double(21))' },
      { h: 'And, or, not', p: '`and` needs both to be true. `or` needs at least one. `not` turns the answer round.', pre: 'door = {"locked": True, "camera": False}', code: 'if door["locked"] and door["camera"]:\n    print("both")\nif not door["camera"]:\n    print("nobody is watching")' },
      { h: 'Somebody else presses the button', p: 'When a contract asks you to write a function, you only define it. The system calls it later, many times, with data you have never seen. Your job is to be right every time.' }
    ],
    task: 'Write `safe(door)`. It returns True only when the door is `"locked"` **and** has a working `"camera"`. There is one exception: a door whose `"name"` is `"fire exit"` must never be locked, so it is safe only when it is **not** locked.',
    tools: {}, defs: [['safe(door)', 'You write this. Each door has "name", "locked" and "camera".']],
    setup: w => {
      const D = [['office', 1, 1], ['lab', 1, 0], ['vault', 0, 1], ['attic', 0, 0], ['store', 1, 1], ['dock', 0, 1], ['fire exit', 0, w.int(0, 1)], ['fire exit', 1, 1]].map(([name, l, c], i) => ({ id: i, name, locked: !!l, camera: !!c })); w.d.list = w.shuffle(D); w.d.right = 0;
      w.grid(w.d.list.map(d => ({ id: d.id, sprite: d.name === 'fire exit' ? 'opendoor' : 'door', label: d.name === 'fire exit' ? 'exit' : d.name, info: { name: d.name, locked: d.locked, camera: d.camera } })), 4);
    },
    after: function* (w, call) { for (const d of w.d.list) { w.go(d.id); const r = yield* call('safe', [{ name: d.name, locked: d.locked, camera: d.camera }]); if (w.fail) return; const want = d.name === 'fire exit' ? !d.locked : d.locked && d.camera, ok = r === want; w.badge(d.id, ok ? 'ok' : 'bad'); w.say(d.id, r === true ? 'SAFE' : r === false ? 'ALARM' : 'NO ANSWER', ok ? 'mint' : 'coral'); if (ok) w.d.right++; else if (!w.d.why) w.d.why = `For ${JSON.stringify({ name: d.name, locked: d.locked, camera: d.camera })} the answer is ${want ? 'True' : 'False'}, and yours was ${r === true ? 'True' : r === false ? 'False' : 'not True or False'}.`; yield { tool: 'door' }; } },
    starter: 'def safe(door):\n    # use door["name"], door["locked"] and door["camera"]\n    return True\n',
    hints: ['Deal with the exception first: if door["name"] == "fire exit":', 'Inside that if: return not door["locked"]', 'Then the normal rule: return door["locked"] and door["camera"]'],
    solution: 'def safe(door):\n    if door["name"] == "fire exit":\n        return not door["locked"]\n    return door["locked"] and door["camera"]',
    goals: w => [['Be right about all 8 doors', w.d.right === 8, w.d.why || '']],
    win: 'You built a tool, and a system you never saw used it eight times. You are ready for real clients. Contract A is waiting.',
    real: { cmd: 'def is_compliant(server): return server["patched"] and server["encrypted"]', p: 'Security teams call this **policy as code**: the rule lives in a small function, and it runs against every machine, every hour.', flip: 'Rules that forget people get switched off. A locked fire exit is secure and deadly. Good security keeps the building usable.', ref: 'docs.python.org, "Defining Functions" and "Dictionaries"' },
    quiz: [
      { q: 'What does `return` do?', a: ['Starts the function again', 'Hands an answer back and leaves the function', 'Prints to the screen'], c: 1, why: 'Lines after a return that has run are never reached.' },
      { q: 'locked is True and camera is False. What is `locked and camera`?', a: ['True', 'False', 'An error'], c: 1, why: '`and` is only true when both sides are true.' }]
  });
})();
