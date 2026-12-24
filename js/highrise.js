/* Browser model of the fixed SQL menu. Compare every supported query
   with SQLite using tools/check_highrise.py. */
window.Highrise = (function(){
  'use strict';
  const {cases,crew,ranks}=HIGHRISE_LABS;
  const groups=[
    ['LEFT JOIN reviews r ON r.item_id = i.id','JOIN reviews r ON r.item_id = i.id','LEFT JOIN reviews r ON r.desk = i.desk'],
    ['i.active = 1','i.critical = 1','i.active = 0','i.active = 1 AND i.critical = 1'],
    ['r.ok = 0','r.item_id IS NULL OR r.ok = 0','r.ok = 1 AND r.age_days > i.limit_days',
      'r.item_id IS NULL OR r.ok = 0 OR r.age_days > i.limit_days',
      'r.item_id IS NULL OR r.ok = 0 OR r.age_days >= i.limit_days',
      'r.ok = 1 AND r.age_days >= i.limit_days']
  ];
  const valid=(list,n)=>Number.isInteger(n)&&n>=0&&n<list.length;
  const freshRun=(alt=false)=>({alt,picks:[-1,-1,-1],reviewer:-1,ran:false,miss:false,wrong:false,filed:false});
  const fresh=()=>({focus:-1,team:[],wins:cases.map(()=>null),runs:cases.map(()=>freshRun())});
  const count=s=>s.wins.filter(Boolean).length;
  const stars=s=>s.wins.reduce((sum,w)=>sum+(w?.score||0),0);
  const title=s=>ranks[count(s)]+(s.focus<0?'':' · '+cases[s.focus].field);
  const training=s=>s.focus<0?[]:[`Highrise · ${title(s)} · ${count(s)}/4 practicals · ${stars(s)}/12 stars`];
  const seats=s=>Math.min(crew.length,count(s)+1);
  const select=(s,i)=>{
    if(!valid(crew,i)||count(s))return false;
    s.focus=i;return true;
  };
  function hire(s,n){
    if(s.focus<0||!valid(crew,n)||s.team.includes(n)||s.team.length>=seats(s))return false;
    s.team.push(n);return true;
  }
  function available(s,i){
    if(!valid(cases,i)||s.focus<0)return false;
    if(s.wins[i])return true;
    if(s.team.length<seats(s))return false;
    return i===3?count(s)===3:!!count(s)||s.focus===i;
  }
  // Eight visible items, then every combination of scope and review state.
  function data(i,alt=false,exam=false){
    const rng=new Eng.World(902+i*117+Number(alt)*439+Number(exam)*72);
    const patterns=exam?Array.from({length:24},(_,n)=>[n%2,(n>>1)%2,Math.floor(n/4)]):
      [[1,1,0],[1,1,1],[1,1,3],[1,1,4],[0,1,4],[0,0,3],[1,0,2],[0,1,0]];
    const items=[],reviews=[];
    rng.shuffle(patterns).forEach(([active,critical,k],n)=>{
      const id=(exam?501:101)+n,desk=['Bay','Hill','Park'][n%3];
      if(alt&&!exam&&k===2)k=1;
      const limit_days=[14,30,60][rng.int(0,2)];
      items.push({id,desk,active,critical,limit_days});
      if(k)reviews.push({item_id:id,desk,age_days:limit_days+[0,-3,-1,0,1,7][k],ok:k===1||k===5?0:1});
    });
    return {items,reviews:rng.shuffle(reviews)};
  }
  const ready=r=>groups.every((opts,j)=>valid(opts,r.picks[j]));
  function sql(r){
    if(!ready(r))return null;
    const [join,scope,where]=groups.map((opts,j)=>opts[r.picks[j]]);
    return `SELECT i.id
FROM items i
${join}
WHERE (${scope})
  AND (${where})
ORDER BY i.id;`;
  }
  function matches(reviews,a,join){
    return reviews.filter(b=>join===2?b.desk===a.desk:b.item_id===a.id);
  }
  const inScope=(a,n)=>[a.active===1,a.critical===1,a.active===0,a.active===1&&a.critical===1][n];
  function flag(a,b,n){
    const failed=b?.ok===0,late=b?.age_days>a.limit_days,due=b?.age_days>=a.limit_days;
    return [failed,!b||failed,b?.ok===1&&late,!b||failed||late,!b||failed||due,b?.ok===1&&due][n];
  }
  function evaluate(i,r,exam=false){
    if(!ready(r))return null;
    const {items,reviews}=data(i,r.alt,exam),[join,scope,rule]=r.picks;
    const ids=[],expected=[],errors=[];
    for(const a of items){
      const b=reviews.find(x=>x.item_id===a.id),want=cases[i].expected(a,b);
      if(want)expected.push(a.id);
      const rows=matches(reviews,a,join);
      if(!rows.length&&join!==1)rows.push(null);
      const hits=inScope(a,scope)?rows.filter(x=>flag(a,x,rule)).length:0;
      for(let j=0;j<hits;j++)ids.push(a.id);
      if(hits!==Number(want))errors.push({a,b,hits,want});
    }
    return {ids,expected,errors,pass:!errors.length};
  }
  function result(i,r){
    if(!ready(r))return null;
    const sample=evaluate(i,r),exam=evaluate(i,r,true);
    return {sample,exam,pass:sample.pass&&exam.pass};
  }
  function edit(s,i,j,n){
    if(!available(s,i)||!valid(groups,j)||!valid(groups[j],n))return false;
    const r=s.runs[i];
    if(r.filed)return false;
    if(r.picks[j]!==n){r.picks[j]=n;r.ran=false;}
    return true;
  }
  function assign(s,i,n){
    if(!available(s,i)||!s.team.includes(n)||s.runs[i].filed)return false;
    s.runs[i].reviewer=n;return true;
  }
  function advice(i,r){
    const {items,reviews}=data(i,r.alt),[join,scope]=r.picks;
    if(r.reviewer===0){
      if(join<0)return 'Choose a join. I’ll count how many review rows match each item.';
      const counts=items.map(a=>matches(reviews,a,join).length);
      return `${counts.filter(x=>!x).length} unmatched items · ${counts.filter(x=>x>1).length} with multiple matches. ${join===1?'An inner join drops unmatched items.':'A left join keeps unmatched items with NULL review fields.'}`;
    }
    if(r.reviewer===1){
      if(scope<0)return 'Choose a scope. I’ll compare it with the owner’s inventory.';
      const missed=items.filter(a=>inScope(a,scope)!==inScope(a,cases[i].scope));
      return missed.length?`Check item ${missed[0].id}. Your scope differs from the brief on ${missed.length} items.`:'Your scope matches the inventory. Now check the review evidence.';
    }
    if(r.reviewer===2){
      const a=items.find(a=>{
        const b=reviews.find(x=>x.item_id===a.id);
        return inScope(a,cases[i].scope)&&(i===0?!b:b?.age_days===a.limit_days);
      });
      return `Item ${a.id} ${i===0?'has no matching review':'is exactly at its limit'}. ${cases[i].expected(a,reviews.find(b=>b.item_id===a.id))?'Include':'Exclude'} it under this brief.`;
    }
    return 'Assign a colleague to get a second opinion.';
  }
  function run(s,i){
    if(!available(s,i))return null;
    const r=s.runs[i];
    if(r.filed||!s.team.includes(r.reviewer)||!ready(r))return null;
    const out=result(i,r);
    r.ran=true;if(!out.pass)r.miss=true;
    return out;
  }
  const score=r=>1+Number(!r.miss)+Number(!r.wrong);
  function file(g,i,n){
    const s=g.highrise;
    if(!available(s,i)||!valid(cases[i].options,n))return null;
    const r=s.runs[i];
    if(r.filed||!r.ran||!s.team.includes(r.reviewer)||!result(i,r)?.pass)return null;
    if(n!==0){r.wrong=true;return {ok:false};}
    const pay=s.wins[i]?0:cases[i].pay;
    if(!s.wins[i]||score(r)>s.wins[i].score)s.wins[i]={picks:r.picks.slice(),reviewer:r.reviewer,alt:r.alt,score:score(r)};
    g.credits+=pay;r.filed=true;
    return {ok:true,pay,score:score(r)};
  }
  function replay(s,i){
    if(!available(s,i)||!s.runs[i].filed)return false;
    s.runs[i]=freshRun(!s.runs[i].alt);return true;
  }
  function normalize(raw){
    const s=fresh();
    if(!select(s,raw?.focus)||!Array.isArray(raw.team))return s;
    const team=raw.team.slice(0,3).filter((n,j,x)=>valid(crew,n)&&x.indexOf(n)===j);
    // A promotion requires an actual passing query, never an imported title.
    // The two middle reviews can be completed in either order. A later
    // replay can also improve an early score with a newly hired reviewer.
    for(const i of [s.focus,...cases.map((_,i)=>i).filter(i=>i!==s.focus)]){
      s.team=team.slice(0,seats(s));
      const w=raw.wins?.[i];
      if(!w||!available(s,i)||!team.includes(w.reviewer)||![1,2,3].includes(w.score)||!Array.isArray(w.picks))continue;
      const win={picks:w.picks.slice(0,3),reviewer:w.reviewer,alt:w.alt===true,score:w.score};
      if(result(i,win)?.pass)s.wins[i]=win;
    }
    s.team=team.slice(0,seats(s));
    for(const w of s.wins)if(w&&!s.team.includes(w.reviewer))w.reviewer=s.team[0];
    cases.forEach((_,i)=>{
      const old=raw.runs?.[i];
      if(!old)return;
      const r=s.runs[i]=freshRun(old.alt===true);
      if(!Array.isArray(old.picks))return;
      groups.forEach((opts,j)=>{if(valid(opts,old.picks[j]))r.picks[j]=old.picks[j];});
      if(s.team.includes(old.reviewer))r.reviewer=old.reviewer;
      r.miss=old.miss===true;r.wrong=old.wrong===true;
      if(old.ran===true&&run(s,i)?.pass&&s.wins[i])r.filed=old.filed===true;
    });
    return s;
  }
  return {cases,crew,ranks,groups,fresh,count,stars,title,training,seats,select,hire,available,data,ready,sql,evaluate,result,
    edit,assign,advice,run,score,file,replay,normalize};
})();
