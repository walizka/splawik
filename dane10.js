'use strict';
// Aktualizacja 10: trzy mapy (19–21), nowe bestie, wyprawy, wędki, wędki admina, tytuły, eventy admina, kompani, stroje i łodzie.

// ---------- mapy 19–21 ----------
[
  { n: 'Neonowe Zaułki', baza: 34000, dno: 380, woda: ['#3f2f9f', '#120a35'], piach: '#2f2358', gory: '#3a2470', fl: 3, nieb: '#ff4fc8', godz: 23, pog: 'deszcz', bon: { tempo: 1.6, szcz: .8 }, sila: 8, opis: 'Miasto pod szyldami. Brania szybsze o 60%.' },
  { n: 'Zatoka Zabawek', baza: 44000, dno: 300, woda: ['#5fc8e8', '#2f5fb0'], piach: '#ffd86f', gory: '#ff9f7f', fl: 0, nieb: '#c8ecff', godz: 11, pog: 'slonce', bon: { xp: 2, cena: 1.2 }, sila: 8, opis: 'Wszystko tu jest na sprężynę. Dwa razy więcej doświadczenia.' },
  { n: 'Oko Cyklonu', baza: 58000, dno: 540, woda: ['#4f7f98', '#0a1826'], piach: '#4a5560', gory: '#3f5060', fl: 2, nieb: '#7f98a8', godz: 18, pog: 'burza', bon: { mut: 2.5, szcz: 1.5 }, sila: 9, opis: 'Dookoła ryczy burza, a w środku biorą sekretne ryby.' },
].forEach((s, i) => { s.od = 65000 + i * 3500; s.do = s.od + 3000; STREFY.push(s); });
[['Bulwar Szyldów', 'neon'], ['Wyspa Sprężynka', 'zabawki'], ['Skała Piorunochron', 'burza']].forEach(([n, typ], i) => WYSPY.push(nowaWyspa(n, 65000 + i * 3500, typ, ['skup', 'sklep', 'mistrz'])));
Object.assign(KOLORY_WYSP, { neon: ['#5f3fa8', '#33235f', '#1f153f'], zabawki: ['#ffcf4f', '#e8705f', '#a84858'], burza: ['#7f909c', '#4f5d68', '#333e48'] });
Object.assign(DRZEWA, {
  neon(c, x, y, cn, t) { const i = Math.abs(Math.round(x / 128)) % 3, k = ['#ff4fc8', '#4fe8ff', '#c8ff4f'][i], m = c.globalAlpha; prost(c, x - 4, y - 104, 8, 108, 2, cn('#26203f')); prost(c, x - 30, y - 118, 60, 44, 7, '#160f2c'); c.globalAlpha = m * (.75 + Math.sin(t * 7 + x) * .25); c.strokeStyle = k; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 26, y - 114, 52, 36, 5); c.stroke(); if (i === 0) { owal(c, x - 3, y - 96, 13, 7, k); wielokat(c, [[x - 14, y - 96], [x - 22, y - 103], [x - 22, y - 89]], k); } else if (i === 1) gwiazda(c, x, y - 95, 13, k, 0); else for (let j = 0; j < 3; j++) prost(c, x - 16, y - 108 + j * 10, 32 - j * 8, 5, 2, k); c.globalAlpha = m * .2; owal(c, x, y - 96, 58, 44, k); c.globalAlpha = m; },
  zabawki(c, x, y, cn, t) { [['#5fa8e8', 0], ['#ffcf3f', 1], ['#ef5f5f', 2]].forEach(([k, i]) => { prost(c, x - 19 + (i % 2) * 5, y - 30 - i * 31, 32, 31, 4, cn(k)); owal(c, x - 3 + (i % 2) * 5, y - 15 - i * 31, 8, 8, '#ffffffcc'); }); c.save(); c.translate(x, y - 108); c.rotate(t * 1.5); for (const d of [-1, 1]) owal(c, d * 12, 0, 11, 8, cn('#d8dce8')); owal(c, 0, 0, 5, 5, cn('#8f98a8')); c.restore(); },
  burza(c, x, y, cn, t) { wielokat(c, [[x - 28, y + 4], [x - 15, y - 46], [x + 12, y - 58], [x + 30, y + 4]], cn('#56636e')); lamana(c, [[x, y - 50], [x, y - 128]], cn('#b8c4cc'), 4); owal(c, x, y - 130, 6, 6, '#ffe89a'); if ((t * .7 + x * .013) % 2.4 < .16) lamana(c, [[x, y - 132], [x + 13, y - 170], [x - 6, y - 196], [x + 16, y - 250]], '#e8f6ff', 3); },
});

// ---------- ryby, władcy, relikty ----------
[
  [[0, 'Żarówiec', 'kula', 19, ['#ffe04f', '#fffbd0', '#ff4fc8'], '', 'Wpada na pomysły i na sieci.'], [1, 'Taksiarz', 'ryba', 20, ['#ffc81f', '#26203f', '#ffffff'], 'pasy', 'Zna skrót. Dłuższy.'], [2, 'Didżej Skrzel', 'plaszczka', 24, ['#4fe8ff', '#2f1f6f', '#ff4fc8'], 'kropki', 'Gra do ostatniej bańki.'], [3, 'Nocny Kurier', 'miecz', 18, ['#ff4f7f', '#33235f', '#4fe8ff'], 'pas1', 'Zimna pizza, gorące tempo.'], [4, 'Hologryba', 'latarnia', 28, ['#4fffd8', '#c8a0ff', '#ff8fe8'], 'luski', 'Jest tu tylko w połowie.'], [6, 'Ostatni Szyld', 'rekin', 24, ['#160f2c', '#ff4fc8', '#c8ff4f'], 'pasy', 'Świeci, choć prąd odcięto dawno temu.']],
  [[0, 'Bączek', 'kula', 20, ['#ef5f5f', '#ffcf3f', '#5fa8e8'], 'pas1', 'Kręci się, póki ktoś patrzy.'], [1, 'Kaczka z Wanny', 'ryba', 24, ['#ffdf3f', '#fff6c0', '#ff8f2f'], '', 'Nie kwacze. Piszczy.'], [2, 'Ołowiany Kapral', 'miecz', 17, ['#4f6fb8', '#e8404f', '#ffd24f'], 'pas1', 'Na służbie od urodzin.'], [3, 'Kolejka Elektryczna', 'wegorz', 13, ['#e8504f', '#33434a', '#ffd24f'], 'pasy', 'Odjeżdża z toru drugiego.'], [4, 'Pluszowy Rekin', 'rekin', 26, ['#8fa8d8', '#ffffff', '#ff9fb8'], 'kropki', 'Gryzie, ale czule.'], [6, 'Pierwsza Zabawka', 'zolwryba', 29, ['#c88f5a', '#ffe8c0', '#ef5f5f'], 'blizny', 'Czekała na strychu właśnie na ciebie.']],
  [[0, 'Kropelnik', 'ryba', 17, ['#6f98b0', '#dceaf0', '#ffffff'], '', 'Zawsze trochę mokry.'], [1, 'Parasolnik', 'meduza', 23, ['#4f5d98', '#c8d0f0', '#ffd24f'], '', 'Wywija się przy wietrze.'], [2, 'Chmurołap', 'kalmar', 19, ['#8fa0ac', '#ffffff', '#4f6f80'], 'kropki', 'Trzyma niebo za rogi.'], [3, 'Grzmotnik', 'zolwryba', 27, ['#3f4f60', '#ffe04f', '#c8e8ff'], 'blizny', 'Najpierw go widać, potem słychać.'], [4, 'Jeździec Wichru', 'plaszczka', 29, ['#c8e8f0', '#4f7f98', '#ffffff'], 'luski', 'Nigdy nie wylądował.'], [6, 'Cisza Przed Burzą', 'wegorz', 17, ['#0f1c28', '#8fd8ff', '#ffe89a'], 'kropki', 'Kiedy ją słyszysz, jest za późno.']],
].forEach((l, i) => l.forEach(([r, n, s, h, c, p, d]) => nowaRyba('m' + (10 + i) + r, 19 + i, r, n, s, h, c, p, 0, d)));
[
  ['Burmistrz Neon', 'latarnia', 31, ['#2f1f6f', '#ff4fc8', '#4fe8ff'], 'pasy', 'Obiecał ciemność. Skłamał.'],
  ['Generał Sprężyna', 'krab', 29, ['#e8504f', '#ffcf3f', '#5fa8e8'], 'pas1', 'Nakręcony na sto lat naprzód.'],
  ['Matka Burz', 'meduza', 32, ['#33475a', '#c8e8ff', '#ffe04f'], '', 'Każdy piorun zna po imieniu.'],
].forEach(([n, s, h, c, p, d], i) => { const z = 19 + i, w = { id: 'w' + z, n, z, r: 5, s, h, c, p, d, kg: [100, 200] }; WLADCY.push(w); RYBA[w.id] = w; });
RELIKTY.push(['Zgasła literka', 'Bez niej szyld znaczy coś innego.'], ['Kluczyk do nakręcania', 'Pasuje do wszystkiego, co śpi.'], ['Butelkowany grzmot', 'Nie wstrząsać. Poważnie.']);
RELIKT_OZDOBA.push('piorun', 'klucz', 'kolba'); RELIKT_KOLOR.push('#ff4fc8', '#ffcf3f', '#8fd8ff');

// ---------- mutacje i pokazy ----------
[
  ['neonowa', 'Neonowa', 24, '#1f1440', '#ff4fc8', '#4fe8ff'], ['nakrecana', 'Nakręcana', 26, '#e8504f', '#ffcf3f', '#5fa8e8'], ['cyklonowa', 'Cyklonowa', 30, '#1f3444', '#c8e8ff', '#ffe04f'],
  ['kolosalna', 'Kolosalna', 28, '#7f2f1f', '#ffb07f', '#ffe8c8'], ['pradawna', 'Pradawna', 33, '#2f3f2a', '#b8c87f', '#fff0b0'], ['panelowa', 'Panelowa', 45, '#0a1a12', '#4fff8f', '#ffffff'],
].forEach(([k, n, x, a, b, d]) => { MUTACJE[k] = { n, x, waga: 0, c: [a, b, d], tylko: '' }; PASYWY['m_' + k] = ['Własna mutacja: ' + n, v => `${v}% szans na mutację ${n} ×${x}, której nie daje zwykłe łowienie`]; });
const POKAZY10 = {
  szyldy:  { n: 'Neonowa klatka', o: v => `co 4 s wokół ryby zapala się klatka z neonów: 3 trafienia po +${v}% postępu, ryba stoi przez 1,3 s`, co: 4, T: 1.8, kiedy: [.4, .75, 1.1], ps: v => v, lod: 1.3, tx: 'NEON!', k: '#ff4fc8', nuty: [440, 880, 1320] },
  zabawki: { n: 'Marsz zabawek', o: v => `co 5 s po wodzie maszeruje armia zabawek: 8 trafień po +${v}% postępu, a ryba biegnie w twoje pole`, co: 5, T: 2.2, kiedy: [.5, .65, .8, .95, 1.1, 1.25, 1.4, 1.55], ps: v => v, ciag: 2, tx: 'NAPRZÓD!', k: '#ffcf3f', nuty: [523, 523, 784] },
  cyklon:  { n: 'Oko cyklonu', o: v => `co 6 s nad rybą otwiera się cyklon: 4 pioruny po +${v}% postępu, a hol jest 3× szybszy przez 2,5 s`, co: 6, T: 2.4, kiedy: [.6, .95, 1.3, 1.65], ps: v => v, ciag: 2.4, turbo: () => [3, 2.5], wstrzas: .5, tx: 'CYKLON!', k: '#c8e8ff', nuty: [80, 120, 60] },
};
for (const k in POKAZY10) { POKAZY[k] = POKAZY10[k]; PASYWY[k] = [POKAZY[k].n, POKAZY[k].o]; }
Object.assign(RYSUJ_POKAZ, {
  szyldy(c, u, t, e) {
    const a = wjazd(u, .15, .7), K = ['#ff4fc8', '#4fe8ff', '#c8ff4f'];
    for (let j = 0; j < 3; j++) { const q = Math.max(0, Math.min(1, u * 3.4 - j * .55)); if (!q) continue; const r = 120 - j * 26 + (1 - q) * 190; for (const [w, z] of [[13, .22], [4, 1]]) { c.globalAlpha = a * q * z; c.strokeStyle = K[j]; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 6; i++) { const o = i * 1.0472 + j * .5 + t * (j % 2 ? 1 : -1); c.lineTo(e.x + Math.cos(o) * r, -34 + Math.sin(o) * r * .72); } c.stroke(); } }
    for (let i = 0; i < 14; i++) { const q = (losZ(e.s, i) + t * 1.3) % 1; c.globalAlpha = a * (1 - q); prost(c, e.x + (losZ(e.s, i + 9) - .5) * 230, 10 - q * 190, 4, 17, 2, K[i % 3]); }
  },
  zabawki(c, u, t, e) {
    const a = wjazd(u, .1, .85);
    for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, x = e.x + d * (390 - Math.min(1, u * 2.1) * (345 - i * 19)), y = -Math.abs(Math.sin(t * 9 + i)) * 13, k = ['#ef5f5f', '#5fa8e8', '#ffcf3f'][i % 3]; c.globalAlpha = a; prost(c, x - 9, y - 27, 18, 21, 4, k); owal(c, x, y - 34, 8, 8, '#ffe0c0'); prost(c, x - 8, y - 49, 16, 11, 2, '#33434a'); for (const s of [-5, 5]) prost(c, x + s - 2.5, y - 7, 5, 8 + Math.sin(t * 14 + i + s) * 3, 1, '#33434a'); c.save(); c.translate(x + d * 13, y - 17); c.rotate(t * 6); owal(c, 0, -5, 3, 5, '#d8dce8'); owal(c, 0, 5, 3, 5, '#d8dce8'); c.restore(); }
    if (u > .22 && u < .75) { const b = Math.floor(u * 15); gwiazda(c, e.x + (losZ(b, 2) - .5) * 80, -18 + (losZ(b, 4) - .5) * 44, 25, '#ffffff', b, 7, .4); }
  },
  cyklon(c, u, t, e) {
    const a = wjazd(u, .16, .8); for (let i = 0; i < 15; i++) { const v = i / 14, r = 36 + v * v * 225, y = -v * 330, x = e.x + Math.sin(t * 5 + v * 5) * 15 * (1 + v); c.globalAlpha = a * (.65 - v * .28); c.strokeStyle = i % 3 ? '#8fb0c0' : '#e8f6ff'; c.lineWidth = 9 - v * 3; c.beginPath(); c.ellipse(x, y, r, r * .2, 0, t * 9 + i, t * 9 + i + 4.6); c.stroke(); }
    for (let i = 0; i < 4; i++) { const q = u * 2.4 - (.6 + i * .35); if (q < 0 || q > .22) continue; const p = [[e.x + (losZ(e.s, i) - .5) * 150, -340]]; for (let j = 1; j < 6; j++) p.push([e.x + (losZ(e.s, i * 7 + j) - .5) * 70 * (1 - j / 6), -340 + j * 67]); c.globalAlpha = 1 - q / .22; lamana(c, p, '#ffe04f', 13); lamana(c, p, '#ffffff', 5); }
    c.globalAlpha = a * .6; owal(c, e.x, 4, 110, 14, '#c8e8ff');
  },
});

// ---------- wędki 156–168 ----------
const NR10 = WEDKI.length;
wyj('Neonowa Igła', null, [], [5, 3, .17, .62, 99999], '#ff4fc8', [['szyldy', 6], ['turbo', 55], ['m_neonowa', 14]], 'gwiazdy', 'Szyje światłem. Nagroda za wyprawę „Miasto, które nie śpi”.');
wyj('Nakręcany Marszałek', null, [], [5.3, 3.1, .176, .64, 99999], '#ffcf3f', [['zabawki', 4], ['turbo', 60], ['m_nakrecana', 14]], 'tecza', 'Dwa obroty kluczykiem i armia rusza.');
wyj('Gniew Cyklonu', null, [], [5.8, 3.3, .186, .67, 99999], '#8fc8e0', [['cyklon', 6], ['turbo', 75], ['m_cyklonowa', 13]], 'lod', 'W środku jest cicho. Tylko w środku.');
wyj('Szczypce Kolosa', null, [], [5.2, 3, .175, .63, 99999], '#e8704f', [['ciecia', 3], ['dzgn', 8], ['m_kolosalna', 14]], 'ogien', 'Trofeum za Homara Kolosa.');
wyj('Wąs Stulecia', null, [], [5.5, 3.1, .18, .66, 99999], '#9fb06f', [['macki', 20], ['cisza', 14], ['m_pradawna', 13]], '', 'Trofeum za Suma Stulecia.');
wyj('Kręgosłup Lewiatana', null, [], [6, 3.4, .19, .69, 99999], '#5fd8b8', [['przyplyw', 7], ['wieloryb', 8], ['turbo', 80], ['m_pradawna', 14]], 'lod', 'Trofeum za Lewiatana.');
wyj('Szyldowy Król', 150000000, [19], [5, 3, .174, .64, 99999], '#4fe8ff', [['szyldy', 8], ['turbo', 60], ['m_neonowa', 15]], 'tecza', 'Otwarte całą dobę.');
wyj('Skarb ze Strychu', 400000000, [20], [5.9, 3.3, .19, .68, 99999], '#ff9f7f', [['zabawki', 5], ['stopczas', 3], ['turbo', 85], ['m_nakrecana', 14]], 'gwiazdy', 'Leżał pod kocem, obok choinki.');
wyj('Tron Sztormu', 2000000000, [21], [6.9, 3.75, .216, .77, 99999], '#ffe04f', [['cyklon', 9], ['przyplyw', 7], ['zorza', 3], ['turbo', 115], ['m_cyklonowa', 14]], 'tecza', 'Dwa miliardy. Siadasz i pada na innych.');
// Wędki admina: tylko z panelu, bez sprzedaży, handlu i „wszystkich wędek”
wyj('Młot Moderatora', null, [], [6.5, 3.6, .205, .74, 99999], '#4fa8ff', [['piorun', 18], ['ciecia', 5], ['turbo', 90], ['m_panelowa', 12]], 'gwiazdy', 'Wędka admina. Ryby same przestają spamować.');
wyj('Złota Kamera', null, [], [6.6, 3.6, .208, .75, 99999], '#ffcf4f', [['disco', 14], ['laser', 7], ['turbo', 95], ['m_panelowa', 14]], 'tecza', 'Wędka admina. Każde branie idzie na żywo.');
wyj('Pióro Prezesa', null, [], [6.8, 3.7, .212, .76, 99999], '#e8c86f', [['midas', 60], ['supernowa', 28], ['turbo', 105], ['m_panelowa', 16]], 'ogien', 'Wędka admina. Podpisuje przelewy i ryby.');
wyj('Palec Admina', null, [], [6.95, 3.78, .218, .775, 99999], '#4fff8f', [['cyklon', 12], ['supernowa', 30], ['szyldy', 9], ['turbo', 118], ['m_panelowa', 25]], 'tecza', 'Wędka admina. Wskazuje rybę, a ryba wie, co robić.');
for (let i = NR10 + 9; i < NR10 + 13; i++) WEDKI[i].admin = true;
for (const k of ['neonowa', 'nakrecana', 'cyklonowa', 'kolosalna', 'pradawna', 'panelowa']) MUTACJE[k].tylko = 'Tylko z wędkami: ' + WEDKI.filter(w => (w.pas || []).some(p => p[0] === 'm_' + k)).map(w => w.n).join(', ');
[['swiatlo', 'szyld', 15], ['zloto', 'klucz', 14], ['gwiezdny', 'trabka', 14], ['koral', 'szczypce', 15], ['macka', 'hak', 14], ['kosc', 'kiel', 15], ['tecza', 'szyld', 18], ['plecionka', 'klucz', 17], ['kosmos', 'trabka', 18], ['metal', 'mlot', 16], ['zloto', 'kamera', 16], ['krolewski', 'pioro', 18], ['swiatlo', 'palec', 17]].forEach((w, i) => { WYGLADY[NR10 + i] = [...w, 4]; });
Object.assign(OZDOBY, {
  szyld(c, r, k, t) { const m = c.globalAlpha; c.globalAlpha = m * .3; owal(c, 0, -r * .3, r * 1.7, r * 1.4, k); c.globalAlpha = m; prost(c, -r * 1.2, -r * 1.1, r * 2.4, r * 1.6, r * .3, '#160f2c'); c.globalAlpha = m * (.8 + Math.sin(t * 9) * .2); c.strokeStyle = k; c.lineWidth = r * .16; c.beginPath(); c.roundRect(-r * 1.05, -r * .95, r * 2.1, r * 1.3, r * .2); c.stroke(); owal(c, r * .1, -r * .3, r * .5, r * .3, '#ffffff'); wielokat(c, [[-r * .3, -r * .3], [-r * .7, -r * .6], [-r * .7, 0]], '#ffffff'); c.globalAlpha = m; },
  trabka(c, r, k, t) { const m = c.globalAlpha; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const v = i / 5, w = r * (.25 + v * 1.05); c.globalAlpha = m * (1 - v * .3); c.strokeStyle = i % 2 ? '#ffffff' : k; c.lineWidth = r * .24; c.beginPath(); c.ellipse(Math.sin(t * 4 + i) * r * .12, r * .7 - v * r * 1.9, w, w * .28, 0, t * 6 + i, t * 6 + i + 4.8); c.stroke(); } c.globalAlpha = m; },
  szczypce(c, r, k, t) { const o = .25 + Math.abs(Math.sin(t * 2.5)) * .3; for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.rotate(o); c.fillStyle = k; c.beginPath(); c.moveTo(0, r * .7); c.quadraticCurveTo(r * 1.2, r * .1, r * .55, -r * 1.4); c.quadraticCurveTo(r * .35, -r * .5, 0, -r * .1); c.fill(); for (let i = 0; i < 3; i++) owal(c, r * (.42 - i * .1), -r * (.75 - i * .3), r * .1, r * .1, '#fff0dc'); c.restore(); } },
  mlot(c, r, k, t) { c.save(); c.rotate(Math.sin(t * 3) * .18); prost(c, -r * .14, -r * .4, r * .28, r * 1.5, r * .1, '#8f6440'); prost(c, -r * 1.05, -r * 1.2, r * 2.1, r * .95, r * .2, ciemniej(k, .25)); prost(c, -r * .75, -r * 1.2, r * 1.5, r * .95, 0, k); gwiazda(c, 0, -r * .72, r * .36, '#ffffff', 0); c.restore(); },
  kamera(c, r, k, t) { prost(c, -r * 1.1, -r * .9, r * 1.7, r * 1.3, r * .2, ciemniej(k, .2)); wielokat(c, [[r * .6, -r * .5], [r * 1.35, -r * .95], [r * 1.35, r * .45], [r * .6, 0]], k); for (const x of [-.65, .15]) { c.save(); c.translate(r * x, -r * 1.2); c.rotate(t * 2); owal(c, 0, 0, r * .42, r * .42, k); for (let i = 0; i < 3; i++) owal(c, Math.cos(i * 2.1) * r * .2, Math.sin(i * 2.1) * r * .2, r * .09, r * .09, '#33260f'); c.restore(); } if (t % 1 < .6) owal(c, -r * .8, -r * .6, r * .13, r * .13, '#ff3f3f'); },
  palec(c, r, k, t) { const m = c.globalAlpha; c.globalAlpha = m * (.25 + Math.sin(t * 4) * .1); owal(c, 0, -r * .3, r * 1.6, r * 1.6, k); c.globalAlpha = m; prost(c, -r * .7, -r * .1, r * 1.4, r, r * .3, '#ffffff'); prost(c, -r * .22, -r * 1.5, r * .44, r * 1.7, r * .22, '#ffffff'); for (let i = 0; i < 3; i++) lamana(c, [[-r * .1 + i * r * .28, r * .05], [-r * .1 + i * r * .28, r * .45]], '#b8c8c0', r * .07); prost(c, -r * .8, r * .7, r * 1.6, r * .32, r * .08, k); owal(c, 0, -r * 1.5, r * .3 * (1 + Math.sin(t * 6) * .3), r * .3 * (1 + Math.sin(t * 6) * .3), k); },
});

// ---------- bestie ----------
[
  ['homar', 'Homar Kolos', 6, NR10 + 3, 'krab', 30, ['#c8402f', '#ffb07f', '#ffe8c8'], 'blizny', 'Każdy krok to nowa zatoka.'],
  ['sum', 'Sum Stulecia', 7, NR10 + 4, 'zolwryba', 33, ['#4f5f3f', '#c8d09f', '#2f3a28'], 'kropki', 'Pamięta morze, zanim było słone.'],
  ['lewiatan', 'Lewiatan', 8, NR10 + 5, 'wegorz', 21, ['#1f5f5a', '#9ff0d8', '#ffe07a'], 'luski', 'Nie pływa w morzu. Morze pływa wokół niego.'],
].forEach(([id, n, od, w, s, h, c, p, d]) => { const b = { id: 'b-' + id, n, od, w, s, h, c, p, d, r: 5, wedka: w, z: 0, kg: [20000, 90000], bestia: true }; BESTIE.push(b); RYBA[b.id] = b; });

// ---------- wyprawy i fabuła ----------
WYPRAWY.push(
  { id: 'neon', n: 'Miasto, które nie śpi', kto: 'Szop', po: 8, w: NR10, kroki: [
    { tx: 'Ktoś zgasił mi szyld. Szukaj sprawcy po ciemku.', t: 'noc', cel: 40 }, { tx: 'Prąd kosztuje. Zwłaszcza różowy.', t: 'daj', cel: 15000000, otw: 19 }, { tx: 'Neonowe Zaułki są na mapie. Pogadaj z miejscowymi.', t: 'strefa', z: 19, cel: 30 }] },
  { id: 'zabawki', n: 'Klucz do dzieciństwa', kto: 'Bóbr', po: 8, w: NR10 + 1, kroki: [
    { tx: 'Zabawki biorą tylko od tych, którzy się nie mylą.', t: 'czysto', cel: 50 }, { tx: 'Przynieś im olbrzymy do zabawy.', t: 'olb', cel: 25, otw: 20 }, { tx: 'Zatoka Zabawek jest na mapie. Posprzątaj po sobie.', t: 'strefa', z: 20, cel: 35 }] },
  { id: 'cyklon', n: 'Tam, gdzie wieje', kto: 'Kapitan', po: 8, po2: 'sen', w: NR10 + 2, kroki: [
    { tx: 'W burzę się płynie, nie ucieka.', t: 'mokro', cel: 40 }, { tx: 'Pokaż mi dziesięć legend. Wiatr lubi legendy.', t: 'rzad', r: 4, cel: 10 }, { tx: 'Żagiel z ołowiu. Tani nie jest.', t: 'daj', cel: 40000000, otw: 21 }, { tx: 'Oko Cyklonu jest na mapie. Trzymaj czapkę.', t: 'strefa', z: 21, cel: 40 }] },
);
FABULA.push(
  { n: 'Mapa bez brzegów', kto: 'Sowa', tx: 'Dorysowałam trzy miejsca. Resztę dorysujesz ty.', t: 'mut', cel: 60, nag: 60000000 },
  { n: 'Zakład stulecia', kto: 'Szop', tx: 'Nie złowisz dwudziestu mitów. Zakład?', t: 'rzad', r: 5, cel: 20, nag: 90000000 },
  { n: 'Dom to woda', kto: 'Kapitan', tx: 'Wróć na ocean. Tam, gdzie wszystko się zaczęło drugi raz.', t: 'strefa', z: 8, cel: 150, nag: 150000000 },
);
for (const [k, n] of [['atlas', RYBY.length], ['wladcy', 22], ['bestie', 9], ['relikty', 22], ['kompani', 22], ['stroje', 26], ['lodzie', 23], ['wedki', 160]]) OSIAGNIECIA.find(o => o[0] === k)[2].push(n);

// ---------- kompani ----------
Object.assign(KOMPANI, {
  aksolotl: { n: 'Aksolotl Uśmiech', cena: 25000000, p: ['ratunek', 30], k: ['#ffb8d0', '#fff0f4', '#e8507f'], d: 'Odrasta mu nawet dobry humor.' },
  foczka: { n: 'Foczka Klask', cena: 80000000, p: ['podwoj', 20], k: ['#9fb0bc', '#ffffff', '#33434a'], d: 'Bije brawo za każdą rybę.' },
  papuzka: { n: 'Papużka Megafon', cena: 200000000, p: ['turbo', 60], k: ['#4fc87f', '#ffe04f', '#ff5f4f'], d: 'Powtarza twoje rekordy całemu portowi.' },
  ufok: { n: 'Ufok Zyg', cena: 600000000, p: ['magnes', .5], k: ['#8fff9f', '#c8d4e8', '#b98fff'], d: 'Bada wydry. Wyniki utajniono.' },
});
{ const stary = rysujKompana, N = {
  aksolotl(c, a, b, d, t, o) { c.fillStyle = a; c.beginPath(); c.moveTo(-8, -4); c.quadraticCurveTo(-22, -16, -28, -6 + Math.sin(t * 4) * 4); c.quadraticCurveTo(-18, 0, -8, -1); c.fill(); owal(c, 0, -9 + o, 13, 8, a); for (const s of [-1, 0, 1]) lamana(c, [[2, -20 + o + s * 4], [-9, -27 + o + s * 7 + Math.sin(t * 5 + s) * 2]], d, 3.5); owal(c, 9, -18 + o, 12, 10, a); owal(c, 12, -14 + o, 7, 4, b); c.strokeStyle = d; c.lineWidth = 1.4; c.beginPath(); c.arc(14, -17 + o, 4, .4, 2.6); c.stroke(); return [14, -22 + o, 2.4]; },
  foczka(c, a, b, d, t, o) { c.fillStyle = a; c.beginPath(); c.moveTo(-24, -4); c.quadraticCurveTo(-6, -26, 5, -34 + o); c.lineTo(16, -20 + o); c.quadraticCurveTo(12, 0, -10, 0); c.fill(); const k = Math.abs(Math.sin(t * 6)) * .7; owal(c, 9, -8 + o, 10, 3.6, ciemniej(a, .2), -.4 - k); owal(c, 11, -5 + o, 10, 3.6, ciemniej(a, .2), .2 + k); owal(c, 9, -31 + o, 9.5, 8.5, a); owal(c, 14, -28 + o, 5.5, 4, b); owal(c, 18, -30 + o, 2, 1.7, d); return [11, -33 + o, 2.6]; },
  papuzka(c, a, b, d, t, o) { wielokat(c, [[-6, -10 + o], [-22, 4], [-12, -16 + o]], d); owal(c, 0, -14 + o, 10, 13, a); owal(c, -4, -13 + o, 5, 10, b, .3 + Math.sin(t * 6) * .15); owal(c, 5, -28 + o, 9, 8.5, a); wielokat(c, [[0, -34 + o], [-5, -45 + o], [6, -36 + o]], b); wielokat(c, [[12, -31 + o], [21, -26 + o], [12, -24 + o]], '#ffb03f'); wielokat(c, [[20, -27 + o], [34, -35 + o], [34, -18 + o]], '#ffffff'); return [8, -30 + o, 2.4]; },
  ufok(c, a, b, d, t, o) { const h = -14 + Math.sin(t * 3) * 4, m = c.globalAlpha; c.globalAlpha = m * .25; wielokat(c, [[-9, h], [9, h], [17, 4], [-17, 4]], d); c.globalAlpha = m; owal(c, 0, h - 13, 9, 11, a); lamana(c, [[-3, h - 22], [-6, h - 31]], a, 1.8); lamana(c, [[3, h - 22], [6, h - 31]], a, 1.8); owal(c, -6, h - 32, 2.4, 2.4, d); owal(c, 6, h - 32, 2.4, 2.4, d); owal(c, 0, h - 1, 23, 7, b); owal(c, 0, h - 3, 16, 4, '#ffffff'); for (let i = -2; i < 3; i++) owal(c, i * 8, h + 1, 2, 2, TECZA[(i + 2 + Math.floor(t * 5)) % 7]); owal(c, -3, h - 14, 2.4, 3.6, '#14202c'); return [4, h - 14, 3]; },
  };
  rysujKompana = (c, id, x, y, kier, t, idzie) => { if (!N[id]) return stary(c, id, x, y, kier, t, idzie); const o = idzie ? -Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * .8; c.save(); c.translate(x, y); c.scale(kier, 1); const [a, b, r] = N[id](c, ...KOMPANI[id].k, t, o); owal(c, a, b, r * .92, t % 3.7 < .12 ? .4 : r, '#1a1412'); owal(c, a + .9, b - 1, r * .3, r * .3, '#fff'); c.restore(); }; }

// ---------- stroje ----------
Object.assign(STROJE, {
  sluchawki: { n: 'Nocny didżej', cena: 30000000, cz: 'sluch', k: ['#ff4fc8', '#4fe8ff', '#160f2c'], sz: ['#4fe8ff', '#2f8fb0'], d: 'Słyszy bas z dna.' },
  nakretka: { n: 'Nakręcana wydra', cena: 60000000, cz: 'nakr', k: ['#ffcf3f', '#d8dce8', '#ef5f5f'], sz: ['#ef5f5f', '#a83f48'], d: 'Kluczyk na głowie. Nie pytaj, jak się trzyma.' },
  chmurka: { n: 'Prywatna chmura', cena: 150000000, cz: 'chmur', k: ['#ffffff', '#b8c8d4', '#ffe04f'], sz: ['#8fa8b8', '#5f7888'], d: 'Pada tylko na ciebie.' },
  hologram: { n: 'Cyfrowa korona', cena: 500000000, cz: 'holo', k: ['#4fffd8', '#ff8fe8', '#ffffff'], sz: ['#4fffd8', '#2fa88f'], d: 'Waży zero, kosztuje pół miliarda.' },
});
{ const stara = rysujCzapke, N = {
  sluch(c, a, b, d) { c.strokeStyle = d; c.lineWidth = 6; c.beginPath(); c.arc(2, -48, 19, 3.3, 6.1); c.stroke(); c.strokeStyle = a; c.lineWidth = 2; c.beginPath(); c.arc(2, -48, 19, 3.3, 6.1); c.stroke(); for (const x of [-16, 21]) { prost(c, x - 5, -56, 10, 17, 4, d); owal(c, x, -47.5, 3, 5, b); } },
  nakr(c, a, b, d, t) { prost(c, -11, -57, 27, 6, 3, d); prost(c, 0, -68, 4, 12, 1, b); c.save(); c.translate(2, -74); c.scale(Math.cos(t * 2.5), 1); for (const x of [-9, 9]) { owal(c, x, 0, 9, 7, a); owal(c, x, 0, 4, 3, '#8f6416'); } c.restore(); },
  chmur(c, a, b, d, t) { const y = -84 + Math.sin(t * 1.6) * 2; for (let i = 0; i < 5; i++) { const q = (t * 1.4 + i * .23) % 1; prost(c, -14 + i * 8, y + 8 + q * 20, 2, 6, 1, '#6fb8e8'); } for (const [x, h, r] of [[-12, 2, 10], [0, -5, 13], [13, 1, 10]]) owal(c, 2 + x, y + h, r, r * .8, b); for (const [x, h, r] of [[-12, 0, 9], [0, -7, 12], [13, -1, 9]]) owal(c, 2 + x, y + h, r, r * .75, a); if (t % 3 < .12) lamana(c, [[4, y + 8], [-1, y + 17], [5, y + 18], [0, y + 28]], d, 2.4); },
  holo(c, a, b, d, t) { const m = c.globalAlpha; for (const [k, x] of [[b, Math.sin(t * 9) * 2.5], [a, 0]]) { c.globalAlpha = m * (k === a ? .9 : .5); lamana(c, [[-12 + x, -55], [-16 + x, -74], [-6 + x, -65], [2 + x, -80], [10 + x, -65], [20 + x, -74], [16 + x, -55], [-12 + x, -55]], k, 2.6); } c.globalAlpha = m; for (const [x, y] of [[-16, -76], [2, -83], [20, -76]]) owal(c, x, y + Math.sin(t * 3 + x), 2.6, 2.6, d); },
  };
  rysujCzapke = (c, t) => { const { cz, k } = STROJE[WYGLAD.id]; N[cz] ? N[cz](c, ...k, t) : stara(c, t); }; }

// ---------- łodzie; oz2: ozdoba z tego pliku ----------
LODZIE.push(
  { n: 'Neonówka', cena: 100000000, v: 1750, k: '#26184f', k2: '#ff4fc8', typ: 0, oz2: 'neon', fx: '#ff4fc8', d: 'Widać ją z orbity. Słychać też.' },
  { n: 'Kaczka Gigant', cena: 250000000, v: 1800, k: '#ffdf3f', k2: '#ff8f2f', typ: 0, oz2: 'kaczka', d: 'Kąpiel się skończyła. Kaczka została.' },
  { n: 'Arka Burzy', cena: 900000000, v: 1900, k: '#3f5060', k2: '#ffe04f', typ: 1, oz2: 'burza', fx: '#c8e8ff', d: 'Sztorm płynie za nią, z szacunku.' },
);
{ const stara = rysujLodz, O = {
  neon(c, w, t) { const m = c.globalAlpha; [['#ff4fc8', -4], ['#4fe8ff', 5]].forEach(([k, y], i) => { for (const [g, z] of [[9, .25], [3, 1]]) { c.globalAlpha = m * z * (.8 + Math.sin(t * 6 + i * 2) * .2); lamana(c, [[-w + 8, y], [w - 6, y - 3]], k, g); } }); c.globalAlpha = m; },
  kaczka(c, w, t) { owal(c, -w - 4, -14, 15, 9, '#ffdf3f', -.6); owal(c, w - 2, -34 + Math.sin(t * 2) * 1.5, 24, 22, '#ffdf3f'); wielokat(c, [[w + 18, -38], [w + 42, -31], [w + 18, -25]], '#ff8f2f'); owal(c, w + 6, -40, 3.6, 4.6, '#1a1412'); owal(c, w + 7, -42, 1.3, 1.3, '#fff'); },
  burza(c, w, t) { for (let i = 0; i < 6; i++) owal(c, -w + 14 + i * w * .37, -10 + Math.sin(t * 2 + i) * 2, 16, 9, i % 2 ? '#8fa0ac' : '#b8c8d4'); const j = Math.floor(t * 3); if (t * 3 % 1 < .3) { const x = -w + 20 + losZ(j, 1) * w * 1.7; lamana(c, [[x, -4], [x + 7, 8], [x - 3, 11], [x + 5, 26]], '#ffe04f', 3); } },
  };
  rysujLodz = (c, nr, x, y, kier, t, przod) => { stara(c, nr, x, y, kier, t, przod); const l = LODZIE[nr]; if (przod && l.oz2) { c.save(); c.translate(x, y); c.scale(kier, 1); O[l.oz2](c, l.typ > 1 ? 80 : 64, t); c.restore(); } }; }

// ---------- tytuły graczy: nadaje je admin, widać je nad głową, na czacie i w rankingu ----------
const TYTULY = { ceo: ['CEO', '#ffcf3f'], admin: ['ADMIN', '#ff5f5f'], dev: ['DEV', '#4dd8ff'], mod: ['MOD', '#5fb8ff'], media: ['MEDIA', '#ff6fd8'], minimedia: ['MINI MEDIA', '#d8a0ff'], tester: ['TESTER', '#7fe89f'], vip: ['VIP', '#ffa04f'] };

// ---------- eventy admina: nie losują się same ----------
const NIEBO10 = {
  // spada: (co rysować, ile sztuk, prędkość), tlo: kolor całego nieba
  pada: (rys, ile, v, tlo) => (c, w, h, t, f) => { if (tlo) { c.globalAlpha = f * .45; c.fillStyle = tlo; c.fillRect(0, 0, w, h + 6); } for (let i = 0; i < ile; i++) { const q = (t * v * (.7 + i % 4 * .2) + i * .173) % 1; c.globalAlpha = f * Math.min(1, (1 - q) * 5); c.save(); c.translate((i * 167 + Math.sin(t + i) * 26) % w, q * h * 1.05 - 14); rys(c, i, t); c.restore(); } },
  promienie: (k, x0 = .5) => (c, w, h, t, f) => { if (BLASK.poziom) { BLASK.dodaj(c, () => { for (let i = 0; i < 14; i++) { c.save(); c.translate(w * x0, h * .35); c.rotate(i * .4488 + t * .16); c.globalAlpha = f * .5; BLASK.smuga(c, 0, w * .6, 0, 190, k[i % k.length]); c.restore(); } }); return; } for (let i = 0; i < 14; i++) { const a = i * .4488 + t * .16, l = w; c.globalAlpha = f * .22; wielokat(c, [[w * x0, h * .35], [w * x0 + Math.cos(a) * l, h * .35 + Math.sin(a) * l], [w * x0 + Math.cos(a + .2) * l, h * .35 + Math.sin(a + .2) * l]], k[i % k.length]); } },
};
const gw10 = (...k) => (c, i, t) => gwiazda(c, 0, 0, 9 + i % 3 * 4, k[i % k.length], t * 2 + i), oz10 = (o, r, ...k) => (c, i, t) => OZDOBY[o](c, r + i % 3 * 3, k[i % k.length], t + i);
const ADMIN_EVENTY = [
  ['a_koniczyna', 'Festyn Koniczyny', { szcz: 5 }, '+500 szczęścia', 'Całe niebo w koniczynie! Szczęście +500 dla wszystkich.', NIEBO10.pada(oz10('koniczyna', 9, '#4fc86f', '#8fe87f'), 26, .2)],
  ['a_jackpot', 'Wielka Wygrana', { szcz: 10, cena: 1 }, '+1000 szczęścia i podwójne ceny', 'Wielka Wygrana! Szczęście +1000, a ryby są warte dwa razy więcej.', NIEBO10.promienie(['#ffcf3f', '#ff8f3f'])],
  ['a_zloty', 'Złoty Przypływ', { cena: 4 }, 'ryby warte 5 razy więcej', 'Złoty Przypływ! Skup płaci pięć razy więcej.', NIEBO10.pada(oz10('moneta', 8, '#ffcf3f'), 30, .3)],
  ['a_alchemia', 'Szalone Laboratorium', { mut: 9 }, 'mutacje 10 razy częściej', 'Coś wyciekło z laboratorium! Mutacje trafiają się dziesięć razy częściej.', NIEBO10.pada(oz10('kolba', 10, '#8fff6f', '#d88fff', '#6fe8ff'), 18, .16, '#2f5f2f')],
  ['a_pospiech', 'Godzina Szczytu', { tempo: 4 }, 'brania 5 razy szybsze', 'Godzina Szczytu! Ryby biorą pięć razy szybciej.', NIEBO10.pada((c, i) => lamana(c, [[-30, 0], [30, 0]], i % 2 ? '#ffffff' : '#ff8f5f', 4), 34, .5)],
  ['a_szkola', 'Dzień Otwarty', { xp: 4 }, 'doświadczenie 5 razy większe', 'Dzień Otwarty w wydrzej szkole! Pięć razy więcej doświadczenia.', NIEBO10.pada(oz10('ksiazka', 10, '#ff8f7f', '#7fb8ff'), 18, .14)],
  ['a_giganci', 'Inwazja Gigantów', { olb: .8, kg: 3 }, '80% szans na olbrzyma, udźwig ×4', 'Inwazja Gigantów! Prawie każda ryba to olbrzym.', NIEBO10.pada((c, i, t) => { c.scale(2.4, 2.4); owal(c, 0, 0, 22, 9, '#3f6f8f'); wielokat(c, [[-18, 0], [-32, -9], [-32, 9]], '#3f6f8f'); }, 8, .09, '#2f4f6f')],
  ['a_turbo', 'Pełny Gaz', { hol: 2 }, 'hol 3 razy szybszy', 'Pełny Gaz! Hol idzie trzy razy szybciej.', NIEBO10.pada(oz10('rakieta', 10, '#ff5f4f', '#5fa8ff'), 14, .4)],
  ['a_relaks', 'Dzień Hamaka', { spok: .5, kontr: .1 }, 'bardzo spokojne ryby i szerokie pole', 'Dzień Hamaka! Ryby ledwo się ruszają, a pole jest szerokie.', NIEBO10.pada(oz10('kwiat', 9, '#ffb8d8', '#fff0a0'), 22, .08, '#ffd8b0')],
  ['a_kosmos', 'Kosmiczna Noc', { szcz: 7, mut: 3 }, '+700 szczęścia i mutacje 4 razy częściej', 'Kosmos schodzi nad wodę! +700 szczęścia i cztery razy więcej mutacji.', NIEBO10.pada(gw10('#ffffff', '#c8b0ff', '#8fe8ff'), 44, .12, '#0a0828')],
  ['a_dyskoteka', 'Dyskoteka na Pomoście', { tempo: 2, xp: 2 }, 'brania i doświadczenie ×3', 'Dyskoteka! Brania i doświadczenie razy trzy.', (c, w, h, t, f) => NIEBO10.promienie([TECZA[Math.floor(t * 3) % 7], TECZA[Math.floor(t * 3 + 3) % 7]])(c, w, h, t * 4, f)],
  ['a_urodziny', 'Urodziny Spławika', { cena: 1, xp: 1, szcz: 2, tempo: 1 }, 'wszystko podwójne i +200 szczęścia', 'Sto lat! Ceny, doświadczenie i brania podwójne, do tego +200 szczęścia.', NIEBO10.pada((c, i, t) => { c.rotate(t * 3 + i); prost(c, -6, -3, 12, 6, 1, TECZA[i % 7]); }, 60, .25)],
  ['a_lawa', 'Gorące Dno', { cena: 2, spok: -.15 }, 'ceny ×3, ale dzikie ryby', 'Dno się gotuje! Ryby są wściekłe, ale warte trzy razy więcej.', NIEBO10.pada(oz10('plomien', 9, '#ff6a2f'), 24, .22, '#7f1f0f')],
  ['a_mroz', 'Wielki Mróz', { spok: .35, mut: 2 }, 'spokojne ryby, mutacje 3 razy częściej', 'Wielki Mróz! Ryby zwalniają, a lód sprzyja mutacjom.', NIEBO10.pada(oz10('sniezka', 8, '#ffffff', '#c8ecff'), 40, .13, '#a8d8f0')],
  ['a_koncert', 'Koncert Syren', { szcz: 3, spok: .2, cena: .5 }, '+300 szczęścia, spokój i ceny +50%', 'Syreny grają koncert! +300 szczęścia, spokojne ryby i ceny +50%.', NIEBO10.pada(oz10('nuta', 9, '#ff8fd8', '#8fd8ff', '#ffe07a'), 24, .11)],
  ['a_piraci', 'Najazd Piratów', { cena: 3, tempo: 1 }, 'ceny ×4, brania ×2', 'Piraci skupują wszystko! Ceny razy cztery, brania razy dwa.', NIEBO10.pada(oz10('czaszka', 9, '#f0f0e8'), 14, .13, '#26202c')],
  ['a_milosc', 'Święto Serc', { xp: 1.5, cena: 1.5, spok: .15 }, 'doświadczenie i ceny ×2,5', 'Święto Serc! Doświadczenie i ceny dwa i pół raza większe.', NIEBO10.pada(oz10('serce', 9, '#ff5f8f', '#ffb0c8'), 28, .12)],
  ['a_burza', 'Burza Stulecia', { szcz: 15, spok: -.2 }, '+1500 szczęścia, bardzo dzikie ryby', 'Burza Stulecia! Szczęście +1500, ale trzymaj wędkę mocno.', NIEBO10.pada(oz10('piorun', 12, '#ffe04f', '#c8e8ff'), 16, .45, '#1f2a3a')],
  ['a_perly', 'Perłowy Świt', { mut: 5, cena: 1 }, 'mutacje 6 razy częściej, podwójne ceny', 'Perłowy Świt! Sześć razy więcej mutacji i podwójne ceny.', NIEBO10.pada((c, i) => { const r = 6 + i % 4 * 2; owal(c, 0, 0, r, r, '#f8f0ff'); owal(c, -r * .3, -r * .3, r * .3, r * .3, '#ffffff'); }, 34, .14, '#ffd8e8')],
  ['a_final', 'Wielki Finał', { szcz: 20, cena: 4, xp: 4, tempo: 2, mut: 4, hol: 1, spok: .2 }, 'wszystko naraz i +2000 szczęścia', 'WIELKI FINAŁ! +2000 szczęścia, ceny i doświadczenie razy pięć, wszystko na maksa!', (c, w, h, t, f) => { NIEBO10.promienie(TECZA)(c, w, h, t * 2, f); NIEBO10.pada(gw10(...TECZA), 40, .25)(c, w, h, t, f); }],
];
for (const [id, n, e, b, o, nieb] of ADMIN_EVENTY) WYDARZENIA[id] = { n, czas: 300, e, b, o, nieb, admin: true };
