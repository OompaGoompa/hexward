/* Appearance is independent of upgrades. Equipment bonuses remain active
   when the player switches clothes, and campaign rewards follow best scores. */
window.Operator = (function () {
  'use strict';
  const items=(...names)=>names.map(name=>({name}));
  const slots={
    skin:items('Umber','Walnut','Amber','Honey','Rose','Sand','Ebony','Ivory'),
    cut:items('Sweep','Coils','Top knot','Buzz','Long','Locs'),
    hair:items('Midnight','Chestnut','Copper','Silver','Ocean','Berry'),
    jacket:[...items('Hoodie','Bomber'),{name:'Long coat',price:180},{name:'Storm shell',goal:'yard'},{name:'Response suit',goal:'soc'},{name:'Flight suit',goal:'cloud'},{name:'Glacier parka',goal:'cold'},{name:'Director coat',goal:'director'},{name:'Courier rig',goal:'roam'}],
    dye:[...items('Lagoon','Sunset','Iris','Cobalt'),{name:'Gold',price:120},{name:'Aurora',goal:'academy'},{name:'Solar gold',goal:'highrise'}],
    gear:[...items('None','Frames','Headset'),{name:'Visor',price:200},{name:'Key lens',goal:'identity'},{name:'Crown',goal:'master'},{name:'Prism shades',goal:'turnstile'},{name:'Tide visor',goal:'cross'}],
    buddy:[...items('Solo'),{name:'Bit drone',price:250},{name:'Orbit cat',goal:'works'},{name:'Echo bot',goal:'air'},{name:'Beacon fox',goal:'station'},{name:'Moon jelly',goal:'intel'},{name:'Ember owl',goal:'night'},{name:'Vesper bat',goal:'under'}]
  };
  // Append new pieces so existing save indices keep their meaning.
  slots.buddy.push({name:'Pip',goal:'intro'});
  slots.jacket.push({name:'Pulse jacket',goal:'debut'});
  slots.dye.push({name:'Afterglow',goal:'trio'});
  slots.gear.push({name:'Pixel visor',goal:'syntax'});
  const names={skin:'Skin',cut:'Style',hair:'Hair dye',jacket:'Outfit',dye:'Colour',gear:'Gear',buddy:'Buddy'};
  const wins=g=>Object.values(g.done||{}).filter(d=>d.a).length;
  const goals={
    intro:{label:'First shift tutorial',max:1,read:g=>g.induction?.earned?1:0},
    syntax:{label:'Code predictions',max:6,read:CodeGuide.count},
    debut:{label:'Contracts solved',max:1,read:g=>Math.min(1,wins(g))},
    trio:{label:'Contracts solved',max:3,read:g=>Math.min(3,wins(g))},
    identity:{label:'Access Desk reviews',max:4,read:g=>g.identity.best.filter(Boolean).length},
    under:{label:'Underground reputation',max:60,read:g=>Math.min(60,Underground.rep(g.under))},
    roam:{label:'Free Roam tools',max:4,read:g=>Roam.count(g.roam)},
    cross:{label:'Crosscurrent districts',max:4,read:g=>Crosscurrent.total(g.cross)},
    highrise:{label:'Highrise promotions',max:2,read:g=>Math.min(2,Highrise.count(g.highrise))},
    director:{label:'Highrise promotions',max:4,read:g=>Highrise.count(g.highrise)},
    night:{label:'Nightfall recovery',max:1,read:g=>g.night.best?1:0},
    cold:{label:'Cold Trace cases',max:4,read:g=>Cold.count(g.cold)},
    turnstile:{label:'Turnstile releases',max:5,read:g=>Turnstile.count(g.turnstile)},
    intel:{label:'Undercurrent reports',max:5,read:g=>Intel.count(g.intel)},
    cloud:{label:'Cloudline flights',max:4,read:g=>Cloud.count(g.cloud)},
    station:{label:'Beacon Station shifts',max:5,read:g=>Station.count(g.station)},
    yard:{label:'Switchyard shifts',max:6,read:g=>Yard.summary(g.yard).done},
    academy:{label:'Academy badges',max:3,read:g=>Academy.stats(g.academy).exams},
    works:{label:'Service desk tickets',max:9,read:g=>g.works.history.length},
    air:{label:'Dead Air files',max:4,read:g=>Forensics.standings(g.air).count},
    soc:{label:'SOC emergencies',max:3,read:g=>SOC.career(g.soc).count},
    master:{label:'Identity and network stars',max:30,read:g=>Identity.total(g.identity)+Yard.summary(g.yard).stars}
  };
  const upgrades=[
    {name:'Comms pack',price:250},
    {name:'Signal array',price:500,goal:'identity'},
    {name:'Relay core',price:850,goal:'yard'}
  ];
  const fresh=()=>({look:{skin:3,cut:0,hair:0,jacket:0,dye:0,gear:2,buddy:0},owned:[],level:0,goal:'identity'});
  const earned=(g,item)=>!item.goal || goals[item.goal].read(g)>=goals[item.goal].max;
  function option(g,slot,n) {
    if (!Object.hasOwn(slots,slot) || !Number.isInteger(n) || !slots[slot][n]) return null;
    const item=slots[slot][n], id=slot+'-'+n;
    const unlocked=earned(g,item), cost=g.operator.owned.includes(id)?0:item.price||0;
    return {...item,id,unlocked,cost};
  }
  function equip(g,slot,n) {
    const opt=option(g,slot,n);
    if (!opt?.unlocked || opt.cost>g.credits || g.operator.look[slot]===n) return false;
    if (opt.cost) {g.credits-=opt.cost;g.operator.owned.push(opt.id);}
    g.operator.look[slot]=n;
    return true;
  }
  function upgrade(g,level) {
    const item=upgrades[level];
    if (!item || level!==g.operator.level || !earned(g,item) || g.credits<item.price) return false;
    g.credits-=item.price;
    g.operator.level++;
    return true;
  }
  function normalize(raw,g) {
    const o=fresh();
    if (!raw) return o;
    if (typeof raw.goal==='string' && Object.hasOwn(goals,raw.goal)) o.goal=raw.goal;
    const profile={...g,operator:o};
    for (const slot of Object.keys(slots)) {
      slots[slot].forEach((item,n)=>{
        const id=slot+'-'+n;
        if (item.price && Array.isArray(raw.owned) && raw.owned.includes(id)) o.owned.push(id);
      });
      const n=raw.look?.[slot], opt=option(profile,slot,n);
      if (opt?.unlocked && !opt.cost) o.look[slot]=n;
    }
    if (Number.isInteger(raw.level) && raw.level>=0 && raw.level<=upgrades.length) {
      while (o.level<raw.level && o.level<upgrades.length && earned(g,upgrades[o.level])) o.level++;
    }
    return o;
  }
  function induction(raw) {
    const earned=raw?.earned===true;
    const valid=['hq','verify'].includes(raw?.step)||(raw?.step==='jobs'&&earned);
    return {step:valid?raw.step:'',earned};
  }
  const bonus=g=>5*(g.operator?.level||0);
  return {slots,names,goals,upgrades,fresh,normalize,option,equip,upgrade,earned,bonus,induction};
})();
