'use strict';
// Aktualizacja 5: style walki ryb, talenty i szafa.

// Każda ryba ma styl; gracz uczy się go rozpoznawać na pasku holu
const STYLE = {
  spokojna: { n: 'spokojna', d: 'Pływa równo, bez niespodzianek.' },
  sprinter: { n: 'sprinter', d: 'Stoi w miejscu, a potem nagle rwie przez pasek.' },
  drgacz:   { n: 'drgacz',   d: 'Szarpie drobno i szybko, ale rzadko ucieka daleko.' },
  falowa:   { n: 'falowa',   d: 'Płynie falą: w jedną stronę i z powrotem.' },
  nurek:    { n: 'nurek',    d: 'Ucieka do krawędzi paska.' },
  oszust:   { n: 'oszust',   d: 'Rusza w jedną stronę, a ucieka w drugą.' },
  spirala:  { n: 'spirala',  d: 'Buja się coraz szerzej, a potem wraca na środek.' },
  skoczek:  { n: 'skoczek',  d: 'Skacze krótko w jedną stronę, aż do krawędzi, i zawraca.' },
  spioch:   { n: 'śpioch',   d: 'Drzemie w miejscu, a potem budzi się z szarpnięciem.' },
};
const STYL_KSZTALTU = { miecz: 'sprinter', rekin: 'sprinter', wegorz: 'falowa', meduza: 'falowa', kula: 'drgacz', krab: 'nurek', plaszczka: 'nurek', zolwryba: 'nurek', kalmar: 'oszust', latarnia: 'oszust' };
// Co druga ryba z tych kształtów ma nowszy styl, zawsze ten sam dla danego gatunku
const STYL_DRUGI = { meduza: 'spirala', wegorz: 'spirala', kula: 'skoczek', krab: 'skoczek', zolwryba: 'spioch', plaszczka: 'spioch' };
function stylRyby(f) {
  if (f.z === 0 && f.r === 0) return 'spokojna'; if (f.z > 0 && STYL_DRUGI[f.s] && [...f.id].reduce((a, q) => a + q.charCodeAt(0), 0) % 2) return STYL_DRUGI[f.s];
  return STYL_KSZTALTU[f.s] || ['spokojna', 'drgacz', 'spokojna', 'sprinter', 'falowa'][[...f.id].reduce((a, q) => a + q.charCodeAt(0), 0) % 5];
}
const STYLE_WLADCY = ['falowa', 'sprinter', 'oszust']; // po jednym na fazę

// Jeden punkt za każdy poziom, do 5 punktów w talencie
const TALENTY = {
  fart:      { g: 'Łowca',  n: 'Nos do ryb',     d: n => `+${n * 12} szczęścia` },
  odmiana:   { g: 'Łowca',  n: 'Oko malarza',    d: n => `mutacje częściej o ${n * 8}%` },
  wielkie:   { g: 'Łowca',  n: 'Duże marzenia',  d: n => `+${n}% szans na olbrzyma` },
  perlarz:   { g: 'Łowca',  n: 'Poławiacz pereł', d: n => `perły dają o ${n}% więcej postępu i ceny` },
  chwyt:     { g: 'Siłacz', n: 'Pewna łapa',     d: n => `pole holu szersze o ${(n * .6).toFixed(1).replace('.', ',')}% paska` },
  spokoj:    { g: 'Siłacz', n: 'Zimna krew',     d: n => `+${(n * 2.5).toString().replace('.', ',')}% spokoju` },
  krzepa:    { g: 'Siłacz', n: 'Krzepa',         d: n => `udźwig większy o ${n * 15}%` },
  zaciecie:  { g: 'Siłacz', n: 'Szybki start',   d: n => `hol zaczyna się o ${n * 2}% dalej` },
  handel:    { g: 'Kupiec', n: 'Gadane',         d: n => `ryby warte ${n * 4}% więcej` },
  nauka:     { g: 'Kupiec', n: 'Ciekawość',      d: n => `${n * 8}% więcej doświadczenia` },
  akwarysta: { g: 'Kupiec', n: 'Akwarysta',      d: n => `akwarium zarabia o ${n * 12}% więcej` },
  zeglarz:   { g: 'Kupiec', n: 'Wilk morski',    d: n => `łodzie szybsze o ${n * 8}%` },
};
const TAL_MAX = 5; // questy na perki podnoszą to do 10 i 15

const STROJE = {
  klasyk:   { n: 'Klasyk',            cena: 0,        cz: 'bean',  k: ['#ff6a4d', '#d9452b', '#fff1d2'], sz: ['#ffc83d', '#e0a21d'], d: 'Od tego się zaczęło.' },
  mieta:    { n: 'Miętowy poranek',   cena: 300,      cz: 'bean',  k: ['#6fd8b8', '#3fa88a', '#ffffff'], sz: ['#ff8fa8', '#d8607f'], d: 'Pachnie herbatą.' },
  slomka:   { n: 'Letnik',            cena: 1200,     cz: 'slom',  k: ['#f0d080', '#c89a48', '#d9452b'], sz: ['#7fc8e8', '#4f98c0'], d: 'Chroni przed słońcem i pracą.' },
  kapitan:  { n: 'Kapitan',           cena: 5000,     cz: 'kap',   k: ['#ffffff', '#1f3f6f', '#ffc83d'], sz: ['#1f3f6f', '#142a4a'], d: 'Teraz to ty decydujesz, gdzie jest północ.' },
  kucharz:  { n: 'Szef kuchni',       cena: 12000,    cz: 'kuch',  k: ['#ffffff', '#d8dfe4', '#d9452b'], sz: ['#d9452b', '#a8301c'], d: 'Ryby patrzą na niego z niepokojem.' },
  wianek:   { n: 'Wianek z łąki',     cena: 30000,    cz: 'wian',  k: ['#5ba76a', '#ff8fb0', '#ffd24f'], sz: ['#b8a0f0', '#8f70d0'], d: 'Pszczoły gratis.' },
  wiking:   { n: 'Wiking',            cena: 100000,   cz: 'wik',   k: ['#9fb0bc', '#6f808c', '#fff1d2'], sz: ['#8f5f38', '#5f3d22'], d: 'Najeżdża głównie stołówki.' },
  mag:      { n: 'Czarodziej mórz',   cena: 350000,   cz: 'mag',   k: ['#5f4fc0', '#3f3390', '#ffe07a'], sz: ['#5f4fc0', '#3f3390'], d: 'Zaklęcie na branie: „proszę”.' },
  astro:    { n: 'Astronauta',        cena: 1500000,  cz: 'astro', k: ['#d8f2ff', '#c8d4dc', '#ff6a4d'], sz: ['#ffffff', '#c8d4dc'], d: 'Pod wodą też nie ma powietrza.' },
  korona:   { n: 'Król Pomostu',      cena: 10000000, cz: 'kor',   k: ['#ffd23f', '#d89a1c', '#ff4f7f'], sz: ['#c8305f', '#8f1f42'], d: 'Panuje od deski do deski.' },
};
const WYGLAD = { id: 'klasyk' };
function rysujCzapke(c, t) {
  const { cz, k: [a, b, d] } = STROJE[WYGLAD.id];
  if (cz === 'bean') { c.fillStyle = a; c.beginPath(); c.moveTo(-12, -50); c.quadraticCurveTo(-9, -67, 5, -64); c.quadraticCurveTo(15, -62, 14, -53); c.fill(); prost(c, -13, -54, 29, 6, 3, b); owal(c, 0, -66, 4.5, 4.5, d); }
  else if (cz === 'slom') { owal(c, 2, -53, 25, 5, b); owal(c, 2, -54.5, 24, 4.4, a); c.fillStyle = a; c.beginPath(); c.moveTo(-10, -54); c.quadraticCurveTo(-9, -70, 2, -70); c.quadraticCurveTo(14, -70, 14, -54); c.fill(); c.fillStyle = d; c.fillRect(-10.5, -59, 25, 4.5); }
  else if (cz === 'kap') { owal(c, 1, -61, 18, 7.5, a); prost(c, -12, -59, 27, 7, 2, b); wielokat(c, [[6, -53], [25, -50], [22, -47.5], [6, -50]], '#14202c'); owal(c, 6, -61, 3.4, 3.4, d); }
  else if (cz === 'kuch') { for (const [x, y, q] of [[-8, -67, 8], [2, -71, 9.5], [12, -67, 8]]) owal(c, x, y, q, q, a); prost(c, -10, -66, 24, 14, 2, a); prost(c, -10, -56, 24, 4, 1, b); }
  else if (cz === 'wian') { c.strokeStyle = a; c.lineWidth = 4; c.beginPath(); c.ellipse(2, -53, 15, 4, -.08, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) { const x = -12 + i * 5.6, y = -54 - Math.sin(i * .63) * 3; owal(c, x, y, 3.8, 3.8, i % 2 ? b : '#ffffff'); owal(c, x, y, 1.5, 1.5, d); } }
  else if (cz === 'wik') { wielokat(c, [[-10, -57], [-22, -60], [-25, -73], [-17, -66], [-8, -63]], d); wielokat(c, [[14, -58], [24, -62], [26, -75], [19, -68], [12, -64]], d); c.fillStyle = a; c.beginPath(); c.moveTo(-12, -52); c.quadraticCurveTo(-11, -69, 2, -69); c.quadraticCurveTo(16, -69, 15, -52); c.fill(); prost(c, -13, -55, 29, 5, 2, b); prost(c, 0, -69, 4, 17, 1, b); }
  else if (cz === 'mag') { owal(c, 2, -53, 21, 5, b); c.fillStyle = a; c.beginPath(); c.moveTo(-12, -54); c.quadraticCurveTo(-6, -74, -14, -90 + Math.sin(t * 2)); c.quadraticCurveTo(8, -80, 15, -54); c.fill(); prost(c, -12, -58, 27, 4.5, 1, d); owal(c, -1, -68, 2, 2, d); owal(c, 5, -63, 1.5, 1.5, d); owal(c, -6, -78, 1.5, 1.5, d); }
  else if (cz === 'astro') { c.save(); c.globalAlpha *= .3; owal(c, 5, -46, 23, 22, a); c.restore(); c.strokeStyle = b; c.lineWidth = 2.4; c.beginPath(); c.ellipse(5, -46, 23, 22, 0, 0, 7); c.stroke(); c.strokeStyle = '#ffffffcc'; c.lineWidth = 2.5; c.beginPath(); c.arc(5, -46, 17, 3.6, 4.6); c.stroke(); c.fillStyle = b; c.fillRect(-9, -76, 2.4, 13); owal(c, -7.8, -77, 3.4, 3.4, Math.sin(t * 4) > 0 ? d : '#ffb0a0'); }
  else { wielokat(c, [[-12, -52], [-15, -70], [-6, -61], [1, -74], [8, -61], [17, -70], [15, -52]], a); prost(c, -12, -56, 27, 5, 1, b); owal(c, 1, -73, 2.4, 2.4, d); owal(c, -14, -69, 2, 2, d); owal(c, 16.5, -69, 2, 2, d); owal(c, 1, -53.5, 2, 2, d); }
}
