'use strict';
// Aktualizacja 7: kuchnia, wydarzenia świata i Nowa Fala.

// skl: [ile, najniższa rzadkość, 'mut' gdy ryba musi być mutacją]; e: bonusy, które sumuje ef() w gra.js
const DANIA = {
  zupa:   { n: 'Zupa z resztek',     skl: [[3, 0]],         czas: 240, e: { szcz: .5 },             b: '+0,5 szczęścia',             d: 'Resztki czego? Lepiej nie pytać.',      k: ['#e8a24a', '#f7d08a', '#5ba76a'] },
  kanapka:{ n: 'Kanapka Kapitana',   skl: [[2, 1]],         czas: 240, e: { tempo: .35 },           b: 'brania szybsze o 35%',       d: 'Kapitan je ją od 1974 roku. Tę samą.',  k: ['#d8a05f', '#8fd06f', '#ff8a6f'] },
  sushi:  { n: 'Rolka Spokoju',      skl: [[2, 1], [1, 0]], czas: 240, e: { spok: .15, kontr: .02 }, b: 'spokojniejsze ryby i szersze pole', d: 'Smakuje ciszą.',                  k: ['#22343a', '#ffffff', '#ff9f7f'] },
  gulasz: { n: 'Gulasz Siłacza',     skl: [[3, 1]],         czas: 240, e: { kg: 1 },               b: 'dwa razy większy udźwig',    d: 'Łyżka stoi. Stół też ledwo.',           k: ['#8f3f2a', '#c8643f', '#f0c060'] },
  makaron:{ n: 'Makaron Mędrca',     skl: [[1, 2], [2, 0]], czas: 300, e: { xp: .6 },              b: '60% więcej doświadczenia',   d: 'Każda nitka zna jedną ciekawostkę.',    k: ['#f5e0a0', '#ffd24f', '#d9452b'] },
  patelnia:{ n: 'Złota Patelnia',    skl: [[2, 2]],         czas: 300, e: { cena: .35 },            b: 'ryby warte 35% więcej',      d: 'Skup płaci za sam zapach.',             k: ['#ffc83d', '#fff0b0', '#e07f2f'] },
  tarta:  { n: 'Tęczowa Tarta',      skl: [[1, 0, 'mut'], [2, 0]], czas: 300, e: { mut: 1.5 },    b: 'mutacje 2,5 raza częściej',  d: 'Świeci w lodówce.',                     k: ['#ff8fd0', '#7ff0ff', '#ffe04f'] },
  uczta:  { n: 'Uczta Wszystkich Mórz', skl: [[1, 4], [2, 3]], czas: 480, e: { szcz: 1.2, cena: .3, xp: .5, spok: .1 }, b: '+1,2 szczęścia, ceny +30%, doświadczenie +50% i spokój', d: 'Po niej nawet mewy klaszczą.', k: ['#d9452b', '#ffc83d', '#8f5fd0'] },
};
function rysujDanie(c, id, t) {
  const [a, b, d] = DANIA[id].k, talerz = ['kanapka', 'sushi', 'tarta', 'uczta'].includes(id);
  owal(c, 0, 33, 62, 9, '#00000030');
  if (talerz) { owal(c, 0, 24, 62, 15, '#cfdde2'); owal(c, 0, 21, 62, 15, '#ffffff'); owal(c, 0, 21, 46, 10, '#e4eef0'); }
  if (id === 'kanapka') { prost(c, -36, 6, 72, 13, 6, a); prost(c, -40, -1, 80, 8, 4, b); prost(c, -34, -8, 68, 8, 3, d); prost(c, -36, -28, 72, 21, [18, 18, 5, 5], a); for (let i = 0; i < 6; i++) owal(c, -24 + i * 9.5, -21 + (i & 1) * 5, 2.4, 1.6, '#fff1d2'); }
  else if (id === 'sushi') for (const [x, y] of [[-30, 8], [0, 12], [30, 8], [-15, -12], [15, -12]]) { prost(c, x - 13, y - 4, 26, 16, 5, a); owal(c, x, y - 4, 13, 7, a); owal(c, x, y - 4, 10.5, 5.2, b); owal(c, x, y - 4, 5, 2.6, d); }
  else if (id === 'tarta') { prost(c, -44, 0, 88, 20, [4, 4, 14, 14], '#d8a05f'); owal(c, 0, 0, 44, 13, '#e8b870'); for (const [q, k] of [[38, a], [28, d], [18, b], [9, '#b08fff']]) owal(c, 0, -1, q, q * .28, k); }
  else if (id === 'uczta') { owal(c, 0, 8, 46, 14, '#8fc06a'); c.fillStyle = a; c.beginPath(); c.moveTo(40, 0); c.bezierCurveTo(24, -26, -16, -24, -30, -2); c.lineTo(-50, -18); c.lineTo(-46, 14); c.lineTo(-30, 4); c.bezierCurveTo(-14, 18, 24, 18, 40, 0); c.fill(); owal(c, 25, -5, 4, 4, '#fff'); owal(c, 26, -5, 2, 2, '#1b1210'); for (let i = 0; i < 3; i++) { owal(c, -14 + i * 13, -3, 6, 8, b); owal(c, -14 + i * 13, -3, 3.500, 5, '#fff0a0'); } owal(c, -34, 14, 7, 7, d); owal(c, 38, 14, 7, 7, d); }
  else {
    c.fillStyle = id === 'patelnia' ? '#33434a' : '#2f7f88'; if (id === 'patelnia') prost(c, 44, -4, 62, 9, 4, '#5a3f2b'); c.fillStyle = id === 'patelnia' ? '#33434a' : '#2f7f88';
    c.beginPath(); c.moveTo(-52, -4); c.quadraticCurveTo(-46, 32, -18, 34); c.lineTo(18, 34); c.quadraticCurveTo(46, 32, 52, -4); c.fill(); owal(c, 0, -4, 52, 14, id === 'patelnia' ? '#22343a' : '#4fa3ab'); owal(c, 0, -3, 45, 10.5, a);
    if (id === 'makaron') { c.strokeStyle = d; c.lineWidth = 3; c.strokeStyle = '#e0b84f'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-20 + i * 8, -5, 13, 5, i, 0, 5); c.stroke(); } owal(c, 14, -8, 9, 5, d); owal(c, -16, -7, 8, 5, '#ffffff'); owal(c, -16, -7, 3.5, 2.5, b); }
    else for (let i = 0; i < 7; i++) owal(c, -30 + i * 10, -4 + (i % 3 - 1) * 4, 6 - i % 2 * 2, 3.4, i % 2 ? b : d);
  }
  c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = '#ffffff90'; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 20, -34); c.quadraticCurveTo(i * 20 + 8, -44, i * 20, -52); c.quadraticCurveTo(i * 20 - 8, -60, i * 20, -68); c.stroke(); }
}

const WYDARZENIA = {
  goraczka: { n: 'Gorączka złota',     czas: 90, e: { cena: 1 },               b: 'ryby warte 2 razy więcej',  o: 'Morze świeci złotem! Przez chwilę każda ryba jest warta dwa razy więcej.' },
  zorza:    { n: 'Wielka Zorza',       czas: 90, e: { mut: 2 },                b: 'mutacje 3 razy częściej',   o: 'Niebo faluje! Mutacje trafiają się trzy razy częściej.' },
  karnawal: { n: 'Karnawał ryb',       czas: 90, e: { tempo: 1 },              b: 'brania 2 razy szybsze',     o: 'Ryby wyskakują z wody! Biorą dwa razy szybciej.' },
  ksiezyc:  { n: 'Szkarłatny Księżyc', czas: 90, e: { szcz: 1.5, spok: -.1 },  b: '+1,5 szczęścia, dzikie ryby', o: 'Wschodzi Szkarłatny Księżyc! Rzadkie ryby budzą się i są wściekłe.' },
  monety:   { n: 'Deszcz monet',       czas: 45, e: {},                        b: 'łap monety z nieba',        o: 'Z nieba lecą monety! Zwiń wędkę i łap je łodzią albo na piechotę.' },
};

// Nowa Fala: reset dorobku za stałe bonusy
const FALA_KOSZT = n => 25e6 * Math.pow(2.5, n);
const FALA_BONUS = { cena: .25, xp: .25, szcz: .3 };
const FALA_WEDKI = { 1: 111, 2: 112, 4: 113 };
PASYWY.perlowa = ['Perłowy szlak', v => `perły pojawiają się 2 razy częściej i dają o ${v}% postępu więcej`];
PASYWY.siec = ['Burzyfala', v => `${v}% szans, że wpadną jeszcze dwie losowe ryby z łowiska`];
PASYWY.midas = ['Złota łapa', v => `${v}% szans, że ryba jest warta 3 razy więcej`];
wyj('Harfa Przypływu', null, [], [3.6, 2.4, .15, .55, 99999], '#8de0ff', [['perlowa', 4], ['cisza', 10]], 'lod', 'Każda struna to inna fala. Nagroda za 1. Nową Falę.');
wyj('Burzyfala', null, [], [4.8, 2.8, .17, .62, 99999], '#5f8fff', [['siec', 25], ['dzgn', 7]], 'gwiazdy', 'Uderz raz, a zatoka wyskoczy sama. Nagroda za 2. Nową Falę.');
wyj('Berło Dziewięciu Mórz', null, [], [6.2, 3.2, .2, .72, 99999], '#ffd24f', [['midas', 25], ['mut', 5], ['podwoj', 25]], 'tecza', 'Morza przychodzą, gdy zawołasz. Nagroda za 4. Nową Falę.');

OSIAGNIECIA.push(['dania', 'Ugotowane dania', [1, 10, 40, 100], s => s.dania], ['fale', 'Nowe Fale', [1, 2, 4], s => s.fala]);
