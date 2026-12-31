'use strict';
// Światło i klimat: gwiazdy, chmury, krajobrazy w oddali, odbicia w wodzie, blask, drobinki każdej mapy i pokaz przy złowieniu.
// Rysuje tylko obraz: nie zmienia zapisu ani łowienia. Poziom 2: pełne efekty, 1: lżejsze, 0: bez efektów.
const BLASK = (() => {
  const spok = matchMedia('(prefers-reduced-motion:reduce)').matches, TRYBY = { auto: 'automatyczne', pelne: 'pełne', lekkie: 'lekkie', brak: 'wyłączone' };
  let tryb = 'auto', auto = 2; try { const q = localStorage.getItem('splawik-efekty'); if (Object.hasOwn(TRYBY, q)) tryb = q; } catch { /* bez pamięci przeglądarki */ }
  // Suwak „Ziemniak” (0-100) ścina efekty niezależnie od trybu
  let ziemniak = 0, nrKl = 0;
  const poziom = () => Math.min(ziemniak >= 45 ? 0 : ziemniak >= 15 ? 1 : 2, tryb === 'auto' ? auto : { pelne: 2, lekkie: 1, brak: 0 }[tryb]);
  // Kopia ekranu (odbicie nieba, poświata) potrafi zatrzymać grę na 0,2 s, więc robią ją tylko „pełne” efekty
  const kopie = () => tryb === 'pelne' && poziom() > 1;
  const L1 = (a, b, u) => a + (b - a) * u, los = (a, b = 0) => losZ(a, b), mod = (a, b) => ((a % b) + b) % b;
  const plotno = (w, h) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q; };
  const pam = new Map(), raz = (k, f) => { if (!pam.has(k)) { if (pam.size > 60) pam.delete(pam.keys().next().value); pam.set(k, f()); } return pam.get(k); };
  // Miękka plama światła, raz narysowana i potem tylko powiększana
  const plama = k => raz('p' + k, () => { const q = plotno(128, 128), g = q.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, k + 'ff'); r.addColorStop(.25, k + '88'); r.addColorStop(.6, k + '22'); r.addColorStop(1, k + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return q; });
  const swiec = (c, x, y, r, k, a = 1, r2 = r) => { const m = c.globalAlpha; c.globalAlpha = Math.max(0, Math.min(1, m * a)); c.drawImage(plama(k), x - r, y - r2, r * 2, r2 * 2); c.globalAlpha = m; };
  const dodaj = (c, f) => { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); };
  // Promień, który gaśnie na końcu i na brzegach
  const smuga = (c, a, b, w0, w1, k) => { const q = raz('s' + k, () => { const q = plotno(128, 64), g = q.getContext('2d'); for (let x = 0; x < 128; x++) { const u = x / 127, h = (.12 + u * .88) * 32, r = g.createLinearGradient(0, 32 - h, 0, 32 + h), m = Math.round((1 - u) ** 1.4 * 255).toString(16).padStart(2, '0'); r.addColorStop(0, k + '00'); r.addColorStop(.5, k + m); r.addColorStop(1, k + '00'); g.fillStyle = r; g.fillRect(x, 32 - h, 1.2, h * 2); } return q; }); c.drawImage(q, a, -w1 / 2, b - a, w1); };
  const gruby = k => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(k.slice(i, i + 2), 16) / 12) * 12).toString(16).padStart(2, '0')).join('');

  // ---------- niebo ----------
  const niebo = () => raz('gwiazdy', () => {
    const w = 1400, h = 420, q = plotno(w, h), g = q.getContext('2d');
    for (let i = 0; i < 150; i++) { const x = los(i, 1) * w, y = h * .62 - x * .27 + (los(i, 2) + los(i, 3) - 1) * 120, r = 26 + los(i, 4) * 60; g.globalAlpha = .035 + los(i, 5) * .045; g.drawImage(plama(['#8f9fff', '#c8a0ff', '#6fd0ff', '#ffb8d8'][i % 4]), x - r, y - r * .6, r * 2, r * 1.2); }
    for (let i = 0; i < 620; i++) { const pas = i < 330, x = los(i, 6) * w, y = pas ? h * .62 - x * .27 + (los(i, 7) + los(i, 8) - 1) * 95 : los(i, 9) * h, r = .4 + los(i, 10) ** 5 * 1.7; g.globalAlpha = .25 + los(i, 11) * .75; owal(g, x, y, r, r, ['#ffffff', '#ffffff', '#cfe0ff', '#ffe6c8'][i % 4]); }
    return q;
  });
  function gwiazdy(e) {
    const { c, szer, sy, t, n, ciemno } = e, a = n * Math.max(0, 1 - ciemno * 2); if (a < .03) return; const q = niebo(), w = Math.max(szer, 1400), h = Math.max(sy, 360);
    c.globalAlpha = a; c.drawImage(q, 0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = los(i, 21) * szer, y = los(i, 22) * sy * .7, b = Math.max(0, Math.sin(t * (.6 + los(i, 23)) + i * 2)) ** 3; if (b < .05) continue; c.globalAlpha = a * b; const r = 3 + los(i, 24) * 5; wielokat(c, [[x, y - r], [x + r * .14, y - r * .14], [x + r, y], [x + r * .14, y + r * .14], [x, y + r], [x - r * .14, y + r * .14], [x - r, y], [x - r * .14, y - r * .14]], '#ffffff'); }
    // spadająca gwiazda co kilkanaście sekund
    const nr = Math.floor(t / 11), u = (t / 11 - nr) * 11; if (u < 1.1 && !spok) { const x = L1(.15, .85, los(nr, 31)) * szer + u * 330, y = L1(.05, .35, los(nr, 32)) * sy + u * 120, g = c.createLinearGradient(x - 130, y - 47, x, y); g.addColorStop(0, '#ffffff00'); g.addColorStop(1, '#ffffff'); c.globalAlpha = a * Math.sin(u / 1.1 * 3.14); c.strokeStyle = g; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 130, y - 47); c.lineTo(x, y); c.stroke(); swiec(c, x, y, 13, '#ffffff'); }
    c.globalAlpha = 1;
  }
  // Zorza z pionowych zasłon światła
  function zorza(e, K, sila = 1) {
    const { c, szer, sy, t } = e; if (poziom() > 1) { const q = SHADERY.zorza(szer / 2.5, sy / 2.5, t, 0, Math.min(1.5, sila * .95), [K[0], K[1 % K.length], K.at(-1)]); if (q) { dodaj(c, () => c.drawImage(q, -szer * .16, 0, szer * 1.32, sy + 4)); return; } } dodaj(c, () => { for (let k = 0; k < K.length; k++) { const g = raz('z' + K[k], () => { const q = plotno(4, 128), h = q.getContext('2d'), r = h.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, K[k] + '00'); r.addColorStop(.72, K[k] + 'aa'); r.addColorStop(.9, K[k] + 'ff'); r.addColorStop(1, K[k] + '00'); h.fillStyle = r; h.fillRect(0, 0, 4, 128); return q; });
      for (let x = -12; x < szer + 12; x += 12) { const y = sy * (.38 + k * .1) + Math.sin(x * .006 + t * .22 + k * 2) * 34 + Math.sin(x * .017 - t * .31 + k) * 13, h = sy * (.34 + .12 * Math.sin(x * .011 + t * .4 + k)); c.globalAlpha = sila * (.14 + .12 * Math.sin(x * .023 + t * .9 + k * 3) + .05 * Math.sin(x * .09 - t * 2)); if (c.globalAlpha > 0) c.drawImage(g, x, y - h, 12.5, h); } } });
  }
  // Ile słońca przebija się przez chmury: deszcz zostawia piątą część, burza nic
  const slonca = ciemno => 1 - Math.min(1, ciemno * 3.6);
  function slonce(e, x, y, noc) {
    const { c, t, ciemno, szer, sy } = e, a = slonca(ciemno); if (a <= 0) return;
    dodaj(c, () => { c.globalAlpha = a; const nisko = Math.max(0, Math.min(1, (y / sy - .45) * 2)); swiec(c, x, y, noc ? 150 : 210 + nisko * 130, noc ? '#9fb8ff' : nisko > .4 ? '#ff9a5f' : '#ffd98a', noc ? .4 : .5);
      if (!noc) { swiec(c, x, sy, szer * .55, '#ff9a5f', nisko * .5, 90); c.translate(x, y); c.rotate(t * .025); for (let i = 0; i < 12; i++) { c.rotate(.5236); c.globalAlpha = a * (.2 + .1 * Math.sin(t * .7 + i * 2)); smuga(c, 30, 300 + i % 3 * 110, 6, 50, '#fff0c0'); } } });
  }
  const chmura = (nr, k, cien) => raz('c' + nr + k + cien, () => {
    const q = plotno(340, 150), g = q.getContext('2d'), n = 26;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), x = 52 + u * 236, gora = Math.sin(u * 3.14) * (44 + los(nr, 40) * 22), y = 104 - los(nr * 31 + i, 41) * gora, r = 19 + Math.sin(u * 3.14) * 22 * (.55 + los(nr * 31 + i, 42) * .6), s = g.createRadialGradient(x - r * .2, y - r * .3, 0, x, y, r); s.addColorStop(0, k + 'f2'); s.addColorStop(.55, k + 'b8'); s.addColorStop(1, k + '00'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.globalCompositeOperation = 'source-atop'; const d = g.createLinearGradient(0, 45, 0, 135); d.addColorStop(0, cien + '00'); d.addColorStop(1, cien + 'cc'); g.fillStyle = d; g.fillRect(0, 0, 340, 150); return q;
  });
  function chmury(e, jasna, cien) {
    const { c, szer, sy, t, kam, ciemno } = e, a = gruby(jasna), b = gruby(cien);
    for (const [ile, sk, y0, v, p, al] of [[5, .62, .1, 3, .02, .55], [4, 1, .05, 6, .05, .85], [3, 1.55, -.06, 11, .1, .7]]) for (let i = 0; i < ile + (ciemno > .3 ? 2 : 0); i++) { const s = szer + 640, x = mod(i * s / ile + los(i, ile) * 170 + t * v - kam * p, s) - 320, w = 340 * sk; c.globalAlpha = al; c.drawImage(chmura(i + ile * 7, a, b), x - w / 2, sy * (y0 + los(i, ile + 50) * .3), w, 150 * sk); }
    c.globalAlpha = 1;
  }

  function mgla(e, m) {
    const { c, szer, sy, t, kam } = e, S = szer + 900; for (let i = 0; i < 11; i++) { const w = 520 + los(i, 45) * 420, x = mod(i * S / 11 + t * (9 + i % 4 * 5) - kam * (.15 + i % 3 * .15), S) - 450; c.globalAlpha = m * (.34 + los(i, 46) * .3); c.drawImage(plama('#e3ecea'), x - w / 2, sy - 78 + (i % 4) * 32 - 60, w, 150); } c.globalAlpha = 1;
  }

  // ---------- krajobraz w oddali: (c, k: kolor sylwetki, t, n: noc, r: liczba losowa, j: jaśniejszy kolor) ----------
  const okna = (c, x, y, w, h, n, r, K) => { for (let i = 0; i < w / 11 - 1; i++) for (let j = 0; j < h / 15 - 1; j++) if (los(i + r * 91 | 0, j) > .45) { c.globalAlpha = .35 + n * .65; c.fillStyle = K[(i + j) % K.length]; c.fillRect(x + 5 + i * 11, y + 7 + j * 15, 5, 7); } c.globalAlpha = 1; };
  const DAL = {
    latarnia(c, k, t, n, r, j) { if (r < .45) { wielokat(c, [[-46, 3], [-26, -22], [30, -20], [52, 3]], k); wielokat(c, [[-9, -20], [-6, -108], [6, -108], [9, -20]], j); prost(c, -8, -72, 16, 13, 0, k); prost(c, -9, -122, 18, 15, 3, '#ffe9a8'); wielokat(c, [[-12, -122], [0, -137], [12, -122]], k); if (n > .1) dodaj(c, () => { swiec(c, 0, -115, 60, '#ffd98a', n); const a = Math.sin(t * .5); c.translate(0, -115); c.scale(a < 0 ? -1 : 1, 1); c.globalAlpha = n * .75 * Math.abs(a); smuga(c, 0, 80 + Math.abs(a) * 400, 0, 120, '#ffe9a8'); }); } else { const y = Math.sin(t * .8 + r * 9) * 2; c.translate(Math.sin(t * .05 + r * 20) * 90, y); wielokat(c, [[-24, -8], [24, -8], [16, 3], [-16, 3]], k); wielokat(c, [[-2, -12], [-2, -66], [-27, -14]], '#fff4e0'); wielokat(c, [[2, -12], [2, -58], [22, -14]], '#ffd8c0'); } },
    muszla(c, k, t, n, r, j) { for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33, l = 82 + r * 46; wielokat(c, [[0, 4], [Math.cos(a - .15) * l, Math.sin(a - .15) * l], [Math.cos(a) * l * 1.1, Math.sin(a) * l * 1.1], [Math.cos(a + .15) * l, Math.sin(a + .15) * l]], i % 2 ? k : j); } if (r > .5) { owal(c, 0, -16, 15, 15, '#fff6fb'); dodaj(c, () => swiec(c, 0, -16, 60, '#ffd0e8', .5 + Math.sin(t + r * 9) * .2)); } },
    maszty(c, k, t, n, r) { c.rotate((r - .5) * .4); prost(c, -4, -132, 7, 138, 1, k); prost(c, -44, -104, 88, 5, 1, k); prost(c, -30, -70, 60, 4, 1, k); c.globalAlpha = .55; c.fillStyle = k; c.beginPath(); c.moveTo(-40, -100); c.quadraticCurveTo(-24 + Math.sin(t + r * 8) * 7, -80, -34, -56); c.lineTo(-6, -64); c.lineTo(-4, -100); c.fill(); },
    lod(c, k, t, n, r, j) { const h = 90 + r * 80; wielokat(c, [[-84, 4], [-46, -h * .55], [-20, -h * .48], [2, -h], [20, 4]], j); wielokat(c, [[2, -h], [34, -h * .42], [58, -h * .5], [92, 4], [20, 4]], k); c.globalAlpha = .5; wielokat(c, [[2, -h], [-8, -h * .6], [6, -h * .4], [0, 4], [20, 4]], '#ffffff'); },
    wulkan(c, k, t, n, r) { const h = 96 + r * 56; wielokat(c, [[-150, 4], [-24, -h], [24, -h], [150, 4]], k); dodaj(c, () => { swiec(c, 0, -h, 95, '#ff6a2f', .75 + Math.sin(t * 2 + r * 9) * .2); c.globalAlpha = .85; lamana(c, [[2, -h], [-9, -h * .72], [6, -h * .45], [-14, -h * .16]], '#ff8f3f', 5); for (let i = 0; i < 6; i++) { const u = (t * .35 + i / 6 + r) % 1; swiec(c, Math.sin(i * 9) * 46 * u, -h - u * 95 + u * u * 60, 6, '#ffc06f', 1 - u); } }); for (let i = 0; i < 6; i++) { const u = (t * .06 + i / 6 + r) % 1; c.globalAlpha = (1 - u) * .4; owal(c, u * 76, -h - 14 - u * 118, 16 + u * 42, 13 + u * 26, '#4f3f48'); } },
    obelisk(c, k, t, n, r) { const h = 104 + r * 90; wielokat(c, [[-15, 4], [-10, -h], [0, -h - 19], [10, -h], [15, 4]], k); dodaj(c, () => { for (let i = 0; i < 4; i++) swiec(c, 0, -h * .85 + i * h * .22, 13, '#7f5fff', .55 + .45 * Math.sin(t * 1.4 + i + r * 9)); }); },
    krysztaly(c, k, t, n, r, j) { for (const [x, h, w, a] of [[-36, 78, 15, -.3], [32, 92, 16, .26], [0, 142 + r * 40, 22, 0]]) { c.save(); c.translate(x, 4); c.rotate(a); wielokat(c, [[-w, 0], [-w, -h + w], [0, -h], [0, 0]], j); wielokat(c, [[0, 0], [0, -h], [w, -h + w], [w, 0]], k); c.restore(); } dodaj(c, () => swiec(c, 0, -76, 110, '#ff9fe8', .22 + .1 * Math.sin(t + r * 9))); },
    grzyby(c, k, t, n, r, j) { for (const [x, h, w] of [[-52, 62, 36], [44, 84, 42], [0, 128 + r * 36, 68]]) { wielokat(c, [[x - 9, 4], [x - 6, -h], [x + 6, -h], [x + 10, 4]], j); c.fillStyle = k; c.beginPath(); c.moveTo(x - w, -h + 4); c.bezierCurveTo(x - w * .8, -h - w, x + w * .8, -h - w, x + w, -h + 4); c.quadraticCurveTo(x, -h + 15, x - w, -h + 4); c.fill(); if (n > .2) dodaj(c, () => swiec(c, x, -h, w, '#b8ff6f', n * .45)); } },
    planeta(c, k, t, n, r) { const R = 34 + r * 44, y = -150 - r * 90, K = ['#ff9fc0', '#8fd0ff', '#ffd08a', '#b8a0ff'][Math.floor(r * 4)]; c.translate(0, y); dodaj(c, () => swiec(c, 0, 0, R * 2.2, K, .4)); const g = c.createRadialGradient(-R * .4, -R * .4, R * .1, 0, 0, R); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, K); g.addColorStop(1, '#241c50'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); if (r > .4) { c.rotate(-.35); c.strokeStyle = K; c.lineWidth = 5; c.globalAlpha = .75; c.beginPath(); c.ellipse(0, 0, R * 1.75, R * .4, 0, -.35, 3.5); c.stroke(); } },
    lampiony(c, k, t, n, r) { for (let i = 0; i < 4; i++) { const x = (los(i, r * 99 | 0) - .5) * 270, y = -44 - i * 44 - Math.sin(t * .4 + i * 2 + r * 9) * 9; prost(c, x - 9, y - 12, 18, 23, 6, '#ffb06f'); prost(c, x - 6, y - 15, 12, 4, 1, k); dodaj(c, () => swiec(c, x, y, 42, '#ff9a4f', .55 + .15 * Math.sin(t * 2 + i))); } },
    odlamki(c, k, t, n, r) { for (let i = 0; i < 5; i++) { c.save(); c.translate((i - 2) * 52, -58 - los(i, r * 99 | 0) * 120 + Math.sin(t * .6 + i) * 8); c.rotate(Math.sin(t * .2 + i * 3) * .5); const h = 26 + i * 6; wielokat(c, [[0, -h], [h * .42, -h * .1], [h * .1, h], [-h * .36, h * .2]], '#cfeaf6'); c.globalAlpha = .8 * Math.max(0, Math.sin(t * .8 + i * 2)); wielokat(c, [[0, -h], [h * .42, -h * .1], [0, h * .2]], '#ffffff'); c.restore(); } },
    dziuple(c, k, t, n, r) { const h = 156 + r * 40; c.fillStyle = k; c.beginPath(); c.moveTo(-44, 4); c.quadraticCurveTo(-18, -60, -26, -h); c.lineTo(24, -h); c.quadraticCurveTo(16, -60, 46, 4); c.fill(); for (const [x, y, w] of [[-46, -h, 52], [40, -h - 8, 56], [0, -h - 34, 66]]) owal(c, x, y, w, 35, k); for (let i = 0; i < 4; i++) { const x = (i % 2 ? 1 : -1) * 8, y = -36 - i * 28; owal(c, x, y, 6, 8, '#fff0a0'); dodaj(c, () => swiec(c, x, y, 32, '#d8ff6f', .6 + .3 * Math.sin(t * 1.5 + i * 2))); } },
    kolumny(c, k, t, n, r, j) { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 44, h = i === 2 && r > .5 ? 58 : 116; prost(c, x - 9, -h, 18, h + 4, 1, j); prost(c, x - 14, -h - 8, 28, 9, 1, k); c.globalAlpha = .3; for (const q of [-4, 3]) prost(c, x + q, -h, 2, h, 0, k); c.globalAlpha = 1; } if (r <= .5) { prost(c, -94, -138, 188, 16, 1, k); wielokat(c, [[-98, -138], [0, -178], [98, -138]], j); } },
    lody(c, k, t, n, r, j) { wielokat(c, [[-40, -52], [40, -52], [0, 6]], '#e0a868'); for (const [x, y, q, a] of [[-22, -66, 31, '#ffc0d8'], [22, -66, 31, '#fff0d0'], [0, -98, 34, '#c8a0f0']]) owal(c, x, y, q, q * .9, mieszaj(a, k, .25)); owal(c, 3, -134, 9, 9, '#ff4f6f'); },
    kadlub(c, k, t, n, r) { c.rotate(-.32 + r * .2); c.fillStyle = k; c.beginPath(); c.moveTo(-120, -48); c.quadraticCurveTo(-90, 36, 40, 30); c.lineTo(98, -66); c.lineTo(60, -40); c.closePath(); c.fill(); prost(c, -26, -160, 6, 126, 1, k); prost(c, 24, -128, 5, 96, 1, k); prost(c, -64, -126, 84, 4, 1, k); dodaj(c, () => { for (let i = 0; i < 3; i++) swiec(c, -62 + i * 40, -14, 17, '#8fffd8', .45 + .4 * Math.sin(t + i * 2)); }); },
    czajnik(c, k, t, n, r, j) { owal(c, 0, -46, 58, 48, j); prost(c, -30, -5, 60, 9, 3, k); c.strokeStyle = k; c.lineWidth = 10; c.beginPath(); c.arc(-58, -50, 24, 1.4, 4.9); c.stroke(); wielokat(c, [[46, -34], [96, -84], [84, -92], [40, -62]], j); prost(c, -28, -98, 56, 10, 5, k); owal(c, 0, -104, 8, 8, k); for (let i = 0; i < 5; i++) { const u = (t * .13 + i / 5 + r) % 1; c.globalAlpha = (1 - u) * .45; owal(c, 92 + Math.sin(u * 7 + i) * 13, -96 - u * 100, 8 + u * 22, 7 + u * 13, '#fff4e4'); } },
    zebatki(c, k, t, n, r, j) { const kolo = (x, y, R, z, v, q) => { c.save(); c.translate(x, y); c.rotate(t * v); for (let i = 0; i < z; i++) { c.rotate(6.2832 / z); prost(c, -R * .13, -R * 1.18, R * .26, R * .3, 1, q); } owal(c, 0, 0, R, R, q); owal(c, 0, 0, R * .62, R * .62, k); for (let i = 0; i < 3; i++) { c.rotate(2.0944); prost(c, -R * .08, -R * .7, R * .16, R * .7, 0, q); } owal(c, 0, 0, R * .16, R * .16, q); c.restore(); }; kolo(-34, -44, 58, 14, .16, j); kolo(52, -98 - r * 20, 38, 10, -.23, mieszaj(j, '#ffcf6f', .4)); },
    wyspy(c, k, t, n, r, j) { const y = -92 - r * 90 + Math.sin(t * .5 + r * 9) * 7; wielokat(c, [[-62, y], [-24, y + 36], [4, y + 72], [30, y + 32], [66, y]], '#b8a898'); owal(c, 2, y, 66, 13, '#9fdc8f'); owal(c, -18, y - 26, 19, 21, '#6fc088'); prost(c, 14, y - 32, 23, 27, 2, '#fff4e0'); wielokat(c, [[9, y - 31], [26, y - 49], [42, y - 31]], '#ff8f6f'); c.globalAlpha = .7; for (let i = 0; i < 7; i++) prost(c, -34 + Math.sin(i + t) * 2, y + 14 + i * 13, 3, 9, 1, '#e8fbff'); },
    ksiezyc(c, k, t, n, r) { const y = -168 - r * 50 + Math.sin(t * .4 + r * 9) * 8; if (r < .5) { c.translate(0, y); dodaj(c, () => swiec(c, 0, 0, 120, '#ffe9a8', .4)); c.fillStyle = '#ffeeb8'; c.beginPath(); c.arc(0, 0, 45, .7, 5.4); c.quadraticCurveTo(-18, -2, 34, 29); c.fill(); c.strokeStyle = '#8f7048'; c.lineWidth = 2.5; c.beginPath(); c.arc(-20, -6, 6, .3, 2.8); c.stroke(); } else { c.translate(Math.sin(t * .06 + r * 9) * 100, y); c.globalAlpha = .75; const f = Math.sin(t * .9) * 13; owal(c, 0, 0, 66, 27, '#a898f0'); owal(c, 8, 9, 50, 15, '#e0d8ff'); wielokat(c, [[-54, -4], [-104, -26 + f], [-88, 0], [-106, 20 + f]], '#a898f0'); wielokat(c, [[6, 10], [-20, 44 - f], [26, 14]], '#8f7ee0'); owal(c, 42, -4, 3, 3, '#241c50'); } },
    miasto(c, k, t, n, r) { for (let i = 0; i < 5; i++) { const h = 70 + los(i, r * 99 | 0) * 145, w = 38 + los(i, 7 + r * 9 | 0) * 22, x = (i - 2.5) * 54; prost(c, x, -h, w, h + 4, 2, mieszaj(k, '#120a30', .55)); okna(c, x, -h, w, h, 1, r + i, ['#ff8fe0', '#6fe8ff', '#ffe08f']); if (i % 2) { c.globalAlpha = .7 + .3 * Math.sin(t * 5 + i); prost(c, x + w / 2 - 2, -h - 26, 4, 26, 1, ['#ff4fc8', '#4fe8ff'][i >> 1 & 1]); dodaj(c, () => swiec(c, x + w / 2, -h - 27, 28, ['#ff4fc8', '#4fe8ff'][i >> 1 & 1])); c.globalAlpha = 1; } } },
    karuzela(c, k, t, n, r, j) { if (r < .5) { const y = -104; wielokat(c, [[-42, 4], [-3, y], [3, y], [42, 4], [33, 4], [0, y + 18], [-33, 4]], k); c.save(); c.translate(0, y); for (let i = 0; i < 10; i++) { const a = i * .6283 + t * .18; lamana(c, [[0, 0], [Math.cos(a) * 82, Math.sin(a) * 82]], j, 2.5); owal(c, Math.cos(a) * 82, Math.sin(a) * 82 + 8, 10, 9, TECZA[i % 7]); } c.strokeStyle = j; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 82, 0, 7); c.stroke(); c.restore(); } else for (const [x, h, q] of [[-66, 78, '#ef6f6f'], [-22, 112, '#6fa8ef'], [24, 88, '#ffd05f'], [66, 64, '#7fd08f']]) { prost(c, x - 20, -h, 40, h + 4, 3, mieszaj(q, k, .35)); wielokat(c, [[x - 23, -h], [x, -h - 33], [x + 23, -h]], mieszaj('#ffffff', q, .4)); } },
    szklarnia(c, k, t, n, r, j) { const w = 70 + r * 36; prost(c, -w, -34, w * 2, 40, 0, j); c.fillStyle = j; c.beginPath(); c.arc(0, -34, w, 3.14, 6.29); c.fill(); const m = c.globalAlpha; c.globalAlpha = m * (.3 + .2 * Math.sin(t * .6 + r * 9)); c.fillStyle = '#ffd8a8'; c.beginPath(); c.arc(0, -34, w - 7, 3.14, 6.29); c.fill(); prost(c, -w + 7, -34, w * 2 - 14, 34, 0, '#ffb8d8'); c.globalAlpha = m; for (let i = -3; i <= 3; i++) lamana(c, [[i * w / 3.4, 4], [i * w / 3.4, -34], [i * w / 9, -34 - w]], k, 3); lamana(c, [[-w, -34], [w, -34]], k, 4); prost(c, -9, -52 - w, 18, 18, 2, k); dodaj(c, () => swiec(c, 0, -46, w * 1.5, '#ff9fd0', .3 + n * .4)); },
    katedra(c, k, t, n, r, j) { for (let i = 0; i < 7; i++) { const x = (i - 3) * 25, h = 80 + (3 - Math.abs(i - 3)) * 38 + r * 26; prost(c, x - 10, -h, 20, h + 5, [10, 10, 0, 0], i % 2 ? k : j); const g = ['#5fe8f0', '#ff9fe0', '#ffe08f', '#8f9fff'][i % 4], m = c.globalAlpha; c.globalAlpha = m * (.45 + .35 * Math.sin(t * 1.4 + i * 1.7)); prost(c, x - 4, -h + 13, 8, h * .42, 4, g); c.globalAlpha = m; } dodaj(c, () => { for (let i = 0; i < 3; i++) swiec(c, (i - 1) * 52, -118, 74, ['#5fe8f0', '#ff9fe0', '#8f9fff'][i], .3 + .15 * Math.sin(t * 1.4 + i * 2)); }); },
    krawedz(c, k, t, n, r, j) { const w = 54 + r * 28, h = 168 + r * 44; for (const s of [-1, 1]) { prost(c, s * w - 9, -h, 18, h + 5, 1, s < 0 ? j : k); prost(c, s * w - 14, -h - 9, 28, 11, 1, k); } c.strokeStyle = k; c.lineWidth = 16; c.beginPath(); c.arc(0, -h, w, 3.14, 6.29); c.stroke(); dodaj(c, () => { c.save(); c.translate(0, -h * .55); c.scale(1, 1.7); swiec(c, 0, 0, w * 1.25, '#ffe0b0', .7 + .15 * Math.sin(t + r * 9)); c.restore(); for (let i = 0; i < 9; i++) { const u = (t * .22 + los(i, r * 99 | 0)) % 1; c.globalAlpha = Math.sin(u * 3.14) * .7; prost(c, (los(i, 5) - .5) * w * 1.5, -h * 1.1 + u * h, 2.4, 22, 1, '#fff4dc'); } }); },
    latawce(c, k, t, n, r, j) { wielokat(c, [[-120, 4], [-40, -38 - r * 26], [50, -30 - r * 18], [130, 4]], k); for (let i = 0; i < 3; i++) { const x = (i - 1) * 74 + Math.sin(t * .6 + i * 2 + r * 9) * 16, y = -128 - i % 2 * 62 - r * 40 + Math.cos(t * .8 + i) * 9; c.strokeStyle = j; c.lineWidth = 1.5; c.beginPath(); c.moveTo((i - 1) * 24, -34); c.quadraticCurveTo(x - 12, y * .5, x, y + 26); c.stroke(); latawiec12(c, x, y, 25 + i * 3, ['#ff7f6f', '#6fb0f0', '#8fd07f'][i], ['#ffe08f', '#ffffff', '#ffb0d8'][i], Math.sin(t + i) * .22, t + i); } },
    kopalnia(c, k, t, n, r, j) { wielokat(c, [[-130, 4], [-70, -92 - r * 30], [-10, -70], [46, -118 - r * 36], [134, 4]], k); prost(c, -30, -46, 60, 50, [30, 30, 0, 0], '#2a140a'); prost(c, -36, -52, 72, 7, 1, j); for (let i = 0; i < 4; i++) bryla12(c, -78 + i * 50, -24 - los(i, r * 99 | 0) * 40, 11 + i % 2 * 6, t, i); dodaj(c, () => swiec(c, 0, -22, 78, '#ffb04f', .5 + .15 * Math.sin(t * 1.6 + r * 9))); },
    sloje(c, k, t, n, r, j) { prost(c, -112, -12, 224, 16, 3, k); for (const [x, w, h] of [[-66, 58, 92], [66, 52, 78], [0, 76, 142 + r * 34]]) { sloik12(c, x, -10, w, h, t * .8, x + r * 9, x ? '#ffb0e8' : '#8fd8ff'); if ((t * 1.04 + (x + r * 9) * 7) % 3 < .16) dodaj(c, () => swiec(c, x, -h * .5, w * 1.7, '#cfe4ff', .7)); } },
    wazy(c, k, t, n, r, j) { wielokat(c, [[-124, 4], [-84, -20], [86, -20], [126, 4]], k); for (const [x, h, q] of [[-62, 88, '#c8506a'], [60, 74, '#3f9f88'], [0, 150 + r * 40, '#3f6fc0']]) { c.globalAlpha = .8; waza13(c, x, -16, h, mieszaj(q, k, .35), t, x + r * 9); } dodaj(c, () => swiec(c, 0, -86, 90, '#ffe0a0', .22 + .1 * Math.sin(t + r * 9))); },
    kalamarze(c, k, t, n, r, j) { for (let i = 0; i < 5; i++) prost(c, -92 + i % 2 * 14, -20 - i * 19, 172, 17, 3, i % 2 ? k : j); kalamarz13(c, -4, -96, 42 + r * 12, mieszaj('#5f5fd0', k, .3), t * .6); for (let i = 0; i < 4; i++) { const u = (t * .05 + i / 4 + r) % 1; c.save(); c.globalAlpha = Math.sin(u * 3.14) * .8; c.translate((i - 1.5) * 64 + Math.sin(t * .5 + i) * 20, -120 - u * 150); c.rotate(Math.sin(t * .7 + i) * .5); prost(c, -12, -15, 24, 30, 1, '#fff4d8'); for (let q = 0; q < 3; q++) prost(c, -8, -9 + q * 7, 16, 2, 0, k); c.restore(); } },
    tory(c, k, t, n, r, j) { const y = -118 - r * 50; for (const x of [-150, -50, 50, 150]) { prost(c, x - 6, y, 12, -y + 4, 1, k); wielokat(c, [[x - 24, y + 4], [x + 24, y + 4], [x, y + 34]], j); } prost(c, -215, y - 4, 430, 9, 1, j); const u = (t * .09 + r) % 1, x = -200 + u * 400; c.globalAlpha = Math.min(1, u * 8, (1 - u) * 8); kometa13(c, x, y - 22, 17, ['#ff7f6f', '#ffb04f', '#6f8fff'][Math.floor(r * 3)], t); dodaj(c, () => swiec(c, x + 24, y - 22, 62, '#ffe9a0', .6)); },
    poczta(c, k, t, n, r, j) { const h = 150 + r * 40; prost(c, -58, -h, 116, h + 4, [58, 58, 6, 6], k); prost(c, -72, -h * .16, 144, h * .16 + 4, 5, j); prost(c, -36, -h * .66, 72, 11, 5, j); prost(c, 58, -h * .74, 8, h * .3, 1, j); prost(c, 58, -h * .74, 34, 20, 2, mieszaj('#ffd24f', k, .3)); koperta21(c, 0, -h * .4, 56, 0, mieszaj('#fff6e0', k, .35), mieszaj('#d8483f', k, .3)); for (let i = 0; i < 3; i++) { const A = t * .22 + i * 2.1 + r * 6; koperta21(c, Math.cos(A) * 118, -h - 24 + Math.sin(A * 1.6) * 26, 24, Math.sin(t + i) * .3, mieszaj('#fff6e0', k, .2)); } if (n > .3) dodaj(c, () => swiec(c, 0, -h * .64, 60, '#ffd890', n * .6)); },
    strych(c, k, t, n, r, j) { const h = 170 + r * 46; wielokat(c, [[-132, 4], [-132, -h * .55], [0, -h], [132, -h * .55], [132, 4]], k); lamana(c, [[-142, -h * .52], [0, -h - 6], [142, -h * .52]], j, 10); owal(c, 0, -h * .62, 27, 27, j); c.globalAlpha = .35 + n * .6; owal(c, 0, -h * .62, 22, 22, '#ffd890'); c.globalAlpha = 1; prost(c, -2, -h * .62 - 23, 4, 46, 1, j); prost(c, -23, -h * .62 - 2, 46, 4, 1, j); kufer14(c, -66, 4, 74, mieszaj('#8a4a4f', k, .45), t * .6, r * 9); kufer14(c, 62, 4, 60, mieszaj('#4f7a78', k, .45), t * .6, r * 5); klucz14(c, 92, -h * .55 - 34 + Math.sin(t + r * 6) * 7, 13, '#ffd24f', Math.sin(t * .8 + r) * .5); dodaj(c, () => swiec(c, 0, -h * .62, 90, '#ffd890', .25 + n * .5)); },
    traba(c, k, t, n, r) { for (let i = 0; i < 16; i++) { const u = i / 15, w = 10 + u * u * 96; c.globalAlpha = .42; owal(c, Math.sin(t * 1.4 + u * 5 + r * 9) * 13 * (1 + u), -u * 235, w, 9 + u * 9, i % 3 ? k : '#b8c8d4'); } },
  };
  const KRAJ = ['latarnia', 'muszla', 'maszty', 'lod', 'wulkan', 'obelisk', 'krysztaly', 'grzyby', 'planeta', 'lampiony', 'odlamki', 'dziuple', 'kolumny', 'lody', 'kadlub', 'czajnik', 'zebatki', 'wyspy', 'ksiezyc', 'miasto', 'karuzela', 'traba', 'szklarnia', 'katedra', 'krawedz', 'latawce', 'kopalnia', 'sloje', 'wazy', 'kalamarze', 'tory', 'strych', 'poczta'];
  function daleki(e, gory) {
    const { c, szer, sy, t, n, kam, zi, g2 } = e, f = DAL[KRAJ[zi]]; if (!f) return; const pr = .16, od = kam * pr, kr = 430, k = mieszaj(gory, g2, .2), j = mieszaj(gory, g2, .48);
    for (let i = Math.floor((od - 200) / kr); i <= (od + szer + 200) / kr; i++) { const r = los(i + zi * 131, 61); if (r < .12) continue; c.save(); c.translate(i * kr + (los(i, 62) - .5) * 170 - od, sy + 3); const s = .72 + los(i, 63) * .4; c.scale(s, s); c.globalAlpha = .88; f(c, k, t, n, los(i + zi * 17, 64), j); c.restore(); } c.globalAlpha = 1;
  }

  // ---------- woda ----------
  // Niebo i góry odbite w wodzie: paski obrazu znad tafli, odwrócone i lekko rozkołysane
  let lustro = null, lg = null;
  function odbicie(e) {
    const { c, szer, sy, t, D, Z, cv } = e, p = D * Z, N = poziom() > 1 ? 26 : 13, WY = 104, b = 66 / N; nrKl++; if (sy < 110 || !kopie()) return; // na lekkich efektach bez żadnej kopii ekranu
    // jedna mała kopia nieba nad taflą; kopiowanie ekranu dla każdego paska z osobna zatykało grę
    // Kopia ekranu to najdroższa rzecz w klatce, więc robimy ją co trzecią klatkę, na zmianę z poświatą
    const nowe = !lustro; if (nowe) { lustro = plotno(640, 104); lg = lustro.getContext('2d'); } if (nowe || nrKl % 3 === 0) { lg.globalCompositeOperation = 'copy'; lg.drawImage(cv, 0, Math.max(0, Math.round((sy - WY) * p)), cv.width, Math.round(WY * p), 0, 0, 640, 104); }
    for (let i = 0; i < N; i++) { const u = i / N, w = Math.sin(t * 2.1 + i * 1.1) * (1 + u * 7) + Math.sin(t * 1.2 + i * .5) * u * 5, h = 104 / N; c.save(); c.globalAlpha = .62 * (1 - u) ** 1.3; c.translate(0, sy + i * b); c.scale(1, -1); c.drawImage(lustro, 0, 104 - (i + 1) * h, 640, h, w - 6, -b - .6, szer + 12, b + 1.2); c.restore(); }
  }
  // Siatka światła na dnie: krawędzie komórek, kafelek łączy się ze sobą z każdej strony
  const siatka = () => raz('kaust', () => {
    const n = 192, q = plotno(n, n), g = q.getContext('2d'), d = g.createImageData(n, n), P = Array.from({ length: 17 }, (_, i) => [los(i, 71) * n, los(i, 72) * n]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x + Math.sin(y / n * 12.566) * 7, Y = y + Math.sin(x / n * 12.566) * 7; let a = 1e9, b = 1e9; for (const [px, py] of P) { let dx = Math.abs(X - px) % n, dy = Math.abs(Y - py) % n; if (dx > n / 2) dx = n - dx; if (dy > n / 2) dy = n - dy; const o = Math.hypot(dx, dy); if (o < a) { b = a; a = o; } else if (o < b) b = o; } const v = Math.exp(-(b - a) * .28), i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = v * v * 235; }
    g.putImageData(d, 0, 0); return q;
  });
  let fale = null, fg = null;
  function kaustyka(e, k) {
    const { c, L, P, t, n, dol, ciemno } = e, sila = (1 - n * .72) * (1 - ciemno * .8); if (sila < .05) return;
    // z WebGL światło i snopy liczy karta graficzna, a promienie() nie rysuje ich drugi raz
    e.gl = false; if (poziom() > 1 && dol > 40) { const q = SHADERY.woda((P - L) / 3, (dol - 6) / 3, t, L / 90, sila, [n > .5 ? '#a8c8ff' : '#e8fff0', n > .5 ? '#7f9fe0' : '#fff0c0', '#9fe8ff']); if (q) { dodaj(c, () => { c.globalAlpha = .42; c.drawImage(q, L, 6, P - L, dol - 6); }); e.gl = true; return; } }
    const q = siatka(), r = 250;
    // obie warstwy fal składają się w małym obrazku, a na wodę idzie jeden: zamalowanie całej wody dwa razy było najdroższe
    const W2 = Math.ceil((P - L) / 2), H2 = Math.ceil((dol - 14) / 2); if (W2 < 1 || H2 < 1) return; if (!fale) { fale = plotno(W2, H2); fg = fale.getContext('2d'); } if (fale.width < W2 || fale.height < H2) { fale.width = Math.max(W2, fale.width); fale.height = Math.max(H2, fale.height); }
    fg.clearRect(0, 0, W2, H2); for (let w = 0; w < (poziom() > 1 ? 2 : 1); w++) { const px = Math.sin(t * .13 + w * 2) * 60 + t * (w ? -9 : 7), s = r * (w ? 1.35 : 1); fg.globalAlpha = w ? .67 : 1; for (let x = Math.floor((L - px) / s) * s + px; x < P; x += s) for (let y = 0; y < dol - 14; y += s * .62) fg.drawImage(q, (x - L) / 2, y / 2, s / 2 + .5, s * .31 + .5); }
    c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = sila * .15; c.drawImage(fale, 0, 0, W2, H2, L, 14, W2 * 2, H2 * 2); c.restore();
  }
  function promienie(e, sx) {
    if (e.gl) return;
    const { c, L, P, t, n, dol, ciemno, kam } = e, a = Math.max(.12, 1 - n) * (.1 + slonca(ciemno) * .9), K = n > .5 ? '#9fc0ff' : '#fff4c8'; if (a < .05) return;
    const g = raz('pr' + K, () => { const q = plotno(64, 256), h = q.getContext('2d'); for (let x = 0; x < 64; x++) { const r = h.createLinearGradient(0, 0, 0, 256), m = Math.round(Math.sin(x / 63 * 3.14159) ** 2 * 255); r.addColorStop(0, K + m.toString(16).padStart(2, '0')); r.addColorStop(1, K + '00'); h.fillStyle = r; h.fillRect(x, 0, 1, 256); } return q; }), ox = kam + sx;
    dodaj(c, () => { for (let i = Math.floor(L / 118); i < P / 118 + 1; i++) { const x = i * 118 + Math.sin(t * .2 + i) * 22, s = (x - ox) * .0011; c.save(); c.globalAlpha = a * (.13 + .11 * Math.sin(t * .55 + i * 2.3)); c.transform(1, 0, s, 1, x, 0); c.drawImage(g, -30 - i % 3 * 12, 2, 60 + i % 3 * 24, dol * 1.02); c.restore(); } });
  }
  // Wielkie stworzenia daleko w głębi. Tylko tło: nie da się ich złowić.
  function glebia(e, wd) {
    const { c, szer, sy, wys, t, kam } = e, h = wys - sy; if (h < 200) return; const k = mieszaj(wd, '#02070f', .22);
    for (let i = 0; i < 2; i++) { const s = szer + 900, x = mod(i * 760 + t * (9 + i * 5) - kam * .22, s) - 450, y = sy + h * (.5 + i * .17) + Math.sin(t * .3 + i * 2) * 13, r = 1.15 - i * .35, f = Math.sin(t * .8 + i) * 12; c.save(); c.translate(x, y); c.scale(r, r); c.globalAlpha = .26; c.fillStyle = k; c.beginPath(); c.moveTo(150, 0); c.bezierCurveTo(120, -58, -30, -56, -128, -8 + f * .3); c.lineTo(-196, -34 + f); c.lineTo(-172, f); c.lineTo(-198, 30 + f); c.lineTo(-126, 10 + f * .3); c.bezierCurveTo(-40, 46, 110, 42, 150, 0); c.fill(); wielokat(c, [[40, 24], [-6, 74 - f], [72, 28]], k); c.restore(); }
    // ławica maleńkich ryb skręca razem
    for (let s = 0; s < (poziom() > 1 ? 3 : 1); s++) { const w = szer + 420, X = mod(s * 470 + t * (24 + s * 7) - kam * .42, w) - 210, Y = sy + h * (.24 + s * .17) + Math.sin(t * .5 + s * 3) * 24; c.fillStyle = mieszaj(wd, '#ffffff', .3); c.globalAlpha = .36; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 9 + i * 2.7, x = X + Math.cos(a + t * .3) * r * 1.8, y = Y + Math.sin(a + t * .3) * r * .6, o = Math.sin(t * 9 + i) * 1.4; c.moveTo(x + 6, y); c.quadraticCurveTo(x, y - 3.4, x - 5, y); c.lineTo(x - 9, y - 3 + o); c.lineTo(x - 9, y + 3 + o); c.lineTo(x - 5, y); c.quadraticCurveTo(x, y + 3.4, x + 6, y); } c.fill(); } c.globalAlpha = 1;
  }
  function tafla(e, slX, noc) {
    const { c, L, P, t, kam, w2, fala, ciemno } = e; c.save(); c.globalCompositeOperation = 'lighter';
    // iskry na falach, najgęściej pod słońcem albo księżycem
    const sx = slX >= 0 ? slX + kam - w2 : kam; for (let i = Math.floor(L / 13); i < P / 13; i++) { const x = i * 13 + los(i, 81) * 13, b = Math.sin(t * (2 + los(i, 82) * 3) + i * 1.7); if (b < .55) continue; const o = Math.exp(-(((x - sx) / 170) ** 2)), a = (b - .55) * 2.2 * (.22 + o) * (1 - ciemno * .8), y = fala(x) + 3 + los(i, 83) * (8 + o * 44); if (a < .06) continue; c.globalAlpha = Math.min(1, a); const r = 2 + los(i, 84) * 4 + o * 3; c.fillStyle = noc ? '#dfe8ff' : '#fff2c0'; c.fillRect(x - r * 1.6, y - .7, r * 3.2, 1.4); if (o > .3 && b > .85) c.fillRect(x - .7, y - r * 1.3, 1.4, r * 2.6); }
    c.restore();
  }

  // ---------- drobinki w powietrzu i w wodzie ----------
  const KLIMAT = [
    ['puch', ['#ffffff', '#fff4c8'], 16], ['platki', ['#ffc0d8', '#ffe0ec', '#ffffff'], 24], ['pyl', ['#dfe8e8'], 18], ['snieg', ['#ffffff', '#d8f0ff'], 46], ['iskry', ['#ff8f3f', '#ffcf6f', '#ff5f2f'], 40], ['pyl', ['#9f7fff', '#5f8fff'], 30], ['odblaski', ['#ffb8f0', '#c8b0ff', '#ffffff'], 28], ['pyl', ['#d8ff8f', '#ffe88f'], 34], ['odblaski', ['#ffffff', '#a0b8ff', '#ffd8f0'], 40],
    ['platki', ['#ffb8c8', '#ffd8d8', '#f090b0'], 34], ['odblaski', ['#ffffff', '#b8f0ff'], 26], ['pyl', ['#e8ff7f', '#a8ff9f'], 40], ['kartki', ['#fff4d8', '#ffe4b0'], 14], ['konfetti', ['#ff8fb8', '#ffe07f', '#8fe0ff', '#ffffff'], 30], ['pyl', ['#8fffd8', '#c8fff0'], 26], ['puch', ['#ffe8c0', '#fff6e4'], 22], ['iskry', ['#ffd86f', '#ffb84f'], 18], ['puch', ['#ffffff', '#ffffff'], 30], ['odblaski', ['#ffe9a8', '#c8b8ff', '#ffffff'], 36], ['krople', ['#ff6fd8', '#6fe8ff'], 44], ['konfetti', ['#ef5f5f', '#5fa8ef', '#ffd04f', '#6fd08f'], 24], ['krople', ['#c8e0ec', '#e8f6ff'], 40], ['platki', ['#ff9fd0', '#ffd890', '#d8ccff'], 36], ['odblaski', ['#7fffe0', '#ff9fe0', '#ffe08f'], 42], ['puch', ['#fff4dc', '#ffd8e8'], 34],
    ['kartki', ['#ff8f6f', '#ffe08f', '#8fd0ff', '#ffffff'], 16], ['iskry', ['#ffb84f', '#ffe4a0', '#ff8f2f'], 34], ['krople', ['#8fb8ff', '#cfe4ff', '#ffe88f'], 42],
    ['odblaski', ['#ffffff', '#ffe0a0', '#b8d8ff'], 30], ['kartki', ['#fff4d8', '#e8dcc0', '#c8c0f0'], 20], ['pyl', ['#ffe08f', '#8fd0ff', '#ffffff'], 44], ['pyl', ['#ffe0a0', '#fff4d8', '#ffc88f'], 38],
    ['kartki', ['#fff6e0', '#ffd8d0', '#d8ecff', '#ffffff'], 24],
  ];
  function klimat(e) {
    const { c, szer, sy, t, kam, zi, n } = e, q = KLIMAT[zi]; if (!q) return; const [typ, K, ile0] = q, ile = Math.round(ile0 * (poziom() > 1 ? 1 : .5) * (spok ? .4 : 1)), S = szer + 80; c.save(); if (['pyl', 'iskry', 'odblaski', 'krople'].includes(typ)) c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < ile; i++) {
      const a = los(i, 91), b = los(i, 92), d = los(i, 93), k = K[i % K.length], gl = .5 + d * .9; let x = mod(a * S - kam * gl * .7 + Math.sin(t * .5 + i) * 26, S) - 40, y, u;
      if (typ === 'platki' || typ === 'puch' || typ === 'snieg') { u = (t * (typ === 'puch' ? .025 : .05) * (.6 + d) + b) % 1; x = mod(x + 40 + u * 130, S) - 40; y = u * (sy + 6); c.globalAlpha = Math.min(1, (1 - u) * 6, u * 8) * .85; if (typ === 'platki') { c.save(); c.translate(x, y); c.rotate(t * (.8 + d) + i); c.scale(1, .35 + .65 * Math.abs(Math.sin(t * 1.7 + i))); c.fillStyle = k; c.beginPath(); c.moveTo(-6 * gl, 0); c.quadraticCurveTo(0, -6 * gl, 7 * gl, 0); c.quadraticCurveTo(0, 6 * gl, -6 * gl, 0); c.fill(); c.restore(); } else swiec(c, x, y, (typ === 'puch' ? 7 : 5) * gl, k, .95); }
      else if (typ === 'iskry') { u = (t * .11 * (.6 + d) + b) % 1; y = sy * (1.02 - u * .95); x += Math.sin(u * 9 + i) * 20; c.globalAlpha = Math.sin(u * 3.14); swiec(c, x, y, 9 * gl, k); owal(c, x, y, 1.5 * gl, 1.5 * gl, '#fff4d8'); }
      else if (typ === 'pyl') { y = sy * (.16 + b * .8) + Math.sin(t * .6 + i * 2) * 22; c.globalAlpha = .25 + .75 * Math.max(0, Math.sin(t * (.6 + d) + i * 3)); swiec(c, x, y, 13 * gl, k, .8); owal(c, x, y, 1.7 * gl, 1.7 * gl, '#ffffff'); }
      else if (typ === 'odblaski') { y = sy * (.06 + b * .9) + Math.sin(t * .4 + i) * 12; const s = Math.max(0, Math.sin(t * (.7 + d) + i * 4)) ** 4, r = (6 + d * 9) * s; if (r < .6) continue; c.globalAlpha = s; swiec(c, x, y, r * 1.7, k, .7); wielokat(c, [[x, y - r], [x + r * .12, y - r * .12], [x + r, y], [x + r * .12, y + r * .12], [x, y + r], [x - r * .12, y + r * .12], [x - r, y], [x - r * .12, y - r * .12]], '#ffffff'); }
      else if (typ === 'kartki') { u = (t * .035 * (.6 + d) + b) % 1; y = u * sy; x += Math.sin(u * 14 + i) * 44; c.globalAlpha = Math.min(1, (1 - u) * 6, u * 8) * .9; c.save(); c.translate(x, y); c.rotate(Math.sin(t + i) * .7); c.scale(1, .3 + .7 * Math.abs(Math.cos(t * .9 + i))); prost(c, -9 * gl, -12 * gl, 18 * gl, 24 * gl, 1, k); c.globalAlpha *= .5; for (let j = 0; j < 4; j++) prost(c, -6 * gl, (-8 + j * 5) * gl, (12 - j % 2 * 4) * gl, 1.4 * gl, 0, '#8f7050'); c.restore(); }
      else if (typ === 'konfetti') { u = (t * .06 * (.6 + d) + b) % 1; y = u * sy; c.globalAlpha = Math.min(1, (1 - u) * 6, u * 8) * .9; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.scale(1, Math.cos(t * 3 + i)); prost(c, -4 * gl, -2.4 * gl, 8 * gl, 4.8 * gl, 1, k); c.restore(); }
      else { u = (t * (.55 + d * .4) + b) % 1; y = u * (sy + 20) - 10; c.globalAlpha = .4; c.strokeStyle = k; c.lineWidth = 1.3 * gl; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 20 * gl); c.stroke(); if (u > .93) { c.globalAlpha = (1 - u) * 9; c.beginPath(); c.ellipse(x, sy + 3 + d * 10, (u - .93) * 230, (u - .93) * 42, 0, 0, 7); c.stroke(); } }
    }
    // świecący plankton: im głębiej i ciemniej, tym więcej
    const wys = e.wys, sila = .25 + n * .6; if (typ !== 'krople') c.globalCompositeOperation = 'lighter'; for (let i = 0; i < (poziom() > 1 ? 34 : 14); i++) { const gl = .5 + los(i, 95) * .9, x = mod(los(i, 96) * S - kam * gl + Math.sin(t * .4 + i) * 18, S) - 40, y = sy + 26 + mod(los(i, 97) * (wys - sy) - t * 5 * gl, Math.max(60, wys - sy - 30)); c.globalAlpha = sila * Math.max(0, Math.sin(t * (.7 + los(i, 98)) + i * 2)); swiec(c, x, y, 7 * gl, K[i % K.length]); }
    c.restore();
  }

  // ---------- na koniec klatki: poświata i kolor ----------
  let maly = null, mg = null, mini = null, ng = null;
  function koniec(e) {
    const { c, szer, wys, cv, n, slX, slY, sy, ciemno } = e; if (!kopie()) return;
    const nowe = !maly; if (nowe) { maly = plotno(192, 108); mg = maly.getContext('2d'); mini = plotno(48, 27); ng = mini.getContext('2d'); }
    if (nowe || nrKl % 3 === 1 || sy < 110) {
    mg.globalAlpha = 1; mg.globalCompositeOperation = 'copy'; mg.drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, 192, 108);
    // obraz pomnożony przez siebie zostawia tylko jasne miejsca
    mg.globalCompositeOperation = 'multiply'; mg.drawImage(maly, 0, 0); mg.drawImage(maly, 0, 0); if (n < .5) mg.drawImage(maly, 0, 0);
    // szeroka poświata i ciepłe światło od słońca (albo chłodne od księżyca) liczą się w małym obrazku, a na ekran idzie jedna warstwa
    ng.globalCompositeOperation = 'copy'; ng.drawImage(maly, 0, 0, 48, 27); mg.globalCompositeOperation = 'lighter'; mg.globalAlpha = .9; mg.drawImage(mini, 0, 0, 192, 108);
    if (slX >= 0) { const x = slX / szer * 192, y = slY / wys * 108; mg.globalAlpha = (n > .5 ? .3 : slY > sy * .6 ? .5 : .2) * slonca(ciemno); mg.drawImage(plama(n > .5 ? '#5f7fd0' : slY > sy * .6 ? '#ff8f4f' : '#ffe0a0'), x - 130, y - 85, 260, 170); }
    }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .11 + n * .22; c.drawImage(maly, 0, 0, szer, wys); c.restore();
  }

  // ---------- światło wydarzeń: [kolor wody, kolor drobinek, ruch drobinek: 1 w górę, -1 w dół, 0 dryf] ----------
  const NASTROJ = {
    goraczka: ['#ffb52f', '#ffe08a', 1], zorza: ['#4fe0b3', '#c89bf5', 0], karnawal: ['#ff8fd0', '#ffc83d', 1], ksiezyc: ['#d8203a', '#ff7a5f', 1], monety: ['#ffc83d', '#fff0a0', -1], turbo: ['#4fc8ff', '#ffffff', 0], balony: ['#ff9f7f', '#8fe8ff', 1],
    olbrzymy: ['#2f7fb8', '#8fd8ff', 1], spadajace: ['#6f7fff', '#ffffff', -1], cisza: ['#a8a0ff', '#e0d8ff', 0], banki: ['#6fe8e0', '#ffb8f0', 1], zacmienie: ['#5f3fa8', '#ffcf6f', 0], prezenty: ['#ff8fb8', '#8fd8ff', -1],
    a_koniczyna: ['#4fd86f', '#b8ff9f', 1], a_jackpot: ['#ffb03f', '#ffe88a', 1], a_zloty: ['#ffc02f', '#fff0a0', 1], a_alchemia: ['#6fff5f', '#d88fff', 1], a_pospiech: ['#ff8f5f', '#ffffff', 0], a_szkola: ['#7fb8ff', '#fff0b8', 0], a_giganci: ['#3f7fb0', '#a8e0ff', 1],
    a_turbo: ['#ff5f4f', '#ffd86f', 0], a_relaks: ['#ffb8a0', '#fff0c8', 0], a_kosmos: ['#7f4fff', '#8fe8ff', 0], a_dyskoteka: ['#ff4fc8', '#4fe8ff', 1], a_urodziny: ['#ff9fd0', '#ffe07a', 1], a_lawa: ['#ff4f1f', '#ffb04f', 1], a_mroz: ['#a8e8ff', '#ffffff', -1],
    a_koncert: ['#d88fff', '#8fd8ff', 0], a_piraci: ['#5fbf9f', '#d8ffe8', 0], a_milosc: ['#ff6f9f', '#ffc8d8', 1], a_burza: ['#5f8fff', '#ffe04f', -1], a_perly: ['#ffd0e8', '#ffffff', 1], a_final: ['#ff8f4f', '#ffffff', 1],
  };
  // Zabarwia wodę i dno, kładzie pas światła na tafli i puszcza drobinki; lista: [numer wydarzenia, siła 0–1]
  function nastroj(e, lista) {
    const { c, szer, wys, sy, t, kam } = e, l = lista.filter(q => NASTROJ[q[0]] && q[1] > .02).slice(-3); if (!l.length) return;
    const kolor = (id, nr) => id === 'a_dyskoteka' || id === 'a_final' ? TECZA[Math.floor(t * 1.5 + nr) % 7] : NASTROJ[id][0], sila = Math.max(...l.map(q => q[1])), k0 = l.map((q, i) => kolor(q[0], i)).reduce((a, k, i) => mieszaj(a, k, 1 / (i + 1))), H = wys - sy;
    dodaj(c, () => {
      // jedna warstwa koloru na wszystkie wydarzenia, bo zamalowanie całej wody jest tu najdroższe
      const g = c.createLinearGradient(0, sy, 0, wys); g.addColorStop(0, k0 + '70'); g.addColorStop(.3, k0 + '34'); g.addColorStop(.75, k0 + '1c'); g.addColorStop(1, k0 + '48'); c.globalAlpha = sila * (spok ? .8 : .7 + .1 * Math.sin(t * 1.3)); c.fillStyle = g; c.fillRect(0, sy, szer, H); c.globalAlpha = 1;
      const ile = Math.ceil((spok ? 8 : poziom() > 1 ? 34 : 12) / l.length);
      l.forEach(([id, f], nr) => {
        const [, d, ruch] = NASTROJ[id], k = kolor(id, nr), szybko = id.includes('turbo') || id === 'a_pospiech' ? 3 : 1; if (poziom() > 1) swiec(c, szer * (.5 + (nr - (l.length - 1) / 2) * .4 + .1 * Math.sin(t * .15 + nr * 2)), sy + 26, szer * .62 / Math.sqrt(l.length), k, f * .34, 46);
        for (let i = 0; i < ile; i++) { const m = .5 + los(i, 351) * .8, v = (.018 + los(i, 352) * .03) * szybko, u = mod(los(i, 353 + nr) + (ruch ? -ruch * t * v : Math.sin(t * .3 + i) * .03), 1), x = mod(los(i, 356 + nr) * (szer + 80) - kam * m + Math.sin(t * .7 + i * 2) * 16 + (ruch ? 0 : t * v * 420), szer + 80) - 40, r = 5 + los(i, 355) * 11; swiec(c, x, sy + 8 + u * (H - 8), r, i % 3 ? d : k, f * Math.sin(u * 3.14) * (.55 + .45 * Math.sin(t * 2.4 + i * 1.7))); }
      });
    }); c.globalAlpha = 1;
  }

  // ---------- pocztówka łowiska na mapie ----------
  function pocztowka(c, zi, w, h, t) {
    const s = STREFY[zi], g0 = s.godz ?? 13, n = g0 < 5 || g0 > 21 ? 1 : 0, zm = !n && (g0 < 7.5 || g0 > 18), sy = h * .62, a = mieszaj(n ? '#101a48' : zm ? '#6f5fa8' : '#5fb4e8', s.nieb || (n ? '#101a48' : '#5fb4e8'), .3), b = mieszaj(n ? '#33407f' : zm ? '#ffa888' : '#d8f0e8', s.nieb || '#d8f0e8', .3);
    let g = c.createLinearGradient(0, 0, 0, sy); g.addColorStop(0, a); g.addColorStop(1, b); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (n) for (let i = 0; i < 40; i++) { c.globalAlpha = .3 + los(i, 330 + zi) * .7; owal(c, los(i, 331 + zi) * w, los(i, 332 + zi) * sy * .8, 1.3, 1.3, '#fff'); } c.globalAlpha = 1;
    const sx = w * (.2 + los(zi, 333) * .6), y0 = zm ? sy * .78 : sy * .3; dodaj(c, () => swiec(c, sx, y0, 120, n ? '#9fb8ff' : zm ? '#ff9a5f' : '#ffe0a0', .8)); owal(c, sx, y0, 15, 15, n ? '#fff6d8' : '#ffe9a0');
    for (let i = 0; i < 3; i++) { const q = 110 + los(i + zi, 334) * 90; c.globalAlpha = .75; c.drawImage(chmura(i + zi, gruby(mieszaj('#ffffff', b, n ? .75 : .2)), gruby(b)), los(i * 3 + zi, 335) * (w + 60) - 90, los(i + zi, 336) * sy * .45 - 8, q, q * .44); } c.globalAlpha = 1;
    const k = mieszaj(s.gory, b, .2), f = DAL[KRAJ[zi]]; if (f) for (const [x, m, r] of [[.24, .62, .3], [.74, .74, .8]]) { c.save(); c.translate(w * x, sy + 2); c.scale(m, m); c.globalAlpha = .95; f(c, k, t, n, r, mieszaj(s.gory, b, .48)); c.restore(); } c.globalAlpha = 1;
    c.fillStyle = mieszaj(s.gory, b, .35); c.beginPath(); c.moveTo(0, sy + 2); for (let x = 0; x <= w; x += 8) c.lineTo(x, sy - 8 - 9 * Math.sin(x * .02 + zi) - 5 * Math.sin(x * .05 + zi * 2)); c.lineTo(w, sy + 2); c.fill();
    g = c.createLinearGradient(0, sy, 0, h); g.addColorStop(0, s.woda[0]); g.addColorStop(1, s.woda[1]); c.fillStyle = g; c.fillRect(0, sy, w, h - sy); c.globalAlpha = .8; c.fillStyle = '#ffffff'; c.fillRect(0, sy, w, 1.6);
    for (let i = 0; i < 9; i++) { c.globalAlpha = .34 * (1 - i / 9); owal(c, sx + Math.sin(i * 2.1) * 5, sy + 5 + i * 5, 8 + i * 3, 1.3, n ? '#fff6d8' : '#ffeeb0'); } c.globalAlpha = 1;
    const l = RYBY.filter(q => q.z === zi).slice(0, 3); l.forEach((q, i) => { c.globalAlpha = .9; rysujRybe(c, q, w * (.2 + i * .3), sy + (h - sy) * (.5 + (i % 2) * .16), 34, i, { lustro: i % 2 > 0 }); }); c.globalAlpha = 1;
    const K = KLIMAT[zi][1]; dodaj(c, () => { for (let i = 0; i < 12; i++) swiec(c, los(i + zi, 337) * w, los(i + zi, 338) * h, 6 + los(i, 339) * 6, K[i % K.length], .6); });
  }

  // ---------- tęcza ----------
  // Miękki łuk z gradientu, słabszy drugi łuk z odwróconymi kolorami i odbicie w wodzie
  const TECZA_K = ['#7f6fff', '#4fa8ff', '#4fe0a0', '#fff06f', '#ffa04f', '#ff5f7f'];
  const lukR = ({ szer, sy }) => Math.min(Math.max(sy * .95, szer * .3), szer * .52), lukX = ({ szer }) => szer * (szer < 700 ? .5 : .62);
  function tecza(e, sila) {
    const { c, szer, sy, t } = e, x = lukX(e), y = sy + (szer < 700 ? 0 : 40), R = lukR(e); if (sila < .01) return;
    const luk = (r, gr, moc, odwr) => { const g = c.createRadialGradient(x, y, r - gr, x, y, r); const K = odwr ? [...TECZA_K].reverse() : TECZA_K; g.addColorStop(0, K[0] + '00'); K.forEach((k, i) => g.addColorStop(.14 + i * .144, k)); g.addColorStop(1, K[5] + '00'); c.globalAlpha = moc; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.arc(x, y, r - gr, 0, 7, true); c.fill(); };
    c.save(); c.beginPath(); c.rect(0, 0, szer, sy); c.clip(); luk(R, 78, sila * (.62 + .05 * Math.sin(t * .8)), false); luk(R * 1.24, 58, sila * .24, true); c.restore();
  }
  function teczaWoda(e, sila) {
    const { c, szer, sy, t } = e, R = lukR(e); if (sila < .01) return;
    c.save(); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const X = lukX(e) + s * (R - 12 - (5 - i) * 11); for (let j = 0; j < 6; j++) { c.globalAlpha = sila * .4 * (1 - j / 6); c.fillStyle = TECZA_K[i]; c.beginPath(); c.ellipse(X + Math.sin(t * 1.7 + j * 1.3) * (3 + j), sy + 8 + j * 11, 9, 2.4, 0, 0, 7); c.fill(); } } c.restore();
  }

  // ---------- deszcz i burza ----------
  function deszcz(e, burza, malo) {
    const { c, szer, sy, t, kam, w2, fala } = e, N = (malo ? .3 : 1) * (poziom() > 1 ? 1 : .6), w = burza ? .42 : .2; c.save(); c.lineCap = 'round'; c.strokeStyle = '#d9f1ff';
    // trzy warstwy: daleki drobny deszcz, środek i grube krople z przodu
    for (const [ile, v, dl, gr, al, p] of [[90, 520, 11, .9, .24, .2], [70, 760, 20, 1.4, .36, .5], [26, 1050, 36, 2.2, .3, .9]]) { c.globalAlpha = al * (burza ? 1.25 : 1); c.lineWidth = gr; c.beginPath(); for (let i = 0; i < ile * N; i++) { const y = mod(los(i, 300) * 900 + t * v, sy + 50) - 40, x = mod(los(i, 301 + ile) * szer * 3 - y * w - kam * p, szer + 60) - 30; c.moveTo(x, y); c.lineTo(x - dl * w, y + dl); } c.stroke(); }
    // kręgi i odpryski na wodzie
    c.strokeStyle = '#eafaff'; for (let i = 0; i < 34 * N; i++) { const q = t * 1.5 + los(i, 310), u = q % 1, nr = Math.floor(q), x = mod(los(i * 7 + nr, 311) * (szer + 80) - kam, szer + 80) - 40, y = sy + fala(x - w2 + kam) + los(i + nr, 312) * 13; c.globalAlpha = (1 - u) * .6; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y, 2 + u * 15, .7 + u * 3.6, 0, 0, 7); c.stroke(); if (u < .4) for (const s of [-1, 1]) owal(c, x + s * u * 16, y - Math.sin(u * 7.85) * 9, 1.4, 1.4, '#ffffff'); }
    c.restore();
  }
  // nr to sekunda wspólnego zegara, więc każdy widzi ten sam piorun
  function piorun(e, moc, nr) {
    const { c, szer, sy } = e, x0 = szer * (.12 + los(nr, 320) * .76), p = [[x0, -10]], g = []; let x = x0; for (let i = 1; i < 11; i++) { x += (los(nr + i, 321) - .5) * 66; const y = i * (sy - 26) / 10; p.push([x, y]); if (i === 3 || i === 5 || i === 7) { const s = los(nr + i, 322) < .5 ? -1 : 1; g.push([[x, y], [x + s * 34, y + 26], [x + s * 50, y + 62], [x + s * 88, y + 88]]); } }
    dodaj(c, () => { c.globalAlpha = moc; swiec(c, x0, sy * .12, 340, '#a8c0ff', moc * .9); swiec(c, x, sy - 26, 130, '#dfe8ff', moc * .8); c.lineJoin = 'round'; for (const [w, k, a] of [[16, '#5f7fff', .22], [7, '#a8c4ff', .5], [2.6, '#ffffff', 1]]) { c.globalAlpha = moc * a; lamana(c, p, k, w); for (const q of g) lamana(c, q, k, w * .5); } });
  }

  // ---------- wyspa pod wodą ----------
  // Poszarpany brzeg: ta sama wyspa ma u każdego te same półki skalne
  const brzeg = (nr, s, i) => 20 + i * 13 + (i % 2 ? 30 : 0) + los(i + nr * 17, 240 + s) * 30;
  function obrysWyspy(c, w, nr) {
    const K = 13, h = 58; c.lineTo(w.x1 + 26, -8);
    for (let i = 0; i < K; i++) { const o = brzeg(nr, 1, i), y = 18 + i * h; c.lineTo(w.x1 + o, y); c.lineTo(w.x1 + o + 7, y + h * .55); }
    c.lineTo(w.x1 + 210, 900); c.lineTo(w.x0 - 210, 900);
    for (let i = K - 1; i >= 0; i--) { const o = brzeg(nr, 0, i), y = 18 + i * h; c.lineTo(w.x0 - o - 7, y + h * .55); c.lineTo(w.x0 - o, y); }
    c.lineTo(w.x0 - 26, -8);
  }
  function skarpa(e) {
    const { c, w, nr, L, P, dol, t, n, k1, k2, wg } = e, X = Math.max(L, w.x0 - 220), V = Math.min(P, w.x1 + 220); if (V <= X) return;
    // warstwy skał
    for (let r = 0; r < 6; r++) { const y0 = 40 + r * 92; if (y0 > dol) break; c.fillStyle = r % 2 ? k2 : mieszaj(k1, k2, .55); c.globalAlpha = .5; c.beginPath(); c.moveTo(X, dol + 40); for (let x = Math.floor(X / 46) * 46; x <= V + 46; x += 46) c.lineTo(x, y0 + Math.sin(x * .006 + r * 2) * 20 + los(x / 46, 250 + r) * 26); c.lineTo(V + 46, dol + 40); c.fill(); }
    // głazy z jasną krawędzią
    for (let i = Math.floor(X / 118); i <= V / 118; i++) for (let r = 0; r < 4; r++) { const a = los(i + nr * 7, 260 + r), y = 66 + r * 118 + a * 60; if (y > dol + 40 || a < .3) continue; const x = i * 118 + a * 70, s = 22 + a * 34; c.globalAlpha = .55; wielokat(c, [[x - s, y + s * .3], [x - s * .6, y - s * .5], [x + s * .2, y - s * .66], [x + s, y - s * .1], [x + s * .7, y + s * .5], [x - s * .3, y + s * .62]], mieszaj(k1, '#0c1420', .28)); wielokat(c, [[x - s * .6, y - s * .5], [x + s * .2, y - s * .66], [x + s, y - s * .1], [x + s * .1, y - s * .2]], mieszaj(k1, '#ffffff', .22)); } c.globalAlpha = 1;
    // kolor wody i cień w głębi
    const q = c.createLinearGradient(0, 0, 0, 420); q.addColorStop(0, wg + (n > .5 ? '38' : '52')); q.addColorStop(1, mieszaj(wg, '#0a1220', .5) + (n > .5 ? 'b4' : 'dc')); c.fillStyle = q; c.fillRect(X, 0, V - X, dol + 40);
    // groty ze światłem w środku
    const KL = (KLIMAT[nr] || KLIMAT[0])[1];
    for (let i = 0; i < 4; i++) { const x = w.x0 + (w.x1 - w.x0) * (.14 + i * .24) + los(i + nr, 270) * 60, y = 124 + los(i + nr, 271) * 130, r = 34 + los(i + nr, 272) * 20; if (x < X - 80 || x > V + 80 || y > dol + 60) continue; const k = KL[i % KL.length], pk = m => Array.from({ length: 11 }, (_, j) => { const a = j * .5712, q = r * m * (.78 + los(i * 13 + j + nr, 276) * .42); return [x + Math.cos(a) * q * 1.4, y + Math.sin(a) * q * (Math.sin(a) > 0 ? .62 : .95)]; });
      wielokat(c, pk(1.2), mieszaj(mieszaj(k1, '#ffffff', .2), wg, .5)); wielokat(c, pk(1), mieszaj(wg, '#050a14', .8));
      for (let j = 0; j < 4; j++) { const X2 = x + (j - 1.5) * r * .5, h = r * (.35 + los(i + j, 277) * .45), d = (j - 1.5) * 4, Y2 = y + r * .5; wielokat(c, [[X2 - 5, Y2], [X2 + d - 4, Y2 - h * .75], [X2 + d, Y2 - h], [X2 + d + 4, Y2 - h * .7], [X2 + 5, Y2]], mieszaj(k, wg, .35)); } dodaj(c, () => { swiec(c, x, y + r * .2, r * 2.3, k, (.3 + n * .3) * (.8 + .2 * Math.sin(t * 1.3 + i * 2))); for (let j = 0; j < 4; j++) swiec(c, x + (los(i * 5 + j, 273) - .5) * r * 1.5, y + r * .35 - los(j, 274) * r * .5, 7 + los(j, 275) * 7, k, .55 + .45 * Math.sin(t * 2 + j * 2 + i)); }); }
    // pnącza zwisające spod trawy
    c.lineCap = 'round'; c.lineWidth = 3.5; for (let i = Math.floor(X / 52); i <= V / 52; i++) { const a = los(i + nr, 280), x = i * 52 + a * 34; if (a < .42 || x < w.x0 || x > w.x1) continue; const h = 26 + a * 62, q = Math.sin(t * 1.1 + i) * 6; c.strokeStyle = mieszaj('#3f8a5a', wg, .4); c.beginPath(); c.moveTo(x, -6); c.quadraticCurveTo(x - q, h * .5, x + q, h); c.stroke(); for (const u of [.4, .7, 1]) owal(c, x + q * u, h * u, 5, 2.8, mieszaj('#6fbf7a', wg, .4), u * 2); }
  }
  // Rośliny i jasne krawędzie na półkach skalnych, poza obrysem wyspy
  function polki(e) {
    const { c, w, nr, L, P, dol, t, k1, wg } = e, K = ['#ff8f7a', '#ffc85f', '#c88fe0', '#5fc8a8'];
    for (const s of [0, 1]) { const z = s ? 1 : -1, x0 = s ? w.x1 : w.x0; if (x0 < L - 260 || x0 > P + 260) continue; for (let i = 1; i < 13; i++) { const y = 18 + i * 58; if (y > dol + 40) break; const o = brzeg(nr, s, i), p = brzeg(nr, s, i - 1) + 7, sz = o - p; if (sz < 12) continue; const m = Math.min(.75, .25 + i * .05), x = x0 + z * (p + sz * .6); c.globalAlpha = .75; lamana(c, [[x0 + z * p, y - 25], [x0 + z * o, y]], mieszaj(mieszaj(k1, '#ffffff', .35), wg, m), 3); c.globalAlpha = 1; const k = mieszaj(K[(i + nr) % 4], wg, m), q = Math.sin(t * 1.2 + i) * 3; c.strokeStyle = k; c.lineCap = 'round'; c.lineWidth = 5; for (const d of [-9, 0, 9]) { c.beginPath(); c.moveTo(x + d * .5, y - 8); c.quadraticCurveTo(x + d, y - 20, x + d + q, y - 30 - (d ? 0 : 9)); c.stroke(); owal(c, x + d + q, y - 30 - (d ? 0 : 9), 4.4, 4.4, k); } } }
  }

  // ---------- nurkowanie ----------
  // e = { c, L, P, G, B, t, n, k (kolor wody w głębi), j (jaśniejszy), zi, NW, ND, x, y, lampa }
  function toniePod(e) {
    const { c, L, P, G, B, t, n, k, j, ND, zi } = e;
    // trzy rzędy dalekich skał, każdy sunie wolniej i ginie w wodzie
    for (let w = 0; w < 3; w++) { const pr = .35 + w * .2, od = L * (1 - pr), kr = 250 + w * 60; c.fillStyle = mieszaj(j, k, .35 + w * .22); c.globalAlpha = .34 + w * .1; for (let i = Math.floor((L - od - 260) / kr); i <= (P - od + 260) / kr; i++) { const r = los(i + zi * 31, 200 + w), h = 240 + r * 460 - w * 50, x = od + i * kr + r * 90, d = ND + 90 - (ND - B) * (1 - pr) * .4, s = 70 + los(i, 210 + w) * 80; c.beginPath(); c.moveTo(x - s, d); c.bezierCurveTo(x - s * .8, d - h * .5, x - s * .55, d - h, x, d - h * (.94 + r * .06)); c.bezierCurveTo(x + s * .5, d - h, x + s * .7, d - h * .45, x + s, d); c.fill(); } } c.globalAlpha = 1;
    // światło z shadera; e.ton przydaje się jeszcze raz w blaskPod, żeby siatka światła padała też na skały
    const W = P - L, H = B - G, q = 3; e.ton = poziom() > 1 && G < 1500 ? SHADERY.ton(W / q, H / q, t, L, 1 - n * .72, n > .5 ? ['#8fb0ff', '#9fc0ff', '#6f8fd8'] : ['#eafff0', '#d8fff0', '#8fe0e8'], G, q) : null;
    if (e.ton) dodaj(c, () => { c.drawImage(e.ton, L, G, W, H); });
    else if (G < 900) dodaj(c, () => { for (let i = Math.floor(L / 210) - 2; i < P / 210 + 2; i++) { c.save(); c.translate(i * 210 + Math.sin(t * .23 + i) * 34, -30); c.rotate(1.87 + Math.sin(t * .15 + i * 2) * .04); c.globalAlpha = (.26 + .16 * Math.sin(t * .5 + i * 1.9)) * (1 - n * .55); smuga(c, 0, 820 + los(i, 221) * 340, 30, 120 + los(i, 222) * 90, n > .5 ? '#9fc0ff' : '#e8fff0'); c.restore(); } });
  }
  function blaskPod(e) {
    const { c, L, P, G, B, t, x, y, lampa, zi, rzeczy } = e, K = KLIMAT[zi] ? KLIMAT[zi][1] : ['#a8f0ff'], S = P - L + 80, W = B - G + 80, ile = poziom() > 1 ? 46 : 20;
    dodaj(c, () => {
      if (e.ton) { c.globalAlpha = .3; c.drawImage(e.ton, L, G, P - L, B - G); c.globalAlpha = 1; }
      const gl = Math.max(0, Math.min(1, (y - 300) / 700)); swiec(c, x, y, 170 + lampa * 26 + e.n * 90, '#ffe9b8', .1 + Math.max(gl * .32, e.n * .34));
      for (let i = 0; i < ile; i++) { const pr = .7 + los(i, 231) * .5, X = L - 40 + mod(los(i, 232) * S * 3 - L * pr + Math.sin(t * .4 + i) * 26, S), Y = G - 40 + mod(los(i, 233) * W * 3 - G * pr - t * (5 + i % 5 * 3), W); if (Y > 6) swiec(c, X, Y, 5 + los(i, 234) * 9, K[i % K.length], (.3 + .5 * Math.abs(Math.sin(t * (.6 + los(i, 235)) + i))) * (.45 + gl * .55)); }
      for (const p of rzeczy) if (!p.znik && p.x > L - 60 && p.x < P + 60 && p.y > G - 60 && p.y < B + 60) { const m = .75 + .25 * Math.sin(t * 2.6 + p.o); if (p.t === 'moneta') swiec(c, p.x, p.y, 34, '#ffc83d', .5 * m); else if (p.t === 'perla') swiec(c, p.x, p.y, 50, '#ffb8dc', .6 * m); else if (p.t === 'babel') swiec(c, p.x, p.y, 46, '#8fe8ff', .32 * m); else { swiec(c, p.x, p.y - 6, 92, '#ffb84f', .5 * m); } }
    });
  }

  // ---------- pokaz przy złowieniu ----------
  // r: rzadkość 0–6, k: jej kolor, u: 0–1, (x, y): miejsce ryby, x0: gdzie wyskoczyła z wody
  function wyskok(c, t, u, x, y, x0, r, k) {
    dodaj(c, () => {
      const a = Math.sin(Math.min(1, u * 1.1) * 3.14); for (let i = 0; i < 2 + Math.min(3, r); i++) { const q = u * 1.5 - i * .13; if (q < 0 || q > 1) continue; c.globalAlpha = (1 - q) * .8; c.strokeStyle = i % 2 ? '#ffffff' : k; c.lineWidth = 7 * (1 - q) + 1; c.beginPath(); c.ellipse(x0, 2, 30 + q * (150 + r * 55), 5 + q * (14 + r * 5), 0, 0, 7); c.stroke(); }
      if (r > 1) { swiec(c, x, y, 90 + r * 34, k, a * .75); c.save(); c.translate(x, y); c.rotate(t * .5); for (let i = 0; i < 14; i++) { c.rotate(.4488); c.globalAlpha = a * (.13 + .1 * (i % 2)); c.globalAlpha *= 2.6; smuga(c, 8, 150 + r * 48 + i % 3 * 40, 4, 34 + r * 5, i % 3 ? k : '#ffffff'); } c.restore(); }
      if (r > 2) { const w = (24 + r * 11) * Math.sin(Math.min(1, u * 2) * 1.57) * (1 - Math.max(0, u - .7) * 3.3); if (w > 0) for (const [m, z] of [[2.2, .2], [1.2, .35], [.4, .8]]) { c.globalAlpha = z; const g = c.createLinearGradient(0, -900, 0, 10); g.addColorStop(0, k + '00'); g.addColorStop(1, m < 1 ? '#ffffff' : k); c.fillStyle = g; c.fillRect(x0 - w * m / 2, -900, w * m, 905); } }
      const ile = Math.min(64, 10 + r * 11); for (let i = 0; i < ile; i++) { const q = 1 - (1 - u) ** 2, kat = -1.57 + (los(i, 101) - .5) * 2.5, v = (90 + los(i, 102) * 210) * (.6 + r * .13), X = x0 + Math.cos(kat) * v * q, Y = Math.sin(kat) * v * q * 1.25 + 330 * u * u * (.4 + los(i, 103) * .7), s = (2 + los(i, 104) * 4) * (1 - u * .6); if (Y > 6) continue; c.globalAlpha = Math.min(1, (1 - u) * 2.4); swiec(c, X, Y, s * 3.4, r > 4 ? TECZA[i % 7] : i % 3 ? k : '#ffffff'); owal(c, X, Y, s * .5, s * .5, '#ffffff'); }
    }); c.globalAlpha = 1;
  }
  // Tło karty ze złowioną rybą: im rzadsza, tym więcej się dzieje
  function karta(c, t, r, k, woda, boss) {
    const W = 840, H = 440; let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mieszaj(woda[0], k, r > 2 || boss ? .3 : .08)); g.addColorStop(1, mieszaj(woda[1], '#04101c', .2)); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, H); const m = spok ? 0 : t;
    dodaj(c, () => {
      c.save(); c.translate(W / 2, H / 2); c.rotate(m * .1); for (let i = 0; i < 16; i++) { c.rotate(.3927); c.globalAlpha = .06 + r * .014 + .03 * (i % 2); c.globalAlpha *= 3; smuga(c, 0, 560, 0, 120 + i % 3 * 40, i % 4 && k || '#ffffff'); } c.restore();
      swiec(c, W / 2, H / 2, 300 + Math.sin(m * 1.6) * 16, k, .5 + r * .06, 210);
      if (r > 2 || boss) for (let i = 0; i < 3; i++) { const u = (m * .28 + i / 3) % 1; c.globalAlpha = (1 - u) * .5; c.strokeStyle = i % 2 ? '#ffffff' : k; c.lineWidth = 9 * (1 - u) + 1; c.beginPath(); c.ellipse(W / 2, H / 2, 110 + u * 420, 70 + u * 250, 0, 0, 7); c.stroke(); }
      if (r > 4 || boss) for (let j = 0; j < 7; j++) { c.globalAlpha = .13; c.strokeStyle = TECZA[j]; c.lineWidth = 20; c.beginPath(); for (let x = 0; x <= W; x += 28) c.lineTo(x, 54 + j * 17 + Math.sin(x * .009 + m * .8 + j * .3) * 34); c.stroke(); }
      for (let i = 0; i < 22 + r * 9; i++) { const u = (m * .09 * (.6 + los(i, 111)) + los(i, 112)) % 1, x = los(i, 113) * W + Math.sin(m + i) * 14, y = H * (1.04 - u * 1.1), s = 4 + los(i, 114) * 10; c.globalAlpha = Math.sin(u * 3.14) * (.35 + .6 * Math.abs(Math.sin(m * 2 + i))); swiec(c, x, y, s, r > 4 ? TECZA[i % 7] : i % 3 ? k : '#ffffff'); }
    }); c.globalAlpha = 1;
  }

  // Śnieżyca: trzy warstwy płatków, z przodu duże i rozmyte
  const sniezyca = (e, m, malo) => {
    const { c, szer, sy, t, kam } = e; c.save();
    for (const [ile, r, v, wiatr, p, al, ks] of [[110, 2.6, 34, 22, .2, .8, 1], [70, 4.4, 58, 40, .5, .95, 2], [16, 12, 96, 74, .9, .35, 3]]) for (let i = 0; i < (malo ? ile / 3 : ile); i++) {
      const y = mod(los(i, ks * 7) * 900 + t * v * (.8 + los(i, ks) * .4), sy + 40) - 20, x = mod(los(i, ks * 11) * 2400 + t * wiatr + Math.sin(t * .9 + i) * 16 - kam * p, szer + 60) - 30; swiec(c, x, y, r * (1.5 + los(i, ks * 3)), '#ffffff', al * m * Math.min(1, (sy + 20 - y) / 30));
    }
    c.restore();
  };
  // Czapa śniegu: wierzch między dwoma punktami, z falowanym spodem i soplami
  const czapa = (c, x0, x1, y, h, m) => {
    if (m < .03) return; const d = x1 - x0, H = h * m; c.fillStyle = '#f6fbff'; c.beginPath(); c.moveTo(x0 - 3, y + 2); c.quadraticCurveTo(x0 + d * .1, y - H, x0 + d * .3, y - H * .9); c.quadraticCurveTo(x0 + d * .55, y - H * 1.25, x0 + d * .75, y - H * .85); c.quadraticCurveTo(x1 - 2, y - H * .8, x1 + 3, y + 2);
    const n = Math.max(2, Math.round(d / 15)); for (let i = n; i > 0; i--) { const a = x0 - 3 + (d + 6) * i / n, q = x0 - 3 + (d + 6) * (i - 1) / n; c.quadraticCurveTo((a + q) / 2, y + 2 + (3 + (i * 7 % 5)) * m, q, y + 2); } c.fill(); c.fillStyle = '#c4dcf0'; c.fillRect(x0, y, d, 1.6);
  };
  // Gęsta mgła: szeroka zasłona i trzy pasma pełznące z różną prędkością
  let mgCv, mgOk = false, mgNr = 0;
  const opar = (e, m) => {
    // Kłęby mgły z karty graficznej; bez WebGL zostaje sama stara warstwa niżej
    if (poziom() > 1 && m > .02) { const { c, szer, sy, t, kam, n } = e, h = Math.min(sy + 30, 330);
      // mgła płynie wolno, więc liczy się co czwartą klatkę i czeka we własnym obrazku (zmiana rozmiaru wspólnego obrazka jest droga)
      if (mgNr++ % 4 === 0 || !mgOk) { const q = SHADERY.mgla(szer / 5, h / 5, t, kam / 520, Math.min(1, m * 1.25), n > .5 ? ['#5f7298', '#8fa4c8'] : ['#a8b8b8', '#e8f0ec']); mgOk = !!q; if (q) { mgCv ||= document.createElement('canvas'); if (mgCv.width !== q.width || mgCv.height !== q.height) { mgCv.width = q.width; mgCv.height = q.height; } const k = mgCv.getContext('2d'); k.globalCompositeOperation = 'copy'; k.drawImage(q, 0, 0); } }
      if (mgOk) dodaj(c, () => { c.globalAlpha = n > .5 ? .62 : .4; c.drawImage(mgCv, 0, sy + 30 - h, szer, h); }); }
    const { c, szer, sy, t, n, kam } = e, k = n > .5 ? '#8fa0b8' : '#e6eeee', g = c.createLinearGradient(0, sy * .2, 0, sy + 30); c.save();
    g.addColorStop(0, k + '00'); g.addColorStop(.72, k + '8c'); g.addColorStop(1, k + '00'); c.globalAlpha = Math.min(1, m * 1.5); c.fillStyle = g; c.fillRect(0, sy * .2, szer, sy * .8 + 30); c.globalAlpha = 1;
    for (const [ile, r, v, p, y0, al] of [[5, 330, 9, .15, .62, .5], [5, 270, 17, .4, .82, .6], [4, 230, 30, .8, .98, .5]]) for (let i = 0; i < ile; i++) { const s = szer + r * 2, x = mod(i * s / ile + los(i, r) * 140 + t * v - kam * p, s) - r; swiec(c, x, sy * y0 + Math.sin(t * .3 + i * 2) * 9, r, k, al * m * 1.6, r * .24); }
    c.restore();
  };
  // Fajerwerki: rakieta leci w górę, wybucha i gaśnie; wszystko wynika ze wspólnego czasu z
  const RAKIETY = ['#ff5f6f', '#ffd24f', '#6fe0ff', '#8fff9f', '#ff8fe0', '#b8a0ff', '#ffffff'];
  const fajerwerki = (e, z, m) => {
    const { c, szer, sy } = e; dodaj(c, () => { for (let i = 0; i < 6; i++) {
      const q = z / (2.9 + i * .37) + i * .41, nr = Math.floor(q) % 9973, u = q - Math.floor(q), x = szer * (.08 + los(nr, i + 60) * .84), y = sy * (.12 + los(nr, i + 61) * .38), k = RAKIETY[Math.floor(los(nr, i + 62) * 7)], k2 = RAKIETY[Math.floor(los(nr, i + 63) * 7)];
      if (u < .28) { const v = u / .28, yy = sy + (y - sy) * (1 - (1 - v) ** 2); c.save(); c.translate(x, yy); c.rotate(1.571); c.globalAlpha = m * .8; smuga(c, 0, 60, 0, 7, '#ffd98f'); c.restore(); swiec(c, x, yy, 9, '#fff0c0', m); continue; }
      const v = (u - .28) / .72, R = (70 + los(nr, i + 64) * 60) * (1 - (1 - v) ** 3), al = m * (1 - v) ** 1.3, ile = 26, typ = nr % 3; if (v < .2) swiec(c, x, y, 190, k, m * (1 - v * 5) * .8);
      for (let j = 0; j < ile; j++) { const a = j / ile * 6.283 + nr, r = typ === 1 ? R * (j % 2 ? 1 : .55) : typ === 2 ? R * (.7 + .3 * Math.abs(Math.sin(a * 2.5))) : R, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r + v * v * 46, kol = j % 2 ? k : k2; c.globalAlpha = al * .55; c.strokeStyle = kol; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72 + v * v * 30); c.lineTo(px, py); c.stroke(); c.globalAlpha = 1; swiec(c, px, py, 8, kol, al * (v > .55 ? .5 + .5 * Math.sin(z * 30 + j * 3) : 1)); }
    } });
  };
  // Meteory: ognisty ogon, jasna głowa i błysk tam, gdzie znika
  const meteory = e => {
    const { c, szer, sy, t } = e; dodaj(c, () => { for (let i = 0; i < 8; i++) {
      const q = t * (.22 + i % 3 * .05) + i * .37, nr = Math.floor(q), u = q - nr, x = los(nr, i + 90) * (szer + 200) - 200 + u * 320, y = -40 + u * sy * (.62 + los(nr, i + 91) * .3), m = Math.min(1, u * 6, (1 - u) * 5), duzy = i % 4 === 0 ? 1.7 : 1, kat = Math.atan2(sy * .75, 320), kol = ['#ffb06f', '#8fd0ff', '#ffe08f', '#ff8fa8'][i % 4];
      c.save(); c.translate(x, y); c.rotate(kat + Math.PI); c.globalAlpha = m * .85; smuga(c, 0, 170 * duzy, 0, 20 * duzy, kol); smuga(c, 0, 80 * duzy, 0, 9 * duzy, '#ffffff'); c.restore(); swiec(c, x, y, 26 * duzy, kol, m * .8); swiec(c, x, y, 9 * duzy, '#ffffff', m);
      if (u > .9) swiec(c, x, y, 90 * duzy * (u - .9) * 10, kol, (1 - u) * 6);
    } });
  };
  // Wiatr: smugi powietrza i liście, które lecą nad wodą
  const LISCIE = ['#e0903f', '#c9b03f', '#7fae4f', '#d8643f'];
  const wiatr = (e, malo) => {
    const { c, szer, sy, t, n, kam } = e; c.save(); c.lineCap = 'round'; c.strokeStyle = n > .5 ? '#b8c8e8' : '#ffffff';
    for (let i = 0; i < (malo ? 3 : 9); i++) { const s = szer + 700, x = mod(los(i, 501) * s + t * (330 + los(i, 502) * 260) - kam * .4, s) - 350, y = sy * (.1 + los(i, 503) * .82) + Math.sin(t * .8 + i) * 8, d = 120 + los(i, 504) * 150; c.globalAlpha = .28 * (.5 + .5 * Math.sin(t * 1.3 + i * 2)); c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - d, y); c.bezierCurveTo(x - d * .6, y - 13, x - d * .3, y + 13, x, y); if (i % 3 === 0) c.arc(x, y - 9, 9, 1.57, -2.4, true); c.stroke(); }
    for (let i = 0; i < (malo ? 8 : 34); i++) { const s = szer + 120, v = 150 + los(i, 511) * 210, x = mod(los(i, 512) * s + t * v - kam * (.5 + los(i, 513) * .5), s) - 60, y = sy * (.08 + los(i, 514) * .88) + Math.sin(t * (1.4 + los(i, 515)) + i * 3) * 24, r = 3.4 + los(i, 516) * 3.6; c.save(); c.translate(x, y); c.rotate(t * (2 + los(i, 517) * 3) + i); c.scale(1, .35 + .65 * Math.abs(Math.sin(t * 3 + i))); c.globalAlpha = .9 - n * .35; c.fillStyle = LISCIE[i % 4]; c.beginPath(); c.moveTo(-r * 1.5, 0); c.quadraticCurveTo(0, -r * 1.3, r * 1.5, 0); c.quadraticCurveTo(0, r * 1.3, -r * 1.5, 0); c.fill(); c.restore(); }
    c.restore();
  };
  // Zaćmienie: czarna tarcza na słońcu albo księżycu, korona z promieni i jeden jasny błysk na brzegu
  const zacmienie = (e, x, y) => {
    const { c, t } = e; dodaj(c, () => { swiec(c, x, y, 330, '#ff7a3f', .75); swiec(c, x, y, 150, '#ffb870', 1); swiec(c, x, y, 78, '#fff0d0', 1); for (let i = 0; i < 16; i++) { c.save(); c.translate(x, y); c.rotate(i * .3927 + Math.sin(t * .1) * .2); c.globalAlpha = .6 + .3 * Math.sin(t * .9 + i * 1.7); smuga(c, 30, 105 + 46 * los(i, 521) + Math.sin(t * .7 + i) * 9, 0, 34, '#ffe0b0'); c.restore(); } });
    c.save(); c.globalAlpha = 1; c.fillStyle = '#0b0a16'; c.beginPath(); c.arc(x, y, 40, 0, 6.29); c.fill(); c.strokeStyle = '#fff1d0'; c.lineWidth = 2; c.stroke(); c.restore(); dodaj(c, () => { swiec(c, x + 28, y - 28, 34, '#ffffff', .8 + .2 * Math.sin(t * 2)); swiec(c, x + 28, y - 28, 9, '#ffffff', 1); });
  };
  // Bańkowa bryza: bańki wstają z tafli, kołyszą się, mienią, odbijają w wodzie i pękają w górze na kropelki
  const banki = (e, malo) => {
    const { c, szer, sy, t, n, kam } = e, S = szer + 200, K = ['#9fe8ff', '#ffb8ec', '#fff0a8', '#b8ffd8']; c.save(); c.lineCap = 'round';
    for (let i = 0; i < (malo ? 9 : 26); i++) {
      const v = .035 + los(i, 562) * .04, faza = t * v + los(i, 563), nr = Math.floor(faza), u = faza - nr, r = 7 + los(i, 564) ** 2 * 32, gl = .45 + r / 60, x = mod(los(i + nr * 31, 561) * S + t * 7 * gl - kam * gl, S) - 100 + Math.sin(t * .9 + i * 2) * (6 + u * 16), y = sy + r * .4 - u * (sy * .55 + los(i, 565) * sy * .4), kon = Math.max(0, (u - .95) / .05), roz = Math.min(1, u * 9);
      if (kon) { c.globalAlpha = 1 - kon; for (let j = 0; j < 8; j++) { const a = j * .785 + i; owal(c, x + Math.cos(a) * r * (1 + kon * .7), y + Math.sin(a) * r * (1 + kon * .7) + kon * kon * 12, 1.8, 1.8, K[j % 4]); } continue; }
      const R = r * roz, d = Math.sin(t * 2.2 + i) * .06, f = t * .5 + i, m = .85 - n * .25, luk = (q, a, b, k, w, al) => { c.globalAlpha = al * m; c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, R * q * (1 + d), R * q * (1 - d), 0, a, b); c.stroke(); };
      c.globalAlpha = .1 * m; owal(c, x, y, R * (1 + d), R * (1 - d), '#ffffff'); luk(1, 0, 6.29, '#ffffff', 1.1, .55);
      for (let j = 0; j < 4; j++) luk(.9, f + j * 1.57, f + j * 1.57 + 1.25, K[j], Math.max(1.4, R * .13), .5);
      c.globalAlpha = .9 * m; owal(c, x - R * .4, y - R * .45, R * .2, R * .11, '#ffffff', -.7); c.globalAlpha = .5 * m; owal(c, x + R * .42, y + R * .46, R * .09, R * .06, '#ffffff', -.7);
      const od = sy + (sy - y) * .45; if (y < sy - R) { c.globalAlpha = .22 * m * (1 - u); c.strokeStyle = K[i % 4]; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x + Math.sin(t * 2 + i) * 3, od, R, R * .4, 0, 0, 6.29); c.stroke(); }
      if (u < .12) { c.globalAlpha = (1 - u / .12) * .6; c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, sy + 3, r * (1 + u * 9), r * .22 * (1 + u * 6), 0, 0, 6.29); c.stroke(); }
    }
    c.restore();
  };
  // Miraże w upale: wysepka z palmami narysowana raz, a potem kładziona paskami do góry nogami, każdy pasek faluje osobno; leży za wyspami
  let wzorM = null;
  const miraze = (e, malo) => {
    const { c, szer, sy, t, n, kam } = e, S = szer + 900, m = 1 - n * .8;
    if (!wzorM) {
      wzorM = document.createElement('canvas'); wzorM.width = 320; wzorM.height = 130; const q = wzorM.getContext('2d'); q.lineCap = 'round';
      q.fillStyle = '#b07f86'; q.beginPath(); q.moveTo(0, 130); q.bezierCurveTo(50, 100, 80, 78, 130, 84); q.bezierCurveTo(170, 60, 210, 88, 236, 96); q.bezierCurveTo(270, 102, 296, 118, 320, 130); q.fill();
      q.fillStyle = '#ffe2b0'; q.beginPath(); q.moveTo(0, 130); q.quadraticCurveTo(160, 108, 320, 130); q.fill();
      for (const [X, Y, h, k] of [[104, 86, 54, -10], [132, 84, 72, 12], [222, 94, 48, 9]]) { q.strokeStyle = '#8f6070'; q.lineWidth = 5; q.beginPath(); q.moveTo(X, Y); q.quadraticCurveTo(X, Y - h * .6, X + k, Y - h); q.stroke(); q.strokeStyle = '#7f8a6f'; q.lineWidth = 5; for (const [dx, dy] of [[-26, 8], [-20, -7], [0, -13], [20, -7], [26, 8]]) { q.beginPath(); q.moveTo(X + k, Y - h); q.quadraticCurveTo(X + k + dx * .6, Y - h + dy - 7, X + k + dx, Y - h + dy + 5); q.stroke(); } }
    }
    c.save();
    for (let i = 0; i < 3; i++) {
      const sk = .8 + los(i, 572) * .5, w = 320 * sk, h = 130 * sk, x = mod(los(i, 571) * S + t * 3 - kam * .12, S) - 450, y = sy - 178 - los(i, 573) * 40, a = m * (.42 + .2 * Math.sin(t * .35 + i * 2.1)), kr = malo ? 5 : 2; if (x < -w - 20 || x > szer + 20) continue;
      for (let j = 0; j < 130; j += kr) { c.globalAlpha = a * (1 - j / 130 * .55); c.drawImage(wzorM, 0, 130 - j - kr, 320, kr, x + Math.sin(t * 2.6 + j * .17 + i) * (1.5 + j * .045), y + j * sk, w, kr * sk + .6); }
    }
    c.restore();
  };
  // Upał: gorący blask nad taflą, unoszące się smugi ciepła i migotanie na wodzie
  const upal = (e, malo) => {
    const { c, szer, sy, t, n, kam } = e, m = 1 - n * .75; c.save();
    const g = c.createLinearGradient(0, sy - 260, 0, sy); g.addColorStop(0, '#ffb04f00'); g.addColorStop(1, '#ff9a4f'); c.globalAlpha = .3 * m; c.fillStyle = g; c.fillRect(0, sy - 260, szer, 260);
    dodaj(c, () => { for (let i = 0; i < (malo ? 7 : 18); i++) { const s = szer + 300, u = (t * (.1 + los(i, 581) * .08) + los(i, 582)) % 1, x = mod(los(i, 583) * s - kam * .7, s) - 150 + Math.sin(t * 1.5 + u * 7 + i) * 12; swiec(c, x, sy - u * 150, 46, '#ffb86f', Math.sin(u * 3.14) * .3 * m, 14); } for (let i = 0; i < (malo ? 8 : 22); i++) { const s = szer + 60, x = mod(los(i, 584) * s - kam, s) - 30; swiec(c, x, sy + 5 + los(i, 585) * 26, 30, '#fff0b8', (.35 + .35 * Math.sin(t * 3 + i * 1.9)) * m, 5); } });
    c.restore();
  };
  // Świecący przypływ: jasna tafla, chmury planktonu w wodzie i iskry unoszące się nad nią
  const przyplyw = (e, wys, malo) => {
    const { c, szer, sy, t, n, kam } = e, m = .5 + n * .5; dodaj(c, () => {
      const g = c.createLinearGradient(0, sy - 6, 0, sy + 170); g.addColorStop(0, '#2fe0ff'); g.addColorStop(.12, '#1f9fe080'); g.addColorStop(1, '#0a4fb000'); c.globalAlpha = .34 * m; c.fillStyle = g; c.fillRect(0, sy - 6, szer, 176); c.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const s = szer + 500, x = mod(los(i, 531) * s + t * (5 + i) - kam * .8, s) - 250; swiec(c, x, sy + 26 + los(i, 532) * Math.max(40, wys - sy - 80), 120 + los(i, 533) * 120, i % 3 ? '#1f8fff' : '#2fffd0', (.2 + .14 * Math.sin(t * .8 + i * 2)) * m, 40 + los(i, 534) * 40); }
      for (let i = 0; i < (malo ? 14 : 60); i++) { const s = szer + 40, x = mod(los(i, 541) * s - kam * (i % 2 ? 1 : .85), s) - 20 + Math.sin(t * .7 + i) * 9, nad = i % 4 === 0, u = (t * (.06 + los(i, 542) * .07) + los(i, 543)) % 1, y = nad ? sy - u * 95 : sy + 14 + los(i, 544) * (wys - sy - 20) - u * 18, a = Math.sin(u * 3.14) * m; swiec(c, x, y, nad ? 9 : 12, i % 3 ? '#4fc8ff' : '#6fffd8', a * .8); swiec(c, x, y, 2.6, '#ffffff', a); }
    });
  };
  // Bańkowa bryza pod wodą: tęczowe bańki płyną w górę i odsuwają się od nurka, a z dna biją słupki bąbelków
  const bankiPod = (e, malo) => {
    const { c, L, P, G, B, t, x: nx, y: ny, ND } = e, K = ['#9fe8ff', '#ffb8ec', '#fff0a8', '#b8ffd8'], kr = malo ? 330 : 210; c.save(); c.lineCap = 'round';
    for (let i = Math.floor(L / kr) - 1; i <= P / kr + 1; i++) for (let j = 0; j < 7; j++) {
      const s = i * 61 + j * 139 + 7000, r = 8 + los(s, 571) ** 2 * 30, u = (t * (.016 + los(s, 572) * .014) + los(s, 573)) % 1; let x = (i + los(s, 574)) * kr + Math.sin(t * .8 + s) * 16, y = ND - u * (ND - 14); if (y < G - 60 || y > B + 60) continue;
      const dx = x - nx, dy = y - ny, d = Math.hypot(dx, dy) || 1, p = Math.max(0, 1 - d / 130) * 46; x += dx / d * p; y += dy / d * p; const m = Math.min(1, (1 - u) * 12) * Math.min(1, u * 12), q = 1 + Math.sin(t * 2 + s) * .05;
      c.globalAlpha = .1 * m; owal(c, x, y, r * q, r / q, '#ffffff'); c.globalAlpha = .6 * m; c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, r * q, r / q, 0, 0, 6.29); c.stroke();
      for (let k = 0; k < 4; k++) { c.globalAlpha = .55 * m; c.strokeStyle = K[k]; c.lineWidth = Math.max(1.4, r * .13); c.beginPath(); c.arc(x, y, r * .86, t * .5 + s + k * 1.57, t * .5 + s + k * 1.57 + 1.2); c.stroke(); }
      c.globalAlpha = .9 * m; owal(c, x - r * .4, y - r * .45, r * .2, r * .11, '#ffffff', -.7);
    }
    for (let i = Math.floor(L / 520) - 1; i <= P / 520 + 1; i++) { const X = (i + los(i + 900, 575)) * 520; for (let j = 0; j < (malo ? 6 : 14); j++) { const u = (t * .16 + j / 14 + los(i + 900, 576)) % 1, y = ND - 20 - u * 420; if (y < G || y > B) continue; c.globalAlpha = .6 * (1 - u); owal(c, X + Math.sin(t * 2.4 + j * 1.9) * (4 + u * 22), y, 2 + u * 3.4, 2 + u * 3.4, '#e8fbff'); } }
    c.restore();
  };
  // Świecący przypływ pod wodą: plankton w głębi, który rozbłyska przy nurku
  const planktonPod = (e, malo) => {
    const { c, L, P, G, B, t, x: nx, y: ny } = e, K = 92; dodaj(c, () => {
      for (let i = Math.floor(L / 420) - 1; i <= P / 420 + 1; i++) for (let j = Math.max(0, Math.floor(G / 360) - 1); j <= B / 360 + 1; j++) { const s = i * 37 + j * 101 + 5000; swiec(c, (i + los(s, 551)) * 420 + Math.sin(t * .2 + s) * 40, (j + los(s, 552)) * 360 + 60, 150 + los(s, 553) * 120, s % 3 ? '#1f7fff' : '#2fffd0', .16 + .1 * Math.sin(t * .7 + s), 80 + los(s, 554) * 60); }
      for (let i = Math.floor(L / K); i <= P / K; i++) for (let j = Math.max(0, Math.floor(G / K)); j <= B / K; j++) { const s = i * 53 + j * 197 + 9000; if (malo && s % 3) continue; const x = (i + los(s, 561)) * K + Math.sin(t * .6 + s) * 12, y = (j + los(s, 562)) * K + Math.cos(t * .5 + s) * 10; if (y < 12) continue; const d = Math.hypot(x - nx, y - ny), m = Math.max(0, 1 - d / 210), a = .3 + .3 * Math.sin(t * 1.4 + s * 2.3) + m * .7; swiec(c, x, y, 9 + m * 17, s % 3 ? '#4fc8ff' : '#6fffd8', a); if (m > .1 || s % 4 === 0) swiec(c, x, y, 2.6 + m * 1.6, '#ffffff', a); }
    });
  };
  return {
    get poziom() { return poziom(); }, set ziemniak(v) { ziemniak = v; }, get tryb() { return tryb; }, TRYBY, DAL, KRAJ, KLIMAT, swiec, dodaj,
    ustaw(q) { tryb = q; auto = 2; try { localStorage.setItem('splawik-efekty', q); } catch { /* jak wyżej */ } },
    // Gra zwalnia: najpierw schodzimy z efektów, dopiero potem z ostrości
    zwolnij() { if (tryb !== 'auto' || !auto) return false; auto--; return true; }, przyspiesz() { if (tryb === 'auto' && auto < 2) { auto++; return true; } return false; },
    wiatr, zacmienie, przyplyw, upal, miraze, banki, bankiPod, planktonPod, gwiazdy, zorza, slonce, chmury, mgla, daleki, odbicie, kaustyka, promienie, glebia, tafla, klimat, obrysWyspy, skarpa, polki, pocztowka, nastroj, NASTROJ, smuga, slonca, sniezyca, czapa, meteory, fajerwerki, opar, deszcz, tecza, teczaWoda, piorun, toniePod, blaskPod, koniec, wyskok, karta,
  };
})();
