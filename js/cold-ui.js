window.ColdUI = function(A,helpers){
  'use strict';
  const {toolbar,download}=helpers,{app,$,show,save,beep}=A,C=Cold,X=ColdExport;
  let i=0, corrected=false;
  const state=()=>A.G.cold,run=()=>state().runs[i],spec=()=>C.cases[i];
  const button=(key,label,alt=false)=>`<button class="btn${alt?' alt':''}" data-ct="${key}">${label}</button>`;
  const reward='<button class="btn alt" data-op-preview="jacket" data-piece="6">Glacier parka · Try on</button>';
  const stamp=t=>t.slice(5,10)+' '+t.slice(11);
  const hash=h=>`<details class="ct-hash"><summary>SHA-256 · ${h.slice(0,10)}…</summary><code>${h}</code></details>`;
  function banner(){
    return `<button class="hx-launch ct-launch" data-ct="home">${A.spr('file')}<span><b class="px">Cold Trace</b>
      <small>Digital forensics · ${C.count(state())}/4 cases</small></span><span class="hx-arrow">→</span></button>`;
  }
  function render(page,body,scene=false){
    const tabs=page==='home'?'':`<div class="seg ct-tabs">${['home','intake','inspect','desk','kit'].map((key,n)=>
      `<button data-ct="${key}" aria-pressed="${key===page}">${['Cases','Copy','Trace','File','Kit'][n]}</button>`).join('')}</div>`;
    show('hq',toolbar('Cold Trace')+tabs+(scene?`<canvas class="pix" id="ct-pass" width="240" height="144" role="img"
      aria-label="Summit Rail station in the snow. ${C.count(state())} of four investigations filed."></canvas>`:'')+body,
      'Forensics II',page==='home'?'Summit Rail · North pass':`${i+1}/4 · ${spec().title}`);
    const cv=$('#ct-pass');
    if(cv){const fn=ColdArt(cv,run(),C.count(state()),A.G.operator);fn(0,1200);A.loop({cv,fn});}
  }
  function home(){
    const s=state(),next=s.runs.findIndex(r=>!r.filed);
    i=next<0?3:next;
    render('home',`<section class="box ct-panel"><span class="sub">${C.count(s)}/4 filed · ${C.stars(s)}/12 best stars</span>
      <h2>The last train north</h2><p>Two departure notices. One snowbound station. Follow the evidence from dispatch to the platform.</p>
      ${next<0?reward:`<button class="btn" data-ct-case="${i}">${run().compared?'Resume':'Open'} · ${spec().title}</button>`}</section>
      <div class="ct-stack">${C.cases.map((c,n)=>`<button class="hx-entry" data-ct-case="${n}" ${C.available(s,n)?'':'disabled'}>
        ${A.spr(C.available(s,n)?'file':'lock')}<span><b>${n+1} · ${c.title}</b><small>${s.best[n]?s.best[n]+'/3 best stars':C.available(s,n)?'Ready':'File previous case'}</small></span>
        <span>$${c.pay}</span></button>`).join('')}</div>
      <p class="cap">One star for filing, one for the first correct timeline and one for the first correct finding. Four cases unlock the Glacier parka. All records are fictional.</p>`,true);
  }
  function enter(n){
    if(!C.available(state(),n))return;
    i=n;corrected=false;
    if(run().linked)desk();else if(C.verified(run()))inspect();else intake();
  }
  function intake(message=''){
    const r=run(),p=C.packet(r);
    render('intake',`<section class="box ct-panel"><span class="sub">${p.caseId} · Archive to lab</span><h2>${spec().title}</h2><p>${spec().brief}</p>
      <p class="cap">Received ${p.received} · Archive sealed read-only. Compare two working copies against the recorded checksum. Keep the original untouched.</p>
      <b>Intake SHA-256</b><code>${p.master}</code>
      ${!r.compared?button('compare','Hash both transfers'):''}
      ${message?`<p class="hint no" role="alert">${message}</p>`:''}</section>
      ${r.compared?p.copies.map((text,k)=>`<section class="box ct-item"><b>Transfer ${k?'B':'A'} · ${new TextEncoder().encode(text).length} bytes</b>
        <code>${p.hashes[k]}</code>
        ${r.copy===null?`<button class="btn alt" data-ct-copy="${k}">Use transfer ${k?'B':'A'}</button>`:
          r.copy===k?'<span class="ct-ok">Verified working copy</span>':'<span class="ct-warn">Excluded · Mismatch</span>'}</section>`).join(''):''}
      ${C.verified(r)?button('inspect','Inspect working copy'):''}
      <p class="cap">A digest is a fingerprint of the bytes. Even a missing line ending changes it. A match supports integrity relative to the reference. It cannot prove the source’s story.</p>`);
  }
  function reference(p){
    if(i===0)return `<p>Approved 06:40 notice</p>${hash(p.approved)}`;
    if(i===1)return `<code>RAIL · inode ${p.inode}</code>`;
    return `<code>Transfer ${p.ref}</code>`;
  }
  function detail(e){
    return `<small>${e.transfer} · ${e.volume} · inode ${e.inode}</small>
      <p>${e.from?e.from+' → ':''}${e.path}</p>
      ${e.mode?`<small>Mode ${e.mode} · mtime ${stamp(e.mtime)}<br>ctime ${stamp(e.ctime)}</small>`:''}
      ${hash(e.sha256)}`;
  }
  const needCopy=()=>`<section class="box ct-panel"><h2>Evidence on hold</h2><p>Choose a verified working copy first.</p>${button('intake','Go to intake')}</section>`;
  function inspect(){
    const r=run(),p=C.packet(r);
    if(!C.verified(r))return render('inspect',needCopy());
    render('inspect',`<section class="box ct-panel"><h2>Build the timeline</h2>
      <p>${spec().task}</p>${reference(p)}
      <details class="air-guide"><summary>Field guide</summary><p>${spec().hint}</p>
      <p>Times use month-day and a 24-hour clock. Z means UTC. A positive offset is ahead of UTC. The clock correction adjusts each reading separately. Capture order stays fixed.</p></details>
      <button class="btn alt" data-ct="clock" aria-pressed="${corrected}">${corrected?'Hide corrected UTC':'Show corrected UTC'}</button></section>
      <div class="ct-tray"><span role="status" id="ct-status"></span>${r.linked?button('desk','File'):button('check','Check')}</div>
      <div class="ct-stack">${p.records.map(e=>`<article class="box ct-item"><b>${e.id} · ${e.device} · ${e.event}</b>
        <div>${stamp(e.recorded)} ${e.fastSeconds?`<span class="ct-warn">+${e.fastSeconds}s fast</span>`:''}</div>
        <span data-ct-utc class="ct-ok" ${corrected?'':'hidden'}>Corrected · ${stamp(C.utc(e))}</span>${detail(e)}
        <button data-ct-pin="${e.id}" ${r.linked?'disabled':''}></button></article>`).join('')}</div>`);
    refresh();
  }
  function refresh(message=''){
    const r=run(),length=C.relevant(r).length;
    $('#ct-status').textContent=message||`${r.pins.length}/${length} · ${r.pins.join(' → ')||'Pin earliest first'}`;
    const check=$('[data-ct="check"]');if(check)check.disabled=r.pins.length!==length;
    for(const b of app.querySelectorAll('[data-ct-pin]')){
      const n=r.pins.indexOf(b.dataset.ctPin);
      b.setAttribute('aria-pressed',String(n>=0));
      b.textContent=n<0?(r.linked?'Excluded':'Pin '+b.dataset.ctPin):`${n+1} · ${r.linked?'Linked':'Unpin'} ${b.dataset.ctPin}`;
    }
  }
  function desk(message=''){
    const r=run(),c=spec();
    if(!r.linked)return render('desk',C.verified(r)?`<section class="box ct-panel"><p>Link the relevant events before filing.</p>${button('inspect','Build timeline')}</section>`:needCopy());
    const timeline=`<section class="box ct-item"><h2>Corrected timeline</h2>${C.relevant(r).map(e=>`<div class="ct-row">
      <b>${e.id} · ${e.device} · ${e.event}</b><p class="ct-ok">${stamp(C.utc(e))}</p>${detail(e)}</div>`).join('')}</section>`;
    if(r.filed)return render('desk',`<section class="box ct-panel"><h2>Case filed</h2><b class="ct-ok">${state().best[i]}/3 best stars ${message}</b>
      <p>${C.lesson(r)}</p>
      ${i===3?reward:`<button class="btn" data-ct-case="${i+1}">Next · ${C.cases[i+1].title}</button>`}
      ${button('report','Save case report',true)}${button('again','Replay · Keep best',true)}</section>${timeline}`,true);
    render('desk',`<section class="box ct-panel"><h2>Timeline verified</h2><p>${c.question}</p>
      ${message?`<p role="alert" class="ct-warn">${message}</p>`:''}
      ${new Eng.World(r.seed+111).shuffle([0,1,2]).map(n=>`<button class="ct-choice" data-ct-answer="${n}">${c.answers[n]}</button>`).join('')}</section>${timeline}`);
  }
  function kit(){
    const r=run();
    if(!C.verified(r))return render('kit',needCopy());
    render('kit',`<section class="box ct-panel"><h2>Verify and sort</h2><p>Save the verified JSON Lines file and its Python reader in one folder. The reader checks the original bytes before building a timeline in SQLite.</p>
      ${button('data','Save evidence.jsonl')}${button('python','Save examine.py',true)}
      <pre class="cmd">python examine.py evidence.jsonl</pre>
      <p>Compare with the excluded transfer. The two files differ by one final newline. The reader should stop before parsing the second file.</p>
      ${button('excluded','Save excluded.jsonl',true)}
      <pre class="cmd">python examine.py excluded.jsonl</pre>
      <p class="cap">Python 3.8+ · Standard library only. Use the reader from the same case. This exercise checks a fictional export, not a disk image.</p></section>
      <section class="box ct-item"><h2>Check a saved copy</h2>
      <p>Select one of the two exercise files. Only the checksum is compared, locally. Nothing is uploaded or stored.</p>
      <input id="ct-verify" type="file" accept=".jsonl" aria-label="Choose exercise file">
      <p id="ct-verdict" role="status"></p></section>`);
    const input=$('#ct-verify'),verdict=$('#ct-verdict');
    input.onchange=async()=>{
      const file=input.files[0];
      verdict.textContent='';
      if(!file)return;
      if(file.size>65536){verdict.textContent='Choose an exercise file under 64 KB.';return;}
      try{
        const digest=Eng.hex(Eng.shaBytes(Array.from(new Uint8Array(await file.arrayBuffer()))));
        if(input.files[0]===file)verdict.textContent=digest===C.packet(r).master?'Match · Verified bytes':'Mismatch · Keep separate';
      }catch{verdict.textContent='Could not read this file.';}
    };
  }
  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-ct],[data-ct-case],[data-ct-copy],[data-ct-pin],[data-ct-answer]');
    if(!b||b.disabled)return;
    const d=b.dataset,r=run(),k=d.ct;
    beep('tap');
    if(d.ctCase!==undefined)return enter(Number(d.ctCase));
    if(k==='compare'){C.compare(r);save();return intake();}
    if(d.ctCopy!==undefined){
      if(!C.accept(r,Number(d.ctCopy)))return intake('Checksum mismatch. Keep this transfer separate and compare the other copy.');
      save();beep('good');return inspect();
    }
    if(k==='clock'){
      corrected=!corrected;b.setAttribute('aria-pressed',String(corrected));
      b.textContent=corrected?'Hide corrected UTC':'Show corrected UTC';
      app.querySelectorAll('[data-ct-utc]').forEach(el=>el.hidden=!corrected);return;
    }
    if(d.ctPin){
      if(!C.pin(r,d.ctPin))return refresh('Unpin a record first.');
      save();return refresh();
    }
    if(k==='check'){
      const result=C.check(r);save();
      if(result==='linked'){beep('good');return desk();}
      return refresh(result==='order'?'Right events. Check UTC order.':'Review which records belong.');
    }
    if(d.ctAnswer!==undefined){
      const out=C.file(A.G,i,Number(d.ctAnswer));if(!out)return;
      save();beep(out.ok?'coin':'bad');
      return desk(!out.ok?'Compare the timeline with the claim. What can these records support?':out.pay?'· +$'+out.pay:'· Replay');
    }
    if(k==='again'){if(C.replay(state(),i)){save();enter(i);}return;}
    if(k==='report'&&r.filed)return download('case-'+(i+1)+'.txt',X.report(r),'text/plain');
    if(k==='python'&&C.verified(r))return download('examine.py',X.python(r),'text/plain');
    if((k==='data'||k==='excluded')&&C.verified(r))return download(k==='data'?'evidence.jsonl':'excluded.jsonl',C.packet(r).copies[k==='data'?r.copy:1-r.copy],'application/x-ndjson');
    ({home,intake,inspect,desk,kit})[k]();
  });
  return {banner};
};
