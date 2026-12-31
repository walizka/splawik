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
  ['wietrzna', 'Wietrzna', 39, '#8fd8f8', '#ffffff', '#ff8f6f'], ['bursztynowa', 'Bursztynowa', 44, '#e88a1f', '#ffe4a0', '#6a3410'], ['sloikowa', 'Burzowa', 48, '#3a3f88', '#cfe4ff', '#ffe88f'],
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
