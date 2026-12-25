/* Small worked examples use only fixed, offline Python snippets. */
window.Learning = (function () {
  'use strict';
  // A vertical bar on either side marks the one piece the learner can change.
  const guides = {
    1: {
      title:'Send a message', start:'Pip needs a sign for the lab. Code is a set of instructions. Python is the language we’ll use. In Python, `print` shows a message on screen.',
      src:'print(|"Lab"|)', other:'"Lab"', why:'The round brackets tell Python to run the action. The quotes mark where the message starts and ends. Only the letters between them appear on the sign.',
      aim:'Change the sign to Vault. Which piece belongs between the round brackets?', swap:'"Vault"', wrong:'"vault"',
      hint:'Python copies the letters exactly. Look at the first letter on the sign.', finish:'You changed the message and kept the action. Next you’ll give the message a name so you can use it again.'
    },
    2: {
      title:'A number on a sign', start:'Room 7 is next to room 8. Pip wants to calculate the next room number. Read the part inside the round brackets first.',
      src:'print(|7 + 1|)', other:'71', why:'Python adds the two numbers first. Then `print` shows the answer. Spaces around `+` make it easier to read. `7+1` works too.',
      aim:'Now the sign needs the digits 7 and 1 side by side, like the label 71. Which change will do that?', swap:'"7" + "1"', wrong:'7+1',
      hint:'Changing the gaps around + leaves the numbers alone. Put quotes around each digit to treat it as text.', finish:'Quotes turn each digit into text. With two pieces of text, `+` joins them. You’ll use this to build a computer’s name.'
    },
    3: {
      title:'Where is the cutoff?', start:'A sign-in is an attempt to enter an account. Here, `fails` holds the number of unsuccessful tries. `>=` means “at least”.',
      src:'fails = |5|\nif fails >= 5:\n    print("hold")\nelse:\n    print("go")', other:'go', why:'Five is enough. The line under `if` runs because the test passed. Python skips the other path under `else`.',
      aim:'Make Pip show go. Which count falls below the cutoff?', swap:'4', wrong:'6',
      hint:'Six is still at least five. Find the number just below five.', finish:'At four, the first test fails and Python takes the other path. Next you’ll add a middle path for a warning.'
    },
    4: {
      title:'One time or every time?', start:'Pip visits two rooms. A loop repeats a step for each item in a list. The spaces before a step put it inside the loop.',
      src:'for room in ["A", "B"]:\n    print(room)\n|print("end")|', other:'A\nend\nB\nend', why:'The first print runs for A, then B. The last print lines up with `for`, so it runs just once after both rooms.',
      aim:'Make end appear after each room. Dots below stand for spaces.', swap:'    print("end")', wrong:'print( "end" )',
      hint:'Spaces inside the parentheses leave the line outside the loop. Move the whole line to the right.', finish:'Both actions now repeat. In your task the lights must go out once. Which line should start at the left edge?'
    },
    5: {
      title:'Who is on the list?', start:'A badge carries a name. The list in square brackets holds the names allowed in. The word `in` asks whether a name is on that list.',
      src:'staff = ["ana", "bo"]\nprint(|"jo"| in staff)', other:'True', why:'Python checked jo against both names. Neither matched. `False` is Python’s way of answering no.',
      aim:'Find the badge that gets a yes. Watch the spelling.', swap:'"bo"', wrong:'"Bo"',
      hint:'A capital B and a lowercase b count as different letters. Compare the badge with the list.', finish:'An exact match gave `True`, meaning yes. Your program can use that answer in an `if` to decide who gets in.'
    },
    6: {
      title:'Read one detail', start:'Imagine a form with two boxes. Each box has a label and a value. Python keeps these pairs together in a dictionary, written with curly braces.',
      src:'door = {"name": "lab",\n        "locked": True}\nprint(door[|"name"|])', other:'name', why:'The square brackets ask for one box by its label. Python finds `"name"` in the form and reads the value beside it, `"lab"`.',
      aim:'Which label will tell Pip whether the door is locked?', swap:'"locked"', wrong:'"name"',
      hint:'The name box only tells you which room it is. Look for the label beside True.', finish:'You read a yes or no answer. The same lookup works for the next door, even if its answer changes.'
    },
    networks: {
      title:'A delivery address', start:'A network connects devices so they can exchange messages. An IP address is a delivery address for a device on that network. Pip has two delivery labels.',
      src:'labels = ["desk", "till"]\nprint(labels[|0|])', other:'till', why:'Python counts positions from zero. The first label is at position 0 and the second at 1.',
      aim:'Pick the position of the till.', swap:'1', wrong:'0', hint:'Zero selected the desk. Move forward one place.', finish:'A position picks one item out of a list. An address tells a network where to send a message.'
    },
    defence: {
      title:'A permission check', start:'A permission says which action someone may take. A visitor can read a notice. Can they change it too?',
      src:'allowed = ["read"]\nprint(|"edit"| in allowed)', other:'True', why:'The permission list contains only read. Having one permission does not grant every action.',
      aim:'Choose an action the visitor can take.', swap:'"read"', wrong:'"delete"', hint:'Compare the action with the one entry in the list.', finish:'Ask which action someone needs, then check whether that specific action is allowed.'
    },
    scope: {
      title:'What did the owner allow?', start:'Before any security test, the owner defines its scope. That means exactly what you have permission to test. Today only the practice site is included.',
      src:'scope = ["practice"]\nprint(|"shop"| in scope)', other:'True', why:'The shop belongs to the same owner, but the permission names only the practice site.',
      aim:'Pick the site covered by the permission.', swap:'"practice"', wrong:'"office"', hint:'The office is missing from the written list.', finish:'Check the written limits first. If something is unclear, pause and ask the owner.'
    },
    response: {
      title:'Read the event log', start:'A log is a diary kept by a computer. Each entry records something that happened. This list runs from earliest to latest.',
      src:'log = ["sign in", "open", "save"]\nprint(log[|0|])', other:'save', why:'Position 0 gives the earliest entry here. This person signed in before they opened the file.',
      aim:'Which position shows the event just before save?', swap:'1', wrong:'2', hint:'Counting starts at zero, so 2 selects the third event.', finish:'Put events in time order before deciding what happened. One entry rarely tells the whole story.'
    },
    wire: {
      title:'Read a delivery label', start:'A packet is a small piece of a network message. Its header is like an envelope showing where it came from and where it is going.',
      src:'label = {"from": "desk",\n         "to": "printer"}\nprint(label[|"to"|])', other:'desk', why:'The label to points to the destination. Reading from would give the sender.',
      aim:'Which label gives you the sender?', swap:'"from"', wrong:'"to"', hint:'The printer received the message. Look for where it started.', finish:'You have the two ends of this message. Check the direction before interpreting a reply.'
    },
    validation: {
      title:'Check a form', start:'Input is information someone gives a program. A form asks for a seat number from 1 to 5. Validation means checking the answer against those rules.',
      src:'seat = |6|\nprint(1 <= seat <= 5)', other:'True', why:'The seat must pass both limits. Six is above the highest seat, so Python answers False.',
      aim:'Which seat passes both limits?', swap:'5', wrong:'0', hint:'Zero is under the upper limit, but it is below the first seat.', finish:'Five is exactly on the upper limit. A useful check tests both ends of the allowed range.'
    },
    signal: {
      title:'Is this unusual?', start:'A baseline describes what usually happens. This office normally gets up to four deliveries. Pip flags days above that number for review.',
      src:'deliveries = |4|\nprint(deliveries > 4)', other:'True', why:'The sign `>` means strictly more than. Four still fits the usual pattern.',
      aim:'Which count would prompt a review?', swap:'5', wrong:'3', hint:'Three is still inside the usual range.', finish:'An unusual count is a reason to ask what changed. It could simply be a busy day.'
    },
    policy: {
      title:'Two checks at the gate', start:'A policy is a rule for a decision. At this gate, visitors need a badge and an escort. True means present and False means missing.',
      src:'badge = True\nescort = |False|\nprint(badge and escort)', other:'True', why:'With `and`, both checks have to pass. A badge alone leaves the second requirement unmet.',
      aim:'The escort arrives. What value records that change?', swap:'True', wrong:'False', hint:'False still marks the escort as missing.', finish:'Both checks now pass. Test each requirement separately when a decision surprises you.'
    },
    people: {
      title:'Check the source', start:'An unexpected message claims to be from support. You can verify it by calling the number in a directory you already trust.',
      src:'directory = "desk 4"\nmessage = |"desk 7"|\nprint(message == directory)', other:'True', why:'Two equals signs compare the labels. A different number is a reason to pause.',
      aim:'Which label matches the directory?', swap:'"desk 4"', wrong:'"desk 14"', hint:'Compare the whole label, including every digit.', finish:'Matching text alone cannot prove who sent the message. Use the trusted directory to make contact yourself.'
    },
    software: {
      title:'Check the parts list', start:'An app can use code from other projects. Each project it relies on is a dependency. Pip keeps a list of the ones used by this app.',
      src:'parts = ["maps", "clock"]\nprint(|"clock"| in parts)', other:'False', why:'Clock appears on the list. If that project needs a fix, this app is worth checking.',
      aim:'Which project is missing from this list?', swap:'"camera"', wrong:'"maps"', hint:'Maps is the first item, so it is present.', finish:'A parts list helps narrow a review. You would still check which version the app uses.'
    },
    final: {
      title:'Sort incoming reports', start:'Triage means deciding what needs attention first. Pip reviews reports marked urgent before ordinary requests.',
      src:'priority = |"normal"|\nprint(priority == "urgent")', other:'True', why:'A normal request does not match the urgent label. You can keep it in the regular queue.',
      aim:'Choose the label that sends a report for immediate review.', swap:'"urgent"', wrong:'"routine"', hint:'Compare the label on the right of the two equals signs.', finish:'A clear rule gives the same decision for the same evidence. Check which evidence each case supplies.'
    }
  };
  const chapters=['networks','defence','scope','response','wire','validation','signal','policy',null,'final','people','software'];
  const guide=m=>guides[m.ch===8?m.id:chapters[m.ch]];
  function run(g,piece) {
    const [before,original,after]=g.src.split('|'), code=before+(piece??original)+after;
    return {code,output:output(code)};
  }
  function output(code){
    const out=[], it=new Py.Interp(code,{max:300,print:v=>out.push(v)});
    for(const _ of it.run()) { /* short authored examples only */ }
    return out.join('\n');
  }

  // The review prompts change the context. Their answers come from Python.
  const recall = {
    1:[
      ['What word will appear on the ticket?', 'seat = "Balcony"\nprint(seat)', 'The name `seat` stores Balcony. Printing the name reads its value.'],
      ['What will the screen show?', 'team = "Red"\nprint("team")', 'Quotes tell Python to show the word itself.'],
      ['What is the final destination?', 'stop = "Park"\nstop = "Lake"\nprint(stop)', 'The second assignment replaces Park with Lake before the print runs.']
    ],
    2:[
      ['What label will appear?', 'row = "4"\nprint(row + "2")', 'Both pieces are text. Joining them keeps both digits.'],
      ['What is the next ticket number?', 'n = 19\nprint(str(n + 1))', 'The addition happens first. Then `str` converts 20 into text.'],
      ['Type the full room sign, including any space.', 'print("Bay " + str(3))', 'The space before the closing quote is part of the label.']
    ],
    3:[
      ['Does this bag go to the desk or the belt?', 'weight = 8\nif weight > 8:\n    print("desk")\nelse:\n    print("belt")', 'Eight equals the limit. Only a heavier bag goes to the desk.'],
      ['Which ticket does the child get?', 'age = 12\nif age >= 12:\n    print("full")\nelse:\n    print("half")', 'The equals sign in `>=` includes a child who is exactly twelve.'],
      ['Which sign lights up?', 'seats = 0\nif seats == 0:\n    print("full")\nelse:\n    print("open")', 'Two equals signs ask if the two numbers are equal. Here they are.']
    ],
    4:[
      ['How many times does the bell ring?', 'rings = 0\nfor stop in ["A", "B", "C"]:\n    rings += 1\nprint(rings)', 'The indented step adds one per stop. The final count is printed once.'],
      ['How many receipts are printed?', 'receipts = 0\nfor item in ["tea", "cake"]:\n    price = 3\nreceipts += 1\nprint(receipts)', 'The count increases after the loop because the line starts at the left edge.'],
      ['Which colour is last?', 'for paint in ["red", "blue"]:\n    last = paint\nprint(last)', 'The second pass replaces red with blue. The print waits until the loop is over.']
    ],
    5:[
      ['Type True or False. Is this exact name on the list?', 'guests = ["Kim", "Sam"]\nprint("kim" in guests)', 'Names must match exactly. Capital K differs from lowercase k.'],
      ['How many items are missing?', 'lost = 0\nfor x in ["pen", "cup", "key"]:\n    if x not in ["pen"]:\n        lost += 1\nprint(lost)', 'The cup and key each add one. The pen is present.'],
      ['Type True or False. Is the seat free?', 'taken = [2, 4, 6]\nprint(5 not in taken)', 'The number 5 is missing from the list, so `not in` gives True.']
    ],
    6:[
      ['What colour does the function send back?', 'def colour(car):\n    return car["paint"]\nprint(colour({"paint": "silver"}))', 'The function looks up the paint field. The outer print shows the returned value.'],
      ['Type True or False. Can the film start?', 'def ready(ticket, lights):\n    return ticket and lights\nprint(ready(True, False))', 'Both checks must pass. The second one fails.'],
      ['What does the café charge?', 'def cost(member):\n    if member:\n        return 4\n    return 6\nprint(cost(True))', 'The first return ends this call immediately. Python never reaches the second return.']
    ]
  };
  const day=86400000, gaps=[1,3,7,14,30];
  function normalize(raw,done,now=Date.now()){
    const result={};
    for(const m of MISSIONS){
      const id=m.id, record=done[id];
      if(!record?.a)continue;
      const v=raw?.[id], first=Date.parse(record.when);
      const due=Number.isSafeInteger(v?.due)&&v.due>0&&v.due<=now+31*day ? v.due :
        (Number.isFinite(first)&&first<=now ? first : now)+day;
      result[id]={due,level:Number.isInteger(v?.level)&&v.level>=0&&v.level<gaps.length?v.level:0,
        turn:Number.isSafeInteger(v?.turn)&&v.turn>=0&&v.turn<1e6?v.turn:0,retry:v?.retry===true};
    }
    return result;
  }
  function queue(g,now=Date.now()){
    return MISSIONS.filter(m=>g.done[m.id]?.a && g.memory[m.id]?.due<=now)
      .sort((a,b)=>Number(g.memory[b.id].retry)-Number(g.memory[a.id].retry)||g.memory[a.id].due-g.memory[b.id].due);
  }
  function schedule(g,id,ok,now=Date.now()){
    const v=g.memory[id];
    if(!g.done[id]?.a||!v||v.due>now)return false;
    if(ok){
      v.level=v.retry?0:Math.min(gaps.length-1,v.level+1);
      v.due=now+gaps[v.level]*day;
      v.turn++;
    }else{
      v.level=0;
      v.due=now+10*60000;
    }
    v.retry=!ok;
    return true;
  }
  function question(m,turn){
    const list=recall[m.id];
    if(!list)return m.quiz[turn%m.quiz.length];
    const [q,code,why]=list[turn%list.length];
    return {q,code,why,answer:output(code)};
  }
  const delay=(v,now)=>v.due<=now?'Ready now':v.due-now<3600000?'In '+Math.ceil((v.due-now)/60000)+' min':
    v.due-now<=day?'In '+Math.ceil((v.due-now)/3600000)+' hr':'In '+Math.ceil((v.due-now)/day)+' days';

  function nextStep(id,w){
    switch(id){
      case '1':
        if(!w.d.open.office)return 'Keep the first two lines. They put office under the name `door` and run `unlock(door)`.';
        if(!w.d.open.lab)return 'The office opened. Now give `door` the value `"lab"` on a new line, then run the same action again. Lines starting with `#` are notes.';
        return 'Office and lab are open. Which name should go in the last pair of quotes to open the vault?';
      case '2':
        if(w.d.ok[w.d.want[0]])return 'You reached the first server. Build the next name by adding 1 before you turn the number into text. Use `connect` again.';
        return 'This time the city is `'+w.vars.city+'` and the number is `'+w.vars.number+'`. Your first name should look like `'+w.d.want[0]+'`. The dash goes inside quotes. Use `str(number)` to turn the number into text.';
      case '3':return 'Start with the count, `'+w.vars.fails+'`. Ask “at least 5?” first. Only if the answer is no should you ask “at least 3?” Choose one action in total.';
      case '4':return Object.keys(w.d.shut).length===w.vars.doors.length?
        'The doors are locked. Put the switch at the left edge so it runs once after the loop.':
        'There are '+w.vars.doors.length+' rooms. Showing a name with `print` leaves that door open. Which action locks one door? Keep it inside the loop.';
      case '5':return w.vars.queue.every(b=>w.d.a[b])?
        'You handled each person. Add one to `away` for each refusal, then record the total just once after the loop.':
        'Trace one badge by hand. Is `"'+w.vars.queue[0]+'"` on the staff list? Put that yes or no test inside the loop so it runs for every person.';
      case '6':return 'Check one example. A locked fire exit fails even with a working camera. Handle that exception first. Then check both the lock and camera for ordinary doors.';
      default:return '';
    }
  }
  function ui(A){
    const {app,$,esc,mark,paint}=A;
    const shuffle=(a,b)=>Math.random()<.5?[a,b]:[b,a];
    const intro=(m,task=false)=>{
      const g=guide(m);
      return `<button class="lp-start" data-walk="${m.id}"><span>${task?'Try a smaller example':'Try it with Pip'} →</span><small>${esc(g.title)} · 3 steps</small></button>`;
    };
    function walk(m,opener){
      const g=guide(m), first=run(g);
      const s=A.sheet('lp-sheet','');
      s.setAttribute('aria-label','Practice with Pip');
      const done=()=>{A.closeSheet();opener.focus({preventScroll:true});};
      function draw(step,body){
        s.innerHTML=`<div class="lp-line"><b>Pip · ${step} of 3</b><button class="chip" data-lp-end>Close</button></div>
          <div class="lp-progress" style="--step:${step}"></div>
          <h2 tabindex="-1">${esc(g.title)}</h2>${body}`;
        $('[data-lp-end]',s).onclick=done;
        $('h2',s).focus({preventScroll:true});s.scrollTop=0;
      }
      const code=(src)=>`<pre class="code">${paint(src)}</pre>`;
      const result=value=>`<div class="lp-result"><small>Python displayed</small><pre>${esc(value)}</pre></div>`;
      const choices=(items,spaces=false)=>`<div class="lp-options">${items.map((t,i)=>`<button data-lp-pick="${i}">${esc(spaces?t.replace(/ /g,'·'):t)}</button>`).join('')}</div>`;
      function predict(){
        const options=shuffle(first.output,g.other);
        draw(1,`<p>${mark(g.start)}</p>${code(first.code)}<p><b>What will appear?</b> Pick one to run the code. Your guess costs nothing.</p>${choices(options)}`);
        s.querySelectorAll('[data-lp-pick]').forEach((b,i)=>b.onclick=()=>{
          draw(2,`<p>${options[i]===first.output?'You predicted it. Let’s see why.':'Look at what happened. Which part surprised you?'}</p>
            ${code(first.code)}${result(first.output)}<p>${mark(g.why)}</p><button class="btn" data-lp-change>Change one thing →</button>`);
          $('[data-lp-change]',s).onclick=change;
        });
      }
      function change(){
        const options=shuffle(g.swap,g.wrong), [before,part,after]=g.src.split('|');
        draw(3,`<p>${mark(g.aim)}</p><pre class="code">${esc(before)}<mark>${esc(part)}</mark>${esc(after)}</pre>
          <p class="cap">Pick a replacement for the yellow part.</p>${choices(options,m.id==='4')}<div class="lp-note" role="status"></div>`);
        s.querySelectorAll('[data-lp-pick]').forEach((b,i)=>b.onclick=()=>{
          const item=options[i], r=run(g,item), ok=item===g.swap;
          $('mark',s).textContent=item;
          const note=$('.lp-note',s);
          if(!ok){
            b.disabled=true;
            note.innerHTML=result(r.output)+`<p>${mark(g.hint)} Try the other piece.</p>`;
          }else{
            $('.lp-options',s).remove();$('.cap',s).remove();
            note.innerHTML=result(r.output)+`<p>${mark(g.finish)}</p><button class="btn" data-lp-finish>${opener.closest('.card')?'Continue lesson':'Back to task'} →</button><button class="chip" data-lp-replay>Try again</button>`;
            $('[data-lp-replay]',s).onclick=predict;
            $('[data-lp-finish]',s).onclick=()=>{done();if(opener.closest('.card'))$('#next').click();};
          }
          note.scrollIntoView({block:'nearest'});
        });
      }
      predict();
    }

    function banner(manual=false){
      const g=A.G, due=queue(g), list=Object.values(g.memory);
      if(!list.length || (!manual&&!due.length))return '';
      const next=Math.min(...list.map(v=>v.due));
      return `<button class="lp-start lp-review" data-recall><span>Memory practice · ${due.length} due →</span><small>${due.length?'Recall an earlier lesson. No stars at stake.':'Next review · '+delay({due:next},Date.now())+' · Practise early'}</small></button>`;
    }
    function review(opener){
      const g=A.G, due=queue(g), early=!due.length;
      const batch=(early?MISSIONS.filter(m=>g.memory[m.id]).sort((a,b)=>g.memory[a.id].due-g.memory[b.id].due):due).slice(0,3);
      if(!batch.length)return;
      const s=A.sheet('lp-sheet','');
      s.setAttribute('aria-label','Memory practice');
      let at=0;
      const close=()=>{ A.closeSheet();if(opener.isConnected)opener.focus({preventScroll:true}); };
      function ask(){
        const m=batch[at], v=g.memory[m.id], q=question(m,v.turn);
        let locked=false;
        s.innerHTML=`<div class="lp-line"><b>${early?'Practice':'Review'} · ${at+1} of ${batch.length}</b><button class="chip" data-lp-end>Close</button></div>
          <h2 tabindex="-1">${esc(m.name)}</h2><p>${mark(q.q)}</p>
          ${q.code?`<pre class="code">${paint(q.code)}</pre><form class="lp-input"><label>Type what appears on screen<input class="field" maxlength="60" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></label><button class="btn" type="submit">Check answer</button></form>`:
          '<p class="cap">Try to answer from memory first.</p><button class="btn" data-lp-options>See choices</button>'}
          <button class="chip" data-lp-show>Show me how</button><div role="status" class="lp-note"></div>`;
        $('h2',s).focus({preventScroll:true});s.scrollTop=0;
        $('[data-lp-end]',s).onclick=close;
        function answer(ok,reveal=false){
          if(locked)return;
          locked=true;
          const correct=q.code?q.answer:q.a[q.c];
          if(!early&&schedule(g,m.id,ok)){
            A.save();
            const manual=!!$('#mbody'), html=banner(manual);
            if(html){opener.outerHTML=html;opener=$('[data-recall]');}
            else opener.remove();
          }
          s.querySelectorAll('form, [data-lp-show], [data-lp-options], .lp-options').forEach(node=>node.remove());
          const note=$('.lp-note',s);
          note.innerHTML=`<b>${ok?'Correct':reveal?'Walk through it':'Let’s check the reasoning'}</b><pre class="cmd">${esc(correct)}</pre>
            <p>${mark(q.why)}</p><p class="cap">${early?'Early practice leaves your review date unchanged.':ok?'Next review in '+gaps[v.level]+(v.level?' days.':' day.'):'Try this question again in 10 minutes. You keep your stars.'}</p>
            <button class="btn" data-lp-forward>${at+1<batch.length?'Next review':'Finish'}</button>
            <button class="chip" data-stage="0" data-m="${m.id}">Revisit lesson</button>`;
          $('[data-lp-forward]',s).onclick=()=>{if(++at<batch.length)ask();else close();};
          note.scrollIntoView({block:'nearest'});
        }
        $('[data-lp-show]',s).onclick=()=>answer(false,true);
        if(q.code){
          $('form',s).onsubmit=e=>{
            e.preventDefault();
            const input=$('input',s), value=input.value.trim();
            if(!value){input.focus();return;}
            input.blur();answer(value===q.answer);
          };
        }else{
          const b=$('[data-lp-options]',s);
          b.onclick=()=>{
            const choices=q.a.map((t,i)=>({t,i}));
            for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
            const row=el('div',{class:'lp-options lp-stack'});
            choices.forEach(({t,i})=>row.append(el('button',{type:'button',onclick:()=>answer(i===q.c)},t)));
            b.replaceWith(row);row.scrollIntoView({block:'nearest'});
          };
        }
      }
      ask();
    }
    app.addEventListener('click',e=>{
      const b=e.target.closest('[data-walk],[data-recall]');
      if(!b)return;
      if(b.hasAttribute('data-recall'))review(b);
      else walk(MISSIONS.find(m=>m.id===b.dataset.walk),b);
    });
    return {intro,banner};
  }
  return {ui,guide,run,normalize,queue,schedule,question,recall,nextStep};
})();
