/* Port Meridian at dusk. One pixel grid for the map, with HTML buttons over each landmark. */
window.HarbourSkyline = function (canvas, districts, festival) {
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
  let last = -1;
  return (dt, time) => {
    const tick = Math.floor(time / 110);
    if (tick === last) return;
    last = tick;
    const sky = festival ? ['#111638', '#292052', '#442961', '#884273', '#cd6881']
      : ['#192854', '#344179', '#69548a', '#ca7183', '#ffa074'];
    sky.forEach((colour, i) => rectangle(0, i * 14, 240, 14, colour));
    for (let i = 0; i < 38; i++) {
      rectangle(i * 67 % 240, i * 29 % 39, 1, 1, (tick + i) % 13 ? '#8fa3d3' : '#fffddd');
    }
    for (let y = -11; y <= 11; y++) {
      const w = Math.round(Math.sqrt(121 - y * y));
      rectangle(181 - w, 30 + y, 2 * w, 1, '#ffeca8');
    }
    rectangle(156, 33, 34, 2, '#a37097');
    rectangle(166, 36, 44, 1, '#e39592');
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
    districts.forEach((district, i) => {
      const x = [37, 115, 190][i], y = [41, 16, 60][i];
      const signal = district.done ? mint : '#ffd166';
      if (district.open) {
        const bob = district.done ? 0 : Math.floor(tick / 4) % 2;
        rectangle(x - 4, y - 5 + bob, 9, 8, ink);
        rectangle(x - 1, y + 3 + bob, 3, 2, ink);
        rectangle(x - 2, y - 3 + bob, 5, 4, signal);
      }
      if (district.lit) rectangle(x - 4, 81, 8, 8, light);
    });
    ferry((tick + 76) % 290 - 32);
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
  };
};
