/* Hexward art: the pixel font, sprites, the network scene, lesson pictures and the office.
   Sprites are lists of rectangles on a 16x16 grid: a colour letter then x,y,width,height. */
(function () {
  'use strict';

  /* 5x7 letters. Each pair of hex digits is one row. tools/make_assets.py reads this table to build the font file. */
  const GLYPHS = {
    'A': '0E11111F111111', 'B': '1E11111E11111E', 'C': '0E11101010110E', 'D': '1E11111111111E', 'E': '1F10101E10101F', 'F': '1F10101E101010',
    'G': '0E11101711110F', 'H': '1111111F111111', 'I': '0E04040404040E', 'J': '0702020202120C', 'K': '11121418141211', 'L': '1010101010101F',
    'M': '111B1515111111', 'N': '11191513111111', 'O': '0E11111111110E', 'P': '1E11111E101010', 'Q': '0E11111115120D', 'R': '1E11111E141211',
    'S': '0F10100E01011E', 'T': '1F040404040404', 'U': '1111111111110E', 'V': '11111111110A04', 'W': '11111115151B11', 'X': '11110A040A1111',
    'Y': '11110A04040404', 'Z': '1F01020408101F', '0': '0E11131519110E', '1': '040C040404040E', '2': '0E11010204081F', '3': '1F02040201110E',
    '4': '02060A121F0202', '5': '1F101E0101110E', '6': '0608101E11110E', '7': '1F010204080808', '8': '0E11110E11110E', '9': '0E11110F01020C',
    ' ': '00000000000000', '!': '04040404040004', '"': '0A0A0A00000000', '#': '0A0A1F0A1F0A0A', '$': '040F140E051E04', '%': '18190204081303',
    '&': '0C12140815120D', '\'': '04040800000000', '(': '02040808080402', ')': '08040202020408', '*': '0004150E150400', '+': '0004041F040400',
    ',': '00000000060408', '-': '0000001F000000', '.': '00000000000C0C', '/': '00010204081000', ':': '000C0C000C0C00', ';': '000C0C000C0408',
    '<': '02040810080402', '=': '00001F001F0000', '>': '08040201020408', '?': '0E110102040004', '@': '0E11010D15150E', '[': '0E08080808080E',
    '\\': '00100804020100', ']': '0E02020202020E', '^': '040A1100000000', '_': '0000000000001F', '`': '08040200000000', '{': '02040408040402',
    '|': '04040404040404', '}': '08040402040408', '~': '0000000D160000', '\u2022': '00000E0E0E0000', '\u2192': '0004021F020400', '\u2190': '0004081F080400',
    '\u2191': '040E1504040404', '\u2193': '04040404150E04', '\u2713': '00010214080000', '\u00D7': '00110A040A1100', '\u2605': '04041F0E0A1100', '\u00B7': '00000004000000'
  };
  /* END GLYPHS */

  const C = {
    K: '#0c1826', W: '#fff3d6', S: '#8fa9b8', L: '#d5e3e6', D: '#4c6577', Y: '#ffd166', O: '#f4924a', R: '#ff6b5e', G: '#78dca0', B: '#6ec3ff',
    N: '#1d4a63', V: '#a99bff', P: '#8a5a44', F: '#f2b98c', M: '#2f7d6b', T: '#5b3a35', U: '#b8433c', E: '#c99a34'
  };
  const NAMED = { cream: C.W, sky: C.B, mint: C.G, coral: C.R, yellow: C.Y, steel: C.S, violet: C.V, orange: C.O };

  const RAW = {
    pc: 'K1,1,14,10 L2,2,12,8 N3,3,10,6 G4,4,5,1 B4,6,7,1 Y4,7,3,1 S6,11,4,2 L4,13,8,1 K4,14,8,1',
    laptop: 'K2,2,12,9 N3,3,10,7 B4,4,6,1 G4,6,4,1 B4,8,7,1 L1,11,14,2 S1,13,14,1 K6,11,4,1',
    server: 'K3,0,10,16 S4,1,8,4 S4,6,8,4 S4,11,8,4 D4,4,8,1 D4,9,8,1 D4,14,8,1 G5,2,1,1 Y7,2,1,1 G5,7,1,1 G7,7,1,1 G5,12,1,1 R7,12,1,1 L9,2,2,1 L9,7,2,1 L9,12,2,1',
    router: 'K1,8,14,7 L2,9,12,4 S2,12,12,2 G4,10,1,1 G6,10,1,1 Y8,10,1,1 K3,2,1,6 K12,2,1,6 R3,1,1,1 R12,1,1,1 B6,4,4,1 B5,5,1,1 B10,5,1,1 B7,6,2,1',
    db: 'K3,1,10,14 S4,2,8,12 L4,2,8,2 D4,5,8,1 D4,9,8,1 G5,7,1,1 G5,11,1,1 L10,7,1,1 L10,11,1,1',
    printer: 'K4,0,8,5 W5,1,6,4 K1,4,14,8 S2,5,12,6 D2,9,12,2 G11,6,1,1 Y9,6,1,1 K4,10,8,6 W5,11,6,4 D6,12,4,1',
    till: 'K2,1,9,6 N3,2,7,4 G4,3,4,1 K1,7,14,8 S2,8,12,6 D3,9,2,1 D6,9,2,1 D9,9,2,1 D3,11,2,1 D6,11,2,1 R9,11,3,1 Y12,3,2,4',
    phone: 'K4,0,8,16 N5,2,6,11 B6,4,4,1 G6,6,3,1 B6,8,4,1 L7,14,2,1',
    camera: 'K1,3,12,8 L2,4,10,6 K9,5,5,4 B10,6,3,2 R3,5,1,1 K5,11,2,3 K3,14,6,1',
    tv: 'K0,2,16,10 N1,3,14,8 R2,4,5,3 Y8,4,5,3 B2,8,11,2 K4,12,1,3 K11,12,1,3',
    mail: 'K1,3,14,10 W2,4,12,8 S2,4,1,1 S3,5,1,1 S4,6,1,1 S5,7,1,1 S6,8,4,1 S10,7,1,1 S11,6,1,1 S12,5,1,1 S13,4,1,1 R11,9,2,2',
    file: 'K2,0,12,16 W3,1,10,14 K10,0,4,4 L10,1,3,3 D5,4,4,1 D5,6,6,1 D5,8,6,1 D5,10,5,1 D5,12,6,1',
    plant: 'M7,4,2,8 G4,2,2,7 G10,3,2,6 M5,6,3,2 M9,5,3,2 G7,1,2,4 O4,11,8,2 K4,13,8,1 O5,13,6,3',
    cat: 'K2,3,2,3 K7,3,2,3 K2,5,7,6 Y3,7,1,1 Y7,7,1,1 K5,9,9,6 K13,5,1,6 K14,4,1,3 K5,15,2,1 K11,15,2,1',
    bucket: 'K1,2,14,3 L2,3,12,1 K2,5,12,10 B3,5,10,8 N3,11,10,3 L4,6,1,5 K5,0,6,1 K4,1,1,1 K11,1,1,1',
    user: 'K4,0,8,8 P5,1,6,2 F5,3,6,4 K6,4,1,1 K9,4,1,1 K2,8,12,8 B3,9,10,7 L7,9,2,3',
    boss: 'K4,0,8,8 E5,1,6,2 F5,3,6,4 K6,4,1,1 K9,4,1,1 K2,8,12,8 V3,9,10,7 W7,9,2,3 R7,10,2,4',
    door: 'K2,0,12,16 P3,1,10,15 T4,2,8,5 T4,9,8,6 Y11,8,1,2',
    opendoor: 'K2,0,12,16 Y3,1,10,15 W5,3,6,13 P3,1,2,15',
    lock: 'K4,0,8,8 S5,1,6,6 K6,3,4,5 K2,6,12,10 Y3,7,10,8 K7,9,2,4',
    vault: 'K0,0,16,16 S1,1,14,14 D2,2,12,12 K5,5,6,6 Y6,6,4,4 K7,7,2,2 L2,4,1,2 L2,10,1,2 Y7,3,2,2 Y7,11,2,2 Y3,7,2,2 Y11,7,2,2',
    wall: 'K0,1,16,14 U1,2,6,3 U8,2,7,3 U1,6,3,3 U5,6,6,3 U12,6,3,3 U1,10,6,3 U8,10,7,3 O1,2,6,1 O8,2,7,1 O1,6,3,1 O5,6,6,1 O12,6,3,1 O1,10,6,1 O8,10,7,1',
    globe: 'K4,0,8,16 K2,2,12,12 K0,4,16,8 B4,1,8,14 B2,3,12,10 B1,5,14,6 M5,2,4,4 M3,5,5,3 M9,7,4,4 M6,10,3,3 L4,3,1,2',
    bug: 'K3,3,10,11 R4,4,8,9 K5,6,2,2 K9,6,2,2 K6,10,4,1 R1,5,2,1 R13,5,2,1 R1,8,2,1 R13,8,2,1 R1,11,2,1 R13,11,2,1 R5,1,1,2 R10,1,1,2',
    chip: 'K3,3,10,10 M4,4,8,8 G6,6,4,4 S1,4,2,1 S1,7,2,1 S1,10,2,1 S13,4,2,1 S13,7,2,1 S13,10,2,1 S5,1,1,2 S8,1,1,2 S10,1,1,2 S5,13,1,2 S8,13,1,2 S10,13,1,2',
    disk: 'K1,2,14,12 S2,3,12,10 K5,4,6,6 L6,5,4,4 K7,6,2,2 G3,11,2,1 D8,11,5,1',
    sign: 'K1,1,14,9 Y2,2,12,7 K4,4,8,1 K4,6,6,1 K7,10,2,6',
    log: 'K1,0,14,16 N2,1,12,14 G3,3,6,1 R3,5,8,1 G3,7,5,1 R3,9,9,1 R3,11,7,1 G3,13,4,1',
    key: 'K1,4,8,8 Y2,5,6,6 K4,7,2,2 Y8,7,7,2 Y11,9,1,2 Y14,9,1,2',
    crypt: 'K2,0,12,16 V3,1,10,14 W4,3,2,1 W7,3,1,1 W9,3,3,1 W4,6,1,1 W6,6,3,1 W10,6,2,1 W4,9,3,1 W8,9,1,1 W10,9,2,1 W4,12,2,1 W7,12,4,1',
    tape: 'K1,3,14,10 D2,4,12,8 L3,5,4,4 L9,5,4,4 K4,6,2,2 K10,6,2,2 W4,10,8,1',
    question: 'D3,1,10,14 K4,2,8,12 S6,4,4,1 S9,5,1,2 S7,7,2,1 S7,8,1,1 S7,10,1,1',
    hexbot: 'K7,0,2,1 R7,0,2,1 K7,1,2,2 K3,3,10,8 Y4,4,8,6 K4,5,8,3 G5,6,2,1 G9,6,2,1 E4,9,8,1 K5,11,2,1 K9,11,2,1 S2,6,1,3 S13,6,1,3',
    cafe: 'K2,5,10,8 W3,6,8,6 K12,6,2,4 T4,7,6,1 L5,1,1,3 L8,0,1,3 K1,13,12,1',
    packet: 'K1,3,14,10 N2,4,12,8 B2,4,12,2 Y4,7,2,1 Y7,7,2,1 Y10,7,2,1 Y4,9,2,1 Y7,9,2,1 Y10,9,2,1 L2,4,1,8',
    switch: 'K1,5,14,7 N2,6,12,4 G3,7,1,2 G5,7,1,2 G7,7,1,2 Y9,7,1,2 G11,7,1,2 B12,7,1,2 L2,10,12,1 K3,12,2,2 K11,12,2,2',
    magpie: 'K5,1,6,4 K4,4,8,5 W6,6,4,3 K4,9,6,3 O2,4,3,2 W6,3,1,1 V10,8,4,2 B11,10,4,2 V12,12,3,3 K6,12,1,3 K9,12,1,3',
    eel: 'M2,4,4,3 M5,6,4,3 G8,7,4,3 G11,8,4,3 B3,4,3,2 B6,6,3,2 B9,7,3,2 L12,8,2,2 K13,8,1,1 M1,5,2,2',
    wasp: 'K6,1,4,3 L1,4,5,4 L10,4,5,4 Y5,5,6,2 K5,7,6,1 Y5,8,6,2 K5,10,6,1 Y6,11,4,2 K7,13,2,2 K6,2,1,1 K9,2,1,1',
    crow: 'K4,2,7,4 K2,5,12,5 S4,6,7,3 K3,10,9,3 O12,4,3,2 Y5,3,1,1 S2,7,2,2 K5,13,2,2 K9,13,2,2',
    moth: 'L2,4,5,8 L9,4,5,8 D3,5,3,6 D10,5,3,6 K7,3,2,10 Y6,6,4,4 O7,8,2,2 T7,2,2,2 K4,2,1,2 K11,2,1,2',
    books: 'T2,1,12,14 K2,1,12,1 K2,7,12,1 K2,14,12,1 R3,2,2,5 Y6,2,2,5 G9,2,2,5 B11,3,2,4 V3,8,2,5 O6,8,2,5 R9,8,2,5',
    rug: 'U1,4,14,8 O2,5,12,6 Y3,6,10,4 U4,7,8,2'
  };
  const SPR = {}; Object.keys(RAW).forEach(k => { SPR[k] = RAW[k].split(' ').map(s => [C[s[0]], ...s.slice(1).split(',').map(Number)]); });

  function sprite(x, name, px, py, o) { (SPR[name] || SPR.question).forEach(r => { x.fillStyle = o && o.dim ? (r[0] === C.K ? C.K : r[0] === C.D ? '#24394a' : '#2f4a5c') : r[0]; x.fillRect(px + r[1], py + r[2], r[3], r[4]); }); }
  function textW(s) { return String(s).length * 6 - 1; }
  function text(x, s, px, py, color, align) {
    s = String(s).toUpperCase(); if (align === 'c') px -= Math.round(textW(s) / 2); if (align === 'r') px -= textW(s); x.fillStyle = color;
    for (const ch of s) { const g = GLYPHS[ch]; if (g) for (let r = 0; r < 7; r++) { const v = parseInt(g.substr(r * 2, 2), 16); for (let c = 0; c < 5; c++) if (v >> (4 - c) & 1) x.fillRect(px + c, py + r, 1, 1); } px += 6; }
  }
  function plate(x, s, px, py, fg, bg) { const w = textW(s); px = Math.max(2, Math.min(Eng.W - w - 3, px - Math.round(w / 2))); x.fillStyle = bg || C.K; x.fillRect(px - 2, py - 1, w + 4, 9); text(x, s, px, py, fg); }

  const BADGE = { ok: [C.G, '\u2713'], bad: [C.R, '!'], no: [C.R, '\u00D7'], warn: [C.Y, '!'], info: [C.B, '?'], lock: [C.Y, '='], off: [C.S, '-'], star: [C.Y, '\u2605'] };
  const LAND = [['#16405a', '#1a4965', '#235a78'], ['#1f3a68', '#244377', '#30558f'], ['#4a2740', '#542d49', '#6b3a5c'], ['#17483f', '#1b5348', '#26685b'],
    ['#123a4a', '#16424f', '#1e5563'], ['#4a1f28', '#54232d', '#6b2f3a'], ['#1e2a52', '#24305e', '#303f7a'], ['#26324a', '#2c3a54', '#3a4c6b'], ['#3a3620', '#443f26', '#5c553a'], ['#2a1a3a', '#311f44', '#412a5c'], ['#3b2f4f', '#44375a', '#564672'], ['#41301f', '#4b3825', '#624a31']];

  /* The top half of a contract: a little town of devices that reacts to your code. */
  class Scene {
    constructor(cv) { this.cv = cv; cv.width = Eng.W; cv.height = Eng.H; this.x = cv.getContext('2d'); this.v = { ents: [], links: [], bot: { x: 22, y: 14 } }; this.floats = []; this.rings = []; this.t = 0; this.shakeT = 0; this.ch = 0; this.sel = null; this.trail = null; }
    set(view, ch) { this.v = view; this.ch = ch || 0; this.floats = []; this.rings = []; this.sel = null; this.v.bot.tx = this.v.bot.x; this.v.bot.ty = this.v.bot.y; }
    get(id) { return this.v.ents.find(e => e.id === id); }
    hit(px, py) { let b = null, d = 15; this.v.ents.forEach(e => { const q = Math.hypot(e.x - px, e.y - py); if (q < d) { d = q; b = e; } }); return b; }
    /* apply one effect now; returns how long to wait in ms */
    play(f) {
      const e = f.id !== undefined ? this.get(f.id) : null;
      switch (f.t) {
        case 'go': if (e) { const b = this.v.bot; b.tx = e.x < 20 ? e.x + 16 : e.x - 15; b.ty = e.y - 5; return 230; } return 0;
        case 'say': if (e) this.floats = this.floats.filter(q => q.x !== e.x || q.y !== e.y - 14); if (e) this.floats.push({ x: e.x, y: e.y - 14, s: f.text, c: NAMED[f.c] || C.W, a: 0 }); return 190;
        case 'badge': if (e) e.badge = f.b; return 60;
        case 'set': if (e) Object.assign(e, f.p); return 40;
        case 'zap': if (e) this.rings.push({ x: e.x, y: e.y, c: NAMED[f.c] || C.B, a: 0 }); return 90;
        case 'cut': { const l = this.v.links.find(q => (q.a === f.a && q.b === f.b) || (q.a === f.b && q.b === f.a)); if (l) l.cut = true; return 250; }
        case 'shake': this.shakeT = 14; return 250;
      } return 0;
    }
    snap(ents) { this.v.ents = ents; }
    draw(dt, still) {
      const x = this.x, W = Eng.W, H = Eng.H, L = LAND[this.ch] || LAND[0]; this.t += dt; const T = still ? 0 : this.t; x.save();
      if (this.shakeT > 0) { this.shakeT--; if (!still) x.translate(this.shakeT % 4 < 2 ? 1 : -1, 0); }
      // Cache the etched board beneath the live contract diagram.
      if(!this.board||this.boardChapter!==this.ch){
        const board=this.board=document.createElement('canvas');
        board.width=W;board.height=H;this.boardChapter=this.ch;
        const g=board.getContext('2d'),tone=g.createLinearGradient(0,0,W,H);
        tone.addColorStop(0,L[2]);tone.addColorStop(.58,L[0]);tone.addColorStop(1,'#101b32');
        g.fillStyle=tone;g.fillRect(0,0,W,H);
        for(let y=4;y<H;y+=12)for(let u=4;u<W;u+=12){
          g.fillStyle='#b1e6ff30';g.fillRect(u,y,1,1);
          if((y*3+u+this.ch)%5===0){
            g.fillStyle='#97c4ee16';g.fillRect(u,y,7,1);g.fillRect(u+6,y,1,6);g.fillRect(u+5,y+5,3,3);
          }
        }
        g.fillStyle='#85d6ed73';
        for(const u of [1,W-9])for(const y of [1,H-2]){
          g.fillRect(u,y,8,1);g.fillRect(u===1?u:u+7,y===1?y:y-6,1,7);
        }
      }
      x.drawImage(this.board,0,0);
      this.v.links.forEach((l, i) => {
        const a = this.get(l.a), b = this.get(l.b); if (!a || !b) return; const my = Math.round((a.y + b.y) / 2), vert = Math.abs(a.y - b.y) > 12;
        x.fillStyle = l.cut ? C.R : '#0f2d40'; const seg = (x0, y0, x1, y1) => { if (l.cut) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k < n; k += 5) x.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), 2, 2); } else x.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + 2, Math.abs(y1 - y0) + 2); };
        const mx = Math.round((a.x + b.x) / 2); const pts = vert && !l.h ? [[a.x, a.y], [a.x, my], [b.x, my], [b.x, b.y]] : [[a.x, a.y], [mx, a.y], [mx, b.y], [b.x, b.y]];
        for (let k = 0; k < 3; k++) seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
        if (!l.cut && !still) { let len = 0; const ls = []; for (let k = 0; k < 3; k++) { const q = Math.abs(pts[k][0] - pts[k + 1][0]) + Math.abs(pts[k][1] - pts[k + 1][1]); ls.push(q); len += q; } let p = (T * 0.03 + i * 37) % (len + 40); for (let k = 0; k < 3 && p >= 0; k++) { if (p < ls[k]) { const u = p / ls[k]; x.fillStyle = C.B; x.fillRect(Math.round(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u), Math.round(pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u), 2, 2); break; } p -= ls[k]; } }
      });
      const lay = spread(this.v.ents); this.v.ents.forEach(e => {
        const px = Math.round(e.x) - 8, py = Math.round(e.y) - 9;
        x.fillStyle = '#09162b9a'; x.fillRect(px, py + 14, 16, 3);
        if(e.badge&&BADGE[e.badge]){x.fillStyle=BADGE[e.badge][0];x.fillRect(px+2,py+16,12,1);}
        sprite(x, e.sprite, px, py, { dim: e.dim });
        if (e.label) { const l = lay.get(e.id) || { dy: 0, s: e.label }; plate(x, l.s, e.x, py + 18 + l.dy, e.dim ? C.S : C.W); }
        if (e.badge && BADGE[e.badge]) { const [bg, ch] = BADGE[e.badge]; x.fillStyle = C.K; x.fillRect(px + 10, py - 3, 9, 9); x.fillStyle = bg; x.fillRect(px + 11, py - 2, 7, 7); x.save(); text(x, ch, px + 12, py - 2, C.K); x.restore(); }
        if (this.sel === e.id) { x.fillStyle = C.Y;[[-2, -2, 4, 1], [-2, -2, 1, 4], [14, -2, 4, 1], [17, -2, 1, 4], [-2, 16, 1, 4], [-2, 19, 4, 1], [17, 16, 1, 4], [14, 19, 4, 1]].forEach(r => x.fillRect(px + r[0], py + r[1] - 1, r[2], r[3])); }
      });
      this.rings = this.rings.filter(r => { r.a += dt / 420; if (r.a > 1) return false; const q = 6 + Math.round(r.a * 12); x.fillStyle = r.c; x.fillRect(r.x - q, r.y - q, q * 2, 1); x.fillRect(r.x - q, r.y + q, q * 2, 1); x.fillRect(r.x - q, r.y - q, 1, q * 2); x.fillRect(r.x + q, r.y - q, 1, q * 2 + 1); return true; });
      const b = this.v.bot; if (b.tx === undefined) { b.tx = b.x; b.ty = b.y; } const k = Math.min(1, dt / 70); b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; const bob = still ? 0 : Math.round(Math.sin(T / 260) * 1.4); x.fillStyle = 'rgba(8,18,30,.4)'; x.fillRect(Math.round(b.x) - 4, Math.round(b.y) + 8, 8, 2); sprite(x, 'hexbot', Math.round(b.x) - 8, Math.round(b.y) - 8 + bob);
      this.floats = this.floats.filter(f => { f.a += dt / 1100; if (f.a > 1) return false; plate(x, f.s.slice(0, 30), f.x, Math.max(1, Math.round(f.y - f.a * 12)), f.c); return true; });
      x.restore();
    }
  }

  /* Long labels in a crowded row drop down a step, or get cut if the next row is too close. */
  function spread(ents) {
    const rows = {}, ys = [...new Set(ents.map(e => e.y))].sort((a, b) => a - b), out = new Map();
    ents.forEach(e => { if (e.label) (rows[e.y] = rows[e.y] || []).push(e); });
    Object.values(rows).forEach(r => {
      r.sort((a, b) => a.x - b.x); const y = r[0].y, below = ys.find(v => v > y + 8), room = (below === undefined ? Eng.H - 28 : below) - y >= (below === undefined ? 0 : 35);
      const left = e => Math.max(2, Math.min(Eng.W - textW(e.label) - 3, e.x - Math.round(textW(e.label) / 2))) - 2, right = e => left(e) + textW(e.label) + 4;
      const tight = r.some((e, i) => i && left(e) < right(r[i - 1]) + 1);
      let edge = -9; r.forEach((e, i) => {
        if (!tight) return; if (room) { const drop = left(e) <= edge; if (!drop) edge = right(e); out.set(e.id, { dy: drop ? 9 : 0, s: e.label }); return; }
        const gap = Math.min(i ? e.x - r[i - 1].x : 99, r[i + 1] ? r[i + 1].x - e.x : 99), n = Math.floor((gap - 4) / 6); out.set(e.id, { dy: 0, s: String(e.label).length > n ? String(e.label).slice(0, n) : e.label });
      });
    }); return out;
  }

  /* One row picture for lessons: [['pc','YOU'],['>','PING'],['server','SHOP']]
     '>' and '<' are arrows, 'x' is a broken link. A third value sets the colour. */
  function strip(cv, items, t) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height; x.fillStyle = '#16405a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a4965'; for (let i = 0; i < W / 8; i++) for (let j = 0; j < H / 8; j++) if ((i + j) % 2) x.fillRect(i * 8, j * 8, 8, 8);
    const isA = i => i[0].length === 1, slot = W / items.length, cy = Math.round(H / 2) - 3, at = i => Math.round(slot * (i + 0.5));
    items.forEach((it, i) => {
      if (!isA(it)) return; const x0 = at(i - 1) + 10, x1 = at(i + 1) - 10, span = x1 - x0; x.fillStyle = it[0] === 'x' ? C.R : '#0c2636'; for (let k = 0; k < span; k += it[0] === 'x' ? 5 : 1) x.fillRect(x0 + k, cy, 2, 2);
      if (it[0] === 'x') { x.fillStyle = C.K; x.fillRect(at(i) - 5, cy - 4, 11, 11); text(x, '\u00D7', at(i) - 2, cy - 2, C.R); }
      else { let p = (t * 0.03 + i * 20) % span; if (it[0] === '<') p = span - p; x.fillStyle = NAMED[it[2]] || C.Y; x.fillRect(Math.round(x0 + p) - 2, cy - 2, 6, 6); }
    });
    items.forEach((it, i) => {
      const cx = at(i); if (isA(it)) { if (it[1]) plate(x, it[1], cx, cy - 22, NAMED[it[2]] || C.Y); return; }
      x.fillStyle = 'rgba(8,18,30,.45)'; x.fillRect(cx - 7, cy + 7, 14, 2); sprite(x, it[0], cx - 8, cy - 8);
      const near = Math.min(...items.map((o, k) => k === i || isA(o) ? 999 : Math.abs(at(k) - cx))), room = near - (i === 0 || i === items.length - 1 ? 14 : 4); let ls = [it[1] || '']; if (textW(ls[0]) > room && ls[0].includes(' ')) { const w = ls[0].split(' '); ls = [w.slice(0, Math.ceil(w.length / 2)).join(' '), w.slice(Math.ceil(w.length / 2)).join(' ')]; }
      ls.forEach((s, k) => { if (s) plate(x, s, cx, cy + 13 + k * 9, NAMED[it[2]] || C.W); });
    });
  }

  /* The office on the HQ screen. It fills up as the company grows. */
  function office(cv, st, t) {
    const x = cv.getContext('2d'), W = 200, H = 124; const R = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
    R('#24506b', 0, 0, W, 84); R('#2b5c7a', 0, 0, W, 3); for (let i = 0; i < W; i += 10) R('#214a63', i, 3, 1, 81);
    R('#3a2b38', 0, 84, W, 40); for (let i = 0; i < 6; i++) R('#463444', 0, 84 + i * 7, W, 1); for (let i = 0; i < 22; i++) R('#463444', (i * 31) % W, 84 + (i % 6) * 7, 1, 7); R('#17303f', 0, 82, W, 2);
    /* window and skyline */
    R(C.K, 54, 20, 92, 42); R('#0f2747', 56, 22, 88, 38); R('#fff3d6', 128, 26, 7, 7); R('#0f2747', 126, 25, 5, 5);
    for (let i = 0; i < 14; i++) if (Math.floor(t / 700 + i * 1.7) % 5) R('#8fb4d8', 58 + (i * 37) % 82, 24 + (i * 13) % 16, 1, 1);
    [[56, 14], [66, 22], [74, 11], [84, 18], [95, 26], [104, 13], [113, 20], [124, 15], [133, 23]].forEach(([bx, h], i) => { R(i % 2 ? '#1b3d63' : '#16335a', bx, 60 - h, 10, h); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 4 - 1; b++) if ((i * 7 + a * 5 + b * 3 + Math.floor(t / 2400 + i)) % 4 === 0) R('#ffd166', bx + 1 + a * 3, 62 - h + b * 4, 1, 2); });
    R(C.K, 99, 20, 2, 42); R('#8a5a44', 52, 62, 96, 3);
    /* A to Z lights */
    R(C.K, 20, 7, 160, 9); for (let i = 0; i < 26; i++) R(st.done[i] ? (i < 5 ? C.B : i < 11 ? C.G : i < 20 ? C.R : C.Y) : '#22384a', 23 + i * 6, 9, 4, 5);
    /* company sign */
    if (st.has.neon) { const on = Math.floor(t / 90) % 37 !== 0; R(C.K, 5, 22, 44, 22); R(on ? C.R : '#7d3a3a', 6, 23, 42, 1); R(on ? C.R : '#7d3a3a', 6, 42, 42, 1); text(x, 'SAFE', 27, 25, on ? C.Y : '#8a7440', 'c'); text(x, 'NETS', 27, 34, on ? C.B : '#3f6b86', 'c'); }
    if (st.has.wall) { R(C.K, 152, 20, 44, 30); R(C.N, 154, 22, 40, 26); for (let i = 0; i < 9; i++) { const h = 3 + Math.round((Math.sin(t / 500 + i) + 1) * 6); R(i % 3 === 2 ? C.R : C.G, 156 + i * 4, 46 - h, 3, h); } R(C.B, 156, 24, 18, 1); R(C.S, 156, 27, 12, 1); }
    if (st.has.rack) { sprite(x, 'server', 4, 68); sprite(x, 'server', 15, 68); }
    if (st.has.coffee) { R('#6d4a3a', 172, 72, 22, 14); sprite(x, 'cafe', 175, 58); }
    if (st.has.plant) { R('#8a5a44', 34, 76, 8, 8); R(C.M, 32, 66, 4, 10); R(C.G, 37, 62, 3, 14); R(C.M, 41, 67, 3, 8); R(C.G, 34, 64, 2, 4); }
    if (st.has.arcade) { R(C.K, 180, 52, 16, 34); R(C.V, 181, 53, 14, 32); R(C.N, 183, 58, 10, 9); R(Math.floor(t / 300) % 2 ? C.Y : C.R, 185 + Math.floor(t / 200) % 6, 61, 2, 2); R(C.Y, 184, 71, 2, 2); R(C.R, 188, 71, 2, 2); }
    if (st.has.rug) { R(C.U, 60, 106, 80, 15); R(C.O, 63, 108, 74, 11); R(C.Y, 67, 110, 66, 7); R(C.U, 71, 112, 58, 3); }
    if (st.has.books) { R('#4a3228', 4, 46, 26, 18); R('#2a1c16', 4, 46, 26, 2); R('#2a1c16', 4, 55, 26, 1); const sp = [C.R, C.Y, C.G, C.B, C.V, C.O, C.M]; for (let i = 0; i < 7; i++) { R(sp[i], 6 + i * 3, 48, 2, 6); R(sp[(i + 3) % 7], 6 + i * 3, 56, 2, 7); } }
    /* desks */
    const seats = [[62, 88], [112, 88], [24, 100], [150, 100]]; const staff = ['hexbot', 'user', 'boss', 'user'];
    seats.slice(0, 1 + st.staff).forEach(([dx, dy], i) => { const bob = Math.round(Math.sin(t / 330 + i * 2)); if (i) sprite(x, staff[i], dx + 14, dy - 14 + (bob > 0 ? 1 : 0)); R(C.P, dx, dy, 34, 4); R('#6d4636', dx, dy + 4, 34, 2); R('#5a392d', dx + 2, dy + 6, 3, 10); R('#5a392d', dx + 29, dy + 6, 3, 10); sprite(x, 'pc', dx + 1, dy - 15); if (!i && st.operator) {
      x.imageSmoothingEnabled = false;
      x.drawImage(st.operator, dx + 8, dy - 22 + bob, 34, 26);
    } else if (!i) sprite(x, 'hexbot', dx + 17, dy - 15 + bob); });
    if (st.has.cat) { const cx = 92, cy = 108, tl = Math.floor(t / 420) % 2; R(C.K, cx, cy, 13, 6); R(C.K, cx + 10, cy - 5, 7, 7); R(C.K, cx + 10, cy - 7, 2, 2); R(C.K, cx + 15, cy - 7, 2, 2); R(C.Y, cx + 12, cy - 3, 1, 1); R(C.Y, cx + 15, cy - 3, 1, 1); R(C.K, cx - 2, cy - (tl ? 5 : 3), 2, 7); }
  }

  window.Px = { C, NAMED, GLYPHS, sprite, text, plate, Scene, strip, office, SPR };
})();
