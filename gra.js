'use strict';
{
const $ = i => document.getElementById(i), cv = $('scena'), c = cv.getContext('2d');
const los = (a, b) => a + Math.random() * (b - a), ogr = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const kasa = v => Math.round(v).toLocaleString('pl-PL');
const waga = k => k < 1 ? Math.round(k * 1000) + ' g' : k.toLocaleString('pl-PL', { maximumFractionDigits: k < 100 ? 1 : 0 }) + ' kg';
const odm = (n, a, b, d) => n === 1 ? a : (n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14)) ? b : d;
const losWaga = l => { let s = l.reduce((a, q) => a + q[1], 0) * Math.random(); for (const q of l) if ((s -= q[1]) <= 0) return q[0]; return l[l.length - 1][0]; };
const spokojnie = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KLUCZ = 'splawik-zapis-1';

// ---------- zapis ----------
const nowy = () => ({ kasa: 0, xp: 0, poz: 1, wedki: [0], wedka: 0, runy: {}, lodzie: [0], lodz: 0, przynety: { robak: 5 }, przyneta: 'robak', siatka: [], atlas: {}, zlecenia: [], x: 1090, kier: 1, tryb: 'lad', wyspa: 0, lodzX: 1240, czas: 9, zlowione: 0, zarobek: 0, dalej: 0, dzwiek: true, muzyka: true, samouczek: 0 });
// Odczyt nie ufa danym: bierze tylko znane pola o poprawnych wartościach.
function oczysc(d) {
  const s = nowy(); if (!d || typeof d !== 'object') return s;
  const L = (v, a, b, z) => Number.isFinite(v) ? ogr(v, a, b) : z, C = (v, a, b, z) => Math.floor(L(v, a, b, z));
  s.kasa = L(d.kasa, 0, 1e12, 0); s.xp = L(d.xp, 0, 1e12, 0); s.poz = C(d.poz, 1, 999, 1);
  const lista = (v, n) => [...new Set([0, ...(Array.isArray(v) ? v : [])])].filter(i => Number.isInteger(i) && i >= 0 && i < n);
  s.wedki = lista(d.wedki, WEDKI.length); s.lodzie = lista(d.lodzie, LODZIE.length);
  s.wedka = s.wedki.includes(d.wedka) ? d.wedka : 0; s.lodz = s.lodzie.includes(d.lodz) ? d.lodz : 0;
  for (const i of s.wedki) if (d.runy && Object.hasOwn(RUNY, d.runy[i])) s.runy[i] = d.runy[i];
  s.przynety = {}; for (const k in PRZYNETY) { const n = C(d.przynety?.[k], 0, 1e6, 0); if (n) s.przynety[k] = n; }
  s.przyneta = s.przynety[d.przyneta] ? d.przyneta : null;
  if (Array.isArray(d.siatka)) s.siatka = d.siatka.filter(r => r && Object.hasOwn(RYBA, r.f) && r.w > 0 && r.v >= 0 && Number.isFinite(r.w + r.v)).map(r => ({ f: r.f, w: r.w, v: Math.round(r.v), m: Object.hasOwn(MUTACJE, r.m) ? r.m : null, o: !!r.o, z: !!r.z }));
  for (const r of RYBY) { const a = d.atlas?.[r.id]; if (a && a.n > 0) s.atlas[r.id] = { n: C(a.n, 1, 1e9, 1), w: L(a.w, 0, 1e6, r.kg[0]) }; }
  if (Array.isArray(d.zlecenia)) s.zlecenia = d.zlecenia.filter(q => q && ['ryba', 'strefa', 'rzad', 'kg'].includes(q.t) && STREFY[q.z] && q.cel > 0 && q.ile >= 0 && q.nag > 0 && (q.t !== 'ryba' || Object.hasOwn(RYBA, q.f)) && (q.t !== 'rzad' || RZADKOSCI[q.r])).slice(0, 3).map(q => ({ t: q.t, z: q.z, f: q.f, r: q.r, cel: +q.cel, ile: +q.ile, nag: +q.nag }));
  s.tryb = d.tryb === 'lodz' ? 'lodz' : 'lad'; s.wyspa = C(d.wyspa, 0, WYSPY.length - 1, 0); s.kier = d.kier === -1 ? -1 : 1;
  s.lodzX = L(d.lodzX, 1240, 17900, 1240); const [a, b] = zakres(s.wyspa); s.x = s.tryb === 'lad' ? L(d.x, a, b, b) : s.lodzX;
  if (s.tryb === 'lad' && !konce(s.wyspa).some(p => Math.abs(p - s.lodzX) < 90)) s.lodzX = WYSPY[s.wyspa].p1 + 60;
  s.czas = L(d.czas, 0, 24, 9) % 24; for (const k of ['zlowione', 'zarobek']) s[k] = L(d[k], 0, 1e12, 0);
  s.dalej = C(d.dalej, 0, 5, 0); s.samouczek = C(d.samouczek, 0, 9, 0); s.dzwiek = d.dzwiek !== false; s.muzyka = d.muzyka !== false;
  return s;
}
const zakres = i => [WYSPY[i].p0 ?? -40, WYSPY[i].p1];
const konce = i => [WYSPY[i].p0 === null ? null : WYSPY[i].p0 - 60, WYSPY[i].p1 + 60].filter(v => v !== null);
let S = nowy(), brudny = 0;
function zapisz() { brudny = 0; try { localStorage.setItem(KLUCZ, JSON.stringify(S)); } catch { /* tryb prywatny: gra działa bez zapisu */ } }

// ---------- dźwięk ----------
let A = null, szum = null;
function audio() {
  if (A) { if (A.state === 'suspended') A.resume(); return; }
  try {
    A = new (window.AudioContext || window.webkitAudioContext)();
    const b = A.createBuffer(1, A.sampleRate * 3, A.sampleRate), d = b.getChannelData(0); let q = 0;
    for (let i = 0; i < d.length; i++) d[i] = q = q * .97 + (Math.random() * 2 - 1) * .03;
    const n = A.createBufferSource(); n.buffer = b; n.loop = true; szum = A.createGain(); szum.gain.value = 0; n.connect(szum).connect(A.destination); n.start();
  } catch { A = null; }
}
function ton(f, dl = .15, gl = .1, typ = 'sine', op = 0, f2 = f) {
  if (!A) return; const t = A.currentTime + op, o = A.createOscillator(), g = A.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dl);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gl, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dl);
  o.connect(g).connect(A.destination); o.start(t); o.stop(t + dl + .05);
}
const graj = { plusk: () => { ton(420, .18, .12, 'sine', 0, 90); ton(800, .1, .05, 'sine', .06, 200); }, rzut: () => ton(260, .25, .06, 'triangle', 0, 900), skub: () => ton(520, .07, .06),
  branie: () => { ton(880, .1, .14, 'triangle'); ton(1175, .18, .14, 'triangle', .1); }, tik: () => ton(1500, .025, .018, 'square'), kasa: () => { ton(988, .08, .08, 'triangle'); ton(1319, .22, .08, 'triangle', .08); },
  zle: () => { ton(300, .18, .1, 'triangle', 0, 200); ton(210, .3, .1, 'triangle', .16, 120); }, klik: () => ton(600, .05, .05, 'triangle'),
  zdobycz: r => [523, 659, 784, 1047, 1319, 1568].slice(0, 3 + Math.min(3, r)).forEach((f, i) => ton(f, .35, .1, 'triangle', i * .09)) };
const dz = (n, a) => { if (S.dzwiek) graj[n](a); };
let nastNuta = 0, ostNuta = 4;
function muzyka(t) {
  if (!A) return; szum.gain.value = S.dzwiek ? (pogoda === 'burza' ? .5 : pogoda === 'deszcz' ? .35 : .13) : 0;
  if (!S.muzyka || t < nastNuta) return;
  const sk = noc() > .5 ? [196, 220, 262, 294, 349, 392, 440, 523] : [220, 247, 294, 330, 392, 440, 494, 587];
  ostNuta = ogr(ostNuta + Math.floor(los(-2, 3)), 0, 7); ton(sk[ostNuta], 1.8, .022, 'triangle'); if (Math.random() < .3) ton(sk[ostNuta % 4] / 2, 2.6, .03);
  nastNuta = t + [.45, .45, .9, 1.35][Math.floor(los(0, 4))];
}

// ---------- świat ----------
let W = 0, H = 0, D = 1, Z = 1, t = 0, gra = false, panel = null;
let pogoda = 'slonce', nastPog = 100, lawica = null, nastLaw = 25, butelka = null, nastBut = 40, blysk = 0;
let kam = 1090, mgla = 0, ciemno = 0, vx = 0, ostStrefa = -1;
const klaw = {}, czastki = [], cienie = [];
let R = { st: 'spokoj' }; // stan łowienia
const strefa = x => Math.max(0, STREFY.findIndex(s => x < s.do) < 0 ? 5 : STREFY.findIndex(s => x < s.do));
const noc = () => { const h = S.czas; return h < 5 || h > 21 ? 1 : h < 7 ? (7 - h) / 2 : h > 19 ? (h - 19) / 2 : 0; };
const spelnia = w => !w || (w === 'noc' ? noc() > .5 : w === 'dzien' ? noc() <= .5 : w === 'deszcz' ? pogoda === 'deszcz' || pogoda === 'burza' : pogoda === w);
const naLadzie = x => WYSPY.some(w => x > w.x0 - 45 && x < w.x1 + 45);
function dno(x) { const i = strefa(x), s = STREFY[i]; let g = s.dno; const n = STREFY[i + 1], p = STREFY[i - 1]; if (n && x > s.do - 500) g = lerp(g, (g + n.dno) / 2, (x - s.do + 500) / 500); if (p && x < s.od + 500) g = lerp((g + p.dno) / 2, g, (x - s.od) / 500); return g + Math.sin(x * .004) * 28 + Math.sin(x * .013) * 12; }
function grunt(x) { const w = WYSPY[S.wyspa]; if (x < w.x0 || x > w.x1) return -34; return -34 - 18 * Math.min(1, Math.min(x - w.x0, w.x1 - x) / 90); }
const fala = x => Math.sin(x * .021 + t * 1.5) * 2.6 + Math.sin(x * .009 - t) * 3 * (pogoda === 'burza' ? 2.6 : 1);
const moc = () => { const w = WEDKI[S.wedka], r = RUNY[S.runy[S.wedka]] || {}; return { szcz: w.szcz + (r.szcz || 0) + (S.poz - 1) * .015, tempo: w.tempo * (r.tempo || 1), kontr: w.kontr + (r.kontr || 0), spok: Math.min(.72, w.spok + (r.spok || 0)), kg: w.kg * (r.kg || 1), mut: r.mut || 1, cena: r.cena || 1 }; };
const przyneta = () => S.przyneta && S.przynety[S.przyneta] > 0 ? PRZYNETY[S.przyneta] : null;

function toast(s, k = '') { const e = document.createElement('div'); e.textContent = s; e.className = k; $('toasty').append(e); while ($('toasty').children.length > 3) $('toasty').firstChild.remove(); setTimeout(() => e.remove(), 3200); }
function bryzg(x, y, n, k = '#e9fbf6', v = 1) { if (spokojnie) n = Math.min(n, 4); for (let i = 0; i < n; i++) czastki.push({ x, y, vx: los(-70, 70) * v, vy: los(-190, -50) * v, z: los(.4, .9), k, r: los(1.5, 4) }); }

// ---------- łowienie ----------
function pozGracza() { return S.tryb === 'lodz' ? { x: S.x, y: fala(S.x) - 9 } : { x: S.x, y: grunt(S.x) }; }
function katWedki() {
  let a = -.95, u = 6;
  if (R.st === 'laduj') { a = -1.2 - R.sila * 1.1; u = -4; } else if (R.st === 'lot') { a = -.45; u = 3; } else if (R.st === 'czeka') { a = -.5; u = 5 + (R.skub > 0 ? 6 : 0); }
  else if (R.st === 'branie') { a = -.5; u = 19 + Math.sin(t * 40) * 4; } else if (R.st === 'hol') { a = -.95 + Math.sin(t * 5) * .06; u = 24 + Math.sin(t * 22) * 4; }
  return { kat: a, ugiecie: u, k: WEDKI[S.wedka].k };
}
function czubek() { const p = pozGracza(), w = katWedki(), C = Math.cos(w.kat), s = Math.sin(w.kat); return { x: p.x + S.kier * (9 + C * 66 - s * w.ugiecie), y: p.y - 24 + s * 66 + C * w.ugiecie }; }

function wcisnij() {
  if (!gra || panel) return;
  if (R.st === 'spokoj') { if (R.blok > t) return; R = { st: 'laduj', sila: 0, f: 0 }; if (!przyneta()) S.przyneta = null; }
  else if (R.st === 'czeka') { if (R.skub > 0) toast('Za wcześnie! To było tylko skubnięcie.', 'zle'); zwin(); }
  else if (R.st === 'branie') zatnij();
  else if (R.st === 'hol') R.trzyma = true;
}
function pusc() {
  if (R.st === 'laduj') {
    const ide = R.sila > .92, p = czubek(), cel = S.x + S.kier * (120 + R.sila * 330);
    R = { st: 'lot', f: 0, od: p, cel, ide }; dz('rzut'); if (ide) toast('Rzut idealny! Więcej szczęścia.', 'dobrze');
  } else if (R.st === 'hol') R.trzyma = false;
}
function zwin() { R = { st: 'spokoj', blok: t + .25 }; }
function wyladuj() {
  const x = R.cel, ide = R.ide;
  if (naLadzie(x) || x > 18000) { zwin(); toast(x > 18000 ? 'Dalej jest już koniec mapy.' : 'Spławik spadł na ląd. Rzuć w stronę wody.', 'zle'); return; }
  bryzg(x, 0, 14); dz('plusk'); R = { st: 'czeka', x, ide, skub: 0 }; planuj();
  if (wLawicy(x)) toast('Trafiony środek ławicy!', 'dobrze');
}
const wLawicy = x => lawica && Math.abs(lawica.x - x) < 120;
function planuj() {
  const p = przyneta(), m = moc(), tempo = m.tempo * (p ? p.tempo : .85) * POGODY[pogoda].tempo * (wLawicy(R.x) ? 1.6 : 1);
  R.st = 'czeka'; R.f = 0; R.ile = Math.max(1.3, los(5, 11) / tempo); R.nast = R.ile * los(.3, .6);
}
function szczescie(x, ide) { const p = przyneta(); return moc().szcz + (p ? p.szcz : 0) + POGODY[pogoda].szcz + (ide ? .3 : 0) + (wLawicy(x) ? .5 : 0); }
function losujRybe(x, szcz) { return losWaga(RYBY.filter(r => r.z === strefa(x) && spelnia(r.w)).map(r => [r, RZADKOSCI[r.r].waga * Math.pow(1 + szcz, r.r * .55)])); }
function zatnij() {
  const p = przyneta(), szcz = szczescie(R.x, R.ide), f = losujRybe(R.x, szcz), m = moc();
  let w = lerp(f.kg[0], f.kg[1], Math.pow(Math.random(), 1.9)), olb = false;
  if (Math.random() < .04 + szcz * .01) { olb = true; w = f.kg[1] * los(1.05, 1.5); }
  let mut = null; if (Math.random() < .055 * m.mut * (p ? p.mut : 1) * (1 + szcz * .15)) mut = losWaga(Object.entries(MUTACJE).filter(e => spelnia(e[1].w)).map(e => [e[0], e[1].waga]));
  if (p && --S.przynety[S.przyneta] <= 0) { delete S.przynety[S.przyneta]; toast('Skończyła się przynęta: ' + p.n + '.'); S.przyneta = null; }
  const szybko = R.f < .4, tr = RZADKOSCI[f.r].trud, ciezka = w > m.kg;
  R = { st: 'hol', x: R.x, f, w, olb, mut, ciezka, ps: szybko ? .42 : .3, pole: .5, v: 0, szer: Math.max(.09, (.2 - tr * .05 + m.kontr) * (ciezka ? .7 : 1)), ryba: .5, cel: .5, zmiana: .7, tr: tr * (1 - m.spok * .6), trzyma: false, tik: 0, czas: 0 };
  dz('branie'); bryzg(R.x, 0, 18); if (szybko) toast('Błyskawiczne zacięcie!', 'dobrze'); if (ciezka) toast('Ta ryba jest za ciężka na twoją wędkę. Będzie trudno!', 'zle');
}
function hol(dt) {
  R.czas += dt; R.v += (R.trzyma ? 2.7 : -2.4) * dt; R.v *= Math.exp(-1.5 * dt); R.pole += R.v * dt;
  const a = R.szer / 2; if (R.pole < a) { R.pole = a; R.v = Math.abs(R.v) * .3; } if (R.pole > 1 - a) { R.pole = 1 - a; R.v = -Math.abs(R.v) * .3; }
  if ((R.zmiana -= dt) <= 0) { const s = .18 + R.tr * .55; R.cel = ogr(R.ryba + los(-s, s), .06, .94); if (Math.abs(R.cel - R.ryba) < .06) R.cel = ogr(1 - R.ryba, .06, .94) * .3 + R.ryba * .7; R.zmiana = los(.8, 2) * (1.35 - R.tr * .75); }
  const mx = (.2 + R.tr * .62) * dt; R.ryba += ogr((R.cel - R.ryba) * 4 * dt, -mx, mx);
  R.w_polu = Math.abs(R.ryba - R.pole) < a + .012;
  R.ps += R.w_polu ? dt / (5 + RZADKOSCI[R.f.r].trud * 7) * (R.ciezka ? .5 : 1) : R.czas < 1.2 ? 0 : -dt / (8.5 - R.tr * 3.5);
  if (R.w_polu && (R.tik -= dt) <= 0) { dz('tik'); R.tik = .11; } if (Math.random() < dt * 8) bryzg(R.x, 0, 2);
  if (R.ps >= 1) zlap(); else if (R.ps <= 0) { dz('zle'); toast(R.f.r > 2 ? 'Zerwała się! ' + RZADKOSCI[R.f.r].n + ' ryba uciekła.' : 'Ryba uciekła. Spróbuj jeszcze raz.', 'zle'); zwin(); }
}
function wartosc(f, w, mut, olb) { const sr = (f.kg[0] + f.kg[1]) / 2; return Math.max(1, Math.round(STREFY[f.z].baza * RZADKOSCI[f.r].mnoz * Math.pow(w / sr, .6) * (mut ? MUTACJE[mut].x : 1) * (olb ? 1.4 : 1) * moc().cena)); }
function zlap() {
  const { f, w, mut, olb } = R, v = wartosc(f, w, mut, olb), rz = RZADKOSCI[f.r], byl = S.atlas[f.id], nowa = !byl;
  S.siatka.push({ f: f.id, w, v, m: mut, o: olb, z: false }); S.zlowione++; S.atlas[f.id] = { n: (byl ? byl.n : 0) + 1, w: Math.max(w, byl ? byl.w : 0) };
  let info = waga(w) + ', wartość ' + kasa(v) + ' monet.';
  if (nowa) { const b = Math.round(STREFY[f.z].baza * rz.mnoz * 1.5); S.kasa += b; info += ' Nowy gatunek, premia ' + kasa(b) + '.'; } else if (w > byl.w) info += ' Twój nowy rekord!';
  dodajXp(rz.xp * (1 + f.z * .5) * (nowa ? 2 : 1)); postepZlecen(f, w);
  if (Object.keys(S.atlas).length === RYBY.length && !S.wedki.includes(8)) { S.wedki.push(8); toast('Komplet atlasu! Dostajesz wędkę Wąs Pramatki.', 'dobrze'); }
  dz('zdobycz', f.r); bryzg(R.x, 0, 24); R = { st: 'pokaz', f, mut, od: performance.now() };
  $('zRzad').textContent = rz.n; $('zRzad').style.background = rz.k; $('zNazwa').textContent = (olb ? 'Olbrzym: ' : '') + (mut ? MUTACJE[mut].n + ' odmiana: ' : '') + f.n;
  $('zDane').textContent = info; $('zOpis').textContent = f.d; $('zdobycz').hidden = false; if (S.samouczek < 2) S.samouczek = 2; hud(); zapisz();
}
function schowajZdobycz() { if (R.st !== 'pokaz' || performance.now() - R.od < 450) return; $('zdobycz').hidden = true; zwin(); }
const xpDo = p => Math.round(45 * Math.pow(p, 1.45));
function dodajXp(n) { S.xp += n; while (S.xp >= xpDo(S.poz)) { S.xp -= xpDo(S.poz); S.poz++; const b = 20 * S.poz; S.kasa += b; toast('Poziom ' + S.poz + '! Premia ' + kasa(b) + ' monet i trochę szczęścia.', 'dobrze'); } }

// ---------- zlecenia ----------
function noweZlecenie() {
  const z = Math.floor(los(0, S.dalej + 1)), b = STREFY[z].baza, t = ['ryba', 'strefa', 'rzad', 'kg'][Math.floor(los(0, 4))], q = { t, z, ile: 0 };
  if (t === 'ryba') { const f = losWaga(RYBY.filter(r => r.z === z && r.r < 3).map(r => [r, 1])); q.f = f.id; q.cel = f.r > 1 ? 1 : Math.floor(los(2, 4)); q.nag = b * RZADKOSCI[f.r].mnoz * q.cel * 3; }
  if (t === 'strefa') { q.cel = Math.floor(los(4, 8)); q.nag = b * q.cel * 1.7; }
  if (t === 'rzad') { q.r = Math.random() < .7 ? 1 : 2; q.cel = q.r > 1 ? 1 : 3; q.nag = b * (q.r > 1 ? 8 : 7); }
  if (t === 'kg') { q.cel = Math.ceil(RYBY.filter(r => r.z === z && r.r < 2).reduce((a, r) => a + r.kg[1], 0) * .5); q.nag = b * 9; }
  q.nag = Math.round(q.nag / 5) * 5; return q;
}
const opisZlec = q => q.t === 'ryba' ? 'Złów: ' + RYBA[q.f].n : q.t === 'strefa' ? 'Złów ryby w łowisku ' + STREFY[q.z].n : q.t === 'rzad' ? 'Złów w łowisku ' + STREFY[q.z].n + ' ryby rzadkości ' + RZADKOSCI[q.r].n + ' lub lepszej' : 'Złów łącznie ' + waga(q.cel) + ' ryb w łowisku ' + STREFY[q.z].n;
function postepZlecen(f, w) { for (const q of S.zlecenia) { if (q.ile >= q.cel) continue; if (q.t === 'ryba' ? q.f === f.id : q.z === f.z && (q.t !== 'rzad' || f.r >= q.r)) { q.ile = Math.min(q.cel, q.ile + (q.t === 'kg' ? w : 1)); if (q.ile >= q.cel) toast('Zlecenie gotowe. Odbierz nagrodę!', 'dobrze'); } } }

// ---------- ruch i interakcje ----------
function bliskie() {
  if (R.st !== 'spokoj') return null;
  if (S.tryb === 'lodz') { for (let i = 0; i < WYSPY.length; i++) for (const p of konce(i)) if (Math.abs(S.x - p) < 85) return { t: 'wysiadz', i, p, e: 'Wysiądź: ' + WYSPY[i].n }; return null; }
  const s = WYSPY[S.wyspa].st.find(q => Math.abs(q[1] - S.x) < 62); if (s) return { t: 'stacja', s: s[0], e: STACJE[s[0]].e };
  if (Math.abs(S.x - S.lodzX) < 125) return { t: 'wsiadz', e: 'Wsiądź do łodzi' }; return null;
}
function uzyj() {
  if (!gra || panel) return; const b = bliskie(); if (!b) return; dz('klik');
  if (b.t === 'wsiadz') { S.tryb = 'lodz'; S.x = S.lodzX; vx = 0; bryzg(S.x, 0, 8); if (S.samouczek === 3) S.samouczek = 4; }
  else if (b.t === 'wysiadz') { S.tryb = 'lad'; S.wyspa = b.i; S.lodzX = b.p; const [q, w] = zakres(b.i); S.x = Math.abs(b.p - q) < Math.abs(b.p - w) ? q + 12 : w - 12; vx = 0; zapisz(); }
  else otworz(b.s);
}
function ruch(dt) {
  const d = (klaw.p ? 1 : 0) - (klaw.l ? 1 : 0), moze = R.st === 'spokoj' && !panel && gra;
  if (S.tryb === 'lad') { vx = moze ? d * 200 : 0; if (vx) S.kier = d; const [a, b] = zakres(S.wyspa); S.x = ogr(S.x + vx * dt, a, b); }
  else { const m = LODZIE[S.lodz].v; vx += ((moze ? d * m : 0) - vx) * Math.min(1, dt * 1.7); if (moze && d) S.kier = d; S.x = ogr(S.x + vx * dt, 1240, 17900); S.lodzX = S.x; if (Math.abs(vx) > 80 && Math.random() < dt * 24) bryzg(S.x - Math.sign(vx) * 66, 2, 1, '#e9fbf6', .6); }
  const s = strefa(S.x); if (s !== ostStrefa) { if (ostStrefa >= 0) toast('Wpływasz na łowisko: ' + STREFY[s].n); ostStrefa = s; if (s > S.dalej) { S.dalej = s; zapisz(); } }
}
function swiat(dt) {
  S.czas = (S.czas + dt / 20) % 24;
  if ((nastPog -= dt) <= 0) { pogoda = losWaga(Object.entries(POGODY).filter(e => e[0] !== pogoda).map(e => [e[0], e[1].waga])); nastPog = los(80, 160); toast('Zmiana pogody: ' + POGODY[pogoda].n.toLowerCase() + '.'); }
  mgla += ((pogoda === 'mgla' ? .55 : strefa(kam) === 2 ? .2 : 0) - mgla) * dt * .5; ciemno += ((pogoda === 'burza' ? .4 : pogoda === 'deszcz' ? .22 : pogoda === 'chmury' ? .1 : 0) - ciemno) * dt * .5;
  if (pogoda === 'burza' && Math.random() < dt * .09) { blysk = spokojnie ? 0 : 1; if (S.dzwiek) ton(70, 1.6, .16, 'sawtooth', .3, 28); } blysk = Math.max(0, blysk - dt * 3);
  if (lawica) { if ((lawica.t -= dt) <= 0) lawica = null; } else if ((nastLaw -= dt) <= 0) { nastLaw = los(50, 100); for (let i = 0; i < 12; i++) { const x = S.x + los(-900, 900); if (x > 1350 && x < 17800 && !naLadzie(x - 130) && !naLadzie(x + 130) && strefa(x) === strefa(S.x)) { lawica = { x, t: 75 }; toast('W pobliżu kotłuje się ławica!', 'dobrze'); break; } } }
  if (butelka) { if ((butelka.t -= dt) <= 0) butelka = null; else if ((S.tryb === 'lodz' && Math.abs(S.x - butelka.x) < 60) || (R.st === 'czeka' && Math.abs(R.x - butelka.x) < 28)) { const v = Math.round(STREFY[strefa(butelka.x)].baza * los(2, 5)); S.kasa += v; toast('Butelka z monetami: ' + kasa(v) + '!', 'dobrze'); dz('kasa'); bryzg(butelka.x, 0, 10, '#ffc83d'); butelka = null; } }
  else if ((nastBut -= dt) <= 0) { nastBut = los(50, 110); const x = S.x + los(300, 900) * (Math.random() < .5 ? -1 : 1); if (x > 1300 && x < 17800 && !naLadzie(x)) butelka = { x, t: 90 }; }
  for (let i = czastki.length; i--;) { const p = czastki[i]; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if ((p.z -= dt) <= 0) czastki.splice(i, 1); }
  if (czastki.length > 260) czastki.splice(0, 60);
  while (cienie.length < 16) nowyCien(los(-900, 900)); for (const f of cienie) { f.x += f.v * dt; if (Math.abs(f.x - kam) > 1100) { cienie.splice(cienie.indexOf(f), 1); break; } }
}
function nowyCien(o) { const x = kam + o, l = RYBY.filter(r => r.z === strefa(x) && r.r < 4 && r.s !== 'krab'); cienie.push({ x, g: los(.2, .85), v: los(14, 46) * (Math.random() < .5 ? -1 : 1), f: l[Math.floor(Math.random() * l.length)], d: los(26, 62), o: los(0, 9) }); }

function krok(dt) {
  swiat(dt); ruch(dt);
  if (R.st === 'laduj') { R.f += dt; R.sila = (1 - Math.cos(R.f * 2.6)) / 2; }
  else if (R.st === 'lot') { if ((R.f += dt / .7) >= 1) wyladuj(); }
  else if (R.st === 'czeka') { R.f += dt; R.skub = Math.max(0, R.skub - dt); if (R.f > R.nast && R.f < R.ile - .9) { R.skub = .3; R.nast = R.f + los(.9, 2.4); dz('skub'); } if (R.f >= R.ile) { R.st = 'branie'; R.f = 0; dz('branie'); bryzg(R.x, 0, 12); } }
  else if (R.st === 'branie') { if ((R.f += dt) > 1.25) { toast('Ryba zeszła z haczyka. Czekaj na następną.'); planuj(); } }
  else if (R.st === 'hol') hol(dt);
  let cel = S.x + S.kier * 40; if (['czeka', 'branie', 'hol'].includes(R.st)) cel = (S.x + R.x) / 2 + S.kier * 20; if (R.st === 'lot') cel = lerp(S.x, (S.x + R.cel) / 2, R.f);
  if (!gra) cel = S.x - (W > 760 ? 215 : 0); kam += (cel - kam) * Math.min(1, dt * (S.tryb === 'lodz' && R.st === 'spokoj' ? 6 : 3.5));
  if ((brudny += dt) > 8 && gra) zapisz();
}

// ---------- obraz ----------
const NIEBO = [[0, '#0c1738', '#2a3f6b'], [5, '#1f2c5a', '#7b5f86'], [6.5, '#5a7fae', '#ffb58a'], [9, '#5fc0d8', '#d9f2e4'], [16, '#54b3d3', '#ffeebc'], [19, '#6a6aa8', '#ff9a6e'], [20.5, '#27305f', '#a7597a'], [22, '#0c1738', '#2a3f6b'], [24, '#0c1738', '#2a3f6b']];
function niebo() { const h = S.czas; let i = 0; while (h >= NIEBO[i + 1][0] && i < NIEBO.length - 2) i++; const a = NIEBO[i], b = NIEBO[i + 1], u = (h - a[0]) / (b[0] - a[0]); return [mieszaj(a[1], b[1], u), mieszaj(a[2], b[2], u)]; }
function rozmiar() { W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; Z = Math.max(H / 700, .62); if (W / Z < 560) Z = Math.max(.6, W / 560); }
function rysuj() {
  const n = noc(), sy = H * .5 / Z, w2 = W / Z / 2, L = kam - w2 - 20, P = kam + w2 + 20, zi = strefa(kam), s = STREFY[zi], dol = H / Z - sy + 10;
  let u = 0, s2 = s; if (STREFY[zi + 1] && kam > s.do - 400) { s2 = STREFY[zi + 1]; u = (kam - s.do + 400) / 800; } else if (zi && kam < s.od + 400) { s2 = STREFY[zi - 1]; u = (s.od + 400 - kam) / 800; }
  const mix = (a, b) => mieszaj(a, b, u), cn = k => mieszaj(k, '#0b1430', n * .55 + ciemno * .4), [g1, g2] = niebo();
  c.setTransform(D * Z, 0, 0, D * Z, 0, 0); const wys = H / Z, szer = W / Z;
  let g = c.createLinearGradient(0, 0, 0, sy); g.addColorStop(0, mieszaj(g1, '#4a5563', ciemno)); g.addColorStop(1, mieszaj(g2, '#7c8890', ciemno)); c.fillStyle = g; c.fillRect(0, 0, szer, sy + 6);
  if (n > .1) { c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { c.globalAlpha = n * (1 - ciemno * 2) * (.35 + .5 * Math.abs(Math.sin(t * .7 + i))); if (c.globalAlpha > 0) c.fillRect((i * 137.5) % szer, (i * 61.7) % (sy * .75), i % 4 ? 1.6 : 2.6, i % 4 ? 1.6 : 2.6); } c.globalAlpha = 1; }
  if (n > .5 && zi === 3) for (let k = 0; k < 3; k++) { c.globalAlpha = .16 * n; c.fillStyle = ['#4fe0b3', '#8de0ff', '#c89bf5'][k]; c.beginPath(); for (let x = 0; x <= szer; x += 24) c.lineTo(x, 50 + k * 26 + Math.sin(x * .008 + t * .3 + k) * 26); for (let x = szer; x >= -24; x -= 24) c.lineTo(x, 125 + k * 26 + Math.sin(x * .011 + t * .4 + k) * 20); c.fill(); c.globalAlpha = 1; }
  const dzien = (S.czas - 5.5) / 14.5; if (dzien > 0 && dzien < 1) { const x = szer * (.08 + dzien * .84), y = sy * (.95 - Math.sin(dzien * 3.14) * .78); c.globalAlpha = .22 * (1 - ciemno); owal(c, x, y, 62, 62, '#fff3bd'); c.globalAlpha = 1 - ciemno; owal(c, x, y, 36, 36, '#ffe28a'); c.globalAlpha = 1; }
  const nc = ((S.czas + 4) % 24) / 9.5; if (nc < 1) { const x = szer * (.1 + nc * .8), y = sy * (.9 - Math.sin(nc * 3.14) * .68); owal(c, x, y, 27, 27, '#fff6d8'); owal(c, x - 8, y - 5, 6, 6, '#e7dcb5'); owal(c, x + 9, y + 8, 4, 4, '#e7dcb5'); }
  // chmury i góry w tle
  const ck = mieszaj(mieszaj('#ffffff', g2, .25), '#465061', Math.min(1, ciemno * 1.7 + n * .55));
  for (let i = 0; i < 7; i++) { const x = ((i * 311 + t * (5 + i) - kam * .05) % (szer + 340) + szer + 340) % (szer + 340) - 170, y = 34 + (i * 47) % (sy * .42), q = .7 + (i % 3) * .3; c.globalAlpha = .8; owal(c, x, y, 62 * q, 15 * q, ck); owal(c, x - 18 * q, y - 11 * q, 26 * q, 19 * q, ck); owal(c, x + 18 * q, y - 8 * q, 21 * q, 15 * q, ck); } c.globalAlpha = 1;
  const gk = mix(s.gory, s2.gory);
  for (const [pr, wy, bl] of [[.1, 118, .62], [.22, 72, .3]]) { c.fillStyle = mieszaj(cn(gk), g2, bl); c.beginPath(); c.moveTo(0, sy + 4); for (let x = 0; x <= szer + 16; x += 16) { const q = x + kam * pr; c.lineTo(x, sy - Math.max(3, wy * (.45 + .32 * Math.sin(q * .0061 + wy) + .22 * Math.sin(q * .015 + 2)))); } c.lineTo(szer, sy + 4); c.fill(); }
  // woda
  const wg = cn(mix(s.woda[0], s2.woda[0])), wd = cn(mix(s.woda[1], s2.woda[1]));
  g = c.createLinearGradient(0, sy, 0, sy + Math.max(330, wys - sy)); g.addColorStop(0, wg); g.addColorStop(1, wd); c.fillStyle = g; c.fillRect(0, sy, szer, wys);
  c.save(); c.translate(w2 - kam, sy);
  // dno
  const pk = mieszaj(cn(mix(s.piach, s2.piach)), wd, .35); c.fillStyle = pk; c.beginPath(); c.moveTo(L, 2000); for (let x = Math.floor(L / 20) * 20; x <= P + 20; x += 20) c.lineTo(x, dno(x)); c.lineTo(P + 20, 2000); c.fill();
  for (let i = Math.floor(L / 74); i < P / 74; i++) rosliny(i * 74 + ((i * 7919) % 41), i, cn);
  WYSPY.forEach((w, i) => { if ((w.p1 + 200 > L) && (w.p0 ?? w.x0) - 200 < P) wyspa(w, i, L, P, cn, n); });
  // zabarwienie wody nad skałami
  c.globalAlpha = .42; c.fillStyle = wg; c.fillRect(L, 0, P - L, dol); c.globalAlpha = 1;
  if (n < .6 && ciemno < .3) { c.fillStyle = '#fff'; for (let i = Math.floor(L / 170); i < P / 170 + 1; i++) { c.globalAlpha = .05 * (1 - n) * (1 + Math.sin(t * .6 + i * 2)); const x = i * 170; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x - 50, dol); c.lineTo(x - 130, dol); c.fill(); } c.globalAlpha = 1; }
  for (const f of cienie) if (!naLadzie(f.x)) { c.globalAlpha = .38; rysujRybe(c, f.f, f.x, 34 + f.g * (Math.min(dno(f.x), dol) - 80) + Math.sin(t + f.o) * 5, f.d, t + f.o, { cien: mieszaj(wd, '#02070f', .35), lustro: f.v < 0 }); } c.globalAlpha = 1;
  if (lawica) for (let i = 0; i < 14; i++) { const a = t * 1.1 + i * .9; c.globalAlpha = .85; rysujRybe(c, RYBY[strefa(lawica.x) * 7], lawica.x + Math.cos(a) * (40 + i * 5), 46 + (i * 13) % 62 + Math.sin(a) * 9, 26, t + i, { cien: '#eafff4', lustro: Math.sin(a) > 0 }); c.globalAlpha = .7; owal(c, lawica.x + Math.sin(i * 5) * 95, 26 - (t * 30 + i * 9) % 26, 2.4, 2.4, '#fff'); } c.globalAlpha = 1;
  if (R.st === 'hol') rysujRybe(c, R.f, R.x + (R.ryba - .5) * 90, 74 - R.ps * 48, 72, t * 1.8, { cien: '#06161c', lustro: R.cel < R.ryba });
  // łódź i wydra
  const ly = fala(S.lodzX); if (S.tryb === 'lodz' || (S.lodzX > L - 100 && S.lodzX < P + 100)) { rysujLodz(c, S.lodz, S.lodzX, ly, S.kier, t, false); if (S.tryb === 'lodz') wydra(); rysujLodz(c, S.lodz, S.lodzX, ly, S.kier, t, true); }
  if (S.tryb === 'lad') wydra();
  if (butelka) { c.save(); c.translate(butelka.x, fala(butelka.x)); c.rotate(.5 + Math.sin(t * 2) * .2); prost(c, -6, -14, 12, 22, 5, '#7fd3a0'); prost(c, -3, -23, 6, 10, 2, '#7fd3a0'); prost(c, -3, -27, 6, 6, 2, '#a4683a'); prost(c, -3, -9, 6, 12, 1, '#fff1d2'); c.restore(); }
  splawik();
  // powierzchnia
  c.globalAlpha = .55; c.fillStyle = wg; c.beginPath(); c.moveTo(L, 16); for (let x = Math.floor(L / 12) * 12; x <= P + 12; x += 12) c.lineTo(x, fala(x)); c.lineTo(P + 12, 16); c.fill();
  c.globalAlpha = .85; c.strokeStyle = mieszaj('#f2fffb', wg, n * .5); c.lineWidth = 2.4; c.beginPath(); for (let x = Math.floor(L / 12) * 12; x <= P + 12; x += 12) c.lineTo(x, fala(x)); c.stroke(); c.globalAlpha = 1;
  for (const p of czastki) { c.globalAlpha = Math.min(1, p.z * 2.5); owal(c, p.x, p.y, p.r, p.r, p.k); } c.globalAlpha = 1; c.restore();
  // pogoda i noc
  if (n > 0 || ciemno > .02) { c.globalAlpha = n * .24 + ciemno * .22; c.fillStyle = '#0a1233'; c.fillRect(0, 0, szer, wys); c.globalAlpha = 1; }
  if (pogoda === 'deszcz' || pogoda === 'burza') { c.strokeStyle = '#d9f1ff'; c.globalAlpha = .4; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < (spokojnie ? 30 : 110); i++) { const y = (i * 71 + t * 720) % (sy + 30) - 20, x = ((i * 97 - y * .25 - kam * .5) % szer + szer) % szer; c.moveTo(x, y); c.lineTo(x - 5, y + 17); } c.stroke(); c.globalAlpha = 1; }
  if (mgla > .02) for (let i = 0; i < 6; i++) { c.globalAlpha = mgla * .5; const x = ((i * 260 + t * 14 - kam * .3) % (szer + 700) + szer + 700) % (szer + 700) - 350; owal(c, x, sy - 60 + (i % 3) * 32, 340, 46, '#e3ecea'); } c.globalAlpha = 1;
  if (blysk > 0) { c.globalAlpha = blysk * .45; c.fillStyle = '#fff'; c.fillRect(0, 0, szer, wys); c.globalAlpha = 1; }
  if (R.st === 'laduj') { const x = w2 + S.x - kam - 45, y = sy + pozGracza().y - 116; prost(c, x - 4, y - 4, 98, 20, 10, '#10333a'); prost(c, x, y, 90, 12, 6, '#fff1d2'); prost(c, x + 82, y, 8, 12, 3, '#ffc83d'); prost(c, x, y, Math.max(8, 90 * R.sila), 12, 6, R.sila > .92 ? '#ffc83d' : '#ff6a4d'); }
  c.setTransform(D, 0, 0, D, 0, 0); if (R.st === 'hol') wskaznik();
}
function wydra() { const p = pozGracza(); rysujWydre(c, p.x, p.y, S.kier, t, S.tryb === 'lad' && Math.abs(vx) > 5, katWedki()); }
function splawik() {
  const p = czubek(); let x, y, gl = 0;
  if (R.st === 'lot') { x = lerp(R.od.x, R.cel, R.f); y = lerp(R.od.y, 0, R.f) - Math.sin(R.f * 3.14) * 95; }
  else if (['czeka', 'branie', 'hol'].includes(R.st)) { gl = R.st === 'branie' ? 15 + Math.sin(t * 30) * 3 : R.st === 'hol' ? 10 : R.skub > 0 ? 7 : 0; x = R.x + (R.st === 'hol' ? (R.ryba - .5) * 90 : 0); y = fala(x) + gl; }
  else { x = p.x + Math.sin(t * 2) * 2; y = p.y + 24; }
  c.strokeStyle = '#ffffffcc'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo((p.x + x) / 2, Math.max(p.y, y - 20) * (R.st === 'czeka' ? .55 : .8) + p.y * .2, x, y - 11); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 2, 6.5, 0, 3.15); c.fill(); c.fillStyle = '#ff4f32'; c.beginPath(); c.arc(x, y - 2, 6.5, 3.1, 6.3); c.fill(); c.fillRect(x - 1.2, y - 14, 2.4, 7);
  if (R.st === 'branie') { const q = 1 + Math.sin(t * 18) * .08; c.save(); c.translate(x, y - 74); c.scale(q, q); owal(c, 0, 0, 25, 25, '#ffc83d'); prost(c, -4, -16, 8, 20, 4, '#2a0d05'); owal(c, 0, 11, 4.5, 4.5, '#2a0d05'); c.restore(); }
}
function rosliny(x, i, cn) {
  if (naLadzie(x)) return; const y = dno(x) + 4, z = strefa(x), q = Math.sin(t * 1.2 + i) * 6; if (y > H / Z * .5 + 60) return; c.lineCap = 'round';
  if (z === 0) { c.strokeStyle = cn(i % 2 ? '#3f8a5a' : '#2c7058'); c.lineWidth = 6; for (let k = -1; k < 2; k++) { c.beginPath(); c.moveTo(x + k * 11, y); c.quadraticCurveTo(x + k * 14 - q, y - 28, x + k * 12 + q, y - 46 - (i * 5 + k * 9) % 24); c.stroke(); } }
  else if (z === 1) { const k = cn(['#ff7d66', '#f5b83d', '#c874c4', '#f79ab0'][i & 3]); if (i % 2) { c.strokeStyle = k; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 46); c.moveTo(x, y - 18); c.quadraticCurveTo(x + 20, y - 22, x + 20, y - 44); c.moveTo(x, y - 26); c.quadraticCurveTo(x - 18, y - 30, x - 18, y - 52); c.stroke(); } else { c.fillStyle = k; c.beginPath(); c.arc(x, y, 27, 3.14, 6.29); c.fill(); owal(c, x - 8, y - 13, 4, 3, '#fff5'); } }
  else if (z === 2) { if (i % 5 === 0) { c.save(); c.translate(x, y); c.rotate(-.35); c.strokeStyle = cn('#4a3b2c'); c.lineWidth = 7; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -92); c.moveTo(-26, -66); c.lineTo(26, -66); c.stroke(); c.restore(); } else owal(c, x, y, 24, 13 + (i * 3) % 12, cn('#4d574f')); }
  else if (z === 3) { wielokat(c, [[x - 18, y], [x - 6, y - 40 - (i * 11) % 32], [x + 5, y]], cn('#a9dcf0')); wielokat(c, [[x - 2, y], [x + 11, y - 26], [x + 21, y]], cn('#7dbfe0')); }
  else if (z === 4) { wielokat(c, [[x - 23, y], [x - 9, y - 38], [x + 9, y - 38], [x + 23, y]], cn('#34212b')); owal(c, x, y - 38, 9, 3, '#ff8a3a'); for (let k = 0; k < 3; k++) { const u = (t * .4 + k / 3 + i * .37) % 1; c.globalAlpha = (1 - u) * .6; owal(c, x + Math.sin(u * 9 + i) * 7, y - 42 - u * 95, 2 + u * 4, 2 + u * 4, '#ffb27a'); } c.globalAlpha = 1; }
}
function wyspa(w, nr, L, P, cn, n) {
  const T = { trawa: ['#6fae5c', '#8a6a45', '#5d4631'], piasek: ['#f3d79a', '#d6ab6c', '#a77e4b'], skala: ['#7f8d80', '#626b6e', '#454d53'], lod: ['#f4fbff', '#a9d4e8', '#6fa8c8'], lawa: ['#54414a', '#3e2c36', '#271a24'] }[w.typ].map(cn);
  // pomosty
  const pom = (a, b) => { for (let x = a + 12; x < b; x += 62) { c.fillStyle = cn('#5a3f2b'); c.fillRect(x, -34, 9, dno(x) + 60); } c.fillStyle = cn('#a87748'); c.fillRect(a - 4, -35, b - a + 8, 9); c.fillStyle = cn('#c99560'); c.fillRect(a - 4, -35, b - a + 8, 3); };
  if (w.p0 !== null) pom(w.p0, w.x0 + 30); pom(w.x1 - 30, w.p1);
  const a = Math.max(w.x0, L - 60), ksz = d => { c.beginPath(); c.moveTo(w.x0 - 70, 900); c.quadraticCurveTo(w.x0 - 20, 120, w.x0 - 26, -8); c.quadraticCurveTo(w.x0 - 8, -34 + d, w.x0 + 25, -39 + d); c.lineTo(w.x0 + 90, -52 + d); c.lineTo(w.x1 - 90, -52 + d); c.lineTo(w.x1 - 25, -39 + d); c.quadraticCurveTo(w.x1 + 8, -34 + d, w.x1 + 26, -8); c.quadraticCurveTo(w.x1 + 20, 120, w.x1 + 70, 900); c.closePath(); };
  // ozdoby za budynkami
  for (let x = w.x0 + 80; x < w.x1 - 50; x += 128) if (x > a - 120 && x < P + 120 && !w.st.some(q => Math.abs(q[1] - x) < 92)) drzewo(w.typ, x, -49, cn);
  ksz(0); c.fillStyle = T[1]; c.fill(); c.save(); ksz(0); c.clip(); c.fillStyle = T[2]; for (let i = 0; i < 9; i++) owal(c, w.x0 + ((i * 397) % (w.x1 - w.x0)), 30 + (i * 53) % 210, 60, 17, T[2]);
  c.fillStyle = T[0]; c.beginPath(); c.moveTo(w.x0 - 60, -80); c.lineTo(w.x1 + 60, -80); c.lineTo(w.x1 + 60, -26); for (let x = w.x1 + 40; x > w.x0 - 60; x -= 22) c.quadraticCurveTo(x + 11, -22 + Math.sin(x) * 5, x, -32); c.closePath(); c.fill(); c.restore();
  for (const [q, x] of w.st) if (x > L - 120 && x < P + 120) { rysujBudynek(c, q, x + 22, -51, t, n); rysujSprzedawce(c, STACJE[q].kto, x - 54, -51, t); }
  // latarnie na pomoście
  for (const x of [w.p0, w.p1]) if (x !== null) { c.fillStyle = cn('#33434a'); c.fillRect(x - 3, -92, 5, 58); if (n > .1) { c.globalAlpha = n * .28; owal(c, x, -98, 40, 40, '#ffd977'); c.globalAlpha = 1; } prost(c, x - 8, -107, 15, 17, 4, n > .1 ? '#ffd977' : '#dfe9e4'); }
}
function drzewo(typ, x, y, cn) {
  const q = Math.sin(t + x) * 1.5;
  if (typ === 'trawa') { c.fillStyle = cn('#6d4a30'); c.fillRect(x - 5, y - 58, 10, 60); owal(c, x + q, y - 84, 36, 33, cn('#3f8a5a')); owal(c, x - 23 + q, y - 66, 23, 20, cn('#357a50')); owal(c, x + 11 + q, y - 97, 20, 17, cn('#5ba76a')); }
  else if (typ === 'piasek') { c.strokeStyle = cn('#a87748'); c.lineWidth = 9; c.beginPath(); c.moveTo(x, y + 2); c.quadraticCurveTo(x + 5, y - 55, x + 22, y - 98); c.stroke(); for (let i = 0; i < 6; i++) { c.save(); c.translate(x + 22, y - 98); c.rotate(-2.9 + i * .56 + q * .02); owal(c, 26, 0, 29, 7, cn(i % 2 ? '#3d9a68' : '#2f8160')); c.restore(); } }
  else if (typ === 'skala') { wielokat(c, [[x - 32, y + 4], [x - 20, y - 56], [x + 5, y - 82], [x + 27, y - 32], [x + 34, y + 4]], cn('#6a7578')); wielokat(c, [[x + 5, y - 82], [x + 27, y - 32], [x + 34, y + 4], [x + 4, y + 4]], cn('#505a60')); }
  else if (typ === 'lod') { wielokat(c, [[x - 27, y + 4], [x - 9, y - 90], [x + 3, y - 65], [x + 27, y + 4]], cn('#c9ecf9')); wielokat(c, [[x - 9, y - 90], [x + 3, y - 65], [x + 27, y + 4], [x, y + 4]], cn('#8cc6e2')); }
  else { wielokat(c, [[x - 48, y + 4], [x - 15, y - 88], [x + 15, y - 88], [x + 48, y + 4]], cn('#3b2933')); wielokat(c, [[x + 3, y - 88], [x + 15, y - 88], [x + 48, y + 4], [x + 11, y + 4]], cn('#281b25')); wielokat(c, [[x - 15, y - 88], [x + 15, y - 88], [x + 6, y - 64], [x + 1, y - 38], [x - 5, y - 68]], '#ff7a3a'); }
}
// Hol: łuk jak skala wagi. Trzymanie przesuwa pole w prawo, puszczenie w lewo.
function wskaznik() {
  const r = Math.min(W * .39, H * .36, 260), x = W / 2, y = H * .91, k = v => Math.PI * (1 + ogr(v, 0, 1)), gr = Math.max(28, r * .17);
  c.beginPath(); c.arc(x, y, r + gr * .5 + 10, Math.PI, 0); c.lineTo(x + r + gr * .5 + 10, y + 34); c.lineTo(x - r - gr * .5 - 10, y + 34); c.closePath(); c.fillStyle = '#10333aee'; c.fill();
  c.lineCap = 'butt'; c.lineWidth = gr; c.strokeStyle = '#fff1d2'; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.stroke();
  c.lineWidth = 2; c.strokeStyle = '#cfa85f'; for (let i = 1; i < 20; i++) { const a = k(i / 20); c.beginPath(); c.moveTo(x + Math.cos(a) * (r - gr / 2), y + Math.sin(a) * (r - gr / 2)); c.lineTo(x + Math.cos(a) * (r - gr / 4), y + Math.sin(a) * (r - gr / 4)); c.stroke(); }
  c.lineWidth = gr; c.strokeStyle = R.w_polu ? '#37c98b' : '#ff6a4d'; c.beginPath(); c.arc(x, y, r, k(R.pole - R.szer / 2), k(R.pole + R.szer / 2)); c.stroke();
  const a = k(R.ryba); c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); owal(c, 0, 0, gr * .56, gr * .56, '#10333a'); rysujRybe(c, R.f, 0, 0, gr * .92, t, S.atlas[R.f.id] ? { lustro: R.cel < R.ryba } : { cien: '#fff', lustro: R.cel < R.ryba }); c.restore();
  const r2 = r - gr - 6; c.lineWidth = 12; c.strokeStyle = '#ffffff2e'; c.beginPath(); c.arc(x, y, r2, Math.PI, 0); c.stroke(); c.strokeStyle = R.ps < .2 ? '#ff6a4d' : '#ffc83d'; c.beginPath(); c.arc(x, y, r2, Math.PI, k(R.ps)); c.stroke();
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 ' + Math.round(r * .23) + 'px "Baloo 2","Arial Black",sans-serif'; c.fillText(Math.round(ogr(R.ps, 0, 1) * 100) + '%', x, y - r * .2);
  const rz = RZADKOSCI[R.f.r]; c.font = '800 18px "Baloo 2","Arial Black",sans-serif'; c.fillStyle = rz.k; c.fillText(rz.n, x, y - r * .03);
  c.font = '800 14px Nunito,sans-serif'; c.fillStyle = '#fff'; c.fillText(W < 480 ? 'Trzymaj: w prawo. Puść: w lewo.' : 'Trzymaj, by jechać w prawo. Puść, by wrócić w lewo.', x, y + 21);
}

// ---------- interfejs ----------
let ostHud = '';
function hud() {
  $('hKasa').textContent = kasa(S.kasa); $('hPoz').textContent = 'Poziom ' + S.poz; $('hXp').style.width = S.xp / xpDo(S.poz) * 100 + '%'; $('hSiatka').textContent = S.siatka.length; $('hZlec').hidden = !S.zlecenia.some(q => q.ile >= q.cel);
  const h = Math.floor(S.czas), m = Math.floor((S.czas % 1) * 6) * 10; $('hMiejsce').textContent = S.tryb === 'lad' ? WYSPY[S.wyspa].n : STREFY[strefa(S.x)].n; $('hPogoda').textContent = h + ':' + String(m).padStart(2, '0') + ', ' + POGODY[pogoda].n.toLowerCase();
  const b = gra && !panel ? bliskie() : null; $('bE').hidden = !b; if (b) $('bE').textContent = b.e + (dotyk ? '' : ' (E)');
  $('dotyk').hidden = !gra || !dotyk || !!panel || R.st !== 'spokoj';
  let p = ''; const pr = przyneta(), tap = dotyk ? 'Dotknij' : 'Spacja lub klik';
  if (R.st === 'spokoj') p = S.samouczek === 0 ? (dotyk ? 'Przytrzymaj ekran' : 'Przytrzymaj spację lub mysz') + ', aż pasek będzie pełny, i puść' : S.samouczek === 2 ? 'Sprzedaj rybę w skupie. Idź w lewo do domku z czaplą.' : S.samouczek === 3 ? 'Kup lepszą wędkę, a potem wsiądź do łodzi na końcu pomostu' : pr ? 'Przynęta: ' + pr.n + ' (' + S.przynety[S.przyneta] + ')' : 'Bez przynęty. Wybierz ją w Sprzęcie albo kup w sklepie.';
  else if (R.st === 'laduj') p = 'Puść w żółtym polu'; else if (R.st === 'czeka') p = 'Czekaj na wykrzyknik...'; else if (R.st === 'branie') p = tap + ' teraz!';
  $('podp').hidden = !gra || !p || !!panel; $('podp').textContent = p;
}
const pasekStat = (n, v, m) => `<span>${n}</span><u><s style="width:${ogr(v / m * 100, 3, 100)}%"></s></u>`;
const guzik = (a, v, tx, dis = false, kl = '') => `<button data-a="${a}" data-v="${v}" class="${kl}" ${dis ? 'disabled' : ''}>${tx}</button>`;
const etykieta = r => `<span class="rz" style="background:${RZADKOSCI[r].k}">${RZADKOSCI[r].n}</span>`;
const statWedki = w => `<div class="stat">${pasekStat('Szczęście', w.szcz, 3.4)}${pasekStat('Tempo', w.tempo - .9, 1.7)}${pasekStat('Kontrola', w.kontr + .02, .18)}${pasekStat('Spokój', w.spok, .6)}</div><small>Udźwig: ${w.kg > 90000 ? 'bez limitu' : waga(w.kg)}</small>`;
const wolne = () => S.siatka.filter(r => !r.z), suma = l => l.reduce((a, r) => a + r.v, 0);
function siatka(sprzedaz) {
  const l = S.siatka.map((r, i) => [r, i]).sort((a, b) => b[0].v - a[0].v), v = wolne();
  const g = l.slice(0, 120).map(([r, i]) => { const f = RYBA[r.f]; return `<div class="poz"><canvas width="300" height="150" data-ryba="${f.id}" data-mut="${r.m || ''}"></canvas><b>${r.o ? 'Olbrzym: ' : ''}${f.n}</b>${etykieta(f.r)}<small>${waga(r.w)}${r.m ? ', ' + MUTACJE[r.m].n.toLowerCase() + ' ×' + MUTACJE[r.m].x : ''}<br>${kasa(r.v)} monet</small><div class="dol">${sprzedaz ? guzik('sprzedaj', i, 'Sprzedaj', r.z) : ''}${guzik('zamek', i, r.z ? 'Odblokuj' : 'Zablokuj', false, 'cicho')}</div></div>`; }).join('');
  return `<div class="pasek"><span>${S.siatka.length ? `${S.siatka.length} ${odm(S.siatka.length, 'ryba', 'ryby', 'ryb')}, razem ${kasa(suma(S.siatka))} monet.` : 'Siatka jest pusta. Złów coś i wróć.'}${sprzedaz ? '' : ' Ryby sprzedasz w skupie na dowolnej wyspie.'}</span>${sprzedaz ? guzik('wszystko', 0, `Sprzedaj ${v.length < S.siatka.length ? 'odblokowane' : 'wszystko'}: ${kasa(suma(v))}`, !v.length) : ''}</div><div class="siatka">${g}</div>${l.length > 120 ? '<p>Pokazuję 120 najcenniejszych.</p>' : ''}`;
}
let reset = false;
const PANELE = {
  siatka: ['Siatka', () => siatka(false)], skup: ['Skup ryb', () => siatka(true)],
  sklep: ['Wędki i przynęty', () => `<h3>Wędki</h3><div class="siatka">${WEDKI.map((w, i) => w.gdzie.includes(S.wyspa) ? `<div class="poz ${S.wedki.includes(i) ? 'mam' : ''}"><b>${w.n}</b><small>${w.d}</small>${statWedki(w)}<div class="dol">${S.wedki.includes(i) ? guzik('wedka', i, S.wedka === i ? 'W łapie' : 'Weź', S.wedka === i, 'cicho') : guzik('kupwedke', i, kasa(w.cena) + ' monet', S.kasa < w.cena)}</div></div>` : '').join('')}</div><h3>Przynęty</h3><div class="siatka">${Object.entries(PRZYNETY).filter(e => e[1].gdzie <= S.wyspa).map(([k, p]) => `<div class="poz"><b>${p.n}</b><small>${p.d}<br>Masz: ${S.przynety[k] || 0}</small><div class="dol">${guzik('kup1', k, '1 za ' + kasa(p.cena), S.kasa < p.cena)}${guzik('kup10', k, '10 za ' + kasa(p.cena * 10), S.kasa < p.cena * 10)}</div></div>`).join('')}</div>`],
  lodzie: ['Szkutnia', () => `<div class="siatka">${LODZIE.map((l, i) => `<div class="poz ${S.lodzie.includes(i) ? 'mam' : ''}"><canvas width="300" height="150" data-lodz="${i}"></canvas><b>${l.n}</b><small>${l.d}</small><div class="stat">${pasekStat('Prędkość', l.v, 800)}</div><div class="dol">${S.lodzie.includes(i) ? guzik('lodz', i, S.lodz === i ? 'Przy pomoście' : 'Wybierz', S.lodz === i, 'cicho') : guzik('kuplodz', i, kasa(l.cena) + ' monet', S.kasa < l.cena)}</div></div>`).join('')}</div>`],
  oltarz: ['Kamień run', () => { const r = RUNY[S.runy[S.wedka]]; return `<div class="wiersz"><b>${WEDKI[S.wedka].n}</b><span>${r ? 'Teraz: ' + r.n + ' (' + r.d + ')' : 'Ta wędka nie ma jeszcze runy.'}</span>${guzik('runa', 0, `Wylosuj runę za ${kasa(RUNA_CENA)}`, S.kasa < RUNA_CENA)}<small>Nowa runa zastępuje starą.</small></div><h3>Możliwe runy</h3><div class="siatka">${Object.values(RUNY).map(q => `<div class="poz"><b>${q.n}</b><small>${q.d}<br>Szansa: ${Math.round(q.waga / Object.values(RUNY).reduce((a, z) => a + z.waga, 0) * 100)}%</small></div>`).join('')}</div>`; }],
  sprzet: ['Sprzęt', () => `<h3>Przynęta</h3><div class="siatka"><div class="poz ${S.przyneta ? '' : 'mam'}"><b>Goły haczyk</b><small>Wolniejsze brania</small><div class="dol">${guzik('przyneta', '', S.przyneta ? 'Wybierz' : 'Na haczyku', !S.przyneta, 'cicho')}</div></div>${Object.keys(PRZYNETY).filter(k => S.przynety[k]).map(k => `<div class="poz ${S.przyneta === k ? 'mam' : ''}"><b>${PRZYNETY[k].n} (${S.przynety[k]})</b><small>${PRZYNETY[k].d}</small><div class="dol">${guzik('przyneta', k, S.przyneta === k ? 'Na haczyku' : 'Wybierz', S.przyneta === k, 'cicho')}</div></div>`).join('')}</div><h3>Wędki</h3><div class="siatka">${S.wedki.map(i => { const w = WEDKI[i], r = RUNY[S.runy[i]]; return `<div class="poz ${S.wedka === i ? 'mam' : ''}"><b>${w.n}</b>${statWedki(w)}<small>${r ? r.n + ': ' + r.d : 'Bez runy'}</small><div class="dol">${guzik('wedka', i, S.wedka === i ? 'W łapie' : 'Weź', S.wedka === i, 'cicho')}</div></div>`; }).join('')}</div>`],
  atlas: ['Atlas ryb', () => `<p>Odkryte gatunki: ${Object.keys(S.atlas).length} z ${RYBY.length}. Za komplet dostaniesz wędkę ${WEDKI[8].n}.</p>` + STREFY.map((s, z) => { const l = RYBY.filter(r => r.z === z); return `<h3>${s.n}: ${l.filter(r => S.atlas[r.id]).length} z ${l.length}</h3><div class="siatka">${l.map(r => { const a = S.atlas[r.id]; return `<div class="poz"><canvas width="300" height="150" data-ryba="${r.id}" ${a ? '' : 'data-cien="1"'}></canvas><b>${a ? r.n : 'Nieznana'}</b>${etykieta(r.r)}<small>${r.w ? 'Bierze ' + WARUNKI[r.w] : 'Bierze zawsze'}${a ? `<br>Złowione: ${a.n}, rekord ${waga(a.w)}` : ''}</small></div>`; }).join('')}</div>`; }).join('')],
  zlecenia: ['Zlecenia', () => S.zlecenia.map((q, i) => `<div class="wiersz"><b>${opisZlec(q)}</b><div class="post"><s style="width:${q.ile / q.cel * 100}%"></s></div><div class="pasek"><span>${q.t === 'kg' ? waga(q.ile) + ' z ' + waga(q.cel) : q.ile + ' z ' + q.cel}. Nagroda: ${kasa(q.nag)} monet</span>${q.ile >= q.cel ? guzik('odbierz', i, 'Odbierz') : guzik('wymien', i, 'Wymień', false, 'cicho')}</div></div>`).join('')],
  mapa: ['Mapa', () => `<div class="tor">${STREFY.map(s => `<span style="width:${(s.do - s.od) / 189}%;background:${s.woda[0]}"></span>`).join('')}<i style="left:${(S.x + 900) / 189}%"></i></div>${STREFY.map((s, i) => { const w = WYSPY[i], tu = strefa(S.x) === i; return `<div class="wiersz"><b>${s.n}${tu ? ' (tu jesteś)' : ''}</b><span>${w ? w.n + ': ' + w.st.map(q => STACJE[q[0]].n.toLowerCase()).join(', ') : 'Brak wysp. Sprzedaż najbliżej na Wyspie Popielnej'}. Gatunki: ${RYBY.filter(r => r.z === i && S.atlas[r.id]).length} z 7.</span></div>`; }).join('')}<p>Płyń łodzią w prawo, żeby dotrzeć na dalsze łowiska. Im dalej, tym cenniejsze i cięższe ryby.</p>`],
  opcje: ['Opcje', () => `<div class="pasek"><div>${guzik('dzwiek', 0, 'Dźwięki: ' + (S.dzwiek ? 'włączone' : 'wyłączone'), false, 'cicho')}${guzik('muzyka', 0, 'Muzyka: ' + (S.muzyka ? 'włączona' : 'wyłączona'), false, 'cicho')}</div></div><p>Złowione ryby: ${kasa(S.zlowione)}. Zarobek ze skupu: ${kasa(S.zarobek)} monet.</p><div class="wiersz"><b>Sterowanie</b><span>A i D lub strzałki: ruch. Spacja lub klik: rzut, zacięcie i hol. E: użyj. Esc: zamknij okno.</span></div><div class="wiersz"><b>Kod zapisu</b><span>Gra zapisuje się sama w tej przeglądarce. Kodem przeniesiesz ją na inne urządzenie.</span><textarea id="kod" aria-label="Kod zapisu" spellcheck="false">${btoa(JSON.stringify(S))}</textarea><div class="pasek"><div>${guzik('kopiuj', 0, 'Kopiuj kod')}${guzik('wczytaj', 0, 'Wczytaj wklejony kod', false, 'cicho')}</div></div></div><div>${guzik('reset', 0, reset ? 'Na pewno? Kliknij, by skasować grę' : 'Zacznij od nowa', false, reset ? '' : 'cicho')}</div>`],
};
let wroc = null;
function otworz(n) {
  if (!gra || !['spokoj', 'czeka'].includes(R.st)) return; if (R.st === 'czeka') zwin();
  if (!panel) wroc = document.activeElement; klaw.l = klaw.p = false; reset = false; panel = n; $('panel').hidden = false; maluj(true); $('pX').focus(); hud();
}
function maluj(gora) {
  const p = PANELE[panel], y = $('pTresc').scrollTop; $('pTyt').textContent = p[0]; $('pTresc').innerHTML = p[1](); $('pTresc').scrollTop = gora ? 0 : y;
  for (const e of $('pTresc').querySelectorAll('canvas')) { const k = e.getContext('2d');
    if (e.dataset.ryba) { const f = RYBA[e.dataset.ryba], s = STREFY[f.z]; tlo(k, 300, 150, s, e.dataset.cien); rysujRybe(k, f, 150, 78, 150, 1, { mut: e.dataset.mut, cien: e.dataset.cien && '#0b2a30' }); }
    else { k.fillStyle = '#8fd0d4'; k.fillRect(0, 0, 300, 150); k.save(); k.translate(150, 116); k.scale(.95, .95); rysujLodz(k, +e.dataset.lodz, 0, 0, 1, 1, false); rysujLodz(k, +e.dataset.lodz, 0, 0, 1, 1, true); k.restore(); k.fillStyle = '#2f9c9a'; k.fillRect(0, 122, 300, 30); } }
}
function tlo(k, w, h, s, szare) { const g = k.createLinearGradient(0, 0, 0, h); g.addColorStop(0, szare ? '#5e8a8c' : s.woda[0]); g.addColorStop(1, szare ? '#3c6166' : s.woda[1]); k.fillStyle = g; k.fillRect(0, 0, w, h); }
function zamknij() { if (!panel) return; panel = null; $('panel').hidden = true; if (wroc && wroc.blur) wroc.blur(); zapisz(); hud(); }
function plac(n) { if (S.kasa < n) return false; S.kasa -= n; dz('kasa'); return true; }
const AKCJE = {
  sprzedaj: i => { const r = S.siatka[i]; if (!r || r.z) return; S.siatka.splice(i, 1); sprzedane(r.v); },
  wszystko: () => { const v = suma(wolne()); if (!wolne().length) return; S.siatka = S.siatka.filter(r => r.z); sprzedane(v); },
  zamek: i => { const r = S.siatka[i]; if (r) r.z = !r.z; },
  kupwedke: i => { if (!S.wedki.includes(+i) && plac(WEDKI[i].cena)) { S.wedki.push(+i); S.wedka = +i; toast('Nowa wędka: ' + WEDKI[i].n + '!', 'dobrze'); } },
  wedka: i => { if (S.wedki.includes(+i)) S.wedka = +i; },
  kup1: k => kupPrz(k, 1), kup10: k => kupPrz(k, 10),
  przyneta: k => { S.przyneta = S.przynety[k] ? k : null; },
  kuplodz: i => { if (!S.lodzie.includes(+i) && plac(LODZIE[i].cena)) { S.lodzie.push(+i); S.lodz = +i; toast('Nowa łódź: ' + LODZIE[i].n + '!', 'dobrze'); } },
  lodz: i => { if (S.lodzie.includes(+i)) S.lodz = +i; },
  runa: () => { if (plac(RUNA_CENA)) { const k = losWaga(Object.entries(RUNY).map(e => [e[0], e[1].waga])); S.runy[S.wedka] = k; toast('Wylosowano: ' + RUNY[k].n + '!', 'dobrze'); } },
  odbierz: i => { const q = S.zlecenia[i]; if (!q || q.ile < q.cel) return; S.kasa += q.nag; dodajXp(25 * (1 + q.z * .6)); S.zlecenia[i] = noweZlecenie(); dz('kasa'); toast('Nagroda: ' + kasa(q.nag) + ' monet.', 'dobrze'); },
  wymien: i => { S.zlecenia[i] = noweZlecenie(); },
  dzwiek: () => { S.dzwiek = !S.dzwiek; }, muzyka: () => { S.muzyka = !S.muzyka; },
  kopiuj: () => { const p = $('kod'); p.select(); const nie = () => toast('Zaznaczyłem kod. Skopiuj go skrótem Ctrl+C.'); try { navigator.clipboard.writeText(p.value).then(() => toast('Kod skopiowany.', 'dobrze'), nie); } catch { nie(); } return true; },
  wczytaj: () => { try { const d = JSON.parse(atob($('kod').value.trim())); if (!d || !Array.isArray(d.wedki)) throw 0; S = oczysc(d); poWczytaniu(); toast('Zapis wczytany.', 'dobrze'); } catch { toast('Ten kod jest niepoprawny.', 'zle'); return true; } },
  reset: () => { if (!reset) { reset = true; return; } reset = false; S = nowy(); poWczytaniu(); toast('Nowa gra. Powodzenia!'); },
};
function sprzedane(v) { S.kasa += v; S.zarobek += v; dz('kasa'); toast('Sprzedano za ' + kasa(v) + ' monet.', 'dobrze'); if (S.samouczek < 3) S.samouczek = 3; }
function kupPrz(k, n) { if (Object.hasOwn(PRZYNETY, k) && plac(PRZYNETY[k].cena * n)) { S.przynety[k] = (S.przynety[k] || 0) + n; if (!S.przyneta) S.przyneta = k; } }
function poWczytaniu() { while (S.zlecenia.length < 3) S.zlecenia.push(noweZlecenie()); kam = S.x; ostStrefa = strefa(S.x); vx = 0; if (!gra && innerWidth > 760) kam -= 215; cienie.length = 0; lawica = butelka = null; R = { st: 'spokoj' }; }

$('pTresc').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; dz('klik'); const { a, v } = b.dataset; if (!AKCJE[a](v)) { maluj(); const q = [...$('pTresc').querySelectorAll('button')].find(z => z.dataset.a === a && z.dataset.v === v && !z.disabled); (q || $('pX')).focus({ preventScroll: true }); } hud(); zapisz(); });
$('pX').onclick = zamknij; $('panel').addEventListener('click', e => { if (e.target === $('panel')) zamknij(); });
document.querySelector('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { dz('klik'); otworz(b.dataset.panel); if (!panel) b.blur(); } });
$('zOk').onclick = schowajZdobycz; $('zdobycz').addEventListener('click', e => { if (e.target === $('zdobycz')) schowajZdobycz(); });
$('bE').onclick = () => { $('bE').blur(); uzyj(); };
$('start').onclick = () => { audio(); gra = true; $('tytul').hidden = true; $('hud').hidden = false; $('dotyk').hidden = !dotyk; $('start').blur(); dz('klik'); R = { st: 'spokoj', blok: t + .3 }; hud(); };

let dotyk = matchMedia('(pointer:coarse)').matches;
cv.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'touch' && !dotyk) { dotyk = true; $('dotyk').hidden = !gra; } e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* wskaźnik już puszczony */ } wcisnij(); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, pusc);
for (const [i, k] of [['bL', 'l'], ['bP', 'p']]) { $(i).addEventListener('pointerdown', e => { e.preventDefault(); klaw[k] = true; try { $(i).setPointerCapture(e.pointerId); } catch { /* jw. */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) $(i).addEventListener(n, () => { klaw[k] = false; }); }
addEventListener('contextmenu', e => { if (!e.target.closest('textarea')) e.preventDefault(); });
const KIER = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'p', ArrowRight: 'p' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !gra) return;
  if (panel) { if (e.code === 'Escape') zamknij(); if (e.code === 'Tab') { const l = [...$('panel').querySelectorAll('button:not(:disabled),textarea')], a = l[0], z = l[l.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } return; }
  if (R.st === 'pokaz') { if (['Space', 'Enter', 'Escape', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) schowajZdobycz(); } return; }
  if (KIER[e.code]) { klaw[KIER[e.code]] = true; e.preventDefault(); }
  else if (e.code === 'Space') { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); e.preventDefault(); if (!e.repeat) wcisnij(); }
  else if (e.code === 'KeyE' && !e.repeat) uzyj();
});
addEventListener('keyup', e => { if (KIER[e.code]) klaw[KIER[e.code]] = false; if (e.code === 'Space') pusc(); });
addEventListener('blur', () => { klaw.l = klaw.p = false; if (R.st === 'laduj') zwin(); R.trzyma = false; });
addEventListener('pagehide', () => { if (gra) zapisz(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && gra) zapisz(); if (A) document.hidden ? A.suspend() : A.resume(); });
addEventListener('resize', rozmiar);

let ost = 0, hudT = 0;
function klatka(ms) {
  requestAnimationFrame(klatka); const dt = Math.min(.05, (ms - ost) / 1000 || 0); ost = ms; t += dt;
  if (!panel && R.st !== 'pokaz') krok(dt); muzyka(t); rysuj();
  if (R.st === 'pokaz') { const k = $('zRyba').getContext('2d'), s = STREFY[R.f.z]; tlo(k, 840, 440, s); for (let i = 0; i < 12; i++) { k.save(); k.translate(420, 220); k.rotate(i * .5236 + (spokojnie ? 0 : t * .12)); k.globalAlpha = .16; wielokat(k, [[0, 0], [600, -62], [600, 62]], RZADKOSCI[R.f.r].k); k.restore(); } rysujRybe(k, R.f, 420, 225, 440, t * .6, { mut: R.mut }); }
  if (gra && (hudT -= dt) <= 0 || R.st !== ostHud) { hudT = .15; ostHud = R.st; hud(); }
}
function start(d) {
  let z = d && d.S; if (!z) try { z = JSON.parse(localStorage.getItem(KLUCZ)); } catch { z = null; }
  S = oczysc(z); poWczytaniu(); if (z) $('start').textContent = 'Płyń dalej'; rozmiar(); requestAnimationFrame(klatka);
}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ S })); if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});

// Do testów w konsoli
window.SPLAWIK = { get S() { return S; }, get R() { return R; }, krok: d => { t += d; krok(d); }, wcisnij, pusc, schowajZdobycz, otworz, zamknij, oczysc, losujRybe, uzyj, ustaw: (p, l) => { if (p) { pogoda = p; nastPog = 999; } if (l) lawica = l; }, klaw, rysuj };
}
