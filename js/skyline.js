/* Port Meridian. Each group of three landmarks aligns with the map buttons. */
window.HarbourSkyline = function (canvas, districts, festival, area, skyMode, visit={}) {
  const ctx = canvas.getContext('2d');
  const ink = '#0a172e', shadow = '#142748', facade = '#274265', light = '#ffcf77', mint = '#67efcc';
  const rectangle = (x, y, w, h, colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };
  function tower(x, y, w, h, lit, colour = facade) {
    rectangle(x, y, w, h, ink);
    rectangle(x + 1, y + 1, w - 2, h - 1, colour);
    rectangle(x + w - 5, y + 1, 4, h - 1, shadow);
    rectangle(x - 1, y, w + 2, 2, ink);
    rectangle(x, y, w - 1, 1, '#7798bd');
    for (let i = 3; i < w - 6; i += 5) {
      for (let j = 4; j < h - 3; j += 6) {
        const k = (x + i * 13 + j * 3) % 11;
        rectangle(x + i, y + j, 3, 4, ink);
        rectangle(x + i, y + j, 2, 3, lit && k < 8 ? (k < 3 ? '#ffe9ac' : light) : '#426589');
      }
    }
  }
  function tree(x, y) {
    rectangle(x + 3, y, 2, 8, ink);
    rectangle(x, y, 8, 5, '#103345');
    rectangle(x + 1, y - 3, 6, 6, '#146061');
    rectangle(x + 2, y - 4, 3, 3, '#4a9a87');
  }
  function ferry(x) {
    rectangle(x, 113, 30, 3, '#d8ecdc');
    rectangle(x + 2, 116, 25, 2, ink);
    rectangle(x + 4, 109, 20, 4, '#bdd2d8');
    rectangle(x + 7, 106, 11, 3, '#faf0bf');
    rectangle(x + 10, 103, 3, 3, '#e45b55');
    for (let i = 6; i < 23; i += 4) rectangle(x + i, 110, 2, 2, shadow);
    rectangle(x - 5, 118, 32, 1, '#86cbd1');
    rectangle(x - 11, 120, 13, 1, '#468cb5');
  }
  const roofs = [null, [42, 54, 34], [55, 35, 51], [54, 28, 47]];
  function avenue(tick) {
    const signs = [null, ['CAMPUS', 'MUSEUM', 'WARD'], ['VETS', 'STUDIO', 'POST'], ['DEPOT', 'BANK', 'RADIO']];
    const colour = ['', '#3a7c80', '#994d59', '#534995'][area];
    for (let i = 0; i < 3; i++) {
      const x = 40 + 80 * i, y = roofs[area][i], lit = districts[i].lit;
      tower(x - 32, y + 11, 64, 81 - y, lit);
      tower(x - 20, y, 40, 92 - y, lit, colour);
      if (area === 1 && i === 1) {
        for (let k = 0; k < 7; k++) rectangle(x - 28 + k * 4, y - k * 2, 56 - k * 8, 2, mint);
        for (let k = -2; k <= 2; k++) rectangle(x + k * 10, y + 12, 3, 24, '#86bbb4');
      } else if (area === 1 && i === 2) {
        rectangle(x - 13, y - 10, 2, 9, mint);
        rectangle(x - 16, y - 7, 8, 3, mint);
      } else if (area === 2) {
        for (const j of [-28, 24]) {
          rectangle(x + j, y - 6, 5, 17, '#a75b55');
          rectangle(x + j, y - 5, 5, 3, '#edb092');
          const n = (tick + j + 28) % 14;
          rectangle(x + j + n, y - 9 - n, 4, 2, '#bdabc8');
        }
      } else if (area === 3 && i === 2) {
        rectangle(x + 12, 13, 2, y - 13, ink);
        for (let j = 0; j < 4; j++) rectangle(x + 9 - j, 22 + j * 7, 8 + j * 2, 2, ink);
        rectangle(x + 11, 12, 4, 3, tick % 10 < 5 ? '#ff6767' : ink);
      }
      rectangle(x - 22, y + 2, 44, 11, ink);
      Px.text(ctx, signs[area][i], x, y + 4, lit ? light : '#b8cde6', 'c');
    }
    [3, 72, 78, 155, 229].forEach(x => tree(x, 84));
    rectangle(0, 92, 240, 36, ink);
    rectangle(0, 94, 240, 20, shadow);
    for (let x = 0; x < 240; x += 16) rectangle(x, 119, 8, 1, '#7184a1');
    const x = visit.held?109:(tick * 2 + 60 * area) % 280 - 32;
    rectangle(x, 111, 25, 7, colour);
    rectangle(x + 2, 110, 20, 1, light);
    for (let i = 2; i < 23; i += 5) rectangle(x + i, 112, 3, 3, '#95d3ed');
    rectangle(x + 24, 116, 2, 2, light);
    for (const i of [4, 18]) rectangle(x + i, 117, 3, 3, '#657385');
  }
  let last = -1;
  return (dt, time) => {
    const tick = Math.floor(time / 110);
    if (tick === last) return;
    last = tick;
    const night = skyMode === 'night', day = skyMode === 'day';
    const sky = night ? ['#080f2b', '#121d43', '#232955', '#37396b', '#654a81']
      : day ? ['#2763a2', '#4189c3', '#66b0d8', '#90cee8', '#ffdcab']
      : ['#192854', '#344179', '#69548a', '#ca7183', '#ffa074'];
    const gradient=ctx.createLinearGradient(0,0,0,70);
    (visit.storm?['#132747','#305074','#939cbe']:sky).forEach((colour,i,list)=>gradient.addColorStop(i/(list.length-1),colour));
    rectangle(0,0,240,70,gradient);
    for(let j=0;j<11;j++)rectangle((j*47+Math.floor(tick/6))%286-42,10+j*13%33,12+j*3,2,'#eee6f635');
    for (let i = 0; !day && i < 38; i++) {
      rectangle(i * 67 % 240, i * 29 % 39, 1, 1, (tick + i) % 13 ? '#8fa3d3' : '#fffddd');
    }
    if(!visit.storm)for (let y = -11; y <= 11; y++) {
      const w = Math.round(Math.sqrt(121 - y * y));
      rectangle(181 - w, 30 + y, 2 * w, 1, night ? '#c3e9ff' : '#ffeca8');
    }
    rectangle(156, 33, 34, 2, day ? '#e5f4f4' : '#665985');
    rectangle(166, 36, 44, 1, day ? '#e5f4f4' : '#9b8bba');
    for (let i = 0; i < 29; i++) {
      const x = i * 9, y = 65 - (i * 17 % 28);
      rectangle(x, y, 10, 94 - y, '#423b69');
      rectangle(x + 2, y - 3, 4, 5, '#423b69');
      for (let j = 0; j < 4; j++) rectangle(x + 2, y + 3 + j * 4, 4, 1, '#87577c');
    }
    for (let i = 0; i < 14; i++) {
      const y = 73 - (i * 13 % 24);
      tower(i * 18 - 4, y, 18, 95 - y, false, shadow);
    }
    if (area) avenue(tick);
    else waterfront(tick);
    if(area===1){
      for(let j=0;j<12;j++)rectangle(55+j*6,23,5,1,'#152446');
      const cab=51+Math.round(68*(1+Math.sin(tick/31)));
      rectangle(cab,18,2,8,ink);rectangle(cab-5,25,12,8,'#ed5264');rectangle(cab-4,26,10,4,'#bbecff');
      rectangle(0,17,240,1,ink);
    }
    if(area===3)for(let j=0;j<4;j++){
      const x=(tick*3+j*69)%275-29;
      rectangle(x,121,21,5,'#7253b3');rectangle(x+3,120,14,3,'#7ae7f3');rectangle(x+20,124,2,1,light);
    }
    for(let j=0;j<(visit.held?7:3);j++){
      const x=visit.held?76+j*12:(tick+j*71)%248-4;
      MeridianArt.person(ctx,x,area?106:100,[mint,light,'#ff8993'][j%3],time+100*j);
    }
    if(visit.storm)for(let j=0;j<83;j++){
      const y=(tick*4+j*67)%128;rectangle(Math.floor((275+j*37-y*.25)%240),y,1,3,'#bce5ff88');
    }
    districts.forEach((district, i) => {
      const x = area ? 40 + 80 * i : [37, 115, 190][i];
      const y = area ? roofs[area][i] - (area === 1 && i === 1 ? 20 : 9) : [41, 16, 60][i];
      const signal = district.done ? mint : '#ffd166';
      if (district.open) {
        const bob = district.done ? 0 : Math.floor(tick / 4) % 2;
        rectangle(x - 4, y - 5 + bob, 9, 8, ink);
        rectangle(x - 1, y + 3 + bob, 3, 2, ink);
        rectangle(x - 2, y - 3 + bob, 5, 4, signal);
      }
      if (district.lit) rectangle(x - 4, 81, 8, 8, light);
    });
  };
  function waterfront(tick) {
    rectangle(0, 93, 240, 35, '#14375c');
    rectangle(0, 94, 240, 2, '#367095');
    for (let i = 0; i < 82; i++) {
      const y = 98 + i * 7 % 30, x = (i * 83 + tick % 9) % 240;
      rectangle(x, y, i % 7 + 1, 1, Math.abs(x - 181) < 12 ? '#db9193' : '#285881');
    }
    rectangle(0, 89, 182, 12, ink);
    rectangle(0, 91, 182, 3, '#5f6680');
    rectangle(181, 93, 59, 5, ink);
    for (let i = 186; i < 240; i += 14) rectangle(i, 97, 3, 8, ink);

    // A stepped clinic, the hotel sign and the terminal's striped beacon.
    tower(12, 62, 52, 28, districts[0].lit);
    tower(25, 49, 26, 41, districts[0].lit, '#426185');
    rectangle(31, 52, 11, 11, ink);
    rectangle(35, 53, 3, 9, mint);
    rectangle(32, 56, 9, 3, mint);
    tower(88, 52, 53, 38, districts[1].lit, '#48537c');
    tower(99, 34, 32, 56, districts[1].lit, '#5b5680');
    rectangle(95, 37, 40, 11, ink);
    Px.text(ctx, 'HOTEL', 115, 39, districts[1].lit ? '#ffb9ac' : '#96a3cd', 'c');
    rectangle(113, 24, 2, 10, ink);
    rectangle(113, 24, 2, 2, tick % 12 < 6 ? '#ff816e' : ink);
    tower(168, 71, 44, 22, districts[2].lit);
    rectangle(166, 68, 47, 4, '#d16d60');
    rectangle(214, 53, 12, 40, ink);
    for (let i = 0; i < 5; i++) rectangle(216, 54 + i * 7, 8, 7, i % 2 ? '#df6357' : '#e9d4b4');
    rectangle(212, 51, 16, 3, ink);
    rectangle(216, 46, 8, 5, districts[2].lit ? light : '#54769d');
    rectangle(213, 44, 14, 2, ink);
    rectangle(216, 42, 8, 2, ink);
    if (districts[2].lit) rectangle(197, 48, 19, 1, light);
    [4, 18, 55, 68, 78, 145, 156].forEach(x => tree(x, 84));
    ferry(visit.held?166:(tick + 76) % 290 - 32);
    if (festival) {
      for (let i = 0; i < 3; i++) {
        const size = (tick + i * 9) % 24;
        if (size > 12) continue;
        for (let j = 0; j < 10; j++) {
          const angle = j * Math.PI / 5;
          rectangle(48 + i * 47 + Math.round(size * Math.cos(angle)), 23 + Math.round(size * Math.sin(angle)), 1, 1, [mint, light, '#ff84be'][i]);
        }
      }
    }
  }
};
