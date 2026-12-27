/* Runs in test.html. Results also land in window.RESULTS. */
(function () {
  'use strict';
  const out = document.getElementById('out'), R = window.RESULTS = { pass: 0, fail: [] };
  const say = (ok, name, why) => { if (ok) R.pass++; else R.fail.push(name + (why ? ': ' + why : '')); const d = document.createElement('div'); d.className = ok ? 'ok' : 'no'; d.textContent = (ok ? 'PASS ' : 'FAIL ') + name + (ok || !why ? '' : ': ' + why); out.appendChild(d); };

  /* language: [code, expected print output]. Expected text was checked against Python 3.12. */
  const L = [
    ['print(1, 2.0, True, None, "a", [1, "b"], (1,), {"k": 1})', "1 2.0 True None a [1, 'b'] (1,) {'k': 1}"],
    ['print(7 // 2, -7 // 2, -7 % 3, 7 / 2, 6 / 2, 2 ** 10, 2 ** -1)', '3 -4 2 3.5 3.0 1024 0.5'],
    ['print((0xFFFFFFFF << 8) & 0xFFFFFFFF, 5 ^ 3, ~5, 1 | 6)', '4294967040 6 -6 7'],
    ['x = 5\nprint(f"{x:08b} {x:02x} {3.14159:.2f} {x!s}" if False else f"{x:08b} {x:02x} {3.14159:.2f}")', null],
    ['x = 5\nprint(f"{x:08b} {x:02x} {3.14159:.2f} {x + 1} {{ok}}")', '00000101 05 3.14 6 {ok}'],
    ['a, b = "x/y".split("/")\nprint(b, a)', 'y x'],
    ['print([n * n for n in range(5) if n % 2 == 0])', '[0, 4, 16]'],
    ['print("abcdef"[1:4], "abc"[::-1], [1, 2, 3][-1], [1, 2, 3][:2])', 'bcd cba 3 [1, 2]'],
    ['print(sorted([3, 1, 2], reverse=True), sorted(["bb", "a"], key=lambda s: len(s)))', "[3, 2, 1] ['a', 'bb']"],
    ['d = {"a": 1}\nd["b"] = d.get("b", 0) + 5\nfor k, v in d.items():\n    print(k, v)', 'a 1\nb 5'],
    ['def f(n):\n    if n < 2:\n        return n\n    return f(n - 1) + f(n - 2)\nprint(f(12))', '144'],
    ['i = 0\nwhile True:\n    i += 1\n    if i == 3:\n        continue\n    if i > 4:\n        break\n    print(i)', '1\n2\n4'],
    ['print([2, 4, 9] < [2, 4, 51], "2.4.9" < "2.4.51", 1 < 2 < 3, "a" in "cat", 3 not in [1, 2])', 'True False True True True'],
    ['print(pow(5, 117, 19), int("ff", 16), hex(255), bin(5), ord("A"), chr(66))', '1 255 0xff 0b101 65 B'],
    ['x = [1]\ny = x\ny.append(2)\nprint(x, len(x), sum(x), max(x), min(3, 1))', '[1, 2] 2 3 2 1'],
    ['if 1 > 2:\n    print("a")\nelif 2 > 1:\n    print("b")\nelse:\n    print("c")', 'b'],
    ['print(" hi ".strip().upper(), "a,b,c".split(","), "-".join(["x", "y"]), "aXbX".replace("X", ""))', "HI ['a', 'b', 'c'] x-y ab"],
    ['print("it\'s", ["it\'s"], round(2.5), round(3.567, 1), not 0)', 'it\'s ["it\'s"] 2 3.6 True'],
    ['total = 0\ndef add(n):\n    global total\n    total += n\nadd(4)\nadd(5)\nprint(total)', '9'],
    ['print(sum(n for n in [1, 2, 3]), any([0, 1]), all([]), list(zip([1, 2], "ab")), list(enumerate("ab")))', "6 True True [(1, 'a'), (2, 'b')] [(0, 'a'), (1, 'b')]"],
    ['h = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"\nprint(int(h, 16), int("-ff", 16), int("1011", 2))', '84342368487090800366523834928142263660104883695016514377462985829716817089965 -255 11'],
    ['print(62 ** 10 / 10000000000, round(1234.5678, 2), len(set("xxab")), "a" in set("abc"))', '83929936.58683403 1234.57 3 True']
  ];
  L.forEach(([src, want], i) => { if (want === null) return; const got = []; let err = ''; try { const it = new Py.Interp(src, { print: t => got.push(t) }); for (const _ of it.run()); } catch (e) { err = e.type + ' ' + e.message; } say(got.join('\n') === want, 'language ' + (i + 1), err || JSON.stringify(got.join('\n')) + ' expected ' + JSON.stringify(want)); });

  /* mistakes beginners make: [code, error type, line] */
  [['if 1 == 1\n    print(1)', 'SyntaxError', 1], ['for i in range(3):\nprint(i)', 'IndentationError', 1], ['print("a)', 'SyntaxError', 1], ['x = 1\nprnt(x)', 'NameError', 2], ['print("a" + 1)', 'TypeError', 1], ['while True:\n    pass', 'TimeoutError', 2], ['a = [1]\nprint(a[3])', 'IndexError', 2], ['if x = 3:\n    pass', 'SyntaxError', 1], ['print(foo(1)', 'SyntaxError', 1], ['def f():\n    return f()\nf()', 'RecursionError', 2], ['x = {"a": 1}\nx["b"]', 'KeyError', 2], ['  print(1)', 'IndentationError', 1]].forEach(([src, type, line]) => {
    let e = null; try { const it = new Py.Interp(src, { max: 20000 }); for (const _ of it.run()); } catch (x) { e = x; } say(e && e.type === type && (type === 'TimeoutError' || type === 'RecursionError' || e.line === line), 'error ' + type + ' for ' + JSON.stringify(src), e ? e.type + ' line ' + e.line + ': ' + e.message : 'no error');
  });
  { let e = null; try { const it = new Py.Interp('pin(1)', { tools: { ping: function* () { } } }); for (const _ of it.run()); } catch (x) { e = x; } say(e && e.tip === 'Did you mean ping?', 'spelling help prefers the contract\'s own tools', e && e.tip); }
  say(Eng.sha256('') === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' && Eng.sha256('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'sha256 test vectors');
  const ids = MISSIONS.map(m => m.id), idset = new Set(ids);
  say(MISSIONS.length === 76, 'all 76 contracts present', 'got ' + MISSIONS.length);
  say(ids.length === idset.size, 'no duplicate contract ids', ids.filter((x, i) => ids.indexOf(x) !== i).join(', '));
  say([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].every(c => idset.has(c)), 'the 26 lettered contracts A to Z are present');
  say(window.CHAPTERS && CHAPTERS.length === 12 && MISSIONS.every(m => CHAPTERS[m.ch]), 'chapters defined and every contract points at one');
  say(window.CHAPTERS && CHAPTERS.every(c => (c.needs || []).every(n => idset.has(n))), 'every chapter unlock requirement names a real contract', (window.CHAPTERS || []).flatMap(c => (c.needs || []).filter(n => !idset.has(n))).join(', '));

  MISSIONS.forEach(m => {
    let bad = null, t0 = performance.now();
    for (let s = 1; s <= 40 && !bad; s++) { const r = Eng.headless(m, s * 7919 + 13, m.solution); if (!r.pass) bad = `seed ${s}: ` + (r.error ? `${r.error.type || ''} ${r.error.message} line ${r.error.line}` : r.fail || r.goals.filter(g => !g.done).map(g => g.text).join('; ')); }
    say(!bad, `${m.id} solution (${Math.round((performance.now() - t0) / 40)} ms each)`, bad);
    const st = Eng.headless(m, 99, m.starter); say(!st.pass && !(st.error), `${m.id} starter runs and does not win`, st.error ? `${st.error.type || ''} ${st.error.message} line ${st.error.line}` : 'starter already wins');
    say(m.quiz.length >= 2 && m.quiz.every(q => q.a[q.c] && q.why) && m.learn.length >= 4 && m.hints.length >= 2, `${m.id} has lessons, hints and quiz`);
  });
  const art = MISSIONS.flatMap(m => m.learn.flatMap(c => (c.art || []).filter(a => a[0].length > 1).map(a => m.id + ':' + a[0]))).filter(a => !Px.SPR[a.split(':')[1]]);
  const used = MISSIONS.flatMap(m => { const w = new Eng.World(5); m.setup(w); return w.ents.map(e => m.id + ':' + e.sprite); }).filter(a => !Px.SPR[a.split(':')[1]]);
  say(!art.length && !used.length, 'every picture exists', art.concat(used).join(', '));
  const toys = MISSIONS.flatMap(m => m.learn.filter(c => c.w).map(c => c.w)); toys.forEach(t => { let e = ''; try { const b = document.createElement('div'); Widgets[t](b); if (!b.children.length) e = 'empty'; } catch (x) { e = x.message; } say(!e, 'lesson toy ' + t, e); });
  const sorted = TERMS.map(t => t[0].toLowerCase()); say(TERMS.every(t => MISSIONS.some(m => m.id === t[2])) && new Set(sorted).size === sorted.length, 'manual terms point at real contracts, with no doubles');
  /* lesson examples: sample data must make them run */
  { const no = MISSIONS.flatMap(m => m.learn.map((c, i) => [m, c, i])).filter(([m, c]) => c.pre && (r => r.error || !r.show)(Eng.example(m, c))); say(!no.length, 'every lesson example with sample data runs and shows a result', no.map(([m, , i]) => m.id + ' card ' + i).join(', ')); }
  const drills = MISSIONS.filter(m => m.ch === 8);
  {
    for (const m of drills) {
      const steps=Basics.steps[m.id];
      say(steps.length>=5 && steps[0].answer==null, 'Start with a worked example in drill '+m.id);
      for (const step of steps) {
        const name=m.id+' · '+step.title, result=Basics.run(m,step,step.answer);
        say(result.ok && !!result.output && result.note===step.after, 'First steps · '+name, JSON.stringify(result));
        if (step.answer!=null) {
          const empty=Basics.run(m,step);
          const wrong=Basics.run(m,step,step.other??'oops');
          say(!empty.ok && !!empty.note && !wrong.ok && !!wrong.note && (!step.other || wrong.note===step.hint), 'Help before and after an attempt · '+name);
        }
      }
    }
    const first=Basics.steps[1], type=value=>Basics.run(drills[0],first[3],value);
    const results=[
      ['Hi','Hello','Hello','Go','lab','office','lab','lab → CLICK','vault','vault → CLICK'],
      ['5','41','york-4','york-4','york-5',/ → HELLO$/],
      ['False','True','lock','lock','warn','LOGIN → LOCKED'],
      ["['lab', 'vault']",'2','lab\nvault','lab\nvault\ndone','done'],
      ['True\nFalse','True\nFalse','ana','2','2'],
      ['lab','True','True','Hi','True','False','True']
    ];
    for (const m of drills) {
      const lesson=Basics.steps[m.id], expected=results[Number(m.id)-1];
      say(lesson.length===expected.length && lesson.every((step,i)=>{
        const value=Basics.run(m,step,step.answer).output, want=expected[i];
        return typeof want==='string'?value===want:want.test(value);
      }), 'Each example produces the result taught in drill '+m.id);
    }
    say(type('print(“Go”)').output==='Go' && type("print ( 'Go' )").ok && !type('print(Go)').ok && !type('Print("Go")').ok, 'Support phone punctuation and explain missing quotes or capital letters');
    say(Basics.resume({1:2},1)===2 && [null,-1,99,'2',1.5].every(v=>!Basics.resume({1:v},1)), 'Resume practice at a valid step only');
    say(Basics.run(drills[0],first[8],"door='vault'").output==='vault' && !Basics.run(drills[0],first[1],'Hello ').ok, 'Allow optional code spaces while keeping every space in the message');
    say(Basics.run(drills[0],first[9],'unlock(door)').output.includes('CLICK'), 'The final practice instruction opens the vault');
  }
  {
    const read=(src,m={},context={})=>{
      const reader=LineReader.create(src,m,context);
      return i=>reader(i,CodeGuide.explain(src,i,m)).join(' ');
    };
    for(const m of drills){
      for(const card of m.learn.filter(c=>c.code)){
        const r=read(card.code,m,{card});
        say(card.walk?.length===card.code.split('\n').length && card.walk.every((a,i)=>a.length===3 && a.every(Boolean) && r(i)===a.join(' ')), 'Whole-line explanations for '+card.h);
      }
    }
    const number=drills[1].learn[0];
    const changed=read('print(20 + 5)\nprint("20" + "5")',drills[1],{card:number});
    say(changed(0).includes('25')&&changed(1).includes('205')&&!changed(0).includes('seven'),'Edited lessons use their own values and operations');
    const saved=read('door = "lab"\nunlock(door)\ndoor = "vault"\nunlock(door)',drills[0]);
    say(saved(0).includes('still closed')&&saved(1).includes('lab')&&saved(3).includes('vault')&&!saved(3).includes('lab'),'A later assignment changes which door the explanation refers to');
    const demo=read('print(str(total + 1))',{}, {card:{pre:'total = 14'}});
    say(demo(0).includes('15')&&demo(0).includes('text'),'Read supplied values and nested calculations');
    say(read('print(city, number)',drills[1],{vars:{city:'york',number:23}})(0).includes('york 23'),'Use the current task values');
    say(read('print(42')(0).includes('matching') && read('print("no')(0).includes('quote'),'Incomplete code starts with a fix');
    say(read('if enabled:\n    n = 3\nprint(n)')(2).indexOf('You’ll see')<0,'Avoid guessing after a conditional assignment');
    say(read(drills[5].solution,drills[5])(2).includes('camera rule'),'Explain why the early return skips the camera test');
    let calls=0;
    const tool={tools:{unlock:{doc:'Open one door.',fn:()=>calls++}}};
    const action=read('unlock("studio")',tool);
    say(action(0).includes('studio')&&calls===0,'Reading a line does not invoke game tools');
    const bad=[];
    for(const m of MISSIONS)for(const src of [m.starter,m.solution,...m.learn.flatMap(c=>[c.pre,c.code])].filter(Boolean)){
      const r=read(src,m,{card:m.learn.find(c=>c.code===src)});
      src.split('\n').forEach((_,i)=>{if(!r(i)||/undefined|Read this line in context\./.test(r(i)))bad.push(m.id+' '+i);});
    }
    say(!bad.length,'Every starter, solution and lesson has a readable explanation',bad.join(', '));
  }
  {
    const L=Learning, guides=new Set(MISSIONS.map(L.guide));
    say(guides.size===17&&!guides.has(undefined),'Each drill and each later chapter has a guided example');
    for(const g of guides){
      const a=L.run(g), b=L.run(g,g.swap), wrong=L.run(g,g.wrong);
      const expectedWrong=g===L.guide(drills[0])?'vault':g===L.guide({ch:3})?'save':a.output;
      say(a.output && a.output!==g.other && b.output!==a.output && wrong.output===expectedWrong && b.output!==wrong.output && b.output,
        'A runnable change with observable feedback for '+g.title);
    }
    const expected=[['Balcony','team','Lake'],['42','20','Bay 3'],['belt','full','full'],['3','1','blue'],['False','2','True'],['silver','False','4']];
    for(const m of drills){
      const w=new Eng.World(7);m.setup(w);
      say(m.learn.filter(c=>c.code).every(c=>c.afterRun) && L.nextStep(m.id,w).length>40,'Drill feedback '+m.id);
      for(const [i,answer] of expected[+m.id-1].entries()){
        const q=L.question(m,i);
        say(q.answer===answer&&q.why&&q.q,'Recall example '+m.id+' / '+(i+1)+' matches the explanation',q.answer);
      }
    }
    say(MISSIONS.every(m=>[0,1,2,3].every(i=>{const q=L.question(m,i);return q.why&&q.q&&(q.answer||q.a[q.c]);})),'Reviews cover every mission');
    const day=86400000, now=Date.UTC(2026,0,12), done={'1':{a:true,when:'2026-01-10'},'2':{a:true,when:'2026-01-12'},A:{a:false}};
    const g={done,memory:L.normalize(undefined,done,now)};
    say(!g.memory.A&&L.queue(g,now).map(m=>m.id).join()==='1','Migrate old saves and schedule completed lessons only');
    say(!L.schedule(g,'2',true,now)&&g.memory['2'].turn===0,'Practice before a review is due cannot skip it');
    L.schedule(g,'1',false,now);
    say(!L.queue(g,now+599999).length&&L.queue(g,now+600000)[0].id==='1'&&g.memory['1'].turn===0,'Missed question returns after ten minutes');
    g.memory=L.normalize(JSON.parse(JSON.stringify(g.memory)),done,now);
    let t=now+600000;
    for(const interval of [1,3,7,14,30,30]){
      say(L.schedule(g,'1',true,t)&&g.memory['1'].due===t+interval*day,'Review delay '+interval+' days');
      t+=interval*day;
    }
    say(L.normalize({1:{due:-1,turn:NaN,level:400,retry:'yes'}},done,now)['1'].level===0,'Invalid review data cannot advance the schedule');
  }
  {
    const C=CodeGuide, notes=(src,i)=>new Map(C.explain(src,i));
    const spaces=(src,i)=>notes(src,i).get('Spaces');
    const office='door = "office"';
    const rules=src=>C.explain(src).find(note=>note[0]==='Spaces')[2];
    const [equals,quoted]=rules(office);
    say(spaces(office).includes('can’t find the office') && !spaces('label = "office"').includes('unlock'), 'Connect a space in the door name to its effect in the game only for door assignments');
    say(equals.examples.join('|')==='door = "office"|door="office"' && quoted.examples.join('|')==='"office"|"office "' && quoted.markSpaces, 'Compare optional spaces separately from spaces inside a name');
    say(rules('location = "West Wing "').find(r=>r.markSpaces).examples.join('|')==='"West Wing"|"West Wing "', 'Only one space changes in a multiword name');
    say(rules('x = "a # b" # c').find(r=>r.markSpaces).examples.join('|')==='"a# b"|"a # b"', 'Keep every other space in a quoted comparison');
    say(rules('title = ""').find(r=>r.markSpaces).examples.join('|')==='""|" "', 'Show the difference between an empty string and one space');
    say(['door="office"',office,'"office "'].every(part=>spaces(office).includes(part)) && !/7|n=1|lab/.test([...notes(office).values()].join(' ')), 'Explain spacing and quotes with the selected door assignment');
    say(spaces("room='east wing'").includes("room = 'east wing'") && spaces("room='east wing'").includes('inside quotes'), 'Keep the original quote style and internal spaces');
    say(spaces('role = "staff "').includes('at the end') && spaces('tag = " VIP"').includes('at the start'), 'Describe existing spaces at the edges of a value');
    say(spaces('label = "#a+b=c" # 7').includes('label="#a+b=c"') && !spaces('label = "#a+b=c" # 7').includes('7'), 'Leave quoted operators alone and omit comments');
    say(spaces('x=3\nprint(25 + 4)',1).includes('print(25+4)')&&!spaces('x=3\nprint(25 + 4)',1).includes('x='), 'Only explain the selected line');
    say(spaces('unlock(door)').includes('unlock (door)') && spaces('lock()').includes('lock ()'), 'Show spacing with the actual function and arguments');
    say(spaces('    if badge in staff:').includes('ifbadge')&&spaces('    if badge in staff:').includes('indentation'), 'Explain both indentation and word separation');
    say(spaces('name = "unfinished').includes('missing quote')&&!spaces('name = "unfinished').includes('same thing'), 'Avoid comparisons on unfinished strings');
    say(notes('read(x) + show(str(total))').get('Nested calls').includes('show') && !notes('read(x) + show(str(total))').get('Nested calls').includes('read('), 'Nested call help names its enclosing function');
    say(MISSIONS.every(m=>[m.starter,m.solution,...m.learn.map(c=>c.code)].filter(Boolean).every(src=>src.split('\n').every((line,i)=>line.includes('7')||!(spaces(src,i)||'').includes('7')))), 'Spacing help never injects 7 into another mission line');
    say(notes('print(7 + 1)').has('( ) Call') && notes('print (7+1)').get('Spaces').includes('7+1'), 'Call spacing and optional spaces around addition');
    say(notes('print("7 " + "1")').get('Spaces').includes('inside quotes'), 'Literal spaces are part of a string');
    say(notes('lock()').has('() Empty') && !notes('return True').has('( ) Call') && !notes('def check(x):').has('( ) Call'), 'Empty call, keyword and definition');
    say(notes('if (ready):').has('( ) Group') && notes('print(str(7))').has('Nested calls'), 'Grouping and nested calls');
    say(notes('    if n >= 5:').has('Indent') && notes('if n >= 5:').get('Spaces').includes('>='), 'Indentation and comparison operator');
    say(notes('a = [1]').has('[ ] List') && notes('a[1:3]').has('Slice') && notes('d["a"]').has('[ ] Lookup') && notes('{"a": 1}').has('Key : value'), 'Different uses of brackets and colons');
    say(!notes('print("# [)") # + (').has('+') && !notes('print("# [)") # + (').has('Check pair') && !notes('print(\n    7\n)').has('Check pair'), 'Ignore punctuation inside text and comments and allow multiline calls');
    say(C.explain('print(7')[0][0]==='Check pair' && notes('d["a")').has('Check pair') && notes('x)').has('Check pair'), 'Explain a missing, wrong or extra closing bracket first');
    say(C.explain('print("Hi)')[0][0]==='Check quotes' && !notes('print("a\\"b")').has('Check quotes'), 'Distinguish an unfinished string from an escaped quote');
    say(new Map(C.explain('print(city)',0,drills[1])).has('city'), 'Players can inspect supplied variables in the current mission');
    say(drills.every(m=>m.learn.filter(c=>c.prediction).length===1) && C.trials.length===6, 'One prediction per drill');
    const g={operator:Operator.fresh(),done:{},credits:0};
    say(C.count(g)===0 && !C.grade(g,0,0) && !Operator.equip(g,'gear',8), 'Old saves and wrong predictions start with no visor');
    C.trials.forEach((trial,i)=>{
      const wins=trial.choices.filter((_,j)=>C.grade(g,i,j));
      say(wins.length===1 && C.count(g)===i+1,'Prediction '+(i+1)+' has one interpreter-verified answer');
    });
    say(C.grade(g,0,1) && C.count(g)===6 && Operator.equip(g,'gear',8) && Operator.normalize(g.operator,g).look.gear===8 && !g.credits, 'Predictions persist and unlock a free Pixel visor only once');
    const failures=MISSIONS.filter(m=>[m.starter,m.solution,...m.learn.flatMap(c=>[c.pre,c.code])].filter(Boolean).some(src=>
      src.split('\n').some((_,i)=>!C.explain(src,i,m).every(([k,v])=>k && v && k!=='Check pair'))));
    say(failures.length===0,'Syntax guide covers starters, solutions and lesson examples',failures.map(m=>m.id).join(', '));
  }
  say(drills.map(m => m.id).join(',') === '1,2,3,4,5,6', 'Boot Camp presents six drills in sequence');
  for (const m of drills) {
    const examples = m.learn.filter(card => card.code);
    say(examples.length > 0 && examples.every(card => {
      const r = Eng.example(m, card);
      return !r.error && r.show;
    }), 'Boot Camp ' + m.id + ' examples run with a visible result');
  }

  /* blocks: at most nine pieces, and in the right order they must solve the contract */
  { const P = Practice({ esc: x => x, beep: () => { }, paint: x => x }), no = MISSIONS.filter(m => { const b = P.cut(m.solution, 9); return b.length > 9 || b.length < 2 || !P.check(m, b).ok; }); say(!no.length, 'blocks builder works for every contract', no.map(m => m.id).join(', ')); }
  /* labs: playable from start to finish on many clients, and never solved before the player starts */
  LABS.forEach(l => {
    let bad = ''; for (let s = 1; s <= 40 && !bad; s++) { const r = new LabRun(l, s * 97), t0 = r.step; r.type('help'); if (r.step !== t0) bad = `seed ${s}: solved by doing nothing`; for (let i = 0; i < l.steps.length * 2 && !r.done && !r.lost && !bad; i++) { const was = r.step; r.cmd().forEach(c => r.type(c)); if (r.step === was) bad = `seed ${s}: stuck on step ${was + 1}`; } if (!bad && (r.lost || !r.done)) bad = `seed ${s}: ${r.lost || 'did not finish'}`; if (!bad && /undefined|NaN/.test(r.scope + l.steps.map(q => q.t + q.tip + q.say).join())) bad = 'broken text'; }
    say(!bad, `lab ${l.id} can be finished on 40 clients`, bad);
  });
  /* the pretend firewall: first match wins, then the default */
  {
    const net = new Sh.Net(), h = net.host({ name: 'a', ips: ['10.0.1.5'], accounts: { hex: { sudo: 'ALL' } }, ports: [{ p: 22, svc: 'ssh' }, { p: 80, svc: 'http' }], http: { 80: { '/': 'hello' } } }), b = net.host({ name: 'b', ips: ['10.0.1.9'], accounts: { hex: {} } }), A = new Sh.Shell(net, h, 'hex'), B = new Sh.Shell(net, b, 'hex'), u = x => A.run('sudo ufw ' + x), ck = (ok, n) => say(ok, 'firewall: ' + n);
    ck(/root/.test(A.run('ufw status')), 'needs root'); ck(B.run('curl http://10.0.1.5/') === 'hello', 'open by default here'); u('allow 80/tcp'); u('deny from 10.0.1.9'); ck(Sh.opens(h, '10.0.1.9', 80) && !Sh.opens(h, '10.0.1.9', 22), 'an allow above a deny wins');
    u('delete deny from 10.0.1.9'); u('insert 1 deny from 10.0.1.9'); ck(/timed out/.test(B.run('curl http://10.0.1.5/')) && /timed out/.test(B.run('ssh hex@10.0.1.5')), 'a deny at the top blocks curl and ssh'); ck(/22\/tcp\s+filtered/.test(B.run('nmap 10.0.1.5')), 'a scan shows blocked ports as filtered');
    u('default deny incoming'); ck(!Sh.opens(h, '192.0.2.1', 22) && Sh.opens(h, '192.0.2.1', 80), 'default deny refuses what has no rule'); u('allow from 192.0.2.0/24 to any port 22 proto tcp'); ck(Sh.opens(h, '192.0.2.200', 22) && !Sh.opens(h, '192.0.3.1', 22), 'a /24 rule covers that network only');
    u('delete 1'); ck(h.fw.length === 3 && !!A.ask, 'deleting by number asks first'); A.run('n'); ck(h.fw.length === 3, 'n keeps the rule'); u('delete 1'); A.run('y'); ck(h.fw.length === 2 && Sh.opens(h, '10.0.1.9', 80), 'y deletes it'); ck(/Skipping/.test(u('allow 80/tcp')) && h.fw.length === 2, 'the same rule is not added twice');
    ck(['allow from 10.0.1.999', 'allow 99999', 'delete 9', 'insert 9 deny from 10.0.1.9', 'allow from 10.0.1.9 port 22', 'disable', 'default maybe', 'nonsense', ''].every(x => { const n = JSON.stringify(h.fw); return u(x) && JSON.stringify(h.fw) === n; }), 'bad commands explain themselves and change nothing');
    const R = c => { const r = new LabRun(LABS.find(l => l.id === 'R12'), 5); r.type('ssh -i office_key hex@' + r.v.srv); c.forEach(x => r.type(x)); return r; }; ck(!!R(['sudo ufw default deny incoming', 'sudo ufw delete allow 22/tcp']).lost, 'locking yourself out ends the lab'); ck(!R(['sudo ufw delete allow 22/tcp']).lost, 'it does not end while you can still log in');
    const q = R(['cat needs.txt', 'sudo ufw status verbose', 'exit', 'nmap 203.0.113.20']), z = [q.type('submit 1'), q.type('submit ' + q.v.n)]; ck(/not the answer/.test(z[0].note) && z[1].passed.length === 1 && !z[1].note, 'a right answer half way through a lab is not questioned');
  }
  { const no = LABS.flatMap(l => l.cmds.filter(c => !Sh.MAN[c] || !Sh.CMD[c] && c !== 'cloudkeys').map(c => l.id + ' ' + c)); say(!no.length, 'every lab command exists and has a manual page', no.join(', ')); }
  { const no = LABS.filter(l => !Px.SPR[l.sprite] || !(l.report || []).length || !l.report.every(q => q.a[q.c] && q.why)); say(!no.length, 'every lab has a picture and a report', no.map(l => l.id).join(', ')); }
  /* alerts: harmless ones carry no clue, threats carry at least one, and the labels never give it away */
  ALERTS.forEach(a => { let bad = ''; for (let s = 1; s <= 100 && !bad; s++) { const y = a.make(new Eng.World(s), true), n = a.make(new Eng.World(s), false); if (!y.rows.some(r => r[2])) bad = 'a threat with no clue'; else if (n.rows.some(r => r[2])) bad = 'a harmless alert with a clue'; else if (y.rows.map(r => r[0]).join() !== n.rows.map(r => r[0]).join()) bad = 'the labels differ'; else if (/undefined|NaN/.test(JSON.stringify([y, n])) || !y.why || !n.why) bad = 'broken text'; } say(!bad, 'alert ' + a.id, bad); });
  /* Every incident variant supports sound evidence collection, targeted containment, and a verified recovery. */
  INCIDENTS.forEach(file => {
    for (let variant = 0; variant < file.variants; variant++) {
      const c = Incident.start(file.id, variant), step = (kind, id) => Incident.apply(c, kind, id);
      const sourceIds = c.scene.sources.map(source => source.id);
      const known = sourceIds.every(id => step('read', id)) && c.scene.support.every(group => step('pin', group[0]));
      const choice = c.scene.responses.find(a => a.effect === 'target');
      const verify = c.scene.verify.find(a => a.effect === 'verified');
      const passed = known && step('respond', choice.id) && step('verify', verify.id) && Incident.result(c).stars === 3;
      const progress = Incident.fresh(), pay = Incident.finish(progress, c);
      say(passed && pay === file.pay + 50 && Incident.finish(progress, c) === 0 && progress.files[file.id].handoff,
        `incident ${file.id}, variant ${variant + 1}: evidence, verified recovery, one-time credits`);
    }
  });
  {
    const id = INCIDENTS[0].id, c = Incident.start(id, 0, false, true);
    const assigned = Incident.apply(c, 'assign', 'device') && !c.read.has('device')
      && Incident.apply(c, 'read', 'callback') && c.read.has('device') && c.minute === 3;
    const failed = assigned && Incident.apply(c, 'respond', 'dismiss') && c.stage === 'investigate'
      && c.evidence.some(e => e.id === 'followup') && Incident.apply(c, 'respond', 'block-all') && c.service === 'offline';
    const copy = Incident.restore(id, Incident.snapshot(c));
    say(failed && copy?.pending === null && copy.service === 'offline' && Incident.apply(copy, 'verify', 'green')
      && copy.stage === 'recover' && Incident.apply(copy, 'verify', 'check') && copy.service === 'online'
      && copy.impact === 5 && Incident.result(copy).stars === 1, 'incident handoff, early closure, service disruption and recovery survive a save');
    const returning = Incident.start(INCIDENTS[1].id, 0, true);
    const regular = Incident.start(INCIDENTS[1].id);
    say(returning.evidence.some(e => e.id === 'baseline') && !regular.evidence.some(e => e.id === 'baseline')
      && Incident.apply(returning, 'read', 'audit') && Incident.apply(regular, 'read', 'audit') && returning.minute < regular.minute,
      'a returning client uses the last shift handoff');
  }
  {
    const sample = DETECTION.validation, defaultResult = Incident.evaluate(Incident.defaultRule(), sample);
    const tuned = Incident.evaluate({ minimum: 2, vpn: true, report: true }, sample);
    say(defaultResult.missed > 0 && defaultResult.falseAlarms > 0 && tuned.caught === 3 && tuned.missed === 0 && tuned.falseAlarms === 0,
      'detection workshop scores unseen true positives, missed incidents, and false alarms');
    say(!Incident.normalize().tuning && Object.keys(Incident.normalize({ active: { 'first-appointment': { journal: [['respond', 'unknown']] } } }).active).length === 0,
      'legacy saves and invalid incident journals load safely');
  }
  /* HexOS exercises must be solvable across the campaign and survive an older backup. */
  {
    const city = Harbour.normalize();
    const [clinic, hotel] = HARBOUR;
    say(Harbour.available(city, clinic, 0) && !Harbour.available(city, hotel, 0)
      && Harbour.available(city, hotel, 0, true), 'HexOS honours referrals and trainer mode');
    const trial = Harbour.fresh();
    const practiceOnly = 'reported or (new_device and denials == 3)';
    trial.deployed.signin = practiceOnly;
    trial.cases['signin-0'] = { stars: 0, asked: [true, true], wrong: 0 };
    const incomplete = Harbour.resolve(trial, clinic, 0, 0);
    trial.deployed.signin = clinic.solution;
    const improved = Harbour.resolve(trial, clinic, 0, 0);
    say(Harbour.check(clinic, practiceOnly).pass && incomplete.rating === 2 && improved.rating === 3
      && improved.pay === 20 && trial.news.length === 1 && !Harbour.available(trial, hotel, 0),
      'a missed alert costs one star and a better deployment only earns the missing bonus');
    trial.cases['signin-1'] = { stars: 0, asked: [true, true], wrong: 0 };
    const mistake = Harbour.resolve(trial, clinic, 1, 2);
    const fixed = Harbour.resolve(trial, clinic, 1, 0);
    say(mistake.wrong && fixed.rating === 2 && !fixed.verified && Harbour.available(trial, hotel, 0)
      && !Harbour.available(trial, clinic, 2), 'a corrected call earns the referral while the festival stays locked');
    for (const client of HARBOUR) {
      const records = Harbour.parseLog(client, Harbour.jsonl(client.practice));
      const practice = Harbour.check(client, client.solution, records);
      say(practice.pass && !Harbour.check(client, client.starter).pass
        && Harbour.script(client, client.solution).includes(Harbour.signature(client)), client.name + ' starter, Python, JSON Lines and export');
      city.deployed[client.id] = practice.line;
      for (const [index, shift] of client.shifts.entries()) {
        const id = Harbour.key(client, index);
        city.cases[id] = { stars: 0, asked: [false, false], wrong: 0 };
        const needsEvidence = !Harbour.resolve(city, client, index, 0);
        city.cases[id].asked = [true, true];
        const first = Harbour.resolve(city, client, index, 0);
        const again = Harbour.resolve(city, client, index, 0);
        say(needsEvidence && first.rating === 3 && first.pay === 140 + index * 60 && again.pay === 0
          && Harbour.check(client, practice.line, shift.records).pass, shift.subject + ' evidence, alerts and one-time fees');
      }
    }
    city.drafts.signin = 'unfinished';
    const loaded = Harbour.normalize(JSON.parse(JSON.stringify(city)));
    say(loaded.news.length === 27 && HARBOUR.length === 12 && HARBOUR.every(client => Harbour.trust(loaded, client) === client.shifts.length * 3)
      && loaded.deployed.signin === clinic.solution && loaded.drafts.signin === 'unfinished', 'HexOS preserves deployed checks independently from drafts');
    say(['no_such_field', 'True or reported()', 'denials = 3', '007', 'denials', 'reported; pass'].every(code => Harbour.check(clinic, code).error),
      'HexCode rejects unsupported syntax and non-boolean results');
    let rejected = false;
    try { Harbour.parseLog(clinic, '{"id":"A","denials":"0","new_device":false,"reported":true}'); }
    catch (error) { rejected = error.message.includes('Line 1'); }
    say(rejected, 'HexCode identifies malformed data without silently converting the field type');
    const O = Operations;
    const legacy = Harbour.normalize({ cases: trial.cases, deployed: trial.deployed });
    say(legacy.ops.turn === 0 && Harbour.available(legacy, HARBOUR[3], 0)
      && !Harbour.available(legacy, HARBOUR[6], 0) && !Harbour.available(legacy, HARBOUR[4], 0),
      'legacy waterfront saves open the right district without skipping its referrals');
    O.dispatch(legacy);
    const savedCall = Harbour.normalize(legacy).ops.call;
    say(savedCall.id === clinic.id && savedCall.seed === legacy.ops.call.seed
      && JSON.stringify(O.draw(savedCall)) === JSON.stringify(O.draw(legacy.ops.call)), 'saved calls preserve evidence and ordering');
    for (const client of HARBOUR) {
      const decisions = new Set();
      const valid = Array.from({ length: 32 }, (_, i) => i + 1).every(seed => {
        const { records, decision, clue, order } = O.draw({ id: client.id, seed });
        decisions.add(decision);
        const report = Harbour.check(client, client.solution, Harbour.parseLog(client, Harbour.jsonl(records)));
        return records.length === 3 && records.filter(client.expected).length === 1 && report.pass
          && new Set(records.map(r => r.id)).size === 3 && clue && O.finding(client, records.find(client.expected))
          && order.slice().sort().join('') === '012';
      });
      say(valid && decisions.size === 3, client.name + ' generates valid records and all three on-call outcomes');
    }
    const game = { harbour: loaded, credits: 319 }, ops = loaded.ops;
    say(O.toggle(loaded, clinic) && O.toggle(loaded, hotel) && !O.toggle(loaded, HARBOUR[2])
      && !O.upgrade(game) && game.credits === 319, 'home office enforces capacity and the upgrade price');
    game.credits++;
    say(O.upgrade(game) && game.credits === 0 && O.toggle(loaded, HARBOUR[2])
      && O.forecast(loaded).rent === 18 && O.forecast(loaded).income === 60,
      'office upgrade and client retainers affect the forecast');
    const firstCall = ops.call, draw = O.draw(firstCall), pick = draw.records.findIndex(draw.client.expected);
    firstCall.analyst = true;
    say(!O.settle(game, firstCall.seed, draw.decision) && !O.investigate(loaded, -1, pick)
      && O.investigate(loaded, firstCall.seed, (pick + 1) % 3) && firstCall.mistake && !firstCall.investigated
      && ops.turn === 0 && game.credits === 0, 'an unverified or stale call cannot charge or advance the clock');
    O.investigate(loaded, firstCall.seed, pick);
    const result = O.settle(game, firstCall.seed, draw.decision);
    say(result.row.fee === 55 && result.row.expenses === 28 && game.credits === 87 && ops.turn === 1
      && ops.call.id !== firstCall.id && !O.settle(game, firstCall.seed, draw.decision)
      && O.draw(result.row).clue === draw.clue, 'one settlement, analyst fee, first-pick penalty and replayable handoff');
    const oldStanding = ops.standing[clinic.id];
    const play = correct => {
      const call = ops.call, d = O.draw(call);
      O.investigate(loaded, call.seed, d.records.findIndex(d.client.expected));
      return O.settle(game, call.seed, (d.decision + (correct ? 0 : 1)) % 3);
    };
    ops.standing[ops.call.id] = 1;
    const night = play(false);
    say(oldStanding === 3 && night.row.fee === 37 && night.after === 0 && O.fee(loaded, O.clientById(night.row.id)) === 0,
      'night differential applies and poor standing suspends payments');
    ops.office = 2;
    ops.contracts = [];
    game.credits = 1;
    const eviction = play(false);
    say(eviction.moved && ops.office === 0 && game.credits === 0 && eviction.row.expenses === 28,
      'an uncovered lease returns the player home and records only actual costs');
    while (ops.turn < 15) play(true);
    const restored = Harbour.normalize(JSON.parse(JSON.stringify(loaded)));
    say(ops.ledger.length === 14 && restored.ops.ledger[13].turn === 1 && O.clock(ops.turn) === 'Week 2 · Mon · Night'
      && restored.ops.ledger[0].seed === ops.ledger[0].seed, 'week rollover keeps the latest 14 handoffs through backup');
  }
  {
    const F = Forensics, game = { credits: 0, air: F.normalize() };
    const act = (i, action, value) => F.act(game, i, action, value);
    const baseline = F.parse(F.evidence(0));
    const sample = JSON.parse(F.evidence(0).split('\n')[0]);
    const rejects = text => { try { F.parse(text); return false; } catch { return true; } };
    say(baseline.map(r => r.id).join() === 'F2,F4,F3,F6,F1,F5' && baseline[2].utc === '2026-06-18T23:59:30Z',
      'UTC ordering crosses midnight and handles both offset directions');
    say(['2026-02-29T00:00:00Z','2026-01-01T24:00:00Z','2026-06-18T12:00:00','2026-05-01T13:00:00-00:00',
      '2026-01-01T23:10:11+01:60'].every(time => rejects(JSON.stringify({ ...sample, time }))),
      'invalid calendar days, clocks, offsets and ambiguous timestamps rejected');
    say(rejects('') && rejects('null') && rejects('bad') && rejects('{}') && rejects(F.evidence(0) + F.evidence(0))
      && rejects(Harbour.jsonl(Array.from({length:101}, (_,id)=>({ ...sample, id:String(id) })))),
      'log imports reject duplicate IDs, missing fields, empty, malformed and oversized inputs');
    const ties = F.parse('\uFEFF' + Harbour.jsonl([sample, { ...sample, id:'A', time:'2026-06-18T17:01:10-07:00' }]));
    say(ties[0].id === 'F1' && F.selected(ties, ['A','F1']).seconds === 0, 'equal instants retain input order');
    say(!act(1,'intake',0) && !act(0,'choices',0) && !act(0,'link') && !act(0,'pin','F1'), 'no skipping a chapter or evidence phase');
    const complete = (i, mistakes) => {
      const c = DEAD_AIR[i], rows = F.parse(F.evidence(i));
      const time = F.selected(rows, c.pair);
      say(time.seconds === [100,72,155,117][i] && time.pair[0].ref === time.pair[1].ref && time.pair[0].id === c.pair[0],
        c.title + ' independent sources align in UTC');
      if (mistakes) act(i, 'intake', 1);
      act(i, 'intake', 0);
      if (mistakes) {
        say(act(i,'consult',0)?.ok && !act(i,'consult',1), c.title + ' one advisory per file');
        act(i, 'pin', rows.find(r => !c.pair.includes(r.id)).id);
        act(i, 'pin', c.pair[0]);
        say(act(i, 'link').ok === false && !act(i, 'choices', 0), c.title + ' unrelated evidence blocks closure');
        act(i, 'pin', game.air.files[i].pins[0]);
      } else act(i,'pin',c.pair[0]);
      game.air = F.normalize(JSON.parse(JSON.stringify(game.air)));
      act(i, 'pin', c.pair[1]);
      say(act(i,'link')?.ok && !act(i,'consult',1), c.title + ' resumes from a saved pin and locks evidence');
      if (mistakes) act(i,'choices',2);
      return act(i,'choices',0);
    };
    DEAD_AIR.forEach((c,i) => {
      const result = complete(i,true);
      say(result.rating === 1 && result.pay === 120 && !act(i,'choices',0), c.title + ' paid only once with fee deducted');
    });
    say(!game.air.awarded && F.standings(game.air).other[0] === 11 && game.credits === 480, 'rival leads after four assisted cases');
    DEAD_AIR.forEach((c,i) => {
      act(i,'replay');
      const res = complete(i,false);
      say(res.pay === 60 && res.bonus === (i === 3 ? 250 : 0), c.title + ' replay only pays for gains');
    });
    game.air = F.normalize(game.air);
    act(0, 'replay');
    const final = complete(0,false);
    say(!final.pay && !final.bonus && game.credits === 970 && game.air.awarded && F.report(game.air).includes('B19'),
      'winner bonus persists, best scores and archived evidence survive replay');
    const corrupted = F.normalize({files:[{ collected:true, pins:['F1','F1','fake'], linked:true, advisor:5 },{stars:3}], awarded:true});
    say(!corrupted.files[0].linked && corrupted.files[0].pins.length === 1 && !corrupted.files[1].stars && !corrupted.awarded,
      'impossible pin pairs and out-of-order chapters do not unlock later files');
  }
  {
    const S = SOC, game = { soc:S.normalize(), credits:0 };
    const policy = { auth:3, logs:5, restore:2, suppress:true, impact:true };
    const grade = S.metrics(S.practice,policy);
    say(S.waves.every(w => w.latency.length === S.sites.length && w.latency.every(series =>
      series.length === w.events.length && series.every(ms => ms > 0 && ms <= 250))), 'every collector has a latency sample at each feed tick');
    say(grade.caught === 6 && !grade.extra && !grade.missed && S.metrics(S.practice,S.defaults()).missed > 0,
      'SOC policy includes the exact boundaries and gives verified impact priority over planned work');
    say(!S.advance(game.soc,1) && !S.respond(game.soc,0,1,'auth') && !S.close(game,0),
      'locked watches, unseen events and premature sign-off are blocked');
    S.advance(game.soc,0);
    say(S.log(game.soc,0).length === 1 && !S.respond(game.soc,0,0,'record') && !S.ready(game.soc,0),
      'a routine event cannot be routed or finish a partial watch');
    S.advance(game.soc,0,true);
    const logs = S.log(game.soc,0);
    say(S.search(logs,'  CLINIC   auth ','clinic','open').length === 1
      && !S.search(logs,'clinic','post','all').length && S.search(logs,'','', 'open').length === 4
      && S.search(logs,'','', 'alerts').length === 0, 'manual review survives a detector that misses every incident');
    say(!S.respond(game.soc,0,1,'record').ok && !S.respond(game.soc,0,2,'restore').ok
      && !S.respond(game.soc,0,1,'logs').ok && !S.respond(game.soc,0,1,0), 'SOC misroutes and premature responses cannot close a review');
    function finish(i) {
      S.advance(game.soc,i,true);
      const rows = S.log(game.soc,i);
      say(Forensics.parse(S.exportLog(game.soc,i)).length === rows.length && !S.exportLog(game.soc,i).includes('"response"'),
        'wave ' + (i+1) + ' export opens in Forensics without the answer key');
      for (const {n,open} of rows) {
        if (!open) continue;
        const e = S.waves[i].events[n];
        const route = S.respond(game.soc,i,n,e.response ? e.kind : 'record');
        if (e.response) {
          game.soc = S.normalize(JSON.parse(JSON.stringify(game.soc)));
          say(route.ok && !route.done && !S.respond(game.soc,i,n,e.kind) && !S.respond(game.soc,i,n,9)
            && S.respond(game.soc,i,n,0).done && !S.respond(game.soc,i,n,0), e.event + ' assignment persists and resolves once');
        } else say(route.done && !S.respond(game.soc,i,n,'record'), e.event + ' can be documented once');
      }
      const result = S.close(game,i);
      say(!S.close(game,i) && !S.advance(game.soc,i,true) && S.report(game.soc,i).includes('HANDOFF'),
        'wave ' + (i+1) + ' signed handoff cannot pay twice');
      return result;
    }
    const first = finish(0);
    const original = S.report(game.soc,0);
    game.soc.deployed = policy;
    say(first.score === 1 && first.pay === 150 && S.report(game.soc,0) === original,
      'closed shift keeps its detector after another deployment');
    say(S.replay(game.soc,0) && S.unlocked(game.soc,1) && finish(0).pay === 60,
      'replay preserves unlocks and only pays for improved stars');
    for (const i of [1,2]) {
      const result = finish(i);
      say(result.score === 3 && S.metrics(S.waves[i].events, policy).caught === i+2,
        'SOC emergency ' + (i+1) + ' escalates the workload and rewards complete triage');
    }
    const final = S.normalize(game.soc);
    say(S.career(final).stars === 9 && S.career(final).level === 4 && game.credits === 1010
      && final.runs.every(r=>r.closed), 'SOC career, payments and all signed reports survive restore');
    const invalid = S.normalize({ deployed:{auth:0,logs:999,restore:2.5,impact:'true'},runs:[
      {seen:2, closed:true, tickets:{1:{done:true},5:{done:true}}},{seen:5,stars:3}] });
    say(!invalid.runs[0].closed && S.log(invalid,0)[1].open && !invalid.runs[1].seen
      && JSON.stringify(invalid.deployed) === JSON.stringify(S.defaults()),'SOC rejects invalid rule values and impossible ticket states');
  }
  {
    const K = Academy;
    const game = { academy:K.normalize(), credits:0 };
    const s = game.academy;
    function solve(lab,r) {
      if (!lab.net) {
        for (const line of lab.steps) K.command(lab,r,line);
      } else {
        for (const id of [...r.order]) K.edit(lab,r,id,'toggle');
        for (const id of lab.steps[0].split(' · ')[1].split(' → ')) K.edit(lab,r,id,'toggle');
      }
      return K.grade(lab,r).every(c=>c.pass);
    }
    say(!K.start(s,1) && !K.start(s,6) && !K.submit(game,0) && !K.available(s,-1)
      && [0,2,4].every(i=>K.available(s,i)), 'Academy starts with three independent paths');
    for (const [i,title] of K.titles.entries()) {
      const generated = Array.from({length:12},(_,n)=>n+1).every(seed=>{
        const lab = K.build(i,seed), r = { changes:{},order:lab.net?[...lab.net.initial]:[] };
        if (K.grade(lab,r).every(c=>c.pass) || !solve(lab,r)) return false;
        if (lab.net && i!==2) {
          K.edit(lab,r,r.order[0],'down');
          if (K.grade(lab,r).every(c=>c.pass)) return false;
        }
        return JSON.stringify(lab) === JSON.stringify(K.build(i,seed));
      });
      say(generated, title+' · 12 reproducible variants with unsolved starts and valid final states');
      const lab = K.start(s,i), r = s.runs[i];
      if (!i) {
        const names = Object.keys(lab.modes);
        K.command(lab,r,'chmod go-rwx '+names[0]);
        K.command(lab,r,'chmod 640 '+names[1]);
        say(K.grade(lab,r).every(c=>c.pass),'equivalent symbolic and numeric modes both pass');
      } else if (i===1) {
        K.command(lab,r,'cat access.log > review.txt');
        say(!K.submit(game,i).pass && !r.closed && r.tries===1,'Academy rejects excessive disclosure and allows correction');
        r.help=true;
      } else if (i===4) {
        K.command(lab,r,'cat take-a.txt > trusted.txt');
        say(!Object.keys(r.changes).length,'source redirect cannot replace the trusted digest');
      }
      solve(lab,r);
      if (i===4) {
        K.command(lab,r,'sha256sum -b verified.txt > verified.sha256');
        say(K.grade(lab,r).every(c=>c.pass) && r.changes['verified.sha256'].text.includes(' *verified.txt'),
          'standard binary-mode checksum markers preserve the exact digest and filename');
        K.command(lab,r,'sha256sum trusted.txt > verified.sha256');
        say(!K.grade(lab,r).every(c=>c.pass),'unrelated checksum files fail integrity review');
        K.command(lab,r,'sha256sum verified.txt > verified.sha256');
      }
      const restored = K.normalize(JSON.parse(JSON.stringify(s)));
      say(K.grade(lab,restored.runs[i]).every(c=>c.pass) && AcademyKit(lab).includes('def check()'),
        title+' · workspace survives reload with a standalone kit');
      const award = K.submit(game,i);
      say(award.pass && award.stars===(i===1?1:3) && !K.submit(game,i),
        title+' · graded on state, no duplicate award');
    }
    const before = game.credits, previous = s.runs[1].seed, retry = K.start(s,1,true);
    solve(retry,s.runs[1]);
    say(retry.seed!==previous && K.submit(game,1).pay===40 && game.credits===before+40 && K.stats(s).complete
      && K.stats(s).stars===27 && K.transcript(s).includes('Evidence analyst'), 'new case preserves progress and pays for improvements only');
    const damaged = K.normalize({focus:9,runs:[{seed:5,changes:{'odd':{text:'test',mode:'777'}}},{seed:4,best:3}]});
    say(!damaged.focus && !damaged.runs[1].seed && !Object.keys(damaged.runs[0].changes).length,
      'unexpected filenames and locked progress are ignored on import');
  }
  // Change Window · campaign, save replay, release controls and assessments
  {
    const W=Works, X=WorksExport, game={works:W.fresh(417),credits:0}, s=game.works;
    const resume=()=>W.normalize(JSON.parse(JSON.stringify(s)));
    const current=()=>JSON.stringify([s.inventory,s.crew,s.jobs,s.history,s.trust,s.earned,s.day,s.week]);
    const run=(verb,ref,n)=>{
      const result=W.act(game,verb,ref,n);
      const restored=resume();
      const same=current()===JSON.stringify([restored.inventory,restored.crew,restored.jobs,restored.history,
        restored.trust,restored.earned,restored.day,restored.week]);
      say(!!result && same, 'Change Window resumes after '+verb+' '+(ref||'')+' · event '+s.journal.length);
      return result;
    };
    say(!W.act(game,'advance') && !W.answer(s,0,0,'approve') && !W.grade(game,0), 'No empty days or early assessments');
    run('train','',1);
    say(!W.act(game,'assign','CW-101',1) && W.fee(s,s.jobs[0],1)===18, 'Training takes the slot and changes the fee');
    function deliver(index,owner) {
      const j=s.jobs[index], ref=j.ref, a=verb=>run(verb,ref), r=j.row;
      say(r.previous===s.inventory[j.id] && !W.act(game,'deploy',ref,j.window), ref+' starts on the actual previous version');
      run('assign',ref,owner);
      if (!j.asked) a('ask');
      a('window');
      say(!W.act(game,'pilot',ref),ref+' needs recovery preparation');
      a('prepare'); a('pilot');
      if (r.pilot==='fail') {
        const old=r.approved;
        a('replace');
        say(old!==r.approved && !W.act(game,'deploy',ref,j.window),ref+' requires a fresh pilot');
        a('pilot');
      }
      run('deploy',ref,j.window);
      a('health');
      say(!W.canAdvance(s) && !W.act(game,'assign',ref,-1) && W.review(r)==='verify',ref+' a running process leaves a live workflow to test');
      if (s.week===2) {
        say(!W.act(game,'verify',ref) && W.brief(j).probes.length===3,ref+' requires a scoped live test');
        run('verify',ref,0);
      } else a('verify');
      if (r.service==='fail') {
        a('rollback');
        say(j.held && !r.authorized && !W.act(game,'window',ref) && s.inventory[j.id]===r.previous, ref+' restores the previous release and holds for a day');
        return;
      }
      const expected=W.quote(s,j).net, result=run('reply',ref,0);
      say(result?.stars===3 && result.pay===expected && !W.act(game,'reply',ref,0),ref+' pays once at the agreed rate');
    }
    deliver(0,0); run('advance'); deliver(1,1); run('advance');
    deliver(0,1); deliver(1,0); run('advance'); deliver(0,1); deliver(2,0); run('advance');
    deliver(0,0); deliver(1,1); run('advance'); deliver(0,0); deliver(2,1); run('advance'); deliver(3,1); run('advance');
    say(s.week===3 && s.history.length===9 && s.history.filter(h=>h.rolled).length===2 &&
      s.history.filter(h=>h.replaced).length===3 && s.trust===5 && s.earned===game.credits &&
      s.earned===9*162+8*20-2*25 && W.snapshot(s).every(row=>W.review(row)==='close'), 'All nine tickets can finish on time with both live recoveries');
    const controls=new Set();
    W.exams.forEach((e,n)=>{
      const rows=W.paper(s,n);
      rows.forEach((r,i)=>{
        const key=W.review(r);
        controls.add(key);
        W.answer(s,n,i,key);
      });
      say(W.grade(game,n)?.pay===180 && !W.grade(game,n) && !W.answer(s,n,0,'close') && W.mark(resume(),n)===rows.length,e.title+' score and single award survive replay');
      W.retry(s,n);
      say(!W.grade(game,n) && !W.answer(s,n,0,'constructor'), e.title+' rejects partial and invalid responses');
      W.paper(s,n).forEach((r,i)=>W.answer(s,n,i,W.review(r)));
      say(W.grade(game,n)?.pay===0, e.title+' retries cannot farm credit');
    });
    say(controls.size===Object.keys(W.actions).length, 'Assessments cover every decision');
    const row=W.snapshot(s)[0], line=JSON.stringify(row);
    say(W.review({...row,installed:row.previous})==='investigate','A success result for a build that is not installed needs investigation');
    say(new Set(s.history.map(h=>W.brief(h).issue)).size===9,'Each visit has its own service requirement');
    say(X.parse('\uFEFF'+line)[0].decision==='close' &&
      ['authorized','recovery_tested','pilot'].every(k=>W.review({...row,[k]:k==='pilot'?'fail':false})==='investigate'),
      'Live success never excuses missing controls');
    const rejected=text=>{ try {X.parse(text);return false;} catch {return true;} };
    say(['','null','{}',line+'\n'+line,'{',JSON.stringify({...row,authorized:'true'}),JSON.stringify({...row,service:'good'}),
      JSON.stringify({...row,previous:row.approved})].every(rejected),'Local snapshot rejects malformed, ambiguous and duplicate records');
    const delayed={works:W.fresh(85),credits:0}, j=delayed.works.jobs[0];
    const doJob=(verb,n)=>W.act(delayed,verb,j.ref,n);
    W.act(delayed,'train','',0); W.act(delayed,'advance');
    doJob('assign',2); doJob('window'); doJob('ask'); doJob('prepare'); doJob('pilot');
    say(doJob('deploy',(j.window+1)%3)?.ok===false && j.row.installed===j.row.previous, 'An incorrect time blocks installation');
    doJob('deploy',j.window);
    say(doJob('reply',0)?.ok===false && !delayed.credits,'No payment on installation alone');
    doJob('verify');doJob('reply',1);doJob('reply',0);
    say(delayed.credits===90 && delayed.works.trust===2, 'Reserve cost, late fee and poor decisions affect the business');
    const safe=W.normalize({seed:1,palette:-1,pin:20,journal:[null,['reply','CW-101',0],['constructor','',0]],history:s.history});
    say(!safe.history.length && !safe.earned && !safe.palette && !safe.pin && W.normalize(undefined).jobs.length===2,'Old and malformed saves cannot inject receipts');
    const swap={works:W.fresh(29),credits:0};
    const assign=(id,who)=>W.act(swap,'assign',id,who);
    assign('CW-101',0);assign('CW-102',1);W.act(swap,'ask','CW-101');
    for (let i=0;i<1101;i++) {
      assign('CW-101',-1); assign('CW-102',-1);
      assign('CW-101',1-i%2); assign('CW-102',i%2);
    }
    const moved=W.normalize(JSON.parse(JSON.stringify(swap.works)));
    say(moved.journal.length===7 && moved.jobs[0].owner===1 && moved.jobs[1].owner===0,'Cross-ticket staffing changes stay bounded and replay in order');
  }

  // Switchyard · independent service paths, evidence and replay.
  {
    const Y=Yard, g={yard:Y.fresh(),credits:0};
    const save=s=>Y.normalize(JSON.parse(JSON.stringify(s)));
    const edge=(r,k,v)=>Y.edit(r,'dns',k,v);
    const permit=(r,src,target)=>Y.edit(r,'add',0,Y.rule(src,target));
    const deploy=r=>{
      Y.services.forEach((svc,k)=>edge(r,k,svc.ip));
      permit(r,0,'dns');permit(r,0,'board');permit(r,10,'crew');
    };
    const fixes=[
      r=>edge(r,0,Y.services[0].ip),
      r=>Y.edit(r,'move',3,-1) && Y.edit(r,'move',2,-1) && Y.edit(r,'move',1,-1),
      r=>Y.edit(r,'port',1,20),
      r=>{edge(r,1,Y.services[1].ip);say(!Y.check(3,r).ok,'Local cache outlives DNS edit');Y.edit(r,'flush');},
      r=>Y.edit(r,'pool',0,1),
      deploy
    ];
    const checkSum=(bytes)=>{
      let sum=0;
      for (let j=0;j<bytes.length;j++) sum+=bytes[j]*(j%2?1:256);
      return sum%65535===0;
    };
    function validPcap(p) {
      const bytes=YardCapture.pcap(p), v=new DataView(bytes.buffer);
      if (v.getUint32(0)!==0xa1b2c3d4 || v.getUint32(20)!==1) return false;
      let pos=24;
      for (const frame of p.records) {
        const size=v.getUint32(pos+8);
        if (size!==v.getUint32(pos+12) || v.getUint32(pos+4)!==frame.ms*1000) return false;
        const ip=pos+30, length=v.getUint16(ip+2), transport=ip+20;
        if (size<14+length || v.getUint16(ip-2)!==0x0800 || !checkSum(bytes.slice(ip,transport))) return false;
        const n=length-20;
        if (!checkSum([...bytes.slice(ip+12,transport),0,bytes[ip+9],n>>8,n&255,...bytes.slice(transport,ip+length)])) return false;
        if (v.getUint16(transport)!==frame.sport || v.getUint16(transport+2)!==frame.dport) return false;
        pos+=16+size;
      }
      return pos===bytes.length;
    }
    say(!Y.available(g.yard,1) && !Y.submit(g,1) && !Y.restart(g.yard,5),'Network shifts unlock in order');
    const faults=['No name','Blocked','Ready','Wrong IP','Unavailable','DNS drop'];
    const trace=Y.probe(0,Y.start(0),1).records;
    const filtered=expr=>trace.filter(YardCapture.displayFilter(expr)).map(p=>p.kind).join(',');
    say(filtered('tcp.flags.syn == 1 && tcp.flags.ack == 0')==='SYN' &&
      filtered('tcp.port == 443 and ip.src == 10.42.30.20')==='SYN-ACK','Display filters combine TCP flags and endpoints');
    say(filtered('udp.port == 53')==='DNS,DNS' && filtered('dns.flags.rcode == 0')==='DNS' &&
      filtered('ip.addr == 10.42.30.20')==='SYN,SYN-ACK,ACK','Display filters keep both directions and distinguish DNS answers');
    const invalid=expr=>{try {YardCapture.displayFilter(expr);return false;} catch {return true;}};
    say(['ip.src == 512.0.0.1','tcp.flags.syn == 2','udp.port == 70000','dns || tcp','dns &&','<img>'].every(invalid),'Unsupported or malformed filters show validation errors');
    Y.shifts.forEach((x,i)=>{
      const r=g.yard.runs[i], before=Y.check(i,r), p=before.flows[x.focus];
      say(!before.ok && !p.ok && p.status===faults[i],x.name+' opens on the reported fault');
      say(before.flows.every(validPcap),x.name+' initial PCAP headers and transport checksums');
      say(!Y.submit(g,i) && Y.diagnose(r,0) && !Y.diagnose(r,1),x.name+' requires a diagnosis');
      fixes[i](r);
      const checked=Y.check(i,r);
      say(checked.ok && checked.flows.every(validPcap),x.name+' working paths and valid captures');
      say(checked.flows[3].status==='Blocked' && checked.flows[3].records.length===3,x.name+' private service denied after a successful lookup');
      say(JSON.stringify(save(g.yard))===JSON.stringify(g.yard),x.name+' edits survive a save');
      if (i===5) {
        const surge=Y.submit(g,i);
        say(surge.status==='surge' && !surge.pay && !r.undo && !Y.check(i,r).ok && save(g.yard).runs[i].live,'Opening surge persists and requires fresh checks');
        Y.edit(r,'port',1,20);
        say(!Y.check(i,r).ok,'Recabling alone cannot repair application failure');
        Y.edit(r,'pool',1,1);
      }
      const signed=Y.submit(g,i);
      say(signed?.stars===3 && signed.pay===x.pay && !Y.submit(g,i) && save(g.yard).runs[i].signed && !Y.edit(r,'undo'),x.name+' handoff pays once');
    });
    say(g.credits===1050 && Y.summary(g.yard).stars===18,'Network career total');
    Y.restart(g.yard,0);
    const replay=g.yard.runs[0];
    Y.diagnose(replay,2);Y.diagnose(replay,0);
    say(Y.submit(g,0).status==='failed' && !replay.signed,'A failed network handoff stays open');
    fixes[0](replay);
    const result=Y.submit(g,0);
    say(result.stars===1 && !result.pay && g.credits===1050 && g.yard.best[0]===3,'Replays retain best stars and cannot farm credits');
    const blank=Y.start(5);
    Y.services.forEach((x,n)=>edge(blank,n,x.ip));
    permit(blank,0,'all');
    say(!Y.check(5,blank).ok && Y.check(5,blank).flows[3].status==='Ready','A blanket permit leaks the manifest');
    Y.edit(blank,'add',0,Y.rule(20,'crew','deny'));
    say(!Y.check(5,blank).ok && Y.edit(blank,'move',1,-1) && Y.check(5,blank).ok,'An earlier narrower deny protects the private app');
    say(Y.edit(blank,'undo') && !Y.check(5,blank).ok && !Y.edit(blank,'undo'),'Undo restores the previous rule order once');
    const partial=Y.start(5);
    permit(partial,10,'all');permit(partial,20,'board');
    Y.services.forEach((x,n)=>edge(partial,n,x.ip));
    say(Y.probe(5,partial,3).status==='DNS drop' && !Y.probe(5,partial,3).ok,'No DNS reply cannot prove isolation');
    say(!Y.edit(partial,'port',0,999) && !edge(partial,1,'127.0.0.1') && !permit(partial,0,'constructor'),'Model accepts only its fixed lab inventory');
    const bad=Y.fresh();
    bad.runs[0].config.rules.push({zone:0,action:'allow',target:'<img>'});
    bad.best=[-10,3,3];
    say(JSON.stringify(save(bad))===JSON.stringify(Y.fresh()) && !Y.summary(Y.normalize()).done,'Malformed yard and legacy saves reset safely');
  }

  // Ferry directory and operator progression
  {
    const I=Identity, O=Operator, g={identity:I.fresh(45),yard:Yard.fresh(),operator:O.fresh(),credits:0};
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const act=(verb,n)=>{
      const result=I.act(g,verb,n);
      say(!!result && same(I.normalize(JSON.parse(JSON.stringify(g.identity))),g.identity),
        'Identity save round trip · '+verb+' · '+g.identity.step);
      return result;
    };
    const sign=()=>{
      act('check');
      say(I.checks(g.identity).every(x=>x.pass),'All identity checks pass before sign-off '+g.identity.step);
      const result=act('sign');
      say(!!result.stars && !I.act(g,'sign'),'Handoff cannot be paid twice');
      return result;
    };
    say(!I.act(g,'create') && !I.act(g,'role',0) && !I.act(g,'recover'),'Require an identity check before account actions');
    say(!act('roster',1).ok,'Duplicate name requires the approved badge');
    act('roster',0);act('create');act('role',0);act('check');
    say(!act('sign').ok && !g.credits,'A role cannot bypass missing MFA');
    act('enrol',0);
    say(!I.act(g,'sign') && I.paths(g).items.map(x=>x.decision).join('/')==='App denied/App allowed/Gateway denied','New grants require fresh checks and respect network policy');
    say(sign().stars===1,'Incorrect evidence and failed handoff each cost a star');
    act('role',1);act('role',0);
    say(I.checks(g.identity).filter(x=>!x.pass).length===1,'The old tab still has access after role removal');
    act('app');sign();
    const disputed=I.evidence(g.identity.seed).disputed;
    say(!I.act(g,'contain',disputed),'Collect all three sources before containment');
    [0,1,2].forEach(n=>act('read',n));
    say(!act('contain',1-disputed).ok && g.identity.users[0].enabled,'An unsubstantiated decision cannot isolate the employee');
    act('contain',disputed);act('identity');
    say(!I.act(g,'recover') && g.identity.users[0].app,'Application session survives directory revocation');
    act('app');act('recover');sign();
    act('disable');act('role',0);act('identity');
    say(I.checks(g.identity).filter(x=>!x.pass).length===2,'Offboarding catches both an orphaned grant and a surviving app session');
    act('exception');act('app');sign();
    say(g.credits===740 && g.identity.step===4 && !I.act(g,'sign') && I.snapshot(g.identity).control_publish,'Four reviews paid once and the publisher stays operational');
    const clean=I.normalize({seed:10,step:4,best:[-1,3],scores:[3,3],users:[{exists:true,grants:[true,true,true]}]});
    say(clean.step===0 && !clean.users[0].exists && !I.normalize(null).step,'Legacy and invalid identity saves remain playable');
    const budget=g.credits;
    say(!O.equip(g,'gear',5) && !O.equip(g,'jacket',3) && !O.equip(g,'__proto__',1) && O.equip(g,'gear',4),'Review rewards unlock independently and invalid options are rejected');
    say(O.equip(g,'gear',3) && O.equip(g,'gear',0) && O.equip(g,'gear',3) && !O.equip(g,'gear',3) && g.credits===budget-200,'Visor costs credits only on the first purchase');
    say(!O.upgrade(g,1) && O.upgrade(g,0) && !O.upgrade(g,0) && !O.upgrade(g,1) && O.bonus(g)===5,'Upgrade order and available funds enforced');
    g.credits=2000;
    say(O.upgrade(g,1) && !O.upgrade(g,2),'Relay requires all network shifts');
    g.yard.best.fill(3);
    say(O.upgrade(g,2) && g.credits===650 && O.bonus(g)===15 && same(O.normalize(g.operator,g),g.operator),'Kit bonus and owned items survive restore');
    const pay=(correct,level)=>{
      const h=Harbour.fresh(), call=h.ops.call={id:HARBOUR[0].id,seed:21,investigated:true};
      const answer=Operations.draw(call).decision;
      return Operations.settle({harbour:h,operator:{level},credits:0},call.seed,(answer+Number(!correct))%3).row.fee;
    };
    say(pay(true,3)-pay(true,0)===15 && pay(false,3)===pay(false,0),'Field kit only pays on correct on-call decisions');
    const probe=O.normalize({level:12,look:{skin:-3,gear:3,buddy:900},owned:['invalid']},g);
    say(probe.level===0 && probe.look.gear===2 && probe.look.skin===3 && !probe.owned.length,'Invalid kit and unowned outfits reset');
    say(I.replay(g) && !I.replay(g) && O.option(g,'gear',4).unlocked,'Best-score cosmetics stay earned on replay');
    act('roster',0);act('create');act('enrol',0);act('role',0);
    say(sign().pay===0 && g.credits===650 && g.identity.best[0]===3,'Identity replay improves stars without paying again');
  }

  // Beacon Station · two independent services and a shared public board.
  {
    const S=Station, X=StationExport, g={station:S.fresh(),credits:0};
    const restore=s=>S.normalize(JSON.parse(JSON.stringify(s)));
    const line=(k,op)=>S.hosts[k].commands.find(c=>c[0]===op)[1];
    const inspect=(r,k)=>['status','logs','access'].every(op=>S.command(r,k,line(k,op))?.ok);
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    S.hosts.forEach((host,k)=>host.commands.forEach(([op,text])=>{
      say(S.parse(k,text)===op && !S.parse(1-k,text),host.name+' guide command · '+op);
    }));
    say(!S.available(g.station,1) && !S.submit(g,1,0) && !S.replay(g.station,0),'No late shifts or premature replay');
    const first=g.station.runs[0];
    say(!S.command(first,0,line(0,'start')).ok && !first.on[0],'Collect context before a start');
    say(!S.command(first,1,line(1,'logs')) && !S.command(first,0,'systemctl status beacon; echo hello').ok &&
      !S.command(first,0,'stat -c "%a %U %G" /other').ok && !first.audit.length,'Only the assigned hosts, commands and paths can change this lab');
    say(S.parse(0,'systemctl status beacon')==='status' && S.parse(1,'get-service pierdisplay')==='status' &&
      S.parse(1,'ICACLS C:\\Pier\\layout.ini /grant:r PierSvc:R')==='repair','Common console spellings work');
    S.cases.forEach((c,i)=>{
      const r=g.station.runs[i];
      say(!S.probe(r) && !S.verified(r) && X.issues(r).length>0,c.title+' opens without proof');
      if (i===3) say(S.screen(r)===r.sailing && !S.exact(r,1),'Working display still fails excess permission check');
      if (i===4) say(S.status(r,1)==='Running' && !S.ready(r,1) && S.screen(r)==='STALE','A running worker can retain an old sailing');
      for(const k of c.scope) {
        const tag=c.title+' · '+S.hosts[k].name;
        say(inspect(r,k) && S.inspected(r,k),tag+' status, event log and file evidence');
        if (!S.exact(r,k)) {
          if (!r.on[k]) say(!S.command(r,k,line(k,'start')).ok,tag+' checks file before starting');
          say(S.command(r,k,line(k,'repair')).ok && !S.inspected(r,k) && !r.tested,tag+' edit invalidates file evidence and probe');
          S.command(r,k,line(k,'access'));
        }
        if (!r.on[k]) {
          say(S.command(r,k,line(k,'start')).ok && !S.inspected(r,k) && !r.tested,tag+' start requires a fresh status check');
          S.command(r,k,line(k,'status'));
        }
        say(!S.submit(g,i,0) && same(restore(g.station),g.station),tag+' unsent checks and repair state survive backup');
      }
      say(S.probe(r) && S.screen(r)===r.sailing && X.issues(r).length===0 && X.rows(r).filter(v=>v[0]==='Current').length===7,c.title+' verifies both services and exact permissions');
      const result=S.submit(g,i,0);
      say(result?.score===3 && result.pay===c.pay && !S.submit(g,i,0) && !S.command(r,c.scope[0],line(c.scope[0],'logs')) &&
        same(restore(g.station),g.station),c.title+' signed record and one-time reward');
    });
    say(g.credits===930 && S.count(g.station)===5 && S.stars(g.station)===15,'All shifts pay $930 and earn 15 stars');
    g.operator=Operator.fresh();
    say(Operator.equip(g,'buddy',4) && Operator.normalize(g.operator,g).look.buddy===4,'Beacon fox available on a completed save');
    const old=g.station.runs[1].seed;
    S.replay(g.station,1);
    const r=g.station.runs[1];
    say(old!==r.seed && Operator.option(g,'buddy',4).unlocked,'A new shift preserves the companion reward');
    inspect(r,0);
    for(let j=0;j<30;j++) S.command(r,0,'chmod 660 /srv/beacon/sailings.csv');
    say(r.mode==='600' && r.audit.length===4 && restore(g.station).runs[1].unsafe,'Broader grants are blocked without inflating the save');
    for(const op of ['repair','start','status','access']) S.command(r,0,line(0,op));
    S.probe(r);
    say(!S.submit(g,1,2).ok && S.submit(g,1,0).score===1 && g.credits===930 &&
      g.station.best[1]===3,'A corrected handoff preserves best stars without repaying');
    const bad=S.normalize({runs:[{seed:1,signed:true,on:[true,true],tested:true,audit:['0start','0unknown','1repair']}],best:[]});
    say(!bad.runs[0].signed && !bad.runs[0].on[0] && S.normalize().runs.length===5,'Only validated console actions reconstruct lab state');
  }

  // Cloudline · same-account storage decisions and preserved opening evidence.
  {
    const C=Cloud, g={cloud:C.fresh(),credits:0,operator:Operator.fresh()};
    const restore=()=>C.normalize(JSON.parse(JSON.stringify(g.cloud)));
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const solutions=[['charts'],['charts'],['crew'],['off','crew','charts']];
    const hit=r=>C.events(r).findIndex(e=>C.match(r,e));
    say(!C.available(g.cloud,1) && !C.sign(g,1,0) && !Operator.equip(g,'jacket',5),'Cloudline progression and flight suit start locked');
    C.flights.forEach((f,i)=>{
      const r=g.cloud.runs[i], opening=C.events(r);
      const check=(ok,note)=>say(ok,f.title+' · '+note);
      const samples=Array.from({length:40},(_,j)=>C.start(i,j+1));
      check(samples.every(x=>C.events(x).length===5 && C.events(x).filter(e=>C.match(x,e)).length===1 &&
        !!C.events(x)[hit(x)].errorCode===(i===1||i===2)),'exactly one matching request with the right outcome across 40 flights');
      check(C.checks(r).length===18 && C.checks(r).filter(row=>row.expected).length===3,'three approved and fifteen forbidden paths');
      check(!C.test(r) && !C.set(r,0,'off') && !C.sign(g,i,0) && !C.pin(r,9),'no changes before investigation');
      check(C.pin(r,hit(r)) && !C.pin(r,hit(r)) && !C.test(r) && !C.sign(g,i,0),'evidence alone cannot clear the flight');
      check(!C.set(r,0,'bad') && !C.set(r,-1,'crew') && !C.set(r,0,'__proto__'),'only scoped rule edits');
      if(i===2){
        check(C.decide(C.policy(r),C.target(r)).reason==='Explicit deny · Bucket','deny overrides a role grant');
        C.set(r,0,'off');
        check(!C.test(r) && C.checks(r).every(x=>x.allowed===x.expected) && !C.sign(g,i,0),'an explicit guard is still required when all 18 requests pass');
      }
      if(i===3)check(C.decide(C.policy(r),C.target(r)).reason==='Allow · Bucket','independent bucket grant');
      solutions[i].forEach((value,j)=>C.set(r,j,value));
      check(!r.tested && !C.sign(g,i,0) && same(restore(),g.cloud),'draft survives a backup and needs a fresh test');
      check(C.test(r) && !C.findings(r).length && same(opening,C.events(r)),'repaired access and immutable opening events');
      const file=JSON.parse(CloudExport.json(r));
      check(same(file.policies,C.policy(r)) && same(file.openingEvents,opening) && Object.keys(file).length===3,'offline JSON contains only the exercise');
      const result=C.sign(g,i,0);
      check(result?.pay===f.pay && result.score===3 && !C.sign(g,i,0) && !C.set(r,0,'off') && same(restore(),g.cloud),'one award and read-only signed review');
    });
    say(g.credits===900 && C.stars(g.cloud)===12 && C.count(g.cloud)===4 && Operator.equip(g,'jacket',5),'all flights unlock the Flight suit');
    const seed=g.cloud.runs[0].seed;
    C.replay(g.cloud,0);
    const r=g.cloud.runs[0];
    say(seed!==r.seed && !C.pin(r,(hit(r)+1)%5) && restore().runs[0].miss,'replay rotates evidence and remembers incorrect pins');
    C.pin(r,hit(r));C.set(r,0,'charts');C.test(r);
    say(!C.sign(g,0,1).ok && C.sign(g,0,0).score===1 && g.cloud.best[0]===3 && g.credits===900,'replay keeps the higher score and pays once');
    const bad=C.normalize({runs:[{seed:12,pinned:true,picks:['bad'],tested:true,signed:true}],best:[3]});
    say(!bad.runs[0].signed && !bad.runs[0].tested && C.normalize(null).runs.length===4,'invalid drafts cannot remain signed and old saves open');
  }

  // Undercurrent · observation, context and sharing are separate decisions.
  {
    const I=Intel,g={intel:I.fresh(),operator:Operator.fresh(),credits:0};
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const restore=()=>I.normalize(JSON.parse(JSON.stringify(g.intel)));
    say(!I.available(g.intel,1)&&!I.sign(g,1)&&!Operator.equip(g,'buddy',5),'Later reports and Moon jelly start locked');
    I.cases.forEach((c,i)=>{
      const check=(ok,label)=>say(ok,c.title+' · '+label);
      const r=g.intel.runs[i], q=I.packet(r), pair=I.correlate(q)[0];
      const samples=Array.from({length:60},(_,n)=>I.packet(I.start(i,n+1)));
      check(samples.every(s=>s.events.length===9 && new Set(s.events.map(e=>e.id)).size===9 &&
        I.correlate(s,1).length===0 && I.correlate(s).length===1 && I.correlate(s,10).length===2),
        'unique five-minute pair and unrelated later observations across 60 seeds');
      check(samples.every(s=>I.correlate(s)[0].expired===(i===2)),'expiry assessed at the time of the hit');
      check(pair.ids.every(id=>q.events.some(e=>e.id===id&&e.device===q.report.device)),'pair belongs to assigned device');
      check(!I.pin(r,'outside')&&!I.link(r)&&!I.choose(r,'action',0)&&!I.sign(g,i)&&!IntelExport.handoff(r),'evidence required before handoff');
      check(I.pin(r,pair.ids[1])&&same(restore(),g.intel)&&!I.link(r),'a single pin survives backup');
      check(I.pin(r,pair.ids[0])&&!I.pin(r,q.events[0].id)&&I.link(r)&&!I.pin(r,pair.ids[0]),'reverse pin order works and linked pair stays fixed');
      check(!I.choose(r,'audience',4)&&!I.choose(r,'action',-1)&&!I.choose(r,'signed',1)&&!I.sign(g,i),'handoff needs valid choices');
      check(I.choose(r,'action',0)&&I.choose(r,'audience',[0,2,1,0,1][i])&&same(restore(),g.intel),'draft audience follows the report marking');
      const out=I.sign(g,i);
      check(out?.score===3&&out.pay===c.pay&&!I.sign(g,i)&&!I.choose(r,'action',1)&&same(restore(),g.intel),'one-time pay and signed restore');
      const handoff=IntelExport.handoff(r);
      check(same(JSON.parse(IntelExport.json(r)),q)&&Object.keys(q).length===2&&handoff.startsWith(q.report.handling)&&
        handoff.includes(I.spec(r).action)&&pair.ids.every(id=>handoff.includes('  '+id+'  ')),'original packet and marked handoff with both citations');
    });
    say(g.credits===1150&&I.count(g.intel)===5&&I.stars(g.intel)===15&&Operator.equip(g,'buddy',5),'Moon jelly awarded on completion');
    const previous=I.spec(g.intel.runs[4]).action;
    I.replay(g.intel,4);
    const r=g.intel.runs[4],q=I.packet(r),pair=I.correlate(q)[0];
    say(previous!==I.spec(r).action&&Operator.option(g,'buddy',5).unlocked,'final replay changes the decision and keeps the companion');
    const duplicate=q.events.find(e=>e.summary.includes('Repeat notice'));
    I.pin(r,pair.ids[0]);I.pin(r,duplicate.id);
    say(!I.link(r)&&restore().runs[4].miss,'a repeated sensor message is not independent context');
    I.pin(r,duplicate.id);I.pin(r,pair.ids[1]);I.link(r);
    I.choose(r,'action',1);I.choose(r,'audience',3);
    const rejected=I.sign(g,4);
    say(!rejected.assessment&&!rejected.sharing&&restore().runs[4].revised&&!r.signed,'unsupported response and public sharing rejected');
    I.choose(r,'action',0);I.choose(r,'audience',1);
    say(I.sign(g,4).score===1&&g.credits===1150&&g.intel.best[4]===3,'correction preserves the best result without paying twice');
    const invalid=I.normalize({best:[3],runs:[{seed:1,pins:['E0','E0'],linked:true,signed:true,action:0,audience:0}]});
    say(!invalid.runs[0].linked&&!invalid.runs[0].signed&&I.normalize().runs.length===5,'invalid pins cannot restore a signed report and old saves load');
  }

  // Turnstile · changes must satisfy the specification and player tests.
  {
    const T=Turnstile,g={turnstile:T.fresh(),operator:Operator.fresh(),credits:0};
    const restore=()=>T.normalize(JSON.parse(JSON.stringify(g.turnstile)));
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const lines=['current and signed_in','owner and session_ok','session_ok and (owner or crew and assigned)',
      'session_ok and owner and post and csrf_ok','(owner or crew and assigned) and csrf_ok and post and session_ok'];
    say(!T.available(g.turnstile,1)&&!T.ship(g,1)&&!Operator.equip(g,'gear',6),'Later releases and Prism shades start locked');
    const trial=T.start(0);
    for(const bad of ['','unknown','current()','True or signed_in()','current\npass','return True','current or 1','current; True','current and (']){
      T.edit(trial,bad);
      say(!!T.run(trial).error&&!TurnstileExport.python(trial),'Invalid booking expression stays out of Python exports · '+bad);
    }
    T.releases.forEach((c,i)=>{
      const check=(ok,note)=>say(ok,c.title+' · '+note);
      const r=g.turnstile.runs[i],yes=[3,3,13,15,61][i],no=[1,1,5,7,53][i];
      const baseline=T.run(r);
      check(!baseline.pass&&!baseline.ready&&!T.ship(g,i),'previous version needs a repair');
      check(baseline.rows.length===[4,4,16,16,64][i]&&baseline.rows.filter(x=>x.expected).length===[1,1,5,1,5][i],'every combination of trusted facts');
      check(!T.record(r,-1,true)&&!T.record(r,T.size(r),false)&&!T.record(r,0,1)&&!T.edit(r,'a'.repeat(181)),'bounded tests and code');
      check(T.edit(r,lines[i])&&!r.ran&&T.run(r).pass&&!T.ship(g,i),'passing code alone needs a regression test');
      check(T.record(r,yes,true)&&T.record(r,no,true)&&!r.ran&&T.run(r).mistakes.length===1&&!T.ship(g,i),'incorrect predictions block shipping');
      check(T.record(r,no,false)&&r.tests.length===2&&T.select(r,no)&&same(restore(),g.turnstile),'editing a prediction preserves draft and switches');
      const result=T.run(r);
      check(result.ready&&result.score===3&&result.caught&&result.boundary,'player tests catch the previous mistake and isolate one fact');
      check(T.remove(r,no)&&!T.ship(g,i)&&T.record(r,no,false)&&T.run(r).ready,'removal invalidates the last run');
      check(T.edit(r,'True')&&!T.ship(g,i)&&!T.run(r).pass&&T.edit(r,lines[i])&&T.run(r).ready,'changed code must be checked again');
      const script=TurnstileExport.python(r);
      check(script.includes('return '+lines[i])&&script.includes('def test_my_case_'+no+'(')&&script.includes('unittest.TestCase'),'export includes the repair and saved tests');
      const out=T.ship(g,i);
      check(out?.pay===c.pay&&out.score===3&&!T.ship(g,i)&&!T.edit(r,'False')&&!T.remove(r,no)&&same(restore(),g.turnstile),'single release fee and read-only restore');
    });
    say(T.stars(g.turnstile)===15&&g.credits===1200&&Operator.equip(g,'gear',6),'Full pier pays $1200 and unlocks Prism shades');
    const old=g.turnstile.runs[4].code;
    T.replay(g.turnstile,4);
    const finale=g.turnstile.runs[4];
    T.edit(finale,old);T.record(finale,51,true);
    say(T.run(finale).score===1&&T.ship(g,4)?.pay===0&&g.turnstile.best[4]===3&&Operator.option(g,'gear',6).unlocked,'alternate reissue regression and retained reward');
    const extra=T.start(1);T.edit(extra,lines[1]);T.record(extra,0,false);T.record(extra,3,true);
    say(T.run(extra).score===2,'two opposite decisions without a single-switch comparison');
    const full=T.start(4);
    for(let n=0;n<8;n++)T.record(full,n,false);
    say(!T.record(full,8,true)&&T.record(full,0,true)&&full.tests.length===8,'eight tests with replacement');
    const corrupt=T.normalize({best:[3],runs:[{code:'invalid()',mask:-1,ran:true,shipped:true,tests:[null]}]});
    say(!corrupt.runs[0].shipped&&!corrupt.runs[0].ran&&T.normalize().runs.length===5,'bad drafts cannot be marked shipped on import');
  }

  // Cold Trace · preserve the capture and rebuild the timeline
  {
    const C=Cold,X=ColdExport,g={cold:C.fresh(),credits:0,operator:Operator.fresh()};
    const restore=()=>C.normalize(JSON.parse(JSON.stringify(g.cold)));
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    C.cases.forEach((c,i)=>{
      const r=g.cold.runs[i],p=C.packet(r),k=p.hashes.indexOf(p.master),rows=C.relevant(r);
      const check=(ok,label)=>say(ok,'Cold Trace '+(i+1)+' · '+label);
      check(C.available(g.cold,i)&&!C.available(g.cold,i+1)&&!C.replay(g.cold,i),'sequential intake');
      check(!C.accept(r,k)&&!C.pin(r,rows[0].id)&&!X.python(r)&&!X.report(r),'unverified evidence stays isolated');
      check(C.compare(r)&&!C.accept(r,1-k)&&p.copies[1-k]+'\n'===p.data&&C.accept(r,k)&&C.verified(r),'final LF changes the digest');
      check(X.python(r).includes(p.master)&&!C.accept(r,k)&&same(restore(),g.cold),'verified transfer and reference survive restore');
      check(same(p,C.packet(C.start(i,r.seed)))&&new Set(p.records.map(e=>e.id)).size===p.records.length,'stable capture with distinct record IDs');
      if(i===1)check(p.records.some(e=>e.inode===p.inode&&e.volume==='LAB')&&rows.every(e=>e.volume==='RAIL'&&e.mtime===rows[0].mtime)&&rows[2].ctime>rows[1].ctime,'same number on spare volume and later status change');
      if(i===2)check(Date.parse(rows[1].recorded)>Date.parse(rows[2].recorded)&&C.utc(rows[1])<C.utc(rows[2])&&Date.parse(rows[1].recorded)-Date.parse(C.utc(rows[1]))===60000,'clock error distinct from offset');
      check(rows.length===(i===3?4:3)&&!C.pin(r,'missing')&&rows.every(e=>C.pin(r,e.id)&&same(restore(),g.cold)),'resume each selection');
      check(!C.file(g,i,C.target(r))&&C.check(r)==='linked'&&!C.pin(r,rows[0].id)&&!X.report(r),'lock verified sequence before filing');
      const out=C.file(g,i,C.target(r)),report=X.report(r);
      check(out?.pay===c.pay&&out.score===3&&!C.file(g,i,C.target(r))&&same(restore(),g.cold),'pay once and restore filed case');
      check(p.hashes.every(h=>report.includes(h))&&rows.every(e=>report.includes(e.recorded)&&report.includes(C.utc(e))),'receipt retains both hashes and both times');
    });
    say(g.credits===1150&&C.stars(g.cold)===12&&Operator.equip(g,'jacket',6),'Summit Rail unlocks Glacier parka');
    const first=C.target(g.cold.runs[3]);
    C.replay(g.cold,3);
    const r=g.cold.runs[3],p=C.packet(r),rows=C.relevant(r);
    C.compare(r);C.accept(r,p.hashes.indexOf(p.master));
    const other=p.records.find(e=>!rows.includes(e));
    C.pin(r,other.id);rows.slice(1).forEach(e=>C.pin(r,e.id));
    say(C.check(r)==='scope'&&C.pin(r,other.id)&&C.pin(r,rows[0].id)&&C.check(r)==='order','separate wrong transfer and wrong chronology feedback');
    r.pins.slice().forEach(id=>C.pin(r,id));rows.forEach(e=>C.pin(r,e.id));
    say(C.check(r)==='linked'&&C.target(r)!==first&&C.file(g,3,first)?.ok===false&&same(restore(),g.cold),'replay requires a new finding');
    const result=C.file(g,3,C.target(r));
    say(result.pay===0&&result.score===1&&C.stars(g.cold)===12&&g.credits===1150,'revision retains best and cannot farm credits');
    const bad=JSON.parse(JSON.stringify(g.cold));
    bad.runs[0].copy=1-bad.runs[0].copy;
    say(!C.normalize(bad).runs[0].filed&&!C.normalize().best.some(Boolean),'reject excluded copy on import and migrate older profiles');
  }

  // Nightfall · staged work, owner checks, simulated status page and recovery objectives
  {
    const N=Night,X=NightExport,g={night:N.fresh(),operator:Operator.fresh(),credits:0};
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const restore=s=>same(N.normalize(JSON.parse(JSON.stringify(s))),s);
    const order=(s,i)=>N.assign(s,i,N.read(s).rows[i].phase?-1:N.sources(s,i).findIndex(t=>t.includes('approved, digest matches, drill passed')));
    const approve=g=>N.publish(g,N.choices(g.night).findIndex(x=>!x.why));
    say(!N.dispatch(g.night)&&!N.publish(g,0)&&!N.replay(g)&&!N.assign(g.night,-1,0)&&!N.assign(g.night,0,-1),'Nightfall rejects empty and invalid orders');
    say(order(g.night,0)&&!order(g.night,0)&&order(g.night,1)&&!order(g.night,2)&&N.remove(g.night,0)&&N.remove(g.night,1),'Two crew limit, no double booking, reversible draft');
    say(!Operator.equip(g,'buddy',6)&&!X.report(g.night)&&!N.training(g.night).length,'No early closeout or owl');
    for(const alt of [false,true]){
      const s=g.night,rush=alt?3:2,other=alt?2:3;
      say(N.urgent(s)===rush&&N.read(s).rows[rush].target===48&&N.read(s).rows[other].target===60,'Urgent service follows exercise variant');
      if(!alt)say(N.assign(s,0,0)==='reject'&&s.sourceMiss&&!s.queue.length,'Rejected copy stays isolated');
      const shifts=[[0,1],[0,rush],[1,rush],[rush,other],[other,4],[4]];
      shifts.forEach((team,n)=>{
        const check=(ok,label)=>say(ok,'Nightfall '+(alt?'market':'ferry')+' shift '+(n+1)+' · '+label);
        if(n===1)check(!order(s,1),'sign-in required before testing a staged booking service');
        check(team.every(i=>order(s,i)===true)&&restore(s),'assign and restore crew queue');
        check(N.dispatch(s)&&!N.dispatch(s)&&!order(s,4)&&s.pending&&N.hours(s)===(n+1)*12&&restore(s),'one shift then pause for bulletin');
        check(!X.report(s)&&N.choices(s).filter(x=>!x.why).length===1&&!N.publish(g,3),'one supported bulletin and no premature report');
        if(n===2){
          const row=N.read(s).rows[rush];
          check(row.phase===2&&!row.at&&X.csv(s).includes(',held\n'),'owner refusal keeps outage running');
          if(!alt)check(N.publish(g,N.choices(s).findIndex(x=>x.why)).why&&s.pending&&s.noticeMiss&&restore(s),'correct an unsupported claim before advancing');
        }
        const out=approve(g);
        check(!s.pending&&!N.publish(g,0)&&restore(s)&&out.pay===(!alt&&n===5?1350:0),'publish once and restore');
      });
      const d=N.read(s);
      say(d.met===5&&d.score===(alt?8:6)&&s.best===d.score&&d.rows.every(a=>a.target===a.at),'Recovery exactly at the target counts');
      say(X.report(s).includes('5/5 recovery targets')&&X.csv(s).trim().split('\n').length===17&&N.training(s).length===1,'All five outage starts and eleven crew results exported');
      say(g.credits===1350&&Operator.option(g,'buddy',6).unlocked&&N.replay(g)&&g.night.best===d.score&&restore(g.night),'Replay retains reward and best score');
    }
    const slow={night:N.fresh(),credits:0};
    for(const i of [4,4,0,0,3,3,1,1,2,2,2]){
      order(slow.night,i);N.dispatch(slow.night);approve(slow);
    }
    const late=N.read(slow.night);
    say(late.done&&late.met===1&&late.score===4&&N.hours(slow.night)===132&&restore(slow.night),'Late crews can finish after the three-day window');
    const invalid=N.normalize({watches:[[[0,1],[0,1]]],pending:true,best:99});
    say(same(invalid,N.fresh())&&same(N.normalize(),N.fresh()),'Reject conflicting assignments and migrate older saves');
  }

  // Highrise · hiring, independent scope and evidence checks, promotion and replay
  {
    const H=Highrise,X=HighriseExport,solutions=[[0,0,1],[0,1,3],[1,2,2],[0,3,4]];
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const restored=s=>same(s,H.normalize(JSON.parse(JSON.stringify(s))));
    say(same(H.fresh(),H.normalize())&&!H.training(H.fresh()).length,'Earlier careers start with no invented promotions');
    for(const order of [[0,2,1,3],[1,0,2,3],[2,1,0,3]]){
      const s=H.fresh(),g={highrise:s,credits:0,operator:Operator.fresh()};
      const pick=(i,values)=>values.every((n,j)=>H.edit(s,i,j,n));
      say(!H.hire(s,0)&&!H.select(s,3)&&H.select(s,order[0])&&!H.available(s,3)&&!X.report(s),'Choose a specialty before hiring');
      order.forEach((i,j)=>{
        const check=(ok,label)=>say(ok,'Highrise '+i+' · '+label);
        const r=s.runs[i],n=Math.min(j,2);
        if(j<3)check(!H.available(s,i)&&H.hire(s,n)&&!H.hire(s,n)&&!H.hire(s,(n+1)%3),'seat capacity and duplicate hires');
        check(H.available(s,i)&&!H.assign(s,i,4)&&H.assign(s,i,n)&&!H.run(s,i)&&!X.python(i,r),'reviewer and clause requirements');
        check(!H.edit(s,i,2,'0')&&!H.edit(s,i,-1,1)&&pick(i,solutions[i])&&restored(s),'save draft and reject unknown clauses');
        check(s.team.every(m=>H.assign(s,i,m)&&H.advice(i,r).length>10),'each recruited reviewer contributes');
        const out=H.run(s,i);
        check(out.pass&&out.exam.errors.length===0&&out.sample.ids.length>0&&X.python(i,r).includes(H.sql(r))&&restored(s),'sample and assessment pass before handoff');
        check(H.edit(s,i,0,2)&&!H.file(g,i,0)&&!H.run(s,i).pass&&restored(s),'desk join fails and editing invalidates approval');
        check(pick(i,solutions[i])&&H.run(s,i).pass&&!H.file(g,i,2).ok&&!H.file(g,i,7)&&restored(s),'unsupported claims require revision');
        const paid=H.file(g,i,0);
        check(paid.pay===H.cases[i].pay&&paid.score===1&&!H.file(g,i,0)&&H.count(s)===j+1&&!H.select(s,2)&&restored(s),'one fee and one promotion');
        check(!H.edit(s,i,2,0)&&!H.assign(s,i,n)&&!H.run(s,i)&&H.replay(s,i)&&!H.replay(s,i)&&restored(s),'signed evidence locked until replay');
        check(!same(H.data(i),H.data(i,true))&&H.assign(s,i,n)&&pick(i,solutions[i])&&H.run(s,i).pass&&H.file(g,i,0).pay===0&&restored(s),'new sample and better score without extra pay');
        if(j===1)check(Operator.equip(g,'dye',6)&&!Operator.equip(g,'jacket',7),'solar reward before coat');
      });
      say(g.credits===1650&&H.stars(s)===12&&Operator.equip(g,'jacket',7)&&X.report(s).includes('Director'),'Director pay, wardrobe and record');
      const bad=JSON.parse(JSON.stringify(s));bad.wins[order[0]].picks=[0,0,99];
      say(!H.count(H.normalize(bad)),'No imported promotion with invalid first query');
    }
    const exact=H.result(1,{picks:[0,1,4]});
    say(!exact.pass&&exact.exam.errors.some(e=>e.b.age_days===e.a.limit_days),'Recovery excludes the deadline itself');
    const missing=H.result(0,{picks:[1,0,1]});
    say(!missing.pass&&missing.sample.errors.some(e=>!e.b&&e.want),'Inner join loses missing approvals');
    say(H.result(2,{picks:[0,2,2]}).pass,'Retention accepts an equivalent left join');
  }

  // Crosscurrent · frozen coverage, session evidence, handoffs and replay
  {
    const H=Crosscurrent,X=CrossExport,s=H.fresh();
    const g={cross:s,shop:{},harbour:{ops:{office:0}},highrise:{team:[]},
      yard:{best:[0,0,0,0,0,0]},operator:Operator.fresh(),credits:0};
    const restored=()=>H.normalize(JSON.parse(JSON.stringify(s)),g);
    say(!H.lock(g)&&!H.deploy(s,0)&&!Operator.equip(g,'gear',7),'City starts without coverage or a Tide visor');
    say(H.toggle(g,'review',0)&&!H.toggle(g,'review',1)&&!H.lock(g),'One reviewer cannot cover two transfers');
    say(H.toggle(g,'route',2)&&!H.toggle(g,'route',3),'Backup capacity has a separate limit');
    for(let tour=1;tour<=4;tour++){
      say(H.lock(g)&&!H.toggle(g,'route',2)&&!H.advance(s),'Plan stays fixed until all four visits');
      for(const i of [1,2,0,3]){
        say(H.deploy(s,i)&&!H.visit(s,0)&&!H.deploy(s,3),'Only one incident at a time');
        const a=s.active,p=H.packet(a),ids=p.link.map(e=>e.id);
        const first=a.week===3;
        say(a.review===(i===0)&&a.route===(i===2)&&p.live===(i===2||a.support===2),'Site cover and incoming support');
        say(p.allow===(tour%2?i!==0:a.support===1)&&p.requested===(tour%2?H.sites[i].restricted:H.sites[i].needed),'Observed decision follows the requested duty');
        say(!H.flip(a,0)&&!H.test(a)&&!H.finish(g,1),'No change without evidence');
        if(first){
          const extra=p.events.find(e=>e.subject!==p.id).id;
          [extra,ids[1],ids[2]].forEach(id=>H.pin(a,id));
          say(H.conclude(a,1)==='scope','Exclude other staff');
          H.pin(a,extra);H.pin(a,ids[0]);
          say(H.conclude(a,1)==='order','Sequence the evidence');
          ids.forEach(id=>H.pin(a,id));
        }
        ids.forEach(id=>H.pin(a,id));
        if(first)say(H.conclude(a,0)==='claim','Claim must match the application');
        say(H.conclude(a,Number(p.allow))==='linked'&&!H.pin(a,ids[0]),'Link and freeze three events');
        a.access.forEach((x,j)=>{if(x!==(j===1||j===2))H.flip(a,j);});
        if(first){
          H.flip(a,3);
          say(!H.test(a)&&!H.finish(g,1),'Anonymous access blocks closure');
          H.flip(a,3);
        }
        say(H.test(a)&&!H.finish(g,0),'A handoff is required');
        H.flip(a,0);H.flip(a,0);
        say(!H.ready(a)&&H.test(a),'Retest after any edit');
        say(JSON.stringify(s)===JSON.stringify(restored())&&H.ready(restored().active),'Verified save resumes');
        const bad=JSON.parse(JSON.stringify(s));bad.active.pins=['E99'];
        say(!H.ready(H.normalize(bad,g).active),'An imported test flag cannot bypass the evidence');
        const next=i%2+1,result=H.finish(g,next);
        say(result.score===(first?1:3)&&result.pay===(tour===1?450:0)&&s.support===next&&!H.deploy(s,i),'Scores, unique pay and relief');
      }
      say(H.advance(s)&&!H.advance(s)&&!s.locked,'New tour after four different districts');
    }
    say(g.credits===1800&&H.stars(s)===12&&s.history.length===12&&X.log(s).includes('Week 18'),'Retain best score and the last twelve visits');
    say(Operator.equip(g,'gear',7)&&Operator.normalize(g.operator,g).look.gear===7,'Restored visor stays equipped');
    g.highrise.team=[0,1];g.shop.staff=2;g.harbour.ops.office=2;g.yard.best.fill(1);
    say(H.capacity(g).review===3&&H.capacity(g).route===3,'Career progress increases both budgets');
  }

  // Free Roam · use the same routes as the on-screen controls
  {
    const H=Roam,s=H.fresh(),g={roam:s,operator:Operator.fresh(),credits:0};
    const go=id=>{
      const path=H.route(s,H.points(s).find(p=>p.id===id));
      return path&&path.every(d=>H.move(s,d))&&H.near(s,id);
    };
    const restored=()=>JSON.stringify(s)===JSON.stringify(H.normalize(JSON.parse(JSON.stringify(s))));
    say(!H.travel(s,2)&&!H.enter(s,'records')&&!H.loot(s)&&!H.collect(s,'talk'),'Street interactions need proximity');
    say(!Operator.equip(g,'jacket',8)&&!H.resolve(g,H.packet(s).kind),'No reward before investigation');
    for(let round=0;round<2;round++){
      const kinds=new Set();
      for(const i of [0,3,1,2]){
        if(s.area!==i)say(go('tram')&&H.travel(s,i),'Reach station '+i);
        if(round)say(H.replay(s)&&!H.replay(s),'One replay at a time');
        const p=H.packet(s);kinds.add(p.kind);
        say(go('talk')&&restored(),'Walk to a contact and save position');
        H.dispatch(s);
        say(H.collect(s,'talk')&&!H.link(s,p.match),'Staff cannot approve their own loan');
        for(const room of ['shop','records']){
          say(go(room)&&H.enter(s,room)&&go('desk')&&H.collect(s,'desk')&&restored(),'Enter '+room+' and inspect equipment');
          say(go('exit')&&H.enter(s,'exit')&&restored(),'Walk back to the street');
        }
        const evidence=JSON.parse(RoamExport.evidence(s));
        const row=evidence.rows.find(r=>r.serial===evidence.tag);
        const finding=!row?3:p.observed>=row.end?1:row.area!==p.site?2:0;
        say(finding===p.kind&&!H.link(s,'bad')&&H.link(s,row?row.id:'none')&&restored(),'Select the serial before judging scope');
        say(!H.resolve(g,(finding+1)%4)&&H.resolve(g,finding)&&!H.resolve(g,finding),'Justified decision closes once');
        say(go('crate')&&H.loot(s)===!round&&!H.loot(s)&&restored(),'Locker contents are unique');
      }
      say(kinds.size===4&&g.credits===1200&&H.count(s)===4,'Four distinct findings and one payout per area');
    }
    say(H.travel(s,0)&&Operator.equip(g,'jacket',8)&&Operator.normalize(g.operator,g).look.jacket===8,'Tram pass and Courier rig');
    for(const i of [0,1,2,3]){
      if(i)H.travel(s,i);
      say(H.local(s).call===1&&!H.answer(g,2,0)&&!H.answer(g,1,1)&&H.answer(g,1,0)&&restored(),'Independent verification before action');
      say(H.answer(g,2,0)&&!H.answer(g,2,0)&&restored(),'Each street call pays only once');
    }
    say(g.credits===1500&&H.calls(s)===4,'All patrol and street call earnings');
    const broken=H.normalize({area:9,x:4,y:8,room:8,runs:[{steps:-3,gear:true,linked:true,closed:true}]});
    say(!H.total(broken)&&!H.count(broken)&&H.open(broken,broken.x,broken.y),'Broken imported patrol recovers safely');
    for(let i=0;i<4;i++)for(let room=0;room<3;room++){
      const m=H.fresh();m.area=i;m.room=room;
      const reachable=H.points(m).every(p=>H.route(m,p)!==null);
      say(reachable&&H.props(m).every(([x,y])=>!H.open(m,x,y)),'Reachable landmarks and solid props '+i+'/'+room);
    }
  }

  // Underground · locked rules, rival scoring and four story branches
  {
    const U=Underground,s=U.fresh(),g={under:s,operator:Operator.fresh(),credits:0};
    const restore=()=>JSON.stringify(s)===JSON.stringify(U.normalize(JSON.parse(JSON.stringify(s))));
    say(!U.style(s,0,2)&&!Operator.equip(g,'buddy',7)&&!U.choose(s,0),'No reputation rewards or early branch');
    for(let season=0;season<4;season++){
      if(season)say(U.again(s)&&!U.again(s)&&restore(),'A new season keeps earned rewards');
      for(let j=0;j<3;j++){
        if(j)say(!U.active(s)&&U.choose(s,j===1?season>>1:season%2)&&!U.choose(s,0)&&restore(),'Choose each fork once');
        const i=U.stage(s),c=U.rounds[i],rule=U.policy(c),t=U.build(i,s.season,1);
        say(!U.lock(s)&&U.test(s)&&U.tune(s,4,1)&&!U.lock(s),'Edits invalidate the practice result');
        say(U.tune(s,4,0)&&!U.tune(s,3,9)&&!U.tune(s,-1,0),'Rule controls have fixed bounds');
        rule.forEach((n,k)=>U.tune(s,k,n));
        say(U.test(s)&&!JSON.parse(UnderExport.evidence(s)).heat.length&&restore(),'Practice hides the scored data');
        say(U.lock(s)&&!U.tune(s,1,0)&&!U.lock(s)&&restore(),'The committed rule survives reload');
        const [player,fast,quiet]=U.race(i,s.season,rule).entries;
        say(t.length===8&&player.points===100&&fast.extra===1&&fast.points===90&&quiet.missed>0&&quiet.points<90,'Rivals use the same evidence with different thresholds');
        const proof=U.build(i,s.season,2)[0].rows;
        const when=U.alarm(proof,rule);
        say(Number.isInteger(when)&&!U.finish(g,when-1)&&!!U.finish(g,when)&&!U.finish(g,when)&&restore(),'Only the first valid page closes the heat');
      }
      say(U.board(s)[0]===300&&U.rep(s)===90&&g.credits===1200,'Best reputation and one-time payouts');
      say(U.style(s,0,2)&&U.style(s,1,2)&&U.style(s,2,2)&&restore(),'All three advanced furnishings persist');
    }
    say(s.endings===15&&Operator.equip(g,'buddy',7)&&Operator.normalize(g.operator,g).look.buddy===7,'Four endings and the Vesper companion');
    const bad=U.normalize({season:1,best:[30,30,30],room:[2,2,2],results:[[0,0,0,0,4]],desk:{rule:[0,1,1,1,1],tested:false,locked:true}});
    say(!U.rep(bad)&&!bad.desk.locked&&bad.room.every(n=>n===0),'Invalid imported awards and locks are dropped');
    const loss=U.race(0,2,[0,0,0,0,0]);
    say(!loss.win&&loss.gain<30,'A weak rule can lose the heat');
  }

  {
    const O=Operator,g={credits:0,done:{},operator:O.fresh(),induction:O.induction()};
    say(!g.induction.step&&!g.induction.earned,'Legacy saves stay out of the tutorial');
    say(!O.induction({step:'jobs',earned:1}).step&&!O.induction({step:'bad'}).step,'Invalid tutorial progress is ignored');
    say(O.induction({step:'verify'}).step==='verify','The verification prompt resumes');
    say(O.slots.skin.every((_,i)=>O.option(g,'skin',i).cost===0&&O.option(g,'skin',i).unlocked),'All skin tones are free');
    say(!O.equip(g,'buddy',8)&&!O.equip(g,'jacket',9)&&!O.equip(g,'dye',7),'First shift gear starts locked');
    g.induction=O.induction({step:'jobs',earned:true});
    say(O.equip(g,'buddy',8)&&O.normalize(g.operator,g).look.buddy===8,'Pip persists after verification');
    g.done['1']={a:true};g.done['2']={a:false};
    say(O.equip(g,'jacket',9)&&!O.equip(g,'dye',7),'One contract earns the jacket');
    g.done['2'].a=true;g.done['3']={a:true};
    say(O.equip(g,'dye',7)&&O.normalize(g.operator,g).look.dye===7&&g.credits===0,'Three distinct solves earn Afterglow');
    g.done={};g.induction=O.induction();
    const look=O.normalize(g.operator,g).look;
    say(!look.buddy&&!look.jacket&&!look.dye,'Restoring a save removes unearned pieces');
  }

  say(SOURCES.length > 5 && SOURCES.every(x => x.length === 3 && /^https:\/\//.test(x[2])), 'sources have a name, a reason and a secure address');
  const h = document.createElement('h2'); h.textContent = R.fail.length ? `${R.fail.length} FAILED` : `All ${R.pass} tests passed`; h.className = R.fail.length ? 'no' : 'ok'; out.prepend(h);
})();
