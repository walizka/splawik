'use strict';
// Rysowanie postaci, ryb i budynków. Każda funkcja dostaje kontekst canvasa.

function owal(c, x, y, a, b, k, o = 0) { c.beginPath(); c.ellipse(x, y, a, b, o, 0, 7); c.fillStyle = k; c.fill(); }
function wielokat(c, p, k) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = k; c.fill(); }
function prost(c, x, y, w, h, r, k) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = k; c.fill(); }
function mieszaj(a, b, t) {
  const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// Ryba patrzy w prawo, ma ok. 100 jednostek długości. o: {cien: kolor sylwetki, mut: mutacja}
function rysujRybe(c, f, x, y, dl, t, o = {}) {
  const m = o.mut && MUTACJE[o.mut], [g, b, w] = m ? m.c : f.c, h = f.h, cien = o.cien;
  const K = k => cien || k, mach = Math.sin(t * 7) * 5, mr = mieszaj(g, '#10131f', .3);
  c.save(); c.translate(x, y); c.scale(dl / 100 * (o.lustro ? -1 : 1), dl / 100); if (o.obrot) c.rotate(o.obrot);
  if (m && m.a) c.globalAlpha *= m.a;
  const oko = (ex, ey, r) => { if (cien) return; owal(c, ex, ey, r, r, '#fff'); owal(c, ex + r * .25, ey, r * .58, r * .58, '#141820'); owal(c, ex + r * .45, ey - r * .3, r * .2, r * .2, '#fff'); };
  const desen = () => {
    if (cien) return;
    c.fillStyle = w; c.strokeStyle = w;
    if (f.p === 'pasy') for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(22 - i * 13, -h * .3, 2.6, h * .85, .15, 0, 7); c.fill(); }
    if (f.p === 'pas1') { c.beginPath(); c.ellipse(16, 0, 5, h * 1.3, 0, 0, 7); c.ellipse(-14, 0, 4, h * 1.3, 0, 0, 7); c.fill(); }
    if (f.p === 'kropki') for (let i = 0; i < 13; i++) { c.beginPath(); c.arc(28 - (i * 17 % 60), -h * .62 + (i * 7 % 11) / 11 * h * .95, 1.6 + i % 3 * .6, 0, 7); c.fill(); }
    if (f.p === 'luski') { c.lineWidth = 1.2; for (let i = 0; i < 6; i++) for (let j = -2; j < 3; j++) { c.beginPath(); c.arc(20 - i * 9 + (j & 1) * 4, j * h * .3, 4.5, 1.7, 4.6); c.stroke(); } }
    if (f.p === 'blizny') { c.lineWidth = 2; c.beginPath(); c.moveTo(8, -h * .6); c.lineTo(-4, -h * .1); c.moveTo(0, -h * .65); c.lineTo(-11, -h * .15); c.stroke(); }
  };
  const wnetrze = (sciezka) => {
    c.fillStyle = K(g); sciezka(); c.fill(); if (cien) return;
    c.save(); sciezka(); c.clip();
    owal(c, 6, h * .95, 60, h * .95, b); desen();
    c.globalAlpha *= .2; owal(c, 0, -h * 1.15, 60, h * .55, '#fff'); c.restore();
  };
  const s = f.s;
  if (s === 'ryba' || s === 'miecz' || s === 'rekin' || s === 'latarnia' || s === 'zolwryba') {
    const rek = s === 'rekin', lat = s === 'latarnia';
    wielokat(c, rek ? [[-32, 0], [-56, -24 + mach], [-45, mach], [-53, 15 + mach]] : [[-31, 0], [-54, -h * .8 + mach], [-46, mach], [-54, h * .8 + mach]], K(mr));
    c.fillStyle = K(mr); c.beginPath();
    if (rek) { c.moveTo(12, -h * .7); c.quadraticCurveTo(-4, -h - 14, -12, -h - 15); c.quadraticCurveTo(-9, -h, -12, -h * .5); }
    else { c.moveTo(20, -h * .7); c.quadraticCurveTo(4, -h - 11, -20, -h * .8 - 5); c.lineTo(-22, -h * .3); }
    c.fill();
    if (f.id === 'koralowy') for (let i = 0; i < 4; i++) wielokat(c, [[24 - i * 9, -h * .6], [20 - i * 9, -h - 15], [14 - i * 9, -h * .7]], K(w));
    if (s === 'miecz') wielokat(c, [[42, -4], [f.id === 'szczupak' ? 60 : 82, 0], [42, 4]], K(f.id === 'szczupak' ? g : b));
    wnetrze(() => { c.beginPath(); c.moveTo(50, 1); c.bezierCurveTo(36, -h * 1.2, -6, -h * 1.2, -36, -3); c.lineTo(-36, 3); c.bezierCurveTo(-6, h * 1.2, 36, h * 1.2, 50, 1); });
    c.save(); c.translate(8, h * .35); c.rotate(.5 + Math.sin(t * 5) * .2); owal(c, -8, 0, 10, 4.5, K(mr)); c.restore();
    if (lat) {
      c.strokeStyle = K(mr); c.lineWidth = 2; c.beginPath(); c.moveTo(18, -h * .85); c.quadraticCurveTo(34, -h - 24, 53, -h * .7); c.stroke();
      if (!cien) { c.globalAlpha *= .3; owal(c, 53, -h * .7, 11, 11, w); c.globalAlpha /= .3; } owal(c, 53, -h * .7, 4.5, 4.5, K(w));
      if (!cien) { c.fillStyle = '#1a1420'; c.beginPath(); c.ellipse(36, 8, 13, 8, -.15, 0, 7); c.fill(); for (let i = 0; i < 5; i++) { wielokat(c, [[26 + i * 5, 2], [30 + i * 5, 2], [28 + i * 5, 8]], '#fff'); } }
    } else if (!cien) {
      c.strokeStyle = mr; c.lineWidth = 1.4; c.beginPath(); c.arc(16, 0, h * .65, -.9, .9); c.stroke();
      c.beginPath(); c.moveTo(48, 3); c.quadraticCurveTo(42, 7, 37, 5); c.stroke();
      if (rek) for (let i = 0; i < 3; i++) wielokat(c, [[45 - i * 4, 4], [42 - i * 4, 5], [43 - i * 4, 8]], '#fff');
    }
    if (s === 'zolwryba') owal(c, 45, 6, 6, 6, K('#fff7fb'));
    oko(33, -h * .28, lat ? 3.6 : rek ? 3.2 : 4.6);
  } else if (s === 'wegorz') {
    const P = []; for (let i = 0; i <= 24; i++) { const u = i / 24; P.push([48 - u * 100, Math.sin(u * 7 - t * 5) * 9 * u, h * Math.sin(Math.min(1, u * 4 + .35) * 1.57) * (1 - u ** 2.2)]); }
    const ksztalt = q => { c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] - p[2] * q)); for (let i = 24; i >= 0; i--) c.lineTo(P[i][0], P[i][1] + P[i][2]); c.closePath(); };
    c.save(); c.translate(-2, -5); ksztalt(1); c.fillStyle = K(mr); c.fill(); c.restore();
    ksztalt(1); c.fillStyle = K(g); c.fill();
    if (!cien) {
      ksztalt(-.25); c.fillStyle = b; c.fill();
      if (f.p === 'pasy') { c.strokeStyle = w; c.lineWidth = 2.5; for (let i = 5; i < 22; i += 3) { c.beginPath(); c.moveTo(P[i][0], P[i][1] - P[i][2]); c.lineTo(P[i][0] - 2, P[i][1] + P[i][2] * .3); c.stroke(); } }
    }
    if (h > 11) { c.strokeStyle = K(mr); c.lineWidth = 1.8; c.beginPath(); c.moveTo(45, 3); c.quadraticCurveTo(58, 2, 62, 12 + mach); c.moveTo(43, 6); c.quadraticCurveTo(52, 10, 52, 19 + mach); c.stroke(); }
    oko(39, -h * .35, 3.4);
  } else if (s === 'plaszczka') {
    c.strokeStyle = K(mr); c.lineWidth = 3; c.beginPath(); c.moveTo(-28, 0); c.quadraticCurveTo(-46, mach, -66, -mach); c.stroke();
    const u = Math.sin(t * 4) * 5;
    wnetrze(() => { c.beginPath(); c.moveTo(42, 0); c.quadraticCurveTo(20, -h * .8, -2, -h - 6 - u); c.quadraticCurveTo(-14, -h * .5, -32, 0); c.quadraticCurveTo(-14, h * .5, -2, h + 6 + u); c.quadraticCurveTo(20, h * .8, 42, 0); });
    oko(28, -5, 3.4); oko(28, 5, 3.4);
  } else if (s === 'kula') {
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; wielokat(c, [[Math.cos(a - .13) * h, Math.sin(a - .13) * h], [Math.cos(a) * (h + 9), Math.sin(a) * (h + 9)], [Math.cos(a + .13) * h, Math.sin(a + .13) * h]], K(mr)); }
    wielokat(c, [[-h + 3, 0], [-h - 18, -11 + mach], [-h - 13, mach], [-h - 18, 11 + mach]], K(mr));
    wnetrze(() => { c.beginPath(); c.arc(0, 0, h, 0, 7); });
    owal(c, -2, 5, 9, 5, K(mr), .4); oko(h * .5, -h * .3, 5.5); if (!cien) owal(c, h * .9, 2, 3, 2.4, '#5a2020');
  } else if (s === 'meduza') {
    c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { c.strokeStyle = K(i % 2 ? w : b); c.beginPath(); const q = -18 + i * 7.2; c.moveTo(q, 0); c.bezierCurveTo(q + Math.sin(t * 3 + i) * 7, 10, q - Math.sin(t * 3 + i) * 7, 20, q + Math.sin(t * 3 + i) * 4, 32); c.stroke(); }
    c.fillStyle = K(g); c.beginPath(); c.moveTo(-26, 2); c.bezierCurveTo(-26, -h * 1.9, 26, -h * 1.9, 26, 2); c.quadraticCurveTo(0, 9, -26, 2); c.fill();
    if (!cien) { owal(c, -7, -h * .75, 9, 5, b, -.4); c.strokeStyle = w; c.beginPath(); c.moveTo(-24, 1); c.quadraticCurveTo(0, 8, 24, 1); c.stroke(); }
    oko(-6, -5, 3.4); oko(8, -5, 3.4);
  } else if (s === 'kalmar') {
    c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { c.strokeStyle = K(i % 2 ? g : mr); const q = -9 + i * 3.6; c.beginPath(); c.moveTo(14, q); c.bezierCurveTo(28, q * 1.4, 36, q * 2 + Math.sin(t * 4 + i) * 6, 50, q * 1.8 + Math.sin(t * 4 + i) * 5); c.stroke(); }
    wielokat(c, [[-50, 0], [-28, -h - 8 + mach * .5], [-20, 0], [-28, h + 8 - mach * .5]], K(mr));
    wnetrze(() => { c.beginPath(); c.moveTo(-50, 0); c.bezierCurveTo(-24, -h * 1.2, 4, -h * 1.1, 18, -h * .7); c.quadraticCurveTo(24, 0, 18, h * .7); c.bezierCurveTo(4, h * 1.1, -24, h * 1.2, -50, 0); });
    oko(12, -3, 5);
  } else if (s === 'krab') {
    c.strokeStyle = K(mr); c.lineWidth = 4; c.lineCap = 'round';
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(d * 18, 4); c.lineTo(d * (30 + i * 4), 2 + i * 6); c.lineTo(d * (33 + i * 4), 14 + i * 5 + Math.sin(t * 6 + i) * 2); c.stroke(); }
      c.beginPath(); c.moveTo(d * 20, -4); c.lineTo(d * 34, -14); c.stroke();
      c.fillStyle = K(g); c.beginPath(); c.moveTo(d * 34, -14); c.arc(d * 38, -22, 11, -1.15, 4.3); c.fill();
      c.beginPath(); c.moveTo(d * 8, -12); c.lineTo(d * 9, -22); c.stroke();
    }
    wnetrze(() => { c.beginPath(); c.ellipse(0, 0, 27, h * .95, 0, 0, 7); }); oko(-9, -24, 4.4); oko(9, -24, 4.4);
    if (!cien) { c.strokeStyle = mr; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 7, .5, 2.6); c.stroke(); }
  }
  c.restore();
}

// Bohater: wydra w koralowej czapce. (0,0) to łapy.
// Gesty wydry: WYGLAD.gest ustawia ten, kto rysuje. ruch() przesuwa całe ciało, a łapy i dodatki rysuje dodatki().
const GESTY = {
  macha: { n: 'Machanie', T: 3 }, taniec: { n: 'Taniec', T: 8 }, radosc: { n: 'Radość', T: 2.6 }, siad: { n: 'Siad', T: 600 }, ziewa: { n: '', T: 3 }, spi: { n: '', T: 1e9 }, pianka: { n: '', T: 600 },
  salto: { n: 'Salto', T: 4.2 }, banki: { n: 'Bańki', T: 30 }, lezak: { n: 'Leżak', T: 600 }, lampion: { n: 'Lampion', T: 24 }, zimne: { n: 'Zimne ognie', T: 24 },
};
function ruchGestu(c, g, t) {
  if (g === 'taniec') { const b = Math.sin(t * 6.3); c.translate(b * 6, -Math.abs(Math.cos(t * 6.3)) * 8); c.rotate(b * .16); if (Math.floor(t * 1.003) % 4 === 3) c.scale(-1, 1); }
  else if (g === 'radosc') { const h = Math.abs(Math.sin(t * 7)); c.translate(0, -h * 20); c.scale(1 - h * .05, 1 + h * .08); }
  else if (g === 'siad' || g === 'pianka') { c.translate(0, 5); c.scale(1.08, .86); }
  else if (g === 'salto') { const u = t % 1.4 / 1.4, l = Math.max(0, Math.min(1, (u - .15) / .6)), h = Math.sin(l * 3.14); if (u < .15 || u > .75) c.scale(1.08, .88); c.translate(0, -h * 62 - 25); c.rotate(-l * 6.283); c.translate(0, 25); }
  else if (g === 'lezak') { c.translate(-4, -7); c.rotate(-.62); c.scale(1, .97 + Math.sin(t * 1.4) * .015); }
  else if (g === 'spi') { c.translate(0, 6); c.scale(1.1, .8 + Math.sin(t * 1.5) * .02); c.rotate(.07); }
  else if (g === 'ziewa') { const u = Math.sin(Math.min(1, t % 3 / 2.6) * 3.14); c.scale(1 - u * .06, 1 + u * .13); }
}
function dodatkiGestu(c, g, t) {
  const lapa = (x, y) => { c.strokeStyle = '#7b5033'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -28); c.quadraticCurveTo(-17, -36, x, y); c.stroke(); owal(c, x, y, 4.4, 4.4, '#5b3a26'); };
  if (g === 'macha') lapa(-20 + Math.sin(t * 13) * 7, -58); else if (g === 'radosc') lapa(-19 + Math.sin(t * 20) * 3, -60); else if (g === 'taniec') lapa(-22, -44 + Math.sin(t * 12.6) * 12); else if (g === 'ziewa') { lapa(-20, -54); owal(c, 14, -38, 3.2, 3 + Math.sin(t * 2), '#4a1f1a'); }
  if (g === 'pianka') { // patyk z pianką: biała, złota, a na końcu trochę przypalona
    const u = t % 14 / 14, k = u < .35 ? '#fff8f0' : u < .75 ? '#f0c07a' : '#a8683a', y = -27 + Math.sin(t * 1.8) * 2; c.strokeStyle = '#6a4630'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, -22); c.lineTo(48, y); c.stroke(); owal(c, 11, -22, 4.4, 4.4, '#5b3a26'); prost(c, 44, y - 5, 12, 10, 4, k); prost(c, 46, y - 4, 7, 2.5, 1, '#ffffff');
    for (let i = 0; i < 2; i++) { const v = (t * .5 + i / 2) % 1; c.globalAlpha = Math.sin(v * 3.14) * .5; owal(c, 50 + Math.sin(v * 6 + i) * 3, y - 9 - v * 20, 2.5 + v * 3, 2.5 + v * 3, '#ffffff'); } c.globalAlpha = 1;
  }
  if (g === 'salto') lapa(-20, -52);
  if (g === 'banki') { // słomka z kółkiem i bańki, które rosną, lecą i pękają
    c.strokeStyle = '#ff8fb0'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(13, -26); c.lineTo(25, -38); c.stroke(); c.beginPath(); c.arc(28, -41, 4.4, 0, 7); c.stroke(); owal(c, 13, -26, 4.4, 4.4, '#5b3a26');
    for (let i = 0; i < 7; i++) { const u = (t * .22 + i / 7) % 1, r = (4 + i * 37 % 6) * Math.min(1, u * 5), x = 30 + u * 74 + Math.sin(u * 9 + i) * 8, y = -42 - u * 78 + Math.sin(t * 2 + i) * 3, p = u > .94 ? (u - .94) / .06 : 0; c.globalAlpha = 1 - p; owal(c, x, y, r * (1 + p * .5), r * (1 + p * .5), ['#8fe8ff55', '#ffb0e055', '#c8ffb055'][i % 3]); c.strokeStyle = ['#c8f6ff', '#ffd8f0', '#e8ffd8'][i % 3]; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r * (1 + p * .5), 0, 7); c.stroke(); owal(c, x - r * .35, y - r * .38, r * .22, r * .16, '#ffffff'); } c.globalAlpha = 1;
  }
  if (g === 'lampion') { // co 8 s nowy lampion: rośnie w łapach, odrywa się i odpływa w górę
    lapa(-18, -56); for (let i = 0; i < 3; i++) { const w = t - i * 8 / 3, nr = Math.floor(w / 8), u = (w / 8) - nr, s = Math.min(1, u * 6), l = Math.max(0, u - .16) / .84, x = -14 + Math.sin(l * 5 + nr * 2) * 26 * l + l * 34, y = -78 - l * l * 90 - l * 250, k = ['#ff9f4f', '#ff7fa0', '#ffd24f', '#8fd8ff'][((nr + i) % 4 + 4) % 4], m = Math.min(1, (1 - u) * 4) * s;
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.6 + i) * .09); c.scale(s, s); c.globalAlpha = m * .16; owal(c, 0, 0, 44, 44, k); c.globalAlpha = m * .22; owal(c, 0, 0, 28, 28, '#ffe9a0'); c.globalAlpha = m; wielokat(c, [[-11, -16], [11, -16], [15, 4], [9, 15], [-9, 15], [-15, 4]], k); wielokat(c, [[-5, -16], [5, -16], [6, 4], [4, 15], [-4, 15], [-6, 4]], '#fff0b8'); prost(c, -10, 14, 20, 3, 1, '#7f4a28'); owal(c, 0, 10 + Math.sin(t * 9 + i), 3, 5, '#ffffff'); c.restore(); } c.globalAlpha = 1;
  }
  if (g === 'zimne') { // dwa patyki z iskrami; prawy kreśli w powietrzu świetlne kółka
    const A = t * 4.2, kol = ['#fff6c8', '#ffd24f', '#ff9fd0', '#8fe8ff'], P = [[-24 + Math.sin(t * 5) * 4, -76 + Math.cos(t * 5) * 3], [34 + Math.cos(A) * 13, -62 + Math.sin(A) * 13]];
    lapa(-18, -52); c.strokeStyle = '#7b5033'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, -26); c.lineTo(18, -38); c.stroke(); owal(c, 18, -38, 4.4, 4.4, '#5b3a26');
    for (let i = 1; i < 16; i++) { const B = A - i * .3; c.globalAlpha = .7 * (1 - i / 16); owal(c, 34 + Math.cos(B) * 13, -62 + Math.sin(B) * 13, 3.2 - i * .15, 3.2 - i * .15, '#ffe08f'); } c.globalAlpha = 1;
    c.strokeStyle = '#9aa0a8'; c.lineWidth = 1.8; for (const [X, Y, i] of [[-18, -52, 0], [18, -38, 1]]) { c.beginPath(); c.moveTo(X, Y); c.lineTo(...P[i]); c.stroke(); }
    P.forEach(([X, Y], j) => { c.globalAlpha = .2; owal(c, X, Y, 21, 21, '#ffd97a'); c.globalAlpha = .35; owal(c, X, Y, 11, 11, '#fff0b8'); for (let i = 0; i < 14; i++) { const u = (t * 2.6 + i * .37 + j * .2) % 1, B = i * 2.4 + Math.floor(t * 2.6 + i * .37 + j * .2) * 1.7, r0 = 3 + u * 15, r1 = r0 + 5 * (1 - u); c.globalAlpha = 1 - u; c.strokeStyle = kol[i % 4]; c.lineWidth = 1.7; c.beginPath(); c.moveTo(X + Math.cos(B) * r0, Y + Math.sin(B) * r0 + u * u * 7); c.lineTo(X + Math.cos(B) * r1, Y + Math.sin(B) * r1 + u * u * 7); c.stroke(); } c.globalAlpha = 1; owal(c, X, Y, 3.4, 3.4, '#ffffff'); });
  }
  if (g === 'lezak') { prost(c, 1, -51, 13, 7, 3, '#1b1a2c'); prost(c, 13, -50, 6, 3, 1, '#1b1a2c'); prost(c, 3, -50, 4, 2, 1, '#8fb8e8'); }
  if (g === 'spi') for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1, r = 5 + u * 7, x = 16 + u * 20 + Math.sin(u * 7) * 4, y = -62 - u * 34; c.globalAlpha = Math.sin(u * 3.14); c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x + r, y + r); c.stroke(); c.globalAlpha = 1; }
  if (g === 'taniec' || g === 'radosc') for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4) % 1, x = Math.sin(i * 2.4) * 34, y = -48 - u * 34, k = ['#ffd24f', '#ff8fb0', '#8fe8ff', '#b8f08f'][i]; c.globalAlpha = Math.sin(u * 3.14); owal(c, x, y, 3.4, 2.7, k, -.3); prost(c, x + 2, y - 11, 1.7, 11, 1, k); c.globalAlpha = 1; }
}
function rysujWydre(c, x, y, kier, t, idzie, wedka) {
  const gest = idzie ? '' : WYGLAD.gest || '';
  const k = idzie ? Math.sin(t * 12) : 0, odd = Math.sin(t * 2) * .7;
  c.save(); c.translate(x, y); c.scale(kier, 1);
  if (gest === 'lezak') { lamana(c, [[-34, 0], [-6, -13]], '#a8703c', 4); lamana(c, [[-22, -22], [10, 0]], '#8a5a30', 4); lamana(c, [[-46, -42], [-10, -7], [24, -9]], '#fff4d8', 9); lamana(c, [[-46, -42], [-10, -7], [24, -9]], '#ff7f6f', 4); }
  if (gest) ruchGestu(c, gest, t);
  c.fillStyle = '#5b3a26'; c.beginPath(); c.moveTo(-8, -10); c.quadraticCurveTo(-24, -4, -35, -12 + k * 3); c.quadraticCurveTo(-25, 4, -6, -1); c.fill();
  owal(c, -6 + k * 5, -2, 7, 4, '#4a2e1e'); owal(c, 6 - k * 5, -2, 7, 4, '#5b3a26');
  c.save(); c.translate(0, -Math.abs(k) * 2);
  owal(c, 0, -19, 14, 18, '#7b5033'); c.save(); c.beginPath(); c.ellipse(0, -19, 14, 18, 0, 0, 7); c.clip(); owal(c, 5, -15, 9, 15, '#d9b48a'); owal(c, -13, -17, 8, 22, '#5b3a26'); c.restore();
  // szalik
  const sz = STROJE[WYGLAD.id].sz; prost(c, -11, -35, 23, 6, 3, sz[0]); wielokat(c, [[-10, -33], [-24 - k * 3, -28 + odd], [-22 - k * 3, -22 + odd], [-7, -29]], sz[1]);
  // głowa
  c.translate(0, odd * .5);
  owal(c, -9, -50, 4, 4, '#5b3a26'); owal(c, 3, -45, 14, 12, '#7b5033'); owal(c, 11, -41, 8.5, 6.5, '#e6c59c');
  owal(c, 17, -44, 3.2, 2.5, '#231612'); owal(c, 7, -47, 2.2, (t % 4 < .13 || gest === 'spi' || gest === 'ziewa') ? .4 : 2.6, '#1b1210'); owal(c, 7.7, -48, .7, .7, '#fff');
  c.strokeStyle = '#fff3df'; c.lineWidth = .8; c.beginPath(); c.moveTo(12, -40); c.lineTo(23, -38); c.moveTo(12, -39); c.lineTo(21, -34); c.stroke();
  // czapka
  rysujCzapke(c, t);
  c.restore();
  // wędka i łapa
  c.save(); c.translate(9, -24); c.rotate(wedka.kat);
  rysujWedke(c, wedka.i || 0, wedka.ugiecie, t); c.restore();
  c.strokeStyle = '#7b5033'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1, -27); c.lineTo(9, -24); c.stroke(); if (gest) dodatkiGestu(c, gest, t);
  c.restore();
}

function rysujSprzedawce(c, kto, x, y, t) {
  const o = Math.sin(t * 2 + x) * 1; c.save(); c.translate(x, y);
  if (kto === 'czapla') {
    c.strokeStyle = '#d98b3a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-3, -18); c.moveTo(5, 0); c.lineTo(5, -18); c.stroke();
    owal(c, 0, -26, 16, 11, '#7f97a8', -.2); owal(c, 5, -25, 10, 7, '#5f7788', -.3);
    c.strokeStyle = '#e7edf0'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11, -30); c.bezierCurveTo(-24, -44, -4, -50, -12, -62 + o); c.stroke();
    owal(c, -13, -64 + o, 7, 6, '#eef3f5'); wielokat(c, [[-18, -67 + o], [-40, -61 + o], [-18, -61 + o]], '#f0a63c'); owal(c, -15, -65 + o, 1.6, 1.8, '#15202a');
    wielokat(c, [[-10, -68 + o], [6, -66 + o], [-7, -64 + o]], '#2f4250'); prost(c, -21, -72 + o, 17, 4, 2, '#214c55'); prost(c, -17, -78 + o, 10, 8, 2, '#214c55');
  } else if (kto === 'bobr') {
    owal(c, 18, -7, 14, 6, '#4b372c', -.3); owal(c, 0, -19, 16, 19, '#8a5a35'); prost(c, -13, -26, 24, 24, 5, '#2f7d78'); prost(c, -7, -17, 12, 9, 2, '#256662');
    owal(c, -2, -45 + o, 14, 12, '#9a683f'); owal(c, -11, -54 + o, 4, 4, '#6d4527'); owal(c, 8, -54 + o, 4, 4, '#6d4527'); owal(c, -7, -40 + o, 8, 6, '#c99a69');
    prost(c, -10, -37 + o, 3.6, 7, 1, '#fffbe9'); prost(c, -6, -37 + o, 3.6, 7, 1, '#fffbe9'); owal(c, -8, -44 + o, 3, 2.2, '#20140f'); owal(c, -8, -50 + o, 1.7, 2.1, '#20140f'); owal(c, 2, -50 + o, 1.7, 2.1, '#20140f');
  } else if (kto === 'zolw') {
    owal(c, -9, -3, 6, 5, '#5e8f53'); owal(c, 10, -3, 6, 5, '#5e8f53'); owal(c, 2, -20, 20, 18, '#7a5a35'); owal(c, 1, -23, 15, 12, '#a07b46'); owal(c, -3, -25, 5, 5, '#7a5a35'); owal(c, 8, -22, 4, 5, '#7a5a35');
    owal(c, -18, -34 + o, 10, 9, '#7db06b'); owal(c, -22, -36 + o, 1.7, 2.1, '#17210f'); prost(c, -30, -44 + o, 21, 4, 2, '#fff1d2'); prost(c, -25, -51 + o, 13, 9, 3, '#fff1d2'); prost(c, -25, -45 + o, 13, 2, 0, '#d9452b');
  } else {
    owal(c, 0, -22, 16, 22, '#76677f'); owal(c, 0, -17, 10, 15, '#cdbfd0'); wielokat(c, [[-14, -40], [-15, -56 + o], [-4, -46]], '#5d4f66'); wielokat(c, [[14, -40], [15, -56 + o], [4, -46]], '#5d4f66');
    owal(c, -6, -37, 6.5, 6.5, '#fff4cf'); owal(c, 6, -37, 6.5, 6.5, '#fff4cf'); owal(c, -6, -37, 3, 3, '#241b2b'); owal(c, 6, -37, 3, 3, '#241b2b'); wielokat(c, [[-2, -34], [2, -34], [0, -28]], '#eda33b');
  }
  c.restore();
}

function rysujBudynek(c, typ, x, y, t, noc) {
  c.save(); c.translate(x, y); const okno = noc > .4 ? '#ffd977' : '#8fc4c6';
  if (typ === 'oltarz') {
    owal(c, 0, 0, 52, 8, '#0003'); c.fillStyle = '#6a7480'; c.beginPath(); c.moveTo(-32, 0); c.lineTo(-26, -86); c.quadraticCurveTo(0, -112, 24, -90); c.lineTo(32, 0); c.fill();
    c.fillStyle = '#525b67'; c.beginPath(); c.moveTo(8, 0); c.lineTo(10, -100); c.quadraticCurveTo(20, -96, 24, -90); c.lineTo(32, 0); c.fill();
    c.strokeStyle = '#8dfff0'; c.globalAlpha = .65 + Math.sin(t * 2) * .3; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -80); c.lineTo(-10, -52); c.moveTo(-10, -72); c.lineTo(3, -62); c.moveTo(-12, -38); c.lineTo(2, -24); c.lineTo(-12, -14); c.stroke();
  } else {
    const [sc, sc2, da] = { skup: ['#f3dfb2', '#d6ba83', '#e0563c'], sklep: ['#c98951', '#a4683a', '#1f6a70'], lodzie: ['#dfe9e4', '#b4cac3', '#d79a22'] }[typ];
    prost(c, -62, -84, 124, 84, 3, sc); c.fillStyle = sc2; c.fillRect(24, -84, 38, 84); c.strokeStyle = sc2; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-62, -i * 14); c.lineTo(24, -i * 14); c.stroke(); }
    wielokat(c, [[-76, -80], [-52, -128], [46, -128], [76, -80]], da); wielokat(c, [[24, -80], [22, -128], [46, -128], [76, -80]], mieszaj(da, '#10131f', .25)); c.fillStyle = '#fff3'; c.fillRect(-73, -84, 146, 4);
    prost(c, -46, -62, 34, 28, 3, '#5a3b25'); prost(c, -43, -59, 28, 22, 2, okno); c.fillStyle = '#5a3b25'; c.fillRect(-30.5, -59, 3, 22); prost(c, 0, -56, 26, 56, [10, 10, 0, 0], '#4b3222'); owal(c, 20, -27, 2, 2, '#ffc83d');
    if (typ === 'skup') { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff1d2' : '#e0563c'; c.fillRect(-52 + i * 8, -70, 8, 11); } }
    if (typ === 'sklep') { c.strokeStyle = '#ffe2ae'; c.lineWidth = 3; c.beginPath(); c.moveTo(48, -4); c.lineTo(60, -92); c.moveTo(56, -4); c.lineTo(74, -88); c.stroke(); }
    if (typ === 'lodzie') { c.strokeStyle = '#d9452b'; c.lineWidth = 6; c.beginPath(); c.arc(43, -44, 11, 0, 7); c.stroke(); }
    prost(c, -58, -110, 104, 19, 5, '#fff1d2'); c.fillStyle = '#10333a'; c.font = '800 13px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText({ skup: 'Skup ryb', sklep: 'Wędki', lodzie: 'Szkutnia' }[typ], -6, -96);
  }
  c.restore();
}

function rysujLodz(c, nr, x, y, kier, t, przod) {
  const l = LODZIE[nr]; c.save(); c.translate(x, y); c.scale(kier, 1);
  if (!przod) {
    if (l.typ === 1) { c.fillStyle = '#6e4122'; c.fillRect(-32, -106, 4, 100); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-34, -104); c.quadraticCurveTo(-82, -58, -68, -24); c.lineTo(-34, -24); c.fill(); wielokat(c, [[-28, -106], [-10, -100], [-28, -94]], l.k2); }
    if (l.typ === 2) { prost(c, -58, -46, 36, 36, 4, '#fff1d2'); prost(c, -50, -39, 14, 13, 3, '#8fc4c6'); prost(c, -46, -78, 13, 34, 2, '#26383b'); prost(c, -46, -72, 13, 6, 0, l.k2); for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; c.globalAlpha = (1 - u) * .5; owal(c, -42 - u * 34, -82 - u * 38, 5 + u * 11, 5 + u * 11, '#fff'); } c.globalAlpha = 1; }
    if (l.typ === 3) { wielokat(c, [[18, -14], [30, -36], [36, -36], [32, -14]], '#bfeaf2'); prost(c, -82, -32, 17, 28, 4, '#26383b'); prost(c, -84, -37, 21, 9, 4, l.k2); }
    c.fillStyle = l.k2; c.fillRect(-52, -12, 100, 6); c.restore(); return;
  }
  const w = l.typ > 1 ? 80 : 64, p = () => { c.beginPath(); c.moveTo(-w, -14); c.quadraticCurveTo(0, -5, w + 12, -20); c.quadraticCurveTo(w - 6, 16, w - 26, 16); c.lineTo(-w + 14, 16); c.quadraticCurveTo(-w, 10, -w, -14); };
  p(); c.fillStyle = l.k; c.fill(); c.save(); p(); c.clip(); c.fillStyle = mieszaj(l.k, '#10131f', .28); c.fillRect(-120, 5, 260, 20); c.strokeStyle = l.k2; c.lineWidth = 5; c.beginPath(); c.moveTo(-w, -11); c.quadraticCurveTo(0, -2, w + 12, -17); c.stroke(); c.restore();
  if (l.glowa) { const x = w + 8, kac = l.glowa === 'kaczka'; c.strokeStyle = l.k; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 10, -14); c.quadraticCurveTo(x + 8, -26, x, -42); c.stroke(); owal(c, x + 2, -48, 13, 11, l.k);
    if (kac) { c.fillStyle = '#ff8a2f'; c.beginPath(); c.ellipse(x + 17, -45, 9, 4.5, .1, 0, 7); c.fill(); } else { prost(c, x + 4, -52, 20, 11, 5, l.k); wielokat(c, [[x - 6, -56], [x - 14, -70], [x + 2, -58]], l.k2); wielokat(c, [[x - 10, -44], [x - 20, -48], [x - 9, -36]], l.k2); owal(c, x + 21, -49, 1.6, 1.6, '#14100a'); }
    owal(c, x + 4, -51, 2.6, 2.8, '#fff'); owal(c, x + 5, -51, 1.5, 1.7, '#14100a'); }
  c.restore();
}
