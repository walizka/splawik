'use strict';
// Aktualizacja 12: trzy mapy (25–27), ryby, władcy, dwie bestie, wyprawy, wędki 177–184, pokazy, mutacje i kompani.

// ---------- mapy 25–27 ----------
[
  { n: 'Łąka Latawców', baza: 170000, dno: 360, woda: ['#5fc0d8', '#1f4f88'], piach: '#d8c890', gory: '#8fb8a0', fl: 2, nieb: '#a8dcff', godz: 15.5, pog: 'slonce', bon: { tempo: 1.6, xp: 2 }, sila: 9, opis: 'Wiatr nigdy tu nie cichnie. Brania są dużo szybsze.' },
  { n: 'Bursztynowa Kopalnia', baza: 220000, dno: 540, woda: ['#b8702f', '#3a1a10'], piach: '#8f5a28', gory: '#7a4a2c', fl: 1, nieb: '#ffc070', godz: 18.4, pog: 'zlota', bon: { cena: 1.5, szcz: 2 }, sila: 9, opis: 'Żywica zastygła razem z morzem. Ryby są tu warte więcej.' },
  { n: 'Zatoka Słoików', baza: 290000, dno: 600, woda: ['#4f6fb0', '#141a48'], piach: '#6f6890', gory: '#4a4a80', fl: 2, nieb: '#6f78c0', godz: 21.2, pog: 'chmury', bon: { mut: 3, szcz: 2.5 }, sila: 9, opis: 'Ktoś pozamykał burze w słoikach. Mutacje 3 razy częściej.' },
].forEach((s, i) => { s.od = 86000 + i * 3500; s.do = s.od + 3000; STREFY.push(s); });
[['Wzgórze Wiatrów', 'laka12'], ['Złota Sztolnia', 'bursztyn'], ['Spiżarnia Burz', 'sloiki']].forEach(([n, typ], i) => WYSPY.push(nowaWyspa(n, 86000 + i * 3500, typ, ['skup', 'sklep', 'mistrz'])));
Object.assign(KOLORY_WYSP, { laka12: ['#8fd070', '#8f7a50', '#6a5538'], bursztyn: ['#e8a040', '#8f5528', '#5f3418'], sloiki: ['#7f88c8', '#4a4a80', '#30305c'] });
// Wspólne rysunki: latawiec, bryła bursztynu i słoik z burzą
function latawiec12(c, x, y, r, k, k2, kat, t) { c.save(); c.translate(x, y); c.rotate(kat); wielokat(c, [[0, -r], [r * .72, 0], [0, r * 1.25], [-r * .72, 0]], k); wielokat(c, [[0, -r], [r * .72, 0], [0, 0]], k2); wielokat(c, [[0, r * 1.25], [-r * .72, 0], [0, 0]], k2); c.strokeStyle = '#fff8e8'; c.lineWidth = Math.max(1.5, r * .06); c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r * 1.25); c.moveTo(-r * .72, 0); c.lineTo(r * .72, 0); c.stroke(); c.beginPath(); c.moveTo(0, r * 1.25); for (let i = 1; i < 7; i++) c.lineTo(Math.sin(t * 4 + i) * r * .22, r * (1.25 + i * .24)); c.stroke(); for (let i = 1; i < 4; i++) owal(c, Math.sin(t * 4 + i * 2) * r * .22, r * (1.25 + i * .48), r * .15, r * .09, i % 2 ? k : k2); c.restore(); }
function bryla12(c, x, y, r, t, s = 0) { const m = c.globalAlpha; c.globalAlpha = m * .28; owal(c, x, y, r * 1.5, r * 1.5, '#ffb84f'); c.globalAlpha = m; wielokat(c, [[x - r * .8, y + r * .5], [x - r, y - r * .2], [x - r * .3, y - r], [x + r * .6, y - r * .8], [x + r, y + r * .1], [x + r * .5, y + r * .8]], '#e88a1f'); wielokat(c, [[x - r * .6, y + r * .3], [x - r * .7, y - r * .2], [x - r * .2, y - r * .8], [x + r * .4, y - r * .5], [x + r * .3, y + r * .4]], '#ffb84f'); wielokat(c, [[x - r * .5, y - r * .2], [x - r * .2, y - r * .7], [x + r * .05, y - r * .5], [x - r * .2, y]], '#ffe4a0'); owal(c, x + r * .2, y + r * .1, r * .13, r * .08, '#6a3410', s); for (const q of [-1, 1]) lamana(c, [[x + r * .2, y + r * .1], [x + r * (.2 + q * .22), y - r * .12]], '#6a3410', Math.max(1, r * .04)); c.globalAlpha = m; }
function sloik12(c, x, y, w, h, t, s = 0, k = '#8fd8ff') { const m = c.globalAlpha, B = (t * 1.3 + s * 7) % 3 < .16; c.globalAlpha = m * (B ? .5 : .22); owal(c, x, y - h / 2, w * .95, h * .75, k); c.globalAlpha = m * .55; prost(c, x - w / 2, y - h, w, h, w * .22, '#2a3068'); c.globalAlpha = m; for (let i = 0; i < 4; i++) owal(c, x + Math.sin(t * .8 + i * 1.7 + s) * w * .2, y - h * .72 + Math.cos(i * 2) * h * .06, w * .2, h * .11, i % 2 ? '#8f98d0' : '#b8c0e8'); if (B) lamana(c, [[x, y - h * .62], [x - w * .14, y - h * .42], [x + w * .08, y - h * .36], [x - w * .06, y - h * .1]], '#fff8c0', Math.max(2, w * .06)); c.globalAlpha = m * .4; prost(c, x - w * .4, y - h * .9, w * .12, h * .7, w * .06, '#ffffff'); c.globalAlpha = m; c.strokeStyle = '#cfe4ff'; c.lineWidth = Math.max(1.5, w * .05); c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, w * .22); c.stroke(); prost(c, x - w * .4, y - h - h * .13, w * .8, h * .15, 3, '#c8905a'); }
Object.assign(DRZEWA, {
  laka12(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 3, K = [['#ff6f6f', '#ffd24f'], ['#5fa8ef', '#ffffff'], ['#8fd06f', '#ff9fd0']][i], X = x + 26 + Math.sin(t * .9 + x) * 13, Y = y - 126 - i * 18 + Math.cos(t * 1.2 + x) * 8; prost(c, x - 4, y - 34, 7, 38, 2, cn('#8f6a40')); c.strokeStyle = cn('#f8f0dc'); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y - 30); c.quadraticCurveTo(x + 4, y - 80, X, Y + 20); c.stroke(); latawiec12(c, X, Y, 24, cn(K[0]), cn(K[1]), .3 + Math.sin(t * 1.4 + x) * .2, t + x); },
  bursztyn(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 2; if (i) { bryla12(c, x, y - 28, 34, t, x); bryla12(c, x + 34, y - 12, 17, t); } else { prost(c, x - 30, y - 74, 9, 78, 1, cn('#6a4020')); prost(c, x + 22, y - 74, 9, 78, 1, cn('#6a4020')); prost(c, x - 38, y - 82, 76, 12, 2, cn('#8f5a2c')); owal(c, x, y - 58, 9, 11, '#ffd870'); const m = c.globalAlpha; c.globalAlpha = m * (.25 + Math.sin(t * 3 + x) * .05); owal(c, x, y - 58, 40, 40, '#ffb84f'); c.globalAlpha = m; } },
  sloiki(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 3; sloik12(c, x, y + 3, 44 + i * 9, 66 + i * 16, t, x); if (i < 2) sloik12(c, x + 42, y + 3, 25, 34, t, x + 3, '#ffb0e8'); },
});

// ---------- ryby, władcy, relikty ----------
[
  [[0, 'Szpulka', 'krab', 18, ['#e86f5f', '#ffe8c0', '#5fa8ef'], 'pas1', 'Rozwija się tylko pod wiatr.'], [1, 'Podmuch', 'ryba', 20, ['#a8e0f8', '#ffffff', '#5f9fd0'], '', 'Czujesz go, zanim go zobaczysz.'], [2, 'Ogoniasta Wstęga', 'wegorz', 12, ['#ff8fb0', '#ffe08f', '#5fc0a0'], 'pasy', 'Kokardki wiąże sama, na dobranoc.'], [3, 'Szybownica', 'plaszczka', 27, ['#5fa8ef', '#fff4d0', '#ff7f5f'], 'luski', 'Ostatni raz machnęła płetwą wczoraj.'], [4, 'Zerwany Sznurek', 'meduza', 28, ['#ffd24f', '#fff8d8', '#ff6f6f'], '', 'Wolny. Trochę mu z tym dziwnie.'], [6, 'Pierwszy Wiatr', 'miecz', 21, ['#e8f8ff', '#8fd0ff', '#ffd24f'], 'pas1', 'Od niego nauczyły się wiać pozostałe.']],
  [[0, 'Grudka', 'kula', 17, ['#e89a3f', '#ffe0a0', '#8f5020'], 'kropki', 'Myślisz, że kamień. Ona też tak myśli.'], [1, 'Sztygar', 'krab', 20, ['#8f6038', '#ffd070', '#4a2c18'], 'pas1', 'Ma kask. Nie pytaj skąd.'], [2, 'Żywiczka', 'wegorz', 13, ['#ffb84f', '#fff0c0', '#c86a1f'], '', 'Klei się do każdego, kto ją polubi.'], [3, 'Lampnik', 'latarnia', 27, ['#4a2c18', '#ffd870', '#ff9f3f'], 'pasy', 'Świeci tylko na nocnej zmianie.'], [4, 'Uwięziona Chwila', 'zolwryba', 28, ['#d8842f', '#ffe8b0', '#6a3410'], 'luski', 'Od czterdziestu milionów lat zaraz ruszy.'], [6, 'Serce Złoża', 'kalmar', 29, ['#ff9a2f', '#fff4c0', '#a8480f'], 'kropki', 'Kopalnia bije w jego rytmie.']],
  [[0, 'Nakrętka', 'krab', 17, ['#c8905a', '#cfe4ff', '#4a4a80'], '', 'Pasuje do każdego słoika oprócz swojego.'], [1, 'Kapuśniaczek', 'ryba', 18, ['#8f98d0', '#e0e8ff', '#5f6ab0'], 'kropki', 'Drobny, uparty i zawsze w kołnierz.'], [2, 'Grzmotek', 'kula', 19, ['#5f5fa8', '#ffe88f', '#30305c'], 'pasy', 'Najpierw błyśnie, potem burknie.'], [3, 'Zaprawiona Chmura', 'meduza', 29, ['#b8c0e8', '#ffffff', '#ffb0e8'], '', 'Z odrobiną cukru. Zeszłoroczna.'], [4, 'Piorunochronka', 'miecz', 22, ['#ffe88f', '#ffffff', '#5f6ab0'], 'pas1', 'Zbiera na siebie cudze kłopoty.'], [6, 'Cisza Przed', 'rekin', 28, ['#1c2050', '#8f98d0', '#ffe88f'], 'blizny', 'Gdy ją widzisz, już za późno na parasol.']],
].forEach((l, i) => l.forEach(([r, n, s, h, c, p, d]) => nowaRyba('m' + (16 + i) + r, 25 + i, r, n, s, h, c, p, 0, d)));
[
  ['Pan Przeciąg', 'plaszczka', 34, ['#a8e0f8', '#ffffff', '#ff8f6f'], 'pasy', 'Trzaska drzwiami, których tu nie ma.'],
  ['Nadsztygar Karbid', 'krab', 33, ['#6a3a18', '#ffc85f', '#ff7f2f'], 'blizny', 'Od lat szuka wyjścia. Nie dlatego, że chce wyjść.'],
  ['Ciotka Nawałnica', 'kalmar', 32, ['#3a3a78', '#cfe4ff', '#ffe88f'], 'luski', 'To ona zakręca słoiki. Nikt ich nie odkręci.'],
].forEach(([n, s, h, c, p, d], i) => { const z = 25 + i, w = { id: 'w' + z, n, z, r: 5, s, h, c, p, d, kg: [150, 300] }; WLADCY.push(w); RYBA[w.id] = w; });
RELIKTY.push(['Kokardka z ogona', 'Zawiązana na supeł, którego nie zna żaden żeglarz.'], ['Komar w bursztynie', 'Wciąż wygląda, jakby miał plany na wieczór.'], ['Pusty słoik', 'Przyłóż ucho, a usłyszysz deszcz.']);

// ---------- mutacje i pokazy ----------
[
  ['wietrzna', 'Wietrzna', 39, '#8fd8f8', '#ffffff', '#ff8f6f'], ['bursztynowa', 'Prabursztynowa', 44, '#e88a1f', '#ffe4a0', '#6a3410'], ['sloikowa', 'Burzowa', 48, '#3a3f88', '#cfe4ff', '#ffe88f'],
].forEach(([k, n, x, a, b, d]) => { MUTACJE[k] = { n, x, waga: 0, c: [a, b, d], tylko: '' }; PASYWY['m_' + k] = ['Własna mutacja: ' + n, v => `${v}% szans na mutację ${n} ×${x}, której nie daje zwykłe łowienie`]; });
const POKAZY12 = {
  eskadra: { n: 'Eskadra latawców', o: v => `co 5 s nadlatuje 6 latawców i każdy nurkuje w rybę: 6 trafień po +${v}% postępu`, co: 5, T: 2.4, kiedy: [.6, .82, 1.04, 1.26, 1.48, 1.7], ps: v => v, wstrzas: .2, tx: 'ESKADRA!', k: '#ff8f6f', nuty: [587, 784, 1175] },
  zywica: { n: 'Złota żywica', o: v => `co 6 s ryba zastyga w bursztynie na 2 s, a potem bryła pęka: +${v}% postępu`, co: 6, T: 2.6, kiedy: [.1, 2], ps: (v, i) => i ? v : 0, lod: 2, wstrzas: .5, tx: 'BURSZTYN!', k: '#ffb84f', nuty: [294, 440, 880] },
  sloikburz: { n: 'Burza ze słoika', o: v => `co 5 s otwiera się słoik z burzą: 7 piorunów po +${v}% postępu i hol 2,5× szybszy przez 2 s`, co: 5, T: 2.5, kiedy: [.7, .88, 1.06, 1.24, 1.42, 1.6, 1.78], ps: v => v, turbo: () => [2.5, 2], wstrzas: .4, tx: 'ODKRĘCONE!', k: '#cfe4ff', nuty: [110, 165, 1320] },
};
for (const k in POKAZY12) { POKAZY[k] = POKAZY12[k]; PASYWY[k] = [POKAZY[k].n, POKAZY[k].o]; }
Object.assign(RYSUJ_POKAZ, {
  eskadra(c, u, t, e) {
    const a = wjazd(u, .08, .88), K = [['#ff6f6f', '#ffd24f'], ['#5fa8ef', '#ffffff'], ['#8fd06f', '#ff9fd0'], ['#b88fff', '#ffe08f'], ['#ff9f4f', '#8fe8ff'], ['#ff7fb8', '#fff4d0']], T = 2.4;
    for (let i = 0; i < 9; i++) { const y = -60 - losZ(e.s, i) * 250, q = (t * 1.5 + losZ(e.s, i + 20)) % 1; c.globalAlpha = a * Math.sin(q * 3.14) * .5; prost(c, e.x - 330 + q * 560, y, 90, 2.5, 1, '#ffffff'); }
    for (let i = 0; i < 6; i++) { const h = .6 + i * .22, q = u * T, x0 = e.x + (i - 2.5) * 76, y0 = -225 - (i % 2) * 46, p = Math.max(0, Math.min(1, (q - h + .3) / .3)), p2 = p * p, X = x0 + (e.x - x0) * p2, Y = y0 + (0 - y0) * p2 + Math.sin(t * 5 + i) * 7 * (1 - p), w = q - h; if (w < .02) { c.globalAlpha = a * Math.min(1, q * 4); latawiec12(c, X - (1 - Math.min(1, q * 3)) * 260, Y, 32, ...K[i], p ? Math.atan2(e.x - x0, 200) * -p + 3.14 * p : Math.sin(t * 3 + i) * .25, t + i); } else if (w < .3) { const v = 1 - w / .3; c.globalAlpha = v; c.strokeStyle = K[i][0]; c.lineWidth = 9 * v; c.beginPath(); c.ellipse(e.x, 0, 24 + w * 420, 8 + w * 110, 0, 0, 7); c.stroke(); for (let j = 0; j < 6; j++) { const A = j * 1.047 + i; prost(c, e.x + Math.cos(A) * w * 280, -Math.abs(Math.sin(A)) * w * 420 - 8, 9, 5, 1, K[i][j % 2]); } } }
  },
  zywica(c, u, t, e) {
    const q = u * 2.6, a = wjazd(u, .06, .9);
    if (q < 2) { const r = 78 * Math.min(1, q * 3.2); c.globalAlpha = a * .3; owal(c, e.x, 14, r * 2.2, r * 1.7, '#ffb84f'); for (let i = 0; i < 7; i++) { const x = e.x + (i - 3) * 24, d = Math.max(0, Math.min(1, q * 4 - i * .22)); c.globalAlpha = a * .85 * (1 - d * .6); prost(c, x - 4, -210 + d * 40, 8, d * 180, 4, '#ffc870'); } c.globalAlpha = a * .8; bryla12(c, e.x, 12, r, t, e.s); c.globalAlpha = a * .6; for (let i = 0; i < 4; i++) { const v = Math.max(0, (q - 1.3 - i * .15) * 2); if (v) lamana(c, [[e.x, 12], [e.x + Math.cos(i * 1.7) * r * .5 * v, 12 + Math.sin(i * 1.7) * r * .4 * v], [e.x + Math.cos(i * 1.7 + .3) * r * Math.min(1, v), 12 + Math.sin(i * 1.7 + .3) * r * .8 * Math.min(1, v)]], '#fff4d0', 3); } }
    else { const v = (q - 2) / .6, z = 1 - v; c.globalAlpha = z; c.strokeStyle = '#ffe4a0'; c.lineWidth = 16 * z; c.beginPath(); c.arc(e.x, 10, 40 + v * 210, 0, 7); c.stroke(); for (let i = 0; i < 16; i++) { const A = i * .3927, d = 40 + v * (170 + losZ(e.s, i) * 120), X = e.x + Math.cos(A) * d, Y = 10 + Math.sin(A) * d * .8 + v * v * 90, r = 13 * (1 - v * .5); c.save(); c.translate(X, Y); c.rotate(t * 6 + i); wielokat(c, [[-r, r * .5], [0, -r], [r, r * .3]], i % 3 ? '#ffb84f' : '#ffe4a0'); c.restore(); } }
  },
  sloikburz(c, u, t, e) {
    const q = u * 2.5, a = wjazd(u, .08, .86), Y = -196, h = Math.min(1, q * 2.6); c.globalAlpha = a; c.save(); c.translate(e.x, Y + (1 - h) * -120); c.rotate(q > .5 ? 3.14 : 3.14 * Math.max(0, (q - .25) * 4)); sloik12(c, 0, 52, 84, 104, t, e.s); c.restore();
    if (q > .5) { const g = Math.min(1, (q - .5) * 3); for (let i = 0; i < 9; i++) { c.globalAlpha = a * .8 * g; owal(c, e.x + (i - 4) * 38 * g, Y + 74 + Math.sin(t * 2 + i) * 7, 44, 23, i % 2 ? '#4a5098' : '#6a72b8'); } for (let i = 0; i < 24; i++) { const d = (t * 1.8 + losZ(e.s, i)) % 1; c.globalAlpha = a * g * .5; prost(c, e.x + (losZ(e.s, i + 30) - .5) * 330 * g, Y + 90 + d * 130, 2, 18, 1, '#cfe4ff'); } }
    for (let i = 0; i < 7; i++) { const w = q - (.7 + i * .18); if (w < 0 || w > .2) continue; const v = 1 - w / .2, x0 = e.x + (losZ(e.s, i + 60) - .5) * 260, p = [[x0, Y + 84]]; for (let j = 1; j < 5; j++) p.push([x0 + (e.x - x0) * j / 5 + (losZ(i + j * 9, e.s * 99) - .5) * 48, Y + 84 + j * 26]); p.push([e.x, 6]); for (const [W, k] of [[17, '#8fb8ff66'], [8, '#ffe88f'], [3, '#ffffff']]) { c.globalAlpha = v; lamana(c, p, k, W * v); } owal(c, e.x, 4, 52 * v, 19 * v, '#ffffff'); }
  },
});

// ---------- wędki 177–184 ----------
const NR12 = WEDKI.length;
wyj('Sznurek od Nieba', null, [], [6.4, 3.65, .199, .72, 99999], '#ff8f6f', [['eskadra', 6], ['turbo', 95], ['m_wietrzna', 14]], '', 'Trzymaj mocno, bo odleci. Nagroda za wyprawę „Tam, gdzie wieje mocniej”.');
wyj('Kilof Złotnika', null, [], [6.6, 3.55, .204, .74, 99999], '#ffb84f', [['zywica', 32], ['turbo', 95], ['m_bursztynowa', 13]], 'ogien', 'Jedno uderzenie na czterdzieści milionów lat.');
wyj('Otwieracz do Burz', null, [], [6.8, 3.7, .21, .76, 99999], '#cfe4ff', [['sloikburz', 6], ['turbo', 105], ['m_sloikowa', 13]], 'gwiazdy', 'Pół obrotu w lewo i uciekaj.');
wyj('Szpon Wichrołapa', null, [], [6.6, 3.72, .204, .74, 99999], '#8fd8f8', [['eskadra', 7], ['tornado', 60], ['m_wietrzna', 15]], '', 'Trofeum za Wichrołapa.');
wyj('Żądło Praważki', null, [], [6.75, 3.6, .209, .755, 99999], '#ff9f3f', [['zywica', 36], ['stopczas', 3], ['m_bursztynowa', 15]], 'ogien', 'Trofeum za Praważkę.');
wyj('Król Przestworzy', 4000000000, [25], [6.95, 3.79, .2175, .775, 99999], '#ff7f7f', [['eskadra', 9], ['zorza', 3], ['turbo', 118], ['m_wietrzna', 18]], 'tecza', 'Wszystkie latawce świata słuchają jednego sznurka.');
wyj('Czterdzieści Milionów Lat', 6000000000, [26], [6.97, 3.76, .2185, .777, 99999], '#ffc85f', [['zywica', 48], ['wieloryb', 10], ['turbo', 118], ['m_bursztynowa', 18]], 'ogien', 'Tyle czekała, aż ktoś ją podniesie.');
wyj('Ostatnie Oberwanie Chmury', 10000000000, [27], [6.99, 3.79, .2195, .779, 99999], '#a8c0ff', [['sloikburz', 10], ['eskadra', 7], ['zorza', 3], ['turbo', 119], ['m_sloikowa', 20]], 'tecza', 'Dziesięć miliardów. Słoik gratis.');
for (const k of ['wietrzna', 'bursztynowa', 'sloikowa']) MUTACJE[k].tylko = 'Tylko z wędkami: ' + WEDKI.filter(w => (w.pas || []).some(p => p[0] === 'm_' + k)).map(w => w.n).join(', ');
Object.assign(OZDOBY, {
  szybowiec(c, r, k, t) { const m = c.globalAlpha; c.globalAlpha = m * .28; owal(c, 0, -r * .5, r * 1.8, r * 1.8, k); c.globalAlpha = m; latawiec12(c, 0, -r * .7, r * 1.25, k, '#ffe08f', Math.sin(t * 2) * .22, t); for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; c.globalAlpha = m * Math.sin(u * 3.14) * .7; prost(c, -r * 2 + u * r * 3, -r * 1.7 + i * r * .8, r * .8, r * .07, 1, '#ffffff'); } c.globalAlpha = m; },
  inkluzja(c, r, k, t) { bryla12(c, 0, -r * .45, r * 1.35, t, Math.sin(t) * .3); const m = c.globalAlpha; for (let i = 0; i < 4; i++) { const q = Math.max(0, Math.sin(t * 2 + i * 1.6)); c.globalAlpha = m * q; gwiazda(c, Math.cos(i * 1.9) * r * 1.1, -r * .45 + Math.sin(i * 1.9) * r, r * .34 * q, '#fff8d8', t, 4, .16); } c.globalAlpha = m; },
  sloikowa(c, r, k, t) { sloik12(c, 0, r * .75, r * 1.9, r * 2.3, t * 1.6, 1, k); },
});
[['bambus', 'szybowiec', 18], ['zar', 'inkluzja', 18], ['szklo', 'sloikowa', 18], ['kosc', 'szybowiec', 18], ['zloto', 'inkluzja', 18], ['tecza', 'szybowiec', 22], ['krolewski', 'inkluzja', 22], ['gwiezdny', 'sloikowa', 23]].forEach((w, i) => { WYGLADY[NR12 + i] = [w[0], w[1], w[2], 4]; });
RELIKT_OZDOBA.push('szybowiec', 'inkluzja', 'sloikowa'); RELIKT_KOLOR.push('#ff8f6f', '#ffb84f', '#cfe4ff');

// ---------- bestie ----------
[
  ['wichrolap', 'Wichrołap', 8, NR12 + 3, 'plaszczka', 38, ['#4f88b8', '#e8f8ff', '#ff8f6f'], 'pasy', 'Nie lata. To niebo się przed nim cofa.'],
  ['prawazka', 'Praważka', 8, NR12 + 4, 'miecz', 34, ['#c86a1f', '#ffe4a0', '#5f2c10'], 'luski', 'Wyszła z bursztynu. Jest głodna i ma zaległości.'],
].forEach(([id, n, od, w, s, h, c, p, d]) => { const b = { id: 'b-' + id, n, od, w, s, h, c, p, d, r: 5, wedka: w, z: 0, kg: [40000, 150000], bestia: true }; BESTIE.push(b); RYBA[b.id] = b; });

// ---------- wyprawy i fabuła ----------
WYPRAWY.push(
  { id: 'latawce', n: 'Tam, gdzie wieje mocniej', kto: 'Szop', po: 8, po2: 'krawedz', w: NR12, kroki: [
    { tx: 'Latawiec lata tylko temu, kto ma szybkie łapy. Pokaż swoje.', t: 'szybko', cel: 40 }, { tx: 'Materiał, listewki i sto kilometrów sznurka. Płatne z góry.', t: 'daj', cel: 400000000, otw: 25 }, { tx: 'Łąka Latawców jest na mapie. Trzymaj czapkę.', t: 'strefa', z: 25, cel: 50 }] },
  { id: 'kopalnia', n: 'Gorączka bursztynu', kto: 'Bóbr', po: 8, po2: 'latawce', w: NR12 + 1, kroki: [
    { tx: 'W kopalni jest ciasno. Najpierw naucz się nosić ciężary.', t: 'olb', cel: 70 }, { tx: 'Dwadzieścia mitów na szczęście, jak każe górniczy zwyczaj.', t: 'rzad', r: 5, cel: 20, otw: 26 }, { tx: 'Bursztynowa Kopalnia jest na mapie. Kask wisi przy wejściu.', t: 'strefa', z: 26, cel: 55 }] },
  { id: 'sloiki', n: 'Przetwory na zimę', kto: 'Czapla', po: 8, po2: 'kopalnia', w: NR12 + 2, kroki: [
    { tx: 'Burzę łapie się w burzę. Zmoknij porządnie.', t: 'mokro', cel: 60 }, { tx: 'Do słoików idą tylko odmienne sztuki.', t: 'mut', cel: 80 }, { tx: 'Szkło, gumki, zakrętki. Dużo zakrętek.', t: 'daj', cel: 1000000000, otw: 27 }, { tx: 'Zatoka Słoików jest na mapie. Niczego nie odkręcaj.', t: 'strefa', z: 27, cel: 60 }] },
);
FABULA.push(
  { n: 'Trzy znaki na niebie', kto: 'Kapitan', tx: 'Latawiec, kamień i błyskawica. Ktoś nas woła. Zabierz zapas żyłki.', t: 'rzad', r: 5, cel: 40, nag: 700000000 },
  { n: 'Spiżarnia świata', kto: 'Czapla', tx: 'Ktoś zbiera to morze do słoików. Pokażmy mu, ile go jeszcze zostało.', t: 'mut', cel: 150, nag: 1200000000 },
);
for (const [k, n] of [['atlas', RYBY.length], ['wladcy', 28], ['bestie', 13], ['relikty', 28], ['kompani', 26], ['wedki', 176]]) OSIAGNIECIA.find(o => o[0] === k)[2].push(n);

// ---------- kompani ----------
Object.assign(KOMPANI, {
  latawiatko: { n: 'Latawiątko', cena: 3000000000, p: ['turbo', 90], k: ['#ff7f6f', '#ffe08f', '#5fa8ef'], d: 'Trzeba je trzymać za ogonek. Ono trzyma ciebie.' },
  chmurek: { n: 'Chmurek ze Słoika', cena: 5000000000, p: ['mut', 1], k: ['#cfd8f8', '#ffffff', '#ffe88f'], d: 'Pada tylko wtedy, gdy się wzruszy.' },
});
{ const stary = rysujKompana, N = {
  latawiatko(c, a, b, d, t, o) { const h = -40 + Math.sin(t * 2) * 7; latawiec12(c, 0, h, 19, a, b, Math.sin(t * 1.7) * .16, t); owal(c, -6, h + 5, 3, 1.8, d); return [5, h - 2, 3]; },
  chmurek(c, a, b, d, t, o) { const h = -32 + Math.sin(t * 1.8) * 5; for (let i = 0; i < 4; i++) { const u = (t * 1.4 + i * .27) % 1; prost(c, -11 + i * 7, h + 9 + u * 20, 1.8, 6, 1, '#8fc8ff'); } for (const [x, y, r] of [[-12, 2, 10], [11, 2, 11], [-2, -6, 13], [2, 4, 12]]) owal(c, x, h + y, r, r * .85, a); owal(c, -4, h - 9, 7, 5, b); if (t % 4 < .2) lamana(c, [[0, h + 9], [-5, h + 18], [2, h + 20], [-3, h + 30]], d, 2.5); return [7, h - 2, 3]; },
  };
  rysujKompana = (c, id, x, y, kier, t, idzie) => { if (!N[id]) return stary(c, id, x, y, kier, t, idzie); const o = idzie ? -Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * .8; c.save(); c.translate(x, y); c.scale(kier, 1); const [a, b, r] = N[id](c, ...KOMPANI[id].k, t, o); owal(c, a, b, r * .92, t % 3.7 < .12 ? .4 : r, '#1a1412'); owal(c, a + .9, b - 1, r * .3, r * .3, '#fff'); c.restore(); }; }

// ---------- Tropy: trzy zagadki dziennie, u każdego te same ----------
// Rybę wylicza tropRyba() w gra.js i tropRyba() w serwer/kontrola.php: oba muszą liczyć tak samo.
const TROPY = {
  poziomy: [{ n: 'Łatwy trop', od: 0, do: 2, r: [1, 2], x: 40 }, { n: 'Trudny trop', od: 3, do: TAJNE - 1, r: [2, 3], x: 50 }, { n: 'Tajny trop', od: TAJNE, do: 99, r: [2, 3], x: 60 }],
  progi: [0, 6, 14, 25], mnoz: [3, 2, 1.4, 1], cel: 30, wedka: WEDKI.length,
  rangi: [[0, 'Ciekawski'], [3, 'Tropiciel'], [10, 'Detektyw'], [30, 'Inspektor'], [75, 'Komisarz Zatoki'], [150, 'Legenda Śledztw']],
};
POKAZY.lupa = { n: 'Wielka lupa', o: v => `co 5 s lupa skupia słońce na rybie: 5 trafień po +${v}% postępu, a ryba staje na 1 s`, co: 5, T: 2.4, kiedy: [.7, 1, 1.3, 1.6, 1.9], ps: v => v, lod: 1, wstrzas: .25, tx: 'MAM CIĘ!', k: '#ffe08f', nuty: [523, 659, 1047] };
PASYWY.lupa = [POKAZY.lupa.n, POKAZY.lupa.o];
RYSUJ_POKAZ.lupa = (c, u, t, e) => {
  const q = u * 2.4, a = wjazd(u, .08, .88), Y = -170 - Math.max(0, .5 - q) * 260, X = e.x + Math.sin(q * 2.4) * 22, moc = Math.max(0, Math.min(1, (q - .5) * 4));
  c.globalAlpha = a * .35 * moc; wielokat(c, [[X - 58, Y], [X + 58, Y], [e.x + 5, 2], [e.x - 5, 2]], '#fff0a8'); c.globalAlpha = a * .7 * moc; wielokat(c, [[X - 22, Y], [X + 22, Y], [e.x + 2, 2], [e.x - 2, 2]], '#ffffff');
  c.globalAlpha = a * .3; owal(c, X, Y, 62, 62, '#bfeaff'); c.globalAlpha = a; c.save(); c.translate(X, Y); c.rotate(.75); prost(c, -8, 62, 16, 86, 7, '#7a4a2c'); prost(c, -10, 62, 20, 14, 3, '#ffd24f'); c.restore();
  c.strokeStyle = '#c8902f'; c.lineWidth = 13; c.beginPath(); c.arc(X, Y, 62, 0, 7); c.stroke(); c.strokeStyle = '#ffe08f'; c.lineWidth = 6; c.beginPath(); c.arc(X, Y, 62, 0, 7); c.stroke(); c.globalAlpha = a * .8; c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.arc(X, Y, 44, 3.5, 4.5); c.stroke();
  for (const h of POKAZY.lupa.kiedy) { const w = q - h; if (w < 0 || w > .35) continue; const v = 1 - w / .35; c.globalAlpha = v; owal(c, e.x, 2, 44 * v, 18 * v, '#fff4c8'); c.strokeStyle = '#ffb84f'; c.lineWidth = 8 * v; c.beginPath(); c.ellipse(e.x, 2, 20 + w * 330, 7 + w * 90, 0, 0, 7); c.stroke(); for (let i = 0; i < 7; i++) { const A = i * .9 + h * 9; owal(c, e.x + Math.cos(A) * w * 260, -Math.abs(Math.sin(A)) * w * 330, 5 * v, 5 * v, i % 2 ? '#ffd24f' : '#ff8f4f'); } }
};
wyj('Lupa Detektywa', null, [], [6.3, 3.5, .196, .71, 99999], '#ffe08f', [['lupa', 7], ['turbo', 85], ['mut', 2]], 'gwiazdy', 'Widzi rybę, zanim ryba zobaczy wodę. Nagroda za 30 rozwiązanych tropów.');
OZDOBY.lupa12 = (c, r, k, t) => { const m = c.globalAlpha, y = -r * .8; c.globalAlpha = m * .35; owal(c, 0, y, r * 1.1, r * 1.1, '#bfeaff'); c.globalAlpha = m; c.strokeStyle = '#c8902f'; c.lineWidth = r * .3; c.beginPath(); c.arc(0, y, r * 1.1, 0, 7); c.stroke(); c.strokeStyle = k; c.lineWidth = r * .14; c.beginPath(); c.arc(0, y, r * 1.1, 0, 7); c.stroke(); const q = t * 1.6 % 6.283; owal(c, Math.cos(q) * r * .5, y + Math.sin(q) * r * .3, r * .24, r * .24, '#1a1412'); gwiazda(c, -r * .45, y - r * .5, r * .3, '#ffffff', t, 4, .18); };
WYGLADY[TROPY.wedka] = ['laska', 'lupa12', 18, 4];

// ---------- wędki 186–189: kuźnia, zegar i karuzela ----------
[
  ['kuta', 'Kuta', 27, '#5a6070', '#ff8f3f', '#ffe0a0'], ['zegarowa', 'Zegarowa', 33, '#c8983f', '#fff4d8', '#3a2a50'],
].forEach(([k, n, x, a, b, d]) => { MUTACJE[k] = { n, x, waga: 0, c: [a, b, d], tylko: '' }; PASYWY['m_' + k] = ['Własna mutacja: ' + n, v => `${v}% szans na mutację ${n} ×${x}, której nie daje zwykłe łowienie`]; });
const POKAZY13 = {
  kuznia: { n: 'Podwodna kuźnia', o: v => `co 6 s młot kuje nad rybą: trzy uderzenia, każde mocniejsze, po +${v}%, +${v * 2}% i +${v * 3}% postępu`, co: 6, T: 2.5, kiedy: [.7, 1.25, 1.8], ps: (v, i) => v * (i + 1), wstrzas: .45, tx: 'KUJ, PÓKI GORĄCE!', k: '#ff8f3f', nuty: [196, 247, 392] },
  zegar: { n: 'Wielki zegar', o: v => `co 7 s wybija północ: 6 uderzeń po +${v}% postępu, a ryba staje na 1,5 s`, co: 7, T: 3, kiedy: [.8, 1.1, 1.4, 1.7, 2, 2.3], ps: v => v, lod: 1.5, wstrzas: .3, tx: 'PÓŁNOC!', k: '#ffe0a0', nuty: [330, 262, 294, 196] },
  karuzela: { n: 'Karuzela lampionów', o: v => `co 5 s krąży 8 lampionów i każdy wpada w rybę: 8 trafień po +${v}% postępu i hol 2× szybszy przez 2 s`, co: 5, T: 2.6, kiedy: [.8, .98, 1.16, 1.34, 1.52, 1.7, 1.88, 2.06], ps: v => v, turbo: () => [2, 2], wstrzas: .2, tx: 'KARUZELA!', k: '#ff9fd0', nuty: [523, 659, 587, 784] },
};
for (const k in POKAZY13) { POKAZY[k] = POKAZY13[k]; PASYWY[k] = [POKAZY[k].n, POKAZY[k].o]; }
Object.assign(RYSUJ_POKAZ, {
  kuznia(c, u, t, e) {
    const q = u * 2.5, a = wjazd(u, .08, .88), h = POKAZY.kuznia.kiedy, nast = h.find(x => x > q - .12), p = nast ? Math.max(0, Math.min(1, 1 - (nast - q) / .42)) : 0, kat = nast ? -1.25 + p * p * 1.25 : -1.25 * Math.min(1, (q - h[2]) * 3);
    c.globalAlpha = a * .3; owal(c, e.x, 6, 170, 52, '#ff7a2f'); c.globalAlpha = a; wielokat(c, [[e.x - 74, 6], [e.x + 60, 6], [e.x + 96, 16], [e.x + 34, 32], [e.x + 26, 58], [e.x + 52, 76], [e.x - 52, 76], [e.x - 26, 58], [e.x - 34, 32], [e.x - 74, 26]], '#4a5060'); prost(c, e.x - 74, 4, 134, 8, 2, '#8a92a4');
    c.save(); c.translate(e.x + 168, -34); c.rotate(-kat * -1); prost(c, -176, -8, 190, 15, 6, '#7a4a2c'); prost(c, -208, -46, 58, 84, 9, '#5a6070'); prost(c, -208, -46, 58, 16, 6, '#9aa2b4'); prost(c, -208, 24, 58, 14, 5, '#ff9f4f'); c.restore();
    h.forEach((x, i) => { const w = q - x; if (w < 0 || w > .5) return; const v = 1 - w / .5, r = 1 + i * .45; c.globalAlpha = v; owal(c, e.x, 2, 60 * v * r, 22 * v * r, '#fff4d0'); c.strokeStyle = '#ff9f4f'; c.lineWidth = 10 * v; c.beginPath(); c.ellipse(e.x, 4, 30 + w * 420 * r, 10 + w * 110 * r, 0, 0, 7); c.stroke(); for (let j = 0; j < 16 + i * 6; j++) { const A = -3.14 * losZ(e.s, j + i * 40), d = w * (300 + losZ(e.s, j + 90) * 420) * r, X = e.x + Math.cos(A) * d, Y = Math.sin(A) * d * .8 + w * w * 620; c.globalAlpha = v; prost(c, X, Y, 9 * v, 4, 2, j % 3 ? '#ffb84f' : '#fff4d0'); } });
  },
  zegar(c, u, t, e) {
    const q = u * 3, a = wjazd(u, .1, .88), Y = -176, r = 116 * Math.min(1, q * 2.4), h = POKAZY.zegar.kiedy, ile = h.filter(x => x <= q).length, ost = h[ile - 1], w = ile ? q - ost : 9;
    c.globalAlpha = a * .28; owal(c, e.x, Y, r * 1.5, r * 1.5, '#ffe0a0'); c.globalAlpha = a; owal(c, e.x, Y, r, r, '#8a6428'); owal(c, e.x, Y, r * .92, r * .92, '#e0b04f'); owal(c, e.x, Y, r * .82, r * .82, '#2a2040');
    for (let i = 0; i < 12; i++) { const A = i * .5236 - 1.5708, B = i < ile * 2; owal(c, e.x + Math.cos(A) * r * .69, Y + Math.sin(A) * r * .69, r * (i % 3 ? .035 : .06), r * (i % 3 ? .035 : .06), B ? '#fff4d8' : '#8a78a8'); }
    for (const [A, d, g, k] of [[-1.5708 + Math.min(1, q / .8) * 6.2832, .44, 9, '#ffe0a0'], [-1.5708 + Math.min(1, q / .8) * 25.133, .62, 5, '#ffffff']]) { c.save(); c.translate(e.x, Y); c.rotate(A); prost(c, -r * .08, -g / 2, r * d, g, 3, k); c.restore(); } owal(c, e.x, Y, r * .07, r * .07, '#e0b04f');
    const s = Math.sin(q * 6.3) * .45; c.save(); c.translate(e.x, Y + r * .9); c.rotate(s); prost(c, -3, 0, 6, 82, 3, '#8a6428'); owal(c, 0, 88, 17, 17, '#e0b04f'); owal(c, -5, 83, 5, 5, '#fff4d8'); c.restore();
    if (w < .32) { const v = 1 - w / .32; c.strokeStyle = '#ffe0a0'; c.globalAlpha = v; for (let j = 0; j < 2; j++) { c.lineWidth = 7 * v; c.beginPath(); c.arc(e.x, Y, r + w * 520 + j * 26, 0, 7); c.stroke(); } c.globalAlpha = v * .8; wielokat(c, [[e.x - 9 * v, Y + r], [e.x + 9 * v, Y + r], [e.x + 26 * v, 6], [e.x - 26 * v, 6]], '#fff4d8'); owal(c, e.x, 2, 66 * v, 22 * v, '#ffffff'); }
  },
  karuzela(c, u, t, e) {
    const q = u * 2.6, a = wjazd(u, .08, .9), K = ['#ff7f9f', '#ffc85f', '#8fe0a0', '#7fc8ff', '#c89fff', '#ff9f5f', '#7fe8e0', '#ff9fe0'], Y = -178, daszek = Math.min(1, q * 2.6);
    c.globalAlpha = a; for (let i = 0; i < 6; i++) { const x0 = -132 + i * 44; wielokat(c, [[e.x, Y - 104 * daszek], [e.x + x0 * daszek, Y - 38], [e.x + (x0 + 44) * daszek, Y - 38]], i % 2 ? '#fff4e0' : '#e85f8f'); } prost(c, e.x - 134 * daszek, Y - 40, 268 * daszek, 9, 4, '#ffc85f'); owal(c, e.x, Y - 108 * daszek, 9, 9, '#ffc85f');
    for (let i = 0; i < 8; i++) { const h = .8 + i * .18, p = Math.max(0, Math.min(1, (q - h + .34) / .34)), A = q * 3.4 + i * .7854, R0 = 128 * daszek, gl = Math.sin(A), x0 = e.x + Math.cos(A) * R0, y0 = Y + 42 + gl * 20, X = x0 + (e.x - x0) * p * p, Z0 = y0 + (0 - y0) * p * p, w = q - h; if (w < 0) { const m = 1 + gl * .22; if (!p) { c.globalAlpha = a * .5; c.strokeStyle = '#fff4e0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, Y - 34); c.lineTo(X, Z0 - 18 * m); c.stroke(); } c.globalAlpha = a * .32; owal(c, X, Z0, 36 * m, 36 * m, K[i]); c.globalAlpha = a; owal(c, X, Z0, 15 * m, 19 * m, K[i]); owal(c, X, Z0 + 2, 8 * m, 12 * m, '#fff8d8'); prost(c, X - 8 * m, Z0 - 21 * m, 16 * m, 5, 2, '#7a4a2c'); prost(c, X - 6 * m, Z0 + 16 * m, 12 * m, 4, 2, '#7a4a2c'); } else if (w < .4) { const v = 1 - w / .4; c.globalAlpha = v; owal(c, e.x, 0, 46 * v, 18 * v, '#fff8d8'); for (let j = 0; j < 9; j++) { const B = j * .698 + i, d = w * 330; gwiazda(c, e.x + Math.cos(B) * d, Math.sin(B) * d * .7 - w * 60, 11 * v, K[(i + j) % 8], t + j, 4, .3); } } }
  },
});
const NR13 = WEDKI.length;
wyj('Czeladnik Kowala', 25000000, [6], [4.2, 2.7, .158, .59, 99999], '#ff9f5f', [['kuznia', 3], ['turbo', 45], ['m_kuta', 9]], 'ogien', 'Pierwszy młot dostaje się za darmo. Kowadło już nie.');
wyj('Wędka z Wesołego Miasteczka', 90000000, [8], [4.7, 2.9, .168, .62, 99999], '#ff9fd0', [['karuzela', 3], ['turbo', 55], ['cena', 45]], 'tecza', 'Bilet ważny do ostatniej ryby.');
wyj('Kukułka o Północy', 250000000, [20], [5.4, 3.15, .183, .66, 99999], '#ffe0a0', [['zegar', 5], ['turbo', 70], ['m_zegarowa', 12]], 'gwiazdy', 'Spóźnia się tylko na śniadanie.');
wyj('Mistrz Trzech Młotów', 900000000, [26], [6.5, 3.58, .203, .735, 99999], '#ff7a3f', [['kuznia', 11], ['zegar', 6], ['turbo', 106], ['m_kuta', 18]], 'ogien', 'Kuje na zimno, na gorąco i na mokro.');
for (const k of ['kuta', 'zegarowa']) MUTACJE[k].tylko = 'Tylko z wędkami: ' + WEDKI.filter(w => (w.pas || []).some(p => p[0] === 'm_' + k)).map(w => w.n).join(', ');
Object.assign(OZDOBY, {
  mlot13(c, r, k, t) { const m = c.globalAlpha; c.globalAlpha = m * .3; owal(c, 0, -r * .5, r * 1.7, r * 1.7, k); c.globalAlpha = m; c.save(); c.translate(0, -r * .6); c.rotate(Math.sin(t * 2.4) * .18); prost(c, -r * 1.15, -r * .6, r * 2.3, r * 1.2, r * .25, '#5a6070'); prost(c, -r * 1.15, -r * .6, r * 2.3, r * .3, r * .15, '#9aa2b4'); prost(c, r * .75, -r * .6, r * .4, r * 1.2, r * .15, k); c.restore(); for (let i = 0; i < 4; i++) { const u = (t * .9 + i / 4) % 1; c.globalAlpha = m * (1 - u); owal(c, Math.sin(i * 2.2) * r * 1.2, -r * .6 - u * r * 1.8, r * .11, r * .11, '#ffd08f'); } c.globalAlpha = m; },
  zegar13(c, r, k, t) { const y = -r * .7; owal(c, 0, y, r * 1.2, r * 1.2, '#8a6428'); owal(c, 0, y, r, r, k); owal(c, 0, y, r * .82, r * .82, '#2a2040'); c.strokeStyle = '#fff4d8'; c.lineCap = 'round'; for (const [v, d, g] of [[.5, .42, .17], [6, .64, .1]]) { c.lineWidth = r * g; c.beginPath(); c.moveTo(0, y); c.lineTo(Math.cos(t * v) * r * d, y + Math.sin(t * v) * r * d); c.stroke(); } owal(c, 0, y, r * .12, r * .12, k); },
  karuzela13(c, r, k, t) { for (let i = 0; i < 5; i++) { const A = t * 1.6 + i * 1.2566, x = Math.cos(A) * r * 1.15, y = -r * .2 + Math.sin(A) * r * .25; owal(c, x, y, r * .27, r * .35, ['#ff7f9f', '#ffc85f', '#8fe0a0', '#7fc8ff', '#c89fff'][i]); } wielokat(c, [[0, -r * 2], [r * 1.35, -r * .85], [-r * 1.35, -r * .85]], k); wielokat(c, [[0, -r * 2], [r * .45, -r * .85], [-r * .45, -r * .85]], '#fff4e0'); prost(c, -r * 1.4, -r * .92, r * 2.8, r * .2, r * .1, '#ffc85f'); owal(c, 0, -r * 2.05, r * .18, r * .18, '#ffc85f'); },
});
[['zar', 'mlot13', 15, 3], ['tecza', 'karuzela13', 16, 3], ['zloto', 'zegar13', 17, 4], ['krolewski', 'mlot13', 20, 4]].forEach((w, i) => { WYGLADY[NR13 + i] = w; });

// ---------- wędki 190–192 i wyprawy o zachowaniach ryb (krok „styl”) ----------
const POKAZY14 = {
  poduszka: { n: 'Bitwa na poduszki', o: v => `co 6 s wielka poduszka spada na rybę: +${v}% postępu, a ryba zasypia na 2,5 s`, co: 6, T: 2.8, kiedy: [.9], ps: v => v, lod: 2.5, wstrzas: .3, tx: 'DOBRANOC!', k: '#c8b8ff', nuty: [392, 330, 262] },
  trampolina: { n: 'Grzybowa trampolina', o: v => `co 5 s ryba odbija się 4 razy od wielkiego grzyba, po +${v}% postępu, i hol 2× szybszy przez 2 s`, co: 5, T: 2.6, kiedy: [.6, 1.05, 1.5, 1.95], ps: v => v, turbo: () => [2, 2], wstrzas: .25, tx: 'HOP!', k: '#ff8f7f', nuty: [330, 440, 554, 740] },
};
for (const k in POKAZY14) { POKAZY[k] = POKAZY14[k]; PASYWY[k] = [POKAZY[k].n, POKAZY[k].o]; }
Object.assign(RYSUJ_POKAZ, {
  poduszka(c, u, t, e) {
    const q = u * 2.8, a = wjazd(u, .06, .88), p = Math.min(1, q / .9), y = -330 + p * p * 300, z = q > .9 ? Math.max(0, 1 - (q - .9) * 2.2) : 0, s = 1 + z * .3;
    c.save(); c.globalAlpha = a; c.translate(e.x, y); c.rotate((1 - p) * .9); c.scale(s, 2 - s); wielokat(c, [[-104, -40], [-84, -52], [84, -52], [104, -40], [92, 0], [104, 40], [84, 52], [-84, 52], [-104, 40], [-92, 0]], '#8f7fd8'); prost(c, -88, -46, 176, 92, 34, '#d8ccff'); prost(c, -88, -46, 176, 40, 30, '#efe8ff'); for (let i = 0; i < 6; i++) owal(c, -62 + i * 25, i % 2 ? 16 : -8, 6, 6, '#b8a4f8'); c.restore();
    if (q > .9) { const w = q - .9; for (let i = 0; i < 22; i++) { const A = losZ(e.s, i) * 6.28, d = 60 + w * (90 + losZ(e.s, i + 40) * 150), X = e.x + Math.cos(A) * d + Math.sin(t * 3 + i) * 10, Y = -40 + Math.sin(A) * d * .5 - 40 * Math.sin(Math.min(3.1, w * 2)) + w * 26; c.save(); c.globalAlpha = a * Math.max(0, 1 - w / 1.9); c.translate(X, Y); c.rotate(A + t * 1.5); owal(c, 0, 0, 13, 4.5, '#ffffff'); prost(c, -13, -.8, 26, 1.6, 0, '#c8b8ff'); c.restore(); }
      c.strokeStyle = '#ffffff'; c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const v = (w * .7 + i / 3) % 1, r = 10 + v * 16, X = e.x + 70 + v * 60, Y = -90 - v * 110; c.globalAlpha = a * Math.sin(v * 3.14); c.lineWidth = 5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + r, Y); c.lineTo(X, Y + r); c.lineTo(X + r, Y + r); c.stroke(); } }
  },
  trampolina(c, u, t, e) {
    const q = u * 2.6, a = wjazd(u, .08, .9), h = POKAZY.trampolina.kiedy, od = h.filter(x => x <= q), w = od.length ? q - od.at(-1) : 9, z = w < .3 ? Math.sin(w / .3 * 3.14) * .3 : 0, wst = Math.min(1, q * 3);
    c.globalAlpha = a; prost(c, e.x - 26, -46 * wst, 52, 70, 16, '#ffe8d0'); c.save(); c.translate(e.x, -44 * wst); c.scale(1 + z * .5, (1 - z) * wst); c.fillStyle = '#e85f4f'; c.beginPath(); c.ellipse(0, 0, 112, 66, 0, 3.14, 6.29); c.fill(); owal(c, 0, 0, 112, 15, '#c8463a'); for (const [x, y, r] of [[-66, -24, 13], [-20, -44, 16], [34, -38, 12], [72, -18, 10]]) owal(c, x, y, r, r * .8, '#fff4e8'); c.restore();
    const f = od.length < 4 && q > .15 ? Math.max(0, Math.min(1, od.length ? w / .45 : q / .6)) : 1, Y = -106 - Math.sin(f * 3.14) * (90 + od.length * 26); if (q < h[3] + .1) { c.save(); c.translate(e.x, Y); c.rotate(f * 6.28 * (od.length % 2 ? -1 : 1)); owal(c, 0, 0, 24, 14, '#ffd36f'); wielokat(c, [[-20, 0], [-40, -13], [-40, 13]], '#ffb04f'); owal(c, 11, -3, 3, 3, '#2a1a12'); c.restore(); }
    if (w < .5) { const v = 1 - w / .5; c.globalAlpha = a * v; c.strokeStyle = '#ffd0a0'; c.lineWidth = 8 * v; c.beginPath(); c.ellipse(e.x, -96, 40 + w * 330, 12 + w * 90, 0, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const A = -3.14 * losZ(e.s, i + od.length * 20), d = 30 + w * 340; owal(c, e.x + Math.cos(A) * d, -96 + Math.sin(A) * d * .8, 5 * v, 5 * v, i % 2 ? '#fff4e8' : '#ff8f7f'); } }
  },
});
const NR14 = WEDKI.length;
wyj('Budzik Śpiocha', null, [], [4.9, 3, .175, .64, 99999], '#c8b8ff', [['poduszka', 16], ['turbo', 55]], 'gwiazdy', 'Dzwoni tylko wtedy, gdy i tak już nie śpisz. Nagroda za wyprawę „Cicho, bo śpią”.');
wyj('Skakanka z Lianowej Wyspy', null, [], [5.7, 3.3, .188, .68, 99999], '#ff8f7f', [['trampolina', 6], ['turbo', 75]], 'tecza', 'Kto skusi, ten pływa. Nagroda za wyprawę „Hop, hop, hop”.');
wyj('Zawrót Głowy', null, [], [6.6, 3.6, .206, .745, 99999], '#7fe8d8', [['poduszka', 30], ['trampolina', 9], ['turbo', 105]], 'gwiazdy', 'Kręci się nawet wtedy, gdy stoi. Nagroda za wyprawę „W kółko Macieju”.');
[['bambus', 'ksiezyc', 18, 3], ['zar', 'serce', 18, 3], ['gwiezdny', 'dysk', 21, 4]].forEach((w, i) => { WYGLADY[NR14 + i] = w; });
WYPRAWY.push(
  { id: 'spiochy', n: 'Cicho, bo śpią', kto: 'Żółw', po: 6, w: NR14, kroki: [
    { tx: 'Są ryby, które drzemią na haczyku. Nie daj się nabrać, one się budzą.', t: 'styl', s: 'spioch', cel: 15 }, { tx: 'Teraz nocna zmiana. Kto śpi, ten nie łowi.', t: 'noc', cel: 40 }, { tx: 'Jeszcze trochę śpiochów i możesz iść się położyć.', t: 'styl', s: 'spioch', cel: 30 }] },
  { id: 'skoczki', n: 'Hop, hop, hop', kto: 'Bóbr', po: 8, po2: 'spiochy', w: NR14 + 1, kroki: [
    { tx: 'Skoczek zawsze zawraca przy krawędzi. Poczekaj tam na niego.', t: 'styl', s: 'skoczek', cel: 30 }, { tx: 'A teraz bez jednego potknięcia.', t: 'czysto', cel: 35 }, { tx: 'Sprinterzy obrazili się, że o nich zapomniałeś.', t: 'styl', s: 'sprinter', cel: 50 }] },
  { id: 'spirale', n: 'W kółko Macieju', kto: 'Czapla', po: 8, po2: 'skoczki', w: NR14 + 2, kroki: [
    { tx: 'Spirala buja się coraz szerzej. Trzymaj środek i nie patrz za długo.', t: 'styl', s: 'spirala', cel: 60 }, { tx: 'Oszust rusza w jedną stronę, a ucieka w drugą. Znam takich.', t: 'styl', s: 'oszust', cel: 60 }, { tx: 'Na koniec coś naprawdę rzadkiego.', t: 'rzad', r: 5, cel: 30 }] },
);

// Nowe pogody: szczęście i ceny nie wyższe niż w dane2.js, bo z tych liczb korzysta kontrola na serwerze
Object.assign(POGODY, {
  wiatr:     { n: 'Wietrznie',         waga: 14, szcz: .05, tempo: 1.35 },
  zacmienie: { n: 'Zaćmienie',         waga: 4,  szcz: .7,  tempo: 1 },
  przyplyw:  { n: 'Świecący przypływ', waga: 6,  szcz: .35, tempo: 1.15, cena: 1.2 },
});

// Ryby i mutacje, które biorą tylko podczas nowych pogód
Object.assign(WARUNKI, { wiatr: 'gdy wieje wiatr', zacmienie: 'w czasie zaćmienia', przyplyw: 'w świecącym przypływie' });
[
  ['w1', 0, 2, 'Czapkołap', 'ryba', 21, ['#d8904f', '#ffe8c0', '#5f8f4f'], 'pasy', 'wiatr', 'Zbiera wszystko, co wydrom zwieje z głowy.'],
  ['w2', 4, 3, 'Przeciąg', 'wegorz', 13, ['#a8c8d0', '#f4ffff', '#e0903f'], '', 'wiatr', 'Ktoś znowu nie domknął zatoki.'],
  ['w3', 7, 4, 'Halniak', 'plaszczka', 27, ['#6f8f5f', '#e8f0c0', '#d8643f'], 'luski', 'wiatr', 'Szybuje pod wodą tak, jak inni nad nią.'],
  ['w4', 2, 2, 'Półcień', 'kula', 20, ['#3a3550', '#ffcf8f', '#8f7fb0'], 'kropki', 'zacmienie', 'Jedna połowa śpi, druga pilnuje.'],
  ['w5', 5, 3, 'Koronnik', 'latarnia', 25, ['#1f1a30', '#ff9f4f', '#fff0c8'], '', 'zacmienie', 'Zapala lampkę, gdy słońce gaśnie.'],
  ['w6', 8, 4, 'Połykacz Południa', 'rekin', 28, ['#14121f', '#ffb05f', '#fff4d8'], 'blizny', 'zacmienie', 'Południe było pyszne. Prosi o dokładkę.'],
  ['w7', 1, 2, 'Iskierka Przypływu', 'meduza', 21, ['#2f9fe0', '#c8ffff', '#5fffd0'], '', 'przyplyw', 'Świeci, bo lubi, gdy ktoś patrzy.'],
  ['w8', 3, 3, 'Błękitny Knot', 'kalmar', 24, ['#1f6fd0', '#9ff0ff', '#e0ffff'], 'kropki', 'przyplyw', 'Pali się zimnym ogniem i nie parzy.'],
  ['w9', 6, 4, 'Latarnik Fali', 'miecz', 19, ['#0f4fa0', '#6fffe0', '#ffffff'], 'pas1', 'przyplyw', 'Prowadzi przypływ do brzegu od tysiąca lat.'],
].forEach(([id, z, r, n, s, h, c, p, w, d]) => nowaRyba(id, z, r, n, s, h, c, p, w, d));
Object.assign(MUTACJE, {
  halna:     { n: 'Halna',     x: 5,  waga: 28, c: ['#c8e8d8', '#ffffff', '#e0a04f'], w: 'wiatr' },
  zacmieniowa: { n: 'Zaćmieniowa',  x: 12, waga: 24, c: ['#15121f', '#ffa04f', '#fff0d0'], w: 'zacmienie' },
  planktonowa: { n: 'Planktonowa', x: 8, waga: 26, c: ['#1f8fff', '#c8ffff', '#4fffd0'], w: 'przyplyw' },
});

// ---------- wędki 193–195 i wyprawy pogodowe (krok „pog”, p: klucz z POGODY) ----------
const POKAZY15 = {
  wichura: { n: 'Liściasta wichura', o: v => `co 5 s wir liści okręca rybę: 5 podmuchów po +${v}% postępu i hol 2× szybszy przez 2 s`, co: 5, T: 2.6, kiedy: [.5, .9, 1.3, 1.7, 2.1], ps: v => v, turbo: () => [2, 2], wstrzas: .12, tx: 'FIUUU!', k: '#e0a04f', nuty: [294, 349, 392, 466, 523] },
  plankton: { n: 'Błękitna fala', o: v => `co 6 s świecąca fala zalewa rybę: 3 uderzenia po +${v}% postępu, a ryba zwalnia na 2 s`, co: 6, T: 2.8, kiedy: [.8, 1.3, 1.8], ps: v => v, lod: 2, wstrzas: .2, tx: 'CHLUP!', k: '#4fc8ff', nuty: [262, 392, 523] },
  zacma: { n: 'Czarne słońce', o: v => `co 7 s czarne słońce wschodzi nad rybą i wybucha koroną: +${v}% postępu, ryba zastyga na 2 s`, co: 7, T: 3, kiedy: [1.7], ps: v => v, lod: 2, wstrzas: .5, tx: 'ZAĆMIENIE!', k: '#ffb870', nuty: [147, 220, 440, 659] },
};
for (const k in POKAZY15) { POKAZY[k] = POKAZY15[k]; PASYWY[k] = [POKAZY[k].n, POKAZY[k].o]; }
Object.assign(RYSUJ_POKAZ, {
  wichura(c, u, t, e) {
    const q = u * 2.6, a = wjazd(u, .1, .86), K = ['#e0903f', '#c9b03f', '#7fae4f', '#d8643f'], s = Math.min(1, q * 2); c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const y = 20 - i * 34, r = (26 + i * 15) * s; c.globalAlpha = a * .34; c.strokeStyle = '#f0fbff'; c.lineWidth = 7 - i * .6; c.beginPath(); c.ellipse(e.x + Math.sin(t * 3 + i * .5) * 9, y, r, r * .24, 0, t * 9 + i, t * 9 + i + 4.2); c.stroke(); }
    for (let i = 0; i < 46; i++) { const h = losZ(e.s, i), A = t * (7 - h * 3) + i * 2.4, y = 26 - ((h * 240 + q * 130) % 240), r = (24 + (26 - y) * .46) * s, z = Math.sin(A); c.save(); c.globalAlpha = a * (.55 + z * .45); c.translate(e.x + Math.cos(A) * r + Math.sin(t * 3 - y * .015) * 9, y + z * r * .22); c.rotate(A * 1.7); c.scale(1, .4 + .6 * Math.abs(Math.sin(t * 5 + i))); c.fillStyle = K[i % 4]; c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(0, -8, 10, 0); c.quadraticCurveTo(0, 8, -10, 0); c.fill(); c.restore(); }
    for (const h of POKAZY.wichura.kiedy) { const w = q - h; if (w < 0 || w > .35) continue; const v = 1 - w / .35; c.globalAlpha = a * v; c.strokeStyle = '#fff4d8'; c.lineWidth = 7 * v; c.beginPath(); c.ellipse(e.x, 0, 30 + w * 400, 10 + w * 120, 0, 0, 7); c.stroke(); }
  },
  plankton(c, u, t, e) {
    const q = u * 2.8, a = wjazd(u, .08, .88), h = POKAZY.plankton.kiedy;
    for (let i = 2; i >= 0; i--) { const w = q - h[i] + .8, p = Math.max(0, Math.min(1, w / .8)), g = w > .8 ? Math.max(0, 1 - (w - .8) / .7) : 1; if (w < 0 || !g) continue; const X = e.x - 330 * (1 - p * p), H = (92 + i * 26) * Math.sin(Math.min(1, p * 1.2) * 1.57) * (.35 + g * .65);
      const F = c.createLinearGradient(0, -H, 0, 46); F.addColorStop(0, ['#3fb0ff', '#3f8ff0', '#4fd0f0'][i]); F.addColorStop(1, ['#1f8fe000', '#1f6fd000', '#2fb0d800'][i]); c.globalAlpha = a * g * .9; c.fillStyle = F; c.beginPath(); c.moveTo(X - 210, 46); c.quadraticCurveTo(X - 90, 30, X - 34, -H * .8); c.quadraticCurveTo(X + 10, -H * 1.5, X + 62, -H * .72); c.quadraticCurveTo(X + 14, -H * .8, X + 26, -H * .2); c.quadraticCurveTo(X + 40, 26, X + 96, 46); c.closePath(); c.fill(); c.strokeStyle = '#c8ffff'; c.lineWidth = 5; c.beginPath(); c.moveTo(X - 34, -H * .8); c.quadraticCurveTo(X + 10, -H * 1.5, X + 62, -H * .72); c.stroke();
      for (let j = 0; j < 12; j++) { const L = losZ(e.s, j + i * 20), M = losZ(e.s, j + 60 + i * 20); c.globalAlpha = a * g * (.5 + .5 * Math.sin(t * 6 + j)); owal(c, X - 90 + L * 130, 30 - M * H * .9, 4, 4, j % 3 ? '#8fe8ff' : '#6fffd8'); }
      if (w > .8) for (let j = 0; j < 14; j++) { const v = w - .8, A = -3.14 * losZ(e.s, j + 90 + i * 9), d = 40 + v * 260; c.globalAlpha = a * g; owal(c, e.x + Math.cos(A) * d, Math.sin(A) * d * .8 + v * v * 180, 6 * g, 6 * g, j % 2 ? '#e0ffff' : '#4fc8ff'); } }
  },
  zacma(c, u, t, e) {
    const q = u * 3, a = wjazd(u, .08, .88), p = Math.min(1, q / 1.1), y = -40 - 120 * Math.sin(p * 1.57), w = q - 1.7, R = 46 * Math.min(1, q * 1.6), zas = Math.min(1, Math.max(0, (q - .7) / .8));
    for (let i = 0; i < 5; i++) { c.globalAlpha = a * .11; owal(c, e.x, y, R * (1.3 + i * .32), R * (1.3 + i * .32), '#ff9f4f'); } c.globalAlpha = a; for (let i = 0; i < 18; i++) { const A = i * .349 + t * .25, d = R * (1.25 + .5 * Math.sin(t * 3 + i * 2) ** 2 + (w > 0 ? Math.max(0, 1 - w) * 3.4 : 0)); wielokat(c, [[e.x + Math.cos(A - .09) * R, y + Math.sin(A - .09) * R], [e.x + Math.cos(A) * d, y + Math.sin(A) * d], [e.x + Math.cos(A + .09) * R, y + Math.sin(A + .09) * R]], i % 2 ? '#ffd08f' : '#fff0d0'); }
    owal(c, e.x, y, R, R, '#ffe08f'); c.save(); c.beginPath(); c.arc(e.x, y, R, 0, 7); c.clip(); owal(c, e.x + (1 - zas) * R * 2.2, y - (1 - zas) * R * .5, R * .97, R * .97, '#14101f'); c.restore();
    if (w > -.3 && w < .5) { const v = 1 - Math.abs(w - .1) / .4; gwiazda(c, e.x + R * .7, y - R * .7, 34 * Math.max(0, v), '#ffffff', t, 4, .16); }
    if (w > 0) { const v = Math.max(0, 1 - w / 1.2); for (let i = 0; i < 2; i++) { c.globalAlpha = a * v; c.strokeStyle = i ? '#ffb870' : '#fff4d8'; c.lineWidth = 11 * v; c.beginPath(); c.ellipse(e.x, y + (0 - y) * Math.min(1, w * 3), 40 + w * (330 - i * 110), 22 + w * (190 - i * 60), 0, 0, 7); c.stroke(); } for (let i = 0; i < 26; i++) { const A = losZ(e.s, i) * 6.28, d = w * (120 + losZ(e.s, i + 40) * 260); c.globalAlpha = a * v; owal(c, e.x + Math.cos(A) * d, y * (1 - Math.min(1, w * 2)) + Math.sin(A) * d * .7, 6 * v, 6 * v, i % 3 ? '#ffb870' : '#fff4d8'); } }
  },
});
Object.assign(OZDOBY, {
  wiatrak15(c, r, k, t) { const K = ['#e0903f', '#c9b03f', '#7fae4f', '#d8643f']; c.save(); c.translate(0, -r * .7); c.rotate(t * 2.6); for (let i = 0; i < 4; i++) { c.rotate(1.5708); wielokat(c, [[0, 0], [r * .5, -r * 1.35], [r * 1.05, -r * .6]], K[i]); wielokat(c, [[0, 0], [r * .5, -r * 1.35], [r * .34, -r * .5]], '#fff4e0'); } c.restore(); owal(c, 0, -r * .7, r * .24, r * .24, k); },
  kropla15(c, r, k, t) { const m = c.globalAlpha, y = -r * .7; c.globalAlpha = m * .28; owal(c, 0, y, r * 1.9, r * 1.9, k); c.globalAlpha = m; c.fillStyle = '#1f7fd8'; c.beginPath(); c.moveTo(0, y - r * 1.6); c.quadraticCurveTo(r * 1.35, y, 0, y + r * .95); c.quadraticCurveTo(-r * 1.35, y, 0, y - r * 1.6); c.fill(); for (let i = 0; i < 5; i++) { const u = (t * .4 + i / 5) % 1; c.globalAlpha = m * Math.sin(u * 3.14); owal(c, Math.sin(i * 2.6 + t) * r * .42, y + r * .6 - u * r * 1.3, r * .13, r * .13, i % 2 ? '#c8ffff' : '#6fffd8'); } c.globalAlpha = m; },
  zacma15(c, r, k, t) { const m = c.globalAlpha, y = -r * .75; c.globalAlpha = m * .3; owal(c, 0, y, r * 2, r * 2, '#ff9f4f'); c.globalAlpha = m; for (let i = 0; i < 12; i++) { const A = i * .5236 + t * .5, d = r * (1.45 + .3 * Math.sin(t * 2 + i * 2)); wielokat(c, [[Math.cos(A - .14) * r * .9, y + Math.sin(A - .14) * r * .9], [Math.cos(A) * d, y + Math.sin(A) * d], [Math.cos(A + .14) * r * .9, y + Math.sin(A + .14) * r * .9]], i % 2 ? k : '#fff0d0'); } owal(c, 0, y, r, r, '#fff0d0'); owal(c, 0, y, r * .9, r * .9, '#14101f'); owal(c, r * .62, y - r * .62, r * .2, r * .2, '#ffffff'); },
});
for (const k of ['planktonowa', 'zacmieniowa']) PASYWY['m_' + k] = ['Własna mutacja: ' + MUTACJE[k].n, v => `${v}% szans na mutację ${MUTACJE[k].n} ×${MUTACJE[k].x} w każdą pogodę`];
const NR15 = WEDKI.length;
wyj('Kołowrót Czterech Wiatrów', null, [], [5.6, 3.35, .186, .675, 99999], '#e0a04f', [['wichura', 5], ['turbo', 70]], '', 'Kręci się sam, a ty tylko udajesz, że pomagasz. Nagroda za wyprawę „Skąd dziś wieje”.');
wyj('Latarnia Przypływu', null, [], [6.1, 3.45, .196, .71, 99999], '#4fc8ff', [['plankton', 11], ['turbo', 85], ['m_planktonowa', 12]], 'gwiazdy', 'Morze samo ją zapala. Nagroda za wyprawę „Kiedy woda świeci”.');
wyj('Cień Południa', null, [], [6.8, 3.65, .209, .755, 99999], '#ffb870', [['zacma', 36], ['turbo', 110], ['m_zacmieniowa', 13]], 'ogien', 'Rzuca cień nawet na słońce. Nagroda za wyprawę „Kto zgasił słońce”.');
[['bambus', 'wiatrak15', 18, 3], ['lod', 'kropla15', 18, 4], ['zar', 'zacma15', 19, 4]].forEach((w, i) => { WYGLADY[NR15 + i] = w; });
WYPRAWY.push(
  { id: 'wiatry', n: 'Skąd dziś wieje', kto: 'Czapla', po: 7, w: NR15, kroki: [
    { tx: 'Porwało mi kapelusz. Ryby na pewno widziały, w którą stronę.', t: 'pog', p: 'wiatr', cel: 15 }, { tx: 'Wiatr goni ryby. Bądź szybszy od wiatru.', t: 'styl', s: 'sprinter', cel: 40 }, { tx: 'Jeszcze jeden wietrzny dzień i kapelusz się znajdzie.', t: 'pog', p: 'wiatr', cel: 30 }] },
  { id: 'swiatlo', n: 'Kiedy woda świeci', kto: 'Żółw', po: 8, po2: 'wiatry', w: NR15 + 1, kroki: [
    { tx: 'Widziałem to raz, sto lat temu. Woda świeciła jak lampa.', t: 'pog', p: 'przyplyw', cel: 12 }, { tx: 'Światło lubi spokojne ręce.', t: 'czysto', cel: 40 }, { tx: 'Złap trochę tego blasku na zapas.', t: 'pog', p: 'przyplyw', cel: 20 }] },
  { id: 'slonce', n: 'Kto zgasił słońce', kto: 'Bóbr', po: 8, po2: 'swiatlo', w: NR15 + 2, kroki: [
    { tx: 'Ja nic nie ruszałem. Słońce zgasło samo.', t: 'pog', p: 'zacmienie', cel: 8 }, { tx: 'Coś dużego musiało je połknąć. Szukaj największych.', t: 'olb', cel: 30 }, { tx: 'Następnym razem będziemy gotowi.', t: 'pog', p: 'zacmienie', cel: 12 }] },
);

// ---------- kompani i stroje pogodowe ----------
Object.assign(KOMPANI, {
  listek: { n: 'Listek Fruwajek', cena: 120000000, p: ['turbo', 50], k: ['#e0903f', '#ffd98f', '#8a4a1f'], d: 'Spadł z drzewa i postanowił nie lądować.' },
  kropelka: { n: 'Kropelka Świetlinka', cena: 350000000, p: ['podwoj', 24], k: ['#2f9fe8', '#c8ffff', '#5fffd8'], d: 'Nocą robi za lampkę, w dzień za kałużę.' },
  zacmik: { n: 'Zaćmik', cena: 1200000000, p: ['mut', .9], k: ['#1a1528', '#ffb05f', '#fff0d0'], d: 'Kładzie się na słońcu. Dosłownie.' },
});
{ const stary = rysujKompana, N = {
  listek(c, a, b, d, t, o) { const h = -38 + Math.sin(t * 2.2) * 8; c.save(); c.translate(0, h); c.rotate(Math.sin(t * 1.9) * .32); c.fillStyle = a; c.beginPath(); c.moveTo(-23, 5); c.quadraticCurveTo(-8, -21, 20, -9); c.quadraticCurveTo(15, 17, -23, 5); c.fill(); c.strokeStyle = d; c.lineCap = 'round'; c.lineWidth = 2; c.beginPath(); c.moveTo(-33, 9); c.quadraticCurveTo(-12, 3, 11, -5); c.moveTo(-9, 2); c.lineTo(-7, -7); c.moveTo(-3, 0); c.lineTo(1, 7); c.stroke(); owal(c, 10, 2, 3.4, 2, b); c.restore(); for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; owal(c, -26 - u * 22, h + 8 + Math.sin(t * 3 + i * 2) * 5, 2.4 * (1 - u), 1.5 * (1 - u), b); } return [6, h - 5, 2.8]; },
  kropelka(c, a, b, d, t, o) { const m = c.globalAlpha, h = -17 + o, z = 1 + Math.sin(t * 4) * .05; c.globalAlpha = m * .26; owal(c, 0, h, 30, 28, d); c.globalAlpha = m; c.save(); c.translate(0, h); c.scale(z, 2 - z); c.fillStyle = a; c.beginPath(); c.moveTo(-3, -31); c.quadraticCurveTo(21, -3, 16, 9); c.quadraticCurveTo(10, 18, 0, 18); c.quadraticCurveTo(-10, 18, -16, 9); c.quadraticCurveTo(-20, -4, -3, -31); c.fill(); owal(c, -7, 0, 3.6, 7, b, .3); c.restore(); for (let i = 0; i < 4; i++) { const u = (t * .5 + i / 4) % 1; c.globalAlpha = m * Math.sin(u * 3.14); owal(c, Math.sin(i * 2.4 + t) * 9, h + 12 - u * 25, 2, 2, i % 2 ? d : b); } c.globalAlpha = m; owal(c, 11, h + 7, 2.6, 1.5, '#ff9fc0'); return [6, h + 1, 3.2]; },
  zacmik(c, a, b, d, t, o) { const h = -15 + o, r = c.globalAlpha; for (let i = 0; i < 10; i++) { const A = i * .628 + t * .4, q = 21 + Math.sin(t * 3 + i * 2) * 3; wielokat(c, [[Math.cos(A - .16) * 15, h + Math.sin(A - .16) * 13], [Math.cos(A) * q, h + Math.sin(A) * q * .9], [Math.cos(A + .16) * 15, h + Math.sin(A + .16) * 13]], i % 2 ? b : d); } c.strokeStyle = a; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(-13, h + 6); c.quadraticCurveTo(-30, h + 4, -27, h - 12 + Math.sin(t * 3) * 4); c.stroke(); owal(c, -27, h - 13 + Math.sin(t * 3) * 4, 3.4, 3.4, b); owal(c, 0, h, 16, 14.5, a); wielokat(c, [[-3, h - 11], [0, h - 25], [7, h - 13]], a); wielokat(c, [[6, h - 12], [14, h - 23], [15, h - 7]], a); wielokat(c, [[8, h - 13], [13, h - 19], [13.4, h - 10]], b); for (const x of [-7, 5]) owal(c, x, h + 14, 4.5, 2.6, a); owal(c, 5, h - 2, 4.6, 5, b); owal(c, 12.6, h - 1, 3, 4, b); c.globalAlpha = r; return [5.6, h - 2, 2.8]; },
  };
  rysujKompana = (c, id, x, y, kier, t, idzie) => { if (!N[id]) return stary(c, id, x, y, kier, t, idzie); const o = idzie ? -Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * .8; c.save(); c.translate(x, y); c.scale(kier, 1); const [a, b, r] = N[id](c, ...KOMPANI[id].k, t, o); owal(c, a, b, r * .92, t % 3.7 < .12 ? .4 : r, '#1a1412'); owal(c, a + .9, b - 1, r * .3, r * .3, '#fff'); c.restore(); }; }
Object.assign(STROJE, {
  wiatrowskaz: { n: 'Wiatrowskaz', cena: 90000000, cz: 'wsk15', k: ['#d8643f', '#ffe0a8', '#7a5a3a'], sz: ['#e0a04f', '#a8642f'], d: 'Zawsze pokazuje, gdzie wieje. Rzadziej, gdzie biorą.' },
  slonce15: { n: 'Czarna korona słońca', cena: 1500000000, cz: 'zac15', k: ['#14101f', '#ffb05f', '#fff0d0'], sz: ['#3a2a50', '#ffb05f'], d: 'Grzeje w uszy, a nie świeci w oczy.' },
});
{ const stara = rysujCzapke, N = {
  wsk15(c, a, b, d, t) { owal(c, 2, -58, 19, 7, d); prost(c, .6, -84, 2.8, 26, 1.4, d); const q = Math.sin(t * 1.4) * .8 + Math.sin(t * 3.1) * .2, z = Math.cos(q); c.save(); c.translate(2, -83); c.scale(z, 1); prost(c, -19, -1.6, 38, 3.2, 1.6, b); wielokat(c, [[17, -7], [29, 0], [17, 7]], a); wielokat(c, [[-15, 0], [-26, -9], [-31, -8], [-24, 0], [-31, 8], [-26, 9]], a); c.restore(); owal(c, 2, -86, 4, 4, b); },
  zac15(c, a, b, d, t) { const y = -80 + Math.sin(t * 1.6) * 2, m = c.globalAlpha; c.globalAlpha = m * .25; owal(c, 2, y, 27, 27, b); c.globalAlpha = m; for (let i = 0; i < 12; i++) { const A = i * .5236 + t * .35, q = 20 + Math.sin(t * 2.4 + i * 2) * 4; wielokat(c, [[2 + Math.cos(A - .13) * 11, y + Math.sin(A - .13) * 11], [2 + Math.cos(A) * q, y + Math.sin(A) * q], [2 + Math.cos(A + .13) * 11, y + Math.sin(A + .13) * 11]], i % 2 ? b : d); } owal(c, 2, y, 13, 13, d); owal(c, 2, y, 11.6, 11.6, a); gwiazda(c, 11, y - 9, 5 + Math.sin(t * 3), '#ffffff', t, 4, .25); },
  };
  rysujCzapke = (c, t) => { const { cz, k } = STROJE[WYGLAD.id]; N[cz] ? N[cz](c, ...k, t) : stara(c, t); }; }

// Osiągnięcia: serwer liczy je tak samo ($n w kontrola.php)
OSIAGNIECIA.push(
  ['wyprawy', 'Ukończone wyprawy', [1, 5, 12, 24, WYPRAWY.length], s => WYPRAWY.filter(w => s.wyp[w.id] && s.wyp[w.id].k >= w.kroki.length).length],
  ['tropy', 'Rozwiązane tropy', [1, 5, 15, 30, 60], s => s.trop.n],
  ['pogodowe', 'Ryby z nowych pogód', [1, 3, 6, 9], s => RYBY.filter(r => ['wiatr', 'zacmienie', 'przyplyw'].includes(r.w) && s.atlas[r.id]).length],
);

// Dania z dwoma bonusami naraz
Object.assign(DANIA, {
  podmuch:  { n: 'Naleśnik na Wietrze',  skl: [[4, 0], [1, 1]], czas: 300, e: { tempo: .5, hol: .2 },  b: 'brania o 50% i hol o 20% szybsze', d: 'Podrzucony wczoraj. Wciąż leci.',            k: ['#f0c878', '#fff0c8', '#d8643f'] },
  galareta: { n: 'Świecąca Galareta',    skl: [[2, 1], [1, 2]], czas: 300, e: { mut: .8, szcz: .4 },   b: 'mutacje 1,8 raza częściej i +0,4 szczęścia',      d: 'Nie trzeba lampki, żeby trafić łyżką.',      k: ['#2f9fe8', '#8ff0ff', '#5fffd8'] },
  polmisek: { n: 'Półmisek Zaćmienia',   skl: [[2, 2], [1, 3]], czas: 360, e: { cena: .25, spok: .1 }, b: 'ryby warte 25% więcej i spokojniejsze',           d: 'Połowa talerza znika, zanim ktoś spróbuje.', k: ['#1f1a30', '#ffb05f', '#fff0d0'] },
});
{ const stare = rysujDanie, D = {
  podmuch(c, a, b, d, t) { const h = Math.sin(t * 2) * 5; c.lineCap = 'round'; c.strokeStyle = '#d8f4f0'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; c.globalAlpha = Math.sin(u * 3.14) * .8; c.beginPath(); c.moveTo(-44 + i * 30, 12 - u * 16); c.quadraticCurveTo(-32 + i * 30, 4 - u * 16, -20 + i * 30, 12 - u * 16); c.stroke(); } c.globalAlpha = 1; c.save(); c.translate(0, -26 + h); c.rotate(Math.sin(t * 1.6) * .22); owal(c, 0, 4, 42, 13, '#b87a34'); owal(c, 0, 0, 42, 13, a); owal(c, -4, -2, 30, 8, b); for (const [x, y] of [[-14, -3], [4, 0], [16, -4]]) owal(c, x, y, 4.5, 2.6, d); c.restore(); },
  galareta(c, a, b, d, t) { const q = Math.sin(t * 5) * 3; c.save(); c.globalAlpha = .28; owal(c, 0, -6, 50, 40, d); c.globalAlpha = .92; c.fillStyle = a; c.beginPath(); c.moveTo(-36, 22); c.quadraticCurveTo(-34 + q, -36, q, -38); c.quadraticCurveTo(34 + q, -36, 36, 22); c.closePath(); c.fill(); c.globalAlpha = .6; owal(c, -13 + q * .7, -16, 6, 14, b, .3); for (let i = 0; i < 6; i++) { c.globalAlpha = .55 + .45 * Math.sin(t * 3 + i * 2); owal(c, -20 + i * 8 + q * .4, 10 - (i * 17) % 32, 3, 3, i % 2 ? d : '#ffffff'); } c.restore(); },
  polmisek(c, a, b, d, t) { owal(c, 0, 10, 48, 15, d); owal(c, 0, 8, 41, 12, b); c.save(); c.beginPath(); c.ellipse(0, 8, 41, 12, 0, 0, 7); c.clip(); owal(c, 22 + Math.sin(t * .8) * 10, 8, 40, 14, a); c.restore(); for (let i = 0; i < 9; i++) { const A = 3.14 + i * .3927, r = 27 + Math.sin(t * 3 + i * 2) * 3; wielokat(c, [[Math.cos(A - .13) * 16, -10 + Math.sin(A - .13) * 16], [Math.cos(A) * r, -10 + Math.sin(A) * r], [Math.cos(A + .13) * 16, -10 + Math.sin(A + .13) * 16]], i % 2 ? b : d); } owal(c, 0, -10, 17, 17, d); owal(c, 0, -10, 15, 15, a); owal(c, 10, -21, 3, 3, '#ffffff'); },
  };
  rysujDanie = (c, id, t) => { if (!D[id]) return stare(c, id, t); owal(c, 0, 34, 64, 9, '#00000030'); owal(c, 0, 26, 62, 14, '#cfdde2'); owal(c, 0, 23, 62, 14, '#ffffff'); D[id](c, ...DANIA[id].k, t); }; }
