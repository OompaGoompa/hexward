/* A new operator uses the same wardrobe as HQ. The guided shift lives on
   the actual screens so people can leave, explore and come back. */
window.FirstShiftUI = function(A, go, job) {
  'use strict';
  const {app,$,save,beep,esc}=A, O=Operator;
  const state=()=>A.G.induction;
  const slots={skin:'Skin tone',cut:'Haircut',hair:'Hair dye',jacket:'Jacket',dye:'Colour',gear:'Gear'};
  function create() {
    const look=A.G.operator.look;
    let slot='skin';
    app.className='';
    app.innerHTML=`<main class="scroll creator">
      <header><h1>Hexward</h1><span class="px">Port Meridian</span></header>
      <section class="fit" aria-label="Character creation">
        <div class="fit-stage"><canvas id="tc" width="128" height="60" role="img"></canvas>
          <span class="px">New operator</span><button type="button" data-mix>Shuffle</button></div>
        <div class="fit-tabs">${Object.entries(slots).map(([key,label])=>`<button data-fit="${key}">${label}</button>`).join('')}</div>
        <div class="fit-picks"></div><p class="cap" role="status" id="fit-name"></p>
      </section>
      <form id="start" class="box">
        <label>Operator name<input class="field" id="nm" placeholder="Your alias" maxlength="40" autocomplete="off" required></label>
        <label>Company name<input class="field" id="co" placeholder="Your security team" maxlength="40" autocomplete="off" required></label>
        <button class="btn" type="submit">Start first shift →</button>
      </form>
      <p class="cap">Investigate your first alert with Pip. No coding experience needed. Change your look anytime at HQ.</p></main>`;
    const cv=$('#tc');
    A.loop({cv,fn:(_,t)=>OperatorArt.draw(cv,look,0,t)});
    const options=key=>(key==='skin'?[6,0,1,2,3,4,5,7]:O.slots[key].map((_,i)=>i))
      .filter(i=>!O.slots[key][i].goal&&!O.slots[key][i].price);
    function update() {
      const label=key=>O.slots[key][look[key]].name;
      cv.setAttribute('aria-label',Object.keys(slots).map(k=>slots[k]+' '+label(k)).join(', '));
      app.querySelectorAll('[data-fit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fit===slot));
      app.querySelectorAll('[data-pick-look]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pickLook===look[slot]));
      $('#fit-name').textContent=slots[slot]+' · '+label(slot);
    }
    function picks() {
      const row=$('.fit-picks'), colours=OperatorArt.swatches[slot];
      row.classList.toggle('swatches',!!colours);
      row.innerHTML=options(slot).map(n=>{
        const name=O.slots[slot][n].name;
        return `<button data-pick-look="${n}" aria-label="${name}" title="${name}">${colours?`<i style="background:${colours[n]}"></i>`:name}</button>`;
      }).join('');
      update();
    }
    picks();
    $('.fit').onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.fit){slot=b.dataset.fit;picks();return;}
      if(b.hasAttribute('data-mix')){
        for(const key of Object.keys(slots)){
          const ns=options(key);
          O.equip(A.G,key,ns[Math.floor(Math.random()*ns.length)]);
        }
      }else O.equip(A.G,slot,Number(b.dataset.pickLook));
      update();
    };
    $('#start').onsubmit=e=>{
      e.preventDefault();
      A.G.name=$('#nm').value.trim()||'Trainee';
      A.G.company=$('#co').value.trim()||'My company';
      A.G.operator.goal='intro';
      move('hq');
    };
  }
  function move(step) {
    state().step=step;save();beep('tap');
    go[step==='verify'?'range':step||'hq']();
  }
  const replay=()=>`<button class="first-link" data-first="start">${state().earned?'Replay':'Start'} first shift tutorial →</button>`;
  function panel(place) {
    const stage=state().step;
    if(!stage)return '';
    let body, next='', num=1;
    if(stage==='jobs' && place==='jobs'){
      num=3;
      body=`<h2>Pip unlocked!</h2>
        <canvas class="first-duo" width="128" height="60" role="img" aria-label="Preview of you and Pip above Port Meridian"></canvas>
        <p>In <b>Names</b>, you’ll teach Pip to open three doors. Choose <b>Try it with Pip</b> for a first example. You can guess, see what happens and try again for free.</p>
        <p>Earn the <b>Pulse jacket</b> at one contract and <b>Afterglow</b> at three. Equip them from your portrait at HQ.</p>
        <button class="btn" data-first="equip">Equip Pip &amp; open Names</button>
        <button class="btn alt" data-first="finish">Keep my look · HQ</button>`;
    }else if(stage==='jobs'){
      num=3;next='jobs';
      body=`<h2>Verified with Mira</h2><p>Mira confirms she borrowed Tablet 7. You checked the unusual sign-in by calling a number you already trusted.</p><p>Open <b>Jobs</b> to equip Pip and start Boot Camp.</p>`;
    }else if(place==='range' && stage==='verify'){
      num=2;
      body=`<h2>Is it really Mira?</h2><p>Someone signed in to Mira’s account from a new tablet. How can you check whether it was Mira?</p>
        <button class="evidence" data-first="reply">Send a message to the tablet</button>
        <button class="evidence" data-first="confirm">Call Mira using the number in the staff directory</button>
        <p class="first-tip" role="status"></p>`;
    }else if(place==='range'){
      num=2;
      body=`<h2>Find the new device</h2><p>The <b>Range</b> is a practice network. The list below is a <b>log</b>. It shows when and where Mira’s account was used. Mira usually uses <b>Desk 4</b>. Which sign-in looks unusual?</p>
        <div class="first-log">${['08:32 · Desk 4','08:47 · Tablet 7','09:03 · Desk 4'].map((line,i)=>`<button class="evidence" data-first="${i===1?'tablet':'desk'}">${line}<small>Success</small></button>`).join('')}</div>
        <p class="first-tip" role="status"></p>`;
    }else{
      next='range';
      body=`<h2>${stage==='hq'?'Welcome, '+esc(A.G.name):'Resume your investigation'}</h2>
        <p><b>HQ</b> is your home base. Scroll down to change your outfit or explore the city in <b>Free Roam</b>.</p>
        <p>Find out who signed in to Mira’s account to unlock <b>Pip</b>, your flying guide. Tap <b>Open Range</b> to begin.</p>
        <details><summary>What are the other tabs?</summary>
          <p>Complete coding tasks in <b>Jobs</b> to earn credits. Visit the <b>Shop</b> to buy equipment and outfits or hire staff.</p>
          <p>Look up unfamiliar words in the <b>Manual</b>. Open <b>Record</b> to see your stars or back up your progress.</p>
        </details>`;
    }
    return `<section class="first box" aria-label="First shift tutorial" data-next-tab="${next}">
      <div class="first-head"><canvas width="26" height="26" aria-hidden="true"></canvas>
      <span class="px">First shift · ${num}/3</span>${place==='jobs'?'':`<button data-first="skip">Skip</button>`}</div>
      ${body}${next?`<button class="btn" data-go="${next}">Open ${next} →</button>`:''}</section>`;
  }
  function paint() {
    const cv=$('.first-head canvas');if(!cv)return;
    const x=cv.getContext('2d');
    x.beginPath();x.rect(2,0,23,26);x.clip();x.translate(-31,-8);
    OperatorArt.sprite(x,{...A.G.operator.look,buddy:8,gear:0,cut:3},0,1200);
    const next=$('.first').dataset.nextTab;
    if(next)$('.tabs [data-go="'+next+'"]').classList.add('first-target');
    const duo=$('.first-duo');
    if(duo){
      const look={...A.G.operator.look,buddy:8};
      A.loop({cv:duo,fn:(_,t)=>OperatorArt.draw(duo,look,A.G.operator.level,t)});
    }
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-first]');if(!b)return;
    const action=b.dataset.first, s=state(), op=A.G.operator;
    if(action==='start')return move('hq');
    if(action==='skip'){
      if(op.goal==='intro')op.goal='debut';
      return move('');
    }
    if(action==='tablet')return move('verify');
    if(action==='confirm'){
      s.earned=true;
      if(op.goal==='intro')op.goal='debut';
      s.step='jobs';save();beep('good');go.range();return;
    }
    if(action==='desk'||action==='reply'){
      $('.first-tip').textContent=action==='desk'?'Desk 4 is familiar. Compare the device names, even when every sign-in succeeds.':'Whoever signed in could answer. Use a contact method Mira already had before this sign-in.';
      return;
    }
    if(s.step!=='jobs'||!s.earned)return;
    s.step='';
    if(action==='equip')O.equip(A.G,'buddy',8);
    save();beep('good');
    if(action==='equip')job('1');else go.hq();
  });
  return {create,panel,paint,replay};
};
