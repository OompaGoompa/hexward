window.OperatorUI = function(A) {
  'use strict';
  const {app, $, esc, save, beep}=A, O=Operator;
  let slot='cut', preview=0, page='look';
  const game=()=>A.G, gear=()=>A.G.operator;
  function card() {
    const key=gear().goal, goal=O.goals[key], count=goal.read(game());
    const reward=Object.values(O.slots).flat().find(x=>x.goal===key);
    return `<button class="op-card" data-op-open><canvas width="${gear().look.buddy?68:40}" height="52" aria-hidden="true"></canvas>
      <span><b class="px">${esc(A.G.name)}</b><small>Customise · Field kit ${gear().level}/3</small>
      ${game().highrise.focus>=0?'<small>'+Highrise.title(game().highrise)+'</small>':''}
      <small class="op-goal">${reward.name} · ${count>=goal.max?'Unlocked':count+'/'+goal.max}</small>
      <span class="meter"><i style="width:${count/goal.max*100}%"></i></span></span><strong>→</strong></button>`;
  }
  function paintCard() {
    const cv=$('.op-card canvas');
    OperatorArt.draw(cv,gear().look,gear().level,1200);
  }
  function office() {
    const cv=document.createElement('canvas');
    cv.width=68;cv.height=52;
    OperatorArt.draw(cv,gear().look,gear().level,1200);
    return cv;
  }
  const progress=key=>{
    const goal=O.goals[key], n=goal.read(game());
    return `<span>${goal.label} · ${n}/${goal.max}</span>
      <progress value="${n}" max="${goal.max}" aria-label="${goal.label}"></progress>`;
  };
  function looks() {
    const o=O.option(game(),slot,preview), active=gear().look[slot]===preview;
    return `<div class="op-slots">${Object.entries(O.names).map(([k,name])=>
      `<button data-op-slot="${k}" aria-pressed="${k===slot}">${name}</button>`).join('')}</div>
      <div class="op-choices">${O.slots[slot].map((x,n)=>{
        const item=O.option(game(),slot,n), colour=OperatorArt.swatches[slot]?.[n];
        return `<button data-op-item="${n}" aria-pressed="${n===preview}">
          ${colour?`<i style="background:${colour}"></i>`:''}${x.name}
          <small>${gear().look[slot]===n?'Equipped':!item.unlocked?'Reward':item.cost?'$'+item.cost:'Ready'}</small></button>`;
      }).join('')}</div>
      ${!o.unlocked?`<div class="box"><h2>Unlock ${o.name}</h2>${progress(o.goal)}</div>`:
        `<button class="btn" id="op-equip" ${active||o.cost>game().credits?'disabled':''}>${active?'Equipped':o.cost?'Buy and equip · $'+o.cost:'Equip '+o.name}</button>`}
      <p class="cap">Tap an item to preview it. Tap Equip to keep it. If you see a price, you only pay once.</p>`;
  }
  function upgrades() {
    return `<p>Each kit upgrade earns you an extra $5 for every correct decision in On call. Changing outfits keeps the bonus.</p>
      ${O.upgrades.map((item,n)=>`<section class="box op-reward"><h2>${n+1} · ${item.name}</h2>
        <p>+$${5*(n+1)} total per correct call</p>
        ${gear().level>n?'<p class="hint yes">Installed</p>':`${item.goal?progress(item.goal):''}
          <button class="btn" data-op-upgrade="${n}" ${n!==gear().level||game().credits<item.price||!O.earned(game(),item)?'disabled':''}>
          ${n>gear().level?'Requires level '+n:'Upgrade'} · $${item.price}</button>`}</section>`).join('')}
        <button class="btn alt" data-desk="shift">Open On call</button>`;
  }
  function rewards() {
    const destinations={identity:'data-iam="case"',under:'data-ug="base"',roam:'data-roam="play"',cross:'data-cc="home"',highrise:'data-hr="home"',director:'data-hr="home"',night:'data-nf="home"',cold:'data-ct="home"',turnstile:'data-ts="home"',intel:'data-uc="home"',cloud:'data-cl="home"',station:'data-bs="home"',yard:'data-yd="home"',works:'data-works="desk"',
      intro:'data-first="start"',syntax:'data-cg="practice"',debut:'data-go="jobs"',trio:'data-go="jobs"',
      soc:'data-soc="watch" data-wave="0"',air:'data-air="board"',academy:'data-academy',master:'data-iam="case"'};
    return Object.keys(O.goals).map(key=>{
      const k=Object.keys(O.slots).find(k=>O.slots[k].some(item=>item.goal===key));
      const n=O.slots[k].findIndex(item=>item.goal===key), item=O.slots[k][n];
      return `<section class="box op-reward"><h2>${item.name} · ${O.names[k]}</h2>
        ${progress(key)}
        <button class="btn alt" data-op-track="${key}" ${gear().goal===key?'disabled':''}>${gear().goal===key?'Tracking at HQ':'Track at HQ'}</button>
        <div class="row">
        <button class="btn alt" data-op-preview="${k}" data-piece="${n}">${O.earned(game(),item)?'Unlocked':'Preview'}</button>
        ${O.earned(game(),item)?'':`<button class="btn alt" ${destinations[key]}>Play</button>`}</div></section>`;
    }).join('');
  }
  function render(msg='') {
    const p=gear(), look={...p.look};
    if (page==='look') look[slot]=preview;
    const label=page==='look'?O.slots[slot][preview].name:'Field kit '+p.level+'/3';
    A.show('shop',`<section class="op-stage">
      <canvas id="op-model" width="108" height="60" role="img" aria-label="Your operator in ${O.slots.jacket[look.jacket].name} with ${O.slots.gear[look.gear].name}"></canvas>
      <div><b>${esc(A.G.name)}</b><span>${label}</span></div></section>
      <div class="seg op-tabs">${['look','kit','goals'].map((key,n)=>`<button data-op-tab="${key}" aria-pressed="${page===key}">${['Look','Kit','Goals'][n]}</button>`).join('')}</div>
      ${msg?`<p class="hint yes" role="status">${msg}</p>`:''}
      ${page==='look'?looks():page==='kit'?upgrades():rewards()}`,'Operator','Gull Point · Outfit station');
    const cv=$('#op-model');
    A.loop({cv,fn:(_,time)=>OperatorArt.draw(cv,look,p.level,time)});
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-op-open],[data-op-slot],[data-op-item],[data-op-tab],[data-op-upgrade],[data-op-preview],[data-op-track],#op-equip');
    if (!b || b.disabled) return;
    const d=b.dataset;
    let msg='';
    if (d.opTrack) {
      gear().goal=d.opTrack;save();beep('good');render();
      $('[data-op-track="'+d.opTrack+'"]').scrollIntoView({block:'center'});
      return;
    } else if (b.id==='op-equip') {
      if (!O.equip(game(),slot,preview)) return;
      save();msg=O.slots[slot][preview].name+' equipped.';
    } else if (d.opUpgrade!==undefined) {
      if (!O.upgrade(game(),Number(d.opUpgrade))) return;
      save();msg='Kit installed · +$'+O.bonus(game())+' per correct call.';
    } else if (d.opItem!==undefined) preview=Number(d.opItem);
    else {
      page=d.opTab||'look';
      slot=d.opSlot||d.opPreview||slot;
      preview=d.piece!==undefined?Number(d.piece):gear().look[slot];
    }
    beep(msg?'good':'tap');render(msg);
  });
  return {paintCard,card,office};
};
