/* One plan per four-week tour. The active case freezes the plan and
   handoff inputs. Derive its records again on reload instead of trusting
   imported event text, verdicts or computed checks. */
window.Crosscurrent=(function(){
  'use strict';
  const sites=CROSS_DISTRICTS,valid=i=>Number.isInteger(i)&&i>=0&&i<4;
  const fresh=()=>({tour:1,area:0,review:0,route:0,locked:false,support:0,
    best:[0,0,0,0],history:[],active:null});
  const total=s=>s.best.filter(Boolean).length;
  const stars=s=>s.best.reduce((a,b)=>a+b,0);
  const recent=s=>s.history.filter(h=>h.tour===s.tour);
  const week=s=>(s.tour-1)*4+recent(s).length+3;
  const closed=(s,i)=>recent(s).some(h=>h.i===i);
  const training=s=>total(s)?[`Crosscurrent · ${total(s)}/4 districts · ${stars(s)}/12 stars · Tour ${s.tour}`]:[];
  const has=(mask,i)=>!!(mask&(1<<i));
  const bits=mask=>sites.filter((_,i)=>has(mask,i)).length;
  function capacity(g){
    return {review:Math.min(3,1+Number(g.shop.staff>0)+Number(g.highrise.team.length>0)),
      route:1+Number(g.harbour.ops.office>=1)+Number(g.yard.best.every(Boolean))};
  }
  const staff=g=>['Duty lead',...(g.shop.staff?['Analyst']:[]),...g.highrise.team.map(n=>Highrise.crew[n].name)];
  function toggle(g,key,i){
    const s=g.cross;
    if(s.locked||!valid(i)||!['review','route'].includes(key))return false;
    const next=s[key]^(1<<i);
    if(!has(s[key],i)&&bits(next)>capacity(g)[key])return false;
    s[key]=next;return true;
  }
  function lock(g){
    const s=g.cross,cap=capacity(g);
    if(s.locked||!s.review||!s.route||bits(s.review)>cap.review||bits(s.route)>cap.route)return false;
    s.locked=true;return true;
  }
  // Support 1 brings an owner to provision the new job. Support 2
  // lends one mobile link. Neither replaces the old-role review.
  function start(s,i){
    const a={i,tour:s.tour,week:week(s),review:has(s.review,i),route:has(s.route,i),support:s.support};
    return {...a,pins:[],finding:null,access:initial(a),tested:false,revised:false,failed:false};
  }
  function visit(s,i){
    if(!valid(i)||s.active||closed(s,i))return false;
    s.area=i;return true;
  }
  function deploy(s,i){
    if(!s.locked||!visit(s,i))return false;
    s.active=start(s,i);return true;
  }
  const initial=a=>[!a.review,a.support===1,a.route||a.support===2,false];
  const target=[false,true,true,false];
  function controls(a){
    const c=sites[a.i];
    return [c.restricted+' · read',c.needed+' · '+c.verb,c.feed+' · private link',c.restricted+' · public link'];
  }
  function packet(a){
    const c=sites[a.i],rng=new Eng.World(a.tour*739+a.i*37+a.week);
    const serial=rng.int(100,898),id='PM-'+serial,other='PM-'+(serial+1);
    const key='S'+rng.int(120,588),second='S'+rng.int(600,980);
    const [old,job,live]=initial(a);
    const rotate=a.tour%2===0;
    // On return visits the alert concerns the new assignment instead.
    const requested=rotate?c.needed:c.restricted,allow=rotate?job:old;
    const noise=rotate?c.restricted:c.needed;
    const person=c.actor+' · '+id;
    const rows=[];
    function add(time,source,session,subject,resource,outcome){
      rows.push({time,source,session,subject,resource,outcome});
    }
    add('06:01','Sign-in',key,id,'Staff portal','SUCCESS');
    add('06:02','Gateway',key,id,'Records service','CONNECTED');
    add('06:03','Application',key,id,requested,allow?'ALLOWED':'DENIED');
    add('06:01','Sign-in',second,other,'Staff portal','SUCCESS');
    add('06:02','Gateway',second,other,'Records service','CONNECTED');
    add('06:03','Application',second,other,requested,allow?'DENIED':'ALLOWED');
    add('06:04','Application',key,id,noise,(rotate?old:job)?'ALLOWED':'DENIED');
    const events=rng.shuffle(rows).map((e,n)=>({...e,id:'E'+(n+1)}));
    const link=events.filter(e=>e.session===key&&e.resource!==noise).sort((a,b)=>a.time.localeCompare(b.time));
    return {person,id,requested,allow,live,events,link,reference:'CC-'+a.week+'-'+serial,
      action:rotate?c.verb:'read'};
  }
  function pin(a,id){
    if(!a||a.finding!==null||!packet(a).events.some(e=>e.id===id))return false;
    const k=a.pins.indexOf(id);
    if(k>=0)a.pins.splice(k,1);
    else if(a.pins.length<3)a.pins.push(id);else return false;
    return true;
  }
  function conclude(a,n){
    if(!a||a.finding!==null||a.pins.length!==3||![0,1,2].includes(n))return null;
    const p=packet(a);
    if(!p.link.every(e=>a.pins.includes(e.id))){a.revised=true;return 'scope';}
    if(!p.link.every((e,k)=>e.id===a.pins[k])){a.revised=true;return 'order';}
    if(n!==Number(p.allow)){a.revised=true;return 'claim';}
    a.finding=n;return 'linked';
  }
  function flip(a,n){
    if(!a||a.finding===null||!valid(n))return false;
    a.access[n]=!a.access[n];a.tested=false;return true;
  }
  function checks(a){
    const c=sites[a.i],x=a.access;
    return [
      [c.restricted+' · transferred staff denied',!x[0]],
      [c.needed+' · new duty works',x[1]],
      [c.feed+' · current update delivered',x[2]],
      [c.restricted+' · anonymous reader denied',!x[3]]
    ];
  }
  function test(a){
    if(!a||a.finding===null)return null;
    a.tested=true;
    const pass=checks(a).every(x=>x[1]);
    if(!pass)a.failed=true;
    return pass;
  }
  const ready=a=>!!a&&a.tested&&a.finding!==null&&checks(a).every(x=>x[1]);
  function finish(g,support){
    const s=g.cross,a=s.active;
    if(!ready(a)||![1,2].includes(support))return null;
    const score=1+Number(!a.revised)+Number(!a.failed),pay=s.best[a.i]?0:450;
    const {tour,week,i,review,route}=a;
    s.history.unshift({tour,week,i,review,route,support:a.support,next:support,score});
    s.history.length=Math.min(12,s.history.length);
    s.support=support;s.best[i]=Math.max(score,s.best[i]);s.active=null;
    g.credits+=pay;return {pay,score};
  }
  function advance(s){
    if(s.active||recent(s).length!==4)return false;
    s.tour++;s.locked=false;return true;
  }
  function normalize(raw,g){
    const s=fresh();
    if(!raw)return s;
    // A lost office lease affects the next allocation, never a frozen tour.
    const number=n=>Number.isSafeInteger(n)&&n>0&&n<=1000000000;
    s.tour=number(raw.tour)?raw.tour:1;
    if(valid(raw.area))s.area=raw.area;
    for(const k of ['review','route']){
      const mask=raw[k];
      if(Number.isInteger(mask)&&mask>=0&&mask<16&&bits(mask)<=3)s[k]=mask;
    }
    s.locked=!!(raw.locked===true&&s.review&&s.route);
    s.best=sites.map((_,i)=>[1,2,3].includes(raw.best?.[i])?raw.best[i]:0);
    const support=n=>[1,2].includes(n)?n:0;
    if(Array.isArray(raw.history))for(const h of raw.history.slice(0,12)){
      if(!valid(h?.i)||!number(h.tour)||h.tour>s.tour||!number(h.week)||!support(h.next)||
        ![1,2,3].includes(h.score)||s.history.some(x=>x.tour===h.tour&&x.i===h.i))continue;
      s.history.push({tour:h.tour,week:h.week,i:h.i,review:h.review===true,route:h.route===true,
        support:support(h.support),next:h.next,score:h.score});
      s.best[h.i]=Math.max(h.score,s.best[h.i]);
    }
    s.support=s.history[0]?.next||0;
    const r=raw.active;
    if(r&&deploy(s,r.i)){
      const a=s.active;
      a.revised=r.revised===true;a.failed=r.failed===true;
      if(Array.isArray(r.pins))for(const id of r.pins.slice(0,3))pin(a,id);
      if(conclude(a,r.finding)==='linked'){
        if(Array.isArray(r.access))target.forEach((_,j)=>{if(typeof r.access[j]==='boolean')a.access[j]=r.access[j];});
        if(r.tested===true)test(a);
      }
    }
    return s;
  }
  return {sites,fresh,total,stars,recent,week,closed,training,has,bits,capacity,staff,toggle,lock,visit,deploy,
    initial,controls,packet,pin,conclude,flip,checks,test,ready,finish,advance,normalize};
})();
