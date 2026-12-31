'use strict';
// Aktualizacja 6: nurkowanie po skarby i turnieje.

// Relikt numer i leży na łowisku numer i. Każdy podnosi ceny ryb o 3%.
const RELIKTY = [
  ['Korona z puszki',        'Władca zatoki nosił ją tylko w niedziele.'],
  ['Klucz do niczego',       'Pasuje do każdej dziury i żadnego zamka.'],
  ['Latarnia mgielna',       'Świeci tak, że nic nie widać.'],
  ['Zamrożony zegar',        'Dwa razy na dobę ma rację. Resztę ma w nosie.'],
  ['Dzban wulkanicznika',    'Herbata w nim nie stygnie od trzystu lat.'],
  ['Maska głębinowca',       'Patrzy na ciebie. Zawsze.'],
  ['Kryształowy kompas',     'Wskazuje najbliższą kawiarnię.'],
  ['Moneta grzybowa',        'Kurs wymiany: jedna moneta, jedna zupa.'],
  ['Spadła gwiazda',         'Miała spełnić życzenie, ale zasnęła.'],
];
const SPRZET_NUR = {
  butla:  { n: 'Butla',  cena: 250, d: n => `${40 + n * 6} s powietrza` },
  pletwy: { n: 'Płetwy', cena: 250, d: n => `prędkość pod wodą +${n * 9}%` },
  lampa:  { n: 'Lampa',  cena: 150, d: n => `zasięg światła +${n * 20}%` },
};
const NUR_MAX = 6;
// Mieszkańcy, na których lepiej nie wpadać; pola jak w RYBY, bo rysuje ich rysujRybe
const WROGI = {
  meduza: { id: 'w-meduza', s: 'meduza', h: 17, c: ['#ff8fd0', '#ffd0ec', '#ffffff'], kara: 5 },
  rekin:  { id: 'w-rekin',  s: 'rekin',  h: 17, c: ['#6f8494', '#dfe8ec', '#ffffff'], kara: 9 },
  wegorz: { id: 'w-wegorz', s: 'wegorz', h: 13, c: ['#3f5f9f', '#ffe04f', '#8fe8ff'], kara: 7 },
};

// poz: wymagany poziom; wpis i nag to krotność wartości najdalszego odkrytego łowiska; sila: punkty rywali
const PUCHARY = [
  { n: 'Puchar Kałuży',  poz: 2,  wpis: 3,  nag: 12, sila: [70, 130],  d: 'Dla tych, co dopiero się rozpychają.' },
  { n: 'Puchar Zatoki',  poz: 8,  wpis: 8,  nag: 30, sila: [150, 230], d: 'Rywale mają własne czapki.' },
  { n: 'Puchar Oceanu',  poz: 18, wpis: 15, nag: 65, sila: [270, 390], d: 'Tu nikt nie rozmawia przy śniadaniu.' },
];
const RYWALE = ['Bóbr Bogdan', 'Foka Fela', 'Szop Szymon', 'Pelikan Pola', 'Żuraw Żenon', 'Norka Nela', 'Kormoran Kazik'];
const PUNKTY = [10, 18, 35, 80, 200, 500];

OSIAGNIECIA.push(
  ['nurki', 'Udane nurkowania', [3, 15, 60], s => s.nur.ile],
  ['relikty', 'Znalezione relikty', [1, 5, 9], s => s.relikty.length],
  ['puchary', 'Wygrane turnieje', [1, 5, 20], s => s.med.reduce((a, n) => a + n, 0)],
);

// Wydra pod wodą: płynie w prawo, (0,0) to środek tułowia
function rysujNurka(c, x, y, kier, kat, t, ruch) {
  const k = Math.sin(t * (ruch ? 12 : 4)), sz = STROJE[WYGLAD.id].sz;
  c.save(); c.translate(x, y); c.scale(kier, 1); c.rotate(kat);
  c.fillStyle = '#5b3a26'; c.beginPath(); c.moveTo(-18, -7); c.quadraticCurveTo(-36, -4, -55, k * 8); c.quadraticCurveTo(-36, 6, -18, 6); c.fill();
  for (const d of [-1, 1]) { c.save(); c.translate(-22, 5 * d); c.rotate(.25 * d + k * .45 * d); owal(c, -5, 0, 8, 3.6, '#5b3a26'); wielokat(c, [[-10, -2.5], [-27, -7], [-27, 7], [-10, 2.5]], '#ffc83d'); c.restore(); }
  owal(c, 0, 0, 27, 12.5, '#7b5033'); owal(c, 3, 5, 21, 6.5, '#d9b48a');
  prost(c, -14, -19, 22, 9, 4.5, '#d9452b'); prost(c, 7, -17, 5, 5, 2, '#c8d4dc');
  c.save(); c.translate(9, 9); c.rotate(.5 + k * .35); owal(c, -5, 0, 9, 3.6, '#5b3a26'); c.restore();
  prost(c, 15, -11, 7, 21, 3, sz[0]); wielokat(c, [[17, -9], [-2, -15 + k * 2], [-1, -9 + k * 2], [17, -3]], sz[1]);
  c.translate(27, 41); owal(c, -9, -50, 4, 4, '#5b3a26'); owal(c, 3, -45, 14, 12, '#7b5033'); owal(c, 11, -41, 8.5, 6.5, '#e6c59c'); owal(c, 17, -44, 3.2, 2.5, '#231612');
  prost(c, -10, -50, 12, 4, 1, '#14303a'); prost(c, 0, -54, 15, 12, 5, '#14303a'); prost(c, 2, -52, 11, 8, 3, '#9fe8f4'); owal(c, 8, -47.500, 2, 2.4, '#1b1210');
  rysujCzapke(c, t); c.restore();
}
// Relikt w polu ok. 100 na 100, (0,0) to środek
function rysujRelikt(c, i) {
  c.lineCap = 'round'; c.lineJoin = 'round'; const linia = (k, w, f) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); f(); c.stroke(); };
  if (i === 0) { wielokat(c, [[-36, 24], [-42, -22], [-20, 0], [0, -34], [20, 0], [42, -22], [36, 24]], '#c8d4dc'); prost(c, -37, 18, 74, 15, 3, '#8fa0ac'); prost(c, -20, 20, 40, 10, 2, '#d9452b'); owal(c, 0, -35, 5, 5, '#ffc83d'); }
  else if (i === 1) { linia('#e0a21d', 10, () => c.arc(-24, 0, 16, 0, 7)); linia('#e0a21d', 10, () => { c.moveTo(-7, 0); c.lineTo(42, 0); c.moveTo(26, 0); c.lineTo(26, 16); c.moveTo(40, 0); c.lineTo(40, 20); }); }
  else if (i === 2) { linia('#4a5a60', 6, () => c.arc(0, -30, 13, 3.14, 6.29)); prost(c, -22, -30, 44, 10, 3, '#4a5a60'); prost(c, -18, -20, 36, 44, 5, '#ffe9a8'); owal(c, 0, 4, 9, 14, '#ffb52f'); prost(c, -24, 23, 48, 11, 3, '#4a5a60'); }
  else if (i === 3) { owal(c, 0, 0, 37, 37, '#6fa8c8'); owal(c, 0, 0, 30, 30, '#f4fbff'); linia('#1f3f6f', 5, () => { c.moveTo(0, -18); c.lineTo(0, 0); c.lineTo(13, 8); }); for (const x of [-22, -6, 12, 25]) wielokat(c, [[x - 6, 30], [x + 6, 30], [x, 46]], '#bfe8f8'); }
  else if (i === 4) { linia('#7f3a24', 7, () => { c.moveTo(18, -14); c.quadraticCurveTo(46, -8, 24, 16); }); c.fillStyle = '#c85a34'; c.beginPath(); c.moveTo(-13, -32); c.bezierCurveTo(-8, -14, -34, -10, -30, 12); c.quadraticCurveTo(-26, 36, 0, 36); c.quadraticCurveTo(26, 36, 30, 12); c.bezierCurveTo(34, -10, 8, -14, 13, -32); c.fill(); prost(c, -17, -37, 34, 8, 3, '#7f3a24'); linia('#ffc83d', 4, () => { for (let x = -26; x <= 26; x += 13) c.lineTo(x, (x / 13 & 1) ? 2 : 11); }); }
  else if (i === 5) { c.fillStyle = '#3f7f6f'; c.beginPath(); c.moveTo(-30, -30); c.quadraticCurveTo(0, -46, 30, -30); c.quadraticCurveTo(36, 22, 0, 42); c.quadraticCurveTo(-36, 22, -30, -30); c.fill(); for (const d of [-1, 1]) { owal(c, 13 * d, -8, 9, 7, '#0c1c24'); owal(c, 13 * d, -8, 3, 3, '#ffd23f'); } prost(c, -13, 16, 26, 7, 3, '#0c1c24'); wielokat(c, [[0, -4], [-5, 9], [5, 9]], '#2a5a4e'); }
  else if (i === 6) { owal(c, 0, 0, 37, 37, '#a05cc8'); owal(c, 0, 0, 29, 29, '#f6e6ff'); wielokat(c, [[7, 4], [20, -20], [-5, -7]], '#ff4f7f'); wielokat(c, [[-7, -4], [-20, 20], [5, 7]], '#5f4fc0'); owal(c, 0, 0, 4, 4, '#3f3390'); }
  else if (i === 7) { owal(c, 0, 3, 36, 36, '#a87718'); owal(c, 0, 0, 36, 36, '#ffc83d'); prost(c, -7, 0, 14, 20, 5, '#fff1d2'); c.fillStyle = '#d8503f'; c.beginPath(); c.moveTo(-23, 3); c.bezierCurveTo(-20, -28, 20, -28, 23, 3); c.closePath(); c.fill(); owal(c, -8, -9, 4, 3, '#fff'); owal(c, 8, -11, 4, 3, '#fff'); }
  else { const p = []; for (let j = 0; j < 10; j++) { const a = -1.571 + j * .6283, l = j % 2 ? 18 : 42; p.push([Math.cos(a) * l, Math.sin(a) * l]); } wielokat(c, p, '#ffe07a'); linia('#8f6a10', 3, () => { c.moveTo(-13, -2); c.quadraticCurveTo(-9, 3, -5, -2); c.moveTo(5, -2); c.quadraticCurveTo(9, 3, 13, -2); }); owal(c, 0, 10, 4, 3, '#8f6a10'); }
}
