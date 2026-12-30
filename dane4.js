'use strict';
// Aktualizacja 4: władcy łowisk, kompani, akwarium, ulepszenia.
const WLADCY = [
  ['Burmistrz Zatoki', 'wegorz', 17, ['#3f5f4a', '#d8d89a', '#ffc83d'], 'pasy', 'Rządzi od czterdziestu lat i nie zamierza przestać.'],
  ['Hrabina Rafa', 'ryba', 31, ['#ff5f7f', '#fff0d8', '#ffd24f'], 'pasy', 'Zaprasza na herbatę. Herbatą jesteś ty.'],
  ['Dzwonnik bez Dzwonu', 'latarnia', 30, ['#5f7f88', '#d0e8e8', '#8dfff0'], 'kropki', 'Szuka dzwonu. Pyta każdego. Głośno.'],
  ['Carowa Zamieć', 'rekin', 22, ['#a8d0f0', '#ffffff', '#5f8fd8'], 'pasy', 'Zima przychodzi, gdy ona ziewa.'],
  ['Stary Piec', 'kula', 31, ['#4f2a2a', '#ff8f3f', '#ffd24f'], 'kropki', 'Nie gasić. Nie głaskać.'],
  ['To, Co Patrzy', 'kalmar', 19, ['#1f1f4a', '#7f7fd8', '#ff5f8f'], 'kropki', 'Ty je złapałeś czy ono ciebie?'],
  ['Diwa Kwarcu', 'miecz', 23, ['#e07fe8', '#fff0ff', '#7ff0ff'], 'luski', 'Bisuje aż do skutku.'],
  ['Babcia Grzybnia', 'meduza', 28, ['#c8503f', '#fff5e0', '#ffe07a'], '', 'Ma wnuki w każdym lesie.'],
  ['Połykacz Gwiazd', 'rekin', 24, ['#17123f', '#a07fff', '#ffe07a'], 'kropki', 'Noc jest ciemna, bo był głodny.'],
].map((a, z) => ({ id: 'w' + z, n: a[0], z, r: 5, s: a[1], h: a[2], c: a[3], p: a[4], d: a[5], kg: [100, 200] }));

// p: pasyw kompana, działa jak pasyw wędki i sumuje się z nim
const KOMPANI = {
  kaczka:  { n: 'Kaczorek Pan Kwak', cena: 800,     p: ['skarb', 8],    k: ['#ffd84f', '#fff0a8', '#ff8a2f'], d: 'Znajduje monety, gubi buty.' },
  zabka:   { n: 'Żabka Kałuża',      cena: 6000,    p: ['sztorm', .5],  k: ['#6fb84f', '#d8f0a0', '#ff8fa8'], d: 'Deszcz to jej ulubiona pogoda.' },
  jez:     { n: 'Jeż Zadzior',       cena: 25000,   p: ['start', 8],    k: ['#7f5f48', '#f0d8b0', '#4a3528'], d: 'Pomaga zaciąć. Dosłownie.' },
  krabik:  { n: 'Krabik Szczypek',   cena: 90000,   p: ['dzgn', 2],     k: ['#ff6a4d', '#ffc0a0', '#c8402a'], d: 'Szczypie rybę w decydującej chwili.' },
  lis:     { n: 'Lisek Rachmistrz',  cena: 400000,  p: ['cena', 15],    k: ['#f08a3f', '#fff5e8', '#5f3420'], d: 'Targuje się lepiej niż czapla.' },
  sowka:   { n: 'Sówka Pobudka',     cena: 1500000, p: ['noc', .8],     k: ['#8f7aa8', '#f0e0f0', '#ffd24f'], d: 'Budzi się, gdy ryby zasypiają.' },
  iskra:   { n: 'Ptaszek Iskra',     cena: null,    p: ['ratunek', 20], k: ['#ff7a3f', '#ffe08a', '#ff3f5f'], d: 'Dołącza po pokonaniu pierwszego władcy.' },
  smoczek: { n: 'Smoczek Czkawka',   cena: null,    p: ['olbrzym', 10], k: ['#5fc8a0', '#e8ffd0', '#8f5fd8'], d: 'Dołącza po pokonaniu wszystkich dziewięciu władców.' },
};
function rysujKompana(c, id, x, y, kier, t, idzie) {
  const [a, b, d] = KOMPANI[id].k, o = idzie ? -Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * .6, ciemny = mieszaj(a, '#10131f', .3);
  c.save(); c.translate(x, y); c.scale(kier, 1);
  if (id === 'iskra') c.translate(0, -26 + Math.sin(t * 4) * 5);
  if (id === 'lis') { c.fillStyle = a; c.beginPath(); c.moveTo(-6, -7); c.quadraticCurveTo(-26, -8, -25, -24 + o); c.quadraticCurveTo(-13, -20, -5, -3); c.fill(); owal(c, -24, -21 + o, 4, 5, b); }
  if (id === 'smoczek') { wielokat(c, [[-7, -6], [-25, -2], [-23, -10]], a); wielokat(c, [[-3, -14 + o], [-19, -29 + o + Math.sin(t * 6) * 4], [-15, -12 + o]], d); }
  if (id === 'jez') for (let i = 0; i < 9; i++) { const q = -3.5 + i * .27; wielokat(c, [[Math.cos(q - .16) * 10 - 2, Math.sin(q - .16) * 10 - 10 + o], [Math.cos(q) * 19 - 2, Math.sin(q) * 19 - 10 + o], [Math.cos(q + .16) * 10 - 2, Math.sin(q + .16) * 10 - 10 + o]], d); }
  if (id === 'krabik') for (const s of [-1, 1]) { c.strokeStyle = d; c.lineWidth = 3; c.beginPath(); c.moveTo(s * 8, -9 + o); c.lineTo(s * 16, -17 + o); c.stroke(); c.fillStyle = a; c.beginPath(); c.moveTo(s * 16, -17 + o); c.arc(s * 18, -21 + o, 6, -1.15, 4.3); c.fill(); }
  if (id !== 'iskra') { owal(c, -5, -1, 4, 2.6, id === 'kaczka' ? d : ciemny); owal(c, 5, -1, 4, 2.6, id === 'kaczka' ? d : ciemny); }
  owal(c, 0, -10 + o, 12, 10, a); c.save(); c.beginPath(); c.ellipse(0, -10 + o, 12, 10, 0, 0, 7); c.clip(); owal(c, 4, -6 + o, 9, 8, b); c.restore();
  if (id === 'iskra' || id === 'kaczka' || id === 'sowka') owal(c, -5, -10 + o, 7, 5, ciemny, id === 'iskra' ? Math.sin(t * 14) * .8 : .3);
  const gx = id === 'krabik' ? 3 : 7, gy = (id === 'krabik' ? -14 : -20) + o; if (id !== 'krabik') owal(c, gx, gy, 9, 8, a);
  if (id === 'lis') { wielokat(c, [[0, gy - 4], [1, gy - 16], [7, gy - 7]], a); wielokat(c, [[8, gy - 7], [13, gy - 15], [14, gy - 4]], a); owal(c, 13, gy + 3, 6, 3.5, b); owal(c, 18, gy + 2, 1.7, 1.5, '#1a1412'); }
  if (id === 'sowka') { wielokat(c, [[-1, gy - 4], [-1, gy - 13], [5, gy - 7]], a); wielokat(c, [[9, gy - 7], [15, gy - 13], [15, gy - 4]], a); owal(c, gx + 2, gy, 5.5, 5.5, b); }
  if (id === 'zabka') { owal(c, 3, gy - 8, 4.5, 4.5, a); owal(c, 12, gy - 8, 4.5, 4.5, a); owal(c, 14, gy + 3, 2, 1.4, d); }
  if (id === 'smoczek') { wielokat(c, [[1, gy - 5], [-4, gy - 14], [6, gy - 8]], d); owal(c, 14, gy + 2, 5, 4, a); if (t % 5 < .5) owal(c, 24 + (t % 5) * 14, gy + 1, 4, 3, '#ffb04f'); }
  if (id === 'kaczka' || id === 'iskra' || id === 'sowka') wielokat(c, [[14, gy - 2], [id === 'kaczka' ? 24 : 20, gy + 1], [14, gy + 4]], id === 'sowka' ? '#eda33b' : '#ff8a2f');
  if (id === 'jez') { owal(c, 14, gy + 2, 6, 4, b); owal(c, 19, gy + 1, 1.8, 1.8, '#1a1412'); }
  const ey = id === 'zabka' ? gy - 8 : gy - 2; owal(c, gx + 4, ey, 2.7, t % 3.7 < .12 ? .4 : 3, '#1a1412'); owal(c, gx + 4.9, ey - 1, .9, .9, '#fff');
  c.restore();
}
OSIAGNIECIA.push(['wladcy', 'Pokonani władcy', [1, 3, 6, 9], s => Object.keys(s.wladcy).length], ['kompani', 'Kompani', [1, 3, 6, 8], s => s.kompani.length]);
