'use strict';
// Aktualizacja 11: trzy mapy (22–24), ryby, władcy, dwie bestie, wyprawy, wędki 169–176, pokazy, mutacje, kompani, stroje i łodzie.

// ---------- mapy 22–24 ----------
[
  { n: 'Szklarnia Zmierzchu', baza: 76000, dno: 330, woda: ['#4f8f8a', '#2a1f4f'], piach: '#6f5f7a', gory: '#5f5f8f', fl: 1, nieb: '#f0a0c8', godz: 19.3, pog: 'slonce', bon: { mut: 2.5, xp: 1.6 }, sila: 9, opis: 'Kwiaty otwierają się o zmroku. Mutacje 2,5 raza częściej.' },
  { n: 'Koralowa Katedra', baza: 98000, dno: 480, woda: ['#1f6f98', '#0a1040'], piach: '#3f4f8f', gory: '#2f4a80', fl: 1, nieb: '#2f4fa0', godz: .5, pog: 'slonce', bon: { szcz: 2, cena: 1.25 }, sila: 9, opis: 'Rafa świeci jak witraż. Dużo szczęścia i lepsze ceny.' },
  { n: 'Krawędź Świata', baza: 130000, dno: 620, woda: ['#7f9fe0', '#1f1a50'], piach: '#c8b8e0', gory: '#a898d0', fl: 3, nieb: '#ffc8b0', godz: 6.1, pog: 'zlota', bon: { szcz: 2.5, mut: 1.8, tempo: 1.3 }, sila: 9, opis: 'Dalej jest tylko światło. Ryby wracają stamtąd odmienione.' },
].forEach((s, i) => { s.od = 75500 + i * 3500; s.do = s.od + 3000; STREFY.push(s); });
[['Pawilon Nocnych Kwiatów', 'szklarnia'], ['Wyspa Organów', 'katedra'], ['Ostatni Brzeg', 'krawedz']].forEach(([n, typ], i) => WYSPY.push(nowaWyspa(n, 75500 + i * 3500, typ, ['skup', 'sklep', 'mistrz'])));
Object.assign(KOLORY_WYSP, { szklarnia: ['#5fa88a', '#6f5a78', '#473a58'], katedra: ['#5fc8d8', '#3f5f98', '#28386f'], krawedz: ['#f0dcc8', '#a890c0', '#6f5f98'] });
// Kwiat z płatkami: używany przez wyspy, wędki i pokaz
function kwiat11(c, x, y, r, o, k, k2, obr = 0, n = 7) { c.save(); c.translate(x, y); c.rotate(obr); for (let w = 0; w < 2; w++) for (let i = 0; i < n; i++) { c.save(); c.rotate((i + w * .5) * 6.2832 / n); c.scale(1, .35 + o * .65); c.fillStyle = w ? k2 : k; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * .42, -r * .4, -r * .3, -r * (w ? .75 : 1.02), 0, -r * (w ? .8 : 1.1)); c.bezierCurveTo(r * .3, -r * (w ? .75 : 1.02), r * .42, -r * .4, 0, 0); c.fill(); c.restore(); } owal(c, 0, 0, r * .2, r * .2, '#fff4b8'); c.restore(); }
Object.assign(DRZEWA, {
  szklarnia(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 3, h = 66 + i * 20, q = Math.sin(t * .8 + x) * 4, K = [['#ff8fc8', '#ffd0e8'], ['#a88fff', '#d8ccff'], ['#ffb86f', '#ffe4b8']][i], m = c.globalAlpha; c.strokeStyle = cn('#3f7f68'); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x - 13, y - h * .5, x + q, y - h); c.stroke(); for (const s of [-1, 1]) owal(c, x + s * 14, y - h * .4 + s * 8, 14, 6, cn('#4f9878'), s * -.5); c.globalAlpha = m * .3; owal(c, x + q, y - h, 42, 42, K[0]); c.globalAlpha = m; kwiat11(c, x + q, y - h, 27, .75 + Math.sin(t * .7 + x) * .2, K[0], K[1], t * .08); },
  katedra(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 2, m = c.globalAlpha; for (let j = 0; j < 5; j++) { const h = [54, 88, 118, 94, 62][j], X = x - 34 + j * 17, k = ['#5fe8f0', '#8f9fff', '#ff9fe0', '#7fffd0', '#c8a0ff'][(j + i) % 5]; prost(c, X - 6, y - h, 12, h + 4, [6, 6, 1, 1], cn(mieszaj(k, '#28386f', .55))); c.globalAlpha = m * (.55 + .45 * Math.sin(t * 2 + j * 1.3)); prost(c, X - 2.5, y - h + 7, 5, h * .55, 2.5, k); c.globalAlpha = m * .22 * (1 + Math.sin(t * 2 + j * 1.3)); owal(c, X, y - h, 17, 17, k); c.globalAlpha = m; } },
  krawedz(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 2, w = Math.sin(t * .7 + x) * 5; if (i) { prost(c, x - 27, y - 76, 11, 80, 1, cn('#e8dcf0')); prost(c, x + 17, y - 76, 11, 80, 1, cn('#d0c0e0')); c.strokeStyle = cn('#e8dcf0'); c.lineWidth = 11; c.beginPath(); c.arc(x + .5, y - 76, 22, 3.14, 6.29); c.stroke(); const m = c.globalAlpha; c.globalAlpha = m * (.5 + Math.sin(t * 1.3 + x) * .2); prost(c, x - 16, y - 88, 33, 90, [16, 16, 0, 0], '#ffe4b8'); c.globalAlpha = m; } else { wielokat(c, [[x - 16, y - 62 + w], [x, y - 98 + w], [x + 16, y - 62 + w], [x, y - 40 + w]], cn('#d8c8f0')); wielokat(c, [[x, y - 98 + w], [x + 16, y - 62 + w], [x, y - 40 + w]], cn('#b09cd8')); owal(c, x, y, 22, 5, cn('#8f7fb0')); gwiazda(c, x, y - 69 + w, 7, '#fff6d0', t * .5); } },
});

// ---------- ryby, władcy, relikty ----------
[
  [[0, 'Doniczkowiec', 'krab', 19, ['#c8785a', '#ffd8b8', '#5fa88a'], 'pas1', 'Nosi grządkę na plecach.'], [1, 'Pyłek', 'kula', 17, ['#ffe08f', '#fff8d8', '#ff9fc8'], 'kropki', 'Kichniesz i już go nie ma.'], [2, 'Pnącznik', 'wegorz', 12, ['#4f9878', '#c8f0c8', '#ff8fc8'], 'pasy', 'Oplata wszystko, najchętniej żyłkę.'], [3, 'Motylica', 'plaszczka', 26, ['#a88fff', '#ffe0f8', '#ffb86f'], 'kropki', 'Macha skrzydłami, których nie powinna mieć.'], [4, 'Damasceńska Panna', 'meduza', 29, ['#ff6f98', '#ffd8e4', '#ffffff'], '', 'Ma kolce. I pamięta.'], [6, 'Kwiat Jednej Nocy', 'latarnia', 27, ['#2f2458', '#ff9fd8', '#fff4b8'], 'luski', 'Zakwita raz. Właśnie teraz.']],
  [[0, 'Ministrancik', 'ryba', 18, ['#5fd8e8', '#ffffff', '#3f5f98'], 'pas1', 'Dzwoni łuskami na każdą falę.'], [1, 'Rurka', 'kalmar', 17, ['#8f9fff', '#e0e4ff', '#5fe8f0'], '', 'Gra jeden dźwięk, za to czysto.'], [2, 'Szybka z Rafy', 'plaszczka', 24, ['#ff9fe0', '#7fffd0', '#fff0a0'], 'luski', 'Przez jej płetwy widać jutro.'], [3, 'Świecznik', 'latarnia', 26, ['#28386f', '#ffe4a0', '#7fffd0'], 'pasy', 'Gaśnie dopiero o świcie.'], [4, 'Rozeta', 'kula', 28, ['#c8a0ff', '#5fe8f0', '#ff9fe0'], 'luski', 'Symetryczna z każdej strony.'], [6, 'Głos z Głębi', 'zolwryba', 31, ['#101c4f', '#8fe8ff', '#ff9fe0'], 'kropki', 'Śpiewa tak nisko, że czują to góry.']],
  [[0, 'Kamyczek z Brzegu', 'krab', 17, ['#c8b8e0', '#fff4e8', '#a890c0'], '', 'Ostatni, zanim skończył się świat.'], [1, 'Porannik', 'ryba', 21, ['#ffc8a0', '#fff0d8', '#ff8f8f'], 'pas1', 'Zawsze wstaje pierwszy.'], [2, 'Spadająca Pletwa', 'miecz', 18, ['#8fa8f0', '#ffffff', '#ffe08f'], 'pasy', 'Leci w dół od tygodnia. Zadowolona.'], [3, 'Pasterz Mgieł', 'meduza', 27, ['#e8dcf8', '#ffffff', '#a8c8ff'], '', 'Liczy obłoki. Zawsze brakuje jednego.'], [4, 'Złoty Równik', 'wegorz', 16, ['#ffd86f', '#fff8d8', '#ff9f6f'], 'pas1', 'Opasuje wszystko, co ma środek.'], [6, 'Co Jest Dalej', 'rekin', 26, ['#1a1548', '#fff0c8', '#ff9fc8'], 'kropki', 'Odpowiedź. Pytanie zgubiło się po drodze.']],
].forEach((l, i) => l.forEach(([r, n, s, h, c, p, d]) => nowaRyba('m' + (13 + i) + r, 22 + i, r, n, s, h, c, p, 0, d)));
[
  ['Ogrodnik Północy', 'krab', 31, ['#4f3f6f', '#ff9fd8', '#8fe8a8'], 'kropki', 'Przycina wszystko, co rośnie za wysoko.'],
  ['Wielki Organista', 'kalmar', 30, ['#1f2f78', '#7fffe0', '#ffb0f0'], 'pasy', 'Dziesięć macek, dziesięć klawiszy, jeden utwór.'],
  ['Odźwierna Świtu', 'plaszczka', 33, ['#ffd0a8', '#fff8e8', '#a890e0'], 'luski', 'Otwiera dzień. Czasem się spóźnia.'],
].forEach(([n, s, h, c, p, d], i) => { const z = 22 + i, w = { id: 'w' + z, n, z, r: 5, s, h, c, p, d, kg: [120, 240] }; WLADCY.push(w); RYBA[w.id] = w; });
RELIKTY.push(['Nasiono zmierzchu', 'Posadź je w dzień, a wzejdzie wieczorem.'], ['Odłamek rozety', 'Rzuca na ścianę kolor, którego nie ma w tęczy.'], ['Okruch horyzontu', 'Z bliska jest zupełnie zwyczajny.']);

// ---------- mutacje i pokazy ----------
[
  ['kwitnaca', 'Kwitnąca', 34, '#4f8f78', '#ff9fd0', '#fff4b8'], ['witrazowa', 'Witrażowa', 37, '#28386f', '#7fffe0', '#ff9fe0'], ['kresowa', 'Kresowa', 42, '#2a2060', '#ffd8a0', '#ffffff'],
  ['cmowa', 'Ćmowa', 32, '#6f6490', '#f0e4ff', '#ffe08f'],
].forEach(([k, n, x, a, b, d]) => { MUTACJE[k] = { n, x, waga: 0, c: [a, b, d], tylko: '' }; PASYWY['m_' + k] = ['Własna mutacja: ' + n, v => `${v}% szans na mutację ${n} ×${x}, której nie daje zwykłe łowienie`]; });
const POKAZY11 = {
  rozkwit: { n: 'Nocny rozkwit', o: v => `co 5 s pod rybą otwiera się ogromny kwiat: 5 trafień po +${v}% postępu, a ryba zasypia na 1,6 s`, co: 5, T: 2.4, kiedy: [.6, .85, 1.1, 1.35, 1.6], ps: v => v, lod: 1.6, tx: 'ROZKWIT!', k: '#ff9fd0', nuty: [523, 659, 988] },
  witraz: { n: 'Witraż', o: v => `co 5 s za rybą składa się witraż, a jego promienie trafiają 6 razy po +${v}% postępu`, co: 5, T: 2.4, kiedy: [.8, .98, 1.16, 1.34, 1.52, 1.7], ps: v => v, ciag: 1.6, wstrzas: .3, tx: 'WITRAŻ!', k: '#7fffe0', nuty: [392, 587, 784] },
  kres: { n: 'Koniec horyzontu', o: v => `co 6 s morze spada w gwiazdy: 5 trafień po +${v}% postępu, a hol jest 3× szybszy przez 2,5 s`, co: 6, T: 2.8, kiedy: [.7, 1, 1.3, 1.6, 1.9], ps: v => v, ciag: 2.4, turbo: () => [3, 2.5], wstrzas: .5, tx: 'KRES!', k: '#ffd8a0', nuty: [131, 523, 1047] },
};
for (const k in POKAZY11) { POKAZY[k] = POKAZY11[k]; PASYWY[k] = [POKAZY[k].n, POKAZY[k].o]; }
Object.assign(RYSUJ_POKAZ, {
  rozkwit(c, u, t, e) {
    const a = wjazd(u, .12, .8), o = Math.min(1, u * 2.4), r = 150 * (1 - (1 - o) ** 3); c.globalAlpha = a * .3; owal(c, e.x, -6, r * 1.6, r * .7, '#ff9fd0');
    for (const [m, k, k2, v] of [[1, '#b86fd8', '#ff9fd0', .25], [.66, '#ff8fc0', '#ffd0e4', -.35], [.36, '#ffd890', '#fff8d8', .5]]) { c.save(); c.translate(e.x, -12); c.scale(1, .52); c.globalAlpha = a * .92; kwiat11(c, 0, 0, r * m, o, k, k2, t * v, 9); c.restore(); }
    for (let i = 0; i < 30; i++) { const q = (losZ(e.s, i) + t * .55) % 1, X = e.x + (losZ(e.s, i + 40) - .5) * 290 + Math.sin(t * 2 + i) * 15; c.globalAlpha = a * Math.sin(q * 3.14); c.save(); c.translate(X, 4 - q * 230); c.rotate(t * 2 + i); owal(c, 0, 0, 7, 3.4, i % 3 ? '#ffb8dc' : '#fff4b8'); c.restore(); }
  },
  witraz(c, u, t, e) {
    const a = wjazd(u, .1, .82), Y = -150, K = ['#ff6f98', '#ffb84f', '#7fffd0', '#5fb8ff', '#b88fff', '#ff9fe0'];
    for (let w = 0; w < 3; w++) for (let i = 0; i < 12; i++) { const q = Math.max(0, Math.min(1, u * 3.6 - w * .35 - i * .05)); if (!q) continue; const A = i * .5236 + w * .26, r0 = 24 + w * 37, r1 = r0 + 34, od = (1 - q) * 230, p = (r, d) => [e.x + Math.cos(A + d) * (r + od), Y + Math.sin(A + d) * (r + od)]; c.globalAlpha = a * q * .82; wielokat(c, [p(r0, -.22), p(r1, -.24), p(r1 + 6, 0), p(r1, .24), p(r0, .22)], K[(i + w * 2) % 6]); c.globalAlpha = a * q; c.strokeStyle = '#1a2048'; c.lineWidth = 3; c.stroke(); }
    c.globalAlpha = a; owal(c, e.x, Y, 22, 22, '#fffbe0');
    if (u > .3) for (let i = 0; i < 6; i++) { const q = (u - .32) * 2.4 - i * .18; if (q < 0 || q > .55) continue; const x = e.x + (i - 2.5) * 42; for (const [w, z, k] of [[26, .35, K[i]], [8, .9, '#ffffff']]) { c.globalAlpha = a * z * (1 - q / .55); wielokat(c, [[x - 4, Y + 40], [x + 4, Y + 40], [e.x + (i - 2.5) * 9 + w, 26], [e.x + (i - 2.5) * 9 - w, 26]], k); } }
  },
  kres(c, u, t, e) {
    const a = wjazd(u, .14, .82), s = 240 * Math.min(1, u * 2.6); c.globalAlpha = a * .85; const g = c.createLinearGradient(0, -10, 0, 230); g.addColorStop(0, '#ffd8a0'); g.addColorStop(.18, '#5f4fb0'); g.addColorStop(1, '#0c0a2e00'); c.fillStyle = g; c.fillRect(e.x - s, 0, s * 2, 230);
    for (let i = 0; i < 46; i++) { const q = (losZ(e.s, i) + t * (.5 + losZ(i, 3) * .6)) % 1, X = e.x + (losZ(e.s, i + 60) - .5) * 2 * s; c.globalAlpha = a * (1 - q); prost(c, X, q * 210, 2.6, 26, 1.3, i % 3 ? '#cfe0ff' : '#ffe8c0'); }
    for (let i = 0; i < 5; i++) { const q = u * 2.8 - (.7 + i * .3); if (q < 0 || q > .4) continue; const v = 1 - q / .4; c.globalAlpha = v; c.strokeStyle = '#fff0d0'; c.lineWidth = 12 * v; c.beginPath(); c.ellipse(e.x, 0, 40 + q * 520, 9 + q * 80, 0, 0, 7); c.stroke(); gwiazda(c, e.x + (losZ(e.s, i + 5) - .5) * 160, -40 - losZ(e.s, i + 9) * 130, 34 * v, '#ffffff', t * 3, 4, .16); }
    c.globalAlpha = a; for (const [w, k] of [[9, '#ffb87f66'], [3, '#ffffff']]) lamana(c, [[e.x - s * 1.5, 0], [e.x + s * 1.5, 0]], k, w);
  },
});

// ---------- wędki 169–176 ----------
const NR11 = WEDKI.length;
wyj('Łodyga Zmierzchu', null, [], [6.1, 3.4, .192, .7, 99999], '#ff9fd0', [['rozkwit', 6], ['turbo', 80], ['m_kwitnaca', 13]], 'gwiazdy', 'Podlewać wyłącznie po zachodzie. Nagroda za wyprawę „Ogród po godzinach”.');
wyj('Batuta Organisty', null, [], [6.3, 3.5, .197, .72, 99999], '#7fffe0', [['witraz', 6], ['turbo', 85], ['m_witrazowa', 13]], 'lod', 'Morze milknie, gdy ją podnosisz.');
wyj('Klucz do Świtu', null, [], [6.6, 3.6, .205, .74, 99999], '#ffd8a0', [['kres', 7], ['turbo', 95], ['m_kresowa', 12]], 'tecza', 'Otwiera poranek. Zamyka usta niedowiarkom.');
wyj('Skrzydło Ćmy', null, [], [6.2, 3.5, .195, .71, 99999], '#d8c8ff', [['rozkwit', 5], ['zorza', 3], ['m_cmowa', 14]], 'gwiazdy', 'Trofeum za Ćmę Księżycową.');
wyj('Kostur Strażnika', null, [], [6.5, 3.55, .202, .73, 99999], '#a898e0', [['kres', 6], ['stopczas', 3], ['m_kresowa', 13]], 'lod', 'Trofeum za Strażnika Krawędzi.');
wyj('Bukiet Tysiąca Nocy', 700000000, [22], [6.3, 3.5, .198, .72, 99999], '#ff7fb8', [['rozkwit', 7], ['turbo', 95], ['m_kwitnaca', 15]], 'tecza', 'Każdy kwiat to jedna nieprzespana noc.');
wyj('Szklany Hymn', 1500000000, [23], [6.7, 3.65, .209, .75, 99999], '#8fb8ff', [['witraz', 8], ['wieloryb', 9], ['turbo', 105], ['m_witrazowa', 15]], 'lod', 'Kruchy tylko z wyglądu.');
wyj('Tam, Gdzie Kończy Się Mapa', 3000000000, [24], [6.95, 3.78, .218, .775, 99999], '#ffe4b8', [['kres', 10], ['witraz', 7], ['zorza', 3], ['turbo', 120], ['m_kresowa', 15]], 'tecza', 'Trzy miliardy. Dalej nikt jeszcze nie zarzucił.');
for (const k of ['kwitnaca', 'witrazowa', 'kresowa', 'cmowa']) MUTACJE[k].tylko = 'Tylko z wędkami: ' + WEDKI.filter(w => (w.pas || []).some(p => p[0] === 'm_' + k)).map(w => w.n).join(', ');
Object.assign(OZDOBY, {
  kielich(c, r, k, t) { const m = c.globalAlpha; c.globalAlpha = m * .3; owal(c, 0, -r * .4, r * 1.7, r * 1.7, k); c.globalAlpha = m; for (const s of [-1, 1]) owal(c, s * r * .7, r * .5, r * .65, r * .24, '#4f9878', s * -.5); kwiat11(c, 0, -r * .4, r * 1.25, .8 + Math.sin(t * 1.6) * .18, k, jasniej(k, .55), Math.sin(t * .6) * .25); for (let i = 0; i < 4; i++) { const u = (t * .5 + i / 4) % 1; c.globalAlpha = m * (1 - u); owal(c, Math.sin(i * 5 + t) * r, -r * .4 - u * r * 1.9, r * .11, r * .11, '#fff4b8'); } c.globalAlpha = m; },
  rozeta(c, r, k, t) { const m = c.globalAlpha, K = [k, '#ff9fe0', '#ffd86f', '#b88fff']; c.globalAlpha = m * .28; owal(c, 0, -r * .4, r * 1.8, r * 1.8, k); c.globalAlpha = m; c.save(); c.translate(0, -r * .4); c.rotate(t * .5); owal(c, 0, 0, r * 1.25, r * 1.25, '#1a2048'); for (let i = 0; i < 8; i++) { c.rotate(.7854); c.globalAlpha = m * (.75 + .25 * Math.sin(t * 3 + i)); wielokat(c, [[r * .3, -r * .1], [r * 1.1, -r * .34], [r * 1.18, 0], [r * 1.1, r * .34], [r * .3, r * .1]], K[i % 4]); } c.globalAlpha = m; owal(c, 0, 0, r * .26, r * .26, '#fffbe0'); c.restore(); },
  horyzont(c, r, k, t) { const m = c.globalAlpha; c.globalAlpha = m * (.32 + Math.sin(t * 2) * .08); owal(c, 0, -r * .4, r * 1.9, r * 1.5, k); c.globalAlpha = m; c.fillStyle = '#ffb87f'; c.beginPath(); c.arc(0, -r * .4, r * .95, 3.14, 6.29); c.fill(); c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(0, -r * .4, r * .6, 3.14, 6.29); c.fill(); for (let i = 0; i < 7; i++) { const a = 3.14 + i * .5236, l = r * (1.25 + .16 * Math.sin(t * 3 + i)); lamana(c, [[Math.cos(a) * r * 1.05, -r * .4 + Math.sin(a) * r * 1.05], [Math.cos(a) * l, -r * .4 + Math.sin(a) * l]], k, r * .11); } prost(c, -r * 1.4, -r * .44, r * 2.8, r * .15, r * .07, '#ffffff'); for (let i = 0; i < 5; i++) { const u = (t * .7 + i * .23) % 1; c.globalAlpha = m * (1 - u); prost(c, -r + i * r * .47, -r * .25 + u * r * .95, r * .1, r * .36, r * .05, '#a8b8ff'); } c.globalAlpha = m; },
  cma(c, r, k, t) { const f = .6 + Math.abs(Math.sin(t * 3)) * .4; for (const s of [-1, 1]) { c.save(); c.scale(s * f, 1); c.fillStyle = k; c.beginPath(); c.moveTo(0, -r * .4); c.bezierCurveTo(r * .6, -r * 1.7, r * 1.7, -r * 1.3, r * 1.35, -r * .3); c.quadraticCurveTo(r * .9, r * .1, 0, 0); c.fill(); owal(c, r * .55, r * .25, r * .5, r * .42, ciemniej(k, .2), .4); owal(c, r * .92, -r * .8, r * .24, r * .24, '#ffe08f'); owal(c, r * .92, -r * .8, r * .1, r * .1, '#3f3560'); c.restore(); } owal(c, 0, -r * .15, r * .16, r * .62, '#5f5480'); for (const s of [-1, 1]) lamana(c, [[0, -r * .7], [s * r * .35, -r * 1.25]], '#5f5480', r * .07); },
});
[['plecionka', 'kielich', 17], ['krysztal', 'rozeta', 17], ['zloto', 'horyzont', 18], ['gwiezdny', 'cma', 17], ['kosc', 'horyzont', 17], ['tecza', 'kielich', 20], ['swiatlo', 'rozeta', 20], ['krolewski', 'horyzont', 22]].forEach((w, i) => { WYGLADY[NR11 + i] = [TRZONY[w[0]] ? w[0] : 'swiatlo', w[1], w[2], 4]; });
RELIKT_OZDOBA.push('kielich', 'rozeta', 'horyzont'); RELIKT_KOLOR.push('#ff9fd0', '#7fffe0', '#ffd8a0');

// ---------- bestie ----------
[
  ['cma', 'Ćma Księżycowa', 8, NR11 + 3, 'plaszczka', 36, ['#8f84b8', '#f4ecff', '#ffe08f'], 'kropki', 'Leci do każdego światła. Twoja łódź ma latarnię.'],
  ['straznik', 'Strażnik Krawędzi', 8, NR11 + 4, 'zolwryba', 35, ['#5f5498', '#ffe4c8', '#a8c8ff'], 'blizny', 'Pilnuje, żeby nikt nie spadł. Albo nie wrócił.'],
].forEach(([id, n, od, w, s, h, c, p, d]) => { const b = { id: 'b-' + id, n, od, w, s, h, c, p, d, r: 5, wedka: w, z: 0, kg: [30000, 120000], bestia: true }; BESTIE.push(b); RYBA[b.id] = b; });

// ---------- wyprawy i fabuła ----------
WYPRAWY.push(
  { id: 'ogrod', n: 'Ogród po godzinach', kto: 'Żółw', po: 8, w: NR11, kroki: [
    { tx: 'Nocne kwiaty lubią odmieńców. Przynieś mi ich trochę.', t: 'mut', cel: 40 }, { tx: 'Szyby do szklarni same się nie wstawią.', t: 'daj', cel: 60000000, otw: 22 }, { tx: 'Szklarnia Zmierzchu jest na mapie. Zapylaj śmiało.', t: 'strefa', z: 22, cel: 40 }] },
  { id: 'organy', n: 'Koncert pod wodą', kto: 'Sowa', po: 8, po2: 'ogrod', w: NR11 + 1, kroki: [
    { tx: 'Organy stroi się nocą, kiedy morze śpi.', t: 'noc', cel: 70 }, { tx: 'Ani jednej fałszywej nuty.', t: 'czysto', cel: 80, otw: 23 }, { tx: 'Koralowa Katedra jest na mapie. Zajmij miejsce w pierwszym rzędzie.', t: 'strefa', z: 23, cel: 45 }] },
  { id: 'krawedz', n: 'Ostatni horyzont', kto: 'Kapitan', po: 8, po2: 'organy', w: NR11 + 2, kroki: [
    { tx: 'Za mapą czekają wielcy. Przywyknij do ciężaru.', t: 'olb', cel: 60 }, { tx: 'Piętnaście mitów, inaczej nie wypłyniemy.', t: 'rzad', r: 5, cel: 15 }, { tx: 'Lina musi sięgnąć końca świata. Liczą za metr.', t: 'daj', cel: 200000000, otw: 24 }, { tx: 'Krawędź Świata jest na mapie. Nie wychylaj się za bardzo.', t: 'strefa', z: 24, cel: 50 }] },
);
FABULA.push(
  { n: 'List w butelce z drugiej strony', kto: 'Sowa', tx: 'Ktoś odpisał. Zza krawędzi. Pyta, czy umiesz łowić.', t: 'rzad', r: 5, cel: 30, nag: 250000000 },
  { n: 'Wszystkie kolory morza', kto: 'Żółw', tx: 'Chcę zobaczyć sto odmian, zanim znów zasnę.', t: 'mut', cel: 100, nag: 400000000 },
);
for (const [k, n] of [['atlas', RYBY.length], ['wladcy', 25], ['bestie', 11], ['relikty', 25], ['kompani', 24], ['stroje', 27], ['lodzie', 25], ['wedki', 168]]) OSIAGNIECIA.find(o => o[0] === k)[2].push(n);

// ---------- kompani ----------
Object.assign(KOMPANI, {
  cmisia: { n: 'Ćmisia Latarenka', cena: 900000000, p: ['mut', .8], k: ['#d8c8ff', '#fff6d8', '#8f7fc0'], d: 'Świeci, żebyś widział, jak ładnie dziś łowisz.' },
  pegazik: { n: 'Konik Bryza', cena: 1800000000, p: ['turbo', 80], k: ['#7fe8e0', '#ffffff', '#ff9fd0'], d: 'Morski z urodzenia, lądowy z ciekawości.' },
});
{ const stary = rysujKompana, N = {
  cmisia(c, a, b, d, t, o) { const h = -30 + Math.sin(t * 2.6) * 6, f = .5 + Math.abs(Math.sin(t * 11)) * .5, m = c.globalAlpha; c.globalAlpha = m * .28; owal(c, 0, h + 4, 30, 30, '#ffe9a8'); c.globalAlpha = m; for (const s of [-1, 1]) { c.save(); c.translate(0, h); c.scale(s * f, 1); owal(c, 13, -8, 13, 11, a, -.5); owal(c, 10, 7, 9, 8, d, .4); owal(c, 14, -9, 4, 4, '#ffe08f'); c.restore(); } owal(c, 0, h, 7, 12, b); owal(c, 1, h - 13, 8, 7.5, b); lamana(c, [[-2, h - 19], [-7, h - 28]], d, 1.8); lamana(c, [[4, h - 19], [9, h - 28]], d, 1.8); owal(c, 0, h + 10, 5, 5, '#fff0a0'); return [4, h - 14, 2.8]; },
  pegazik(c, a, b, d, t, o) { c.strokeStyle = a; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(4, -30 + o); c.quadraticCurveTo(-11, -20 + o, -1, -9); c.quadraticCurveTo(6, 1, -5, 1); c.quadraticCurveTo(-13, -1, -9, -7); c.stroke(); owal(c, 1, -20 + o, 8, 11, a); owal(c, 4, -18 + o, 4.5, 8, b); for (let i = 0; i < 4; i++) wielokat(c, [[-3 - i * 1.5, -38 + i * 7 + o], [-13 - Math.sin(t * 5 + i) * 2, -39 + i * 7 + o], [-4 - i * 1.5, -32 + i * 7 + o]], d); owal(c, 5, -36 + o, 9, 8, a); prost(c, 9, -38 + o, 13, 6, 3, a); owal(c, -7, -21 + o, 5, 9, d, .6 + Math.sin(t * 13) * .3); return [7, -38 + o, 2.7]; },
  };
  rysujKompana = (c, id, x, y, kier, t, idzie) => { if (!N[id]) return stary(c, id, x, y, kier, t, idzie); const o = idzie ? -Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * .8; c.save(); c.translate(x, y); c.scale(kier, 1); const [a, b, r] = N[id](c, ...KOMPANI[id].k, t, o); owal(c, a, b, r * .92, t % 3.7 < .12 ? .4 : r, '#1a1412'); owal(c, a + .9, b - 1, r * .3, r * .3, '#fff'); c.restore(); }; }

// ---------- stroje ----------
// „Wianek z łąki” z dane5.js ma teraz klucz `laka`, bo `wianek` należy do stroju niżej i jest już w zapisach graczy
{ const l = Object.entries(STROJE); for (const [k] of l) delete STROJE[k]; for (const [k, v] of l) STROJE[k === 'wianek' ? 'laka' : k] = v; }
Object.assign(STROJE, {
  wianek: { n: 'Wianek o zmierzchu', cena: 1000000000, cz: 'wian11', k: ['#ff9fd0', '#ffd890', '#5fa88a'], sz: ['#b88fe0', '#7f5fa8'], d: 'Pszczoły przychodzą, ale tylko popatrzeć.' },
  aureola: { n: 'Poranna aureola', cena: 2500000000, cz: 'aur11', k: ['#ffe4a8', '#ffffff', '#ffb87f'], sz: ['#ffe4b8', '#e0a878'], d: 'Należy się za wstawanie o piątej na ryby.' },
});
{ const stara = rysujCzapke, N = {
  wian11(c, a, b, d, t) { c.strokeStyle = d; c.lineWidth = 6; c.beginPath(); c.ellipse(2, -57, 19, 5, 0, 0, 7); c.stroke(); for (let i = 0; i < 5; i++) kwiat11(c, -15 + i * 8.5, -59 + Math.abs(i - 2) * 1.6, 7.5, .85, i % 2 ? b : a, '#ffffff', t * .3 + i, 6); },
  aur11(c, a, b, d, t) { const y = -78 + Math.sin(t * 1.8) * 2.5, m = c.globalAlpha; c.globalAlpha = m * .3; owal(c, 2, y, 30, 15, a); c.globalAlpha = m; for (const [w, k] of [[6, d], [3, a], [1.2, b]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.ellipse(2, y, 20, 6.5, 0, 0, 7); c.stroke(); } for (let i = 0; i < 5; i++) { const q = t * 1.3 + i * 1.2566; gwiazda(c, 2 + Math.cos(q) * 20, y + Math.sin(q) * 6.5, 3.6, b, q); } },
  };
  rysujCzapke = (c, t) => { const { cz, k } = STROJE[WYGLAD.id]; N[cz] ? N[cz](c, ...k, t) : stara(c, t); }; }

// ---------- łodzie ----------
LODZIE.push(
  { n: 'Lilia Nocna', cena: 1500000000, v: 1950, k: '#6f4f98', k2: '#ff9fd0', typ: 0, oz3: 'lilia', fx: '#ff9fd0', d: 'Otwiera się po zmroku i pływa bez hałasu.' },
  { n: 'Wóz Jutrzenki', cena: 4000000000, v: 2050, k: '#fff0d8', k2: '#ffb87f', typ: 1, oz3: 'swit', fx: '#ffe4a8', d: 'Gdzie wpłynie, tam robi się rano.' },
);
{ const stara = rysujLodz, O = {
  lilia(c, w, t) { for (let i = 0; i < 7; i++) { const x = -w + 10 + i * (w * 2 - 20) / 6, a = (i - 3) * .24 + Math.sin(t * 1.3 + i) * .05; c.save(); c.translate(x, -5); c.rotate(a); c.fillStyle = i % 2 ? '#ff9fd0' : '#d88ff0'; c.beginPath(); c.moveTo(-10, 6); c.quadraticCurveTo(-13, -13, 0, -25); c.quadraticCurveTo(13, -13, 10, 6); c.fill(); c.restore(); } for (const x of [-w + 4, w - 4]) { const m = c.globalAlpha; c.globalAlpha = m * .4; owal(c, x, -22, 14, 14, '#fff4b8'); c.globalAlpha = m; owal(c, x, -22, 4, 4, '#fff8d8'); } },
  swit(c, w, t) { const m = c.globalAlpha; c.save(); c.translate(w - 4, -26); c.globalAlpha = m * .35; owal(c, 0, 0, 33, 33, '#ffd890'); c.globalAlpha = m; for (let i = 0; i < 10; i++) { c.save(); c.rotate(t * .5 + i * .6283); wielokat(c, [[14, -3], [27 + i % 2 * 6, 0], [14, 3]], '#ffc87f'); c.restore(); } owal(c, 0, 0, 14, 14, '#fff4d0'); c.restore(); for (const [y, k] of [[2, '#ffb87f'], [8, '#ffe4a8']]) lamana(c, [[-w + 8, y], [w - 12, y - 2]], k, 3); },
  };
  rysujLodz = (c, nr, x, y, kier, t, przod) => { stara(c, nr, x, y, kier, t, przod); const l = LODZIE[nr]; if (przod && l.oz3) { c.save(); c.translate(x, y); c.scale(kier, 1); O[l.oz3](c, l.typ > 1 ? 80 : 64, t); c.restore(); } }; }
