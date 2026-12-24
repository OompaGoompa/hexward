/* Boot camp: six short coding drills for people who have never written a line. Optional. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');
  const RANGE = 'Your own training range';

  mission({
    id: '1', name: 'Names', ch: 8, lvl: 1, pay: 30, client: RANGE, fixed: true,
    story: "The training room has three locked doors. You’ll write a short program to open the office, the lab and the vault.",
    learn: [
      { h: "Read the code in order", p: "Hexward runs your code one line at a time, starting at the top. A line that starts with `#` is a comment. It gives you a tip and the computer skips it.", code: "# This is a comment\nprint(\"Ready\")" },
      { h: "Give a value a name", p: "A variable is a name for a value. `door = \"office\"` saves the text `\"office\"` as `door`. The next line uses `print` to show that value. Run the example and look for `office`.", code: "door = \"office\"\nprint(door)" },
      { h: "Use the value", p: "`unlock(door)` tells the game to open the door named by the variable. The first two lines open the office. The next two change the name and open the lab. Tap **Run**. Look for `CLICK` beside both door names.", code: "door = \"office\"\nunlock(door)\ndoor = \"lab\"\nunlock(door)" },
      { h: "Try a different door", p: "Tap **Edit** and change `\"lab\"` to `\"vault\"`. Keep the quotes around the name. Tap **Run**. Which door opens? This example is for practice. Tap **Start** to work on all three doors.", code: "door = \"lab\"\nunlock(door)" }
    ],
    task: "Open all three doors.\n1. Tap **Code**. Keep the first two lines. They open the office when you tap **Run**.\n2. On a new line, type `door = \"lab\"`. On the next line, type `unlock(door)`.\n3. Repeat those two lines for `\"vault\"`. Tap **Run**.",
    tools: { unlock: { sig: 'unlock(door)', doc: 'Unlocks the door with that name.', fn: (w, d) => { S(d, 'unlock', 'the name of a door'); if (!w.get(d)) { w.say('office', 'NO SUCH DOOR', 'coral'); return null; } w.go(d); w.set(d, { sprite: 'opendoor' }); w.say(d, 'CLICK', 'mint'); w.d.open[d] = 1; return null; } } },
    setup: w => { w.d.open = {}; w.grid(['office', 'lab', 'vault'].map(n => ({ id: n, sprite: 'door', label: n, info: { door: n, state: 'locked' } })), 3); w.bot = { x: 20, y: 24 }; },
    starter: "door = \"office\"\nunlock(door)\n\n# Add two lines for the lab.\n# Then add two for the vault.\n",
    hints: ["Start each new line at the left edge. A line that starts with `#` is a note, so put your code on a separate line.", "Use quotes for text like `\"lab\"`. Leave the variable name in `unlock(door)` without quotes.", "For the last door, type `door = \"vault\"` and then `unlock(door)` on the next line."],
    solution: 'door = "office"\nunlock(door)\ndoor = "lab"\nunlock(door)\ndoor = "vault"\nunlock(door)',
    goals: w => [['Unlock the office', w.d.open.office], ['Unlock the lab', w.d.open.lab], ['Unlock the vault', w.d.open.vault]],
    win: "You opened all three doors. Each call to `unlock(door)` used the value of `door` at that moment.",
    real: { cmd: "door = \"lab\"\nprint(door)", p: "Run these two lines in Python 3. You’ll see `lab`. The game supplies `unlock` to animate the doors. Standard Python provides `print`.", flip: "If a name is misspelled, check the value before using it. Printing a non-sensitive test value can help you spot a typo.", ref: "Python tutorial, section 3, Using Python as a Calculator" },
    quiz: [
      { q: "What does `door = \"lab\"` do?", a: ["Checks whether the door is open", "Saves the text \"lab\" as door", "Unlocks the lab"], c: 1, why: "A single `=` assigns a value. Calling `unlock(door)` uses that value." },
      { q: "Why does `unlock(lab)` fail if you never defined `lab`?", a: ["The door is already open", "Python looks for a variable called lab", "The lab needs a number"], c: 1, why: "Quotes make `\"lab\"` text. Without them Python looks for a variable named `lab`." }
    ]
  });

  mission({
    id: '2', name: 'Text and numbers', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "Two servers need a connection. Their names share a city and end in consecutive numbers. Build both names from the values the game gives you.",
    learn: [
      { h: "Numbers and text", p: "`7` is a number. `\"7\"` is text, also called a string. The `+` sign adds numbers but joins strings. Run the example to compare `8` with `71`.", code: "print(7 + 1)\nprint(\"7\" + \"1\")" },
      { h: "Add the dash", p: "The game uses a dash between the city and the number. Include `\"-\"` when you join the parts. This example prints `york-7`.", code: "print(\"york\" + \"-\" + \"7\")" },
      { h: "Convert a number to text", p: "`str(number)` converts a number to text so you can join it to a city name. Here `number` is 7. Your task may use different values.", code: "number = 7\nprint(\"york-\" + str(number))" },
      { h: "Find the next number", p: "Add 1 **before** converting to text. If `number` is 7, `str(number + 1)` gives you `\"8\"`. Try changing 7 to 9 and run the example again.", code: "number = 7\nprint(str(number + 1))" }
    ],
    task: "Connect to both servers.\n1. In **Code**, use `city`, `\"-\"` and `str(number)` to build the first name. Save it as `host`.\n2. Add `connect(host)` on a new line.\n3. Build the second name with `number + 1` and connect again. Tap **Run**.",
    vars: [['city', 'the first half of the name'], ['number', 'the starting number']],
    tools: { connect: { sig: 'connect(host)', doc: 'Connects to the server with that name.', fn: (w, h) => { S(h, 'connect', 'a server name'); if (!w.get(h)) { w.d.miss = h; w.say('hub', 'NO ' + h, 'coral'); return null; } w.go(h); w.zap(h, 'mint'); w.badge(h, 'ok'); w.say(h, 'HELLO', 'mint'); w.d.ok[h] = 1; return null; } } },
    setup: w => { const c = w.pick(['york', 'leeds', 'derby', 'truro', 'perth']), n = w.int(2, 60); w.vars = { city: c, number: n }; w.d.ok = {}; w.d.want = [c + '-' + n, c + '-' + (n + 1)]; w.grid(w.d.want.map(h => ({ id: h, sprite: 'server', label: h, info: { name: h } })), 2, { hub: 1 }); w.hub({ info: { device: 'Range switch' } }); },
    starter: "print(city, number)\n\n# Build the first name and connect.\n\n# Add 1 to the number and repeat.\n",
    hints: ["Tap **Run**, then **Output** to see the city and number. For example, `york` and `7` give `york-7` and `york-8`.", "For the first server, type `host = city + \"-\" + str(number)`. Then call `connect(host)`.", "You can reuse `host`. Change `str(number)` to `str(number + 1)` in the second assignment. Call `connect(host)` again."],
    solution: 'host = city + "-" + str(number)\nconnect(host)\nnext_host = city + "-" + str(number + 1)\nconnect(next_host)',
    goals: w => [['Connect to the first server', w.d.ok[w.d.want[0]], w.d.miss ? `You tried "${w.d.miss}", which does not exist.` : ''], ['Connect to the next one', w.d.ok[w.d.want[1]]]],
    win: "You used the city and number to build both names. The same code can now handle a different city or starting number.",
    real: { cmd: "city = \"york\"\nfor number in [7, 8]:\n    print(city + \"-\" + str(number))", p: "Run this Python example to display two server names. Each name has a city, a dash and a number. The code only prints text.", flip: "Consistent names make it easier to check that a device list is complete. Knowing a device’s name does not give someone access.", ref: "Python tutorial, sections 3 and 4, Text and for Statements" },
    quiz: [
      { q: "What is `\"10\" + \"5\"`?", a: ["15", "\"105\"", "An error"], c: 1, why: "The quotes make both values text, so `+` joins them." },
      { q: "Why does `\"port \" + 22` fail?", a: ["The number is too large", "One value is text and the other is a number", "The space is invalid"], c: 1, why: "Convert the number to text first with `\"port \" + str(22)`." }
    ]
  });

  mission({
    id: '3', name: 'Decisions', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "The practice login screen counts failed sign-ins. Write a rule that chooses one response based on that count.",
    learn: [
      { h: "Test a condition", p: "`if` checks whether a condition is true. End the condition with a colon. Indent the next line by four spaces so it runs only when the condition is true.", pre: "fails = 7", code: "if fails >= 5:\n    print(\"lock\")" },
      { h: "Include the boundary", p: "`>=` means “greater than or equal to”. Compare the two tests below. When the count is exactly 5, only the second test gives `True`.", code: "print(5 > 5)\nprint(5 >= 5)" },
      { h: "Choose one action", p: "Python checks `if` first. If that test fails, it checks `elif`. If both tests fail, it runs `else`. With 4 failed sign-ins, which word will you see?", pre: "fails = 4", code: "if fails >= 5:\n    print(\"lock\")\nelif fails >= 3:\n    print(\"warn\")\nelse:\n    print(\"welcome\")" },
      { h: "Keep the tests in order", p: "A count of 6 is at least 3 and at least 5. Only the first matching branch runs, so check for 5 first. In the task, use the game actions instead of printing their names." }
    ],
    task: "Use `fails` to choose exactly one action.\n1. For 5 or more failed sign-ins, call `lock()`.\n2. For 3 or 4, call `warn()`.\n3. For 0, 1 or 2, call `welcome()`.",
    vars: [['fails', 'how many wrong passwords']],
    tools: ['lock', 'warn', 'welcome'].reduce((T, n) => { T[n] = { sig: n + '()', doc: { lock: 'Locks the account.', warn: 'Shows a warning.', welcome: 'Lets the person in.' }[n], fn: w => { w.d.did.push(n); w.go('pc'); w.say('pc', { lock: 'LOCKED', warn: 'CAREFUL', welcome: 'WELCOME' }[n], { lock: 'coral', warn: 'yellow', welcome: 'mint' }[n]); w.badge('pc', { lock: 'lock', warn: 'warn', welcome: 'ok' }[n]); return null; } }; return T; }, {}),
    setup: w => { const f = w.pick([0, 1, 2, 3, 4, 5, 6, 9]); w.vars = { fails: f }; w.d.did = []; w.d.want = f >= 5 ? 'lock' : f >= 3 ? 'warn' : 'welcome'; w.add({ id: 'user', x: 60, y: 62, sprite: 'user', label: f + ' WRONG', info: { wrong_passwords: f } }); w.add({ id: 'pc', x: 140, y: 62, sprite: 'pc', label: 'LOGIN' }); w.links.push({ a: 'user', b: 'pc', h: 1 }); },
    starter: "print(fails)\n\n# Check for 5 or more first.\n# Then check for 3 or more.\n# Handle the remaining counts last.\n",
    hints: ["Start with `if fails >= 5:`. On the next line, type four spaces and `lock()`.", "Line up `elif fails >= 3:` with `if`. Indent `warn()` by four spaces on the next line.", "Line up `else:` with `if`. Put `welcome()` on the next line, indented by four spaces."],
    solution: 'if fails >= 5:\n    lock()\nelif fails >= 3:\n    warn()\nelse:\n    welcome()',
    goals: w => [['Choose the matching sign-in response', w.d.did.includes(w.d.want), w.d.did.length ? `With ${w.vars.fails} wrong passwords the answer is ${w.d.want}().` : 'Use lock(), warn() or welcome(). Printing the count alone does not choose an action.'], ['Call exactly one action', w.d.did.length === 1]],
    win: "Your program chose one response. Checking the highest threshold first kept the warning from replacing a lock.",
    real: { cmd: "fails = 5\nif fails >= 5:\n    print(\"Review sign-in attempts\")", p: "Change `fails` to 4, 5 and 6. Check which values make the message appear. This is a way to test the exact point where a rule changes.", flip: "The thresholds in this drill are examples. A real sign-in system must still verify the user’s identity, even after zero failures.", ref: "Python tutorial, section 4, if Statements" },
    quiz: [
      { q: "Which test is true when `fails` is 5?", a: ["fails > 5", "fails >= 5", "fails < 5"], c: 1, why: "`>=` includes 5. A strict `>` excludes it." },
      { q: "If both the `if` and `elif` conditions are true, which actions run?", a: ["Both actions", "Only the if action", "Only the else action"], c: 1, why: "Python uses the first matching branch and skips the rest." }
    ]
  });

  mission({
    id: '4', name: 'Again and again', ch: 8, lvl: 1, pay: 30, client: RANGE,
    story: "It’s closing time. Lock every door on today’s list, then switch off the lights. Tomorrow’s list may be longer.",
    learn: [
      { h: "Read a list", p: "A list stores values in order between square brackets. `len(doors)` counts the entries. What number will this example print?", code: "doors = [\"lab\", \"vault\", \"store\"]\nprint(len(doors))" },
      { h: "Visit each door", p: "A `for` loop repeats a step for each item in a list. Here `doors` is the whole list. Each time the loop runs, `door` holds one name.", pre: "doors = [\"lab\", \"vault\", \"store\"]", code: "for door in doors:\n    print(door)" },
      { h: "Run a step just once", p: "The line with four spaces at the start repeats for every door. The last line starts at the left edge, so it runs once after the loop. Look for a single `done` in the output.", pre: "doors = [\"lab\", \"vault\"]", code: "for door in doors:\n    print(\"locking\", door)\nprint(\"done\")" },
      { h: "Use the same loop tomorrow", p: "The task gives you a list called `doors`. The starter code prints each name. Change the action inside the loop to lock each door instead." }
    ],
    task: "1. In **Code**, change `print(door)` to `lock(door)`. Keep the four spaces before it.\n2. Add `lights_off()` on a new line at the left edge.\n3. Tap **Run**. The lights should go out once, after the last door locks.",
    vars: [['doors', 'the names of all the doors']],
    tools: {
      lock: { sig: 'lock(door)', doc: 'Locks one door.', fn: (w, d) => { S(d, 'lock', 'the name of a door'); if (!w.get(d)) return null; w.go(d); w.set(d, { sprite: 'door' }); w.badge(d, 'lock'); w.d.shut[d] = 1; return null; } },
      lights_off: { sig: 'lights_off()', doc: 'Switches off the lights. Do this last.', fn: w => { w.d.off++; if (Object.keys(w.d.shut).length < w.vars.doors.length) w.lose('The lights went out while a door was still open. Is lights_off() inside the loop? It should sit under it, with no spaces in front.'); else w.ents.forEach(e => w.set(e.id, { dim: true })); return null; } }
    },
    setup: w => { const d = w.sample(['office', 'lab', 'vault', 'attic', 'store', 'dock', 'cellar', 'plant', 'garage'], w.int(5, 8)); w.vars = { doors: d }; w.d.shut = {}; w.d.off = 0; w.grid(d.map(n => ({ id: n, sprite: 'opendoor', label: n, info: { door: n } })), 4); w.bot = { x: 100, y: 12 }; },
    starter: "for door in doors:\n    print(door)\n",
    hints: ["`doors` is the list. Pass the single name `door` to `lock` each time through the loop.", "If the lights go out too soon, remove the spaces before `lights_off()`. It should line up with `for`."],
    solution: 'for door in doors:\n    lock(door)\nlights_off()',
    goals: w => [['Lock every door', w.vars.doors.every(d => w.d.shut[d])], ['Lights off once, at the end', w.d.off === 1]],
    win: "The loop locked each door in turn. The last line ran once, after the loop finished.",
    real: { cmd: "devices = [\"printer\", \"laptop\"]\nfor device in devices:\n    print(device)\nprint(\"Finished\")", p: "Add a third device to the list. The loop prints one line per device. The final message still appears only once.", flip: "When reviewing a list of devices, a final count helps you check whether you reached every item.", ref: "Python tutorial, section 4, for Statements" },
    quiz: [
      { q: "A list has six items. How many times does the loop run its indented line?", a: ["Once in total", "Six times in total", "Seven times in total"], c: 1, why: "The loop visits each item once." },
      { q: "How can you make a line run once after this loop?", a: ["Put it above the loop", "Put it after the loop and line it up with for", "Start the line with #"], c: 1, why: "Moving the line back to the same level as `for` puts it outside the loop." }
    ]
  });

  mission({
    id: '5', name: 'Who gets in', ch: 8, lvl: 2, pay: 40, client: RANGE,
    story: "At the entrance, each visitor shows a badge. Let in staff, turn everyone else away and record how many people you turned away.",
    learn: [
      { h: "Check a badge", p: "`staff` is an allowlist, a list of badges that may enter. `badge in staff` is `True` when the badge is on the list. Try both names below.", code: "staff = [\"ana\", \"bo\"]\nprint(\"ana\" in staff)\nprint(\"zed\" in staff)" },
      { h: "Make a decision for each person", p: "The loop checks one badge at a time. Indent `if` and `else` by four spaces inside the loop. Indent each action by another four spaces, for eight in total.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "for badge in queue:\n    if badge in staff:\n        print(\"admit\", badge)\n    else:\n        print(\"refuse\", badge)" },
      { h: "Count refusals", p: "Start `away` at zero before the loop. `away += 1` adds one to the count. In this example, only Zed is missing from the list, so the answer is 1.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "away = 0\nfor badge in queue:\n    if badge not in staff:\n        away += 1\nprint(away)" },
      { h: "Write one total", p: "In the task, add one to `away` each time you call `turn_away(badge)`. After the loop, call `write_log(away)` once to record the final count." }
    ],
    task: "Check each badge in `queue`.\n1. If the badge is in `staff`, call `let_in(badge)`.\n2. Otherwise, call `turn_away(badge)` and add 1 to `away`.\n3. After the loop, call `write_log(away)` once.",
    vars: [['queue', 'the badges waiting at the door, in order'], ['staff', 'the badges that may enter']],
    tools: {
      let_in: { sig: 'let_in(badge)', doc: 'Opens the door for one badge.', fn: (w, b) => { S(b, 'let_in', 'a badge'); if (!w.get(b)) return null; w.go(b); w.d.a[b] = 'in'; const ok = w.vars.staff.includes(b); w.badge(b, ok ? 'ok' : 'bad'); if (!ok) w.lose(`${b} is not on the staff list, and you let them in.`); return null; } },
      turn_away: { sig: 'turn_away(badge)', doc: 'Keeps the door shut.', fn: (w, b) => { S(b, 'turn_away', 'a badge'); if (!w.get(b)) return null; w.go(b); w.d.a[b] = 'out'; const ok = !w.vars.staff.includes(b); w.badge(b, ok ? 'no' : 'bad'); if (!ok) w.lose(`${b} works here. Call let_in for badges on the staff list.`); return null; } },
      write_log: { sig: 'write_log(count)', doc: 'Writes the number of refusals in the log book.', fn: (w, n) => { Eng.need(n, 'number', 'write_log', 'a number'); w.d.log.push(n); w.say('hub', 'LOGGED ' + n, 'yellow'); return null; } }
    },
    setup: w => { const n = w.shuffle(['ana', 'bo', 'cyd', 'dev', 'eli', 'fay', 'gus', 'hal', 'ivy', 'jo']), k = w.int(4, 6); w.vars = { queue: w.shuffle(n.slice(0, k).concat(n.slice(7))), staff: n.slice(0, 7) }; w.d.a = {}; w.d.log = []; w.grid(w.vars.queue.map(q => ({ id: q, sprite: 'user', label: q, info: { badge: q } })), 5, { hub: 1 }); w.hub({ sprite: 'door', info: { door: 'Range entrance' } }, []); },
    starter: "away = 0\nfor badge in queue:\n    print(badge)\n    # Check this badge here.\n\n# Record the final count here.\n",
    hints: ["Replace `print(badge)` with `if badge in staff:`. On the next line, indent `let_in(badge)` by eight spaces.", "Line up `else:` with `if`. Under it, write `turn_away(badge)` and `away += 1` on separate lines. Give each line eight spaces.", "Put `write_log(away)` at the left edge, lined up with `for`."],
    solution: 'away = 0\nfor badge in queue:\n    if badge in staff:\n        let_in(badge)\n    else:\n        turn_away(badge)\n        away += 1\nwrite_log(away)',
    goals: w => [['Admit or refuse every badge', w.vars.queue.every(b => w.d.a[b])], ['Log the right number', w.d.log.length === 1 && w.d.log[0] === w.vars.queue.filter(b => !w.vars.staff.includes(b)).length, w.d.log.length > 1 ? 'You wrote the log more than once. Is write_log() inside the loop?' : w.d.log.length ? `You logged ${w.d.log[0]}.` : 'Call write_log(away) after the loop.']],
    win: "You checked every badge against the staff list and wrote one total for all the refusals.",
    real: { cmd: "staff = [\"ana\", \"bo\"]\nfor name in [\"ana\", \"zed\"]:\n    print(name, name in staff)", p: "This Python example prints `True` beside ana and `False` beside zed. The list answers who is allowed to enter.", flip: "The list alone cannot tell you who is holding a badge. Checking identity and checking permission are separate steps.", ref: "Python tutorial, section 5, More on Conditions" },
    quiz: [
      { q: "What happens to a badge missing from this allowlist?", a: ["It gets temporary access", "It is refused", "It is added automatically"], c: 1, why: "Only badges on the list are allowed through." },
      { q: "What does `away += 1` do?", a: ["Checks whether away equals 1", "Adds one to the current count", "Resets the count to 1"], c: 1, why: "It has the same effect here as `away = away + 1`." }
    ]
  });

  mission({
    id: '6', name: 'Your own tools', ch: 8, lvl: 2, pay: 50, client: RANGE,
    story: "The game will test eight doors. Write one function that decides whether a door passes the check. The fire exit has its own rule.",
    learn: [
      { h: "Read a door record", p: "A dictionary stores values under names called keys. `door[\"name\"]` reads the name. `door[\"locked\"]` is `True` if the door is locked and `False` if it is unlocked.", code: "door = {\"name\": \"lab\", \"locked\": True}\nprint(door[\"name\"])\nprint(door[\"locked\"])" },
      { h: "Return an answer", p: "`def` defines a function. `return` sends an answer back to the code that called it and ends the function. In this example, `double(3)` returns 6. The last line prints that answer.", code: "def double(n):\n    return n * 2\n\nprint(double(3))" },
      { h: "Check both conditions", p: "`and` gives `True` only when both values are true. This door is locked, but its camera is off. Run the example, then change `False` to `True` and run it again.", code: "locked = True\ncamera = False\nprint(locked and camera)" },
      { h: "Check the exception first", p: "For the fire exit, check only whether it is unlocked. `not` reverses a true or false value. If `locked` is `False`, then `not locked` is `True`.", code: "locked = False\nprint(not locked)" }
    ],
    task: "Keep `def safe(door):` and replace `return True`.\n1. If `door[\"name\"]` equals `\"fire exit\"`, return `True` only when the door is unlocked. Ignore its camera.\n2. For every other door, return `True` only if it is locked **and** its camera works. Otherwise return `False`.\n3. Tap **Run**. The game calls your function for all eight doors.",
    tools: {}, defs: [['safe(door)', 'You write this. Each door has "name", "locked" and "camera".']],
    setup: w => {
      const D = [['office', 1, 1], ['lab', 1, 0], ['vault', 0, 1], ['attic', 0, 0], ['store', 1, 1], ['dock', 0, 1], ['fire exit', 0, w.int(0, 1)], ['fire exit', 1, 1]].map(([name, l, c], i) => ({ id: i, name, locked: !!l, camera: !!c })); w.d.list = w.shuffle(D); w.d.right = 0;
      w.grid(w.d.list.map(d => ({ id: d.id, sprite: d.name === 'fire exit' ? 'opendoor' : 'door', label: d.name === 'fire exit' ? 'exit' : d.name, info: { name: d.name, locked: d.locked, camera: d.camera } })), 4);
    },
    after: function* (w, call) { for (const d of w.d.list) { w.go(d.id); const r = yield* call('safe', [{ name: d.name, locked: d.locked, camera: d.camera }]); if (w.fail) return; const want = d.name === 'fire exit' ? !d.locked : d.locked && d.camera, ok = r === want; w.badge(d.id, ok ? 'ok' : 'bad'); w.say(d.id, r === true ? 'SAFE' : r === false ? 'ALARM' : 'NO ANSWER', ok ? 'mint' : 'coral'); if (ok) w.d.right++; else if (!w.d.why) w.d.why = `For ${JSON.stringify({ name: d.name, locked: d.locked, camera: d.camera })} the answer is ${want ? 'True' : 'False'}, and yours was ${r === true ? 'True' : r === false ? 'False' : 'not True or False'}.`; yield { tool: 'door' }; } },
    starter: "def safe(door):\n    # Check the fire exit first.\n    # Replace the line below.\n    return True\n",
    hints: ["Inside the function, indent `if door[\"name\"] == \"fire exit\":` by four spaces. Two equals signs compare values.", "Under that test, indent `return not door[\"locked\"]` by eight spaces. This ends the function for a fire exit.", "Line up `return door[\"locked\"] and door[\"camera\"]` with `if`. Only ordinary doors reach this line."],
    solution: 'def safe(door):\n    if door["name"] == "fire exit":\n        return not door["locked"]\n    return door["locked"] and door["camera"]',
    goals: w => [['Return the correct result for all eight doors', w.d.right === 8, w.d.why || '']],
    win: "Your function returned the correct answer for all eight doors. Open Jobs to choose a contract or revisit a lesson.",
    real: { cmd: "def ready(device):\n    return device[\"updated\"] and device[\"tested\"]\n\nprint(ready({\"updated\": True, \"tested\": False}))", p: "The function checks two conditions and returns `False` because the device has not been tested. Change both values to `True` and compare the output.", flip: "Check exceptions separately. A rule that works for an ordinary door may give the wrong answer for a fire exit.", ref: "Python tutorial, sections 4 and 5, Defining Functions and Dictionaries" },
    quiz: [
      { q: "What happens when Python reaches `return` in a function?", a: ["It starts the function again", "It sends back a value and exits the function", "It always prints the value"], c: 1, why: "`return` sends a value to the caller. Use `print` to display it." },
      { q: "An ordinary door is locked, but its camera is off. What should `safe(door)` return?", a: ["True", "False", "The door name"], c: 1, why: "An ordinary door needs both conditions to be true. The camera check failed." }
    ]
  });
})();
