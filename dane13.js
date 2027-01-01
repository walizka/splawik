'use strict';
// Aktualizacja 13: trzy mapy (28–30), ryby, władcy, dwie bestie, wyprawy, wędki, pokazy i mutacje.

// ---------- mapy 28–30 ----------
[
  { n: 'Porcelanowe Ogrody', baza: 330000, dno: 420, woda: ['#8fc8d8', '#2f5f98'], piach: '#f0ece4', gory: '#c8d4e4', fl: 1, nieb: '#dcecf8', godz: 10.5, pog: 'chmury', bon: { cena: 1.8, szcz: 2.5 }, sila: 9, opis: 'Wszystko tu już raz pękło i zostało sklejone złotem.' },
  { n: 'Morze Kałamarzy', baza: 370000, dno: 640, woda: ['#4a4f8f', '#0c0c28'], piach: '#d8c8a0', gory: '#5a5480', fl: 2, nieb: '#e8d8b0', godz: 19.6, pog: 'mgla', bon: { mut: 3.5, xp: 2.5 }, sila: 9, opis: 'Każda fala coś dopisuje. Mutacje 3,5 raza częściej.' },
  { n: 'Zajezdnia Komet', baza: 420000, dno: 580, woda: ['#3f5fb8', '#100c38'], piach: '#6a5f98', gory: '#3a3470', fl: 1, nieb: '#2a2460', godz: 0.5, pog: 'meteory', bon: { tempo: 1.7, szcz: 3 }, sila: 9, opis: 'Nocne komety zjeżdżają tu na przegląd.' },
].forEach((s, i) => { s.od = 96500 + i * 3500; s.do = s.od + 3000; STREFY.push(s); });
[['Taras Filiżanek', 'porcelana'], ['Wyspa Pierwszego Zdania', 'kalamarze'], ['Peron Zero', 'peron']].forEach(([n, typ], i) => WYSPY.push(nowaWyspa(n, 96500 + i * 3500, typ, ['skup', 'sklep', 'mistrz'])));
Object.assign(KOLORY_WYSP, { porcelana: ['#f4f2ee', '#b8c8dc', '#8898b8'], kalamarze: ['#f0e2bc', '#8f7a5a', '#4a3f58'], peron: ['#8f88c8', '#4f4888', '#2c2658'] });
// Wspólne rysunki: waza ze złotymi szwami, kałamarz i kometa z oknami
function waza13(c, x, y, h, k, t, s = 0) { const w = h * .36; c.fillStyle = '#fbfaf6'; c.beginPath(); c.moveTo(x - w * .5, y); c.bezierCurveTo(x - w * 1.7, y - h * .35, x - w * 1.1, y - h * .72, x - w * .4, y - h * .84); c.lineTo(x - w * .62, y - h); c.lineTo(x + w * .62, y - h); c.lineTo(x + w * .4, y - h * .84); c.bezierCurveTo(x + w * 1.1, y - h * .72, x + w * 1.7, y - h * .35, x + w * .5, y); c.fill(); for (let i = 0; i < 5; i++) owal(c, x + (i - 2) * w * .42, y - h * .42 + (i % 2) * h * .08, w * .15, h * .055, k); prost(c, x - w * .6, y - h, w * 1.2, h * .05, 1, k); const m = c.globalAlpha; c.globalAlpha = m * (.75 + .25 * Math.sin(t * 2 + s)); lamana(c, [[x - w * .75, y - h * .62], [x - w * .2, y - h * .5], [x + w * .05, y - h * .28], [x + w * .6, y - h * .2]], '#e8b03a', Math.max(1.5, h * .028)); lamana(c, [[x - w * .2, y - h * .5], [x + w * .2, y - h * .7]], '#e8b03a', Math.max(1.2, h * .02)); c.globalAlpha = m; }
function kalamarz13(c, x, y, r, k, t) { prost(c, x - r, y - r * 1.2, r * 2, r * 1.2, r * .3, '#2c2850'); prost(c, x - r * .82, y - r * .95, r * 1.64, r * .82, r * .2, k); prost(c, x - r * .42, y - r * 1.55, r * .84, r * .4, r * .1, '#4a4478'); const q = Math.sin(t * 1.3 + x) * .12; c.save(); c.translate(x, y - r * 1.4); c.rotate(.45 + q); c.fillStyle = '#fff8e8'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * .62, -r * 1.4, 0, -r * 2.5); c.quadraticCurveTo(r * .5, -r * 1.3, 0, 0); c.fill(); c.strokeStyle = '#a898c0'; c.lineWidth = Math.max(1, r * .07); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 2.2); c.stroke(); c.restore(); }
function kometa13(c, x, y, r, k, t, okien = 4) { const m = c.globalAlpha; for (let i = 0; i < 5; i++) { c.globalAlpha = m * (.5 - i * .09); prost(c, x - r * (3.2 + i * .9 + Math.sin(t * 6 + i) * .2), y - r * .5 + i * r * .2, r * 2.6, r * .16, 1, i % 2 ? '#ffffff' : k); } c.globalAlpha = m; prost(c, x - r * 2, y - r * .8, r * 3.6, r * 1.6, r * .7, k); prost(c, x - r * 2, y + r * .28, r * 3.6, r * .2, 1, '#fff4c8'); for (let i = 0; i < okien; i++) prost(c, x - r * 1.6 + i * r * .72, y - r * .46, r * .48, r * .56, r * .12, Math.sin(t * 2 + i * 2) > -.6 ? '#ffe9a0' : '#4a4488'); owal(c, x + r * 1.45, y, r * .28, r * .28, '#ffffff'); }
Object.assign(DRZEWA, {
  porcelana(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 3; waza13(c, x, y + 3, 62 + i * 18, ['#3f6fc0', '#c8506a', '#3f9f88'][i], t, x); c.strokeStyle = cn('#5f9f78'); c.lineWidth = 3; c.lineCap = 'round'; for (const s of [-1, 0, 1]) { const h = 62 + i * 18, q = Math.sin(t + s + x) * 3; c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + s * 8, y - h - 16, x + s * 19 + q, y - h - 28); c.stroke(); owal(c, x + s * 19 + q, y - h - 30, 7, 7, cn(['#ff9fb8', '#ffe08f', '#a8c8ff'][i])); } },
  kalamarze(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 2; if (i) kalamarz13(c, x, y + 3, 25, '#5f5fd0', t); else { for (let j = 0; j < 4; j++) prost(c, x - 30 + j % 2 * 6, y - 13 - j * 13, 58, 11, 2, cn(['#c86a5a', '#5a7fb8', '#d8a850', '#6a9f78'][j])); c.save(); c.translate(x, y - 56); c.rotate(Math.sin(t * .8 + x) * .05); prost(c, -22, -40, 44, 40, 2, cn('#fff8e4')); for (let j = 0; j < 4; j++) prost(c, -16, -32 + j * 8, 32 * Math.min(1, Math.max(.1, (t * .5 + x) % 5 - j)), 2.5, 1, '#3a3468'); c.restore(); } },
  peron(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 2; if (i) { prost(c, x - 3, y - 92, 6, 96, 1, cn('#c0b8e8')); owal(c, x, y - 96, 13, 13, '#fff0b0'); const m = c.globalAlpha; c.globalAlpha = m * .25; owal(c, x, y - 96, 34, 34, '#ffe08f'); c.globalAlpha = m; prost(c, x - 23, y - 68, 46, 16, 3, cn('#ff7f6f')); prost(c, x - 17, y - 62, 34, 4, 1, '#ffffff'); } else { for (const s of [-28, 20]) prost(c, x + s, y - 54, 7, 58, 1, cn('#6f68a8')); prost(c, x - 42, y - 64, 86, 12, 5, cn('#a8a0e0')); prost(c, x - 23, y - 19, 44, 6, 2, cn('#d8a060')); } },
});

// ---------- ryby, władcy, relikty ----------
[
  [[0, 'Spodeczek', 'plaszczka', 21, ['#ffffff', '#5f8fd0', '#e8b03a'], 'pas1', 'Bez filiżanki czuje się niekompletny.'], [1, 'Uszko', 'krab', 18, ['#f4f0e8', '#c8506a', '#e8b03a'], '', 'Odpadło w niedzielę. Radzi sobie samo.'], [2, 'Dzwonkówka', 'kula', 19, ['#fbfaf6', '#3f9f88', '#e8b03a'], 'kropki', 'Stuknij, a odpowie czystym tonem.'], [3, 'Szkliwica', 'wegorz', 13, ['#a8d0e8', '#ffffff', '#3f6fc0'], 'luski', 'Tak gładka, że nawet woda się ślizga.'], [4, 'Złoty Szew', 'miecz', 22, ['#ffffff', '#e8b03a', '#8898b8'], 'pasy', 'Najładniejszy tam, gdzie pękł.'], [6, 'Serwis po Prababci', 'zolwryba', 30, ['#fbfaf6', '#3f6fc0', '#e8b03a'], 'luski', 'Wyjmowany tylko od święta.']],
  [[0, 'Kleksik', 'kula', 17, ['#3a3a88', '#8f8fe0', '#0c0c28'], '', 'Miał być kropką.'], [1, 'Przecinek', 'wegorz', 12, ['#2c2850', '#c8c0f0', '#ff7f6f'], '', 'Każe ci chwilę poczekać, zawsze.'], [2, 'Bibuła', 'plaszczka', 24, ['#f8e0e8', '#ffffff', '#5f5fd0'], 'kropki', 'Wchłonęła już trzy tajemnice.'], [3, 'Stalówka', 'miecz', 21, ['#a8b0c8', '#ffffff', '#3a3a88'], 'pas1', 'Podpisuje się na każdej łodzi.'], [4, 'Sympatyczny Atrament', 'meduza', 29, ['#d8e8ff', '#ffffff', '#8f8fe0'], '', 'Widać go tylko wtedy, gdy cię polubi.'], [6, 'Ostatni Rozdział', 'kalmar', 31, ['#1c1a40', '#f0e2bc', '#ff7f6f'], 'blizny', 'Wie, jak to się skończy, i milczy.']],
  [[0, 'Bilecik', 'ryba', 18, ['#ffb0a0', '#fff4d8', '#4f4888'], 'pas1', 'Skasowany, ale jedzie dalej.'], [1, 'Zwrotnica', 'krab', 20, ['#a8a0e0', '#ffe08f', '#ff7f6f'], 'pasy', 'Lewo, prawo. Nigdy nie zapyta.'], [2, 'Iskra z Pantografu', 'meduza', 23, ['#ffe08f', '#ffffff', '#6f8fff'], '', 'Strzela, gdy pada pytanie o rozkład.'], [3, 'Konduktor Mgławic', 'latarnia', 28, ['#3a3470', '#ffe9a0', '#ff7f6f'], 'pasy', 'Prosi o bilety w czterech galaktykach.'], [4, 'Ogon Komety', 'wegorz', 14, ['#8fd0ff', '#ffffff', '#ffe08f'], 'luski', 'Reszta komety przyjedzie później.'], [6, 'Ostatni Kurs', 'rekin', 30, ['#241f58', '#ffe08f', '#8fd0ff'], 'pas1', 'Odjeżdża tylko raz. Zdążyłeś.']],
].forEach((l, i) => l.forEach(([r, n, s, h, c, p, d]) => nowaRyba('q' + (28 + i) + r, 28 + i, r, n, s, h, c, p, 0, d)));
[
  ['Hrabina Talerzowa', 'plaszczka', 36, ['#fbfaf6', '#3f6fc0', '#e8b03a'], 'luski', 'Nie znosi brzęku, więc robi go najwięcej.'],
  ['Mecenas Plama', 'kalmar', 34, ['#14123a', '#8f8fe0', '#f0e2bc'], 'kropki', 'Zostaje na wszystkim, czego dotknie.'],
  ['Zawiadowca Perygeusz', 'krab', 35, ['#4f4888', '#ffe08f', '#ff7f6f'], 'pas1', 'Macha chorągiewką i gasną gwiazdy.'],
].forEach(([n, s, h, c, p, d], i) => { const z = 28 + i, w = { id: 'w' + z, n, z, r: 5, s, h, c, p, d, kg: [180, 360] }; WLADCY.push(w); RYBA[w.id] = w; });
RELIKTY.push(['Złoty odprysk', 'Pasuje do pęknięcia, którego jeszcze nie ma.'], ['Niedokończony list', 'Zaczyna się od twojego imienia.'], ['Bilet w jedną stronę', 'Stacja końcowa zamazana kometowym pyłem.']);

// ---------- mutacje i pokazy ----------
[
  ['porcelanowa', 'Porcelanowa', 49, '#fbfaf6', '#5f8fd0', '#e8b03a'], ['atramentowa', 'Atramentowa', 50, '#1c1a48', '#8f8fe0', '#f0e2bc'], ['miedzygwiezdna', 'Międzygwiezdna', 52, '#6f8fff', '#ffffff', '#ffe08f'],
].forEach(([k, n, x, a, b, d]) => { MUTACJE[k] = { n, x, waga: 0, c: [a, b, d], tylko: '' }; PASYWY['m_' + k] = ['Własna mutacja: ' + n, v => `${v}% szans na mutację ${n} ×${x}, której nie daje zwykłe łowienie`]; });
const POKAZY16 = {
  zlotyszew: { n: 'Złoty szew', o: v => `co 6 s woda pęka jak talerz, a złoto skleja ją w 5 miejscach: 5 razy po +${v}% postępu`, co: 6, T: 2.4, kiedy: [.5, .8, 1.1, 1.4, 1.7], ps: v => v, wstrzas: .3, tx: 'SKLEJONE!', k: '#e8b03a', nuty: [1047, 1319, 1568] },
  kleks: { n: 'Wielki kleks', o: v => `co 6 s spada kropla atramentu, ryba gubi drogę na 1,5 s, a ty zyskujesz +${v}% postępu`, co: 6, T: 2.4, kiedy: [.7], ps: v => v, lod: 1.5, wstrzas: .5, tx: 'KLEKS!', k: '#8f8fe0', nuty: [196, 147, 98] },
  kurs: { n: 'Nocny kurs', o: v => `co 7 s przejeżdża kometa z 4 wagonami: 5 trafień po +${v}% postępu i hol 2,5× szybszy przez 2 s`, co: 7, T: 2.6, kiedy: [.8, 1, 1.2, 1.4, 1.6], ps: v => v, turbo: () => [2.5, 2], wstrzas: .4, tx: 'ODJAZD!', k: '#ffe08f', nuty: [523, 659, 988] },
};
for (const k in POKAZY16) { POKAZY[k] = POKAZY16[k]; PASYWY[k] = [POKAZY[k].n, POKAZY[k].o]; }
Object.assign(RYSUJ_POKAZ, {
  zlotyszew(c, u, t, e) {
    const q = u * 2.4, a = wjazd(u, .05, .85), R = 170 * Math.min(1, q * 3); c.globalAlpha = a * .3; owal(c, e.x, 8, R, R * .36, '#ffffff'); c.globalAlpha = a * .7; c.strokeStyle = '#5f8fd0'; c.lineWidth = 5; c.beginPath(); c.ellipse(e.x, 8, R * .84, R * .3, 0, 0, 7); c.stroke();
    for (let i = 0; i < 5; i++) { const A = i * 1.2566 + e.s * 6, p = [[e.x, 8]]; for (let j = 1; j < 5; j++) p.push([e.x + Math.cos(A + (losZ(e.s, i * 9 + j) - .5) * .5) * R * j / 4, 8 + Math.sin(A + (losZ(e.s, i * 9 + j) - .5) * .5) * R * .36 * j / 4]); c.globalAlpha = a; lamana(c, p, '#4a5a78', 4); const v = Math.max(0, Math.min(1, (q - .5 - i * .3) * 4)); if (!v) continue; const n = Math.max(2, Math.ceil(v * 5)); lamana(c, p.slice(0, n), '#fff0b0', 12); lamana(c, p.slice(0, n), '#e8b03a', 7); const w = q - .5 - i * .3; if (w < .4) { const [X, Y] = p[4]; c.globalAlpha = 1 - w / .4; for (let j = 0; j < 6; j++) gwiazda(c, X + Math.cos(j * 1.05) * w * 130, Y - w * 150 + Math.sin(j * 1.05) * w * 90, 11, '#ffe08f', t * 4, 4, .3); } }
  },
  kleks(c, u, t, e) {
    const q = u * 2.4; if (q < .7) { const p = q / .7, y = -330 + p * p * 330; c.globalAlpha = 1; owal(c, e.x, y, 24, 31, '#1c1a48'); wielokat(c, [[e.x - 16, y - 20], [e.x, y - 66], [e.x + 16, y - 20]], '#1c1a48'); owal(c, e.x - 8, y - 4, 5, 9, '#8f8fe0', .3); }
    else { const w = q - .7, v = Math.min(1, w * 5), z = Math.min(1, (1 - u) * 5); c.globalAlpha = z * .92; owal(c, e.x, 6, 92 * v, 34 * v, '#1c1a48'); for (let i = 0; i < 13; i++) { const A = i * .4833, d = (86 + losZ(e.s, i) * 80) * v, r = 8 + losZ(e.s, i + 20) * 15; owal(c, e.x + Math.cos(A) * d, 6 + Math.sin(A) * d * .42, r * v, r * .6 * v, '#1c1a48'); const l = w * (1.5 + losZ(e.s, i + 40)); if (l < 1) owal(c, e.x + Math.cos(A) * l * 200, -Math.sin(l * 3.14) * (90 + losZ(e.s, i + 60) * 100), 8 * (1 - l) + 2, 8 * (1 - l) + 2, i % 3 ? '#3a3a88' : '#8f8fe0'); } c.globalAlpha = z * .6; owal(c, e.x - 26, -3, 26 * v, 6 * v, '#8f8fe0'); }
  },
  kurs(c, u, t, e) {
    const q = u * 2.6, a = wjazd(u, .05, .92), X = e.x - 720 + q * 620, Y = -66; c.globalAlpha = a * .65; for (const y of [-34, -26]) prost(c, e.x - 440, y, 880, 3, 1, '#ffe08f'); for (let i = 0; i < 20; i++) prost(c, e.x - 436 + i * 45, -37, 6, 16, 1, '#a8a0e0');
    for (let i = 4; i >= 0; i--) { const x = X - i * 118; if (Math.abs(x - e.x) > 470) continue; c.globalAlpha = a; if (i) { prost(c, x - 48, Y - 25, 98, 50, 11, ['#6f8fff', '#ff7f6f', '#8f88c8', '#4fb8a8'][i - 1]); prost(c, x + 50, Y + 4, 22, 5, 1, '#ffffff'); for (let j = 0; j < 3; j++) prost(c, x - 37 + j * 28, Y - 15, 19, 19, 4, '#ffe9a0'); } else kometa13(c, x, Y, 30, '#ffb04f', t); }
    for (let i = 0; i < 5; i++) { const w = q - (.8 + i * .2); if (w < 0 || w > .35) continue; const v = 1 - w / .35; c.globalAlpha = v; c.strokeStyle = i % 2 ? '#ffe08f' : '#8fd0ff'; c.lineWidth = 9 * v; c.beginPath(); c.ellipse(e.x, 2, 26 + w * 360, 9 + w * 105, 0, 0, 7); c.stroke(); for (let j = 0; j < 5; j++) gwiazda(c, e.x + Math.cos(j * 1.25 + i) * w * 330, -Math.abs(Math.sin(j * 1.25 + i)) * w * 330, 12 * v, '#ffffff', t * 5, 4, .3); }
  },
});

// ---------- wędki ----------
const NR16 = WEDKI.length;
wyj('Klej Mistrza Naprawy', null, [], [6.85, 3.72, .212, .765, 99999], '#e8b03a', [['zlotyszew', 8], ['turbo', 105], ['m_porcelanowa', 14]], 'gwiazdy', 'Pęknięta w siedmiu miejscach i dumna z każdego.');
wyj('Wieczne Pióro', null, [], [6.88, 3.7, .213, .768, 99999], '#8f8fe0', [['kleks', 34], ['turbo', 105], ['m_atramentowa', 14]], '', 'Pisze po wodzie. Woda pamięta.');
wyj('Lizak Dyżurnego', null, [], [6.9, 3.75, .215, .77, 99999], '#ffe08f', [['kurs', 8], ['turbo', 110], ['m_miedzygwiezdna', 14]], 'gwiazdy', 'Zatrzymuje komety. Tramwaje już nie zawsze.');
wyj('Odłamek Słonia', null, [], [6.86, 3.72, .212, .766, 99999], '#a8c8f0', [['zlotyszew', 9], ['stopczas', 3], ['m_porcelanowa', 16]], '', 'Trofeum za Słonia ze Składu.');
wyj('Kręgosłup Molocha', null, [], [6.9, 3.74, .214, .77, 99999], '#c8a870', [['kleks', 38], ['tornado', 60], ['m_atramentowa', 16]], '', 'Trofeum za Mola Molocha.');
wyj('Zastawa Cesarzowej', 14000000000, [28], [6.99, 3.79, .2195, .779, 99999], '#dcecff', [['zlotyszew', 12], ['wieloryb', 10], ['turbo', 119], ['m_porcelanowa', 20]], 'gwiazdy', 'Myć tylko ręcznie. Najlepiej cudzą ręką.');
wyj('Autor Mórz', 18000000000, [29], [6.99, 3.79, .2197, .779, 99999], '#7f7fe8', [['kleks', 52], ['zorza', 3], ['turbo', 119], ['m_atramentowa', 20]], 'tecza', 'Każdy rzut to nowe zdanie.');
wyj('Kometa Numer Jeden', 25000000000, [30], [6.995, 3.795, .2198, .7795, 99999], '#ffd86f', [['kurs', 12], ['eskadra', 7], ['zorza', 3], ['turbo', 119], ['m_miedzygwiezdna', 20]], 'tecza', 'Kursuje raz na siedemdziesiąt pięć lat. Dziś.');
for (const k of ['porcelanowa', 'atramentowa', 'miedzygwiezdna']) MUTACJE[k].tylko = 'Tylko z wędkami: ' + WEDKI.filter(w => (w.pas || []).some(p => p[0] === 'm_' + k)).map(w => w.n).join(', ');
Object.assign(OZDOBY, {
  waza16(c, r, k, t) { waza13(c, 0, r * .8, r * 2.7, '#3f6fc0', t); const m = c.globalAlpha; for (let i = 0; i < 4; i++) { const q = Math.max(0, Math.sin(t * 2 + i * 1.6)); c.globalAlpha = m * q; gwiazda(c, Math.cos(i * 1.8) * r * 1.3, -r * .5 + Math.sin(i * 1.8) * r * 1.1, r * .36 * q, '#ffe08f', t, 4, .16); } c.globalAlpha = m; },
  kalamarz16(c, r, k, t) { kalamarz13(c, 0, r * .8, r * .95, k, t); const m = c.globalAlpha; for (let i = 0; i < 3; i++) { const u = (t * .6 + i / 3) % 1; c.globalAlpha = m * (1 - u); owal(c, (i - 1) * r * .8, r * .7 + u * r * 1.2, r * .13, r * .19, '#3a3a88'); } c.globalAlpha = m; },
  kometa16(c, r, k, t) { const m = c.globalAlpha; c.globalAlpha = m * .3; owal(c, 0, -r * .4, r * 1.8, r * 1.4, '#ffe08f'); c.globalAlpha = m; c.save(); c.translate(r * .2, -r * .4 + Math.sin(t * 2) * r * .15); c.rotate(-.25); kometa13(c, 0, 0, r * .62, k, t, 3); c.restore(); },
});
[['szklo', 'waza16', 19], ['kosc', 'kalamarz16', 19], ['gwiezdny', 'kometa16', 19], ['szklo', 'waza16', 19], ['bambus', 'kalamarz16', 19], ['zloto', 'waza16', 23], ['krolewski', 'kalamarz16', 23], ['tecza', 'kometa16', 24]].forEach((w, i) => { WYGLADY[NR16 + i] = [w[0], w[1], w[2], 4]; });
RELIKT_OZDOBA.push('waza16', 'kalamarz16', 'kometa16'); RELIKT_KOLOR.push('#e8b03a', '#8f8fe0', '#ffe08f');

// ---------- bestie ----------
[
  ['slon', 'Słoń ze Składu', 8, NR16 + 3, 'zolwryba', 40, ['#e8f0fa', '#3f6fc0', '#e8b03a'], 'luski', 'Wszedł po jedną filiżankę. Wyszedł przez ścianę.'],
  ['moloch', 'Mól Moloch', 8, NR16 + 4, 'wegorz', 22, ['#8f7048', '#f0e2bc', '#3a3468'], 'pasy', 'Zjadł trzy biblioteki i prosi o dokładkę.'],
].forEach(([id, n, od, w, s, h, c, p, d]) => { const b = { id: 'b-' + id, n, od, w, s, h, c, p, d, r: 5, wedka: w, z: 0, kg: [50000, 180000], bestia: true }; BESTIE.push(b); RYBA[b.id] = b; });

// ---------- wyprawy i fabuła ----------
WYPRAWY.push(
  { id: 'porcelana', n: 'Sklejone złotem', kto: 'Czapla', po: 8, po2: 'sloiki', w: NR16, kroki: [
    { tx: 'Porcelana nie wybacza szarpania. Pokaż, że umiesz delikatnie.', t: 'olb', cel: 80 }, { tx: 'Złoto na szwy samo się nie kupi.', t: 'daj', cel: 1500000000, otw: 28 }, { tx: 'Porcelanowe Ogrody są na mapie. Łokcie przy sobie.', t: 'strefa', z: 28, cel: 60 }] },
  { id: 'kalamarze', n: 'Nieskończona opowieść wydry', kto: 'Sowa', po: 8, po2: 'porcelana', w: NR16 + 1, kroki: [
    { tx: 'Dobra historia potrzebuje dziwnych bohaterów.', t: 'mut', cel: 100 }, { tx: 'I dwudziestu pięciu takich, w których nikt nie uwierzy.', t: 'rzad', r: 5, cel: 25, otw: 29 }, { tx: 'Morze Kałamarzy jest na mapie. Pisz wyraźnie.', t: 'strefa', z: 29, cel: 65 }] },
  { id: 'komety', n: 'Ostatnia kometa do domu', kto: 'Kapitan', po: 8, po2: 'kalamarze', w: NR16 + 2, kroki: [
    { tx: 'Kometa nie czeka. Łap szybko albo idź pieszo.', t: 'szybko', cel: 60 }, { tx: 'Bilet okresowy, cała galaktyka, bez zniżek.', t: 'daj', cel: 3000000000, otw: 30 }, { tx: 'Zajezdnia Komet jest na mapie. Proszę odsunąć się od krawędzi peronu.', t: 'strefa', z: 30, cel: 70 }] },
);
FABULA.push({ n: 'Rozkład jazdy gwiazd', kto: 'Kapitan', tx: 'Ktoś przestawił zwrotnice na niebie. Zbierz załogę i dużo ryb.', t: 'rzad', r: 5, cel: 60, nag: 2000000000 });
for (const [k, n] of [['atlas', RYBY.length], ['wladcy', 31], ['bestie', 15], ['relikty', 31], ['wyprawy', WYPRAWY.length], ['wedki', 184]]) OSIAGNIECIA.find(o => o[0] === k)[2].push(n);

// ---------- kompani i stroje ----------
Object.assign(KOMPANI, {
  filizek: { n: 'Filiżek', cena: 4000000000, p: ['podwoj', 26], k: ['#fbfaf6', '#3f6fc0', '#e8b03a'], d: 'Wiecznie letni. Nie lubi, gdy się nim miesza.' },
  kleksio: { n: 'Pan Kropka', cena: 7000000000, p: ['mut', 1.2], k: ['#24224f', '#8f8fe0', '#f0e2bc'], d: 'Kończy każde twoje zdanie.' },
  kometka: { n: 'Kometka Spóźnialska', cena: 12000000000, p: ['turbo', 100], k: ['#ffb04f', '#fff4c8', '#6f8fff'], d: 'Miała tu być siedemdziesiąt pięć lat temu.' },
});
{ const stary = rysujKompana, N = {
  filizek(c, a, b, d, t, o) { const h = -14 + o, m = c.globalAlpha; owal(c, 0, 1, 23, 5, d); owal(c, 0, 0, 21, 4, a); c.strokeStyle = a; c.lineWidth = 5; c.beginPath(); c.arc(-18, h, 7, 1.2, 5.2); c.stroke(); c.fillStyle = a; c.beginPath(); c.moveTo(-18, h - 12); c.lineTo(18, h - 12); c.quadraticCurveTo(16, h + 13, 6, h + 13); c.lineTo(-6, h + 13); c.quadraticCurveTo(-16, h + 13, -18, h - 12); c.fill(); owal(c, 0, h - 12, 18, 4.5, b); owal(c, 0, h - 11.4, 15, 3.2, '#c8803f'); lamana(c, [[-13, h - 7], [-8, h], [-10, h + 5], [-5, h + 11]], d, 1.8); for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; c.globalAlpha = m * Math.sin(u * 3.14) * .6; owal(c, (i - 1) * 7 + Math.sin(t * 2 + i) * 3, h - 18 - u * 20, 3 + u * 3, 4 + u * 3, '#ffffff'); } c.globalAlpha = m; owal(c, 12, h + 3, 2.8, 1.6, '#ff9fb0'); return [6, h - 2, 3]; },
  kleksio(c, a, b, d, t, o) { const h = -13 + o; for (let i = 0; i < 7; i++) { const A = 3.3 + i * .48, r = 16 + Math.sin(t * 3 + i * 2) * 3; owal(c, Math.cos(A) * r, h + 3 + Math.sin(A) * r * .8, 4.5, 4.5, a); } owal(c, 0, h + 1, 17, 14, a); owal(c, -7, h - 6, 4, 2.6, b, -.4); for (const x of [-8, 6]) owal(c, x, 0, 5, 2.4, a); c.save(); c.translate(-3, h - 13); c.rotate(-.16); prost(c, -12, -3, 24, 4, 2, d); prost(c, -8, -14, 16, 12, 2, d); prost(c, -8, -6, 16, 3, 0, b); c.restore(); owal(c, 6, h - 1, 5, 5.4, d); return [6.6, h - 1, 3]; },
  kometka(c, a, b, d, t, o) { const h = -32 + Math.sin(t * 2.6) * 6, m = c.globalAlpha; for (let i = 0; i < 4; i++) { const y = h - 8 + i * 5; c.globalAlpha = m * .75; wielokat(c, [[-4, y - 3], [-34 - Math.sin(t * 7 + i * 2) * 8 - i % 2 * 8, y + 1], [-4, y + 4]], i % 2 ? b : d); } c.globalAlpha = m * .3; owal(c, 2, h, 24, 22, a); c.globalAlpha = m; gwiazda(c, 2, h, 20, a, Math.sin(t * 2) * .2, 5, .62); owal(c, 2, h, 12.5, 12, a); owal(c, -2, h - 5, 4, 3, b); prost(c, 5, h + 7, 7, 1.6, 1, '#8a4a1f'); return [7, h - 1, 3.1]; },
  };
  rysujKompana = (c, id, x, y, kier, t, idzie) => { if (!N[id]) return stary(c, id, x, y, kier, t, idzie); const o = idzie ? -Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * .8; c.save(); c.translate(x, y); c.scale(kier, 1); const [a, b, r] = N[id](c, ...KOMPANI[id].k, t, o); owal(c, a, b, r * .92, t % 3.7 < .12 ? .4 : r, '#1a1412'); owal(c, a + .9, b - 1, r * .3, r * .3, '#fff'); c.restore(); }; }
Object.assign(STROJE, {
  dzbanek16: { n: 'Pokrywka z imbryka', cena: 2500000000, cz: 'dzbanek16', k: ['#fbfaf6', '#3f6fc0', '#e8b03a'], sz: ['#3f6fc0', '#ffffff'], d: 'Pod spodem zawsze coś paruje.' },
  czapka16: { n: 'Czapka zawiadowcy', cena: 8000000000, cz: 'czapka16', k: ['#3a3470', '#ff7f6f', '#ffe08f'], sz: ['#ff7f6f', '#3a3470'], d: 'Komety salutują pierwsze.' },
});
{ const stara = rysujCzapke, N = {
  dzbanek16(c, a, b, d, t) { const m = c.globalAlpha; owal(c, 2, -59, 23, 6, b); c.fillStyle = a; c.beginPath(); c.moveTo(-20, -60); c.quadraticCurveTo(-14, -80, 2, -80); c.quadraticCurveTo(18, -80, 24, -60); c.closePath(); c.fill(); for (let i = 0; i < 3; i++) owal(c, -8 + i * 10, -66, 2.8, 2.8, b); lamana(c, [[8, -79], [5, -73], [10, -68], [7, -61]], d, 1.8); owal(c, 2, -84, 5, 5, d); for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; c.globalAlpha = m * Math.sin(u * 3.14) * .55; owal(c, 2 + Math.sin(t * 2 + i * 2) * 6, -90 - u * 20, 3 + u * 3, 3 + u * 3, '#ffffff'); } c.globalAlpha = m; },
  czapka16(c, a, b, d, t) { c.fillStyle = a; c.beginPath(); c.moveTo(-20, -62); c.quadraticCurveTo(-26, -82, 2, -83); c.quadraticCurveTo(30, -82, 24, -62); c.closePath(); c.fill(); prost(c, -19, -66, 42, 7, 2, b); wielokat(c, [[8, -60], [36, -57], [33, -53], [8, -55]], '#1c1a40'); gwiazda(c, 5, -73, 7 + Math.sin(t * 3) * .8, d, t * .6, 5, .45); const u = (t * .4) % 1, m = c.globalAlpha; c.globalAlpha = m * Math.sin(u * 3.14); owal(c, 2 + Math.cos(u * 6.28) * 30, -80 + Math.sin(u * 6.28) * 7, 3, 3, d); c.globalAlpha = m; },
  };
  rysujCzapke = (c, t) => { const { cz, k } = STROJE[WYGLAD.id]; N[cz] ? N[cz](c, ...k, t) : stara(c, t); }; }

// ---------- łodzie ----------
LODZIE.push(
  { n: 'Filiżanka Pełnomorska', cena: 9000000000, v: 2100, k: '#fbfaf6', k2: '#3f6fc0', typ: 0, oz4: 'filizanka', fx: '#e8b03a', d: 'Nie przecieka. Najwyżej się przelewa.' },
  { n: 'Wagonik Linii Zero', cena: 20000000000, v: 2150, k: '#ff7f6f', k2: '#ffe9a0', typ: 0, oz4: 'wagonik', fx: '#ffe08f', d: 'Staje na żądanie. Czyje, nie wiadomo.' },
);
{ const stara = rysujLodz, O = {
  filizanka(c, w, t) { const m = c.globalAlpha; c.strokeStyle = '#fbfaf6'; c.lineWidth = 8; c.beginPath(); c.arc(-w - 3, -2, 13, 1.3, 5); c.stroke(); for (let i = 0; i < 5; i++) owal(c, -w + 24 + i * (w * 2 - 48) / 4, 4 + i % 2 * 4, 5, 5, '#3f6fc0'); lamana(c, [[w - 34, -8], [w - 26, 0], [w - 33, 7], [w - 24, 15]], '#e8b03a', 3); for (let i = 0; i < 4; i++) { const u = (t * .4 + i / 4) % 1; c.globalAlpha = m * Math.sin(u * 3.14) * .5; owal(c, w - 18 + Math.sin(t * 1.6 + i * 2) * 6, -18 - u * 42, 5 + u * 6, 6 + u * 6, '#ffffff'); } c.globalAlpha = m; },
  wagonik(c, w, t) { const m = c.globalAlpha; for (let i = 0; i < 4; i++) { c.globalAlpha = m * (.7 - i * .12); prost(c, -w - 30 - i * 13 - Math.sin(t * 7 + i * 2) * 6, -6 + i * 5, 34, 3.5, 1, i % 2 ? '#ffffff' : '#ffb04f'); } c.globalAlpha = m; for (let i = 0; i < 5; i++) prost(c, -w + 15 + i * (w * 2 - 40) / 5, -3, 14, 11, 3, Math.sin(t * 1.7 + i * 2) > -.7 ? '#ffe9a0' : '#2c2658'); prost(c, -w + 8, 12, w * 2 - 20, 3, 1, '#4f4888'); c.globalAlpha = m * .35; owal(c, w - 2, -8, 22, 22, '#fff0b0'); c.globalAlpha = m; owal(c, w - 2, -8, 7, 7, '#ffffff'); gwiazda(c, w - 2, -30, 9 + Math.sin(t * 3), '#ffe08f', t * .7, 5, .45); },
  };
  rysujLodz = (c, nr, x, y, kier, t, przod) => { stara(c, nr, x, y, kier, t, przod); const l = LODZIE[nr]; if (przod && l.oz4) { c.save(); c.translate(x, y); c.scale(kier, 1); O[l.oz4](c, l.typ > 1 ? 80 : 64, t); c.restore(); } }; }
OSIAGNIECIA.find(o => o[0] === 'lodzie')[2].push(27);

// ---------- wyprawa po skarby ----------
POKAZY.skrzynia = { n: 'Skrzynia z głębin', o: v => `co 6 s wynurza się skrzynia i strzela monetami: 4 trafienia po +${v}% postępu`, co: 6, T: 2.4, kiedy: [.8, 1.1, 1.4, 1.7], ps: v => v, wstrzas: .4, tx: 'SKARB!', k: '#ffc83d', nuty: [659, 880, 1175] };
PASYWY.skrzynia = [POKAZY.skrzynia.n, POKAZY.skrzynia.o];
RYSUJ_POKAZ.skrzynia = (c, u, t, e) => {
  const q = u * 2.4, a = wjazd(u, .05, .88), y = 40 - Math.min(1, q * 1.8) * 104 + Math.sin(t * 3) * 3, o = Math.max(0, Math.min(1, (q - .55) * 5)), x = e.x;
  c.globalAlpha = a * .35 * o; owal(c, x, y - 20, 150, 120, '#ffe08f'); c.globalAlpha = a;
  for (let i = 0; i < 28; i++) { const w = q - .75 - (i % 4) * .3; if (w < 0 || w > 1) continue; const k = -2.7 + losZ(e.s, i) * 2.2, d = 190 + losZ(e.s, i + 50) * 150; c.globalAlpha = a * (1 - w); owal(c, x + Math.cos(k) * d * w, y - 18 + Math.sin(k) * d * w + 210 * w * w, 9 * Math.abs(Math.cos(t * 7 + i)) + 2, 9, i % 3 ? '#ffc83d' : '#fff0b0'); }
  c.globalAlpha = a; prost(c, x - 58, y - 14, 116, 60, 8, '#8f5530'); prost(c, x - 58, y + 8, 116, 9, 0, '#e8b03a'); for (const s of [-48, 38]) prost(c, x + s, y - 14, 10, 60, 2, '#e8b03a');
  c.save(); c.translate(x - 58, y - 14); c.rotate(-o * .95); prost(c, 0, -32, 116, 32, 13, '#b0703c'); prost(c, 10, -32, 10, 32, 2, '#e8b03a'); prost(c, 96, -32, 10, 32, 2, '#e8b03a'); c.restore(); prost(c, x - 11, y - 8, 22, 24, 5, '#ffd86f'); owal(c, x, y + 2, 4, 5, '#6f4020');
};
const NR17 = WEDKI.length;
wyj('Klucz do Morza', null, [], [5.6, 3.1, .19, .7, 99999], '#ffc83d', [['skrzynia', 7], ['turbo', 70]], 'gwiazdy', 'Otwiera wszystko, co leży na dnie. Drzwi od domu nie.');
OZDOBY.klucz17 = (c, r, k, t) => { const y = Math.sin(t * 2) * r * .1; c.save(); c.translate(0, y - r * .3); c.strokeStyle = '#a8701c'; c.lineWidth = r * .52; c.beginPath(); c.arc(0, -r * .55, r * .55, 0, 7); c.stroke(); c.strokeStyle = k; c.lineWidth = r * .32; c.beginPath(); c.arc(0, -r * .55, r * .55, 0, 7); c.stroke(); prost(c, -r * .16, 0, r * .32, r * 1.5, r * .1, k); prost(c, 0, r * .85, r * .62, r * .24, r * .06, k); prost(c, 0, r * 1.22, r * .46, r * .24, r * .06, k); gwiazda(c, 0, -r * .55, r * .3, '#7fe0e8', t, 4, .4); c.restore(); };
WYGLADY[NR17] = ['zloto', 'klucz17', 17, 3];
WYPRAWY.push({ id: 'skarby', n: 'Kapitan bez mapy', kto: 'Kapitan', po: 6, w: NR17, kroki: [
  { tx: 'Miałem mapę. Zjadła ją ryba. Potem druga. Wyłów mi trzy skrzynie.', t: 'skarb', cel: 3 }, { tx: 'Świetnie! Teraz łopata, lina i drugie śniadanie.', t: 'daj', cel: 60000000 }, { tx: 'Zostało tylko dwanaście. Tak mi się zdaje, mapy nie mam.', t: 'skarb', cel: 12 }] });

// ---------- listy w butelkach: jedna historia po kolei ----------
const LISTY = [
  ['Do znalazcy', 'Jeśli to czytasz, butelka dopłynęła. Ja jeszcze nie. Mam na imię Rdest i szukam wyspy, której nie ma na mapie.'],
  ['Dzień trzeci', 'Skończyły się suchary. Mewa mówi, że to nie ona. Mewa ma okruszki na dziobie.'],
  ['Dzień dziewiąty', 'Widziałem latarnię, która świeciła do środka. Zapukałem. Ktoś zgasił światło i udawał, że go nie ma.'],
  ['Dzień dwudziesty', 'Złowiłem rybę, która miała w brzuchu mój poprzedni list. Odpisała na nim: „Nudne, dodaj smoka”.'],
  ['Dzień dwudziesty pierwszy', 'Smok. Naprawdę był smok. Mały, przeziębiony, pożyczył szalik.'],
  ['Dzień czterdziesty', 'Kompas pokazuje już tylko kolację. Płynę więc za kompasem.'],
  ['Dzień pięćdziesiąty', 'Śniło mi się, że wyspa też mnie szuka. Rano na piasku pokładu były ślady. Nie wożę piasku.'],
  ['Dzień siedemdziesiąty', 'Spotkałem Czaplę. Powiedziała, że wyspy nie znajduje się oczami, tylko cierpliwością. I że wiszę jej za herbatę.'],
  ['Dzień setny', 'Przestałem szukać. Zarzuciłem wędkę i po prostu siedziałem. Woda zrobiła się cicha, jakby słuchała.'],
  ['Dzień sto pierwszy', 'Jest! Wynurzyła się sama, z trawą, pomostem i jednym drzewem. Chyba była nieśmiała.'],
  ['Dzień dwusetny', 'Zbudowałem chatkę i postawiłem lampę. Przypływają inni. Nazwali to miejsce od mojego imienia, choć prosiłem o coś krótszego.'],
  ['Ostatni list', 'Jeśli stoisz teraz na Przystani Rdest, to już wiesz, jak się skończyło. Usiądź przy ognisku. Drugi kubek jest dla ciebie.'],
];

// ---------- ryby pogodowe na tajnych mapach: po jednej, każda czeka na swoją porę ----------
[
  [9, 3, 'Szeptucha Nocna', 'meduza', 22, ['#5a5f9f', '#d8dcff', '#ffd0f0'], '', 'noc', 'Mówi tak cicho, że trzeba się domyślać.'],
  [10, 3, 'Odbijka', 'plaszczka', 23, ['#c8e0f0', '#ffffff', '#9f8fd8'], 'pas1', 'deszcz', 'W kałużach widzi same krewne.'],
  [11, 3, 'Gasiświatło', 'latarnia', 24, ['#1f3a30', '#c8ff8f', '#fff4b0'], 'kropki', 'noc', 'Zawsze wychodzi ostatni i gasi za wszystkimi.'],
  [12, 3, 'Zaginka', 'wegorz', 13, ['#a8483f', '#ffe8c0', '#e0b04f'], 'pasy', 'mgla', 'Pamięta stronę, zapomniała książkę.'],
  [13, 3, 'Lukrecjusz', 'kula', 20, ['#ffc0d8', '#ffffff', '#8fe0d0'], 'kropki', 'snieg', 'Myśli, że śnieg to cukier puder. Nikt go nie poprawia.'],
  [14, 3, 'Rozbitek', 'rekin', 25, ['#4f5f78', '#c8d8e8', '#ff9f6f'], 'blizny', 'burza', 'Czeka na ratunek i odmawia wejścia na pokład.'],
  [15, 3, 'Fusik', 'ryba', 19, ['#7f5a38', '#e8d0a0', '#8fbf6f'], 'kropki', 'mgla', 'Wróży z siebie. Zawsze dobrze.'],
  [16, 3, 'Kwadransik', 'krab', 20, ['#b8883f', '#fff0c0', '#5f8fa0'], '', 'dzien', 'Spóźnia się dokładnie o piętnaście minut.'],
  [17, 3, 'Podmuchacz', 'kula', 22, ['#a8d8f0', '#ffffff', '#ffb86f'], 'pas1', 'wiatr', 'Nadyma się i leci tam, gdzie wieje.'],
  [18, 3, 'Pierzynek', 'zolwryba', 23, ['#6f5fa8', '#d8c8ff', '#ffe8a0'], 'luski', 'noc', 'Złowiony, przewraca się na drugi bok.'],
  [19, 3, 'Zwarcik', 'miecz', 19, ['#ff4fa0', '#5fffe8', '#2a1f50'], 'pasy', 'burza', 'Miga na trzy, świeci na cztery.'],
  [20, 3, 'Sprężynek', 'wegorz', 14, ['#ffcf4f', '#ff6f5f', '#5fa8ff'], 'pasy', 'dzien', 'Nakręcony od rana.'],
  [21, 3, 'Wirogłów', 'kalmar', 24, ['#3f6f88', '#c8f0f0', '#ffd07f'], '', 'burza', 'Kręci mu się w głowie, więc kręci i resztą.'],
  [22, 3, 'Rosnik', 'ryba', 20, ['#4f9f6f', '#d8ffc8', '#ff9fc8'], 'luski', 'deszcz', 'Podlany podwaja humor.'],
  [23, 3, 'Chórzystka', 'meduza', 23, ['#ff8f8f', '#fff0e8', '#ffd86f'], '', 'tecza', 'Każdy kolor śpiewa innym głosem.'],
  [24, 3, 'Ostrożnik', 'krab', 21, ['#5f5878', '#d8d0f0', '#ff8f5f'], 'blizny', 'zacmienie', 'Stoi tyłem do krawędzi i udaje, że jej nie ma.'],
  [25, 3, 'Ogonek Latawca', 'plaszczka', 24, ['#ff7f5f', '#ffe08f', '#5fc8d8'], 'pasy', 'wiatr', 'Reszta latawca odleciała we wtorek.'],
  [26, 3, 'Żywiczek', 'kula', 19, ['#e89a2f', '#ffe8a0', '#7f4a1f'], '', 'zlota', 'W środku ma komara. Komar nie narzeka.'],
  [27, 3, 'Zakrętka', 'zolwryba', 21, ['#d85f5f', '#ffffff', '#a8d8b8'], 'pas1', 'deszcz', 'Pasuje do każdego słoika oprócz twojego.'],
  [28, 3, 'Spękanka', 'miecz', 22, ['#f0f4fa', '#3f6fc0', '#e8b03a'], 'luski', 'snieg', 'Na mrozie dostaje nowych wzorów.'],
  [29, 3, 'Dopisek', 'kalmar', 21, ['#2c2850', '#d8d0ff', '#ffcf6f'], 'kropki', 'przyplyw', 'Zawsze ma coś do dodania na dole strony.'],
  [30, 3, 'Spóźniona Iskra', 'latarnia', 26, ['#3a3470', '#ffe08f', '#8fd0ff'], '', 'meteory', 'Miała spaść wczoraj. Przeprasza.'],
].forEach(([z, r, n, s, h, c, p, w, d]) => nowaRyba('t' + z, z, r, n, s, h, c, p, w, d));

// ---------- wyprawa po ryby pogodowe z tajnych map (krok „gatunki”) ----------
const pogodoweTajne = atlas => RYBY.filter(r => r.z >= TAJNE && r.w && atlas[r.id]).length;
POKAZY.czterypogody = { n: 'Cztery pogody naraz', o: v => `co 7 s nad wodą przechodzą słońce, deszcz, burza i śnieg: 4 trafienia po +${v}% postępu, a śnieg zatrzymuje rybę na 1 s`, co: 7, T: 2.8, kiedy: [.5, 1.1, 1.7, 2.2], ps: v => v, lod: 1, wstrzas: .4, tx: 'CO ZA POGODA!', k: '#8fd8ff', nuty: [523, 622, 784, 1047] };
PASYWY.czterypogody = [POKAZY.czterypogody.n, POKAZY.czterypogody.o];
RYSUJ_POKAZ.czterypogody = (c, u, t, e) => {
  const q = u * 2.8, a = wjazd(u, .06, .9);
  for (let i = 0; i < 4; i++) {
    const w = q - i * .58, x = e.x - 225 + i * 150, m = a * Math.max(0, Math.min(1, w * 4)); if (!m) continue; const y = -190 + (1 - Math.min(1, w * 3)) * -60;
    c.globalAlpha = m;
    if (!i) { c.save(); c.translate(x, y); c.rotate(t * .6); for (let j = 0; j < 10; j++) { c.rotate(.6283); wielokat(c, [[34, -7], [58, 0], [34, 7]], '#ffc83d'); } c.restore(); owal(c, x, y, 30, 30, '#ffe08f'); c.globalAlpha = m * .22; wielokat(c, [[x - 24, y + 20], [x + 24, y + 20], [x + 66, 6], [x - 66, 6]], '#ffe9a0'); continue; }
    const k = ['', '#c8d8e8', '#5f6488', '#eef6ff'][i]; for (const [dx, dy, r] of [[-26, 4, 22], [0, -10, 30], [28, 3, 23]]) owal(c, x + dx, y + dy, r, r * .82, k); prost(c, x - 44, y + 4, 92, 18, 9, k);
    if (i === 1) for (let j = 0; j < 12; j++) { const s = (t * 1.7 + losZ(e.s, j)) % 1; c.globalAlpha = m * .8; prost(c, x - 40 + j * 7.4, y + 26 + s * 150, 2.6, 15, 1, '#8fd0ff'); }
    if (i === 2 && Math.sin(t * 17 + e.s) > -.4) { const p = [[x + 4, y + 20], [x - 14, y + 74], [x + 9, y + 82], [x - 8, 2]]; lamana(c, p, '#ffe88f', 11); lamana(c, p, '#ffffff', 4); }
    if (i === 3) for (let j = 0; j < 12; j++) { const s = (t * .55 + losZ(e.s, j + 40)) % 1; c.globalAlpha = m * (1 - s * .4); gwiazda(c, x - 42 + j * 7.6 + Math.sin(t * 2 + j) * 7, y + 26 + s * 155, 6, '#ffffff', t + j, 6, .4); }
  }
};
const NR18 = WEDKI.length;
wyj('Barometr', null, [], [6.4, 3.5, .204, .74, 99999], '#8fd8ff', [['czterypogody', 8], ['turbo', 90]], 'gwiazdy', 'Zawsze pokazuje pogodę. Nie zawsze dzisiejszą.');
OZDOBY.barometr18 = (c, r, k, t) => { c.save(); c.translate(0, -r * .25); owal(c, 0, 0, r * 1.12, r * 1.12, '#8a5a30'); owal(c, 0, 0, r * .92, r * .92, '#fff8e4'); for (let i = 0; i < 4; i++) { c.fillStyle = ['#ffc83d', '#8fd0ff', '#5f6488', '#dcecff'][i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * .8, i * 1.571 + .05, i * 1.571 + 1.52); c.fill(); } owal(c, 0, 0, r * .42, r * .42, '#fff8e4'); c.save(); c.rotate(Math.sin(t * .9) * 2.4); wielokat(c, [[-r * .08, 0], [0, -r * .78], [r * .08, 0]], '#d84f4f'); c.restore(); owal(c, 0, 0, r * .13, r * .13, '#3a2c1c'); c.restore(); };
WYGLADY[NR18] = ['metal', 'barometr18', 16, 3];
WYPRAWY.push({ id: 'prognoza', n: 'Prognoza na wczoraj', kto: 'Sowa', po: 8, w: NR18, kroki: [
  { tx: 'Moja prognoza zawsze się sprawdza, tylko dzień później. Przynieś dowody z tajnych map.', t: 'gatunki', cel: 5 }, { tx: 'Potrzebny nowy deszczomierz. Stary zardzewiał od deszczu.', t: 'daj', cel: 400000000 }, { tx: 'Jeszcze kilka gatunków i ogłoszę, co było w zeszły czwartek.', t: 'gatunki', cel: 14 }] });

// ---------- mapa 31: Strych Świata ----------
STREFY.push({ n: 'Strych Świata', baza: 470000, dno: 540, woda: ['#a8805a', '#3a2438'], piach: '#8f6a4a', gory: '#6a4a48', fl: 1, nieb: '#e8b888', godz: 17.6, pog: 'slonce', bon: { mut: 3, cena: 1.9 }, sila: 9, opis: 'Tu trafia wszystko, co ktoś kiedyś zgubił. Skarpetki też.', od: 107000, do: 110000 });
WYSPY.push(nowaWyspa('Wyspa Zgubionych Kluczy', 107000, 'strych', ['skup', 'sklep', 'mistrz']));
KOLORY_WYSP.strych = ['#c89868', '#8a5a3c', '#4a2f34'];
function kufer14(c, x, y, w, k, t, s = 0) { const h = w * .5, o = .12 + .1 * Math.max(0, Math.sin(t * .9 + s)), m = c.globalAlpha; prost(c, x - w / 2, y - h, w, h, w * .06, k); c.globalAlpha = m * .8; prost(c, x - w * .46, y - h - w * o * .5, w * .92, w * .1, 2, '#ffe9a0'); c.globalAlpha = m; c.save(); c.translate(x - w / 2, y - h); c.rotate(-o); prost(c, 0, -w * .24, w, w * .24, [w * .12, w * .12, 0, 0], k); prost(c, 0, -w * .05, w, w * .05, 1, '#e8b85a'); c.restore(); for (const q of [-.36, .28]) prost(c, x + w * q, y - h, w * .08, h, 1, '#e8b85a'); prost(c, x - w * .06, y - h * .86, w * .12, w * .13, 2, '#ffe08f'); }
function klucz14(c, x, y, r, k, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = k; c.lineWidth = r * .34; c.beginPath(); c.arc(0, -r * 1.2, r * .62, 0, 7); c.stroke(); prost(c, -r * .17, -r * .6, r * .34, r * 2.1, 1, k); prost(c, 0, r * .75, r * .62, r * .26, 1, k); prost(c, 0, r * 1.22, r * .5, r * .26, 1, k); c.restore(); }
DRZEWA.strych = (c, x, y, cn, t) => { const i = Math.abs(Math.round(x / 128)) % 3;
  if (!i) { kufer14(c, x, y + 3, 72, cn('#8a4a4f'), t, x); kufer14(c, x + 4, y - 48, 48, cn('#4f7a78'), t, x + 2); }
  else if (i === 1) { prost(c, x - 3, y - 84, 6, 88, 1, cn('#6a4634')); prost(c, x - 18, y - 2, 36, 6, 3, cn('#6a4634')); wielokat(c, [[x - 15, y - 112], [x + 15, y - 112], [x + 29, y - 78], [x - 29, y - 78]], '#ffd890'); const m = c.globalAlpha; c.globalAlpha = m * .2; owal(c, x, y - 88, 52, 46, '#ffe08f'); c.globalAlpha = m; }
  else { prost(c, x - 34, y - 92, 68, 96, 5, cn('#7a5038')); for (let j = 0; j < 3; j++) { prost(c, x - 28, y - 84 + j * 29, 56, 23, 2, cn('#a8744c')); owal(c, x, y - 72 + j * 29, 3.5, 3.5, '#ffe08f'); } klucz14(c, x + 14, y - 112 + Math.sin(t * 1.4 + x) * 4, 8, '#ffd24f', Math.sin(t + x) * .4); } };
[[0, 'Skarpeta Lewa', 'wegorz', 15, ['#d86a6a', '#fff0d8', '#5a7fb8'], 'pasy', 'Prawej nie widziała od prania.'], [1, 'Parasolnica', 'meduza', 23, ['#4f6f9f', '#c8d8e8', '#e8b85a'], 'pas1', 'Zostawiona w tramwaju, trzy razy.'], [2, 'Guzikowiec', 'kula', 18, ['#e8c878', '#7a5038', '#d86a6a'], 'kropki', 'Zawsze o jeden za mało.'], [3, 'Pilotka', 'miecz', 20, ['#4a4a5a', '#d8d8e0', '#ff6f5f'], 'kropki', 'Była między poduszkami.'], [4, 'Okularnica Dziadka', 'plaszczka', 26, ['#b89068', '#fff4d8', '#5fa8a0'], 'luski', 'Szukał jej, mając ją na nosie.'], [6, 'Niedziela z Dzieciństwa', 'zolwryba', 31, ['#ffd890', '#fff8e8', '#ff9f7f'], 'luski', 'Pachnie ciastem i trwa trochę dłużej niż inne dni.']].forEach(([r, n, s, h, c, p, d]) => nowaRyba('q31' + r, 31, r, n, s, h, c, p, 0, d));
{ const w = { id: 'w31', n: 'Baron Naftalin', z: 31, r: 5, s: 'latarnia', h: 36, c: ['#6a4a78', '#e8d8f0', '#ffd24f'], p: 'pasy', d: 'Pilnuje cudzych rzeczy i nikomu nie oddaje.', kg: [185, 370] }; WLADCY.push(w); RYBA.w31 = w; }
RELIKTY.push(['Klucz bez zamka', 'Pasuje do drzwi, które ktoś dopiero zbuduje.']);
MUTACJE.odnaleziona = { n: 'Odnaleziona', x: 53, waga: 0, c: ['#ffd890', '#a8744c', '#fff4d8'], tylko: '' };
PASYWY.m_odnaleziona = ['Własna mutacja: Odnaleziona', v => `${v}% szans na mutację Odnaleziona ×53, której nie daje zwykłe łowienie`];
POKAZY.przeprowadzka = { n: 'Wielka przeprowadzka', o: v => `co 8 s z nieba spada pięć kufrów: każdy daje +${v}% postępu, a ostatni ogłusza rybę na 1 s`, co: 8, T: 2.9, kiedy: [.6, 1, 1.4, 1.8, 2.3], ps: v => v, lod: 1, wstrzas: .5, tx: 'UWAGA, SZKŁO!', k: '#ffd890', nuty: [392, 440, 523, 587, 784] };
PASYWY.przeprowadzka = [POKAZY.przeprowadzka.n, POKAZY.przeprowadzka.o];
RYSUJ_POKAZ.przeprowadzka = (c, u, t, e) => {
  const q = u * 2.9, a = wjazd(u, .05, .9), kol = ['#8a4a4f', '#4f7a78', '#a8744c', '#5a5f98', '#b87a3a'];
  for (let i = 0; i < 5; i++) {
    const kiedy = [.6, 1, 1.4, 1.8, 2.3][i], w = q - kiedy + .5; if (w < 0) continue; const s = Math.min(1, w / .5), x = e.x + (i === 4 ? 0 : -150 + i * 100), y = -330 + 330 * s * s, od = Math.max(0, w - .5), r = i === 4 ? 104 : 66;
    c.save(); c.globalAlpha = a; c.translate(x, y - Math.abs(Math.sin(Math.min(od * 6, 3.14))) * 14); c.rotate((1 - s) * (i % 2 ? .7 : -.7)); kufer14(c, 0, 0, r, kol[i], t, i); c.restore();
    if (od > 0 && od < .7) for (let j = 0; j < 7; j++) { const g = od / .7, f = losZ(e.s, i * 9 + j) * 3.14; c.globalAlpha = a * (1 - g); if (j % 2) klucz14(c, x + Math.cos(f) * 95 * g, -30 - Math.sin(f) * 115 * g, 7, '#ffd24f', f + t * 5); else owal(c, x + Math.cos(f) * 80 * g, -8 - Math.sin(f) * 34 * g, 15 * (1 - g * .5), 11 * (1 - g * .5), '#e8d0b0'); }
  } c.globalAlpha = 1;
};
const NR19 = WEDKI.length;
wyj('Klucz do Strychu', null, [], [6.92, 3.76, .216, .772, 99999], '#ffd890', [['przeprowadzka', 9], ['m_odnaleziona', 20], ['turbo', 95]], 'gwiazdy', 'Otwiera wszystko oprócz tego, co akurat trzeba.');
RELIKT_OZDOBA.push('klucz19'); RELIKT_KOLOR.push('#ffd890');
OZDOBY.klucz19 = (c, r, k, t) => { c.save(); c.rotate(Math.sin(t * 1.3) * .22); owal(c, 0, 0, r * 1.15, r * 1.15, 'rgba(255,216,144,.22)'); klucz14(c, 0, 0, r * .62, '#b87a3a'); klucz14(c, -r * .05, -r * .05, r * .6, '#ffd24f'); owal(c, 0, -r * .77, r * .16, r * .16, '#d86a6a'); c.restore(); };
WYGLADY[NR19] = ['zloto', 'klucz19', 21, 4];
WYPRAWY.push({ id: 'strych', n: 'Gdzie ja to położyłem', kto: 'Czapla', po: 8, po2: 'komety', w: NR19, kroki: [
  { tx: 'Zgubiłam klucz do strychu. Szukaj tam, gdzie ktoś już coś zakopał.', t: 'skarb', cel: 3 }, { tx: 'Ślusarz chce zapłaty z góry. I z dołu też.', t: 'daj', cel: 4000000000, otw: 31 }, { tx: 'Strych Świata jest na mapie. Uważaj na głowę, belki są niskie.', t: 'strefa', z: 31, cel: 75 }] });
nowaRyba('t31', 31, 4, 'Kurzyca Domowa', 'plaszczka', 25, ['#c8b8a8', '#fff4e4', '#d89a6a'], 'kropki', 'wiatr', 'Przy każdym przeciągu przeprowadza się pod inną szafę.');

// ---------- bestia 16: Szafa, Która Chodzi (własny kształt „szafa”) ----------
{ const stara = rysujRybe; rysujRybe = function (c, f, ...r) {
  if (f.s !== 'szafa') return stara.call(this, c, f, ...r);
  const [x, y, dl, t = 0, o = {}] = r, m = o.mut && MUTACJE[o.mut], [g, b, w] = m ? m.c : f.c, cien = o.cien, K = k => cien ? (typeof cien === 'string' ? cien : '#0a2430') : k, o1 = .5 + .5 * Math.sin(t * 2.4);
  c.save(); c.translate(x, y); c.scale(dl / 110 * (o.lustro ? -1 : 1), dl / 110); c.rotate((o.obrot || 0) + Math.sin(t * 1.6) * .04); if (m && m.a) c.globalAlpha *= m.a;
  for (const [X, q] of [[-36, 0], [-14, 2], [12, 1], [34, 3]]) { c.save(); c.translate(X, 34); c.rotate(Math.sin(t * 5 + q * 1.6) * .4); prost(c, -4, -2, 8, 17, 3, K(w)); owal(c, 3, 15, 8, 4, K(w)); c.restore(); }
  prost(c, -47, -42, 94, 78, 7, K(g)); prost(c, -52, -50, 104, 12, 5, K(w)); if (!cien) { prost(c, -40, -34, 80, 62, 4, '#1c1220'); for (let i = 0; i < 6; i++) { wielokat(c, [[-36 + i * 12, -34], [-25 + i * 12, -34], [-30.5 + i * 12, -23]], '#fff8e8'); wielokat(c, [[-36 + i * 12, 28], [-25 + i * 12, 28], [-30.5 + i * 12, 17]], '#fff8e8'); }
    owal(c, -13, -5, 9, 9 * (Math.sin(t * .9) > -.94 ? 1 : .15), '#ffe08f'); owal(c, 15, -5, 9, 9 * (Math.sin(t * .9) > -.94 ? 1 : .15), '#ffe08f'); owal(c, -10, -5, 3.6, 4.6, '#1c1220'); owal(c, 18, -5, 3.6, 4.6, '#1c1220'); }
  for (const s of [-1, 1]) { const sz = 40 * (1 - o1 * .72); prost(c, s < 0 ? -40 - (40 - sz) * .25 : 40 - sz + (40 - sz) * .25, -36, sz, 66, 3, K(b)); if (!cien) owal(c, s * (40 - sz + 5), -2, 2.8, 2.8, '#ffd24f'); }
  c.restore();
}; }
const NR20 = WEDKI.length;
wyj('Wieszak z Szafy', null, [], [6.94, 3.77, .216, .773, 99999], '#d89a6a', [['przeprowadzka', 10], ['m_odnaleziona', 22], ['stopczas', 3]], '', 'Trofeum za Szafę, Która Chodzi. Płaszcza nie oddała.');
OZDOBY.wieszak20 = (c, r, k, t) => { c.save(); c.rotate(Math.sin(t * 1.5) * .18); c.strokeStyle = '#ffd24f'; c.lineWidth = r * .16; c.lineCap = 'round'; c.beginPath(); c.arc(0, -r * .72, r * .26, 3.3, 7.6); c.lineTo(0, -r * .3); c.stroke(); c.strokeStyle = '#8a5a3c'; c.lineWidth = r * .24; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-r, r * .35); c.lineTo(0, -r * .3); c.lineTo(r, r * .35); c.closePath(); c.stroke(); wielokat(c, [[-r * .2, r * .46], [r * .2, r * .46], [r * .26, r * 1.02], [-r * .26, r * 1.02]], k); c.restore(); };
WYGLADY[NR20] = ['bambus', 'wieszak20', 19, 4];
{ const b = { id: 'b-szafa', n: 'Szafa, Która Chodzi', od: 8, w: NR20, s: 'szafa', h: 40, c: ['#8a5a3c', '#a8744c', '#4a2f34'], p: '', d: 'W środku jest zima, trzy płaszcze i ktoś, kto prosi o ciszę.', r: 5, wedka: NR20, z: 0, kg: [50000, 180000], bestia: true }; BESTIE.push(b); RYBA[b.id] = b; }

// ---------- kompanka ze Strychu Świata ----------
KOMPANI.naparstka = { n: 'Myszka Naparstka', cena: 9000000000, p: ['podwoj', 28], k: ['#b8a898', '#f0b8b8', '#c8d0dc'], d: 'Pilnuje zgubionych guzików i pamięta, od czego który był.' };
{ const stary = rysujKompana; rysujKompana = (c, id, x, y, kier, t, idzie) => {
  if (id !== 'naparstka') return stary(c, id, x, y, kier, t, idzie);
  const [a, b, d] = KOMPANI.naparstka.k, h = -12 + (idzie ? -Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * .8), n = Math.sin(t * 11) * (idzie ? 4 : 0);
  c.save(); c.translate(x, y); c.scale(kier, 1); c.lineCap = 'round'; c.strokeStyle = b; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-12, h + 6); c.quadraticCurveTo(-28, h + 9, -27, h - 7 + Math.sin(t * 3) * 4); c.stroke();
  for (const s of [-1, 1]) owal(c, s * 6 + s * n, -1, 5, 2.6, b); owal(c, 0, h + 2, 14, 11.5, a); owal(c, 2, h + 5, 8.5, 7.5, '#f4ece0');
  owal(c, 5, h - 12, 11.5, 10, a); for (const [X, r] of [[-5, 7.4], [13, 6.6]]) { owal(c, X, h - 20, r, r, a); owal(c, X, h - 20, r * .6, r * .6, b); }
  c.save(); c.translate(4, h - 21); c.rotate(-.1 + Math.sin(t * 2) * .04); wielokat(c, [[-8, 1], [8, 1], [6, -12], [-6, -12]], d); owal(c, 0, -12, 6, 2.4, '#e4eaf2'); prost(c, -9.5, -1, 19, 3.6, 1.6, '#9aa6b8'); for (let i = 0; i < 6; i++) owal(c, -4.5 + i % 3 * 4.5, -4.5 - Math.floor(i / 3) * 3.6, .9, .9, '#8894a8'); c.restore();
  owal(c, 16, h - 9, 2, 1.7, '#d86a7a'); c.strokeStyle = '#8a7a6c'; c.lineWidth = .8; c.beginPath(); for (const q of [-2, 1.5]) { c.moveTo(13, h - 8); c.lineTo(22, h - 8 + q * 1.6); } c.stroke();
  c.save(); c.translate(13, h + 3); c.rotate(.5 + Math.sin(t * 2.2) * .12); prost(c, -.9, -25, 1.8, 29, .9, '#dfe6f0'); owal(c, 0, 4, 2.2, 3.4, '#d8a040'); c.restore(); owal(c, 12, h + 3, 3.4, 3, a);
  owal(c, 9, h - 13, 2.6, t % 3.7 < .12 ? .4 : 2.9, '#1a1412'); owal(c, 9.9, h - 14, .9, .9, '#fff'); c.restore();
}; }

// ---------- łódź ze Strychu Świata ----------
LODZIE.push({ n: 'Pływająca Komoda', cena: 14000000000, v: 2125, k: '#a8744c', k2: '#ffd890', typ: 0, oz5: 'komoda', fx: '#ffd890', d: 'Trzy szuflady ładowni. W środkowej ktoś mieszka.' });
{ const stara = rysujLodz, O = {
  komoda(c, w, t) {
    for (let i = 0; i < 3; i++) { const x = -w * .74 + i * w * .5, o = 2 + 3 * Math.max(0, Math.sin(t * 1.5 + i * 2.1)); prost(c, x - 1, -13, w * .44 + 2, 17, 2, '#4a2f34'); if (i === 1) { c.save(); c.translate(x + w * .3, -12); c.rotate(.2 + Math.sin(t * 2.2) * .12); prost(c, -3.5, -9, 7, 12, 3, '#d86a6a'); prost(c, -3.5, -6, 7, 2.4, 0, '#fff0d8'); c.restore(); } prost(c, x, -12 + o, w * .44, 15, 2, '#c08a5a'); prost(c, x + 3, -9 + o, w * .44 - 6, 9, 1.5, '#a8744c'); owal(c, x + w * .22, -4.5 + o, 2.4, 2.4, '#ffd24f'); }
    const X = -w * .84, m = c.globalAlpha; prost(c, X - 1.5, -46, 3, 34, 1, '#6a4634'); c.globalAlpha = m * (.2 + .05 * Math.sin(t * 3)); owal(c, X, -48, 30, 27, '#ffe08f'); c.globalAlpha = m; wielokat(c, [[X - 7, -62], [X + 7, -62], [X + 14, -43], [X - 14, -43]], '#ffd890'); prost(c, X - 14, -45, 28, 2.6, 1, '#d86a6a');
  } };
  rysujLodz = (c, nr, x, y, kier, t, przod) => { stara(c, nr, x, y, kier, t, przod); const l = LODZIE[nr]; if (przod && l.oz5) { c.save(); c.translate(x, y); c.scale(kier, 1); O[l.oz5](c, 64, t); c.restore(); } }; }

// ---------- Gablota Zgub: rzeczy wyławiane na Strychu Świata; bez nagród, więc kontrola ich nie liczy ----------
const ZGUBY = [
  ["Druga rękawiczka", "Czeka na pierwszą od czterech zim."],
  ["Parasol bez deszczu", "Otwarty ostatnio w bardzo słoneczny wtorek."],
  ["Kostka domina", "Same szóstki. Reszta kompletu się obraziła."],
  ["Klucz do pamiętnika", "Pamiętnik dawno się otworzył. Ze starości."],
  ["Bilet do kina", "Rząd siódmy, miejsce obok kogoś ważnego."],
  ["Ołówek po dziadku", "Zostały dwa centymetry i wszystkie dobre pomysły."],
  ["Szklana kulka", "W środku widać lato, jeśli przymknąć jedno oko."],
  ["Guzik od płaszcza", "Płaszcz twierdzi, że nigdy go nie było."],
  ["Pocztówka bez adresu", "„Tu jest pięknie”. Nikt nie wie gdzie."],
  ["Budzik, który odpuścił", "Zatrzymał się o siódmej i od tej pory wszyscy śpią."],
  ["Latarka na jedną noc", "Świeci tylko wtedy, gdy ktoś opowiada historię."],
  ["Pudełko po wszystkim", "Puste, a i tak nikt nie umie go wyrzucić."],
];

// ---------- strój ze Strychu Świata ----------
STROJE.szperacz = { n: 'Szperacz Strychowy', cena: 5000000000, cz: 'szperacz', k: ['#7a5038', '#d86a6a', '#ffd890'], sz: ['#d86a6a', '#fff0d8'], d: 'Latarka świeci dokładnie tam, gdzie tego nie ma.' };
{ const stara = rysujCzapke; rysujCzapke = (c, t) => {
  const { cz, k } = STROJE[WYGLAD.id]; if (cz !== 'szperacz') return stara(c, t); const [a, b, d] = k, m = c.globalAlpha;
  c.globalAlpha = m * (.2 + .05 * Math.sin(t * 5)); wielokat(c, [[25, -69], [96, -90], [96, -44]], d); c.globalAlpha = m;
  c.fillStyle = a; c.beginPath(); c.moveTo(-20, -60); c.quadraticCurveTo(-22, -84, 2, -84); c.quadraticCurveTo(26, -84, 24, -60); c.closePath(); c.fill();
  prost(c, -22, -66, 48, 9, 4, b); for (let i = 0; i < 6; i++) prost(c, -17 + i * 7.4, -65, 2, 7, 1, '#ffffff44'); prost(c, -13, -79, 11, 10, 2, '#4f7a78'); lamana(c, [[-13, -74], [-2, -74]], '#fff0d8', 1.2); owal(c, 1, -86, 5.5, 5.5, b);
  prost(c, 13, -74, 13, 10, 3, '#3a3a44'); owal(c, 26, -69, 3.4, 5.4, '#fff6d0'); c.save(); c.translate(-21, -58); c.rotate(Math.sin(t * 2.4) * .3); prost(c, -.6, 0, 1.2, 8, 0, '#fff0d8'); klucz14(c, 0, 15, 4.4, '#ffd24f'); c.restore();
}; }

// ---------- Album Zwierzaków: gatunki do pogłaskania na wyspach (klucze jak w ZYCIE w gra.js) ----------
const ALBUM_ZW = {
  krab: ["Krab", "Chodzi bokiem, żeby nikt nie wiedział, dokąd naprawdę idzie."],
  pingwin: ["Pingwin", "Szalik zrobił sam. Tak przynajmniej twierdzi."],
  mysz: ["Mysz", "Zna każdą dziurę w podłodze i każdy okruszek z imienia."],
  kot: ["Kot", "Pozwolił się pogłaskać. To on tu decyduje."],
  slimak: ["Ślimak", "Nigdzie się nie spieszy i zawsze jest już w domu."],
  ptaszek: ["Ptaszek", "Nakręcany kluczykiem. Kto go nakręca, nie wiadomo."],
  salamandra: ["Salamandra", "Ciepła jak kaloryfer i dwa razy milsza."],
  jez: ["Jeż", "Nosi jabłko na zapas. Nikt nie widział, żeby je zjadł."],
  golab: ["Gołąb pocztowy", "Zna wszystkie adresy, tylko nie umie czytać."],
};

// ---------- pogoda Bańkowa bryza: ryby i mutacja, które biorą tylko wtedy ----------
POGODY.banki = { n: 'Bańkowa bryza', waga: 6, szcz: .3, tempo: 1.2, cena: 1.15 };
WARUNKI.banki = 'w bańkowej bryzie';
[
  ['w10', 0, 2, 'Mydlik', 'kula', 20, ['#bfe8ff', '#ffd0f0', '#ffffff'], '', 'banki', 'Śliski z natury i bardzo z tego dumny.'],
  ['w11', 3, 3, 'Pianogrzbiet', 'zolwryba', 23, ['#8fd8e8', '#ffffff', '#ffb0d8'], 'kropki', 'banki', 'Nosi na plecach całą kąpiel.'],
  ['w12', 7, 4, 'Cesarz Baniek', 'plaszczka', 27, ['#a88ff0', '#d8fff4', '#ffb8e8'], 'pas1', 'banki', 'Rządzi, dopóki ktoś nie pęknie ze śmiechu.'],
].forEach(q => nowaRyba(...q));
MUTACJE.bankowa = { n: 'Bańkowa', x: 9, waga: 25, c: ['#a8e8ff', '#ffc8f0', '#ffffff'], w: 'banki' };

// ---------- wędka, pokaz i wyprawa do Bańkowej bryzy ----------
POKAZY.mydlana = { n: 'Bańka na rybę', o: v => `co 7 s wielka bańka łapie rybę, unosi ją i pęka: 3 trafienia po +${v}% postępu, a ryba stoi przez 2 s`, co: 7, T: 3, kiedy: [.7, 1.4, 2.2], ps: v => v, lod: 2, wstrzas: .3, tx: 'PYK!', k: '#e0b8ff', nuty: [523, 659, 880, 1175] };
PASYWY.mydlana = [POKAZY.mydlana.n, POKAZY.mydlana.o];
RYSUJ_POKAZ.mydlana = (c, u, t, e) => {
  const q = u * 3, a = wjazd(u, .06, .92), K = ['#9fe8ff', '#ffb8ec', '#fff0a8', '#b8ffd8'], w = q - 2.2, y = 6 - 130 * Math.min(1, q / 2.2) ** 1.6, R = 74 * Math.min(1, q / .7) * (1 + Math.sin(t * 7) * .03); c.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const v = (q * .45 + losZ(e.s, i)) % 1, r = 5 + losZ(e.s, i + 20) * 11; c.globalAlpha = a * Math.sin(v * 3.14) * .8; c.strokeStyle = K[i % 4]; c.lineWidth = 2; c.beginPath(); c.arc(e.x + (losZ(e.s, i + 40) - .5) * 300 + Math.sin(t * 2 + i) * 8, 30 - v * 210, r, 0, 6.29); c.stroke(); }
  if (w < 0) {
    c.globalAlpha = a * .16; owal(c, e.x, y, R, R, '#ffffff'); c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.beginPath(); c.arc(e.x, y, R, 0, 6.29); c.stroke();
    for (let i = 0; i < 4; i++) { c.globalAlpha = a * .7; c.strokeStyle = K[i]; c.lineWidth = 9; c.beginPath(); c.arc(e.x, y, R * .9, t * 1.4 + i * 1.57, t * 1.4 + i * 1.57 + 1.2); c.stroke(); }
    c.globalAlpha = a * .95; owal(c, e.x - R * .42, y - R * .46, R * .2, R * .11, '#ffffff', -.7);
  } else { const v = Math.max(0, 1 - w / .8); c.globalAlpha = a * v; c.strokeStyle = '#ffffff'; c.lineWidth = 9 * v; c.beginPath(); c.arc(e.x, y, 74 + w * 300, 0, 6.29); c.stroke(); for (let i = 0; i < 30; i++) { const A = i * .2094, d = 74 + w * (150 + losZ(e.s, i + 60) * 220); owal(c, e.x + Math.cos(A) * d, y + Math.sin(A) * d + w * w * 160, 6 * v, 6 * v, K[i % 4]); } }
  for (const h of [.7, 1.4]) { const z = q - h; if (z < 0 || z > .4) continue; c.globalAlpha = a * (1 - z / .4); c.strokeStyle = '#e0b8ff'; c.lineWidth = 7 * (1 - z / .4); c.beginPath(); c.arc(e.x, y, R + z * 170, 0, 6.29); c.stroke(); }
};
PASYWY.m_bankowa = ['Własna mutacja: ' + MUTACJE.bankowa.n, v => `${v}% szans na mutację ${MUTACJE.bankowa.n} ×${MUTACJE.bankowa.x} w każdą pogodę`];
const NR21 = WEDKI.length;
wyj('Wielka Słomka', null, [], [6, 3.42, .193, .7, 99999], '#e0b8ff', [['mydlana', 10], ['turbo', 80], ['m_bankowa', 12]], 'gwiazdy', 'Dmuchasz z jednej strony, ryba dziwi się z drugiej.');
OZDOBY.slomka21 = (c, r, k, t) => { const m = c.globalAlpha, y = -r * .8, K = ['#9fe8ff', '#ffb8ec', '#fff0a8', '#b8ffd8']; c.lineCap = 'round'; c.strokeStyle = k; c.lineWidth = r * .24; c.beginPath(); c.arc(0, y, r * .95, 0, 6.29); c.stroke(); c.globalAlpha = m * .3; owal(c, 0, y, r * .85, r * .85, '#e8fbff'); for (let i = 0; i < 4; i++) { c.globalAlpha = m * .8; c.strokeStyle = K[i]; c.lineWidth = r * .12; c.beginPath(); c.arc(0, y, r * .66, t + i * 1.57, t + i * 1.57 + 1.1); c.stroke(); } for (let i = 0; i < 4; i++) { const u = (t * .35 + i / 4) % 1, R = r * (.18 + u * .32); c.globalAlpha = m * Math.sin(u * 3.14); c.strokeStyle = K[i]; c.lineWidth = r * .08; c.beginPath(); c.arc(Math.sin(t + i * 2) * r * .6, y - r - u * r * 1.9, R, 0, 6.29); c.stroke(); } c.globalAlpha = m; };
WYGLADY[NR21] = ['szklo', 'slomka21', 18, 4];
WYPRAWY.push({ id: 'mydlo', n: 'Kto dmucha te bańki', kto: 'Bóbr', po: 7, w: NR21, kroki: [
  { tx: 'Wyprałem ogon i od tej pory wszędzie lecą bańki. Sprawdź, co na to ryby.', t: 'pog', p: 'banki', cel: 12 }, { tx: 'Bańki lubią delikatnych. Żadnego szarpania.', t: 'czysto', cel: 45 }, { tx: 'Został mi cały kawałek mydła. Szkoda zmarnować.', t: 'pog', p: 'banki', cel: 25 }] });

// ---------- styl lustrzany: ryba robi odwrotnie niż pole, a środek lustra powoli wędruje (ruch w nowyRuch w gra.js) ----------
STYLE.lustrzana = { n: 'lustrzana', d: 'Robi wszystko odwrotnie niż ty. Spotkacie się w połowie drogi.' };
const LUSTRZANE = new Set(['w11', 'm153', 'm162', 'm182', 'q294', 'q303', 'q313', 't28', 't30']);
{ const stara = stylRyby; stylRyby = f => LUSTRZANE.has(f.id) ? 'lustrzana' : stara(f); }

// ---------- kompan do Bańkowej bryzy ----------
KOMPANI.mydelek = { n: 'Mydełek', cena: 2500000000, p: ['turbo', 85], k: ['#f0b8d8', '#ffe4f2', '#9fe8ff'], d: 'Z każdą kąpielą trochę mniejszy, ale charakter ma wielki.' };
{ const stary = rysujKompana; rysujKompana = (c, id, x, y, kier, t, idzie) => {
  if (id !== 'mydelek') return stary(c, id, x, y, kier, t, idzie);
  const [a, b, d] = KOMPANI.mydelek.k, m = c.globalAlpha, s = idzie ? Math.abs(Math.sin(t * 10)) : .5 + Math.sin(t * 2.4) * .08, K = [d, '#ffb8ec', '#fff0a8'];
  c.save(); c.translate(x, y); c.scale(kier, 1); c.lineCap = 'round';
  c.globalAlpha = m * .35; owal(c, 0, 0, 20 + s * 3, 3.4, '#ffffff'); c.globalAlpha = m;
  c.save(); c.translate(0, idzie ? -s * 5 : 0); c.rotate(idzie ? Math.sin(t * 10) * .07 : 0); c.scale(1, .94 + s * .1);
  prost(c, -17, -21, 34, 20, 8, a); prost(c, -13, -18.5, 26, 11, 5, b); owal(c, -9, -5, 3.6, 1.8, '#ffffff', -.2);
  for (const [X, Y, r] of [[-11, -22, 5], [-4, -25, 6.4], [4, -24, 5.6], [10, -21.5, 4.2], [0, -30, 4.4]]) owal(c, X, Y + Math.sin(t * 2 + X) * .7, r, r, '#ffffff');
  const mruga = t % 3.9 < .12; for (const X of [2, 11]) { owal(c, X, -13, 2.3, mruga ? .4 : 2.7, '#1a1412'); if (!mruga) owal(c, X + .8, -14, .8, .8, '#ffffff'); }
  c.strokeStyle = '#8a4a68'; c.lineWidth = 1.4; c.beginPath(); c.arc(6.5, -9.5, 2.4, .3, 2.84); c.stroke(); for (const X of [-2, 15]) owal(c, X, -9.5, 2, 1.3, '#ff8fb8'); c.restore();
  for (let i = 0; i < 4; i++) { const u = (t * .32 + i / 4) % 1, r = 2.4 + (i % 3) * 1.3 + u * 2.4, X = -6 + i * 5 + Math.sin(t * 1.7 + i * 2) * 6, Y = -32 - u * 34; c.globalAlpha = m * Math.sin(u * 3.14); c.strokeStyle = K[i % 3]; c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y, r, 0, 6.29); c.stroke(); owal(c, X - r * .35, Y - r * .4, r * .24, r * .18, '#ffffff'); }
  c.restore();
}; }

// ---------- mapa 32: Zatoka Spóźnionych Listów ----------
STREFY.push({ n: 'Zatoka Spóźnionych Listów', baza: 530000, dno: 500, woda: ['#5f9fb0', '#1f2f58'], piach: '#c8a878', gory: '#7f8fb0', fl: 1, nieb: '#ffd0b0', godz: 7.4, pog: 'chmury', bon: { xp: 2.5, cena: 1.9 }, sila: 9, opis: 'Każdy list w końcu dochodzi. Niektóre po stu latach.', od: 110500, do: 113500 });
WYSPY.push(nowaWyspa('Wyspa Listonosza', 110500, 'poczta', ['skup', 'sklep', 'mistrz']));
KOLORY_WYSP.poczta = ['#8fb87a', '#c89a68', '#6a4a40'];
function koperta21(c, x, y, w, a = 0, k = '#fff6e0', p = '#d8483f') { const h = w * .64; c.save(); c.translate(x, y); c.rotate(a); prost(c, -w / 2, -h / 2, w, h, w * .05, k); lamana(c, [[-w * .48, -h * .44], [0, h * .1], [w * .48, -h * .44]], '#c8a880', Math.max(1, w * .035)); owal(c, 0, h * .08, w * .1, w * .1, p); c.restore(); }
DRZEWA.poczta = (c, x, y, cn, t) => { const i = Math.abs(Math.round(x / 128)) % 3;
  if (!i) { prost(c, x - 4, y - 48, 8, 52, 1, cn('#5a4038')); prost(c, x - 25, y - 92, 50, 48, [24, 24, 4, 4], cn('#d8483f')); prost(c, x - 16, y - 74, 32, 5, 2, cn('#5a1f20')); prost(c, x + 25, y - 86, 4, 24, 1, cn('#ffd24f')); prost(c, x + 25, y - 86, 14, 9, 1, cn('#ffd24f')); koperta21(c, x - 2, y - 80 + Math.sin(t * 2 + x) * 3, 25, -.12, cn('#fff6e0')); }
  else if (i === 1) { for (const [X, Y, w, h, k] of [[-31, -36, 62, 39, '#b8854f'], [-23, -66, 44, 30, '#cfa068'], [-12, -88, 28, 22, '#a8743f']]) { prost(c, x + X, y + Y, w, h, 3, cn(k)); prost(c, x + X + w * .44, y + Y, w * .12, h, 0, cn('#5f8fb8')); prost(c, x + X, y + Y + h * .42, w, h * .14, 0, cn('#5f8fb8')); } }
  else { prost(c, x - 3, y - 104, 6, 108, 1, cn('#6a4a40')); lamana(c, [[x - 42, y - 88], [x, y - 100], [x + 42, y - 88]], cn('#6a4a40'), 3); for (let j = 0; j < 4; j++) koperta21(c, x - 36 + j * 24, y - 74 - (j === 1 || j === 2 ? 6 : 0) + Math.sin(t * 1.6 + j + x) * 2, 20, Math.sin(t * 1.8 + j * 1.3 + x) * .22, cn(['#fff6e0', '#ffd8d0', '#d8ecff', '#fff0b8'][j])); } };
[[0, 'Znaczkówka', 'ryba', 16, ['#e8685f', '#fff6e0', '#5f8fb8'], 'pasy', 'Trzyma się mocno, dopóki nie zmoknie. Czyli krótko.'], [1, 'Pocztówka z Wakacji', 'plaszczka', 21, ['#5fb8d8', '#ffe8a8', '#e8685f'], 'pas1', 'Pogoda piękna, jedzenie dobre, wracam w niedzielę.'], [2, 'Awizówka', 'kula', 19, ['#ffe07a', '#fffaf0', '#8a6a4a'], 'kropki', 'Była u ciebie, ale akurat spałeś.'], [3, 'Paczkomiecz', 'miecz', 22, ['#b8854f', '#f0d8b0', '#5f8fb8'], 'pas1', 'Uwaga, ostre. Tą stroną do góry.'], [4, 'Gołąb Morski', 'wegorz', 19, ['#8f9fb8', '#f4f8ff', '#ff9f8f'], 'luski', 'Zna każdy adres, ale lata wpław.'], [6, 'List do Samego Siebie', 'zolwryba', 31, ['#fff0d0', '#d8483f', '#ffd24f'], 'kropki', 'Napisany dawno temu. Wszystko się zgadza.']].forEach(([r, n, s, h, c, p, d]) => nowaRyba('q32' + r, 32, r, n, s, h, c, p, 0, d));
nowaRyba('t32', 32, 4, 'Mokry Polecony', 'kalmar', 23, ['#4f7fa8', '#fff6e0', '#d8483f'], 'pasy', 'przyplyw', 'Odbiór tylko za podpisem i tylko przy świecącej wodzie.');
{ const w = { id: 'w32', n: 'Naczelnik Awizo', z: 32, r: 5, s: 'kalmar', h: 37, c: ['#2f4f88', '#ffe0a8', '#d8483f'], p: 'pas1', d: 'Okienko zamyka dokładnie wtedy, gdy podchodzisz.', kg: [190, 380] }; WLADCY.push(w); RYBA.w32 = w; }
RELIKTY.push(['Stempel bez daty', 'Przybity gdziekolwiek, zawsze pokazuje dzisiaj.']);
RELIKT_OZDOBA.push('stempel21'); RELIKT_KOLOR.push('#d8483f');
OZDOBY.stempel21 = (c, r, k, t) => { const h = Math.max(0, Math.sin(t * 2.2)) * r * .28; c.save(); c.translate(0, -r * .45); owal(c, 0, r * 1.02, r * .95, r * .2, 'rgba(216,72,63,.45)'); c.translate(0, -h); prost(c, -r * .8, r * .55, r * 1.6, r * .4, r * .08, '#d8483f'); prost(c, -r * .62, r * .2, r * 1.24, r * .4, r * .12, '#8a5a3a'); prost(c, -r * .2, -r * .5, r * .4, r * .8, r * .1, '#a8743f'); owal(c, 0, -r * .66, r * .42, r * .38, '#c89058'); owal(c, -r * .12, -r * .76, r * .12, r * .08, '#ffe8c8'); c.restore(); };
MUTACJE.stemplowana = { n: 'Stemplowana', x: 54, waga: 0, c: ['#d8483f', '#fff6e0', '#2f4f88'], tylko: '' };
PASYWY.m_stemplowana = ['Własna mutacja: Stemplowana', v => `${v}% szans na mutację Stemplowana ×54, której nie daje zwykłe łowienie`];
POKAZY.ekspres = { n: 'Przesyłka ekspresowa', o: v => `co 8 s cztery listy trafiają prosto w rybę, a na koniec spada wielki stempel: 5 trafień po +${v}% postępu i postój na 1 s`, co: 8, T: 3, kiedy: [.6, .9, 1.2, 1.5, 2.2], ps: v => v, lod: 1, wstrzas: .5, tx: 'DORĘCZONO!', k: '#ff8f7f', nuty: [440, 554, 659, 880, 330] };
PASYWY.ekspres = [POKAZY.ekspres.n, POKAZY.ekspres.o];
RYSUJ_POKAZ.ekspres = (c, u, t, e) => {
  const q = u * 3, a = wjazd(u, .05, .9), K = ['#fff6e0', '#ffd8d0', '#d8ecff', '#fff0b8'];
  for (let i = 0; i < 4; i++) { const p = (q - POKAZY.ekspres.kiedy[i] + .6) / .6; if (p < 0) continue; const s = i % 2 ? 1 : -1, d = Math.min(1, p), X = e.x + s * (1 - d) * 330, Y = -10 - (1 - d) * (110 + i * 34) - Math.sin(d * 3.14) * 60;
    if (p < 1) { for (let j = 1; j < 5; j++) { c.globalAlpha = a * (.3 - j * .05); prost(c, X + s * j * 17 - 7, Y - j * 5, 14, 3, 1, '#ffffff'); } c.globalAlpha = a; koperta21(c, X, Y, 54, -s * (1 - d) * .8 + Math.sin(t * 14 + i) * .1, K[i]); }
    else if (p < 2) { const v = p - 1; for (let j = 0; j < 7; j++) { const A = losZ(e.s, i * 8 + j) * 6.28; c.globalAlpha = a * (1 - v); koperta21(c, e.x + Math.cos(A) * v * 120, -10 + Math.sin(A) * v * 70 - v * 30, 13, A + t * 4, K[j % 4]); } } }
  const w = q - 2.2, y = w < 0 ? -300 + 300 * Math.max(0, (w + .4) / .4) ** 3 : -Math.max(0, w - .3) * 150;
  if (w > -.4) { c.save(); c.globalAlpha = a; c.translate(e.x, y); prost(c, -66, -24, 132, 26, 5, '#d8483f'); prost(c, -52, -50, 104, 30, 9, '#8a5a3a'); prost(c, -14, -112, 28, 68, 7, '#a8743f'); owal(c, 0, -124, 34, 29, '#c89058'); owal(c, -10, -133, 9, 5, '#ffe8c8'); c.restore(); }
  if (w > 0) { const v = Math.max(0, 1 - w / .8); c.globalAlpha = a * v; c.strokeStyle = '#d8483f'; for (const r of [70, 54]) { c.lineWidth = 6 * v + 1; c.beginPath(); c.ellipse(e.x, 4, r + w * 190, (r + w * 190) * .3, 0, 0, 6.29); c.stroke(); } } c.globalAlpha = 1;
};
const NR22 = WEDKI.length;
wyj('Pióro Listonosza', null, [], [6.94, 3.77, .217, .774, 99999], '#ff8f7f', [['ekspres', 10], ['m_stemplowana', 20], ['turbo', 98]], 'gwiazdy', 'Pisze do ryb. Ryby odpisują przynętą.');
MUTACJE.stemplowana.tylko = 'Tylko z wędką: Pióro Listonosza';
OZDOBY.pioro21 = (c, r, k, t) => { c.save(); c.rotate(Math.sin(t * 1.5) * .12); c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(0, r * .7); c.quadraticCurveTo(-r * 1.1, -r * .6, r * .3, -r * 2.3); c.quadraticCurveTo(r * 1.1, -r * .8, 0, r * .7); c.fill(); c.fillStyle = '#a8c0e0'; c.beginPath(); c.moveTo(0, r * .7); c.quadraticCurveTo(r * 1.1, -r * .8, r * .3, -r * 2.3); c.quadraticCurveTo(r * .3, -r * .8, 0, r * .7); c.fill(); lamana(c, [[0, r * .9], [r * .1, -r * .6], [r * .3, -r * 2]], '#d8483f', r * .12); c.restore(); for (let i = 0; i < 2; i++) { const A = t * 1.3 + i * 3.14; koperta21(c, Math.cos(A) * r * 1.5, -r * .6 + Math.sin(A) * r * .5, r * .75, Math.sin(t * 2 + i) * .3); } };
WYGLADY[NR22] = ['zloto', 'pioro21', 19, 4];
WYPRAWY.push({ id: 'poczta', n: 'List, który nie doszedł', kto: 'Sowa', po: 8, po2: 'strych', w: NR22, kroki: [
  { tx: 'Czekam na list od stu lat. Wiatr na pewno wie, gdzie go zaniósł.', t: 'pog', p: 'wiatr', cel: 25 }, { tx: 'Znaczek podrożał. Trochę bardzo.', t: 'daj', cel: 5000000000, otw: 32 }, { tx: 'Zatoka Spóźnionych Listów jest na mapie. Mój ma niebieską kopertę. Albo miał.', t: 'strefa', z: 32, cel: 75 }] });

// ---------- bestia 17: Paczka Bez Adresu (własny kształt „paczka”) ----------
{ const stara = rysujRybe; rysujRybe = function (c, f, ...r) {
  if (f.s !== 'paczka') return stara.call(this, c, f, ...r);
  const [x, y, dl, t = 0, o = {}] = r, m = o.mut && MUTACJE[o.mut], [g, b, w] = m ? m.c : f.c, cien = o.cien, K = k => cien ? (typeof cien === 'string' ? cien : '#0a2430') : k, klapa = .25 + .2 * Math.sin(t * 2.1);
  c.save(); c.translate(x, y); c.scale(dl / 110 * (o.lustro ? -1 : 1), dl / 110); c.rotate((o.obrot || 0) + Math.sin(t * 1.4) * .05); if (m && m.a) c.globalAlpha *= m.a; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const X = -34 + i * 17, q = Math.sin(t * 3 + i * 1.3) * 11; c.strokeStyle = K(w); c.lineWidth = 8 - Math.abs(i - 2); c.beginPath(); c.moveTo(X, 30); c.bezierCurveTo(X - q, 44, X + q, 52, X + q * 1.3 - 6, 63); c.stroke(); if (!cien) for (let j = 0; j < 2; j++) owal(c, X + (j ? q * .3 : -q * .2), 40 + j * 9, 1.6, 1.6, '#ffe8f0'); }
  for (const s of [-1, 1]) { c.save(); c.translate(s * 46, -30); c.rotate(s * klapa); prost(c, s < 0 ? -4 : -36, -8, 40, 9, 2, K(b)); c.restore(); }
  prost(c, -47, -32, 94, 66, 5, K(g));
  if (!cien) { prost(c, -47, 20, 94, 14, 4, 'rgba(60,30,20,.18)'); prost(c, -5, -32, 10, 66, 0, b); prost(c, -47, -4, 94, 7, 0, b); prost(c, -41, 8, 27, 18, 2, '#fff6e0'); lamana(c, [[-37, 14], [-20, 14]], '#c8a880', 2); lamana(c, [[-37, 20], [-27, 20]], '#c8a880', 2); prost(c, -40, -26, 13, 15, 1, '#d8483f'); owal(c, -33.5, -18.5, 3.6, 3.6, '#fff6e0'); }
  if (!cien) { const mr = Math.sin(t * .8) > -.95 ? 1 : .12; owal(c, 25, -15, 15, 12.5, '#24161c'); owal(c, 25, -15, 11, 10 * mr, '#fff4c8'); owal(c, 28 + Math.sin(t * .7) * 2, -15, 4.6, 6.4 * mr, '#24161c'); owal(c, 30, -18, 1.6, 1.6 * mr, '#ffffff'); }
  c.restore();
}; }
const NR23 = WEDKI.length;
wyj('Sznurek od Paczki', null, [], [6.95, 3.775, .217, .774, 99999], '#d8a860', [['ekspres', 11], ['m_stemplowana', 22], ['stopczas', 3]], '', 'Trofeum za Paczkę Bez Adresu. Nadawca nadal nieznany.');
MUTACJE.stemplowana.tylko = 'Tylko z wędkami: Pióro Listonosza, Sznurek od Paczki';
OZDOBY.kokarda23 = (c, r, k, t) => { const q = 1 + Math.sin(t * 2.4) * .06; c.save(); c.translate(0, -r * .5); prost(c, -r * .85, -r * .3, r * 1.7, r * 1.3, r * .12, '#b8854f'); prost(c, -r * .13, -r * .3, r * .26, r * 1.3, 0, '#d8483f'); prost(c, -r * .85, r * .22, r * 1.7, r * .24, 0, '#d8483f'); for (const s of [-1, 1]) { owal(c, s * r * .5 * q, -r * .58, r * .5 * q, r * .3, '#e8685f', s * -.35); owal(c, s * r * .5 * q, -r * .58, r * .24, r * .12, '#8a2a28', s * -.35); lamana(c, [[0, -r * .5], [s * r * .42, -r * .02 + Math.sin(t * 3 + s) * r * .08]], '#e8685f', r * .16); } owal(c, 0, -r * .56, r * .2, r * .2, '#ffd24f'); c.restore(); };
WYGLADY[NR23] = ['bambus', 'kokarda23', 19, 4];
{ const b = { id: 'b-paczka', n: 'Paczka Bez Adresu', od: 8, w: NR23, s: 'paczka', h: 40, c: ['#c8925a', '#5f8fb8', '#b86a98'], p: '', d: 'Ostrożnie, zawartość patrzy.', r: 5, wedka: NR23, z: 0, kg: [55000, 190000], bestia: true }; BESTIE.push(b); RYBA[b.id] = b; }

// ---------- kompan z Zatoki Spóźnionych Listów ----------
KOMPANI.polecony = { n: 'Ślimak Polecony', cena: 12000000000, p: ['podwoj', 30], k: ['#e8c89a', '#d8483f', '#fff6e0'], d: 'Najwolniejsza poczta świata, ale jeszcze nic nie zgubił.' };
{ const stary = rysujKompana; rysujKompana = (c, id, x, y, kier, t, idzie) => {
  if (id !== 'polecony') return stary(c, id, x, y, kier, t, idzie);
  const [a, b, d] = KOMPANI.polecony.k, s = idzie ? Math.sin(t * 9) : Math.sin(t * 2) * .25, mruga = t % 4.1 < .12;
  c.save(); c.translate(x, y); c.scale(kier, 1); c.lineCap = 'round';
  prost(c, -21 - s * 2, -7, 42 + s * 4, 7, 3.5, a); owal(c, 15 + s * 2, -11, 7, 9, a);
  for (const [X, q] of [[12, 0], [19, 1.4]]) { const ox = X + s * 2 + Math.sin(t * 2.2 + q) * 1.6, oy = -29 + Math.sin(t * 1.8 + q); c.strokeStyle = a; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X + s * 2, -16); c.lineTo(ox, oy); c.stroke(); owal(c, ox, oy, 3.4, mruga ? .7 : 3.6, '#ffffff'); if (!mruga) owal(c, ox + .9, oy, 1.6, 2, '#1a1412'); }
  c.strokeStyle = '#8a5a3c'; c.lineWidth = 1.3; c.beginPath(); c.arc(17 + s * 2, -10, 2.6, .3, 2.5); c.stroke();
  koperta21(c, -6, -33 + Math.sin(t * 2.4) * 1.2, 19, -.14 + Math.sin(t * 1.7) * .06, d, b);
  owal(c, -5, -17, 15, 14, b); owal(c, -5, -17, 10.5, 9.8, d); owal(c, -5, -17, 6.6, 6, b); owal(c, -5, -17, 2.8, 2.6, d); prost(c, -13, -28, 16, 3, 1.5, '#8a2a28');
  if (idzie) for (let i = 0; i < 3; i++) { c.globalAlpha *= .6; owal(c, -26 - i * 7, -1, 3 - i * .6, 1.2, '#ffffff'); }
  c.restore();
}; }

// ---------- wyprawa Poczty Wydry ----------
const NR24 = WEDKI.length;
wyj('Torba Doręczyciela', null, [], [4.7, 2.9, .17, .63, 99999], '#5f8fb8', [['turbo', 45], ['podwoj', 12]], '', 'Zawsze jest w niej jeszcze jedna paczka.');
OZDOBY.torba24 = (c, r, k, t) => { c.save(); c.rotate(Math.sin(t * 1.6) * .14); c.strokeStyle = '#6a4a40'; c.lineWidth = r * .18; c.beginPath(); c.arc(0, -r * .35, r * .72, 3.3, 6.12); c.stroke(); koperta21(c, r * .1, -r * .42 + Math.sin(t * 2.3) * r * .08, r * 1.1, .16); prost(c, -r, -r * .3, r * 2, r * 1.3, r * .22, k); prost(c, -r, -r * .3, r * 2, r * .62, r * .2, '#3f6a90'); prost(c, -r * .16, r * .14, r * .32, r * .34, r * .06, '#ffd24f'); c.restore(); };
WYGLADY[NR24] = ['bambus', 'torba24', 18, 3];
WYPRAWY.push({ id: 'doreczyciel', n: 'Zastępstwo na poczcie', kto: 'Żółw', po: 3, w: NR24, kroki: [
  { tx: 'Listonosz ma urlop. Od czerwca. Zeszłego roku. Rozwieziesz kilka paczek?', t: 'dostawa', cel: 5 }, { tx: 'Dorzuć się do znaczków. Te stare ktoś polizał.', t: 'daj', cel: 2000000 }, { tx: 'Świetnie ci idzie! Zostały już tylko te z piwnicy.', t: 'dostawa', cel: 20 }] });

// ---------- łódź z Zatoki Spóźnionych Listów ----------
LODZIE.push({ n: 'Kuter Pocztowy', cena: 18000000000, v: 2150, k: '#d8483f', k2: '#ffd24f', typ: 0, oz6: 'poczta', fx: '#fff6e0', d: 'Dopływa zawsze, czasem nawet tam, gdzie trzeba.' });
{ const stara = rysujLodz, O = {
  poczta(c, w, t) {
    prost(c, -w * .8, -5, w * 1.5, 5, 2, '#fff6e0'); koperta21(c, w * .34, 3, 19, 0);
    for (const [X, h, k] of [[-w * .62, 24, '#c8a878'], [-w * .3, 19, '#b89468']]) { prost(c, X - 11, -6 - h, 22, h, [9, 9, 4, 4], k); prost(c, X - 7, -8 - h, 14, 4, 2, '#7a5a3a'); koperta21(c, X + 1, -11 - h + Math.sin(t * 2 + X) * 1.2, 13, .25 + Math.sin(t * 1.7 + X) * .1, '#fff6e0'); }
    const X = -w * .9, f = Math.sin(t * 3) * 3; prost(c, X - 1.5, -74, 3, 70, 1, '#6a4a40'); wielokat(c, [[X + 1, -74], [X + 31, -71 + f], [X + 31, -53 + f], [X + 1, -56]], '#fff6e0'); lamana(c, [[X + 2, -73], [X + 16, -62 + f * .5], [X + 30, -70 + f]], '#c8a880', 1.5); owal(c, X + 16, -61 + f * .5, 3, 3, '#d8483f');
    c.strokeStyle = '#ffd24f'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(w * .66, -10, 5, 0, 6.29); c.stroke(); wielokat(c, [[w * .7, -14], [w * .92, -21], [w * .92, -7], [w * .7, -10]], '#ffd24f');
  } };
  rysujLodz = (c, nr, x, y, kier, t, przod) => { stara(c, nr, x, y, kier, t, przod); const l = LODZIE[nr]; if (przod && l.oz6) { c.save(); c.translate(x, y); c.scale(kier, 1); O[l.oz6](c, 64, t); c.restore(); } }; }

// ---------- styl kuriera: ryba najpierw pokazuje kopertę z adresem, a potem pędzi prosto tam (ruch w nowyRuch w gra.js) ----------
STYLE.kurier = { n: 'kurier', d: 'Koperta pokazuje, dokąd zaraz popłynie. Bądź tam pierwszy.' };
const KURIERZY = new Set(['q320', 'q323', 'q324', 'q326', 't32', ...RYBY.filter(r => r.n === 'Listonosz').map(r => r.id)]);
{ const stara = stylRyby; stylRyby = f => KURIERZY.has(f.id) ? 'kurier' : stara(f); }

// ---------- Album Znaczków: numer = wyspa * 2, a złoty (za ekspres) o jeden więcej; bez nagród, więc kontrola ich nie liczy ----------
const ZNACZKI = ['Pierwszy pomost, z którego każdy kiedyś wpadł do wody.', 'Klej smakuje lekko solą.', 'Obrazek jest wyraźny, to mgła jest prawdziwa.', 'Przykleja się sam, bo przymarza.', 'Trzymać z dala od innych listów.', 'Nocą widać na nim drugie światło.', 'Pod lupą widać drugi znaczek. Na nim trzeci.', 'Pachnie lasem po deszczu.', 'Dalej poczta już nie chodzi. Podobno.'].flatMap((d, i) => [[WYSPY[i].n, d], [WYSPY[i].n + ', złoty', d]]);
function rysujZnaczek(c, nr, w, h, t) {
  const zl = nr % 2, X = w * .2, Y = h * .06, W = w * .6, H = h * .88, k = zl ? '#ffd24f' : '#fff6e0', r = 5; prost(c, X, Y, W, H, 2, k);
  for (let x = X + 6; x < X + W; x += 14) for (const y of [Y, Y + H]) owal(c, x, y, r, r, '#2f5a5e'); for (let y = Y + 6; y < Y + H; y += 14) for (const x of [X, X + W]) owal(c, x, y, r, r, '#2f5a5e');
  t(X + 13, Y + 12, W - 26, H - 24); c.strokeStyle = zl ? '#b8862a' : '#c8a880'; c.lineWidth = 2; c.strokeRect(X + 13, Y + 12, W - 26, H - 24);
  c.save(); c.translate(X + W - 26, Y + 30); c.rotate(-.3); c.globalAlpha = .7; c.strokeStyle = '#d8483f'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0, 7); c.stroke(); for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(-46, i * 7); c.quadraticCurveTo(-36, i * 7 - 4, -24, i * 7); c.stroke(); } c.restore();
}

// ---------- pokaz Efekt domina i wędka Ostatnia Kostka ----------
function kostka22(c, x, y, h, kat, a, b, tlo) { // stoi na punkcie (x, y) i przewraca się wokół prawego dolnego rogu
  const w = h * .5, r = h * .05, P = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  c.save(); c.translate(x + w / 2, y); c.rotate(kat); prost(c, -w + h * .05, -h + h * .03, w, h, h * .07, '#1c2338'); prost(c, -w, -h, w, h, h * .07, tlo || '#fff8ea'); prost(c, -w * .86, -h * .515, w * .72, h * .03, 0, '#c8a878');
  for (const [n, Y] of [[a, -h * .75], [b, -h * .25]]) for (const [i, j] of P[n]) owal(c, -w / 2 + i * w * .27, Y + j * h * .145, r, r, '#1c2338'); c.restore();
}
MUTACJE.kropkowana = { n: 'Kropkowana', x: 55, waga: 0, c: ['#fff8ea', '#1c2338', '#ff5f4f'], tylko: 'Tylko z wędką: Ostatnia Kostka' };
PASYWY.m_kropkowana = ['Własna mutacja: Kropkowana', v => `${v}% szans na mutację Kropkowana ×55, której nie daje zwykłe łowienie`];
POKAZY.domino = { n: 'Efekt domina', o: v => `co 9 s przewraca się rząd wielkich kostek, a ostatnia spada na rybę: 6 trafień, każde mocniejsze od poprzedniego, razem +${v * 6}% postępu, i postój na 1 s`, co: 9, T: 3.2, kiedy: [.7, .95, 1.2, 1.45, 1.7, 2.1], ps: (v, i) => v * (.5 + i * .2), lod: 1, wstrzas: .4, tx: 'DOMINO!', k: '#ffe0a0', nuty: [330, 392, 440, 523, 587, 784] };
PASYWY.domino = [POKAZY.domino.n, POKAZY.domino.o];
RYSUJ_POKAZ.domino = (c, u, t, e) => {
  const q = u * 3.2, a = wjazd(u, .06, .88), K = POKAZY.domino.kiedy;
  for (let i = 0; i < 6; i++) { // im bliżej ryby, tym większa kostka
    const h = 62 + i * 17, x = e.x - 400 + i * 62 + i * i * 2.6, wst = Math.max(0, Math.min(1, (q - i * .07) / .35)), pad = Math.max(0, Math.min(1, (q - K[i] + .25) / .25)), kat = pad * pad * (i === 5 ? 1.5 : 1.02), od = q - K[i];
    c.globalAlpha = a; kostka22(c, x, -4 - (1 - wst) ** 2 * 260, h, kat, 1 + i, 1 + Math.floor(losZ(e.s, i) * 6), i === 5 ? '#ffe9b0' : '');
    if (od > 0 && od < .5) { const v = 1 - od / .5, X = x + h * (i === 5 ? 1 : .8); for (let j = 0; j < 6; j++) { const A = -3.14 * losZ(e.s, 20 + i * 7 + j); c.globalAlpha = a * v; owal(c, X + Math.cos(A) * od * 190, -8 + Math.sin(A) * od * 130, 5 * v + 1, 5 * v + 1, j % 2 ? '#fff8ea' : '#ffcf70'); } }
  }
  const w = q - K[5]; if (w > 0) { const v = Math.max(0, 1 - w / .8); c.globalAlpha = a * v; c.strokeStyle = '#ffe0a0'; for (const r of [60, 40]) { c.lineWidth = 7 * v + 1; c.beginPath(); c.ellipse(e.x, 2, r + w * 230, (r + w * 230) * .28, 0, 0, 6.29); c.stroke(); } } c.globalAlpha = 1;
};
const NR_DOMINO = WEDKI.length;
wyj('Ostatnia Kostka', 32e9, [32], [6.996, 3.796, .2199, .7797, 99999], '#ffe0a0', [['domino', 12], ['ekspres', 7], ['zorza', 3], ['turbo', 119], ['m_kropkowana', 20]], 'gwiazdy', 'Stoi prosto. Na wszelki wypadek nie kichaj.');
OZDOBY.domino22 = (c, r, k, t) => { for (let i = 0; i < 3; i++) { const f = Math.max(0, Math.sin(t * 1.6 - i * .5)); kostka22(c, -r * 1.1 + i * r * .95, r * .7, r * (1.3 + i * .35), f * f * .5, 2 + i, 6 - i, i === 2 ? '#ffe9b0' : ''); } };
WYGLADY[NR_DOMINO] = ['zloto', 'domino22', 19, 4];

// ---------- pogoda Upał: ryby i mutacja, które biorą tylko wtedy ----------
POGODY.upal = { n: 'Upał', waga: 6, szcz: .35, tempo: 1.1, cena: 1.2 };
WARUNKI.upal = 'w upale';
[
  ['w13', 1, 2, 'Wachlarzyk', 'plaszczka', 21, ['#ffb06f', '#fff0c8', '#e8604f'], 'pasy', 'upal', 'Wachluje się sam i nikomu nie pożycza.'],
  ['w14', 4, 3, 'Lodożerca', 'kula', 24, ['#ffd0e0', '#fff8ea', '#8fd8ff'], 'kropki', 'upal', 'Zjada lody, zanim zdążą się rozpuścić.'],
  ['w15', 8, 4, 'Fatamorgan', 'zolwryba', 28, ['#ffc86f', '#ffe9b0', '#c87fe0'], 'pas1', 'upal', 'Widać go z daleka. Z bliska już niekoniecznie.'],
].forEach(q => nowaRyba(...q));
MUTACJE.rozgrzana = { n: 'Rozgrzana', x: 10, waga: 24, c: ['#ff8f3f', '#ffe08f', '#ff5f4f'], w: 'upal' };

// ---------- wędka, pokaz i wyprawa do Upału ----------
function galka23(c, x, y, r, k, jasny) { // gałka z falbanką na dole
  owal(c, x, y, r, r * .92, k); for (let i = -3; i < 4; i++) owal(c, x + i * r * .3, y + r * .62 - Math.abs(i) * r * .05, r * .22, r * .2, k); const m = c.globalAlpha; c.globalAlpha = m * .55; owal(c, x - r * .36, y - r * .38, r * .3, r * .2, jasny, -.6); c.globalAlpha = m;
}
POKAZY.lody = { n: 'Wielkie lody', o: v => `co 8 s na rybę spadają trzy wielkie gałki, a na koniec wisienka: 4 trafienia po +${v}% postępu, a ryba z zimna stoi przez 2 s`, co: 8, T: 3.2, kiedy: [.6, 1.05, 1.5, 2.1], ps: v => v, lod: 2, wstrzas: .3, tx: 'BRRR!', k: '#ffd0e0', nuty: [784, 659, 523, 1047] };
PASYWY.lody = [POKAZY.lody.n, POKAZY.lody.o];
RYSUJ_POKAZ.lody = (c, u, t, e) => {
  const q = u * 3.2, a = wjazd(u, .06, .9), G = [['#ff9fc0', '#ffe8f0'], ['#fff0c0', '#ffffff'], ['#a8e8c8', '#f0fff8']], H = POKAZY.lody.kiedy, Y = [-34, -92, -146], R = [46, 41, 35], kol = Math.sin(t * 5) * 3 * Math.min(1, q);
  const wj = Math.min(1, q / .4); c.globalAlpha = a; c.save(); c.translate(e.x, 58 + (1 - wj) * 120); wielokat(c, [[-50, -62], [50, -62], [0, 66]], '#d89a50'); c.strokeStyle = '#a86a30'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-42 + i * 22, -60); c.lineTo(-8 + i * 13, 34 - i * 9); c.moveTo(42 - i * 22, -60); c.lineTo(8 - i * 13, 34 - i * 9); } c.stroke(); prost(c, -56, -70, 112, 15, 6, '#e8b068'); c.restore();
  for (let i = 0; i < 3; i++) { const p = (q - H[i] + .4) / .4; if (p < 0) continue; const d = Math.min(1, p), od = q - H[i], sq = od > 0 ? Math.exp(-od * 7) * Math.sin(od * 26) * .22 : 0; c.save(); c.globalAlpha = a; c.translate(e.x + kol * (i + 1) * .5, Y[i] - (1 - d * d) * 330); c.scale(1 + sq, 1 - sq); galka23(c, 0, 0, R[i], G[i][0], G[i][1]); c.restore();
    if (od > 0 && od < .55) for (let j = 0; j < 9; j++) { const A = losZ(e.s, i * 12 + j) * 6.28, v = od / .55; c.globalAlpha = a * (1 - v); owal(c, e.x + Math.cos(A) * (R[i] + v * 95), Y[i] + Math.sin(A) * (R[i] + v * 55) + v * v * 50, 6 * (1 - v) + 1, 6 * (1 - v) + 1, j % 3 ? G[i][0] : '#ffffff'); } }
  const p = (q - H[3] + .4) / .4; if (p > 0) { const d = Math.min(1, p); c.save(); c.globalAlpha = a; c.translate(e.x + kol * 2, -192 - (1 - d * d) * 300); c.strokeStyle = '#4f8a4a'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(6, -30, 20, -36); c.stroke(); owal(c, 0, 0, 14, 13, '#d8283f'); owal(c, -4, -5, 4, 3, '#ffc0c8'); c.restore(); }
  const w = q - H[3]; if (w > 0) { const v = Math.max(0, 1 - w / .9); c.globalAlpha = a * v; c.strokeStyle = '#d8f4ff'; c.lineWidth = 6 * v + 1; c.beginPath(); c.ellipse(e.x, 4, 60 + w * 230, 18 + w * 62, 0, 0, 6.29); c.stroke(); for (let j = 0; j < 14; j++) { const A = losZ(e.s, 60 + j) * 6.28, D = 50 + w * 210, X = e.x + Math.cos(A) * D, Z = -70 + Math.sin(A) * D * .6, r = 8 * v; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const b = k * 1.047 + t; c.beginPath(); c.moveTo(X - Math.cos(b) * r, Z - Math.sin(b) * r); c.lineTo(X + Math.cos(b) * r, Z + Math.sin(b) * r); c.stroke(); } } } c.globalAlpha = 1;
};
PASYWY.m_rozgrzana = ['Własna mutacja: ' + MUTACJE.rozgrzana.n, v => `${v}% szans na mutację ${MUTACJE.rozgrzana.n} ×${MUTACJE.rozgrzana.x} w każdą pogodę`];
const NR_LODY = WEDKI.length;
wyj('Trzy Gałki', null, [], [6.05, 3.43, .194, .705, 99999], '#ffb0cc', [['lody', 10], ['turbo', 80], ['m_rozgrzana', 12]], 'gwiazdy', 'Topi się powoli. Ryby biorą szybciej.');
OZDOBY.lody23 = (c, r, k, t) => { c.save(); c.rotate(Math.sin(t * 1.4) * .08); wielokat(c, [[-r * .72, -r * .1], [r * .72, -r * .1], [0, r * 1.5]], '#d89a50'); lamana(c, [[-r * .4, -r * .1], [r * .18, r * 1.05]], '#a86a30', r * .07); lamana(c, [[r * .4, -r * .1], [-r * .18, r * 1.05]], '#a86a30', r * .07); galka23(c, -r * .36, -r * .42, r * .6, '#ff9fc0', '#ffe8f0'); galka23(c, r * .38, -r * .42, r * .6, '#a8e8c8', '#f0fff8'); galka23(c, 0, -r * 1.15, r * .6, '#fff0c0', '#ffffff'); owal(c, 0, -r * 1.82, r * .2, r * .19, '#d8283f'); const u = (t * .5) % 1, m = c.globalAlpha; c.globalAlpha = m * (1 - u); owal(c, -r * .5, r * (.1 + u * 1.3), r * .09, r * .13, '#ff9fc0'); c.globalAlpha = m; c.restore(); };
WYGLADY[NR_LODY] = ['szklo', 'lody23', 18, 4];
WYPRAWY.push({ id: 'lody', n: 'Kto zjadł ostatnie lody', kto: 'Bóbr', po: 7, w: NR_LODY, kroki: [
  { tx: 'Zostawiłem lody na pomoście, a w upale zniknęły. Przepytaj ryby, najlepiej na haczyku.', t: 'pog', p: 'upal', cel: 12 }, { tx: 'Świadkowie szybko się rozpływają. Zacinaj od razu.', t: 'szybko', cel: 45 }, { tx: 'Wszystkie ślady prowadzą do mojej miski. Złów jeszcze trochę, zanim się wyda.', t: 'pog', p: 'upal', cel: 25 }] });

// ---------- styl piłka: odbija się od krawędzi paska i za każdym razem przyspiesza, po piątym odbiciu odpoczywa (ruch w nowyRuch w gra.js) ----------
STYLE.pilka = { n: 'piłka', d: 'Odbija się od krawędzi i przyspiesza. Po piątym odbiciu łapie oddech.' };
const PILKI = new Set(RYBY.filter(r => r.z === 20 && !LUSTRZANE.has(r.id) && !KURIERZY.has(r.id)).slice(1, 5).map(r => r.id));
{ const stara = stylRyby; stylRyby = f => PILKI.has(f.id) ? 'pilka' : stara(f); }

// ---------- kompan Jeż Aeronauta: leci pod balonem i bardzo uważa na kolce ----------
KOMPANI.aeronauta = { n: 'Jeż Aeronauta', cena: 15000000000, p: ['turbo', 110], k: ['#7a5a40', '#ff7f6f', '#ffe08f'], d: 'Lata balonem i stara się nie myśleć o swoich kolcach.' };
{ const stary = rysujKompana; rysujKompana = function (c, id, x, y, kier, t, idzie) {
  if (id !== 'aeronauta') return stary(c, id, x, y, kier, t, idzie);
  const [a, b, d] = KOMPANI.aeronauta.k, buja = Math.sin(t * 1.7) * 3, prze = idzie ? -.16 : Math.sin(t * 1.1) * .05, mruga = t % 3.7 < .12; c.save(); c.translate(x, y - 10 + buja); c.scale(kier, 1); c.lineCap = 'round';
  c.save(); c.translate(0, -16); c.rotate(prze); c.strokeStyle = '#6a4a34'; c.lineWidth = 1.1; c.beginPath(); for (const q of [-1, 1]) { c.moveTo(q * 9, 6); c.lineTo(q * 6, -14); } c.stroke();
  c.fillStyle = b; c.beginPath(); c.moveTo(-6, -13); c.bezierCurveTo(-10, -20, -17, -24, -17, -33); c.arc(0, -33, 17, Math.PI, 0); c.bezierCurveTo(17, -24, 10, -20, 6, -13); c.closePath(); c.fill(); c.save(); c.clip(); for (const q of [-10, 0, 10]) owal(c, q, -31, 2.8, 21, d); c.restore(); owal(c, -7, -41, 3.4, 5, 'rgba(255,255,255,.55)', .5); prost(c, 5, -30, 8, 6, 1, '#fff6e0'); prost(c, 8.4, -29, 1.2, 4, 0, '#d8483f'); prost(c, 7, -27.6, 4, 1.2, 0, '#d8483f'); c.restore();
  for (let q = 3; q < 6.2; q += .32) wielokat(c, [[Math.cos(q - .17) * 8, -10 + Math.sin(q - .17) * 7], [Math.cos(q) * 13, -10 + Math.sin(q) * 11], [Math.cos(q + .17) * 8, -10 + Math.sin(q + .17) * 7]], a);
  owal(c, 0, -9, 9, 7.5, a); owal(c, 5, -8, 5.6, 4.8, '#e8c8a0'); owal(c, 10.6, -8, 1.6, 1.5, '#1a1412'); if (mruga) prost(c, 5, -10, 3, 1, 0, '#1a1412'); else owal(c, 6.4, -10, 1.2, 1.4, '#1a1412'); prost(c, -3, -17, 11, 2.4, 1, '#5a3a26'); owal(c, 5, -15.8, 2.6, 2.2, '#9fe0f0');
  prost(c, -11, -5, 22, 12, 3, '#a8743f'); prost(c, -12, -6.5, 24, 3.4, 1.5, '#7a4f2c'); for (let i = -1; i < 2; i++) prost(c, i * 6 - .6, -2, 1.2, 8, 0, '#8a5c30'); c.restore();
}; }

// ---------- strój Pilot Balonu ----------
STROJE.pilot = { n: 'Pilot Balonu', cena: 6000000000, cz: 'pilot', k: ['#8a5530', '#5f3820', '#9fe4f0'], sz: ['#ff7f6f', '#fff0d0'], d: 'Kierunek wybiera wiatr, a pilot udaje, że tak miało być.' };
{ const stara = rysujCzapke; rysujCzapke = (c, t) => {
  const { cz, k } = STROJE[WYGLAD.id]; if (cz !== 'pilot') return stara(c, t); const [a, b, d] = k, m = c.globalAlpha, bl = (t * .35) % 1;
  c.save(); c.translate(-19, -56); c.rotate(.35 + Math.sin(t * 3) * .18); prost(c, -2, 0, 4, 17, 2, b); owal(c, 0, 17, 2.6, 2.6, '#ffd24f'); c.restore();
  c.fillStyle = a; c.beginPath(); c.moveTo(-21, -58); c.quadraticCurveTo(-24, -86, 2, -86); c.quadraticCurveTo(27, -86, 25, -62); c.closePath(); c.fill(); prost(c, -23, -66, 14, 20, 7, a); prost(c, -20, -62, 8, 12, 4, b);
  c.strokeStyle = b; c.lineWidth = 1.4; c.setLineDash([3, 2.4]); c.beginPath(); c.moveTo(2, -86); c.quadraticCurveTo(-5, -74, -3, -62); c.stroke(); c.setLineDash([]); prost(c, -22, -76, 47, 5, 2, b);
  for (const X of [5, 19]) { owal(c, X, -74, 8, 7.4, '#ffd24f'); owal(c, X, -74, 6, 5.4, d); c.globalAlpha = m * .8; owal(c, X - 2 + bl * 3, -76, 1.8, 2.6, '#ffffff', .5); c.globalAlpha = m; } prost(c, 10.6, -75.4, 3, 2.8, 1, '#ffd24f');
}; }

// ---------- ceny ----------
// Władca jest zawsze wart więcej niż zwykła ryba z jego łowiska: ryba kończy się na RYBA_MAX ceny władcy.
// AKW_MAX: najwyżej tyle wartości jednej ryby liczy się w akwarium.
const wladcaCena = z => (STREFY[z] || STREFY[TAJNE - 1]).baza * (z < TAJNE ? 900 : 3000), RYBA_MAX = .8, AKW_MAX = 20000000;

// ---------- wędka noworoczna 2027, w sprzedaży do 3 stycznia do północy (czas polski) ----------
// Pole `do` to koniec sprzedaży w ms. Pilnuje go sklep i kontrola.php; kto kupił, ten ma wędkę na zawsze.
MUTACJE.noworoczna = { n: 'Noworoczna', x: 50, waga: 0, c: ['#1b1f4f', '#ffd24f', '#ff5fa8'], tylko: 'Tylko z wędką: Zimny Ogień 2027' };
PASYWY.m_noworoczna = ['Własna mutacja: Noworoczna', v => `${v}% szans na mutację Noworoczna ×50, której nie daje zwykłe łowienie`];
POKAZY.odliczanie = { n: 'Odliczanie do północy', o: v => `co 8 s zegar odlicza do północy: 6 cięć po +${v}% postępu, a o dwunastej fajerwerki za +${v * 3}%. Ryba stoi przez 1 s, a hol jest 2,5× szybszy przez 2 s`, co: 8, T: 3.4, kiedy: [.5, .75, 1, 1.25, 1.5, 1.75, 2.1], ps: (v, i) => i === 6 ? v * 3 : v, lod: 1, turbo: () => [2.5, 2], wstrzas: .4, tx: 'PÓŁNOC!', k: '#ffd24f', nuty: [1047, 1319, 1568, 2093] };
PASYWY.odliczanie = [POKAZY.odliczanie.n, POKAZY.odliczanie.o];
const KOL_NR = ['#ffd24f', '#ff5fa8', '#6fe8ff', '#b98bff'];
RYSUJ_POKAZ.odliczanie = (c, u, t, e) => {
  const q = u * 3.4, K = POKAZY.odliczanie.kiedy, P = K[6], Y = -118, w = q - P;
  // tarcza zegara: wskazówki schodzą się na dwunastej, a potem tarcza gaśnie
  const a = Math.min(1, q * 4) * (w > 0 ? Math.max(0, 1 - w * 3) : 1), R = 82 * (1 + Math.max(0, w) * 1.6);
  if (a > 0) {
    c.globalAlpha = a * .3; owal(c, e.x, Y, R * 1.35, R * 1.35, '#ffd24f'); c.globalAlpha = a; owal(c, e.x, Y, R, R, '#ffd24f'); owal(c, e.x, Y, R * .9, R * .9, '#1b1f4f');
    for (let i = 0; i < 12; i++) { const A = i * .5236, r = R * .76; owal(c, e.x + Math.sin(A) * r, Y - Math.cos(A) * r, i % 3 ? 3 : 6, i % 3 ? 3 : 6, i ? '#fff3cf' : '#ff5fa8'); }
    const z = Math.min(0, w); c.lineCap = 'round'; for (const [A, d, g, k] of [[z * .5, .44, 8, '#fff3cf'], [z * 6, .66, 5, '#ffd24f']]) { c.strokeStyle = k; c.lineWidth = g; c.beginPath(); c.moveTo(e.x, Y); c.lineTo(e.x + Math.sin(A) * R * d, Y - Math.cos(A) * R * d); c.stroke(); } owal(c, e.x, Y, 7, 7, '#ff5fa8');
  }
  // sześć cięć przez rybę, każde pod innym kątem
  for (let i = 0; i < 6; i++) {
    const v = (q - K[i] + .05) / .55; if (v < 0 || v > 1) continue; const A = -1.2 + (i * 2.4 + e.s * 6) % 2.4, d = 250, p = Math.min(1, v * 5), g = 27 * (1 - v), k = KOL_NR[i % 4];
    c.save(); c.translate(e.x, 34); c.rotate(A); c.globalAlpha = (1 - v) * .75; wielokat(c, [[-d, 0], [0, -g * 2.1], [-d + 2 * d * p, 0], [0, g * 2.1]], k); c.globalAlpha = 1 - v * v; wielokat(c, [[-d, 0], [0, -g], [-d + 2 * d * p, 0], [0, g]], '#ffffff');
    for (let j = 0; j < 7; j++) { const x = (losZ(e.s, i * 11 + j) * 2 - 1) * d * .8, y = (losZ(e.s, i * 11 + j + 5) - .5) * 190 * v; gwiazda(c, x, y, 9 * (1 - v), k, t * 5 + j, 4, .28); } c.restore();
  }
  // północ: pierścień, pięć fajerwerków i rok
  if (w > 0) {
    if (w < .5) { c.globalAlpha = 1 - w * 2; c.strokeStyle = '#fff3cf'; c.lineWidth = 16 * (1 - w * 2); c.beginPath(); c.ellipse(e.x, 4, 40 + w * 620, 14 + w * 190, 0, 0, 7); c.stroke(); }
    for (let i = 0; i < 5; i++) {
      const v = (w - i * .09) / .95; if (v < 0 || v > 1) continue; const X = e.x + [0, -190, 180, -95, 100][i], y = [-235, -190, -205, -320, -310][i], r = (1 - (1 - v) ** 3) * (i ? 105 : 140), k = KOL_NR[i % 4], n = i ? 14 : 20; c.lineCap = 'round';
      for (let j = 0; j < n; j++) { const A = j / n * 6.2832 + i, m = j % 2 ? .68 : 1, x1 = X + Math.cos(A) * r * m, y1 = y + Math.sin(A) * r * m + v * v * 42; c.globalAlpha = (1 - v) ** .7; c.strokeStyle = j % 2 ? '#ffffff' : k; c.lineWidth = 5 * (1 - v) + 1; c.beginPath(); c.moveTo(X + Math.cos(A) * r * m * .62, y + Math.sin(A) * r * m * .62 + v * v * 24); c.lineTo(x1, y1); c.stroke(); owal(c, x1, y1, 4.5 * (1 - v) + 1, 4.5 * (1 - v) + 1, '#fff8dc'); }
    }
    const s = Math.min(1, w * 5); c.save(); c.translate(e.x, Y); c.scale(s, s); c.globalAlpha = Math.max(0, Math.min(1, (1.25 - w) * 3)); c.font = '800 92px "Baloo 2","Arial Black",sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 18; c.strokeStyle = '#1b1f4f'; c.strokeText('2027', 0, 32); c.fillStyle = '#ffd24f'; c.fillText('2027', 0, 32); c.restore();
  }
  c.globalAlpha = 1;
};
// Iskrząca końcówka: rozżarzony rdzeń i iskry, które zmieniają się 14 razy na sekundę
OZDOBY.zimnyogien = (c, r, k, t) => {
  const m = c.globalAlpha, n = Math.floor(t * 14), y = -r * .5; c.globalAlpha = m * .2; owal(c, 0, y, r * 1.9, r * 1.9, '#ffd24f'); c.globalAlpha = m * .35; owal(c, 0, y, r * 1.15, r * 1.15, '#ffb03f'); c.globalAlpha = m; c.lineCap = 'round';
  for (let i = 0; i < 18; i++) { const A = i * .349 + losZ(n, i) * .5, d = r * (1.05 + losZ(n, i + 30) * 1.25), x = Math.cos(A) * d, Y = y + Math.sin(A) * d; c.strokeStyle = i % 3 ? '#fff3cf' : KOL_NR[(i / 3 + n) % 4 | 0]; c.lineWidth = r * .09; c.beginPath(); c.moveTo(Math.cos(A) * r * .4, y + Math.sin(A) * r * .4); c.lineTo(x, Y); c.stroke(); if (i % 2) gwiazda(c, x, Y, r * .24, '#ffffff', A, 4, .28); }
  owal(c, 0, y, r * .5, r * .5, '#fff3cf'); owal(c, 0, y, r * .28, r * .28, '#ffffff'); c.globalAlpha = m;
};
const NR_ROK = WEDKI.length;
wyj('Zimny Ogień 2027', 500000000, [0, 1, 2, 3, 4, 5, 6, 7, 8], [6.98, 3.78, .218, .777, 99999], '#ffd24f', [['odliczanie', 9], ['ciecia', 6], ['turbo', 115], ['m_noworoczna', 20]], 'gwiazdy', 'Pali się od północy i ani myśli zgasnąć.');
WEDKI[NR_ROK].do = Date.UTC(2027, 0, 3, 23);
WYGLADY[NR_ROK] = ['gwiezdny', 'zimnyogien', 17, 4];
