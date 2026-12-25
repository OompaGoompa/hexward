/* Syntax help is read-only. Only the six fixed prediction exercises run here. */
window.CodeGuide = (function () {
  'use strict';
  const trials = [
    {title:'Names or text?', src:'door = "lab"\nprint(door)', choices:['door','lab','"lab"'],
      hint:'A name without quotes stands for the value you saved.', why:'Python looks up `door` and prints its value. `print("door")` would show the word door instead.'},
    {title:'Which space stays?', src:'print("7 " + "1")', choices:['71','8','7 1'],
      hint:'Look just before the closing quote after 7. That space belongs to the text.', why:'The space after 7 is part of the first string. The spaces around `+` only help us read the code. Remove those two and the result stays the same.'},
    {title:'Inside the boundary', src:'fails = 5\nif fails >= 5:\n    print("hold")\nelse:\n    print("go")', choices:['hold','go','hold\ngo'],
      hint:'`>=` includes a count of exactly five. The first matching branch runs.', why:'`>=` is one operator. Keep the two symbols together. `>` alone would leave 5 out.'},
    {title:'What repeats?', src:'for n in [1, 2]:\n    print(n)\nprint("end")', choices:['1\nend\n2\nend','1\n2\nend','2\nend'],
      hint:'Only the line indented under `for` repeats.', why:'The first print runs twice, once per item. The last line lines up with `for`, so it runs once after the loop.'},
    {title:'Which badge?', src:'staff = ["ana", "bo"]\nprint("ana " in staff)', choices:['True','ana','False'],
      hint:'Compare the characters between the quotes, including the space.', why:'`in` looks for a matching list item. The badge has a trailing space, so it differs from `"ana"`.'},
    {title:'Read a record', src:'def ready(d):\n    return d["locked"]\nprint(ready({"locked": True}))', choices:['True','locked','d'],
      hint:'Follow the innermost call. Which value is stored under the key `"locked"`?', why:'`ready(...)` receives a dictionary. `d["locked"]` reads one value. `return` sends that value back to `print`.'}
  ];
  const normalize = raw => trials.map((_,i)=>Array.isArray(raw) && raw[i]===true);
  const count = g => normalize(g.syntax).filter(Boolean).length;
  function grade(g,i,choice) {
    if (!Number.isInteger(i) || !trials[i] || !Number.isInteger(choice) || !trials[i].choices[choice]) return false;
    const out=[], test=trials[i];
    const it=new Py.Interp(test.src,{max:2000,print:t=>out.push(t)});
    for(const _ of it.run()) { /* capture only the printed values */ }
    if(out.join('\n')!==test.choices[choice])return false;
    g.syntax=normalize(g.syntax);
    g.syntax[i]=true;
    return true;
  }

  // Keep strings and comments intact, including on unfinished lines in the editor.
  function parts(line) {
    return line.match(/#[^\n]*|[frb]?(?:"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)|[a-z_]\w*|0x[\da-f]+|\d+(?:\.\d+)?|\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|\/=|<<|>>|\S/gi)||[];
  }
  const word = t => /^[a-z_]\w*$/i.test(t||'');
  const value = t => t && (word(t) ? !Py.KW.has(t)||['True','False','None'].includes(t) : /^(?:[)\]}]|[frb]?['"]|\d)/i.test(t));
  const strings = t => /^[frb]?["']/i.test(t);
  const dictionary = {
    print:'Show the values inside these parentheses on screen. With multiple inputs, `print` normally adds a space between them.',
    str:'Turn the value inside these parentheses into text so you can use it as part of a message.',
    int:'Turn the input into a whole number. If the input is text, it needs to describe a whole number.',
    len:'Count the items in a collection or the characters in a string.',
    range:'Generate numbers for a loop. The count stops before the end value.',
    sorted:'Return a new list in order. The original collection stays unchanged.',
    append:'Add one item to the end of a list.', split:'Break text into a list of pieces.', join:'Combine strings using the text before the dot as the separator.',
    get:'Look up a key and use a fallback if it is missing.', items:'Read each key together with its value.',
    lower:'Return the text in lowercase.', strip:'With empty parentheses, return the text without spaces or other whitespace at either end.',
    startswith:'Check whether the text starts with the supplied value.', endswith:'Check whether the text ends with the supplied value.',
    replace:'Return text with the specified replacement made.', sum:'Add up the numbers in a collection.',
    min:'Find the smallest value.', max:'Find the largest value.', abs:'Find the distance of a number from zero.'
  };
  const concepts = [
    ['if','Test a condition. The indented action runs when it is true. Parentheses around the condition are optional.'],
    ['elif','Try this condition only if the earlier branches failed. Align `elif` with `if`.'],
    ['else','Handle the remaining case. `else:` needs no condition, so the colon follows the word directly.'],
    ['for','Repeat the indented steps for each item. The name after `for` takes the next item from the collection after `in` each time the loop runs.'],
    ['while','Repeat the indented steps while the condition stays true.'],
    ['def','Define a function. The space after `def` separates it from the function name. The parentheses name the inputs. The indented steps run when you call the function.'],
    ['return','Send a value back and leave the function. `return` is a keyword, so it needs no parentheses. Leave a space before a name so Python can read the two words separately.'],
    ['break','Leave the nearest loop now.'],['continue','Skip the rest of this round and start the next one.'],
    ['pass','Leave a placeholder where Python expects an instruction. It does nothing.'],
    ['in','Check whether the item on the left is in the collection on the right.'],
    ['and','Both conditions must be true for the combined test to pass.'],
    ['or','At least one condition must be true for the combined test to pass.'],
    ['not','Reverse a truth test. `not False` gives `True`.'],
    ['True','A true or false value is called a Boolean. Keep the capital letters and leave off the quotes.'],
    ['False','`False` is a Boolean. `"False"` is text, so it behaves differently in a condition.'],
    ['None','A special value that represents no result. Leave off the quotes.'],
    ['==','Compare two values. The answer is `True` or `False`. A single `=` would assign a value.'],
    ['!=','Test whether two values differ. Keep both symbols together.'],
    ['>=','Greater than or equal to. Keep the symbols together.'],
    ['<=','Less than or equal to. Keep the symbols together.'],
    ['>','Strictly greater than. Equal values fail the test.'],['<','Strictly less than. Equal values fail the test.'],
    ['+=','Add the right side to the current value and keep the updated result on the left.'],
    ['-=','Subtract the amount on the right and save the result.'],
    ['*=','Multiply by the amount on the right and save the result.'],
    ['/=','Divide by the amount on the right and save the result.'],
    ['&','Compare corresponding bits of two integers. Each result bit is 1 only where both bits are 1.'],
    ['|','Compare corresponding bits of two integers. Each result bit is 1 where either bit is 1.'],
    ['^','Compare corresponding bits of two integers. Each result bit is 1 where the bits differ. Use `**` for powers.'],
    ['<<','Shift the bits of an integer to the left. Each place doubles its value.'],
    ['>>','Shift the bits of an integer to the right. Each place divides by two and rounds down.'],
    ['+','Add two numbers, join two pieces of text or combine two lists. Quoted digits count as text.'],
    ['-','Subtract one number from another or mark a negative number. A dash inside quotes is literal text.'],
    ['*','Multiply numbers or repeat a sequence.'],
    ['**','Raise the number on the left to the power on the right.'],
    ['/','Divide one number by another.'],['//','Divide and round down to a whole number.'],['%','Find what remains after dividing the left number by the right number.'],
    ['.','Look up the name after the dot on the value to its left. Parentheses run the action with that name.'],
    [',','Separate items or inputs. A space after a comma is for readability. The comma itself keeps the items separate.']
  ];
  // Pairs can span lines. Ignore punctuation inside strings and comments.
  function pairing(lines,index) {
    const closing={'(':')','[':']','{':'}'}, pending=[];
    for(const [row,line] of lines.entries()){
      for(const t of parts(line)){
        if(Object.hasOwn(closing,t))pending.push({t,row});
        else if([')',']','}'].includes(t)){
          const top=pending.pop();
          if(!top && row===index)return 'There is no opening bracket for `'+t+'`. Check for an extra closing bracket.';
          if(top && closing[top.t]!==t && (top.row===index||row===index))
            return 'The `'+top.t+'` on line '+(top.row+1)+' needs `'+closing[top.t]+'`. Check the `'+t+'` on line '+(row+1)+'. Close the innermost pair first.';
        }
      }
    }
    const missing=pending.reverse().find(item=>item.row===index);
    if(missing)return 'The opening `'+missing.t+'` needs a matching `'+closing[missing.t]+'`. Put it after the last item that belongs inside this pair.';
  }
  const closedString=t=>/^[frb]?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')$/i.test(t);
  const inline=t=>'`'+t+'`';
  const shortExample=t=>t.length<=46 && !t.includes('`');

  // Only vary whitespace beside a real operator. Never rewrite the contents
  // of a string, strip indentation or include a trailing comment in a pair.
  function spacing(line,tokens,indent,call) {
    const tips=[];
    if(indent)tips.push('The gap at the start is indentation. Line this step up with the other steps in its block.');
    const i=tokens.findIndex((t,i)=>i && word(tokens[i-1]) && (word(t)||/^\d/.test(t)));
    if(i>0){
      let end=i;
      while(word(tokens[end+1]))end++;
      const phrase=tokens.slice(i-1,end+1).join(' ');
      tips.push('Keep the words in '+inline(phrase)+' separate. Without the first space, Python would read '+inline(tokens[i-1]+tokens[i])+' as one name.');
    }
    const literals=tokens.filter(strings);
    const literal=literals.find(t=>t.includes(' '))||literals[0];
    if(literal){
      if(!closedString(literal))tips.push('Close the missing quote first so Python knows where the text ends.');
      else if(/^f/i.test(literal))tips.push('Spaces in the text outside the braces appear in the finished message.');
      else if(!shortExample(literal))tips.push('Spaces inside quotes are part of the text.');
      else if(literal.includes(' ')){
        const where=/ ["']$/.test(literal)?' at the end':/^[rb]?["'] /i.test(literal)?' at the start':'';
        tips.push('Spaces inside quotes count. In '+inline(literal)+', '+(where?'the space'+where:'each space')+' is part of the text.');
      }else{
        const extra=literal.slice(0,-1)+' '+literal.slice(-1);
        tips.push('Spaces inside quotes count. '+inline(extra)+' has one extra space at the end compared with '+inline(literal)+'.');
      }
    }
    const ops=['=','==','!=','>=','<=','+=','-=','*=','/=','+','-','*','/','%','**','//','>','<','&','|','^','<<','>>'];
    const indexes=[];
    let pos=indent.length;
    const starts=tokens.map(t=>{const start=line.indexOf(t,pos);pos=start+t.length;return start;});
    tokens.forEach((t,i)=>{
      if(ops.includes(t)&&value(tokens[i-1])&&tokens[i+1]&&!ops.includes(tokens[i+1]))indexes.push(i);
    });
    const joined=ops.filter(op=>op.length>1&&tokens.includes(op));
    if(joined.length)tips.push('Keep both characters of '+joined.map(inline).join(' and ')+' together.');
    if(indexes.length){
      function variant(gap){
        let text='', at=indent.length;
        for(const i of indexes){
          const left=starts[i-1]+tokens[i-1].length;
          text+=line.slice(at,left)+gap+tokens[i]+gap;
          at=starts[i+1];
        }
        return text+line.slice(at,pos);
      }
      const spaced=variant(' '), compact=variant('');
      if(shortExample(spaced)&&!literals.some(t=>!closedString(t)))
        tips.push(inline(spaced)+' and '+inline(compact)+' do the same thing. Spaces around '+(indexes.length===1?inline(tokens[indexes[0]]):'these symbols')+' help you read it.');
      else tips.push('Spaces on either side of '+inline(tokens[indexes[0]])+' make this line easier to read.');
    }
    if(tokens.includes(','))tips.push('The comma separates items. A space after it is optional.');
    if(call){
      const gap='The opening parenthesis already separates '+inline(call)+' from its inputs.';
      const src=line.slice(indent.length,pos);
      if(!indexes.length && shortExample(src) && tokens[0]===call && tokens[1]==='(' && tokens[tokens.length-1]===')'){
        const args=src.slice(call.length).trimStart();
        tips.push(inline(call+args)+' and '+inline(call+' '+args)+' both call '+inline(call)+'. The usual style leaves out the gap before `(`.');
      }else tips.push(gap+' No space is needed before `(`.');
    }
    if(!tips.length){
      if(tokens.includes('['))tips.push('The square brackets mark the edges. No spaces are needed beside them.');
      else if(tokens.includes(':'))tips.push('The colon marks a boundary on this line. No space is needed before it.');
      else if(tokens.length===1&&word(tokens[0]))tips.push('Keep '+inline(tokens[0])+' together. A space would split this word in two.');
      else tips.push('No extra spaces are needed here. Keep spaces between separate words.');
    }
    return tips.join(' ');
  }
  function explain(src,index=0,m={}) {
    const lines=Py.clean(src).split('\n');
    index=Math.min(Math.max(index,0),lines.length-1);
    const line=lines[index], raw=parts(line), tokens=raw.filter(x=>x[0]!=='#');
    const notes=[];
    const add=(key,text)=>{if(!notes.some(n=>n[0]===key))notes.push([key,text]);};
    if(!tokens.length){
      add(raw.length?'# Comment':'Blank line',raw.length?'A comment is a note for people. Python skips the text after `#` outside quotes. Write your instruction on its own line.':'Blank lines separate ideas. They do not run an action.');
      return notes;
    }
    if(tokens.some(t=>strings(t)&&!closedString(t)))
      add('Check quotes','Find the opening quote and close the text with the same kind of quote. If the text is an input to a function, close the quote before the parenthesis.');
    const warning=pairing(lines,index);
    if(warning)add('Check pair',warning);
    const has=t=>tokens.includes(t), first=tokens[0];
    const indent=line.match(/^[ \t]*/)[0];
    if(indent)add('Indent',`This line starts with ${indent.includes('\t')?'a tab or mixed spacing':indent.length+' spaces'}. Leading spaces show which block a step belongs to. Use four more spaces for each new level and line up steps in the same block.`);
    if(Py.KW.has(first)){
      const term=concepts.find(c=>c[0]===first);
      if(term)add(...term);
    }
    const stack=[], callNames=[];
    let callName;
    for(let i=0;i<tokens.length;i++){
      const t=tokens[i], before=tokens[i-1], next=tokens[i+1], parent=stack[stack.length-1];
      if(t==='('){
        const definition=tokens[i-2]==='def';
        const call=value(before)&&!definition;
        const outer=callNames[stack.length-1];
        callNames[stack.length]=call&&word(before)?before:null;
        stack.push(definition?'def':call?'call':'group');
        if(definition)continue;
        if(!call){
          add('( ) Group','These parentheses group parts of the line so Python works out the inside first. A comma can also group several values into a tuple.');
        }else{
          if(word(before)){
            if(!callName)callName=before;
            if(Object.hasOwn(dictionary,before))add(before,dictionary[before]);
            else if(m.tools && Object.hasOwn(m.tools,before))add(before,m.tools[before].doc+' The parentheses tell the game to run this tool.');
            else add(before,'The name before the parentheses tells Python which function to call.');
          }
          if(next===')')add('() Empty','Call the function now, with no inputs. Leaving off both parentheses would refer to the function without running it.');
          else add('( ) Call','The parentheses hold the inputs to a function. Python works out the inputs first, then calls the function. A name alone just refers to it.');
          if(parent==='call'&&outer&&word(before))add('Nested calls','Read from the inside out. Python runs `'+before+'` before `'+outer+'` so the outer call can use the result. Each call needs its own pair of parentheses.');
        }
      }else if(t==='['){
        const lookup=value(before);
        stack.push(lookup?'index':'list');
        if(lookup)add('[ ] Lookup','Square brackets after a value select an item. Use a position for a list or a key for a dictionary. Counting starts at zero.');
        else add('[ ] List','Square brackets here build a list. Commas separate the items. Empty brackets make an empty list.');
      }else if(t==='{'){
        stack.push('map');
        add('{ }','Curly braces hold a dictionary when each key has a colon and a value. Values alone make a set. Empty braces make an empty dictionary.');
      }else if(')]}'.includes(t))stack.pop();
      else if(t===':'){
        if(parent==='index')add('Slice','Select part of a sequence. Start at the first position and stop just before the second. A missing start or stop uses the corresponding edge of the sequence.');
        else if(parent==='map')add('Key : value','The key goes on the left of the colon and its value on the right.');
        else if(has('lambda'))add('lambda','The colon separates the inputs from the expression a short function returns.');
        else add(': Block','The colon starts a block. On the next line, indent the steps that belong to it. Return to the previous indent when the block ends.');
      }else if(t==='='){
        if(parent==='call'||parent==='def')add('Named input','Within a call, `=` supplies an input by name. Within a definition, it supplies a default value.');
        else add('= Assign','Work out the right side and save the result '+(i===1&&word(first)?'under the name '+inline(first):'on the left')+'. Use `==` to compare values.');
      }else if(strings(t)){
        add('Quotes',closedString(t)&&shortExample(t)&&!/^f/i.test(t)?'The quotes in '+inline(t)+' mark the beginning and end of the text. The quote marks themselves stay out of the value.':'Matching quotes mark the beginning and end of text.');
        if(/^f/i.test(t))add('f-string','The `f` before the quote lets you insert a value between braces inside the text. Keep the `f` next to the quote.');
      }
    }
    for(const [name,description] of m.vars||[])if(has(name))add(name,'The mission supplies `'+name+'`. It represents '+description+'. Use the name without quotes to read its value.');
    for(const [key,text] of concepts)if(has(key)&&!(key==='in'&&has('for')))add(key,text);
    if(raw.length!==tokens.length)add('# Comment','Python ignores the note after `#` outside quotes. Put code before the comment or on a new line.');
    if(!notes.length)add('Names','An unquoted name refers to a stored value. A bare function name refers to the function. Add parentheses to call it.');
    add('Spaces',spacing(line,tokens,indent,callName));
    return notes;
  }

  const tips=[
    '`door = "lab"` stores text. `unlock(door)` calls a game tool with that value. Leave quotes off `door` so Python reads the variable. A line starting with `#` is only a note.',
    '`number + 1` adds first. `str(number + 1)` turns that result into text. Join it to the city with `+`. In `"-"` the dash is text, so it appears in the name.',
    '`if` and `elif` start tests. Leave a space before `fails` to keep the words separate. Keep `>=` together. End the test with `:` and indent its action. `lock()` takes no input but still needs parentheses to run.',
    '`for door in doors:` has four separate words. `door` is one item, `doors` is the list. Indent `lock(door)` to repeat it. Line up `lights_off()` with `for` to run it once.',
    '`if badge in staff:` checks one badge. Use four spaces for `if` and `else` inside the loop, then eight for each action inside a branch. `away += 1` updates the count. Leave `write_log(away)` outside both blocks.',
    '`def safe(door):` names the input. `door["name"]` reads one entry from it. `==` compares two values. `return` sends back an answer and ends this call. It is a keyword, so `return True` needs no parentheses.'
  ];
  function shell(power=false) {
    return `<details class="cg-shell"><summary>Why the spaces in a command?</summary>
      <p>${power?'PowerShell':'The terminal'} reads the first word as a command. A space separates it from the next input.</p>
      <pre class="cmd">${power?'Get-Content notes.txt':'cat notes.txt'}</pre>
      <p>Here <code>notes.txt</code> is an example filename. The dot is part of its name. You would type the command and filename together on one line.</p>
      <p>${power?'The hyphen in <code>Get-Content</code> belongs to the command name.':'In <code>ls -a</code>, a space separates the command from its option. Keep <code>-a</code> together.'} A Python call such as <code>print("Hi")</code> uses parentheses for inputs instead.</p></details>`;
  }
  function ui(A) {
    const {app,esc,mark,$}=A;
    function open(src,m={},index,context={}) {
      src=Py.clean(src);
      const lines=src.split('\n'), read=LineReader.create(src,m,context);
      const first=lines.findIndex(l=>l.trim()&&!l.trim().startsWith('#'));
      let at=Math.max(0,Math.min(index??first,lines.length-1)), visible=false, followSpaces=false;
      const sheet=A.sheet('cg-sheet',`<div class="cg-top"><h2>Read the code</h2><button class="chip" data-x>Close</button></div>
        <div class="cg-lines"><button class="chip" aria-label="Previous line">← Back</button><b></b><button class="chip" aria-label="Next line">Next →</button></div>
        <div class="cg-source" aria-label="Choose a line"></div>
        <div class="cg-answer" aria-live="polite"></div>
        <div class="cg-detail"><b>Explore this line</b><button class="cg-space"></button></div>
        <div class="cg-parts"></div>`);
      const prev=$('.cg-lines button',sheet), next=$('.cg-lines button:last-child',sheet);
      const spaces=$('.cg-space',sheet), source=$('.cg-source',sheet), box=$('.cg-parts',sheet), answer=$('.cg-answer',sheet);
      function drawCode(){
        const start=Math.max(0,Math.min(at-1,lines.length-3));
        const rows=lines.slice(start,start+3).map((text,i)=>{
          const n=i+start, display=visible?text.replace(/ /g,'·').replace(/\t/g,'→   '):text;
          const b=el('button',{type:'button','aria-pressed':n===at?'true':'false',onclick:()=>{at=n;draw();}},
            el('small',{},String(n+1)),el(n===at?'pre':'span',{},display||' '));
          return b;
        });
        source.replaceChildren(...rows);
        spaces.textContent=visible?'Hide space marks':'Show spaces';
        spaces.setAttribute('aria-pressed',visible);
      }
      function draw(){
        prev.disabled=at===0;next.disabled=at===lines.length-1;
        $('.cg-lines b',sheet).textContent='Line '+(at+1)+' of '+lines.length;
        drawCode();
        const notes=explain(src,at,m), summary=read(at,notes);
        const select=(n,manual=false)=>{
          if(manual)followSpaces=notes[n]?.[0]==='Spaces';
          [...box.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n+1));
          if(n<0){
            answer.innerHTML=`<p class="cg-lead">${mark(summary[0])}</p>
              <h3>Why it’s written this way</h3><p>${mark(summary[1])}</p>
              ${summary[2]?`<p class="cg-effect">${mark(summary[2])}</p>`:''}`;
          }else{
            answer.innerHTML=`<h3>${esc(notes[n][0])}</h3><p>${mark(notes[n][1])}</p>`;
            if(n===notes.findIndex(t=>t[0]==='Spaces')&&visible)
              answer.insertAdjacentHTML('beforeend','<p class="cap">Each dot in the code marks one space. An arrow marks a tab.</p>');
          }
          sheet.scrollTop=0;
        };
        box.replaceChildren(...['Whole line',...notes.map(t=>t[0])].map((key,i)=>el('button',{type:'button',onclick:()=>select(i-1,true)},key)));
        select(followSpaces?notes.findIndex(t=>t[0]==='Spaces'):-1);
      }
      prev.onclick=()=>{if(at>0){at--;draw();}};
      next.onclick=()=>{if(at<lines.length-1){at++;draw();}};
      spaces.onclick=()=>{visible=!visible;followSpaces=true;draw();};
      draw();
    }
    function trial(i) {
      const data=trials[i], done=A.G.syntax[i];
      const node=el('section',{class:'cg-test'});
      node.innerHTML=`<div class="cg-top"><h3>${esc(data.title)}</h3><small class="cg-score">${done?'Solved':count(A.G)+' / 6'}</small></div>
        <pre class="cmd">${esc(data.src)}</pre><p>What will this print?</p>
        <div class="cg-choices">${data.choices.map(s=>`<button type="button">${esc(s)}</button>`).join('')}</div>
        <div class="cg-result" role="status">${done?'Try it again or review the explanation.':'Solve six predictions to unlock the Pixel visor.'}</div>`;
      const buttons=[...node.querySelectorAll('button')];
      buttons.forEach((b,j)=>b.onclick=()=>{
        const ok=grade(A.G,i,j);
        b.className=ok?'cg-right':'cg-wrong';
        const result=$('.cg-result',node);
        if(ok){
          A.save();
          buttons.forEach(k=>k.disabled=true);
          const n=count(A.G);
          app.querySelectorAll('.cg-score').forEach(x=>{if(x.textContent!=='Solved')x.textContent=n+' / 6';});
          $('.cg-top small',node).textContent='Solved';
          result.innerHTML=`<b>Correct · ${n}/6</b> ${mark(data.why)}${n===6?'<p>Pixel visor unlocked! Open your portrait at HQ, then choose Gear.</p>':''}`;
        }else result.innerHTML=`<b>Try again.</b> ${mark(data.hint)}`;
        result.scrollIntoView({block:'nearest'});
      });
      return node;
    }
    function lesson(card,m,c) {
      const bar=el('div',{class:'cg-bar'});
      const src=()=>$('.exed',card)?.value??c.code;
      const read=el('button',{type:'button',onclick:()=>open(src(),m,undefined,{card:c})},'Explain code');
      const space=el('button',{type:'button',onclick:()=>{
        open(src(),m,undefined,{card:c});
        $('.cg-space').click();
      }},'Why spaces?');
      bar.append(read,space);
      const pre=$('pre.code:not(.given)',card);
      pre.after(bar);
      if(c.pre){
        const given=$('.given',card);
        given.after(el('button',{type:'button',class:'cg-link',onclick:()=>open(c.pre,m)},'Explain the supplied values'));
      }
    }
    function task(m){
      const fn=m.defs?.[0]?.[0], tool=Object.values(m.tools)[0]?.sig;
      let tip;
      if(m.ch===8)tip=tips[+m.id-1];
      else if(fn){
        tip='In `def '+fn+':`, the parentheses name the inputs the game will supply. Keep this line. Indent the steps below it. Use `return` to send an answer back. `print` only displays it.';
      }else if(tool){
        tip='Read `'+tool+'` under **Available tools**. The name before `(` tells you which action runs. '+
          (tool.endsWith('()')?'Keep the empty `()` to run it without inputs.':'The names inside the parentheses show what to supply. Use your own values in that order. Separate multiple inputs with commas.');
      }else tip='Read the starter code first. Comments beginning with `#` explain what to work on. Python skips those notes when you run the program.';
      if(m.ch!==8 && m.vars?.length)tip+=' The game already supplies `'+m.vars[0][0]+'`. Use the name without quotes to read its value.';
      return `<details class="cg-tip"><summary>Why is it written this way?</summary><p>${mark(tip)}</p>
        <p>In <b>Code</b>, tap a line and choose <b>Explain</b> to see what each part does.</p>
        <button type="button" class="cg-link" data-starter>Explain starter code</button></details>`;
    }
    function practice(){
      A.show('manual',`<section class="box"><div class="cg-top"><h2>Predict the output</h2><b class="cg-score">${count(A.G)} / 6</b></div>
        <p>Read each snippet and choose what Python will print. Retry as often as you like. Solve all six to unlock the Pixel visor.</p>
        <button class="btn alt" data-go="manual">Back to Manual</button></section>`,'Code practice');
      const main=$('main',app);
      trials.forEach((_,i)=>main.append(trial(i)));
    }
    app.addEventListener('click',e=>{
      const b=e.target.closest('[data-cg]');
      if(!b)return;
      if(b.dataset.cg==='practice')return practice();
      const field=$('#'+b.dataset.cg);
      if(field){
        const code=field.value;
        open('return '+code,{},code.slice(0,field.selectionStart).split('\n').length-1);
      }
    });
    return {open,task,lesson,trial,practice};
  }
  return {explain,grade,trials,normalize,count,ui,shell};
})();
