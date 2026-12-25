/* Syntax help is read-only. Only the six fixed prediction exercises run here. */
window.CodeGuide = (function () {
  'use strict';
  const trials = [
    {title:'Which word will you see?', src:'door = "lab"\nprint(door)', choices:['door','lab','"lab"'],
      hint:'Look at the first line. What word did you save in `door`?', why:'`print(door)` shows `lab` because that’s what you saved. Put quotes around `"door"` to show the word `door` itself.'},
    {title:'Where will the space go?', src:'print("7 " + "1")', choices:['71','8','7 1'],
      hint:'Look closely at `"7 "`. Is there a space before the second quote?', why:'Python keeps the space after 7 because it’s inside the quotes. The spaces beside `+` are outside the quotes, so they never appear on the screen.'},
    {title:'Does five count?', src:'fails = 5\nif fails >= 5:\n    print("hold")\nelse:\n    print("go")', choices:['hold','go','hold\ngo'],
      hint:'Read `>= 5` as “five or more”. Does five meet that rule?', why:'Five meets the rule, so you see hold. With `> 5`, you’d need more than five and you’d see go.'},
    {title:'What repeats?', src:'for n in [1, 2]:\n    print(n)\nprint("end")', choices:['1\nend\n2\nend','1\n2\nend','2\nend'],
      hint:'Which line starts farther to the right than `for`? That’s the one that repeats.', why:'The loop shows 1, then 2. The last line starts directly under `for`, so you see end just once.'},
    {title:'Is the badge an exact match?', src:'staff = ["ana", "bo"]\nprint("ana " in staff)', choices:['True','ana','False'],
      hint:'Check just after the last letter of ana on the badge.', why:'The badge has a space after ana. The staff list has no space there, so Python answers `False`.'},
    {title:'Is the door locked?', src:'def ready(d):\n    return d["locked"]\nprint(ready({"locked": True}))', choices:['True','locked','d'],
      hint:'Look at the last line. What comes after `"locked"` and the colon?', why:'The last line gives `ready` a door record called `d`. The record says `"locked": True`. The function sends `True` back to `print`.'}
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
    print:'`print` shows a message or an answer on screen. Put what you want to see between the round brackets.',
    str:'`str` turns a value into text. Use it when you need to join a number to a word.',
    int:'`int` turns a value into a whole number. If you give it text, the text must spell out a number in digits.',
    len:'`len` counts the items in a list. For text, it counts every character, including spaces.',
    range:'`range` gives a loop a series of numbers. It stops just before the number you set as the limit.',
    sorted:'Make a new list in order. The original stays as it was.',
    append:'Add one item to the end of a list.', split:'Break text into a list of pieces.', join:'Put the pieces of text together. Python inserts the text before the dot between each pair of pieces.',
    get:'Look up a label in a record. If the label is missing, use the second value you supplied, or `None` if you gave only the label.', items:'Read each label in the record along with the value saved under it.',
    lower:'Return the text in lowercase.', strip:'With empty brackets, `strip()` removes spaces, tabs and line breaks from both ends. It leaves the middle alone.',
    startswith:'Check whether the text starts with the supplied value.', endswith:'Check whether the text ends with the supplied value.',
    replace:'Make a copy of the text with the first piece replaced by the second.', sum:'Add up the numbers in a collection.',
    min:'Find the smallest value.', max:'Find the largest value.', abs:'Find the distance of a number from zero.'
  };
  const concepts = [
    ['if','Read the test after `if` as a yes or no question. If the answer is yes, Python runs the steps below that start farther to the right.'],
    ['elif','`elif` means “otherwise, check this”. Python asks this question only if every earlier answer was no. Line it up with `if`.'],
    ['else','`else` means “in every other case”. You don’t need another question, so the colon comes right after `else`.'],
    ['for','`for` starts a loop. Python takes one item at a time from the list after `in` and repeats the steps below for that item.'],
    ['while','Python checks the question after `while` before each turn. As soon as the answer is no, the loop ends.'],
    ['def','`def` gives a group of steps a name. That group is a function. The names inside the round brackets tell you what information the steps will use.'],
    ['return','`return` ends the function and sends its answer back. Python already knows this instruction, so you can write the answer after a space without putting brackets around it.'],
    ['break','End this loop now and continue with the first step after it.'],['continue','Skip the remaining steps for this turn of the loop and try the next turn.'],
    ['pass','Use `pass` to leave a step empty while you’re writing the code. When Python reaches it, it moves on.'],
    ['in','Ask whether the item on the left appears in the list or text on the right.'],
    ['and','Both checks must pass. One no is enough to fail the test.'],
    ['or','Either check can pass. You only get a no if both checks fail.'],
    ['not','`not` reverses the answer. Yes becomes no and no becomes yes.'],
    ['True','`True` is Python’s yes answer. Start with a capital T and leave off the quotes.'],
    ['False','`False` means no. With quotes, `"False"` is a word. Python treats a word that contains letters as true in an `if` test.'],
    ['None','`None` means there’s no value here. With quotes, it would be the word None.'],
    ['==','Are the two sides equal? `==` asks that question. A single `=` saves a value.'],
    ['!=','Are the two sides different? Keep `!` and `=` together to ask that question.'],
    ['>=','Read `>=` as “at least”. If both sides are equal, the answer is yes.'],
    ['<=','Read `<=` as “at most”. If both sides are equal, the answer is yes.'],
    ['>','Is the left side bigger than the right? Equal numbers give a no.'],['<','Is the left side smaller than the right? Equal numbers give a no.'],
    ['+=','Add the amount on the right to the current total. Save the new total under the same name.'],
    ['-=','Subtract the amount on the right and save the result.'],
    ['*=','Multiply by the amount on the right and save the result.'],
    ['/=','Divide by the amount on the right and save the result.'],
    ['&','Compare corresponding bits of two integers. Each result bit is 1 only where both bits are 1.'],
    ['|','Compare corresponding bits of two integers. Each result bit is 1 where either bit is 1.'],
    ['^','Compare corresponding bits of two integers. Each result bit is 1 where the bits differ. Use `**` for powers.'],
    ['<<','Shift the bits of an integer to the left. Each place doubles its value.'],
    ['>>','Shift the bits of an integer to the right. Each place divides by two and rounds down.'],
    ['+','Add two numbers, join two pieces of text or combine two lists. Quoted digits count as text.'],
    ['-','Subtract one number from another or mark a negative number. Inside quotes, the dash stays in the text.'],
    ['*','Multiply numbers or repeat a sequence.'],
    ['**','Raise the number on the left to the power on the right.'],
    ['/','Divide one number by another.'],['//','Divide and round down to a whole number.'],['%','Find what remains after dividing the left number by the right number.'],
    ['.','Look up the name after the dot on the value to its left. Parentheses run the action with that name.'],
    [',','A comma tells Python where one item ends and the next begins. Put a space after it to help you read the list.']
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
    function tip(title,text,examples=[],markSpaces=false){
      tips.push({title,text,examples,markSpaces});
    }
    if(indent){
      const width=indent.includes('\t')?'a tab or a mix of tabs and spaces':indent.length+(indent.length===1?' space':' spaces');
      tip('At the start of the line','This line starts with '+width+'. This is called indentation. Line up steps that belong together. Moving a step to the left can change when it runs.');
    }
    const i=tokens.findIndex((t,i)=>i && word(tokens[i-1]) && (word(t)||/^\d/.test(t)));
    if(i>0){
      let end=i;
      while(word(tokens[end+1]))end++;
      const phrase=tokens.slice(i-1,end+1).join(' ');
      tip('Between words','Keep the space in '+inline(tokens[i-1]+' '+tokens[i])+'. Without it, Python reads '+inline(tokens[i-1]+tokens[i])+' as one name.',end>i?[phrase]:[]);
    }
    const literals=tokens.filter(strings);
    const broken=literals.some(t=>!closedString(t));
    const ops=['=','==','!=','>=','<=','+=','-=','*=','/=','+','-','*','/','%','**','//','>','<','&','|','^','<<','>>'];
    const indexes=[];
    let pos=indent.length;
    const starts=tokens.map(t=>{const start=line.indexOf(t,pos);pos=start+t.length;return start;});
    tokens.forEach((t,i)=>{
      if(ops.includes(t)&&value(tokens[i-1])&&tokens[i+1]&&!ops.includes(tokens[i+1]))indexes.push(i);
    });
    const joined=ops.filter(op=>op.length>1&&tokens.includes(op));
    if(joined.length)tip('Keep these symbols together',joined.map(inline).join(' and ')+' must stay in one piece. A space in the middle would split the instruction.');
    if(indexes.length&&!broken){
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
      const op=tokens[indexes[0]];
      const heading=indexes.length===1?(op==='='?'Around the equals sign':'Around '+inline(op)):'Around the symbols';
      const readable=shortExample(spaced);
      const save=tokens.length===3&&tokens[1]==='='&&word(tokens[0])&&closedString(tokens[2])&&!/^f/i.test(tokens[2]);
      const same=save?'Both lines store '+inline(tokens[2])+' in '+inline(tokens[0])+'.':'Both lines give the same result.';
      tip(heading,readable?same+' The spaces '+(indexes.length===1?'around '+inline(op):'beside the symbols')+' just make the code easier to read.':'You can put a space on either side of '+inline(op)+' to make the code easier to read.',readable?[spaced,compact]:[]);
    }
    const literal=literals.find(t=>t.includes(' '))||literals[0];
    if(literal){
      if(broken)tip('Check the quotes','Add the missing quote so Python knows where the text ends.');
      else if(/^f/i.test(literal))tip('Inside the message','Python keeps the spaces you type outside the curly braces. The code inside the braces supplies the missing parts of the message.');
      else if(!shortExample(literal)||literal.includes('\\')||literal.includes('·'))tip('Inside the text','Python keeps the spaces inside quotes. Even one extra space can change a name.');
      else{
        const space=/ ["']$/.test(literal)?literal.length-2:literal.indexOf(' ');
        const where=space<0||space===literal.length-2?'at the end':/^[rb]?["'] /i.test(literal)?'at the start':'in the middle';
        const without=space===-1?literal:literal.slice(0,space)+literal.slice(space+1);
        const withSpace=space===-1?literal.slice(0,-1)+' '+literal.slice(-1):literal;
        const door=tokens.length===3&&tokens[0]==='door'&&tokens[1]==='='&&/^["'](office|lab|vault)["']$/.exec(without);
        const effect=door?'With that space, `unlock(door)` can’t find the '+door[1]+'.':'That makes the two pieces of text different.';
        tip('Inside the quotes','Python keeps spaces inside quotes. The second line has an extra space '+where+'. '+effect,[without,withSpace],true);
      }
    }
    if(tokens.includes(','))tip('After a comma','The comma tells Python where one item ends. A space after it helps you see the next item.');
    if(call&&!broken){
      const src=line.slice(indent.length,pos);
      if(!indexes.length&&shortExample(src)&&tokens[0]===call&&tokens[1]==='('&&tokens[tokens.length-1]===')'){
        const args=src.slice(call.length).trimStart();
        tip('Before the round brackets','Both lines run '+inline(call)+'. The `(` tells Python where the name ends, so people usually leave out the space.',[call+args,call+' '+args]);
      }else tip('Before the round brackets','Write '+inline(call+'(')+' with no space. The `(` already tells Python where the name ends.');
    }
    if(!tips.length){
      if(tokens.includes('['))tip('Square brackets','The brackets already show where the contents start and end. No extra spaces are needed.');
      else if(tokens.includes(':'))tip('Before the colon','Write the colon right after the word or test. You can leave out the space before it.');
      else if(tokens.length===1&&word(tokens[0]))tip('One word','Keep '+inline(tokens[0])+' together. A space would split the word in two.');
      else tip('This line','You can leave the spacing as it is. Use a space to separate words and keep each name together.');
    }
    return tips;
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
          add('( ) Group','Round brackets group the parts Python should work out first. If you put several items inside and separate them with commas, you get a group called a tuple.');
        }else{
          if(word(before)){
            if(!callName)callName=before;
            if(Object.hasOwn(dictionary,before))add(before,dictionary[before]);
            else if(m.tools && Object.hasOwn(m.tools,before))add(before,m.tools[before].doc+' The parentheses tell the game to run this tool.');
            else add(before,'The name before the parentheses tells Python which function to call.');
          }
          if(next===')')add('() Empty','The empty brackets mean “run this now”. This action needs no extra information. Its name alone won’t start it.');
          else add('( ) Call','Python works out what’s inside the round brackets first. It then runs the action named just before them, using that information.');
          if(parent==='call'&&outer&&word(before))add('Nested calls','Read from the inside out. Python runs `'+before+'` before `'+outer+'` so the outer call can use the result. Each call needs its own pair of parentheses.');
        }
      }else if(t==='['){
        const lookup=value(before);
        stack.push(lookup?'index':'list');
        if(lookup)add('[ ] Lookup','Use square brackets to pick one item. For a list, put its position inside. The first position is zero. For a record, put the label you want to look up inside.');
        else add('[ ] List','Square brackets here build a list. Commas separate the items. Empty brackets make an empty list.');
      }else if(t==='{'){
        stack.push('map');
        add('{ }','Curly braces hold a dictionary when each key has a colon and a value. Values alone make a set. Empty braces make an empty dictionary.');
      }else if(')]}'.includes(t))stack.pop();
      else if(t===':'){
        if(parent==='index')add('Slice','Select part of a sequence. Start at the first position and stop just before the second. A missing start or stop uses the corresponding edge of the sequence.');
        else if(parent==='map')add('Key : value','The key goes on the left of the colon and its value on the right.');
        else if(has('lambda'))add('lambda','The colon separates the inputs from the expression a short function returns.');
        else add(': Block','The colon means “here are the steps to follow”. Start those steps four spaces farther to the right. Move back to the left when you’ve finished the group.');
      }else if(t==='='){
        if(parent==='call'||parent==='def')add('Named input','Within a call, `=` supplies an input by name. Within a definition, it supplies a default value.');
        else add('= Assign','Work out the right side and save the result '+(i===1&&word(first)?'under the name '+inline(first):'on the left')+'. Use `==` to compare values.');
      }else if(strings(t)){
        add('Quotes',closedString(t)&&shortExample(t)&&!/^f/i.test(t)?'In '+inline(t)+', Python keeps the characters between the quotes. The quotes tell Python where the text starts and stops.':'Matching quotes mark the beginning and end of text.');
        if(/^f/i.test(t))add('f-string','The `f` before the quote lets you insert a value between braces inside the text. Keep the `f` next to the quote.');
      }
    }
    for(const [name,description] of m.vars||[])if(has(name))add(name,'The mission supplies `'+name+'`. It represents '+description+'. Use the name without quotes to read its value.');
    for(const [key,text] of concepts)if(has(key)&&!(key==='in'&&has('for')))add(key,text);
    if(raw.length!==tokens.length)add('# Comment','Python ignores the note after `#` outside quotes. Put code before the comment or on a new line.');
    if(!notes.length)add('Names','An unquoted name refers to a stored value. If the name is an action, add round brackets to run it.');
    const sections=spacing(line,tokens,indent,callName);
    notes.push(['Spaces',sections.map(s=>[s.title,s.text,...s.examples].join('\n')).join('\n\n'),sections]);
    return notes;
  }

  const tips=[
    '`door = "lab"` saves the word `lab` under the name `door`. In `unlock(door)`, leave off the quotes so Python looks up the name you saved. With `unlock("door")`, the game would look for a room called `door`.',
    'A server name is text. Use `str(number)` to turn the number into text so `+` can join it to the city and the dash. For the next server, use `str(number + 1)`. Python adds one before turning the answer into text.',
    'Read `if fails >= 5:` as “If there were at least five failed sign-ins, do this.” Keep `>=` together because it means “greater than or equal to”. Start the next line with four spaces so Python knows which action to take.',
    'Read `for door in doors:` as “Take one door at a time from the list.” Start `lock(door)` with four spaces to run it for each door. Start `lights_off()` at the left edge so it runs once after the last door.',
    'Start `if` and `else` with four spaces so the game checks every badge. Use eight spaces for the actions under each choice. Put `away += 1` under `else` to count each person you turn away. Start `write_log(away)` at the left edge to record the final count.',
    'The game asks `safe(door)` about one door at a time. `door["name"]` looks up its name. Use `==` to check whether that name matches `"fire exit"`. As soon as Python reaches `return`, it sends your answer back and skips the rest of the function for that door.'
  ];
  function shell(power=false) {
    return `<details class="cg-shell"><summary>Why the spaces in a command?</summary>
      <p>To read a file in ${power?'PowerShell':'the terminal'}, tell the computer what to do and which file to use.</p>
      <pre class="cmd">${power?'Get-Content notes.txt':'cat notes.txt'}</pre>
      <p>Type <code>${power?'Get-Content':'cat'}</code>, press Space once, then type the file name. Here the file is called <code>notes.txt</code>. Without the space, the computer would read the whole line as one command name.</p>
      <p>${power?'Keep the hyphen in <code>Get-Content</code>. It’s part of the command name.':'In <code>ls -a</code>, the space separates <code>ls</code> (list files) from <code>-a</code> (include hidden files). Keep <code>-a</code> together.'}</p></details>`;
  }
  function ui(A) {
    const {app,esc,mark,$}=A;
    function open(src,m={},index,context={}) {
      src=Py.clean(src);
      const lines=src.split('\n'), read=LineReader.create(src,m,context);
      const first=lines.findIndex(l=>l.trim()&&!l.trim().startsWith('#'));
      let at=Math.max(0,Math.min(index??first,lines.length-1)), visible=false, followSpaces=false;
      const sheet=A.sheet('cg-sheet',`<div class="cg-top"><h2>Explain code</h2><button class="chip" data-x>Close</button></div>
        <div class="cg-lines"><button class="chip" aria-label="Previous line">← Back</button><b></b><button class="chip" aria-label="Next line">Next →</button></div>
        <div class="cg-source" aria-label="Choose a line"></div>
        <div class="cg-answer" aria-live="polite"></div>
        <div class="cg-detail"><b>Pick a part to explore</b><button class="cg-space"></button></div>
        <div class="cg-parts"></div>`);
      const prev=$('.cg-lines button',sheet), next=$('.cg-lines button:last-child',sheet);
      const spaces=$('.cg-space',sheet), source=$('.cg-source',sheet), box=$('.cg-parts',sheet), answer=$('.cg-answer',sheet);
      function showSpacing(sections){
        const legend=visible||sections.some(s=>s.markSpaces);
        const rows=sections.map(({title,text,examples,markSpaces})=>{
          const sample=examples.map(t=>{
            const safe=esc(t);
            return '<code>'+(markSpaces?safe.replace(/ /g,'<span class="cg-gap" aria-label="space"> </span>'):safe)+'</code>';
          }).join('');
          return `<section class="cg-rule"><h3>${mark(title)}</h3>${sample?'<div class="cg-compare">'+sample+'</div>':''}<p>${mark(text)}</p></section>`;
        });
        answer.innerHTML=(legend?'<p class="cap cg-key">Each dot <b>·</b> marks one space.'+(visible&&lines[at].includes('\t')?' An arrow marks a tab.':'')+'</p>':'')+rows.join('');
      }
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
              <h3>How to read it</h3><p>${mark(summary[1])}</p>
              ${summary[2]?`<p class="cg-effect">${mark(summary[2])}</p>`:''}`;
          }else if(notes[n][2]){
            showSpacing(notes[n][2]);
          }else{
            answer.innerHTML=`<h3>${esc(notes[n][0])}</h3><p>${mark(notes[n][1])}</p>`;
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
        <pre class="cmd">${esc(data.src)}</pre><p>What will appear on screen?</p>
        <div class="cg-choices">${data.choices.map(s=>`<button type="button">${esc(s)}</button>`).join('')}</div>
        <div class="cg-result" role="status">${done?'Try it again or review the explanation.':'Get all six predictions right to unlock the Pixel visor.'}</div>`;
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
        given.after(el('button',{type:'button',class:'cg-link',onclick:()=>open(c.pre,m)},'Where do these values come from?'));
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
        <button type="button" class="cg-link" data-starter>Explain the starting code</button></details>`;
    }
    function practice(){
      A.show('manual',`<section class="box"><div class="cg-top"><h2>Predict the output</h2><b class="cg-score">${count(A.G)} / 6</b></div>
        <p>Explain code and choose what will appear on screen. You can try again as often as you like. Get all six right to unlock the Pixel visor.</p>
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
