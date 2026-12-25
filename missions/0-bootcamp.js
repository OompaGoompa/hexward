/* Boot camp: six short coding drills for people who have never written a line. Optional. */
(function () {
  const S = (v, n, what) => Eng.need(v, 'string', n, what || 'text in quotes');
  const RANGE = 'Your own training range';

  mission({
    id: '1', name: 'Names', ch: 8, lvl: 1, pay: 30, client: RANGE, fixed: true,
    story: "The training room has three locked doors. You’ll write a short program to open the office, the lab and the vault.",
    learn: [
      { h: "Read a function call", p: "`print` is a function. It shows a value on the screen. The round brackets `( )` are called parentheses. They tell Python to run the function with the value inside. `#` starts a note that Python skips.", code: "# This is a comment\nprint(\"Ready\")" },
      { h: "Give a value a name", p: "`door` is a variable, a name for a value. `=` saves the text `\"office\"` under that name. `print(door)` reads the saved value. Try `print(\"door\")` instead. The quotes make it print the word itself.", prediction: true, code: "door = \"office\"\nprint(door)" },
      { h: "Open a door", p: "`unlock` is a function this game provides. `unlock(door)` sends it the value of `door`. The name alone would skip the action. We normally write the opening parenthesis right next to the function name.", code: "door = \"office\"\nunlock(door)\ndoor = \"lab\"\nunlock(door)" },
      { h: "Try a different door", p: "Tap **Edit**. Change `\"lab\"` to `\"vault\"` and keep the quotes. Tap **Run**. Which door opens? Now remove the spaces around `=`. It still works. Those spaces just make the assignment easier to read.", code: "door = \"lab\"\nunlock(door)" }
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
      { h: "Numbers and text", p: "`print` displays the result inside the parentheses. Without quotes, `+` adds these numbers. With quotes, it joins two pieces of text. Tap **Run** to compare the results.", code: "print(7 + 1)\nprint(\"7\" + \"1\")" },
      { h: "Where spaces matter", p: "`print(7+1)` and `print(7 + 1)` both display 8. Spaces around `+` help us read it. Inside quotes, every space becomes part of the text. Tap **Edit** and put a space after the dash inside `\"-\"`.", prediction: true, code: "print(\"york\" + \"-\" + \"7\")" },
      { h: "Read from the inside out", p: "`str(number)` turns 7 into text. Python joins it to `\"york-\"`, then `print` displays the result. Each call needs its own pair of parentheses. Count the two closing parentheses at the end.", code: "number = 7\nprint(\"york-\" + str(number))" },
      { h: "Find the next number", p: "`str(number + 1)` adds first, then converts the result to text. That order matters. Adding 1 after conversion would mix text with a number. Change 7 to 9 and predict the result.", code: "number = 7\nprint(str(number + 1))" }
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
      { h: "Test a condition", p: "`if` starts a test. Leave a space between `if` and `fails` or Python will read `iffails` as one name. The colon `:` starts a block of steps. Indent its first step by four spaces.", pre: "fails = 7", code: "if fails >= 5:\n    print(\"lock\")" },
      { h: "Include the boundary", p: "`>=` is one symbol made of two characters. Keep them together. `5 > 5` is false. `5 >= 5` is true because it includes 5.", prediction: true, code: "print(5 > 5)\nprint(5 >= 5)" },
      { h: "Choose one action", p: "`elif` means “otherwise, if”. `else` covers anything left. Line them up with `if`. Indent the actions under each branch. Only the first matching action runs.", pre: "fails = 4", code: "if fails >= 5:\n    print(\"lock\")\nelif fails >= 3:\n    print(\"warn\")\nelse:\n    print(\"welcome\")" },
      { h: "What do empty brackets mean?", p: "`lock()` asks the game to lock the current account. It needs no extra information, so the parentheses are empty. `lock` by itself only names the function. Check for 5 failures before checking for 3." }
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
      { h: "Build a list", p: "Square brackets `[ ]` collect values into a list. Commas mark where one item ends and another starts. `len(doors)` counts the names. `print` then displays that count.", code: "doors = [\"lab\", \"vault\", \"store\"]\nprint(len(doors))" },
      { h: "Visit each door", p: "Read `for door in doors:` as “take each name from the list and call it door”. Separate the words with spaces. `doors` holds the whole list. `door` holds just the current name.", pre: "doors = [\"lab\", \"vault\", \"store\"]", code: "for door in doors:\n    print(door)" },
      { h: "Which steps repeat?", p: "The spaces at the beginning of a line are its indentation. The first `print` runs once per door. The last `print` starts at the left edge, so it runs once after the loop.", prediction: true, pre: "doors = [\"lab\", \"vault\"]", code: "for door in doors:\n    print(\"locking\", door)\nprint(\"done\")" },
      { h: "One door or all doors?", p: "`lock(door)` takes one input, the door to lock. `lights_off()` needs no input because the room has one light switch. Put it after the loop, lined up with `for`." }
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
      { h: "Check a badge", p: "`staff` is the list of badges allowed inside. `in` tests whether a value is on that list. It needs a space on each side here to separate the words. `True` means a match and `False` means no match.", prediction: true, code: "staff = [\"ana\", \"bo\"]\nprint(\"ana\" in staff)\nprint(\"zed\" in staff)" },
      { h: "A check inside a loop", p: "Indent `if` and `else` by four spaces because they belong to the loop. Give each action four more spaces because it belongs to a branch. The comma in `print(\"admit\", badge)` separates two inputs.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "for badge in queue:\n    if badge in staff:\n        print(\"admit\", badge)\n    else:\n        print(\"refuse\", badge)" },
      { h: "Count refusals", p: "`away = 0` sets the starting count. `away += 1` adds one and saves the new count. Keep `+=` together. `not in` checks whether a badge is missing from the list.", pre: "queue = [\"ana\", \"zed\"]\nstaff = [\"ana\"]", code: "away = 0\nfor badge in queue:\n    if badge not in staff:\n        away += 1\nprint(away)" },
      { h: "Write one total", p: "The underscore in `turn_away` joins two words into one function name. A space would split that name. Count each refusal inside the loop. At the left edge, use `write_log(away)` to record the total once." }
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
      { h: "Read a record", p: "Curly braces `{ }` hold pairs of keys and values here. In `\"name\": \"lab\"`, the colon connects a key to its value. Square brackets after `door` look up a key. `door[\"name\"]` reads `\"lab\"`.", code: "door = {\"name\": \"lab\", \"locked\": True}\nprint(door[\"name\"])\nprint(door[\"locked\"])" },
      { h: "Define it, then call it", p: "`def double(n):` defines a function with an input named `n`. `double(3)` calls it with 3. `return` sends the answer back. It is a keyword, so you can write `return n * 2` without parentheses.", prediction: true, code: "def double(n):\n    return n * 2\n\nprint(double(3))" },
      { h: "Check both conditions", p: "`and` joins two tests. Both must be true. `True` and `False` are special values, so leave them unquoted. `\"False\"` in quotes would be text. Change `False` to `True` and run it again.", code: "locked = True\ncamera = False\nprint(locked and camera)" },
      { h: "Test the exception first", p: "For a fire exit, the rule is reversed. `not locked` is true when `locked` is false. Handle this case with an early `return` so the function skips the ordinary door check.", code: "locked = False\nprint(not locked)" }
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
