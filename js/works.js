/* Change Window. Persist only bounded event parameters, then reconstruct the
   asset inventory, personnel and financial record from the original seed. */
window.Works = (function () {
  'use strict';
  const { assets, staff, chapters, slots, actions } = CHANGE_WINDOW;
  const byId = id => assets.find(a=>a.id===id);
  const brief = ticket => ({...byId(ticket.id), ...CHANGE_WINDOW.followups[ticket.ref]});
  const palettes = ['Harbour','Orchid','Ember'];
  const pins = ['Service desk','Academy','SOC','Dead Air','Switchyard','Access Desk','Beacon Station','Cloudline','Undercurrent','Turnstile','Cold Trace','Nightfall','Highrise','Crosscurrent','Free Roam','Underground'];
  const dice = () => 1+Math.floor(Math.random()*999999);
  const validSeed = n => Number.isInteger(n) && n>0 && n<=999999;
  const freshExam = seed => ({seed, choices:[], graded:false, best:0});
  const nextBuild = v => {
    const parts = v.split('.');
    return [parts[0],parts[1],Number(parts[2])+1].join('.');
  };
  function openWeek(s) {
    s.jobs = [];
    if (!chapters[s.week]) return;
    const rng = new Eng.World(s.seed + s.week*7919);
    s.jobs = chapters[s.week].tickets.map(([id,due,fault],n) => {
      const previous = s.inventory[id];
      return {id,ref:'CW-'+((s.week+1)*100+n+1),due,fault,window:rng.int(0,2),owner:-1,asked:false,
        rolled:false,held:false,replaced:false,health:false,mistakes:[],closed:false,
        row:{asset:byId(id).host,previous,installed:previous,approved:nextBuild(previous),
          authorized:false,recovery_tested:false,pilot:'pending',service:'pending'}};
    });
  }
  function fresh(seed=dice()) {
    const s = {seed,week:0,day:1,trust:3,earned:0,journal:[],history:[],palette:0,pin:0,compact:false,
      inventory:Object.fromEntries(assets.map(a=>[a.id,a.version])),
      crew:staff.map(()=>({trained:false,work:0,busy:''})), exams:[freshExam(seed),freshExam(seed%999999+1)],
      toJSON() {
        return {seed:this.seed,journal:this.journal,exams:this.exams,palette:this.palette,pin:this.pin,compact:this.compact};
      }};
    openWeek(s);
    return s;
  }

  // The change ticket names an exact approved build. Unknown builds require
  // reconciliation, not a guess based on numeric version ordering.
  function review(row) {
    if (row.installed===row.approved) {
      if (row.service==='fail') return 'rollback';
      if (!row.authorized || !row.recovery_tested || row.pilot!=='pass') return 'investigate';
      return row.service==='pass' ? 'close' : 'verify';
    }
    if (row.installed!==row.previous || row.service!=='pending') return 'investigate';
    if (!row.authorized) return 'approve';
    if (!row.recovery_tested) return 'prepare';
    if (row.pilot==='fail') return 'replace';
    return row.pilot==='pending' ? 'pilot' : 'deploy';
  }
  function free(s,n) {
    return !!s.crew[n] && !s.crew[n].busy && !s.jobs.some(j=>j.owner===n && !j.closed && !j.held);
  }
  function fee(s,j,n) {
    if (n===2) return 70;
    return n===byId(j.id).team || s.crew[n].trained ? 18 : 42;
  }
  function quote(s,j) {
    const cost = fee(s,j,j.owner);
    const delay = Math.min(3,Math.max(0,s.day-j.due))*20;
    const credit = j.rolled ? 25 : 0;
    const premium = s.trust>=4 ? 20 : 0;
    return {cost,delay,credit,premium,net:180+premium-cost-delay-credit};
  }
  const live = j => j.row.installed === j.row.approved && !j.closed;
  function canAdvance(s) {
    return s.week<chapters.length && s.crew.some(c=>c.busy) && !s.jobs.some(live);
  }
  const done = s => s.jobs.length>0 && s.jobs.every(j=>j.closed);
  function effect(s,verb,id,choice) {
    if (s.week>=chapters.length) return null;
    const result = {pay:0,ok:true};
    if (verb==='advance') {
      if (!canAdvance(s)) return null;
      s.crew.forEach(c=>{c.busy='';});
      if (done(s)) {
        s.week++;
        s.day=1;
        openWeek(s);
      } else {
        s.day++;
        s.jobs.filter(j=>!j.closed).forEach(j=>{j.owner=-1; j.held=false;});
      }
      return result;
    }
    if (verb==='train') {
      if (![0,1].includes(choice) || !free(s,choice) || s.crew[choice].trained || done(s)) return null;
      s.crew[choice].trained = true;
      s.crew[choice].busy = 'Cross-training';
      return result;
    }
    const j = s.jobs.find(t=>t.ref===id);
    if (!j || j.closed || j.held) return null;
    const row = j.row;
    const phase = review(row);
    const mistake = (type,message) => {
      if (!j.mistakes.includes(type)) j.mistakes.push(type);
      return {ok:false,pay:0,message};
    };
    if (verb==='assign') {
      if (live(j) || ![-1,0,1,2].includes(choice) || j.owner===choice || (choice!==-1 && !free(s,choice))) return null;
      j.owner=choice;
    } else if (verb==='ask' && !j.asked) j.asked=true;
    else if (verb==='window' && !row.authorized) row.authorized=true;
    else {
      if (j.owner===-1 || !j.asked || !row.authorized) return null;
      if (verb==='prepare' && phase==='prepare') row.recovery_tested=true;
      else if (verb==='pilot' && phase==='pilot') row.pilot=j.fault==='pilot' && !j.replaced ? 'fail' : 'pass';
      else if (verb==='replace' && ['replace','deploy'].includes(phase)) {
        if (phase!=='replace') return mistake('pilot','The staging result meets the acceptance test. Compare the expected and observed values before requesting a replacement.');
        row.approved=nextBuild(row.approved);
        row.pilot='pending';
        j.replaced=true;
      } else if (verb==='deploy' && ['replace','deploy'].includes(phase) && [0,1,2].includes(choice)) {
        if (phase==='replace') return mistake('pilot','Release blocked. The service test failed in staging. Keep production unchanged and request a corrected build.');
        if (choice!==j.window) return mistake('window','Window rejected. Check the owner’s reply before scheduling. Nothing was installed.');
        row.installed=row.approved;
        s.inventory[j.id]=row.installed;
      } else if (verb==='health' && phase==='verify' && !j.health) j.health=true;
      else if (verb==='verify' && phase==='verify') {
        const test=brief(j);
        if (test.probes) {
          if (![0,1,2].includes(choice)) return null;
          if (choice!==0) return mistake('scope',test.gap);
        }
        row.service=j.fault==='live' && !j.rolled ? 'fail':'pass';
      }
      else if (verb==='rollback' && live(j)) {
        if (phase!=='rollback') return mistake('decision','The record does not show a failed production test. Verify the customer workflow before deciding.');
        row.installed=row.previous;
        s.inventory[j.id]=row.previous;
        row.approved=nextBuild(row.approved);
        row.recovery_tested=false;
        row.authorized=false;
        row.service=row.pilot='pending';
        j.rolled=j.held=true;
        j.health=false;
        s.crew[j.owner].busy=j.ref+' · rollback';
      } else if (verb==='reply' && live(j) && [0,1,2].includes(choice)) {
        if (phase!=='close') return mistake('decision',phase==='rollback'?
          'The customer workflow failed. Restore the previous build and reopen this ticket.' :
          'Installation or a running process cannot confirm the customer workflow. Test it before reporting success.');
        if (choice!==0) return mistake('reply',choice===1?
          'The checks cover this service and build. A guarantee about every future incident exceeds that evidence.' :
          'A version alone leaves the customer’s acceptance criteria unanswered. Include the workflow result.');
        const invoice = quote(s,j);
        result.pay = invoice.net;
        result.stars=1+Number(s.day<=j.due)+Number(j.mistakes.length===0);
        j.closed=true;
        s.trust=Math.min(5,Math.max(0,s.trust+result.stars-2));
        s.earned+=result.pay;
        s.crew[j.owner].work++;
        s.crew[j.owner].busy=j.ref+' · signed';
        s.history.push({id:j.id,ref:j.ref,week:s.week,day:s.day,due:j.due,owner:j.owner,window:j.window,
          row:{...row},rolled:j.rolled,replaced:j.replaced,stars:result.stars,trust:s.trust,...invoice});
      } else return null;
    }
    return result;
  }

  // Record state-changing actions only. Repeated clicks and repeated wrong
  // answers don't expand the save or grant a second payment.
  function act(game,verb,id='',choice=-1) {
    const s=game.works;
    const job=s.jobs.find(j=>j.ref===id);
    const oldMistakes=job?.mistakes.length;
    const owners=verb==='assign' && (s.beforeAssignments || s.jobs.map(j=>j.owner));
    const result=effect(s,verb,id,choice);
    if (!result) return null;
    if (result.ok || job?.mistakes.length!==oldMistakes) {
      if (owners) {
        // Bound repeated staff swaps, including swaps between two tickets.
        // Release previous owners first so replay never double-books a slot.
        s.beforeAssignments=owners;
        while (s.journal.at(-1)?.[0]==='assign') s.journal.pop();
        s.jobs.forEach((j,i)=>{
          if (owners[i]!==j.owner && owners[i]>=0) s.journal.push(['assign',j.ref,-1]);
        });
        s.jobs.forEach((j,i)=>{
          if (owners[i]!==j.owner && j.owner>=0) s.journal.push(['assign',j.ref,j.owner]);
        });
      } else {
        s.beforeAssignments=null;
        s.journal.push([verb,id,choice]);
      }
    }
    game.credits+=result.pay;
    return result;
  }

  const exams = [
    {title:'Release review',unlock:1,types:['approve','prepare','pilot','replace','deploy']},
    {title:'Recovery review',unlock:3,types:['investigate','verify','rollback','close','replace','deploy']}
  ];
  function paper(s,n) {
    const rng=new Eng.World(s.exams[n].seed);
    return rng.shuffle(exams[n].types).map((type,i)=>{
      const prev=`${rng.int(1,8)}.${rng.int(0,9)}.${rng.int(2,19)}`;
      const row={asset:`node-${i+1}${rng.int(10,99)}`,previous:prev,approved:nextBuild(prev),installed:prev,
        authorized: type!=='approve',recovery_tested: !['approve','prepare'].includes(type),
        pilot:['approve','prepare','pilot'].includes(type)?'pending':type==='replace'?'fail':'pass',service:'pending'};
      if (['verify','rollback','close'].includes(type)) row.installed=row.approved;
      if (type==='investigate') row.installed=nextBuild(row.approved);
      if (type==='rollback') row.service='fail';
      if (type==='close') row.service='pass';
      return row;
    });
  }
  const mark = (s,n) => paper(s,n).filter((r,i)=>s.exams[n].choices[i]===review(r)).length;
  const validChoice = key => typeof key==='string' && Object.hasOwn(actions,key);
  function answer(s,n,i,choice) {
    if (!exams[n] || s.week<exams[n].unlock || s.exams[n].graded || !Number.isInteger(i) ||
        i<0 || i>=exams[n].types.length || !validChoice(choice)) return false;
    s.exams[n].choices[i]=choice;
    return true;
  }
  function grade(game,n) {
    const s=game.works, exam=s.exams[n];
    if (!exam || s.week<exams[n].unlock || exam.graded || !exams[n].types.every((_,i)=>validChoice(exam.choices[i]))) return null;
    const hits=mark(s,n), pay=hits===exams[n].types.length && exam.best<hits ? 180:0;
    exam.graded=true;
    exam.best=Math.max(hits,exam.best);
    game.credits+=pay;
    return {hits,pay};
  }
  function retry(s,n) {
    const exam=s.exams[n];
    if (!exam?.graded) return false;
    const next=dice();
    s.exams[n]={...freshExam(next===exam.seed?next%999999+1:next),best:exam.best};
    return true;
  }
  function normalize(raw) {
    if (!validSeed(raw?.seed)) return fresh();
    const s=fresh(raw.seed);
    if (Number.isInteger(raw.palette) && palettes[raw.palette]) s.palette=raw.palette;
    if (Number.isInteger(raw.pin) && pins[raw.pin]) s.pin=raw.pin;
    s.compact=raw.compact===true;
    if (Array.isArray(raw.journal)) {
      for (const entry of raw.journal.slice(0,4096)) {
        if (!Array.isArray(entry) || entry.length!==3) continue;
        const [verb,id,choice]=entry;
        if (typeof verb!=='string' || typeof id!=='string' || id.length>10 || ![-1,0,1,2].includes(choice)) continue;
        act({works:s,credits:0},verb,id,choice);
      }
    }
    exams.forEach((exam,n)=>{
      const old=raw.exams?.[n];
      if (!validSeed(old?.seed) || s.week<exam.unlock) return;
      const e=s.exams[n]=freshExam(old.seed);
      for (const [i] of exam.types.entries()) answer(s,n,i,old.choices?.[i]);
      e.graded=old.graded===true && exam.types.every((_,i)=>validChoice(e.choices[i]));
      if (Number.isInteger(old.best) && old.best>=0 && old.best<=exam.types.length) e.best=old.best;
    });
    return s;
  }

  function snapshot(s) {
    return (s.jobs.length?s.jobs:s.history.slice(-4)).map(j=>({...j.row}));
  }
  function training(s) {
    return s.history.length ? [`Change Window · ${s.history.length}/9 tickets · ${s.history.reduce((a,h)=>a+h.stars,0)}/27 stars · Trust ${s.trust}/5`,
      ...exams.map((e,n)=>`${e.title} · ${s.exams[n].best}/${e.types.length} best`)] : [];
  }
  return {assets,staff,chapters,slots,actions,byId,brief,palettes,pins,fresh,normalize,review,free,fee,quote,canAdvance,done,
    live,act,exams,paper,answer,mark,grade,retry,snapshot,training};
})();
